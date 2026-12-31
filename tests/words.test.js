const test = require('node:test'), assert = require('node:assert/strict');
const { WORDS, langOf, translate, addWord, resetWords } = require('../src/words.js');

test('every word has all five languages, in the right letters', () => {
  const letters = { ar: /[\u0600-\u06ff]/, en: /^[A-Za-z ]+$/, ur: /[\u0600-\u06ff]/, hi: /[\u0900-\u097f]/, bn: /[\u0980-\u09ff]/ };
  for (const [w, t] of Object.entries(WORDS)) for (const [l, re] of Object.entries(letters)) assert.match(t[l] || '', re, `${w} / ${l}`);
});
test('no two days are the same word', () => {
  const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  for (const l of ['en', 'ur', 'hi', 'bn']) assert.equal(new Set(days.map(d => WORDS[d][l])).size, 7, l);
});
test('a word that is not in the list stays, and is reported', () => {
  const missed = new Set(); assert.equal(translate('مطار صلالة', 'hi', missed), 'مطار صلالة'); assert.deepEqual([...missed], ['مطار صلالة']);
  assert.equal(translate('32', 'hi', missed), '32'); assert.equal(translate('Off', 'ar', missed), 'راحة'); assert.equal(missed.size, 1); assert.equal(translate('constructor', 'en', missed), 'constructor');
});
test('the language of each row', () => { assert.equal(langOf(['الاسم', 'اللغة'], ['Rahim', 'بنغالي']), 'bn'); assert.equal(langOf(['Name', 'Language'], ['Jo', '']), ''); assert.equal(langOf(['الاسم'], ['x']), ''); });
test('a person adds their own words, and can take them back', () => {
  const missed = new Set(); addWord('مطار صلالة', 'hi', 'सलालाह हवाई अड्डा'); assert.equal(translate('مطار صلالة', 'hi', missed), 'सलालाह हवाई अड्डा'); assert.equal(translate('مطار صلالة', 'bn', missed), 'مطار صلالة'); assert.deepEqual([...missed], ['مطار صلالة']);
  addWord('راحة', 'hi', 'अवकाश'); assert.equal(translate('راحة', 'hi'), 'अवकाश'); assert.equal(translate('راحة', 'bn'), 'ছুটি'); resetWords(); assert.equal(translate('راحة', 'hi'), 'छुट्टी'); assert.equal(translate('مطار صلالة', 'hi'), 'مطار صلالة');
});
