// SHOW ME MY RIVAL - THE PENITENT (k1), the Rival of the first movement: whole porcelain, one hairline of gold.
// A closed bell of blood-red cloth with a white face and two white hands, held as in a portrait. What is wrong with him: he keeps the pose.
// Every flame in the place leans in the draught and his robe does not. See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, sin = C.wave, CL = P7.cloth, AU = P7.gold, BO = P7.bone, NI = P7.night, ST = P7.steel, VI = P7.violet;

  // ---------------------------------------------------------------- cloth
  var WN = new Uint8Array(128); (function () { for (var i = 0, k; i < 128; i++) { k = M.imul(i + 7, 374761393); WN[i] = ((k ^ (k >>> 13)) >>> 0) % 100; } })();
  function worn(U, n) { return WN[U * n & 127]; }
  var LINE = [NI[0], CL[0], CL[0], CL[1], CL[1]];
  function lining(V, T) { var t = 1.4 + T * 1.6 + V * 0.9; return LINE[t < 0 ? 0 : t > 4 ? 4 : t | 0]; }
  function red(t) { return CL[t < 0 ? 0 : t > 4 ? 4 : t | 0]; }
  function mantleCol(U, V, T, inner) {
    var p, t;
    if (inner) return V > 0.965 ? AU[1] : lining(V, T);
    p = sin(U * 50 + sin(V * 4 + U * 9) * 0.7); t = 1.15 + T * 2.3 + p * (0.35 + V * 0.8) - V * 0.3;
    if (V > 0.972) return worn(U, 70) < 22 ? CL[1] : AU[t < 1.6 ? 1 : 2];
    if (V > 0.95) return CL[0];
    if (V > 0.912 && V < 0.924) return worn(U, 90) < 38 ? red(t) : AU[1];
    if (U < 0.012 || U > 0.988) return CL[t < 1.4 ? 0 : 1];
    return red(t);
  }
  function capeCol(U, V, T, inner) {
    var p, t;
    if (inner) return lining(V, T);
    p = sin(U * 44 + 1); t = 1.5 + T * 2.3 + p * V * 0.6;
    if (V > 0.95) return CL[0];
    if (V > 0.88 && V < 0.93) return worn(U, 60) < 18 ? CL[1] : AU[t < 2.2 ? 1 : 2];
    if (U < 0.02 || U > 0.98) return CL[0];
    return red(t);
  }
  function robeCol(U, V, T, inner) {
    var p = sin(U * 60), t = 1.0 + T * 1.7 + p * (0.3 + V * 0.5);
    if (inner) return NI[0];
    if (V > 0.96) return CL[1];
    return ROBE[t < 0 ? 0 : t > 3 ? 3 : t | 0];
  }
  var ROBE = [NI[0], CL[0], VI[0], CL[1]];
  function tailCol(U, V, T, inner) { var t = (inner ? 0.6 : 2) + T * 1.5; if (V > 0.94) return AU[inner ? 1 : 2]; return CL[t < 0 ? 0 : t > 4 ? 4 : t | 0]; }

  function tailW(v) { return 1.2 + 1.8 * M.min(1, v * 2.2); }

  // the high collar: stiff, open in front, no simulation: a sheet set on the neck every frame
  var COL = C.grid(13, 4, { sub: 2, col: function (U, V, T, inner) {       // V 0 = the top edge
    var t;
    if (V < 0.07) return inner ? CL[2] : AU[T > 0.5 ? 2 : 1];
    if (inner) { t = 0.8 + T * 1.6 + (1 - V) * 1.2; return LINE[t < 0 ? 0 : t > 4 ? 4 : t | 0]; }
    t = 1.6 + T * 2.2 + sin(U * 40) * 0.25; return CL[t < 0 ? 0 : t > 4 ? 4 : t | 0];
  } }), PT = [0, 0, 0], NECK = { pin: 'neck' };
  function collar(K) {
    var i, j, th, v, b, r, hgt, o, w;
    for (j = 0; j < 13; j++) {
      th = (38 + (322 - 38) * j / 12) * M.PI / 180; b = 0.5 - 0.5 * M.cos(th);            // 0 in front, 1 behind
      w = M.abs(M.sin(th)); hgt = 3 + 10.6 * M.pow(b, 1.1) + 1.6 * w * b;      // low at the throat, as high as the crown behind
      for (i = 0; i < 4; i++) { v = 1 - i / 3; r = v * v; C.ringPt(NECK, K, th, 2.9 + (0.8 + 2.9 * b) * r, 3.8 + 3.0 * r, 1.2 - hgt * v, PT); o = i * 13 + j; COL.x[o] = PT[0] + 0.3; COL.y[o] = PT[1]; COL.z[o] = PT[2]; }
    }
  }

  // ---------------------------------------------------------------- the face
  function skull(v) { return M.sqrt(M.max(0, 1 - v * v)) * (v < 0 ? 1 + v * 0.20 : 1); }
  function cowlSh(lon, v, l) { var t = 0.6 + l * 2; return COWL[t < 0 ? 0 : t > 4 ? 4 : t | 0]; }
  var COWL = [NI[0], NI[0], NI[0], CL[0], CL[0]];
  var RY = 5.7, RX = 4.15;
  function maskSh(lon, v, l, X, Y, s) {
    if (lon > 76 || lon < -76) return lon > 84 || lon < -84 ? cowlSh(lon, v, l) : NI[0];
    return BO[C.calm(lon, v * RY * 2, l, 0, 0.7)];
  }
  // the first crack, and what it was mended with: from the crown, past the near eye, to the cheek. [lon, v]
  var CRACK = [6, 0.98, -9, 0.74, -7, 0.60, -30, 0.40, -47, 0.16, -45, -0.12, -55, -0.5];
  function seam(K, p, x, y) {
    var i, a = K.r * M.PI / 180, yaw = K.fy, X, Y, Z, px, py, pz, c = M.cos(a), s = M.sin(a), w;
    for (i = 0; i < p.length; i += 2) {
      w = (p[i] + yaw) * M.PI / 180; Z = M.cos(w); X = M.sin(w) * RX * skull(p[i + 1]); Y = p[i + 1] * RY;
      if (i && Z > 0.05 && pz > 0.05) C.line(x + px * c - py * s, y + px * s + py * c, x + X * c - Y * s, y + X * s + Y * c, i === 6 ? AU[5] : AU[4]);
      px = X; py = Y; pz = Z;
    }
  }
  function face(K) {
    var x = M.round(K.head[0] * 2) / 2, y = M.round(K.head[1] * 2) / 2, a = K.r * M.PI / 180, yaw = C.near(0, 29 + K.look);
    K.fy = yaw; C.next(); C.egg(x - 0.6 * M.cos(a), y + 0.2, K.r, yaw, RX + 0.5, RY + 0.5, skull, cowlSh);
    C.egg(x, y, K.r, yaw, RX, RY, skull, maskSh); seam(K, CRACK, x, y);
  }

  // ---------------------------------------------------------------- the hands: the same porcelain as the face. A portrait is a face and two hands
  var SKIN = mat('bone', 1.5, 3.4), SKINF = mat('bone', 0.9, 3);
  function hold(K, far) {                                    // four long fingers laid over the hilt, none of them gripping it
    var h = far ? K.handF : K.hand, e = far ? K.elF : K.el, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1, m = far ? SKINF : SKIN, i, a, c, s, x, y; dx /= L; dy /= L;
    C.next(); C.cap(h[0] - dx * 2, h[1] - dy * 2, 1.05, h[0] - dx * 0.4, h[1] - dy * 0.4, 1.35, m);
    if (far && K.fg > 0.5) { C.hand(h[0], h[1], M.atan2(dy, dx) * 180 / M.PI, m, true, 0); return; }
    C.cap(h[0] - dx * 0.4, h[1] - dy * 0.4, 1.45, h[0] + dx * 0.9, h[1] + dy * 0.9, 1.3, m); a = K.s * M.PI / 180; c = M.cos(a); s = M.sin(a);
    if (!K.w) { for (i = -1; i < 2; i++) C.px(h[0] + dx * 1.2 + c * i, h[1] + dy * 1.2 + s * i, BO[2]); return; }
    for (i = 0; i < 4; i++) { x = h[0] + dx * (0.7 + i * 0.1); y = h[1] + dy * 0.8 + 0.9 - i * 0.62; C.line(x, y, x + 1.7, y - 0.35, i & 1 ? BO[3] : BO[5]); C.line(x + 1.7, y - 0.35, x + 2.5 - i * 0.15, y - 1.2, i & 1 ? BO[2] : BO[4]); }
  }
  function forearm(K, far) {
    var h = far ? K.handF : K.hand, e = far ? K.elF : K.el, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    C.next(); C.cap(e[0], e[1], 2, h[0] - dx * 2.6, h[1] - dy * 2.6, 1.5, far ? plateF : plate); C.next(); C.poly(CUFFP, cuffSh, h[0], h[1], M.atan2(dy, dx) * 180 / M.PI);
    hold(K, far);
  }
  var CUFFP = [-8.4, -2.1, -2.6, -2.7, -2.2, -1.6, -2.2, 1.6, -2.6, 2.7, -8.4, 2.1];
  function cuffSh(x, y) { return x > -3.3 ? AU[y > 0.6 ? 3 : 2] : x > -3.8 ? CL[0] : CL[y > 0.9 ? 2 : y > -0.9 ? 1 : 0]; }

  // ---------------------------------------------------------------- the body under it
  var MAIL = function (t, along, side, X, Y) { return (Y & 1) === 0 && (X + (Y & 2)) % 4 === 0 ? t + 0.9 : t; };
  var mail = mat([NI[0], NI[1], NI[2], ST[1], ST[2]], 0.2, 2.9, MAIL), mailF = mat([NI[0], NI[1], NI[1], NI[2]], 0, 2.4), plate = mat([NI[0], ST[0], ST[1], ST[1], ST[2], ST[4]], -0.1, 4.9), plateF = mat([NI[0], ST[0], ST[1], ST[2]], 0, 3);
  var TAB = [-1.3, 0, 1.9, 0, 2.2, -19, -1.0, -18];
  function tabCol(x) { return x > 1.4 || x < -0.8 ? AU[2] : CL[x > 0.6 ? 2 : 1]; }
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, w = 0.82 + 0.18 * M.abs(K.cos);
    C.next(); C.cap(m[0], m[1], 3.7 * w, h[0], h[1] + 0.6, 3.9 * w, mail); C.cap(n[0] - U[0] * 5.2, n[1] - U[1] * 5.2, 5.0 * w, m[0], m[1], 3.7 * w, mail);
    if (K.cos > -0.2) {                                                  // a tabard, a girdle, and the medal of his order
      C.next(); C.poly(TAB, tabCol, m[0] + F[0] * 1.6 * K.sin / 0.62 + U[0] * 9, m[1] + F[1] * 1.6 + U[1] * 9, M.atan2(U[1], U[0]) * 180 / M.PI - 90);
      C.next(); C.line(h[0] - 3.7, h[1] + 3.2, h[0] + 3.7, h[1] + 2.4, AU[2], 2); C.cap(h[0] + 1.6, h[1] + 2.6, 1.3, h[0] + 1.6, h[1] + 2.6, 1.3, GOLD);
    }
    C.next(); C.cap(n[0] - U[0] * 1.5, n[1] - U[1] * 1.5, 2.7, n[0] + U[0] * 2.4, n[1] + U[1] * 2.4, 2.3, plateF);
  }
  var GOLD = mat('gold', 1.6, 3);

  G.body('k1', {
    from: 'rival', poses: 'rival', scale: [1.45, 1.66], face: 38, shoulder: 7.4, hipw: 2.4, drop: 3.2, arm: [11, 11.4], leg: [14.2, 14.2], ankle: 2, blade: 35.4, head: [7.8, 1.2],
    armw: [2.6, 1.9, 1.45], legw: [3, 2.1, 1.6], bladew: [2.6, 1.2], quillon: 4,
    mat: { arm: mail, armF: mailF, glove: plate, gloveF: plateF, leg: mail, legF: mailF, boot: plate, bootF: plateF },
    solid: [5.2, 5, 3.9],
    over: { idle: [                                            // face, hands, sword: turned a little to whoever is painting him
      { h: [0, 16.2], n: [0, 28], b: 0.2, f: [3, 0], g: [-2.6, 0], a: [6.4, 21.4], e: -1, s: -90, o: [7.2, 22.7], oe: -1, of: 1, y: -9, t: 0 },
      { h: [0, 16.2], n: [0, 28], b: 0.2, f: [3, 0], g: [-2.6, 0], a: [6.4, 21.4], e: -1, s: -90, o: [7.2, 22.7], oe: -1, of: 1, y: -9, t: 0 }] },
    cloth: [
      { id: 'robe', C: 11, N: 6, th: [4, 356], pin: 'hip', top: [3.6, 4.3], drop: -1, hem: [7, 8.8], len: 24.5, mem: 0.05, air: 2, still: true, col: robeCol, sub: 2 },
      { id: 'mantle', C: 15, N: 9, th: [14, 346], pin: 'neck', top: [2.4, 3.4], drop: 1, yoke: [4.8, 9.4, 2.6, 0.8], hem: [11, 14.5], len: function (th) { var b = 0.5 - 0.5 * M.cos(th * M.PI / 180); return 42 + 7 * b * b; }, mem: 0.03, air: 2.2, follow: 0.4, still: true, col: mantleCol, sub: 2 },
      { id: 'cape', C: 15, N: 5, th: [24, 336], pin: 'neck', top: [2.6, 3.7], drop: 0.6, yoke: [5.4, 10.2, 2.2, 0.8], hem: [8, 12.4], len: 14, mem: 0.06, air: 2, follow: 0.45, still: true, col: capeCol, sub: 2, solid: false },
      { id: 'tailA', chain: true, N: 10, len: 34, w: 2.6, wid: tailW, ph: 0, air: 3.4, mem: 0.004, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 4 * K.sin / 0.62 - K.U[0] * 4; o[1] = K.neck[1] - K.F[1] * 4 - K.U[1] * 4; o[2] = -1; }, still: true, col: tailCol, solid: false },
      { id: 'tailB', chain: true, N: 9, len: 28, w: 2.3, wid: tailW, ph: 2, air: 3.9, mem: 0.004, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 3 * K.sin / 0.62 - K.U[0] * 3; o[1] = K.neck[1] - K.F[1] * 3 - K.U[1] * 3; o[2] = 2; }, still: true, col: tailCol, solid: false }
    ],
    draw: function (C, K) {
      var B = this;
      collar(K); C.sheet(K.tailA, 0); C.next(); C.sheet(K.tailB, 0);
      C.next(); C.sheet(K.mantle, -1, -4.5); C.next(); C.sheet(K.cape, -1, -4.5);
      if (!K.swN || K.sb) { C.arm(K, B, false, 1); forearm(K, false); C.blade(K, B); }
      if (!K.off) { C.arm(K, B, true, 1); forearm(K, true); }
      C.next(); C.sheet(K.robe, -1);
      C.leg(K, B, true); C.leg(K, B, false);
      torso(K);
      C.next(); C.sheet(K.robe, 1);
      if (K.swN && !K.sb) C.arm(K, B, false, 1);
      if (K.off) C.arm(K, B, true, 1);
      C.next(); C.sheet(K.mantle, 2, -4.5); C.next(); C.sheet(K.cape, 2, -4.5); C.next(); C.sheet(COL, -1);
      C.next(); C.sheet(K.mantle, 1); C.next(); C.sheet(K.cape, 1);
      face(K);
      C.next(); C.sheet(COL, 1);
      K.w = K.clip === 'idle';
      if (K.swN && !K.sb) { C.blade(K, B); if (!K.w) { if (K.off) forearm(K, true); forearm(K, false); } else { forearm(K, false); if (K.off) forearm(K, true); } } else if (K.off) forearm(K, true);
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
