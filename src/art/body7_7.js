// SHOW ME MY RIVAL - THE GLAZIER (k7), the Rival in the hall of mirrors: the same saint, cut from panes. A kite: four large flat facets that meet
// in one point behind him, limbs that are splinters, a face bent along one line into two planes. Nothing on him folds: every piece is flat and swings whole.
// The kite stands open only while he waits. For a tell or a blow the panes fold in behind him, dark and narrow, so that arms, legs and head are read first.
// When he moves the panes come loose from each other; when he stops they click shut, a beat after him. K.u[0] = loose, from the pose, on top of that.
// Drawn on the grid that is shown (px). See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, M = Math, RAD = M.PI / 180, ST = P7.steel;
  // Nine colours and no more: the kite in three dark tones, the body in three light ones, white where it was ground, a green edge, one gold, one black
  var INK = P7.night[0], T1 = ST[1], T2 = ST[2], T3 = ST[3], T4 = ST[4], WHITE = ST[5], T0 = P7.patina[0], GREEN = P7.patina[2], GOLD = P7.gold[3], OPEN = 0, FOLD = 0;

  // ---------------------------------------------------------------- the kite
  var N = [0, 0], A = [0, 0], B_ = [0, 0], T = [0, 0], O = [0, 0], TRI = [0, 0, 0, 0, 0, 0];
  function facet(a, b, c, edge) {                              // a, b: its two corners on the rim; the third is the point where all of them meet
    var x = (a[0] + b[0]) / 2 - O[0], y = (a[1] + b[1]) / 2 - O[1], L = M.sqrt(x * x + y * y) || 1, k = OPEN * 3.4; x *= k / L; y *= k / L;
    TRI[0] = a[0] + x; TRI[1] = M.max(0, a[1] + y); TRI[2] = b[0] + x; TRI[3] = M.max(0, b[1] + y); TRI[4] = O[0] + x; TRI[5] = M.max(0, O[1] + y); C.next(); C.poly(TRI, c, 0, 0, 0);
    if (edge) C.line(TRI[0], TRI[1], TRI[2], TRI[3], edge);
  }
  function setKite(K) {
    var s = K.sin < 0 ? M.min(-0.6, K.sin) : M.max(0.6, K.sin), f = FOLD, w = (25 - 13 * f) * s, h = 23 - 7 * f, q = K.tail, n = q.N * 2 - 2, U = K.U, F = K.F, up = M.max(-1, M.min(3, (K.hand[1] - K.sh[1]) * 0.12));
    N[0] = K.neck[0] + U[0] * h - F[0] * 1; N[1] = K.neck[1] + U[1] * h - F[1] * 1;                 // it stands above his head
    A[0] = K.neck[0] - F[0] * w - U[0] * (3 - up); A[1] = K.neck[1] - F[1] * w - U[1] * (3 - up); B_[0] = K.neck[0] + F[0] * w - U[0] * 3; B_[1] = K.neck[1] + F[1] * w - U[1] * 3;
    O[0] = K.neck[0] - F[0] * 1.5 - U[0] * 5; O[1] = K.neck[1] - F[1] * 1.5 - U[1] * 5; T[0] = (q.x[n] + q.x[n + 1]) / 2; T[1] = M.max(0.5, (q.y[n] + q.y[n + 1]) / 2);
    if (f) { T[0] += (K.hip[0] - U[0] * 4 - T[0]) * f * 0.8; T[1] += (K.hip[1] - U[1] * 4 - T[1]) * f * 0.8; }
  }
  // glass is said with one slanted light across a pane, and nothing else
  function shineUp(x, y) { var d = (x - O[0]) * 0.8 + (y - O[1]) * 0.6; return d > 1 && d < 4.5 ? T2 : T1; }
  function shineLow(x, y) { var d = (x - O[0]) * 0.8 + (y - O[1]) * 0.6; return d > -9 && d < -6 ? T2 : T1; }
  function kite() {
    var a = A[0] < B_[0] ? A : B_, b = a === A ? B_ : A;                                       // the light comes from ahead: the pane in front is the bright one
    if (FOLD > 0.6) { facet(a, T, INK, T1); facet(b, T, T0, T1); facet(a, N, T1, T2); facet(b, N, T1, T2); return; }      // folded: a dark narrow leaf behind his back
    facet(a, T, T0, GREEN); facet(b, T, shineLow, GREEN); facet(a, N, shineUp, T4); facet(b, N, T2, WHITE);
  }
  // the crack, and what it was mended with. From behind it runs the whole height of him
  function backCrack() {
    var x = O[0], y = O[1]; C.line(N[0], N[1] - 2, (N[0] + x) / 2 + 2.4, (N[1] + y) / 2, GOLD); C.line((N[0] + x) / 2 + 2.4, (N[1] + y) / 2, x - 1, y, GOLD); C.line(x - 1, y, (T[0] + x) / 2 + 1.6, (T[1] + y) / 2, GOLD); C.line((T[0] + x) / 2 + 1.6, (T[1] + y) / 2, T[0], T[1] + 5, GOLD);
  }

  // ---------------------------------------------------------------- the trunk: one long stone with a ridge down the middle, and the crack beside the ridge
  var TRUNK = [-5.2, 0, -3, 3, 3, 3, 5.2, 0, 3.6, -8, 1.2, -19, -1.2, -19, -3.6, -8], RIDGE = 0;
  function trunkSh(x, y) { return x < RIDGE ? T3 : WHITE; }
  function trunk(K) {
    var U = K.U, a = M.atan2(K.neck[1] - K.hip[1], K.neck[0] - K.hip[0]) / RAD - 90, c = M.cos(a * RAD), s = M.sin(a * RAD), x = K.neck[0] - U[0] * 3, y = K.neck[1] - U[1] * 3, i, p = SEAM, X, Y, px, py; RIDGE = 1.2 * K.cos; C.next(); C.poly(TRUNK, trunkSh, x, y, a);
    if (K.sin > 0) for (i = 0; i < p.length; i += 2) { X = x + p[i] * c - p[i + 1] * s; Y = y + p[i] * s + p[i + 1] * c; if (i) C.line(px, py, X, Y, GOLD); px = X; py = Y; }
  }
  var SEAM = [2.4, 2, -0.6, -3, 2, -7, -0.8, -11, 0.4, -17];

  // ---------------------------------------------------------------- limbs: splinters. Two tones, one on either side of the ridge
  var LONG = [-0.6, 0, 2.6, 2.6, 10.4, 0.5, 10.4, -0.5, 3, -2.2], SHORT = [-1.4, 0, 1.6, 2.6, 10, 0.9, 10, -0.9, 2.2, -2.2], la = 0, lb = 0, up_ = 1;
  function limbSh(x, y) { return y * up_ > 0 ? la : lb; }
  function shard(p, x0, y0, x1, y1, light, dark) { var dx = x1 - x0, dy = y1 - y0, L = M.sqrt(dx * dx + dy * dy) || 1; la = light; lb = dark; up_ = dx * 0.9 - dy * 0.44 >= 0 ? 1 : -1; C.next(); C.poly(p, limbSh, x0, y0, M.atan2(dy, dx) / RAD, L / 10, 1); }
  var FIST = C.mat([T2, T4, T4], 0, 3), FISTF = C.mat([T1, T2, T3], 0, 3);
  function arm(K, far, what) {
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand;
    if (what !== 2) shard(LONG, s[0], s[1], e[0], e[1], far ? T3 : T4, far ? T2 : T3); if (what === 1) return;
    shard(SHORT, e[0], e[1], h[0], h[1], far ? T3 : WHITE, far ? T1 : T3);
    C.next(); if (K.fg > (far ? 0.5 : 1.5)) C.hand(h[0], h[1], M.atan2(h[1] - e[1], h[0] - e[0]) / RAD, far ? FISTF : FIST, true, 0); else C.cap(h[0], h[1], 1.6, h[0], h[1], 1.6, far ? FISTF : FIST);
  }
  var FOOT = [-1.8, 0, 7.4, 0, 1.2, 3.4, -1.4, 3.4];
  function leg(K, far) {
    var h = far ? K.hipF : K.hipN, k = far ? K.knF : K.kn, f = far ? K.ftF : K.ft, a = f[1] + 2, air = f[1] > 1.2;
    shard(LONG, h[0], h[1], k[0], k[1], far ? T2 : T4, far ? T2 : T3); shard(SHORT, k[0], k[1], f[0], a, far ? T3 : WHITE, far ? T2 : T3);
    C.next(); C.poly(FOOT, far ? T2 : T4, f[0], air ? a - 1.4 : f[1], air ? M.atan2(a - k[1], f[0] - k[0]) / RAD + 62 : 0);
  }

  // ---------------------------------------------------------------- the head: a pane bent once. One plane has the light, one has not; two lids, a mouth
  var HALF = [1, 2, 3, 4, 5, 5, 5, 5, 4, 4, 3, 2, 1], FB = new Uint8Array(24 * 32), fw = 0, fh = 0, BACK = [0, 8, 5, 2, 3.4, -4, 0, -7.6, -3.4, -4, -5, 2];
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < fw && y < fh && FB[y * fw + x]) FB[y * fw + x] = c; }
  function row(x, y, n, c, t) { var i, j; for (j = 0; j < t; j++) for (i = 0; i < n; i++) dot(x + i, y + j, c); }
  function mask(D, yaw, bare) {
    var x, y, l, r, m = yaw < 0 ? -1 : 1, a = M.abs(yaw), t = M.max(1, M.round(0.62 * D)), side = a > 58, c, e, n; fw = M.round((side ? 7 : 10) * D); fh = M.round(13 * D); FB.fill(0);
    c = side ? fw - 2 * t : M.round(fw * (0.5 + 0.2 * M.sin(a * RAD)));
    for (y = 0; y < fh; y++) { l = M.round((5 - HALF[M.min(12, y / D | 0)]) * D); r = fw - (side ? M.round(l * 0.6) : l); for (x = l; x < r; x++) FB[y * fw + x] = (x < c) === (m > 0) ? T3 : WHITE; }
    e = M.round(fh * 0.46); n = M.round(3 * D); row(c - t - n, e, n, INK, t); row(c + t, e, M.min(n, M.max(0, fw - c - 2 * t)), INK, t);
    if (!bare) row(c - M.round(1.6 * D), M.round(fh * 0.77), M.round(3 * D), INK, t);
    if (m < 0) for (y = 0; y < fh; y++) for (x = 0; x < fw >> 1; x++) { c = FB[y * fw + x]; FB[y * fw + x] = FB[y * fw + fw - 1 - x]; FB[y * fw + fw - 1 - x] = c; }
  }
  function backSh(x) { return x < 0 ? T2 : T3; }
  function head(K) {
    var yaw = C.near(0, 29 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * RAD), r = a * RAD, ox, x = K.head[0], y = K.head[1];
    shard(SHORT, K.neck[0] - K.U[0] * 2, K.neck[1] - K.U[1] * 2, x, y - 2, T2, T1);
    if (M.abs(yaw) > 104) { C.next(); C.poly(BACK, backSh, x, y, a); return; }
    mask(D, yaw, M.abs(a) > 20 && D < 1.4); ox = M.abs(yaw) > 58 ? 1 * (s < 0 ? -1 : 1) : 0.8 * s; C.next(); C.stamp(FB, fw, fh, x + ox * M.cos(r), y + ox * M.sin(r), a);
  }
  // the hilt: a splinter across, no more
  function guard(C, K) { var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1]; C.next(); C.line(x - c * 6, y - s * 6, x + c, y + s, T2, 2); C.line(x + c * 1.6 + s * 3, y + s * 1.6 - c * 3, x + c * 1.6 - s * 3, y + s * 1.6 + c * 3, T3, 2); }

  // ================================================================ loose and shut
  var loose = 0, folded = 0, WIDE = { idle: 1, taunt: 1, taunt2: 1, victory: 1, bow: 1, unmask: 1, sheathe: 1, kneel: 1, rise: 1 };
  function live(P, s, a) {
    var q = s.glass, i, v = 0, d; if (!q) q = s.glass = { o: new Float32Array(36), l: 0, t: 0, c: 0, f: 0 };
    d = s.time - q.t; if (d > 0) { v = d * (WIDE[a.clip] ? -4 : 9); q.f = d > 0.5 ? WIDE[a.clip] ? 0 : 1 : M.max(0, M.min(1, q.f + v)); v = 0; } folded = C.step(q.f, 0.25); q.t = s.time; if (!(d > 0.001)) { loose = q.l; return; }
    for (i = 0; i < 24; i++) if (i < 9 || i > 10 && i < 13 || i > 15 && i < 18 || i === 23) v += M.abs(P[i] - q.o[i]) * (i === 23 ? 0.2 : 1); for (i = 0; i < 36; i++) q.o[i] = P[i];
    v = v / d; if (v > 90) { q.c = 0.09; q.l += (M.min(1, v / 420) - q.l) * M.min(1, d * 30); } else if (q.c > 0) q.c -= d; else q.l = q.l > 0.12 ? q.l * 0.35 : 0;       // a beat, and then all of them at once
    loose = q.l;
  }

  var NOGL = { gl: 0 }, IDL = { h: [-0.6, 16.4], n: [-0.8, 28.2], b: 0.3, f: [-2.6, 0], g: [2.6, 0], a: [11.6, 24.6], s: -90, e: -1, o: [-5.6, 17], oe: -1, r: 3 };
  var SS = { gl: 0, h: [-2.4, 14.6], n: [-3.4, 26.4], b: 1.4, a: [-9.8, 38], s: 180, o: [14, 27.6], fg: 1, r: 2, q: [1.4, -0.2] }, GG = { gl: 0, h: [0, 10], n: [1.4, 20.2], a: [10.4, 13.4], s: 90, o: [10.6, 24], of: 1, r: -5 }, FF = { gl: 0, h: [-3.1, 11.8], n: [-6.2, 21.6], b: 0.6, a: [-8.8, 13.6], s: 213, l: 9, y: 146, t: -128, r: -4, o: [-3, 14] };

  var SL = { h: [1, 14.6], n: [2.4, 26.2], f: [8, 0.6], g: [-8.4, 0.6], a: [-9.4, 18], s: 180, o: [10, 17], of: 1, r: -2, y: 40, t: -8 }, GO = { h: [0, 16.4], n: [0, 28], f: [2.6, 0], g: [-2.4, 0], a: [6, 18.6], s: -74, o: [-5, 17], r: 0, y: 150, t: -285 };
  function tip(r, o) { return { h: [-0.6, 16.4], n: [-0.8, 28.2], b: 0.3, f: [-2.6, 0], g: [2.6, 0], a: [11.6, 24.6], s: -90, e: -1, o: o, oe: -1, fg: 1, r: r }; }

  G.body('k7', {
    px: true, from: 'rival2', poses: 'rival', scale: [1.45, 1.66], face: 46, shoulder: 7.4, hipw: 2.4, drop: 3.2, arm: [11, 11.4], leg: [13.5, 13.5], ankle: 2, blade: 35.4, head: [9.4, 1.5],
    solid: [4.6, 3.6, 3], bladeu: 1.6, guard: guard, smearCol: [WHITE, T4, T3, T2],
    // the lowest corner of the kite is a weight on a thread: it is the one thing that lags
    cloth: [{ id: 'tail', chain: true, N: 6, len: 29, w: 1, ph: 0, air: 1.6, damp: 6, weight: 420, flutter: 0, mem: 0.03, dir: [-0.16], solid: false, sub: 1, at: function (K, o) { o[0] = K.hip[0] - K.F[0] * 2; o[1] = K.hip[1] + 4 - K.F[1] * 2; o[2] = -1; } }],
    over: {                                                   // he hangs his sword from a straight arm like a plumb line, and does not move at all
      idle: [IDL, IDL],
      // he does not run: he is slid over the floor, edge on, bolt upright
      dash: [{ h: [-1, 14.8], n: [0.4, 26.4], f: [6, 0], g: [-7, 0], a: [-8, 17], s: 188, o: [4, 17], of: 1, r: 0, y: 20, t: -4 }, SL, SL, SL],
      // he measures you against the plumb line; the mirror tips over, a notch at a time
      taunt: [IDL, tip(-4, [9, 22]), tip(-4, [15, 31]), tip(-14, [15, 31]), tip(-14, [15, 31]), tip(-26, [15, 31]), tip(-26, [15, 31]), tip(-26, [15, 31]), tip(-8, [12, 26]), IDL, IDL, IDL],
      // the sword goes up like a rule, comes down like one, and he has already turned away
      victory: [IDL, { h: [0, 16.4], n: [0, 28.2], f: [2.6, 0], g: [-2.4, 0], a: [8, 24], s: 90, o: [-5.6, 17], r: 4 }, { h: [0, 16.4], n: [0, 28.2], f: [2.6, 0], g: [-2.4, 0], a: [8, 24], s: 90, o: [-5.6, 17], r: 4 }, { h: [0, 16.4], n: [0, 28], f: [3, 0], g: [-2.4, 0], a: [4, 20], s: -30, o: [-4, 18], r: 0, y: 70, t: -125 }, GO, GO]
    },
    tweak: {
      tell_S: [NOGL, { gl: 0, a: [-1, 38], s: 128 }, SS, SS, SS], tell_G: [NOGL, NOGL, GG, GG, GG], tell_F: [NOGL, NOGL, FF, FF, FF],
      strike: [{ a: [-9.8, 37.8], s: 180, q: [1.4, -0.2], o: [13, 27] }, { a: [-8, 38.6], s: 190 }], thrust: [{ y: -34, t: 34 }], parry: [{ y: -40, t: 40 }, { y: -20, t: 20 }],
      hit: [{ u: [0.7] }, { u: [0.45] }], stagger: [{ u: [0.9] }, { u: [0.8] }, { u: [0.4] }, { u: [0.3] }, { u: [0.3] }, { u: [0.3] }, { u: [0.3] }],
      death: [{ u: [0.8] }, { u: [0.7] }, { u: [0.6] }, { u: [0.7] }, { u: [0.9] }, { u: [1.1] }, { u: [1.4] }]
    },
    live: live,
    draw: function (C, K) {
      var B = this, back = K.sin < 0, near = K.swN && !K.sb; OPEN = M.min(1.4, loose + K.u[0]) * (1 - 0.7 * folded); loose = 0; FOLD = K.clip in WIDE && folded < 0.3 ? 0 : folded; folded = WIDE[K.clip] ? 0 : 1; setKite(K);
      if (!back) { C.next(); kite(); }
      if (!near) { arm(K, false, 0); C.blade(K, B); }
      if (!K.off) arm(K, true, 0); else arm(K, true, 1);
      leg(K, true); leg(K, false); trunk(K);
      if (back) { kite(); backCrack(); }
      if (near) arm(K, false, 1);
      head(K);
      if (K.off) arm(K, true, 2);
      if (near) { C.blade(K, B); arm(K, false, 2); }
    }
  });
  // a pane that is dropped comes down on one edge. It does not break: it skates on it, leaning, and stops leaning. Then it is turned about that edge, once, and stands. He is flat glass, so halfway there is almost nothing of him to see
  function pane(x, deg, turn, m) { var c = M.cos(deg * RAD), s = M.sin(deg * RAD), p = { h: [x - s * 25 / 1.45, (2 + c * 25) / 1.66], n: [x - s * 44 / 1.45, (2 + c * 44) / 1.66], b: 0, f: [x + 1, 0], g: [x - 1, 0.6], r: deg * 0.9, gl: 0, y: turn, t: 0 }, k; for (k in m) p[k] = m[k]; return p; }
  var LEAN = { a: [-6, 14], s: 0, o: [-24, 1], fg: 1, u: [0.1] };
  G.fall('k7', {
    launch: [
      { h: [-3, 16.4], n: [-7.1, 27.3], b: 0, f: [3.3, 2.1], g: [0.7, 2.1], a: [8, 24], s: -4, o: [8, 28], of: 1, fg: 1, r: 0, u: [0.8] },
      { h: [-3, 19], n: [-7.4, 29.6], b: 0, f: [6, 5], g: [4, 4], a: [7, 26], s: 4, o: [4, 33], oe: 1, fg: 1, r: 16, y: 20, u: [1] },
      { h: [-3, 19.6], n: [-9.6, 29], b: 0, f: [8, 7.6], g: [6, 6], a: [3, 26], s: 10, o: [-4, 35], oe: 1, fg: 1, r: 30, y: 50, t: -30, u: [1] },
      { h: [-3, 17.6], n: [-10.6, 26.4], b: 0, f: [8, 5], g: [7, 4], a: [1, 23], s: 6, o: [-12, 32], oe: 1, fg: 1, r: 40, y: 66, t: -50, u: [0.9] },
      { h: [-4, 13], n: [-13, 21.4], b: 0, f: [7, 1.4], g: [6, 1], a: [-2, 18], s: 2, o: [-20, 22], fg: 1, r: 48, y: 70, t: -60, u: [0.8] }],
    tumble: [pane(10, 56, 70, { t: -60, a: [0, 15], s: 0, o: [-17, 14], fg: 1, u: [1] }), pane(13, 72, 76, { t: -66, a: [0, 10], s: 0, o: [-18, 1], fg: 1, u: [0.9] }), pane(11, 64, 70, { t: -60, a: [0, 13], s: 2, o: [-18, 1], fg: 1, u: [0.6] }), pane(10, 68, 72, mixin(LEAN, { t: -62, a: [-1, 11], o: [-18, 1], u: [0.3] })), pane(10, 67, 72, mixin(LEAN, { t: -62, a: [-1, 11.4], o: [-18, 1] }))],
    rise: [pane(10, 67, 72, mixin(LEAN, { t: -62, a: [-1, 11.4], o: [-18, 1] })), pane(8, 50, 150, { a: [-3, 16], s: -20, o: [-9, 13], t: 0, u: [0] }), pane(4.6, 26, 226, { a: [4, 22], s: -56, o: [-9, 18], t: 0, u: [0] }), pane(1.6, 7, 300, { a: [9, 24], s: -80, o: [-8, 18], t: 0, u: [0] }),
      { h: [-0.6, 16.4], n: [-0.8, 28.2], b: 0.3, f: [-2.6, 0], g: [2.6, 0], a: [11.6, 24.6], s: -90, e: -1, o: [-5.6, 17], oe: -1, r: 3, y: 360, gl: 0 }]
  }, { tumble: [50, 70, 90, 70, 60], rise: [100, 110, 100, 100, 130] }, { tumble: [0.4, 0.3, 0.2, 0.3, 0], rise: [0.6, 0.35, 0.35, 0.35, 0] });
  function mixin(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
})(globalThis.RIVAL = globalThis.RIVAL || {});
