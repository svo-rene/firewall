# Spieltest mit drei simulierten Schülern (2026-12-20)

Drei KI-Agenten haben das Spiel in festen Rollen über die Oberfläche durchgespielt: Code schreiben, testen, Tipps, Suchfix, Hefter, Shops und Kampf mit Winkel und Kraft. Den Quellcode durften sie nicht lesen.

| | Mia, 7. Kl., Anfängerin | Jonas, 9. Kl., mittel | Lea, 11. Kl., fortgeschritten |
|---|---|---|---|
| Kampagne | ✔ komplett | ✔ komplett | ✔ komplett |
| Lehrkraft musste helfen | nie | nie | nie |
| Versuche pro Mission (Ø) | 2,9 (max. 5: countdown) | 2,1 | 1,0 |
| Tipps genutzt | 11 + 3× Suchfix | 3 + 2× Suchfix | nur zum Bewerten |
| Nebenjobs | 0 | 5 | 5 |
| Verlorene Kämpfe | 1 (Große Viruswelle) | 0 | 0 |
| Schüsse im Finale | ~24 | ~21 | 8 |
| Geld am Ende | 370 🪙 | viel (zeitweise 674) | 183 🪙 (alles gekauft) |

## Was gut funktioniert (alle drei)
- Aufgabentexte mit „Bekommt / Gibt zurück / Achte auf“ und Beispielen sind klar, Widersprüche gab es keine.
- Rückmeldungen „Fehlt return?“, „Fast! Es stimmt bis auf die Leerzeichen.“ und „Randfall: genau 16 (die Grenze)“ helfen sofort.
- Tipps in Stufen sind gut aufgebaut; Suchfix war für die Anfängerin die wichtigste Hilfe.
- Hefter-Seiten („Vergleiche und True / False“, „Früh zurückgeben“) führen direkt zum ✨-Bonus; Notizen funktionieren.
- Shop-Texte, Blitzangebote und Banking machen Spaß.

## Probleme nach Wichtigkeit

### 1. Kampf: Gelände und Wind (größter Frust bei Mia und Jonas)
- Krater unter der eigenen Firewall: Sie sinkt in eine Grube (bis an den Bildschirmrand), danach gehen nur noch Winkel von 64–74°. Gegner in Gruben sind kaum noch zu treffen.
- Der Wind wechselt jeden Zug zwischen ◀◀ und ▶▶, und gleich viele Pfeile wirken unterschiedlich stark. Systematisches Zielen wird so zum Glücksspiel.
- Im Finale brauchte es ~16 Schüsse für einen Spam-Bot mit 2 Leben, ohne Risiko: langweilig.

### 2. Kaputte oder irreführende Waffen und Verbesserungen
- 🎯 **Lenkrakete:** fliegt oft aus dem Bildschirm oder zum falschen (fernen) Virus. Das ist ein Bug.
- 🧱 **Firewall-Mauer** fängt die eigenen flachen Schüsse ab.
- 🏀 while-Springer hüpft aus dem Bildschirm, 🧹 Cluster ist schwach, 💣 Datenbombe macht bei 45 px daneben 0 Schaden.
- Die gewählte Spezialwaffe bleibt nach dem Schuss ausgewählt und wird versehentlich verbraucht.

### 3. Balance: viel zu viel Geld
- Schon nach Mission 3 sind 500+ 🪙 auf dem Konto, Nebenjobs sind unnötig.
- ☢️ Format C: und 🔋 Turbo-Akku (+1 Schuss für *jede* Waffe) sind viel zu stark.
- Das Finale zahlt weniger (110) als das Botnetz (130).
- Die Schwierigkeitskurve ist umgekehrt: Angriff 3 ist am schwersten, das Finale am leichtesten.
- Blitzangebote kommen bei jedem Schritt und wirken deshalb nicht mehr besonders.

### 4. Fehler-Rückmeldungen erkennen typische Anfängerfehler nicht
| Fehler | jetzige Rückmeldung | besser |
|---|---|---|
| `return` in der Schleife | „Deine Zahl ist zu klein“ | „Ergebnis ist nur der erste Durchlauf, steht return in der Schleife?“ |
| `range(1, n)` | „Deine Zahl ist zu klein“ | „Genau der letzte Wert fehlt → range(1, n + 1)?“ |
| `range(n, 0)` ohne `-1` | gar kein Hinweis | „Deine Schleife läuft kein einziges Mal“ |
| `1,19` statt `1.19` | „round() takes at most 2 arguments“ | „Kommazahlen mit Punkt schreiben“ |
| `== "a" or "e"` | „Zahl zu groß“ | Hinweis auf `in "aeiou"` |
| Zahl + Text | englischer TypeError | „Zahl mit str() umwandeln“ |
| `.lower` ohne `()` | englischer TypeError | „Klammern vergessen?“ |
| ist_spam ohne `.lower()` | „Genau andersherum (> oder >=?)“ | Hinweis auf Groß-/Kleinschreibung |

### 5. Testlücken und Lernziele werden nicht geprüft
- `fehler_zaehlen`: `"ERROR" in zeile` besteht alles, weil ein Test wie `"INFO kein ERROR"` fehlt.
- `ist_spam`: Der versteckte Test „Wort steckt in längerem Wort“ führt bei `else: return False` auf eine falsche Fährte. Ein sichtbares Beispiel mit dem 2./3. Wort wäre besser.
- „Benutze eine for-Schleife“ wird nicht geprüft (`sum(range(...))`, `"*" * n`); `sorted(liste)[-1]` umgeht das max-Verbot.
- countdown: Tipp 3 lässt genau die schwierige Stelle (`range(n, 0, -1)`) als Lücke.

### 6. Kleinigkeiten
- Ein Hefter- oder Suchfix-Fenster kann die Knöpfe Testen/Abgeben verdecken.
- Hefter-„neu“-Marker bleiben lange stehen; „startswith“ steht unter *Listen*.
- Im Postfach steht „Kann ich schon: noch nichts“, obwohl Funktionen schon gelernt sind; „Erledigt (Boni noch holbar)“ steht auch bei vollen Boni.
- Für Fortgeschrittene ist es zu leicht: Es fehlen schwerere Nebenjobs in der Schleifen-/Listen-Phase.

## Hinweis zur Methode
Einige Punkte kamen vom Testwerkzeug, nicht vom Spiel. Die Meldungen „📦 Sandbox: abgeprallt“ und „🧯 Backup geladen“ erscheinen im Spiel als schwebender Text, wurden den Agenten aber nicht gemeldet. Der neu gewürfelte Kampf nach „Abwehren“ lag ebenfalls am Werkzeug.
