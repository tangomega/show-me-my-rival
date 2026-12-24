// SHOW ME MY RIVAL - THE SPARED (k9), the Rival of the one who let all six live. No gold on him: nobody ever broke him, he was only hurt, and bound up.
// A thin tired man in a worn pale robe of the same cut as yours. Half a mask is left; behind the other half is a face, and it is about as old as you.
// Drawn on the grid that is shown (px). See ART7.md, "Bodies". Clips of his own: laydown (he puts the sword down), flinch (he takes a blow and does not lift
// his hand); and for the player: offer (the sword lowered, one hand half out).
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, WO = P7.wood, BO = P7.bone, ST = P7.steel, SN = P7.stone;

  // Fourteen colours: night 0; stone 2, 3; bone 1 .. 5; wood 1, 4, 5 (skin, a belt); steel 1, 3, 5.
  var CO = [SN[2], BO[1], BO[2], BO[3], BO[4]];
  function pick(t) { return CO[t < 0 ? 0 : t > 4 ? 4 : t]; }

  // ---------------------------------------------------------------- cloth: your cloak, your cape, your skirt, longer, and washed too often
  var OVER = false, RAG = new Float32Array(129); (function () { var p = [0, 0.02, 0.09, 0.10, 0.13, 0, 0.27, 0.08, 0.31, 0, 0.44, 0.13, 0.49, 0.01, 0.63, 0.09, 0.68, 0, 0.82, 0.12, 0.87, 0, 1, 0.05], i, k = 0, u; for (i = 0; i < 129; i++) { u = i / 128; while (k + 4 < p.length && p[k + 2] < u) k += 2; RAG[i] = p[k + 1] + (p[k + 3] - p[k + 1]) * (u - p[k]) / (p[k + 2] - p[k]); } })();
  function rag(U) { return RAG[U * 128 & 127]; }
  var CLOAKF = C.folds([0, -1, 0.06, 0, 0.16, -1, 0.23, 0, 0.36, -1, 0.43, 0, 0.56, -1, 0.64, 0, 0.78, -1, 0.86, 0]), SKIRTF = C.folds([0, 0, 0.12, -1, 0.2, 0, 0.34, -1, 0.42, 0, 0.58, -1, 0.66, 0, 0.8, -1, 0.88, 0]);
  function cloakCol(U, V, T, inner) { if (V > 1 - rag(U) || inner && OVER) return 0; if (inner) return SN[2]; return pick(3 + (V > 0.14 ? CLOAKF(U) : 0) - (T < 0.02 ? 1 : 0)); }
  function capeCol(U, V, T, inner) { if (V > 1 - rag(U) || inner && OVER) return 0; if (inner) return SN[2]; return pick(V > 0.76 ? 2 : T > 0.3 ? 4 : 3); }
  function skirtCol(U, V, T, inner) { if (V > 1 - rag(U) * 0.8) return 0; if (inner) return SN[2]; return pick(2 + SKIRTF(U) + (T > 0.5 ? 1 : 0)); }
  function linenCol(U, V) { return V > 0.8 ? BO[3] : BO[5]; }

  // ---------------------------------------------------------------- the head. A hood that has slipped back, and what is under it, for one who looks to the right:
  // m the mask, n its shade, k the break, s t a face, e an eye, h hair
  var HOOD = [-4.4, -5.8, -5.8, -2.2, -6.6, 1.2, -6.8, 4.4, -4.4, 6.8, -1.2, 7.6, 1.6, 6.8, 3.6, 5.0, 3.0, 2.0, 2.0, -2.4, 1.6, -6.0], HL = [-5.0, 4.6, -3.6, 6.2, -1.0, 7.0, 1.6, 6.2, 3.2, 4.6, 1.2, 4.8, -1.6, 5.2], HS = [-6.6, 2.4, -4.6, 1.8, -3.2, -1.4, -2.6, -4.4, 1.4, -5.0, 1.4, -6.6, -5.0, -6.6];
  var BACK = [-5.2, -5.6, -5.8, -0.6, -4.8, 3.6, -2.2, 6.6, 1.0, 7.2, 3.4, 5.8, 5.0, 2.6, 5.2, -1.6, 4.4, -5.6], BS = [-5.8, 0, -3.6, -0.6, -2.4, -3.8, 0.6, -5.0, 0.6, -6.4, -6, -6.4];
  var FACE = ['.mmmkh..', 'mmmmkhs.', 'mmmmkss.', 'mkkmksss', 'mmmmkses', 'mmmkksts', 'nmmmksss', 'nmmkttt.', '.nmkss..', '..nkt...'], FC = { m: BO[5], n: BO[2], k: NI[0], s: WO[5], t: WO[4], e: NI[0], h: WO[1] };
  // without the mask: hair that was cut with a knife, two eyes that have not slept, a mouth that has nothing ready
  var BARE = ['.hhhhh..', 'hhhhhhh.', 'hhhhsshh', 'hhssssss', 'hssbbsbb', 'hssessse', 'hsssdssd', '.sssstts', '..ssssss', '..ssddd.', '...sss..'];
  FC.b = WO[2]; FC.d = WO[4];
  var FB = new Uint8Array(24 * 30), fw = 0, fh = 0;
  function face(D, shut, far, bare) {
    var x, y, c, Q = bare ? BARE : FACE, n = Q.length; fw = M.min(24, M.round(8 * D)); fh = M.min(30, M.round(n * D));
    for (y = 0; y < fh; y++) for (x = 0; x < fw; x++) { c = Q[(y + 0.5) / fh * n | 0].charAt((x + 0.5) / fw * 8 | 0); if (c === 'e' && shut) c = bare ? 'd' : 't'; FB[y * fw + (far ? fw - 1 - x : x)] = c === '.' ? 0 : FC[c]; }
  }
  function flat(p, c, K, m) { C.poly(p, c, K.head[0], K.head[1], m < 0 ? -K.hr : K.hr, m); }
  function head(K) {
    var w = C.near(0, 34 + K.look), m = 1, a, c, s, x = 1.7, y = -0.9; K.hr = C.step(K.r, 10); C.next();
    if (w > 118 && w < 200) m = -1; else if (w < -40 || w >= 200) { m = w > -90 && w < 0 ? 1 : -1; flat(BACK, BO[3], K, m); flat(BS, BO[2], K, m); return; }
    if (m < 0) { a = K.hr; K.hr = a; } flat(HOOD, BO[3], K, m); flat(HS, BO[2], K, m); flat(HL, BO[4], K, m);
    if (FALL >= 0) { x = 1.3; y = -0.4; } x *= 1; face(C.D, K.shut, m < 0, FALL >= 0); a = K.hr * RAD; c = M.cos(a); s = M.sin(a); x *= m; C.next(); C.stamp(FB, fw, fh, K.head[0] + x * c - y * s, K.head[1] + x * s + y * c, K.hr);
  }

  // ---------------------------------------------------------------- the body: thin, a dark shirt, linen where he was hurt
  var sleeve = mat([BO[1], BO[2], BO[3]], 0, 3), sleeveF = mat([SN[2], BO[1], BO[1]], 0, 3), linen = mat([BO[3], BO[5], BO[5]], 0, 3), linenF = mat([BO[2], BO[3], BO[4]], 0, 3), palm = mat([WO[4], WO[5], WO[5]], 0, 3), palmF = mat([WO[4], WO[4], WO[5]], 0, 3);
  var hose = mat([SN[2], SN[3], SN[3]], 0, 3), hoseF = mat([SN[2], SN[2], SN[3]], 0, 3), shirt = mat([SN[2], SN[3], SN[3]], 0, 3), foot = mat([WO[1], WO[1], WO[4]], 0, 3);
  function limb(K, B, far, what) {
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, w = B.armw, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    if (what !== 2) { C.next(); C.cap(s[0], s[1], w[0], e[0], e[1], w[1], far ? sleeveF : sleeve); }
    if (what === 1) return;
    C.next(); C.cap(e[0], e[1], w[1], h[0] - dx * 1.8, h[1] - dy * 1.8, w[2], far ? linenF : linen);
    if (K.fg > 0.5 && (far || K.planted)) { C.hand(h[0], h[1], M.atan2(dy, dx) / RAD, far ? palmF : palm, true, 0); return; }
    C.next(); C.cap(h[0], h[1], 1.5, h[0], h[1], 1.5, far ? palmF : palm);
  }
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, w = 0.84 + 0.16 * M.abs(K.cos);
    C.next(); C.cap(m[0], m[1], 3.5 * w, h[0], h[1] + 0.4, 3.6 * w, shirt); C.cap(n[0] - U[0] * 4.4, n[1] - U[1] * 4.4, 4.2 * w, m[0], m[1], 3.5 * w, shirt);
    if (K.cos > -0.2) { C.line(m[0] - F[0] * 3.4 + U[0] * 2.4, m[1] - F[1] * 3.4 + U[1] * 2.4, m[0] + F[0] * 3.4 + U[0] * 3.6, m[1] + F[1] * 3.4 + U[1] * 3.6, BO[4], 2); C.line(m[0] - F[0] * 3.4 - U[0] * 0.8, m[1] - F[1] * 3.4 - U[1] * 0.8, m[0] + F[0] * 3.4 + U[0] * 0.4, m[1] + F[1] * 3.4 + U[1] * 0.4, BO[3], 2); }
    C.line(h[0] - F[0] * 3.6, h[1] + 2.4 - F[1] * 3.6, h[0] + F[0] * 3.6, h[1] + 2.4 + F[1] * 3.6, WO[1], 2);
  }

  // on both knees: the skirt is one folded shape on the ground, and two feet look out behind
  var LAP = [-4.4, 1.6, 2.6, 2.6, 9.4, -5.6, 11.0, -8.6, 10.4, -11.6, -9.6, -11.6, -10.4, -8.4, -6.4, -3.4], LAPL = [1.4, 2.4, 2.8, 2.6, 9.6, -5.6, 10.8, -8.4, 8.0, -7.2, 3.4, -2.2], LAPD = [-5.0, -3.0, -1.4, -5.6, 5.6, -9.8, 8.8, -11.6, -9.4, -11.6, -9.6, -8.4], LAPF = [-1.6, -7.4, 1.4, -8.8, 0.6, -11.6, -2.6, -11.6];
  function lap(K) { var x = K.hip[0], y = 11.9; C.next(); C.poly([-14.6, -11.6, -14, -8.8, -11, -8.6, -8, -9, -8, -11.6], WO[4], x, y, 0); C.next(); C.poly(LAP, BO[2], x, y, 0); C.poly(LAPD, BO[1], x, y, 0); C.poly(LAPF, SN[2], x, y, 0); C.poly(LAPL, BO[3], x, y, 0); }
  // a hand under the steel, not around it: the palm, and the thumb over the edge
  function under(K, far) { var h = far ? K.handF : K.hand, c = far ? WO[4] : WO[5]; C.next(); C.poly([-2, 0.4, -2, -1.6, 2.2, -1.6, 2.2, 0.4], c, h[0], h[1], 0); }

  // the mask, off: five drawings, turning over once, and then it lies by the hilt and looks up
  var HALF = [-2.6, 4, 1.4, 4, 2.2, 1.6, 0.8, 0.4, 1.6, -1.6, 0, -4.4, -2, -3], DROP = [[8, 41, 0], [10, 36, 30], [12, 27, 80], [14, 15, 130], [17, 2, 190], [19, -4, 160]];
  function mask(C, K) { var q; if (FALL < 0) return; q = FALL > 700 ? null : DROP[M.min(5, FALL / 75 | 0)]; C.next(); if (q && q !== DROP[5]) C.poly(HALF, BO[5], q[0], q[1], q[2]); else { C.poly([-3.4, 0, -3, 2, -1, 3.2, 2, 3, 4, 1.4, 3.4, 0], BO[5], 19, -4.4, 0); C.line(17.4, -2.6, 18.8, -2.6, NI[0], 1); } }

  // ---------------------------------------------------------------- what he does when nobody asks him to fight
  // stands, one knee, both; the sword lies on his two hands (trembling); he turns it, so that the hilt is yours; down; it is in the grass and his hands are open; he sits back
  G.clip('laydown', [460, 560, 1200, 150, 170, 1500, 900, 900, 1200], { fast: 0.16, quiet: true });
  G.POSE.rival.laydown = [
    { h: [0, 15.6], n: [1.2, 26.4], b: -0.4, f: [4, 0], g: [-3, 0], a: [8, 14], s: -60, o: [6, 13], of: 1, r: -14 },
    { h: [-1.4, 10.6], n: [1.8, 21.4], b: -0.6, f: [7, 0], g: [-9, 0], a: [9, 13.4], s: -40, o: [7, 12], of: 1, r: -18 },
    { h: [-3, 8], n: [2.4, 19], b: 0.4, f: [-8, 0], g: [-9.6, 0], a: [6.4, 9.6], s: 0, o: [14, 9.4], of: 1, r: -22 },
    { h: [-3, 8], n: [2.4, 19], b: 0.4, f: [-8, 0], g: [-9.6, 0], a: [6.4, 9.6], s: 0, o: [14, 9.4], of: 1, r: -22 },
    { h: [-3, 8], n: [2.4, 19], b: 0.4, f: [-8, 0], g: [-9.6, 0], a: [9, 9.6], s: 0, w: [12, 9.8], l: 1, o: [13, 9.6], of: 1, r: -20 },
    { h: [-3, 7.8], n: [4, 18.2], b: 0.6, f: [-8, 0], g: [-9.6, 0], a: [8.4, 7.8], s: 180, w: [20, 8], o: [15.6, 7.6], of: 1, r: -26 },
    { h: [-3, 7.4], n: [6, 16.8], b: 1, f: [-8, 0], g: [-9.6, 0], a: [9, 2.4], s: 180, w: [20, 1.4], o: [15, 2.2], of: 1, r: -34 },
    { h: [-3, 7.6], n: [4, 18], b: 0.8, f: [-8, 0], g: [-9.6, 0], a: [9, 6], s: 180, w: [20, 1], o: [14, 6.4], of: 1, fg: 1, r: -30 },
    { h: [-3, 7.8], n: [-0.6, 19.2], b: -0.2, f: [-8, 0], g: [-9.6, 0], a: [4, 7.6], s: 180, w: [20, 1], o: [5, 7.4], of: 1, r: -6 }];
  // he gets up. There is nothing in his hands. One of them goes to the mask; it falls; he does not hide what was under it
  G.clip('arise', [500, 620, 620, 900, 620, 520, 420, 900, 1600], { fast: 0.1, quiet: true });
  G.clip('bare', [2000, 2000], { loop: true, fast: 0.2, quiet: true });
  var GRASS = { s: 180, w: [20, 1] }, UP = { h: [0, 16], n: [0.2, 27], f: [3, 0], g: [-2.6, 0] };
  function on(a, b, c) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; for (k in c) r[k] = c[k]; return r; }
  G.POSE.rival.arise = [
    on(GRASS, { h: [-3, 7.8], n: [-0.6, 19.2], b: -0.2, f: [-8, 0], g: [-9.6, 0], a: [4, 7.6], o: [5, 7.4], of: 1, r: -6 }),
    on(GRASS, { h: [-2, 9.4], n: [2.6, 20], b: -0.6, f: [5, 0], g: [-9, 0], a: [6, 11], o: [7, 11.6], of: 1, r: -14 }),
    on(GRASS, { h: [-0.6, 13.4], n: [2.4, 24], b: -0.8, f: [5, 0], g: [-5, 0], a: [5, 12], o: [6, 13], of: 1, r: -16 }),
    on(GRASS, UP, { a: [3.6, 11.4], o: [4.4, 11.6], r: -4 }),
    on(GRASS, UP, { a: [3.6, 11.4], o: [7.6, 28.6], of: 1, r: -8 }),
    on(GRASS, UP, { a: [3.6, 11.4], o: [8, 29], of: 1, r: -12 }),
    on(GRASS, UP, { a: [3.6, 11.4], o: [9.6, 20], of: 1, fg: 1, r: -14, u: [1] }),
    on(GRASS, UP, { a: [3.6, 11.4], o: [5.4, 12], r: -10, u: [1, 0, 0, 1] }),
    on(GRASS, UP, { a: [3.6, 11.4], o: [4.6, 11.6], r: 0, u: [1] })];
  G.POSE.rival.bare = [G.POSE.rival.arise[8], G.POSE.rival.arise[8]];
  var OFF = 3600;                                      // the moment the mask comes off, in 'arise'
  R.Art.laid9 = function (a) { return a.clip === 'laydown' && a.t > 4300 || a.clip === 'arise' || a.clip === 'bare'; };      // the sword lies in the grass
  // after a blow: what have you done
  G.clip('lookhands', [1000], { quiet: true }); G.POSE.rival.lookhands = [{ h: [0, 15.4], n: [1, 25.6], b: -0.6, f: [4, 0], g: [-3.4, 0], a: [5, 14.6], s: -78, o: [9.4, 18], of: 1, fg: 1, r: -26 }];
  G.clip('flinch', [60, 160, 260, 320], { fast: 0.03, quiet: true });                          // he saw it, and let it come
  G.POSE.rival.flinch = [
    { h: [0.6, 15.2], n: [-2.6, 26], b: 1.6, f: [5, 0], g: [-4, 0], a: [5, 13], s: -74, o: [3, 17], of: 1, r: 14, u: [0, 0, 0, 1] },
    { h: [-0.6, 14], n: [-1.6, 24.4], b: 0.2, f: [5, 0], g: [-6, 0], a: [5, 12], s: -76, o: [2.4, 18], of: 1, r: -16, u: [0, 0, 0, 1] },
    { h: [-0.6, 14.2], n: [0.8, 24.6], b: -0.8, f: [5, 0], g: [-6, 0], a: [6, 12.4], s: -72, o: [2.4, 17.4], of: 1, r: -22, u: [0, 0, 0, 1] },
    { h: [0, 15.4], n: [0.8, 26.2], b: -0.5, f: [4, 0], g: [-3.4, 0], a: [7, 13.6], s: -62, o: [3, 15], of: 1, r: -10 }];
  G.clip('offer', [260, 360, 1200], { fast: 0.16, quiet: true }); G.POSE.rival.offer = G.POSE.rival.idle;
  G.POSE.player.offer = [
    { h: [-0.2, 10.4], n: [1.2, 18.9], b: -0.4, f: [4.6, 0], g: [-4.4, 0], a: [2, 9.6], s: -60, o: [6, 11], of: 1, r: -4 },
    { h: [0, 10.5], n: [1, 19.2], b: -0.2, f: [4.4, 0], g: [-4, 0], a: [-3.6, 9.4], s: 216, o: [10, 14], of: 1, r: -2 },
    { h: [0.2, 10.5], n: [1.4, 19.1], b: -0.3, f: [4.4, 0], g: [-4, 0], a: [-4, 9.4], s: 214, o: [13, 14.6], of: 1, r: 0 }];

  // ---------------------------------------------------------------- his guard, step by step
  var STAND = [
    { h: [-0.4, 14.6], n: [0.4, 25.4], b: -0.4, f: [6, 0], g: [-5.4, 0], a: [9.4, 18], s: 34, o: [7.8, 16.6], of: 1, r: -4 },              // 0 a proper guard, as he was taught it. The point is not still
    { h: [0, 15.2], n: [1.2, 25.4], b: -0.8, f: [4.6, 0], g: [-4.2, 0], a: [8.8, 15], s: -8, o: [7.2, 13.8], of: 1, r: -10 },              // 1 lower, and the shoulders have come down with it
    { h: [0, 15.6], n: [1.4, 26.2], b: -0.6, f: [3.8, 0], g: [-3.2, 0], a: [7.6, 13.8], s: -56, o: [2.4, 14], r: -12 },                    // 2 the point is in the grass
    { h: [0, 16], n: [0.2, 26.8], b: 0, f: [2.8, 0], g: [-2.4, 0], a: [-2.4, 12.6], s: 222, o: [3.4, 11.8], r: 0 }];                      // 3 one hand, by his side, and he looks at you
  var EASE = [0, 0.16, 0.32, 0.46], SETS = [], AT = -1, CLIPS = ['idle', 'tell_S', 'tell_G', 'tell_F'];
  function toward(p, q, w, step) {                    // a tell, on its way to how he stands. The angle of the steel and the turn of the body are the sign: they stay
    var r = {}, k; for (k in p) r[k] = p[k];
    'hnafg'.split('').forEach(function (c) { var u = c === 'a' ? w * 0.6 : w; if (p[c] && q[c]) r[c] = [p[c][0] + (q[c][0] - p[c][0]) * (c === 'a' ? 0 : u), p[c][1] + (q[c][1] - p[c][1]) * u]; });
    if (step > 1 && p.y === undefined) { r.o = step > 2 ? [3.6, 11.8] : [p.o[0] * 0.8, p.o[1] - 7]; delete r.of; delete r.fg; }      // the other hand no longer measures you
    r.r = (p.r || 0) * (1 - w) - 8 * w; return r;
  }
  function guards() {
    var d, i, c, B = G.BODY.k9, src = G.POSE.rival;
    for (i = 0; i < 4; i++) {
      B.over = { idle: [STAND[i], STAND[i]] }; CLIPS.slice(1).forEach(function (n) { B.over[n] = src[n].map(function (p) { return toward(p, STAND[i], EASE[i], i); }); });
      SETS[i] = CLIPS.map(function (n) { d = R.Art.anim('k9', n); d.pose = null; return G.posesOf('k9', n); });
    }
  }
  R.Art.karma9 = function (step) {
    var i, d; step = step < 0 ? 0 : step > 3 ? 3 : step | 0; if (step === AT) return; if (!SETS.length) guards(); AT = step;
    for (i = 0; i < 4; i++) { d = R.Art.anim('k9', CLIPS[i]); d.pose = SETS[step][i]; d.im = {}; d.gc = null; }
  };
  // he hesitates: the wind-up of a blow is held for longer, and the blow itself, when he cannot put it off any more, is as quick as ever
  function hesitate() { [['strike', 0], ['feint', 0], ['guard', 0], ['slash2', 0], ['thrust', 0]].forEach(function (q) { var d = R.Art.anim('k9', q[0]), i; if (!d || !(d.contact > 0)) return; d.dur = d.dur.slice(); d.dur[q[1]] = d.dur[q[1]] * 2.4; for (d.total = i = 0; i < d.n; i++) d.total += d.dur[i]; }); }
  var BLOW = { strike: 1, slash2: 1, thrust: 1, feint: 1, iai: 1, spincut: 1, pommel: 1, kick: 1, flurry: 1, iaidraw: 1 }, TIP = [0, 1, 0, -1, 1, 0, -1, 0], FALL = -1;
  function bell(t) { return t < 0.25 ? t * 4 : t > 1.15 ? M.max(0, (1.5 - t) / 0.35) : 1; }

  G.body('k9', {
    px: true, from: 'rival', poses: 'rival', scale: [1.42, 1.6], face: 40, shoulder: 5.8, hipw: 2.2, drop: 3.4, arm: [10.6, 10.8], leg: [13.6, 13.6], ankle: 2, blade: 33, head: [7.4, 1.3], armw: [2, 1.6, 1.5], legw: [2.4, 1.7, 1.5], bladeu: 1.7, quillon: 3, cuff: false,
    mat: { arm: sleeve, armF: sleeveF, glove: linen, gloveF: linenF, leg: hose, legF: hoseF, boot: linen, bootF: foot }, solid: [4.6, 4.2, 3.2],
    cloth: [
      { id: 'cloak', C: 15, N: 9, th: [52, 308], pin: 'neck', top: [2.4, 3.2], drop: 1.2, yoke: [4.4, 7.2, 3, 0.8], hem: [8, 9.4], len: function (th) { var b = 0.5 - 0.5 * M.cos(th * RAD); return 30 + 9 * b; }, mem: 0.05, air: 2.8, weight: 200, damp: 2, follow: 0.35, col: cloakCol, sub: 2 },
      { id: 'cape', C: 15, N: 4, th: [10, 350], pin: 'neck', top: [2.6, 3.4], drop: 0.2, yoke: [4.7, 7.6, 2.4, 0.9], hem: [6.2, 9], len: 7.6, mem: 0.08, air: 2, follow: 0.45, col: capeCol, sub: 2, solid: false },
      { id: 'skirt', C: 13, N: 6, th: [2, 358], pin: 'hip', top: [3.2, 3.8], drop: -1.2, hem: [5.6, 6.6], len: 17, mem: 0.05, air: 2, col: skirtCol, sub: 2 },
      { id: 'strip', chain: true, N: 8, len: 13, w: 1.8, ph: 1, air: 3.2, damp: 4, mem: 0.004, at: function (K, o) { o[0] = K.hand[0] * 0.6 + K.el[0] * 0.4; o[1] = K.hand[1] * 0.6 + K.el[1] * 0.4; o[2] = 6; }, col: linenCol, solid: false }],
    manner: false,                                      // the others do not breathe. He does
    over: { idle: [STAND[2], STAND[2]] },
    live: function (P, s, a) {
      var now = R.Engine && R.Engine.real !== undefined ? R.Engine.real : s.time, q, w, L, i, t; FALL = a.clip === 'arise' ? a.t - OFF : a.clip === 'bare' ? 9999 : -1;
      if (s.st9 === undefined) { s.st9 = AT; s.was = new Float32Array(36); s.look9 = -9; s.clip9 = ''; }
      if (s.clip9 !== a.clip) { if (a.clip === 'idle' && s.hit9) { s.look9 = now; s.hit9 = false; } if (BLOW[a.clip]) s.hit9 = true; else if (/^tell/.test(a.clip) || a.clip === 'hit' || a.clip === 'launch') s.hit9 = false; s.clip9 = a.clip; }
      if (s.st9 !== AT) { s.st9 = AT; if (a.clip === 'idle' || /^tell/.test(a.clip)) { for (i = 0; i < 36; i++) { s.Q[i] = s.was[i]; P[i] = s.was[i]; } s.bt = 0; s.bd = 0.5; } }      // the guard comes down slowly
      if (a.clip === 'idle') {
        t = now - s.look9; if (t >= 0 && t < 1.5 && !(s.vx > 40 || s.vx < -40)) { w = bell(t); L = G.posesOf('k9', 'lookhands')[0]; for (i = 0; i < 36; i++) P[i] += (i === 14 ? ((L[i] - P[i]) % 360 + 540) % 360 - 180 : i === 19 || i === 29 ? (w > 0.5 ? L[i] - P[i] : 0) / w : L[i] - P[i]) * w; }
        for (i = 0; i < 36; i++) s.was[i] = P[i];
        if (s.bt >= s.bd) { w = M.sin(now * 1.7) > 0.2 ? 0.8 : 0; P[3] += w; P[12] += w * 0.8; P[17] += w * 0.8; if (AT === 0) { P[14] += TIP[M.floor(now * 9) & 7] * 5; } }
      } else if (/^tell/.test(a.clip)) { for (i = 0; i < 36; i++) s.was[i] = P[i]; if (AT < 2 && a.t > 500) P[14] += TIP[M.floor(now * 9) & 7] * (AT ? 3 : 5); }
      else if (a.clip === 'laydown' && a.t > 1100 && a.t < 4000) { q = [0, 0.7, 0, -0.7, 0, 0.7][M.floor(now * 9) % 6]; P[12] += q; P[26] += q; P[17] += q * 0.6; }      // his hands shake
      else if (a.clip === 'bare') { w = M.sin(now * 1.7) > 0.2 ? 0.8 : 0; P[3] += w; P[12] += w * 0.8; P[17] += w * 0.8; }
    },
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, bare = K.clip === 'arise' || K.clip === 'bare', lay = K.clip === 'laydown' || bare, low = lay && K.hip[1] < 14.6 && K.ft[0] < 0; K.shut = K.u[3] > 0.5; if (K.shut === undefined) K.shut = false;
      C.next(); C.sheet(K.cloak, -1); C.next(); C.sheet(K.cape, -1);
      if (!near) { limb(K, B, false, 0); C.blade(K, B); }
      if (!K.off) limb(K, B, true, 0);
      if (low) { torso(K); lap(K); } else { C.next(); C.sheet(K.skirt, -1); C.leg(K, B, true); C.leg(K, B, false); torso(K); C.next(); C.sheet(K.skirt, 1); }
      if (near) limb(K, B, false, 1); if (K.off) limb(K, B, true, 1);
      C.next(); OVER = true; C.sheet(K.cloak, 2, -12); OVER = false; C.next(); C.sheet(K.cloak, 1);
      C.next(); OVER = true; C.sheet(K.cape, 2, -12); OVER = false; C.next(); C.sheet(K.cape, 1);
      head(K);
      if (K.off && !lay) limb(K, B, true, 2);
      if (near) { if (lay) limb(K, B, true, 2); C.blade(K, B); if (low && (!K.planted || K.grip[1] > 5)) under(K, true); if (!low) { C.next(); C.sheet(K.strip, 0); } limb(K, B, false, 2); }
      mask(C, K);
    }
  });
  hesitate();

  // the player's hand in 'offer': empty, the palm up, the fingers apart
  (function () {
    var A = G.BODY.ash7, d0 = A && A.draw, P = ['.t....f', '.tt.ff.', 'pppff..', 'ppppfff', '.pp....'], b = new Uint8Array(24 * 20), V = { t: WO[5], p: WO[5], f: WO[5] }; if (!d0) return;
    A.draw = function (C, K) {
      d0.call(this, C, K); if (K.clip !== 'offer' || !(K.handF[0] > 11)) return;
      var D = C.D, w = M.min(24, M.round(7 * D)), h = M.min(20, M.round(5 * D)), x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) b[y * w + x] = V[P[(y + 0.5) / h * 5 | 0].charAt((x + 0.5) / w * 7 | 0)] || 0;
      C.next(); C.stamp(b, w, h, K.handF[0] + 2.4, K.handF[1] + 0.6, 0);
    };
  })();
})(globalThis.RIVAL = globalThis.RIVAL || {});
