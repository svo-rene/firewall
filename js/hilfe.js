// 🔎 Suchfix: eine Suchmaschine auf dem Desktop, die Fragen aus einem (erfundenen) Programmier-Forum findet.
// Die Antworten helfen weiter, verraten aber nie die Lösung eines Auftrags: Beispiele sind immer andere Aufgaben.
//
// Eintrag: frage, von (wer gefragt hat), antwort (HTML), autor, punkte,
//          stichworte (für die Suche), themen (Auftrags-Ids oder Konzepte, für Vorschläge passend zum Auftrag)

const HILFE = [
  {
    frage: 'Hilfe, meine Funktion gibt nur None zurück!',
    stichworte: ['none', 'gibt nichts zurück', 'zurückgeben', 'rückgabe', 'print', 'return', 'leer', 'kommt nichts raus'],
    themen: ['start'],
    autor: 'py_oma', punkte: 2310,
    antwort: `Du hast wahrscheinlich <code>print</code> statt <code>return</code> benutzt. <code>print</code> zeigt etwas auf dem Bildschirm an, aber die Funktion <b>gibt nichts zurück</b> – und „nichts“ heißt in Python <code>None</code>.
<pre>def doppelt(x):
    print(x * 2)    # zeigt 10 an, gibt aber None zurück

def doppelt(x):
    return x * 2    # gibt 10 zurück</pre>
Die Tests prüfen, was <b>zurückkommt</b>, nicht was angezeigt wird. Also: <code>return</code>!`,
  },
  {
    frage: 'Was ist eigentlich der Unterschied zwischen print und return?',
    stichworte: ['print', 'return', 'unterschied', 'ausgabe', 'zurückgeben'],
    themen: ['start'],
    autor: 'lehrer_lempel', punkte: 1840,
    antwort: `<code>print(...)</code> ist für <b>Menschen</b>: Es schreibt etwas in die Ausgabe.<br>
<code>return ...</code> ist für <b>andere Programmteile</b>: Der Wert kommt beim Aufruf heraus und kann weiterverwendet werden.
<pre>ergebnis = doppelt(5)   # mit return steht hier 10 drin
print(ergebnis + 1)     # 11</pre>
Nach <code>return</code> ist die Funktion übrigens sofort fertig – Zeilen danach werden nicht mehr ausgeführt.`,
  },
  {
    frage: 'IndentationError: expected an indented block – was soll das?',
    stichworte: ['indentationerror', 'einrückung', 'eingerückt', 'leerzeichen', 'tab', 'indented', 'unexpected indent', 'block'],
    themen: ['start', 'if', 'for'],
    autor: 'spaces_not_tabs', punkte: 1520,
    antwort: `Python erkennt an der <b>Einrückung</b>, was zusammengehört. Nach jeder Zeile mit Doppelpunkt (<code>def</code>, <code>if</code>, <code>for</code> …) muss der nächste Block eingerückt sein – im Editor mit der Tab-Taste (4 Leerzeichen).
<pre>if x > 3:
    print("groß")   # eingerückt: gehört zum if
print("fertig")     # nicht eingerückt: kommt immer</pre>
„unexpected indent“ heißt umgekehrt: Da ist eine Zeile eingerückt, die es nicht sein sollte.`,
  },
  {
    frage: "SyntaxError: expected ':'",
    stichworte: ['syntaxerror', 'doppelpunkt', 'expected', 'syntax', 'schreibfehler', 'invalid syntax'],
    themen: ['start', 'if', 'for'],
    autor: 'kolon_kalle', punkte: 980,
    antwort: `Am Ende von <code>def</code>, <code>if</code>, <code>elif</code>, <code>else</code>, <code>for</code> und <code>while</code> fehlt der <b>Doppelpunkt</b>:
<pre>if alter > 12      # falsch
if alter > 12:     # richtig</pre>
Die Zeilennummer in der Fehlermeldung zeigt dir, wo Python gestolpert ist. Manchmal liegt der Fehler auch eine Zeile davor (zum Beispiel eine vergessene Klammer).`,
  },
  {
    frage: 'SyntaxError: unterminated string literal – was fehlt da?',
    stichworte: ['syntaxerror', 'unterminated', 'string', 'literal', 'anführungszeichen', 'gänsefüßchen', 'text'],
    themen: [],
    autor: 'komma_kira', punkte: 1190,
    antwort: `Irgendwo fehlt ein <b>Anführungszeichen</b>. Jeder Text braucht eins am Anfang <b>und</b> eins am Ende:
<pre>satz = "Tschüss, + tier + "!"     # falsch: hinter dem Komma fehlt eins
satz = "Tschüss, " + tier + "!"   # richtig</pre>
Trick: Schau auf die Farben im Editor. Texte sind grün. Ist etwas grün, das kein Text sein soll, fehlt davor ein Zeichen.`,
  },
  {
    frage: "SyntaxError: '(' was never closed – wo ist die Klammer?",
    stichworte: ['syntaxerror', 'klammer', 'klammern', 'never closed', 'unmatched', 'geschlossen'],
    themen: [],
    autor: 'klammer_affe', punkte: 940,
    antwort: `Zu jeder Klammer, die aufgeht, gehört eine, die zugeht. Zähl in der Zeile nach:
<pre>print(round(3.14159, 2)     # zwei auf, nur eine zu
print(round(3.14159, 2))    # richtig</pre>
Bei <code>unmatched ')'</code> ist es umgekehrt: Da ist eine zu viel.`,
  },
  {
    frage: 'SyntaxError: invalid syntax – ich finde den Fehler nicht!',
    stichworte: ['syntaxerror', 'invalid syntax', 'schreibfehler', 'tippfehler', 'schreibweise'],
    themen: [],
    autor: 'adleraugen_ali', punkte: 1620,
    antwort: `Python versteht die Zeile nicht. Geh die Liste durch:
<ol><li>Ist der Befehl richtig geschrieben? <code>return</code>, nicht <code>retrun</code> oder <code>Return</code></li>
<li>Steht zwischen zwei Teilen ein <code>+</code> oder ein Komma?</li>
<li>Sind alle Klammern und Anführungszeichen paarweise da?</li>
<li>Vergleichst du mit <code>==</code> und nicht mit <code>=</code>?</li>
<li>Steht der Fehler vielleicht in der Zeile <b>darüber</b>?</li></ol>`,
  },
  {
    frage: 'NameError: name ... is not defined',
    stichworte: ['nameerror', 'not defined', 'unbekannter name', 'tippfehler', 'variable', 'anführungszeichen'],
    themen: ['start', 'if', 'for', 'listen'],
    autor: 'buchstabendreher', punkte: 1210,
    antwort: `Python kennt den Namen nicht. Fast immer einer von drei Gründen:
<ol><li><b>Tippfehler</b>: <code>ergebniss</code> statt <code>ergebnis</code>, oder <code>Name</code> statt <code>name</code> (Groß/klein zählt!).</li>
<li><b>Anführungszeichen vergessen</b>: <code>print(Hallo)</code> sucht eine Variable namens Hallo – gemeint war <code>print("Hallo")</code>.</li>
<li>Die Variable wird benutzt, <b>bevor</b> sie einen Wert bekommt.</li></ol>`,
  },
  {
    frage: 'TypeError: can only concatenate str (not "int") to str',
    stichworte: ['typeerror', 'concatenate', 'str', 'int', 'text und zahl', 'verbinden', 'zusammenfügen', 'zahl in text'],
    themen: ['start', 'for'],
    autor: 'f_string_fan', punkte: 1675,
    antwort: `Du willst einen Text und eine Zahl mit <code>+</code> verbinden. Das geht nicht direkt – erst die Zahl in Text umwandeln:
<pre>alter = 15
"Ich bin " + alter          # Fehler
"Ich bin " + str(alter)     # "Ich bin 15"
f"Ich bin {alter}"          # f-String: geht auch</pre>`,
  },
  {
    frage: 'Wie hänge ich Texte zusammen?',
    stichworte: ['text', 'zusammen', 'verbinden', 'anhängen', 'string', 'plus', 'f-string', 'komma', 'ausrufezeichen'],
    themen: ['start', 'for'],
    autor: 'py_oma', punkte: 760,
    antwort: `Mit <code>+</code> klebst du Texte aneinander – ohne automatisches Leerzeichen!
<pre>tier = "Katze"
"Die " + tier + " schläft."   # "Die Katze schläft."
f"Die {tier} schläft."        # dasselbe als f-String</pre>
Achte genau auf Leerzeichen und Satzzeichen: Die Tests vergleichen Zeichen für Zeichen.`,
  },
  {
    frage: 'Zahl auf 2 Nachkommastellen runden?',
    stichworte: ['runden', 'round', 'nachkommastellen', 'komma', 'dezimal', 'kommazahl', 'float'],
    themen: ['brutto', 'rabatt'],
    autor: 'mathe_mia', punkte: 640,
    antwort: `Mit <code>round(zahl, stellen)</code>:
<pre>round(3.14159, 2)   # 3.14
round(2.5)          # 2  (ohne Stellen: ganze Zahl)</pre>
Kommazahlen schreibt man in Python mit <b>Punkt</b>: <code>1.5</code>, nicht <code>1,5</code>.`,
  },
  {
    frage: 'Wie gebe ich True oder False zurück?',
    stichworte: ['true', 'false', 'wahr', 'falsch', 'bool', 'wahrheitswert', 'ja nein'],
    themen: ['if', 'einlass', 'passwort', 'gerade'],
    autor: 'clean_coder', punkte: 1390,
    antwort: `Viele schreiben erst:
<pre>if punkte > 50:
    return True
else:
    return False</pre>
Das stimmt! Aber ein Vergleich <b>ist selbst schon</b> True oder False. Kürzer und sauberer:
<pre>return punkte > 50</pre>
(Gibt beim Kunden den ✨-Bonus für kurzen Code.)`,
  },
  {
    frage: 'Wie schreibt man ein if / else richtig?',
    stichworte: ['if', 'else', 'elif', 'wenn', 'sonst', 'bedingung', 'verzweigung', 'falls'],
    themen: ['if'],
    autor: 'lehrer_lempel', punkte: 1105,
    antwort: `<pre>if temperatur > 30:
    return "heiß"
elif temperatur > 15:
    return "angenehm"
else:
    return "kalt"</pre>
Doppelpunkt nicht vergessen, Inhalt einrücken. Python prüft von oben nach unten und nimmt den <b>ersten</b> Fall, der passt.`,
  },
  {
    frage: 'Mein Test an der Grenze schlägt fehl (> oder >=?)',
    stichworte: ['grenze', 'größer gleich', 'kleiner gleich', '>=', '<=', 'mindestens', 'höchstens', 'ab', 'über', 'vergleich', 'randfall'],
    themen: ['if', 'einlass', 'rabatt', 'passwort'],
    autor: 'randfall_rudi', punkte: 1450,
    antwort: `Klassiker! Lies den Auftrag ganz genau:
<ul><li>„<b>mindestens</b> 10“, „<b>ab</b> 10“ → <code>&gt;= 10</code> (10 gehört dazu)</li>
<li>„<b>mehr als</b> 10“, „<b>über</b> 10“, „<b>größer als</b> 10“ → <code>&gt; 10</code> (10 gehört nicht dazu)</li></ul>
Teste deine Funktion selbst mit genau der Grenze, z. B. <code>print(meine_funktion(10))</code>.`,
  },
  {
    frage: 'Was ist der Unterschied zwischen = und == ?',
    stichworte: ['=', '==', 'gleich', 'zuweisung', 'vergleich', 'ist gleich'],
    themen: ['if'],
    autor: 'kolon_kalle', punkte: 890,
    antwort: `<code>x = 5</code> <b>speichert</b> 5 in x (Zuweisung).<br><code>x == 5</code> <b>fragt</b>, ob x gleich 5 ist (Vergleich, ergibt True/False).
<pre>if x = 5:    # SyntaxError
if x == 5:   # richtig</pre>`,
  },
  {
    frage: 'Mehrere Vergleiche mit or – meine Bedingung ist immer wahr!',
    stichworte: ['or', 'and', 'oder', 'und', 'mehrere', 'vergleiche', 'bedingung', 'immer', 'wahr'],
    themen: [],
    autor: 'logik_lotte', punkte: 1310,
    antwort: `Auf beiden Seiten von <code>or</code> muss ein <b>ganzer</b> Vergleich stehen:
<pre>if tier == "Hund" or "Katze":            # falsch: immer wahr
if tier == "Hund" or tier == "Katze":    # richtig</pre>
Bei vielen Möglichkeiten ist <code>in</code> kürzer: <code>if tier in ["Hund", "Katze", "Igel"]:</code>`,
  },
  {
    frage: 'Rest beim Teilen – wie prüfe ich, ob eine Zahl durch 3 teilbar ist?',
    stichworte: ['rest', 'modulo', '%', 'teilbar', 'gerade', 'ungerade', 'teilen'],
    themen: ['gerade'],
    autor: 'mathe_mia', punkte: 720,
    antwort: `<code>%</code> gibt den Rest beim Teilen:
<pre>17 % 5    # 2   (17 = 3·5 + 2)
12 % 3    # 0   → 12 ist durch 3 teilbar</pre>
Ist der Rest 0, ist die Zahl teilbar.`,
  },
  {
    frage: 'for-Schleife von 1 bis n – meine Schleife hört eins zu früh auf',
    stichworte: ['for', 'range', 'schleife', 'bis', 'zählen', 'eins zu früh', 'letzte zahl', 'fehlt', 'wiederholen'],
    themen: ['for', 'summe', 'sterne'],
    autor: 'range_ranger', punkte: 1980,
    antwort: `<code>range</code> hört <b>vor</b> der Endzahl auf:
<pre>range(5)        # 0, 1, 2, 3, 4
range(1, 5)     # 1, 2, 3, 4
range(1, 5 + 1) # 1, 2, 3, 4, 5</pre>
Wenn du bis einschließlich n willst, nimm <code>range(1, n + 1)</code>.`,
  },
  {
    frage: 'Wie zähle ich mit range rückwärts?',
    stichworte: ['rückwärts', 'range', 'countdown', 'minus', 'schritt', 'absteigend', '-1'],
    themen: ['countdown'],
    autor: 'range_ranger', punkte: 830,
    antwort: `<code>range(start, stop, schritt)</code> – mit negativem Schritt geht es abwärts. Auch hier ist <code>stop</code> nicht mehr dabei:
<pre>for i in range(10, 0, -2):
    print(i)        # 10, 8, 6, 4, 2</pre>`,
  },
  {
    frage: 'Wie addiere ich in einer Schleife alles zusammen?',
    stichworte: ['summe', 'addieren', 'aufaddieren', 'zusammenzählen', 'zähler', 'akkumulator', '+=', 'hochzählen', 'zählen', 'anzahl'],
    themen: ['for', 'summe', 'vokale', 'logs', 'sterne', 'countdown'],
    autor: 'py_oma', punkte: 2045,
    antwort: `Das Muster heißt „Sammelvariable“: <b>vor</b> der Schleife anlegen, <b>in</b> der Schleife verändern, <b>nach</b> der Schleife zurückgeben.
<pre>def quadrate(n):          # 1 + 4 + 9 + … + n²
    gesamt = 0
    for i in range(1, n + 1):
        gesamt += i * i
    return gesamt          # nicht eingerückt: erst nach der Schleife!</pre>
Steht das <code>return</code> <b>in</b> der Schleife, ist die Funktion schon nach dem ersten Durchlauf fertig.`,
  },
  {
    frage: 'Meine Funktion hört nach dem ersten Schleifendurchlauf auf',
    stichworte: ['return', 'schleife', 'erster durchlauf', 'hört auf', 'zu früh', 'einrückung', 'nur einmal'],
    themen: ['for', 'listen'],
    autor: 'spaces_not_tabs', punkte: 1330,
    antwort: `Dein <code>return</code> ist wahrscheinlich zu weit eingerückt und steht <b>in</b> der Schleife. <code>return</code> beendet die Funktion sofort.
<pre>for x in liste:
    gesamt += x
    return gesamt   # falsch: nach dem 1. Element Schluss
return gesamt       # richtig: nach der Schleife</pre>`,
  },
  {
    frage: 'Wie gehe ich jeden Buchstaben in einem Text durch?',
    stichworte: ['buchstabe', 'zeichen', 'text', 'durchlaufen', 'string', 'for', 'jeden'],
    themen: ['vokale', 'for'],
    autor: 'f_string_fan', punkte: 910,
    antwort: `Eine for-Schleife geht direkt durch alle Zeichen:
<pre>for zeichen in "Hallo":
    print(zeichen)      # H, a, l, l, o</pre>`,
  },
  {
    frage: 'Groß- und Kleinschreibung ignorieren?',
    stichworte: ['groß', 'klein', 'lower', 'upper', 'großbuchstaben', 'kleinbuchstaben', 'case', 'egal ob'],
    themen: ['vokale', 'spam'],
    autor: 'clean_coder', punkte: 1060,
    antwort: `Wandle vor dem Vergleich alles in Kleinbuchstaben um:
<pre>"HaLLo".lower()          # "hallo"
"JA".lower() == "ja"     # True</pre>`,
  },
  {
    frage: 'Wie prüfe ich, ob etwas in einem Text oder einer Liste vorkommt?',
    stichworte: ['in', 'enthält', 'vorkommen', 'kommt vor', 'drin', 'suchen', 'enthalten', 'wort'],
    themen: ['vokale', 'spam', 'listen'],
    autor: 'py_oma', punkte: 1240,
    antwort: `Mit <code>in</code>:
<pre>"rot" in "Karotte"            # True
"x" in "aeiou"                # False
"Mo" in ["Mo", "Di", "Mi"]    # True</pre>`,
  },
  {
    frage: 'Länge eines Textes oder einer Liste?',
    stichworte: ['länge', 'len', 'anzahl zeichen', 'wie lang', 'wie viele'],
    themen: ['passwort', 'listen'],
    autor: 'mathe_mia', punkte: 580,
    antwort: `<code>len(...)</code>:
<pre>len("Hallo")       # 5
len([3, 1, 4])     # 3
len("")            # 0</pre>`,
  },
  {
    frage: 'Wie gehe ich eine Liste durch?',
    stichworte: ['liste', 'durchlaufen', 'element', 'for', 'jedes', 'list'],
    themen: ['listen', 'maximum', 'logs', 'spam'],
    autor: 'range_ranger', punkte: 1150,
    antwort: `<pre>noten = [2, 1, 3]
for note in noten:
    print(note)      # 2, 1, 3</pre>
Einen Index brauchst du dafür nicht. <code>liste[0]</code> ist das erste Element, <code>liste[-1]</code> das letzte.`,
  },
  {
    frage: 'Kleinstes oder größtes Element finden, ohne min() und max()?',
    stichworte: ['größte', 'kleinste', 'maximum', 'minimum', 'max', 'min', 'ohne', 'höchste', 'beste'],
    themen: ['maximum'],
    autor: 'algo_anton', punkte: 1720,
    antwort: `Idee: Merke dir „das Beste bisher“ und vergleiche jedes Element damit. Beispiel für das <b>kürzeste Wort</b>:
<pre>def kuerzestes(woerter):
    bisher = woerter[0]
    for w in woerter:
        if len(w) < len(bisher):
            bisher = w
    return bisher</pre>
Für deine Aufgabe musst du nur überlegen, <b>was</b> du vergleichst und in welche Richtung.`,
  },
  {
    frage: 'Wie prüfe ich, womit ein Text anfängt?',
    stichworte: ['startswith', 'anfang', 'beginnt', 'anfängt', 'endswith', 'endet', 'präfix'],
    themen: ['logs'],
    autor: 'f_string_fan', punkte: 690,
    antwort: `<pre>"Hallo Welt".startswith("Hallo")   # True
"bild.png".endswith(".png")         # True</pre>
Groß- und Kleinschreibung zählt dabei!`,
  },
  {
    frage: 'Wie zähle ich, wie oft etwas in einer Liste vorkommt?',
    stichworte: ['zählen', 'wie oft', 'anzahl', 'vorkommen', 'zähler', 'count'],
    themen: ['logs', 'vokale', 'listen'],
    autor: 'algo_anton', punkte: 940,
    antwort: `Zählervariable + Schleife + if:
<pre>def anzahl_negativ(zahlen):
    zaehler = 0
    for z in zahlen:
        if z < 0:
            zaehler += 1
    return zaehler</pre>`,
  },
  {
    frage: 'Mein Programm hängt / läuft ewig',
    stichworte: ['hängt', 'endlos', 'endlosschleife', 'ewig', 'friert', '3 sekunden', 'while', 'läuft länger'],
    themen: ['for', 'listen'],
    autor: 'buchstabendreher', punkte: 870,
    antwort: `Fast immer eine <b>Endlosschleife</b>: Die Bedingung einer <code>while</code>-Schleife wird nie falsch, weil sich die Variable darin nicht ändert.
<pre>i = 0
while i < 5:
    print(i)
    i += 1     # ohne diese Zeile läuft es ewig</pre>
Oft geht es mit einer <code>for</code>-Schleife einfacher.`,
  },
  {
    frage: 'Alle Beispiele stimmen, aber die versteckten Tests nicht?',
    stichworte: ['versteckt', 'randfall', 'randfälle', 'test', 'beispiele stimmen', 'trotzdem falsch', 'leer', '0', 'bonus'],
    themen: ['start', 'if', 'for', 'listen'],
    autor: 'randfall_rudi', punkte: 1880,
    antwort: `Die versteckten Tests probieren <b>Randfälle</b>. Überlege, was mit diesen Eingaben passiert:
<ul><li>leerer Text <code>""</code> oder leere Liste <code>[]</code></li>
<li>die Zahl <code>0</code> oder negative Zahlen</li>
<li>genau die <b>Grenze</b> aus dem Auftrag</li>
<li>Großbuchstaben, wenn sonst nur kleine vorkommen</li></ul>
Probiere sie mit <code>print(...)</code> unter deiner Funktion aus.`,
  },
  {
    frage: 'Wie bekomme ich meinen Code kürzer?',
    stichworte: ['kürzer', 'zeilen', 'sauber', 'bonus', 'weniger zeilen', 'kompakt', 'clean'],
    themen: ['start', 'if', 'for', 'listen'],
    autor: 'clean_coder', punkte: 1560,
    antwort: `Ein paar Tricks:
<ul><li>Vergleiche direkt zurückgeben: <code>return x > 5</code> statt if/else mit True/False.</li>
<li>Kein Zwischenspeichern, wenn du den Wert nur einmal brauchst: <code>return a * b</code>.</li>
<li><code>zaehler += 1</code> statt <code>zaehler = zaehler + 1</code> (spart keine Zeile, liest sich aber besser).</li>
<li>Kommentare und Leerzeilen zählen nicht mit.</li></ul>`,
  },
  {
    frage: 'IndexError: list index out of range',
    stichworte: ['indexerror', 'index', 'out of range', 'liste', 'leer'],
    themen: ['listen', 'maximum'],
    autor: 'algo_anton', punkte: 610,
    antwort: `Du greifst auf eine Stelle zu, die es nicht gibt. Eine Liste mit 3 Elementen hat die Indizes 0, 1, 2 – <code>liste[3]</code> gibt den Fehler. Auch <code>liste[0]</code> geht schief, wenn die Liste leer ist.`,
  },
  {
    frage: 'Wann nehme ich while und wann for?',
    stichworte: ['while', 'for', 'solange', 'schleife', 'unterschied', 'bis', 'wie oft'],
    themen: ['while', 'sparschwein', 'halbieren', 'collatz'],
    autor: 'range_ranger', punkte: 1420,
    antwort: `<b>for</b>, wenn du vorher weißt, wie oft (oder für jedes Element einer Liste). <b>while</b>, wenn du nur weißt, <b>wann Schluss ist</b>:
<pre>pegel = 0
stunden = 0
while pegel < 50:      # solange noch nicht voll
    pegel += 7
    stunden += 1</pre>
Frag dich: Wie lautet die Bedingung zum <b>Weitermachen</b>? Und was ändert sich in jedem Durchlauf?`,
  },
  {
    frage: 'KeyError im Wörterbuch – was heißt das?',
    stichworte: ['keyerror', 'schlüssel', 'wörterbuch', 'dict', 'nicht vorhanden', 'fehlt', 'get'],
    themen: ['dict', 'lager', 'bug_bestand', 'uebersetzer', 'woerter_zaehlen'],
    autor: 'krypto_karl', punkte: 1130,
    antwort: `Du schlägst einen Schlüssel nach, den es nicht gibt. Zwei Wege:
<pre>alter = {"Ada": 15}
if "Ben" in alter:          # erst prüfen
    print(alter["Ben"])
alter.get("Ben", "unbekannt")   # oder gleich mit Ersatzwert</pre>`,
  },
  {
    frage: 'Wie zähle ich mit einem Wörterbuch?',
    stichworte: ['wörterbuch', 'dict', 'zählen', 'anzahl', 'häufigkeit', 'eintrag anlegen'],
    themen: ['woerter_zaehlen', 'dict'],
    autor: 'algo_anton', punkte: 990,
    antwort: `Beim ersten Mal musst du den Eintrag <b>anlegen</b>, danach <b>erhöhen</b>. Beispiel mit Buchstaben:
<pre>haeufig = {}
for b in "anna":
    if b not in haeufig:
        haeufig[b] = 0
    haeufig[b] += 1
# {"a": 2, "n": 2}</pre>`,
  },
  {
    frage: 'Wie gehe ich ein Wörterbuch durch?',
    stichworte: ['wörterbuch', 'dict', 'durchlaufen', 'for', 'schlüssel', 'werte', 'größter wert'],
    themen: ['highscore', 'dict'],
    autor: 'py_oma', punkte: 870,
    antwort: `Eine for-Schleife liefert die <b>Schlüssel</b>, den Wert schlägst du nach:
<pre>preise = {"Tee": 2, "Saft": 3}
for getraenk in preise:
    print(getraenk, preise[getraenk])</pre>
Den „besten“ Eintrag findest du wie bei Listen: Merke dir den besten <b>Schlüssel</b> und vergleiche die Werte.`,
  },
  {
    frage: 'Wie finde ich einen Fehler in fremdem Code?',
    stichworte: ['fehlersuche', 'debuggen', 'bug', 'fehler finden', 'fremder code', 'praktikant', 'debug'],
    themen: ['fehlersuche'],
    autor: 'randfall_rudi', punkte: 2210,
    antwort: `<ol><li><b>Testen</b> drücken und vergleichen: Was kam heraus, was sollte herauskommen?</li>
<li>Den Code Zeile für Zeile <b>im Kopf ausführen</b>, mit dem Beispiel, das nicht stimmt. Notiere die Werte der Variablen auf Papier.</li>
<li><code>print(variable)</code> in die Schleife setzen, dann siehst du die Zwischenwerte unter den Tests.</li></ol>
Beliebte Fehler: <code>=</code> statt <code>+=</code>, <code>&gt;</code> statt <code>&gt;=</code>, <code>return</code> zu weit eingerückt, falscher Startwert.`,
  },
  {
    frage: 'Mehr als zwei Fälle mit if?',
    stichworte: ['elif', 'mehrere fälle', 'drei fälle', 'stufen', 'reihenfolge', 'noten'],
    themen: ['bewertung', 'if'],
    autor: 'lehrer_lempel', punkte: 780,
    antwort: `Dafür gibt es <code>elif</code>. Python nimmt den <b>ersten</b> passenden Fall, deshalb mit der strengsten Bedingung anfangen:
<pre>if alter >= 65:
    return "Rentner"
elif alter >= 18:
    return "erwachsen"
else:
    return "Kind"</pre>`,
  },
  {
    frage: 'Wie baue ich in einer Schleife eine neue Liste?',
    stichworte: ['append', 'neue liste', 'anhängen', 'filtern', 'liste füllen', 'hinzufügen'],
    themen: ['lange_woerter', 'uebersetzer', 'listen'],
    autor: 'py_oma', punkte: 1010,
    antwort: `Leere Liste anlegen, in der Schleife mit <code>append</code> füllen, am Ende zurückgeben:
<pre>gerade = []
for z in [1, 2, 3, 4]:
    if z % 2 == 0:
        gerade.append(z)
# [2, 4]</pre>`,
  },
  {
    frage: 'Mein Programm geht nicht – wo fange ich an?',
    stichworte: ['geht nicht', 'funktioniert nicht', 'klappt nicht', 'läuft nicht', 'stimmt nicht', 'kaputt', 'falsch', 'komme nicht weiter', 'was tun', 'fehler', 'problem'],
    themen: ['start'],
    autor: 'py_oma', punkte: 2750,
    antwort: `Geh der Reihe nach vor:
<ol><li>Steht da ein <b>roter Kasten</b> mit einer Zeilennummer? Dann schau dir genau diese Zeile an und die darüber.</li>
<li>Kein Fehler, aber falsches Ergebnis? Vergleiche „erwartet“ und „bekommen“ Zeichen für Zeichen.</li>
<li>Drücke <b>👣 Schritt für Schritt</b>. Da siehst du nach jeder Zeile, was in den Variablen steht.</li>
<li>Lies die Aufgabe noch einmal. Wie heißt die Funktion, was kommt hinein, was soll herauskommen?</li></ol>
Ändere immer nur <b>eine</b> Sache und teste dann wieder.`,
  },
  {
    frage: 'Wie setze ich den Wert einer Variable in einen Text ein?',
    stichworte: ['einsetzen', 'name in text', 'variable in text', 'einfügen', 'platzhalter', 'text', 'name', 'f-string', 'geschweifte klammer', 'anführungszeichen'],
    themen: ['start'],
    autor: 'f_string_fan', punkte: 1730,
    antwort: `In Anführungszeichen steht reiner Text. Python schaut dort nicht nach Variablen:
<pre>tier = "Katze"
"Das ist eine tier."          # Das ist eine tier.
"Das ist eine " + tier + "."  # Das ist eine Katze.
f"Das ist eine {tier}."       # geht auch: f davor, Name in { }</pre>
Mach also den Text vor der Variable zu, hänge sie mit <code>+</code> an und mach danach einen neuen Text auf.`,
  },
  {
    frage: 'Wie ändere ich einen Wert im Wörterbuch?',
    stichworte: ['wörterbuch', 'dict', 'ändern', 'eintragen', 'hinzufügen', 'neuer eintrag', 'überschreiben', 'wert setzen', 'löschen'],
    themen: ['dict', 'woerter_zaehlen', 'bug_bestand'],
    autor: 'krypto_karl', punkte: 920,
    antwort: `Schlüssel in eckige Klammern, dann zuweisen. Gibt es den Schlüssel noch nicht, wird er angelegt:
<pre>alter = {"Ada": 15}
alter["Ada"] = 16              # ändern
alter["Ben"] = 14              # neu eintragen
alter["Ada"] = alter["Ada"] + 1   # um 1 erhöhen
del alter["Ben"]               # löschen</pre>`,
  },
  {
    frage: 'Wie komme ich an das erste oder letzte Element einer Liste?',
    stichworte: ['liste', 'element', 'letztes', 'erstes', 'letzte', 'erste', 'index', 'position', 'stelle', '-1', 'eckige klammer'],
    themen: ['listen', 'maximum'],
    autor: 'range_ranger', punkte: 1080,
    antwort: `Mit der Nummer in eckigen Klammern. Python zählt ab <b>0</b>:
<pre>farben = ["rot", "grün", "blau"]
farben[0]                 # "rot"   (das erste)
farben[-1]                # "blau"  (das letzte)
farben[len(farben) - 1]   # auch das letzte</pre>
Bei einer leeren Liste gibt das einen IndexError. Mit Texten geht es genauso: <code>"Hallo"[0]</code> ist <code>"H"</code>.`,
  },
  {
    frage: 'Wie mache ich eine Variable um 1 größer oder kleiner?',
    stichworte: ['um 1 kleiner', 'um 1 größer', 'eins mehr', 'eins weniger', 'erhöhen', 'verringern', 'abziehen', 'wert ändern', 'variable', 'hochzählen', 'runterzählen', '-=', '+=', 'kleiner', 'größer'],
    themen: ['for', 'while', 'sparschwein'],
    autor: 'py_oma', punkte: 1340,
    antwort: `Rechne mit dem alten Wert und <b>speichere</b> das Ergebnis unter demselben Namen:
<pre>leben = 5
leben = leben - 1    # jetzt 4
leben -= 1           # Kurzform, jetzt 3
leben - 1            # ändert nichts! Das Ergebnis geht verloren.</pre>
Ohne <code>=</code> merkt sich Python nichts.`,
  },
  {
    frage: 'Wie schreibe ich eine Schleife?',
    stichworte: ['schleife', 'eine schleife', 'wiederholen', 'mehrmals', 'wiederholung', 'for', 'while', 'durchlauf', 'immer wieder'],
    themen: ['for'],
    autor: 'lehrer_lempel', punkte: 2120,
    antwort: `Weißt du, wie oft? Dann <code>for</code>. Was eingerückt ist, wird wiederholt:
<pre>for i in range(3):
    print("Hallo")      # dreimal
print("fertig")         # einmal, nach der Schleife</pre>
<code>i</code> ist dabei erst 0, dann 1, dann 2. Weißt du nur, <b>wann Schluss ist</b>, nimm <code>while</code>:
<pre>energie = 10
while energie > 0:
    energie = energie - 3</pre>
<b>Kurzschreibweisen</b> wie <code>sum(i for i in ...)</code> gibt es auch. Verlangt jemand eine Schleife, ist aber die lange Form mit eigener Zeile gemeint.`,
  },
  {
    frage: 'Wie rufe ich eine Funktion in einer anderen Funktion auf?',
    stichworte: ['funktion aufrufen', 'aufruf', 'aufrufen', 'hilfsfunktion', 'andere funktion', 'mehrere funktionen', 'wiederverwenden', 'def'],
    themen: ['bon', 'bericht'],
    autor: 'clean_coder', punkte: 1290,
    antwort: `Name, Klammern, Werte. Was die Funktion zurückgibt, kannst du gleich weiterverwenden:
<pre>def flaeche(a, b):
    return a * b

def streichen(a, b):
    liter = flaeche(a, b) / 10
    return round(liter, 1)</pre>
Beide <code>def</code> stehen ganz links. Und gib einer Variable nie denselben Namen wie einer Funktion, sonst findet Python die Funktion nicht mehr.`,
  },
];

// ── Suche ──
const STOPPWOERTER = new Set(['der', 'die', 'das', 'ein', 'eine', 'und', 'oder', 'ich', 'mein', 'meine', 'wie', 'was', 'ist', 'nicht', 'mit', 'in', 'zu', 'man', 'im', 'einen', 'einer', 'eines', 'einem', 'meinem', 'meiner', 'meinen', 'um', 'am', 'komme', 'soll', 'muss', 'will', 'wenn', 'da', 'an',
  'nur', 'bei', 'auf', 'den', 'dem', 'es', 'hilfe', 'python', 'funktioniert', 'geht', 'warum', 'wieso', 'kann', 'mache', 'mach', 'bitte', 'mir', 'von', 'für', 'mal']);

function norm(s) {
  return s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
}

// Wortstamm, grob: „letztes“, „letzte“ und „letzten“ sollen dasselbe finden
const stamm = (x) => x.length > 5 ? x.replace(/(ern|en|er|es|em|e|n|s)$/, '') : x;
const suchWoerter = (s) => norm(s).split(/[^a-z0-9=<>%+\-:]+/).filter(Boolean);
let SUCHLISTE = null; // je Eintrag: Wörter der Frage, Stichwörter und mehrteilige Stichwörter

function suchen(anfrage) {
  SUCHLISTE = SUCHLISTE || HILFE.map(h => ({ h, frage: suchWoerter(h.frage), sw: h.stichworte.flatMap(suchWoerter), ganze: h.stichworte.map(norm) }));
  const alles = ` ${suchWoerter(anfrage).join(' ')} `, ctx = suchKontext();
  const woerter = suchWoerter(anfrage).filter(x => (x.length > 1 && !STOPPWOERTER.has(x)) || ['=', '%', 'in'].includes(x));
  // Wie gut passt ein gesuchtes Wort? genau 3, gleicher Stamm 2.5, Wortanfang 2, irgendwo darin 1
  const guete = (x, liste) => Math.max(0, ...liste.map(y => y === x ? 3 : STOPPWOERTER.has(y) ? 0 : stamm(y) === stamm(x) ? 2.5 : Math.min(x.length, y.length) > 3 && (y.startsWith(x) || x.startsWith(y)) ? 2 : x.length > 3 && y.includes(x) ? 1 : 0));
  const passt = SUCHLISTE.map(e => woerter.map(x => Math.max(guete(x, e.sw), guete(x, e.frage) * 0.9)));
  // seltene Wörter sagen mehr aus als „liste“ oder „text“
  const wert = woerter.map((x, i) => Math.log(1 + HILFE.length / (1 + passt.filter(p => p[i] >= 2).length)));
  const treffer = SUCHLISTE.map((e, n) => {
    let p = passt[n].reduce((s, g, i) => s + g * wert[i], 0);
    for (const g of e.ganze) if (g.includes(' ') && alles.includes(` ${g} `)) p += 6; // „geht nicht“, „um 1 kleiner“
    if (p > 0 && e.h.themen.some(t => ctx.includes(t))) p += 1;
    return { h: e.h, p };
  }).filter(x => x.p > 0).sort((a, b) => b.p - a.p);
  const liste = treffer.filter(x => x.p > treffer[0].p * 0.25).slice(0, 7).map(x => x.h);
  return liste.length ? liste : ausAuftraegen(woerter);
}

// Nichts gefunden, aber das Wort kommt in einem Auftrag vor („Münzen“)? Dann das zeigen, was dort hilft.
function ausAuftraegen(woerter) {
  const lang = woerter.filter(x => x.length > 3);
  const a = [aktAuftrag, ...AUFTRAEGE, ...projektTeile()].find(x => x && (x === aktAuftrag || kann(x.konzept)) && lang.some(l => norm(`${x.kunde} ${x.story} ${x.aufgabe}`).includes(stamm(l))));
  return a ? [...new Set([a.id, a.konzept].flatMap(t => HILFE.filter(h => h.themen.includes(t))))].slice(0, 5) : [];
}

function suchKontext() {
  if (!aktAuftrag) return [];
  return [aktAuftrag.id, aktAuftrag.konzept, ...(aktAuftrag.fehlersuche ? ['fehlersuche'] : [])];
}

function vorschlaege() {
  const ctx = suchKontext();
  if (!ctx.length) return HILFE.filter(h => h.themen.includes('start')).slice(0, 5);
  const passt = (i) => HILFE.filter(h => ctx[i] && h.themen.includes(ctx[i]));
  return [...new Set([...passt(2), ...passt(0), ...passt(1)])].slice(0, 6); // Fehlersuche, Auftrag, Konzept
}

function sucheOeffnen(anfrage) {
  fensterOeffnen('w-suche');
  const feld = document.getElementById('such-feld');
  if (anfrage !== undefined) feld.value = anfrage;
  sucheZeigen();
  if (!matchMedia('(hover: none)').matches) feld.focus(); // auf dem Tablet ginge sonst die Tastatur auf
}

function sucheZeigen() {
  const anfrage = document.getElementById('such-feld').value.trim();
  const box = document.getElementById('such-ergebnis');
  let liste, kopf;
  if (!anfrage) {
    liste = vorschlaege();
    kopf = aktAuftrag ? `<p class="leise">Häufig gesucht zu <b>${aktAuftrag.funktion}(…)</b>:</p>` : '<p class="leise">Häufig gesucht:</p>';
  } else {
    liste = suchen(anfrage);
    kopf = `<p class="leise">Ungefähr ${liste.length ? liste.length * 1370 + 42 : 0} Ergebnisse (0,${Math.floor(Math.random() * 40) + 10} Sekunden)</p>`;
  }
  if (anfrage && !liste.length) {
    box.innerHTML = kopf + `<p>Keine Treffer für „${w(anfrage)}“. Tipp: Suche nach der <b>Fehlermeldung</b> (z. B. <i>NameError</i>) oder beschreibe, was passiert (z. B. <i>gibt None zurück</i>).</p>`;
    return;
  }
  box.innerHTML = kopf + liste.map((h, i) => `
    <div class="treffer">
      <div class="t-url">codefragen.example › python › ${norm(h.frage).replace(/[^a-z0-9]+/g, '-').slice(0, 40)}</div>
      <button class="t-titel" data-i="${HILFE.indexOf(h)}">${w(h.frage)}</button>
      <div class="t-vorschau">✔ ${h.punkte} Punkte · beantwortet von ${h.autor}</div>
      <div class="t-antwort" hidden></div>
    </div>`).join('');
  box.querySelectorAll('.t-titel').forEach(b => b.onclick = () => {
    const h = HILFE[+b.dataset.i], a = b.parentElement.querySelector('.t-antwort');
    a.innerHTML = `<div class="frage-box"><b>Frage:</b> ${w(h.frage)}</div><div class="antwort-box"><div class="akzeptiert">✔ Akzeptierte Antwort von <b>${h.autor}</b> (${h.punkte})</div>${h.antwort}</div>`;
    a.hidden = !a.hidden;
  });
}

// Passende Suche zu einem Testergebnis (für den Knopf unter den Tests)
function suchVorschlagFuer(res) {
  // Die meisten Fehler passieren erst beim Aufruf und stehen dann im Testergebnis, nicht in res
  const f = [res.fehler, res.original, ...(res.tests || []).map(t => t.original)].filter(Boolean).join(' ');
  if (res.endlos) return 'programm hängt endlosschleife';
  if (/IndentationError|TabError/.test(f)) return 'IndentationError einrückung';
  if (/SyntaxError/.test(f)) {
    if (/unterminated/.test(f)) return 'SyntaxError anführungszeichen';
    if (/never closed|unmatched|does not match/.test(f)) return 'SyntaxError klammer';
    if (/'=='/.test(f)) return 'unterschied = ==';
    if (/fehlt ein Doppelpunkt/.test(f)) return 'SyntaxError doppelpunkt';
    return 'SyntaxError invalid syntax';
  }
  if (/def \w+\(\.\.\.\)|Diesen Aufruf brauchst du nicht/.test(res.fehler || '')) return null; // die Meldung sagt schon alles
  if (/NameError/.test(f)) return 'NameError not defined';
  if (/concatenate/.test(f)) return 'text und zahl verbinden';
  if (/KeyError/.test(f)) return 'KeyError wörterbuch';
  if (/UnboundLocalError/.test(f)) return 'NameError variable';
  if (/IndexError/.test(f)) return 'IndexError list index out of range';
  // Kein Fehler, aber falsche Ergebnisse: nach dem erkannten Denkfehler suchen
  const falsch = (res.tests || []).filter(t => !t.ok);
  const art = falsch.length && res.diagnose && (res.diagnose.hinweise[0] || {}).art;
  const suche = { imtext: 'name in text einsetzen', verpufft: 'variable um 1 größer machen', return: 'funktion hört nach dem ersten schleifendurchlauf auf', range: 'schleife hört eins zu früh auf', startwert: 'in einer schleife alles zusammen addieren', ersetzt: 'in einer schleife alles zusammen addieren', oder: 'mehrere vergleiche mit or' };
  if (suche[art]) return suche[art];
  if (falsch.length && falsch[0].bekommen === 'None') return 'meine funktion gibt nur None zurück';
  return null;
}

function sucheEinrichten() {
  const feld = document.getElementById('such-feld');
  feld.addEventListener('keydown', e => { if (e.key === 'Enter') sucheZeigen(); });
  document.getElementById('such-los').onclick = sucheZeigen;
}
