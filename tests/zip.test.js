const test = require('node:test'), assert = require('node:assert/strict'), zlib = require('zlib');
const { zip } = require('../src/zip.js');

test('the files come out of the zip as they went in', async () => {
  const files = [{ name: 'سالم.png', data: new Uint8Array([1, 2, 3, 250]) }, { name: 'مريم (2).png', data: new Uint8Array(70000).fill(9) }];
  const b = Buffer.from(await zip(files).arrayBuffer()), end = b.length - 22; assert.equal(b.readUInt32LE(end), 0x06054b50); assert.equal(b.readUInt16LE(end + 10), 2);
  let p = b.readUInt32LE(end + 16);
  for (const f of files) {
    const n = b.readUInt16LE(p + 28), at = b.readUInt32LE(p + 42), size = b.readUInt32LE(p + 24); assert.equal(b.toString('utf8', p + 46, p + 46 + n), f.name); assert.ok(b.readUInt16LE(p + 8) & 0x800, 'the name is marked as UTF-8');
    const start = at + 30 + b.readUInt16LE(at + 26) + b.readUInt16LE(at + 28), data = b.subarray(start, start + size); assert.deepEqual(new Uint8Array(data), f.data);
    if (zlib.crc32) assert.equal(b.readUInt32LE(p + 16), zlib.crc32(data));
    p += 46 + n;
  }
});
