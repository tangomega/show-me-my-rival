// SHOW ME MY RIVAL 2.0 - THE DROWNED ONE (leak), the Rival of the Leak, on the first game's body rig (v2/show/art/rig7.js, ART7.md "Bodies").
// Thin and tall. A long flat coat hangs wet and straight to the shins and does not swing: it slaps. A small white mask with one level slit and nothing else,
// a red scarf whose two ends hang down like lead, and a very narrow blade held point down, so that it always meets its own reflection.
// His own clips besides the shared ones (yours too, for your reflection):
//   lk_fold   he (you) stands with folded arms and watches          loop
//   lk_reach  bends to its own feet, both hands close, and it heaves itself up again      contact frame 2 (the hands close).   Made for a reflection: feet to feet, so it has the one above by the ankles
//   lk_hold   both hands stay there and pull                        loop
//   lk_plumb  the blade lifted out of the water and let hang again  loop, slow
//   lk_deep   on his knees, arms gone, he looks down past you       loop
//   lk_give   one open hand held out                                loop
(function (R) {
  'use strict';
  if (!R.Rig7) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, V7 = G.POSE.rival, Y7 = G.POSE.player;
  var N0 = P7.night[0], N1 = P7.night[1], N2 = P7.night[3], N3 = P7.night[4], S0 = P7.steel[0], S1 = P7.steel[1], S3 = P7.steel[3], S5 = P7.steel[5], W1 = P7.bone[5], W2 = P7.bone[4], W3 = P7.bone[3], W4 = P7.bone[2], R1 = P7.cloth[1], R2 = P7.cloth[2], R3 = P7.cloth[3], R4 = P7.cloth[4];

  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his; Y7[n] = yours; }
  clip('lk_fold', [1300, 1100, 1300], { loop: true, fast: 0.2 }, [
    { h: [-0.6, 16.4], n: [-0.8, 28.4], b: 0.4, f: [3, 0], g: [-3, 0], a: [5.4, 21.6], e: -1, s: 140, l: 0, o: [4.6, 20], oe: -1, of: 1, r: 4 },
    { h: [-0.6, 16.4], n: [-0.8, 28.6], b: 0.5, f: [3, 0], g: [-3, 0], a: [5.4, 21.8], e: -1, s: 140, l: 0, o: [4.6, 20.2], oe: -1, of: 1, r: 8 },
    { h: [-0.6, 16.4], n: [-0.8, 28.4], b: 0.4, f: [3, 0], g: [-3, 0], a: [5.4, 21.6], e: -1, s: 140, l: 0, o: [4.6, 20], oe: -1, of: 1, r: 2 }], [
    { h: [0, 11], n: [0, 20], b: 0.3, f: [2.6, 0], g: [-2.6, 0], a: [5, 14.6], e: -1, l: 0, o: [4.4, 13.4], oe: -1, of: 1, r: 3 },
    { h: [0, 11], n: [0, 20.2], b: 0.4, f: [2.6, 0], g: [-2.6, 0], a: [5, 14.8], e: -1, l: 0, o: [4.4, 13.6], oe: -1, of: 1, r: 6 },
    { h: [0, 11], n: [0, 20], b: 0.3, f: [2.6, 0], g: [-2.6, 0], a: [5, 14.6], e: -1, l: 0, o: [4.4, 13.4], oe: -1, of: 1, r: 1 }]);
  // a reflection hangs with its feet at the feet of the one above: to take him by the ankles it bends down to its own
  function low(h, n, a, y, r, g) { return { h: [-3, h], n: [4, n], b: -1.8, f: [5, 0], g: [-6, 0], a: [3.6, y], l: 0, o: [a, y], of: 1, fg: g || 0, r: r }; }
  clip('lk_reach', [200, 160, 90, 260, 400], { contact: 2, fast: 0.08 }, [low(15, 25, 4, 15, -20, 1), low(11, 19, 1, 7, -34, 1), low(9, 16, -2, 1, -44), low(11.4, 20, -2, 3, -26), low(13.6, 23.6, -1.6, 7, -8)], [low(10, 17.6, 3.6, 10, -18, 1), low(7.4, 13.4, 1, 5, -30, 1), low(6, 11.4, -1.6, 1, -38), low(7.6, 14, -1.6, 2.4, -22), low(9, 16.6, -1.2, 5, -8)]);
  clip('lk_hold', [420, 420], { loop: true, fast: 0.14 }, [low(11, 19.4, -2, 2.6, -30), low(12.4, 21.4, -2, 3.6, -20)], [low(7.4, 13.6, -1.6, 2, -24), low(8.4, 15.4, -1.6, 2.8, -16)]);
  clip('lk_plumb', [900, 1100, 900, 1300], { loop: true, fast: 0.24 }, [
    { h: [-0.4, 16.4], n: [-0.6, 28.4], b: 0.2, f: [2.6, 0], g: [-2.6, 0], a: [8.6, 21], s: -90, l: 17, o: [-2.6, 15], r: -4 }, { h: [-0.4, 16.4], n: [-0.6, 28.4], b: 0.2, f: [2.6, 0], g: [-2.6, 0], a: [8.8, 27], s: -90, l: 20, o: [-2.6, 15], r: -10 },
    { h: [-0.4, 16.4], n: [-0.6, 28.4], b: 0.2, f: [2.6, 0], g: [-2.6, 0], a: [8.6, 26.6], s: -90, l: 20, o: [-2.6, 15], r: -12 }, { h: [-0.4, 16.4], n: [-0.6, 28.4], b: 0.2, f: [2.6, 0], g: [-2.6, 0], a: [8.6, 21], s: -90, l: 17, o: [-2.6, 15], r: -4 }], [
    { h: [0, 11], n: [0.6, 20], f: [3, 0], g: [-3, 0], a: [7, 12], s: -70, o: [-1, 10] }, { h: [0, 11], n: [0.6, 20], f: [3, 0], g: [-3, 0], a: [7.4, 14], s: -70, o: [-1, 10] }]);
  clip('lk_deep', [1200, 1000, 1400], { loop: true, fast: 0.24 }, [
    { h: [-5, 6.4], n: [-1.6, 18], b: -1.2, f: [-12, 0], g: [-14, 0], a: [1, 6], l: 0, o: [-4, 5.4], r: -22 }, { h: [-5, 6.4], n: [-1.2, 17.4], b: -1.6, f: [-12, 0], g: [-14, 0], a: [1.2, 5.8], l: 0, o: [-3.8, 5.2], r: -28 }, { h: [-5, 6.4], n: [-1.6, 18], b: -1.2, f: [-12, 0], g: [-14, 0], a: [1, 6], l: 0, o: [-4, 5.4], r: -20 }], [
    { h: [-3, 4.6], n: [-0.6, 13], b: -1, f: [-8, 0], g: [-10, 0], a: [1, 4], l: 0, o: [-3, 4], r: -18 }, { h: [-3, 4.6], n: [-0.4, 12.6], b: -1.2, f: [-8, 0], g: [-10, 0], a: [1, 4], l: 0, o: [-3, 4], r: -24 }]);
  clip('lk_give', [900, 900], { loop: true, fast: 0.16 }, [
    { h: [-0.4, 16.4], n: [1, 28], b: -0.4, f: [4, 0], g: [-4, 0], a: [-2, 14], l: 0, o: [15.4, 22], oe: -1, of: 1, fg: 1, r: -6 }, { h: [-0.4, 16.4], n: [1, 27.8], b: -0.4, f: [4, 0], g: [-4, 0], a: [-2, 14], l: 0, o: [15.6, 21.4], oe: -1, of: 1, fg: 1, r: -9 }], [
    { h: [0, 10.4], n: [2, 18.6], b: -0.6, f: [4, 0], g: [-4, 0], a: [-2, 9], l: 0, o: [12, 12], oe: -1, of: 1, fg: 1, r: -10 }, { h: [0, 10.4], n: [2.2, 18.4], b: -0.6, f: [4, 0], g: [-4, 0], a: [-2, 9], l: 0, o: [12.2, 11.4], oe: -1, of: 1, fg: 1, r: -13 }]);

  // on his back on the water, pulled along by the feet of his reflection, arms behind
  clip('lk_drag', [120, 120], { loop: true, fast: 0.08 }, [
    { h: [0, 4.6], n: [-11, 7], b: 0.6, f: [14, 4.4], g: [12, 1.4], a: [4, 13], s: 34, o: [-20, 8], oe: 1, of: 1, r: 40 }, { h: [0, 5], n: [-11, 6.4], b: 0.4, f: [14, 5.4], g: [13, 2], a: [3, 14], s: 30, o: [-20, 9.4], oe: 1, of: 1, r: 48 }], [
    { h: [0, 3.4], n: [-9, 5], b: 0.6, f: [10, 3.2], g: [9, 0.8], a: [3, 9.4], s: 34, o: [-15, 6], oe: 1, of: 1, r: 40 }, { h: [0, 3.8], n: [-9, 4.6], b: 0.4, f: [10, 4.4], g: [9.4, 1.4], a: [2.4, 10.4], s: 28, o: [-15, 7.4], oe: 1, of: 1, r: 48 }]);
  // it takes your hood: a hand to your head, a pull with the whole back, and on
  clip('lk_hood', [260, 200, 260, 300, 300], { fast: 0.08 }, V7.idle.slice(0, 1), [
    { h: [0, 11], n: [3, 19.6], b: -0.6, f: [5, 0], g: [-4, 0], a: [-3, 10], l: 0, o: [15, 17], of: 1, fg: 1, r: -14 }, { h: [-2.4, 10.4], n: [-3, 19.6], b: 0.8, f: [6, 0], g: [-6, 0], a: [8, 19], l: 0, o: [10, 24], of: 1, r: 8 },
    { h: [-3, 10.2], n: [-5, 19], b: 1.4, f: [7, 0], g: [-7, 0], a: [2, 25], l: 0, o: [3, 30], of: 1, r: 12 }, { h: [0, 10.8], n: [0.4, 19.8], b: 0.2, f: [4, 0], g: [-4, 0], a: [4, 25], l: 0, o: [-3, 27], of: 1, r: -8 },
    { h: [0, 11.2], n: [0.4, 20.4], f: [3, 0], g: [-3, 0], a: [4, 9], l: 0, o: [-4, 9], of: 1, r: 0 }]);
  // one card: the arms along the body, the blade straight up before it
  clip('lk_card', [900, 900], { loop: true, fast: 0.1 }, [
    { h: [0, 16.4], n: [0, 28.6], f: [2, 0], g: [-2, 0], a: [9.4, 17], s: 90, o: [8.8, 13], r: 0 }, { h: [0, 16.4], n: [0, 28.8], f: [2, 0], g: [-2, 0], a: [9.4, 17.2], s: 90, o: [8.8, 13.2], r: 0 }]);

  // ---------------------------------------------------------------- cloth: four long flat folds, a hem cut straight, water standing in the edges
  var FOLD = C.folds([0, 0, 0.14, 2, 0.19, 0, 0.36, 1, 0.42, 0, 0.6, 2, 0.64, 0, 0.84, 1, 0.9, 0]), COL = [N0, N2, N3];
  function coatCol(U, V, T, inner) { if (V > 0.34 && (U < 0.035 || U > 0.965)) return 0; if (inner) return N0; if (V > 0.965) return S1; return COL[V < 0.1 ? 1 : FOLD(U)]; }
  function coatLen(th) { return 37 - 2.4 * M.abs(M.sin(th * RAD)); }
  function endCol(U, V, T, inner) { return V > 0.9 && U > 0.5 ? 0 : V < 0.12 ? R2 : inner ? R2 : U < 0.3 ? R2 : V > 0.8 ? R4 : R3; }      // heavy at the end, where the water has run to
  function endW(v) { return 3.2 + 1.4 * v; }
  function endA(K, o) { o[0] = K.neck[0] + K.F[0] * 3 + 0.4; o[1] = K.neck[1] - 0.6; o[2] = 5; }
  function endB(K, o) { o[0] = K.neck[0] - K.F[0] * 2.8; o[1] = K.neck[1] - 0.6; o[2] = 4; }

  // ---------------------------------------------------------------- the mask: narrow, long, one level slit from edge to edge: the waterline runs through his face. No mouth, no nose: he has nothing to say
  var HALF = [2.4, 3, 3.3, 3.4, 3.3, 3, 2.6, 2.1, 1.5, 0.8], FB = new Uint8Array(24 * 34), COWL = [-4.2, -7.6, -4.8, -2, -4.4, 3.4, -2.2, 6.8, 0.6, 7.6, 3, 6, 4, 2, 3.8, -2, 2.4, -6, -0.6, -8.4];
  function face(K) {
    var yaw = C.near(0, 26 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * RAD), r = a * RAD, m = yaw < 0 ? -1 : 1, side = M.abs(yaw) > 60, w = M.round((side ? 5 : 7) * D), h = M.round(13 * D), t = M.max(1, M.round(0.8 * D)), x, y, l, q, e, ox;
    C.next(); C.poly(COWL, N0, K.head[0] - s * 1.1, K.head[1], a, s < 0 ? -1 : 1); if (M.abs(yaw) > 106) return;
    for (y = 0; y < h; y++) { l = HALF[M.min(9, y / h * 10 | 0)] * (side ? 0.74 : 1) * D; for (x = 0; x < w; x++) { q = x + 0.5 - w / 2; if (m < 0) q = -q; FB[y * w + x] = M.abs(q) > l ? 0 : q < -l + t * 1.3 || y >= h - t ? W3 : W1; } }
    e = M.round(h * 0.4); for (y = e; y < e + t; y++) for (x = 0; x < w; x++) if (FB[y * w + x]) FB[y * w + x] = N0;
    ox = 1.3 * s; C.next(); C.stamp(FB, w, h, K.head[0] + ox * M.cos(r), K.head[1] + ox * M.sin(r) - 0.6, a);
  }
  var SCARF = mat([R1, R3, R4], 0, 3);
  function wrap(K) { var n = K.neck, F = K.F, U = K.U; C.next(); C.cap(n[0] - F[0] * 2.4 + U[0] * 0.6, n[1] - F[1] * 2.4 + U[1] * 0.6, 2.1, n[0] + F[0] * 2.4 + U[0] * 0.2, n[1] + F[1] * 2.4 + U[1] * 0.2, 2.3, SCARF); }
  // a needle with a cross-piece no wider than two fingers
  function hilt(C, K) { var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1]; C.line(x - c * 6, y - s * 6, x + c, y + s, S1, 2); C.next(); C.line(x + c * 1.6 + s * 2.4, y + s * 1.6 - c * 2.4, x + c * 1.6 - s * 2.4, y + s * 1.6 + c * 2.4, W2, 1); C.px(x - c * 6.6, y - s * 6.6, W1); }
  var sl = mat([N0, N1, N2], 0, 3), slF = mat([N0, N0, N1], 0, 3), hand = mat([W4, W3, W2], 0, 3), handF = mat([W4, W4, W3], 0, 3), leg = mat([N0, N1, N1], 0, 3), chest = mat([N0, N1, N2], 0, 3);
  function torso(K) { var h = K.hip, m = K.mid, n = K.neck, U = K.U; C.next(); C.cap(m[0], m[1], 2.9, h[0], h[1], 3, chest); C.cap(n[0] - U[0] * 4.6, n[1] - U[1] * 4.6, 3.6, m[0], m[1], 2.9, chest); }

  // His wind-up: this body is so thin that hands, hilt and mask over one another are one white lump. So the sword goes back beside him, at the end of a black arm
  function wind(q, i) { var r = {}, k; for (k in q) r[k] = q[k]; r.a = [[9, 24], [-6, 27], [-15.4, 30], [-14.6, 30.6], [-14.8, 30.2]][i]; r.s = [40, 120, 168, 162, 164][i]; if (i > 1) r.e = 1; return r; }

  G.body('leak', {
    px: true, from: 'rival', poses: 'rival', scale: [1.36, 1.74], face: 34, shoulder: 5.2, hipw: 1.9, drop: 3, arm: [12, 12.4], leg: [15.2, 15.2], ankle: 2, blade: 41, head: [8.4, 1],
    armw: [2.8, 2.5, 2.1], legw: [2.4, 1.9, 1.6], bladeu: 1.3, cuff: false, guard: hilt, solid: [4, 3.7, 2.6],
    mat: { arm: sl, armF: slF, glove: hand, gloveF: handF, leg: leg, legF: leg, boot: leg, bootF: leg },
    over: { tell_S: V7.tell_S.map(wind), idle: V7.lk_plumb.map(function (p, i) { var r = {}, k; for (k in p) r[k] = p[k]; r.a = [8.6, 21 + (i === 1 ? 0.5 : 0)]; r.l = 17; r.r = [-3, -5, -6, -4][i]; return r; }) },
    cloth: [
      { id: 'coat', C: 15, N: 8, th: [14, 346], pin: 'neck', top: [2.2, 2.8], drop: 0.8, yoke: [3.8, 6.4, 2.8, 0.8], hem: [6, 6.4], len: coatLen, mem: 0.045, air: 1, follow: 0.5, weight: 620, flutter: 0.16, damp: 2.4, col: coatCol, sub: 2 },
      { id: 'enA', chain: true, N: 9, len: 27, w: 3.4, wid: endW, dir: [0], ph: 0, air: 0.9, weight: 760, flutter: 0.2, damp: 3, mem: 0.05, at: endA, col: endCol, solid: false },
      { id: 'enB', chain: true, N: 8, len: 20, w: 3, wid: endW, dir: [-0.1], ph: 2, air: 0.9, weight: 760, flutter: 0.2, damp: 3, mem: 0.05, at: endB, col: endCol, solid: false }
    ],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb;
      if (K.cos >= 0) { C.next(); C.sheet(K.enB, 0); }
      if (!K.swN || K.sb) { C.arm(K, B, false, 0); C.blade(K, B); }
      if (!K.off) C.arm(K, B, true, 0);
      C.next(); C.sheet(K.coat, -1); C.leg(K, B, true); C.leg(K, B, false); torso(K);
      C.next(); C.sheet(K.coat, 1); if (K.off) C.arm(K, B, true, 0);
      wrap(K); face(K); C.next(); if (K.cos >= 0) C.sheet(K.enA, 0); else C.sheet(K.enB, 0);
      if (near) { C.blade(K, B); C.arm(K, B, false, 0); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
