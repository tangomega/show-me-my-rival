// SHOW ME MY RIVAL 2.0 - his body in the Icehouse ('ice'): a skater. Blades longer than his feet under both boots, the trunk almost lying forward, one coat tail that stands straight out behind him like a rudder, and an ice saw as long as his leg.
// He never stands: 'idle' is a slow curve in place, from one edge to the other. Every clip of 'rival' works; where he would stand upright this body leans him forward by itself (R.IceBody.lean 0..1, default 1: a move may set it, it goes back by itself).
// The tail answers his speed and his fall. His own clips, all quiet (no blow in them), feet at 0 0, he looks to +x:
//   ic_glide (loop)  long pushes, one leg far out behind         ic_low (loop)   deep on one edge, a hand on the ice, the saw stretched out behind        ic_tuck (loop)  a racer's crouch, both arms on his back
//   ic_spiral (loop) one leg straight up behind, arms wide, the trunk level       ic_spin (loop, one turn in 0.36 s)  upright and narrow, the saw held tight       ic_sit (loop, a turn in 0.44 s)  the same sitting, one leg out
//   ic_stop          thrown sideways, both blades across: spray      ic_axel          a jump with one and a half turns (0.6 s, use with k.hop)      ic_saw (loop)   on one knee, he saws the ice before him
//   ic_wait (loop)   on one knee, saw flat on the ice, both hands on it     ic_rim (loop)   hangs in the water by both arms: the ice is RIM = 24 above his feet (V.y = 24 puts it on the floor's row, V.sink = true)
//   ic_rim2 (loop)   the same, one hand stretched out to you      ic_flat (loop)  flat on his belly, arms and legs wide      ic_offer (loop)  gliding upright, the saw held out by its blade, handle to you
// R.IceBody.saw(g, x, y, deg, len, hue)   the saw by itself: x y its handle on the screen, deg 90 upright
(function (R) {
  'use strict';
  if (!R.Rig7 || !R.Rig7.visage) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, BO = P7.bone, CL = P7.cloth, ST = P7.steel, SN = P7.stone, V7 = G.POSE.rival, U7 = G.POSE.player, BLADE = 44, OPT = R.IceBody = { lean: 1 };

  // ------------------------------------------------------------------ the tail and the scarf: rows that follow each other, bent by his speed of a moment ago
  var HN = 20, now = { q: null, d: 1, up: 1 }, OLD = new Float32Array(64), LS = null;
  function live(P, s, a) {
    var q = s.tail, t = s.time, dt, vx, vy, i, k, x, y, w, c, sn, own = a.clip.slice(0, 3) === 'ic_' || a.clip === 'idle'; LS = s; for (i = 0; i < P.length; i++) OLD[i] = P[i];
    if (!q || s.first) { q = s.tail = { x: new Float32Array(HN), y: new Float32Array(HN), t: t, ax: a.x, ay: a.y, wx: 0, wy: 0, acc: 0 }; }
    dt = t - q.t; if (dt < 0 || dt > 0.2) dt = 0; if (dt > 0) {
      vx = (a.x - q.ax) / dt * (a.flip ? -1 : 1); vy = (a.y - q.ay) / dt; if (M.abs(a.x - q.ax) > 40) vx = 0; if (M.abs(a.y - q.ay) > 40) vy = 0; k = M.min(1, dt * 12); q.wx += (M.max(-1, M.min(1, vx / 220)) - q.wx) * k; q.wy += (M.max(-1.2, M.min(1.6, vy / 190)) - q.wy) * k;
      q.acc += dt; while (q.acc > 0.014) { q.acc -= 0.014; for (i = HN - 1; i > 0; i--) { q.x[i] = q.x[i - 1]; q.y[i] = q.y[i - 1]; } q.x[0] = q.wx; q.y[0] = q.wy; }
    }
    q.t = t; q.ax = a.x; q.ay = a.y; now.q = q; now.t = t;
    // the trunk goes forward, turned about the hip; hands and steel go with it
    w = own || P[23] > 40 ? 0 : OPT.lean * M.max(0, M.min(1, (P[3] - P[1] - 9) / 6)); if (OPT.lean < 1) OPT.lean = M.min(1, OPT.lean + dt * 0.8); if (w > 0) {
      c = M.cos(-0.42 * w); sn = M.sin(-0.42 * w); [[2, 1], [11, P[27] > 0.5 ? 0 : 0.6], [16, 0.6]].forEach(function (e) { x = P[e[0]] - P[0]; y = P[e[0] + 1] - P[1]; if (!e[1]) return; P[e[0]] += (x * c - y * sn - x) * e[1]; P[e[0] + 1] += (x * sn + y * c - y) * e[1]; }); P[0] -= 3 * w; P[1] -= 1.6 * w; P[2] -= 3 * w; P[3] -= 1.6 * w; P[20] += 14 * w; if (P[27] < 0.5) { P[25] = P[11]; P[26] = P[12]; }
    }
    if (a.clip !== 'ic_rim' && a.clip !== 'ic_rim2' && P[3] > 11) [1, 3, 6, 8, 12, 17, 26].forEach(function (j) { P[j] += 2.4; });      // he stands on steel
  }
  function stream(g, ax, ay, w0, w1, len, lift, amp, sp, ph) {
    var N = g.N, n = g.C, i, j, o, v, dx, dy, L, x = ax, y = ay, q = now.q, st = len / (N - 1), f, w, s, sv, t = now.t || 0;
    for (i = 0; i < N; i++) {
      v = i / (N - 1); f = M.min(HN - 1, v * 14) | 0; sv = q ? q.x[f] : 0; dx = -1 - 1.5 * M.min(0, sv); dy = lift - 0.32 * v * (1 - M.min(1, M.abs(sv) * 2)) + (q ? q.y[f] * 0.8 : 0); L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
      if (i) { x += dx * st; y += dy * st; } s = M.sin(t * sp - v * 4.4 + ph) * amp * v; w = (w0 + (w1 - w0) * v) / 2;
      for (j = 0; j < n; j++) { o = i * n + j; f = 1 - 2 * j / (n - 1); g.x[o] = x - dy * (f * w + s); g.y[o] = M.max(0.8, y + dx * -1 * (f * w + s)); g.z[o] = 0; g.x[o] = M.round(g.x[o] * C.D) / C.D; g.y[o] = M.round(g.y[o] * C.D) / C.D; }
    }
  }
  function tailCol(U, V, T, inner) { if (V > 0.62 && M.abs(U - 0.46) < (V - 0.62) * 0.6 || V > 0.9 && U > 0.75) return 0; return U > 0.8 && V > 0.08 && V < 0.8 ? BO[2] : U > 0.34 && U < 0.42 && V > 0.2 ? SN[1] : NI[0]; }
  function redCol(U, V, T, inner) { return V > 0.86 && M.abs(U - 0.5) < (V - 0.86) * 3 ? 0 : U > 0.62 ? CL[2] : CL[4]; }
  var TAIL = C.grid(6, 11, { col: tailCol, sub: 2 }), RED = C.grid(3, 11, { col: redCol, sub: 2 }), RED2 = C.grid(3, 8, { col: redCol, sub: 2 });

  // ------------------------------------------------------------------ steel
  function saw(K) {                                                  // a straight back, big teeth below, a bar for two hands at its end
    var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1], L = K.L, i, u = c >= 0 ? -1 : 1, nx = -s * u, ny = c * u, w; if (L < 3) return; C.next();
    for (i = 3; i < L; i += 0.5) { w = i > L - 5 ? 4.4 * (L - i) / 5 : 4.4; C.line(x + c * i, y + s * i, x + c * i + nx * w, y + s * i + ny * w, ST[0], 2); } C.line(x + c * 3, y + s * 3, x + c * (L - 1), y + s * (L - 1), ST[0], 2); C.line(x + c * 4 + nx * 1.6, y + s * 4 + ny * 1.6, x + c * (L - 6) + nx * 1.6, y + s * (L - 6) + ny * 1.6, ST[5], 1);
    for (i = 6; i < L - 5; i += 4.6) C.poly([0, 0, 4, 0, 0.6, 3.6], ST[0], x + c * i + nx * 4, y + s * i + ny * 4, K.s, 1, u < 0 ? -1 : 1);
    C.next(); C.line(x - c * 4, y - s * 4, x + c * 4, y + s * 4, NI[0], 2); C.line(x - c * 4 + s * 3.4, y - s * 4 - c * 3.4, x - c * 4 - s * 3.4, y - s * 4 + c * 3.4, BO[1], 2);
  }
  function runner(K, far) {                                          // the blade under a boot, curled up before the toes
    var f = far ? K.ftF : K.ft, k = far ? K.knF : K.kn, y = f[1] - 1.6, a = 0, c, s, x = f[0], fl = f[1] > 4.4; if (fl) { a = M.atan2(k[1] - f[1], k[0] - f[0]) - M.PI / 2; a = M.max(-1.7, M.min(1.7, a)) * M.max(0.2, M.min(1, (f[1] - 3) / 9)); } if (K.cos < 0 && !fl) a = 0; c = M.cos(a); s = M.sin(a);
    function at(u, v) { return [x + u * c - v * s, y + u * s + v * c + (fl ? -0.4 : 0)]; } var p = at(-9, 0), q = at(9, 0), e = at(12.4, 3.2), m = at(-3, 2), n = at(4, 2), b; C.next(); b = at(-4, 0); C.line(m[0], m[1], b[0], b[1], ST[1], 2); b = at(5, 0); C.line(n[0], n[1], b[0], b[1], ST[1], 2);
    C.line(p[0], p[1], q[0], q[1], far ? ST[2] : ST[0], 2); C.line(q[0], q[1], e[0], e[1], far ? ST[2] : ST[0], 2); p = at(-8, 0.9); q = at(8, 0.9); C.line(p[0], p[1], q[0], q[1], ST[5], 1);
  }

  // ------------------------------------------------------------------ the body: tight black wool, a belt of bone, bandaged hands
  var wool = mat([NI[0], NI[0], NI[1]], 0, 3), wool2 = mat([NI[0], NI[0], BO[1]], 0, 3), hide = mat([BO[0], BO[1], BO[3]], 0, 3), hideF = mat([NI[0], BO[0], BO[1]], 0, 3), SCARF = mat([CL[2], CL[3], CL[4]], 0, 3);
  function torso(K) { var h = K.hip, m = K.mid, n = K.neck, U = K.U; C.next(); C.cap(m[0], m[1], 4, h[0], h[1], 3.8, wool); C.cap(n[0] - U[0] * 4.6, n[1] - U[1] * 4.6, 5, m[0], m[1], 4, wool); C.next(); C.line(h[0] - U[1] * 4 + U[0] * 2, h[1] + U[0] * 4 + U[1] * 2, h[0] + U[1] * 4 + U[0] * 2, h[1] - U[0] * 4 + U[1] * 2, BO[2], 2); }
  function wrap(K) { var n = K.neck, U = K.U, F = K.F; C.next(); C.cap(n[0] - F[0] * 2.6 + U[0] * 1, n[1] - F[1] * 2.6 + U[1] * 1, 2, n[0] + F[0] * 2.4 + U[0] * 0.8, n[1] + F[1] * 2.4 + U[1] * 0.8, 2.3, SCARF); }
  // the mask: two cuts drawn back by the wind, a cap that ends in one point behind
  function face(D) { var v = G.visage, V = v.V, t = V.t, c = V.c, e = V.e, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t)); v.row(c - n - t, e - t, n >> 1, NI[0], t); v.row(c - n - t + (n >> 1), e, n - (n >> 1), NI[0], t); if (!V.side) { v.row(c + t, e, k >> 1, NI[0], t); v.row(c + t + (k >> 1), e - t, k - (k >> 1), NI[0], t); } }
  function cap(K) { var d = C.near(0, 40 + K.look), m = M.abs(d) > 104 ? -1 : 1; C.next(); C.poly([1.6, 6.8, 4, 5, 4, 3.8, -1.6, 4, -3.4, 0.6, -5.4, 0.2, -8, 1.4, -14, 5.4, -7, 5.6, -3, 7.2], NI[0], K.head[0], K.head[1], K.r, m); }

  function wind(q, i) { var r = {}, k; for (k in q) r[k] = q[k]; r.a = [[9, 22], [-4, 27], [-13, 30], [-13, 30.6], [-13, 30.2]][i] || q.a; r.s = [40, 110, 160, 156, 158][i] || q.s; if (i > 1) r.e = 1; return r; }
  var IDLE = [      // the slow curve: weight on one long edge, over, and on the other
    { h: [-5, 13.4], n: [7.6, 18.8], b: 1.2, f: [3.4, 0], g: [-13, 2.6], a: [-9, 17], s: 190, o: [9, 11], oe: -1, of: 1, r: -4 }, { h: [-3.6, 12.2], n: [8.8, 17], b: 1.4, f: [2, 0], g: [-10, 0.6], a: [-7.6, 15.8], s: 194, o: [12, 10], of: 1, r: -2 },
    { h: [-5, 13], n: [7.6, 18.6], b: 1.2, f: [-9.6, 0.4], g: [4, 0], a: [-9.4, 17.6], s: 188, o: [4, 9.4], of: 1, r: -5 }, { h: [-5.6, 13.8], n: [7, 19.6], b: 1, f: [-7, 0], g: [3.4, 0], a: [-10, 18.6], s: 184, o: [6, 10.4], of: 1, r: -7 }];
  function clip(n, dur, o, his) { o.quiet = true; G.clip(n, dur, o); V7[n] = his; if (!U7[n]) U7[n] = U7.idle || U7.stand.slice(0, 1); }
  function turned(p, n, f) { var r = [], i, q, k; for (i = 0; i < n; i++) { q = {}; for (k in p) q[k] = p[k]; q.y = 360 * i / n; if (f) f(q, i); r.push(q); } return r; }
  clip('ic_glide', [300, 200, 300, 200], { loop: true, fast: 0.16 }, [
    { h: [-3, 12.6], n: [9, 18.4], b: 1.4, f: [5, 0], g: [-19, 3.6], a: [-8, 21], e: 1, s: 172, o: [12, 9], of: 1, r: -6 }, { h: [-4, 12], n: [8, 18], b: 1.4, f: [2, 0], g: [-6, 2], a: [-6, 17], s: 186, o: [7, 9], of: 1, r: -4 },
    { h: [-3, 12.6], n: [9, 18.4], b: 1.4, f: [-19, 3.6], g: [5, 0], a: [6, 10], s: 204, o: [-6, 18], oe: 1, r: -6 }, { h: [-4, 12], n: [8, 18], b: 1.4, f: [-6, 2], g: [2, 0], a: [-2, 13], s: 194, o: [3, 11], r: -4 }]);
  clip('ic_low', [700, 700], { loop: true, fast: 0.1 }, [
    { h: [-6, 6.6], n: [6, 11], b: 1.6, f: [9, 0], g: [-22, 0], a: [-12, 17], e: 1, s: 166, o: [13, 1.4], of: 1, fg: 1, r: -8 }, { h: [-6.2, 6.2], n: [6, 10.4], b: 1.6, f: [9, 0], g: [-22, 0], a: [-12, 16.4], e: 1, s: 168, o: [13, 1.4], of: 1, fg: 1, r: -10 }]);
  clip('ic_tuck', [260, 260], { loop: true, fast: 0.1 }, [{ h: [-6, 10], n: [6.4, 14.4], b: 1.8, f: [4, 0], g: [-6, 0], a: [-9, 15.4], s: 182, o: [-7, 14.4], r: -12 }, { h: [-6, 9.6], n: [6.6, 14], b: 1.8, f: [2.6, 0], g: [-4.4, 0], a: [-9, 15], s: 182, o: [-7, 14], r: -12 }]);
  clip('ic_spiral', [800, 800], { loop: true, fast: 0.14 }, [{ h: [-1, 16], n: [10, 19.6], b: 2.4, f: [0, 0], g: [-17, 28], k: [1, 1], a: [18, 24], s: 24, o: [2, 30], oe: 1, fg: 1, r: -18 }, { h: [-1, 15.8], n: [10, 19.2], b: 2.4, f: [0, 0], g: [-17.6, 28.8], k: [1, 1], a: [18, 23.4], s: 20, o: [1.4, 30], oe: 1, fg: 1, r: -20 }]);
  clip('ic_spin', [45, 45, 45, 45, 45, 45, 45, 45], { loop: true, fast: 0.01 }, turned({ h: [0, 16.2], n: [0.2, 28], f: [1, 0], g: [-1, 2.4], a: [4, 24], s: 88, o: [3, 21], of: 1, r: 0 }, 8));
  clip('ic_sit', [55, 55, 55, 55, 55, 55, 55, 55], { loop: true, fast: 0.01 }, turned({ h: [-3, 6], n: [2.4, 15], b: -1, f: [0, 0], g: [15, 4.4], a: [12, 12], s: 0, o: [11, 9], of: 1, r: -8 }, 8, function (q, i) { q.s = i > 2 && i < 7 ? 180 : 0; q.g = [15 * M.cos(i / 8 * 6.283), 4.4]; }));
  clip('ic_stop', [70, 160, 260], { contact: 1, snap: [0.4, 0, 0], fast: 0.03 }, [{ h: [-3, 12.6], n: [4, 22], f: [6, 0], g: [-7, 0], a: [-8, 18], s: 176, o: [9, 18], r: -4 }, { h: [-7, 9], n: [-13, 19], b: 0.6, f: [9, 0], g: [2, 0], a: [-20, 25], e: 1, s: 150, o: [-2, 24], oe: 1, fg: 1, r: -6 }, { h: [-5, 11], n: [-7.4, 21.8], b: 0.4, f: [7, 0], g: [-2, 0], a: [-16, 20], s: 170, o: [2, 21], fg: 1, r: -4 }]);
  clip('ic_axel', [100, 80, 80, 80, 80, 180], { fast: 0.02 }, [0, 90, 200, 320, 440, 540].map(function (y, i) { return i === 0 ? { h: [0, 12], n: [5, 22], f: [4, 0], g: [-10, 4], a: [-9, 14], s: 200, o: [-6, 15], r: 4, y: 0 } : i === 5 ? { h: [0, 12], n: [4, 22], f: [0, 0], g: [-14, 6], a: [-12, 22], s: 170, o: [12, 20], fg: 1, r: -4, y: 360 } : { h: [0, 16], n: [0, 27.6], f: [1.4, 3], g: [-1, 4.4], a: [4, 23], s: 88, o: [3, 20], of: 1, y: y * 360 / 540 }; }));
  clip('ic_saw', [240, 200], { loop: true, fast: 0.1 }, [{ h: [-6, 9.4], n: [2.4, 19], b: -1, f: [6, 0], g: [-13, 0], a: [7, 19], s: -62, o: [6, 16.4], of: 1, l: 17, r: -26 }, { h: [-6, 7.6], n: [4.4, 15.6], b: -1.4, f: [6, 0], g: [-13, 0], a: [10, 12], s: -62, o: [9, 10], of: 1, l: 11, r: -30 }]);
  clip('ic_wait', [900, 900], { loop: true, fast: 0.12 }, [{ h: [-5, 7.4], n: [3, 15.8], b: -1, f: [6, 0], g: [-12, 0], a: [9, 3.4], s: 0, o: [6, 3], of: 1, r: -18 }, { h: [-5, 7.2], n: [3.2, 15.2], b: -1.2, f: [6, 0], g: [-12, 0], a: [9, 3.4], s: 0, o: [6, 3], of: 1, r: -22 }]);
  var RIM = [{ h: [-3, 4], n: [0, 15], b: 0.4, f: [-5, -2], g: [2, -3], a: [10, 16], l: 0, s: 0, o: [12, 15.8], of: 1, fg: 1, r: 4 }, { h: [-3.4, 3.4], n: [-0.2, 14.4], b: 0.6, f: [-2, -3], g: [-6, -2], a: [10, 16], l: 0, s: 0, o: [12, 15.8], of: 1, fg: 1, r: 8 }];
  clip('ic_rim', [700, 700], { loop: true, fast: 0.1 }, RIM); clip('ic_rim2', [700, 700], { loop: true, fast: 0.16 }, RIM.map(function (p, i) { var q = {}, k; for (k in p) q[k] = p[k]; q.o = [17, 23 + i * 0.7]; q.oe = 1; q.r = 14; return q; }));
  clip('ic_flat', [900, 900], { loop: true, fast: 0.1 }, [{ h: [-4, 3], n: [8, 3.6], b: 0.6, f: [-20, 0.4], g: [-17, 3], a: [18, 1.4], s: 10, o: [16, 1.4], of: 1, fg: 1, r: -58 }, { h: [-4, 3], n: [8, 4.2], b: 1, f: [-20, 0.4], g: [-17, 2.4], a: [18, 1.4], s: 10, o: [16, 1.4], of: 1, fg: 1, r: -48 }]);
  clip('ic_offer', [900, 900], { loop: true, fast: 0.12 }, [{ h: [-2, 15], n: [2, 26], b: -0.4, f: [4, 0], g: [-7, 0], a: [15, 21], s: 184, l: 15, o: [-5, 14], r: -8 }, { h: [-2, 14.8], n: [2.2, 25.6], b: -0.4, f: [4, 0], g: [-7, 0], a: [15, 20.6], s: 184, l: 15, o: [-5, 14], r: -10 }]);

  G.body('ice', {
    px: true, from: 'rival', poses: 'rival', scale: [1.42, 1.58], face: 40, shoulder: 6, hipw: 2.4, drop: 3, arm: [11, 11.4], leg: [14.4, 14.4], ankle: 2, blade: BLADE, head: [7.8, 1.4], manner: { level: 0 },
    armw: [2.6, 2.1, 1.7], legw: [3.6, 2.6, 2], bladeu: 2, cuff: false, live: live, solid: [4.8, 4.2, 3.2],
    mat: { arm: wool2, armF: wool, glove: hide, gloveF: hideF, leg: wool2, legF: wool, boot: wool, bootF: wool },
    over: { idle: IDLE, tell_S: V7.tell_S.map(wind) }, cloth: [],
    draw: function (C, K) {
      if (LS) { for (var i = 0; i < LS.P.length; i++) LS.P[i] = OLD[i]; LS = null; }
      var B = this, near = K.swN && !K.sb, n = K.neck, h = K.hip, side = K.cos < -0.2 ? -1 : 1, spin = K.clip === 'ic_spin' || K.clip === 'ic_sit' || K.clip === 'ic_axel';
      stream(TAIL, h[0] - 1.5, h[1] + 3, 7.6, 8.6, spin ? 26 : 43, 0.14, 1.5, 5, 0); stream(RED, n[0] - K.F[0] * 2.4, n[1] + 1.4, 3, 4.6, 34, 0.26, 3.2, 8, 1.2); stream(RED2, n[0] - K.F[0] * 2, n[1] + 0.4, 3, 4, 21, 0.02, 3, 9.4, 3);
      if (side < 0) [TAIL, RED, RED2].forEach(function (g, j) { for (var i = 0, x = j ? n[0] : h[0]; i < g.x.length; i++) g.x[i] = 2 * x - g.x[i]; });      // his back is to you: it stands out on the other side
      C.next(); C.sheet(RED2, 0); C.next(); C.sheet(TAIL, 0); C.next(); C.sheet(RED, 0);
      if (!near) { C.arm(K, B, false, 0); saw(K); } if (!K.off) C.arm(K, B, true, 0);
      C.leg(K, B, true); runner(K, true); C.leg(K, B, false); runner(K, false); torso(K);
      if (near) C.arm(K, B, false, 1); if (K.off) C.arm(K, B, true, 1); wrap(K);
      if (near && K.clip === 'tell_S') { saw(K); C.arm(K, B, false, 2); near = false; }
      G.visage.head(K, NI[0], BO[5], BO[4], BO[2], face); cap(K);
      if (near) saw(K); if (K.off) C.arm(K, B, true, 2); if (near) C.arm(K, B, false, 2);
    }
  });

  OPT.saw = function (g, x, y, deg, len, hue) {
    var m = R.Grit.stain.HUES[hue || 0], f = R.Grit.kit.fill, c = M.cos(deg * RAD), s = -M.sin(deg * RAD), L = len === undefined ? BLADE : len, i, k, w; x = M.round(x); y = M.round(y);
    for (i = 3; i < L; i += 0.6) { w = i > L - 5 ? L - i : 5; for (k = 0; k < w; k++) f(g, m[k === 2 ? 6 : 0], x + c * i - s * k, y + s * i + c * k, 1, 1); if (i < L - 5 && i % 5 < 3) for (k = 0; k < 3 - i % 5; k++) f(g, m[0], x + c * i - s * (w + k), y + s * i + c * (w + k), 1, 1); }
    for (i = -4; i < 4; i += 0.6) f(g, m[0], x + c * i - 1, y + s * i - 1, 3, 3); for (i = -5; i < 6; i += 0.6) f(g, m[0], x - c * 4 - s * i, y - s * 4 + c * i, 2, 2);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
