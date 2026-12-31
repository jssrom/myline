/*
 * Puts the finished pictures in one .zip file. PNG is already compressed, so nothing is compressed again.
 * يجمع الصور في ملف واحد.
 */
(function (root) {
  'use strict';
  const enc = new TextEncoder();
  const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
  function zip(files) {   // [{name,data:Uint8Array}]
    const parts = [], dir = []; let off = 0;
    for (const f of files) {
      const nm = enc.encode(f.name); let c = ~0; for (const b of f.data) c = CRC[(c ^ b) & 255] ^ c >>> 8; c = ~c >>> 0;
      const head = (sig, cen) => { const v = new DataView(new ArrayBuffer(cen ? 46 : 30)); let p = 0; const u2 = x => { v.setUint16(p, x, true); p += 2; }, u4 = x => { v.setUint32(p, x, true); p += 4; }; u4(sig); if (cen) u2(20); u2(20); u2(0x800); u2(0); u2(0); u2(0x5b9b); u4(c); u4(f.data.length); u4(f.data.length); u2(nm.length); u2(0); if (cen) { u2(0); u2(0); u2(0); u4(0); u4(off); } return new Uint8Array(v.buffer); };
      const l = head(0x04034b50); parts.push(l, nm, f.data); dir.push(head(0x02014b50, 1), nm); off += l.length + nm.length + f.data.length;
    }
    const ds = dir.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, ds, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...dir, new Uint8Array(e.buffer)], { type: 'application/zip' });
  }

  const api = { zip };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
