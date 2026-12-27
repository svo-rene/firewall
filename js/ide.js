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
  codeSichern(); // was beim vorigen Auftrag getippt wurde
  // Neuer Programmierbegriff? Dann erst kurz erklären.
  const neueKarten = kartenVon(a).filter(k => !S.karten.includes(k));
  aktAuftrag = a;
  const r = S.auftraege[a.id] || {};
  document.getElementById('a-leer').hidden = true;
  document.getElementById('a-voll').hidden = false;
  document.getElementById('a-art').innerHTML = istHaupt(a) ? '⭐ Hauptmission' : hauptMissionen().includes(a.id) ? '✅ Erledigte Mission' : a.zufall ? `🎲 Zufallsauftrag${a.doppelt ? ' · Auftrag des Tages: doppelter Lohn' : ''}` : '💼 Nebenjob';
  if (a.fehlersuche) document.getElementById('a-art').innerHTML += ' · 🐞 Fehlersuche';
  document.getElementById('a-karten').innerHTML = kartenVon(a).map(k => `<button class="klein a-karte" data-karte="${k}">📘 ${KARTEN[k].titel} erklärt</button>`).join(' ');
  document.querySelectorAll('.a-karte').forEach(b => b.onclick = () => karteZeigen(b.dataset.karte));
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
  editorSetzen(r.code || a.start);
  document.getElementById('ergebnis').innerHTML = '';
  fensterOeffnen('w-ide');
  const zeigen = () => neueKarten.length ? karteZeigen(neueKarten.shift(), zeigen) : document.getElementById('editor').focus();
  zeigen();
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
  codeMerken();
  erg.innerHTML = '<p class="leise">⏳ Läuft …</p>';
  document.querySelectorAll('.lauf').forEach(b => b.disabled = true);

  const verboten = (a.verboten || []).find(v => code.includes(v));
  const tests = abgeben ? [...a.tests, ...a.versteckt] : a.tests;
  const res = verboten ? { fehler: `Der Kunde hat ${verboten} verboten.`, tests: [] } : await PY.pruefe(code, a.funktion, tests);
  document.querySelectorAll('.lauf').forEach(b => b.disabled = false);

  let html = '';
  // Fehler: erst in einfachem Deutsch, darunter klein, was Python wirklich sagt
  const fehlerText = (f) => `${f.zeile ? `<b>Zeile ${f.zeile}:</b> ` : ''}${w(f.fehler)}${f.original ? `<div class="original">Python sagt: ${w(f.original)}</div>` : ''}`;
  if (res.fehler) html += `<div class="fehler">❌ ${fehlerText(res)}</div>`;
  let letzterFehler = ''; // denselben Fehler nicht bei jedem Beispiel wiederholen
  res.tests.forEach((t, i) => {
    const tt = tests[i], verst = i >= a.tests.length;
    const aufruf = verst ? `🛡️ versteckter Test ${i - a.tests.length + 1}` : `<code>${a.funktion}(${tt.args.map(pyRepr).join(', ')})</code>`;
    let zusatz = '';
    if (!t.ok && verst) zusatz = ' – stimmt noch nicht';
    else if (!t.ok && t.fehler) { zusatz = letzterFehler === t.fehler ? ' – derselbe Fehler' : `<div>${fehlerText(t)}</div>`; letzterFehler = t.fehler; }
    else if (!t.ok) {
      const v = vergleichen(tt.erwartet, t);
      zusatz = `<div class="soll-ist"><span>erwartet</span>${v.soll}<span>bekommen</span>${v.ist}</div>${v.satz ? `<div class="satz">💡 ${v.satz}</div>` : ''}`;
    }
    html += `<div class="test ${t.ok ? 'gut' : 'schlecht'}">${t.ok ? '✔' : '✘'} ${aufruf}${zusatz}</div>`;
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
      if (a.zufall) S.zufallGeschafft++;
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
    if (sichtbarOk && !verstecktOk && !r.versteckt) verpasst.push(`🛡️ <b>${bonus} 🪙</b> verpasst: ${w(randTipp(code, a))}`);
    if (sichtbarOk && zuLang && !r.sauber) verpasst.push(`✨ <b>${bonus} 🪙</b> verpasst: Geht es kürzer? Erwartet sind höchstens ${a.zeilen} Zeilen, du hast ${zeilenZahl(code)}.`);
    if (lohn) buchen(lohn, a.kunde.replace(/^\S+\s/, ''), `Rechnung ${a.funktion}() – ${posten.join(', ')}`);
    speichern();
    bericht = `<div class="abrechnung">${z.join('<br>')}${lohn ? `<div class="summe">🏦 Überwiesen: +${lohn} 🪙</div>` : ''}</div>` +
      (gelernt ? `<div class="gelernt">${gelernt}</div>` : '') + (verpasst.length ? `<div class="verpasst">${verpasst.join('<br>')}</div>` : '');
    if (verpasst.length) extra = [['✨ Boni nachholen', () => fensterOeffnen('w-ide')]];
    html = bericht + html;
    if (a.zufall && S.auftraege[a.id].basis) html += '<button class="gross" id="zufall-weiter">🎲 Nächster Zufallsauftrag</button>';
    auftragOeffnen(a);
    kampagneZeigen(); postfachZeigen();
  }
  erg.innerHTML = html;
  const fz = res.zeile || (res.tests.find(t => t.zeile) || {}).zeile;
  if (fz) fehlerZeileZeigen(fz);
  erg.scrollIntoView({ block: 'nearest' });
  const zw = document.getElementById('zufall-weiter'); if (zw) zw.onclick = zufallOeffnen;
  erg.querySelectorAll('.such-tipp').forEach(b => b.onclick = () => sucheOeffnen(b.dataset.q));
  if (missionFertig) weiter('✅ Rechnung bezahlt: ' + a.kunde, bericht, extra);
}
