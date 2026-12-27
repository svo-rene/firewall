// Code-Editor: Auftrag anzeigen, Testen, Abgeben, Lohn.
let aktAuftrag = null;

// Zeilen zählen wie der Kunde: Leerzeilen und Kommentare zählen nicht.
// „a = 1; b = 2“ sind zwei Zeilen und „if x: return y“ auch, sonst könnte man sich den Kurz-Bonus erschummeln.
function zeilenZahl(code) {
  const nackt = code.replace(/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|#[^\n]*/g, (m, text) => text ? '""' : '');
  let n = 0;
  for (const zeile of nackt.split('\n')) {
    for (const teil of zeile.split(';')) {
      if (!teil.trim()) continue;
      n++;
      if (!/^\s*(def|if|elif|else|for|while)\b/.test(teil)) continue;
      let tiefe = 0; // der Doppelpunkt außerhalb aller Klammern beendet den Kopf
      for (let i = 0; i < teil.length; i++) {
        if ('([{'.includes(teil[i])) tiefe++; else if (')]}'.includes(teil[i])) tiefe--;
        else if (teil[i] === ':' && !tiefe) { if (teil.slice(i + 1).trim()) n++; break; }
      }
    }
  }
  return n;
}
let letzteTests = { auftrag: null, ok: [] }; // welche Beispiele zuletzt gestimmt haben (für 👣)
const MUSS_NAMEN = { for: 'for-Schleife', while: 'while-Schleife', if: 'if-Abfrage' };

// Fehler: erst in einfachem Deutsch, darunter klein, was Python wirklich sagt
function fehlerText(f) { return `${f.zeile ? `<b>Zeile ${f.zeile}:</b> ` : ''}${w(f.fehler)}${f.original ? `<div class="original">Python sagt: ${w(f.original)}</div>` : ''}`; }
function laufKnoepfe(aus) { document.querySelectorAll('.lauf').forEach(b => { b.disabled = aus; }); }
function pythonFehltZeigen(erg) {
  erg.innerHTML = `<div class="fehler"><b>⚠️ Python konnte nicht geladen werden.</b><br>Dein Code ist gespeichert, daran liegt es nicht. Vielleicht ist das Internet weg, oder das Schulnetz sperrt eine Datei.
    <div class="original">Für die Lehrkraft: Freigegeben sein muss ${w(location.host)} mit den Dateitypen .wasm und .zip. (${w(PY.grund)})</div></div><button id="py-nochmal" class="gross">🔄 Nochmal versuchen</button>`;
  document.getElementById('py-nochmal').onclick = () => { PY.nochmal(); erg.innerHTML = '<p class="leise">🐍 Python lädt … Danach kannst du wieder testen.</p>'; };
}
function w(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function pyRepr(v) {
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'string') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(pyRepr).join(', ') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).map(k => pyRepr(k) + ': ' + pyRepr(v[k])).join(', ') + '}';
  return String(v);
}

// Womit ein Auftrag beginnt. Bei Großaufträgen steht der Code der vorigen Teile schon da.
function startCode(a) { return a.projekt ? projektStart(a) : a.start; }
// Bei Großaufträgen zählen nur die Zeilen der Funktion, um die es gerade geht
function zeilenVon(a, code) {
  if (!a.projekt) return zeilenZahl(code);
  const zeilen = code.split('\n'), von = zeilen.findIndex(z => new RegExp(`^def\\s+${a.funktion}\\b`).test(z));
  if (von < 0) return 0;
  let bis = von + 1; while (bis < zeilen.length && !/^\S/.test(zeilen[bis])) bis++;
  return zeilenZahl(zeilen.slice(von, bis).join('\n'));
}

function istHaupt(a) { const k = aktSchritt(); return k && k.mission === a.id; }

function auftragOeffnen(a) {
  codeSichern(); // was beim vorigen Auftrag getippt wurde
  SPUR_ANSICHT = null;
  // Neuer Programmierbegriff? Dann erst kurz erklären.
  const neueKarten = kartenVon(a).filter(k => !S.karten.includes(k));
  const schonOffen = aktAuftrag && aktAuftrag.id === a.id; // nach dem Abgeben: Schreibmarke stehen lassen
  aktAuftrag = a;
  const r = S.auftraege[a.id] || {};
  document.getElementById('a-leer').hidden = true;
  document.getElementById('a-voll').hidden = false;
  document.getElementById('a-art').innerHTML = istHaupt(a) ? '⭐ Hauptmission' : hauptMissionen().includes(a.id) ? '✅ Erledigte Mission' : a.zufall ? `🎲 Zufallsauftrag${a.doppelt ? ' · Auftrag des Tages: doppelter Lohn' : ''}` : a.projekt ? projektLeiste(a) : '💼 Nebenjob';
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
  document.querySelectorAll('#a-art [data-teil]').forEach(b => b.onclick = () => auftragOeffnen(auftragById(b.dataset.teil)));
  editorSetzen(r.code || startCode(a));
  document.getElementById('ergebnis').innerHTML = '';
  fensterOeffnen('w-ide');
  if (!schonOffen) markeSetzen();
  const zeigen = () => neueKarten.length ? karteZeigen(neueKarten.shift(), zeigen) : document.getElementById('editor').focus();
  zeigen();
}

function zeilenAnzeigen() {
  if (!aktAuftrag) return;
  const n = zeilenVon(aktAuftrag, document.getElementById('editor').value);
  const el = document.getElementById('zeilen');
  el.textContent = `${n} / ${aktAuftrag.zeilen} Zeilen`;
  el.title = 'Leerzeilen und Kommentare zählen nicht. Mehrere Befehle in einer Zeile zählen einzeln.';
  el.className = n <= aktAuftrag.zeilen ? 'ok' : 'zuviel';
}

// Stimmt das Ergebnis, aber nicht der bestellte Weg? Dann ein Satz dazu, sonst ''
function wunschOffen(a, d) {
  if (a.muss && !a.muss.some(m => d.benutzt.includes(m))) {
    return `Der Kunde möchte aber ausdrücklich eine <b>${a.muss.map(m => MUSS_NAMEN[m]).join('</b> oder <b>')}</b>. ` +
      (d.kurzform ? 'Das <code>for</code> in der Klammer ist eine Kurzschreibweise. Gemeint ist die ausgeschriebene Schleife: eine eigene Zeile, die mit <code>for</code> anfängt und mit <code>:</code> aufhört.' : 'Schaffst du es auch damit?');
  }
  const ohne = (a.nutzt || []).filter(n => !d.aufrufe.includes(n));
  return ohne.length ? `Der Kunde möchte aber nichts doppelt im Code haben. Rufe deine fertige Funktion <b>${ohne.join('</b> und <b>')}</b> auf, statt alles neu zu schreiben.` : '';
}

async function ausfuehren(abgeben) {
  const a = aktAuftrag; if (!a) return;
  const code = document.getElementById('editor').value;
  const erg = document.getElementById('ergebnis');
  codeMerken();
  erg.innerHTML = '<p class="leise">⏳ Läuft …</p>';
  schritteBeenden(); laufKnoepfe(true);

  const verboten = (a.verboten || []).find(v => code.includes(v));
  const tests = abgeben ? [...a.tests, ...a.versteckt] : a.tests;
  const res = verboten ? { fehler: `Der Kunde hat ${verboten} verboten.`, tests: [] } : await PY.pruefe(code, a.funktion, tests);
  laufKnoepfe(false);
  if (aktAuftrag !== a) return; // inzwischen wurde ein anderer Auftrag geöffnet
  if (res.ladefehler) return pythonFehltZeigen(erg);

  const stand = S.auftraege[a.id], sichtbar = res.tests.slice(0, a.tests.length);
  const beispieleOk = !res.fehler && sichtbar.every(t => t.ok);
  letzteTests = { auftrag: a.id, ok: sichtbar.map(t => t.ok) };
  // Verlangt der Kunde eine bestimmte Anweisung oder deine früheren Funktionen, müssen sie auch da sein
  const fehlt = beispieleOk ? wunschOffen(a, res.diagnose) : '';
  // Tippfehler sind kein falscher Lösungsweg: Sie zählen nicht als Fehlversuch für 🧭 Plan und 🪜 Gerüst
  const gescheitert = sichtbar.filter(t => !t.ok);
  const nurVertippt = (res.fehler && !res.endlos) || (gescheitert.length > 0 && gescheitert.every(t => /^NameError/.test(t.original || '')));
  if (!verboten && !nurVertippt) stand.fehl = beispieleOk ? 0 : (stand.fehl || 0) + 1;
  const randfallOffen = abgeben && beispieleOk && !fehlt && res.tests.some(t => !t.ok);
  if (abgeben && beispieleOk) stand.randfehl = randfallOffen ? (stand.randfehl || 0) + 1 : 0;
  const verraten = randfallOffen && stand.randfehl >= STUFE_RANDFALL ? res.tests.findIndex(t => !t.ok) : -1; // ein versteckter Test wird gezeigt

  speichern();

  let html = '';
  if (res.fehler) html += `<div class="fehler">❌ ${fehlerText(res)}</div>`;
  let letzterFehler = ''; // denselben Fehler nicht bei jedem Beispiel wiederholen
  res.tests.forEach((t, i) => {
    const tt = tests[i], verst = i >= a.tests.length;
    const aufruf = verst ? `🛡️ versteckter Test ${i - a.tests.length + 1}` : `<code>${a.funktion}(${tt.args.map(pyRepr).join(', ')})</code>`;
    let zusatz = '';
    if (!t.ok && verst) zusatz = i === verraten ? ` – der Kunde verrät dir die Eingabe: <code>${w(`${a.funktion}(${tt.args.map(pyRepr).join(', ')})`)}</code>` : ' – stimmt noch nicht';
    else if (!t.ok && t.fehler) { zusatz = letzterFehler === t.fehler ? ' – derselbe Fehler' : `<div>${fehlerText(t)}</div>`; letzterFehler = t.fehler; }
    else if (!t.ok) {
      const v = vergleichen(tt.erwartet, t);
      zusatz = `<div class="soll-ist"><span>erwartet</span>${v.soll}<span>bekommen</span>${v.ist}</div>${v.satz ? `<div class="satz">💡 ${v.satz}</div>` : ''}`;
    }
    html += `<div class="test ${t.ok ? 'gut' : 'schlecht'}">${t.ok ? '✔' : '✘'} ${aufruf}${zusatz}</div>`;
  });
  if (res.ausgabe) html += `<pre class="ausgabe">${w(res.ausgabe)}</pre>`;
  if (fehlt) html = `<div class="hilfestufe">👍 Die Ergebnisse stimmen! ${fehlt}</div>` + html;
  if (!beispieleOk && !verboten && !nurVertippt) html += stufenHtml(a, res, stand.fehl);
  const suchtipp = suchVorschlagFuer(res);
  if (suchtipp) html += `<button class="such-tipp" data-q="${w(suchtipp)}">🔎 Im Netz suchen: „${w(suchtipp)}“</button>`;
  else if (res.tests.some(t => !t.ok) || res.fehler) html += `<button class="such-tipp" data-q="">🔎 Hilfe zu diesem Auftrag suchen</button>`;

  let missionFertig = false, bericht = '', extra = [];
  if (abgeben && !res.fehler) {
    const sichtbarOk = beispieleOk && !fehlt;
    const verstecktOk = sichtbarOk && res.tests.slice(a.tests.length).every(t => t.ok);
    const zuLang = zeilenVon(a, code) > a.zeilen, sauberOk = sichtbarOk && !zuLang;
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
        const pruef = REVIEWS.filter(x => x.konzept === a.konzept && !x.nach).length;
        if (pruef) gelernt += `<br>🔍 ${pruef === 1 ? 'Ein Entwickler bittet' : `${pruef} Entwickler bitten`} dich um ein Code-Review`;
      }
    }
    if (verstecktOk && !r.versteckt) zahlen('versteckt', bonus, '🛡️ Fehlerfrei, auch bei Randfällen', 'Bonus fehlerfrei');
    if (sauberOk && !r.sauber) zahlen('sauber', bonus, '✨ Sauberer, kurzer Code', 'Bonus sauber');
    if (fehlt) z.push('Fast! Bezahlt wird, sobald der Kunde bekommt, was er bestellt hat.');
    else if (!sichtbarOk) z.push('😕 Der Kunde ist nicht zufrieden: Die Beispiele stimmen noch nicht. Kein Lohn.');
    else if (!lohn) z.push('Nichts Neues verdient – dieser Stand wurde schon bezahlt.');
    const verpasst = [];
    if (sichtbarOk && !verstecktOk && !r.versteckt) verpasst.push(`🛡️ <b>${bonus} 🪙</b> verpasst: ${w(randTipp(code, a))}`);
    if (sichtbarOk && zuLang && !r.sauber) verpasst.push(`✨ <b>${bonus} 🪙</b> verpasst: Geht es kürzer? Erwartet sind höchstens ${a.zeilen} Zeilen, du hast ${zeilenVon(a, code)}.`);
    if (lohn) buchen(lohn, a.kunde.replace(/^\S+\s/, ''), `Rechnung ${a.funktion}() – ${posten.join(', ')}`);
    speichern();
    bericht = `<div class="abrechnung">${z.join('<br>')}${lohn ? `<div class="summe">🏦 Überwiesen: +${lohn} 🪙</div>` : ''}</div>` +
      (gelernt ? `<div class="gelernt">${gelernt}</div>` : '') + (verpasst.length ? `<div class="verpasst">${verpasst.join('<br>')}</div>` : '');
    if (verpasst.length) extra = [['✨ Boni nachholen', () => fensterOeffnen('w-ide')]];
    html = bericht + html;
    if (a.zufall && S.auftraege[a.id].basis) html += '<button class="gross" id="zufall-weiter">🎲 Nächster Zufallsauftrag</button>';
    const naechster = a.projekt && S.auftraege[a.id].basis && projektWeiter(a);
    if (naechster) html += `<button class="gross" id="teil-weiter" data-teil="${naechster.id}">🏗️ Weiter mit Teil ${naechster.projekt.nr}</button>`;
    auftragOeffnen(a);
    kampagneZeigen(); postfachZeigen(); abzeichenPruefen();
  }
  erg.innerHTML = html;
  const fz = res.zeile || (res.tests.find(t => t.zeile) || {}).zeile;
  if (fz) fehlerZeileZeigen(fz);
  erg.scrollIntoView({ block: 'nearest' });
  const tw = document.getElementById('teil-weiter'); if (tw) tw.onclick = () => auftragOeffnen(auftragById(tw.dataset.teil));
  const zw = document.getElementById('zufall-weiter'); if (zw) zw.onclick = zufallOeffnen;
  erg.querySelectorAll('.such-tipp').forEach(b => b.onclick = () => sucheOeffnen(b.dataset.q));
  if (missionFertig) weiter('✅ Rechnung bezahlt: ' + a.kunde, bericht, extra);
}
