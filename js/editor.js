// Editor-Feld: Zeilennummern, Farben, markierte Fehlerzeile, Einrücken – und nichts Getipptes geht verloren.
// Aufbau: Unter dem durchsichtigen Textfeld (#editor) liegt derselbe Text farbig (#editor-farben).
const PY_WOERTER = new Set(['def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'break', 'continue', 'pass', 'import', 'from', 'is', 'lambda', 'try', 'except']);
const PY_WERTE = new Set(['True', 'False', 'None']);
const PY_EINGEBAUT = new Set(['print', 'len', 'range', 'round', 'str', 'int', 'float', 'sum', 'min', 'max', 'list', 'dict', 'abs', 'sorted']);
let schrittZeile = null; // Zeile, die 👣 Schritt für Schritt gerade zeigt
let fehlerZeile = null, merkTimer = null;

function pyFarben(code) {
  const teile = /(#[^\n]*)|("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_À-ÿ][\wÀ-ÿ]*)/g;
  let html = '', ende = 0, m, vorher = '';
  while ((m = teile.exec(code))) {
    html += w(code.slice(ende, m.index)); ende = teile.lastIndex;
    const art = m[1] ? 'kommentar' : m[2] ? 'text' : m[3] ? 'zahl' : PY_WOERTER.has(m[4]) ? 'wort' : PY_WERTE.has(m[4]) ? 'zahl' : vorher === 'def' ? 'name' : PY_EINGEBAUT.has(m[4]) ? 'eingebaut' : '';
    html += art ? `<span class="py-${art}">${w(m[0])}</span>` : w(m[0]);
    vorher = m[4] || '';
  }
  return html + w(code.slice(ende));
}

function editorMalen() {
  const ed = document.getElementById('editor'), n = ed.value.split('\n').length;
  document.getElementById('editor-farben').innerHTML = pyFarben(ed.value) + '\n';
  document.getElementById('editor-nummern').innerHTML = Array.from({ length: n }, (_, i) => `<div class="${i + 1 === fehlerZeile ? 'fehlerzeile' : i + 1 === schrittZeile ? 'schrittzeile' : ''}">${i + 1}</div>`).join('');
  zeilenAnzeigen(); editorRollen();
}
function editorRollen() {
  const ed = document.getElementById('editor');
  document.getElementById('editor-farben').style.transform = `translate(${-ed.scrollLeft}px, ${-ed.scrollTop}px)`;
  document.getElementById('editor-nummern').style.transform = `translateY(${-ed.scrollTop}px)`;
  const band = document.getElementById('editor-band');
  band.hidden = !schrittZeile;
  if (schrittZeile) band.style.transform = `translateY(${10 + 22 * (schrittZeile - 1) - ed.scrollTop}px)`;
}
function schrittZeileZeigen(nr) {
  schrittZeile = nr || null; if (nr) fehlerZeile = null;
  const ed = document.getElementById('editor'), y = 22 * ((nr || 1) - 1);
  if (nr && (y < ed.scrollTop || y > ed.scrollTop + ed.clientHeight - 44)) ed.scrollTop = Math.max(0, y - ed.clientHeight / 2);
  editorMalen();
}
// Schreibmarke dorthin, wo es weitergeht: in die leere Zeile des Anfangscodes, sonst ans Ende
function markeSetzen() {
  const ed = document.getElementById('editor'), v = ed.value, leer = [...v.matchAll(/^[ ]+$/gm)].pop();
  const p = leer ? leer.index + leer[0].length : v.trimEnd().length;
  ed.setSelectionRange(p, p); ed.scrollLeft = 0;
  // langer Code (Großaufträge): so weit rollen, dass die Schreibmarke zu sehen ist
  const hoehe = parseFloat(getComputedStyle(ed).lineHeight) || 22;
  ed.scrollTop = Math.max(0, v.slice(0, p).split('\n').length * hoehe - ed.clientHeight * 0.7);
}
function editorSetzen(code) { fehlerZeile = schrittZeile = null; document.getElementById('editor').value = code; editorMalen(); }
function fehlerZeileZeigen(nr) { fehlerZeile = nr || null; editorMalen(); }

// Code sofort merken, nicht erst beim Testen. Beim Tippen kurz warten, beim Wechseln und Verlassen gleich.
function codeMerken() {
  clearTimeout(merkTimer); merkTimer = null;
  if (!aktAuftrag) return;
  const r = S.auftraege[aktAuftrag.id] = S.auftraege[aktAuftrag.id] || {}, code = document.getElementById('editor').value;
  if (r.code !== code) { r.code = code; speichern(); }
}
function codeSichern() { if (merkTimer) codeMerken(); } // nur, wenn seit dem letzten Merken getippt wurde

// Text so einfügen, dass Strg+Z danach noch funktioniert
function einsetzen(ed, text) {
  if (!document.execCommand(text ? 'insertText' : 'delete', false, text)) { ed.setRangeText(text, ed.selectionStart, ed.selectionEnd, 'end'); ed.dispatchEvent(new Event('input')); }
}

// Tab = 4 Leerzeichen (bei markierten Zeilen: alle einrücken, mit Umschalt zurück), Enter behält die Einrückung (nach „:“ eine Stufe mehr).
function editorEinrichten() {
  const ed = document.getElementById('editor');
  ed.addEventListener('input', () => {
    fehlerZeile = null;
    if (SPUR_ANSICHT) { schritteBeenden(); document.getElementById('ergebnis').innerHTML = ''; } // passt nicht mehr zum Code
    editorMalen(); clearTimeout(merkTimer); merkTimer = setTimeout(codeMerken, 400); });
  ed.addEventListener('scroll', editorRollen);
  addEventListener('pagehide', codeSichern);
  document.addEventListener('visibilitychange', () => { if (document.hidden) codeSichern(); });
  ed.addEventListener('keydown', (e) => {
    const s = ed.selectionStart, bis = ed.selectionEnd, v = ed.value, anfang = v.lastIndexOf('\n', s - 1) + 1;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); ausfuehren(false); return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      if (!e.shiftKey && !v.slice(s, bis).includes('\n')) return einsetzen(ed, '    ');
      let ende = v.indexOf('\n', bis); if (ende < 0) ende = v.length;
      const alt = v.slice(anfang, ende), neu = alt.split('\n').map(z => e.shiftKey ? z.replace(/^ {1,4}/, '') : z.trim() ? '    ' + z : z).join('\n');
      if (neu === alt) return;
      ed.setSelectionRange(anfang, ende); einsetzen(ed, neu);
      if (s === bis) { const p = Math.max(anfang, s - (alt.length - neu.length)); ed.setSelectionRange(p, p); } else ed.setSelectionRange(anfang, anfang + neu.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const zeile = v.slice(anfang, s);
      einsetzen(ed, '\n' + zeile.match(/^ */)[0] + (zeile.trimEnd().endsWith(':') ? '    ' : ''));
    } else if (e.key === 'Backspace' && s === bis) {
      const zeile = v.slice(anfang, s);
      if (zeile.length >= 4 && /^ +$/.test(zeile)) { e.preventDefault(); ed.setSelectionRange(s - 4, s); einsetzen(ed, ''); }
    }
  });
}
