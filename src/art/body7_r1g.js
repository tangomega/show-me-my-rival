// SHOW ME MY RIVAL - THE ONE THAT CAME BACK (r1g): the duelist (body7_r1.js) you killed in the last run, stood up again in fight 4.
// The colour has run out of him, only the lining remembers red. The cape hangs in strips, one arm hangs dead, part of the
// face is missing and there is nothing behind it. Six wounds, each cut by the shape of the blow that made it.
// Wounds and eyes are painted in marker indices (MW, ME) that mean nothing to the palette; the actor's map7 gives them their
// colours each frame, so they beat, flash and burn while the body itself stands still between two steps.
// What it shows is the look object of R.GhostLook (src/art/ghost.js), found on the actor as a.glook. See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, CL = P7.cloth, BO = P7.bone, NI = P7.night, SO = P7.stone, ST = P7.steel, VI = P7.violet, TE = P7.teal, EM = P7.ember, GO = P7.gold;
  var MW = 128, ME = 152, MS = 154, RAD = M.PI / 180;           // wound w, tone t: MW + w * 4 + t (halo, torn edge, light, core). eye: rim, core. MS: a smouldering cut
  // What a wound's four tones are at rest (its core beats between two), and open again (core: two more)
  var REST = { S: [CL[1], CL[2], CL[4], EM[3], CL[5]], G: [TE[0], TE[1], TE[3], TE[4], P7.patina[3]], F: [VI[1], VI[2], VI[3], VI[4], VI[3]], B: [CL[0], CL[1], CL[3], CL[4], CL[3]] };
  var BURN = { S: [CL[2], CL[4], EM[3], GO[5], EM[4]], G: [TE[1], TE[3], TE[4], ST[5], P7.patina[3]], F: [VI[2], VI[3], VI[4], BO[5], VI[4]], B: [CL[1], CL[2], CL[4], CL[5], CL[4]] };
  var LAMP = { S: [1, 0.36, 0.2], G: [0.45, 0.85, 0.95], F: [0.75, 0.42, 1], B: [0.9, 0.16, 0.14] };
  var SAMPLE = { scars: ['S', 'G', 'F', 'B', 'S', 'G'], burn: 2, heat: 1, eyes: 1, lit: 6, dim: 1, flash: [0, 0, 0, 0, 0, 0] };      // what a still shows
  var look = null, st = null, scars = SAMPLE.scars;

  // ---------------------------------------------------------------- the wounds: x, y in game units from the middle, y up -> tone 0..3, or -1
  function hole(k, x, y) {
    var r, a, d, w, q;
    if (k === 'S') {                                                     // a long cut, open in the middle
      a = x * 0.62 + y * 0.78; d = M.abs(x * 0.78 - y * 0.62 + a * a * 0.02); if (M.abs(a) > 7.4) return -1; w = 1.5 * (1 - a * a / 55);
      return d < w * 0.42 ? 3 : d < w ? 2 : d < w + 0.6 ? 1 : d < w + 1.7 ? 0 : -1;
    }
    if (k === 'G') {                                                     // struck, and burst like a plate
      r = M.sqrt(x * x + y * y); if (r > 6) return -1; if (r < 1.2) return 3; a = M.atan2(y, x) / RAD + 372; q = (a % 72) - 36; a = (a / 72 | 0) % 5; w = 4 + a * 7 % 3;
      d = r * M.abs(M.sin((q + (r > 2.8 ? 13 : 0)) * RAD)); if (r < w) { if (d < 0.45) return r < 3 ? 3 : 2; if (d < 0.9) return r < 2.6 ? 2 : 1; } return r < 2 ? 2 : r < 3.6 ? 0 : d < 1.4 && r < w ? 0 : -1;
    }
    if (k === 'F') {                                                     // a point went in: a hole with nothing in it, and four rays
      r = M.sqrt(x * x + y * y); if (r < 0.75) return 1; if (r < 1.6) return 3; if (r < 2.1) return 2; d = M.min(M.abs(x), M.abs(y)); w = M.abs(x) > M.abs(y) ? 3.6 : 5.6;
      return r < w && d < 0.55 * (1 - r / w) + 0.2 ? (r < w * 0.7 ? 3 : 2) : r < 2.8 ? 1 : r < 3.8 ? 0 : -1;
    }
    if (y > -0.6) { d = M.abs(y - 0.2 + x * x * 0.05); w = 0.95 * (1 - x * x / 12); return M.abs(x) > 3.4 ? -1 : d < w * 0.5 ? 3 : d < w ? 2 : d < w + 0.7 ? 1 : -1; }        // it runs, and has not stopped
    a = M.abs(x - 0.9 - M.sin(y * 0.7) * 0.3); q = M.abs(x + 1.3 - M.sin(y * 0.9 + 2) * 0.3);
    if (y > -8.4) { w = y < -6.6 ? 0.95 : 0.5; if (a < w) return a < 0.28 || y < -7 ? 3 : 2; if (a < w + 0.5) return 1; } if (y > -4.6 && q < 0.4) return 2; return y > -4.8 && q < 0.9 ? 1 : -1;
  }
  // where they sit on the cape, some twice: what goes in on one side comes out on the other. [wound, U, V, turn: 1 or -1]
  var CAPE = [4, 0.19, 0.2, 1, 1, 0.215, 0.6, -1, 3, 0.55, 0.32, 1, 1, 0.68, 0.5, 1];
  function onCape(U, V) {
    var i, t, x, y, best = -1;
    for (i = 0; i < CAPE.length; i += 4) { x = (U - CAPE[i + 1]) * 46; y = (CAPE[i + 2] - V) * 26; if (x > 7 || x < -7 || y > 7 || y < -9) continue; t = hole(scars[CAPE[i]], x * CAPE[i + 3], y); if (t >= 0) best = MW + CAPE[i] * 4 + t; }
    return best;
  }
  // on a limb or the chest: only where there is already something to wound
  function stamp(w, x, y, ang, k) {
    var X, Y, c = M.cos(ang * RAD) / k, s = M.sin(ang * RAD) / k, X1 = C.X0 + x * 2 | 0, Y1 = C.Y0 - y * 2 | 0, dx, dy, t, n = M.ceil(17 * k);
    for (Y = -n; Y <= n; Y++) for (X = -n; X <= n; X++) { if (!C.at(X1 + X, Y1 + Y)) continue; dx = X / 2; dy = -Y / 2; t = hole(scars[w], dx * c + dy * s, dy * c - dx * s); if (t >= 0) C.set(X1 + X, Y1 + Y, MW + w * 4 + t); }
  }

  // ---------------------------------------------------------------- cloth
  function worn(U, n) { var k = M.imul((U * n | 0) + 7, 374761393); return ((k ^ (k >>> 13)) >>> 0) % 100; }
  function pick(r, t) { return r[t < 0 ? 0 : t > r.length - 1 ? r.length - 1 : t | 0]; }
  var ASH = [SO[1], SO[2], SO[3], SO[4], SO[5]], DUSK = [NI[0], SO[1], SO[1], SO[2], SO[3]], LINE = [NI[0], SO[0], CL[0], CL[0], CL[1]];
  // strips: n of them round the cloth, each torn off at its own length. -> 0 a gap, 1 a frayed edge, 2 cloth
  function strips(U, V, n, from, k) {
    var u = U * n + M.sin(V * 5 + U * 21) * 0.10, i = u | 0, f = u - i, e = worn(i / n + 0.001, n), end = from + 0.34 + (e / 100) * (0.68 - from), g;
    end += (worn(U, 90) - 50) * 0.0013; if (V > end) return 0;
    if (V < from + (e % 7) * 0.03) return 2;
    g = 0.06 + (V - from) * k * (0.7 + (e % 5) * 0.14); if (V > end - 0.16) g += (V - end + 0.16) * 2.2 * (e & 1 ? f : 1 - f);      // it narrows to a point, to one side
    return f < g ? 0 : f < g + 0.10 || V > end - 0.03 ? 1 : 2;
  }
  function capeCol(U, V, T, inner) {
    var t, s, w = inner ? -1 : onCape(U, V);
    if (w >= 0) return w;
    s = strips(U, V, 11, 0.32, 0.85); if (!s) return 0;
    if (inner) return pick(LINE, 1.4 + T * 1.6 + V * 0.9);
    if (s === 1) return V > 0.6 ? SO[4] : SO[1];
    if (U < 0.016 || U > 0.984) return SO[1];
    t = 1.15 + T * 2.5 + M.sin(U * 42 + M.sin(V * 4 + U * 9) * 0.7) * (0.3 + V * 0.7) + (0.4 - V) * 0.9;
    return pick(ASH, t);
  }
  function coatCol(U, V, T, inner) { var s = strips(U, V, 7, 0.45, 0.5); return !s ? 0 : inner ? NI[0] : s === 1 ? SO[2] : pick(DUSK, 1.5 + T * 2 + M.sin(U * 52) * (0.2 + V * 0.6)); }
  function ragCol(U, V, T, inner) { if (V > 0.6 && worn(V, 34) < (V - 0.6) * 190 && (U < 0.5) === ((V * 34 & 1) === 0)) return 0; return inner ? pick(LINE, 1 + T * 2) : pick(ASH, 1.6 + T * 1.6 - V * 0.6); }
  function ragW(v) { return 3.6 * (1 - v * 0.75); }
  function rag(id, x, y, z, len, air, ph) {                        // a strip that has almost come off: it hangs from the shoulders by itself
    return { id: id, chain: true, N: 9, len: len, w: 3, wid: ragW, ph: ph, air: air, mem: 0.006, solid: false, col: ragCol, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * x - K.U[0] * y; o[1] = K.neck[1] - K.F[1] * x - K.U[1] * y; o[2] = z; } };
  }

  // the high collar, broken off on one side
  var COL = C.grid(13, 4, { sub: 2, col: function (U, V, T, inner) {
    var k = worn(U, 23) / 100, t; if (U > 0.52 ? V < 0.5 * M.min(1, (U - 0.52) * 9) + k * 0.2 : V < k * 0.13) return 0;
    if (inner) return pick(LINE, 0.8 + T * 1.6 + (1 - V) * 1.2);
    t = 1.5 + T * 2.1 + M.sin(U * 40) * 0.25; return pick(ASH, t);
  } }), PT = [0, 0, 0], NECK = { pin: 'neck' };
  function collar(K) {
    var i, j, th, v, b, r, hgt, o, w;
    for (j = 0; j < 13; j++) {
      th = (38 + 284 * j / 12) * RAD; b = 0.5 - 0.5 * M.cos(th); w = M.abs(M.sin(th)); hgt = 2.4 + 5.4 * M.pow(b, 1.1) + 1.6 * w * b;
      for (i = 0; i < 4; i++) { v = 1 - i / 3; r = v * v; C.ringPt(NECK, K, th, 2.9 + (0.8 + 2.9 * b) * r, 3.8 + 3.0 * r, 1.2 - hgt * v, PT); o = i * 13 + j; COL.x[o] = PT[0] + 0.3; COL.y[o] = PT[1]; COL.z[o] = PT[2]; }
    }
  }

  // ---------------------------------------------------------------- the face: the same mask, after
  function skull(v) { return M.sqrt(M.max(0, 1 - v * v)) * (v < 0 ? 1 + v * 0.20 : 1); }
  var COWL = [NI[0], NI[0], SO[0], SO[1], SO[2]], RY = 5.7, RX = 4.15, PALE = [BO[0], BO[1], BO[2], BO[3], BO[4]];
  function cowlSh(lon, v, l) { return pick(COWL, 0.6 + l * 2.4); }
  function maskSh(lon, v, l) {
    var a = M.abs(lon), y = v * RY * 2, t, o, e;
    if (a > 76) return a > 84 ? cowlSh(lon, v, l) : NI[0];
    // what is gone: the far half of the jaw. Behind it is no one
    e = -3.6 - (lon - 14) * 0.13 + ((lon + 40) % 13 < 6 ? 0.9 : 0); if (lon > 14 && y < e) return y > e - 1.1 ? BO[1] : NI[0];
    o = y - 0.9 + (a - 22) * 0.045;                                      // the eyes: holes now, and something in them
    if (a > 5 && a < 46 && o > -2.5 && o < 2.1 - (a > 38 ? 1 : 0)) return a > 14 && a < 36 && o > -1.1 && o < 1.1 ? (a > 18 && a < 32 && o > -0.6 && o < 0.7 ? ME + 1 : ME) : NI[0];
    t = hole(scars[5], (lon + 34) * 0.15, (y - 6) * 1.05); if (t >= 0) return MW + 20 + t;
    if (a > 18 && a < 27 && y < 0 && y > -9 + (lon > 0 ? 3 : 0)) return a > 21 && a < 25 ? NI[1] : BO[1];                     // soot, where tears would run
    if (y > -4.2 && y < 4) { if (lon < -2 && lon > -11) return BO[2]; if (lon >= -2 && lon < 7) return BO[4]; }
    if (y > -5.2 && y <= -4.2 && lon < 3 && lon > -10) return BO[1];
    e = y + 6.6 + a * a * 0.0032; if (a < 25 && e > -0.7 && e <= 0.8) return NI[0];                                         // the mouth has come open, and turned down
    t = 1.9 + l * 2.5; if (a > 34 && a < 62 && y < -1 && y > -8) t -= 0.9; if (a > 60) t -= 1; if (v < -0.82) t -= 1;
    return PALE[t < 1 ? 1 : t > 4 ? 4 : t | 0];
  }
  function face(K) {
    var x = M.round(K.head[0] * 2) / 2, y = M.round(K.head[1] * 2) / 2, a = K.r * RAD, yaw = C.near(0, 29 + K.look), e, i, s;
    C.next(); C.egg(x - 0.6 * M.cos(a), y + 0.2, K.r, yaw, RX + 0.5, RY + 0.5, skull, cowlSh); C.egg(x, y, K.r, yaw, RX, RY, skull, maskSh);
    if (!st) return; e = st.geye;
    for (i = 0; i < 2; i++) { s = (i ? 25 : -25) + yaw; e[i * 3 + 2] = M.abs(s) < 78 ? M.cos(s * RAD) : 0; s = M.sin(s * RAD) * RX * 0.98; e[i * 3] = x + s * M.cos(a) - 0.5 * M.sin(a); e[i * 3 + 1] = y + s * M.sin(a) + 0.5 * M.cos(a); }
  }

  // ---------------------------------------------------------------- the body under it
  var MAIL = function (t, along, side, X, Y) { return (Y & 1) === 0 && (X + (Y & 2)) % 4 === 0 ? t + 0.9 : t; };
  var mail = mat([NI[0], NI[1], SO[2], SO[3], ST[1]], 0.2, 2.9, MAIL), mailF = mat([NI[0], NI[1], NI[1], SO[2]], 0, 2.4), plate = mat([NI[0], SO[1], ST[1], ST[1], SO[4], ST[3]], -0.1, 4.7), plateF = mat([NI[0], ST[0], SO[2], ST[1]], 0, 3);
  var trouser = mat([NI[0], SO[1], SO[2], SO[2], SO[3]], 0.3, 3), trouserF = mat([NI[0], SO[0], SO[1]], 0, 2.2), boot = mat([NI[0], SO[1], P7.wood[2], SO[3], SO[4]], 0.1, 3.4), bootF = mat([NI[0], SO[0], SO[1]], 0, 2.2);
  var TAB = [-1.3, 0, 1.9, 0, 2.2, -13, 0.8, -11, 0.2, -16, -1.0, -12];
  function tabCol(x) { return x > 1.2 ? SO[3] : SO[2]; }
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, w = 0.82 + 0.18 * M.abs(K.cos), a = M.atan2(U[1], U[0]) / RAD - 90;
    C.next(); C.cap(m[0], m[1], 3.7 * w, h[0], h[1] + 0.6, 3.9 * w, mail); C.cap(n[0] - U[0] * 5.2, n[1] - U[1] * 5.2, 5.0 * w, m[0], m[1], 3.7 * w, mail);
    if (K.cos > -0.2) {
      C.next(); C.poly(TAB, tabCol, m[0] + F[0] * 1.6 * K.sin / 0.62 + U[0] * 9, m[1] + F[1] * 1.6 + U[1] * 9, a);
      C.next(); C.line(h[0] - 3.7, h[1] + 3.2, h[0] + 3.7, h[1] + 2.4, SO[3], 2);
      stamp(3, m[0] + F[0] * 1.8 + U[0] * 3.6, m[1] + F[1] * 1.8 + U[1] * 3.6, a, 0.8);
    }
    C.next(); C.cap(n[0] - U[0] * 1.5, n[1] - U[1] * 1.5, 2.7, n[0] + U[0] * 2.4, n[1] + U[1] * 2.4, 2.3, plateF);
  }

  var POM = mat(SO, 1.4, 3);
  function sword(K, B) { var c = M.cos(K.s * RAD) * 5.2, s = M.sin(K.s * RAD) * 5.2; C.blade(K, B); C.cap(K.grip[0] - c, K.grip[1] - s, 1.1, K.grip[0] - c, K.grip[1] - s, 1.1, POM); }

  G.body('r1g', {
    from: 'rival', poses: 'rival', scale: [1.42, 1.58], face: 38, shoulder: 6.8, hipw: 2.4, drop: 3, arm: [10.4, 10.8], leg: [13.6, 13.6], ankle: 2, blade: 34, head: [7.4, 1.2],
    armw: [2.6, 1.8, 1.4], legw: [3.0, 2.1, 1.6], bladew: [2.4, 1.1], quillon: 3.6, hilt: SO,
    mat: { arm: mail, armF: mailF, glove: plate, gloveF: plateF, leg: trouser, legF: trouserF, boot: boot, bootF: bootF },
    solid: [5, 4.7, 3.7],
    // he does not wait on his sword, he hangs from it: bent, the head fallen forward and to the side, the left arm dead
    tweak: { idle: [{ n: [2.2, 25.6], b: -1.5, r: -15, q: [0.8, -0.6], t: -9, o: [3.4, 9.6], of: 0 }, { n: [2.3, 25.7], b: -1.5, r: -15, q: [0.8, -0.6], t: -9, o: [3.5, 9.5], of: 0 }, { n: [2.4, 25.3], b: -1.6, r: -18, q: [0.9, -0.8], t: -9, o: [3.6, 9.4], of: 0 }, { n: [2.4, 25.2], b: -1.7, r: -17, q: [0.9, -0.8], t: -4, o: [3.6, 9.3], of: 0 }] },
    cloth: [
      { id: 'coat', C: 11, N: 6, th: [16, 344], pin: 'hip', top: [3.7, 4.4], drop: -1.5, hem: [7.4, 9.4], len: function (th) { return 15 + 4 * (0.5 - 0.5 * M.cos(th * RAD)); }, mem: 0.045, air: 2.2, col: coatCol, sub: 2 },
      { id: 'cape', C: 15, N: 8, th: [30, 330], pin: 'neck', top: [2.6, 3.6], drop: 0.8, yoke: [5, 9.4, 2.4, 0.8], hem: [9, 12.6], len: function (th) { var b = 0.5 - 0.5 * M.cos(th * RAD); return 17 + 18 * b * b; }, mem: 0.024, air: 2.8, follow: 0.45, col: capeCol, sub: 3 },
      rag('rag1', 6, 4, 3, 32, 3.2, 0), rag('rag2', 6.4, 5, -2, 38, 3.6, 2)
    ],
    live: function (P, s, a) { st = s; look = a.glook || null; if (!s.geye) { s.geye = new Float32Array(6); s.gat = new Float32Array(24); } scars = look ? look.scars : SAMPLE.scars; },
    draw: function (C, K) {
      var B = this, dx, dy; if (!st) scars = SAMPLE.scars;
      collar(K); C.next(); C.sheet(K.rag2, 0); if (K.cos >= 0) { C.next(); C.sheet(K.rag1, 0); }
      C.next(); C.sheet(K.cape, -1, -4.5);
      if (!K.swN || K.sb) { C.arm(K, B, false, 0); sword(K, B); }
      if (!K.off) C.arm(K, B, true, 0);
      C.next(); C.sheet(K.coat, -1);
      C.leg(K, B, true); C.leg(K, B, false);
      dx = K.ft[0] - K.kn[0]; dy = K.ft[1] + 2 - K.kn[1]; stamp(0, K.kn[0] + dx * 0.5, K.kn[1] + dy * 0.5, M.atan2(dy, dx) / RAD + 90, 0.62);
      dx = K.kn[0] - K.hipN[0]; dy = K.kn[1] - K.hipN[1]; stamp(2, K.hipN[0] + dx * 0.62, K.hipN[1] + dy * 0.62, M.atan2(dy, dx) / RAD + 90, 0.66);
      torso(K);
      C.next(); C.sheet(K.coat, 1);
      if (K.swN && !K.sb) C.arm(K, B, false, 1);
      if (K.off) C.arm(K, B, true, 1);
      C.next(); C.sheet(K.cape, 2, -4.5); C.next(); C.sheet(COL, -1);
      C.next(); C.sheet(K.cape, 1);
      if (K.cos < 0) { C.next(); C.sheet(K.rag1, 0); }
      face(K);
      C.next(); C.sheet(COL, 1);
      if (K.off) C.arm(K, B, true, 2);
      if (K.swN && !K.sb) { sword(K, B); C.arm(K, B, false, 2); }
    },
    // where the wounds have come to lie (for what runs out of them), or, in a still, their colours
    after: function (C, K) {
      var X, Y, c, w, q, x0 = C.X0 - 100, x1 = C.X0 + 100, live = !!st, m = SMAP;
      if (live) { q = st.gat; q.fill(0); } else tones(m, SAMPLE, 0.4);
      for (Y = 1; Y < C.Y0 + 6; Y++) for (X = x0; X < x1; X++) { c = C.at(X, Y); if (c < MW) continue; if (!live) { C.glow(X, Y, m[c], true); continue; } if (c < ME) { w = (c - MW) >> 2; if (((c - MW) & 3) === 3) { q[w * 4] += X; q[w * 4 + 1] += Y; q[w * 4 + 2]++; } } }
      if (live) {                                                        // x, y in game units, how much of it is seen; the fallback is the place on the skeleton
        for (w = 0; w < 6; w++) if (q[w * 4 + 2] > 0) { q[w * 4] = (q[w * 4] / q[w * 4 + 2] - C.X0) / 2; q[w * 4 + 1] = (C.Y0 - q[w * 4 + 1] / q[w * 4 + 2]) / 2; } else { X = w === 0 ? K.kn : w === 1 || w === 2 ? K.hip : w === 3 ? K.mid : w === 4 ? K.sh : K.head; q[w * 4] = X[0]; q[w * 4 + 1] = X[1]; }
      }
      st = null; look = null; scars = SAMPLE.scars;
    }
  });

  // ================================================================ in the game: the look object on the actor
  var SMAP = ident(new Uint8Array(256)), live0 = R.Art.live7;
  function ident(m) { for (var i = 0; i < 256; i++) m[i] = i; return m; }
  function eyeCol(h, k) { return h > 0.6 ? (k ? 23 : 21) : h > 0.3 ? (k ? 22 : 20) : k ? 19 : 18; }
  function gutter(L, t) { return L.heat <= 0.3 && M.sin(t * 23) + M.sin(t * 7.3) > 1.1; }
  // the colours of the markers now -> true if one changed
  function tones(m, L, t) {
    var w, k, r, o, c, ch = false, burn, beat, on;
    for (w = 0; w < 6; w++) {
      burn = w < L.burn; r = (burn ? BURN : REST)[L.scars[w]]; beat = M.sin(t * (burn ? 7 : 3) - w * 1.05) > 0.2;
      for (k = 0; k < 4; k++) { c = w >= L.lit ? L.dim < 1 ? 1 : NI[0] : L.flash[w] > 0 ? (k > 0 ? 23 : r[2]) : k < 3 ? r[k] : beat ? r[3] : r[4]; o = MW + w * 4 + k; if (m[o] !== c) { m[o] = c; ch = true; } }
    }
    on = L.eyes > 0 && !gutter(L, t); for (k = 0; k < 2; k++) { c = on ? eyeCol(L.heat, k) : NI[0]; if (m[ME + k] !== c) { m[ME + k] = c; ch = true; } }
    c = M.sin(t * 9) > 0 ? EM[3] : EM[2]; if (m[MS] !== c) { m[MS] = c; ch = true; }
    return ch;
  }
  function half(v) { return M.round(v * 2) / 2; }
  function px(g, x, y, w, h) { g.fillRect(half(x), half(y), w, h); }
  // the flame of the eyes runs back over the head, as long as it has life in it
  function flames(g, s, L, x, y, dir, t) {
    var i, j, n, e = s.geye, h = L.heat, a, b, k, u, lc = -1, c, hex = R.Pal.hex;
    if (L.eyes <= 0 || h <= 0.1 || gutter(L, t)) return;
    for (i = 0; i < 2; i++) {
      k = e[i * 3 + 2]; if (k < 0.12) continue; n = M.round((5 + h * 19) * (i ? 0.45 : 1) * (0.5 + 0.5 * k));
      for (j = 2; j < n; j++) {
        u = j / n; if (u > 0.55 && ((t * 16 + j * 0.7 + i * 3 | 0) % 3) === 0) continue;
        c = u < 0.25 ? eyeCol(h, 1) : u < 0.6 ? eyeCol(h, 0) : h > 0.3 ? 19 : 18; if (c !== lc) { g.fillStyle = hex[c]; lc = c; }
        a = e[i * 3] - j * 0.5; b = e[i * 3 + 1] + 0.2 + j * 0.13 + j * j * 0.013 + M.sin(t * 11 - j * 0.42 + i) * j * 0.055; u = (1 - u) * (0.6 + h * 0.9);
        px(g, x + dir * a - 0.25, y - b - u * 0.5, 0.5, M.max(0.5, half(u)));
      }
    }
  }
  // an open wound leaks: light goes up out of it, blood goes down
  function leaks(g, L, ax, ay, i, x, y, dir, t) {
    var b = L.scars[i], hot = L.flash[i] > 0, j, u, a, d, r = BURN[b], hex = R.Pal.hex;
    if (i >= L.lit || !(hot || i < L.burn)) return;
    for (j = 0; j < 4; j++) {
      u = (t * (b === 'B' ? 1.5 : 0.9) + j * 0.27 + i * 0.21) % 1; if (u > 0.88) continue; a = ax + ((i * 3 + j * 5) % 7) * 0.7 - 2; d = b === 'B' ? ay - 4 - u * u * 18 : ay + 2 + u * 14; if (d < 0) continue;
      if (b === 'F') a += M.sin(u * 9 + j) * 2.4; g.fillStyle = hex[hot ? 23 : u < 0.4 ? r[2] : r[1]];
      if (b === 'G') { d = ay + 1 + u * 9; a = ax + (a - ax) * (1 + u * 2.4); px(g, x + dir * a, y - d, 1, 0.5); } else px(g, x + dir * a, y - d, u < 0.4 ? 1 : 0.5, b === 'B' ? 1.5 : 1);
    }
  }
  function lamps(L, x, y, dir, q) {                                      // one lamp for all of it, small: the last wound that opened, or the one that flashes
    var i, w = L.burn - 1, k = 0.1 + L.burn * 0.035; if (!R.Lens7 || !R.Lens7.light) return;
    for (i = 0; i < 6; i++) if (L.flash[i] > 0) { w = i; k = 0.75; }
    if (w >= 0 && w < L.lit) R.Lens7.light(x + dir * q[w * 4], y - q[w * 4 + 1], k > 0.5 ? 52 : 34, k, LAMP[L.scars[w]], false);
  }

  // what it was a moment ago: the picture itself, steeped in one colour. Called by the scene, ten times a second
  function shade(a, q, col) {
    var s = a.rig7, cv = q.cv, g; if (typeof document === 'undefined' || !s || !s.cv || !(s.w > 1)) { q.has = false; return; }
    if (!cv) { cv = q.cv = document.createElement('canvas'); cv.width = G.W; cv.height = G.H; q.g = cv.getContext('2d'); }
    g = q.g; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; if (q.has) g.clearRect(q.left, q.y0, q.w, q.h);
    q.left = s.left; q.y0 = s.y0; q.w = s.w; q.h = s.h; q.has = true; g.drawImage(s.cv, s.left, s.y0, s.w, s.h, s.left, s.y0, s.w, s.h);
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.72; g.fillStyle = R.Pal.hex[col]; g.fillRect(s.left, s.y0, s.w, s.h);
  }
  function put(g, cv, l, t, w, h, x, y) { g.drawImage(cv, l, t, w, h, half(x) + (l - G.X0) / 2, half(y) + (t - G.Y0) / 2, w / 2, h / 2); }

  // ---------------------------------------------------------------- coming apart
  // The body as it stands, cut along its wounds: every pixel goes with the wound nearest to it. -> six of { img: { h }, low, ... } (game units; img.h - 1 - low = how far it can fall)
  function split(a) {
    var s = a.rig7, out = [], b, i, x, y, o, X, Y, m, d, q, n, w = 0, h = 0, own, at;
    for (i = 0; i < 6; i++) out.push({ img: { h: 1 }, low: 0, x0: 1e4, y0: 1e4, x1: -1, y1: -1, n: 0 });
    if (!s || !(s.x1 >= s.x0) || !s.gat) return out;
    w = s.x1 - s.x0 + 1; h = s.y1 - s.y0 + 1; own = new Uint8Array(w * h); at = s.gat;
    for (y = 0, o = 0; y < h; y++) for (x = 0; x < w; x++, o++) {
      if (!s.ix[o]) { own[o] = 9; continue; } X = (s.x0 + x - G.X0) / 2; Y = (G.Y0 - s.y0 - y) / 2; m = 1e9; b = 0; n = M.sin(X * 0.9 + Y * 0.4) * 1.3 + M.sin(Y * 1.3 - X * 0.5) * 1.1;
      for (i = 0; i < 6; i++) { d = M.abs(at[i * 4] - X) + M.abs(at[i * 4 + 1] - Y); if (i === 5) d = s.geye && d > 10.5 ? 1e8 : d * 0.55; d += n * (i & 1 ? 1 : -1); if (d < m) { m = d; b = i; } }
      own[o] = b; q = out[b]; q.n++; if (x < q.x0) q.x0 = x; if (x > q.x1) q.x1 = x; if (y < q.y0) q.y0 = y; if (y > q.y1) q.y1 = y;
    }
    for (i = 0; i < 6; i++) {
      q = out[i]; if (!q.n) continue; q.w = q.x1 - q.x0 + 1; q.h = q.y1 - q.y0 + 1; q.ix = new Uint8Array(q.w * q.h);
      for (y = 0; y < q.h; y++) for (x = 0; x < q.w; x++) {
        o = (y + q.y0) * w + x + q.x0; if (own[o] !== i) continue; b = s.ix[o];
        if (b < MW && b !== NI[0] && (x + q.x0 < w - 1 && own[o + 1] !== i && own[o + 1] < 9 || y + q.y0 < h - 1 && own[o + w] !== i && own[o + w] < 9)) b = MS;      // the cut edge smoulders
        q.ix[y * q.w + x] = b;
      }
      q.left = s.x0 + q.x0; q.top = s.y0 + q.y0; q.img.h = 1 + M.max(0, (G.Y0 - q.top - q.h) / 2 | 0); q.low = 0;
      if (typeof document === 'undefined') continue; q.cv = document.createElement('canvas'); q.cv.width = q.w; q.cv.height = q.h; q.g = q.cv.getContext('2d'); q.id = q.g.createImageData ? q.g.createImageData(q.w, q.h) : null; q.gone = -1;
    }
    return out;
  }
  function layBit(q, m, gone) {                                          // gone 0..1: how much of it is ash by now
    var i, c, r, n = q.w * q.h, d = q.id && q.id.data; if (!d) return;
    for (i = 0; i < n; i++) { c = q.ix[i]; if (c && gone > 0 && (M.imul(i + 11, 2654435761) >>> 24) < gone * 256) c = 0; r = i * 4; if (!c) { d[r + 3] = 0; continue; } c = R.Pal.rgb[m[c]]; d[r] = c[0]; d[r + 1] = c[1]; d[r + 2] = c[2]; d[r + 3] = 255; }
    q.g.putImageData(q.id, 0, 0);
  }
  function pieces(g, L, s, x, y, dir, t, ch) {
    var i, p, b, k, X, Y, P = L.pieces;
    for (i = 0; i < 6; i++) {
      p = P.list[i]; b = P.bits[i]; if (!p.on || !b.cv) continue; k = p.y > p.max ? M.min(1, (p.y - p.max) / 14) : 0;
      if (ch || b.gone !== k) { layBit(b, s.gmap, k); b.gone = k; }
      X = half(x + dir * p.x); Y = half(y + M.min(p.y, p.max) + k * 3);                                                    // it does not sink: it goes to ash where it lies
      g.save(); g.translate(X, Y); g.scale(dir, 1); g.drawImage(b.cv, 0, 0, b.w, b.h, (b.left - G.X0) / 2, (b.top - G.Y0) / 2, b.w / 2, b.h / 2); g.restore();
      if (k > 0) continue; leaks(g, L, s.gat[i * 4], s.gat[i * 4 + 1], i, X, Y, dir, t); if (i === 5) flames(g, s, L, X, Y, dir, t);
    }
  }

  // It moves in steps: between two of them it stays where it was, and only the wounds and the eyes go on. look.free: no steps (a blow must land on time)
  R.Art.live7 = function (g, a, x, y, clock, mode, col) {
    var L = a.glook, s, H, t, ch, i, q, dir, k, mv, c;
    if (!L || a.who !== 'r1g') { live0(g, a, x, y, clock, mode, col); return; }
    s = G.stateOf(a); H = L.hold; t = R.GhostLook.now(); dir = a.flip ? -1 : 1;
    if (!s.gmap) s.gmap = ident(new Uint8Array(256));
    if (L.pieces && L.pieces.bits) { if (mode === 1 || mode === 2) return; pieces(g, L, s, x, y, a.flip ? -1 : 1, t, tones(s.gmap, L, t)); return; }
    if (mode !== 3) {
      if (L.free || L.due || !H.name || H.who !== a.who || s.clock < 0) { a.hold7 = false; H.who = a.who; H.name = a.clip; H.x = a.x; H.y = a.y; H.flip = a.flip; L.due = false; } else a.hold7 = true;
    }
    if (!L.free) { x += H.x - a.x; y += H.y - a.y; }
    if (mode === 1 || mode === 2) { live0(g, a, x, y, clock, mode, col); return; }
    if (mode === 0) {
      ch = tones(s.gmap, L, t); if (s.gdim !== L.dim < 1) { s.gdim = L.dim < 1; ch = true; for (i = 1; i < MW; i++) s.gmap[i] = s.gdim ? 1 : i; }
      if (ch) s.mode = ''; a.map7 = s.gmap; k = a.alpha;
      if (L.dim < 1) { if (k > 0.02) a.alpha = 1; }
      else if (k === 1 && !(a.white > 0)) for (i = L.shades.length - 1; i >= 0; i--) {      // its own colours when it has moved, ash when it stands
        q = L.shades[i]; if (!q.on || !q.has) continue; mv = M.abs(q.x - a.x) + M.abs(q.y - a.y); c = mv > 7 ? 1 : 0; g.globalAlpha = (i ? 0.17 : 0.3);
        put(g, q.cv, q.left, q.y0, q.w, q.h, x + q.x - (L.free ? a.x : H.x) - dir * (2.5 + i * 3 + (M.sin(t * 2.3 + i) > 0 ? 1 : 0)), y + q.y - (L.free ? a.y : H.y) - i * 0.5); g.globalAlpha = 1;
      }
    }
    if (L.slip && s.geye) {                                              // for a blink it is not where it is: cut across, and the upper part beside the lower
      i = y - s.geye[1] - 1 + L.slipAt * 1.25; g.save(); g.beginPath(); g.rect(x - 100, i, 200, 160); g.clip(); live0(g, a, x, y, clock, mode, col); g.restore();
      g.save(); g.beginPath(); g.rect(x - 100, i - 200, 200, 200); g.clip(); live0(g, a, x + dir * L.slip, y, clock, 3, col); g.restore();
    } else live0(g, a, x, y, clock, mode, col);
    if (mode === 0) a.alpha = k; if (mode === 3 || a.white > 0 || k < 1 && L.dim >= 1 || k <= 0.02 || !s.gat) return;
    for (i = 0; i < 6; i++) if (s.gat[i * 4 + 2] > 0) leaks(g, L, s.gat[i * 4], s.gat[i * 4 + 1], i, x, y, dir, t);
    flames(g, s, L, x + dir * L.slip, y, dir, t); lamps(L, x, y, dir, s.gat);
  };
  R.Ghost7 = { split: split, shade: shade, SAMPLE: SAMPLE };
})(globalThis.RIVAL = globalThis.RIVAL || {});
