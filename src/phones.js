/*
 * The people you write to: names and numbers, pasted once and kept in this browser. A sheet of grades rarely has
 * numbers in it. A name that fits two people is asked about, never guessed.
 * دليل الأرقام. الاسم الذي يحتمل شخصين نسأل عنه، ولا نخمّنه.
 */
(function (root) {
  'use strict';
  const T = root.TD && root.TD.phoneOf ? root.TD : require('./contact.js'), { phoneOf, mailOf } = T;
  /** One spelling for names that differ only in hamza, marks, or spaces. */
  const plainName = s => String(s || '').normalize('NFKC').replace(/[\u064b-\u0652\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLowerCase();
  /** Lines of a name and a number, with or without headings. Gives { list: [{ name, phone, mail }], bad: [lines] }. */
  function readPhones(text, country) {
    const list = [], bad = [], lines = String(text || '').replace(/\r/g, '').split('\n').filter(l => l.trim());
    for (const [n, l] of lines.entries()) {
      let c = l.split(/\t|[;,،|]| {2,}/).map(x => x.trim()).filter(Boolean); if (c.length < 2) { const m = /^(.*?\p{L})[\s:.-]+(\+?[\d٠-٩][\d٠-٩\s-]{5,}|\S+@\S+)$/u.exec(l.trim()) || /^(\+?[\d٠-٩][\d٠-٩-]{5,})\s+(.+)$/.exec(l.trim()); if (m) c = [m[1], m[2]]; }
      const phone = c.find(x => /[\d٠-٩]{3}/.test(x) && phoneOf(x, country).n), mail = c.find(x => mailOf(x).n), name = c.find(x => x !== phone && x !== mail && /\p{L}/u.test(x) && !/@/.test(x));
      if (name && (phone || mail)) list.push({ name, phone: phone || '', mail: mail || '' }); else if (n || lines.length === 1) bad.push(l.trim());   // the first line may be the headings
    }
    return { list, bad };
  }
  /** Adds new people. The same name with the same number is one person; with another number, it may be somebody else. */
  function joinPhones(old, more, country) {
    const key = p => plainName(p.name) + '|' + (phoneOf(p.phone, country).n || ''), out = new Map(old.map(p => [key(p), p])); for (const p of more) { const o = out.get(key(p)); out.set(key(p), o ? { ...o, mail: p.mail || o.mail } : p); } return [...out.values()];
  }
  /** Who of this table is known: { found: [[row, person]], ask: [[row, [people]]], same: [rows], none: [rows] }. Rows are counted from 0, without the headings. */
  function matchPhones(rows, col, list) {
    const at = new Map(), times = new Map(), out = { found: [], ask: [], same: [], none: [] }; for (const p of list) { const k = plainName(p.name); at.set(k, [...(at.get(k) || []), p]); }
    const R = rows.slice(1); for (const r of R) { const k = plainName(r[col]); times.set(k, (times.get(k) || 0) + 1); }
    R.forEach((r, i) => { const k = plainName(r[col]), p = at.get(k); if (!k || !p) out.none.push(i); else if (times.get(k) > 1) out.same.push(i); else if (p.length > 1) out.ask.push([i, p]); else out.found.push([i, p[0]]); });
    return out;
  }
  const api = { plainName, readPhones, joinPhones, matchPhones };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
