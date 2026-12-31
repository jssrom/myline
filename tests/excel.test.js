// The three files hold the same invented salaries, saved by LibreOffice. The expected texts are what LibreOffice shows.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { readExcel } = require('../src/excel.js'), { clean } = require('../src/table.js');
const open = f => { const b = fs.readFileSync(path.join(__dirname, 'files', f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const HEAD = ['الاسم', 'السعر', 'النسبة', 'المبلغ', 'التاريخ', 'الوقت', 'رقم', 'سالب', 'كسر', 'نص', 'عملة', 'مجموع'];

for (const ext of ['xlsx', 'xls', 'ods']) test('.' + ext + ' reads as it looks', async () => {
  const s = await readExcel(open('salaries.' + ext)), t = clean(s[0].rows);
  assert.deepEqual(s.map(x => x.name), ['درجات', 'أسعار'], 'the hidden sheet is left out');
  assert.equal(t.title, 'كشف الرواتب، ديسمبر 2026');
  assert.deepEqual(t.rows[0], HEAD, 'the hidden column is left out');
  assert.deepEqual(t.rows[1], ['سالم', '1.800', '12.5%', '1,234,567.50', '27/12/2026', '07:00', '007', '(1,500)', '0.3', '007', '25.000 ر.ع.', '3.60']);
  assert.deepEqual(t.rows[2], ['مريم', '12.000', '50.0%', '1.01', '03/01/2026', '16:30', '042', '2,500', '8.14', '12/5', '1,234.500 ر.ع.', '24.00']);
  assert.equal(t.rows.length, 4, 'the hidden row is left out'); assert.equal(t.rows[3][0], 'خالد'); assert.equal(t.rows[3][10], '-4.250 ر.ع.');
});
test('a file that is not Excel says so', async () => { await assert.rejects(readExcel(new TextEncoder().encode('مرحبا').buffer), /unknown/); });
