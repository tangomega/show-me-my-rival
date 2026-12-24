// SHOW ME MY RIVAL - THE HOLLOW (k3), the Rival in the Thief's void: a scarecrow with one giant hand, and a place cut out of his chest.
// What is wrong with him: the hole has a hood, a cloak and a sword. It is one of the holes of the place (white, paper-sharp, nothing behind it), and you would fit.
// See ART7.md, "Bodies". The great arm is his own: K.u = [wrist x, wrist y, angle of the hand, curl 0 open .. 1 fist] in game units,
// K.fg = which way its elbow goes and how far (-1 back .. 1 forward). An actor with .held = 'S' | 'G' | 'F' has an ember in the fist: steady, and only while it is shut.
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180;
  var CL = P7.cloth, AU = P7.gold, BO = P7.bone, NI = P7.night, WO = P7.wood, ST = P7.steel, SN = P7.stone, EM = P7.ember, VI = P7.violet;

  // ---------------------------------------------------------------- cloth: what is left of the red mantle, gone to ash from the hem up
  function hash(n) { n = M.imul(n + 11, 374761393); n = M.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000; }
  var HT = new Float32Array(1024), hi; for (hi = 0; hi < 1024; hi++) HT[hi] = hash(hi);
  var WV = new Float32Array(1024); for (hi = 0; hi < 1024; hi++) WV[hi] = M.sin(hi * M.PI / 512);
  function wave(a) { return WV[a * 162.97 + 4096 & 1023]; }                // a sine from a table: the colours of cloth ask for it at every pixel
  // torn into n strips: each has its own width and its own end. 0 = cloth, 1 = the frayed edge, 2 = nothing
  function torn(U, V, n, from, seed) {
    var k = M.min(n - 1, U * n | 0), f = U * n - k, a = HT[k + seed], end = 0.74 + 0.26 * a, d, w;
    if (V > end) return 2;
    d = (V - end + 0.18) * 5.5;                                           // near its end it goes to squares, like a picture that is not there any more
    if (d > 0 && HT[(U * n * 2 | 0) + (V * 20 | 0) * 47 + seed & 1023] < d * 0.5) return 2;
    if (V > end - 0.04) return 1;
    if (V < from) return 0;
    d = (V - from) / (1 - from); w = 0.12 + 0.62 * d * (0.5 + 0.8 * HT[k + seed + 40]) + 0.10 * wave(V * 23 + k * 2) * d + (HT[(V * 26 | 0) + k * 53 + seed & 1023] < 0.16 ? 0.14 : 0); f = M.abs(f - 0.5 + 0.10 * wave(V * 9 + k * 3) * d) * 2;
    return f > 1 - w * 0.75 ? 2 : f > 1 - w * 0.75 - 0.16 ? 1 : 0;
  }
  var RED = [WO[0], CL[0], CL[1], CL[2], CL[3]], ASHY = [WO[0], WO[1], SN[2], BO[1], BO[2]], LIN = [BO[0], BO[1], BO[2], BO[3], BO[4]], INN = [WO[0], CL[0], CL[0], CL[1], CL[1]];
  function pick(r, t) { return r[t < 0 ? 0 : t > 4 ? 4 : t | 0]; }
  // the mantle: long pale strips with the old red between them, all of it going to ash
  function mantleCol(U, V, T, inner) {
    var q = torn(U, V, 7, 0.30, 5), k = U * 7 | 0, t; if (q > 1) return 0;
    t = 1.4 + T * 2.1 + wave(U * 44 + wave(V * 5) * 0.8) * (0.3 + V * 0.4);
    if (inner) return pick(INN, t);
    if (q) t -= 1;
    return k === 1 || k === 4 ? pick(RED, t - V * 0.5) : pick(LIN, t + 0.1 - V * V * 1.4);
  }
  function shawlCol(U, V, T, inner) {
    var q = torn(U, V, 8, 0.45, 21), t; if (q > 1) return 0;
    if (inner) return pick(INN, 1 + T * 2);
    t = 1.9 + T * 2.2 + wave(U * 44) * (0.2 + V * 0.6) - V * 0.4; if (q) t -= 1;
    return pick(LIN, t);
  }
  var SK = [RED, ASHY, RED, RED, ASHY, RED];
  function skirtCol(U, V, T, inner) {
    var q = torn(U, V, 6, 0.12, 62), k = M.min(5, U * 6 | 0), t; if (q > 1) return 0;
    t = 2.1 + T * 2.3 + wave(U * 38 + V * 3) * 0.7 - V * V * 1.5; if (inner) return pick(INN, t - 0.6); if (q) t -= 0.9;
    return pick(SK[k], t);
  }
  function stripCol(U, V, T, inner) { var t = 1.7 + T * 1.8 - V * 0.6; return V > 0.93 && U > 0.5 ? 0 : pick(LIN, inner ? t - 1 : t); }
  function redStrip(U, V, T, inner) { var t = 2 + T * 1.8; return V > 0.92 && U < 0.5 ? 0 : V > 0.7 ? pick(ASHY, t) : pick(RED, inner ? t - 1 : t); }
  function stripW(v) { return 1.7 + 0.7 * M.sin(v * 5) - v * 0.5; }

  // ---------------------------------------------------------------- the face: whole and calm, with a piece cut off it
  function skull(v) { return M.sqrt(M.max(0, 1 - v * v)) * (v < 0 ? 1 + v * 0.20 : 1); }
  var RX = 4.5, RY = 6.1, COWL = [WO[0], CL[0], CL[0], CL[1], CL[2]];
  // One straight cut, as with a knife along a rule, from the crown past the far eye to the jaw. What was beyond it has been taken. The rest is asleep
  function cutAt(lon, y) { return lon * 0.105 + y * 0.30 - 3.3; }                                                        // above 0: gone
  function cowlSh(lon, v, l) { return lon > -74 && lon < 74 ? NI[0] : pick(COWL, 1.2 + l * 2.7); }
  function maskSh(lon, v, l) {
    var y = v * RY * 2, d = cutAt(lon, y);
    if (lon > 80 || lon < -80) return cowlSh(lon, v, l);
    if (d > 0) return d < 0.42 ? AU[4] : NI[0];
    return BO[C.calm(lon, y, l, 0, 0.5)];
  }
  var CRACK = [-22, 0.97, -30, 0.74, -24, 0.58, -44, 0.42];
  function seam(K, p, x, y) {
    var i, a = K.r * RAD, X, Y, Z, qx, qy, qz, c = M.cos(a), s = M.sin(a), w;
    for (i = 0; i < p.length; i += 2) {
      w = (p[i] + K.fy) * RAD; Z = M.cos(w); X = M.sin(w) * RX * skull(p[i + 1]); Y = p[i + 1] * RY;
      if (i && Z > 0.05 && qz > 0.05) C.line(x + qx * c - qy * s, y + qx * s + qy * c, x + X * c - Y * s, y + X * s + Y * c, AU[3]);
      qx = X; qy = Y; qz = Z;
    }
  }
  // the cowl: a torn peak that has slipped off the back of the head, and the wrappings that hold the head on
  var PEAK = [1.8, 6.5, -1.5, 8.2, -5.6, 8.4, -9.6, 6.6, -13, 2.2, -12.4, -0.8, -10.4, 1.6, -7.6, 1.2, -7.2, -1.2, -8, -4.4, -5, -6.6, -1, -7.4, 2, -4];
  function peakSh(x, y) { var t = 1.5 + y * 0.30 + M.sin(x * 1.1 + y * 0.9) * 0.9; return pick(COWL, t); }
  var WRAP = mat([WO[0], BO[0], BO[1], BO[2], BO[3]], 0.2, 4.2), NAPE = mat([WO[0], CL[0], CL[0], CL[1], CL[1]], 0.2, 4);
  function nape(K) {
    var n = K.neck, h = K.head, U = K.U, F = K.F, dx = h[0] - n[0], dy = h[1] - n[1];
    C.next(); C.cap(n[0] - U[0] * 1.4, n[1] - U[1] * 1.4, 3.6, n[0] + dx * 0.5, n[1] + dy * 0.5, 2.9, NAPE);
    C.next(); C.cap(n[0] - F[0] * 2.8 + dx * 0.12, n[1] - F[1] * 2.8 + dy * 0.12, 1.3, n[0] + F[0] * 2.8 + dx * 0.02, n[1] + F[1] * 2.8 + dy * 0.02, 1.3, WRAP);
    C.next(); C.cap(n[0] - F[0] * 2.4 + dx * 0.24, n[1] - F[1] * 2.4 + dy * 0.24, 1.1, n[0] + F[0] * 2.6 + dx * 0.34, n[1] + F[1] * 2.6 + dy * 0.34, 1.1, WRAP);
  }
  function face(K) {
    var x = M.round(K.head[0] * 2) / 2, y = M.round(K.head[1] * 2) / 2, a = K.r * RAD, yaw = C.near(0, 29 + K.look);
    K.fy = yaw; C.next(); C.poly(PEAK, peakSh, x, y, K.r, M.abs(yaw) > 90 ? -1 : 1, 1);
    C.next(); C.egg(x - 0.5 * M.cos(a), y + 0.2, K.r, yaw, RX + 0.6, RY + 0.6, skull, cowlSh);
    C.egg(x, y, K.r, yaw, RX, RY, skull, maskSh); seam(K, CRACK, x, y);
  }

  // ---------------------------------------------------------------- the chest, and what was cut out of it
  var PT = [0, 0, 0], NECK = { pin: 'neck' };
  // you: the hood with its point behind, the cloak, two feet, the sword held low. 0, 0 = the middle of it; y up
  var CUT = [-5.0, 6.3, -2.6, 8.7, 0, 9.4, 2.4, 8.4, 3.3, 6.2, 2.7, 4.0, 1.3, 3.0, 2.8, 1.9, 3.1, -0.8, 2.7, -4.6, 3.3, -8.6, 1.0, -8.6, 0.5, -5.2, -0.8, -5.2, -1.2, -8.6, -3.5, -8.6, -2.9, -5.0, -4.6, -4.6, -3.7, 0, -2.8, 2.2, -1.4, 3.0, -2.4, 4.8], SWD = [2.6, 1.0, 3.3, 0.6, 8.2, -5.6, 7.4, -5.6, 2.4, -0.4];
  var LINING = mat([WO[0], CL[0], CL[0], CL[1], CL[1], CL[2]], 0.2, 4.2, function (t, along, side) { return t + wave(side * 9 + 20) * 0.55; }), HIP = mat([AU[0], AU[1], AU[2], AU[3]], 0.2, 3), rag = mat([WO[0], BO[0], BO[1], BO[2], BO[3], BO[4]], 0.6, 4.9, function (t, along) { return along % 5 < 1 ? t - 1.6 : t; }), ragF = mat([WO[0], BO[0], BO[1], BO[2], BO[3]], 0.5, 4.2, function (t, along) { return along % 5 < 1 ? t - 1.4 : t; });
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, w = 0.86 + 0.14 * M.abs(K.cos);
    C.next(); C.cap(m[0], m[1], 5.6 * w, h[0], h[1] - 1, 5.0 * w, LINING); C.cap(n[0] - U[0] * 5.4, n[1] - U[1] * 5.4, 6.2 * w, m[0], m[1], 5.6 * w, LINING);
    C.next(); C.cap(h[0] - 3.4 * w, h[1] - 0.6, 1.2, h[0] + 3.6 * w, h[1] - 1.2, 1.1, HIP);
  }

  // It goes through whatever he has on, and through him: from behind it is the same hole. Paper has no depth, only an edge
  function cutout(K) {
    var h = K.hip, n = K.neck, dx = n[0] - h[0], dy = n[1] - h[1], ang = M.atan2(dy, dx) / RAD - 90, L = M.sqrt(dx * dx + dy * dy), f = K.sin < 0 ? -1 : 1, z = 0.66 + 0.34 * M.abs(K.sin), s = M.min(1, L / 17) * 0.94, x = h[0] + dx * 0.33 + K.F[0] * 1.2 * f, y = h[1] + dy * 0.33 + K.F[1] * 1.2 * f;
    C.next(); C.poly(CUT, NI[0], x - 0.5, y + 0.5, ang, z * f, s); C.poly(CUT, NI[0], x + 0.5, y - 0.5, ang, z * f, s); C.poly(CUT, BO[5], x, y, ang, z * f, s); C.poly(SWD, BO[5], x, y, ang, z * f, s);
  }

  // ---------------------------------------------------------------- the great arm
  var B1 = 17, B2 = 16, EL = [0, 0], WR = [0, 0], HELD = '', heldIn = '', EMB = { S: [CL[3], CL[4], CL[5]], G: [ST[2], ST[3], ST[4]], F: [VI[2], VI[3], VI[4]] };
  var gild = mat([AU[0], AU[1], AU[2], AU[3], AU[3], AU[4]], 0.3, 5), dull = mat([AU[0], AU[0], AU[1], AU[2], AU[3]], 0, 4.4), knuck = mat([NI[0], AU[0], AU[1], AU[1]], 0, 3);
  function solveArm(K) {
    var s = K.shF, dx = K.u[0] - s[0], dy = K.u[1] - s[1], d = M.sqrt(dx * dx + dy * dy) || 0.01, p, h, L = B1 + B2 - 0.3;
    if (d > L) { dx *= L / d; dy *= L / d; d = L; }
    WR[0] = s[0] + dx; WR[1] = M.max(3, s[1] + dy); p = (d * d + B1 * B1 - B2 * B2) / (2 * d); h = M.sqrt(M.max(0, B1 * B1 - p * p)) * K.fg;
    EL[0] = s[0] + dx / d * p - dy / d * h; EL[1] = M.max(3, s[1] + dy / d * p + dx / d * h);
  }
  var CUFF = [0, 2.6, -3, 3, -7.5, 4.6, -11.5, 6.2, -12.6, 4.4, -11.4, 1.6, -12.8, -1.6, -11.2, -5, -7, -4, -3, -2.9, 0, -2.5];
  function cuffSh(x, y) {
    var e = 2.6 + M.max(0, -x) * 0.28, v = y / e, t;
    if (x < -10.2 && x > -10.9) return AU[0]; if (x > -1.6 && x < -0.9) return AU[0];
    if (x < -10.9 || x > -0.9) return AU[v > 0.3 ? 4 : v > -0.4 ? 3 : 2];
    if (M.abs(v - 0.08) < 0.09) return AU[4]; if (v < 0 && v > -0.16) return AU[1];                 // the ridge down the middle
    t = v > 0.55 ? 3 : v > 0.05 ? 2.6 : v > -0.55 ? 1.6 : 1; return AU[t | 0];
  }
  var PALM = [-1.4, -2.8, -1.2, 2.8, 3, 4.4, 7.6, 4.9, 9.4, 3.4, 9.6, -1, 8.4, -4, 3, -4.2];
  function palmSh(x, y) {
    if (x > 7.2 && x < 7.8) return AU[0]; if (x > 2.6 && x < 3.1 && y > -2) return AU[0];
    if (y > 3.4) return AU[4]; if (y < -2.7) return AU[1];
    if (x > 3.4 && x < 6.6 && (M.abs(y - 2.3) < 0.28 || M.abs(y - 0.1) < 0.28 || M.abs(y + 2) < 0.28)) return AU[1];                 // tendons, cut into the plate
    if (x > 0.4 && x < 1.1 && y > 1.6 && y < 2.3) return AU[4];
    return AU[x > 7.8 ? 3 : y > 1.2 ? 3 : 2];
  }
  // four fingers: root (along, across), length, how far it spreads when open, and when shut
  var FING = [[8.6, -3.0, 0.84, -24, -6], [9.2, -0.8, 1.0, -8, 2], [9.2, 1.4, 1.06, 8, 9], [8.4, 3.6, 0.96, 25, 15]], SEG = [5.4, 4.4, 3.9], WID = [1.75, 1.55, 1.35, 0.35];
  function finger(x, y, a, len, c1, c2, c3, m) {
    var i, c, s, x1, y1; C.next();
    for (i = 0; i < 3; i++) {
      a += i === 0 ? c1 : i === 1 ? c2 : c3; c = M.cos(a * RAD); s = M.sin(a * RAD); x1 = x + c * SEG[i] * len; y1 = y + s * SEG[i] * len; if (y1 < 0.6) y1 = 0.6;
      C.cap(x + c * 0.5, y + s * 0.5, WID[i], x1 - c * 0.3, y1 - s * 0.3, i === 2 ? WID[3] : WID[i] * 0.86, m); if (i < 2) C.cap(x1, y1, WID[i + 1] * 0.8, x1, y1, WID[i + 1] * 0.8, knuck); x = x1; y = y1;
    }
  }
  var FLAME = [0, -2.4, 1.8, -1, 1.5, 1, 0.3, 3.4, -0.5, 1.6, -1.6, 1, -1.9, -1];
  function greatHand(K) {
    var a = K.u[2], cu = M.max(0, M.min(1, K.u[3])), c = M.cos(a * RAD), s = M.sin(a * RAD), x = WR[0], y = WR[1], i, f, e, k;
    k = -14 - cu * 58; e = EMB[HELD];
    // the thumb closes from the other side
    C.next(); f = a - 62 + cu * 6; finger(x + c * 2.6 + s * 3, y + s * 2.6 - c * 3, f, 0.82, 0, 22 + cu * 30, 16 + cu * 34, dull);
    for (i = 0; i < 4; i++) {
      if (i === 1 && e && cu > 0.42) { f = x + c * 11 + s * 4.4; k = y + s * 11 - c * 4.4; C.next(); C.poly(FLAME, e[0], f, k, 0, 1.25, 1.15); C.poly(FLAME, e[1], f, k - 0.2, 0, 0.85, 0.8); C.poly(FLAME, e[2], f, k - 0.5, 0, 0.45, 0.45); k = -14 - cu * 58; }
      f = FING[i]; finger(x + c * f[0] - s * f[1], y + s * f[0] + c * f[1], a + f[3] + (f[4] - f[3]) * cu, f[2], k * 0.55, k * 1.1, k * 0.8, i < 2 ? dull : gild);
    }
    C.next(); C.poly(PALM, palmSh, x, y, a);
    for (i = 0; i < 4; i++) { f = FING[i]; k = f[0] - 0.9; C.cap(x + c * k - s * f[1], y + s * k + c * f[1], 1.1, x + c * k - s * f[1], y + s * k + c * f[1], 1.1, i < 2 ? dull : gild); }
  }
  function greatArm(K, what) {                                             // 1 the upper arm, 2 the rest
    var s = K.shF, dx = WR[0] - EL[0], dy = WR[1] - EL[1];
    if (what !== 2) { C.next(); C.cap(s[0], s[1], 2.5, EL[0], EL[1], 1.9, ragF); }
    if (what === 1) return;
    C.next(); C.cap(EL[0], EL[1], 1.9, WR[0], WR[1], 1.8, ragF);
    C.next(); C.poly(CUFF, cuffSh, WR[0], WR[1], M.atan2(dy, dx) / RAD); greatHand(K);
  }

  // ---------------------------------------------------------------- what comes off him: squares, upwards, always at the same quiet rate, behind him
  function flakes(C, K) {
    var i, u, h, x, y, n, a, b;
    for (i = 0; i < 9; i++) {
      h = hash(i + 200); u = K.t * (0.20 + h * 0.12) + h * 7; n = u | 0; u -= n; a = hash(i * 31 + n * 7); b = hash(i * 17 + n * 13);
      if (i < 5) { x = K.sh[0] - 3 - a * 5; y = K.sh[1] - 1; } else { x = K.hip[0] - 4 - a * 11; y = 7 + b * 12; }
      x = C.X0 + (x - u * 9 + M.sin(u * 6 + i) * 1.6) * 2; y = C.Y0 - (y + u * 24) * 2; h = u < 0.55 ? 2 : 1; a = u < 0.4 ? BO[2] : u < 0.75 ? BO[1] : BO[0];
      C.glow(x, y, a); if (h > 1) { C.glow(x + 1, y, a); C.glow(x, y + 1, a); C.glow(x + 1, y + 1, a); }
    }
  }

  // ================================================================ how he moves. The great hand goes first; the rest of him is dragged after it
  // [wrist x, y, angle, curl] and the elbow, for every frame of every clip
  var REST = [19, 18.6, -84, 0.66], over = {};
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function clip(name, rows) { over[name] = rows.map(function (q, i) { return q.h ? q : mix(G.POSE.rival[name][i], q); }); }
  function idl(dy, dn, r, u, a) { return { h: [-1, 15.4 + dy], n: [2.4, 26 + dn], b: -0.9, f: [4, 0], g: [-4.4, 0], a: [-8.4, 15 + a], e: 1, s: 218, of: 1, fg: 1, r: r, u: u }; }
  clip('idle', [idl(0, 0, -9, REST, 0), idl(0, 0.2, -8, [19.2, 18.9, -83, 0.63], 0.1), idl(0, 0.35, -7, [19.3, 19.2, -82, 0.6], 0.2), idl(0, 0.3, -7, [19.3, 19.1, -82, 0.61], 0.2), idl(-0.1, 0, -9, [19.1, 18.7, -84, 0.66], 0.1), idl(-0.1, -0.2, -10, [19, 18.3, -85, 0.7], 0)]);
  clip('tell_S', [
    { u: [22, 22, -50, 0.4], fg: 1, of: 1 }, { u: [27, 34, -5, 0.2], fg: 0.8, of: 1, a: [-3, 38], e: 1 }, { u: [30, 41, 22, 0.02], fg: 0.6, of: 1, gl: 0, a: [-9.4, 37.4], e: 1 }, { u: [29.4, 40, 18, 0.06], fg: 0.6, of: 1, gl: 0, a: [-8.6, 38], e: 1 }, { u: [29.6, 40.5, 20, 0.04], fg: 0.6, of: 1, gl: 0, a: [-9, 37.6], e: 1 }]);
  clip('tell_G', [
    { u: [22, 16, -30, 0.4], fg: 1, of: 1 }, { u: [25, 14, 40, 0.2], fg: -0.6, of: 1 }, { u: [25, 15, 92, 0], fg: -1, of: 1, gl: 0 }, { u: [25, 16, 89, 0.03], fg: -1, of: 1, gl: 0 }, { u: [25, 15.5, 90, 0.02], fg: -1, of: 1, gl: 0 }]);
  clip('tell_F', [
    { u: [18, 12, -60, 0.5], fg: 1, of: 1 }, { u: [17, 8, -30, 0.35], fg: 1, of: 1 }, { u: [16, 6.4, -14, 0.3], fg: 1, of: 1, gl: 0 }, { u: [16, 6.6, -14, 0.32], fg: 1, of: 1, gl: 0 }, { u: [16, 6.5, -14, 0.31], fg: 1, of: 1, gl: 0 }]);
  clip('strike', [
    { u: [28, 40, 20, 0.04], fg: 0.6, of: 1 }, { u: [24, 38, 0, 0.2], fg: 0.5, of: 1 }, { u: [14, 26, -60, 0.3], fg: 0.2 }, { u: [-20, 34, -168, 0.15], fg: -0.4 }, { u: [-21, 31, -165, 0.2], fg: -0.4 }]);
  clip('guard', [{ u: [20, 20, 10, 0.4], fg: 0.3, of: 1 }, { u: [21, 24, 70, 0.15], fg: -0.8, of: 1 }, { u: [22, 25, 84, 0.05], fg: -0.9, of: 1 }, { u: [20, 19, 0, 0.4], fg: 0.2, of: 1 }]);
  clip('feint', [{ u: [21, 18, -60, 0.4], fg: 1, of: 1 }, { u: [25, 10, -28, 0.3], fg: 1, of: 1 }, { u: [25, 6.5, -12, 0.25], fg: 1, of: 1 }, { u: [23, 6.5, -14, 0.3], fg: 1, of: 1 }, { u: [-18, 24, -165, 0.2], fg: -0.4 }, { u: [-14, 20, -150, 0.3], fg: -0.4 }]);
  clip('hit', [{ u: [22, 36, 34, 0.06], fg: 0.5, of: 1 }, { u: [21, 30, 8, 0.15], fg: 0.6, of: 1 }, { u: [19, 16, -76, 0.5], fg: 1, of: 1 }]);
  clip('stagger', [{ u: [21, 44, 56, 0.05], fg: 0.4, of: 1 }, { u: [20, 36, 22, 0.1], fg: 0.5, of: 1 }, { u: [20, 20, -50, 0.3], fg: 0.9, of: 1 }, { u: [23, 8, -20, 0.32], fg: 1, of: 1, a: [-6, 12], s: 208, l: 20, e: 1 }, { u: [25, 6.4, -12, 0.3], fg: 1, of: 1, a: [-6, 9], s: 196, l: 20, e: 1 }, { u: [25, 6.4, -12, 0.3], fg: 1, of: 1, a: [-6, 9.2], s: 196, l: 20, e: 1 }, { u: [25, 6.4, -12, 0.32], fg: 1, of: 1, a: [-6, 8.8], s: 195, l: 20, e: 1 }]);
  clip('clash', [{ u: [18, 12, -50, 0.45], fg: 0.9, of: 1 }, { u: [18, 9, -36, 0.4], fg: 1, of: 1 }, { u: [18, 11, -48, 0.45], fg: 1, of: 1 }, { u: [20, 19, -40, 0.45], fg: 0.5, of: 1 }]);
  // the sword goes first and nobody minds it. The hand is the last thing to let go
  clip('death', [{ u: [22, 38, 40, 0.05], fg: 0.4, of: 1 }, { u: [22, 32, 20, 0.15], fg: 0.5, of: 1, a: [3, 20], s: -40 }, { u: [21, 24, -10, 0.3], fg: 0.7, of: 1, a: [-3, 13], s: -110 }, { u: [23, 14, -20, 0.4], fg: 1, of: 1, a: [-7, 7], s: 196 }, { u: [27, 6.4, -12, 0.5], fg: 1, of: 1, a: [-8, 2.4], s: 182, w: [-10, 0.8] }, { u: [31, 4.6, -3, 0.5], fg: 0.8, of: 1, a: [-6, 1.4], s: 180, w: [-10, 0.5] }, { u: [33, 3.6, 2, 0.02], fg: 0.5, of: 1, a: [-6, 1], s: 180, w: [-10, 0.5] }]);
  clip('dash', [{ u: [24, 22, -24, 0.4], fg: 0.8, of: 1 }, { u: [37, 28, 6, 0.1], fg: 0.4, of: 1 }, { u: [38, 26, 4, 0.08], fg: 0.4, of: 1 }, { u: [37, 27, 4, 0.12], fg: 0.4, of: 1 }]);
  clip('leap', [{ u: [21, 6.5, -14, 0.3], fg: 1, of: 1 }, { u: [16, 22, -84, 0.2], fg: 0.3, of: 1 }, { u: [26, 50, 40, 0.1], fg: 0.4, of: 1 }]);
  clip('air', [{ u: [29, 48, 24, 0.06], fg: 0.4, of: 1 }, { u: [29, 50, 28, 0.08], fg: 0.4, of: 1 }]);
  clip('fall', [{ u: [24, 62, 48, 0.05], fg: -0.5 }, { u: [24, 62, 50, 0.08], fg: -0.5 }]);
  clip('land', [{ u: [28, 6.2, -10, 0.2], fg: 1, of: 1 }, { u: [27, 6.3, -12, 0.26], fg: 1, of: 1 }, { u: [22, 13, -56, 0.5], fg: 1, of: 1, a: [-5, 13], s: 214, e: 1 }]);
  clip('spin', [{ u: [24, 34, 6, 0.1], fg: 0.5, of: 1 }, { u: [-26, 28, -172, 0.1], fg: 0.2 }, { u: [-22, 22, -160, 0.2], fg: -0.3 }, { u: [-14, 17, -130, 0.4], fg: -0.4 }]);
  clip('slash2', [{ u: [22, 10, -36, 0.4], fg: 1, of: 1 }, { u: [6, 9, -120, 0.3], fg: 0.3 }, { u: [-18, 26, -160, 0.12], fg: -0.3 }, { u: [-20, 32, -168, 0.12], fg: -0.3 }, { u: [2, 17, -110, 0.45], fg: 0.3 }]);
  clip('thrust', [{ u: [28, 38, 6, 0.06], fg: 0.5, of: 1 }, { u: [-20, 34, -168, 0.12], fg: -0.3 }, { u: [-21, 34, -170, 0.12], fg: -0.3 }, { u: [2, 17, -110, 0.4], fg: 0.3 }]);
  clip('parry', [{ u: [-19, 26, -168, 0.2], fg: -0.3 }, { u: [-20, 25, -165, 0.25], fg: -0.3 }, { u: [-10, 18, -130, 0.5], fg: -0.3 }]);
  clip('lock', [{ u: [21, 20, 62, 0.3], fg: -0.9, of: 1 }, { u: [22, 21, 64, 0.34], fg: -0.9, of: 1 }]);
  clip('launch', [{ u: [14, 52, 70, 0.1], fg: 0.3, of: 1 }, { u: [2, 56, 95, 0.15], fg: 0.3 }]);
  clip('tumble', [{ u: [4, 32, 80, 0.2], fg: 0.4 }, { u: [16, 8, -10, 0.3], fg: 0.4 }, { u: [26, 6, -10, 0.2], fg: 0.8, of: 1 }, { u: [26, 6.4, -12, 0.3], fg: 1, of: 1 }]);
  clip('skid', [{ u: [22, 6.2, -10, 0.36], fg: 1, of: 1 }, { u: [22, 6.2, -10, 0.4], fg: 1, of: 1 }]);
  clip('kneel', [{ u: [24, 6.4, -12, 0.32], fg: 1, of: 1 }, { u: [24, 6.5, -12, 0.36], fg: 1, of: 1 }]);
  clip('rise', [{ u: [24, 6.4, -12, 0.32], fg: 1, of: 1 }, { u: [23, 7.4, -22, 0.36], fg: 1, of: 1 }, { u: [20, 14, -70, 0.5], fg: 1, of: 1, a: [-4, 15], s: 225, e: 1 }, idl(0, 0, -7, REST, 0)]);
  clip('bow', [{ u: [21, 20, -40, 0.4], fg: 0.9, of: 1 }, { u: [21, 22, -30, 0.2], fg: 0.8, of: 1 }, { u: [21, 10, -30, 0.2], fg: 1, of: 1 }, { u: [21, 12, -50, 0.4], fg: 1, of: 1 }]);
  clip('sheathe', [{ u: [20, 17, -80, 0.6], fg: 1, of: 1 }, { u: [21, 14, -60, 0.5], fg: 1, of: 1 }, { u: [23, 9, -30, 0.35], fg: 1, of: 1 }, { u: [25, 6.4, -12, 0.3], fg: 1, of: 1 }]);
  clip('iai', [{ u: [-16, 24, -165, 0.12], fg: -0.3 }, { u: [-16, 26, -168, 0.14], fg: -0.3 }, { u: [-10, 20, -140, 0.3], fg: -0.3 }]);
  // he looks at what he holds, opens the hand a little, and shuts it again
  function show(u, r, n) { var p = idl(0, n, r, u, 0.2); p.fg = -1; return p; }
  clip('taunt', [idl(0, 0, -9, REST, 0), show([20, 22, -10, 0.6], -8, 0.1), show([19, 25, 50, 0.6], -6, 0.3), show([18, 27, 72, 0.5], -5, 0.4), show([18, 28, 80, 0.2], -4, 0.5), show([18, 28, 82, 0.12], -4, 0.5), show([18, 28, 82, 0.2], -5, 0.4), show([18, 27.4, 78, 0.6], -8, 0.2), show([18, 27, 76, 0.95], -11, 0), show([18, 27, 76, 1], -12, 0), show([19, 23, 10, 0.8], -10, 0), idl(0, 0, -9, REST, 0)]);
  // come: one finger after the other
  clip('taunt2', [show([22, 24, 30, 0.3], -8, 0), show([24, 27, 40, 0], -4, 0.3), show([23, 27, 48, 0.8], -10, 0), show([24, 27, 40, 0.05], -4, 0.3), show([21, 23, 0, 0.6], -8, 0)]);
  clip('victory', [idl(0, 0, -7, REST, 0), { u: [24, 26, 0, 0.2], fg: 0.8, of: 1, a: [-9, 19], s: 190, e: 1 }, { u: [28, 32, 10, 0.05], fg: 0.6, of: 1 }, { u: [20, 14, -40, 0.3], fg: 1, of: 1 }, { u: [20, 10, -40, 0.35], fg: 1, of: 1 }, { u: [20, 11, -44, 0.4], fg: 1, of: 1 }]);
  clip('unmask', [{ u: [18, 34, 96, 0.3], fg: -1, of: 1, a: [-8.4, 15], s: 218, l: 20, e: 1 }, { u: [17, 34, 104, 0.45], fg: -1, of: 1, a: [-7.6, 14.4], s: 216, l: 20, e: 1 }, { u: [20, 34, 90, 0.4], fg: -1, of: 1, a: [-8.6, 15], s: 218, l: 20, e: 1 }, { u: [25, 26, 20, 0.5], fg: 0.4, of: 1, a: [-7, 13.6], s: 214, l: 20, e: 1 }, { u: [25, 12, -30, 0.4], fg: 1, of: 1, a: [-7, 10], s: 204, l: 20, e: 1 }, { u: [23, 7, -16, 0.35], fg: 1, of: 1, a: [-8, 8], s: 198, l: 20, e: 1 }, { u: [21, 12, -60, 0.5], fg: 1, of: 1, a: [-8, 11], s: 206, l: 20, e: 1 }, { u: REST, fg: 1, of: 1, a: [-8.4, 14], s: 214, l: 20, e: 1 }]);

  var greave = mat([NI[0], WO[0], WO[1], WO[2], SN[4]], 0, 4.4), greaveF = mat([NI[0], WO[0], WO[1], WO[2]], 0, 3), shin = mat([NI[0], WO[0], WO[1], WO[2], BO[1], AU[2], AU[3]], 0, 4.4, function (t, along) { return along < 3 ? t + 2.4 : t; }), shinF = mat([NI[0], WO[0], WO[0], WO[1]], 0, 3.2);
  G.body('k3', {
    from: 'rival2', poses: 'rival', scale: [1.45, 1.66], face: 38, shoulder: 7.6, hipw: 2.5, drop: 3.2, arm: [11, 11.4], leg: [14.2, 14.2], ankle: 2, blade: 35.4, head: [7.6, 2],
    armw: [1.8, 1.4, 1.1], legw: [2.1, 1.6, 1.3], bladew: [2.6, 1.2], quillon: 3.6, cuff: false,
    mat: { arm: rag, armF: ragF, glove: rag, gloveF: ragF, leg: greave, legF: greaveF, boot: shin, bootF: shinF },
    greatArm: true, solid: [5, 4.4, 3.2], over: over,
    cloth: [
      { id: 'skirt', C: 13, N: 6, th: [10, 350], pin: 'hip', top: [3.4, 4], drop: 0, hem: [6.4, 8.4], len: 23, mem: 0.03, air: 2.6, col: skirtCol, sub: 2 },
      { id: 'mantle', C: 13, N: 8, th: [82, 306], pin: 'neck', top: [2.4, 3.4], drop: 1, yoke: [4.6, 9, 2.4, 0.6], hem: [9, 12.5], len: 41, mem: 0.02, air: 2.8, follow: 0.3, col: mantleCol, sub: 2 },
      { id: 'shawl', C: 13, N: 5, th: [74, 316], pin: 'neck', top: [2.7, 3.8], drop: 0.4, yoke: [5.2, 9.8, 2, 0.6], hem: [7, 11.4], len: 12, mem: 0.05, air: 2.4, follow: 0.4, col: shawlCol, sub: 2, solid: false },
      { id: 'slvA', chain: true, N: 7, len: 14, w: 2, wid: stripW, ph: 1, air: 2.8, mem: 0.008, at: function (K, o) { solveArm(K); o[0] = EL[0]; o[1] = EL[1]; o[2] = 0; }, col: stripCol, solid: false, sub: 1 },
      { id: 'slvB', chain: true, N: 8, len: 19, w: 2, wid: stripW, ph: 3, air: 3.2, mem: 0.008, at: function (K, o) { o[0] = (EL[0] + K.shF[0]) / 2; o[1] = (EL[1] + K.shF[1]) / 2; o[2] = 0; }, col: redStrip, solid: false, sub: 1 }
    ],
    live: function (P, s, a) { heldIn = a.held || ''; },
    draw: function (C, K) {
      var B = this; HELD = heldIn; heldIn = ''; solveArm(K);
      C.sheet(K.mantle, -1, -3); C.next(); C.sheet(K.shawl, -1, -3);
      if (!K.swN || K.sb) { C.arm(K, B, false, 0); C.blade(K, B); }
      C.next(); C.sheet(K.slvB, 0); greatArm(K, 1); if (!K.off) { C.next(); C.sheet(K.slvA, 0); greatArm(K, 2); }
      C.next(); C.sheet(K.skirt, -1);
      C.leg(K, B, true); C.leg(K, B, false);
      torso(K);
      C.next(); C.sheet(K.skirt, 1);
      C.next(); C.sheet(K.mantle, 2, -3); C.next(); C.sheet(K.mantle, 1); C.next(); C.sheet(K.shawl, 2, -3); C.next(); C.sheet(K.shawl, 1);
      cutout(K); if (K.swN && !K.sb) C.arm(K, B, false, 1);
      nape(K); face(K);
      if (K.off) { C.next(); C.sheet(K.slvA, 0); greatArm(K, 2); }
      if (K.swN && !K.sb) { C.blade(K, B); C.arm(K, B, false, 2); }
    },
    after: flakes
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
