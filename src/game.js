/*
 * Turns a table into a card game: every row is a card, and the best number wins the round.
 * يحوّل الجدول إلى لعبة: كل سطر بطاقة، والرقم الأفضل يفوز.
 */
(function (root) {
  'use strict';
  const { num, dirOf, isArabic } = root.TD && root.TD.num ? root.TD : require('./table.js');

  /** The columns that can be played: a number in at least three of every four rows. */
  function playable(rows, col) {
    const R = rows.slice(1);
    return rows[0].map((h, j) => ({ h, j })).filter(({ j }) => j !== col && R.filter(r => num(r[j]) !== null).length >= Math.max(2, R.length * .75)).slice(0, 6);
  }
  /** Who wins this column: 'a', 'b', or '' when they are equal. An empty cell loses to any number. */
  function winner(a, b, j, low) {
    const x = num(a[j]), y = num(b[j]); if (x === y) return ''; if (x === null) return 'b'; if (y === null) return 'a';
    return (low ? x < y : x > y) ? 'a' : 'b';
  }
  /** 0 for the weakest card in this column, 1 for the strongest. */
  function strength(rows, r, j, low) {
    const all = rows.slice(1).map(x => num(x[j])).filter(x => x !== null), v = num(r[j]); if (v === null || all.length < 2) return 0;
    const worse = all.filter(x => low ? x > v : x < v).length, same = all.filter(x => x === v).length - 1; return (worse + same / 2) / (all.length - 1);
  }

  const INKS = [['#0f5c8a', '#d9ecf7'], ['#a33a0c', '#fde5d8'], ['#146a60', '#dcf0ec'], ['#7a2e6d', '#f5e1f0'], ['#8a5a00', '#fbeccb'], ['#344a9b', '#e2e7fa']];
  const F = '"Playpen Sans Arabic","IBM Plex Sans Arabic",Tahoma,sans-serif', W = 744, H = 1039;   // 63 × 88 mm, 300 dots to the inch
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function fit(g, t, max, px, b = 700) { do g.font = `${b} ${px}px ${F}`; while (g.measureText(t).width > max && (px -= 2) > 18); return px; }
  function put(g, t, x, y, a) { g.direction = dirOf(t); g.textAlign = a; g.fillText(t, x, y); }
  function round(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }

  /** A pattern of its own for every card, drawn from the name, so that two cards never look the same. */
  function art(g, name, ink, x, y, w, h) {
    let s = 7; for (const c of name) s = (s * 31 + c.codePointAt(0)) % 2147483647; const r = () => (s = s * 16807 % 2147483647) / 2147483647, kind = Math.floor(r() * 4);
    g.save(); round(g, x, y, w, h, 26); g.clip(); g.fillStyle = ink; g.fillRect(x, y, w, h); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; const cx = x + w / 2, cy = y + h / 2;
    if (kind === 0) for (let i = 9; i > 0; i--) { g.globalAlpha = .13; g.beginPath(); g.arc(cx + (r() - .5) * 60, cy + (r() - .5) * 40, i * 42, 0, 7); g.fill(); }
    if (kind === 1) for (let i = 0; i < 24; i++) { g.globalAlpha = i % 2 ? .2 : .06; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 600, i * Math.PI / 12, (i + 1) * Math.PI / 12); g.fill(); }
    if (kind === 2) for (let i = -2; i < 12; i++) { g.globalAlpha = .1 + r() * .18; g.lineWidth = 26; g.beginPath(); for (let k = 0; k <= 20; k++) g.lineTo(x + k * w / 20, y + i * 44 + Math.sin(k / 3 + i * .7) * 26); g.stroke(); }
    if (kind === 3) for (let i = 0; i < 60; i++) { g.globalAlpha = .08 + r() * .2; const z = 24 + r() * 50; g.save(); g.translate(x + r() * w, y + r() * h); g.rotate(r() * 3); g.fillRect(-z / 2, -z / 2, z, z); g.restore(); }
    g.globalAlpha = 1; const first = [...name.replace(/^ال(?=[\u0600-\u06ff]{3})/, '')][0] || '؟'; g.font = `700 230px ${F}`; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 136, 0, 7); g.fill(); g.fillStyle = ink; g.textAlign = 'center'; g.direction = dirOf(first);
    const m = g.measureText(first), up = m.actualBoundingBoxAscent || 80, dn = m.actualBoundingBoxDescent || 80, z = Math.min(1, 190 / (up + dn), 200 / m.width); g.translate(cx, cy); g.scale(z, z); g.fillText(first, 0, (up - dn) / 2); g.restore(); g.textBaseline = 'alphabetic';
  }

  function gameCard(o) {   // { rows, row, col, stats: [{ h, j, low }], title, n }
    const cv = canvas(W, H), g = cv.getContext('2d'), name = o.row[o.col] || '؟', [ink, pale] = INKS[o.n % INKS.length], rtl = [name, ...o.stats.map(s => s.h)].some(isArabic), S = rtl ? 'right' : 'left', E = rtl ? 'left' : 'right', P = 46, xs = rtl ? W - P : P, xe = rtl ? P : W - P;
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = ink; round(g, 14, 14, W - 28, H - 28, 40); g.fill(); g.fillStyle = '#fffdf6'; round(g, 28, 28, W - 56, H - 56, 30); g.fill();
    g.fillStyle = ink; const px = fit(g, name, W - 2 * P - 90, 62); put(g, name, xs, 74 + px * .5, S); g.font = `400 26px ${F}`; g.fillStyle = '#6b6658'; put(g, String(o.n + 1), xe, 92, E);
    const n = o.stats.length, line = n > 4 ? 82 : 98, artH = H - 28 - 30 - (o.title ? 44 : 14) - n * line - 138; art(g, name, ink, P, 132, W - 2 * P, artH);
    let y = 132 + artH + 14;
    o.stats.forEach(s => {
      const k = strength(o.rows, o.row, s.j, s.low), v = o.row[s.j] || '—', best = k === 1; g.fillStyle = best ? pale : '#fffdf6'; round(g, P - 10, y, W - 2 * P + 20, line - 10, 16); g.fill();
      g.fillStyle = '#1c2a30'; let q = fit(g, v, 250, 40); const vw = g.measureText(v).width; put(g, v, xe, y + line * .5, E); fit(g, s.h, W - 2 * P - vw - 80, 32, 400); put(g, (best ? '★ ' : '') + s.h, xs, y + line * .5, S);
      const bw = W - 2 * P, by = y + line - 26; g.fillStyle = '#e4e0d2'; round(g, P, by, bw, 9, 5); g.fill(); g.fillStyle = ink; const w = Math.max(9, bw * k); round(g, rtl ? P + bw - w : P, by, w, 9, 5); g.fill(); y += line; void q;
    });
    if (o.title) { g.fillStyle = '#6b6658'; fit(g, o.title, W - 2 * P, 24, 400); put(g, o.title, W / 2, H - 50, 'center'); }
    return cv;
  }

  const RULES = ['توزَّع البطاقات بالتساوي، ولا يرى أحد بطاقات غيره.', 'يختار اللاعب الأول رقمًا من بطاقته العليا، ويقرؤه.', 'يقرأ الباقون الرقم نفسه من بطاقاتهم. الأفضل يأخذ البطاقات كلها.', 'إذا تعادلوا، تبقى البطاقات في الوسط، ويأخذها من يفوز بعدها.', 'من يجمع كل البطاقات يفوز. أو من معه الأكثر حين ينتهي الوقت.'];
  /** A4 pages, nine cards on each, with marks to cut along. The rules come first. */
  function gamePages(cards, title, stats) {
    const w = 1654, h = 2339, k = 200 / 300, cw = Math.round(W * k), ch = Math.round(H * k), x0 = Math.round((w - 3 * cw) / 2), y0 = Math.round((h - 3 * ch) / 2), out = [];
    out.push(() => {
      const cv = canvas(w, h), g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#21156b'; g.fillRect(0, 0, w, 420); g.fillStyle = '#ffbe55'; fit(g, title || 'لعبة البطاقات', w - 240, 110); put(g, title || 'لعبة البطاقات', w - 120, 210, 'right'); g.fillStyle = '#fff'; g.font = `400 46px ${F}`; put(g, `${root.TD.count(cards.length, 'بطاقة', 'بطاقتان', 'بطاقات', 'بطاقة')}. من لاعبين إلى أربعة.`, w - 120, 320, 'right');
      let y = 560; g.fillStyle = '#17113b'; RULES.forEach((t, i) => { g.font = `700 52px ${F}`; g.fillStyle = '#5a35c8'; put(g, String(i + 1), w - 120, y, 'right'); g.fillStyle = '#17113b'; g.font = `400 46px ${F}`; for (const l of root.TD.wrapText(g, t, w - 420)) { put(g, l, w - 210, y, 'right'); y += 76; } y += 38; });
      y += 30; g.font = `700 52px ${F}`; g.fillStyle = '#5a35c8'; put(g, 'ما الأفضل في كل رقم؟', w - 120, y, 'right'); y += 90; g.font = `400 46px ${F}`; g.fillStyle = '#17113b'; stats.forEach(s => { put(g, s.h + ': ' + (s.low ? 'الأصغر يفوز' : 'الأكبر يفوز'), w - 120, y, 'right'); y += 74; }); return cv;
    });
    for (let i = 0; i < cards.length; i += 9) out.push(() => {
      const cv = canvas(w, h), g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); cards.slice(i, i + 9).forEach((c, j) => g.drawImage(c(), x0 + (2 - j % 3) * cw, y0 + Math.floor(j / 3) * ch, cw, ch));
      g.strokeStyle = '#999'; g.lineWidth = 2; for (let a = 0; a < 4; a++) { for (const [p, q] of [[y0 - 46, y0 - 12], [y0 + 3 * ch + 12, y0 + 3 * ch + 46]]) { g.beginPath(); g.moveTo(x0 + a * cw, p); g.lineTo(x0 + a * cw, q); g.stroke(); } for (const [p, q] of [[x0 - 46, x0 - 12], [x0 + 3 * cw + 12, x0 + 3 * cw + 46]]) { g.beginPath(); g.moveTo(p, y0 + a * ch); g.lineTo(q, y0 + a * ch); g.stroke(); } }
      return cv;
    });
    return out;
  }

  const api = { playable, winner, strength, gameCard, gamePages };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
