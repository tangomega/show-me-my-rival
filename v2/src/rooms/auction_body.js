// SHOW ME MY RIVAL 2.0 - his body in the Auction ('auction'): thin as a nail, a stovepipe hat as high as his chest, a narrow coat to the knee, and a gavel whose handle is as long as he is. The hat and the hammer are the outline.
// All clips of 'rival' work, the gavel is his sword: grip at the hand, its head at the far end (GAVEL = 44 units away). His own, all quiet (no blow in them), feet at 0 0:
//   au_point   gavel on the shoulder, the other arm straight at you (loop)          au_up     the same arm straight up, at the lot (loop)          au_lean   leans on the planted gavel, legs crossed (loop)
//   au_knock   up, DOWN on the floor before him, up again (0.5 s, the head is on the floor at frame 1, 30 ahead)                                    au_twirl  the gavel goes round in his hand (loop, 0.4 s)
//   au_perch   crouches on something, the gavel across his knees (loop)             au_vault  hangs head up on the planted gavel, legs flung out behind and above: his feet are where the floor would be, lift him yourself (loop)
//   au_doff    the hat in his hand, a deep bow (holds the end)                      au_proud  chest out, arms wide, hammer up (loop)                au_saddled looks down at his ankle, everything hangs (loop)
//   au_drag    goes bent forward, one leg behind him with a weight on it (loop)     au_block  on both knees, his head laid down before him, hands on the floor (loop)      au_reach  on one knee, a hand up to whoever stands before him (loop)
// S.o.noHat   the hat is off (R.Auction.hat draws it)     S.o.gavel  0 whole, 1 the head has come off, 2 he has none
(function (R) {
  'use strict';
  var G = R.Rig7; if (!G || !G.visage) return;
  var C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, BO = P7.bone, CL = P7.cloth, WO = P7.stone, V7 = G.POSE.rival, U7 = G.POSE.player, GAVEL = 44;
  function opt() { return R.Fort.rooms.auction && R.Fort.rooms.auction.o || {}; }
  var wool = mat([NI[0], NI[0], NI[1]], 0, 3), glove = mat([BO[1], BO[3], BO[4]], 0, 3), gloveF = mat([BO[0], BO[1], BO[2]], 0, 3), shoe = mat([NI[0], BO[1], BO[2]], 0, 3), SCARF = mat([CL[2], CL[3], CL[4]], 0, 3);
  function coatCol(U, V, T, inner) { if (V > 0.93 - 0.1 * M.abs(M.sin(U * 13)) || V > 0.5 && U > 0.47 && U < 0.53) return 0; return inner ? NI[0] : M.sin(U * 25) > 0.8 && V > 0.12 ? BO[1] : NI[0]; }
  function tailCol(U, V) { return V > 0.86 && M.abs(U - 0.5) < (V - 0.86) * 3 ? 0 : U > 0.6 ? CL[2] : CL[4]; }
  function torso(K) { var a = K.hip, m = K.mid, n = K.neck, U = K.U, i; C.next(); C.cap(m[0], m[1], 2.7, a[0], a[1], 2.7, wool); C.cap(n[0] - U[0] * 4, n[1] - U[1] * 4, 3.3, m[0], m[1], 2.7, wool); C.next(); for (i = 0; i < 3; i++) C.px(m[0] + (n[0] - m[0]) * (i * 0.3 - 0.1) + 1.4, m[1] + (n[1] - m[1]) * (i * 0.3 - 0.1), BO[4]); }
  function wrap(K) { var n = K.neck, U = K.U, F = K.F, k = K.sin; C.next(); C.cap(n[0] - F[0] * 2 + U[0] * 1.2, n[1] - F[1] * 2 + U[1] * 1.2, 1.9, n[0] + F[0] * (1.2 + 1.4 * k) + U[0], n[1] + F[1] * (1.2 + 1.4 * k) + U[1], 2.1, SCARF); }
  function plain(D) { var v = G.visage, V = v.V, t = V.t, c = V.c, e = V.e, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t)); v.row(c - n - t, e, n, NI[0], t); v.row(c - n - t, e + t, t, NI[0], t); if (!V.side) v.row(c + t, e, k, NI[0], t); v.row(c - (V.side ? 0 : t), e + t, t, BO[2], M.round(2 * D)); v.row(c - n, M.round(V.h * 0.76), M.round((V.side ? 2 : 3) * D), NI[0], t); }
  // the hat: a pipe, dented once, a pale band, a flat brim
  var PIPE = [-4, 3.4, -4.4, 11, -3.7, 12.6, -5, 23, 4.6, 24, 4.2, 13, 4.6, 3.4];
  function hat(K) {
    var x = K.head[0], y = K.head[1], a = M.round(K.r / 6) * 6 - 5, r = a * RAD, c = M.cos(r), s = M.sin(r); function at(u, v) { return [x + u * c - v * s, y + u * s + v * c]; }
    var p = at(-7.6, 3.2), q = at(7.8, 3.4), b = at(-4, 6.4), d = at(4.4, 6.4), e = at(-3.4, 9), f = at(-4.2, 21); C.next(); C.poly(PIPE, NI[0], x, y, a); C.line(b[0], b[1], d[0], d[1], BO[4], 2); C.line(e[0], e[1], f[0], f[1], BO[2], 1); C.next(); C.line(p[0], p[1], q[0], q[1], NI[0], 2);
  }
  // the gavel: a black handle with one line of light, a barrel of a head with two pale hoops
  function gavel(K, B) {
    var o = opt(), L = K.L, c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1], hx, hy, w = 8.4, t = 4.2, i, p; if (L < 4 || o.gavel === 2) return;
    C.next(); C.line(x - c * 9, y - s * 9, x + c * (L - 2), y + s * (L - 2), NI[0], 2); C.line(x - c * 9 + s, y - s * 9 - c, x + c * (L - 2) + s, y + s * (L - 2) - c, BO[2], 1); if (o.gavel === 1) return;
    L -= 3; hx = x + c * L; hy = y + s * L; if (hy < t + 0.4 && y > 8) hy = t + 0.4; C.next(); p = []; [[-t, -w], [t, -w], [t + 0.7, -w + 2.6], [t - 0.4, 0], [t + 0.7, w - 2.6], [t, w], [-t, w], [-t - 0.7, w - 2.6], [-t + 0.4, 0], [-t - 0.7, -w + 2.6]].forEach(function (q) { p.push(q[0], q[1]); });
    C.poly(p, NI[0], hx, hy, K.s); for (i = -1; i < 2; i += 2) C.line(hx + s * (w - 2.6) * i + c * t, hy - c * (w - 2.6) * i + s * t, hx + s * (w - 2.6) * i - c * t, hy - c * (w - 2.6) * i - s * t, BO[4], 1); C.line(hx - s * w * 0.5 - c * t * 0.5, hy + c * w * 0.5 - s * t * 0.5, hx + s * w * 0.4 - c * t * 0.5, hy - c * w * 0.4 - s * t * 0.5, BO[2], 1);
  }
  G.body('auction', {
    px: true, from: 'rival', poses: 'rival', scale: [1.36, 1.72], face: 40, shoulder: 5.2, hipw: 2, drop: 2.8, arm: [11.6, 12], leg: [15, 15], ankle: 1.8, blade: GAVEL, head: [7.8, 1.2], manner: { level: 0 },
    armw: [2, 1.6, 1.3], legw: [2.2, 1.7, 1.4], bladeu: 2, cuff: false, mat: { arm: wool, armF: wool, glove: glove, gloveF: gloveF, leg: wool, legF: wool, boot: shoe, bootF: shoe }, solid: [3.6, 3.4, 2.6],
    over: { idle: [      // he sells: hand up to the lot, down to you, to the hat, open
      { h: [-1.4, 16], n: [-1, 27.4], b: 0.4, f: [5, 0], g: [-3.6, 0], a: [-8, 25.6], s: -90, o: [6.4, 38], of: 1, fg: 1, r: 14 },
      { h: [-0.6, 15.4], n: [0.8, 26.6], b: -0.3, f: [5, 0], g: [-3.6, 0], a: [-8, 25.6], s: -90, o: [16, 27], of: 1, fg: 1, r: -4 },
      { h: [-1.6, 16.2], n: [-2, 27.8], b: 0.6, f: [5, 0], g: [-3.6, 0], a: [-8, 25.6], s: -90, o: [6, 34], of: 1, r: 6 },
      { h: [-1, 15.6], n: [0.2, 26.8], b: 0, f: [5, 0], g: [-3.6, 0], a: [-8, 25.6], s: -90, o: [13, 21], of: 1, r: 10 }] },
    cloth: [{ id: 'coat', C: 11, N: 7, th: [20, 340], pin: 'hip', top: [3, 3.4], drop: -1, hem: [5.4, 5.2], len: 20, mem: 0.05, air: 2, col: coatCol, sub: 2 },
      { id: 'tail', chain: true, N: 9, len: 27, w: 2.6, dir: [-1.2], wid: function (v) { return 2 + 1.8 * v; }, ph: 0, air: 3, mem: 0.035, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 2.6 + K.U[0] * 1.2; o[1] = K.neck[1] - K.F[1] * 2.6 + K.U[1] * 1.2; o[2] = -1; }, col: tailCol, solid: false }],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb;
      C.next(); if (K.tail) C.sheet(K.tail, 0); C.next(); C.sheet(K.coat, -1);
      if (!near) { C.arm(K, B, false, 0); gavel(K, B); } if (!K.off) C.arm(K, B, true, 0);
      C.leg(K, B, true); C.leg(K, B, false); torso(K); C.next(); C.sheet(K.coat, 1);
      if (near) C.arm(K, B, false, 1); if (K.off) C.arm(K, B, true, 1); wrap(K);
      if (near && K.clip === 'tell_S') { gavel(K, B); C.arm(K, B, false, 2); near = false; }
      G.visage.head(K, NI[0], BO[4], BO[3], BO[2], plain); if (!opt().noHat) hat(K);
      if (near) gavel(K, B); if (K.off) C.arm(K, B, true, 2); if (near) C.arm(K, B, false, 2);
    }
  });

  function clip(n, dur, o, his) { o.quiet = true; G.clip(n, dur, o); V7[n] = his; U7[n] = his; }
  function two(p, q) { var r = {}, k; for (k in p) r[k] = p[k]; for (k in q) r[k] = q[k]; return r; }
  var a = { h: [-2, 15.6], n: [-1.4, 27], b: 0.4, f: [7, 0], g: [-6, 0], a: [-7, 22], s: 122, e: 1, o: [18.6, 26], of: 1, fg: 1, r: 4 }; clip('au_point', [260, 260], { loop: true, fast: 0.07 }, [a, two(a, { h: [-1, 15], n: [0.4, 26.2], o: [19.6, 25], r: 0 })]);
  clip('au_up', [260, 260], { loop: true, fast: 0.07 }, [two(a, { o: [4.4, 45], r: 24 }), two(a, { o: [5.4, 46], r: 28, h: [-2, 16.2], n: [-1.6, 27.8] })]);
  a = { h: [-6.6, 14.6], n: [-0.4, 24.4], b: 1, f: [-9, 0], g: [-2, 0], a: [10, 25.6], s: -90, o: [8, 25], of: 1, r: 12 }; clip('au_lean', [700, 700], { loop: true, fast: 0.12 }, [a, two(a, { h: [-6.8, 14.2], n: [-0.6, 24], r: 6 })]);
  clip('au_knock', [150, 90, 240], { fast: 0.05 }, [{ h: [-2, 15.4], n: [-2, 27], b: 1, f: [7, 0], g: [-6, 0], a: [0, 36], s: 60, e: 1, o: [8, 28], of: 1, r: 10 }, { h: [2.4, 12.6], n: [7, 22.6], b: -1.2, f: [8, 0], g: [-8, 0], a: [12, 20], s: -56, o: [9, 24], of: 1, r: -14 }, { h: [0, 14.6], n: [2.6, 25.4], b: -0.2, f: [7, 0], g: [-6, 0], a: [9, 25], s: -4, o: [7, 23], of: 1, r: 0 }]);
  clip('au_twirl', [70, 70, 70, 70, 70, 70], { loop: true, fast: 0.07 }, [0, 1, 2, 3, 4, 5].map(function (i) { return { h: [-1, 15.6 + (i & 1) * 0.3], n: [-1, 27], b: 0.4, f: [6, 0], g: [-5, 0], a: [10, 27], s: 60 - i * 60, o: [-9, 23 + (i % 3)], r: 6 }; }));
  a = { h: [-3, 7.4], n: [3.4, 16.4], b: -1, f: [4.4, 0], g: [-4, 0], a: [6, 14], s: 24, o: [-6, 11], r: 4 }; clip('au_perch', [420, 420], { loop: true, fast: 0.1 }, [a, two(a, { h: [-3, 7], n: [3, 16], r: -10 })]);
  a = { h: [-14, 30], n: [-4, 27.6], b: 0.8, f: [-27, 38], g: [-30, 32], a: [6, 25.6], s: -90, o: [4, 23], of: 1, r: -34 }; clip('au_vault', [130, 130], { loop: true, fast: 0.08 }, [a, two(a, { h: [-13, 32], f: [-25, 42], g: [-30, 37], n: [-3.6, 28.6] })]);
  clip('au_doff', [180, 260, 700], { fast: 0.12 }, [{ h: [-1, 16], n: [-1, 27.4], b: 0.4, f: [6, 0], g: [-5, 0], a: [-8, 25.6], s: -90, o: [4, 36], of: 1, r: 8 }, { h: [-3, 15], n: [5, 23.6], b: -1, f: [7, 0], g: [-6, 0], a: [-9, 25.6], s: -90, o: [15, 24], of: 1, r: -20 }, { h: [-5, 14.6], n: [7, 18.6], b: -1.4, f: [8, 0], g: [-6, 0], a: [-10, 25.6], s: -90, o: [15, 9], of: 1, r: -46 }]);
  a = { h: [0.6, 16], n: [-3, 27.4], b: 1.4, f: [6, 0], g: [-6, 0], a: [-11, 34], s: 100, e: 1, o: [12, 35], of: 1, fg: 1, r: 18 }; clip('au_proud', [300, 300], { loop: true, fast: 0.09 }, [a, two(a, { n: [-3.6, 28], a: [-12, 36], o: [13, 38], r: 24 })]);
  a = { h: [-2, 14.4], n: [1.6, 24], b: -1.2, f: [6, 0], g: [-5, 0], a: [-5, 12], s: 202, o: [6, 12.6], of: 1, r: -34 }; clip('au_saddled', [520, 520], { loop: true, fast: 0.14 }, [a, two(a, { h: [-2, 14], n: [2, 23.4], r: -42, o: [7, 11.6] })]);
  clip('au_drag', [220, 220, 220, 220], { loop: true, fast: 0.12 }, [{ h: [1, 13.6], n: [8.4, 21.4], b: -1, f: [11, 0], g: [-9, 0], a: [-4, 14], s: 200, o: [14, 18], of: 1, r: -8 }, { h: [2, 14], n: [9.6, 21.6], b: -0.8, f: [5, 0], g: [-13, 0.6], a: [-3, 13], s: 200, o: [12, 14], of: 1, r: -14 }, { h: [0, 13], n: [8, 20.4], b: -1.2, f: [1, 0], g: [-13, 0.4], a: [-5, 13], s: 200, o: [4, 12], of: 1, r: -18 }, { h: [0, 14], n: [7.4, 21.8], b: -1, f: [7, 3], g: [-11, 0], a: [-5, 14], s: 200, o: [10, 17], of: 1, r: -10 }]);
  a = { h: [-7, 9.6], n: [5.6, 11.6], b: 1, f: [-9, 0], g: [-11, 0], k: [-1, -1], a: [2, 1.4], l: 0, s: 180, o: [6, 1.2], of: 1, r: -78 }; clip('au_block', [800, 800], { loop: true, fast: 0.12 }, [a, two(a, { h: [-7, 9.2], n: [5.6, 11], b: 1.4, r: -84 })]);
  a = { h: [-3, 9], n: [-0.4, 19.6], b: 0.4, f: [6.6, 0], g: [-10, 0], a: [-6, 8], l: 0, s: 200, o: [15, 26], of: 1, fg: 1, r: 14 }; clip('au_reach', [700, 700], { loop: true, fast: 0.1 }, [a, two(a, { o: [16, 27.4], r: 19 })]);
})(globalThis.RIVAL = globalThis.RIVAL || {});
