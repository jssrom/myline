/*
 * Reads the cells of an Excel file as they are shown, with no library and nothing sent anywhere.
 * يقرأ ملف Excel كما يظهر على الشاشة: 1.800 تبقى 1.800، والعمود المخفي يبقى مخفيًا.
 *
 *   const sheets = await TD.readExcel(arrayBuffer);   // [{ name, rows: [['a', 'b'], ...] }]
 *
 * Reads .xlsx, the .xls of Excel 97 to 2003, the .ods of LibreOffice, and the web pages that many systems
 * save under the name .xls. Hidden sheets, rows and columns are left out. Formulas give their last result.
 * Errors have the message 'old' (before Excel 97), 'locked' (needs a password), 'unsupported' or 'unknown'.
 * Comes from https://github.com/jssrom/clock-doctor (MIT, same author), which needs the plain numbers instead.
 */
(function (root) {
  'use strict';

  async function read(buffer) {
    var bytes = new Uint8Array(buffer);
    if (bytes[0] === 0xD0 && bytes[1] === 0xCF) {
      try { return oldBook(bytes); } catch (e) { throw e instanceof RangeError ? new Error('unknown') : e; }   // cut short or damaged
    }
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4B) {
      var text = decode(bytes);
      if (/<table[\s>]/i.test(text)) return [{ name: '', rows: htmlRows(text) }];
      throw new Error('unknown');
    }
    var zip = directory(bytes);
    var file = async function (path) { return zip[path] ? decode(await unpack(bytes, zip[path])) : ''; };
    var book = await file('xl/workbook.xml');
    if (!book && zip['content.xml']) return openDocument(await file('content.xml'));
    if (!book) throw new Error('unknown');

    var targets = {};
    tags(await file('xl/_rels/workbook.xml.rels'), 'Relationship').forEach(function (t) {
      targets[t.at.Id] = t.at.Target.charAt(0) === '/' ? t.at.Target.slice(1) : 'xl/' + t.at.Target;
    });
    var strings = tags(await file('xl/sharedStrings.xml'), 'si').map(function (t) { return textOf(t.body); });
    var styles = cellStyles(await file('xl/styles.xml'));
    var shift = shiftOf(book);

    var out = [], sheets = tags(book, 'sheet');
    for (var i = 0; i < sheets.length; i++) {
      var id = sheets[i].at['r:id'] || Object.keys(sheets[i].at).filter(function (k) { return /:id$/.test(k); }).map(function (k) { return sheets[i].at[k]; })[0];
      if (sheets[i].at.state && sheets[i].at.state !== 'visible') continue;
      var xml = await file(targets[id] || '');
      if (xml) out.push({ name: unescape(sheets[i].at.name || ''), rows: sheetRows(xml, strings, styles, shift) });
    }
    return out;
  }

  /** Unpacks "deflate" data (RFC 1951) without help from the browser. */
  function inflate(src, size) {
    var out = new Uint8Array(Math.min(size || src.length * 4, src.length * 1032 + 64)), n = 0, at = 0, bit = 0, held = 0;
    var LEN = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    var DIST = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
    function bits(k) {
      while (held < k) { if (at >= src.length) throw new Error('unread'); bit |= src[at++] << held; held += 8; }
      var v = bit & (1 << k) - 1;
      bit >>>= k; held -= k;
      return v;
    }
    /** Codes in order of length, as the format defines them: how many of each length, and their symbols. */
    function codes(lengths) {
      var count = new Uint16Array(16), start = new Uint16Array(16), symbols = new Uint16Array(lengths.length), i;
      for (i = 0; i < lengths.length; i++) count[lengths[i]]++;
      count[0] = 0;
      for (i = 1; i < 16; i++) start[i] = start[i - 1] + count[i - 1];
      for (i = 0; i < lengths.length; i++) if (lengths[i]) symbols[start[lengths[i]]++] = i;
      return { count: count, symbols: symbols };
    }
    function next(c) {
      var code = 0, first = 0, index = 0;
      for (var k = 1; k < 16; k++) {
        code |= bits(1);
        if (code - c.count[k] < first) return c.symbols[index + code - first];
        index += c.count[k]; first = first + c.count[k] << 1; code <<= 1;
      }
      throw new Error('unread');
    }
    function room(more) { if (n + more > out.length) { var bigger = new Uint8Array(Math.max(out.length * 2, n + more)); bigger.set(out); out = bigger; } }
    for (var end = 0; !end;) {
      end = bits(1);
      var kind = bits(2), i, texts, spans;
      if (kind === 0) {
        bit = held = 0;
        var many = src[at] | src[at + 1] << 8;
        at += 4; room(many); out.set(src.subarray(at, at + many), n); n += many; at += many;
        continue;
      }
      if (kind === 3) throw new Error('unread');
      var lengths = [];
      if (kind === 1) { for (i = 0; i < 288; i++) lengths.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); texts = codes(lengths); spans = codes(new Array(30).fill(5)); }
      else {
        var a = bits(5) + 257, b = bits(5) + 1, c = bits(4) + 4, first = new Array(19).fill(0);
        for (i = 0; i < c; i++) first[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3);
        first = codes(first);
        while (lengths.length < a + b) {
          var s = next(first), again = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : s === 18 ? 11 + bits(7) : 1, v = s === 16 ? lengths[lengths.length - 1] : s > 16 ? 0 : s;
          while (again--) lengths.push(v);
        }
        texts = codes(lengths.slice(0, a)); spans = codes(lengths.slice(a));
      }
      for (var t; (t = next(texts)) !== 256;) {
        if (t < 256) { room(1); out[n++] = t; continue; }
        var len = LEN[t - 257] + bits(LX[t - 257]), d = next(spans), back = DIST[d] + bits(d < 4 ? 0 : (d >> 1) - 1);
        if (!len || back > n) throw new Error('unread');
        room(len);
        for (i = 0; i < len; i++, n++) out[n] = out[n - back];
      }
    }
    return out.subarray(0, n);
  }

  /** The sheets of an OpenDocument file, as LibreOffice saves them. */
  function openDocument(xml) {
    var unseen = {};
    xml.replace(/<style:style(?=[\s>])([^>]*)>([\s\S]*?)<\/style:style>/g, function (all, at, body) { if (/table:display="false"/.test(body)) unseen[attributes(at)['style:name']] = true; });
    var out = [], reTable = /<table:table(?=[\s>])([^>]*)>([\s\S]*?)<\/table:table>/g, t;
    while ((t = reTable.exec(xml))) {
      if (unseen[attributes(t[1])['table:style-name']]) continue;
      var hidden = [], rows = [], waiting = 0, reRow = /<table:table-row(?=[\s/>])([^>]*?)(?:\/>|>([\s\S]*?)<\/table:table-row>)/g, m;
      tags(t[2], 'table-column').forEach(function (c) { for (var k = 0; k < Math.min(+(c.at['table:number-columns-repeated'] || 1), 16384); k++) hidden.push(/collapse|filter/.test(c.at['table:visibility'])); });
      while ((m = reRow.exec(t[2]))) {
        if (/collapse|filter/.test(attributes(m[1])['table:visibility'])) continue;
        var row = [], gap = 0, reCell = /<table:(?:covered-)?table-cell(?=[\s/>])([^>]*?)(?:\/>|>([\s\S]*?)<\/table:(?:covered-)?table-cell>)/g, c;
        while ((c = reCell.exec(m[2] || ''))) {
          var at = attributes(c[1]), many = +(at['table:number-columns-repeated'] || 1), v = openValue(at, c[2] || '');
          if (v === '') { gap += many; continue; }   // the empty rest of a row can be 16,000 cells
          while (gap) { row.push(''); gap--; }
          for (var i = 0; i < Math.min(many, 1000); i++) row.push(v);
        }
        var times = +(attributes(m[1])['table:number-rows-repeated'] || 1);
        if (!row.length) { waiting += times; continue; }
        while (waiting) { rows.push([]); waiting--; }
        for (var k = 0; k < Math.min(times, 100000); k++) rows.push(row.slice());
      }
      even(rows);
      out.push({ name: unescape(attributes(t[1])['table:name'] || ''), rows: seen(rows, hidden) });
    }
    return out;
  }
  function openValue(at, body) {   // the text of the cell, as it was shown
    return tags(body, 'p').map(function (p) { return unescape(p.body.replace(/<text:s\/>/g, ' ').replace(/<[^>]+>/g, '')); }).join(' ');
  }
  /** Leaves out the columns that were hidden. What a person hid must not turn up in a picture. */
  function seen(rows, hidden) { return hidden.some(Boolean) ? rows.map(function (r) { return r.filter(function (c, j) { return !hidden[j]; }); }) : rows; }

  /** Days between the two ways Excel counts them: from 1900, or from 1904 on old Macs. */
  function shiftOf(book) {
    var base = (tags(book, 'workbookPr')[0] || { at: {} }).at.date1904;
    return base === '1' || base === 'true' ? 1462 : 0;
  }


  /* ---------- the zip around it ---------- */

  function directory(b) {
    var v = new DataView(b.buffer, b.byteOffset, b.byteLength), end = b.length - 22, files = {};
    while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
    if (end < 0) throw new Error('unknown');
    var count = v.getUint16(end + 10, true), p = v.getUint32(end + 16, true);
    for (var i = 0; i < count && v.getUint32(p, true) === 0x02014b50; i++) {
      var name = v.getUint16(p + 28, true), extra = v.getUint16(p + 30, true), note = v.getUint16(p + 32, true);
      files[decode(b.subarray(p + 46, p + 46 + name)).replace(/\\/g, '/')] = { name: b.slice(p + 46, p + 46 + name), flags: v.getUint16(p + 8, true), method: v.getUint16(p + 10, true),
        time: v.getUint32(p + 12, true), crc: v.getUint32(p + 16, true), size: v.getUint32(p + 20, true), full: v.getUint32(p + 24, true), at: v.getUint32(p + 42, true) };
      p += 46 + name + extra + note;
    }
    return files;
  }

  async function unpack(b, f) {
    var v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    var start = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), data = b.subarray(start, start + f.size);
    if (f.method === 0) return data;
    if (f.method !== 8) throw new Error('unsupported');
    // The browser's own way is fastest. Older phones do not have it, and some have it but fail.
    try { return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); }
    catch (e) { return inflate(data, f.full); }
  }

  function decode(b) {
    if (b[0] === 0xFF && b[1] === 0xFE) return new TextDecoder('utf-16le').decode(b);
    return new TextDecoder('utf-8').decode(b);
  }

  /* ---------- the XML inside ---------- */

  // Some programs write <x:c> where Excel writes <c>, so any prefix is allowed.
  function tags(xml, name) {
    var re = new RegExp('<(?:\\w+:)?' + name + '(?=[\\s/>])([^>]*?)(?:/>|>([\\s\\S]*?)</(?:\\w+:)?' + name + '>)', 'g'), out = [], m;
    if (/^(workbookPr|sheet|Relationship|numFmt|xf|col|table-column)$/.test(name)) re = new RegExp('<(?:\\w+:)?' + name + '(?=[\\s/>])([^>]*?)/?>', 'g');
    while ((m = re.exec(xml))) out.push({ at: attributes(m[1]), body: m[2] || '' });
    return out;
  }
  function attributes(s) {
    var out = {}, re = /([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g, m;
    while ((m = re.exec(s))) out[m[1]] = m[2] === undefined ? m[3] : m[2];
    return out;
  }
  function textOf(xml) {
    // <rPh> holds the reading of Japanese text, which is not part of the cell.
    return tags(xml.replace(/<(\w+:)?rPh[\s>][\s\S]*?<\/(\w+:)?rPh>/g, ''), 't').map(function (t) { return unescape(t.body); }).join('');
  }
  function unescape(s) {
    return s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, function (all, e) {
      if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1));
      return { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", nbsp: ' ' }[e.toLowerCase()] || all;
    });
  }

  /** For each cell style: does it show a number as a 'date', a 'time' or 'both'? And with which format? */
  var BUILTIN = { 1: '0', 2: '0.00', 3: '#,##0', 4: '#,##0.00', 9: '0%', 10: '0.00%', 37: '#,##0;(#,##0)', 38: '#,##0;(#,##0)', 39: '#,##0.00;(#,##0.00)', 40: '#,##0.00;(#,##0.00)', 41: '#,##0', 42: '#,##0', 43: '#,##0.00', 44: '#,##0.00' };
  function styleOf(id, codes) { return { kind: kindOf(id, codes), code: codes[id] === undefined ? BUILTIN[id] || '' : codes[id] }; }
  function cellStyles(xml) {
    var codes = {};
    tags(xml, 'numFmt').forEach(function (t) { codes[t.at.numFmtId] = unescape(t.at.formatCode || ''); });
    var list = /<(?:\w+:)?cellXfs[\s\S]*?<\/(?:\w+:)?cellXfs>/.exec(xml);
    return tags(list ? list[0] : '', 'xf').map(function (t) { return styleOf(+(t.at.numFmtId || 0), codes); });
  }
  function kindOf(id, codes) {
    if (codes[id] === undefined) {
      return id === 22 ? 'both' : id >= 18 && id <= 21 || id >= 45 && id <= 47 ? 'time' : id >= 14 && id <= 17 || id >= 27 && id <= 36 || id >= 50 && id <= 58 ? 'date' : '';
    }
    // Leave out quoted words, escaped letters, and marks such as [Red] or [$-409]; keep [h].
    var code = codes[id].replace(/"[^"]*"|\\.|_.|\*./g, '').replace(/\[(?!h+\]|m+\]|s+\])[^\]]*\]/gi, '').split(';')[0];
    if (/^general$/i.test(code)) return '';
    var time = /[hs]/i.test(code), date = /[yd]/i.test(code) || !time && /m/i.test(code);
    return date && time ? 'both' : time ? 'time' : date ? 'date' : '';
  }

  function sheetRows(xml, strings, styles, shift) {
    var hidden = [], rows = [], next = 0, reRow = /<(?:\w+:)?row(?=[\s/>])([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g, m;
    tags(xml, 'col').forEach(function (t) { if (/^(1|true)$/.test(t.at.hidden)) for (var k = +t.at.min; k <= Math.min(+t.at.max, 16384); k++) hidden[k - 1] = true; });
    while ((m = reRow.exec(xml))) {
      var row = attributes(m[1]), r = +row.r || next + 1, cells = [], col = 0;
      if (/^(1|true)$/.test(row.hidden)) { next = r; continue; }
      if (r > 1048576) break;
      while (rows.length < r) rows.push([]);
      next = r;
      var reCell = /<(?:\w+:)?c(?=[\s/>])([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g, c;
      while ((c = reCell.exec(m[2] || ''))) {
        var at = attributes(c[1]);
        if (at.r) col = columnOf(at.r);
        while (cells.length < col) cells.push('');
        cells[col] = value(at, c[2] || '');
        col++;
      }
      rows[r - 1] = cells;
    }
    return seen(even(rows), hidden);

    function value(at, body) {
      if (at.t === 'inlineStr') return textOf(body);
      var v = tags(body, 'v')[0];
      if (!v) return '';
      v = unescape(v.body);
      if (at.t === 's') return strings[+v] || '';
      if (at.t === 'b') return v === '1' ? 'TRUE' : 'FALSE';
      if (at.t === 'd') return v.replace('T', ' ').replace(/(\.\d+)?Z?$/, '');
      if (at.t && at.t !== 'n') return v;
      return v !== '' && isFinite(v) ? shown(+v, styles[+(at.s || 0)], shift) : v;
    }
  }
  /** 8.14 may be stored as 8.140000000000001. Excel shows 15 digits, and so does this. */
  function plain(v) { return v === '' || !isFinite(v) ? String(v) : String(+(+v).toPrecision(15)); }
  function even(rows) {
    var width = rows.reduce(function (w, row) { return Math.max(w, row.length); }, 0);
    rows.forEach(function (row) { while (row.length < width) row.push(''); });
    return rows;
  }
  function columnOf(ref) {
    var n = 0;
    for (var i = 0; i < ref.length && ref[i] >= 'A'; i++) n = n * 26 + ref.charCodeAt(i) - 64;
    return n - 1;
  }

  /** A number as the sheet shows it: 1.8 in a price column is 1.800, and 0.125 can be 12.5%. */
  function shown(v, style, shift) {
    if (!style) return general(v);
    if (style.kind) return dateShown(v, style, shift);
    var parts = style.code.match(/(?:"[^"]*"|\\.|\[[^\]]*\]|[^;])+/g) || [''], code = parts[0], minus = v < 0;
    if (minus && parts[1]) { code = parts[1]; minus = false; } else if (v === 0 && parts[2]) code = parts[2];
    code = code.replace(/\[\$([^\]-]*)[^\]]*\]/g, function (all, sign) { return '"' + sign + '"'; }).replace(/\[[^\]]*\]/g, '').replace(/_.|\*./g, '');
    var bare = code.replace(/"[^"]*"|\\./g, function (x) { return ' '.repeat(x.length); }), m = /[#0?][#0?,]*(?:\.[#0?]*)?/.exec(bare);
    var words = function (t) { return t.replace(/"([^"]*)"|\\(.)/g, function (all, a, b) { return a === undefined ? b : a; }); };
    if (/^\s*general\s*$/i.test(bare) || bare.trim() === '@' || !code) return general(v);
    if (!m) return /[a-z@]/i.test(bare) ? plain(v) : words(code).trim();   // a format of words alone, such as "-" for zero
    if (/[\/e]/i.test(bare)) return plain(v);                              // fractions and 1.2E+05
    var spec = m[0], whole = spec.split('.')[0], frac = spec.split('.')[1] || '', x = Math.abs(v), scale = /,+$/.exec(whole);
    if (/%/.test(bare)) x *= 100;
    if (scale) x /= Math.pow(1000, scale[0].length);
    var t = fixed(x, frac.length).split('.'), least = frac.replace(/[^0].*$/, '').length, dec = t[1] || '';
    while (dec.length > least && dec.slice(-1) === '0') dec = dec.slice(0, -1);
    var n = t[0], zeros = whole.replace(/[^0]/g, '').length;
    if (n === '0' && !zeros) n = '';
    while (n.length < zeros) n = '0' + n;
    if (/,[#0?]/.test(whole)) n = n.replace(/\B(?=(\d{3})+$)/g, ',');
    n += dec ? '.' + dec : '';
    if (!n) n = '0';
    return ((minus && /[1-9]/.test(n) ? '-' : '') + words(code.slice(0, m.index)) + n + words(code.slice(m.index + spec.length))).trim();
  }
  /** Without a format, a cell shows 11 characters at most: one third is 0.333333333. */
  function general(v) {
    var s = plain(v);
    for (var p = 11; s.length > 11 && /\./.test(s) && !/e/.test(s) && p > 0; p--) s = String(+v.toPrecision(p));
    return s;
  }
  /** Rounds as Excel does: 1.005 with two places is 1.01, although a computer holds a little less. */
  function fixed(x, places) {
    var s = plain(x);
    if (/e/.test(s)) return x.toFixed(places);
    return (+(Math.round(+(s + 'e' + places)) + 'e-' + places)).toFixed(places);
  }

  /** Dates follow the order of the sheet when it uses numbers alone (27/12/2026). Otherwise: 2026-12-27. */
  function dateShown(v, style, shift) {
    var iso = dateText(v, style.kind, shift).replace(/(\d\d:\d\d):00$/, '$1');
    var code = (style.code || '').replace(/\[\$[^\]]*\]/g, '').replace(/\\(.)/g, '$1').replace(/"/g, '').split(';')[0].trim();
    if (style.kind !== 'date' || !/^(?:d{1,2}|m{1,2}|y{4}|y{2})(?:[\/.\- ]+(?:d{1,2}|m{1,2}|y{4}|y{2})){1,2}$/i.test(code) || !/^\d{4}-/.test(iso)) return iso;
    var p = iso.slice(0, 10).split('-');
    return code.replace(/d+|m+|y+/gi, function (k) { var t = { d: p[2], m: p[1], y: p[0] }[k[0].toLowerCase()]; return /y/i.test(k) ? t.slice(-k.length) : k.length < 2 ? String(+t) : t; });
  }

  /**
   * Excel counts days: a number under 1 is a time alone. A whole number is a date alone, unless
   * the cell shows hours too. Then it is midnight, and must not lose its time.
   */
  function dateText(days, kind, shift) {
    if (days < 0 || days > 2958466) return String(days);
    var seconds = Math.round(days * 86400), whole = seconds % 86400 === 0;
    if (days < 1 && (!whole || kind === 'time')) return new Date(seconds * 1000).toISOString().slice(11, 19);
    // Excel believes that 1900 was a leap year, so its first two months are one day off.
    var text = new Date(Date.UTC(1899, 11, 30) + (shift * 86400 + seconds + (!shift && days < 60 ? 86400 : 0)) * 1000).toISOString();
    return whole && kind === 'date' ? text.slice(0, 10) : text.slice(0, 19).replace('T', ' ');
  }

  /* ---------- Excel 97 to 2003 ---------- */

  /** The file is a small disk of its own: sectors, chained by a table, with a directory. */
  function streamOf(b, wanted) {
    var v = new DataView(b.buffer, b.byteOffset, b.byteLength), u32 = function (p) { return v.getUint32(p, true); };
    var size = 1 << v.getUint16(30, true), small = 1 << v.getUint16(32, true), fat = [], tables = [], i, s;
    for (i = 0; i < 109; i++) if (u32(76 + i * 4) < 0xFFFFFFFA) tables.push(u32(76 + i * 4));
    for (s = u32(68), i = u32(72); i > 0 && s < 0xFFFFFFFA; i--) {
      for (var k = 0; k < size / 4 - 1; k++) { var t = u32((s + 1) * size + k * 4); if (t < 0xFFFFFFFA) tables.push(t); }
      s = u32((s + 1) * size + size - 4);
    }
    tables.forEach(function (t) { for (var k = 0; k < size / 4; k++) { var p = (t + 1) * size + k * 4; fat.push(p + 4 <= b.length ? u32(p) : 0xFFFFFFFF); } });
    function follow(start, next, unit, from, length) {
      var out = new Uint8Array(length), at = 0, guard = 0;
      for (var s = start; s < 0xFFFFFFFA && at < length && guard++ < 4e6; s = next[s]) {
        var piece = from(s).subarray(0, Math.min(unit, length - at));
        out.set(piece, at); at += piece.length;
      }
      return out;
    }
    function chainLength(start) { var n = 0; for (var s = start; s < 0xFFFFFFFA && n < 4e6; s = fat[s]) n++; return n * size; }
    var big = function (s) { return b.subarray((s + 1) * size, (s + 2) * size); };
    var dir = follow(u32(48), fat, size, big, chainLength(u32(48))), d = new DataView(dir.buffer), root = null, hit = null;
    for (i = 0; i + 128 <= dir.length; i += 128) {
      var name = new TextDecoder('utf-16le').decode(dir.subarray(i, i + Math.max(0, d.getUint16(i + 64, true) - 2)));
      var entry = { start: d.getUint32(i + 116, true), size: d.getUint32(i + 120, true) };
      if (dir[i + 66] === 5) root = entry;
      if (name === wanted) hit = entry;
    }
    if (!hit) return null;
    if (hit.size >= u32(56)) return follow(hit.start, fat, size, big, hit.size);
    var disk = follow(root.start, fat, size, big, root.size), table = follow(u32(60), fat, size, big, chainLength(u32(60))), mini = [], tv = new DataView(table.buffer);
    for (i = 0; i + 4 <= table.length; i += 4) mini.push(tv.getUint32(i, true));
    return follow(hit.start, mini, small, function (s) { return disk.subarray(s * small, (s + 1) * small); }, hit.size);
  }

  function oldBook(bytes) {
    var b = streamOf(bytes, 'Workbook');
    if (!b) throw new Error(streamOf(bytes, 'EncryptedPackage') ? 'locked' : streamOf(bytes, 'Book') ? 'old' : 'unknown');
    var v = new DataView(b.buffer), u16 = function (p) { return v.getUint16(p, true); }, u32 = function (p) { return v.getUint32(p, true); };
    if (u16(4) !== 0x0600) throw new Error('old');
    var codes = {}, formats = [], sheets = [], strings = [], shift = 0, p, type, len, at;

    for (p = 0; p + 4 <= b.length; p += 4 + len) {
      type = u16(p); len = u16(p + 2); at = p + 4;
      if (type === 0x2F) throw new Error('locked');
      if (type === 0x22) shift = u16(at) ? 1462 : 0;
      else if (type === 0x85 && !b[at + 4] && !b[at + 5]) sheets.push({ at: u32(at), name: text(at + 7, b[at + 6], b[at + 7]) });
      else if (type === 0x41E) codes[u16(at)] = text(at + 4, u16(at + 2), b[at + 4]);
      else if (type === 0xE0) formats.push(u16(at + 2));
      else if (type === 0xFC) strings = shared(p);
      else if (type === 0x0A) break;
    }
    var styles = formats.map(function (id) { return styleOf(id, codes); });
    return sheets.map(function (s) { return { name: s.name, rows: cells(s.at) }; });

    // `flags` sits just before the letters: bit 0 says whether they take one byte or two.
    function text(flagsAt, count, flags) {
      return flags & 1 ? new TextDecoder('utf-16le').decode(b.subarray(flagsAt + 1, flagsAt + 1 + count * 2)) : latin(b.subarray(flagsAt + 1, flagsAt + 1 + count));
    }
    function latin(x) { var s = ''; for (var i = 0; i < x.length; i++) s += String.fromCharCode(x[i]); return s; }

    /** All texts of the book. They run on over many records, and may be cut in the middle of a word. */
    function shared(p) {
      var parts = [], out = [], i = 0, q, total = u32(p + 8);
      parts.push([p + 12, p + 4 + u16(p + 2)]);
      for (q = p + 4 + u16(p + 2); q + 4 <= b.length && u16(q) === 0x3C; q += 4 + u16(q + 2)) parts.push([q + 4, q + 4 + u16(q + 2)]);
      var pos = parts[0][0];
      function more() { if (pos < parts[i][1]) return true; if (i + 1 >= parts.length) return false; pos = parts[++i][0]; return true; }
      function byte() { return more() ? b[pos++] : 0; }
      function word() { var x = byte(); return x | byte() << 8; }
      while (out.length < total && more()) {
        var count = word(), flags = byte(), runs = flags & 8 ? word() : 0, extra = flags & 4 ? word() | word() << 16 : 0, wide = flags & 1, s = '';
        while (count > 0) {
          if (pos >= parts[i][1]) { if (!more()) break; wide = byte() & 1; }
          s += String.fromCharCode(wide ? word() : byte());
          count--;
        }
        for (var skip = runs * 4 + extra; skip > 0; skip--) byte();
        out.push(s);
      }
      return out;
    }

    function cells(start) {
      var rows = [], hidden = [], gone = {}, depth = 0, wait = null;
      for (var p = start; p + 4 <= b.length;) {
        var type = u16(p), len = u16(p + 2), at = p + 4;
        p += 4 + len;
        if (type === 0x809) depth++;
        else if (type === 0x0A) { if (--depth <= 0) break; }
        if (depth !== 1) continue;
        if (type === 0x203) put(at, number(v.getFloat64(at + 6, true), u16(at + 4)));
        else if (type === 0x27E) put(at, number(rk(u32(at + 6)), u16(at + 4)));
        else if (type === 0xBD) for (var i = 0; i < (len - 6) / 6; i++) set(u16(at), u16(at + 2) + i, number(rk(u32(at + 6 + i * 6)), u16(at + 4 + i * 6)));
        else if (type === 0xFD) put(at, strings[u32(at + 6)] || '');
        else if (type === 0x204 || type === 0xD6) put(at, text(at + 8, u16(at + 6), b[at + 8]));
        else if (type === 0x205) put(at, b[at + 7] ? '' : b[at + 6] ? 'TRUE' : 'FALSE');
        else if (type === 0x06) {
          if (u16(at + 12) !== 0xFFFF) put(at, number(v.getFloat64(at + 6, true), u16(at + 4)));
          else if (b[at + 6] === 0) wait = [u16(at), u16(at + 2)];
          else if (b[at + 6] === 1) put(at, b[at + 8] ? 'TRUE' : 'FALSE');
        } else if (type === 0x207 && wait) { var said = text(at + 2, u16(at), b[at + 2]); set(wait[0], wait[1], said); wait = null; }
        else if (type === 0x7D && u16(at + 8) & 1) for (var h = u16(at); h <= u16(at + 2); h++) hidden[h] = true;
        else if (type === 0x208 && u16(at + 12) & 0x20) gone[u16(at)] = true;
      }
      return seen(even(rows).filter(function (r, i) { return !gone[i]; }), hidden);

      function put(at, x) { set(u16(at), u16(at + 2), x); }
      function set(r, c, x) {
        while (rows.length <= r) rows.push([]);
        while (rows[r].length < c) rows[r].push('');
        rows[r][c] = x;
      }
    }
    function number(x, format) { return shown(x, styles[format], shift); }
    // A short form of a number: 30 bits, perhaps to be divided by 100.
    function rk(n) {
      var x;
      if (n & 2) x = n >> 2;
      else { var d = new DataView(new ArrayBuffer(8)); d.setUint32(4, (n & 0xFFFFFFFC) >>> 0, true); x = d.getFloat64(0, true); }
      return n & 1 ? x / 100 : x;
    }
  }

  function htmlRows(html) {
    var out = [];
    html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<tr[\s>][\s\S]*?(?=<tr[\s>]|<\/table|$)/gi, function (row) {
      var cells = [];
      row.replace(/<t[dh](?=[\s>])[^>]*>([\s\S]*?)(?=<t[dh][\s>]|<\/t[dhr]|$)/gi, function (all, body) {
        cells.push(unescape(body.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim());
        return '';
      });
      if (cells.length) out.push(cells);
      return '';
    });
    return out;
  }

  var api = { readExcel: read };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
