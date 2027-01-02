/*
 * The months a person keeps on their own device: who paid, how much is left, and the month after this one.
 * سجل الشهر: من دفع، وكم بقي، والشهر الذي بعده، وملف يسلّمه المسؤول لمن يأتي بعده. الرقم الذي لا نقرؤه لا نخمّنه.
 */
(function (root) {
  'use strict';
  const T = root.TD && root.TD.num ? root.TD : require('./table.js'), { num } = T, add = (root.TD && root.TD.addExactly) || require('./totals.js').addExactly;
  const BEFORE = 'من الشهر الماضي';
  const SETS = [['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']];
  const loose = s => s.replace(/[أإآا]/g, '[أإآا]'), FIND = SETS.map(S => S.map(w => new RegExp(`(?<![\\p{L}])${loose(w)}(?![\\p{L}])`, 'iu')));
  /** The month that a title speaks of: { set, m (0-11), at, word } or null. */
  function monthIn(text) { for (const [set, S] of FIND.entries()) for (const [m, r] of S.entries()) { const x = r.exec(text); if (x) return { set, m, at: x.index, word: x[0] }; } return null; }
  const id = (y, m) => `${y}-${String(m + 1).padStart(2, '0')}`, monthName = k => { const [y, m] = k.split('-').map(Number); return `${SETS[0][m - 1]} ${y}`; };
  /** 'YYYY-MM' of this table: the month in its title, in the year that brings it nearest to today; or this month. */
  function monthOf(title, today) {
    const [y, m] = today.split('-').map(Number), x = monthIn(title || ''); if (!x) return id(y, m - 1);
    const said = /(?:^|\D)(20\d\d)(?!\d)/.exec(title); if (said) return id(+said[1], x.m); const d = x.m - (m - 1); return id(d > 6 ? y - 1 : d < -6 ? y + 1 : y, x.m);
  }
  const nextMonth = k => { const [y, m] = k.split('-').map(Number); return m === 12 ? id(y + 1, 0) : id(y, m); };
  /** "Fees, December 2026" to "Fees, January 2027". A title without a month stays as it is. */
  function nextTitle(title) {
    const x = monthIn(title || ''); if (!x) return title; const n = (x.m + 1) % 12, t = title.slice(0, x.at) + SETS[x.set][n] + title.slice(x.at + x.word.length); return x.m === 11 ? t.replace(/(^|\D)(20\d\d)(?!\d)/, (a, b, y) => b + (+y + 1)) : t;
  }

  /** A number written the way its column writes them: the same digits after the point, the same currency, the same numerals. */
  function like(n, cells, d = 0) {
    const real = cells.filter(c => c && num(c) !== null), model = real.find(c => num(c) !== 0) || real[0] || '', west = s => s.replace(/[٠-٩]/g, x => x.charCodeAt(0) - 1632).replace(/٫/g, '.');
    const places = Math.min(3, Math.max(d, ...real.map(c => (/\.(\d+)/.exec(west(c)) || ['', ''])[1].length))); let s = n.toFixed(places); if (/[٠-٩]/.test(model)) s = s.replace(/\d/g, x => '٠١٢٣٤٥٦٧٨٩'[x]).replace('.', '٫');
    return model ? model.replace(/[-−–]?[\d٠-٩][\d٠-٩.,٫٬]*/, s) : s;
  }
  const cell = (rows, i, h) => h ? rows[i + 1][rows[0].indexOf(h)] : '', value = c => c ? num(c) : 0, places = n => (String(n).split('.')[1] || '').length;
  /** One person's money: { paid, left, owed } or { why } when a cell cannot be read. `m` names the columns. What is written as "left" is believed before what we work out. */
  function account(rows, i, m) {
    const bad = ['due', 'before', 'paid', 'left'].find(k => m[k] && value(cell(rows, i, m[k])) === null); if (bad) return { why: `لم أفهم «${cell(rows, i, m[bad])}»`, h: m[bad] };
    const paid = value(cell(rows, i, m.paid)), owed = add([value(cell(rows, i, m.due)), value(cell(rows, i, m.before))]).n, written = cell(rows, i, m.left);
    return { paid, owed, left: written ? value(written) : m.due ? add([owed, -paid]).n : 0 };
  }
  /** Somebody paid. A new table comes back, and the old one is left as it was. */
  function pay(rows, i, m, amount) {
    const a = account(rows, i, m); if (a.why) throw Error(`${a.why}. صحّح الخلية أولًا.`); if (!(amount > 0) || !isFinite(amount) || places(amount) > 3) throw Error('اكتب مبلغًا أكبر من صفر.'); if (!m.paid) throw Error('لا أجد عمود المدفوع.');
    const paid = add([a.paid, amount]).n, left = add([a.left, -amount]).n, column = h => rows.slice(1).map(r => r[rows[0].indexOf(h)]), money = [m.due, m.paid, m.left].filter(Boolean).flatMap(column), d = places(amount), out = rows.map(r => r.slice());
    out[i + 1][rows[0].indexOf(m.paid)] = like(paid, column(m.paid).some(c => value(c)) ? column(m.paid) : money, d); if (m.left) out[i + 1][rows[0].indexOf(m.left)] = like(left, column(m.left).some(c => value(c)) ? column(m.left) : money, d);
    return { rows: out, paid, left };
  }
  /** How the month stands: { people, full, owe, left, paid, unsure: [row numbers] }. */
  function standing(rows, m, at = rows.slice(1).map((_, i) => i)) {
    const A = at.map(i => account(rows, i, m)), ok = A.filter(a => !a.why); return { people: at.length, full: ok.filter(a => a.left <= 0).length, owe: ok.filter(a => a.left > 0).length, left: add(ok.map(a => Math.max(0, a.left))), paid: add(ok.map(a => a.paid)), unsure: at.filter((_, k) => A[k].why) };
  }
  /**
   * The table of the next month: the same people and numbers, nothing paid yet. What somebody still owed goes into a
   * column of its own, so that this month's fee stays what it is. A row that cannot be read is told, and left empty there.
   */
  function newMonth(rows, m) {
    let out = rows.map(r => r.slice()); const unsure = []; if (!m.paid && !m.left) return { rows: out, unsure, carried: 0 };
    const A = rows.slice(1).map((_, i) => account(rows, i, m)), carry = A.some(a => a.why || a.left !== 0) && !!m.due, column = h => rows.slice(1).map(r => r[rows[0].indexOf(h)]); let b = m.before ? rows[0].indexOf(m.before) : -1;
    if (carry && b < 0) { b = rows[0].indexOf(m.due) + 1; out = out.map((r, i) => [...r.slice(0, b), i ? '' : BEFORE, ...r.slice(b)]); }
    A.forEach((a, i) => {
      const r = out[i + 1], put = (h, n) => { if (h) r[out[0].indexOf(h)] = like(n, column(h).some(c => value(c)) ? column(h) : column(m.due || h)); };
      if (a.why) { unsure.push(i); if (b >= 0) r[b] = ''; put(m.paid, 0); if (m.left) r[out[0].indexOf(m.left)] = ''; return; }
      if (b >= 0) r[b] = like(a.left, column(m.due)); put(m.paid, 0); if (m.left) put(m.left, m.due ? add([value(cell(rows, i, m.due)), a.left]).n : a.left);
    });
    return { rows: out, unsure, carried: A.filter(a => !a.why && a.left > 0).length };
  }

  /* The file that one manager gives to the next. It holds the months and nothing else: no key, no link, no password. */
  const MARK = 'Myline';
  const FIELDS = ['title', 'rows', 'col', 'hide', 'lang', 'spent', 'sum', 'notes', 'end', 'log', 'mode', 'merge', 'org', 'sent'];
  function handover(months, today) { return JSON.stringify({ app: MARK, v: 1, made: today, months }, null, 1); }
  /** Reads that file, and takes only what looks right. Gives the months, or null when it is another kind of file. */
  function readHandover(text) {
    let o; try { o = JSON.parse(text); } catch (e) { return null; } if (!o || o.app !== MARK || !Array.isArray(o.months)) return null;
    const S = x => typeof x === 'string', rowsOk = R => Array.isArray(R) && R.length > 1 && R.length < 20001 && Array.isArray(R[0]) && R[0].length > 1 && R.every(r => Array.isArray(r) && r.length === R[0].length && r.every(S));
    const kind = { title: S, rows: rowsOk, col: Number.isInteger, hide: a => Array.isArray(a) && a.every(S), lang: S, spent: S, end: S, mode: S, merge: x => typeof x === 'boolean', org: S, sent: a => Array.isArray(a) && a.every(p => p && [p.id, p.who, p.to, p.how, p.n, p.kind, p.x, p.ok].every(S) && typeof p.t === 'number'), sum: x => x && typeof x === 'object' && !Array.isArray(x) && Object.values(x).every(S), notes: a => Array.isArray(a) && a.every(n => n && S(n.h) && S(n.op) && S(n.v) && S(n.text)), log: a => Array.isArray(a) && a.every(p => p && Number.isInteger(p.i) && S(p.who) && typeof p.amt === 'number' && typeof p.left === 'number' && S(p.date) && S(p.no)) };
    return o.months.slice(0, 240).filter(m => m && S(m.id) && /^\d{4}-(0[1-9]|1[0-2])$/.test(m.month) && m.st && rowsOk(m.st.rows)).map(m => { const st = {}; for (const k of FIELDS) if (k in m.st && kind[k](m.st[k])) st[k] = m.st[k]; if (!(st.col >= 0 && st.col < st.rows[0].length)) st.col = 0; if (st.log) st.log = st.log.filter(p => p.i >= 0 && p.i < st.rows.length - 1); return { id: m.id.slice(0, 40), month: m.month, saved: +m.saved || 0, from: S(m.from) ? m.from.slice(0, 40) : '', st }; });
  }
  /** Months from a file join the ones that are here. For the same month, whichever was changed last stays. */
  function join(here, more) { const out = new Map(here.map(m => [m.id, m])); let fresh = 0; for (const m of more) { const o = out.get(m.id); if (!o || m.saved > o.saved) { out.set(m.id, m); fresh++; } } return { months: [...out.values()].sort((a, b) => a.month < b.month ? -1 : a.month > b.month ? 1 : a.saved - b.saved), fresh }; }

  /** Two links that write the answer for the reader: "it reached me", and "I have paid" for somebody who owes. */
  const REPLY = { ar: ['وصلتني؟ اضغط هنا', 'دفعت؟ اضغط هنا'], en: ['Got it? Tap here', 'Paid? Tap here'], ur: ['مل گیا؟ یہاں دبائیں', 'ادائیگی کر دی؟ یہاں دبائیں'], hi: ['मिल गया? यहाँ दबाएँ', 'भुगतान कर दिया? यहाँ दबाएँ'], bn: ['পেয়েছেন? এখানে চাপুন', 'টাকা দিয়েছেন? এখানে চাপুন'] };
  function replies(L, name, to, owes) { if (!to) return ''; const w = REPLY[L] || REPLY.ar, link = t => `https://wa.me/${to}?text=${encodeURIComponent(`${t}: ${name}`)}`; return [`${w[0]}\n${link('وصلتني')}`, owes ? `${w[1]}\n${link('دفعت')}` : ''].filter(Boolean).join('\n\n'); }

  const AWAY = 'نفيدكم بغياب {الاسم} اليوم، {التاريخ}. نرجو إبلاغنا بالسبب.';
  const awayText = (text, name, date) => text.replace(/\{\s*(?:الاسم|name)\s*\}/gi, () => name).replace(/\{\s*(?:التاريخ|date)\s*\}/gi, () => date);

  const api = { BEFORE, FIELDS, monthOf, monthName, nextMonth, nextTitle, account, pay, standing, newMonth, handover, readHandover, joinMonths: join, replies, AWAY, awayText };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
