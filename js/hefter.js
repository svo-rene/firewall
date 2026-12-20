// 📒 Hefter: ein Informatik-Hefter auf dem Desktop.
// - Grundlagen-Seiten sind von Anfang an da.
// - Nach jedem gelösten Auftrag kommen dessen Lern-Seiten dazu (Feld „lernen“ in auftraege.js).
// - Zu jeder Seite kann man eine eigene Notiz schreiben, dazu gibt es einen Notizblock und eigene Seiten.
// Gespeichert wird nur, was man selbst schreibt (S.hefter); welche Seiten da sind, ergibt sich aus den gelösten Aufträgen.

const HEFTER_GRUNDLAGEN = [
  { id: 'g-editor', titel: 'So löst du einen Auftrag',
    text: `<ol>
      <li>Lies im Code-Editor links die <b>Aufgabe</b>: Was <b>bekommt</b> die Funktion, was soll sie <b>zurückgeben</b>?</li>
      <li>Schau dir die <b>Beispiele</b> an: Links steht der Aufruf, rechts das gewünschte Ergebnis.</li>
      <li>Schreibe deinen Code und klicke <b>▶ Testen</b> (oder Strg + Enter). Grün = stimmt, rot = stimmt noch nicht.</li>
      <li>Hängst du fest? Klicke <b>💡 Tipp anzeigen</b> – die Tipps werden Schritt für Schritt genauer. Oder suche im <b>🔎 Suchfix</b>.</li>
      <li>Wenn alles grün ist: <b>📤 Abgeben</b>. Dann laufen auch die versteckten Tests (Randfälle).</li>
    </ol>
    <b>Boni:</b> 🛡️ wenn auch alle Randfälle stimmen, ✨ wenn dein Code nicht länger ist als erwartet. Du kannst jederzeit nachbessern und nochmal abgeben.`,
    code: 'def funktionsname(parameter):\n    # hier kommt dein Code hin (eingerückt!)\n    return ergebnis\n\n# Selbst ausprobieren – unter die Funktion schreiben:\nprint(funktionsname(5))' },
  { id: 'g-fehler', titel: 'Fehlermeldungen lesen',
    text: `Keine Panik bei roten Meldungen! Python sagt dir, <b>in welcher Zeile</b> und <b>was</b> schiefging.
    <ul>
      <li><b>SyntaxError</b> – Schreibfehler: oft ein fehlender Doppelpunkt <code>:</code> oder eine Klammer.</li>
      <li><b>IndentationError</b> – falsche Einrückung: Nach <code>def</code>, <code>if</code>, <code>for</code> muss eingerückt werden.</li>
      <li><b>NameError</b> – unbekannter Name: Tippfehler oder Anführungszeichen vergessen.</li>
      <li><b>TypeError</b> – Text und Zahl gemischt, z. B. <code>"Nr. " + 5</code>.</li>
      <li><b>None</b> als Ergebnis – das <code>return</code> fehlt.</li>
    </ul>`,
    code: '# Zeile 2: Schreibfehler (Syntax)\nif x > 3      # ← Doppelpunkt fehlt\nif x > 3:     # richtig' },
  { id: 'g-kampf', titel: 'Kampf: Winkel, Kraft und Wind',
    text: `Bei einem Virenangriff bist du die Firewall links. Du stellst nur <b>Winkel</b> und <b>Kraft</b> ein und wählst eine <b>Waffe</b>.
    <ul>
      <li>↑ ↓ Winkel · ← → Kraft · Zifferntasten Waffe · Leertaste feuern</li>
      <li>Nach jedem deiner Schüsse ist <b>ein</b> Virus dran, reihum.</li>
      <li>Zu kurz? Mehr Kraft oder einen Winkel näher an 45°. Zu weit? Weniger Kraft. Bei 45° bringt jeder Kraftpunkt ungefähr gleich viel mehr Weite.</li>
      <li>Verloren? Beim nächsten Versuch ist das Gelände etwas flacher.</li>
      <li>Ab dem dritten Angriff kann <b>Wind</b> wehen. Die Zahl sagt, wie stark (1 bis 3), die Pfeile, wohin. Gegen den Wind brauchst du mehr Kraft, mit dem Wind weniger. Er bleibt mindestens drei Züge gleich – merk dir, was geklappt hat!</li>
      <li>Steht ein <b>Hügel</b> zwischen dir und dem Virus, schieß <b>steiler</b> (60–70°) und mit mehr Kraft.</li>
      <li>Deine 🧱 Mauer fängt nur Schüsse der Viren ab – deine eigenen fliegen hindurch.</li>
      <li>Spezialwaffen springen nach dem Schuss wieder auf 🔹 Ping zurück.</li>
      <li>Merke dir Winkel und Kraft von guten Schüssen – hier im Hefter ist Platz dafür!</li>
    </ul>
    <b>⭐ Sterne:</b> Pro Angriff gibt es bis zu drei: gewinnen · am Ende noch mindestens die Hälfte deiner Leben · nicht mehr Schüsse als das Ziel. Fehlende Sterne holst du dir auf dem 🎯 Trainingsplatz. Jeder neue Stern bringt 10 🪙, viele Sterne schalten Designs bei 🎨 PixelPracht frei.<br>
    <b>📦 Datenkisten:</b> Triff sie mit einem Schuss – drin sind Geld, Munition oder eine Reparatur. Treffen die Viren eine Kiste, ist sie kaputt.<br>
    <b>🦠 Die Viren:</b>
    <ul>
      <li>✉️ <b>Spam-Bot</b> schießt immer zweimal, aber ungenau.</li>
      <li>🐛 <b>Wurm</b> kriecht heran. Bei halbem Leben teilt er sich in ein kleines Wurmteil – lieber mit einem kräftigen Schuss erledigen.</li>
      <li>🐴 <b>Trojaner</b> zielt genau und tarnt sich jeden zweiten Zug als 📄 Datei. Getarnt bekommt er nur halben Schaden – schieß dann lieber auf ein anderes Virus.</li>
      <li>📢 <b>Adware</b> stellt Pop-up-Fenster in die Luft. Die fangen deine Schüsse ab. Schieß sie weg (eine Explosion in der Nähe reicht) oder steil darüber hinweg.</li>
      <li>🔒 <b>Ransomware</b> hat drei Phasen: Ab ⅔ Leben fährt sie einen Schild hoch und ruft einen Spam-Bot, ab ⅓ schießt sie drei Mal pro Zug. Der 🔑 Entschlüsseler knackt Schilde und Tarnung.</li>
    </ul>
    Neue Waffen gibt es bei 🛒 Bytezon, Verbesserungen bei 🏷️ eBit. Manche gibt es erst, wenn du einen neuen Programmierbegriff gelernt hast.`,
    code: '' },
];

function hefterStand() {
  if (!S.hefter) S.hefter = {};
  const h = S.hefter;
  h.notizen = h.notizen || {}; h.eigene = h.eigene || []; h.gelesen = h.gelesen || [];
  return h;
}

// Alle Seiten in Reihenfolge: Notizblock, Grundlagen, gelernte Seiten (nach Begriff), eigene Seiten
function hefterSeiten() {
  const h = hefterStand(), seiten = [];
  seiten.push({ id: 'notizblock', gruppe: '📝 Notizen', titel: 'Notizblock', art: 'notizblock' });
  HEFTER_GRUNDLAGEN.forEach(g => seiten.push({ ...g, gruppe: '🧭 Grundlagen', art: 'grundlage' }));
  Object.keys(KONZEPTE).forEach(k => {
    AUFTRAEGE.filter(a => a.konzept === k && (a.lernen || []).length).forEach(a => {
      const geloest = !!S.auftraege[a.id]; // Seiten gibt es, sobald man den Auftrag geöffnet hat
      a.lernen.forEach((l, i) => seiten.push({ ...l, id: `${a.id}-${i}`, gruppe: '🎓 ' + KONZEPTE[k], art: 'gelernt', auftrag: a, gesperrt: !geloest }));
    });
  });
  h.eigene.forEach(e => seiten.push({ ...e, gruppe: '✏️ Eigene Seiten', art: 'eigene' }));
  return seiten;
}

function hefterUngelesen() {
  const h = hefterStand();
  return hefterSeiten().filter(s => s.art === 'gelernt' && !s.gesperrt && !h.gelesen.includes(s.id)).length;
}
function hefterBadge() {
  const b = document.getElementById('badge-hefter'); if (!b) return;
  const n = hefterUngelesen();
  b.hidden = !n; b.textContent = n;
}

// Welche Seite passt zu einem Auftrag? Seine eigene, sonst die erste gelernte zum selben Begriff, sonst die Anleitung.
function hefterSeiteZu(a) {
  const seiten = hefterSeiten().filter(s => s.art === 'gelernt' && !s.gesperrt);
  const eigen = seiten.find(s => s.auftrag === a);
  if (eigen) return eigen.id;
  const begriff = seiten.find(s => s.auftrag.konzept === a.konzept);
  return begriff ? begriff.id : 'g-editor';
}

let hefterAktiv = 'g-editor';

function hefterOeffnen(id) {
  if (id) hefterAktiv = id;
  fensterOeffnen('w-hefter');
}

function hefterZeigen() {
  const h = hefterStand(), alle = hefterSeiten();
  const filter = norm(document.getElementById('h-filter').value.trim());
  const passt = s => !filter || norm([s.titel, s.text || '', s.code || '', h.notizen[s.id] || ''].join(' ').replace(/<[^>]+>/g, ' ')).includes(filter);
  if (!alle.some(s => s.id === hefterAktiv && !s.gesperrt)) hefterAktiv = 'g-editor';
  const aktiv = alle.find(x => x.id === hefterAktiv);
  if (aktiv.art === 'gelernt' && !h.gelesen.includes(aktiv.id)) { h.gelesen.push(aktiv.id); speichern(); }

  // Register links
  let html = '', gruppe = null;
  alle.forEach(s => {
    if (s.gruppe !== gruppe) {
      gruppe = s.gruppe;
      const inGruppe = alle.filter(x => x.gruppe === gruppe);
      const zu = inGruppe.filter(x => x.gesperrt).length;
      html += `<div class="h-gruppe">${gruppe}${zu ? ` <span class="leise">${inGruppe.length - zu}/${inGruppe.length}</span>` : ''}</div>`;
    }
    if (s.gesperrt) return;
    if (!passt(s)) return;
    const neu = s.art === 'gelernt' && !h.gelesen.includes(s.id);
    const notiz = h.notizen[s.id] && s.art !== 'notizblock' ? ' ✏️' : '';
    html += `<button class="h-eintrag ${s.id === hefterAktiv ? 'aktiv' : ''}" data-id="${s.id}">${w(s.titel)}${notiz}${neu ? ' <span class="h-neu">neu</span>' : ''}</button>`;
  });
  const gesperrt = alle.filter(s => s.gesperrt).length;
  if (gesperrt && !filter) html += `<div class="h-gesperrt">🔒 ${gesperrt} Seiten kommen noch dazu, wenn du neue Aufträge öffnest.</div>`;
  const liste = document.getElementById('h-liste');
  liste.innerHTML = html;
  liste.querySelectorAll('.h-eintrag').forEach(b => b.onclick = () => { hefterAktiv = b.dataset.id; hefterZeigen(); });

  // Seite rechts
  const s = alle.find(x => x.id === hefterAktiv), nr = alle.filter(x => !x.gesperrt).indexOf(s) + 1;
  const box = document.getElementById('h-seite');
  const kopf = `<div class="h-kopf"><span>Informatik · Python</span><span>Seite ${nr}</span></div>`;
  if (s.art === 'notizblock') {
    box.innerHTML = kopf + `<h2>📝 Notizblock</h2><p class="leise">Hier ist Platz für alles: gute Schüsse (Winkel/Kraft), eigene Merksätze, Fragen an die Lehrkraft … Wird automatisch gespeichert.</p>
      <textarea class="h-notiz gross" data-id="notizblock" placeholder="Schreib hier rein …">${w(h.notizen.notizblock || '')}</textarea>`;
  } else if (s.art === 'eigene') {
    box.innerHTML = kopf + `<input class="h-titel-feld" value="${w(s.titel).replace(/"/g, '&quot;')}" placeholder="Überschrift">
      <textarea class="h-notiz gross" data-eigene="${s.id}" placeholder="Schreib hier rein …">${w(s.text || '')}</textarea>
      <button class="klein h-loeschen">🗑️ Seite löschen</button>`;
    const e = h.eigene.find(x => x.id === s.id);
    box.querySelector('.h-titel-feld').oninput = (ev) => { e.titel = ev.target.value || 'Ohne Titel'; speichern(); const b = liste.querySelector(`[data-id="${s.id}"]`); if (b) b.textContent = e.titel; };
    box.querySelector('[data-eigene]').oninput = (ev) => { e.text = ev.target.value; speichern(); };
    box.querySelector('.h-loeschen').onclick = () => {
      if (!confirm(`Seite „${e.titel}“ wirklich löschen?`)) return;
      h.eigene = h.eigene.filter(x => x.id !== s.id); speichern(); hefterAktiv = 'notizblock'; hefterZeigen();
    };
  } else {
    const quelle = s.auftrag ? `<div class="h-quelle">Gelernt bei: ${s.auftrag.kunde} – <code>${s.auftrag.funktion}()</code></div>` : '';
    box.innerHTML = kopf + `<h2>${w(s.titel)}</h2>${quelle}<div class="h-text">${s.text}</div>
      ${s.code ? `<pre class="h-code">${w(s.code)}</pre>` : ''}
      <div class="h-notiz-titel">✏️ Meine Notiz zu dieser Seite</div>
      <textarea class="h-notiz" data-id="${s.id}" placeholder="Was willst du dir merken? In eigenen Worten …">${w(h.notizen[s.id] || '')}</textarea>`;
  }
  box.querySelectorAll('textarea[data-id]').forEach(t => t.oninput = () => {
    const v = t.value;
    if (v.trim()) h.notizen[t.dataset.id] = v; else delete h.notizen[t.dataset.id];
    speichern();
  });
  box.scrollTop = 0;
  hefterBadge();
}

// Beim Schließen gelten alle sichtbaren Seiten als gesehen (der „neu“-Marker bleibt nicht ewig stehen)
function hefterAlleGelesen() {
  const h = hefterStand();
  hefterSeiten().filter(s => s.art === 'gelernt' && !s.gesperrt && !h.gelesen.includes(s.id)).forEach(s => h.gelesen.push(s.id));
  speichern(); hefterBadge();
}

function hefterEinrichten() {
  document.getElementById('h-filter').addEventListener('input', hefterZeigen);
  document.getElementById('h-neu').onclick = () => {
    const h = hefterStand(), id = 'e' + Date.now();
    h.eigene.push({ id, titel: 'Neue Seite', text: '' });
    speichern(); hefterAktiv = id; hefterZeigen();
    const f = document.querySelector('.h-titel-feld'); if (f) { f.focus(); f.select(); }
  };
}
