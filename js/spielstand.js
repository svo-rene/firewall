// Spielstand und Upgrades.
const SAVE_KEY = 'firewall_save2';

// Waffen: Stufe = Schüsse pro Kampf (Ping hat unendlich viele).
const WAFFEN = [
  { id: 'ping', icon: '🔹', name: 'Ping', text: 'Standardschuss, unbegrenzt', schaden: 25, radius: 28, max: 0, preis: 0 },
  { id: 'bombe', icon: '💣', name: 'Datenbombe', text: 'Großer Krater, viel Schaden', schaden: 45, radius: 55, max: 3, preis: 50 },
  { id: 'salve', icon: '🔁', name: 'Schleifen-Salve', text: 'for i in range(3): feuern() – drei Schüsse hintereinander', schaden: 18, radius: 24, anzahl: 3, max: 3, preis: 70, braucht: 'for' },
  { id: 'zuender', icon: '🔍', name: 'if-Zünder', text: 'if virus_nah: explodieren() – explodiert schon in der Luft, sobald ein Virus nah ist', schaden: 35, radius: 40, nah: 50, max: 3, preis: 70, braucht: 'if' },
  { id: 'cluster', icon: '🧹', name: 'Antivirus-Cluster', text: 'Teilt sich am höchsten Punkt in eine Liste aus 5 Bomben', schaden: 20, radius: 28, splitter: 5, max: 3, preis: 90, braucht: 'listen' },
];

const UPGRADES = [
  { id: 'speicher', icon: '💾', name: 'Speicher', text: '+25 Leben', max: 4, preis: 40 },
  { id: 'pruefsumme', icon: '#️⃣', name: 'Prüfsumme', text: '+20 % Schaden für alle Waffen', max: 4, preis: 50 },
  { id: 'zielhilfe', icon: '🎯', name: 'Zielhilfe', text: 'Zeigt den Anfang der Flugbahn – je Stufe länger', max: 3, preis: 45 },
  { id: 'mauer', icon: '🧱', name: 'Firewall-Mauer', text: 'Vor dir wächst ein Erdwall, der flache Schüsse abfängt – je Stufe höher', max: 3, preis: 45 },
  { id: 'schild', icon: '🔐', name: 'Verschlüsselung', text: '−15 % Schaden, den du bekommst', max: 3, preis: 60 },
  { id: 'patch', icon: '🩹', name: 'Auto-Patch', text: 'if beschaedigt: reparieren() – +8 Leben zu Beginn jedes eigenen Zugs', max: 3, preis: 55, braucht: 'if' },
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
  };
}

let S = (() => {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && 'schritt' in s) return Object.assign(neuerStand(), s); } catch (e) {}
  return neuerStand();
})();

// „Bandbreite“ (Laufen) gibt es nicht mehr: bereits bezahltes Geld zurückgeben
if (S.gekauft.bandbreite) {
  for (let i = 0; i < S.gekauft.bandbreite; i++) S.credits += Math.round(30 * Math.pow(1.6, i));
  delete S.gekauft.bandbreite;
}

function speichern() { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }
function lv(id) { return S.gekauft[id] || 0; }
function kann(konzept) { return !konzept || konzept === 'start' || S.konzepte.includes(konzept); }
function aktSchritt() { return KAMPAGNE[S.schritt] || null; }
