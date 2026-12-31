const test = require('node:test'), assert = require('node:assert/strict');
const { playable, winner, strength } = require('../src/game.js'), { pdf } = require('../src/pdf.js');
const rows = [['ن', 'قطر', 'وصف', 'رتبة', 'فراغ'], ['أ', '4,879', 'صغير', '1', ''], ['ب', '12,104', 'x', '2', ''], ['ج', '12,756', 'y', '3', '5'], ['د', '6,792', 'z', '4', '']];

test('only columns of numbers can be played', () => assert.deepEqual(playable(rows, 0).map(p => p.h), ['قطر', 'رتبة']));
test('the best number wins, large or small', () => { assert.equal(winner(rows[1], rows[2], 1), 'b'); assert.equal(winner(rows[1], rows[2], 3, true), 'a'); assert.equal(winner(rows[1], rows[1], 1), ''); assert.equal(winner(rows[1], rows[3], 4), 'b', 'an empty cell loses'); });
test('strength runs from the weakest card to the strongest', () => { assert.deepEqual([1, 2, 3, 4].map(i => +strength(rows, rows[i], 1).toFixed(2)), [0, .67, 1, .33]); assert.equal(strength(rows, rows[1], 3, true), 1); });
test('the print file points at the right places', async () => {
  const b = Buffer.from(await pdf([{ data: new Uint8Array([0xFF, 0xD8, 1, 2]), width: 2, height: 3 }, { data: new Uint8Array([0xFF, 0xD8, 9]), width: 4, height: 5 }]).arrayBuffer()), s = b.toString('latin1'), x = +/startxref\n(\d+)/.exec(s)[1]; assert.equal(s.slice(x, x + 4), 'xref');
  const at = [...s.slice(x).matchAll(/^(\d{10}) 00000 n $/gm)].map(m => +m[1]); assert.equal(at.length, 8); at.forEach((p, i) => assert.ok(s.startsWith(`${i + 1} 0 obj`, p))); assert.match(s, /\/Count 2/);
});
