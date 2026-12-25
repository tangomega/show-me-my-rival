// looks at the moves without a browser. node tools/beats/sheet.js <out.png> [move id | 'stances' | 'play'] [place] [zoom]
'use strict';
const path = require('path'), root = path.resolve(__dirname, '../../..');
globalThis.RIVAL = globalThis.RIVAL || {}; const dir = path.join(root, 'v2/src/beats'); if (!RIVAL.Beats) for (const f of require('fs').readdirSync(dir).filter(f => f.endsWith('.js')).sort()) require(path.join(dir, f));
const { writePNG } = require('../../../tools/png.js'), B = RIVAL.Beats;
function sheet(file, pics, w, h, cols, s) {
  const rows = Math.ceil(pics.length / cols), W = cols * (w * s + 4), H = rows * (h * s + 4), o = Buffer.alloc(W * H * 4, 255);
  for (let i = 0; i < W * H; i++) { o[i * 4] = 255; o[i * 4 + 1] = 0; o[i * 4 + 2] = 255; }
  pics.forEach((p, k) => { const X = k % cols * (w * s + 4), Y = (k / cols | 0) * (h * s + 4); for (let y = 0; y < h * s; y++) for (let x = 0; x < w * s; x++) { const c = p.rgb[p.px[(y / s | 0) * w + (x / s | 0)]], q = ((Y + y) * W + X + x) * 4; o[q] = c[0]; o[q + 1] = c[1]; o[q + 2] = c[2]; } });
  writePNG(file, W, H, o);
}
exports.sheet = sheet;
if (require.main === module) {
  const [out, what = 'stances', place = 'paper', zoom = '2'] = process.argv.slice(2), W = 180, H = 150, pics = [], st = B.stage({ W, H, place, form: process.env.FORM });
  const snap = () => { const f = st.frame(); pics.push({ px: Uint8Array.from(f.px), rgb: f.rgb }); };
  if (what === 'stances') { for (const n of ['A', 'B', 'C']) for (const z of ['wide', 'mid', 'close']) { st.setStance(n); st.setSize(z); snap(); } sheet(out, pics, W, H, 3, +zoom); }
  else {
    // every drawing of one move, in the middle size, the winner on the left; then as the game would cut it
    const mv = B.moves.find(m => m.id === what); if (!mv) { console.log('moves:', B.moves.map(m => m.id + ' ' + m.cls + ' ' + m.from + '>' + m.to).join(', ')); process.exit(1); }
    for (const who of (process.argv[6] || 'you').split(',')) for (const f of mv.fr) { const dr = { fx: {}, front: who }; dr[who] = f.W; dr[who === 'you' ? 'he' : 'you'] = f.L; dr.cam = { x: 0, y: 46, z: 0.95 }; if (f.hit) dr.fx.hit = [f.hit[0], f.hit[1], f.hit[2] || 16, f.hit[3] || 0, f.hit[4] || 'cut']; if (f.lines) dr.fx.lines = f.lines; if (f.dust) dr.fx.dust = f.dust; const r = st.render(dr); pics.push({ px: Uint8Array.from(r.px), rgb: r.rgb }); }
    sheet(out, pics, W, H, mv.fr.length, +zoom);
  }
}
