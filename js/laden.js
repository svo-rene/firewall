// Einkaufen und Konto: 🛒 Bytezon (Waffen), 🏷️ eBit (Verbesserungen, gebraucht), 🏦 Sparbyte (Banking-App).
// Alle Namen und Logos sind erfunden.

// ⚡ Blitzangebot: nach jeder Mission und jedem gewonnenen Angriff ist ein zufälliger Artikel günstiger.
function istAngebot(u) { return S.angebot && S.angebot.id === u.id; }
function aktPreis(u) {
  const p = upgradePreis(u, lv(u.id));
  return istAngebot(u) ? Math.round(p * (100 - S.angebot.rabatt) / 100) : p;
}
function neuesAngebot() {
  const kandidaten = [...WAFFEN.filter(x => x.max), ...UPGRADES].filter(u => kann(u.braucht) && lv(u.id) < u.max);
  if (!kandidaten.length || Math.random() < 0.5) { S.angebot = null; return; } // nur ab und zu, sonst ist es nichts Besonderes
  const u = kandidaten[Math.floor(Math.random() * kandidaten.length)];
  S.angebot = { id: u.id, rabatt: [20, 25, 30][Math.floor(Math.random() * 3)] };
}
function ladenVon(u) { return WAFFEN.includes(u) ? 'Bytezon' : 'eBit'; }
function angebotHinweis() {
  const u = S.angebot && artikel(S.angebot.id);
  if (!u || lv(u.id) >= u.max) return '';
  return `<div class="deal-hinweis">⚡ <b>Blitzangebot</b> bei ${ladenVon(u) === 'Bytezon' ? '🛒 Bytezon' : '🏷️ eBit'}: ${u.icon} ${u.name} <b>−${S.angebot.rabatt} %</b> – nur ${aktPreis(u)} 🪙 statt ${upgradePreis(u, lv(u.id))} 🪙. <span class="leise">Gilt bis zum nächsten Schritt im Fahrplan.</span></div>`;
}

// Gesperrte Artikel nach unten, sonst Reihenfolge wie definiert
function sortiert(liste) { return [...liste].sort((a, b) => (kann(a.braucht) ? 0 : 1) - (kann(b.braucht) ? 0 : 1)); }

function preisHtml(u, voll) {
  if (voll) return '–';
  return istAngebot(u) ? `<s class="leise">${upgradePreis(u, lv(u.id))}</s> ${aktPreis(u)} 🪙` : aktPreis(u) + ' 🪙';
}

function kaufen(u, preis, laden) {
  buchen(-preis, laden, `Bestellung: ${u.name} (Stufe ${lv(u.id) + 1})${istAngebot(u) ? ' – Blitzangebot' : ''}`);
  if (istAngebot(u)) S.angebot = null;
  S.gekauft[u.id] = lv(u.id) + 1;
  speichern(); shopsZeigen(); taskleisteZeigen();
}

function sterneHtml(n) { const v = Math.round(n); return '★'.repeat(v) + '☆'.repeat(5 - v) + ` <span class="leise">${String(n).replace('.', ',')}</span>`; }

// 📦 Nachschub: ein Extra-Schuss, der bleibt, bis man ihn verschießt
function vorratKaufen(u) {
  const preis = nachschubPreis(u);
  buchen(-preis, 'Bytezon', `${u.einweg ? 'Einweg' : 'Nachschub'}: ${u.name} (+1 Schuss)`);
  S.vorrat[u.id] = vorrat(u.id) + 1;
  speichern(); shopsZeigen(); taskleisteZeigen();
}

function bytezonZeigen() {
  const box = document.getElementById('bytezon-liste');
  box.innerHTML = angebotHinweis();
  sortiert(WAFFEN.filter(u => u.max || u.einweg)).forEach(u => {
    if (u.einweg) return box.appendChild(einwegKarte(u));
    const st = lv(u.id), voll = st >= u.max, frei = kann(u.braucht), preis = aktPreis(u), deal = frei && !voll && istAngebot(u);
    const d = document.createElement('div');
    d.className = 'produkt' + (frei ? '' : ' gesperrt') + (deal ? ' deal' : '');
    d.innerHTML = `<div class="p-bild">${frei ? u.icon : '🔒'}${deal ? `<span class="deal-badge">−${S.angebot.rabatt} %</span>` : ''}</div>
      <div class="p-text">
        <div class="p-name">${u.name} <span class="leise">– ${u.text}</span></div>
        <div class="p-sterne">${sterneHtml(u.sterne)} <span class="leise">${u.bewertungen.toLocaleString('de-DE')} Bewertungen</span></div>
        <div class="p-werbung">${u.werbung}</div>
        <div class="p-rezension">${u.rezension}</div>
        <div class="p-stufe">Im Arsenal: ${'■'.repeat(st)}${'□'.repeat(u.max - st)} <span class="leise">(jede Stufe = 1 Schuss in jedem Kampf)</span></div>
        ${st ? `<div class="p-vorrat">📦 Nachschub-Vorrat: <b>${vorrat(u.id)}</b> <span class="leise">Extra-Schüsse, die bleiben, bis du sie verschießt</span></div>` : ''}
        ${frei ? '' : `<div class="p-gesperrt">Nicht lieferbar: Du brauchst erst <b>${KONZEPTE[u.braucht]}</b> aus einer Mission.</div>`}
      </div>
      <div class="p-kauf">
        <div class="p-preis">${preisHtml(u, voll)}</div>
        <div class="p-prime">${deal ? '⚡ Blitzangebot' : 'byte<b>+</b> Lieferung: sofort'}</div>
      </div>`;
    const b = document.createElement('button');
    b.textContent = voll ? 'Ausverkauft' : 'Jetzt kaufen';
    b.disabled = voll || !frei || S.credits < preis;
    if (!voll && frei && S.credits < preis) b.title = 'Zu wenig Geld auf dem Konto';
    b.onclick = () => kaufen(u, preis, 'Bytezon');
    d.querySelector('.p-kauf').appendChild(b);
    if (st) {
      const n = document.createElement('button'), np = nachschubPreis(u);
      n.className = "klein"; n.textContent = `📦 +1 Schuss · ${np} 🪙`; n.title = "Nachschub: Extra-Schuss, der bleibt, bis du ihn verschießt";
      n.disabled = S.credits < np; n.onclick = () => vorratKaufen(u);
      d.querySelector('.p-kauf').appendChild(n);
    }
    box.appendChild(d);
  });
}

function einwegKarte(u) {
  const frei = kann(u.braucht), v = vorrat(u.id);
  const d = document.createElement('div');
  d.className = 'produkt einweg' + (frei ? '' : ' gesperrt');
  d.innerHTML = `<div class="p-bild">${frei ? u.icon : '🔒'}<span class="einweg-badge">Einweg</span></div>
    <div class="p-text">
      <div class="p-name">${u.name} <span class="leise">– ${u.text}</span></div>
      <div class="p-sterne">${sterneHtml(u.sterne)} <span class="leise">${u.bewertungen.toLocaleString('de-DE')} Bewertungen</span></div>
      <div class="p-werbung">${u.werbung}</div>
      <div class="p-rezension">${u.rezension}</div>
      <div class="p-vorrat">📦 Im Vorrat: <b>${v}</b> <span class="leise">– jeder Schuss ist danach weg, du musst nachkaufen</span></div>
    </div>
    <div class="p-kauf"><div class="p-preis">${u.preis} 🪙</div><div class="p-prime">pro Schuss</div></div>`;
  const b = document.createElement('button');
  b.textContent = 'In den Vorrat';
  b.disabled = !frei || S.credits < u.preis;
  b.onclick = () => vorratKaufen(u);
  d.querySelector('.p-kauf').appendChild(b);
  return d;
}

function ebitZeigen() {
  const box = document.getElementById('ebit-liste');
  box.innerHTML = angebotHinweis();
  sortiert(UPGRADES).forEach(u => {
    const st = lv(u.id), voll = st >= u.max, frei = kann(u.braucht), preis = aktPreis(u), deal = frei && !voll && istAngebot(u);
    const d = document.createElement('div');
    d.className = 'angebot' + (frei ? '' : ' gesperrt') + (deal ? ' deal' : '');
    d.innerHTML = `<div class="a-bild">${frei ? u.icon : '🔒'}${deal ? `<span class="deal-badge">−${S.angebot.rabatt} %</span>` : ''}</div>
      <div class="a-text">
        <div class="a-name">${u.name}${st ? ` – Stufe ${st + 1}` : ''} <span class="leise">· ${u.text}</span></div>
        <div class="a-zustand">${u.zustand}</div>
        <div class="leise">„${u.werbung}“</div>
        <div class="a-verkaeufer">Verkäufer: <b>${u.verkaeufer}</b> (${(99 + (u.preis % 10) / 10).toFixed(1).replace('.', ',')} % positiv)</div>
        <div class="p-stufe">Eingebaut: ${'■'.repeat(st)}${'□'.repeat(u.max - st)}</div>
        ${frei ? '' : `<div class="p-gesperrt">Nur für Käufer mit <b>${KONZEPTE[u.braucht]}</b> – löse eine passende Mission.</div>`}
      </div>
      <div class="a-kauf"><div class="a-preis">${preisHtml(u, voll)}</div><div class="leise">${deal ? '⚡ Blitzangebot' : 'Sofort-Kaufen'}</div></div>`;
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
  if (document.getElementById('w-design').classList.contains('offen')) designZeigen();
}
