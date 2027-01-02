// The English page is made from the Arabic one, so nothing may be left behind in Arabic, and nothing may change but words
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { texts, translate, page, english, AR } = require('../tools/english.js'), root = path.resolve(__dirname, '..');
const words = JSON.parse(fs.readFileSync(path.join(root, 'tools/english.json'), 'utf8'));

test('a text is found, whatever is around it', () => {
  const got = s => texts(s).map(t => t.raw);
  assert.deepEqual(got("a = 'واحد'; b = `اثنان ${x ? 'ثلاثة' : `أربعة ${y}`} خمسة`; // 'لا'\n/* 'لا' */ c = /'لا'/.test(d) ? 4 / 2 : \"ستة\";"), ['واحد', 'ثلاثة', 'أربعة {0}', 'اثنان {0} خمسة', 'ستة']);
});
test('words change, and values and patterns stay', () => {
  const w = { 'بقي {0} من {1}': '{1} in all, {0} left', 'نعم': "it's" };
  assert.equal(translate("f(`بقي ${a['نعم']} من ${b}`, /بقي/)", w), "f(`${b} in all, ${a['it\\'s']} left`, /بقي/)");
});
test('a text without English stops the build, and is named', () => {
  const missing = new Set(); translate("x = 'كلام جديد'", words.code, missing); page('<p title="عنوان جديد">كلام</p>', {}, missing); assert.deepEqual([...missing], ['كلام جديد', 'كلام', 'عنوان جديد']);
});
test('every text has its English, with the same values in it', () => {
  const out = english(); assert.ok(out['en/index.html'] && out['en/app.js']);
  const holes = s => (s.match(/\{\d+\}/g) || []).sort().join(); for (const [a, b] of Object.entries(words.code)) assert.equal(holes(a), holes(b), a);
  const html = out['en/index.html'].replace(/<!--[\s\S]*?-->/g, ''); assert.match(html, /lang="en" dir="ltr" data-top="\.\.\/"/);
  for (const line of html.split('\n')) if (AR.test(line)) assert.match(line, /اردو|عربي|سطري|باللغة/, line);   // the names of the languages and of the product
  for (const [f, code] of Object.entries(out)) if (f.endsWith('.js')) assert.doesNotThrow(() => new Function(code), f);
});
test('the English page counts as English does', () => {
  const m = { exports: {} }; new Function('module', 'globalThis', english()['en/src/table.js'])(m, {}); const c = n => m.exports.count(n, 'row', 'rows', 'rows', 'rows');
  assert.deepEqual([0, 1, 2, 11, 100].map(c), ['0 rows', '1 row', '2 rows', '11 rows', '100 rows']);
});
