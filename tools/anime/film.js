// node film.js sheet out.png [every n-th frame] [shots a,b,c] [columns] [scale]   |   node film.js raw out.rgb [scale]   |   node film.js times
'use strict';
const L = require('./load.js'), fs = require('fs'), R = RIVAL, M = Math, F7 = R.Fig7, Q = R.Pal.R7, N = Q.night, field = require('./field.js'), ui = require('./ui.js'), D = require('./duel.js'), W = 180, H = 390;
const c = R.Cam7.create(W, H), [cmd, out, p1, p2, p3, p4] = process.argv.slice(2), only = p2 ? p2.split(',') : null;
const INNER = []; { const r = R.Pal.rgb, near = q => { let b = 1, d = 1e9; r.forEach((k, i) => { if (!k) return; const e = (k[0] - q[0]) ** 2 + (k[1] - q[1]) ** 2 + (k[2] - q[2]) ** 2; if (e < d) { d = e; b = i; } }); return b; }; r.forEach((k, i) => { INNER[i] = k ? near(k.map(v => v * 0.36)) : 0; }); }
let start = 0; for (const s of D.shots) { s.start = start; start += s.n; }
if (cmd === 'times') { for (const s of D.shots) console.log(s.id, s.start, (s.start / 24).toFixed(2)); console.log('end', (start / 24).toFixed(2)); process.exit(); }
const posed = (k, f) => typeof k === 'function' ? k(f) : D.at(k, f), val = (v, f) => typeof v === 'function' ? v(f) : v;
function* frames(s) {
  const A = F7.make('ash'), B = F7.make('spared'), who = { A, B }; B.crack0 = D.shots.indexOf(s) > D.shots.findIndex(q => q.id === 'answer') ? 0.55 : 0; let shown = null, last = -1;
  const wind = f => (a, t) => { const o = env(s, f), w = field.push(o, a[0], a[2]); return [w[0] * 16, 0, w[1] * 16 + 14 * M.sin(t * 3)]; }, set = f => { A.set(posed(s.A, f)); B.set(posed(s.B, f)); };
  if (s.heavy) A.cape.top = B.cape.top = 2.6;
  if (s.bareA) { A.bare = true; A.P.cl = 1; }
  for (let i = -26; i < 0; i++) { set(s.pre ? M.max(-10, i) : 0); A.cloth(1 / 24, wind(0), 0); B.cloth(1 / 24, wind(0), 0); }
  for (let f = 0; f < s.n; f++) {
    const on = s.ones && f >= s.ones[0] && f < s.ones[1] ? 1 : s.on, g = M.floor(f / on) * on; set(f);
    if (s.loose !== undefined && f >= s.loose) { B.cape.free = true; A.bare = f >= s.loose + 10; if (f >= s.loose + 10) A.cape.free = true; }
    A.cloth(1 / 24, wind(f), 0); B.cloth(1 / 24, wind(f), 0);
    if (g !== last || s.ui) { last = g; set(g); shown = paint(s, g, f, A, B, who); } yield shown;
  }
}
function env(s, f) { return { hour: s.hour, sun: val(s.sun, f), t: f, ev: s.ev, still: s.still ? s.still(f) : 0, lean: s.lean ? s.lean(f) : null, clear: s.clear, dark: s.dark, cut: s.cut, cutv: s.cutv }; }
function paint(s, f, raw, A, B, who) {
  const H7 = field.HOUR[s.hour], cam = s.cam(f); c.begin(cam, H7.light);
  if (s.special === 'cross') return cross(s, f, A, B);
  field.paint(c, env(s, f)); B.crack = val(s.crack, f) ?? B.crack0; B.mask = !s.bareface || f < s.bareface; A.draw(c); B.draw(c); if (s.add) s.add(c, f, B);
  for (const [w, a, b] of s.trail || []) if (f >= a && f <= b) { const l = []; for (let i = 0; i <= 14; i++) { const q = who[w], keep = q.P; q.set(posed(s[w], f - 2.2 * (1 - i / 14))); l.push([q.J.root, q.J.tip]); if (i === 14) q.set(keep); } F7.trail(c, l, w === 'A' ? [Q.steel[2], Q.steel[4], Q.bone[5]] : [R.Pal.C.parchment, Q.bone[4], Q.bone[5]], 902, 0.5); }
  c.end(N[0], INNER); if (s.fx) s.fx(c, f, B);
  if (s.tell) { const [t, a, m, b] = s.tell, k = M.max(0, raw - a), up = raw < a ? 0 : raw > b + 7 ? M.max(0, 1 - (raw - b - 7) / 4) : M.min(1, k / 5); if (up > 0) ui.choice(c, raw > b + 7 ? null : t, raw >= b ? m : null, M.round(up * 5) / 5); }
  return new Uint8Array(c.px);
}
// the one impact drawing: two bodies and one line, in two colours
function cross(s, f, A, B) {
  const inv = f >= 3, bg = inv ? N[0] : Q.bone[5], fg = inv ? Q.bone[5] : N[0]; if (f < 9) { A.draw(c); B.draw(c); } const id = new Uint16Array(c.id); c.px.fill(bg); for (let i = 0; i < id.length; i++) if (id[i]) { const b = id[i] % 40; c.px[i] = fg; if (inv && f < 5 && id[i] < 80) c.px[i] = Q.ember[2]; }
  const y = 176, w = f < 3 ? 9 : f < 5 ? 14 : f < 9 ? 5 : 1; for (let x = 0; x < W; x++) { const k = w * (0.35 + 0.65 * M.sin((x + 8) / 196 * M.PI)), yy = y - (x - 90) * 0.07; for (let j = M.round(yy - k / 2); j <= M.round(yy + k / 2); j++) ui.set(c, x, j, f >= 9 ? Q.gold[5] : f < 3 ? Q.ember[2] : bg === N[0] ? Q.gold[5] : Q.ember[2]); }
  return new Uint8Array(c.px);
}
const t0 = Date.now();
if (cmd === 'sheet') { const ev = +p1 || 4, pics = []; for (const s of D.shots) { if (only && !only.includes(s.id)) continue; let f = 0; for (const p of frames(s)) { if (f++ % ev === 0) pics.push(p); } } L.sheet(out, pics, W, H, +p3 || 10, +p4 || 1); console.log(pics.length, 'pictures', Date.now() - t0, 'ms'); }
else if (cmd === 'raw') { const S = +p1 || 4, fd = fs.openSync(out, 'w'), rgb = R.Pal.rgb, list = only ? D.shots.filter(s => only.includes(s.id)) : D.shots; for (const s of list) for (const p of frames(s)) { const b = Buffer.alloc(W * H * 3); for (let i = 0; i < p.length; i++) { const q = rgb[p[i]] || [0, 0, 0]; b[i * 3] = q[0]; b[i * 3 + 1] = q[1]; b[i * 3 + 2] = q[2]; } fs.writeSync(fd, b); } fs.closeSync(fd); console.log(start, 'frames', Date.now() - t0, 'ms'); }
