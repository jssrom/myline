/*
 * What was collected and what was spent, with nobody's name in it.
 * ما جُمع وما صُرف، بلا اسم أحد. الجمع بأعداد صحيحة، حتى لا يضيع بيسة.
 */
(function (root) {
  'use strict';
  const { num } = root.TD && root.TD.num ? root.TD : require('./table.js');
  const places = n => (String(n).split('.')[1] || '').length;
  /** Adds numbers exactly: 0.1 + 0.2 is 0.3. Gives { n, d }, d being the digits after the point. */
  function add(list) { const d = Math.min(3, Math.max(0, ...list.map(places))), k = 10 ** d; return { n: list.reduce((a, x) => a + Math.round(x * k), 0) / k, d }; }
  const show = ({ n, d }) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const PAID = /^(ال)?(مدفوع|مسدد|محصل|دفع)|(المدفوع|المسدد)$|paid|received/i, DUE = /^(ال)?(مطلوب|رسوم|قسط|مبلغ|[إا]يجار|اشتراك|فاتورة|مستحق)|due|amount|fee/i, LEFT = /^(ال)?(متبقي|باقي)|(المتبقي|الباقي)$|remaining|balance/i, BEFORE = /^من الشهر الماضي$|^(ال)?رصيد (ال)?سابق|arrears/i;
  /** The columns with numbers, and a guess at which is which. */
  function moneyCols(rows, col, skip = () => false) {
    const R = rows.slice(1), all = rows[0].filter((h, j) => j !== col && !skip(h) && R.some(r => num(r[j]) !== null)), f = r => all.find(h => r.test(h)) || ''; return { all, paid: f(PAID), due: all.find(h => DUE.test(h) && ![PAID, LEFT, BEFORE].some(r => r.test(h))) || '', left: f(LEFT), before: f(BEFORE) };
  }
  /** One item on each line: "cleaning 30". Gives { items: [[what, number]], bad: [lines] }. */
  function spending(text) {
    const items = [], bad = []; for (const l of String(text || '').split('\n').map(x => x.trim()).filter(Boolean)) { const m = /^(.*?)[\s:=،,]+([-\d٠-٩][\d٠-٩.,٫٬]*)(?:\s*(?:ر\.ع\.?|ريال|OMR))?$/.exec(l), n = m && num(m[2]); if (m && m[1] && n !== null && n >= 0) items.push([m[1], n]); else bad.push(l); } return { items, bad };
  }
  /** Stops with an error when a cell cannot be read, because a wrong total is worse than none. */
  function totals(rows, col, { paid, due, left, before }, items = []) {
    const R = rows.slice(1), cells = h => { const j = rows[0].indexOf(h); return R.map(r => { if (!r[j]) return 0; const n = num(r[j]); if (n === null) throw Error(`لم أفهم «${r[j]}» في عمود ${h}، عند ${r[col] || 'سطر بلا اسم'}. صحّحها أولًا.`); return n; }); };
    const P = cells(paid), D = due && cells(due), L = left && cells(left), B = before && cells(before), sum = x => add(x), owed = i => add([D[i], B ? B[i] : 0]).n, out = { paid: sum(P), people: R.length, blank: R.filter(r => !r[rows[0].indexOf(paid)]).length };
    if (B) out.before = sum(B); const all = D && add([...D, ...(B || [])]); if (D) { out.due = sum(D); out.full = R.filter((_, i) => P[i] >= owed(i)).length; } if (L || D) out.left = L ? sum(L) : add([all.n, -out.paid.n]);
    if (D && L && add([all.n, -out.paid.n]).n !== out.left.n) out.odd = true;
    out.spent = add(items.map(i => i[1])); out.rest = add([out.paid.n, -out.spent.n]); out.rest.d = Math.max(out.paid.d, out.spent.d); return out;
  }
  const api = { addExactly: add, showSum: show, moneyCols, spending, totals };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
