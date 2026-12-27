# Firewall

Ein Lernspiel für den Informatikunterricht, das im Browser läuft (**work in progress**).

Du bist Freelancer und programmierst Aufträge für Kunden in Python. Der Lohn landet auf deinem Konto bei der Sparbyte-Bank, und in den Online-Shops Bytezon und eBit rüstest du deine Firewall auf, denn immer wieder greifen Viren deinen Rechner an. Dann wird der Desktop zum Schlachtfeld: Im Rundenkampf wählst du eine Waffe, stellst Winkel und Kraft ein und feuerst, danach sind die Viren dran. Waffen wie die Schleifen-Salve (`for`) oder der if-Zünder gibt es erst, wenn du den passenden Programmierbegriff in einer Mission gelernt hast.

**Spielen:** https://svo-rene.github.io/firewall/

- läuft ohne Anmeldung und ohne Installation, Python läuft direkt im Browser ([Pyodide](https://pyodide.org))
- am besten am Computer oder auf einem Tablet im Querformat
- nach dem ersten vollständigen Laden (rund 14 MB) startet es schnell und geht auch ohne Internet
- mehrere Personen können denselben Computer nutzen, jede mit eigenem Spielstand (👤 in der Taskleiste)
- Spielstände und Namen bleiben im Browser (localStorage), es werden keine Daten an einen Server gesendet
- Rückmeldungen gern über das Formular auf [informatikinschule.de](https://informatikinschule.de/projekte.html?spiel=Firewall#rueckmeldung)

## Für Lehrkräfte

Die Reihenfolge aus Missionen und Angriffen steht in [`js/kampagne.js`](js/kampagne.js) und lässt sich dort leicht ändern. Die Aufträge stehen in [`js/auftraege.js`](js/auftraege.js), die Vorlagen für Zufallsaufträge in [`js/zufall.js`](js/zufall.js), die mehrteiligen Großaufträge in [`js/projekte.js`](js/projekte.js), die Code-Reviews in [`js/reviews.js`](js/reviews.js) und [`js/reviews-zufall.js`](js/reviews-zufall.js), die Abzeichen in [`js/abzeichen.js`](js/abzeichen.js) und die Hilfen nach mehreren Fehlversuchen in [`js/stufen.js`](js/stufen.js). Zu viel oder zu wenig Geld im Spiel? Ganz oben in [`js/spielstand.js`](js/spielstand.js) stehen `LOHN_FAKTOR` und `PREIS_ANSTIEG`. Nach dem Finale zeigt das Spiel eine Bilanz und druckt auf Wunsch eine Urkunde; der eingetippte Name wird nicht gespeichert. Meldet das Spiel „Python fehlt“, sperrt meist der Schulfilter eine Datei: Freigegeben sein müssen `.wasm` und `.zip` von `svo-rene.github.io`. Mehr zur Idee: [IDEE.md](IDEE.md).

## Lokal starten

`start.bat` doppelklicken (braucht Python) oder `python serve.py 8020` und http://localhost:8020 öffnen. Als Datei (`file://`) geöffnet darf der Browser Python nicht laden.

## Lizenz

Code: GPL-3.0-or-later · Inhalte: CC BY-SA 4.0 · Details und fremde Bestandteile: [LIZENZEN.md](LIZENZEN.md)
