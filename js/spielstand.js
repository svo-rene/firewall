// Spielstand, Waffen, Verbesserungen und Kontobuchungen.
//
// ── Wirtschaft ──
// Damit Geldausgeben spannend bleibt, soll nie alles auf einmal bezahlbar sein. Dafür sorgen fünf Dinge:
//   1. Neue Programmierbegriffe bringen neue Ware (braucht: …), es gibt also immer wieder etwas zu entdecken.
//   2. Jede Stufe kostet mehr als die vorige (PREIS_ANSTIEG): breit einkaufen oder eine Sache ausbauen?
//   3. Vorrat (VORRAT) wird im Kampf verbraucht und muss nachgekauft werden.
//   4. Design (DESIGNS) ist teuer, sieht gut aus und bringt keinen Vorteil: ein Sparziel für alle, die schon viel haben.
//   5. Nach dem Finale geht es im Dauerbetrieb weiter, dort wird Vorrat und Ausbau erst richtig gebraucht.
// Zu viel oder zu wenig Geld im Umlauf? Dann nur diese beiden Zahlen ändern:
const LOHN_FAKTOR = 1;       // 1.2 = alle Kunden zahlen 20 % mehr
const PREIS_ANSTIEG = 1.9;   // jede Stufe kostet so viel mal mehr als die vorige

// Waffen gibt es bei 🛒 Bytezon. Stufe = Schüsse pro Kampf (Ping hat unendlich viele).
const WAFFEN = [
  { id: 'ping', icon: '🔹', name: 'Ping', text: 'Standardschuss, unbegrenzt', schaden: 25, radius: 28, max: 0, preis: 0 },
  { id: 'bombe', icon: '💣', name: 'Datenbombe', text: 'Großer Krater, viel Schaden', schaden: 45, radius: 55, max: 3, preis: 50,
    werbung: 'Der Bestseller! Macht Krater in jede Festplatte. Lieferung ohne Zünder-Garantie.', sterne: 4.5, bewertungen: 2481,
    rezension: '„Hat meinen Nachbarn-Virus sofort gelöscht. Krater im Garten inklusive.“' },
  { id: 'salve', icon: '🔁', name: 'Schleifen-Salve', text: 'for i in range(3): feuern() – drei volle Schüsse in einem Zug', schaden: 26, radius: 28, anzahl: 3, max: 3, preis: 70, braucht: 'for',
    werbung: 'Warum einmal schießen, wenn man eine Schleife hat? Kunden kauften auch: range().', sterne: 4.7, bewertungen: 1337,
    rezension: '„Ich wollte 3 Schüsse kaufen, habe aber nur einen bezahlt. Genial.“' },
  { id: 'zuender', icon: '🔍', name: 'if-Zünder', text: 'if virus_nah: explodieren() – muss nicht genau treffen, explodiert am nächsten Punkt', schaden: 62, radius: 62, nah: 62, max: 3, preis: 70, braucht: 'if',
    werbung: 'Mit eingebauter Bedingung. Denkt mit, damit du es nicht musst.', sterne: 4.2, bewertungen: 864,
    rezension: '„Wenn Virus nah, dann bumm. Sonst nicht. Genau wie versprochen.“' },
  { id: 'cluster', icon: '🧹', name: 'Antivirus-Cluster', text: 'Teilt sich am höchsten Punkt in eine Liste aus 5 Bomben', schaden: 32, radius: 32, splitter: 5, max: 3, preis: 90, braucht: 'listen',
    werbung: 'Eine Bombe, fünf Elemente, Index 0 bis 4. Für ordentliche Aufräumarbeiten.', sterne: 4.8, bewertungen: 512,
    rezension: '„Endlich verstehe ich Listen. Und mein Bildschirm ist virenfrei.“' },
  { id: 'hopser', icon: '🦘', name: 'while-Hopser', text: 'while energie > 0: huepfen() – springt 4 Mal, immer auf den nächsten Virus zu', schaden: 22, radius: 30, energie: 4, max: 3, preis: 95, braucht: 'while',
    werbung: 'Hört erst auf, wenn die Bedingung nicht mehr stimmt. Endlosschleife ausgeschlossen (meistens).', sterne: 4.6, bewertungen: 404,
    rezension: '„Ist mir aus der Packung gehüpft. Dann noch dreimal.“' },
  { id: 'rakete', icon: '🧬', name: 'Signatur-Rakete', text: 'x = viren["Wurm"] – schlägt nach, wo der nächste Virus steht, und lenkt im Sinkflug nach', schaden: 75, radius: 46, lenkt: 280, max: 3, preis: 140, braucht: 'dict',
    werbung: 'Mit eingebautem Wörterbuch: Schlüssel rein, Virus raus. Muss nur ungefähr in die richtige Richtung.', sterne: 4.9, bewertungen: 256,
    rezension: '„KeyError? Hatte ich noch nie. Sie findet jeden.“' },
  { id: 'kombi', icon: '🧰', name: 'Kombi-Waffe', text: 'def kombi(): – ruft zwei deiner Waffen nacheinander auf, in einem einzigen Zug', schaden: 0, radius: 0, max: 2, preis: 420,
    wenn: () => PROJEKTE.some(projektFertig), wennText: 'Du brauchst erst einen fertigen 🏗️ <b>Großauftrag</b> (alle drei Teile).',
    werbung: 'Zwei Waffen, ein Funktionsaufruf. Einmal zusammenbauen, danach nur noch aufrufen.', sterne: 5, bewertungen: 42,
    rezension: '„Ich habe def geschrieben und der Virus hat def-initiv verloren.“' },
];

// Vorrat gibt es auch bei 🛒 Bytezon. Wird im Kampf verbraucht, kostet dort keinen Zug.
const VORRAT = [
  { id: 'backup', icon: '💽', name: 'Backup', text: 'Stellt im Kampf 50 Leben wieder her, gegen 🔒 Ransomware sogar 80', max: 2, preis: 30,
    werbung: 'Kein Backup, kein Mitleid.', sterne: 4.8, bewertungen: 9001, rezension: '„Erst gekauft, NACHDEM alles weg war. Dumm.“' },
  { id: 'vpn', icon: '🕶️', name: 'VPN-Tarnung', text: 'Die Viren zielen eine Runde lang weit daneben', max: 2, preis: 25,
    werbung: 'Du bist jetzt offiziell in Island.', sterne: 4.1, bewertungen: 777, rezension: '„Meine Oma findet mich auch nicht mehr.“' },
  { id: 'sleep', icon: '⏸️', name: 'sleep(1)', text: 'Alle Viren setzen eine Runde aus', max: 1, preis: 45,
    werbung: 'Eine Sekunde Ruhe. Für Viren fühlt es sich länger an.', sterne: 4.7, bewertungen: 1001, rezension: '„Wirkt bei meinem kleinen Bruder leider nicht.“' },
];

// Verbesserungen gibt es bei 🏷️ eBit (gebraucht, Sofort-Kaufen).
const UPGRADES = [
  { id: 'speicher', icon: '💾', name: 'Speicher', text: '+25 Leben', max: 4, preis: 40,
    verkaeufer: 'ram_rainer', zustand: 'gebraucht – kaum Bitfehler', werbung: 'RAM-Riegel aus Opas Rechner, riecht leicht nach Staub.' },
  { id: 'pruefsumme', icon: '#️⃣', name: 'Prüfsumme', text: '+20 % Schaden für alle Waffen', max: 4, preis: 50,
    verkaeufer: 'hash_hanna', zustand: 'wie neu', werbung: 'Rechnet nach, ob dein Schaden stimmt – und legt noch was drauf.' },
  { id: 'zielhilfe', icon: '🎯', name: 'Zielhilfe', text: 'Zeigt den Anfang der Flugbahn – je Stufe länger', max: 3, preis: 45,
    verkaeufer: 'parabel_paul', zustand: 'gebraucht – leicht verbogen', werbung: 'Zeigt dir die Flugbahn. Physikunterricht nicht im Lieferumfang.' },
  { id: 'mauer', icon: '🧱', name: 'Firewall-Mauer', text: 'Eine Mauer vor dir fängt flache Schüsse ab, bis sie zerschossen ist – je Stufe höher', max: 3, preis: 45,
    verkaeufer: 'mauer_mia', zustand: 'Selbstabholung empfohlen', werbung: 'Echte Ziegel aus echten Bits. Aufbau in 0,0 Sekunden.' },
  { id: 'schild', icon: '🔐', name: 'Verschlüsselung', text: '−15 % Schaden, den du bekommst', max: 3, preis: 60,
    verkaeufer: 'krypto_karl', zustand: 'neu & versiegelt', werbung: 'Passwort steht auf der Rückseite. Bitte sofort ändern.' },
  { id: 'patch', icon: '🩹', name: 'Auto-Patch', text: 'if beschaedigt: reparieren() – +4 Leben zu Beginn jedes eigenen Zugs', max: 3, preis: 55, braucht: 'if',
    verkaeufer: 'patch_paule', zustand: 'neu – mit Update-Garantie', werbung: 'Repariert sich selbst. Und dich gleich mit.' },
];

// Design gibt es bei 🏷️ eBit: verändert nur das Aussehen der Firewall.
const DESIGNS = [
  { id: 'kappe', art: 'hut', icon: '🧢', name: 'Basecap', preis: 50, verkaeufer: 'cap_can', werbung: 'Verkehrt herum getragen, wie es sich gehört.' },
  { id: 'blau', art: 'flamme', icon: '🔵', name: 'Blaue Flamme', preis: 60, verkaeufer: 'gas_gina', werbung: 'Heißer als rot. Physik!' },
  { id: 'gruen', art: 'flamme', icon: '🟢', name: 'Matrix-Flamme', preis: 90, verkaeufer: 'neo_1999', werbung: 'Es gibt keinen Löffel.' },
  { id: 'eis', art: 'stein', icon: '🧊', name: 'Eisblöcke', preis: 120, verkaeufer: 'iglu_ina', werbung: 'Firewall aus Eis. Fragt nicht, es hält.' },
  { id: 'zauber', art: 'hut', icon: '🧙', name: 'Zauberhut', preis: 150, verkaeufer: 'merlin_m', werbung: 'Magie ist nur Code, den man nicht versteht.' },
  { id: 'neon', art: 'stein', icon: '🟪', name: 'Neon-Raster', preis: 190, verkaeufer: 'synth_wave', werbung: 'Leuchtet wie die 80er. Wo ist mein Walkman?' },
  { id: 'regenbogen', art: 'flamme', icon: '🌈', name: 'Regenbogen-Flamme', preis: 240, verkaeufer: 'rgb_ralf', werbung: 'RGB macht alles schneller. Ehrlich.' },
  { id: 'gold', art: 'stein', icon: '🟨', name: 'Goldbarren', preis: 320, verkaeufer: 'dago_b', werbung: 'Für alle, die es geschafft haben.' },
  { id: 'krone', art: 'hut', icon: '👑', name: 'Krone', preis: 450, verkaeufer: 'koenig_kunde', werbung: 'Der Kunde ist König. Du jetzt auch.' },
  // Nicht zu kaufen, nur als Belohnung für ein Abzeichen (siehe abzeichen.js)
  { id: 'lupe', art: 'hut', icon: '🕵️', name: 'Detektivmütze', abzeichen: 'adlerauge', werbung: 'Sieht jeden Fehler, auch bei Nebel.' },
  { id: 'helm', art: 'hut', icon: '👷', name: 'Bauhelm', abzeichen: 'baustelle', werbung: 'Für alle, die groß bauen.' },
  { id: 'fuehler', art: 'hut', icon: '🐞', name: 'Käferfühler', abzeichen: 'kaeferjagd', werbung: 'Wer Käfer jagt, muss denken wie ein Käfer.' },
  { id: 'doktor', art: 'hut', icon: '🎓', name: 'Doktorhut', abzeichen: 'meister', werbung: 'Dr. py. h. c.' },
  { id: 'lila', art: 'flamme', icon: '🟣', name: 'Lila Flamme', abzeichen: 'randfall', werbung: 'Brennt auch bei 0 und bei leeren Listen.' },
  { id: 'stern', art: 'flamme', icon: '✨', name: 'Sternenfeuer', abzeichen: 'blitzblank', werbung: 'Sauber verbrannt, ganz ohne Rauch.' },
  { id: 'schwarz', art: 'flamme', icon: '🖤', name: 'Schattenflamme', abzeichen: 'nerven', werbung: 'Je dunkler, desto heißer.' },
  { id: 'stahl', art: 'stein', icon: '🔩', name: 'Stahlplatten', abzeichen: 'unberuehrt', werbung: 'Noch kein einziger Kratzer.' },
  { id: 'schach', art: 'stein', icon: '🏁', name: 'Schachbrett', abzeichen: 'stamm', werbung: 'Immer einen Zug voraus.' },
  { id: 'lava', art: 'stein', icon: '🌋', name: 'Lavastein', abzeichen: 'wellen', werbung: 'Die Wellen kamen. Die Wellen verdampften.' },
];

function upgradePreis(u, stufe) { return Math.round(u.preis * Math.pow(PREIS_ANSTIEG, stufe)); }
function lohnVon(a) { return Math.round(a.lohn * LOHN_FAKTOR); }

function neuerStand() {
  return {
    schritt: 0,        // Position in KAMPAGNE (wird aus fertig berechnet)
    fertig: [],        // erledigte Schritte: 'm:auftrag-id' oder 'a:Name des Angriffs'
    credits: 0,
    gekauft: {},       // upgrade-id → Stufe
    auftraege: {},     // auftrag-id → {basis, versteckt, sauber, code}
    konzepte: [],      // freigeschaltete Programmierbegriffe
    trost: {},         // Name des Angriffs → bester Schadensanteil bei einer Niederlage (0 bis 1)
    versuche: {},      // Name des Angriffs → Anzahl Versuche
    vorrat: {},        // vorrat-id → Anzahl
    designs: [],       // gekaufte Designs
    design: {},        // angelegt: {hut, flamme, stein}
    karten: [],        // schon gezeigte Erklärkarten
    gesehen: [],       // Ware, die im Laden schon einmal angesehen wurde (sonst: NEU)
    schwer: [],        // Angriffe, die auf der schweren Stufe 🔥 gewonnen wurden
    welle: 1,          // nächste Welle im Dauerbetrieb
    wache: null,       // ihre Viren, damit man sich beim Einkaufen darauf vorbereiten kann: {n, gegner}
    viren: [],         // Virenarten, vor denen schon einmal gewarnt wurde
    kombi: [],         // die zwei Waffen in der 🧰 Kombi-Waffe
    welleMax: 0,       // höchste geschaffte Welle
    lauf: true,        // im Dauerbetrieb seit Welle 1 noch nicht verloren?
    rekord: 0,         // so viele Wellen am Stück ohne Niederlage
    reviews: {},       // review-id → {schritt, fehl, punkte, lohn}
    buchungen: [],     // Kontoauszug: {zeit, betrag, gegen, zweck}
    statistik: { schuesse: 0, schaden: 0, geloescht: 0 },
    zufall: null,      // aktueller Zufallsauftrag: {nr, art, saat, doppelt, tag, zuletzt}
    zufallGeschafft: 0,
    rvZufall: null,    // aktuelles Zufalls-Review: {nr, art, variante, saat, zuletzt}
    rvZufallGeschafft: 0, rvZufallPerfekt: 0,
    abzeichen: [],     // verdiente Abzeichen
    unberuehrt: 0,     // Angriffe ohne einen einzigen Treffer gewonnen
    hinweise: [],      // Fenster, die beim ersten Öffnen schon erklärt wurden
    tourGesehen: false,
  };
}

// Reihenfolge der Kampagne bis Dezember 2026, damit alte Spielstände (nur mit Schrittnummer) weiterlaufen
const ALTE_KAMPAGNE = ['m:gruss', 'a:Erster Kontakt', 'm:einlass', 'm:summe', 'a:Wurmbefall', 'm:vokale', 'a:Große Viruswelle', 'm:rabatt',
  'm:countdown', 'a:Trojaner-Alarm', 'm:maximum', 'm:logs', 'a:Angriff aus dem Botnetz', 'm:spam', 'a:Finale: Ransomware'];

let S = (() => {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && 'schritt' in s) {
      if (!s.fertig) {
        s.fertig = ALTE_KAMPAGNE.slice(0, s.schritt);
        const v = {}; for (const i in s.versuche || {}) if ((ALTE_KAMPAGNE[i] || '').startsWith('a:')) v[ALTE_KAMPAGNE[i].slice(2)] = s.versuche[i];
        s.versuche = v; s.karten = ['start', ...(s.konzepte || [])];
        // was es damals schon gab, ist nicht „neu“
        s.gesehen = [...WAFFEN, ...UPGRADES].filter(u => !u.wenn && !['while', 'dict'].includes(u.braucht)).map(u => u.id);
      }
      if (!s.hinweise && s.tourGesehen) s.hinweise = ['w-ide', 'w-suche', 'w-bytezon', 'w-ebit', 'w-bank']; // kennt die Oberfläche schon
      if (s.welleMax === undefined) { s.welleMax = Math.max(0, (s.welle || 1) - 1); s.lauf = !s.welleMax; }
      return Object.assign(neuerStand(), s);
    }
  } catch (e) {}
  return neuerStand();
})();
schrittBerechnen();

// Geld bewegen: immer über eine Buchung, damit die 🏦 Banking-App alles zeigt.
function buchen(betrag, gegen, zweck) {
  if (!betrag) return;
  S.credits += betrag;
  S.buchungen.push({ zeit: Date.now(), betrag, gegen, zweck });
}

// Alte Spielstände: vorhandenes Geld als Anfangsbestand buchen
if (S.credits && !S.buchungen.length) S.buchungen.push({ zeit: Date.now(), betrag: S.credits, gegen: 'Sparbyte', zweck: 'Übertrag alter Kontostand' });

// „Bandbreite“ (Laufen) gibt es nicht mehr: bereits bezahltes Geld zurückgeben
if (S.gekauft.bandbreite) {
  let summe = 0;
  for (let i = 0; i < S.gekauft.bandbreite; i++) summe += Math.round(30 * Math.pow(1.6, i));
  buchen(summe, 'eBit', 'Erstattung: Bandbreite (Artikel nicht mehr verfügbar)');
  delete S.gekauft.bandbreite;
}

let speicherWarnung = false;
function speichern() {
  if (!tabAktiv()) return; // ein anderer Tab spielt mit diesem Spielstand weiter
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {
    if (!speicherWarnung) alert('Der Browser kann nicht speichern. Sichere deinen Spielstand mit 💾 als Datei.');
    speicherWarnung = true;
  }
}

// 💾 Spielstand als JSON-Datei herunterladen (z. B. für USB-Stick oder anderen Rechner) …
function spielstandSichern() {
  speichern();
  const datei = { app: 'firewall', version: 1, datum: new Date().toISOString(), stand: S };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(datei, null, 1)], { type: 'application/json' }));
  a.download = `firewall-${PROFIL.name.replace(/[^\wäöüÄÖÜß-]+/g, '_')}-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// … und 📂 wieder einspielen: ersetzt den Stand in diesem Browser und lädt neu.
function spielstandLaden(text) {
  let d;
  try { d = JSON.parse(text); } catch (e) { alert('Das ist keine Spielstand-Datei.'); return; }
  if (!d || d.app !== 'firewall' || !d.stand || typeof d.stand !== 'object' || !('schritt' in d.stand)) { alert('Das ist keine Spielstand-Datei von Firewall.'); return; }
  if (!confirm('Spielstand aus der Datei laden? Dein aktueller Stand in diesem Browser wird ersetzt.')) return;
  aktAuftrag = null; // sonst würde beim Verlassen der alte Stand noch einmal gespeichert
  localStorage.setItem(SAVE_KEY, JSON.stringify(d.stand));
  location.reload();
}
function lv(id) { return S.gekauft[id] || 0; }
function kann(konzept) { return !konzept || konzept === 'start' || S.konzepte.includes(konzept); }
// Darf man die Ware kaufen? braucht = Programmierbegriff, wenn = andere Bedingung
function lieferbar(u) { return kann(u.braucht) && (!u.wenn || u.wenn()); }
// Die zwei Waffen der 🧰 Kombi-Waffe. Ohne eigene Wahl die ersten beiden, die man hat.
function kombiAuswahl() { return WAFFEN.filter(w => w.max && w.id !== 'kombi' && lv(w.id)); }
function kombiTeile() {
  const da = kombiAuswahl().map(w => w.id), t = [...new Set((S.kombi || []).filter(id => da.includes(id)))];
  return [...t, ...da.filter(id => !t.includes(id))].slice(0, 2);
}
// Virenarten, die man schon kennt (S.viren gibt es erst seit Ende 2026, davor zählt die Kampagne)
function bekannteViren() {
  const alt = KAMPAGNE.filter(k => k.angriff && (S.versuche[k.angriff] || schrittFertig(k))).flatMap(k => k.gegner);
  return Object.keys(GEGNER_TYPEN).filter(t => S.viren.includes(t) || alt.includes(t));
}
function schrittName(k) { return k.mission ? 'm:' + k.mission : 'a:' + k.angriff; }
function schrittFertig(k) { return S.fertig.includes(schrittName(k)) || !!(k.mission && (S.auftraege[k.mission] || {}).basis); }
// Der erste Schritt, der noch nicht erledigt ist
// Wer das Finale geschafft hat, bleibt fertig, auch wenn später Missionen dazukommen (die werden dann Nebenjobs).
function schrittBerechnen() { const i = KAMPAGNE.findIndex(k => !schrittFertig(k)); S.schritt = i < 0 || schrittFertig(KAMPAGNE[KAMPAGNE.length - 1]) ? KAMPAGNE.length : i; }
function aktSchritt() { return KAMPAGNE[S.schritt] || null; }

// Ware, die man kaufen darf, aber noch nie im Laden gesehen hat
function neueWare(liste) { return liste.filter(u => (u.braucht || u.wenn) && lieferbar(u) && !S.gesehen.includes(u.id)); }
