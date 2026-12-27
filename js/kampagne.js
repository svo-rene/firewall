// ═══ Ablauf der Kampagne ═══
// Hier legst du fest, was nacheinander passiert. Einfach Zeilen umstellen, löschen oder ergänzen.
//
// { mission: 'id' }   → Hauptauftrag (id aus auftraege.js). Erst wenn er erledigt ist, geht es weiter.
// { angriff: 'Name', gegner: [...], staerke: 1–4, text: '…' }
//                      → Rundenkampf gegen Viren. Wer verliert, versucht es nochmal
//                        (vorher aufrüsten, Nebenjobs machen, Boni holen).
//   gegner:  'spam' (Spam-Bot), 'wurm' (Wurm), 'popup' (schwebt), 'bot' (klein, kommt in Gruppen),
//            'trojaner' (Trojaner), 'ransomware' (Boss)
//   staerke: wie genau die Viren zielen (1 = ungenau, 4 = sehr genau) und wie viel Wind weht
//
//   zielhilfe: 1–3 = diese Stufe der Zielhilfe ist in diesem Kampf kostenlos geliehen
//   haerte:  1 = normal, 1.3 = Viren haben 30 % mehr Leben und machen 30 % mehr Schaden
//   schaden: optional, falls der Schaden anders steigen soll als das Leben
//
// Umstellen ist auch mitten im Schuljahr möglich: Der Spielstand merkt sich, WAS erledigt ist, nicht die Nummer.
// Nur die Namen der Angriffe und die Auftrags-Ids sollten gleich bleiben.
//
// Alle Aufträge, die hier nicht vorkommen, sind Nebenjobs (nur Geld, jederzeit).

const KAMPAGNE = [
  { mission: 'gruss' },
  { angriff: 'Erster Kontakt', gegner: ['spam'], staerke: 1, zielhilfe: 3,
    text: 'Ein Spam-Bot greift deinen Rechner an! Du bist die Firewall. Stell Winkel und Kraft ein und feuere zurück.' },
  { mission: 'einlass' },
  { mission: 'summe' },
  { angriff: 'Wurmbefall', gegner: ['wurm', 'spam'], staerke: 1,
    text: 'Würmer kriechen auf dich zu. Mit for-Schleifen gibt es jetzt die Schleifen-Salve.' },
  { mission: 'kasse' },
  { mission: 'bug_paket' },
  { angriff: 'Große Viruswelle', gegner: ['spam', 'wurm', 'spam'], staerke: 2, haerte: 1.2,
    text: 'Gleich drei Viren auf einmal! Der Antivirus-Cluster verteilt sich wie eine Liste über das ganze Feld.' },
  { mission: 'vokale' },
  { mission: 'rabatt' },
  { angriff: 'Pop-up-Plage', gegner: ['popup', 'spam', 'popup'], staerke: 2, haerte: 1.4,
    text: 'Pop-ups schweben in der Luft. Krater am Boden stören sie nicht, aber der if-Zünder explodiert, sobald ein Virus nah ist.' },
  { mission: 'maximum' },
  { mission: 'sparschwein' },
  { angriff: 'Trojaner-Alarm', gegner: ['trojaner', 'wurm'], staerke: 2, haerte: 1.45,
    text: 'Trojaner zielen besonders genau. Der while-Hopser springt weiter, solange er Energie hat.' },
  { mission: 'wechselgeld' },
  { mission: 'lager' },
  { angriff: 'Angriff aus dem Botnetz', gegner: ['bot', 'bot', 'trojaner', 'bot', 'bot'], staerke: 3, haerte: 1.4,
    text: 'Viele kleine Bots, ein Anführer. Jeder einzelne ist schwach, zusammen sind sie gefährlich.' },
  { mission: 'logs' },
  { mission: 'verkauf' },
  { mission: 'spam' },
  { angriff: 'Finale: Ransomware', gegner: ['ransomware', 'spam'], staerke: 3, haerte: 1.45,
    text: 'Die Ransomware will alle Dateien verschlüsseln. Letzter Kampf!' },
];

function hauptMissionen() { return KAMPAGNE.filter(k => k.mission).map(k => k.mission); }

// 🌐 Dauerbetrieb: nach dem Finale kommen endlos Wellen, jede etwas stärker als die vorige.
function welle(n) {
  const kosten = { bot: 1, spam: 2, popup: 2, wurm: 3, trojaner: 4, ransomware: 8 };
  let budget = 4 + Math.floor(n * 0.7); const gegner = [];
  if (n % 5 === 0) { gegner.push('ransomware'); budget = Math.min(budget - 6, 4); } // jede fünfte Welle mit Boss und höchstens zwei Begleitern
  while (budget > 0 && gegner.length < 5) {
    const moeglich = Object.keys(kosten).filter(g => g !== 'ransomware' && kosten[g] <= Math.max(1, budget));
    const g = moeglich[Math.floor(Math.random() * moeglich.length)];
    gegner.push(g); budget -= kosten[g];
  }
  return { angriff: `Dauerbetrieb: Welle ${n}`, welle: n, gegner, staerke: Math.min(4, 2 + Math.floor(n / 9)),
    // Das Leben der Viren wächst schneller als ihr Schaden, sonst wäre nach zehn Wellen schlagartig Schluss
    haerte: Math.round((1.3 + 0.09 * (n - 1)) * 100) / 100, schaden: Math.round((1.2 + 0.035 * (n - 1)) * 100) / 100,
    text: n % 5 === 0 ? 'Eine Boss-Welle! Hast du genug Vorrat eingekauft?' : 'Das Netz schläft nie. Wie viele Wellen schaffst du ohne Niederlage?' };
}
