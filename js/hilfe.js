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
    themen: ['for', 'listen', 'while', 'spardose'],
    autor: 'buchstabendreher', punkte: 870,
    antwort: `Fast immer eine <b>Endlosschleife</b>: Die Bedingung einer <code>while</code>-Schleife wird nie falsch, weil sich die Variable darin nicht ändert.
<pre>i = 0
while i < 5:
    print(i)
    i += 1     # ohne diese Zeile läuft es ewig</pre>
Oft geht es mit einer <code>for</code>-Schleife einfacher. Wenn nur <b>ein bestimmter Fall</b> ewig läuft (z. B. wenn jeden Tag 0 dazukommt), fang ihn <b>vor</b> der Schleife mit einem <code>if</code> ab.`,
  },
  {
    frage: 'for oder while – wann nehme ich was?',
    stichworte: ['while', 'for', 'unterschied', 'solange', 'wie oft', 'schleife', 'wann'],
    themen: ['while', 'spardose', 'for'],
    autor: 'lehrer_lempel', punkte: 1290,
    antwort: `<b>for</b>, wenn du weißt, wie oft oder worüber du gehst: jedes Zeichen eines Textes, jedes Element einer Liste, <code>range(10)</code>.<br>
<b>while</b>, wenn du es vorher <b>nicht</b> weißt und nur sagen kannst, <b>solange</b> was gilt:
<pre>zahl = 1
schritte = 0
while zahl < 1000:     # wie oft? weiß man vorher nicht
    zahl = zahl * 3
    schritte += 1</pre>
Wichtig: In der while-Schleife muss sich etwas ändern, das die Bedingung irgendwann falsch macht.`,
  },
  {
    frage: 'Wie prüfe ich, ob in einem Text eine Ziffer oder ein Großbuchstabe vorkommt?',
    stichworte: ['ziffer', 'großbuchstabe', 'grossbuchstabe', 'kleinbuchstabe', 'isdigit', 'isupper', 'islower', 'isalpha', 'passwort', 'zeichen prüfen', 'buchstabe'],
    themen: ['passwort', 'palindrom'],
    autor: 'krypto_karl', punkte: 1130,
    antwort: `Geh mit einer Schleife durch alle Zeichen und merke dir in einer Variable, ob du etwas gefunden hast:
<pre>hat_ausrufezeichen = False
for z in text:
    if z == "!":
        hat_ausrufezeichen = True</pre>
Für einzelne Zeichen gibt es fertige Prüfungen: <code>z.isdigit()</code> (Ziffer), <code>z.isupper()</code> (groß), <code>z.islower()</code> (klein), <code>z.isalpha()</code> (Buchstabe).`,
  },
  {
    frage: 'TypeError: object of type "int" has no len()',
    stichworte: ['typeerror', 'has no len', 'int', 'kein text', 'isinstance', 'datentyp', 'zahl statt text'],
    themen: ['passwort'],
    autor: 'bug_basti', punkte: 640,
    antwort: `Deine Funktion hat eine <b>Zahl</b> bekommen, wo du einen Text erwartet hast. <code>len</code> geht nur bei Texten und Listen.
Prüfe vorher den Datentyp:
<pre>if not isinstance(wert, str):
    return False</pre>`,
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
    frage: 'Was ist ein Dictionary (dict) und wie lege ich Einträge an?',
    stichworte: ['dict', 'wörterbuch', 'woerterbuch', 'dictionary', 'schlüssel', 'schluessel', 'wert', 'geschweifte klammern', '{}', 'eintrag'],
    themen: ['dict', 'woerter', 'lager', 'telefon', 'wahl'],
    autor: 'lehrer_lempel', punkte: 1520,
    antwort: `Ein Dictionary speichert <b>Paare</b>: Schlüssel → Wert. Statt einer Nummer wie bei Listen benutzt du den Schlüssel, um an den Wert zu kommen.
<pre>farben = {}                 # leeres Dictionary
farben["Himmel"] = "blau"   # neuer Eintrag
farben["Gras"] = "grün"
print(farben["Himmel"])     # blau
print("Sonne" in farben)    # False</pre>
Geschweifte Klammern <code>{}</code>, nicht eckige!`,
  },
  {
    frage: 'Wie zähle ich mit einem dict, wie oft etwas vorkommt?',
    stichworte: ['zählen', 'zaehlen', 'wie oft', 'häufigkeit', 'haeufigkeit', 'dict', 'wörter zählen', 'vorkommen', 'anzahl'],
    themen: ['woerter', 'wahl', 'dict'],
    autor: 'zaehl_zora', punkte: 980,
    antwort: `Das klassische Muster: Neue Dinge bekommen 1, bekannte werden um 1 erhöht.
<pre>zaehler = {}
for farbe in ["rot", "blau", "rot"]:
    if farbe in zaehler:
        zaehler[farbe] += 1
    else:
        zaehler[farbe] = 1
# {"rot": 2, "blau": 1}</pre>
Kürzer geht es mit <code>zaehler[farbe] = zaehler.get(farbe, 0) + 1</code>.`,
  },
  {
    frage: 'KeyError – was heißt das?',
    stichworte: ['keyerror', 'key error', 'schlüssel fehlt', 'dict absturz', 'gibt es nicht', 'get'],
    themen: ['lager', 'telefon', 'dict'],
    autor: 'bug_basti', punkte: 870,
    antwort: `Du hast in einem Dictionary nach einem Schlüssel gefragt, den es nicht gibt.
<pre>alter = {"Ada": 36}
alter["Bob"]            # KeyError: 'Bob'
if "Bob" in alter:      # erst prüfen …
    print(alter["Bob"])
alter.get("Bob", 0)     # … oder get mit Standardwert</pre>`,
  },
  {
    frage: 'Liste in einer Liste – wie komme ich an die einzelnen Werte?',
    stichworte: ['liste in liste', 'verschachtelt', 'tabelle', 'zwei schleifen', 'schleife in schleife', 'reihe', 'saal', 'matrix', '[][]'],
    themen: ['beste_reihe', 'kinosaal'],
    autor: 'py_oma', punkte: 1210,
    antwort: `Mit zwei Klammern: zuerst die äußere Liste (z. B. die Zeile), dann die innere (die Spalte).
<pre>feld = [["X", "O"], ["O", "X"]]
feld[1][0]          # "O"
for zeile in feld:
    for zeichen in zeile:
        print(zeichen)</pre>
Brauchst du die <b>Nummer</b> der Zeile, nimm <code>for i in range(len(feld)):</code> und dann <code>feld[i]</code>.`,
  },
  {
    frage: 'Wie komme ich nach z wieder zu a? (Buchstaben verschieben)',
    stichworte: ['caesar', 'verschlüsseln', 'verschluesseln', 'buchstaben verschieben', 'alphabet', 'nach z', 'index', 'modulo', '%', 'im kreis'],
    themen: ['caesar'],
    autor: 'krypto_karl', punkte: 1404,
    antwort: `Rechne mit <b>Positionen</b> statt mit Buchstaben und nimm am Ende den Rest beim Teilen durch 26:
<pre>abc = "abcdefghijklmnopqrstuvwxyz"
pos = abc.index("y")      # 24
neu = (pos + 4) % 26      # 28 % 26 = 2
print(abc[neu])           # c</pre>
Das ist wie bei einer Uhr: Nach 23 Uhr kommt 0 Uhr.`,
  },
];

// ── Suche ──
const STOPPWOERTER = new Set(['der', 'die', 'das', 'ein', 'eine', 'und', 'oder', 'ich', 'mein', 'meine', 'wie', 'was', 'ist', 'nicht', 'mit', 'in', 'zu', 'man',
  'nur', 'bei', 'auf', 'den', 'dem', 'es', 'hilfe', 'python', 'funktioniert', 'geht', 'warum', 'wieso', 'kann', 'mache', 'mach', 'bitte', 'mir', 'von', 'für', 'mal']);

function norm(s) {
  return s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
}

function suchen(anfrage) {
  const woerter = norm(anfrage).split(/[^a-z0-9=<>%+\-:]+/).filter(w => w.length > 1 && !STOPPWOERTER.has(w) || ['=', '%', 'in'].includes(w));
  const ctx = suchKontext();
  return HILFE.map(h => {
    const sw = h.stichworte.map(norm), text = norm(h.frage + ' ' + h.stichworte.join(' '));
    let p = 0;
    for (const w of woerter) {
      if (sw.includes(w)) p += 3;
      else if (sw.some(s => s.includes(w) || (w.length > 3 && w.includes(s)))) p += 2;
      else if (text.includes(w)) p += 1;
    }
    if (p > 0 && h.themen.some(t => ctx.includes(t))) p += 1;
    return { h, p };
  }).filter(x => x.p > 0).sort((a, b) => b.p - a.p).slice(0, 7).map(x => x.h);
}

function suchKontext() {
  if (!aktAuftrag) return [];
  return [aktAuftrag.id, aktAuftrag.konzept];
}

function vorschlaege() {
  const ctx = suchKontext();
  if (!ctx.length) return HILFE.filter(h => h.themen.includes('start')).slice(0, 5);
  return [...HILFE.filter(h => h.themen.includes(ctx[0])), ...HILFE.filter(h => h.themen.includes(ctx[1]) && !h.themen.includes(ctx[0]))].slice(0, 6);
}

function sucheOeffnen(anfrage) {
  fensterOeffnen('w-suche');
  const feld = document.getElementById('such-feld');
  if (anfrage !== undefined) feld.value = anfrage;
  sucheZeigen();
  feld.focus();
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
  const f = res.fehler || '';
  if (/Endlosschleife/.test(f)) return 'programm hängt endlosschleife';
  if (/IndentationError/.test(f)) return 'IndentationError einrückung';
  if (/SyntaxError/.test(f)) return 'SyntaxError ' + (f.includes("':'") ? 'doppelpunkt' : '');
  if (/NameError/.test(f)) return 'NameError not defined';
  if (/concatenate/.test(f)) return 'text und zahl verbinden';
  if (/IndexError/.test(f)) return 'IndexError list index out of range';
  if (res.tests && res.tests.some(t => !t.ok && t.bekommen === 'None')) return 'meine funktion gibt nur None zurück';
  return null;
}

function sucheEinrichten() {
  const feld = document.getElementById('such-feld');
  feld.addEventListener('keydown', e => { if (e.key === 'Enter') sucheZeigen(); });
  document.getElementById('such-los').onclick = sucheZeigen;
}
