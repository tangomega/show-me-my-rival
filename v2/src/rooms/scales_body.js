// SHOW ME MY RIVAL 2.0 - THE WEIGHMASTER (scales), the Rival of the Weigh House, on the first game's body rig (v2/show/art/rig7.js, ART7.md "Bodies").
// Short, and broad as a bell: from the shoulders to the shins one stiff cone of iron weights hung in rows. A flat hat wider than his shoulders, a broad mask whose two slits do not stand level,
// and a steelyard: a long notched pole with a hook at its end and one weight that hangs from it and always hangs straight down.
// Clips of his besides the shared ones (all of them exist for you, too, plainer):
//   sc_count  loop   he counts what lies in a pan, one finger after the other, the pole on his shoulder        sc_sit    loop  sits down heavily, legs ahead, hands on his knees (on the beam, in a pan, on you)
//   sc_ride   loop   stands wide and low, pole upright: how he rides a pan                                     sc_hook   he throws the hook up and ahead and has something (contact frame 2), then hauls it down to his belt
//   sc_pluck  takes a weight off his apron and holds it up (0.6 s, holds)      sc_bowl  bowls it along the floor (contact frame 2: it leaves the hand)      sc_drop  loop  falls with his whole breadth, knees up, as a bell falls
//   sc_kneel  loop   on his knees; the apron stands round him like a bell put down
//   R.Scales.hook(a) -> [x, y] of the hook's bend as it was drawn last, in the world (y minus = up)            a.bare = true: the pole is gone (he has let go of it)
(function (R) {
  'use strict';
  if (!R.Rig7) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, V7 = G.POSE.rival, Y7 = G.POSE.player, B = R.Scales = R.Scales || {};
  var N0 = P7.night[0], N1 = P7.night[1], N2 = P7.night[3], S0 = P7.steel[0], S1 = P7.steel[1], S2 = P7.steel[2], S3 = P7.steel[3], S5 = P7.steel[5], W1 = P7.bone[5], W2 = P7.bone[4], W3 = P7.bone[3], W4 = P7.bone[2], R1 = P7.cloth[1], R2 = P7.cloth[2], R3 = P7.cloth[3], R4 = P7.cloth[4];
  function clip(n, dur, o, his) {
    o.quiet = true; G.clip(n, dur, o); V7[n] = his;
    Y7[n] = his.map(function (p) { var q = {}, k, z = 0.69; for (k in p) q[k] = p[k]; ['h', 'n', 'f', 'g', 'a', 'o'].forEach(function (c) { if (q[c]) q[c] = [q[c][0] * 0.8, q[c][1] * z]; }); if (q.l === undefined) q.l = 0; return q; });
  }
  var ST = { f: [6, 0], g: [-6, 0] };
  function p(o) { var q = { h: [0, 16], n: [0.6, 27.6], b: 0, f: ST.f, g: ST.g, a: [6, 19], s: 146, sb: 1, o: [8, 13], r: 0 }, k; for (k in o) q[k] = o[k]; return q; }
  var IDLE = [p({}), p({ n: [0.6, 27], a: [6, 18.6], s: 148, r: -4 }), p({ h: [0.4, 15.6], n: [1, 27], a: [6.2, 18.6], s: 147, r: -5 }), p({ s: 145, r: -1 })];
  clip('sc_count', [420, 300, 420, 300, 600], { loop: true, fast: 0.14 }, [p({ o: [13, 22], of: 1, fg: 1, r: 10 }), p({ o: [10, 23], of: 1, r: 4 }), p({ o: [13.6, 24], of: 1, fg: 1, r: 14 }), p({ o: [10, 24], of: 1, r: 8 }), p({ n: [0.4, 27], o: [14, 21], of: 1, fg: 1, r: -8 })]);
  clip('sc_ride', [700, 700], { loop: true, fast: 0.2 }, [p({ h: [0, 12.6], n: [0.4, 24], f: [9, 0], g: [-9, 0], a: [11, 18], s: 88, sb: 0, o: [10.4, 13], of: 1, r: -6 }), p({ h: [0, 11.8], n: [0.6, 23], f: [9, 0], g: [-9, 0], a: [11, 17.2], s: 90, sb: 0, o: [10.4, 12.2], of: 1, r: -10 })]);
  clip('sc_sit', [160, 900, 900], { loopFrom: 1, fast: 0.1 }, [p({ h: [-4, 9], n: [-1, 20], f: [8, 0], g: [5, 0], a: [2, 16], o: [8, 8] }), p({ h: [-5, 4.4], n: [-3, 16], b: 0.6, f: [11, 1], g: [9, 0], a: [1, 11], s: 140, o: [8, 8], of: 1, r: 4 }), p({ h: [-5, 4.4], n: [-3, 15.4], b: 0.8, f: [11, 1], g: [9, 0], a: [1, 10.6], s: 141, o: [8, 7.8], of: 1, r: 0 })]);
  clip('sc_hook', [140, 90, 70, 200, 260], { contact: 2, fast: 0.05 }, [p({ h: [-2, 14], n: [-4, 25], b: 1, a: [-10, 14], s: 210, sb: 0, o: [-4, 14], r: 12, fg: 0 }), p({ h: [1, 16.6], n: [3, 28.6], a: [4, 30], s: 110, sb: 0, o: [4, 25], of: 1, r: 14 }), p({ h: [3, 16.8], n: [6, 28.8], b: -0.6, f: [9, 0], a: [16, 32], s: 58, sb: 0, o: [12, 27], of: 1, r: 16 }), p({ h: [-1, 13], n: [-1, 24.6], b: 0.8, f: [9, 0], g: [-7, 0], a: [9, 21], s: 62, sb: 0, o: [5, 17], of: 1, r: 8 }), p({ h: [-4, 10], n: [-6, 21.6], b: 1.2, f: [9, 0], g: [-8, 0], a: [4, 12], s: 66, sb: 0, o: [0, 9], of: 1, r: 14 })]);
  clip('sc_pluck', [140, 160, 160, 400], { fast: 0.08 }, [p({ o: [7, 9], of: 1, r: -22 }), p({ n: [2, 26], b: -0.8, o: [8, 7], of: 1, r: -30 }), p({ o: [13, 20], of: 1, r: -4 }), p({ n: [0, 28], b: 0.4, o: [15, 27], of: 1, fg: 1, r: 8 })]);
  clip('sc_bowl', [180, 90, 70, 240], { contact: 2, fast: 0.05 }, [p({ h: [-2, 13], n: [-3, 24.6], b: 0.6, f: [8, 0], g: [-8, 0], o: [-15, 15], oe: 1, r: 4 }), p({ h: [1, 11], n: [5, 21], b: -1, f: [10, 0], g: [-9, 0], o: [-4, 5], r: -8 }), p({ h: [3, 9.4], n: [9, 18.6], b: -1.4, f: [12, 0], g: [-10, 0], o: [19, 5], of: 1, fg: 1, r: 8 }), p({ h: [2, 11], n: [6, 21.6], b: -0.6, f: [11, 0], g: [-9, 0], o: [20, 17], of: 1, fg: 1, r: 6 })]);
  clip('sc_drop', [90, 90], { loop: true, fast: 0.06 }, [p({ h: [0, 13], n: [0, 25], f: [8, 6], g: [-7, 7], a: [12, 30], s: 100, sb: 0, o: [-12, 28], fg: 1, r: -14 }), p({ h: [0, 13], n: [0, 25], f: [8, 7], g: [-7, 6], a: [12, 31], s: 104, sb: 0, o: [-12, 29.4], fg: 1, r: -14 })]);
  clip('sc_kneel', [900, 800, 1100], { loop: true, fast: 0.24 }, [p({ h: [-3, 7], n: [0, 18.6], b: -0.8, f: [-9, 0], g: [-11, 0], a: [9, 3], s: 2, sb: 0, l: 0, o: [6, 4], of: 1, r: -22 }), p({ h: [-3, 7], n: [0.4, 17.8], b: -1.2, f: [-9, 0], g: [-11, 0], a: [9.4, 3], s: 2, l: 0, sb: 0, o: [6.4, 4], of: 1, r: -30 }), p({ h: [-3, 7], n: [0, 18.4], b: -0.8, f: [-9, 0], g: [-11, 0], a: [9, 3], s: 2, l: 0, sb: 0, o: [10, 9], of: 1, fg: 1, r: -14 })]);

  // ---------------------------------------------------------------- the apron: three rows of weights, each hung over the one below, nine round him
  function ironCol(U, V, T, inner) {
    if (inner) return N0; if (V < 0.14) return V < 0.06 ? N2 : N0; var r = (V - 0.14) / 0.43, i = M.floor(r), u, v = r - i, a, w; if (i > 1) return N0; u = U * 9 + (i & 1) * 0.5; u -= M.floor(u); a = M.abs(u - 0.5);
    if (v < 0.2) return a < 0.1 ? N0 : a < 0.2 ? W3 : N0; w = 0.26 + v * 0.16; if (a > w) return N0; if (v < 0.36) return W2; if (v > 0.94) return N0; if (u < 0.5 - w + 0.1) return W4; return a < 0.06 && v > 0.52 && v < 0.82 ? W2 : N0;      // black iron: only its shoulder, one edge and its stroke are light
  }
  function endCol(U, V, T, inner) { return V < 0.1 ? R2 : inner ? R2 : U < 0.3 ? R2 : V > 0.84 ? R4 : R3; }
  function endW(v) { return 4 + 1.6 * v; }
  function endA(K, o) { o[0] = K.neck[0] - K.F[0] * 4; o[1] = K.neck[1] - 0.4; o[2] = 6; }
  function endB(K, o) { o[0] = K.neck[0] - K.F[0] * 5; o[1] = K.neck[1] - 0.8; o[2] = -4; }

  // ---------------------------------------------------------------- the mask: broad, two slits, one higher than the other, a plumb line between them. And the hat
  var HALF = [3.8, 4.8, 5.3, 5.5, 5.5, 5.2, 4.7, 3.8, 2.6], FB = new Uint8Array(30 * 30), COWL = [-5.4, -6, -6, -1, -5, 4, 5, 4, 5, -1, 3.4, -5.4, -1, -7.4];
  function face(K) {
    var yaw = C.near(0, 28 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * RAD), r = a * RAD, m = yaw < 0 ? -1 : 1, back = M.abs(yaw) > 100, side = M.abs(yaw) > 60, w = M.round((side ? 8 : 11) * D), h = M.round(11 * D), t = M.max(1, M.round(0.9 * D)), x, y, l, q, e;
    C.next(); C.poly(COWL, N0, K.head[0] - s, K.head[1], a, s < 0 ? -1 : 1);
    if (!back) {
      for (y = 0; y < h; y++) { l = HALF[M.min(8, y / h * 9 | 0)] * (side ? 0.72 : 1) * D; for (x = 0; x < w; x++) { q = x + 0.5 - w / 2; if (m < 0) q = -q; e = y / D; FB[y * w + x] = M.abs(q) > l ? 0 : q < -l + t * 1.4 || y >= h - t ? W3 : W1; if (FB[y * w + x] && M.abs(q - 0.9 * D) < t * 0.5 && e > 5.4 && !side) FB[y * w + x] = W4; if (FB[y * w + x] && (q > 1.6 * D && q < 4.4 * D && y >= 2.6 * D && y < 2.6 * D + t || q < -0.4 * D && q > -3.4 * D && y >= 4.2 * D && y < 4.2 * D + t)) FB[y * w + x] = N0; } }
      C.next(); C.stamp(FB, w, h, K.head[0] + 1.3 * s * M.cos(r), K.head[1] + 1.3 * s * M.sin(r) - 0.8, a);
    }
    C.next(); C.poly(CROWN, hatSh, K.head[0], K.head[1], a, 1); C.next(); C.poly(BRIM, brimSh, K.head[0], K.head[1], a, 1);
  }
  var CROWN = [-6.4, 4.6, -5.8, 9.4, 5.8, 9.4, 6.4, 4.6], BRIM = [-12.4, 3.6, -11, 5.6, 11, 5.6, 12.4, 3.6, 9, 2.8, -9, 2.8];
  function hatSh(x, y) { return y > 8.3 ? S3 : y < 5.9 ? R2 : N1; }
  function brimSh(x, y) { return y > 4.7 ? S3 : N0; }
  var SCARF = mat([R1, R3, R4], 0, 3);
  function wrap(K) { var n = K.neck, F = K.F; C.next(); C.cap(n[0] - F[0] * 5.2, n[1] + 0.2, 2.5, n[0] + F[0] * 5.2, n[1] - 0.6, 2.8, SCARF); }

  // ---------------------------------------------------------------- the steelyard. l of a pose is its length ahead of the hand, 20 = whole
  var last = { x: 0, y: 0 }, POLE = mat([S3, S5, S5], 0, 3);
  function pole(K) {
    var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1], L = K.L, i, q, ax, ay, t = K.tip, v, sd = c < -0.2 ? 1 : -1, n;
    last.x = t[0]; last.y = t[1]; last.c = c; if (K.a && K.a.bare || L < 6) return; C.next(); C.cap(x - c * 13, y - s * 13, 1.5, t[0], t[1], 1, POLE);
    for (i = 6; i < L - 8; i += 5) C.line(x + c * i - s * sd * 1.6, y + s * i + c * sd * 1.6, x + c * i - s * sd * 2.8, y + s * i + c * sd * 2.8, S5, 1);
    C.next(); ax = t[0]; ay = t[1]; for (i = 0; i < 9; i++) { q = -1.5 + i / 8 * 4.1; n = 5.2; v = [t[0] + c * n * M.sin(q) * 0.9 + c * 3 - s * sd * -n * (1 + 0) + s * sd * n * M.cos(q) * -1, t[1] + s * n * M.sin(q) * 0.9 + s * 3 + c * sd * -n + c * sd * n * M.cos(q)]; if (i) C.line(ax, ay, v[0], v[1], i > 6 ? W1 : S5, 2); ax = v[0]; ay = v[1]; }      // the hook
    v = L * 0.56; ax = x + c * v; ay = y + s * v; q = M.sin(K.t * 3.1) * 0.9 - (K.vx || 0) * 0.012; q = q > 4 ? 4 : q < -4 ? -4 : q; C.line(ax, ay, ax + q * 0.5, ay - 5, S3, 1); C.next(); C.poly(WT, wtSh, ax + q, ay - 13, 0, 1);      // the one weight hangs straight down
  }
  var WT = [-4.4, 0, -3.4, 7.4, 3.4, 7.4, 4.4, 0]; function wtSh(x, y) { return y > 6.2 ? S5 : x < -2.6 ? S3 : M.abs(x) < 0.7 && y > 1.6 && y < 5 ? S5 : N1; }
  B.hook = function (a) { return [a.x + (a.flip ? -1 : 1) * last.x, a.y - last.y]; };

  var sl = mat([N0, N1, N2], 0, 3), slF = mat([N0, N0, N1], 0, 3), hand = mat([W4, W3, W2], 0, 3), handF = mat([W4, W4, W3], 0, 3), leg = mat([N0, N0, N1], 0, 3);
  function torso(K) { var h = K.hip, n = K.neck, U = K.U; C.next(); C.cap(n[0] - U[0] * 5, n[1] - U[1] * 5, 7, h[0], h[1], 7.4, sl); }
  // black sleeves to the wrist, and then a white hand
  function limb(K, b, far, what) { var h = far ? K.handF : K.hand, e = far ? K.elF : K.el; C.arm(K, b, far, what); C.next(); C.hand(h[0], h[1], M.atan2(h[1] - e[1], h[0] - e[0]) / RAD, far ? handF : hand, far && K.fg > 0.5, 1); }
  // On his shoulder the pole goes back over it, on a throw it is free of the hat
  function grim(l, f) { return l.map(function (q, i) { var r = {}, k, z = f(q, i); for (k in q) r[k] = q[k]; for (k in z) r[k] = z[k]; return r; }); }

  G.body('scales', {
    px: true, from: 'rival', poses: 'rival', scale: [1.36, 1.1], face: 34, shoulder: 8.6, hipw: 4, drop: 3.4, arm: [10.4, 10.8], leg: [8.6, 8.6], ankle: 2.2, blade: 40, head: [7.4, 1],
    armw: [4, 3.7, 3.2], legw: [4, 3.6, 3.2], bladeu: 1.6, cuff: false, solid: [7.4, 8, 5],
    mat: { arm: sl, armF: slF, glove: sl, gloveF: slF, leg: leg, legF: leg, boot: leg, bootF: leg },
    over: { idle: IDLE, stand: IDLE, walk: grim(V7.walk, function (q, i) { return { a: [6, 18 + (i & 1)], s: 146, sb: 1, l: 20, n: [(q.n || [1, 27])[0], 27 - (i & 1) * 1.2], o: [8 + (i % 4 < 2 ? 3 : -3), 12], u: [0, 0, 0, 0] }; }), kneel: grim(V7.sc_kneel, function () { return {}; }) },
    cloth: [
      { id: 'iron', C: 21, N: 7, th: [-180, 180], pin: 'neck', top: [3.4, 5.4], drop: 1.6, yoke: [7.6, 10.4, 4.2, 1], hem: [13.4, 14.6], len: 24.5, mem: 0.1, air: 0.3, follow: 0.35, weight: 760, flutter: 0.04, damp: 4, col: ironCol, sub: 2 },
      { id: 'enA', chain: true, N: 8, len: 21, w: 4, wid: endW, dir: [0], ph: 0, air: 1.4, weight: 420, flutter: 0.5, damp: 2.2, mem: 0.03, at: endA, col: endCol, solid: false },
      { id: 'enB', chain: true, N: 7, len: 15, w: 4, wid: endW, dir: [-0.2], ph: 2, air: 1.4, weight: 420, flutter: 0.5, damp: 2.2, mem: 0.03, at: endB, col: endCol, solid: false }
    ],
    draw: function (C, K) {
      var B7 = this, near = K.swN && !K.sb;
      C.next(); C.sheet(K.enB, 0); if (!near) { pole(K); limb(K, B7, false, 0); }
      if (!K.off) limb(K, B7, true, 0);
      C.next(); C.sheet(K.iron, -1); C.leg(K, B7, true); C.leg(K, B7, false); torso(K); C.next(); C.sheet(K.iron, 1);
      if (K.off) limb(K, B7, true, 0); wrap(K); C.next(); C.sheet(K.enA, 0); face(K);
      if (near) { pole(K); limb(K, B7, false, 0); } else if (K.sb && K.swN) limb(K, B7, false, 2);
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
