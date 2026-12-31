const test = require('node:test'), assert = require('node:assert/strict');
const { lock, unlock, about, ALPHABET, un64 } = require('../src/lock.js');
const SECRET = 'كلمة سر طويلة', rows = [['الاسم', 'درجة', 'ملاحظة'], ...Array.from({ length: 8 }, (_, i) => ['طالب ' + i, String(4 * i), i % 3 ? '' : 'ملاحظة طويلة '.repeat(i)])];

test('each code opens its own row and no other', async () => {
  const { token, codes } = await lock(rows, 0, SECRET, 'الصف');
  assert.equal(new Set(codes.map(c => c.code)).size, 8);
  for (const [i, c] of codes.entries()) { assert.match(c.code, /^[A-Z2-9]{5}-[A-Z2-9]{5}$/); assert.deepEqual((await unlock(token, c.code)).row, rows[i + 1]); }
  assert.deepEqual((await unlock(token, ' ' + codes[0].code.toLowerCase().replace('-', ' '))).row, rows[1], 'small letters and spaces are fine');
});
test('a wrong code opens nothing', async () => {
  const { token } = await lock(rows, 0, SECRET, 'الصف');
  for (let i = 0; i < 12; i++) assert.equal(await unlock(token, Array.from({ length: 10 }, () => ALPHABET[Math.random() * 31 | 0]).join('')), null);
});
test('codes stay the same next week, and the message does not', async () => {
  const a = await lock(rows, 0, SECRET, 'الصف'), b = await lock(rows, 0, ' ' + SECRET + ' ', 'الصف'), c = await lock(rows, 0, 'كلمة سر أخرى', 'الصف');
  assert.deepEqual(a.codes, b.codes); assert.notEqual(a.token, b.token); assert.notDeepEqual(a.codes, c.codes);
  assert.equal(await unlock(b.token, c.codes[0].code), null);
});
test('the message shows the headings and the number of rows, and nothing else', async () => {
  const { token } = await lock(rows, 0, SECRET, 'الصف'), a = about(token), body = un64(token.split('.')[3]);
  assert.deepEqual(a.head, rows[0]); assert.equal(body.length, 8 * a.size, 'all rows have one length, whatever is in them');
  assert.ok(!Buffer.from(body).includes(Buffer.from('طالب'))); assert.ok(!Buffer.from(un64(token.split('.')[1])).includes(Buffer.from('طالب')));
});
test('the order of the rows is mixed', async () => {   // with 8 rows, the first row stays first once in eight times: ten tries in a row would be one in a billion
  const first = new Set(); for (let i = 0; i < 10; i++) { const { token, codes } = await lock(rows, 0, SECRET, ''), p = token.split('.'), size = about(token).size, cut = p.slice(0, 3).join('.') + '.' + Buffer.from(un64(p[3]).subarray(0, size)).toString('base64url'); first.add(!!await unlock(cut, codes[0].code)); if (first.has(false)) break; } assert.ok(first.has(false));
});
test('a cut or changed message opens nothing, and does not break', async () => {
  const { token, codes } = await lock(rows, 0, SECRET, 'الصف'); assert.equal(about('2.xx.yy'), null); assert.equal(about(''), null); const t = token.slice(0, -400); assert.ok((await unlock(t, codes[7].code)) === null || (await unlock(t, codes[7].code)).row[0] === 'طالب 7');
});
