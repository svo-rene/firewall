// Einführung beim ersten Start: erklärt die Oberfläche Schritt für Schritt.
const TOUR = [
  { titel: '🔥 Willkommen bei FirewallOS', text: 'Du bist Freelancer: Kunden schicken dir Programmieraufträge, du löst sie in <b>Python</b> und wirst dafür bezahlt. Aber Vorsicht – immer wieder greifen <b>Viren</b> deinen Rechner an. Kurz zeige ich dir, wo was ist.' },
  { ziel: '#kampagne-leiste', titel: 'Dein Fahrplan', text: 'Hier oben siehst du, was als Nächstes kommt: 📧 ist ein Auftrag, 🦠 ein Virenangriff, 🔒 der Endgegner. Was erledigt ist, wird grün.' },
  { ziel: '[data-oeffne="w-postfach"]', titel: '📧 Aufträge', text: 'Dein Postfach. Hier wartet die <b>Hauptmission</b>, außerdem <b>Nebenjobs</b>, mit denen du dir etwas dazuverdienen kannst.' },
  { ziel: '[data-oeffne="w-ide"]', titel: '🐍 Code-Editor', text: 'Hier schreibst du deinen Code. Links steht genau, was die Funktion bekommt und zurückgeben soll. Mit <b>▶ Testen</b> probierst du deinen Code an den Beispielen aus, mit <b>📤 Abgeben</b> bekommst du dein Geld. Wenn du hängst: <b>💡 Tipps</b>. Boni gibt es für fehlerfreien und kurzen Code.' },
  { ziel: '#icon-hefter', titel: '📒 Hefter', text: 'Dein Informatik-Hefter. Nach jedem Auftrag steht hier, was du <b>neu gelernt</b> hast – mit Beispielen zum Nachschlagen. Du kannst auch selbst <b>Notizen</b> reinschreiben und eigene Seiten anlegen.' },
  { ziel: '#icon-suche', titel: '🔎 Suchfix', text: 'Du hängst fest? Such im Netz! Gib deine Frage oder die Fehlermeldung ein, zum Beispiel „meine Funktion gibt None zurück“. Die Lösung steht da nicht – aber gute Tipps.' },
  { ziel: '#icon-bytezon', titel: '🛒 Bytezon', text: 'Der große Online-Shop für <b>Waffen</b> gegen Viren. Manche Waffen sind erst lieferbar, wenn du den passenden Programmierbegriff gelernt hast.' },
  { ziel: '#icon-ebit', titel: '🏷️ eBit', text: 'Gebrauchte <b>Verbesserungen</b> von privat: mehr Speicher, Zielhilfe, eine Mauer vor deiner Firewall … Halte Ausschau nach <b>⚡ Blitzangeboten</b>!' },
  { ziel: '#icon-arena', titel: '🎯 Trainingsplatz', text: 'Hier übst du das Zielen ohne Risiko. Gewonnene Angriffe kannst du hier wiederholen und <b>⭐ Sterne</b> sammeln.' },
  { ziel: '#icon-design', titel: '🎨 PixelPracht', text: 'Geld übrig? Hier gibt es neue Farben, Symbole und Schussspuren für deine Firewall. Manche Designs gibt es nur mit genug ⭐ Sternen.' },
  { ziel: '#icon-bank', titel: '🏦 Sparbyte', text: 'Deine Banking-App. Hier siehst du jeden <b>Lohn</b>, den dir Kunden überweisen, und jede <b>Ausgabe</b> beim Einkaufen.' },
  { ziel: '#k-credits', titel: '🪙 Kontostand', text: 'Dein aktueller Kontostand steht immer unten in der Taskleiste.' },
  { ziel: '#info', titel: 'ℹ️ Work in progress', text: 'Das Spiel ist noch in Arbeit. Hier findest du die Einführung wieder und kannst Rückmeldungen geben.' },
  { titel: '🚀 Los geht’s!', text: 'Dein erster Auftrag liegt schon im Postfach.', fertig: true },
];

let tourNr = 0;

function tourStarten() {
  tourNr = 0;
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
