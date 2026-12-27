// Einführung beim ersten Start: nur drei Schritte. Alles andere erklärt ein kurzer Hinweis, wenn man es zum ersten Mal öffnet.
const TOUR = [
  { titel: '🔥 Willkommen bei FirewallOS', text: 'Du bist Freelancer: Kunden schicken dir Aufträge, du löst sie in <b>Python</b> und wirst dafür bezahlt. Mit dem Geld rüstest du deine Firewall auf, denn immer wieder greifen <b>Viren</b> an.' },
  { ziel: '#kampagne-leiste', titel: 'Dein Fahrplan', text: 'Das kommt als Nächstes: 📧 Auftrag, 🦠 Virenangriff, 🔒 Endgegner. Was erledigt ist, wird grün.' },
  { ziel: '[data-oeffne="w-postfach"]', titel: '📧 Los geht’s!', text: 'Dein erster Auftrag liegt schon im Postfach.', fertig: true },
];

// Fenster → Hinweis beim ersten Öffnen
const HINWEISE = {
  'w-ide': '🐍 Hier schreibst du deinen Code. <b>▶ Testen</b> prüft die Beispiele, <b>📤 Abgeben</b> bringt dein Geld. Dein Code wird automatisch gespeichert.',
  'w-review': '🔍 Hier <b>liest</b> du Code von anderen und wirst dafür bezahlt. Drei Fragen, je zwei Versuche. Richtig Geld gibt es nur auf Anhieb, also erst lesen, dann klicken.',
  'w-suche': '🔎 Du hängst fest? Such nach der Fehlermeldung oder beschreib, was passiert. Hier stehen Tipps, aber keine fertigen Lösungen.',
  'w-bytezon': '🛒 Hier gibt es <b>Waffen</b> und <b>Vorrat</b> gegen Viren. Nicht jede Waffe wirkt gegen jeden Virus: 💪 heißt stark, 🛡️ heißt schwach. Manches wird erst lieferbar, wenn du den passenden Programmierbegriff gelernt hast.',
  'w-ebit': '🏷️ Hier gibt es gebrauchte <b>Verbesserungen</b>: mehr Leben, Zielhilfe, eine Mauer. Ganz unten: <b>Design</b> für deine Firewall.',
  'w-abzeichen': '🏅 Abzeichen bekommst du für besondere Leistungen. Zu jedem gibt es ein <b>Design</b> für deine Firewall geschenkt, das man nirgends kaufen kann.',
  'w-bank': '🏦 Hier siehst du jeden Lohn und jede Ausgabe. Dein Kontostand steht auch immer unten in der Leiste.',
};

let tourNr = 0;

function tourStarten() {
  tourNr = 0;
  S.hinweise = []; // auch die Hinweise in den Fenstern noch einmal zeigen
  document.getElementById('tour').hidden = false;
  tourZeigen();
}

function tourZeigen() {
  document.querySelectorAll('.tour-ziel').forEach(e => e.classList.remove('tour-ziel'));
  const t = TOUR[tourNr], blase = document.getElementById('tour-blase');
  blase.innerHTML = `<div class="tour-titel">${t.titel}</div><div>${t.text}</div>
    <div class="tour-fuss"><span class="leise">${tourNr + 1} / ${TOUR.length}</span>
      ${tourNr && !t.fertig ? '<button id="tour-zurueck" class="klein">← Zurück</button>' : ''}
      ${t.fertig ? '' : '<button id="tour-ueberspringen" class="klein">Überspringen</button>'}
      <button id="tour-weiter" class="gross">${t.fertig ? '📧 Postfach öffnen' : 'Weiter →'}</button></div>`;
  const ziel = t.ziel && document.querySelector(t.ziel);
  blase.className = '';
  if (ziel) {
    ziel.classList.add('tour-ziel');
    const r = ziel.getBoundingClientRect(), bw = 340;
    let x = r.right + 16, y = r.top;
    if (x + bw > innerWidth) x = Math.max(10, r.left - bw - 16);
    if (r.top > innerHeight - 220) { y = r.top - 190; x = Math.min(innerWidth - bw - 10, Math.max(10, r.left - bw + r.width)); }
    if (r.width > 300) { x = r.left + r.width / 2 - bw / 2; y = r.bottom + 14; } // breite Ziele (Leiste oben): darunter
    blase.style.left = x + 'px'; blase.style.top = Math.max(10, y) + 'px';
  } else {
    blase.className = 'mitte';
    blase.style.left = ''; blase.style.top = '';
  }
  document.getElementById('tour-weiter').onclick = () => {
    if (t.fertig) { tourEnde(); fensterOeffnen('w-postfach'); }
    else { tourNr++; tourZeigen(); }
  };
  const z = document.getElementById('tour-zurueck'); if (z) z.onclick = () => { tourNr--; tourZeigen(); };
  const u = document.getElementById('tour-ueberspringen'); if (u) u.onclick = () => { tourEnde(); fensterOeffnen('w-postfach'); };
}

function tourEnde() {
  document.querySelectorAll('.tour-ziel').forEach(e => e.classList.remove('tour-ziel'));
  document.getElementById('tour').hidden = true;
  S.tourGesehen = true; speichern();
}
