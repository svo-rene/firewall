// 🔍 Code-Reviews: Andere Entwickler schicken dir Code zum Prüfen und bezahlen dich für dein Urteil.
// Drei Fragen: Was macht der Code? Was kommt heraus? Ist er richtig, und wenn nicht: in welcher Zeile steckt der Fehler?
// Lohn: je Frage ein Viertel auf Anhieb (im zweiten Versuch nur noch ein Zwanzigstel), das letzte Viertel gibt es,
// wenn alle drei Fragen auf Anhieb gestimmt haben. So lohnt sich Lesen, Raten kaum.
// Sind alle Reviews geprüft, geht es mit 🎲 Zufalls-Reviews weiter (reviews-zufall.js).
//
// Neues Review: unten eintragen.
//   konzept, nach  ab wann es erscheint (Begriff gelernt, dazu optional ein erledigter Auftrag)
//   macht          drei Antworten auf „Was macht der Code?“, die ERSTE ist richtig (das Spiel mischt).
//                  Alle etwa gleich lang, sonst verrät schon die Länge die richtige.
//   args, ergebnis der Beispielaufruf und vier Antworten, die ERSTE ist richtig
//   auftrag        was der Code eigentlich tun soll (kommt erst bei Frage 3)
//   zeilen         [] = alles richtig, sonst die Zeile(n), die als Fehler gelten
//   richtig        bei Fehlern: der verbesserte Code
//   warum          kurze Erklärung am Ende

const REVIEWS = [
  { id: 'platz', konzept: 'start', von: '👩‍💻 Mia', lohn: 30, brief: 'Das druckt gleich 200 Kinokarten. Schaust du kurz drüber?',
    code: 'def platz(reihe, sitz):\n    return "Reihe " + str(reihe) + ", Platz " + str(sitz)',
    macht: ['Er baut aus zwei Zahlen einen Text.', 'Er rechnet Reihe und Sitz zusammen.', 'Er sucht einen Platz, der noch frei ist.'],
    args: [3, 7], ergebnis: ['"Reihe 3, Platz 7"', '10', '"Reihe reihe, Platz sitz"', '"Reihe 3 Platz 7"'],
    auftrag: 'Auf der Karte soll zum Beispiel „Reihe 3, Platz 7“ stehen.', zeilen: [],
    warum: 'str(...) macht aus den Zahlen Text, sonst ginge das + nicht. Alles richtig.' },
  { id: 'rest', konzept: 'start', von: '🧑‍💻 Jonas', lohn: 30, brief: 'Meine Kasse rechnet komisch. Oder bilde ich mir das ein?',
    code: 'def rest(geld, preis, anzahl):\n    kosten = preis + anzahl\n    return geld - kosten',
    macht: ['Er zieht preis und anzahl vom Geld ab.', 'Er zieht preis mal anzahl vom Geld ab.', 'Er addiert geld, preis und anzahl.'],
    args: [20, 3, 4], ergebnis: ['13', '8', '27', 'None'],
    auftrag: 'Ich kaufe mehrere Stück zum selben Preis. Wie viel Geld bleibt übrig?', zeilen: [2],
    richtig: 'def rest(geld, preis, anzahl):\n    kosten = preis * anzahl\n    return geld - kosten',
    warum: '4 Stück zu je 3 € kosten 12 €, nicht 7 €. Es muss also mal heißen, nicht plus.' },
  { id: 'film', konzept: 'if', von: '👩‍💻 Samira', lohn: 35, brief: 'Eine Zwölfjährige hat sich beschwert. Kannst du nachsehen?',
    code: 'def film(alter):\n    if alter > 12:\n        return "Abenteuer"\n    return "Zeichentrick"',
    macht: ['Er wählt nach dem Alter einen Film aus.', 'Er gibt jedes Mal beide Filme zurück.', 'Er rechnet aus, in wie vielen Jahren man 12 ist.'],
    args: [12], ergebnis: ['"Zeichentrick"', '"Abenteuer"', 'True', 'None'],
    auftrag: 'Ab 12 Jahren gibt es den Abenteuerfilm.', zeilen: [2],
    richtig: 'def film(alter):\n    if alter >= 12:\n        return "Abenteuer"\n    return "Zeichentrick"',
    warum: '„Ab 12“ heißt: 12 gehört dazu. Dafür braucht es >=.' },
  { id: 'ampel', konzept: 'if', von: '🧔 Olli', lohn: 35, brief: 'Mein erster Roboter soll über die Straße. Bitte genau hinschauen!',
    code: 'def ampel(farbe):\n    if farbe == "rot":\n        return "stehen"\n    elif farbe == "gelb":\n        return "warten"\n    else:\n        return "gehen"',
    macht: ['Er sagt zu jeder Farbe, was zu tun ist.', 'Er schaltet die Ampel auf eine andere Farbe.', 'Er zählt, wie oft die Ampel rot war.'],
    args: ['gelb'], ergebnis: ['"warten"', '"stehen"', '"gehen"', '"gelb"'],
    auftrag: 'Bei Rot stehen, bei Gelb warten, sonst gehen.', zeilen: [],
    warum: 'Python prüft von oben nach unten und nimmt den ersten Fall, der passt. Alles richtig.' },
  { id: 'spitze', konzept: 'if', nach: 'rabatt', von: '🧑‍💻 Jonas', lohn: 40, brief: 'Alle bekommen nur „gut“, sogar unsere Beste. Hä?',
    code: 'def lob(punkte):\n    if punkte >= 50:\n        return "gut"\n    elif punkte >= 80:\n        return "spitze"\n    return "üben"',
    macht: ['Er gibt ab 50 Punkten immer „gut“ zurück.', 'Er gibt nur bei genau 80 Punkten „spitze“ zurück.', 'Er zählt zusammen, wie viele Punkte es gibt.'],
    args: [95], ergebnis: ['"gut"', '"spitze"', '"üben"', '"gut spitze"'],
    auftrag: 'Ab 80 Punkten „spitze“, ab 50 „gut“, sonst „üben“.', zeilen: [2, 4],
    richtig: 'def lob(punkte):\n    if punkte >= 80:\n        return "spitze"\n    elif punkte >= 50:\n        return "gut"\n    return "üben"',
    warum: '95 ist auch schon größer als 50, deshalb kommt Python nie bis zur 80. Die höchste Grenze muss zuerst kommen.' },
  { id: 'treppe', konzept: 'for', von: '👩‍💻 Mia', lohn: 40, brief: 'Die Treppe wird morgen gebaut. Stimmt meine Rechnung?',
    code: 'def treppe(stufen):\n    hoehe = 0\n    for i in range(stufen):\n        hoehe = hoehe + 20\n    return hoehe',
    macht: ['Er addiert für jede Stufe 20.', 'Er addiert alle Zahlen bis 20.', 'Er zählt, wie viele Stufen es gibt.'],
    args: [3], ergebnis: ['60', '40', '20', '3'],
    auftrag: 'Jede Stufe ist 20 cm hoch. Wie hoch ist die ganze Treppe?', zeilen: [],
    warum: 'range(3) liefert 0, 1, 2. Das sind drei Runden, also 3 mal 20. Alles richtig.' },
  { id: 'zaehlen', konzept: 'for', von: '🧔 Olli', lohn: 40, brief: 'Mein Papagei soll zählen lernen, aber die letzte Zahl fehlt immer.',
    code: 'def zaehlen(n):\n    text = ""\n    for i in range(1, n):\n        text = text + str(i) + "."\n    return text',
    macht: ['Er hängt Zahlen zu einem Text aneinander.', 'Er addiert alle Zahlen, die kleiner als n sind.', 'Er schreibt n-mal dieselbe Zahl hin.'],
    args: [4], ergebnis: ['"1.2.3."', '"1.2.3.4."', '"0.1.2.3."', '6'],
    auftrag: 'Für n = 4 soll „1.2.3.4.“ herauskommen.', zeilen: [3],
    richtig: 'def zaehlen(n):\n    text = ""\n    for i in range(1, n + 1):\n        text = text + str(i) + "."\n    return text',
    warum: 'Bei range ist die letzte Zahl nie dabei. Deshalb muss es bis n + 1 gehen.' },
  { id: 'fragen', konzept: 'for', nach: 'summe', von: '👩‍💻 Samira', lohn: 45, brief: 'Mein Fragen-Zähler sagt fast immer 0 oder 1.',
    code: 'def fragen(text):\n    for zeichen in text:\n        anzahl = 0\n        if zeichen == "?":\n            anzahl = anzahl + 1\n    return anzahl',
    macht: ['Am Ende zählt nur das letzte Zeichen.', 'Er zählt alle Fragezeichen im Text.', 'Er zählt, wie viele Zeichen der Text hat.'],
    args: ['Was? Wie?'], ergebnis: ['1', '2', '0', '9'],
    auftrag: 'Zähle alle Fragezeichen im Text.', zeilen: [3],
    richtig: 'def fragen(text):\n    anzahl = 0\n    for zeichen in text:\n        if zeichen == "?":\n            anzahl = anzahl + 1\n    return anzahl',
    warum: 'anzahl = 0 steht in der Schleife und löscht in jeder Runde das bisher Gezählte. Der Startwert gehört davor.' },
  { id: 'luecken', konzept: 'listen', von: '👩‍💻 Mia', lohn: 45, brief: 'Meine Einkaufsliste hatte Löcher. Jetzt nicht mehr, oder?',
    code: 'def ohne_luecken(woerter):\n    neu = []\n    for wort in woerter:\n        if wort != "":\n            neu.append(wort)\n    return neu',
    macht: ['Er baut eine neue Liste ohne die leeren Texte.', 'Er hängt alle Wörter zu einem langen Text zusammen.', 'Er zählt, wie viele leere Texte es gibt.'],
    args: [['Eis', '', 'Tee']], ergebnis: ['["Eis", "Tee"]', '["Eis", "", "Tee"]', '[""]', 'Fehler: IndexError'],
    auftrag: 'Leere Einträge sollen aus der Liste verschwinden.', zeilen: [],
    warum: '!= heißt „ungleich“. Nur was nicht leer ist, kommt in die neue Liste. Alles richtig.' },
  { id: 'letzter', konzept: 'listen', von: '🧑‍💻 Jonas', lohn: 45, brief: 'Zwei Namen in der Liste, und trotzdem stürzt es ab.',
    code: 'def letzter(namen):\n    nummer = len(namen)\n    return namen[nummer]',
    macht: ['Er greift hinter das Ende der Liste.', 'Er gibt die Anzahl der Namen zurück.', 'Er gibt den letzten Namen der Liste zurück.'],
    args: [['Ada', 'Ben']], ergebnis: ['Fehler: IndexError', '"Ben"', '"Ada"', '2'],
    auftrag: 'Gib den letzten Namen der Liste zurück.', zeilen: [2, 3],
    richtig: 'def letzter(namen):\n    nummer = len(namen) - 1\n    return namen[nummer]',
    warum: 'Gezählt wird ab 0. Bei zwei Namen gibt es die Nummern 0 und 1, aber keine 2.' },
  { id: 'waerme', konzept: 'listen', nach: 'maximum', von: '👩‍💻 Samira', lohn: 50, brief: 'Im Sommer lief meine Wetter-App super. Im Winter nicht.',
    code: 'def waermster(grad):\n    bester = 0\n    for g in grad:\n        if g > bester:\n            bester = g\n    return bester',
    macht: ['Er sucht die größte Zahl, beginnt aber bei 0.', 'Er zählt, wie viele Tage wärmer als 0 waren.', 'Er sucht die kleinste Zahl und gibt sie zurück.'],
    args: [[-5, -2, -8]], ergebnis: ['0', '-2', '-8', '-5'],
    auftrag: 'Gib die höchste Temperatur der Liste zurück, auch im Winter.', zeilen: [2],
    richtig: 'def waermster(grad):\n    bester = grad[0]\n    for g in grad:\n        if g > bester:\n            bester = g\n    return bester',
    warum: 'Bei Frost ist keine Zahl größer als 0. Starte mit der ersten Temperatur der Liste.' },
  { id: 'flug', konzept: 'while', von: '🧔 Olli', lohn: 50, brief: 'Meine Drohne soll nie abstürzen. Ist das sicher so?',
    code: 'def fluege(akku):\n    anzahl = 0\n    while akku >= 15:\n        akku = akku - 15\n        anzahl = anzahl + 1\n    return anzahl',
    macht: ['Er zählt, wie oft 15 in den Akku passt.', 'Er lädt den Akku in 15er-Schritten auf.', 'Er zieht genau einmal 15 vom Akku ab.'],
    args: [50], ergebnis: ['3', '4', '5', 'Nichts, es läuft ewig'],
    auftrag: 'Ein Flug braucht 15 Prozent Akku. Wie viele ganze Flüge sind möglich?', zeilen: [],
    warum: '50 → 35 → 20 → 5: drei Flüge, dann reicht es nicht mehr. Alles richtig.' },
  { id: 'start', konzept: 'while', von: '👩‍💻 Mia', lohn: 50, brief: 'Der Countdown springt am Ende. Finde ich nicht.',
    code: 'def start(n):\n    text = ""\n    while n > 1:\n        text = text + str(n) + ".."\n        n = n - 1\n    return text + "Los"',
    macht: ['Er zählt rückwärts und lässt die 1 weg.', 'Er zählt von 1 bis n und schreibt dann Los.', 'Er zählt rückwärts und hört bei der 0 auf.'],
    args: [3], ergebnis: ['"3..2..Los"', '"3..2..1..Los"', '"1..2..3..Los"', '"3..2..1..0..Los"'],
    auftrag: 'Für n = 3 soll „3..2..1..Los“ herauskommen.', zeilen: [3],
    richtig: 'def start(n):\n    text = ""\n    while n > 0:\n        text = text + str(n) + ".."\n        n = n - 1\n    return text + "Los"',
    warum: 'Bei n = 1 stimmt n > 1 nicht mehr, die 1 fehlt also. Mit n > 0 ist sie dabei.' },
  { id: 'kisten', konzept: 'while', von: '🧑‍💻 Jonas', lohn: 55, brief: 'Mein Computer wird heiß und nichts passiert. Hilfe!',
    code: 'def kisten(flaschen):\n    anzahl = 0\n    while flaschen > 0:\n        anzahl = anzahl + 1\n    return anzahl',
    macht: ['Er zählt ewig, weil sich flaschen nie ändert.', 'Er zählt, wie viele Kisten man insgesamt braucht.', 'Er zählt genau einmal und ist dann fertig.'],
    args: [12], ergebnis: ['Nichts, es läuft ewig', '2', '12', '0'],
    auftrag: 'In jede Kiste passen 6 Flaschen. Wie viele Kisten brauchen wir?', zeilen: [3, 4],
    richtig: 'def kisten(flaschen):\n    anzahl = 0\n    while flaschen > 0:\n        anzahl = anzahl + 1\n        flaschen = flaschen - 6\n    return anzahl',
    warum: 'In der Schleife fehlt eine Zeile, die flaschen kleiner macht. So bleibt die Bedingung für immer wahr.' },
  { id: 'teuer', konzept: 'dict', von: '👩‍💻 Samira', lohn: 55, brief: 'Das kommt in unseren Laden. Ein zweites Paar Augen wäre gut.',
    code: 'def teuer(preise):\n    liste = []\n    for ware in preise:\n        if preise[ware] > 10:\n            liste.append(ware)\n    return liste',
    macht: ['Er sammelt die Namen der Waren über 10 €.', 'Er sammelt nur die Preise, die über 10 € liegen.', 'Er addiert alle Preise, die über 10 € liegen.'],
    args: [{ Ball: 5, Zelt: 60 }], ergebnis: ['["Zelt"]', '[60]', '60', '["Ball", "Zelt"]'],
    auftrag: 'Welche Waren kosten mehr als 10 €?', zeilen: [],
    warum: 'Beim Durchgehen bekommt man die Schlüssel, also die Namen. Der Preis steht in preise[ware]. Alles richtig.' },
  { id: 'nummer', konzept: 'dict', nach: 'lager', von: '🧔 Olli', lohn: 55, brief: 'Mein Telefonbuch stürzt ab, sobald ich jemanden nicht kenne.',
    code: 'def nummer(name, buch):\n    return buch[name]',
    macht: ['Er schlägt den Namen im Wörterbuch nach.', 'Er trägt den Namen ins Wörterbuch ein.', 'Er zählt, wie viele Namen im Wörterbuch stehen.'],
    args: ['Zoe', { Ada: 112 }], ergebnis: ['Fehler: KeyError', '112', '"unbekannt"', 'None'],
    auftrag: 'Steht der Name nicht im Buch, soll „unbekannt“ herauskommen.', zeilen: [2],
    richtig: 'def nummer(name, buch):\n    return buch.get(name, "unbekannt")',
    warum: 'Zoe steht nicht im Buch, deshalb gibt es einen KeyError. .get(...) nimmt dann den Ersatzwert.' },
  { id: 'korb', konzept: 'dict', nach: 'verkauf', von: '👩‍💻 Mia', lohn: 60, brief: 'Ein Eis für 62 €? Da stimmt doch was nicht.',
    code: 'def summe(korb, preise):\n    geld = 0\n    for ware in preise:\n        geld = geld + preise[ware]\n    return geld',
    macht: ['Er addiert die Preise aller Waren im Laden.', 'Er addiert die Preise der Waren im Korb.', 'Er zählt, wie viele Waren im Korb liegen.'],
    args: [['Eis'], { Eis: 2, Zelt: 60 }], ergebnis: ['62', '2', '60', '1'],
    auftrag: 'Was kosten die Waren im Korb zusammen?', zeilen: [3],
    richtig: 'def summe(korb, preise):\n    geld = 0\n    for ware in korb:\n        geld = geld + preise[ware]\n    return geld',
    warum: 'Die Schleife geht die ganze Preisliste durch statt den Korb. korb wird nirgends benutzt, das ist ein guter Hinweis.' },
];

const REVIEW_FRAGEN = 3;
let aktReview = null;

// punkte je Frage: 1 = auf Anhieb, 0.5 = im zweiten Versuch, 0 = falsch
function reviewStand(r) { return S.reviews[r.id] || { schritt: 0, fehl: 0, punkte: [] }; }
function reviewFertig(r) { return reviewStand(r).schritt >= REVIEW_FRAGEN; }
function reviewsOffen() {
  if (!(S.auftraege.gruss || {}).basis) return []; // erst der eigene erste Auftrag
  return REVIEWS.filter(r => kann(r.konzept) && (!r.nach || (S.auftraege[r.nach] || {}).basis) && !reviewFertig(r));
}
function reviewsGeschafft() { return REVIEWS.filter(reviewFertig).length + S.rvZufallGeschafft; }
function reviewLohn(r) { return Math.round(r.lohn * LOHN_FAKTOR); }
function reviewPerfekt(r) { const p = reviewStand(r).punkte; return p.length === REVIEW_FRAGEN && p.every(x => x === 1); }
function reviewVerdient(r) {
  const s = reviewStand(r), auf1 = s.punkte.filter(p => p === 1).length;
  if (s.lohn !== undefined) return s.lohn; // steht seit dem Bezahlen fest
  if (r.zufall) return [0, 0, Math.round(reviewLohn(r) / 2), reviewLohn(r)][auf1];
  return Math.round(reviewLohn(r) * (auf1 * 0.25 + s.punkte.filter(p => p === 0.5).length * 0.05 + (auf1 === REVIEW_FRAGEN ? 0.25 : 0)));
}
function reviewVon(id) { return String(id).startsWith('zr-') ? reviewZufallAktuell() : REVIEWS.find(r => r.id === id); }

// Antworten mischen, aber bei jedem Öffnen gleich (feste Saat aus der Id)
function gemischt(liste, saat) {
  const z = zufallWuerfel([...saat].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 7)), l = liste.map((text, i) => ({ text, ok: !i }));
  for (let i = l.length - 1; i > 0; i--) { const j = z.zahl(0, i); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}

function reviewKarten() {
  const offen = reviewsOffen(), fertig = REVIEWS.filter(reviewFertig);
  if (!offen.length && !fertig.length) return '';
  const zufall = !reviewZufallOffen() ? '' : `<button class="karte zufall" id="rv-zufall"><div class="kunde">🎲 Zufalls-Review</div><div>Jedes Mal anderer Code. Manchmal steckt ein Fehler darin, manchmal nicht.</div>
    <div class="karte-fuss"><span>bis zu ${Math.round(REVIEW_ZUFALL_LOHN[1] * LOHN_FAKTOR)} 🪙</span><span class="leise">${S.rvZufallGeschafft} geprüft</span></div></button>`;
  const karte = (r) => `<button class="karte review" data-review="${r.id}"><div class="kunde">${r.von} <span class="tag blass">${KONZEPTE[r.konzept]}</span></div><div>„${r.brief}“</div>
    <div class="karte-fuss"><span>${reviewFertig(r) ? `verdient: ${reviewVerdient(r)} 🪙` : `bis zu ${reviewLohn(r)} 🪙`}</span></div></button>`;
  return `<h3>🔍 Code-Reviews <span class="leise">(Code lesen statt schreiben)</span></h3>${offen.slice(0, 2).map(karte).join('')}${zufall}` +
    (offen.length > 2 ? `<p class="leise">Danach ${offen.length === 3 ? 'wartet noch eins' : `warten noch ${offen.length - 2}`}.</p>` : '') +
    (fertig.length ? `<details class="gruppe" data-gruppe="reviews" ${postfachOffen.has('reviews') ? 'open' : ''}><summary>Geprüft <span class="leise">(${fertig.length})</span></summary>${fertig.map(karte).join('')}</details>` : '');
}

function reviewOeffnen(id) {
  aktReview = reviewVon(id); if (!aktReview) return;
  fensterOeffnen('w-review'); reviewZeigen();
  document.querySelector('#w-review .inhalt').scrollTop = 0;
}

function reviewZeigen(meldung = '') {
  const r = aktReview, s = reviewStand(r), box = document.getElementById('review'), fertig = reviewFertig(r);
  const aufruf = `${r.code.match(/def (\w+)/)[1]}(${r.args.map(pyRepr).join(', ')})`;
  const suchen = s.schritt === 2; // Frage 3: Zeilen sind anklickbar
  const code = r.code.split('\n').map((z, i) => {
    const inhalt = `<span class="rv-nr">${i + 1}</span><code>${pyFarben(z) || ' '}</code>`;
    return suchen ? `<button class="rv-zeile" data-zeile="${i + 1}" title="Der Fehler steckt in Zeile ${i + 1}">${inhalt}</button>` : `<div class="rv-zeile ${fertig && r.zeilen.includes(i + 1) ? 'falsch' : ''}">${inhalt}</div>`;
  }).join('');
  const zeichen = [0, 1, 2].map(i => i < s.schritt ? (s.punkte[i] === 1 ? '✅' : s.punkte[i] ? '🟡' : '❌') : i === s.schritt ? '🔵' : '⚪').join(' ');
  const frei = (l) => `<div class="rv-antworten">${l.map((x, i) => `<button data-antwort="${i}">${x.code ? `<code>${w(x.text)}</code>` : w(x.text)}</button>`).join('')}</div>`;
  let frage = '';
  if (s.schritt === 0) frage = `<h3>1. Was macht dieser Code wirklich?</h3>${frei(gemischt(r.macht, r.id))}`;
  else if (s.schritt === 1) frage = `<h3>2. Was kommt bei <code>${w(aufruf)}</code> heraus?</h3>${frei(gemischt(r.ergebnis, r.id + 'x').map(x => ({ ...x, code: true })))}`;
  else if (suchen) frage = `<h3>3. Kann das so raus?</h3><p class="rv-auftrag">📋 Das war verlangt: ${r.auftrag}</p>
    <p>Tippe oben auf die Zeile mit dem Fehler. Oder:</p><div class="rv-antworten"><button data-antwort="gut">👍 Alles richtig, kann raus</button></div>`;
  else frage = `<div class="abrechnung">${reviewVerdient(r) ? `🏦 ${r.von} hat dir <b>${reviewVerdient(r)} von ${reviewLohn(r)} 🪙</b> überwiesen.${reviewPerfekt(r) ? ' 🎯 Alles auf Anhieb richtig!' : ''}` : 'Diesmal gab es kein Geld. Beim nächsten Review klappt es bestimmt.'}</div>
    <p class="rv-auftrag">📋 Das war verlangt: ${r.auftrag}</p><p>${r.zeilen.length ? '🐞' : '👍'} ${w(r.warum)}</p>
    ${r.richtig ? `<div class="leise">So ist es richtig:</div><pre class="rv-richtig">${pyFarben(r.richtig)}</pre>` : ''}
    ${reviewsOffen().length || reviewZufallOffen() ? `<button class="gross" id="rv-weiter">${reviewsOffen().length ? '🔍 Nächstes Review' : '🎲 Nächstes Zufalls-Review'}</button>` : ''} <button id="rv-post">📧 Zum Postfach</button>`;
  box.innerHTML = `<div class="rv-kopf"><b>${r.von}</b> <span class="leise">bis zu ${reviewLohn(r)} 🪙</span><span class="rv-stand" title="✅ auf Anhieb · 🟡 im zweiten Versuch · ❌ falsch">${zeichen}</span></div>
    <div class="story">„${r.brief}“</div>${fertig || s.schritt ? '' : `<p class="leise">${r.zufall ? 'Lies genau: Geld gibt es ab zwei Antworten auf Anhieb, alles gibt es für drei.' : 'Raten lohnt sich nicht: Auf Anhieb gibt es viel, im zweiten Versuch fast nichts. Und einen Bonus, wenn alle drei sofort stimmen.'}</p>`}<div class="rv-code">${code}</div>${meldung}${frage}`;
  box.querySelectorAll('[data-antwort]').forEach(b => b.onclick = () => {
    if (s.schritt === 2) return reviewAntwort(!r.zeilen.length, 'Da stimmt etwas noch nicht. Vergleiche das Ergebnis aus Frage 2 mit dem, was verlangt war.');
    const l = s.schritt === 0 ? gemischt(r.macht, r.id) : gemischt(r.ergebnis, r.id + 'x');
    reviewAntwort(l[b.dataset.antwort].ok, s.schritt === 0 ? 'Nicht ganz. Geh den Code Zeile für Zeile durch.' : 'Nein. Schreib dir auf, welchen Wert jede Variable nach jeder Zeile hat.');
  });
  box.querySelectorAll('button.rv-zeile').forEach(b => b.onclick = () =>
    reviewAntwort(r.zeilen.includes(+b.dataset.zeile), r.zeilen.length ? `Zeile ${b.dataset.zeile} ist in Ordnung. Schau weiter.` : `Zeile ${b.dataset.zeile} ist in Ordnung. Ist überhaupt etwas falsch?`));
  const n = document.getElementById('rv-weiter'); if (n) n.onclick = () => reviewsOffen().length ? reviewOeffnen(reviewsOffen()[0].id) : reviewZufallOeffnen();
  const p = document.getElementById('rv-post'); if (p) p.onclick = () => { fensterSchliessen('w-review'); fensterOeffnen('w-postfach'); };
}

function reviewAntwort(richtig, hinweis) {
  const r = aktReview, s = S.reviews[r.id] = reviewStand(r), frage = s.schritt;
  if (!richtig && !s.fehl) { s.fehl = 1; speichern(); return reviewZeigen(`<div class="fehler">❌ ${w(hinweis)} Du hast noch einen Versuch.</div>`); }
  s.punkte.push(richtig ? (s.fehl ? 0.5 : 1) : 0); s.schritt++; s.fehl = 0;
  const loesung = frage === 0 ? r.macht[0] : frage === 1 ? `Es kommt heraus: ${r.ergebnis[0]}` : r.zeilen.length ? `Der Fehler steckt in Zeile ${r.zeilen.join(' oder ')}.` : 'Der Code war richtig.';
  if (reviewFertig(r)) {
    const lohn = reviewVerdient(r); s.lohn = lohn;
    if (r.zufall) { S.rvZufallGeschafft++; if (reviewPerfekt(r)) S.rvZufallPerfekt++; }
    if (lohn) { buchen(lohn, r.von.replace(/^\S+\s/, '') + ' (Entwicklung)', `Code-Review: ${r.code.match(/def (\w+)/)[1]}()`); TON.kasse(); }
    kampagneZeigen(); postfachZeigen(); abzeichenPruefen();
  }
  speichern();
  reviewZeigen(`<div class="${richtig ? 'gelernt' : 'fehler'}">${richtig ? '✅ Stimmt!' : '❌ Leider nein.'} ${w(loesung)}</div>`);
}
