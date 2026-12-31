const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
require('../src/table.js'); require('../src/words.js'); require('../src/lock.js'); require('../src/calendar.js'); const { sound, script, joinSound } = require('../src/speech.js'), { WORDS } = require('../src/words.js');
const LANGS = ['ar', 'en', 'ur', 'hi', 'bn'], at = {}; for (const l of LANGS) { const f = fs.readFileSync(path.join(__dirname, '../sound', l + '.js'), 'utf8'); new Function('TD', f)({ sound: (a, b, c) => { at[a] = b; sound(a, b, c); } }); }
const HEAD = ['الاسم', 'المكان', 'الأحد', 'الاثنين', 'الخميس', 'الساعات', 'الراتب'];

test('every language says every day, place and number of hours', () => {
  for (const l of LANGS) { for (const d of ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']) for (const s of ['morning', 'evening', 'night', 'day off']) assert.ok(at[l][`${d}|${s}`], `${l} ${d} ${s}`); for (let n = 1; n <= 60; n++) assert.ok(at[l]['hours|' + n], `${l} ${n}`); for (const p of ['المخزن', 'المطبخ', 'المحل', 'الموقع', 'الفرع']) assert.ok(at[l]['place|' + WORDS[p].en.toLowerCase()], l + p); }
});
test('the sentences follow the row, and what has no recording is reported', () => {
  assert.deepEqual(script('bn', HEAD, ['Rahim', 'المخزن', 'صباح', 'إجازة', 'راحة', '٣٢', '210'], [0], 'المناوبات هذا الأسبوع'), { keys: ['title', 'place|warehouse', 'sunday|morning', 'monday|day off', 'thursday|day off', 'hours|32'], silent: ['الراتب: 210'] });
  assert.deepEqual(script('ar', HEAD, ['x', 'مطار صلالة', 'صباح', '', '', '72.5', ''], [0]), { keys: ['sunday|morning'], silent: ['المكان: مطار صلالة', 'الساعات: 72.5'] });
});
test('the joined sound is a chain of whole MP3 frames', async () => {
  for (const l of LANGS) {
    const b = Buffer.from(await joinSound(l, ['title', 'sunday|morning', 'hours|32']).arrayBuffer()); let p = 0, n = 0;
    while (p < b.length) { assert.equal(b[p], 0xFF, `${l} at ${p}`); assert.equal(b[p + 1] & 0xFE, 0xF2, `${l} at ${p}`); assert.equal(b[p + 2] >> 4, 4); p += Math.floor(72 * 32000 / 22050) + (b[p + 2] >> 1 & 1); n++; } assert.equal(p, b.length); assert.ok(n * 576 / 22050 > 4, 'longer than four seconds');
  }
});
