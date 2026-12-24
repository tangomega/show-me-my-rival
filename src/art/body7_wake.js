// SHOW ME MY RIVAL - the three dead of the Wake (ROOMS.md), and the ones who mourn them. All four are you: the skeleton, the
// poses and the hood of ash7 (body7_ash.js), cut and coloured again.
//   w_ash      grey, and coming apart: his back crumbles, the edges still glow, flakes go up from him
//   w_drowned  deep green, bent, a cloak that reaches the floor, wet rags on both arms; it drips and stands in its own water
//   w_mirror   your own outline in night blue with a thread of silver round it, and a light that slides over it as over glass
//   w_mourn    no sword; hands folded. The room bakes stills of it (room6_wake.js); it never fights
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, M = Math, D = C.D, X0 = C.X0, Y0 = C.Y0, A = G.BODY.ash7;
  var NI = P7.night, WO = P7.wood, BO = P7.bone, ST = P7.steel, SN = P7.stone, BZ = P7.bronze, TE = P7.teal, PA = P7.patina, EM = P7.ember;
  var LX0 = X0 - 84, LX1 = X0 + 76, LY0 = Y0 - 136, LY1 = Y0 + 4;       // where the body itself can be; a blade may reach out of it

  function table(list) { var t = new Uint8Array(256), i, j, r; for (i = 0; i < 256; i++) t[i] = i; for (i = 0; i < list.length; i += 2) for (r = list[i], j = 0; j < r.length; j++) t[r[j]] = list[i + 1][M.min(j, list[i + 1].length - 1)]; return t; }
  var GREY = table([WO, [SN[1], SN[3], SN[4], SN[5], BO[3], BO[4]], BO, [SN[1], SN[3], SN[4], SN[5], BO[3], BO[4]], SN, [SN[0], SN[1], SN[2], SN[3], SN[4]], BZ, [SN[1]], ST, [NI[0], SN[1], SN[3], SN[5], BO[3], BO[4]]]);
  var WET = table([WO, [TE[0], TE[0], TE[1], TE[2], PA[2], PA[3]], BO, [TE[0], TE[1], TE[1], TE[2], PA[2], PA[3]], SN, [TE[0], TE[0], TE[1], TE[1], TE[2]], BZ, [TE[0]], ST, [TE[0], TE[1], PA[1], PA[2], PA[3], ST[5]]]);
  var GLASS = table([WO, [NI[0], NI[1], NI[2], NI[3], NI[4], ST[4]], BO, [NI[1], NI[2], NI[2], NI[3], NI[5], ST[4]], SN, [NI[0], NI[0], NI[1], NI[1], NI[2]], BZ, [NI[1]]]);
  var DUSK = table([WO, [SN[0], SN[0], SN[1], WO[1], SN[2], WO[2]], BO, [SN[0], SN[1], SN[1], SN[2], WO[2], WO[2]], SN, [SN[0], SN[0], SN[1], SN[1], SN[2]], BZ, [SN[0]], ST, [SN[0], SN[0], SN[1], SN[1], SN[2]]]);

  var steel = new Uint8Array(256); ST.forEach(function (c) { steel[c] = 1; });

  // a small sheet of noise, 64 x 64, smooth
  var NZ = new Float32Array(4096);
  (function () {
    var a = new Float32Array(256), i, x, y, u, v, j, k; for (i = 0; i < 256; i++) { k = M.imul(i + 3, 374761393); k = M.imul(k ^ (k >>> 13), 1274126177); a[i] = ((k ^ (k >>> 16)) >>> 0) / 4294967296; }
    for (y = 0; y < 64; y++) for (x = 0; x < 64; x++) { u = (x & 3) / 4; v = (y & 3) / 4; i = x >> 2; j = y >> 2; k = (i + 1) & 15; NZ[y * 64 + x] = ((a[j * 16 + i] * (1 - u) + a[j * 16 + k] * u) * (1 - v) + (a[((j + 1) & 15) * 16 + i] * (1 - u) + a[((j + 1) & 15) * 16 + k] * u) * v) * 0.72 + 0.28 * a[(x * 7 + y * 13) & 255]; }
  })();
  function hs(k) { var n = M.imul(k + 11, 668265263); n = M.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
  function pick(r, t) { return r[t < 0 ? 0 : t >= r.length ? r.length - 1 : t | 0]; }
  function copy(o, w) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in w) r[k] = w[k]; return r; }
  function recut(ch) { return A.cloth.map(function (q) { return ch[q.id] ? copy(q, ch[q.id]) : q; }); }
  function make(id, w) { var d = copy(A, w); delete d.stand; delete d.id; d.over = copy(A.over, w.over || {}); G.body(id, d); }
  function paint(T) { var X, Y, c; for (Y = LY0; Y <= LY1; Y++) for (X = LX0; X <= LX1; X++) if ((c = C.at(X, Y)) && T[c] !== c) C.glow(X, Y, T[c], true); }

  // ---------------------------------------------------------------- the first: what is left after the fire
  function ragged(U, V, T, inner) {
    var e = 0.9 - 0.34 * NZ[((U * 41 | 0) & 63)] - 0.1 * NZ[(((U * 160) | 0) & 63) + 640], t;
    if (V > e || V > 0.3 && NZ[(((V * 26) | 0) & 63) * 64 + ((U * 46 | 0) & 63)] < 0.3 * V) return 0;
    if (inner) return SN[T > 0.45 ? 3 : 2]; t = 2.2 + T * 2.2 + M.sin(U * 38) * 0.5;
    return V > e - 0.05 ? WO[0] : pick(WO, M.min(4.6, t));
  }
  make('w_ash', {
    cloth: recut({ cloak: { col: ragged, mem: 0.004, air: 7, weight: 180 }, cape: { col: function (U, V, T, inner) { return V > 0.95 - 0.5 * NZ[(U * 60 | 0) & 63] ? 0 : inner ? SN[0] : pick(WO, 2.2 + T * 2.2); } } }),
    after: function (C, K) {
      var X, Y, c, n, v, b, t = K.t, sy = (t * 5) | 0, mx = X0 + K.mid[0] * D, my = Y0 - K.mid[1] * D, k, u, h, x, y, hx = X0 + K.hand[0] * D, hy = Y0 - K.hand[1] * D, ex = X0 + K.el[0] * D, ey = Y0 - K.el[1] * D;
      // he comes apart from behind: noise eats the pixels that lie furthest back, and what it has just reached still burns
      for (Y = LY0; Y <= LY1; Y++) for (X = LX0; X <= LX1; X++) {
        if (!(c = C.at(X, Y))) continue;
        if (steel[c] || M.abs(X - hx) + M.abs(Y - hy) < 13 || M.abs(X - ex) + M.abs(Y - ey) < 11) { C.glow(X, Y, GREY[c], true); continue; }      // never the arm that holds it, nor what it holds
        b = (mx - 4 - X) * 0.042 + (Y < my - 14 ? (my - 14 - Y) * 0.004 : 0); if (b > 0 && Y < Y0 - 6) {
          n = NZ[((Y + sy) & 63) * 64 + ((X + (sy >> 1)) & 63)]; v = M.min(0.62, 0.1 + b * 0.62);
          if (n < v) { C.glow(X, Y, 0, true); continue; } if (n < v + 0.05) { C.glow(X, Y, n < v + 0.018 ? EM[3] : EM[1], true); continue; }
        }
        if (GREY[c] !== c) C.glow(X, Y, GREY[c], true);
      }
      for (k = 0; k < 34; k++) {                                         // and goes up
        u = (t * (0.22 + 0.3 * hs(k)) + hs(k + 50)) % 1; h = hs(k + 90) * 40 + 8; x = mx - 8 - hs(k + 130) * 14 - u * (14 + 26 * hs(k + 7)) - K.vx * 0.06 * u; y = Y0 - h - u * (22 + 40 * hs(k + 31)) + M.sin(t * 3 + k) * 2;
        c = u < 0.12 ? EM[3] : u < 0.3 ? SN[5] : u < 0.7 ? SN[4] : SN[3]; C.glow(x, y, c, false); if (u < 0.55 && k & 1) C.glow(x + 1, y, c, false); if (u < 0.4 && k % 3 === 0) { C.glow(x, y + 1, c, false); C.glow(x + 1, y + 1, c, false); }
      }
      if (K.cos > 0 && K.clip !== 'death') { x = X0 + (K.head[0] + 1.9) * D; y = Y0 - (K.head[1] + 0.4) * D; C.glow(x, y, EM[4], true); C.glow(x + 1, y, EM[3], true); }      // one coal where an eye was
    }
  });

  // ---------------------------------------------------------------- the second: the river has not let go of him
  function soaked(U, V, T, inner) {
    var e = 0.985 - 0.07 * NZ[((U * 50 | 0) & 63) + 320], w, t;
    if (V > e) return 0; if (inner) return pick(WO, 0.5 + T * 1.7 + M.sin(U * 40) * 0.4);
    w = M.sin(U * 58 + M.sin(V * 6 + U * 13) * 1.4); t = 1.5 + T * 1.9 + w * 0.45;
    if (w > 0.93 && T > 0.5 && NZ[(((V * 40) | 0) & 63) * 64 + ((U * 70 | 0) & 63)] > 0.45) return BO[5];      // wet: the folds shine in threads
    return V > e - 0.04 ? WO[1] : pick(WO, M.min(3.9, t));
  }
  function rag(U, V, T, inner) { return V > 0.86 && (U * 7 & 1) ? 0 : V > 0.92 ? BO[4] : pick(WO, 1.5 + T * 1.9 + (U > 0.7 ? 1 : 0)); }
  function hang(id, len, w, at) { return { id: id, chain: true, N: 6, len: len, w: w, ph: len, air: 0.7, damp: 6, weight: 520, mem: 0.012, flutter: 0.3, at: at, col: rag, solid: false }; }
  var RAGS = [
    hang('rag1', 11, 1.7, function (K, o) { o[0] = K.hand[0] * 0.62 + K.el[0] * 0.38; o[1] = K.hand[1] * 0.62 + K.el[1] * 0.38; o[2] = 6; }),
    hang('rag2', 8, 1.4, function (K, o) { o[0] = K.hand[0] * 0.2 + K.el[0] * 0.8; o[1] = K.hand[1] * 0.2 + K.el[1] * 0.8; o[2] = 6; }),
    hang('rag3', 9, 1.5, function (K, o) { o[0] = K.handF[0] * 0.5 + K.elF[0] * 0.5; o[1] = K.handF[1] * 0.5 + K.elF[1] * 0.5; o[2] = -5; }),
    hang('rag4', 8, 0.8, function (K, o) { o[0] = K.head[0] - 1.2; o[1] = K.head[1] - 5; o[2] = 6; })
  ];
  make('w_drowned', {
    cloth: recut({ cloak: { len: function (th) { var b = 0.5 - 0.5 * M.cos(th * M.PI / 180); return 20 + 9 * b; }, mem: 0.035, air: 0.9, weight: 640, damp: 7, hem: [10.4, 11.4], col: soaked }, cape: { len: 7.4, air: 0.6, weight: 500, col: function (U, V, T, inner) { return V > 0.97 - 0.18 * NZ[(U * 40 | 0) & 63] ? 0 : inner ? WO[0] : pick(WO, 1.8 + T * 2.1); } }, strip: { len: 12, w: 1.1, air: 0.8, weight: 500 } }).concat(RAGS),
    over: {
      idle: [
        { h: [-0.8, 9.2], n: [2.6, 16.4], b: -1.4, f: [5.2, 0], g: [-5.4, 0], a: [6.6, 7.6], s: -28, o: [4.4, 6.4], r: -20 },
        { h: [-0.8, 9], n: [2.8, 16], b: -1.5, f: [5.2, 0], g: [-5.4, 0], a: [6.6, 7.3], s: -28, o: [4.6, 6], r: -23 },
        { h: [-0.8, 8.8], n: [2.9, 15.7], b: -1.6, f: [5.2, 0], g: [-5.4, 0], a: [6.6, 7], s: -27, o: [4.7, 5.8], r: -25 },
        { h: [-0.8, 9], n: [2.7, 16.1], b: -1.5, f: [5.2, 0], g: [-5.4, 0], a: [6.6, 7.4], s: -28, o: [4.5, 6.1], r: -22 }]
    },
    draw: function (C, K) {
      C.next(); C.sheet(K.rag3, 0); A.draw.call(this, C, K);
      C.next(); C.sheet(K.rag2, 0); C.next(); C.sheet(K.rag1, 0); if (K.cos > 0) { C.next(); C.sheet(K.rag4, 0); }
    },
    after: function (C, K) {
      var t = K.t, k, u, x, y, y0, w, i, n; paint(WET);
      for (k = 0; k < 9; k++) {                                          // it runs off him
        u = (t * (0.7 + 0.5 * hs(k)) + hs(k + 9)) % 1.4; if (u > 1) continue; y0 = k < 3 ? K.hand[1] - 6 : k < 5 ? K.handF[1] - 5 : 5 + 9 * hs(k + 20); x = k < 3 ? K.hand[0] - 1 + k * 0.6 : k < 5 ? K.handF[0] + k - 4 : K.hip[0] - 9 + 18 * hs(k + 40);
        y = y0 - y0 * u * u; if (y < 0) continue; n = 1 + (u * 4 | 0); for (i = 0; i < n; i++) C.glow(X0 + x * D, Y0 - y * D - i, i ? TE[3] : PA[3], false);
      }
      for (k = 0; k < 3; k++) {                                          // and does not dry
        w = [15, 11, 6][k] + M.sin(t * 1.3 + k * 2) * 0.8; y = Y0 + [1, 3, 5][k]; for (x = -w * D; x < w * D; x++) if (((x + (t * 9 | 0) + k * 17) % 23 + 23) % 23 > 3) C.glow(X0 + x + K.hip[0] * D, y, k === 1 && ((x + (t * 5 | 0)) % 31 + 31) % 31 < 6 ? PA[2] : TE[k ? 1 : 2], false);
      }
      if (K.cos > 0 && K.clip !== 'death') { x = X0 + (K.head[0] + 2) * D; y = Y0 - (K.head[1] + 0.2) * D; C.glow(x, y, PA[3], true); }
    }
  });

  // ---------------------------------------------------------------- the last: almost you
  make('w_mirror', {
    smearCol: [ST[5], ST[4], NI[5], NI[4]],
    after: function (C, K) {
      var X, Y, c, m, s = (K.t * 46) % 340, u, gx = X0 + K.grip[0] * D, gy = Y0 - K.grip[1] * D, cs = M.cos(K.s * M.PI / 180), sn = M.sin(K.s * M.PI / 180);
      for (Y = LY0; Y <= LY1; Y++) for (X = LX0; X <= LX1; X++) {
        if (!(c = C.at(X, Y))) continue; m = GLASS[c];
        u = (X - gx) * cs - (Y - gy) * sn; if (u > -14 && u < K.L * D + 3 && M.abs((X - gx) * sn + (Y - gy) * cs) < (M.abs(u - 4) < 4     ? 9 : 4)) m = GLASS[c];      // the sword is a sword
        else if (!C.at(X, Y - 1) || !C.at(X + 1, Y)) m = ST[Y > Y0 - 30 ? 3 : 4]; else if (!C.at(X - 1, Y)) m = NI[4];
        else { u = X + Y * 1.7 - LY0 - s; if (u > 0 && u < 5 || u > 9 && u < 11) m = m === NI[0] ? NI[2] : ST[3]; }
        if (m !== c) C.glow(X, Y, m, true);
      }
      if (K.cos > 0 && K.clip !== 'death') { X = X0 + (K.head[0] + 2) * D; Y = Y0 - (K.head[1] + 0.4) * D; C.glow(X, Y, ST[5], true); C.glow(X + 1, Y, ST[5], true); C.glow(X - 2, Y, ST[4], true); }
    }
  });

  R.Art.dead7 = { w_ash: GREY, w_drowned: WET, w_mirror: GLASS };           // your own pixels in their colours: the echoes of the room

  // ---------------------------------------------------------------- the ones who came: the same hood, no blade
  var PRAY = { h: [-3.4, 5.6], n: [-0.4, 14], b: -1, f: [4.6, 0], g: [-8.6, 0], a: [6.4, 12.4], s: 80, o: [6.7, 12.2], of: 1 };
  make('w_mourn', {
    blade: 0.1, after: function () { paint(DUSK); },
    cloth: recut({ cloak: { len: 22 } }),
    over: {
      kneel: [copy(PRAY, { r: -34, q: [0.8, -1.4], n: [0.2, 13.4] }), copy(PRAY, { r: 12 })],
      idle: [{ h: [0, 10.6], n: [0.3, 19], f: [2.6, 0], g: [-2.6, 0], a: [4.4, 10.6], s: 80, o: [4.7, 10.4], of: 1, r: -6 }, copy(PRAY, { y: 34, t: 14, r: 0 }), { h: [-1, 8.4], n: [1.4, 16.4], b: -1, f: [4, 0], g: [-5, 0], a: [6, 11], s: 80, o: [6.3, 10.8], of: 1, r: -8 }, { h: [0, 10.6], n: [0.2, 19], f: [2, 0], g: [-2, 0], a: [3.6, 10.8], s: 80, o: [3.9, 10.6], of: 1, r: -2, y: 34, t: 12 }]
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
