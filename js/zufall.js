// 🎲 Zufallsaufträge: Vorlagen mit wechselnden Zahlen und Namen. So gibt es auch nach dem Finale immer etwas zu programmieren.
// Jede Person bekommt andere Zahlen (saat), der erste neue Auftrag eines Tages zahlt doppelt.
//
// Neue Vorlage: unten eintragen. bau(z) liefert den Auftrag, z ist der Würfel:
//   z.zahl(von, bis), z.aus([...]) und z.liste(anzahl, von, bis)
//   funktion, parameter (nur Text), rechne(...args) = richtige Lösung in JavaScript, eingaben = zwei sichtbare Beispiele, danach versteckte

const ZUFALL_VORLAGEN = [
  { konzept: 'start', lohn: 30, zeilen: 2, bau(z) {
    const [was, wer] = z.aus([['Kletterhalle', 'Person'], ['Bootsverleih', 'Stunde'], ['Minigolfplatz', 'Runde']]), p = z.zahl(3, 9), g = z.zahl(2, 15);
    return { kunde: '🎟️ ' + was, story: 'Unsere Kasse ist kaputt. Wir brauchen schnell eine neue.', funktion: 'kosten', parameter: 'anzahl',
      aufgabe: `Schreibe <code>kosten(anzahl)</code>. Die Grundgebühr ist ${g} €, dazu kommen ${p} € pro ${wer}. <code>anzahl</code> sagt, wie viele es sind.`,
      tipp: 'Bei 0 bleibt nur die Grundgebühr übrig.', rechne: n => g + p * n, eingaben: [[2], [z.zahl(4, 9)], [0], [1], [z.zahl(20, 60)]] }; } },
  { konzept: 'start', lohn: 30, zeilen: 2, bau(z) {
    const [vor, nach, was] = z.aus([['Zimmer von ', '!', 'Türschilder'], ['Achtung, ', ' übt Flöte.', 'Warnschilder'], ['Dieses Heft gehört ', '.', 'Etiketten']]);
    return { kunde: '🪧 Druckerei Klecks', story: `Wir drucken ${was} für die ganze Schule.`, funktion: 'schild', parameter: 'name',
      aufgabe: `Schreibe <code>schild(name)</code>. Für den Namen Kim kommt <code>"${vor}Kim${nach}"</code> heraus.`,
      tipp: 'Achte auf jedes Leerzeichen und auf das Satzzeichen am Ende.', rechne: n => vor + n + nach, eingaben: [['Kim'], [z.aus(['Yusuf', 'Lena', 'Mika'])], [''], ['Anna Lena']] }; } },
  { konzept: 'if', lohn: 45, zeilen: 4, bau(z) {
    const ab = z.zahl(3, 12) * 10, v = z.zahl(3, 8);
    return { kunde: '📦 Versandhaus Karton', story: 'Wann kostet der Versand etwas? Das soll jetzt der Computer entscheiden.', funktion: 'versand', parameter: 'betrag',
      aufgabe: `Schreibe <code>versand(betrag)</code>. Ab ${ab} € ist der Versand kostenlos (<code>0</code>), sonst kostet er <code>${v}</code>.`,
      tipp: `Was passiert bei genau ${ab} €? „Ab“ heißt: ${ab} gehört schon dazu.`, rechne: b => b >= ab ? 0 : v, eingaben: [[ab + 25], [ab - 15], [ab], [ab - 1], [0]] }; } },
  { konzept: 'if', lohn: 50, zeilen: 7, bau(z) {
    const g = z.zahl(8, 19) * 5, s = g - z.zahl(4, 7) * 5, [a, b, c] = z.aus([['Gold', 'Silber', 'Bronze'], ['Profi', 'Fan', 'Neuling'], ['Hai', 'Delfin', 'Seepferdchen']]);
    return { kunde: '🏅 Sportbund Medaille', story: 'Wir vergeben Abzeichen nach Punkten.', funktion: 'abzeichen', parameter: 'punkte',
      aufgabe: `Schreibe <code>abzeichen(punkte)</code>. Ab ${g} Punkten <code>"${a}"</code>, ab ${s} Punkten <code>"${b}"</code>, sonst <code>"${c}"</code>.`,
      tipp: `Prüfe genau ${g} und genau ${s} Punkte.`, rechne: p => p >= g ? a : p >= s ? b : c, eingaben: [[g + 5], [s + 2], [s - 9], [g], [s], [g - 1], [s - 1]] }; } },
  { konzept: 'for', lohn: 60, zeilen: 6, bau(z) {
    const t = z.zahl(3, 7);
    return { kunde: '🔢 Zahlenzoo', story: `Wir sammeln alle Zahlen, die durch ${t} teilbar sind.`, funktion: 'zoo_summe', parameter: 'n',
      aufgabe: `Schreibe <code>zoo_summe(n)</code>. Addiere alle Zahlen von 1 bis <code>n</code>, die durch ${t} teilbar sind. Tipp: <code>i % ${t} == 0</code>.`,
      tipp: `Ist n selbst durch ${t} teilbar, gehört es dazu.`, rechne: n => { let s = 0; for (let i = t; i <= n; i += t) s += i; return s; }, eingaben: [[2 * t + 1], [4 * t + 2], [3 * t], [t - 1], [0], [100]] }; } },
  { konzept: 'for', lohn: 55, zeilen: 6, extra: 'texte', bau(z) {
    const b = z.aus(['a', 'e', 'n', 's']);
    return { kunde: '📰 Zeitung Tintenfass', story: `Die Taste „${b}“ klemmt. Wie oft brauchen wir sie eigentlich?`, funktion: 'zaehle_taste', parameter: 'text',
      aufgabe: `Schreibe <code>zaehle_taste(text)</code>. Zähle, wie oft der Buchstabe <code>"${b}"</code> vorkommt, auch großgeschrieben.`,
      tipp: 'Zählst du auch die großen Buchstaben mit? Und was passiert bei einem leeren Text?', rechne: s => [...s.toLowerCase()].filter(x => x === b).length,
      eingaben: [['Ananassaft'], ['Seesterne essen'], [''], [b.toUpperCase() + b], ['xyz']] }; } },
  { konzept: 'for', lohn: 45, zeilen: 5, bau(z) {
    const [t, was] = z.aus([['o-', 'Perlenketten'], ['~^', 'Wellenmuster'], ['<>', 'Zäune']]);
    return { kunde: '🎨 Bastelstube Glitzer', story: `Wir brauchen Vorlagen für ${was}.`, funktion: 'muster', parameter: 'n',
      aufgabe: `Schreibe <code>muster(n)</code>. Hänge <code>"${w(t)}"</code> genau <code>n</code>-mal aneinander.`,
      tipp: 'Bei 0 kommt ein leerer Text heraus.', rechne: n => t.repeat(n), eingaben: [[3], [z.zahl(4, 7)], [0], [1]] }; } },
  { konzept: 'listen', lohn: 60, zeilen: 6, bau(z) {
    const g = z.zahl(10, 30);
    return { kunde: '🌡️ Freibad Arschbombe', story: 'An wie vielen Tagen war es warm genug?', funktion: 'warme_tage', parameter: 'grad',
      aufgabe: `Schreibe <code>warme_tage(grad)</code>. <code>grad</code> ist eine Liste von Temperaturen. Zähle, wie viele <b>mehr als</b> ${g} Grad haben.`,
      tipp: `Genau ${g} Grad zählt nicht mit. Und eine leere Liste ergibt 0.`, rechne: l => l.filter(x => x > g).length,
      eingaben: [[[g + 3, g - 4, g + 1]], [[g + 2, g + 5, g - 1, g + 9]], [[]], [[g, g + 1]], [[g - 1]]] }; } },
  { konzept: 'listen', lohn: 65, zeilen: 6, bau(z) {
    const g = z.zahl(12, 40);
    return { kunde: '🎣 Angelverein Haken', story: 'Kleine Fische müssen zurück ins Wasser.', funktion: 'behalten', parameter: 'fische',
      aufgabe: `Schreibe <code>behalten(fische)</code>. Gib eine neue Liste mit allen Längen zurück, die <b>mindestens</b> ${g} cm haben. Tipp: <code>.append(...)</code>.`,
      tipp: `Ein Fisch mit genau ${g} cm darf bleiben. Und eine leere Liste bleibt leer.`, rechne: l => l.filter(x => x >= g),
      eingaben: [[[g + 6, g - 3, g + 1]], [[g - 5, g + 10]], [[]], [[g, g - 1]], [[g - 2]]] }; } },
  { konzept: 'listen', lohn: 60, zeilen: 5, bau(z) {
    const k = z.zahl(2, 9);
    return { kunde: '🏷️ Flohmarkt Krimskrams', story: `Alles wird teurer. Leider auch bei uns: überall ${k} € mehr.`, funktion: 'neue_preise', parameter: 'preise',
      aufgabe: `Schreibe <code>neue_preise(preise)</code>. Gib eine neue Liste zurück, in der jeder Preis um ${k} größer ist.`,
      tipp: 'Bei einer leeren Liste kommt auch eine leere Liste heraus.', rechne: l => l.map(x => x + k), eingaben: [[[5, 10]], [z.liste(4, 1, 30)], [[]], [[0]]] }; } },
  { konzept: 'listen', lohn: 55, zeilen: 6, fehlersuche: true, bau(z) {
    const g = z.zahl(5, 20);
    const [, kaputt] = z.aus([[0, `    summe = 0\n    for x in betraege:\n        if x > ${g}:\n            summe = x\n    return summe`],
      [1, `    summe = 0\n    for x in betraege:\n        if x > ${g}:\n            summe = summe + x\n        return summe`],
      [2, `    summe = 0\n    for x in betraege:\n        if x < ${g}:\n            summe = summe + x\n    return summe`]]);
    return { kunde: '🧾 Steuerbüro Zettelberg', story: 'Unser altes Programm rechnet Quatsch. Wo steckt der Fehler?', funktion: 'grosse_betraege', parameter: 'betraege',
      aufgabe: `<code>grosse_betraege(betraege)</code> soll alle Beträge addieren, die <b>größer als</b> ${g} sind. Finde und behebe den Fehler.`, code: kaputt,
      tipp: `Genau ${g} zählt nicht mit. Und eine leere Liste ergibt 0.`, rechne: l => l.filter(x => x > g).reduce((s, x) => s + x, 0),
      eingaben: [[[g + 2, 3, g + 7]], [[g + 1, g + 5, 1]], [[]], [[g, g + 1]]] }; } },
  { konzept: 'while', lohn: 65, zeilen: 7, bau(z) {
    const a = z.zahl(2, 9) * 5, d = z.zahl(3, 9);
    return { kunde: '🌻 Gärtnerei Riesenwuchs', story: 'Wann ist unsere Sonnenblume groß genug für den Wettbewerb?', funktion: 'tage', parameter: 'ziel',
      aufgabe: `Schreibe <code>tage(ziel)</code>. Die Blume ist ${a} cm hoch und wächst jeden Tag ${d} cm. Nach wie vielen Tagen ist sie mindestens <code>ziel</code> cm hoch?`,
      tipp: `Bei ${a} cm oder weniger dauert es 0 Tage.`, rechne: n => Math.max(0, Math.ceil((n - a) / d)), eingaben: [[a + 2 * d], [a + 5 * d - 1], [a], [a + 1], [0]] }; } },
  { konzept: 'while', lohn: 70, zeilen: 7, bau(z) {
    const a = z.zahl(2, 6);
    return { kunde: '🦠 Labor Petrischale', story: 'Unsere Bakterien verdoppeln sich jede Stunde.', funktion: 'stunden', parameter: 'ziel',
      aufgabe: `Schreibe <code>stunden(ziel)</code>. Am Anfang sind es ${a} Bakterien, jede Stunde doppelt so viele. Nach wie vielen Stunden sind es mindestens <code>ziel</code>?`,
      tipp: `Bei ${a} oder weniger sind es 0 Stunden. Und was ist, wenn das Ziel genau getroffen wird?`, rechne: n => { let x = a, s = 0; while (x < n) { x *= 2; s++; } return s; }, eingaben: [[a * 8], [a * 16 + 1], [a], [a * 4], [1000]] }; } },
  { konzept: 'dict', lohn: 80, zeilen: 6, bau(z) {
    const p = { Brezel: z.zahl(1, 3), Saft: z.zahl(2, 4), Waffel: z.zahl(3, 6) };
    return { kunde: '🧇 Schulfest-Kiosk', story: 'Die Schlange ist lang. Wir brauchen eine Kasse!', funktion: 'rechnung', parameter: 'einkauf, preise',
      aufgabe: 'Schreibe <code>rechnung(einkauf, preise)</code>. <code>einkauf</code> ist eine Liste von Waren, <code>preise</code> ein Wörterbuch. Gib die Summe zurück. Was nicht im Wörterbuch steht, kostet 0.',
      tipp: 'Steht eine Ware nicht im Wörterbuch, darf es keinen Fehler geben. Und ein leerer Einkauf kostet 0.', rechne: (e, q) => e.reduce((s, x) => s + (q[x] || 0), 0),
      eingaben: [[['Saft', 'Waffel'], p], [['Brezel', 'Brezel', 'Saft'], p], [[], p], [['Pizza'], p], [['Saft', 'Pizza'], p]] }; } },
  { konzept: 'dict', lohn: 80, zeilen: 6, bau(z) {
    const g = z.zahl(4, 9);
    return { kunde: '🧸 Spielzeugladen Knuddel', story: `Welche Sachen kann man sich mit ${g} € Taschengeld leisten?`, funktion: 'leistbar', parameter: 'preise',
      aufgabe: `Schreibe <code>leistbar(preise)</code>. <code>preise</code> ist ein Wörterbuch (Ware → Preis). Gib eine Liste aller Waren zurück, die <b>höchstens</b> ${g} € kosten, in derselben Reihenfolge.`,
      tipp: `Was genau ${g} € kostet, gehört dazu. Und ein leeres Wörterbuch ergibt eine leere Liste.`, rechne: q => Object.keys(q).filter(k => q[k] <= g),
      eingaben: [[{ Ball: g - 1, Kran: g + 20, Jojo: 2 }], [{ Puppe: g + 3, Kreisel: g - 2 }], [{}], [{ Lupe: g, Zelt: g + 1 }]] }; } },
];

// Würfel mit Startwert: Derselbe Auftrag sieht nach dem Neuladen genauso aus
function zufallWuerfel(saat) {
  let a = saat >>> 0;
  const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const zahl = (von, bis) => von + Math.floor(r() * (bis - von + 1));
  return { zahl, aus: l => l[zahl(0, l.length - 1)], liste: (n, von, bis) => Array.from({ length: n }, () => zahl(von, bis)) };
}

function zufallAuftrag(art, saat, nr, doppelt) {
  const v = ZUFALL_VORLAGEN[art], b = v.bau(zufallWuerfel(saat));
  // gleiche Eingaben (kommt beim Würfeln vor) nur einmal prüfen
  const eingaben = b.eingaben.filter((e, i) => b.eingaben.findIndex(x => JSON.stringify(x) === JSON.stringify(e)) === i);
  const tests = eingaben.map(args => ({ args, erwartet: b.rechne(...args) }));
  return { id: 'zufall-' + nr, zufall: true, doppelt, konzept: v.konzept, extra: v.extra, fehlersuche: v.fehlersuche, lohn: v.lohn * (doppelt ? 2 : 1), zeilen: v.zeilen,
    kunde: b.kunde, story: b.story, aufgabe: b.aufgabe, tipp: b.tipp, funktion: b.funktion,
    start: `def ${b.funktion}(${b.parameter}):\n${b.code || '    '}`, tests: tests.slice(0, 2), versteckt: tests.slice(2) };
}

// Zufallsaufträge gibt es nach dem Finale und immer dann, wenn alle Nebenjobs erledigt sind
function zufallOffen() { return !aktSchritt() || !postfachEintraege().neben.length; }
function zufallFertig() { return !S.zufall || !!(S.auftraege['zufall-' + S.zufall.nr] || {}).basis; }
function zufallAktuell() { return S.zufall && ZUFALL_VORLAGEN[S.zufall.art] ? zufallAuftrag(S.zufall.art, S.zufall.saat, S.zufall.nr, S.zufall.doppelt) : null; }
function heute() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }

function zufallNeu() {
  codeSichern();
  const alt = S.zufall || { nr: 0, zuletzt: [], tag: '' };
  delete S.auftraege['zufall-' + alt.nr]; // der alte Auftrag ist bezahlt und wird nicht mehr gebraucht
  const moeglich = ZUFALL_VORLAGEN.map((v, i) => i).filter(i => kann(ZUFALL_VORLAGEN[i].konzept));
  // erst alle Vorlagen einmal, bevor sich eine wiederholt
  let frisch = moeglich.filter(i => !alt.zuletzt.includes(i)), zuletzt = alt.zuletzt;
  if (!frisch.length) { frisch = moeglich.filter(i => i !== alt.art || moeglich.length === 1); zuletzt = []; }
  const art = frisch[Math.floor(Math.random() * frisch.length)];
  S.zufall = { nr: alt.nr + 1, art, saat: Math.floor(Math.random() * 1e9), doppelt: alt.tag !== heute(), tag: heute(), zuletzt: [...zuletzt, art] };
  speichern();
  return zufallAktuell();
}
function zufallOeffnen() { auftragOeffnen(zufallFertig() ? zufallNeu() : zufallAktuell()); postfachZeigen(); }
