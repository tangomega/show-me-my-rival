// SHOW ME MY RIVAL 2.0 - THE ORGANIST (organist), the Rival of the Organ, on the first game's body rig (v2/show/art/rig7.js, ART7.md "Bodies").
// A tail coat cut away at the waist, two long tails that swing late, a collar that stands up past his cheeks, a white shirt front, hands with fingers as long as his forearm, a baton as thin as a rapier (36 long),
// a narrow red scarf. The mask is the front of a pipe: open on top, two closed lids, and the lip of a pipe for a mouth.   u[0]: 1 the baton is not in his hand.   u[1]: 1 both hands spread their fingers
// His walk: or_step 6, on the beat (0.4 s a step): a long step, then a stop on the toes; 60 units a second. His other clips are in organ_his.js (oh_*) and organ_yours.js (oy_*)
(function (R) {
  'use strict';
  if (!R.Rig7) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, V7 = G.POSE.rival, Y7 = G.POSE.player;
  var N0 = P7.night[0], N1 = P7.night[1], N2 = P7.night[2], N3 = P7.night[3], S1 = P7.steel[1], S3 = P7.steel[3], W1 = P7.bone[5], W2 = P7.bone[4], W3 = P7.bone[3], W4 = P7.bone[2], R1 = P7.cloth[1], R2 = P7.cloth[2], R3 = P7.cloth[3], R4 = P7.cloth[4];
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }

  // ---------------------------------------------------------------- cloth: two tails, each a long leaf; the scarf's one end
  function tailCol(U, W, T, inner) { if (W > 0.9 && M.abs(U - 0.5) > (1 - W) * 5) return 0; return U < 0.14 ? W4 : U > 0.86 ? N3 : inner ? N0 : U > 0.44 && U < 0.6 ? N0 : W < 0.12 ? N2 : N1; }
  function tailW(v) { return 3.2 + 3.2 * M.sin(M.PI * M.min(1, 0.15 + v * 0.75)); }
  function endCol(U, W, T, inner) { return W > 0.88 && (U * 3 % 1 < 0.4) ? 0 : inner ? R2 : U < 0.35 ? R2 : W > 0.44 && W < 0.52 || W > 0.74 && W < 0.8 ? R1 : W > 0.6 ? R4 : R3; }
  function endW(v) { return 2.6 + 2.6 * v; }

  // ---------------------------------------------------------------- the head is itself a pipe: a tall white mask, flat and open on top, two lids that are shut, and where a mouth would be the mouth of a pipe
  var HALF = [3.5, 3.9, 3.9, 3.8, 3.8, 3.7, 3.5, 3.1, 2.5, 1.5], FB = new Uint8Array(24 * 36), NAPE = [-4.6, -7.4, -5.4, 0, -4.8, 6, -1.6, 7, 1.4, 6, 2, -4, 0, -8];
  function face(K) {
    var yaw = C.near(0, 24 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * RAD), r = a * RAD, m = yaw < 0 ? -1 : 1, side = M.abs(yaw) > 60, w = M.round((side ? 6 : 8) * D), h = M.round(15 * D), t = M.max(1, M.round(0.8 * D)), x, y, l, q, c = M.round(D * 0.8), e = M.round(h * 0.38), k = M.round(h * 0.68), ox;
    C.next(); C.poly(NAPE, N0, K.head[0] - s, K.head[1], a, s < 0 ? -1 : 1); if (M.abs(yaw) > 106) return;
    for (y = 0; y < h; y++) { l = HALF[M.min(9, y / h * 10 | 0)] * (side ? 0.74 : 1) * D; for (x = 0; x < w; x++) { q = x + 0.5 - w / 2; if (m < 0) q = -q; FB[y * w + x] = M.abs(q) > l ? 0 : y < t ? N0 : y < 2 * t ? W4 : q < -l + t || y >= h - t ? W2 : W1; q -= c;
      if (M.abs(q) > l) continue; if (y >= e && y < e + t && M.abs(q) > t * 0.8 && M.abs(q) < t * 0.8 + 2.4 * D || y >= e + t && y < e + 2 * t && M.abs(q) > 2 * D + t && M.abs(q) < 3.2 * D + t) FB[y * w + x] = N0;      // the lids
      if (y >= k && y < k + t && M.abs(q) < 1.5 * D || y >= k + t && y < k + 2 * t && M.abs(q) < 0.7 * D) FB[y * w + x] = N0; } }
    ox = 1.2 * s; C.next(); C.stamp(FB, w, h, K.head[0] + ox * M.cos(r), K.head[1] + 0.6 + ox * M.sin(r), a);
  }
  // the collar: two stiff wings as high as his head, white inside, like a flower he stands in
  var WINGB = [-13, 15, -9.6, 2, -5, -4.4, 3, -5, 3, 0, -3.4, 2, -7.4, 6], WINGF = [-2.4, -4.6, 4, -4.4, 8.4, 0.6, 11, 9.6, 6, 4, 2.6, 0.4, -2, -1.6];
  function collar(K, front) {
    var n = K.neck, a = M.atan2(K.U[1], K.U[0]) / RAD - 90, s = K.cos < -0.2 ? -1 : 1, q = front ? WINGF : WINGB; C.next(); C.poly(q, front ? N1 : W3, n[0], n[1] + 1.6, a, s); if (!front) { C.poly([-13, 15, -11.4, 3, -5.6, -4.6, -6.4, -1, -9.6, 4], N1, n[0], n[1] + 1.6, a, s); return; }
    C.line(n[0] + 10.4 * s, n[1] + 10.4, n[0] + 5.4 * s, n[1] + 4.6, W2, 1); C.line(n[0] + 5.4 * s, n[1] + 4.6, n[0] + 1.4 * s, n[1] + 1.4, W2, 1);
  }
  var COAT = mat([N0, N1, N2], 0, 3), SHIRT = mat([W4, W2, W1], 0, 3), SL = mat([N0, N1, N3], 0, 3), SLF = mat([N0, N0, N1], 0, 3), HAND = mat([W4, W2, W1], 0, 3), HANDF = mat([W4, W3, W2], 0, 3), LEG = mat([N0, N1, N2], 0, 3), LEGF = mat([N0, N0, N1], 0, 3), BOOT = mat([N0, N1, S3], 0, 3), TIE = mat([R1, R3, R4], 0, 3);
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, c = K.cos; C.next(); C.cap(m[0], m[1], 2.9, h[0], h[1] + 1, 2.7, COAT); C.cap(n[0] - U[0] * 5, n[1] - U[1] * 5, 4.7, m[0], m[1], 3.1, COAT);
    if (c > -0.2) { C.next(); C.cap(n[0] - U[0] * 3 + F[0] * 2.4, n[1] - U[1] * 3 + F[1] * 2.4, 2.6, m[0] + F[0] * 2.2 - U[0] * 2, m[1] + F[1] * 2.2 - U[1] * 2, 1.2, SHIRT); }
  }
  function knot(K) { var n = K.neck, F = K.F, U = K.U; C.next(); C.cap(n[0] - F[0] * 2.4 - U[0] * 0.6, n[1] - F[1] * 2.4 - U[1] * 0.6, 1.6, n[0] + F[0] * 2.6 - U[0] * 1.8, n[1] + F[1] * 2.6 - U[1] * 1.8, 2, TIE); }
  // fingers as long as the forearm of another man: four and a thumb, each with one joint
  function fingers(x, y, ang, m, open, D) {
    var k, a, b, c, s, L, X, Y, col = m.r[2]; c = M.cos(ang * RAD); s = M.sin(ang * RAD); C.cap(x - c * 1.4, y - s * 1.4, 1.5, x + c * 0.8, y + s * 0.8, 1.5, m);
    for (k = 0; k < 4; k++) { a = ang + (k - 1.4) * (open ? 21 : 7); L = open ? [5, 6, 5.8, 4.8][k] : 3.6; c = M.cos(a * RAD); s = M.sin(a * RAD); X = x + c * L; Y = y + s * L; C.line(x + c, y + s, X, Y, col, 1); b = a - (open ? 34 : 70); C.line(X, Y, X + M.cos(b * RAD) * (open ? 4.8 : 2), Y + M.sin(b * RAD) * (open ? 4.8 : 2), col, 1); }
    a = ang + (open ? 74 : 40); C.line(x, y, x + M.cos(a * RAD) * 4, y + M.sin(a * RAD) * 4, col, 1);
  }
  function arm(K, B, far, what) {
    var e = far ? K.elF : K.el, h = far ? K.handF : K.hand, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1, w = B.armw, s = far ? K.shF : K.sh, open = far ? K.fg > 0.4 || K.u[1] > 0.5 : K.u[1] > 0.5; dx /= L; dy /= L;
    if (what !== 2) { C.next(); C.cap(s[0], s[1], w[0], e[0], e[1], w[1], far ? SLF : SL); } if (what === 1) return;
    C.next(); C.cap(e[0], e[1], w[1], h[0] - dx * 3, h[1] - dy * 3, w[2], far ? SLF : SL); C.next(); C.cap(h[0] - dx * 3.4, h[1] - dy * 3.4, 1.7, h[0] - dx * 2.2, h[1] - dy * 2.2, 1.8, SHIRT); C.next(); fingers(h[0], h[1], M.atan2(dy, dx) / RAD, far ? HANDF : HAND, open);
  }
  // the baton: a white needle, a cork grip, no guard
  function hilt(C, K) { var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1]; C.line(x - c * 5, y - s * 5, x + c * 2, y + s * 2, N1, 2); C.px(x - c * 6, y - s * 6, W2); C.px(x - c * 6, y - s * 6 + 1, W2); }

  // ---------------------------------------------------------------- how he stands: one hand holds a tone in the air, the other the baton, up and out. Straight as a rod
  var S0 = { h: [-0.4, 16.4], n: [-1.2, 28.6], b: 0.8, f: [4.4, 0], g: [-3.4, 0], a: [11, 27], s: 42, o: [-10.6, 24.4], oe: 1, fg: 1, y: 6, r: 6 };
  function s0(q) { return mix(S0, q); }
  var over = {
    idle: [S0, s0({ a: [11.4, 28], s: 48, o: [-11, 25.4], r: 8 }), s0({ n: [-1.2, 28.4], a: [11, 26.6], s: 38, r: 5 }), s0({ a: [10.6, 26], s: 30, o: [-10.4, 23.8], r: 3 })],
    // S: the baton goes up behind his head for the great downbeat, the free hand points where it will fall
    tell_S: [s0({ a: [6, 32], s: 80 }), { h: [-1.4, 16], n: [-3, 27.8], b: 1.4, f: [6, 0], g: [-6, 0], a: [-3, 38], s: 128, e: 1, o: [12, 23], of: 1, fg: 1, r: 8 },
      { h: [-2.4, 15.4], n: [-4.6, 27], b: 2, f: [8, 0], g: [-8, 0], a: [-8, 38.6], s: 150, e: 1, o: [15, 24], of: 1, fg: 1, r: 12, gl: 0.3 }, { h: [-2.2, 15.8], n: [-4.4, 27.4], b: 2, f: [8, 0], g: [-8, 0], a: [-7.6, 39], s: 148, e: 1, o: [15, 24.8], of: 1, fg: 1, r: 13, gl: 1 }, { h: [-2.3, 15.6], n: [-4.5, 27.2], b: 2, f: [8, 0], g: [-8, 0], a: [-7.8, 38.8], s: 149, e: 1, o: [15, 24.4], of: 1, fg: 1, r: 12, gl: 0.35 }],
    // G: both palms out, broad and open: hold
    tell_G: [s0({ a: [9, 24], s: 70 }), { h: [-1, 14.4], n: [-1, 26], b: 0, f: [8, 0], g: [-8, 0], a: [11, 21], s: 100, o: [12, 28], of: 1, fg: 1, r: -2 },
      { h: [-1.4, 13], n: [-1, 24.4], b: -0.4, f: [10, 0], g: [-10, 0], a: [12, 18], s: 96, o: [13, 28], of: 1, oe: 1, fg: 1, r: -6, gl: 0.3 }, { h: [-1.4, 13.4], n: [-1, 24.8], b: -0.4, f: [10, 0], g: [-10, 0], a: [12, 18.6], s: 95, o: [13, 28.8], of: 1, oe: 1, fg: 1, r: -5, gl: 1 }, { h: [-1.4, 13.2], n: [-1, 24.6], b: -0.4, f: [10, 0], g: [-10, 0], a: [12, 18.4], s: 95, o: [13, 28.4], of: 1, oe: 1, fg: 1, r: -5, gl: 0.35 }],
    // F: a finger before the mask, the baton hidden behind his back, on his toes
    tell_F: [s0({ a: [4, 20], s: -40, o: [2, 28], of: 1 }), { h: [-0.6, 16.6], n: [-0.4, 28.4], b: -0.6, f: [3, 0.6], g: [-4, 1], a: [-6, 18], s: 214, e: 1, o: [6.6, 31], of: 1, r: -6, t: 10 },
      { h: [-0.6, 17], n: [0.4, 28.4], b: -1.2, f: [2.6, 1.2], g: [-4, 1.6], a: [-9, 18.4], s: 224, e: 1, o: [6.4, 32], of: 1, r: -14, t: 16, gl: 0.3 }, { h: [-0.6, 17.4], n: [0.4, 28.8], b: -1.2, f: [2.6, 1.6], g: [-4, 2], a: [-9, 18.8], s: 222, e: 1, o: [6.4, 32.4], of: 1, r: -14, t: 16, gl: 1 }, { h: [-0.6, 17.2], n: [0.4, 28.6], b: -1.2, f: [2.6, 1.4], g: [-4, 1.8], a: [-9, 18.6], s: 223, e: 1, o: [6.4, 32.2], of: 1, r: -14, t: 16, gl: 0.35 }],
    taunt: null
  };
  // the taunt: four in a bar, down, in, out, up; it stands still on each
  function bar(a, s, o, r) { return s0({ a: a, s: s, o: o, r: r }); }
  var BAR = [bar([12, 17], -34, [-12, 17], -8), bar([12, 18], -28, [-12, 18.4], -6), bar([3, 24], 60, [-4, 26], 2), bar([3.4, 25], 66, [-4.4, 27], 3), bar([17, 26], 12, [-17, 27], 6), bar([17, 27], 18, [-17, 28], 7), bar([8, 38], 82, [-8, 38], 16), bar([8, 39.6], 86, [-8, 39.4], 19)];
  over.taunt = BAR;
  function st(f, g, h, q) { return s0(mix({ h: [0, h], n: [-0.4, h + 12.2], f: f, g: g }, q || {})); }
  G.clip('or_step', [100, 100, 200, 100, 100, 200], { loop: true, fast: 0.1, quiet: true }); Y7.or_step = Y7.idle.slice(0, 1); V7.or_step = [st([-2, 3], [4, 0], 16.4, { a: [11, 25], s: 30 }), st([6, 5], [-1, 0], 17), st([10, 0], [-9, 0.6], 15, { a: [12, 20], s: -8, o: [-13, 19] }), st([4, 0], [-2, 3], 16.4, { a: [11, 25], s: 30 }), st([-1, 0], [6, 5], 17), st([-9, 0.6], [10, 0], 15, { a: [11, 32], s: 60, o: [-12, 29] })];

  G.body('organist', {
    px: true, from: 'rival', poses: 'rival', scale: [1.46, 1.76], face: 36, shoulder: 5.8, hipw: 2, drop: 3, arm: [12, 12.6], leg: [15.2, 15.2], ankle: 2, blade: 36, head: [9.2, 1],
    armw: [2.7, 2, 1.5], legw: [2.6, 1.9, 1.5], bladeu: 1, cuff: false, guard: hilt, solid: [4.4, 3.6, 2.8], over: over,
    mat: { arm: SL, armF: SLF, glove: HAND, gloveF: HANDF, leg: LEG, legF: LEGF, boot: BOOT, bootF: LEGF },
    cloth: [
      { id: 'ta', chain: true, N: 11, len: 36, w: 5, wid: tailW, dir: [-0.5], ph: 0, air: 1.6, weight: 420, mem: 0.04, damp: 2, at: function (K, o) { o[0] = K.hip[0] - 2.6; o[1] = K.hip[1] + 3; o[2] = 2; }, col: tailCol, solid: false },
      { id: 'tb', chain: true, N: 11, len: 33, w: 5, wid: tailW, dir: [-0.9], ph: 1.7, air: 2.2, weight: 360, mem: 0.04, damp: 2, at: function (K, o) { o[0] = K.hip[0] - 3.4; o[1] = K.hip[1] + 4; o[2] = -2; }, col: tailCol, solid: false },
      { id: 'en', chain: true, N: 10, len: 31, w: 4, wid: endW, dir: [-1.4], ph: 0.6, air: 3.2, mem: 0.03, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 2.6; o[1] = K.neck[1] - 0.4; o[2] = 4; }, col: endCol, solid: false }
    ],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, e = K.u[0] > 0.5;
      collar(K, false); C.next(); C.sheet(K.tb, 0); C.next(); C.sheet(K.ta, 0); if (K.cos >= 0) { C.next(); C.sheet(K.en, 0); }
      if (!K.swN || K.sb) { arm(K, B, false, 0); if (!e) C.blade(K, B); } if (!K.off) arm(K, B, true, 0);
      C.leg(K, B, true); C.leg(K, B, false); torso(K); if (near) arm(K, B, false, 1); if (K.off) arm(K, B, true, 1);
      if (K.cos < 0) { C.next(); C.sheet(K.en, 0); }
      face(K); collar(K, true); knot(K);
      if (K.off) arm(K, B, true, 2); if (near) { if (!e) C.blade(K, B); arm(K, B, false, 2); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
