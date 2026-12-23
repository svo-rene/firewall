// ═══ Ablauf der Kampagne ═══
// Hier legst du fest, was nacheinander passiert. Einfach Zeilen umstellen, löschen oder ergänzen.
//
// { mission: 'id' }   → Hauptauftrag (id aus auftraege.js). Erst wenn er erledigt ist, geht es weiter.
// { angriff: 'Name', gegner: [...], staerke: 1–4, text: '…' }
//                      → Rundenkampf gegen Viren. Wer verliert, versucht es nochmal
//                        (vorher aufrüsten, Nebenjobs machen, Boni holen).
//   gegner:  'spam' (Spam-Bot), 'wurm' (Wurm, teilt sich), 'trojaner' (Trojaner, tarnt sich),
//            'adware' (Adware, stellt Pop-ups auf), 'ransomware' (Boss mit 3 Phasen)
//   zuege:   ⭐ Sterne-Ziel: so viele Schüsse darf man höchstens brauchen
//   staerke: wie genau die Viren zielen (1 = ungenau, 4 = sehr genau) und wie viel Wind weht
//
// Alle Aufträge, die hier nicht vorkommen, sind Nebenjobs (nur Geld, jederzeit).

const KAMPAGNE = [
  { mission: 'gruss' },
  { angriff: 'Erster Kontakt', gegner: ['spam'], staerke: 1, zuege: 4,
    text: 'Ein Spam-Bot greift deinen Rechner an! Du bist die Firewall. Stell Winkel und Kraft ein und feuere zurück.' },
  { mission: 'einlass' },
  { mission: 'summe' },
  { angriff: 'Wurmbefall', gegner: ['wurm', 'spam'], staerke: 1, zuege: 10,
    text: 'Würmer kriechen auf dich zu – und wenn man sie halb erwischt, teilen sie sich! Mit for-Schleifen gibt es jetzt die Schleifen-Salve.' },
  { mission: 'vokale' },
  { angriff: 'Große Viruswelle', gegner: ['spam', 'wurm', 'spam'], staerke: 2, zuege: 12,
    text: 'Gleich drei Viren auf einmal! Ab jetzt weht auch Wind.' },
  { mission: 'rabatt' },
  { mission: 'countdown' },
  { mission: 'spardose' },
  { angriff: 'Trojaner-Alarm', gegner: ['trojaner', 'wurm'], staerke: 2, zuege: 12,
    text: 'Trojaner zielen besonders genau und tarnen sich als harmlose Dateien. Schieß auf sie, wenn sie sich zeigen! Der if-Zünder explodiert, sobald ein Virus nah ist.' },
  { mission: 'maximum' },
  { mission: 'logs' },
  { angriff: 'Angriff aus dem Botnetz', gegner: ['spam', 'trojaner', 'wurm'], staerke: 3, zuege: 14,
    text: 'Tausende gekaperte Rechner steuern drei Viren gleichzeitig. Tipp: Erst den gefährlichsten ausschalten!' },
  { mission: 'spam' },
  { mission: 'woerter' },
  { angriff: 'Adware-Welle', gegner: ['adware', 'spam', 'wurm'], staerke: 3, zuege: 15,
    text: 'Werbung überall! Die Adware stellt dir Pop-ups in die Schussbahn. Schieß sie weg – oder steil darüber hinweg.' },
  { mission: 'lager' },
  { mission: 'caesar' },
  { angriff: 'Wurm-Plage', gegner: ['wurm', 'wurm', 'trojaner'], staerke: 3, zuege: 17,
    text: 'Zwei Würmer und ein Trojaner. Pass auf: Aus jedem Wurm können zwei werden!' },
  { mission: 'beste_reihe' },
  { angriff: 'Finale: Ransomware', gegner: ['ransomware', 'spam'], staerke: 4, zuege: 20,
    text: 'Die Ransomware will alle Dateien verschlüsseln. Sie hat drei Phasen: Bei ⅔ Leben fährt sie einen Schild hoch und ruft Verstärkung, bei ⅓ wird sie panisch. Der 🔑 Entschlüsseler knackt ihren Schild. Letzter Kampf!' },
];

function hauptMissionen() { return KAMPAGNE.filter(k => k.mission).map(k => k.mission); }
