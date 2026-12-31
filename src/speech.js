/*
 * Says a row of a shift table aloud: joins recorded sentences into one MP3. Nothing is sent anywhere, and nothing is guessed.
 * يجمع جملًا مسجّلة في مقطع واحد. ما ليس عنده تسجيل لا ينطقه، ويخبرك به.
 */
(function (root) {
  'use strict';
  const { wordKey, dayOf, DAYS, un64 } = root.TD && root.TD.un64 ? root.TD : { ...require('./calendar.js'), ...require('./lock.js') };
  const SOUND = {};
  /** The files in sound/ call this one. */
  function sound(lang, at, data) { SOUND[lang] = { at, bytes: un64(data) }; }
  const waiting = {};
  function loadSound(lang) {
    if (SOUND[lang]) return Promise.resolve();
    return waiting[lang] = waiting[lang] || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'sound/' + lang + '.js'; s.onload = () => ok(); s.onerror = () => { delete waiting[lang]; no(Error('لم أستطع فتح ملف الصوت.')); }; document.head.append(s); });
  }

  /** Which sentences to play for this row, and what stays silent. */
  function script(lang, head, row, skip = [], title = '') {
    const has = SOUND[lang].at, keys = [], silent = [];
    if (wordKey(title) === 'shifts this week') keys.push('title');
    head.forEach((h, j) => {
      if (skip.includes(j) || !row[j]) return;
      let v = wordKey(row[j]), k = ''; const n = row[j].replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632);
      if (dayOf(h) >= 0) { k = DAYS[dayOf(h)] + '|' + v; if (v === 'leave' && !has[k]) k = DAYS[dayOf(h)] + '|day off'; }
      else if (/^(place|site|branch)$/.test(wordKey(h))) k = 'place|' + v; else if (wordKey(h) === 'hours') k = 'hours|' + n;
      if (has[k]) keys.push(k); else silent.push(h + ': ' + row[j]);
    });
    return { keys, silent };
  }
  // One silent frame of the same kind as the recordings (MPEG-2 layer III, 22,050 Hz, 32 kb/s, one channel): 26 thousandths of a second.
  const QUIET = new Uint8Array(104); QUIET.set([0xFF, 0xF3, 0x40, 0xC0]);
  function join(lang, keys, pause = 13) {
    const { at, bytes } = SOUND[lang], parts = [];
    keys.forEach(k => { const [from, long] = at[k]; parts.push(bytes.subarray(from, from + long)); for (let i = 0; i < pause; i++) parts.push(QUIET); });
    return new Blob(parts, { type: 'audio/mpeg' });
  }

  const api = { sound, loadSound, script, joinSound: join };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
