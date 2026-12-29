// SHOW ME MY RIVAL - THE PENITENT (k1), the Rival of the first movement: whole porcelain, one hairline of gold.
// A closed bell of blood-red cloth with a white face and two white hands, held as in a portrait. What is wrong with him: he keeps the pose.
// Drawn on the grid that is shown (px): flat tones, broad folds, a face set down pixel by pixel.
// Every flame in the place leans in the draught and his robe does not. See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, CL = P7.cloth, AU = P7.gold, BO = P7.bone, NI = P7.night, ST = P7.steel;

  // Fifteen colours and no more: night 0; cloth 0 .. 4; gold 2, 3; bone 0, 1, 2, 4; steel 1, 3, 5.
  function red(t) { return CL[t < 0 ? 0 : t > 4 ? 4 : t]; }

  // ---------------------------------------------------------------- cloth: few folds, as broad as a hand, straight from the shoulder to a gold hem
  var MANTF = C.folds([0, 0, 0.04, 1, 0.10, 0, 0.16, -1, 0.22, 0, 0.30, 1, 0.37, 0, 0.43, -1, 0.49, 0, 0.60, -1, 0.68, 0, 0.77, 1, 0.84, 0, 0.90, -1, 0.95, 0]);
  var ROBEF = C.folds([0, 0, 0.08, 1, 0.16, 0, 0.24, 1, 0.32, 0, 0.42, 1, 0.5, 0, 0.6, 1, 0.7, 0, 0.8, 1, 0.9, 0]);
  function mantleCol(U, V, T, inner) {
    if (inner) return V > 0.965 ? AU[2] : V > 0.8 ? CL[1] : CL[0];
    if (V > 0.968) return AU[2];
    if (U < 0.02 || U > 0.98) return CL[1];
    return red(2 + (V > 0.1 ? MANTF(U) : 0) - (T < -0.05 ? 1 : 0));
  }
  function capeCol(U, V, T, inner) {
    if (inner) return CL[0];
    if (V > 0.9) return AU[T > 0.2 ? 3 : 2];
    if (U < 0.03 || U > 0.97) return CL[1];
    return red(T > 0.72 ? 4 : T > 0.12 ? 3 : 2);
  }
  function robeCol(U, V, T, inner) { return inner ? NI[0] : V > 0.95 ? CL[1] : ROBEF(U) > 0 ? CL[1] : CL[0]; }
  function tailCol(U, V, T, inner) { return V > 0.92 ? AU[2] : inner ? CL[1] : CL[2]; }

  function tailW(v) { return 1.2 + 1.8 * M.min(1, v * 2.2); }

  // the high collar: stiff, open in front, no simulation: a sheet set on the neck every frame
  var COL = C.grid(13, 4, { sub: 2, col: function (U, V, T, inner) {       // V 0 = the top edge
    if (V < 0.11) return AU[inner ? 2 : 3];
    return inner ? CL[0] : CL[T > 0.35 ? 3 : 2];
  } }), PT = [0, 0, 0], NECK = { pin: 'neck' };
  function collar(K) {
    var i, j, th, v, b, r, hgt, o, w;
    for (j = 0; j < 13; j++) {
      th = (38 + (322 - 38) * j / 12) * M.PI / 180; b = 0.5 - 0.5 * M.cos(th);            // 0 in front, 1 behind
      w = M.abs(M.sin(th)); hgt = (3 + 11.4 * M.pow(b, 1.1) + 1.6 * w * b) * (K.cos < -0.2 ? 0.55 : 1);      // low at the throat, as high as the crown behind
      for (i = 0; i < 4; i++) { v = 1 - i / 3; r = v * v; C.ringPt(NECK, K, th, 2.9 + (0.8 + 4.6 * b) * r, 3.8 + 3.0 * r, 1.2 - hgt * v, PT); o = i * 13 + j; COL.x[o] = PT[0] + 0.3; COL.y[o] = PT[1]; COL.z[o] = PT[2]; }
    }
  }

  // ---------------------------------------------------------------- the face: set down pixel by pixel in a small picture of its own, then put on the neck. Eight by eleven where the
  // picture is wide. Two lids that are shut, the shadow of a nose, a mouth that is closed, and the first crack with what it was mended with
  var FW = 24, FH = 30, FB = new Uint8Array(FW * FH), fw = 0, fh = 0;
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < fw && y < fh && FB[y * fw + x]) FB[y * fw + x] = c; }
  function row(x, y, n, c, t) { var i, j; for (j = 0; j < t; j++) for (i = 0; i < n; i++) dot(x + i, y + j, c); }
  function mask(D, yaw, bare) {                                    // yaw: 0 towards you, 90 to the right
    var x, y, v, h, l, r, m = yaw < 0 ? -1 : 1, a = M.abs(yaw), t = M.max(1, M.round(0.62 * D)), side = a > 58, c, e, n; fw = M.min(FW, M.round((side ? 7 : 8) * D)); fh = M.min(FH, M.round(11 * D)); FB.fill(0);
    c = side ? fw - t : M.round(fw * (0.5 + 0.26 * M.sin(a * M.PI / 180)));                     // the line of the nose
    for (y = 0; y < fh; y++) {
      v = (y + 0.5) / fh * 2 - 1; h = fw / 2 * (v < -0.1 ? M.pow(M.max(0, 1 - M.pow(-(v + 0.1) / 0.98, 2.6)), 0.5) : 1 - 0.62 * M.pow((v + 0.1) / 1.1, 2.6)); l = M.round(fw / 2 - h); r = fw - l; if (side) r = fw - M.round(l * 0.4);
      for (x = l; x < r; x++) FB[y * fw + x] = x < l + t || y >= fh - t ? BO[2] : x < l + 2 * t && v > 0.1 ? BO[3] : BO[4];
    }
    e = M.round(fh * 0.45); n = M.round(2.6 * D);             // the lids: a long one, a short one behind the nose
    if (side) row(c - n - t, e, n, BO[0], t); else { row(c - t - n, e, n, BO[0], t); row(c + t, e, M.max(2 * t, M.min(n, fw - c - 2 * t)), BO[0], t); }
    if (D > 1.4) { dot(c - t - n, e - 1, BO[0]); FB[(e) * fw + c - t - n] = BO[4]; }
    if (!bare) row(c - (side ? 0 : t), e + t, t, BO[2], M.round(1.7 * D));                                  // the shade beside the nose
    y = M.round(fh * 0.77); if (!bare) row(c - M.round(1.6 * D), y, side ? M.round(1.8 * D) : M.round(2.8 * D), BO[1], t);
    x = c - M.round(1.4 * D); for (y = 0; y < (bare ? e : e + M.round(3 * D)); y++) { if (y === M.round(1 * D) || y === M.round(2.2 * D) || y === e + t) x--; if (y < e || y >= e + t) row(x, y, t, AU[3], 1); }      // the crack stops for the lid and goes on
    if (m < 0) for (y = 0; y < fh; y++) for (x = 0; x < fw >> 1; x++) { c = FB[y * fw + x]; FB[y * fw + x] = FB[y * fw + fw - 1 - x]; FB[y * fw + fw - 1 - x] = c; }
  }
  var COWL = [-4.6, -4.6, -5.4, -1, -5.2, 2.6, -3.2, 5.6, 0, 6.8, 3, 5.8, 4.4, 3, 4.6, -1, 3.6, -5, 0, -6.2];
  function face(K) {
    var yaw = C.near(0, 29 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * M.PI / 180), x = K.head[0], y = K.head[1], r = a * M.PI / 180, ox;
    C.next(); C.poly(COWL, NI[1], x - 0.7 * s, y, a); if (M.abs(yaw) > 104) return;                     // from behind: a dark head and nothing on it
    mask(D, yaw, M.abs(a) > 20 && D < 1.4); ox = M.abs(yaw) > 58 ? 1.2 * (s < 0 ? -1 : 1) : 0.5 * s; C.next(); C.stamp(FB, fw, fh, x + ox * M.cos(r), y - 0.4 + ox * M.sin(r), a);
  }

  // ---------------------------------------------------------------- the hands: the same porcelain as the face. A portrait is a face and two hands
  var SKIN = mat([BO[2], BO[4], BO[4]], 0, 3), SKINF = mat([BO[1], BO[3], BO[3]], 0, 3);
  function hold(K, far) {                                    // laid over the hilt, not gripping it
    var h = far ? K.handF : K.hand, e = far ? K.elF : K.el, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1, m = far ? SKINF : SKIN, i; dx /= L; dy /= L; C.next();
    if (K.fg > (far ? 0.5 : 1.5)) { C.hand(h[0], h[1], M.atan2(dy, dx) * 180 / M.PI, m, true, 0); return; }
    if (!K.w) { C.cap(h[0], h[1], 1.5, h[0], h[1], 1.5, m); return; }
    C.cap(h[0] - dx, h[1] - dy, 1.5, h[0] + dx * 0.6, h[1] + dy * 0.6, 1.5, m);                 // two long fingers hang down over the other side
    for (i = 0; i < 2; i++) C.line(h[0] + 1.6, h[1] + 0.6 - i * 1.7, h[0] + 3.2 - i * 0.8, h[1] - 0.8 - i * 1.7, far ? BO[3] : i ? BO[2] : BO[4]);
  }
  function forearm(K, far) {
    var h = far ? K.handF : K.hand, e = far ? K.elF : K.el, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    C.next(); C.cap(e[0], e[1], 2, h[0] - dx * 2.6, h[1] - dy * 2.6, 1.5, far ? plateF : plate); C.next(); C.poly(CUFFP, cuffSh, h[0], h[1], M.atan2(dy, dx) * 180 / M.PI);
    hold(K, far);
  }
  var CUFFP = [-8.4, -2.1, -2.6, -2.7, -2.2, -1.6, -2.2, 1.6, -2.6, 2.7, -8.4, 2.1];
  function cuffSh(x, y) { return x > -3.6 ? AU[2] : CL[y > 0.4 ? 3 : 2]; }

  // ---------------------------------------------------------------- the body under it: dark, one tone and a little light
  var mail = mat([NI[0], ST[1], ST[1]], 0, 3), mailF = mat([NI[0], NI[0], ST[1]], 0, 3), plate = mat([ST[1], ST[1], ST[3]], 0, 3), plateF = mat([NI[0], ST[1], ST[1]], 0, 3);
  var TAB = [-1.3, 0, 1.9, 0, 2.2, -19, -1.0, -18];
  function tabCol(x) { return x > 1.2 ? AU[2] : CL[1]; }
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, w = 0.82 + 0.18 * M.abs(K.cos);
    C.next(); C.cap(m[0], m[1], 3.7 * w, h[0], h[1] + 0.6, 3.9 * w, mail); C.cap(n[0] - U[0] * 5.2, n[1] - U[1] * 5.2, 5.0 * w, m[0], m[1], 3.7 * w, mail);
    if (K.cos > -0.2) {                                                  // a tabard, a girdle, and the medal of his order
      C.next(); C.poly(TAB, tabCol, m[0] + F[0] * 1.6 * K.sin / 0.62 + U[0] * 9, m[1] + F[1] * 1.6 + U[1] * 9, M.atan2(U[1], U[0]) * 180 / M.PI - 90);
      C.next(); C.line(h[0] - 3.7, h[1] + 3.2, h[0] + 3.7, h[1] + 2.4, AU[2], 2); C.cap(h[0] + 1.6, h[1] + 2.6, 1.3, h[0] + 1.6, h[1] + 2.6, 1.3, GOLD);
    }
    C.next(); C.cap(n[0] - U[0] * 1.5, n[1] - U[1] * 1.5, 2.7, n[0] + U[0] * 2.4, n[1] + U[1] * 2.4, 2.3, plateF);
  }
  var GOLD = mat([AU[2], AU[2], AU[4]], 0, 3);

  G.body('k1', {
    px: true, from: 'rival', poses: 'rival', scale: [1.45, 1.66], face: 38, shoulder: 7.4, hipw: 2.4, drop: 3.2, arm: [11, 11.4], leg: [14.2, 14.2], ankle: 2, blade: 35.4, head: [7.8, 1.2],
    armw: [2.6, 1.9, 1.45], legw: [3, 2.1, 1.6], bladeu: 1.7, quillon: 4,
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
      if (K.r < 16 && K.r > -16) { face(K); C.next(); C.sheet(COL, 1); } else { C.next(); C.sheet(COL, 1); face(K); }      // thrown back or hanging, the head comes out of the collar: nothing red may lie across the face
      K.w = K.clip === 'idle';
      if (K.swN && !K.sb) { C.blade(K, B); if (!K.w) { if (K.off) forearm(K, true); forearm(K, false); } else { forearm(K, false); if (K.off) forearm(K, true); } } else if (K.off) forearm(K, true);
    }
  });
  // ================================================================ how each of them goes down and gets up again. One call for every body, in its own file, after G.body:
  // rows { launch, tumble, rise }, ms the time of each drawing, held the share of it in which it stands still. launch 0 is the contact, the last of tumble is how he lies, and rise begins there
  // Who was only on his knees when he is told to rise has not been on the floor: he goes straight from there to the last drawing
  var FLOOR = { launch: 1, tumble: 1, slam: 1, flung: 1, sink: 1, undone: 1, death: 1 };
  function knees(id, P, s, a) {
    var L, u, i, d; if (s.was7 !== a.clip) { s.low7 = a.clip !== 'rise' || !s.was7 || s.bt >= 9 || FLOOR[s.was7] === 1; s.was7 = a.clip; } if (s.low7 || a.clip !== 'rise') return;
    L = G.posesOf(id, 'rise'); L = L[L.length - 1]; u = a.t / (a.seg > 0 ? a.seg * 1000 : a.def.total); u = u < 0.2 ? 0 : u > 0.9 ? 1 : (u - 0.2) / 0.7; u = u * u * (3 - 2 * u);
    for (i = 0; i < 36; i++) { d = i === 14 || i === 20 ? C.near(s.Q[i], L[i]) : L[i] - s.Q[i]; P[i] = s.Q[i] + d * u; }
  }
  G.fall = function (id, rows, ms, held) {
    var o = {}, k, d, i, was = G.OWN[id], B = G.BODY[id], live = B.live; B.live = function (P, s, a) { knees(id, P, s, a); if (live) live.call(this, P, s, a); }; for (k in was) o[k] = was[k]; G.OWN[id] = o;                             // a table of his own: some of them share theirs
    for (k in rows) { o[k] = rows[k]; d = R.Art.anim(id, k); d.n = rows[k].length; if (ms[k]) d.dur = ms[k]; if (held[k] !== undefined) d.snap = held[k]; for (d.total = i = 0; i < d.n; i++) d.total += d.dur[i]; d.pose = null; d.im = {}; d.gc = null; }
  };
  // He refuses it: upright as he was painted, thrown back like a statue on a cart. The knees come down first and he stays on them a moment, chin up; then he goes over, and the mantle comes down on all of it.
  // Up again without a hand: the face first, out of the red; then the back, straight; one foot; and he stands as he stood
  G.fall('k1', {
    launch: [
      { h: [-7, 15], n: [1, 21.6], b: -4, f: [8, 5], g: [4, 2], a: [13, 20], s: -14, o: [12, 14.6], of: 1, fg: 1, r: -50, q: [1.4, -1] },
      { h: [-6, 17.6], n: [-8, 28.8], b: 1.4, f: [2, 9], g: [-2, 5], a: [6, 25], s: -20, o: [4, 23], of: 1, r: 18 },
      { h: [-5, 18.4], n: [-7, 30], b: 0.6, f: [-2, 9], g: [-9, 8], a: [4.6, 22], s: -44, o: [2.6, 23.4], of: 1, r: 8 },
      { h: [-4, 16], n: [-5.4, 27.4], b: 0.4, f: [-9, 7], g: [-12, 7], a: [4.8, 19.4], s: -40, o: [3, 21], of: 1, r: 4 },
      { h: [-3, 12.6], n: [-4, 24], b: 0.4, f: [-11, 3.6], g: [-13, 3], a: [6, 16], s: -30, o: [4, 18], of: 1, r: 4 }],
    tumble: [
      { h: [-2, 7.6], n: [-1.4, 18], b: -0.6, f: [-11, 0], g: [-13, 0], a: [9, 9], s: -14, o: [7, 11], of: 1, r: -14 },
      { h: [-2, 8.6], n: [-2.6, 20], b: 1, f: [-11, 0], g: [-13, 0], a: [8, 10], s: -16, o: [2, 11], of: 1, r: 14 },
      { h: [-3, 7.6], n: [5, 15], b: -2, f: [-12, 0], g: [-14, 0], a: [12, 6], s: -4, o: [10, 9], of: 1, r: -14 },
      { h: [-4, 6], n: [9, 6.4], b: -2.4, f: [-14, 0], g: [-16, 0], a: [15, 2], s: 0, o: [15, 3], of: 1, fg: 1, r: -48 },
      { h: [-4.4, 5], n: [9.4, 4.4], b: -2, f: [-15, 0], g: [-17, 0], a: [15, 1.4], s: 0, o: [16, 1], of: 1, fg: 1, r: -70 }],
    rise: [
      { h: [-4.4, 5], n: [9.4, 4.4], b: -2, f: [-15, 0], g: [-17, 0], a: [15, 1.4], s: 0, o: [16, 1], of: 1, fg: 1, r: -70 },
      { h: [-4.4, 5.4], n: [9, 7.4], b: 0.8, f: [-14, 0], g: [-16, 0], a: [9, 1.6], s: 0, o: [6, 1.4], of: 1, r: 14 },
      { h: [-2.4, 8.4], n: [-3, 19.8], b: 1.2, f: [-11, 0], g: [-13, 0], a: [0, 8.4], s: -8, o: [-7, 9], of: 0, r: 8 },
      { h: [-0.8, 12.6], n: [-0.4, 24.4], b: 0.6, f: [6, 0], g: [-9, 0], a: [2, 13], s: -26, o: [-6, 13], of: 0, r: 4 },
      { h: [0, 16.4], n: [0, 28.2], b: 0.4, f: [3, 0], g: [-2.6, 0], a: [7, 20], s: -80, o: [5, 19], of: 1, r: 2, y: -9 }]
  }, { tumble: [60, 110, 60, 50, 80], rise: [110, 150, 150, 130, 120] }, { tumble: [0.6, 0.6, 0.3, 0.4, 0], rise: [0.4, 0.45, 0.45, 0.4, 0] });
})(globalThis.RIVAL = globalThis.RIVAL || {});
