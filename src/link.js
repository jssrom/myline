/*
 * One person's card inside a link. Everything is after the #, which a browser never sends to a server. The sender packs,
 * open.html unpacks and draws the same card.
 * بطاقة الشخص داخل الرابط نفسه. ما بعد علامة # لا يصل إلى أي خادم.
 *
 * Arabic takes two bytes a letter in UTF-8, and links in a chat should be short. So a letter is one byte inside the
 * current "page" of 128 letters, and byte 1 changes the page. Two bytes at the front tell when a link was cut.
 */
(function (root) {
  'use strict';
  const { b64, un64 } = root.TD && root.TD.b64 ? root.TD : require('./code.js');
  const F = '\u001f', G = '\u001d';   // between fields, and between the parts of one field
  function squeeze(text) {
    const out = []; let page = 12;   // U+0600, the Arabic letters
    for (const ch of text) {
      const c = ch.codePointAt(0); if (c < 128) { out.push(c); continue; } if (c > 65535) { out.push(2, c >> 16, c >> 8 & 255, c & 255); continue; }
      const p = c >> 7; if (p !== page) { page = p; out.push(1, p >> 8, p & 255); } out.push(128 | c & 127);
    }
    return out;
  }
  function expand(u) {
    let s = '', page = 12; for (let i = 0; i < u.length; i++) { const b = u[i]; if (b > 127) s += String.fromCharCode(page << 7 | b & 127); else if (b === 1) { page = u[++i] << 8 | u[++i]; } else if (b === 2) { s += String.fromCodePoint(u[++i] << 16 | u[++i] << 8 | u[++i]); } else s += String.fromCharCode(b); } return s;
  }
  function sum(u) { let a = 1, b = 0; for (const x of u) { a = (a + x) % 251; b = (b + a) % 251; } return [a, b]; }
  const tidy = s => String(s ?? '').replace(/[\u0000-\u001f]/g, ' ');
  /** c: { L, style, name, title, org, pairs: [[heading, value]], note: [text], hero } */
  function packCard(c) {
    const h = c.hero ? [c.hero.i, +!!c.hero.stamp, +!!c.hero.warm, c.hero.max || 0].join(',') : '', body = squeeze(['1', c.L || '', c.style === 'board' ? 'b' : '', h, c.name, c.title, c.org, (c.note || []).map(tidy).join(G), c.pairs.map(p => tidy(p[0]) + G + tidy(p[1])).join(G)].map((x, i) => i > 6 ? x : tidy(x)).join(F));
    return b64([...sum(body), ...body]);
  }
  /** The card again, or null when the link is not whole. */
  function unpackCard(t) {
    let u; try { u = un64(t); } catch (e) { return null; } const body = u.subarray(2), [a, b] = sum(body); if (body.length < 9 || a !== u[0] || b !== u[1]) return null;
    const f = expand(body).split(F); if (f.length !== 9 || f[0] !== '1') return null; const cells = f[8].split(G), pairs = []; if (cells.length % 2) return null; for (let i = 0; i < cells.length; i += 2) pairs.push([cells[i], cells[i + 1]]);
    const h = f[3] ? f[3].split(',').map(Number) : null, hero = h && h[0] < pairs.length ? { i: h[0], stamp: !!h[1], warm: !!h[2], max: h[3] } : null;
    return { L: f[1], style: f[2] === 'b' ? 'board' : 'calm', hero, name: f[4], title: f[5], org: f[6], note: f[7] ? f[7].split(G) : [], pairs };
  }
  const api = { packCard, unpackCard };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
