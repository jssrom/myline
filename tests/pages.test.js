// The pages that only speak: they are all there in both languages, every link leads somewhere, and no page holds a script
const test = require('node:test'), assert = require('node:assert'), path = require('path'), fs = require('fs');
const { pages, files, TASKS, FILES, SEARCH } = require('../tools/pages.js'), { readExcel } = require('../src/excel.js'), { contactCols } = require('../src/contact.js'), root = path.resolve(__dirname, '..'), P = pages();

test('each page is there in Arabic and in English, with nothing that runs', () => {
  for (const f of ['about', 'templates', 'privacy', 'terms', ...Object.keys(TASKS)]) for (const d of ['', 'en/']) { const h = P[`${d}${f}.html`]; assert.ok(h, d + f); assert.ok(!/<script|onclick|undefined|\[object/.test(h), d + f); assert.match(h, /default-src 'none'/); assert.equal(/noindex/.test(h), !SEARCH); }
  for (const [f, h] of Object.entries(P)) if (f.startsWith('en/')) { const t = h.replace(/<a class="lang".*?<\/a>/, '').replace(/alt="[^"]*"/g, ''); assert.ok(!/[\u0600-\u06ff]/.test(t), `${f}: ${(/.{20}[\u0600-\u06ff]+.{20}/.exec(t) || [])[0]}`); }
});
test('every link leads somewhere', async () => {
  const F = await files(), made = new Set([...Object.keys(P), ...Object.keys(F), 'en/index.html']);
  for (const [f, h] of Object.entries(P)) for (const [, to] of h.matchAll(/(?:src|href)="([^"#:]+)"/g)) { const at = path.posix.join(path.posix.dirname(f), to.split('?')[0]), file = at === '.' ? 'index.html' : at.endsWith('/') ? at + 'index.html' : at; assert.ok(made.has(file) || fs.existsSync(path.join(root, file)), `${f} → ${to}`); }
});
test('each template opens, has one row of headings to fill, and only invented numbers', async () => {
  const F = await files(); assert.equal(Object.keys(F).length, 2 * Object.keys(FILES).length);
  for (const [f, data] of Object.entries(F)) {
    const sheets = (await readExcel(data.buffer.slice(data.byteOffset, data.byteOffset + data.length))); assert.equal(sheets.length, 3, f); assert.equal(sheets[0].rows.length, 1, f); const [head, ...rows] = sheets[1].rows, { phone } = contactCols(head); assert.ok(phone >= 0, f); assert.ok(rows.length > 1, f);
    for (const r of rows) assert.match(r[phone], /^\+1 202 555 01\d\d$/, f);
  }
});
