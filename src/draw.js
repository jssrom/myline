/*
 * Draws the pictures on a canvas: one card per person, or the whole table.
 * يرسم الصور: بطاقة لكل شخص، أو الجدول كله.
 */
(function (root) {
  'use strict';
  const { dirOf, isArabic, num } = root.TD;
  const PLEX = '"IBM Plex Sans Arabic"', FALL = ',"IBM Plex Sans Arabic","Noto Sans Devanagari","Noto Sans Bengali",Tahoma,sans-serif';
  const THEMES = {
    calm: { f: PLEX, bg: '#ffffff', ink: '#17113b', sub: '#5c567c', line: '#dfd9f5', band: '#5a35c8', bink: '#ffffff', hi: '#ece7fd', big: '#21156b', warm: '#c2410c', bar: '#ff6f9b', stamp: '#d93f72', rough: 0 },
    board: { f: '"Playpen Sans Arabic"', bg: '#1d3c30', ink: '#f6faf4', sub: '#c4d8cb', line: '#dbe9df', band: '#2f5d4b', bink: '#ffffff', hi: '#33664f', big: '#ffffff', warm: '#ffc48a', bar: '#ffbe55', stamp: '#ffd27a', rough: 3 }
  };
  const TOTAL = /^(المجموع|الصافي|الإجمالي|المتبقي|total|net)/i;
  const FONTS = { ur: '"Noto Nastaliq Urdu"', hi: '"Noto Sans Devanagari"', bn: '"Noto Sans Bengali"', en: PLEX };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const probe = mk(4, 4).getContext('2d');
  const font = (th, px, b, L) => `${b ? 700 : 400} ${Math.round(px * (L === 'ur' ? .82 : 1))}px ${FONTS[L] || th.f}${FALL}`;
  function wrap(g, t, max) {
    const out = []; let line = '';
    for (let w of t.split(' ')) {
      if (g.measureText(line ? line + ' ' + w : w).width <= max) { line = line ? line + ' ' + w : w; continue; }
      if (line) out.push(line); line = '';
      while (g.measureText(w).width > max && w.length > 1) { let n = w.length - 1; while (n > 1 && g.measureText(w.slice(0, n)).width > max) n--; out.push(w.slice(0, n)); w = w.slice(n); }
      line = w;
    }
    if (line) out.push(line); return out.length ? out : [''];
  }
  /** One line that fits: smaller letters first, and dots only when that is not enough. */
  function fit(g, th, t, max, px) { for (; px > 24; px -= 2) { g.font = font(th, px, 1); if (g.measureText(t).width <= max) return t; } while (t.length > 1 && g.measureText(t + '…').width > max) t = t.slice(0, -1); return t + '…'; }
  let seed = 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 - .5;
  function stroke(g, th, x1, y1, x2, y2, w = 2) {
    g.strokeStyle = th.line; g.lineWidth = w; g.lineCap = 'round';
    if (!th.rough) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); return; }
    for (let k = 0; k < 2; k++) { const j = () => rnd() * th.rough * 2.2; g.beginPath(); g.moveTo(x1 + j(), y1 + j()); g.quadraticCurveTo((x1 + x2) / 2 + j() * 2, (y1 + y2) / 2 + j() * 2, x2 + j(), y2 + j()); g.stroke(); }
  }
  function put(g, t, x, y, align) { g.direction = dirOf(t); g.textAlign = align; g.fillText(t, x, y); }
  function qrOf(text) {
    qrcode.stringToBytes = s => [...new TextEncoder().encode(s)];
    for (const lv of ['M', 'L']) try { const q = qrcode(0, lv); q.addData(text, 'Byte'); q.make(); return q; } catch (e) { /* أكبر من أن يُحمل */ }
    return null;
  }
  function drawQr(g, q, x, y, size) {
    const n = q.getModuleCount(), m = Math.floor(size / (n + 8)); g.fillStyle = '#fff'; g.fillRect(x, y, m * (n + 8), m * (n + 8)); g.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(x + (c + 4) * m, y + (r + 4) * m, m, m);
    return m * (n + 8);
  }

  /* The one number that a card is about, large in its middle: what is left to pay, or the total. */
  const SUM = /^(ال)?(مجموع|صافي|[إا]جمالي|معدل)(\s|$)|^(total|net|average|grade|score)\b/i, LEFT = /^(ال)?(متبقي|باقي)(\s|$)|^(remaining|balance|left)\b/i, PAID = /^(ال)?(مدفوع|مسدد)(\s|$)|^(paid|received)\b/i;
  const parts = v => { const m = /^(\S+) ([▲▼] .+)$/.exec(v); return m ? [m[1], m[2]] : [v, '']; }, amount = c => c && parts(c[1])[0].length < 10 ? num(parts(c[1])[0]) : null;
  /** { i, stamp, warm, max } or null. Nothing is called paid unless "left" is a zero that we can read, and something was paid. */
  function heroOf(b) {
    const at = r => b.findIndex(c => r.test(c[2])), left = at(LEFT), paid = at(PAID), sum = at(SUM);
    if (left >= 0) { const n = amount(b[left]); if (n === null) return null; return n > 0 ? { i: left, warm: true } : n === 0 && amount(b[paid]) > 0 ? { i: paid, stamp: true } : { i: left }; }
    const n = amount(b[sum]); if (n === null) return null; const m = /(?:من|of|\/)\s*(\d{1,5})\b/i.exec(b[sum][2]), max = m ? +m[1] : 0; return max && n >= 0 && n <= max ? { i: sum, max } : { i: sum };
  }
  const STAMP = { ar: 'مدفوع', en: 'PAID' };

  /* بطاقة شخص: خطها نحو 17 نقطة على هاتف عرضه 390 */
  function card(o) {   // {name,title,blocks:[[label,value]…][],L,style,qr,logo,org,note:[text],hero,credit}. hero: false for none, or what heroOf gives
    const th = THEMES[o.style], L = o.L, W = 1080, P = 54, rtl = L === 'ur' || L === 'ar' || !L && [o.name, ...o.blocks.flat(2)].some(t => isArabic(t)), S = rtl ? 'right' : 'left', E = rtl ? 'left' : 'right', xs = rtl ? W - P : P, xe = rtl ? P : W - P;
    const lh = L === 'ur' ? 1.95 : 1.42, FS = 48, log = [];
    const g0 = probe, items = []; let y = 0;
    const mark = o.logo && o.logo.width ? Math.min(230 / o.logo.width, 118 / o.logo.height) : 0, mw = mark * (o.logo ? o.logo.width : 0), mh = mark * (o.logo ? o.logo.height : 0);
    g0.font = font(th, 70, 1); const nm = wrap(g0, o.name, W - 2 * P - (mark ? mw + 40 : 0)); const orgH = o.org ? 50 : 0, top = 40 + orgH, nameH = top + nm.length * 88 + (o.title ? 62 + (th.f === PLEX ? 0 : 20) : 0) + 22; y = nameH + 8;
    const hero = o.hero === undefined ? o.blocks.length === 1 && heroOf(o.blocks[0]) : o.hero, top0 = y; let big = null;
    if (hero) {
      const [l, v] = o.blocks[0][hero.i], [t, was] = parts(v), one = s => isArabic(s) && L && L !== 'ur' ? '' : L; let px = 200; while (px > 60) { g0.font = font(th, px, 1); if (g0.measureText(t).width <= W - 2 * P) break; px -= 10; }
      g0.font = font(th, 46, 0, L); big = { t, was, px, l: wrap(g0, l, W - 2 * P), one, h: 46 + px * .82 }; big.h += big.l.length * 46 * lh + (was ? 62 : 0) + (hero.max ? 62 : 0) + (hero.stamp ? 138 : 0) + 24; y += big.h;
    }
    o.blocks.forEach((b, bi) => {
      if (bi) y += 26;
      b.forEach(([l, v, raw], k) => {
        if (hero && k === hero.i) { items.push({ big: true }); return; }
        g0.font = font(th, FS, 0, L); const a = wrap(g0, l, (W - 2 * P) * .5), aw = Math.max(...a.map(t => g0.measureText(t).width));
        g0.font = font(th, FS, 1, isArabic(v) && L && L !== 'ur' ? '' : L); let c = wrap(g0, v || '—', Math.max((W - 2 * P) * .46, W - 2 * P - 48 - aw)); const deep = c.length > 2; if (deep) c = wrap(g0, v, W - 2 * P);   // نص طويل: ينزل تحت عنوانه
        const h = (deep ? a.length + c.length : Math.max(a.length, c.length)) * FS * lh + 26; items.push({ y, h, a, c, v, deep, hi: TOTAL.test(raw) }); y += h;
      });
    });
    const notes = (o.note || []).map(t => { g0.font = font(th, FS, 1, isArabic(t) && L && L !== 'ur' ? '' : L); const c = wrap(g0, t, W - 2 * P), h = c.length * FS * lh + 34, n = { y, h, c, t }; y += h; return n; });
    const q = o.qr && qrOf(o.qr), qs = q ? Math.min(W - 2 * P, Math.max(330, (q.getModuleCount() + 8) * 5)) : 0; const H = Math.ceil(y + (q ? qs + 34 : 22) + (o.credit ? 50 : 0)); const cv = mk(W, H), g = cv.getContext('2d'); seed = 7 + o.name.length;
    g.fillStyle = th.bg; g.fillRect(0, 0, W, H); g.fillStyle = th.band; g.fillRect(0, 0, W, nameH);
    if (th.rough) stroke(g, th, 0, nameH, W, nameH, 4);
    g.textBaseline = 'alphabetic'; g.fillStyle = th.bink; g.font = font(th, 70, 1); nm.forEach((t, i) => put(g, t, xs, top + 66 + i * 88, S)); log.push(nm.join(' ')); if (orgH) { g.globalAlpha = .92; const t = fit(g, th, o.org, W - 2 * P - (mark ? mw + 40 : 0), 34); put(g, t, xs, 62, S); g.globalAlpha = 1; }
    if (mark) { const x = rtl ? P : W - P - mw, yy = (nameH - mh) / 2; g.fillStyle = '#fff'; g.beginPath(); g.roundRect ? g.roundRect(x - 12, yy - 12, mw + 24, mh + 24, 14) : g.rect(x - 12, yy - 12, mw + 24, mh + 24); g.fill(); g.drawImage(o.logo, x, yy, mw, mh); }
    if (o.title) { g.font = font(th, 37, 0, L); g.globalAlpha = .88; put(g, o.title, xs, top + nm.length * 88 + 38 + (th.f === PLEX ? 0 : 20), S); g.globalAlpha = 1; }
    if (big) {
      const c = W / 2; let yy = top0 + 34 + big.px * .82; g.fillStyle = hero.warm ? th.warm : th.big; g.font = font(th, big.px, 1); put(g, big.t, c, yy, 'center'); yy += 20;
      g.fillStyle = th.sub; g.font = font(th, 46, 0, L); big.l.forEach(t => { put(g, t, c, yy + 46 * lh * .72, 'center'); yy += 46 * lh; });
      if (big.was) { g.fillStyle = th.ink; g.font = font(th, 42, 1, big.one(big.was)); put(g, big.was, c, yy + 42, 'center'); yy += 62; }
      if (hero.max) { const w = W - 2 * P - 120, x = (W - w) / 2, f = Math.max(26, w * num(big.t) / hero.max), pill = (a, b, k) => { g.fillStyle = k; g.beginPath(); g.roundRect ? g.roundRect(a, yy + 18, b, 26, 13) : g.rect(a, yy + 18, b, 26); g.fill(); }; pill(x, w, th.hi); if (num(big.t) > 0) pill(rtl ? x + w - f : x, f, th.bar); yy += 62; }
      if (hero.stamp) { const t = STAMP[L || (rtl ? 'ar' : 'en')] || STAMP.en; g.save(); g.translate(c, yy + 74); g.rotate(-.13); g.font = font(th, 62, 1); const w = g.measureText(t).width + 76; g.strokeStyle = th.stamp; g.lineWidth = 8; g.beginPath(); g.roundRect ? g.roundRect(-w / 2, -50, w, 100, 20) : g.rect(-w / 2, -50, w, 100); g.stroke(); g.fillStyle = th.stamp; put(g, t, 0, 21, 'center'); g.restore(); }
      if (items.some(it => !it.big)) stroke(g, th, P, top0 + big.h, W - P, top0 + big.h, th.rough ? 2.4 : 2);
    }
    items.forEach((it, i) => {
      if (it.big) { log.push(big.was ? `${big.t} ${big.was}` : big.t); return; }
      if (it.hi) { g.fillStyle = th.hi; g.fillRect(0, it.y, W, it.h); }
      const base = k => it.y + 13 + FS * lh * (k + .5) + FS * (L === 'ur' ? .2 : .34);
      g.fillStyle = th.sub; g.font = font(th, FS, 0, L); it.a.forEach((t, k) => put(g, t, xs, base(k), S));
      g.fillStyle = th.ink; g.font = font(th, FS, 1, isArabic(it.v) && L && L !== 'ur' ? '' : L); it.c.forEach((t, k) => it.deep ? put(g, t, xs, base(k + it.a.length), S) : put(g, t, xe, base(k), E)); log.push(it.c.join(' '));
      if (i < items.length - 1 && !(items[i + 1].big && i === items.length - 2)) stroke(g, th, P, it.y + it.h, W - P, it.y + it.h, th.rough ? 2.4 : 2);
    });
    notes.forEach(n => { g.fillStyle = th.band; g.fillRect(0, n.y, W, n.h); g.fillStyle = th.bink; g.font = font(th, FS, 1, isArabic(n.t) && L && L !== 'ur' ? '' : L); n.c.forEach((t, k) => put(g, t, xs, n.y + 17 + FS * lh * (k + .5) + FS * (L === 'ur' ? .2 : .34), S)); log.push(n.c.join(' ')); g.fillStyle = th.bg; g.fillRect(0, n.y + n.h - 3, W, 3); });
    if (q) { const s = drawQr(g, q, rtl ? P : W - P - qs, y + 14, qs); g.fillStyle = th.sub; g.font = font(th, 34, 0, L); const t = { en: ['Scan to copy', 'these numbers'], ur: ['کوڈ اسکین کریں', 'اور نقل کریں'], hi: ['स्कैन करें', 'और कॉपी करें'], bn: ['স্ক্যান করুন', 'ও কপি করুন'] }[L] || (rtl ? ['صوّر الرمز', 'لتنسخ هذه الأرقام'] : ['Scan to copy', 'these numbers']); t.forEach((u, k) => put(g, u, rtl ? P + s + 26 : P, y + 14 + s / 2 + (k ? 38 : -14), 'left')); }
    if (o.credit) { g.fillStyle = th.sub; g.globalAlpha = .8; g.font = font(th, 29, 0); put(g, o.credit, W / 2, H - 20, 'center'); g.globalAlpha = 1; }
    return { cv, log, hero: hero || null, qrBig: o.qr && !q, pt: FS * 390 / W };
  }

  /* الجدول كله: خلية = نص أو {t,sub,tone} */
  function table(o) {   // {rows,title,style,qr,foot,org}
    const th = THEMES[o.style], FS = 46, P = 40, C = 24, cell = c => typeof c === 'object' ? c : { t: c }, g0 = probe, log = [];
    const R = o.rows.map(r => r.map(cell)), n = R[0].length;
    const w = R[0].map((_, j) => Math.max(110, ...R.map((r, i) => { g0.font = font(th, FS, i === 0 || j === o.nameCol); let m = Math.min(560, g0.measureText(r[j].t).width); if (r[j].sub) { g0.font = font(th, 34, 1); m = Math.max(m, g0.measureText(r[j].sub).width); } return m; })) + 2 * C);
    let W = w.reduce((a, b) => a + b, 0); const min = 1080 - 2 * P; if (W < min) { const k = min / W; w.forEach((_, j) => w[j] *= k); W = min; } W = Math.ceil(W + 2 * P);
    const lines = R.map((r, i) => r.map((c, j) => { g0.font = font(th, FS, i === 0 || j === o.nameCol); return wrap(g0, c.t, w[j] - 2 * C + 2); }));
    const h = R.map((r, i) => Math.max(...lines[i].map((l, j) => l.length * FS * 1.36 + (r[j].sub ? 46 : 0))) + 26);
    const orgH = o.org ? 56 : 0, head = (o.title ? 112 : P) + orgH, maxH = Math.min(5000, 15.5e6 / W); const pages = []; let cur = [], hh = head + h[0];
    for (let i = 1; i < R.length; i++) { if (hh + h[i] > maxH && cur.length) { pages.push(cur); cur = []; hh = head + h[0]; } cur.push(i); hh += h[i]; } pages.push(cur);
    const rtl = R.flat().some(c => isArabic(c.t)), q = o.qr && qrOf(o.qr), qs = q ? Math.max(360, (q.getModuleCount() + 8) * Math.ceil(W / 270)) : 0;
    const out = pages.map((pg, pi) => {
      const last = pi === pages.length - 1, rowsI = [0, ...pg], foot = last && o.foot ? 74 : 0; const H = Math.ceil(head + rowsI.reduce((a, i) => a + h[i], 0) + P + foot + (last && q ? qs + 20 : 0)); const cv = mk(W, H), g = cv.getContext('2d'); seed = 11;
      g.fillStyle = th.bg; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
      if (orgH) { g.fillStyle = th.sub; const t = fit(g, th, o.org, W - 2 * P, 36); put(g, t, rtl ? W - P : P, 58, rtl ? 'right' : 'left'); }
      if (o.title) { g.fillStyle = th.ink; g.font = font(th, 54, 1); put(g, o.title + (pages.length > 1 ? ` (${pi + 1} من ${pages.length})` : ''), rtl ? W - P : P, 76 + orgH, rtl ? 'right' : 'left'); }
      let y = head;
      for (const i of rowsI) {
        let x = rtl ? W - P : P;
        for (let j = 0; j < n; j++) {
          const c = R[i][j], x0 = rtl ? x - w[j] : x; g.fillStyle = i === 0 ? th.band : c.tone === 'up' ? '#fde3cf' : c.tone === 'down' ? '#d8efe9' : c.tone === 'new' ? '#dfeafc' : TOTAL.test(R[0][j].t) ? th.hi : th.bg; g.fillRect(x0, y, w[j], h[i]);
          g.fillStyle = i === 0 ? th.bink : c.tone ? '#17113b' : th.ink; g.font = font(th, FS, i === 0 || j === o.nameCol); const L = lines[i][j], tot = L.length * FS * 1.36 + (c.sub ? 46 : 0), y0 = y + (h[i] - tot) / 2;
          L.forEach((t, k) => put(g, t, x0 + w[j] / 2, y0 + FS * 1.36 * (k + .5) + FS * .34, 'center')); if (i) log.push(L.join(' '));
          if (c.sub) { g.font = font(th, 34, 1); g.fillStyle = c.tone === 'up' ? '#a33a0c' : c.tone === 'down' ? '#0e5a50' : '#1f57b0'; put(g, c.sub, x0 + w[j] / 2, y0 + L.length * FS * 1.36 + 34, 'center'); }
          x = rtl ? x - w[j] : x + w[j];
        }
        y += h[i];
      }
      let yy = head; [...rowsI, -1].forEach((i, k) => { stroke(g, th, P, yy, W - P, yy, 2.4); if (i >= 0) yy += h[i]; });
      { let x = P; const ws = rtl ? [...w].reverse() : w; for (let j = 0; j <= n; j++) { stroke(g, th, x, head, x, yy, 2.4); x += ws[j] || 0; } }
      if (foot) { g.fillStyle = th.sub; g.font = font(th, 36, 0); put(g, o.foot, rtl ? W - P : P, yy + 58, rtl ? 'right' : 'left'); }
      if (last && q) { const s = drawQr(g, q, P, yy + foot + 20, qs); g.fillStyle = th.sub; g.font = font(th, 38, 0); (rtl ? ['صوّر الرمز بهاتف آخر', 'لتنسخ الجدول كله'] : ['Scan with another phone', 'to copy the table']).forEach((t, k) => put(g, t, P + s + 28, yy + foot + 20 + s / 2 + (k ? 44 : -10), 'left')); }
      return cv;
    });
    return { cvs: out, log, pt: FS * 390 / W, qrBig: o.qr && !q };
  }

  /** Cards one under another, in as few long pictures as a phone can open. */
  function stack(cards) {
    const gap = 34, out = []; let cur = [], h = 0;
    for (const c of cards) { if (cur.length && h + c.height + gap > 5200) { out.push(cur); cur = []; h = 0; } cur.push(c); h += c.height + gap; }
    out.push(cur);
    return out.map(a => () => { const cv = mk(1080, a.reduce((s, c) => s + c.height + gap, -gap)), g = cv.getContext('2d'); g.fillStyle = '#d3cdea'; g.fillRect(0, 0, cv.width, cv.height); let y = 0; a.forEach(c => { g.drawImage(c, 0, y); y += c.height + gap; }); return cv; });
  }

  const api = { card, heroOf, table, stack, qrOf, wrapText: wrap, THEMES, FONTS };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
