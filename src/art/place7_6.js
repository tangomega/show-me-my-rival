// SHOW ME MY RIVAL - the seventh fight, place 6: THE WAGER (ART7.md). The hand that holds your strings has strings.
//
// The fact: IT GOES ALL THE WAY UP. One wooden hand at three sizes. The strings that hold you go up to the fingertips of a hand;
// from its knuckles strings go up to the fingertips of a larger one, and from the knuckles of that one to a larger: at k 0 only
// its fingers show, under the pelmet of a small old theatre; later it is as large as weather, pale, with your linen round its
// arm, and its strings go up out of the picture.
// Always a fingertip over a knuckle, on the side where there is room (A.D: it is turned over only while nobody looks).
// When the first one moves, the second has moved a moment before it.
// The theatre comes away in six steps, never while you look: a painted night in a frame of curtains; that is a board, and stands
// aside, twice; gone; then a small stage hangs far back, with two cut-out figures where the two of you stand, and their strings
// end in your off hand; it is further off, it is gone; the lamps go. What is left is the boards, in an evening sky.
//
// How it is drawn: flat shapes with hard edges, colours of PAL only, nothing thinner than a unit. The hands are carved in space
// for the sake of their anatomy and then cut into three tones and a line. The eye stands 52 units above the boards; a thing
// whose foot is on row y has the parallax 1 + y / 52.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, exp = M.exp, PI = M.PI, min = M.min, max = M.max, floor = M.floor;
  var Z = R.Art.paint7, Q = R.Pal.R7, cl = Z.cl, mix = Z.mix, half = Z.half, EYE = 52, NO = -1e6, hex = R.Pal.hex;
  var A = null, SILL = -30, LIP = 20, LP = 1 + LIP / EYE, GAPX = 26;                      // GAPX: from one footlight to the next, on the boards

  // ------------------------------------------------------------------------------------------------ the colours: nothing else is used
  var INK = Q.night[0], V0 = Q.violet[0], V1 = Q.violet[1], V2 = Q.violet[2], R0 = Q.cloth[1], R1 = Q.cloth[2], R2 = Q.cloth[3], G1 = Q.gold[1], G2 = Q.gold[2], G3 = Q.gold[3], G4 = Q.gold[4], G5 = Q.bone[5];
  var W1 = Q.wood[1], W2 = Q.wood[2], W3 = Q.wood[3], W4 = Q.wood[4], W5 = Q.wood[5], B1 = Q.bone[1], B2 = Q.bone[2], B3 = Q.bone[3], B4 = Q.bone[4], B5 = Q.bone[5], E3 = Q.ember[3];
  var PAL = [INK, V0, V1, V2, Q.violet[3], R0, R1, R2, Q.cloth[4], G1, G2, G3, G4, W1, W2, W3, W4, W5, B1, B2, B3, B4, B5, Q.steel[1], Q.steel[2], Q.steel[4], Q.night[3], E3];

  // ------------------------------------------------------------------------------------------------ the brushes: units in, fine pixels out
  function sheet(x0, y0, x1, y1) { return Z.lay(0, floor(y0), M.ceil(y1), floor(x0), M.ceil(x1)); }
  function P(l, q, c) { Z.poly(l, q.map(function (v) { return v * 2; }), c); }
  function box(l, x, y, w, h, c) { Z.box(l, x * 2, y * 2, w * 2, h * 2, c); }
  function disc(l, x, y, r, c, ry) { Z.disc(l, x * 2, y * 2, r * 2, c, ry ? ry * 2 : 0); }
  function sp(g, l, x, y, fx) { if (fx) { g.save(); g.translate(half(x), half(y)); g.scale(-1, 1); g.drawImage(l.cv, l.ox / 2, l.oy / 2, l.w / 2, l.h / 2); g.restore(); } else g.drawImage(l.cv, half(x + l.ox / 2), half(y + l.oy / 2), l.w / 2, l.h / 2); }
  function fillc(g, c, x, y, w, h) { g.fillStyle = hex[c]; g.fillRect(x, y, w, h); }
  // a string: straight, one unit wide, no half tones
  function string(g, x0, y0, x1, y1, c) {
    var n = max(1, M.round(abs(y1 - y0) * 2)), i, x, a = 0, s = half(x0), d = y1 < y0 ? -0.5 : 0.5; g.fillStyle = hex[c]; y0 = half(y0);
    if (abs(x1 - x0) > abs(y1 - y0)) { n = max(1, M.round(abs(x1 - x0) * 2)); d = x1 < x0 ? -0.5 : 0.5; for (i = 0; i <= n; i++) g.fillRect(half(x0) + i * d, half(mix(y0, y1, i / n)), 1, 1); return; }
    for (i = 1; i <= n + 1; i++) { x = half(mix(x0, x1, min(1, i / n))); if (x !== s || i > n) { g.fillRect(s, d > 0 ? y0 + a * d : y0 + i * d, 1, (i - a) * 0.5); a = i; s = x; } }
  }

  // ------------------------------------------------------------------------------------------------ the hand
  // One hand, three sizes. It is built in space (f towards the fingertips, u up, l from the little finger to the forefinger; the
  // whole hand from wrist to tip is 1), looked at from a little above and in front, and carved out of round pieces: every
  // fine pixel knows its depth, its normal, what it is made of and how far along the piece it lies.
  var PSI = 0.74, TIP_ = 0.30, CP = cos(PSI), SP = sin(PSI), CT = cos(TIP_), ST = sin(TIP_), DROOP = 0.02;
  var B = null, WOOD = 0, PALM = 1, JOINT = 2, LINEN = 3;
  // finger: knuckle [f, u, l], lengths, angles below the level, sideways lean
  var FING = [
    [[0.45, 0.005, -0.185], [0.19, 0.125, 0.105], [10, 42, 64], -0.26, 0.042],       // little
    [[0.51, 0.035, -0.066], [0.245, 0.16, 0.115], [27, 60, 80], -0.10, 0.048],
    [[0.535, 0.045, 0.062], [0.265, 0.17, 0.12], [19, 52, 76], 0.03, 0.050],
    [[0.505, 0.03, 0.188], [0.24, 0.15, 0.11], [3, 34, 60], 0.17, 0.049]        // forefinger
  ];
  var PULL = [[-3, -4, -2], [-16, -10, -6], [-20, -14, -6], [-8, -10, -8]];            // the same hand, a moment later: what it adds
  var SHUT = [34, 46, 40];                                                   // and what one finger does that closes
  function proj(q, S, o) {                                                    // -> picture: x right, y down, z towards us; in fine pixels
    var c = cos(DROOP), s = sin(DROOP), f = q[0] * c + q[1] * s, u = q[1] * c - q[0] * s, x = -f * CP + q[2] * SP, z = f * SP + q[2] * CP;
    o = o || []; o[0] = x * S; o[1] = -(u * CT - z * ST) * S; o[2] = (z * CT + u * ST) * S; return o;
  }
  function joints(pull, shut) {                                                     // all the points of it
    var J = { F: [], T: [] }, i, j, F, p, a, g;
    for (i = 0; i < 4; i++) { F = FING[i]; p = F[0].slice(); g = [p.slice()]; for (j = 0; j < 3; j++) { a = (F[2][j] + PULL[i][j] * pull + (shut && i === 2 ? SHUT[j] : 0)) * PI / 180 - DROOP; p = [p[0] + F[1][j] * cos(a) * cos(F[3]), p[1] - F[1][j] * sin(a), p[2] + F[1][j] * cos(a) * sin(F[3])]; g.push(p); } J.F.push(g); }
    J.T = [[0.10, -0.03, 0.10], [0.275, -0.085, 0.25], [0.40, -0.155 + 0.03 * pull, 0.285], [0.485, -0.235 + 0.05 * pull, 0.265]];
    J.W = [0, 0, 0]; J.E = [-1.0, 0.10, -0.16];
    return J;
  }
  function piece(a, r0, b, r1, m, k, waist, band) {                                 // a turned piece between two points; k > 0: it melts into what is there
    var S = B.S, P = proj(a, S), q = proj(b, S), dx = q[0] - P[0], dy = q[1] - P[1], L = dx * dx + dy * dy, x, y, i, X, Y, t, r, sx, sy, d, n, z, h, w = B.w, R0 = max(r0, r1) * S + 1, nx, ny, nl, Lr = sqrt(L), dz = q[2] - P[2], al3 = sqrt(L + dz * dz) / S;
    var x0 = max(0, floor(min(P[0], q[0]) - R0 - B.x)), x1 = min(w - 1, M.ceil(max(P[0], q[0]) + R0 - B.x)), y0 = max(0, floor(min(P[1], q[1]) - R0 - B.y)), y1 = min(B.h - 1, M.ceil(max(P[1], q[1]) + R0 - B.y));
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
      X = x + 0.5 + B.x - P[0]; Y = y + 0.5 + B.y - P[1]; t = L > 0.01 ? (X * dx + Y * dy) / L : 0; if (band && (t < 0 || t > 1)) continue; t = t < 0 ? 0 : t > 1 ? 1 : t;
      r = (r0 + (r1 - r0) * t) * S * (waist ? 1 - waist * sin(t * PI) : 1); sx = X - dx * t; sy = Y - dy * t; d = (sx * sx + sy * sy) / (r * r); if (d >= 1) continue;
      n = sqrt(1 - d); z = P[2] + dz * t + r * n; i = y * w + x; nx = sx / r; ny = sy / r;
      if (k && B.Z[i] > NO) {
        h = cl(0.5 + 0.5 * (z - B.Z[i]) / (k * S)); z = mix(B.Z[i], z, h) + k * S * h * (1 - h); nx = mix(B.X[i], nx, h); ny = mix(B.Y[i], ny, h); n = mix(B.N[i], n, h); nl = 1 / sqrt(nx * nx + ny * ny + n * n); nx *= nl; ny *= nl; n *= nl; if (h < 0.5) { B.Z[i] = z; B.X[i] = nx; B.Y[i] = ny; B.N[i] = n; continue; }
      } else if (z <= B.Z[i]) continue;
      B.Z[i] = z; B.X[i] = nx; B.Y[i] = ny; B.N[i] = n; B.M[i] = m; B.T[i] = t * al3; B.U[i] = Lr > 0.5 ? (X * dy - Y * dx) / Lr / r : X / r;
    }
  }
  function along(a, b, t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
  // S: length of the hand in units; arm: how much forearm, in hands; o: what it is made of
  function* buildHand(S, arm, pull, o) {
    var J = joints(pull, o.shut), P2 = S * 2, w = M.ceil((1.16 + arm * 0.72) * P2), h = M.ceil((0.80 + arm * 0.36) * P2), n = w * h, i, j, F, r, wr = [0, -0.005, 0];
    B = { S: P2, w: w, h: h, x: M.round(-0.90 * P2), y: M.round(-(0.20 + arm * 0.36) * P2), Z: new Float32Array(n).fill(NO), X: new Float32Array(n), Y: new Float32Array(n), N: new Float32Array(n), T: new Float32Array(n), U: new Float32Array(n), M: new Uint8Array(n) };
    // the back of the hand: four bones and the heel of the thumb, melted into one block
    for (i = 0; i < 4; i++) { F = FING[i][0]; piece([0.05, 0.0, -0.075 + i * 0.05], 0.078, [F[0] - 0.035, F[1] - 0.02, F[2] * 0.93], 0.072, o.palm, 0.14); yield; }
    piece([0.06, -0.03, 0.07], 0.085, J.T[1], 0.06, o.palm, 0.09); yield;
    piece([0.07, 0, 0], 0.088, [0.14, 0, 0], 0.09, o.palm, 0.09); yield;
    if (arm) { piece([-0.075, 0.008, 0], 0.074, along(J.W, J.E, min(arm, 0.4)), 0.076 + 0.15 * min(0.4, arm), o.arm, 0); yield; if (arm > 0.3) piece([-0.4, 0.04, -0.064], 0.136, along(J.W, J.E, arm), 0.16, o.arm, 0); }
    yield; piece(wr, 0.088, [-0.02, 0.003, 0], 0.086, o.wrist, 0);
    // thumb and fingers: three plain bones, and one line where the finger bends
    for (i = -1; i < 4; i++) {
      yield;
      F = i < 0 ? J.T : J.F[i]; r = (i < 0 ? 0.058 : FING[i][4]) * o.fat;
      for (j = i < 0 ? 1 : 0; j < 3; j++) piece(F[j], r * (1 - j * 0.1), F[j + 1], r * (j === 2 ? 0.66 : 0.9 - j * 0.1), WOOD, j ? 0 : 0.03);
      if (!o.small) piece(along(F[1], F[2], 0), r * 0.95, along(F[1], F[2], 1.1 / S / 0.16), r * 0.95, i < 0 ? WOOD : JOINT, 0, 0, 1);
    }
    // where strings are tied: along the knuckles and on the wrist; and the tip of every finger
    F = { knots: [], tips: [] };
    for (i = 0; i < 4; i++) { r = proj([J.F[i][0][0], J.F[i][0][1] + FING[i][4] * 0.8, J.F[i][0][2]], P2); F.knots.push(r[0], r[1]); r = proj(J.F[i][3], P2); F.tips.push(r[0], r[1] + 0.02 * P2); }
    F.b = B; return F;
  }
  // Three tones and a line. t: [light, middle, dark, line, linen light, linen middle, linen dark]; q: [x, y, z of the light, above this light, below this dark]
  function* cut(F, t, q) {
    var b = F.b, w = b.w, h = b.h, n = w * h, T = new Uint8Array(n), O = new Uint8Array(n), l = { ox: 0, oy: 0, w: w, h: h, img: R.Pix.make(w, h) }, x, y, i, j, k, v, z, c, s, m, dz = b.S * 0.035;
    function over(k) { return b.M[k] === WOOD && b.Z[k] > z + dz; }
    for (i = 0; i < n; i++) if (b.Z[i] !== NO) { v = b.X[i] * q[0] + b.Y[i] * q[1] + b.N[i] * q[2]; T[i] = v > q[3] ? 1 : v > q[4] ? 2 : 3; }
    for (k = 0; k < 3; k++) {                                              // a tone is a shape: what is smaller than a brush is wiped away
      for (y = 2; y < h - 2; y++) { if (y % 16 === 0) yield; for (x = 2; x < w - 2; x++) { i = y * w + x; if (!T[i]) { O[i] = 0; continue; } c = [0, 0, 0, 0]; for (j = -2; j < 3; j++) for (s = -2; s < 3; s++) { m = i + j * w + s; if (T[m] && abs(b.Z[m] - b.Z[i]) < dz) c[T[m]]++; } m = T[i]; for (j = 1; j < 4; j++) if (c[j] > c[m]) m = j; O[i] = m; } }
      z = T; T = O; O = z;
    }
    for (y = 2; y < h - 2; y++) { if (y % 24 === 0) yield; for (x = 2; x < w - 2; x++) {
      i = y * w + x; if (!T[i]) continue; m = b.M[i]; c = t[(m === LINEN ? 3 : -1) + T[i]];
      if (m === LINEN) { v = b.T[i] * 7.2 + b.U[i] * 0.55; v -= floor(v); if (v > 0.84) c = t[3]; }                                                     // the turns of the bandage
      else if (m === JOINT) c = t[3];
      z = b.Z[i]; for (j = 1; j < 3; j++) if (over(i + j) || over(i - j) || over(i + j * w) || over(i - j * w)) { c = t[3]; break; }          // where one finger passes before another
      l.img.d[i] = c;
    } }
    yield; Z.done(l, 0); v = (F.knots[2] + F.knots[4]) / 4; z = (F.knots[3] + F.knots[5]) / 4; l.ox = M.round(b.x - v * 2); l.oy = M.round(b.y - z * 2); l.ax = (l.ox - b.x) / 2; l.ay = (l.oy - b.y) / 2; l.knots = F.knots; l.tips = F.tips; return l;
  }

  // The two smaller hands are small enough to be drawn: a palm, four fingers and a thumb, each with a bend, a lit side and a line where one lies on another.
  // Origin: the middle of the knuckles. FIN: knuckle, bend, tip, and what a pull adds to the bend and the tip
  var FIN = [[-7, 0.5, -11.5, 4, -12.5, 10, 0, -1, 2, -2.5, 1.6], [-3.5, 0, -7, 6, -7.5, 15.5, 0, -1.5, 2.5, -4, 1.85], [0.5, 0.5, -2, 7.5, -2, 17.5, 0, -1.5, 2.5, -4.5, 1.9], [4.5, 1.5, 3.5, 8, 4, 15.5, 0, -1, 2, -3, 1.8]];
  function drawn(s, t, pull, joint) {
    var l = sheet(-17 * s, -8 * s, 23 * s, 22 * s), i, f, q, k, w, e; l.knots = []; l.tips = []; l.ax = l.ay = 0;
    function seg(a, b, c, d, w0, w1, col, over) { Z.line(l, a * 2 * s, b * 2 * s, c * 2 * s, d * 2 * s, w0 * 4 * s, w1 * 4 * s, over ? function (u, v, X, Y) { return Z.get(l, X, Y) ? col : 0; } : col); }
    function limb(a, b, c, d, e, f, w) {
      var o = 0.5 / s; seg(a, b, c, d, w + o * 1.7, w + o * 1.7, t[3], 1); seg(c, d, e, f, w + o * 1.7, w * 0.8 + o * 1.5, t[3], 1); seg(a, b, c, d, w, w, t[2]); seg(c, d, e, f, w, w * 0.78, t[2]);
      seg(a - o * 0.9, b - o * 0.4, c - o * 0.9, d - o * 0.2, w - o * 0.8, w - o * 0.8, t[1]); seg(c - o * 0.9, d - o * 0.2, e - o * 0.9, f - o * 0.6, w - o * 0.8, w * 0.78 - o * 0.8, t[1]);
      if (joint) { seg(a - o * 1.6, b - o * 1.2, c - o * 1.8, d - o, w - o * 1.9, w - o * 1.9, t[0]); seg(c - o * 1.8, d, e - o * 1.6, f - o * 2, w - o * 1.9, w * 0.6 - o * 1.6, t[0]); seg(c - w, d + 0.3, c + w * 0.86, d + 0.9, o * 0.5, o * 0.5, t[3], 1); }
    }
    limb(12, 3, 11, 9, 7.5 + pull * 1.5, 14.5 - pull * 2, 1.8);
    P(l, [21, -5.4, 14, -6.4, 5, -4, -3, -3, -8, -1.2, -8.4, 1.6, -2, 3.4, 4, 5, 11, 6, 17, 3.4, 21, 1].map(function (v) { return v * s; }), t[2]);
    P(l, [21, -5.4, 14, -6.4, 5, -4, -3, -3, -8, -1.2, -8.4, 1.2, 4, 2.6, 12, 3, 21, -1].map(function (v) { return v * s; }), t[1]);
    P(l, [20, -5.4, 14, -6.4, 5, -4, -3, -3, -8, -1.2, -7, 0, 3, -1, 12, -1.6, 20, -3.4].map(function (v) { return v * s; }), t[0]);
    for (i = 0; i < 4; i++) { f = FIN[i]; q = f[4] + f[8] * pull; w = f[5] + f[9] * pull; limb(f[0], f[1], f[2] + f[6] * pull, f[3] + f[7] * pull, q, w, f[10]); l.knots.push(f[0] * 2 * s, (f[1] - 2.6) * 2 * s); l.tips.push(q * 2 * s, (w + 1) * 2 * s); }
    return Z.done(l, 0);
  }

  // ------------------------------------------------------------------------------------------------ the evening: five bands and three clouds, cut with scissors
  function bank(l, base, lobes, c, light) {                                  // a cloud with a flat foot; lobes: x, y, r, squash
    var i, k; for (k = 0; k < 2; k++) for (i = 0; i < lobes.length; i += 4) disc(l, lobes[i] - (k ? 1.6 : 0), lobes[i + 1] + (k ? 2 : 0), lobes[i + 2], k ? c : light, lobes[i + 2] * lobes[i + 3]);
    Z.each(l, function (X, Y, v) { if (Y >= base * 2 && (v === c || v === light)) return BACKG[Y - l.oy]; });
  }
  var BACKG = [], HOR = -52;
  function band(y) { return y < -128 ? V1 : y < -96 ? V2 : y < -72 ? B1 : y < -60 ? W4 : W5; }
  function* evening() {
    var l = sheet(-22, -186, 202, 36), y; for (y = l.oy; y < l.oy + l.h; y++) { BACKG[y - l.oy] = band(y / 2); Z.box(l, l.ox, y, l.w, 1, BACKG[y - l.oy]); }
    disc(l, 104, HOR - 3, 13, G4);
    yield; bank(l, -126, [150, -128, 15, 0.6, 168, -132, 17, 0.7, 186, -129, 14, 0.6, 134, -126, 10, 0.5, 202, -127, 14, 0.5], V2, B1);
    yield; bank(l, -82, [-14, -84, 14, 0.7, 4, -88, 15, 0.75, 22, -84, 13, 0.6, 38, -82, 9, 0.5], V2, W3);
    yield; bank(l, -70, [118, -71, 10, 0.5, 134, -73, 13, 0.6, 150, -71, 9, 0.5], V2, W5);
    yield; return l;
  }
  function* sea(l) {                                                         // a floor of cloud, far below
    var i, a = [-20, 14, 6, 11, 28, 17, 56, 12, 78, 16, 104, 13, 126, 18, 156, 12, 176, 15, 200, 13], k;
    for (k = 0; k < 2; k++) { for (i = 0; i < a.length; i += 2) disc(l, a[i] - k * 1.5, HOR + 6 + k * 2, a[i + 1] + 2, k ? V2 : B1, 6 + a[i + 1] * 0.22); yield; box(l, -22, HOR + 6 + k * 2, 224, 90, k ? V2 : B1); yield; }
    a = [-8, 20, 34, 16, 70, 22, 112, 18, 148, 22, 188, 20]; for (i = 0; i < a.length; i += 2) disc(l, a[i], HOR + 20, a[i + 1] + 3, V1, 7); box(l, -22, HOR + 20, 224, 80, V1); yield;
    return Z.done(l, 0);
  }

  // ------------------------------------------------------------------------------------------------ the small stage, painted twice: a = its size
  var CAN = 0.46, BW = 60, TY = -36;                                          // parallax; half width; its floor
  function* little(a) {
    var l = sheet(-BW * a - 2, -66 * a - 2, BW * a + 2, -26 * a + 2), s, y0 = -62 * a, y1 = -28 * a, w = BW * a;
    box(l, -w, y0, w * 2, y1 - y0, G2); box(l, -w, y0, w * 2, 1, G4); box(l, -w + 1.5, y0 + 2, w * 2 - 3, y1 - y0 - 3.5, V1); disc(l, 0, -46 * a, 11 * a, V2); yield;
    box(l, -w + 1.5, TY * a, w * 2 - 3, y1 - TY * a - 1, W3);
    for (s = -1; s < 2; s += 2) { P(l, [s * (w - 1.5), y0 + 2, s * (w - 26 * a), y0 + 2, s * (w - 17 * a), -44 * a, s * (w - 13 * a), TY * a, s * (w - 1.5), TY * a], R1); yield; P(l, [s * (w - 1.5), y0 + 2, s * (w - 9 * a), y0 + 2, s * (w - 6 * a), TY * a, s * (w - 1.5), TY * a], R0); }
    for (s = -2; s < 3; s++) box(l, s * 20 * a - 1, y1 - 1.5, 2, 1.5, G4);
    return Z.done(l, 0);
  }
  // two cut-outs for each size: the hood and the sword; the ruff, the mask and the wheel behind it
  var CUTS = [[
    ['...hh.....', '..hhhh....', '..hhkk....', '..hhhk....', '..ccc.....', '.ccccc....', '.cccccss..', '.ccccc..ss', '.ccccc....', '.ccccc....', '..c.cc....', '..c..c....'],
    ['..gggg...', '.g....g..', 'g..ww..g.', 'g.wkkw.g.', 'g..ww..g.', '.gwwwwg..', '..rrrr...', '.r.rr.r..', '.r.rr..r.', '...rr....', '..r..r...', '..r..r...']], [
    ['.hh...', 'hhkk..', 'hhhk..', '.cc...', 'cccss.', 'ccc..s', 'ccc...', 'c.c...'],
    ['.ggg.', 'g.w.g', 'gwwwg', '.www.', '.rrr.', 'r.r.r', '..r..', '.r.r.']]];
  function doll(L) { var l = sheet(-L[0].length / 2, -L.length, L[0].length / 2, 0), x, y, C = { h: W5, k: W1, c: W4, s: B5, g: G3, w: B4, r: R2 }; for (y = 0; y < L.length; y++) for (x = 0; x < L[0].length; x++) if (C[L[y][x]]) Z.box(l, l.ox + x * 2, l.oy + y * 2, 2, 2, C[L[y][x]]); return Z.done(l, 0); }

  // ------------------------------------------------------------------------------------------------ the theatre
  // From the back: a painted night with a ring of limelight (DP is its parallax), two rows of cut-out waves, and a frame of heavy cloth.
  var CLT = -186, DP = 0.12, AP = 0.30, AX0 = -62, AX1 = 242, WAVE = 40;
  function night() {
    var l = sheet(-24, CLT, 204, -27), i, a = [-16, 16, 10, 11, 60, 13, 84, 9, 132, 12, 154, 17, 182, 13]; box(l, -24, CLT, 228, 160, V1);
    for (i = 0; i < a.length; i += 2) disc(l, a[i], -52, a[i + 1] + 6, V0, a[i + 1] * 0.8); box(l, -24, -52, 228, 30, V0);
    a = [22, -98, 144, -112, 158, -82, 36, -122]; for (i = 0; i < a.length; i += 2) { box(l, a[i], a[i + 1] - 1, 1, 3, G2); box(l, a[i] - 1, a[i + 1], 3, 1, G2); }        // four stars of tin
    return Z.done(l, 0);
  }
  function* wave(c, crest) {                                                 // a length of cut-out sea, six waves long, to be laid end to end
    var l = sheet(0, 0, WAVE * 6, 26); yield* Z.run(l, function (X, Y) { var u = X / 2 % WAVE / WAVE, y = Y / 2, t = u < 0.62 ? 9 - 8 * M.pow(u / 0.62, 2.2) : 1 + 8 * M.pow((u - 0.62) / 0.38, 0.55); if (y < t) return; return y < t + 1.5 ? crest : c; }); return Z.done(l, 0);
  }
  // folds: how a wide cloth hangs. u: folds counted from its edge -> light, middle, dark
  function fold(u, a, b, c) { u -= floor(u); return u < 0.24 ? a : u < 0.66 ? b : c; }
  function* sides() {
    var MID = 90, W0 = 88, l = sheet(AX0, CLT, AX1, -27);
    yield* Z.run(l, function (X, Y) {                                             // the curtain at each side, tied at y = -66
      var x = X / 2 + 0.25, y = Y / 2, a = abs(x - MID), e = y < -66 ? 8 + 27 * M.pow((-66 - y) / 70, 1.5) : 8 + 5 * M.pow((y + 66) / 38, 0.7), b, t; if (e > 31) e = 31 + (e - 31) * 0.4; b = a - (W0 - e); if (b < 0) return;
      t = y + 66 - b * 0.12; if (abs(t) < 2) return t < -1 ? G4 : G2;
      if (b < 2) return b < 1 ? G3 : G1;
      t = b / (e + 30); return fold(M.pow(t, 0.85) * 4.2 + 0.72, R2, R1, R0);
    }); return Z.done(l, 0);
  }
  var SW = 46;
  function* pelmet() {                                                       // one swag; y 0: where two of them meet
    var l = sheet(-SW / 2, -56, SW / 2, 20); yield* Z.run(l, function (X, Y) {
      var x = X / 2 + 0.25, y = Y / 2, h = x / SW + 0.5, e = 4 * h * (1 - h), d = 11 * e - y, t = min(h, 1 - h) * SW; 
      if (t < 2.2 && y > -3 && y < 8) return y < 1 ? G4 : y < 2.5 ? G1 : t < 1.2 ? G3 : G2;                    // a tassel
      if (d < 0) return; if (d < 3) return d > 2 ? G4 : G2; if (d < 5) return R0;
      t = (d - 5) / (0.3 + 0.7 * e); if (t < 7) return R1; if (t < 11 && e > 0.3) return R2; if (t < 13) return R1; if (t < 16) return R0; return t < 24 ? R1 : R0;
    }); return Z.done(l, 0);
  }

  // ------------------------------------------------------------------------------------------------ the boards: a few wide planks
  var END = 11, PLANK = 19.5, TONES = [W2, W3, W2, W2, W3, W2, W3, W2], BUTT = [70, 96, 60, 84, 110, 66, 90, 76], TAIL = [118, 112, 121, 115, 119, 110, 117, 113];
  function* boards(lamps) {
    var m = 14 + M.ceil(152 * LP), l = sheet(-m, SILL, 180 + m, LIP + 1);
    yield* Z.run(l, function (X, Y) {
      var y = Y / 2 + 0.25, s = 1 + y / EYE, e, u = (X / 2 + 0.25 - 90) / s, v = EYE / s, i = floor(u / PLANK), a = (u - i * PLANK) * s, k = i & 7, c = TONES[k];
      if (!lamps && (i >= END || i < -END) || v > TAIL[k]) return; if (a < 1) return W1;                                      // each board ends for itself
      if (abs(v - BUTT[k]) < 0.5 / s / s * EYE / 52) return W1; if (y < -22) return c === W3 ? W2 : W1; if (lamps) { e = (X / 2 - 90 - 18) / 36; e = (e - M.round(e)) * 36; if (e * e / 324 + (y - LIP) * (y - LIP) / 169 < 1) c = c === W3 ? W4 : W3; }
      return c;
    }); return Z.done(l, 0);
  }
  function* edge() { var l = sheet(0, 0, PLANK * 8 * L6, 9); yield* Z.run(l, function (X, Y) { var a = X / 2 / L6, k = floor(a / PLANK), y = Y / 2; a = (a - k * PLANK) * L6; if (y > 5 + (k * 5 & 3)) return; return a < 1 ? INK : y < 1 ? W4 : TONES[k] === W3 ? W2 : W1; }); return Z.done(l, 0); }        // the front of the boards when nothing is built under them: sawn ends, and air
  function* apron() {                                                        // the front of the stage: a gold moulding, a cloth
    var w = GAPX * LP, l = sheet(-w / 2, 0, w / 2, 16); yield* Z.run(l, function (X, Y) { var x = X / 2, y = Y / 2; if (y < 2) return y < 1 ? G3 : G1; return fold((x + w / 2) / w * 2, R1, R0, R0); }); return Z.done(l, 0);
  }
  function* cup() { var l = sheet(-8, -7, 8, 2); yield* Z.run(l, function (X, Y) { var x = X / 2 + 0.25, y = Y / 2 + 0.25, d = sqrt(x * x + y * y); if (y > 1 || y < 0 && d > 6.5) return; if (y > 0) return abs(x) < 7 ? G1 : undefined; return d > 5 ? G2 : G1; }); return Z.done(l, 0); }
  var FL = [['...a...', '...a...', '..ab...', '..abb..', '.abcb..', '.abccb.', 'abccccb', 'abcddcb', '.bcddb.', '..bcb..'], ['.......', '....a..', '...ab..', '..abb..', '..bcba.', '.abccb.', '.bccccb', 'abcddcb', '.bcddb.', '..bcb..'], ['..a....', '..a....', '..ba...', '..bba..', '.abcb..', '.bccba.', 'abccccb', 'abcddcb', '.bcddb.', '..bcb..']];
  function flame(L) { var l = sheet(-3.5, -10, 3.5, 0), x, y, C = { a: E3, b: G3, c: G4, d: G5 }; for (y = 0; y < 10; y++) for (x = 0; x < 7; x++) if (C[L[y][x]]) Z.box(l, l.ox + x * 2, l.oy + y * 2, 2, 2, C[L[y][x]]); return Z.done(l, 0); }
  var LIP6 = 14, L6 = 1 + LIP6 / EYE;                                         // with the lamps goes the front of the stage

  // ================================================================================================ build
  var LI = { palm: PALM, arm: LINEN, wrist: LINEN, fat: 1.08 }, TON = [[W5, W4, W3, W2], [B4, W5, W4, W2], [B4, B3, B1, V1, B4, B3, B1]], KEY = [-0.40, -0.80, 0.45, 0.60, 0.08];
  var tmp = null, STEPS = [
    function () { A = { p: null, pd: 1, n: 0, t: -9, seen: 0, f: 0, hx: new Float32Array(4), hy: new Float32Array(4), pull: new Float32Array(4), tug: 9, D: 1, cx0: 0, cross: 0, unseen: false, fresh: true, vx: 0, opts: null, h: [], px: 40, rx: 140, py: 0, busy: false, late: 0 }; },
    function* () { tmp = yield* evening(); }, function* () { A.sky = yield* sea(tmp); tmp = null; },
    function* () { A.fl = [(yield* boards(1))]; }, function* () { A.fl.push((yield* boards(0))); }, function* () { A.edge = (yield* edge()); A.ap = (yield* apron()); A.cup = (yield* cup()); A.fm = FL.map(flame); },
    function* () { tmp = yield* buildHand(84, 1.6, 0, LI); }, function* () { A.h2 = [yield* cut(tmp, TON[2], KEY)]; tmp = null; },
    function* () { LI.shut = true; tmp = yield* buildHand(84, 1.6, 0, LI); LI.shut = false; }, function* () { A.grip = yield* cut(tmp, TON[2], KEY); tmp = null; },
    function* () { A.h1 = [drawn(1.15, TON[1], 0, 1)]; yield; A.h1.push(drawn(1.15, TON[1], 1, 1)); yield; A.h0 = [drawn(0.68, TON[0], 0)]; yield; A.h0.push(drawn(0.68, TON[0], 1)); },
    function* () { A.dn = night(); yield; A.wv = [(yield* wave(V0, V2)), (yield* wave(INK, V1))]; }, function* () { A.fr = (yield* sides()); A.pel = (yield* pelmet()); },
    function* () { A.bd = [yield* little(0.8), yield* little(0.5)]; yield; A.dl = CUTS.map(function (c) { return c.map(doll); }); A.c0 = chain([A.h0, A.h1, A.h2], [0, 6, 13], [0, 7, 9], -58); A.c1 = chain([A.h0, A.h1, A.h2], [0, 3, 2], [0, 5, 6], -57); }
  ];
  function build() { Z.all(STEPS); }

  // ================================================================================================ draw
  function flick(t, s) { return 0.86 + 0.09 * sin(t * 9.1 + s) + 0.05 * sin(t * 23.7 + s * 3.1); }

  // The chain: the fingertips of each hand hang over the knuckles of the one below, with air between them.
  function chain(h, lead, gap, y0) {
    var i, k, s, v, w, u, c = { h: h, x: [0, 0, 0], y: [y0, 0, 0] }; for (i = 1; i < 3; i++) { s = h[i][0]; u = 0; v = -1e9; for (k = 0; k < 4; k++) { u += (s.tips[k * 2] / 2 + s.ax) / 4; v = max(v, s.tips[k * 2 + 1] / 2 + s.ay); } s = h[i - 1][0]; w = 1e9; for (k = 0; k < 4; k++) w = min(w, s.knots[k * 2 + 1] / 2 + s.ay); c.x[i] = c.x[i - 1] + lead[i] - u; c.y[i] = c.y[i - 1] + w - gap[i] - v; } return c;
  }
  // How far the theatre has come away: 0 it is whole; 1, 2 its painted night stands aside; 3 it is gone, and a small stage hangs there; 4 far off; 5 gone; 6 the lamps.
  var STEP = [0.14, 0.30, 0.46, 0.62, 0.78, 0.94];
  function stage(t, k, dt) {
    var n = 0; while (n < 6 && k >= STEP[n]) n++;
    if (n === A.n) { A.late = 0; return; }
    A.late += dt;                                                           // it waits for a moment when nobody sees the place: a drawing over the picture (back() was not asked), a cut, another fight
    if (n < A.n || A.fresh || A.unseen || dt > 0.5 || (A.late > 2.5 && A.busy)) { A.n = n; A.late = 0; }
  }
  // where each hand is. What moves you is seen first at the top: each hand follows the same pull a little later than the one above it
  var LAG = [0.13, 0.06, 0.001], LEANX = [1, 0.8, 0.2], RISE = [0.92, 0.75, 0.12], AT = [0.15, 0.07, 0], DIP = [0, -2.5, -2];
  var UPS = [0, 0, 0];
  function pelY(fy) { return max(2, 9 + (fy - 147) * 0.25); }                                                       // the pelmet hangs from the top of the picture
  function hands(t, dt, cx, o) {
    var H = A.opts && A.opts.hands, i, k, s, q, x = A.px - cx, y = min(0, A.py), j = A.fresh || dt > 0.5 || dt < 0, v = o.hand ? (o.tilt || 0) - 0.25 * sin(t * 1.1) : 0;
    if (H) { x = H.x - cx; y = H.y; v = H.tug ? 1 : 0; H.D = A.D; H.last = A.hy[2]; H.storey = STOREY; }                          // a scene holds the hands itself (src/scenes/scene7_wager.js)
    if (abs(v) > 0.28 && abs(A.vx) <= 0.28) A.tug = 0; A.vx = v; A.tug += max(0, dt);
    if (A.c !== (A.n ? A.c1 : A.c0)) { A.c = A.n ? A.c1 : A.c0; A.h = A.c.h; j = true; }                                      // changed while nobody looked
    if (A.fresh || dt > 0.5 || dt < 0 || !(H && H.at) && (A.unseen || A.cross > 1.6 && A.busy)) { A.D = x > 90 ? -1 : 1; A.cx0 = cx; }
    A.cross = (x > 90) === (A.D > 0) ? A.cross + max(0, dt) : 0;
    i = A.D > 0 ? 40 : 140; q = x - i;
    q = o.floorY; UPS[1] = A.n ? 0 : (147 - q) * (q > 147 ? 0.35 : 0.2); UPS[2] = A.n ? 0 : (147 - q) * (q > 147 ? 0.62 : 0.5); q = x - i;                            // a tall picture gives the strings more room
    for (j = j ? 1 : 0, k = 0; k < 3; k++) {
      s = j ? 1 : 1 - exp(-dt / LAG[k]); A.hx[k] += (i + q * (A.n ? LEANX[k] : 1 - 0.12 * k) + A.D * A.c.x[k] - A.hx[k]) * s; A.hy[k] += (A.c.y[k] + UPS[k] + y * (k > 1 && !A.n ? 0.62 : RISE[k]) - A.hy[k]) * s;
      A.pull[k] = A.tug > AT[k] && A.tug < AT[k] + 0.34 ? 1 : 0;
    }
  }
  function handAt(g, i, fy) { var p = A.pull[i], s = A.h[i]; s = s[min(p, s.length - 1)]; sp(g, s, A.hx[i], fy + A.hy[i] + (p ? DIP[i] : 0), A.D < 0); }      // it hangs by the middle of its knuckles
  function px(i, k, w) { var p = A.pull[i], s = A.h[i]; s = s[min(p, s.length - 1)]; return half(A.hx[i]) + A.D * ((w ? s.tips : s.knots)[k * 2] / 2 + s.ax); }
  function py(i, k, w) { var p = A.pull[i], s = A.h[i]; s = s[min(p, s.length - 1)]; return half(A.hy[i] + (p ? DIP[i] : 0)) + (w ? s.tips : s.knots)[k * 2 + 1] / 2 + s.ay; }
  function ropes(g, i, up, fy) {                                             // from the fingertips of hand i + 1 down to the knuckles of hand i, a finger for a knuckle; or up out of the picture
    for (var k = 0; k < 4; k++) { if (up) string(g, px(i + 1, k, 1), fy + py(i + 1, k, 1), px(i, k, 0), fy + py(i, k, 0), B4); else string(g, px(i, k, 0) + A.D * (fy + A.hy[i]) * 0.22, -4, px(i, k, 0), fy + py(i, k, 0), B4); }
  }

  // Whoever climbs past the last hand comes to the last hand
  var STOREY = 210;
  function again(g, fy) {
    var i, k, y, H = A.opts && A.opts.hands, w = 0, u; if (fy - STOREY + A.hy[2] < -50) { ropes(g, 2, false, fy); return; }
    for (i = 1; i < 9; i++) {
      u = w; w = H && H.at === i ? H.down : 0; y = fy - i * STOREY + w; if (y + A.hy[2] > 420) continue;                              // one of them has come down (scene7_wager.js)
      for (k = 0; k < 4; k++) string(g, px(2, k, 1), y + py(2, k, 1), px(2, k, 0), y - w + STOREY + u + py(2, k, 0), B4);
      if (y + A.hy[2] < -50) return; if (w && H.shut) sp(g, A.grip, A.hx[2], y + A.hy[2], A.D < 0); else handAt(g, 2, y);
    }
  }
  function back(g, t, cx, fy, o) {
    var dt = t - A.t, n, x, y, i, s, d, a, q;
    A.t = t; A.unseen = A.f - A.seen > 1; stage(t, cl(o.k || 0), dt); A.seen = A.f; hands(t, dt, cx, o); A.fresh = false; n = A.n;
    g.imageSmoothingEnabled = false; d = A.D;
    if (n) { if (fy > 184) fillc(g, V1, 0, 0, 180, fy - 184); sp(g, A.sky, -cx * 0.03, fy); again(g, fy); handAt(g, 2, fy); }
    if (n < 3) {                                                            // the painted night: whole, then drawn aside
      x = -cx * DP; if (n) { g.save(); y = half(90 + d * (n < 2 ? 40 : 66) - (cx - A.cx0) * 0.42); g.beginPath(); if (d > 0) g.rect(y, 0, 400, fy); else g.rect(y - 400, 0, 400, fy); g.clip(); }
      if (fy > 184) fillc(g, V1, 0, 0, 180, fy - 184); sp(g, A.dn, x, fy);
      if (!n) { s = A.lime; i = half(A.hx[1] + d * 8); q = half(fy + A.hy[1] + 4); g.save(); g.beginPath(); g.rect(0, 0, 180, fy - 40); g.clip(); disc_(g, V2, i, q); g.restore(); handAt(g, 2, fy); }
      for (i = 0; i < 2; i++) { q = i ? 0.38 : 0.28; a = WAVE * 6; for (x = -((cx * q + i * 17) % a + a) % a; x < 180; x += a) g.drawImage(A.wv[i].cv, half(x), fy - 46 + i * 7, a, 26); }
      sp(g, A.fr, -cx * AP, fy); if (fy > 184) fillc(g, R0, 0, 0, 180, fy - 184);
      q = half(pelY(fy)); for (x = 90 - ((cx * AP % SW) + SW) % SW - SW * 2; x < 180 + SW; x += SW) { sp(g, A.pel, x, q); if (q > 56) fillc(g, R0, half(x - SW / 2), 0, SW, q - 56); }
      if (n) { g.restore(); i = d > 0 ? y - 4 : y; fillc(g, W4, d > 0 ? i : i + 3, 0, 1, fy - 28); fillc(g, W2, d > 0 ? i + 1 : i, 0, 3, fy - 28); for (q = 22; q < fy - 34; q += 44) fillc(g, W1, i, q, 4, 1); }        // from the side it is only a board
    }
    // the small stage and the two on it
    if (n > 2 && n < 5) {
      i = n - 3; a = i ? 0.5 : 0.8; x = half(90 - d * 6 - (cx - A.cx0) * CAN * a); y = fy - (i ? 32 : 13); s = A.bd[i];
      sp(g, s, x, y); for (q = 0; q < 2; q++) sp(g, A.dl[i][q], DX(q, x, a), y + (TY + 2) * a, q ? A.rx > A.px : A.rx < A.px);
    }
    ropes(g, 1, true, fy); handAt(g, 1, fy);
    // the boards: one slanted picture gives every row its own parallax
    s = A.fl[n < 6 ? 0 : 1]; y = n < 6 ? s.h / 2 : LIP6 - s.oy / 2; g.save(); g.transform(1, 0, -cx / EYE, 1, -cx, fy); g.drawImage(s.cv, 0, 0, s.w, y * 2, s.ox / 2, s.oy / 2, s.w / 2, y); g.restore();
    // from the two on the canvas, down, to your off hand
    if (n > 2 && n < 5 && o.hand) { i = n - 3; a = i ? 0.5 : 0.8; x = half(90 - d * 6 - (cx - A.cx0) * CAN * a); y = fy - (i ? 32 : 13); d = A.rx < A.px ? -1 : 1; for (q = 0; q < 2; q++) string(g, DX(q, x, a), y + (TY - 8) * a, A.px - cx + d * 5, fy + A.py - 15, B4); }
  }
  function DX(q, x, a) { return half(x + ((q ? A.rx : A.px) - A.cx0 - 90) * 0.30 * a); }
  function disc_(g, c, x, y) { var l = A.lime || (A.lime = Z.done((function () { var l = sheet(-47, -47, 47, 47); disc(l, 0, 0, 46, c); return l; })(), 0)); sp(g, l, x, y); }

  var KN = [0, 0, 0, 0, 0, 0], TORN = [3, 5, 2];
  function knots(cx, fy) {                                                   // where they are tied, as the body stands in this very drawing (rig7): behind, on top, ahead
    var a = A.p, s = a && a.rig7, d, x, y; if (!s || !s.hist || a.eyeX === undefined) return false; d = a.flip ? -1 : 1; A.pd = d; x = (s.slow && abs(s.px - a.x) < 5 ? s.px : a.x) - cx; y = fy + a.y;
    KN[0] = x + d * (s.P[2] - 4); KN[1] = y - s.P[3] + 3; KN[2] = x + d * (a.eyeX - 4); KN[3] = y - a.eyeY - 5; KN[4] = x + d * s.hist[0]; KN[5] = y - s.hist[1] - 1; return true;
  }
  function front(g, t, cx, fy, o) {
    var i, j, x, y, s, n = A.n, W = GAPX * LP, e;
    g.imageSmoothingEnabled = false;
    if (n < 6) {
      x = 108 - cx * LP; x -= M.ceil((x + W / 2) / W) * W; for (; x < 180 + W; x += W) { sp(g, A.ap, x, fy + LIP); if (o.bottom > fy + LIP + 16) { fillc(g, R0, half(x - W / 2), fy + LIP + 16, W + 0.5, o.bottom); for (e = 0; e < 2; e++) fillc(g, V0, half(x - W / 2 + (e + 0.72) * W / 2), fy + LIP + 16, half(W * 0.14), o.bottom); } j = M.round((x - 108 + cx * LP) / W); y = fy + LIP; s = A.fm[(floor(t * 7 + j * 1.7) % 3 + 3) % 3]; sp(g, s, x, y - 5); sp(g, A.cup, x, y); }
    } else { if (o.bottom > fy + LIP6 + 9) fillc(g, V1, 0, fy + LIP6 + 4, 180, o.bottom); s = A.edge; x = 90 - cx * L6 - END * PLANK * L6; for (i = 0; i < 4; i++, x += s.w / 2) if (x > -s.w && x < 180) { e = min(s.w / 2, 90 - cx * L6 + END * PLANK * L6 - x); if (e > 0) g.drawImage(s.cv, 0, 0, e * 2, 18, half(x), fy + LIP6, e, 9); } }
    // the strings that hold you, and the hand that holds them
    // Three, and each is tied to something: the crown of your hood, the wrist of your sword hand, the back of your neck. When they do not hold you they hang torn from the fingers
    if (o.strings && o.hand && !(A.opts && A.opts.hands) && knots(cx, fy)) for (j = 0; j < 3; j++) {
      i = A.D * A.pd > 0 ? j : 2 - j; x = KN[j * 2]; y = KN[j * 2 + 1]; string(g, px(0, i, 1), fy + py(0, i, 1), x, y, B4); fillc(g, B4, half(x) - 1, half(y), 2, 2);
    } else if (!A.both) for (j = 0; j < 3; j++) { x = px(0, j, 1); y = fy + py(0, j, 1); i = TORN[j]; fillc(g, B4, x, y, 1, i); fillc(g, B4, x + A.D * M.round(sin(t * 1.7 + j)), y + i, 1, 2); }
    ropes(g, 0, true, fy); handAt(g, 0, fy);
    s = A.r && !A.r.hidden && A.r.rig7; s = s && s.tops; if (s && s[4]) { y = fy + A.r.y - s[4]; if (y > 0) for (j = 0; j < 4; j++) if (s[j]) fillc(g, B4, half(A.r.x - cx + (A.r.flip ? -1 : 1) * s[j]), 0, 0.5, y + 1); }      // his: they go on
  }
  // The held blow (src/scenes/scene7_knot.js): this one hand has both of you. Where finger k of it is, from the left, in the picture
  function tip(k, fy) { return A && A.h ? { x: px(0, A.D > 0 ? k : 3 - k, 1), y: fy + py(0, A.D > 0 ? k : 3 - k, 1) } : null; }
  R.Art.PLACE7[6] = { pals: [PAL], build: build, steps: STEPS, back: back, front: front, tip: tip };

  // ------------------------------------------------------------------------------------------------ the light: the place is painted as it is seen; lamps are for the bodies
  var FOOT = [1, 0.84, 0.66], SUN = [1, 0.76, 0.42];
  R.Art.LOOK7[6] = function (q, t, cx, fy, o, st) {
    var f = o.flash || 0, n, u;
    if (A) { A.f++; if (st) { A.p = st.p; A.px = st.p.x; A.py = st.p.y; A.r = st.r; A.rx = st.r.x; A.busy = st.busy; A.both = !!(st.knot && st.knot.on()); if (A.both) { A.px = st.knot.mid(); A.py = -78; } if (st.opts !== A.opts) { A.opts = st.opts; A.fresh = true; } } }
    n = A ? A.n : 0; u = n / 6; q.pal = PAL;
    q.amb = [1.1 + f * 0.4, 1.1 + f * 0.4, 1.1 + f * 0.4]; q.body = [0.86, 0.82, 0.86]; q.sky = [0.30 + 0.16 * u, 0.34 + 0.12 * u, 0.50 + 0.1 * u];
    if (n < 6) R.Lens7.light(90, fy + 74, 118, 0.36, FOOT, true); else R.Lens7.light(104, fy + 74, 118, 0.3, SUN, true);
    q.fog = 0; q.con = 1; q.sat = 1;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
