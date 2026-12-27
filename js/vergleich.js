// Erwartet und bekommen nebeneinander: Unterschiede in Texten markieren und in einem Satz sagen, was nicht passt.

const ART_NAMEN = { str: 'ein Text', int: 'eine Zahl', float: 'eine Zahl', bool: 'True oder False', list: 'eine Liste', dict: 'eine Zuordnung (Wörterbuch)' };
function artVon(v) { return typeof v === 'string' ? 'str' : typeof v === 'boolean' ? 'bool' : typeof v === 'number' ? 'int' : Array.isArray(v) ? 'list' : 'dict'; }
function zeichenName(z) {
  if (/^ +$/.test(z)) return z.length === 1 ? 'ein Leerzeichen' : `${z.length} Leerzeichen`;
  return `<code>${w(z).replace(/ /g, '␣')}</code>`;
}

// Gemeinsamen Anfang und gemeinsames Ende abschneiden, übrig bleibt die Stelle mit dem Unterschied
function textUnterschied(soll, ist) {
  let a = 0; while (a < soll.length && a < ist.length && soll[a] === ist[a]) a++;
  let e = 0; while (e < soll.length - a && e < ist.length - a && soll[soll.length - 1 - e] === ist[ist.length - 1 - e]) e++;
  return { vor: soll.slice(0, a), soll: soll.slice(a, soll.length - e), ist: ist.slice(a, ist.length - e), nach: soll.slice(soll.length - e) };
}

// t = Ergebnis eines Tests, soll = erwarteter Wert → { soll, ist (HTML), satz }
function vergleichen(soll, t) {
  const normal = { soll: `<code>${w(pyRepr(soll))}</code>`, ist: `<code>${w(t.text !== undefined ? pyRepr(t.text) : t.bekommen)}</code>`, satz: '' };
  if (t.fehler) return normal;
  const art = artVon(soll);
  if (t.art === 'NoneType') normal.satz = 'Es kommt nichts zurück. Fehlt ein <code>return</code>?';
  else if (art === 'str' && t.text !== undefined) {
    if (soll.toLowerCase() === t.text.toLowerCase()) normal.satz = 'Achte auf Groß- und Kleinschreibung.';
    const d = textUnterschied(soll, t.text);
    // Nur markieren, wenn die Texte sich ähneln, sonst wäre einfach alles bunt
    if (d.vor.length + d.nach.length < Math.max(soll.length, t.text.length) * 0.4) return normal;
    const zeig = (mitte, art) => `<code>"${w(d.vor)}<mark class="${mitte ? art : 'luecke'}">${mitte ? w(mitte).replace(/ /g, '␣') : ''}</mark>${w(d.nach)}"</code>`;
    normal.soll = zeig(d.soll, 'soll'); normal.ist = zeig(d.ist, 'ist');
    normal.satz = normal.satz || (!d.ist ? `Es fehlt: ${zeichenName(d.soll)}` : !d.soll ? `Zu viel: ${zeichenName(d.ist)}` : '');
  } else if (art === 'int' && t.zahl !== undefined) {
    const diff = Math.round((t.zahl - soll) * 1e6) / 1e6;
    if (Math.abs(diff) === 1) normal.satz = `Genau 1 zu ${diff > 0 ? 'viel' : 'wenig'}. Läuft eine Schleife einmal zu ${diff > 0 ? 'oft' : 'selten'}, oder stimmt der Startwert nicht?`;
  } else if (ART_NAMEN[t.art] !== ART_NAMEN[art]) {
    normal.satz = `Erwartet ist ${ART_NAMEN[art]}, bekommen hat der Kunde ${(ART_NAMEN[t.art] || 'etwas anderes').replace(/^ein /, 'einen ')}.`;
  }
  return normal;
}

// Hat jemand die Beispiele fest eingetippt (if name == "Ada")?
function nurBeispiele(code, a) {
  const treffer = a.tests.filter(t => t.args.some(x => (typeof x === 'string' && x.length > 1 && (code.includes(`"${x}"`) || code.includes(`'${x}'`))) ||
    (typeof x === 'number' && new RegExp(`==\\s*${String(x).replace(/[.\-]/g, '\\$&')}(?![\\d.])`).test(code))));
  return treffer.length > 0 && !a.start.includes('"' + treffer[0].args[0] + '"');
}
// Tipp zu verpassten versteckten Tests: eigener Tipp des Auftrags oder der Hinweis auf fest eingetippte Beispiele
function randTipp(code, a) {
  return nurBeispiele(code, a) ? 'Deine Funktion kennt nur die Beispiele. Sie soll auch bei allen anderen Werten stimmen.' : a.tipp;
}
