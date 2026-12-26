// SHOW ME MY RIVAL 2.0 - THE ACTOR (actor), the Rival of the Stage, on the first game's body rig (v2/show/art/rig7.js, ART7.md "Bodies").
// A wide hat with a long plume, a half cape on the back shoulder, puffed breeches and long thin legs, a slim rapier, white cuffs, the red scarf as a sash with its end flying,
// and the mask with a smile painted on it. Same bones and reach as the Nave's Rival (r1): every clip and every contact distance of his fits.
//   u: [1 the hat is off his head, 1 the hat is in his free hand, 1 the hand with the rapier is empty]
// His own clips (all quiet; he holds a pose too long on purpose):
//   ac_bow     6  hat off, swept out, down, DEEPEST and held (loop from 4)      1.0 s until he is down; the hat is in the hand
//   ac_up      4  out of the bow, hat back on                                    0.7 s, ends as idle
//   ac_pose    4  the hat torn off and held high, chest out, the rapier behind him, held (loop from 2): the last pose of the curtain
//   ac_sink    5  that arm comes down by itself, slowly, the head after it       2.4 s, holds the last frame, hat at his knee
//   ac_applause 5 turned to the seats, both arms wide, chin up, held             (loop from 3)
//   ac_salute  4  rapier upright before the mask, then swept down                0.9 s
//   ac_lunge   5  c 2: a fencer's lunge, as long as he is tall                    tip 78 ahead of his feet; D 52 for a touch on the chest. go forward 20..60 in the last 0.07 s
//   ac_flourish 6 the point draws two rings in the air, then lies at your throat 0.8 s
//   ac_dead    5  a stage death: hand on the heart, one turn, down on his back, the arm falls last; holds
//   ac_hat     4  stands bare headed, both hands on the hat before his belly, looks into it (loop)
//   ac_strut   6  walks as if they were watching (loop, 0.84 s)                   50 units a second
//   ac_point   4  the free arm out, a finger on you (or on the lamp: turn him), held (loop from 2)
(function (R) {
  'use strict';
  if (!R.Rig7) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, CL = P7.cloth, BO = P7.bone, NI = P7.night, ST = P7.steel, SN = P7.stone, HV = G.visage, V = HV.V;

  // ---------------------------------------------------------------- the half cape and the sash
  var CF = C.folds([0, 0, 0.12, 1, 0.24, 0, 0.4, 1, 0.52, 0, 0.7, 1, 0.84, 0]);
  function capeCol(U, W, T, inner) { if (W > 0.93 - (U * 5 % 1 < 0.5 ? 0.07 : 0)) return inner ? BO[1] : BO[2]; return inner ? NI[0] : CF(U) ? NI[2] : NI[1]; }
  function tailCol(U, W, T, inner) { return W > 0.84 && M.abs(U - 0.5) < (W - 0.84) * 2.4 ? 0 : inner ? CL[2] : W > 0.4 && W < 0.5 || W > 0.7 && W < 0.78 ? CL[3] : CL[4]; }
  function tailW(v) { return 2.6 + 2.6 * v; }
  var SASH = mat([CL[2], CL[3], CL[4]], 0, 3), COAT = mat([NI[0], NI[1], NI[2]], 0, 3), COATF = mat([NI[0], NI[0], NI[1]], 0, 3), PUFF = mat([NI[0], SN[1], SN[3]], 0, 3), PUFFF = mat([NI[0], NI[0], SN[1]], 0, 3), CUFF = mat([BO[2], BO[3], BO[4]], 0, 3);
  var hose = mat([NI[0], NI[1], NI[2]], 0, 3), hoseF = mat([NI[0], NI[0], NI[1]], 0, 3);

  // ---------------------------------------------------------------- the hat. Its frame: x ahead, y up from the middle of the head
  var BRIM = [-15, 4.6, -10, 3.4, -4, 4, 4, 4.4, 10, 5, 15.4, 8.4, 14, 9.6, 8, 7.6, 0, 7.4, -8, 7, -14.4, 6.4], CROWN = [-6, 6.4, 6, 7, 5.4, 12.6, 1, 14, -4.6, 13], PL = new Float32Array(32), PN = 8, RX = [-14.6, -8, 8, 14.6], RY = [6.4, 7, 7.6, 9.4];
  function hat(x, y, a, s, vx, t) {
    var c = M.cos(a * RAD), n = M.sin(a * RAD), i, px, py, q, w, an, X = x + (-4.6 * s) * c - 9 * n, Y = y + (-4.6 * s) * n + 9 * c, r = 3.6, dx, dy, lx, ly;
    // the plume: up from the band, over, and far down behind him; it lags behind the head
    for (i = 0; i < PN; i++) {
      q = i / (PN - 1); an = (112 + q * 118 + a * s * 0.4 + M.sin(t * 2.1 - q * 2.4) * 9 * q + M.max(-46, M.min(46, vx * s * 0.2)) * -(1 - q * 0.6) * 0.5) * RAD; w = 0.8 + 3.1 * M.sin(M.PI * M.min(1, q * 1.08 + 0.1));
      dx = M.cos(an) * s; dy = M.sin(an); X += dx * r; Y += dy * r; PL[i * 2] = X - dy * w * s; PL[i * 2 + 1] = Y + dx * w * s; PL[(PN * 2 - 1 - i) * 2] = X + dy * w * s; PL[(PN * 2 - 1 - i) * 2 + 1] = Y - dx * w * s; if (PL[i * 2 + 1] < 0.6) PL[i * 2 + 1] = 0.6; if (PL[(PN * 2 - 1 - i) * 2 + 1] < 0.6) PL[(PN * 2 - 1 - i) * 2 + 1] = 0.6;
    }
    C.next(); C.poly(PL, NI[1], 0, 0, 0); for (i = 0; i + 1 < PN; i++) { px = (PN * 2 - 1 - i) * 2; C.line(PL[px], PL[px + 1], PL[px - 2], PL[px - 1], BO[3], 1); if (i > 1 && i < PN - 1) C.line((PL[i * 2] + PL[px]) / 2, (PL[i * 2 + 1] + PL[px + 1]) / 2, PL[px - 2], PL[px - 1], BO[2], 1); }
    C.next(); C.poly(CROWN, NI[1], x, y, a, s); C.line(x - 5.4 * s * c - 7.8 * n, y - 5.4 * s * n + 7.8 * c, x + 5.6 * s * c - 8.2 * n, y + 5.6 * s * n + 8.2 * c, BO[2], 1);
    C.next(); C.poly(BRIM, NI[1], x, y, a, s);
    for (i = 0; i < 3; i++) { lx = RX[i]; ly = RY[i]; px = RX[i + 1]; py = RY[i + 1]; C.line(x + lx * s * c - ly * n, y + lx * s * n + ly * c, x + px * s * c - py * n, y + px * s * n + py * c, BO[3], 1); }
  }

  // ---------------------------------------------------------------- the face: a smile that was painted on once and does not mean anything
  function smile(D, bare) {
    var t = V.t, c = V.c, e = V.e, n = V.n, y, w, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t));
    HV.row(c - n - t, e, n, NI[0], t); HV.row(c - n - t, e - t, t, NI[0], t); if (!V.side) { HV.row(c + t, e, k, NI[0], t); HV.row(c + t + k - t, e - t, t, NI[0], t); }      // the eyes go up at the ends, too
    y = M.round(V.h * 0.72); w = M.round((V.side ? 2.6 : 3) * D); HV.row(c - w, y, V.side ? w : 2 * w, NI[0], t); HV.row(c - w - t, y - t, t, NI[0], t); HV.row(c - w - t, y - 2 * t, t, NI[0], t); if (!V.side) { HV.row(c + w, y - t, t, NI[0], t); HV.row(c + w, y - 2 * t, t, NI[0], t); }
  }
  var COWL = [-4.6, -4.4, -5.2, -1, -5, 2.6, -3.2, 5.6, 0, 6.6, 3, 5.8, 4.4, 3, 4.6, -1, 3.6, -5, 0, -6];

  function puff(K, far) { var h = far ? K.hipF : K.hipN, k = far ? K.knF : K.kn; C.next(); C.cap(h[0], h[1] + 0.6, 4.2, h[0] + (k[0] - h[0]) * 0.56, h[1] + (k[1] - h[1]) * 0.56, 3.8, far ? PUFFF : PUFF); }
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, w = 0.84 + 0.16 * M.abs(K.cos), s = K.cos >= 0 ? 1 : -1;
    C.next(); C.cap(m[0], m[1], 3.2 * w, h[0], h[1] + 0.6, 3.6 * w, COAT); C.cap(n[0] - U[0] * 5.6 + F[0] * 0.8, n[1] - U[1] * 5.6 + F[1] * 0.8, 5.2 * w, m[0], m[1], 3.2 * w, COAT);       // chest out
    C.next(); C.cap(n[0] - U[0] * 2.4 - F[0] * 4 * s, n[1] - U[1] * 2.4 - F[1] * 4 * s, 1.5, m[0] + F[0] * 1.4, m[1] + F[1] * 1.4, 1.7, SASH); C.cap(m[0] + F[0] * 1.4, m[1] + F[1] * 1.4, 1.7, h[0] + F[0] * 2.6 * s, h[1] + 3, 1.6, SASH);
  }
  function arm(K, B, far, what) {
    var h = far ? K.handF : K.hand, e = far ? K.elF : K.el, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1, open = K.fg > 0.5 && far; C.arm(K, B, far, what); if (what === 1) return; dx /= L; dy /= L;
    C.next(); C.cap(h[0] - dx * 3.4, h[1] - dy * 3.4, 1.9, h[0] - dx * 2, h[1] - dy * 2, 2.2, CUFF); C.next(); C.hand(h[0], h[1], M.atan2(dy, dx) / RAD, far ? B.mat.gloveF : B.mat.glove, open, open ? 0 : 1);
  }
  function hilt(C, K) {                                                // a cup, and a bow over the fingers
    var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1];
    C.line(x - c * 4, y - s * 4, x + c, y + s, NI[1], 2); C.next(); C.line(x + c * 1.8 + s * 3, y + s * 1.8 - c * 3, x + c * 1.8 - s * 3, y + s * 1.8 + c * 3, ST[5], 2); C.line(x + c * 1.8 + s * 3, y + s * 1.8 - c * 3, x - c * 4, y - s * 4 - 1, ST[4], 1);
  }
  var coatM = mat([NI[0], NI[1], NI[2]], 0, 3), coatFM = mat([NI[0], NI[0], NI[1]], 0, 3), glove = mat([BO[1], BO[3], BO[4]], 0, 3), gloveF = mat([BO[0], BO[2], BO[3]], 0, 3), boot = mat([NI[0], NI[1], SN[3]], 0, 3), bootF = mat([NI[0], NI[0], NI[1]], 0, 3);

  // how he stands: turned sideways as a fencer, the rapier low and long before him, the other arm flung back and up, open hand. Nothing moves; he is waiting for them
  var S0 = { h: [-0.6, 16], n: [-2.2, 27.8], b: 1.6, f: [7.4, 0], g: [-5, 0], a: [11.6, 21.4], s: -24, o: [-15.4, 27.4], oe: -1, fg: 1, y: 8, t: -14, r: 7 };
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function s0(q) { return mix(S0, q); }
  var over = {
    idle: [S0, s0({ n: [-2.2, 28], a: [11.6, 21.8], s: -22 }), s0({ n: [-2.1, 27.8], o: [-15.2, 27.9] }), s0({ n: [-2, 27.6], a: [11.6, 21.2], s: -25, r: 6 })],
    // S: leaned back, the rapier drawn to the shoulder and laid level at your face, the free hand on the hip: he shows them where it will go in
    tell_S: [
      s0({ a: [8, 28], s: 20, o: [-10, 26] }), { h: [-1.6, 15.4], n: [-2, 27.4], b: 1, f: [7, 0], g: [-7, 0], a: [-3, 30], s: 8, e: 1, o: [-6, 18], oe: -1, r: 2 },
      { h: [-3, 14.6], n: [-5, 26.4], b: 1.8, f: [10, 0], g: [-8, 0], a: [-9, 27.6], s: 3, e: 1, o: [-7.4, 17], oe: -1, r: 6, gl: 0.3 }, { h: [-2.8, 15], n: [-4.6, 26.8], b: 1.8, f: [10, 0], g: [-8, 0], a: [-8.4, 28], s: 2, e: 1, o: [-7.4, 17], oe: -1, r: 6, gl: 1 }, { h: [-2.9, 14.8], n: [-4.8, 26.6], b: 1.8, f: [10, 0], g: [-8, 0], a: [-8.7, 27.8], s: 2.5, e: 1, o: [-7.4, 17], oe: -1, r: 6, gl: 0.35 }],
    // G: the cape is drawn across him with the free arm, the rapier upright behind it. Only the hat and the eyes
    tell_G: [
      s0({ a: [6, 24], s: 60, o: [2, 28], of: 1, fg: 0 }), { h: [-1, 13], n: [0, 23.8], f: [8, 0], g: [-9, 0], a: [2, 19], s: 84, o: [12, 25], of: 1, r: -6 },
      { h: [-1, 11.6], n: [0.6, 22], b: -0.6, f: [10, 0], g: [-10, 0], a: [3, 17], s: 92, o: [13, 24.6], of: 1, oe: 1, r: -8, gl: 0.3 }, { h: [-1, 12], n: [0.4, 22.4], b: -0.6, f: [10, 0], g: [-10, 0], a: [3, 17.6], s: 91, o: [13, 25.2], of: 1, oe: 1, r: -7, gl: 1 }, { h: [-1, 11.8], n: [0.5, 22.2], b: -0.6, f: [10, 0], g: [-10, 0], a: [3, 17.4], s: 91, o: [13, 24.8], of: 1, oe: 1, r: -7, gl: 0.35 }],
    // F: he looks away, to the seats, the back of the hand at his brow, all grief; the rapier hangs behind his leg
    tell_F: [
      s0({ y: 30, a: [4, 20], s: -60, o: [2, 32], of: 1 }), { h: [-1.4, 15], n: [-3.4, 26.4], b: 1.4, f: [6, 0], g: [-7, 0], a: [-6, 17], s: -122, o: [2.4, 38], of: 1, fg: 1, y: 60, t: 40, r: 14 },
      { h: [-2.4, 14.4], n: [-5.6, 25.4], b: 2, f: [7, 0], g: [-8, 0], a: [-9, 16], s: -132, o: [0.6, 38.6], of: 1, fg: 1, y: 74, t: 60, r: 20, gl: 0.3 }, { h: [-2.2, 14.8], n: [-5.2, 25.8], b: 2, f: [7, 0], g: [-8, 0], a: [-8.6, 16.4], s: -130, o: [1, 39], of: 1, fg: 1, y: 72, t: 58, r: 19, gl: 1 }, { h: [-2.3, 14.6], n: [-5.4, 25.6], b: 2, f: [7, 0], g: [-8, 0], a: [-8.8, 16.2], s: -131, o: [0.8, 38.8], of: 1, fg: 1, y: 73, t: 59, r: 20, gl: 0.35 }],
    // he claps for himself: the rapier under the arm, two dry claps, an ear to the seats
    taunt: [s0({ o: [-8, 26] }), s0({ a: [8, 24], s: -80, o: [8, 28], of: 1, y: 30, r: 2 }), s0({ a: [7.4, 25], s: -80, o: [10.4, 25.4], of: 1, y: 40, r: 4 }), s0({ a: [5, 24], s: -80, o: [13, 29], of: 1, y: 40, r: 4 }), s0({ a: [7.4, 25], s: -80, o: [10.4, 25.4], of: 1, y: 40, r: 4 }), s0({ a: [6, 20], s: -76, o: [6, 34], of: 1, fg: 1, y: 60, t: 30, r: -4 }), s0({ a: [6, 20], s: -76, o: [6, 34.4], of: 1, fg: 1, y: 62, t: 32, r: -6 }), s0({ a: [8, 21], s: -50, o: [-6, 27] })]
  };

  G.body('actor', {
    px: true, from: 'rival', poses: 'rival', scale: [1.42, 1.58], face: 38, shoulder: 6.6, hipw: 2.4, drop: 3, arm: [10.4, 10.8], leg: [13.6, 13.6], ankle: 2, blade: 36, head: [7.8, 1.2],
    armw: [2.7, 1.9, 1.3], legw: [2.8, 2, 1.4], bladeu: 1.1, cuff: false, guard: hilt,
    mat: { arm: coatM, armF: coatFM, glove: glove, gloveF: gloveF, leg: hose, legF: hoseF, boot: boot, bootF: bootF },
    solid: [4.8, 4.2, 3.6], over: over,
    cloth: [
      { id: 'cape', C: 13, N: 6, th: [96, 300], pin: 'neck', top: [2.6, 3.8], drop: 0.8, yoke: [4.8, 8.6, 2.2, 0.8], hem: [11.5, 11], len: function (th) { var b = 0.5 - 0.5 * M.cos(th * RAD); return 7 + 10 * b; }, mem: 0.045, air: 2.4, follow: 0.45, col: capeCol, sub: 2 },
      { id: 'tail', chain: true, N: 9, len: 23, w: 3, dir: [-1.2], wid: tailW, ph: 0, air: 3, mem: 0.03, at: function (K, o) { o[0] = K.hip[0] - 3.2 * K.sin; o[1] = K.hip[1] + 3; o[2] = -1; }, col: tailCol, solid: false }
    ],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, e = K.u[2] > 0.5, h, s = K.sin < -0.1 ? -1 : 1;
      if (K.cos >= 0) { C.next(); C.sheet(K.tail, 0); }
      C.next(); C.sheet(K.cape, -1, -4.5);
      if (!K.swN || K.sb) { arm(K, B, false, 0); if (!e) C.blade(K, B); }
      if (!K.off) arm(K, B, true, 0);
      C.leg(K, B, true); puff(K, true); C.leg(K, B, false); puff(K, false);
      torso(K);
      if (K.swN && !K.sb) arm(K, B, false, 1);
      if (K.off) arm(K, B, true, 1);
      C.next(); C.sheet(K.cape, 2, -4.5); C.next(); C.sheet(K.cape, 1);
      if (K.cos < 0) { C.next(); C.sheet(K.tail, 0); }
      if (near && K.clip === 'tell_S') { if (!e) C.blade(K, B); arm(K, B, false, 2); near = false; }
      HV.head(K, NI[0], BO[4], BO[3], BO[2], smile);
      if (K.u[0] < 0.5) hat(K.head[0], K.head[1], C.step(K.r - 6, 6), s, K.vx, K.t);
      if (K.off) arm(K, B, true, 2);
      if (K.u[1] > 0.5) { h = K.handF; hat(h[0], h[1] - 7 + 7 * M.max(0, M.min(1, (h[1] - K.neck[1]) / 10)), K.u[3] || 0, 1, K.vx, K.t); }
      if (near) { if (!e) C.blade(K, B); arm(K, B, false, 2); }
    }
  });

  // ================================================================ his own clips
  function clip(n, dur, o, l) { o.quiet = o.quiet === undefined ? true : o.quiet; G.clip(n, dur, o); G.POSE.rival[n] = l; G.POSE.player[n] = G.POSE.player.idle.slice(0, 1); }
  var HO = [1, 1, 0, 0];
  clip('ac_bow', [160, 200, 220, 300, 900, 900], { loopFrom: 4, fast: 0.12 }, [
    s0({ o: [3, 34], of: 1, fg: 0 }), { h: [-1, 16], n: [-2, 28], b: 1.4, f: [7, 0], g: [-4, 0], a: [8, 22], s: -60, o: [12, 41], of: 1, u: HO, r: 6 },
    { h: [-2, 15.6], n: [1, 27], b: 0.6, f: [10, 0], g: [-5, 0], a: [-6, 22], s: 214, o: [17, 30], of: 1, u: HO, r: -8 }, { h: [-5, 13.4], n: [6.4, 20], b: -0.6, f: [12, 0], g: [-6, 0], a: [-14, 21], s: 200, e: 1, o: [13, 12], of: 1, u: [1, 1, 0, -20], r: -34 },
    { h: [-6, 12.6], n: [6.6, 17.4], b: -1, f: [13, 0], g: [-6, 0], a: [-16.4, 21], s: 196, e: 1, o: [8, 7.6], of: 1, u: [1, 1, 0, -30], r: -46 }, { h: [-6, 12.8], n: [6.5, 17.8], b: -1, f: [13, 0], g: [-6, 0], a: [-16.4, 21.4], s: 195, e: 1, o: [8.4, 7.8], of: 1, u: [1, 1, 0, -30], r: -43 }]);
  clip('ac_up', [180, 160, 160, 200], { fast: 0.12 }, [
    { h: [-4, 14], n: [4, 22.4], b: 0, f: [11, 0], g: [-6, 0], a: [-10, 20], s: 210, o: [14, 16], of: 1, u: HO, r: -14 }, { h: [-1, 16], n: [-1, 28], b: 1, f: [8, 0], g: [-5, 0], a: [6, 20], s: -60, o: [8, 40], of: 1, u: HO, r: 4 }, s0({ o: [4, 36], of: 1, fg: 0 }), S0]);
  var PO = { h: [-0.6, 16.4], n: [-3, 28], b: 2.4, f: [8, 0], g: [-5, 0], a: [-10, 19], s: 214, e: 1, o: [10, 44], oe: -1, of: 1, u: [1, 1, 0, 14], y: 10, t: 4, r: 18 };
  clip('ac_pose', [120, 160, 1000, 1000], { loopFrom: 2, fast: 0.08 }, [s0({ o: [6, 32], of: 1, u: HO }), mix(PO, { o: [9, 43], r: 12 }), PO, mix(PO, { n: [-3, 28.2], o: [10, 44.4], r: 17 })]);
  clip('ac_sink', [700, 500, 500, 400, 300], { fast: 0.3 }, [PO, mix(PO, { o: [17, 35], b: 1.6, r: 10 }), mix(PO, { h: [-0.6, 16], n: [-1.6, 27.4], b: 0.4, o: [16, 24], u: [1, 1, 0, 0], a: [-6, 16], s: 236, y: 8, r: -2 }), { h: [-0.6, 15.6], n: [0, 26.6], b: -0.6, f: [7, 0], g: [-4, 0], a: [-3, 14.8], s: 250, e: 1, o: [12, 15.6], of: 1, u: [1, 1, 0, -30], y: 6, r: -14 }, { h: [-0.6, 15.4], n: [0.6, 26], b: -1, f: [7, 0], g: [-4, 0], a: [-2.4, 14.6], s: 252, e: 1, o: [10.6, 13.6], of: 1, u: [1, 1, 0, -44], y: 4, r: -22 }]);
  var AP = { h: [0, 16.4], n: [-0.6, 28.2], b: 1.6, f: [5, 0], g: [-5, 0], a: [15, 33], s: 40, e: 1, o: [-15, 34], oe: 1, fg: 1, y: 52, t: 0, r: 14 };
  clip('ac_applause', [160, 160, 200, 1100, 1100], { loopFrom: 3, fast: 0.14 }, [s0({ y: 24 }), mix(AP, { a: [12, 24], s: 10, o: [-12, 26], r: 4 }), mix(AP, { r: 18 }), AP, mix(AP, { a: [15, 33.6], o: [-15, 34.6], r: 16 })]);
  clip('ac_salute', [160, 420, 120, 200], { fast: 0.12 }, [s0({ a: [7, 24], s: 70 }), s0({ h: [-0.6, 16.4], a: [5.6, 28.6], s: 90, o: [-6, 18], fg: 0, r: 2, gl: 0.6 }), s0({ a: [14, 20], s: -20, o: [-10, 28] }), S0]);
  clip('ac_lunge', [170, 60, 90, 220, 260], { contact: 2, quiet: false, fast: 0.08, go: [180, 0], snap: [0.5, 0, 0.5, 0.3, 0] }, [
    { h: [-5, 13], n: [-6.4, 24.4], b: 1, f: [3, 0], g: [-10, 0], a: [-7, 25], s: 2, e: 1, o: [-14, 33], oe: 1, fg: 1, r: 4 }, { h: [0, 12], n: [0.6, 23], b: 0.4, f: [12, 4], g: [-14, 0], a: [6, 26], s: 0, o: [-13, 32], oe: 1, fg: 1, r: 0 },
    { h: [4, 8.4], n: [8.6, 19], b: 0.4, f: [18.6, 0], g: [-17, 0.4], a: [22.6, 22.4], s: 1, o: [-10, 19], oe: -1, fg: 1, r: -2 }, { h: [4, 8.2], n: [8.8, 18.8], b: 0.4, f: [18.6, 0], g: [-17, 0.4], a: [22.6, 22.2], s: 1, o: [-10.4, 18.4], oe: -1, fg: 1, r: -3 }, { h: [0, 13], n: [1.6, 24], f: [12, 0], g: [-9, 0], a: [14, 21], s: -12, o: [-12, 28], oe: 1, fg: 1, r: 2 }]);
  clip('ac_flourish', [130, 100, 100, 100, 100, 270], { fast: 0.1 }, [s0({ a: [11, 26], s: 60 }), s0({ a: [12, 27], s: 160 }), s0({ a: [11, 24], s: 262 }), s0({ a: [12, 27], s: 400 }), s0({ a: [11, 24], s: 590 }), s0({ a: [15, 27], s: 720, r: 4, gl: 0.6 })]);
  clip('ac_dead', [260, 260, 200, 260, 700], { fast: 0.14, go: [-30, -40] }, [
    { h: [-0.6, 15.6], n: [-4, 26.6], b: 2.4, f: [6, 0], g: [-6, 0], a: [8, 34], s: 70, e: 1, o: [3, 23], of: 1, fg: 1, r: 26 }, { h: [-2, 12], n: [-6, 22.6], b: 2, f: [6, 0], g: [-7, 0], a: [6, 30], s: 40, o: [2, 20], of: 1, r: 34, y: 60, t: -20 },
    { h: [-3, 5], n: [-9, 13], b: 2, f: [8, 0], g: [3, 0], a: [-2, 22], s: 30, o: [-4, 14], of: 1, r: 54, y: 20 }, { h: [-2, 3], n: [-13, 3.4], b: 0.6, f: [9, 0], g: [5, 5], a: [-12, 20], s: 88, o: [-9, 6], of: 1, r: 84 }, { h: [-2, 2.8], n: [-13, 3], b: 0.4, f: [9.6, 0.4], g: [6, 0.4], a: [-20, 1.6], s: 178, e: 1, o: [-9, 5.6], of: 1, r: 86 }]);
  var HA = { h: [-0.4, 15.6], n: [0.4, 26.6], b: -0.8, f: [4, 0], g: [-3.4, 0], a: [6, 19], s: -88, l: 0, o: [9.4, 20.6], of: 1, u: [1, 1, 1, 12], r: -22 };
  clip('ac_hat', [900, 700, 900, 700], { loop: true, fast: 0.3 }, [HA, mix(HA, { o: [9.6, 21.2], u: [1, 1, 1, 20], r: -20 }), mix(HA, { o: [9.2, 20.4], u: [1, 1, 1, 4] }), mix(HA, { r: -25 })]);
  function st(f, g, h, q) { return s0(mix({ h: [0, h], n: [-1.6, h + 11.9], f: f, g: g, a: [10.6, 20], s: -40, o: [-15, 27] }, q || {})); }
  clip('ac_strut', [140, 140, 140, 140, 140, 140], { loop: true, fast: 0.14 }, [st([9.4, 1], [-9, 1], 15.2), st([3, 0], [-6, 5], 16), st([-3, 0], [4, 6], 16.4), st([-9, 1], [9.4, 1], 15.2, { o: [-15, 29] }), st([-6, 5], [3, 0], 16, { o: [-15.2, 29.6] }), st([4, 6], [-3, 0], 16.4, { o: [-15, 28.6] })]);
  clip('ac_point', [140, 160, 1000, 1000], { loopFrom: 2, fast: 0.08 }, [s0({ o: [2, 26], of: 1 }), s0({ a: [-6, 18], s: 214, o: [18, 29], of: 1, r: -2 }), s0({ a: [-7, 18], s: 212, o: [19, 28.6], of: 1, r: -4 }), s0({ a: [-7, 18.2], s: 212, o: [19, 28.9], of: 1, r: -3 })]);
})(globalThis.RIVAL = globalThis.RIVAL || {});
