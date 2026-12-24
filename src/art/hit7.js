// SHOW ME MY RIVAL - the weight of a blow in the seventh fight (ART7.md, "Blows"): short drawn sequences for the peaks,
// smears and stretch, broken ground, chips, dust that rolls, light that waits for a blow and answers it, a place that runs past.
//
// Paints with the pen of fx7.js on its two papers, so there is no canvas in here. An event keeps a seed and its birth;
// every frame works out which drawing it is at. Two clocks, as in fx7: loose things hang in a hit stop, light and shapes go on.
//
//   bind(api) -> H          the calls a phrase may use (ART7.md)      peak(mode, bg)  the stage's impact(): true = taken over
//   blow / steel / land     what the stage and fx7 report             wind, begin, choose    before a blow, a new exchange, the player's turn
//   frame(g, h, ox, fy, n)  a drawing instead of the scene, or false  under / over / lights  from fx7's floor, front and lights
//   form                    from rig7: the stretch of a body         owns, lone, shades   for fx7: whose steel it is; the two as cut shapes
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, P = R.Pal, R7 = P.R7, W = 180, B = null, T, X = null, E = null, st = null;
  var K = R7.cloth, G = R7.gold, O = R7.bone, S = R7.steel, N = R7.night, V = R7.violet;
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function eO(p) { p = 1 - cl(p); return 1 - p * p * p; }
  function now() { return R.Engine ? R.Engine.real : 0; }
  function brush() { if (!B && R.Art.fx7 && R.Art.fx7.brush) { B = R.Art.fx7.brush; T = B.TONE; } return B; }

  var HN = new Float32Array(256);
  (function () { var k, s = 77; for (k = 0; k < 256; k++) { s = M.imul(s ^ (s >>> 13), 1540483477) + 12345 | 0; HN[k] = ((s ^ (s >>> 15)) >>> 0) / 4294967296; } })();

  // ================================================================ where the steel is: fills bx by (grip) ex ey (point), world units
  var bx = 0, by = 0, ex = 0, ey = 0, mvx = 0, mvy = 0;
  function steelOf(a) {
    var s = a.rig7, h, d = a.flip ? -1 : 1, r, x, y;
    if (s && s.hn > 0 && a.def && a.def.hd) {
      h = s.hist; r = h[2] * PI / 180; bx = a.x + d * h[0]; by = a.y - h[1]; ex = bx + d * M.cos(r) * h[3]; ey = by - M.sin(r) * h[3];
      if (s.hn > 2) { r = h[12] * PI / 180; x = a.x + d * (h[10] + M.cos(r) * h[13]); y = a.y - h[11] - M.sin(r) * h[13]; mvx = ex - x; mvy = ey - y; } else mvx = mvy = 0;
    } else { bx = a.x + d * 9; by = a.y - 24; ex = bx + d * 26; ey = by - 6; mvx = d * 9; mvy = 2; }
  }

  // ================================================================ what has just been struck
  var I = { x: 90, y: -24, d: 1, pw: 1, m: 'S', win: null, fatal: false, ang: 0, t: -9, both: false }, ctx = null;
  function tell(x, y, d, pw, m, win, fatal, both) {
    I.x = x; I.y = y; I.d = d; I.pw = pw; I.m = m || 'S'; I.win = win; I.fatal = fatal; I.t = now(); I.both = both;
    I.ang = d > 0 ? 0 : PI;
    if (win) { steelOf(win); if (I.m === 'F' || M.abs(mvx) + M.abs(mvy) < 7) { mvx = ex - bx; mvy = ey - by; } if (mvx * d < 0) mvx = -mvx; mvx += d * 9; I.ang = M.atan2(mvy * 0.8, mvx); }
  }
  function moveOf(col) { return col === 28 || col === 27 || col === 26 ? 'G' : col === 30 || col === 29 || col === 31 ? 'F' : 'S'; }

  // ================================================================ the drawings
  // A drawing is made of the two bodies themselves, as they stand in that instant. Each is read as a field, how much of a body is here and how much light lies on it, and cut anew
  // at any size, through a camera of its own, out of three flat colours: large black shapes, a few of light, one stroke through the whole picture. On the same 180 pixels as everything else.
  // A drawing is worked out twice in its life (the second time closer) and shown from memory in between (a slow phone does it once).
  // ink, paper, accent, deep: one palette for each of the three blows and one for steel on steel. The ground is always the dark one: what moves is the shape, not the brightness of the screen
  var PAL = { S: [N[0], O[5], K[4], K[1]], G: [N[0], S[5], N[4], N[2]], F: [V[0], O[5], V[3], V[1]], X: [R7.ember[0], O[5], R7.ember[3], R7.ember[1]], D: [N[0], S[4], R7.teal[2], R7.teal[1]] }, PK = {};
  // the last three have their own paper: ink on bone and one red | grey dusk | plaster, violet and steel. T: he strikes
  var OWN = { 8: { U: [O[4], N[0], N[0], R7.stone[5]], T: [O[4], N[0], K[4], K[4]] }, 9: { U: [S[1], O[4], O[2], R7.teal[1]] }, 10: { S: [V[1], O[5], V[3], V[2]], G: [N[1], O[5], S[4], N[2]], F: [V[1], O[5], V[4], V[2]], U: [N[1], O[5], S[4], V[1]] } };
  var Q = { on: false, want: null, t0: 0, n: 0, i: -1, seed: 1, kind: ['', '', '', '', ''], ms: [0, 0, 0, 0, 0], tot: 0, x: 0, y: 0, d: 1, a: 0, m: 'S', win: null, lose: null, w: 1, dim: false, state: -1 };
  // Two bags of compositions, one for steel on steel and one for a blow that lands. A bag is emptied before anything in it comes back.
  var SEQ = { X: ['lock', 'split'], H: ['sweep', 'split', 'flung'] };
  var OLD = { close: 'sweep', hands: 'sweep', under: 'flung', burst: 'flung', lines: 'sweep', pane: 'split', blades: 'lock', hole: 'flung', ink: 'sweep', cut: 'split' };      // names that phrases may still use
  var BAG = { X: [], H: [] }, lastK = '', swaps = new Float64Array(4), swi = 0, dimAt = -9;
  function draw1(b, seed) {                  // next out of the bag; a fresh bag never opens with what closed the last
    var g = BAG[b], s = SEQ[b], k, j, t;
    if (!g.length) { for (k = 0; k < s.length; k++) g.push(s[k]); for (k = g.length - 1; k > 0; k--) { j = B.rn(k, seed) * (k + 1) | 0; t = g[k]; g[k] = g[j]; g[j] = t; } }
    if (g.length > 1 && g[g.length - 1] === lastK) { t = g[0]; g[0] = g[g.length - 1]; g[g.length - 1] = t; }
    return (lastK = g.pop());
  }
  function swapped(t) { swaps[swi = (swi + 1) & 3] = t; }
  function mayFlash(t) { var k, n = 0; for (k = 0; k < 4; k++) if (swaps[k] > 0 && t - swaps[k] < 1.05 && t - swaps[k] > 0.05) n++; return n + 2 <= 3; }      // a drawing is two changes, in and out: never more than three in any second

  function compose() {                       // what is wanted becomes one or two drawings, on the first frame it is seen
    var o = Q.want, fresh = now() - I.t < 0.05, W1, w, k, t = 0, b;
    Q.want = null; Q.on = true; Q.t0 = now(); Q.i = -1; Q.state = -1; Q.seed = (Q.seed * 5 + 37) & 4095;
    W1 = o.win || (fresh && I.win) || (st.top === 'r' ? X.V : X.P); Q.win = W1; Q.lose = W1 === X.P ? X.V : X.P;
    if (!inkable(Q.win) && !inkable(Q.lose)) { Q.on = false; return; }
    Q.d = o.d || (fresh ? I.d : Q.lose.x < W1.x ? -1 : 1);
    if (!fresh) { steelOf(W1); I.ang = Q.d > 0 ? -0.18 : PI + 0.18; I.both = !!(ctx && ctx.clash); I.m = moveOf(X.col()); I.fatal = false; I.pw = 1.3; }
    Q.x = o.x !== undefined ? o.x : fresh ? I.x : (X.P.x + X.V.x) / 2; Q.y = o.y !== undefined ? o.y : fresh ? I.y : (X.P.y + X.V.y) / 2 - 25; Q.a = o.ang !== undefined ? o.ang : I.ang;
    Q.m = o.m || (I.both ? 'X' : I.m); w = Q.w = o.w !== undefined ? o.w : I.fatal ? 2 : I.pw >= 1.25 ? 1 : 0; b = Q.m === 'X' ? 'X' : 'H';
    Q.dim = X.calm || st.act === 4;
    if (Q.dim) { if (Q.t0 - dimAt < 1.1) { Q.on = false; return; } dimAt = Q.t0; Q.m = 'D'; } else if (w < 2 && !mayFlash(Q.t0)) { Q.on = false; return; }
    if (st.act === 9 && w < 2) { Q.on = false; return; }      // the quiet one keeps its picture: a drawing only for the last blow
    Q.n = w === 2 && !Q.dim && !o.kind ? 2 : 1; for (k = 0; k < Q.n; k++) { Q.kind[k] = o.kind ? OLD[o.kind] || o.kind : draw1(b, Q.seed + k); if (!DRAW[Q.kind[k]]) Q.kind[k] = 'sweep'; Q.ms[k] = w === 2 ? 0.12 : w ? 0.115 : 0.085; t += Q.ms[k]; }
    Q.tot = t; X.hold(M.min(0.3, t + 0.05)); swapped(Q.t0); swapped(Q.t0 + t);
  }
  // the scene's place for a few hundredths of a second. true: it is drawn
  function frame(g, h, ox, fy, frozenN) {
    var t, i, k, x, pk;
    if (!X || !brush() || (!Q.want && !Q.on)) return false;
    if (Q.want) compose(); if (!Q.on) return false;
    t = now() - Q.t0; if (t < -0.01 || t >= Q.tot - 0.004) { Q.on = false; return false; }
    for (i = 0; i < Q.n - 1 && t >= Q.ms[i] - 0.004; i++) t -= Q.ms[i]; Q.i = i; k = i * 2 + (t > 0.045 && !X.calm && dear < 14 ? 1 : 0);
    x = st.act + Q.m + (Q.win === X.V); if (!PK[x]) { pk = OWN[st.act]; pk = pk && (pk[Q.m] || (Q.win === X.V ? pk.T : null) || pk.U) || PAL[Q.m]; PK[x] = pk.map(function (c) { return B.pack(c); }); }
    pk = PK[x]; GH = h * 2; if (k !== Q.state) { if (Q.state < 0) { field(g, Q.win, FA); field(g, Q.lose, FB); } Q.state = k; setup(k & 1); DRAW[Q.kind[i]](k & 1); fit(); x = clockMs(); paint(); x = clockMs() - x; dear = dear < 0 ? x : dear + (x - dear) * 0.4; }
    B.tick(st, frozenN); LUT = pk; R.Lens7.over.cover = true; R.Lens7.over.paint = plateOut; flat = 2; return true;
  }
  var LUT = null; function plateOut(V, o) { var k, n = W * o.h; for (k = 0; k < n; k++) o.px[k] = LUT[PIC[k]]; }
  var dear = -1; function clockMs() { return typeof performance !== 'undefined' ? performance.now() : 0; }      // what one costs, in ms: a slow phone works each of them out only once
  var FY = 0, OX = 0, GH = 0, flat = 0, PIC = new Uint8Array(W * 420), PI2 = new Uint8Array(W * 420);

  // ---------------------------------------------------------------- a body as a field
  var FW = 304, FH = 240, FA = blankField(), FB = blankField(), TMP = new Float32Array(FW * FH), HIS = new Int32Array(64), INL = null;
  function blankField() { return { on: false, m: new Float32Array(FW * FH), v: new Float32Array(FW * FH), w: 0, h: 0, x0: 0, y0: 0, dir: 1, t1: 1, t2: 1, a: null, x: 0, y: 0, z: 1, rot: 0, hi: 1, mid: 2, dk: 0, show: true, sx: 0, sy: 0, ux: 1, uy: 0, sl: 0, co: 1, si: 0 }; }
  function inkable(a) { return !!(a && !a.hidden && a.rig7 && a.rig7.ix); }
  function soft(p, w, h, n) {                // a small soft brush over a field, n times
    var x, y, o, a, b, c; while (n--) { for (y = 0; y < h; y++) { o = y * w; a = 0; b = p[o]; for (x = 0; x < w; x++, o++) { c = x < w - 1 ? p[o + 1] : 0; p[o] = (a + b + b + c) * 0.25; a = b; b = c; } } for (x = 0; x < w; x++) { o = x; a = 0; b = p[o]; for (y = 0; y < h; y++, o += w) { c = y < h - 1 ? p[o + w] : 0; p[o] = (a + b + b + c) * 0.25; a = b; b = c; } } }
  }
  function field(g, a, f) {
    var s, w, h, n, k, c, x, y, o, m = f.m, v = f.v, t = TMP, i, lx, q, r;
    f.on = false; f.a = a; if (!a || a.hidden) return; X.body(g, a, -999, 0, 1, N[0], 1); s = a.rig7; if (!s || !(s.x1 >= s.x0)) return;      // called once off the paper, so that it stands as it stands now
    if (!INL) { INL = new Float32Array(256); for (k = 1; k < P.rgb.length; k++) { c = P.rgb[k]; INL[k] = (M.max(c[0], c[1], c[2]) + c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 510; } }
    w = f.w = s.x1 - s.x0 + 1; h = f.h = s.y1 - s.y0 + 1; f.x0 = s.x0; f.y0 = s.y0; f.dir = s.dir; n = w * h; i = s.ix; f.on = true;
    for (k = 0; k < n; k++) { c = i[k]; m[k] = c ? 1 : 0; v[k] = t[k] = INL[c]; }
    soft(m, w, h, 1); soft(v, w, h, 1); soft(t, w, h, 5);
    // the light comes from where the blow is, and from above
    lx = (Q.x - a.x) * s.dir > 0 ? 1 : -1; HIS.fill(0); q = 0;
    for (y = 0, o = 0; y < h; y++) for (x = 0; x < w; x++, o++) { if (m[o] < 0.3) { v[o] = 0; continue; } k = o + lx * 5 - w * 3; r = x + lx * 5 < 0 || x + lx * 5 >= w || k < 0 ? 1 : 1 - m[k]; v[o] = M.max(0, M.min(0.999, (t[o] * 1.1 + (v[o] - t[o]) * 1.35) / (0.35 + 0.65 * m[o]) * 0.75 + r * 0.24)); HIS[v[o] * 64 | 0]++; q++; }
    for (k = 63, n = 0; k > 0 && n + HIS[k] < q * 0.24; k--) n += HIS[k]; f.t1 = (k + 1) / 64; for (; k > 0 && n + HIS[k] < q * 0.42; k--) n += HIS[k]; f.t2 = M.min(f.t1 - 0.03, (k + 1) / 64);
    soft(m, w, h, 1); steelOf(a); f.sx = bx - a.x; f.sy = by - a.y; f.ux = ex - bx; f.uy = ey - by; f.sl = M.sqrt(f.ux * f.ux + f.uy * f.uy); if (f.sl > 0) { f.ux /= f.sl; f.uy /= f.sl; for (k = 0; k < 6; k++) { c = f.sl * (0.35 + 0.1 * k); for (n = -1; n < 2; n += 2) { x = M.round((f.sx + f.ux * c - f.uy * 3.4 * n) * 2 * f.dir + 152 - f.x0); y = M.round((f.sy + f.uy * c + f.ux * 3.4 * n) * 2 + 216 - f.y0); if (x >= 0 && y >= 0 && x < w && y < h && m[y * w + x] > 0.5) { f.sl = 0; k = 9; break; } } } }      // a broad weapon, or one with a body behind it, stays as it was read
  }

  // ---------------------------------------------------------------- the camera, the ground, the stroke
  // C: contact at cx, cy on the paper (fine pixels), z paper pixels a unit, roll, ky / kx how much nearer the lower / right part is, a lens that swells round lx, ly
  var C = { cx: 180, cy: 180, wx: 0, wy: 0, z: 4, roll: 0, kx: 0, ky: 0, lx: 0, ly: 0, lr: 90, lk: 0, seed: 1 };
  // Z: the blow. a its way on the paper, w half its width, bow, from .. to along it (fine pixels from the contact), over: before the bodies too. twin: a second one
  var Z = { on: true, a: 0, w: 20, bow: 0, from: -400, to: 400, top: false, over: true, c: 1, twin: 0 };
  var J = { round: 0, rays: 0, rin: 60, way: 0, floor: true, split: 0 };                          // the ground: a flat patch of the deep colour, wedges that run along the blow or to the contact
  function setup(s) {
    var d = Q.d; C.wx = Q.x; C.wy = Q.y; C.cx = 180; C.cy = GH * 0.52; C.z = 4.4; C.roll = -0.1 * d; C.kx = 0; C.ky = 0.0012; C.lk = 0; C.lr = 90; C.lx = 180; C.ly = C.cy; C.seed = (Q.seed * 7 + Q.i * 31 + s * 57) & 255; C.z *= 1 + 0.05 * s;
    Z.on = true; Z.a = Q.a; Z.w = 18 + 5 * Q.w; Z.bow = 0; Z.from = -420; Z.to = 420; Z.top = false; Z.over = true; Z.twin = 0; Z.c = 1;
    if (Q.m === 'S') Z.bow = -d * 46; else if (Q.m === 'G') { Z.w *= 1.3; Z.to = 60; } else if (Q.m === 'F') { Z.w *= 0.5; Z.twin = 1; } else if (Q.m === 'X') { Z.twin = 2; Z.to = 34; }
    J.round = 0; J.rays = 0; J.rin = 90; J.way = 1; J.floor = true; J.split = 0;
    body(FA, 1, 0, 0, 1); body(FB, 1, 0, 0, 0);
  }
  function fit() {                           // whoever is in the picture stays in it
    var f, i, l, n = 0, x = 0, y = 0; for (f = FA, i = 0; i < 2; i++, f = FB) if (f.on && f.show && !f.rot) { l = M.abs(f.a.x - C.wx) + 15; if (C.z * l > 172) C.z = M.max(2.4, 172 / l); l = M.abs(f.a.y - 24 - C.wy) + 24; if (C.z * l > GH * 0.52) C.z = M.max(2.4, GH * 0.52 / l); x += f.a.x; y += f.a.y - 25; n++; }
    if (n) { C.cx = 180 - M.max(-90, M.min(90, (x / n - C.wx) * C.z * 0.8)); C.cy -= M.max(-70, M.min(70, (y / n - C.wy) * C.z * 0.6)); }      // the middle of the paper is between the two, the blow is where it is
  }
  function body(f, z, x, y, lit) { f.z = z; f.x = x; f.y = y; f.rot = 0; f.hi = lit ? 1 : 2; f.mid = lit ? 2 : 3; f.dk = 0; f.show = true; if (st.act === 8) { f.hi = 0; f.mid = f.dk = 1; } }      // on paper the bodies are the ink
  function vn(x, y) { var i = M.floor(x), j = M.floor(y), a = x - i, b = y - j, k = (i * 37 + j * 91) & 255, l = (i * 37 + 37 + j * 91) & 255; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return (HN[k] * (1 - a) + HN[l] * a) * (1 - b) + (HN[(k + 91) & 255] * (1 - a) + HN[(l + 91) & 255] * a) * b; }
  // steel is drawn, not read: a line that does not tremble, light above and shade below. 1, 2, or 0 beside it
  function steelAt(f, wx, wy) {
    var dx = (wx - C.wx) / f.z - f.x + C.wx - f.a.x - f.sx, dy = (wy - C.wy) / f.z - f.y + C.wy - f.a.y - f.sy, l, q, w; if (f.sl < 6) return 0; if (f.rot) { l = dx + f.sx; q = dy + f.sy + 24; dx = l * f.co - q * f.si - f.sx; dy = l * f.si + q * f.co - 24 - f.sy; }
    l = dx * f.ux + dy * f.uy; q = (dy * f.ux - dx * f.uy) * (f.ux < 0 ? -1 : 1); if (l < 3 || l > f.sl + 1) return 0; w = l / (f.sl + 1); w = 1.5 * (1 - w * 0.3) * M.min(1, (1 - w) * 7); return q > w || q < -w ? 0 : q < w * 0.25 ? 1 : 2;
  }
  function look(f, wx, wy) {           // the tone of a body at a point of the world, or -1
    var dx = (wx - C.wx) / f.z - f.x + C.wx - f.a.x, dy = (wy - C.wy) / f.z - f.y + C.wy - f.a.y, x, y, i, j, a, b, o, m, v, w = f.w, t;
    if (f.rot) { t = dx; dy += 24; dx = dx * f.co - dy * f.si; dy = t * f.si + dy * f.co - 24; }
    if (f.sl > 6) { a = dx - f.sx; b = dy - f.sy; x = a * f.ux + b * f.uy; y = b * f.ux - a * f.uy; if (x > 4 && y < 2.6 && y > -2.6) return x > f.sl + 4 ? -2 : -1; }
    x = dx * 2 * f.dir + 152 - f.x0 - 0.5; y = dy * 2 + 216 - f.y0 - 0.5; if (x < -1 || y < -1 || x >= w || y >= f.h) return -2;
    i = M.floor(x); j = M.floor(y); a = x - i; b = y - j; if (i < 0) { i = 0; a = 0; } if (j < 0) { j = 0; b = 0; } if (i >= w - 1) { i = w - 2; a = 1; } if (j >= f.h - 1) { j = f.h - 2; b = 1; } if (i < 0 || j < 0) return -1;
    o = j * w + i; m = (f.m[o] * (1 - a) + f.m[o + 1] * a) * (1 - b) + (f.m[o + w] * (1 - a) + f.m[o + w + 1] * a) * b; if (m < 0.2) return -1; if (m < 0.36) return 4;
    v = (f.v[o] * (1 - a) + f.v[o + 1] * a) * (1 - b) + (f.v[o + w] * (1 - a) + f.v[o + w + 1] * a) * b; return v > f.t1 ? f.hi : v > f.t2 ? f.mid : f.dk;
  }
  var TAPER = new Float32Array(130); (function () { for (var k = 0; k < 130; k++) TAPER[k] = M.pow(M.sin(PI * M.pow(M.min(1, k / 128), 0.8)), 0.8) || 0; })();
  function turn(y, x) {                      // atan2 / PI, quickly
    var a = x < 0 ? -x : x, b = y < 0 ? -y : y, q = (a < b ? a / b : b / a) || 0, v = q * (0.25 + 0.0869 * (1 - q)); if (a < b) v = 0.5 - v; if (x < 0) v = 1 - v; return y < 0 ? -v : v;
  }
  function inked(k, side) { return side < 0 && Q.win !== X.V ? k ? 0 : 1 : k; }      // where the ground is ink itself, the ink of a body turns to paper
  function stroke(c) { return Q.win === X.V ? 2 : c === 1 || c === 2 ? 0 : 1; }      // his is red; yours is ink on the page and page on the ink
  function paint() {
    var ink = st.act === 8, ix, iy, x, y, o = 0, dx, dy, u, v, w, k, cr = M.cos(C.roll), sr = M.sin(C.roll), ca = M.cos(Z.a), sa = M.sin(Z.a), s, t, c, n = 0, wx, wy, f, q, r, sd = C.seed, a, b, l, br, z = 1 / C.z, side, i, ll = C.lr * C.lr * 4, rr = J.round * J.round, go = Z.w + 10, H = GH >> 1;
    for (f = FA, i = 0; i < 2; i++, f = FB) if (f.rot) { f.co = M.cos(f.rot); f.si = M.sin(f.rot); }
    for (iy = 0, y = 1; iy < H; iy++, y += 2) for (ix = 0, x = 1; ix < W; ix++, x += 2, o++) {
      dx = x - C.cx; dy = y - C.cy; s = dx * ca + dy * sa; t = -dx * sa + dy * ca;
      n = vn(x * 0.035 + 0.3 + sd, y * 0.035) - 0.5;                  // the scissors: a line bends a little, slowly
      side = 0; if (J.split) { side = t + n * 4 < 0 ? -1 : 1; dx += ca * J.split * side; dy += sa * J.split * side; }
      u = dx * cr + dy * sr; v = -dx * sr + dy * cr; w = 1 / (1 + C.kx * u + C.ky * v); if (!(w > 0.2)) w = 0.2; if (w > 4) w = 4;      // paper -> world
      if (C.lk) { l = x - C.lx; q = y - C.ly; l = l * l + q * q; if (l < ll) { l = 1 - l / ll; w /= 1 + C.lk * l * l * l; } }
      wx = C.wx + (u + n * 3) * w * z; wy = C.wy + (v + n * 3) * w * z;
      // the ground
      c = J.round ? dx * dx + dy * dy < rr * (1 + n * 0.08) ? 3 : 0 : side ? side < 0 ? 2 : 0 : t < 0 && t > -150 - 60 * n ? 3 : 0;
      if (J.way && !side) { k = M.floor(t / 26); b = HN[(k * 29 + sd) & 255]; if (b > 0.35) { r = (s + 460 * HN[(k * 53 + sd) & 255] - 230) / (120 + 260 * b); if (r > -1 && r < 1) { l = t - (k + 0.5) * 26; r = (1 - r * r) * (3 + 7 * HN[(k * 71 + sd) & 255]); if (l < r && l > -r) c = c === 3 ? 0 : 3; } } }
      if (J.rays && (q = dx * dx + dy * dy) > rr) { q = M.sqrt(q); r = turn(dy, dx) * J.rays + J.rays; k = M.floor(r); b = HN[(k * 29 + sd) & 255]; l = (q - J.round - 90 * HN[(k * 53 + sd) & 255]) / 200; if (l > 0) { r = r - k - 0.5; if (r < 0) r = -r; if (r < (0.14 + 0.3 * b) * M.min(1, l * 1.4)) c = b > 0.86 ? 2 : 3; } }
      if (J.floor && wy > 1.5 && side >= 0) c = wy < 4 ? 0 : 3;
      // the blow: one stroke, solid, split at its end by a cut or two
      br = -1;
      if (Z.on && (Z.twin === 2 || Z.bow || t < go && t > -go)) for (i = Z.twin ? 1 : 0; i >= 0; i--) {
        if (i && Z.twin === 2) { q = -dx * ca + dy * sa; l = dx * sa + dy * ca; } else { q = s; l = t; }      // steel on steel: the other comes from his side
        r = (q - Z.from) / (Z.to - Z.from); if (r <= 0 || r >= 1) continue;
        l += Z.bow * (q * q / 40000) * (i && Z.twin === 2 ? -1 : 1) - (i && Z.twin === 1 ? 26 : 0) + n * 3;
        b = Z.w * (Z.to < 200 ? 0.35 + 0.65 * r : TAPER[r * 128 | 0]) * (i ? 0.55 : 1); if (l > b || l < -b) continue;
        if (b > 9 && (l > b * 0.3 && l < b * 0.3 + (r - 0.58) * 16 || l < b * -0.4 && l > b * -0.4 - (r - 0.7) * 14)) continue;
        br = i ? 2 : l > b - 4 - 3 * r ? 2 : Z.c;
      }
      // the one it reached, the blow, the one who struck
      if (br >= 0 && !Z.over) c = ink ? stroke(c) : br;
      if (FB.on && FB.show) { k = look(FB, wx, wy); b = k > -2 ? steelAt(FB, wx, wy) : 0; if (b) k = ink || b === 2 ? FB.mid : FB.hi; if (k === 4) k = c || side || ink ? 0 : 3; if (k >= 0) c = ink ? inked(k, side) : side < 0 ? (k === 2 ? 3 : 0) : k; }
      if (br >= 0 && Z.over) c = ink ? stroke(c) : br;
      if (FA.on && FA.show) { k = look(FA, wx, wy); b = k > -2 ? steelAt(FA, wx, wy) : 0; if (b) k = ink || b === 2 ? FA.mid : FA.hi; if (k === 4) k = c || side || ink ? 0 : 3; if (k >= 0) c = ink ? inked(k, side) : side < 0 ? (k === 1 ? 1 : k === 2 ? 3 : 0) : k; }
      if (br >= 0 && Z.top && k !== FA.hi) c = ink ? stroke(c) : br;
      PIC[o] = c;
    }
    clean(H); clean(H); crumbs(H);
  }
  var CNT = new Uint8Array(4);
  function clean(h) {                        // what is smaller than a cut of the scissors goes to its neighbours
    var x, y, o, k, a, b; PI2.set(PIC.subarray(0, W * h));
    for (y = 1; y < h - 1; y++) for (x = 1, o = y * W + 1; x < W - 1; x++, o++) {
      a = PI2[o]; if (a === PI2[o - 1] && a === PI2[o + 1] && a === PI2[o - W] && a === PI2[o + W]) continue;
      CNT[0] = CNT[1] = CNT[2] = CNT[3] = 0; for (k = -1; k < 2; k++) { CNT[PI2[o + k - W]]++; CNT[PI2[o + k]]++; CNT[PI2[o + k + W]]++; } if (CNT[a] > 3) continue;
      for (k = 0, b = a; k < 4; k++) if (CNT[k] > CNT[b]) b = k; PIC[o] = b;
    }
  }
  // and no crumbs: a patch of fewer than fourteen pixels takes the colour it lies on
  var QU = new Int32Array(W * 420), SEEN = new Uint8Array(W * 420);
  function crumbs(h) {
    var n = W * h, o, k, a, b, c, q, e, j; SEEN.fill(0);
    for (o = W; o < n - W; o++) {
      if (SEEN[o]) continue; c = PIC[o]; QU[0] = o; SEEN[o] = 1; e = 1; b = c;
      for (q = 0; q < e; q++) for (a = QU[q], j = 0; j < 4; j++) { k = j === 0 ? a - 1 : j === 1 ? a + 1 : j === 2 ? a - W : a + W; if (k < 0 || k >= n) continue; if (PIC[k] !== c) b = PIC[k]; else if (!SEEN[k]) { SEEN[k] = 1; QU[e++] = k; } }
      if (e < 14 && b !== c) for (q = 0; q < e; q++) PIC[QU[q]] = b;
    }
  }
  var DRAW = {
    // the whole of it: both, from low down, and the blow from edge to edge between them
    sweep: function (s) { C.z = 3.8 * (1 + 0.06 * s); C.ky = 0.0018; C.lk = 0.3; C.lr = 110; },
    // the picture is cut, and has slipped
    split: function (s) { C.z = 3.7; J.split = 7 + 7 * s; Z.w = 5; Z.twin = 0; Z.bow = 0; Z.from = -460; Z.to = 460; Z.top = true; J.way = 0; },
    // steel on steel, near
    lock: function (s) { C.z = 5.4 * (1 + 0.06 * s); C.roll = 0.14 * Q.d; body(FB, 1, 0, 0, 1); J.way = 0; J.rays = 13; J.round = 150; Z.w *= 0.5; Z.over = false; },
    // nobody but him, and he has no ground
    flung: function (s) { FA.show = false; body(FB, 1, 0, 0, 1); FB.rot = Q.d * (1.3 + 0.12 * s); C.z = 4.4 * (1 + 0.05 * s); C.wx = Q.lose.x; C.wy = Q.lose.y - 24; C.ky = -0.002; J.floor = false; J.way = 0; J.rays = 11; J.round = 140; Z.over = false; }
  };

  // ================================================================ what is thrown, broken and pushed
  // stone, slate, page, water, plank, plank, glass: half width and depth of a plate, how high it jumps, what lies under it
  var MAT = {
    1: { w: 9, z: 5, up: 8, tone: [R7.stone[4], R7.stone[3], R7.stone[1]], hot: 0 }, 2: { w: 7, z: 4, up: 10, tone: [S[3], S[2], S[0]], hot: 0 }, 3: { w: 8, z: 4, up: 12, tone: [O[3], O[1], R7.wood[0]], hot: 0 }, 4: { w: 0, z: 0, up: 0, tone: [R7.teal[3], R7.teal[2], R7.teal[0]], hot: 0 },
    5: { w: 13, z: 3, up: 9, tone: [R7.bronze[3], R7.bronze[2], R7.bronze[0]], hot: 1 }, 6: { w: 14, z: 3, up: 8, tone: [R7.wood[4], R7.wood[3], R7.wood[1]], hot: 0 }, 7: { w: 8, z: 5, up: 11, tone: [S[4], R7.teal[2], R7.teal[0]], hot: 0 },
    8: { w: 5, z: 2, up: 0, tone: [R7.ember[4], R7.ember[4], R7.ember[4]], hot: 0 }, 9: { w: 5, z: 2, up: 0, tone: [S[3], S[1], S[1]], hot: 0 }, 10: { w: 5, z: 2, up: 0, tone: [O[5], S[4], V[2]], hot: 0 }
  };
  var EN = 18, ei = 0, ev = [], k0, ice0 = 0, skip = 0, choosing = false, thin = 0, gust = 0, gustD = 1, gx = 90, lastR = 0;
  for (k0 = 0; k0 < EN; k0++) ev.push({ k: '', on: false, x: 0, y: 0, d: 1, pw: 1, a: 0, n: 0, seed: 0, t0: 0, i0: 0, c: 0, lie: 0, run: 0, old: 0 });
  function add(k, x, y, d, pw) {
    var e = ev[ei = (ei + 1) % EN]; e.k = k; e.on = true; e.x = x; e.y = y; e.d = d < 0 ? -1 : 1; e.pw = pw; e.a = 0; e.n = 0; e.seed = (e.seed * 3 + 71 * ei + 13) & 0xffff; e.t0 = st.clock; e.i0 = B ? B.ice() : 0; e.c = 0; e.lie = e.run = 0; e.old = 0; return e;
  }
  function clear() { var k; for (k = 0; k < EN; k++) ev[k].on = false; Q.on = false; Q.want = null; gust = 0; dimT = dimK = 0; dragT = 0; flat = 0; }
  function age() {                           // once a frame, before anything of ours is drawn
    var k, e, i = B.ice(), t = now(), r = t - lastR; lastR = t; r = M.min(0.05, M.max(0, r)); if (flat > 0) flat--;
    thin = cl(thin + (choosing ? r * 5 : -1)); gust *= M.max(0, 1 - 3.2 * r); if (gust < 0.02) gust = 0; if (R.Art.wind7 !== undefined || gust) R.Art.wind7 = gustD * gust * 170;
    if (dimT > 0) { dimT -= r; dimK += (dimW - dimK) * M.min(1, r * 22); if (dimT <= 0) dimW = 0; } else dimK *= M.max(0, 1 - 5.5 * r); if (dimK < 0.01) dimK = 0;
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on) continue; e.lie = st.clock - e.t0 + (i - e.i0) * 0.1; e.run = st.clock - e.t0 + (i - e.i0) * 0.8; if (e.old > 0) { e.old += r; if (e.old > 0.4) e.on = false; } if (e.lie > 9) e.on = false; }
  }
  function lying(e) { return e.k === 'slab' || e.k === 'chips' || e.k === 'gash'; }
  function quietOf(e, i) { return thin > 0 && B.rn(i, e.seed + 77) < thin; }      // the player's turn: what flies is gone within a fifth of a second

  function slabs(e) {                        // plates jump one after the other along the line of the cut, fall, and never lie quite true again. Two faces and one lit edge each
    var q = MAT[e.act] || MAT[1], k, n = e.n, u, h, x, y, w, z, tl, s = e.seed, sink = e.old > 0 ? 1 - e.old / 0.4 : 1, c0 = B.pack(q.tone[0]), c1 = B.pack(q.tone[1]), c2 = B.pack(q.tone[2]), ink = B.pack(N[0]), d = e.d, o, l, t = B.on2(e.lie), a, b;
    x = B.X(e.x); B.seg(x, B.Y(4), x + d * n * q.w * M.min(1, t * 9) * sink, B.Y(6), 2, 1, ink);
    for (k = n - 1; k >= 0; k--) {
      u = t - k * 0.034; if (u <= 0) continue; w = q.w * (0.45 + 0.4 * B.rn(k, s + 5)); z = 1.5 + q.z * 0.4 * B.rn(k, s + 6); x = B.X(e.x + d * (5 + k * q.w * 1.25)); y = B.Y(5 + (k & 1) * 3); if (x < -20 || x > W + 20) continue;
      u = u < 0.06 ? u / 0.06 : u < 0.46 ? 1 - M.pow((u - 0.06) / 0.4, 2) : 0; h = q.up * (0.7 + 0.8 * B.rn(k, s + 8)) * (0.6 + 0.5 * e.pw) * (1 - 0.6 * k / n) * u * sink; tl = (2 + 2 * B.rn(k, s + 9) + h * 0.5) * sink; l = d * (B.rn(k, s + 11) > 0.3 ? 1 : -1) > 0; o = 2 - 4 * B.rn(k, s + 10);
      a = l ? tl : 0; b = l ? 0 : tl;        // the edge near the blow stands higher than the far one
      B.pt(x - w, y - z); B.pt(x + w + o, y - z); B.pt(x + w, y + z + 1); B.pt(x - w + o, y + z + 1); B.fill(q.hot && t < 1.2 ? T.E[t < 0.4 ? 2 : 3] : ink);
      B.pt(x - w + o, y + z - h - a); B.pt(x + w, y + z - h - b); B.pt(x + w, y + z - h - b + 4); B.pt(x - w + o + 1, y + z - h - a + 4); B.fill(c2);
      B.pt(x - w, y - z - h - a); B.pt(x + w + o, y - z - h - b); B.pt(x + w, y + z - h - b); B.pt(x - w + o, y + z - h - a); B.fill(k & 1 ? c1 : c0);
      if (tl > 1) B.seg(x - w + o, y + z - h - a, x + w, y + z - h - b, 1, 1, B.act(e.act).dust[2]);
    }
  }
  function chips(e, front) {                 // splinters: they have weight. Out along the blow, a bounce, and there they lie
    var A = B.act(e.act), q = MAT[e.act] || MAT[1], k, s = e.seed + 40, a, v, f, x, y, t = B.on2(e.lie), z = e.old > 0.2 ? 0.6 : 1, c0 = B.pack(q.tone[0]), c1 = B.pack(q.tone[2]), n = M.min(A.bare ? 3 : 7, e.n), S;
    for (k = 0; k < n; k++) {
      f = 1 + 15 * B.rn(k, s); if (f > 9 !== front) continue;
      a = (e.d > 0 ? -0.62 : PI + 0.62) + (B.rn(k, s + 2) - 0.5) * 1.25; v = (90 + 170 * B.rn(k, s + 3)) * (0.7 + 0.35 * e.pw); B.ball(e.x + e.d * 10 * B.rn(k, s + 4), e.y, M.cos(a) * v, M.sin(a) * v, 620, t, f, 0.36);
      if (A.bare && (B.at.down > 0.12 || thin > 0)) continue; if (!B.at.down && quietOf(e, k)) continue; x = B.X(B.at.x); y = B.Y(B.at.y); if (x < -5 || x > W + 5) continue; S = B.C.sc;
      if (q.w === 0) { if (!B.at.down) B.seg(x - B.at.vx * 0.014 * S, y - B.at.vy * 0.014 * S, x, y, S, 2 * S, A.dust[2]); else if (B.at.down < 0.3) B.arcs(x, y, (2 + 14 * B.at.down) * S, (1 + 4 * B.at.down) * S, S, A.dust[B.at.down < 0.15 ? 2 : 3], B.at.down < 0.15 ? 4095 : 0xdb7); continue; }
      v = (0.7 + 1.1 * B.rn(k, s + 1) * B.rn(k, s + 7)) * z; if (e.act === 3) { v = M.round((1 + 2 * v) * S); B.box(x - v / 2, y - v + 1, v, v, c0); if (v > 2) B.box(x - v / 2, y, v, 1, c1); } else B.chip(x, y, B.at.down ? 3 : k + (t * 15 | 0), v, c0, c1);      // his world breaks into squares
    }
  }
  function wall(e) {                         // dust with a front: the newest cloud leads, the older ones behind it come apart
    var A = B.act(e.act), k, n = A.bare ? 2 : e.pw > 0.9 ? 4 : 3, t = B.on2(e.lie), x = e.x + e.d * (4 + (38 + 26 * e.pw) * (1 - M.exp(-4 * t))), d, z = M.min(1.5, 0.75 + 0.5 * e.pw); if (thin > 0) t += thin * 0.4;
    for (k = 0; k < n; k++) { d = (t + (n - 1 - (n - 1 - k)) * 0.05) / (0.085 + 0.02 * e.pw) | 0; if (d > 4) continue; if (A.water || A.wet) B.crown(B.X(x - e.d * k * 13 * M.min(1, t * 9)), B.Y(2), d, z * (1 - 0.14 * k), k & 1 ? -1 : 1, A.dust); else B.puff(B.X(x - e.d * k * 13 * M.min(1, t * 9)), B.Y(2 - (A.up ? d * 3 : 0)), d, z * (1 - 0.14 * k), k & 1 ? -1 : 1, A.dust); }
  }
  function scraps(e) {                       // a piece or two of his mantle: they fall like cloth, one fold after another, long after the blow
    var A = B.act(e.act), k, s = e.seed + 60, t, x, y, a, w, f, l, S = B.C.sc, n = M.min(2, e.n);
    for (k = 0; k < n; k++) {
      if (quietOf(e, k)) continue; t = B.on2(e.lie) - 0.034 * k; l = 1.3 + 0.6 * B.rn(k, s); if (t < 0 || t > l) continue; f = (1 - M.exp(-3 * t)) / 3; a = t * (2.6 + 2 * B.rn(k, s + 1)) + k * 2;
      x = B.X(e.x + e.d * (70 + 90 * B.rn(k, s + 2)) * f + M.sin(a) * 6 * cl(t * 2)); y = B.Y(M.min(4, e.y - (110 + 90 * B.rn(k, s + 3)) * f + 20 * t * t + 16 * t)); w = (t > l - 0.15 ? 2 : 4) * S; f = M.round(M.sin(a * 1.3 + k) * 2) * S; l = M.round(M.cos(a) * 1.4) * S;
      B.pt(x - w, y - l); B.pt(x, y - f - S); B.pt(x, y - f + 2 * S); B.pt(x - w, y - l + 2 * S); B.fill(B.pack(A.thread[0])); B.pt(x, y - f - S); B.pt(x + w, y + l); B.pt(x + w * 0.8, y + l + 2 * S); B.pt(x, y - f + 2 * S); B.fill(B.pack(A.thread[1]));
    }
  }
  function bare() { return !!B.act(st.act).bare; }
  function falling(e) {                      // the place lets go of a little of itself: three crumbs, from above (ash: from below)
    var A = B.act(e.act), k, s = e.seed + 80, t = B.on2(e.lie) - 0.12, v, S = B.C.sc;
    for (k = 0; k < 3; k++) { v = t - 0.2 * k; if (v < 0 || v > 0.9 || quietOf(e, k)) continue; B.box(B.X(e.x + (B.rn(k, s) - 0.5) * 130), B.Y(A.up ? -20 * v - 60 * v * v : M.min(3, -110 + 25 * B.rn(k, s + 2) + 165 * v * v)), M.round((k ? 2 : 3) * S), M.round((v > 0.3 && !A.up ? 3 : 2) * S), A.dust[k ? 3 : 2]); }
  }
  function veinY(e, k) { return k * 1.3 + (B.rn(k, e.seed + 30) - 0.5) * 5; }
  function vein(e, x, y, w, a, b, th, c) {   // a crack: seven short lines, thickest a third of the way along
    var k; for (k = 0; k < 7; k++) if (k >= a && k <= b) B.seg(x + e.d * w * k / 7, y + veinY(e, k), x + e.d * w * (k + 1) / 7, y + veinY(e, k + 1), k === 0 || k > 4 ? M.min(th, 1) : th, k > 3 ? 1 : th, c);
  }
  function gash(e) {                         // the line of the cut goes on in the floor. It glows, and cools from its ends
    var t = B.on2(e.lie), w = e.n * M.min(1, t * 16 + 0.2), x = B.X(e.x), y = B.Y(4), A = B.act(e.act), k, r, d; if (e.old > 0.25) return;
    if (A.water) { d = t / 0.1 | 0; if (d < 4) for (k = 0; k < 2; k++) B.seg(x + e.d * w * d * 0.18, y + k * 3, x + e.d * w * (1 - 0.2 * k), y + k * 3 + 2, d < 2 ? 2 : 1, 1, A.dust[k ? 3 : d < 2 ? 1 : 2]); return; }
    if (st.act > 7) { if (e.old > 0) w *= 0.6; B.pt(x, y); B.pt(x + e.d * w * 0.3, y - 1.4); B.pt(x + e.d * w, y + 3); B.pt(x + e.d * w * 0.3, y + 1.4); B.fill(st.act === 8 ? B.INV : B.pack(N[1])); return; }      // on paper, on parquet: one clean cut
    vein(e, x, y, w, 0, 6, e.old > 0 ? 1 : 3, B.pack(N[0])); for (k = 1; k < 6; k += 2) { r = B.rn(k, e.seed); B.seg(x + e.d * w * k / 7, y + veinY(e, k), x + e.d * (w * k / 7 + 5 + 6 * r), y + veinY(e, k) + (k & 2 ? -3 : 4), 1, 1, B.pack(N[0])); }
    d = t < 0.1 ? 0 : t < 0.35 ? 1 : t < 0.7 ? 2 : t < 1.1 ? 3 : 4; if (d < 4 && thin < 1 && !bare()) vein(e, x, y, w, d > 2 ? 2 : d > 1 ? 1 : 0, d > 2 ? 3 : d > 1 ? 4 : 6, d < 2 ? 2 : 1, T.E[d < 2 ? 1 : d]);
  }
  function edge(e) {                         // steel that has met steel stays hot where it was touched: two drawings
    var u = e.run / 0.2, k, a, l, x0, y0, x1, y1, m, dx, dy, w = 0.2 + 0.1 * e.pw, S = B.C.sc;
    if (u >= 1) return; if (u > 0.5) w *= 0.5;
    for (k = 0; k < 2; k++) { a = k ? X.V : X.P; if (a.hidden || !a.def || !a.def.hd) continue; steelOf(a); dx = ex - bx; dy = ey - by; l = dx * dx + dy * dy || 1; if (e.c < 2) { m = cl(((e.x - bx) * dx + (e.y - by) * dy) / l); if (k) e.a = M.max(0.25, m); else e.m = M.max(0.25, m); e.c++; } m = k ? e.a : e.m;
      x0 = M.max(0.12, m - w); x1 = M.min(0.98, m + w); y0 = B.Y(by + dy * x0); y1 = B.Y(by + dy * x1); x0 = B.X(bx + dx * x0); x1 = B.X(bx + dx * x1); B.seg(x0, y0, x1, y1, S, u < 0.5 ? 2 * S : S, T.E[u < 0.5 ? 1 : 2]); }
  }
  // Speed on a page that must stay a page: a few strokes along the way, blunt in front and drawn out behind, under the two of them. Three drawings in turn, 13 a second
  var goX = 1, goY = 0;
  function strokes() {
    var l = M.floor(st.clock * 13) % 3, k, u, v, n = st.act === 9 ? 3 : 6, L, w, up = M.abs(goX) < 0.5, d = (up ? goY : goX) < 0 ? -1 : 1, f = B.Y(-14), c = st.act === 8 ? B.INV : B.pack(st.act === 9 ? O[2] : S[3]), x, s;
    for (k = 0; k < n; k++) {
      s = l * 40 + k * 7; u = B.rn(k, s) * 200 - 10; L = 34 + 70 * B.rn(k, s + 1); w = B.rn(k, s + 2) > 0.6 ? 3 : 2;
      if (up) { v = (k + 0.2 + 0.6 * B.rn(k, s + 3)) * 180 / n | 0; x = u * 0.6; B.pt(v, x); B.pt(v + w, x); B.pt(v + 1, x - d * L); B.pt(v, x - d * L); } else { v = ((k + 0.2 + 0.6 * B.rn(k, s + 3)) * (f - 6) / n | 0) + 4; B.pt(u, v); B.pt(u, v + w); B.pt(u - d * L, v + 1); B.pt(u - d * L, v); } B.fill(c);
    }
  }
  function under() {
    var k, e; if (!X || !brush()) return; age(); if (drag > 0 && bare()) strokes();
    for (k = 0; k < EN; k++) { e = ev[(ei + 1 + k) % EN]; if (!e.on) continue; if (e.k === 'gash') gash(e); else if (e.k === 'slab') slabs(e); }
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on) continue; if (e.k === 'wall') wall(e); else if (e.k === 'chips') chips(e, false); }
  }
  function over() {
    var k, e; if (!X || !B) return;
    if (!choosing && !X.off()) { trail(X.P, TRK[0]); trail(X.V, TRK[1]); }
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on) continue; if (e.k === 'chips') chips(e, true); else if (e.k === 'rags') scraps(e); else if (e.k === 'fall') falling(e); else if (e.k === 'edge' && thin === 0) edge(e); }
  }

  // ================================================================ light, and the place that runs past
  var dimT = 0, dimK = 0, dimW = 0, dragT = 0, drag = 0, dragA = 0, dragD = 0;
  var LAMP = { S: [1, 0.42, 0.3], G: [0.55, 0.78, 1], F: [0.8, 0.45, 1], X: [1, 0.78, 0.4] };
  function lights(ox, fy, frozenN) {
    var L = R.Lens7, q = L.look, k, e, u, a, v, b, j; if (!X || !B) return;
    if (!choosing && !X.off()) { follow(X.P, TRK[0]); follow(X.V, TRK[1]); }
    if (flat === 2) { q.flat = 1; q.whole = 1; flat = 1; return; }
    if (dimK > 0 && L.hush && !bare()) L.hush(dimK);
    for (k = 0; k < EN && !bare(); k++) { e = ev[k]; if (!e.on || thin > 0) continue;
      if (e.k === 'lamp') { u = e.run / (0.1 + 0.08 * e.pw); if (u < 1) { u = u < 0.5 ? 1 : 0.45; L.light(e.x - ox, fy + e.y, 54 + 52 * e.pw, (0.55 + 0.75 * e.pw) * e.dim * u, LAMP[e.m] || LAMP.S, e.pw > 0.7, 0); if (u === 1 && e.dim > 0.4 && e.pw > 0.6) { q.pop = 0.75; q.popX = e.x - ox; q.popY = fy + 5; q.popR = 34 + 26 * e.pw; } } }
      else if (e.k === 'edge' && e.run < 0.1) L.light(e.x - ox, fy + e.y, 34, 0.7, LAMP.X, false, 0);
    }
    // the place smears behind a dash, a chase or a fall. It holds through a stop as one drawing; the end of it brings the place back
    v = 0; if (dragT > 0) { v = 1; dragT -= frozenN ? 0 : 0.0167; } else for (k = 0; k < 2; k++) { a = k ? X.V : X.P; if (a.hidden || !(a.md > 0)) continue; b = M.abs(a.vx); if (b > 300 && a.mt < a.md && M.abs(a.mx1 - a.mx0) > 52) { u = cl((b - 260) / 420); if (u > v) { v = u; dragD = a.vx > 0 ? 0 : PI; } } else if (a.yt < a.yd && !a.sink && a.my0 - a.my1 < -44 && a.yt > a.yd * 0.35) { v = M.max(v, 0.7); dragD = PI / 2; } }
    if (frozenN > 1 && drag === 0 || choosing) v = 0; drag = v > drag ? v : M.max(v, drag - 0.2); if (drag < 0.15) drag = 0;      // bar after bar, and the place is whole again
    if (drag > 0 && bare()) { goX = M.cos(dragD); goY = M.sin(dragD); return; }
    if (drag > 0) { q.dragX = M.cos(dragD); q.dragY = M.sin(dragD); q.drag = drag; }
  }

  // ================================================================ the path of the point: one crescent, a white edge and the colour of the move
  // The point is noted in the world, frame by frame (rig7: s.hist). While the steel is fast the first drawing grows with it; then the band stays where it was cut, and three more drawings take it away (fx7, crescent).
  var TN = 8, TRK = [track(), track()];
  function track() { return { p: new Float32Array(TN * 5), n: 0, clk: -1, fast: -9, who: null, fl: false, at: -1, m: 0, w: 0, col: null, x: new Float32Array(44), y: new Float32Array(44), u: new Float32Array(44), v: new Float32Array(44) }; }
  function follow(a, q) {
    var s = a.rig7, h, p = q.p, i, d = a.flip ? -1 : 1, r, dx, dy;
    if (!s || a.hidden || !(s.hn > 0) || !a.def || !a.def.hd) { q.n = 0; return; } if (st.clock === q.clk) return; if (st.clock < q.clk || q.who !== a.who || q.fl !== a.flip) q.n = 0;
    q.clk = st.clock; q.who = a.who; q.fl = a.flip; h = s.hist; for (i = TN * 5 - 1; i > 4; i--) p[i] = p[i - 5]; r = h[2] * PI / 180;
    p[0] = a.x + d * h[0]; p[1] = a.y - h[1]; p[2] = M.atan2(-M.sin(r), d * M.cos(r)); p[3] = h[3]; p[4] = h[4] === 1 && s.fi >= a.def.contact - 1 ? 1 : 0; if (q.n < TN) q.n++;
    if (q.n > 1 && M.abs(p[0] - p[5]) + M.abs(p[1] - p[6]) > 40) q.n = 1;
    if (q.n > 1 && p[4]) { dx = p[0] + M.cos(p[2]) * p[3] - p[5] - M.cos(p[7]) * p[8]; dy = p[1] + M.sin(p[2]) * p[3] - p[6] - M.sin(p[7]) * p[8]; if (dx * dx + dy * dy > 60) { q.fast = now(); q.at = -1; } }
  }
  function trail(a, q) {
    var d = M.floor((now() - q.fast) * 30 + 0.2), p = q.p, k, i, m, n = 0, da, u, o, x, y, c, s, len = 0, turn = 0, way = 0, big = !!(ctx && ctx.W === a && ctx.pow >= 1.05), lim = big ? 2.3 : 1.75;
    if (d < 0 || d > 3 || a.hidden) return;
    if (q.at < 0 && q.n > 1) {
      q.m = 0;
      for (k = 0; k < q.n - 1 && turn < lim; k++) {
        o = k * 5; if (!p[o + 4] && !p[o + 9]) break; da = (p[o + 7] - p[o + 2]) % (2 * PI); if (da > PI) da -= 2 * PI; else if (da < -PI) da += 2 * PI; if (way && da * way < -0.04) break; if (M.abs(da) > 0.1) way = da; m = M.max(1, M.ceil(M.abs(da) / 0.16));
        for (i = k ? 1 : 0; i <= m && n < 44 && turn < lim; i++) {
          u = i / m; c = M.cos(p[o + 2] + da * u); s = M.sin(p[o + 2] + da * u); y = p[o + 3] + (p[o + 8] - p[o + 3]) * u; x = p[o] + (p[o + 5] - p[o]) * u + c * y; y = p[o + 1] + (p[o + 6] - p[o + 1]) * u + s * y;
          if (n) { len += M.sqrt((x - q.x[n - 1]) * (x - q.x[n - 1]) + (y - q.y[n - 1]) * (y - q.y[n - 1])); turn += M.abs(da) / m; } q.x[n] = x; q.y[n] = y; q.u[n] = -c; q.v[n++] = -s;
        }
      }
      for (i = 0; i < 3; i++) for (k = 1; k < n - 1; k++) { q.x[k] = (q.x[k - 1] + 2 * q.x[k] + q.x[k + 1]) / 4; q.y[k] = (q.y[k - 1] + 2 * q.y[k] + q.y[k + 1]) / 4; }
      if (n > 3 && len > 20 && turn > 0.5) { q.m = n; q.w = (big ? 12 : 6.5) * M.min(1, len / 60); q.col = st.act === 8 ? B.mover(a.x, st) : T[moveOf(ctx ? a === X.P ? ctx.cp : ctx.cr : 0)]; } if (d > 0) { q.at = d; q.n = 1; }
    }
    if (q.m < 4) return; for (k = 0; k < q.m; k++) { B.TX[k] = B.X(q.x[k]); B.TY[k] = B.Y(q.y[k]); B.UX[k] = q.u[k]; B.UY[k] = q.v[k]; } B.crescent(q.m, d, q.w * B.C.sc, q.col);
  }
  function owns(x) { var k, a; if (!X) return false; for (k = 0; k < 2; k++) { a = k ? X.V : X.P; if (a.rig7 && !a.hidden && M.abs(a.x - x) < 12) return true; } return false; }

  // ================================================================ both gone out of the picture: there are always two shapes. They run at each other and through, cut out of the light with one lit
  // edge: over the ground, or up to the waist in the water or in the boards they went into. Where their steel meets they stand lit for a moment
  var shT = -9, shC = 0, sxP = 0, sxV = 0, wasOut = false;
  function away(a) { return a.hidden || a.sink && a.y > 50; }
  function lone() { return now() - shT < 0.3 && now() >= shT; }
  function shades(g, ox, fy) {
    var t, k, a, x, u, r, q = R.Art.ink7, low, d, lit; if (!X || X.off() || choosing || !away(X.P) || !away(X.V) || !brush() || !R.Art.live7) { wasOut = false; return false; }
    if (!wasOut || st.clock < shC) shC = st.clock; else if (M.abs(X.P.x - sxP) > 5 && M.abs(X.V.x - sxV) > 5) { shC = st.clock; if (X.P.hidden) { shT = now(); R.Art.fx7.clash((X.P.x + X.V.x) / 2, X.P.y * 0.7 - 24, 0.5, X.P.x < X.V.x ? 1 : -1, false, 22, st); } }
    wasOut = true; sxP = X.P.x; sxV = X.V.x; low = !X.P.hidden; lit = now() - shT < 0.075; t = cl((st.clock - shC) / (st.act === 4 ? 0.42 : low ? 0.3 : 0.26)); u = t * t * (3 - 2 * t);
    for (k = 0; k < 2; k++) {
      a = k ? X.V : X.P; if (!a.def || !a.def.hd) continue; r = k ? K : R7.wood; d = k === (sxP < sxV ? 1 : 0) ? -1 : 1; x = a.x + ((k ? sxP : sxV) - a.x) * u - ox; g.save();
      if (low || st.act === 4) { g.beginPath(); g.rect(0, 0, 180, fy + 2); g.clip(); g.translate(x, fy + (low ? 17 : 11)); } else g.translate(x, fy + M.min(0, a.y));
      g.transform(1.1, 0, -0.34 * d * M.sin(PI * t), 1, 0, 0);
      if (lit) { q.dark = r[k ? 1 : 2]; q.light = O[5]; q.mid = r[3]; q.thr = 0.8; q.lx = -d; q.ly = -0.5; }
      R.Art.live7(g, a, 0, 0, st.clock, lit ? 4 : 2, lit ? 70000 + (shT * 50 & 0xffff) : r[5]); g.restore();
    }
    return true;
  }

  // stretch along the way it goes, squash where it lands. Fills F and returns it, or null for a body at rest
  var F = { a: 1, b: 0, c: 0, d: 1, py: 0 };
  function form(a, s, clock) {
    var v, dt, k, x, y, sq;
    if (s.fc === undefined) { s.fc = clock; s.fy = a.y; s.vy = 0; s.sq = 0; s.sx = 0; s.fly = false; }
    dt = clock - s.fc; if (dt > 0.0005) { v = dt > 0.1 ? 0 : (a.y - s.fy) / dt; s.vy = v; s.sx = dt > 0.1 ? 0 : a.vx || 0; if (s.fly && a.y >= -0.5) { s.sq = s.fall > 150 ? 1 : 0.4; s.fly = false; } if (a.y < -6) { s.fly = true; s.fall = M.max(v, (s.fall || 0) * 0.9); } else if (!s.fly) s.fall = 0; if (s.sq > 0) s.sq -= dt * 9; s.fc = clock; s.fy = a.y; }
    if (a.hurt > 0 || a.calm || s.hist[4] === 1 && a.def.contact >= 0 && a.t >= a.pre && a.pre > 0) return null;                    // steel must land where it is drawn
    sq = s.sq; if (sq > 0.05) { sq = M.min(1, sq); F.a = 1 + 0.12 * sq; F.b = F.c = 0; F.d = 1 - 0.15 * sq; F.py = 0; return F; }
    x = s.sx; y = s.vy; v = M.sqrt(x * x + y * y); if (v < 280 || a.down) return null; k = M.min(0.2, (v - 280) * 0.0005); x /= v; y /= v;
    F.a = 1 + k * x * x - k * 0.45 * y * y; F.d = 1 + k * y * y - k * 0.45 * x * x; F.b = F.c = k * 1.45 * x * y; F.py = a.y < -4 ? -24 : 0; return F;
  }

  // ================================================================ what the stage and fx7 report. Small blows get little, so that the peak has room
  // the lamps of a flurry share one second of light: the first is full, the ones on its heels only touch the bodies
  var lampAt = -9, lampK = 1;
  function lamp(x, y, pw, m, plate) {
    var q = R.Engine.real - lampAt; lampK = q < 0 || q > 1.05 ? 1 : q < 0.02 ? lampK : 0.3; if (lampK === 1) lampAt = R.Engine.real; if (Q.on || Q.want || plate) lampK = M.min(lampK, 0.35); else if (lampK === 1 && pw > 0.6) { swapped(lampAt); swapped(lampAt + 0.1); } pw = M.min(1.6, pw) * (st.act === 4 ? 0.6 : 1) * (X.calm ? 0.5 : 1) * lampK; var e = add('lamp', x, y, 1, pw); e.dim = lampK * (st.act === 4 ? 0.5 : 1); e.m = m; return e;
  }
  function shock(x, d, pw) { gust = M.min(1.4, M.max(gust, pw * 0.8)); gustD = d; gx = x; }
  function doChips(x, y, d, pw, n) { var e = add('chips', x, y, d, pw); e.n = n || 3 + pw * 5 | 0; e.act = st.act; }
  function doSlabs(x, d, pw) { var e; if (st.act === 4 || st.act > 7) { doWall(x, d, pw); if (st.act === 8) doGash(x, d, 40 + 20 * pw | 0); return; } e = add('slab', x, 0, d, pw); e.act = st.act; e.n = 3 + M.round(pw * 1.2); }
  function doWall(x, d, pw) { add('wall', x, 0, d, pw).act = st.act; }
  function doGash(x, d, n) { if (st.act === 9) return; var e = add('gash', x, 0, d, 1); e.n = n; e.act = st.act; }
  function doAfter(x, y, d, pw) { var e = add('rags', x, y, d, pw); e.act = st.act; e.n = 2 + pw * 2 | 0; if (st.act > 7) return; e = add('fall', x, 0, d, pw); e.act = st.act; e.n = 3 + pw * 3 | 0; }
  function blow(c, how, d, pw, y, col) {
    var m, L = c.L; if (!X || !brush()) return; m = moveOf(col); tell(L.x - d * 4, y, d, pw, m, c.W, c.fatal, false); TRK[0].fast = TRK[1].fast = -9; TRK[0].n = TRK[1].n = 0; dimW = 0; dimT = 0;
    lamp(L.x - d * 6, y, pw, m); if (how === 'slam') { doSlabs(L.x - d * 4, d, pw); doWall(L.x + 6, 1, pw * 0.9); doWall(L.x - 6, -1, pw * 0.6); doChips(L.x, -3, d, pw, 5 + pw * 7 | 0); shock(L.x, d, 0.5 + pw * 0.4); }
    else if (pw >= 1.05) { if (m === 'S') doGash(L.x - d * 20, d, 44 + 26 * pw | 0); else if (m === 'G') doSlabs(L.x + d * 4, d, pw * 0.75); else doWall(L.x + d * 4, d, pw); doChips(L.x, m === 'F' ? y : -3, d, pw, 4 + pw * 4 | 0); shock(L.x, d, pw * 0.75); } else if (pw > 0.6) doChips(L.x - d * 3, -4, d, pw * 0.8, 3);
    if (pw >= 1.05) doAfter(L.x, y, d, pw);
    if (pw >= 1.15 && !Q.want && !c.nopeak && st.act !== 4) Q.want = NONE;
  }
  function steel(x, y, big, d, parry) {      // fx7.clash
    if (!X || !brush()) return; if (big >= 0.5) { tell(x, y, d, big, 'G', st.top === 'r' ? X.V : X.P, false, !parry); } add('edge', x, y, d, big).act = st.act; if (big >= 0.5) lamp(x, y, big * 0.8, 'X', big >= 1.15); if (big >= 1) { shock(x, d, big * 0.5); if (big >= 1.15 && !Q.want && st.act !== 4) Q.want = NONE; }
  }
  function land(a) { var h; if (!X || !brush()) return; h = (a.mh || 0) + M.max(0, -(a.my0 || 0)); if (h < 34) return; h = M.min(1.2, h / 62); doWall(a.x + 5, 1, h); doWall(a.x - 5, -1, h * 0.75); if (h > 0.8) doChips(a.x, -2, a.vx < 0 ? -1 : 1, 0.6, 4); }
  var dimL = -9;
  function wind(a, lead) { if (!X || !ctx || ctx.done || a !== ctx.W || ctx.clash || ctx.pow < 1.05 || !(lead > 0.055) || M.abs(R.Engine.real - dimL) < 1.4) return; dimL = R.Engine.real; dimW = (ctx.fatal ? 0.62 : 0.42) * (st.act === 4 || X.calm ? 0.4 : 1); dimT = lead + 0.05; }
  function begin(c) { var k; ctx = c; choosing = false; thin = 0; for (k = 0; k < EN; k++) if (ev[k].on && lying(ev[k]) && !ev[k].old) ev[k].old = 0.001; }
  function choose(on) { var k; if (!on && choosing) for (k = 0; k < EN; k++) if (ev[k].on && !lying(ev[k])) ev[k].on = false;      // what the pause swept away does not come back
    choosing = on; if (on) { gust = 0; dimT = dimK = dragT = 0; Q.on = false; Q.want = null; } }
  function peak(mode, bg) {
    if (!X || !brush()) return false; if (mode !== 1) return false; if (bg !== 1) { swapped(now()); swapped(now() + 0.05); return false; }
    if (!Q.want) Q.want = NONE; return true;
  }
  var NONE = {};
  function bind(api) {
    var o = api; X = o; st = o.st; clear(); Q.seed = Math.random() * 4096 | 0; BAG.X.length = BAG.H.length = 0; TRK[0].n = TRK[1].n = 0;
    try { o.calm = !!(R.Save && R.Save.data && R.Save.data.settings && R.Save.data.settings.calm) || !!(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { o.calm = false; }
    function dir(d) { return d || (o.V.x < o.P.x ? -1 : 1) * (st.top === 'r' ? -1 : 1); }
    function lost() { return st.top === 'r' ? o.P : o.V; }
    function on() { return X === o && !!brush() && !o.off(); }
    return {
      peak: function (q) { if (on()) Q.want = typeof q === 'string' ? { kind: q } : q || NONE; },
      slabs: function (x, d, pw) { if (on()) doSlabs(x === undefined ? lost().x : x, dir(d), pw || 1); },
      chips: function (x, y, d, pw) { if (on()) doChips(x === undefined ? lost().x : x, y || -3, dir(d), pw || 1); },
      dust: function (x, d, pw) { if (on()) { x = x === undefined ? lost().x : x; if (d) doWall(x, d, pw || 1); else { doWall(x + 5, 1, pw || 1); doWall(x - 5, -1, (pw || 1) * 0.75); } } },
      gash: function (x, d, n) { if (on()) { d = dir(d); doGash(x === undefined ? lost().x - d * 20 : x, d, n || 60); } },
      after: function (x, d, pw) { if (on()) doAfter(x === undefined ? lost().x : x, lost().y - 24, dir(d), pw || 1); },
      lamp: function (x, y, pw, m) { if (on()) lamp(x === undefined ? lost().x : x, y === undefined ? lost().y - 24 : y, pw || 1, m || moveOf(o.col())); },
      hush: function (sec, k) { if (on()) { dimT = sec || 0.2; dimW = k || 0.45; } },
      hot: function (x, y, pw) { if (on()) add('edge', x === undefined ? (o.P.x + o.V.x) / 2 : x, y === undefined ? (o.P.y + o.V.y) / 2 - 26 : y, 1, pw || 1).act = st.act; },
      speed: function (sec, d, down) { if (on()) { dragT = sec || 0.2; dragD = down ? PI / 2 : dir(d) > 0 ? 0 : PI; } },
      gust: function (d, pw) { if (on()) shock(lost().x, dir(d), pw || 1); }
    };
  }
  R.Art = R.Art || {};
  R.Art.hit7 = { bind: bind, peak: peak, blow: blow, steel: steel, land: land, wind: wind, begin: begin, choose: choose, clear: clear, frame: frame, under: under, over: over, lights: lights, form: form, owns: owns, lone: lone, shades: shades,
    _q: Q, _ev: ev, _seq: SEQ, _swaps: swaps, _c: C };
})(globalThis.RIVAL = globalThis.RIVAL || {});
