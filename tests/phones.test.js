const test = require('node:test'), assert = require('node:assert/strict'), { readPhones, joinPhones, matchPhones, plainName } = require('../src/phones.js');
test('names and numbers are read with headings or without, in any order', () => {
  const a = readPhones('الاسم\tالهاتف\nسالم\t5550 1111\n+968 5550 2222\tمريم\tm@example.com\nخالد'); assert.deepEqual(a.list.map(p => [p.name, p.phone, p.mail]), [['سالم', '5550 1111', ''], ['مريم', '+968 5550 2222', 'm@example.com']]); assert.deepEqual(a.bad, ['خالد']);
  assert.deepEqual(readPhones('سالم الراشدي 55501111\nنور: ٥٥٥٠٢٢٢٢').list.map(p => [p.name, p.phone]), [['سالم الراشدي', '55501111'], ['نور', '٥٥٥٠٢٢٢٢']]); assert.equal(readPhones('سالم\t5550').list.length, 0, 'a short number is not kept');
});
test('the same name is found however it is spelled, and another name is not', () => { assert.equal(plainName('أحمد  عليّ'), plainName('احمد علي')); const m = matchPhones([['الاسم', 'د'], ['فاطمه', '1'], ['سالم', '2'], ['سالم علي', '3']], 0, [{ name: 'فاطمة', phone: '55501111' }, { name: 'سالم', phone: '55502222' }]); assert.deepEqual(m.found.map(([i, p]) => [i, p.phone]), [[0, '55501111'], [1, '55502222']]); assert.deepEqual(m.none, [2]); });
test('one name for two people is asked about, never guessed', () => {
  const list = [{ name: 'سالم', phone: '55501111' }, { name: 'سالم', phone: '55502222' }, { name: 'نور', phone: '55503333' }], m = matchPhones([['الاسم'], ['سالم'], ['نور'], ['نور']], 0, list); assert.equal(m.found.length, 0); assert.equal(m.ask.length, 1); assert.equal(m.ask[0][1].length, 2); assert.deepEqual(m.same, [1, 2]);
});
test('adding again does not double anybody', () => { const a = [{ name: 'سالم', phone: '55501111', mail: '' }], b = joinPhones(a, [{ name: 'سالم', phone: '+968 5550 1111', mail: 's@example.com' }, { name: 'سالم', phone: '55509999', mail: '' }]); assert.equal(b.length, 2); assert.equal(b[0].mail, 's@example.com'); });
