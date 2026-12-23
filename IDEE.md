# Firewall – Idee (Stand 2026-12-20)

**Du bist Freelancer und programmierst Aufträge in Python. Mit dem Geld rüstest du deine Firewall auf, denn immer wieder greifen Viren deinen Rechner an. Dann wird es ein Rundenkampf im Stil von Tank Wars / Worms (eigene Figuren, eigener Look): Waffe wählen, Winkel und Kraft einstellen, feuern – danach sind die Viren dran.**

## Bildschirm

Alles spielt auf einem einzigen Desktop („FirewallOS“):
- Icons links:
  - 📧 Aufträge (Postfach), 🐍 Code-Editor
  - 📒 **Hefter**: Informatik-Hefter mit allem, was man in den Aufträgen gelernt hat (Erklärung + Beispielcode), dazu eigene Notizen zu jeder Seite, ein Notizblock und eigene Seiten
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
- **Angriff** (`{ angriff, gegner, staerke, zuege, text }`): Rundenkampf. Wer verliert, rüstet auf und versucht es nochmal. `zuege` ist das Schussziel für den dritten ⭐ Stern.
- **Nebenjobs**: Alle Aufträge, die nicht in der Kampagne stehen. Jederzeit machbar (sobald man das Konzept kann), bringen nur Geld – damit kommt man nach einer Niederlage weiter.

## Aufträge (Code-Editor)

- Jeder Auftrag zeigt klar: 📋 Aufgabe, 📥 was die Funktion bekommt, 📤 was sie zurückgibt, ⚠️ Stolperfallen, Beispiele
- 💡 **Tipps in Stufen**: erst ein Denkanstoß, zuletzt ein Gerüst mit Lücken (nie die ganze Lösung)
- Stimmt ein Beispiel nicht, erklärt ein Satz den Unterschied (fehlendes `return`, Leerzeichen, Satzzeichen, Groß/klein, Text statt Zahl …); bei versteckten Tests steht, welcher Randfall es ist (z. B. „genau 16“)
- Typische Fehler werden im Code erkannt und erklärt: `return` in der Schleife, `range(1, n)`, `range(n, 0)` ohne `-1`, Komma in Kommazahlen, `== "a" or "e"`, fehlende Klammern bei `.lower`, Zahl + Text, fehlendes `.lower()`/`.startswith()`
- `pflicht: ['for']` verlangt eine Schleife, `verboten` sperrt Abkürzungen wie `max(`/`sorted(`
- Die Lern-Seiten eines Auftrags stehen im 📒 Hefter, sobald man ihn geöffnet hat
- **while-Mission** `tage_bis_ziel` (Spar-App der Sparbyte-Bank) schaltet den Begriff while frei (und den 🏀 while-Springer). Endlosschleifen werden pro Test nach 200 000 Programmzeilen abgebrochen: Nur dieser Test fällt durch, der Rest wird normal bewertet.
- Angelehnt an den Kurs auf informatikinschule.de, aber nicht gleich: `passwort_ok` nach der Schulcloud-Regel (10 Zeichen, groß, klein, Ziffer, kein Text → False), `neues_feld` statt `ist_gerade`, `ist_palindrom` für ganze Sätze (nur Buchstaben zählen). Begriff „Dictionary (dict)“ wie im Kurs.
- Für Schnelle: schwerere Nebenjobs (Schaltjahr, Quersumme, Durchschnitt, Palindrom, längstes Wort, Doppelte, Kinosaal, Telefonbuch, Wahlsieger)
- **Späte Kampagne** mit schwereren Hauptmissionen: Dictionaries (`haeufigkeit`, `lagerwert`), Caesar-Verschlüsselung, Liste in Liste (`beste_reihe`). Diese neuen Aufträge prüfen **nur über Tests** (viele Randfälle), ohne `pflicht`/`verboten` – wer anders programmiert (z. B. mit `get`, `Counter`, `enumerate`, `max(…, key=…)`), kommt genauso durch.
- Alle sichtbaren Beispiele stimmen → **Grundlohn**
- Auch die versteckten Tests (Randfälle) stimmen → **Bonus 🛡️ fehlerfrei**
- Höchstens so viele Zeilen wie erwartet → **Bonus ✨ sauber**
- Erneut abgeben geht, bezahlt wird nur, was neu dazukommt.
- Jeder Auftrag bringt einen Programmierbegriff mit (if, for, Listen …). Erst dann gibt es die passenden Waffen.

## Kampf

- Gelände wie bei Tank Wars: Höhenkarte, Krater bei jeder Explosion
- Die Firewall steht fest (sie ist ja eine Mauer). Nur Winkel, Kraft und Waffe werden eingestellt: ↑ ↓ Winkel, ← → Kraft, 1–9/0 Waffe, Leertaste feuern – oder alles mit der Maus im Panel
- Damit sie nie hinter einem Berg festsitzt, wird das Gelände direkt vor ihr beim Start abgeflacht
- Bewegen können sich nur die Viren: Der Wurm kriecht jeden Zug näher
- **Züge wie bei Worms:** Nach jedem Schuss der Firewall ist *ein* Virus dran, reihum. So bleiben Kämpfe gegen viele Viren fair.
- **Wind** erst ab Stärke 2 (die ersten Angriffe sind windstill), angezeigt als Stufe 1–3 mit Richtung; er bleibt mindestens drei eigene Züge gleich und dreht dann höchstens um eine Stufe
- Krater sind begrenzt: unter der Firewall höchstens 6 px, sonst höchstens 45 px tiefer als am Anfang (niemand versinkt in einer Grube)
- Eigene Schüsse fliegen durch die eigene 🧱 Mauer; Spezialwaffen springen nach dem Schuss auf Ping zurück
- Viren zielen per Simulation und machen absichtlich Fehler; je höher die Stärke, desto genauer
- Teams sind allgemein gehalten (`spieler` / `virus`) → **2-Spieler-Modus** am selben Rechner ist später leicht möglich

| Gegner | Besonderheit |
|---|---|
| ✉️ Spam-Bot | schwach, schießt zwei kleine Schüsse, ungenau |
| 🐛 Wurm | kriecht heran, **teilt sich** bei halbem Leben in ein 🪱 Wurmteil |
| 🐴 Trojaner | zielt genau, **tarnt sich** jeden zweiten Zug als 📄 Datei (dann halber Schaden) |
| 📢 Adware | stellt **Pop-up-Fenster** in die Luft, die eigene Schüsse abfangen |
| 🔒 Ransomware | Boss mit **3 Phasen**: ab ⅔ Leben Schild (30) + Spam-Bot, ab ⅓ Panik-Salven (3 Schüsse) |

- **⭐ Sterne** pro Angriff: gewonnen · am Ende noch mindestens die halben Leben · höchstens `zuege` Schüsse. Jeder neue Stern bringt 10 🪙. Sterne schalten Designs bei 🎨 PixelPracht frei.
- **📦 Datenkisten** im Gelände: Ein eigener Treffer öffnet sie (Geld, Munition für irgendeine freigeschaltete Waffe, Reparatur), Treffer der Viren zerstören sie.
- **🌀 EMP**: alle Viren setzen einen Zug aus. **🔑 Entschlüsseler**: knackt Schild und Tarnung, fliegt durch Pop-ups.
- Kopfgeld steigt mit jedem Angriff: 30 + 25 × Nummer des Angriffs (Boss +80).

## 🎯 Trainingsplatz

- **Training**: Zielscheiben (eine schwebt am Ballon), Wind wählbar, eigene Waffen unbegrenzt, alle anderen je ein Probeschuss. Kein Geld, kein Risiko.
- **Kämpfe wiederholen**: Jeder gewonnene Angriff lässt sich nochmal spielen, um fehlende Sterne zu holen. Verlieren kostet nichts, es gibt kein Kopfgeld.

## Einkaufen: Bytezon (Waffen) und eBit (Verbesserungen)

| Waffe (Bytezon) | Wirkung | Braucht |
|---|---|---|
| 🔹 Ping | Standard, unbegrenzt | – |
| 💣 Datenbombe | großer Krater, viel Schaden | – |
| 🔁 Schleifen-Salve | `for i in range(3): feuern()` | for |
| 🔍 if-Zünder | explodiert in der Luft, sobald ein Virus nah ist | if |
| 🧹 Antivirus-Cluster | teilt sich in eine Liste aus 5 Bomben | Listen |
| ⚡ Turbo-Paket | fliegt schnell und flach (halbe Schwerkraft) | – |
| 🪛 Tunnelbohrer | bohrt sich durch Berge, explodiert im Inneren | – |
| 🏀 while-Springer | springt zweimal vom Boden ab, dann Explosion | while |
| 🎯 Lenkrakete | lenkt im Flug auf das nächste Virus zu | if |
| 🌧️ Datenregen | am Einschlag fallen 4 Pakete vom Himmel | Listen |
| 🔑 Entschlüsseler | knackt Schilde und Tarnung, fliegt durch Pop-ups | dict |
| 🌀 EMP-Stoß | **Einweg**: alle Viren setzen einen Zug aus | – |
| ☢️ Format C: | **Einweg**: riesige Explosion | – |

Waffen-Stufe = Schüsse in jedem Kampf. Dazu gibt es **📦 Nachschub**: Extra-Schüsse (40 % vom Grundpreis), die bleiben, bis man sie verschießt. **Einweg-Waffen** haben keine Stufen, jeder Schuss wird einzeln gekauft und ist danach weg.

| Verbesserung (eBit) | Wirkung |
|---|---|
| 💾 Speicher | +25 Leben |
| #️⃣ Prüfsumme | +20 % Schaden |
| 🎯 Zielhilfe | zeigt den Anfang der Flugbahn |
| 🧱 Firewall-Mauer | Erdwall vor der Firewall, fängt flache Schüsse ab |
| 🔐 Verschlüsselung | −15 % Schaden |
| 🩹 Auto-Patch | heilt zu Beginn jedes Zugs (braucht if) |
| 📍 Einschlag-Marker | markiert den letzten eigenen Einschlag mit Winkel und Kraft |
| 🔋 Turbo-Akku | +1 Schuss pro Kampf für jede gekaufte Spezialwaffe |
| 💰 Bug-Bounty-Vertrag | +25 % Kopfgeld |
| 🧯 Notfall-Backup | einmal pro Kampf: nach Systemabsturz mit 30/50 Leben weiter |
| 📦 Sandbox | die ersten 1–2 Treffer prallen ab (braucht for) |
| 📡 Störsender | Viren zielen ungenauer (braucht Listen) |
| 📦 Kistenfinder | +1 Datenkiste pro Kampf |
| 🍀 Glücks-Bit | Kisten enthalten mehr |
| 🔧 Waffen-Tuning | +15 % Radius für Spezialwaffen (braucht dict) |

**🎨 PixelPracht** (Design-Shop, reiner Geld-Abfluss ohne Spielvorteil): Farben, Symbole, Schussspuren, Siegesjubel und Desktop-Hintergründe für 60–400 🪙, manche erst ab einer bestimmten Zahl ⭐ Sterne.

**⚡ Blitzangebote:** Nach jeder Mission und jedem gewonnenen Angriff ist ein zufälliger Artikel 20–40 % günstiger, bis zum nächsten Schritt im Fahrplan. Das Angebot steht in den Shops und in den Meldungen.

## Ideen für später

- 2-Spieler-Modus (abwechselnd an einem Rechner)
- **🔎 Suchfix** (gebaut): Suchmaschine auf dem Desktop mit Forum-Antworten zu typischen Fehlern, ohne Lösungen zu verraten
- **Programmierte Schüsse:** Winkel und Kraft per Python berechnen lassen (`def zielen(abstand, wind): …`) – als eigene Waffe oder Mission
- Mehr Missionen, nach Klassenstufen sortiert (wie die Burgen in automate-the-castle)
- Lehrkraft-Ansicht, eigene Kampagnen

## Technik

Statische Seite, offline, ohne Build. Python läuft über Pyodide (`vendor/pyodide`, kopiert aus automate-the-castle) in einem Web Worker, damit Endlosschleifen nach 3 s abgebrochen werden. Spielstand in `localStorage` (`firewall_save2`).

Starten: `start.bat` (Server auf Port 8020) oder `python serve.py 8020` und http://localhost:8020 öffnen.
