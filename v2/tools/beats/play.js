// plays exchanges through the stage as the game would, and lays every drawing on a sheet. node v2/tools/beats/play.js out.png [place] [H]
'use strict';
const path = require('path'), root = path.resolve(__dirname, '../../..'), dir = path.join(root, 'v2/src/beats');
globalThis.RIVAL = {}; for (const f of require('fs').readdirSync(dir).filter(f => f.endsWith('.js')).sort()) require(path.join(dir, f));
const { sheet } = require('./sheet.js'), B = RIVAL.Beats, [out, place = 'kiln', Hs = '200'] = process.argv.slice(2), W = 180, H = +Hs, st = B.stage({ W, H, place }), pics = [];
const seq = [['S', 'F', 'you', 2], ['G', 'F', 'he', 3], ['G', 'S', 'you', 4], ['S', 'S', 'none', 1], ['F', 'G', 'you', 6], ['F', 'F', 'he', 5], ['S', 'G', 'he', 9]];
let t0 = Date.now(), n = 0, total = 0; const raw = out.endsWith('.rgb') ? require('fs').openSync(out, 'w') : 0, fb = Buffer.alloc(W * H * 3);
const grab = () => { const f = st.frame(); for (let i = 0; i < W * H; i++) { const c = f.rgb[f.px[i]]; fb[i * 3] = c[0]; fb[i * 3 + 1] = c[1]; fb[i * 3 + 2] = c[2]; } require('fs').writeSync(raw, fb); };
for (const [you, he, won, weight] of seq) {
  const r = st.play({ you, he, won, weight }); total += r.sec; let last = -1; console.log(you, he, won, r.moves.join('+'), r.sec.toFixed(2), r.cues.map(c => c.name + '@' + c.t.toFixed(2)).join(' '));
  for (let t = 0, k = 0; t < r.sec + (raw ? 0.7 : 0.05); t += 1 / 60, k++) { st.update(1 / 60); if (raw && k % 2 === 0) grab(); const d = st.drawn(), f = st.frame(); if (st.drawn() !== d) { pics.push({ px: Uint8Array.from(f.px), rgb: f.rgb }); n++; } }
}
console.log(n, 'drawings in', total.toFixed(1), 's of fight;', ((Date.now() - t0) / n).toFixed(2), 'ms a drawing here');
if (!raw) sheet(out, pics, W, H, 10, 1);
