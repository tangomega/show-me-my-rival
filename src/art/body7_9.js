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
  var FB = new Uint8Array(24 * 30), fw = 0, fh = 0;
  function face(D, shut, far) {
    var x, y, c; fw = M.min(24, M.round(8 * D)); fh = M.min(30, M.round(10 * D));
    for (y = 0; y < fh; y++) for (x = 0; x < fw; x++) { c = FACE[(y + 0.5) / fh * 10 | 0].charAt((x + 0.5) / fw * 8 | 0); if (c === 'e' && shut) c = 't'; FB[y * fw + (far ? fw - 1 - x : x)] = c === '.' ? 0 : FC[c]; }
  }
  function flat(p, c, K, m) { C.poly(p, c, K.head[0], K.head[1], m < 0 ? -K.hr : K.hr, m); }
  function head(K) {
    var w = C.near(0, 34 + K.look), m = 1, a, c, s, x = 1.7, y = -0.9; K.hr = C.step(K.r, 10); C.next();
    if (w > 118 && w < 200) m = -1; else if (w < -40 || w >= 200) { m = w > -90 && w < 0 ? 1 : -1; flat(BACK, BO[3], K, m); flat(BS, BO[2], K, m); return; }
    if (m < 0) { a = K.hr; K.hr = a; } flat(HOOD, BO[3], K, m); flat(HS, BO[2], K, m); flat(HL, BO[4], K, m);
    face(C.D, K.shut, m < 0); a = K.hr * RAD; c = M.cos(a); s = M.sin(a); x *= m; C.next(); C.stamp(FB, fw, fh, K.head[0] + x * c - y * s, K.head[1] + x * s + y * c, K.hr);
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

  // ---------------------------------------------------------------- what he does when nobody asks him to fight
  G.clip('laydown', [420, 520, 620, 900, 2200, 700, 1200], { fast: 0.16, quiet: true });      // stands, one knee, both; the sword lies on his two hands; down (4, held, trembling); it is in the grass; he looks up
  G.POSE.rival.laydown = [
    { h: [0, 15.6], n: [1.2, 26.4], b: -0.4, f: [4, 0], g: [-3, 0], a: [8, 14], s: -60, o: [6, 13], of: 1, r: -14 },
    { h: [-1.4, 10.6], n: [1.8, 21.4], b: -0.6, f: [7, 0], g: [-9, 0], a: [9, 13.4], s: -48, o: [7, 12], of: 1, r: -18 },
    { h: [-3, 8], n: [3, 18.8], b: 0.4, f: [-8, 0], g: [-9.6, 0], a: [8.4, 9.4], s: -15, o: [14.6, 7], of: 1, r: -22 },
    { h: [-3, 7.8], n: [4.6, 18], b: 0.6, f: [-8, 0], g: [-9.6, 0], a: [8.8, 7.6], s: -13, o: [15, 5.4], of: 1, r: -28 },
    { h: [-3, 7.6], n: [5.4, 17.4], b: 0.8, f: [-8, 0], g: [-9.6, 0], a: [9.4, 6], s: -12, o: [15.2, 3.8], of: 1, r: -34 },
    { h: [-3, 7.4], n: [6, 16.8], b: 1, f: [-8, 0], g: [-9.6, 0], a: [8, 4.4], s: 0, w: [10, 0.9], o: [14, 4], of: 1, fg: 1, r: -34 },
    { h: [-3, 7.8], n: [-0.6, 19.2], b: -0.2, f: [-8, 0], g: [-9.6, 0], a: [4, 7.6], s: 0, w: [10, 0.9], o: [5, 7.4], of: 1, r: 2 }];
  G.clip('flinch', [60, 160, 260, 320], { fast: 0.03, quiet: true });                          // he saw it, and let it come
  G.POSE.rival.flinch = [
    { h: [0.6, 15.2], n: [-2.6, 26], b: 1.6, f: [5, 0], g: [-4, 0], a: [5, 13], s: -74, o: [3, 17], of: 1, r: 14, u: [0, 0, 0, 1] },
    { h: [-0.6, 14], n: [-1.6, 24.4], b: 0.2, f: [5, 0], g: [-6, 0], a: [5, 12], s: -76, o: [2.4, 18], of: 1, r: -16, u: [0, 0, 0, 1] },
    { h: [-0.6, 14.2], n: [0.8, 24.6], b: -0.8, f: [5, 0], g: [-6, 0], a: [6, 12.4], s: -72, o: [2.4, 17.4], of: 1, r: -22, u: [0, 0, 0, 1] },
    { h: [0, 15.4], n: [0.8, 26.2], b: -0.5, f: [4, 0], g: [-3.4, 0], a: [7, 13.6], s: -62, o: [3, 15], of: 1, r: -10 }];
  G.clip('offer', [260, 360, 1200], { fast: 0.16, quiet: true }); G.POSE.rival.offer = G.POSE.rival.idle;
  G.POSE.player.offer = [
    { h: [-0.2, 10.4], n: [1.2, 18.9], b: -0.4, f: [4.6, 0], g: [-4.4, 0], a: [2, 9.6], s: -60, o: [6, 11], of: 1, r: -4 },
    { h: [0, 10.5], n: [1, 19.2], b: -0.2, f: [4.4, 0], g: [-4, 0], a: [-3.6, 9.4], s: 216, o: [9, 13], of: 1, r: -4 },
    { h: [0.2, 10.5], n: [1.4, 19.1], b: -0.3, f: [4.4, 0], g: [-4, 0], a: [-4, 9.4], s: 214, o: [11.6, 13.4], of: 1, r: -6 }];

  G.body('k9', {
    px: true, from: 'rival', poses: 'rival', scale: [1.42, 1.6], face: 40, shoulder: 5.8, hipw: 2.2, drop: 3.4, arm: [10.6, 10.8], leg: [13.6, 13.6], ankle: 2, blade: 33, head: [7.4, 1.3], armw: [2, 1.6, 1.5], legw: [2.4, 1.7, 1.5], bladeu: 1.7, quillon: 3, cuff: false,
    mat: { arm: sleeve, armF: sleeveF, glove: linen, gloveF: linenF, leg: hose, legF: hoseF, boot: linen, bootF: foot }, solid: [4.6, 4.2, 3.2],
    cloth: [
      { id: 'cloak', C: 15, N: 9, th: [52, 308], pin: 'neck', top: [2.4, 3.2], drop: 1.2, yoke: [4.4, 7.2, 3, 0.8], hem: [8, 9.4], len: function (th) { var b = 0.5 - 0.5 * M.cos(th * RAD); return 30 + 9 * b; }, mem: 0.05, air: 2.8, weight: 200, damp: 2, follow: 0.35, col: cloakCol, sub: 2 },
      { id: 'cape', C: 15, N: 4, th: [10, 350], pin: 'neck', top: [2.6, 3.4], drop: 0.2, yoke: [4.7, 7.6, 2.4, 0.9], hem: [6.2, 9], len: 7.6, mem: 0.08, air: 2, follow: 0.45, col: capeCol, sub: 2, solid: false },
      { id: 'skirt', C: 13, N: 6, th: [2, 358], pin: 'hip', top: [3.2, 3.8], drop: -1.2, hem: [5.6, 6.6], len: 17, mem: 0.05, air: 2, col: skirtCol, sub: 2 },
      { id: 'strip', chain: true, N: 8, len: 13, w: 1.8, ph: 1, air: 3.2, damp: 4, mem: 0.004, at: function (K, o) { o[0] = K.hand[0] * 0.6 + K.el[0] * 0.4; o[1] = K.hand[1] * 0.6 + K.el[1] * 0.4; o[2] = 6; }, col: linenCol, solid: false }],
    over: { idle: [                                              // he stands as one stands at the end of a long day; the sword is only heavy
      { h: [0, 15.6], n: [1.4, 26.2], b: -0.6, f: [3.8, 0], g: [-3.2, 0], a: [7.6, 13.8], s: -56, o: [2.4, 14], r: -12 },
      { h: [0, 15.5], n: [1.5, 25.9], b: -0.7, f: [3.8, 0], g: [-3.2, 0], a: [7.6, 13.5], s: -56, o: [2.4, 13.7], r: -14 }] },
    live: function (P, s, a) { var q; if (a.clip === 'laydown' && a.t > 1500 && a.t < 4600) { q = [0, 0.7, 0, -0.7, 0, 0.7][M.floor(s.time * 9) % 6]; P[12] += q; P[26] += q; P[17] += q * 0.6; } },      // his hands shake
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, lay = K.clip === 'laydown', low = lay && K.hip[1] < 14.6; K.shut = K.u[3] > 0.5; if (K.shut === undefined) K.shut = false;
      C.next(); C.sheet(K.cloak, -1); C.next(); C.sheet(K.cape, -1);
      if (!near) { limb(K, B, false, 0); C.blade(K, B); }
      if (!K.off) limb(K, B, true, 0);
      if (low) { torso(K); lap(K); } else { C.next(); C.sheet(K.skirt, -1); C.leg(K, B, true); C.leg(K, B, false); torso(K); C.next(); C.sheet(K.skirt, 1); }
      if (near) limb(K, B, false, 1); if (K.off) limb(K, B, true, 1);
      C.next(); OVER = true; C.sheet(K.cloak, 2, -12); OVER = false; C.next(); C.sheet(K.cloak, 1);
      C.next(); OVER = true; C.sheet(K.cape, 2, -12); OVER = false; C.next(); C.sheet(K.cape, 1);
      head(K);
      if (K.off && !lay) limb(K, B, true, 2);
      if (near) { if (lay) limb(K, B, true, 2); C.blade(K, B); if (low && !K.planted) under(K, true); if (!low) { C.next(); C.sheet(K.strip, 0); } limb(K, B, false, 2); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
