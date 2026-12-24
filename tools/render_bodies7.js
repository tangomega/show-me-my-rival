// Dev-only: contact sheets of the seventh fight's bodies (ART7.md, "Bodies"), without a browser.
//   node tools/render_bodies7.js <id> [clips|all|stand|acro] [scale]     every key frame -> <OUT>/<id>_<clips>.png   (cloth as it hangs in a still)
//   node tools/render_bodies7.js <id> live <clip>[:x speed[:y speed]] [ms] [scale]   the clip played in real time, one picture every ms (default 33), live cloth and all
//   node tools/render_bodies7.js <id> sil [height]            stances in black at that many pixels tall (default 100): can you tell them apart?
//   node tools/render_bodies7.js <id> bench                   milliseconds per frame, pose to pixels
//   node tools/render_bodies7.js <id> pair <other id> <its clip>:<his clip>:<distance>[:1 = the other on top][,...] [scale]   the two of them face to face, every key; prints how far hand and hand are apart. ALONE=<height>: black, for the silhouette
//   node tools/render_bodies7.js <id> slide <clip> <units a second>     does the foot on the floor stay where it is?
//   OUT=/tmp/x  MASK=mourner  BG=night|light  FLIP=1
'use strict';
const path = require('path'), fs = require('fs'), src = path.join(__dirname, '..', 'src');
const { writePNG } = require('./png.js');
globalThis.RIVAL = globalThis.RIVAL || {};
['core/rng', 'art/palette', 'art/pix', 'art/sprites', 'art/pal7', 'art/rig7', 'art/poses7'].forEach(f => require(path.join(src, f + '.js')));
fs.readdirSync(path.join(src, 'art')).filter(f => /^body7_.*\.js$/.test(f)).forEach(f => require(path.join(src, 'art', f)));
const R = RIVAL, G = R.Rig7, [id, cmd = 'stand', a2, a3, a4] = process.argv.slice(2), OUT = process.env.OUT || path.join(__dirname, 'out', 'bodies7');
if (!G.BODY[id]) { console.log('bodies:', Object.keys(G.BODY).join(' ')); process.exit(1); }
const STAND = ['idle', 'tell_S', 'tell_G', 'tell_F', 'strike', 'guard', 'feint', 'hit', 'stagger', 'clash', 'death', 'taunt2', 'victory', 'taunt'], ACRO = ['dash', 'leap', 'air', 'fall', 'land', 'spin', 'slash2', 'thrust', 'parry', 'lock', 'launch', 'tumble', 'skid', 'kneel', 'rise', 'bow', 'sheathe', 'iai', 'unmask'];
const BG = process.env.BG === 'light' ? [150, 150, 160] : [38, 40, 62];
// cells: { d, w, h, ox, oy } -> rows, every cell cut to the same window around the feet
function sheet(file, rows, scale, solid) {
  let l = 0, r = 0, t = 0, b = 0; rows.forEach(q => q.forEach(c => { l = Math.min(l, c.ox); r = Math.max(r, c.ox + c.w); t = Math.min(t, c.oy); b = Math.max(b, c.oy + c.h); }));
  const cw = r - l + 4, ch = b - t + 6, cols = Math.max(...rows.map(q => q.length)), W = cw * cols * scale, H = ch * rows.length * scale, o = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) { const y = Math.floor(i / W / scale) % ch, c = y === -t + 4 ? [70, 70, 100] : BG; o[i * 4] = c[0]; o[i * 4 + 1] = c[1]; o[i * 4 + 2] = c[2]; o[i * 4 + 3] = 255; }
  rows.forEach((q, j) => q.forEach((c, k) => { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const v = c.d[y * c.w + x]; if (!v) continue; const p = solid ? solid : R.Pal.rgb[v], X = (k * cw + 2 + c.ox - l + x) * scale, Y = (j * ch + 4 + c.oy - t + y) * scale; for (let a = 0; a < scale; a++) for (let e = 0; e < scale; e++) { const z = ((Y + a) * W + X + e) * 4; o[z] = p[0]; o[z + 1] = p[1]; o[z + 2] = p[2]; } } }));
  fs.mkdirSync(OUT, { recursive: true }); file = path.join(OUT, file); writePNG(file, W, H, o); console.log(file, W + 'x' + H);
}
const grab = s => { const w = s.x1 - s.x0 + 1, h = s.y1 - s.y0 + 1; return { d: s.ix.slice(0, w * h), w, h, ox: s.x0 - G.X0, oy: s.y0 - G.Y0 }; };
function actor(clip, x) { const d = R.Art.anim(id, clip); return { who: id, clip, def: d, t: 0, f0: 0, f1: d.n - 1, seg: 0, rate: 1, pre: 0, x: x || 0, y: 0, flip: !!process.env.FLIP, hurt: 0, mask: process.env.MASK || null, white: 0, alpha: 1 }; }
if (cmd === 'live') {
  const row = []; let ck = 1, a = actor('idle'); const every = +a3 || 33, [clip0, vx = 0, vy = 0] = a2.split(':');
  for (let i = 0; i < 60; i++) { ck += 1 / 60; a.t += 16.67; G.advance(a, ck); }
  for (const clip of clip0.split('+')) { const d = R.Art.anim(id, clip); Object.assign(a, { clip, def: d, t: 0, f0: 0, f1: d.n - 1 }); if (/hit|launch|stagger/.test(clip)) a.hurt = 0.09;
    for (let t = 0, nx = 0; t < Math.max(d.total, 300) + 60; t += 1000 / 60) { a.t = t; a.x += vx / 60; a.y -= vy / 60; ck += 1 / 60; a.hurt -= 1 / 60; G.advance(a, ck); if (t >= nx) { row.push(grab(G.stateOf(a))); nx += every; } } }
  const rows = []; while (row.length) rows.push(row.splice(0, 7)); sheet(id + '_live_' + clip0.replace(/\+/g, '_') + '.png', rows, +a4 || 2);
} else if (cmd === 'sil') {
  const s = [['idle', 0], ['tell_S', 3], ['tell_G', 3], ['tell_F', 3], ['strike', 3], ['guard', 1]].map(q => G.still(id, q[0], q[1])); sheet(id + '_sil.png', [s], 1, [8, 8, 12]); sheet(id + '_sil2.png', [s], 3, [8, 8, 12]);
} else if (cmd === 'pair') {
  const rows = [], at = (who, c, f) => { const K = G.K; G.still(who, c, f); G.solve(G.posesOf(who, c)[f], G.BODY[who]); const q = {}; for (const n of ['handF', 'hand', 'el', 'elF', 'hip', 'mid', 'neck']) q[n] = [K[n][0], K[n][1]]; return q; };
  for (const t of a3.split(',')) { const [ca, cb, dd, top] = t.split(':'), D = +dd, n = R.Art.anim(id, ca).n, row = [], gaps = [];
    for (let f = 0; f < n; f++) {
      const A = G.still(id, ca, f), B = G.still(a2, cb, f), x0 = Math.min(A.ox, D * 2 - B.ox - B.w), x1 = Math.max(A.ox + A.w, D * 2 - B.ox), y0 = Math.min(A.oy, B.oy), y1 = Math.max(A.oy + A.h, B.oy + B.h), w = x1 - x0, h = y1 - y0, d = new Uint8Array(w * h);
      const put = (q, X, flip) => { for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const v = q.d[y * q.w + (flip ? q.w - 1 - x : x)]; if (v) d[(y + q.oy - y0) * w + x + X - x0] = v; } };
      if (top) put(A, A.ox, false); put(B, D * 2 - B.ox - B.w, true); if (!top) put(A, A.ox, false); row.push({ d, w, h, ox: x0, oy: y0 });
      const a = at(id, ca, f), b = at(a2, cb, f), h1 = a.handF, w1 = p => [D - p[0], p[1]], ds = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]).toFixed(1);
      gaps.push(f + ': wrist ' + ds(h1, w1(b.hand)) + ' hand ' + ds(h1, w1(b.handF)) + ' back ' + ds(h1, w1([(b.hip[0] * 0.4 + b.neck[0] * 0.6), b.hip[1] * 0.4 + b.neck[1] * 0.6])));
    } console.log(ca, cb, D, gaps.join(' | ')); while (row.length) rows.push(row.splice(0, 7)); }
  sheet(id + '_' + a2 + '_' + a3.replace(/[:,]/g, '_').slice(0, 40) + '.png', rows, +a4 || 2, process.env.ALONE ? [8, 8, 12] : 0);
} else if (cmd === 'slide') {
  const a = actor(a2), v = +a3, K = G.K; let ck = 1, last = null, lo = 0, hi = 0, worst = 0;
  for (let i = 0; i < 150; i++) { ck += 1 / 60; a.t += 1000 / 60; a.x += v / 60; G.advance(a, ck); const w = a.t % a.def.total < a.def.total / 2 ? 0 : 1, x = a.x + (w ? K.ftF : K.ft)[0]; if (last === null || w !== last) { lo = hi = x; last = w; } lo = Math.min(lo, x); hi = Math.max(hi, x); if (i > 30) worst = Math.max(worst, hi - lo); } console.log(id, a2, v + ' units/s: the foot on the floor wanders', worst.toFixed(2), 'units');
} else if (cmd === 'bench') {
  let ck = 1, n = 0, t0 = 0, worst = 0; const a = actor('idle');
  for (let k = 0; k < 6; k++) for (const c of STAND.concat(ACRO)) { const d = R.Art.anim(id, c); if (!d) continue; a.clip = c; a.def = d; a.f1 = d.n - 1; if (k === 1 && !t0) t0 = performance.now(); for (let t = 0; t < 300; t += 16.7) { const q = performance.now(); ck += 1 / 60; a.t = t; a.x += 2; G.advance(a, ck); if (k > 2) worst = Math.max(worst, performance.now() - q); if (k) n++; } }
  console.log('live ms/frame', ((performance.now() - t0) / n).toFixed(3), 'worst', worst.toFixed(2)); t0 = performance.now(); n = 0; for (const c of STAND) { const d = R.Art.anim(id, c); for (let f = 0; f < d.n; f++, n++) G.still(id, c, f); } console.log('still ms', ((performance.now() - t0) / n).toFixed(2));
} else {
  const list = cmd === 'all' ? STAND.concat(ACRO) : cmd === 'stand' ? STAND : cmd === 'acro' ? ACRO : cmd.split(',');
  const rows = []; for (const c of list) { const d = R.Art.anim(id, c); if (!d) continue; const q = []; for (let f = 0; f < d.n; f++) q.push(G.still(id, c, f, process.env.MASK)); while (q.length) rows.push(q.splice(0, 7)); }
  sheet(id + '_' + (list.length > 3 ? cmd.replace(/,/g, '_').slice(0, 40) : list.join('_')) + '.png', rows, +a2 || 2);
}
