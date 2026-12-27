// Einkaufen und Konto: 🛒 Bytezon (Waffen), 🏷️ eBit (Verbesserungen, gebraucht), 🏦 Sparbyte (Banking-App).
// Alle Namen und Logos sind erfunden.

function kaufen(u, preis, laden) {
  if (S.credits < preis) return;
  buchen(-preis, laden, `Bestellung: ${u.name} (Stufe ${lv(u.id) + 1})`);
  S.gekauft[u.id] = lv(u.id) + 1;
  nachKauf();
}
function nachKauf() { TON.kasse(); speichern(); shopsZeigen(); taskleisteZeigen(); }

// NEU-Schild: gilt für den aktuellen Besuch, danach ist die Ware bekannt
const neuHeute = new Set();
function neuMerken(ware) { neueWare(ware).forEach(u => { neuHeute.add(u.id); S.gesehen.push(u.id); }); speichern(); }
function neuSchild(u) { return neuHeute.has(u.id) ? ' <span class="neu">NEU</span>' : ''; }

function sterneHtml(n) { const v = Math.round(n); return '★'.repeat(v) + '☆'.repeat(5 - v) + ` <span class="leise">${String(n).replace('.', ',')}</span>`; }

// Gegen welche Viren ist die Waffe gut? Nur Viren, die man schon kennt – der Rest bleibt eine Überraschung.
function wirktGegen(u) {
  const kennt = bekannteViren(), kommt = naechsteViren(), art = (feld) => kennt.filter(t => GEGNER_TYPEN[t][feld].includes(u.id));
  const zeile = (l, icon, wort) => l.length ? `<span>${icon} ${wort} ${l.map(t => `${GEGNER_TYPEN[t].icon} ${GEGNER_TYPEN[t].name}`).join(', ')}</span>` : '';
  const jetzt = art('hilft').filter(t => kommt.includes(t));
  return (art('hilft').length || art('prallt').length ? `<div class="p-wirkt">${zeile(art('hilft'), '💪', 'stark gegen')} ${zeile(art('prallt'), '🛡️', 'schwach gegen')}</div>` : '') +
    (jetzt.length ? `<div class="p-jetzt">⚠️ Hilft beim nächsten Angriff gegen ${jetzt.map(t => GEGNER_TYPEN[t].name).join(' und ')}</div>` : '');
}
// 🧰 Kombi-Waffe: zwei Waffen auswählen, der Code dazu schreibt sich von selbst
function kombiBauen() {
  const teile = kombiTeile(), da = kombiAuswahl();
  if (da.length < 2) return '<div class="p-gesperrt">Dafür brauchst du mindestens zwei andere Waffen.</div>';
  const wahl = (nr) => `<select data-kombi="${nr}" aria-label="${nr + 1}. Waffe">${da.map(x => `<option value="${x.id}" ${teile[nr] === x.id ? 'selected' : ''}>${x.icon} ${x.name}</option>`).join('')}</select>`;
  return `<div class="kombi-bau"><pre>def kombi():\n    ${teile[0]}()\n    ${teile[1]}()</pre><div>${wahl(0)}${wahl(1)}<span class="leise">Umbauen kostet nichts. Die Schüsse der einzelnen Waffen bleiben dir.</span></div></div>`;
}

function bytezonZeigen() {
  const box = document.getElementById('bytezon-liste');
  box.innerHTML = '<h3>⚔️ Waffen <span class="leise">(jede Stufe = ein Schuss pro Kampf)</span></h3>';
  neuMerken(WAFFEN);
  WAFFEN.filter(u => u.max).forEach(u => {
    const st = lv(u.id), voll = st >= u.max, frei = lieferbar(u), preis = upgradePreis(u, st);
    const d = document.createElement('div');
    d.className = 'produkt' + (frei ? '' : ' gesperrt');
    d.innerHTML = `<div class="p-bild">${frei ? u.icon : '🔒'}</div>
      <div class="p-text">
        <div class="p-name">${u.name}${neuSchild(u)} <span class="leise">– ${u.text}</span></div>
        <div class="p-sterne">${sterneHtml(u.sterne)} <span class="leise">${u.bewertungen.toLocaleString('de-DE')} Bewertungen</span></div>
        <div class="p-werbung">${u.werbung}</div>
        <div class="p-rezension">${u.rezension}</div>
        ${frei ? wirktGegen(u) : ''}${u.id === 'kombi' && frei ? kombiBauen() : ''}
        <div class="p-stufe">Im Arsenal: ${'■'.repeat(st)}${'□'.repeat(u.max - st)} <span class="leise">(■ = Schüsse pro Kampf)</span></div>
        ${frei ? '' : `<div class="p-gesperrt">Nicht lieferbar: ${u.wennText || `Du brauchst erst <b>${KONZEPTE[u.braucht]}</b> aus einer Mission.`}</div>`}
      </div>
      <div class="p-kauf">
        <div class="p-preis">${voll ? '–' : preis + ' 🪙'}</div>
        <div class="p-prime">byte<b>+</b> Lieferung: sofort</div>
      </div>`;
    const b = document.createElement('button');
    b.textContent = voll ? 'Ausverkauft' : 'Jetzt kaufen';
    b.disabled = voll || !frei || S.credits < preis || u.id === 'kombi' && kombiAuswahl().length < 2;
    if (!voll && frei && S.credits < preis) b.title = 'Zu wenig Geld auf dem Konto';
    b.onclick = () => kaufen(u, preis, 'Bytezon');
    d.querySelector('.p-kauf').appendChild(b);
    d.querySelectorAll('[data-kombi]').forEach(w => w.onchange = () => {
      const t = kombiTeile(), nr = +w.dataset.kombi, alt = t[nr];
      t[nr] = w.value; if (t[0] === t[1]) t[1 - nr] = alt; // zweimal dieselbe geht nicht: dann tauschen
      S.kombi = t; speichern(); bytezonZeigen(); document.querySelector(`[data-kombi="${nr}"]`).focus();
    });
    box.appendChild(d);
  });
  box.insertAdjacentHTML('beforeend', '<h3>🎒 Vorrat <span class="leise">(wird im Kampf verbraucht, kostet dort keinen Zug)</span></h3>');
  VORRAT.forEach(u => {
    const n = S.vorrat[u.id] || 0, voll = n >= u.max;
    const d = document.createElement('div');
    d.className = 'produkt';
    d.innerHTML = `<div class="p-bild">${u.icon}</div>
      <div class="p-text"><div class="p-name">${u.name} <span class="leise">– ${u.text}</span></div>
        <div class="p-sterne">${sterneHtml(u.sterne)} <span class="leise">${u.bewertungen.toLocaleString('de-DE')} Bewertungen</span></div>
        <div class="p-werbung">${u.werbung}</div><div class="p-rezension">${u.rezension}</div>
        <div class="p-stufe">Im Rucksack: ${'■'.repeat(n)}${'□'.repeat(u.max - n)}</div></div>
      <div class="p-kauf"><div class="p-preis">${u.preis} 🪙</div></div>`;
    const b = document.createElement('button');
    b.textContent = voll ? 'Rucksack voll' : 'Jetzt kaufen';
    b.disabled = voll || S.credits < u.preis;
    b.onclick = () => { buchen(-u.preis, 'Bytezon', 'Vorrat: ' + u.name); S.vorrat[u.id] = n + 1; nachKauf(); };
    d.querySelector('.p-kauf').appendChild(b);
    box.appendChild(d);
  });
}

function ebitZeigen() {
  const box = document.getElementById('ebit-liste');
  box.innerHTML = '<h3>🔧 Verbesserungen</h3>';
  neuMerken(UPGRADES);
  UPGRADES.forEach(u => {
    const st = lv(u.id), voll = st >= u.max, frei = lieferbar(u), preis = upgradePreis(u, st);
    const d = document.createElement('div');
    d.className = 'angebot' + (frei ? '' : ' gesperrt');
    d.innerHTML = `<div class="a-bild">${frei ? u.icon : '🔒'}</div>
      <div class="a-text">
        <div class="a-name">${u.name}${st ? ` – Stufe ${st + 1}` : ''}${neuSchild(u)} <span class="leise">· ${u.text}</span></div>
        <div class="a-zustand">${u.zustand}</div>
        <div class="leise">„${u.werbung}“</div>
        <div class="a-verkaeufer">Verkäufer: <b>${u.verkaeufer}</b> (${(99 + (u.preis % 10) / 10).toFixed(1).replace('.', ',')} % positiv)</div>
        <div class="p-stufe">Eingebaut: ${'■'.repeat(st)}${'□'.repeat(u.max - st)}</div>
        ${frei ? '' : `<div class="p-gesperrt">Nur für Käufer mit <b>${KONZEPTE[u.braucht]}</b> – löse eine passende Mission.</div>`}
      </div>
      <div class="a-kauf"><div class="a-preis">${voll ? '–' : preis + ' 🪙'}</div><div class="leise">Sofort-Kaufen</div></div>`;
    const b = document.createElement('button');
    b.textContent = voll ? 'Beendet' : 'Sofort-Kaufen';
    b.disabled = voll || !frei || S.credits < preis;
    b.onclick = () => kaufen(u, preis, 'eBit · ' + u.verkaeufer);
    d.querySelector('.a-kauf').appendChild(b);
    box.appendChild(d);
  });
  box.insertAdjacentHTML('beforeend', `<h3>🎨 Design <span class="leise">(sieht nur gut aus)</span></h3><div class="anprobe"><canvas id="anprobe" width="300" height="220"></canvas><div class="leise">So sieht deine Firewall gerade aus.<br>${matchMedia('(hover: none)').matches ? 'Tippe auf ein Design' : 'Fahr mit der Maus über ein Design'}, um es anzuprobieren.</div></div>`);
  const zeigen = (d) => KB.vorschau(document.getElementById('anprobe'), d);
  DESIGNS.filter(u => u.preis || S.designs.includes(u.id)).forEach(u => {
    const hat = S.designs.includes(u.id), an = S.design[u.art] === u.id;
    const d = document.createElement('div');
    d.className = 'angebot';
    d.innerHTML = `<div class="a-bild">${u.icon}</div>
      <div class="a-text"><div class="a-name">${u.name}</div><div class="leise">„${u.werbung}“</div><div class="a-verkaeufer">${u.preis ? `Verkäufer: <b>${u.verkaeufer}</b>` : '🏅 Belohnung für ein Abzeichen'}</div></div>
      <div class="a-kauf"><div class="a-preis">${hat ? 'gehört dir' : u.preis + ' 🪙'}</div></div>`;
    const b = document.createElement('button');
    b.textContent = !hat ? 'Sofort-Kaufen' : an ? 'Ablegen' : 'Anlegen';
    b.disabled = !hat && S.credits < u.preis;
    b.onclick = () => {
      if (!hat) { buchen(-u.preis, 'eBit · ' + u.verkaeufer, 'Design: ' + u.name); S.designs.push(u.id); }
      if (an) delete S.design[u.art]; else S.design[u.art] = u.id;
      nachKauf();
    };
    // Maus: darüberfahren. Finger: antippen, das Design bleibt bis zum nächsten Antippen zu sehen.
    const probe = () => zeigen({ ...S.design, [u.art]: u.id });
    d.onpointerenter = (e) => { if (e.pointerType === 'mouse') probe(); };
    d.onpointerleave = (e) => { if (e.pointerType === 'mouse') zeigen(S.design); };
    d.onclick = (e) => { if (e.target !== b) probe(); };
    d.querySelector('.a-kauf').appendChild(b);
    box.appendChild(d);
  });
  const zu = DESIGNS.filter(u => !u.preis && !S.designs.includes(u.id)).length;
  if (zu) box.insertAdjacentHTML('beforeend', `<p class="leise">🏅 ${zu === 1 ? 'Ein weiteres Design gibt' : `${zu} weitere Designs gibt`} es nur als Belohnung für Abzeichen. <button class="klein" data-oeffne="w-abzeichen">Abzeichen ansehen</button></p>`);
  box.querySelectorAll('[data-oeffne]').forEach(b => b.onclick = () => fensterOeffnen(b.dataset.oeffne));
  zeigen(S.design);
}

function bankZeigen() {
  const ein = S.buchungen.filter(b => b.betrag > 0).reduce((s, b) => s + b.betrag, 0);
  const aus = -S.buchungen.filter(b => b.betrag < 0).reduce((s, b) => s + b.betrag, 0);
  document.getElementById('bank-stand').textContent = `${S.credits.toLocaleString('de-DE')} 🪙`;
  document.getElementById('bank-summe').innerHTML = `<span class="plus">Einnahmen +${ein}</span> · <span class="minus">Ausgaben −${aus}</span>`;
  const liste = document.getElementById('bank-liste');
  if (!S.buchungen.length) { liste.innerHTML = '<p class="leise">Noch keine Umsätze. Erledige einen Auftrag, dann kommt dein erster Lohn.</p>'; return; }
  liste.innerHTML = [...S.buchungen].reverse().map(b => {
    const d = new Date(b.zeit);
    return `<div class="umsatz">
      <div class="u-datum">${d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}<br><span class="leise">${d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</span></div>
      <div class="u-text"><b>${w(b.gegen)}</b><br><span class="leise">${w(b.zweck)}</span></div>
      <div class="u-betrag ${b.betrag > 0 ? 'plus' : 'minus'}">${b.betrag > 0 ? '+' : '−'}${Math.abs(b.betrag)} 🪙</div>
    </div>`;
  }).join('');
}

function shopsZeigen() {
  const rollen = [...document.querySelectorAll('.inhalt.shop')].map(e => [e, e.scrollTop]);
  if (document.getElementById('w-bytezon').classList.contains('offen')) bytezonZeigen();
  if (document.getElementById('w-ebit').classList.contains('offen')) ebitZeigen();
  if (document.getElementById('w-bank').classList.contains('offen')) bankZeigen();
  rollen.forEach(([e, y]) => { e.scrollTop = y; });
}
