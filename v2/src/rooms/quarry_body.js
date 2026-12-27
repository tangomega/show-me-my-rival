// SHOW ME MY RIVAL 2.0 - his body in the Quarry ('quarry'): a cube. Shoulders level with the top of the mask, no neck, legs like posts; a slab of stone as big as his trunk strapped to the far forearm, a pick in the near hand, the red scarf wound tight, its tail short.
// All clips of 'rival' work (the pick lies where the sword would). What he carries, options S.o: noslab 1 the slab is not on his arm, nopick 1 the pick is not in his hand. Put them back to 0.
// In a pose, u: [1 the slab is seen edge on (0 flat), 1 no slab, 1 no pick, its extra turn in degrees].   o is the hand behind the slab, of: 1 the slab is before his trunk
// His own clips, all quiet, feet at 0 0:
//   qa_cube   stands with arms and legs drawn in: exactly the hole in the wall          qa_brace  low, all of him behind the slab, its foot on the ground (loop)
//   qa_roof   on one knee, the slab flat over his head like a roof (loop)               qa_slam   lifts the slab and drives its edge into the ground; contact frame 2
//   qa_stamp  lifts a leg like a post and stamps; contact frame 2                       qa_tap    one finger taps the wall overhead (loop)
//   qa_hook   hangs from the pick that is stuck above him: the pick's head is 66 above his feet (loop)      qa_heave  the pick from far behind over his head into what is before him; contact frame 3
//   qa_dig    works with the pick, small even blows (loop)                              qa_hold   on one knee, both hands flat above his head: they carry at 49 (loop)      qa_push  both hands before him, his whole weight behind them (loop)
//   qa_sit    sits with his back against something, legs out, hands empty (loop)
// R.Fort.quarrySlab(g, x, y, deg, open, hue)   the slab by itself, middle at x y of the screen (22 x 34), open 0 edge on .. 1 flat         R.Fort.quarryPick(g, x, y, deg, hue)   the pick by itself: x y the end of the haft, deg 90 = head up, 30 long
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, ST = P7.steel, BO = P7.bone, CL = P7.cloth, V7 = G.POSE.rival, U7 = G.POSE.player;
  if (!G.visage) return;
  function opt() { var r = R.Fort.rooms.quarry; return r && r.o || {}; }
  var wool = mat([NI[0], NI[0], BO[1]], 0, 3), hand = mat([NI[0], BO[1], BO[2]], 0, 3), boot = mat([NI[0], NI[0], BO[2]], 0, 3), TX = 0, TY = 0, TA = 0, SD = 1;

  // ------------------------------------------------------------------ the cube: its own frame, y up the spine from the hip. It is as deep as it is wide, so it hardly changes when he turns
  function at(x, y, o) { var c = M.cos(TA * RAD), s = M.sin(TA * RAD); o[0] = TX + x * SD * c - y * s; o[1] = TY + x * SD * s + y * c; return o; }
  var Q = [0, 0], BOX = [-13.6, -4.4, 12.4, -4.4, 13.6, 2, 14.2, 21, 12.6, 24, 4, 24.6, -6, 24, -13.6, 24.6, -15.4, 21.6, -14.6, 10, -15, 3];
  function boxSh(x, y) {                                      // black cloth stiff with stone dust: pale only where it breaks
    if (y > 22.6) return M.sin(x * 1.9) > -0.4 ? BO[2] : NI[0]; if (x > 11.6 && y > 3 && y < 20) return M.sin(y * 1.7) > 0 ? BO[2] : NI[0]; if (x < -12.6 && y < 19) return M.sin(y * 1.3 + 1) > 0.3 ? BO[2] : NI[0];
    if (y < -2 && M.sin(x * 2.3) > 0) return BO[2]; if (M.abs(x + 5 + y * 0.16) < 0.6 && y < 9) return BO[2]; return NI[0];
  }
  var WRAP = [-15.6, 8.6, -14.8, 13.2, -4, 12, 6, 12.6, 14.8, 12, 15, 8, 5, 8.6, -4, 7.8];
  function wrapSh(x, y) { return y > 11.2 ? CL[4] : y < 9.3 ? CL[2] : CL[3]; }
  var TAIL = [-2.4, 0, 2.6, 0, 3.6, -8, 2.4, -15, 0.6, -11.6, -1.8, -16.6, -3.4, -8];
  function tailSh(x, y) { return x > 1 ? CL[2] : CL[4]; }
  function torso(K) {
    var a; TX = K.hip[0]; TY = K.hip[1]; SD = K.cos < -0.5 ? 1 : 1; TA = (M.atan2(K.neck[1] - K.hip[1], K.neck[0] - K.hip[0]) / RAD - 90) * 0.8;
    at(-14, 11.6, Q); a = -M.max(-80, M.min(80, (K.vx || 0) * 0.32)) - 16 + 5 * M.sin(K.t * 3.1); C.next(); C.poly(TAIL, tailSh, Q[0], Q[1], a);
    C.next(); C.poly(BOX, boxSh, TX, TY, TA); C.next(); C.poly(WRAP, wrapSh, TX, TY, TA);
  }

  // ------------------------------------------------------------------ the slab: a door of stone. o: how flat it is seen
  var SLAB = [-11, -16, -3, -17, 9.6, -16.4, 11, -13, 10.6, 12, 8, 17, -6, 16.4, -11, 14.6, -10.4, 2], OPEN = 1;
  function slabSh(x, y) { if (M.abs(x) > 10.4 - 1.2 / OPEN || y < -15.4 || y > 14.6) return y > 13 || x < -8 ? BO[5] : NI[0]; if (OPEN > 0.5 && (M.abs(y - x * 0.7 - 4) < 0.7 && x > -4 && x < 7 || M.abs(y + 6 + x * 0.3) < 0.7 && x < 1)) return NI[0]; if (OPEN > 0.5 && M.abs(y - 8) < 1 && x < -5) return NI[0]; return BO[2]; }
  function slab(K) {
    if (K.u[1] > 0.5 || opt().noslab) return; var e = K.elF, h = K.handF, a = C.step(C.near(0, M.atan2(h[1] - e[1], h[0] - e[0]) / RAD * 0.5 + TA * 0.4 + K.u[3]), 5), y = h[1], q = M.abs(M.cos(a * RAD)) * 16.4 + M.abs(M.sin(a * RAD)) * 10 * OPEN; OPEN = 1 - 0.72 * M.max(0, M.min(1, K.u[0])); if (y < q) y = q;      // its foot never goes into the ground
    C.next(); C.poly(SLAB, slabSh, h[0] + 1.6, y, a, OPEN, 1);
  }

  // ------------------------------------------------------------------ the pick: a black haft, a black head like a new moon with one line of light
  function pick(K) {
    if (K.u[2] > 0.5 || opt().nopick || K.L < 3) return; var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1], L = K.L, i, a, X, Y, px, py, w; if (y + s * L < 2) { L = s < -0.1 ? M.max(8, (y - 2) / -s) : L; }
    C.next(); C.line(x - c * 7, y - s * 7, x + c * L, y + s * L, NI[0], 3); C.next(); X = x + c * L; Y = y + s * L;
    for (i = -6; i <= 6; i++) { a = i / 6; w = i < 0 ? 1 : 0.8; px = X + s * a * 12 * w - c * a * a * 5; py = Y - c * a * 12 * w - s * a * a * 5; C.cap(px, py, M.max(0.7, 2.2 * (1 - M.abs(a) * 0.75)), px, py, 0.6, IRON); }
    for (i = -5; i < 5; i++) { a = i / 6; px = X + s * a * 12 - c * a * a * 5 + c; py = Y - c * a * 12 - s * a * a * 5 + s; C.px(px, py, ST[5]); a = (i + 0.5) / 6; C.px(X + s * a * 12 - c * a * a * 5 + c, Y - c * a * 12 - s * a * a * 5 + s, ST[5]); }
  }
  var IRON = mat([ST[0], ST[0], ST[0]], 0, 3);
  function plain(D) { var v = G.visage, V = v.V, t = V.t, c = V.c, e = V.e, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t)); v.row(c - n - t, e, n, NI[0], t); if (!V.side) v.row(c + t, e, k, NI[0], t); v.row(c - (V.side ? 0 : t), e + t, t, BO[2], M.round(2.4 * D)); }

  G.body('quarry', {
    px: true, from: 'rival', poses: 'rival', scale: [1.36, 1.42], face: 38, shoulder: 11, hipw: 6, drop: -1, arm: [11.4, 11.6], leg: [12, 12], ankle: 2.6, blade: 27, head: [3.4, 5.6], manner: { level: 0 },
    armw: [5, 4.4, 3.6], legw: [6.2, 5.8, 5.4], bladeu: 2, cuff: false, mat: { arm: wool, armF: wool, glove: hand, gloveF: hand, leg: wool, legF: wool, boot: boot, bootF: boot }, solid: [8, 8, 6],
    over: { idle: [      // the slab stands on the ground before him like a door, the pick lies on his shoulder
      { h: [-1, 15.6], n: [-0.6, 26.6], f: [6.6, 0], g: [-6.6, 0], a: [-2, 21], e: -1, s: 124, o: [15, 14], of: 1, r: 0, u: [0.15, 0, 0, 24] }, { h: [-1, 15.4], n: [-0.5, 26.3], f: [6.6, 0], g: [-6.6, 0], a: [-2, 20.8], e: -1, s: 125, o: [15, 14], of: 1, r: -1, u: [0.15, 0, 0, 24] },
      { h: [-1, 15.2], n: [-0.4, 26], f: [6.6, 0], g: [-6.6, 0], a: [-2, 20.5], e: -1, s: 126, o: [15, 14], of: 1, r: -2, u: [0.15, 0, 0, 24] }, { h: [-1, 15.4], n: [-0.5, 26.3], f: [6.6, 0], g: [-6.6, 0], a: [-2, 20.8], e: -1, s: 125, o: [15, 14], of: 1, r: -1, u: [0.15, 0, 0, 24] }] },
    cloth: [], draw: function (C, K) {
      var B = this, near = K.swN && !K.sb; TA = (M.atan2(K.neck[1] - K.hip[1], K.neck[0] - K.hip[0]) / RAD - 90) * 0.8;
      if (!near) { C.arm(K, B, false, 0); pick(K); } if (!K.off) { C.arm(K, B, true, 0); slab(K); } C.leg(K, B, true); C.leg(K, B, false); torso(K);
      if (K.off) { C.arm(K, B, true, 0); slab(K); if (K.u[1] > 0.5 || opt().noslab) C.arm(K, B, true, 2); } if (near) { pick(K); C.arm(K, B, false, 0); }
      G.visage.head(K, NI[0], BO[4], BO[3], BO[2], plain);      // nothing may hide the mask
    }
  });

  // ------------------------------------------------------------------ his own clips
  function clip(n, dur, o, his) { o.quiet = true; G.clip(n, dur, o); V7[n] = his; if (!U7[n]) U7[n] = U7.idle || U7.stand.slice(0, 1); }
  function two(p, q) { var r = {}, k; for (k in p) r[k] = p[k]; for (k in q) r[k] = q[k]; return [p, r]; }
  var LOOP = { loop: true, fast: 0.1 };
  clip('qa_cube', [900, 900], { loop: true, fast: 0.1 }, two({ h: [0, 16], n: [0, 27], f: [4.6, 0], g: [-4.6, 0], a: [5, 14], s: 90, o: [-4, 14], r: -2, u: [0, 1, 1] }, { n: [0, 26.7], r: -4 }));
  clip('qa_brace', [700, 700], LOOP, two({ h: [-4, 9.8], n: [1.4, 19.8], f: [8, 0], g: [-10.6, 0], a: [-8, 15], e: 1, s: 150, o: [15, 13], of: 1, r: -10, u: [0.8] }, { h: [-4.4, 9.4], n: [0.8, 19.2], r: -13 }));
  clip('qa_roof', [600, 600], LOOP, two({ h: [-1, 8], n: [0.6, 18.4], f: [7.6, 0], g: [-7.6, 0], k: [1, 1], a: [-7, 8], s: 196, o: [3, 30], oe: 1, of: 1, r: -8, u: [0.6, 0, 0, 90] }, { h: [-1, 7.6], n: [0.4, 17.8], o: [3, 29.4], r: -14 }));
  clip('qa_slam', [220, 130, 90, 260, 260], { fast: 0.1 }, [
    { h: [-3, 13], n: [-1, 24], f: [7, 0], g: [-8, 0], a: [-7, 14], s: 190, o: [12, 18], of: 1, r: -8, u: [0.3] }, { h: [-1, 17], n: [-2, 28], b: 1, f: [6, 0], g: [-6, 0], a: [-8, 20], s: 170, o: [12, 34], oe: 1, of: 1, r: 12, u: [0.3] },
    { h: [2, 10.6], n: [7, 20.6], b: -1.4, f: [9, 0], g: [-9, 0], a: [-6, 19], e: 1, s: 150, o: [17, 11], of: 1, r: -16, u: [0.5] }, { h: [1.6, 11.4], n: [6, 21.6], b: -1, f: [9, 0], g: [-9, 0], a: [-6, 18], e: 1, s: 150, o: [17, 11.6], of: 1, r: -14, u: [0.5] }, { h: [0, 14.6], n: [1, 25.4], f: [7.6, 0], g: [-7.6, 0], a: [-4, 19], s: 136, o: [15, 14], of: 1, r: -4, u: [0.2, 0, 0, 24] }]);
  clip('qa_stamp', [200, 160, 80, 300, 220], { fast: 0.1 }, [
    { h: [-2, 14.6], n: [-1, 25.4], f: [6, 0], g: [-6, 0], a: [-4, 19], s: 130, o: [14, 16], of: 1, r: -6, u: [0.4] }, { h: [-3, 16.4], n: [-4, 27.4], b: 0.8, f: [9, 11], g: [-5, 0], a: [-7, 22], s: 140, o: [13, 24], of: 1, r: 8, u: [0.4] },
    { h: [2, 12.6], n: [4, 23.2], b: -1, f: [10, 0], g: [-7.6, 0], a: [-4, 18], s: 130, o: [16, 15], of: 1, r: -14, u: [0.4] }, { h: [2, 12.2], n: [4.2, 22.6], b: -1, f: [10, 0], g: [-7.6, 0], a: [-4, 18], s: 130, o: [16, 15], of: 1, r: -10, u: [0.4] }, { h: [0, 15], n: [0, 26], f: [7, 0], g: [-7, 0], a: [-2, 21], s: 124, o: [15, 14], of: 1, r: 4, u: [0.2, 0, 0, 24] }]);
  clip('qa_tap', [260, 120, 300], { loop: true, fast: 0.08 }, [
    { h: [-1, 15.8], n: [-1, 27], f: [6.4, 0], g: [-6.4, 0], a: [6, 41], e: 1, s: 90, o: [14, 14], of: 1, r: 22, u: [0.1, 0, 1, 24] }, { h: [-1, 16], n: [-0.8, 27.4], f: [6.4, 0], g: [-6.4, 0], a: [6.4, 43.4], e: 1, s: 90, o: [14, 14], of: 1, r: 24, u: [0.1, 0, 1, 24] }, { h: [-1, 15.8], n: [-1, 27], f: [6.4, 0], g: [-6.4, 0], a: [6, 40], e: 1, s: 90, o: [14, 14], of: 1, r: 4, u: [0.1, 0, 1, 24] }]);
  clip('qa_hook', [500, 500], { loop: true, fast: 0.12 }, two({ h: [-2, 9], n: [0, 20], b: 0.4, f: [1, 1], g: [-7, 2.4], a: [4, 35.6], e: 1, s: 88, l: 12, o: [-9, 12], r: 12, u: [0.1] }, { h: [-4, 9.2], n: [-0.6, 20.2], f: [-3, 1], g: [-10, 4], r: 18 }));
  clip('qa_heave', [240, 280, 110, 70, 260, 260], { fast: 0.1 }, [
    { h: [-2, 13], n: [2, 23.6], f: [7, 0], g: [-8, 0], a: [-9, 12], s: 220, o: [-3, 13], of: 1, r: -12, u: [0.3, 1] }, { h: [-3, 15.4], n: [-6, 26], b: 1.4, f: [8, 0], g: [-7, 0], a: [-9, 36], e: 1, s: 150, o: [-5, 37], oe: 1, of: 1, r: 14, u: [0, 1] }, { h: [1, 16.4], n: [3, 27.4], b: 0.4, f: [9, 0], g: [-7, 1], a: [6, 40], e: 1, s: 70, o: [2, 40], oe: 1, of: 1, r: 0, u: [0, 1] },
    { h: [4, 11], n: [10.6, 19.6], b: -1.8, f: [11, 0], g: [-9, 0], a: [18, 14], s: -34, o: [13, 17], of: 1, r: -22, u: [0, 1] }, { h: [3.6, 11.6], n: [9.6, 20.6], b: -1.4, f: [11, 0], g: [-9, 0], a: [17.4, 14.6], s: -32, o: [12.6, 17.6], of: 1, r: -18, u: [0, 1] }, { h: [0, 14.6], n: [2, 25.4], f: [8, 0], g: [-7, 0], a: [10, 20], s: 20, o: [6, 19], of: 1, r: -6, u: [0, 1] }]);
  clip('qa_dig', [260, 90, 240], { loop: true, fast: 0.08 }, [
    { h: [-1, 14.6], n: [-1, 25.4], b: 0.8, f: [7, 0], g: [-7, 0], a: [-3, 34], e: 1, s: 128, o: [2, 32], oe: 1, of: 1, r: 4, u: [0, 1] }, { h: [1, 13.6], n: [5, 23.8], b: -0.8, f: [7, 0], g: [-7, 0], a: [14, 22], s: 10, o: [9, 22], of: 1, r: -10, u: [0, 1] }, { h: [0.6, 14], n: [4, 24.4], b: -0.4, f: [7, 0], g: [-7, 0], a: [12, 24], s: 30, o: [8, 23], of: 1, r: -6, u: [0, 1] }]);
  clip('qa_hold', [420, 420], { loop: true, fast: 0.12 }, two({ h: [-2, 7.6], n: [0, 17.6], b: -0.4, f: [8, 0], g: [-9.6, 0], a: [-5.4, 33.6], e: 1, s: 90, o: [6.4, 33.6], oe: 1, of: 1, fg: 1, r: -16, u: [0, 1, 1] }, { h: [-2.2, 7.2], n: [-0.2, 17], r: -20 }));
  clip('qa_push', [500, 500], LOOP, two({ h: [-6, 11], n: [2, 20.6], b: -0.6, f: [2, 0], g: [-15, 0], a: [15, 21], s: 90, o: [15, 15], of: 1, fg: 1, r: -10, u: [0, 1, 1] }, { h: [-5.4, 10.6], n: [2.6, 20], r: -14 }));
  clip('qa_sit', [1100, 1100], LOOP, two({ h: [-3, 3.4], n: [-5, 14.4], b: 0.6, f: [13, 0], g: [10, 0], k: [1, 1], a: [6, 6], s: 90, o: [3, 8], of: 1, r: -4, u: [0, 1, 1] }, { n: [-5, 13.9], r: -9 }));

  // ------------------------------------------------------------------ his things without him
  R.Fort.quarrySlab = function (g, x, y, deg, open, hue) { var m = R.Grit.stain.HUES[hue || 0]; if (R.Fort.quarry) R.Fort.quarry.block(g, m, x, y, 5 + 17 * (open === undefined ? 1 : open), 34, -(deg || 0) * RAD, 91, hue); };
  R.Fort.quarryPick = function (g, x, y, deg, hue) {
    var m = R.Grit.stain.HUES[hue || 0], f = R.Grit.kit.fill, c = M.cos(deg * RAD), s = -M.sin(deg * RAD), i, a, X = x + c * 30, Y = y + s * 30, px, py; for (i = 0; i < 30; i += 0.8) f(g, m[0], x + c * i - 1, y + s * i - 1, 3, 3); for (i = 2; i < 26; i += 0.8) f(g, m[3], x + c * i, y + s * i, 1, 1);
    for (i = -14; i <= 14; i++) { a = i / 14; px = X - s * a * 13 - c * a * a * 5; py = Y + c * a * 13 - s * a * a * 5; f(g, m[0], px - 2 + M.abs(a), py - 2 + M.abs(a), 5 - 3 * M.abs(a), 5 - 3 * M.abs(a)); } for (i = -11; i <= 11; i++) { a = i / 14; f(g, m[6], X - s * a * 13 - c * a * a * 5 + c, Y + c * a * 13 - s * a * a * 5 + s, 1, 1); }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
