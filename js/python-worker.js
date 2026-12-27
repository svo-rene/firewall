// Python im Web Worker: so kann die Seite eine Endlosschleife einfach abbrechen (Worker beenden).
importScripts('../vendor/pyodide/pyodide.js');

// Das Prüfprogramm (Python). Jeder Fehler kommt in drei Teilen zurück: zeile, fehler (einfaches Deutsch)
// und original (was Python wirklich sagt, wird klein darunter gezeigt).
const HARNESS = String.raw`
import json, io, contextlib, traceback, re, difflib, keyword, builtins, ast, sys

# input() gibt es im Browser nicht: Die Werte kommen über die Klammer der Funktion hinein
class _KeinInput(Exception): pass
def _input(*a): raise _KeinInput()
builtins.input = _input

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
    if re.match(r'def\s+\w+\s*\(\s*["\'\d]', z):
        return 'In der Klammer nach def stehen Namen, keine Werte. Den Wert bekommt die Funktion erst beim Aufruf.'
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
    if isinstance(e, _KeinInput):
        return 'input() brauchst du hier nicht. Niemand sitzt an der Tastatur, der Wert kommt schon durch die Klammer hinter dem Funktionsnamen herein.'
    if isinstance(e, UnboundLocalError):
        m = re.search(r"variable '(\w+)'", s)
        return f'{m.group(1) if m else "Die Variable"} hat hier noch keinen Wert. Leg die Variable an, bevor du sie benutzt, zum Beispiel vor der Schleife.'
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

def _zeig(v):
    # wie repr, aber Texte immer in doppelten Anführungszeichen wie im Auftrag
    if isinstance(v, str): return json.dumps(v, ensure_ascii=False)
    if type(v) in (list, dict) and '...' in repr(v): return repr(v) # enthält sich selbst
    if type(v) is list: return '[' + ', '.join(_zeig(x) for x in v) + ']'
    if type(v) is dict: return '{' + ', '.join(_zeig(k) + ': ' + _zeig(x) for k, x in v.items()) + '}'
    return repr(v)

def _fehler(e, code, ns, fname=None):
    if fname and type(e) is NameError and getattr(e, 'name', None) == fname:
        # gruss("Ada") steht im Code, aber die Funktion fehlt oder kommt erst weiter unten
        text = 'Diesen Aufruf brauchst du nicht, das Spiel probiert deine Funktion selbst aus. Lösche die Zeile.' if re.search(r'^\s*def\s+' + fname + r'\b', code, re.M) \
            else f'Hier rufst du {fname} auf, aber diese Funktion gibt es noch nicht. Du sollst sie erst bauen, mit def {fname}(...): am Anfang.'
        return {'fehler': text, 'zeile': _zeile(e), 'original': 'NameError: ' + str(e)}
    if isinstance(e, _KeinInput): return {'fehler': _klartext(e, code, ns), 'zeile': _zeile(e), 'original': ''}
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

# ── Typische Denkfehler erkennen, ohne das Programm auszuführen ──
# Ergebnis: {'hinweise': [{'art', 'zeile', 'text'}], 'benutzt': ['for', 'if', …], 'while': [Zeilen], 'aufrufe': [Funktionen], 'kurzform': [x for x in …]?}
# Die Hinweise zeigt das Spiel erst, wenn ein Test mehrmals gescheitert ist (siehe stufen.js).
def _laden(n): return {x.id for x in ast.walk(n) if isinstance(x, ast.Name) and isinstance(x.ctx, ast.Load)}
def _setzt(n):
    # Namen, die in diesem Stück Code verändert werden
    s = set()
    for x in ast.walk(n):
        if isinstance(x, ast.Name) and isinstance(x.ctx, ast.Store): s.add(x.id)
        elif isinstance(x, ast.Subscript) and not isinstance(x.ctx, ast.Load) and isinstance(x.value, ast.Name): s.add(x.value.id)
        elif isinstance(x, ast.Call) and isinstance(x.func, ast.Attribute) and isinstance(x.func.value, ast.Name): s.add(x.func.value.id)
    return s
def _ohne_innere(schleife):
    # alle Knoten der Schleife, aber nicht die in verschachtelten Schleifen
    stapel = list(schleife.body)
    while stapel:
        n = stapel.pop(0); yield n
        if not isinstance(n, (ast.For, ast.While)): stapel.extend(ast.iter_child_nodes(n))
def _sammelt(n):
    # Name, der hier weitergeführt wird: x = x + 1, x += 1, x.append(…)
    if isinstance(n, ast.AugAssign) and isinstance(n.target, ast.Name): return n.target.id
    if isinstance(n, ast.Assign) and isinstance(n.targets[0], ast.Name) and n.targets[0].id in _laden(n.value): return n.targets[0].id
    if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and n.func.attr == 'append' and isinstance(n.func.value, ast.Name): return n.func.value.id
    return None
def _leer(v): return isinstance(v, ast.Constant) or (isinstance(v, ast.List) and not v.elts) or (isinstance(v, ast.Dict) and not v.keys)

def _diagnose(code):
    res = {'hinweise': [], 'benutzt': [], 'while': [], 'aufrufe': [], 'kurzform': False}
    try:
        baum = ast.parse(code)
    except Exception:
        return res
    h = lambda art, n, text: res['hinweise'].append({'art': art, 'zeile': n.lineno, 'text': text})
    for n in ast.walk(baum):
        for art, typ in (('for', ast.For), ('while', ast.While), ('if', (ast.If, ast.IfExp))):
            if isinstance(n, typ) and art not in res['benutzt']: res['benutzt'].append(art)
        if isinstance(n, ast.While): res['while'].append(n.lineno)
        if isinstance(n, (ast.ListComp, ast.GeneratorExp, ast.SetComp, ast.DictComp)): res['kurzform'] = True
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id not in res['aufrufe']: res['aufrufe'].append(n.func.id)
    res['while'].sort()
    for f in [n for n in ast.walk(baum) if isinstance(n, ast.FunctionDef)]:
        parameter = [a.arg for a in f.args.args]
        for n in f.body:
            if isinstance(n, ast.Assign) and isinstance(n.targets[0], ast.Name) and n.targets[0].id in parameter and _leer(n.value):
                h('fest', n, f'Hier überschreibst du {n.targets[0].id} mit einem festen Wert. Lösche die Zeile: Den Wert bekommt die Funktion beim Aufruf.')
        for p in parameter:
            if p in _laden(f): continue
            # name steht nur in einem Text: "Hallo, name!"
            im_text = next((x for x in ast.walk(f) if isinstance(x, ast.Constant) and isinstance(x.value, str) and re.search(r'\b' + p + r'\b', x.value)), None)
            if im_text is not None and '{' + p + '}' in im_text.value:
                h('imtext', im_text, f'Damit Python {{{p}}} ersetzt, muss vor dem ersten Anführungszeichen ein f stehen: f"..."')
            elif im_text is not None:
                h('imtext', im_text, f'{p} steht hier in Anführungszeichen, für Python sind das nur Buchstaben. Beende den Text davor und hänge {p} mit + an, zum Beispiel: "Guten Tag, " + {p}')
            else: h('parameter', f, f'Du benutzt {p} nirgends. Das Ergebnis soll aber von {p} abhängen.')
        gibt = any(isinstance(n, ast.Return) and n.value is not None for n in ast.walk(f))
        for n in ast.walk(f):
            # Eine Zeile rechnet etwas aus, aber niemand hebt das Ergebnis auf: ergebnis + i
            if not isinstance(n, ast.Expr): continue
            v = n.value
            if isinstance(v, ast.Compare) and len(v.ops) == 1 and isinstance(v.ops[0], ast.Eq) and isinstance(v.left, ast.Name):
                h('verpufft', n, f'== vergleicht nur. Zum Speichern brauchst du ein einzelnes Gleichheitszeichen: {v.left.id} = ...')
            elif isinstance(v, ast.BinOp) or (isinstance(v, ast.Call) and ((isinstance(v.func, ast.Attribute) and v.func.attr in ('lower', 'upper', 'strip', 'replace')) or (isinstance(v.func, ast.Name) and v.func.id in ('round', 'str', 'int', 'len', 'sum', 'sorted')))):
                links = v
                while isinstance(links, ast.BinOp): links = links.left
                if isinstance(links, ast.Call) and isinstance(links.func, ast.Attribute): links = links.func.value
                name = links.id if isinstance(links, ast.Name) else None
                if not gibt and n is f.body[-1]: h('verpufft', n, 'Hier wird etwas ausgerechnet, aber nicht zurückgegeben. Es fehlt return am Anfang der Zeile.')
                else: h('verpufft', n, 'Diese Zeile rechnet etwas aus, merkt sich das Ergebnis aber nicht.' + (f' Speichere es mit {name} = ... am Anfang der Zeile.' if name else ' Speichere es in einer Variable.'))
        for n in ast.walk(f):
            if isinstance(n, ast.BoolOp) and any(isinstance(v, ast.Constant) and not isinstance(v.value, bool) for v in n.values):
                wort = 'or' if isinstance(n.op, ast.Or) else 'and'
                h('oder', n, f'Vor und nach {wort} muss jeweils ein ganzer Vergleich stehen, zum Beispiel: tier == "Hund" {wort} tier == "Katze"')
            if isinstance(n, ast.Return) and isinstance(n.value, ast.Call) and isinstance(n.value.func, ast.Name) and n.value.func.id == 'print':
                h('print', n, 'print(...) zeigt nur etwas an und gibt nichts zurück. Schreib den Wert direkt hinter return.')
        for s in [n for n in ast.walk(f) if isinstance(n, (ast.For, ast.While))]:
            wort = 'for' if isinstance(s, ast.For) else 'while'
            gesammelt = {}
            for n in _ohne_innere(s):
                x = _sammelt(n)
                if x: gesammelt.setdefault(x, n)
            for n in s.body:
                if isinstance(n, ast.Assign) and isinstance(n.targets[0], ast.Name) and _leer(n.value) and n.targets[0].id in gesammelt:
                    h('startwert', n, f'{n.targets[0].id} wird in jeder Runde wieder auf den Startwert gesetzt. Der Startwert gehört vor die Schleife.')
                fertig = isinstance(n, ast.Return) or (isinstance(n, ast.If) and n.orelse and isinstance(n.body[-1], ast.Return) and isinstance(n.orelse[-1], ast.Return))
                if fertig:
                    z = n if isinstance(n, ast.Return) else n.orelse[-1]
                    h('return', z, f'Dieses return steht in der Schleife. Die Funktion ist damit schon nach der ersten Runde fertig. Es gehört hinter die Schleife, so weit links wie {wort}.')
                if isinstance(n, ast.Assign) and isinstance(n.targets[0], ast.Name) and not _leer(n.value):
                    x = n.targets[0].id
                    vorher = any(isinstance(m, ast.Assign) and m.lineno < s.lineno and isinstance(m.targets[0], ast.Name) and m.targets[0].id == x for m in ast.walk(f))
                    danach = any(isinstance(m, ast.Return) and m.lineno > s.lineno and m.value is not None and x in _laden(m.value) for m in ast.walk(f))
                    if x not in _laden(n.value) and x not in gesammelt and vorher and danach:
                        h('ersetzt', n, f'{x} bekommt in jeder Runde einen ganz neuen Wert, der alte ist dann weg. Soll sich etwas ansammeln, muss {x} auch rechts vom = stehen.')
            if isinstance(s, ast.For) and isinstance(s.iter, ast.Call) and isinstance(s.iter.func, ast.Name) and s.iter.func.id == 'range' and len(s.iter.args) == 1 \
               and isinstance(s.iter.args[0], ast.Name) and isinstance(s.target, ast.Name) and any(s.target.id in _laden(x) for x in s.body):
                g = s.iter.args[0].id
                h('range', s, f'range({g}) beginnt bei 0 und hört vor {g} auf. {g} selbst kommt also nicht vor.')
            if isinstance(s, ast.While):
                aendert = set().union(*[_setzt(x) for x in s.body])
                raus = any(isinstance(x, (ast.Return, ast.Break)) for y in s.body for x in ast.walk(y))
                namen = [x for x in sorted(_laden(s.test)) if not hasattr(builtins, x)]
                if not raus and not (set(namen) & aendert):
                    eigene = [x for x in namen if x not in parameter] or namen
                    h('endlos', s, f'In dieser Schleife ändert sich {" oder ".join(eigene)} nie. Deshalb hört sie nicht auf.' if eigene else 'Diese Schleife hört nie auf, denn ihre Bedingung ist immer wahr.')
    rang = ['fest', 'imtext', 'verpufft', 'endlos', 'oder', 'startwert', 'return', 'ersetzt', 'print', 'parameter', 'range']
    res['hinweise'].sort(key=lambda x: rang.index(x['art']))
    return res

def _diagnose_json(code): return json.dumps(_diagnose(code))

# ── Schritt für Schritt: jede ausgeführte Zeile mit den Werten danach aufschreiben ──
class _Genug(BaseException): pass
def _kurz(v):
    s = _zeig(v)
    return s if len(s) <= 60 else s[:57] + '...'
# Jeder Schritt: {'zeile', 'werte', 'ausgabe', 'in': Name der Funktion, 'rahmen': Nummer des Aufrufs}
# dazu bei if/while/for 'art' und 'drin', vor dem Sprung in eine eigene Hilfsfunktion 'art': 'aufruf' und 'name', bei return 'rueck'
def _spur(code, fname, args_json, grenze=300):
    res = {'schritte': [], 'fehler': None, 'zeile': None, 'original': '', 'ergebnis': None, 'abgebrochen': False}
    out, ns = io.StringIO(), {}
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(code, '<dein code>', 'exec'), ns)
        f = ns.get(fname)
        if not callable(f):
            res['fehler'] = _fehlt(fname, ns)
            return json.dumps(res)
    except Exception as e:
        res.update(_fehler(e, code, ns, fname))
        return json.dumps(res)
    koepfe = {}
    for n in ast.walk(ast.parse(code)):
        if isinstance(n, (ast.If, ast.While, ast.For)) and n.body[0].lineno > n.lineno:
            koepfe[n.lineno] = (type(n).__name__.lower(), n.body[0].lineno, n.body[-1].end_lineno, ast.unparse(n.target) if isinstance(n, ast.For) else '')
    schritte, offen, nummern, geplatzt = res['schritte'], {}, {}, set()
    out.seek(0); out.truncate()
    werte = lambda fr: {k: _kurz(v) for k, v in fr.f_locals.items() if not callable(v)}
    def fertig(fr, naechste):
        s = offen.pop(id(fr), None)
        if s is None: return
        s['werte'] = werte(fr); s['ausgabe'] = out.getvalue()[-300:]
        k = koepfe.get(s['zeile'])
        if k:
            drin = naechste is not None and k[1] <= naechste <= k[2]
            s['art'] = k[0]; s['drin'] = drin; s['name'] = k[3]
    def melden(fr, ereignis, arg):
        if fr.f_code.co_filename != '<dein code>' or fr.f_code.co_name.startswith('<'): return None
        def neu(rahmen, zeile):
            if len(schritte) >= grenze: raise _Genug()
            s = {'zeile': zeile, 'werte': {}, 'ausgabe': '', 'in': rahmen.f_code.co_name, 'rahmen': nummern[id(rahmen)]}
            schritte.append(s); offen[id(rahmen)] = s
        if ereignis == 'call':
            nummern[id(fr)] = nummern['n'] = nummern.get('n', 0) + 1; geplatzt.discard(id(fr))
            # Eine Zeile ruft eine eigene Hilfsfunktion auf: erst der Sprung, dann deren Zeilen, dann der Rest der Zeile
            oben = fr.f_back
            while oben and oben.f_code.co_name.startswith('<') and oben.f_code.co_filename == '<dein code>': oben = oben.f_back
            s = offen.get(id(oben))
            if s:
                fertig(oben, None)
                s['art'] = 'aufruf'; s['name'] = fr.f_code.co_name + '(' + ', '.join(_kurz(fr.f_locals[x]) for x in fr.f_code.co_varnames[:fr.f_code.co_argcount]) + ')'
        elif ereignis == 'exception': geplatzt.add(id(fr))
        elif ereignis == 'line':
            geplatzt.discard(id(fr))
            if not schritte: res['anfang'] = werte(fr)
            fertig(fr, fr.f_lineno)
            neu(fr, fr.f_lineno)
        elif ereignis == 'return':
            s = offen.get(id(fr)); fertig(fr, None)
            if id(fr) in geplatzt: return melden # abgebrochen, es kommt nichts zurück
            if s: s['rueck'] = _kurz(arg)
            oben = fr.f_back
            while oben and oben.f_code.co_name.startswith('<') and oben.f_code.co_filename == '<dein code>': oben = oben.f_back
            if id(oben) in nummern: neu(oben, oben.f_lineno)
        return melden
    try:
        with contextlib.redirect_stdout(out):
            sys.settrace(melden)
            try: wert = f(*json.loads(args_json))
            finally: sys.settrace(None)
        res['ergebnis'] = _zeig(wert)
    except _Genug:
        res['abgebrochen'] = True
    except Exception as e:
        res.update(_fehler(e, code, ns, fname))
    return json.dumps(res)

def _pruefe(code, fname, tests_json):
    tests = json.loads(tests_json)
    out = io.StringIO()
    res = {'fehler': None, 'zeile': None, 'original': '', 'tests': [], 'ausgabe': ''}
    ns = {}
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(code, '<dein code>', 'exec'), ns)
    except Exception as e:
        res.update(_fehler(e, code, ns, fname))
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
            r = {'ok': _gleich(got, t['erwartet']), 'bekommen': _zeig(got), 'art': type(got).__name__}
            if isinstance(got, str): r['text'] = got[:500]
            elif isinstance(got, (int, float)) and not isinstance(got, bool) and abs(got) < 1e15: r['zahl'] = got
            res['tests'].append(r)
        except Exception as e:
            res['tests'].append({'ok': False, 'bekommen': 'Fehler', **_fehler(e, code, ns)})
    res['ausgabe'] = out.getvalue()[:2000]
    return json.dumps(res)
`;

// ── Laden ──
// Alle Dateien laufen durch dieses fetch: So kennt das Spiel den Fortschritt und merkt sofort, wenn das Netz etwas sperrt.
const GROESSE = 12.4e6; // Python und seine Standardbibliothek, ungefähr
let geladen = 0, letzteMeldung = 0;
const echtesFetch = self.fetch.bind(self);
self.fetch = async (...a) => {
  const name = String(a[0].url || a[0]).split('/').pop();
  try {
    const r = await echtesFetch(...a);
    if (!r.ok) throw new Error(`${name}: ${r.status}`);
    if (!r.body) return r;
    let anfang = name.endsWith('.wasm');
    const kopf = new Headers(r.headers);
    if (anfang) kopf.set('content-type', 'application/wasm'); // sonst liest der Browser die Datei gar nicht erst und die Prüfung unten läuft nie
    const zaehlen = new TransformStream({ transform(stueck, weiter) {
      // Manche Schulfilter schicken statt der Datei eine Sperrseite. Eine echte wasm-Datei beginnt mit 0 a s m.
      if (anfang) { anfang = false; if (stueck[0] !== 0 || stueck[1] !== 0x61) { weiter.error(new Error('gesperrt')); return melden(`${name}: gesperrt`); } }
      geladen += stueck.length;
      const p = Math.min(99, Math.round(100 * geladen / GROESSE));
      if (p > letzteMeldung) { letzteMeldung = p; postMessage({ typ: 'fortschritt', prozent: p }); }
      weiter.enqueue(stueck);
    } });
    return new Response(r.body.pipeThrough(zaehlen), { status: r.status, headers: kopf });
  } catch (e) { melden(`${name}: ${e.message || e}`); throw e; }
};
function melden(text) { postMessage({ typ: 'ladefehler', text }); }

let py = null;
(async () => {
  try {
    py = await loadPyodide({ indexURL: new URL('../vendor/pyodide/', self.location).href });
    py.runPython(HARNESS);
    postMessage({ typ: 'bereit' });
  } catch (e) { melden(String(e)); }
})();

function rufen(name, ...args) {
  const f = py.globals.get(name), r = f(...args);
  f.destroy();
  return r;
}

onmessage = (ev) => {
  const { id, art, code, funktion, tests, args } = ev.data;
  try {
    if (art === 'spur') return postMessage({ typ: 'ergebnis', id, ...JSON.parse(rufen('_spur', code, funktion, JSON.stringify(args))) });
    // Die Diagnose kommt vorab, denn bei einer Endlosschleife kommt danach nichts mehr
    postMessage({ typ: 'diagnose', id, diagnose: JSON.parse(rufen('_diagnose_json', code)) });
    postMessage({ typ: 'ergebnis', id, ...JSON.parse(rufen('_pruefe', code, funktion, JSON.stringify(tests))) });
  } catch (e) {
    postMessage({ typ: 'ergebnis', id, fehler: 'Interner Fehler: ' + e, tests: [], ausgabe: '' });
  }
};
