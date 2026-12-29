// looks at the places of fight 7 without a browser.
//   node v2/tools/beats/places7.js arenas out.png          the four arenas, whole and after one, two and three slips
//   node v2/tools/beats/places7.js rooms out.png [form]    each room standing in one arena, half of each
//   node v2/tools/beats/places7.js slip out.png [form] [room]   every drawing of one slip: the blow, the tear, the fight in two places, the closing
//   node v2/tools/beats/places7.js film out.rgb [form]     a fight with three slips as raw rgb24 frames, 30 a second (180 x 240)
'use strict';
const path = require('path'), fs = require('fs'), root = path.resolve(__dirname, '../../..'), dir = path.join(root, 'v2/src/beats');
globalThis.RIVAL = globalThis.RIVAL || {}; for (const f of fs.readdirSync(dir).sort()) if (f.endsWith('.js')) require(path.join(dir, f));
const { sheet } = require('./sheet.js'), B = RIVAL.Beats, P = RIVAL.Places7, W = 180, H = 240;
const [what = 'arenas', out = '/tmp/places7.png', form = 'duel', room = 'bell'] = process.argv.slice(2);
const snap = (st, pics) => { const f = st.frame(); pics.push({ px: Uint8Array.from(f.px), rgb: f.rgb }); };
const run = (st, sec, each) => { for (let t = 0; t < sec; t += 1 / 60) { st.update(1 / 60); if (each) each(); } };
const pics = [];
if (what === 'arenas') {
  for (const f of P.forms) for (let n = 0; n < 4; n++) { const place = P.arena(f, { broken: n }), st = B.stage({ W, H, place }); st.setSize(n % 2 ? 'mid' : 'wide'); snap(st, pics); }
  sheet(out, pics, W, H, 4, 2);
} else if (what === 'rooms') {
  for (const r of P.rooms) for (const z of ['wide', 'mid']) {
    const place = P.arena(form), st = B.stage({ W, H, place }); st.setSize(z);
    if (r === 'moon') place.moon(true); else { place.slip(r, { x: 6, y: 44, ang: 74, side: 1 }); run(st, 0.5); }
    snap(st, pics);
  }
  sheet(out, pics, W, H, 4, 2);
} else if (what === 'slip') {
  const place = P.arena(form), st = B.stage({ W, H, place }); let d = -1;
  const each = () => { st.frame(); if (st.drawn() !== d) { d = st.drawn(); snap(st, pics); } };
  const r = st.play({ you: 'S', he: 'F', won: 'you', weight: 4 }), hit = r.cues.find(c => c.name === 'hit').t;
  run(st, hit, each); place.slip(room, { x: 14, y: 46, ang: 70, side: 1 }); run(st, r.sec - hit + 0.3, each);
  const r2 = st.play({ you: 'G', he: 'F', won: 'he', weight: 3 }); run(st, r2.sec + 0.2, each);
  place.close(); run(st, 0.6, each);
  sheet(out, pics, W, H, 8, 1);
} else if (what === 'film') {
  const place = P.arena(form), st = B.stage({ W, H, place }), fd = fs.openSync(out, 'w'), fb = Buffer.alloc(W * H * 3); let k = 0;
  const each = () => { if (k++ % 2) return; const f = st.frame(); for (let i = 0; i < W * H; i++) { const c = f.rgb[f.px[i]]; fb[i * 3] = c[0]; fb[i * 3 + 1] = c[1]; fb[i * 3 + 2] = c[2]; } fs.writeSync(fd, fb); };
  const seq = [['S', 'F', 'you', 2, null], ['G', 'S', 'you', 4, 'bell'], ['G', 'F', 'he', 3, null], ['F', 'G', 'you', 5, 'close'], ['S', 'G', 'he', 3, 'feast'], ['F', 'S', 'he', 4, null], ['S', 'F', 'you', 6, 'close'], ['G', 'S', 'you', 5, 'nave'], ['F', 'F', 'none', 1, null], ['S', 'F', 'you', 9, 'close']];
  run(st, 0.8, each);
  for (const [you, he, won, weight, ev] of seq) {
    const r = st.play({ you, he, won, weight }), c = r.cues.find(q => q.name === 'hit'), hit = c ? c.t : r.sec / 2, s = st.state;
    run(st, hit, each);
    if (ev === 'close') place.close(); else if (ev) place.slip(ev, { x: (won === 'you') === s.youLeft ? 12 : -12, y: 46, ang: 64 + (weight * 7) % 30, side: s.youLeft ? 1 : -1 });
    run(st, r.sec - hit + 0.9, each);
  }
  run(st, 1.2, each); fs.closeSync(fd); console.log(k >> 1, 'frames');
}
