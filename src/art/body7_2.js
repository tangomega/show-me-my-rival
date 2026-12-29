// SHOW ME MY RIVAL - THE DROWNED (k2), the Rival of the second movement: a swordsman who has been under water for a long time, and still is.
// He hangs over the slates, toes down. The shroud he was wound in has come loose:
// it leaves him at the hip and at one arm and stands up behind him in the water, his hair goes with it, and all of it is carried by a current that nobody else feels.
// What is wrong with him: it is his time and not the weather's. A gust sends the cloth the other way, and when nobody moves it stops in the middle of a wave.
// Drawn on the grid that is shown (px): one long pale ribbon, one small white face, limbs in bandages. See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, AU = P7.gold, BO = P7.bone, NI = P7.night, ST = P7.steel;

  // Ten colours and no more: night 0, 2; bone 3, 4; steel 1, 2, 3, 5; gold 3; wood 1 at the grip. No red: this is linen, and it is no cape.
  // ---------------------------------------------------------------- the shroud: narrow where it leaves the hip, then a broad ribbon that turns over once. Three long folds, two rags at the end
  function cut(p) { var t = new Float32Array(129), i, k = 0, u; for (i = 0; i < 129; i++) { u = i / 128; while (k + 4 < p.length && p[k + 2] < u) k += 2; t[i] = p[k + 1] + (p[k + 3] - p[k + 1]) * (u - p[k]) / (p[k + 2] - p[k]); } return t; }
  var END = cut([0, 0.02, 0.2, 0, 0.42, 0.22, 0.5, 0.05, 0.7, 0.07, 0.86, 0.26, 1, 0.2]), LOW = cut([0, 0, 0.50, 0, 0.62, 0.34, 0.64, 0.02, 1, 0.04]);
  var LINEN = [ST[1], ST[2], ST[3], BO[3], BO[4]], FOLD = C.folds([0, 3, 0.30, 2, 0.46, 3, 0.74, 1]);
  function sailCol(U, V) { return V > 1 - END[U * 128 & 127] || U > 1 - LOW[V * 128 & 127] ? 0 : LINEN[FOLD(U)]; }
  function sailW(v) { return v < 0.5 ? 4 + 9 * M.sin(v / 0.5 * M.PI / 2) : 13 - 7 * (v - 0.5); }
  function bandCol(U, V) { return V > 0.88 && U > 0.5 ? 0 : U < 0.5 ? BO[3] : ST[3]; }
  var SC = 5, SN_ = 15, SAIL = C.grid(SC, SN_, { sub: 2, col: sailCol }), MX = new Float32Array(SN_), MY = new Float32Array(SN_);
  // The simulated line (K.cur) says where the cloth is carried; a slow wave runs down it. K.u[1]: the lie of a feint: it closes in front of him, and for a moment there is only cloth; -1: it hangs ahead of him
  function sail(K) {
    var q = K.cur, N = SN_, i, j, o, v, a, b, dx, dy, l, w, th, u, D = C.D, s = K.u[1], x, y, low = FALL ? 0.5 : 1;
    for (i = 0; i < N; i++) {
      v = i / (N - 1); a = i ? i - 1 : 0; b = i < N - 1 ? i + 1 : i; dx = q.x[b * 2] + q.x[b * 2 + 1] - q.x[a * 2] - q.x[a * 2 + 1]; dy = q.y[b * 2] + q.y[b * 2 + 1] - q.y[a * 2] - q.y[a * 2 + 1]; l = M.sqrt(dx * dx + dy * dy) || 1;
      w = M.sin(v * 6.4 - K.own * 2.6 + 0.2) * 8 * M.min(1, v * 1.3) * (1.2 - 0.5 * v) * low; MX[i] = (q.x[i * 2] + q.x[i * 2 + 1]) / 2 - dy / l * w; MY[i] = (q.y[i * 2] + q.y[i * 2 + 1]) / 2 + dx / l * w;
    }
    // what is wound off him rises: the line is turned upwards about the hip, less the faster he goes, and not at all where it has blown round to his front
    x = MX[N - 1] - MX[0]; a = (x > 0 ? 0 : M.min(1, -x / 24)) * 58 * RAD * M.max(0, 1 - M.abs(K.vx) / 220) * low; b = M.sin(a); a = M.cos(a);
    for (i = 1; i < N; i++) { x = MX[i] - MX[0]; y = MY[i] - MY[0]; MX[i] = MX[0] + x * a + y * b; MY[i] = MY[0] - x * b + y * a; }
    if (s < -0.01) for (i = 1; i < N; i++) { v = i / (N - 1); x = MX[i] - MX[0]; MX[i] = MX[0] + x - s * (M.abs(x) * 0.5 + 7 * M.sin(v * 2.4) + 5 * v - x); }      // locked in the air you are behind him: there it falls the other way, clear of your arms
    for (i = 0; i < N; i++) {
      v = i / (N - 1); a = i > 1 ? i - 2 : 0; b = i < N - 2 ? i + 2 : N - 1; dx = MX[b] - MX[a]; dy = MY[b] - MY[a]; l = M.sqrt(dx * dx + dy * dy) || 1; dx /= l; dy /= l; w = sailW(v); th = dx > 0 ? -1 : 1;
      for (j = 0; j < SC; j++) {
        u = j / (SC - 1); o = i * SC + j; x = MX[i] + dy * (u - 0.35) * w * -th; y = MY[i] - dx * (u - 0.35) * w * -th;
        if (s > 0.01) { a = K.neck[0] + (K.hip[0] - K.neck[0]) * v + (u - 0.5) * (12 + 12 * M.sin(v * 2.6)) + 2.4 * M.sin(v * 5); b = K.neck[1] + 13 - v * (K.neck[1] + 10); x += (a - x) * s; y += (b - y) * s; }
        if (y < 1 - UP) y = 1 - UP; SAIL.x[o] = M.round(x * D) / D; SAIL.y[o] = M.round(y * D) / D; SAIL.z[o] = 0;
      }
    }
  }
  var UP = 0, FALL = false;                                      // how high he is; if he is falling

  // ---------------------------------------------------------------- the hair: one dark shape that comes off the crown and floats
  function hairW(v) { return v < 0.3 ? 7 : 7.6 - 5.4 * (v - 0.3); }
  function hairCol(U, V) { return V > 0.82 && U > 0.3 && U < 0.6 ? 0 : U < 0.36 && V < 0.8 ? NI[2] : NI[0]; }
  var HAIR = [-4.6, -4.8, -5.8, -1, -5.6, 3, -3.6, 6, 0, 7, 3.2, 6, 4.8, 3.2, 4.4, 0.6, 2, -3, -1, -5.4], SHEEN = [-4.6, 1.6, -3.6, 4.4, -1, 6, 1.6, 5.8, -0.6, 4.6, -2.4, 2.8, -3.2, 0.8];

  // ---------------------------------------------------------------- the face: whole porcelain, eight by eleven, asleep; one thread of gold from the crown to the lid
  var KEY = { w: BO[4], l: BO[3], k: ST[1], g: AU[3], n: BO[3], m: ST[2] };
  var FRONT = ['..wwww..', '.wwwwgw.', 'lwwwwgww', 'lwwwgwww', 'lwwwgwww', 'lwwwwwww', 'lkkkwkkk', 'lwwnwwww', 'lwwnwwww', '.lwmmww.', '..lwww..'];
  var SIDE = ['..www..', '.wwwgw.', 'lwwwgww', 'lwwgwww', 'lwwgwww', 'lwwwwww', 'lwwkkkw', 'lwwwwww', 'lwwwwwn', '.lwwmm.', '..lww..'];
  var BENT = ['..wwww..', '.wwwwgw.', 'lwwwwgww', 'lwwwgwww', 'lwwwgwww', 'lwwwwwww', 'lkkkwkkk', 'lwwwwwww', 'lwwwwwww', '.lwwwww.', '..lwww..'];
  var FB = new Uint8Array(24 * 30);
  function face(K) {
    var yaw = C.near(0, 27 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * RAD), x = K.head[0], y = K.head[1], side = M.abs(yaw) > 58, m = s < 0 ? -1 : 1, L, w, h, i, j, n, c, o;
    C.next(); C.poly(HAIR, NI[0], x - 1.1 * s, y, a, m); C.poly(SHEEN, NI[2], x - 1.1 * s, y, a, m); if (M.abs(yaw) > 104) return;
    L = side ? SIDE : M.abs(a) > 20 ? BENT : FRONT; n = L[0].length; w = M.round(n * D); h = M.round(11 * D);
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { c = L[M.min(10, M.floor(j / D))][M.min(n - 1, M.floor((yaw < 0 ? w - 1 - i : i) / D))]; FB[j * w + i] = c === '.' ? 0 : KEY[c]; }
    o = side ? 1.4 * m : 0.9 * s; C.next(); C.stamp(FB, w, h, x + o * M.cos(a * RAD), y - 0.6 + o * M.sin(a * RAD), a);
  }

  // ---------------------------------------------------------------- limbs: bandages in two tones, a turn of them every hand's breadth
  function turns(t, along) { return along > 3 && along % 5 < 1 ? 0 : t; }
  var wrap = mat([ST[2], BO[3], BO[3]], 0, 3, turns), wrapF = mat([ST[2], ST[3], ST[3]], 0, 3), hand = mat([BO[3], BO[4], BO[4]], 0, 3), sleeve = mat([NI[0], ST[1], ST[1]], 0, 3), sleeveF = mat([NI[0], NI[0], ST[1]], 0, 3);
  function limb(K, far, what) {
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    if (what !== 2) { C.next(); C.cap(s[0], s[1], 2.4, e[0], e[1], 1.6, far ? sleeveF : sleeve); } if (what === 1) return;
    C.next(); C.cap(e[0], e[1], 1.9, h[0] - dx * 1.6, h[1] - dy * 1.6, 1.4, far ? wrapF : wrap);
    if (K.fg > (far ? 0.5 : 1.5)) { C.hand(h[0], h[1], M.atan2(dy, dx) / RAD, wrapF, true, 0); return; } C.next(); C.cap(h[0], h[1], 1.5, h[0], h[1], 1.5, far ? wrapF : hand);
  }
  // The legs do not stand: they hang from the hips as the water leaves them, one knee a little drawn up, toes down, and where he comes low they trail behind him.
  // Where the pose says so they are a tail. K.u: [how far they bend over their length, -, the way they leave the hip in degrees (-90 down, 0 ahead, 180 back), how much of it]
  var KN = [0, 0], FT = [0, 0], LT = 13, LS = 12.4;
  function leg(K, far) {
    var h = far ? K.hipF : K.hipN, m = M.min(1, K.u[3]), run = K.clip === 'sprint' || K.clip === 'wallrun' || K.clip === 'wallclash', c = far ? 1 : -1, D = C.D, H = M.max(0, K.hip[1] + UP - 3), a, b, p, low = -UP;
    a = M.atan2(-K.U[1], -K.U[0]) / RAD - 14 + 3 * M.sin(K.own * 1.7); if (a > 90) a -= 360; if (a < 0 && a > -180 && M.sin(a * RAD) * -23 > H) a = M.asin(M.min(1, H / 23)) / RAD - 180;
    if (H < 5 && K.U[1] > -0.4) a = -180; p = M.min(1, H / 14); b = a + (far ? -36 : -34) * p; a += (far ? -10 : 28) * p;                  // on the slates they lie flat
    if (m > 0.02) {
      p = c * (run ? 17 * M.sin(K.own * 15) : 9); a += C.near(a, K.u[2] + K.u[0] * 0.2 + p) * m; b += C.near(b, K.u[2] + K.u[0] * 0.75 + p * 0.3 - (run ? 12 * M.cos(K.own * 15) * c : 0)) * m;
    }
    KN[0] = M.round((h[0] + M.cos(a * RAD) * LT) * D) / D; KN[1] = M.max(2 + low, M.round((h[1] + M.sin(a * RAD) * LT) * D) / D);
    FT[0] = M.round((KN[0] + M.cos(b * RAD) * LS) * D) / D; FT[1] = M.max(2 + low, M.round((KN[1] + M.sin(b * RAD) * LS) * D) / D); b += 8;
    C.next(); C.cap(h[0], h[1], 2.6, KN[0], KN[1], 1.8, far ? wrapF : wrap); C.next(); C.cap(KN[0], KN[1], 1.8, FT[0], FT[1], 1.1, far ? wrapF : wrap);
    C.cap(FT[0], FT[1], 1.3, FT[0] + M.cos(b * RAD) * 4, M.max(1 + low, FT[1] + M.sin(b * RAD) * 4), 1, far ? wrapF : wrap);
  }

  // ---------------------------------------------------------------- the body: dark, and the same linen wound across it
  var trunk = mat([NI[0], ST[1], ST[2]], 0, 3), LIN = mat([ST[2], BO[3], BO[3]], 0, 3);
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, w = 0.82 + 0.18 * M.abs(K.cos), k = K.cos < 0 ? -1 : 1, i, a, b;
    C.next(); C.cap(n[0] - U[0] * 5, n[1] - U[1] * 5, 4.8 * w, m[0], m[1], 3.4 * w, trunk); C.cap(m[0], m[1], 3.4 * w, h[0], h[1], 3.4 * w, trunk);
for (i = 0; i < 3; i++) { a = 3.4 + i * 4.6; b = 3.9 - i * 0.4; C.next(); C.cap(n[0] - U[0] * a - F[0] * b * k, n[1] - U[1] * a - F[1] * b * k, 1, n[0] - U[0] * (a + 3) + F[0] * b * k, n[1] - U[1] * (a + 3) + F[1] * b * k, 1, LIN); }      // three turns of it are still on him
    C.next(); C.cap(n[0] - U[0], n[1] - U[1], 2, n[0] + U[0] * 3, n[1] + U[1] * 3, 1.7, wrapF);
  }
  var SKF = C.folds([0, 0, 0.12, 1, 0.24, 0, 0.36, -1, 0.5, 0, 0.62, -1, 0.74, 1, 0.86, 0]), SKE = cut([0, 0.1, 0.08, 0, 0.2, 0.42, 0.28, 0.05, 0.42, 0.5, 0.5, 0, 0.62, 0.36, 0.72, 0.06, 0.88, 0.46, 1, 0.1]);
  function skirtCol(U, V, T, inner) { return V > 1 - SKE[U * 128 & 127] ? 0 : inner ? ST[1] : LINEN[2 + SKF(U)]; }
  function guard(C, K) { var c = M.cos(K.s * RAD) , s = M.sin(K.s * RAD), x = K.grip[0] + c * 1.6, y = K.grip[1] + s * 1.6; C.line(x + s * 3, y - c * 3, x - s * 3, y + c * 3, ST[2], 2); }
  var NOGL = { gl: 0 }, PL = { w: [13, 22.6] };

  // he swims. The hips draw a wave and the rags hand it on; the sword and the far hand lie along him. 0 over the slates, 1 up a wall, 2 the rags only
  function swim(up) {
    var r = [], i, p, w, q = up === 2 ? 8 : 6;
    for (i = 0; i < q; i++) {
      w = i * M.PI / 3; p = { h: [-1, 13 + 1.5 * M.sin(w)], n: [11, 18.4 + 1.1 * M.sin(w - 1.2)], b: 1.2 * M.sin(w + 0.5) - 0.4, f: [-12, 8], g: [-13, 10], a: [-6, 11.4 + M.sin(w - 1)], s: 184 + 4 * M.sin(w - 2), o: [-3, 15 + M.sin(w)], oe: 1, y: 16 * M.sin(w + 1), t: -16 * M.sin(w + 1), r: -14, u: [0, 0, 192 + 12 * M.sin(w - 2), 1] };
      if (up === 1) { p = G.turned(p, 90, [1.45, 1.66], 0, 14, 5); p.u = [0, 0, 282 + 12 * M.sin(w - 2), 1]; p.w = p.a; } r.push(up === 2 ? { u: [0, 0, 276 + 10 * M.sin(w - 2), 1] } : p);
    }
    return r;
  }
  function TAIL(n, u) { var r = [], i; for (i = 0; i < n; i++) r.push({ u: [u[0] + (i % 3 - 1) * 4, u[1], u[2] + (i % 2) * 2, u[3]] }); return r; }
  G.body('k2', {
    px: true, from: 'rival2', poses: 'rival', scale: [1.45, 1.66], face: 38, shoulder: 7, hipw: 2, drop: 3.2, arm: [11.2, 12], leg: [14.2, 14.2], ankle: 2, blade: 37.4, head: [8, 1.3],
    armw: [2.4, 1.8, 1.4], bladeu: 1.2, smearCol: [BO[5], ST[5], ST[4], ST[3]], quillon: 3, hub: [-1, 1], guard: guard,
    mat: { arm: sleeve, armF: sleeveF, glove: wrap, gloveF: wrapF },
    solid: [4.9, 4.2, 2.4],
    cloth: [
      { id: 'skirt', C: 13, N: 5, th: [4, 356], pin: 'hip', top: [3.6, 4], drop: -1.4, hem: [6.4, 7.6], len: 13, mem: 0.02, air: 2.6, weight: 120, flutter: 1.6, still: true, col: skirtCol, sub: 2 },
      { id: 'cur', chain: true, N: SN_, len: 58, w: 4, ph: 0, air: 3, mem: 0.012, weight: -520, dir: [-3], stops: true, against: true, at: function (K, o) { o[0] = K.hip[0] - K.F[0] * 3 + K.U[0] * 2; o[1] = K.hip[1] - K.F[1] * 3 + K.U[1] * 2; o[2] = 0; }, col: sailCol, solid: false },
      { id: 'loose', chain: true, N: 9, len: 26, w: 3, ph: 2, air: 3, mem: 0.01, weight: -520, dir: [-3], stops: true, against: true, at: function (K, o) { o[0] = K.elF[0]; o[1] = K.elF[1]; o[2] = -1; }, col: bandCol, solid: false },
      { id: 'hair', chain: true, N: 7, len: 17, w: 7, wid: hairW, ph: 1, air: 3, mem: 0.03, weight: 6, dir: [-2.4], stops: true, against: true, at: function (K, o) { o[0] = K.head[0] - K.F[0] * 2; o[1] = K.head[1] + 1.6; o[2] = -1; }, col: hairCol, solid: false }
    ],
    over: {
      idle: [                                              // hung in the water by the nape, one knee drawn up, the point of the sword down: he has been like this for a long time
        { h: [-0.4, 17.4], n: [0.6, 28.8], b: 0.5, f: [2.4, 1], g: [-5.6, 1.6], a: [11.2, 23.6], s: -63, e: -1, o: [-8.6, 19.6], oe: -1, fg: 1, r: -3 },
        { h: [-0.4, 17.4], n: [0.6, 28.8], b: 0.5, f: [2.4, 1], g: [-5.6, 1.6], a: [11.2, 23.6], s: -63, e: -1, o: [-8.6, 19.6], oe: -1, fg: 1, r: -3 }],
      sprint: swim(0), wallrun: swim(1),
      kick: [                                              // once round, and the rags come after: a whip with a man for a handle
        { h: [-1, 14.6], n: [2, 25.6], b: -0.8, f: [4, 0], g: [-4, 0], a: [-8, 19], s: 206, o: [10, 20], of: 1, fg: 1, y: -30, r: -8, u: [-20, 0, -110, 1] },
        { h: [0, 15], n: [3, 26], b: -1.6, f: [4, 0], g: [-4, 0], a: [7, 20], s: 160, sb: 1, o: [-9, 22], y: 150, r: -10, u: [-50, 0, -130, 1] },
        { h: [6, 15.4], n: [-6, 20], b: 1.6, f: [18, 14], g: [14, 12], a: [-22, 15], s: 190, o: [-12, 31], oe: 1, fg: 1, y: 330, t: 20, r: 24, u: [16, 0, -10, 1] },
        { h: [3, 15.4], n: [-3, 25.4], b: 0.4, f: [12, 12], g: [8, 8], a: [-15, 18], s: 200, o: [-9, 28], fg: 1, y: 346, t: 10, r: 10, u: [60, 0, 0, 1] },
        { h: [0, 15.8], n: [1, 27.4], b: 0.2, f: [4, 0], g: [-4, 0], a: [-6, 19], s: 204, o: [8, 22], fg: 1, y: 360, r: 0, u: [-20, 0, -70, 1] }]
    },
    tweak: {
      tell_S: [NOGL, { gl: 0, h: [-1.6, 16.4], n: [-1, 28] }, { gl: 0, h: [-2.4, 17], n: [-4.4, 28.4], b: 1.8, a: [-9, 40], s: 170, o: [13, 32] }, { gl: 0, h: [-2.2, 17.4], n: [-3.8, 28.9], b: 1.7, a: [-8.2, 40.6], s: 163, o: [13.4, 31.4] }, { gl: 0, h: [-2.3, 17.2], n: [-4, 28.6], b: 1.8, a: [-8.4, 40.4], s: 165, o: [13.4, 31] }],
      tell_G: [NOGL, { gl: 0, h: [0, 10.6], n: [1.4, 21] }, { gl: 0, h: [-0.4, 8.8], n: [1.2, 19] }, { gl: 0, h: [-0.4, 9.2], n: [1.1, 19.6] }, { gl: 0, h: [-0.4, 9], n: [1.1, 19.3] }], tell_F: [NOGL, { gl: 0, h: [-2, 12.4], n: [-4.6, 22] }, { gl: 0, h: [-3.4, 10.2], n: [-7.6, 19], r: -9 }, { gl: 0, h: [-3, 10.6], n: [-6.8, 19.6], r: -8 }, { gl: 0, h: [-3.1, 10.4], n: [-7, 19.3], r: -8 }],
      bentback: [{ u: [-10, 0, -80, 1] }].concat(TAIL(4, [-52, 0, -48, 1])).map(function (p, i) { if (i) { p.a = [-17 - 0.1 * i, 16]; p.w = p.a; p.s = 268 + i % 3; } return p; }), airlock: [{ u: [60, -1, 80, 1] }].concat(TAIL(4, [105, -1, 88, 1])), undone: TAIL(4, [70, 0, 8, 1]),
      bladeat: TAIL(5, [-30, 0, -112, 1]), wallclash: swim(2),
      taunt: [PL, PL, PL, PL, PL, PL, PL, PL, PL, PL, { w: [11, 22.6] }, { w: [9, 22.6] }],
      feint: [null, { u: [0, 0.5] }, { u: [0, 1] }, { u: [0, 1] }, { u: [0, 0] }, null]
    },
    live: function (P, s, a) { UP = M.max(0, -a.y); FALL = !!a.def.rise; },
    draw: function (C, K) {
      var near = K.swN && !K.sb, hide = K.u[1] > 0.5, back = K.cos < 0;
      sail(K); if (!hide && !back) C.sheet(SAIL, 0); C.next(); C.sheet(K.loose, 0);
      C.next(); if (!back) C.sheet(K.hair, 0);
      if (!near) { limb(K, false, 0); C.blade(K, this); }
      if (!K.off) limb(K, true, 0);
      C.next(); C.sheet(K.skirt, -1); leg(K, true); leg(K, false);
      torso(K); C.next(); C.sheet(K.skirt, 1);
      if (near) limb(K, false, 1); if (K.off) limb(K, true, 1);
      if (back && !hide) { C.next(); C.sheet(SAIL, 0); }
      face(K); if (back) { C.next(); C.sheet(K.hair, 0); }
      if (hide) { C.next(); C.sheet(SAIL, 0); }
      if (K.off) limb(K, true, 2);
      if (near) { C.blade(K, this); limb(K, false, 2); }
    }
  });
  // Nobody ever falls in water. The nape touches, and then the back, and he is let go of again, higher than he should be; once more, softer; and he lies there with a hand's breadth under him.
  // Up: he draws himself together like something that has been touched, stretches, and the legs are the last to hear of it
  function wt(bend, way) { return [bend, 0, way, 1]; }
  G.fall('k2', {
    launch: [
      { h: [-8, 16], n: [0, 22.4], b: -4, a: [13, 20], s: -6, o: [12, 15], of: 1, fg: 1, r: -40, u: [-6, 0, -6, 1] },
      { h: [-8, 19], n: [-6, 28], b: -3, a: [9, 26], s: 14, o: [9, 22], of: 1, fg: 1, r: -4, u: wt(-20, 4) },
      { h: [-4, 21], n: [-13, 25.4], b: 2, a: [1, 32], s: 30, o: [-3, 35], oe: 1, fg: 1, r: 40, u: wt(-30, 8) },
      { h: [-2, 20], n: [-13.6, 19.6], b: 3, a: [-4, 28], s: 44, o: [-19, 28], oe: 1, fg: 1, r: 74, u: wt(-16, 20) },
      { h: [0, 17], n: [-11.6, 13.4], b: 3.2, a: [-2, 24], s: 40, o: [-20, 20], oe: 1, fg: 1, r: 92, u: wt(-10, 34) }],
    tumble: [
      { h: [1, 12.6], n: [-10.4, 6.4], b: 3, a: [-2, 17], s: 30, o: [-20, 11], oe: 1, fg: 1, r: 98, u: wt(-24, 48) },
      { h: [1, 6.6], n: [-11, 6], b: 0.6, a: [-3, 11], s: 14, o: [-21, 5], oe: 1, fg: 1, r: 80, u: wt(-30, 34) },
      { h: [0, 12], n: [-11.4, 12.4], b: -2.6, a: [-3, 11], s: -10, o: [-20, 9], fg: 1, r: 58, u: wt(-60, 8) },
      { h: [0, 7.8], n: [-11.4, 8], b: 0.4, a: [-4, 13], s: 6, o: [-21, 10], oe: 1, fg: 1, r: 76, u: wt(-20, 14) },
      { h: [-0.4, 9.4], n: [-11.8, 9.6], b: -0.8, a: [-4, 11], s: -4, o: [-21, 7], oe: 1, fg: 1, r: 72, u: wt(-36, 8) }],
    rise: [
      { h: [-0.4, 9.4], n: [-11.8, 9.6], b: -0.8, a: [-4, 11], s: -4, o: [-21, 7], oe: 1, fg: 1, r: 72, u: wt(-36, 8) },
      { h: [-4, 11], n: [0.4, 18.4], b: -4.4, a: [6, 10], s: -40, o: [9, 13], of: 1, r: -44, u: wt(-150, 30) },
      { h: [-2, 17], n: [6, 26], b: 1.6, a: [-6, 14], s: 210, o: [13, 33], oe: -1, fg: 1, r: 20, u: wt(24, 196) },
      { h: [-0.8, 19.6], n: [1.2, 31], b: 1.4, a: [9, 20], s: -50, o: [-4, 24], oe: -1, fg: 1, r: 12, u: wt(40, 206) },
      { h: [-0.4, 17.8], n: [0.6, 29.2], b: 0.6, a: [11, 23.8], s: -62, o: [-8.6, 20], oe: -1, fg: 1, r: -2, u: wt(-10, -104) }]
  }, { tumble: [60, 80, 90, 90, 90], rise: [110, 170, 120, 150, 170] }, { tumble: [0.3, 0.3, 0.45, 0.3, 0], rise: [0.3, 0.55, 0.4, 0.4, 0] });
})(globalThis.RIVAL = globalThis.RIVAL || {});
