// Spielstand, Waffen, Verbesserungen und Kontobuchungen.
const SAVE_KEY = 'firewall_save2';

// Waffen gibt es bei 🛒 Bytezon. Stufe = Schüsse pro Kampf (Ping hat unendlich viele).
const WAFFEN = [
  { id: 'ping', icon: '🔹', name: 'Ping', text: 'Standardschuss, unbegrenzt', schaden: 25, radius: 28, max: 0, preis: 0 },
  { id: 'bombe', icon: '💣', name: 'Datenbombe', text: 'Großer Krater, viel Schaden', schaden: 45, radius: 55, max: 3, preis: 50,
    werbung: 'Der Bestseller! Macht Krater in jede Festplatte. Lieferung ohne Zünder-Garantie.', sterne: 4.5, bewertungen: 2481,
    rezension: '„Hat meinen Nachbarn-Virus sofort gelöscht. Krater im Garten inklusive.“' },
  { id: 'salve', icon: '🔁', name: 'Schleifen-Salve', text: 'for i in range(3): feuern() – drei Schüsse hintereinander', schaden: 18, radius: 24, anzahl: 3, max: 3, preis: 70, braucht: 'for',
    werbung: 'Warum einmal schießen, wenn man eine Schleife hat? Kunden kauften auch: range().', sterne: 4.7, bewertungen: 1337,
    rezension: '„Ich wollte 3 Schüsse kaufen, habe aber nur einen bezahlt. Genial.“' },
  { id: 'zuender', icon: '🔍', name: 'if-Zünder', text: 'if virus_nah: explodieren() – explodiert schon in der Luft, sobald ein Virus nah ist', schaden: 35, radius: 40, nah: 50, max: 3, preis: 70, braucht: 'if',
    werbung: 'Mit eingebauter Bedingung. Denkt mit, damit du es nicht musst.', sterne: 4.2, bewertungen: 864,
    rezension: '„Wenn Virus nah, dann bumm. Sonst nicht. Genau wie versprochen.“' },
  { id: 'cluster', icon: '🧹', name: 'Antivirus-Cluster', text: 'Teilt sich am höchsten Punkt in eine Liste aus 5 Bomben', schaden: 20, radius: 28, splitter: 5, max: 3, preis: 90, braucht: 'listen',
    werbung: 'Eine Bombe, fünf Elemente, Index 0 bis 4. Für ordentliche Aufräumarbeiten.', sterne: 4.8, bewertungen: 512,
    rezension: '„Endlich verstehe ich Listen. Und mein Bildschirm ist virenfrei.“' },
];

// Verbesserungen gibt es bei 🏷️ eBit (gebraucht, Sofort-Kaufen).
const UPGRADES = [
  { id: 'speicher', icon: '💾', name: 'Speicher', text: '+25 Leben', max: 4, preis: 40,
    verkaeufer: 'ram_rainer', zustand: 'gebraucht – kaum Bitfehler', werbung: 'RAM-Riegel aus Opas Rechner, riecht leicht nach Staub.' },
  { id: 'pruefsumme', icon: '#️⃣', name: 'Prüfsumme', text: '+20 % Schaden für alle Waffen', max: 4, preis: 50,
    verkaeufer: 'hash_hanna', zustand: 'wie neu', werbung: 'Rechnet nach, ob dein Schaden stimmt – und legt noch was drauf.' },
  { id: 'zielhilfe', icon: '🎯', name: 'Zielhilfe', text: 'Zeigt den Anfang der Flugbahn – je Stufe länger', max: 3, preis: 45,
    verkaeufer: 'parabel_paul', zustand: 'gebraucht – leicht verbogen', werbung: 'Zeigt dir die Flugbahn. Physikunterricht nicht im Lieferumfang.' },
  { id: 'mauer', icon: '🧱', name: 'Firewall-Mauer', text: 'Vor dir wächst ein Erdwall, der flache Schüsse abfängt – je Stufe höher', max: 3, preis: 45,
    verkaeufer: 'mauer_mia', zustand: 'Selbstabholung empfohlen', werbung: 'Echte Ziegel aus echten Bits. Aufbau in 0,0 Sekunden.' },
  { id: 'schild', icon: '🔐', name: 'Verschlüsselung', text: '−15 % Schaden, den du bekommst', max: 3, preis: 60,
    verkaeufer: 'krypto_karl', zustand: 'neu & versiegelt', werbung: 'Passwort steht auf der Rückseite. Bitte sofort ändern.' },
  { id: 'patch', icon: '🩹', name: 'Auto-Patch', text: 'if beschaedigt: reparieren() – +8 Leben zu Beginn jedes eigenen Zugs', max: 3, preis: 55, braucht: 'if',
    verkaeufer: 'patch_paule', zustand: 'neu – mit Update-Garantie', werbung: 'Repariert sich selbst. Und dich gleich mit.' },
];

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
