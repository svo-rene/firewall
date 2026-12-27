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
| wechselgeld, lager | Wörterbücher | Angriff aus dem Botnetz |
| logs, verkauf, spam | (alles zusammen) | Finale: Ransomware |

Der Spielstand merkt sich, **was** erledigt ist, nicht die Schrittnummer. Man kann also auch mitten im Schuljahr umstellen. Wer das Finale schon geschafft hat, bekommt später ergänzte Missionen als Nebenjobs.

- **Mission** (`{ mission: 'id' }`): Hauptauftrag, danach geht es weiter.
- **Angriff** (`{ angriff, gegner, staerke, text }`): Rundenkampf. Wer verliert, rüstet auf und versucht es nochmal. Nach jeder Niederlage sind die Viren 10 % schwächer (höchstens 50 %), und für neu angerichteten Schaden gibt es eine Entschädigung (bis zum halben Kopfgeld).
- **🔥 Schwere Stufe**: freiwillig bei jedem Angriff ab dem zweiten – Viren 40 % härter, doppeltes Kopfgeld. Niederlagen dort zählen nicht mit.
- **🎲 Zufallsaufträge** (`js/zufall.js`): nach dem Finale, und immer wenn keine Nebenjobs mehr offen sind. 15 Vorlagen mit wechselnden Zahlen, jede Person bekommt andere. Der erste neue Auftrag eines Tages zahlt doppelt.
- **🌐 Dauerbetrieb**: nach dem Finale kommen endlos Wellen, jede etwas stärker, jede fünfte mit Boss. Der **Rekord** zählt Wellen ohne Niederlage ab Welle 1, „↺ Neuer Lauf“ fängt wieder vorne an. Schon geschaffte Wellen bringen das halbe Kopfgeld.
- **📜 Bilanz** am Ende: Aufträge, Boni, Kämpfe, gelernte Begriffe und eine **Urkunde** zum Ausdrucken (der Name dafür wird nicht gespeichert).
- **🔍 Code-Reviews** (`js/reviews.js`): Andere Entwickler schicken ihren Code und bezahlen für das Prüfen. Drei Fragen: Was macht der Code wirklich? Was kommt bei diesem Aufruf heraus? Kann das so raus, oder in welcher Zeile steckt der Fehler? Erst bei der dritten Frage steht da, was verlangt war. Jede Frage bringt auf Anhieb ein Viertel des Lohns, im zweiten Versuch nur noch ein Zwanzigstel. Das letzte Viertel gibt es, wenn alle drei sofort stimmen. So lohnt sich Lesen, Raten kaum. Die Antworten sind etwa gleich lang, damit nicht schon die Länge die richtige verrät. 17 Reviews, 6 davon sind fehlerfrei.
- **🎲 Zufalls-Reviews** (`js/reviews-zufall.js`): kommen, sobald alle offenen Reviews geprüft sind und Listen gelernt wurden. 10 Vorlagen mit wechselnden Zahlen, jede richtig oder mit einem von drei typischen Fehlern. Bezahlt wird ab zwei Antworten auf Anhieb.
- **🏗️ Großaufträge** (`js/projekte.js`): ein Programm aus drei Funktionen, ab den Wörterbüchern. Der Code wächst von Teil zu Teil mit, und der letzte Teil muss die ersten beiden Funktionen benutzen. Zurzeit: ein Kassenzettel und die Auswertung eines Turniers.
- **🏅 Abzeichen** (`js/abzeichen.js`): zehn Ziele, zum Beispiel fünf Reviews ohne Fehler oder ein Angriff ohne einen einzigen Treffer. Zu jedem gibt es ein Design, das man nicht kaufen kann.
- **Nebenjobs**: Alle Aufträge, die nicht in der Kampagne stehen. Jederzeit machbar (sobald man das Konzept kann), bringen nur Geld – damit kommt man nach einer Niederlage weiter.

## Aufträge (Code-Editor)

- Alle sichtbaren Beispiele stimmen → **Grundlohn**
- Auch die versteckten Tests (Randfälle) stimmen → **Bonus 🛡️ fehlerfrei**
- Höchstens so viele Zeilen wie erwartet → **Bonus ✨ sauber**
- Verlangt der Auftrag eine bestimmte Schleife (`muss: ['for']`), gibt es erst Lohn, wenn sie auch benutzt wird.
- Mehrere Befehle in einer Zeile (`a = 1; b = 2` oder `if x: return y`) zählen einzeln.
- Erneut abgeben geht, bezahlt wird nur, was neu dazukommt.
- Jeder Auftrag bringt einen Programmierbegriff mit (if, for, Listen, while, Wörterbücher). Erst dann gibt es die passenden Waffen.
- Vor dem ersten Auftrag mit einem neuen Begriff erscheint eine **Erklärkarte** 📘 mit kurzem Beispiel (`js/konzepte.js`), im Editor jederzeit wieder aufrufbar.
- **🐞 Fehlersuche** (`fehlersuche: true`): Der Anfangscode ist fast fertig, enthält aber einen Fehler.
- Vor Aufträgen mit `extra: 'texte'` kommt zusätzlich die Karte „Texte untersuchen“ (`in`, `.lower()`, `.startswith()`).
- **Rückmeldungen**: Fehler stehen in einfachem Deutsch da, darunter klein das Original von Python. Bei falschen Texten ist die Stelle mit dem Unterschied markiert (`js/vergleich.js`). Scheitert ein versteckter Test, gibt es den eigenen Hinweis des Auftrags (`tipp`), ohne die Lösung zu verraten.
- **Hilfe, die mitwächst** (`js/stufen.js`): ab dem 2. Fehlversuch der erkannte Denkfehler mit Zeile (Diagnose in `js/python-worker.js`, z. B. `return` in der Schleife, Startwert in der Schleife, `or` ohne zweiten Vergleich) oder der Plan in Worten, ab dem 4. ein Gerüst mit Lücken zum Aufklappen. Wer dreimal am selben Randfall scheitert, bekommt die Eingabe verraten.
- **👣 Schritt für Schritt** (`js/schritte.js`): zeigt nach jeder Zeile die Werte aller Variablen, wie ein Schreibtischtest. Ruft der Code eigene Hilfsfunktionen auf, springt die Anzeige mit hinein und wieder zurück.
- **Editor** (`js/editor.js`): Zeilennummern, Farben, markierte Fehlerzeile. Der Code wird beim Tippen gespeichert.
- Das Postfach zeigt drei Angebote (neuester Begriff, Fehlersuche, Wiederholung), der Rest ist nach Begriffen eingeklappt.
- Zurzeit 37 Aufträge: 14 Hauptmissionen und 23 Nebenjobs. Dazu 2 Großaufträge mit je drei Teilen.
- Tippfehler zählen nicht als Fehlversuch. Plan und Gerüst kommen erst, wenn das Ergebnis mehrmals falsch war.

## Kampf

- Gelände wie bei Tank Wars: Höhenkarte, Krater bei jeder Explosion
- Die Firewall steht fest (sie ist ja eine Mauer). Nur Winkel, Kraft und Waffe werden eingestellt: ↑ ↓ Winkel, ← → Kraft, 1–8 Waffe, Leertaste feuern – oder alles mit der Maus im Panel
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

**Jeder Virus will anders bekämpft werden** (`GEGNER_TYPEN` in `js/angriff.js`): 💪 heißt 50 % mehr Schaden, 🛡️ heißt halber Schaden. Dazu kommt bei jedem eine Taktik.

| Gegner | Besonderheit | 💪 hilft | 🛡️ prallt ab | Taktik |
|---|---|---|---|---|
| ✉️ Spam-Bot | zwei kleine Schüsse, ungenau | Salve, Cluster | Rakete | hat Zeit, zuerst die anderen |
| 🐛 Wurm | kriecht jeden Zug auf dich zu | Bombe, Hopser | Cluster | ein tiefer Krater hält ihn meistens auf |
| 🪟 Pop-up | schwebt in der Luft | Zünder, Rakete | Bombe, Hopser | durch das Fenster zielen, nicht auf den Boden |
| 🤖 Bot | winzig, kommt in Gruppen | Cluster, Hopser | – | mehrere auf einmal erwischen |
| 🐴 Trojaner | zielt besonders genau | Hopser, Rakete | Salve | zuerst ausschalten oder VPN-Tarnung |
| 🧫 Replikator | verdoppelt sich alle zwei Runden | Cluster, Zünder | Rakete | sofort angreifen, Kopien haben nur das Restleben des Originals (höchstens 5 Kopien pro Kampf, höchstens 6 Viren gleichzeitig) |
| 🥷 Rootkit | vergraben, Treffer machen nur ein Viertel Schaden | Bombe | Zünder, Rakete | erst freilegen: eine Datenbombe oder drei andere Treffer |
| 🛰️ Kontrollserver | schießt nicht, die anderen treffen genauer und 20 % härter | Salve, Rakete | Hopser | fällt er aus, setzen alle eine Runde aus; bleibt er allein übrig, gibt er auf |
| 🔒 Ransomware | Boss, 200 Leben, riesige Explosion | Bombe, Rakete | Salve, Cluster | ein Backup bringt gegen sie 80 statt 50 Leben |

- Ping wirkt gegen alle normal (nur nicht gegen ein vergrabenes Rootkit): Niemand hängt fest, weil eine Waffe fehlt
- Wo es steht: in der Warnung vor dem Angriff, bei jeder Waffe im Laden (nur Viren, die man schon kennt), beim Zielen als Zeichen über jedem Virus und am Schaden nach dem Treffer
- Replikator ab dem Trojaner-Alarm, im Dauerbetrieb ab Welle 3; Rootkit ab Welle 6 und Kontrollserver ab Welle 9 nur im Dauerbetrieb
- Eine Welle bleibt dieselbe, bis sie geschafft ist. So kann man passend einkaufen

## Einkaufen: Bytezon (Waffen) und eBit (Verbesserungen)

| Waffe (Bytezon) | Wirkung | Braucht |
|---|---|---|
| 🔹 Ping | Standard, unbegrenzt | – |
| 💣 Datenbombe | großer Krater, viel Schaden | – |
| 🔁 Schleifen-Salve | `for i in range(3): feuern()`, drei volle Schüsse | for |
| 🔍 if-Zünder | muss nicht genau treffen, explodiert am nächsten Punkt | if |
| 🧹 Antivirus-Cluster | teilt sich in eine Liste aus 5 Bomben | Listen |
| 🦘 while-Hopser | springt 4 Mal auf den nächsten Virus zu, `while energie > 0` | while |
| 🧬 Signatur-Rakete | schlägt mit `viren["Wurm"]` das Ziel nach und lenkt hin | Wörterbücher |
| 🧰 Kombi-Waffe | `def kombi():` ruft zwei eigene Waffen nacheinander in einem Zug auf. Zusammengestellt wird sie im Laden per Auswahl | ein fertiger Großauftrag |

Waffen-Stufe = Schüsse pro Kampf. Die Kombi-Waffe ist das teuerste Ziel (420, dann 798) und zeigt, wozu Funktionen gut sind.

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

**Design** (eBit): Hüte, Flammenfarben und Steine für die Firewall. Nur Aussehen, kein Vorteil. Zehn weitere gibt es nur als Belohnung für Abzeichen.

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

Statische Seite ohne Build. Python läuft über Pyodide (`vendor/pyodide`, kopiert aus automate-the-castle) in einem Web Worker, damit Endlosschleifen nach 3 s abgebrochen werden. Lässt sich Python nicht laden (Netz weg, Schulfilter), sagt das Spiel das und bietet „Nochmal versuchen“ an.

- **Spielstände** (`js/profile.js`) in `localStorage`: Die erste Person hat `firewall_save2`, weitere `firewall_save2_…`. Beim Öffnen fragt das Spiel, wer spielt. Ein Passwort gibt es nicht. Ist derselbe Spielstand in zwei Tabs offen, pausiert der ältere.
- **Zwischenspeicher** (`sw.js`): Python kommt nach dem ersten Mal aus dem Browser, alle übrigen Dateien immer zuerst frisch aus dem Netz. Wird Pyodide ausgetauscht, dort `VENDOR` hochzählen.

Starten: `start.bat` (Server auf Port 8020) oder `python serve.py 8020` und http://localhost:8020 öffnen.
