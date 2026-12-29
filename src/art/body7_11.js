// SHOW ME MY RIVAL - THE WEIGHER (k11), the Rival on the Scale. A narrow coat of green-black, shut to the chin, and across the crown of his head, instead of a hat,
// the beam of a balance with a pan on two chains at either end. In one pan lies a lead ball, in the other a feather's worth of nothing, and yet it hangs level.
// What is wrong with him: whatever he does, wherever he is thrown, the beam on his head stays level. Only when he is down does it tip, towards you.
// Drawn on the grid that is shown (px). See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, T = P7.teal, B = P7.bone, S = P7.steel, Y = P7.gold, N = P7.night, RAD = M.PI / 180;
  // Thirteen colours: night 0; teal 0 .. 3; bone 1, 2, 4; steel 1, 3; gold 2, 3, 4
  var COATF = C.folds([0, 0, 0.06, 1, 0.13, 0, 0.24, -1, 0.31, 0, 0.42, 1, 0.5, 0, 0.62, -1, 0.7, 0, 0.8, 1, 0.88, 0]);
  function coat(U, V, L, inner) {
    if (inner) return V > 0.94 ? T[1] : N[0];
    if (V > 0.95) return Y[2];
    if (U < 0.03 || U > 0.97) return Y[2];                                       // one long seam, down the front
    var t = 1 + COATF(U) + (L > 0.3 ? 1 : 0); return T[t < 0 ? 0 : t > 3 ? 3 : t];
  }
  function cape(U, V, L, inner) { return inner ? T[0] : V > 0.86 ? Y[2] : T[L > 0.35 ? 3 : L > -0.1 ? 2 : 1]; }

  // the head: a long pale face, bandaged over the eyes with one band of the coat's green. He does not need to see what a thing is, only what it weighs
  var FW = 16, FH = 30, FB = new Uint8Array(FW * FH), fw = 0, fh = 0;
  function row(x, y, n, c, t) { var i, j; for (j = 0; j < t; j++) for (i = 0; i < n; i++) if (x + i >= 0 && x + i < fw && y + j < fh && FB[(y + j) * fw + x + i]) FB[(y + j) * fw + x + i] = c; }
  function mask(D, yaw, bare) {
    var x, y, v, h, l, r, m = yaw < 0 ? -1 : 1, a = M.abs(yaw), t = M.max(1, M.round(0.62 * D)), side = a > 58, c, e; fw = M.min(FW, M.round((side ? 6 : 7) * D)); fh = M.min(FH, M.round(12 * D)); FB.fill(0);
    c = side ? fw - t : M.round(fw * (0.5 + 0.26 * M.sin(a * RAD)));
    for (y = 0; y < fh; y++) { v = y / (fh - 1); h = v < 0.2 ? 0.36 + v * 0.7 : v < 0.62 ? 0.5 : 0.5 - (v - 0.62) * 0.72; l = M.round(fw * (0.5 - h)); r = fw - l; if (side) r = fw - M.round(l * 0.5); for (x = l; x < r; x++) FB[y * fw + x] = x < l + t ? B[2] : B[4]; }
    e = M.round(fh * 0.34); row(0, e, fw, T[1], M.max(2, M.round(2.4 * D))); row(0, e, fw, T[2], t);
    if (!bare) { row(c - (side ? 0 : t), e + M.round(3 * D), t, B[2], M.round(1.4 * D)); row(c - M.round(1.3 * D), M.round(fh * 0.8), M.round(2.4 * D), B[1], t); }
    if (m < 0) for (y = 0; y < fh; y++) for (x = 0; x < fw >> 1; x++) { c = FB[y * fw + x]; FB[y * fw + x] = FB[y * fw + fw - 1 - x]; FB[y * fw + fw - 1 - x] = c; }
  }
  var CAP = [-4, -1, -4.4, 3, -2.6, 6.6, 0, 7.6, 2.6, 6.6, 4, 3, 3.4, -1];
  function head(K) {
    var yaw = C.near(0, 29 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * RAD), x = K.head[0], y = K.head[1], r = a * RAD, ox;
    C.next(); C.poly(CAP, T[1], x - 0.8 * s, y, a); if (M.abs(yaw) > 104) return;
    mask(D, yaw, M.abs(a) > 20 && D < 1.4); ox = M.abs(yaw) > 58 ? 1 * (s < 0 ? -1 : 1) : 0.6 * s; C.next(); C.stamp(FB, fw, fh, x + ox * M.cos(r), y - 1 + ox * M.sin(r), a);
  }
  // the balance on his crown. Level, but for what is told it: K.u[0] of a pose, or that he lies on the floor
  var PAN = [-4.4, 0, 4.4, 0, 2.8, -2.4, -2.8, -2.4], LEAD = mat([S[1], S[1], S[3]], 0, 3), AR = 15, bow = 0;
  function pan(q, x, y, lead) {
    var n = q.N * 2 - 2, px = (q.x[n] + q.x[n + 1]) / 2, py = (q.y[n] + q.y[n + 1]) / 2; if (py < 2.6) py = 2.6;
    C.next(); C.line(x, y, px - 3.6, py, Y[2]); C.line(x, y, px + 3.6, py, Y[3]); if (lead) C.cap(px, py + 1.4, 1.9, px, py + 1.4, 1.9, LEAD); C.next(); C.poly(PAN, panSh, px, py, 0);
  }
  function panSh(x, y) { return y > -1 ? Y[4] : Y[3]; }
  function crown(K, o, side) { var w = AR * (0.5 + 0.5 * M.abs(K.cos)), t = bow * RAD; o[0] = K.head[0] + side * w * M.cos(t); o[1] = K.head[1] + 10.4 + side * w * M.sin(t); return o; }
  var E0 = [0, 0], E1 = [0, 0];
  function balance(K, near) {
    crown(K, E0, -1); crown(K, E1, 1); if (!near) { pan(K.panA, E0[0], E0[1], true); return; }
    C.next(); C.cap(K.head[0], K.head[1] + 6.8, 1.1, K.head[0], K.head[1] + 11.6, 1.1, BRASS); C.next(); C.line(E0[0], E0[1], E1[0], E1[1], Y[3], 2); C.line(E0[0], E0[1] + 0.7, E1[0], E1[1] + 0.7, Y[4]); pan(K.panB, E1[0], E1[1], false);
  }
  var BRASS = mat([Y[2], Y[3], Y[4]], 0, 3), SLEEVE = mat([T[0], T[1], T[3]], 0, 3), SLEEVEF = mat([N[0], T[0], T[2]], 0, 3), SKIN = mat([B[2], B[4], B[4]], 0, 3), SKINF = mat([B[1], B[2], B[4]], 0, 3), LEGM = mat([N[0], S[1], S[1]], 0, 3), LEGF = mat([N[0], N[0], S[1]], 0, 3);

  function live(P, s, a) { bow = a.clip === 'tumble' || a.clip === 'death' || a.clip === 'launch' ? -24 : a.clip === 'hit' || a.clip === 'stagger' ? 12 * M.sin(s.time * 9) : 0; bow = C.step(bow, 6); }
  G.body('k11', {
    px: true, from: 'rival', poses: 'rival', scale: [1.45, 1.66], face: 34, shoulder: 6.2, hipw: 2.2, drop: 2.6, arm: [11, 11.4], leg: [14.2, 14.2], ankle: 2, blade: 35.4, head: [8.6, 1],
    armw: [2.3, 1.8, 1.4], legw: [2.8, 2, 1.5], bladeu: 1.7, quillon: 3, mat: { arm: SLEEVE, armF: SLEEVEF, glove: SKIN, gloveF: SKINF, leg: LEGM, legF: LEGF, boot: LEGM, bootF: LEGF }, cuff: false, solid: [4.4, 4, 3.4],
    over: { idle: [                                             // the arms hang, the point of the sword on the ground before him: he waits for the needle to stop
      { h: [0, 16.4], n: [0, 28.4], b: 0, f: [2, 0], g: [-2, 0], a: [8.4, 19], e: -1, s: -90, o: [-5, 15.4], oe: -1, r: 0, y: -4 },
      { h: [0, 16.4], n: [0, 28.4], b: 0, f: [2, 0], g: [-2, 0], a: [8.4, 19], e: -1, s: -90, o: [-5, 15.4], oe: -1, r: 0, y: -4 }] },
    cloth: [
      { id: 'coat', C: 13, N: 8, th: [6, 354], pin: 'neck', top: [2.2, 3], drop: 1, yoke: [4, 7.4, 2.6, 0.6], hem: [6, 7.6], len: 44, mem: 0.05, air: 2, follow: 0.3, col: coat, sub: 2 },
      { id: 'cape', C: 13, N: 4, th: [10, 350], pin: 'neck', top: [2.4, 3.2], drop: 0.6, yoke: [4.6, 8.2, 2.2, 0.6], hem: [6.2, 9.6], len: 9, mem: 0.07, air: 2, follow: 0.4, col: cape, sub: 2, solid: false },
      { id: 'panA', chain: true, N: 5, len: 15, w: 1, ph: 0, air: 0.3, damp: 9, weight: 900, flutter: 0, mem: 0, solid: false, sub: 1, at: function (K, o) { crown(K, o, -1); o[2] = -2; } },
      { id: 'panB', chain: true, N: 5, len: 15, w: 1, ph: 1, air: 0.3, damp: 7, weight: 800, flutter: 0, mem: 0, solid: false, sub: 1, at: function (K, o) { crown(K, o, 1); o[2] = 2; } }],
    live: live,
    draw: function (C, K) {
      var B_ = this; balance(K, false); C.next(); C.sheet(K.coat, -1); C.next(); C.sheet(K.cape, -1);
      if (!K.swN || K.sb) { C.arm(K, B_, false, 0); C.blade(K, B_); } if (!K.off) C.arm(K, B_, true, 0);
      C.leg(K, B_, true); C.leg(K, B_, false); C.next(); C.cap(K.neck[0] - K.U[0] * 4, K.neck[1] - K.U[1] * 4, 4, K.hip[0], K.hip[1], 3.6, SLEEVEF);
      if (K.off) C.arm(K, B_, true, 1); C.next(); C.sheet(K.coat, 1); if (K.swN && !K.sb) C.arm(K, B_, false, 1); C.next(); C.sheet(K.cape, 1);
      C.next(); C.cap(K.neck[0], K.neck[1], 1.8, K.head[0], K.head[1] - 3, 1.8, SKINF); head(K); balance(K, true);
      if (K.off) C.arm(K, B_, true, 2); if (K.swN && !K.sb) { C.blade(K, B_); C.arm(K, B_, false, 2); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
