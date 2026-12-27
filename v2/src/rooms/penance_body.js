// SHOW ME MY RIVAL 2.0 - his body in the Penance ('penance'): under the beam he goes bent nearly double, face to the steps, long arms hooked over it. With each stone that is gone he rises; without any he is the tallest and thinnest of all his bodies.
// He has no weapon but what he carries. A slip of sackcloth, a rope, bare black legs. The beam, the chains and the stones are not drawn here but over the body, by penance_place.js (yoke).
//
// HOW THE WEIGHT WORKS (live, read before every picture): S.o.yokeUpR / yokeUpP 0..1 bend him / you, S.o.tallR / tallP 0..1 stretch, S.o.barR, barP and yokeHide say whether there is a beam to hold.
//   QUIET clips (idle walk stand kneel bow rise victory taunt taunt2 turnaway tell_S tell_G tell_F, and his pe_ clips named below): bent in full. In idle, walk, stand, kneel, rise and pe_walk his hands go over the beam by themselves, and you hold it with one hand and drag your sword.
//   the other clips of the kit: bent to a third.   Clips of your own (any other name): untouched, unless the clip is entered in R.Fort.penance.BEND.name = 0..1 (how much) and R.Fort.penance.HOOK.name = 1 (his hands on the beam)
// All clips of 'rival' work (a thrust or a strike is an open hand: there is no blade). His own, all quiet, feet at 0 0:
//   pe_walk   the drag: a step, the other foot is pulled after it (loop, 1.3 s; 24 units a second)      pe_stand  upright, the arms hang down past his knees (loop)      pe_look   he looks at his empty hands
//   pe_down   on both knees and one hand, the beam presses him on the step (loop)      pe_up  he looks up along the stair, chin high (loop)      pe_two  up the stair, two steps at a time, light (loop, 150 units a second)
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, BO = P7.bone, CL = P7.cloth, V7 = G.POSE.rival, U7 = G.POSE.player, F = R.Fort;
  if (!G.visage) return; F.penance = F.penance || {};      // this file is read before penance_place.js
  var BEND = F.penance.BEND = { idle: 1, walk: 1, stand: 1, kneel: 0.55, bow: 0.8, rise: 1, victory: 1, taunt: 1, taunt2: 1, turnaway: 1, tell_S: 0.8, tell_G: 0.8, tell_F: 0.8, pe_walk: 1, pe_look: 0.6 };
  ['strike', 'guard', 'feint', 'clash', 'hit', 'stagger', 'dash', 'leap', 'air', 'fall', 'spin', 'parry', 'slash2', 'thrust', 'land', 'skid', 'low', 'lock', 'sway', 'swept', 'twisted', 'sinking', 'iai', 'kick', 'catch', 'pommel'].forEach(function (k) { BEND[k] = 0.33; });
  var FULL = { pn_tallp: 1, pn_straight: 1, pn_wait: 1, pn_free: 1, pn_hark: 1, walk: 1 };      // in these you are as tall as tallP says
  var HOOK = F.penance.HOOK = { idle: 1, walk: 1, stand: 1, kneel: 1, rise: 1, pe_walk: 1 };

  function weight(s, a, w) {                                          // how bent, how much of the hands is on the beam; eased, so that no clip pops
    var S = F.penance.live(), o, k, b, dt, q = s.pen || (s.pen = { b: 0, h: 0, t: -1, tall: 0 }); if (!S || a !== S.P && a !== S.V) return null; o = S.o; k = BEND[a.clip] || 0; b = (w === 'p' ? o.yokeUpP : o.yokeUpR) * k;
    if (!(w === 'p' ? o.barP : o.barR)) b = 0; dt = s.time - q.t; if (dt < 0 || dt > 0.3 || s.first) dt = 1; q.t = s.time; q.b += (b - q.b) * M.min(1, dt * 11);
    k = HOOK[a.clip] && (w === 'p' ? o.barP : o.barR) && (o.yokeHide || '').indexOf(w) < 0 ? 1 : 0; q.h += (k - q.h) * M.min(1, dt * 12); q.tall += ((w === 'p' ? o.tallP : o.tallR) * (HOOK[a.clip] || a.clip.slice(0, 3) === 'pe_' || FULL[a.clip] ? 1 : 0.4) - q.tall) * M.min(1, dt * 5); k = w === 'p' && k ? (1 - o.yokeUpP) : 0; q.up = (q.up || 0) + (k - (q.up || 0)) * M.min(1, dt * 7); return q;
  }
  function mix(P, i, v, k) { P[i] += (v - P[i]) * k; }
  // he, bent under it
  function live(P, s, a) {
    var q = weight(s, a, 'r'), b, k, r = M.sin(s.time * 1.7), sl, e; if (!q) return; b = q.b; k = q.tall; sl = a.flip ? 1 : -1;
    if (b > 0.01) { mix(P, 0, P[0] - 7, b); P[1] -= b * 4.5; mix(P, 2, P[0] + 14.5, b * 0.92); mix(P, 3, P[1] + 9.4 + r * 0.8, b * 0.92); P[4] -= b * 3.2; mix(P, 20, -14 + r * 3, b); P[5] += b * 2; P[21] += b * 0.4; P[22] -= b * 4.5; }
    if (k > 0.01) { P[1] += k * 3; P[3] += k * 8; P[4] *= 1 - k; mix(P, 2, P[0] + 0.6, k); mix(P, 20, 4, k); }
    if (q.h > 0.01) { e = 21; mix(P, 11, P[2] + e, q.h); mix(P, 12, P[3] + 0.8 + sl * F.penance.level(e), q.h); P[13] = q.h > 0.5 ? -1 : P[13]; mix(P, 16, P[2] - e, q.h); mix(P, 17, P[3] + 0.8 - sl * F.penance.level(e), q.h); P[18] = q.h > 0.5 ? -1 : P[18]; if (q.h > 0.5) { P[27] = 0; P[31] = 0; P[19] = 0; } }
  }
  // you, under yours: one hand on the beam, the sword drawn after you
  var ASH = G.BODY.ash7, OLD = ASH && ASH.live; if (ASH && !ASH.pen) {
    ASH.pen = true; ASH.live = function (P, s, a) {
      if (OLD) OLD.call(this, P, s, a); if (!F.penance.live()) return; var q = weight(s, a, 'p'), b, k, sl; if (!q) return; b = q.b; k = q.tall; sl = a.flip ? 1 : -1;
      if (q.up > 0.01) { P[1] += q.up * 2.6; P[3] += q.up * 5.4; mix(P, 2, P[0] + 1.5, q.up * 0.7); }      // each stone less, and you stand higher
      if (b > 0.01) { P[0] -= b * 2.6; P[1] -= b * 3; mix(P, 2, P[0] + 7.6, b * 0.9); mix(P, 3, P[1] + 7 + M.sin(s.time * 1.9 + 1) * 0.5, b * 0.9); P[4] -= b * 1.4; mix(P, 20, -24, b); }
      if (k > 0.01) { P[1] += k * 3.4; P[3] += k * 11; P[4] *= 1 - k; mix(P, 2, P[0] + 0.8, k); mix(P, 20, 6, k); }
      if (q.h > 0.01 && a.clip !== 'kneel' && a.clip !== 'rise') { b = M.min(1, q.b * 1.6) * q.h; P[32] *= 1 - q.h; mix(P, 16, P[2] + 9, q.h); mix(P, 17, P[3] + 0.4 + sl * F.penance.level(9), q.h); P[19] = 1; P[18] = 1; mix(P, 11, P[0] - 7.5, b); mix(P, 12, 11.5, b); mix(P, 14, P[14] < -90 ? -155 : 205, b); P[24] = 0; }
    };
  }

  // ------------------------------------------------------------------ what he wears
  var skin = mat([NI[0], NI[0], NI[1]], 0, 3), wrapM = mat([NI[0], BO[1], BO[3]], 0, 3), wrapF = mat([NI[0], NI[0], BO[2]], 0, 3), foot = mat([NI[0], BO[1], BO[2]], 0, 3), SCARF = mat([CL[2], CL[3], CL[4]], 0, 3), sack = mat([NI[0], NI[0], NI[1]], 0, 3);
  // sackcloth: coarse threads that catch the light, a hem that has come undone in five long tongues, two holes
  function sackCol(U, V, T, inner) {
    var k = U * 9, n = M.floor(k), f = k - n, e = [0.26, 0.05, 0.34, 0.12, 0.02, 0.3, 0.09, 0.38, 0.04][n % 9]; if (V > 1 - e * (1.2 - M.abs(f - 0.5) * 1.6)) return 0; if (V > 0.55 && V < 0.68 && f > 0.3 && f < 0.7 && (n === 2 || n === 6)) return 0;
    if (inner) return NI[0]; if (V > 0.12 && (n & 1) === 0 && f > 0.35 && f < 0.72 && M.sin(V * 34 + n * 2) > -0.2) return BO[2]; if (V > 0.8 && M.sin(U * 60) > 0.5) return BO[1]; return NI[0];
  }
  function tailCol(U, V, T, inner) { return V > 0.88 && M.abs(U - 0.5) < (V - 0.88) * 4 ? 0 : U > 0.6 ? CL[2] : CL[4]; }
  function torso(K) { var h = K.hip, m = K.mid, n = K.neck, U = K.U; C.next(); C.cap(m[0], m[1], 3, h[0], h[1], 3.4, sack); C.cap(n[0] - U[0] * 4, n[1] - U[1] * 4, 4.6, m[0], m[1], 3.2, sack); }
  function rope(K) { var h = K.hip, U = K.U, F = K.F; C.next(); C.line(h[0] - F[0] * 4.4 + U[0] * 3, h[1] - F[1] * 4.4 + U[1] * 3, h[0] + F[0] * 4.4 + U[0] * 3, h[1] + F[1] * 4.4 + U[1] * 3, BO[3], 2); C.line(h[0] + F[0] * 3.6 + U[0] * 3, h[1] + U[1] * 3, h[0] + F[0] * 3.4 + M.sin(K.t * 2.1) * 0.8 - K.vx * 0.01, h[1] - 6, BO[3], 1); }
  function wrap(K) { var n = K.neck, U = K.U, F = K.F, k = K.sin; C.next(); C.cap(n[0] - F[0] * 2.4 + U[0] * 1.8, n[1] - F[1] * 2.4 + U[1] * 1.8, 1.9, n[0] + F[0] * (1.2 + 1.6 * k) + U[0] * 1.4, n[1] + F[1] * (1.2 + 1.6 * k) + U[1] * 1.4, 2.2, SCARF); }
  function plain(D) { var v = G.visage, V = v.V, t = V.t, c = V.c, e = V.e, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t)); v.row(c - n - t, e, n, NI[0], t); v.row(c - n - t, e + t, t, NI[0], t); if (!V.side) v.row(c + t, e, k, NI[0], t); v.row(c - (V.side ? 0 : t), e + t, t, BO[2], M.round(2.6 * D)); }

  G.body('penance', {
    px: true, from: 'rival', poses: 'rival', scale: [1.42, 1.66], face: 38, shoulder: 6.4, hipw: 2.2, drop: 3.2, arm: [12, 12.6], leg: [14.6, 14.6], ankle: 2, blade: 9, head: [8, 1.3], manner: { level: 0 }, smear: false,
    armw: [2.5, 2, 1.6], legw: [3, 2.2, 1.7], cuff: false, live: live,
    mat: { arm: skin, armF: skin, glove: wrapM, gloveF: wrapF, leg: skin, legF: skin, boot: foot, bootF: foot }, solid: [4.8, 4.2, 3.4],
    over: { idle: [
      { h: [-1, 16], n: [-0.6, 27.6], b: 0, f: [5.2, 0], g: [-6, 0], a: [6, 8], l: 0, s: -90, o: [-2, 8], r: 0 }, { h: [-1, 16.1], n: [-0.6, 28], b: 0.2, f: [5.2, 0], g: [-6, 0], a: [6, 8.2], l: 0, s: -90, o: [-2, 8.2], r: 2 },
      { h: [-1, 16], n: [-0.6, 27.7], b: 0.1, f: [5.2, 0], g: [-6, 0], a: [6, 8], l: 0, s: -90, o: [-2, 8], r: 1 }, { h: [-1, 15.9], n: [-0.6, 27.4], b: 0, f: [5.2, 0], g: [-6, 0], a: [6, 7.8], l: 0, s: -90, o: [-2, 7.8], r: 0 }],
      kneel: [      // both knees on the step
        { h: [-3, 7.6], n: [1.4, 18.4], b: -0.6, f: [-9, 0], g: [-13, 0], k: [1, 1], a: [8, 4], l: 0, s: -90, o: [6, 3], of: 1, r: -22 }, { h: [-3, 7.4], n: [1.8, 17.8], b: -0.8, f: [-9, 0], g: [-13, 0], k: [1, 1], a: [8, 3.6], l: 0, s: -90, o: [6, 2.6], of: 1, r: -27 }] },
    cloth: [
      { id: 'sack', C: 15, N: 9, th: [14, 346], pin: 'neck', top: [2.4, 3], drop: 0.8, yoke: [4.4, 6.6, 3, 0.8], hem: [7, 7.4], len: function (th) { return 25 + 5 * (0.5 - 0.5 * M.cos(th * RAD)); }, mem: 0.045, air: 1.4, weight: 420, col: sackCol, sub: 2 },
      { id: 'tail', chain: true, N: 11, len: 30, w: 3, dir: [-1], wid: function (v) { return 2.6 + 1.6 * v; }, ph: 0, air: 3, mem: 0.02, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 2.6; o[1] = K.neck[1] - K.F[1] * 2.6 + 1; o[2] = 2; }, col: tailCol, solid: false }],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb;
      C.next(); C.sheet(K.sack, -1); if (!near) C.arm(K, B, false, 0); if (!K.off) C.arm(K, B, true, 0);
      C.leg(K, B, true); C.leg(K, B, false); torso(K); C.next(); C.sheet(K.sack, 1); rope(K);
      if (near) C.arm(K, B, false, 1); if (K.off) C.arm(K, B, true, 1); C.next(); C.sheet(K.tail, 0); wrap(K);
      G.visage.head(K, NI[0], BO[4], BO[3], BO[2], plain); if (K.off) C.arm(K, B, true, 2); if (near) C.arm(K, B, false, 2);
    }
  });

  // ------------------------------------------------------------------ his own clips
  function clip(n, dur, o, his) { o.quiet = true; G.clip(n, dur, o); V7[n] = his; if (!U7[n]) U7[n] = U7.idle || U7.stand.slice(0, 1); }
  clip('pe_walk', [330, 320, 330, 320], { loop: true, fast: 0.16 }, [
    { h: [1, 15], n: [2, 26.4], f: [9, 0], g: [-7, 0], a: [6, 8], l: 0, s: -90, o: [-2, 8], r: -4 }, { h: [2.6, 14.6], n: [4, 25.6], f: [5, 0], g: [-10, 0], a: [6, 8], l: 0, s: -90, o: [-2, 8], r: -10 },
    { h: [3, 15.6], n: [3.4, 27], f: [0, 0], g: [-6, 0.4], a: [6, 8], l: 0, s: -90, o: [-2, 8], r: -4 }, { h: [0.6, 15.8], n: [1, 27.2], f: [3, 2.6], g: [-4, 0], a: [6, 8], l: 0, s: -90, o: [-2, 8], r: 0 }]);
  clip('pe_stand', [1100, 1100], { loop: true, fast: 0.2 }, [{ h: [-0.4, 16.8], n: [-0.8, 29], b: 0.3, f: [3.4, 0], g: [-3.6, 0], a: [4.4, 8.6], l: 0, s: -90, o: [-1, 8.6], r: 6 }, { h: [-0.4, 16.9], n: [-0.9, 29.5], b: 0.5, f: [3.4, 0], g: [-3.6, 0], a: [4.6, 9], l: 0, s: -90, o: [-1, 9], r: 9 }]);
  clip('pe_look', [900, 900], { loop: true, fast: 0.2 }, [{ h: [-0.6, 16], n: [0.8, 27.4], b: -0.6, f: [4, 0], g: [-4, 0], a: [9, 21], l: 0, s: -90, o: [10.4, 19], of: 1, fg: 1, r: -26 }, { h: [-0.6, 16], n: [0.8, 27.2], b: -0.7, f: [4, 0], g: [-4, 0], a: [9.4, 20.2], l: 0, s: -90, o: [10.8, 20], of: 1, fg: 1, r: -30 }]);
  clip('pe_down', [800, 800], { loop: true, fast: 0.12 }, [{ h: [-6, 7.4], n: [5.6, 12.6], b: -1.6, f: [-11, 0], g: [-15, 0], a: [12, 1], l: 0, s: -90, o: [3, 1], r: -46 }, { h: [-6, 7], n: [5.8, 11.8], b: -1.9, f: [-11, 0], g: [-15, 0], a: [12, 1], l: 0, s: -90, o: [3, 1], r: -52 }]);
  clip('pe_up', [900, 900], { loop: true, fast: 0.2 }, [{ h: [-0.4, 16.8], n: [-2, 28.8], b: 1, f: [3.6, 0], g: [-4, 0], a: [3.6, 9], l: 0, s: -90, o: [-2.6, 9], r: 34 }, { h: [-0.4, 16.9], n: [-2.2, 29.2], b: 1.2, f: [3.6, 0], g: [-4, 0], a: [3.6, 9.4], l: 0, s: -90, o: [-2.6, 9.4], r: 38 }]);
  clip('pe_two', [90, 90, 90, 90], { loop: true, fast: 0.08 }, [
    { h: [2, 17], n: [5.4, 28.4], b: 0.2, f: [13, 4], g: [-11, 1], a: [-6, 14], l: 0, s: -90, o: [10, 18], r: 8 }, { h: [2, 18.6], n: [5, 30], b: 0.2, f: [6, 0], g: [-4, 8], a: [0, 11], l: 0, s: -90, o: [4, 13], r: 8 },
    { h: [2, 17], n: [5.4, 28.4], b: 0.2, f: [-11, 1], g: [13, 4], a: [9, 17], l: 0, s: -90, o: [-6, 14], r: 8 }, { h: [2, 18.6], n: [5, 30], b: 0.2, f: [-4, 8], g: [6, 0], a: [4, 13], l: 0, s: -90, o: [0, 11], r: 8 }]);
})(globalThis.RIVAL = globalThis.RIVAL || {});
