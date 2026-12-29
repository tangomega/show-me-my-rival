// SHOW ME MY RIVAL 2.0 - THE DUEL, his body and the poses of a champion (v2/DUEL-SOOT.md, file B)
//   body 'champ'    a tall still column: one closed coat from the neck to the ankles, white gloves, the scarf hangs straight, the longest and straightest blade of the game
//   clips du_*      for him and for you. n frames, c the frame that counts. Durations and hand places: table at the clips
//   R.DuelRoom.arms the blades each of you holds. S.held = { p: kind|null, r: kind|null } is drawn by itself on the backs, hilt up, with its strip (p holds HIS: red; r holds YOURS: brown)
//      actor.carry = 'rS'  (whose + kind; '' empty hands; undefined his own blade)   what is in his sword hand now. Give the hand-over its blade with this
//      arms.loose(g, sx, sy, angle, whose, kind, t)   the same blade by itself on the stage's canvas: sx, sy its guard in screen units, angle to its point (0 right, 90 up)
//   R.DuelRoom.dress(S)  called when a fight begins
(function (R) {
  'use strict';
  if (!R.Rig7 || !R.DuelRoom) return;
  var DR = R.DuelRoom, G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, CL = P7.cloth, BO = P7.bone, NI = P7.night, ST = P7.steel, WO = P7.wood, V = G.POSE.rival, P = G.POSE.player;
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }

  // ================================================================ the blades. Three kinds, known by their shape: S long and narrow, G broad, F short and bent
  var SIZE = { S: [36, 2.3], G: [23, 5.4], F: [16, 3] }, ARMS = DR.arms = { S: null, SIZE: SIZE, loose: loose }, was = { p: 'S', r: 'S' }, hand = null, live = -1, STR = 0;
  function held(side) { var S = ARMS.S, k = S && S.held && S.fort && S.fort.id === 'duel' ? S.held[side] : null; if (k) was[side] = k; return k; }
  DR.dress = function (S) { ARMS.S = S; if (!S.held) S.held = { p: null, r: null }; if (S.P) S.P.carry = undefined; if (S.V) S.V.carry = undefined; };
  // a blade drawn into a body: x, y the guard, a the way to its point
  function steel(x, y, a, kind, whose, K, max) {
    var c = M.cos(a * RAD), s = M.sin(a * RAD), z = SIZE[kind] || SIZE.S, L = M.min(z[0], max || 99), w = z[1], i, q, n;
    if (s < 0) L = M.min(L, M.max(4, (y - 1) / -s)); C.next();
    if (kind === 'G') C.poly([1, -w / 2, L - 3, -w / 2, L, 0, L - 3, w / 2, 1, w / 2], broad, x, y, a);
    else if (kind === 'F') C.poly(c < 0 ? HOOKL : HOOKR, ST[5], x, y, a);
    else C.poly([1, -w / 2, L - 3, -w / 2, L, 0, L - 3, w / 2, 1, w / 2], ST[5], x, y, a);
    q = kind === 'G' ? 3.4 : 2.4; C.next(); C.line(x - c * 5.4, y - s * 5.4, x, y, NI[1], 2); C.line(x + s * q, y - c * q, x - s * q, y + c * q, ST[5], C.D > 1.4 ? 2 : 1); C.px(x - c * 5.8, y - s * 5.8, ST[5]);
    strip(x - c * 1.4 + STR, y - s * 1.4, whose, K, max < 90 ? 12 : 9, max < 90 ? 3 : 2); STR = 0;
  }
  var HOOKR = [1, -1.4, 6, -2, 10.6, 0, 14, 4, 15, 9.6, 11.6, 5.6, 8, 2.8, 1, 1.6], HOOKL = HOOKR.map(function (v, i) { return i & 1 ? -v : v; });
  function broad(x, y) { return M.abs(y) < 0.7 && x > 3 && x < 17 ? ST[0] : ST[5]; }
  function strip(x, y, whose, K, len, wide) {                              // a rag of the scarf (his) or of the hood (yours), knotted under the guard
    var i, n = 4, v = M.max(-1, M.min(1, K.vx * 0.012)), x0 = x, y0 = y, x1, y1, r = whose === 'r' ? CL : WO, l = len / n; C.next();
    for (i = 0; i < n; i++) { x1 = x0 - v * l * 0.9 + M.sin(K.t * 2.2 - i) * 0.35; y1 = M.max(0.6, y0 - l * (1 - 0.6 * M.abs(v))); C.line(x0, y0, x1, y1, r[i & 1 ? 4 : i ? 5 : 4], wide || 2); x0 = x1; y0 = y1; }
  }
  // on the back: hilt over the shoulder, the point down and out behind
  function onBack(K, kind, whose, small) {
    var b = M.max(-1, M.min(1, K.sin / 0.62)) * (K.cos < -0.3 ? 0.15 : 1), U = K.U, F = K.F, o = small ? 6.6 : 7.4, up = small ? 1.4 : 3.4, x, y;
    if (kind === 'F') { x = K.hip[0] - F[0] * (small ? 5 : 4.6) * b + U[0] * (small ? 6 : 10); y = K.hip[1] - F[1] * (small ? 5 : 4.6) * b + U[1] * (small ? 6 : 10); steel(x, y, M.atan2(-F[1] * b - U[1] * 0.45, -F[0] * b - U[0] * 0.45) / RAD, kind, whose, K, 34); return; }
    x = K.neck[0] - F[0] * o * b + U[0] * up; y = K.neck[1] - F[1] * o * b + U[1] * up;
    STR = -4 * b; steel(x, y, M.atan2(-U[1] - F[1] * 0.22 * b, -U[0] - F[0] * 0.22 * b) / RAD, kind, whose, K, small ? 25 : 36);
  }
  // your brown stays brown on his black body: the ink of the room makes night of all his wood
  if (R.Grit && R.Grit.INKS) (function (ash) { R.Grit.INKS.ash = function (c, l, f, s, e, w, him) { if (c === MARK) { c = R.Grit.stain.hue && R.Grit.stain.ramp(); return DR.edgeInk = noon() ? c ? c[1] : NI[1] : c ? c[5] : BO[4]; } if (him && live === frame()) { if (w === 'wood' && l > 0.7) return s > 60 ? P7.wood[4] : P7.wood[3]; if (w === 'bone' && l > 0.7) return BO[5]; } return ash(c, l, f, s, e, w, him); }; })(R.Grit.INKS.ash);
  function frame() { return R.Engine ? R.Engine.frame : 0; }
  function loose(g, sx, sy, a, whose, kind, t) {
    var c = M.cos(a * RAD), s = M.sin(a * RAD), z = SIZE[kind] || SIZE.S, H = R.Pal.hex, i, k, w = M.round(z[1]), r = whose === 'r' ? CL : WO, x, y, st = M.abs(s) > M.abs(c);
    for (i = -6; i <= z[0]; i++) { k = i < 0 ? 2 : i === 0 ? w + 3 : i > z[0] - 3 ? M.max(1, w - 2) : w; x = M.round(sx + c * i); y = M.round(sy - s * i); if (kind === 'F' && i > 7) { x += M.round(-s * (i - 7) * 0.3); y -= M.round(c * (i - 7) * 0.3); } g.fillStyle = H[i < 0 ? NI[0] : BO[5]]; if (st) g.fillRect(x - (k >> 1), y, k, 1); else g.fillRect(x, y - (k >> 1), 1, k); }
    for (i = 0; i < 9; i++) { g.fillStyle = H[r[i % 5 < 3 ? 4 : 3]]; g.fillRect(M.round(sx - c * 2 + M.sin((t || 0) * 2.2 - i * 0.4) * i * 0.16) - 1, M.round(sy + s * 2) + i, 2, 1); }
  }

  // ================================================================ the last hour: both stay black and brown in the shadow of the great sword, and round the whole outline goes a torn edge of bone.
  // It is part of the body's own picture, so it goes with every step, leap and nearness of the eye. Steel and mask need none
  var MARK = P7.violet[P7.violet.length - 1], EDGE = false, SRC = null, STEEL = null, SPR = new Uint8Array(1), NOW = new Uint8Array(1);
  function edged(a) { var S = ARMS.S; return !!(S && (S.P === a || S.V === a) && S.fort && S.fort.id === 'duel' && S.o && (S.o.hour === 3 || S.o.hour === 0 || S.o.hour === 2) && S.o.neg !== false); }
  // at noon it is the other way round: the steel is as white as the sky, so a dark edge goes round the blades, and round nothing else
  function noon() { var S = ARMS.S; return !!(S && S.o && S.o.hour === 2); }
  function dark(C, x0, y0, w, hh) {
    var x, y, i, j, o, z = M.max(2, M.round(1.7 * C.D)), n = w * hh; SPR.fill(0, 0, n); if (!STEEL) { STEEL = new Uint8Array(256); ST.forEach(function (c, i) { if (i > 2) STEEL[c] = 1; }); }
    for (y = 0, o = 0; y < hh; y++) for (x = 0; x < w; x++, o++) if (STEEL[C.at(x + x0, y + y0)]) for (j = -z; j <= z; j++) if (y + j >= 0 && y + j < hh) for (i = -z; i <= z; i++) if (x + i >= 0 && x + i < w && i * i + j * j <= z * z + 1) SPR[o + j * w + i] = 1;
    C.next(); for (y = 0, o = 0; y < hh; y++) for (x = 0; x < w; x++, o++) if (SPR[o] && !C.at(x + x0, y + y0)) C.set(x + x0, y + y0, MARK);
  }
  function rim(C, K) {
    if (!EDGE) return; EDGE = false; var D = C.D, z = M.ceil(3.4 * D), b = R.Grit.beat() % 4, P = [K.hip, K.neck, K.head, K.hand, K.handF, K.ft, K.ftF], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, i, j, k, x, y, w, l, r, q, o, h = R.Grit.h, up = D > 1.5 ? 3 : 2;
    if (!SRC) { SRC = new Uint8Array(256).fill(1); SRC[0] = 0; BO.forEach(function (c) { SRC[c] = 0; }); ST.forEach(function (c, i) { if (i > 2) SRC[c] = 0; }); }
    P.forEach(function (p) { x0 = M.min(x0, p[0]); x1 = M.max(x1, p[0]); y0 = M.min(y0, p[1]); y1 = M.max(y1, p[1]); });
    x0 = M.max(2, M.floor(C.X0 + (x0 - 24) * D)); x1 = M.min(C.W - 3, M.ceil(C.X0 + (x1 + 20) * D)); q = M.max(2, M.floor(C.Y0 - (y1 + 14) * D)); y1 = M.min(C.H - 3, M.ceil(C.Y0 - (y0 - 4) * D)); y0 = q; w = x1 - x0 + 1; k = w * (y1 - y0 + 1); if (!(k > 0)) return;
    if (SPR.length < k) { SPR = new Uint8Array(k); NOW = new Uint8Array(k); } else SPR.fill(0, 0, k);
    if (noon()) { dark(C, x0, y0, w, y1 - y0 + 1); return; }
    for (y = y0, o = 0; y <= y1; y++) for (x = x0; x <= x1; x++, o++) NOW[o] = SRC[C.at(x, y)];
    for (y = 0, o = 0; y <= y1 - y0; y++) {                                       // sideways two or three pixels, here and there a dry bristle that runs out, here and there torn off
      i = h(y >> 1, b, 101); j = h((y + 5) / 3, b, 102); l = M.min(z, M.round((j < 0.3 ? 0 : j > 0.93 ? 3 : j > 0.6 ? 1.8 : 1) * D)); r = M.min(z, M.round((i < 0.08 ? 0.5 : i > 0.84 ? 3.4 : i > 0.4 ? 2.5 : 1.7) * D));      // he looks at the light: before him it is broad, down his back it is thin and broken
      for (x = 0; x < w; x++, o++) if (NOW[o]) { SPR[o] = 1; if (!x || !NOW[o - 1]) for (i = 1; i <= l && x - i >= 0; i++) SPR[o - i] = 1; if (x === w - 1 || !NOW[o + 1]) for (i = 1; i <= r && x + i < w; i++) SPR[o + i] = 1; }
    }
    C.next(); for (y = 0; y <= y1 - y0; y++) for (x = 0; x < w; x++) { if (C.at(x + x0, y + y0)) continue; q = h(x >> 1, b, 103); q = q > 0.55 ? up : up - 1; for (j = q > 1 ? -1 : 0, k = 0; j <= q && !k; j++) if (y + j >= 0 && y + j <= y1 - y0) k = SPR[(y + j) * w + x]; if (k) C.set(x + x0, y + y0, MARK); }
  }

  // ================================================================ his body
  var FOLD = C.folds([0, 0, 0.06, 1, 0.12, 0, 0.21, 1, 0.26, 0, 0.36, 1, 0.41, 0, 0.55, 1, 0.61, 0, 0.72, 1, 0.78, 0, 0.90, 1, 0.95, 0]);
  function coatCol(U, Q, T, inner) { return inner ? NI[0] : Q > 0.965 ? NI[1] : FOLD(U) && Q > 0.12 ? NI[3] : NI[1]; }
  function endCol(U, Q, T, inner) { return Q > 0.93 && (U < 0.3 || U > 0.7) ? 0 : U > 0.66 ? CL[2] : CL[4]; }
  var black = mat([NI[0], NI[1], NI[3]], 0, 3), blackF = mat([NI[0], NI[0], NI[1]], 0, 3), glove = mat([BO[3], BO[4], BO[5]], 0, 3), gloveF = mat([BO[2], BO[3], BO[4]], 0, 3), SCARF = mat([CL[2], CL[3], CL[4]], 0, 3);
  // the head: the Rival of the Nave (body7_r1.js), the same porcelain, the same two cuts that fall to the outside, the same tilt, but a finger longer.
  // Over it a hood that runs to a soft point behind the crown and hangs in rags down the back of the neck: no straight line in it
  var HOOD = [-5, -8.4, -6.5, -7.4, -5.6, -5, -7.3, -3.4, -5.9, -1.2, -6.2, 2, -5.2, 5, -4.4, 7.4, -2.6, 8.4, -1, 7.7, 1.4, 7, 3.4, 5.4, 4.7, 2.8, 4.8, -1, 3.8, -5, 1, -7.4, -2.4, -7], FW = 20, FB = new Uint8Array(FW * 30);
  function dots(w, h, x, y, n, t, c) { var i, j; for (j = y; j < y + t; j++) for (i = x; i < x + n; i++) if (i >= 0 && j >= 0 && i < w && j < h && FB[j * w + i]) FB[j * w + i] = c; }
  function head(K, yaw) {
    var D = C.D, a = C.step(K.r, 12), q = a * RAD, w, h, x, y, u, v, e, c, l, r, k, side, m = yaw < 0 ? -1 : 1, t = M.max(1, M.round(0.62 * D)), n, s = M.sin(yaw * RAD); yaw = M.abs(yaw);
    C.next(); C.poly(HOOD, NI[1], K.head[0] - 0.7 * s, K.head[1], a); if (yaw > 104) return;
    side = yaw > 58; w = M.min(FW, M.round((side ? 7 : 8) * D)); h = M.min(30, M.round(12 * D)); c = side ? w - t : M.round(w * (0.5 + 0.26 * M.abs(s))); e = M.round(h * 0.4); n = M.round(2.6 * D); FB.fill(0);
    for (y = 0; y < h; y++) {
      v = (y + 0.5) / h * 2 - 1; k = w / 2 * (v < -0.1 ? M.sqrt(M.max(0, 1 - M.pow(-(v + 0.1) / 0.98, 2.6))) : 1 - 0.62 * M.pow((v + 0.1) / 1.1, 2.6)); l = M.round(w / 2 - k); r = side ? w - M.round(l * 0.4) : w - l;
      for (x = l; x < r; x++) FB[y * w + x] = x < l + t || y >= h - t ? BO[3] : BO[5];
    }
    u = side ? n : M.max(2 * t, M.min(n, w - c - 2 * t)); dots(w, h, c - n - t, e, n, t, NI[0]); dots(w, h, c - n - t, e + t, t, t, NI[0]); if (!side) { dots(w, h, c + t, e, u, t, NI[0]); if (D > 1.4) dots(w, h, c + u, e + t, t, t, NI[0]); }
    if (D > 1.4) { dots(w, h, c - (side ? 0 : t), e + t, t, M.round(1.8 * D), BO[2]); dots(w, h, c - M.round(1.6 * D), M.round(h * 0.76), M.round((side ? 1.8 : 2.4) * D), t, BO[1]); }
    if (DR.mask) DR.mask(dots, w, h, t);      // what the fight has done to it
    if (m < 0) for (y = 0; y < h; y++) for (x = 0; x < w >> 1; x++) { u = FB[y * w + x]; FB[y * w + x] = FB[y * w + w - 1 - x]; FB[y * w + w - 1 - x] = u; }
    u = side ? 1.2 * m : 0.5 * s; v = -0.6; C.next(); C.stamp(FB, w, h, K.head[0] + u * M.cos(q) - v * M.sin(q), K.head[1] + u * M.sin(q) + v * M.cos(q), a);
  }
  function sleeve(K, B, far, what) {                                 // a wide straight sleeve, and out of it a white hand
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, m = far ? blackF : black, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1, a = M.atan2(dy, dx) / RAD; dx /= L; dy /= L;
    if (what !== 2) { C.next(); C.cap(s[0], s[1], 3.1, e[0], e[1], 2.6, m); } if (what === 1) return;
    C.next(); C.cap(e[0], e[1], 2.5, h[0] - dx * 3, h[1] - dy * 3, 2.9, m); C.next();
    if (far && K.fg > 0.5) C.hand(h[0], h[1], a, gloveF, true, 0); else C.cap(h[0] - dx * 0.8, h[1] - dy * 0.8, 1.5, h[0] + dx * 0.4, h[1] + dy * 0.4, 1.7, far ? gloveF : glove);
  }
  function hilt(C, K) {                                              // a grip for two hands, a guard no wider than a hand
    var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1];
    C.line(x - c * 6.4, y - s * 6.4, x + c, y + s, NI[1], 2); C.next(); C.line(x + c * 1.8 + s * 2.6, y + s * 1.8 - c * 2.6, x + c * 1.8 - s * 2.6, y + s * 1.8 + c * 2.6, ST[5], C.D > 1.4 ? 2 : 1); C.cap(x - c * 7, y - s * 7, 1, x - c * 7, y - s * 7, 1, glove);
    strip(x + c * 1.2, y + s * 1.2, 'r', K, 7);
  }
  function sword(K, B) { if (hand === '') return; if (hand) { steel(K.grip[0] + M.cos(K.s * RAD) * 1.6, K.grip[1] + M.sin(K.s * RAD) * 1.6, K.s, hand.charAt(1), hand.charAt(0), K, K.L < 3 ? 1 : 99); return; } if (K.L > 2) C.blade(K, B); }
  function second(K, side) { var u = K.u[3], h; if (u < 9.9) return; h = K.handF; steel(h[0] + M.cos((u - 10) * 100 * RAD) * 1.6, h[1] + M.sin((u - 10) * 100 * RAD) * 1.6, (u - 10) * 100, was[side], side === 'r' ? 'p' : 'r', K, 99); }      // the blade off his back, in the other hand
  function legs(K, B) { C.leg(K, B, true); C.leg(K, B, false); }

  // the steps of poses7.js, but what goes on above them is a statue being carried. k: the length of a step (1 = 50 units a second)
  function strides(k) { return V.walk.map(function (p) { return mix(p, { h: [0, p.h[1] + 0.9], n: [0.8, 28.2], b: 0, f: [p.f[0] * k, p.f[1] * 0.6], g: [p.g[0] * k, p.g[1] * 0.6], a: [-5, 14.6], s: 200, o: [3.4, 15.4], y: 0, t: 0, r: 0 }); }); }
  G.body('champ', {
    px: true, from: 'rival', poses: 'rival', scale: [1.42, 1.64], face: 38, shoulder: 5.8, hipw: 2.1, drop: 3.6, arm: [11.4, 11.2], leg: [13.8, 13.8], ankle: 2, blade: 46, head: [8.4, 0.8],
    armw: [2.8, 2.3, 1.9], legw: [2.8, 2.1, 1.8], bladeu: 1.6, cuff: false, guard: hilt, manner: { level: 1, breath: 0.4 },
    mat: { arm: black, armF: blackF, glove: glove, gloveF: gloveF, leg: blackF, legF: blackF, boot: black, bootF: blackF },
    solid: [4.6, 4.2, 3],
    over: {
      idle: [
        { h: [0, 17], n: [0, 28.4], f: [2.4, 0], g: [-2, 0], a: [8.8, 26.6], s: -90, w: [9, 22.4], l: 15.8, o: [9.2, 27.4], of: 1, r: 0 },
        { h: [0, 17], n: [0, 28.5], f: [2.4, 0], g: [-2, 0], a: [8.8, 26.6], s: -90, w: [9, 22.4], l: 15.8, o: [9.2, 27.4], of: 1, r: 0 }],
      walk: strides(1), sprint: V.sprint.map(function (p) { return mix(p, { h: [p.h[0], p.h[1] + 3], n: [p.n[0] - 3.4, p.n[1] + 5.4], b: 0, a: [-8, 15.4], s: 188, o: [5, 15], fg: 0, r: 0 }); }),
      stand: V.stand.map(function (p) { return mix(p, { h: [0, 17], n: [0, 28.4], b: 0, f: [2.4, 0], g: [-2, 0], a: [-3, 14.4], s: 206, o: [3, 15], r: 0 }); }),
      // he does not run, he leans: the column tips forward and the ground goes by
      dash: [{ h: [-1, 15.4], n: [2.6, 26.4], f: [5, 0], g: [-8, 0], a: [-6, 15], s: 200, o: [3, 15.4], r: 0 }, { h: [0, 14.6], n: [6, 25], f: [11, 1.4], g: [-13, 0.6], a: [-6.6, 15], s: 187, o: [3, 14], r: 0 }, { h: [0, 14.4], n: [6.6, 24.6], f: [10, 0.6], g: [-14, 2.4], a: [-6.8, 14.8], s: 184, o: [3.2, 13.8], r: 0 }, { h: [0, 14.8], n: [6, 25.2], f: [8, 0], g: [-11, 3], a: [-6.6, 15], s: 187, o: [3, 14], r: 0 }],
      // the mast goes up, stands, and comes down in one line
      tell_S: [{ h: [0, 16.8], n: [0, 28], f: [3, 0], g: [-3, 0], a: [9, 24], s: 60, o: [9, 22], of: 1, r: 0 }, { h: [-0.6, 16.4], n: [-0.6, 27.8], b: 0.2, f: [5, 0], g: [-5, 0], a: [8, 29], s: 84, o: [8.4, 26.4], of: 1, r: 0 }, { h: [-1, 16.2], n: [-1.2, 27.6], b: 0.3, f: [6, 0], g: [-6, 0], a: [6.4, 32.4], s: 90, o: [6.6, 29.6], of: 0, r: 0, gl: 0.3 }, { h: [-1, 16.3], n: [-1.2, 27.8], b: 0.3, f: [6, 0], g: [-6, 0], a: [6.4, 32.8], s: 90, o: [6.6, 30], of: 0, r: 0, gl: 1 }, { h: [-1, 16.2], n: [-1.2, 27.7], b: 0.3, f: [6, 0], g: [-6, 0], a: [6.4, 32.6], s: 90, o: [6.6, 29.8], of: 0, r: 0, gl: 0.35 }],
      tell_G: [{ h: [0, 16.4], n: [0.4, 27.6], f: [4, 0], g: [-4, 0], a: [10, 20], s: 60, o: [10, 22], of: 1 }, { h: [0, 15], n: [0.6, 26], b: -0.2, f: [7, 0], g: [-7, 0], a: [10, 15.4], s: 84, o: [10.4, 25], of: 1, r: 0 }, { h: [0, 14.2], n: [0.6, 25.2], b: -0.3, f: [8, 0], g: [-8, 0], a: [10.4, 14], s: 90, o: [10.6, 24.4], of: 1, r: 0, gl: 0.3 }, { h: [0, 14.5], n: [0.6, 25.6], b: -0.3, f: [8, 0], g: [-8, 0], a: [10.4, 14.4], s: 90, o: [10.6, 25], of: 1, r: 0, gl: 1 }, { h: [0, 14.4], n: [0.6, 25.4], b: -0.3, f: [8, 0], g: [-8, 0], a: [10.4, 14.2], s: 90, o: [10.6, 24.8], of: 1, r: 0, gl: 0.35 }],
      strike: [{ h: [-1.4, 15.8], n: [-2, 27.4], b: 0.6, f: [6, 0], g: [-7, 0], a: [5, 33.6], s: 98, o: [5.2, 30.8], of: 0, r: 2 }, { h: [0, 15], n: [-0.4, 26.6], b: 1, f: [9, 1.4], g: [-8, 0], a: [3.6, 35], s: 112, o: [3.8, 32.2], of: 0, r: 2 }].concat(V.strike.slice(2).map(function (p, i) { return i ? mix(p, { o: [p.a[0] - 1.6, p.a[1] + 1.6], of: 1, fg: 0, oe: -1, r: -4 }) : mix(p, { a: [8.4, 33], s: 62, o: [7.4, 30.6], of: 0, r: 0 }); })),
      kneel: [
        { h: [-3, 8.6], n: [0.6, 20], b: -0.4, f: [6, 0], g: [-10, 0], a: [9.4, 20.4], s: -90, w: [9.8, 16.4], l: 11.6, o: [9.8, 21.2], of: 1, r: -10 },
        { h: [-3, 8.6], n: [0.4, 20.3], b: -0.3, f: [6, 0], g: [-10, 0], a: [9.4, 20.6], s: -90, w: [9.8, 16.6], l: 11.7, o: [9.8, 21.4], of: 1, r: -4 }]
    },
    // steel never slants away from the floor when it is set down: it goes in
    live: function (Q, s, a) {
      EDGE = edged(a); hand = a.carry; var i = C.near(0, Q[14]); var g = Q[27] > 0.5 ? Q[26] : Q[12]; if (i < -58 && i > -122 && a.y > -2 && g > 0) { i = g / (-M.sin(i * RAD) * this.blade); if (i < Q[15]) Q[15] = i; }
    },
    cloth: [
      { id: 'coat', C: 15, N: 10, th: [5, 355], pin: 'neck', top: [2.4, 3.2], drop: 0.6, yoke: [4.4, 6.2, 3, 0.9], hem: [7.2, 7.8], len: function (th) { return 41 - 1.5 * M.cos(th * RAD); }, mem: 0.13, air: 1.8, weight: 700, follow: 0.1, damp: 7, flutter: 0.6, col: coatCol, sub: 2 },
      { id: 'end', chain: true, N: 9, len: 36, w: 3, dir: [-0.05], ph: 0, air: 1.7, weight: 560, damp: 3.4, flutter: 0.5, mem: 0.02, at: function (K, o) { var b = K.sin / 0.62; o[0] = K.neck[0] - K.F[0] * 6.4 * b; o[1] = K.neck[1] - 1 - K.F[1] * 6.4 * b; o[2] = -1; }, col: endCol, solid: false },
      { id: 'fore', chain: true, N: 9, len: 33, w: 3.4, dir: [0], ph: 2, air: 1.7, weight: 560, damp: 3.4, flutter: 0.5, mem: 0.02, at: function (K, o) { o[0] = K.neck[0] + K.F[0] * 0.4; o[1] = K.neck[1] - 1 + K.F[1] * 0.4; o[2] = 5; }, col: endCol, solid: false }
    ],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, k = held('r'), two = K.u[3] > 9.9; live = frame(); if (hand !== undefined) K.gl = 0; if (two) k = null;
      if (K.cos >= 0) { C.next(); C.sheet(K.end, 0); }
      C.next(); C.sheet(K.coat, -1, -4);
      if (!near) { sleeve(K, B, false, 0); sword(K, B); }
      if (!K.off) { sleeve(K, B, true, 0); if (two) second(K, 'r'); }
      legs(K, B);
      C.next(); C.cap(K.neck[0] - K.U[0] * 4, K.neck[1] - K.U[1] * 4, 4.6, K.mid[0], K.mid[1], 4.4, black); C.cap(K.mid[0], K.mid[1], 4.4, K.hip[0], K.hip[1], 4.2, black);
      C.next(); C.sheet(K.coat, 1);
      if (K.cos >= 0 && K.U[1] > 0.3) { C.next(); C.sheet(K.fore, 0); }
      if (k) onBack(K, k, 'p', false);
      if (near) sleeve(K, B, false, 1);
      if (K.off) sleeve(K, B, true, 1);
      C.next(); C.cap(K.neck[0] - K.F[0] * 2.8 + K.U[0], K.neck[1] - K.F[1] * 2.8 + K.U[1], 2.6, K.neck[0] + K.F[0] * 2.4 + K.U[0] * 0.6, K.neck[1] + K.F[1] * 2.4 + K.U[1] * 0.6, 2.8, SCARF);
      if (K.cos < 0) { C.next(); C.sheet(K.end, 0); }
      if (near && K.hand[1] > K.neck[1] + 2 && K.hand[0] < K.head[0] + 26) { sword(K, B); sleeve(K, B, false, 2); near = false; }
      head(K, C.near(0, 29 + K.look));
      if (near && K.clip === 'du_offer') { sleeve(K, B, true, 2); sleeve(K, B, false, 2); sword(K, B); C.next(); C.cap(K.hand[0], K.hand[1] - 1, 1.5, K.hand[0], K.hand[1] - 1, 1.6, glove); C.cap(K.handF[0], K.handF[1] - 0.6, 1.4, K.handF[0] + 1.5, K.handF[1] - 0.6, 1.4, glove); return; }
      if (near) sword(K, B);
      if (K.off) { sleeve(K, B, true, 2); if (two) second(K, 'r'); }
      if (near) sleeve(K, B, false, 2);
    }
  });
  G.BODY.champ.after = rim; G.TWEAK.champ = {};

  // ================================================================ you: your body as it is, with what you hold of his on your back
  (function (B) {
    if (!B || B.duel) return; B.duel = true; var draw = B.draw, lv = B.live, cry, mine = false;
    B.live = function (Q, s, a) { mine = !!(ARMS.S && ARMS.S.P === a && ARMS.S.fort && ARMS.S.fort.id === 'duel'); cry = mine ? a.carry : undefined; EDGE = edged(a); if (lv) lv.call(B, Q, s, a); };
    B.after = rim; B.draw = function (C, K) {
      var k, L = K.L, two = K.u[3] > 9.9; if (!mine && !two) { draw.call(B, C, K); return; }
      if (cry !== undefined) K.L = K.gl = 0; k = two ? null : held('p');
      draw.call(B, C, K); K.L = L;
      if (k) onBack(K, k, 'r', true);
      if (cry) { steel(K.grip[0] + M.cos(K.s * RAD) * 1.6, K.grip[1] + M.sin(K.s * RAD) * 1.6, K.s, cry.charAt(1), cry.charAt(0), K, 99); C.next(); C.cap(K.hand[0], K.hand[1], 1.5, K.hand[0], K.hand[1], 1.5, PALM); }
      if (two) second(K, 'p'); mine = false;
    };
  })(G.BODY.ash7);
  var PALM = mat([WO[2], WO[4], WO[4]], 0, 3);

  // ================================================================ the clips. Units and letters as in poses7.js
  // name       ms      n  c  where, from between the feet (x ahead, y up): him | you
  // du_salute  1800    4  -  upright 300..1100 ms, then down and out; holds the last frame
  // du_rest    loop    2  -  at ease: his blade low behind him, yours in the ground
  // du_offer   780+    4  1  hilt's end 27,33 | 20,19. The taker's hand is there at D 44 (he gives) and 43 (you give)
  // du_take    1260    4  1  free hand 23,32 | 17,18, from frame 2 the blade is in it (kind: S.held of his side, or the last one)
  // du_plant   1660    5  2  point in the ground at 14 | 12, hands stay on it
  // du_draw    1280    4  2  the held blade comes off the back into the free hand, 13,54 | 9,34, and is levelled
  // du_open    420+    3  -  arms open        du_hand 420+ 3 1  open hand 24,21 | 19,13
  // du_low     1565    5  2  point 77,26 | 49,15: D 66 and 42. go 60 or more in the 45 ms before it
  // du_high    520+    4  -  point 10,107 | 8,62        du_turn 580+ 4 -  his back, yours
  // du_down    400+    4  1  blade in the ground at 17 | 12        du_seat 880+ 4 -  blade upright at 17 | 13
  // du_walk    loop    6  -  26 units a second
  function clip(n, dur, o, his, yours) { o.quiet = o.quiet !== false; V[n] = his; P[n] = yours; G.clip(n, dur, o); }
  var HU = { h: [0, 17], n: [0, 28.4], f: [2.4, 0], g: [-2, 0], r: 0 }, YU = { h: [-0.2, 11], n: [0.8, 19.8], b: -0.1, f: [3.6, 0], g: [-3.4, 0], r: -2 };
  function his(o) { return mix(HU, o); } function you(o) { return mix(YU, o); }
  // the blade upright before the face, held; then down and out to the side
  clip('du_salute', [300, 800, 180, 520], { fast: 0.18, snap: [0, 0.75, 0.1, 0] }, [
    his({ a: [7, 18], s: 70, o: [2.6, 15] }), his({ a: [5.8, 24.6], s: 90, o: [3, 15] }), his({ n: [0.4, 28.2], a: [13.4, 18], s: 14, o: [2.6, 15], r: -6 }), his({ n: [0.8, 27.8], b: -0.2, a: [11.4, 14.4], s: -34, o: [2.6, 15], r: -12 })], [
    you({ a: [6, 13], s: 66, o: [2, 10] }), you({ a: [5.8, 16.6], s: 90, o: [2, 10], r: 2 }), you({ a: [10.4, 13], s: 16, o: [2, 10], r: -6 }), you({ n: [1.8, 19], b: -0.5, a: [9.4, 10], s: -32, o: [2, 10], r: -14 })]);
  // at ease, blade down behind, waiting for the other
  clip('du_rest', [1100, 1100], { loop: true, fast: 0.22 }, [his({ a: [-4, 14.6], s: 214, o: [3, 15.4] }), his({ a: [-4, 14.5], s: 214, o: [3, 15.3] })], [
    you({ a: [7.6, 13.4], s: -90, w: [7.8, 11.4], l: 11, o: [7.8, 14.2], of: 1, r: -4 }), you({ n: [0.9, 19.4], a: [7.6, 13.2], s: -90, w: [7.8, 11.2], l: 10.9, o: [7.8, 14], of: 1, r: -6 })]);
  // the blade lies on both palms, its hilt towards the other
  clip('du_offer', [360, 420, 1000, 1000], { loop: true, loopFrom: 2, contact: 1, fast: 0.2 }, [
    his({ a: [8, 20], s: 160, o: [6, 21], of: 1 }), his({ n: [2.2, 27.6], b: -0.3, a: [15, 20.6], s: 180, o: [8, 19.4], of: 1, fg: 1, r: -12 }), his({ n: [2.6, 27.2], b: -0.4, a: [15, 20], s: 180, o: [8, 18.8], of: 1, fg: 1, r: -14 }), his({ n: [2.6, 27.1], b: -0.4, a: [15, 19.9], s: 180, o: [8, 18.7], of: 1, fg: 1, r: -14 })], [
    you({ a: [7, 13], s: 160, o: [5, 13], of: 1 }), you({ n: [2.6, 18.8], b: -0.4, a: [11.6, 12.8], s: 180, o: [6, 11.8], of: 1, fg: 1, r: -12 }), you({ n: [2.8, 18.4], b: -0.5, a: [11.6, 12.4], s: 180, o: [6, 11.4], of: 1, fg: 1, r: -14 }), you({ n: [2.8, 18.3], b: -0.5, a: [11.6, 12.3], s: 180, o: [6, 11.3], of: 1, fg: 1, r: -14 })]);
  // the free hand goes out, closes on a hilt, brings it home and raises it once
  clip('du_take', [280, 200, 360, 420], { contact: 1, fast: 0.18, snap: [0.1, 0.5, 0, 0] }, [
    his({ a: [-4, 14.6], s: 212, o: [11, 19], of: 1, fg: 1 }), his({ n: [1.8, 27.8], a: [-4.4, 14.6], s: 212, o: [16, 19.4], of: 1, r: -6 }), his({ a: [-4, 14.6], s: 212, o: [9, 23], of: 1, u: [0, 0, 0, 10.6] }), his({ a: [-4, 14.6], s: 212, o: [9.4, 24], of: 1, u: [0, 0, 0, 10.9], r: 2 })], [
    you({ a: [-3.4, 9.4], s: 212, o: [8, 12], of: 1, fg: 1 }), you({ n: [2.4, 19.2], a: [-3.4, 9.4], s: 212, o: [13, 13], of: 1, r: 2 }), you({ a: [-3.4, 9.4], s: 212, o: [7, 15], of: 1, u: [0, 0, 0, 10.6] }), you({ a: [-3.4, 9.4], s: 212, o: [7.4, 16.4], of: 1, u: [0, 0, 0, 10.9], r: 4 })]);
  // up in both hands, held, DOWN into the ground, the weight on it
  clip('du_plant', [300, 340, 60, 260, 700], { contact: 2, fast: 0.12, snap: [0, 0.7, 0, 0.3, 0] }, [
    his({ a: [10, 26], s: -88, o: [10, 28], of: 1 }), his({ n: [-0.6, 28.8], b: 0.4, a: [11, 32], s: -90, o: [11, 34.4], of: 1, r: 4 }), { h: [-1, 13.6], n: [2.6, 23.6], b: -0.8, f: [5, 0], g: [-5, 0], a: [10, 18], s: -90, l: 12.8, o: [10, 20], of: 1, r: -14 }, { h: [-1, 13.2], n: [2.8, 23], b: -0.9, f: [5, 0], g: [-5, 0], a: [10, 17], s: -90, l: 12, o: [10, 19], of: 1, r: -16 }, his({ n: [0.8, 27.8], a: [9.4, 21.4], s: -90, w: [9.8, 17], l: 12, o: [9.8, 22.2], of: 1, r: -6 })], [
    you({ a: [8.6, 17], s: -88, o: [8.6, 19], of: 1 }), you({ n: [-0.2, 20.2], b: 0.4, a: [10, 22.6], s: -90, o: [10, 24.6], of: 1, r: 6 }), { h: [-1, 8], n: [2.8, 15.4], b: -1, f: [5, 0], g: [-6, 0], a: [9, 11.4], s: -90, l: 9.4, o: [9, 13.4], of: 1, r: -14 }, { h: [-1, 7.6], n: [3, 14.8], b: -1.1, f: [5, 0], g: [-6, 0], a: [9, 10.6], s: -90, l: 8.8, o: [9, 12.6], of: 1, r: -18 }, you({ n: [1.6, 19], a: [8.6, 13], s: -90, w: [9, 10.6], l: 8.8, o: [9, 13.8], of: 1, r: -8 })]);
  // the free hand goes over the shoulder to a hilt, and what was on his back is before him
  clip('du_draw', [300, 260, 80, 640], { contact: 2, fast: 0.14, snap: [0, 0.6, 0, 0.5] }, [
    his({ a: [-4, 14.6], s: 212, o: [4, 28], of: 0, oe: 1 }), his({ n: [0.4, 28.4], a: [-4, 14.6], s: 212, o: [-6, 31.6], oe: 1, r: 0 }), his({ a: [-4, 14.6], s: 212, o: [9, 33], oe: 1, of: 1, u: [0, 0, 0, 10.9] }), his({ a: [-4, 14.6], s: 212, o: [13, 23], of: 1, u: [0, 0, 0, 10.2] })], [
    you({ a: [-3.4, 9.4], s: 212, o: [4, 20], oe: 1 }), you({ a: [-3.4, 9.4], s: 212, o: [-5, 22.4], oe: 1, r: 4 }), you({ a: [-3.4, 9.4], s: 212, o: [7, 24], of: 1, oe: 1, u: [0, 0, 0, 10.9] }), you({ a: [-3.4, 9.4], s: 212, o: [10, 15.6], of: 1, u: [0, 0, 0, 10.2] })]);
  // come: both arms open, the chest free, the blade far from it
  clip('du_open', [420, 1300, 1300], { loop: true, loopFrom: 1, fast: 0.2 }, [
    his({ a: [-6, 18], s: 206, o: [8, 20], of: 1, fg: 1 }), his({ n: [-0.8, 28.6], b: 0.6, a: [-14.6, 22.6], s: 206, o: [16, 24], fg: 1, of: 1, r: 6 }), his({ n: [-0.8, 28.5], b: 0.6, a: [-14.6, 22.4], s: 206, o: [16, 23.8], fg: 1, of: 1, r: 6 })], [
    you({ a: [-4, 12], s: 206, o: [6, 13], of: 1, fg: 1 }), you({ n: [-0.8, 20], b: 0.6, a: [-11, 16.4], s: 204, o: [12.6, 17.4], of: 1, fg: 1, r: 6 }), you({ n: [-0.8, 19.8], b: 0.6, a: [-11, 16.2], s: 204, o: [12.6, 17.2], of: 1, fg: 1, r: 6 })]);
  // a hand held out to one on the ground
  clip('du_hand', [420, 1100, 1100], { loop: true, loopFrom: 1, contact: 1, fast: 0.2 }, [
    his({ a: [-4, 14.6], s: 212, o: [9, 18], of: 1, fg: 1 }), { h: [-2, 15.6], n: [4.4, 25], b: -0.7, f: [4, 0], g: [-4, 0], a: [-5, 14.6], s: 208, o: [17.6, 12.6], of: 1, fg: 1, r: -18 }, { h: [-2, 15.6], n: [4.4, 24.9], b: -0.7, f: [4, 0], g: [-4, 0], a: [-5, 14.5], s: 208, o: [17.6, 12.4], of: 1, fg: 1, r: -18 }], [
    you({ a: [-3.4, 9.4], s: 212, o: [7, 12], of: 1, fg: 1 }), { h: [-1.6, 10.2], n: [3.6, 17.6], b: -0.6, f: [4.4, 0], g: [-4.4, 0], a: [-5, 9.4], s: 208, o: [14.4, 9.4], of: 1, fg: 1, r: -14 }, { h: [-1.6, 10.1], n: [3.6, 17.4], b: -0.6, f: [4.4, 0], g: [-4.4, 0], a: [-5, 9.3], s: 208, o: [14.4, 9.2], of: 1, fg: 1, r: -14 }]);
  // one long low line from the back heel to the point
  clip('du_low', [260, 420, 45, 460, 380], { contact: 2, fast: 0.08, quiet: false, snap: [0, 0.85, 0, 0.6, 0], go: [200, 0] }, [
    { h: [-3, 13], n: [-2, 24], f: [4, 0], g: [-8, 0], a: [-7, 18], s: 4, e: 1, o: [8, 22], of: 1 }, { h: [-6, 9.6], n: [-6, 20.4], b: 0.2, f: [5, 0], g: [-12, 0], a: [-14, 16], s: 1, e: 1, o: [9, 19], of: 1, r: 0 },
    { h: [2, 7], n: [9.6, 14.4], b: 0.3, f: [15, 0], g: [-20, 0.4], a: [22, 15.6], s: 0, o: [-8, 11.6], oe: 1, r: 0 }, { h: [2, 6.8], n: [9.8, 14], b: 0.3, f: [15, 0], g: [-20, 0.4], a: [22, 15.2], s: 0, o: [-8, 11.2], oe: 1, r: 0 }, { h: [0, 12], n: [3, 23], f: [9, 0], g: [-9, 0], a: [12, 17], s: -14, o: [0, 16], r: 0 }], [
    { h: [-3, 8.6], n: [-2, 17], f: [4, 0], g: [-7, 0], a: [-7, 13], s: 4, e: 1, o: [7, 15], of: 1 }, { h: [-5, 6.4], n: [-5, 14.4], b: 0.2, f: [5, 0], g: [-10, 0], a: [-11, 11], s: 2, e: 1, o: [7, 13], of: 1 },
    { h: [3, 5], n: [10, 10.4], b: 0.3, f: [13, 0], g: [-15, 0.4], a: [21, 10.8], s: 0, o: [-4, 8.6], oe: 1, r: -4 }, { h: [3, 4.8], n: [10, 10.1], b: 0.3, f: [13, 0], g: [-15, 0.4], a: [21, 10.5], s: 0, o: [-4, 8.4], oe: 1, r: -4 }, { h: [0, 8], n: [4, 16], f: [8, 0], g: [-7, 0], a: [12, 11], s: -14, o: [2, 10], r: -6 }]);
  // straight up in one hand: a mast
  clip('du_high', [300, 220, 1300, 1300], { loop: true, loopFrom: 2, fast: 0.14, snap: [0, 0.4, 0, 0] }, [
    his({ a: [9, 22], s: 60, o: [2.6, 15] }), his({ a: [8, 34], s: 88, o: [2.6, 15], r: 0 }), his({ a: [7, 37], s: 90, o: [2.4, 15], r: 0 }), his({ a: [7, 36.9], s: 90, o: [2.4, 15], r: 0, gl: 0.6 })], [
    you({ a: [7, 15], s: 60, o: [2, 10] }), you({ a: [8, 24], s: 88, o: [2, 10], u: [0, 0, 1], r: 4 }), you({ a: [7, 27.4], s: 90, o: [2, 10], u: [0, 0, 1], r: 8 }), you({ a: [7, 27.2], s: 90, o: [2, 10], u: [0, 0, 1], r: 8, gl: 0.6 })]);
  // his back, and the blade across it
  clip('du_turn', [280, 300, 1500, 1500], { loop: true, loopFrom: 2, feet: 2, fast: 0.16 }, [
    his({ a: [-3, 15], s: 214, o: [3, 15], y: 60, t: -30 }), his({ a: [-3, 15], s: 222, sb: 1, o: [3, 15], y: 140, t: -20 }), his({ a: [-3.4, 15], s: 232, o: [3.6, 15], y: 178, t: 0 }), his({ a: [-3.4, 14.9], s: 232, o: [3.6, 15], y: 178, t: 0 })], [
    you({ a: [-3, 9.6], s: 214, o: [3, 9.6], y: 60, t: -30 }), you({ a: [-3, 9.6], s: 222, sb: 1, o: [3, 9.6], y: 130, t: -20 }), you({ a: [-3.4, 9.6], s: 228, sb: 1, o: [3.4, 9.6], y: 176, t: 0 }), you({ n: [0.8, 19.5], a: [-3.4, 9.4], s: 228, sb: 1, o: [3.4, 9.4], y: 176, t: 0 })]);
  // one knee, all the weight on the blade
  clip('du_down', [140, 260, 1100, 1100], { loop: true, loopFrom: 2, contact: 1, fast: 0.08 }, [
    { h: [-1, 13], n: [2, 23], b: -0.8, f: [6, 0], g: [-7, 0], a: [9, 19], s: -80, o: [6, 16], of: 1, r: -16 }, { h: [-3, 8.2], n: [2.4, 18.4], b: -1.2, f: [6, 0], g: [-10, 0], a: [12, 15.4], s: -90, w: [12.2, 11.2], l: 8, o: [12.4, 16.2], of: 1, r: -34 }, { h: [-3, 8.4], n: [1.8, 19], b: -1, f: [6, 0], g: [-10, 0], a: [12, 15.8], s: -90, w: [12.2, 11.6], l: 8.3, o: [12.4, 16.6], of: 1, r: -22 }, { h: [-3, 8.4], n: [1.9, 18.8], b: -1, f: [6, 0], g: [-10, 0], a: [12, 15.7], s: -90, w: [12.2, 11.5], l: 8.2, o: [12.4, 16.5], of: 1, r: -24 }], [
    { h: [-1, 8.6], n: [2, 16], b: -1, f: [5, 0], g: [-6, 0], a: [9, 13], s: -80, o: [6, 11], of: 1, r: -16 }, { h: [-3.6, 5.6], n: [1.4, 13], b: -1.8, f: [5, 0], g: [-9.6, 0], a: [12, 10], s: -90, w: [12.4, 7.2], l: 6.9, o: [12, 10.8], of: 1, r: -34 }, { h: [-3.6, 5.8], n: [0.8, 13.8], b: -1.5, f: [5, 0], g: [-9.6, 0], a: [12, 10.4], s: -90, w: [12.4, 7.6], l: 7.2, o: [12, 11.2], of: 1, r: -26 }, { h: [-3.6, 5.6], n: [0.9, 13.3], b: -1.6, f: [5, 0], g: [-9.6, 0], a: [12, 10.2], s: -90, w: [12.4, 7.4], l: 7.1, o: [12, 11], of: 1, r: -30 }]);
  // on his heels beside someone, the blade set upright before his knees, the hands at rest
  clip('du_seat', [420, 460, 1500, 1500], { loop: true, loopFrom: 2, fast: 0.2 }, [
    { h: [-2, 11.6], n: [0.4, 22.6], b: -0.3, f: [5, 0], g: [-8, 0], a: [11.4, 20], s: -90, o: [4, 14], of: 1, r: -10 }, { h: [-4, 6.6], n: [-2, 18], b: 0, f: [-8, 0], g: [-11, 0], a: [9, 17], s: -90, w: [12, 18], l: 12.8, o: [3.4, 9], of: 1, r: -8 }, { h: [-4, 6], n: [-2.6, 17.6], b: 0, f: [-9, 0], g: [-12, 0], a: [2.8, 8.6], s: -90, w: [12, 18], l: 12.8, o: [3.8, 8.8], of: 1, r: 0 }, { h: [-4, 6], n: [-2.6, 17.5], b: 0, f: [-9, 0], g: [-12, 0], a: [2.8, 8.6], s: -90, w: [12, 18], l: 12.8, o: [3.8, 8.8], of: 1, r: 0 }], [
    { h: [-2, 7.6], n: [0.8, 15.4], b: -0.6, f: [4.4, 0], g: [-7, 0], a: [9.4, 13], s: -90, o: [4, 9], of: 1, r: -14 }, { h: [-3.6, 4.6], n: [-1.2, 12.8], b: -0.4, f: [-8, 0], g: [-9.6, 0], a: [8, 11.4], s: -90, w: [10, 11.6], l: 11, o: [3, 6.4], of: 1, r: -10 }, { h: [-3.6, 4.4], n: [-1.4, 12.8], b: -0.2, f: [-8.6, 0], g: [-10.4, 0], a: [2.6, 6.2], s: -90, w: [10, 11.6], l: 11, o: [3, 6.4], of: 1, r: -8 }, { h: [-3.6, 4.4], n: [-1.3, 12.5], b: -0.3, f: [-8.6, 0], g: [-10.4, 0], a: [2.6, 6], s: -90, w: [10, 11.6], l: 11, o: [3, 6.2], of: 1, r: -10 }]);
  // his walk for 26 units a second, the speed at which the two of them go round each other (walk is made for 50): the same time for half a step
  clip('du_walk', [117, 116, 117, 117, 116, 117], { loop: true, even: 1, feet: 1, fast: 0.2, go: [26, 0] }, strides(0.52), P.walk.map(function (p) { return mix(p, { f: [p.f[0] * 0.65, p.f[1]], g: [p.g[0] * 0.65, p.g[1]] }); }));
})(globalThis.RIVAL = globalThis.RIVAL || {});
