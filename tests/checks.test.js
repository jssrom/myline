const test = require('node:test'), assert = require('node:assert/strict'), { roster } = require('../src/roster.js'), T = require('../src/totals.js');
const D = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], text = (rows, o) => roster(rows, 0, o).map(x => x.text);
test('evening and then morning is too little rest', () => {
  assert.deepEqual(text([['الاسم', 'الأحد', 'الاثنين'], ['سالم', 'مساء', 'صباح'], ['مريم', 'صباح', 'مساء']]), ['سالم: مساء الأحد، ثم صباح الاثنين، والراحة 8 ساعات']); assert.deepEqual(text([['الاسم', 'الأحد', 'الاثنين'], ['سالم', 'مساء', 'صباح']], { rest: 8 }), []);
  assert.match(text([['الاسم', 'الأحد', 'الاثنين'], ['سالم', 'ليل', 'صباح']])[0], /بلا راحة/); assert.match(text([['الاسم', 'الأحد', 'الاثنين'], ['سالم', '10:00-22:00', '6:00-14:00']])[0], /والراحة 8 ساعات/);
});
test('the days are taken in their order, also when the week begins on Thursday', () => { const [a] = text([['الاسم', 'الخميس', 'الجمعة', 'السبت', 'الأحد'], ['سالم', 'راحة', 'راحة', 'مساء', 'صباح']]).filter(t => /سالم/.test(t)); assert.match(a, /السبت، ثم صباح الأحد/); });
test('a place with nobody, a day with nobody, and no day off', () => {
  assert.deepEqual(text([['الاسم', 'المكان', 'الأحد', 'الاثنين'], ['أ', 'المخزن', 'صباح', 'راحة'], ['ب', 'المحل', 'صباح', 'صباح']]), ['لا أحد في المخزن يوم الاثنين']); assert.deepEqual(text([['الاسم', 'المكان', 'الأحد', 'الاثنين'], ['أ', 'المخزن', 'صباح', 'راحة'], ['ب', 'المحل', 'صباح', '']]), ['لا أحد يعمل يوم الاثنين']);
  assert.deepEqual(text([['الاسم', ...D], ['سالم', ...Array(7).fill('صباح')]]), ['سالم: بلا يوم راحة']);
});
test('one person written twice in one shift, and a word that is not a shift', () => { assert.match(text([['الاسم', 'الأحد', 'الاثنين'], ['هدى', 'صباح', 'راحة'], ['هدى', 'صباح', 'صباح']])[0], /دوامان في وقت واحد/); assert.match(text([['الاسم', 'الأحد', 'الاثنين'], ['هدى', 'صباح', 'ربما']])[0], /لم أفهم «ربما»/); assert.equal(roster([['الاسم', 'الدرجة'], ['أ', '5']], 0), null); });

const fees = [['الشقة', 'المطلوب', 'المدفوع', 'المتبقي'], ['1', '25', '25', '0'], ['2', '25', '10.100', '14.9'], ['3', '25', '', '25']], cols = { due: 'المطلوب', paid: 'المدفوع', left: 'المتبقي' };
test('sums are exact, and a cell that cannot be read stops them', () => {
  assert.deepEqual(T.addExactly([.1, .2, .7]), { n: 1, d: 1 }); const t = T.totals(fees, 0, cols, [['تنظيف', 30.5]]); assert.equal(T.showSum(t.paid), '35.1'); assert.equal(t.left.n, 39.9); assert.equal(t.full, 1); assert.equal(t.blank, 1); assert.equal(t.odd, undefined); assert.equal(T.showSum(t.rest), '4.6');
  assert.throws(() => T.totals([...fees, ['4', '25', 'قريبًا', '']], 0, cols), /قريبًا/); assert.equal(T.totals([...fees, ['4', '25', '5', '0']], 0, cols).odd, true); assert.deepEqual(T.moneyCols(fees, 0), { all: ['المطلوب', 'المدفوع', 'المتبقي'], ...cols, before: '' });
});
test('the spending is one item on each line', () => { assert.deepEqual(T.spending('تنظيف 30\nكهرباء الممر: 18.500\nمصعد 2\t٢٥ ريال\n\nبلا رقم'), { items: [['تنظيف', 30], ['كهرباء الممر', 18.5], ['مصعد 2', 25]], bad: ['بلا رقم'] }); });
