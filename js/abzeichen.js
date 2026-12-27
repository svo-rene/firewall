// 🏅 Abzeichen: Ziele für alle, die mehr wollen. Zu jedem gehört ein Design (spielstand.js), das man nicht kaufen kann.
// stand() liefert [geschafft, nötig]. Neues Abzeichen: hier eintragen und in DESIGNS ein Design mit „abzeichen: id“ ergänzen.
const ABZEICHEN = [
  { id: 'adlerauge', icon: '🔍', name: 'Adlerauge', text: 'Fünf Code-Reviews, bei denen alle drei Antworten auf Anhieb stimmen', stand: () => [REVIEWS.filter(reviewPerfekt).length + S.rvZufallPerfekt, 5] },
  { id: 'unberuehrt', icon: '🛡️', name: 'Unberührt', text: 'Einen Angriff gewinnen, ohne ein einziges Mal getroffen zu werden', stand: () => [S.unberuehrt, 1] },
  { id: 'randfall', icon: '🎯', name: 'Randfall-Profi', text: '20 Aufträge, bei denen auch alle versteckten Tests stimmen', stand: () => [alleErgebnisse().filter(r => r.versteckt).length, 20] },
  { id: 'blitzblank', icon: '✨', name: 'Blitzblank', text: '20 Aufträge mit dem Bonus für kurzen, sauberen Code', stand: () => [alleErgebnisse().filter(r => r.sauber).length, 20] },
  { id: 'kaeferjagd', icon: '🐞', name: 'Käferjagd', text: 'Alle Fehlersuchen gelöst', stand: () => { const l = AUFTRAEGE.filter(a => a.fehlersuche); return [l.filter(a => (S.auftraege[a.id] || {}).basis).length, l.length]; } },
  { id: 'baustelle', icon: '🏗️', name: 'Großbaustelle', text: 'Einen Großauftrag mit allen drei Teilen fertig gebaut', stand: () => [PROJEKTE.filter(projektFertig).length, 1] },
  { id: 'nerven', icon: '🔥', name: 'Nerven aus Stahl', text: 'Drei Angriffe auf der schweren Stufe gewonnen', stand: () => [S.schwer.length, 3] },
  { id: 'stamm', icon: '🎲', name: 'Stammkunden', text: 'Zehn Zufallsaufträge erledigt', stand: () => [S.zufallGeschafft, 10] },
  { id: 'wellen', icon: '🌊', name: 'Wellenbrecher', text: 'Zehn Wellen im Dauerbetrieb ohne Niederlage', stand: () => [S.rekord, 10] },
  { id: 'meister', icon: '🎓', name: 'Meisterwerk', text: 'Alle Aufträge aus dem Postfach fehlerfrei und sauber', stand: () => [AUFTRAEGE.filter(a => (S.auftraege[a.id] || {}).basis && !bonusOffen(a)).length, AUFTRAEGE.length] },
];
function alleErgebnisse() { return [...AUFTRAEGE, ...projektTeile()].map(a => S.auftraege[a.id] || {}); }
const belohnungVon = (z) => DESIGNS.find(d => d.abzeichen === z.id);

// Nach jedem Auftrag, Review und Angriff: Ist etwas dazugekommen?
function abzeichenPruefen() {
  const neu = ABZEICHEN.filter(z => !S.abzeichen.includes(z.id) && z.stand()[0] >= z.stand()[1]);
  if (!neu.length) return;
  for (const z of neu) {
    S.abzeichen.push(z.id);
    const d = belohnungVon(z); if (d && !S.designs.includes(d.id)) S.designs.push(d.id);
  }
  speichern(); abzeichenZeigen();
  if (document.getElementById('w-ebit').classList.contains('offen')) ebitZeigen();
  melde(neu.length === 1 ? `<b>${neu[0].icon} Neues Abzeichen: ${neu[0].name}</b><br>Belohnung: ${belohnungVon(neu[0]).icon} ${belohnungVon(neu[0]).name}`
    : `<b>🏅 ${neu.length} neue Abzeichen!</b><br>${neu.map(z => z.icon + ' ' + z.name).join(' · ')}`);
}

// Kurze Meldung unten rechts, die niemanden aufhält
let meldeUhr = null;
function melde(html) {
  const m = document.getElementById('meldung');
  m.innerHTML = html; m.hidden = false;
  clearTimeout(meldeUhr); meldeUhr = setTimeout(() => { m.hidden = true; }, 7000);
}

function abzeichenZeigen() {
  const box = document.getElementById('abzeichen'); if (!box) return;
  box.innerHTML = `<p>${S.abzeichen.length} von ${ABZEICHEN.length} geschafft</p>` + ABZEICHEN.map(z => {
    const hat = S.abzeichen.includes(z.id), d = belohnungVon(z), [ist, soll] = z.stand(), n = hat ? soll : Math.min(ist, soll);
    return `<div class="abz ${hat ? 'hat' : ''}"><div class="abz-bild">${z.icon}</div><div class="abz-text"><b>${z.name}</b><div>${z.text}</div>
      <div class="bil-balken"><div style="width:${100 * n / soll}%"></div></div><span class="leise">${hat ? 'Geschafft!' : `${n} von ${soll}`} · Belohnung: ${d.icon} ${d.name}</span></div>
      ${hat ? `<button class="klein" data-anlegen="${d.id}">${S.design[d.art] === d.id ? 'Ablegen' : 'Anlegen'}</button>` : '<span class="abz-schloss" aria-label="noch nicht geschafft">🔒</span>'}</div>`;
  }).join('') + '<p class="leise">Alle Designs findest du auch bei 🏷️ eBit ganz unten. Dort siehst du, wie deine Firewall damit aussieht.</p>';
  box.querySelectorAll('[data-anlegen]').forEach(b => b.onclick = () => {
    const d = DESIGNS.find(x => x.id === b.dataset.anlegen);
    if (S.design[d.art] === d.id) delete S.design[d.art]; else S.design[d.art] = d.id;
    speichern(); abzeichenZeigen();
    if (document.getElementById('w-ebit').classList.contains('offen')) ebitZeigen();
  });
}
