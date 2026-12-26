// SHOW ME MY RIVAL 2.0 - his body in the Oath Hall ('oath'): narrow and stiff as a post, and on one shoulder a gauntlet of plates as long as he is tall, a square fist at its end. The other sleeve is empty, folded up and pinned with a nail.
// All clips of 'rival' work: where they swing a sword he swings the gauntlet. It runs from the hand (a) along the angle s and is REACH = 44 units long at l 1: the front of the fist is where the point of the sword would be.
//   l 0 in a pose: the arm is folded in: the plates lie over his own forearm, the fist sits on the hand (a). l 0.4 .. 1: it reaches further out. fg 1: the steel fingers stand open
//   u: [fingers 0..3 he holds up on the fist, 1 the pin is gone and the sleeve hangs loose (tw 0..1 how far it blows out ahead), 0]
// His own clips, all quiet:  idle: the gauntlet upright beside him, an oath    oa_salute (bow with the fist on the heart, 0.9 s, holds)    oa_bow (deeper, holds)    oa_out (the arm straight out at you, fist closed, holds)
//   oa_step (measured walk, loop, 34 units a second)    oa_fold (arm folded over the chest, waits, loop)    oa_pinned (flat on his belly, only the gauntlet, the mask and the scarf ahead of him: x is his hip, the mask 27 ahead, loop)    oa_kneel (one knee, the fist planted, loop)
//   oa_count1 oa_count2 oa_count3 (as idle, with one, two, three steel fingers up, loop)
// R.OathBody = { REACH }
(function (R) {
  'use strict';
  if (!R.Rig7 || !R.Rig7.visage) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, ST = P7.steel, BO = P7.bone, CL = P7.cloth, REACH = 44, V7 = G.POSE.rival, U7 = G.POSE.player;
  var wool = mat([NI[0], NI[0], NI[1]], 0, 3), hide = mat([NI[0], BO[1], BO[2]], 0, 3), hideF = mat([NI[0], NI[0], BO[2]], 0, 3), SASH = mat([CL[2], CL[3], CL[4]], 0, 3);

  // ------------------------------------------------------------------ the gauntlet. In its own frame x runs from the elbow to the fist (0..1 of its length), y is up from its middle
  var Q = new Float32Array(8);
  function quad(x0, w0, x1, w1, c, X, Y, a) { Q[0] = x0; Q[1] = -w0; Q[2] = x1; Q[3] = -w1; Q[4] = x1; Q[5] = w1; Q[6] = x0; Q[7] = w0; C.poly(Q, c, X, Y, a); }
  function seg(x0, y0, x1, y1, c, w, X, Y, k, s) { C.line(X + x0 * k - y0 * s, Y + x0 * s + y0 * k, X + x1 * k - y1 * s, Y + x1 * s + y1 * k, c, w); }
  function gauntlet(K) {
    var L = K.L, x = K.grip[0], y = K.grip[1], a = K.s, e = K.el, dx, dy, d, k, s, i, n = 5, x0, x1, w0, w1, len, up, f = K.u[0] || 0, open = K.gl > 0.5 || K.fg > 0.5;
    if (L < 7) { dx = K.hand[0] - e[0]; dy = K.hand[1] - e[1]; d = M.sqrt(dx * dx + dy * dy) || 1; a = M.atan2(dy, dx) / RAD; x = e[0] - dx / d * 2; y = e[1] - dy / d * 2; L = d + 11; if (y + dy / d * L < 5) L = M.max(12, (5 - y) / (dy / d || -1)); }
    k = M.cos(a * RAD); s = M.sin(a * RAD); up = k < -0.05 ? -1 : 1; len = L - 13;
    C.next(); C.cap(x - k * 3, y - s * 3, 3, x + k * 3, y + s * 3, 3.4, wool);
    for (i = 0; i < n; i++) {      // five plates, each over the one before it, wider and wider
      x0 = len * i / n - 1; x1 = len * (i + 1) / n + 1.4; w0 = 4.6 + 2.2 * i / n; w1 = w0 + 1.5; C.next(); quad(x0, w0, x1, w1, ST[0], x, y, a); quad(x0 + 0.8, w0 - 1.2, x1 - 1.2, w1 - 1.4, ST[2], x, y, a); Q[0] = x0 + 0.8; Q[1] = up * (w0 - 1.2); Q[2] = x1 - 1.2; Q[3] = up * (w1 - 1.4); Q[4] = x1 - 1.2; Q[5] = up * 1.4; Q[6] = x0 + 0.8; Q[7] = up * 1.2; C.poly(Q, ST[4], x, y, a);
    }
    // the fist: a block. Four fingers cut into its front
    x0 = len + 0.6; x1 = L; C.next(); if (open) { quad(x0, 7.6, x0 + 5, 8.4, ST[3], x, y, a); for (i = 0; i < 4; i++) { C.next(); w0 = -6.6 + i * 4.4; seg(x0 + 4, w0, x1 + 6 - M.abs(i - 1.5), w0 + (i - 1.5) * 1.1, ST[4], 2, x, y, k, s); } C.next(); seg(x0 + 1, up * 6.6, x0 + 6, up * 11, ST[4], 2, x, y, k, s); return; }
    if (f > 0) for (i = 0; i < f; i++) { C.next(); w0 = up * (5 - i * 3.8); seg(x1 - 2, w0, x1 + 10 - i, w0, ST[0], 2, x, y, k, s); seg(x1 - 2, w0 - 0.4, x1 + 9 - i, w0 - 0.4, ST[5], 2, x, y, k, s); }
    C.next(); quad(x0 - 0.6, 9, x1 + 0.6, 9, ST[0], x, y, a); quad(x0 + 0.6, 7.8, x1 - 0.6, 7.8, ST[4], x, y, a); for (i = -1; i < 2; i++) seg(x1 - 5.4, i * 3.9, x1 - 1.6, i * 3.9, ST[0], 1, x, y, k, s); seg(x1 - 5.6, -7.6, x1 - 5.6, 7.6, ST[0], 1, x, y, k, s); seg(x0 + 1, -up * 6.6, x1 - 1, -up * 6.6, ST[2], 2, x, y, k, s); seg(x0 + 1, -up * 4.6, x1 - 6.4, -up * 4.6, ST[2], 2, x, y, k, s);
    C.set(M.floor(C.X0 + (x + k * (x0 + 1.6)) * C.D), M.floor(C.Y0 - (y + s * (x0 + 1.6)) * C.D), NI[0]);
  }
  // ------------------------------------------------------------------ the rest of him: a long buttoned coat, the sash, the pinned sleeve
  function coatCol(U, V, T, inner) { if (V > 0.96) return BO[1]; if (V > 0.2 && U > 0.47 && U < 0.53) return 0; return inner ? NI[0] : U > 0.2 && U < 0.225 || U > 0.72 && U < 0.745 ? BO[2] : NI[0]; }
  function tailCol(U, V, T, inner) { return V > 0.86 && M.abs(U - 0.5) < (V - 0.86) * 3 ? 0 : U > 0.62 ? CL[2] : CL[4]; }
  function torso(K) {
    var i, m = K.mid, n = K.neck, H = K.hip, U = K.U, F = K.F, s = K.cos >= 0 ? 1 : -1; C.next(); C.cap(m[0], m[1], 3.4, H[0], H[1] + 0.6, 3.5, wool); C.cap(n[0] - U[0] * 5, n[1] - U[1] * 5, 5, m[0], m[1], 3.4, wool);
    C.next(); C.cap(n[0] - U[0] * 1.6 - F[0] * 4 * s, n[1] - U[1] * 1.6 - F[1] * 4 * s, 1.9, m[0] + F[0] * 1.2, m[1] + F[1] * 1.2, 2, SASH); C.cap(m[0] + F[0] * 1.2, m[1] + F[1] * 1.2, 2, H[0] + F[0] * 3 * s, H[1] + 2.4, 1.8, SASH);
    for (i = 0; i < 3; i++) C.set(M.floor(C.X0 + (n[0] - U[0] * (6 + i * 5) + F[0] * 3) * C.D), M.floor(C.Y0 - (n[1] - U[1] * (6 + i * 5) + F[1] * 3) * C.D), BO[4]);
  }
  function collar(K) { var n = K.neck, U = K.U, F = K.F; C.next(); C.cap(n[0] - F[0] * 2.4 - U[0] * 0.6, n[1] - F[1] * 2.4 - U[1] * 0.6, 2.4, n[0] + F[0] * 2 + U[0] * 2, n[1] + F[1] * 2 + U[1] * 2, 2, wool); C.line(n[0] - F[0] * 3.6 + U[0] * 2, n[1] - F[1] * 3.6 + U[1] * 2, n[0] + F[0] * 3 + U[0] * 2.6, n[1] + F[1] * 3 + U[1] * 2.6, BO[3], 1); }
  function sleeve(K) {
    var s = K.shF, U = K.U, F = K.F, x, y, v = K.u[1] || 0, t = K.t; C.next(); C.cap(s[0], s[1], 3.4, s[0] - U[0] * 3, s[1] - U[1] * 3, 3.4, wool);
    if (v > 0.05) { x = s[0] + F[0] * 17 * v - U[0] * (13 - 6 * v); y = s[1] + F[1] * 17 * v - U[1] * (13 - 6 * v) + M.sin(t * 11) * 2 * v; C.next(); C.cap(s[0], s[1], 3.2, x, y, 2.6, wool); C.line(s[0] + F[0], s[1] + 1.4, x, y + 1.6, BO[3], 1); return; }
    x = s[0] - U[0] * 10 + F[0]; y = s[1] - U[1] * 10 + F[1]; C.next(); C.cap(s[0], s[1], 3, x, y, 2.6, wool); C.next(); C.cap(x, y, 2.4, s[0] - U[0] * 3 + F[0] * 1.4, s[1] - U[1] * 3 + F[1] * 1.4, 2.3, wool); C.line(x - F[0] * 2.6, y - F[1] * 2.6, x + F[0] * 2.6, y + F[1] * 2.6, BO[3], 1);
    x = s[0] - U[0] * 4 + F[0]; y = s[1] - U[1] * 4 + F[1]; C.line(x - 2.4, y + 1.6, x + 1.6, y - 1, ST[5], 1); C.set(M.floor(C.X0 + (x - 2.4) * C.D), M.floor(C.Y0 - (y + 2.4) * C.D), ST[5]);
  }
  // the mask: one straight line for each eye, level. It never tilts more than he does
  function plain(D) { var v = G.visage, V = v.V, t = V.t, c = V.c, e = V.e, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t)); v.row(c - n - t, e, n, NI[0], t); if (!V.side) v.row(c + t, e, k, NI[0], t); v.row(c - (V.side ? 0 : t), e + t, t, BO[2], M.round(3.4 * D)); }

  function up(b, h) { return { h: [0, 16.6 - b * 0.3], n: [-0.3, 28 - b * 0.4], b: 0.7, f: [2.6, 0], g: [-2.8, 0], a: [7.4, 20.4 - b * 0.4 + (h || 0)], s: 87, o: [-4, 16], r: 3 }; }
  var STEP = [[5.4, 0, -5, 0.4, 0], [3, 0, -3.4, 1.6, 0.3], [0, 0, 0.6, 3.2, 0.6], [-5, 0.4, 5.4, 0, 0], [-3.4, 1.6, 3, 0, 0.3], [0.6, 3.2, 0, 0, 0.6]];      // measured: the arm does not move, only the feet
  function pace(q) { return { h: [0, 16 + q[4]], n: [-0.2, 27.4 + q[4]], b: 0.7, f: [q[0], q[1]], g: [q[2], q[3]], a: [7.4, 20 + q[4]], s: 87, o: [-4, 15], r: 2 }; }
  G.body('oath', {
    px: true, from: 'rival', poses: 'rival', scale: [1.4, 1.62], face: 34, shoulder: 6.4, hipw: 2.4, drop: 3.4, arm: [10.4, 10.8], leg: [14, 14], ankle: 2.2, blade: REACH, head: [8.4, 1.2], manner: { level: 0 },
    armw: [3.4, 3, 2.4], legw: [3.2, 2.6, 2.2], bladeu: 2, cuff: false,
    mat: { arm: wool, armF: wool, glove: hide, gloveF: hideF, leg: wool, legF: wool, boot: hide, bootF: hideF }, solid: [4, 4, 3.4],
    over: { idle: [up(0), up(0.6), up(0.9), up(0.4)], walk: STEP.map(function (q) { return pace(q); }), stalk: STEP.map(function (q) { return pace(q); }) },
    cloth: [{ id: 'coat', C: 13, N: 7, th: [30, 330], pin: 'hip', top: [3.6, 4], drop: -2, hem: [6, 6.4], len: 24, mem: 0.05, air: 1.4, col: coatCol, sub: 2 }, { id: 'tail', C: 4, N: 9, th: [150, 215], pin: 'hip', top: [3.6, 4], drop: -3, hem: [5, 5], len: 25, mem: 0.12, air: 3.4, col: tailCol, sub: 2 }],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb; if (!near) { C.arm(K, B, false, 1); gauntlet(K); } else sleeve(K);
      C.next(); if (K.tail) C.sheet(K.tail, -1); if (K.coat) C.sheet(K.coat, -1); C.leg(K, B, true); C.leg(K, B, false); torso(K); C.next(); if (K.coat) C.sheet(K.coat, 1); if (K.tail) { C.next(); C.sheet(K.tail, 1); }
      if (!near) sleeve(K); collar(K); G.visage.head(K, NI[0], BO[4], BO[3], BO[2], plain); if (near) { C.arm(K, B, false, 1); gauntlet(K); }
    }
  });

  // ------------------------------------------------------------------ his own clips
  function clip(n, dur, o, his) { o.quiet = true; G.clip(n, dur, o); V7[n] = his; if (!U7[n]) U7[n] = U7.idle || U7.stand.slice(0, 1); }
  clip('oa_salute', [260, 300, 700], { fast: 0.12 }, [{ h: [0, 16.4], n: [-0.6, 27.8], b: 0.8, f: [2.6, 0], g: [-2.8, 0], a: [9, 17], s: 70, l: 0.6, o: [-4, 15], r: 4 }, { h: [-1.4, 16], n: [3, 26], b: -0.4, f: [2.6, 0], g: [-2.8, 0], a: [5, 19], l: 0, s: 100, o: [-4, 14], r: -12 }, { h: [-2.4, 15.8], n: [5.4, 25], b: -0.8, f: [2.6, 0], g: [-2.8, 0], a: [6, 18.6], l: 0, s: 100, o: [-4, 14], r: -24 }]);
  clip('oa_bow', [320, 900, 900], { loop: true, loopFrom: 1, fast: 0.12 }, [{ h: [-2, 16], n: [4, 25.6], b: -0.6, f: [2.6, 0], g: [-2.8, 0], a: [2, 14], s: 200, l: 0.8, o: [-4, 14], r: -18 }, { h: [-5, 15.4], n: [6.6, 21.6], b: -1, f: [2.6, 0], g: [-2.8, 0], a: [-3, 15], s: 196, l: 1, o: [-2, 13], r: -36 }, { h: [-5, 15.3], n: [6.6, 21.2], b: -1, f: [2.6, 0], g: [-2.8, 0], a: [-3, 14.8], s: 196, l: 1, o: [-2, 13], r: -38 }]);
  clip('oa_out', [120, 900, 900], { loop: true, loopFrom: 1, fast: 0.05 }, [{ h: [-1, 15.6], n: [0, 26.6], f: [5, 0], g: [-6, 0], a: [6, 22], s: 30, o: [-4, 14], r: 2 }, { h: [1, 15], n: [2, 26], b: 0.2, f: [7.4, 0], g: [-7, 0], a: [13, 24], s: 0, o: [-4, 14], r: 0 }, { h: [1, 14.9], n: [2, 25.8], b: 0.2, f: [7.4, 0], g: [-7, 0], a: [13, 23.8], s: 0, o: [-4, 14], r: 0 }]);
  clip('oa_step', [240, 240, 240, 240], { loop: true, fast: 0.1 }, [[5.4, 0, -5, 0.4], [1, 0, -0.6, 3.4], [-5, 0.4, 5.4, 0], [-0.6, 3.4, 1, 0]].map(function (q, i) { return { h: [0, 16 + (i & 1) * 0.6], n: [0, 27.4 + (i & 1) * 0.6], b: 0.7, f: [q[0], q[1]], g: [q[2], q[3]], a: [7.4, 20 + (i & 1) * 0.6], s: 87, o: [-4, 15], r: 2 }; }));
  clip('oa_fold', [900, 900], { loop: true, fast: 0.18 }, [0, 0.4].map(function (b) { return { h: [0, 16.4 - b * 0.4], n: [-0.2, 27.8 - b], b: 0.7, f: [2.6, 0], g: [-2.8, 0], a: [8.6, 21 - b], l: 0, s: 90, o: [-4, 15], r: 0 }; }));
  clip('oa_pinned', [900, 900], { loop: true, fast: 0.2 }, [0, 0.5].map(function (b) { return { h: [-2, 2.8], n: [9.6, 3.6 + b * 0.5], b: 0.4, f: [-15, 0.6], g: [-14, 1.4], a: [17, 3.4], s: 6 + b * 6, l: 0.8, o: [4, 2], r: -56 + b * 6 }; }));
  clip('oa_kneel', [900, 900], { loop: true, fast: 0.2 }, [0, 0.5].map(function (b) { return { h: [-3, 7.6 - b * 0.3], n: [2, 17.6 - b], b: -1, f: [6, 0], g: [-10, 0], a: [10, 17 - b], s: -84, l: 0.8, o: [-3, 9], r: -16 - b * 4 }; }));
  [1, 2, 3].forEach(function (n) { clip('oa_count' + n, [900, 900], { loop: true, fast: 0.1 }, [up(0, 0.6), up(0.6, 0.6)].map(function (q) { q.u = [n, 0, 0]; return q; })); });
  R.OathBody = { REACH: REACH };
})(globalThis.RIVAL = globalThis.RIVAL || {});
