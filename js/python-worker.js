// Python im Web Worker: so kann die Seite eine Endlosschleife einfach abbrechen (Worker beenden).
importScripts('../vendor/pyodide/pyodide.js');

const HARNESS = `
import json, io, contextlib, traceback, sys

# Endlosschleifen pro Test abbrechen: nach zu vielen Programmzeilen gibt es einen Fehler.
# So fällt nur dieser eine Test durch, die anderen Tests laufen weiter.
class Endlosschleife(Exception):
    pass

def _mit_limit(f, args, limit=200000):
    n = [0]
    def spur(frame, ereignis, arg):
        if ereignis == 'line':
            n[0] += 1
            if n[0] > limit:
                raise Endlosschleife('nach sehr vielen Schritten abgebrochen')
        return spur
    sys.settrace(spur)
    try:
        return f(*args)
    finally:
        sys.settrace(None)

def _zeile(e):
    if isinstance(e, SyntaxError):
        return e.lineno
    for fr in reversed(traceback.extract_tb(e.__traceback__)):
        if fr.filename == '<dein code>':
            return fr.lineno
    return None

_DE = {
    'NameError': 'Unbekannter Name',
    'SyntaxError': 'Schreibfehler (Syntax)',
    'IndentationError': 'Falsche Einrückung',
    'TypeError': 'Falscher Datentyp',
    'ZeroDivisionError': 'Division durch null',
    'IndexError': 'Index außerhalb der Liste',
    'AttributeError': 'Unbekannte Methode/Eigenschaft',
    'ValueError': 'Ungültiger Wert',
    'UnboundLocalError': 'Variable hat noch keinen Startwert',
    'KeyError': 'Schlüssel nicht im Dictionary',
    'Endlosschleife': 'Endlosschleife?',
}

def _fehlertext(e):
    name = type(e).__name__
    z = _zeile(e)
    t = _DE.get(name, name)
    msg = e.msg if isinstance(e, SyntaxError) else str(e)
    return (f'Zeile {z}: ' if z else '') + f'{t} ({name}: {msg})'

def _gleich(a, b):
    if isinstance(a, bool) or isinstance(b, bool):
        return type(a) == type(b) and a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return abs(a - b) < 1e-6
    return a == b

def _pruefe(code, fname, tests_json):
    tests = json.loads(tests_json)
    out = io.StringIO()
    res = {'fehler': None, 'tests': [], 'ausgabe': ''}
    ns = {}
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(code, '<dein code>', 'exec'), ns)
    except Exception as e:
        res['fehler'] = _fehlertext(e)
        res['ausgabe'] = out.getvalue()[:2000]
        return json.dumps(res)
    f = ns.get(fname)
    if not callable(f):
        res['fehler'] = f'Die Funktion {fname}(...) fehlt. Hast du sie mit def {fname}(...): angelegt?'
        return json.dumps(res)
    for t in tests:
        try:
            with contextlib.redirect_stdout(out):
                got = _mit_limit(f, t['args'])
            res['tests'].append({'ok': _gleich(got, t['erwartet']), 'bekommen': repr(got)})
        except Exception as e:
            res['tests'].append({'ok': False, 'bekommen': 'Fehler – ' + _fehlertext(e)})
    res['ausgabe'] = out.getvalue()[:2000]
    return json.dumps(res)
`;

let py = null;
(async () => {
  try {
    py = await loadPyodide({ indexURL: new URL('../vendor/pyodide/', self.location).href });
    py.runPython(HARNESS);
    postMessage({ typ: 'bereit' });
  } catch (e) {
    postMessage({ typ: 'ladefehler', text: String(e) });
  }
})();

onmessage = (ev) => {
  const { id, code, funktion, tests } = ev.data;
  try {
    const pruefe = py.globals.get('_pruefe');
    const json = pruefe(code, funktion, JSON.stringify(tests));
    pruefe.destroy();
    postMessage({ typ: 'ergebnis', id, ...JSON.parse(json) });
  } catch (e) {
    postMessage({ typ: 'ergebnis', id, fehler: 'Interner Fehler: ' + e, tests: [], ausgabe: '' });
  }
};
