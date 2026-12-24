// SHOW ME MY RIVAL - THE HOST (k10), the Rival of the deceitful: he learnt it from you, and he is better at it.
// Tall and slim, an ivory coat with a violet lining, white gloves, and the head of a doll: porcelain all round, the hair painted on, a small closed smile.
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
  function tailCol(U, V, T, inner) { return V < 0.3 ? VI[3] : VI[2]; }
  function tailW(v) { return v < 0.3 ? 1.6 : 1.5 - 0.5 * v; }

  // ---------------------------------------------------------------- the head, ten by thirteen: a doll's. All of it is glazed; h the hair, one smooth painted shape with a clean parting, g the
  // light on the glaze; two lids that are gently bent; a mouth that is small, narrow and closed (m). TRUE_: the eyes are open and the smile is off. AWAY: from behind
  var KEY = { w: BO[5], l: BO[4], s: BO[3], k: NI[0], m: BO[1], n: BO[2], h: WO[1], g: WO[3] };
  var FRONT = ['...hhhhh..', '..hhhhhhh.', '.hhgghwhhh', '.hgghwwwhh', 'hhhhwwwwwh', 'hhhwwwwwwh', 'hhwkkwkkww', 'hlkwwwwwkw', '.lwwwwwwww', '.lwmwwmwww', '..lwmmwww.', '..slwwwww.', '...ssll...'];
  var SIDE = ['...hhhhh..', '..hhhhhhh.', '.hhgghhhww', '.hgghhhwww', 'hhhhhhwwww', 'hhhhhwwwww', 'hhhhwwkkww', 'hhhlwkwwkw', '.hhlwwwwwl', '..llwwmwwm', '..sllwwmm.', '...slwwww.', '....ssll..'];
  var TRUE_ = ['...hhhhh..', '..hhhhhhh.', '.hhgghwhhh', '.hgghwwwhh', 'hhhhwwwwwh', 'hhhwwwwwwh', 'hhkkwwkkww', 'hlkkwwkkww', '.lwwwwwwww', '.lwwwwwwww', '..lwnnnww.', '..slwwwww.', '...ssll...'];
  var AWAY = ['...hhhhh..', '..hhhhhhh.', '.hhgghhhhh', '.hgghhhhhh', 'hhhhhhhhhh', 'hhhhhhhhhh', 'hhhhhhhhhh', 'hhhhhhhhhh', 'lhhhhhhhhl', '.hhhhhhhh.', '..lhhhhl..', '..sllllls.', '...ssss...'];
  var FB = new Uint8Array(24 * 30);
  function face(K) {
    var yaw = C.near(0, 29 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * RAD), x = K.head[0], y = K.head[1], side = M.abs(yaw) > 58, L, w, h, i, j, c, o, tr = K.clip === 'truth10' || K.u[3] > 0.5;
    L = M.abs(yaw) > 104 ? AWAY : tr ? TRUE_ : side ? SIDE : FRONT; w = M.min(24, M.round(10 * D)); h = M.min(30, M.round(13 * D));
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { c = L[M.min(12, M.floor(j / D))][M.min(9, M.floor((yaw < 0 ? w - 1 - i : i) / D))]; FB[j * w + i] = c === '.' ? 0 : KEY[c]; }
    o = L === AWAY ? 0 : 0.4 * s; C.next(); C.stamp(FB, w, h, x + o * M.cos(a * RAD), y + 0.2 + o * M.sin(a * RAD), a);
  }
  // one of the two smiling lids is up: a black eye with one white point, that goes from the room to you
  function wide(K) {                                                                       // last of all: his sleeve crosses the mask when he lifts the sword
    var x = K.head[0], y = K.head[1], yaw = C.near(0, 29 + K.look), t = age() % 2.2, L = t > 1.95 ? LID : t % 1.1 < 0.55 ? OPEN : OPEN2, m = yaw < 0 ? -1 : 1; mark(L, x + (m > 0 ? -0.4 : -3), y + 2, 'eye');
  }
  var OPEN = ['kkk', 'kkw', 'kkk'], OPEN2 = ['kkk', 'wkk', 'kkk'], LID = ['www', 'kkk', 'www'];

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
  G.clip('truth10', [1000], { loop: true, quiet: true, fast: 0.27 }); G.clip('away10', [1000], { loop: true }); G.clip('host10', [160, 180, 220, 1000], { loopFrom: 3 });
  G.POSE.rival.host10 = BOW; G.POSE.player.host10 = [{ h: [0, 10.4], n: [1, 19], f: [4, 0], g: [-4, 0], a: [7, 10], s: -60 }];
  G.POSE.rival.truth10 = [{ h: [0, 16.2], n: [0, 28.2], b: 0.3, f: [3.4, 0], g: [-3.4, 0], a: [15.4, 21.8], e: -1, s: 0, o: [-5.4, 16], oe: 1, r: 0, y: -14, t: -14 }];

  // he stands as one stands who has all evening: the weight on one leg, one hand behind the back, the sword forgotten at his hip
  var REST = { h: [-1.2, 16.7], n: [-0.8, 28.7], b: 0.5, f: [3.8, 0], g: [-2.6, 0], a: [-6.4, 17.6], e: 1, s: 214, w: [-4.6, 17.2], sb: 1, o: [6, 21.4], oe: -1, of: 1, r: 0, y: -9 };
  function rest(o) { var r = {}, k; for (k in REST) r[k] = REST[k]; for (k in o) r[k] = o[k]; return r; }
  var CLAP = [rest({ a: [8.4, 21.8], e: -1, o: [10.6, 25.8], fg: 1 }), rest({ a: [8.4, 21.8], e: -1, o: [9.4, 23.2], fg: 1 })];      // two gloved fingers on a palm
  // the fall of a great actor: a hand to the heart, half a step, and down on his back, one arm thrown out
  var DOWN = { h: [3, 3.2], n: [-9.6, 3.6], b: 0.6, f: [16, 0], g: [10, 0], a: [-3.6, 7.6], e: 1, s: 0, w: [15, 0.7], o: [-21, 2], oe: 1, of: 0, r: 78, y: 0 };
  function down(o) { var r = {}, k; for (k in DOWN) r[k] = DOWN[k]; for (k in o) r[k] = o[k]; return r; }
  var FALL = [
    { h: [1, 16], n: [-2, 27.4], b: 1.4, f: [5, 0], g: [-3, 0], a: [9, 25], s: 30, w: [9, 25], o: [5, 24], of: 1, r: 14 },
    { h: [0, 16], n: [-1.6, 27.8], b: 0.8, f: [4, 0], g: [-4, 0], a: [4, 23.6], e: -1, s: -20, w: [13, 14], o: [-9, 31], oe: 1, r: 10 },
    { h: [-0.6, 15.4], n: [-4, 26.6], b: 1.8, f: [5, 0], g: [-6, 0], a: [2, 24], e: -1, s: 0, w: [15, 0.7], o: [-14, 31], oe: 1, r: 26 },
    { h: [-1, 9.6], n: [-8.4, 19], b: 2, f: [8, 0], g: [-1, 0], a: [-3, 17], e: 1, s: 0, w: [15, 0.7], o: [-18, 22], oe: 1, r: 44 },
    down({ h: [2, 4], n: [-9.4, 7.6], b: 1.2, f: [13, 0], g: [6, 0], a: [-4, 10], o: [-21, 8], r: 60 }), DOWN, DOWN];
  // and up again, all of him at one speed, as if the evening had been wound back; then the cuffs, the left, the right; then the bow
  var UP = [DOWN, down({ h: [1, 5], n: [-6.6, 13.6], b: 1, f: [8, 0], g: [2, 0], a: [-3, 11], o: [-13, 9], r: 30, s: 214, w: [-3, 7], sb: 1 }),
    rest({ h: [0, 10.6], n: [-2.6, 22], b: 0.8, f: [5, 0], g: [-2, 0], a: [-5, 13], o: [2, 15], r: 8, w: [-4, 11] }), rest({}),
    rest({ a: [9.2, 21.8], e: -1, o: [11.6, 23.6], r: -8 }), rest({ a: [7.4, 21], e: -1, o: [12.4, 24.4], r: -8 }), rest({ a: [11.8, 24.4], e: -1, o: [9.4, 22.8], r: -8 }), rest({ a: [10.8, 25.2], e: -1, o: [8.2, 22], r: -8 }), rest({}), BOW[1], LOW, LOW];
  G.clip('risen10', [160, 170, 170, 260, 150, 260, 150, 260, 200, 160, 200, 1000], { loopFrom: 11, loop: true, quiet: true, fast: 0.05 }); G.POSE.rival.risen10 = UP;
  G.clip('clap10', [120, 120], { loop: true, quiet: true }); G.POSE.rival.clap10 = CLAP; G.POSE.player.clap10 = G.POSE.player.host10;
  G.clip('back10', [1000], { loop: true, quiet: true, fast: 0.07 }); G.POSE.rival.back10 = [rest({ a: [11, 17], s: -52, e: -1, w: undefined, sb: 0, y: -12, t: -8 })]; delete G.POSE.rival.back10[0].w; G.POSE.player.back10 = G.POSE.player.host10;
  G.POSE.player.truth10 = G.POSE.player.away10 = [{ h: [0, 11], n: [0, 20.4], b: 0.2, f: [3.4, 0], g: [-3.4, 0], a: [3, 9.4], s: -90, l: 9, sb: 1, r: 0, y: 196, t: 0 }];
  G.POSE.rival.away10 = G.POSE.rival.truth10;

  // ---------------------------------------------------------------- what he does by himself, and what is wrong with the one in the floor (a.wrong: 1 the other hand, 2 he looks at you, 3 you have found him out and he means it)
  // The changes are taken back once the body is solved (undo, from draw), or the next blend would start from them and add them again
  var KEEP = new Float32Array(36), HELD = null, HURT = { hit: 1, launch: 1, tumble: 1, stagger: 1, slam: 1, slamwall: 1, skid: 1 };
  function hold(P) { for (var i = 0; i < 36; i++) KEEP[i] = P[i]; HELD = P; }
  function undo() { if (HELD) for (var i = 0; i < 36; i++) HELD[i] = KEEP[i]; HELD = null; }
  function live(P, s, a) {
    var now = R.Engine && R.Engine.real ? R.Engine.real : s.time, q, c, i; hold(P);
    if (HURT[a.clip]) { s.praise = true; s.since = -1; }
    else if (a.clip === 'idle' || a.clip === 'rise' && a.t > (a.seg > 0 ? a.seg * 1000 : a.def.total)) {
      if (!(s.since >= 0) || now < s.since) s.since = now; q = now - s.since; if (s.praise && q > 1.5) s.praise = false;
      if (s.praise) { if (q > 0.12) { c = CLAPS[(q - 0.12) * 1000 / 115 & 1]; P[11] = c[0]; P[12] = c[1]; P[13] = -1; P[16] = c[2]; P[17] = c[3]; P[18] = -1; P[29] = 1; } }
      else { q = (q + 3.4) % 6.2; if (q < 0.42) P[20] = q < 0.1 || q > 0.32 ? -7 : -13; }          // a small nod, now and then
    } else s.since = -1;
    if (a.wrong === 1) { for (i = 0; i < 3; i++) { c = P[11 + i]; P[11 + i] = P[16 + i]; P[16 + i] = c; } } else if (a.wrong === 2) { P[35] = 1; P[24] = -P[23] - 29; if (P[20] < 0) P[20] = 0; }
    else if (a.wrong === 3 && (a.clip === 'idle' || a.clip.slice(0, 5) === 'tell_')) { q = now % 2.2; P[35] = 1; P[24] = -P[23] - 29; P[20] = q < 0.16 || q > 0.5 && q < 0.66 ? -16 : 0; P[16] = P[2] + 7; P[17] = P[3] - 6.6; P[18] = -1; P[19] = 1; P[29] = 0; }      // he means it: a hand on the heart, open eyes, two nods, to you
    SIGN.on = a.wrong === undefined && SIGN.key > 0 && M.abs(now - SIGN.at) < 0.3 && (a.clip === 'idle' || a.clip.slice(0, 5) === 'tell_');      // a.wrong: the one in the floor, who has none
  }
  var CLAPS = CLAP.map(function (p) { return [p.a[0] * 1.45, p.a[1] * 1.66, p.o[0] * 1.45, p.o[1] * 1.66]; });

  // ---------------------------------------------------------------- the five signs (o.karma.signs): small things about him that he cannot help. While he stands and while he threatens, never in a blow, and the same whether he lies
  // or not. Every sign is a few drawings by hand, eight a second or slower, on real time; the first drawing comes at once. The one you have found (o.karma.sign) has a rim of gold where the others have a dark one.
  var SIGN = { list: null, found: null, at: -9, from: -9, key: '', on: false }, SK = { w: BO[5], l: BO[4], g: ST[3], s: BO[3], k: NI[0], b: ST[4], d: ST[2] };
  R.Art.signs10 = function (list, found, now) {                                            // the place says each frame which of them show
    var i, k = 0; if (list) for (i = 0; i < list.length; i++) k += BIT[list[i]] || 0; if (k !== SIGN.key) { SIGN.key = k; SIGN.from = now; } SIGN.list = list; SIGN.found = found; SIGN.at = now;
  };
  var BIT = { breath: 1, eye: 2, drip: 4, feather: 8, dust: 16 };
  function shows(id) { return SIGN.on && (SIGN.key & BIT[id]) > 0; }
  function age() { return M.max(0, SIGN.at - SIGN.from); }
  // rows of letters with a rim one pixel wide round them, the upper left corner at x, y (units, y up)
  function mark(L, x, y, id) {
    var D = C.D, h = L.length, w = L[0].length, a = M.round(C.X0 + x * D), b = M.round(C.Y0 - y * D), n = M.round((w + 2) * D), m = M.round((h + 2) * D), i, j, u, v, c, rim = SIGN.found === id ? AU[3] : id === 'eye' ? 0 : id === 'drip' ? y > 12 ? 0 : ST[4] : ST[1], ring = L[0].length > 3 && id === 'drip', gold = SIGN.found === id; if (ring) rim = 0;
    for (j = 0; j < m; j++) { v = M.floor(j / D) - 1; for (i = 0; i < n; i++) { u = M.floor(i / D) - 1; c = cell(L, u, v, w, h); if (c) C.glow(a + i, b + j, gold && ring ? AU[3] : gold && c === 'g' ? ST[1] : SK[c], true); else if (rim && (cell(L, u - 1, v, w, h) || cell(L, u + 1, v, w, h) || cell(L, u, v - 1, w, h) || cell(L, u, v + 1, w, h))) C.glow(a + i, b + j, rim, true); } }
  }
  function cell(L, u, v, w, h) { if (u < 0 || v < 0 || u >= w || v >= h) return ''; var c = L[v].charAt(u); return c === '.' ? '' : c; }
  var PUFF = [['ww', 'ww'], ['.www', 'wwww', 'wwwl'], ['..www.', '.wwwww', 'wwwwwl', '.wwll.'], ['..ww..', 'wwwww.', '.wwwll', '..wl..'], ['....w.', '.ww...', '.wl.w.']];
  var DROP = [['kk'], ['kk', 'kk', 'kk'], ['.k.', '.k.', 'kkk', 'kkk']], RING = [['bbbb'], ['.bbbb.', 'b....b', '.bbbb.'], ['..bbbbbb..', 'b........b', '..bbbbbb..']];
  var PLUME = [['.www......', 'wwwwww....', '..wgggww..', '....wwwgg.', '.........g'], ['.wwwwww...', 'wwgggggggg', '..www.w...'], ['......www.', '....wwwwww', '..wwgggw..', '.ggwww....', 'g.........'], ['...wwwwww.', 'ggggggggww', '...w.www..']];
  var HEAP = [['..ww..', 'wwwwss'], ['...ww...', '.wwwwws.', 'wwwwwsss'], ['....ww....', '...wwww...', '.wwwwwwss.', 'wwwwwwssss']];
  function signs(K) {
    var t = age(), q, i, h = K.handF, x, y;
    if (shows('eye')) wide(K);
    if (shows('breath')) { q = t % 1.2; i = q < 0.1 ? 0 : q < 0.24 ? 1 : q < 0.5 ? 2 : q < 0.72 ? 3 : q < 0.88 ? 4 : -1; if (i >= 0) mark(PUFF[i], K.head[0] + 4.4 + q * 9, K.head[1] - 0.6 + q * 5, 'breath'); }
    if (shows('drip')) {
      q = t % 1.3; x = h[0] - 1; y = h[1] - 2;
      if (q < 0.36) mark(DROP[q < 0.12 ? 0 : q < 0.24 ? 1 : 2], x - 1, y, 'drip'); else { q -= 0.36; i = y - 150 * q * q; if (i > 3) mark(DROP[2], x - 1, i, 'drip'); else { q -= M.sqrt(M.max(0, y - 3) / 150); i = q < 0.08 ? 0 : q < 0.2 ? 1 : 2; if (q < 0.42) mark(RING[i], x - [2, 3, 5][i], 1, 'drip'); } }
    }
    if (shows('feather')) { q = t % 2.4; i = M.floor(q / 0.3) % 4; mark(PLUME[i], K.neck[0] - 27 + [0, 3, 5, 2][i], K.neck[1] + 12 - M.floor(q / 0.15) * 2.4, 'feather'); }
    if (shows('dust')) { i = K.clip === 'idle'; x = K.neck[0] + (i ? -12 : K.clip === 'tell_G' ? -17 : 12); y = K.sh[1] - (K.clip === 'tell_G' ? 10 : 3); for (i = 0; i < 4; i++) { q = (t * 1.6 + i * 0.25) % 1; mark(ONE, x + (i & 1), y - M.round(q * (y - 3)), 'dust'); } i = t < 0.6 ? 0 : t < 1.4 ? 1 : 2; mark(HEAP[i], x - 2 - i, 2 + i, 'dust'); }
  }
  var ONE = ['ww', 'ws'];

  // His thin sword has to be seen before windows that are as pale as it is: a white line, one of steel that ends before the point, and on that side alone one of ink. The rig would put ink all round it, so only the hilt is drawn with the body
  // and the steel is laid on last (after): over him if the arm is the near one, else only where nothing is
  var SW = 0;
  function sword(K, B, near) { var l = K.L; K.L = M.min(l, 4); C.blade(K, B); K.L = l; SW = near ? 1 : -1; }
  function steel(K, over) {
    var D = C.D, c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), sx = c < 0 ? -1 : 1, sy = s < 0 ? 1 : -1, st = K.bm > K.bn, a = st ? K.bm : K.bn, b = st ? K.bn : K.bm, n = M.round(K.L * D * M.max(M.abs(c), M.abs(s))) + 1, q = M.max(1, M.round(D * 0.7)), bx = M.floor(C.X0 + K.grip[0] * D), by = M.floor(C.Y0 - K.grip[1] * D), i, j, k, m;
    for (i = M.round(3 * D); i <= n; i++) { k = M.floor(i * b / a + 0.5); m = i > n * 0.8 ? 0 : q; for (j = 0; j < (i > n - 2 * D ? q : q + m + q); j++) C.glow(st ? bx + sx * k - sx * j : bx + sx * i, st ? by + sy * i : by + sy * k + j, j < q ? BO[5] : j < q + m ? ST[4] : NI[0], over); }
  }

  function sheath(K) {
    var D = C.D, n = M.round(25 * D), i, x, y, c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), hx = K.hip[0] - K.F[0] * 3, hy = K.hip[1] - K.F[1] * 3 + 0.6; for (i = 0; i < n; i++) { x = M.round(C.X0 + hx * D + c * i); y = M.round(C.Y0 - hy * D - s * i); if (y < C.Y0) C.glow(x, y, i > n - 1 - 3 * D ? AU[3] : VI[2]); if (D > 1.5 && y + 1 < C.Y0) C.glow(x, y + 1, i > n - 1 - 3 * D ? AU[3] : VI[2]); }
  }

  G.body('k10', {
    px: true, from: 'rival2', poses: 'rival', scale: [1.45, 1.66], face: 38, shoulder: 6.2, hipw: 2.2, drop: 3, arm: [11, 11.2], leg: [14.2, 14.2], ankle: 2, blade: 35.4, head: [7.8, 1.2],
    armw: [2.4, 1.9, 1.5], legw: [2.7, 2, 1.5], bladeu: 1, quillon: 3,
    mat: { arm: ivory, armF: ivoryF, glove: glove, gloveF: gloveF, leg: hose, legF: hoseF, boot: hose, bootF: hoseF },
    solid: [4.8, 4.6, 3.4],
    over: { bow: BOW, idle: [rest({}), rest({})], death: FALL },
    tweak: {                                                                                // a fencing master shows you a guard: the other hand behind the back, nothing hurried, nothing hidden
      tell_S: [{ o: [-5, 18], oe: 1, of: 0 }, { a: [-1, 36], s: 92, o: [-6, 18], oe: 1 }, { n: [-1.4, 27.4], h: [-1.2, 15.2], b: 0.6, a: [-10, 35.6], e: 1, s: 166, r: 0, o: [-6.4, 17], oe: 1, fg: 0, gl: 0 }, { n: [-0.8, 27.8], h: [-1, 15.6], b: 0.5, a: [-9.2, 36.2], e: 1, s: 166, r: 0, o: [-6, 17.4], oe: 1, fg: 0, gl: 0 }, { n: [-1, 27.6], h: [-1.1, 15.4], b: 0.5, a: [-9.4, 36], e: 1, s: 166, r: 0, o: [-6.2, 17.2], oe: 1, fg: 0, gl: 0 }],
      tell_G: [{ o: [-5, 18], oe: 1, of: 0 }, { o: [-6, 15], oe: 1, of: 0, r: 0 }, { h: [0, 11.6], n: [1, 23], o: [-6, 14], oe: 1, of: 0, r: 0, a: [10, 15] }, { h: [0, 12], n: [0.8, 23.4], o: [-6, 14.4], oe: 1, of: 0, r: 0, a: [10, 15.4] }, { h: [0, 11.8], n: [0.9, 23.2], o: [-6, 14.2], oe: 1, of: 0, r: 0, a: [10, 15.2] }]
    },
    live: live,
    cloth: [
      { id: 'coat', C: 15, N: 7, th: [26, 334], pin: 'hip', top: [3.5, 4.2], drop: -1.4, hem: [7.4, 9.6], len: function (th) { var b = 0.5 - 0.5 * M.cos(th * RAD); return 18 + 6 * b; }, mem: 0.045, air: 2.2, still: true, col: coatCol, sub: 2 },
      { id: 'queue', chain: true, N: 5, len: 9, w: 1.6, wid: tailW, ph: 1, air: 2.6, mem: 0.01, at: function (K, o) { o[0] = K.head[0] - K.F[0] * 4.8 - K.U[0] * 2.4; o[1] = K.head[1] - K.F[1] * 4.8 - K.U[1] * 2.4; o[2] = -1; }, still: true, col: tailCol, solid: false }
    ],
    // the sword at his hip: a thin dark sheath, one pixel, only where nothing is
    after: function (C, K) { if (K.planted && K.sb) sheath(K); else if (SW && K.L > 4) steel(K, SW > 0); if (SIGN.on) signs(K); SIGN.on = false; },
    draw: function (C, K) {
      undo(); SW = 0; var B = this, near = K.swN && !K.sb, own = K.planted && K.sb;                             // own: the sword hangs at his hip, both hands are free
      C.next(); C.sheet(K.queue, 0); C.next(); C.sheet(K.coat, -1);
      if (!near && !own) { C.arm(K, B, false, 1); forearm(K, false); sword(K, B); }
      if (!K.off) { C.arm(K, B, true, 1); forearm(K, true); }
      C.leg(K, B, true); C.leg(K, B, false);
      if (K.off) C.arm(K, B, true, 1);
      torso(K); C.next(); C.sheet(K.coat, 1);
      if (K.off && own) forearm(K, true);
      if (near || own) C.arm(K, B, false, 1);
      face(K);
      if (near) sword(K, B, true);
      if (K.off && !own) forearm(K, true);
      if (near || own) forearm(K, false);
    }
  });

  // ---------------------------------------------------------------- you, as the floor shows you: all that you do, but with your back to it. a.turn (0 .. 1): how far you have looked round
  R.Art.you10 = function () {                                                             // (called by the place: this file may be read before the body it borrows)
    var A = G.BODY.ash7, B = {}, k; if (!A || G.BODY.ash10) return; for (k in A) B[k] = A[k]; B.mann = undefined;
    B.live = function (P, s, a) { var u = a.turn || 0, c = a.clip === 'idle' || a.clip.slice(0, 5) === 'tell_'; if (A.live) A.live(P, s, a); hold(P); P[23] += 160 * (1 - u) - (c ? 24 * u : 0); P[24] = u ? (c ? -P[23] - 24 : P[24]) : P[24] * 0.3; };
    B.draw = function (C, K) { undo(); A.draw.call(this, C, K); };
    G.body('ash10', B);
  };
  // struck down? Oh, he is wounded to death: the back of a hand to the forehead, one leg after the other in the air, and he is laid on the floor as on a sofa, the ankles crossed.
  // Then the evening goes on. He sits up on a chair that is not there, rises from it, and there is something on his sleeve
  G.fall('k10', {
    launch: [
      { h: [-7, 15], n: [1, 21.6], b: -4, f: [8, 5], g: [4, 2], a: [13, 20], s: -14, o: [12, 14.6], of: 1, fg: 1, r: -50, q: [1.4, -1] },
      { h: [-6, 17.6], n: [-6, 28.6], b: 1.4, f: [4, 5], g: [-4, 4], a: [5, 25], s: 20, o: [-1, 34.4], oe: 1, of: 1, r: 14 },
      { h: [-4, 18.4], n: [-9, 28], b: 2.4, f: [10, 14], g: [0, 6], a: [-15, 28], e: 1, s: 150, o: [-4.4, 35], oe: 1, of: 1, r: 24 },
      { h: [-2, 16.4], n: [-10.4, 23], b: 2, f: [13, 21], g: [6, 9], a: [-20, 23], e: 1, s: 166, o: [-7, 30.6], oe: 1, of: 1, r: 40 },
      { h: [0, 11.6], n: [-10, 16], b: 1.4, f: [14, 21], g: [11, 13], a: [-20, 15], e: 1, s: 176, o: [-8, 23.4], oe: 1, of: 1, r: 54 }],
    tumble: [
      { h: [2, 4.6], n: [-8.6, 9], b: 0.6, f: [13, 19], g: [15, 13], a: [-18, 7], e: 1, s: 180, o: [-7.6, 16], oe: 1, of: 1, r: 56 },
      { h: [2, 3.2], n: [-9.4, 5], b: -0.4, f: [14, 15], g: [16, 14.6], a: [-19, 2], e: 1, s: 180, o: [-9.6, 11.4], oe: 1, of: 1, r: 70 },
      { h: [2, 3.2], n: [-9, 5.4], b: -0.6, f: [15, 12], g: [15.6, 0], a: [-18, 1.4], e: 1, s: 180, o: [-9.4, 11.6], oe: 1, of: 1, r: 66 },
      { h: [2, 3.2], n: [-9, 5.4], b: -0.6, f: [16, 1.4], g: [14.6, 0], a: [-18, 1.4], e: 1, s: 180, o: [-9.6, 11.4], oe: 1, of: 1, r: 68 }, 
      { h: [2, 3.2], n: [-9, 5.4], b: -0.6, f: [16, 1.4], g: [14.6, 0], a: [-18, 1.4], e: 1, s: 180, o: [-9.6, 11.4], oe: 1, of: 1, r: 64 }],
    rise: [
      { h: [2, 3.2], n: [-9, 5.4], b: -0.6, f: [16, 1.4], g: [14.6, 0], a: [-18, 1.4], e: 1, s: 180, o: [-9.6, 11.4], oe: 1, of: 1, r: 64 },
      rest({ h: [-3, 9.4], n: [-3.6, 21], b: 0.6, f: [6.4, 0], g: [7.8, 0], a: [-8, 11], e: 1, s: 200, w: [-6, 10.4], o: [5, 12], r: 0 }),
      rest({ h: [-1, 14], n: [2.6, 25], b: -0.6, f: [5, 0], g: [-3, 0], w: [-4.4, 14.6], o: [6, 16], r: -8 }),
      rest({ a: [11.6, 21], e: -1, o: [4.6, 25], r: -14 }), rest({ a: [11.6, 21], e: -1, o: [12, 24.4], r: -14 }), rest({})]
  }, { tumble: [60, 80, 70, 60, 70], rise: [90, 200, 110, 90, 130, 140] }, { tumble: [0.3, 0.5, 0.4, 0.4, 0], rise: [0.3, 0.6, 0.2, 0.2, 0.4, 0] });
})(globalThis.RIVAL = globalThis.RIVAL || {});
