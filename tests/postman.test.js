const test = require('node:test'), assert = require('node:assert/strict'), google = require('./google.js'), { postmanCode, readLink, TEMPLATE } = require('../src/postman.js');
const key = 'K'.repeat(24), picture = Buffer.from('picture').toString('base64'), letter = (o = {}) => ({ key, how: 'mail', id: 'a1', to: 'a@example.com', name: 'سالم', subject: 'رسوم', text: 'سطر <1>\nب & ج', picture, ...o });
test('without the key it does nothing', () => { const g = google(key); for (const b of [letter({ key: 'x' }), letter({ key: undefined }), {}, 'not json', 'null']) assert.ok(g.ask(b).error); assert.equal(g.mails.length, 0); });
test('one e-mail, with the picture inside, and nothing in it becomes HTML', () => {
  const g = google(key); assert.deepEqual(g.ask({ key, how: 'hello' }), { ok: true, v: 2, admin: true, name: '', mail: 100, wa: false }); assert.deepEqual(g.ask(letter()), { ok: true }); const [m] = g.mails;
  assert.equal(m.to, 'a@example.com'); assert.equal(m.body, 'سطر <1>\nب & ج'); assert.match(m.htmlBody, /سطر &lt;1&gt;<br>ب &amp; ج/); assert.match(m.htmlBody, /cid:card/); assert.equal(String(m.inlineImages.card.data), 'picture');
});
test('the same message is not sent twice, and a failed one can be tried again', () => {
  const g = google(key); g.ask(letter()); assert.deepEqual(g.ask(letter()), { ok: true, again: true }); assert.equal(g.mails.length, 1); let bad = true; const h = google(key, { fail: () => bad ? 'Invalid email' : '' });
  assert.equal(h.ask(letter()).error, 'Invalid email'); bad = false; assert.deepEqual(h.ask(letter()), { ok: true }); assert.equal(h.mails.length, 1);
});
test('one address in each message', () => { const g = google(key); for (const to of ['a@example.com,b@example.com', 'a@example.com b@example.com', 'x', '']) assert.ok(g.ask(letter({ to })).error, to); assert.equal(g.mails.length, 0); });
test('WhatsApp: the picture goes up first, then the approved message with the name', () => {
  const set = { WA_TOKEN: 'good', WA_PHONE_ID: '123', WA_TEMPLATE: 'my_copy' }, g = google(key, { set }), w = letter({ how: 'wa', to: '96855501234' }); assert.equal(g.ask({ key, how: 'hello' }).wa, true); assert.deepEqual(g.ask(w), { ok: true });
  assert.deepEqual(g.calls, ['https://graph.facebook.com/v25.0/123/media', 'https://graph.facebook.com/v25.0/123/messages']); assert.deepEqual({ ...g.whats[0], picture: String(g.whats[0].picture) }, { to: '96855501234', name: 'سالم', template: 'my_copy', picture: 'picture' });
  const no = google(key, { set: { ...set, WA_TOKEN: 'old' } }); assert.match(no.ask(w).error, /access token/); assert.equal(no.cache.size, 0);
});
test('only a link of Google Apps Script is accepted', () => {
  const url = 'https://script.google.com/macros/s/AKfycbx_1234567890-abcdefgh/exec'; assert.deepEqual(readLink(url, key), { url, key }); assert.deepEqual(readLink(` ${url}#${key} `, ''), { url, key }); assert.ok(readLink(url.replace('/macros/', '/a/macros/company.om/'), key));
  for (const t of ['', url.replace('exec', 'dev'), url.replace('script.google.com', 'script.google.com.evil.example'), url.replace('https', 'http'), 'https://evil.example/' + url, url + '?x=1']) assert.equal(readLink(t, key), null, t); assert.equal(readLink(url, ''), null);
});
test('the key cannot break out of the code, and the WhatsApp text has one gap', () => { assert.throws(() => postmanCode("';x()//aaaaaaaaaaaaaaaa")); assert.match(postmanCode(key), new RegExp(`const KEY = '${key}', VERSION = 2;`)); assert.equal(TEMPLATE.match(/\{\{\d\}\}/g).length, 1); });

/* ---------- the team ---------- */
const M = 'M'.repeat(28), N = 'N'.repeat(28), id = '2026-12-ABCD', month = '2026-12', put = (k, rev, data, o = {}) => ({ key: k, how: 'put', id, month, rev, data, ...o });
test('only the owner of the account invites and removes, and who is removed is out', () => {
  const g = google(key); assert.deepEqual(g.ask({ key: M, how: 'hello' }), { error: 'key' }); assert.deepEqual(g.ask({ key, how: 'invite', name: ' سعيد ', member: M }), { ok: true }); const h = g.ask({ key: M, how: 'hello' }); assert.deepEqual([h.admin, h.name], [false, 'سعيد']);
  for (const how of ['team', 'invite', 'remove', 'drop']) assert.equal(g.ask({ key: M, how, name: 'x', member: N, id }).error, 'admin', how); assert.deepEqual(g.ask({ key, how: 'team' }).team, [{ name: 'سعيد', id: 'M'.repeat(6) }]); assert.ok(!JSON.stringify(g.ask({ key, how: 'team' })).includes(M), 'no key is shown again');
  for (const o of [{ name: '', member: N }, { name: 'x', member: 'short' }, { name: 'x', member: key }]) assert.ok(g.ask({ key, how: 'invite', ...o }).error); g.ask({ key, how: 'remove', id: 'MMMMMM' }); assert.deepEqual(g.ask({ key: M, how: 'months' }), { error: 'key' });
});
test('a month goes in and comes out whole, and the second to save is told', () => {
  const g = google(key); g.ask({ key, how: 'invite', name: 'سعيد', member: M }); const big = 'g' + 'Ab1+'.repeat(6000), small = 'j' + 'QQ=='; assert.deepEqual(g.ask(put(key, 0, big)), { ok: true, rev: 1 }); assert.equal(g.ask({ key: M, how: 'get', id }).data, big); assert.deepEqual(g.ask(put(M, 1, small)), { ok: true, rev: 2 }); assert.deepEqual(g.ask(put(key, 1, big)), { error: 'old' }); assert.equal(g.ask({ key, how: 'get', id }).data, small);
  assert.equal(Object.keys(g.set).filter(k => k.startsWith('d_')).length, 1, 'the old pieces are gone'); assert.deepEqual(g.ask({ key, how: 'months' }).months, [{ id, month, rev: 2, n: 1 }]); g.ask({ key, how: 'drop', id }); assert.deepEqual(Object.keys(g.set).filter(k => /^[bd]_/.test(k)), []); assert.deepEqual(g.ask(put(key, 2, small)), { error: 'gone' });
  for (const o of [{ id: '../x' }, { id: '' }, { month: 'x' }, { data: '<b>' }, { data: 5 }]) assert.ok(g.ask({ ...put(key, 0, small), id: 'other-1', ...o }).error); assert.equal(g.ask({ ...put(key, 0, 'g' + 'A'.repeat(300001)), id: 'other-1' }).error, 'big'); for (const how of ['constructor', '__proto__', 'toString', undefined]) assert.ok(g.ask({ key, how }).error);
});
