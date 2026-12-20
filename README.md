# Firewall

Ein Lernspiel für den Informatikunterricht, das im Browser läuft (**work in progress**).

Du bist Freelancer und programmierst Aufträge für Kunden in Python. Der Lohn landet auf deinem Konto bei der Sparbyte-Bank, und in den Online-Shops Bytezon und eBit rüstest du deine Firewall auf, denn immer wieder greifen Viren deinen Rechner an. Dann wird der Desktop zum Schlachtfeld: Im Rundenkampf wählst du eine Waffe, stellst Winkel und Kraft ein und feuerst, danach sind die Viren dran. Waffen wie die Schleifen-Salve (`for`), die Lenkrakete (`if`) oder der Datenregen (Listen) gibt es erst, wenn du den passenden Programmierbegriff in einer Mission gelernt hast, dazu immer wieder ⚡ Blitzangebote. Jeder Virus verhält sich anders (der Wurm teilt sich, der Trojaner tarnt sich, die Adware stellt Pop-ups in den Weg, die Ransomware kämpft in drei Phasen), für jeden Angriff gibt es bis zu drei ⭐ Sterne, und auf dem 🎯 Trainingsplatz kann man üben und alte Kämpfe wiederholen. Übriges Geld lässt sich bei 🎨 PixelPracht in neue Designs für die Firewall stecken. Was du gelernt hast, steht danach in deinem 📒 Hefter auf dem Desktop, wo du auch eigene Notizen schreiben kannst.

**Spielen:** https://svo-rene.github.io/firewall/

- läuft ohne Anmeldung und ohne Installation, Python läuft direkt im Browser ([Pyodide](https://pyodide.org))
- der Spielstand bleibt im Browser (localStorage), es werden keine Daten an einen Server gesendet
- Rückmeldungen gern über das Formular auf [informatikinschule.de](https://informatikinschule.de/projekte.html?spiel=Firewall#rueckmeldung)

## Für Lehrkräfte

Die Reihenfolge aus Missionen und Angriffen steht in [`js/kampagne.js`](js/kampagne.js) und lässt sich dort leicht ändern. Die Aufträge stehen in [`js/auftraege.js`](js/auftraege.js), jeweils mit Aufgabe, Eingabe/Rückgabe, Stolperfallen, Tipps in Stufen und den Seiten für den Hefter. Mehr zur Idee: [IDEE.md](IDEE.md).

## Lokal starten

`start.bat` doppelklicken (braucht Python) oder `python serve.py 8020` und http://localhost:8020 öffnen. Als Datei (`file://`) geöffnet darf der Browser Python nicht laden.

## Lizenz

Code: GPL-3.0-or-later · Inhalte: CC BY-SA 4.0 · Details und fremde Bestandteile: [LIZENZEN.md](LIZENZEN.md)
