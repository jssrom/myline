const test = require('node:test'), assert = require('node:assert/strict');
const T = require('../src/table.js');
const rows = s => T.parse(s)?.rows;

test('cells copied from Excel, with quotes and a line break inside a cell', () => {
  assert.deepEqual(rows('الاسم\tالعنوان\nسالم\t"صلالة\nشارع ""السلام"""\n'), [['الاسم', 'العنوان'], ['سالم', 'صلالة شارع "السلام"']]);
});
test('CSV with semicolons, and a comma inside a number', () => {
  assert.deepEqual(rows('\ufeffالاسم;السعر\r\nسالم;1,5\r\n'), [['الاسم', 'السعر'], ['سالم', '1,5']]);
});
test('Markdown table', () => assert.deepEqual(rows('| الاسم | الدرجة |\n|:--|--:|\n| سالم | 5 |'), [['الاسم', 'الدرجة'], ['سالم', '5']]));
test('empty rows and columns go, and a heading without words gets a name', () => {
  assert.deepEqual(rows('الاسم\t\t\nسالم\t\t5\n\t\t\nمريم\t\t7'), [['الاسم', 'عمود 2'], ['سالم', '5'], ['مريم', '7']]);
});
test('a line above the headings becomes the title', () => {
  const t = T.parse('كشف الصف السابع\t\t\nالاسم\tأ\tب\nسالم\t1\t2');
  assert.equal(t.title, 'كشف الصف السابع'); assert.deepEqual(t.rows[0], ['الاسم', 'أ', 'ب']);
});
test('one column, or one row, is not a table', () => { assert.equal(T.parse('سالم\nمريم'), null); assert.equal(T.parse('الاسم\tالدرجة'), null); assert.equal(T.parse('  '), null); });

test('two people with one name never share a picture', () => {
  const t = [['الاسم', 'د'], ['سالم', '5'], ['سالم', '7'], ['سالم (2)', '9']], n = T.names(t, 0).map(x => x.name);
  assert.equal(new Set(n).size, 3); assert.equal(T.groups(t, 0, false).length, 3); assert.equal(T.groups(t, 0, true).length, 2);
});
test('names that are words of the language itself', () => {
  assert.deepEqual(T.names([['n', 'x'], ['constructor', '1'], ['__proto__', '2'], ['', '3']], 0).map(x => x.name), ['constructor', '__proto__', 'سطر 3']);
});
test('file names lose the letters that Windows refuses', () => { assert.equal(T.fileName('أ/ب: ج?'), 'أ ب ج'); assert.equal(T.fileName('???'), 'صورة'); });

test('numbers in Arabic digits, with currency and percent', () => {
  assert.equal(T.num('١٢٫٥'), 12.5); assert.equal(T.num('1,200.500 ر.ع.'), 1200.5); assert.equal(T.num('-4%'), -4); assert.equal(T.num('12/5'), null); assert.equal(T.num('راحة'), null);
});
test('what changed', () => {
  const now = [['ص', 'سعر', 'وحدة'], ['تمر', '1.800', 'كجم'], ['قهوة', '3.5', 'جم'], ['عسل', '12.000', 'كجم'], ['لبان', '1', 'جم']];
  const old = [['ص', 'سعر', 'وحدة'], ['قهوة', '3.200', 'جم'], ['تمر', '2.000', 'كيس'], ['عسل', '12', 'كجم'], ['زعفران', '9', 'جم']], d = T.diff(now, old, 0);
  assert.deepEqual([d.up, d.down, d.fresh, d.other, d.gone], [1, 1, 1, 1, ['زعفران']]);
  assert.equal(d.rows[1][1].sub, '▼ كان 2.000'); assert.equal(d.rows[3][1], '12.000');
});
test('300 random pairs of tables, counted in another way', () => {
  let seed = 7; const r = n => (seed = seed * 16807 % 2147483647) % n;
  for (let k = 0; k < 300; k++) {
    const old = [['ن', 'س']], now = [['ن', 'س']]; let up = 0, down = 0, fresh = 0; const gone = [];
    for (let i = 0; i < 2 + r(10); i++) { const a = r(9), b = r(9), w = r(4); if (w) old.push(['ق' + i, '' + a]); if (w !== 1) now.push(['ق' + i, '' + b]); if (!w) fresh++; else if (w === 1) gone.push('ق' + i); else if (b > a) up++; else if (b < a) down++; }
    now.push(['آخر', '1']); fresh++; const d = T.diff(now, old, 0);
    assert.deepEqual([d.up, d.down, d.fresh, d.gone], [up, down, fresh, gone]);
  }
});
test('counting in Arabic', () => {
  const c = n => T.count(n, 'سطر', 'سطران', 'أسطر', 'سطرًا');
  assert.deepEqual([1, 2, 3, 10, 11, 30, 100, 103].map(c), ['سطر واحد', 'سطران', '3 أسطر', '10 أسطر', '11 سطرًا', '30 سطرًا', '100 سطر', '103 أسطر']);
});
