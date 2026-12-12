// Firewall-Fenster: Waffen und Upgrades mit dem verdienten Geld kaufen.
function ladenZeigen() {
  const box = document.getElementById('upgrades');
  box.innerHTML = '<h3>⚔️ Waffen <span class="leise">(■ = Schüsse pro Kampf)</span></h3>';
  WAFFEN.filter(u => u.max).forEach(u => box.appendChild(ladenZeile(u)));
  box.insertAdjacentHTML('beforeend', '<h3>🔧 Verbesserungen</h3>');
  UPGRADES.forEach(u => box.appendChild(ladenZeile(u)));
}

function ladenZeile(u) {
  const st = lv(u.id), voll = st >= u.max, frei = kann(u.braucht), preis = upgradePreis(u, st);
  const d = document.createElement('div');
  d.className = 'upgrade' + (frei ? '' : ' gesperrt');
  d.innerHTML = `<div class="u-icon">${frei ? u.icon : '🔒'}</div>
    <div class="u-text"><b>${u.name}</b> <span class="stufe">${'■'.repeat(st)}${'□'.repeat(u.max - st)}</span><br>
    <span class="leise">${frei ? u.text : 'Braucht <b>' + KONZEPTE[u.braucht] + '</b> – löse eine passende Mission.'}</span></div>`;
  const b = document.createElement('button');
  b.textContent = voll ? 'max' : `${preis} 🪙`;
  b.disabled = voll || !frei || S.credits < preis;
  b.onclick = () => { S.credits -= preis; S.gekauft[u.id] = st + 1; speichern(); ladenZeigen(); taskleisteZeigen(); };
  d.appendChild(b);
  return d;
}
