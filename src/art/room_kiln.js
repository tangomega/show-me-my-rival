// SHOW ME MY RIVAL - the picture of room kiln (ROOMS.md section 3; ART7.md, "The classic pixel"): a kiln where people are fired like pots.
//
//   mouth    one round hole in a dark wall, and flames in four flat tones behind it: six drawings, laid down slowly
//   irons    a sword, a shield and a dagger on hooks, three on your side and three on its. Four heats, four shapes:
//            cold = a dark bar; warm = a red one with a small flame at its point; red = orange before a round disc; white = white before a spiked sun
//   gallery  one quiet row of the finished ones on a slab, all in the player's hood. The place in the middle is empty
//   door     the round iron plate of the opening and of the defeat
//   turn     the wall opens from the mouth to the vault, the slab breaks, the floor splits, and the row is lit from the inside
//
// Everything is painted at one pixel to a game unit, in colours of the palette only. Sprites know their own origin (ox, oy); y < 0 is above
// the feet line. warm(ms) paints for about ms at a time and says when it is done; prime() does all that is left.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, abs = M.abs, min = M.min, max = M.max, Pix = R.Pix, PX = 0.8, MX = 90;
  var MR = 27, MY = -42, SILL = -15, UP = 200, DEPTH = 70, FY0 = -4, FY1 = 50;                 // the mouth: radius, middle; its sill; the wall; the floor
  var KEY = ['S', 'G', 'F'], IX = [33, 47, 60, 120, 133, 147], T = {}, job = null, ready = false;

  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, n) { v %= n; return v < 0 ? v + n : v; }
  function num(v) { return v > 0 || v < 0 ? +v : 0; }
  function half(v) { return M.round(v * 2) / 2; }
  function h32(x, y, s) { var n = (M.imul(x | 0, 374761393) + M.imul(y | 0, 668265263) + M.imul(s | 0, 1442695041)) | 0; n = M.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; }
  function rnd(x, y, s) { return h32(x, y, s) / 4294967296; }

  // ---------------------------------------------------------------- the paint box
  var Q = null, HX = null;
  function colours() {
    var P = R.Pal.R7, H = R.Pal.hex;
    Q = { k: P.night[0], w0: P.steel[0], w1: P.steel[1], w2: P.steel[2], w3: P.steel[3], b0: P.wood[0], b1: P.wood[1], b2: P.wood[2], b3: P.wood[3], b4: P.wood[4], b5: P.wood[5],
      c0: P.cloth[0], c1: P.cloth[1], c2: P.cloth[2], c3: P.cloth[3], e2: P.ember[2], e3: P.ember[3], e4: P.ember[4], g5: P.gold[5], p1: P.bone[1], p2: P.bone[2], p3: P.bone[3] };
    HX = {}; for (var k in Q) HX[k] = H[Q[k]];
  }
  function spr(x0, y0, x1, y1) { return { ox: x0, oy: y0, w: x1 - x0, h: y1 - y0, d: new Uint8Array((x1 - x0) * (y1 - y0)), cv: null }; }
  function set(l, x, y, c) { x -= l.ox; y -= l.oy; if (x >= 0 && y >= 0 && x < l.w && y < l.h) l.d[y * l.w + x] = c; }
  function get(l, x, y) { x -= l.ox; y -= l.oy; return x >= 0 && y >= 0 && x < l.w && y < l.h ? l.d[y * l.w + x] : 0; }
  function box(l, x, y, w, h, c) { var i, j; for (j = 0; j < h; j++) for (i = 0; i < w; i++) set(l, x + i, y + j, c); }
  function each(l, f) { var x, y, r, o = 0; for (y = 0; y < l.h; y++) for (x = 0; x < l.w; x++, o++) { r = f(x + l.ox, y + l.oy, l.d[o]); if (r !== undefined) l.d[o] = r; } }
  function poly(l, q, c) {                                        // q: x, y, x, y ... filled where the middle of a pixel lies inside
    var y, i, n = q.length, xs, a, b, x, ya = 1e9, yb = -1e9; for (i = 1; i < n; i += 2) { ya = min(ya, q[i]); yb = max(yb, q[i]); }
    for (y = M.floor(ya); y < yb; y++) { xs = []; for (i = 0; i < n; i += 2) { a = i; b = (i + 2) % n; if (q[a + 1] > y + 0.5 !== q[b + 1] > y + 0.5) xs.push(q[a] + (y + 0.5 - q[a + 1]) * (q[b] - q[a]) / (q[b + 1] - q[a + 1])); } xs.sort(function (u, v) { return u - v; }); for (i = 0; i + 1 < xs.length; i += 2) for (x = M.round(xs[i]); x < M.round(xs[i + 1]); x++) set(l, x, y, c); }
  }
  function map(l, x0, y0, rows, cols, flip) { var x, y, c, r; for (y = 0; y < rows.length; y++) for (r = rows[y], x = 0; x < r.length; x++) { c = cols[r[flip ? r.length - 1 - x : x]]; if (c) set(l, x0 + x, y0 + y, c); } }
  function edge(l, c) {                                          // a dark line round a shape, one unit
    var o = new Uint8Array(l.d), w = l.w, x, y, i; for (y = 0; y < l.h; y++) for (x = 0; x < w; x++) { i = y * w + x; if (!l.d[i] && (x && l.d[i - 1] || x < w - 1 && l.d[i + 1] || y && l.d[i - w] || y < l.h - 1 && l.d[i + w])) o[i] = c; } l.d = o; return l;
  }
  function bake(l) {
    var g, id, d, k, c; if (typeof document === 'undefined') { l.d = null; return l; }
    l.cv = document.createElement('canvas'); l.cv.width = l.w; l.cv.height = l.h; g = l.cv.getContext('2d'); id = g.createImageData(l.w, l.h); d = id.data;
    for (k = 0; k < l.d.length; k++) if (l.d[k]) { c = R.Pal.rgb[l.d[k]]; d[k * 4] = c[0]; d[k * 4 + 1] = c[1]; d[k * 4 + 2] = c[2]; d[k * 4 + 3] = 255; }
    g.putImageData(id, 0, 0); l.d = null; return l;
  }
  function at(g, s, x, y) { if (s.cv) g.drawImage(s.cv, half(x) + s.ox, half(y) + s.oy); }
  function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(half(x), half(y), w, h); }

  // ---------------------------------------------------------------- the fire: six drawings, five sizes. A tongue is one leaning leaf, three leaves of it lie in each other
  // for every drawing: how high the left, the middle and the right tongue stand (of ten), and how they lean
  var FN = 6, BEAT = [[7, 10, 6, -1, 1, 1], [9, 9, 5, -2, 0, 1], [10, 7, 7, -1, -1, 2], [8, 8, 9, 0, -2, 1], [6, 10, 10, 1, -1, -1], [5, 11, 8, 1, 0, -2]], TALL = [0, 26, 36, 45, 58];
  function leaf(l, x, y0, h, w, lean, c, ok) {
    var y, v, a, m; for (y = 0; y < h; y++) { v = y / h; a = w * M.pow(1 - v, 0.8) * (v < 0.25 ? 0.86 + v * 0.56 : 1); m = x + lean * (sin(v * 5) * 1.6 + v * v * 3); for (var i = M.round(m - a); i < M.round(m + a); i++) if (ok(i, y0 - y)) set(l, i, y0 - y, c); }
  }
  function tongues(l, f, H, y0, ok, sx) {
    var b = BEAT[f], TN = [[1, 1, Q.e2], [0.70, 0.66, Q.e3], [0.40, 0.36, Q.e4]], k, i, h;
    for (k = 0; k < 3; k++) for (i = 0; i < 3; i++) { h = H * b[i] / 10 * (i === 1 ? 1 : 0.72); leaf(l, (i - 1) * 16 * sx, y0, M.round(h * TN[k][0]), (i === 1 ? 15 : 12) * TN[k][1] * sx, b[3 + i], TN[k][2], ok); }
    if (H > 30 && f % 3 === 2) { h = M.round(H * b[1] / 10); i = f === 2 ? 5 : -6; leaf(l, i, y0 - h - 1, 7, 2.6, 1, Q.e2, ok); }        // one that has let go
  }
  function round(x, y, r) { x += 0.5; y += 0.5 - MY; return x * x + y * y < r * r; }
  function mouthIn(x, y) { return round(x, y, MR) && y < SILL + 1; }
  function* fires() {
    var f, k, l; T.fire = []; T.front = [];
    for (k = 0; k < 5; k++) for (T.fire.push([]), f = 0; f < FN; f++) {
      l = spr(-MR, MY - MR, MR, SILL + 1); each(l, function (x, y) { return mouthIn(x, y) ? k > 0 ? Q.c2 : Q.c0 : 0; });
      if (k > 1) each(l, function (x, y, o) { return o && !round(x, y - (k > 3 ? 4 : 9), MR - 1) ? Q.c1 : undefined; });          // the far wall under the crown stays darker
      tongues(l, f, TALL[k], SILL, mouthIn, 1);
      if (k < 2) for (var i = -3; i < 4; i++) box(l, i * 7 - 3, SILL - 3 - (i & 1), 5, 4 + (i & 1), i & 1 ? Q.e2 : Q.c3);         // coals
      T.fire[k].push(bake(l)); if (f & 1) yield;
    }
    for (f = 0; f < FN; f++) { l = spr(-MR, MY - MR, MR, SILL + 1); tongues(l, (f + 2) % FN, 17, SILL, mouthIn, 1); T.front.push(bake(l)); } yield;
  }

  // ---------------------------------------------------------------- the wall: one dark, the reach of the fire on it as one round patch, a handful of bricks, nine stones round the mouth
  function* walls() {
    var l, k, i, a, b, r, n, q, m = 14 + M.ceil(94 * PX);
    T.reach = []; for (k = 0; k < 3; k++) { r = 41 + k * 2; l = spr(-r, MY - r, r, MY + r); each(l, function (x, y) { return y < 0 && round(x, y, r) ? Q.c1 : 0; }); T.reach.push(bake(l)); }
    l = spr(-m, -76, 180 + m, 0);
    q = [[-60, -30], [-24, -58], [2, -20], [22, -44], [142, -26], [158, -60], [186, -36], [222, -50]];                                // a few bricks, two by two, where the wall lies bare
    for (i = 0; i < q.length; i++) { a = q[i][0]; b = q[i][1]; box(l, a, b, 15, 1, Q.k); box(l, a + 14, b, 1, 7, Q.k); box(l, a, b + 7, 24, 1, Q.k); box(l, a + 5, b + 7, 1, 7, Q.k); box(l, a + 5, b + 14, 13, 1, Q.k); }
    T.bricks = bake(l); yield;
    T.arch = []; for (k = 0; k < 2; k++) { l = spr(-38, MY - 38, 38, 0);      // after the turn its crown is gone
    each(l, function (x, y) { var X = x + 0.5, Y = y + 0.5 - MY, d = M.hypot(X, Y), w, e; if (k && Y < 0 && X > -10 + ((y >> 1) & 1) && X < 11 - ((y >> 2) & 1) * 2) return 0; if (d < MR || d > 36 || y >= SILL + 1) return 0; if (d > 35) return Q.k; w = (M.atan2(Y, X) / M.PI * 180 + 360 + 18) % 36; e = min(w, 36 - w) * d / 57.3; if (e < 0.6) return Q.k; return d < MR + 2 ? Q.e2 : d < MR + 4 ? Q.b2 : Q.b1; });
    T.arch.push(bake(l)); }
    l = spr(-38, SILL, 38, 1); box(l, -37, SILL, 74, 16, Q.k); box(l, -36, SILL + 1, 72, 3, Q.b2); box(l, -MR, SILL + 1, MR * 2, 1, Q.e2); box(l, -34, SILL + 5, 68, 11, Q.b0); box(l, -9, SILL + 5, 1, 11, Q.k); box(l, 13, SILL + 5, 1, 11, Q.k); T.sill = bake(l); yield;
  }

  // ---------------------------------------------------------------- the turn: a rift from the crown to the vault, full of the same fire
  var RL = [-9, -60, -14, -76, -8, -88, -19, -102, -15, -118, -28, -134, -23, -152, -36, -172, -32, -201], RR = [40, -201, 30, -168, 34, -150, 20, -134, 25, -116, 12, -102, 17, -86, 8, -74, 11, -60];
  function* rift() {
    var o = spr(-60, -UP, 60, -58), l, f, x, y, q = RL.concat(RR), sh = q.map(function (v, i) { return i & 1 ? v : v * 2.1 + (v < 0 ? -10 : 10); });
    poly(o, q, 1); T.rift = [];
    l = spr(-100, -UP, 100, -40); poly(l, sh, Q.c1); T.glow = bake(l); yield;
    for (f = 0; f < FN; f++) {
      l = spr(-60, -UP, 60, -58); each(l, function (X, Y) { return get(o, X, Y) ? Q.c2 : 0; });
      tongues(l, f, 128, -59, function (X, Y) { return get(o, X, Y); }, 1.35);
      each(l, function (X, Y, c) { return c && (!get(o, X - 1, Y) || !get(o, X + 1, Y)) ? Q.e3 : undefined; });
      for (y = -UP; y < -58; y++) for (x = -58; x < 58; x++) if (!get(o, x, y) && !get(l, x, y)) { if (get(o, x + 1, y) || get(o, x + 2, y)) set(l, x, y, Q.k); else if (get(o, x - 1, y) || get(o, x - 2, y) || get(o, x - 3, y)) set(l, x, y, Q.b2); }      // the thickness of the wall
      T.rift.push(bake(l)); yield;
    }
  }

  // ---------------------------------------------------------------- the floor: big slabs. 0 no fire on it, 1 the fire lies on it, 2 split
  function* floors() {
    var k, l, m = 14 + M.ceil(94 * (1 + FY1 / DEPTH)), JY = [0, 9, 21, 37]; T.floor = [];
    for (k = 0; k < 3; k++) {
      l = spr(-m, FY0, 180 + m, FY1);
      each(l, function (x, y) {
        var s = 1 + max(0, y) / DEPTH, u = (x + 0.5 - 90) / s, r, W = 46, e, c = y < 0 ? Q.b0 : y < 37 ? Q.b1 : Q.b0;
        if (y < 0) return c; for (r = 3; r > 0 && y < JY[r]; r--);
        if (k) { e = abs(u) - (r & 1 ? 2 : 0); if (r < 2 && e < 15 - r * 7 + k * 3) c = Q.c2; else if (r < 3 && e < 36 - r * 6 + k * 9) c = Q.c1; }                 // it follows the slabs, so its edge goes in steps
        if (y === JY[r] || abs(wrap(u + (r & 1) * W / 2 + W / 2, W) - W / 2) * s < 0.5) return Q.k; return c;
      });
      if (k > 1) { l.p = [88, -1, 93, 6, 86, 14, 95, 24, 88, 34, 97, 50, 112, 50, 103, 36, 106, 25, 95, 15, 99, 7, 93, -1]; poly(l, l.p, Q.e2); poly(l, l.p.map(function (v, i) { return i & 1 ? v : i < 12 ? v + 2 : v - 2; }), Q.e4); poly(l, [97, 14, 118, 19, 139, 17, 160, 23, 139, 20, 118, 23, 99, 18], Q.e2); poly(l, [90, 24, 66, 28, 44, 26, 24, 33, 44, 29, 67, 32, 92, 28], Q.e2); }
      T.floor.push(bake(l)); yield;
    }
  }
  function showFloor(g, l, cx, fy, bot) {                        // every row at its own speed
    var i, y; if (!l.cv) return;
    for (i = 0; i < l.h; i++) { y = FY0 + i; if (fy + y > bot) break; g.drawImage(l.cv, 0, i, l.w, 1, half(l.ox - cx * (1 + max(0, y) / DEPTH)), fy + y, l.w, 1); }
  }

  // ---------------------------------------------------------------- the finished ones: the player's hood, in clay. All the same, all turned to the middle
  var FIG = ['.....mm......', '....mmmm.....', '...mmmmmd....', '..mmoooomd...', '..mooooomd...', '..mooooomd...', '..mooooomd...', '..mmooommd...', '...mmmmmd....', '..mmmmmmdd...', '.lmmmmmmmdd..', '.lmmmdmmmdd..', '.lmmmdmmmddd.', '.lmmmdmmmddd.', 'lmmmmdmmmmdd.', 'lmmmmdmmmmddd', 'lmmmmdmmmmddd', 'lmmmmmdmmmddd', 'lmmmmmdmmmddd', 'dddddddddddddd'], STEP = 21;
  function* gallery() {
    var k, i, l, m = 14 + M.ceil(94 * PX), a, x; T.gal = [];
    for (k = 0; k < 2; k++) {
      l = spr(-m, -24, 180 + m, 8); a = k ? 26 : 0;
      for (i = -9; i < 10; i++) if (abs(i) > k) { x = 90 + i * STEP; map(l, x - 6, -20, FIG, k ? { m: Q.b2, d: Q.b1, l: Q.b3, o: Q.e3 } : { m: Q.b1, d: Q.b0, l: Q.b2, o: Q.k }, i > 0); }
      each(l, function (x, y) { var e = abs(x - 90), u = e + (y > 3 ? 3 : 0) + (y === 2 ? 2 : 0); if (y < 0 || y > 6 || u < a) return; return y === 0 ? Q.b3 : y < 5 ? Q.b1 : Q.k; });
      T.gal.push(bake(l)); yield;
    }
    T.mine = []; for (i = 0; i < 4; i++) { l = spr(-9, -22, 10, 2); map(l, -6, -20, FIG, [{ m: Q.g5, d: Q.e4, l: Q.g5, o: Q.e3 }, { m: Q.e3, d: Q.e2, l: Q.e4, o: Q.c2 }, { m: Q.c3, d: Q.c2, l: Q.e2, o: Q.k }, { m: Q.b3, d: Q.b2, l: Q.b4, o: Q.k }][i]); T.mine.push(bake(edge(l, Q.k))); }
  }

  // ---------------------------------------------------------------- the irons, set down pixel by pixel. x from the middle, y down from the ring
  var IRON = {
    S: ['...lll...', '...l.l...', '...lll...', '....d....', '...ldd...', '...ldd...', '...ldd...', '...ldd...', 'lllllllll', 'dmmmmmmmd', '..lmmmd..', '..lmmmd..', '..lmmmd..', '..lmmmd..', '..lmmmd..', '..lmmmd..', '..lmmmd..', '..lmmmd..', '..lmmmd..', '..lmmmd..', '..lmmmd..', '..lmmmd..', '..lmmmd..', '..lmmmd..', '...lmd...', '...lmd...', '...lmd...', '....m....', '....m....'],
    G: ['.....lll.....', '.....l.l.....', '.....lll.....', 'lllllllllllll', 'lmmmmlldmmmmd', 'lmmmmlldmmmmd', 'lmmmmlldmmmmd', 'lmllllllllldd', 'lmlllllllldmd', 'lmmddllddmmmd', 'lmmmmlldmmmmd', 'lmmmmlldmmmmd', 'lmmmmlldmmmmd', 'lmmmmlldmmmmd', '.lmmmlldmmmd.', '.lmmmlldmmmd.', '..lmmlldmmd..', '..lmmlldmmd..', '...lmlldmd...', '....llldd....', '.....ldd.....', '......d......'],
    F: ['...lll...', '...l.l...', '...lll...', '....d....', '...ldd...', '...ldd...', '...ldd...', 'll.lmd.dd', '.lllmddd.', '...lmmd..', '...lmmd..', '..lmmd...', '..lmmd...', '..lmmd...', '...lmmd..', '...lmmd..', '....lmd..', '....lmd..', '...lmd...', '...lmd...', '...lm....', '...m.....']
  }, HALF = { S: 15, G: 12, F: 11 }, TIP = { S: 29, G: 22, F: 22 };
  function star(l, r0, r1, n, c, ph) { var q = [], i, a, r; for (i = 0; i < n * 2; i++) { a = (i + ph) * M.PI / n; r = i & 1 ? r0 : r1; q.push(sin(a) * r, -M.cos(a) * r); } poly(l, q, c); }
  function* ironsOf() {
    var k, h, l, w, C4 = [{ d: Q.w0, m: Q.w1, l: Q.w2 }, { d: Q.c1, m: Q.c3, l: Q.e2 }, { d: Q.e2, m: Q.e3, l: Q.e4 }, { d: Q.e4, m: Q.g5, l: Q.g5 }];
    T.iron = {}; for (k in IRON) for (T.iron[k] = [], w = IRON[k][0].length >> 1, h = 0; h < 4; h++) { l = spr(-w - 1, -1, w + 2, IRON[k].length + 1); map(l, -w, 0, IRON[k], C4[h]); T.iron[k].push(bake(edge(l, h > 2 ? Q.e2 : Q.k))); }
    T.disc = []; for (k = 0; k < 2; k++) { l = spr(-11, -11, 11, 11); each(l, function (x, y) { return M.hypot(x + 0.5, y + 0.5) < 9.6 + k ? Q.c2 : 0; }); T.disc.push(bake(l)); }
    T.sun = []; for (k = 0; k < 2; k++) { l = spr(-18, -18, 18, 18); star(l, 9, 17, 8, Q.e2, k); star(l, 6, 11, 8, Q.e3, k); T.sun.push(bake(l)); }
    T.lick = []; for (k = 0; k < 2; k++) { l = spr(-3, 0, 4, 8); map(l, -2, 0, k ? ['..a..', '.aa..', '.aba.', 'abba.', 'abba.', '.aa..'] : ['..a..', '..aa.', '.aba.', '.abba', '.abba', '..aa.'], { a: Q.e2, b: Q.e4 }); T.lick.push(bake(l)); }
    T.puff = []; for (k = 0; k < 3; k++) { w = [2, 4, 6][k]; l = spr(-w, -w, w, w); each(l, function (x, y) { var d = M.hypot(x + 0.5, y + 0.5); return d > w - 0.3 ? 0 : M.hypot(x + 0.5 + w * 0.28, y + 0.5 + w * 0.34) < w * 0.66 ? Q.p2 : Q.p1; }); T.puff.push(bake(l)); } yield;
  }
  var RK = { took: [null, null, null, null, null, null], back: [-9, -9, -9, -9, -9, -9], was: [0, 0, 0, 0, 0, 0], none: { S: 0, G: 0, F: 0 } };
  function rackX(i) { return IX[i]; }
  function puff(g, x, y, r) { if (r > 1.5) at(g, T.puff[r > 5 ? 2 : r > 3 ? 1 : 0], x, y); }
  function heatOf(o, i) { var n = o.intro; if (n && n.iron === i) return num(n.heat); return num(((i < 3 ? o.heatP : o.heatR) || RK.none)[KEY[i % 3]]); }
  function rack(g, tm, cx, y0, o) {
    var i, m, h, l, f, x, y, s, q, n, jolt = num(o.jolt), sx, gone, two = M.floor(tm * 3) & 1, pass;
    for (pass = 0; pass < 2; pass++) for (i = 0; i < 6; i++) {   // first what burns behind them, so that no iron lies under another's
      m = KEY[i % 3]; h = clamp(heatOf(o, i), 0, 3); gone = (i < 3 ? o.tookP : o.tookR) === m; sx = M.round(sin(tm * 5 + i * 2) * jolt * 2.4); x = half(rackX(i) - cx * PX); y = y0 + 11; if (x < -24 || x > 204) continue;
      if (!pass) { if (!gone && h > 1.98) at(g, (h > 2.98 ? T.sun : T.disc)[two ^ (i & 1)], x + sx, y + HALF[m] + 1); continue; }
      if (RK.took[i] && !gone) RK.back[i] = tm; RK.took[i] = gone; if (h < RK.was[i] - 0.001 && tm - RK.back[i] > 1) RK.back[i] = tm; RK.was[i] = h; if (tm < RK.back[i]) RK.back[i] = -9;
      rect(g, x - 2, y0 + 6, 5, 2, HX.w2); rect(g, x, y0 + 8, 1, 4, HX.w3);
      if (gone) { rect(g, x, y0 + 12, 1, 2, HX.w3); rect(g, x, y0 + 14, 3, 1, HX.w3); rect(g, x + 2, y0 + 12, 1, 2, HX.w3); continue; }        // an empty hook: the iron is in somebody's hand
      l = M.floor(h + 0.02); f = h - l; s = T.iron[m][l]; if (!s.cv) continue; x += sx;
      at(g, s, x, y);
      if (f > 0.04 && l < 3) { n = M.round(s.h * f); if (n > 0) g.drawImage(T.iron[m][l + 1].cv, 0, s.h - n, s.w, n, half(x) + s.ox, half(y) + s.oy + s.h - n, s.w, n); }      // the heat climbs from the point
      if (l === 1) at(g, T.lick[two ^ (i & 1)], x + (m === 'F' ? -1 : 0), y + TIP[m] + 1);
      if (l > 2) { q = wrap(tm * 0.8 + i * 0.21, 1); rect(g, x, y + TIP[m] + 1 + q * q * 30, 1, q < 0.4 ? 3 : 2, q < 0.5 ? HX.e4 : HX.e3); }     // it drips
      q = tm - RK.back[i]; if (q >= 0 && q < 0.5) for (n = 0; n < 3; n++) { f = q * 2.4 - n * 0.14; if (f > 0 && f < 1) puff(g, x + (n - 1) * (4 + f * 5), y + 8 - f * 22 - n * 3, 9 * sin(f * 3.1)); }      // quenched
    }
  }

  // ---------------------------------------------------------------- the anvil, the door, what lies in front
  var ANV = ['..hhhhhhhhhhhhhhhhhhhhhhhh', 'llmmmmmmmmmmmmmmmmmmmmmmmm', '.lmmmmmmmmmmmmmmmmmmmmmm..', '...dddmmmmmmmmmmmmmmddd...', '........dmmmmmmmmd........', '.........dmmmmmmd.........', '.........dmmmmmmd.........', '........lmmmmmmmmd........', '......llmmmmmmmmmmdd......', '.....dddddddddddddddd.....', '.....dddddddddddddddd.....'];
  function* things() {
    var l = spr(-15, -1, 15, 13), h;
    map(l, -14, 0, ANV, { h: Q.w3, l: Q.w2, m: Q.w1, d: Q.w0 }); T.anvil = bake(edge(l, Q.k));
    T.door = []; T.half = [];
    for (h = 0; h < 4; h++) {                                    // the door: the heat comes through it as a disc that grows
      l = spr(-31, MY - 31, 31, MY + 31);
      each(l, function (x, y) {
        var X = x + 0.5, Y = y + 0.5 - MY, d = M.hypot(X, Y), c; if (d > 30) return 0; if (d > 29) return Q.k;
        c = h > 2 ? (d < 13 ? Q.g5 : d < 23 ? Q.e4 : Q.e3) : h > 1 ? (d < 10 ? Q.e3 : d < 19 ? Q.e2 : Q.c2) : h ? (d < 11 ? Q.c3 : d < 24 ? Q.w1 : Q.w2) : d > 24 ? Q.w2 : Q.w1;
        if (d > 24 && d < 25) return h > 2 ? Q.e2 : h > 1 ? Q.c1 : Q.k;
        if (abs(Y) < 3 && abs(X) < 11) return abs(Y) > 2 || abs(X) > 10 ? Q.k : h > 2 ? Q.k : Q.e3;                                    // the slot
        if (d < 24 && (M.floor(X) === -16 || M.floor(X) === 15)) return h > 2 ? Q.e2 : h > 1 ? Q.c1 : Q.k; return c;
      });
      if (h > 2) for (l.k = 0; l.k < 2; l.k++) (function (k) { var q = spr(-31, MY - 31, 31, MY + 31); each(q, function (x, y) { var s = x * 0.75 + (y - MY) + 1; return (k ? s > 1 : s < -1) ? get(l, x, y) : 0; }); T.half.push(bake(q)); })(l.k);
      T.door.push(bake(l));
    }
    yield;
    l = spr(-140, 18, 320, 50); h = [[-34, 34, 17], [2, 40, 13], [176, 40, 14], [212, 33, 18], [-86, 36, 20], [262, 37, 19]];                      // jars that were never collected: near, plain, black
    h.forEach(function (q) { var x = q[0], y = q[1], w = q[2]; poly(l, [x - w * 0.45, y - 8, x + w * 0.45, y - 8, x + w * 0.45, y - 5, x + w * 0.85, y + 1, x + w, y + 9, x + w, 50, x - w, 50, x - w, y + 9, x - w * 0.85, y + 1, x - w * 0.45, y - 5], Q.k); });
    T.near = bake(l); yield;
  }

  // ---------------------------------------------------------------- build
  function* build() { colours(); yield* things(); yield* ironsOf(); yield* fires(); yield* walls(); yield* floors(); yield* gallery(); yield* rift(); }
  function now() { return typeof performance !== 'undefined' ? performance.now() : 0; }
  function warm(ms) { var end; if (ready) return true; if (!job) job = build(); end = now() + ms; for (;;) { if (job.next().done) { ready = true; job = null; return true; } if (ms < 1e8 && now() >= end) return false; } }
  function prime() { warm(1e9); }

  // ---------------------------------------------------------------- hot steel: whoever is moving holds the iron he took, in its colour
  // The live body is laid out through a map of colours (a.map7, rig7.js): its steel, and only its steel, is changed.
  var MAPS = null;
  function maps() {
    var P = R.Pal.R7, e = P.ember, g = P.gold[5], w = P.bone[5], Q = [[P.steel[0], P.steel[0], P.steel[1], P.steel[1], P.steel[2], P.steel[3]], [P.cloth[1], P.cloth[1], P.cloth[2], P.cloth[2], P.cloth[3], P.cloth[3]], [e[2], e[2], e[2], e[3], e[3], e[4]], [e[3], e[3], e[4], g, w, w]], h, i, m;
    MAPS = []; for (h = 0; h < 4; h++) { m = []; for (i = 0; i < 256; i++) m[i] = i; for (i = 0; i < 6; i++) m[P.steel[i]] = Q[h][i]; MAPS.push(m); }
  }
  function steel(a, hot) {
    var m; if (!a || !R.Pal.R7) return; if (!MAPS) maps(); m = hot >= 0 ? MAPS[clamp(M.round(hot), 0, 3)] : null;
    if (a.map7 !== m) { a.map7 = m; if (a.rig7) a.rig7.mode = ''; }
  }
  // what drips from the blade: the points it passed, cooling as they fall
  var DN = 40, dp = [], di = 0, dt0 = -9; while (dp.length < DN) dp.push({ t: -9, x: 0, y: 0, v: 0, h: 0 });
  function drip(a, hot, tm, k) {
    var s, q; if (!a || a.hidden || !(hot >= 1.5) || !a.rig7 || !R.Rig7) return; s = a.rig7; if (!(s.hn > 0) || (M.floor(tm * 60) + k) % (hot > 2.5 ? 2 : 4)) return;
    q = dp[di = (di + 1) % DN]; q.t = tm; q.x = a.x + (a.flip ? -1 : 1) * (14 + 26 * rnd(di, M.floor(tm * 60), 121)); q.y = a.y - 22 - 22 * rnd(di, M.floor(tm * 60), 122); q.v = a.vx * 0.12; q.h = hot;
  }

  // ---------------------------------------------------------------- a body that has been fired: hot glass, then glazed clay, then pieces
  // o.clay = { a: the actor, k: 0 white hot .. 3 fired, cr: 0..1 cracks, br: 0..1 pieces }. Made of the actor's own frame.
  var LUM = null, CLAY = null, CC = { key: '', cv: [], ox: 0, oy: 0, crack: null, bits: null };
  function frameOf(a) {
    var d = a.def, q = a.t, n = a.f1 - a.f0 + 1, F = R.Art.frameAt;
    if (a.seg > 0) return a.f0 + min(n - 1, M.floor(n * q / (a.seg * 1000)));
    if (q < d.total) return F(d, q);
    if (d.loopFrom && d.tail > 0) return F(d, d.total - d.tail + (q - d.total) % d.tail);
    return d.loop ? F(d, q % d.total) : d.n - 1;
  }
  function pix(w, h, d, f) {                                     // indices of R.Pal -> a canvas; f(c, x, y) may change them, 0 = nothing
    var cv, g, id, u, x, y, c, k; if (typeof document === 'undefined') return null; cv = document.createElement('canvas'); cv.width = max(1, w); cv.height = max(1, h); g = cv.getContext('2d'); id = g.createImageData(cv.width, cv.height); u = id.data;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { c = f(d[y * w + x], x, y); if (!c) continue; k = (y * w + x) * 4; c = R.Pal.rgb[c]; u[k] = c[0]; u[k + 1] = c[1]; u[k + 2] = c[2]; u[k + 3] = 255; }
    g.putImageData(id, 0, 0); return cv;
  }
  var CK = [[0, 0, 5, -12], [5, -12, 1, -23], [1, -23, 9, -36], [9, -36, 4, -52], [5, -12, 14, -17], [1, -23, -9, -28], [-9, -28, -12, -42], [9, -36, 17, -43], [0, 0, -9, -9], [4, -52, 10, -62], [-9, -28, -18, -24], [1, -23, 2, -40], [2, -40, -5, -50]];
  function fired(a) {
    var P = R.Pal.R7, e = P.ember, f = frameOf(a), key = a.who + a.clip + f + (a.flip ? 1 : 0) + (a.mask || ''), im, i, k, n, w, h, d, sx, sy, x, y, b, q, own, hd;
    if (CC.key === key) return CC;
    if (!LUM) { LUM = []; for (i = 1; i < R.Pal.rgb.length; i++) { q = R.Pal.rgb[i]; LUM[i] = M.pow((q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11) / 255, 0.62); }
      CLAY = [[e[2], e[3], e[4], e[4], P.gold[5], P.gold[5], P.bone[5]], [e[2], e[3], e[3], e[4], e[4], P.gold[5], P.gold[5]], [P.cloth[1], P.cloth[2], P.cloth[2], P.cloth[3], P.cloth[3], e[2], e[3]], [P.wood[1], P.wood[2], P.wood[3], P.wood[4], P.wood[4], P.wood[5], P.bone[3]]]; }
    im = R.Art.frameImg(a.who, a.clip, f, a.mask || undefined); w = im.w; h = im.h; hd = im.ox !== undefined; d = im.d; if (a.flip) d = Pix.flipX(im).d;
    CC.key = key; CC.w = w; CC.h = h; CC.s = hd ? 2 : 1; CC.ox = hd ? (a.flip ? -im.ox - w : im.ox) : -(w >> 1); CC.oy = hd ? im.oy : -h; CC.cv = [];
    for (k = 0; k < 4; k++) CC.cv.push(pix(w, h, d, function (c, X, Y) { return c ? CLAY[k][min(6, M.floor(LUM[c] * 7.4))] : 0; }));
    b = new Uint8Array(w * h);                                   // the cracks, only where there is body
    for (i = 0; i < CK.length; i++) { q = CK[i]; n = 40; for (k = 0; k <= n; k++) { x = M.round((q[0] + (q[2] - q[0]) * k / n) * CC.s - CC.ox); y = M.round((q[1] + (q[3] - q[1]) * k / n) * CC.s - CC.oy); if (x >= 0 && y >= 0 && x < w - 1 && y < h - 1 && d[y * w + x]) b[y * w + x] = b[y * w + x + 1] = b[y * w + w + x] = b[y * w + w + x + 1] = 1; } }
    CC.crack = pix(w, h, b, function (c) { return c ? P.night[0] : 0; });
    // the pieces: every pixel belongs to the nearest of a handful of points
    n = 30; sx = []; sy = []; CC.bits = []; for (i = 0; i < n * 9 && sx.length < n; i++) { x = M.floor(rnd(i, 1, 135) * w); y = M.floor(rnd(i, 2, 135) * h); if (d[y * w + x]) { sx.push(x); sy.push(y); CC.bits.push({ x0: w, y0: h, x1: -1, y1: -1, cv: null }); } }
    own = new Int8Array(w * h).fill(-1);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (d[y * w + x]) { k = 0; q = 1e9; for (i = 0; i < sx.length; i++) { n = abs(x - sx[i]) + abs(y - sy[i]) + 0.4 * max(abs(x - sx[i]), abs(y - sy[i])); if (n < q) { q = n; k = i; } } own[y * w + x] = k; i = CC.bits[k]; i.x0 = min(i.x0, x); i.x1 = max(i.x1, x); i.y0 = min(i.y0, y); i.y1 = max(i.y1, y); }
    for (k = 0; k < CC.bits.length; k++) { i = CC.bits[k]; if (i.x1 < i.x0) continue; (function (i, k) { var W = i.x1 - i.x0 + 1, H = i.y1 - i.y0 + 1; i.cv = pix(W, H, new Uint8Array(W * H), function (c, X, Y) { var o = (Y + i.y0) * w + X + i.x0; if (own[o] !== k) return 0; return own[o - 1] !== k || own[o - w] !== k ? P.wood[4] : own[o + 1] !== k || own[o + w] !== k ? P.wood[1] : b[o] ? P.night[0] : CLAY[3][min(6, M.floor(LUM[d[o]] * 7.4))]; }); })(i, k); }
    return CC;
  }
  function body(g, c, cx, fy) {
    var a = c.a, q = fired(a), k = clamp(M.floor(c.k), 0, 3), x = a.x - cx, y = fy + a.y, s = q.s, br = num(c.br), i, n, b, u, v, z, X, Y, r, H;
    if (!q.cv[k]) return;
    if (!(br > 0)) {
      X = half(x + q.ox / s); Y = half(y + q.oy / s); g.drawImage(q.cv[k], X, Y, q.w / s, q.h / s);
      u = c.k - k; if (k < 3 && u > 0.02) { n = M.round(q.h * u); if (n > 0) g.drawImage(q.cv[k + 1], 0, 0, q.w, n, X, Y, q.w / s, n / s); }                    // it cools from the head down
      n = M.round(q.h * num(c.cr)); if (n > 0) g.drawImage(q.crack, 0, q.h - n, q.w, n, X, Y + (q.h - n) / s, q.w / s, n / s);
      return;
    }
    for (i = 0; i < q.bits.length; i++) {                        // every piece its own way down, and they stay where they fall
      b = q.bits[i]; if (!b.cv) continue; H = (b.y1 - b.y0) / s; X = (b.x0 + b.x1) / 2 / s + q.ox / s; Y = (b.y0 + b.y1) / 2 / s + q.oy / s;
      u = (rnd(i, 3, 91) - 0.5) * 80 + X * 1.8 + num(c.d) * 26; v = -40 - rnd(i, 4, 92) * 80 + Y * 0.8; z = br * 0.9; r = (rnd(i, 5, 93) - 0.5) * 9; n = Y + v * z + 330 * z * z;
      if (n > -H * 0.35 - 0.5) { n = -H * 0.35 - 0.5; z = (-v + M.sqrt(max(0, v * v + 1320 * (n - Y)))) / 660; r = M.round(r * z / 1.571) * 1.571; } else r *= z;
      g.save(); g.translate(half(x + X + u * z), half(y + n)); g.rotate(r); g.drawImage(b.cv, -b.cv.width / 2 / s, -b.cv.height / 2 / s, b.cv.width / s, b.cv.height / s); g.restore();
    }
  }
  // Somebody in the fire: a black shape with a burning edge.
  function inside(g, w, mx, fy) {
    var a = w.a, d = a.def, f = frameOf(a), row = d.kin7 || (d.kin7 = []), k = f * 2 + (a.flip ? 1 : 0), P = R.Pal.R7, im, q, D, z;
    if (row[k] === undefined) { im = R.Art.frameImg(a.who, a.clip, f); D = a.flip ? Pix.flipX(im).d : im.d; z = im.ox === undefined ? 1 : 2;
      q = pix(im.w, im.h, D, function (c, x, y) { if (!c) return 0; var o = y * im.w + x; return x < z || !D[o - z] || x >= im.w - z || !D[o + z] || y < z || !D[o - im.w * z] ? P.ember[4] : P.night[0]; });
      row[k] = q ? { cv: q, x: z < 2 ? -im.w / 2 : (a.flip ? -im.ox - im.w : im.ox) / 2, y: z < 2 ? -im.h : im.oy / 2, s: z } : null; }
    q = row[k]; if (q) g.drawImage(q.cv, half(mx + q.x), half(fy + SILL + 4 + q.y), q.cv.width / q.s, q.cv.height / q.s);
  }

  // ---------------------------------------------------------------- the frame
  // o.out 0..1 the fire is gone; o.intro = { door: heat of the door 0..3 or -1, cut: 0..1, iron: which one heats with it, heat } or null; o.door 0..1 the door comes down
  function breath(tm) { return 0.5 + 0.5 * sin(tm * 1.25); }     // it breathes: in, hold, out
  function shelf(o, fy) { return -clamp(M.round((fy - num(o.top)) / 1.42 - 20), 78, 100); }       // the slab comes down on small screens
  function shut(o) { var n = o.intro; return n && n.door >= 0 && !(n.cut > 0) || num(o.door) > 0.5; }
  function level(o, tm) {                                        // how high the fire stands: 0 coals .. 4
    var fl = num(o.flare); if (num(o.out) > 0.5 || num(o.low) > 0.3) return 0; if (num(o.out) > 0.15) return 1; return clamp(M.round(1.6 + breath(tm) * 1.3 + min(fl, 1.4) * 1.6 + num(o.turn) * 0.4), 1, 4);
  }
  function bg(g, tm, cam, o) {
    var cx = clamp(num(cam && cam.x), -92, 92), fy = o.floorY - num(cam && cam.y), bot = o.bottom || fy + 44, turn = clamp(num(o.turn), 0, 1), dr = clamp(num(o.door), 0, 1), n, q, x, mx, s, by, lv, f, cold, it = o.intro, top = num(o.top);
    prime(); o.cx = cx; mx = MX - cx * PX; by = shelf(o, fy); lv = level(o, tm); f = M.floor(tm * 7) % FN; cold = shut(o) || lv < 1;
    rect(g, 0, min(top, fy - UP), 180, UP + 60 + abs(top), HX.w0);
    if (!cold) { at(g, T.reach[clamp(lv - 1, 0, 2)], mx, fy); }
    else if (it && it.door > 1.5) at(g, T.reach[it.door > 2.5 ? 1 : 0], mx, fy);
    rect(g, 0, min(top, fy - UP), 180, fy + by - min(top, fy - UP), HX.k);                      // the vault over the slab is simply dark
    if (turn > 0.02 && !cold) { s = T.glow; n = M.round(turn * s.h); g.drawImage(s.cv, 0, s.h - n, s.w, n, half(mx) + s.ox, fy + s.oy + s.h - n, s.w, n); }
    at(g, T.bricks, -cx * PX, fy);
    if (turn > 0.02 && !(num(o.out) > 0.5)) {                    // up from the crown
      s = T.rift[lv < 1 ? 0 : (f + 3) % FN]; n = M.round(min(1, turn * 1.05) * s.h); g.drawImage(s.cv, 0, s.h - n, s.w, n, half(mx) + s.ox, fy + s.oy + s.h - n, s.w, n);
      if (turn < 1) for (n = 0; n < 7; n++) { q = turn * 1.6 - rnd(n, 1, 81) * 0.5; if (q > 0 && q < 1) { x = mx + (rnd(n, 2, 81) - 0.5) * (50 + 70 * q); rect(g, x, fy - 150 + rnd(n, 4, 81) * 70 + q * q * 170, 8, 5, HX.k); rect(g, x + 1, fy - 149 + rnd(n, 4, 81) * 70 + q * q * 170, 6, 2, HX.b2); } }
    }
    at(g, T.fire[lv][f], mx, fy);
    if (o.within) { g.save(); g.beginPath(); g.arc(half(mx), fy + MY, MR, 0, 7); g.clip(); inside(g, o.within, mx, fy); g.restore(); at(g, T.front[f], mx, fy); }
    at(g, T.arch[turn > 0.05 ? 1 : 0], mx, fy);
    if (it && it.door >= 0) {
      q = clamp(num(it.cut), 0, 1);
      if (q > 0) { at(g, T.half[0], mx - 20 * q, fy - 16 * q + 90 * q * q * q); at(g, T.half[1], mx + 14 * q, fy + 4 * q + 60 * q * q); }
      else { s = M.floor(it.door + 0.02); at(g, T.door[clamp(s, 0, 3)], mx + (it.door > 2.5 && !(M.floor(tm * 12) & 1) ? 1 : 0), fy); }
    }
    if (dr > 0) at(g, T.door[0], mx, fy - M.round((1 - dr) * 120));
    at(g, T.sill, mx, fy);
    showFloor(g, T.floor[lv < 1 || shut(o) ? 0 : turn > 0.5 ? 2 : 1], cx, fy, bot);
    at(g, T.gal[turn > 0.4 && !(o.mine >= 0) ? 1 : 0], -cx * PX, fy + by);
    if (o.mine >= 0) { q = clamp(M.floor(o.mine), 0, 3); if (q < 2) at(g, (q ? T.disc : T.sun)[M.floor(tm * 3) & 1], mx, fy + by - 11); at(g, T.mine[q], mx, fy + by); }
    rack(g, tm, cx, fy + by, o);
    x = 90 - cx; q = clamp(num(o.anv), 0, 1); at(g, T.anvil, x, fy - 11 + num(o.ding));
    if (q > 0) { n = M.round(12 * q); rect(g, x - n, fy - 11 + num(o.ding), n * 2, q > 0.5 ? 3 : 2, q > 0.75 ? HX.g5 : q > 0.45 ? HX.e4 : HX.e2); }
    steel(o.you, o.hotP); steel(o.it, o.hotR); drip(o.you, o.hotP, tm, 0); drip(o.it, o.hotR, tm, 1);
  }

  function fg(g, tm, cam, o) {
    var cx = clamp(num(cam && cam.x), -92, 92), fy = o.floorY - num(cam && cam.y), i, q, x, y, u, n;
    prime(); if (o.clay) body(g, o.clay, cx, fy);
    for (i = 0; i < DN; i++) { q = dp[i]; u = tm - q.t; if (u < 0 || u > 0.55) continue; y = min(-1, q.y + 30 * u + 230 * u * u); rect(g, q.x + q.v * u * 6 - cx, fy + y, 1, u < 0.3 ? 2 : 1, u < 0.12 && q.h > 2 ? HX.g5 : u < 0.25 ? HX.e4 : HX.e2); }
    if (o.steam && o.steam.k > 0) for (i = 0; i < 14; i++) {     // a cloud off quenched steel: it lies low, and it goes in rags
      q = o.steam.k * 1.4 - rnd(i, 1, 41) * 0.4; if (q <= 0 || q >= 1) continue;
      puff(g, o.steam.x - cx + (rnd(i, 3, 41) - 0.5) * (44 + 40 * q), fy - 5 - rnd(i, 4, 41) * rnd(i, 5, 41) * 24 - q * 8, (4 + rnd(i, 2, 41) * 5) * sin(q * 3.1));
    }
    n = shut(o) || num(o.out) > 0.3 ? 0 : 6 + M.round(num(o.turn) * 8 + min(num(o.flare), 1) * 6);
    for (i = 0; i < n; i++) { q = wrap(rnd(i, 1, 51) + tm * (0.10 + rnd(i, 2, 51) * 0.12), 1); x = MX - cx * 0.9 + (rnd(i, 3, 51) - 0.5) * (40 + 110 * q); y = fy - 14 - q * 150; rect(g, x, y, 1, q < 0.5 ? 2 : 1, q < 0.4 ? HX.e4 : HX.e2); }          // embers: a few
    at(g, T.near, -cx * 1.32, fy);
  }

  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.kiln = { bg: bg, fg: fg, prime: prime, warm: warm };

  // ---------------------------------------------------------------- the light: the place is shown as it is painted; the lamps stand on the bodies only
  var PAL = null, FIRE = [1, 0.58, 0.28], WHITE = [1, 0.82, 0.56];
  function light(q, tm, cx, fy, o) {
    var L = R.Lens7.light, P = R.Pal.R7, lv = level(o, tm), dark = shut(o) || lv < 1, it = o.intro, k = dark ? it && it.door > 0 ? it.door * 0.16 : 0.08 : 0.42 + lv * 0.08, mx = MX - cx * PX;
    if (!PAL) PAL = [P.night[0]].concat(P.cloth.slice(0, 5), [P.gold[2], P.gold[3], P.gold[5]], P.bone.slice(0, 5), P.steel, P.wood, [P.stone[2], P.stone[3]], P.ember.slice(2), [P.violet[3]]);
    q.amb = [1.05, 1.05, 1.05]; q.body = dark ? [0.72, 0.74, 0.86] : [0.80, 0.77, 0.86]; q.sky = [0.12, 0.15, 0.24]; q.con = 1; q.pal = PAL;
    L(mx, fy + MY + 8, 130, k, FIRE, true, 0); if (num(o.turn) > 0.5 && !dark) L(mx, fy - 118, 110, 0.35, FIRE, true, 0);
    if (o.you && o.hotP >= 1.5 && !o.you.hidden) L(o.you.x - cx + (o.you.flip ? -20 : 20), fy + o.you.y - 32, 44, 0.2 * o.hotP, o.hotP > 2.5 ? WHITE : FIRE, true, 0);
    if (o.it && o.hotR >= 1.5 && !o.it.hidden) L(o.it.x - cx + (o.it.flip ? -20 : 20), fy + o.it.y - 32, 44, 0.2 * o.hotR, o.hotR > 2.5 ? WHITE : FIRE, true, 0);
  }
  R.Art.LIGHT6 = R.Art.LIGHT6 || {}; R.Art.LIGHT6.kiln = light;
})(globalThis.RIVAL = globalThis.RIVAL || {});
