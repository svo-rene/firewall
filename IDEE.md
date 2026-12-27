# Firewall – Idee (Stand 2026-12-12)

**Du bist Freelancer und programmierst Aufträge in Python. Mit dem Geld rüstest du deine Firewall auf, denn immer wieder greifen Viren deinen Rechner an. Dann wird es ein Rundenkampf im Stil von Tank Wars / Worms (eigene Figuren, eigener Look): Waffe wählen, Winkel und Kraft einstellen, feuern – danach sind die Viren dran.**

## Bildschirm

Alles spielt auf einem einzigen Desktop („FirewallOS“):
- Icons links:
  - 📧 Aufträge (Postfach), 🐍 Code-Editor
  - 🔎 **Suchfix**: Suchmaschine mit Forum-Antworten zu typischen Fehlern („meine Funktion gibt None zurück“) – Tipps, keine Lösungen
  - 🛒 **Bytezon**: Online-Shop für Waffen (mit Bewertungen und Rezensionen)
  - 🏷️ **eBit**: Marktplatz für gebrauchte Verbesserungen (Sofort-Kaufen, Verkäufer mit Bewertung)
  - 🏦 **Sparbyte**: Banking-App mit Kontostand und allen Umsätzen (Lohn der Kunden, Kopfgeld für Angriffe, Einkäufe)
  - bei Angriff ⚠️ Angriff abwehren
- Alle Namen und Logos sind erfunden und erinnern nur an echte Seiten.
- **Einführung beim ersten Start**: erklärt Schritt für Schritt alle Icons, die Leiste oben und den Kontostand (später über ℹ️ wieder aufrufbar)
- Fenster lassen sich verschieben und schließen, die Taskleiste zeigt offene Fenster und das Geld 🪙
- Oben die **Kampagnen-Leiste**: 📧 Mission, 🦠 Angriff, 🔒 Boss – man sieht immer, was als Nächstes kommt
- Bei einem Angriff wird der Desktop selbst zum Schlachtfeld

## Ablauf: feste Kampagne statt Tag/Nacht

Die Reihenfolge steht in **`js/kampagne.js`** und lässt sich dort leicht ändern, z. B.:

📧 Mission → 🦠 Angriff → 📧 📧 zwei Missionen → 🦠 Angriff → 📧 lange Mission → 🦠 große Viruswelle → …

- **Mission** (`{ mission: 'id' }`): Hauptauftrag, danach geht es weiter.
- **Angriff** (`{ angriff, gegner, staerke, text }`): Rundenkampf. Wer verliert, rüstet auf und versucht es nochmal.
- **Nebenjobs**: Alle Aufträge, die nicht in der Kampagne stehen. Jederzeit machbar (sobald man das Konzept kann), bringen nur Geld – damit kommt man nach einer Niederlage weiter.

## Aufträge (Code-Editor)

- Alle sichtbaren Beispiele stimmen → **Grundlohn**
- Auch die versteckten Tests (Randfälle) stimmen → **Bonus 🛡️ fehlerfrei**
- Höchstens so viele Zeilen wie erwartet → **Bonus ✨ sauber**
- Erneut abgeben geht, bezahlt wird nur, was neu dazukommt.
- Jeder Auftrag bringt einen Programmierbegriff mit (if, for, Listen …). Erst dann gibt es die passenden Waffen.

## Kampf

- Gelände wie bei Tank Wars: Höhenkarte, Krater bei jeder Explosion
- Die Firewall steht fest (sie ist ja eine Mauer). Nur Winkel, Kraft und Waffe werden eingestellt: ↑ ↓ Winkel, ← → Kraft, 1–5 Waffe, Leertaste feuern – oder alles mit der Maus im Panel
- Damit sie nie hinter einem Berg festsitzt, wird das Gelände direkt vor ihr beim Start abgeflacht
- Bewegen können sich nur die Viren: Der Wurm kriecht jeden Zug näher
- **Wind** erst ab Stärke 2 (die ersten Angriffe sind windstill)
- Viren zielen per Simulation und machen absichtlich Fehler; je höher die Stärke, desto genauer
- **Aussehen** (`js/kampfbild.js`): Das Schlachtfeld ist eine Platine in 2,5D – Skyline aus Servern, Leiterbahnen, Oberfläche in Schrägsicht. Gerechnet wird in 2D, damit Winkel und Kraft gut abzuschätzen bleiben. Alle Figuren sind im Code gezeichnet
- Die Waffen zeigen ihren Programmierbegriff: Salve mit `i = 0, 1, 2`, Cluster mit `[0]` bis `[4]`, if-Zünder mit dem Kreis, in dem `virus_nah` gilt
- **Ton** (`js/ton.js`): im Browser berechnet, 🔊 in der Taskleiste schaltet ihn aus. `TON_STANDARD` legt fest, ob er am Anfang an ist
- Langsame Rechner schalten von selbst auf eine sparsame Darstellung um; „Bewegung reduzieren“ im Betriebssystem schaltet das Wackeln ab
- Teams sind allgemein gehalten (`spieler` / `virus`) → **2-Spieler-Modus** am selben Rechner ist später leicht möglich

| Gegner | Besonderheit |
|---|---|
| ✉️ Spam-Bot | schwach, schießt zwei kleine Schüsse, ungenau |
| 🐛 Wurm | kriecht jeden Zug auf dich zu |
| 🐴 Trojaner | zielt besonders genau |
| 🔒 Ransomware | Boss, 200 Leben, riesige Explosion |

## Einkaufen: Bytezon (Waffen) und eBit (Verbesserungen)

| Waffe (Bytezon) | Wirkung | Braucht |
|---|---|---|
| 🔹 Ping | Standard, unbegrenzt | – |
| 💣 Datenbombe | großer Krater, viel Schaden | – |
| 🔁 Schleifen-Salve | `for i in range(3): feuern()` | for |
| 🔍 if-Zünder | explodiert in der Luft, sobald ein Virus nah ist | if |
| 🧹 Antivirus-Cluster | teilt sich in eine Liste aus 5 Bomben | Listen |

Waffen-Stufe = Schüsse pro Kampf.

| Verbesserung (eBit) | Wirkung |
|---|---|
| 💾 Speicher | +25 Leben |
| #️⃣ Prüfsumme | +20 % Schaden |
| 🎯 Zielhilfe | zeigt den Anfang der Flugbahn |
| 🧱 Firewall-Mauer | Erdwall vor der Firewall, fängt flache Schüsse ab |
| 🔐 Verschlüsselung | −15 % Schaden |
| 🩹 Auto-Patch | heilt zu Beginn jedes Zugs (braucht if) |

## Ideen für später

- 2-Spieler-Modus (abwechselnd an einem Rechner)
- **🔎 Suchfix** (gebaut): Suchmaschine auf dem Desktop mit Forum-Antworten zu typischen Fehlern, ohne Lösungen zu verraten
- **Programmierte Schüsse:** Winkel und Kraft per Python berechnen lassen (`def zielen(abstand, wind): …`) – als eigene Waffe oder Mission
- Mehr Missionen, nach Klassenstufen sortiert (wie die Burgen in automate-the-castle)
- Lehrkraft-Ansicht, eigene Kampagnen

## Technik

Statische Seite, offline, ohne Build. Python läuft über Pyodide (`vendor/pyodide`, kopiert aus automate-the-castle) in einem Web Worker, damit Endlosschleifen nach 3 s abgebrochen werden. Spielstand in `localStorage` (`firewall_save2`).

Starten: `start.bat` (Server auf Port 8020) oder `python serve.py 8020` und http://localhost:8020 öffnen.
