// The smallest picture for the page: gray tones (4 or 8 bits) or a palette, as base64
'use strict';
const zlib = require('zlib'), CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
module.exports = function (d, w, h, colors) {
  const deep = d.some(v => v > 15), bpl = deep ? w : (w + 1) >> 1, row = j => { const o = Buffer.alloc(bpl); for (let i = 0; i < w; i++) if (deep) o[i] = d[j * w + i]; else o[i >> 1] |= d[j * w + i] << (i & 1 ? 0 : 4); return o; };
  let best = null;
  for (const f of [0, 1, 2, 4]) {
    const l = []; let up = Buffer.alloc(bpl);
    for (let j = 0; j < h; j++) {
      const r = row(j), o = Buffer.alloc(bpl + 1); o[0] = f;
      for (let i = 0; i < bpl; i++) { const a = i ? r[i - 1] : 0, b = up[i], c = i ? up[i - 1] : 0, q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); o[i + 1] = r[i] - (f === 0 ? 0 : f === 1 ? a : f === 2 ? b : pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      l.push(o); up = r;
    }
    for (const strategy of [0, 1, 2]) { const z = zlib.deflateSync(Buffer.concat(l), { level: 9, memLevel: 9, strategy }); if (!best || z.length < best.length) best = z; }
  }
  const chunk = (t, b) => { const x = Buffer.concat([Buffer.from(t), b]), o = Buffer.alloc(b.length + 12); let c = 0xffffffff; for (const v of x) c = CRC[(c ^ v) & 255] ^ (c >>> 8); o.writeUInt32BE(b.length, 0); x.copy(o, 4); o.writeUInt32BE((c ^ 0xffffffff) >>> 0, b.length + 8); return o; };
  const H = Buffer.alloc(13); H.writeUInt32BE(w, 0); H.writeUInt32BE(h, 4); H[8] = deep ? 8 : 4; H[9] = colors ? 3 : 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', H)].concat(colors ? [chunk('PLTE', Buffer.from(colors.flat()))] : [], [chunk('IDAT', best), chunk('IEND', Buffer.alloc(0))])).toString('base64');
};
