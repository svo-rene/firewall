// Start: Desktop aufbauen, beim ersten Start Begrüßung.

// ?bild=editor|laden|kampf: Vorführstand für Bildschirmfotos (wird nicht gespeichert)
const BILD = new URLSearchParams(location.search).get('bild');
if (BILD) {
  speichern = () => {};
  Object.assign(S, neuerStand(), { schritt: 6, credits: 240, konzepte: ['if', 'for'],
    gekauft: { speicher: 1, bombe: 2, salve: 1, zielhilfe: 2 },
    auftraege: { gruss: { basis: true, versteckt: true, sauber: true }, einlass: { basis: true, versteckt: true }, summe: { basis: true, sauber: true } } });
}

const INFO_TEXT = `<p><b>Firewall</b> ist ein Lernspiel für den Informatikunterricht und noch in Arbeit (<b>work in progress</b>). Es wird laufend erweitert, manches ist noch nicht fertig ausbalanciert.</p>
  <p>Rückmeldungen sind sehr willkommen: Was macht Spaß, was ist unklar, wo hängt es? Dafür gibt es ein Formular auf
  <a href="https://informatikinschule.de/projekte.html?spiel=Firewall#rueckmeldung" target="_blank" rel="noopener">informatikinschule.de</a>.</p>
  <p class="leise">© 2026 René Richter · Code: GPL-3.0-or-later · Inhalte: CC BY-SA 4.0 ·
  <a href="https://github.com/svo-rene/firewall" target="_blank" rel="noopener">Quellcode und Lizenzen</a> ·
  Python im Browser: Pyodide (MPL-2.0)</p>`;
document.getElementById('info').onclick = () => alarm('ℹ️ Über das Spiel', INFO_TEXT, [['OK']]);

fensterEinrichten();
editorEinrichten();
sucheEinrichten();
document.getElementById('icon-suche').onclick = () => sucheOeffnen();
panelEinrichten();
kampagneZeigen();

document.getElementById('icon-angriff').onclick = angriffWarnen;
document.getElementById('testen').onclick = () => ausfuehren(false);
document.getElementById('abgeben').onclick = () => ausfuehren(true);
document.getElementById('zuruecksetzen').onclick = () => {
  if (aktAuftrag && confirm('Code dieses Auftrags auf den Anfang zurücksetzen?')) { document.getElementById('editor').value = aktAuftrag.start; zeilenAnzeigen(); }
};
document.getElementById('neustart').onclick = () => {
  if (confirm('Ganzes Spiel neu starten? Der Spielstand wird gelöscht.')) { localStorage.removeItem(SAVE_KEY); location.reload(); }
};

const k = aktSchritt();
if (BILD === 'editor') { S.schritt = 5; kampagneZeigen(); fensterOeffnen('w-postfach'); auftragOeffnen(auftragById('vokale')); document.getElementById('editor').value = 'def vokale(text):\n    anzahl = 0\n    for zeichen in text:\n        if zeichen.lower() in "aeiou":\n            anzahl += 1\n    return anzahl'; zeilenAnzeigen(); }
else if (BILD === 'laden') { fensterOeffnen('w-postfach'); fensterOeffnen('w-firewall'); }
else if (BILD === 'kampf') { S.schritt = 6; kampagneZeigen(); angriffStarten(); }
else if (S.schritt === 0 && !Object.keys(S.auftraege).length) {
  alarm('🔥 Willkommen bei FirewallOS', `<p>Du bist Freelancer und programmierst Aufträge für Kunden – in Python.</p>
    <p>Mit dem Geld rüstest du deine <b>Firewall</b> auf. Denn immer wieder greifen Viren deinen Rechner an, und dann musst du sie abwehren: Waffe wählen, Winkel und Kraft einstellen, feuern!</p>`,
    [['📧 Ersten Auftrag öffnen', () => auftragOeffnen(auftragById(KAMPAGNE[0].mission)), 'gross']]);
} else if (k && k.angriff) angriffWarnen();
else fensterOeffnen('w-postfach');
