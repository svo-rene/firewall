# Firewall – Idee (Stand 2026-12-27)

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
- **Einführung beim ersten Start**: nur drei Schritte. Alles andere erklärt ein kurzer Hinweis, wenn man ein Fenster zum ersten Mal öffnet (`HINWEISE` in `js/tour.js`, über ℹ️ wieder aufrufbar)
- Fenster lassen sich verschieben und schließen, die Taskleiste zeigt offene Fenster und das Geld 🪙
- Oben die **Kampagnen-Leiste**: 📧 Mission, 🦠 Angriff, 🔒 Boss – man sieht immer, was als Nächstes kommt
- Bei einem Angriff wird der Desktop selbst zum Schlachtfeld

## Ablauf: feste Kampagne statt Tag/Nacht

Die Reihenfolge steht in **`js/kampagne.js`** und lässt sich dort leicht ändern, z. B.:

📧 Mission → 🦠 Angriff → 📧 📧 zwei Missionen → 🦠 Angriff → 📧 📧 → 🦠 große Viruswelle → …

| Abschnitt | Neuer Begriff | Angriff danach |
|---|---|---|
| gruss | Funktionen | Erster Kontakt |
| einlass, summe | if, for | Wurmbefall |
| kasse, bug_paket | Listen, Fehlersuche | Große Viruswelle |
| vokale, rabatt | (üben) | Pop-up-Plage |
| maximum, sparschwein | while | Trojaner-Alarm |
| logs, lager | Wörterbücher | Angriff aus dem Botnetz |
| spam | (alles zusammen) | Finale: Ransomware |

Der Spielstand merkt sich, **was** erledigt ist, nicht die Schrittnummer. Man kann also auch mitten im Schuljahr umstellen.

- **Mission** (`{ mission: 'id' }`): Hauptauftrag, danach geht es weiter.
- **Angriff** (`{ angriff, gegner, staerke, text }`): Rundenkampf. Wer verliert, rüstet auf und versucht es nochmal. Nach jeder Niederlage sind die Viren 10 % schwächer (höchstens 50 %), und für neu angerichteten Schaden gibt es eine Entschädigung (bis zum halben Kopfgeld).
- **🔥 Schwere Stufe**: freiwillig bei jedem Angriff ab dem zweiten – Viren 40 % härter, doppeltes Kopfgeld. Niederlagen dort zählen nicht mit.
- **🎲 Zufallsaufträge** (`js/zufall.js`): nach dem Finale, und immer wenn keine Nebenjobs mehr offen sind. 15 Vorlagen mit wechselnden Zahlen, jede Person bekommt andere. Der erste neue Auftrag eines Tages zahlt doppelt.
- **🌐 Dauerbetrieb**: nach dem Finale kommen endlos Wellen, jede etwas stärker, jede fünfte mit Boss.
- **📜 Bilanz** am Ende: Aufträge, Boni, Kämpfe, gelernte Begriffe und eine **Urkunde** zum Ausdrucken (der Name dafür wird nicht gespeichert).
- **Nebenjobs**: Alle Aufträge, die nicht in der Kampagne stehen. Jederzeit machbar (sobald man das Konzept kann), bringen nur Geld – damit kommt man nach einer Niederlage weiter.

## Aufträge (Code-Editor)

- Alle sichtbaren Beispiele stimmen → **Grundlohn**
- Auch die versteckten Tests (Randfälle) stimmen → **Bonus 🛡️ fehlerfrei**
- Höchstens so viele Zeilen wie erwartet → **Bonus ✨ sauber**
- Erneut abgeben geht, bezahlt wird nur, was neu dazukommt.
- Jeder Auftrag bringt einen Programmierbegriff mit (if, for, Listen, while, Wörterbücher). Erst dann gibt es die passenden Waffen.
- Vor dem ersten Auftrag mit einem neuen Begriff erscheint eine **Erklärkarte** 📘 mit kurzem Beispiel (`js/konzepte.js`), im Editor jederzeit wieder aufrufbar.
- **🐞 Fehlersuche** (`fehlersuche: true`): Der Anfangscode ist fast fertig, enthält aber einen Fehler.
- Vor Aufträgen mit `extra: 'texte'` kommt zusätzlich die Karte „Texte untersuchen“ (`in`, `.lower()`, `.startswith()`).
- **Rückmeldungen**: Fehler stehen in einfachem Deutsch da, darunter klein das Original von Python. Bei falschen Texten ist die Stelle mit dem Unterschied markiert (`js/vergleich.js`). Scheitert ein versteckter Test, gibt es den eigenen Hinweis des Auftrags (`tipp`), ohne die Lösung zu verraten.
- **Editor** (`js/editor.js`): Zeilennummern, Farben, markierte Fehlerzeile. Der Code wird beim Tippen gespeichert.
- Das Postfach zeigt drei Angebote (neuester Begriff, Fehlersuche, Wiederholung), der Rest ist nach Begriffen eingeklappt.
- Zurzeit 35 Aufträge: 12 Hauptmissionen und 23 Nebenjobs.

## Kampf

- Gelände wie bei Tank Wars: Höhenkarte, Krater bei jeder Explosion
- Die Firewall steht fest (sie ist ja eine Mauer). Nur Winkel, Kraft und Waffe werden eingestellt: ↑ ↓ Winkel, ← → Kraft, 1–7 Waffe, Leertaste feuern – oder alles mit der Maus im Panel
- Damit sie nie hinter einem Berg festsitzt, wird das Gelände direkt vor ihr beim Start abgeflacht
- Bewegen können sich nur die Viren: Der Wurm kriecht jeden Zug näher
- Alle Viren schießen gleichzeitig. ⏩ (oder Leertaste halten) spult vor
- Der **letzte eigene Schuss** bleibt als blasse Spur mit Winkel und Kraft stehen, zum Nachbessern
- Im ersten Kampf ist die **Zielhilfe** geliehen (`zielhilfe: 3` in der Kampagne)
- Auf dem Tablet gibt es − und + neben den Reglern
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
| 🪟 Pop-up | schwebt in der Luft, Krater stören es nicht |
| 🤖 Bot | winzig, kommt in Gruppen |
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
| 🦘 while-Hopser | explodiert und springt weiter, `while energie > 0` | while |
| 🧬 Signatur-Rakete | schlägt mit `viren["Wurm"]` das Ziel nach und lenkt hin | Wörterbücher |

Waffen-Stufe = Schüsse pro Kampf.

| Vorrat (Bytezon, wird verbraucht) | Wirkung |
|---|---|
| 💽 Backup | +50 Leben |
| 🕶️ VPN-Tarnung | Viren zielen eine Runde weit daneben |
| ⏸️ sleep(1) | Viren setzen eine Runde aus |

| Verbesserung (eBit) | Wirkung |
|---|---|
| 💾 Speicher | +25 Leben |
| #️⃣ Prüfsumme | +20 % Schaden |
| 🎯 Zielhilfe | zeigt den Anfang der Flugbahn |
| 🧱 Firewall-Mauer | Mauer vor der Firewall, fängt flache Schüsse ab, bis sie zerschossen ist |
| 🔐 Verschlüsselung | −15 % Schaden |
| 🩹 Auto-Patch | +4 Leben zu Beginn jedes Zugs (braucht if) |

**Design** (eBit): Hüte, Flammenfarben und Steine für die Firewall. Nur Aussehen, kein Vorteil.

### Wirtschaft: warum Geldausgeben spannend bleibt

Nie ist alles auf einmal bezahlbar, man muss sich entscheiden:
1. Jeder neue Begriff bringt neue Ware (Schild NEU).
2. Jede Stufe kostet fast doppelt so viel wie die vorige: breit einkaufen oder eine Sache ausbauen?
3. Vorrat wird verbraucht und muss nachgekauft werden.
4. Design ist ein Sparziel ohne Vorteil, für alle, die schon viel haben.
5. Schwere Stufe und Dauerbetrieb geben guter Ausrüstung einen Sinn.

Stellschrauben ganz oben in `js/spielstand.js`: `LOHN_FAKTOR` und `PREIS_ANSTIEG`. Wie hart ein Angriff ist, steht als `haerte` in `js/kampagne.js`.

## Ideen für später

- 2-Spieler-Modus (abwechselnd an einem Rechner)
- **🔎 Suchfix** (gebaut): Suchmaschine auf dem Desktop mit Forum-Antworten zu typischen Fehlern, ohne Lösungen zu verraten
- Programmierte Schüsse (`def zielen(abstand, wind): …`) sind bewusst **nicht** eingebaut: Der Kampf ist die Pause vom Programmieren. Höchstens später als freiwilliger Nebenjob
- Mehr Missionen, nach Klassenstufen sortiert (wie die Burgen in automate-the-castle)
- Lehrkraft-Ansicht, eigene Kampagnen

## Technik

Statische Seite, offline, ohne Build. Python läuft über Pyodide (`vendor/pyodide`, kopiert aus automate-the-castle) in einem Web Worker, damit Endlosschleifen nach 3 s abgebrochen werden. Spielstand in `localStorage` (`firewall_save2`).

Starten: `start.bat` (Server auf Port 8020) oder `python serve.py 8020` und http://localhost:8020 öffnen.
