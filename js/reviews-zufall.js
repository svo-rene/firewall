// 🎲 Zufalls-Reviews: Vorlagen mit wechselnden Zahlen und Namen. Mal ist der Code richtig, mal ist einer von drei Fehlern eingebaut.
//
// Neue Vorlage: unten eintragen. bau(z) bekommt den Würfel aus zufall.js und liefert:
//   brief, auftrag   was der Entwickler schreibt und was der Code tun soll
//   varianten        die ERSTE ist richtig, die anderen enthalten je einen Fehler:
//     code, zeilen (Zeilen mit dem Fehler), args (Beispielaufruf, bei dem man den Fehler sieht),
//     macht (was der Code wirklich tut, ein Satz; die Sätze der anderen Varianten sind die falschen Antworten), warum
//   rechne[i]        dasselbe wie Variante i, in JavaScript (EWIG = hört nie auf)
//   sonst            weitere falsche Ergebnisse, falls die der anderen Varianten nicht reichen
const EWIG = 'Nichts, es läuft ewig';
const REVIEW_ZUFALL_LOHN = [24, 40];
const REVIEW_LEUTE = ['👩‍💻 Mia', '🧑‍💻 Jonas', '👩‍💻 Samira', '🧔 Olli', '👨‍💻 Emre', '👩‍💻 Paula', '🧑‍💻 Kim', '👨‍💻 Luca'];

const REVIEW_VORLAGEN = [
  { konzept: 'start', lohn: 24, bau(z) {
    const p = z.zahl(4, 9), v = z.zahl(2, 3), n = z.zahl(4, 8), [ding, brief] = z.aus([['Pizzen', 'Meine Pizza-Kasse geht heute online.'], ['Tickets', 'Der Ticket-Shop startet gleich.'], ['Bücher', 'Unser Bücherladen hat eine neue Kasse.']]);
    const code = (a, b) => `def kosten(anzahl):\n    waren = ${a}\n    return ${b}`;
    return { brief, auftrag: `Jedes Stück kostet ${p} €. Dazu kommen einmal ${v} € Versand für alle ${ding} zusammen.`, varianten: [
      { code: code(`anzahl * ${p}`, `waren + ${v}`), zeilen: [], args: [n], macht: `Er rechnet anzahl mal ${p} und dann plus ${v}.`, warum: `Erst die Waren, dann einmal der Versand. Alles richtig.` },
      { code: code(`anzahl + ${p}`, `waren + ${v}`), zeilen: [2], args: [n], macht: `Er rechnet anzahl plus ${p} und dann plus ${v}.`, warum: `Mehrere Stück zum selben Preis: Da muss man malnehmen.` },
      { code: code(`anzahl * ${p}`, `waren - ${v}`), zeilen: [3], args: [n], macht: `Er rechnet anzahl mal ${p} und dann minus ${v}.`, warum: `Der Versand kommt dazu, er wird nicht abgezogen.` },
      { code: code(`anzahl * ${p}`, 'waren'), zeilen: [3], args: [n], macht: `Er rechnet anzahl mal ${p} und sonst nichts.`, warum: `Der Versand von ${v} € fehlt.` }],
      rechne: [a => a * p + v, a => a + p + v, a => a * p - v, a => a * p], sonst: ['None', p + v] }; } },
  { konzept: 'if', lohn: 28, bau(z) {
    const g = z.zahl(12, 18), k = z.zahl(3, 6), e = k + z.zahl(2, 5), brief = z.aus(['Im Zoo stimmt etwas an der Kasse nicht, sagt mein Chef.', 'Das Schwimmbad will morgen öffnen. Passt das so?', 'Für das Museum. Ich habe extra wenig Zeilen genommen.']);
    const code = (v, b) => `def eintritt(alter):\n    if alter ${v} ${g}:\n        return ${k}\n    return ${b}`;
    return { brief, auftrag: `Wer jünger als ${g} ist, zahlt ${k} €. Alle anderen zahlen ${e} €.`, varianten: [
      { code: code('<', e), zeilen: [], args: [z.aus([g, g - 1, g + 1])], macht: `Wer unter ${g} ist, zahlt ${k}, alle anderen ${e}.`, warum: `Wer genau ${g} ist, ist nicht mehr jünger als ${g}. Alles richtig.` },
      { code: code('<=', e), zeilen: [2], args: [g], macht: `Wer höchstens ${g} ist, zahlt ${k}, alle anderen ${e}.`, warum: `„Jünger als ${g}“ heißt: ${g} gehört nicht dazu. Also < statt <=.` },
      { code: code('>', e), zeilen: [2], args: [g - z.zahl(2, 5)], macht: `Wer über ${g} ist, zahlt ${k}, alle anderen ${e}.`, warum: `Das Zeichen zeigt in die falsche Richtung. Es muss < heißen.` },
      { code: code('<', k), zeilen: [4], args: [g + z.zahl(5, 20)], macht: `Alle zahlen ${k}, egal wie alt sie sind.`, warum: `In der letzten Zeile muss der volle Preis stehen: ${e}.` }],
      rechne: [a => a < g ? k : e, a => a <= g ? k : e, a => a > g ? k : e, () => k], sonst: [k, e, k + e, 'None', 'True'] }; } },
  { konzept: 'if', lohn: 30, bau(z) {
    const a = z.zahl(7, 9) * 10, b = a - z.zahl(2, 4) * 10, [x, y, u] = z.aus([['Drache', 'Wolf', 'Maus'], ['Meister', 'Geselle', 'Lehrling'], ['Komet', 'Rakete', 'Drachen']]);
    const code = (v1, g1, t1, v2, g2, t2) => `def rang(punkte):\n    if punkte ${v1} ${g1}:\n        return "${t1}"\n    elif punkte ${v2} ${g2}:\n        return "${t2}"\n    return "${u}"`;
    return { brief: z.aus(['Einige beschweren sich über ihren Rang. Zu Recht?', 'Die Rangliste für unser Spiel. Schaust du mal?', 'Ich habe das spät abends geschrieben …']), auftrag: `Ab ${a} Punkten „${x}“, ab ${b} Punkten „${y}“, sonst „${u}“.`, varianten: [
      { code: code('>=', a, x, '>=', b, y), zeilen: [], args: [z.aus([a, b, a - 5])], macht: `Er vergibt nach Punkten einen von drei Rängen.`, warum: `Die höchste Grenze steht oben, beide Grenzen gehören dazu. Alles richtig.` },
      { code: code('>=', b, y, '>=', a, x), zeilen: [2, 4], args: [a + z.zahl(2, 9)], macht: `„${x}“ kommt nie heraus, egal wie viele Punkte.`, warum: `Python nimmt den ersten Fall, der passt. Wer ${a} hat, hat auch ${b}. Die höhere Grenze muss zuerst kommen.` },
      { code: code('>=', a, x, '>', b, y), zeilen: [4], args: [b], macht: `Genau ${b} Punkte reichen nur für „${u}“.`, warum: `„Ab ${b}“ heißt: ${b} gehört dazu. Es muss >= heißen.` },
      { code: code('>', a, x, '>=', b, y), zeilen: [2], args: [a], macht: `Genau ${a} Punkte reichen nur für „${y}“.`, warum: `„Ab ${a}“ heißt: ${a} gehört dazu. Es muss >= heißen.` }],
      rechne: [p => p >= a ? x : p >= b ? y : u, p => p >= b ? y : p >= a ? x : u, p => p >= a ? x : p > b ? y : u, p => p > a ? x : p >= b ? y : u], sonst: [x, y, u, 'None'] }; } },
  { konzept: 'for', lohn: 32, bau(z) {
    const c = z.zahl(2, 5), n = z.zahl(4, 5), brief = z.aus(['Mein Sparplan! Ich will wissen, was ich am Ende habe.', 'Damit rechnet mein Bruder sein Taschengeld aus.', 'Die Bank sagt etwas anderes als mein Programm.']);
    const code = (r, a, e) => `def sparen(tage):\n    geld = 0\n    for tag in range(${r}):\n        geld = ${a}\n${e}return geld`;
    return { brief, auftrag: `Am 1. Tag kommen ${c} € in die Dose, am 2. Tag ${2 * c} €, am 3. Tag ${3 * c} € und so weiter. Wie viel ist nach allen Tagen drin?`, varianten: [
      { code: code('1, tage + 1', `geld + tag * ${c}`, '    '), zeilen: [], args: [n], macht: 'Er zählt das Geld aller Tage zusammen.', warum: 'range(1, tage + 1) geht bis zum letzten Tag, und jeder Tag wird dazugezählt. Alles richtig.' },
      { code: code('1, tage', `geld + tag * ${c}`, '    '), zeilen: [3], args: [n], macht: 'Er vergisst das Geld vom letzten Tag.', warum: 'range hört vor der Endzahl auf. Es muss tage + 1 heißen.' },
      { code: code('1, tage + 1', `tag * ${c}`, '    '), zeilen: [4], args: [n], macht: 'Er merkt sich nur das Geld vom letzten Tag.', warum: 'geld wird jedes Mal überschrieben. Es muss geld + tag * … heißen.' },
      { code: code('1, tage + 1', `geld + tag * ${c}`, '        '), zeilen: [5], args: [n], macht: 'Er hört schon nach dem ersten Tag auf.', warum: 'Das return steht in der Schleife und beendet alles in der ersten Runde. Es gehört weiter nach links.' }],
      rechne: [t => c * t * (t + 1) / 2, t => c * t * (t - 1) / 2, t => c * t, () => c], sonst: [0, 'None', n] }; } },
  { konzept: 'for', lohn: 32, bau(z) {
    const [t, s] = z.aus([['|-', '|'], ['o=', 'o'], ['<>', '*']]), n = z.zahl(3, 4), brief = z.aus(['Mein Programm malt Muster. Aber irgendwie …', 'Damit drucke ich Ränder für Einladungen.', 'Kunst mit Python! Prüfst du sie?']);
    const code = (r, a, e) => `def muster(n):\n    text = ""\n    for i in range(${r}):\n        text = ${a}\n    return ${e}`;
    return { brief, auftrag: `n-mal „${w(t)}“ und am Ende einmal „${s}“. Für n = 2 also „${w(t + t + s)}“.`, varianten: [
      { code: code('n', `text + "${t}"`, `text + "${s}"`), zeilen: [], args: [n], macht: `Er hängt n-mal „${t}“ an und dann „${s}“.`, warum: 'range(n) macht n Runden, das Ende kommt nach der Schleife. Alles richtig.' },
      { code: code('n', `"${t}"`, `text + "${s}"`), zeilen: [4], args: [n], macht: `Egal wie groß n ist, „${t}“ kommt nur einmal.`, warum: 'text wird jedes Mal überschrieben. Es fehlt text + davor.' },
      { code: code('n', `text + "${t}"`, 'text'), zeilen: [5], args: [n], macht: `Er hängt n-mal „${t}“ an, „${s}“ am Ende fehlt.`, warum: `Am Ende fehlt das „${s}“.` },
      { code: code('n - 1', `text + "${t}"`, `text + "${s}"`), zeilen: [3], args: [n], macht: `Er hängt „${t}“ einmal zu wenig an, dann „${s}“.`, warum: 'range(n) macht schon genau n Runden. Das - 1 ist zu viel.' }],
      rechne: [k => t.repeat(k) + s, () => t + s, k => t.repeat(k), k => t.repeat(k - 1) + s], sonst: ['None', t.repeat(n + 1)] }; } },
  { konzept: 'listen', lohn: 36, bau(z) {
    const g = z.zahl(5, 15), l = [g + z.zahl(1, 4), g, g - z.zahl(1, 4), g + z.zahl(5, 9)], brief = z.aus(['Das zählt die langen Sprünge beim Sportfest.', 'Wie viele Pakete sind zu schwer? Das hier weiß es.', 'Meine Statistik sieht heute seltsam aus.']);
    const code = (v, a) => `def viele(zahlen):\n    anzahl = 0\n    for z in zahlen:\n        if z ${v} ${g}:\n            anzahl = ${a}\n    return anzahl`;
    return { brief, auftrag: `Wie viele Zahlen in der Liste sind größer als ${g}?`, varianten: [
      { code: code('>', 'anzahl + 1'), zeilen: [], args: [l], macht: `Er zählt, wie viele Zahlen größer als ${g} sind.`, warum: `Genau ${g} zählt nicht mit, denn das ist nicht größer. Alles richtig.` },
      { code: code('>=', 'anzahl + 1'), zeilen: [4], args: [l], macht: `Er zählt, wie viele Zahlen mindestens ${g} sind.`, warum: `„Größer als“ heißt >, nicht >=.` },
      { code: code('>', 'anzahl + z'), zeilen: [5], args: [l], macht: `Er addiert alle Zahlen, die größer als ${g} sind.`, warum: 'Beim Zählen kommt immer 1 dazu, nicht die Zahl selbst.' },
      { code: code('>', '1'), zeilen: [5], args: [l], macht: `Er merkt sich nur, ob eine Zahl größer als ${g} ist.`, warum: 'anzahl wird immer wieder auf 1 gesetzt. Es muss anzahl + 1 heißen.' }],
      rechne: [q => q.filter(x => x > g).length, q => q.filter(x => x >= g).length, q => q.filter(x => x > g).reduce((s, x) => s + x, 0), q => q.some(x => x > g) ? 1 : 0], sonst: [4, 0] }; } },
  { konzept: 'listen', lohn: 36, bau(z) {
    const m = z.zahl(10, 40), l = [m, m + z.zahl(6, 9), m - z.zahl(2, 6), m + z.zahl(1, 4)], brief = z.aus(['Wer hat den Rekord? Mein Programm sagt es dir.', 'Es soll die höchste Welle finden.', 'Das beste Ergebnis vom Turnier, hoffe ich.']);
    const code = (v, e) => `def rekord(zahlen):\n    beste = zahlen[0]\n    for z in zahlen:\n        if z ${v} beste:\n            beste = z\n${e}`;
    return { brief, auftrag: 'Gib die größte Zahl der Liste zurück.', varianten: [
      { code: code('>', '    return beste'), zeilen: [], args: [l], macht: 'Er gibt die größte Zahl der Liste zurück.', warum: 'Er merkt sich die erste Zahl und tauscht sie gegen jede größere aus. Alles richtig.' },
      { code: code('<', '    return beste'), zeilen: [4], args: [l], macht: 'Er gibt die kleinste Zahl der Liste zurück.', warum: 'Mit < wird immer die kleinere Zahl gemerkt. Es muss > heißen.' },
      { code: code('>', '        return beste'), zeilen: [6], args: [l], macht: 'Er gibt immer die erste Zahl der Liste zurück.', warum: 'Das return steht in der Schleife. In der ersten Runde ist schon Schluss.' },
      { code: code('>', '    return z'), zeilen: [6], args: [l], macht: 'Er gibt immer die letzte Zahl der Liste zurück.', warum: 'Gemerkt hat er sich beste, zurück gibt er aber z. Das ist die Zahl aus der letzten Runde.' }],
      rechne: [q => Math.max(...q), q => Math.min(...q), q => q[0], q => q[q.length - 1]], sonst: [] }; } },
  { konzept: 'while', lohn: 38, bau(z) {
    const p = z.zahl(4, 9), k = z.zahl(3, 6), [ding, brief] = z.aus([['das Fahrrad', 'Wann kann ich mir endlich das Fahrrad kaufen?'], ['die Konsole', 'Ich spare auf eine Konsole. Stimmt die Rechnung?'], ['das Zelt', 'Für unser Zelt. Wie lange dauert es noch?']]);
    const code = (v, a, e) => `def wochen(ziel):\n    geld = 0\n    anzahl = 0\n    while geld ${v} ziel:\n        geld = ${a}\n        anzahl = anzahl + 1\n    return ${e}`;
    return { brief, auftrag: `Jede Woche kommen ${p} € dazu. Nach wie vielen Wochen reicht das Geld für ${ding}?`, varianten: [
      { code: code('<', `geld + ${p}`, 'anzahl'), zeilen: [], args: [k * p], macht: 'Er zählt die Wochen, bis das Geld reicht.', warum: 'Er spart, solange geld kleiner als ziel ist, und zählt dabei die Wochen. Alles richtig.' },
      { code: code('<=', `geld + ${p}`, 'anzahl'), zeilen: [4], args: [k * p], macht: 'Er zählt die Wochen, bis mehr als genug da ist.', warum: 'Ist das Ziel genau erreicht, spart er trotzdem noch eine Woche. Es muss < heißen.' },
      { code: code('<', `geld + ${p}`, 'geld'), zeilen: [7], args: [k * p], macht: 'Er gibt das Geld zurück und nicht die Wochen.', warum: 'Gefragt sind die Wochen, und die stehen in anzahl.' },
      { code: code('<', String(p), 'anzahl'), zeilen: [5], args: [k * p], macht: `Er wird nie fertig, denn geld bleibt bei ${p}.`, warum: `geld wird jede Runde wieder ${p}. Es muss geld + ${p} heißen.` }],
      rechne: [x => Math.ceil(x / p), x => Math.floor(x / p) + 1, x => Math.ceil(x / p) * p, () => EWIG], sonst: [0] }; } },
  { konzept: 'dict', lohn: 40, bau(z) {
    const g = z.zahl(5, 9), [a, b, c] = z.aus([['Milch', 'Brot', 'Eier'], ['Kreide', 'Hefte', 'Stifte'], ['Futter', 'Heu', 'Streu']]), l = { [a]: g - z.zahl(1, 4), [b]: g, [c]: g + z.zahl(3, 9) };
    const code = (v, e) => `def bestellen(lager):\n    liste = []\n    for ware in lager:\n        if lager[ware] ${v} ${g}:\n            liste.append(${e})\n    return liste`;
    return { brief: z.aus(['Unser Lager bestellt jetzt automatisch nach.', 'Heute kamen komische Pakete an. Liegt das an mir?', 'Das läuft jede Nacht. Bitte prüf es gut.']), auftrag: `Gib eine Liste aller Waren zurück, von denen weniger als ${g} Stück da sind.`, varianten: [
      { code: code('<', 'ware'), zeilen: [], args: [l], macht: `Er sammelt die Waren mit weniger als ${g} Stück.`, warum: 'Beim Durchgehen bekommt man die Namen, lager[ware] ist die Stückzahl. Alles richtig.' },
      { code: code('<', 'lager[ware]'), zeilen: [5], args: [l], macht: `Er sammelt die Stückzahlen, die unter ${g} liegen.`, warum: 'lager[ware] ist die Stückzahl. In die Liste gehört der Name, also ware.' },
      { code: code('>', 'ware'), zeilen: [4], args: [l], macht: `Er sammelt die Waren mit mehr als ${g} Stück.`, warum: 'Das Zeichen zeigt in die falsche Richtung. Es muss < heißen.' },
      { code: code('<=', 'ware'), zeilen: [4], args: [l], macht: `Er sammelt die Waren mit höchstens ${g} Stück.`, warum: `„Weniger als ${g}“ heißt: ${g} gehört nicht dazu. Also < statt <=.` }],
      rechne: [q => Object.keys(q).filter(x => q[x] < g), q => Object.values(q).filter(x => x < g), q => Object.keys(q).filter(x => q[x] > g), q => Object.keys(q).filter(x => q[x] <= g)], sonst: [[]] }; } },
  { konzept: 'dict', lohn: 40, bau(z) {
    const [a, b] = z.aus([['Ada', 'Ben'], ['Lia', 'Tom'], ['Rot', 'Blau']]), l = z.aus([[a, b, a], [a, a, b], [b, a, a]]), brief = z.aus(['Unsere Klassenwahl! Bitte vertraulich behandeln.', 'Das zählt, wer wie oft gewonnen hat.', 'Die Strichliste war mir zu altmodisch.']);
    const zaehl = (q, start, plus) => { const d = {}; for (const x of q) { if (!(x in d)) d[x] = start; d[x] = plus ? d[x] + 1 : 1; } return d; };
    const code = (s, p, e) => `def zaehlen(namen):\n    stand = {}\n    for n in namen:\n        if n not in stand:\n            stand[n] = ${s}\n        stand[n] = ${p}\n    return ${e}`;
    return { brief, auftrag: 'Zähle, wie oft jeder Name vorkommt. Gib ein Wörterbuch zurück: Name → Anzahl.', varianten: [
      { code: code(0, 'stand[n] + 1', 'stand'), zeilen: [], args: [l], macht: 'Er zählt für jeden Namen, wie oft er vorkommt.', warum: 'Beim ersten Mal wird der Eintrag mit 0 angelegt, danach kommt jedes Mal 1 dazu. Alles richtig.' },
      { code: code(1, 'stand[n] + 1', 'stand'), zeilen: [5], args: [l], macht: 'Er zählt bei jedem Namen einmal zu viel.', warum: 'Der Eintrag startet schon mit 1, und gleich danach kommt noch 1 dazu. Er muss mit 0 starten.' },
      { code: code(0, '1', 'stand'), zeilen: [6], args: [l], macht: 'Er schreibt zu jedem Namen immer nur eine 1.', warum: 'Der alte Wert wird überschrieben. Es muss stand[n] + 1 heißen.' },
      { code: code(0, 'stand[n] + 1', 'len(stand)'), zeilen: [7], args: [l], macht: 'Er gibt nur zurück, wie viele Namen es gibt.', warum: 'len(stand) ist nur die Anzahl der Einträge. Verlangt ist das ganze Wörterbuch.' }],
      rechne: [q => zaehl(q, 0, true), q => zaehl(q, 1, true), q => zaehl(q, 0, false), q => new Set(q).size], sonst: [{}] }; } },
];

// Aus Vorlage, Saat und Variante wird ein Review im selben Format wie in reviews.js
function reviewZufallBauen(art, saat, variante, nr) {
  const v = REVIEW_VORLAGEN[art], z = zufallWuerfel(saat), b = v.bau(z), x = b.varianten[variante];
  const zeig = (e) => e === EWIG || e === 'None' || e === 'True' ? e : pyRepr(e);
  const stimmt = zeig(b.rechne[variante](...x.args));
  const andere = gemischt(b.rechne.map(f => zeig(f(...x.args))), 'e' + saat).map(e => e.text);
  const ergebnis = [...new Set([stimmt, ...andere, ...b.sonst.map(zeig)])].slice(0, 4);
  // Zwei falsche Antworten: Was die anderen Varianten tun. Die richtige Fassung ist immer dabei, sonst verrät ihr Fehlen den Fehler.
  const falsch = gemischt(b.varianten.map((y, i) => i), 'm' + saat).map(y => y.text).filter(i => i !== variante);
  const zwei = variante ? [0, falsch.find(i => i)] : falsch.slice(0, 2);
  return { id: 'zr-' + nr, zufall: true, konzept: v.konzept, von: REVIEW_LEUTE[saat % REVIEW_LEUTE.length], lohn: v.lohn, brief: b.brief, auftrag: b.auftrag, code: x.code, args: x.args,
    zeilen: x.zeilen, warum: x.warum, macht: [x.macht, ...zwei.map(i => b.varianten[i].macht)], ergebnis, richtig: variante ? b.varianten[0].code : undefined };
}

// Erst kommen die festen Reviews, danach geht es zufällig weiter
function reviewZufallOffen() { return kann('listen') && !reviewsOffen().length; }
function reviewZufallAktuell() { const q = S.rvZufall; return q && REVIEW_VORLAGEN[q.art] ? reviewZufallBauen(q.art, q.saat, q.variante, q.nr) : null; }
function reviewZufallNeu() {
  const alt = S.rvZufall || { nr: 0, zuletzt: [] };
  delete S.reviews['zr-' + alt.nr];
  const moeglich = REVIEW_VORLAGEN.map((v, i) => i).filter(i => kann(REVIEW_VORLAGEN[i].konzept));
  let frisch = moeglich.filter(i => !alt.zuletzt.includes(i)), zuletzt = alt.zuletzt;
  if (!frisch.length) { frisch = moeglich.filter(i => i !== alt.art); zuletzt = []; }
  const art = frisch[Math.floor(Math.random() * frisch.length)];
  // knapp ein Drittel ist fehlerfrei
  const variante = Math.random() < 0.3 ? 0 : 1 + Math.floor(Math.random() * 3);
  S.rvZufall = { nr: alt.nr + 1, art, variante, saat: Math.floor(Math.random() * 1e9), zuletzt: [...zuletzt, art] };
  speichern();
}
function reviewZufallOeffnen() {
  const r = reviewZufallAktuell();
  if (!r || reviewFertig(r)) reviewZufallNeu();
  reviewOeffnen('zr-' + S.rvZufall.nr);
}
