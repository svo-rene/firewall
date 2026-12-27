// Code-Editor: Auftrag anzeigen, Testen, Abgeben, Lohn.
let aktAuftrag = null;

function zeilenZahl(code) { return code.split('\n').filter(z => z.trim() && !z.trim().startsWith('#')).length; }
function w(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function pyRepr(v) {
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'string') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(pyRepr).join(', ') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).map(k => pyRepr(k) + ': ' + pyRepr(v[k])).join(', ') + '}';
  return String(v);
}

function istHaupt(a) { const k = aktSchritt(); return k && k.mission === a.id; }

function auftragOeffnen(a) {
  // Neuer Programmierbegriff? Dann erst kurz erklären.
  const neuerBegriff = !S.karten.includes(a.konzept);
  aktAuftrag = a;
  const r = S.auftraege[a.id] || {};
  document.getElementById('a-leer').hidden = true;
  document.getElementById('a-voll').hidden = false;
  document.getElementById('a-art').innerHTML = istHaupt(a) ? '⭐ Hauptmission' : hauptMissionen().includes(a.id) ? '✅ Erledigte Mission' : '💼 Nebenjob';
  if (a.fehlersuche) document.getElementById('a-art').innerHTML += ' · 🐞 Fehlersuche';
  const kb = document.getElementById('a-karte');
  kb.textContent = `📘 ${KARTEN[a.konzept].titel} erklärt`; kb.onclick = () => karteZeigen(a.konzept);
  document.getElementById('a-kunde').textContent = a.kunde;
  document.getElementById('a-story').textContent = '„' + a.story + '“';
  document.getElementById('a-aufgabe').innerHTML = a.aufgabe;
  document.getElementById('a-beispiele').innerHTML = a.tests.map(t =>
    `<div><code>${a.funktion}(${t.args.map(pyRepr).join(', ')})</code> → <code>${w(pyRepr(t.erwartet))}</code></div>`).join('');
  const bonus = Math.round(lohnVon(a) / 2);
  document.getElementById('a-lohn').innerHTML =
    `<div>✅ Beispiele stimmen: <b>${lohnVon(a)} 🪙</b> ${r.basis ? '✔' : ''}</div>
     <div>🛡️ auch versteckte Tests: <b>+${bonus} 🪙</b> ${r.versteckt ? '✔' : ''}</div>
     <div>✨ höchstens ${a.zeilen} Zeilen: <b>+${bonus} 🪙</b> ${r.sauber ? '✔' : ''}</div>`;
  document.getElementById('dateiname').textContent = a.funktion + '.py';
  document.getElementById('editor').value = r.code || a.start;
  document.getElementById('ergebnis').innerHTML = '';
  zeilenAnzeigen();
  fensterOeffnen('w-ide');
  if (neuerBegriff) karteZeigen(a.konzept, () => document.getElementById('editor').focus());
  else document.getElementById('editor').focus();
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

  let missionFertig = false, bericht = '', extra = [];
  if (abgeben && !res.fehler) {
    const sichtbarOk = res.tests.slice(0, a.tests.length).every(t => t.ok);
    const verstecktOk = sichtbarOk && res.tests.slice(a.tests.length).every(t => t.ok);
    const zuLang = zeilenZahl(code) > a.zeilen, sauberOk = sichtbarOk && !zuLang;
    const r = S.auftraege[a.id], grund = lohnVon(a), bonus = Math.round(grund / 2);
    const z = [], posten = []; // z = Zeilen der Abrechnung, posten = Buchungstext
    let lohn = 0, gelernt = '';
    const zahlen = (feld, betrag, text, buchung) => { r[feld] = true; lohn += betrag; posten.push(buchung); z.push(`${text}: <b>+${betrag} 🪙</b>`); };
    if (sichtbarOk && !r.basis) {
      missionFertig = istHaupt(a);
      zahlen('basis', grund, '✅ Auftrag erledigt', 'Auftrag');
      if (!S.konzepte.includes(a.konzept) && a.konzept !== 'start') {
        S.konzepte.push(a.konzept);
        const neu = [...WAFFEN, ...UPGRADES].filter(u => u.braucht === a.konzept).map(u => `${u.icon} ${u.name}`);
        gelernt = `🎓 Neu gelernt: <b>${KONZEPTE[a.konzept]}</b>` + (neu.length ? `<br>Jetzt im Laden: <b>${neu.join(', ')}</b>` : '');
        const jobs = AUFTRAEGE.filter(x => x.konzept === a.konzept && !hauptMissionen().includes(x.id)).length;
        if (jobs) gelernt += `<br>💼 ${jobs} neue Nebenjobs im Postfach`;
      }
    }
    if (verstecktOk && !r.versteckt) zahlen('versteckt', bonus, '🛡️ Fehlerfrei, auch bei Randfällen', 'Bonus fehlerfrei');
    if (sauberOk && !r.sauber) zahlen('sauber', bonus, '✨ Sauberer, kurzer Code', 'Bonus sauber');
    if (!sichtbarOk) z.push('😕 Der Kunde ist nicht zufrieden: Die Beispiele stimmen noch nicht. Kein Lohn.');
    else if (!lohn) z.push('Nichts Neues verdient – dieser Stand wurde schon bezahlt.');
    const verpasst = [];
    if (sichtbarOk && !verstecktOk && !r.versteckt) verpasst.push(`🛡️ <b>${bonus} 🪙</b> verpasst: Ein Randfall stimmt nicht – leere Texte, 0, genau die Grenze?`);
    if (sichtbarOk && zuLang && !r.sauber) verpasst.push(`✨ <b>${bonus} 🪙</b> verpasst: Geht es kürzer? Erwartet sind höchstens ${a.zeilen} Zeilen, du hast ${zeilenZahl(code)}.`);
    if (lohn) buchen(lohn, a.kunde.replace(/^\S+\s/, ''), `Rechnung ${a.funktion}() – ${posten.join(', ')}`);
    speichern();
    bericht = `<div class="abrechnung">${z.join('<br>')}${lohn ? `<div class="summe">🏦 Überwiesen: +${lohn} 🪙</div>` : ''}</div>` +
      (gelernt ? `<div class="gelernt">${gelernt}</div>` : '') + (verpasst.length ? `<div class="verpasst">${verpasst.join('<br>')}</div>` : '');
    if (verpasst.length) extra = [['✨ Boni nachholen', () => fensterOeffnen('w-ide')]];
    html = bericht + html;
    auftragOeffnen(a);
    kampagneZeigen(); postfachZeigen();
  }
  erg.innerHTML = html;
  erg.querySelectorAll('.such-tipp').forEach(b => b.onclick = () => sucheOeffnen(b.dataset.q));
  if (missionFertig) weiter('✅ Rechnung bezahlt: ' + a.kunde, bericht, extra);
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
