// Desktop: Fenster, Taskleiste, Kampagnen-Leiste, Postfach, Alarm-Dialog.
let zOben = 10;

function fensterOeffnen(id) {
  const f = document.getElementById(id);
  f.classList.add('offen');
  f.style.zIndex = ++zOben;
  // Fenster ganz auf den Bildschirm holen (kleine Bildschirme)
  const r = f.getBoundingClientRect(), d = document.getElementById('desktop').clientWidth;
  if (r.right > d) f.style.left = Math.max(110, d - r.width - 10) + 'px';
  if (id === 'w-postfach') postfachZeigen();
  if (id === 'w-bytezon') bytezonZeigen();
  if (id === 'w-ebit') ebitZeigen();
  if (id === 'w-bank') bankZeigen();
  taskleisteZeigen();
}
function fensterSchliessen(id) { document.getElementById(id).classList.remove('offen'); taskleisteZeigen(); }

function fensterEinrichten() {
  document.querySelectorAll('.fenster:not(.alarm-fenster)').forEach(f => {
    f.addEventListener('pointerdown', () => { f.style.zIndex = ++zOben; });
    f.querySelector('.zu').onclick = () => fensterSchliessen(f.id);
    const leiste = f.querySelector('.titelleiste');
    leiste.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      const r = f.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      const bewegen = (ev) => {
        f.style.left = Math.max(0, Math.min(innerWidth - 80, ev.clientX - dx)) + 'px';
        f.style.top = Math.max(0, Math.min(innerHeight - 80, ev.clientY - dy)) + 'px';
      };
      const los = () => { removeEventListener('pointermove', bewegen); removeEventListener('pointerup', los); };
      addEventListener('pointermove', bewegen); addEventListener('pointerup', los);
    });
  });
  document.querySelectorAll('[data-oeffne]').forEach(b => b.onclick = () => fensterOeffnen(b.dataset.oeffne));
}

function taskleisteZeigen() {
  const t = document.getElementById('task-fenster');
  t.innerHTML = '';
  document.querySelectorAll('.fenster.offen:not(.alarm-fenster)').forEach(f => {
    const b = document.createElement('button');
    b.textContent = f.dataset.titel;
    b.onclick = () => { f.style.zIndex = ++zOben; };
    t.appendChild(b);
  });
  document.getElementById('k-credits').textContent = `🪙 ${S.credits}`;
  shopsZeigen();
}

// Leiste oben: wo stehe ich in der Kampagne?
function kampagneZeigen() {
  const el = document.getElementById('kampagne-leiste');
  el.innerHTML = KAMPAGNE.map((k, i) => {
    const art = k.mission ? 'mission' : (k.gegner || []).includes('ransomware') ? 'boss' : 'angriff';
    const icon = art === 'mission' ? '📧' : art === 'boss' ? '🔒' : '🦠';
    const zustand = schrittFertig(k) ? 'fertig' : i === S.schritt ? 'jetzt' : 'spaeter';
    const titel = k.mission ? 'Mission: ' + auftragById(k.mission).kunde : 'Angriff: ' + k.angriff;
    return `<span class="schritt ${art} ${zustand}" title="${titel}">${zustand === 'fertig' ? '✔' : icon}</span>`;
  }).join('<span class="linie"></span>');
  const k = aktSchritt();
  document.getElementById('icon-angriff').hidden = !(k && k.angriff);
  document.getElementById('icon-welle').hidden = !!k;
  const offen = postfachEintraege().haupt ? 1 : 0;
  const badge = document.getElementById('badge-post');
  badge.hidden = !offen; badge.textContent = offen;
  for (const [id, ware] of [['badge-bytezon', WAFFEN], ['badge-ebit', UPGRADES]]) {
    const n = neueWare(ware).length, b = document.getElementById(id);
    b.hidden = !n; b.textContent = 'neu';
  }
  taskleisteZeigen();
}

// ── Postfach ──
function postfachEintraege() {
  const k = aktSchritt(), haupt = hauptMissionen();
  return {
    haupt: k && k.mission ? auftragById(k.mission) : null,
    neben: AUFTRAEGE.filter(a => !haupt.includes(a.id) && kann(a.konzept) && !(S.auftraege[a.id] || {}).basis)
      .sort((a, b) => Object.keys(KONZEPTE).indexOf(b.konzept) - Object.keys(KONZEPTE).indexOf(a.konzept)), // das Neueste zuerst
    // Boni noch offen zuerst, ganz fertige zuletzt
    erledigt: AUFTRAEGE.filter(a => (S.auftraege[a.id] || {}).basis).sort((a, b) => bonusOffen(b) - bonusOffen(a)),
  };
}

function bonusOffen(a) { const r = S.auftraege[a.id] || {}; return (r.versteckt ? 0 : 1) + (r.sauber ? 0 : 1); }

function sterne(r) {
  r = r || {};
  return (r.basis ? '✅' : '▫️') + (r.versteckt ? '🛡️' : '▫️') + (r.sauber ? '✨' : '▫️');
}

function postfachZeigen() {
  const e = postfachEintraege(), k = aktSchritt();
  const karte = (a, extra = '') => `<button class="karte ${extra}" data-auftrag="${a.id}">
      <div class="kunde">${a.kunde}</div><div class="fn">${a.funktion}(…) <span class="tag blass">${a.fehlersuche ? '🐞 Fehlersuche · ' : ''}${KONZEPTE[a.konzept]}</span></div>
      <div class="karte-fuss"><span>${lohnVon(a)} 🪙 + Boni</span><span title="erledigt · fehlerfrei · sauber">${sterne(S.auftraege[a.id])}</span></div></button>`;
  let html = '<h3>⭐ Hauptmission</h3>';
  if (e.haupt) html += karte(e.haupt, 'haupt');
  else if (k && k.angriff) html += `<p class="warnung">⚠️ Virenangriff läuft! Erst abwehren, dann gibt es neue Missionen.</p><button class="gross" onclick="angriffWarnen()">⚠️ Zum Angriff</button>`;
  else html += '<p class="leise">Alle Missionen erledigt! 🏆 Mit dem 🌐 Dauerbetrieb geht es weiter.</p>';
  html += '<h3>💼 Nebenjobs <span class="leise">(nur Geld)</span></h3>';
  html += e.neben.length ? e.neben.map(a => karte(a)).join('') : '<p class="leise">Gerade keine – lerne neue Programmierbegriffe.</p>';
  const offen = e.erledigt.filter(bonusOffen), fertig = e.erledigt.filter(a => !bonusOffen(a));
  if (offen.length) html += '<h3>✨ Hier gibt es noch Boni</h3>' + offen.map(a => karte(a, 'klein')).join('');
  if (fertig.length) html += `<details><summary>✅ Ganz fertig (${fertig.length})</summary>${fertig.map(a => karte(a, 'klein')).join('')}</details>`;
  html += `<p class="konzepte">Kann ich schon: ${S.konzepte.length ? S.konzepte.map(c => `<span class="tag">${KONZEPTE[c]}</span>`).join(' ') : '<span class="leise">noch nichts</span>'}</p>`;
  const p = document.getElementById('postfach');
  p.innerHTML = html;
  p.querySelectorAll('[data-auftrag]').forEach(b => b.onclick = () => auftragOeffnen(auftragById(b.dataset.auftrag)));
}

// ── Alarm-Dialog ──
// art: '' = Gefahr (rot), 'gut' (grün), 'info' (blau)
function alarm(titel, html, knoepfe, art = '') {
  document.getElementById('w-alarm').className = 'fenster alarm-fenster ' + art;
  document.getElementById('alarm-titel').textContent = titel;
  const inh = document.getElementById('alarm-inhalt');
  inh.innerHTML = html + '<div class="knoepfe"></div>';
  const kn = inh.querySelector('.knoepfe');
  knoepfe.forEach(([text, fn, klasse]) => {
    const b = document.createElement('button');
    b.textContent = text; b.className = klasse || '';
    b.onclick = () => { document.getElementById('alarm-hinter').hidden = true; fn && fn(); };
    kn.appendChild(b);
  });
  document.getElementById('alarm-hinter').hidden = false;
  inh.scrollTop = 0;
}

function gegnerText(k) {
  const anzahl = {}; k.gegner.forEach(g => { anzahl[g] = (anzahl[g] || 0) + 1; });
  return Object.keys(anzahl).map(g => `<div>${anzahl[g] > 1 ? anzahl[g] + ' × ' : ''}${GEGNER_TYPEN[g].icon} <b>${GEGNER_TYPEN[g].name}</b> <span class="leise">${GEGNER_TYPEN[g].info}</span></div>`).join('');
}

function angriffWarnen() {
  const k = aktSchritt(); if (!k || !k.angriff) return;
  const v = S.versuche[k.angriff] || 0;
  TON.alarm();
  alarm('⚠️ Virenangriff: ' + k.angriff,
    `<p>${k.text || 'Viren greifen an!'}</p><div class="gegner">${gegnerText(k)}</div>` +
    (v ? `<p class="leise">Versuch ${v + 1}. Dein Virenscanner hat dazugelernt: Die Viren sind ${Math.round(100 - 100 * lernRabatt(v))} % schwächer.</p>` : ''),
    [['🛒 Erst einkaufen', () => fensterOeffnen('w-bytezon')], ['🔥 Schwer (2 × Kopfgeld)', () => angriffStarten(k, true)], ['⚔️ Abwehren!', () => angriffStarten(), 'gross']]);
  // Die schwere Stufe gibt es erst, wenn der erste Angriff geschafft ist
  if (!S.fertig.includes('a:Erster Kontakt')) [...document.querySelectorAll('#alarm-inhalt button')].find(b => b.textContent.startsWith('🔥')).remove();
}

function welleWarnen() {
  const k = welle(S.welle);
  alarm('🌐 ' + k.angriff, `<p>${k.text}</p><div class="gegner">${gegnerText(k)}</div>
    <p class="leise">Geschaffte Wellen bisher: ${S.welle - 1}</p>`,
    [['🛒 Vorrat kaufen', () => fensterOeffnen('w-bytezon')], ['📜 Bilanz', bilanzZeigen], ['⚔️ Los!', () => angriffStarten(k), 'gross']]);
}

// Nach einer erledigten Mission oder einem gewonnenen Angriff: Abrechnung und nächster Schritt in EINEM Fenster.
// extra: weitere Knöpfe, z. B. „Boni nachholen“
function weiter(titel, bericht, extra = []) {
  const alt = aktSchritt();
  if (alt && !S.fertig.includes(schrittName(alt))) S.fertig.push(schrittName(alt));
  schrittBerechnen(); speichern(); kampagneZeigen();
  const k = aktSchritt();
  if (!k) return alarm(titel, bericht, [['🏆 Zur Bilanz', bilanzZeigen, 'gross']], 'gut');
  const kommt = k.angriff ? `🦠 Virenangriff: <b>${k.angriff}</b>` : `📧 Auftrag von <b>${auftragById(k.mission).kunde}</b> <span class="leise">(${lohnVon(auftragById(k.mission))} 🪙 + Boni)</span>`;
  const neu = [...neueWare(WAFFEN).map(() => 'w-bytezon'), ...neueWare(UPGRADES).map(() => 'w-ebit')];
  alarm(titel, `${bericht}<div class="naechstes"><span class="leise">Als Nächstes</span><br>${kommt}</div>`, [
    ...extra,
    ['🛒 Einkaufen', () => { fensterOeffnen(neu[0] || 'w-bytezon'); }],
    k.angriff ? ['⚠️ Zum Angriff', angriffWarnen, 'gross'] : ['📧 Nächster Auftrag', () => auftragOeffnen(auftragById(k.mission)), 'gross'],
  ], 'gut');
}
