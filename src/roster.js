/*
 * Looks for mistakes in a shift table before anybody receives it: too little rest, a place with nobody, one person twice.
 * يكشف أخطاء المناوبات قبل الإرسال. هو ينبّه فقط، والقرار لصاحب الجدول.
 */
(function (root) {
  'use strict';
  const need = root.TD && root.TD.shifts ? root.TD : { ...require('./table.js'), ...require('./calendar.js') }, { shifts, dayOf, weekStart, wordKey, count } = need;
  const at = (d, t) => Date.parse(d + 'T' + t + ':00Z') / 36e5;
  /** [{ kind: 'rest' | 'off' | 'nobody' | 'twice' | 'unread', text, i, j }], i and j being the cell to look at. `rest` is the fewest hours between two shifts. */
  function roster(rows, col, { times, rest = 11 } = {}) {
    const H = rows[0], days = H.map((h, j) => j).filter(j => dayOf(H[j]) >= 0), out = []; if (days.length < 2) return null;
    const start = weekStart(H), name = r => r[col] || 'سطر بلا اسم', P = rows.slice(1).map((r, i) => { const s = shifts(H, r, start, times); return { r, i: i + 1, unread: s.unread, S: s.events.map(e => ({ ...e, i: i + 1, a: at(e.date, e.from), b: at(e.date, e.to) + (e.to <= e.from ? 24 : 0) })) }; });
    const who = new Map(); P.forEach(p => { if (p.r[col]) who.set(p.r[col], [...(who.get(p.r[col]) || []), p]); else who.set(p, [p]); });
    for (const all of who.values()) {
      const S = all.flatMap(p => p.S).sort((x, y) => x.a - y.a), n = name(all[0].r); let last = null;
      for (const e of S) {
        if (last && e.a < last.b) out.push({ kind: 'twice', i: e.i, j: e.col, text: `${n}: دوامان في وقت واحد يوم ${H[e.col]}` });
        else if (last && e.a - last.b < rest) { const h = Math.round((e.a - last.b) * 10) / 10; out.push({ kind: 'rest', i: e.i, j: e.col, text: `${n}: ${last.word} ${H[last.col]}، ثم ${e.word} ${H[e.col]}، ${h ? 'والراحة ' + (h === 1 ? 'ساعة واحدة' : count(h, 'ساعة', 'ساعتان', 'ساعات', 'ساعة')) : 'بلا راحة'}` }); }
        if (!last || e.b > last.b) last = e;
      }
      if (days.length >= 7 && new Set(S.map(e => e.col)).size >= 7) out.push({ kind: 'off', i: all[0].i, j: days[0], text: `${n}: بلا يوم راحة` });
    }
    const w = H.findIndex(h => /^(place|site|branch)$/.test(wordKey(h))), places = w < 0 ? [] : [...new Set(P.map(p => p.r[w]).filter(Boolean))];
    for (const j of days) {
      const on = P.filter(p => p.S.some(e => e.col === j) || p.unread.includes(j)); if (!on.length) { out.push({ kind: 'nobody', text: `لا أحد يعمل يوم ${H[j]}` }); continue; }
      for (const x of places) if (!on.some(p => p.r[w] === x)) out.push({ kind: 'nobody', text: `لا أحد في ${x} يوم ${H[j]}` });
    }
    P.forEach(p => p.unread.forEach(j => out.push({ kind: 'unread', i: p.i, j, text: `${name(p.r)}: لم أفهم «${p.r[j]}» يوم ${H[j]}` })));
    return out;
  }
  const api = { roster };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
