// 🔊 Ton: alle Klänge werden im Browser berechnet (Web Audio), es gibt keine Sounddateien.
// An/Aus über den Knopf in der Taskleiste, die Wahl merkt sich der Browser.
const TON_STANDARD = 'an';   // 'an' oder 'aus': gilt, solange niemand den Knopf benutzt hat
const TON_LAUT = 0.35;       // Gesamtlautstärke 0–1

const TON = (() => {
  const KEY = 'firewall_ton';
  let an = (localStorage.getItem(KEY) || TON_STANDARD) === 'an';
  let ac = null, aus = null, rausch = null;

  // Browser erlauben Ton erst nach einem Klick oder Tastendruck
  function bereit() {
    if (!an) return false;
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ac = new AC();
      aus = ac.createGain(); aus.gain.value = TON_LAUT;
      const begrenzer = ac.createDynamicsCompressor(); // viele Explosionen gleichzeitig sollen nicht kratzen
      aus.connect(begrenzer); begrenzer.connect(ac.destination);
      rausch = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = rausch.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac.state === 'running';
  }
  addEventListener('pointerdown', bereit);
  addEventListener('keydown', bereit);

  function huelle(laut, dauer, start) {
    const g = ac.createGain(), t = ac.currentTime + start;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(laut, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    g.connect(aus);
    return g;
  }
  function piep(von, bis, dauer, form = 'square', laut = 0.3, start = 0) {
    if (!bereit()) return;
    const o = ac.createOscillator(), t = ac.currentTime + start;
    o.type = form;
    o.frequency.setValueAtTime(von, t);
    o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
    o.connect(huelle(laut, dauer, start));
    o.start(t); o.stop(t + dauer + 0.02);
  }
  function zisch(von, bis, dauer, laut = 0.5, start = 0) {
    if (!bereit()) return;
    const q = ac.createBufferSource(), f = ac.createBiquadFilter(), t = ac.currentTime + start;
    q.buffer = rausch; q.loop = true; f.type = 'lowpass';
    f.frequency.setValueAtTime(von, t);
    f.frequency.exponentialRampToValueAtTime(bis, t + dauer);
    q.connect(f); f.connect(huelle(laut, dauer, start));
    q.start(t, Math.random() * 0.5); q.stop(t + dauer + 0.02);
  }

  const SCHUSS = {
    ping: () => piep(1250, 700, 0.16, 'sine', 0.5),
    bombe: () => { piep(190, 60, 0.28, 'sine', 0.9); zisch(1400, 200, 0.2, 0.5); },
    salve: () => piep(900, 320, 0.11, 'square', 0.25),
    zuender: () => { piep(420, 980, 0.18, 'triangle', 0.5); piep(980, 980, 0.05, 'square', 0.15, 0.2); },
    cluster: () => { piep(260, 90, 0.25, 'sawtooth', 0.35); zisch(900, 200, 0.2, 0.4); },
    hopser: () => piep(240, 560, 0.18, 'sine', 0.6),
    rakete: () => { zisch(2400, 500, 0.5, 0.45); piep(200, 700, 0.4, 'sawtooth', 0.2); },
    popup: () => { piep(820, 820, 0.07, 'triangle', 0.35); piep(620, 620, 0.1, 'triangle', 0.35, 0.08); },
    bot: () => piep(980, 640, 0.07, 'square', 0.14),
    replikator: () => { piep(520, 760, 0.08, 'sine', 0.4); piep(520, 760, 0.08, 'sine', 0.3, 0.1); },
    rootkit: () => { piep(160, 90, 0.2, 'triangle', 0.5); zisch(500, 120, 0.15, 0.3); },
    spam: () => piep(520, 300, 0.12, 'square', 0.2),
    wurm: () => piep(130, 420, 0.25, 'sawtooth', 0.3),
    trojaner: () => { piep(300, 80, 0.22, 'sawtooth', 0.35); zisch(1100, 200, 0.18, 0.4); },
    ransomware: () => { piep(110, 38, 0.5, 'sawtooth', 0.6); zisch(700, 80, 0.45, 0.6); },
  };

  function knopfZeigen() {
    const b = document.getElementById('ton');
    b.textContent = an ? '🔊' : '🔇';
    b.title = an ? 'Ton ausschalten' : 'Ton einschalten';
  }
  return {
    einrichten() {
      const b = document.getElementById('ton');
      b.onclick = () => {
        an = !an; localStorage.setItem(KEY, an ? 'an' : 'aus'); knopfZeigen(); b.blur();
        if (ac && !an) ac.suspend();
        if (an) piep(660, 880, 0.12, 'sine', 0.4);
      };
      knopfZeigen();
    },
    schuss(art) { (SCHUSS[art] || SCHUSS.ping)(); },
    explosion(radius) { zisch(500 + radius * 22, 50, 0.3 + radius / 90, Math.min(1, 0.45 + radius / 110)); piep(150, 32, 0.25 + radius / 160, 'sine', Math.min(1, 0.4 + radius / 90)); },
    treffer(spieler) { spieler ? piep(330, 110, 0.22, 'sawtooth', 0.3) : piep(700, 1050, 0.1, 'triangle', 0.4); },
    geloescht() { [880, 660, 440, 220].forEach((f, i) => piep(f, f * 0.8, 0.09, 'square', 0.22, 0.08 + i * 0.07)); },
    kasse() { piep(1180, 1180, 0.06, 'square', 0.16); piep(1570, 1570, 0.22, 'triangle', 0.35, 0.07); },
    vorrat() { [440, 660, 990].forEach((f, i) => piep(f, f, 0.09, 'sine', 0.4, i * 0.06)); },
    huepfen() { piep(260, 620, 0.14, 'sine', 0.4); },
    teilen() { [600, 760, 920, 1080, 1240].forEach((f, i) => piep(f, f, 0.06, 'triangle', 0.3, i * 0.035)); },
    alarm() { [0, 0.3].forEach(t => { piep(740, 740, 0.13, 'square', 0.18, t); piep(520, 520, 0.13, 'square', 0.18, t + 0.14); }); },
    sieg() { [523, 659, 784, 1047].forEach((f, i) => piep(f, f, i === 3 ? 0.4 : 0.14, 'triangle', 0.45, i * 0.13)); },
    niederlage() { [392, 330, 262, 165].forEach((f, i) => piep(f, f * 0.96, i === 3 ? 0.5 : 0.2, 'sawtooth', 0.22, i * 0.18)); },
  };
})();
