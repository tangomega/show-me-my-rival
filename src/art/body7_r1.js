// SHOW ME MY RIVAL - THE DUELIST (r1), the Rival of fights 1 to 6: the same red and the same white face as the Penitent
// (body7_1.js) before he was mended. A short cape, a split coat, boots you can see, one scarf. No gold: gold is what the
// seventh fight does to him. He wears the mask the player chose in the settings. See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, CL = P7.cloth, BO = P7.bone, NI = P7.night, ST = P7.steel;

  // ---------------------------------------------------------------- cloth
  function worn(U, n) { var k = M.imul((U * n | 0) + 7, 374761393); return ((k ^ (k >>> 13)) >>> 0) % 100; }
  var LINE = [NI[0], CL[0], CL[0], CL[1], CL[1]];
  function lining(V, T) { var t = 1.4 + T * 1.6 + V * 0.9; return LINE[t < 0 ? 0 : t > 4 ? 4 : t | 0]; }
  function red(t) { return CL[t < 0 ? 0 : t > 4 ? 4 : t | 0]; }
  function capeCol(U, V, T, inner) {
    var t, k = worn(U, 26) / 100;
    if (V > 0.86 + k * 0.14) return 0;                                   // a hem that has seen some fights
    if (inner) return lining(V, T);
    t = 1.35 + T * 2.4 + M.sin(U * 42 + M.sin(V * 4 + U * 9) * 0.7) * (0.3 + V * 0.8) - V * 0.25;
    if (V > 0.80 + k * 0.14) return CL[0];
    if (U < 0.016 || U > 0.984) return CL[0];
    return red(t);
  }
  function coatCol(U, V, T, inner) {
    var t = 1.1 + T * 2 + M.sin(U * 52) * (0.2 + V * 0.6);
    if (inner) return NI[0];
    if (V > 0.93) return CL[0];
    return ROBE[t < 0 ? 0 : t > 4 ? 4 : t | 0];
  }
  var ROBE = [NI[0], CL[0], CL[0], CL[1], CL[2]];
  function tailCol(U, V, T, inner) { var t = (inner ? 0.6 : 2) + T * 1.5; if (V > 0.92 && worn(U, 9) < 50) return 0; return CL[t < 0 ? 0 : t > 4 ? 4 : t | 0]; }

  function tailW(v) { return 1.2 + 1.8 * M.min(1, v * 2.2); }

  // the high collar: stiff, open in front, no simulation: a sheet set on the neck every frame
  var COL = C.grid(13, 4, { sub: 2, col: function (U, V, T, inner) {       // V 0 = the top edge
    var t;
    if (V < 0.07) return inner ? CL[2] : CL[T > 0.5 ? 4 : 3];
    if (inner) { t = 0.8 + T * 1.6 + (1 - V) * 1.2; return LINE[t < 0 ? 0 : t > 4 ? 4 : t | 0]; }
    t = 1.6 + T * 2.2 + M.sin(U * 40) * 0.25; return CL[t < 0 ? 0 : t > 4 ? 4 : t | 0];
  } }), PT = [0, 0, 0], NECK = { pin: 'neck' };
  function collar(K) {
    var i, j, th, v, b, r, hgt, o, w;
    for (j = 0; j < 13; j++) {
      th = (38 + (322 - 38) * j / 12) * M.PI / 180; b = 0.5 - 0.5 * M.cos(th);            // 0 in front, 1 behind
      w = M.abs(M.sin(th)); hgt = 2.4 + 5.4 * M.pow(b, 1.1) + 1.6 * w * b;     // low at the throat, to the ears behind
      for (i = 0; i < 4; i++) { v = 1 - i / 3; r = v * v; C.ringPt(NECK, K, th, 2.9 + (0.8 + 2.9 * b) * r, 3.8 + 3.0 * r, 1.2 - hgt * v, PT); o = i * 13 + j; COL.x[o] = PT[0] + 0.3; COL.y[o] = PT[1]; COL.z[o] = PT[2]; }
    }
  }

  // ---------------------------------------------------------------- the face
  function skull(v) { return M.sqrt(M.max(0, 1 - v * v)) * (v < 0 ? 1 + v * 0.20 : 1); }
  function cowlSh(lon, v, l) { var t = 0.6 + l * 2; return COWL[t < 0 ? 0 : t > 4 ? 4 : t | 0]; }
  var COWL = [NI[0], NI[0], NI[0], CL[0], CL[0]];
  var RY = 5.7, RX = 4.15;
  function maskSh(lon, v, l, X, Y, s) {
    var a = M.abs(lon), y = v * RY * 2, t, e, o;                        // y in fine pixels from the middle of the face
    if (a > 76) return a > 84 ? cowlSh(lon, v, l) : NI[0];
    // the eyes: two narrow cuts, falling to the outside; the brow throws its shadow on them
    e = 0.9 - (a - 22) * 0.045;
    if (a > 9 && a < 42) { o = y - e; if (o > -0.6 && o <= 0.7) return NI[0]; if (o > 0.7 && o <= 1.9) return BO[1]; if (o > 1.9 && o <= 3.1) return a > 32 ? BO[3] : BO[2]; if (o <= -0.6 && o > -1.7) return BO[3]; }
    // the nose: a long ridge, light on this side of it, shadow on the other
    if (y > -4.2 && y < 4) { if (lon < -2 && lon > -11) return y < 2 ? BO[3] : BO[4]; if (lon >= -2 && lon < 7) return BO[5]; }
    if (y > -5.2 && y <= -4.2 && lon < 3 && lon > -10) return BO[2];
    // the mouth, closed on something it will not say
    if (a < 19 && y > -8.1 && y <= -7.1) return a > 13 ? BO[2] : BO[0];
    if (a > 34 && a < 60 && y < -1 && y > -7) { t = 1.9 + l * 2.6; return BO[t < 1 ? 1 : t > 4 ? 4 : t | 0]; }
    t = 2.5 + l * 2.6; if (a > 60) t -= 1.1; if (v < -0.82) t -= 1;
    return BO[t < 1 ? 1 : t > 4 ? 4 : t | 0];
  }
  // the other masks: what each one paints over the plain face. a = degrees from the middle, y = fine pixels up from it
  var FACES = {
    mourner: function (lon, y, c) { var a = M.abs(lon); return a > 18 && a < 30 && y < -0.6 && y > -8 - (lon > 0 ? 2 : 0) ? CL[2] : c === NI[0] ? c : BO[M.max(1, BO.indexOf(c) - 1)]; },
    jester: function (lon, y, c) { if (lon > 0 === y > -1) return c === NI[0] ? BO[4] : NI[1]; return y > -9 && y < -6 && M.abs(y + 6.4 - lon * lon * 0.0022) < 0.9 ? NI[0] : c; },
    kintsugi: function (lon, y, c) { return M.abs(lon + 6 + y * 3.1) < 4 || y < 1 && M.abs(lon - 34 - y * 4) < 4 ? P7.gold[3] : c; },
    blank: function (lon, y, c) { var a = M.abs(lon); return a > 76 ? c : BO[a > 58 ? 2 : lon < 10 ? 4 : 3]; }
  };
  var over = null;
  function wornSh(lon, v, l, X, Y, s) { var c = maskSh(lon, v, l, X, Y, s); return M.abs(lon) > 76 ? c : over(lon, v * RY * 2, c); }
  function face(K) {
    var x = M.round(K.head[0] * 2) / 2, y = M.round(K.head[1] * 2) / 2, a = K.r * M.PI / 180, yaw = C.near(0, 29 + K.look);
    K.fy = yaw; C.next(); C.egg(x - 0.6 * M.cos(a), y + 0.2, K.r, yaw, RX + 0.5, RY + 0.5, skull, cowlSh);
    C.egg(x, y, K.r, yaw, RX, RY, skull, (over = FACES[K.mask]) ? wornSh : maskSh);
  }

  // ---------------------------------------------------------------- the body under it
  var MAIL = function (t, along, side, X, Y) { return (Y & 1) === 0 && (X + (Y & 2)) % 4 === 0 ? t + 0.9 : t; };
  var mail = mat([NI[0], NI[1], NI[2], ST[1], ST[2]], 0.2, 2.9, MAIL), mailF = mat([NI[0], NI[1], NI[1], NI[2]], 0, 2.4), plate = mat([NI[0], ST[0], ST[1], ST[1], ST[2], ST[4]], -0.1, 4.9), plateF = mat([NI[0], ST[0], ST[1], ST[2]], 0, 3);
  var trouser = mat([NI[0], NI[1], NI[2], P7.stone[3], P7.stone[4]], 0.3, 3), trouserF = mat([NI[0], NI[1], P7.stone[2]], 0, 2.2), boot = mat([P7.wood[0], P7.wood[1], P7.wood[2], P7.wood[3], P7.wood[4]], 0.1, 3.4), bootF = mat([P7.wood[0], P7.wood[1], P7.wood[2]], 0, 2.2);
  var TAB = [-1.3, 0, 1.9, 0, 2.2, -19, -1.0, -18];
  function tabCol(x) { return CL[x > 1.2 ? 2 : 1]; }
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, w = 0.82 + 0.18 * M.abs(K.cos);
    C.next(); C.cap(m[0], m[1], 3.7 * w, h[0], h[1] + 0.6, 3.9 * w, mail); C.cap(n[0] - U[0] * 5.2, n[1] - U[1] * 5.2, 5.0 * w, m[0], m[1], 3.7 * w, mail);
    if (K.cos > -0.2) {                                                  // a tabard, a girdle, and the medal of his order
      C.next(); C.poly(TAB, tabCol, m[0] + F[0] * 1.6 * K.sin / 0.62 + U[0] * 9, m[1] + F[1] * 1.6 + U[1] * 9, M.atan2(U[1], U[0]) * 180 / M.PI - 90);
      C.next(); C.line(h[0] - 3.7, h[1] + 3.2, h[0] + 3.7, h[1] + 2.4, P7.wood[3], 2); C.cap(h[0] + 1.6, h[1] + 2.6, 1.1, h[0] + 1.6, h[1] + 2.6, 1.1, plate);
    }
    C.next(); C.cap(n[0] - U[0] * 1.5, n[1] - U[1] * 1.5, 2.7, n[0] + U[0] * 2.4, n[1] + U[1] * 2.4, 2.3, plateF);
  }

  G.body('r1', {
    from: 'rival', poses: 'rival', scale: [1.42, 1.58], face: 38, shoulder: 6.8, hipw: 2.4, drop: 3, arm: [10.4, 10.8], leg: [13.6, 13.6], ankle: 2, blade: 34, head: [7.4, 1.2],
    armw: [2.6, 1.9, 1.45], legw: [3.1, 2.2, 1.7], bladew: [2.4, 1.1], quillon: 3.6, hilt: P7.wood,
    mat: { arm: mail, armF: mailF, glove: plate, gloveF: plateF, leg: trouser, legF: trouserF, boot: boot, bootF: bootF },
    solid: [5, 4.7, 3.7],
    cloth: [
      { id: 'coat', C: 11, N: 6, th: [16, 344], pin: 'hip', top: [3.7, 4.4], drop: -1.5, hem: [7.4, 9.4], len: function (th) { return 15 + 4 * (0.5 - 0.5 * M.cos(th * M.PI / 180)); }, mem: 0.045, air: 2.2, col: coatCol, sub: 2 },
      { id: 'cape', C: 15, N: 8, th: [30, 330], pin: 'neck', top: [2.6, 3.6], drop: 0.8, yoke: [5, 9.4, 2.4, 0.8], hem: [9, 12.6], len: function (th) { var b = 0.5 - 0.5 * M.cos(th * M.PI / 180); return 15 + 15 * b * b; }, mem: 0.03, air: 2.4, follow: 0.45, col: capeCol, sub: 2 },
      { id: 'tail', chain: true, N: 10, len: 27, w: 2.2, wid: tailW, ph: 0, air: 3.6, mem: 0.004, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 3.4 * K.sin / 0.62 - K.U[0] * 1; o[1] = K.neck[1] - K.F[1] * 3.4 - K.U[1] * 1; o[2] = -1; }, col: tailCol, solid: false }
    ],
    draw: function (C, K) {
      var B = this;
      collar(K); C.sheet(K.tail, 0);
      C.next(); C.sheet(K.cape, -1, -4.5);
      if (!K.swN || K.sb) { C.arm(K, B, false, 0); C.blade(K, B); }
      if (!K.off) C.arm(K, B, true, 0);
      C.next(); C.sheet(K.coat, -1);
      C.leg(K, B, true); C.leg(K, B, false);
      torso(K);
      C.next(); C.sheet(K.coat, 1);
      if (K.swN && !K.sb) C.arm(K, B, false, 1);
      if (K.off) C.arm(K, B, true, 1);
      C.next(); C.sheet(K.cape, 2, -4.5); C.next(); C.sheet(COL, -1);
      C.next(); C.sheet(K.cape, 1);
      face(K);
      C.next(); C.sheet(COL, 1);
      if (K.off) C.arm(K, B, true, 2);
      if (K.swN && !K.sb) { C.blade(K, B); C.arm(K, B, false, 2); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
