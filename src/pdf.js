/*
 * A PDF file with one picture on each page, for the printer. The pictures go in as JPEG, which a PDF can hold as it is.
 * ملف للطباعة، في كل صفحة صورة.
 */
(function (root) {
  'use strict';
  function pdf(pages, w = 595.28, h = 841.89) {   // pages: [{ data: Uint8Array of a JPEG, width, height }], sizes in points (A4)
    const enc = new TextEncoder(), parts = [], at = []; let size = 0;
    const add = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); size += b.length; }, obj = (n, ...body) => { at[n] = size; add(n + ' 0 obj\n'); body.forEach(add); add('\nendobj\n'); };
    add('%PDF-1.4\n'); add(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
    obj(1, '<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>');
    obj(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}] >>`);
    pages.forEach((p, i) => {
      const n = 3 + i * 3, draw = `q ${w} 0 0 ${h} 0 0 cm /P Do Q`;
      obj(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /P ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R >>`);
      obj(n + 1, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
      obj(n + 2, `<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.data.length} >>\nstream\n`, p.data, '\nendstream');
    });
    const from = size, count = at.length; add(`xref\n0 ${count}\n0000000000 65535 f \n` + at.slice(1).map(x => String(x).padStart(10, '0') + ' 00000 n \n').join('')); add(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${from}\n%%EOF\n`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  const api = { pdf };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
