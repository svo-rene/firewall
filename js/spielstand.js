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
  { id: 'springer', icon: '🏀', name: 'while-Springer', text: 'while spruenge < 2: hüpfen() – springt zweimal vom Boden ab, dann bumm', schaden: 32, radius: 32, spruenge: 2, max: 3, preis: 85, braucht: 'for',
    werbung: 'Hört erst auf zu hüpfen, wenn die Bedingung falsch ist. Garantiert keine Endlosschleife.', sterne: 4.4, bewertungen: 1024,
    rezension: '„Hüpft über die Mauer, hüpft über den Wurm, hüpft in den Trojaner. Perfekt.“' },
  { id: 'lenk', icon: '🎯', name: 'Lenkrakete', text: 'if virus_nah: lenken() – steuert im Sinkflug auf ein Virus in der Nähe zu (bis ca. 250 px)', schaden: 32, radius: 30, lenkt: 450, max: 3, preis: 110, braucht: 'if',
    werbung: 'Trifft Entscheidungen schneller als du. Mit eingebautem if/else.', sterne: 4.6, bewertungen: 2048,
    rezension: '„Ich habe absichtlich daneben gezielt. Sie hat trotzdem getroffen. Gruselig.“' },
  { id: 'regen', icon: '🌧️', name: 'Datenregen', text: 'for x in [x-60, x-20, x+20, x+60]: – am Einschlag regnen 4 Pakete vom Himmel', schaden: 16, radius: 26, regen: 4, max: 3, preis: 130, braucht: 'listen',
    werbung: 'Eine Liste voller Überraschungen. Regenschirm nicht im Lieferumfang.', sterne: 4.7, bewertungen: 640,
    rezension: '„Erst ein kleiner Knall, dann Platzregen. Der Spam-Bot war sofort gelöscht.“' },
  { id: 'mega', icon: '☢️', name: 'Format C:', text: 'Riesige Explosion mit sehr großem Umkreis – trifft fast immer', schaden: 55, radius: 70, max: 1, preis: 220,
    werbung: 'Für alle, die wirklich aufräumen wollen. Bitte vorher Backup machen!', sterne: 4.9, bewertungen: 99,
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
];

function artikel(id) { return WAFFEN.find(u => u.id === id) || UPGRADES.find(u => u.id === id); }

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
