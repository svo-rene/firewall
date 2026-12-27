// Erklärkarten: Bevor ein neuer Programmierbegriff zum ersten Mal gebraucht wird, erklärt ihn eine kurze Karte.
// Über „📘 … erklärt“ im Code-Editor lässt sie sich jederzeit wieder öffnen.
// Wichtig: Die Beispiele lösen nie einen Auftrag, sie zeigen nur das Muster.
const KARTEN = {
  start: { titel: 'Funktionen & return', html: `
    <p>Eine <b>Funktion</b> ist eine kleine Maschine: Du wirfst etwas hinein, sie gibt etwas zurück.</p>
<pre>def zuruf(tier):
    return "Los, " + tier + "!"

zuruf("Pferd")   # → "Los, Pferd!"</pre>
    <ul><li><code>def</code> baut die Funktion, in der Klammer steht, was hineinkommt.</li>
    <li><code>return</code> gibt das Ergebnis zurück. <code>print</code> würde es nur anzeigen.</li>
    <li>Alles, was zur Funktion gehört, ist eingerückt (Tab-Taste).</li></ul>` },
  if: { titel: 'if / else', html: `
    <p>Mit <code>if</code> entscheidet dein Programm: <b>Wenn</b> etwas stimmt, mach das eine, <b>sonst</b> das andere.</p>
<pre>def getraenk(temperatur):
    if temperatur &gt; 25:
        return "Eistee"
    else:
        return "Kakao"

getraenk(30)   # → "Eistee"</pre>
    <ul><li>Vergleiche: <code>&gt;</code> <code>&lt;</code> <code>&gt;=</code> (größer oder gleich) <code>&lt;=</code> <code>==</code> (gleich)</li>
    <li>Nach der Bedingung kommt ein Doppelpunkt, danach wird eingerückt.</li></ul>` },
  for: { titel: 'for-Schleifen', html: `
    <p>Eine <code>for</code>-Schleife wiederholt etwas, und zählt dabei mit.</p>
<pre>def verdoppelt(n):
    zahl = 1
    for i in range(1, n + 1):
        zahl = zahl * 2
    return zahl

verdoppelt(3)   # 1 → 2 → 4 → 8</pre>
    <ul><li><code>range(1, 4)</code> liefert 1, 2, 3 – die letzte Zahl ist <b>nicht</b> dabei.</li>
    <li>Vor der Schleife etwas anlegen, in der Schleife verändern, <b>nach</b> der Schleife zurückgeben.</li></ul>` },
  listen: { titel: 'Listen', html: `
    <p>Eine <b>Liste</b> speichert viele Werte hintereinander. Eine Schleife holt sie einzeln heraus.</p>
<pre>tiere = ["Hund", "Katze", "Igel"]
tiere[0]        # → "Hund"   (gezählt wird ab 0!)
len(tiere)      # → 3

for tier in tiere:
    print(tier) # Hund, Katze, Igel</pre>
    <ul><li>Im <code>for</code> steht <code>tier</code> nacheinander für jedes Element.</li>
    <li><code>tiere.append("Maus")</code> hängt etwas hinten an.</li>
    <li>Eine Liste kann auch leer sein: <code>[]</code>. Dann läuft die Schleife kein einziges Mal.</li></ul>` },
  // Zusatzkarte: kein eigener Begriff, kommt vor Aufträgen mit extra: 'texte'
  texte: { titel: 'Texte untersuchen', html: `
    <p>Ein Text ist eine Reihe von Zeichen. Du kannst ihn durchgehen und durchsuchen.</p>
<pre>for zeichen in "Hey":
    print(zeichen)          # H, e, y

"und" in "Hundehütte"       # → True
"MoIn".lower()              # → "moin"
"Moin".startswith("Mo")     # → True</pre>
    <ul><li><code>in</code> fragt: Kommt das vor? Das geht auch mit einem einzelnen Zeichen.</li>
    <li>Python unterscheidet Groß und Klein. Mit <code>.lower()</code> machst du erst alles klein.</li></ul>` },
  while: { titel: 'while-Schleifen', html: `
    <p>Bei <code>for</code> weißt du vorher, wie oft wiederholt wird. <code>while</code> läuft, <b>solange</b> eine Bedingung stimmt.</p>
<pre>def stapel(hoehe):
    kisten = 0
    while hoehe &gt;= 30:       # solange noch Platz ist
        hoehe = hoehe - 30   # eine Kiste ist 30 cm hoch
        kisten = kisten + 1
    return kisten

stapel(100)   # → 3</pre>
    <ul><li>In der Schleife <b>muss</b> sich etwas ändern, sonst läuft sie ewig.</li>
    <li>Stimmt die Bedingung von Anfang an nicht, läuft sie gar nicht.</li></ul>` },
  dict: { titel: 'Wörterbücher (dict)', html: `
    <p>Ein <b>Wörterbuch</b> merkt sich Paare: Zu jedem <b>Schlüssel</b> gehört ein <b>Wert</b>. Du schlägst nach, statt zu suchen.</p>
<pre>beine = {"Hund": 4, "Huhn": 2}
beine["Huhn"]        # → 2
beine["Spinne"] = 8  # neuer Eintrag
"Fisch" in beine     # → False

for tier in beine:
    print(tier, beine[tier])</pre>
    <ul><li>Einen Schlüssel nachschlagen, den es nicht gibt, ist ein Fehler (<code>KeyError</code>).</li>
    <li>Prüfe vorher mit <code>in</code>, oder nimm <code>beine.get("Fisch", …)</code> mit einem Ersatzwert.</li></ul>` },
};

// Alle Karten, die zu einem Auftrag gehören
function kartenVon(a) { return [a.konzept, ...(a.extra ? [a.extra] : [])]; }

function karteZeigen(konzept, danach) {
  const k = KARTEN[konzept]; if (!k) return danach && danach();
  if (!S.karten.includes(konzept)) { S.karten.push(konzept); speichern(); }
  alarm('📘 ' + k.titel, `<div class="lernkarte">${k.html}</div>`, [['Verstanden, los!', danach, 'gross']], 'info');
}
