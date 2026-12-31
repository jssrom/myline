// The page in a real browser of phone size. Every picture is read back with another program, through its QR code,
// and compared with the row it came from. Set CHROME to use a browser you already have, or BROWSER=webkit for the one of iPhone.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import * as pw from 'playwright';
const require = createRequire(import.meta.url), serve = require('../tools/serve.js'), { PNG } = require('pngjs'), jsQR = require('jsqr'), google = require('./google.js');
const kind = process.env.BROWSER || 'chromium';
let server, browser, page, base; const outside = [], errors = [];

before(async () => {
  server = await serve(0); base = `http://127.0.0.1:${server.address().port}/`;
  browser = await pw[kind].launch(kind === 'chromium' && process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {});
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true });
  await ctx.addInitScript(() => { window.TDShow = ['game', 'say', 'lock', 'code']; });   // these are not shown to people, and still tested
  page = await ctx.newPage(); page.setDefaultTimeout(+process.env.WAIT || 60000);
  page.on('request', r => { if (!/^(blob|data):/.test(r.url()) && !r.url().startsWith(base)) outside.push(r.url()); });
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(base); await ready();
});
after(async () => { await browser?.close(); server?.close(); });

const text = id => page.locator('#' + id).innerText();
const ready = () => page.waitForFunction(() => document.querySelector('#strip img[src]') || /توقفت/.test(document.getElementById('count').textContent));
/** Opens the group that a kind is in, then the kind itself. */
const GROUP = { 'سجل': 'مراجعة', 'صورة': 'صور', 'من دفع': 'إرسال', 'غياب': 'إرسال', 'ملخص': 'مراجعة', 'إرسال': 'إرسال', 'رئيس': 'إرسال', 'رسالة': 'إرسال', 'تقويم': 'إرسال', 'صوت': 'إرسال', 'لعبة': 'طباعة', 'تغيّر': 'مراجعة' };
async function go(p, t) { await p.locator('#tabs button', { hasText: GROUP[Object.keys(GROUP).find(k => t.includes(k))] }).click(); const b = p.locator('#ideas button', { hasText: t }); if (!await b.count() && await p.locator('#others').count()) await p.locator('#others').click(); if (await b.count()) await b.click(); }
const review = async p => { if (/^راجع/.test(await p.locator('#next').innerText())) { await p.locator('#next').click(); await p.locator('#review button', { hasText: 'رجوع' }).click(); } };
const words = p => p.evaluate(() => { document.getElementById('words').open = true; });
/** Presses "send to all", looks the review over, and presses its button. */
const sendAll = async (p, how) => { await p.locator('#all-' + how).click(); if (await p.evaluate(() => document.getElementById('review').open)) await p.locator('#go').click(); };
async function put(t) { await page.evaluate(() => document.getElementById('strip').replaceChildren()); await page.fill('#paste', t); await ready(); }
async function qr(on) { if (await page.locator('#qr').isChecked() !== on) { await page.evaluate(() => { document.getElementById('more').open = true; }); await page.locator('#qr').click(); await page.waitForTimeout(100); await ready(); } }
const read = png => { const p = PNG.sync.read(png), c = jsQR(new Uint8ClampedArray(p.data), p.width, p.height); return c && new TextDecoder().decode(new Uint8Array(c.binaryData)).split('\n').map(l => l.split('\t')); };
/** Presses the button, opens the zip, and gives [{ name, png }]. */
async function all() {
  const [d] = await Promise.all([page.waitForEvent('download'), page.locator('#all').click()]), b = fs.readFileSync(await d.path()), out = [];
  for (let p = b.readUInt32LE(b.length - 6), n = b.readUInt16LE(b.length - 12); n--;) { const l = b.readUInt16LE(p + 28), at = b.readUInt32LE(p + 42), s = at + 30 + b.readUInt16LE(at + 26); out.push({ name: b.toString('utf8', p + 46, p + 46 + l), png: b.subarray(s, s + b.readUInt32LE(p + 24)) }); p += 46 + l; }
  return out;
}
const people = n => [['الاسم', 'الحضور', 'الواجب', 'المجموع'], ...Array.from({ length: n }, (_, i) => ['طالب ' + (i + 1), String(i % 11), String(i * 7 % 31), String(i % 11 + i * 7 % 31)])];
const long = 'ملاحظة طويلة كتبها المعلم عن الطالب، وفيها أكثر من جملة. '.repeat(3).trim();
const TABLES = {
  'a class of 30': people(30),
  'empty cells': [['الاسم', 'أ', 'ب'], ['سالم', '', '5'], ['مريم', '7', '']],
  'one name three times': [['الاسم', 'د'], ['سالم', '50'], ['مريم', '60'], ['سالم', '70'], ['سالم', '80']],
  'a long note': [['الاسم', 'ملاحظة', 'د'], ['سالم', long, '50'], ['مريم', 'جيدة', '60']],
  'signs, dates, phones': [['الاسم', 'الرصيد', 'التاريخ', 'للتواصل'], ['سالم', '-15.250', '2026/12/27', '+968 5550 1234'], ['مريم', '(30)', '27-12-2026', '5550-9876']],
  'Arabic digits': [['الاسم', 'الدرجة'], ['سالم', '٣٤'], ['مريم', '٥٦']],
  'names Windows refuses': [['الاسم', 'ق'], ['أ/ب: ج?', '1'], ['أ*ب| ج', '2'], ['Ali', '3'], ['ali', '4']],
  'rows without a name': [['الاسم', 'ق'], ['', '1'], ['سالم', '2'], ['', '3']],
  'eleven days': [['الاسم', ...Array.from({ length: 11 }, (_, i) => 'يوم ' + (i + 1))], ['سالم', ...Array(11).fill('صباح')], ['مريم', ...Array(11).fill('مساء')]],
  'English': [['Name', 'City', 'Pay'], ['Huda', 'Salalah', '$1,200'], ['Majid', 'Muscat', '$950']],
};
for (const [name, rows] of Object.entries(TABLES)) test('one picture for each row: ' + name, async () => {
  await put(rows.map(r => r.join('\t')).join('\n')); await qr(true);
  const files = await all(); assert.equal(files.length, rows.length - 1); assert.equal(new Set(files.map(f => f.name.toLowerCase())).size, files.length, 'no two files have one name');
  files.forEach((f, i) => assert.deepEqual(read(f.png), [rows[0], rows[i + 1]], f.name));
});

test('a picture that does not match its row stops everything', async () => {
  // The drawing is broken on purpose: 51 is written as 15.
  const p = await page.context().newPage(), code = fs.readFileSync('src/draw.js', 'utf8'), bad = code.replace("wrap(g0, v || '—',", "wrap(g0, (v || '—').replace('51', '15'),"); assert.notEqual(bad, code);
  await p.route('**/src/draw.js', r => r.fulfill({ body: bad, contentType: 'text/javascript' })); await p.goto(base); await p.waitForFunction(() => /توقفت/.test(document.getElementById('count').textContent));
  assert.equal(await p.locator('#strip img').count(), 0); assert.equal(await p.locator('#all').isVisible(), false); await p.close();
});
test('the browser itself refuses to send anything', async () => {
  const p = await page.context().newPage(); await p.goto(base);
  assert.equal(await p.evaluate(() => fetch(location.href).then(() => 'sent', () => 'refused')), 'refused'); assert.equal(await p.evaluate(() => navigator.sendBeacon ? new Promise(ok => { addEventListener('securitypolicyviolation', () => ok('refused')); navigator.sendBeacon(location.href, 'x'); setTimeout(() => ok('sent'), 1500); }) : 'refused'), 'refused'); await p.close();
});
test('an Excel file opens as it looks, and its hidden column is in no picture', async () => {
  await qr(true); await page.setInputFiles('#file', 'tests/files/salaries.xlsx'); await page.waitForFunction(() => /كشف/.test(document.getElementById('title').value)); await ready();
  assert.equal(await page.locator('#sheets button').count(), 2); const files = await all(), first = read(files[0].png);
  assert.deepEqual(files.map(f => f.name), ['سالم.png', 'مريم.png', 'خالد.png']); assert.ok(!first[0].includes('ملاحظة سرية')); assert.equal(first[1][1], '1.800');
});
test('an old Arabic CSV file opens', async () => { await page.setInputFiles('#file', 'tests/files/windows-1256.csv'); await page.waitForFunction(() => /مريم/.test(document.getElementById('grid').textContent)); });
test('a column that is turned off leaves the picture and the code', async () => {
  await put('الاسم\tالدرجة\tملاحظة\nسالم\t5\t5550\nمريم\t6\t5551'); await qr(true); await page.locator('#cols label', { hasText: 'ملاحظة' }).click(); await page.waitForTimeout(200); await ready();
  assert.deepEqual(read((await all())[0].png), [['الاسم', 'الدرجة'], ['سالم', '5']]);
});
test('a wide table is not called readable, and becomes cards', async () => {
  await sample('مناوبات'); await go(page, 'صورة واحدة'); await page.waitForFunction(() => /بصعوبة|لن يُقرأ/.test(document.getElementById('msg').textContent));
  await page.locator('#msg button').click(); await page.waitForFunction(() => /بطاقات/.test(document.getElementById('count').textContent));
});
test('sending goes picture by picture and keeps count', async () => {
  const p = await page.context().newPage(); await p.addInitScript(() => { window.sent = []; navigator.canShare = () => true; navigator.share = async d => { window.sent.push(d.files[0].name); }; });
  await p.addInitScript(() => localStorage.removeItem('myline-goal')); await p.goto(base); await p.waitForSelector('#strip img[src]'); await p.locator('#strip figcaption button').first().click(); await p.waitForFunction(() => /1 من 6/.test(document.getElementById('note').textContent));
  await p.waitForTimeout(1200); const where = await p.evaluate(() => [...document.querySelectorAll('#strip figure')].map(f => Math.round(innerWidth - f.getBoundingClientRect().right))); assert.ok(Math.abs(where[1] - 16) < 6, 'the next picture comes to the front: ' + where);
  assert.deepEqual(await p.evaluate(() => window.sent), ['سالم.png']); await p.close();
});
const sample = async t => { if (await page.locator('#examples').isVisible()) await page.locator('#examples').click(); await page.locator('#samples button', { hasText: t }).click(); }, idea = t => go(page, t), says = re => page.waitForFunction(x => new RegExp(x).test(document.getElementById('count').textContent), re);
/** Opens a link as its reader does, in a page of its own. */
async function visit(link) { const p = await page.context().newPage(); p.on('pageerror', e => errors.push(String(e))); p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('request', r => { if (!/^(blob|data):/.test(r.url()) && !r.url().startsWith(base)) outside.push(r.url()); if (/#/.test(r.url())) errors.push('the part after # was sent: ' + r.url()); }); await p.goto(link); return p; }

test('one message for the group: the link opens one row with a code, and nothing without it', async () => {
  await sample('درجات'); await idea('رسالة واحدة'); await says('مقفلة'); await page.waitForSelector('#send a'); const link = await page.locator('#send a').getAttribute('href');
  const files = await all(); assert.equal(files.length, 6); assert.equal(files[1].name, 'مريم.png');
  const codes = await page.evaluate(async () => (await TD.lock(TD.parse('ا\tب\nسالم\t1\nمريم\t2').rows, 0, document.getElementById('secret').value, '')).codes), p = await visit(link);
  await p.fill('#code', 'AAAAA-BBBBB'); await p.locator('button.main').click(); await p.waitForSelector('#opened .warn'); assert.equal(await p.locator('#opened img').count(), 0);
  await p.fill('#code', codes[1].code); await p.locator('#keep').check(); await p.locator('button.main').click(); await p.waitForSelector('#opened img'); assert.match(await p.locator('#opened img').getAttribute('alt'), /^مريم، الحضور من 10: 10، .*المجموع من 100: 93$/); await p.close();
  const again = await visit(link); await again.waitForSelector('#opened img'); assert.match(await again.locator('#opened img').getAttribute('alt'), /^مريم/, 'the phone remembers the code when asked to'); await again.evaluate(() => localStorage.clear()); await again.close();
});
test('a broken link says so', async () => { const p = await visit(base + 'open.html#m.2.zz.zz'); assert.match(await p.locator('h1').innerText(), /ناقص/); await p.close(); });
test('a calendar for each person', async () => {
  await sample('مناوبات'); await idea('تقويم'); await says('تقاويم'); await page.fill('#start', '2027-01-03'); await page.locator('#start').dispatchEvent('change'); await page.waitForTimeout(400); await ready();
  const files = await all(); assert.equal(files.length, 10); const ics = files.find(f => f.name === 'Rahim.ics').png.toString('utf8'); assert.equal(ics.match(/BEGIN:VEVENT/g).length, 4); assert.match(ics, /DTSTART:20270103T070000\r\nDTEND:20270103T150000\r\nSUMMARY:সকাল · গুদাম/);
});
test('the calendar link shows the shifts and gives the file', async () => {
  const q = await page.context().newPage(); await q.addInitScript(() => { window.sent = []; navigator.canShare = () => true; navigator.share = async d => { window.sent.push(d.text); }; }); await q.goto(base); await q.locator('#samples button', { hasText: 'مناوبات' }).click(); await go(q, 'تقويم'); await q.waitForFunction(() => /تقاويم/.test(document.getElementById('count').textContent)); await q.waitForSelector('#strip img[src]'); await q.locator('#strip .do button', { hasText: 'أرسل' }).first().click(); await q.waitForFunction(() => window.sent.length);
  const link = (await q.evaluate(() => window.sent[0])).split('\n').pop(); await q.close(); const p = await visit(link); assert.equal(await p.locator('h1').innerText(), 'Rahim'); assert.equal(await p.locator('.days li').count(), 4); assert.equal(await p.locator('html').getAttribute('lang'), 'bn');
  const [d] = await Promise.all([p.waitForEvent('download'), p.locator('#add').click()]); assert.equal(fs.readFileSync(await d.path(), 'utf8').match(/BEGIN:VEVENT/g).length, 4); await p.close();
});
test('a voice for each person, in their own language', async () => {
  await sample('مناوبات'); await idea('صوت'); await says('صوتية'); await page.waitForSelector('#strip audio'); const long = await page.evaluate(() => new Promise(r => { const a = document.querySelector('#strip audio'); a.onerror = () => r(0); if (a.duration) r(a.duration); a.onloadedmetadata = () => r(a.duration); })); assert.ok(long > 8 || !long && process.env.BROWSER === 'webkit', 'seconds: ' + long);   // WebKit on Linux may have nothing that plays MP3
  const files = await all(); assert.deepEqual(files.map(f => f.name), ['Rahim.mp3', 'Suresh.mp3', 'Imran.mp3', 'هدى.mp3', 'Joseph.mp3']); assert.equal(new Set(files.map(f => f.png.length)).size, 5);
  await sample('درجات'); await page.waitForFunction(() => /لجداول المناوبات/.test(document.getElementById('msg').textContent));
});
test('a card game, to print and to play', async () => {
  await sample('كواكب'); await says('للعب'); const [d] = await Promise.all([page.waitForEvent('download'), page.locator('#all').click()]), b = fs.readFileSync(await d.path()); assert.equal(b.subarray(0, 5).toString(), '%PDF-'); assert.match(b.toString('latin1'), /\/Count 2/);
  await page.locator('#play').click(); for (let i = 0; i < 6 && await page.locator('#table .who, #table .pairs, #table .main').count(); i++) { const pick = page.locator('#table .who button').first(); if (await pick.count()) await pick.click(); else await page.locator('#table .main').click(); const n = (await page.locator('#table .score').innerText()).match(/\d+/g); if (n && n.length > 1) assert.equal(n.reduce((a, x) => a + +x, 0), 8, 'no card is lost'); }
});
test('words of your own are used and kept', async () => {
  await put('الاسم\tاللغة\tالمكان\nRahim\tبنغالي\tمطار صلالة\nهدى\tعربي\tمطار صلالة'); await go(page, 'صورة لكل شخص'); await page.waitForSelector('#mine .ask input'); assert.equal(await page.locator('#mine .ask').count(), 1);
  await page.locator('#mine .ask input').fill('সালালাহ বিমানবন্দর'); await page.locator('#mine .ask input').blur(); await page.waitForFunction(() => !document.querySelector('#mine .ask') && document.querySelector('#mine .who')); await page.reload(); await ready(); assert.equal(await page.evaluate(() => TD.translate('مطار صلالة', 'bn')), 'সালালাহ বিমানবন্দর'); await page.evaluate(() => localStorage.clear()); await page.reload(); await ready();
});
test('a logo goes on every card, and comes off', async () => {
  await sample('درجات'); await ready(); const before = (await all())[0].png; await page.setInputFiles('#logo', 'docs/preview.png'); await page.waitForFunction(() => !document.getElementById('noLogo').hidden); await page.waitForTimeout(300); await ready(); const withLogo = (await all())[0].png; assert.notDeepEqual(withLogo, before);
  await page.reload(); await page.waitForFunction(() => !document.getElementById('noLogo').hidden); await page.evaluate(() => { document.getElementById('more').open = true; }); await page.locator('#noLogo').click(); await page.waitForTimeout(300); await ready(); assert.deepEqual((await all())[0].png, before);
});
/* ---------- sending ---------- */
const FLATS = 'الشقة\tالقسم\tالهاتف\tالإيميل\tالمطلوب\nشقة 1\tأ\t5550 1111\tone@example.com\t25\nشقة 2\tب\t+96855502222\ttwo@example.com\t10\nشقة 3\tأ\t5550\t\t7\nشقة 4\tب\t55504444\tfour@example.com\t8';
const LINK = 'https://script.google.com/macros/s/AKfycbx_1234567890-abcdefgh/exec', KEY = 'K'.repeat(24);
/** A page whose Google is the stand-in of tests/google.js, with the same redirect as the real one. */
async function mailer(options = {}, before_ = () => {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), g = google(KEY, options), seen = [], answers = []; let down = 0;
  await ctx.route(/^https:\/\/script\.google(usercontent)?\.com\//, async r => {
    const q = r.request(); seen.push([q.method(), q.url(), q.frame().url()]);
    if (g.down && down++ >= g.down.after && down <= g.down.after + g.down.times) { if (g.down.sentAnyway) g.ask(q.postData()); return r.abort(); }
    const a = JSON.stringify(g.ask(q.postData())); answers.push(a); return r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: a });
  });
  const p = await ctx.newPage(); p.setDefaultTimeout(60000); p.on('pageerror', e => errors.push(String(e))); await p.addInitScript(l => localStorage.setItem('myline-sender', l), LINK + '#' + KEY); await before_(p);
  await p.goto(base); await p.waitForSelector('#strip img[src]'); await p.fill('#paste', FLATS); await go(p, 'إرسال لكل شخص'); await p.waitForFunction(() => /رسائل/.test(document.getElementById('count').textContent)); await p.waitForSelector('#strip a.go');
  return { p, g, seen, ctx, note: re => p.waitForFunction(x => new RegExp(x).test(document.getElementById('allnote').textContent), re), told: () => p.locator('#allnote').innerText() };
}
test('a message for each person: the right number, their own row, and no phone in the picture', async () => {
  await put(FLATS); assert.deepEqual(await page.locator('#cols input').evaluateAll(a => a.map(x => [x.parentElement.textContent, x.checked])), [['القسم', true], ['الهاتف', false], ['الإيميل', false], ['المطلوب', true]]);
  await idea('إرسال لكل شخص'); await says('4 رسائل'); assert.match(await text('msg'), /شقة 3: رقم ناقص، شقة 3: بلا إيميل/);
  const a = await page.locator('#strip a.go').evaluateAll(x => x.map(l => l.href)); assert.equal(a.length, 6); const u = new URL(a[0]); assert.equal(u.origin + u.pathname, 'https://wa.me/96855501111'); assert.equal(u.searchParams.get('text'), 'السلام عليكم\n\n*المناوبات هذا الأسبوع*\nشقة 1\nالقسم: أ\nالمطلوب: 25'.replace('*المناوبات هذا الأسبوع*\n', (await page.inputValue('#title')) ? `*${await page.inputValue('#title')}*\n` : ''));
  for (const l of a) { const t = decodeURIComponent(l); assert.ok(['شقة 1', 'شقة 2', 'شقة 3', 'شقة 4'].filter(n => t.includes(n)).length === 1, 'one person in each message'); }
});
test('the big button goes from one person to the next, and remembers its place', async () => {
  const p = await page.context().newPage(); await p.context().route('https://wa.me/**', r => r.fulfill({ body: 'chat' })); await p.goto(base); await p.waitForSelector('#strip img[src]'); await p.fill('#paste', FLATS); await go(p, 'إرسال لكل شخص'); await p.waitForFunction(() => /راجع 3 رسائل/.test(document.getElementById('next').textContent)); await p.locator('#next').click(); assert.match(await p.locator('#review').innerText(), /3 رسائل ستخرج[\s\S]*لن تصل إلى: شقة 3[\s\S]*هكذا تصل إلى شقة 1/);
  const [chat] = await Promise.all([p.context().waitForEvent('page'), p.locator('#go').click()]); await chat.waitForURL(/wa\.me/); assert.match(chat.url(), /^https:\/\/wa\.me\/96855501111/); await chat.close(); await p.waitForFunction(() => /شقة 2 \(2 من 3\)/.test(document.getElementById('next').textContent));
  await p.reload(); await p.waitForFunction(() => /شقة 2 \(2 من 3\)/.test(document.getElementById('next').textContent)); assert.match(await p.locator('#grid').textContent(), /شقة 4/);
  await words(p); await p.locator('#end').fill('الاجتماع غدًا'); await p.waitForFunction(() => /راجع 3/.test(document.getElementById('next').textContent)); await review(p); await p.waitForFunction(() => /راجع|شقة 1/.test(document.getElementById('next').textContent)); await p.locator('#next').click(); assert.match(decodeURIComponent(await p.locator('#go').getAttribute('href')), /الاجتماع غدًا$/); await p.close();
});
test('a department: the pictures and the messages are for its people only', async () => {
  await sample('أقسام'); await says('7 رسائل'); await page.locator('#group button', { hasText: 'المهندسون' }).click(); await says('3 رسائل'); assert.deepEqual(await page.locator('#strip figcaption>span:first-child').allInnerTexts(), ['سالم', 'هدى', 'خالد']);
  await go(page, 'صورة لكل شخص'); await says('3 أسطر'); await ready(); assert.equal((await all()).length, 3); await go(page, 'صورة واحدة'); await page.waitForFunction(() => document.querySelectorAll('#strip figure').length === 1); await qr(true); await page.waitForTimeout(300);
  await idea('إرسال لكل شخص'); await page.locator('#group button', { hasText: 'المحاسبة' }).click(); await says('5 رسائل'); await page.locator('#everybody').click(); await says('7 رسائل');
  await page.locator('#dry').click(); await page.waitForFunction(() => /ولم يُرسل شيء/.test(document.getElementById('allnote').textContent)); assert.equal(await page.locator('#sent .ok').count(), 7);
});
test('one press sends to everybody: each gets their own row and picture, once', async () => {
  const m = await mailer(); assert.equal(m.seen.length, 0, 'nothing is asked before the press'); assert.equal(await m.p.locator('iframe').count(), 0);
  await sendAll(m.p, 'mail'); await m.note('3 من 3 أُرسلت'); assert.deepEqual(m.g.mails.map(x => x.to), ['one@example.com', 'two@example.com', 'four@example.com']); assert.ok(m.seen.every(([w, u, f]) => w === 'POST' && u === LINK && f.endsWith('/post.html')), 'only the small frame sends');
  m.g.mails.forEach((x, i) => { const n = ['شقة 1', 'شقة 2', 'شقة 4'][i]; assert.ok(x.body.includes(n) && !/شقة [1-4][\s\S]*شقة [1-4]/.test(x.body) && !/5550|example/.test(x.body)); const png = PNG.sync.read(x.inlineImages.card.data); assert.equal(png.width, 1080); });
  assert.equal(await m.p.locator('#sent .ok').count(), 3); await sendAll(m.p, 'mail'); await m.p.waitForTimeout(6500); await m.note('3 من 3 أُرسلت'); assert.equal(m.g.mails.length, 3, 'a second press sends nothing twice');
  assert.equal(await m.p.evaluate(() => fetch('https://script.google.com/x').then(() => 'sent', () => 'refused')), 'refused', 'the page with the table still cannot send'); await m.ctx.close();
});
test('one press for one department only', async () => { const m = await mailer(); await m.p.locator('#group button', { hasText: /^ب/ }).click(); await m.p.waitForFunction(() => /2 من|رسالتان/.test(document.getElementById('count').textContent)); await sendAll(m.p, 'mail'); await m.note('2 من 2 أُرسلت'); assert.deepEqual(m.g.mails.map(x => x.to), ['two@example.com', 'four@example.com']); await m.ctx.close(); });
test('five seconds to stop, and too few mails left sends none', async () => {
  const m = await mailer(); await sendAll(m.p, 'mail'); await m.note('يبدأ الإرسال بعد'); await m.p.locator('#stop').click(); await m.note('0 من 3 أُرسلت'); assert.equal(m.g.mails.length, 0); await m.ctx.close();
  const q = await mailer({ quota: 2 }); await sendAll(q.p, 'mail'); await q.note('لم أرسل شيئًا'); assert.equal(q.g.mails.length, 0); await q.ctx.close();
});
test('the internet drops after a message has gone: the next press does not send it again', async () => {
  const m = await mailer(); m.g.down = { after: 2, times: 1, sentAnyway: true }; await sendAll(m.p, 'mail'); await m.note('توقفت'); assert.equal(m.g.mails.length, 2); await sendAll(m.p, 'mail'); await m.note('3 من 3 أُرسلت'); assert.deepEqual(m.g.mails.map(x => x.to), ['one@example.com', 'two@example.com', 'four@example.com']); await m.ctx.close();
});
test('one bad address does not stop the others', async () => { const m = await mailer({ fail: to => /two/.test(to) ? 'Invalid email: two' : '' }); await sendAll(m.p, 'mail'); await m.note('2 من 3 أُرسلت'); assert.match(await m.p.locator('#sent .no').innerText(), /شقة 2/); assert.equal(m.g.mails.length, 2); await m.ctx.close(); });
test('WhatsApp for everybody, and a first try on yourself', async () => {
  const m = await mailer({ set: { WA_TOKEN: 'good', WA_PHONE_ID: '123', WA_TEMPLATE: 'copy' } }); await m.p.locator('#me').fill('55509999'); await m.p.locator('#tome').click(); await m.note('أُرسلت'); assert.deepEqual(m.g.whats.map(x => [x.to, x.name]), [['96855509999', 'شقة 1']]);
  await sendAll(m.p, 'wa'); await m.note('3 من 3 أُرسلت'); assert.deepEqual(m.g.whats.slice(1).map(x => [x.to, x.name]), [['96855501111', 'شقة 1'], ['96855502222', 'شقة 2'], ['96855504444', 'شقة 4']]); await m.ctx.close();
  const n = await mailer(); await sendAll(n.p, 'wa'); await n.note('لم تعدّه بعد'); await n.ctx.close();
});
test('setting it up: the code carries the key, and a wrong link is refused', async () => {
  const m = await mailer({}, p => p.addInitScript(() => { localStorage.removeItem('myline-sender'); localStorage.setItem('myline-key', 'K'.repeat(24)); })); assert.equal(await m.p.locator('#all-mail').count(), 0); await m.p.locator('#setup > summary').click(); await m.p.locator('#step-next').click(); await m.p.evaluate(() => { navigator.clipboard.writeText = async t => { window.copied = t; }; }); await m.p.locator('#code').click(); assert.match(await m.p.evaluate(() => window.copied), /const KEY = 'K{24}', VERSION = 2;/);
  for (let i = 0; i < 4; i++) await m.p.locator('#step-next').click(); assert.match(await m.p.locator('#steps h4').innerText(), /6 من 6/); assert.equal(await m.p.locator('#steps svg').count(), 1);
  await m.p.locator('#sender').fill('https://evil.example/macros/s/AKfycbx_1234567890-abcdefgh/exec'); await m.p.locator('#sender').blur(); await m.p.waitForFunction(() => /ليس رابط/.test(document.getElementById('linked').textContent)); assert.equal(m.seen.length, 0); await m.p.locator('#sender').fill(LINK); await m.p.locator('#sender').blur(); await m.note('جاهز. بقي لك اليوم 100'); assert.equal(await m.p.locator('#all-mail').count(), 1); await m.ctx.close();
});
/* ---------- who it concerns, and what they are told ---------- */
/** A page that remembers every text it draws, so that a test can read the pictures that carry no code. */
async function reader(table, prepare = () => {}) {
  const p = await page.context().newPage(); p.setDefaultTimeout(60000); p.on('pageerror', e => errors.push(String(e)));
  await p.addInitScript(() => { const f = CanvasRenderingContext2D.prototype.fillText; window.drawn = []; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { window.drawn.push(t); return f.call(this, t, ...a); }; });
  await p.goto(base); await p.waitForSelector('#strip img[src]'); await prepare(p); if (table) await p.fill('#paste', table);
  const says_ = re => p.waitForFunction(x => new RegExp(x).test(document.getElementById('count').textContent), re), settle = () => p.waitForTimeout(500), openAll = () => p.evaluate(() => document.querySelectorAll('#extra details').forEach(d => { d.open = true; }));
  return { p, says: says_, openAll, settle, idea: async t => { await go(p, t); await settle(); }, names: () => p.locator('#strip figcaption>span:first-child').allInnerTexts(), only: async t => { await p.locator('#which button', { hasText: t }).click(); await settle(); }, msg: () => p.locator('#msg').innerText(), drawn: async f => { await settle(); await settle(); await p.evaluate(() => { window.drawn = []; }); await f(); await settle(); return p.evaluate(() => window.drawn); },
    condition: async (h, op, v) => { await p.locator('#more-if').click(); await p.locator('#if-h').selectOption(h); await p.locator('#if-op').selectOption(op); if (v !== undefined) await p.locator('#if-v').fill(v); await p.locator('#if-ok').click(); await settle(); } };
}
const DUES = 'الشقة\tالمبنى\tالهاتف\tالمطلوب\tالمدفوع\tالمتبقي\nشقة 1\tأ\t55501111\t25\t25\t0\nشقة 2\tب\t55502222\t25\t10\t15\nشقة 3\tأ\t55503333\t25\t0\t25\nشقة 4\tب\t55504444\t25\tقريبًا\tلاحقًا';
test('only who still has to pay, and the one that cannot be read is named', async () => {
  const r = await reader(DUES); await r.idea('إرسال لكل شخص'); await r.only('مبلغ'); assert.deepEqual(await r.names(), ['شقة 2', 'شقة 3']); assert.match(await r.msg(), /لم أفهم «المتبقي» عند: شقة 4/); const a = await r.p.locator('#strip a.go').evaluateAll(x => x.map(l => decodeURIComponent(l.href))); assert.match(a[0], /96855502222[\s\S]*شقة 2/); assert.match(a[1], /96855503333[\s\S]*شقة 3/);
  await r.p.locator('#group button', { hasText: /^أ/ }).click(); await r.settle(); assert.deepEqual(await r.names(), ['شقة 3']); await r.only('مبلغ'); await r.settle(); assert.deepEqual(await r.names(), ['شقة 1', 'شقة 3']); await r.condition('المدفوع', '>', '1000'); assert.match(await r.p.locator('#count').innerText(), /توقفت/); assert.equal(await r.p.locator('#next').isVisible(), false); await r.p.close();
});
test('the language stays with its person when only some are chosen', async () => {
  const r = await reader('الاسم\tاللغة\tالمكان\tالأحد\nRahim\tبنغالي\tالمخزن\tصباح\nSuresh\tهندي\tالمطبخ\tمساء\nهدى\tعربي\tالمحل\tراحة\nImran\tأردو\tالمحل\tصباح'); const d = await r.drawn(() => r.condition('المكان', '=', 'المطبخ')); assert.deepEqual(await r.names(), ['Suresh']); assert.ok(d.includes('रविवार') && !d.includes('রবিবার'), 'Hindi, not Bengali'); await r.p.close();
});
test('what each person had before, never for a name that two people have', async () => {
  const r = await reader('الاسم\tالدرجة\tالواجب\nسالم\t73\t5\nمريم\t80\t7\nنور\t50\t9\nنور\t60\t9\nجديد\t44\t1'); await r.openAll(); const d = await r.drawn(() => r.p.fill('#pasteOld', 'الاسم\tالدرجة\tالواجب\nمريم\t88\t7.0\nسالم\t60\t5\nنور\t99\t1\nراحل\t1\t1'));
  assert.ok(d.includes('73 ▲ كان 60') && d.includes('80 ▼ كان 88')); assert.ok(!d.some(t => /99|كان 7/.test(t))); assert.match(await r.msg(), /اسم مكرر، فلم أقارنه بالجدول السابق: نور/); assert.match(await r.msg(), /وليسوا هنا: راحل/);
  await r.only('تغيّر'); assert.deepEqual(await r.names(), ['سالم', 'مريم', 'نور', 'نور (2)', 'جديد']); await r.p.fill('#paste', 'الاسم\tالدرجة\nسالم\t73\nمريم\t81'); await r.settle(); await r.openAll(); await r.p.locator('#usePast').click(); await r.settle(); await r.only('تغيّر'); assert.deepEqual(await r.names(), ['مريم']); await r.idea('إرسال لكل شخص'); assert.match(await r.p.locator('#strip .text p').first().textContent(), /الدرجة: 81 ▲ كان 80/); await r.p.close();
});
test('words for some are on their picture and in their message, and on nobody else’s', async () => {
  const r = await reader('الاسم\tالقسم\tالهاتف\tالمجموع\nسالم\tالمهندسون\t55501111\t95\nهدى\tالمبيعات\t55502222\t40\nنور\tالمهندسون\t55503333\t70'); await r.idea('إرسال لكل شخص'); await r.openAll(); await r.p.locator('#notes button', { hasText: 'حسب الدرجة' }).click(); await r.settle(); await r.p.locator('#notes button', { hasText: 'كلام لكل قسم' }).click(); await r.settle();
  assert.equal(await r.p.locator('#notes .rule').count(), 4); await r.p.locator('#notes .rule .t').nth(2).fill('اجتماع المهندسين الأحد'); await r.settle(); await r.p.locator('#notes .rule .t').nth(3).fill('عرض المبيعات الاثنين'); await r.settle(); const t = await r.p.locator('#strip .text p').allTextContents();
  assert.ok(/أحسنت/.test(t[0]) && /المهندسين/.test(t[0]) && !/زيارة|المبيعات/.test(t[0])); assert.ok(/زيارة المدرسة/.test(t[1]) && /عرض المبيعات/.test(t[1]) && !/أحسنت|المهندسين/.test(t[1])); assert.ok(/المهندسين/.test(t[2]) && !/أحسنت|زيارة/.test(t[2]));
  await go(r.p, 'صورة لكل شخص'); await r.settle(); const d = await r.drawn(() => r.condition('الاسم', '=', 'هدى')); assert.ok(d.includes('نرجو زيارة المدرسة') && d.includes('عرض المبيعات الاثنين') && !d.includes('أحسنت')); await r.p.close();
});
test('mistakes in the shifts are told before sending', async () => { await sample('مناوبات'); const t = await page.locator('#roster').textContent(); assert.match(t, /Joseph: مساء الأحد، ثم صباح الاثنين، والراحة 8 ساعات/); assert.match(t, /لا أحد في المخزن يوم الخميس/); await sample('درجات'); assert.equal(await page.locator('#roster').isVisible(), false); });
test('the sums are right and hold no name', async () => {
  const r = await reader('', p => p.locator('#samples button', { hasText: 'رسوم' }).click()); const d = await r.drawn(() => r.idea('ملخص')); for (const x of ['125', '80', '45', '73', '7', '2 من 5']) assert.ok(d.includes(x), x); assert.ok(!d.some(t => /شقة|@|202/.test(t)));
  await r.p.fill('#spent', 'تنظيف كثير'); await r.settle(); await r.settle(); assert.match(await r.msg(), /لم أفهم هذا في المصروف/); assert.equal(await r.p.locator('#strip img').count(), 0); await r.p.fill('#paste', DUES); await r.settle(); assert.match(await r.msg(), /لم أفهم «قريبًا»/); assert.equal(await r.p.locator('#strip img').count(), 0); await r.p.close();
});
test('a head of department gets that department and nothing of another', async () => {
  const r = await reader('', p => p.locator('#samples button', { hasText: 'أقسام' }).click()); await r.idea('رئيس قسم'); await r.says('3 جداول'); const a = await r.p.locator('#strip a[href^="https://wa.me"]').evaluateAll(x => x.map(l => decodeURIComponent(l.href))); assert.deepEqual(a.map(l => /me\/(\d+)/.exec(l)[1]), ['12025550111', '12025550114', '12025550116']);
  assert.ok(/سالم[\s\S]*هدى[\s\S]*خالد/.test(a[0]) && !/مريم|يوسف|ليان|نور/.test(a[0])); assert.ok(/مريم[\s\S]*يوسف/.test(a[1]) && !/سالم|هدى|خالد|ليان|نور/.test(a[1])); assert.ok(a.every(l => !/example|202 555/.test(l)));
  const d = await r.drawn(() => r.p.locator('#group button', { hasText: 'المحاسبة' }).click()); assert.ok(d.includes('ليان') && d.includes('نور') && !d.some(t => /سالم|مريم|هدى|خالد|يوسف/.test(t))); await r.p.locator('#extra .head select').last().selectOption(''); await r.settle(); assert.match(await r.msg(), /لا أعرف إلى من أرسل جدول: المحاسبة/); await r.p.close();
});
test('three groups, and each opens on what was used in it last', async () => {
  await sample('درجات'); await go(page, 'صورة واحدة'); await page.locator('#tabs button', { hasText: 'مراجعة' }).click(); await page.waitForTimeout(300); await page.locator('#tabs button', { hasText: 'صور' }).click(); await page.waitForTimeout(300); assert.equal(await page.locator('#ideas [aria-pressed=true]').innerText(), 'صورة واحدة'); await go(page, 'صورة لكل شخص'); await says('صور جاهزة');
  const r = await reader('', p => p.locator('#samples button', { hasText: 'نادٍ' }).click()); await r.says('6 رسائل'); await r.only('خلال أسبوع'); assert.deepEqual(await r.names(), ['سالم', 'مريم']); await r.p.close(); await sample('درجات');
});
/* ---------- ease of use ---------- */
test('a warning leads to its cell, and mending it mends the message', async () => {
  const r = await reader(FLATS); await r.idea('إرسال لكل شخص'); assert.equal(await r.p.locator('#sheetbox').evaluate(d => d.open), false); await r.p.locator('#msg .fix', { hasText: 'رقم ناقص' }).click(); assert.equal(await r.p.evaluate(() => document.activeElement.textContent), '5550'); await r.p.keyboard.type('55503333'); await r.settle(); await r.settle();
  assert.ok(!/رقم ناقص/.test(await r.msg())); assert.ok((await r.p.locator('#strip a.go').evaluateAll(a => a.map(x => x.href))).some(h => h.includes('96855503333'))); const big = 'الاسم\tد\n' + Array.from({ length: 300 }, (_, i) => `ط${i + 1}\t${i === 279 ? '' : i}`).join('\n'); await r.p.fill('#paste', big); await r.settle(); await r.p.locator('#checks .fix').click(); assert.equal(await r.p.evaluate(() => document.activeElement.dataset.c), '280-1', 'also far down a long table'); await r.p.close();
});
test('undo goes back one change at a time, and typing in a cell is one change', async () => {
  const r = await reader('الاسم\tد\tهـ\nسالم\t5\t6\nمريم\t7\t8'), cell = c => r.p.locator(`#grid [data-c="${c}"]`); await r.settle(); await r.p.locator('#sheetbox summary').click(); await cell('1-1').fill('9'); await r.settle(); await cell('1-1').fill('95'); await r.settle(); await cell('2-1').fill('11'); await r.settle(); await r.p.locator('#undo').click(); await r.settle(); assert.deepEqual([await cell('1-1').textContent(), await cell('2-1').textContent()], ['95', '7']);
  await r.p.locator('#undo').click(); await r.settle(); assert.equal(await cell('1-1').textContent(), '5'); await r.p.locator('#undo').click(); await r.settle(); assert.match(await r.p.locator('#grid').textContent(), /الحضور من 10/, 'and then the example is back'); await r.p.close();
});
test('how you like it is kept for next month, and nothing about anybody', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), open = async () => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e))); await p.goto(base); await p.waitForSelector('#strip img[src]'); return p; }; let p = await open(); await p.locator('#samples button', { hasText: 'رسوم' }).click(); await p.fill('#paste', FLATS + '\nزائر سري\tأ\t55509999\tsecret@example.com\t3'); await p.waitForTimeout(600); await words(p); await p.fill('#hello', 'أهلًا'); await p.locator('#big').click(); await p.waitForTimeout(700);
  const kept = await p.evaluate(() => JSON.stringify({ ...localStorage })); assert.ok(kept.includes('أهلًا') && !/سري|secret|5550|شقة/.test(kept)); await p.close(); p = await open(); assert.equal(await p.locator('#samples [aria-pressed=true]').innerText(), 'رسوم واشتراكات'); assert.equal(await p.locator('#hello').inputValue(), 'أهلًا'); assert.ok(await p.evaluate(() => document.documentElement.classList.contains('big') && document.documentElement.scrollWidth <= innerWidth));
  await p.evaluate(() => { document.getElementById('more').open = true; }); await p.locator('#forget').click(); await p.close(); p = await open(); assert.equal(await p.locator('#hello').count(), 0); assert.equal(await p.evaluate(() => localStorage.getItem('myline-goal')), null); await ctx.close();
});
test('only what suits the table is shown, and the rest is one press away', async () => { await sample('درجات'); await page.locator('#tabs button', { hasText: 'إرسال' }).click(); const t = () => page.locator('#ideas').innerText(); assert.ok(!/تقويم|صوت|رئيس/.test(await t())); await page.locator('#others').click(); assert.match(await t(), /تقويم[\s\S]*صوت/); await sample('مناوبات'); assert.match(await t(), /تقويم/); });
test('a template that is still empty says so, and a filled one opens', async () => {
  await sample('رسوم'); await page.locator('#template summary').click(); assert.equal(await page.locator('#kinds button').count(), 8); const [d] = await Promise.all([page.waitForEvent('download'), page.locator('#kinds button', { hasText: 'رسوم الصيانة' }).click()]), f = 'tests/files/_template.xlsx'; fs.copyFileSync(await d.path(), f); try { await page.setInputFiles('#file', f); await page.waitForFunction(() => /فارغة/.test(document.getElementById('checks').textContent)); } finally { fs.unlinkSync(f); }
  const b = await page.evaluate(async () => { const r = TD.TEMPLATES['العمارات']['رسوم الصيانة'], u = new Uint8Array(await TD.workbook([{ name: 'جدولي', rows: r }, { name: 'مثال', rows: [r[0], r[1]] }]).arrayBuffer()); return [...u]; }); await page.setInputFiles('#file', { name: 'a.xlsx', mimeType: 'application/octet-stream', buffer: Buffer.from(b) }); await page.waitForFunction(() => /^3 أسطر/.test(document.getElementById('size').textContent)); assert.equal(await page.locator('#sheets').isVisible(), false, 'the example is not offered as a table'); assert.match(await page.locator('#grid').textContent(), /\+1 202 555 0141/);
});
test('the paste button takes what was copied', async () => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); await p.addInitScript(() => { navigator.clipboard.readText = async () => window.copied; }); await p.goto(base); await p.waitForSelector('#strip img[src]'); await p.evaluate(() => { window.copied = 'كلام'; }); await p.locator('#get').click(); assert.match(await p.locator('#checks').innerText(), /لم أجد جدولًا/); await p.evaluate(() => { window.copied = 'الاسم\tد\nسالم\t5'; }); await p.locator('#get').click(); await p.waitForFunction(() => /سالم/.test(document.getElementById('grid').textContent)); await ctx.close(); });
test('the main button is always on the screen', async () => { await sample('رسوم'); await page.evaluate(() => scrollTo(0, 0)); const b = await page.locator('#next').boundingBox(); assert.ok(b.y > 0 && b.y + b.height <= 844); assert.match(await text('next'), /راجع/); });
/* ---------- the month ---------- */
const HOUSE = 'رسوم الصيانة، ديسمبر\t\t\t\t\nالشقة\tالهاتف\tالمطلوب\tالمدفوع\tالمتبقي\nشقة 1\t55501111\t25\t25\t0\nشقة 2\t55502222\t25\t10\t15\nشقة 3\t55503333\t25\t0\t25\nالمجموع\t\t75\t35\t40';
const cells = p => p.evaluate(() => [...document.querySelectorAll('#grid tr')].slice(1).map(r => [...r.children].slice(1).map(c => c.textContent)));
test('from a table of your own to the first chat in three presses, and the sum is not a person', async () => {
  const r = await reader(); await r.p.context().route('https://wa.me/**', x => x.fulfill({ body: 'chat' })); await r.p.fill('#paste', HOUSE); await r.says('3 رسائل'); assert.match(await r.p.locator('#checks').innerText(), /تركت سطر «المجموع»/); assert.equal(await r.p.inputValue('#title'), 'رسوم الصيانة، ديسمبر');
  await r.p.locator('#next').click(); assert.match(await r.p.locator('#review').innerText(), /والصورة ترسلها بعده/); const [chat] = await Promise.all([r.p.context().waitForEvent('page'), r.p.locator('#go').click()]); await chat.waitForURL(/wa\.me\/96855501111/); await chat.close(); await r.p.close();
});
test('one press for who paid: the sum, the receipt, and nobody else’s row', async () => {
  const r = await reader(HOUSE); await r.idea('من دفع'); await r.says('دفع 1 من 3، وبقي 40'); const d = await r.drawn(() => r.p.locator('#payers li', { hasText: 'شقة 2' }).locator('.got').click()); await r.says('دفع 2 من 3، وبقي 25'); assert.ok(['شقة 2', 'إيصال دفع', '15', '0', 'رسوم الصيانة، ديسمبر'].every(t => d.includes(t)) && !d.some(t => /شقة [13]|5550/.test(t)));
  assert.deepEqual((await cells(r.p)).map(x => x.slice(2)), [['25', '25', '0'], ['25', '25', '0'], ['25', '0', '25']]); const a = decodeURIComponent(await r.p.locator('#payers li', { hasText: 'شقة 2' }).locator('a.go').getAttribute('href')); assert.match(a, /96855502222[\s\S]*إيصال دفع[\s\S]*شقة 2[\s\S]*-001[\s\S]*دفع: 15[\s\S]*المتبقي: 0/);
  await r.p.locator('#payers li', { hasText: 'شقة 3' }).locator('button', { hasText: 'مبلغ آخر' }).click(); await r.p.locator('.amount').fill('٥٫٥'); await r.p.locator('#payers button', { hasText: 'سجّل' }).click(); await r.says('وبقي 19.5'); await r.p.locator('#undo').click(); await r.says('وبقي 25'); await r.p.locator('#undo').click(); await r.says('وبقي 40'); assert.equal(await r.p.locator('#strip figure').count(), 0, 'undo takes the receipt back too'); await r.p.close();
});
test('a table with only what is due gets its two columns, and a cell that cannot be read is told', async () => {
  const r = await reader('الشقة\tالهاتف\tالمطلوب\nشقة 1\t55501111\t25.500\nشقة 2\t55502222\tلاحقًا'); await r.idea('من دفع'); await r.p.locator('#add-paid').click(); await r.says('دفع 0 من 2، وبقي 25.5'); await r.p.locator('.got').click(); await r.says('دفع 1 من 2'); assert.deepEqual((await cells(r.p))[0].slice(2), ['25.500', '25.500', '0.000']); assert.match(await r.p.locator('#payers .w').innerText(), /لم أفهم «لاحقًا»/); await r.p.close();
});
test('nothing is kept before you ask; then the month is there next time, and the next one starts from it', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true }), open = async () => { const p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e))); await p.goto(base); await p.waitForSelector('#strip img[src]'); return p; }, wait = p => p.waitForTimeout(700); let p = await open(); await p.fill('#paste', HOUSE); await wait(p); assert.equal(await p.evaluate(() => localStorage.getItem('myline-months')), null);
  await p.locator('#keep-month').click(); await go(p, 'من دفع'); await wait(p); await p.locator('.got').first().click(); await wait(p); await p.close(); p = await open(); await wait(p); assert.match(await p.locator('#months').textContent(), /ديسمبر 2026/); assert.deepEqual((await cells(p)).map(x => x[4]), ['0', '0', '25']); assert.equal(await p.locator('#samples').isVisible(), false);
  await p.locator('#new-month').click(); await wait(p); assert.match(await p.locator('#book').innerText(), /بدأ يناير 2027[\s\S]*على واحد منهم/); assert.equal(await p.inputValue('#title'), 'رسوم الصيانة، يناير'); assert.deepEqual((await cells(p)).map(x => x.slice(2)), [['25', '0', '0', '25'], ['25', '0', '0', '25'], ['25', '25', '0', '50']]); assert.match(await p.locator('#next').innerText(), /راجع 3/);
  await p.locator('#months').selectOption({ label: 'ديسمبر 2026 · رسوم الصيانة، ديسمبر' }); await wait(p); assert.equal((await cells(p))[2][4], '25'); await p.locator('#new-month').click(); await wait(p); assert.equal(await p.locator('#months option').count(), 2, 'January is opened, not made twice');
  await p.evaluate(() => { document.getElementById('copy').open = true; localStorage.setItem('myline-sender', 'SECRET-LINK'); localStorage.setItem('myline-key', 'SECRET-KEY'); }); const [f] = await Promise.all([p.waitForEvent('download'), p.locator('#hand').click()]), file = await f.path(), t = fs.readFileSync(file, 'utf8'); assert.ok(!/SECRET/.test(t), 'no key goes to the next manager');
  const other = await browser.newContext({ viewport: { width: 390, height: 844 } }), q = await other.newPage(); await q.goto(base); await q.waitForSelector('#strip img[src]'); await q.setInputFiles('#file', { name: 'h.json', mimeType: 'application/json', buffer: Buffer.from(t) }); await wait(q); assert.equal(await q.locator('#months option').count(), 2); assert.equal(await q.inputValue('#title'), 'رسوم الصيانة، يناير'); assert.match(await q.locator('#book').innerText(), /فتحت الملف: شهران/); await other.close();
  await p.locator('#drop-month').click(); await p.locator('#drop-month').click(); await wait(p); assert.equal(await p.inputValue('#title'), 'رسوم الصيانة، ديسمبر'); await p.locator('#drop-month').click(); await p.locator('#drop-month').click(); await wait(p); assert.equal(await p.evaluate(() => localStorage.getItem('myline-months')), null); assert.ok(!(await p.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).includes('55501111')); await ctx.close();
});
test('how to pay is told only to who owes, and the reply comes back to you', async () => {
  const r = await reader(HOUSE); await r.p.evaluate(() => { document.getElementById('words').open = true; }); await r.p.fill('#payway', 'حوّل إلى 90000000'); await r.p.fill('#mine', '99998888'); await r.settle(); await r.settle(); const a = await r.p.locator('#strip .text p').allTextContents(); assert.equal(a.length, 3); assert.ok(!/طريقة الدفع/.test(a[0]) && !/دفعت/.test(decodeURIComponent(a[0]))); for (const t of a.slice(1)) assert.match(decodeURIComponent(t), /طريقة الدفع: حوّل إلى 90000000[\s\S]*wa\.me\/96899998888\?text=وصلتني: شقة [23]\n[\s\S]*text=دفعت: شقة [23]$/); await r.p.close();
});
test('after the last chat: one sentence, and a date for the next time', async () => {
  const r = await reader(HOUSE); await r.p.context().route('https://wa.me/**', x => x.fulfill({ body: 'chat' })); await review(r.p); for (let i = 0; i < 3; i++) { if (/^راجع/.test(await r.p.locator('#next').innerText())) await r.p.locator('#next').click(); const b = await r.p.evaluate(() => document.getElementById('review').open) ? '#go' : '#next'; const [c] = await Promise.all([r.p.context().waitForEvent('page'), r.p.locator(b).click()]); await c.close(); await r.p.waitForTimeout(200); }
  assert.match(await r.p.locator('#after').innerText(), /فتحت 3 محادثات في أقل من دقيقة\. دفع كاملًا 1 من 3، وبقي 40 على اثنين منهم\./); await r.p.locator('#remind-me').click(); await r.p.fill('#r-date', '2027-01-01'); const [f] = await Promise.all([r.p.waitForEvent('download'), r.p.locator('#r-add').click()]), t = fs.readFileSync(await f.path(), 'utf8').replace(/\r\n /g, ''); assert.match(t, /DTSTART:20270101T090000[\s\S]*أرسل رسوم الصيانة[\s\S]*يناير من Myline[\s\S]*RRULE:FREQ=MONTHLY/); assert.ok(!/شقة|5550/.test(t)); assert.match(decodeURIComponent(await r.p.locator('#remind a').getAttribute('href')), /dates=20270101T090000\/20270101T091500&recur=RRULE:FREQ=MONTHLY/); await r.p.close();
});
test('who is away today: only their families are written to', async () => {
  await page.evaluate(() => sessionStorage.clear()); await sample('غياب'); await says('اضغط على من غاب'); assert.equal(await page.locator('#next').isVisible(), false); await page.locator('#absent button', { hasText: 'مريم' }).click(); await page.locator('#absent button', { hasText: 'نور' }).click(); await says('غائبان من 6'); await page.waitForTimeout(500); const a = await page.locator('#strip a.go').evaluateAll(x => x.map(l => decodeURIComponent(l.href))); assert.equal(a.length, 2); assert.match(a[0], /12025550132[\s\S]*بغياب مريم اليوم/); assert.match(a[1], /12025550134[\s\S]*بغياب نور اليوم/); assert.ok(!/نور/.test(a[0].replace('معهد النور', ''))); await sample('درجات');
});
test('a phone column by another name, and departments written once', async () => {
  const r = await reader('الاسم\tالقسم\tللتواصل\nسالم\tالمهندسون\t55501111\nهدى\t\t55502222\nخالد\t\t55503333\nمريم\tالمبيعات\t55504444'); await r.p.locator('#fill').click(); await r.settle(); assert.deepEqual((await cells(r.p)).map(x => x[1]), ['المهندسون', 'المهندسون', 'المهندسون', 'المبيعات']); await r.idea('إرسال لكل شخص'); await r.p.locator('#extra button', { hasText: '«للتواصل» هو عمود الهاتف' }).click(); await r.settle(); assert.equal(await r.p.locator('#strip a.go').count(), 4); await r.p.close();
});
test('the game, the voice and the locked message are not shown, and no contact button leads nowhere', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); await p.goto(base); await p.waitForSelector('#strip img[src]'); assert.ok(!/كواكب/.test(await p.locator('#samples').innerText())); assert.deepEqual(await p.locator('#tabs button').allInnerTexts(), ['صور', 'إرسال', 'مراجعة']); for (const t of ['صور', 'إرسال', 'مراجعة']) { await p.locator('#tabs button', { hasText: t }).click(); await p.waitForTimeout(200); if (await p.locator('#others').count()) await p.locator('#others').click(); assert.ok(!/صوت|لعبة|للمجموعة|عضوية|شهادة/.test(await p.locator('#ideas').innerText())); } assert.equal(await p.locator('#contact').isVisible(), false); assert.match(await p.locator('#private').innerText(), /لا يغادر جهازك/); await ctx.close();
});
test('the code is for the picture of the whole table, and gives all of it back', async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true }), p = await ctx.newPage(); p.on('pageerror', e => errors.push(String(e))); await p.goto(base); await p.waitForSelector('#strip img[src]'); await p.evaluate(() => { document.getElementById('more').open = true; }); assert.equal(await p.locator('#qr').isVisible(), false); const rows = [['الصنف', 'السعر'], ['تمر خلاص', '1.800'], ['قهوة', '3.500']];
  await p.fill('#paste', rows.map(r => r.join('\t')).join('\n')); await go(p, 'صورة واحدة'); await p.waitForTimeout(400); await p.locator('#qr').check(); await p.waitForTimeout(700); const take = async () => { const [d] = await Promise.all([p.waitForEvent('download'), p.locator('#strip figcaption button').first().click()]); return read(fs.readFileSync(await d.path())); }; assert.deepEqual(await take(), rows);
  await go(p, 'صورة لكل شخص'); await p.waitForTimeout(700); assert.equal(await p.locator('#qr').isVisible(), false); assert.equal(await take(), null, 'none on the picture of one'); await ctx.close();
});
test('the name of the organisation is on the pictures, the receipt and the message', async () => {
  const r = await reader(HOUSE); await r.p.evaluate(() => { document.getElementById('more').open = true; }); const d = await r.drawn(() => r.p.fill('#org', 'إدارة عمارة النور')); assert.ok(d.includes('إدارة عمارة النور')); assert.match(await r.p.locator('#strip .text p').first().textContent(), /المتبقي: 0\n\nإدارة عمارة النور/); await go(r.p, 'من دفع'); await r.settle(); const e = await r.drawn(() => r.p.locator('.got').first().click()); assert.ok(e.includes('إدارة عمارة النور') && e.includes('إيصال دفع')); await go(r.p, 'صورة واحدة'); assert.ok((await r.drawn(() => r.p.fill('#title', 'رسوم'))).includes('إدارة عمارة النور')); await r.p.evaluate(() => localStorage.removeItem('myline-org')); await r.p.close();
});
test('the record says to whom, what and when, and is kept only with the month', async () => {
  const r = await reader(HOUSE); await r.p.context().route('https://wa.me/**', x => x.fulfill({ body: 'chat' })); await r.p.locator('#next').click(); const [c] = await Promise.all([r.p.context().waitForEvent('page'), r.p.locator('#go').click()]); await c.close(); await r.settle(); await go(r.p, 'سجل الإرسال'); await r.says('رسالة واحدة في السجل'); assert.match(await r.p.locator('#record').innerText(), /شقة 1[\s\S]*فُتحت محادثته/); assert.match(await r.msg(), /لم يُرسل إليهم شيء: شقة 2، شقة 3[\s\S]*احفظ الشهر/); assert.equal(await r.p.locator('#undo').isVisible(), true);
  await r.p.locator('#record summary').click(); assert.match(await r.p.locator('#record li p').first().innerText(), /المطلوب: 25/); await r.p.fill('#find', 'شقة 9'); assert.match(await r.p.locator('#record').innerText(), /لا شيء/); assert.ok(!(await r.p.evaluate(() => JSON.stringify({ ...localStorage }))).includes('55501111')); const [f] = await Promise.all([r.p.waitForEvent('download'), r.p.locator('#get-record').click()]); const bytes = [...fs.readFileSync(await f.path())], rows = await r.p.evaluate(async b => (await TD.readExcel(new Uint8Array(b).buffer))[0].table?.rows || TD.clean((await TD.readExcel(new Uint8Array(b).buffer))[0].rows).rows, bytes); assert.deepEqual(rows[1].slice(1, 6), ['شقة 1', 'رسالة', 'واتساب', '+96855501111', 'فُتحت محادثته']); await r.p.close();
});
/** Two people of one organisation, each on a device of their own, and the stand-in for its Google account. */
test('two people, one month: what each does reaches the other, and one payment is never two', async () => {
  const g = google(KEY), device = async sender => { const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await ctx.route(/^https:\/\/script\.google(usercontent)?\.com\//, r => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify(g.ask(r.request().postData())) })); const p = await ctx.newPage(); p.setDefaultTimeout(30000); p.on('pageerror', e => errors.push(String(e))); if (sender) await p.addInitScript(l => localStorage.getItem('myline-sender') || localStorage.setItem('myline-sender', l), sender); return { ctx, p, sync: async () => { await p.evaluate(() => { document.getElementById('team').open = true; document.getElementById('sync-now').click(); }); await p.waitForTimeout(900); }, paid: async () => (await cells(p)).map(x => x[3]) }; };
  const a = await device(LINK + '#' + KEY); await a.p.goto(base); await a.p.waitForSelector('#strip img[src]'); await a.p.fill('#paste', HOUSE); await a.p.waitForTimeout(700); assert.equal(Object.keys(g.set).length, 0); await a.p.locator('#keep-month').click(); await a.p.locator('#team summary').click(); await a.p.waitForTimeout(400); assert.equal(Object.keys(g.set).length, 0, 'keeping is not sharing'); await a.p.locator('#share').click(); await a.p.waitForFunction(() => /محفوظ عند الفريق/.test(document.getElementById('synced')?.textContent)); assert.match(await a.p.locator('#private').innerText(), /حساب Google لجهتك/);
  await a.p.evaluate(() => { document.getElementById('team').open = true; }); await a.p.fill('#new-name', 'سعيد'); await a.p.locator('#invite').click(); await a.p.waitForSelector('#copy-invite'); await a.p.evaluate(() => { navigator.clipboard.writeText = async t => { window.copied = t; }; }); await a.p.locator('#copy-invite').click(); const link = (await a.p.evaluate(() => window.copied)).split('\n').pop(); assert.ok(link.startsWith(base + '#t.')); assert.match(await a.p.locator('#team').innerText(), /سعيد/);
  const b = await device(''); await b.p.goto(link); await b.p.locator('#join').click(); await b.p.waitForFunction(() => /أنت الآن في الفريق/.test(document.getElementById('book').textContent)); assert.equal(await b.p.evaluate(() => location.hash), ''); assert.deepEqual(await b.paid(), ['25', '10', '0']); assert.equal(await b.p.locator('#drop-month').count(), 0);
  await go(a.p, 'من دفع'); await go(b.p, 'من دفع'); await a.p.locator('#payers li', { hasText: 'شقة 2' }).locator('.got').click(); await b.p.locator('#payers li', { hasText: 'شقة 3' }).locator('.got').click(); await a.p.waitForTimeout(2600); await b.sync(); await a.sync(); assert.deepEqual(await a.paid(), ['25', '25', '25']); assert.deepEqual(await b.paid(), ['25', '25', '25']); const no = await a.p.evaluate(() => JSON.parse(localStorage.getItem('myline-months'))[0].st.log.map(x => x.no)); assert.equal(new Set(no).size, 2, 'no two receipts have one number: ' + no);
  await a.p.locator('#new-month').click(); await a.p.waitForTimeout(2600); await b.sync(); assert.equal(await b.p.locator('#months option').count(), 2); await b.p.locator('#months').selectOption({ index: 0 }); await b.p.waitForTimeout(500); await go(a.p, 'من دفع'); await go(b.p, 'من دفع'); const both = d => d.p.locator('#payers li', { hasText: 'شقة 1' }).locator('.got').click(); await both(a); await both(b); await a.p.waitForTimeout(3200); await b.sync(); await a.sync(); assert.deepEqual(await a.paid(), ['25', '0', '0']); assert.deepEqual(await b.paid(), ['25', '0', '0']); const logs = await Promise.all([a, b].map(d => d.p.evaluate(() => JSON.parse(localStorage.getItem('myline-months')).at(-1).st.log.length))); assert.deepEqual(logs, [1, 1]); assert.match(await a.p.locator('#book').innerText() + await b.p.locator('#book').innerText(), /غيّر زميلك قبلك: شقة 1/);
  await a.p.evaluate(() => { document.getElementById('team').open = true; }); await a.p.locator('.member button').click(); await a.p.locator('.member button').click(); await a.p.waitForFunction(() => /خرج سعيد/.test(document.getElementById('team').textContent)); await b.sync(); assert.match(await b.p.locator('#synced').innerText(), /المفتاح لا يطابق/); await a.ctx.close(); await b.ctx.close();
});
test('its own name, and its logo opens', async () => { assert.match(await page.locator('h1 img').getAttribute('alt'), /Myline/); assert.ok(await page.evaluate(() => document.querySelector('h1 img').naturalWidth > 0)); });
test('the page fits a small phone', async () => { await page.setViewportSize({ width: 360, height: 700 }); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360); });
test('nothing was asked of any other site, and nothing failed', () => { assert.deepEqual(outside, []); assert.deepEqual(errors, []); });
