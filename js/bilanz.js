// 📜 Bilanz nach dem Finale und 🎓 Urkunde zum Ausdrucken (oder als PDF speichern).
// Der Name für die Urkunde wird nirgends gespeichert.

function bilanzZahlen() {
  const auf = AUFTRAEGE.map(a => S.auftraege[a.id] || {}); // ohne Zufallsaufträge
  return {
    auftraege: auf.filter(a => a.basis).length,
    fehlerfrei: auf.filter(a => a.versteckt).length,
    sauber: auf.filter(a => a.sauber).length,
    verdient: S.buchungen.filter(b => b.betrag > 0).reduce((s, b) => s + b.betrag, 0),
    angriffe: KAMPAGNE.filter(k => k.angriff && schrittFertig(k)),
  };
}

function bilanzZeigen() {
  const z = bilanzZahlen(), n = AUFTRAEGE.length;
  const balken = (wert, text) => `<div class="bil-zeile"><span>${text}</span><div class="bil-balken"><div style="width:${100 * wert / n}%"></div></div><b>${wert} / ${n}</b></div>`;
  const kaempfe = z.angriffe.map(k => { const v = S.versuche[k.angriff] || 1; return `<div>${v === 1 ? '🥇' : v === 2 ? '🥈' : '🥉'} ${k.angriff}${S.schwer.includes(k.angriff) ? ' 🔥' : ''} <span class="leise">${v === 1 ? 'auf Anhieb' : `im ${v}. Versuch`}</span></div>`; }).join('');
  alarm('🏆 Geschafft! Deine Bilanz', `
    <p>Die Ransomware ist gelöscht, alle Kunden sind versorgt. Dein Rechner ist sicher!</p>
    ${balken(z.auftraege, '✅ Aufträge')}${balken(z.fehlerfrei, '🛡️ fehlerfrei')}${balken(z.sauber, '✨ sauber')}
    <div class="bil-zahlen">
      <div><b>${z.verdient}</b>🪙 verdient</div><div><b>${S.statistik.geloescht}</b>Viren gelöscht</div>
      <div><b>${S.statistik.schuesse}</b>Schüsse</div><div><b>${S.rekord || S.welleMax}</b>${S.rekord ? 'Wellen-Rekord' : 'Wellen'}</div><div><b>${S.zufallGeschafft}</b>Zufalls­aufträge</div><div><b>${reviewsGeschafft()}</b>Code-Reviews</div>
      <div><b>${PROJEKTE.filter(projektFertig).length} / ${PROJEKTE.length}</b>Groß­aufträge</div><div><b>${S.abzeichen.length} / ${ABZEICHEN.length}</b>Abzeichen</div>
    </div>
    <div class="bil-kaempfe">${kaempfe}</div>
    <p>Das kannst du jetzt: ${['start', ...S.konzepte].map(c => `<span class="tag">${KONZEPTE[c]}</span>`).join(' ')}</p>
    <label class="bil-name">🎓 Name für deine Urkunde: <input id="urkunde-name" maxlength="40" autocomplete="off"> <button id="urkunde-druck">🖨️ Drucken</button></label>`,
  [['Schließen'], ['🌐 Dauerbetrieb', welleWarnen, 'gross']], 'gut');
  document.getElementById('urkunde-druck').onclick = () => urkundeDrucken(document.getElementById('urkunde-name').value.trim());
}

function urkundeDrucken(name) {
  const z = bilanzZahlen(), u = document.getElementById('urkunde');
  u.innerHTML = `<div class="u-rahmen">
    <div class="u-logo">🔥 FirewallOS</div>
    <h1>Urkunde</h1>
    <p class="u-name">${name ? w(name) : '&nbsp;'}</p>
    <p>hat als Freelancer <b>${z.auftraege} Aufträge</b> in Python programmiert,<br>davon <b>${z.fehlerfrei}</b> fehlerfrei und <b>${z.sauber}</b> besonders sauber,<br>${S.zufallGeschafft ? `dazu <b>${S.zufallGeschafft}</b> Zufallsaufträge,<br>` : ''}${PROJEKTE.some(projektFertig) ? `<b>${PROJEKTE.filter(projektFertig).length === 1 ? 'einen Großauftrag' : PROJEKTE.filter(projektFertig).length + ' Großaufträge'}</b> mit je drei Teilen gebaut,<br>` : ''}${reviewsGeschafft() ? `<b>${reviewsGeschafft() === 1 ? 'ein Code-Review' : reviewsGeschafft() + ' Code-Reviews'}</b> geschrieben<br>` : ''}
    und alle <b>${z.angriffe.length} Virenangriffe</b> abgewehrt.</p>
    <p>Beherrscht: <b>${['start', ...S.konzepte].map(c => KONZEPTE[c]).join(' · ')}</b></p>
    ${S.welleMax ? `<p>Dauerbetrieb: <b>${S.rekord ? `${S.rekord} Wellen ohne Niederlage` : `Welle ${S.welleMax} geschafft`}</b></p>` : ''}
    <div class="u-fuss"><span>${new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}</span><span>Unterschrift der Lehrkraft</span></div>
  </div>`;
  u.hidden = false;
  window.print();
  u.hidden = true;
}
