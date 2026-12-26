// SHOW ME MY RIVAL 2.0 - the Rival of the Wake (body 'veil'): a tall mourning dress, a heavy pall that lies over his head as over a box, square at both corners, and falls over the shoulders, his white mask before it, and nobody inside. Between the mask and the
// collar you see through him. No feet: he stands on his hem. One long sleeve with the end of a strap wound round it, no hand; the other sleeve hangs flat. The red scarf lies on the collar.
// On the rig of v2/show/art/rig7.js (ART7.md, "Bodies"), with the key poses of 'rival', so every clip works on him. His own: 'veilwalk' (the hem runs over the floor, 24 units a second), 'veilbear' (stands under a weight, loop).
//   actor.fill   1 whole .. 0 flat: the dress lies on the floor as an empty heap with the mask on top. Tween it: R.Engine.tween(S.V, 'fill', 0, 0.5, 'in').  Over 1 (to 1.15) it is blown up
//   actor.lean   how far the collar hangs forward of the hem, in units (-30 .. 30). His own weight and the pull of the strap come on top by themselves
// You, too, stoop under the box while it hangs on your back; both are done in live() below and only while the Wake is on the stage.
(function (R) {
  'use strict';
  if (!R.Rig7 || !R.Rig7.visage) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, M = Math, PI = M.PI, RAD = PI / 180, NI = P7.night, BO = P7.bone, CL = P7.cloth, V7 = G.POSE.rival, VI = G.visage, mat = C.mat;

  // ---------------------------------------------------------------- cloth
  var HEM = new Float32Array(129); (function () { var p = [0, 0.02, 0.05, 0.16, 0.11, 0.03, 0.19, 0.12, 0.24, 0, 0.33, 0.2, 0.38, 0.05, 0.47, 0.02, 0.52, 0.17, 0.6, 0.04, 0.66, 0.13, 0.74, 0, 0.82, 0.19, 0.88, 0.05, 1, 0.02], i, k = 0, u; for (i = 0; i < 129; i++) { u = i / 128; while (k + 4 < p.length && p[k + 2] < u) k += 2; HEM[i] = p[k + 1] + (p[k + 3] - p[k + 1]) * (u - p[k]) / (p[k + 2] - p[k]); } })();
  var FOLD = C.folds([0, 0, 0.05, 1, 0.1, 0, 0.17, 1, 0.21, 0, 0.3, 1, 0.34, 0, 0.44, 1, 0.49, 0, 0.6, 1, 0.64, 0, 0.75, 1, 0.8, 0, 0.9, 1, 0.94, 0]);
  function dressCol(U, V, T, inner) { if (V > 1 - HEM[U * 128 & 127] * 0.8) return 0; if (inner) return NI[0]; return FOLD(U) && V > 0.14 ? NI[4] : NI[0]; }
  function veilCol(U, V, T, inner) { if (V > 1 - HEM[(U * 128 + 40) & 127] * 1.3) return 0; return inner ? NI[0] : V > 0.8 - HEM[(U * 128 + 40) & 127] && V < 0.88 - HEM[(U * 128 + 40) & 127] ? BO[3] : FOLD(U) && V > 0.3 ? NI[3] : NI[0]; }
  function sleeveCol(U, V) { return V > 0.84 && (U < 0.3 || U > 0.72 && V > 0.92) ? 0 : V > 0.42 && V < 0.5 || V > 0.6 && V < 0.67 ? BO[4] : U > 0.84 ? BO[1] : NI[0]; }
  function tailCol(U, V, T, inner) { return V > 0.86 && M.abs(U - 0.5) < (V - 0.86) * 2.6 ? 0 : inner ? CL[2] : V > 0.5 && V < 0.64 ? CL[3] : CL[4]; }
  function cuffAt(K, o) { o[0] = K.hand[0]; o[1] = K.hand[1]; o[2] = 5; }
  function cuffW(v) { return 5.6 + 3 * v * (1.6 - v); }
  function tailAt(K, o) { o[0] = K.neck[0] - K.F[0] * 4 + K.U[0]; o[1] = K.neck[1] - K.F[1] * 4 + K.U[1]; o[2] = -1; }

  // ---------------------------------------------------------------- the head: the pall, heavy from the crown down over his back; the mask hangs before it
  var HOOD = [-16.4, -22, -14.8, -12, -12.8, -3, -11, 5, -9.8, 12, -8.2, 13.6, -3.6, 14, 2, 14, 6.4, 13.4, 7.8, 11.8, 8.2, 5, 9, -2.6, 10.8, -9, 6.6, -7.2, 2.6, -11.6, -1.6, -10.4, -5.4, -16.4, -8.8, -15.2, -12.4, -21];
  // it lies over him as over a box: square at both corners, spread over the shoulders, a pale border round the opening and along the lower edge. A round and narrow one would be taken for hair
  function hoodSh(x, y) { var e = y + 13.6 - (x + 6) * 0.5 - 1.6 * M.sin(x * 0.86 + 1.3), a = x + 0.4, b = y > 3 ? (y - 3) * 0.84 : (y - 3) * 0.5, r = M.sqrt(a * a + b * b); return r > 6.5 && r < 7.6 && y > -7 || e > -0.2 && e < 1.5 && x < 1 ? BO[3] : y > 12.6 && M.abs(M.abs(a) - 6.6) > 0.8 || x < -8 && M.abs(x + 10.4 - (y + 3) * 0.16) < 0.5 ? NI[4] : NI[0]; }
  function face(D, bare) {
    var V = VI.V, row = VI.row, t = V.t, c = V.c, e = V.e, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t)); row(c - n - t, e - t, n, BO[3], t); row(c - n - t, e, n, NI[0], t); row(c - n - t, e + t, t, NI[0], t); if (!V.side) row(c + t, e, k, NI[0], t);
    if (!bare) { row(c - (V.side ? 0 : t), e + t, t, BO[2], M.round(1.6 * D)); row(c - M.round(1.6 * D), M.round(V.h * 0.78), M.round(2.4 * D), BO[1], t); }
  }
  function head(K) { var yaw = C.near(0, 29 + K.look), s = M.sin(yaw * RAD), f = s < 0 ? -1 : 1; C.next(); C.poly(HOOD, hoodSh, K.head[0] - f * 0.4, K.head[1], C.step(K.r, 12), f * (0.72 + 0.28 * M.abs(M.cos(yaw * RAD)))); VI.head(K, NI[0], BO[4], BO[3], BO[2], face); }
  var arm = mat([NI[0], NI[0], NI[3]], 0, 3), SCARF = mat([CL[2], CL[3], CL[4]], 0, 3);
  function sleeve(K) {                                                 // the long one: wide, a light edge along it, the strap three times round
    var s = K.sh, e = K.el, h = K.hand, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1, i, x, y, nx = -dy / L, ny = dx / L, w; if (ny < 0) { nx = -nx; ny = -ny; }
    C.next(); C.cap(s[0], s[1], 3.4, e[0], e[1], 3.2, arm); C.cap(e[0], e[1], 3.2, h[0], h[1], 3.8, arm); C.next(); C.sheet(K.cuff, 0);
    C.line(s[0] + nx * 2.6, s[1] + 2.6, e[0] + nx * 2.8, e[1] + ny * 2.8, BO[2], 1); C.line(e[0] + nx * 2.8, e[1] + ny * 2.8, h[0] + nx * 3.4, h[1] + ny * 3.4, BO[2], 1);
    for (i = 0; i < 3; i++) { w = 0.36 + i * 0.24; x = e[0] + dx * w; y = e[1] + dy * w; C.line(x + nx * 3.2 - dx / L, y + ny * 3.2 - dy / L, x - nx * 3.2 + dx / L, y - ny * 3.2 + dy / L, BO[4], 1); }
  }
  function flatSleeve(K) { var s = K.shF; C.next(); C.poly([-2.4, 1, 2.4, 1, 3, -13, 1, -16, -1, -13.6, -2.6, -17], NI[0], s[0], s[1], M.max(-40, M.min(40, -K.vx * 0.12))); }
  function wrap(K) { var n = K.neck, U = K.U, F = K.F, k = K.sin; C.next(); C.cap(n[0] - F[0] * 4 + U[0] * 0.6, n[1] - F[1] * 4 + U[1] * 0.6, 2.8, n[0] + F[0] * (2.6 + 2.4 * k) - U[0] * 0.6, n[1] + F[1] * (2.6 + 2.4 * k) - U[1] * 0.6, 2.6, SCARF); }

  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  var I0 = { h: [-1, 16], n: [0.6, 27.6], b: -0.4, f: [3, 0], g: [-3, 0], a: [7.4, 14], s: -86, o: [-4, 14], r: -6 };
  function sway(d) { return mix(I0, d); }
  G.clip('veilwalk', [180, 180, 180, 180], { loop: true, even: 1, fast: 0.18, quiet: true, go: [24, 0] }); V7.veilwalk = [sway({ n: [3.4, 27], r: -8, a: [6, 13] }), sway({ n: [4.2, 27.5], r: -5, a: [7, 14] }), sway({ n: [3.6, 27], r: -8, a: [8, 13.6] }), sway({ n: [4.4, 27.6], r: -5, a: [7, 13] })];
  G.POSE.player.veilwalk = G.POSE.player.walk;
  G.clip('veilbear', [500, 420, 520, 460], { loop: true, fast: 0.2, quiet: true }); V7.veilbear = [sway({ h: [-3, 14.6], n: [4.6, 24.4], b: -2, r: -12, a: [9, 12] }), sway({ h: [-3, 14], n: [5.4, 23], b: -2.6, r: -16, a: [9.6, 11] }), sway({ h: [-3, 14.8], n: [4.4, 24.8], b: -1.8, r: -11, a: [9, 12.4] }), sway({ h: [-3, 14.2], n: [5, 23.6], b: -2.4, r: -14, a: [9.4, 11.4] })];
  G.POSE.player.veilbear = [{ h: [-1.6, 8.6], n: [3.6, 15.6], b: -1.4, f: [5, 0], g: [-5, 0], a: [7, 9], s: -40, o: [4.6, 13], of: 1, r: -8 }];

  // ---------------------------------------------------------------- weight. Changed on the pose before it is solved: hip 0 1, neck 2 3, hand 11 12, other hand 16 17
  function pull(a) {                                                   // what the box does to the one who carries it: [on his back, how far he leans ahead for it]
    var W = R.WakeBox, S = W && W.stage && W.stage(), b = S && S.o.coffin, h, p, d; if (!b || !b.who || a !== (b.who === 'p' ? S.P : S.V)) return null;
    if (b.mode === 'back') return [1, 0]; if (b.mode !== 'swing' && !(b.mode === 'free' && b.tight > 0.4)) return null;
    d = (a.flip ? -1 : 1) * (a.x - b.x); h = M.abs(d) + 1; p = M.min(1, b.tight) * (b.mode === 'swing' ? 1.5 : 1); return [0, d / h * p];        // away from it
  }
  var CALM = { idle: 1, walk: 1, veilwalk: 1, stand: 1, tell_S: 1, tell_G: 1, tell_F: 1, stalk: 1, guard: 1 };
  // while you think: every few seconds he shifts the weight, looks up at the light, or loses his shape for a breath. One curve over 1.6 seconds; it dies out by itself when a blow begins
  function idle(s, a, t) {
    var W = R.WakeBox, S = W && W.stage && W.stage(), c = R.Scenes && R.Scenes.nfight, b, u, on = S && c && c.stage === S && a === S.V && c.picking && !c.cardLines && a.clip === 'idle';
    s.hold = (s.hold || 0) + ((on ? 1 : 0) - (s.hold || 0)) * 0.12; if (!on) { s.next = t + 2.6; if (s.hold < 0.02) s.act = 0; }
    else if (!s.act && t > s.next) {
      s.n = (s.n || 0) + 1; s.act = 1 + s.n % 3; s.t0 = t; b = S.o.coffin;
      if (s.act === 1 && b && b.who === 'r') { W.kick(0, b.mode === 'back' ? -46 : 0, b.mode === 'back' ? -1.6 : 0); R.Fort.H.sfx('string', 0.5, 0.22); } if (s.act === 2) W.clods(180 + (s.n & 2 ? 34 : -34), -120, 3, 10); if (s.act === 3) R.Fort.H.sfx('gust', 1.5, 0.12);
    }
    if (!s.act) return 0; u = (t - s.t0) / 1.6; if (u >= 1) { s.act = 0; s.next = t + 2.4 + M.random() * 2.4; return 0; } return M.sin(u * PI) * M.min(1, 1.5 * M.sin(u * PI)) * s.hold;
  }
  function live(P, s, a) {
    var f = a.fill === undefined ? 1 : a.fill, q = pull(a), l = a.lean || 0, t = s.time, g = M.min(1, f), w; s.ln = s.ln || 0; s.wt = s.wt || 0;
    w = idle(s, a, t); if (w) { if (s.act === 1) { l += 5 * w; P[1] -= 1.6 * w; P[3] -= 2.4 * w; P[12] += 3 * w; } else if (s.act === 2) { P[20] += 26 * w; l -= 2.4 * w; } else { f *= 1 - 0.2 * w; g = M.min(1, f); P[20] -= 12 * w; } }
    w = q ? q[1] * 9 : 0; s.ln += (w - s.ln) * 0.16; s.wt += ((q && q[0] && CALM[a.clip] ? 1 : 0) - s.wt) * 0.12; l += s.ln + s.wt * 5;
    if (a.clip === 'idle') { P[2] += M.sin(t * 1.5) * 1.1; P[11] += M.sin(t * 1.5 - 0.7) * 1.4; }
    P[2] += l; P[0] += l * 0.24; P[11] += l * 0.8; P[3] -= l * l * 0.012 + s.wt * 3.4; P[1] -= s.wt * 1.6; P[12] -= s.wt * 1.5;
    if (f !== 1) {
      w = f > 1 ? 1 + (f - 1) * 0.4 : g; P[1] = 2.6 + (P[1] - 2.6) * w; P[3] = 3.6 + (P[3] - 3.6) * w; P[12] = 2 + (P[12] - 2) * g; P[17] = 2 + (P[17] - 2) * g;      // the collar goes down ahead of the hem, and the head lies before it
      w = M.sin(g * 9) * (1 - g) * g * 14; P[0] = P[0] * g - 8 * (1 - g); P[2] = P[2] * g + 4 * (1 - g) + w; P[11] = P[11] * g + 2 * (1 - g); P[20] = P[20] * g - 82 * (1 - g);
    }
    DR.hem[0] = 11.5 * (0.55 + 0.45 * g) * (f > 1 ? 1 + (f - 1) * 2.4 : 1); DR.hem[1] = 14 * (0.75 + 0.25 * g); DR.yoke[0] = 4.6 * (0.3 + 0.7 * f); DR.yoke[1] = 8 * (0.5 + 0.5 * f);
  }
  var DR = { id: 'dress', C: 17, N: 10, th: [0, 360], pin: 'neck', top: [2.9, 3.6], drop: 1.2, yoke: [4.6, 8, 3.4, 1], hem: [11.5, 14], len: function (th) { return 47 + 5 * (0.5 - 0.5 * M.cos(th * RAD)); }, mem: 0.022, air: 1.6, weight: 340, damp: 1.4, follow: 0.2, col: dressCol, sub: 2 };
  G.body('veil', {
    px: true, from: 'rival', poses: 'rival', scale: [1.42, 1.7], face: 38, shoulder: 6.4, hipw: 1.6, drop: 4, arm: [12, 12.4], leg: [15, 15], ankle: 2, blade: 13, head: [12.4, 1.6], armw: [3, 3, 3.4], legw: [1, 1, 1], bladeu: 1, cuff: false, smear: false,
    mat: { arm: arm, armF: arm, glove: arm, gloveF: arm, leg: arm, legF: arm, boot: arm, bootF: arm }, solid: [4.4, 4.6, 2.2], live: live, manner: { level: 0, breath: 1 },
    over: { idle: [I0, sway({ n: [0.9, 27.3], r: -8 }), sway({ n: [0.6, 27.8], r: -5 }), sway({ n: [0.2, 27.4], r: -7 })], walk: V7.veilwalk },
    cloth: [
      DR,
      { id: 'veil', C: 11, N: 8, th: [96, 264], pin: 'neck', top: [5.6, 6], drop: -15.6, hem: [10, 9], len: function (th) { return 29 + 9 * (0.5 - 0.5 * M.cos(th * RAD)); }, mem: 0.02, air: 2.6, weight: 240, solid: false, col: veilCol, sub: 2 },
      { id: 'cuff', chain: true, N: 7, len: 15, w: 6, dir: [0.1], wid: cuffW, ph: 1, air: 1.4, mem: 0.012, weight: 420, at: cuffAt, col: sleeveCol, solid: false },
      { id: 'tail', chain: true, N: 10, len: 27, w: 4, dir: [-0.8], wid: function (v) { return 4.4 + 2.6 * v; }, ph: 0, air: 3, mem: 0.024, at: tailAt, col: tailCol, solid: false }
    ],
    draw: function (C, K) {
      if (K.cos >= 0) { C.next(); C.sheet(K.veil, 0); C.sheet(K.tail, 0); }
      flatSleeve(K); if (!K.swN) sleeve(K);
      C.next(); C.sheet(K.dress, 0);
      head(K); wrap(K); if (K.cos < 0) { C.next(); C.sheet(K.tail, 0); } if (K.cos < 0) { C.next(); C.sheet(K.veil, 0); }
      if (K.swN) sleeve(K);
    }
  });

  // you, under the box: bent, one hand at the strap. Nothing changes anywhere else
  (function () {
    var A = G.BODY.ash7, old = A && A.live; if (!A) return;
    A.live = function (P, s, a) {
      if (old) old.call(this, P, s, a); var W = R.WakeBox, S = W && W.stage && W.stage(), q; if (!S || a !== S.P || !R.Scenes || !R.Scenes.nfight || R.Scenes.nfight.stage !== S) { s.wt = 0; return; }
      q = pull(a); s.wt = s.wt || 0; s.ln = s.ln || 0; s.wt += ((q && q[0] && CALM[a.clip] ? 1 : 0) - s.wt) * 0.14; s.ln += ((q ? q[1] * 5 : 0) - s.ln) * 0.18; if (s.wt < 0.01 && M.abs(s.ln) < 0.05) return;
      P[2] += s.wt * 3.6 + s.ln; P[3] -= s.wt * 3.4 + M.abs(s.ln) * 0.3; P[0] -= s.wt; P[1] -= s.wt * 1.6; P[11] += s.wt * 1.5 + s.ln * 0.8; P[12] -= s.wt * 1.6; P[20] += s.wt * 6; if (s.wt > 0.3) { P[16] += (P[2] + 4 - P[16]) * s.wt; P[17] += (P[3] - 4 - P[17]) * s.wt; P[19] = 1; }
    };
  })();
})(globalThis.RIVAL = globalThis.RIVAL || {});
