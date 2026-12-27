// 👤 Mehrere Personen an einem Computer: Jede hat einen eigenen Spielstand in diesem Browser.
// Namen (Spitznamen reichen) bleiben auf diesem Gerät. Ein Passwort gibt es nicht, es ist nur Ordnung, kein Schutz.
// Dazu der Tab-Schutz: Ist derselbe Spielstand zweimal offen, spielt nur der zuletzt geöffnete Tab weiter.

const PROFILE_KEY = 'firewall_profile';
const PROFIL_ICONS = ['🦊', '🐼', '🦉', '🐙', '🦖', '🐝', '🐧', '🦄', '🐸', '🐱', '🦁', '🐳'];
function profilSchluessel(id) { return id ? 'firewall_save2_' + id : 'firewall_save2'; } // die erste Person behält den alten Schlüssel

let PROFILE = (() => {
  try { const p = JSON.parse(localStorage.getItem(PROFILE_KEY)); if (Array.isArray(p) && p.length) return p; } catch (e) {}
  return [{ id: '', name: 'Person 1', icon: PROFIL_ICONS[0] }];
})();
function profileSpeichern() { localStorage.setItem(PROFILE_KEY, JSON.stringify(PROFILE)); }

// Wer in diesem Tab spielt, merkt sich sessionStorage. Nach dem Schließen wird wieder gefragt.
const profilGewaehlt = sessionStorage.getItem('firewall_profil');
let PROFIL = PROFILE.find(p => p.id === profilGewaehlt) || PROFILE[0];
const SAVE_KEY = profilSchluessel(PROFIL.id);

function profilStand(p) {
  try { const s = JSON.parse(localStorage.getItem(profilSchluessel(p.id))); return s && 'schritt' in s ? s : null; } catch (e) { return null; }
}
function profilWechseln(p) {
  codeSichern(); aktAuftrag = null; // nichts mehr speichern, was zum alten Spielstand gehört
  sessionStorage.setItem('firewall_profil', p.id);
  location.reload();
}
function profilNeu(name) {
  const p = { id: Date.now().toString(36), name: name.slice(0, 20), icon: PROFIL_ICONS.find(i => !PROFILE.some(q => q.icon === i)) || '🙂' };
  PROFILE.push(p); profileSpeichern(); profilWechseln(p);
}

// Muss beim Start gefragt werden? Ja, wenn in diesem Tab noch niemand gewählt hat und es schon einen Spielstand gibt.
function profilFrageNoetig() { return profilGewaehlt === null && PROFILE.some(profilStand); }

// danach: was passiert, wenn die Person dieselbe bleibt
function profileZeigen(danach, start = false) {
  const karten = PROFILE.map((p, i) => {
    const s = p === PROFIL ? S : profilStand(p), n = s ? (s.fertig || []).length : 0;
    return `<div class="profil"><button class="profil-wahl" data-i="${i}"><span class="profil-icon">${p.icon}</span><span><b>${w(p.name)}</b><br><span class="leise">${n ? `${Math.min(n, KAMPAGNE.length)} von ${KAMPAGNE.length} Schritten · ${+s.credits || 0} 🪙` : 'noch nicht gespielt'}</span></span></button>
      <button class="klein" data-name="${i}" title="Umbenennen">✏️</button>${PROFILE.length > 1 ? `<button class="klein" data-weg="${i}" title="Löschen">🗑️</button>` : ''}</div>`;
  }).join('');
  alarm('👤 Wer spielt?', `${karten}
    <form class="profil-neu"><input id="profil-name" maxlength="20" autocomplete="off" placeholder="Neuer Name (Spitzname reicht)" aria-label="Neuer Name"><button class="gross">➕ Neu anfangen</button></form>
    <p class="leise">Jede Person hat ihren eigenen Spielstand. Namen und Spielstände bleiben in diesem Browser.</p>`,
  start ? [] : [['Zurück', danach]], 'info', start ? false : danach);
  const box = document.getElementById('alarm-inhalt'), zu = () => { document.getElementById('alarm-hinter').hidden = true; dialogZu(); };
  box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
    const p = PROFILE[b.dataset.i];
    if (p !== PROFIL) return profilWechseln(p);
    sessionStorage.setItem('firewall_profil', p.id); zu(); if (danach) danach();
  });
  box.querySelectorAll('[data-name]').forEach(b => b.onclick = () => {
    const p = PROFILE[b.dataset.name], n = (prompt('Neuer Name:', p.name) || '').trim();
    if (n) { p.name = n.slice(0, 20); profileSpeichern(); profilAnzeigen(); profileZeigen(danach, start); }
  });
  box.querySelectorAll('[data-weg]').forEach(b => b.onclick = () => {
    const p = PROFILE[b.dataset.weg];
    if (!confirm(`„${p.name}“ mit dem ganzen Spielstand löschen? Das lässt sich nicht rückgängig machen.`)) return;
    localStorage.removeItem(profilSchluessel(p.id));
    PROFILE = PROFILE.filter(q => q !== p); profileSpeichern();
    if (p === PROFIL) { aktAuftrag = null; sessionStorage.removeItem('firewall_profil'); location.reload(); } else profileZeigen(danach, start);
  });
  box.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    const n = document.getElementById('profil-name').value.trim();
    if (!n) return document.getElementById('profil-name').focus();
    // Hat die einzige Person noch gar nicht gespielt, bekommt sie einfach diesen Namen
    if (PROFILE.length === 1 && !profilStand(PROFIL)) { PROFIL.name = n; profileSpeichern(); profilAnzeigen(); zu(); if (danach) danach(); } else profilNeu(n);
  };
  const erste = box.querySelector('.profil-wahl'); if (erste) erste.focus();
}
function profilAnzeigen() { document.getElementById('profil').innerHTML = `${PROFIL.icon} <span class="lang">${w(PROFIL.name)}</span>`; }

// ── Tab-Schutz ──
const TAB = { id: Math.random().toString(36).slice(2), key: 'firewall_tab_' + PROFIL.id, meins: false };
function tabUebernehmen() { TAB.meins = true; localStorage.setItem(TAB.key, TAB.id); }
function tabAktiv() {
  if (TAB.meins && localStorage.getItem(TAB.key) !== TAB.id) tabPausieren();
  return TAB.meins;
}
function tabPausieren() {
  if (!TAB.meins) return;
  TAB.meins = false;
  const d = document.createElement('div');
  d.id = 'tab-pause';
  d.innerHTML = `<div><h2>⏸️ Hier pausiert</h2><p>Das Spiel läuft gerade in einem anderen Tab weiter.</p><button class="gross">Hier weiterspielen</button></div>`;
  d.querySelector('button').onclick = () => location.reload(); // lädt den neuesten Stand und übernimmt
  document.body.appendChild(d); d.querySelector('button').focus();
}
addEventListener('storage', (e) => { if (e.key === TAB.key) tabAktiv(); });
