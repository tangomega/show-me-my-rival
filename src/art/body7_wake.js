// SHOW ME MY RIVAL - the three dead of the Wake (ROOMS.md), and the ones who mourn them. All four are you: the skeleton, the
// poses and the hood of ash7 (body7_ash.js), cut and coloured again. Each has one thing you see first:
//   w_ash      pale, upright, thin: bites are missing from his back, and the pieces hang in the air behind him
//   w_drowned  wet slate, bent double, a cloak that lies on the floor, rags on both arms; it drips and stands in its own water
//   w_mirror   your own outline, black, with a white edge round it, and one band of light that slides over it as over glass
//   w_mourn    no sword; hands folded. The room bakes stills of it (room6_wake.js); it never fights
// Drawn on the grid that is shown (px), like ash7. See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, M = Math, RAD = M.PI / 180, X0 = C.X0, Y0 = C.Y0, A = G.BODY.ash7;
  var NI = P7.night, WO = P7.wood, BO = P7.bone, ST = P7.steel, SN = P7.stone;

  function table(list) { var t = new Uint8Array(256), i, j, r; for (i = 0; i < 256; i++) t[i] = i; for (i = 0; i < list.length; i += 2) for (r = list[i], j = 0; j < r.length; j++) t[r[j]] = list[i + 1][M.min(j, list[i + 1].length - 1)]; return t; }
  // nine colours, nine, ten, six. The steel of a sword stays steel
  var GREY = table([WO, [BO[0], BO[1], BO[2], BO[3], BO[4], BO[4]], SN, [NI[0], BO[0], BO[0], BO[1]]]);
  var WET = table([WO, [NI[0], ST[0], ST[1], ST[2], ST[3], ST[3]], BO, [ST[1], ST[1], ST[2], ST[4]], SN, [NI[0], ST[0], ST[0], ST[1]]]);
  var GLASS = table([WO, [NI[0], NI[0], NI[1], NI[2], NI[2], NI[3]], BO, [NI[1], NI[2], NI[3], ST[5]], SN, [NI[0], NI[0], NI[0], NI[1]]]);
  var DUSK = table([WO, [NI[0], WO[0], WO[1], SN[2], SN[3], SN[3]], BO, [WO[0], WO[1], WO[1], SN[2]], SN, [NI[0], WO[0], WO[0], WO[1]], ST, [NI[0], WO[0], WO[1], WO[1]]]);

  function copy(o, w) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in w) r[k] = w[k]; return r; }
  function recut(ch) { return A.cloth.map(function (q) { return ch[q.id] ? copy(q, ch[q.id]) : q; }); }
  function make(id, w) { var d = copy(A, w); delete d.stand; delete d.id; delete d.mann; d.over = copy(A.over, w.over || {}); G.body(id, d); }
  function paint(T) { var X, Y, c, D = C.D, x1 = M.min(C.W - 1, X0 + 74 * D), y1 = M.min(C.H - 1, Y0 + 6 * D); for (Y = 1; Y < y1; Y++) for (X = M.max(1, X0 - 74 * D | 0); X < x1; X++) if ((c = C.at(X, Y)) && T[c] !== c) C.glow(X, Y, T[c], true); }
  // a block of whole units on the shown grid; only where nothing is, unless over
  function block(x, y, w, h, c, over) { var D = C.D, a = M.floor(X0 + x * D), b = M.floor(Y0 - y * D), i, j, n = M.max(1, M.round(w * D)), m = M.max(1, M.round(h * D)); for (j = 0; j < m; j++) for (i = 0; i < n; i++) C.glow(a + i, b + j, c, over); }

  // ---------------------------------------------------------------- the first: what is left after the fire
  var TORN = [0.09, 0.55, 0.20, 0.88, 0.31, 0.42, 0.44, 0.78, 0.56, 0.5, 0.68, 0.92, 0.80, 0.46, 0.92, 0.8, 1.01, 0.5];       // [to U, how much of it is left]: broad steps, as a burnt edge breaks
  function burnt(U, V, T, inner) { var i = 0; while (U > TORN[i]) i += 2; if (inner || V > TORN[i + 1]) return 0; return V > TORN[i + 1] - 0.12 ? WO[1] : (i >> 1) & 1 ? WO[3] : WO[2]; }
  // the bites, taken out before the outline is drawn, so that each has an edge. # is gone
  var BITE = [['.###.', '#####', '#####', '.####', '..##.'], ['###..', '####.', '#####', '.###.'], ['.##.', '####', '###.']];
  function bite(n, x, y) {
    var m = BITE[n], D = C.D, w = M.round(m[0].length * D), h = M.round(m.length * D), a = M.floor(X0 + x * D) - (w >> 1), b = M.floor(Y0 - y * D) - (h >> 1), i, j;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) if (m[M.floor(j / D)].charCodeAt(M.floor(i / D)) === 35 && C.at(a + i, b + j)) C.set(a + i, b + j, 0);
  }
  var OFF = [0, 9, 5, -4, 1, 2, 6, 7, 3, -7, 2, 12];
  make('w_ash', {
    cloth: recut({ cloak: { col: burnt, mem: 0.03, air: 4, weight: 160 }, cape: { col: function (U, V, T, inner) { var i = 0; while (U > TORN[i]) i += 2; return inner || V > TORN[i + 1] + 0.3 ? 0 : V > 0.7 ? WO[2] : T > 0.1 ? WO[4] : WO[3]; } } }),
    over: { idle: [                                              // he stands very straight, because there is little left to hold him
      { h: [-0.4, 10.9], n: [0, 19.8], b: 0.2, f: [3.6, 0], g: [-3.6, 0], a: [6, 10.4], s: -58, o: [-1, 9], r: 4 },
      { h: [-0.4, 10.9], n: [0, 19.7], b: 0.2, f: [3.6, 0], g: [-3.6, 0], a: [6, 10.3], s: -58, o: [-1, 9], r: 3 },
      { h: [-0.4, 10.8], n: [0, 19.5], b: 0.2, f: [3.6, 0], g: [-3.6, 0], a: [6, 10.2], s: -58, o: [-1, 8.9], r: 2 },
      { h: [-0.4, 10.9], n: [0, 19.7], b: 0.2, f: [3.6, 0], g: [-3.6, 0], a: [6, 10.3], s: -58, o: [-1, 9], r: 3 }] },
    draw: function (C, K) {
      var F = K.F, U = K.U, c = K.cos < 0 ? -1 : 1, a = C.step(K.r, 10) * RAD; A.draw.call(this, C, K); if (K.clip === 'death') return;
      bite(0, K.head[0] + (-4.6 * M.cos(a) - 4 * M.sin(a)) * c, K.head[1] + 4 * M.cos(a) - 4.6 * M.sin(a) * c);
      bite(1, K.neck[0] - F[0] * 5.6 * c - U[0] * 6, K.neck[1] - F[1] * 5.6 * c - U[1] * 6); bite(2, K.knF[0] - 1.6, K.knF[1] - 1.5);
    },
    after: function (C, K) {
      var k, u, t = M.floor(K.t * 8) / 8, n, c = K.cos < 0 ? 1 : -1; paint(GREY);
      for (k = 0; k < 6; k++) {                                  // the pieces: they leave him slowly, all the same way, growing smaller
        u = (t * 0.16 + k * 0.1667) % 1; n = u < 0.34 ? 3 : 2;
        block(K.mid[0] + c * (7 + OFF[k * 2] + u * 12) - K.vx * 0.05 * u, K.mid[1] + OFF[k * 2 + 1] + u * 14, n, n, u < 0.34 ? BO[3] : u < 0.7 ? BO[2] : BO[1], false);
      }
    }
  });

  // ---------------------------------------------------------------- the second: the river has not let go of him
  var WETF = C.folds([0, 0, 0.08, 1, 0.13, -1, 0.22, 0, 0.28, 1, 0.33, -1, 0.44, 0, 0.52, -1, 0.62, 0, 0.70, 1, 0.75, -1, 0.86, 0]);
  function soaked(U, V, T, inner) { if (inner) return WO[1]; return V < 0.14 ? WO[3] : V > 0.93 ? WO[1] : WO[WETF(U) + (V < 0.75 && WETF(U) > 0 ? 3 : 2)]; }      // where a fold is wet it shines, in one stripe
  function rag(U, V) { return V > 0.8 ? WO[4] : WO[2]; }
  function hang(id, len, w, at) { return { id: id, chain: true, N: 6, len: len, w: w, ph: len, air: 0.7, damp: 6, weight: 520, mem: 0.012, flutter: 0.3, at: at, col: rag, solid: false }; }
  var RAGS = [
    hang('rag1', 9, 2.4, function (K, o) { o[0] = K.hand[0] * 0.6 + K.el[0] * 0.4; o[1] = K.hand[1] * 0.6 + K.el[1] * 0.4; o[2] = 6; }),
    hang('rag3', 9, 2.4, function (K, o) { o[0] = K.handF[0] * 0.5 + K.elF[0] * 0.5; o[1] = K.handF[1] * 0.5 + K.elF[1] * 0.5; o[2] = -5; })
  ];
  make('w_drowned', {
    cloth: recut({ cloak: { len: function (th) { return 21 + 11 * (0.5 - 0.5 * M.cos(th * RAD)); }, mem: 0.035, air: 0.9, weight: 640, damp: 7, hem: [11, 11.6], col: soaked }, cape: { len: 7.4, air: 0.6, weight: 500, col: function (U, V, T, inner) { return inner ? WO[0] : V > 0.8 ? WO[1] : T > 0.4 ? WO[4] : WO[3]; } }, strip: { len: 12, w: 2, air: 0.8, weight: 500 } }).concat(RAGS),
    over: {
      idle: [
        { h: [-0.8, 9], n: [3.4, 15.4], b: -1.8, f: [5.2, 0], g: [-5.4, 0], a: [7.4, 7], s: -24, o: [6, 5.6], r: -18 },
        { h: [-0.8, 8.8], n: [3.6, 15], b: -1.9, f: [5.2, 0], g: [-5.4, 0], a: [7.4, 6.7], s: -24, o: [6.2, 5.3], r: -19 },
        { h: [-0.8, 8.6], n: [3.7, 14.7], b: -2, f: [5.2, 0], g: [-5.4, 0], a: [7.4, 6.4], s: -24, o: [6.3, 5.1], r: -20 },
        { h: [-0.8, 8.8], n: [3.5, 15.1], b: -1.9, f: [5.2, 0], g: [-5.4, 0], a: [7.4, 6.8], s: -24, o: [6.1, 5.4], r: -19 }]
    },
    draw: function (C, K) { C.next(); C.sheet(K.rag3, 0); A.draw.call(this, C, K); C.next(); C.sheet(K.rag1, 0); },
    after: function (C, K) {
      var t = M.floor(K.t * 12) / 12, k, u, x, y0, y, w; paint(WET);
      for (k = 0; k < 4; k++) {                                  // it runs off him: four drops, one after another
        u = (t * 0.9 + k * 0.37) % 1.48; if (u > 1) continue; x = k === 0 ? K.hand[0] : k === 1 ? K.handF[0] : K.hip[0] + (k === 2 ? -10 : 6); y0 = k < 2 ? (k ? K.handF[1] : K.hand[1]) - 4 : 9; y = y0 * (1 - u * u); if (y > 1) block(x, y, 1, u > 0.4 ? 3 : 2, ST[4], false);
      }
      u = (t * 0.6 | 0) & 1;                                    // and does not dry: one flat pool, one light on it
      for (k = 0; k < 3; k++) { w = [13, 16, 10][k] + (k === 1 ? u : 0); block(K.hip[0] - w, -k, 2 * w, 1, k === 1 ? ST[2] : ST[1], false); } block(K.hip[0] + (u ? 3 : 5), -1, 6, 1, ST[4], true);
    }
  });

  // ---------------------------------------------------------------- the last: almost you
  make('w_mirror', {
    smearCol: [ST[5], ST[3], ST[1], NI[2]],
    after: function (C, K) {
      var X, Y, c, m, D = C.D, s = M.floor(K.t * 12) / 12 * 40 % 130, u, gx = X0 + K.grip[0] * D, gy = Y0 - K.grip[1] * D, cs = M.cos(K.s * RAD), sn = M.sin(K.s * RAD), x1 = M.min(C.W - 2, X0 + 74 * D), y1 = M.min(C.H - 2, Y0 + 4 * D);
      for (Y = 2; Y < y1; Y++) for (X = M.max(2, X0 - 74 * D | 0); X < x1; X++) {
        if (!(c = C.at(X, Y))) continue; m = GLASS[c]; u = ((X - gx) * cs - (Y - gy) * sn) / D;
        if (u > -7 && u < K.L + 2 && M.abs((X - gx) * sn + (Y - gy) * cs) < (M.abs(u - 2) < 2 ? 5 : 2.4) * D) { if (m !== c) C.glow(X, Y, m, true); continue; }      // the sword is a sword
        if (!C.at(X, Y - 1) || !C.at(X + 1, Y)) m = ST[5]; else if (!C.at(X - 1, Y)) m = ST[2];
        else if (c !== NI[0]) { u = (X - X0 + Y0 - Y) / D + 30 - s; if (u > 0 && u < 4) m = ST[2]; }
        if (m !== c) C.glow(X, Y, m, true);
      }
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
