/*
 * The one-time setup of "send to all", as six small steps with a drawing of each. The film in help/ is made from the
 * same drawings by tools/make-film.mjs. They are sketches, not pictures of Google's pages, which change now and then.
 * إعداد الإرسال للجميع في ست خطوات، ومع كل خطوة رسم يبيّن أين تضغط.
 */
(function (root) {
  'use strict';
  const ink = '#17113b', soft = '#6f688c', line = '#dcd5f4', hot = '#c2500f', pale = '#fff1e6', page = '#ffffff', bar = '#f3f1fb';
  const box = (x, y, w, h, fill = page, stroke = line, r = 7) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  const say = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" font-weight="${o.bold ? 700 : 400}" fill="${o.fill || ink}" text-anchor="${o.mid ? 'middle' : 'start'}" direction="ltr" font-family="IBM Plex Sans Arabic, Tahoma, sans-serif">${t}</text>`;
  const button = (x, y, w, h, t, on) => box(x, y, w, h, on ? hot : page, on ? hot : line) + say(x + w / 2, y + h / 2 + 5, t, { mid: true, bold: on, fill: on ? '#fff' : ink });
  const win = (title, body) => box(6, 6, 388, 238, page, line, 11) + `<path d="M7 40V17a10 10 0 0 1 10-10h366a10 10 0 0 1 10 10v23z" fill="${bar}"/>` + say(20, 29, title, { size: 14, fill: soft }) + body;
  const lines = (x, y, n, w) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * 15}" width="${w - (i * 47 % 90)}" height="6" rx="3" fill="${i % 3 ? '#cbbff2' : '#a798e0'}"/>`).join('');
  /* Each: what to do, the drawing, and the points that are pressed, in their order. */
  const STEPS = [
    { say: 'افتح هذا الرابط من حاسوب. يفتح لك مشروعًا جديدًا في حسابك على Google.', film: 'من حاسوب، افتح script.new', draw: win('script.new', box(90, 82, 220, 96, bar) + say(200, 122, 'Untitled project', { mid: true, bold: true, size: 17 }) + say(200, 148, 'Apps Script', { mid: true, fill: soft })), at: [[200, 29]] },
    { say: 'امسح كل ما في الصفحة، وألصق الكود مكانه، ثم احفظه من زر القرص.', film: 'امسح ما فيها، وألصق الكود، واحفظه', draw: win('Code.gs', button(20, 50, 74, 32, 'Save', true) + button(104, 50, 66, 32, 'Run') + box(20, 94, 360, 138, '#fcfbff') + lines(34, 108, 8, 300)), at: [[200, 160], [57, 66]] },
    { say: 'اضغط Deploy، ثم New deployment.', film: 'اضغط Deploy، ثم New deployment', draw: win('Untitled project', button(286, 50, 94, 32, 'Deploy', true) + box(186, 90, 194, 104, page) + `<rect x="192" y="96" width="182" height="34" rx="6" fill="${pale}"/>` + say(204, 118, 'New deployment', { bold: true, fill: hot }) + say(204, 150, 'Manage deployments', { fill: soft }) + say(204, 180, 'Test deployments', { fill: soft })), at: [[333, 66], [262, 114]] },
    { say: 'من علامة الترس اختر Web app. ثم اجعل Execute as: Me، وWho has access: Anyone، واضغط Deploy. لا يستطيع أحد استعماله إلا من معه مفتاحك.', film: 'اختر Web app، ثم Me، ثم Anyone', draw: win('New deployment', box(20, 50, 112, 40, pale, hot) + say(76, 75, 'Web app', { mid: true, bold: true, fill: hot }) + say(152, 66, 'Execute as', { fill: soft, size: 14 }) + box(152, 73, 228, 34, pale, hot) + say(164, 95, 'Me', { bold: true, fill: hot }) + say(152, 130, 'Who has access', { fill: soft, size: 14 }) + box(152, 137, 228, 34, pale, hot) + say(164, 159, 'Anyone', { bold: true, fill: hot }) + button(286, 196, 94, 34, 'Deploy', true)), at: [[76, 70], [266, 90], [266, 154], [333, 213]] },
    { say: 'اضغط Authorize access، واختر حسابك. يقول Google إنه لم يراجع هذا البرنامج، لأنك أنت من وضعته الآن. اضغط Advanced، ثم Go to، ثم Allow. افعل هذا لهذا الكود وحده.', film: 'وافق: Advanced، ثم Go to، ثم Allow', draw: win('Authorize access', say(24, 74, 'Google hasn’t verified this app', { bold: true, size: 17 }) + lines(24, 88, 2, 330) + say(24, 146, 'Advanced', { bold: true, fill: hot, size: 16 }) + `<path d="M24 151h76" stroke="${hot}" stroke-width="2"/>` + say(24, 180, 'Go to Untitled project (unsafe)', { bold: true, fill: hot }) + `<path d="M24 185h212" stroke="${hot}" stroke-width="2"/>` + button(292, 196, 88, 34, 'Allow', true)), at: [[62, 141], [142, 175], [336, 213]] },
    { say: 'انسخ الرابط الذي تحت Web app، وينتهي بـ exec. ثم ألصقه هنا.', film: 'انسخ الرابط، وألصقه في Myline', draw: win('New deployment', say(24, 78, 'Web app', { bold: true, size: 17 }) + say(24, 104, 'URL', { fill: soft, size: 14 }) + box(24, 112, 352, 38, bar) + say(36, 136, 'https://script.google.com/…/exec', { size: 15 }) + button(24, 166, 92, 36, 'Copy', true)), at: [[70, 184]] }
  ];
  const picture = n => `<svg viewBox="0 0 400 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${STEPS[n].draw}</svg>`;
  const api = { SETUP: STEPS, setupPicture: picture };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
