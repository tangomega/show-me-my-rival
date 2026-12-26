// SHOW ME MY RIVAL 2.0 - the Fever Ward: its name, words and options, and its place. A long ward, seen down its length: ten wet sheets on lines one behind the other, and behind the last a door that is a slit of white.
// The cloth is worked out pixel by pixel for every picture (paint() below), so it sways, bulges, tears and falls as cloth; nothing of it is a finished drawing. Whoever would leave now has the light of the door on his side.
//
// ---- S.o, WHAT MOVES MAY CHANGE
//   sheets 10..0      what the rule says still hangs; hit() sets it in the moment of the blow. If the move has torn one, that is the one; if not, the place lets one come down itself a moment later. If a move has torn more than one, the lines bring the others back when it is over
//   lean -1..1        eased to leanT: -1 the light is on the left (you), 1 on the right (he), 0 it stands between you
//   veil 0..1         eased to veilT: how far the sheets BEFORE the bodies are drawn across the picture. Rest 0.15. 1: nothing is seen but feet under the hems.     veilNow: true  no easing     veilV  how fast (default 7)
//   rip { x, how, dx } the same as tear() below; it is null again at once
//   wrap { who: 'p' | 'r', k 0..1 }     a wet sheet wound round that body, drawn before it, its end trails. Over 0.75 the head is in it too
//   bulge { x, y, r, mask }     a form pushes into the cloth from behind (y up is negative, r its half width). With veil up it is in the sheet before the bodies, otherwise in those behind.  mask: true  a face is pressed in it
//   swing 0..         more sway for a moment, falls back by itself     door 0..1  how far it is open     dusk 0..1  the light of the door goes (betray)     bare 1  nobody hangs or tears by itself
//   feet { x, s, crutch, d }     bare black feet that go by under the hems of the sheets behind (x world, s depth 0.6 .. 1, they walk as x changes)
//   bed { x, v, front, white }   the iron bed: it rolls by itself with v (units a second) and stops; white 0..1 a sheet lies on it     null: none
//   end null | 'door' | 'dead', leaver 'p' | 'r'  (before the move)     lost, lostP 0..1  what he and you have lost     quiet 1  the place makes no sound
// ---- R.Fort.fever
//   .tear(S, x, how, dx)   the sheet nearest to x comes down. how 'fall' peg by peg | 'pull' dragged off to dx | 'cut' slantwise, a rag stays on the line | 'run' the body that is nearest takes it along.  -> the sheet { x, t }
//   .hang(S, n)   n of them hang again: they come along the lines     .heap(S, x, w)  a white heap on the floor     .up()  how many hang     .bed(g, x, y, white)  the bed as a thing for S.fx lists (x, y on the screen)
//   .cloth(g, x0, y0, x1, y1, w, sag)   a strip of wet cloth between two points on the screen, w thick, for S.fx lists: what is pulled, wrung, thrown, wound round an arm
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, cl = H.cl, h = R.Grit.h, W = 180, EYE = 45, LINE = 168, REST = 0.15, CLEAR = 255;
  var A = null, ST = null, T = null, FT = null, BH = 0, CV = null, CG = null, DAT = null, U32 = null, KEY = '', TONES = {}, FC = null, FCG = null, FD = null, FU = null, PH = null;
  function sfx(o, n, p, v) { if (!o.quiet) H.sfx(n, p, v); }

  // ------------------------------------------------------------------ the ten. s depth (1 is where you stand), x and w in units of that depth, hem how high it ends, pri: the higher the later it falls by itself
  var LIST = [[0.34, -2, 44, 4, 900], [0.44, -76, 44, 8, 70], [0.46, 74, 42, 14, 75], [0.58, 26, 40, 8, 12], [0.68, -86, 34, 18, 4], [0.76, 86, 33, 10, 0], [0.86, -26, 27, 24, 20], [1.2, -1, 52, 13, 40], [1.25, 1, 52, 18, 42], [1.12, 0, 74, 13, 300]];
  function fresh() {
    A = { t: -1, age: 0, sh: LIST.map(function (q, i) { return { i: i, s: q[0], x: q[1], w: q[2], hem: q[3], pri: q[4], front: i > 6 ? i - 6 : 0, up: true, f: -1, how: '', dx: 0, off: 0, slide: 0, rag: 0, seed: i * 37 + 11, nf: (1.5 + h(i, 3, 5) * 0.9) * (i > 6 ? 1.7 : 1), tilt: [2, -7, 6, 5, -8, 9, -4, 7, -6, 3][i] }; }), heap: [], due: 0, hist: [], step: 0, fx: 0, breath: 3, drops: [] };
  }
  fresh();
  function up() { for (var i = 0, n = 0; i < 10; i++) if (A.sh[i].up) n++; return n; }
  function wx(q) { return q.front ? (ST ? ST.st.cam.foc : 180) + [0, -44, 44, 0][q.front] : 180 + q.x * q.s; }
  function pick(x) { var b = null, c = 1e9, i, q, d; for (i = 0; i < 10; i++) { q = A.sh[i]; if (!q.up) continue; d = x === undefined ? q.pri : M.max(0, M.abs(x - wx(q)) - q.w * q.s * 0.6) + q.pri; if (d < c) { c = d; b = q; } } return b; }
  function tear(S, x, how, dx) {
    var q = pick(x), o = S.o, d, a; if (!q) return null; q.up = false; q.f = 0; q.how = how || 'fall'; q.dx = dx === undefined ? (h(q.i, A.age * 9 | 0, 6) - 0.5) * 24 : dx; q.dir = q.dx < 0 ? -1 : 1; q.off = 0; q.cut = how === 'cut' ? 46 + h(q.i, 2, 7) * 20 : 0; q.rag = how === 'cut' ? 2 : 1; A.due = 0; q.x1 = x;
    if (how === 'run') { d = S.P.hidden ? 1e9 : M.abs(S.P.x - x); a = S.V.hidden ? 1e9 : M.abs(S.V.x - x); q.who = d < a ? S.P : S.V; }
    sfx(o, 'curtain', how === 'pull' ? 1.25 : 0.8, 0.8); sfx(o, how === 'cut' ? 'cut_big' : 'yank', how === 'cut' ? 1.3 : 0.55, 0.5); o.swing = M.max(o.swing || 0, 0.7); return q;
  }
  function hang(S, n) { var i, q, k = up(), l = A.sh.slice().sort(function (a, b) { return b.pri - a.pri; }); for (i = 0; i < 10 && k < n; i++) { q = l[i]; if (q.up) continue; q.up = true; q.f = -1; q.slide = 1 + k * 0.08; q.rag = 0; k++; } if (S && n) sfx(S.o, 'curtain', 0.6, 0.6); }
  function heap(S, x, w, s, front) { A.heap.push({ x: x, w: w || 24, s: s || 0.9, t: 0, n: A.heap.length * 13 + 3 + (A.age * 7 | 0), front: front }); if (A.heap.length > 14) A.heap.shift(); }

  // ------------------------------------------------------------------ what moves by itself
  function ease(o, k, v, dt) { var d = o[k + 'T'] - o[k]; if (d) o[k] = M.abs(d) < 0.004 ? o[k + 'T'] : o[k] + d * M.min(1, dt * v); }
  function step(o, t) {
    var dt = t - A.t, i, q, x, g, b = o.bed, a, S = ST; if (dt === 0) return; if (dt < 0 || dt > 0.3) dt = 0.016; A.t = t; A.age += dt;
    ease(o, 'lean', 2.6, dt); if (o.veilNow) o.veil = o.veilT; else ease(o, 'veil', o.veilV || 7, dt); if (o.swing > 0) o.swing = M.max(0, o.swing - dt * (0.35 + o.swing * 0.5));
    if (o.rip && S) { q = o.rip; o.rip = null; tear(S, q.x, q.how, q.dx); }
    if (A.due > 0 && (A.due -= dt) <= 0 && S && !o.bare && up() > o.sheets) { tear(S, A.dueX, 'fall'); if (up() > o.sheets) A.due = 0.12; }
    for (i = 0; i < 10; i++) {
      q = A.sh[i]; if (q.slide > 0) q.slide = M.max(0, q.slide - dt * 1.7); if (q.f < 0) continue; q.f += dt;
      if (q.how === 'run' && q.f < 0.75) { x = (q.who.x - (q.front ? wx(q) : q.x1)) / q.s; q.off += (x - q.off) * M.min(1, dt * 16); q.dir = q.who.x < q.x1 ? -1 : 1; } else if (q.how === 'pull') q.off = q.dx * (1 - M.pow(1 - M.min(1, q.f / 0.5), 2));
      if (q.f > (q.how === 'run' ? 1.35 : 1.05)) { q.f = -1; heap(S, q.front ? wx(q) + q.off * q.s : 180 + (180 + q.x * q.s - 180) * 1.12 + q.off * 0.98, 21 + 8 * h(q.i, 1, 4), q.front ? 1.2 : 0.95, !!q.front); sfx(o, 'splash', 0.55, 0.35); }
    }
    for (i = A.heap.length - 1; i >= 0; i--) { q = A.heap[i]; q.t += dt; if (q.front && q.t > 7) A.heap.splice(i, 1); }
    if (b && b.v) { b.x += b.v * dt; g = 60 * dt; b.v = M.abs(b.v) <= g ? 0 : b.v - (b.v < 0 ? -g : g); A.roll = (A.roll || 0) + M.abs(b.v) * dt; if (A.roll > 11) { A.roll = 0; sfx(o, 'tick_low', 0.7 + M.abs(b.v) / 400, 0.4); sfx(o, 'clank', 1.5, 0.08); } }
    if (o.wrap && S) { a = o.wrap.who === 'r' ? S.V : S.P; A.hist.unshift([a.x, a.y]); if (A.hist.length > 26) A.hist.pop(); } else A.hist.length = 0;
    if (o.feet) { x = M.floor(o.feet.x / 9); if (x !== A.step) { A.step = x; if (o.feet.crutch && x & 1) sfx(o, 'stone', 1.25, 0.45); else sfx(o, 'step', 0.55, 0.4); } }
    if ((A.breath -= dt) < 0) { A.breath = 2.6 + 3 * M.random(); sfx(o, M.random() < 0.6 ? 'curtain' : 'gust', 0.42 + M.random() * 0.15, 0.12); }      // the ward breathes
    if (A.drops.length < 9 && M.random() < dt * 7) { q = A.sh[M.random() * 10 | 0]; if (q.up && !q.slide) A.drops.push({ q: q, u: M.random() * 1.8 - 0.9, t: 0 }); }
    for (i = A.drops.length - 1; i >= 0; i--) if ((A.drops[i].t += dt) > 0.34) A.drops.splice(i, 1);
  }

  // ------------------------------------------------------------------ painting. A buffer of tones 0..6; FT the same for what hangs before the bodies
  function buffers(n) { if (BH === n) return; BH = n; T = new Uint8Array(W * n); FT = new Uint8Array(W * n); CV = document.createElement('canvas'); CV.width = W; CV.height = n; CG = CV.getContext('2d'); DAT = CG.createImageData(W, n); U32 = new Uint32Array(DAT.data.buffer); FC = document.createElement('canvas'); FC.width = W; FC.height = n; FCG = FC.getContext('2d'); FD = FCG.createImageData(W, n); FU = new Uint32Array(FD.data.buffer); KEY = ''; }
  function tones(hue) { var m = TONES[hue]; if (!m) m = TONES[hue] = R.Grit.stain.HUES[hue].map(function (c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }); return m; }
  function box(B, c, x, y, w, hh) { var x0 = M.max(0, M.round(x)), x1 = M.min(W, M.round(x + w)), y0 = M.max(0, M.round(y)), y1 = M.min(BH, M.round(y + hh)), i; if (x1 === x0 && w > 0 && x0 < W) x1 = x0 + 1; if (y1 === y0 && y0 < BH) y1 = y0 + 1; for (; y0 < y1; y0++) { i = y0 * W; if (x1 > x0) B.fill(c, i + x0, i + x1); } }
  function line(B, c, x0, y0, x1, y1, th) { var n = M.max(M.abs(x1 - x0), M.abs(y1 - y0)) | 0, i, u = M.abs(x1 - x0) > M.abs(y1 - y0); for (i = 0; i <= n; i++) box(B, c, x0 + (x1 - x0) * i / (n || 1), y0 + (y1 - y0) * i / (n || 1), u ? 1 : th, u ? th : 1); }

  // the folds: 512 heights 0..1 round the cloth, broad planes with narrow valleys. Four kinds
  var FOLD = []; (function () { var k, i, a, v; for (k = 0; k < 4; k++) { FOLD[k] = new Float32Array(512); for (i = 0; i < 512; i++) { a = i / 512 * PI * 2; v = 0.5 + 0.5 * M.sin(a + 0.7 * M.sin(a * 2 + k)); v = 0.62 * M.pow(v, 0.55) + 0.26 * M.abs(M.sin(a * 1.5 + k * 2)) + 0.12 * M.sin(a * 4 + k); FOLD[k][i] = v; } } })();
  var SIN = new Float32Array(256), TOP = new Float32Array(W), BOT = new Float32Array(W), EDGE = 2, x0, x1; for (x0 = 0; x0 < 256; x0++) SIN[x0] = M.sin(x0 / 256 * PI * 2);
  function sn(a) { return SIN[(a * 40.7437) & 255]; }      // good enough for cloth
  // tones of cloth from a valley to a ridge: in the light, out of it, far out of it; and the three for what hangs in front, which is seen from its dark side
  var LIT = [0, 2, 4, 5, 6], DIM = [0, 1, 2, 3, 4], DIRT = [0, 0, 2, 2, 3], MID = [0, 2, 3, 4, 5], FLIT = [0, 2, 3, 5, 5], FDIM = [0, 0, 1, 2, 2];

  var B0 = 0, B1 = 0, DK = 0;      // the light's two borders at the height of the floor
  function borders(o, Z) { var a = M.abs(o.lean), s = o.lean < 0 ? -1 : 1, near = 27 - 27 * M.min(1, a * 1.5), far = 27 + 170 * M.min(1, a * 1.7); if (s < 0) { B0 = 90 - far * Z; B1 = 90 + near * Z; } else { B0 = 90 - near * Z; B1 = 90 + far * Z; } DK = a > 0.6 ? 1 : 0; }

  // one sheet into the buffer. fy the row of the floor, cx where its middle is, z its size
  function sheet(B, K, q, o, fy, cx, z, v, t, front, hemUp) {
    var line_ = fy + (front ? -LINE * z : (-EYE + (EYE - LINE) * q.s) * z / q.s) - (hemUp || 0), gr = front ? fy + 7 * (z - 1) : fy + (-EYE + EYE * q.s) * z / q.s, hem = gr - q.hem * z - (hemUp || 0), hw = q.w * z, L = hem - line_, f = q.f, fall = f >= 0, e, P = FOLD[q.i & 3], sway = (1.3 + 4.5 * (o.swing || 0)) * M.min(1.3, z), st = R.Grit.stroke, fl = R.Grit.flake;
    var x, y, u, xa, xb, in_, r, top, bot, g, ph, val, c, tab, s0, sl, j, i, bu = o.bulge, by = 0, bx = 0, br = 0, d2, y0, y1, xs, nf = q.nf, wet, del, a, b, side, ls = q.seed * 1.7, xx, hh, seed = q.seed, ov = v * 41, fr, lean = 0.018 * M.sin(t * 0.7) + 0.012 * M.sin(t * 0.43 + 1), cutY, mask = false, squash = 1, bk = 0;
    if (q.slide > 0) { e = M.min(1, q.slide); e = e * e; cx += (q.front === 1 || !q.front && q.x < 0 ? -1 : 1) * e * 200; sway *= 1 + 3 * e; }
    if (bu && (front || !bu.shown)) { bx = PX(bu.x, front); by = fy + bu.y * PZ(front); br = bu.r * PZ(front); mask = bu.mask; }
    if (!fall) {      // it only hangs: row by row, with everything that belongs to a row reckoned once
      var tl = q.tilt * z, sw = o.swing || 0, iv, ro, rh, cc, lo, hi, qa, w5, sl0, sl1, X9; x0 = M.max(0, M.floor(cx - hw * 1.05 - 14 * (1 + sw))); x1 = M.min(W - 1, M.ceil(cx + hw * 1.05 + 14 * (1 + sw)));
      for (x = x0; x <= x1; x++) { u = (x - cx) / hw; TOP[x] = line_ + 2.4 * z * M.abs(M.sin(u * PI * 2.5)) + tl * 0.4 * u; BOT[x] = hem + (2.2 * M.sin(u * 7 + seed) + 1.2 * M.sin(u * 17 + seed * 2)) * z + 5 * z * u * u + tl * u + (fl[(x & 127) + ((seed * 7 + ov) & 127) * 128] - 128) / 80; }
      y1 = M.min(BH - 1, M.ceil(hem + 14 * z)); for (y = M.max(0, M.floor(line_ - 6)); y <= y1; y++) {
        r = (y - line_) / L; if (r < 0) r = 0; e = hw * (1 + 0.05 * M.sin(r * 5 + seed)); cc = cx + sway * r * M.sqrt(r) * (M.sin(t * 1.15 - r * 1.7 + ls) + 0.45 * M.sin(t * 2.3 - r * 3.4 + ls * 2)) + lean * (y - fy); iv = 1 / e; ro = (front ? 0.08 : 0.17) * M.sin(r * 4.2 + seed + t * 0.5); rh = 0.1 * (1 + sw * 2); w5 = r * 9 - t * 0.9;
        qa = ((y + ov + seed * 3) & 127) * 128; X9 = seed * 5 - M.round(cc - cx); s0 = M.min(0.42, (fy - y) * 0.0016); sl0 = B0 + (90 - B0) * s0; sl1 = B1 + (90 - B1) * s0; lo = M.max(x0, M.ceil(cc - e)); hi = M.min(x1, M.floor(cc + e)); i = y * W; val = (fl[(qa + 9) & 16383] - 128) / 100; lo += val > 0.5 ? 1 : 0; hi -= val < -0.5 ? 1 : 0;
        for (x = lo; x <= hi; x++) {
          if (y < TOP[x] || y > BOT[x]) continue; u = (x - cc) * iv; g = st[qa + ((x + X9) & 127)] - 128; val = P[((u * nf + ro + rh * SIN[((w5 + u * 3) * 40.74) & 255]) * 512) & 511] + g / (front ? 1000 : 520); if (r > 0.82) val -= 0.14; a = BOT[x] - y;
          c = x - lo < EDGE ? (x === lo ? 0 : 4) : hi - x < EDGE + 1 || a < 1.6 ? 0 : a < 3.2 ? 4 : val > 0.74 ? 4 : val > 0.5 ? 3 : val > 0.33 ? 2 : val > 0.2 ? 1 : 0;
          d2 = x + g * (front ? 0.05 : 0.11); tab = d2 > sl0 && d2 < sl1 ? (front ? FLIT : LIT) : front ? FDIM : DK ? DIRT : DIM; if (q.i & 1 && c > 2 && !front) c--; if (o.dusk > 0 && tab !== DIRT && g + 128 < o.dusk * 270) tab = DIRT; B[i + x] = tab[c];
        }
      }
      if (!(br > 0)) return;
    }
    // where it falls, or where something pushes into it: point by point
    xa = cx - hw - 40; xb = cx + hw + 40; if (!fall) { xa = M.max(xa, bx - br * 2.2); xb = M.min(xb, bx + br * 2.2); }
    for (x = M.max(0, M.floor(xa)); x < M.min(W, xb); x++) {
      u = (x - cx) / hw; if (!fall && (u < -1.25 || u > 1.25)) continue;
      // peg by peg: when this column lets go
      del = fall ? (q.how === 'run' ? 0.1 + 0.2 * M.abs(u) : q.how === 'pull' ? 0.08 + 0.16 * (0.5 - 0.5 * u * q.dir) : 0.3 * (0.5 + 0.5 * cl(u, -1, 1) * q.dir)) : 0; e = fall ? M.max(0, f - del) : 0; g = fall ? 330 * e * e * z : 0;
      top = line_ + g + M.abs(M.sin((u * 3.5 + 0.5) * PI)) * 0 + 2.2 * z * M.abs(M.sin(u * PI * 2.5)); if (q.cut && fall) top = M.max(top, line_ + q.cut * z * (1 + 0.5 * u) + g);
      bot = hem + g * 0.9 + (2.4 * M.sin(u * 7 + seed) + 1.5 * M.sin(u * 17 + seed * 2)) * z + 5 * z * u * u; hh = fl[(x & 127) + ((seed * 7 + ov) & 127) * 128]; bot += (hh - 128) / 70; if (fall && bot > gr) bot = gr + 2;
      if (top > gr - 5 * z) top = gr - 5 * z * (1 - 0.6 * u * u); y0 = M.max(0, M.floor(top)); y1 = M.min(BH - 1, M.floor(bot)); if (!fall) { y0 = M.max(y0, M.floor(by - br * 2.7)); y1 = M.min(y1, M.ceil(by + br * 2.7)); } squash = fall ? cl((bot - top) / (L || 1), 0.05, 1) : 1; bk = fall ? (1 - squash) * 2.6 + M.min(1, f * 5) * 0.4 : 0;
      for (y = y0; y <= y1; y++) {
        r = (y - line_) / L; if (r < 0) r = 0; fr = fall ? cl((y - top) / (bot - top + 1), 0, 1) : r;
        // where this row has been carried: late and heavy, more at the hem
        xx = x - sway * fr * M.sqrt(fr) * (sn(t * 1.15 - fr * 1.7 + ls) + 0.45 * sn(t * 2.3 - fr * 3.4 + ls * 2)) - lean * (y - fy); if (fall) xx -= q.off * z * (q.how === 'pull' ? cl(0.25 + fr * 0.75 + f * 0.8, 0, 1) : q.how === 'run' ? cl(1.1 - M.abs(fr - 0.5) * 0.9 + f, 0, 1) : 0.2);
        u = (xx - cx) / hw * (1 + 0.05 * sn(fr * 5 + seed)); a = u < 0 ? -u : u; if (a > 1.02) continue; j = ((y * 1 + ov + seed * 3) & 127) * 128 + ((M.round(xx) + seed * 5) & 127); if (a > 0.965 + (fl[j] - 128) * 0.0004) continue;
        ph = u * nf + 0.17 * sn(fr * 4.2 + seed + t * 0.5) + 0.1 * sn(fr * 9 - t * 0.9 + u * 3) * (1 + (o.swing || 0) * 2);
        if (bk) ph += bk * 0.2 * sn(fr * 5 + u * 3 + seed) + bk * 0.07 * sn(fr * 17 - u * 7);
        val = P[((ph * 512) | 0) & 511]; in_ = false;
        if (br > 0) {      // drawn tight over what pushes: bright on it, creases that run away from it, a black hollow under it
          a = (x - bx) / br; b = (y - by) / (br * 1.36); d2 = a * a + b * b; if (!fall && d2 >= 5) continue; e = M.atan2(b, a); xx = 0.12 * sn(e * 3 + seed) + 0.09 * sn(e * 7 + 2) + (fl[j] - 128) / 1500; if (mask) xx *= 0.35;
          if (d2 < 1 + xx) {      // light on the brow and on one side, folds that hang off it like off a nose
            in_ = true; val = 0.86 - 0.3 * M.max(0, a * 0.8 + b * 0.7) - (d2 > 0.8 + xx && b > -0.5 ? 0.5 : 0) - (b > 0.2 && sn(a * 11 + b * 3 + seed) > 0.55 ? 0.34 : 0) + (st[j] - 128) / 420;
            if (mask) { if (b > -0.2 && b < 0.02 && M.abs(a) > 0.17 && M.abs(a) < 0.66 - (b + 0.2) * 1.8) val = b > -0.13 ? 0 : 0.3; else if (M.abs(a - 0.05) < 0.08 && b > 0 && b < 0.42) val = 0.42; else if (b > 0.56 && b < 0.63 && M.abs(a) < 0.24) val = 0.3; }
          }
          else if (d2 < 5) { var e2 = e; e = (5 - d2) / 4; e *= e; val = val * (1 - e) + e * (0.55 + 0.45 * sn(e2 * 9 + seed + d2)); if (b > 0 && d2 < 1.5) val -= 0.45; }
        }
        val += (st[j] - 128) / (front ? 1000 : 520) + (fall ? 0.08 : 0); wet = r > 0.8 + 0.05 * sn(u * 9 + seed) ? 1 : 0; if (wet) val -= 0.16; a = u < 0 ? -u : u; if (a > 0.95) val = u < 0 ? 0.9 : 0.1; if (y > bot - 1.6 || y < top + 1) val = 0;
        c = val > 0.8 ? 4 : val > 0.5 ? 3 : val > 0.35 ? 2 : val > 0.22 ? 1 : 0;
        s0 = (fy - y) * 0.16; side = x + (st[j] - 128) * 0.11; tab = side > B0 + (90 - B0) * M.min(0.7, s0 / 60) * 0.6 && side < B1 + (90 - B1) * M.min(0.7, s0 / 60) * 0.6 ? (front ? FLIT : LIT) : in_ ? MID : front ? FDIM : fall ? MID : DK ? DIRT : DIM;
        if (o.dusk > 0 && tab !== DIRT && st[j] < o.dusk * 270) tab = DIRT; B[y * W + x] = tab[c];
      }
    }
  }
  // what is left on the line: a row of scraps, or a slanted rag
  function rag(B, q, fy, cx, z, v, t, front) {
    var line_ = fy + (front ? -LINE * z : (-EYE + (EYE - LINE) * q.s) * z / q.s), hw = q.w * z, x, y, n, u, i, c; if (!q.rag) return;
    for (x = M.max(0, M.ceil(cx - hw)); x < M.min(W, cx + hw); x++) { u = (x - cx) / hw; i = M.floor(u * 7 + 8); n = q.rag === 2 ? q.cut * z * (1 + 0.5 * u) + 9 * h(x >> 1, q.i, 8) : h(i, q.i, 9) > 0.6 ? (5 + 26 * h(i, q.i, 10)) * z * (1 - 0.9 * M.abs(((u * 7 + 8) % 1) * 2 - 0.5 - h(i, q.i, 13))) * (0.8 + 0.3 * h(x, q.i, 11)) : 0; for (y = 0; y < n; y++) { i = M.round(line_ + y); if (i < 0 || i >= BH) continue; c = M.round(x + M.sin(t * 1.4 + u * 4 - y * 0.05) * y * 0.05); if (c < 0 || c >= W) continue; B[i * W + c] = y > n - 2 ? 0 : h(x >> 2, q.i, 12) > 0.6 ? 2 : c > B0 && c < B1 ? (y < n * 0.4 ? 4 : 5) : (c + y) % 5 ? 2 : 1; } }
  }
  function lump(B, q, fy, X, z, v) {      // a wet heap: it sinks together
    var w = q.w * z * (0.85 + 0.2 * M.min(1, q.t * 0.3)), hh = z * (3 + 9 / (1 + q.t * 0.35) * M.min(1, 0.4 + q.t * 4)), gr = fy + (q.front ? 9 * z : (-EYE + EYE * q.s) * z / q.s), x, y, u, n, c, k; if (q.front) gr = fy + 8;
    for (x = M.max(0, M.floor(X - w)); x < M.min(W, X + w); x++) { u = (x - X) / w; n = hh * M.sqrt(M.max(0, 1 - u * u)) * (0.55 + 0.55 * PH.big(x - X + 200, q.n, 6 * z) + 0.2 * PH.big(x - X + 90, q.n, 2.5)); for (y = -1; y < n; y++) { k = M.sin(y * 0.9 + u * 6 + q.n) + M.sin(u * 13 + q.n + y * 0.25) + (PH.st(x + v * 41, y * 2 + q.n) - 0.5) * 1.4; c = y < 0 ? 0 : k > 0.1 ? 4 : k > -0.7 ? 3 : k > -1.2 ? 1 : 0; if (y > n - 1.2) c = 4; k = M.round(gr - y); if (k >= 0 && k < BH) B[k * W + x] = (x > B0 - 6 && x < B1 + 6 ? LIT : DIM)[c]; } }
  }

  // ------------------------------------------------------------------ iron: the bed from its side, black, on four small wheels; white: a sheet over it that hangs down
  function bedOn(put, x, y, z, wh, m, t) {
    var i, a; function b(c, X, Y, w, hh) { put(c, x + X * z, y + Y * z, w * z, hh * z); }
    for (i = -1; i < 2; i += 2) { b(m[0], i * 27 - 1, i < 0 ? -31 : -24, 2.4, i < 0 ? 28 : 21); b(m[0], i * 27 - 2, i < 0 ? -33 : -26, 4.4, 2.6); b(m[0], i * 27 - 1.6, -4, 3.6, 3.6); b(m[4], i * 27 - 0.4, -2.8, 1, 1); b(m[3], i * 27 - 1, i < 0 ? -30 : -23, 0.8, 15); }
    b(m[0], -27, -14, 54, 2.8); b(m[0], -26, -16.5, 52, 2); for (i = 0; i < 9; i++) if (h(i, 1, 31) > 0.25) b(m[2], -25 + i * 6, -14, 3.4, 0.8); b(m[0], -27, -7, 54, 1); for (i = -20; i < 24; i += 9) b(m[0], i, -13, 0.8, 5);
    if (wh > 0) { b(m[6], -26, -20, 52, 4); b(m[4], -26, -16.6, 52, 1.2); for (i = 0; i < 26; i++) { a = (4 + 5 * h(i, 2, 31) + M.sin((t || 0) * 1.3 + i * 0.6)) * wh; b(m[h(i, 3, 31) > 0.7 ? 3 : 5], -26 + i * 2, -16, 2, a); b(m[0], -26 + i * 2, -16 + a, 2, 0.8); } }
  }

  // ------------------------------------------------------------------ the picture
  var P0 = null, RAW = 0;
  function PZ(front) { return front ? 1 : P0.Z; }
  function PX(x, front) { return front ? x - P0.cx : P0.X(x); }
  function scale(p) { var q = R.Lens7.state(), z = p.Z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1; p.half = q.sw / 2 || 90; p.X = function (x) { return M.round(90 + (x - RAW - 90) * z); }; return p; }      // see draught_place.js: the lens shows the place pixel for pixel, so it grows here
  function far(p, x, s) { return 90 + ((x - 180) * s + (180 - RAW - 90) * (0.35 + 0.65 * s) * s) * p.Z; }      // units of depth s -> column
  function ground(p, s) { return p.fy + (-EYE + EYE * s) * p.Z; }

  function hall(p) {
    var K = p.K, o = p.o, Z = p.Z, fy = p.fy, v = p.v, n = o.sheets, gone = 10 - up(), dx = far(p, 180, 0.22), st = R.Grit.stroke, x, y, i, j, k, c, s, d = o.door || 0, dk = o.dusk || 0, hw = (1.2 + gone * 0.42 + d * 11) * Z * (1 - 0.86 * dk), top = fy - 138 * Z, base = ground(p, 0.22), y0 = M.round(fy - EYE * Z), lx, w, u, a, b, pw = 0.25 + gone * 0.075 + d * 0.3, X0, X1, row, side;
    T.fill(0); X0 = cl(B0, -40, 220); X1 = cl(B1, -40, 220);
    // the light in the air: a leaning sail of dry strokes from the slit to the one who may go
    for (y = 0; y < fy; y++) {
      u = cl((y - top) / (fy - top), 0, 1); a = dx - hw + (X0 - dx + hw) * u * (0.5 + 0.5 * u); b = dx + hw + (X1 - dx - hw) * u * (0.5 + 0.5 * u); row = y * W; if (y < top) { a = dx - hw - (top - y) * 0.2; b = dx + hw + (top - y) * 0.2; }
      for (x = 0; x < W; x++) { s = st[((y + v * 41) & 127) * 128 + ((x + v * 17) & 127)] / 256; side = x + (s - 0.5) * 26; k = side > a && side < b; w = y < top ? 0.35 : 1; c = k ? (s < pw * 0.72 * w ? 3 : s < pw * 1.25 * w ? 2 : s < pw * 1.6 * w ? 1 : 0) : s > 0.93 - gone * 0.012 ? (s > 0.975 ? 2 : 1) : 0; if (dk && c > 1) c = s < 0.3 ? 1 : 0; T[row + x] = c; }
    }
    // the walls of the ward: a row of black pillars that goes away to both sides, seen only against the light
    for (i = 0; i < 5; i++) for (j = -1; j < 2; j += 2) { s = [0.28, 0.36, 0.48, 0.66, 0.92][i]; lx = far(p, 180 + j * 128, s); w = 13 * s * Z; box(T, 0, lx - w / 2, 0, w, ground(p, s)); for (y = M.max(0, fy - 200 | 0); y < ground(p, s); y++) if (h(y >> 1, i + v * 7, 21) > 0.4) box(T, 2, lx - j * w / 2 - (j > 0 ? 0 : 1), y, 1, 1); }
    // the slit
    for (y = M.max(0, M.round(top)); y < base; y++) { a = hw + (K.fl(3 + v * 31, y) - 0.5) * 1.6; box(T, 0, dx - a - 3 * Z, y, a * 2 + 6 * Z, 1); if (a > 0.4) { box(T, 6, dx - a, y, a * 2, 1); if (a > 3) { box(T, 5, dx - a, y, 1, 1); if (K.st(y * 3, v * 9) > 0.8) box(T, 4, dx + a - 2, y, 2, 1); } } }
    box(T, 0, dx - hw - 4 * Z, top - 3 * Z, hw * 2 + 8 * Z, 3 * Z); if (d > 0.05) { a = 10 * d * Z; for (y = M.round(top); y < base + 3; y++) { box(T, 1, dx + hw, y, a, 1); if (h(y >> 1, v, 22) > 0.3) box(T, 5, dx + hw, y, 1, 1); } }      // its leaf
    // the floor: wet stone. The light lies on it in long strokes
    for (y = M.max(0, M.round(base)); y < M.min(BH, fy + 96); y++) {
      u = (y - base) / (fy - base); a = dx - hw * 1.4 + (X0 - dx + hw) * M.min(1.25, u); b = dx + hw * 1.4 + (X1 - dx - hw) * M.min(1.25, u); if (y > fy + 1) { k = (y - fy) / 96; } else k = 0; row = y * W; if (y >= fy + 2 && (y - fy) % 7 < 2) continue;
      for (x = 0; x < W; x++) { s = st[((y * 5 + v * 13) & 127) * 128 + ((M.round(x * 0.55) + v * 31 + (y >> 2) * 9) & 127)] / 256; side = x + (s - 0.5) * 30; c = side > a && side < b ? (s > 0.2 + k * 1.1 ? (s > 0.62 + k ? 6 : 5) : k < 0.2 ? 3 : 0) : s > 0.8 + k * 0.4 ? 3 : s > 0.42 + k * 0.7 ? 2 : k < 0.12 ? 1 : 0; if (dk && c > 2 && s < 0.3 + dk * 0.66) c = 1; if (y === fy || y === fy + 1) c = c > 4 ? 6 : c > 1 ? 4 : 0; T[row + x] = c; }
    }
    // the lines, and the pegs on them
    for (i = 0; i < 7; i++) { k = A.sh[i]; s = k.s; y = fy + (-EYE + (EYE - LINE) * s) * Z; for (x = 0; x < W; x++) { a = (x - 90) / 90; j = M.round(y + (3.5 - 3.5 * a * a) * s * Z + 1.5); if (j >= 0) T[j * W + x] = 3; } }
    // empty beds at both sides, small, all the same
    for (i = 0; i < 4; i++) for (j = -1; j < 2; j += 2) { s = [0.33, 0.43, 0.56, 0.74][i]; bedOn(function (c, X, Y, w, hh) { box(T, c, X, Y, w, hh); }, far(p, 180 + j * 88, s), ground(p, s) + 1, s * 0.86 * Z, 0, [0, 1, 2, 3, 3, 4, 5], 0); }
  }
  function paint(p) {
    var o = p.o, fy = p.fy, Z = p.Z, i, q, v = p.v, s, x, y, k, a; borders(o, Z); hall(p); if (o.bulge) o.bulge.shown = o.veil > 0.5 && (A.sh[7].up || A.sh[8].up || A.sh[9].up);
    for (i = 0; i < 7; i++) {
      q = A.sh[i]; x = far(p, 180 + q.x, q.s); rag(T, q, fy, x, q.s * Z, v, p.t, false);
      for (k = 0; k < A.heap.length; k++) { a = A.heap[k]; if (!a.front && a.s <= q.s && a.s > (i ? LIST[i - 1][0] : 0)) lump(T, a, fy, 90 + (a.x - RAW - 90) * Z, a.s * Z, v); }
      if (o.feet && (o.feet.s || 0.8) < q.s && (!i || (o.feet.s || 0.8) >= LIST[i - 1][0])) feet(p, o.feet);
      if (q.up) sheet(T, p.K, q, o, fy, x, q.s * Z, v, p.t, false);
    }
    // what comes down comes toward you, and it is the brightest thing in the ward
    for (i = 0; i < 7; i++) { q = A.sh[i]; if (q.up || q.f < 0) continue; k = q.s; a = M.min(1, q.f / 0.45); a = a * (2 - a); s = k + (0.98 - k) * a; x = far(p, 180 + q.x, k); x += (90 + (x - 90) * 1.12 - x) * a; q.s = s; sheet(T, p.K, q, o, fy, x, s * Z, v, p.t, false); q.s = k; }
    for (k = 0; k < A.heap.length; k++) { a = A.heap[k]; if (!a.front && a.s > LIST[6][0]) lump(T, a, fy, 90 + (a.x - RAW - 90) * Z, a.s * Z, v); }
    if (o.feet && (o.feet.s || 0.8) >= LIST[6][0]) feet(p, o.feet);
    for (i = 0; i < A.drops.length; i++) { a = A.drops[i]; q = a.q; if (q.front || !q.up) continue; s = q.s * Z; x = far(p, 180 + q.x, q.s) + a.u * q.w * s; y = fy + (-EYE + (EYE - q.hem) * q.s) * Z + 160 * a.t * a.t * s; if (y < ground(p, q.s)) box(T, 6, x, y, 1, 2); else box(T, 5, x - 2, ground(p, q.s), 5, 1); }
    if (o.bed && !o.bed.front) bedOn(function (c, X, Y, w, hh) { box(T, c, X, Y, w, hh); }, 90 + (o.bed.x - RAW - 90) * Z, fy - 3 * Z, Z, o.bed.white || 0, [0, 1, 2, 3, 4, 5, 6], p.t);
  }
  function feet(p, f) { var s = (f.s || 0.8) * p.Z, x = 90 + (f.x - RAW - 90) * p.Z, y = ground(p, f.s || 0.8), a = f.x / 9 * PI, i, d = f.d || -1, X, Y; for (i = 0; i < 2; i++) { X = x + M.cos(a + i * PI) * 7 * s; Y = y - M.max(0, M.sin(a + i * PI)) * 4 * s; box(T, 0, X - 1.6 * s, Y - 26 * s, 3.4 * s, 25 * s); box(T, 0, X - (d < 0 ? 6 : 2) * s, Y - 2.4 * s, 8 * s, 3 * s); box(T, 0, X - (d < 0 ? 7.5 : -5) * s, Y - 1 * s, 2 * s, 1.4 * s); } if (f.crutch) { X = x + d * (11 + 5 * M.cos(a * 0.5)) * s; line(T, 0, X, y, X - d * 3 * s, y - 30 * s, 2.4 * s); box(T, 0, X - 2 * s, y - 2 * s, 5 * s, 2.6 * s); } }

  // what hangs before the two of you. It is drawn in the size of the world and the lens enlarges it with the bodies
  function paintFront(p) {
    var o = p.o, S = ST, i, q, x, k = o.veil, n = 0, L, half = p.half, a, b, f = [A.sh[7], A.sh[8], A.sh[9]], y, w, j, u, g, r, c, only; FT.fill(CLEAR); borders(o, 1);
    for (i = 0; i < 3; i++) if (f[i].up) n++; only = n === 1;
    for (i = 2; i >= 0; i--) {
      q = f[i]; if (!q.up && q.f < 0) { continue; }
      w = q.w * q.s; if (i === 2) { x = 90 + (only ? 0 : 4); a = (1 - k) * (1 - k) * (up() < 5 ? 112 : 265); sheet(FT, p.K, q, o, p.fy, x, q.s * (only ? 1.15 : 1), p.v, p.t, true, a * (q.f >= 0 ? 0.6 : 1)); continue; }
      u = k < 0.25 ? k * 0.55 : 0.1375 + (k - 0.25) * 1.15; b = half - 9 - u * (half - 9 + 3); if (only) b -= u * 50; x = i ? 90 + b + w : 90 - b - w; sheet(FT, p.K, q, o, p.fy, x, q.s, p.v, p.t, true);
    }
    for (i = 0; i < A.heap.length; i++) if (A.heap[i].front) lump(FT, A.heap[i], p.fy, A.heap[i].x - p.cx, 1, p.v);
    if (o.bed && o.bed.front) bedOn(function (c, X, Y, w, hh) { box(FT, c, X, Y, w, hh); }, o.bed.x - p.cx, p.fy + 3, 1, o.bed.white || 0, [0, 1, 2, 3, 4, 5, 6], p.t);
    if (o.wrap && S && A.hist.length) wrap(p, o.wrap, o.wrap.who === 'r' ? S.V : S.P);
  }
  function wrap(p, q, a) {      // wound round him from the knees up; the loose end answers late
    var x = a.x - p.cx, y = p.fy + a.y, k = cl(q.k, 0, 1), top = 12 + 34 * k, i, j, w, c, u, n, X, Y, l, sh, g, r; if (a.hidden) return;
    l = A.hist.length; for (i = l - 1; i > 0; i--) { u = i / 26; j = A.hist[i]; X = j[0] - p.cx - (a.flip ? -1 : 1) * i * 0.9; Y = p.fy + j[1] - 14 + i * 0.55 + M.sin(p.t * 7 - i * 0.5) * 2 * u; n = (5.5 - 3 * u) * (0.4 + 0.6 * k); for (g = -n; g <= n; g++) box(FT, g < -n + 1 || g > n - 1 ? 0 : (i + M.round(g)) % 7 < 2 ? 3 : g < 0 ? 6 : 5, X, Y + g, 2, 1); }
    for (i = 3; i < top; i++) {      // broad where it is wound over the shoulders, thin at the knees, never the same distance between two turns
      u = i / 46; w = (i > 37 ? 7.6 - (i - 37) * 0.5 : i > 27 ? 8.4 : 6 + i * 0.09) + 0.7 * M.sin(i * 0.63 + 2) + (h(i >> 1, p.v, 19) - 0.5) * 1.6; sh = (a.vx ? cl(-a.vx * 0.012, -4, 4) : 0) * (1 - u) + M.sin(p.t * 2.2 + i * 0.12) * (1 - u); Y = M.round(y - i); if (Y < 0 || Y >= BH) continue;
      for (j = -M.ceil(w); j <= w; j++) { X = M.round(x + j + sh); if (X < 0 || X >= W) continue; g = i + j * 0.75 * (1 + 0.5 * M.sin(i * 0.13)) + 1.6 * M.sin(i * 0.3 + 1) + 40; n = g - 5.6 * M.floor(g / 5.6); r = h(M.floor(g / 5.6), 3, 17); c = M.abs(j) > w - 1 ? 0 : n < 0.6 + r * 1.1 && h(j, i >> 1, 20) > 0.12 ? (r > 0.3 ? 0 : 2) : n < 2.6 && r > 0.4 ? 4 : PH.st(j + 40 + p.v * 41, i * 2) > 0.86 ? 3 : j > w * 0.5 ? 4 : r > 0.7 ? 5 : 6; if (i > top - 2) c = c ? 5 : 0; if (i < 6 && h(j >> 1, i, 18) > 0.5) continue; FT[Y * W + X] = c; }
    }
  }

  var place = R.Grit.place({
    id: 'fever', bounds: [0, 360], flakes: 0, wind: 0,
    rush: function (p) { var m = p.m; return [m[4], m[5], m[6], m[3], m[5], m[0]]; },      // where the place smears it is white cloth that runs past
    build: function (K) { PH = K; return {}; },
    back: function (p) {
      var i, m, key; PH = p.K; P0 = scale(p); buffers(M.min(460, M.round(p.g.canvas.height / R.Lens7.D))); step(p.o, p.t); key = p.t + '|' + p.cx + '|' + p.fy + '|' + p.Z; if (key !== KEY) { KEY = key; paint(p); }
      m = tones(p.hue); for (i = 0; i < T.length; i++) U32[i] = m[T[i]]; CG.putImageData(DAT, 0, 0); p.g.drawImage(CV, 0, 0);
    },
    floor: function () { /* it is in the same picture */ },
    front: function (p) { var i, m = tones(p.hue), c; if (!T) return; P0 = scale(p); paintFront(p); for (i = 0; i < FT.length; i++) { c = FT[i]; FU[i] = c === CLEAR ? 0 : m[c]; } FCG.putImageData(FD, 0, 0); p.g.drawImage(FC, 0, 0); }
  });
  function arena(o) { var a = place(o), b = a.back; a.back = function (g, t, cam, op) { RAW = cam && cam.x || 0; b.call(a, g, t, cam, op); }; return a; }

  // a strip of wet cloth between two points
  function cloth(g, x0, y0, x1, y1, w, sag) {
    var m = R.Grit.stain.HUES[R.Grit.stain.k >= 0.6 ? R.Grit.stain.hue : 0], f = R.Grit.kit.fill, n = M.max(2, M.round(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i, j, u, x, y, b = R.Grit.beat() % 3, up_ = M.abs(y1 - y0) > M.abs(x1 - x0), ww, c; w = w || 8;
    for (i = 0; i <= n; i++) { u = i / n; x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u + (sag || 0) * M.sin(u * PI); ww = w * (0.72 + 0.28 * M.sin(u * 9 + 1) + 0.16 * M.sin(u * 31)) * (0.75 + 0.5 * M.abs(u - 0.5)) ; for (j = 0; j < ww; j++) { c = j < 1 || j > ww - 1.2 ? 0 : (j + i * 0.32 + 40) % 5.5 < 1.1 ? 3 : R.Grit.kit.st(i + b * 41, j * 5) > 0.86 ? 4 : j < ww * 0.62 ? 6 : 5; f(g, m[c], up_ ? x - ww / 2 + j : x, up_ ? y : y - ww / 2 + j, 1, 1); } }
  }
  F.fever = {
    tear: tear, hang: hang, heap: function (S, x, w) { heap(S, x, w); }, up: up, cloth: cloth, state: function () { return A; },
    bed: function (g, x, y, white) { var m = R.Grit.stain.HUES[R.Grit.stain.k >= 0.6 ? R.Grit.stain.hue : 0], f = R.Grit.kit.fill; bedOn(function (c, X, Y, w, hh) { f(g, c, X, Y, w, hh); }, x, y, 1, white || 0, m, A.t); }
  };

  F.room('fever', { phrases: false, name: 'THE FEVER WARD', arena: arena, who: R.Rig7.BODY.fever ? 'fever' : 'r1', span: [130, 230], mid: 180, options: options, music: 'wake', text: {
    says: '"TAKE ME WITH YOU."',
    break: { act: 'YOU BAR THE DOOR WITH HIS CRUTCH.', after: ['HE KNOCKED UNTIL MORNING.', 'THEN HE ONLY LEANED ON IT.'] },
    letup: { act: 'YOU TAKE HIS HIGH SHOULDER ON YOURS.', after: ['FOUR LEGS WENT OUT OF THE DOOR.', 'NOT ONE OF THEM LIMPED.'] },
    betray: { act: '"WAIT HERE. I WILL BE BACK."', after: ['HE LIES VERY STILL.', 'HE IS LISTENING FOR YOU.'] } } });
  function options() { return { sheets: 10, lean: 0, leanT: 0, veil: REST, veilT: REST, veilNow: false, veilV: 7, rip: null, wrap: null, bulge: null, swing: 0, door: 0, dusk: 0, bare: 0, feet: null, bed: { x: 252, v: 0 }, end: null, leaver: null, lost: 0, lostP: 0, quiet: 0 }; }
  function read(S, F0) { var o = S.o, d = F0.r.hp - F0.p.hp; o.sheets = M.max(0, F0.bell); o.leanT = d ? (d > 0 ? -1 : 1) * M.min(1, 0.45 + M.abs(d) * 0.08) : 0; o.lost = 1 - M.max(0, F0.r.hp) / F0.r.max; o.lostP = 1 - M.max(0, F0.p.hp) / F0.p.max; }
  function end(S, F0) { var o = S.o, v = F0.over; o.end = v ? (v.by === 'door' ? 'door' : 'dead') : null; o.leaver = v ? v.winner : null; }
  F.on('fever', {
    floors: function (L, HH) { return [L.y - 27, M.min(HH - 52, M.max(L.y + 30, M.round(HH * 0.72)))]; },
    start: function (S, F0) { var i, q; fresh(); ST = S; read(S, F0); S.o.lean = S.o.leanT; end(S, F0); for (i = 10; i > S.o.sheets; i--) { q = pick(); q.up = false; q.f = -1; q.rag = 1; if (q.front) continue; heap(S, wx(q), 22, 0.95); A.heap[A.heap.length - 1].t = 20; } },
    before: function (S, F0) { end(S, F0); },
    hit: function (S, F0, r) { read(S, F0); A.due = 0.2; A.dueX = (r.won === 'p' ? S.V : S.P).x; },
    turn: function (S) { var o = S.o; o.veilT = REST; o.veilNow = false; o.veilV = 7; o.wrap = o.bulge = o.feet = null; if (up() < o.sheets) hang(S, o.sheets); }
  });
  // the upper row: ten sheets on a line, those that are down leave a peg; under them the light of the door falls to the one who would leave now
  if (R.NightRooms && R.NightRooms.add) R.NightRooms.add('fever', { top: function (g, F0, y, sc, U) {
    var S = R.Soot, D = R.D, i, x, d = F0.r.hp - F0.p.hp, n = M.max(0, F0.bell), l = d ? 6 + M.min(18, M.abs(d) * 3) : 0, s = d > 0 ? -1 : 1; R.NightRooms.row(g, F0, y, sc, U);
    D.rect(g, 66, y, 50, 1, S.DUST); for (i = 0; i < 10; i++) { x = 67 + i * 5; if (i < n) { D.rect(g, x, y + 1, 4, 6 - (i % 3 === 1 ? 1 : 0), S.WHITE); D.rect(g, x + 1 + (i & 1), y + 3, 1, 4, S.ASH); } else D.rect(g, x + 1, y + 1, 1, 1, S.ASH); }
    D.rect(g, 90, y + 8, 2, 6, S.WHITE); if (d) D.poly(g, [91, y + 9, 91 + s * l, y + 9 + 2, 91 + s * l, y + 14, 91, y + 14], S.WHITE); else { D.rect(g, 86, y + 12, 10, 2, S.WHITE); }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
