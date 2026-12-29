// Draws what is under the mask for a few records and poses into a PNG, without a browser.
//   node v2/tools/render_under.js [out.png] [scale]
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.join(__dirname, '..', '..');
globalThis.RIVAL = {};
['src/art/palette.js', 'v2/src/art/draw.js', 'v2/src/art/figure.js', 'v2/src/art/under.js'].forEach(f => require(path.join(root, f)));
const R = globalThis.RIVAL;
function canvas(w, h) {
  const d = Buffer.alloc(w * h * 3), g = { fillStyle: '#000', fillRect(x, y, ww, hh) { const n = parseInt(this.fillStyle.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255; x = Math.round(x); y = Math.round(y);
    for (let j = Math.max(0, y); j < Math.min(h, y + hh); j++) for (let i = Math.max(0, x); i < Math.min(w, x + ww); i++) { const p = (j * w + i) * 3; d[p] = r; d[p + 1] = gg; d[p + 2] = b; } } };
  return { g, d, w, h };
}
function png(c, scale, file) {
  const W = c.w * scale, H = c.h * scale, raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; for (let x = 0; x < W; x++) { const s = ((y / scale | 0) * c.w + (x / scale | 0)) * 3, p = y * (W * 3 + 1) + 1 + x * 3; raw[p] = c.d[s]; raw[p + 1] = c.d[s + 1]; raw[p + 2] = c.d[s + 2]; } }
  const crc = b => { let c2, n = ~0; for (let i = 0; i < b.length; i++) { c2 = (n ^ b[i]) & 255; for (let k = 0; k < 8; k++) c2 = c2 & 1 ? 0xedb88320 ^ (c2 >>> 1) : c2 >>> 1; n = (n >>> 8) ^ c2; } return ~n >>> 0; };
  const chunk = (t, b) => { const l = Buffer.alloc(4); l.writeUInt32BE(b.length); const td = Buffer.concat([Buffer.from(t), b]), cc = Buffer.alloc(4); cc.writeUInt32BE(crc(td)); return Buffer.concat([l, td, cc]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
module.exports = { canvas, png, R };
if (require.main === module) {
  const SIX = [['SSSSSS', 'S'], ['GGGGGG', 'G'], ['FFFFFF', 'F'], ['SFSSFS', 'S'], ['SSSSGS', 'S'], ['SGFGSF', 'F'], ['FFSFSF', 'F'], ['SFSSFS', 'G']];
  const cw = 120, ch = 135, c = canvas(cw * SIX.length, ch * 3);
  R.D.rect(c.g, 0, 0, c.w, c.h, 1);
  SIX.forEach((r, i) => {
    const rec = { endings: r[0].split(''), most: r[1] }, x = i * cw;
    R.D.rect(c.g, x, 124, cw, 1, 4); R.D.rect(c.g, x, ch + 124, cw, 1, 4); R.D.rect(c.g, x, 2 * ch + 124, cw, 1, 4);
    R.Fig.draw(c.g, { who: 'p', pose: 'idle', x: x + 18, y: 124, s: 1, cols: { body: 11, inner: 12, blade: 23, dark: 1 } });
    R.Under.draw(c.g, rec, { x: x + 76, y: 124, flip: true, t: 0.3, still: true });
    R.Under.draw(c.g, rec, { x: x + 76, y: ch + 124, flip: true, t: 0.3, still: true, pose: 'hitS', to: { x: x + 20, y: ch + 80 } });
    R.Fig.draw(c.g, { who: 'p', pose: 'recoil', x: x + 14, y: ch + 124, s: 1, cols: { body: 11, inner: 12, blade: 23, dark: 1 } });
    R.Under.draw(c.g, rec, { x: x + 60, y: 2 * ch + 124, flip: true, t: 0.3, still: true, flat: 10, up: 3.5 });
  });
  const out = process.argv[2] || path.join(__dirname, 'out', 'under.png');
  png(c, +(process.argv[3] || 3), out); console.log(out);
}
