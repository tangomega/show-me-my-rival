// loads the parts of the game that run without a browser, and writes pictures
'use strict';
const path = require('path'), fs = require('fs'), zlib = require('zlib'), root = path.resolve(__dirname, '../..');
globalThis.RIVAL = globalThis.RIVAL || {};
for (const f of ['art/palette.js', 'art/pal7.js', 'gfx/cam7.js', 'art/fig7.js']) require(path.join(root, 'src', f));
const { writePNG } = require('../png.js'), rgb = RIVAL.Pal.rgb;
// several pictures (index arrays w x h) on one sheet
exports.sheet = (file, pics, w, h, cols, s = 1) => {
  const rows = Math.ceil(pics.length / cols), W = cols * (w * s + 4), H = rows * (h * s + 4), o = Buffer.alloc(W * H * 4, 255); for (let i = 0; i < W * H; i++) { o[i * 4] = 255; o[i * 4 + 1] = 0; o[i * 4 + 2] = 255; }
  pics.forEach((p, k) => { const X = k % cols * (w * s + 4), Y = (k / cols | 0) * (h * s + 4); for (let y = 0; y < h * s; y++) for (let x = 0; x < w * s; x++) { const c = rgb[p[(y / s | 0) * w + (x / s | 0)]] || [0, 0, 0], q = ((Y + y) * W + X + x) * 4; o[q] = c[0]; o[q + 1] = c[1]; o[q + 2] = c[2]; } });
  writePNG(file, W, H, o);
};
