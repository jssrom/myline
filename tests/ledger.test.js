const test = require('node:test'), assert = require('node:assert/strict'), L = require('../src/ledger.js'), T = require('../src/table.js'), S = require('../src/totals.js');
const M = { due: 'المطلوب', paid: 'المدفوع', left: 'المتبقي' }, fees = () => [['الشقة', 'المطلوب', 'المدفوع', 'المتبقي'], ['1', '25', '25', '0'], ['2', '25', '10', '15'], ['3', '25', '', '25'], ['4', '25', 'قريبًا', '']];
test('the month of a table, and the one after it', () => {
  assert.equal(L.monthOf('رسوم الصيانة، ديسمبر', '2026-12-28'), '2026-12'); assert.equal(L.monthOf('رسوم يناير', '2026-12-28'), '2027-01'); assert.equal(L.monthOf('ديسمبر', '2027-01-02'), '2026-12'); assert.equal(L.monthOf('مارس 2025', '2026-12-28'), '2025-03'); assert.equal(L.monthOf('', '2026-05-01'), '2026-05');
  assert.equal(L.nextMonth('2026-12'), '2027-01'); assert.equal(L.nextMonth('2026-01'), '2026-02'); assert.equal(L.nextTitle('رسوم ديسمبر 2026، عمارة 12'), 'رسوم يناير 2027، عمارة 12'); assert.equal(L.nextTitle('رسوم الصيانة، أبريل'), 'رسوم الصيانة، مايو'); assert.equal(L.nextTitle('كانون الأول'), 'كانون الثاني'); assert.equal(L.nextTitle('Fees, march'), 'Fees, April'); assert.equal(L.nextTitle('مارسيل'), 'مارسيل'); assert.equal(L.monthName('2027-01'), 'يناير 2027');
});
test('a payment changes one row, and is written as the column writes', () => {
  const a = fees(), p = L.pay(a, 1, M, 15); assert.deepEqual(p.rows[2], ['2', '25', '25', '0']); assert.deepEqual(a, fees(), 'the old table is untouched'); assert.deepEqual(p.rows.filter((_, i) => i !== 2), a.filter((_, i) => i !== 2));
  const r = [['ش', 'المطلوب', 'المدفوع', 'المتبقي'], ['1', '25.500 ر.ع.', '', '25.500 ر.ع.'], ['2', '25.500 ر.ع.', '', '']]; assert.deepEqual(L.pay(r, 0, M, 10.1).rows[1], ['1', '25.500 ر.ع.', '10.100 ر.ع.', '15.400 ر.ع.']); assert.deepEqual(L.pay(r, 1, M, 25.5).rows[2], ['2', '25.500 ر.ع.', '25.500 ر.ع.', '0.000 ر.ع.']);
  const ar = [['ش', 'المطلوب', 'المدفوع'], ['1', '٢٥', '٠']]; assert.deepEqual(L.pay(ar, 0, { due: 'المطلوب', paid: 'المدفوع', left: '' }, 5).rows[1], ['1', '٢٥', '٥']);
  assert.throws(() => L.pay(a, 3, M, 5), /قريبًا/); for (const n of [0, -5, NaN, Infinity, 1.23456]) assert.throws(() => L.pay(a, 1, M, n), /أكبر من صفر/); assert.equal(L.pay(a, 0, M, 5).left, -5, 'more than was asked is money of theirs');
});
test('how the month stands', () => { const s = L.standing(fees(), M); assert.deepEqual([s.people, s.full, s.owe, s.left.n, s.paid.n, s.unsure], [4, 1, 2, 40, 35, [3]]); assert.equal(L.standing(fees(), M, [1]).left.n, 15); });
test('a new month: nobody has paid, and what was owed is carried in its own column', () => {
  const n = L.newMonth(fees(), M); assert.deepEqual(n.rows[0], ['الشقة', 'المطلوب', L.BEFORE, 'المدفوع', 'المتبقي']); assert.deepEqual(n.rows.slice(1), [['1', '25', '0', '0', '25'], ['2', '25', '15', '0', '40'], ['3', '25', '25', '0', '50'], ['4', '25', '', '0', '']]); assert.deepEqual(n.unsure, [3]); assert.equal(n.carried, 2);
  const m = { ...S.moneyCols(n.rows, 0) }; assert.deepEqual(m, { all: ['المطلوب', L.BEFORE, 'المدفوع', 'المتبقي'], ...M, before: L.BEFORE }); const t = S.totals(n.rows.slice(0, 4), 0, m); assert.equal(t.odd, undefined); assert.equal(t.left.n, 115); assert.equal(t.before.n, 40);
  const paid = L.pay(L.pay(n.rows.slice(0, 4), 1, m, 40).rows, 2, m, 20).rows, again = L.newMonth(paid, m); assert.deepEqual(again.rows.slice(1), [['1', '25', '25', '0', '50'], ['2', '25', '0', '0', '25'], ['3', '25', '30', '0', '55']], 'the fee stays 25 in the third month'); assert.equal(again.rows[0].length, 5);
  const all = L.newMonth([['ش', 'المطلوب', 'المدفوع', 'المتبقي'], ['1', '25', '25', '0']], M); assert.equal(all.rows[0].length, 4, 'nothing owed, no new column'); assert.deepEqual(L.newMonth([['الاسم', 'الدرجة'], ['أ', '5']], {}).rows, [['الاسم', 'الدرجة'], ['أ', '5']]);
});
test('200 random years: no money appears and none is lost', () => {
  let seed = 11; const r = n => (seed = seed * 16807 % 2147483647) % n;
  for (let k = 0; k < 200; k++) {
    const n = 1 + r(6), fee = 5 + r(60), money = Array(n).fill(0); let rows = [['ش', 'المطلوب', 'المدفوع', 'المتبقي'], ...Array.from({ length: n }, (_, i) => ['ش' + i, `${fee}`, '0', `${fee}`])], m = S.moneyCols(rows, 0);
    for (let month = 1; month <= 12; month++) { for (let i = 0; i < n; i++) if (r(3)) { const x = (1 + r(fee * 10)) / 10; rows = L.pay(rows, i, m, x).rows; money[i] = Math.round((money[i] + x) * 10) / 10; } for (let i = 0; i < n; i++) assert.equal(Math.round(L.account(rows, i, m).left * 10), Math.round((fee * month - money[i]) * 10)); const next = L.newMonth(rows, m); assert.deepEqual(next.unsure, []); rows = next.rows; m = S.moneyCols(rows, 0); }
  }
});
test('the file for the next manager, and only what looks right is taken from it', () => {
  const st = { title: 'رسوم', rows: fees(), col: 0, hide: [], log: [{ i: 0, who: '1', amt: 5, left: 0, date: '2026-12-01', no: '202612-001' }, { i: 99, who: 'x', amt: 5, left: 0, date: 'd', no: 'n' }], notes: [], sum: {}, mode: 'send' }, months = [{ id: 'a', month: '2026-12', saved: 5, from: '', st }], back = L.readHandover(L.handover(months, '2026-12-28'));
  assert.deepEqual(back[0].st.rows, fees()); assert.equal(back[0].st.log.length, 1); for (const bad of ['{}', 'x', '[]', '{"app":"other","months":[]}']) assert.equal(L.readHandover(bad), null);
  const evil = JSON.stringify({ app: 'Myline', months: [{ id: 'b', month: '2026-12', st: { rows: [['a'], ['b']] } }, { id: 'c', month: '2026-13', st }, { id: 'd', month: '2026-11', st: { ...st, rows: [['a', 'b'], ['c']] } }, { id: 'e', month: '2026-10', saved: 'x', st: { ...st, col: 50, title: { a: 1 }, secret: 1 } }] }), got = L.readHandover(evil); assert.deepEqual(got.map(m => m.id), ['e']); assert.equal(got[0].st.col, 0); assert.ok(!('secret' in got[0].st) && !('title' in got[0].st));
  const j = L.joinMonths([{ id: 'a', month: '2026-12', saved: 9 }], [{ id: 'a', month: '2026-12', saved: 5 }, { id: 'z', month: '2026-11', saved: 1 }]); assert.deepEqual(j.months.map(m => [m.id, m.saved]), [['z', 1], ['a', 9]]); assert.equal(j.fresh, 1);
});
test('the reply links say who it is, and "paid" is only for somebody who owes', () => { const t = L.replies('', 'شقة 3', '96890000000', true); assert.match(decodeURIComponent(t), /text=وصلتني: شقة 3\n\n[\s\S]*text=دفعت: شقة 3$/); assert.ok(!/دفعت/.test(decodeURIComponent(L.replies('', 'شقة 3', '96890000000', false)))); assert.equal(L.replies('', 'x', '', true), ''); });
test('a name with a dollar sign is written as it is', () => assert.equal(L.awayText('غاب {الاسم}، {التاريخ}', '$& سالم', 'الأحد'), 'غاب $& سالم، الأحد'));

/* Ten tables with the mess that real ones have. They are invented: a real one is still to come. */
const p = T.parse, told = t => (t.told || []).join('، ');
test('a messy table: the sum at the bottom, a note, and the title above', () => { const t = p('كشف رسوم العمارة\t\t\nالشقة\tالمطلوب\tالمدفوع\nشقة 1\t25\t25\nشقة 2\t25\t10\nالمجموع\t50\t35\nملاحظة: آخر موعد للدفع هو الخامس من الشهر\t\t'); assert.deepEqual(t.rows.map(r => r[0]), ['الشقة', 'شقة 1', 'شقة 2']); assert.equal(t.title, 'كشف رسوم العمارة'); assert.match(told(t), /ملاحظة[\s\S]*المجموع/); });
test('a messy table: the headings are on two lines', () => assert.deepEqual(p('الشقة\tالهاتف\tديسمبر\t\n\t\tالمطلوب\tالمدفوع\nشقة 1\t55501111\t25\t10').rows, [['الشقة', 'الهاتف', 'ديسمبر المطلوب', 'ديسمبر المدفوع'], ['شقة 1', '55501111', '25', '10']]));
test('a messy table: a person with gaps is never taken for a second line of headings', () => { assert.equal(p('الاسم\tالمكان\t\nسالم\tصلالة\tجديد\nمريم\t\tقديم').rows.length, 3); assert.equal(p('الاسم\t\tالمكان\n\tجديد\tصلالة\nمريم\tقديم\tمسقط').rows.length, 3); });
test('a messy table: headings again on every printed page', () => { const t = p('الاسم\tد\nسالم\t1\nالاسم\tد\nمريم\t2'); assert.deepEqual(t.rows, [['الاسم', 'د'], ['سالم', '1'], ['مريم', '2']]); assert.match(told(t), /المكررة/); });
test('a messy table: two columns with one heading', () => assert.deepEqual(p('الاسم\tالمبلغ\tالمبلغ\nسالم\t1\t2').rows[0], ['الاسم', 'المبلغ', 'المبلغ (2)']));
test('a messy table: invisible marks around a number', () => assert.deepEqual(p('الاسم\tالهاتف\nسالم\t\u202a+968 5550 1111\u202c').rows[1], ['سالم', '+968 5550 1111']));
test('a messy table: columns kept apart by spaces', () => assert.deepEqual(p('الشقة   المطلوب   المدفوع\nشقة 1   25   10\nشقة 2   25   0').rows[1], ['شقة 1', '25', '10']));
test('a messy table: a running number first, and a heading for names that nobody knows', () => assert.equal(T.nameCol(p('م\tالجار\tالمبلغ\n1\tأبو سالم\t25\n2\tأم خالد\t25').rows), 1));
test('a messy table: a person who is only a name stays, and so does a name like a sum', () => { assert.equal(p('الاسم\tأ\tب\nسالم\t1\t2\nخالد\t\t').rows.length, 3); assert.equal(p('الاسم\tأ\nسالم\t1\nمجموعة النور\t2').rows.length, 3); assert.equal(p('البند\tالمبلغ\nالمجموع\t5').rows.length, 2, 'never the only row'); });
test('a messy table: a sum in a cell that is not the first', () => assert.equal(p('م\tالشقة\tالمطلوب\n1\tشقة 1\t25\n2\tشقة 2\t25\n\tالإجمالي\t50').rows.length, 3));

test('money columns in the words of a club, a shop or a landlord', () => {
  const f = (...h) => { const m = S.moneyCols([['الاسم', ...h], ['أ', ...h.map(() => '5')]], 0); return [m.due, m.paid, m.left]; };
  assert.deepEqual(f('المبلغ', 'المبلغ المدفوع', 'المبلغ المتبقي'), ['المبلغ', 'المبلغ المدفوع', 'المبلغ المتبقي']); assert.deepEqual(f('الاشتراك', 'المدفوع', 'الباقي'), ['الاشتراك', 'المدفوع', 'الباقي']); assert.deepEqual(f('الإيجار', 'المدفوع'), ['الإيجار', 'المدفوع', '']); assert.deepEqual(S.moneyCols([['العضو', 'الاشتراك'], ['أ', 'سنوي']], 0).due, '');
});
