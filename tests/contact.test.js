const test = require('node:test'), assert = require('node:assert/strict'), C = require('../src/contact.js');
test('numbers as people write them become one full number', () => {
  for (const [cell, n] of [['55501234', '96855501234'], ['+968 5550 1234', '96855501234'], ['00968-55501234', '96855501234'], ['96855501234', '96855501234'], ['٥٥٥٠١٢٣٤', '96855501234'], ['55501234.0', '96855501234'], ['55501234 / 55509876', '96855501234'], ['+1 202 555 0101', '12025550101']]) assert.deepEqual(C.phoneOf(cell), { n }, cell);
  assert.deepEqual(C.phoneOf('050 555 0123', '971'), { n: '971505550123' }); assert.deepEqual(C.phoneOf('96812345'), { n: '96896812345' }, 'a short number that begins like the country code');
});
test('a number in doubt is refused, not guessed', () => { for (const cell of ['5550123', '9.6855E+10', '968555012345', 'مجهول', '', '-', 'ext 12', '0505550123']) assert.ok(C.phoneOf(cell).why, cell); });
test('an e-mail address is one address and nothing more', () => { assert.deepEqual(C.mailOf(' a.b@example.com '), { n: 'a.b@example.com' }); for (const c of ['', 'a@b', 'a@example.com, b@example.com', 'a@example.com;b@example.com', 'A <a@example.com>', 'a@example.com\nBcc: b@example.com']) assert.ok(C.mailOf(c).why, c); });
test('the contact columns are found, and stay out of the pictures', () => {
  assert.deepEqual(C.contactCols(['الاسم', 'رقم الهاتف', 'البريد الإلكتروني']), { phone: 1, mail: 2 }); assert.deepEqual(C.contactCols(['Name', 'E-mail', 'WhatsApp']), { phone: 2, mail: 1 }); assert.deepEqual(C.contactCols(['الاسم', 'الدرجة']), { phone: -1, mail: -1 });
  assert.deepEqual(C.contactHeads(['الاسم', 'الهاتف', 'الدرجة'], 0), ['الهاتف']); assert.deepEqual(C.contactHeads(['الاسم', 'الهاتف'], 0), [], 'a phone list still shows something');
});
test('departments are found, by their heading or because the words repeat', () => {
  const rows = [['الاسم', 'القسم', 'الراتب'], ['أ', 'المهندسون', '5'], ['ب', 'المهندسون', '5'], ['ج', 'المبيعات', '7']]; const g = C.groupCols(rows, 0);
  assert.equal(g.length, 1); assert.deepEqual(g[0].values, [['المهندسون', 2], ['المبيعات', 1]]);
  const many = [['Name', 'Shift lead', 'Pay'], ...Array.from({ length: 9 }, (_, i) => ['n' + i, i % 2 ? 'Huda' : 'Majid', '5'])]; assert.equal(C.groupCols(many, 0)[0].h, 'Shift lead');
  assert.deepEqual(C.groupCols([['الاسم', 'الدرجة'], ['أ', '5'], ['ب', '5'], ['ج', '6'], ['د', '5'], ['ه', '5'], ['و', '6']], 0), [], 'marks are not groups');
});
test('the text holds one row, in the language of its reader', () => {
  const t = C.messageOf({ L: '', hello: C.HELLO.ar, title: 'رسوم ديسمبر', name: 'شقة 7', pairs: [['المطلوب', '25'], ['المدفوع', '']], end: 'شكرًا', star: true });
  assert.equal(t, 'السلام عليكم\n\n*رسوم ديسمبر*\nشقة 7\nالمطلوب: 25\nالمدفوع: —\n\nشكرًا'); assert.match(C.messageOf({ L: 'hi', hello: C.HELLO.ar, title: '', name: 'Suresh', pairs: [] }), /^नमस्ते/);
  assert.equal(new URL(C.waLink('96855501234', 'أ & ب #1\nس')).searchParams.get('text'), 'أ & ب #1\nس'); assert.match(C.mailLink('a@example.com', 'x & y', 'a\nb'), /^mailto:a@example\.com\?subject=x%20%26%20y&body=a%0D%0Ab$/);
});
