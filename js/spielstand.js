// Spielstand, Waffen, Verbesserungen und Kontobuchungen.
const SAVE_KEY = 'firewall_save2';

// Waffen gibt es bei 🛒 Bytezon. Stufe = Schüsse pro Kampf (Ping hat unendlich viele).
const WAFFEN = [
  { id: 'ping', icon: '🔹', name: 'Ping', text: 'Standardschuss, unbegrenzt', schaden: 25, radius: 28, max: 0, preis: 0 },
  { id: 'bombe', icon: '💣', name: 'Datenbombe', text: 'Großer Krater, viel Schaden', schaden: 45, radius: 55, max: 3, preis: 65,
    werbung: 'Der Bestseller! Macht Krater in jede Festplatte. Lieferung ohne Zünder-Garantie.', sterne: 4.5, bewertungen: 2481,
    rezension: '„Hat meinen Nachbarn-Virus sofort gelöscht. Krater im Garten inklusive.“' },
  { id: 'salve', icon: '🔁', name: 'Schleifen-Salve', text: 'for i in range(3): feuern() – drei Schüsse hintereinander', schaden: 18, radius: 24, anzahl: 3, max: 3, preis: 90, braucht: 'for',
    werbung: 'Warum einmal schießen, wenn man eine Schleife hat? Kunden kauften auch: range().', sterne: 4.7, bewertungen: 1337,
    rezension: '„Ich wollte 3 Schüsse kaufen, habe aber nur einen bezahlt. Genial.“' },
  { id: 'zuender', icon: '🔍', name: 'if-Zünder', text: 'if virus_nah: explodieren() – explodiert schon in der Luft, sobald ein Virus nah ist', schaden: 35, radius: 40, nah: 50, max: 3, preis: 90, braucht: 'if',
    werbung: 'Mit eingebauter Bedingung. Denkt mit, damit du es nicht musst.', sterne: 4.2, bewertungen: 864,
    rezension: '„Wenn Virus nah, dann bumm. Sonst nicht. Genau wie versprochen.“' },
  { id: 'cluster', icon: '🧹', name: 'Antivirus-Cluster', text: 'Teilt sich am höchsten Punkt in eine Liste aus 5 Bomben', schaden: 24, radius: 28, splitter: 5, max: 3, preis: 115, braucht: 'listen',
    werbung: 'Eine Bombe, fünf Elemente, Index 0 bis 4. Für ordentliche Aufräumarbeiten.', sterne: 4.8, bewertungen: 512,
    rezension: '„Endlich verstehe ich Listen. Und mein Bildschirm ist virenfrei.“' },
  { id: 'turbo', icon: '⚡', name: 'Turbo-Paket', text: 'Fliegt schnell und flach – die Schwerkraft zieht nur halb so stark', schaden: 30, radius: 26, schwer: 0.5, max: 3, preis: 70,
    werbung: 'Mit Glasfaser-Antrieb. Ideal gegen Viren hinter flachen Hügeln.', sterne: 4.3, bewertungen: 1920,
    rezension: '„Ich habe zu viel Kraft gegeben. Das Paket ist jetzt im Nachbar-Netzwerk.“' },
  { id: 'bohrer', icon: '🪛', name: 'Tunnelbohrer', text: 'Bohrt sich durch Berge und explodiert erst im Inneren', schaden: 36, radius: 32, bohren: 70, max: 3, preis: 80,
    werbung: 'Kein Berg zu hoch, keine Firewall zu dick. Bohrkopf aus echtem Silizium.', sterne: 4.1, bewertungen: 733,
    rezension: '„Der Virus hat sich hinter einem Berg versteckt. Hat sich.“' },
  { id: 'springer', icon: '🏀', name: 'while-Springer', text: 'while spruenge < 2: hüpfen() – springt zweimal vom Boden ab, dann bumm', schaden: 32, radius: 32, spruenge: 2, max: 3, preis: 85, braucht: 'while',
    werbung: 'Hört erst auf zu hüpfen, wenn die Bedingung falsch ist. Garantiert keine Endlosschleife.', sterne: 4.4, bewertungen: 1024,
    rezension: '„Hüpft über die Mauer, hüpft über den Wurm, hüpft in den Trojaner. Perfekt.“' },
  { id: 'lenk', icon: '🎯', name: 'Lenkrakete', text: 'if virus_nah: lenken() – steuert im Sinkflug auf ein Virus in der Nähe zu (bis ca. 250 px)', schaden: 32, radius: 30, lenkt: 450, max: 3, preis: 110, braucht: 'if',
    werbung: 'Trifft Entscheidungen schneller als du. Mit eingebautem if/else.', sterne: 4.6, bewertungen: 2048,
    rezension: '„Ich habe absichtlich daneben gezielt. Sie hat trotzdem getroffen. Gruselig.“' },
  { id: 'regen', icon: '🌧️', name: 'Datenregen', text: 'for x in [x-60, x-20, x+20, x+60]: – am Einschlag regnen 4 Pakete vom Himmel', schaden: 16, radius: 26, regen: 4, max: 3, preis: 130, braucht: 'listen',
    werbung: 'Eine Liste voller Überraschungen. Regenschirm nicht im Lieferumfang.', sterne: 4.7, bewertungen: 640,
    rezension: '„Erst ein kleiner Knall, dann Platzregen. Der Spam-Bot war sofort gelöscht.“' },
  { id: 'entschl', icon: '🔑', name: 'Entschlüsseler', text: 'schluessel["schild"] → weg: knackt Schilde und Tarnung, fliegt durch Pop-ups', schaden: 30, radius: 30, knackt: true, max: 3, preis: 120, braucht: 'dict',
    werbung: 'Ein Schlüssel für jedes Schloss. Dictionary im Lieferumfang.', sterne: 4.8, bewertungen: 777,
    rezension: '„Die Ransomware hat ihr Schild hochgefahren. Ich hatte den Schlüssel. Tschüss, Schild.“' },
  // Einweg-Waffen: keine Stufen, sondern Vorrat. Jeder Schuss muss nachgekauft werden.
  { id: 'emp', icon: '🌀', name: 'EMP-Stoß', text: 'Legt alle Viren lahm: Sie setzen ihren nächsten Zug aus (wenig Schaden)', schaden: 10, radius: 34, emp: true, einweg: true, preis: 75,
    werbung: 'Einmal kurz Strom weg – und Ruhe ist. Einweg-Artikel, nicht wiederaufladbar.', sterne: 4.6, bewertungen: 412,
    rezension: '„Alle Viren standen da wie eingefroren. Ich habe in Ruhe einen Tee getrunken und dann gezielt.“' },
  { id: 'mega', icon: '☢️', name: 'Format C:', text: 'Riesige Explosion mit sehr großem Umkreis – trifft fast immer', schaden: 55, radius: 70, einweg: true, preis: 90,
    werbung: 'Für alle, die wirklich aufräumen wollen. Bitte vorher Backup machen! Einweg-Artikel.', sterne: 4.9, bewertungen: 99,
    rezension: '„Virus weg. Berg weg. Mein Mittagessen auch weg. 5 Sterne.“' },
];

// Verbesserungen gibt es bei 🏷️ eBit (gebraucht, Sofort-Kaufen).
const UPGRADES = [
  { id: 'speicher', icon: '💾', name: 'Speicher', text: '+25 Leben', max: 4, preis: 50,
    verkaeufer: 'ram_rainer', zustand: 'gebraucht – kaum Bitfehler', werbung: 'RAM-Riegel aus Opas Rechner, riecht leicht nach Staub.' },
  { id: 'pruefsumme', icon: '#️⃣', name: 'Prüfsumme', text: '+20 % Schaden für alle Waffen', max: 4, preis: 65,
    verkaeufer: 'hash_hanna', zustand: 'wie neu', werbung: 'Rechnet nach, ob dein Schaden stimmt – und legt noch was drauf.' },
  { id: 'zielhilfe', icon: '🎯', name: 'Zielhilfe', text: 'Zeigt den Anfang der Flugbahn – je Stufe länger', max: 3, preis: 60,
    verkaeufer: 'parabel_paul', zustand: 'gebraucht – leicht verbogen', werbung: 'Zeigt dir die Flugbahn. Physikunterricht nicht im Lieferumfang.' },
  { id: 'mauer', icon: '🧱', name: 'Firewall-Mauer', text: 'Vor dir wächst ein Erdwall, der flache Schüsse der Viren abfängt – deine eigenen fliegen hindurch', max: 3, preis: 60,
    verkaeufer: 'mauer_mia', zustand: 'Selbstabholung empfohlen', werbung: 'Echte Ziegel aus echten Bits. Aufbau in 0,0 Sekunden.' },
  { id: 'schild', icon: '🔐', name: 'Verschlüsselung', text: '−15 % Schaden, den du bekommst', max: 3, preis: 80,
    verkaeufer: 'krypto_karl', zustand: 'neu & versiegelt', werbung: 'Passwort steht auf der Rückseite. Bitte sofort ändern.' },
  { id: 'patch', icon: '🩹', name: 'Auto-Patch', text: 'if beschaedigt: reparieren() – +8 Leben zu Beginn jedes eigenen Zugs', max: 3, preis: 70, braucht: 'if',
    verkaeufer: 'patch_paule', zustand: 'neu – mit Update-Garantie', werbung: 'Repariert sich selbst. Und dich gleich mit.' },
  { id: 'marker', icon: '📍', name: 'Einschlag-Marker', text: 'Markiert, wo dein letzter Schuss gelandet ist – mit Winkel und Kraft', max: 1, preis: 45,
    verkaeufer: 'treffer_theo', zustand: 'gebraucht – Fähnchen leicht zerknickt', werbung: 'Damit du weißt, was du beim nächsten Mal anders machen musst.' },
  { id: 'akku', icon: '🔋', name: 'Turbo-Akku', text: '+1 Schuss pro Kampf für bis zu 4 deiner Spezialwaffen', max: 1, preis: 160,
    verkaeufer: 'volt_vera', zustand: 'neu – 100 % geladen', werbung: 'Mehr Saft für dein Arsenal. Nicht verschlucken.' },
  { id: 'kopfgeld', icon: '💰', name: 'Bug-Bounty-Vertrag', text: '+25 % Kopfgeld für jeden abgewehrten Angriff', max: 2, preis: 80,
    verkaeufer: 'bounty_betty', zustand: 'Vertrag frisch unterschrieben', werbung: 'Das CERT zahlt mehr, wenn du gründlich bist.' },
  { id: 'backup', icon: '🧯', name: 'Notfall-Backup', text: 'Einmal pro Kampf: Bei Systemabsturz startest du mit 30 Leben neu (Stufe 2: 50)', max: 2, preis: 115,
    verkaeufer: 'backup_bernd', zustand: 'gebraucht – 3-2-1-Regel befolgt', werbung: 'Wer kein Backup hat, hat auch keine Daten. Sagt meine Oma.' },
  { id: 'sandbox', icon: '📦', name: 'Sandbox', text: 'for treffer in range(stufe): abfangen() – die ersten Treffer im Kampf prallen ab', max: 2, preis: 100, braucht: 'for',
    verkaeufer: 'sandkasten_sam', zustand: 'neu – Sand inklusive', werbung: 'Viren spielen im Sandkasten, deine Firewall bleibt sauber.' },
  { id: 'stoersender', icon: '📡', name: 'Störsender', text: 'Stört die Zielcomputer aller Viren in der Liste – sie zielen ungenauer', max: 3, preis: 70, braucht: 'listen',
    verkaeufer: 'funk_frieda', zustand: 'gebraucht – rauscht ein bisschen', werbung: 'Geht jedes Virus in der Liste durch und verstellt sein Zielfernrohr.' },
  { id: 'kisten', icon: '📦', name: 'Kistenfinder', text: '+1 Datenkiste pro Kampf (Geld, Munition oder Reparatur)', max: 2, preis: 70,
    verkaeufer: 'schatz_sina', zustand: 'gebraucht – Antenne mit Klebeband', werbung: 'Piept, wenn irgendwo eine Kiste rumliegt. Piept auch bei Brotdosen.' },
  { id: 'gluecksbit', icon: '🍀', name: 'Glücks-Bit', text: 'Datenkisten enthalten mehr: doppeltes Geld, 2 Schuss statt 1, mehr Reparatur', max: 1, preis: 110,
    verkaeufer: 'kleeblatt_kim', zustand: 'neu – vierblättrig', werbung: 'Ein Bit, das immer auf 1 fällt. Wissenschaftlich unerklärlich.' },
  { id: 'werkstatt', icon: '🔧', name: 'Waffen-Tuning', text: 'Alle Spezialwaffen: +15 % Explosionsradius pro Stufe', max: 3, preis: 90, braucht: 'dict',
    verkaeufer: 'schrauber_sven', zustand: 'gebraucht – ölverschmiert', werbung: 'Holt aus jeder Bombe noch was raus. Garantie erlischt sofort.' },
];

// 🎨 PixelPracht: Aussehen der Firewall. Kostet nur Geld (und manchmal ⭐ Sterne aus Kämpfen), bringt keine Vorteile.
const DESIGN = [
  { art: 'farbe', id: 'cyan', name: 'Eisblau', wert: '#0ff', preis: 0 },
  { art: 'farbe', id: 'lava', name: 'Lava', wert: '#ff6b35', preis: 80 },
  { art: 'farbe', id: 'matrix', name: 'Matrix-Grün', wert: '#39ff14', preis: 120 },
  { art: 'farbe', id: 'lila', name: 'Neon-Lila', wert: '#c77dff', preis: 120 },
  { art: 'farbe', id: 'gold', name: 'Gold', wert: '#ffd700', preis: 250, sterne: 10 },
  { art: 'farbe', id: 'regenbogen', name: 'Regenbogen', wert: 'regenbogen', preis: 400, sterne: 20 },
  { art: 'symbol', id: 'feuer', name: 'Flamme', wert: '🔥', preis: 0 },
  { art: 'symbol', id: 'schild', name: 'Schild', wert: '🛡️', preis: 60 },
  { art: 'symbol', id: 'roboter', name: 'Roboter', wert: '🤖', preis: 100 },
  { art: 'symbol', id: 'fuchs', name: 'Fuchs', wert: '🦊', preis: 100 },
  { art: 'symbol', id: 'katze', name: 'Katze', wert: '🐱', preis: 100 },
  { art: 'symbol', id: 'drache', name: 'Drache', wert: '🐉', preis: 180, sterne: 6 },
  { art: 'symbol', id: 'krone', name: 'Krone', wert: '👑', preis: 300, sterne: 15 },
  { art: 'spur', id: 'normal', name: 'Leuchtspur', wert: 'normal', preis: 0 },
  { art: 'spur', id: 'funken', name: 'Funken', wert: 'funken', preis: 90 },
  { art: 'spur', id: 'bits', name: '0101-Bits', wert: 'bits', preis: 120 },
  { art: 'spur', id: 'herzen', name: 'Herzchen', wert: 'herzen', preis: 90 },
  { art: 'spur', id: 'regenbogen', name: 'Regenbogen', wert: 'regenbogen', preis: 220, sterne: 8 },
  { art: 'jubel', id: 'kein', name: 'Kein Jubel', wert: 'kein', preis: 0 },
  { art: 'jubel', id: 'konfetti', name: 'Konfetti', wert: 'konfetti', preis: 100 },
  { art: 'jubel', id: 'feuerwerk', name: 'Feuerwerk', wert: 'feuerwerk', preis: 180, sterne: 4 },
  { art: 'hintergrund', id: 'standard', name: 'Nachtblau', wert: '', preis: 0 },
  { art: 'hintergrund', id: 'sonne', name: 'Sonnenuntergang', wert: 'radial-gradient(ellipse at 70% 80%, #ff9e5e 0%, #c2456b 40%, #2b1748 100%)', preis: 70 },
  { art: 'hintergrund', id: 'wald', name: 'Pixelwald', wert: 'radial-gradient(ellipse at 30% 20%, #3f8f5a 0%, #1d4d34 45%, #0b2116 100%)', preis: 70 },
  { art: 'hintergrund', id: 'weltall', name: 'Weltall', wert: 'radial-gradient(circle at 20% 30%, #fff 0 1px, transparent 2px), radial-gradient(circle at 70% 60%, #fff 0 1px, transparent 2px), radial-gradient(circle at 45% 80%, #fff 0 1px, transparent 2px), radial-gradient(ellipse at 60% 40%, #3a1f6e 0%, #120a2e 60%, #05030f 100%)', preis: 110 },
];
const DESIGN_ARTEN = { farbe: '🎨 Farbe', symbol: '😀 Symbol', spur: '✨ Schussspur', jubel: '🎉 Siegesjubel', hintergrund: '🖼️ Desktop-Hintergrund' };

function artikel(id) { return WAFFEN.find(u => u.id === id) || UPGRADES.find(u => u.id === id); }
// Spezialwaffen mit Stufen (nicht Ping, nicht Einweg)
function stufenWaffen() { return WAFFEN.filter(u => u.max); }
function vorrat(id) { return (S.vorrat || {})[id] || 0; }
// 📦 Nachschub: Extra-Schüsse, die bleiben, bis man sie verschießt (für Stufen-Waffen 40 % vom Grundpreis)
function nachschubPreis(u) { return u.einweg ? u.preis : Math.round(u.preis * 0.4); }
function sterneGesamt() { return Object.values(S.sterne || {}).reduce((s, n) => s + n, 0); }
function design(art) { const id = (S.design || {})[art]; return DESIGN.find(d => d.art === art && d.id === id) || DESIGN.find(d => d.art === art && !d.preis); }

function upgradePreis(u, stufe) { return Math.round(u.preis * Math.pow(1.6, stufe)); }

function neuerStand() {
  return {
    schritt: 0,        // Position in KAMPAGNE
    credits: 0,
    gekauft: {},       // upgrade-id → Stufe
    auftraege: {},     // auftrag-id → {basis, versteckt, sauber, code}
    konzepte: [],      // freigeschaltete Programmierbegriffe
    rekord: {},        // schritt → beste Sekunden bei einem Angriff
    versuche: {},      // schritt → Anzahl Versuche
    buchungen: [],     // Kontoauszug: {zeit, betrag, gegen, zweck}
    tourGesehen: false,
    hefter: { notizen: {}, eigene: [], gelesen: [] }, // 📒 eigene Notizen und Seiten, gelesene Seiten
    angebot: null,     // ⚡ Blitzangebot im Shop: { id, rabatt }
    sterne: {},        // schritt → beste Sterne (1–3) in diesem Angriff
    vorrat: {},        // waffe-id → Extra-Schüsse (Nachschub und Einweg-Waffen)
    design: { besitz: [] }, // 🎨 gekauftes Aussehen; farbe/symbol/spur/jubel/hintergrund → id
  };
}

let S = (() => {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && 'schritt' in s) return Object.assign(neuerStand(), s); } catch (e) {}
  return neuerStand();
})();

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

// Format C: ist jetzt eine Einweg-Waffe: gekaufte Stufen werden zu Vorrat
if (S.gekauft.mega) { S.vorrat.mega = (S.vorrat.mega || 0) + 2 * S.gekauft.mega; delete S.gekauft.mega; }

function speichern() { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }

// 💾 Spielstand als JSON-Datei herunterladen (z. B. für USB-Stick oder anderen Rechner) …
function spielstandSichern() {
  speichern();
  const datei = { app: 'firewall', version: 1, datum: new Date().toISOString(), stand: S };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(datei, null, 1)], { type: 'application/json' }));
  a.download = `firewall-spielstand-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// … und 📂 wieder einspielen: ersetzt den Stand in diesem Browser und lädt neu.
function spielstandLaden(text) {
  let d;
  try { d = JSON.parse(text); } catch (e) { alert('Das ist keine Spielstand-Datei.'); return; }
  if (!d || d.app !== 'firewall' || !d.stand || typeof d.stand !== 'object' || !('schritt' in d.stand)) { alert('Das ist keine Spielstand-Datei von Firewall.'); return; }
  if (!confirm('Spielstand aus der Datei laden? Dein aktueller Stand in diesem Browser wird ersetzt.')) return;
  localStorage.setItem(SAVE_KEY, JSON.stringify(d.stand));
  location.reload();
}
function lv(id) { return S.gekauft[id] || 0; }
function kann(konzept) { return !konzept || konzept === 'start' || S.konzepte.includes(konzept); }
function aktSchritt() { return KAMPAGNE[S.schritt] || null; }
