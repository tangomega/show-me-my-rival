// SHOW ME MY RIVAL 2.0 - his body in the Cloister ('cloister'): the caretaker of the candles. A hood as wide and flat as a wet roof (level, sagging, no peak), a robe and no feet under it, sleeves that come late, the red scarf as a cord with two ends.
// A long pole: at its point a snuffer (a small bell, always mouth down), at its other end a burning wick on a small hook.
// The pole is his 'blade': K.s points to the snuffer, 42 long from the hand; the hook end reaches BACK = 34 the other way (it never goes into the floor). So s: 90 = upright, snuffer above; s: 180 + x = the hook end is held out to you.
// V.wick = 0 the wick at the hook is out (default 1: a small white flame).      V.cone = 0 no snuffer on the pole, V.pole = 0 empty hands (set them back to undefined)
// All clips of 'rival' work. His own (quiet: no blow sound in them), all numbers from between the feet, x forward:
//   cl_sweep  4 frames, contact 2: the pole goes low along the stands, wick high; snuffer passes x 46 y 25
//   cl_plant  loop: both hands high on the pole that stands at x 9        cl_offer  loop: he bows a little, burning hook out: wick at x 40 y 25
//   cl_sleeve loop: the sleeve hangs over a flame at x 19        cl_unveil 3, contact 1: it is drawn off, up and away
//   cl_back   loop: his back to you, the pole up before him      cl_turn   3: only the pole comes over, he does not turn      cl_bow  2: deep, the roof hides the mask
//   cl_sit    loop: in his robe as in a heap      cl_tidy  loop: sits, wipes something at x 13 y 9      cl_reach  loop: both hands round something at x 13 y 14      cl_hang  loop: one arm far up      cl_sag  loop: sits, head sunk
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, ST = P7.steel, BO = P7.bone, CL = P7.cloth, V7 = G.POSE.rival, U7 = G.POSE.player, BACK = 34, h = R.Grit.h;
  if (!G.visage) return;
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }

  // what comes late: the two sleeves and the cone
  var cur = null;
  function live(P, s, a) { cur = s; s.cx = a.x; s.cy = a.y; s.cd = a.flip ? -1 : 1; s.wick = a.wick === undefined ? 1 : a.wick; s.nocone = a.cone === 0; s.nopole = a.pole === 0; var d = (a.x - (s.lx === undefined ? a.x : s.lx)); s.lx = a.x; if (a.clip === 'idle' || a.clip === 'walk') P[2] += M.max(-1.4, M.min(1.4, d * s.cd * 1.2)); }
  function late(s, id, hx, hy, len) {      // the lower end of a sleeve: a weight on a string. In the world, so that a turn or a dash leaves it behind
    var q = s.sl || (s.sl = {}), w = q[id], x = s.cx + s.cd * hx, y = -s.cy + hy, dt, n, i, fl = 0.6, dx, dy, l; if (!w || M.abs(w.x - x) > 70 || M.abs(w.y - y) > 90) w = q[id] = { x: x, y: M.max(fl, y - len), ox: x, oy: y - len, t: s.time };
    dt = s.time - w.t; if (dt > 0) { w.t = s.time; dt = M.min(dt, 0.05); n = M.ceil(dt / 0.008); dt /= n; for (i = 0; i < n; i++) { dx = (w.x - w.ox) * (1 - 3.2 * dt); dy = (w.y - w.oy) * (1 - 2 * dt); w.ox = w.x; w.oy = w.y; w.x += dx; w.y += dy - 560 * dt * dt; dx = w.x - x; dy = w.y - y; l = M.sqrt(dx * dx + dy * dy) || 1; if (l > len) { w.x = x + dx / l * len; w.y = y + dy / l * len; } if (w.y < fl) { w.y = fl; w.ox += (w.x - w.ox) * 0.3; } } }
    return [(w.x - s.cx) * s.cd, w.y + s.cy];
  }
  var robeM = mat([NI[0], NI[0], NI[1]], 0, 3), hand = mat([BO[3], BO[4], BO[5]], 0, 3), handB = mat([BO[2], BO[3], BO[4]], 0, 3), CORD = mat([CL[2], CL[3], CL[4]], 0, 3);
  function sleeve(K, far, part) {
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, w = far ? K.handF : K.hand, len = far ? 25 : 28, q, i, n, x, y, t, a, dx = w[0] - e[0], dy = w[1] - e[1], l = M.sqrt(dx * dx + dy * dy) || 1; dx /= l; dy /= l;
    if (part !== 2) {
      q = cur ? late(cur, far ? 'f' : 'n', w[0] - dx * 2, w[1] - dy * 2, len) : [w[0], M.max(0.6, w[1] - len)]; C.next(); C.cap(s[0], s[1], 3.6, e[0], e[1], 3.4, robeM);
      // the bag of it: from the elbow and the wrist down to where its end lies, torn
      C.next(); C.poly([s[0] + (e[0] - s[0]) * 0.5, s[1] + (e[1] - s[1]) * 0.5 - 1, e[0] - dx * 2, e[1] + 3, w[0] - dx * 0.6, w[1] + 2.8, w[0] + dx * 0.4, w[1] - 1.6, w[0] * 0.45 + q[0] * 0.55 + 2.2, w[1] * 0.45 + q[1] * 0.55, q[0] + 4.6, q[1], q[0] + 2.4, q[1] + 2.6, q[0] + 0.6, q[1] - 0.2, q[0] - 1.8, q[1] + 3, q[0] - 4.6, q[1] + 0.4, e[0] * 0.5 + q[0] * 0.5 - 4, e[1] * 0.4 + q[1] * 0.6], NI[0]);
      if (!far) { C.line(w[0] - dx * 0.6, w[1] + 2.4, e[0] - dx * 2, e[1] + 2.8, BO[2], 1); C.line(w[0] * 0.8 + q[0] * 0.2 + 1.2, w[1] * 0.8 + q[1] * 0.2, w[0] * 0.3 + q[0] * 0.7 + 2.2, w[1] * 0.3 + q[1] * 0.7, BO[3], 1); C.line(q[0] - 3.6, q[1] + 1.6, e[0] * 0.4 + q[0] * 0.6 - 3, e[1] * 0.3 + q[1] * 0.7, BO[1], 1); }
    }
    if (part !== 1) { C.next(); C.cap(w[0] - dx * 1.6, w[1] - dy * 1.6, 1.7, w[0] + dx * 0.8, w[1] + dy * 0.8, 1.9, far ? handB : hand); }
  }
  function robeCol(U, V, T, inner) { if (inner) return NI[0]; if (V > 0.93 + 0.05 * M.sin(U * 41)) return 0; var k = M.sin(U * 26 + V * 2.2); if (V > 0.34 && k > 0.86) return V > 0.8 ? BO[1] : BO[2]; if (V > 0.95) return BO[1]; return NI[0]; }
  function endCol(U, V, T, inner) { return V > 0.88 && M.abs(U - 0.5) < (V - 0.88) * 4 ? 0 : U > 0.62 ? CL[2] : CL[4]; }

  // the pole
  function coneCol(x, y) { return y > 0.4 ? ST[5] : y < -11.8 ? ST[5] : y < -10.6 ? NI[0] : x < -2.4 && x > -4.4 && y < -2.6 ? ST[5] : x > 4.4 || y > -1.4 ? ST[4] : NI[0]; }      // iron, black, with a bright lip
  function cone(x, y, a) { C.next(); C.poly([-1.6, 2.6, 1.6, 2.6, 1.6, 0.4, 4.4, -0.8, 5.8, -3.6, 6, -9.4, 8.6, -12, 8.6, -13.8, -8.6, -13.8, -8.6, -12, -6, -9.4, -5.8, -3.6, -4.4, -0.8, -1.6, 0.4], coneCol, x, y, a); }
  function pole(K, B, bit) {
    var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1], L = K.L, b = BACK, tx, ty, w, q, n, j, u, fx, fy, S = cur || { time: 0 }; if (S.nopole || L < 2) return; b = K.L < B.blade * 0.9 ? M.min(BACK, BACK * L / B.blade + 14) : BACK;
    if (s > 0.05 && y - s * b < 6) b = M.max(0, (y - 6) / s); tx = x + c * L; ty = y + s * L; fx = x - c * b; fy = y - s * b;
    C.next(); C.line(fx, fy, tx, ty, ST[5], 2); for (j = 0; j < 4; j++) { u = 0.14 + j * 0.24; C.line(fx + (tx - fx) * u, fy + (ty - fy) * u, fx + (tx - fx) * (u + 0.05), fy + (ty - fy) * (u + 0.05), ST[1], 2); }
    // a small crook at its end, a wick in it
    if (b > 12) { q = [fx - c * 1, fy - s * 1]; C.line(q[0], q[1], q[0] - c * 2 + s * 2.4, q[1] - s * 2 - c * 2.4, ST[5], 1.4);
      if (S.wick && fy > 4) { n = M.floor(S.time * 12); u = 5 + h(n, 3, 4) * 2.4; w = -(S.wv || 0) * 0.02; for (j = 0; j < u; j += 0.5) C.line(q[0] - c * 4 + w * j, q[1] - s * 4 + 1 + j, q[0] - c * 4 + w * j + (j < u * 0.5 ? 1.2 : 0.2), q[1] - s * 4 + 1 + j, BO[5], 1); } }
    if (!S.nocone && L >= B.blade * 0.6) {      // the cone swings behind the pole's end
      q = S.cn; w = S.cx + S.cd * tx; if (!q) q = S.cn = { x: w, a: 0, v: 0, t: S.time }; j = S.time - q.t; if (j > 0) { j = M.min(0.04, j); u = (w - q.x) / j; if (M.abs(w - q.x) > 60) u = 0; q.v += (-q.a * 130 - q.v * 5 - (u - (q.u || 0)) * 0.9) * j - (u - (q.u || 0)) * 0.02; q.u = u; q.a = M.max(-1.3, M.min(1.3, q.a + q.v * j)); q.x = w; q.t = S.time; S.wv = u; } cone(tx, ty, -q.a * S.cd / RAD * 0.8);
    }
  }

  // the roof
  var ROOF = [-21, -1.6, -20, 2.6, -13, 4.4, -7, 4, 0, 4.6, 8, 4, 14, 4.2, 20, 1.8, 21, -2.4, 18, -1.6, 15.6, -2.6, 9, -0.8, 0, -0.2, -8, -0.8, -13, -2.6, -16.6, -1.4], NAPE = [-9, 1, -11, -7, -8.4, -12.6, -3, -14.6, 5, -14, 8, -10, 7.4, -1, 0, 2];
  function plain(D) { var v = G.visage, V = v.V, t = V.t, c = V.c, e = V.e, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t)); v.row(c - n - t, e + t, n, NI[0], t); if (!V.side) v.row(c + t, e + t, k, NI[0], t); v.row(c - (V.side ? 0 : t), e + 2 * t, t, BO[2], M.round(2 * D)); }      // two short level lines: he keeps his eyes down
  function roof(K, w) {
    var a = M.max(-26, M.min(26, C.step ? C.step(K.r * 0.7, 6) : K.r * 0.7)), x = K.head[0] + 0.4, y = K.head[1] + 4.2, c = M.cos(a * RAD), s = M.sin(a * RAD); if (K.U[1] < 0.35) { a = M.atan2(K.U[1], K.U[0]) / RAD - 90; c = M.cos(a * RAD); s = M.sin(a * RAD); }
    function ln(x0, y0, x1, y1, col, t) { C.line(x + x0 * w * c - y0 * s, y + x0 * w * s + y0 * c, x + x1 * w * c - y1 * s, y + x1 * w * s + y1 * c, col, t); }
    C.next(); C.poly(ROOF, NI[0], x, y, a, w, 1); ln(-19, 2.8, -13, 4.2, BO[3], 1); ln(-12, 4.2, -7, 3.8, BO[4], 1); ln(-5, 4, 0, 4.4, BO[5], 1); ln(3, 4.2, 13, 4, BO[5], 1); ln(14.6, 3.8, 19.4, 1.8, BO[4], 1); ln(-17, -0.4, -10, 0.4, BO[2], 1); ln(-4, 1.4, 4, 1.2, BO[1], 1); ln(8, 0.6, 17, -0.6, BO[2], 1);
    var t = cur ? cur.time : 0, j, u, q = [-20.4, 20]; for (j = 0; j < 2; j++) { u = (t * 1.1 + j * 0.47) % 1; if (u < 0.55 && K.U[1] > 0.6) { var py = y + q[j] * w * s - 4 - u * u * 150; if (py > 1) C.px(x + q[j] * w * c, py, BO[4]); } }      // it drips from both corners
  }

  function std(o) { return mix({ h: [0, 16.6], n: [0.4, 27.4], b: -0.2, f: [2.6, 0], g: [-2.6, 0], a: [15, 21], s: 76, o: [5.6, 19.4], of: 0, fg: 1, r: -4 }, o || {}); }
  function glide(p, lean, s) { return V7[p].map(function (q, i) { var u = M.sin(i / V7[p].length * M.PI * 2); return { h: [0.4, 16.4 + 0.2 * u], n: [lean, 27.2 - lean * 0.2], b: -0.2, f: [2.4, 0], g: [-2.4, 0], a: [s < 90 ? 15 : 8.6, 21 + u * 0.4], s: s, o: [3.6, 17], fg: 1, r: -4 }; }); }
  G.body('cloister', {
    px: true, from: 'rival', poses: 'rival', scale: [1.42, 1.58], face: 40, shoulder: 6.6, hipw: 2.2, drop: 4, arm: [11, 11.4], leg: [13.6, 13.6], ankle: 2, blade: 42, head: [8, 1.6], manner: { level: 1, breath: 0.6 },
    armw: [3, 3, 2.4], legw: [3, 2.4, 2], bladeu: 2, cuff: false, live: live,
    mat: { arm: robeM, armF: robeM, glove: hand, gloveF: handB, leg: robeM, legF: robeM, boot: robeM, bootF: robeM }, solid: [5, 5, 3.6],
    over: { idle: [std(), std({ n: [0.4, 27.6] }), std({ n: [0.5, 27.6], r: -5 }), std({ n: [0.4, 27.3] })], walk: glide('walk', 1.6, 72), sprint: glide('sprint', 7.5, 152), stand: V7.stand.map(function () { return std(); }),
      dash: V7.dash.map(function (q, i) { var u = M.min(1, i * 0.6); return std({ h: [-1 - u * 2, 15.4 - u], n: [3 + 5 * u, 26 - 2 * u], b: 0.4 * u, a: [-3 - 4 * u, 18], s: 172, o: [6 + 4 * u, 18], f: [2, 0], g: [-5 - 3 * u, 0], r: -2 }); }) },
    cloth: [
      { id: 'robe', C: 15, N: 10, th: [5, 355], pin: 'neck', top: [2.8, 4], drop: 0.8, yoke: [5, 7.4, 3.4, 0.9], hem: [11.5, 12.5], len: function (th) { return 42 + 3 * (0.5 - 0.5 * M.cos(th * RAD)); }, mem: 0.07, air: 1.7, weight: 520, follow: 0.12, damp: 4, flutter: 0.7, col: robeCol, sub: 2 },
      { id: 'cord', chain: true, N: 8, len: 25, w: 3.6, dir: [0.02], ph: 0, air: 2, weight: 420, damp: 2, flutter: 0.8, mem: 0.02, at: function (K, o) { o[0] = K.hip[0] + K.F[0] * 5.4; o[1] = K.hip[1] + 1.6 + K.F[1] * 5.4; o[2] = 5; }, col: endCol, solid: false },
      { id: 'cord2', chain: true, N: 7, len: 18, w: 3, dir: [-0.05], ph: 2, air: 2.2, weight: 400, damp: 2, flutter: 0.8, mem: 0.02, at: function (K, o) { o[0] = K.hip[0] + K.F[0] * 3; o[1] = K.hip[1] + 1.6 + K.F[1] * 3; o[2] = 5; }, col: endCol, solid: false }],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, p = K.hip, U = K.U, F = K.F, w = 0.82 + 0.18 * M.abs(K.cos), back = K.cos < 0; C.next(); C.sheet(K.robe, -1);
      if (!near) { sleeve(K, false, 0); pole(K, B); } if (!K.off) sleeve(K, true, 0);
      C.next(); C.cap(K.neck[0] - U[0] * 4, K.neck[1] - U[1] * 4, 5.4, K.mid[0], K.mid[1], 5, robeM); C.cap(K.mid[0], K.mid[1], 5, p[0], p[1], 5.4, robeM); C.cap(p[0], p[1], 5.6, p[0] * 0.6 + (K.ft[0] + K.ftF[0]) * 0.2, M.max(5, p[1] * 0.35 + 1), 6, robeM);
      C.next(); C.sheet(K.robe, 1);
      if (!back) { C.next(); C.sheet(K.cord2, 0); C.next(); C.sheet(K.cord, 0); } C.next(); C.cap(p[0] - F[0] * 6.4 + U[0] * 2, p[1] - F[1] * 6.4 + U[1] * 2, 1.3, p[0] + F[0] * 6.4 + U[0] * 2, p[1] + F[1] * 6.4 + U[1] * 2, 1.5, CORD); if (!back) C.cap(p[0] + F[0] * 5 + U[0], p[1] + F[1] * 5 + U[1], 1.8, p[0] + F[0] * 5 + U[0], p[1] + F[1] * 5 + U[1], 1.8, CORD);
      if (near) sleeve(K, false, 1); if (K.off) sleeve(K, true, 1);
      C.next(); C.poly(NAPE, NI[0], K.head[0] - 0.6, K.head[1] + 1.4, M.atan2(U[1], U[0]) / RAD - 90, w, 1);
      G.visage.head(K, NI[0], BO[5], BO[4], BO[3], plain); roof(K, w);
      if (near) pole(K, B); if (K.off) sleeve(K, true, 2); if (near) sleeve(K, false, 2); cur = null;
    }
  });
  if (G.TWEAK && !G.TWEAK.cloister) G.TWEAK.cloister = {};

  // his own clips
  function clip(n, dur, o, his) { o.quiet = true; G.clip(n, dur, o); V7[n] = his; if (!U7[n]) U7[n] = U7.idle || U7.stand.slice(0, 1); }
  clip('cl_sweep', [240, 60, 90, 420], { contact: 2, snap: [0.5, 0, 0, 0.4], fast: 0.06 }, [
    { h: [-3, 12.4], n: [-2, 23.4], b: 0.6, f: [5, 0], g: [-6, 0], a: [-10, 17.4], s: 178, e: 1, o: [2, 19], fg: 1, r: -4 }, { h: [0, 12], n: [3, 22], b: -0.4, f: [5, 0], g: [-6, 0], a: [2, 16], s: 60, o: [6, 18], fg: 1, r: -6 },
    { h: [2, 11.6], n: [6, 21.4], b: -0.8, f: [6, 0], g: [-6, 0], a: [10, 16.4], s: 1, o: [7, 16.4], of: 1, r: -8 }, { h: [2, 11.8], n: [5, 21.6], b: -0.8, f: [6, 0], g: [-6, 0], a: [12, 18], s: 12, o: [8, 17], of: 1, r: -10 }]);
  clip('cl_plant', [500, 500], { loop: true, fast: 0.1 }, [{ h: [-3, 11.6], n: [0.6, 22], b: -0.6, f: [3, 0], g: [-6, 0], a: [6.6, 28], s: 90, o: [6.4, 23.4], of: 1, r: -10 }, { h: [-3.2, 11.2], n: [0.4, 21.4], b: -0.7, f: [3, 0], g: [-6, 0], a: [6.6, 27.6], s: 90, o: [6.4, 23], of: 1, r: -12 }]);
  clip('cl_offer', [900, 900], { loop: true, fast: 0.1 }, [{ h: [-1.6, 15], n: [2.6, 25], b: -0.8, f: [3, 0], g: [-3.6, 0], a: [5, 18.6], s: 187, o: [10, 17], of: 1, fg: 1, r: -16 }, { h: [-1.6, 14.8], n: [2.8, 24.6], b: -0.9, f: [3, 0], g: [-3.6, 0], a: [5.4, 18.4], s: 187, o: [10.4, 16.8], of: 1, fg: 1, r: -19 }]);
  clip('cl_sleeve', [700, 700], { loop: true, fast: 0.12 }, [{ h: [0, 16.2], n: [1.6, 26.8], b: -0.4, f: [3, 0], g: [-3, 0], a: [-6, 19], s: 96, o: [13.4, 27], oe: 1, of: 1, r: -12 }, { h: [0, 16], n: [1.8, 26.6], b: -0.4, f: [3, 0], g: [-3, 0], a: [-6, 19], s: 96, o: [13.6, 26.4], oe: 1, of: 1, r: -14 }]);
  clip('cl_unveil', [140, 90, 600], { contact: 1, snap: [0.4, 0, 0], fast: 0.06 }, [{ h: [0, 16], n: [1.8, 26.6], f: [3, 0], g: [-3, 0], a: [-6, 19], s: 96, o: [13.4, 25.4], oe: 1, of: 1, r: -14 }, { h: [-1, 16.6], n: [-0.6, 27.8], b: 0.6, f: [3, 0], g: [-3, 0], a: [-7, 19], s: 98, o: [9, 38], oe: 1, of: 1, r: 4 }, { h: [-1, 16.6], n: [-0.4, 27.6], b: 0.4, f: [3, 0], g: [-3, 0], a: [-7, 19], s: 98, o: [4, 37], oe: 1, of: 1, r: 2 }]);
  clip('cl_back', [900, 900], { loop: true, fast: 0.1 }, [std({ y: 150, a: [11, 24], s: 72, o: [6, 21], r: 4 }), std({ y: 150, a: [11, 24.4], s: 72, o: [6, 21], r: 5 })]);
  clip('cl_turn', [700, 500, 900], { fast: 0.1 }, [std({ y: 150, a: [10, 25], s: 90, o: [6, 21], r: 4 }), std({ y: 150, a: [4, 27], s: 140, o: [6, 21], r: 4 }), std({ y: 150, a: [-4, 25], s: 176, e: 1, o: [6, 21], r: 4 })]);
  clip('cl_bow', [360, 1400], { fast: 0.09 }, [std({ n: [3, 26], r: -14 }), { h: [-3, 15.4], n: [7, 21], b: -1.2, f: [3, 0], g: [-3, 0], a: [2, 17], s: 96, o: [6, 12], fg: 1, r: -44 }]);
  var sit = { h: [-3, 4.6], n: [-0.6, 15], b: -0.6, f: [8, 0], g: [-8, 0], a: [7, 6.6], s: 180, l: 0, o: [7.4, 6.8], of: 1, r: -14 };
  clip('cl_sit', [1100, 1100], { loop: true, fast: 0.12 }, [sit, mix(sit, { n: [-0.4, 14.6], r: -17 })]);
  clip('cl_tidy', [420, 380, 420, 380], { loop: true, fast: 0.14 }, [mix(sit, { n: [2, 14.4], a: [11, 7.4], o: [7, 5.4], r: -22 }), mix(sit, { n: [2.2, 14.2], a: [14, 8.4], o: [7, 5.6], r: -24 }), mix(sit, { n: [2, 14.4], a: [12, 5.4], o: [7, 5.4], r: -22 }), mix(sit, { n: [1.8, 14.6], a: [9.4, 6.4], o: [7, 5.2], r: -20 })]);
  clip('cl_reach', [900, 900], { loop: true, fast: 0.12 }, [mix(sit, { n: [2.4, 14.6], a: [11.4, 9.6], o: [8.4, 9.4], fg: 1, r: -16 }), mix(sit, { n: [2.6, 14.2], a: [11.4, 9.2], o: [8.6, 9], fg: 1, r: -19 })]);
  clip('cl_hang', [900, 900], { loop: true, fast: 0.09 }, [std({ y: 60, h: [0, 17], n: [0.6, 28.4], a: [8, 40], e: 1, s: 90, l: 0, o: [4, 19], r: 12 }), std({ y: 60, h: [0, 17], n: [0.6, 28.4], a: [8, 39.4], e: 1, s: 90, l: 0, o: [4, 19], r: 10 })]);
  clip('cl_sag', [1300, 1300], { loop: true, fast: 0.12 }, [mix(sit, { n: [3.4, 11.6], a: [9, 2.6], o: [-5, 2.6], of: 0, r: -44 }), mix(sit, { n: [3.6, 11.2], a: [9, 2.6], o: [-5, 2.6], of: 0, r: -47 })]);
})(globalThis.RIVAL = globalThis.RIVAL || {});
