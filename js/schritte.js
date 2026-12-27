// 👣 Schritt für Schritt: zeigt nach jeder ausgeführten Zeile, welche Werte die Variablen haben (ein Schreibtischtest).
let SPUR_ANSICHT = null; // { lauf, schritte, nr, a, t, code }

async function schritteStarten(beispiel) {
  const a = aktAuftrag; if (!a) return;
  codeMerken();
  const erg = document.getElementById('ergebnis'), code = document.getElementById('editor').value;
  // ohne Wahl: das Beispiel, das beim letzten Testen gescheitert ist
  const nr = beispiel ?? Math.max(0, letzteTests.auftrag === a.id ? letzteTests.ok.indexOf(false) : 0), t = a.tests[nr] || a.tests[0];
  laufKnoepfe(true);
  erg.innerHTML = '<p class="leise">⏳ Läuft …</p>';
  const lauf = await PY.spur(code, a.funktion, t.args);
  laufKnoepfe(false);
  if (aktAuftrag !== a) return;
  if (lauf.ladefehler) return pythonFehltZeigen(erg);
  if (!lauf.schritte || !lauf.schritte.length) { // Tippfehler: Es gibt nichts zu zeigen
    erg.innerHTML = `<div class="fehler">❌ ${fehlerText(lauf)}</div>`;
    if (lauf.zeile) fehlerZeileZeigen(lauf.zeile);
    return;
  }
  // Schritt 0 ist der Aufruf, danach kommt je Schritt eine ausgeführte Zeile
  const schritte = [{ zeile: null, werte: lauf.anfang || {}, ausgabe: '', rahmen: 1 }, ...lauf.schritte];
  SPUR_ANSICHT = { lauf, schritte, nr: 0, a, t, code: code.split('\n') };
  erg.innerHTML = `<div class="spur">
    <div class="spur-kopf"><label>👣 <select id="spur-beispiel" aria-label="Beispiel">${a.tests.map((x, i) => `<option value="${i}" ${i === nr ? 'selected' : ''}>${w(`${a.funktion}(${x.args.map(pyRepr).join(', ')})`)}</option>`).join('')}</select></label>
      <button id="spur-zu" class="klein">✕ Schließen</button></div>
    <div class="spur-knoepfe"><button id="spur-anfang" title="Zum Anfang">⏮</button><button id="spur-zurueck">◀ Zurück</button><button id="spur-weiter" class="gross">Weiter ▶</button><button id="spur-ende" title="Zum Ende">⏭</button><span id="spur-nr" class="leise"></span></div>
    <div id="spur-text" class="spur-text" aria-live="polite"></div>
    <div class="spur-tabelle"><table><thead id="spur-namen"></thead><tbody id="spur-zeilen"></tbody></table></div></div>`;
  const gehe = (n) => { SPUR_ANSICHT.nr = Math.max(0, Math.min(schritte.length - 1, n)); schrittZeigen(); };
  document.getElementById('spur-beispiel').onchange = (e) => schritteStarten(+e.target.value);
  document.getElementById('spur-zu').onclick = () => { schritteBeenden(); erg.innerHTML = ''; };
  document.getElementById('spur-anfang').onclick = () => gehe(0);
  document.getElementById('spur-ende').onclick = () => gehe(schritte.length - 1);
  document.getElementById('spur-zurueck').onclick = () => gehe(SPUR_ANSICHT.nr - 1);
  document.getElementById('spur-weiter').onclick = () => gehe(SPUR_ANSICHT.nr + 1);
  schrittZeigen();
  document.getElementById('spur-weiter').focus({ preventScroll: true });
  erg.scrollIntoView({ block: 'nearest' });
}

// Werte derselben Funktion im letzten Schritt davor. Jeder Aufruf hat seine eigenen Variablen.
function werteVorher(i) {
  const { schritte } = SPUR_ANSICHT, r = schritte[i].rahmen;
  for (let k = i - 1; k >= 0; k--) if ((schritte[k].rahmen || 1) === r) return schritte[k].werte;
  return {};
}
// Was ist in diesem Schritt passiert? (ein Satz)
function schrittSatz(i) {
  const { schritte, lauf, a, t } = SPUR_ANSICHT, s = schritte[i], vor = werteVorher(i), innen = s.rahmen > 1; // innen: in einer Hilfsfunktion
  if (!i) return `Die Funktion wird aufgerufen: <code>${w(`${a.funktion}(${t.args.map(pyRepr).join(', ')})`)}</code>`;
  let text;
  if (s.art === 'aufruf') text = `Sprung in deine Funktion: <code>${w(s.name)}</code>`;
  else if (s.art === 'for') text = s.drin ? `Nächste Runde: <code>${w(s.name)}</code>${s.werte[s.name] !== undefined ? ` ist jetzt <code>${w(s.werte[s.name])}</code>` : ''}` : 'Es ist nichts mehr übrig, die Schleife ist zu Ende.';
  else if (s.art) text = s.drin ? 'Die Bedingung stimmt ✔, es geht eingerückt weiter.' : s.art === 'while' ? 'Die Bedingung stimmt nicht mehr ✘, die Schleife ist zu Ende.' : 'Die Bedingung stimmt nicht ✘, der eingerückte Teil wird übersprungen.';
  else {
    const neu = Object.keys(s.werte).filter(k => s.werte[k] !== vor[k]);
    text = neu.map(k => vor[k] === undefined ? `<code>${w(k)}</code> wird angelegt: <code>${w(s.werte[k])}</code>` : `<code>${w(k)}</code> ändert sich von <code>${w(vor[k])}</code> auf <code>${w(s.werte[k])}</code>`).join('<br>') ||
      (/^\s*return\b/.test(SPUR_ANSICHT.code[s.zeile - 1] || '') ? (innen ? '' : 'return: Die Funktion gibt ihr Ergebnis zurück und ist fertig.') : 'Diese Zeile wird ausgeführt.');
  }
  if (innen && s.rueck !== undefined) text += `${text ? '<br>' : ''}<code>${w(s.in)}</code> ist fertig und gibt <code>${w(s.rueck)}</code> zurück.`;
  if (i === schritte.length - 1) {
    if (lauf.abgebrochen) text += `<div class="spur-ende schlecht">Nach ${lauf.schritte.length} Schritten ist hier Schluss. Hört die Schleife überhaupt irgendwann auf?</div>`;
    else if (lauf.fehler) text += `<div class="spur-ende schlecht">❌ ${fehlerText({ ...lauf, zeile: null })}</div>`;
    else {
      const ok = pyGleich(lauf.ergebnis, t.erwartet);
      text += `<div class="spur-ende ${ok ? 'gut' : 'schlecht'}">Ergebnis: <code>${w(lauf.ergebnis)}</code> ${ok ? '✔' : `· erwartet: <code>${w(pyRepr(t.erwartet))}</code>`}</div>`;
    }
  }
  return text;
}
// Python-Darstellung mit dem erwarteten Wert vergleichen (Anführungszeichen und 3 / 3.0 spielen keine Rolle)
function pyGleich(repr, wert) {
  if (typeof wert === 'number') return !/^(True|False|None)$/.test(repr) && Math.abs(Number(repr) - wert) < 1e-6;
  const glatt = (s) => String(s).replace(/'/g, '"');
  return glatt(repr) === glatt(pyRepr(wert));
}

function schrittZeigen() {
  const { schritte, nr } = SPUR_ANSICHT, s = schritte[nr];
  document.getElementById('spur-nr').textContent = `Schritt ${nr} von ${schritte.length - 1}${s.zeile ? ` · Zeile ${s.zeile}` : ''}`;
  document.getElementById('spur-text').innerHTML = schrittSatz(nr) + (s.ausgabe ? `<pre class="ausgabe">${w(s.ausgabe)}</pre>` : '');
  document.getElementById('spur-zurueck').disabled = document.getElementById('spur-anfang').disabled = !nr;
  document.getElementById('spur-weiter').disabled = document.getElementById('spur-ende').disabled = nr === schritte.length - 1;
  const namen = []; schritte.forEach(x => Object.keys(x.werte).forEach(k => { if (!namen.includes(k)) namen.push(k); }));
  const mehrere = schritte.some(x => x.rahmen > 1); // Hilfsfunktionen: dazuschreiben, wo wir gerade sind
  document.getElementById('spur-namen').innerHTML = `<tr><th>Zeile</th>${namen.map(k => `<th>${w(k)}</th>`).join('')}</tr>`;
  document.getElementById('spur-zeilen').innerHTML = schritte.slice(0, nr + 1).map((x, i) => `<tr class="${i === nr ? 'jetzt' : ''}"><td>${x.zeile ? (mehrere ? `<span class="leise">${w(x.in)}</span> ` : '') + x.zeile : 'Aufruf'}</td>${namen.map(k => {
    const v = x.werte[k], neu = v !== undefined && (!i || v !== werteVorher(i)[k]);
    return `<td class="${neu ? 'neuwert' : ''}">${v === undefined ? '' : w(v)}</td>`;
  }).join('')}</tr>`).join('');
  const tab = document.querySelector('.spur-tabelle'); tab.scrollTop = tab.scrollHeight;
  schrittZeileZeigen(s.zeile);
}
function schritteBeenden() { SPUR_ANSICHT = null; schrittZeileZeigen(null); }
