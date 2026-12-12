// Brücke zum Python-Worker. PY.pruefe(code, funktion, tests) → Promise mit Ergebnis.
// Läuft ein Aufruf länger als 3 s (Endlosschleife), wird der Worker beendet und neu gestartet.
const PY = (() => {
  let worker = null, bereit = false, warten = [], laufend = null, naechsteId = 1;
  const status = (t) => { const el = document.getElementById('pystatus'); if (el) el.textContent = t; };

  function starten() {
    bereit = false;
    status('🐍 Python lädt …');
    worker = new Worker('js/python-worker.js');
    worker.onmessage = (ev) => {
      const m = ev.data;
      if (m.typ === 'bereit') { bereit = true; status('🐍 Python bereit'); warten.splice(0).forEach(f => f()); }
      else if (m.typ === 'ladefehler') status('⚠️ Python konnte nicht laden: ' + m.text);
      else if (m.typ === 'ergebnis' && laufend && laufend.id === m.id) {
        clearTimeout(laufend.timer);
        const r = laufend.resolve; laufend = null; r(m);
      }
    };
  }

  function pruefe(code, funktion, tests) {
    return new Promise((resolve) => {
      const los = () => {
        const id = naechsteId++;
        const timer = setTimeout(() => {
          worker.terminate();
          laufend = null;
          resolve({ fehler: 'Dein Programm läuft länger als 3 Sekunden – vielleicht eine Endlosschleife?', tests: [], ausgabe: '' });
          starten();
        }, 3000);
        laufend = { id, resolve, timer };
        worker.postMessage({ id, code, funktion, tests });
      };
      bereit ? los() : warten.push(los);
    });
  }

  starten();
  return { pruefe };
})();
