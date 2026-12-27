// 🏗️ Großaufträge: ein Programm aus drei Funktionen. Jeder Teil ist ein eigener Auftrag mit eigenem Lohn,
// der Code wächst dabei mit: Teil 2 beginnt mit dem fertigen Code aus Teil 1. Der letzte Teil benutzt die anderen beiden.
//
// Neuer Großauftrag: unten eintragen.
//   ab        Begriff, den man dafür können muss
//   teile     Aufträge wie in auftraege.js (ohne kunde und konzept). zeilen zählt nur die Funktion dieses Teils.
//   nutzt     Funktionen aus früheren Teilen, die der Code wirklich aufrufen muss
// Funktionsnamen so wählen, dass niemand eine Variable genauso nennt (deshalb bon_summe statt summe).

const PROJEKTE = [
  { id: 'kassenzettel', name: 'Der Kassenzettel', kunde: '🏪 Kiosk Kringel', ab: 'dict',
    story: 'Unsere Kasse druckt nur leeres Papier. Wir brauchen einen richtigen Kassenzettel!',
    teile: [
      { id: 'bon_zeile', lohn: 60, zeilen: 3,
        aufgabe: 'Schreibe <code>bon_zeile(ware, preis)</code>. Eine Zeile ist immer <b>12 Zeichen</b> breit: links die Ware, rechts der Preis, dazwischen Punkte. Praktisch: <code>"." * 3</code> ergibt <code>"..."</code>.',
        tipp: 'Wie viele Punkte es sind, hängt von der Länge der Ware und von der Länge des Preises ab. 120 ist länger als 3.',
        funktion: 'bon_zeile', start: 'def bon_zeile(ware, preis):\n    ',
        tests: [{ args: ['Brot', 3], erwartet: 'Brot.......3' }, { args: ['Eis', 2], erwartet: 'Eis........2' }],
        versteckt: [{ args: ['Zelt', 120], erwartet: 'Zelt.....120' }, { args: ['Schokolade', 15], erwartet: 'Schokolade15' }] },
      { id: 'bon_summe', lohn: 60, zeilen: 5,
        aufgabe: 'Schreibe <code>bon_summe(korb, preise)</code>. <code>korb</code> ist eine Liste von Waren, <code>preise</code> ein Wörterbuch. Was kostet alles zusammen?',
        tipp: 'Geh den Korb durch, nicht das Wörterbuch: Was doppelt im Korb liegt, kostet auch doppelt. Ein leerer Korb kostet 0.',
        funktion: 'bon_summe', start: 'def bon_summe(korb, preise):\n    ',
        tests: [{ args: [['Brot', 'Eis'], { Brot: 3, Eis: 2, Tee: 4 }], erwartet: 5 }, { args: [['Tee'], { Brot: 3, Tee: 4 }], erwartet: 4 }],
        versteckt: [{ args: [['Eis', 'Eis', 'Eis'], { Brot: 3, Eis: 2 }], erwartet: 6 }, { args: [[], { Eis: 2 }], erwartet: 0 }] },
      { id: 'bon', lohn: 140, zeilen: 6, nutzt: ['bon_zeile', 'bon_summe'],
        aufgabe: 'Schreibe <code>bon(korb, preise)</code>. Gib eine Liste zurück: für jede Ware im Korb eine Zeile, ganz am Ende die Zeile <code>Summe</code>. Benutze dafür <code>bon_zeile</code> und <code>bon_summe</code>.',
        tipp: 'Die Zeile „Summe“ gehört immer dazu, auch wenn der Korb leer ist.',
        funktion: 'bon', start: 'def bon(korb, preise):\n    ',
        tests: [{ args: [['Brot', 'Eis'], { Brot: 3, Eis: 2 }], erwartet: ['Brot.......3', 'Eis........2', 'Summe......5'] }],
        versteckt: [{ args: [['Tee', 'Tee', 'Tee'], { Tee: 4 }], erwartet: ['Tee........4', 'Tee........4', 'Tee........4', 'Summe.....12'] }, { args: [[], { Tee: 4 }], erwartet: ['Summe......0'] }] },
    ] },
  { id: 'turnier', name: 'Das Schulturnier', kunde: '🏓 Tischtennis-AG Topspin', ab: 'dict',
    story: 'Nach jedem Turnier zählen wir stundenlang Zettel aus. Das muss doch schneller gehen!',
    teile: [
      { id: 'siege_zaehlen', lohn: 70, zeilen: 7,
        aufgabe: 'Schreibe <code>siege_zaehlen(spiele)</code>. <code>spiele</code> ist eine Liste: Wer hat das Spiel gewonnen? Gib ein Wörterbuch zurück: Name → Anzahl der Siege.',
        tipp: 'Beim ersten Sieg gibt es den Namen im Wörterbuch noch nicht. Und ohne Spiele kommt ein leeres Wörterbuch heraus.',
        funktion: 'siege_zaehlen', start: 'def siege_zaehlen(spiele):\n    ',
        tests: [{ args: [['Ada', 'Ben', 'Ada']], erwartet: { Ada: 2, Ben: 1 } }, { args: [['Kim']], erwartet: { Kim: 1 } }],
        versteckt: [{ args: [[]], erwartet: {} }, { args: [['Ben', 'Ben', 'Ada', 'Ben']], erwartet: { Ben: 3, Ada: 1 } }] },
      { id: 'platz_eins', lohn: 80, zeilen: 8,
        aufgabe: 'Schreibe <code>platz_eins(siege)</code>. <code>siege</code> ist das Wörterbuch aus Teil 1. Wer hat die meisten Siege? Steht niemand darin, gib <code>"niemand"</code> zurück.',
        tipp: 'Bei gleich vielen Siegen gewinnt, wer zuerst im Wörterbuch steht. Und was kommt bei einem leeren Wörterbuch heraus?',
        funktion: 'platz_eins', start: 'def platz_eins(siege):\n    ',
        tests: [{ args: [{ Ada: 2, Ben: 1 }], erwartet: 'Ada' }, { args: [{ Ada: 1, Ben: 4, Kim: 2 }], erwartet: 'Ben' }],
        versteckt: [{ args: [{}], erwartet: 'niemand' }, { args: [{ Kim: 3, Ada: 3 }], erwartet: 'Kim' }] },
      { id: 'bericht', lohn: 150, zeilen: 4, nutzt: ['siege_zaehlen', 'platz_eins'],
        aufgabe: 'Schreibe <code>bericht(spiele)</code>. Aus der Liste der Spiele wird ein Satz wie <code>"Platz 1: Ada, Spiele: 3"</code>. Die Zahl sagt, wie viele Spiele es insgesamt gab. Benutze <code>siege_zaehlen</code> und <code>platz_eins</code>.',
        tipp: 'Auch ganz ohne Spiele soll ein Satz herauskommen, dann mit „niemand“ und 0.',
        funktion: 'bericht', start: 'def bericht(spiele):\n    ',
        tests: [{ args: [['Ada', 'Ben', 'Ada']], erwartet: 'Platz 1: Ada, Spiele: 3' }],
        versteckt: [{ args: [[]], erwartet: 'Platz 1: niemand, Spiele: 0' }, { args: [['Kim', 'Ben', 'Ben', 'Kim', 'Ben']], erwartet: 'Platz 1: Ben, Spiele: 5' }] },
    ] },
];
for (const p of PROJEKTE) p.teile.forEach((t, i) => Object.assign(t, { kunde: p.kunde, story: p.story, konzept: p.ab, projekt: { id: p.id, nr: i + 1, von: p.teile.length } }));

function projektTeile() { return PROJEKTE.flatMap(p => p.teile); }
function projektVon(a) { return PROJEKTE.find(p => p.id === a.projekt.id); }
const teilFertig = (t) => !!(S.auftraege[t.id] || {}).basis;
function projektFertig(p) { return p.teile.every(teilFertig); }
function projektWeiter(a) { return projektVon(a).teile.find(t => !teilFertig(t)); } // der nächste offene Teil

// Anfangscode: alles, was in den Teilen davor entstanden ist, und darunter der neue Kopf
function projektStart(a) {
  const vor = projektVon(a).teile[a.projekt.nr - 2], alt = vor && (S.auftraege[vor.id] || {}).code;
  return (alt ? alt.trimEnd() + '\n\n\n' : '') + a.start;
}

function projektLeiste(a) {
  const p = projektVon(a);
  return `🏗️ Großauftrag „${p.name}“<div class="teile">${p.teile.map((t, i) => {
    const zu = i && !teilFertig(p.teile[i - 1]);
    return `<button class="klein ${t.id === a.id ? 'jetzt' : ''}" data-teil="${t.id}" ${zu ? 'disabled title="Erst den Teil davor fertig machen"' : ''}>${teilFertig(t) ? '✅' : zu ? '🔒' : '✏️'} Teil ${i + 1}</button>`;
  }).join('')}</div>`;
}

// Karten im Postfach, sobald man genug kann
function projektKarten() {
  const da = PROJEKTE.filter(p => kann(p.ab));
  if (!da.length) return '';
  return '<h3>🏗️ Großaufträge <span class="leise">(drei Teile, ein Programm)</span></h3>' + da.map(p => {
    const n = p.teile.filter(teilFertig).length, dran = p.teile.find(t => !teilFertig(t)) || p.teile[p.teile.length - 1];
    return `<button class="karte projekt" data-auftrag="${dran.id}"><div class="kunde">${p.kunde}</div><div>${p.name}</div>
      <div class="karte-fuss"><span>${p.teile.reduce((s, t) => s + lohnVon(t), 0)} 🪙 + Boni</span><span>${p.teile.map(t => sterne(S.auftraege[t.id])).join(' ')}</span></div>
      <div class="leise">${n === p.teile.length ? 'Fertig! 🎉' : n ? `Weiter mit Teil ${n + 1} von ${p.teile.length}` : `Teil 1 von ${p.teile.length}`}</div></button>`;
  }).join('');
}
