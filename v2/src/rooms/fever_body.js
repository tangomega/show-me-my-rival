// SHOW ME MY RIVAL 2.0 - his body in the Fever Ward ('fever'): somebody wound in strips of wet linen, and not everywhere is there somebody under them. The far arm and the far shin are only the strip, still wound round nothing.
// One shoulder stands up as high as his mask: it hangs on the pad of a crutch, a black T, which is his weapon. The head hangs forward, low. Long ends of strips trail behind him and answer late.
// The more he has lost (S.o.lost 0..1) the more strips have come off and the longer they are. All clips of 'rival' work; the blade of a clip is the crutch: s points from the hand to its FOOT, the pad is behind the hand. Pointing down it stops on the floor.
//   actor.noprop true   his hands are empty (or l: 0 in a pose)     actor.swath true   his strips and scarf are inside a sheet that lies on him
//   his own: fv_sill  on his belly, one arm stretched ahead into the light, loop     fv_prop  on his knees, hung on the standing crutch, loop     fv_tall  upright for the first time, both shoulders level, no crutch, loop
// R.Fort.fever.crutch(g, x, y, a, len, hue)   the crutch by itself: x y its foot on the screen, a its way as the screen has it (-PI / 2 up), len to the pad (46)
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, PI = M.PI, RAD = PI / 180, NI = P7.night, BO = P7.bone, CL = P7.cloth, ST = P7.steel, V7 = G.POSE.rival, U7 = G.POSE.player, LEN = 46, FOOT = 33, now = { wear: 0, lost: 0, noprop: false, tall: 0 };
  if (!G.visage) return;
  function live(P, s, a) {
    var o = R.Fort.rooms.fever && R.Fort.rooms.fever.o, t = s.time, c = a.clip; now.lost = o && o.lost !== undefined ? o.lost : 0; now.noprop = !!a.noprop; now.sw = !!a.swath; now.wear = 0; now.tall += ((/tall|stroll|limb$/.test(c) ? 1 : 0) - now.tall) * 0.12; now.t = t;
    if (c === 'idle' || c === 'walk' || c === 'stand' || c === 'stalk') { var k = M.sin(t * 1.3), q = M.sin(t * 0.57 + 1); P[2] += k * 0.9 + q * 0.8; P[3] -= M.abs(q) * 0.6 + now.lost * 0.8; P[0] += k * 0.4; }      // he sways, a little too slow
  }

  // ---------------------------------------------------------------- strips
  // wound round a limb from a to b: short slanted turns, r thick. solid: something black is under them
  function wound(ax, ay, ra, bx, by, rb, solid, seed, step) {
    var dx = bx - ax, dy = by - ay, L = M.sqrt(dx * dx + dy * dy) || 1, n = M.max(2, M.round(L / (step || 2.9))), i, u, r, x, y, nx = -dy / L, ny = dx / L, s, c; dx /= L; dy /= L;
    C.next(); if (solid) C.cap(ax, ay, ra, bx, by, rb, INKY); C.next();
    for (i = 0; i < n; i++) { u = (i + 0.5) / n; r = ra + (rb - ra) * u; s = M.sin(i * 5.3 + seed); if (solid && s < 0.45 - 0.3 * now.wear) continue; x = ax + dx * L * u; y = ay + dy * L * u; c = solid ? (s > 0.7 ? BO[5] : BO[4]) : i % 3 ? BO[4] : BO[2]; if (nx * 1 + ny * 0 < 0) { nx = -nx; ny = -ny; }
      C.line(x - nx * r - dx * 0.9, y - ny * r - dy * 0.9, x + nx * r + dx * 0.9, y + ny * r + dy * 0.9, c, 2); if (!solid && i % 2) C.line(x + nx * r + dx * 0.9, y + ny * r + dy * 0.9, x - nx * r + dx * (L / n - 0.9), y - ny * r + dy * (L / n - 0.9), BO[1], 1); }
  }
  var INKY = mat([NI[0], NI[0], NI[1]], 0, 3), HAND = mat([NI[0], BO[2], BO[4]], 0, 3), SCARF = mat([CL[2], CL[3], CL[4]], 0, 3);
  // the long ends: one line of cloth each. They come off one after the other
  function strip(id, len, w, at, need, ph) {
    return { id: id, chain: true, N: 10, len: len, w: w, dir: [-1.1], ph: ph, air: 2.6, mem: 0.03, solid: false, wid: function (v) { return w * (0.8 + 0.35 * M.sin(v * 7 + ph)); }, at: at,
      col: function (U, V, T, inner) { if (now.sw || now.lost < need && V > 0.5) return 0; if (V > 0.9 && M.abs(U - 0.5) < (V - 0.9) * 5) return 0; return U < 0.3 || U > 0.86 ? NI[0] : inner ? BO[2] : M.sin(V * 19 + ph) > 0.8 ? BO[2] : BO[4]; } };
  }
  function atNeck(K, o) { o[0] = K.neck[0] - K.F[0] * 3; o[1] = K.neck[1] + 2; o[2] = -1; }
  function hump(K, o) { var u = 1 - now.tall; o[0] = K.neck[0] - K.F[0] * (5.6 + 1.2 * u) + K.U[0] * 2; o[1] = K.neck[1] - K.F[1] * 5.6 + K.U[1] * (5.2 * u); }
  function atHump(K, o) { hump(K, o); o[2] = -2; }
  function atHip(K, o) { o[0] = K.hip[0] - 2.6; o[1] = K.hip[1] + 1; o[2] = -2; }
  function atElbow(K, o) { o[0] = K.elF[0]; o[1] = K.elF[1]; o[2] = 4; }
  function atMid(K, o) { o[0] = K.mid[0] - 3; o[1] = K.mid[1]; o[2] = -3; }
  function tailCol(U, V, T, inner) { return now.sw || V > 0.84 && M.abs(U - 0.5) < (V - 0.84) * 3 ? 0 : inner ? CL[2] : U > 0.62 ? CL[2] : V > 0.5 && V < 0.62 ? CL[3] : CL[4]; }
  // what hangs from his belt: not a coat, seven strips with nothing between them
  var RW = [0.02, 0.12, 0.17, 0.25, 0.31, 0.4, 0.47, 0.56, 0.6, 0.7, 0.75, 0.83, 0.9, 0.98], RL = [0.7, 1, 0.55, 0.9, 0.62, 1, 0.76];
  function ragCol(U, V, T, inner) { for (var i = 0; i < 7; i++) if (U >= RW[i * 2] && U <= RW[i * 2 + 1]) return V > RL[i] - 0.04 * M.sin(U * 90) ? 0 : inner ? NI[0] : i !== 2 && i !== 5 ? NI[0] : (V * 9 + i * 0.4) % 2.4 < 0.4 ? NI[0] : BO[4]; return V < 0.3 ? NI[0] : 0; }

  // ---------------------------------------------------------------- the crutch
  function prop(K) {
    if (now.noprop || K.L < 2) return; var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1], L = FOOT * K.L / B0.blade, p, i, X, Y; if (s < -0.3) L = M.min(L * 1.2, (y - 0.6) / -s); p = LEN - M.min(FOOT, L); if (p > 17) p = 17; X = x - c * p; Y = y - s * p;
    C.next(); C.cap(x + c * L, y + s * L, 1.5, X, Y, 1.7, INKY); C.next(); C.line(x + c * L * 0.94, y + s * L * 0.94, x + c * 5, y + s * 5, BO[2], 1); for (i = 0; i < 4; i++) C.line(x + c * (L * 0.5 + i * 2) - s * 1.6, y + s * (L * 0.5 + i * 2) + c * 1.6, x + c * (L * 0.5 + i * 2 + 1) + s * 1.6, y + s * (L * 0.5 + i * 2 + 1) - c * 1.6, i === 1 ? NI[0] : BO[4], 1);
    C.next(); C.cap(x + c * (L - 1), y + s * (L - 1), 2, x + c * L, y + s * L, 2.1, INKY);
    C.next(); C.cap(X - s * 6.4, Y + c * 6.4, 2.3, X + s * 6.4, Y - c * 6.4, 2.3, INKY); C.next(); for (i = -5; i <= 5; i += 2.5) C.line(X - s * i - c * 1.7, Y + c * i - s * 1.7, X - s * (i + 1) + c * 1.7, Y + c * (i + 1) + s * 1.7, i === 0 ? BO[2] : BO[4], i % 5 ? 1 : 2);
  }
  function leg(K, B, far) {
    var hp = [K.hip[0] + (far ? 1.6 : -1.2), K.hip[1]], k = far ? K.knF : K.kn, f = far ? K.ftF : K.ft, s = far ? 3 : 8, w = K.F[0] < -0.3 ? -1 : 1;
    wound(hp[0], hp[1], 3.4, k[0], k[1], 2.7, true, s, 3.2); wound(k[0], k[1], 2.6, f[0], f[1] + 1, 1.8, !far, s + 2, far ? 2.2 : 3); C.next(); C.cap(f[0] - 0.8 * w, f[1] + 0.4, 1.7, f[0] + 4.2 * w, f[1] - 0.6, 1.3, INKY); if (!far) C.line(f[0] - 1.5, f[1] + 2, f[0] + 1.8, f[1] + 0.8, BO[4], 2);      // bare, black feet
  }
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, a = [0, 0, 0], u = 1 - now.tall; hump(K, a);
    wound(m[0], m[1], 4.7, h[0], h[1], 4, true, 1, 2.6); wound(n[0] - U[0] * 3, n[1] - U[1] * 3, 5.6, m[0], m[1], 4.7, true, 5, 2.7);
    if (u > 0.05) { C.next(); C.cap(a[0], a[1], 4.4, n[0] - U[0] * 5, n[1] - U[1] * 5, 5.4, INKY); wound(a[0] - 1.6, a[1] + 2.6, 3.6, n[0] - K.F[0] * 4 - U[0] * 7, n[1] - U[1] * 7, 5, false, 2, 5.4); }      // the high shoulder
  }
  function arm(K, far, what) {
    var h = far ? K.handF : K.hand, e = far ? K.elF : K.el, b = [0, 0, 0], x, y; if (far) { x = K.neck[0] + K.F[0] * 2.4 - K.U[0] * 3; y = K.neck[1] - K.U[1] * 3; } else { hump(K, b); x = b[0] * 0.6 + K.neck[0] * 0.4; y = b[1] * 0.6 + (K.neck[1] - 3) * 0.4; }
    if (what !== 2) { wound(x, y, far ? 2.6 : 3.2, e[0], e[1], far ? 2.2 : 2.6, !far, far ? 6 : 4, far ? 2.2 : 2.9); wound(e[0], e[1], far ? 2.1 : 2.4, h[0], h[1], 1.7, !far, far ? 1 : 7, far ? 2 : 2.8); }
    if (what !== 1) { C.next(); C.hand(h[0], h[1], M.atan2(h[1] - e[1], h[0] - e[0]) / RAD, HAND, far && K.fg > 0.5, far && K.fg > 0.5 ? 0 : 1); }
  }
  function wrap(K) { var n = K.neck, U = K.U, F = K.F, k = K.sin; C.next(); C.cap(n[0] - F[0] * 2.8 + U[0] * 1.2, n[1] - F[1] * 2.8 + U[1] * 1.2, 2.1, n[0] + F[0] * (1.6 + 1.6 * k) + U[0], n[1] + F[1] * (1.6 + 1.6 * k) + U[1], 2.4, SCARF); }
  // the mask: two level slits, half shut
  function face(D) {
    var v = G.visage, V = v.V, t = V.t, c = V.c, e = V.e + t, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t)); v.row(c - n - t, e, n, NI[0], t); if (!V.side) v.row(c + t, e, k, NI[0], t);
    v.row(c - (V.side ? 0 : t), e + t, t, BO[3], M.round(1.8 * D));
  }

  var B0 = {
    px: true, from: 'rival', poses: 'rival', scale: [1.45, 1.58], face: 38, shoulder: 7, hipw: 2.6, drop: 3, arm: [10.6, 11], leg: [13.6, 13.6], ankle: 2, blade: 34, head: [7.4, 3.2], manner: { level: 0 },
    armw: [2.6, 2.2, 1.8], legw: [3.2, 2.6, 2], bladeu: 2, cuff: false, live: live, mat: { arm: INKY, armF: INKY, glove: HAND, gloveF: HAND, leg: INKY, legF: INKY, boot: INKY, bootF: INKY }, solid: [5, 4.6, 4],
    over: { idle: [      // he hangs on it; the bad foot only touches the floor with the toes
      { h: [-3.4, 14.2], n: [0.8, 25.4], b: -1, f: [3.4, 0], g: [-8.4, 1.6], a: [9.4, 17.6], s: -84, o: [5, 12], oe: -1, r: 2 }, { h: [-3.4, 14], n: [1.5, 24.7], b: -1.4, f: [3.4, 0], g: [-8.4, 1.4], a: [9.4, 17.5], s: -84, o: [5.4, 11.4], oe: -1, r: -2 },
      { h: [-3.5, 13.8], n: [1.8, 24.3], b: -1.5, f: [3.4, 0], g: [-8.4, 1], a: [9.4, 17.4], s: -84, o: [5.6, 11], oe: -1, r: -8 }, { h: [-3.4, 14.1], n: [1.3, 24.9], b: -1.3, f: [3.4, 0], g: [-8.4, 1.4], a: [9.4, 17.6], s: -84, o: [5, 11.8], oe: -1, r: 0 }] },
    cloth: [
      { id: 'rags', C: 15, N: 7, th: [30, 330], pin: 'hip', top: [4, 4.6], drop: -1.6, hem: [7.6, 8], len: 19, mem: 0.045, air: 2.6, col: ragCol, sub: 2 },
      { id: 'tail', chain: true, N: 9, len: 34, w: 5, dir: [-1.2], wid: function (v) { return 3.6 + 2.4 * v * v; }, ph: 0, air: 3, mem: 0.035, at: atNeck, col: tailCol, solid: false },
      strip('s1', 40, 3.8, atHump, 0, 0.4), strip('s2', 34, 3.4, atHip, 0, 2.1), strip('s3', 24, 3, atElbow, 0.15, 3.7), strip('s4', 46, 3.8, atMid, 0.35, 5.2), strip('s5', 52, 4, atHump, 0.6, 1.3)],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb;
      C.next(); C.sheet(K.s4, 0); C.next(); C.sheet(K.s5, 0); C.next(); C.sheet(K.s1, 0); C.next(); C.sheet(K.s2, 0); if (K.cos >= 0) { C.next(); C.sheet(K.tail, 0); } C.next(); C.sheet(K.rags, -1);
      if (!K.off) arm(K, true, 0); if (!K.swN || K.sb) { arm(K, false, 1); prop(K); arm(K, false, 2); }
      leg(K, B, true); leg(K, B, false); torso(K); C.next(); C.sheet(K.rags, 1);
      wrap(K); if (K.cos < 0) { C.next(); C.sheet(K.tail, 0); }
      if (near && K.clip === 'tell_S') { prop(K); arm(K, false, 0); near = false; }
      if (near) arm(K, false, 1);
      G.visage.head(K, NI[0], BO[5], BO[5], BO[4], face);
      if (K.off) arm(K, true, 0); C.next(); C.sheet(K.s3, 0); if (near) { prop(K); arm(K, false, 2); }
    }
  };
  G.body('fever', B0);

  // ---------------------------------------------------------------- his own clips
  function clip(n, dur, o, his) { o.quiet = true; G.clip(n, dur, o); V7[n] = his; if (!U7[n]) U7[n] = U7.idle || U7.stand.slice(0, 1); }
  clip('fv_sill', [1300, 500, 1300], { loop: true, fast: 0.24 }, [
    { h: [-10, 2.6], n: [2, 4], b: 0.8, f: [-22, 0], g: [-24, 0.4], a: [-6, 1], l: 0, o: [17, 1.4], of: 1, fg: 1, r: 30 }, { h: [-10, 3], n: [2.6, 5.4], b: 0.4, f: [-22, 0], g: [-21, 1], a: [2, 1], l: 0, o: [18.4, 2.6], of: 1, fg: 1, r: 44 }, { h: [-9.6, 2.6], n: [2.4, 4], b: 0.8, f: [-22, 0], g: [-24, 0.4], a: [-5, 1], l: 0, o: [17.6, 1.2], of: 1, fg: 1, r: 26 }]);
  clip('fv_prop', [1100, 1100], { loop: true, fast: 0.24 }, [
    { h: [-4, 6.6], n: [1.6, 17.6], b: -1.6, f: [-11, 0], g: [-13, 0], a: [9.4, 17], s: -88, o: [8.6, 14], of: 1, r: -22 }, { h: [-4, 6.4], n: [2, 17], b: -1.8, f: [-11, 0], g: [-13, 0], a: [9.4, 17], s: -88, o: [8.6, 13.8], of: 1, r: -30 }]);
  clip('fv_tall', [1400, 1400], { loop: true, fast: 0.3 }, [
    { h: [0, 17], n: [-0.4, 29.4], b: 0.4, f: [2.4, 0], g: [-2.4, 0], a: [-3, 14], l: 0, o: [3.4, 13.4], r: 6 }, { h: [0, 17], n: [-0.4, 29.7], b: 0.5, f: [2.4, 0], g: [-2.4, 0], a: [-3, 14.2], l: 0, o: [3.4, 13.6], r: 8 }]);
})(globalThis.RIVAL = globalThis.RIVAL || {});
