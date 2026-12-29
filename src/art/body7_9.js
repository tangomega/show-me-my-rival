// SHOW ME MY RIVAL - THE SPARED (k9), the Rival of the one who let all six live. No gold on him: nobody ever broke him, he was only hurt, and bound up.
// A thin tired man in a worn pale robe of the same cut as yours. Half a mask is left; behind the other half is a face, and it is about as old as you.
// Drawn on the grid that is shown (px). See ART7.md, "Bodies". Clips of his own: laydown (he puts the sword down), flinch (he takes a blow and does not lift
// his hand); and for the player: offer (the sword lowered, one hand half out).
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, WO = P7.wood, BO = P7.bone, ST = P7.steel, SN = P7.stone, OAT = R.Pal.C.bone, HUSK = R.Pal.C.parchment, BRAN = R.Pal.C.dustBrown;

  // Fifteen colours: night 0; stone 2, 3; linen that was never dyed in three tones and its shade (OAT, HUSK, BRAN, bone 4); bone 3, 5 (bandages, the mask); wood 1, 2, 4, 5 (hair, skin, a belt); steel 1, 3, 5.
  var CO = [SN[2], BRAN, HUSK, OAT, BO[4]];
  function pick(t) { return CO[t < 0 ? 0 : t > 4 ? 4 : t]; }

  // ---------------------------------------------------------------- cloth: your cloak, your cape, your skirt, longer, and washed too often
  var OVER = false, RAG = new Float32Array(129); (function () { var p = [0, 0.02, 0.09, 0.10, 0.13, 0, 0.27, 0.08, 0.31, 0, 0.44, 0.13, 0.49, 0.01, 0.63, 0.09, 0.68, 0, 0.82, 0.12, 0.87, 0, 1, 0.05], i, k = 0, u; for (i = 0; i < 129; i++) { u = i / 128; while (k + 4 < p.length && p[k + 2] < u) k += 2; RAG[i] = p[k + 1] + (p[k + 3] - p[k + 1]) * (u - p[k]) / (p[k + 2] - p[k]); } })();
  function rag(U) { return RAG[U * 128 & 127]; }
  var CLOAKF = C.folds([0, -1, 0.06, 0, 0.16, -1, 0.23, 0, 0.36, -1, 0.43, 0, 0.56, -1, 0.64, 0, 0.78, -1, 0.86, 0]), SKIRTF = C.folds([0, 0, 0.12, -1, 0.2, 0, 0.34, -1, 0.42, 0, 0.58, -1, 0.66, 0, 0.8, -1, 0.88, 0]);
  function cloakCol(U, V, T, inner) { if (V > 1 - rag(U) || inner && OVER) return 0; if (inner) return SN[2];      // two patches of another cloth
    if (U > 0.13 && U < 0.23 && V > 0.4 && V < 0.56 || U > 0.27 && U < 0.37 && V > 0.68 && V < 0.84) return BRAN; return pick(3 + (V > 0.14 ? CLOAKF(U) : 0) - (T < 0.02 ? 1 : 0)); }
  function capeCol(U, V, T, inner) { if (V > 1 - rag(U) || inner && OVER) return 0; if (inner) return SN[2]; return pick(V > 0.76 ? 2 : T > 0.3 ? 4 : 3); }
  function skirtCol(U, V, T, inner) { if (V > 1 - rag(U) * 0.8) return 0; if (inner) return SN[2]; return pick(2 + SKIRTF(U) + (T > 0.5 ? 1 : 0)); }
  function linenCol(U, V) { return V > 0.8 ? BO[3] : BO[5]; }

  // ---------------------------------------------------------------- the head, for one who looks to the right. The hood is torn and has slid down to his shoulders: hair cut with a knife, an ear, half a mask.
  // h hair, i a lock of it; s t skin and its shade; e an eye, b a brow, d the mouth; m n the mask and its shade, k the slit and the break
  var HOOD = [-4.6, 0.6, -5.8, -0.6, -6.4, 1.2, -7.6, -1.6, -7.8, -5.2, -5.4, -8.4, 1.0, -9.6, 3.8, -9.2, 1.6, -7.8, -1.6, -6.6, -3.4, -3.0], THROAT = [-2.6, -4.6, 2.4, -4.6, 2.0, -8.6, -2.4, -8.6], HL = [-7.6, -1.6, -6.4, 1.2, -5.8, -0.6, -5.8, -4.0, -7.6, -4.2], HS = [-5.4, -8.4, 1.0, -9.6, 3.8, -9.2, 1.6, -8.4, -3.2, -7.6, -6.6, -6.4], HT = [-7.4, -4.6, -9.4, -7.2, -8.0, -7.4, -8.4, -9.6, -5.6, -8.2];
  var FACE = ['...hhhhhh...', '..hhhiihhhh.', '.hhhiihhhhh.', '.hhhhmmmkhh.', 'hhhhmmmmkhsh', 'hhhhmmmmksss', 'hhssmkkmkbbs', 'hhtsmmmmkses', '.hstmmmkksss', '..ttnmmksstt', '...tnmmkddd.', '....nmksss..', '.....nktt...'], FC = { m: BO[5], n: BO[3], k: NI[0], s: WO[5], t: WO[4], e: NI[0], h: WO[1], i: WO[2], b: WO[2], d: WO[4] };
  var BARE = ['...hhhhhh...', '..hhhiihhhh.', '.hhhiihhhhh.', '.hhhhhhhhhh.', 'hhhhhsshhhsh', 'hhhhssssshss', 'hhsssbbssbbs', 'hhtssessses.', '.hstsssssts.', '..ttssssstt.', '...tssddds..', '....sssss...', '.....ttt....'];
  var AWAY = ['...hhhhhh...', '..hhhhhhhh..', '.hhhhiihhhh.', '.hhhiihhhhhh', 'hhhhhhhhhhhh', 'hhhhhhhhhhhh', 'hhhhhhhhhhhh', 'thhhhhhhhhht', '.hhhhhhhhhh.', '.hhhhhhhhhh.', '..hhthhthh..', '...tttttt...', '....tttt....'];
  var FB = new Uint8Array(24 * 30), fw = 0, fh = 0;
  function face(D, shut, far, Q) {
    var x, y, c, n = Q.length; fw = M.min(24, M.round(12 * D)); fh = M.min(30, M.round(n * D));
    for (y = 0; y < fh; y++) for (x = 0; x < fw; x++) { c = Q[M.min(n - 1, (y + 0.5) / fh * n | 0)].charAt((x + 0.5) / fw * 12 | 0); if (c === 'e' && shut) c = 't'; FB[y * fw + (far ? fw - 1 - x : x)] = c === '.' ? 0 : FC[c]; }
  }
  function flat(p, c, K, m) { C.poly(p, c, K.head[0], K.head[1], m < 0 ? -K.nr : K.nr, m); }
  function head(K) {
    var w = C.near(0, 34 + K.look), m = 1, a, c, s, x = 0.4, y = 0.3, Q = FALL >= 0 ? BARE : FACE; K.hr = C.step(K.r, 10); K.nr = C.step(K.r * 0.4, 10);
    if (w > 118 && w < 200) m = -1; else if (w < -40 || w >= 200) { m = w > -90 && w < 0 ? 1 : -1; Q = AWAY; }
    a = K.hr * RAD; c = M.cos(a); s = M.sin(a); x *= m; C.next(); flat(HT, HUSK, K, m); flat(THROAT, WO[4], K, m); C.next(); face(C.D, K.shut, m < 0, Q); C.stamp(FB, fw, fh, K.head[0] + x * c - y * s, K.head[1] + x * s + y * c, K.hr);
    C.next(); flat(HOOD, OAT, K, m); flat(HS, HUSK, K, m); flat(HL, BO[4], K, m);
  }

  // ---------------------------------------------------------------- the body: thin, a dark shirt, linen where he was hurt
  var sleeve = mat([BRAN, HUSK, OAT], 0, 3), sleeveF = mat([SN[2], BRAN, BRAN], 0, 3), linen = mat([BO[3], BO[5], BO[5]], 0, 3), linenF = mat([HUSK, BO[3], BO[3]], 0, 3), palm = mat([WO[4], WO[5], WO[5]], 0, 3), palmF = mat([WO[4], WO[4], WO[5]], 0, 3);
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
  function lap(K) { var x = K.hip[0], y = 11.9; C.next(); C.poly([-14.6, -11.6, -14, -8.8, -11, -8.6, -8, -9, -8, -11.6], WO[4], x, y, 0); C.next(); C.poly(LAP, HUSK, x, y, 0); C.poly(LAPD, BRAN, x, y, 0); C.poly(LAPF, SN[2], x, y, 0); C.poly(LAPL, OAT, x, y, 0); }
  // a hand under the steel, not around it: the palm, and the thumb over the edge
  function under(K, far) { var h = far ? K.handF : K.hand, c = far ? WO[4] : WO[5]; C.next(); C.poly([-2, 0.4, -2, -1.6, 2.2, -1.6, 2.2, 0.4], c, h[0], h[1], 0); }

  // the mask, off: five drawings, turning over once, and then it lies by the hilt and looks up
  var HALF = [-2.6, 4, 1.4, 4, 2.2, 1.6, 0.8, 0.4, 1.6, -1.6, 0, -4.4, -2, -3], DROP = [[8, 41, 0], [10, 36, 30], [12, 27, 80], [14, 15, 130], [17, 2, 190], [19, -4, 160]];
  function mask(C, K) { var q; if (FALL < 0) return; if (LIE !== null) { C.next(); C.stamp(LYING(C.D), M.round(7 * C.D), M.round(4 * C.D), LIE - 9.4, -2.4, 0); return; } q = FALL > 700 ? null : DROP[M.min(5, FALL / 75 | 0)]; C.next(); if (q && q !== DROP[5]) C.poly(HALF, BO[5], q[0], q[1], q[2]); else C.stamp(LYING(C.D), M.round(7 * C.D), M.round(4 * C.D), 19, -2.4, 0); }
  var LB = new Uint8Array(200), LQ = ['..mmm..', '.mmmmmm', 'mmmmmmn', '.mmmnn.'];
  function LYING(D) { var w = M.round(7 * D), h = M.round(4 * D), x, y, c; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { c = LQ[M.min(3, y / D | 0)].charAt(M.min(6, x / D | 0)); LB[y * w + x] = c === '.' ? 0 : FC[c]; } return LB; }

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
  R.Art.laid9 = function (a) { return a.clip === 'laydown' && a.t > 4300 || LAY[a.clip] > 0; };      // the sword lies in the grass
  // after a blow: what have you done
  G.clip('lookhands', [1000], { quiet: true }); G.POSE.rival.lookhands = [{ h: [0, 15.4], n: [1, 25.6], b: -0.6, f: [4, 0], g: [-3.4, 0], a: [5, 14.6], s: -78, o: [9.4, 18], of: 1, fg: 1, r: -26 }];
  G.clip('flinch', [60, 160, 260, 320], { fast: 0.03, quiet: true });                          // he saw it, and let it come
  G.POSE.rival.flinch = [
    { h: [0.6, 15.2], n: [-2.6, 26], b: 1.6, f: [5, 0], g: [-4, 0], a: [5, 13], s: -74, o: [3, 17], of: 1, r: 14, u: [0, 0, 0, 1] },
    { h: [-0.6, 14], n: [-1.6, 24.4], b: 0.2, f: [5, 0], g: [-6, 0], a: [5, 12], s: -76, o: [2.4, 18], of: 1, r: -16, u: [0, 0, 0, 1] },
    { h: [-0.6, 14.2], n: [0.8, 24.6], b: -0.8, f: [5, 0], g: [-6, 0], a: [6, 12.4], s: -72, o: [2.4, 17.4], of: 1, r: -22, u: [0, 0, 0, 1] },
    { h: [0, 15.4], n: [0.8, 26.2], b: -0.5, f: [4, 0], g: [-3.4, 0], a: [7, 13.6], s: -62, o: [3, 15], of: 1, r: -10 }];
  // The player answers. First the own sword: upright before you, then its point goes into the grass and it sinks, and you let go of it. Only then the hand
  G.clip('offer', [300, 220, 340, 300, 420, 1400], { fast: 0.16, quiet: true }); G.POSE.rival.offer = G.POSE.rival.idle;
  var LEFT = { h: [0, 10.4], n: [1, 19], b: -0.3, f: [4.4, 0], g: [-4.2, 0], s: -90, w: [-13, 9.6], l: 9 };
  G.POSE.player.offer = [
    { h: [-0.2, 10.4], n: [0, 19], b: -0.2, f: [4.6, 0], g: [-4.4, 0], a: [-8.6, 13], s: -90, w: [-11.6, 14.6], l: 12, o: [3, 9], of: 1, r: -4 },
    on(LEFT, { h: [-0.6, 9.8], n: [-0.6, 18.2], a: [-10.6, 11], w: [-13, 11.6], l: 11, o: [3, 9], of: 1, r: -10 }),
    on(LEFT, { h: [-0.8, 9.4], n: [-0.8, 17.8], a: [-10.8, 9.8], o: [3, 8.6], of: 1, r: -12 }),
    on(LEFT, { h: [-1, 8], n: [0.8, 16.2], b: -0.5, f: [5, 0], g: [-7, 0.8], a: [1, 9], o: [4, 9.4], of: 1, r: -8 }),
    on(LEFT, { h: [-1.6, 5.8], n: [0.8, 14], b: -0.4, f: [5, 0], g: [-8.6, 0], a: [3.8, 8], o: [9.6, 13.4], of: 1, r: 2 }),      // on one knee
    on(LEFT, { h: [-1.6, 5.8], n: [1, 14.2], b: -0.3, f: [5, 0], g: [-8.6, 0], a: [3.8, 8], o: [12.5, 17.7], of: 1, r: 9 })];
  // where it stands in the grass, from him: it stays there, whatever he does then
  R.Art.sunk9 = function (a) { var t = a.clip; return t === 'offer' && a.t > 400 || t === 'taken9' || t === 'raise9' && a.t > STUCK ? -17.2 - (a.x9 === undefined || t === 'offer' ? 0 : (a.flip ? -1 : 1) * (a.x - a.x9)) : 0; };

  // ================================================================ the last picture of the whole way: the hand is taken (src/scenes/_meet9.js plays it)
  //  doubt9            4  he looks at the hand; his own starts, stops, and sinks
  //  come9             4  he comes to it, 40 from you: play it with the seconds of the way. His feet are set down by live, wherever he goes (tread), and the sword stays where it lies
  //  given9 / taken9  11  D 40, he pulls you up: 1 HANDS, 2 held, 3 4 weight, 5 6 up, a foot, too far and caught, 8 stand, 9 10 for ever
  //  raise9 / raised9 13  D 37, you pull him up: 1 2 he doubts, 3 HANDS, 4 held, 5 6 he does not move, 7 he helps with a foot, 8 he is up and you go over, 9 caught, 10 stand, 11 12 for ever
  // Rows in game units, x from where each stood at the first drawing; H: the two hands, from the player. What a row does not name stays as it was. A row of the pair may be further on than the actor (x9): see moved
  var LAY = { arise: 2, bare: 2, doubt9: 2, come9: 2, given9: 2, raised9: 1 }, PAIR = { given9: 1, taken9: 1, raise9: 1, raised9: 1 }, LIE = null, HELD = false, OPEN = false, GOAL = [0, 0], STUCK = 1800, ONE = [0, 0], HIS = null;
  function rows(L, sx, sy, D, H) {
    var o = {}; return L.map(function (q, i) {
      var r = {}, k; for (k in o) r[k] = o[k]; q.replace(/([a-z]+)([-.\d,]+)/g, function (_, k, v) { v = v.split(',').map(Number); r[k] = v.length < 2 ? v[0] : [v[0] / sx, v[1] / sy]; }); o = on(r);
      if (H[i]) r.o = [(D ? D - H[i][0] : H[i][0]) / sx, H[i][1] / sy]; return r;
    });
  }
  function pair(he, you, dur, from, D, H, V, P) {
    var q = { loop: true, loopFrom: from, fast: 0.12, quiet: true }; G.clip(he, dur, q); G.clip(you, dur, q); G.POSE.rival[he] = rows(V, 1.42, 1.6, D, H); G.POSE.player[you] = rows(P, 1.32, 1.42, 0, H); G.POSE.player[he] = G.POSE.player.offer; G.POSE.rival[you] = G.POSE.rival.bare;
  }
  G.clip('doubt9', [300, 260, 160, 300], { fast: 0.16, quiet: true }); G.clip('come9', [250, 250, 250, 250], { fast: 0.16, quiet: true });
  G.POSE.rival.doubt9 = [
    on(GRASS, UP, { n: [0.8, 26.8], a: [3.6, 11.4], o: [4.6, 11.6], of: 1, r: -14 }),
    on(GRASS, UP, { h: [0.4, 15.9], n: [2, 26.3], a: [3, 11.4], o: [10, 16], of: 1, fg: 1, r: -18 }),
    on(GRASS, UP, { h: [0.2, 16], n: [1, 26.8], a: [3, 11.4], o: [8, 14.4], of: 1, fg: 1, r: -16 }),
    on(GRASS, UP, { h: [-0.2, 16], n: [0.2, 27], a: [3, 11.4], o: [6.4, 12.6], of: 1, r: -4 })];
  G.POSE.rival.come9 = [
    on(GRASS, UP, { h: [0.6, 15.5], n: [2.4, 26], b: -0.3, a: [1.6, 11.6], o: [6.8, 13], of: 1, r: -8 }),
    on(GRASS, UP, { h: [0.6, 15.2], n: [3, 25.4], b: -0.4, a: [-1.6, 12], o: [8.4, 14.4], of: 1, r: -10 }),
    on(GRASS, UP, { h: [0.4, 14.3], n: [4, 24.2], b: -0.5, a: [-2.6, 12.4], o: [8.6, 15], of: 1, fg: 1, r: -14 }),
    on(GRASS, UP, { h: [-0.6, 14], n: [4.8, 23.4], b: -0.6, a: [-2.2, 12.6], o: [8, 15.6], of: 1, fg: 1, r: -20 })];
  G.POSE.player.come9 = [
    { h: [0, 10.4], n: [1.2, 19.2], b: -0.2, f: [0, 0], g: [0, 0], a: [-3.4, 9.4], s: 210, o: [3.4, 9.8], r: -2 }, { h: [0.2, 10], n: [1.6, 18.8], b: -0.2, f: [0, 0], g: [0, 0], a: [-4.4, 9.6], s: 207, o: [4.6, 10], r: 0 },
    { h: [0.2, 10.1], n: [1.6, 18.9], b: -0.2, f: [0, 0], g: [0, 0], a: [-3.2, 9.4], s: 211, o: [3.6, 9.8], r: 2 }, { h: [0, 10.4], n: [1.2, 19.4], b: 0, f: [0, 0], g: [0, 0], a: [-3.6, 9.4], s: 212, o: [4.6, 11], of: 1, r: 4 }];
  pair('given9', 'taken9', [180, 80, 420, 280, 300, 300, 200, 340, 460, 1200, 1200], 9, 40,
    [0, [17, 25.6], [17, 25.6], [19, 25.8], [25.2, 26.8], [27.4, 25], [28.6, 24.6], [28.8, 24], [27.4, 27.8], [27.4, 27.6], [27.4, 27.6]],
    ['h-2.4,22.6n7,37b-.6f3,0g-9,0a-3,20s180w28.4,1.6o11.4,25of1fg1r-22', 'h-2.8,22.2n7.2,36.4fg0', '', 'h-6.2,20n-3,36.4b.2a-6,19r-14', 'h-8.6,19n-9,35.6b.8g-15,0a-13,20r-2', 'h-9,21n-9,38b.6a4,27r-8', 'h-3.4,22.8n5.6,39.4b-.4a22,20.4y-60t60r-20', 'h-3.4,23n5,39.2a22.4,20', 'h-2.6,25.2n-2,42.2b-.1f1.6,0g-7.6,0a-1,18y0t0r-14', 'n-2,41.4', 'n-2,42.4'],
    ['h-2,8.2n1.4,20.2b-.3f6.6,0g-11.4,0a5,11.4s-90w-17.2,13.6l9of1r12', '', '', 'h.4,8.6n5.4,20.6b-.7r12', 'h5,10.2n11.2,21.8b-1g-6.6,2.4a3,13r10', 'h8.6,13.6n12.8,26.2b-.8g3,4.5a2,15r6', 'h12.6,14.8n16.8,27.8b-.8g18.5,0a22,17r8', 'h12.8,14.6n16.4,27.4r14', 'h13,16n14.2,29b.1a10.6,14r12', 'n14.2,28.4', 'n14.2,29.2']);
  G.POSE.player.taken9[0].o = [12.6, 17.8];
  pair('raised9', 'raise9', [360, 300, 300, 120, 420, 320, 280, 320, 300, 300, 460, 1200, 1200], 11, 37,
    [0, 0, 0, [16.6, 22], [16.6, 22], [11, 22], [8.4, 22], [9, 24], [6.8, 26], [13, 26], [13.8, 27.8], [13.8, 27.6], [13.8, 27.6]],
    ['h-4.3,12.5n-.8,30.7b-.2f-11.4,0g-13.6,0a5.7,12.2s180w28.4,1.6o7.1,11.8of1r2', 'n.4,30.6o12,18.6fg1r6', 'n-.4,30.8o9,15r-10', 'n1.6,30.4fg0r8', '', 'h-3.6,12.6n5.4,29.8r2', 'h-2.4,14.6n7,31b-.8f9,0', 'h3,19.5n8.5,35b-.9g-9,1a9,20', 'h6.4,24n10,40b-.3g3,0a13,27r-14', 'h7.4,23n14.4,39.4b-.4f15,0g3,0a30,20.6y-60t60r-20', 'h8.2,25.2n8.8,42.2b-.1f12.4,0a10,18y0t0r-14', 'n8.8,41.4', 'n8.8,42.4'],
    ['h-.5,15.4n1,28.2b.2f1.4,0g-6.6,0a-4.8,13.4s212o8,17.4of1r-4', 'h.4,14.6n3.2,26.8b-.4f4.6,0o13.4,21r-2', '', '', '', 'h-5,14.2n-8.4,26.6b.6g-9,0a-10,14r6', 'h-7.4,13.4n-12.4,24.8b1g-11,0a-15.6,14.4s-90w-17.2,13.6l9r12', 'h-7,13.8n-11.6,25.4', 'h-7,13.6n-14,24.8b1.2f7.6,5.6a-15,28fg1r26', 'h-2,14.6n-2.6,27.4b.2f5,0a4,17fg0r16', 'h-1,16n.4,29b.1a-3.4,14g-7,0r12', 'n.4,28.4', 'n.4,29.2']);
  // The drawings of a pair do not know that the actor goes on (his shadow, the sun and the eye go with him): what they put into the world stays there, to the pixel
  function off9(a, x) { return (a.flip ? -1 : 1) * (M.round(x * C.D) - M.round(a.x * C.D)) / C.D; }
  function moved(P, a, s) {
    var i, j, u, t = a.t, d = a.def, L = G.posesOf(a.who, a.clip), e; for (i = 0; i < d.n - 2 && t >= d.dur[i]; i++) t -= d.dur[i];
    for (j = 5; j < 8; j += 2) { u = L[i + 1][j] - L[i][j]; if (u > 1 || u < -1) { t = (P[j] - L[i][j]) / u; if (t > 0 && t < 1) P[j + 1] += M.sqrt(M.sin(t * M.PI)) * M.min(4, M.abs(u) * 0.4 + 0.6); } }      // a foot that goes elsewhere is lifted
    e = a.x9 === undefined ? a.x : a.x9; if (a.who === 'k9') HIS = s; else { ONE[0] = e + (a.flip ? -1 : 1) * P[16]; ONE[1] = P[17]; if (HIS) HIS.d = 0; } GOAL[0] = off9(a, ONE[0]); GOAL[1] = ONE[1]; e = off9(a, e); if (e) for (i = 0; i < 7; i++) P[MOVE[i]] += e;      // one hand for both, yours, which is drawn first; and when a slow machine leaves out a drawing it leaves out both (HIS.d = 0: draw again)
  }
  // the last pixel of a stretched arm: the hand is where the other hand is
  function stretch(K) { var x = M.round(GOAL[0] * C.D) / C.D, y = M.round(GOAL[1] * C.D) / C.D; if (PAIR[K.clip] && M.abs(x - K.handF[0]) + M.abs(y - K.handF[1]) < 3) { K.handF[0] = x; K.handF[1] = y; } }
  var MOVE = [0, 2, 5, 7, 11, 16, 25];
  // the way to the other one, a.way9 = [from, to, steps, his feet from him: near, far, and at the end: near, far, how high]: a foot is where it is by how far he has come, and between two steps it is nowhere else
  function tread(P, a) {
    var w = a.way9, L = w[1] - w[0], n = w[2], p = L ? (a.x - w[0]) / L * n : n, e = a.flip ? -1 : 1, i, v, q, x = [w[0] + e * w[3], w[0] + e * w[4]], y = [0, 0];
    for (i = 0; i <= n; i++) { q = n - 1 - i & 1; v = i === 0 ? p * 2 : i === n ? (p - n + 0.5) * 2 : p - i + 0.5; if (v <= 0) break; v = M.min(1, v); y[q] = M.sqrt(M.abs(M.sin(v * M.PI))) * w[7] * (i === n ? 0.4 : 1); x[q] += (w[0] + L * M.min(1, (i + 1) / n) + (i > n - 2 ? e * w[5 + q] : 0) - x[q]) * v * v * (3 - 2 * v); }
    for (i = 0; i < 2; i++) { P[5 + i * 2] = off9(a, x[i]); P[6 + i * 2] = y[i]; }
  }
  function lies(P, a, s) {                                // the sword and the mask: where he put them down
    var n = a.clip, k = LAY[n]; HELD = n === 'given9' && a.t > 180 || n === 'raised9' && a.t > 960; if (n === 'come9' && a.way9) tread(P, a); if (PAIR[n]) moved(P, a, s);
    if (n === 'laydown' || n === 'arise' || n === 'bare') a.lie9 = a.x; LIE = k && a.lie9 !== undefined && n !== 'arise' && n !== 'bare' ? off9(a, a.lie9) + 28.4 : null; if (LIE !== null) LIE = M.round(LIE * C.D) / C.D;
  }
  R.Art.joined9 = function (a) { return a.clip === 'given9' ? a.t / 1000 - 0.18 : a.clip === 'raised9' ? a.t / 1000 - 0.96 : -1; };      // how long their hands have been one
  // two hands, each round the other's wrist: v his, with the fingers down over yours, p yours
  var CLASP = ['.ppkvvvv.', 'pppkvvvvv', 'ppkvvvvvv', 'pkvkvkvvv', '.kvkvkvv.'], CB = new Uint8Array(24 * 20);
  function clasp(K) {
    var D = C.D, w = M.min(24, M.round(9 * D)), h = M.min(20, M.round(5 * D)), x, y, c; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { c = CLASP[(y + 0.5) / h * 5 | 0].charAt((x + 0.5) / w * 9 | 0); CB[y * w + x] = c === 'v' ? WO[5] : c === 'p' ? WO[4] : c === 'k' ? WO[2] : 0; }
    C.next(); C.stamp(CB, w, h, K.handF[0], K.handF[1], C.step(M.atan2(K.handF[1] - K.elF[1], K.handF[0] - K.elF[0]) / RAD, 15));
  }

  // ---------------------------------------------------------------- his guard, step by step
  var STAND = [
    { h: [-0.4, 14.6], n: [0.4, 25.4], b: -0.4, f: [6, 0], g: [-5.4, 0], a: [9.4, 18], s: 34, o: [7.8, 16.6], of: 1, r: -4 },              // 0 a proper guard, as he was taught it. The point is not still
    { h: [0, 15.2], n: [1.2, 25.4], b: -0.8, f: [4.6, 0], g: [-4.2, 0], a: [8.8, 15], s: -8, o: [7.2, 13.8], of: 1, r: -10 },              // 1 lower, and the shoulders have come down with it
    { h: [0, 15.6], n: [1.4, 26.2], b: -0.6, f: [3.8, 0], g: [-3.2, 0], a: [7.6, 13.8], s: -56, o: [2.4, 14], r: -12 },                    // 2 the point is in the grass
    { h: [0, 16], n: [0.2, 26.8], b: 0, f: [2.8, 0], g: [-2.4, 0], a: [-2.4, 12.6], s: 222, o: [3.4, 11.8], r: 0 }];                      // 3 one hand, by his side, and he looks at you
  // The three threats, for each step: the way of the steel is the sign and stays (S up and back over him, G upright before him, F straight out behind him); everything round it lets go
  var TELL = [{                                                                           // 0 as the book has it: wide, low, the other hand measures you
    S: { h: [-2.2, 14.6], n: [-3, 26.2], b: 1.2, f: [8.6, 0], g: [-7.6, 0], a: [-4.6, 38.8], s: 160, o: [12.6, 30], fg: 1, r: 4 },
    G: { h: [0, 10.4], n: [1.4, 20.6], b: -0.6, f: [10.6, 0], g: [-10.6, 0], a: [10, 13.6], s: 90, o: [10.4, 22], of: 1, r: -7 },
    F: { h: [-1, 12.4], n: [0, 23.8], b: 0.5, f: [10, 0], g: [-11, 0], a: [-13, 20.6], s: 180, o: [8, 25], r: 0 } }, {      // 1 both hands on it, the knees nearly straight, the chin down
    S: { h: [-0.6, 14.8], n: [-0.4, 25.4], b: -0.2, f: [5.4, 0], g: [-4.8, 0], a: [-1, 36.4], s: 146, o: [0.8, 35], r: -10 },
    G: { h: [0, 13.4], n: [1.6, 23.6], b: -0.8, f: [5.6, 0], g: [-5.4, 0], a: [9.4, 15], s: 90, o: [9.8, 17], of: 1, r: -14 },
    F: { h: [-0.4, 14.4], n: [1, 25], b: -0.6, f: [5.6, 0], g: [-5.6, 0], a: [-11.6, 16.6], s: 180, o: [2.6, 15], of: 1, r: -14 } }, {      // 2 it lies on his shoulder, or he holds it as one holds something for somebody; the other hand is open
    S: { h: [0, 15.6], n: [0.8, 26.4], b: -0.4, f: [3.8, 0], g: [-3.2, 0], a: [3.4, 27.4], s: 135, o: [7, 13.6], of: 1, fg: 1, r: -8 },
    G: { h: [0, 15.6], n: [1, 26.4], b: -0.4, f: [3.8, 0], g: [-3.2, 0], a: [9.6, 16.6], s: 90, o: [6.6, 12.4], of: 1, fg: 1, r: -10 },
    F: { h: [0, 15.6], n: [1, 26.4], b: -0.4, f: [3.8, 0], g: [-3.2, 0], a: [-9.4, 14.6], s: 180, o: [8.6, 15.4], of: 1, fg: 1, r: -8 } }, {      // 3 only the hand moves. He stands as he stood, and looks at you
    S: { h: [0, 16], n: [0.2, 26.8], b: 0, f: [2.8, 0], g: [-2.4, 0], a: [-7.4, 20], s: 117, o: [3.4, 11.8], r: 0 },
    G: { h: [0, 16], n: [0.2, 26.8], b: 0, f: [2.8, 0], g: [-2.4, 0], a: [7.4, 12.4], s: 90, o: [3.4, 11.8], r: 0 },
    F: { h: [0, 16], n: [0.2, 26.8], b: 0, f: [2.8, 0], g: [-2.4, 0], a: [-6.4, 12], s: 180, o: [3.4, 11.8], r: 0 } }];
  var SETS = [], AT = -1, CLIPS = ['idle', 'tell_S', 'tell_G', 'tell_F'];
  function toward(p, q, u) {                          // u of the way from how he stands to the threat
    var o = {}, k, d; for (k in q) o[k] = q[k]; for (k in q) if (p[k] !== undefined) { if (q[k].length) o[k] = [p[k][0] + (q[k][0] - p[k][0]) * u, p[k][1] + (q[k][1] - p[k][1]) * u]; else if (k === 's') { d = ((q.s - p.s) % 360 + 540) % 360 - 180; o.s = p.s + d * u; } else if (k !== 'of') o[k] = p[k] + (q[k] - p[k]) * u; }
    return o;
  }
  function guards() {                                 // (no list of anybody else's may come between: poses7.js keeps one for each body)
    var d, i, B = G.BODY.k9, own = G.OWN && G.OWN.k9, kept = {}; if (own) CLIPS.forEach(function (n) { kept[n] = own[n]; delete own[n]; });
    for (i = 0; i < 4; i++) {
      B.over = { idle: [STAND[i], STAND[i]] }; ['S', 'G', 'F'].forEach(function (c) { var q = TELL[i][c]; B.over['tell_' + c] = [toward(STAND[i], q, 0.3), toward(STAND[i], q, 0.8), q, q, q]; });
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
      var now = R.Engine && R.Engine.real !== undefined ? R.Engine.real : s.time, q, w, L, i, t; FALL = a.clip === 'arise' ? a.t - OFF : LAY[a.clip] > 1 ? 9999 : -1; lies(P, a, s);
      if (s.st9 === undefined) { s.st9 = AT; s.was = new Float32Array(36); s.look9 = -9; s.clip9 = ''; }
      if (s.clip9 !== a.clip) { if (a.clip === 'idle' && s.hit9) { s.look9 = now; s.hit9 = false; } if (BLOW[a.clip]) s.hit9 = true; else if (/^tell/.test(a.clip) || a.clip === 'hit' || a.clip === 'launch') s.hit9 = false; s.clip9 = a.clip; }
      if (s.st9 !== AT) { s.st9 = AT; if (a.clip === 'idle' || /^tell/.test(a.clip)) { for (i = 0; i < 36; i++) { s.Q[i] = s.was[i]; P[i] = s.was[i]; } s.bt = 0; s.bd = 0.5; } }      // the guard comes down slowly
      if (a.clip === 'idle') {
        t = now - s.look9; if (t >= 0 && t < 1.5 && !(s.vx > 40 || s.vx < -40)) { w = bell(t); L = G.posesOf('k9', 'lookhands')[0]; for (i = 0; i < 36; i++) P[i] += (i === 14 ? ((L[i] - P[i]) % 360 + 540) % 360 - 180 : i === 19 || i === 29 ? (w > 0.5 ? L[i] - P[i] : 0) / w : L[i] - P[i]) * w; }
        for (i = 0; i < 36; i++) s.was[i] = P[i];
        if (s.bt >= s.bd) { w = M.sin(now * 1.7) > 0.2 ? 0.8 : 0; P[3] += w; P[12] += w * 0.8; P[17] += w * 0.8; if (AT === 0) { P[14] += TIP[M.floor(now * 9) & 7] * 5; } }
      } else if (/^tell/.test(a.clip)) { for (i = 0; i < 36; i++) s.was[i] = P[i]; if (AT < 2 && a.t > 500) P[14] += TIP[M.floor(now * 9) & 7] * (AT ? 3 : 5); }
      else if (a.clip === 'laydown' && a.t > 1100 && a.t < 4000) { q = [0, 0.7, 0, -0.7, 0, 0.7][M.floor(now * 9) % 6]; P[12] += q; P[26] += q; P[17] += q * 0.6; }      // his hands shake
      else if (a.clip === 'bare' || a.clip === 'doubt9') { w = M.sin(now * 1.7) > 0.2 ? 0.8 : 0; P[3] += w; P[12] += w * 0.8; P[17] += w * 0.8; }
    },
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, bare = K.clip === 'arise' || K.clip === 'bare', lay = K.clip === 'laydown' || bare, low = (lay || K.clip === 'raised9') && K.hip[1] < 14.6 && K.ft[0] < 0; if (LIE !== null) { K.grip[0] = LIE; K.grip[1] = M.round(1.6 * C.D) / C.D; K.tip[0] = LIE - K.L; K.tip[1] = K.grip[1]; } stretch(K); K.shut = K.u[3] > 0.5; if (K.shut === undefined) K.shut = false;
      C.next(); C.sheet(K.cloak, -1); C.next(); C.sheet(K.cape, -1);
      if (!near) { limb(K, B, false, 0); C.blade(K, B); }
      if (!K.off) limb(K, B, true, 0);
      if (low) { torso(K); lap(K); } else { C.next(); C.sheet(K.skirt, -1); C.leg(K, B, true); C.leg(K, B, false); torso(K); C.next(); C.sheet(K.skirt, 1); }
      if (near) limb(K, B, false, 1); if (K.off) limb(K, B, true, 1);
      C.next(); OVER = true; C.sheet(K.cloak, 2, -12); OVER = false; C.next(); C.sheet(K.cloak, 1);
      C.next(); OVER = true; C.sheet(K.cape, 2, -12); OVER = false; C.next(); C.sheet(K.cape, 1);
      head(K);
      if (K.off && !lay) limb(K, B, true, 2); if (HELD) clasp(K);
      if (near) { if (lay) limb(K, B, true, 2); C.blade(K, B); if (low && (!K.planted || K.grip[1] > 5)) under(K, true); if (!low && !HELD) { C.next(); C.sheet(K.strip, 0); } limb(K, B, false, 2); }
      mask(C, K);
    }
  });
  hesitate();

  // the player's hand in 'offer': empty, the palm up, the fingers apart
  (function () {
    var A = G.BODY.ash7, d0 = A && A.draw, l0 = A && A.live, P = ['.t....f', '.tt.ff.', 'pppff..', 'ppppfff', '.pp....'], b = new Uint8Array(24 * 20), V = { t: WO[5], p: WO[5], f: WO[5] }; if (!d0) return; A.live = function (P, s, a) { l0.call(this, P, s, a); OPEN = a.clip === 'offer' || a.clip === 'taken9' && a.t < 180 || a.clip === 'raise9' && a.t < 960; if (a.clip === 'come9' && a.way9) tread(P, a); if (PAIR[a.clip]) moved(P, a, s); };
    A.draw = function (C, K) {
      stretch(K); d0.call(this, C, K); if (!OPEN || !(K.handF[0] > 11)) return;
      var D = C.D, w = M.min(24, M.round(7 * D)), h = M.min(20, M.round(5 * D)), x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) b[y * w + x] = V[P[(y + 0.5) / h * 5 | 0].charAt((x + 0.5) / w * 7 | 0)] || 0;
      C.next(); C.stamp(b, w, h, K.handF[0] + 2.4, K.handF[1] + 0.6, 0);
    };
  })();
  // He has been tired for a long time. He sits down in the air, he sits down on the ground, and since he is there he lies down. An elbow. A breath. A knee, and the sword to lean on. A breath. Then he stands, on the sword, like an old man on a stick
  var LAID = { h: [0, 3.2], n: [-11, 4.8], b: 0.2, f: [12, 0], g: [15, 0], a: [0, 1.6], s: 0, o: [-3.6, 6.6], of: 1, r: 82, u: [0, 0, 0, 1] };
  G.fall('k9', {
    launch: [
      { h: [-7, 15], n: [1, 21.6], b: -4, f: [8, 5], g: [4, 2], a: [13, 20], s: -14, o: [12, 14.6], of: 1, fg: 1, r: -50, q: [1.4, -1] },
      { h: [-7, 16.6], n: [-1, 25.6], b: -3.4, f: [6, 10], g: [3, 6], a: [9, 17], s: -40, o: [5, 16], of: 1, r: -40, u: [0, 0, 0, 1] },
      { h: [-5, 16], n: [-4, 26.4], b: -2.6, f: [8, 11], g: [5, 7], a: [7, 17], s: -46, o: [2, 15], of: 1, r: -30, u: [0, 0, 0, 1] },
      { h: [-3, 13], n: [-6, 23.6], b: -1.8, f: [10, 9], g: [7, 5], a: [6, 14], s: -36, o: [-6, 14], r: -20, u: [0, 0, 0, 1] },
      { h: [-2, 8.6], n: [-6.6, 18.8], b: -1.6, f: [12, 5], g: [9, 2], a: [6, 10], s: -20, o: [-12, 8], fg: 1, r: -14, u: [0, 0, 0, 1] }],
    tumble: [
      { h: [-1, 3.4], n: [-4, 13], b: -3, f: [12, 2], g: [10, 0], a: [7, 5], s: -6, o: [-12, 1], fg: 1, r: -34, u: [0, 0, 0, 1] },
      { h: [-0.6, 3.4], n: [-8, 11.6], b: -1, f: [12, 0], g: [11, 0], a: [4, 3], s: 0, o: [-15, 1], fg: 1, r: 6, u: [0, 0, 0, 1] },
      { h: [0, 3.2], n: [-10.4, 7], b: -1, f: [12, 0], g: [13, 0], a: [2, 2], s: 0, o: [-16, 1], r: 44, u: [0, 0, 0, 1] },
      { h: [0, 3], n: [-11, 4.6], b: 0, f: [12, 0], g: [15, 0], a: [0, 1.6], s: 0, o: [-8, 9], of: 1, r: 90, u: [0, 0, 0, 1] }, LAID],
    rise: [LAID,
      { h: [-0.4, 3.2], n: [-9.4, 9], b: -1.6, f: [8, 0], g: [13, 0], a: [0, 2.6], s: 0, o: [-14.6, 0.8], r: -4, u: [0, 0, 0, 1] },
      { h: [-0.4, 3.2], n: [-9, 9.8], b: -0.6, f: [8, 0], g: [13, 0], a: [0, 2.8], s: 0, o: [-14.6, 0.8], r: -26 },
      { h: [-3, 6.4], n: [3.4, 14.6], b: -2.6, f: [6, 0], g: [-11, 0], a: [11.6, 14.6], s: -90, l: 14.6, o: [10.6, 13], of: 1, r: -34, u: [0, 0, 0, 1] },
      { h: [-3, 6.6], n: [2.4, 15.8], b: -1.8, f: [6, 0], g: [-11, 0], a: [11.4, 14.8], s: -90, l: 14.8, o: [10.4, 13.4], of: 1, r: -12, u: [0, 0, 0, 1] },
      { h: [-1.4, 12.4], n: [5.4, 21.4], b: -2.4, f: [6, 0], g: [-5, 0], a: [11.4, 16.6], s: -90, l: 16.6, o: [10.6, 15], of: 1, r: -30 },
      { h: [0, 15.4], n: [1.6, 26], b: -0.7, f: [4, 0], g: [-3.4, 0], a: [8.4, 14.4], s: -62, o: [4, 14], of: 1, r: -12 }]
  }, { tumble: [70, 80, 60, 60, 90], rise: [80, 140, 140, 150, 130, 140, 120] }, { tumble: [0.4, 0.4, 0.2, 0.4, 0], rise: [0.3, 0.4, 0.3, 0.5, 0.3, 0.45, 0] });
})(globalThis.RIVAL = globalThis.RIVAL || {});
