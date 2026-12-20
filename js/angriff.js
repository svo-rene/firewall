// Angriff: Rundenkampf auf dem Desktop. Waffe wählen, Winkel und Kraft einstellen, feuern – dann sind die Viren dran.
// Teams sind allgemein gehalten ('spieler' / 'virus'), damit später ein 2-Spieler-Modus dazukommen kann.

// verhalten: steht in der Angriffswarnung, damit man weiß, worauf man achten muss.
const GEGNER_TYPEN = {
  spam: { name: 'Spam-Bot', icon: '✉️', hp: 50, farbe: '#ff9f43', ungenau: 3, laufen: 0,
    verhalten: 'schießt immer zweimal',
    waffe: { name: 'Spamflut', schaden: 12, radius: 22, anzahl: 2 } },
  wurm: { name: 'Wurm', icon: '🐛', hp: 70, farbe: '#d65cff', ungenau: 1, laufen: 110,
    verhalten: 'kriecht heran und <b>teilt sich</b>, wenn er nur noch halb so viel Leben hat',
    waffe: { name: 'Wurmloch', schaden: 22, radius: 30 } },
  wurmteil: { name: 'Wurmteil', icon: '🪱', hp: 25, farbe: '#e599f7', ungenau: 3, laufen: 60, klein: true,
    waffe: { name: 'Wurmbiss', schaden: 10, radius: 20 } },
  trojaner: { name: 'Trojaner', icon: '🐴', hp: 70, farbe: '#ff4757', ungenau: -2, laufen: 40,
    verhalten: 'zielt genau und <b>tarnt sich</b> jeden zweiten Zug als harmlose Datei – getarnt bekommt er nur halben Schaden',
    waffe: { name: 'Hintertür', schaden: 24, radius: 34 } },
  adware: { name: 'Adware', icon: '📢', hp: 60, farbe: '#fcc419', ungenau: 2, laufen: 0, popups: true,
    verhalten: 'stellt dir <b>Pop-up-Fenster</b> in den Weg, die deine Schüsse abfangen – schieß sie weg oder darüber hinweg',
    waffe: { name: 'Werbeflut', schaden: 14, radius: 24 } },
  ransomware: { name: 'Ransomware', icon: '🔒', hp: 200, farbe: '#b3001b', ungenau: 1, laufen: 0, gross: true,
    verhalten: 'Endgegner mit <b>3 Phasen</b>: ab ⅔ Leben Schild und Verstärkung, ab ⅓ Leben Panik-Salven',
    waffe: { name: 'Verschlüsselungsbombe', schaden: 32, radius: 55 } },
  ziel: { name: 'Zielscheibe', icon: '🎯', hp: 1, farbe: '#ff8787', ungenau: 0, laufen: 0, passiv: true, klein: true, waffe: null },
};
const POPUP_TEXTE = ['🎉 GEWONNEN!', 'Gratis RAM!', 'Klick mich!', '1 neue Nachricht', 'Hot Singles 😉', 'PC 300% schneller!'];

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
  const verloren = G.modus === 'kampagne' ? S.versuche[G.schrittNr] || 0 : 0;
  const t = new Float32Array(B), a = [], basis = H * 0.62, flach = 1 - 0.25 * Math.min(2, verloren);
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
// opt.modus: 'kampagne' (aktueller Fahrplan-Schritt), 'wiederholung' (gewonnener Angriff, nur für ⭐ Sterne),
//            'training' (🎯 Trainingsplatz: Zielscheiben, kein Risiko). opt.schritt, opt.wind (nur Training)
function angriffStarten(opt = {}) {
  const modus = opt.modus || 'kampagne';
  const schrittNr = modus === 'wiederholung' ? opt.schritt : S.schritt;
  const k = modus === 'training' ? { angriff: '🎯 Trainingsplatz', gegner: ['ziel', 'ziel', 'ziel'], staerke: 1, training: true } : KAMPAGNE[schrittNr];
  if (!k || !k.angriff) return;
  document.querySelectorAll('.fenster.offen').forEach(f => f.classList.remove('offen'));
  taskleisteZeigen();
  const cv = document.getElementById('spielfeld');
  cv.hidden = false; document.getElementById('kampf-panel').hidden = false;
  document.getElementById('icons').hidden = true;
  B = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight;
  VMAX = Math.sqrt(B * GRAV * 1.1); // Kraft 100 bei 45° ≈ etwas mehr als die ganze Breite, 1 Kraftpunkt ≈ 1 % der Breite

  G = { k, modus, schrittNr, opt, staerke: k.staerke || 1, einheiten: [], geschosse: [], warteschuesse: [], partikel: [], texte: [],
    popups: [], kisten: [], wind: 0, zug: -1, phase: 'start', pause: 0, ende: false, waffe: 'ping', munition: {}, basis: {},
    schuesse: 0, treffer: 0, zuegeZiel: k.zuege || zuegeZiel(k) };
  G.top = gelaendeErzeugen();
  munitionPacken();
  G.sandbox = lv('sandbox'); G.backupBenutzt = false; G.marker = null;

  const maxHp = 100 + 25 * lv('speicher');
  const sp = { team: 'spieler', name: 'Firewall', icon: design('symbol').wert, farbe: design('farbe').wert, x: B * 0.12, hp: maxHp, max: maxHp, blick: 1, winkel: 45, kraft: 60 };
  G.einheiten.push(sp); G.spieler = sp;
  if (k.training) zieleSetzen(false);
  else k.gegner.forEach((typ, i) => {
    const n = k.gegner.length;
    virusSetzen(typ, B * (n === 1 ? 0.82 : 0.6 + 0.32 * i / (n - 1)));
  });
  G.einheiten.forEach(e => { if (!e.schwebt) { ebnen(e.x, 14); e.y = hoehe(e.x); } e.vy = 0; });
  freieSchussbahn(sp);
  if (lv('mauer')) mauerBauen(sp, lv('mauer'));
  sp.y = hoehe(sp.x);
  G.top0 = Float32Array.from(G.top);
  if (!k.training) kistenSetzen(1 + lv('kisten'));
  const wmax = Math.max(0, G.staerke - 1);
  if (k.training) windSetzen((opt.wind || 0) * (Math.random() < 0.5 ? -1 : 1));
  else windSetzen(Math.round((Math.random() * 2 - 1) * wmax));
  G.windRunden = 0;

  document.getElementById('k-aufgeben').textContent = k.training ? '🏁 Beenden' : '🏳️ Aufgeben';
  waffenLeisteZeigen();
  naechsterZug();
  let letzt = performance.now();
  const meinG = G;
  const schritt = (jetzt) => {
    if (G !== meinG) return;
    const dt = Math.min(0.033, (jetzt - letzt) / 1000); letzt = jetzt;
    if (!G.ende) kampfUpdate(dt); else effekteUpdate(dt);
    kampfZeichnen();
    requestAnimationFrame(schritt);
  };
  requestAnimationFrame(schritt);
}

// ⭐ Sterne-Ziel, falls in kampagne.js keins steht: grob nach den Lebenspunkten der Viren
function zuegeZiel(k) { return Math.ceil(k.gegner.reduce((s, t) => s + GEGNER_TYPEN[t].hp, 0) / 20) + 2; }

// Schüsse für diesen Kampf: Stufen (+ Turbo-Akku) und Vorrat aus dem Nachschub.
// G.basis = Schüsse, die nur für diesen Kampf gelten; erst wenn sie alle sind, wird der Vorrat angebrochen.
function munitionPacken() {
  let akku = 4 * lv('akku'); // +1 Schuss für bis zu 4 Spezialwaffen
  WAFFEN.forEach(wf => {
    if (!wf.max && !wf.einweg) { G.munition[wf.id] = G.basis[wf.id] = Infinity; return; }
    let b;
    if (G.modus === 'training') b = lv(wf.id) || vorrat(wf.id) ? Infinity : kann(wf.braucht) ? 1 : 0; // eigene Waffen unbegrenzt, andere 1 Probeschuss
    else b = !wf.einweg && lv(wf.id) ? lv(wf.id) + (akku-- > 0 ? 1 : 0) : 0;
    G.basis[wf.id] = b;
    G.munition[wf.id] = b + (G.modus === 'training' ? 0 : vorrat(wf.id));
  });
}

function virusSetzen(typ, x, y) {
  const T = GEGNER_TYPEN[typ];
  const e = { team: 'virus', typ, name: T.name, icon: T.icon, farbe: T.farbe, x, y: y === undefined ? 0 : y, vy: 0, hp: T.hp, max: T.hp,
    blick: -1, winkel: 45, kraft: 60, gross: T.gross, klein: T.klein, zuege: 0, phase: 1, schild: 0 };
  G.einheiten.push(e);
  return e;
}

// 🎯 Trainingsplatz: drei Zielscheiben, eine davon schwebt in der Luft
function zieleSetzen(neu) {
  const xs = [];
  while (xs.length < 3) { const x = B * (0.35 + Math.random() * 0.6); if (xs.every(a => Math.abs(a - x) > 70)) xs.push(x); }
  xs.forEach((x, i) => {
    const e = virusSetzen('ziel', x);
    if (i === 2) { e.schwebt = true; e.y = hoehe(x) - 90 - Math.random() * 120; }
    else e.y = neu ? hoehe(x) : 0;
  });
  if (neu) schweben(B / 2, 140, '🎯 Neue Ziele!', '#ffd166');
}

// 📦 Datenkisten: liegen im Gelände, ein eigener Treffer öffnet sie, ein Treffer der Viren zerstört sie
function kistenSetzen(n) {
  for (let v = 0; v < 60 && G.kisten.length < n; v++) {
    const x = B * (0.28 + Math.random() * 0.68);
    if (G.einheiten.some(e => Math.abs(e.x - x) < 45) || G.kisten.some(k => Math.abs(k.x - x) < 60)) continue;
    const r = Math.random();
    G.kisten.push({ x, y: hoehe(x), inhalt: r < 0.4 ? 'geld' : r < 0.75 ? 'muni' : 'heil' });
  }
}
function kisteOeffnen(k) {
  k.weg = true;
  const glueck = lv('gluecksbit') ? 2 : 1, sp = G.spieler;
  boom(k.x, k.y - 10, '#ffd166', 24);
  if (k.inhalt === 'geld') {
    const n = (15 + Math.floor(Math.random() * 4) * 5) * glueck;
    buchen(n, 'Datenkiste', `Fund im Kampf: ${G.k.angriff}`); speichern(); taskleisteZeigen();
    schweben(k.x, k.y - 40, `📦 +${n} 🪙`, '#ffd166');
  } else if (k.inhalt === 'muni') {
    const moegl = WAFFEN.filter(wf => (wf.max || wf.einweg) && kann(wf.braucht));
    const wf = moegl[Math.floor(Math.random() * moegl.length)];
    G.munition[wf.id] += glueck; G.basis[wf.id] += glueck;
    waffenLeisteZeigen(); panelZeigen();
    schweben(k.x, k.y - 40, `📦 +${glueck} ${wf.icon} ${wf.name}`, '#7df9ff');
  } else {
    const h = Math.min(sp.max - sp.hp, 20 + 15 * (glueck - 1));
    sp.hp += h;
    schweben(k.x, k.y - 40, `📦 Reparatur +${h}`, '#8ce99a');
  }
}

// 📢 Adware: Pop-up zwischen Firewall und Virus, ungefähr dort, wo Schüsse vorbeifliegen
function popupSetzen(e) {
  const sp = G.spieler, mx = sp.x + (e.x - sp.x) * (0.35 + Math.random() * 0.3);
  const scheitel = sp.y - Math.abs(e.x - sp.x) / 4;
  const y = Math.max(60, Math.min(hoehe(mx) - 70, scheitel + (Math.random() * 80 - 20)));
  G.popups.push({ x: mx, y, w: 84, h: 52, text: POPUP_TEXTE[Math.floor(Math.random() * POPUP_TEXTE.length)], neu: 0.4 });
  schweben(mx, y - 40, '📢 Pop-up!', '#fcc419');
}
function imPopup(p, x, y) { return Math.abs(x - p.x) < p.w / 2 && Math.abs(y - p.y) < p.h / 2; }

function lebend(team) { return G.einheiten.filter(e => e.hp > 0 && (!team || e.team === team)); }
function amZug() { return G.einheiten[G.zug]; }
function spielerAmZug() { return G && !G.ende && G.phase === 'zielen' && amZug() && amZug().team === 'spieler'; }

function naechsterZug() {
  if (!lebend('virus').length) { if (G.modus === 'training') zieleSetzen(true); else return kampfEnde(true); }
  if (!lebend('spieler').length) return kampfEnde(false);
  // Wie bei Worms: Nach jedem Zug der Firewall ist EIN Virus dran (reihum).
  const aktive = G.einheiten.filter(e => e.team === 'virus' && e.hp > 0 && !GEGNER_TYPEN[e.typ].passiv);
  const vorher = G.zug >= 0 ? amZug() : null;
  if (vorher && vorher.team === 'spieler' && aktive.length) G.virenRest = 1;
  else if (vorher && vorher.team === 'virus') G.virenRest--;
  if (aktive.length && G.virenRest > 0 && vorher) {
    let i = G.virusZeiger ?? -1;
    do { i = (i + 1) % G.einheiten.length; } while (!aktive.includes(G.einheiten[i]));
    G.virusZeiger = G.zug = i;
  } else G.zug = G.einheiten.indexOf(G.spieler);
  const e = amZug();
  // 🌀 EMP: gelähmte Viren setzen einmal aus
  if (e.team === 'virus' && e.gelaehmt) {
    e.gelaehmt = false; schweben(e.x, e.y - 50, '🌀 setzt aus', '#9fd3ff');
    G.phase = 'warten'; G.pause = 0.6; panelZeigen(); return;
  }
  if (e.typ === 'trojaner' && e.getarnt) { e.getarnt = false; schweben(e.x, e.y - 50, '🐴 enttarnt sich', '#ff8787'); }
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
    if ((wf.max || wf.einweg) && !G.munition[wf.id] && !lv(wf.id)) return;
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
  const st0 = document.getElementById('k-sterne');
  if (G.modus === 'training') st0.innerHTML = `🎯 Treffer <b>${G.treffer}</b><br><small>${G.schuesse} Schüsse</small>`;
  else st0.innerHTML = `<span class="${G.schuesse <= G.zuegeZiel ? '' : 'verfehlt'}">⭐ ${G.schuesse}/${G.zuegeZiel} Schüsse</span><br>` +
    `<small class="${G.spieler.hp >= G.spieler.max / 2 ? '' : 'verfehlt'}">⭐ Leben ≥ ${Math.ceil(G.spieler.max / 2)}</small>`;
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
  document.getElementById('k-aufgeben').onclick = () => {
    if (!G || G.ende) return;
    if (G.modus === 'training') kampfEnde(null);
    else if (confirm('Kampf aufgeben?')) kampfEnde(false);
  };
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
  // Erst die Schüsse dieses Kampfes, dann den gekauften Vorrat (der ist danach weg)
  if (G.basis[wf.id] > 0) G.basis[wf.id]--;
  else if (S.vorrat[wf.id] > 0) { S.vorrat[wf.id]--; speichern(); }
  G.schuesse++;
  const dmg = wf.schaden * (1 + 0.2 * lv('pruefsumme'));
  // 🔧 Waffen-Tuning: größerer Radius für Spezialwaffen
  const waffe = (wf.max || wf.einweg) && lv('werkstatt') ? { ...wf, radius: Math.round(wf.radius * (1 + 0.15 * lv('werkstatt'))) } : wf;
  for (let i = 0; i < (wf.anzahl || 1); i++) G.warteschuesse.push({ t: i * 0.3, e: s, winkel: s.winkel, kraft: Math.min(100, s.kraft + (wf.anzahl ? (i - 1) * 3 : 0)), waffe, schaden: dmg });
  if (wf.max || wf.einweg) G.waffe = 'ping'; // Spezialwaffen nicht aus Versehen doppelt verbrauchen
  G.phase = 'flug'; panelZeigen();
}

function explosion(x, y, wf, schaden, von, g) {
  krater(x, y, wf.radius);
  const meins = von.team === 'spieler';
  // 📍 Einschlag-Marker: erster Einschlag eines eigenen Schusses
  if (meins && g && g.schuss && !g.schuss.markiert) { g.schuss.markiert = true; G.marker = { x, y, winkel: g.schuss.winkel, kraft: g.schuss.kraft }; }
  // 📦 Kisten in der Nähe: eigene Treffer öffnen sie, Treffer der Viren zerstören sie
  for (const k of G.kisten) {
    if (k.weg || Math.hypot(k.x - x, k.y - 10 - y) > wf.radius + 14) continue;
    if (meins) kisteOeffnen(k);
    else { k.weg = true; boom(k.x, k.y - 10, '#a07040', 14); schweben(k.x, k.y - 30, '📦 kaputt', '#ccc'); }
  }
  // 📢 Pop-ups in der Nähe eigener Explosionen schließen sich
  if (meins) G.popups = G.popups.filter(p => {
    const nah = Math.abs(x - p.x) < p.w / 2 + wf.radius && Math.abs(y - p.y) < p.h / 2 + wf.radius;
    if (nah) { boom(p.x, p.y, '#fcc419', 14); schweben(p.x, p.y - 20, '❌ Pop-up zu', '#fcc419'); }
    return !nah;
  });
  // 🌀 EMP: alle Viren setzen ihren nächsten Zug aus
  if (wf.emp && meins) {
    lebend('virus').forEach(e => { e.gelaehmt = true; schweben(e.x, e.y - 50, '🌀 lahmgelegt!', '#9fd3ff'); });
    for (let i = 0; i < 60; i++) { const w = i / 60 * 6.3; G.partikel.push({ x, y, vx: Math.cos(w) * 320, vy: Math.sin(w) * 320, leben: 0.6, farbe: '#9fd3ff', ohneSchwerkraft: true }); }
  }
  const nachher = [];
  for (const e of G.einheiten) {
    if (e.hp <= 0) continue;
    const d = Math.hypot(e.x - x, e.y - 12 - y), r = wf.radius + (e.gross ? 22 : 12);
    if (d < r) {
      let s = schaden * (1 - 0.5 * d / r), extra = '';
      if (e.team === 'spieler') {
        if (G.sandbox > 0 && !meins) { G.sandbox--; schweben(e.x, e.y - 50, '📦 Sandbox: abgeprallt!', '#8ce99a'); continue; }
        if (lv('schild')) { const ab = s * 0.15 * lv('schild'); s -= ab; if (ab >= 1) extra = ` 🔐−${Math.round(ab)}`; }
      } else {
        // 🔑 Entschlüsseler knackt Tarnung und Schild
        if (wf.knackt && e.getarnt) { e.getarnt = false; schweben(e.x, e.y - 75, '🔑 enttarnt!', '#ffd166'); }
        if (wf.knackt && e.schild > 0) { e.schild = 0; schweben(e.x, e.y - 75, '🔑 Schild geknackt!', '#ffd166'); }
        if (e.getarnt) { s *= 0.5; extra = ' (getarnt: ½)'; }
        if (e.schild > 0) { const ab = Math.min(e.schild, s); e.schild -= ab; s -= ab; extra = ` 🔒−${Math.round(ab)}`; }
      }
      s = Math.round(s);
      e.hp = Math.max(0, e.hp - s);
      schweben(e.x, e.y - 50, `−${s}${extra}`, e.team === 'spieler' ? '#ff6b6b' : '#ffd166');
      if (e.hp <= 0 && e.team === 'spieler' && lv('backup') && !G.backupBenutzt) {
        G.backupBenutzt = true; e.hp = 10 + 20 * lv('backup');
        schweben(e.x, e.y - 75, `🧯 Backup geladen! ${e.hp} Leben`, '#8ce99a'); boom(e.x, e.y - 12, '#8ce99a', 30);
      }
      if (e.hp <= 0) {
        boom(e.x, e.y - 12, e.farbe, 40);
        if (e.typ === 'ziel') G.treffer++;
        schweben(e.x, e.y - 70, e.team === 'spieler' ? '💥 Systemabsturz!' : e.typ === 'ziel' ? '🎯 Treffer!' : '🗑️ gelöscht!', '#fff');
      } else if (e.team === 'virus') nachher.push(e);
    }
  }
  nachher.forEach(verhaltenNachTreffer);
  boom(x, y, '#ffb347', 18 + wf.radius / 3);
  G.blitz = 0.12;
}

// Besonderes Verhalten, wenn ein Virus getroffen wurde (und noch lebt)
function verhaltenNachTreffer(e) {
  // 🐛 Wurm teilt sich bei halbem Leben
  if (e.typ === 'wurm' && !e.geteilt && e.hp <= e.max / 2) {
    e.geteilt = true;
    const x = Math.max(20, Math.min(B - 20, e.x + (e.x > B * 0.85 ? -60 : 60)));
    const t = virusSetzen('wurmteil', x, hoehe(x) - 30);
    boom(t.x, t.y, e.farbe, 16); schweben(e.x, e.y - 75, '🐛 Der Wurm teilt sich!', '#e599f7');
  }
  // 🔒 Ransomware: Phasen
  if (e.typ === 'ransomware') {
    if (e.phase < 2 && e.hp <= e.max * 2 / 3) {
      e.phase = 2; e.schild = 30;
      const x = Math.max(20, e.x - 80);
      virusSetzen('spam', x, hoehe(x) - 40);
      schweben(e.x, e.y - 95, '🔒 Phase 2: Schild + Verstärkung!', '#ff6b6b');
    }
    if (e.phase < 3 && e.hp <= e.max / 3) {
      e.phase = 3; e.schild += 20;
      schweben(e.x, e.y - 95, '⏳ Phase 3: Panik – drei Schüsse pro Zug!', '#ff6b6b');
    }
  }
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
        // 📢 Adware: jeden zweiten Zug ein Pop-up statt eines Schusses (höchstens zwei gleichzeitig)
        if (GEGNER_TYPEN[e.typ].popups && e.zuege % 2 === 0 && G.popups.length < 2) {
          e.zuege++; popupSetzen(e); G.phase = 'warten'; G.pause = 0.9; return;
        }
        G.kiPlan = kiZielen(e); G.pause = 0.9;
      } else {
        const T = GEGNER_TYPEN[e.typ], p = G.kiPlan;
        const panik = e.phase === 3, anz = panik ? 3 : (T.waffe.anzahl || 1);
        const waffe = panik ? { ...T.waffe, schaden: 16, radius: 36 } : T.waffe;
        for (let i = 0; i < anz; i++) G.warteschuesse.push({ t: i * 0.3, e, winkel: p.winkel + (panik ? (i - 1) * 4 : 0), kraft: p.kraft, waffe, schaden: waffe.schaden });
        if (lv('stoersender')) schweben(e.x, e.y - 60, '📡 gestört', '#9fd3ff');
        // 🐴 Trojaner tarnt sich nach jedem zweiten Schuss
        if (e.typ === 'trojaner' && e.zuege % 2 === 0) { e.getarnt = true; setTimeout(() => G && schweben(e.x, e.y - 50, '📄 getarnt!', '#aaa'), 600); }
        e.zuege++;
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
      if (g.von.team === 'spieler' && !g.waffe.knackt && G.popups.some(p => imPopup(p, g.x, g.y))) {
        explosion(g.x, g.y, g.waffe, g.schaden, g.von, g); g.weg = true; break;
      }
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
    if (!g.weg && Math.random() < 0.6) spurPartikel(g);
  }
  G.geschosse = G.geschosse.filter(g => !g.weg);

  // Einheiten (und Kisten) fallen auf den Boden
  let ruhig = true;
  for (const k of G.kisten) { if (!k.weg) k.y = Math.min(hoehe(k.x), k.y + 200 * dt); }
  for (const e of G.einheiten) {
    if (e.hp <= 0 || e.schwebt) continue;
    const t = hoehe(e.x);
    if (e.y < t - 0.5) { e.vy += GRAV * dt; e.y = Math.min(t, e.y + e.vy * dt); ruhig = false; }
    else { e.y = t; e.vy = 0; }
  }

  effekteUpdate(dt);

  if (G.phase === 'flug' && !G.geschosse.length && !G.warteschuesse.length && ruhig) {
    G.phase = 'warten'; G.pause = 0.7;
  }
  if (G.phase === 'warten') { G.pause -= dt; if (G.pause <= 0) naechsterZug(); }
}

// Partikel, schwebende Texte, Pop-up-Animation (läuft auch nach Kampfende weiter, z. B. für den Siegesjubel)
function effekteUpdate(dt) {
  G.partikel.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; if (!q.ohneSchwerkraft) q.vy += (q.schwer ?? 200) * dt; q.leben -= dt; });
  G.partikel = G.partikel.filter(q => q.leben > 0);
  G.texte.forEach(q => { q.y -= 25 * dt; q.leben -= dt; });
  G.texte = G.texte.filter(q => q.leben > 0);
  G.popups.forEach(p => { p.neu = Math.max(0, p.neu - dt); });
  G.blitz = Math.max(0, (G.blitz || 0) - dt);
}

// ✨ Schussspur (🎨 PixelPracht): Viren immer orange, die Firewall je nach Design
function spurPartikel(g) {
  if (g.von.team !== 'spieler') { G.partikel.push({ x: g.x, y: g.y, vx: 0, vy: 0, leben: 0.3, farbe: '#ff9f43' }); return; }
  const art = design('spur').wert;
  if (art === 'funken') G.partikel.push({ x: g.x, y: g.y, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90, leben: 0.45, farbe: Math.random() < 0.5 ? '#ffd166' : '#fff3bf' });
  else if (art === 'bits') { if (Math.random() < 0.4) G.partikel.push({ x: g.x, y: g.y, vx: 0, vy: 0, leben: 0.6, farbe: '#39ff14', zeichen: Math.random() < 0.5 ? '0' : '1', schwer: 0 }); }
  else if (art === 'herzen') { if (Math.random() < 0.3) G.partikel.push({ x: g.x, y: g.y, vx: 0, vy: -20, leben: 0.7, farbe: '#ff8fab', zeichen: '♥', schwer: 0 }); }
  else if (art === 'regenbogen') G.partikel.push({ x: g.x, y: g.y, vx: 0, vy: 0, leben: 0.6, farbe: `hsl(${(g.alter * 400) % 360},100%,60%)`, schwer: 0 });
  else G.partikel.push({ x: g.x, y: g.y, vx: 0, vy: 0, leben: 0.3, farbe: '#7df9ff' });
}

// 🎉 Siegesjubel (🎨 PixelPracht)
function jubeln() {
  const art = design('jubel').wert;
  if (art === 'konfetti') for (let i = 0; i < 160; i++) G.partikel.push({ x: Math.random() * B, y: -10 - Math.random() * 200, vx: (Math.random() - 0.5) * 60, vy: 40 + Math.random() * 80, leben: 3, schwer: 30, farbe: `hsl(${Math.random() * 360},90%,60%)` });
  if (art === 'feuerwerk') for (let n = 0; n < 6; n++) setTimeout(() => { if (G) { const x = B * (0.2 + Math.random() * 0.6), y = H * (0.15 + Math.random() * 0.25), f = `hsl(${Math.random() * 360},100%,65%)`; for (let i = 0; i < 50; i++) { const w = Math.random() * 6.3, v = 60 + Math.random() * 140; G.partikel.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, leben: 1.2, schwer: 60, farbe: f }); } } }, n * 280);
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
  const fehler = Math.max(0.5, 7 - 1.5 * G.staerke + T.ungenau) + 1.5 * lv('stoersender') + (e.phase === 3 ? 2 : 0);
  return { blick, winkel: Math.max(5, Math.min(85, best.winkel + (Math.random() * 2 - 1) * fehler)),
    kraft: Math.max(15, Math.min(100, best.kraft + (Math.random() * 2 - 1) * fehler * 0.6)) };
}

function boom(x, y, farbe, anz) {
  for (let i = 0; i < anz; i++) {
    const w = Math.random() * 6.3, v = 40 + Math.random() * 160;
    G.partikel.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 60, leben: 0.4 + Math.random() * 0.4, farbe });
  }
}
function schweben(x, y, text, farbe) {
  const halb = text.length * 5 + 10; // lange Texte nicht über den Rand schieben
  G.texte.push({ x: Math.max(halb, Math.min(B - halb, x)), y, text, farbe, leben: 1.6 });
}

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

  // 📢 Pop-ups
  for (const p of G.popups) {
    const sc = 1 - p.neu * 2, w = p.w * sc, h = p.h * sc, x = p.x - w / 2, y = p.y - h / 2;
    if (sc <= 0) continue;
    c.fillStyle = '#fff'; c.fillRect(x, y, w, h);
    c.fillStyle = '#3b5bdb'; c.fillRect(x, y, w, 12 * sc);
    c.fillStyle = '#fff'; c.font = `${9 * sc}px sans-serif`; c.textAlign = 'right'; c.fillText('Werbung ✕', x + w - 3, y + 9 * sc);
    c.fillStyle = '#e8590c'; c.font = `bold ${11 * sc}px sans-serif`; c.textAlign = 'center'; c.fillText(p.text, p.x, p.y + 10 * sc);
    c.strokeStyle = '#fcc419'; c.strokeRect(x, y, w, h);
  }

  // 📦 Kisten
  for (const k of G.kisten) {
    if (k.weg) continue;
    c.shadowColor = '#ffd166'; c.shadowBlur = 10 + Math.sin(performance.now() / 300) * 4;
    c.font = '20px sans-serif'; c.textAlign = 'center'; c.fillText('📦', k.x, k.y - 2); c.shadowBlur = 0;
  }

  // Einheiten
  const jetzt = performance.now();
  for (const e of G.einheiten) {
    if (e.hp <= 0) continue;
    if (e.team === 'spieler' && e.farbe === 'regenbogen') e.farbeJetzt = `hsl(${(jetzt / 10) % 360},100%,60%)`;
    const farbe = e.farbeJetzt || e.farbe;
    const r = e.gross ? 22 : e.klein ? 10 : 14, cy = e.y - r;
    if (e.typ === 'ziel') {
      [[r, '#fff'], [r * 0.7, '#ff6b6b'], [r * 0.4, '#fff'], [r * 0.15, '#ff6b6b']].forEach(([rr, f]) => { c.fillStyle = f; c.beginPath(); c.arc(e.x, cy, rr, 0, 7); c.fill(); });
      if (e.schwebt) { c.strokeStyle = '#aaa'; c.beginPath(); c.moveTo(e.x, cy - r); c.lineTo(e.x, cy - r - 20); c.stroke(); c.font = '16px sans-serif'; c.textAlign = 'center'; c.fillText('🎈', e.x, cy - r - 20); }
      continue;
    }
    if (e.getarnt) {
      c.globalAlpha = 0.55; c.font = '22px sans-serif'; c.textAlign = 'center'; c.fillText('📄', e.x, cy + 8);
      c.font = '11px sans-serif'; c.fillStyle = '#ccc'; c.fillText('harmlos.pdf 🫥', e.x, cy - r - 10); c.globalAlpha = 1;
      continue;
    }
    const rw = (e.team === 'spieler' && spielerAmZug() ? e.winkel : e.winkel) * Math.PI / 180;
    c.strokeStyle = farbe; c.lineWidth = 5;
    c.beginPath(); c.moveTo(e.x, cy); c.lineTo(e.x + Math.cos(rw) * (r + 12) * e.blick, cy - Math.sin(rw) * (r + 12)); c.stroke(); c.lineWidth = 1;
    c.shadowColor = farbe; c.shadowBlur = 14; c.fillStyle = e.team === 'spieler' ? (e.farbe === '#0ff' ? '#0aa' : farbe) : farbe;
    c.beginPath();
    if (e.team === 'spieler') for (let i = 0; i < 6; i++) c.lineTo(e.x + Math.cos(i * Math.PI / 3) * r, cy + Math.sin(i * Math.PI / 3) * r);
    else c.arc(e.x, cy, r, 0, 7);
    c.closePath(); c.fill(); c.shadowBlur = 0;
    c.font = `${e.gross ? 24 : 15}px sans-serif`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(e.icon, e.x, cy + (e.gross ? 8 : 5));
    // Name und Leben
    c.font = '12px sans-serif'; c.fillText(`${e.name} ${Math.ceil(e.hp)}`, e.x, cy - r - 14);
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(e.x - 25, cy - r - 10, 50, 5);
    c.fillStyle = e.team === 'spieler' ? '#2ee6d6' : '#ff4757'; c.fillRect(e.x - 25, cy - r - 10, 50 * e.hp / e.max, 5);
    if (e.schild > 0) {
      c.strokeStyle = '#74c0fc'; c.lineWidth = 3; c.globalAlpha = 0.5 + 0.3 * Math.sin(jetzt / 200);
      c.beginPath(); c.arc(e.x, cy, r + 10, 0, 7); c.stroke(); c.globalAlpha = 1; c.lineWidth = 1;
      c.fillStyle = '#74c0fc'; c.font = 'bold 11px sans-serif'; c.fillText(`🔒 ${Math.ceil(e.schild)}`, e.x, cy + r + 22);
    }
    if (e.gelaehmt) { c.font = '14px sans-serif'; c.fillText('🌀', e.x + r, cy - r); }
    if (e === amZug() && !G.ende) { c.fillStyle = '#ffd166'; c.font = '16px sans-serif'; c.fillText('▼', e.x, cy - r - 30 + Math.sin(performance.now() / 200) * 3); }
  }

  // Kraftanzeige am Spieler
  if (spielerAmZug()) {
    c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(s.x - 25, s.y + 6, 50, 5);
    c.fillStyle = '#ffd166'; c.fillRect(s.x - 25, s.y + 6, 50 * s.kraft / 100, 5);
  }

  G.geschosse.forEach(g => { c.fillStyle = '#fff'; c.beginPath(); c.arc(g.x, g.y, g.geteilt ? 3 : 4.5, 0, 7); c.fill(); });
  G.partikel.forEach(q => {
    c.globalAlpha = Math.min(1, q.leben * 2.5); c.fillStyle = q.farbe;
    if (q.zeichen) { c.font = 'bold 12px monospace'; c.textAlign = 'center'; c.fillText(q.zeichen, q.x, q.y); }
    else c.fillRect(q.x - 2, q.y - 2, 4, 4);
  });
  c.globalAlpha = 1;
  G.texte.forEach(q => { c.globalAlpha = Math.min(1, q.leben); c.fillStyle = q.farbe; c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.fillText(q.text, q.x, q.y); });
  c.globalAlpha = 1;

  c.fillStyle = 'rgba(255,255,255,.85)'; c.font = 'bold 18px sans-serif'; c.textAlign = 'left';
  c.fillText('⚠️ ' + G.k.angriff, 16, 80);
}

// ── Ende ──
// sieg: true / false, null = Training beendet
function kampfEnde(sieg) {
  if (G.ende) return;
  G.ende = true;
  const g = G;
  if (g.modus === 'kampagne' && sieg !== null) S.versuche[g.schrittNr] = (S.versuche[g.schrittNr] || 0) + 1;
  // ⭐ Sterne: gewonnen · Firewall hat noch mindestens die Hälfte ihrer Leben · Schussziel geschafft
  const ziele = sieg ? [true, g.spieler.hp >= g.spieler.max / 2, g.schuesse <= g.zuegeZiel] : [];
  const sterne = ziele.filter(Boolean).length;
  if (sieg) jubeln();
  const zu = () => {
    document.getElementById('spielfeld').hidden = true; document.getElementById('kampf-panel').hidden = true;
    document.getElementById('icons').hidden = false; G = null;
  };
  if (sieg === null) {
    zu();
    alarm('🎯 Training beendet', `<p>Du hast <b>${g.treffer}</b> Zielscheibe${g.treffer === 1 ? '' : 'n'} mit <b>${g.schuesse}</b> Schüssen getroffen.</p>` +
      (g.schuesse ? `<p class="leise">Das sind ${(g.treffer / g.schuesse).toFixed(1).replace('.', ',')} Treffer pro Schuss.</p>` : ''),
      [['🎯 Nochmal', () => angriffStarten(g.opt)], ['OK', () => fensterOeffnen('w-arena'), 'gross']]);
    return;
  }
  setTimeout(() => {
    if (sieg) {
      const vorher = S.sterne[g.schrittNr] || 0, neu = Math.max(0, sterne - vorher);
      S.sterne[g.schrittNr] = Math.max(vorher, sterne);
      const sternLohn = 10 * neu;
      const sternZeile = `<p class="sterne-gross">${'⭐'.repeat(sterne)}${'☆'.repeat(3 - sterne)}</p>
        <ul class="sterne-liste"><li>${ziele[0] ? '⭐' : '☆'} Angriff abgewehrt</li>
        <li>${ziele[1] ? '⭐' : '☆'} Firewall hat noch mindestens die Hälfte ihrer Leben</li>
        <li>${ziele[2] ? '⭐' : '☆'} Höchstens ${g.zuegeZiel} Schüsse gebraucht <span class="leise">(du: ${g.schuesse})</span></li></ul>`;
      if (g.modus === 'wiederholung') {
        if (sternLohn) buchen(sternLohn, 'CERT – Computer-Notfallteam', `Sterne-Bonus: ${g.k.angriff}`);
        speichern();
        alarm('🛡️ Nochmal geschafft!', sternZeile + (sternLohn ? `<p>${neu} neue${neu === 1 ? 'r' : ''} Stern${neu === 1 ? '' : 'e'}: <b>+${sternLohn} 🪙</b></p>` : '<p class="leise">Keine neuen Sterne – dein Rekord bleibt.</p>'),
          [['⚔️ Nochmal', () => { zu(); angriffStarten(g.opt); }], ['OK', () => { zu(); fensterOeffnen('w-arena'); }, 'gross']]);
        return;
      }
      const nr = KAMPAGNE.slice(0, g.schrittNr + 1).filter(x => x.angriff).length;
      const grund = 30 + 25 * nr + (g.k.gegner.includes('ransomware') ? 80 : 0);
      const lohn = Math.round(grund * (1 + 0.25 * lv('kopfgeld')));
      buchen(lohn, 'CERT – Computer-Notfallteam', `Kopfgeld: ${g.k.angriff}`);
      if (sternLohn) buchen(sternLohn, 'CERT – Computer-Notfallteam', `Sterne-Bonus: ${g.k.angriff}`);
      speichern();
      alarm('🛡️ Angriff abgewehrt!', `<p>Alle Viren gelöscht. Dein Rechner ist sicher – vorerst.</p>${sternZeile}<p>Belohnung: <b>+${lohn} 🪙</b>${lohn > grund ? ` <span class="leise">(davon ${lohn - grund} 🪙 💰 Bug-Bounty)</span>` : ''}${sternLohn ? ` und <b>+${sternLohn} 🪙</b> für ${neu} Stern${neu === 1 ? '' : 'e'}` : ''}</p>` +
        (sterne < 3 ? '<p class="leise">Fehlende Sterne kannst du dir später auf dem 🎯 Trainingsplatz holen.</p>' : ''),
        [['Weiter', () => { zu(); weiter(); }, 'gross']]);
    } else {
      speichern();
      if (g.modus === 'wiederholung') {
        alarm('💥 Systemabsturz', '<p>Diesmal hat es nicht geklappt. Das kostet nichts – versuch es einfach nochmal!</p>',
          [['⚔️ Nochmal', () => { zu(); angriffStarten(g.opt); }], ['OK', () => { zu(); fensterOeffnen('w-arena'); }, 'gross']]);
        return;
      }
      const tipps = [];
      const kaufbar = [...WAFFEN.filter(x => x.max), ...UPGRADES].filter(u => kann(u.braucht) && lv(u.id) < u.max && aktPreis(u) <= S.credits);
      if (kaufbar.length) tipps.push(`🛒 Du kannst dir gerade leisten: ${kaufbar.slice(0, 5).map(u => u.icon + ' ' + u.name).join(', ')}${kaufbar.length > 5 ? ' …' : ''}`);
      const ang = S.angebot && artikel(S.angebot.id);
      if (ang && lv(ang.id) < ang.max) tipps.push(`⚡ Blitzangebot: ${ang.icon} ${ang.name} gerade ${S.angebot.rabatt} % günstiger!`);
      tipps.push('🎯 Auf dem Trainingsplatz kannst du ohne Risiko üben – mit allen Waffen, die du hast, und je einem Probeschuss mit den anderen.');
      tipps.push('📒 Im Hefter (Seite „Kampf“) stehen Tipps zum Zielen und zu den Viren.');
      const neben = postfachEintraege().neben.filter(a => !(S.auftraege[a.id] || {}).basis);
      if (neben.length) tipps.push(`💼 ${neben.length} Nebenjob${neben.length > 1 ? 's' : ''} im Postfach bringen Geld.`);
      const boni = AUFTRAEGE.filter(a => (S.auftraege[a.id] || {}).basis && !(S.auftraege[a.id].versteckt && S.auftraege[a.id].sauber)).length;
      if (boni) tipps.push(`✨ Bei ${boni} Aufträgen fehlen noch Boni für fehlerfreien oder sauberen Code.`);
      if (!lv('zielhilfe')) tipps.push('🎯 Die Zielhilfe (eBit) zeigt dir, wohin dein Schuss fliegt.');
      alarm('💥 Systemabsturz', `<p>Die Viren haben gewonnen. Rüste auf und versuch es nochmal! Beim nächsten Versuch ist das Gelände etwas flacher.</p>${tipps.length ? '<div class="tipps">' + tipps.join('<br>') + '</div>' : ''}`,
        [['📧 Zum Postfach', () => { zu(); kampagneZeigen(); fensterOeffnen('w-postfach'); }], ['🛒 Einkaufen', () => { zu(); kampagneZeigen(); fensterOeffnen('w-bytezon'); }], ['⚔️ Nochmal', () => { zu(); angriffStarten(); }, 'gross']]);
    }
  }, sieg && design('jubel').wert === 'feuerwerk' ? 2200 : 1300);
}

// ── 🎯 Trainingsplatz (Fenster) ──
function arenaZeigen() {
  const box = document.getElementById('arena');
  const kaempfe = KAMPAGNE.map((k, i) => ({ k, i })).filter(({ k, i }) => k.angriff && i < S.schritt);
  let html = `<div class="arena-kopf">⭐ <b>${sterneGesamt()}</b> von ${KAMPAGNE.filter(k => k.angriff).length * 3} Sternen gesammelt
    <span class="leise">· Sterne schalten besondere Designs bei 🎨 PixelPracht frei</span></div>
    <h3>🎯 Training</h3>
    <p class="leise">Zielscheiben, die nicht zurückschießen. Deine Waffen sind unbegrenzt, alle anderen kannst du einmal probeschießen. Kein Geld, kein Risiko.</p>
    <div class="arena-wind">${[0, 1, 2, 3].map(w => `<button data-wind="${w}" class="${w ? '' : 'gross'}">${w ? '💨 Wind ' + w : '🌤️ Ohne Wind'}</button>`).join('')}</div>
    <h3>⚔️ Kämpfe wiederholen</h3>`;
  if (!kaempfe.length) html += '<p class="leise">Noch kein Angriff abgewehrt. Gewonnene Angriffe kannst du hier nochmal spielen und Sterne sammeln.</p>';
  else html += '<p class="leise">Jeder <b>neue</b> Stern bringt 10 🪙. Verlieren kostet nichts.</p>' + kaempfe.map(({ k, i }) => {
    const st = S.sterne[i] || 0;
    return `<div class="arena-kampf"><div><b>${k.angriff}</b><br><span class="leise">${k.gegner.map(t => GEGNER_TYPEN[t].icon).join(' ')} · Schussziel: ${k.zuege || zuegeZiel(k)}</span></div>
      <div class="arena-sterne">${'⭐'.repeat(st)}${'☆'.repeat(3 - st)}</div>
      <button data-schritt="${i}" ${st === 3 ? 'class="klein"' : 'class="gross"'}>⚔️ ${st === 3 ? 'Nochmal' : 'Sterne holen'}</button></div>`;
  }).join('');
  box.innerHTML = html;
  box.querySelectorAll('[data-wind]').forEach(b => b.onclick = () => angriffStarten({ modus: 'training', wind: +b.dataset.wind }));
  box.querySelectorAll('[data-schritt]').forEach(b => b.onclick = () => angriffStarten({ modus: 'wiederholung', schritt: +b.dataset.schritt }));
}
