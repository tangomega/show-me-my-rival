// SHOW ME MY RIVAL - THE ONE WHO WALKS ON (k8), the Rival of the ruthless: stripped to the wraps at his waist, spare, broad, nothing on him.
// The six swords you ended him with still stand in his back, a fan of hilts where the others carry a wheel. He is not in pain and he is not angry.
// Drawn on the grid that is shown (px). Black and three greys, a white face, a white edge, and one red: the sash. See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180;
  // Eight colours and no more
  var INK = P7.night[0], G1 = P7.stone[1], G2 = P7.stone[3], G3 = P7.stone[5], BONE = P7.bone[4], WHITE = P7.bone[5], RED = P7.cloth[4];

  // ---------------------------------------------------------------- the six: [degrees from the line of his spine, backwards; how far out the guard stands; the guard: half its width; its kind]
  var SIX = [[10, 23, 3], [32, 20, 3], [54, 24, 3], [76, 20, 3], [98, 23, 3], [120, 19, 3]];
  var INKS = mat([INK, INK, INK], 0, 3);
  // The hilts are loose in him. When he goes they stay a little behind, each later than the one above it, and when he has stopped they come to rest one after another
  var LAG = new Float32Array(6), VEL = new Float32Array(6), was = 0;
  function loose(K) {
    var dt = K.t - was, i, to = M.max(-20, M.min(20, (K.vx || 0) * 0.07)), w; was = K.t; if (dt < 0 || dt > 0.25) { LAG.fill(0); VEL.fill(0); return; } if (dt > 0.04) dt = 0.04;
    for (i = 0; i < 6; i++) { w = 15 - i * 1.5; VEL[i] += ((to - LAG[i]) * w * w - VEL[i] * 2 * 0.3 * w) * dt; LAG[i] = M.max(-22, M.min(22, LAG[i] + VEL[i] * dt)); }
  }
  // At the end they slide out, one by one, and lie where they fall: [x behind him, how high, its way]
  var LIE = [[-15, 2.4, 1], [-34, 1.2, -1], [13, 1.2, -1], [-26, 4, -1], [21, 3.6, 1], [-40, 3.4, 1]];
  function sword(x, y, dx, dy, a, b) {                                                   // from its guard at x, y along dx, dy: a steel bare on the one side, b of grip on the other
    var g = 1 / C.D; C.next(); C.line(x - dx * a - dy * g, y - dy * a + dx * g, x - dy * g, y + dx * g, INK, 1); C.line(x - dx * a + dy * g, y - dy * a - dx * g, x + dy * g, y - dx * g, INK, 1); C.line(x - dx * a, y - dy * a, x, y, WHITE, 1);
    C.line(x, y, x + dx * b, y + dy * b, INK, 2); C.line(x - dy * 3, y + dx * 3, x + dy * 3, y - dx * 3, INK, 2);
  }
  function six(K) {
    var i, q, a, dx, dy, U = K.U, F = K.F, m = M.max(-1, M.min(1, K.cos * 1.7)), x, y, bx, by, g, r;
    var gone = K.u[0], o, s8; loose(K); if (gone > 5.9) gone = 6;
    for (i = 0; i < 6; i++) if (gone >= i + 0.99) { q = LIE[i]; sword(q[0], q[1], q[2], 0, 21, 8); }
    if (gone < 6) { C.next(); C.cap(K.neck[0] - U[0] * 8 - F[0] * 4 * m, K.neck[1] - U[1] * 8 - F[1] * 4 * m, 9, K.neck[0] - U[0] * 9 - F[0] * 4 * m, K.neck[1] - U[1] * 9 - F[1] * 4 * m, 9, INKS); }      // the dark they stand in
    for (i = 0; i < 6; i++) {
      o = gone - i; if (o >= 0.99) continue; q = SIX[i]; a = (q[0] + M.round(LAG[i] / 4) * 4) * RAD; r = q[1]; bx = -M.sin(a) * m; by = M.cos(a); dx = U[0] * by + F[0] * bx; dy = U[1] * by + F[1] * bx; g = M.sqrt(dx * dx + dy * dy) || 1; dx /= g; dy /= g;
      x = K.neck[0] - U[0] * (4 + i * 1.3) - F[0] * 2 * m; y = K.neck[1] - U[1] * (4 + i * 1.3) - F[1] * 2 * m;      // where it went in: down the spine, one under the other
      if (o > 0) { o = M.round(o * 4) / 4; s8 = 14 * M.min(1, o * 2); y -= o > 0.5 ? (o - 0.5) * 60 : 0; sword(x + dx * (r + s8), M.max(3, y + dy * (r + s8)), dx, dy, 6 + s8, 9); continue; }      // it comes out by itself, straight, and drops
      C.next(); g = 1 / C.D; C.line(x + dx * 6 - dy * g, y + dy * 6 + dx * g, x + dx * r - dy * g, y + dy * r + dx * g, INK, 1); C.line(x + dx * 6 + dy * g, y + dy * 6 - dx * g, x + dx * r + dy * g, y + dy * r - dx * g, INK, 1); C.line(x + dx * 8, y + dy * 8, x + dx * r, y + dy * r, WHITE, 1);                              // a hand's breadth of steel
      C.line(x + dx * r, y + dy * r, x + dx * (r + 9), y + dy * (r + 9), INK, 2);          // the grip
      g = q[2]; C.line(x + dx * r - dy * g, y + dy * r + dx * g, x + dx * r + dy * g, y + dy * r - dx * g, INK, 2);      // the guard
    }
  }

  // ---------------------------------------------------------------- the face: white, shut, and a crack from the brow to the jaw that nobody has mended
  var FW = 24, FH = 30, FB = new Uint8Array(FW * FH), fw = 0, fh = 0, HALF = [2, 3, 4, 4, 4, 4, 4, 3, 3, 2, 1];
  function dot(x, y, c) { if (x >= 0 && y >= 0 && x < fw && y < fh && FB[y * fw + x]) FB[y * fw + x] = c; }
  function row(x, y, n, c, t) { var i, j; for (j = 0; j < t; j++) for (i = 0; i < n; i++) dot(x + i, y + j, c); }
  function mask(D, yaw, bare) {
    var x, y, l, r, m = yaw < 0 ? -1 : 1, a = M.abs(yaw), t = M.max(1, M.round(0.62 * D)), side = a > 58, c, e, n; fw = M.round((side ? 6 : 8) * D); fh = M.round(11 * D); FB.fill(0);
    c = side ? fw - t : M.round(fw * (0.5 + 0.24 * M.sin(a * RAD)));
    for (y = 0; y < fh; y++) { l = M.round((4 - HALF[M.min(10, y / D | 0)]) * D); r = fw - (side ? M.round(l * 0.5) : l); for (x = l; x < r; x++) FB[y * fw + x] = x < l + t && y > fh * 0.3 ? G3 : WHITE; }
    e = M.round(fh * 0.45); n = M.round(2.4 * D); row(c - t - n, e, n, INK, t); if (!side) row(c + t, e, M.min(n, M.max(2, fw - c - 2 * t)), INK, t);
    if (!bare) { row(c - M.round(1.4 * D), M.round(fh * 0.77), side ? M.round(1.6 * D) : M.round(2.6 * D), INK, t); }
    x = c + (side ? -2 * t : M.round(1.2 * D)); for (y = 0; y < e - t; y++) { if (y === M.round(1.4 * D) || y === M.round(3 * D)) x += side ? -t : t; row(x, y, t, INK, 1); }      // from the crown to the lid, one line
    if (m < 0) for (y = 0; y < fh; y++) for (x = 0; x < fw >> 1; x++) { c = FB[y * fw + x]; FB[y * fw + x] = FB[y * fw + fw - 1 - x]; FB[y * fw + fw - 1 - x] = c; }
  }
  var SKULL = [-4.2, -3.8, -5.2, -0.6, -5, 2.8, -3, 5.6, 0, 6.6, 2.8, 5.8, 4.2, 3, 4.2, -2, 2, -5.4, -2, -5.6];
  function face(K) {
    var yaw = C.near(0, 27 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * RAD), r = a * RAD, ox;
    C.next(); C.poly(SKULL, INK, K.head[0] - 0.8 * s, K.head[1], a); if (M.abs(yaw) > 104) return;
    mask(D, yaw, M.abs(a) > 20 && D < 1.4); ox = M.abs(yaw) > 58 ? 1.4 * (s < 0 ? -1 : 1) : 0.7 * s; C.next(); C.stamp(FB, fw, fh, K.head[0] + ox * M.cos(r), K.head[1] - 0.4 + ox * M.sin(r), a);
  }

  // ---------------------------------------------------------------- the body: a wedge on a stalk
  var skin = mat([INK, G1, G2], 0, 3), skinF = mat([INK, INK, G1], 0, 3), wrap = mat([INK, G1, G3], 0, 3), wrapF = mat([INK, INK, G2], 0, 3), HOSE = mat([INK, INK, G1], 0, 3), BOOT = mat([INK, G1, G2], 0, 3), REDS = mat([RED, RED, RED], 0, 3);
  var CHEST = [-8, -1, -7, 2.4, -2.4, 4.4, 2.4, 4.4, 6.6, 2, 7, -1.6, 5, -7, 3, -14, -3, -14, -5.6, -7];
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, a = M.atan2(U[1], U[0]) / RAD - 90, w = 0.8 + 0.2 * M.abs(K.sin), k = K.cos < 0 ? -1 : 1, x = n[0] - U[0] * 4.4, y = n[1] - U[1] * 4.4;
    C.next(); C.cap(m[0], m[1], 3.3, h[0], h[1], 3.2, skin); C.poly(CHEST, INK, x, y, a, w * k, 1);
    if (K.sin > 0) {                                                                     // two planes of light: the breast, and three ribs under it
      C.poly([-4.6, 1.4, -1, 2.6, -0.6, -2.6, -4.8, -2.4], G2, x, y, a, w * k, 1); C.poly([0.8, 2.6, 5.4, 1.2, 5, -2, 0.8, -2.6], G2, x, y, a, w * k, 1); C.poly([-3.4, -4.4, 3.2, -4.4, 3.2, -5.4, -3.4, -5.4], G1, x, y, a, w * k, 1); C.poly([-2.6, -7, 2.8, -7, 2.8, -8, -2.6, -8], G1, x, y, a, w * k, 1);
    }
    C.next(); C.cap(n[0] - U[0] * 2, n[1] - U[1] * 2, 2, n[0] + U[0] * 3, n[1] + U[1] * 3, 1.8, skinF);
  }
  function waist(K) { var h = K.hip, U = K.U, F = K.F; C.next(); C.poly([-4, -1.6, 4, -1.6, 3.6, 3, -3.6, 3], RED, h[0], h[1], M.atan2(U[1], U[0]) / RAD - 90); C.cap(h[0] - F[0] * 3.4, h[1] - F[1] * 3.4 + 0.6, 1.7, h[0] - F[0] * 3.8, h[1] - F[1] * 3.8 + 0.6, 1.7, REDS); }
  function limb(K, B, far, what) {
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    if (what !== 2) { C.next(); C.cap(s[0], s[1], 2.9, e[0], e[1], 1.7, far ? skinF : skin); } if (what === 1) return;
    C.next(); C.cap(e[0], e[1], 2.0, h[0] - dx * 2, h[1] - dy * 2, 1.5, far ? wrapF : wrap);
    if (far && K.fg > 0.5) { C.hand(h[0], h[1], M.atan2(dy, dx) / RAD, skinF, true, 0); return; } C.next(); C.cap(h[0], h[1], 1.5, h[0], h[1], 1.5, far ? skinF : skin);
  }
  function wrapCol(U, V, T, inner) { return V > 1 - TEETH[U * 12 | 0] ? 0 : inner ? INK : T > 0.35 ? G1 : INK; }
  var TEETH = [0, 0.2, 0.36, 0.1, 0, 0.24, 0.4, 0.12, 0, 0.3, 0.16, 0, 0];
  function sashCol() { return RED; }
  // The sash is the one thing here that a wind takes, and there is no wind: it streams away behind him, broad, with a slow wave running out of it, whatever he does. When the last of the six has left him it hangs
  function stream(K) {
    var q = K.sash, N = q.N, i, v, a, w, m = -1, end = M.round(M.max(0, M.min(1, (K.u[0] - 3) / 3)) * 4) / 4, x = K.hip[0] - 3.4, y = K.hip[1] + 1.4, st = 64 / (N - 1), rise = K.vx > 60 ? 0 : 6;
    for (i = 0; i < N; i++) {                                                              // eight drawings and round again: seven a second, each one held
      v = i / (N - 1); a = (rise + M.sin((M.floor(K.t * 7) & 7) * 0.7854 - v * 5.6) * (12 + 30 * v) * (1 - end)) * RAD - end * 1.45; if (i) { if (end && y < 3.5) a = 0; x += m * M.cos(a) * st; y += M.sin(a) * st; } w = (1.6 + 2.6 * M.min(1, v * 1.6)) * (v > 0.86 ? 1 - (v - 0.86) * 5 : 1); if (y < 3) y = 3; if (end && y < 3.5) w = 1.4;
      q.x[i * 2] = x; q.x[i * 2 + 1] = x; q.y[i * 2] = y + w; q.y[i * 2 + 1] = y - w; q.z[i * 2] = q.z[i * 2 + 1] = -1;
    }
  }

  // The sword: long, plain, a grip and a small bar. The steel goes on last and has no outline: two pixels of white and one of ink along its back, so it is a light on the sun and a line on the paper
  function hilt(C, K) { var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1]; C.next(); C.line(x - c * 6, y - s * 6, x + c * 1.4, y + s * 1.4, INK, 2); C.line(x + c * 1.8 + s * 2.4, y + s * 1.8 - c * 2.4, x + c * 1.8 - s * 2.4, y + s * 1.8 + c * 2.4, INK, 2); }
  function steel(C, K) {
    var D = C.D, c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), st = K.bm > K.bn, a = st ? K.bm : K.bn, b = st ? K.bn : K.bm, sx = c < 0 ? -1 : 1, sy = s < 0 ? 1 : -1, n = M.round(K.L * D * M.max(M.abs(c), M.abs(s))), bx = M.floor(C.X0 + K.grip[0] * D), by = M.floor(C.Y0 - K.grip[1] * D), w = M.round((b * 2.1 > a ? 2.4 : 1.9) * D), t = M.max(1, M.round(D)), over = !!(K.swN && !K.sb), edge = R.Art.heat8 >= 2 ? RED : INK, i, j, k, q;
    for (i = M.round(3 * D); i <= n; i++) {
      k = M.floor(i * b / a + 0.5); q = i > n - 3 * D ? M.max(1, M.round(w * (n - i) / (3 * D))) : w;
      for (j = 0; j < q + t; j++) C.glow(st ? bx + sx * (k - j) : bx + sx * i, st ? by + sy * i : by + sy * k + j, j < q ? WHITE : edge, over);
    }
  }

  function still(o) { o.h = [0, 16.2]; o.f = [3.8, 0]; o.g = [-3.4, 0]; return o; }
  function dead(n, r) { return { h: [0, 16.2], n: [r < -10 ? 0.8 : 0.2, r < -10 ? 27.4 : 28], b: r < -10 ? -0.4 : 0.2, f: [3.8, 0], g: [-3.4, 0], a: [6, 14.4], e: -1, s: -30, o: [-3.4, 13], oe: -1, r: r, u: [n, 0, 0, 0] }; }
  G.body('k8', {
    px: true, from: 'rival', poses: 'rival', scale: [1.45, 1.66], face: 36, shoulder: 8.2, hipw: 2.6, drop: 3.4, arm: [11.4, 11.6], leg: [14.2, 14.2], ankle: 2, blade: 40, head: [8.4, 1.4],
    armw: [2.9, 1.8, 1.5], legw: [3.1, 2.1, 1.6],  cuff: false, smearCol: [WHITE, WHITE, INK, INK],
    guard: hilt, after: steel,
    mat: { arm: skin, armF: skinF, glove: wrap, gloveF: wrapF, leg: HOSE, legF: HOSE, boot: BOOT, bootF: HOSE },
    solid: [5, 4, 3.4],
    over: { idle: [
      { h: [0, 16.2], n: [0.2, 28], b: 0.2, f: [3.8, 0], g: [-3.4, 0], a: [7, 14.6], e: -1, s: -28, o: [-3.4, 13], oe: -1, r: 0 },
      { h: [0, 16.2], n: [0.2, 28], b: 0.2, f: [3.8, 0], g: [-3.4, 0], a: [7, 14.6], e: -1, s: -28, o: [-3.4, 13], oe: -1, r: 0 }],
      death: [                                                                           // he stands. They leave him one after another; then the head
        dead(0, 0), dead(1, 0), dead(2, 0), dead(3, 0), dead(4, -3), dead(5, -6), dead(6, -22)],
      air: [                                                                             // both hands on it, straight up, and the legs left behind
        { h: [-4, 19.6], n: [2.6, 29.6], b: 2.2, f: [6.6, 9], g: [-19, 8.6], a: [3, 42.6], s: 100, o: [2.6, 40], r: -3 },
        { h: [-4, 20.4], n: [2.8, 30.4], b: 2.4, f: [6, 10], g: [-20, 10], a: [2.4, 43], s: 108, o: [2.4, 40.4], r: -4 }] },
    // His legs never tell. From the first drawing of a threat to the last he stands as he stood; it is the sword that has gone somewhere, and the shoulders with it
    tweak: { tell_S: [still({ n: [0.4, 27.8] }), still({ n: [-0.6, 28], o: [4, 35], fg: 0 }), still({ n: [-2, 27.6], b: 0.8, a: [-5, 40], o: [-2.6, 38.6], fg: 0, r: 4 }), still({ n: [-1.6, 28], b: 0.6, a: [-3.6, 40.4], o: [-1.2, 38.8], fg: 0, r: 2 }), still({ n: [-1.8, 27.8], b: 0.7, a: [-4, 40], o: [-1.6, 38.6], fg: 0, r: 2 })],
      tell_G: [still({ n: [0.6, 27.8], a: [10, 22], o: [9.6, 23.6] }), still({ n: [0.8, 27.4], b: 0, a: [10.4, 20], s: 84, o: [10.6, 26], r: -4 }), still({ n: [0.8, 27.2], b: 0, a: [10.8, 19], s: 90, o: [11, 25.6], r: -5 }), still({ n: [0.6, 27.6], b: 0, a: [10.8, 19.6], s: 90, o: [11, 26], r: -4 }), still({ n: [0.6, 27.4], b: 0, a: [10.8, 19.4], s: 90, o: [11, 25.8], r: -4 })],
      tell_F: [still({ n: [-0.4, 27.8] }), still({ n: [-1.6, 27.4], a: [-6, 18.6], r: -2 }), still({ n: [-2.4, 26.8], b: 0.6, a: [-8.6, 18.4], o: [-3, 18], r: -3 }), still({ n: [-2, 27.2], b: 0.5, a: [-8, 19], o: [-3, 18.4], r: -2 }), still({ n: [-2.2, 27], b: 0.5, a: [-8.2, 18.8], o: [-3, 18.2], r: -2 })],
      dash: [{ h: [1, 15.4], n: [5, 26], f: [7, 1], g: [-5, 0], a: [-5, 16], r: -2 }, null, null, null], strike: [{ o: [-3.6, 36.6], fg: 0 }, { o: [-3.6, 37.4] }, { o: [4, 34.6] }, null, null] },
    cloth: [
      { id: 'wrap', C: 13, N: 5, th: [4, 356], pin: 'hip', top: [3.6, 4.3], drop: 1, hem: [5.6, 6.4], len: 12, mem: 0.05, air: 2, still: true, col: wrapCol, sub: 2 },
      { id: 'sash', chain: true, N: 14, len: 46, w: 3.6, ph: 0, air: 4.4, weight: 90, mem: 0.004, at: function (K, o) { o[0] = K.hip[0] - K.F[0] * 4; o[1] = K.hip[1] + 1; o[2] = -1; }, col: sashCol, solid: false }
    ],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, up;
      if (K.sin >= 0) six(K);
      stream(K); C.next(); C.sheet(K.sash, 0);
      if (!near) { limb(K, B, false, 0); hilt(C, K); }
      if (!K.off) limb(K, B, true, 0);
      C.next(); C.sheet(K.wrap, -1); C.leg(K, B, true); C.leg(K, B, false);
      torso(K); C.next(); C.sheet(K.wrap, 1); waist(K);
      if (K.sin < 0) six(K);
      if (near) limb(K, B, false, 1); if (K.off) limb(K, B, true, 1);
      up = K.hand[1] > K.head[1] + 4; if (!up) face(K);
      if (near) hilt(C, K); if (K.off) limb(K, B, true, 2); if (near) limb(K, B, false, 2); if (up) face(K);                  // both hands over his head: no arm across the face
    }
  });
  // it takes its time, and the stage only waits for the last of it
  (function (d) { var i; d.dur = [150, 270, 270, 270, 270, 270, 500]; for (d.total = i = 0; i < 7; i++) d.total += d.dur[i]; })(R.Art.anim('k8', 'death'));
})(globalThis.RIVAL = globalThis.RIVAL || {});
