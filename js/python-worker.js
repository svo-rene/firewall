// Python im Web Worker: so kann die Seite eine Endlosschleife einfach abbrechen (Worker beenden).
importScripts('../vendor/pyodide/pyodide.js');

// Das Prüfprogramm (Python). Jeder Fehler kommt in drei Teilen zurück: zeile, fehler (einfaches Deutsch)
// und original (was Python wirklich sagt, wird klein darunter gezeigt).
const HARNESS = String.raw`
import json, io, contextlib, traceback, re, difflib, keyword, builtins

def _aehnlich(wort, auswahl, ab=0.7):
    klein = {}
    for n in auswahl:
        klein.setdefault(n.lower(), n)
    if wort.lower() in klein:
        return klein[wort.lower()]
    t = difflib.get_close_matches(wort.lower(), list(klein), 1, ab)
    return klein[t[0]] if t else None

def _zeile(e):
    if isinstance(e, SyntaxError):
        m = re.search(r'after .* on line (\d+)', e.msg or '')
        return int(m.group(1)) if m else e.lineno
    for fr in reversed(traceback.extract_tb(e.__traceback__)):
        if fr.filename == '<dein code>':
            return fr.lineno
    return None

_BEFEHLE = ['return', 'def', 'if', 'else', 'elif', 'for', 'while', 'in', 'and', 'or', 'not', 'True', 'False', 'None', 'range', 'len', 'print']
_ART = {'int': 'eine Zahl', 'float': 'eine Kommazahl', 'str': 'ein Text', 'list': 'eine Liste', 'dict': 'ein Wörterbuch',
        'bool': 'ein Wahrheitswert (True/False)', 'NoneType': 'nichts (None)', 'function': 'eine Funktion', 'builtin_function_or_method': 'eine Funktion',
        'range': 'ein Zahlenbereich (range)', 'type': 'ein Datentyp', 'tuple': 'ein Tupel'}
def _art(n): return _ART.get(n, n)

def _syntax(e, code):
    msg = e.msg or ''
    zeilen = code.split('\n')
    nr = _zeile(e) or 1
    z = zeilen[nr - 1].strip() if 0 < nr <= len(zeilen) else ''
    if 'expected an indented block' in msg:
        return 'Nach dem Doppelpunkt fehlt eingerückter Code. Schreib ihn in die Zeile darunter, mit der Tab-Taste eingerückt.'
    if 'unexpected indent' in msg:
        return 'Diese Zeile ist zu weit eingerückt.'
    if 'unindent does not match' in msg:
        return 'Die Einrückung passt zu keiner Zeile darüber. Rücke immer um genau 4 Leerzeichen ein (Tab-Taste).'
    if 'inconsistent use of tabs' in msg:
        return 'Hier sind Tabs und Leerzeichen gemischt. Lösche die Einrückung und drück einmal die Tab-Taste.'
    if 'unterminated' in msg:
        return 'Hier fehlt ein Anführungszeichen. Jeder Text braucht eins am Anfang und eins am Ende.'
    m = re.search(r"'(.)' was never closed", msg)
    if m:
        zu = {'(': ')', '[': ']', '{': '}'}.get(m.group(1), '')
        return f'Die Klammer {m.group(1)} wird nie geschlossen. Es fehlt ein {zu}.'
    if 'unmatched' in msg or 'does not match opening' in msg:
        return 'Die Klammern passen nicht zusammen: eine ist zu viel oder die falsche.'
    m = re.search(r"invalid (?:non-printable )?character '?(.)?", msg)
    if m:
        if any(q in z for q in '„“”‚‘’'):
            return 'Das sind Anführungszeichen aus einem Textprogramm. Python braucht die geraden: "'
        return 'Dieses Zeichen kennt Python nicht. Lösche es und tippe es neu.'
    # Tippfehler im Befehl am Zeilenanfang (retrun, Whlie, esle …)
    m = re.match(r'[A-Za-z_]+', z)
    if m and m.group(0) not in _BEFEHLE and not keyword.iskeyword(m.group(0)) and not re.match(r'[A-Za-z_]+\s*(=|\(|\.|\[|[+*/-]=)', z):
        v = _aehnlich(m.group(0), ['return', 'def', 'if', 'else', 'elif', 'for', 'while'])
        if v:
            return f'Du hast {m.group(0)} geschrieben. Meinst du {v}?'
    if re.match(r'else\s+if\b', z):
        return 'In Python heißt „else if“ kurz elif.'
    if re.match(r'else\b.*\S', z) and not re.match(r'else\s*:', z) and z != 'else':
        return 'Nach else steht keine Bedingung, nur ein Doppelpunkt. Mit Bedingung heißt es elif.'
    if "expected ':'" in msg or (re.match(r'(def|if|elif|else|for|while)\b', z) and not z.split('#')[0].rstrip().endswith(':')):
        return 'Am Ende dieser Zeile fehlt ein Doppelpunkt.'
    if "'=='" in msg or 'cannot assign to' in msg:
        return 'Zum Vergleichen brauchst du == (zwei Gleichheitszeichen). Ein einzelnes = speichert einen Wert, und links davon steht immer der Name.'
    if '=>' in z or '=<' in z or '=!' in z:
        return 'Das Gleichheitszeichen kommt immer zuletzt: >= oder <= oder !='
    if 'forgot a comma' in msg:
        return 'Zwischen zwei Werten fehlt etwas: ein Komma, ein + oder ein anderes Rechenzeichen.'
    if 'outside function' in msg:
        return 'return steht außerhalb der Funktion. Rücke die Zeile ein.'
    if 'invalid decimal literal' in msg:
        return 'Ein Name darf nicht mit einer Ziffer anfangen, und Kommazahlen schreibt man mit Punkt: 1.5'
    return 'Hier stimmt die Schreibweise nicht. Fehlt ein Zeichen, zum Beispiel eine Klammer, ein + oder ein Anführungszeichen? Schau auch in die Zeile darüber.'

def _klartext(e, code, ns):
    s = str(e)
    if isinstance(e, SyntaxError):
        return _syntax(e, code)
    if isinstance(e, UnboundLocalError):
        m = re.search(r"variable '(\w+)'", s)
        return f'{m.group(1) if m else "Die Variable"} hat hier noch keinen Wert. Leg sie an, bevor du sie benutzt, zum Beispiel vor der Schleife.'
    if isinstance(e, NameError):
        n = getattr(e, 'name', None) or ''
        namen = set(re.findall(r'[A-Za-z_]\w*', re.sub(r'#.*|"[^"\n]*"|\'[^\'\n]*\'', '', code))) - {n}
        # nur Namen, die wirklich angelegt werden, dazu die wichtigsten eingebauten
        angelegt = {x for x in namen if re.search(r'(\b' + x + r'\s*=[^=]|\bfor\s+' + x + r'\b|\bdef\s+' + x + r'\b|\bdef\s+\w+\([^)]*\b' + x + r'\b)', code)}
        v = _aehnlich(n, sorted(angelegt)) or _aehnlich(n, [b for b in dir(builtins) if b.islower()] + ['True', 'False', 'None'], 0.8)
        if v:
            return f'Den Namen {n} kennt Python nicht. Meinst du {v}?'
        return f'Den Namen {n} kennt Python nicht. Soll das ein Text sein, dann fehlen Anführungszeichen. Sonst leg {n} vorher an.'
    if isinstance(e, RecursionError):
        return 'Die Funktion ruft sich immer wieder selbst auf und hört nie auf.'
    if isinstance(e, ZeroDivisionError):
        return 'Hier wird durch 0 geteilt, das geht nicht. Prüfe den Fall vorher mit if.'
    if isinstance(e, IndexError):
        return 'So viele Elemente gibt es nicht. Gezählt wird ab 0, das letzte Element hat also die Nummer len(...) - 1.'
    if isinstance(e, KeyError):
        return f'Der Schlüssel {s} steht nicht im Wörterbuch. Prüfe vorher mit in, oder nimm .get(...).'
    if isinstance(e, AttributeError):
        n, o = getattr(e, 'name', '') or '', getattr(e, 'obj', None)
        wer = _art(type(o).__name__)
        v = 'append' if isinstance(o, list) and n in ('add', 'push') else _aehnlich(n, [x for x in dir(o) if not x.startswith('_')])
        if v: return f'.{n} gibt es nicht. Meinst du .{v}?'
        if o is None: return f'Vor .{n} steht nichts (None). Fehlt vorher ein return, oder ist die Variable leer?'
        return f'Das hier ist {wer}, und dafür gibt es kein .{n}'
    if isinstance(e, TypeError):
        m = re.search(r'can only concatenate (\w+) \(not "(\w+)"\)', s)
        if m:
            if m.group(1) == 'str': return f'Mit + lassen sich nur Texte an Texte hängen, hier ist aber {_art(m.group(2))} dabei. Zahlen wandelst du mit str(...) in Text um.'
            return f'Mit + geht hier nur Liste an Liste, hier ist aber {_art(m.group(2))} dabei. Ein einzelnes Element fügst du mit .append(...) an.'
        m = re.search(r"unsupported operand type\(s\) for (\S+): '(\w+)' and '(\w+)'", s)
        if m: return f'{m.group(1)} geht hier nicht: Links steht {_art(m.group(2))}, rechts {_art(m.group(3))}.'
        m = re.search(r"'(\S+)' not supported between instances of '(\w+)' and '(\w+)'", s)
        if m: return f'Das lässt sich nicht mit {m.group(1)} vergleichen: Links steht {_art(m.group(2))}, rechts {_art(m.group(3))}.'
        m = re.search(r"(\w+)\(\) missing \d+ required", s)
        if m: return f'Beim Aufruf von {m.group(1)}(...) fehlt ein Wert in der Klammer.'
        m = re.search(r"(\w+)\(\) takes .* but (\d+) (?:was|were) given", s)
        if m: return f'{m.group(1)}(...) bekommt {m.group(2)} Wert(e), rechnet aber mit einer anderen Anzahl. Schau in die Klammer nach def {m.group(1)}.'
        m = re.search(r"'(\w+)' object is not iterable", s)
        if m: return 'Eine Zahl kann man nicht durchgehen. Meinst du range(...)?' if m.group(1) == 'int' else f'Das kann man nicht durchgehen, es ist {_art(m.group(1))}.'
        m = re.search(r"'(\w+)' object is not callable", s)
        if m: return f'Hier steht eine Klammer hinter etwas, das keine Funktion ist, sondern {_art(m.group(1))}. Fehlt ein * oder ein anderes Zeichen?'
        m = re.search(r"'(\w+)' object is not subscriptable", s)
        if m: return f'Eckige Klammern gehen hier nicht, denn das ist {_art(m.group(1))}.'
        m = re.search(r"'(\w+)' object cannot be interpreted as an integer", s)
        if m: return f'Hier wird eine ganze Zahl gebraucht, es ist aber {_art(m.group(1))}.'
        if 'has no len()' in s: return 'len(...) geht nur bei Texten, Listen und Wörterbüchern, nicht bei Zahlen.'
        return 'Zwei Dinge passen hier nicht zusammen, zum Beispiel Text und Zahl.'
    if isinstance(e, ValueError) and 'invalid literal for int' in s:
        return 'Dieser Text lässt sich nicht in eine Zahl umwandeln.'
    return 'Hier geht etwas schief.'

def _fehler(e, code, ns):
    msg = e.msg if isinstance(e, SyntaxError) else str(e)
    return {'fehler': _klartext(e, code, ns), 'zeile': _zeile(e), 'original': type(e).__name__ + ': ' + str(msg)}

def _fehlt(fname, ns):
    eigene = [n for n, v in ns.items() if getattr(getattr(v, '__code__', None), 'co_filename', '') == '<dein code>']
    v = _aehnlich(fname, eigene)
    if v: return f'Du hast die Funktion {v} genannt, gesucht ist {fname}. Achte auf jeden Buchstaben.'
    if eigene: return f'Deine Funktion heißt {eigene[0]}, der Kunde braucht aber {fname}.'
    return f'Die Funktion {fname} fehlt noch. Sie beginnt mit def {fname}(...):'

def _gleich(a, b):
    if isinstance(a, bool) or isinstance(b, bool):
        return type(a) == type(b) and a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return abs(a - b) < 1e-6
    return a == b

def _pruefe(code, fname, tests_json):
    tests = json.loads(tests_json)
    out = io.StringIO()
    res = {'fehler': None, 'zeile': None, 'original': '', 'tests': [], 'ausgabe': ''}
    ns = {}
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(code, '<dein code>', 'exec'), ns)
    except Exception as e:
        res.update(_fehler(e, code, ns))
        res['ausgabe'] = out.getvalue()[:2000]
        return json.dumps(res)
    f = ns.get(fname)
    if not callable(f):
        res['fehler'] = _fehlt(fname, ns)
        return json.dumps(res)
    for t in tests:
        try:
            with contextlib.redirect_stdout(out):
                got = f(*t['args'])
            r = {'ok': _gleich(got, t['erwartet']), 'bekommen': repr(got), 'art': type(got).__name__}
            if isinstance(got, str): r['text'] = got[:500]
            elif isinstance(got, (int, float)) and not isinstance(got, bool) and abs(got) < 1e15: r['zahl'] = got
            res['tests'].append(r)
        except Exception as e:
            res['tests'].append({'ok': False, 'bekommen': 'Fehler', **_fehler(e, code, ns)})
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
