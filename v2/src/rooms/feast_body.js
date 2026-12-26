// SHOW ME MY RIVAL 2.0 - the Feast, his two bodies on the rig (v2/show/art/rig7.js, ART7.md "Bodies"). One idea, two sizes.
//   'feast'   the host. A coat as wide as a door hangs open on a glass bottle; the mask hangs before its neck, the red scarf is his bib. Long arms, a carving knife (blade 40)
//             and a long fork with two prongs. He SITS IN EVERY CLIP: the shared clips are taken over from the first game (chest, arms and steel move as there, the hips stay in the
//             chair) and the chair rocks with him (feast_place.js). What is in the bottle is his health: dark, and it swings half a second late
//   'feast2'  what was in the chair: no higher than you, the same coat too long for him, the same mask too large, knife and fork as long as he is. All shared clips, on his feet
// His own clips, for both bodies (contact frame c). Seated reach is measured from V.x
//   carve    6  c 3   the knife goes up behind the chair's back, all the way over, down along the cloth           point at 86, on the table
//   sweep    6  c 3   the knife flat across the table from behind, right through                                   point at 84, 16 high
//   spear    6  c 3   the fork, drawn back past his ear, and out                                                   prongs at 84, 26 high
//   pin      5  c 2   the fork straight down in front of him: what is under it stays there                         prongs at 46, on the table, holds the last frame
//   pullup   6  c 3   both hands go down to the cloth, take it, and drag it to his chest                           hands at 44 -> 14
//   cross    5  c 1   knife and fork crossed before him: he catches what comes; holds                              crossing at 34, 44 high
//   offer    5  -     the open hand comes out, palm up, the knife behind the back; holds                           hand at 48, 34 high
//   drink    6  -     he tips himself back and all that is in him runs to the neck, and back
//   wipe 6, tap 6, listen 5, point 5   between blows
// R.Art.feastHost = { level: 0..1 how full he is }
(function (R) {
  'use strict';
  R.FeastKit = R.FeastKit || {};                                      // filled in feast_place.js; made here because this file is the first of the room
  if (!R.Rig7 || !R.Rig7.visage) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, V7 = G.POSE.rival, CL = P7.cloth, BO = P7.bone, NI = P7.night, ST = P7.steel, SO = P7.stone;
  var OPT = R.Art.feastHost = { level: 0.92 }, INK = NI[0], BIG = true, Z = 1, NOW = null;
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ================================================================ parts. The body's own frame: y up from the hip along the spine, x ahead
  var TX = 0, TY = 0, TA = 0, FX = 1, Q0 = [0, 0], Q1 = [0, 0];
  function at(x, y, o) { var c = M.cos(TA * RAD), s = M.sin(TA * RAD); o[0] = TX + x * c - y * s; o[1] = TY + x * s + y * c; return o; }
  function frame(K) { TX = K.hip[0]; TY = K.hip[1]; TA = M.atan2(K.neck[1] - K.hip[1], K.neck[0] - K.hip[0]) / RAD - 90; FX = K.cos < 0 ? -1 : 1; Z = BIG ? 1 : 0.5; }
  // ---------------------------------------------------------------- the bottle
  var BOT = [-9.6, -5, 9.6, -5, 11, -2, 11, 13, 9, 19, 4.4, 23, 3.2, 26, 2.7, 43, 3.9, 43, 3.9, 46.4, -3.9, 46.4, -3.9, 43, -2.7, 43, -3.2, 26, -4.4, 23, -9, 19, -11, 13, -11, -2], LV = 10, SL = 0, WA = 0;
  function half(y) { return y < -2 ? 9.6 + (y + 5) * 0.46 : y < 13 ? 11 : y < 19 ? 11 - (y - 13) * 0.34 : y < 23 ? 9 - (y - 19) * 1.15 : y < 26 ? 4.4 - (y - 23) * 0.4 : y < 43 ? 2.9 : 3.9; }
  function botSh(x, y) {                                               // edges and one long light: glass. Above what is in it one looks through
    var w = half(y), a = M.abs(x), up = x * WA + y, t; if (y > 24) return y > 43 ? (x < -1 ? BO[3] : ST[1]) : x < -1.4 ? BO[3] : INK; if (a > w - 1.5 || y < -3.6) return BO[5]; if (x < -w + 5 && x > -w + 2.6 && y > -1 && y < 17) return BO[5]; if (x > w - 3.4 && x < w - 2 && y > 2 && y < 9) return BO[4];
    t = LV + SL * x; if (up < t) return up > t - 1.6 ? BO[5] : INK; return (x + y * 0.6 + 40) % 7 < 3 ? BO[4] : ST[3];
  }
  // it lies level whatever he does, and swings: a surface on a spring, half a second behind him
  function swing(s, K, a) {
    var q = s.wine || (s.wine = { t: s.time, a: 0, v: 0, hx: 0, vx: 0, l: OPT.level }), dt = s.time - q.t, x = (a.flip ? -1 : 1) * a.x + K.hip[0] * 0.5 + K.neck[0] * 0.5, v; q.t = s.time; if (!(dt > 0) || dt > 0.2) { q.hx = x; return q; }
    v = (x - q.hx) / dt; q.hx = x; q.v += (-(v - q.vx) * 0.034 - q.a * 38 * dt - q.v * 2.2 * dt); q.vx = v; q.a = cl(q.a + q.v * dt, -1.1, 1.1); q.l += (OPT.level - q.l) * M.min(1, dt * 1.6); return q;
  }
  function bottle(K) {
    var q = NOW && NOW.wine; LV = -3 + 20 * (q ? q.l : OPT.level); SL = q ? cl(q.a, -0.9, 0.9) : 0; WA = M.sin(cl(TA, -50, 50) * RAD) * FX; 
    at((BIG ? 5 : 2) * FX, 0, Q0); C.next(); C.poly(BOT, botSh, Q0[0], Q0[1], TA, (BIG ? 0.98 : 0.62) * FX, BIG ? 0.98 : 0.6);
  }
  // ---------------------------------------------------------------- the coat: a hump of shoulders, a collar that stands up, and cloth
  var HUMP = [-17, 8, -20, 16, -20, 23, -16, 29, -9, 32.6, 0, 33.6, 9, 32, 15, 28, 17, 21, 14, 16, 0, 14], COLL = [-9, 24, -11.4, 33, -12, 42, -7, 38, 0, 35.4, 7, 37, 11, 40, 10.4, 32, 8, 26, 0, 29];
  function humpSh(x, y) { return y > 28 - M.abs(x) * 0.18 && x < 4 ? SO[4] : (x * 0.8 + y) % 7 < 1.2 && x < -3 ? SO[4] : INK; }
  function collSh(x, y) { return x < -8 && y > 34 ? SO[4] : INK; }
  function hump(K) { C.next(); C.poly(HUMP, humpSh, TX, TY, TA, FX * Z, Z); }
  function collar(K) { C.next(); C.poly(COLL, collSh, TX, TY, TA, FX * Z, Z); }
  var COATF = C.folds([0, 1, 0.07, 0, 0.16, 1, 0.24, 0, 0.34, 1, 0.42, 0, 0.55, 1, 0.63, 0, 0.74, 1, 0.82, 0, 0.93, 1]);
  var RAG = new Float32Array(129); (function () { var p = [0, 0.02, 0.09, 0.12, 0.16, 0.02, 0.3, 0.2, 0.36, 0.03, 0.5, 0.1, 0.58, 0.01, 0.7, 0.22, 0.78, 0.04, 0.9, 0.14, 1, 0.02], i, k = 0, u; for (i = 0; i < 129; i++) { u = i / 128; while (k + 4 < p.length && p[k + 2] < u) k += 2; RAG[i] = p[k + 1] + (p[k + 3] - p[k + 1]) * (u - p[k]) / (p[k + 2] - p[k]); } })();
  function coatCol(U, V, T, inner) { if (V > 1 - RAG[U * 128 & 127]) return 0; if (inner) return U < 0.1 || U > 0.9 ? SO[4] : INK; if (U < 0.035 || U > 0.965) return SO[5]; return COATF(U) && V > 0.16 ? SO[V > 0.5 ? 4 : 3] : INK; }
  // ---------------------------------------------------------------- the bib: his scarf, tucked in under the mask
  function none() { return 0; }
  var BP = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], BC = [0, 0, 0], NAP = [-3, -1.4, 3, -1.4, 3.4, 1.6, -3.4, 1.6];
  function bib(K) {                                                    // two corners at the shoulders of the glass, one that swings
    var q = K.bib, n = q.C * (q.N - 1), w = BIG ? 10.6 : 6, y = BIG ? 23 : 13, x = (BIG ? 5 : 2) * FX, ex = (q.x[n] + q.x[n + 1]) / 2, ey = (q.y[n] + q.y[n + 1]) / 2, m = q.C * (q.N >> 1), mx = (q.x[m] + q.x[m + 1]) / 2, my = (q.y[m] + q.y[m + 1]) / 2;
    at(x - w, y - 3, Q0); BP[0] = Q0[0]; BP[1] = Q0[1]; at(x, y + 2, Q0); BP[2] = Q0[0]; BP[3] = Q0[1]; at(x + w, y - 2, Q0); BP[4] = Q0[0]; BP[5] = Q0[1]; BP[6] = mx + w * 0.62; BP[7] = my; BP[8] = ex; BP[9] = ey; BP[10] = mx - w * 0.62; BP[11] = my;
    BC[0] = mx; BC[1] = my; C.next(); C.poly(BP, bibSh, 0, 0, 0); at(x, y + 1, Q0); C.next(); C.poly(NAP, CL[3], Q0[0], Q0[1], TA, BIG ? 1.5 : 0.9, BIG ? 1.3 : 0.9);
  }
  function bibSh(x, y) { var u = (x - BC[0]) * FX, v = y - BC[1]; return M.abs(u + 3 + v * 0.1) < 0.8 || M.abs(u - 4 - v * 0.12) < 0.8 ? CL[2] : u > 6 ? CL[3] : CL[4]; }
  function bibAt(K, o) { frameOnly(K); at((BIG ? 5 : 2) * FX, BIG ? 25 : 13, o); o[2] = 6; }
  function endAt(K, o) { frameOnly(K); at((BIG ? -7 : -4) * FX, BIG ? 28 : 14, o); o[2] = -2; }
  function frameOnly(K) { TX = K.hip[0]; TY = K.hip[1]; TA = M.atan2(K.neck[1] - K.hip[1], K.neck[0] - K.hip[0]) / RAD - 90; FX = K.cos < 0 ? -1 : 1; }
  function endCol(U, V, T, inner) { return V > 0.82 && M.abs(U - 0.5) < (V - 0.82) * 2.4 ? 0 : inner ? CL[2] : V > 0.5 && V < 0.66 ? CL[3] : CL[4]; }
  // ---------------------------------------------------------------- the mask: it hangs on a string before the neck of the bottle, and swings a little late, too
  var PROF = [2.9, 4, 4.7, 5, 5, 4.9, 4.6, 4.2, 3.5, 2.6, 1.5], MB = new Uint8Array(40 * 48);
  function mask(K) {
    var yaw = C.near(0, (BIG ? 30 : 29) + K.look), D = C.D, k = BIG ? 1.24 : 1.02, a = C.step(K.r * 0.8 + TA * 0.4, 8), s = M.sin(yaw * RAD), r = a * RAD, m = yaw < 0 ? -1 : 1, side = M.abs(yaw) > 62, w = M.round((side ? 7.4 : 10) * k * D), h = M.round(14 * k * D), t = M.max(1, M.round(0.7 * k * D)), x, y, l, q, c, e, n, hx = K.head[0], hy = K.head[1];
    if (M.abs(yaw) > 108) return; w = M.min(39, w); h = M.min(47, h);
    for (y = 0; y < h; y++) { l = PROF[M.min(10, y / h * 11 | 0)] * (side ? 0.76 : 1) * k * D; for (x = 0; x < w; x++) { q = x + 0.5 - w / 2; if (m < 0) q = -q; MB[y * w + x] = M.abs(q) > l ? 0 : q < -l + t || y >= h - t ? BO[2] : q < -l + 2 * t && y > h * 0.4 ? BO[3] : BO[5]; } }
    c = M.floor(w / 2 + m * (side ? 1.6 : 1.5) * k * D); e = M.round(h * 0.4); n = M.round(2.8 * k * D);
    function row(x0, y0, n0, col, th) { var i, j, X; for (j = 0; j < th; j++) for (i = 0; i < n0; i++) { X = m > 0 ? x0 + i : 2 * c - x0 - i; if (X >= 0 && X < w && y0 + j < h && MB[(y0 + j) * w + X]) MB[(y0 + j) * w + X] = col; } }
    row(c - n - t, e, n, INK, t); row(c - n - 2 * t, e + t, 2 * t, INK, t); if (!side) { row(c + t, e, n - (m > 0 ? 0 : 0), INK, t); row(c + n, e + t, t, INK, t); } row(c, e + 2 * t, t, BO[3], M.round(1.8 * k * D)); row(c - M.round(1.4 * k * D), M.round(h * 0.75), M.round(3 * k * D), BO[1], t);
    if (BIG) row(c + 2 * t, 0, t, INK, M.round(h * 0.2));                                          // one crack, from the string
    C.next(); C.line(hx - 3 * k, hy + 7 * k, K.neck[0] - 5 * Z, K.neck[1] + 3 * Z, BO[1], 1); C.stamp(MB, w, h, hx + s * M.cos(r), hy + s * M.sin(r), a);
  }
  // ---------------------------------------------------------------- arms: a sleeve wide enough for two, a napkin for a cuff, a white glove
  var slv = mat([INK, INK, SO[4]], 0, 3), slvF = mat([INK, INK, SO[3]], 0, 3), glo = mat([BO[2], BO[5], BO[5]], 0, 3), gloF = mat([BO[2], BO[4], BO[5]], 0, 3);
  function arm(K, far, what) {
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1, a = M.atan2(dy, dx) / RAD, k = BIG ? 1 : 0.62; dx /= L; dy /= L;
    if (what !== 2) { C.next(); C.cap(s[0], s[1], 5.8 * k, e[0], e[1], 4.4 * k, far ? slvF : slv); } if (what === 1) return;
    C.next(); C.cap(e[0], e[1], 4.4 * k, h[0] - dx * 5 * k, h[1] - dy * 5 * k, 5.2 * k, far ? slvF : slv); C.next(); C.cap(h[0] - dx * 4 * k, h[1] - dy * 4 * k, 3.4 * k, h[0] - dx * 2.6 * k, h[1] - dy * 2.6 * k, 3 * k, far ? gloF : glo);
    if (far && K.fg > 0.5) { C.next(); C.hand(h[0], h[1], a, gloF, true, 0); C.line(h[0], h[1], h[0] + dx * 6 * k - dy * 2, h[1] + dy * 6 * k + dx * 2, BO[5], 2); return; }
    C.next(); C.cap(h[0], h[1], 2.7 * k, h[0] + dx * 1.6 * k, h[1] + dy * 1.6 * k, 2.6 * k, far ? gloF : glo);
  }
  // ---------------------------------------------------------------- the carving knife and the fork
  var KNIFE = [1, -3.6, 16, -3.6, 30, -2, 42, 2.4, 30, 2, 1, 2], HAFT = [-10, -1.5, 1, -2, 1, 2, -9, 2];
  function knifeSh(x, y) { return x < 2.4 ? INK : y > 0.6 && x < 30 ? ST[2] : BO[5]; }
  function knife(K) { var k = K.L / 40, f = M.cos(K.s * RAD) < 0 ? -1 : 1; if (K.L < 2) return; C.next(); C.poly(HAFT, INK, K.grip[0], K.grip[1], K.s, 0.8, 0.9 * f); C.next(); C.poly(KNIFE, knifeSh, K.grip[0], K.grip[1], K.s, k, (BIG ? 1.1 : 0.9) * f); }
  var FA = 60;
  function forkAngle(K) { var a = M.atan2(K.handF[1] - K.elF[1], K.handF[0] - K.elF[0]) / RAD; return K.u[2] > 0.5 ? K.u[0] : a + K.u[0]; }
  function fork(K) {                                                   // u: [angle, 1 no fork, 1 the angle is the world's and not the arm's]
    var a, c, s, x = K.handF[0], y = K.handF[1], k = BIG ? 1 : 0.62; if (K.u[1] > 0.5) return; a = FA = C.step(forkAngle(K), 5); c = M.cos(a * RAD); s = M.sin(a * RAD);
    C.next(); C.cap(x - c * 12 * k, y - s * 12 * k, 1.1, x + c * 32 * k, y + s * 32 * k, 0.9, STEEL); var i, q; C.next(); for (i = -1; i < 2; i += 2) { q = 3.7 * i * (BIG ? 1 : 0.8); C.line(x + c * 32 * k, y + s * 32 * k, x + c * 36 * k - s * q, y + s * 36 * k + c * q, BO[5], 2); C.cap(x + c * 36 * k - s * q, y + s * 36 * k + c * q, 1, x + c * 54 * k - s * q * 0.9, y + s * 54 * k + c * q * 0.9, 0.7, STEEL); }
  }
  var STEEL = mat([ST[4], ST[5], BO[5]], 0, 3);
  // ---------------------------------------------------------------- legs: thin as chair legs, black stockings, a buckle
  var leg_ = mat([INK, INK, SO[4]], 0, 3), shoe = mat([INK, INK, SO[5]], 0, 3);
  function buckle(K, far) { var f = far ? K.ftF : K.ft; C.px(f[0] + 1.6, f[1] + 2, BO[5]); }

  function draw(big) {
    return function (C, K) {
      var B = this, near = K.swN && !K.sb; BIG = big; frame(K);
      if (K.cos >= 0) C.sheet(K.end, 0); C.next(); C.sheet(K.coat, -1);
      if (!near) { arm(K, false, 0); knife(K); } if (!K.off) { fork(K); arm(K, true, 0); } else arm(K, true, 1);
      C.leg(K, B, true); C.leg(K, B, false); buckle(K, true); buckle(K, false);
      hump(K); if (K.cos > 0.1) { C.next(); C.poly(HOLE, INK, TX, TY, TA, FX * Z, Z); bottle(K); } collar(K); if (K.cos > 0.1) { bib(K); mask(K); }
      C.next(); C.sheet(K.coat, 1); if (K.cos <= 0.1) { hump(K); collar(K); C.next(); C.sheet(K.end, 0); mask(K); }
      if (K.off) { fork(K); arm(K, true, 2); } if (near) { arm(K, false, 1); knife(K); arm(K, false, 2); }
      if (NOW) { NOW.fork = NOW.fork || [0, 0, 0, 0]; NOW.fork[0] = K.handF[0]; NOW.fork[1] = K.handF[1]; NOW.fork[2] = K.u[1] > 0.5 ? forkAngle(K) : FA; NOW.fork[3] = K.u[1] > 0.5 ? 2 : (big ? 52 : 32); NOW = null; }
    };
  }
  var HOLE = [-13, -8, 14, -8, 15, 22, 9, 30, -8, 30, -13, 22];

  // ================================================================ how he moves
  // ---------------------------------------------------------------- seated: any pose of the first game -> one in the chair. The way of the chest and the hands stays, only longer; he never turns his back
  var HX = -3, HY = 35, UPR = 26, REACH = 2.55;
  function sit(q) {
    var r = mix(q, null), dx = (q.n[0] - q.h[0]) * 1.45, dy = (q.n[1] - q.h[1]) * 1.66, a = cl(M.atan2(dx, dy) / RAD, -34, 40), N, y = q.y || 0; if (dy < 0) a = dx > 0 ? 40 : -34;
    r.h = [HX + cl((q.h[0]) * 0.5, -3, 4), HY + cl((q.h[1] - 14) * 0.25, -2, 1.6)]; N = r.n = [r.h[0] + M.sin(a * RAD) * UPR, r.h[1] + M.cos(a * RAD) * UPR]; r.b = cl((q.b || 0) * 1.2, -3.4, 3.4);
    function lim(v) { return [N[0] + (v[0] - q.n[0]) * REACH, M.max(5, N[1] - 4 + (v[1] - q.n[1] + 2) * REACH * 0.95)]; }
    r.a = lim(q.a); r.o = q.o ? lim(q.o) : [16 + a * 0.2, 50]; if (q.w) { delete r.w; r.a = [22, 44]; } r.l = 20; r.f = [16 + cl(q.f[0] * 0.3, -3, 4), cl(q.f[1] * 0.4, 0, 6)]; r.g = [9 + cl(q.g[0] * 0.2, -4, 2), cl(q.g[1] * 0.4, 0, 6)]; r.k = [1, 1];
    y = M.abs(y) > 300 ? 0 : M.abs(y) > 180 ? 40 : cl(y * 0.34, -30, 46); r.y = y; r.t = cl((q.t || 0) * 0.34, -40, 30); r.sb = 0; r.r = cl(q.r === undefined ? q.v === 'tiltF' ? -11 : 4 : q.r, -26, 28); r.q = [0, 0]; r.u = q.o ? [18, 0, 0, 0] : [74, 0, 1, 0]; r.fg = 0; r.in = 0; r.gl = q.gl || 0;
    if (!q.o) r.of = 0; return r;
  }
  function p(o) { return mix({ h: [HX, HY], n: [HX + 1, HY + UPR], b: 0.3, f: [17, 0], g: [8, 0], k: [1, 1], e: -1, oe: -1, of: 1, l: 20, a: [27, 40], s: -24, o: [18, 50], u: [82, 0, 1, 0], r: 0 }, o); }
  var over = {}, k, SEAT0 = p({ n: [-2, 61], a: [27, 40], s: -24, o: [18, 50], u: [82, 0, 1, 0] });
  for (k in V7) over[k] = V7[k].map(sit);
  over.idle = [SEAT0];
  over.walk = over.stalk = over.sprint = over.dash = [p({ h: [-1, 35], n: [6, 60], b: -1, a: [30, 38], s: -14, o: [24, 48], u: [60, 0, 1, 0], r: -8 }), p({ h: [-1, 34.4], n: [7, 59], b: -1.4, a: [31, 36], s: -12, o: [25, 46], u: [56, 0, 1, 0], r: -10 })];
  // S: the knife stands behind the back of the chair. G: crossed. F: the fork points at you and the knife is not there
  over.tell_S = [p({ a: [20, 60], s: 60, r: 4 }), p({ n: [-6, 61], b: 1.4, a: [2, 86], s: 96, r: 8 }), p({ n: [-9, 60.4], b: 2.2, a: [-8, 88], s: 116, e: 1, o: [30, 52], u: [20, 0, 1, 0], r: 11 }), p({ n: [-8.4, 60.8], b: 2, a: [-7, 89], s: 111, e: 1, o: [30, 52], u: [22, 0, 1, 0], r: 9 }), p({ n: [-9, 60.2], b: 2.2, a: [-8, 88], s: 114, e: 1, o: [31, 51], u: [20, 0, 1, 0], r: 10 })];
  over.tell_G = [p({ a: [26, 46], s: 50, o: [22, 54], u: [100, 0, 1, 0] }), p({ n: [0, 60], b: -1, a: [30, 42], s: 74, o: [28, 48], u: [112, 0, 1, 0], r: -6 }), p({ n: [2, 58.6], b: -1.6, a: [32, 38], s: 64, o: [30, 40], u: [122, 0, 1, 0], r: -10 }), p({ n: [1.6, 59], b: -1.4, a: [32, 39], s: 66, o: [30, 41], u: [120, 0, 1, 0], r: -8 }), p({ n: [2, 58.6], b: -1.6, a: [32, 38], s: 65, o: [30, 40], u: [121, 0, 1, 0], r: -10 })];
  over.tell_F = [p({ a: [8, 40], s: 200, o: [30, 50], u: [30, 0, 1, 0], y: 10 }), p({ n: [-3, 61], a: [-14, 38], s: 214, o: [34, 48], u: [10, 0, 1, 0], y: 26, r: 4 }), p({ n: [-4, 60.6], b: 1, a: [-20, 34], s: 204, o: [40, 46], u: [-2, 0, 1, 0], y: 34, t: -14, r: 10 }), p({ n: [-3.6, 61], b: 1, a: [-19, 35], s: 206, o: [39, 47], u: [1, 0, 1, 0], y: 32, t: -14, r: 12 }), p({ n: [-4, 60.6], b: 1, a: [-20, 34], s: 204, o: [40, 46], u: [-1, 0, 1, 0], y: 33, t: -14, r: 10 })];
  over.strike = [p({ n: [-9, 60], b: 2.2, a: [-8, 88], s: 150, e: 1, o: [30, 52], u: [20, 0, 1, 0], r: 10 }), p({ n: [-6, 61], b: 2, a: [-4, 96], s: 138, e: 1, o: [28, 48], u: [30, 0, 1, 0], r: 6 }), p({ h: [0, 35], n: [6, 60], a: [22, 88], s: 62, e: 1, o: [16, 44], u: [60, 0, 1, 0] }), p({ h: [2, 34], n: [15, 56], b: -2, a: [48, 26], s: -26, o: [0, 46], u: [110, 0, 1, 0], r: -12 }), p({ h: [2, 34], n: [16, 54], b: -2.6, a: [46, 17], s: -18, o: [-2, 44], u: [120, 0, 1, 0], r: -16 })];
  over.hit = [p({ n: [-11, 58], b: 2.6, a: [26, 66], s: 70, e: 1, o: [20, 76], oe: 1, u: [96, 0, 1, 0], r: 24 }), p({ n: [-13, 57], b: 3, a: [20, 56], s: 84, e: 1, o: [12, 72], oe: 1, u: [120, 0, 1, 0], r: 18 }), p({ n: [2, 59], b: -1.4, a: [26, 32], s: -30, o: [18, 40], u: [70, 0, 1, 0], r: -14 })];
  over.stagger = [p({ n: [-12, 57], b: 3, a: [14, 82], s: 96, e: 1, o: [16, 78], oe: 1, u: [60, 0, 1, 0], r: 22 }), p({ n: [-13, 56.6], b: 3, a: [-4, 80], s: 150, e: 1, o: [8, 74], oe: 1, u: [100, 0, 1, 0], r: 18 }), p({ n: [-2, 59], a: [6, 40], s: -70, o: [22, 44], u: [80, 0, 1, 0], r: -4 }), p({ n: [9, 56], b: -2.4, a: [28, 26], s: -60, o: [28, 26], u: [96, 0, 1, 0], r: -20 }), p({ n: [6, 58], b: -1.6, a: [27, 30], s: -40, o: [24, 36], u: [88, 0, 1, 0], r: -12 })];
  // thrown, slammed: the chair carries it. Beaten: he hangs in it over his own lap
  over.launch = over.flung = [p({ n: [-10, 58], b: 2.8, a: [24, 80], s: 60, e: 1, o: [22, 84], oe: 1, u: [70, 0, 1, 0], f: [22, 14], g: [14, 9], r: 24 }), p({ n: [-13, 56], b: 3.2, a: [14, 90], s: 96, e: 1, o: [12, 88], oe: 1, u: [100, 0, 1, 0], f: [26, 22], g: [18, 16], r: 26 })];
  over.slam = over.slamwall = over.tumble = over.undone = over.land = over.crouchland = [p({ n: [-12, 57], b: 3, a: [16, 80], s: 90, e: 1, o: [14, 82], oe: 1, u: [90, 0, 1, 0], f: [24, 18], g: [16, 12], r: 24 }), p({ h: [0, 32], n: [10, 53], b: -3, a: [32, 14], s: -10, o: [30, 18], u: [30, 0, 1, 0], r: -24 }), p({ h: [0, 33], n: [5, 57], b: -2, a: [30, 20], s: -14, o: [26, 26], u: [50, 0, 1, 0], r: -16 })];
  over.kneel = over.death = [p({ h: [-1, 33], n: [8, 55], b: -3, a: [30, 18], s: -16, o: [26, 22], u: [40, 0, 1, 0], r: -20 }), p({ h: [0, 32], n: [14, 50], b: -3.4, a: [34, 10], s: -6, o: [31, 9], u: [6, 0, 1, 0], r: -26 }), p({ h: [0, 32], n: [13.4, 50.6], b: -3.2, a: [34, 10], s: -6, o: [31, 9], u: [6, 0, 1, 0], r: -22 })];
  over.rise = [p({ h: [0, 32], n: [13, 51], b: -3.2, a: [34, 10], s: -6, o: [31, 9], u: [6, 0, 1, 0], r: -22 }), p({ n: [6, 58], b: -1, a: [30, 26], s: -20, o: [26, 34], u: [50, 0, 1, 0], r: -8 }), SEAT0];

  // ---------------------------------------------------------------- his own clips. The small one gets them through down()
  function clean(q) { for (var k in q) if (q[k] === undefined) delete q[k]; return q; }
  function own(n, dur, o, L) { G.clip(n, dur, o); over[n] = L; if (!V7[n]) V7[n] = L.map(function (q) { return clean({ h: [0, 14], n: [cl((q.n[0] + 1) * 0.5, -5, 7), 24.4], b: q.b * 0.6, f: [8, 0], g: [-8, 0], a: [q.a[0] * 0.4, 25 + (q.a[1] - 61) * 0.4], e: q.e, oe: q.oe, s: q.s, o: [q.o[0] * 0.4, 25 + (q.o[1] - 61) * 0.4], of: q.of, fg: q.fg, u: q.u, r: q.r }); }); }
  own('carve', [150, 190, 70, 90, 220, 260], { contact: 3, fast: 0.08 }, [p({ n: [-7, 61], b: 1.6, a: [6, 88], s: 104, e: 1, o: [32, 44], u: [10, 0, 1, 0], r: 6 }), p({ n: [-12, 60], b: 3, a: [-18, 92], s: 158, e: 1, o: [36, 40], u: [0, 0, 1, 0], r: 14 }), p({ h: [1, 36], n: [6, 62], b: 1, a: [18, 101], s: 84, e: 1, o: [18, 40], u: [40, 0, 1, 0], r: 2 }), p({ h: [5, 34], n: [21, 53], b: -3, a: [48, 12], s: -8, o: [-4, 48], oe: 1, u: [130, 0, 1, 0], r: -20 }), p({ h: [5, 34], n: [22, 51.6], b: -3.4, a: [47, 9], s: -4, o: [-6, 46], oe: 1, u: [136, 0, 1, 0], r: -24 }), p({ n: [5, 59], b: -1, a: [36, 28], s: -20, o: [14, 46], u: [90, 0, 1, 0], r: -8 })]);
  own('sweep', [160, 200, 60, 80, 200, 260], { contact: 3, fast: 0.08 }, [p({ n: [-2, 60], a: [2, 44], s: 170, o: [26, 54], y: 14, r: -4 }), p({ n: [-3, 59], b: 1, a: [-26, 36], s: 186, o: [34, 50], u: [40, 0, 1, 0], y: 34, t: -16, r: -6 }), p({ h: [1, 34], n: [8, 57], b: -1, a: [14, 26], s: 214, o: [20, 50], y: 14, r: -8 }), p({ h: [4, 33.4], n: [18, 54], b: -2, a: [45, 17], s: 0, o: [-4, 54], oe: 1, u: [120, 0, 1, 0], y: -8, r: -14 }), p({ h: [3, 34], n: [14, 57], a: [40, 36], s: 36, o: [-6, 52], oe: 1, u: [130, 0, 1, 0], y: -26, r: -8 }), p({ n: [3, 60], a: [34, 42], s: 10, o: [14, 48], u: [86, 0, 1, 0], y: -8 })]);
  own('spear', [150, 210, 60, 90, 180, 260], { contact: 3, fast: 0.08 }, [p({ n: [-3, 60], a: [22, 34], s: -30, o: [6, 58], u: [10, 0, 1, 0] }), p({ n: [-10, 59], b: 2.4, a: [30, 36], s: -20, o: [-20, 62], oe: 1, u: [-10, 0, 1, 0], y: 20, r: 8 }), p({ h: [1, 35], n: [6, 59], a: [20, 34], s: -40, o: [14, 48], u: [-12, 0, 1, 0], y: 0, r: -4 }), p({ h: [5, 34], n: [19, 55], b: -2, a: [2, 30], s: -80, o: [48, 32], u: [-8, 0, 1, 0], y: -14, r: -12 }), p({ h: [5, 34], n: [20, 54], b: -2.2, a: [1, 29], s: -84, o: [49, 31], u: [-7, 0, 1, 0], y: -14, r: -14 }), p({ n: [3, 60], a: [24, 38], s: -30, o: [28, 44], u: [40, 0, 1, 0], r: -4 })]);
  own('pin', [180, 90, 90, 300, 300], { contact: 2, fast: 0.08, loopFrom: 3 }, [p({ n: [-6, 61], b: 2, a: [14, 36], s: -50, o: [26, 92], oe: 1, u: [-70, 0, 1, 0], r: 10 }), p({ n: [0, 62], b: 1, a: [10, 36], s: -60, o: [38, 88], oe: 1, u: [-84, 0, 1, 0], r: 4 }), p({ h: [2, 34], n: [16, 55], b: -2.4, a: [-2, 40], s: 200, o: [44, 50], u: [-88, 0, 1, 0], r: -18 }), p({ h: [2, 34], n: [17, 54], b: -2.6, a: [-4, 42], s: 196, o: [44, 49], u: [-88, 0, 1, 0], r: -20 }), p({ h: [2, 34], n: [16.6, 54.4], b: -2.4, a: [-4, 41], s: 197, o: [44, 49.6], u: [-88, 0, 1, 0], r: -16 })]);
  own('pullup', [200, 160, 160, 90, 240, 260], { contact: 3, fast: 0.1 }, [p({ n: [8, 57], b: -1.6, a: [30, 24], s: -10, o: [34, 22], u: [0, 1, 1, 0], r: -10 }), p({ h: [3, 33], n: [20, 49], b: -3.4, a: [44, 6], s: 176, o: [45, 5], u: [0, 1, 1, 0], r: -28 }), p({ h: [3, 33], n: [19, 50], b: -3.2, a: [42, 7], s: 174, o: [43, 6], u: [0, 1, 1, 0], r: -24 }), p({ h: [-4, 35], n: [-12, 59], b: 3, a: [14, 48], s: 160, o: [18, 46], u: [0, 1, 1, 0], r: 16 }), p({ h: [-4, 35], n: [-11, 59.4], b: 2.6, a: [8, 56], s: 150, o: [12, 54], u: [0, 1, 1, 0], r: 12 }), p({ n: [-3, 61], a: [24, 42], s: 40, o: [18, 48], u: [40, 1, 1, 0] })]);
  own('cross', [110, 60, 200, 300, 300], { contact: 1, fast: 0.05, loopFrom: 3 }, [p({ a: [22, 52], s: 40, o: [16, 56], u: [120, 0, 1, 0] }), p({ h: [0, 35], n: [2, 60], b: 0.6, a: [30, 34], s: 64, o: [34, 34], u: [118, 0, 1, 0], r: -2 }), p({ n: [-5, 60], b: 1.6, a: [25, 34], s: 70, o: [29, 34], u: [124, 0, 1, 0], r: 4 }), p({ n: [-4, 60.4], b: 1.4, a: [26, 34], s: 68, o: [30, 34], u: [122, 0, 1, 0], r: 2 }), p({ n: [-5, 60], b: 1.6, a: [25, 33.4], s: 70, o: [29, 33.4], u: [124, 0, 1, 0], r: 4 })]);
  own('offer', [220, 260, 260, 400, 400], { fast: 0.14, loopFrom: 3, quiet: true }, [p({ a: [4, 38], s: 200, o: [26, 44], fg: 1, u: [0, 1, 1, 0] }), p({ n: [2, 60], a: [-12, 36], s: 206, o: [40, 36], fg: 1, u: [0, 1, 1, 0], y: 10, r: 4 }), p({ h: [0, 34], n: [7, 58], b: -1, a: [-18, 36], s: 204, o: [48, 33], fg: 1, u: [0, 1, 1, 0], y: 16, r: 12 }), p({ h: [0, 34], n: [7, 58.4], b: -1, a: [-18, 36], s: 204, o: [48, 34], fg: 1, u: [0, 1, 1, 0], y: 16, r: 14 }), p({ h: [0, 34], n: [7.4, 57.8], b: -1.2, a: [-18, 35.4], s: 203, o: [49, 32.6], fg: 1, u: [0, 1, 1, 0], y: 16, r: 11 })]);
  own('drink', [260, 260, 380, 420, 260, 260], { fast: 0.16, quiet: true }, [p({ n: [2, 60], a: [28, 34], s: -30, o: [22, 44], r: -8 }), p({ n: [-10, 58], b: 2.4, a: [26, 36], s: -26, o: [18, 60], r: 14 }), p({ h: [-1, 34], n: [-17, 54], b: 3.4, a: [24, 34], s: -30, o: [12, 66], oe: 1, r: 28 }), p({ h: [-1, 34], n: [-17.6, 53.6], b: 3.4, a: [24, 34], s: -30, o: [11, 67], oe: 1, r: 30 }), p({ n: [4, 59], b: -1.2, a: [28, 34], s: -24, o: [22, 44], r: -14 }), SEAT0]);
  own('wipe', [320, 260, 240, 240, 240, 320], { fast: 0.18, quiet: true }, [p({ a: [22, 46], s: 30, o: [14, 52], r: -6 }), p({ n: [0, 60.4], a: [16, 48], s: 62, o: [12, 56], u: [150, 0, 1, 0], r: -14 }), p({ n: [0, 60.4], a: [13, 54], s: 70, o: [12, 58], u: [152, 0, 1, 0], r: -14 }), p({ n: [0, 60.4], a: [19, 43], s: 58, o: [12, 56], u: [150, 0, 1, 0], r: -10 }), p({ n: [-3, 61], a: [24, 62], s: 84, o: [16, 50], r: 10, gl: 1 }), SEAT0]);
  own('tap', [220, 110, 90, 110, 90, 500], { fast: 0.14, quiet: true }, [p({ n: [-1, 61], a: [27, 38], s: -28, r: 4 }), p({ n: [-1, 61], a: [27, 44], s: -14, r: 4 }), p({ n: [-1, 60.6], a: [27, 38], s: -32, r: 0 }), p({ n: [-1, 61], a: [27, 44], s: -14, r: 6 }), p({ n: [-1, 60.6], a: [27, 38], s: -32, r: 0 }), p({ n: [1, 60], a: [27, 39], s: -28, r: -8 })]);
  own('listen', [320, 420, 700, 420, 320], { fast: 0.2, quiet: true }, [p({ n: [4, 60], a: [27, 38], s: -24, r: 4 }), p({ h: [0, 34], n: [12, 56], b: -1.6, a: [30, 32], s: -14, o: [28, 40], r: 20, t: -14 }), p({ h: [0, 34], n: [14, 55], b: -2, a: [30, 31], s: -13, o: [29, 39], r: 26, t: -20 }), p({ n: [5, 59], a: [28, 36], s: -20, r: 8 }), SEAT0]);
  own('point', [260, 240, 600, 300, 300], { fast: 0.16, quiet: true }, [p({ a: [22, 46], s: 20, r: 4 }), p({ n: [0, 60.6], a: [34, 52], s: 8, r: 6 }), p({ h: [0, 34.6], n: [6, 59], a: [44, 48], s: -6, r: 10, gl: 1 }), p({ n: [1, 60.6], a: [34, 44], s: -10, r: 2 }), SEAT0]);

  // ================================================================ alive
  var PAIR = [0, 2, 5, 7, 11, 16, 25], TMP = [0, 0];
  function live(big) {
    return function (P, s, a) {
      var t = s.time, i, c, r = 0, b, w, S = R.FeastKit, q; NOW = s;
      if (a.clip === 'idle' || a.clip === 'walk') {                    // he breathes in the shoulders, his weight goes slowly round, the fork keeps time by itself
        b = 0.5 - 0.5 * M.cos(t * 1.7); w = M.sin(t * 0.83); q = M.sin(t * 0.83 - 0.8); if (big) { P[2] += 2.4 * q; P[3] += 1.7 * b; P[0] += 0.8 * w; P[4] += 0.7 * b; P[11] += 1.7 * q; P[12] += 1.6 * b; P[14] += 4 * q; P[16] += 1.6 * w; P[17] += 1.2 * b; P[20] += 5 * q - 2 * b; P[32] += 5 * M.sin(t * 1.3); P[24] += 7 * M.sin(t * 0.41); } else { P[2] += 0.8 * q; P[3] += 0.7 * b; P[20] += 4 * q; P[11] += 0.8 * q; P[14] += 6 * w; P[17] += 0.8 * b; }
        s.drawn -= 0.03; s.rest = 0; }
      // the chair rocks: all of him turns about the leg it stands on
      if (big && a.seat7 && a.seat7.a && S) { r = cl(M.round(a.seat7.a / 4) * 4, -40, 40); for (i = 0; i < PAIR.length; i++) { c = PAIR[i]; S.pivot(r, P[c], P[c + 1], TMP); P[c] = TMP[0]; P[c + 1] = TMP[1]; } P[14] += r; P[20] += r * 0.7; if (P[34] > 0.5) P[32] += r; }
    };
  }
  function body(id, big, q) {
    var L = big ? live(true) : live(false), sw = function (P, s, a) { L(P, s, a); BIG = big; G.solve(P, q); swing(s, G.K, a); };
    q.live = sw; q.draw = draw(big); q.px = true; q.from = 'rival'; q.poses = 'rival'; q.cuff = false; q.mat = { arm: slv, armF: slvF, glove: glo, gloveF: gloF, leg: leg_, legF: leg_, boot: shoe, bootF: shoe }; G.body(id, q);
  }
  BIG = true;
  body('feast', true, {
    scale: [1, 1], face: 48, shoulder: 14, hipw: 5, drop: 4, arm: [24, 25], leg: [17, 32], ankle: 2.4, blade: 40, head: [6.6, 6.4], armw: [5, 4, 3], legw: [3.4, 2.4, 1.7], solid: [11, 11, 4], over: over, smearW: 12,
    cloth: [
      { id: 'coat', C: 17, N: 8, th: [92, 306], pin: 'neck', top: [7, 11], drop: 6, yoke: [13, 19, 12, 0], hem: [21, 25], len: function (th) { return 40 + 8 * (0.5 - 0.5 * M.cos(th * RAD)); }, mem: 0.045, air: 1.8, weight: 300, col: coatCol, sub: 2, follow: 0.12 },
      { id: 'bib', chain: true, N: 7, len: 17, w: 8, dir: [0.04], ph: 0, air: 1.6, mem: 0.12, weight: 260, at: bibAt, col: none, solid: false },
      { id: 'end', chain: true, N: 9, len: 30, w: 4, wid: function (v) { return 3 + 2.4 * v; }, dir: [-1.1], ph: 0, air: 3, weight: 120, flutter: 2.4, mem: 0.03, at: endAt, col: endCol, solid: false }]
  });
  body('feast2', false, {
    scale: [1, 0.9], face: 46, shoulder: 5.4, hipw: 2, drop: 2.4, arm: [8.4, 8.8], leg: [7.2, 7.4], ankle: 1.8, blade: 27, head: [6.4, 1.6], armw: [2.4, 2, 1.6], legw: [1.8, 1.4, 1.2], solid: [6, 6, 2.6], smearW: 8,
    cloth: [
      { id: 'coat', C: 13, N: 7, th: [86, 300], pin: 'neck', top: [3.4, 5], drop: 2, yoke: [6.4, 8.4, 5, 0], hem: [12, 13], len: function (th) { return 18 + 9 * (0.5 - 0.5 * M.cos(th * RAD)); }, mem: 0.03, air: 2.4, col: coatCol, sub: 2, follow: 0.3 },
      { id: 'bib', chain: true, N: 6, len: 10, w: 5, dir: [0.04], ph: 0, air: 2, mem: 0.1, at: bibAt, col: none, solid: false },
      { id: 'end', chain: true, N: 8, len: 22, w: 4, wid: function (v) { return 2.4 + 1.8 * v; }, dir: [-1.2], ph: 0, air: 3, weight: 130, flutter: 2, mem: 0.03, at: endAt, col: endCol, solid: false }]
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
