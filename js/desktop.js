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
  if (id === 'w-hefter') hefterZeigen();
  if (id === 'w-arena') arenaZeigen();
  if (id === 'w-design') designZeigen();
  taskleisteZeigen();
}
function fensterSchliessen(id) { document.getElementById(id).classList.remove('offen'); if (id === 'w-hefter') hefterAlleGelesen(); taskleisteZeigen(); }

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
  hefterBadge();
}

// Leiste oben: wo stehe ich in der Kampagne?
function kampagneZeigen() {
  const el = document.getElementById('kampagne-leiste');
  el.innerHTML = KAMPAGNE.map((k, i) => {
    const art = k.mission ? 'mission' : (k.gegner || []).includes('ransomware') ? 'boss' : 'angriff';
    const icon = art === 'mission' ? '📧' : art === 'boss' ? '🔒' : '🦠';
    const zustand = i < S.schritt ? 'fertig' : i === S.schritt ? 'jetzt' : 'spaeter';
    const st = S.sterne[i] || 0;
    const titel = k.mission ? 'Mission: ' + auftragById(k.mission).kunde : 'Angriff: ' + k.angriff + (i < S.schritt ? ' ' + '⭐'.repeat(st) + '☆'.repeat(3 - st) : '');
    return `<span class="schritt ${art} ${zustand}" title="${titel}">${i < S.schritt ? '✔' : icon}${k.angriff && i < S.schritt ? `<i class="mini-sterne">${'★'.repeat(st)}</i>` : ''}</span>`;
  }).join('<span class="linie"></span>');
  const k = aktSchritt();
  document.getElementById('icon-angriff').hidden = !(k && k.angriff);
  const offen = postfachEintraege().haupt ? 1 : 0;
  const badge = document.getElementById('badge-post');
  badge.hidden = !offen; badge.textContent = offen;
  taskleisteZeigen();
}

// ── Postfach ──
function postfachEintraege() {
  const k = aktSchritt(), haupt = hauptMissionen();
  return {
    haupt: k && k.mission ? auftragById(k.mission) : null,
    neben: AUFTRAEGE.filter(a => !haupt.includes(a.id) && kann(a.konzept)).sort((x, y) => fertig(x) - fertig(y)),
    erledigt: AUFTRAEGE.filter(a => haupt.includes(a.id) && S.auftraege[a.id] && S.auftraege[a.id].basis),
  };
}

function fertig(a) { const r = S.auftraege[a.id] || {}; return r.basis && r.versteckt && r.sauber ? 1 : 0; }

function sterne(r) {
  r = r || {};
  return (r.basis ? '✅' : '▫️') + (r.versteckt ? '🛡️' : '▫️') + (r.sauber ? '✨' : '▫️');
}

function postfachZeigen() {
  const e = postfachEintraege(), k = aktSchritt();
  const karte = (a, extra = '') => `<button class="karte ${extra}" data-auftrag="${a.id}">
      <div class="kunde">${a.kunde}</div><div class="fn">${a.funktion}(…)</div>
      <div class="karte-fuss"><span>${a.lohn} 🪙 + Boni</span><span title="erledigt · fehlerfrei · sauber">${sterne(S.auftraege[a.id])}</span></div></button>`;
  let html = '<h3>⭐ Hauptmission</h3>';
  if (e.haupt) html += karte(e.haupt, 'haupt');
  else if (k && k.angriff) html += `<p class="warnung">⚠️ Virenangriff läuft! Erst abwehren, dann gibt es neue Missionen.</p><button class="gross" onclick="angriffWarnen()">⚠️ Zum Angriff</button>`;
  else html += '<p class="leise">Alle Missionen erledigt! 🏆</p>';
  html += '<h3>💼 Nebenjobs <span class="leise">(nur Geld)</span></h3>';
  html += e.neben.length ? e.neben.map(a => karte(a)).join('') : '<p class="leise">Gerade keine – lerne neue Programmierbegriffe.</p>';
  if (e.erledigt.length) html += `<h3>✅ Erledigt${e.erledigt.some(a => !fertig(a)) ? ' <span class="leise">(▫️ = Bonus noch holbar)</span>' : ''}</h3>` + e.erledigt.map(a => karte(a, 'klein')).join('');
  const gelernt = [...(AUFTRAEGE.some(a => a.konzept === 'start' && (S.auftraege[a.id] || {}).basis) ? ['start'] : []), ...S.konzepte];
  html += `<p class="konzepte">Kann ich schon: ${gelernt.length ? gelernt.map(c => `<span class="tag">${KONZEPTE[c]}</span>`).join(' ') : '<span class="leise">noch nichts</span>'}</p>`;
  const p = document.getElementById('postfach');
  p.innerHTML = html;
  p.querySelectorAll('[data-auftrag]').forEach(b => b.onclick = () => auftragOeffnen(auftragById(b.dataset.auftrag)));
}

// ── Alarm-Dialog ──
function alarm(titel, html, knoepfe) {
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
}

function angriffWarnen() {
  const k = aktSchritt(); if (!k || !k.angriff) return;
  const typen = [...new Set(k.gegner)];
  const namen = typen.map(g => { const T = GEGNER_TYPEN[g], n = k.gegner.filter(x => x === g).length;
    return `<li>${T.icon} <b>${n > 1 ? n + '× ' : ''}${T.name}</b> – ${T.verhalten}</li>`; }).join('');
  const rek = S.versuche[S.schritt] ? `<p class="leise">Versuch ${S.versuche[S.schritt] + 1}. Das Gelände ist diesmal flacher.</p>` : '';
  alarm('⚠️ Virenangriff: ' + k.angriff,
    `<p>${k.text || 'Viren greifen an!'}</p><ul class="gegner-liste">${namen}</ul>
    <p class="leise">⭐ Sterne: gewinnen · am Ende noch mindestens die Hälfte deiner Leben · höchstens ${k.zuege || zuegeZiel(k)} Schüsse</p>${rek}${angebotHinweis()}`,
    [['🛒 Erst einkaufen', () => fensterOeffnen('w-bytezon')], ['🎯 Erst üben', () => fensterOeffnen('w-arena')], ['⚔️ Abwehren!', () => angriffStarten(), 'gross']]);
}

// Nach einer erledigten Mission oder einem gewonnenen Angriff
function weiter() {
  S.schritt++; neuesAngebot(); speichern(); kampagneZeigen();
  const k = aktSchritt();
  if (!k) alarm('🏆 Geschafft!', '<p>Alle Missionen erledigt und alle Angriffe abgewehrt. Dein Rechner ist sicher!</p>', [['OK']]);
  else if (k.angriff) setTimeout(angriffWarnen, 400);
  else if (k.mission) setTimeout(() => alarm('📧 Neue Mission',
    `<p>Neuer Auftrag von <b>${auftragById(k.mission).kunde}</b>.</p>${angebotHinweis()}`,
    [['Später'], ['📧 Öffnen', () => auftragOeffnen(auftragById(k.mission)), 'gross']]), 400);
}
