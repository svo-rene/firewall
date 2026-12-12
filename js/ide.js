// Code-Editor: Auftrag anzeigen, Testen, Abgeben, Lohn.
let aktAuftrag = null;

function zeilenZahl(code) { return code.split('\n').filter(z => z.trim() && !z.trim().startsWith('#')).length; }
function w(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function pyRepr(v) {
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'string') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(pyRepr).join(', ') + ']';
  return String(v);
}

function istHaupt(a) { const k = aktSchritt(); return k && k.mission === a.id; }

function auftragOeffnen(a) {
  aktAuftrag = a;
  const r = S.auftraege[a.id] || {};
  document.getElementById('a-leer').hidden = true;
  document.getElementById('a-voll').hidden = false;
  document.getElementById('a-art').innerHTML = istHaupt(a) ? '⭐ Hauptmission' : hauptMissionen().includes(a.id) ? '✅ Erledigte Mission' : '💼 Nebenjob';
  document.getElementById('a-kunde').textContent = a.kunde;
  document.getElementById('a-story').textContent = '„' + a.story + '“';
  document.getElementById('a-aufgabe').innerHTML = a.aufgabe;
  document.getElementById('a-beispiele').innerHTML = a.tests.map(t =>
    `<div><code>${a.funktion}(${t.args.map(pyRepr).join(', ')})</code> → <code>${w(pyRepr(t.erwartet))}</code></div>`).join('');
  const bonus = Math.round(a.lohn / 2);
  document.getElementById('a-lohn').innerHTML =
    `<div>✅ Beispiele stimmen: <b>${a.lohn} 🪙</b> ${r.basis ? '✔' : ''}</div>
     <div>🛡️ auch versteckte Tests: <b>+${bonus} 🪙</b> ${r.versteckt ? '✔' : ''}</div>
     <div>✨ höchstens ${a.zeilen} Zeilen: <b>+${bonus} 🪙</b> ${r.sauber ? '✔' : ''}</div>`;
  document.getElementById('dateiname').textContent = a.funktion + '.py';
  document.getElementById('editor').value = r.code || a.start;
  document.getElementById('ergebnis').innerHTML = '';
  zeilenAnzeigen();
  fensterOeffnen('w-ide');
  document.getElementById('editor').focus();
}

function zeilenAnzeigen() {
  if (!aktAuftrag) return;
  const n = zeilenZahl(document.getElementById('editor').value);
  const el = document.getElementById('zeilen');
  el.textContent = `${n} / ${aktAuftrag.zeilen} Zeilen`;
  el.className = n <= aktAuftrag.zeilen ? 'ok' : 'zuviel';
}

async function ausfuehren(abgeben) {
  const a = aktAuftrag; if (!a) return;
  const code = document.getElementById('editor').value;
  const erg = document.getElementById('ergebnis');
  S.auftraege[a.id] = Object.assign(S.auftraege[a.id] || {}, { code }); speichern();
  erg.innerHTML = '<p class="leise">⏳ Läuft …</p>';
  document.querySelectorAll('.lauf').forEach(b => b.disabled = true);

  const verboten = (a.verboten || []).find(v => code.includes(v));
  const tests = abgeben ? [...a.tests, ...a.versteckt] : a.tests;
  const res = verboten ? { fehler: `Der Kunde hat ${verboten} verboten.`, tests: [] } : await PY.pruefe(code, a.funktion, tests);
  document.querySelectorAll('.lauf').forEach(b => b.disabled = false);

  let html = '';
  if (res.fehler) html += `<div class="fehler">❌ ${w(res.fehler)}</div>`;
  res.tests.forEach((t, i) => {
    const tt = tests[i], verst = i >= a.tests.length;
    const aufruf = verst ? `🛡️ versteckter Test ${i - a.tests.length + 1}` : `<code>${a.funktion}(${tt.args.map(pyRepr).join(', ')})</code>`;
    html += `<div class="test ${t.ok ? 'gut' : 'schlecht'}">${t.ok ? '✔' : '✘'} ${aufruf}` +
      (t.ok ? '' : verst ? ' – ein Randfall stimmt nicht' : ` → erwartet <code>${w(pyRepr(tt.erwartet))}</code>, bekommen <code>${w(t.bekommen)}</code>`) + '</div>';
  });
  if (res.ausgabe) html += `<pre class="ausgabe">${w(res.ausgabe)}</pre>`;
  const suchtipp = suchVorschlagFuer(res);
  if (suchtipp) html += `<button class="such-tipp" data-q="${w(suchtipp)}">🔎 Im Netz suchen: „${w(suchtipp)}“</button>`;
  else if (res.tests.some(t => !t.ok) || res.fehler) html += `<button class="such-tipp" data-q="">🔎 Hilfe zu diesem Auftrag suchen</button>`;

  let missionFertig = false;
  if (abgeben && !res.fehler) {
    const sichtbarOk = res.tests.slice(0, a.tests.length).every(t => t.ok);
    const verstecktOk = sichtbarOk && res.tests.slice(a.tests.length).every(t => t.ok);
    const sauberOk = sichtbarOk && zeilenZahl(code) <= a.zeilen;
    const r = S.auftraege[a.id], bonus = Math.round(a.lohn / 2);
    let lohn = 0; const z = [];
    if (sichtbarOk && !r.basis) {
      r.basis = true; lohn += a.lohn; z.push(`✅ Auftrag erledigt: +${a.lohn} 🪙`);
      if (istHaupt(a)) missionFertig = true;
      if (!S.konzepte.includes(a.konzept) && a.konzept !== 'start') {
        S.konzepte.push(a.konzept);
        const neu = [...WAFFEN, ...UPGRADES].filter(u => u.braucht === a.konzept).map(u => u.icon + ' ' + u.name);
        z.push(`🎓 Neu gelernt: <b>${KONZEPTE[a.konzept]}</b>` + (neu.length ? ` – freigeschaltet: ${neu.join(', ')}` : ''));
      }
    }
    if (verstecktOk && !r.versteckt) { r.versteckt = true; lohn += bonus; z.push(`🛡️ Fehlerfrei, auch bei Randfällen: +${bonus} 🪙`); }
    if (sauberOk && !r.sauber) { r.sauber = true; lohn += bonus; z.push(`✨ Sauberer, kurzer Code: +${bonus} 🪙`); }
    if (!sichtbarOk) z.push('😕 Der Kunde ist nicht zufrieden: Die Beispiele stimmen noch nicht. Kein Lohn.');
    else if (!lohn) z.push('Nichts Neues verdient – dieser Stand wurde schon bezahlt.');
    if (sichtbarOk && !verstecktOk) z.push('💡 Denk an Randfälle – leere Texte, 0, genau die Grenze …');
    if (sichtbarOk && zeilenZahl(code) > a.zeilen) z.push(`💡 Geht es kürzer? Der Kunde erwartet höchstens ${a.zeilen} Zeilen.`);
    const teile = [r.basis && z[0].startsWith("✅") ? "Auftrag" : null, verstecktOk && z.some(t => t.startsWith("🛡️")) ? "Bonus fehlerfrei" : null, z.some(t => t.startsWith("✨")) ? "Bonus sauber" : null].filter(Boolean);
    if (lohn) { buchen(lohn, a.kunde.replace(/^\S+\s/, ""), `Rechnung ${a.funktion}() – ${teile.join(", ")}`); z.push(`🏦 Überwiesen auf dein Sparbyte-Konto.`); }
    speichern();
    html = `<div class="abrechnung">${z.join('<br>')}</div>` + html;
    auftragOeffnen(a);
    kampagneZeigen(); postfachZeigen();
  }
  erg.innerHTML = html;
  erg.querySelectorAll('.such-tipp').forEach(b => b.onclick = () => sucheOeffnen(b.dataset.q));
  if (missionFertig) weiter();
}

// Editor: Tab = 4 Leerzeichen, Enter behält die Einrückung (nach „:“ eine Stufe mehr).
function editorEinrichten() {
  const ed = document.getElementById('editor');
  ed.addEventListener('input', zeilenAnzeigen);
  ed.addEventListener('keydown', (e) => {
    const s = ed.selectionStart, v = ed.value;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); ausfuehren(false); return; }
    if (e.key === 'Tab') { e.preventDefault(); ed.setRangeText('    ', s, ed.selectionEnd, 'end'); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      const zeile = v.slice(v.lastIndexOf('\n', s - 1) + 1, s);
      let einr = zeile.match(/^ */)[0];
      if (zeile.trimEnd().endsWith(':')) einr += '    ';
      ed.setRangeText('\n' + einr, s, ed.selectionEnd, 'end');
    } else if (e.key === 'Backspace' && s === ed.selectionEnd) {
      const zeile = v.slice(v.lastIndexOf('\n', s - 1) + 1, s);
      if (zeile.length >= 4 && /^ +$/.test(zeile)) { e.preventDefault(); ed.setRangeText('', s - 4, s, 'end'); }
      else return;
    } else return;
    zeilenAnzeigen();
  });
}
