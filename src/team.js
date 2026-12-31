/*
 * One month, several people. Each works on their own device; this joins what they did, and says so when two of them
 * changed the same thing. The month itself lies in the organisation's own Google account: see src/postman.js.
 * أكثر من موظف للسجل نفسه. إذا غيّر اثنان الشيء نفسه، يبقى ما حُفظ أولًا، ويُقال للثاني، ولا تُجمع دفعة مرتين.
 */
(function (root) {
  'use strict';
  const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
  /** Things that are only added or taken away, such as payments: what either side added stays, what either side took away goes. */
  function lists(base, mine, theirs) {
    const id = x => x.id, B = new Set(base.map(id)), M = new Set(mine.map(id)), T = new Set(theirs.map(id)); return [...theirs.filter(x => M.has(x.id) || !B.has(x.id)), ...mine.filter(x => !T.has(x.id) && !B.has(x.id))];
  }
  /**
   * Three versions of one month: the last one both sides knew, mine, and theirs. Gives { st, clash: [names], lost }.
   * When both changed one cell, theirs was saved first and stays, with the whole row, and my payments for that person
   * are taken back: two people who both write down one payment must not make it two. `lost` is true when both changed
   * the shape of the table; then theirs stays, and the caller keeps mine as a copy.
   */
  function merge(base, mine, theirs) {
    if (!base) return { st: theirs, clash: [], lost: false }; const st = { ...theirs }, clash = []; let lost = false;
    for (const k of new Set([...Object.keys(mine), ...Object.keys(theirs)])) if (!/^(rows|log|sent|col)$/.test(k) && !same(mine[k], base[k])) st[k] = mine[k];
    const shape = s => JSON.stringify([s.rows[0], s.rows.length, s.col]), b = shape(base), m = shape(mine), t = shape(theirs), back = new Set(), logs = s => s.log || [], of = (s, i) => logs(s).filter(x => x.i === i).map(x => x.id).sort().join();
    if (m === b && t === b) st.rows = theirs.rows.map((r, i) => {
      const o = base.rows[i], w = mine.rows[i], k = i - 1, was = of(base, k), both = i && of(mine, k) !== was && of(theirs, k) !== was && of(mine, k) !== of(theirs, k);   // two payments for one person, even of the same amount
      if (both || r.some((c, j) => c !== o[j] && w[j] !== o[j] && c !== w[j])) { back.add(k); clash.push(r[st.col] || 'سطر ' + i); return r; } return r.map((c, j) => w[j] !== o[j] ? w[j] : c);
    });
    else if (same(mine.rows, base.rows) && mine.col === base.col) { /* theirs, whatever it is */ }
    else if (same(theirs.rows, base.rows) && theirs.col === base.col) { st.rows = mine.rows; st.col = mine.col; }
    else lost = true;
    // Where theirs stays, their payments stay with it
    st.log = lost ? logs(theirs) : [...lists(logs(base), logs(mine), logs(theirs)).filter(x => !back.has(x.i)), ...logs(theirs).filter(x => back.has(x.i))].sort((x, y) => x.no < y.no ? -1 : x.no > y.no ? 1 : 0);
    st.sent = lists(base.sent || [], mine.sent || [], theirs.sent || []).sort((a, z) => a.t - z.t); return { st, clash, lost };
  }

  const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, un64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  const through = async (u, s) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
  /** Small enough for the place it is kept in. The first letter says how it was packed. */
  async function pack(o) { const u = new TextEncoder().encode(JSON.stringify(o)); return typeof CompressionStream === 'function' ? 'g' + b64(await through(u, new CompressionStream('gzip'))) : 'j' + b64(u); }
  async function unpack(t) { const u = un64(t.slice(1)); return JSON.parse(new TextDecoder().decode(t[0] === 'g' ? await through(u, new DecompressionStream('gzip')) : u)); }

  const api = { mergeMonth: merge, packMonth: pack, unpackMonth: unpack };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
