// SHOW ME MY RIVAL - THE ASHEN (ash7), the player's own fighter in all seven movements of the last fight: small, heavy, stubborn.
// Warm brown and ash, linen on the forearms, a sword that has been broken and put together again with iron. No gold: gold is the Rival's.
// The face under the hood is wrapped in the same linen as the arms: bone, one turn of it in shade, and one dark slit to look through. The hood runs out into a torn point that
// hangs down the back and swings after every move. Drawn on the grid that is shown (px): flat tones, few folds.
// See ART7.md, "Bodies". Two hands on the hilt: u: [1] in a pose lays the far hand on it, whatever `o` says.
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, WO = P7.wood, BO = P7.bone, ST = P7.steel, SN = P7.stone;

  // Fourteen colours and no more: night 0; wood 0 .. 5; stone 2, 3, 4; steel 1, 3, 5; bone 3 for the wraps.
  var CO = [WO[0], WO[1], WO[2], WO[3], WO[4], WO[5]];
  function pick(t) { return CO[t < 0 ? 0 : t > 5 ? 5 : t]; }

  // ---------------------------------------------------------------- cloth: broad folds, drawn where they are, and a hem of a few big rags
  var DOWN = false, OVER = false, ASH = true;                                                        // OVER: the second pass of a cloth: only what faces you, laid over the body
  var RAG = new Float32Array(129); (function () { var p = [0, 0.02, 0.07, 0.15, 0.10, 0, 0.19, 0.14, 0.22, 0.0, 0.31, 0.17, 0.36, 0.02, 0.45, 0.12, 0.50, 0, 0.58, 0.15, 0.64, 0.02, 0.73, 0.16, 0.78, 0, 0.88, 0.12, 1, 0.03], i, k = 0, u; for (i = 0; i < 129; i++) { u = i / 128; while (k + 4 < p.length && p[k + 2] < u) k += 2; RAG[i] = p[k + 1] + (p[k + 3] - p[k + 1]) * (u - p[k]) / (p[k + 2] - p[k]); } })();
  function rag(U) { return RAG[U * 128 & 127]; }
  var CLOAKF = C.folds([0, -1, 0.05, 1, 0.10, 0, 0.17, -1, 0.22, 0, 0.27, 1, 0.33, 0, 0.40, -1, 0.46, 0, 0.55, -1, 0.62, 0, 0.70, 1, 0.76, 0, 0.84, -1, 0.92, 0]);
  var SKIRTF = C.folds([0, 0, 0.10, -1, 0.17, 0, 0.27, -1, 0.34, 0, 0.44, -1, 0.5, 0, 0.62, -1, 0.7, 0, 0.8, -1, 0.88, 0]);
  function cloakCol(U, V, T, inner) {
    if (V > 1 - rag(U) || inner && OVER) return 0;
    if (inner) return V > 0.86 - rag(U) ? WO[1] : WO[0];
    return pick(2 + (V > 0.12 ? CLOAKF(U) : 0) + (T > 0.62 && V < 0.45 ? 1 : T < 0.02 ? -1 : 0));
  }
  function capeCol(U, V, T, inner) {
    if (V > 1 - rag(U + 0.2 > 1 ? U - 0.8 : U + 0.2) * 1.3 || inner && OVER) return 0;
    if (inner) return WO[0];
    if (ASH) return V > 0.74 || T < -0.1 ? SN[2] : T > 0.3 && V < 0.5 ? SN[4] : SN[3];             // ash-grey over the brown of the cloak
    return pick(V > 0.72 ? 2 : T > 0.38 ? 4 : T > -0.1 ? 3 : 2);
  }
  function tailCol(U, V, T, inner) { return V > 0.86 && U < 0.5 ? 0 : V > 0.78 ? WO[2] : U > 0.55 ? WO[4] : WO[3]; }
  function skirtCol(U, V, T, inner) {
    if (V > 1 - rag(U) * 0.8) return 0; if (inner) return WO[0];
    if (DOWN) return pick(2 + SKIRTF(U));
    return V > 0.86 - rag(U) * 0.8 ? WO[1] : SKIRTF(U) < 0 ? SN[2] : SN[3];
  }

  function linenCol(U, V, T, inner) { return ASH ? V > 0.8 ? WO[5] : BO[3] : V > 0.85 ? WO[3] : WO[4]; }                  // the loose end of the bandage: the quickest thing on him

  // A cloak at full speed is not a line: it is a broad piece of wool with a wave running out of it. The way it streams, in degrees: along the floor, down a wall, straight up in a fall
  var FLY = { sprint: 172, wallrun: 262, wallclash: 262, ride: 94 }, flyN = -1, flyA = 172;                 // flyN: how much of it, eased in and out by live; -1 = a still
  function fly(K) {
    var q = K.cloak, C_ = q.C, N = q.N, m = flyN < 0 ? FLY[K.clip] ? 1 : 0 : flyN, i, j, o, v, a, c, s, x = 0, y = 0, w, u, l, st;
    if (flyN < 0) flyA = FLY[K.clip]; flyN = -1; if (m < 0.02) return;
    for (j = 0; j < C_; j++) { x += q.x[C_ + j] / C_; y += q.y[C_ + j] / C_; }
    for (i = 2; i < N; i++) {
      v = (i - 1) / (N - 2); st = 29 / (N - 2); a = flyA + M.sin(K.t * 17 - v * 4.6) * (8 + 26 * v); c = M.cos(a * RAD); s = M.sin(a * RAD); x += c * st; y += s * st; w = 6 + 3.4 * v; w *= 0.8 + 0.3 * M.sin(K.t * 17 - v * 4.6 + 1.4); l = m * M.min(1, v * 2.2);
      for (j = 0; j < C_; j++) {
        o = i * C_ + j; u = 1 - j / (C_ - 1) * 2; a = u * w;
        q.x[o] += (x - s * a - q.x[o]) * l; q.y[o] += (y + c * a - q.y[o]) * l; q.z[o] += (-u * 4 + M.cos(u * 5 + v * 3) * 2 - 4 - q.z[o]) * l;
      }
    }
  }

  // ---------------------------------------------------------------- the hood: four drawings of it, as one draws a head for a sheet: from the side, towards you, turned back, from behind.
  // All in units from the middle of the head, for one who looks to the right. The tilt goes in steps of ten degrees
  // The brow stands out over the face, the crown leans back and runs out behind: there the torn point hangs on (cloth 'tail')
  var H1 = [-4.4, -5.0, -5.4, -1.6, -6.6, 1.0, -7.8, 4.4, -5.0, 6.2, -1.6, 7.6, 1.6, 7.0, 4.6, 5.0, 6.6, 2.4, 5.4, 1.4, 5.2, -2.6, 3.6, -5.0, 1.0, -6.0, -3.0, -6.2];
  var L1 = [-5.4, 5.4, -1.6, 7.6, 1.6, 7.0, 4.6, 5.0, 6.6, 2.4, 4.2, 3.0, 2.0, 4.2, -1.0, 5.4], S1 = [-8.4, 2.6, -5.4, 1.6, -3.0, -1.0, -1.4, -4.0, 1.0, -6.6, -4.0, -6.8, -7.8, 0];
  var F1 = [0.2, 1.6, 1.8, 3.0, 5.8, 2.6, 6.2, -2.4, 4.4, -5.2, 1.4, -5.2, 0.2, -3];
  var H2 = [-4.8, -4.8, -5.8, -1, -5.4, 2.8, -3.0, 5.6, 0.4, 7.4, 3.0, 5.6, 5.4, 2.8, 5.8, -1, 4.8, -4.8, 2, -6, -2, -6], L2 = [-3.6, 4.4, 0.4, 7.2, 3, 5.4, 4.6, 3.0, 2.2, 4.0, 0.2, 4.6], S2 = [-6, 1, -4, 0, -3.2, -4, -1, -6.6, -6, -6.6];
  var F2 = [-3.6, 1.8, -1.8, 3.2, 2, 3.2, 3.8, 1.8, 3.6, -3, 2, -5, -2, -5, -3.6, -3];
  var H4 = [-5.2, -4.8, -5.6, -0.6, -4.8, 2.8, -2.2, 5.8, 0.8, 7.0, 3.0, 5.6, 5.0, 3.6, 4.4, 1.6, 5.2, -1.6, 4.4, -4.8, 1.0, -6.0, -3.0, -6.0], L4 = [-0.4, 6.0, 2.6, 5.4, 4.8, 3.6, 4, 1, 2.4, 0.8, 1, 3], S4 = [-5.8, 0, -3.6, -0.6, -2.4, -3.4, 0.6, -4.6, 0.6, -6.4, -6, -6.4];
  // the wraps, set pixel by pixel: b bone, d a turn of it in shade, k the slit. From the side (he looks right), and towards you
  var W1 = ['.bbbb', 'bbbbd', 'dkkkk', 'bbbbb', 'bbddb', 'ddbb.', '.bb..'], W2 = ['.bbbb.', 'dbbbbb', 'kkkkkk', 'bbbbbb', 'dddbbb', '.bbdd.', '..bb..'], WB = new Uint8Array(20 * 20);
  function wraps(K, m, front) {
    var L = front ? W2 : W1, n = L[0].length, D = C.D, w = M.round(n * D), h = M.round(7 * D), i, j, c, a = K.hr * RAD, x = (front ? 0.2 : 2.9) * m, y = -0.8;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { c = L[M.min(6, M.floor(j / D))].charAt(M.min(n - 1, M.floor((m < 0 ? w - 1 - i : i) / D))); WB[j * w + i] = c === 'b' ? BO[3] : c === 'd' ? WO[4] : c === 'k' ? NI[0] : 0; }
    C.next(); C.stamp(WB, w, h, K.head[0] + x * M.cos(a) - y * M.sin(a), K.head[1] + x * M.sin(a) + y * M.cos(a), K.hr);
  }
  function flat(p, c, K, m) { C.poly(p, c, K.head[0], K.head[1], m < 0 ? -K.hr : K.hr, m); }
  function tailAt(K, o) { var w = C.near(0, 34 + K.look), a = K.r * RAD, c = M.cos(a), s = M.sin(a), x = w > 118 || w < -90 ? 4.4 : -4.4; o[0] = K.head[0] + x * c - 3.6 * s; o[1] = K.head[1] + x * s + 3.6 * c; o[2] = 0; }
  function head(K) {
    var w = C.near(0, 34 + K.look), m = 1, a, c, s, x, y; K.hr = C.step(K.r, 10);
    if (w > 118 && w < 200) { m = -1; w = 180 - w; } else if (w < -30 || w >= 200) w = 200;                    // m: he looks the other way. 200: his back
    C.next();
    if (w === 200) { m = C.near(0, 34 + K.look) > -90 ? 1 : -1; flat(H4, WO[3], K, m); flat(S4, WO[2], K, m); flat(L4, WO[4], K, m); C.sheet(K.tail, 0); return; }
    if (m < 0) { a = K.hr; K.hr = a; }
    if (w > 72) { flat(H2, WO[3], K, m); flat(S2, WO[2], K, m); flat(L2, WO[4], K, m); C.sheet(K.tail, 0); flat(F2, NI[0], K, m); x = 0.9; if (ASH) wraps(K, m, true); } else { flat(H1, WO[3], K, m); flat(S1, WO[2], K, m); flat(L1, WO[4], K, m); C.sheet(K.tail, 0); flat(F1, NI[0], K, m); x = 3.0; if (ASH) wraps(K, m, false); }
    if (ASH) return;                                                                                                 // k4 has nobody in his hood: one point that looks out
    a = K.hr * RAD; c = M.cos(a); s = M.sin(a); x *= m; y = -0.5; if (K.eye !== false) C.px(K.head[0] + x * c - y * s, K.head[1] + x * s + y * c, BO[3]);        // the one thing in there that looks out
  }

  // ---------------------------------------------------------------- the body
  function turns(t, along) { return along * 1.0 % (3.2 * C.D) < C.D * 0.95 && along > C.D ? 0 : t; }                     // a turn of the bandage every hand's breadth
  var sleeve = mat([WO[1], WO[2], WO[3]], 0, 3), sleeveF = mat([WO[0], WO[1], WO[1]], 0, 3), linen = mat([WO[3], WO[4], WO[5]], 0, 3), linenF = mat([WO[1], WO[2], WO[3]], 0, 3), wrap = mat([WO[4], BO[3], BO[3]], 0, 3, turns), wrapF = mat([WO[2], WO[4], WO[4]], 0, 3, turns);
  var hose = mat([SN[2], SN[2], SN[3]], 0, 3), hoseF = mat([WO[0], SN[2], SN[2]], 0, 3), shin = mat([WO[2], WO[3], WO[4]], 0, 3), shinF = mat([WO[1], WO[2], WO[2]], 0, 3);
  var hide = mat([SN[2], SN[2], SN[3]], 0, 3), rings = mat([NI[0], ST[1], ST[1]], 0, 3), iron = mat([ST[1], ST[1], ST[3]], 0, 3), palm = mat([WO[2], WO[4], WO[4]], 0, 3), palmF = mat([WO[1], WO[2], WO[3]], 0, 3);
  // an arm: sleeve, a bandaged forearm, a hand of three pixels by three closed on something. what: as C.arm
  function limb(K, B, far, what) {
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, w = B.armw, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    if (what !== 2) { C.next(); C.cap(s[0], s[1], w[0], e[0], e[1], w[1], far ? sleeveF : sleeve); }
    if (what === 1) return;
    C.next(); C.cap(e[0], e[1], w[1], h[0] - dx * 1.6, h[1] - dy * 1.6, w[2], ASH ? far ? wrapF : wrap : far ? linenF : linen);
    if (K.fg > (far ? 0.5 : 1.5)) { C.hand(h[0], h[1], M.atan2(dy, dx) / RAD, far ? linenF : palm, true, 0); return; }
    C.next(); C.cap(h[0], h[1], 1.5, h[0], h[1], 1.5, far ? palmF : palm);
  }
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, w = 0.84 + 0.16 * M.abs(K.cos);
    C.next(); C.cap(m[0], m[1], 4.1 * w, h[0], h[1] + 0.4, 4.2 * w, hide); C.cap(n[0] - U[0] * 4.2, n[1] - U[1] * 4.2, 4.1 * w, m[0], m[1], 4.1 * w, hide);
    C.line(h[0] - F[0] * 4, h[1] + 2 - F[1] * 4, h[0] + F[0] * 4, h[1] + 2 + F[1] * 4, WO[1], 2); if (K.cos > 0) C.px(h[0] + 1.8, h[1] + 2, ST[3]);
  }
  function gorget(K) {                                                     // the collar of rings: one dark band that lifts the hood off the shoulders
    var n = K.neck, U = K.U, F = K.F, k = K.sin; C.next(); C.cap(n[0] - U[0] * 2 + F[0] * 1.3 * k, n[1] - U[1] * 2 + F[1] * 1.3 * k, 3, n[0] + F[0] * k, n[1] + F[1] * k, 3, rings);
  }

  // ---------------------------------------------------------------- the sword: broad, broken once and put together with an iron sleeve. Laid pixel by pixel on an even slope
  function sword(K, B) {
    if (R.Art.bareYou7) return;      // 2.0, bare hands: your hands are empty too
    var D = C.D, L = K.L, c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1], n, w = M.round((K.bn && K.bm && K.bn / K.bm < 2.1 && K.bm / K.bn < 2.1 ? 2.9 : 2.2) * D), st = K.bm > K.bn, a = st ? K.bm : K.bn, b = st ? K.bn : K.bm, sx = c < 0 ? -1 : 1, sy = s < 0 ? 1 : -1, bx, by, i, k, q, X, Y, m, whole = B.blade / (L || 1), q0, t;
    if (L < 2) return; n = M.round(L * D * M.max(M.abs(c), M.abs(s))); bx = M.floor(C.X0 + x * D); by = M.floor(C.Y0 - y * D); C.next(); m = M.round(n * M.min(1, whole) * 0.52); if (w < 2) w = 2;
    if (s < -0.9 && whole > 1.16) t = 0; else t = M.round(2 * D);                                              // t: the point. None while it stands in the ground
    for (i = M.round(1.5 * D); i <= n; i++) {
      k = M.floor(i * b / a + 0.5); q0 = i > n - t ? M.max(1, M.round(w * (n - i) / (t + 1))) : w; X = bx + sx * (st ? k : i); Y = by + sy * (st ? i : k); X += st ? sx * (w >> 1) : 0; Y -= st ? 0 : w >> 1;
      if (i === m + M.round(6 * D) || i === m + M.round(6 * D) + 1 && D > 1.4) q0--;                          // the one notch that is worth drawing
      for (k = 0; k < q0; k++) { q = i >= m && i < m + 2 * D ? ST[1] : k === 0 ? ST[5] : ST[3]; q = q0 < w && i <= n - t ? k === 0 ? ST[3] : q : q; C.set(st ? X - sx * k : X, st ? Y : Y + k, q); }
    }
    q = y < 3 && M.abs(s) < 0.2 ? 1.2 : 2.8;                                 // lying flat, the guard lies flat too
    C.next(); C.line(x - c * 4.4, y - s * 4.4, x + c * 1, y + s * 1, WO[1], 2); C.line(x + c * 1.6 + s * q, y + s * 1.6 - c * q, x + c * 1.6 - s * q, y + s * 1.6 + c * q, ST[3], 2); C.cap(x - c * 5.2, y - s * 5.2, 1, x - c * 5.2, y - s * 5.2, 1, iron);
  }

  // the far hand on the hilt, exactly, whatever the pose between two key poses says
  function twoHands(K, B) {
    var w = K.u[0], c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x, y, ax = K.shF[0], ay = K.shF[1], dx, dy, d, L1 = B.arm[0], L2 = B.arm[1], p, h, sd;
    if (w < 0.02) return; x = K.handF[0] + (K.grip[0] - c * 3.7 - K.handF[0]) * w; y = K.handF[1] + (K.grip[1] - s * 3.7 - K.handF[1]) * w;
    dx = x - ax; dy = y - ay; d = M.sqrt(dx * dx + dy * dy) || 0.01; if (d > L1 + L2) { p = L1; h = 0; } else { p = (d * d + L1 * L1 - L2 * L2) / (2 * d); h = M.sqrt(M.max(0, L1 * L1 - p * p)); }
    K.handF[0] = x; K.handF[1] = y; sd = K.u[1] ? 1 : -1; K.elF[0] = ax + dx / d * p - sd * dy / d * h; K.elF[1] = ay + dy / d * p + sd * dx / d * h;
  }

  // what you do while you think: you breathe, and every five seconds you take a better grip. k4 plays it too, and a little sooner than you (body7_4.js).
  // P: a pose in game units; t: seconds of standing; w: how much of it
  function habit(P, t, w) {
    var b = 0.5 - 0.5 * M.cos(t * 1.9), g = (t + 3.4) % 5.2, d, u; P[3] -= b * 0.9 * w; P[1] -= b * 0.35 * w; P[4] -= b * 0.25 * w; P[12] -= b * 0.8 * w; P[20] -= b * 3 * w;
    if (g > 1.5) return; d = M.sin(M.min(1, g / 0.5) * M.PI / 2); u = g > 0.75 ? 1 - (g - 0.75) / 0.75 : 1; u = d * u * u * (3 - 2 * u) * w;          // the weight goes to the back foot, the point comes up, the eyes go down to the hands
    P[0] -= 1.8 * u; P[2] -= 2.6 * u; P[3] -= 1.0 * u; P[11] -= 0.8 * u; P[12] += 1.6 * u; P[14] += 24 * u; P[20] -= 13 * u;
  }
  G.habit = habit;

  G.body('ash7', {
    px: true, from: 'player', poses: 'player', scale: [1.32, 1.42], face: 42, shoulder: 5.6, hipw: 2.3, drop: 3.3, arm: [8, 7.8], leg: [7.3, 7.4], ankle: 2, blade: 25, head: [5.6, 1.5],
    armw: [2.0, 2.0, 1.5], legw: [3.0, 2.0, 2.0], cuff: false,
    mat: { arm: sleeve, armF: sleeveF, glove: linen, gloveF: linenF, leg: hose, legF: hoseF, boot: shin, bootF: shinF },
    solid: [4.8, 4.6, 3.3],
    cloth: [
      { id: 'cloak', C: 15, N: 9, th: [58, 302], pin: 'neck', top: [2.6, 3.4], drop: 1.4, yoke: [4.6, 7.0, 3.0, 0.8], hem: [9, 10], len: function (th) { var b = 0.5 - 0.5 * M.cos(th * RAD); return 17 + 6 * b; }, mem: 0.07, lean: 1.1, air: 3, weight: 160, damp: 3, follow: 0.35, col: cloakCol, sub: 2 },
      { id: 'cape', C: 15, N: 4, th: [10, 350], pin: 'neck', top: [2.8, 3.6], drop: 0.2, yoke: [4.9, 7.4, 2.4, 0.9], hem: [6.4, 9.0], len: 5.4, mem: 0.08, air: 2, follow: 0.45, col: capeCol, sub: 2, solid: false },
      { id: 'skirt', C: 13, N: 4, th: [2, 358], pin: 'hip', top: [3.5, 4.2], drop: -1.2, hem: [5.4, 6.2], len: 7.4, mem: 0.06, air: 2, col: skirtCol, sub: 2 },
      { id: 'strip', chain: true, N: 7, len: 9, w: 1.7, ph: 1, air: 3.2, damp: 4, mem: 0.004, at: function (K, o) { o[0] = K.hand[0] * 0.7 + K.el[0] * 0.3; o[1] = K.hand[1] * 0.7 + K.el[1] * 0.3; o[2] = 6; }, col: linenCol, solid: false },
      { id: 'tail', chain: true, N: 6, len: 11.5, w: 4, wid: function (v) { return v < 0.2 ? 6 : 5.6 - 3.8 * v; }, dir: [-0.62], ph: 2, air: 1.5, damp: 4, mem: 0.09, weight: 340, flutter: 0.4, at: tailAt, col: tailCol, solid: false }
    ],
    over: {
      idle: [
        { h: [-0.4, 10.4], n: [1.4, 18.8], b: -0.5, f: [5.6, 0], g: [-5.4, 0], a: [7.6, 11.2], s: -40, u: [1], r: -5 },
        { h: [-0.4, 10.2], n: [1.5, 18.4], b: -0.6, f: [5.6, 0], g: [-5.4, 0], a: [7.6, 10.8], s: -41, u: [1], r: -7 },
        { h: [-0.4, 10], n: [1.5, 18.1], b: -0.7, f: [5.6, 0], g: [-5.4, 0], a: [7.6, 10.4], s: -42, u: [1], r: -8 },
        { h: [-0.4, 10.2], n: [1.4, 18.5], b: -0.5, f: [5.6, 0], g: [-5.4, 0], a: [7.6, 10.9], s: -41, u: [1], r: -6 }],
      tell_S: [
        { h: [-0.6, 10], n: [0.6, 18.4], f: [5.6, 0], g: [-5.6, 0], a: [6, 16], s: 70, u: [1] },
        { h: [-2, 9.6], n: [-0.6, 18.2], b: 0.5, f: [6.6, 0], g: [-6.4, 0], a: [-2, 22], s: 112, e: 0, u: [1, 0, 1], r: -3 },
        { h: [-3, 8.8], n: [-2, 17.4], b: 1.2, f: [8, 0], g: [-7.4, 0], a: [-8.4, 21.4], e: 1, s: 146, u: [1, 0, 1], r: -2, gl: 0.3 },
        { h: [-2.7, 9.1], n: [-1.6, 17.8], b: 1.1, f: [8, 0], g: [-7.4, 0], a: [-8, 22], e: 1, s: 138, u: [1, 0, 1], r: -4, gl: 1 },
        { h: [-2.8, 9], n: [-1.7, 17.6], b: 1.1, f: [8, 0], g: [-7.4, 0], a: [-8.1, 21.8], e: 1, s: 140, u: [1, 0, 1], r: -4, gl: 0.35 }],
      tell_G: [
        { h: [0, 9.6], n: [1.2, 17.6], f: [6, 0], g: [-6, 0], a: [8.6, 13], s: 60, o: [8.6, 15], of: 1 },
        { h: [-0.6, 7.6], n: [0.6, 15.6], b: -0.6, f: [8, 0], g: [-8, 0], a: [10, 10], s: 82, o: [11, 16], of: 1, r: -7 },
        { h: [-1, 6.6], n: [0.2, 14.4], b: -0.8, f: [9, 0], g: [-9.4, 0], a: [10.4, 8.6], s: 93, o: [10.6, 15.4], of: 1, r: -9, gl: 0.3 },
        { h: [-0.9, 7], n: [0.2, 15], b: -0.7, f: [9, 0], g: [-9.4, 0], a: [10.4, 9.2], s: 90, o: [10.8, 16], of: 1, r: -7, gl: 1 },
        { h: [-1, 6.8], n: [0.2, 14.7], b: -0.7, f: [9, 0], g: [-9.4, 0], a: [10.4, 8.9], s: 90, o: [10.8, 15.7], of: 1, r: -8, gl: 0.35 }],
      strike: [
        { h: [-3, 8.8], n: [-2.2, 17.4], b: 1.4, f: [6.4, 0], g: [-7.4, 0], a: [-8, 22.6], e: 1, s: 152, u: [1, 0, 1], r: 0 },
        { h: [0, 8.8], n: [0, 17.6], b: 1.6, f: [8.6, 1.2], g: [-8, 0], a: [-6.4, 24], e: 1, s: 164, u: [1, 0, 1], r: 0 },
        { h: [2.4, 8.2], n: [5, 16], f: [10, 0], g: [-9, 0.5], a: [4.4, 24.6], s: 118, u: [1], r: -4 },
        { h: [3.2, 7.2], n: [6.8, 14.9], b: -1.2, f: [10.6, 0], g: [-10.4, 0.6], a: [14.2, 12.7], s: -19, u: [1], r: -9 },
        { h: [3, 6.4], n: [8, 12.2], b: -1.6, f: [10.6, 0], g: [-9.6, 0], a: [11, 7], s: -48, u: [1], r: -16 }],
      clash: [
        { h: [0.6, 8], n: [4.4, 15.8], f: [8, 0], g: [-10, 0], a: [12.6, 13.4], s: 48, u: [1], r: -6 },
        { h: [1, 7.4], n: [5, 15.4], b: -0.6, f: [8.4, 0], g: [-11, 0], a: [13.4, 13.6], s: 58, u: [1], r: -10 },
        { h: [0, 8], n: [3.2, 16], f: [7, 0], g: [-10, 0], a: [12, 14.2], s: 62, u: [1], r: -5 },
        { h: [-1.4, 9], n: [-0.4, 17.4], f: [6, 0], g: [-7, 0], a: [8, 13.4], s: 52, u: [1], r: 0 }],
      lock: [
        { h: [-2.6, 7.4], n: [2.6, 14.9], b: -0.6, f: [6, 0], g: [-12, 0], a: [12, 14.2], s: 68, u: [1], r: -8 },
        { h: [-1.8, 7.2], n: [3.6, 14.5], b: -0.8, f: [6, 0], g: [-12, 0], a: [13, 14.8], s: 72, u: [1], r: -14 }],
      thrust: [
        { h: [-5, 7.6], n: [-3, 15.8], b: 0.4, f: [4.6, 0], g: [-9.4, 0], a: [-10, 13.4], s: 3, e: 1, o: [6, 15.6], of: 1, r: -4 },
        { h: [3, 6], n: [9.4, 13], f: [13, 0], g: [-13, 0.5], a: [21, 11.4], s: 0, o: [0.6, 14.6], oe: 1, fg: 1, l: 18, r: -8 },
        { h: [3, 5.8], n: [9.4, 12.6], b: -0.4, f: [13, 0], g: [-13, 0.5], a: [20.6, 10.8], s: 0, o: [0.4, 14.4], oe: 1, fg: 1, l: 18, r: -10 },
        { h: [0, 8], n: [5, 15.6], f: [9, 0], g: [-8, 0], a: [13, 10.4], s: -16, u: [0.6], r: -6 }],
      iai: [
        { h: [4.6, 6], n: [10.4, 13.2], f: [15, 0], g: [-12, 0.5], a: [22, 12.8], s: 4, l: 18, o: [1.6, 13], oe: 1, r: -8 },
        { h: [4.6, 6.4], n: [9.6, 14], f: [15, 0], g: [-12, 0.4], a: [21, 16.4], s: 22, o: [1, 12], r: -4 },
        { h: [4, 7], n: [8, 14.8], f: [14, 0], g: [-11, 0], a: [16, 9.6], s: -26, r: -8 }],
      feint: [
        { h: [-1, 8.8], n: [0.6, 16.6], f: [6, 0], g: [-6, 0], a: [-6, 21], e: 1, s: 128, u: [1, 0, 1], r: -4 },
        { h: [1, 7.4], n: [3.6, 14.6], f: [9, 0], g: [-7, 0], a: [-4, 12], s: 180, o: [10, 13], fg: 1, y: 20, t: -14, r: -10 },
        { h: [2, 6], n: [4.6, 12.6], b: -1, f: [10, 0], g: [-8, 0.5], a: [-7, 8], s: 196, o: [10, 9], y: 40, t: -30, r: -12 },
        { h: [2, 6], n: [5.4, 12.2], b: -1, f: [10, 0], g: [-9, 0.5], a: [-6, 7], s: 186, o: [10.6, 10], y: 24, t: -16, r: -12 },
        { h: [3.8, 6.4], n: [9.4, 13.4], f: [12.6, 0], g: [-11, 0.6], a: [19.4, 11.6], s: 6, o: [0, 15], oe: 1, fg: 1, r: -8 },
        { h: [3, 7], n: [7.6, 14.4], f: [12, 0], g: [-9, 0], a: [14, 9.6], s: -14, o: [8, 9], r: -8 }],
      kneel: [
        { h: [-3.8, 5.8], n: [0, 14.2], b: -1.4, f: [5, 0], g: [-9.6, 0], a: [10.8, 12], s: -90, w: [11.6, 8.8], l: 8.4, o: [10.6, 11.4], of: 1, y: -16, t: 16, r: -30, q: [0.8, -1.2] },
        { h: [-3.8, 6], n: [-0.2, 14.9], b: -1, f: [5, 0], g: [-9.6, 0], a: [10.8, 12.2], s: -90, w: [11.6, 9], l: 8.5, o: [10.6, 11.6], of: 1, y: -16, t: 16, r: -22, q: [0.6, -0.8] }],
      rise: [
        { h: [-3.2, 5.8], n: [1, 14], b: -1.4, f: [5.4, 0], g: [-8.6, 0], a: [11, 12.4], s: -90, w: [11.8, 9.2], l: 8.7, o: [10.8, 11.8], of: 1, y: -16, t: 16, r: -20 },
        { h: [-1, 8.4], n: [2.4, 16.4], b: -1.2, f: [6, 0], g: [-5.6, 0], a: [11, 14], s: -88, w: [11.8, 10.8], l: 10.3, o: [11.4, 13.4], of: 1, y: -16, t: 16, r: -14 },
        { h: [0, 10], n: [1.8, 18.2], f: [5.4, 0], g: [-4.4, 0], a: [9.6, 12.4], s: -62, u: [1], r: -8 },
        { h: [-0.4, 10.4], n: [1.4, 18.8], b: -0.5, f: [5.6, 0], g: [-5.4, 0], a: [7.6, 11.2], s: -42, u: [1], r: -4 }],
      stagger: [
        { h: [1, 9], n: [-4.6, 16.6], b: 2.2, f: [6, 0], g: [-6, 0], a: [0.6, 25], s: 104, o: [6, 21], oe: 1, fg: 1, r: 26 },
        { h: [-1, 8.6], n: [-5.6, 15.4], b: 2.4, f: [7, 1.4], g: [-8, 0], a: [-9, 21], e: 1, s: 146, o: [5, 19], oe: 1, fg: 1, r: 20 },
        { h: [-2.6, 8], n: [-2, 15.4], f: [5, 0], g: [-9, 0], a: [-8, 11], s: 214, o: [6, 10], fg: 1, r: -4 },
        { h: [-3.2, 6.6], n: [0.2, 13.6], b: -1.4, f: [6, 0], g: [-9, 0], a: [10, 11], s: -76, l: 11.4, o: [6, 7], of: 1, r: -20 },
        { h: [-3.6, 5.8], n: [0, 12.9], b: -1.8, f: [6, 0], g: [-9.4, 0], a: [10.4, 11.6], s: -86, w: [11.2, 8.4], l: 8.0, o: [10.2, 11], of: 1, y: -16, t: 16, r: -32, q: [0.8, -1.4] },
        { h: [-3.6, 5.9], n: [-0.2, 13.4], b: -1.6, f: [6, 0], g: [-9.4, 0], a: [10.4, 11.7], s: -86, w: [11.2, 8.5], l: 8.1, o: [10.2, 11.1], of: 1, y: -16, t: 16, r: -28, q: [0.6, -1.1] },
        { h: [-3.6, 5.6], n: [0.2, 12.5], b: -2, f: [6, 0], g: [-9.4, 0], a: [10.4, 11.5], s: -86, w: [11.2, 8.3], l: 7.9, o: [10.2, 10.9], of: 1, y: -16, t: 16, r: -35, q: [1, -1.6] }],
      slash2: [
        { h: [-3, 7], n: [0.6, 13.6], b: -0.6, f: [6.4, 0], g: [-8, 0], a: [-7, 8], s: 206, o: [5, 8], of: 1, r: -8 },
        { h: [1, 7.4], n: [5, 14.4], b: -0.6, f: [9, 0], g: [-8, 0], a: [9, 6], s: -28, u: [1], r: -10 },
        { h: [3.6, 11], n: [3.6, 19.6], b: 1.2, f: [9, 0], g: [-6.6, 0.6], a: [12.6, 25.4], s: 52, u: [1], r: 10 },
        { h: [3.4, 11.4], n: [2, 20], b: 1.6, f: [8, 0], g: [-5, 1], a: [7, 28.6], s: 108, u: [1], r: 14 },
        { h: [1, 10], n: [1.4, 18.6], f: [6, 0], g: [-5, 0], a: [8.6, 17], s: 62, u: [1], r: 0 }],
      parry: [
        { h: [-3, 8.8], n: [-3.4, 17.4], b: 1, f: [6, 0], g: [-9, 0], a: [8, 21.6], e: 1, s: -56, o: [11.4, 13.4], of: 1, r: 4 },
        { h: [-4, 8.8], n: [-5, 17.2], b: 1, f: [6, 0], g: [-10, 0], a: [6.4, 20], e: 1, s: -32, o: [3, 12], r: 4 },
        { h: [-2, 9], n: [-1, 18], f: [5, 0], g: [-7, 0], a: [8, 15], s: 35, u: [1], r: 0 }],
      dash: [
        { h: [-3, 8], n: [3, 14.6], b: -0.5, f: [5, 0], g: [-10, 0], a: [-6, 9], s: 204, o: [8, 11], r: -8 },
        { h: [1, 8.4], n: [8, 14.6], f: [12.6, 3.4], g: [-12, 1.6], a: [-3, 9], s: 194, o: [13, 12], r: -4 },
        { h: [1, 8.4], n: [8.6, 14], f: [12, 5], g: [-12, 4.6], a: [-2.6, 8.4], s: 189, o: [13.6, 11], r: -5 },
        { h: [1, 8.4], n: [8.4, 14.4], f: [8.6, 1.4], g: [-10, 6.4], a: [-2.8, 8.8], s: 191, o: [13, 11.6], r: -5 }],
      leap: [
        { h: [-3, 5.4], n: [1.6, 12], b: -1, f: [4.6, 0], g: [-6.4, 0], a: [-7, 8], s: 206, o: [4, 7], r: -10 },
        { h: [2, 13], n: [5, 21], f: [3, 5], g: [-8, 1], a: [-3, 13], s: 232, o: [11, 19], r: 8 },
        { h: [1, 14.4], n: [2.6, 23], b: 1.2, f: [7, 9], g: [-7, 4], a: [-6.6, 27], e: 1, s: 146, u: [1, 0, 1], r: 6 }],
      air: [
        { h: [-1, 14], n: [1.6, 22.2], b: 1.4, f: [5.6, 9], g: [-10, 8], a: [-7, 27], e: 1, s: 138, u: [1, 0, 1], r: -4 },
        { h: [-1, 14.8], n: [1.8, 22.8], b: 1.4, f: [5, 10], g: [-11, 10], a: [-7.6, 27.4], e: 1, s: 146, u: [1, 0, 1], r: -10 }],
      victory: [
        { h: [0, 10.4], n: [1.6, 18.6], f: [5, 0], g: [-4, 0], a: [8, 11], s: -42, u: [1], r: -4 },
        { h: [0, 10.4], n: [0.8, 18.8], f: [4.4, 0], g: [-4, 0], a: [9, 13], s: -66, u: [1], r: 0 },
        { h: [0, 10.4], n: [0.2, 19], b: 0.4, f: [4.4, 0], g: [-4, 0], a: [9.8, 15.4], s: -88, w: [10.4, 12], l: 11.4, o: [10.2, 14.6], of: 1, r: 14 },
        { h: [0, 10], n: [1, 18], b: -0.6, f: [4.4, 0], g: [-4, 0], a: [9.8, 15.4], s: -90, w: [10.4, 12], l: 11.4, o: [10.2, 14.6], of: 1, r: -8 },
        { h: [0, 9.6], n: [1.6, 17.2], b: -1.2, f: [4.4, 0], g: [-4, 0], a: [9.8, 15.4], s: -90, w: [10.4, 12], l: 11.4, o: [10.2, 14.6], of: 1, r: -26, q: [0.4, -0.8] },
        { h: [0, 9.6], n: [1.6, 17], b: -1.2, f: [4.4, 0], g: [-4, 0], a: [9.8, 15.4], s: -90, w: [10.4, 12], l: 11.4, o: [10.2, 14.6], of: 1, r: -30, q: [0.5, -1] }]
    },
    tweak: {
      tell_F: [{ o: [7, 12] }, { y: 20, t: -12, a: [-7, 9.6] }, { y: 30, t: -20, a: [-9, 8.8], o: [10.4, 13], n: [0.2, 14] }, { y: 28, t: -18, a: [-8.8, 9.2], o: [10.4, 13.4], n: [0.4, 14.5] }, { y: 28, t: -18, a: [-8.9, 9], o: [10.4, 13.2], n: [0.3, 14.2] }],
      land: [{ o: [9, 1], of: 1, r: -8 }, { o: [6, 1], of: 1, r: -14 }, { u: [1] }],
      spin: [null, null, { u: [1] }, { u: [1] }]
    },
    live: function (P, s, a) { var w = FLY[a.clip]; s.fly7 = (s.fly7 || 0) + ((w ? 1 : 0) - (s.fly7 || 0)) * 0.34; if (w) s.flyA = s.fly7 < 0.4 || !s.flyA ? w : s.flyA + C.near(s.flyA, w) * 0.3; flyN = s.fly7; flyA = s.flyA || 172; if (s.echo >= 0) habit(P, s.echo, 1); },
    draw: function (C, K) {
      ASH = this.id !== 'k4'; var B = this, near = K.swN && !K.sb, bk = K.u[2] > 0.5, fr = K.off || K.u[0] > 0.5; twoHands(K, B); fly(K); DOWN = K.clip === 'death' && K.U[1] < 0.45;          // dead, he is one heap of brown cloth
      C.next(); C.sheet(K.cloak, -1); C.next(); C.sheet(K.cape, -1);
      if (!near) { limb(K, B, false, 0); sword(K, B); }
      if (!fr) limb(K, B, true, 0);
      C.next(); C.sheet(K.skirt, -1);
      C.leg(K, B, true); C.leg(K, B, false); torso(K);
      C.next(); C.sheet(K.skirt, 1);
      if (near) limb(K, B, false, 1);
      if (fr) limb(K, B, true, bk ? 0 : 1);
      if (K.cos < 0) gorget(K);
      C.next(); OVER = true; C.sheet(K.cloak, 2, -12); OVER = false; C.next(); C.sheet(K.cloak, 1);
      C.next(); OVER = true; C.sheet(K.cape, 2, -12); OVER = false; C.next(); C.sheet(K.cape, 1);
      if (K.cos >= 0) gorget(K);
      if (near && bk) { sword(K, B); C.next(); C.sheet(K.strip, 0); limb(K, B, false, 2); }          // over the shoulder: the whole of it goes behind the hood
      head(K); if (bk) near = false;
      if (near) sword(K, B);
      if (fr && !bk) limb(K, B, true, 2);
      if (near) { C.next(); C.sheet(K.strip, 0); limb(K, B, false, 2); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
