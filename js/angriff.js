// Angriff: Rundenkampf auf dem Desktop. Waffe wählen, Winkel und Kraft einstellen, feuern – dann sind die Viren dran.
// Gezeichnet wird in kampfbild.js, der Ton steht in ton.js.
// Teams sind allgemein gehalten ('spieler' / 'virus'), damit später ein 2-Spieler-Modus dazukommen kann.

// treffer: so nah muss ein Schuss für einen direkten Treffer vorbeikommen · schwebt: Höhe über dem Boden
// hilft / prallt: Waffen (Ids aus WAFFEN), die mehr oder weniger Schaden machen · taktik: der Tipp in der Warnung vor dem Kampf
const GEGNER_TYPEN = {
  spam: { name: 'Spam-Bot', icon: '✉️', hp: 50, farbe: '#ff9f43', ungenau: 3, laufen: 0, info: 'schießt zweimal, aber ungenau',
    hilft: ['salve', 'cluster'], prallt: ['rakete'], taktik: 'Der hat Zeit: Er bleibt stehen und trifft selten. Kümmere dich zuerst um die anderen.',
    waffe: { name: 'Spamflut', schaden: 12, radius: 22, anzahl: 2 } },
  wurm: { name: 'Wurm', icon: '🐛', hp: 70, farbe: '#d65cff', ungenau: 1, laufen: 110, info: 'kriecht jede Runde näher',
    hilft: ['bombe', 'hopser'], prallt: ['cluster'], taktik: 'Er kommt keine steilen Wände hoch: Ein tiefer Krater hält ihn meistens auf.',
    waffe: { name: 'Wurmloch', schaden: 22, radius: 30 } },
  popup: { name: 'Pop-up', icon: '🪟', hp: 40, farbe: '#4dabf7', ungenau: 3, laufen: 0, schwebt: 120, treffer: 24, info: 'schwebt in der Luft',
    hilft: ['zuender', 'rakete'], prallt: ['bombe', 'hopser'], taktik: 'Ziel nicht auf den Boden, sondern so, dass der Schuss durch das Fenster fliegt.',
    waffe: { name: 'Werbebanner', schaden: 14, radius: 24 } },
  bot: { name: 'Bot', icon: '🤖', hp: 24, farbe: '#a9e34b', ungenau: 4, laufen: 30, treffer: 13, info: 'klein, aber nie allein',
    hilft: ['cluster', 'hopser'], prallt: [], taktik: 'Einzeln harmlos. Nimm eine Waffe, die mehrere auf einmal erwischt.',
    waffe: { name: 'Anfrage', schaden: 9, radius: 20 } },
  trojaner: { name: 'Trojaner', icon: '🐴', hp: 70, farbe: '#ff4757', ungenau: -2, laufen: 40, info: 'zielt sehr genau',
    hilft: ['hopser', 'rakete'], prallt: ['salve'], taktik: 'Der gefährlichste Schütze: zuerst ausschalten oder ihn mit der 🕶️ VPN-Tarnung danebenschießen lassen.',
    waffe: { name: 'Hintertür', schaden: 28, radius: 34 } },
  replikator: { name: 'Replikator', icon: '🧫', hp: 36, farbe: '#38d9a9', ungenau: 3, laufen: 0, info: 'verdoppelt sich alle zwei Runden',
    hilft: ['cluster', 'zuender'], prallt: ['rakete'], taktik: 'Zuerst angreifen! Eine Kopie hat nur so viel Leben wie ihr Original, also zählt auch ein halber Treffer.',
    waffe: { name: 'Kopierfehler', schaden: 10, radius: 22 } },
  rootkit: { name: 'Rootkit', icon: '🥷', hp: 60, farbe: '#94a3b8', ungenau: 0, laufen: 0, treffer: 15, tief: 3, info: 'vergräbt sich, Treffer schaden dort kaum',
    hilft: ['bombe'], prallt: ['zuender', 'rakete'], taktik: 'Erst freilegen, dann draufhalten: Das schafft eine 💣 Datenbombe oder drei andere Treffer.',
    waffe: { name: 'Hinterhalt', schaden: 22, radius: 30 } },
  server: { name: 'Kontrollserver', icon: '🛰️', hp: 90, farbe: '#ffd43b', ungenau: 0, laufen: 0, treffer: 18, info: 'schießt nicht, aber mit ihm treffen die anderen genauer und härter',
    hilft: ['salve', 'rakete'], prallt: ['hopser'], taktik: 'Zerstörst du ihn, setzen alle anderen eine Runde aus. Bleibt er allein übrig, gibt er auf. Was lohnt sich zuerst?' },
  ransomware: { name: 'Ransomware', icon: '🔒', hp: 200, farbe: '#b3001b', ungenau: 0, laufen: 0, gross: true, treffer: 24, info: 'Boss mit riesiger Explosion',
    hilft: ['bombe', 'rakete'], prallt: ['salve', 'cluster'], taktik: 'Wer ein 💽 Backup hat, ist nicht erpressbar: Es bringt gegen sie 80 statt 50 Leben.',
    waffe: { name: 'Verschlüsselungsbombe', schaden: 38, radius: 60 } },
};
const HILFT = 1.5, PRALLT = 0.5;            // so viel mehr oder weniger Schaden
const VERGRABEN = 0.25;                     // Schaden am 🥷 Rootkit, solange es vergraben ist
const SERVER = { genauer: 2.5, schaden: 1.2 }; // was der 🛰️ Kontrollserver den anderen Viren bringt
const MAX_VIREN = 6;                        // mehr Viren gleichzeitig gibt es nie, auch nicht durch den 🧫 Replikator
const MAX_KOPIEN = 5;                       // so oft klappt das Kopieren in einem Kampf, sonst nähme er kein Ende

// Wie gut wirkt eine Waffe gegen einen Virus? (1 = normal)
function wirkung(waffe, e) {
  if (waffe === 'kombi') { const t = kombiTeile(); return t.reduce((s, id) => s + wirkung(id, e), 0) / (t.length || 1); }
  const T = GEGNER_TYPEN[e.typ];
  if (T.tief) return !e.tief ? 1 : waffe === 'bombe' ? HILFT : VERGRABEN;
  return T.hilft.includes(waffe) ? HILFT : T.prallt.includes(waffe) ? PRALLT : 1;
}
function wirkIcon(f) { return f >= 1.25 ? '💪' : f <= 0.75 ? '🛡️' : ''; }

// Nach jeder Niederlage werden die Viren 10 % schwächer (höchstens 50 %), damit niemand festhängt.
function lernRabatt(versuche) { return Math.max(0.5, 1 - 0.1 * versuche); }
// 🔥 Schwere Stufe: freiwillig, für alle mit guter Ausrüstung
const SCHWER = { haerte: 1.4, staerke: 1, lohn: 2 };
const VORSPULEN = 3; // so viel schneller laufen die Züge der Viren mit ⏩ oder gedrückter Leertaste

const GRAV = 320;
let VMAX = 820; // wird beim Start an die Bildschirmbreite angepasst (Kraft 100 bei 45° ≈ ganze Breite)
let B = 960, H = 600;
let G = null;
let tempo = localStorage.getItem('firewall_tempo') === 'schnell';

addEventListener('keydown', e => {
  if (!G || G.ende || document.activeElement && ['TEXTAREA', 'INPUT'].includes(document.activeElement.tagName) && document.activeElement.type !== 'range') return;
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  // Leertaste: am eigenen Zug feuern, sonst gedrückt halten zum Vorspulen (Halten löst nie einen Schuss aus)
  if (k === ' ') { if (!spielerAmZug()) G.vor = true; else if (!e.repeat) feuern(); }
  // Pfeiltasten: jeder Druck (auch gedrückt halten = Tastenwiederholung) ändert um 1
  if (spielerAmZug() && k.startsWith('arrow')) {
    const s = G.spieler;
    if (k === 'arrowup') s.winkel = Math.min(90, Math.round(s.winkel) + 1);
    if (k === 'arrowdown') s.winkel = Math.max(0, Math.round(s.winkel) - 1);
    if (k === 'arrowright') s.kraft = Math.min(100, Math.round(s.kraft) + 1);
    if (k === 'arrowleft') s.kraft = Math.max(10, Math.round(s.kraft) - 1);
    reglerSetzen();
  }
  // Zifferntasten: Waffe wählen
  if (/^[1-9]$/.test(k) && spielerAmZug()) {
    const b = document.querySelectorAll('#k-waffen button')[+k - 1];
    if (b) b.click();
  }
});
addEventListener('keyup', e => { if (e.key === ' ' && G) G.vor = false; });

// ── Gelände (Höhenkarte: top[x] = y der Oberfläche) ──
function gelaendeErzeugen() {
  const t = new Float32Array(B), a = [], basis = H * 0.62;
  for (let i = 0; i < 4; i++) a.push([Math.random() * 6.3, (1 + i * 1.7 + Math.random()) * Math.PI * 2 / B, H * (0.09 / (i + 1))]);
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
function mauerBauen(sp, stufe) {
  const mitte = sp.x + 48, hoch = 25 + 18 * stufe, breite = 10 + 2 * stufe;
  G.mauer = { x1: mitte - breite, x2: mitte + breite, y: hoehe(mitte) }; // nur fürs Bild
  for (let x = Math.round(mitte - breite); x <= Math.round(mitte + breite); x++) {
    const rund = Math.min(1, 1.8 * Math.cos((x - mitte) / breite * Math.PI / 2)); // Mauer mit flacher Krone
    G.top[x] = Math.min(G.top[x], hoehe(sp.x) - hoch * rund);
  }
}
function krater(cx, cy, r) {
  for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(B - 1, Math.ceil(cx + r)); x++) {
    const dy = Math.sqrt(Math.max(0, r * r - (x - cx) * (x - cx)));
    if (cy + dy > G.top[x]) G.top[x] = Math.min(H - 12, Math.max(G.top[x], cy + dy));
  }
}

// ── Start ──
function angriffStarten(k = aktSchritt(), schwer = false) {
  if (!k || !k.angriff) return;
  document.querySelectorAll('.fenster.offen').forEach(f => f.classList.remove('offen'));
  taskleisteZeigen();
  document.getElementById('spielfeld').hidden = false; document.getElementById('kampf-panel').hidden = false;
  waffenLeisteZeigen(); vorratZeigen(); tempoZeigen();
  document.getElementById('icons').hidden = true;
  ({ b: B, h: H } = KB.platz()); // Spielwelt = freie Fläche über der Bedienleiste
  VMAX = Math.sqrt(B * GRAV) * 1.05;

  G = { k, schwer, staerke: schwer ? Math.max(k.staerke, Math.min(3, k.staerke + SCHWER.staerke)) : k.staerke || 1, einheiten: [], geschosse: [], warteschuesse: [], mauer: null,
    wind: null, dran: 'virus', bahn: null, schuesse: 0, kopien: 0, phase: 'start', pause: 0, ende: false, waffe: 'ping', munition: {} };
  WAFFEN.forEach(wf => { G.munition[wf.id] = wf.max ? (wf.id === 'kombi' && kombiTeile().length < 2 ? 0 : lv(wf.id)) : Infinity; });
  G.top = gelaendeErzeugen();

  // mehr Leben und mehr Schaden für die Viren
  const mal = schwer ? SCHWER.haerte : lernRabatt(S.versuche[k.angriff] || 0), leben = (k.haerte || 1) * mal;
  G.schaden = (k.schaden || k.haerte || 1) * mal;
  const maxHp = 100 + 25 * lv('speicher');
  const sp = { team: 'spieler', name: 'Firewall', icon: '🔥', farbe: '#0ff', x: B * 0.12, hp: maxHp, max: maxHp, blick: 1, winkel: 45, kraft: 60 };
  G.einheiten.push(sp); G.spieler = sp;
  k.gegner.forEach((typ, i) => {
    const T = GEGNER_TYPEN[typ], n = k.gegner.length;
    const x = B * (n === 1 ? 0.82 : 0.6 + 0.32 * i / (n - 1));
    G.einheiten.push({ team: 'virus', typ, name: T.name, icon: T.icon, farbe: T.farbe, x, hp: Math.round(T.hp * leben), max: Math.round(T.hp * leben),
      blick: -1, winkel: 45, kraft: 60, gross: T.gross, schwebt: T.schwebt, treffer: T.treffer, tief: T.tief });
  });
  G.einheiten.forEach(e => { ebnen(e.x, 14); e.y = e.schwebt ? Math.max(80, hoehe(e.x) - e.schwebt) : hoehe(e.x); e.vy = 0; });
  freieSchussbahn(sp);
  if (lv('mauer')) mauerBauen(sp, lv('mauer'));
  sp.y = hoehe(sp.x);

  KB.start();
  naechsterZug();
  let letzt = performance.now();
  const meinG = G;
  const schritt = (jetzt) => {
    if (G !== meinG) return;
    const dt = Math.min(0.033, Math.max(0, jetzt - letzt) / 1000); KB.messen(jetzt - letzt); letzt = jetzt;
    for (let i = 0; i < VORSPULEN; i++) {
      if (i && (spielerAmZug() || !(G.vor || tempo))) break;
      if (!G.ende) kampfUpdate(dt);
      KB.update(dt);
    }
    KB.zeichnen();
    requestAnimationFrame(schritt);
  };
  requestAnimationFrame(schritt);
}

function lebend(team) { return G.einheiten.filter(e => e.hp > 0 && (!team || e.team === team)); }
function istDran(e) { return !G.ende && e.hp > 0 && e.team === G.dran; }
function spielerAmZug() { return !!G && !G.ende && G.phase === 'zielen'; }

// Es wechseln sich ab: ein Zug der Firewall, dann ein gemeinsamer Zug aller Viren.
function naechsterZug() {
  // 🛰️ Ein Kontrollserver ohne Viren gibt auf
  if (lebend('virus').every(e => e.typ === 'server')) lebend('virus').forEach(e => { e.hp = 0; KB.zerlegen(e); schweben(e.x, e.y - 60, 'Niemand mehr da: abgeschaltet', '#ffd43b'); });
  if (!lebend('virus').length) return kampfEnde(true);
  if (!lebend('spieler').length) return kampfEnde(false);
  G.dran = G.dran === 'spieler' ? 'virus' : 'spieler';
  if (G.dran === 'spieler') {
    const e = G.spieler;
    windDrehen(); G.tarnung = false;
    if (lv('patch') && e.hp < e.max) heilen(4 * lv('patch'), '🩹');
    G.phase = 'zielen';
    if (!G.munition[G.waffe]) G.waffe = 'ping';
    reglerSetzen();
  } else if (G.schlaf) {
    G.schlaf = false; G.phase = 'warten'; G.pause = 1;
    lebend('virus').forEach(e => schweben(e.x, e.y - 50, '💤', '#fff'));
  } else {
    G.phase = 'ki';
    verdoppeln();
    lebend('virus').forEach((e, i) => { e.ki = { pause: 0.3 + i * 0.4, laufRest: GEGNER_TYPEN[e.typ].laufen, plan: null, fertig: !GEGNER_TYPEN[e.typ].waffe }; });
  }
  panelZeigen();
}

// 🧫 Replikatoren verdoppeln sich in jedem zweiten Zug der Viren. Eine Kopie hat so viel Leben wie ihr Original gerade noch.
function verdoppeln() {
  if (G.kopien >= MAX_KOPIEN) return;
  for (const e of lebend('virus').filter(e => e.typ === 'replikator')) {
    e.alter = (e.alter || 0) + 1;
    if (e.alter % 2 || lebend('virus').length >= MAX_VIREN || G.kopien >= MAX_KOPIEN) continue;
    const frei = [62, -62, 124, -124, 186, -186, 248, -248].map(d => e.x + d).find(x => x > B * 0.45 && x < B - 24 && lebend().every(o => Math.abs(o.x - x) > 40));
    if (!frei) continue;
    if (++G.kopien === MAX_KOPIEN) schweben(frei, hoehe(frei) - 76, 'Speicher voll: letzte Kopie', '#fff');
    G.einheiten.push({ ...e, name: 'Kopie', x: frei, y: hoehe(frei), vy: 0, max: e.hp, alter: 0, schmerz: 0.8, xAlt: frei, hpBild: e.hp, kopie: true });
    KB.funken(frei, hoehe(frei) - 14, e.farbe, 18); TON.teilen(); schweben(frei, hoehe(frei) - 50, 'kopiert!', e.farbe);
  }
}
function serverLebt() { return lebend('virus').some(e => e.typ === 'server'); }

// Wind erst ab Stärke 2. Er dreht nur langsam, damit man aus dem letzten Schuss lernen kann.
function windDrehen() {
  const max = G.staerke < 2 ? 0 : 0.2 * G.staerke, z = Math.random() * 2 - 1;
  const neu = G.wind === null ? z * max : G.wind + z * 0.2;
  G.wind = Math.round(Math.max(-max, Math.min(max, neu)) * 10) / 10 || 0;
}

// gekaufte Zielhilfe oder die für diesen Kampf geliehene
function zielhilfeStufe() { return Math.max(lv('zielhilfe'), G.k.zielhilfe || 0); }

function heilen(wert, icon) {
  const e = G.spieler, h = Math.min(e.max - e.hp, wert);
  if (h <= 0) return;
  e.hp += h; schweben(e.x, e.y - 40, `${icon} +${h}`, '#8ce99a');
}

// ── Vorrat: Backup, VPN-Tarnung, sleep(1) ──
function vorratZeigen() {
  const box = document.getElementById('k-vorrat');
  box.innerHTML = '';
  VORRAT.filter(v => S.vorrat[v.id]).forEach(v => {
    const b = document.createElement('button');
    b.innerHTML = `${v.icon}<small>${S.vorrat[v.id]}</small>`; b.title = `${v.name}: ${v.text}`;
    b.dataset.vorrat = v.id;
    b.onclick = () => { b.blur(); vorratNutzen(v.id); };
    box.appendChild(b);
  });
}
function vorratNutzen(id) {
  if (!spielerAmZug() || !S.vorrat[id]) return;
  const e = G.spieler;
  if (id === 'backup') { if (e.hp >= e.max) return schweben(e.x, e.y - 50, 'Volles Leben!', '#fff'); heilen(lebend('virus').some(v => v.typ === 'ransomware') ? 80 : 50, '💽'); }
  if (id === 'vpn') { if (G.tarnung) return; G.tarnung = true; schweben(e.x, e.y - 50, '🕶️ getarnt', '#b197fc'); }
  if (id === 'sleep') { if (G.schlaf) return; G.schlaf = true; lebend('virus').forEach(v => schweben(v.x, v.y - 50, 'sleep(1)', '#7df9ff')); }
  S.vorrat[id]--; speichern(); TON.vorrat(); vorratZeigen(); panelZeigen();
}

// ── Panel ──
function waffenLeisteZeigen() {
  const box = document.getElementById('k-waffen');
  box.innerHTML = '';
  WAFFEN.forEach(wf => {
    if (wf.max && !lv(wf.id)) return;
    const b = document.createElement('button');
    b.dataset.waffe = wf.id; b.title = wf.name + ': ' + wf.text;
    b.onclick = () => { if (G.munition[wf.id]) { G.waffe = wf.id; panelZeigen(); } b.blur(); };
    box.appendChild(b);
  });
}
function panelZeigen() {
  const sp = spielerAmZug(), viren = lebend('virus');
  document.getElementById('k-zug').innerHTML = G.dran === 'spieler' ? '🔥 <b>Dein Zug</b>' : viren.length === 1 ? `${viren[0].icon} <b>${viren[0].name}</b> …` : '🦠 <b>Viren</b> greifen an …';
  document.querySelectorAll('#k-waffen button').forEach(b => {
    const wf = WAFFEN.find(x => x.id === b.dataset.waffe), m = G.munition[wf.id];
    b.innerHTML = `${wf.icon}<small>${m === Infinity ? '∞' : m}</small>`;
    b.classList.toggle('aktiv', G.waffe === wf.id);
    b.disabled = !sp || !m;
  });
  ['k-winkel', 'k-kraft', 'k-feuer'].forEach(id => document.getElementById(id).disabled = !sp);
  document.querySelectorAll('#k-vorrat button').forEach(b => { b.disabled = !sp || b.dataset.vorrat === 'vpn' && G.tarnung || b.dataset.vorrat === 'sleep' && G.schlaf; });
  const wd = G.wind;
  document.getElementById('k-wind').innerHTML = `💨 <b>${wd === 0 ? 'windstill' : (wd < 0 ? '◀'.repeat(Math.ceil(Math.abs(wd) * 3)) : '▶'.repeat(Math.ceil(wd * 3)))}</b>`;
}
function reglerSetzen() {
  const s = G.spieler;
  document.getElementById('k-winkel').value = s.winkel; document.getElementById('k-winkel-w').textContent = s.winkel + '°';
  document.getElementById('k-kraft').value = s.kraft; document.getElementById('k-kraft-w').textContent = s.kraft;
}
function tempoZeigen() {
  const b = document.getElementById('k-tempo');
  b.classList.toggle('aktiv', tempo);
  b.title = tempo ? 'Züge der Viren laufen schnell – klicken für normales Tempo' : 'Züge der Viren vorspulen (oder Leertaste gedrückt halten)';
}
// Tablet: Regler sind für den Finger zu grob, − und + ändern um genau 1 (gedrückt halten geht auch)
function feinKnoepfe() {
  document.querySelectorAll('.k-fein').forEach(b => {
    let uhr = null;
    const los = () => { clearTimeout(uhr); uhr = null; };
    const einmal = () => {
      if (!G || !spielerAmZug()) return los();
      const s = G.spieler, art = b.dataset.regler, [min, max] = art === 'winkel' ? [0, 90] : [10, 100];
      s[art] = Math.max(min, Math.min(max, Math.round(s[art]) + +b.dataset.um)); reglerSetzen();
    };
    b.onpointerdown = (e) => { e.preventDefault(); los(); einmal(); const weiter = () => { einmal(); uhr = setTimeout(weiter, 70); }; uhr = setTimeout(weiter, 400); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = los;
    b.oncontextmenu = (e) => e.preventDefault();
  });
}
function panelEinrichten() {
  feinKnoepfe();
  document.getElementById('k-tempo').onclick = (e) => {
    tempo = !tempo; localStorage.setItem('firewall_tempo', tempo ? 'schnell' : 'normal'); tempoZeigen(); e.currentTarget.blur();
  };
  document.getElementById('k-winkel').oninput = (e) => { G.spieler.winkel = +e.target.value; reglerSetzen(); };
  document.getElementById('k-kraft').oninput = (e) => { G.spieler.kraft = +e.target.value; reglerSetzen(); };
  document.getElementById('k-feuer').onclick = () => feuern();
  document.getElementById('k-aufgeben').onclick = () => { if (G && !G.ende && confirm('Kampf aufgeben?')) kampfEnde(false); };
}

// ── Schießen ──
function abschuss(e, winkel, kraft, waffe, schaden, nr, bahn) {
  const r = winkel * Math.PI / 180, v = kraft / 100 * VMAX;
  const ox = e.x + Math.cos(r) * 18 * e.blick, oy = e.y - 14 - Math.sin(r) * 18;
  G.geschosse.push({ x: ox, y: oy, vx: Math.cos(r) * v * e.blick, vy: -Math.sin(r) * v, waffe, schaden, von: e, alter: 0, nr, energie: waffe.energie || 0, bahn });
  KB.muendung(e, winkel, waffe.id || e.typ); TON.schuss(waffe.id || e.typ);
}
function feuern() {
  if (!spielerAmZug()) return;
  const s = G.spieler, wf = WAFFEN.find(x => x.id === G.waffe);
  if (!G.munition[wf.id]) return;
  G.munition[wf.id]--; G.schuesse++; S.statistik.schuesse++;
  const bahn = { pkte: [], winkel: s.winkel, kraft: s.kraft }; // die Spur bleibt bis zum nächsten Schuss sichtbar
  G.bahn = bahn;
  const staerker = 1 + 0.2 * lv('pruefsumme');
  // Die 🧰 Kombi-Waffe ruft ihre beiden Waffen nacheinander auf, alle anderen nur sich selbst
  let t = 0;
  for (const w of wf.id === 'kombi' ? kombiTeile().map(id => WAFFEN.find(x => x.id === id)) : [wf]) {
    for (let i = 0; i < (w.anzahl || 1); i++) G.warteschuesse.push({ t: t + i * 0.3, e: s, winkel: s.winkel, kraft: s.kraft, waffe: w, schaden: w.schaden * staerker, nr: i, bahn: t || i ? null : bahn });
    t += (w.anzahl || 1) * 0.3 + 0.5;
  }
  G.phase = 'flug'; panelZeigen();
}

function explosion(x, y, wf, schaden, von) {
  krater(x, y, wf.radius);
  KB.knall(x, y, wf.radius, wf.id || von.typ); TON.explosion(wf.radius);
  for (const e of G.einheiten) {
    if (e.hp <= 0) continue;
    const d = Math.hypot(e.x - x, e.y - 12 - y), r = wf.radius + (e.gross ? 22 : 12);
    if (d < r) {
      const wirkt = von.team === 'spieler' && e.team === 'virus' ? wirkung(wf.id, e) : 1;
      let s = schaden * (1 - 0.5 * d / r) * wirkt;
      if (e.team === 'spieler') s *= 1 - 0.15 * lv('schild');
      if (e.tief && von.team === 'spieler') { // 🥷 freilegen
        e.tief = wf.id === 'bombe' ? 0 : e.tief - 1;
        schweben(e.x, e.y - 74, e.tief ? `noch ${e.tief} Treffer bis zum Rootkit` : '⛏️ freigelegt!', '#cbd5e1');
      }
      s = Math.round(s);
      e.hp = Math.max(0, e.hp - s); if (s) e.getroffen = true;
      if (von.team === 'spieler' && e.team === 'virus') { S.statistik.schaden += s; if (!e.hp) S.statistik.geloescht++; }
      KB.getroffen(e); TON.treffer(e.team === 'spieler');
      schweben(e.x, e.y - 50, `${wirkIcon(wirkt)} −${s}`.trim(), e.team === 'spieler' ? '#ff6b6b' : wirkt > 1 ? '#8ce99a' : wirkt < 1 ? '#c5cede' : '#ffd166', 18 + s / 4 + (wirkt > 1 ? 4 : 0));
      if (e.hp <= 0) { KB.zerlegen(e); TON.geloescht(); schweben(e.x, e.y - 70, e.team === 'spieler' ? '💥 Systemabsturz!' : '🗑️ gelöscht!', '#fff');
        if (e.typ === 'server' && lebend('virus').length) { G.schlaf = true; lebend('virus').forEach(v => schweben(v.x, v.y - 60, 'keine Befehle mehr!', '#ffd43b')); } }
    }
  }
}

function kampfUpdate(dt) {
  // Viren: alle laufen, zielen und schießen kurz nacheinander, ohne aufeinander zu warten
  if (G.phase === 'ki') {
    let gerechnet = false; // Zielen kostet Rechenzeit: höchstens ein Virus pro Bild
    for (const e of lebend('virus')) {
      const ki = e.ki;
      if (ki.fertig) continue;
      ki.pause -= dt;
      if (ki.plan) { // Rohr auf das Ziel drehen
        e.winkel += (ki.plan.winkel - e.winkel) * Math.min(1, dt * 8);
        e.kraft = ki.plan.kraft; e.blick = ki.plan.blick;
      }
      if (ki.pause > 0) continue;
      if (!ki.plan) {
        if (Math.abs(e.x - G.spieler.x) < 110) ki.laufRest = 0; // nicht bis in die Firewall kriechen
        if (ki.laufRest > 0) { e.blick = Math.sign(G.spieler.x - e.x) || -1; if (!laufen(e, e.blick, dt)) ki.laufRest = 0; continue; }
        if (gerechnet) continue;
        gerechnet = true; ki.plan = kiZielen(e); ki.pause = 0.55;
      } else {
        const wf = GEGNER_TYPEN[e.typ].waffe;
        for (let i = 0; i < (wf.anzahl || 1); i++) G.warteschuesse.push({ t: i * 0.3, e, winkel: ki.plan.winkel, kraft: ki.plan.kraft, waffe: wf, schaden: wf.schaden * G.schaden * (serverLebt() ? SERVER.schaden : 1), nr: i });
        ki.fertig = true;
      }
    }
    if (lebend('virus').every(e => e.ki.fertig)) G.phase = 'flug';
  }

  // Schüsse abfeuern (Salven nacheinander)
  for (const w of G.warteschuesse) { w.t -= dt; if (w.t <= 0 && w.e.hp > 0) abschuss(w.e, w.winkel, w.kraft, w.waffe, w.schaden, w.nr, w.bahn); }
  G.warteschuesse = G.warteschuesse.filter(w => w.t > 0 && w.e.hp > 0);

  // Flug
  const ax = G.wind * 60;
  for (const g of G.geschosse) {
    for (let i = 0; i < 4 && !g.weg; i++) {
      const h = dt / 4;
      if (g.waffe.lenkt && g.vy > 0) lenken(g, h);
      g.vx += ax * h; g.vy += GRAV * h; g.x += g.vx * h; g.y += g.vy * h; g.alter += h;
      if (g.x < -200 || g.x > B + 200 || g.y > H + 50) { g.weg = true; break; }
      if (g.bahn && i === 0) g.bahn.pkte.push([g.x, g.y]);
      // Cluster teilt sich am höchsten Punkt
      if (g.waffe.splitter && !g.geteilt && g.vy > 0) {
        g.weg = true;
        for (let j = 0; j < g.waffe.splitter; j++) G.geschosse.push({ x: g.x, y: g.y, vx: g.vx + (j - (g.waffe.splitter - 1) / 2) * 45, vy: g.vy, waffe: g.waffe, schaden: g.schaden, von: g.von, geteilt: true, alter: 0, nr: j, bahn: j === 2 ? g.bahn : null });
        KB.funken(g.x, g.y, '#b197fc', 14); TON.teilen(); break;
      }
      // if-Zünder: Ist ein Virus nah, wartet er den nächsten Punkt ab und explodiert, bevor er sich wieder entfernt
      let nahZiel = false;
      if (g.waffe.nah) {
        const d = Math.min(...lebend('virus').map(e => Math.hypot(e.x - g.x, e.y - 12 - g.y)));
        nahZiel = d < g.waffe.nah && d > (g.abstand ?? Infinity); g.abstand = d;
      }
      const trifftEinheit = g.alter > 0.08 && G.einheiten.some(e => e.hp > 0 && Math.hypot(e.x - g.x, e.y - 12 - g.y) < (e.treffer || 14));
      if (nahZiel || trifftEinheit || g.y >= hoehe(g.x)) {
        explosion(g.x, g.y, g.waffe, g.schaden, g.von);
        if (g.bahn) { g.bahn.pkte.push([g.x, g.y]); g.bahn = null; } // Aufschlagpunkt merken
        // while energie > 0: huepfen()
        if (--g.energie > 0) {
          const z = lebend('virus').sort((a, b) => Math.abs(a.x - g.x) - Math.abs(b.x - g.x))[0]; // auf den nächsten Virus zu
          g.y = Math.min(g.y, hoehe(g.x)) - 6; g.vx = z ? Math.max(-90, Math.min(90, (z.x - g.x) / 1.2)) : 75; g.vy = -190; g.alter = -0.3; g.spur = []; TON.huepfen(); }
        else g.weg = true;
      }
    }
  }
  G.geschosse = G.geschosse.filter(g => !g.weg);

  // Einheiten fallen auf den Boden
  let ruhig = true;
  for (const e of G.einheiten) {
    if (e.hp <= 0 || e.schwebt) continue;
    const t = hoehe(e.x);
    if (e.y < t - 0.5) { e.vy += GRAV * dt; e.y = Math.min(t, e.y + e.vy * dt); ruhig = false; }
    else { e.y = t; e.vy = 0; }
  }

  if (G.phase === 'flug' && !G.geschosse.length && !G.warteschuesse.length && ruhig) {
    G.phase = 'warten'; G.pause = 0.45;
  }
  if (G.phase === 'warten') { G.pause -= dt; if (G.pause <= 0) naechsterZug(); }
}

// Signatur-Rakete: sucht im Sinkflug den nächsten Virus und lenkt auf ihn zu (ein vergrabenes Rootkit findet sie nicht)
function lenken(g, h) {
  const z = lebend('virus').filter(e => !e.tief && Math.abs(e.x - g.x) < g.waffe.lenkt).sort((a, b) => Math.abs(a.x - g.x) - Math.abs(b.x - g.x))[0];
  g.ziel = z || null;
  if (!z) return;
  const rest = Math.max(0.2, (z.y - 12 - g.y) / Math.max(g.vy, 120)); // geschätzte Zeit bis zum Ziel
  g.vx += Math.max(-1200, Math.min(1200, ((z.x - g.x) / rest - g.vx) * 7)) * h;
}

function laufen(e, r, dt) {
  const schritt = 120 * dt, nx = Math.max(12, Math.min(B - 12, e.x + r * schritt)), nt = hoehe(nx);
  if (nt < e.y - 4 || nx === e.x) return false; // zu steil
  e.x = nx; e.ki.laufRest -= schritt;
  if (nt > e.y) e.y = Math.min(nt, e.y + 4); else e.y = nt;
  return true;
}

// KI: Flugbahnen durchprobieren, die beste nehmen und dann absichtlich etwas daneben zielen.
// Die 🧱 Mauer sehen die Viren beim Zielen nicht, deshalb bleiben flache Schüsse in ihr stecken.
function flugbahn(e, winkel, kraft, blick, maxT = 6, ohneMauer = false) {
  const m = ohneMauer && G.mauer, boden = (x) => m && x >= m.x1 && x <= m.x2 ? Math.max(m.y, hoehe(x)) : hoehe(x);
  const r = winkel * Math.PI / 180, v = kraft / 100 * VMAX;
  let x = e.x + Math.cos(r) * 18 * blick, y = e.y - 14 - Math.sin(r) * 18, vx = Math.cos(r) * v * blick, vy = -Math.sin(r) * v;
  const h = 1 / 60, pkte = [];
  for (let t = 0; t < maxT; t += h) {
    vx += G.wind * 60 * h; vy += GRAV * h; x += vx * h; y += vy * h;
    pkte.push([x, y]);
    if (x < -200 || x > B + 200 || y > H + 50 || y >= boden(x)) break;
  }
  return pkte;
}
function kiZielen(e) {
  const ziel = G.spieler, blick = Math.sign(ziel.x - e.x) || -1;
  let best = null;
  const probe = (w, k) => {
    const b = flugbahn(e, w, k, blick, 6, true), [x, y] = b[b.length - 1];
    const d = Math.hypot(x - ziel.x, y - ziel.y);
    if (!best || d < best.d) best = { d, winkel: w, kraft: k };
  };
  for (let w = 15; w <= 80; w += 5) for (let k = 20; k <= 100; k += 4) probe(w, k);
  const grob = { ...best };
  for (let w = grob.winkel - 4; w <= grob.winkel + 4; w += 1) for (let k = grob.kraft - 4; k <= grob.kraft + 4; k += 0.5) probe(w, k);
  const T = GEGNER_TYPEN[e.typ] || { ungenau: 0 };
  const fehler = Math.max(0.5, 7 - 1.5 * G.staerke + T.ungenau - (serverLebt() ? SERVER.genauer : 0)) + (G.tarnung ? 14 : 0);
  return { blick, winkel: Math.max(5, Math.min(85, best.winkel + (Math.random() * 2 - 1) * fehler)),
    kraft: Math.max(15, Math.min(100, best.kraft + (Math.random() * 2 - 1) * fehler * 0.6)) };
}

function schweben(x, y, text, farbe, gross) { KB.text(x, y, text, farbe, gross); }

// ── Ende ──
function kampfEnde(sieg) {
  if (G.ende) return;
  G.ende = true;
  const g = G, k = g.k;
  sieg ? TON.sieg() : TON.niederlage();
  const viren = g.einheiten.filter(e => e.team === 'virus');
  const grundlohn = Math.round((40 + 20 * Math.min(4, k.gegner.length) + 10 * (k.staerke || 1) + 5 * ((k.welle || 1) - 1)) * LOHN_FAKTOR * (k.welle && k.welle <= S.welleMax ? 0.5 : 1)), lohn = grundlohn * (g.schwer ? SCHWER.lohn : 1);
  // Niederlagen auf der freiwilligen schweren Stufe zählen nicht mit und machen die Viren nicht schwächer
  const versuch = (S.versuche[k.angriff] || 0) + 1, zaehlt = sieg || !g.schwer;
  if (zaehlt) S.versuche[k.angriff] = versuch;
  // Trostlohn: für den Schaden, den man angerichtet hat, höchstens die halbe Belohnung.
  // Bezahlt wird nur, was über den besten bisherigen Versuch hinausgeht – absichtlich verlieren lohnt sich also nicht.
  const anteil = viren.reduce((s, e) => s + e.max - e.hp, 0) / viren.reduce((s, e) => s + e.max, 0);
  const bisher = S.trost[k.angriff] || 0, trost = sieg ? 0 : Math.max(0, Math.round(grundlohn * 0.5 * (anteil - bisher)));
  if (!sieg) S.trost[k.angriff] = Math.max(bisher, anteil);
  if (sieg) { buchen(lohn, 'CERT – Computer-Notfallteam', `Kopfgeld: ${k.angriff}`); if (k.welle) {
    S.welle = k.welle + 1; S.welleMax = Math.max(S.welleMax, k.welle);
    if (S.lauf && k.welle > S.rekord) { S.rekord = k.welle; g.neuerRekord = true; }
  } else if (g.schwer) S.schwer.push(k.angriff); }
  if (!sieg && k.welle) S.lauf = false;
  if (sieg && !g.spieler.getroffen) S.unberuehrt++;
  if (trost) buchen(trost, 'CERT – Computer-Notfallteam', `Aufwandsentschädigung: ${k.angriff}`);
  abzeichenPruefen();
  speichern();
  setTimeout(() => {
    if (G !== g) return;
    const zu = () => {
      document.getElementById('spielfeld').hidden = true; document.getElementById('kampf-panel').hidden = true;
      document.getElementById('icons').hidden = false; G = null; kampagneZeigen();
    };
    if (sieg) {
      const bericht = `<p>Alle Viren gelöscht. Dein Rechner ist sicher – vorerst.</p>
        <div class="abrechnung">${g.schwer ? '🔥 Doppeltes' : '🏅'} Kopfgeld: <b>+${lohn} 🪙</b><br><span class="leise">${g.schuesse} Schüsse · ${Math.ceil(g.spieler.hp)} von ${g.spieler.max} Leben übrig${versuch > 1 ? ` · geschafft im ${versuch}. Versuch` : ''}${g.spieler.getroffen ? '' : '<br>🛡️ Ohne einen einzigen Treffer!'}</span></div>` +
        (k.zielhilfe && lv('zielhilfe') < k.zielhilfe ? '<p class="geliehen">🎯 Die Zielhilfe war nur geliehen. Behalten kannst du sie bei 🏷️ eBit.</p>' : '');
      zu();
      if (k.welle) alarm(`🌐 Welle ${k.welle} geschafft!`, bericht + (g.neuerRekord ? `<div class="rekord">🏆 Neuer Rekord: <b>${S.rekord}</b> ${S.rekord === 1 ? 'Welle' : 'Wellen'} ohne Niederlage!</div>` : ''), [['🛒 Einkaufen', () => fensterOeffnen('w-bytezon')], ['📜 Bilanz', bilanzZeigen], [`⚔️ Welle ${S.welle}`, welleWarnen, 'gross']], 'gut');
      else weiter('🛡️ Angriff abgewehrt!', bericht);
      return;
    }
    const tipps = [];
    const kaufbar = [...WAFFEN.filter(x => x.max), ...UPGRADES].filter(u => lieferbar(u) && lv(u.id) < u.max && upgradePreis(u, lv(u.id)) <= S.credits);
    if (kaufbar.length) tipps.push(`🛒 Du kannst dir gerade leisten: ${kaufbar.slice(0, 5).map(u => u.icon + ' ' + u.name).join(', ')}`);
    const neben = postfachEintraege().neben;
    if (neben.length) tipps.push(`💼 ${neben.length} Nebenjob${neben.length > 1 ? 's' : ''} im Postfach bring${neben.length > 1 ? 'en' : 't'} Geld.`);
    const boni = postfachEintraege().erledigt.filter(bonusOffen).length;
    if (boni) tipps.push(`✨ Bei ${boni === 1 ? 'einem Auftrag' : boni + ' Aufträgen'} fehlen noch Boni.`);
    if (!(k.zielhilfe || lv('zielhilfe'))) tipps.push('🎯 Die Zielhilfe zeigt dir, wohin dein Schuss fliegt.');
    // Tipp zu dem Virus, der noch am meisten Leben hatte: welche Waffe hätte geholfen?
    const rest = g.einheiten.filter(e => e.team === 'virus' && e.hp > 0).sort((a, b) => b.hp - a.hp)[0];
    if (rest) { const T = GEGNER_TYPEN[rest.typ], w = T.hilft.map(id => WAFFEN.find(x => x.id === id)).filter(lieferbar);
      tipps.push(`${T.icon} <b>${T.name}:</b> ${T.taktik}${w.length ? ` 💪 Besonders wirksam: ${w.map(x => x.icon + ' ' + x.name).join(' und ')}.` : ''}`); }
    alarm('💥 Systemabsturz', `<p>Die Viren haben gewonnen, aber du hast ${Math.round(anteil * 100)} % von ihnen zerlegt.</p>
      ${trost ? `<div class="abrechnung">🩹 Aufwandsentschädigung: <b>+${trost} 🪙</b></div>` : ''}
      ${g.schwer ? '<p>🔥 Das war die schwere Stufe. „Nochmal“ startet den normalen Angriff.</p>' : lernRabatt(versuch) < lernRabatt(versuch - 1) ? '<p>🧠 Dein Virenscanner lernt dazu: Beim nächsten Versuch sind die Viren <b>10 % schwächer</b>.</p>' : ''}
      ${k.welle ? `<div class="rekord">🏆 Dein Rekord: <b>${S.rekord}</b> ${S.rekord === 1 ? 'Welle' : 'Wellen'} ohne Niederlage</div>` : ''}
      ${tipps.length ? '<div class="tipps">' + tipps.join('<br>') + '</div>' : ''}`,
      [['📧 Zum Postfach', () => { zu(); fensterOeffnen('w-postfach'); }], ['🛒 Einkaufen', () => { zu(); fensterOeffnen('w-bytezon'); }], ...(k.welle ? [['↺ Neuer Lauf', () => { zu(); laufNeu(); }]] : []), ['⚔️ Nochmal', () => { zu(); angriffStarten(k); }, 'gross']], '', zu);
  }, 1300);
}
