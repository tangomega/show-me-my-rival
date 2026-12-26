// SHOW ME MY RIVAL 2.0 - the Rival of the Ossuary (body 'mason'): a builder. On his back a basket, and out of it a fan of long bones, higher than his head: that is his outline. There are as many as he has left (S.o.stock, 0..7): one less with each he lays.
// His weapon is one long bone, as long as he is, bound with dark cloth, held at one end; at rest it stands on the ground and his other hand holds the strap. White mask, red scarf, a leather apron. Never a skull anywhere on him.
// All clips of 'rival' work on him. His own, all quiet (no blow in them), feet at 0 0:
//   ms_reach  one hand back over the shoulder into the basket (0.3 s, holds)       ms_throw  and throws it upwards ahead of him: it leaves his hand at 0.10 s, that hand is about 20 ahead and 50 up (0.42 s)
//   ms_set    both arms up, he presses a bone into a niche over him (loop, a heave every 0.5 s)     ms_knock  he drives it in with the end of his own bone (loop)
//   ms_climb  up the wall, hand over hand, back to the viewer (loop)       ms_hang  hangs by one hand from a ledge: the hand is 58 over his feet (loop)       ms_perch  crouches on a ledge, looks down (loop)
//   ms_pull   sits back and pulls at a tight thread with both hands (loop)       ms_carry  walks with the bone over the shoulder (loop, 26 units a second)       ms_empty  feels behind him: the basket has nothing in it (0.9 s)
//   actor.bare = true: his long bone is not in his hand     actor.nofan = true: no basket on his back (it lies somewhere: R.MasonBasket(g, x, y, n, hue, deg) draws it, x y its foot on the screen)
(function (R) {
  'use strict';
  if (!R.Rig7 || !R.Rig7.visage) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, ST = P7.steel, BO = P7.bone, CL = P7.cloth, V7 = G.POSE.rival, U7 = G.POSE.player, LONG = 57, REACH = 45, ME = null, SW = 0;

  // the ink of this room: as in the Nave, but bone that is not white stays an even grey, so all his bones are ash: a white bone is always yours
  if (R.Grit && R.Grit.INKS) { R.Grit.INKS.yard = function (c, l, f, s, e, w, him) { if (him && w === 'bone' && l < 0.75) return l > 0.5 ? (f < 26 ? BO[1] : BO[3]) : l > 0.3 ? (f < 40 ? NI[0] : BO[2]) : l > 0.1 ? BO[1] : NI[0]; return R.Grit.INKS.ash(c, l, f, s, e, w, him); }; R.Grit.TEAR.yard = [52, 32]; R.Grit.PLAIN.yard = 1; }

  function stock() { var r = R.Fort && R.Fort.rooms.bones, o = r && r.o; return o && o.stock !== undefined ? M.max(0, M.min(7, o.stock)) : 7; }
  function live(P, s, a) { var v = M.max(-1, M.min(1, (a.vx || 0) / 260)) * (a.flip ? -1 : 1), y = M.max(-1, M.min(1, ((a.y || 0) - (s.py || 0)) / 6)); s.py = a.y || 0; s.sw = (s.sw || 0) + (-v * 22 + y * 9 - (s.sw || 0)) * 0.2; ME = a; SW = s.sw + 1.4 * M.sin(s.time * 2.1); if (a.clip === 'idle') { P[3] += M.sin(s.time * 1.7) * 0.25; } }

  // ------------------------------------------------------------------ bones
  var ash = mat([BO[1], BO[3], BO[3]], 0, 3), ashD = mat([BO[0], BO[2], BO[2]], 0, 3), edge = mat([NI[0], NI[0], NI[0]], 0, 3), wrapM = mat([NI[0], NI[0], NI[1]], 0, 3), wool = mat([NI[0], NI[0], NI[1]], 0, 3), rag = mat([NI[0], BO[2], BO[3]], 0, 3), ragF = mat([NI[0], NI[0], BO[2]], 0, 3), SCARF = mat([CL[2], CL[3], CL[4]], 0, 3);
  function knob(x, y, nx, ny, w, r, m) { C.cap(x + nx * w, y + ny * w, r, x + nx * w, y + ny * w, r, m); C.cap(x - nx * w, y - ny * w, r, x - nx * w, y - ny * w, r, m); }
  // [angle from the spine, how far it stands out, where in the mouth, dark]
  var FAN = [[4, 34, 0, 0], [30, 27, -2.6, 0], [-22, 28, 2.4, 1], [46, 22, -3.6, 1], [17, 32, -1.4, 1], [-9, 25, 1.2, 0], [60, 18, -4.4, 0]], WICK = [-5.6, 0, -6.6, 15, 6.2, 15, 4.8, 0], HOOPS = [3.4, 8, 12.4];
  function wickSh(x, y) { return y > 12.6 ? BO[3] : M.abs(y - 3.4) < 0.8 || M.abs(y - 8) < 0.8 ? BO[3] : x < -4.6 - y * 0.05 ? BO[3] : M.abs(x) % 3 < 1 ? BO[2] : NI[0]; }
  function basket(K) {
    if (ME && ME.nofan) return; var U = K.U, F = K.F, s = K.sin < 0 ? -1 : 1, k = 5.2 + 4.2 * M.abs(K.sin), x = K.neck[0] - F[0] * k * s - U[0] * 16.5, y = K.neck[1] - F[1] * k * s - U[1] * 16.5, a = M.atan2(U[1], U[0]) / RAD - 90 + 9 * s, n = stock(), i, j, q, t, c, z, mx, my, ex, ey, ca = M.cos(a * RAD), sa = M.sin(a * RAD);
    for (j = 0; j < 2; j++) for (i = n - 1; i >= 0; i--) { q = FAN[i]; t = (a + 90 + (q[0] + SW * (0.6 + i * 0.1)) * s) * RAD; c = M.cos(t); z = M.sin(t); mx = x + ca * q[2] * s - sa * 11; my = y + sa * q[2] * s + ca * 11; ex = mx + c * q[1]; ey = my + z * q[1]; if (!j) { if (i === n - 1) C.next(); C.cap(mx, my, 3, ex, ey, 3, edge); knob(ex, ey, -z, c, 1.7, 3.5, edge); continue; } C.next(); C.cap(mx, my, 1.5, ex, ey, 1.5, q[3] ? ashD : ash); knob(ex, ey, -z, c, 1.7, 1.9, q[3] ? ashD : ash); }
    C.next(); C.poly(WICK, wickSh, x, y, a, s);
  }
  function weapon(K) {
    if (ME && ME.bare || K.L < 2) return; var a = K.s * RAD, c = M.cos(a), s = M.sin(a), x = K.grip[0], y = K.grip[1], L = K.L, b = M.max(7, LONG * M.min(1, L / REACH + 0.15) - L), x0 = x - c * b, y0 = y - s * b, x1 = x + c * L, y1 = y + s * L, i, u;
    if (y1 < 2.6) { y1 = 2.6; } C.next(); C.cap(x0, y0, 1.9, x1, y1, 2.1, ash); knob(x0, y0, -s, c, 1.9, 2.3, ash); knob(x1, y1, -s, c, 2.2, 2.9, ash);
    C.next(); C.cap(x - c * 3.4, y - s * 3.4, 2.3, x + c * 4, y + s * 4, 2.3, wrapM); for (i = 0; i < 2; i++) { u = L * (0.52 + i * 0.13); C.cap(x + c * u, y + s * u, 2.4, x + c * (u + 1.6), y + s * (u + 1.6), 2.4, wrapM); }
  }

  // ------------------------------------------------------------------ cloth
  function apronCol(U, V, T, inner) { if (V > 0.9 - 0.1 * M.abs(M.sin(U * 15)) || V > 0.3 && U > 0.47 && U < 0.53) return 0; return inner ? NI[0] : V > 0.74 && V < 0.82 ? BO[2] : M.sin(U * 23) > 0.7 && V > 0.12 ? BO[1] : NI[0]; }
  function tailCol(U, V, T, inner) { return V > 0.86 && M.abs(U - 0.5) < (V - 0.86) * 3 ? 0 : inner ? CL[2] : V > 0.5 && V < 0.62 ? CL[3] : CL[4]; }
  function tailAt(K, o) { o[0] = K.neck[0] + K.F[0] * 5 - K.U[0] * 2; o[1] = K.neck[1] + K.F[1] * 5 - K.U[1] * 2; o[2] = 5; }
  function torso(K) { var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, k = K.sin; C.next(); C.cap(m[0], m[1], 4.8, h[0], h[1], 4.6, wool); C.cap(n[0] - U[0] * 5, n[1] - U[1] * 5, 6.4, m[0], m[1], 4.8, wool); C.next(); C.line(h[0] - 4.6, h[1] + 2.6, h[0] + 4.6, h[1] + 2.6, BO[3], 2); C.line(n[0] - F[0] * 4 * k, n[1] - 1.6, m[0] + F[0] * 5 * k, m[1] + 1, BO[3], 1); C.line(n[0] - F[0] * 5 * k, n[1] - 2.6, m[0] + F[0] * 4 * k, m[1], BO[2], 1); }      // belt, strap
  function wrap(K) { var n = K.neck, U = K.U, F = K.F, k = K.sin; C.next(); C.cap(n[0] - F[0] * 3 + U[0] * 1.2, n[1] - F[1] * 3 + U[1] * 0.4, 3, n[0] + F[0] * (2.4 + 2 * k) - U[0] * 0.6, n[1] + F[1] * (2.4 + 2 * k) - U[1] * 0.6, 3.7, SCARF); }
  function plain(D) { var v = G.visage, V = v.V, t = V.t, c = V.c, e = V.e, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t)); v.row(c - n - t, e, n, NI[0], t); if (!V.side) v.row(c + t, e, k, NI[0], t); v.row(c - (V.side ? 0 : t), e + t, t, BO[2], M.round(2 * D)); }      // two level cuts and a nose, nothing more

  function idle(n, r, a) { return { h: [-1.4, 15], n: n, b: -0.8, f: [5.4, 0], g: [-6, 0], a: a || [9.6, 21.6], s: -90, w: [10.6, 23.4], l: 16.6, o: [4.6, 21], of: 1, oe: -1, r: r }; }
  G.body('mason', {
    px: true, from: 'rival', poses: 'rival', scale: [1.42, 1.56], face: 38, shoulder: 7.6, hipw: 3.2, drop: 3.6, arm: [10.6, 10.8], leg: [13.6, 13.6], ankle: 2.2, blade: REACH, head: [7.6, 2], manner: { level: 0 },
    armw: [3.6, 3, 2.4], legw: [3.8, 3.1, 2.7], bladeu: 2, cuff: false, live: live, mat: { arm: wool, armF: wool, glove: rag, gloveF: ragF, leg: wool, legF: wool, boot: rag, bootF: ragF }, solid: [5.6, 5, 4],
    over: { idle: [idle([2.2, 25.4], -4), idle([2.4, 25], -6), idle([2.5, 24.8], -7), idle([2.3, 25.2], -5)] },
    cloth: [{ id: 'apron', C: 13, N: 6, th: [40, 320], pin: 'hip', top: [4.4, 5], drop: -2, hem: [8.4, 8.6], len: 15, mem: 0.05, air: 1.6, col: apronCol, sub: 2 },
      { id: 'tail', chain: true, N: 10, len: 25, w: 6, dir: [-0.1], wid: function (v) { return 5.6 + 2 * v; }, ph: 0, air: 3, mem: 0.024, at: tailAt, col: tailCol, solid: false }],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, back = K.cos < -0.12; if (!back) basket(K); else { C.next(); C.sheet(K.tail, 0); } C.next(); C.sheet(K.apron, -1);
      if (!K.swN || K.sb) { C.arm(K, B, false, 0); weapon(K); } if (!K.off) C.arm(K, B, true, 0);
      C.leg(K, B, true); C.leg(K, B, false); torso(K); C.next(); C.sheet(K.apron, 1); if (K.swN && !K.sb) C.arm(K, B, false, 1); if (K.off) C.arm(K, B, true, 1);
      wrap(K); if (!back) { C.next(); C.sheet(K.tail, 0); } if (near && K.clip === 'tell_S') { weapon(K); C.arm(K, B, false, 2); near = false; }
      G.visage.head(K, NI[0], BO[4], BO[3], BO[2], plain); if (back) basket(K);
      if (near) weapon(K); if (K.off) C.arm(K, B, true, 2); if (near) C.arm(K, B, false, 2);
    }
  });

  // ------------------------------------------------------------------ his own clips
  function clip(n, dur, o, his) { o.quiet = true; G.clip(n, dur, o); V7[n] = his; if (!U7[n]) U7[n] = U7.idle || U7.stand.slice(0, 1); }
  function p(h, n, f, g, a, s, o) { var r = { h: h, n: n, f: f, g: g, a: a, s: s }, k; for (k in o) r[k] = o[k]; return r; }
  clip('ms_reach', [110, 190], { fast: 0.1 }, [p([-1, 15], [0.6, 26], [5.6, 0], [-6, 0], [8, 18], 236, { o: [2, 34], oe: 1, of: 1, r: 4 }), p([-1.6, 14.4], [-0.6, 25.2], [6, 0], [-6.6, 0], [9, 17], 232, { o: [-7, 36], oe: 1, fg: 1, b: 0.8, r: 10 })]);
  clip('ms_throw', [70, 60, 290], { fast: 0.06 }, [p([-2, 14], [-2, 25], [6, 0], [-7, 0], [9, 16], 230, { o: [-9, 35], oe: 1, b: 1.4, r: 12 }), p([1.6, 14.4], [5, 25], [8, 0], [-7.6, 0.6], [2, 13], 220, { o: [14, 34], oe: 1, of: 1, fg: 1, b: -0.4, r: 8 }), p([2.4, 13.4], [8, 23], [9, 0], [-8, 0.6], [-2, 12], 214, { o: [16, 20], oe: 1, of: 1, fg: 1, b: -1.4, r: -4 })]);
  clip('ms_set', [260, 140, 120], { loop: true, fast: 0.12 }, [p([0, 13.6], [1.4, 24.4], [5, 0], [-6, 0], [9, 34], 92, { l: 0, o: [6, 35], oe: 1, e: 1, of: 1, fg: 1, r: 16 }), p([1, 16.4], [2.6, 27.6], [5, 0], [-5, 1.4], [9.6, 40], 92, { l: 0, o: [6.6, 41], oe: 1, e: 1, of: 1, fg: 1, b: 0.8, r: 24 }), p([0.8, 15.8], [2.2, 27], [5, 0], [-5, 1], [9.4, 38.6], 92, { l: 0, o: [6.4, 39.6], oe: 1, e: 1, of: 1, fg: 1, b: 0.8, r: 22 })]);
  clip('ms_knock', [260, 70, 210], { loop: true, fast: 0.06 }, [p([-2, 14.6], [-2, 25.4], [6, 0], [-7, 0], [-3, 27], 62, { e: 1, o: [3, 31], of: 1, oe: 1, b: 1, r: 14 }), p([1.6, 15.6], [2.8, 27], [6.4, 0], [-6, 1], [7, 35], 72, { e: 1, o: [8, 38], of: 1, oe: 1, r: 18 }), p([0.4, 15], [1, 26.2], [6, 0], [-6, 0], [3, 31], 68, { e: 1, o: [6, 35], of: 1, oe: 1, r: 16 })]);
  clip('ms_climb', [150, 150, 150, 150], { loop: true, fast: 0.08 }, [p([0, 15], [0.6, 26], [5, 7], [-4, 1], [6, 41], 90, { l: 0, y: 168, o: [-6, 30], oe: 1, e: 1, fg: 1, r: 12 }), p([0, 16], [0, 27], [4.6, 5], [-4.4, 4], [6, 37], 90, { l: 0, y: 176, o: [-6, 35], oe: 1, e: 1, fg: 1, r: 12 }), p([0, 15], [-0.6, 26], [4, 1], [-5, 7], [6, 30], 90, { l: 0, y: 184, o: [-6, 41], oe: 1, e: 1, fg: 1, r: 12 }), p([0, 16], [0, 27], [4.4, 4], [-4.6, 5], [6, 35], 90, { l: 0, y: 176, o: [-6, 37], oe: 1, e: 1, fg: 1, r: 12 })]);
  clip('ms_hang', [700, 700], { loop: true, fast: 0.2 }, [p([-3, 12.6], [-1.4, 23.4], [0, 0.4], [-6, 2], [-8, 15], 238, { o: [4, 37], oe: 1, fg: 1, b: 0.6, r: 10 }), p([-1, 12.4], [-0.6, 23.4], [3, 1.6], [-3, 0.4], [-7, 14.4], 246, { o: [4, 37], oe: 1, fg: 1, b: 0.2, r: 6 })]);
  clip('ms_perch', [800, 800], { loop: true, fast: 0.12 }, [p([-3, 7.6], [2.6, 17], [4, 0], [-4, 0], [9, 13], -32, { sb: 1, o: [6, 2.4], of: 1, b: -1.6, r: -20 }), p([-3, 7.2], [3, 16.4], [4, 0], [-4, 0], [9, 12.6], -32, { sb: 1, o: [6, 2.4], of: 1, b: -1.8, r: -24 })]);
  clip('ms_pull', [260, 200, 160], { loop: true, fast: 0.12 }, [p([-4, 12], [-3, 23], [9, 0], [-6, 0], [11, 23], 0, { l: 0, o: [13, 24], of: 1, oe: -1, b: 0.6, r: 2 }), p([-8, 10], [-10.6, 20.4], [9, 0], [-8, 0], [3, 21], 0, { l: 0, o: [6, 22], of: 1, oe: -1, b: 1.4, r: 8 }), p([-7.4, 10.4], [-9.8, 21], [9, 0], [-8, 0], [4, 21.4], 0, { l: 0, o: [7, 22.4], of: 1, oe: -1, b: 1.2, r: 6 })]);
  clip('ms_carry', [170, 170, 170, 170], { loop: true, even: 1, fast: 0.12, go: [26, 0] }, [p([0, 15], [3, 25], [7, 0], [-7, 1], [6, 24], 152, { o: [4, 18], r: -6 }), p([0.4, 15.8], [3.4, 26], [1.4, 0], [-1.4, 3], [6, 24.6], 154, { o: [2, 18], r: -6 }), p([0, 15], [3, 25], [-7, 1], [7, 0], [6, 24], 152, { o: [0, 18], r: -6 }), p([0.4, 15.8], [3.4, 26], [-1.4, 3], [1.4, 0], [6, 24.6], 154, { o: [2, 18], r: -6 })]);
  clip('ms_empty', [240, 200, 200, 260], { fast: 0.1 }, [p([-1, 15], [0.4, 26], [5.6, 0], [-6, 0], [8, 18], 236, { o: [-7, 35], oe: 1, fg: 1, r: 4 }), p([-1.4, 14.6], [-0.4, 25.4], [5.6, 0], [-6, 0], [8, 17.4], 236, { o: [-9, 32], oe: 1, fg: 1, t: -26, r: 6 }), p([-1.4, 14.6], [-0.2, 25.4], [5.6, 0], [-6, 0], [8, 17.4], 236, { o: [-6, 36], oe: 1, fg: 1, t: -34, r: 4 }), p([-0.6, 14.6], [1.6, 25], [5.6, 0], [-6, 0], [8, 17], 234, { o: [10, 17], oe: -1, of: 1, fg: 1, r: -16 })]);

  // the basket by itself, on the ground, with n bones in it
  R.MasonBasket = function (g, x, y, n, hue, deg) {
    var m = R.Grit.stain.HUES[hue || 0], f = R.Grit.kit.fill, i, j, w, s = M.sin((deg || 0) * RAD), c = M.cos((deg || 0) * RAD); function at(u, v, col, a, b) { f(g, col, x + u * c + v * s - a / 2, y - v * c + u * s - b / 2, a, b); }
    for (i = n - 1; i >= 0; i--) if (R.BonesRoom && R.BonesRoom.bone) { w = (90 - (FAN[i][0] - 14) * 0.7) * RAD; at(0, 0, m[0], 1, 1); R.BonesRoom.bone(g, x + (M.cos(w) * 22) * c + (6 + M.sin(w) * 18) * s, y - (6 + M.sin(w) * 18) * c + (M.cos(w) * 22) * s, w / RAD - (deg || 0), 34, 'd', hue); }
    for (j = 0; j <= 16; j++) { w = 10 + j * 0.24; at(0, j, m[0], w + 3, 2); at(0, j, m[1], w, 1); for (i = -1; i < 2; i++) at(i * w * 0.3, j, m[3], 2, 1); if (j === 4 || j === 9) at(-1, j, m[5], w - 1, 1); if (j === 15) at(0, j, m[5], w, 1); }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
