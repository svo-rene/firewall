// Start: Desktop aufbauen, beim ersten Start Begrüßung.

// ?bild=editor|laden|kampf: Vorführstand für Bildschirmfotos (wird nicht gespeichert)
const BILD = new URLSearchParams(location.search).get('bild');
if (BILD) {
  speichern = () => {};
  Object.assign(S, neuerStand(), { credits: 240, konzepte: ['if', 'for', 'listen'], karten: Object.keys(KARTEN), vorrat: { backup: 1, sleep: 1 },
    gekauft: { speicher: 1, bombe: 2, salve: 1, zielhilfe: 2 },
    auftraege: { gruss: { basis: true, versteckt: true, sauber: true }, einlass: { basis: true, versteckt: true }, summe: { basis: true, sauber: true } },
    tourGesehen: true, hinweise: Object.keys(HINWEISE) });
  const t0 = Date.now() - 3600e3;
  S.buchungen = [
    { zeit: t0, betrag: 60, gegen: 'Café Bytebohne', zweck: 'Rechnung gruss() – Auftrag, Bonus fehlerfrei, Bonus sauber' },
    { zeit: t0 + 6e5, betrag: 90, gegen: 'CERT – Computer-Notfallteam', zweck: 'Kopfgeld: Erster Kontakt' },
    { zeit: t0 + 9e5, betrag: -50, gegen: 'Bytezon', zweck: 'Bestellung: Datenbombe (Stufe 1)' },
    { zeit: t0 + 15e5, betrag: 60, gegen: 'LAN-Party „Lagfrei“', zweck: 'Rechnung darf_rein() – Auftrag, Bonus fehlerfrei' },
    { zeit: t0 + 21e5, betrag: 83, gegen: 'Statistikamt Bitfeld', zweck: 'Rechnung summe() – Auftrag, Bonus sauber' },
    { zeit: t0 + 25e5, betrag: -40, gegen: 'eBit · ram_rainer', zweck: 'Bestellung: Speicher (Stufe 1)' },
    { zeit: t0 + 30e5, betrag: 110, gegen: 'CERT – Computer-Notfallteam', zweck: 'Kopfgeld: Wurmbefall' },
    { zeit: t0 + 31e5, betrag: -73, gegen: 'Bytezon', zweck: 'Bestellung: Schleifen-Salve (Stufe 1)' },
  ];
  S.credits = S.buchungen.reduce((s, b) => s + b.betrag, 0);
}

const INFO_TEXT = `<p><b>Firewall</b> ist ein Lernspiel für den Informatikunterricht und noch in Arbeit (<b>work in progress</b>). Es wird laufend erweitert, manches ist noch nicht fertig ausbalanciert.</p>
  <p>Rückmeldungen sind sehr willkommen: Was macht Spaß, was ist unklar, wo hängt es? Dafür gibt es ein Formular auf
  <a href="https://informatikinschule.de/projekte.html?spiel=Firewall#rueckmeldung" target="_blank" rel="noopener">informatikinschule.de</a>.</p>
  <p class="leise">© 2026 René Richter · Code: GPL-3.0-or-later · Inhalte: CC BY-SA 4.0 ·
  <a href="https://github.com/svo-rene/firewall" target="_blank" rel="noopener">Quellcode und Lizenzen</a> ·
  Python im Browser: Pyodide (MPL-2.0)</p>`;
document.getElementById('info').onclick = () => alarm('ℹ️ Über das Spiel', INFO_TEXT, [['🧭 Einführung nochmal', tourStarten], ['OK', null, 'gross']]);
document.getElementById('k-credits').onclick = () => fensterOeffnen('w-bank');

fensterEinrichten();
editorEinrichten();
sucheEinrichten();
document.getElementById('icon-suche').onclick = () => sucheOeffnen();
panelEinrichten();
TON.einrichten();
kampagneZeigen();

document.getElementById('icon-angriff').onclick = angriffWarnen;
document.getElementById('testen').onclick = () => ausfuehren(false);
document.getElementById('schritte').onclick = () => schritteStarten();
document.getElementById('pystatus').onclick = () => PY.nochmal();
document.getElementById('profil').onclick = () => profileZeigen();
profilAnzeigen();
document.getElementById('abgeben').onclick = () => ausfuehren(true);
document.getElementById('zuruecksetzen').onclick = () => {
  if (aktAuftrag && confirm('Code dieses Auftrags auf den Anfang zurücksetzen?')) { editorSetzen(startCode(aktAuftrag)); codeMerken(); markeSetzen(); document.getElementById('editor').focus(); }
};
document.getElementById('stand-sichern').onclick = spielstandSichern;
document.getElementById('stand-laden').onclick = () => document.getElementById('stand-datei').click();
document.getElementById('stand-datei').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (f) spielstandLaden(await f.text());
};
document.getElementById('neustart').onclick = () => {
  if (confirm(`Ganzes Spiel neu starten? Der Spielstand von „${PROFIL.name}“ wird gelöscht.`)) { aktAuftrag = null; localStorage.removeItem(SAVE_KEY); sessionStorage.setItem('firewall_profil', PROFIL.id); location.reload(); }
};

document.getElementById('icon-welle').onclick = welleWarnen;

// Vorführstand: alles vor diesem Schritt ist erledigt
const bildSchritt = (name) => { const i = KAMPAGNE.findIndex(x => x.mission === name || x.angriff === name); S.fertig = KAMPAGNE.slice(0, i).map(schrittName); schrittBerechnen(); kampagneZeigen(); };
if (BILD === 'editor') { bildSchritt('vokale'); fensterOeffnen('w-postfach'); auftragOeffnen(auftragById('vokale')); editorSetzen('def vokale(text):\n    anzahl = 0\n    for zeichen in text:\n        if zeichen.lower() in "aeiou":\n            anzahl += 1\n    return anzahl'); }
else if (BILD === 'laden') { const bz = document.getElementById('w-bytezon'); bz.style.left = '150px'; fensterOeffnen('w-bytezon'); document.getElementById('w-bank').style.left = (innerWidth - 440) + 'px'; fensterOeffnen('w-bank'); }
else if (BILD === 'kampf') { bildSchritt('Große Viruswelle'); angriffStarten(); }
else if (profilFrageNoetig()) profileZeigen(loslegen, true);
else loslegen();

function loslegen() {
  sessionStorage.setItem('firewall_profil', PROFIL.id);
  tabUebernehmen();
  if (!BILD) abzeichenPruefen(); // alte Spielstände: was schon geschafft ist, zählt
  if (Math.min(innerWidth, innerHeight) < 600 && innerWidth < 1000) alarm('📱 Etwas eng hier', '<p>Zum Programmieren braucht Firewall Platz. Am besten spielst du am <b>Computer</b> oder auf einem <b>Tablet im Querformat</b>.</p>', [['Trotzdem spielen', starten]], 'info');
  else starten();
}

function starten() {
  const k = aktSchritt();
  if (!S.tourGesehen) tourStarten();
  else if (k && k.angriff) angriffWarnen();
  else fensterOeffnen('w-postfach');
}

// ── Zwischenspeicher ──
// Ein Service Worker (sw.js) hebt Python und das Spiel auf: Der zweite Start ist schnell und geht auch ohne Internet.
if ('serviceWorker' in navigator && window.isSecureContext && !BILD) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  PY.nachStart = async () => {
    PY.nachStart = null;
    const sw = await navigator.serviceWorker.ready;
    // Alles, was diese Seite gebraucht hat. Python liegt jetzt schon im Browser, wird also nicht doppelt geladen.
    const dateien = [location.pathname, ...performance.getEntriesByType('resource').map(r => r.name).filter(n => n.startsWith(location.origin))];
    sw.active.postMessage({ merken: dateien });
  };
}
