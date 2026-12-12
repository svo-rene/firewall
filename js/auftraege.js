// Alle Aufträge. Jeder Auftrag = eine Python-Funktion.
// Welche davon Hauptmissionen sind und in welcher Reihenfolge, steht in kampagne.js.
// Alle anderen sind Nebenjobs: jederzeit machbar (sobald man das Konzept kann), bringen nur Geld.
// tests: sichtbar (Beispiele im Auftrag), versteckt: Randfälle, nur beim Abgeben.
// zeilen: so viele Zeilen (ohne Leerzeilen/Kommentare) erwartet der Kunde höchstens → Bonus „sauber“.
// konzept: wird freigeschaltet, wenn der Auftrag vollständig (sichtbar) gelöst ist.

const KONZEPTE = {
  start: 'Funktionen & return',
  if: 'if / else',
  for: 'for-Schleifen',
  listen: 'Listen',
};

const AUFTRAEGE = [
  {
    id: 'gruss', kunde: '☕ Café Bytebohne', konzept: 'start', lohn: 30, zeilen: 2,
    story: 'Unsere Kasse soll Gäste begrüßen. Kannst du das schnell programmieren?',
    aufgabe: 'Schreibe <code>gruss(name)</code>. Die Funktion gibt <code>"Hallo, NAME!"</code> zurück.',
    funktion: 'gruss',
    start: 'def gruss(name):\n    # dein Code\n    ',
    tests: [
      { args: ['Ada'], erwartet: 'Hallo, Ada!' },
      { args: ['Linus'], erwartet: 'Hallo, Linus!' },
    ],
    versteckt: [
      { args: [''], erwartet: 'Hallo, !' },
      { args: ['Grace Hopper'], erwartet: 'Hallo, Grace Hopper!' },
    ],
  },
  {
    id: 'brutto', kunde: '🛒 Pixelmarkt', konzept: 'start', lohn: 35, zeilen: 2,
    story: 'Wir brauchen den Preis mit Mehrwertsteuer (19 %).',
    aufgabe: 'Schreibe <code>brutto(netto)</code>. Gib <code>netto * 1.19</code> zurück, gerundet auf 2 Stellen (<code>round(x, 2)</code>).',
    funktion: 'brutto',
    start: 'def brutto(netto):\n    ',
    tests: [
      { args: [100], erwartet: 119.0 },
      { args: [10], erwartet: 11.9 },
    ],
    versteckt: [
      { args: [0], erwartet: 0.0 },
      { args: [9.99], erwartet: 11.89 },
    ],
  },
  {
    id: 'einlass', kunde: '🎮 LAN-Party „Lagfrei“', konzept: 'if', lohn: 40, zeilen: 4,
    story: 'Rein dürfen nur Leute ab 16. Der Türsteher will eine App.',
    aufgabe: 'Schreibe <code>darf_rein(alter)</code>. Gib <code>True</code> zurück, wenn das Alter mindestens 16 ist, sonst <code>False</code>.',
    funktion: 'darf_rein',
    start: 'def darf_rein(alter):\n    ',
    tests: [
      { args: [18], erwartet: true },
      { args: [12], erwartet: false },
    ],
    versteckt: [
      { args: [16], erwartet: true },
      { args: [15], erwartet: false },
    ],
  },
  {
    id: 'rabatt', kunde: '🛒 Pixelmarkt', konzept: 'if', lohn: 45, zeilen: 4,
    story: 'Ab einem Einkauf über 100 € gibt es 10 % Rabatt.',
    aufgabe: 'Schreibe <code>preis(betrag)</code>. Ist der Betrag <b>größer als</b> 100, gib 90 % davon zurück, sonst den Betrag selbst.',
    funktion: 'preis',
    start: 'def preis(betrag):\n    ',
    tests: [
      { args: [200], erwartet: 180.0 },
      { args: [50], erwartet: 50 },
    ],
    versteckt: [
      { args: [100], erwartet: 100 },
      { args: [101], erwartet: 90.9 },
    ],
  },
  {
    id: 'passwort', kunde: '🔐 SafeBank', konzept: 'if', lohn: 50, zeilen: 4,
    story: 'Zu kurze Passwörter sind ein Sicherheitsrisiko!',
    aufgabe: 'Schreibe <code>passwort_ok(pw)</code>. Gib <code>True</code> zurück, wenn das Passwort mindestens 8 Zeichen hat (<code>len(pw)</code>).',
    funktion: 'passwort_ok',
    start: 'def passwort_ok(pw):\n    ',
    tests: [
      { args: ['geheim123'], erwartet: true },
      { args: ['abc'], erwartet: false },
    ],
    versteckt: [
      { args: ['12345678'], erwartet: true },
      { args: ['1234567'], erwartet: false },
      { args: [''], erwartet: false },
    ],
  },
  {
    id: 'summe', kunde: '📊 Statistikamt Bitfeld', konzept: 'for', lohn: 55, zeilen: 5,
    story: 'Wir müssen ständig 1 + 2 + 3 + … rechnen. Das dauert per Hand ewig.',
    aufgabe: 'Schreibe <code>summe(n)</code>. Gib die Summe 1 + 2 + … + n zurück. Benutze eine <code>for</code>-Schleife.',
    funktion: 'summe',
    start: 'def summe(n):\n    ergebnis = 0\n    \n    return ergebnis',
    tests: [
      { args: [3], erwartet: 6 },
      { args: [10], erwartet: 55 },
    ],
    versteckt: [
      { args: [1], erwartet: 1 },
      { args: [0], erwartet: 0 },
      { args: [100], erwartet: 5050 },
    ],
  },
  {
    id: 'countdown', kunde: '🚀 Raketenclub', konzept: 'for', lohn: 55, zeilen: 5,
    story: 'Für den Start brauchen wir einen Countdown als Text.',
    aufgabe: 'Schreibe <code>countdown(n)</code>. Für n = 3 kommt <code>"3 2 1 Start"</code> heraus. Tipp: <code>range(n, 0, -1)</code>.',
    funktion: 'countdown',
    start: 'def countdown(n):\n    text = ""\n    \n    return text + "Start"',
    tests: [
      { args: [3], erwartet: '3 2 1 Start' },
      { args: [5], erwartet: '5 4 3 2 1 Start' },
    ],
    versteckt: [
      { args: [1], erwartet: '1 Start' },
      { args: [0], erwartet: 'Start' },
    ],
  },
  {
    id: 'vokale', kunde: '📚 Verlag Seitenzahl', konzept: 'for', lohn: 60, zeilen: 6,
    story: 'Für ein Sprachspiel müssen wir Vokale zählen.',
    aufgabe: 'Schreibe <code>vokale(text)</code>. Zähle, wie oft a, e, i, o, u vorkommen (auch großgeschrieben).',
    funktion: 'vokale',
    start: 'def vokale(text):\n    anzahl = 0\n    for zeichen in text:\n        \n    return anzahl',
    tests: [
      { args: ['Hallo'], erwartet: 2 },
      { args: ['Informatik'], erwartet: 4 },
    ],
    versteckt: [
      { args: [''], erwartet: 0 },
      { args: ['AEIOU'], erwartet: 5 },
      { args: ['xyz'], erwartet: 0 },
    ],
  },
  {
    id: 'maximum', kunde: '🌡️ Wetterstation Nebelhorn', konzept: 'listen', lohn: 65, zeilen: 6,
    story: 'Welche war die höchste Temperatur? max() ist bei uns verboten – frag nicht.',
    aufgabe: 'Schreibe <code>maximum(liste)</code> <b>ohne</b> <code>max()</code>. Gib die größte Zahl der Liste zurück.',
    funktion: 'maximum',
    start: 'def maximum(liste):\n    groesste = liste[0]\n    \n    return groesste',
    verboten: ['max('],
    tests: [
      { args: [[3, 9, 2]], erwartet: 9 },
      { args: [[12, 5, 7, 1]], erwartet: 12 },
    ],
    versteckt: [
      { args: [[-5, -2, -9]], erwartet: -2 },
      { args: [[4]], erwartet: 4 },
      { args: [[1, 2, 3, 4, 5]], erwartet: 5 },
    ],
  },
  {
    id: 'logs', kunde: '🖥️ Rechenzentrum Kühlwerk', konzept: 'listen', lohn: 70, zeilen: 6,
    story: 'Unser Server schreibt Logbuch. Wie viele Fehler gab es heute Nacht?',
    aufgabe: 'Schreibe <code>fehler_zaehlen(zeilen)</code>. <code>zeilen</code> ist eine Liste von Texten. Zähle die Texte, die mit <code>"ERROR"</code> anfangen (<code>.startswith(...)</code>).',
    funktion: 'fehler_zaehlen',
    start: 'def fehler_zaehlen(zeilen):\n    ',
    tests: [
      { args: [['ERROR Platte voll', 'INFO alles gut', 'ERROR Virus']], erwartet: 2 },
      { args: [['INFO Start']], erwartet: 0 },
    ],
    versteckt: [
      { args: [[]], erwartet: 0 },
      { args: [['error klein', 'ERROR']], erwartet: 1 },
    ],
  },
  {
    id: 'spam', kunde: '📧 Mailanbieter Postkasten', konzept: 'listen', lohn: 75, zeilen: 6,
    story: 'Spam überflutet unsere Postfächer. Baue einen Filter!',
    aufgabe: 'Schreibe <code>ist_spam(betreff)</code>. Gib <code>True</code> zurück, wenn eines der Wörter aus der Liste <code>["gratis", "gewinn", "sofort"]</code> im Betreff vorkommt – egal ob groß oder klein (<code>.lower()</code>).',
    funktion: 'ist_spam',
    start: 'def ist_spam(betreff):\n    woerter = ["gratis", "gewinn", "sofort"]\n    ',
    tests: [
      { args: ['GRATIS Handy!!!'], erwartet: true },
      { args: ['Treffen morgen'], erwartet: false },
    ],
    versteckt: [
      { args: ['Dein Gewinnspiel'], erwartet: true },
      { args: [''], erwartet: false },
      { args: ['Bitte sofort antworten'], erwartet: true },
    ],
  },
  {
    id: 'verdoppeln', kunde: '🧮 Rechenschieber GmbH', konzept: 'start', lohn: 20, zeilen: 2,
    story: 'Unsere Mitarbeiter verdoppeln den ganzen Tag Zahlen. Bitte automatisieren!',
    aufgabe: 'Schreibe <code>verdoppeln(x)</code>. Gib das Doppelte von x zurück.',
    funktion: 'verdoppeln',
    start: 'def verdoppeln(x):\n    ',
    tests: [{ args: [4], erwartet: 8 }, { args: [21], erwartet: 42 }],
    versteckt: [{ args: [0], erwartet: 0 }, { args: [-3], erwartet: -6 }],
  },
  {
    id: 'gerade', kunde: '🎲 Spieleverein Würfelglück', konzept: 'if', lohn: 30, zeilen: 2,
    story: 'Bei unserem Spiel kommt es darauf an, ob eine Zahl gerade ist.',
    aufgabe: 'Schreibe <code>ist_gerade(n)</code>. Gib <code>True</code> zurück, wenn n gerade ist. Tipp: <code>n % 2</code> ist der Rest beim Teilen durch 2.',
    funktion: 'ist_gerade',
    start: 'def ist_gerade(n):\n    ',
    tests: [{ args: [4], erwartet: true }, { args: [7], erwartet: false }],
    versteckt: [{ args: [0], erwartet: true }, { args: [-2], erwartet: true }, { args: [1], erwartet: false }],
  },
  {
    id: 'sterne', kunde: '⭐ Bewertungsportal Klickstern', konzept: 'for', lohn: 35, zeilen: 5,
    story: 'Wir zeigen Bewertungen als Sterne an.',
    aufgabe: 'Schreibe <code>sterne(n)</code>. Gib einen Text aus n Sternchen <code>"*"</code> zurück – mit einer <code>for</code>-Schleife.',
    funktion: 'sterne',
    start: 'def sterne(n):\n    text = ""\n    \n    return text',
    tests: [{ args: [3], erwartet: '***' }, { args: [5], erwartet: '*****' }],
    versteckt: [{ args: [0], erwartet: '' }, { args: [1], erwartet: '*' }],
  },
];

function auftragById(id) { return AUFTRAEGE.find(a => a.id === id); }
