/*
 * Who does this concern? Conditions on a column ("remaining more than 0", "ends within 7 days", "changed since last
 * week"), the words that go with a condition, and what each person had in the older table.
 * الشروط: من بقي عليه مبلغ، ومن ينتهي اشتراكه، ومن تغيّر سطره. ما لا نفهمه لا نخمّنه، بل نقوله.
 */
(function (root) {
  'use strict';
  const { num } = root.TD && root.TD.num ? root.TD : require('./table.js');
  const CONTACT = /هاتف|جوال|[إا]يميل|بريد|phone|mail/i;
  const latin = s => String(s || '').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776);
  const pad = n => String(n).padStart(2, '0');
  const MONTHS = [/^(يناير|كانون الثاني|jan)/i, /^(فبراير|شباط|feb)/i, /^(مارس|آذار|mar)/i, /^([أا]بريل|نيسان|apr)/i, /^(مايو|أيار|may)/i, /^(يونيو|حزيران|jun)/i, /^(يوليو|تموز|jul)/i, /^([أا]غسطس|آب|aug)/i, /^(سبتمبر|[أا]يلول|sep)/i, /^([أا]كتوبر|تشرين الأول|oct)/i, /^(نوفمبر|تشرين الثاني|nov)/i, /^(ديسمبر|كانون الأول|dec)/i];
  function iso(y, m, d) { if (y < 100) y += 2000; const t = new Date(Date.UTC(y, m - 1, d)); return y >= 1900 && y < 2200 && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? `${y}-${pad(m)}-${pad(d)}` : ''; }
  /**
   * A column of dates to { iso: ['2027-01-15' or ''], order }. Whether 3/4 is the third of April or the fourth of March
   * is decided for the whole column. When nothing in it tells, the day comes first, and `sure` is false.
   */
  function datesOf(cells) {
    const T = cells.map(c => latin(c).replace(/[\u200e\u200f]/g, '').trim().replace(/[T\s]\d{1,2}:\d\d.*$/, '')), two = T.map(t => /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d\d)$/.exec(t));
    const day = two.some(m => m && +m[1] > 12), month = two.some(m => m && +m[2] > 12), any = two.some(m => m && m[1] !== m[2]), order = month && !day ? 'mdy' : 'dmy';
    return { order, sure: !any || day !== month, iso: T.map((t, i) => {
      let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(t); if (m) return iso(+m[1], +m[2], +m[3]);
      if (two[i]) return day && month ? '' : order === 'mdy' ? iso(+two[i][3], +two[i][1], +two[i][2]) : iso(+two[i][3], +two[i][2], +two[i][1]);
      m = /^(\d{1,2})[\s-]+([^\d\s-][^\d-]*?)[\s,،-]+(\d{4})$/.exec(t); const k = m ? MONTHS.findIndex(r => r.test(m[2])) : -1; return k < 0 ? '' : iso(+m[3], k + 1, +m[1]);
    }) };
  }
  const daysTo = (a, today) => Math.round((Date.parse(a) - Date.parse(today)) / 864e5);

  const same = (a, b) => { if (a === b) return true; const x = num(a || ''), y = num(b || ''); return x !== null && x === y; };
  /**
   * What each row was in the older table: [row, or null for somebody new, or undefined when the name is there twice].
   * Two people with one name are never compared: one of them would see the other's marks.
   */
  function previous(rows, old, col) {
    const k = Math.max(0, old[0].indexOf(rows[0][col])), times = (R, j) => R.slice(1).reduce((m, r) => m.set(r[j], (m.get(r[j]) || 0) + 1), new Map()), a = times(rows, col), b = times(old, k), at = new Map(old.slice(1).map(r => [r[k], r]));
    const twice = [...a.keys()].filter(n => a.get(n) > 1 || b.get(n) > 1);
    return { rows: rows.slice(1).map(r => !r[col] || twice.includes(r[col]) ? undefined : at.get(r[col]) || null), head: old[0], twice: twice.filter(Boolean), gone: [...b.keys()].filter(n => n && !a.has(n)) };
  }
  /** Did anything change for this person? `skip` leaves a heading out. Somebody new, or in doubt, counts as changed. */
  function changed(head, row, was, oldHead, skip = () => false) { return !was || head.some((h, j) => { const k = oldHead.indexOf(h); return k >= 0 && !skip(h, j) && !same(row[j], was[k]); }); }

  /**
   * Which rows a condition { h, op, v } holds for: { keep: [true/false], unsure: [row numbers] }. A cell that cannot
   * be read is never kept, and is told.
   */
  function holds(rows, c, { today, past, skip } = {}) {
    const R = rows.slice(1), j = rows[0].indexOf(c.h), unsure = [];
    if (c.op === 'changed') return { keep: R.map((r, i) => !past || changed(rows[0], r, past.rows[i], past.head, skip)), unsure };
    if (j < 0) return { keep: R.map(() => false), unsure };
    if (c.op === 'empty') return { keep: R.map(r => !r[j]), unsure };
    if (c.op === 'has') return { keep: R.map(r => Boolean(c.v) && r[j].includes(c.v)), unsure };
    if (c.op === 'soon' || c.op === 'past') { const d = datesOf(R.map(r => r[j])); return { sure: d.sure, order: d.order, unsure: d.iso.flatMap((t, i) => t ? [] : [i]), keep: d.iso.map(t => { if (!t) return false; const n = daysTo(t, today); return c.op === 'past' ? n < 0 : n >= 0 && n <= +c.v; }) }; }
    const v = num(String(c.v ?? '').trim()); if (c.op === '=' && v === null) return { keep: R.map(r => Boolean(c.v) && r[j] === String(c.v).trim()), unsure };
    if (v === null) return { keep: R.map(() => false), unsure };
    const f = { '>': x => x > v, '<': x => x < v, '>=': x => x >= v, '<=': x => x <= v, '=': x => x === v }[c.op];
    return { keep: R.map((r, i) => { const x = num(r[j]); if (x === null) { unsure.push(i); return false; } return f(x); }), unsure };
  }

  const LEFT = /^(ال)?(متبقي|متبقية|باقي|متأخر|متأخرات|دين|مستحق)|remaining|balance|outstanding|overdue/i, END = /انتهاء|ينتهي|تنتهي|صلاحية|تجديد|expir|valid until|renew|end date/i;
  /** The conditions worth offering for this table, before anybody asks. */
  function quick(rows, col, past) {
    const out = [], H = rows[0], R = rows.slice(1), at = r => H.findIndex((h, j) => j !== col && r.test(h) && !CONTACT.test(h)), left = at(LEFT), end = at(END);
    if (left >= 0 && R.some(r => num(r[left]) !== null)) out.push({ h: H[left], op: '>', v: '0', name: 'بقي عليهم مبلغ' });
    if (end >= 0 && datesOf(R.map(r => r[end])).iso.some(Boolean)) out.push({ h: H[end], op: 'soon', v: '7', name: 'ينتهي خلال أسبوع' }, { h: H[end], op: 'past', v: '', name: 'انتهى' });
    if (past) out.push({ h: '', op: 'changed', v: '', name: 'من تغيّر سطره' });
    return out;
  }
  const OPS = { '>': 'أكبر من', '>=': 'أكبر من أو يساوي', '<': 'أقل من', '<=': 'أقل من أو يساوي', '=': 'يساوي', has: 'فيه الكلمة', empty: 'فارغ', soon: 'ينتهي خلال أيام عددها', past: 'تاريخه انتهى' };
  const ruleName = c => c.name || [c.h, OPS[c.op], /^(empty|past)$/.test(c.op) ? '' : c.v].filter(Boolean).join(' ');

  const api = { datesOf, daysTo, previous, changed, holds, quick, OPS, ruleName, sameValue: same, END, LEFT };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
