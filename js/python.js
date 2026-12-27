// Brücke zum Python-Worker.
//   PY.pruefe(code, funktion, tests) → Promise mit Testergebnissen und Diagnose
//   PY.spur(code, funktion, args)    → Promise mit allen Schritten (👣 Schritt für Schritt)
// Läuft ein Aufruf länger als 3 s (Endlosschleife), wird der Worker beendet und neu gestartet.
// Kann Python nicht geladen werden, kommt { ladefehler: true } zurück, statt ewig zu warten.
const PY = (() => {
  const GEDULD = 30000; // so lange ohne jeden Fortschritt gilt das Laden als gescheitert
  let worker = null, zustand = 'laedt', grund = '', warten = [], laufend = null, naechsteId = 1, wache = null;
  const status = (t, kaputt) => { const el = document.getElementById('pystatus'); if (el) { el.textContent = t; el.classList.toggle('kaputt', !!kaputt); } };

  function starten() {
    zustand = 'laedt';
    status('🐍 Python lädt …');
    if (worker) worker.terminate();
    const w = worker = new Worker('js/python-worker.js');
    wachen();
    w.onmessage = (ev) => {
      if (w !== worker) return;
      const m = ev.data;
      if (m.typ === 'fortschritt') { if (zustand === 'laedt') { status(`🐍 Python lädt … ${m.prozent} %`); wachen(); } }
      else if (m.typ === 'bereit') { clearTimeout(wache); zustand = 'bereit'; status('🐍 Python bereit'); warten.splice(0).forEach(f => f()); if (PY.nachStart) PY.nachStart(); }
      else if (m.typ === 'ladefehler') gescheitert(m.text);
      else if (laufend && laufend.id === m.id) {
        if (m.typ === 'diagnose') { laufend.diagnose = m.diagnose; return; }
        clearTimeout(laufend.timer);
        const l = laufend; laufend = null; l.resolve({ ...m, diagnose: l.diagnose });
      }
    };
    w.onerror = (e) => { if (w === worker && zustand === 'laedt') gescheitert(e.message || 'Datei nicht gefunden'); };
  }
  function wachen() { clearTimeout(wache); wache = setTimeout(() => gescheitert('keine Antwort'), GEDULD); }
  function gescheitert(text) {
    if (zustand !== 'laedt') return;
    clearTimeout(wache); zustand = 'kaputt'; grund = text; worker.terminate();
    status('⚠️ Python fehlt – nochmal', true);
    warten.splice(0).forEach(f => f());
  }
  function nochmal() { if (zustand === 'kaputt') starten(); }

  function fragen(nachricht, beiAbbruch) {
    return new Promise((resolve) => {
      const los = () => {
        if (zustand === 'kaputt') return resolve({ ladefehler: true, grund, tests: [], ausgabe: '' });
        const id = naechsteId++;
        const timer = setTimeout(() => { const d = laufend.diagnose; laufend = null; resolve(beiAbbruch(d)); starten(); }, 3000);
        laufend = { id, resolve, timer };
        worker.postMessage({ id, ...nachricht });
      };
      zustand === 'laedt' ? warten.push(los) : los();
    });
  }
  // Endlosschleife: die Zeile nennen, und wenn möglich auch die Ursache
  function endlos(d) {
    const h = d && d.hinweise.find(x => x.art === 'endlos');
    return { endlos: true, tests: [], ausgabe: '', original: '', diagnose: d, zeile: h ? h.zeile : d && d.while[0] || null,
      fehler: h ? h.text : 'Dein Programm läuft länger als 3 Sekunden. Vermutlich hört eine Schleife nie auf: Wird ihre Bedingung irgendwann falsch?' };
  }

  starten();
  return { nochmal, nachStart: null, get grund() { return grund; },
    pruefe: (code, funktion, tests) => fragen({ code, funktion, tests }, endlos),
    spur: (code, funktion, args) => fragen({ art: 'spur', code, funktion, args }, endlos) };
})();
