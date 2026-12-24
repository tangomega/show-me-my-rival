// SHOW ME MY RIVAL - THE HOST (k10), the Rival of the deceitful: he learnt it from you, and he is better at it.
// Tall and slim, an ivory coat with a violet lining, white gloves, smooth chestnut hair tied at the nape, a porcelain face that smiles.
// Everything about him is polite. What is wrong with him is only ever seen in the floor (place7_10.js): there he wears the clip truth10,
// upright, the thin sword level at your neck, the same face with its eyes open and nothing in it.
// Drawn on the grid that is shown (px). See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, BO = P7.bone, VI = P7.violet, NI = P7.night, ST = P7.steel, AU = P7.gold, WO = P7.wood;

  // Fifteen colours and no more: night 0, 1; bone 1 .. 5; violet 1 .. 3; gold 3; wood 2, 3; steel 3, 5.
  // ---------------------------------------------------------------- the coat: straight from the waist, open in front, cut in few long folds; one gold line at the hem
  var COATF = C.folds([0, 0, 0.09, 1, 0.16, 0, 0.27, 2, 0.32, 0, 0.42, 1, 0.48, 0, 0.56, 2, 0.61, 0, 0.72, 1, 0.80, 0, 0.90, 1]);
  function coatCol(U, V, T, inner) {
    if (inner) return V > 0.93 ? VI[1] : VI[2];
    if (U < 0.035 || U > 0.965) return VI[3];                                              // the lining turned over at the front edge
    var t = COATF(U); return V > 0.12 && t ? t > 1 ? BO[2] : BO[3] : T < -0.2 ? BO[3] : BO[5];
  }
  function tailCol(U, V, T, inner) { return V < 0.3 ? VI[3] : WO[2]; }
  function tailW(v) { return v < 0.3 ? 1.6 : 1.5 - 0.5 * v; }

  // ---------------------------------------------------------------- the face, eight by eleven: two lids that are smiling, a mouth that is smiling
  var KEY = { w: BO[5], l: BO[4], s: BO[3], k: NI[0], m: BO[1], n: BO[2] };
  var FRONT = ['..wwww..', '.wwwwww.', 'lwwwwwww', 'lwwwwwww', 'lwwwwwww', 'lkkkwkkk', 'lwwwnwww', 'lwwwnwww', 'lwmwwwm.', '.wwmmmw.', '..llll..'];
  var SIDE = ['..wwww.', '.wwwwww', 'lwwwwww', 'lwwwwww', 'lwwwwww', 'lwwkkkw', 'lwwwwww', 'lwwwwwn', 'lwwmww.', '.lwwmm.', '..lsss.'];
  var BENT = ['..wwww..', '.wwwwww.', 'lwwwwwww', 'lwwwwwww', 'lwwwwwww', 'lkkkwkkk', 'lwwwwwww', 'lwwwwwww', 'lwmwwwm.', '.wwmmmw.', '..llll..'];
  var TRUE_ = ['..wwww..', '.wwwwww.', 'lwwwwwww', 'lwwwwwww', 'lnnwwnnw', 'lkkwwkkw', 'lwwwwwww', 'lwwwnwww', 'lwwwwww.', '.lwnnnw.', '..lsss..'];
  var FB = new Uint8Array(24 * 30);
  function face(K) {
    var yaw = C.near(0, 29 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * RAD), x = K.head[0], y = K.head[1], side = M.abs(yaw) > 58, L, w, h, i, j, n, c, o, tr = K.clip === 'truth10';
    C.next(); C.poly(HAIR, hairSh, x - 1.1 * s, y, a);
    if (M.abs(yaw) > 104) return;
    L = tr ? TRUE_ : side ? SIDE : M.abs(a) > 20 ? BENT : FRONT; n = L[0].length; w = M.round(n * D); h = M.round(11 * D);
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { c = L[M.min(10, M.floor(j / D))][M.min(n - 1, M.floor((yaw < 0 ? w - 1 - i : i) / D))]; FB[j * w + i] = c === '.' ? 0 : KEY[c]; }
    o = side ? 1.4 * (s < 0 ? -1 : 1) : 0.9 * s; C.next(); C.stamp(FB, w, h, x + o * M.cos(a * RAD), y - 0.6 + o * M.sin(a * RAD), a);
    C.next(); C.poly(LOCK, WO[3], x - 0.6 * s, y, a);                                       // the hair is combed back from the brow
  }
  var HAIR = [-4.4, -4.2, -5.6, -1, -5.4, 3, -3.4, 6, 0, 7, 3.2, 6, 4.8, 3.4, 4.4, 0.6, 2, -2, -1, -4.8], LOCK = [-4.8, 1.2, -4.8, 3.4, -3, 6, 0, 7, 3.2, 6, 4.8, 3.8, 3, 4.6, 0, 4.6, -2.6, 3.4, -3.4, 1.2];
  function hairSh(x, y) { return y < 0 || x < -4 ? WO[2] : WO[3]; }

  // ---------------------------------------------------------------- sleeves, a violet cuff with a gold edge, a white glove
  var ivory = mat([BO[3], BO[5], BO[5]], 0, 3), ivoryF = mat([BO[2], BO[4], BO[4]], 0, 3), glove = mat([BO[4], BO[5], BO[5]], 0, 3), gloveF = mat([BO[3], BO[5], BO[5]], 0, 3);
  var hose = mat([BO[2], BO[3], BO[4]], 0, 3), hoseF = mat([BO[1], BO[2], BO[2]], 0, 3);
  var CUFF = [-6, -2.3, -2.4, -2.5, -2.4, 2.5, -6, 2.3];
  function cuffSh(x) { return x > -3.5 ? AU[3] : VI[2]; }
  function forearm(K, far) {
    var h = far ? K.handF : K.hand, e = far ? K.elF : K.el, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1, an; dx /= L; dy /= L; an = M.atan2(dy, dx) / RAD;
    C.next(); C.cap(e[0], e[1], 1.9, h[0] - dx * 3, h[1] - dy * 3, 1.6, far ? ivoryF : ivory); C.next(); C.poly(CUFF, cuffSh, h[0], h[1], an);
    C.next(); if (far && K.fg > 0.5) { C.cap(h[0] - dx, h[1] - dy, 1.6, h[0] + dx, h[1] + dy, 1.3, gloveF); C.line(h[0] + dx, h[1] + dy, h[0] + dx * 4.4, h[1] + dy * 4.4 + 0.3, BO[5], 2); C.line(h[0], h[1] + 1, h[0] + dx * 0.8, h[1] + 3, BO[5]); return; }      // palm up, a thumb: after you
    C.cap(h[0] - dx * 0.6, h[1] - dy * 0.6, 1.5, h[0] + dx * 0.6, h[1] + dy * 0.6, 1.5, far ? gloveF : glove);
  }

  // ---------------------------------------------------------------- a slim body in a buttoned coat, a violet scarf at the neck
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, w = 0.84 + 0.16 * M.abs(K.cos), c = K.cos > -0.2;
    C.next(); C.cap(n[0] - U[0] * 4.6, n[1] - U[1] * 4.6, 4.7 * w, m[0], m[1], 3.5 * w, ivory); C.cap(m[0], m[1], 3.5 * w, h[0], h[1] + 0.4, 3.8 * w, ivory);
    if (c && K.U[1] > 0.93) { C.line(n[0] + F[0] * 1.8 - U[0] * 4, n[1] + F[1] * 1.8 - U[1] * 4, h[0] + F[0] * 1.8 + U[0], h[1] + F[1] * 1.8 + U[1], AU[3]); }
    C.next(); C.line(h[0] - F[0] * 3.8, h[1] + 1 - F[1] * 3.8, h[0] + F[0] * 3.8, h[1] + 1 + F[1] * 3.8, VI[2], 2);
    C.next(); C.cap(n[0] - U[0] * 1.6, n[1] - U[1] * 1.6, 2.5, n[0] + U[0] * 1.8, n[1] + U[1] * 1.8, 2.1, scarf);
  }
  var scarf = mat([BO[2], BO[4], BO[5]], 0, 3);

  // ---------------------------------------------------------------- the two clips of his own
  var LOW = { h: [-4.4, 15.2], n: [6.8, 21.6], b: 0.9, f: [5.4, 0], g: [-7.4, 0], a: [5.6, 16.4], e: -1, s: 206, w: [-5, 16.4], sb: 1, o: [20.4, 18], oe: -1, of: 1, fg: 1, r: -5, y: -14, t: -12 };
  function low(o) { var r = {}, k; for (k in LOW) r[k] = LOW[k]; for (k in o) r[k] = o[k]; return r; }
  var BOW = [low({ h: [0, 16], n: [1, 27.4], b: 0, f: [4, 0], g: [-4, 0], a: [6, 21], o: [9, 21], r: 0, w: [-3, 16.4] }), low({ h: [-2, 15.4], n: [4, 25], b: -0.3, g: [-6, 0], a: [6, 19.4], o: [16, 24], r: -10, w: [-4, 16] }), LOW, LOW];
  G.clip('truth10', [1000], { loop: true }); G.clip('away10', [1000], { loop: true }); G.clip('host10', [160, 180, 220, 1000], { loopFrom: 3 });
  G.POSE.rival.host10 = BOW; G.POSE.player.host10 = [{ h: [0, 10.4], n: [1, 19], f: [4, 0], g: [-4, 0], a: [7, 10], s: -60 }];
  G.POSE.rival.truth10 = [{ h: [0, 16.2], n: [0, 28.2], b: 0.3, f: [3.4, 0], g: [-3.4, 0], a: [15.4, 21.8], e: -1, s: 0, o: [-5.4, 16], oe: 1, r: 0, y: -14, t: -14 }];
  G.POSE.player.truth10 = G.POSE.player.away10 = [{ h: [0, 11], n: [0, 20.4], b: 0.2, f: [3.4, 0], g: [-3.4, 0], a: [3, 9.4], s: -90, l: 9, sb: 1, r: 0, y: 196, t: 0 }];
  G.POSE.rival.away10 = G.POSE.rival.truth10;

  G.body('k10', {
    px: true, from: 'rival2', poses: 'rival', scale: [1.45, 1.66], face: 38, shoulder: 6.2, hipw: 2.2, drop: 3, arm: [11, 11.2], leg: [14.2, 14.2], ankle: 2, blade: 35.4, head: [7.8, 1.2],
    armw: [2.4, 1.9, 1.5], legw: [2.7, 2, 1.5], bladeu: 1, quillon: 3,
    mat: { arm: ivory, armF: ivoryF, glove: glove, gloveF: gloveF, leg: hose, legF: hoseF, boot: hose, bootF: hoseF },
    solid: [4.8, 4.6, 3.4],
    over: { bow: BOW,
      idle: [{ h: [0, 16.2], n: [0, 28], b: 0.2, f: [3.4, 0], g: [-3, 0], a: [7.6, 21], e: -1, s: -90, o: [8.6, 22.4], oe: -1, of: 1, y: -9 }, { h: [0, 16.2], n: [0, 28], b: 0.2, f: [3.4, 0], g: [-3, 0], a: [7.6, 21], e: -1, s: -90, o: [8.6, 22.4], oe: -1, of: 1, y: -9 }] },
    cloth: [
      { id: 'coat', C: 15, N: 7, th: [26, 334], pin: 'hip', top: [3.5, 4.2], drop: -1.4, hem: [7.4, 9.6], len: function (th) { var b = 0.5 - 0.5 * M.cos(th * RAD); return 18 + 6 * b; }, mem: 0.045, air: 2.2, still: true, col: coatCol, sub: 2 },
      { id: 'queue', chain: true, N: 5, len: 9, w: 1.6, wid: tailW, ph: 1, air: 2.6, mem: 0.01, at: function (K, o) { o[0] = K.head[0] - K.F[0] * 4.8 - K.U[0] * 2.4; o[1] = K.head[1] - K.F[1] * 4.8 - K.U[1] * 2.4; o[2] = -1; }, still: true, col: tailCol, solid: false }
    ],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, own = K.planted && K.sb;                             // own: the sword hangs at his hip, both hands are free
      if (own) C.blade(K, B);
      C.next(); C.sheet(K.queue, 0); C.next(); C.sheet(K.coat, -1);
      if (!near && !own) { C.arm(K, B, false, 1); forearm(K, false); C.blade(K, B); }
      if (!K.off) { C.arm(K, B, true, 1); forearm(K, true); }
      C.leg(K, B, true); C.leg(K, B, false);
      if (K.off) C.arm(K, B, true, 1);
      torso(K); C.next(); C.sheet(K.coat, 1);
      if (K.off && own) forearm(K, true);
      if (near || own) C.arm(K, B, false, 1);
      face(K);
      if (near) C.blade(K, B);
      if (K.off && !own) forearm(K, true);
      if (near || own) forearm(K, false);
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
