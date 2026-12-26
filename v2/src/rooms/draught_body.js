// SHOW ME MY RIVAL 2.0 - his body in the Draught ('draught'): broad and heavy under a mantle, a straight sword longer than he is tall, and a cloak like a black flag. The flag is the largest arrow in the picture: it says where the wind goes.
// Cloak and scarf are not left to the cloth of the rig (a cloak that streams there is only a line): they are laid out here row by row, each row in the wind of a moment ago, so a turn of the wind runs through them like a whip.
// They answer the wind of the room (R.Fort.draught.wind), his own speed, and a fall. The rig's cloth (his coat, all of yours) gets the same wind from the place.
// THE CLOAK MAKES ROOM (S.o.cape, read here before every picture, eased): undefined = by itself: when you are within 64 of him (88 while a blow runs) on the side it streams to, it goes up over his shoulder, shorter, and the sky stays open between the two trunks.
//   A move may say it: 0 it streams free, whoever is under it    1 up and short    2 it hangs close behind his own back, whatever the wind does (grips, wrestling, two bodies going round).  Set it back to undefined (or delete it): the end of a move of draught_his.js does.
// All clips of 'rival' work. His own, all quiet (no blow in them), feet at 0 0 unless said:
//   dr_mast    he hangs on his planted sword with both hands, all his weight in the wind      dr_pull   he draws it out of the stone, a long heave, ends with the blade up behind him
//   dr_trail   walks, the sword dragged behind him over the stone (loop)                      dr_brace  low and wide, both hands on the hilt, the point ahead of him on the ground
//   dr_flag    one hand on the planted sword, the body flat out in the air beside it          dr_reach  on one knee at the edge, a hand stretched out and down
//   dr_ledge   hangs from one hand: the hand is LEDGE = 57 units above his feet, so V.y = 57 puts it on the top of the wall (V.x = o.right + 2, he looks left). No sword      dr_ledge2  the same, he looks up and lifts the other hand to you
//   dr_back    lies on his back, looks into the sky. No sword                                 dr_catch  stands, one arm up and out, the fingers open      dr_nail  strikes with the pommel at the height of his head (loop)
// R.Fort.draughtSword(g, x, y, deg, len, hue)   the sword by itself: x y the end of the blade on the screen, deg 90 upright, len of what is seen of it
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, ST = P7.steel, BO = P7.bone, CL = P7.cloth, SN = P7.stone, BLADE = 55, V7 = G.POSE.rival, U7 = G.POSE.player;
  if (!G.visage) return;

  // ------------------------------------------------------------------ the wind he stands in: written by live() before every picture, read by the flag
  var HN = 26, now = { w: 0, x: null, y: null, floor: -999, up: 0, wrap: 0 };
  function room(o, a, w) {      // 0..1: how much you are under it
    var S = R.Fort.draught && R.Fort.draught.stage && R.Fort.draught.stage(), L = S && S.st && a === S.V ? S.P : null, x, n; if (o.cape !== undefined && o.cape !== null) return o.cape === 1 ? 1 : 0;
    if (!L || L.hidden || L.sink || L.y - a.y > 30 || a.y - L.y > 50) return 0; n = S.busy ? 88 : 64; x = (L.x - a.x) * (w < 0 ? -1 : 1); return x < -6 || x > n ? 0 : M.min(1, (n - x) / 12) * M.min(1, M.abs(w) * 1.6);
  }
  function live(P, s, a) {
    var o = R.Fort.rooms.draught && R.Fort.rooms.draught.o, D = R.Fort.draught, w = D && o && o.wind !== undefined ? D.wind(o) : 0, dir = a.flip ? -1 : 1, q = s.flag, vx, vy, dt, i, k, t = s.time;
    if (!q || s.first) { q = s.flag = { x: new Float32Array(HN), y: new Float32Array(HN), t: t, ax: a.x, ay: a.y, wx: 0, wy: 0, acc: 0, w: 0, up: o ? room(o, a, w) : 0, wrap: 0 }; q.x.fill(w); }
    dt = t - q.t; if (dt < 0 || dt > 0.2) dt = 0; if (dt > 0) {
      vx = (a.x - q.ax) / dt; vy = (a.y - q.ay) / dt; if (M.abs(a.x - q.ax) > 40) vx = 0; if (M.abs(a.y - q.ay) > 40) vy = 0; k = M.min(1, dt * 14);
      q.wx += (w * 1.05 - M.max(-1.6, M.min(1.6, vx / 210)) - q.wx) * k; q.wy += (M.max(-0.6, M.min(1.8, vy / 200)) - q.wy) * k;      // wy > 0: he falls, it stands up over him
      q.acc += dt; while (q.acc > 0.0125) { q.acc -= 0.0125; for (i = HN - 1; i > 0; i--) { q.x[i] = q.x[i - 1]; q.y[i] = q.y[i - 1]; } q.x[0] = q.wx; q.y[0] = q.wy; }
      q.w += (w * dir - q.w) * M.min(1, dt * 9); if (o) { q.up += (room(o, a, w || q.wx) - q.up) * M.min(1, dt * 16); q.wrap += ((o.cape === 2 ? 1 : 0) - q.wrap) * M.min(1, dt * 16); }
    }
    q.t = t; q.ax = a.x; q.ay = a.y; now.q = q; now.dir = dir; now.up = q.up; now.wrap = q.wrap; now.low = a.y > 2; now.floor = a.y > 2 || o && o.left !== undefined && (a.x < o.left - 3 || a.x > o.right + 3) ? -999 : a.y; now.k = s.time;
    if (a.clip === 'idle' || a.clip === 'dr_mast' || a.clip === 'walk') { P[2] -= q.w * 2.2; P[3] -= M.abs(q.w) * 0.6; P[0] -= q.w * 0.8; }      // he leans into it
  }

  // rows run out from the shoulders. x y z: where it is tied (a line of two points), len, w0 w1 its width there and at the end, lag how late the end is, amp how it beats
  function stream(g, ax, ay, bx, by, len, w1, lag, amp, sp, hang, ph) {
    var N = g.N, K = G.K, C0 = g.C, i, j, o, v, dx, dy, L, x = (ax + bx) / 2, y = (ay + by) / 2, q = now.q, d = now.dir || 1, st = len / (N - 1), w0 = M.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by)), nx, ny, f, u, w, b, t = K.t, pnx = 0, pny = 1, sgn, up = now.up * (len > 45 ? 1 : 0.8), wr = now.wrap; st *= 1 - 0.2 * up - 0.3 * wr; w1 *= 1 - 0.45 * up - 0.45 * wr; w0 *= 1 - 0.25 * up;
    for (i = 0; i < N; i++) {
      v = i / (N - 1); f = M.min(HN - 1, v * lag) | 0; dx = q ? q.x[f] * d : 0; dy = (q ? q.y[f] : 0) - hang * (q ? M.max(0.16, 1 - M.abs(q.x[f])) : 1) * (0.6 + 0.4 * v); if (up > 0.02) { L = M.abs(dx); dy = dy * (1 - up) + up * (0.2 + 0.8 * M.min(1, L)) * (0.8 + 0.3 * v); } if (wr > 0.02) { dx = dx * (1 - wr) - 0.3 * wr * (1 - v); dy = dy * (1 - wr) - wr; } L = M.sqrt(dx * dx + dy * dy) || 1; b = M.min(1.25, L); dx /= L; dy /= L;
      f = M.sin(t * sp - v * 5.2 + ph) * amp * v * (0.35 + 0.65 * b) + M.sin(t * sp * 1.7 - v * 9 + ph * 2) * amp * 0.35 * v * b; nx = -dy; ny = dx; if (nx * pnx + ny * pny < 0) { nx = -nx; ny = -ny; } pnx = nx; pny = ny;
      if (i) { x += dx * st * (0.75 + 0.25 * M.min(1, b)); y += dy * st * (0.75 + 0.25 * M.min(1, b)); } u = M.min(1, v * 2.6); u = u * u * (3 - 2 * u);
      w = (w0 + (w1 - w0) * M.pow(v, 0.7)) * (0.86 + 0.16 * M.sin(t * sp * 0.8 - v * 6 + ph)) / 2;
      for (j = 0; j < C0; j++) {
        o = i * C0 + j; sgn = 1 - 2 * j / (C0 - 1); L = sgn * w; g.x[o] = (ax + (bx - ax) * (1 - sgn) / 2) * (1 - u) + (x + nx * L) * u + nx * f; g.y[o] = (ay + (by - ay) * (1 - sgn) / 2) * (1 - u) + (y + ny * L) * u + ny * f + M.sin(t * sp - v * 5 + j * 1.1) * amp * 0.25 * v; g.z[o] = 0;
        if (g.y[o] < now.floor + 0.6) g.y[o] = now.floor + 0.6 + (j & 1) * 0.6; g.x[o] = M.round(g.x[o] * C.D) / C.D; g.y[o] = M.round(g.y[o] * C.D) / C.D;
      }
    }
  }
  // the flag: black. Bone lies on a few folds that run with the wind, its end is torn into five long rags, two holes
  function flagCol(U, V, T, inner) {
    var k = U * 5.2, n = M.floor(k), f = k - n, e = [0.02, 0.2, 0.05, 0.3, 0.12, 0.24][n]; if (V > 1 - e - (f < 0.16 || f > 0.9 ? 0.24 : 0) + 0.1 * M.sin(U * 40)) return 0;
    if (V > 0.62 && V < 0.75 && U > 0.3 && U < 0.36 || V > 0.46 && V < 0.54 && U > 0.68 && U < 0.73) return 0;
    if (V > 0.1 && (f > 0.42 && f < 0.6 && n !== 2 && V > 0.16 + 0.07 * n && V < 0.88 - 0.06 * n)) return BO[2]; if (U < 0.06 && V > 0.06) return BO[2]; return NI[0];
  }
  function tailCol(U, V, T, inner) { return V > 0.86 && M.abs(U - 0.5) < (V - 0.86) * 3 ? 0 : U > 0.6 ? CL[2] : CL[4]; }
  var FLAG = C.grid(7, 13, { col: flagCol, sub: 2 }), TAIL = C.grid(3, 12, { col: tailCol, sub: 2 }), TAIL2 = C.grid(3, 9, { col: tailCol, sub: 2 });

  // ------------------------------------------------------------------ the sword: a black bar with one line of light in it, laid on an even slope as sword() in body7_ash.js
  function sword(K, B) {
    var D = C.D, L = K.L, c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1], n, w, st = K.bm > K.bn, a = st ? K.bm : K.bn, b = st ? K.bn : K.bm, sx = c < 0 ? -1 : 1, sy = s < 0 ? 1 : -1, bx, by, i, k, q0, X, Y, t, whole = B.blade / (L || 1), g = 5.6;
    if (L < 2) return; w = M.max(3, M.round(3 * D * (a && b / a > 0.6 ? 1.25 : 1))); n = M.round(L * D * M.max(M.abs(c), M.abs(s))); bx = M.floor(C.X0 + x * D); by = M.floor(C.Y0 - y * D); C.next(); t = whole > 1.12 ? 0 : M.round(4 * D);
    for (i = M.round(2 * D); i <= n; i++) { k = M.floor(i * b / a + 0.5); q0 = i > n - t ? M.max(1, M.round(w * (n - i) / (t + 1))) : w; X = bx + sx * (st ? k : i) + (st ? sx * (w >> 1) : 0); Y = by + sy * (st ? i : k) - (st ? 0 : w >> 1); for (k = 0; k < q0; k++) C.set(st ? X - sx * k : X, st ? Y : Y + k, k === 1 || q0 === 1 ? ST[5] : ST[0]); }
    C.next(); C.line(x - c * 8, y - s * 8, x + c * 1.4, y + s * 1.4, BO[1], 2); C.line(x + c * 1.6 + s * g, y + s * 1.6 - c * g, x + c * 1.6 - s * g, y + s * 1.6 + c * g, ST[0], 2); C.line(x + c * 2.4 + s * g, y + s * 2.4 - c * g, x + c * 2.4 - s * g, y + s * 2.4 + c * g, ST[5], 1); C.cap(x - c * 9, y - s * 9, 1.6, x - c * 9, y - s * 9, 1.6, IRON);
  }
  var IRON = mat([ST[0], ST[1], ST[3]], 0, 3), wool = mat([NI[0], NI[0], NI[1]], 0, 3), hide = mat([NI[0], BO[1], BO[2]], 0, 3), hideF = mat([NI[0], NI[0], BO[2]], 0, 3), SCARF = mat([CL[2], CL[3], CL[4]], 0, 3);
  function coatCol(U, V, T, inner) { if (V > 0.86 - 0.16 * M.abs(M.sin(U * 17)) || V > 0.25 && U > 0.47 && U < 0.54) return 0; return inner ? NI[0] : M.sin(U * 31) > 0.72 && V > 0.15 ? BO[2] : NI[0]; }

  function torso(K) { var h = K.hip, m = K.mid, n = K.neck, U = K.U; C.next(); C.cap(m[0], m[1], 4.6, h[0], h[1], 4.6, wool); C.cap(n[0] - U[0] * 5, n[1] - U[1] * 5, 6, m[0], m[1], 4.6, wool); C.next(); C.line(h[0] - 4.4, h[1] + 2.6, h[0] + 4.4, h[1] + 2.6, BO[1], 2); }
  // a mantle of dark pelt over both shoulders: he is as broad above as a door
  var PELT = [-9.6, -5.6, -10.6, -1.6, -8.2, 2.2, -4.4, 3.6, 0, 2.6, 4.4, 3.8, 8, 2, 10, -2.4, 8.4, -6.4, 6.4, -3.6, 4, -7.4, 1.4, -4.6, -1.4, -8, -3.8, -4.4, -6.6, -8];
  function pelt(K) { var a = M.atan2(K.U[1], K.U[0]) / RAD - 90, w = 0.8 + 0.2 * M.abs(K.cos); C.next(); C.poly(PELT, NI[0], K.neck[0], K.neck[1] - 0.6, a, w, 1); C.line(K.neck[0] - 8 * w, K.neck[1] + 1.6, K.neck[0] - 4.6 * w, K.neck[1] + 2.8, BO[2], 1); C.line(K.neck[0] + 4.6 * w, K.neck[1] + 2.8, K.neck[0] + 7.4 * w, K.neck[1] + 1.4, BO[2], 1); }
  function wrap(K) { var n = K.neck, U = K.U, F = K.F, k = K.sin; C.next(); C.cap(n[0] - F[0] * 2.8 + U[0] * 1.6, n[1] - F[1] * 2.8 + U[1] * 1.6, 2.1, n[0] + F[0] * (1.4 + 1.6 * k) + U[0], n[1] + F[1] * (1.4 + 1.6 * k) + U[1], 2.4, SCARF); }
  function plain(D) { var v = G.visage, V = v.V, t = V.t, c = V.c, e = V.e, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t)); v.row(c - n - t, e, n, NI[0], t); v.row(c - n - t, e + t, t, NI[0], t); if (!V.side) v.row(c + t, e, k, NI[0], t); v.row(c - (V.side ? 0 : t), e + t, t, BO[2], M.round(2.4 * D)); }

  G.body('draught', {
    px: true, from: 'rival', poses: 'rival', scale: [1.42, 1.58], face: 38, shoulder: 8, hipw: 3, drop: 3.4, arm: [10.8, 11], leg: [13.8, 13.8], ankle: 2.2, blade: BLADE, head: [8, 1.4], manner: { level: 0 },
    armw: [3.3, 2.7, 2.1], legw: [3.7, 3, 2.6], bladeu: 2, cuff: false, live: live,
    mat: { arm: wool, armF: wool, glove: hide, gloveF: hideF, leg: wool, legF: wool, boot: hide, bootF: hideF }, solid: [5.4, 5, 4],
    over: { idle: [      // the sword stands in the stone before him, he hangs on the crossbar with both hands
      { h: [-2.4, 15.4], n: [1, 26.6], b: -0.6, f: [5.6, 0], g: [-7.4, 0], a: [8.2, 30.4], s: -90, w: [8.8, 34.6], l: 20, o: [7.2, 27], of: 1, oe: -1, r: -2 },
      { h: [-2.4, 15.2], n: [1.1, 26.2], b: -0.8, f: [5.6, 0], g: [-7.4, 0], a: [8.2, 30.4], s: -90, w: [8.8, 34.6], l: 20, o: [7.2, 27], of: 1, oe: -1, r: -4 },
      { h: [-2.4, 15.1], n: [1.2, 26], b: -0.9, f: [5.6, 0], g: [-7.4, 0], a: [8.2, 30.4], s: -90, w: [8.8, 34.6], l: 20, o: [7.2, 27], of: 1, oe: -1, r: -5 },
      { h: [-2.4, 15.3], n: [1, 26.4], b: -0.7, f: [5.6, 0], g: [-7.4, 0], a: [8.2, 30.4], s: -90, w: [8.8, 34.6], l: 20, o: [7.2, 27], of: 1, oe: -1, r: -3 }] },
    cloth: [{ id: 'coat', C: 13, N: 6, th: [40, 320], pin: 'hip', top: [4.4, 5], drop: -2, hem: [9, 9], len: 17, mem: 0.05, air: 2.2, col: coatCol, sub: 2 }],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, n = K.neck, U = K.U, F = K.F;
      stream(FLAG, n[0] - U[0] * -0.4 - F[0] * 5, n[1] + 0.6 - F[1] * 5, n[0] - U[0] * 13 - F[0] * 2, n[1] - U[1] * 13 - F[1] * 2, 50, 30, 15, 3.4, 8.5, 0.62, 0);
      stream(TAIL, n[0] - F[0] * 2, n[1] + 3, n[0] - F[0] * 2, n[1] - 0.4, 40, 4.6, 20, 4.4, 10, 0.4, 1.3); stream(TAIL2, n[0] - F[0], n[1] + 1, n[0] - F[0], n[1] - 2, 25, 4, 15, 3.6, 11, 0.7, 3.1); now.q = null; now.floor = -999;
      C.next(); C.sheet(FLAG, 0); C.next(); C.sheet(TAIL2, 0); C.next(); C.sheet(TAIL, 0);
      if (!now.low) { C.next(); C.sheet(K.coat, -1); }      // the rig's cloth cannot go under the floor
      if (!K.swN || K.sb) { C.arm(K, B, false, 0); sword(K, B); }
      if (!K.off) C.arm(K, B, true, 0);
      C.leg(K, B, true); C.leg(K, B, false); torso(K); if (!now.low) { C.next(); C.sheet(K.coat, 1); }
      if (K.swN && !K.sb) C.arm(K, B, false, 1); if (K.off) C.arm(K, B, true, 1);
      pelt(K); wrap(K); if (near && K.clip === 'tell_S') { sword(K, B); C.arm(K, B, false, 2); near = false; }
      G.visage.head(K, NI[0], BO[4], BO[3], BO[2], plain);
      if (near) sword(K, B); if (K.off) C.arm(K, B, true, 2); if (near) C.arm(K, B, false, 2);
    }
  });

  // ------------------------------------------------------------------ his own clips
  function clip(n, dur, o, his) { o.quiet = true; G.clip(n, dur, o); V7[n] = his; if (!U7[n]) U7[n] = U7.idle || U7.stand.slice(0, 1); }
  clip('dr_mast', [900, 900], { loop: true, fast: 0.16 }, [
    { h: [-9, 13.4], n: [-3, 24], b: -1, f: [1, 0], g: [-13, 0], a: [8.2, 30.4], s: -90, w: [8.8, 34.6], o: [7.8, 26.6], of: 1, r: -12 }, { h: [-9.4, 12.8], n: [-3.6, 23.4], b: -1.2, f: [1, 0], g: [-13, 0], a: [8.2, 30.2], s: -90, w: [8.8, 34.6], o: [7.8, 26.4], of: 1, r: -15 }]);
  clip('dr_pull', [260, 420, 130, 170, 400], { fast: 0.12 }, [
    { h: [-1, 12], n: [3.4, 22], b: -1.6, f: [6.6, 0], g: [-7, 0], a: [8.4, 26], s: -90, w: [8.8, 34.6], o: [8.2, 23], of: 1, r: -14 }, { h: [0, 9.6], n: [4, 19.6], b: -2, f: [7.4, 0], g: [-8.4, 0], a: [8.6, 23], s: -90, w: [8.8, 34.6], o: [8.4, 20], of: 1, r: -20 },
    { h: [-2, 15.6], n: [-2.4, 27], b: 1.6, f: [7, 0], g: [-8, 0], a: [6, 38], s: -76, o: [6.6, 35], of: 1, r: 16 }, { h: [-3, 14], n: [-4, 25.4], b: 1.6, f: [8, 0], g: [-9, 0], a: [-3, 37], s: 96, e: 1, o: [-1, 35], oe: 1, r: 10 },
    { h: [-3, 13], n: [-2, 24], b: 0.6, f: [8.6, 0], g: [-9.6, 0], a: [-8, 27], s: 148, e: 1, o: [7, 21], fg: 1, r: -4 }]);
  clip('dr_trail', [190, 190, 190, 190], { loop: true, fast: 0.12 }, [
    { h: [0, 15], n: [4.6, 25], b: -0.6, f: [7.6, 0], g: [-7.6, 0.8], a: [-6, 14.6], s: 202, o: [6, 17], r: -8 }, { h: [0.4, 15.8], n: [5, 26], b: -0.6, f: [1.4, 0], g: [-1.4, 3], a: [-6.4, 14.8], s: 202, o: [3, 16.6], r: -8 },
    { h: [0, 15], n: [4.6, 25], b: -0.6, f: [-7.6, 0.8], g: [7.6, 0], a: [-6, 14.6], s: 202, o: [-1, 16], r: -8 }, { h: [0.4, 15.8], n: [5, 26], b: -0.6, f: [-1.4, 3], g: [1.4, 0], a: [-6.4, 14.8], s: 202, o: [3, 16.6], r: -8 }]);
  clip('dr_brace', [700, 700], { loop: true, fast: 0.1 }, [
    { h: [-5, 9.4], n: [0.6, 19.4], b: -1.2, f: [8.6, 0], g: [-12.6, 0], a: [9, 15.4], s: -24, o: [6, 16.8], of: 1, r: -8 }, { h: [-5.2, 9], n: [0.2, 18.8], b: -1.4, f: [8.6, 0], g: [-12.6, 0], a: [9, 15], s: -24, o: [6, 16.4], of: 1, r: -10 }]);
  clip('dr_flag', [260, 260], { loop: true, fast: 0.12 }, [
    { h: [-15, 25], n: [-5, 27], b: 0.6, f: [-25, 27.4], g: [-26, 23], a: [6.4, 31], s: -90, w: [8.8, 34.6], o: [-12, 32], fg: 1, r: -46 }, { h: [-15, 26.4], n: [-5, 27.4], b: 1.4, f: [-25.4, 25], g: [-25.6, 28], a: [6.4, 31], s: -90, w: [8.8, 34.6], o: [-13, 30.6], fg: 1, r: -50 }]);
  clip('dr_reach', [900, 900], { loop: true, fast: 0.09 }, [
    { h: [-3, 8.4], n: [6.6, 13.6], b: -1, f: [7.6, 0], g: [-11, 0], a: [-6, 12], s: 196, o: [20, 5], of: 1, fg: 1, r: -22 }, { h: [-2.6, 8.2], n: [7.4, 12.8], b: -1, f: [7.6, 0], g: [-11, 0], a: [-6, 12], s: 196, o: [21, 3.4], of: 1, fg: 1, r: -26 }]);
  var Lg = [{ h: [-6.6, 12.4], n: [-5.4, 22.8], b: 0.4, f: [-2, 0.2], g: [-9, 2.2], a: [-10, 13], l: 0, s: -90, o: [3, 35.6], oe: 1, r: 14 }, { h: [-7.6, 12.6], n: [-5.8, 22.9], b: 0.8, f: [-5, 0.2], g: [-11.4, 3], a: [-11.4, 13.6], l: 0, s: -90, o: [3, 35.6], oe: 1, r: 18 }];
  clip('dr_ledge', [900, 900], { loop: true, fast: 0.12 }, Lg);
  clip('dr_ledge2', [900, 900], { loop: true, fast: 0.2 }, Lg.map(function (p, i) { var q = {}, k; for (k in p) q[k] = p[k]; q.a = [-13, 32 + i * 0.6]; q.e = 1; q.r = 30; return q; }));
  clip('dr_back', [1200, 1200], { loop: true, fast: 0.2 }, [{ h: [-2, 3], n: [-14, 3.2], b: -0.6, f: [13, 0], g: [9, 7], k: [1, 1], a: [-4, 1], l: 0, s: 180, o: [-9, 7], r: 84 }, { h: [-2, 3.2], n: [-14, 3.8], b: -1, f: [13, 0], g: [9, 7], k: [1, 1], a: [-4, 1], l: 0, s: 180, o: [-9, 7.8], r: 84 }]);
  clip('dr_catch', [900, 900], { loop: true, fast: 0.08 }, [{ h: [0, 15.4], n: [1.6, 26.6], b: 0.6, f: [6, 0], g: [-6, 0], a: [-6, 14], s: 208, o: [12, 36], oe: 1, of: 1, fg: 1, r: 16 }, { h: [0, 15.2], n: [1.4, 26.4], b: 0.6, f: [6, 0], g: [-6, 0], a: [-6, 14], s: 208, o: [12, 35.6], oe: 1, of: 1, fg: 1, r: 14 }]);
  clip('dr_nail', [240, 70, 200], { loop: true, fast: 0.08 }, [{ h: [-1, 15], n: [-1, 26], b: 0.8, f: [6, 0], g: [-6, 0], a: [-5, 32], e: 1, s: 150, l: 5, o: [12, 29], r: 6 }, { h: [1.6, 14.6], n: [4, 25], b: -0.4, f: [6, 0], g: [-6, 0], a: [12, 30], e: 1, s: 170, l: 5, o: [11, 26], r: 0 }, { h: [0.6, 15], n: [2, 25.6], f: [6, 0], g: [-6, 0], a: [8, 30], e: 1, s: 160, l: 5, o: [12, 27], r: 2 }]);

  // the sword without him
  R.Fort.draughtSword = function (g, x, y, deg, len, hue) {
    var m = R.Grit.stain.HUES[hue || 0], f = R.Grit.kit.fill, c = M.cos(deg * RAD), s = -M.sin(deg * RAD), i, L = len === undefined ? BLADE : len, u = M.abs(s) > M.abs(c); x = M.round(x); y = M.round(y);
    for (i = 0; i <= L; i += 0.7) { f(g, m[0], x + c * i - (u ? 2 : 0), y + s * i - (u ? 0 : 2), u ? 5 : 1, u ? 1 : 5); } for (i = 0; i <= L; i += 0.7) f(g, m[6], x + c * i - (u ? 1 : 0), y + s * i - (u ? 0 : 1), 1, 1);
    for (i = -6; i <= 6; i += 0.7) f(g, m[0], x + c * L - s * i, y + s * L + c * i, 2, 2); for (i = 0; i < 9; i += 0.7) f(g, m[0], x + c * (L + i) - 1, y + s * (L + i) - 1, i > 7.5 ? 4 : 3, i > 7.5 ? 4 : 3);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
