/*
 * Reads a pasted table, checks it, and compares it with an older one. No page, no pictures.
 * يقرأ الجدول الملصق، ويفحصه، ويقارنه بجدول أقدم.
 */
(function (root) {
  'use strict';
  const AR = /[\u0590-\u08ff\ufb50-\ufeff]/;
  const isArabic = t => AR.test(t);
  const dirOf = t => isArabic(t) ? 'rtl' : 'ltr';

  function splitCells(s, d) {
    const rows = []; let row = [], c = '', q = false;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (q) { if (ch === '"') { if (s[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"' && c === '') q = true;
      else if (ch === d) { row.push(c); c = ''; }
      else if (ch === '\n') { row.push(c); rows.push(row); row = []; c = ''; }
      else c += ch;
    }
    row.push(c); rows.push(row); return rows;
  }

  /** Text copied from a spreadsheet, a CSV file, or a Markdown table. Gives { rows, title } or null. */
  function parse(s) {
    s = String(s).replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
    if (!s.trim()) return null;
    const first = s.trimStart().split('\n')[0]; let rows;
    if (!s.includes('\t') && /^\s*\|.*\|\s*$/.test(first))
      rows = s.split('\n').filter(l => l.trim() && !/^[\s|:-]+$/.test(l)).map(l => l.trim().replace(/^\||\|$/g, '').split('|'));
    else {
      const n = c => first.split(c).length, lines = s.split('\n').filter(l => l.trim()).map(l => l.trim().split(/ {2,}/));
      if (!/[\t;,]/.test(first) && lines[0].length > 1 && lines.length > 1 && lines.every(l => l.length === lines[0].length)) rows = lines;   // columns kept apart by spaces, as from a PDF
      else rows = splitCells(s, s.includes('\t') ? '\t' : n(';') > n(',') ? ';' : ',');
    }
    return clean(rows);
  }

  const TOTAL = /^(ال)?(مجموع|[إا]جمالي)( الكلي| العام)?\s*:?$|^(grand )?total\s*:?$|^sum\s*:?$/i, FOOT = /^(ملاحظ[ةه]|ملاحظات|تنبيه|توقيع|اعتماد|note|notes|signature)|^\*/i;
  const alone = r => r.filter(Boolean).length === 1;
  /**
   * Drops what is not a person: empty rows and columns, a sum at the bottom, a note under the table, and headings that
   * a printed file repeats on each page. Lines above the headings that hold one text only, such as "Class 7, week 14",
   * are not part of the table: the first of them becomes the title. `told` says what was left out, so that nobody has to guess.
   */
  function clean(rows) {
    rows = rows.map(r => r.map(c => String(c ?? '').replace(/[\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim())).filter(r => r.some(Boolean));
    const filled = r => r.filter(Boolean).length, told = []; let title = '';
    const h = rows.findIndex(r => filled(r) > 1);
    if (h > 0 && rows.length > h + 1 && rows[h].every(c => num(c) === null)) { title = rows[0].find(Boolean); rows = rows.slice(h); }   // headings are words
    if (!rows.length) return null;
    const w = rows.reduce((a, r) => Math.max(a, r.length), 0);
    rows.forEach(r => { while (r.length < w) r.push(''); });
    if (rows.length > 2 && twoLines(rows[0], rows[1])) rows.splice(0, 2, joined(rows[0], rows[1]));
    for (let j = w - 1; j >= 0; j--) if (rows.every(r => !r[j])) rows.forEach(r => r.splice(j, 1));
    const again = rows.slice(1).filter(r => r.join('\t') === rows[0].join('\t')).length; if (again && rows.length - again > 1) { rows = rows.filter((r, i) => !i || r.join('\t') !== rows[0].join('\t')); told.push('حذفت العناوين المكررة داخل الجدول'); }
    while (rows.length > 2) {   // from the bottom, and only what is surely not a person
      const r = rows[rows.length - 1], words = r.filter(c => c && num(c) === null), t = words.find(c => TOTAL.test(c));
      if (t && words.length === 1 && filled(r) > 1) { told.push(`تركت سطر «${t}»، فهو ليس شخصًا`); rows.pop(); } else if (alone(r) && rows[0].length > 1 && (FOOT.test(words[0] || '') || (words[0] || '').length > 32)) { told.push(`تركت السطر الأخير: «${words[0].slice(0, 32)}${words[0].length > 32 ? '…' : ''}»`); rows.pop(); } else break;
    }
    if (rows.length < 2 || rows[0].length < 2) return null;
    const used = new Set(); rows[0] = rows[0].map((h, j) => { const base = h || 'عمود ' + (j + 1); let n = base, k = 2; while (used.has(n)) n = `${base} (${k++})`; used.add(n); return n; });
    return told.length ? { rows, title, told } : { rows, title };
  }
  /** Headings on two lines: "December" over "due" and "paid". Sure only when the lower line fills the gaps of the upper one. */
  function twoLines(a, b) {
    const gaps = a.map((c, j) => c ? -1 : j).filter(j => j >= 0 && b[j]); if (!gaps.length || !a[0] || b[0] || [...a, ...b].some(c => c && num(c) !== null)) return false;
    return gaps.every(j => { let p = j; while (p >= 0 && !a[p]) p--; return p > 0 && b[p]; });
  }
  function joined(a, b) { let over = ''; return a.map((c, j) => { if (c) over = c; return !b[j] ? c : c || over ? `${over} ${b[j]}` : b[j]; }); }
  /** Which column holds the names, when no heading says so: not a running number, and a word in most of its cells. */
  function nameCol(rows) {
    const R = rows.slice(1, 60), j = rows[0].findIndex((h, j) => { const c = R.map(r => r[j]).filter(Boolean); return c.length > R.length * .6 && c.filter(x => num(x) === null && !/[\d٠-٩]{7}/.test(x.replace(/[\s-]/g, ''))).length > c.length * .7; }); return Math.max(0, j);
  }

  const latin = s => s.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776).replace(/٫/g, '.').replace(/[٬,\s]/g, '').replace(/[−–]/g, '-');
  function num(s) { const m = latin(s).match(/^(?:ر\.ع\.?|OMR|\$|€|£)?(-?\d+(?:\.\d+)?)(?:%|ر\.ع\.?|ريال|OMR|\$|€|£)?$/i); return m ? +m[1] : null; }

  function names(rows, col) {           // اسم فريد لكل سطر
    const used = new Set(), all = new Set(rows.slice(1).map(r => r[col]));
    return rows.slice(1).map((r, i) => {
      const base = r[col] || 'سطر ' + (i + 1); let name = base, k = 2;
      while (used.has(name) || name !== base && all.has(name)) name = `${base} (${k++})`;
      used.add(name); return { base, name, i };
    });
  }
  function groups(rows, col, merge) {   // صورة لكل اسم أو لكل سطر
    const N = names(rows, col);
    if (!merge) return N.map(n => ({ name: n.name, rows: [n.i] }));
    const m = new Map(); N.forEach(n => m.set(n.base, [...(m.get(n.base) || []), n.i]));
    return [...m].map(([name, rows]) => ({ name, rows }));
  }
  const fileName = s => (s.replace(/[\u0000-\u001f\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'صورة');
  const tsv = rows => rows.map(r => r.join('\t')).join('\n');

  // العدد والمعدود: سطر واحد، سطران، 3 أسطر، 11 سطرًا
  const count = (n, one, two, few, many) => n === 1 ? one + ' واحد' : n === 2 ? two : n <= 10 && n > 2 ? `${n} ${few}` : `${n} ${n % 100 > 10 || n % 100 === 0 ? (n % 100 === 0 ? one : many) : few}`;

  function diff(now, old, col) {
    const oc = old[0].map(h => h), key = oc.indexOf(now[0][col]) < 0 ? 0 : oc.indexOf(now[0][col]); const pool = new Map(); old.slice(1).forEach(r => pool.set(r[key], [...(pool.get(r[key]) || []), r]));
    let up = 0, down = 0, fresh = 0, other = 0; const rows = [now[0].slice()];
    now.slice(1).forEach(r => {
      const p = (pool.get(r[col]) || []).shift(); if (!p) { fresh++; rows.push(r.map((t, j) => ({ t, tone: 'new', sub: j === col ? 'جديد' : '' }))); return; }
      rows.push(r.map((t, j) => { const k = oc.indexOf(now[0][j]); if (j === col || k < 0 || p[k] === t) return t; const a = num(p[k]), b = num(t); if (a !== null && b !== null) { if (a === b) return t; b > a ? up++ : down++; return { t, tone: b > a ? 'up' : 'down', sub: (b > a ? '▲' : '▼') + ' كان ' + p[k] }; } other++; return { t, tone: 'new', sub: 'كان ' + (p[k] || 'فارغًا') }; }));
    });
    return { rows, up, down, fresh, other, gone: [...pool.values()].flat().map(r => r[key]) };
  }

  const api = { parse, clean, nameCol, num, dirOf, isArabic, names, groups, fileName, tsv, count, diff };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
