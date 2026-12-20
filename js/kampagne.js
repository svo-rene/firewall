// ═══ Ablauf der Kampagne ═══
// Hier legst du fest, was nacheinander passiert. Einfach Zeilen umstellen, löschen oder ergänzen.
//
// { mission: 'id' }   → Hauptauftrag (id aus auftraege.js). Erst wenn er erledigt ist, geht es weiter.
// { angriff: 'Name', gegner: [...], staerke: 1–4, text: '…' }
//                      → Rundenkampf gegen Viren. Wer verliert, versucht es nochmal
//                        (vorher aufrüsten, Nebenjobs machen, Boni holen).
//   gegner:  'spam' (Spam-Bot), 'wurm' (Wurm), 'trojaner' (Trojaner), 'ransomware' (Boss)
//   staerke: wie genau die Viren zielen (1 = ungenau, 4 = sehr genau) und wie viel Wind weht
//
// Alle Aufträge, die hier nicht vorkommen, sind Nebenjobs (nur Geld, jederzeit).

const KAMPAGNE = [
  { mission: 'gruss' },
  { angriff: 'Erster Kontakt', gegner: ['spam'], staerke: 1,
    text: 'Ein Spam-Bot greift deinen Rechner an! Du bist die Firewall. Stell Winkel und Kraft ein und feuere zurück.' },
  { mission: 'einlass' },
  { mission: 'summe' },
  { angriff: 'Wurmbefall', gegner: ['wurm', 'spam'], staerke: 1,
    text: 'Würmer kriechen auf dich zu. Mit for-Schleifen gibt es jetzt die Schleifen-Salve.' },
  { mission: 'vokale' },
  { angriff: 'Große Viruswelle', gegner: ['spam', 'wurm', 'spam'], staerke: 2,
    text: 'Gleich drei Viren auf einmal!' },
  { mission: 'rabatt' },
  { mission: 'countdown' },
  { angriff: 'Trojaner-Alarm', gegner: ['trojaner', 'wurm'], staerke: 2,
    text: 'Trojaner zielen besonders genau. Der if-Zünder explodiert, sobald ein Virus nah ist.' },
  { mission: 'maximum' },
  { mission: 'logs' },
  { angriff: 'Angriff aus dem Botnetz', gegner: ['spam', 'trojaner', 'wurm'], staerke: 3,
    text: 'Tausende gekaperte Rechner steuern drei Viren gleichzeitig. Tipp: Erst den gefährlichsten ausschalten!' },
  { mission: 'spam' },
  { angriff: 'Finale: Ransomware', gegner: ['ransomware', 'spam'], staerke: 4,
    text: 'Die Ransomware will alle Dateien verschlüsseln. Letzter Kampf!' },
];

function hauptMissionen() { return KAMPAGNE.filter(k => k.mission).map(k => k.mission); }
