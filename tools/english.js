/*
 * The English page, made from the Arabic one. Every Arabic text in the code is looked up in english.json, and a text
 * that is not there stops the build, so the two pages cannot drift apart. The Arabic code stays the only code.
 * الصفحة الإنجليزية تُصنع من العربية. نص بلا ترجمة يوقف البناء.
 */
const fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..'), AR = /[\u0600-\u06ff]/;
/** The texts in a piece of JavaScript: [{ from, to, raw }], raw being what is between the quotes. A `template` with values in it is one text, with {0}, {1} for the values. */
function texts(code) {
  const out = []; let i = 0, last = '';   // last: the last letter that was not a space, to tell a division from a pattern
  const word = () => /(?:^|[^\w$.])(return|typeof|case|in|of|delete|void|throw|new|else|do)$/.test(code.slice(Math.max(0, i - 12), i).trimEnd());
  function block(end) {
    while (i < code.length) {
      const c = code[i]; if (c === end) return;
      if (c === '/' && code[i + 1] === '/') { while (i < code.length && code[i] !== '\n') i++; continue; }
      if (c === '/' && code[i + 1] === '*') { i = code.indexOf('*/', i) + 2; continue; }
      if (c === '/' && (!last || /[(,=:[!&|?{};+\-*%<>~^]/.test(last) || word())) { let set = false; i++; for (; ; i++) { if (code[i] === '\\') i++; else if (code[i] === '[') set = true; else if (code[i] === ']') set = false; else if (code[i] === '/' && !set) break; else if (code[i] === '\n') throw Error('a pattern that does not end: ' + code.slice(i - 60, i)); } i++; while (/[a-z]/.test(code[i])) i++; last = '/'; continue; }
      if (c === "'" || c === '"') { const from = ++i; while (code[i] !== c) { if (code[i] === '\\') i++; i++; } out.push({ from, to: i, raw: code.slice(from, i), quote: c }); i++; last = c; continue; }
      if (c === '`') { template(); last = '`'; continue; }
      if (c === '{') { i++; block('}'); i++; last = '}'; continue; }
      if (!/\s/.test(c)) last = c; i++;
    }
  }
  function template() {
    const from = ++i, holes = []; let raw = '';
    while (code[i] !== '`') {
      if (code[i] === '\\') { raw += code.slice(i, i + 2); i += 2; } else if (code[i] === '$' && code[i + 1] === '{') { const a = i; i += 2; const was = last; last = '{'; block('}'); i++; last = was; raw += `{${holes.length}}`; holes.push([a, i]); } else raw += code[i++];
    }
    out.push({ from, to: i, raw, quote: '`', holes }); i++;
  }
  block(''); return out;
}
/** The same code with its texts in English. Patterns and notes are left alone. */
function translate(code, words, missing = new Set()) {
  const all = texts(code).sort((x, y) => x.from - y.from || y.to - x.to);
  // from a to b, with the texts in it changed. A text inside a value of another text is reached through that one.
  const inner = (a, b, skip) => { let s = '', p = a; for (let k = first(a); k < all.length && all[k].from < b; k++) { const t = all[k]; if (t === skip || t.from < p || t.to > b) continue; s += code.slice(p, t.from) + say(t); p = t.to; } return s + code.slice(p, b); };
  const first = a => { let lo = 0, hi = all.length; while (lo < hi) { const m = (lo + hi) >> 1; all[m].from < a ? lo = m + 1 : hi = m; } return lo; };
  function say(t) {
    const holes = (t.holes || []).map(([a, b]) => inner(a, b, t)); let w = t.raw;
    if (AR.test(t.raw)) { if (!(t.raw in words)) missing.add(t.raw); else w = words[t.raw]; }
    if (t.quote === "'") w = w.replace(/(^|[^\\])'/g, "$1\\'").replace(/(^|[^\\])'/g, "$1\\'");
    return w.replace(/\{(\d+)\}/g, (m, k) => t.holes && k < holes.length ? holes[k] : m);
  }
  return inner(0, code.length);
}
/** The page itself: what is written between the tags, and in the attributes that people see or hear. */
function page(html, words, missing = new Set()) {
  const say = t => { if (!AR.test(t)) return t; if (t in words) return words[t]; const k = t.trim(); if (k in words) return t.replace(k, () => words[k]); missing.add(t); return t; };
  return html.replace(/(<script[\s\S]*?<\/script>|<!--[\s\S]*?-->)|>([^<]+)</g, (m, skip, t) => skip || `>${say(t)}<`).replace(/\b(content|placeholder|aria-label|title|alt)="([^"]*)"/g, (m, k, t) => `${k}="${say(t)}"`);
}
const swap = (s, a, b) => { if (s.split(a).length !== 2) throw Error('english.js expected this once: ' + a); return s.replace(a, () => b); };
/** The files of the English page, by their place: { 'en/index.html': text, … }. Everything else is shared with the Arabic page. */
function english() {
  const { page: P, code: C } = JSON.parse(fs.readFileSync(path.join(__dirname, 'english.json'), 'utf8')), missing = new Set(), out = {}, read = f => fs.readFileSync(path.join(root, f), 'utf8');
  let html = page(read('index.html'), P, missing);
  html = swap(html, '<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr" data-top="../">'); html = swap(html, '<a id="other" href="en/" lang="en">English</a>', '<a id="other" href="../" lang="ar">عربي</a>');
  html = html.replace('brand/share.png', 'brand/share-en.png').replace('logo-ar-on-dark.svg', 'logo-both-on-dark.svg').replace('width="161" height="44"', 'width="119" height="44"');
  html = html.replace(/(href|src)="(icon|app\.webmanifest|fonts\/|style\.css|brand\/|vendor\/|src\/)/g, (m, k, f) => `${k}="../${f}`);
  html = html.replace(/src="\.\.\/(src\/[\w-]+\.js)"/g, (m, f) => { const code = read(f); if (!texts(code).some(t => AR.test(t.raw) && C[t.raw] !== t.raw)) return m; out['en/' + f] = code; return `src="${f}"`; });
  out['en/app.js'] = read('app.js');
  for (const f of Object.keys(out)) { out[f] = translate(out[f], C, missing); if (f === 'en/src/table.js') out[f] = out[f].replace(/const count = .*/, "const count = (n, one, two, few) => `${n} ${(n === 1 ? one : few).toLowerCase()}`;"); }
  out['en/index.html'] = html; if (missing.size) throw Error(`${missing.size} texts have no English in tools/english.json:\n` + [...missing].join('\n'));
  return out;
}
module.exports = { texts, translate, page, english, AR };
