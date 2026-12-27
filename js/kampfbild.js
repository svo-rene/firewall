// Kampfbild: alles, was man im Kampf sieht – Hintergrund, Platinen-Gelände, Figuren, Geschosse, Explosionen.
// Die Spielregeln (Flugbahn, Schaden, Gegner) stehen in angriff.js, hier wird nur gezeichnet.
// Alle Figuren sind im Code gemalt, es gibt keine Bilddateien. Der Tiefeneindruck (2,5D) entsteht durch mehrere
// Hintergrund-Ebenen und eine schräg gesehene Oberfläche hinter der Geländekante. Gerechnet wird weiter in 2D.

const KB = (() => {
  const RAND = 40;             // so viel wird über den Bildrand hinaus gemalt (für Wackeln und Ebenen-Verschiebung)
  const TIEFE = { x: 9, y: 13 }; // Schrägsicht: so weit liegt die hintere Kante der Oberfläche versetzt
  const SPUR = { ping: '#7df9ff', bombe: '#ffb347', salve: '#8ce99a', zuender: '#ffd166', cluster: '#b197fc', hopser: '#ff8cc6', rakete: '#63e6ff',
    spam: '#ff9f43', popup: '#4dabf7', bot: '#a9e34b', wurm: '#d65cff', trojaner: '#ff4757', ransomware: '#ff2244', replikator: '#38d9a9', rootkit: '#cbd5e1' };
  const HOCH = { spieler: 48, spam: 42, popup: 40, bot: 32, wurm: 34, trojaner: 46, ransomware: 72, replikator: 34, rootkit: 40, server: 62 }; // Figurhöhe (für Namen und Leben)

  let cv, c, s = 1, ox = 0, oy = 0;       // s, ox, oy: Spielwelt (B×H) → Leinwand
  let xl, xr, yo, yu;                     // sichtbarer Ausschnitt der Welt samt Rand
  let saat = 1, thema = '#ff9f43';
  let ebenen = {}, bodenAlt = true, schmutz = [], deko = null, fx = null;
  let sparsam = false, messung = null;    // langsamer Rechner: weniger Auflösung und Teilchen
  const wenigBewegung = matchMedia('(prefers-reduced-motion: reduce)');

  // ── Hilfen ──
  function wuerfel(n) { // Zufall mit fester Saat, damit der Hintergrund nach Größenänderung gleich bleibt
    return () => { n = (n + 0x6D2B79F5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const zz = (a, b) => a + Math.random() * (b - a);
  const top = (x) => G.top[Math.max(0, Math.min(B - 1, Math.round(x)))];
  function alpha(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

  const scheine = {};
  function schein(farbe) { // weicher Lichtfleck, einmal gemalt und dann nur noch kopiert (viel schneller als shadowBlur)
    if (scheine[farbe]) return scheine[farbe];
    const e = document.createElement('canvas'); e.width = e.height = 64;
    const k = e.getContext('2d'), g = k.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, alpha(farbe, 1)); g.addColorStop(0.35, alpha(farbe, 0.45)); g.addColorStop(1, alpha(farbe, 0));
    k.fillStyle = g; k.fillRect(0, 0, 64, 64);
    return (scheine[farbe] = e);
  }
  function leuchten(x, y, r, farbe, a = 1) {
    if (a <= 0 || r <= 0) return;
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a);
    c.drawImage(schein(farbe), x - r, y - r, 2 * r, 2 * r);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  function rund(k, x, y, b, h, r) { k.beginPath(); k.roundRect(x, y, b, h, r); }
  function kreis(k, x, y, r) { k.beginPath(); k.arc(x, y, r, 0, 7); }

  // ── Ebenen: werden einmal vorgemalt ──
  function ebene(malen) {
    const e = document.createElement('canvas');
    e.width = Math.ceil((xr - xl) * s); e.height = Math.ceil((yu - yo) * s);
    const k = e.getContext('2d');
    k.setTransform(s, 0, 0, s, -xl * s, -yo * s);
    malen(k);
    return e;
  }
  function ebeneZeigen(e, dx = 0, dy = 0) { c.drawImage(e, xl + dx, yo + dy, e.width / s, e.height / s); }

  function himmelMalen(k) {
    const z = wuerfel(saat), g = k.createLinearGradient(0, yo, 0, H * 0.8);
    g.addColorStop(0, '#04060f'); g.addColorStop(0.55, '#0a1433'); g.addColorStop(1, '#16275a');
    k.fillStyle = g; k.fillRect(xl, yo, xr - xl, yu - yo);
    // Lichtstimmung: Seite der Firewall blaugrün, Seite der Viren in ihrer Farbe
    for (const [x, farbe, a] of [[B * 0.05, '#17b8c4', 0.28], [B * 0.86, thema, 0.34]]) {
      const l = k.createRadialGradient(x, H * 0.62, 0, x, H * 0.62, B * 0.42);
      l.addColorStop(0, alpha(farbe, a)); l.addColorStop(1, alpha(farbe, 0));
      k.fillStyle = l; k.fillRect(xl, yo, xr - xl, yu - yo);
    }
    for (let i = 0; i < 90; i++) { k.fillStyle = `rgba(190,215,255,${0.08 + z() * 0.3})`; const q = z() < 0.15 ? 2 : 1.2; k.fillRect(xl + z() * (xr - xl), yo + z() * (H * 0.55 - yo), q, q); }
    // Skyline aus Server-Türmen, zwei Reihen
    deko.lampen = [];
    for (const [fuell, kante, hoch, lampe] of [['#0c1638', '#16265a', 0.34, 0.16], ['#080f28', '#1a2f66', 0.23, 0.32]]) {
      for (let x = xl - 20; x < xr;) {
        const b = 24 + z() * 44, h = H * hoch * (0.35 + z() * 0.65), y = H * 0.8 - h;
        k.fillStyle = fuell; k.fillRect(x, y, b, yu - y);
        k.fillStyle = kante; k.fillRect(x, y, b, 1.5); k.fillRect(x, y, 1.5, yu - y);
        if (z() < 0.3) { k.fillRect(x + b / 2, y - 14, 1.5, 14); deko.lampen.push({ x: x + b / 2 + 0.7, y: y - 15, farbe: '#ff4757', p: z() * 6, v: 1.5 }); }
        for (let ly = y + 9; ly < H * 0.78; ly += 9) for (let lx = x + 6; lx < x + b - 7; lx += 7) if (z() < 0.3) {
          k.fillStyle = z() < 0.8 ? `rgba(110,190,255,${lampe * (0.4 + z())})` : alpha(thema, lampe * 1.4); k.fillRect(lx, ly, 3.5, 1.8);
          if (z() < 0.035) deko.lampen.push({ x: lx + 1.7, y: ly + 1, farbe: z() < 0.5 ? '#7df9ff' : '#8ce99a', p: z() * 6, v: 2 + z() * 5 });
        }
        x += b + z() * 10;
      }
    }
  }

  // Leiterbahnen vor der Skyline. Auf ihnen laufen später kleine Datenpakete.
  function bahnenMalen(k) {
    const z = wuerfel(saat + 7);
    deko.bahnen = [];
    for (let i = 0; i < 16; i++) {
      let x = xl + (i + z()) * (xr - xl) / 16, y = H * 0.9; const p = [[x, y]];
      y -= H * (0.15 + z() * 0.2); p.push([x, y]);
      for (let j = 0; j < 1 + z() * 2; j++) {
        const q = (z() < 0.5 ? -1 : 1) * (18 + z() * 46); x += q; y -= Math.abs(q); p.push([x, y]);
        y -= 15 + z() * H * 0.12; p.push([x, y]);
      }
      deko.bahnen.push(p);
      k.strokeStyle = 'rgba(90,170,220,.13)'; k.lineWidth = 2.5; k.lineJoin = 'round';
      k.beginPath(); p.forEach(([a, b]) => k.lineTo(a, b)); k.stroke();
      k.lineWidth = 2; k.strokeStyle = 'rgba(120,200,240,.24)'; kreis(k, x, y - 4, 4); k.stroke();
    }
    deko.pakete = deko.bahnen.map((p, i) => ({ p, ort: z(), v: 0.08 + z() * 0.12, farbe: i % 3 ? '#4fd6ff' : thema }));
  }

  // Innenleben der Platine: Schichten, Leiterbahnen, Bauteile. Krater legen es frei.
  function platineMalen(k) {
    const z = wuerfel(saat + 21), oben = Math.min(...G.top) - 10;
    const g = k.createLinearGradient(0, oben, 0, H);
    g.addColorStop(0, '#176069'); g.addColorStop(0.45, '#0e3a48'); g.addColorStop(1, '#071a26');
    k.fillStyle = g; k.fillRect(xl, yo, xr - xl, yu - yo);
    for (let y = H * 0.44, i = 0; y < yu; y += 34, i++) {
      k.fillStyle = i % 2 ? 'rgba(0,0,0,.13)' : 'rgba(140,240,230,.03)'; k.fillRect(xl, y, xr - xl, 17);
      k.fillStyle = 'rgba(224,164,88,.16)'; k.fillRect(xl, y, xr - xl, 1.5);
    }
    k.lineWidth = 2; k.lineJoin = 'round';
    for (let i = 0; i < B / 34; i++) {
      let x = xl + z() * (xr - xl), y = H * (0.45 + z() * 0.55);
      k.strokeStyle = z() < 0.6 ? 'rgba(224,164,88,.22)' : 'rgba(90,230,215,.18)';
      k.beginPath(); k.moveTo(x, y);
      for (let j = 0; j < 3; j++) { x += 14 + z() * 50; k.lineTo(x, y); const q = (z() < 0.5 ? -1 : 1) * (6 + z() * 20); x += Math.abs(q); y += q; k.lineTo(x, y); }
      k.stroke(); kreis(k, x + 3, y, 3); k.stroke();
    }
    const namen = ['RAM', 'CPU', '0xFF', 'GND', '404', 'USB', '1010', 'BIOS', '5V', 'IP', 'SSD', 'LAN'];
    k.textAlign = 'center'; k.font = 'bold 9px Consolas, monospace';
    for (let i = 0; i < B / 105; i++) {
      const x = xl + (i + z() * 0.7) * 105, y = H * (0.68 + z() * 0.27), b = 38 + z() * 22, h = 18 + z() * 8;
      k.fillStyle = 'rgba(200,210,220,.22)'; for (let q = 5; q < b - 4; q += 7) { k.fillRect(x + q, y - 4, 3, 4); k.fillRect(x + q, y + h, 3, 4); }
      k.fillStyle = '#0a1820'; rund(k, x, y, b, h, 3); k.fill();
      k.strokeStyle = 'rgba(140,220,220,.22)'; k.lineWidth = 1; k.stroke();
      k.fillStyle = 'rgba(170,230,230,.4)'; k.fillText(namen[Math.floor(z() * namen.length)], x + b / 2, y + h / 2 + 3);
    }
  }

  // Nach einer Explosion wird nur der Abschnitt von a bis b neu gemalt, sonst ruckelt es auf langsamen Rechnern.
  function bodenErneuern(k, a, b) {
    k.save(); k.beginPath(); k.rect(a, yo, b - a, yu - yo); k.clip();
    k.clearRect(a, yo, b - a, yu - yo);
    bodenMalen(k, Math.max(xl, xl + Math.floor((a - xl) / 4) * 4 - 32), Math.min(xr, b + 32));
    k.restore();
  }

  function bodenMalen(k, xa = xl, xb = xr) {
    const kante = () => { for (let x = xa; x <= xb + 2; x += 2) k.lineTo(x, top(x)); };
    // 1. Schnitt durch die Platine
    k.beginPath(); k.moveTo(xa, yu); kante(); k.lineTo(xb + 2, yu); k.closePath(); k.fill();
    k.globalCompositeOperation = 'source-in';
    k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(ebenen.platine, 0, 0); k.setTransform(s, 0, 0, s, -xl * s, -yo * s);
    k.globalCompositeOperation = 'source-atop';
    // gemauerte 🧱 Firewall-Mauer
    const m = G.mauer;
    if (m) {
      k.save(); k.beginPath(); k.rect(m.x1, 0, m.x2 - m.x1, m.y + 4); k.clip();
      k.fillStyle = '#4a1a14'; k.fillRect(m.x1, 0, m.x2 - m.x1, H);
      for (let r = 0, y = m.y - 3; y > 0; y -= 7, r++) for (let x = m.x1 - (r % 2) * 6; x < m.x2; x += 12) { k.fillStyle = ['#b8432c', '#a53a26', '#c9553a'][(r * 5 + Math.round(x / 12)) % 3 | 0] || '#b8432c'; k.fillRect(x + 0.6, y, 10.8, 5.8); }
      k.restore();
    }
    // Brandspuren der Explosionen
    for (const n of fx.narben) {
      const g = k.createRadialGradient(n.x, n.y, n.r * 0.6, n.x, n.y, n.r * 1.35);
      g.addColorStop(0, 'rgba(4,6,10,.85)'); g.addColorStop(1, 'rgba(4,6,10,0)');
      k.fillStyle = g; k.fillRect(n.x - n.r * 1.4, n.y - n.r * 1.4, n.r * 2.8, n.r * 2.8);
    }
    // Schatten direkt unter der Kante
    k.strokeStyle = 'rgba(0,0,0,.28)'; k.lineWidth = 22; k.beginPath(); kante(); k.stroke();

    // 2. Oberfläche in Schrägsicht, dahinter: Helligkeit nach Neigung (Licht von links oben)
    k.globalCompositeOperation = 'destination-over';
    k.strokeStyle = 'rgba(46,230,214,.35)'; k.lineWidth = 1.2;
    k.beginPath(); for (let x = xa; x <= xb; x += 2) k.lineTo(x + TIEFE.x, top(x) - TIEFE.y); k.stroke();
    k.strokeStyle = 'rgba(130,255,240,.16)'; k.lineWidth = 1;
    for (let x = Math.ceil(xa / 28) * 28; x < xb; x += 28) { k.beginPath(); k.moveTo(x, top(x)); k.lineTo(x + TIEFE.x, top(x) - TIEFE.y); k.stroke(); }
    for (let x = xa; x < xb; x += 4) {
      const a = top(x), b = top(x + 4), hell = Math.max(-1, Math.min(1, (a - b) / 5));
      k.fillStyle = `hsl(${182 - hell * 6},52%,${19 + hell * 8}%)`;
      k.beginPath(); k.moveTo(x - 0.5, a + 1); k.lineTo(x + 4.5, b + 1); k.lineTo(x + 4.5 + TIEFE.x, b - TIEFE.y); k.lineTo(x - 0.5 + TIEFE.x, a - TIEFE.y); k.fill();
    }
    k.globalCompositeOperation = 'source-over';

    // 3. Leuchtende Vorderkante
    k.lineJoin = 'round';
    for (const [b, f] of [[9, 'rgba(46,230,214,.10)'], [5, 'rgba(46,230,214,.20)'], [2, '#4ff5e6']]) { k.strokeStyle = f; k.lineWidth = b; k.beginPath(); kante(); k.stroke(); }
  }

  // ── Start und Größe ──
  function start() {
    cv = document.getElementById('spielfeld'); c = cv.getContext('2d');
    saat = Math.floor(Math.random() * 1e9);
    thema = GEGNER_TYPEN[G.k.gegner.includes('ransomware') ? 'ransomware' : G.k.gegner[0]].farbe;
    fx = { teile: [], ringe: [], blitze: [], texte: [], narben: [], wackel: 0, schieb: 0, bits: [] };
    for (let i = 0; i < 46; i++) fx.bits.push({ x: Math.random() * B, y: Math.random() * H * 0.75, z: zz(0.4, 1), t: Math.random() < 0.5 ? '0' : '1' });
    deko = {}; messung = { n: 0, summe: 0 };
    groesse();
    ['desktop', 'kampf-panel'].forEach(id => waechter.observe(document.getElementById(id)));
  }

  // Bei Größenänderung bleibt die Spielwelt gleich und wird nur anders skaliert.
  function groesse() {
    if (!G || !cv || cv.hidden) return;
    const frei = platz();
    const dpr = sparsam ? 1 : Math.min(2, devicePixelRatio || 1);
    cv.style.height = frei.h + 'px';
    cv.width = Math.round(frei.b * dpr); cv.height = Math.round(frei.h * dpr);
    s = Math.min(cv.width / B, cv.height / H);
    ox = (cv.width - B * s) / 2; oy = cv.height - H * s;
    xl = -ox / s - RAND; xr = B + ox / s + RAND; yo = -oy / s - RAND; yu = H + RAND;
    ebenen = { himmel: ebene(himmelMalen), bahnen: ebene(bahnenMalen), platine: ebene(platineMalen) };
    bodenAlt = true;
  }
  // Platz über der Bedienleiste
  function platz() {
    const d = document.getElementById('desktop');
    return { b: d.clientWidth, h: Math.max(200, d.clientHeight - document.getElementById('kampf-panel').offsetHeight) };
  }

  // ── Effekte ──
  function teil(t) { if (fx.teile.length < (sparsam ? 160 : 420)) fx.teile.push(t); }
  function funken(x, y, farbe, anz, wucht = 200) {
    for (let i = 0; i < anz; i++) { const w = Math.random() * 6.3, v = zz(0.25, 1) * wucht; teil({ art: 'funke', x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - wucht * 0.35, l: zz(0.3, 0.8), m: 0.8, farbe }); }
  }
  function rauch(x, y, r, anz) {
    for (let i = 0; i < anz; i++) teil({ art: 'rauch', x: x + zz(-r, r) * 0.5, y: y + zz(-r, r) * 0.3, vx: zz(-18, 18), vy: zz(-55, -18), r: r * zz(0.25, 0.5), l: zz(0.8, 1.6), m: 1.6 });
  }
  function brocken(x, y, farben, anz, wucht, gross = 1) {
    for (let i = 0; i < anz; i++) { const w = zz(-2.8, -0.35), v = zz(0.4, 1) * wucht; teil({ art: 'brocken', x, y: y - 3, vx: Math.cos(w) * v, vy: Math.sin(w) * v, dreh: zz(0, 6), vd: zz(-12, 12), r: zz(1.8, 4.4) * gross, l: zz(0.9, 1.7), m: 1.7, farbe: farben[i % farben.length] }); }
  }
  function wackeln(staerke) { if (!wenigBewegung.matches) fx.wackel = Math.min(16, Math.max(fx.wackel, staerke)); }

  function knall(x, y, r, art) {
    const farbe = SPUR[art] || '#ffb347';
    fx.blitze.push({ x, y, r: r * 2.4, l: 0.28, m: 0.28 });
    fx.ringe.push({ x, y, r: r * 0.3, ziel: r * 1.9, l: 0.45, m: 0.45, farbe });
    funken(x, y, '#ffd9a0', 8 + r / 4, 130 + r * 3.2); funken(x, y, farbe, 6 + r / 6, 90 + r * 2.6);
    brocken(x, y, ['#1f7a80', '#0e3a48', '#e0a458', '#0a1820'], 6 + r / 4, 110 + r * 3);
    rauch(x, y, r, 4 + r / 8);
    fx.narben.push({ x, y, r, l: 2.2 });
    schmutz.push([x - r * 1.4 - 16, x + r * 1.4 + 16]);
    wackeln(r / 5.5);
  }
  function muendung(e, winkel, art) {
    const r = winkel * Math.PI / 180, x = e.x + Math.cos(r) * 28 * e.blick, y = e.y - 14 - Math.sin(r) * 28;
    e.rueck = 1;
    fx.blitze.push({ x, y, r: 26, l: 0.12, m: 0.12 });
    for (let i = 0; i < 7; i++) { const w = r + zz(-0.35, 0.35), v = zz(80, 260); teil({ art: 'funke', x, y, vx: Math.cos(w) * v * e.blick, vy: -Math.sin(w) * v, l: zz(0.1, 0.3), m: 0.3, farbe: SPUR[art] || '#ffffff' }); }
    rauch(x, y, 9, 2);
  }
  const TEILE = { replikator: ['#38d9a9', '#0b7a5c', '#c3fae8'], rootkit: ['#1e2433', '#475569', '#ff6b6b'], server: ['#ffd43b', '#3a4256', '#7df9ff'], spieler: ['#c2452d', '#a53a26', '#d8694a'], spam: ['#fff3e0', '#ff9f43', '#c96f1a'], popup: ['#e7f5ff', '#4dabf7', '#1864ab'], bot: ['#a9e34b', '#5c7a1e', '#dbe4ee'], wurm: ['#d65cff', '#9a2fc4', '#7df9ff'], trojaner: ['#a86a3a', '#6b3f20', '#ff4757'], ransomware: ['#b3001b', '#5b0a16', '#c9ced6'] };
  function zerlegen(e) {
    const art = e.typ || 'spieler', g = e.gross ? 2 : 1;
    brocken(e.x, e.y - 16 * g, TEILE[art], 20 * g, 260, 1.5 * g);
    funken(e.x, e.y - 16 * g, e.farbe, 26 * g, 300); rauch(e.x, e.y - 12, 26 * g, 7);
    fx.ringe.push({ x: e.x, y: e.y - 14, r: 6, ziel: 85 * g, l: 0.6, m: 0.6, farbe: e.farbe });
    wackeln(7 * g);
  }
  function getroffen(e) { e.schmerz = 1; }
  function text(x, y, t, farbe, gross = 18) {
    fx.texte.forEach(q => { if (Math.abs(q.x - x) < 60 && Math.abs(q.y - y) < 20 && q.l > 1.1) y = q.y - 22; }); // nicht übereinander
    fx.texte.push({ x: Math.max(50, Math.min(B - 50, x)), y: Math.max(24, y), t, farbe, gross, l: 1.6 });
  }

  function update(dt) {
    const luft = G.wind * 60, weg = q => q.l > 0;
    for (const q of fx.teile) {
      q.l -= dt;
      if (q.art === 'rauch') { q.vx += luft * 0.5 * dt; q.vy *= 1 - dt; q.r += 14 * dt; }
      else q.vy += (q.art === 'brocken' ? 420 : 240) * dt;
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.art === 'brocken') {
        q.dreh += q.vd * dt;
        if (q.vy > 0 && q.y > top(q.x) - q.r) { q.y = top(q.x) - q.r; q.vy *= -0.35; q.vx *= 0.55; q.vd *= 0.5; } // hüpft am Boden
      }
    }
    fx.teile = fx.teile.filter(weg);
    for (const l of ['ringe', 'blitze', 'texte']) { fx[l].forEach(q => { q.l -= dt; }); fx[l] = fx[l].filter(weg); }
    fx.texte.forEach(q => { q.y -= 25 * dt; });
    fx.narben.forEach(n => { n.l = Math.max(0, n.l - dt); });
    fx.wackel = fx.wackel < 0.3 ? 0 : fx.wackel * Math.exp(-6 * dt);
    for (const b of fx.bits) { // Nullen und Einsen treiben mit dem Wind
      b.x += (luft * 1.6 + 3) * b.z * dt; b.y += Math.sin(b.x / 40) * 4 * dt;
      if (b.x < -20) b.x = B + 20; if (b.x > B + 20) b.x = -20;
    }
    const blickpunkt = G.geschosse.length ? G.geschosse[0].x : (G.dran === 'spieler' ? G.spieler.x : B * 0.6);
    fx.schieb += ((0.5 - blickpunkt / B) * 34 - fx.schieb) * Math.min(1, dt * 1.6);
    for (const e of G.einheiten) {
      e.rueck = Math.max(0, (e.rueck || 0) - dt * 5); e.schmerz = Math.max(0, (e.schmerz || 0) - dt * 2.5);
      if (e.hpBild === undefined) e.hpBild = e.hp;
      e.hpBild += (e.hp - e.hpBild) * Math.min(1, dt * 3);
      const b = Math.abs(e.x - (e.xAlt === undefined ? e.x : e.xAlt)); e.xAlt = e.x;
      e.gang = (e.gang || 0) + b; e.kriecht = b > 0 ? 1 : Math.max(0, (e.kriecht || 0) - dt * 4);
    }
  }

  // Rechner zu langsam? Dann einmalig auf sparsame Darstellung umschalten.
  function messen(ms) {
    if (sparsam || ms > 250) return;
    messung.summe += ms;
    if (++messung.n === 90) { if (messung.summe / 90 > 30) { sparsam = true; groesse(); } messung = { n: 0, summe: 0 }; }
  }

  // ── Figuren ── (Nullpunkt: Füße, Blick nach rechts; gespiegelt wird außerhalb)
  function rohr(e, laenge, dick, farbe, dunkel) {
    c.save(); c.translate(0, -14); c.rotate(-e.winkel * Math.PI / 180);
    const zurueck = e.rueck * 7;
    c.fillStyle = dunkel; rund(c, -2 - zurueck, -dick / 2 - 1, laenge + 2, dick + 2, 3); c.fill();
    c.fillStyle = farbe; c.fillRect(0 - zurueck, -dick / 2, laenge - 2, dick * 0.45);
    c.fillStyle = dunkel; c.fillRect(laenge - 5 - zurueck, -dick / 2 - 2, 5, dick + 4);
    c.fillStyle = farbe; c.fillRect(laenge - 4 - zurueck, -dick / 2 - 1, 3, dick + 2);
    c.restore();
  }
  function auge(x, y, r, farbe, t, boese) {
    const zu = Math.sin(t * 0.9 + 1) > 0.985;
    if (zu) { c.fillStyle = farbe; c.fillRect(x - r, y - 0.6, 2 * r, 1.2); return; }
    c.fillStyle = farbe; kreis(c, x, y, r); c.fill();
    c.fillStyle = '#0a0f1e'; kreis(c, x + r * 0.35, y, r * 0.5); c.fill();
    if (boese) { c.strokeStyle = boese; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x - r - 1, y - r - (x < 0 ? 1.5 : -0.5)); c.lineTo(x + r + 1, y - r + (x < 0 ? 0.8 : -1.5)); c.stroke(); }
  }

  // Kaufbare Designs (Ids wie in spielstand.js)
  const FLAMME = { normal: ['#ff6b1a', '#ffb03a', '#fff2b0'], blau: ['#1c7ed6', '#4dd2ff', '#e7fbff'], gruen: ['#2b8a3e', '#51e36b', '#e6ffe0'],
    lila: ['#7b2cbf', '#c77dff', '#f3e1ff'], stern: ['#ffd43b', '#fff3bf', '#ffffff'], schwarz: ['#0b0713', '#3b1f5c', '#b197fc'] };
  const STEIN = {
    normal: { fuge: '#4a1a14', loch: '#22100f', farben: ['#c2452d', '#b03d28', '#d0563a'], glanz: 0.14 },
    eis: { fuge: '#4d8fb3', loch: '#1d4a66', farben: ['#a9e2f7', '#8fd2ee', '#c8f0ff'], glanz: 0.5 },
    neon: { fuge: '#120a2a', loch: '#05030d', farben: ['#24124d', '#1c0e40', '#2f1866'], rand: '#e64bff', glanz: 0.2 },
    gold: { fuge: '#7a5200', loch: '#3b2800', farben: ['#ffcf33', '#f2b705', '#ffe07a'], glanz: 0.55 },
    stahl: { fuge: '#495057', loch: '#212529', farben: ['#adb5bd', '#98a2ab', '#c3cad1'], rand: '#6c757d', glanz: 0.45 },
    schach: { fuge: '#868e96', loch: '#495057', farben: ['#f8f9fa', '#212529', '#212529'], glanz: 0.2 },
    lava: { fuge: '#ff6b1a', loch: '#ffd43b', farben: ['#2b1410', '#3a1c15', '#241009'], glanz: 0.1 },
  };
  // hoch: so viel höher rückt das Namensschild · flamme, x: wo die Flamme herauskommt
  const HUT = {
    kappe: { hoch: 9, flamme: 11, x: 0, malen() {
      c.fillStyle = '#1c4fd8'; c.beginPath(); c.arc(0, -35, 14, Math.PI, 0); c.fill();
      c.fillStyle = '#12389e'; rund(c, -24, -37.5, 24, 4, 2); c.fill(); c.fillStyle = '#fff'; kreis(c, 0, -42, 3.6); c.fill(); c.fillStyle = '#1c4fd8'; c.fillRect(-0.8, -44.4, 1.6, 4.8); } },
    zauber: { hoch: 30, flamme: 33, x: 5, malen(t) {
      c.fillStyle = '#5f3dc4'; c.beginPath(); c.moveTo(-15, -35); c.quadraticCurveTo(-4, -50, 5, -68); c.quadraticCurveTo(8, -50, 15, -35); c.fill();
      c.fillStyle = '#4527a0'; c.beginPath(); c.ellipse(0, -35.5, 23, 4, 0, 0, 7); c.fill(); c.fillStyle = '#ffd43b'; c.fillRect(-13, -41, 26.5, 3);
      for (const [x, y, p] of [[-3, -46, 0], [5, -52, 2], [2, -59, 4]]) { const g = 1.3 + 0.7 * Math.sin(t * 3 + p); kreis(c, x, y, g); c.fill(); } } },
    krone: { hoch: 14, flamme: 8, x: 0, malen(t) {
      c.fillStyle = '#ffc914'; c.beginPath(); c.moveTo(-15, -35); c.lineTo(-17, -50); c.lineTo(-8.5, -42); c.lineTo(0, -52); c.lineTo(8.5, -42); c.lineTo(17, -50); c.lineTo(15, -35); c.closePath(); c.fill();
      c.strokeStyle = '#b37a00'; c.lineWidth = 1.2; c.stroke();
      for (const [x, f] of [[-9, '#e03131'], [0, '#22b8cf'], [9, '#e03131']]) { c.fillStyle = f; kreis(c, x, -39, 2); c.fill(); }
      if (Math.sin(t * 2) > 0.8) { c.fillStyle = '#fff'; kreis(c, -17, -50, 1.8); c.fill(); } } },
    lupe: { hoch: 10, flamme: 13, x: 0, malen() {
      c.fillStyle = '#8a6a43'; c.beginPath(); c.arc(0, -36, 14.5, Math.PI, 0); c.fill();
      c.strokeStyle = '#5c4326'; c.lineWidth = 1; for (const x of [-9, -3, 3, 9]) { c.beginPath(); c.moveTo(x, -36); c.lineTo(x * 0.7, -47.5); c.stroke(); }
      c.beginPath(); c.moveTo(-13, -41); c.lineTo(13, -41); c.stroke();
      c.fillStyle = '#6e5232'; c.beginPath(); c.ellipse(17, -35, 8, 3, 0.25, 0, 7); c.fill(); c.beginPath(); c.ellipse(-17, -35, 8, 3, -0.25, 0, 7); c.fill();
      c.fillStyle = '#c92a2a'; kreis(c, 0, -50, 2.4); c.fill(); } },
    helm: { hoch: 11, flamme: 14, x: 0, malen() {
      c.fillStyle = '#ffc107'; c.beginPath(); c.arc(0, -36, 15, Math.PI, 0); c.fill();
      c.fillStyle = '#e0a800'; rund(c, -21, -38, 42, 4, 2); c.fill(); c.fillStyle = '#fff3c4'; rund(c, -2.5, -51.5, 5, 14, 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-8, -44, 2, 4, 0.5, 0, 7); c.fill(); } },
    fuehler: { hoch: 20, flamme: 5, x: 0, malen(t) {
      c.fillStyle = '#c92a2a'; rund(c, -16, -39, 32, 5, 2.5); c.fill(); c.fillStyle = '#212529'; for (const x of [-10, 0, 10]) { kreis(c, x, -36.5, 1.6); c.fill(); }
      const n = Math.sin(t * 4) * 1.5; c.strokeStyle = '#212529'; c.lineWidth = 1.8;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(12 * s, -38); c.quadraticCurveTo(13 * s, -52, 19 * s + n, -56); c.stroke(); c.fillStyle = '#c92a2a'; kreis(c, 19 * s + n, -57, 3); c.fill(); } } },
    doktor: { hoch: 16, flamme: 16, x: 0, malen(t) {
      c.fillStyle = '#212529'; rund(c, -12, -43, 24, 8, 2); c.fill();
      c.fillStyle = '#343a40'; c.beginPath(); c.moveTo(0, -53); c.lineTo(23, -46); c.lineTo(0, -39.5); c.lineTo(-23, -46); c.closePath(); c.fill();
      const n = Math.sin(t * 2.5) * 1.5; c.strokeStyle = '#ffc914'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -46.5); c.lineTo(17, -44); c.lineTo(17 + n, -34); c.stroke();
      c.fillStyle = '#ffc914'; c.fillRect(15.5 + n, -35, 3, 6); kreis(c, 0, -46.5, 1.6); c.fill(); } },
  };

  const FIGUR = {
    spieler(e, t) {
      const kaputt = 1 - e.hp / e.max, d = e.design || S.design;
      const stein = STEIN[d.stein] || STEIN.normal, hut = HUT[d.hut];
      // Flamme auf der Mauer (bzw. aus dem Hut): wird kleiner, wenn die Firewall Schaden hat
      const f = (0.55 + 0.45 * e.hp / e.max) * (hut ? 0.8 : 1), oben = -32 - (hut ? hut.flamme : 0), fx0 = hut ? hut.x : 0;
      const farben = d.flamme === 'regenbogen' ? [0, 1, 2].map(i => `hsl(${(t * 90 + i * 70) % 360},95%,${55 + i * 12}%)`) : FLAMME[d.flamme] || FLAMME.normal;
      const flamme = () => [[8, 19], [5.5, 14], [3, 8]].forEach(([b, h], i) => {
        const w = fx0 + Math.sin(t * 9 + b) * 1.6, hh = (h + Math.sin(t * 13 + b) * 1.5) * f;
        c.fillStyle = farben[i]; c.beginPath(); c.moveTo(fx0 - b * f, oben);
        c.quadraticCurveTo(fx0 - b * f, oben - hh * 0.5, w, oben - hh); c.quadraticCurveTo(fx0 + b * f, oben - hh * 0.5, fx0 + b * f, oben); c.closePath(); c.fill();
      });
      flamme();
      // Ziegel mit Zinnen; herausgeschossene Ziegel fehlen
      c.fillStyle = stein.fuge; c.fillRect(-18, -30, 36, 30); for (const x of [-18, -5.5, 7]) c.fillRect(x, -36, 11, 7);
      let nr = 0;
      for (let r = 0; r < 5; r++) for (let x = -18 - (r % 2) * 5; x < 18; x += 10) {
        const l = Math.max(-18, x) + 0.6, re = Math.min(18, x + 10) - 0.6; nr++;
        if (re - l < 1) continue;
        const fehlt = (nr * 7) % 20 < kaputt * 13;
        c.fillStyle = fehlt ? stein.loch : stein.farben[(nr * 3 + r) % 3];
        c.fillRect(l, -6 * r - 5.4, re - l, 4.8);
        if (stein.rand && !fehlt) { c.strokeStyle = stein.rand; c.lineWidth = 0.7; c.strokeRect(l + 0.3, -6 * r - 5.1, re - l - 0.6, 4.2); }
      }
      c.fillStyle = stein.farben[2]; for (const x of [-18, -5.5, 7]) c.fillRect(x + 0.6, -35.4, 9.8, 5);
      c.fillStyle = `rgba(255,255,255,${stein.glanz})`; c.fillRect(-18, -36, 2, 36); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(14, -30, 4, 30);
      if (stein.glanz > 0.3) { const g = ((t * 0.35) % 1.6 - 0.3) * 44 - 18; c.save(); c.beginPath(); c.rect(-18, -30, 36, 30); c.clip(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(g, 0); c.lineTo(g + 6, 0); c.lineTo(g + 16, -30); c.lineTo(g + 10, -30); c.fill(); c.restore(); }
      if (hut) hut.malen(t);
      rohr(e, 27, 7, '#9ff5ff', '#1c5b6b');
      c.fillStyle = '#1c5b6b'; kreis(c, 0, -14, 6); c.fill(); c.fillStyle = '#7df9ff'; kreis(c, 0, -14, 2.6); c.fill();
      // Sehschlitz mit Augen (vor dem Rohr, damit es sie nie verdeckt)
      c.fillStyle = '#0a0f1e'; rund(c, -12, -29.5, 25, 8.5, 3); c.fill();
      auge(-4, -25.3, 3, '#7df9ff', t); auge(6, -25.3, 3, '#7df9ff', t);
      if (lv('schild')) { // 🔐 Verschlüsselung: Schutzkuppel
        c.strokeStyle = `rgba(125,249,255,${0.22 + 0.06 * Math.sin(t * 2) + e.schmerz * 0.6})`; c.lineWidth = 1 + lv('schild') * 0.7;
        c.beginPath(); c.arc(0, -12, 34, Math.PI * 1.02, Math.PI * 1.98); c.stroke();
      }
    },
    popup(e, t) {
      // Fenster, das an einem kleinen Propeller schwebt
      c.translate(0, Math.sin(t * 2.4 + e.x) * 2.5);
      c.strokeStyle = '#dbe4ee'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -33); c.lineTo(0, -38); c.stroke();
      const p = Math.sin(t * 40) * 13; c.strokeStyle = 'rgba(219,228,238,.8)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-p, -38); c.lineTo(p, -38); c.stroke();
      c.fillStyle = '#0b3a66'; rund(c, -22, -34, 44, 33, 4); c.fill();
      c.fillStyle = '#e7f5ff'; rund(c, -20.5, -32.5, 41, 30, 3); c.fill();
      c.fillStyle = '#339af0'; rund(c, -20.5, -32.5, 41, 7.5, 3); c.fill();
      c.fillStyle = '#e03131'; c.fillRect(-19, -31, 6, 4.5); // das X, das nie funktioniert (liegt nach dem Spiegeln rechts)
      c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.moveTo(-17.5, -30); c.lineTo(-14.5, -27.5); c.moveTo(-14.5, -30); c.lineTo(-17.5, -27.5); c.stroke();
      rohr(e, 25, 6, '#a5d8ff', '#1864ab');
      c.fillStyle = '#1864ab'; kreis(c, 0, -14, 4.6); c.fill();
      auge(-6, -20.5, 3.4, '#1864ab', t); auge(6, -20.5, 3.4, '#1864ab', t + 0.1);
      c.save(); c.scale(e.blick, 1); c.fillStyle = Math.sin(t * 5) > 0 ? '#e03131' : '#f08c00'; rund(c, -15, -10.5, 30, 7, 2); c.fill();
      c.fillStyle = '#fff'; c.font = 'bold 6px sans-serif'; c.textAlign = 'center'; c.fillText('GRATIS!', 0, -5); c.restore();
    },
    bot(e, t) {
      const lauf = e.kriecht ? Math.sin(e.gang * 0.5) * 3 : 0;
      c.fillStyle = '#495057'; c.fillRect(-7 + lauf, -5, 4, 5); c.fillRect(3 - lauf, -5, 4, 5);
      c.fillStyle = '#5c7a1e'; rund(c, -9, -17, 18, 13, 3); c.fill();
      rohr(e, 19, 4.5, '#d8f5a2', '#3f5a10');
      c.strokeStyle = '#ced4da'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -27); c.lineTo(0, -31); c.stroke();
      c.fillStyle = Math.sin(t * 6 + e.x) > 0 ? '#ff4757' : '#5b1a22'; kreis(c, 0, -31.5, 1.9); c.fill();
      c.fillStyle = '#a9e34b'; rund(c, -9, -28, 18, 12, 3.5); c.fill();
      c.fillStyle = '#16240a'; rund(c, -7, -25.5, 14, 6.5, 2); c.fill();
      c.fillStyle = '#ff6b6b'; kreis(c, -2.5 + Math.sin(t * 2 + e.x) * 2, -22.3, 1.7); c.fill(); kreis(c, 3 + Math.sin(t * 2 + e.x) * 2, -22.3, 1.7); c.fill();
    },
    spam(e, t) {
      // Kettenlaufwerk
      c.fillStyle = '#2b2f3f'; rund(c, -17, -8, 34, 8, 4); c.fill();
      c.fillStyle = '#6d748c'; for (const x of [-11, 0, 11]) { kreis(c, x, -4, 2.6); c.fill(); }
      const h = Math.sin(t * 3 + e.x) * 1.2; c.translate(0, h * 0.5);
      // Antenne
      c.strokeStyle = '#8a4b10'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-9, -32); c.lineTo(-12, -39); c.stroke();
      c.fillStyle = Math.sin(t * 7) > 0 ? '#ff4757' : '#7a1f28'; kreis(c, -12, -40, 2.2); c.fill();
      // Briefumschlag
      c.fillStyle = '#ffe9cc'; rund(c, -18, -33, 36, 26, 3); c.fill();
      c.fillStyle = '#ffcf94'; c.beginPath(); c.moveTo(-18, -8); c.lineTo(-2, -20); c.lineTo(2, -20); c.lineTo(18, -8); c.fill();
      c.fillStyle = '#ff9f43'; c.beginPath(); c.moveTo(-18, -32); c.lineTo(18, -32); c.lineTo(0, -16); c.fill();
      c.strokeStyle = '#a85a12'; c.lineWidth = 1.3; rund(c, -18, -33, 36, 26, 3); c.stroke();
      rohr(e, 25, 6, '#ffc078', '#8a4b10');
      c.fillStyle = '#c92a2a'; kreis(c, 0, -14, 4.6); c.fill();
      auge(-6, -27.5, 3.3, '#ffffff', t, '#7a3c05'); auge(5, -27.5, 3.3, '#ffffff', t + 0.1, '#7a3c05');
      // „ungelesen“
      c.fillStyle = '#e03131'; rund(c, -25, -36, 16, 9, 4.5); c.fill();
      c.save(); c.scale(e.blick, 1); c.fillStyle = '#fff'; c.font = 'bold 7px sans-serif'; c.textAlign = 'center'; c.fillText('99+', -17 * e.blick, -29); c.restore();
    },
    wurm(e, t) {
      // Glieder folgen dem Boden und schieben sich beim Kriechen wellenförmig vor
      const boden = (d) => Math.max(-16, Math.min(16, hoehe(e.x - d * e.blick) - e.y));
      for (let i = 6; i >= 1; i--) {
        const d = i * 7.5, welle = Math.max(0, Math.sin(e.gang * 0.22 - i * 1.05 + t * 1.5)) * (1.2 + e.kriecht * 6), r = 9.6 - i * 0.85;
        const y = boden(d) - r - welle;
        c.fillStyle = '#3d0f52'; kreis(c, -d, y, r + 1); c.fill();
        c.fillStyle = i % 2 ? '#b53be0' : '#d65cff'; kreis(c, -d, y, r); c.fill();
        c.fillStyle = 'rgba(255,255,255,.28)'; kreis(c, -d - 1, y - r * 0.45, r * 0.38); c.fill();
        c.fillStyle = '#7df9ff'; kreis(c, -d, y + r * 0.35, 1.3); c.fill();
      }
      const n = Math.sin(t * 2.2 + e.x) * 1.2;
      c.translate(0, n * 0.4);
      rohr(e, 23, 9, '#f0a6ff', '#5c1a7a'); // Rüssel
      c.fillStyle = '#3d0f52'; kreis(c, 0, -14, 12.5); c.fill();
      c.fillStyle = '#d65cff'; kreis(c, 0, -14, 11.5); c.fill();
      c.fillStyle = 'rgba(255,255,255,.25)'; kreis(c, -3, -19, 4.5); c.fill();
      c.strokeStyle = '#3d0f52'; c.lineWidth = 1.6; for (const x of [-4, 4]) { c.beginPath(); c.moveTo(x, -24); c.quadraticCurveTo(x, -30, x + 3 + n, -31); c.stroke(); c.fillStyle = '#7df9ff'; kreis(c, x + 3 + n, -31.5, 1.8); c.fill(); }
      auge(-1.5, -16.5, 3.8, '#ffffff', t, '#3d0f52'); auge(7, -16.5, 3.4, '#ffffff', t, '#3d0f52');
      c.strokeStyle = '#3d0f52'; c.lineWidth = 1.5; c.beginPath(); c.arc(3, -9.5, 3.5, 0.1, 2.6); c.stroke();
    },
    trojaner(e, t) {
      const holz = '#a86a3a', dunkel = '#5e3518', hell = '#c98a52';
      // Rollbrett
      c.fillStyle = dunkel; c.fillRect(-19, -8, 38, 3.5);
      for (const x of [-12, 12]) { c.fillStyle = '#2a170a'; kreis(c, x, -4, 4.4); c.fill(); c.strokeStyle = hell; c.lineWidth = 1.3; kreis(c, x, -4, 2.6); c.stroke(); }
      // Beine, Schweif
      c.fillStyle = holz; for (const x of [-14, -8, 5, 11]) c.fillRect(x, -14, 4, 7);
      c.strokeStyle = dunkel; c.lineWidth = 3; c.beginPath(); c.moveTo(-15, -26); c.quadraticCurveTo(-23, -25 + Math.sin(t * 2) * 2, -21, -13); c.stroke();
      // Rumpf aus Planken
      c.fillStyle = holz; rund(c, -17, -29, 33, 17, 5); c.fill();
      c.strokeStyle = dunkel; c.lineWidth = 1; for (const y of [-24.5, -20, -15.5]) { c.beginPath(); c.moveTo(-16, y); c.lineTo(15, y); c.stroke(); }
      // Hals und Kopf
      c.fillStyle = holz; c.beginPath(); c.moveTo(5, -25); c.lineTo(9, -43); c.lineTo(17, -44); c.lineTo(27, -36); c.lineTo(25, -31.5); c.lineTo(17, -34); c.lineTo(16, -20); c.closePath(); c.fill();
      c.strokeStyle = dunkel; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = dunkel; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(9 - i, -44 + i * 5); c.lineTo(2 - i, -41 + i * 5); c.lineTo(8 - i, -38 + i * 5); c.fill(); }
      c.fillStyle = hell; c.beginPath(); c.moveTo(11, -43); c.lineTo(12, -49); c.lineTo(16, -44); c.fill();
      c.fillStyle = '#ff4757'; kreis(c, 16, -39.5, 2.2); c.fill();
      // Hintertür: Luke, aus der jemand herausschaut
      c.fillStyle = '#1a0a08'; rund(c, -13, -27, 14, 11, 2); c.fill(); c.strokeStyle = '#ff4757'; c.lineWidth = 1; c.stroke();
      if (Math.sin(t * 0.8 + e.x) > -0.85) { c.fillStyle = '#ff4757'; kreis(c, -9, -21.5, 1.8); c.fill(); kreis(c, -4, -21.5, 1.8); c.fill(); }
      rohr(e, 26, 6, '#ff8c97', '#7a1f28');
      c.fillStyle = '#7a1f28'; kreis(c, 0, -14, 4.4); c.fill();
    },
    replikator(e, t) {
      // Zelle, die sich gleich teilt: Kurz vor der Kopie schnürt sie sich ein
      const bald = (e.alter || 0) % 2, w = Math.sin(t * 3 + e.x), q = bald ? 5 + 2 * Math.sin(t * 6) : 0;
      c.fillStyle = 'rgba(12,60,48,.9)'; for (const x of [-q, q]) { c.beginPath(); c.ellipse(x, -15, 15 + w, 15 - w, 0, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(56,217,169,.88)'; for (const x of [-q, q]) { c.beginPath(); c.ellipse(x, -15, 13.2 + w, 13.2 - w, 0, 0, 7); c.fill(); }
      c.strokeStyle = '#c3fae8'; c.lineWidth = 1.4;
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + t * 0.5, r = 15 + q * Math.abs(Math.cos(a)); c.beginPath(); c.moveTo(Math.cos(a) * r, -15 + Math.sin(a) * 14); c.lineTo(Math.cos(a) * (r + 4), -15 + Math.sin(a) * 18); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.3)'; kreis(c, -5 - q, -21, 3.6); c.fill();
      rohr(e, 22, 5.5, '#96f2d7', '#0b7a5c');
      c.fillStyle = '#0b7a5c'; kreis(c, 0, -14, 4.2); c.fill();
      auge(-5 - q * 0.6, -20, 3.2, '#ffffff', t, '#0b5c46'); auge(5 + q * 0.6, -20, 3.2, '#ffffff', t + 0.1, '#0b5c46');
    },
    rootkit(e, t) {
      if (e.tief) { // vergraben: nur Augen, Wurzeln und ein Rohr schauen aus der Erde
        c.fillStyle = '#0b1220'; c.beginPath(); c.ellipse(0, 0, 21, 9 + e.tief * 1.5, 0, Math.PI, 0); c.fill();
        c.fillStyle = '#1c4a55'; c.beginPath(); c.moveTo(-26, 2); c.quadraticCurveTo(-16, -9 - e.tief * 2, 0, -8 - e.tief * 2); c.quadraticCurveTo(16, -9 - e.tief * 2, 26, 2); c.fill();
        c.strokeStyle = '#e0a458'; c.lineWidth = 1.6; for (const x of [-19, -11, 12, 20]) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 2, -8, x + Math.sin(t * 1.5 + x) * 4, -13); c.stroke(); }
        c.save(); c.translate(0, 3); rohr(e, 21, 5, '#cbd5e1', '#334155'); c.restore();
        c.fillStyle = '#05080f'; rund(c, -11, -11, 22, 7, 3); c.fill();
        c.fillStyle = Math.sin(t * 1.3 + e.x) > 0.9 ? '#05080f' : '#ff6b6b'; kreis(c, -5, -7.5, 2); c.fill(); kreis(c, 5, -7.5, 2); c.fill();
        return;
      }
      const h = Math.sin(t * 2.6 + e.x);
      c.strokeStyle = '#e0a458'; c.lineWidth = 2.4; c.lineCap = 'round'; // Wurzeln als Beine
      for (const x of [-10, -4, 4, 10]) { c.beginPath(); c.moveTo(x * 0.7, -9); c.quadraticCurveTo(x * 1.3, -6, x * 1.7 + h, 0); c.stroke(); }
      c.lineCap = 'butt';
      c.fillStyle = '#05080f'; rund(c, -13, -35, 26, 28, 11); c.fill(); c.fillStyle = '#262f42'; rund(c, -11.8, -33.8, 23.6, 25.6, 10); c.fill();
      c.fillStyle = '#ff6b6b'; c.fillRect(-12, -33, 24, 3.6); // Stirnband
      c.beginPath(); c.moveTo(-11, -32); c.lineTo(-23, -34 + h * 2); c.lineTo(-21, -29 + h * 2); c.lineTo(-11, -30); c.fill();
      c.fillStyle = '#e8c9a0'; rund(c, -9.5, -27.5, 19, 7.5, 3); c.fill();
      auge(-4.5, -23.6, 2.6, '#ffffff', t, '#05080f'); auge(4.5, -23.6, 2.6, '#ffffff', t, '#05080f');
      rohr(e, 24, 5.5, '#cbd5e1', '#334155'); c.fillStyle = '#334155'; kreis(c, 0, -14, 4.2); c.fill();
      c.strokeStyle = '#94a3b8'; c.lineWidth = 2; c.beginPath(); c.moveTo(-9, -9); c.lineTo(-19, -26); c.stroke(); // Schwert auf dem Rücken
    },
    server(e, t) {
      c.fillStyle = '#10151f'; rund(c, -17, -41, 34, 41, 3); c.fill();
      c.fillStyle = '#3a4256'; rund(c, -15.5, -39.5, 31, 38, 2); c.fill();
      for (let i = 0; i < 4; i++) { const y = -37 + i * 9;
        c.fillStyle = '#1a2130'; c.fillRect(-13, y, 26, 7);
        for (let j = 0; j < 3; j++) { c.fillStyle = Math.sin(t * (4 + j * 1.7) + i * 2 + j) > 0 ? ['#ffd43b', '#2ee6d6', '#ff6b6b'][j] : '#2b3347'; c.fillRect(-11 + j * 4, y + 2.3, 2.6, 2.6); }
        c.fillStyle = '#566079'; c.fillRect(3, y + 2, 8, 1); c.fillRect(3, y + 4, 8, 1); }
      // Schüssel dreht sich und funkt
      c.strokeStyle = '#8b93a3'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -41); c.lineTo(0, -49); c.stroke();
      c.save(); c.translate(0, -51); c.rotate(-0.5 + Math.sin(t * 0.8) * 0.35);
      c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(0, 0, 11, -0.4, Math.PI - 0.4 + 0.8); c.fill(); c.fillStyle = '#8a6a00'; c.beginPath(); c.ellipse(0, -2.5, 10, 3.4, 0, 0, 7); c.fill();
      c.strokeStyle = '#fff3bf'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -10); c.stroke(); c.fillStyle = '#ff6b6b'; kreis(c, 0, -10.5, 1.8); c.fill(); c.restore();
    },
    ransomware(e, t) {
      const puls = 0.5 + 0.5 * Math.sin(t * 3);
      // Ketten an beiden Seiten
      for (const seite of [-1, 1]) for (let i = 0; i < 6; i++) {
        c.save(); c.translate(seite * (27 + i * 3.4 + Math.sin(t * 2 + i * 0.6) * 0.6 * i * 0.4), -34 + i * 5.6); c.rotate(seite * (i % 2 ? 0.2 : 1.1));
        c.strokeStyle = i % 2 ? '#8b93a3' : '#c9ced6'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 2.6, 4.2, 0, 0, 7); c.stroke(); c.restore();
      }
      // Bügel
      c.lineCap = 'round';
      for (const [b, f] of [[10, '#3a3f4b'], [7, '#aeb5c2'], [2, '#eef1f6']]) { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.moveTo(-15, -44); c.lineTo(-15, -52); c.arc(0, -52, 15, Math.PI, 0); c.lineTo(15, -44); c.stroke(); }
      c.lineCap = 'butt';
      // Schlosskörper
      const g = c.createLinearGradient(-28, -46, 28, 0); g.addColorStop(0, '#e0203c'); g.addColorStop(0.5, '#b3001b'); g.addColorStop(1, '#4a0410');
      c.fillStyle = '#2a0208'; rund(c, -29, -47, 58, 47, 9); c.fill();
      c.fillStyle = g; rund(c, -27, -45, 54, 43, 8); c.fill();
      c.fillStyle = 'rgba(255,255,255,.16)'; rund(c, -24, -43, 48, 5, 2.5); c.fill();
      c.fillStyle = '#5b0a16'; for (const [x, y] of [[-22, -7], [22, -7], [-22, -34], [22, -34]]) { kreis(c, x, y, 2); c.fill(); }
      // Maul mit Zähnen, darin die Kanone
      const auf = 5 + e.rueck * 5;
      c.fillStyle = '#1a0205'; rund(c, -17, -14 - auf, 34, 2 * auf, 4); c.fill();
      c.fillStyle = '#f4ead0'; for (let i = 0; i < 6; i++) { const x = -15 + i * 5.2; c.beginPath(); c.moveTo(x, -14 - auf); c.lineTo(x + 4.4, -14 - auf); c.lineTo(x + 2.2, -10 - auf); c.fill(); c.beginPath(); c.moveTo(x, -14 + auf); c.lineTo(x + 4.4, -14 + auf); c.lineTo(x + 2.2, -18 + auf); c.fill(); }
      rohr(e, 36, 10, '#c9ced6', '#2f3440');
      // Augen
      for (const x of [-11, 11]) { c.fillStyle = '#1a0205'; c.beginPath(); c.moveTo(x - 8, -33 - (x < 0 ? 3 : -3)); c.lineTo(x + 8, -33 - (x < 0 ? -3 : 3)); c.lineTo(x + 6, -23); c.lineTo(x - 6, -23); c.closePath(); c.fill();
        c.fillStyle = `rgb(255,${190 + puls * 60 | 0},60)`; kreis(c, x + 1.5, -26.5, 2.8); c.fill(); }
      // Lösegeld-Uhr
      c.save(); c.scale(e.blick, 1); c.fillStyle = '#120003'; rund(c, -19, -44, 38, 9, 2); c.fill();
      const rest = 3599 - Math.floor(t) % 3600;
      c.fillStyle = '#ff5a6e'; c.font = 'bold 8px Consolas, monospace'; c.textAlign = 'center'; c.fillText('00:' + String(Math.floor(rest / 60)).padStart(2, '0') + ':' + String(rest % 60).padStart(2, '0'), 0, -37); c.restore();
    },
  };

  function figurZeigen(e, t) {
    const art = e.typ || 'spieler', g = e.gross ? 2 : 1;
    // Schatten auf der Oberfläche
    c.fillStyle = `rgba(0,0,0,${e.schwebt ? 0.25 : 0.42})`; c.beginPath(); c.ellipse(e.x + 4, top(e.x) - 3, 19 * (e.gross ? 1.6 : art === 'bot' ? 0.6 : 1), 5, 0, 0, 7); c.fill();
    leuchten(e.x, e.y - 16 * g, 46 * (e.gross ? 1.6 : 1), e.farbe, 0.34 + e.schmerz * 0.5);
    c.save();
    c.translate(e.x + (e.schmerz ? Math.sin(t * 60) * 3 * e.schmerz : 0) - e.rueck * 2.5 * e.blick, e.y);
    c.scale(e.blick, 1);
    if (art !== 'spieler') c.scale(1 + e.schmerz * 0.12, 1 - e.schmerz * 0.14); // Mauern sind hart, Viren werden gestaucht
    FIGUR[art](e, t);
    c.restore();
    if (e.schmerz > 0.6) leuchten(e.x, e.y - 16 * g, 34 * g, '#ffffff', (e.schmerz - 0.6) * 1.6);
  }

  function schildZeigen(e, t) { // Name, Leben, Pfeil „ist dran“
    const y = e.y - HOCH[e.typ || 'spieler'] - 12 - (e.typ ? 0 : (HUT[S.design.hut] || { hoch: 0 }).hoch), b = e.gross ? 90 : 56;
    c.textAlign = 'center'; c.font = 'bold 12px system-ui, sans-serif'; c.lineWidth = 3; c.lineJoin = 'round';
    c.strokeStyle = 'rgba(4,8,20,.85)'; c.fillStyle = '#fff';
    // Beim Zielen zeigt ein Zeichen, ob die gewählte Waffe gegen diesen Virus gut ist
    const zeichen = e.typ && spielerAmZug() ? wirkIcon(wirkung(G.waffe, e)) : '';
    const name = `${zeichen} ${e.name} ${Math.ceil(e.hp)}`.trim(); c.strokeText(name, e.x, y - 4); c.fillText(name, e.x, y - 4);
    if (e.typ === 'replikator' && lebend('virus').length < MAX_VIREN && G.kopien < MAX_KOPIEN) {
      const z = (e.alter || 0) % 2 ? '×2 gleich!' : '×2 in 2 Runden'; c.font = 'bold 11px system-ui, sans-serif'; c.strokeText(z, e.x, y - 19); c.fillStyle = '#96f2d7'; c.fillText(z, e.x, y - 19); c.fillStyle = '#fff';
    }
    c.fillStyle = 'rgba(4,8,20,.85)'; rund(c, e.x - b / 2 - 1, y - 1, b + 2, 7, 3.5); c.fill();
    if (e.hpBild > e.hp) { c.fillStyle = '#fff'; rund(c, e.x - b / 2, y, b * e.hpBild / e.max, 5, 2.5); c.fill(); }
    c.fillStyle = e.team === 'spieler' ? '#2ee6d6' : '#ff4757'; rund(c, e.x - b / 2, y, b * Math.min(e.hp, e.hpBild) / e.max, 5, 2.5); c.fill();
    if (istDran(e)) { const py = y - 22 + Math.sin(t * 5) * 3; c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(e.x - 6, py - 7); c.lineTo(e.x + 6, py - 7); c.lineTo(e.x, py + 1); c.fill(); }
  }

  // ── Geschosse: jede Waffe sieht anders aus ──
  // Spur des letzten Schusses: zum Nachbessern von Winkel und Kraft
  function bahnZeigen(b) {
    if (b.pkte.length < 2) return;
    c.strokeStyle = 'rgba(255,209,102,.5)'; c.lineWidth = 1.8; c.setLineDash([3, 8]); c.lineCap = 'round';
    c.beginPath(); b.pkte.forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); c.setLineDash([]); c.lineCap = 'butt';
    const [x, y] = b.pkte[b.pkte.length - 1];
    if (x > 0 && x < B) { c.lineWidth = 3; c.strokeStyle = 'rgba(255,209,102,.85)'; c.beginPath(); c.moveTo(x - 6, y - 6); c.lineTo(x + 6, y + 6); c.moveTo(x + 6, y - 6); c.lineTo(x - 6, y + 6); c.stroke(); }
    const h = b.pkte.reduce((a, p) => p[1] < a[1] ? p : a); // Beschriftung am höchsten Punkt
    const t = `letzter Schuss: ${Math.round(b.winkel)}° · Kraft ${Math.round(b.kraft)}`;
    c.font = '600 12px system-ui, sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(4,8,20,.8)';
    const tx = Math.max(110, Math.min(B - 110, h[0])), ty = Math.max(58, h[1] - 10); c.strokeText(t, tx, ty); c.fillStyle = '#ffd166'; c.fillText(t, tx, ty);
  }

  // 🛰️ Funkverbindung vom Kontrollserver zu seinen Viren
  function befehleZeigen(t) {
    const viren = lebend('virus'), sv = viren.find(e => e.typ === 'server'); if (!sv || G.schlaf) return;
    c.strokeStyle = 'rgba(255,212,59,.55)'; c.lineWidth = 1.6; c.setLineDash([4, 9]); c.lineDashOffset = -t * 40;
    for (const e of viren) if (e !== sv) { const x1 = sv.x, y1 = sv.y - 56, x2 = e.x, y2 = e.y - HOCH[e.typ] * 0.6; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 70, x2, y2); c.stroke(); }
    c.setLineDash([]);
  }

  function geschossZeigen(g, t) {
    const art = g.waffe.id || g.von.typ, farbe = SPUR[art];
    const sp = g.spur || (g.spur = []); sp.push([g.x, g.y]); if (sp.length > 26) sp.shift();
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.strokeStyle = farbe;
    const dick = art === 'ransomware' ? 11 : art === 'bombe' ? 8 : g.geteilt ? 4 : 5.5;
    for (let i = 1; i < sp.length; i++) { c.globalAlpha = 0.5 * i / sp.length; c.lineWidth = dick * i / sp.length; c.beginPath(); c.moveTo(...sp[i - 1]); c.lineTo(...sp[i]); c.stroke(); }
    c.globalAlpha = 1; c.lineCap = 'butt'; c.globalCompositeOperation = 'source-over';
    leuchten(g.x, g.y, dick * 3.2, farbe, 0.8);
    c.save(); c.translate(g.x, g.y);
    const w = Math.atan2(g.vy, g.vx);
    if (art === 'ping') { c.rotate(w + Math.PI / 4); c.fillStyle = '#e8feff'; c.fillRect(-4, -4, 8, 8); c.fillStyle = '#22b8cf'; c.fillRect(-2, -2, 4, 4); }
    else if (art === 'bombe') {
      c.rotate(t * 7); c.fillStyle = '#10131f'; kreis(c, 0, 0, 7.5); c.fill(); c.strokeStyle = '#5c6780'; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.4)'; kreis(c, -2.5, -2.5, 1.9); c.fill(); c.strokeStyle = '#d9b38c'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(2, -11, 5, -11); c.stroke();
      c.fillStyle = Math.random() < 0.5 ? '#fff2b0' : '#ff922b'; kreis(c, 5.5, -11, 2.6); c.fill();
      if (Math.random() < 0.5) rauch(g.x, g.y, 6, 1);
    }
    else if (art === 'salve') { c.rotate(w); c.fillStyle = '#d3f9d8'; c.beginPath(); c.moveTo(8, 0); c.lineTo(-4, -4.5); c.lineTo(-1.5, 0); c.lineTo(-4, 4.5); c.fill(); }
    else if (art === 'zuender') { // Kreis zeigt, ab wann „virus_nah“ gilt
      c.strokeStyle = 'rgba(255,209,102,.55)'; c.lineWidth = 1.3; c.setLineDash([5, 5]); c.lineDashOffset = -t * 30; kreis(c, 0, 0, g.waffe.nah); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#4a3a10'; kreis(c, 0, 0, 6); c.fill(); c.fillStyle = Math.sin(t * 25) > 0 ? '#fff2b0' : '#ff922b'; kreis(c, 0, 0, 3.4); c.fill();
    }
    else if (art === 'cluster') { c.rotate(g.geteilt ? 0 : w); const r = g.geteilt ? 4.5 : 8; c.fillStyle = '#5f3dc4'; rund(c, -r, -r * 0.75, 2 * r, r * 1.5, 2); c.fill(); c.strokeStyle = '#e5dbff'; c.lineWidth = 1.2; c.stroke(); }
    else if (art === 'hopser') { c.rotate(Math.sin(t * 10) * 0.3); c.fillStyle = '#c2255c'; kreis(c, 0, 0, 7); c.fill(); c.fillStyle = '#ffdeeb'; kreis(c, 0, 0, 4.6); c.fill(); c.fillStyle = '#c2255c'; c.font = 'bold 8px Consolas, monospace'; c.textAlign = 'center'; c.fillText('∞', 0, 2.8); }
    else if (art === 'rakete') { c.rotate(w); c.fillStyle = Math.random() < 0.5 ? '#ffd43b' : '#ff922b'; c.beginPath(); c.moveTo(-9, -3); c.lineTo(-16 - Math.random() * 5, 0); c.lineTo(-9, 3); c.fill();
      c.fillStyle = '#0b7285'; c.beginPath(); c.moveTo(-10, -7); c.lineTo(-3, -3); c.lineTo(-3, 3); c.lineTo(-10, 7); c.fill(); c.fillStyle = '#e3fafc'; c.beginPath(); c.moveTo(11, 0); c.quadraticCurveTo(6, -4.5, -9, -4); c.lineTo(-9, 4); c.quadraticCurveTo(6, 4.5, 11, 0); c.fill(); c.fillStyle = '#e03131'; kreis(c, 4, 0, 1.8); c.fill(); }
    else if (art === 'popup') { c.rotate(Math.sin(t * 9) * 0.25); c.fillStyle = '#e7f5ff'; c.fillRect(-8, -6, 16, 12); c.fillStyle = '#339af0'; c.fillRect(-8, -6, 16, 3.5); c.fillStyle = '#e03131'; c.fillRect(4.5, -5.5, 3, 2.5); c.strokeStyle = '#1864ab'; c.lineWidth = 1; c.strokeRect(-8, -6, 16, 12); }
    else if (art === 'bot') { c.fillStyle = '#f4fce3'; kreis(c, 0, 0, 3.6); c.fill(); c.fillStyle = '#74b816'; kreis(c, 0, 0, 1.8); c.fill(); }
    else if (art === 'spam') { c.rotate(Math.sin(t * 14) * 0.5); c.fillStyle = '#fff3e0'; c.fillRect(-6.5, -4.5, 13, 9); c.strokeStyle = '#c96f1a'; c.lineWidth = 1.2; c.strokeRect(-6.5, -4.5, 13, 9); c.beginPath(); c.moveTo(-6.5, -4.5); c.lineTo(0, 1); c.lineTo(6.5, -4.5); c.stroke(); }
    else if (art === 'wurm') { c.rotate(t * 9); for (let i = 0; i < 3; i++) { c.rotate(2.09); c.strokeStyle = '#f0a6ff'; c.lineWidth = 2; c.beginPath(); c.arc(3.5, 0, 4.5, 0, 2.6); c.stroke(); } c.fillStyle = '#1a0526'; kreis(c, 0, 0, 3.5); c.fill(); }
    else if (art === 'trojaner') { c.rotate(w); c.fillStyle = '#5e3518'; rund(c, -7, -5, 14, 10, 2); c.fill(); c.strokeStyle = '#ff8c97'; c.lineWidth = 1.3; c.stroke(); c.fillStyle = '#ff4757'; kreis(c, 3.5, 0, 1.7); c.fill(); }
    else if (art === 'replikator') { const w2 = Math.sin(t * 12) * 1.5; c.fillStyle = '#0b7a5c'; kreis(c, -3 - w2, 0, 5); c.fill(); kreis(c, 3 + w2, 0, 5); c.fill(); c.fillStyle = '#96f2d7'; kreis(c, -3 - w2, 0, 2.6); c.fill(); kreis(c, 3 + w2, 0, 2.6); c.fill(); }
    else if (art === 'rootkit') { c.rotate(t * 16); c.fillStyle = '#e2e8f0'; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, -2.5); c.lineTo(9, 0); c.lineTo(0, 2.5); c.fill(); } c.fillStyle = '#1e2433'; kreis(c, 0, 0, 2); c.fill(); }
    else { c.rotate(Math.sin(t * 8) * 0.4); c.strokeStyle = '#c9ced6'; c.lineWidth = 3; c.beginPath(); c.arc(0, -6, 6, Math.PI, 0); c.stroke(); c.fillStyle = '#b3001b'; rund(c, -10, -6, 20, 16, 3); c.fill(); c.strokeStyle = '#ff8c97'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#1a0205'; kreis(c, 0, 0, 2.6); c.fill(); c.fillRect(-1.2, 0, 2.4, 6); }
    c.restore();
    // Schleife und Liste sichtbar machen: Zählvariable bzw. Index am Geschoss
    const nr = art === 'salve' ? `i = ${g.nr}` : g.geteilt ? `[${g.nr}]` : art === 'hopser' ? `energie = ${g.energie}` : g.ziel ? `viren["${g.ziel.name}"]` : '';
    if (g.ziel && g.ziel.hp > 0) { // Fadenkreuz auf dem nachgeschlagenen Virus
      const z = g.ziel, q = 22 + Math.sin(t * 12) * 2; c.strokeStyle = '#63e6ff'; c.lineWidth = 1.6; kreis(c, z.x, z.y - 14, q); c.stroke();
      c.beginPath(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(z.x + dx * (q - 5), z.y - 14 + dy * (q - 5)); c.lineTo(z.x + dx * (q + 5), z.y - 14 + dy * (q + 5)); } c.stroke();
    }
    if (nr) { c.font = 'bold 12px Consolas, monospace'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(4,8,20,.8)'; c.strokeText(nr, g.x, g.y - 12); c.fillStyle = farbe; c.fillText(nr, g.x, g.y - 12); }
  }

  // ── Alles zeichnen ──
  function zeichnen() {
    const t = performance.now() / 1000;
    if (bodenAlt) { ebenen.boden = ebene(k => bodenMalen(k)); bodenAlt = false; schmutz = []; }
    for (const [a, b] of schmutz.splice(0)) bodenErneuern(ebenen.boden.getContext('2d'), a, b);
    const wx = fx.wackel * (Math.random() * 2 - 1) * s, wy = fx.wackel * (Math.random() * 2 - 1) * s;
    c.setTransform(s, 0, 0, s, ox, oy);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';

    // Hintergrund: ferne Ebenen verschieben sich weniger als nahe
    const nah = wenigBewegung.matches ? 0 : fx.schieb;
    ebeneZeigen(ebenen.himmel, nah * 0.35);
    for (const l of deko.lampen) { const a = 0.5 + 0.5 * Math.sin(t * l.v + l.p); if (a > 0.3) leuchten(l.x + nah * 0.35, l.y, 7, l.farbe, a * 0.8); }
    ebeneZeigen(ebenen.bahnen, nah);
    if (!sparsam) for (const q of deko.pakete) {
      const f = ((q.ort + t * q.v) % 1) * (q.p.length - 1), i = Math.floor(f), a = q.p[i], b = q.p[i + 1];
      leuchten(a[0] + (b[0] - a[0]) * (f - i) + nah, a[1] + (b[1] - a[1]) * (f - i), 8, q.farbe, 0.75);
    }
    c.font = '11px Consolas, monospace'; c.textAlign = 'center'; c.fillStyle = '#9fd8ff';
    for (const b of fx.bits) { c.globalAlpha = 0.1 + 0.18 * b.z; c.fillText(b.t, b.x, b.y); }
    c.globalAlpha = 1;

    c.setTransform(s, 0, 0, s, ox + wx, oy + wy);
    ebeneZeigen(ebenen.boden);
    for (const n of fx.narben) if (n.l > 0) leuchten(n.x, n.y + n.r * 0.5, n.r * 1.1, '#ff7a1a', n.l * 0.3); // Krater glühen nach

    const sp = G.spieler;
    if (spielerAmZug() && G.bahn) bahnZeigen(G.bahn);
    // Zielhilfe
    if (spielerAmZug() && zielhilfeStufe()) {
      const b = flugbahn(sp, sp.winkel, sp.kraft, sp.blick, [0, 0.35, 0.7, 1.2][zielhilfeStufe()]);
      b.forEach(([x, y], i) => { if (i % 4 === 0 && i > 3) { c.fillStyle = `rgba(125,249,255,${0.95 - 0.6 * i / b.length})`; kreis(c, x, y, 2.4); c.fill(); } });
    }

    const lebende = G.einheiten.filter(e => e.hp > 0);
    befehleZeigen(t);
    lebende.forEach(e => figurZeigen(e, t));
    lebende.forEach(e => schildZeigen(e, t));
    c.font = '18px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff';
    if (G.schlaf) lebende.forEach(e => { if (e.typ) c.fillText('💤', e.x + 24, e.y - 30 + Math.sin(t * 2 + e.x) * 3); });
    if (G.tarnung) c.fillText('🕶️', sp.x + 30, sp.y - 34);
    if (spielerAmZug()) { // Kraftanzeige
      c.fillStyle = 'rgba(4,8,20,.85)'; rund(c, sp.x - 29, sp.y + 7, 58, 7, 3.5); c.fill();
      c.fillStyle = `hsl(${50 - sp.kraft * 0.4},100%,62%)`; rund(c, sp.x - 28, sp.y + 8, 56 * sp.kraft / 100, 5, 2.5); c.fill();
    }

    for (const q of fx.teile) if (q.art === 'rauch') { const a = q.l / q.m; c.globalAlpha = 0.3 * a; c.drawImage(schein('#6b7488'), q.x - q.r * 1.6, q.y - q.r * 1.6, q.r * 3.2, q.r * 3.2); }
    c.globalAlpha = 1;
    for (const q of fx.teile) if (q.art === 'brocken') { c.globalAlpha = Math.min(1, q.l * 2.5); c.save(); c.translate(q.x, q.y); c.rotate(q.dreh); c.fillStyle = q.farbe; c.fillRect(-q.r, -q.r * 0.7, 2 * q.r, 1.4 * q.r); c.restore(); }
    c.globalAlpha = 1;
    G.geschosse.forEach(g => geschossZeigen(g, t));
    c.globalCompositeOperation = 'lighter'; c.lineWidth = 2;
    for (const q of fx.teile) if (q.art === 'funke') { c.globalAlpha = Math.min(1, q.l * 3); c.strokeStyle = q.farbe; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * 0.035, q.y - q.vy * 0.035); c.stroke(); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    for (const q of fx.blitze) { const a = q.l / q.m; leuchten(q.x, q.y, q.r * (1.25 - 0.4 * a), '#ff8a2b', a); leuchten(q.x, q.y, q.r * 0.55, '#fff4d6', a); }
    for (const q of fx.ringe) { const a = q.l / q.m, f = 1 - a * a; c.globalAlpha = a * 0.85; c.strokeStyle = q.farbe; c.lineWidth = 1 + 5 * a; kreis(c, q.x, q.y, q.r + (q.ziel - q.r) * f); c.stroke(); }
    c.globalAlpha = 1;

    c.textAlign = 'center'; c.lineJoin = 'round';
    for (const q of fx.texte) {
      const gr = q.gross * (1 + Math.max(0, q.l - 1.4) * 2.5);
      c.globalAlpha = Math.min(1, q.l * 1.4); c.font = `800 ${gr}px system-ui, sans-serif`;
      c.lineWidth = 4; c.strokeStyle = 'rgba(4,8,20,.85)'; c.strokeText(q.t, q.x, q.y); c.fillStyle = q.farbe; c.fillText(q.t, q.x, q.y);
    }
    c.globalAlpha = 1;

    // Titel oben links, unabhängig vom Wackeln
    c.setTransform(cv.width / cv.clientWidth, 0, 0, cv.width / cv.clientWidth, 0, 0);
    c.textAlign = 'left'; c.font = 'bold 18px system-ui, sans-serif'; c.fillStyle = 'rgba(255,255,255,.9)'; c.fillText('⚠️ ' + G.k.angriff, 16, 32);
  }

  // Anprobe im Laden: Firewall mit einem Design auf eine eigene kleine Leinwand malen
  function vorschau(leinwand, design) {
    if (!leinwand) return;
    const alt = c; c = leinwand.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, leinwand.height); g.addColorStop(0, '#0a1433'); g.addColorStop(1, '#17606a');
    c.fillStyle = g; c.fillRect(0, 0, leinwand.width, leinwand.height);
    c.setTransform(2.2, 0, 0, 2.2, leinwand.width / 2, leinwand.height - 14);
    FIGUR.spieler({ hp: 1, max: 1, winkel: 35, rueck: 0, schmerz: 0, blick: 1, design }, 1.2);
    c = alt;
  }

  // Fenster oder Bedienleiste ändern ihre Größe
  let letzte = '';
  const waechter = new ResizeObserver(() => {
    if (!G) return;
    const p = platz(), k = p.b + 'x' + p.h;
    if (k !== letzte) { letzte = k; groesse(); }
  });
  return { start, groesse, platz, update, zeichnen, messen, vorschau, knall, muendung, zerlegen, getroffen, text, funken };
})();
