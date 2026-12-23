// Code-Editor: Auftrag anzeigen, Testen, Abgeben, Lohn.
let aktAuftrag = null;

function zeilenZahl(code) { return code.split('\n').filter(z => z.trim() && !z.trim().startsWith('#')).length; }
function w(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function pyRepr(v) {
  if (v === true) return 'True';
  if (v === false) return 'False';
  if (typeof v === 'string') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(pyRepr).join(', ') + ']';
  if (v && typeof v === 'object') return '{' + Object.entries(v).map(([k, x]) => pyRepr(k) + ': ' + pyRepr(x)).join(', ') + '}';
  return String(v);
}

function istHaupt(a) { const k = aktSchritt(); return k && k.mission === a.id; }

function auftragOeffnen(a) {
  aktAuftrag = a;
  if (!S.auftraege[a.id]) { S.auftraege[a.id] = {}; speichern(); hefterBadge(); } // schaltet die Hefter-Seiten frei
  const r = S.auftraege[a.id] || {};
  document.getElementById('a-leer').hidden = true;
  document.getElementById('a-voll').hidden = false;
  document.getElementById('a-art').innerHTML = istHaupt(a) ? '⭐ Hauptmission' : hauptMissionen().includes(a.id) ? '✅ Erledigte Mission' : '💼 Nebenjob';
  document.getElementById('a-kunde').textContent = a.kunde;
  document.getElementById('a-story').textContent = '„' + a.story + '“';
  document.getElementById('a-aufgabe').innerHTML = a.aufgabe;
  document.getElementById('a-io').innerHTML =
    (a.eingabe ? `<div><span class="io-etikett">📥 Bekommt</span><span>${a.eingabe}</span></div>` : '') +
    (a.rueckgabe ? `<div><span class="io-etikett">📤 Gibt zurück</span><span>${a.rueckgabe}</span></div>` : '');
  document.getElementById('a-achtung').innerHTML = a.achtung && a.achtung.length
    ? '<b>⚠️ Achte auf:</b><ul>' + a.achtung.map(t => `<li>${t}</li>`).join('') + '</ul>' : '';
  document.getElementById('a-beispiele').innerHTML = a.tests.map(t =>
    `<div><code>${a.funktion}(${t.args.map(pyRepr).join(', ')})</code> → <code>${w(pyRepr(t.erwartet))}</code></div>`).join('') +
    `<div class="leise bsp-fuss">Links der Aufruf, rechts das, was <code>return</code> liefern muss. Beim Abgeben kommen noch versteckte Tests (Randfälle) dazu.</div>`;
  tippsZeigen(a);
  const bonus = Math.round(a.lohn * 0.3);
  document.getElementById('a-lohn').innerHTML =
    `<div>✅ Beispiele stimmen: <b>${a.lohn} 🪙</b> ${r.basis ? '✔' : ''}</div>
     <div>🛡️ auch versteckte Tests: <b>+${bonus} 🪙</b> ${r.versteckt ? '✔' : ''}</div>
     <div>✨ höchstens ${a.zeilen} Zeilen: <b>+${bonus} 🪙</b> ${r.sauber ? '✔' : ''}</div>`;
  document.getElementById('a-hefter').onclick = () => hefterOeffnen(hefterSeiteZu(a));
  document.getElementById('dateiname').textContent = a.funktion + '.py';
  document.getElementById('editor').value = r.code || a.start;
  document.getElementById('ergebnis').innerHTML = '';
  zeilenAnzeigen();
  fensterOeffnen('w-ide');
  document.getElementById('editor').focus();
}

// 💡 Tipps in Stufen: jeder Klick zeigt einen weiteren. Wie viele schon offen sind, merkt sich der Spielstand.
function tippsZeigen(a) {
  const box = document.getElementById('a-tipps'), h = a.hinweise || [];
  if (!h.length) { box.innerHTML = ''; return; }
  const r = S.auftraege[a.id] || {}, offen = Math.min(r.tipps || 0, h.length);
  box.innerHTML = h.slice(0, offen).map((t, i) => `<div class="tipp"><b>💡 Tipp ${i + 1}${i === h.length - 1 && h.length > 1 ? ' (fast die Lösung)' : ''}:</b> ${t}</div>`).join('') +
    (offen < h.length ? `<button id="tipp-mehr" class="klein">💡 ${offen ? 'Noch ein Tipp' : 'Tipp anzeigen'} (${offen + 1} von ${h.length})</button>` : '');
  const b = document.getElementById('tipp-mehr');
  if (b) b.onclick = () => { S.auftraege[a.id] = Object.assign(S.auftraege[a.id] || {}, { tipps: offen + 1 }); speichern(); tippsZeigen(a); };
}

// Python-repr (aus dem Worker) grob zurückverwandeln, um Unterschiede zu erklären
function reprArt(r) {
  if (r === 'None') return { art: 'none' };
  if (r === 'True' || r === 'False') return { art: 'bool', wert: r === 'True' };
  if (/^['"]/.test(r)) return { art: 'text', wert: r.slice(1, -1).replace(/\\'/g, "'").replace(/\\\\/g, '\\') };
  if (/^-?\d+(\.\d+)?(e-?\d+)?$/.test(r)) return { art: 'zahl', wert: +r };
  if (r.startsWith('[')) return { art: 'liste' };
  if (r.startsWith('{')) return { art: 'dict' };
  if (r.startsWith('Fehler')) return { art: 'fehler' };
  return { art: 'anderes' };
}
// Code ohne Texte in Anführungszeichen und ohne Kommentare (für die Mustersuche)
function ohneTexte(code) { return code.replace(/#.*$/gm, '').replace(/"[^"\n]*"|'[^'\n]*'/g, '""'); }

// Typische Anfängerfehler direkt im Code erkennen. Liefert einen Hinweis oder ''.
function codeTipp(a, code, res) {
  const c = ohneTexte(code), zeilen = c.split('\n');
  const params = ((code.match(/def\s+\w+\s*\(([^)]*)\)/) || [])[1] || '').split(',').map(p => p.trim()).filter(Boolean);
  const falsch = res.fehler || res.tests.some(t => !t.ok);
  if (!falsch) return '';
  const inQuotes = params.find(p => new RegExp(`["']${p}["']`).test(code));
  if (inQuotes) return `<code>"${w(inQuotes)}"</code> in Anführungszeichen ist ein fester <b>Text</b>, nicht deine Variable. Lass die Anführungszeichen weg: <code>${w(inQuotes)}</code>.`;
  if (/\d,\d+(\s*[^)\d\s]|\s*$)/m.test(c)) return 'Steht da eine Kommazahl mit <b>Komma</b>? In Python schreibt man Kommazahlen mit <b>Punkt</b>: <code>1.19</code> statt <code>1,19</code>.';
  if (/==\s*""\s+or\s+""/.test(c)) return '<code>x == "a" or "e"</code> prüft nicht, ob x gleich "e" ist – <code>"e"</code> allein gilt immer als wahr. Schreib es aus (<code>x == "a" or x == "e"</code>) oder kürzer: <code>x in "ae"</code>.';
  if (/\.(lower|upper|startswith|endswith|strip|split)(?!\s*\()/.test(c)) return 'Bei <code>.lower</code> & Co. fehlen die <b>Klammern</b>: <code>text.lower()</code>.';
  // return in einer Schleife (tiefer eingerückt als das for)
  for (let i = 0; i < zeilen.length; i++) {
    const m = zeilen[i].match(/^(\s*)(for|while)\b/); if (!m) continue;
    const tiefe = m[1].length;
    for (let j = i + 1; j < zeilen.length; j++) {
      if (!zeilen[j].trim()) continue;
      const t = zeilen[j].match(/^\s*/)[0].length;
      if (t <= tiefe) break;
      if (/^\s*return\b/.test(zeilen[j]) && !/return\s+True\b/.test(zeilen[j]))
        return `In <b>Zeile ${j + 1}</b> steht <code>${w(code.split('\n')[j].trim())}</code> in der Schleife. Das beendet die Funktion <b>sofort, schon im ersten Durchlauf</b>. Gehört es nicht <b>nach</b> die Schleife (weniger weit eingerückt)?` +
          (c.split('\n').slice(i, j).some(z => /return\s+True/.test(z)) ? ' Das <code>return True</code> darf in der Schleife bleiben – nur das „nicht gefunden“-Ergebnis kommt ans Ende.' : '');
    }
  }
  const r = c.match(/range\(\s*([^,()]+?)\s*,\s*([^,()]+?)\s*\)/);
  if (r) {
    const [, start, stop] = r;
    if (/^[a-z_]\w*$/i.test(start) && /^-?\d+$/.test(stop) && +stop <= 1) return `<code>range(${start}, ${stop})</code> läuft <b>kein einziges Mal</b>, weil es nur aufwärts zählt. Rückwärts braucht range einen Schritt <code>-1</code>: <code>range(start, stop, -1)</code> – und stop ist nicht mehr dabei.`;
    if (start === '1' && /^[a-z_]\w*$/i.test(stop)) return `<code>range(${start}, ${stop})</code> hört <b>vor</b> ${stop} auf – die letzte Zahl fehlt. Für 1 bis einschließlich ${stop}: <code>range(1, ${stop} + 1)</code>. Brauchst du nur ${stop} Wiederholungen, reicht <code>range(${stop})</code>.`;
  }
  if (/range\(\s*\w+\s*,\s*\w+\s*\)/.test(c) && a.achtung && a.achtung.join(' ').includes('-1')) return 'Rückwärts zählen geht nur mit einem dritten Wert: <code>range(start, stop, -1)</code>.';
  const tipps = (a.achtung || []).join(' ') + (a.hinweise || []).join(' ');
  if (tipps.includes('%') && !c.includes('%') && /\/\s*2/.test(c)) return '<code>/</code> teilt nur. Den <b>Rest</b> beim Teilen bekommst du mit <code>%</code>: <code>7 % 2</code> ist <code>1</code>.';
  if (tipps.includes('isalpha') && !/isalpha|isalnum|replace/.test(c)) return 'Leerzeichen und Satzzeichen müssen raus, bevor du vergleichst. Behalte nur die Buchstaben: <code>z.isalpha()</code> sagt dir, ob ein Zeichen ein Buchstabe ist.';
  if (tipps.includes('startswith') && !c.includes('startswith')) return 'Gezählt werden soll nur, was mit dem Wort <b>anfängt</b> – nicht, was es irgendwo enthält. Dafür gibt es <code>text.startswith("…")</code>.';
  if (tipps.includes('.lower()') && !/\.(lower|upper)\(\)/.test(c)) return 'Denk an <b>Groß- und Kleinschreibung</b>: Mit <code>.lower()</code> wird alles klein, dann musst du nur noch kleine Buchstaben prüfen.';
  return '';
}

// Englische Python-Fehler zusätzlich in Schülersprache erklären
function fehlerTipp(f, code) {
  if (!f) return '';
  if (/invalid syntax|expected ':'/.test(f) && /^\s*(if|elif|while)\b[^\n]*[^=!<>]=[^=]/m.test(code || '')) return 'In einer Bedingung vergleicht man mit <code>==</code> (zwei Gleichheitszeichen). Ein einzelnes <code>=</code> speichert nur einen Wert.';
  if (/referenced before assignment|cannot access local variable|UnboundLocalError|keinen Startwert/.test(f)) return 'Du benutzt eine Variable, bevor sie einen <b>Startwert</b> hat. Leg sie vorher an, z. B. <code>anzahl = 0</code> vor der Schleife.';
  if (/can only concatenate str|unsupported operand type\(s\) for \+: 'int' and 'str'|for \+: 'float' and 'str'/.test(f)) return 'Du willst eine <b>Zahl</b> und einen <b>Text</b> mit <code>+</code> verbinden. Wandle die Zahl erst um: <code>str(zahl)</code>.';
  if (/builtin_function_or_method|method' object/.test(f)) return 'Da fehlen wohl <b>Klammern</b> hinter einer Methode: <code>.lower()</code> statt <code>.lower</code>.';
  if (/round\(\) takes at most 2 arguments/.test(f)) return 'Kommazahlen schreibt man mit <b>Punkt</b>: <code>1.19</code>, nicht <code>1,19</code> (das Komma trennt sonst zwei Werte).';
  if (/expected ':'/.test(f)) return 'Am Ende der Zeile mit <code>def</code>, <code>if</code>, <code>else</code> oder <code>for</code> fehlt der <b>Doppelpunkt</b>.';
  if (/Endlosschleife/.test(f)) return 'Eine Schleife hört bei diesem Fall nicht auf. Wird die Bedingung deiner <code>while</code>-Schleife hier jemals falsch? Fang solche Fälle <b>vor</b> der Schleife mit <code>if</code> ab.';
  if (/has no len\(\)/.test(f)) return 'Hier ist gar kein Text angekommen, sondern z. B. eine Zahl – und davon gibt es keine Länge. Prüfe zuerst mit <code>isinstance(pw, str)</code>, ob es ein Text ist.';
  if (/KeyError/.test(f)) return 'Diesen <b>Schlüssel</b> gibt es im Dictionary nicht. Prüfe vorher mit <code>if schluessel in daten:</code> oder nimm <code>daten.get(schluessel, 0)</code>.';
  if (/is not defined/.test(f)) return 'Python kennt diesen Namen nicht: Tippfehler? Anführungszeichen vergessen? Groß/klein beachten!';
  if (/'<' not supported|'>' not supported/.test(f)) return 'Du vergleichst zwei Dinge, die nicht zusammenpassen (z. B. eine Liste mit einer Zahl). Prüfe, welche Variable du vergleichst.';
  return '';
}

// Erklärt in einem Satz, warum ein sichtbarer Test nicht stimmt
function vergleichTipp(erwartet, bekommen) {
  const b = reprArt(bekommen);
  if (b.art === 'fehler') return '';
  if (b.art === 'none') return 'Deine Funktion gibt nichts zurück (None). Fehlt <code>return</code>? <code>print</code> reicht nicht.';
  if (typeof erwartet === 'boolean') {
    if (b.art === 'text') return 'Du gibst einen Text zurück. Gemeint ist <code>True</code> / <code>False</code> ohne Anführungszeichen.';
    if (b.art === 'bool') return 'Genau andersherum (True statt False oder umgekehrt). Prüfe deine Bedingung – und überlege, was bei genau diesem Beispiel passiert.';
    return 'Erwartet wird <code>True</code> oder <code>False</code>.';
  }
  if (typeof erwartet === 'number') {
    if (b.art === 'text') return 'Du gibst einen Text zurück, erwartet ist eine Zahl. Lass die Anführungszeichen weg.';
    if (b.art === 'bool') return 'Du gibst True/False zurück, erwartet ist eine Zahl.';
    if (b.art === 'liste') return 'Du gibst eine Liste zurück, erwartet ist eine <b>einzelne Zahl</b>. Zähle oder addiere in einer Variable.';
    if (b.art === 'zahl') {
      if (Math.abs(b.wert - erwartet) < 0.05) return 'Fast! Hast du richtig gerundet?';
      return `Deine Zahl ist zu ${b.wert > erwartet ? 'groß' : 'klein'}. Rechne das Beispiel einmal im Kopf oder mit <code>print</code> nach.`;
    }
  }
  if (erwartet && typeof erwartet === 'object' && !Array.isArray(erwartet)) {
    if (b.art === 'liste') return 'Du gibst eine Liste <code>[…]</code> zurück, erwartet ist ein Dictionary <code>{…}</code>.';
    if (b.art !== 'dict') return 'Erwartet wird ein Dictionary (dict) mit geschweiften Klammern <code>{…}</code>.';
    return 'Vergleiche Eintrag für Eintrag: Fehlt ein Wort, ist eine Anzahl falsch oder stimmt die Schreibweise eines Schlüssels nicht?';
  }
  if (typeof erwartet === 'string') {
    if (b.art !== 'text') return 'Erwartet wird ein Text (in Anführungszeichen).';
    const x = b.wert;
    if (x.toLowerCase() === erwartet.toLowerCase()) return 'Fast! Achte auf Groß- und Kleinschreibung.';
    if (x.replace(/\s/g, '') === erwartet.replace(/\s/g, '')) return 'Fast! Es stimmt bis auf die <b>Leerzeichen</b>.';
    if (/\w/.test(erwartet) && x.replace(/[^\wäöüß]/gi, '') === erwartet.replace(/[^\wäöüß]/gi, '')) return 'Fast! Es fehlen oder stören <b>Satzzeichen</b> (Komma, Ausrufezeichen …).';
    if (erwartet.startsWith(x)) return `Der Anfang stimmt, aber es fehlt noch etwas: <code>${w(JSON.stringify(erwartet.slice(x.length)))}</code>.`;
    if (x.startsWith(erwartet)) return `Da ist am Ende zu viel: <code>${w(JSON.stringify(x.slice(erwartet.length)))}</code>.`;
  }
  return '';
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

  const verboten = (a.verboten || []).find(v => ohneTexte(code).includes(v));
  const fehlt = (a.pflicht || []).find(p => !new RegExp('\\b' + p + '\\b').test(ohneTexte(code)));
  const tests = abgeben ? [...a.tests, ...a.versteckt] : a.tests;
  const res = verboten ? { fehler: `Der Kunde hat ${verboten} verboten – er will sehen, dass du es selbst programmierst.`, tests: [] }
    : await PY.pruefe(code, a.funktion, tests);
  if (fehlt && !res.fehler) { res.fehler = `Der Kunde möchte eine ${fehlt}-Schleife in deinem Code sehen.`; res.tests = []; }
  document.querySelectorAll('.lauf').forEach(b => b.disabled = false);

  let html = '';
  if (res.fehler) html += `<div class="fehler">❌ ${w(res.fehler)}</div>`;
  const fehlerAusTests = res.fehler || (res.tests.find(t => !t.ok && t.bekommen.startsWith('Fehler')) || {}).bekommen;
  const ftipp = fehlerTipp(fehlerAusTests, code), ctipp = ftipp ? '' : codeTipp(a, code, res), hauptTipp = ftipp || ctipp;
  if (hauptTipp) html += `<div class="test-tipp gross">💡 ${hauptTipp}</div>`;
  res.tests.forEach((t, i) => {
    const tt = tests[i], verst = i >= a.tests.length;
    const aufruf = verst ? `🛡️ versteckter Test ${i - a.tests.length + 1}` : `<code>${a.funktion}(${tt.args.map(pyRepr).join(', ')})</code>`;
    const tipp = !t.ok && !verst && !hauptTipp ? vergleichTipp(tt.erwartet, t.bekommen) : '';
    html += `<div class="test ${t.ok ? 'gut' : 'schlecht'}">${t.ok ? '✔' : '✘'} ${aufruf}` +
      (verst && tt.was ? ` <span class="leise">(${w(tt.was)})</span>` : '') +
      (t.ok ? '' : verst ? (t.bekommen.startsWith('Fehler') ? ` – ${w(t.bekommen)}` : ' – stimmt nicht. Probiere diesen Fall selbst mit <code>print(…)</code> aus.')
        : ` → erwartet <code>${w(pyRepr(tt.erwartet))}</code>, bekommen <code>${w(t.bekommen)}</code>`) +
      (tipp ? `<div class="test-tipp">💡 ${tipp}</div>` : '') + '</div>';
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
    const r = S.auftraege[a.id], bonus = Math.round(a.lohn * 0.3);
    let lohn = 0; const z = [];
    if (sichtbarOk && !r.basis) {
      r.basis = true; lohn += a.lohn; z.push(`✅ Auftrag erledigt: +${a.lohn} 🪙`);
      if (istHaupt(a)) missionFertig = true;
      if (!S.konzepte.includes(a.konzept) && a.konzept !== 'start') {
        S.konzepte.push(a.konzept);
        const neu = [...WAFFEN, ...UPGRADES].filter(u => u.braucht === a.konzept).map(u => u.icon + ' ' + u.name);
        z.push(`🎓 Neu gelernt: <b>${KONZEPTE[a.konzept]}</b>` + (neu.length ? ` – im Shop freigeschaltet: ${neu.join(', ')}` : ''));
      }
      if (a.lernen && a.lernen.length) z.push(`📒 Dazu in deinem Hefter: ${a.lernen.map(l => '<i>' + l.titel + '</i>').join(', ')} <button class="klein hefter-link">📒 Ansehen</button>`);
    }
    if (verstecktOk && !r.versteckt) { r.versteckt = true; lohn += bonus; z.push(`🛡️ Fehlerfrei, auch bei Randfällen: +${bonus} 🪙`); }
    if (sauberOk && !r.sauber) { r.sauber = true; lohn += bonus; z.push(`✨ Sauberer, kurzer Code: +${bonus} 🪙`); }
    if (!sichtbarOk) z.push('😕 Der Kunde ist nicht zufrieden: Die Beispiele stimmen noch nicht. Kein Lohn.');
    else if (!lohn) z.push('Nichts Neues verdient – dieser Stand wurde schon bezahlt.');
    if (sichtbarOk && !verstecktOk) {
      const welche = a.versteckt.filter((t, i) => !res.tests[a.tests.length + i].ok).map(t => t.was).filter(Boolean);
      z.push('💡 Ein Randfall stimmt noch nicht' + (welche.length ? ': <b>' + welche.map(w).join(', ') + '</b>' : '') + '. Schau unten nach.');
    }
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
  erg.querySelectorAll('.hefter-link').forEach(b => b.onclick = () => hefterOeffnen(hefterSeiteZu(a)));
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
