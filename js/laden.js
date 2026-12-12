// Einkaufen und Konto: 🛒 Bytezon (Waffen), 🏷️ eBit (Verbesserungen, gebraucht), 🏦 Sparbyte (Banking-App).
// Alle Namen und Logos sind erfunden.

function kaufen(u, preis, laden) {
  buchen(-preis, laden, `Bestellung: ${u.name} (Stufe ${lv(u.id) + 1})`);
  S.gekauft[u.id] = lv(u.id) + 1;
  speichern(); shopsZeigen(); taskleisteZeigen();
}

function sterneHtml(n) { const v = Math.round(n); return '★'.repeat(v) + '☆'.repeat(5 - v) + ` <span class="leise">${String(n).replace('.', ',')}</span>`; }

function bytezonZeigen() {
  const box = document.getElementById('bytezon-liste');
  box.innerHTML = '';
  WAFFEN.filter(u => u.max).forEach(u => {
    const st = lv(u.id), voll = st >= u.max, frei = kann(u.braucht), preis = upgradePreis(u, st);
    const d = document.createElement('div');
    d.className = 'produkt' + (frei ? '' : ' gesperrt');
    d.innerHTML = `<div class="p-bild">${frei ? u.icon : '🔒'}</div>
      <div class="p-text">
        <div class="p-name">${u.name} <span class="leise">– ${u.text}</span></div>
        <div class="p-sterne">${sterneHtml(u.sterne)} <span class="leise">${u.bewertungen.toLocaleString('de-DE')} Bewertungen</span></div>
        <div class="p-werbung">${u.werbung}</div>
        <div class="p-rezension">${u.rezension}</div>
        <div class="p-stufe">Im Arsenal: ${'■'.repeat(st)}${'□'.repeat(u.max - st)} <span class="leise">(■ = Schüsse pro Kampf)</span></div>
        ${frei ? '' : `<div class="p-gesperrt">Nicht lieferbar: Du brauchst erst <b>${KONZEPTE[u.braucht]}</b> aus einer Mission.</div>`}
      </div>
      <div class="p-kauf">
        <div class="p-preis">${voll ? '–' : preis + ' 🪙'}</div>
        <div class="p-prime">byte<b>+</b> Lieferung: sofort</div>
      </div>`;
    const b = document.createElement('button');
    b.textContent = voll ? 'Ausverkauft' : 'Jetzt kaufen';
    b.disabled = voll || !frei || S.credits < preis;
    if (!voll && frei && S.credits < preis) b.title = 'Zu wenig Geld auf dem Konto';
    b.onclick = () => kaufen(u, preis, 'Bytezon');
    d.querySelector('.p-kauf').appendChild(b);
    box.appendChild(d);
  });
}

function ebitZeigen() {
  const box = document.getElementById('ebit-liste');
  box.innerHTML = '';
  UPGRADES.forEach(u => {
    const st = lv(u.id), voll = st >= u.max, frei = kann(u.braucht), preis = upgradePreis(u, st);
    const d = document.createElement('div');
    d.className = 'angebot' + (frei ? '' : ' gesperrt');
    d.innerHTML = `<div class="a-bild">${frei ? u.icon : '🔒'}</div>
      <div class="a-text">
        <div class="a-name">${u.name}${st ? ` – Stufe ${st + 1}` : ''} <span class="leise">· ${u.text}</span></div>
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
  if (document.getElementById('w-bytezon').classList.contains('offen')) bytezonZeigen();
  if (document.getElementById('w-ebit').classList.contains('offen')) ebitZeigen();
  if (document.getElementById('w-bank').classList.contains('offen')) bankZeigen();
}
