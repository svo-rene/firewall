// 🎨 PixelPracht: Aussehen der Firewall und des Desktops kaufen.
// Bringt im Kampf keinen Vorteil – ist ein Ziel für übriges Geld. Manche Designs brauchen ⭐ Sterne aus Kämpfen.

function designStand() {
  if (!S.design) S.design = {};
  if (!S.design.besitz) S.design.besitz = [];
  return S.design;
}
function designKey(d) { return d.art + ':' + d.id; }
function besitztDesign(d) { return !d.preis || designStand().besitz.includes(designKey(d)); }

function designWaehlen(d) {
  const st = designStand();
  if (!besitztDesign(d)) {
    if (S.credits < d.preis || sterneGesamt() < (d.sterne || 0)) return;
    buchen(-d.preis, 'PixelPracht', `Design: ${DESIGN_ARTEN[d.art].replace(/^\S+\s/, '')} „${d.name}“`);
    st.besitz.push(designKey(d));
  }
  st[d.art] = d.id;
  speichern(); hintergrundSetzen(); designZeigen(); taskleisteZeigen();
}

function hintergrundSetzen() {
  document.getElementById('desktop').style.background = design('hintergrund').wert || '';
}

// Kleines Vorschaubild der Firewall in den aktuellen Farben
function vorschauHtml(farbe, symbol) {
  const f = farbe === 'regenbogen' ? 'linear-gradient(90deg,#f03e3e,#fab005,#40c057,#228be6,#be4bdb)' : farbe;
  return `<span class="fw-vorschau" style="background:${f}">${symbol}</span>`;
}

function designZeigen() {
  const st = designStand(), sterne = sterneGesamt();
  document.getElementById('design-vorschau').innerHTML = `${vorschauHtml(design('farbe').wert, design('symbol').wert)}
    <div><b>Deine Firewall</b><br><span class="leise">Spur: ${design('spur').name} · Jubel: ${design('jubel').name} · Hintergrund: ${design('hintergrund').name}</span><br>
    <span class="leise">⭐ ${sterne} Sterne gesammelt · 🪙 ${S.credits}</span></div>`;
  const box = document.getElementById('design-liste');
  box.innerHTML = '';
  Object.entries(DESIGN_ARTEN).forEach(([art, titel]) => {
    const h = document.createElement('h3'); h.textContent = titel; box.appendChild(h);
    const reihe = document.createElement('div'); reihe.className = 'design-reihe';
    DESIGN.filter(d => d.art === art).forEach(d => {
      const hat = besitztDesign(d), aktiv = design(art).id === d.id, fehlenSterne = (d.sterne || 0) > sterne;
      const k = document.createElement('div');
      k.className = 'design-karte' + (aktiv ? ' aktiv' : '') + (!hat && fehlenSterne ? ' gesperrt' : '');
      const bild = art === 'farbe' ? vorschauHtml(d.wert, design('symbol').wert)
        : art === 'symbol' ? vorschauHtml(design('farbe').wert, d.wert)
        : art === 'hintergrund' ? `<span class="hg-vorschau" style="background:${d.wert || 'radial-gradient(ellipse at 70% 30%, #23407a 0%, #142449 45%, #0a1128 100%)'}"></span>`
        : `<span class="sym-vorschau">${{ normal: '·····', funken: '✨', bits: '0101', herzen: '💖', regenbogen: '🌈', kein: '—', konfetti: '🎊', feuerwerk: '🎆' }[d.wert]}</span>`;
      k.innerHTML = `${bild}<div class="d-name">${d.name}</div><div class="leise">${hat ? (aktiv ? '✔ aktiv' : d.preis ? 'gekauft' : 'Standard') : d.preis + ' 🪙' + (d.sterne ? ` · ⭐ ${d.sterne}` : '')}</div>`;
      const b = document.createElement('button');
      b.className = 'klein';
      b.textContent = aktiv ? '✔' : hat ? 'Benutzen' : fehlenSterne ? `🔒 ${d.sterne} ⭐` : 'Kaufen';
      b.disabled = aktiv || (!hat && (fehlenSterne || S.credits < d.preis));
      if (!hat && fehlenSterne) b.title = `Du brauchst ${d.sterne} Sterne aus Kämpfen (🎯 Trainingsplatz: Kämpfe wiederholen)`;
      b.onclick = () => designWaehlen(d);
      k.appendChild(b);
      reihe.appendChild(k);
    });
    box.appendChild(reihe);
  });
}
