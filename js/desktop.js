// Desktop: Fenster, Taskleiste, Kampagnen-Leiste, Postfach, Alarm-Dialog.
let zOben = 10;

function fensterOeffnen(id) {
  const f = document.getElementById(id), aktiv = document.activeElement;
  f.classList.add('offen');
  // Der Tastatur-Fokus zieht mit um. Sonst tippt man unbemerkt im Editor hinter dem neuen Fenster weiter.
  if (aktiv && aktiv.closest('.fenster') !== f) { f.tabIndex = -1; f.focus({ preventScroll: true }); }
  f.style.zIndex = ++zOben;
  // Fenster ganz auf den Bildschirm holen (kleine Bildschirme)
  const r = f.getBoundingClientRect(), d = document.getElementById('desktop').clientWidth;
  if (r.right > d) f.style.left = Math.max(d < 700 ? 0 : 110, d - r.width - 10) + 'px';
  hoeheAnpassen(f);
  if (id === 'w-postfach') postfachZeigen();
  if (id === 'w-bytezon') bytezonZeigen();
  if (id === 'w-ebit') ebitZeigen();
  if (id === 'w-bank') bankZeigen();
  if (id === 'w-abzeichen') abzeichenZeigen();
  erstHinweis(id);
  taskleisteZeigen();
}
// Fenster endet immer über der Taskleiste, der Rest lässt sich rollen
function hoeheAnpassen(f) { f.style.maxHeight = `max(180px, calc(100% - ${f.offsetTop + 8}px))`; }

// Beim ersten Öffnen erklärt ein kurzer Streifen oben im Fenster, wozu es da ist (Texte in tour.js).
function erstHinweis(id) {
  if (!HINWEISE[id] || S.hinweise.includes(id) || document.querySelector(`#${id} .erst-hinweis`)) return;
  const d = document.createElement('div');
  d.className = 'erst-hinweis';
  d.innerHTML = `<span>${HINWEISE[id]}</span><button class="klein">Alles klar</button>`;
  d.querySelector('button').onclick = () => hinweisWeg(id);
  document.querySelector(`#${id} .inhalt`).prepend(d);
}
function hinweisWeg(id) {
  const d = document.querySelector(`#${id} .erst-hinweis`); if (!d) return;
  d.remove(); S.hinweise.push(id); speichern();
}
function fensterSchliessen(id) { hinweisWeg(id); document.getElementById(id).classList.remove('offen'); taskleisteZeigen(); }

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
      // pointercancel: der Browser hat die Berührung übernommen (sonst klebt das Fenster am Finger)
      const los = () => { hoeheAnpassen(f); removeEventListener('pointermove', bewegen); removeEventListener('pointerup', los); removeEventListener('pointercancel', los); };
      addEventListener('pointermove', bewegen); addEventListener('pointerup', los); addEventListener('pointercancel', los);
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
    b.onclick = () => { f.style.zIndex = ++zOben; f.tabIndex = -1; f.focus({ preventScroll: true }); };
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
    neben: AUFTRAEGE.filter(a => (!k || !haupt.includes(a.id)) && kann(a.konzept) && !(S.auftraege[a.id] || {}).basis)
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

// Drei Angebote statt einer langen Liste: etwas zum neuesten Begriff, eine Fehlersuche und etwas zum Wiederholen
function angebote(neben) {
  const wahl = [], nimm = (a) => { if (a && !wahl.includes(a)) wahl.push(a); };
  nimm(neben.find(a => !a.fehlersuche));
  nimm(neben.find(a => a.fehlersuche));
  nimm(neben.find(a => wahl[0] && a.konzept !== wahl[0].konzept && !a.fehlersuche && !wahl.includes(a)));
  for (const a of neben) if (wahl.length < 3) nimm(a);
  return wahl;
}

const postfachOffen = new Set(); // aufgeklappte Gruppen bleiben beim Neuzeichnen offen

function postfachZeigen() {
  const e = postfachEintraege(), k = aktSchritt();
  const karte = (a, extra = '') => `<button class="karte ${extra}" data-auftrag="${a.id}">
      <div class="kunde">${a.kunde}</div><div class="fn">${a.funktion}(…) <span class="tag blass">${a.fehlersuche ? '🐞 Fehlersuche · ' : ''}${KONZEPTE[a.konzept]}</span></div>
      <div class="karte-fuss"><span>${lohnVon(a)} 🪙 + Boni</span><span title="erledigt · fehlerfrei · sauber">${sterne(S.auftraege[a.id])}</span></div></button>`;
  let html = '<h3>⭐ Hauptmission</h3>';
  if (e.haupt) html += karte(e.haupt, 'haupt');
  else if (k && k.angriff) html += `<p class="warnung">⚠️ Virenangriff läuft! Erst abwehren, dann gibt es neue Missionen.</p><button class="gross" onclick="angriffWarnen()">⚠️ Zum Angriff</button>`;
  else html += '<p class="leise">Alle Missionen erledigt! 🏆 Weiter geht es mit 🎲 Zufallsaufträgen und dem 🌐 Dauerbetrieb.</p>';
  html += reviewKarten();
  html += projektKarten();
  html += '<h3>💼 Nebenjobs <span class="leise">(nur Geld)</span></h3>';
  const top = e.neben.length > 4 ? angebote(e.neben) : e.neben, rest = e.neben.filter(a => !top.includes(a));
  html += top.map(a => karte(a)).join('');
  for (const c of Object.keys(KONZEPTE).reverse()) {
    const g = rest.filter(a => a.konzept === c);
    if (g.length) html += `<details class="gruppe" data-gruppe="${c}" ${postfachOffen.has(c) ? 'open' : ''}><summary>${KONZEPTE[c]} <span class="leise">(${g.length} weitere${g.length > 1 ? '' : 'r'})</span></summary>${g.map(a => karte(a, 'klein')).join('')}</details>`;
  }
  if (zufallOffen()) {
    const z = zufallFertig() ? null : zufallAktuell(), doppelt = z ? z.doppelt : !S.zufall || S.zufall.tag !== heute();
    html += `<button class="karte zufall" id="zufall-karte"><div class="kunde">🎲 Zufallsauftrag${doppelt ? ' <span class="neu">heute doppelter Lohn</span>' : ''}</div>
      ${z ? `<div class="fn">${z.funktion}(…) <span class="tag blass">${KONZEPTE[z.konzept]}</span></div>` : '<div>Jedes Mal ein anderer Kunde mit anderen Zahlen.</div>'}
      <div class="karte-fuss"><span>${z ? lohnVon(z) + ' 🪙 + Boni' : 'Neu würfeln'}</span><span class="leise">${S.zufallGeschafft} geschafft</span></div></button>`;
  } else if (!e.neben.length) html += '<p class="leise">Gerade keine – lerne neue Programmierbegriffe.</p>';
  const offen = e.erledigt.filter(bonusOffen), fertig = e.erledigt.filter(a => !bonusOffen(a));
  if (offen.length) html += '<h3>✨ Hier gibt es noch Boni</h3>' + offen.map(a => karte(a, 'klein')).join('');
  if (fertig.length) html += `<details><summary>✅ Ganz fertig (${fertig.length})</summary>${fertig.map(a => karte(a, 'klein')).join('')}</details>`;
  html += `<p class="konzepte">Kann ich schon: ${S.konzepte.length ? S.konzepte.map(c => `<span class="tag">${KONZEPTE[c]}</span>`).join(' ') : '<span class="leise">noch nichts</span>'}</p>`;
  const p = document.getElementById('postfach');
  p.innerHTML = html;
  p.querySelectorAll('.gruppe').forEach(d => d.ontoggle = () => d.open ? postfachOffen.add(d.dataset.gruppe) : postfachOffen.delete(d.dataset.gruppe));
  const zk = document.getElementById('zufall-karte'); if (zk) zk.onclick = zufallOeffnen;
  const zr = document.getElementById('rv-zufall'); if (zr) zr.onclick = reviewZufallOeffnen;
  p.querySelectorAll('[data-review]').forEach(b => b.onclick = () => reviewOeffnen(b.dataset.review));
  p.querySelectorAll('[data-auftrag]').forEach(b => b.onclick = () => auftragOeffnen(auftragById(b.dataset.auftrag)));
}

// ── Alarm-Dialog ──
// art: '' = Gefahr (rot), 'gut' (grün), 'info' (blau)
// esc: was die Esc-Taste tut. Ohne Angabe: den einzigen Knopf drücken oder nur schließen. false = Esc gesperrt.
let dialogEsc = null, dialogSeit = 0;
function alarm(titel, html, knoepfe, art = '', esc) {
  document.getElementById('w-alarm').className = 'fenster alarm-fenster ' + art;
  document.getElementById('alarm-titel').textContent = titel;
  const inh = document.getElementById('alarm-inhalt');
  inh.innerHTML = html + '<div class="knoepfe"></div>';
  const kn = inh.querySelector('.knoepfe');
  knoepfe.forEach(([text, fn, klasse]) => {
    const b = document.createElement('button');
    b.textContent = text; b.className = klasse || '';
    b.onclick = () => { document.getElementById('alarm-hinter').hidden = true; dialogZu(); fn && fn(); };
    kn.appendChild(b);
  });
  document.getElementById('alarm-hinter').hidden = false;
  dialogEsc = esc === false ? null : esc || (knoepfe.length === 1 ? knoepfe[0][1] : null) || (() => {});
  dialogSeit = performance.now();
  // Der Rest der Seite ist solange aus: Mit Tab bleibt man im Fenster, Enter drückt den Hauptknopf
  document.querySelectorAll('#desktop > *:not(#alarm-hinter):not(#urkunde), #taskleiste').forEach(e => { e.inert = true; });
  const haupt = kn.querySelector('.gross') || kn.lastElementChild;
  if (haupt) haupt.focus({ preventScroll: true });
  inh.scrollTop = 0;
}
function dialogZu() { dialogEsc = null; document.querySelectorAll('[inert]').forEach(e => { e.inert = false; }); }
addEventListener('keydown', (e) => {
  if (document.getElementById('alarm-hinter').hidden) return;
  if (e.key === 'Escape' && dialogEsc) { const f = dialogEsc; e.preventDefault(); document.getElementById('alarm-hinter').hidden = true; dialogZu(); f(); }
  // Wer beim Auftauchen noch die Leertaste (Feuern, Vorspulen) oder Enter drückt, soll nicht aus Versehen etwas auswählen
  else if ([' ', 'Enter'].includes(e.key) && e.target.tagName === 'BUTTON' && (e.repeat || performance.now() - dialogSeit < 500)) e.preventDefault();
}, true);

// Wer greift an, und was hilft gegen wen? Gezeigt werden nur Waffen, die es für diese Person schon gibt.
function gegnerText(k) {
  const anzahl = {}; k.gegner.forEach(g => { anzahl[g] = (anzahl[g] || 0) + 1; });
  const neu = Object.keys(anzahl).filter(g => !S.viren.includes(g));
  if (neu.length) { S.viren.push(...neu); speichern(); }
  const liste = (ids, icon, wort) => { const l = ids.map(id => WAFFEN.find(x => x.id === id)).filter(lieferbar);
    return l.length ? `<span class="g-${wort === 'hilft' ? 'hilft' : 'prallt'}">${icon} ${wort}: ${l.map(x => `<span class="${lv(x.id) ? '' : 'g-fehlt'}">${x.icon} ${x.name}</span>`).join(', ')}</span>` : ''; };
  const fehlt = Object.keys(anzahl).some(g => GEGNER_TYPEN[g].hilft.some(id => !lv(id) && lieferbar(WAFFEN.find(x => x.id === id))));
  return `<div class="gegner ${Object.keys(anzahl).length > 2 ? 'g-viele' : ''}">` + Object.keys(anzahl).map(g => { const T = GEGNER_TYPEN[g];
    return `<div class="g-virus"><div>${anzahl[g] > 1 ? anzahl[g] + ' × ' : ''}${T.icon} <b>${T.name}</b> <span class="leise">${T.info}</span></div>
      <div class="g-mittel">${liste(T.hilft, '💪', 'hilft')} ${liste(T.prallt, '🛡️', 'prallt ab')}</div><div class="g-taktik">💡 ${T.taktik}</div></div>`; }).join('') +
    (fehlt ? '<div class="leise">Blass = hast du noch nicht, gibt es aber bei 🛒 Bytezon.</div>' : '') + '</div>';
}
// Viren, die als Nächstes angreifen (für die Hinweise im Laden)
function naechsteViren() {
  const k = aktSchritt();
  return [...new Set(k ? (k.angriff ? k.gegner : []) : S.wache && S.wache.n === S.welle ? S.wache.gegner : [])];
}

function angriffWarnen() {
  const k = aktSchritt(); if (!k || !k.angriff) return;
  const v = S.versuche[k.angriff] || 0;
  TON.alarm();
  alarm('⚠️ Virenangriff: ' + k.angriff,
    `<p>${k.text || 'Viren greifen an!'}</p>${gegnerText(k)}` +
    (k.zielhilfe && lv('zielhilfe') < k.zielhilfe ? '<p class="geliehen">🎯 Zum Ausprobieren geliehen: Die <b>Zielhilfe</b> zeigt dir in diesem Kampf den Anfang der Flugbahn.</p>' : '') +
    (v ? `<p class="leise">Versuch ${v + 1}. Dein Virenscanner hat dazugelernt: Die Viren sind ${Math.round(100 - 100 * lernRabatt(v))} % schwächer.</p>` : ''),
    [['🛒 Erst einkaufen', () => fensterOeffnen('w-bytezon')], ['🔥 Schwer (2 × Kopfgeld)', () => angriffStarten(k, true)], ['⚔️ Abwehren!', () => angriffStarten(), 'gross']]);
  // Die schwere Stufe gibt es erst, wenn der erste Angriff geschafft ist
  if (!S.fertig.includes('a:Erster Kontakt')) [...document.querySelectorAll('#alarm-inhalt button')].find(b => b.textContent.startsWith('🔥')).remove();
}

function welleWarnen() {
  const k = naechsteWelle();
  alarm('🌐 ' + k.angriff, `<p>${k.text}</p>${gegnerText(k)}
    <div class="rekord">🏆 Rekord: <b>${S.rekord}</b> ${S.rekord === 1 ? 'Welle' : 'Wellen'} ohne Niederlage<br>
    <span class="leise">${S.lauf ? `Dein Lauf: ${S.welle - 1} geschafft` : 'Für den Rekord zählt nur ein Lauf ab Welle 1 ohne Niederlage. Mit ↺ fängst du einen neuen an.'}</span></div>
    ${k.welle <= S.welleMax ? '<p class="leise">Diese Welle kennst du schon, deshalb gibt es das halbe Kopfgeld.</p>' : ''}`,
    [['🛒 Einkaufen', () => fensterOeffnen('w-bytezon')], ['📜 Bilanz', bilanzZeigen], ...(S.welle > 1 ? [['↺ Neuer Lauf', laufNeu]] : []), ['⚔️ Los!', () => angriffStarten(k), 'gross']]);
}
// Neuer Lauf im Dauerbetrieb: wieder bei Welle 1, die Ausrüstung bleibt
function laufNeu() {
  S.welle = 1; S.lauf = true; S.wache = null;
  Object.keys(S.versuche).filter(n => n.startsWith('Dauerbetrieb')).forEach(n => delete S.versuche[n]);
  speichern(); welleWarnen();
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
