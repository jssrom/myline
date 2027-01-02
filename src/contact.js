/*
 * Who gets the message: the phone and e-mail columns, a number WhatsApp accepts, and the text for one person.
 * الهاتف والإيميل، ونص رسالة كل شخص. الرقم الذي نشك فيه لا نرسل إليه.
 */
(function (root) {
  'use strict';
  const PHONE = /(هاتف|جوال|موبايل|تلفون|نقال|محمول|واتس\s?[اآ]?ب)|phone|mobile|whats\s?app|^tel\b|^gsm$/i, MAIL = /(بريد|[إا]يميل)|e-?mail/i;
  /** The columns that say where to send. -1 when there is none. */
  function contactCols(head) { return { phone: head.findIndex(h => PHONE.test(h) && !MAIL.test(h)), mail: head.findIndex(h => MAIL.test(h)) }; }
  /** Contact columns stay out of the pictures, unless the table has nothing else to show. */
  function contactHeads(head, col) { const c = contactCols(head), mine = [c.phone, c.mail].filter(j => j >= 0 && j !== col); return mine.length < head.length - 1 ? mine.map(j => head[j]) : []; }

  const LENGTH = { 968: 11, 971: 12, 966: 12, 965: 11, 973: 11, 974: 11, 91: 12, 92: 12, 880: 13 };   // whole mobile number, with the country code
  const digits = s => s.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776);
  /** One cell to { n } with the full number, or { why } when it is better not to guess. */
  function phoneOf(cell, country = '968') {
    const all = digits(String(cell || '')).trim(); if (!all) return { why: 'بلا رقم' };
    if (/\d[.,]\d+e\+?\d+/i.test(all)) return { why: 'رقم اختصره Excel' };
    let s = all.split(/[\/;,،|]|\s(?:أو|او|or)\s/)[0].replace(/\.0+$/, ''); const plus = /^\W*\+/.test(s); if (/[a-z\u0621-\u064a]/i.test(s)) return { why: 'ليس رقمًا' };
    s = s.replace(/\D/g, ''); if (!s) return { why: 'بلا رقم' };
    let n = plus ? s : s.startsWith('00') ? s.slice(2) : s.startsWith(country) && s.length >= country.length + 7 ? s : s.startsWith('0') ? country + s.replace(/^0+/, '') : s.length <= 10 ? country + s : s;
    const c = Object.keys(LENGTH).filter(k => n.startsWith(k)).sort((a, b) => b.length - a.length)[0], want = c && LENGTH[c];
    if (want ? n.length !== want : n.length < 9 || n.length > 15) return { why: n.length < (want || 9) ? 'رقم ناقص' : 'رقم زائد' };
    return { n };
  }
  function mailOf(cell) { const s = String(cell || '').trim(); return !s ? { why: 'بلا إيميل' } : /^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[^\s@<>"(),;:.]{2,}$/.test(s) ? { n: s } : { why: 'إيميل غير صحيح' }; }

  const GROUP = /^(ال)?(قسم|إدارة|ادارة|دائرة|فريق|مجموعة|فئة|تخصص|وظيفة|مسمى الوظيفي|مهنة|فرع|موقع|مكان|صف|شعبة|مبنى|طابق)$|^(department|dept\.?|team|group|section|role|job|job title|branch|site|place|class|building|floor)$/i;
  /**
   * The columns that split people into groups: a department, a team, a branch. A column with such a heading, or one
   * whose words repeat. Gives [{ j, h, values: [[word, how many]] }], the best one first.
   */
  function groupCols(rows, col, skip = () => false) {
    const R = rows.slice(1), c = contactCols(rows[0]);
    return rows[0].map((h, j) => {
      if (j === col || j === c.phone || j === c.mail || skip(h)) return null;
      const m = new Map(); R.forEach(r => r[j] && m.set(r[j], (m.get(r[j]) || 0) + 1)); const known = GROUP.test(h.trim());
      if (m.size < 2 || m.size > 40 || [...m.keys()].every(v => /^[\d\s.,:٠-٩%/-]+$/.test(v)) && !known || !known && (R.length < 6 || m.size > R.length / 3)) return null;
      return { j, h, known, values: [...m].sort((a, b) => b[1] - a[1]) };
    }).filter(Boolean).sort((a, b) => b.known - a.known || a.j - b.j);
  }

  const HELLO = { ar: 'السلام عليكم', en: 'Hello', ur: 'السلام علیکم', hi: 'नमस्ते', bn: 'হ্যালো' };
  /** The text for one person. `pairs` are [heading, value]; `star` makes the title bold in WhatsApp. */
  function messageOf({ L, hello, title, name, pairs, end, star }) {
    const first = hello === HELLO.ar || hello === HELLO.en ? HELLO[L] || hello : hello, bold = t => star && !/[*\n]/.test(t) ? `*${t}*` : t;
    return [first, [title && bold(title), name, ...pairs.map(([h, v]) => `${h}: ${v || '—'}`)].filter(Boolean).join('\n'), end].filter(t => t && t.trim()).join('\n\n');
  }
  const waLink = (n, text) => `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
  const mailLink = (to, subject, text) => `mailto:${encodeURIComponent(to).replace(/%40/, '@')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`;

  const api = { contactCols, contactHeads, groupCols, phoneOf, mailOf, messageOf, waLink, mailLink, HELLO };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
