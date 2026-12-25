// SHOW ME MY RIVAL - THE DUELIST (r1), the Rival of fights 1 to 6: the same red and the same white face as the Penitent
// (body7_1.js) before he was mended. Where that one is a closed bell, this one is all edges: a cape torn off at the waist, a coat split
// to the hip, long legs in pale boots, and a scarf that flies out behind him. No gold: gold is what the seventh fight does to him.
// He wears the mask the player chose in the settings. Drawn on the grid that is shown (px). See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, CL = P7.cloth, BO = P7.bone, NI = P7.night, ST = P7.steel;

  // Fourteen colours and no more: night 0; cloth 0 .. 4; bone 0 .. 4; steel 1, 3, 5. (The mask Kintsugi brings its own: gold 3.)
  function red(t) { return CL[t < 0 ? 0 : t > 4 ? 4 : t]; }

  // ---------------------------------------------------------------- cloth: a hem of five big teeth, folds as broad as a hand
  var RAG = new Float32Array(129); (function () { var p = [0, 0.30, 0.10, 0.04, 0.17, 0.02, 0.24, 0.30, 0.33, 0.06, 0.40, 0, 0.47, 0.36, 0.56, 0.05, 0.63, 0.02, 0.70, 0.34, 0.80, 0.04, 0.88, 0.28, 1, 0.10], i, k = 0, u; for (i = 0; i < 129; i++) { u = i / 128; while (k + 4 < p.length && p[k + 2] < u) k += 2; RAG[i] = p[k + 1] + (p[k + 3] - p[k + 1]) * (u - p[k]) / (p[k + 2] - p[k]); } })();
  var CAPEF = C.folds([0, 0, 0.08, 1, 0.17, 0, 0.24, -1, 0.31, 0, 0.38, 1, 0.45, 0, 0.54, -1, 0.62, 0, 0.72, 1, 0.80, 0, 0.90, -1]);
  var COATF = C.folds([0, 1, 0.10, 0, 0.20, 1, 0.30, 0, 0.42, 1, 0.52, 0, 0.64, 1, 0.74, 0, 0.86, 1, 0.94, 0]);
  function capeCol(U, V, T, inner) {
    if (V > 1 - RAG[U * 128 & 127]) return 0;
    if (inner) return CL[0];
    return red(V < 0.2 ? 3 : 2 + CAPEF(U));
  }
  function coatCol(U, V, T, inner) {                                 // split up the back and open in front: two tails and nothing between them
    if (V > 0.2 && U > 0.485 && U < 0.535) return 0;
    return inner ? CL[0] : V > 0.9 ? CL[0] : COATF(U) > 0 ? CL[2] : CL[1];
  }
  function tailCol(U, V, T, inner) { return V > 0.8 && M.abs(U - 0.5) < (V - 0.8) * 2 ? 0 : inner ? CL[2] : V > 0.55 && V < 0.72 ? CL[3] : CL[4]; }     // one turn of it lies in shade, the end is cut like a swallow's tail
  function tailW(v) { return 2.4 + 2.2 * v * v; }

  // ---------------------------------------------------------------- the face: eight by eleven where the picture is wide, set down as a small picture of its own.
  // The same porcelain as the Penitent's, whole, and awake: two narrow cuts for eyes
  var FW = 24, FH = 30, FB = new Uint8Array(FW * FH), V = { b: FB, w: 0, h: 0, c: 0, e: 0, t: 1, n: 0, side: false };
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < V.w && y < V.h && FB[y * V.w + x]) FB[y * V.w + x] = c; }
  function row(x, y, n, c, t) { var i, j; for (j = 0; j < t; j++) for (i = 0; i < n; i++) dot(x + i, y + j, c); }
  function blank(D, yaw, hi, mid, lo) {                              // the porcelain alone. V.c the line of the nose, V.e the row of the eyes, V.n how long an eye is, V.t one pixel of it
    var x, y, v, h, l, r, a = M.abs(yaw), t = V.t = M.max(1, M.round(0.62 * D)), side = V.side = a > 58, w = V.w = M.min(FW, M.round((side ? 7 : 8) * D)), H = V.h = M.min(FH, M.round(11 * D)); FB.fill(0);
    V.c = side ? w - t : M.round(w * (0.5 + 0.26 * M.sin(a * RAD))); V.e = M.round(H * 0.4); V.n = M.round(2.6 * D);
    for (y = 0; y < H; y++) {
      v = (y + 0.5) / H * 2 - 1; h = w / 2 * (v < -0.1 ? M.pow(M.max(0, 1 - M.pow(-(v + 0.1) / 0.98, 2.6)), 0.5) : 1 - 0.62 * M.pow((v + 0.1) / 1.1, 2.6)); l = M.round(w / 2 - h); r = w - l; if (side) r = w - M.round(l * 0.4);
      for (x = l; x < r; x++) FB[y * w + x] = x < l + t || y >= H - t ? lo : x < l + 2 * t && v > 0.1 ? mid : hi;
    }
    return V;
  }
  function eyes(D, dark, under) {
    var t = V.t, c = V.c, e = V.e, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t));
    if (under) { row(c - n - t, e + t, n, under, t); row(c - n - t, e - t, n, BO[3], t); }                       // the shade of the brow and of the socket
    row(c - n - t, e, n, dark, t); row(c - n - t, e + t, t, dark, t); if (!V.side) row(c + t, e, k, dark, t);                       // a narrow cut that falls to the outside
  }
  function features(D, bare, eye) {
    var t = V.t, c = V.c, y = M.round(V.h * 0.75); eyes(D, eye, bare ? 0 : BO[2]); if (bare) return;
    row(c - (V.side ? 0 : t), V.e + t, t, BO[2], M.round(1.6 * D)); row(c - M.round(1.6 * D), y, V.side ? M.round(1.8 * D) : M.round(2.6 * D), BO[1], t);
  }
  var FACES = {
    // he has wept until it left a mark
    mourner: function (D, bare) { var t = V.t, c = V.c; features(D, bare, NI[0]); row(c - 2 * t - (V.side ? 0 : t), V.e + 2 * t, t, CL[3], M.round(4.4 * D)); if (!V.side) row(c + t, V.e + t, t, CL[3], M.round(3 * D)); },
    // half of it is night, and it is delighted
    jester: function (D, bare) { var t = V.t, c = V.c, x, y; for (y = 0; y < V.h; y++) for (x = 0; x < V.w; x++) if (V.side ? y < V.e - t : x >= c) dot(x, y, CL[2]); eyes(D, NI[0], 0); if (bare) return; y = M.round(V.h * 0.76); row(c - M.round(3 * D), y - t, t, NI[0], t); row(c - M.round(3 * D) + t, y, M.round((V.side ? 2.6 : 4) * D), NI[0], t); if (!V.side) row(V.w - 2 * t, y - t, t, NI[0], t); },
    kintsugi: function (D, bare) { var t = V.t, x, y; features(D, bare, NI[0]); x = V.c - M.round(1 * D); for (y = 0; y < V.h; y++) { if (y % M.round(2 * D) === 0) x--; if (y < V.e || y > V.e + 2 * t) row(x, y, t, P7.gold[3], 1); } if (!bare) { x = V.c + t; for (y = V.e + 2 * t; y < V.h; y++) { if ((y & 1) === 0) x--; row(x, y, t, P7.gold[3], 1); } } },
    // no one
    blank: function (D) { var t = V.t; if (!V.side) row(V.c, M.round(V.h * 0.3), t, BO[3], M.round(V.h * 0.4)); }
  };
  function flip(b, w, h) { var x, y, c; for (y = 0; y < h; y++) for (x = 0; x < w >> 1; x++) { c = b[y * w + x]; b[y * w + x] = b[y * w + w - 1 - x]; b[y * w + w - 1 - x] = c; } }
  // a head with the picture V on it. paint(D, bare): what goes on the porcelain, or null
  var COWL = [-4.6, -4.4, -5.4, -1, -5.2, 2.6, -3.2, 5.6, 0, 6.8, 3, 5.8, 4.4, 3, 4.6, -1, 3.6, -5, 0, -6];
  function head(K, cowl, hi, mid, lo, paint) {
    var yaw = C.near(0, 29 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * RAD), x = K.head[0], y = K.head[1], r = a * RAD, ox;
    C.next(); C.poly(COWL, cowl, x - 0.7 * s, y, a); if (M.abs(yaw) > 104) return null;                // from behind: a dark head and nothing on it
    blank(D, yaw, hi, mid, lo); paint(D, M.abs(a) > 20 && D < 1.4); if (yaw < 0) flip(FB, V.w, V.h);
    ox = M.abs(yaw) > 58 ? 1.2 * (s < 0 ? -1 : 1) : 0.5 * s; V.x = x + ox * M.cos(r); V.y = y - 0.4 + ox * M.sin(r); V.a = a; V.yaw = yaw; C.next(); C.stamp(FB, V.w, V.h, V.x, V.y, a); return V;
  }
  function plain(D, bare) { features(D, bare, NI[0]); }

  // ---------------------------------------------------------------- the body under it: dark to the hip, and below it the only long legs in the first six fights
  var mail = mat([NI[0], ST[1], ST[1]], 0, 3), mailF = mat([NI[0], NI[0], ST[1]], 0, 3), plate = mat([ST[1], ST[3], ST[5]], 0, 3), plateF = mat([NI[0], ST[1], ST[3]], 0, 3);
  var hose = mat([NI[0], BO[0], BO[0]], 0, 3), hoseF = mat([NI[0], NI[0], BO[0]], 0, 3), boot = mat([BO[0], BO[1], BO[2]], 0, 3), bootF = mat([NI[0], BO[0], BO[1]], 0, 3);
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, w = 0.82 + 0.18 * M.abs(K.cos);
    C.next(); C.cap(m[0], m[1], 3.4 * w, h[0], h[1] + 0.6, 3.6 * w, vest); C.cap(n[0] - U[0] * 5.2, n[1] - U[1] * 5.2, 4.8 * w, m[0], m[1], 3.4 * w, vest);
    C.next(); C.line(h[0] - 3.6, h[1] + 2.6, h[0] + 3.6, h[1] + 2.6, BO[1], 2); if (K.cos > 0) C.px(h[0] + 1.4, h[1] + 2.6, BO[3]);
  }
  var vest = mat([NI[0], CL[0], CL[1]], 0, 3);
  function leg(K, B, far) {                                          // a boot to the knee with a turned-down top
    var k = far ? K.knF : K.kn, f = far ? K.ftF : K.ft, dx = f[0] - k[0], dy = f[1] + 2 - k[1], L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    C.leg(K, B, far); C.next(); C.cap(k[0] + dx * 0.6, k[1] + dy * 0.6, 2.5, k[0] + dx * 2, k[1] + dy * 2, 2.5, far ? bootF : cuff);
  }
  var cuff = mat([BO[1], BO[2], BO[3]], 0, 3);
  function wrap(K) {                                                 // the scarf, twice round the neck
    var n = K.neck, U = K.U, F = K.F, k = K.sin; C.next(); C.cap(n[0] - F[0] * 2.4 + U[0] * 0.4, n[1] - F[1] * 2.4 + U[1] * 0.4, 1.9, n[0] + F[0] * (1.2 + 1.6 * k), n[1] + F[1] * (1.2 + 1.6 * k), 2.2, SCARF);
  }
  var SCARF = mat([CL[2], CL[3], CL[4]], 0, 3);

  function hilt(C, K) {                                              // plain iron, a grip in dark leather
    var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1];
    C.line(x - c * 4, y - s * 4, x + c, y + s, BO[0], 2); C.next(); C.line(x + c * 1.6 + s * 3.4, y + s * 1.6 - c * 3.4, x + c * 1.6 - s * 3.4, y + s * 1.6 + c * 3.4, ST[3], 2); C.cap(x - c * 5, y - s * 5, 1, x - c * 5, y - s * 5, 1, IRON);
  }
  var IRON = mat([ST[1], ST[3], ST[3]], 0, 3), GAUNT = [-3.4, -2.6, 0, -1.9, 0, 1.9, -3.4, 2.6];
  function gauntSh(x, y) { return x < -2.2 ? ST[5] : ST[3]; }
  function arm(K, B, far, what) {                                    // a sleeve of mail, a gauntlet with one flared cuff
    var h = far ? K.handF : K.hand, e = far ? K.elF : K.el, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1; C.arm(K, B, far, what); if (what === 1) return;
    C.next(); C.poly(GAUNT, far ? ST[1] : gauntSh, h[0] - dx / L * 2.4, h[1] - dy / L * 2.4, M.atan2(dy, dx) / RAD); C.next(); C.hand(h[0], h[1], M.atan2(dy, dx) / RAD, far ? B.mat.gloveF : B.mat.glove, far && K.fg > 0.5, far && K.fg > 0.5 ? 0 : 1);
  }

  G.visage = { head: head, row: row, dot: dot, V: V };
  G.body('r1', {
    px: true, from: 'rival', poses: 'rival', scale: [1.42, 1.58], face: 38, shoulder: 6.8, hipw: 2.4, drop: 3, arm: [10.4, 10.8], leg: [13.6, 13.6], ankle: 2, blade: 34, head: [7.8, 1.2],
    armw: [2.5, 1.9, 1.5], legw: [3, 2.2, 1.9], bladeu: 1.7, cuff: false, guard: hilt,
    mat: { arm: mail, armF: mailF, glove: plate, gloveF: plateF, leg: hose, legF: hoseF, boot: boot, bootF: bootF },
    solid: [5, 4.7, 3.7],
    // he waits as one who has won before: one hand on the pommel, the other on his hip, the weight on the back leg
    over: { idle: [
      { h: [-1, 16], n: [-1.4, 27.8], b: 0.3, f: [5.4, 0], g: [-3.4, 0], a: [9, 21.4], s: -90, o: [4.4, 17], oe: -1, r: 2 },
      { h: [-1, 16], n: [-1.4, 28], b: 0.4, f: [5.4, 0], g: [-3.4, 0], a: [9, 21.4], s: -90, o: [4.4, 17], oe: -1, r: 3 },
      { h: [-1, 16], n: [-1.3, 27.8], b: 0.3, f: [5.4, 0], g: [-3.4, 0], a: [9, 21.4], s: -90, o: [4.4, 17], oe: -1, r: 2 },
      { h: [-1, 15.9], n: [-1.3, 27.6], b: 0.2, f: [5.4, 0], g: [-3.4, 0], a: [9, 21.4], s: -90, o: [4.4, 17], oe: -1, r: 1 }] },
    cloth: [
      { id: 'coat', C: 13, N: 6, th: [62, 298], pin: 'hip', top: [3.7, 4.4], drop: -1.5, hem: [9.4, 8.6], len: function (th) { return 13 + 6 * (0.5 - 0.5 * M.cos(th * RAD)); }, mem: 0.05, air: 2.4, col: coatCol, sub: 2 },
      { id: 'cape', C: 15, N: 7, th: [40, 330], pin: 'neck', top: [2.6, 3.6], drop: 0.8, yoke: [5, 9.4, 2.4, 0.8], hem: [10.5, 12.4], len: function (th) { var b = 0.5 - 0.5 * M.cos(th * RAD); return 11 + 10 * b * b; }, mem: 0.035, air: 2.6, follow: 0.45, col: capeCol, sub: 2 },
      { id: 'tail', chain: true, N: 9, len: 21, w: 3, dir: [-1.2], wid: tailW, ph: 0, air: 3, mem: 0.035, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 3.4 * K.sin / 0.62 + K.U[0] * 0.6; o[1] = K.neck[1] - K.F[1] * 3.4 + K.U[1] * 0.6; o[2] = -1; }, col: tailCol, solid: false }
    ],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb;
      if (K.cos >= 0) C.sheet(K.tail, 0);
      C.next(); C.sheet(K.cape, -1, -4.5);
      if (!K.swN || K.sb) { arm(K, B, false, 0); C.blade(K, B); }
      if (!K.off) arm(K, B, true, 0);
      C.next(); C.sheet(K.coat, -1);
      leg(K, B, true); leg(K, B, false);
      torso(K);
      C.next(); C.sheet(K.coat, 1);
      if (K.swN && !K.sb) arm(K, B, false, 1);
      if (K.off) arm(K, B, true, 1);
      C.next(); C.sheet(K.cape, 2, -4.5);
      if (K.cos < 0) wrap(K);
      C.next(); C.sheet(K.cape, 1);
      if (K.cos >= 0) wrap(K); else { C.next(); C.sheet(K.tail, 0); }
      if (K.swN && !K.sb && K.clip === 'tell_S') { C.blade(K, B); arm(K, B, false, 2); near = false; }      // over the shoulder: the arm goes behind the head, the face stays free
      head(K, NI[0], BO[4], BO[3], BO[2], FACES[K.mask] || plain);
      if (K.off) arm(K, B, true, 2);
      if (near) { C.blade(K, B); arm(K, B, false, 2); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
