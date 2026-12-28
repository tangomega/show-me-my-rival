// SHOW ME MY RIVAL - THE ONE WHO WALKS ON (k8), the Rival of the ruthless: stripped to the wraps at his waist, spare, broad, nothing on him.
// The six swords you ended him with still stand in his back, a fan of hilts where the others carry a wheel. He is not in pain and he is not angry.
// Drawn on the grid that is shown (px). Black and three greys, a white face, a white edge, and one red: the sash. See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180;
  // Eight colours, and the shaded side of the red
  var INK = P7.night[0], G1 = P7.stone[1], G2 = P7.stone[3], G3 = P7.stone[5], BONE = P7.bone[4], WHITE = P7.bone[5], RED = P7.cloth[4];

  // ---------------------------------------------------------------- the six: [degrees from the line of his spine, backwards; how far out the guard stands]
  // Solid hilts, cut the way a block is cut: bone where the sun is behind them, ink where the paper is. R.Art.shed8: how many have left him for good (they stand in the ground, place7_8.js);
  // R.Art.fan8: the outline of what is left of the fan, so that the place can keep the red and the white line out of it; R.Art.last8: the last of the time, when they are gone too
  var SIX = [[3, 24], [20, 19], [37, 24], [54, 19], [71, 24], [88, 19]], RANK = [4, 1, 5, 2, 3, 0], EVEN = [0, 14.04, 26.57, 45, 63.43, 75.96, 90];
  var INKS = mat([INK, INK, INK], 0, 3), FAN = R.Art.fan8 = { n: 0, p: new Float32Array(32) }; R.Art.shed8 = 0; R.Art.gone8 = 0; R.Art.last8 = false;
  // The hilts are loose in him. When he goes they stay a little behind, each later than the one above it, and when he has stopped they come to rest one after another
  var LAG = new Float32Array(6), VEL = new Float32Array(6), was = 0;
  function loose(K) {
    var dt = K.t - was, i, to = M.max(-20, M.min(20, (K.vx || 0) * 0.07)), w; was = K.t; if (dt < 0 || dt > 0.25) { LAG.fill(0); VEL.fill(0); return; } if (dt > 0.04) dt = 0.04;
    for (i = 0; i < 6; i++) { w = 15 - i * 1.5; VEL[i] += ((to - LAG[i]) * w * w - VEL[i] * 2 * 0.3 * w) * dt; LAG[i] = M.max(-22, M.min(22, LAG[i] + VEL[i] * dt)); }
  }
  function even(a) { var q = M.floor(a / 90), r = a - q * 90, i, b = 0; for (i = 1; i < 7; i++) if (M.abs(EVEN[i] - r) < M.abs(EVEN[b] - r)) b = i; return q * 90 + EVEN[b]; }
  var HIM = { x: 0, y: 0, d: 1 }, SPAN = [0, 0];
  function onSun(X, Y) { var q = R.Art.sun8, x, y; if (!q) return false; x = HIM.x + HIM.d * (X + 0.5 - C.X0) / C.D - q.x; y = HIM.y + (Y + 0.5 - C.Y0) / C.D - q.y; if (q.span) { q.span(y + q.y, SPAN); return (x + q.x >= SPAN[0] && x + q.x < SPAN[1]) !== !!q.inv; } return x * x + y * y < q.r * q.r; }
  // a straight bar, t pixels thick, in even steps: one pixel along its longer way at a time
  function bar(x0, y0, x1, y1, t, c) {
    var D = C.D, a = C.X0 + x0 * D, b = C.Y0 - y0 * D, dx = (x1 - x0) * D, dy = -(y1 - y0) * D, st = M.abs(dy) > M.abs(dx), n = M.max(1, M.round(st ? M.abs(dy) : M.abs(dx))), i, k, X, Y, o, d, e; dx /= n; dy /= n; o = (t - 1) / 2;
    for (i = 0; i <= n; i++) { X = M.floor(a + dx * i + 0.01); Y = M.floor(b + dy * i + 0.01); for (k = 0; k < t; k++) { d = st ? X + k - M.floor(o) : X; e = st ? Y : Y + k - M.floor(o); C.set(d, e, c); } }
  }
  // x, y the guard; dx, dy the way of the grip; a of bare steel behind it. One hilt is one colour from end to end, whatever stands behind it, and the ink round all six goes down
  // before any of their bone: so none is bitten by its neighbour and none falls to pieces on the edge of the sun
  function sword(x, y, dx, dy, a, ink) {
    var D = C.D, t = M.round(2 * D), e = 1 / D, q = 2.8, w = M.min(M.abs(dx), M.abs(dy)) > 0.4 ? 1 : 0, c; t += w;
    if (ink) { bar(x - dx * a, y - dy * a, x, y, M.round(D) + 2 + w, INK); bar(x, y, x + dx * (8.6 + e), y + dy * (8.6 + e), t + 2, INK); bar(x - dy * (q + e) - dx * e, y + dx * (q + e) - dy * e, x + dy * (q + e) - dx * e, y - dx * (q + e) - dy * e, t + 2, INK); return; }
    c = onSun(C.X0 + (x + dx * 3) * D, C.Y0 - (y + dy * 3) * D) ? BONE : INK;
    bar(x - dx * a, y - dy * a, x, y, M.round(D) + w, WHITE); bar(x + dx, y + dy, x + dx * 8.6, y + dy * 8.6, t, c); bar(x - dy * q, y + dx * q, x + dy * q, y - dx * q, t, c);
  }
  // when he holds the blade out behind him (F), the fan stands higher and the sash falls lower: nothing lies on the steel
  var PUT = new Float32Array(30), LOW = { launch: 1, tumble: 1, rise: 1, slam: 1, w2_pinned: 1, w2_hand: 1, w2_kick: 1, slide: 1, death: 0 };
  function six(K) {
    var i, q, a, dx, dy, U = K.U, F = K.F, m = M.max(-1, M.min(1, K.cos * 1.7)), sg = m < 0 ? -1 : 1, x, y, r, n = 0, o, base = R.Art.shed8, gone = base + (K.u[0] > 5.9 ? 6 : K.u[0]) / 6 * (6 - base); FAN.n = 0;
    loose(K); if (K.clip === 'death') R.Art.gone8 = M.max(base, M.floor(gone + 0.02)); if (R.Art.last8 && K.clip !== 'death' || gone > 5.98) return;
    C.next(); C.cap(K.neck[0] - U[0] * 8 - F[0] * 4 * m, K.neck[1] - U[1] * 8 - F[1] * 4 * m, 9, K.neck[0] - U[0] * 9 - F[0] * 4 * m, K.neck[1] - U[1] * 9 - F[1] * 4 * m, 9, INKS);      // the dark they stand in
    FAN.p[0] = K.neck[0] - U[0] * 20; FAN.p[1] = K.neck[1] - U[1] * 20; FAN.p[2] = K.neck[0]; FAN.p[3] = K.neck[1] + 3; n = 2;
    for (i = 0; i < 6; i++) {
      o = gone - (R.Art.rank8 || RANK)[i];      // rank8: another order in which they are seen (hunt_turn.js)
      PUT[i * 5 + 4] = -1; if (o >= 0.98) continue; q = SIX[i]; a = even(M.atan2(U[1], U[0]) / RAD + (q[0] - (K.clip === 'tell_F' ? 26 : 0) + M.round(LAG[i] / 4) * 4) * sg) * RAD; dx = M.cos(a); dy = M.sin(a); r = q[1] - 4 * (1 - M.abs(m));
      x = K.neck[0] - U[0] * (4 + i * 1.3) - F[0] * 2 * m; y = K.neck[1] - U[1] * (4 + i * 1.3) - F[1] * 2 * m;      // where it went in: down the spine, one under the other
      if (o > 0) r += M.round(o * 4) * 3.5;                                                // it comes out by itself, straight. Then it drops, and the place has it
      if (LOW[K.clip] && dy < -0.2) { o = (y - 1.6) / -dy - 9; if (r > o) r = M.max(5, o); }      // on the floor they go deeper into him
      x += dx * r; y += dy * r; q = i * 5; PUT[q] = x; PUT[q + 1] = y; PUT[q + 2] = dx; PUT[q + 3] = dy; PUT[q + 4] = M.max(0, r - 5); C.next(); sword(x, y, dx, dy, r - 5, true); if (n === 2) { FAN.p[4] = x + dy * 6 * sg; FAN.p[5] = y - dx * 6 * sg; n = 3; } FAN.p[n * 2] = x + dx * 12 + dy * 6 * sg; FAN.p[n * 2 + 1] = y + dy * 12 - dx * 6 * sg; n++; FAN.p[n * 2] = x + dx * 12 - dy * 6 * sg; FAN.p[n * 2 + 1] = y + dy * 12 + dx * 6 * sg; n++;
    }
    for (i = 0; i < 30; i += 5) if (PUT[i + 4] >= 0) sword(PUT[i], PUT[i + 1], PUT[i + 2], PUT[i + 3], PUT[i + 4], false);
    FAN.n = n;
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
    if (K.fg > (far ? 0.5 : 1.5)) { C.hand(h[0], h[1], M.atan2(dy, dx) / RAD, far ? skinF : skin, true, 0); return; } C.next(); C.cap(h[0], h[1], 1.5, h[0], h[1], 1.5, far ? skinF : skin);
  }
  function wrapCol(U, V, T, inner) { return V > 1 - TEETH[U * 12 | 0] ? 0 : inner ? INK : T > 0.35 ? G1 : INK; }
  var TEETH = [0, 0.2, 0.36, 0.1, 0, 0.24, 0.4, 0.12, 0, 0.3, 0.16, 0, 0];
  // The sash is the one thing here that a wind takes, and there is no wind: it stands out behind him whatever he does. Four drawings, six a second, each one held: broad after the
  // knot, one hard fold, then narrow, and torn in two at the end. One more for when he runs. When the last of the six has left him it hangs. [the near piece, the piece behind the fold, its shaded side]
  var DARK = P7.cloth[2], SASH = [
    [[1, 2, -8, 5, -20, 9, -32, 10, -35, 7, -30, 2, -20, 2, -8, -1, 1, -2], [-32, 10, -35, 7, -44, 3, -56, -4, -52, -4.6, -58, -9, -47, -5, -38, -1, -30, 2], [-35, 7, -30, 2, -36, -0.4, -44, 3]],
    [[1, 2, -8, 4, -20, 6, -33, 5, -37, 2, -31, -2, -20, -1, -8, -1, 1, -2], [-33, 5, -37, 2, -46, 4, -60, 3, -55, 0.6, -61, -2, -48, -1, -38, -3, -31, -2], [-37, 2, -31, -2, -38, -3, -46, 1]],
    [[1, 2, -8, 2, -20, 1, -31, -2, -34, -6, -28, -9, -18, -6, -8, -3, 1, -2], [-31, -2, -34, -6, -43, 0, -56, 6, -53, 2, -58, 0, -44, -5, -35, -10, -28, -9], [-34, -6, -28, -9, -35, -10, -43, -4]],
    [[1, 2, -8, 3, -19, 5, -30, 7, -34, 4, -28, -1, -18, -2, -8, -2, 1, -2], [-30, 7, -34, 4, -44, 4, -57, 0, -53, -1, -58, -5, -45, -2, -35, -2.6, -28, -1], [-34, 4, -28, -1, -35, -2.6, -44, 1]],
    [[1, 2, -10, 3.4, -24, 4.4, -38, 4, -41, 1.6, -36, -1.4, -24, -1.6, -10, -2, 1, -2], [-38, 4, -41, 1.6, -52, 2.4, -66, 3, -60, 1, -67, -1, -52, -1.4, -36, -1.4], [-41, 1.6, -36, -1.4, -44, -1.4, -50, 0.6]]], HANG = [[1, 2, -3, 2.4, -6, -4, -6.6, -14, -5.4, -19, -1.4, -17, -0.6, -6], [-6.6, -14, -5.4, -19, -7, -24, -5, -23, -3.4, -26, -1.8, -22, -1.4, -17], [-5.4, -19, -1.4, -17, -2, -20, -4.6, -21]];
  // Held low behind him it lies down along the floor from where it meets it, it does not go through
  var ON = [new Array(18), new Array(18), new Array(8)], dip = 0, was = 0;      // dip: how far it has come down, in degrees
  function laid(P, out, x, y, a) { var i, c = M.cos(a * RAD), s = M.sin(a * RAD), X, Y; for (i = 0; i < P.length; i += 2) { X = P[i] * c - P[i + 1] * s; Y = P[i] * s + P[i + 1] * c; out[i] = X; out[i + 1] = Y + y < 3 ? 1.6 + P[i + 1] * 0.22 - y : Y; } out.length = P.length; return out; }
  function stream(K) {
    var q = K.u[0] > 4.4 ? HANG : K.vx > 60 ? SASH[4] : SASH[M.floor(K.t * 6) & 3], x = K.hip[0] - 1, y = K.hip[1] + 1, low = K.clip === 'tell_F' && q !== HANG, a; dip += ((low ? 40 : 0) - dip) * M.max(0, M.min(1, (K.t - was) * 14)); if (K.t < was) dip = low ? 40 : 0; was = K.t; a = q === HANG ? 0 : dip; if (a > 1) q = [laid(q[0], ON[0], x, y, a), laid(q[1], ON[1], x, y, a), laid(q[2], ON[2], x, y, a)];
    C.next(); C.poly(q[1], RED, x, y, 0); C.poly(q[2], DARK, x, y, 0); C.next(); C.poly(q[0], RED, x, y, 0);
  }

  // The sword: long, plain, a grip and a small bar. The steel goes on last and has no outline: two pixels of white and one of ink along its back, so it is a light on the sun and a line on the paper
  function hilt(C, K) { if (bare) return; var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1]; C.next(); C.line(x - c * 6, y - s * 6, x + c * 1.4, y + s * 1.4, INK, 2); C.line(x + c * 1.8 + s * 2.4, y + s * 1.8 - c * 2.4, x + c * 1.8 - s * 2.4, y + s * 1.8 + c * 2.4, INK, 2); }
  function steel(C, K) {
    if (bare) return;
    var D = C.D, c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), st = K.bm > K.bn, a = st ? K.bm : K.bn, b = st ? K.bn : K.bm, sx = c < 0 ? -1 : 1, sy = s < 0 ? 1 : -1, n = M.round(K.L * D * M.max(M.abs(c), M.abs(s))), bx = M.floor(C.X0 + K.grip[0] * D), by = M.floor(C.Y0 - K.grip[1] * D), w = M.round((b * 2.1 > a ? 2.4 : 1.9) * D), t = M.max(1, M.round(D)), over = !!(K.swN && !K.sb), edge = R.Art.heat8 >= 2 ? RED : INK, i, j, k, q;
    for (i = M.round(3 * D); i <= n; i++) {
      k = M.floor(i * b / a + 0.5); q = i > n - 3 * D ? M.max(1, M.round(w * (n - i) / (3 * D))) : w;
      j = st ? bx + sx * (k + t) : by + sy * k - t; if (!onSun(st ? j : bx + sx * i, st ? by + sy * i : j)) for (j = -t; j < 0; j++) C.glow(st ? bx + sx * (k - j) : bx + sx * i, st ? by + sy * i : by + sy * k + j, edge, over);      // on the paper it is a line on both sides
      for (j = 0; j < q + t; j++) C.glow(st ? bx + sx * (k - j) : bx + sx * i, st ? by + sy * i : by + sy * k + j, j < q ? WHITE : edge, over);
    }
  }

  function still(o) { o.h = [0, 16.2]; o.f = [3.8, 0]; o.g = [-3.4, 0]; return o; }
  function dead(n, r) { return { h: [0, 16.2], n: [r < -10 ? 0.8 : 0.2, r < -10 ? 27.4 : 28], b: r < -10 ? -0.4 : 0.2, f: [3.8, 0], g: [-3.4, 0], a: [6, 14.4], e: -1, s: -30, o: [-3.4, 13], oe: -1, r: r, u: [n, 0, 0, 0] }; }
  var bare = false, HIS;      // bare: his hands are empty, for one drawing (k8b, below)
  G.body('k8', HIS = {
    px: true, from: 'rival', poses: 'rival', scale: [1.45, 1.66], face: 36, shoulder: 8.2, hipw: 2.6, drop: 3.4, arm: [11.4, 11.6], leg: [14.2, 14.2], ankle: 2, blade: 40, head: [8.4, 1.4],
    armw: [2.9, 1.8, 1.5], legw: [3.1, 2.1, 1.6],  cuff: false, smearCol: [WHITE, WHITE, INK, INK],
    guard: hilt, after: steel, live: function (P, s, a) { HIM.x = a.x; HIM.y = a.y; HIM.d = a.flip ? -1 : 1; },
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
      dash: [{ h: [1, 15.4], n: [5, 26], f: [7, 1], g: [-5, 0], a: [-5, 16], r: -2 }, null, null, null], strike: [{ o: [-3.6, 36.6], fg: 0 }, { o: [-3.6, 37.4] }, { o: [4, 34.6] }, null, null] },
    cloth: [
      { id: 'wrap', C: 13, N: 5, th: [4, 356], pin: 'hip', top: [3.6, 4.3], drop: 1, hem: [5.6, 6.4], len: 12, mem: 0.05, air: 2, still: true, col: wrapCol, sub: 2 }
    ],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, up;
      if (K.sin >= 0) six(K);
      stream(K);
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
  // He does not reach the ground: the hilts do. They are driven in, ring, and throw him off again; he hangs on them like a bridge. And then he is up, in one straight line, forward, already coming
  G.fall('k8', {
    launch: [
      { h: [-7, 15], n: [1, 21.6], b: -4, f: [8, 5], g: [4, 2], a: [13, 20], s: -14, o: [12, 14.6], of: 1, r: -50, q: [1.4, -1] },
      { h: [-6, 18.6], n: [-6, 29.4], b: 1.6, f: [8, 10], g: [2, 5], a: [8, 26], s: 0, o: [6, 23], of: 1, r: 12 },
      { h: [-3, 21], n: [-13, 26.6], b: 2.4, f: [11, 17], g: [7, 11], a: [0, 27], s: 20, o: [-8, 17], r: 44 },
      { h: [-1, 20], n: [-13, 22], b: 2.6, f: [13, 18], g: [10, 11], a: [-2, 24], s: 14, o: [-9, 13], r: 66 },
      { h: [0, 17], n: [-12, 17], b: 1, f: [14, 21], g: [12, 14], a: [-1, 19], s: 10, o: [-11, 8], r: 88 }],
    tumble: [
      { h: [0, 13], n: [-11.6, 12], b: -0.6, f: [14, 18], g: [13, 12], a: [0, 15], s: 10, o: [-12, 4], r: 96 },
      { h: [-0.6, 10.6], n: [-12, 9.6], b: -1.6, f: [14, 9], g: [11, 4], a: [-1, 11], s: 0, o: [-15, 2], r: 104 },
      { h: [-0.4, 17], n: [-11.6, 19.6], b: 3, f: [10, 6], g: [6, 2.6], a: [1, 21], s: 16, o: [-8, 12], r: 70 },
      { h: [-0.6, 13], n: [-11.4, 14], b: 1.4, f: [10, 0], g: [6, 0], a: [1, 12], s: -4, o: [-9, 6], r: 84 },
      { h: [-0.4, 13.8], n: [-11, 15], b: 2, f: [10, 0], g: [6, 0], a: [1.6, 13], s: -4, o: [-8.6, 7], r: 76 }],
    rise: [
      { h: [-0.4, 13.8], n: [-11, 15], b: 2, f: [10, 0], g: [6, 0], a: [1.6, 13], s: -4, o: [-8.6, 7], r: 76 },
      { h: [1.6, 13.4], n: [-3.4, 24], b: 1.6, f: [9, 0], g: [-1, 0], a: [6, 14], s: -10, o: [-10, 17], r: 22 },
      { h: [3.4, 13], n: [9.6, 23], b: -0.4, f: [12, 0], g: [-11, 0.8], a: [2, 12], s: 206, o: [-1, 16], r: -10 },
      { h: [0.4, 16.2], n: [1.4, 28], b: 0.2, f: [3.8, 0], g: [-3.4, 0], a: [7, 14.6], e: -1, s: -40, o: [-3.4, 13], oe: -1, r: 0 }]
  }, { tumble: [45, 65, 80, 60, 90], rise: [50, 80, 170, 150] }, { tumble: [0.2, 0.7, 0.5, 0.3, 0], rise: [0, 0, 0.6, 0] });
  // The same man without his sword: the hunt, once he has thrown it away (scene7_hands.js). The six in his back stay where they are
  (function () { var q = {}, k; for (k in HIS) if (k !== 'stand' && k !== 'id') q[k] = HIS[k]; q.blade = 4; q.guard = null; q.after = null; q.draw = function (C, K) { bare = true; HIS.draw.call(this, C, K); bare = false; }; G.body('k8b', q);
    q = G.OWN.k8b; ['launch', 'tumble', 'rise'].forEach(function (k) { var d = R.Art.anim('k8b', k), e = R.Art.anim('k8', k); q[k] = G.OWN.k8[k]; ['n', 'dur', 'total', 'snap'].forEach(function (i) { d[i] = e[i]; }); });      // and he falls as he always did
  })();
})(globalThis.RIVAL = globalThis.RIVAL || {});
