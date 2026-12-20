// Angriff: Rundenkampf auf dem Desktop. Waffe wählen, Winkel und Kraft einstellen, feuern – dann sind die Viren dran.
// Teams sind allgemein gehalten ('spieler' / 'virus'), damit später ein 2-Spieler-Modus dazukommen kann.

const GEGNER_TYPEN = {
  spam: { name: 'Spam-Bot', icon: '✉️', hp: 50, farbe: '#ff9f43', ungenau: 3, laufen: 0,
    waffe: { name: 'Spamflut', schaden: 12, radius: 22, anzahl: 2 } },
  wurm: { name: 'Wurm', icon: '🐛', hp: 70, farbe: '#d65cff', ungenau: 1, laufen: 110,
    waffe: { name: 'Wurmloch', schaden: 22, radius: 30 } },
  trojaner: { name: 'Trojaner', icon: '🐴', hp: 70, farbe: '#ff4757', ungenau: -2, laufen: 40,
    waffe: { name: 'Hintertür', schaden: 24, radius: 34 } },
  ransomware: { name: 'Ransomware', icon: '🔒', hp: 200, farbe: '#b3001b', ungenau: 0, laufen: 0, gross: true,
    waffe: { name: 'Verschlüsselungsbombe', schaden: 38, radius: 60 } },
};

const GRAV = 320;
let VMAX = 820; // wird beim Start an die Bildschirmbreite angepasst (Kraft 100 bei 45° ≈ ganze Breite)
let B = 960, H = 600;
let G = null;
const tasten = {};

addEventListener('keydown', e => {
  if (!G || G.ende || document.activeElement && ['TEXTAREA', 'INPUT'].includes(document.activeElement.tagName) && document.activeElement.type !== 'range') return;
  const k = e.key.toLowerCase();
  tasten[k] = true;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === ' ' && spielerAmZug()) feuern();
  // Pfeiltasten: jeder Druck (auch gedrückt halten = Tastenwiederholung) ändert um 1
  if (spielerAmZug() && k.startsWith('arrow')) {
    const s = G.spieler;
    if (k === 'arrowup') s.winkel = Math.min(90, Math.round(s.winkel) + 1);
    if (k === 'arrowdown') s.winkel = Math.max(0, Math.round(s.winkel) - 1);
    if (k === 'arrowright') s.kraft = Math.min(100, Math.round(s.kraft) + 1);
    if (k === 'arrowleft') s.kraft = Math.max(10, Math.round(s.kraft) - 1);
    reglerSetzen();
  }
  // Zifferntasten 1–9 und 0: Waffe wählen
  if (/^[0-9]$/.test(k) && spielerAmZug()) {
    const b = document.querySelectorAll('#k-waffen button')[k === '0' ? 9 : +k - 1];
    if (b) b.click();
  }
});
addEventListener('keyup', e => { tasten[e.key.toLowerCase()] = false; });

// ── Gelände (Höhenkarte: top[x] = y der Oberfläche) ──
// Nach jeder Niederlage im selben Angriff wird das Gelände flacher (höchstens um die Hälfte)
function gelaendeErzeugen() {
  const t = new Float32Array(B), a = [], basis = H * 0.62, flach = 1 - 0.25 * Math.min(2, S.versuche[S.schritt] || 0);
  for (let i = 0; i < 4; i++) a.push([Math.random() * 6.3, (1 + i * 1.7 + Math.random()) * Math.PI * 2 / B, flach * H * (0.09 / (i + 1))]);
  for (let x = 0; x < B; x++) t[x] = basis + a.reduce((s, [p, f, h]) => s + Math.sin(x * f + p) * h, 0);
  return t;
}
function hoehe(x) { x = Math.round(x); return x < 0 || x >= B ? H + 100 : G.top[x]; }
function ebnen(x, breite) {
  const y = hoehe(x);
  for (let i = -breite; i <= breite; i++) { const xi = Math.round(x + i); if (xi >= 0 && xi < B) G.top[xi] = y; }
}
// Die Firewall läuft nicht. Damit sie nie hinter einem riesigen Berg festsitzt:
// Gelände vor ihr darf höchstens 40 px über ihrer Höhe liegen (weich auslaufend).
function freieSchussbahn(sp) {
  const y0 = hoehe(sp.x), bis = Math.min(B - 1, Math.round(sp.x + B * 0.22));
  for (let x = Math.round(sp.x); x <= bis; x++) {
    const anteil = (x - sp.x) / (bis - sp.x);          // 0 nah, 1 fern
    const grenze = y0 - 8 - anteil * anteil * H * 0.3; // nah fast eben, weiter weg darf es höher sein
    if (G.top[x] < grenze) G.top[x] = grenze;
  }
  // Firewall leicht erhöht hinstellen, damit flache Schüsse möglich sind
  for (let x = 0; x <= Math.round(sp.x + 16); x++) G.top[x] = Math.min(G.top[x], y0);
}
// 🧱 Firewall-Mauer: Erdwall direkt vor der Firewall, fängt flache Schüsse ab
// Eigene Schüsse fliegen durch die Mauer hindurch (sie ist ja deine): G.mauerBoden merkt sich den Boden ohne Mauer.
function mauerBauen(sp, stufe) {
  const mitte = sp.x + 48, hoch = 25 + 18 * stufe, breite = 10 + 2 * stufe;
  G.mauerBoden = {};
  for (let x = Math.round(mitte - breite); x <= Math.round(mitte + breite); x++) {
    G.mauerBoden[x] = G.top[x];
    const rund = Math.min(1, 1.8 * Math.cos((x - mitte) / breite * Math.PI / 2)); // Mauer mit flacher Krone
    G.top[x] = Math.min(G.top[x], hoehe(sp.x) - hoch * rund);
  }
}
// Krater dürfen nicht beliebig tief werden: unter der Firewall höchstens 6 px, sonst höchstens 45 px unter dem Anfangsgelände.
// So sinkt niemand in eine Grube, aus der man nicht mehr herausschießen (oder in die man nicht mehr hineintreffen) kann.
function krater(cx, cy, r) {
  for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(B - 1, Math.ceil(cx + r)); x++) {
    const dy = Math.sqrt(Math.max(0, r * r - (x - cx) * (x - cx)));
    const grenze = G.top0 ? G.top0[x] + (Math.abs(x - G.spieler.x) < 32 ? 6 : 45) : H - 12;
    if (cy + dy > G.top[x]) G.top[x] = Math.min(H - 12, grenze, Math.max(G.top[x], cy + dy));
    if (G.mauerBoden && G.mauerBoden[x] !== undefined) G.mauerBoden[x] = Math.max(G.mauerBoden[x], Math.min(H - 12, grenze, cy + dy));
  }
}
// Boden für ein Geschoss: eigene Schüsse ignorieren die eigene Mauer
function bodenFuer(g, x) {
  const xi = Math.round(x), t = hoehe(x);
  return g.von.team === 'spieler' && G.mauerBoden && G.mauerBoden[xi] !== undefined ? Math.max(t, G.mauerBoden[xi]) : t;
}
// Wind: ganze Stufen (−3 … 3), bleibt drei Runden gleich, dann dreht er höchstens um eine Stufe
function windSetzen(stufe) { G.windStufe = stufe; G.wind = stufe * 0.25; }

// ── Start ──
function angriffStarten() {
  const k = aktSchritt(); if (!k || !k.angriff) return;
  document.querySelectorAll('.fenster.offen').forEach(f => f.classList.remove('offen'));
  taskleisteZeigen();
  const cv = document.getElementById('spielfeld');
  cv.hidden = false; document.getElementById('kampf-panel').hidden = false;
  document.getElementById('icons').hidden = true;
  B = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight;
  VMAX = Math.sqrt(B * GRAV * 1.1); // Kraft 100 bei 45° ≈ etwas mehr als die ganze Breite, 1 Kraftpunkt ≈ 1 % der Breite

  G = { k, staerke: k.staerke || 1, einheiten: [], geschosse: [], warteschuesse: [], partikel: [], texte: [],
    wind: 0, zug: -1, phase: 'start', pause: 0, ende: false, waffe: 'ping', munition: {} };
  G.top = gelaendeErzeugen();
  // 🔋 Turbo-Akku: +1 Schuss je Stufe für jede gekaufte Spezialwaffe
  let akku = 4 * lv('akku'); // +1 Schuss für bis zu 4 Spezialwaffen
  WAFFEN.forEach(wf => { G.munition[wf.id] = !wf.max ? Infinity : lv(wf.id) ? lv(wf.id) + (akku-- > 0 ? 1 : 0) : 0; });
  G.sandbox = lv('sandbox'); G.backupBenutzt = false; G.marker = null;

  const maxHp = 100 + 25 * lv('speicher');
  const sp = { team: 'spieler', name: 'Firewall', icon: '🔥', farbe: '#0ff', x: B * 0.12, hp: maxHp, max: maxHp, blick: 1, winkel: 45, kraft: 60 };
  G.einheiten.push(sp); G.spieler = sp;
  k.gegner.forEach((typ, i) => {
    const T = GEGNER_TYPEN[typ], n = k.gegner.length;
    const x = B * (n === 1 ? 0.82 : 0.6 + 0.32 * i / (n - 1));
    G.einheiten.push({ team: 'virus', typ, name: T.name, icon: T.icon, farbe: T.farbe, x, hp: T.hp, max: T.hp, blick: -1, winkel: 45, kraft: 60, gross: T.gross });
  });
  G.einheiten.forEach(e => { ebnen(e.x, 14); e.y = hoehe(e.x); e.vy = 0; });
  freieSchussbahn(sp);
  if (lv('mauer')) mauerBauen(sp, lv('mauer'));
  sp.y = hoehe(sp.x);
  G.top0 = Float32Array.from(G.top);
  const wmax = Math.max(0, G.staerke - 1);
  windSetzen(Math.round((Math.random() * 2 - 1) * wmax)); G.windRunden = 0;

  waffenLeisteZeigen();
  naechsterZug();
  let letzt = performance.now();
  const meinG = G;
  const schritt = (jetzt) => {
    if (G !== meinG) return;
    const dt = Math.min(0.033, (jetzt - letzt) / 1000); letzt = jetzt;
    if (!G.ende) kampfUpdate(dt);
    kampfZeichnen();
    requestAnimationFrame(schritt);
  };
  requestAnimationFrame(schritt);
}

function lebend(team) { return G.einheiten.filter(e => e.hp > 0 && (!team || e.team === team)); }
function amZug() { return G.einheiten[G.zug]; }
function spielerAmZug() { return G && !G.ende && G.phase === 'zielen' && amZug() && amZug().team === 'spieler'; }

function naechsterZug() {
  if (!lebend('virus').length) return kampfEnde(true);
  if (!lebend('spieler').length) return kampfEnde(false);
  do { G.zug = (G.zug + 1) % G.einheiten.length; } while (G.einheiten[G.zug].hp <= 0);
  const e = amZug();
  // Wind erst ab Stärke 2; er dreht alle 3 eigenen Züge um höchstens eine Stufe
  if (e.team === 'spieler' && G.staerke >= 2 && ++G.windRunden > 3) {
    G.windRunden = 1;
    const wmax = G.staerke - 1, neu = Math.max(-wmax, Math.min(wmax, G.windStufe + (Math.random() < 0.5 ? -1 : 1)));
    if (neu !== G.windStufe) { windSetzen(neu); schweben(B / 2, 120, '💨 Der Wind dreht!', '#9fd3ff'); }
  }
  G.laufRest = e.team === 'spieler' ? 0 : GEGNER_TYPEN[e.typ].laufen; // nur Viren bewegen sich (der Wurm kriecht heran)
  if (e.team === 'spieler') {
    if (lv('patch') && e.hp < e.max) { const h = Math.min(e.max - e.hp, 8 * lv('patch')); e.hp += h; schweben(e.x, e.y - 40, `🩹 +${h}`, '#8ce99a'); }
    G.phase = 'zielen';
    if (!G.munition[G.waffe]) G.waffe = 'ping';
    reglerSetzen();
  } else {
    G.phase = 'ki'; G.pause = 0.8; G.kiPlan = null;
  }
  panelZeigen();
}

// ── Panel ──
function waffenLeisteZeigen() {
  const box = document.getElementById('k-waffen');
  box.innerHTML = '';
  WAFFEN.forEach(wf => {
    if (wf.max && !lv(wf.id)) return;
    const b = document.createElement('button');
    b.dataset.waffe = wf.id; b.title = wf.name + ': ' + wf.text;
    b.onclick = () => { if (G.munition[wf.id]) { G.waffe = wf.id; panelZeigen(); } };
    box.appendChild(b);
  });
}
function panelZeigen() {
  const e = amZug(), sp = e && e.team === 'spieler';
  const wahl = WAFFEN.find(x => x.id === G.waffe);
  document.getElementById('k-zug').innerHTML = sp ? `🔥 <b>Dein Zug</b><br><small>${wahl.icon} ${wahl.name}</small>` : `${e.icon} <b>${e.name}</b> ist dran …`;
  document.querySelectorAll('#k-waffen button').forEach(b => {
    const wf = WAFFEN.find(x => x.id === b.dataset.waffe), m = G.munition[wf.id];
    b.innerHTML = `${wf.icon}<small>${m === Infinity ? '∞' : m}</small>`;
    b.classList.toggle('aktiv', G.waffe === wf.id);
    b.disabled = !sp || !m;
  });
  ['k-winkel', 'k-kraft', 'k-feuer'].forEach(id => document.getElementById(id).disabled = !sp);
  if (sp) document.getElementById('k-waffen').title = wahl.name + ': ' + wahl.text;
  const st = G.windStufe || 0;
  document.getElementById('k-wind').innerHTML = st === 0 ? '💨 Kein Wind' :
    `💨 Wind <b>${Math.abs(st)}</b> ${st < 0 ? '◀'.repeat(-st) + ' nach links' : '▶'.repeat(st) + ' nach rechts'}${G.staerke >= 2 ? `<br><small>dreht frühestens in ${4 - G.windRunden === 1 ? 'einem Zug' : (4 - G.windRunden) + ' Zügen'}</small>` : ''}`;
}
function reglerSetzen() {
  const s = G.spieler;
  document.getElementById('k-winkel').value = s.winkel; document.getElementById('k-winkel-w').textContent = s.winkel + '°';
  document.getElementById('k-kraft').value = s.kraft; document.getElementById('k-kraft-w').textContent = s.kraft;
}
function panelEinrichten() {
  document.getElementById('k-winkel').oninput = (e) => { G.spieler.winkel = +e.target.value; reglerSetzen(); };
  document.getElementById('k-kraft').oninput = (e) => { G.spieler.kraft = +e.target.value; reglerSetzen(); };
  document.getElementById('k-feuer').onclick = () => feuern();
  document.getElementById('k-aufgeben').onclick = () => { if (G && !G.ende && confirm('Kampf aufgeben?')) kampfEnde(false); };
}

// ── Schießen ──
function abschuss(e, winkel, kraft, waffe, schaden) {
  const r = winkel * Math.PI / 180, v = Math.sqrt(kraft / 100) * VMAX; // Reichweite wächst gleichmäßig mit der Kraft
  const ox = e.x + Math.cos(r) * 18 * e.blick, oy = e.y - 14 - Math.sin(r) * 18;
  G.geschosse.push({ x: ox, y: oy, vx: Math.cos(r) * v * e.blick, vy: -Math.sin(r) * v, waffe, schaden, von: e, alter: 0, schuss: { winkel, kraft } });
}
function feuern() {
  if (!spielerAmZug()) return;
  const s = G.spieler, wf = WAFFEN.find(x => x.id === G.waffe);
  if (!G.munition[wf.id]) return;
  G.munition[wf.id]--;
  const dmg = wf.schaden * (1 + 0.2 * lv('pruefsumme'));
  for (let i = 0; i < (wf.anzahl || 1); i++) G.warteschuesse.push({ t: i * 0.3, e: s, winkel: s.winkel, kraft: Math.min(100, s.kraft + (wf.anzahl ? (i - 1) * 3 : 0)), waffe: wf, schaden: dmg });
  if (wf.max) G.waffe = 'ping'; // Spezialwaffen nicht aus Versehen doppelt verbrauchen
  G.phase = 'flug'; panelZeigen();
}

function explosion(x, y, wf, schaden, von, g) {
  krater(x, y, wf.radius);
  // 📍 Einschlag-Marker: erster Einschlag eines eigenen Schusses
  if (von.team === 'spieler' && g && g.schuss && !g.schuss.markiert) { g.schuss.markiert = true; G.marker = { x, y, winkel: g.schuss.winkel, kraft: g.schuss.kraft }; }
  for (const e of G.einheiten) {
    if (e.hp <= 0) continue;
    const d = Math.hypot(e.x - x, e.y - 12 - y), r = wf.radius + (e.gross ? 22 : 12);
    if (d < r) {
      let s = schaden * (1 - 0.5 * d / r);
      if (e.team === 'spieler') {
        if (G.sandbox > 0 && von.team !== 'spieler') { G.sandbox--; schweben(e.x, e.y - 50, '📦 Sandbox: abgeprallt!', '#8ce99a'); continue; }
        s *= 1 - 0.15 * lv('schild');
      }
      s = Math.round(s);
      e.hp = Math.max(0, e.hp - s);
      schweben(e.x, e.y - 50, `−${s}`, e.team === 'spieler' ? '#ff6b6b' : '#ffd166');
      if (e.hp <= 0 && e.team === 'spieler' && lv('backup') && !G.backupBenutzt) {
        G.backupBenutzt = true; e.hp = 10 + 20 * lv('backup');
        schweben(e.x, e.y - 75, `🧯 Backup geladen! ${e.hp} Leben`, '#8ce99a'); boom(e.x, e.y - 12, '#8ce99a', 30);
      }
      if (e.hp <= 0) { boom(e.x, e.y - 12, e.farbe, 40); schweben(e.x, e.y - 70, e.team === 'spieler' ? '💥 Systemabsturz!' : '🗑️ gelöscht!', '#fff'); }
    }
  }
  boom(x, y, '#ffb347', 18 + wf.radius / 3);
  G.blitz = 0.12;
}

function kampfUpdate(dt) {
  // KI
  if (G.phase === 'ki') {
    const e = amZug();
    G.pause -= dt;
    if (G.pause <= 0) {
      if (!G.kiPlan) {
        if (Math.abs(e.x - G.spieler.x) < 110) G.laufRest = 0; // nicht bis in die Firewall kriechen
        if (G.laufRest > 0) { e.blick = Math.sign(G.spieler.x - e.x) || -1; if (!laufen(e, e.blick, dt)) G.laufRest = 0; G.pause = 0; return; }
        G.kiPlan = kiZielen(e); G.pause = 0.9;
      } else {
        const T = GEGNER_TYPEN[e.typ], p = G.kiPlan;
        for (let i = 0; i < (T.waffe.anzahl || 1); i++) G.warteschuesse.push({ t: i * 0.3, e, winkel: p.winkel, kraft: p.kraft, waffe: T.waffe, schaden: T.waffe.schaden });
        G.phase = 'flug'; G.kiPlan = null;
      }
    } else if (G.kiPlan) {
      // Rohr langsam auf das Ziel drehen
      e.winkel += (G.kiPlan.winkel - e.winkel) * Math.min(1, dt * 5);
      e.kraft += (G.kiPlan.kraft - e.kraft) * Math.min(1, dt * 5);
      e.blick = G.kiPlan.blick;
    }
  }

  // Schüsse abfeuern (Salven nacheinander)
  for (const w of G.warteschuesse) { w.t -= dt; if (w.t <= 0 && w.e.hp > 0) abschuss(w.e, w.winkel, w.kraft, w.waffe, w.schaden); }
  G.warteschuesse = G.warteschuesse.filter(w => w.t > 0 && w.e.hp > 0);

  // Flug
  const ax = G.wind * 60;
  for (const g of G.geschosse) {
    for (let i = 0; i < 4 && !g.weg; i++) {
      const h = dt / 4;
      g.vx += ax * h; g.vy += GRAV * (g.waffe.schwer || 1) * h; g.x += g.vx * h; g.y += g.vy * h; g.alter += h;
      if (g.x < -200 || g.x > B + 200 || g.y > H + 50) { g.weg = true; break; }
      // 🎯 Lenkrakete: steuert im Sinkflug auf ein Virus zu, das waagerecht höchstens 260 px entfernt ist
      if (g.waffe.lenkt && g.vy > 0) {
        let z = null, best = 260;
        for (const e of G.einheiten) { if (e.hp > 0 && e.team !== g.von.team) { const d = Math.abs(e.x - g.x); if (d < best && e.y > g.y) { best = d; z = e; } } }
        if (z) {
          // Wie lange fällt die Rakete noch bis auf Höhe des Virus? So schnell muss sie seitlich werden.
          const dy = Math.max(1, z.y - 12 - g.y), gr = GRAV * (g.waffe.schwer || 1);
          const tRest = Math.max(0.12, (-g.vy + Math.sqrt(g.vy * g.vy + 2 * gr * dy)) / gr);
          const soll = Math.max(-g.waffe.lenkt, Math.min(g.waffe.lenkt, (z.x - g.x) / tRest));
          g.vx += (soll - g.vx) * Math.min(1, 6 * h);
          if (!g.gelenkt) { g.gelenkt = true; schweben(g.x, g.y - 16, '🎯 Ziel erfasst', '#ffd166'); }
        }
      }
      // Cluster teilt sich am höchsten Punkt
      if (g.waffe.splitter && !g.geteilt && g.vy > 0) {
        g.weg = true;
        for (let j = 0; j < g.waffe.splitter; j++) G.geschosse.push({ x: g.x, y: g.y, vx: g.vx + (j - (g.waffe.splitter - 1) / 2) * 32, vy: g.vy, waffe: g.waffe, schaden: g.schaden, von: g.von, geteilt: true, alter: 0, schuss: g.schuss });
        boom(g.x, g.y, '#7df9ff', 10); break;
      }
      // if-Zünder: explodiert, sobald ein gegnerisches Ziel nah ist
      const nahZiel = g.waffe.nah && G.einheiten.some(e => e.hp > 0 && e.team !== g.von.team && Math.hypot(e.x - g.x, e.y - 12 - g.y) < g.waffe.nah);
      const trifftEinheit = g.alter > 0.08 && G.einheiten.some(e => e.hp > 0 && Math.hypot(e.x - g.x, e.y - 12 - g.y) < (e.gross ? 24 : 14));
      let amBoden = g.y >= bodenFuer(g, g.x);
      // 🏀 while-Springer: prallt vom Boden ab, solange noch Sprünge übrig sind
      if (amBoden && !trifftEinheit && !nahZiel && g.waffe.spruenge && (g.sprung || 0) < g.waffe.spruenge) {
        g.sprung = (g.sprung || 0) + 1; g.y = hoehe(g.x) - 1;
        g.vy = -Math.min(260, Math.max(120, Math.abs(g.vy) * 0.45)); g.vx *= 0.55;
        boom(g.x, g.y, '#ffa94d', 8); schweben(g.x, g.y - 20, `hüpf ${g.sprung}`, '#ffa94d');
        amBoden = false;
      }
      // 🪛 Tunnelbohrer: gräbt sich ein Stück durch den Boden, dann bumm
      if (g.waffe.bohren && (amBoden || g.bohrt !== undefined) && !trifftEinheit) {
        g.bohrt = (g.bohrt || 0) + Math.hypot(g.vx, g.vy) * h;
        krater(g.x, g.y, 7);
        if (Math.random() < 0.3) G.partikel.push({ x: g.x, y: g.y, vx: (Math.random() - 0.5) * 80, vy: -60, leben: 0.4, farbe: '#2ee6d6' });
        amBoden = g.bohrt >= g.waffe.bohren || g.y > H - 14;
      }
      if (nahZiel || trifftEinheit || amBoden) {
        explosion(g.x, g.y, g.waffe, g.schaden, g.von, g); g.weg = true;
        // 🌧️ Datenregen: über dem Einschlag fallen weitere Pakete vom Himmel
        if (g.waffe.regen && !g.geteilt) {
          for (let j = 0; j < g.waffe.regen; j++) {
            const rx = g.x + (j - (g.waffe.regen - 1) / 2) * 40;
            G.geschosse.push({ x: rx, y: -20 - j * 25, vx: 0, vy: 80, waffe: g.waffe, schaden: g.schaden, von: g.von, geteilt: true, alter: 0.1 });
          }
        }
      }
    }
    if (!g.weg && Math.random() < 0.6) G.partikel.push({ x: g.x, y: g.y, vx: 0, vy: 0, leben: 0.3, farbe: g.von.team === 'spieler' ? '#7df9ff' : '#ff9f43' });
  }
  G.geschosse = G.geschosse.filter(g => !g.weg);

  // Einheiten fallen auf den Boden
  let ruhig = true;
  for (const e of G.einheiten) {
    if (e.hp <= 0) continue;
    const t = hoehe(e.x);
    if (e.y < t - 0.5) { e.vy += GRAV * dt; e.y = Math.min(t, e.y + e.vy * dt); ruhig = false; }
    else { e.y = t; e.vy = 0; }
  }

  G.partikel.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 200 * dt; q.leben -= dt; });
  G.partikel = G.partikel.filter(q => q.leben > 0);
  G.texte.forEach(q => { q.y -= 25 * dt; q.leben -= dt; });
  G.texte = G.texte.filter(q => q.leben > 0);
  G.blitz = Math.max(0, (G.blitz || 0) - dt);

  if (G.phase === 'flug' && !G.geschosse.length && !G.warteschuesse.length && ruhig) {
    G.phase = 'warten'; G.pause = 0.7;
  }
  if (G.phase === 'warten') { G.pause -= dt; if (G.pause <= 0) naechsterZug(); }
}

function laufen(e, r, dt) {
  if (G.laufRest <= 0) return false;
  const schritt = 70 * dt, nx = Math.max(12, Math.min(B - 12, e.x + r * schritt)), nt = hoehe(nx);
  if (nt < e.y - 4 || nx === e.x) return false; // zu steil
  e.x = nx; G.laufRest -= schritt;
  if (nt > e.y) e.y = Math.min(nt, e.y + 4); else e.y = nt;
  return true;
}

// KI: Flugbahnen durchprobieren, die beste nehmen und dann absichtlich etwas daneben zielen.
function flugbahn(e, winkel, kraft, blick, maxT = 6, schwer = 1) {
  const r = winkel * Math.PI / 180, v = Math.sqrt(kraft / 100) * VMAX; // Reichweite wächst gleichmäßig mit der Kraft
  let x = e.x + Math.cos(r) * 18 * blick, y = e.y - 14 - Math.sin(r) * 18, vx = Math.cos(r) * v * blick, vy = -Math.sin(r) * v;
  const h = 1 / 60, pkte = [];
  for (let t = 0; t < maxT; t += h) {
    vx += G.wind * 60 * h; vy += GRAV * schwer * h; x += vx * h; y += vy * h;
    pkte.push([x, y]);
    if (x < -200 || x > B + 200 || y > H + 50 || y >= hoehe(x)) break;
  }
  return pkte;
}
function kiZielen(e) {
  const ziel = G.spieler, blick = Math.sign(ziel.x - e.x) || -1;
  let best = null;
  const probe = (w, k) => {
    const b = flugbahn(e, w, k, blick), [x, y] = b[b.length - 1];
    const d = Math.hypot(x - ziel.x, y - ziel.y);
    if (!best || d < best.d) best = { d, winkel: w, kraft: k };
  };
  for (let w = 15; w <= 80; w += 5) for (let k = 20; k <= 100; k += 4) probe(w, k);
  const grob = { ...best };
  for (let w = grob.winkel - 4; w <= grob.winkel + 4; w += 1) for (let k = grob.kraft - 4; k <= grob.kraft + 4; k += 0.5) probe(w, k);
  const T = GEGNER_TYPEN[e.typ] || { ungenau: 0 };
  const fehler = Math.max(0.5, 7 - 1.5 * G.staerke + T.ungenau) + 1.5 * lv('stoersender');
  return { blick, winkel: Math.max(5, Math.min(85, best.winkel + (Math.random() * 2 - 1) * fehler)),
    kraft: Math.max(15, Math.min(100, best.kraft + (Math.random() * 2 - 1) * fehler * 0.6)) };
}

function boom(x, y, farbe, anz) {
  for (let i = 0; i < anz; i++) {
    const w = Math.random() * 6.3, v = 40 + Math.random() * 160;
    G.partikel.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 60, leben: 0.4 + Math.random() * 0.4, farbe });
  }
}
function schweben(x, y, text, farbe) { G.texte.push({ x, y, text, farbe, leben: 1.6 }); }

// ── Zeichnen ──
function kampfZeichnen() {
  const c = document.getElementById('spielfeld').getContext('2d');
  c.clearRect(0, 0, B, H);
  c.fillStyle = G.blitz > 0 ? 'rgba(60,30,10,0.85)' : 'rgba(5,8,22,0.86)'; c.fillRect(0, 0, B, H);

  // Gelände
  const grad = c.createLinearGradient(0, H * 0.4, 0, H);
  grad.addColorStop(0, '#0f3b4a'); grad.addColorStop(1, '#06141c');
  c.fillStyle = grad;
  c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x < B; x += 2) c.lineTo(x, G.top[x]);
  c.lineTo(B, H); c.closePath(); c.fill();
  c.save(); c.clip();
  c.strokeStyle = 'rgba(125,249,255,0.07)';
  for (let x = 0; x < B; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y < H; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(B, y); c.stroke(); }
  c.restore();
  c.strokeStyle = '#2ee6d6'; c.lineWidth = 2; c.shadowColor = '#2ee6d6'; c.shadowBlur = 8;
  c.beginPath(); for (let x = 0; x < B; x += 2) c.lineTo(x, G.top[x]); c.stroke();
  c.shadowBlur = 0; c.lineWidth = 1;

  // Zielhilfe
  const s = G.spieler;
  if (spielerAmZug() && lv('zielhilfe')) {
    const wf = WAFFEN.find(x => x.id === G.waffe);
    const b = flugbahn(s, s.winkel, s.kraft, s.blick, [0, 0.6, 1.1, 1.8][lv('zielhilfe')], wf.schwer || 1);
    c.fillStyle = 'rgba(125,249,255,0.7)';
    b.forEach(([x, y], i) => { if (i % 4 === 0) { c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill(); } });
  }

  // 📍 Einschlag-Marker
  if (lv('marker') && G.marker) {
    const m = G.marker;
    c.strokeStyle = '#ffd166'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(m.x - 6, m.y - 6); c.lineTo(m.x + 6, m.y + 6); c.moveTo(m.x + 6, m.y - 6); c.lineTo(m.x - 6, m.y + 6); c.stroke();
    c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(m.x, m.y - 34); c.stroke(); c.lineWidth = 1;
    c.fillStyle = '#ffd166'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center';
    c.fillText(`📍 ${Math.round(m.winkel)}° · ${Math.round(m.kraft)}`, m.x, m.y - 40);
  }

  // Einheiten
  for (const e of G.einheiten) {
    if (e.hp <= 0) continue;
    const r = e.gross ? 22 : 14, cy = e.y - r;
    const rw = (e.team === 'spieler' && spielerAmZug() ? e.winkel : e.winkel) * Math.PI / 180;
    c.strokeStyle = e.farbe; c.lineWidth = 5;
    c.beginPath(); c.moveTo(e.x, cy); c.lineTo(e.x + Math.cos(rw) * (r + 12) * e.blick, cy - Math.sin(rw) * (r + 12)); c.stroke(); c.lineWidth = 1;
    c.shadowColor = e.farbe; c.shadowBlur = 14; c.fillStyle = e.team === 'spieler' ? '#0aa' : e.farbe;
    c.beginPath();
    if (e.team === 'spieler') for (let i = 0; i < 6; i++) c.lineTo(e.x + Math.cos(i * Math.PI / 3) * r, cy + Math.sin(i * Math.PI / 3) * r);
    else c.arc(e.x, cy, r, 0, 7);
    c.closePath(); c.fill(); c.shadowBlur = 0;
    c.font = `${e.gross ? 24 : 15}px sans-serif`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(e.icon, e.x, cy + (e.gross ? 8 : 5));
    // Name und Leben
    c.font = '12px sans-serif'; c.fillText(`${e.name} ${Math.ceil(e.hp)}`, e.x, cy - r - 14);
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(e.x - 25, cy - r - 10, 50, 5);
    c.fillStyle = e.team === 'spieler' ? '#2ee6d6' : '#ff4757'; c.fillRect(e.x - 25, cy - r - 10, 50 * e.hp / e.max, 5);
    if (e === amZug() && !G.ende) { c.fillStyle = '#ffd166'; c.font = '16px sans-serif'; c.fillText('▼', e.x, cy - r - 30 + Math.sin(performance.now() / 200) * 3); }
  }

  // Kraftanzeige am Spieler
  if (spielerAmZug()) {
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(s.x - 25, s.y + 6, 50, 5);
    c.fillStyle = '#ffd166'; c.fillRect(s.x - 25, s.y + 6, 50 * s.kraft / 100, 5);
  }

  G.geschosse.forEach(g => { c.fillStyle = '#fff'; c.beginPath(); c.arc(g.x, g.y, g.geteilt ? 3 : 4.5, 0, 7); c.fill(); });
  G.partikel.forEach(q => { c.globalAlpha = Math.min(1, q.leben * 2.5); c.fillStyle = q.farbe; c.fillRect(q.x - 2, q.y - 2, 4, 4); });
  c.globalAlpha = 1;
  G.texte.forEach(q => { c.globalAlpha = Math.min(1, q.leben); c.fillStyle = q.farbe; c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.fillText(q.text, q.x, q.y); });
  c.globalAlpha = 1;

  c.fillStyle = 'rgba(255,255,255,.85)'; c.font = 'bold 18px sans-serif'; c.textAlign = 'left';
  c.fillText('⚠️ ' + G.k.angriff, 16, 80);
}

// ── Ende ──
function kampfEnde(sieg) {
  if (G.ende) return;
  G.ende = true;
  const g = G;
  S.versuche[S.schritt] = (S.versuche[S.schritt] || 0) + 1;
  setTimeout(() => {
    const zu = () => {
      document.getElementById('spielfeld').hidden = true; document.getElementById('kampf-panel').hidden = true;
      document.getElementById('icons').hidden = false; G = null;
    };
    if (sieg) {
      if (!g) return;
      const grund = 25 + 15 * g.k.gegner.length + 10 * g.staerke + (g.k.gegner.includes('ransomware') ? 80 : 0);
      const lohn = Math.round(grund * (1 + 0.25 * lv('kopfgeld')));
      buchen(lohn, "CERT – Computer-Notfallteam", `Kopfgeld: ${g.k.angriff}`); speichern();
      alarm('🛡️ Angriff abgewehrt!', `<p>Alle Viren gelöscht. Dein Rechner ist sicher – vorerst.</p><p>Belohnung: <b>+${lohn} 🪙</b>${lohn > grund ? ` <span class="leise">(davon ${lohn - grund} 🪙 💰 Bug-Bounty)</span>` : ''}</p>`,
        [['Weiter', () => { zu(); weiter(); }, 'gross']]);
    } else {
      speichern();
      const tipps = [];
      const kaufbar = [...WAFFEN.filter(x => x.max), ...UPGRADES].filter(u => kann(u.braucht) && lv(u.id) < u.max && aktPreis(u) <= S.credits);
      if (kaufbar.length) tipps.push(`🛒 Du kannst dir gerade leisten: ${kaufbar.slice(0, 5).map(u => u.icon + ' ' + u.name).join(', ')}${kaufbar.length > 5 ? ' …' : ''}`);
      const ang = S.angebot && artikel(S.angebot.id);
      if (ang && lv(ang.id) < ang.max) tipps.push(`⚡ Blitzangebot: ${ang.icon} ${ang.name} gerade ${S.angebot.rabatt} % günstiger!`);
      tipps.push('📒 Im Hefter (Seite „Kampf“) stehen Tipps zum Zielen – und du kannst dir gute Schüsse notieren.');
      const neben = postfachEintraege().neben.filter(a => !(S.auftraege[a.id] || {}).basis);
      if (neben.length) tipps.push(`💼 ${neben.length} Nebenjob${neben.length > 1 ? 's' : ''} im Postfach bringen Geld.`);
      const boni = AUFTRAEGE.filter(a => (S.auftraege[a.id] || {}).basis && !(S.auftraege[a.id].versteckt && S.auftraege[a.id].sauber)).length;
      if (boni) tipps.push(`✨ Bei ${boni} Aufträgen fehlen noch Boni für fehlerfreien oder sauberen Code.`);
      if (!lv('zielhilfe')) tipps.push('🎯 Die Zielhilfe zeigt dir, wohin dein Schuss fliegt.');
      alarm('💥 Systemabsturz', `<p>Die Viren haben gewonnen. Rüste auf und versuch es nochmal!</p>${tipps.length ? '<div class="tipps">' + tipps.join('<br>') + '</div>' : ''}`,
        [['📧 Zum Postfach', () => { zu(); kampagneZeigen(); fensterOeffnen('w-postfach'); }], ['🛒 Einkaufen', () => { zu(); kampagneZeigen(); fensterOeffnen('w-bytezon'); }], ['⚔️ Nochmal', () => { zu(); angriffStarten(); }, 'gross']]);
    }
  }, 1300);
}
