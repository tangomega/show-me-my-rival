// SHOW ME MY RIVAL - the seventh fight, place 6: THE WAGER (ART7.md). The hand that holds your strings has strings.
//
// The fact: IT GOES ALL THE WAY UP. One wooden hand, built in space and looked at five times: each 1.65 times the last, paler and
// further, the last as large as weather, with your linen round its arm. When the first one moves, the second has moved a moment
// before it. Under them a small old theatre comes away in six steps, never while you look: a curtain, the other one, the wings,
// the painted backdrop (first it hangs far off, then it is gone), the lamps. What is left is the boards, in an evening sky.
// On the backdrop a stage is painted, and two cut-out figures stand on it where the two of you stand; their strings go down,
// out of the picture, into your off hand.
//
// The eye stands 52 units above the boards; a thing whose foot is on row y has the parallax 1 + y / 52.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, exp = M.exp, PI = M.PI, min = M.min, max = M.max, floor = M.floor;
  var Z = R.Art.paint7, Q = R.Pal.R7, cl = Z.cl, smooth = Z.smooth, mix = Z.mix, rnd = Z.rnd, half = Z.half, EYE = 52, NO = -1e6;
  var A = null, NT = null, SILL = -30, LIP = 20, LP = 1 + LIP / EYE, SHELL = 33;

  // ------------------------------------------------------------------------------------------------ colour
  function c3(i) { return R.Pal.rgb[i]; }
  function mx(a, b, t) { a = c3(a); b = c3(b); return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
  function lut(list, sub) {                                             // a ramp with `sub` steps between two of its colours
    var n = (list.length - 1) * (sub || 6), o = new Float32Array((n + 1) * 3), i, k, u, a, b, j;
    list = list.map(function (c) { return typeof c === 'number' ? c3(c) : c; });
    for (i = 0; i <= n; i++) { u = i / n * (list.length - 1); k = min(list.length - 2, floor(u)); u -= k; a = list[k]; b = list[k + 1]; for (j = 0; j < 3; j++) o[i * 3 + j] = mix(a[j], b[j], u); }
    return o;
  }
  // a colour washed towards the haze of the evening: how things grow pale up there
  function wash(list, h, t, lift) { return list.map(function (c) { var a = typeof c === 'number' ? c3(c) : c, b = h; return [mix(a[0], b[0], t) + lift, mix(a[1], b[1], t) + lift, mix(a[2], b[2], t) + lift]; }); }
  var WOODS = [Q.night[0], mx(Q.wood[0], Q.violet[0], 0.5), mx(Q.wood[1], Q.gold[0], 0.3), mx(Q.wood[2], Q.gold[1], 0.3), mx(Q.wood[3], Q.gold[2], 0.35), mx(Q.wood[4], Q.gold[3], 0.4), mx(Q.wood[5], Q.gold[4], 0.4), Q.gold[5]];
  var LINENS = [mx(Q.violet[0], Q.bone[0], 0.4), mx(Q.violet[1], Q.bone[1], 0.5), mx(Q.violet[2], Q.bone[1], 0.6), mx(Q.bone[2], Q.cloth[4], 0.22), mx(Q.bone[3], Q.gold[4], 0.28), mx(Q.bone[4], Q.gold[4], 0.35), Q.gold[5]];
  var HAZE = mx(Q.bone[2], Q.cloth[4], 0.34), HAZE2 = mx(Q.bone[3], Q.cloth[5], 0.26);
  var T = {
    gilt: lut([Q.night[0], mx(Q.gold[0], Q.violet[0], 0.4), Q.gold[1], Q.gold[2], Q.gold[3], Q.gold[4], Q.gold[5]]),
    plum: lut([Q.night[0], mx(Q.violet[0], Q.cloth[0], 0.4), mx(Q.violet[1], Q.cloth[1], 0.62), mx(Q.violet[2], Q.cloth[2], 0.68), mx(Q.violet[3], Q.cloth[3], 0.72), mx(Q.cloth[4], Q.gold[3], 0.45)]),
    sky: lut([Q.night[0], mx(Q.violet[0], Q.night[1], 0.3), mx(Q.violet[1], Q.night[2], 0.25), mx(Q.violet[2], Q.stone[3], 0.35), mx(Q.cloth[3], Q.stone[4], 0.6), mx(Q.cloth[4], Q.stone[5], 0.5), mx(Q.gold[4], Q.cloth[4], 0.52), mx(Q.gold[4], Q.gold[3], 0.3), Q.gold[5]], 7),
    boards: lut([Q.night[0], mx(Q.wood[0], Q.violet[0], 0.5), Q.wood[1], Q.wood[2], Q.wood[3], Q.wood[4], Q.wood[5], mx(Q.bone[4], Q.gold[4], 0.4)]),
    lamp: lut([Q.night[0], Q.gold[0], mx(Q.gold[1], Q.ember[1], 0.4), mx(Q.gold[2], Q.ember[2], 0.4), mx(Q.gold[3], Q.ember[3], 0.35), Q.gold[4], Q.gold[5]]),
    wood: [lut(WOODS), lut(wash(WOODS, HAZE, 0.30, 2)), lut(wash(WOODS, HAZE2, 0.52, 0)), lut(wash(WOODS, HAZE2, 0.74, 8))],
    linen: lut(wash(LINENS, HAZE2, 0.40, 10))
  };
  T.pin = [T.gilt, lut(wash([Q.night[0], Q.gold[0], Q.gold[1], Q.gold[2], Q.gold[3], Q.gold[4], Q.gold[5]], HAZE, 0.25, 0)), lut(wash([Q.night[0], Q.gold[0], Q.gold[1], Q.gold[2], Q.gold[3], Q.gold[4], Q.gold[5]], HAZE, 0.45, 0)), lut(wash([Q.gold[1], Q.gold[1], Q.gold[2], Q.gold[3], Q.gold[4], Q.gold[5]], HAZE2, 0.45, 0))];

  function noise() {                                                    // one tileable sheet of soft noise, 256 x 256
    var o, n, s, x, y, i, j, u, v, a = 0.5, lat, k, sum = new Float32Array(65536);
    for (o = 0, n = 8; o < 5; o++, n *= 2, a *= 0.55) {
      s = 256 / n; lat = new Float32Array(n * n); for (k = 0; k < n * n; k++) lat[k] = rnd(k, o, 61);
      for (y = 0; y < 256; y++) for (x = 0; x < 256; x++) {
        i = floor(x / s); j = floor(y / s); u = x / s - i; v = y / s - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        sum[y * 256 + x] += a * mix(mix(lat[j * n + i], lat[j * n + (i + 1) % n], u), mix(lat[(j + 1) % n * n + i], lat[(j + 1) % n * n + (i + 1) % n], u), v);
      }
    }
    for (k = 0; k < 65536; k++) sum[k] = cl((sum[k] / 1.056 - 0.5) * 1.7 + 0.5);
    return sum;
  }
  function nz(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function nzs(x, y) { var i = floor(x), j = floor(y), u = x - i, v = y - j; return mix(mix(nz(i, j), nz(i + 1, j), u), mix(nz(i, j + 1), nz(i + 1, j + 1), u), v); }

  // ------------------------------------------------------------------------------------------------ paint
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function spr(cv, x, y, w, h) { return { cv: cv, x: x, y: y, w: w, h: h }; }
  var pr = 0, pg = 0, pb = 0, pa = 0;                                    // a soft picture: f(x, y) sets the colour, pa its strength
  function soft(x0, y0, x1, y1, st, f) { return softly(x0, y0, x1, y1, st, f)(0); }
  function softly(x0, y0, x1, y1, st, f) {                                // st: fine pixels per painted one
    var w = M.ceil((x1 - x0) * 2 / st), h = M.ceil((y1 - y0) * 2 / st), cv = canvas(w, h), g = cv.getContext('2d'), id = g.createImageData(w, h), d = id.data;
    return function (part) {
    var x, y = part === 2 ? h >> 1 : 0, e = part === 1 ? h >> 1 : h, i = y * w * 4;
    for (; y < e; y++) for (x = 0; x < w; x++, i += 4) { pa = 0; f(x0 + (x + 0.5) * st / 2, y0 + (y + 0.5) * st / 2, x, y); if (pa > 0) { d[i] = pr; d[i + 1] = pg; d[i + 2] = pb; d[i + 3] = cl(pa) * 255; } }
    if (part !== 1) g.putImageData(id, 0, 0); return spr(cv, x0, y0, w * st / 2, h * st / 2);
    };
  }
  function ink(m, v, x, y) { var r = m.length / 3 - 1, a = M.round(cl(v) * r + (nz(x * 3 + 40, y * 3) - 0.5) * 1.1); a = (a < 0 ? 0 : a > r ? r : a) * 3; pr = m[a]; pg = m[a + 1]; pb = m[a + 2]; }
  function dome(u, v) { var d = u * u + v * v; return d < 1 ? sqrt(1 - d) : -1; }
  function fold(u) { var s = abs(u - floor(u) - 0.5) * 2; return 1 - s * s * (0.55 + 0.45 * s); }      // a round ridge, a sharp valley

  // ------------------------------------------------------------------------------------------------ the hand
  // One hand, five sizes. It is built in space (f towards the fingertips, u up, l from the little finger to the forefinger; the
  // whole hand from wrist to tip is 1), looked at from a little above and in front, and carved out of round pieces: every
  // fine pixel knows its depth, its normal, what it is made of and how far along the piece it lies.
  var PSI = 0.74, TIP_ = 0.30, CP = cos(PSI), SP = sin(PSI), CT = cos(TIP_), ST = sin(TIP_), DROOP = 0.02;
  var B = null, WOOD = 0, BALL = 1, PIN = 2, LINEN = 3, SKIN = 4;
  // finger: knuckle [f, u, l], lengths, angles below the level, sideways lean
  var FING = [
    [[0.45, 0.005, -0.185], [0.19, 0.125, 0.105], [10, 42, 64], -0.26, 0.042],       // little
    [[0.51, 0.035, -0.066], [0.245, 0.16, 0.115], [27, 60, 80], -0.10, 0.048],
    [[0.535, 0.045, 0.062], [0.265, 0.17, 0.12], [19, 52, 76], 0.03, 0.050],
    [[0.505, 0.03, 0.188], [0.24, 0.15, 0.11], [3, 34, 60], 0.17, 0.049]        // forefinger
  ];
  var PULL = [[-3, -4, -2], [-16, -10, -6], [-20, -14, -6], [-8, -10, -8]];            // the same hand, a moment later: what it adds
  function proj(q, S, o) {                                                    // -> picture: x right, y down, z towards us; in fine pixels
    var c = cos(DROOP), s = sin(DROOP), f = q[0] * c + q[1] * s, u = q[1] * c - q[0] * s, x = -f * CP + q[2] * SP, z = f * SP + q[2] * CP;
    o = o || []; o[0] = x * S; o[1] = -(u * CT - z * ST) * S; o[2] = (z * CT + u * ST) * S; return o;
  }
  function joints(pull) {                                                     // all the points of it
    var J = { F: [], T: [] }, i, j, F, p, a, g;
    for (i = 0; i < 4; i++) { F = FING[i]; p = F[0].slice(); g = [p.slice()]; for (j = 0; j < 3; j++) { a = (F[2][j] + PULL[i][j] * pull) * PI / 180 - DROOP; p = [p[0] + F[1][j] * cos(a) * cos(F[3]), p[1] - F[1][j] * sin(a), p[2] + F[1][j] * cos(a) * sin(F[3])]; g.push(p); } J.F.push(g); }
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
  function buildHand(S, arm, pull, o) {
    var J = joints(pull), P2 = S * 2, w = M.ceil((1.16 + arm * 0.72) * P2), h = M.ceil((0.80 + arm * 0.24) * P2), n = w * h, i, j, F, r, wr = [0, -0.005, 0];
    B = { S: P2, w: w, h: h, x: M.round(-0.90 * P2), y: M.round(-(0.20 + arm * 0.24) * P2), Z: new Float32Array(n).fill(NO), X: new Float32Array(n), Y: new Float32Array(n), N: new Float32Array(n), T: new Float32Array(n), U: new Float32Array(n), M: new Uint8Array(n) };
    // the back of the hand: four bones and the heel of the thumb, melted into one block
    for (i = 0; i < 4; i++) { F = FING[i][0]; piece([0.05, 0.0, -0.075 + i * 0.05], 0.078, [F[0] - 0.035, F[1] - 0.02, F[2] * 0.93], 0.072, o.palm, 0.14); }
    piece([0.06, -0.03, 0.07], 0.085, J.T[1], 0.06, o.palm, 0.09);
    piece([0.07, 0, 0], 0.088, [0.14, 0, 0], 0.09, o.palm, 0.09);
    if (arm) { piece([-0.075, 0.008, 0], 0.074, along(J.W, J.E, min(arm, 0.4)), 0.076 + 0.15 * min(0.4, arm), o.arm, 0); if (arm > 0.3) piece([-0.4, 0.04, -0.064], 0.136, along(J.W, J.E, arm), 0.16, o.arm, 0); }
    piece(wr, 0.088, [-0.02, 0.003, 0], 0.086, o.wrist, 0);
    // thumb and fingers: a ball in each joint, a turned bone between two balls
    for (i = -1; i < 4; i++) {
      F = i < 0 ? J.T : J.F[i]; r = i < 0 ? 0.058 : FING[i][4];
      for (j = i < 0 ? 1 : 0; j < 3; j++) {
        piece(F[j], r * (1.04 - j * 0.1), F[j], r * (1.04 - j * 0.1), o.ball, j ? 0 : 0.012);
        piece(along(F[j], F[j + 1], 0.13), r * (1.04 - j * 0.12), along(F[j], F[j + 1], j === 2 ? 1 : 0.88), r * (j === 2 ? 0.62 : 0.92 - j * 0.12), o.bone, 0, j === 2 ? -0.10 : 0.1);
      }
    }
    // where strings are tied: along the knuckles and on the wrist; and the tip of every finger
    F = { knots: [], tips: [], rings: [] };
    for (i = 0; i < 4; i++) { r = proj([J.F[i][0][0], J.F[i][0][1] + FING[i][4] * 0.9, J.F[i][0][2]], S); if (o.pin) piece([J.F[i][0][0], J.F[i][0][1] + 0.03, J.F[i][0][2]], 0.017, [J.F[i][0][0], J.F[i][0][1] + 0.05, J.F[i][0][2]], 0.012, PIN, 0); F.knots.push(r[0], r[1]); r = proj(J.F[i][3], S); F.tips.push(r[0], r[1] + 0.02 * S);
      r = proj(along(J.F[i][0], J.F[i][1], 0.80), S); F.rings.push(r[0], r[1]); piece(along(J.F[i][0], J.F[i][1], 0.755), FING[i][4] * 1.12, along(J.F[i][0], J.F[i][1], 0.845), FING[i][4] * 1.12, PIN, 0, 0, 1); }
    r = proj([0, 0.09, 0], S); F.knots.push(r[0], r[1]); r = proj(J.T[3], S); F.tips.push(r[0], r[1] + 0.02 * S);
    r = proj(along(J.T[1], J.T[2], 0.4), S); F.rings.push(r[0], r[1]); piece(along(J.T[1], J.T[2], 0.34), 0.064, along(J.T[1], J.T[2], 0.46), 0.063, PIN, 0, 0, 1);
    if (o.pin) piece([0, 0.075, 0], 0.02, [0, 0.1, 0], 0.014, PIN, 0);
    F.b = B; return F;
  }
  // light it. q: { m: [ramps by material], a: ambient, k: [x, y, z, power], f: [x, y, z, power], ao, rim, grain }
  function light(F, q) {
    var b = F.b, w = b.w, h = b.h, cv = canvas(w, h), g = cv.getContext('2d'), id = g.createImageData(w, h), d = id.data, x, y, i, v, z, o, nx, ny, nn, m, c, R1 = max(1, M.round(b.S * 0.016)), R2 = max(2, M.round(b.S * 0.05)), K = q.k, G = q.f, t, r, e, s;
    function at(X, Y) { return X < 0 || Y < 0 || X >= w || Y >= h ? NO : b.Z[Y * w + X]; }
    function over(X, Y, z, l) { var v = at(X, Y) - z; return v < 0 ? 0 : v > l ? l : v; }
    for (y = 0, i = 0; y < h; y++) for (x = 0; x < w; x++, i++) {
      z = b.Z[i]; if (z === NO) continue; m = b.M[i]; nx = b.X[i]; ny = b.Y[i]; nn = b.N[i]; t = b.T[i]; s = b.U[i]; e = 1;
      if (m === LINEN) {                                                   // wound round and round, each turn over the one before
        v = t * 9.5 + s * s * 0.35 + s * 0.42 + 0.10 * sin(t * 31 + s * 2); c = v - floor(v); e = 0.80 + 0.24 * smooth(0, 0.35, c) - 0.42 * smooth(0.88, 1, c) + (rnd(floor(v), 3, 9) - 0.5) * 0.12; ny += (c - 0.5) * 0.12;
        e += (nzs(t * b.S * 0.10, s * 40 + floor(v) * 30) - 0.5) * 0.16;
      } else if (m === WOOD) e = 1 + (nzs(s * 22 + b.X[i] * 9 + 40, t * b.S * 0.16 + floor(t * 3) * 17) - 0.5) * q.grain;
      else if (m === BALL) e = 0.80;
      o = (over(x + R1, y, z, R2) + over(x - R1, y, z, R2) + over(x, y + R1, z, R2) + over(x, y - R1, z, R2)) / R1 * 0.5 + (over(x + R2, y, z, R2 * 2) + over(x - R2, y, z, R2 * 2) + over(x, y - R2, z, R2 * 2) + over(x, y + R2, z, R2 * 2)) / R2 * 0.5; o = 1 / (1 + o * q.ao);
      v = max(0, nx * K[0] + ny * K[1] + nn * K[2]) * K[3]; v = (q.a + v + max(0, nx * G[0] + ny * G[1] + nn * G[2]) * G[3]) * o * e;
      if (m === PIN) v = v * 1.25;
      if (q.rim && at(x + q.rim[0], y + q.rim[1]) === NO) v = max(v, q.rim[2]); else if (q.edge && (at(x, y + 1) === NO || at(x + 1, y) === NO)) v *= q.edge;
      c = q.m[m]; r = c.length / 3 - 1; v = M.round(cl(v) * r + (nz(x * 3 + 40, y * 3) - 0.5) * 0.8); v = (v < 0 ? 0 : v > r ? r : v) * 3; r = i * 4;
      d[r] = c[v]; d[r + 1] = c[v + 1]; d[r + 2] = c[v + 2]; d[r + 3] = 255;
    }
    g.putImageData(id, 0, 0); v = (F.knots[2] + F.knots[4]) / 4; t = (F.knots[3] + F.knots[5]) / 4; v = spr(cv, b.x / 2 - v, b.y / 2 - t, w / 2, h / 2); v.ax = v.x - b.x / 2; v.ay = v.y - b.y / 2; v.knots = F.knots; v.tips = F.tips; v.rings = F.rings; return v;
  }

  // ------------------------------------------------------------------------------------------------ the evening
  var HOR = -47;                                                            // where the cloud sea ends
  function evening() {
    return softly(-22, -162, 202, 36, 1, function (x, y, X, Y) {
      var v, n, d, e, a, i, b;
      n = nzs(x * 0.55 + 30, y * 2.1); d = (x - 112) / 92; e = (y + 104) / 30;
      v = 0.30 + 0.40 * exp(-d * d - e * e) + 0.10 * exp(-M.pow((y + 60) / 13, 2)) * (1 - 0.4 * d * d);
      v -= 0.10 * smooth(-124, -160, y);
      a = nzs(x * 0.42 + y * 0.9 + 80, y * 3.6 + x * 0.35 + 20); v += (a - 0.5) * 0.19 * smooth(-54, -90, y) + (n - 0.5) * 0.05;               // long high cloud, combed by a wind nobody feels
      if (y > HOR) {                                                        // a floor of cloud, far below
        i = (y - HOR) / (36 - HOR); b = 1 / (i * 1.2 + 0.09); n = nzs((x - 90) * 0.10 * b + 140, b * 17 + 7); a = nzs((x - 90) * 0.10 * b + 137, b * 17 + 5.2);
        v = mix(0.30, 0.20, smooth(0, 0.35, i)) + 0.08 * smooth(0.5, 0.9, i) + (smooth(0.35, 0.7, n) - 0.5) * (0.12 + 0.12 * i) + cl((n - a) * 3) * 0.12;
        v = mix(0.36, v, smooth(0, 0.05, i));
      }
      ink(T.sky, v, X, Y); pa = 1;
    });
  }

  function wisps() {                                                       // cloud that passes in front of the last arm: that is how large it is
    return soft(-22, -160, 202, -78, 2, function (x, y, X, Y) {
      var n = nzs(x * 0.40 + y * 0.8 + 11, y * 4.2 + x * 0.3 + 90), m = nzs(x * 0.6 + 60, y * 0.7 + 9), a = smooth(0.50, 0.86, n) * smooth(0.36, 0.70, m) * smooth(-160, -146, y) * smooth(-78, -96, y); if (a < 0.03) return;
      ink(T.sky, 0.46 + 0.20 * exp(-M.pow((x - 112) / 60, 2)) + (n - 0.6) * 0.2, X, Y); pa = 0.62 * M.round(a * 6) / 6;
    });
  }

  // ------------------------------------------------------------------------------------------------ the little theatre
  var CAN = 0.46, BX = 90, BW = 66, BT = -60, BB = -28, TY = -34.5;               // the painted canvas: parallax, middle, half width, top, foot; the floor of the stage on it
  function canvasArt() {
    return softly(-BW - 1, BT - 3, BW + 1, BB, 1, function (x, y, X, Y) {
      var a = abs(x), v, n = nzs(x * 1.3 + 90, y * 1.6), w, d, f; if (a > BW - 0.4 * sin(y * 0.4) || y < BT - 2 || (y < BT && a > BW)) return; pa = 1;
      if (y < BT + 1.6) { ink(T.boards, 0.42 - abs(y - BT) * 0.12 + (abs((x + 200) % 11 - 1) < 0.6 ? 0.2 : 0), X, Y); return; }                          // the batten it hangs from
      v = 0.17 + 0.07 * exp(-M.pow((y + 54) / 12, 2) - x * x / 1500) + (n - 0.5) * 0.05 + 0.015 * sin(x * 0.42 + sin(y * 0.1) * 2);                  // folds: it hangs a little slack
      d = (x + 200) % 33; if (d < 0.5) v -= 0.05; else if (d < 1) v += 0.03;                                                                    // where two widths are sewn
      w = 46; f = T.sky;                                                                                                          // the painted stage
      if (a < w + 5 && y > -57 && y < -29.2) {
        v = 0.20 + 0.11 * exp(-M.pow((y + 48) / 9, 2) - x * x / 700) + (n - 0.5) * 0.05;
        if (y > TY - 2.6) { d = (x) / (1 + (y - TY) * 0.05); v = 0.30 + 0.04 * (n - 0.5) - (abs(d - 6 * M.round(d / 6)) < 0.3 ? 0.09 : 0) + (y - TY) * 0.016; f = T.boards; if (y > -31.2) { v = 0.16; if (abs((x + 200) % 7 - 3.5) < 0.9) { f = T.lamp; v = y < -30.2 ? 0.62 : 0.4; } } }
        else {
          d = 14.5; if (a < d && y > -52.5 && y < TY - 2.6) { v += 0.05; if (a > d - 0.6 || y < -51.9) { f = T.gilt; v = 0.30; } else if (y > -43) { f = T.boards; v = 0.24; } if (a < 1.8 && a > 1 && y > -45.5 && y < -42.5) { v = 0.06; } if (a < 3 && y > -49 && y < -43 && a > 2.4) { f = T.gilt; v = 0.26; } }      // and on that one, another
          d = a - (w - 11 - 4 * exp(-M.pow((y + 43) / 5, 2)) * -1 + (y < -47 ? -(-47 - y) * 0.9 : 0)); if (d > 0) { f = T.plum; v = 0.30 + 0.15 * fold(a * 0.24 + y * 0.012 * (a - 30) * 0.2) + (d < 0.7 ? 0.12 : 0); }
        }
        if (a > w + 3.6 || y < -55.4) { f = T.gilt; v = 0.32 + (n - 0.5) * 0.1; } else if (a > w + 2.6 || y < -54.4) { f = T.gilt; v = 0.12; }
      }
      ink(f, v, X, Y); if (nz(x * 5 + 7, y * 5) > 0.83) { pr *= 0.9; pg *= 0.88; pb *= 0.9; }                                               // rubbed bare
    });
  }
  function wing() {                                                         // a flat: canvas on a frame, a column painted on it; what we see of the back is honest
    return soft(-1, -104, 31, -27, 1, function (x, y, X, Y) {
      var v, a = x - 15, n = nzs(x * 2 + 7, y * 0.9), d, e = 27 + 1.6 * sin(y * 0.13) + 1.2 * sin(y * 0.37 + 1), f = T.sky; if (x < 0 || x > e || y < -96) return; pa = 1;
      v = 0.15 + (n - 0.5) * 0.06; d = abs(a - 1);
      if (d < 8 && y > -85) { v = 0.32 - 0.012 * (a + 6) * 1.3 - (abs(M.sin(a * 1.15)) < 0.25 ? 0.05 : 0) + (n - 0.5) * 0.05; f = T.plum; } else if (d < 11 && (y > -90 && y < -85 || y > -33)) { v = 0.27 + 0.05 * sin(y * 2.2); f = T.gilt; }
      if (x > e - 0.9) { f = T.boards; v = 0.45; }
      ink(f, v, X, Y);
    });
  }
  function drape() {                                                        // a curtain drawn aside and tied; its open edge is on the right
    return soft(-1, -100, 40, -26, 1, function (x, y, X, Y) {
      var e, u, v, d, f = T.plum, q = -54; e = y < q ? 15 + 22 * M.pow(cl((q - y) / 46), 0.75) : 15 + 5 * smooth(0, 14, y - q); e += 0.4 * sin(y * 0.5); if (x < 0 || x > e || y < -98 || y > -27 - 0.6 * sin(x)) return; pa = 1;
      u = x / e; d = fold(u * 5.5 + 0.06 * sin(u * 9 + y * 0.06)); v = 0.13 + 0.40 * d * (0.55 + 0.45 * smooth(-98, -70, y)) - 0.05 + 0.07 * (nzs(x * 2, y * 0.7) - 0.5) + 0.06 * fold(u * 16);
      v *= 0.75 + 0.35 * u; if (e - x < 1.6) { f = T.gilt; v = 0.42 - (abs((y * 1.1) % 1) < 0.3 ? 0.14 : 0); }
      if (abs(y - q - (x - 8) * -0.1) < 1.7) { f = T.gilt; v = 0.46 - abs(y - q - (x - 8) * -0.1) * 0.12 - (floor(x * 1.5 + y) & 1 ? 0.08 : 0); }
      if (y > -30) { f = T.gilt; v = 0.36 - (floor(x * 2) & 1 ? 0.14 : 0); }
      ink(f, v, X, Y);
    });
  }
  // two cut-outs, a stick behind each
  var YOU = ['....hh......', '...hhhh.....', '..hhhkh.....', '.hhhhkh.....', '..hhhh......', '..cclcc.....', '.cccclc.....', '.ccccccl....', '.ccccccll...', '.ccccc.gs...', '.cccccc..s..', '.dccccc...s.', '.dcccccc...s', '.ddccccc....', '.ddccccc....', '..dc..cc....', '..dc..cc....', '..dd..dd....', '.bbbbbbbbb..'],
    HIM = ['.....rrrrr.....', '...rr.....rr...', '..r...www...r..', '.r...wwkww...r.', '.r...wkwww...r.', '.r....www....r.', '..r..lllll..r..', '...rrmmmmmrr...', '....mm.mmkmm...', '...m..mmk..m...', '..km...mk..m...', '..k....mm..kk..', '..k....kk...k..', '.s....mm.m.....', '.s....m...m....', 's.....k...k....', 's.....m...m....', '......m....m...', '......k....k...', '....bbbbbbbbb..'];
  function cutout(L, C) { var c = canvas(L[0].length, L.length), g = c.getContext('2d'), x, y, q; for (y = 0; y < L.length; y++) for (x = 0; x < L[y].length; x++) if ((q = C[L[y][x]])) { g.fillStyle = 'rgb(' + q.map(M.round).join(',') + ')'; g.fillRect(x, y, 1, 1); } 
    // twice as large, with the corners of the old pixels cut (the rule every emulator knows)
    var w = c.width, h = c.height, a = g.getImageData(0, 0, w, h).data, b = canvas(w * 2, h * 2), G = b.getContext('2d'), I = G.createImageData(w * 2, h * 2), P = new Uint32Array(a.buffer), O = new Uint32Array(I.data.buffer), U, D, l, r, e;
    function at(x, y) { return x < 0 || y < 0 || x >= w || y >= h ? 0 : P[y * w + x]; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { e = at(x, y); U = at(x, y - 1); D = at(x, y + 1); l = at(x - 1, y); r = at(x + 1, y); q = y * 4 * w + x * 2; O[q] = l === U && l !== D && U !== r ? U : e; O[q + 1] = U === r && U !== l && r !== D ? r : e; O[q + 2 * w] = D === l && D !== r && l !== U ? l : e; O[q + 2 * w + 1] = r === D && r !== U && D !== l ? r : e; }
    G.putImageData(I, 0, 0); return spr(b, -w / 2, -h + 1, w, h);
  }

  // ------------------------------------------------------------------------------------------------ the boards
  var TRAP = [0, 47, 15, 7.5, -74, 50, 11, 6.5, 92, 45, 11, 6], MARK = [-46, 51.5, 46, 51.5, -118, 49, 150, 50], END = 27;
  function boards() {
    var m = 14 + M.ceil(152 * LP), x0 = -m, x1 = 180 + m;
    return softly(x0, SILL, x1, LIP + 1, 1, function (x, y, X, Y) {
      var s = 1 + y / EYE, u = (x - 90) / s, v = EYE / s, tu = 0.5 / s, w = 8.4, i = floor(u / w), a = u - i * w, r = rnd(i, 1, 31), c = v + r * 60, j = floor(c / 34), b = c - j * 34, q, e, n, d, t, z;
      if (i >= END || i < -END) return; if (v > 122 - 9 * rnd(i, 4, 31)) return;                                                                        // it ends, and each board ends for itself
      n = nzs(u * 6 + r * 90, v * 0.7 + j * 40); q = nzs(u * 1.2, v * 2.2 + 80);
      t = 0.40 + (rnd(i, j, 32) - 0.5) * 0.13 + (n - 0.5) * 0.2 + (q - 0.5) * 0.12;
      t *= 1 - 0.42 * smooth(-10, SILL, y); t -= 0.05 * smooth(90, 230, abs(u));
      if (a < tu * 1.3) t *= 0.32; else if (a < tu * 2.8) t += 0.05; else if (a > w - tu * 1.6) t -= 0.05;
      if (b < 0.5 / s / s * 1.6) t *= 0.4; else if (b < 2.4 && (abs(a - 1.4) < 0.3 || abs(a - w + 1.4) < 0.3) && b > 1.4) t = 0.12;
      q = 0;                                                             // trapdoors: seam, iron ring, hinges
      for (z = 0; z < 12; z += 4) {
        c = abs(u - TRAP[z]) - TRAP[z + 2]; if (c > 1.5) continue; d = abs(v - TRAP[z + 1]) - TRAP[z + 3]; e = max(c, d); if (e > 1.5) continue;
        if (e > -0.35 && e < 0.35) q = 1; else if (e > 0.35 && e < 0.9) t += 0.09; else if (e < 0) { t *= 0.86; b = v - TRAP[z + 1] - TRAP[z + 3] * 0.55; a = sqrt((u - TRAP[z]) * (u - TRAP[z]) + b * b * 2.25); if (abs(a - 1.7) < 0.42) q = 2; if (abs(d + 1.2) < 0.7 && abs(abs(u - TRAP[z]) - TRAP[z + 2] * 0.6) < 1.8 && v > TRAP[z + 1]) q = 2; }
      }
      if (y > LIP - 0.6) t += 0.16;
      ink(T.boards, q === 1 ? 0.04 : t, X, Y); if (q === 2) ink(T.gilt, 0.27, X, Y); pa = 1;
      // chalk: where to stand
      n = nz(u * 9, v * 9); d = 0;
      for (z = 0; z < 8; z += 2) { a = abs(u - MARK[z]); if (a > 10) continue; b = abs(v - MARK[z + 1]) * 1.4; c = sqrt(a * a + b * b); if (abs(c - 9) < 0.45 || (abs(a - b) < 0.5 && c < 3.4)) d = 1; }
      if (d && n > 0.42) { d *= 0.42; pr = mix(pr, 190, d); pg = mix(pg, 176, d); pb = mix(pb, 168, d); }
    });
  }
  function edge() {                                                         // the front of the boards when nothing is built under them: sawn ends, and air
    var W = 8.4 * L6 * 8; return soft(0, 0, W, 9, 1, function (x, y, X, Y) {
      var w = W / 8, i = floor(x / w), a = x - i * w, h = 3.1 + 0.5 * rnd(i, 1, 5), t; if (i % 8 === 3 && a > 4 && a < w - 4.5 && y < 5.4 + a * 0.12) { if (y > h) { ink(T.boards, 0.17 - y * 0.006 + (a < 3.6 ? 0.1 : 0), X, Y); pa = 1; return; } }
      if (y > h) return; t = 0.36 - y * 0.055 + (rnd(i, 2, 5) - 0.5) * 0.12 + 0.07 * sin(sqrt((a - w / 2) * (a - w / 2) + (y - 7) * (y - 7)) * 3.2); if (a < 0.6) t *= 0.3; ink(T.boards, t, X, Y); pa = 1;
    });
  }
  function shell() {                                                     // one length of the stage's front with one lamp in its shell
    var W = SHELL * LP; return soft(-W / 2, -11, W / 2, 16, 1, function (x, y, X, Y) {
      var a = M.atan2(x, 2 - y), r = sqrt(x * x + (y - 2) * (y - 2)), L = 9.2 + 0.6 * cos(a * 11), e, f; pa = 1;
      if (y < 2.2 && r < L && abs(a) < 1.45) { e = fold(a * 11 / PI / 2); ink(T.lamp, 0.26 + 0.40 * M.pow(r / L, 1.6) * (0.45 + 0.65 * e) + (r > L - 0.9 ? 0.2 : 0) - (e < 0.4 ? 0.1 : 0) - (r < 2.6 ? 0.12 : 0), X, Y); return; }                 // light comes through its ribs
      pa = 0; if (y < 0) return; pa = 1;
      if (y < 1.4) { ink(T.gilt, 0.46 - y * 0.12, X, Y); return; } if (y < 2.4) { ink(T.gilt, 0.16, X, Y); return; }
      f = fold(x / 5.05 + 0.5); if (y < 6.2 + 2.2 * sqrt(max(0, 1 - M.pow(x / 14, 2)))) { ink(T.plum, 0.18 + 0.2 * f - (y - 2) * 0.012, X, Y); return; } 
      ink(T.plum, (0.05 + 0.12 * f) * (1 - smooth(5, 15, y) * 0.8), X, Y);
    });
  }
  function orb(c, p) { return soft(-16, -16, 16, 16, 1, function (x, y) { var d = sqrt(x * x + y * y) / 16; if (d >= 1) return; pr = c[0]; pg = c[1]; pb = c[2]; pa = M.pow(1 - d, p); }); }
  function flame() { return soft(-4, -11, 4, 3, 0.5, function (x, y) { var t = (y + 11) / 13, w = 2.7 * M.pow(cl(t), 0.8) * sqrt(max(0, 1 - M.pow(max(0, t - 0.72) / 0.28, 2))), d = abs(x) / (w + 0.01); if (d > 1 || t < 0) return; ink(T.lamp, 1.02 - d * d * 0.3 - (1 - t) * 0.28, x, y); pa = (1 - d) * 4; }); }

  // ================================================================================================ build
  var SZ = [22, 36, 59, 97];
  var WD = { palm: WOOD, arm: WOOD, wrist: BALL, ball: BALL, bone: WOOD, pin: 1 }, LI = { palm: LINEN, arm: LINEN, wrist: LINEN, ball: BALL, bone: WOOD, pin: 0 };
  function lit(i) {                                                         // the evening stands behind and above them; the footlights only reach the first
    return i === 0 ? { m: [T.wood[0], T.wood[0], T.pin[0]], a: 0.13, k: [-0.42, -0.74, 0.50, 0.66], f: [0.5, 0.6, 0.3, 0.14], ao: 0.30, grain: 0.22 }
      : i === 1 ? { m: [T.wood[1], T.wood[1], T.pin[1]], a: 0.10, k: [-0.38, -0.80, 0.46, 0.56], f: [0.5, 0.6, 0.3, 0.12], ao: 0.30, grain: 0.20 }
      : i === 2 ? { m: [T.wood[2], T.wood[2], T.pin[2]], a: 0.17, k: [-0.30, -0.78, 0.55, 0.60], f: [0.5, 0.6, 0.3, 0.12], ao: 0.24, grain: 0.14 }
      : { m: [T.wood[3], T.wood[3], T.pin[3], T.linen], a: 0.20, k: [-0.34, -0.76, 0.54, 0.60], f: [-0.5, 0.7, 0.3, 0.16], ao: 0.16, grain: 0.10 };
  }
  var STEPS = [
    function () { NT = noise(); A = { n: 0, t: -9, seen: 0, f: 0, hx: new Float32Array(4), hy: new Float32Array(4), pull: new Float32Array(4), tug: 9, fresh: true, vx: 0, opts: null, h: [], who: null, px: 40, rx: 140, py: 0, pf: false, rf: true, busy: false, late: 0 }; },
    function () { A.sky = evening(); A.sky(1); },
    function () { A.sky = A.sky(2); },
    function () { A.fl = boards(); A.fl(1); },
    function () { A.fl = A.fl(2); A.edge = edge(); },
    function () { A.last = buildHand(SZ[3], 1.15, 0, LI); },
    function () { A.last = [light(A.last, lit(3))]; },
    function () { A.h2 = [light(buildHand(SZ[2], 0.16, 0, WD), lit(2)), light(buildHand(SZ[2], 0.16, 1, WD), lit(2))]; },
    function () { A.h1 = [light(buildHand(SZ[1], 0.16, 0, WD), lit(1)), light(buildHand(SZ[1], 0.16, 1, WD), lit(1))]; A.h0 = [light(buildHand(SZ[0], 0.16, 0, WD), lit(0)), light(buildHand(SZ[0], 0.16, 1, WD), lit(0))]; A.h = [A.h0, A.h1, A.h2, A.last]; },
    function () { A.bd = canvasArt()(0); A.wisp = wisps(); },
    function () { A.wing = wing(); A.drape = drape(); },
    function () {
      A.you = cutout(YOU, { h: c3(Q.wood[4]), k: c3(Q.night[0]), c: c3(Q.wood[3]), d: c3(Q.wood[2]), l: c3(Q.wood[5]), g: c3(Q.gold[2]), s: c3(Q.steel[3]), b: c3(Q.wood[1]) });
      A.him = cutout(HIM, { r: c3(Q.gold[2]), w: c3(Q.bone[3]), k: c3(Q.night[0]), l: c3(Q.bone[2]), m: c3(Q.cloth[2]), s: c3(Q.steel[3]), b: c3(Q.wood[1]) });
      A.shell = shell(); A.orb = orb([255, 176, 84], 2.1); A.pearl = orb([255, 236, 190], 3); A.flame = flame();
      A.shade = soft(0, 0, 0.5, 16, 1, function (x, y) { pr = 8; pg = 5; pb = 14; pa = 0.7 * M.pow(1 - y / 16, 1.5); });
      A.gloom = soft(-16, -16, 16, 16, 1, function (x, y) { var d = sqrt(x * x + y * y) / 16; if (d < 1) { pr = 12; pg = 6; pb = 20; pa = smooth(1, 0.2, d); } });
    }
  ];
  function build() { for (var i = 0; i < STEPS.length; i++) STEPS[i](); }

  // ================================================================================================ draw
  function sp(g, s, x, y, fx) { if (fx) { g.save(); g.translate(half(x), half(y)); g.scale(-1, 1); g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.restore(); } else g.drawImage(s.cv, half(x + s.x), half(y + s.y), s.w, s.h); }
  function flick(t, s) { return 0.86 + 0.09 * sin(t * 9.1 + s) + 0.05 * sin(t * 23.7 + s * 3.1); }

  // How far the theatre has come away: 0 whole; 1, 2 the curtains; 3 the wings; 4 the canvas hangs far off; 5 it is gone; 6 the lamps.
  var STEP = [0.14, 0.30, 0.46, 0.62, 0.78, 0.94], DUSKY = [0.50, 0.44, 0.38, 0.28, 0.18, 0.08, 0];
  function stage(t, k, dt) {
    var n = 0; while (n < 6 && k >= STEP[n]) n++;
    if (n === A.n) { A.late = 0; return; }
    A.late += dt;                                                           // it waits for a moment when nobody sees the place: a drawing over the picture (back() was not asked), a cut, another fight
    if (n < A.n || A.fresh || A.f - A.seen > 1 || dt > 0.5 || (A.late > 2.5 && A.busy)) { A.n = n; A.late = 0; }
  }
  // where each hand is. What moves you is seen first at the top: each hand follows the same pull a little later than the one above it
  var LAG = [0.13, 0.075, 0.03, 0.001], LEANX = [1, 0.84, 0.5, 0.16], RISE = [0.92, 0.6, 0.3, 0.1], HX = [0, 11, 27, 47], HY = [-51, -64.5, -84, -111], AT = [0.17, 0.11, 0.05, 0], DIP = [0, -2.5, -2.5, -2];
  function hands(t, dt, cx, o) {
    var i, q, x = A.px - cx, y = min(0, A.py), j = A.fresh || dt > 0.5 || dt < 0, v = o.hand ? (o.tilt || 0) - 0.25 * sin(t * 1.1) : 0;
    if (abs(v) > 0.28 && abs(A.vx) <= 0.28) A.tug = 0; A.vx = v; A.tug += max(0, dt);
    for (i = 0; i < 4; i++) {
      q = j ? 1 : 1 - exp(-dt / LAG[i]); A.hx[i] += (40 + (x - 40) * LEANX[i] + HX[i] - A.hx[i]) * q; A.hy[i] += (HY[i] + y * RISE[i] - A.hy[i]) * q;
      A.pull[i] = A.tug > AT[i] && A.tug < AT[i] + 0.34 ? 1 : 0;
    }
  }
  function handAt(g, i, fy) { var p = A.pull[i], s = A.h[i]; s = s[min(p, s.length - 1)]; sp(g, s, A.hx[i], fy + A.hy[i] + (p ? DIP[i] : 0)); }      // it hangs by the middle of its knuckles
  function px(i, k, w) { var p = A.pull[i], s = A.h[i]; s = s[min(p, s.length - 1)]; return half(A.hx[i] + s.x) - s.x + (w === 1 ? s.tips : w ? s.rings : s.knots)[k * 2] / 2 + s.ax; }
  function py(i, k, w) { var p = A.pull[i], s = A.h[i]; s = s[min(p, s.length - 1)]; return half(A.hy[i] + (p ? DIP[i] : 0) + s.y) - s.y + (w === 1 ? s.tips : w ? s.rings : s.knots)[k * 2 + 1] / 2 + s.ay; }
  function ropes(g, i, fy, c, al, w) {                                      // from the fingers of hand i + 1 down to the knuckles and the wrist of hand i
    var k; g.strokeStyle = R.Pal.hex[c]; g.globalAlpha = al; g.lineWidth = w; g.beginPath();
    for (k = 0; k < 5; k++) { if (i < 3) g.moveTo(px(i + 1, k, 2), fy + py(i + 1, k, 2)); else g.moveTo(px(i, k, 0) + 6 + k * 3, -4); g.lineTo(px(i, k, 0), fy + py(i, k, 0)); }
    g.stroke(); g.globalAlpha = 1;
  }

  function back(g, t, cx, fy, o) {
    var dt = t - A.t, n, x, y, i, s, d, a, sx, sy, q;
    A.t = t; stage(t, cl(o.k || 0), dt); A.seen = A.f; hands(t, dt, cx, o); A.fresh = false; n = A.n;
    g.imageSmoothingEnabled = false;
    sp(g, A.sky, -cx * 0.03, fy);
    ropes(g, 3, fy, Q.gold[4], 0.4, 0.5); handAt(g, 3, fy); sp(g, A.wisp, -cx * 0.045 + sin(t * 0.02) * 9, fy); ropes(g, 2, fy, Q.gold[5], 0.55, 0.5); handAt(g, 2, fy);
    if (DUSKY[n]) { g.globalAlpha = DUSKY[n]; g.fillStyle = R.Pal.hex[Q.violet[0]]; g.fillRect(0, 0, 180, fy + 32); g.globalAlpha = 1; }
    // the canvas and the two on it
    if (n < 5) {
      a = n < 4 ? 1 : 0.62; x = n < 4 ? BX - cx * CAN : 88 - cx * 0.2; y = n < 4 ? fy : fy - 24; s = A.bd;
      g.drawImage(s.cv, half(x + s.x * a), half(y + s.y * a), s.w * a, s.h * a);
      g.fillStyle = R.Pal.hex[Q.wood[1]]; if (n < 4) for (i = -1; i < 2; i += 2) g.fillRect(half(x + i * (BW + 1)) - 0.5, fy + BT - 4, 1.5, -BT - 24);           // two posts, by hand
      for (i = 0; i < 2; i++) { sx = x + (((i ? A.rx : A.px) - 90) * 0.26) * a; d = A.rx < A.px ? 1 : 0; s = i ? A.him : A.you; g.save(); g.translate(half(sx), half(y + (TY + 1) * a)); g.scale(d ? -a : a, a); g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.restore(); }
    }
    if (n < 3) { s = A.wing; x = 90 - cx * 0.56; sp(g, s, x - 104, fy); sp(g, s, x + 104, fy, true); }
    ropes(g, 1, fy, Q.gold[4], 0.7, 0.5); handAt(g, 1, fy);
    if (n < 2) { x = 90 - cx * 0.72; g.fillStyle = R.Pal.hex[Q.wood[1]]; g.fillRect(0, fy - 100, 180, 2); g.fillStyle = R.Pal.hex[Q.gold[1]]; g.fillRect(0, fy - 100, 180, 0.5); s = A.drape; sp(g, s, x - 92, fy); if (n < 1) sp(g, s, x + 92, fy, true); }
    // the boards: one slanted picture gives every row its own parallax
    s = A.fl; y = n < 6 ? s.h : LIP6 - s.y; g.save(); g.transform(1, 0, -cx / EYE, 1, -cx, fy); g.drawImage(s.cv, 0, 0, s.cv.width, y * 2, s.x, s.y, s.w, y); g.restore();
    if (n < 4) { g.globalAlpha = 0.8; g.drawImage(A.shade.cv, 0, 0, 1, 32, 0, fy + SILL, 180, 16); g.globalAlpha = 1; }
    // from the two on the canvas, down, out of the picture, to your off hand
    if (n < 5 && o.hand) {
      d = A.rx < A.px ? -1 : 1; x = n < 4 ? BX - cx * CAN : 88 - cx * 0.2; a = n < 4 ? 1 : 0.62; y = n < 4 ? fy : fy - 24; sx = A.px - cx + d * 5; sy = fy + A.py - 15; g.strokeStyle = R.Pal.hex[Q.gold[3]]; g.globalAlpha = 0.6; g.lineWidth = 0.5; g.beginPath();
      for (i = 0; i < 4; i++) { q = x + ((i > 1 ? A.rx : A.px) - 90) * 0.26 * a + (i & 1 ? 2 : -2) * a; g.moveTo(q, y + (TY - 9) * a); g.lineTo(sx, sy); } g.stroke(); g.globalAlpha = 1;
    }
    // the light of the lamps on the wood
    if (n < 6) { g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; q = SHELL * LP; x = 90 + (0.5 * SHELL - cx) * LP; x -= M.ceil((x + q / 2) / q) * q; for (i = 0; x < 180 + q; x += q, i++) { g.globalAlpha = 0.42; g.drawImage(A.orb.cv, x - 23, fy - 6, 46, 44); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false; }
  }

  var LIP6 = 14, L6 = 1 + LIP6 / EYE;                                         // with the lamps goes the front of the stage
  function string(g, x0, y0, x1, y1, bow) {
    var n; for (n = 0; n < 2; n++) { g.strokeStyle = R.Pal.hex[n ? Q.bone[4] : Q.night[0]]; g.globalAlpha = n ? 0.8 : 0.35; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x0 + (n ? 0 : 0.6), y0); g.quadraticCurveTo((x0 + x1) / 2 + bow + (n ? 0 : 0.6), (y0 + y1) / 2, x1 + (n ? 0 : 0.6), y1); g.stroke(); } g.globalAlpha = 1;
  }
  function front(g, t, cx, fy, o) {
    var i, j, x, y, a, s, n = A.n, W = SHELL * LP, f, e, q, d;
    if (n < 6) {
      x = 90 + (0.5 * SHELL - cx) * LP; x -= M.ceil((x + W / 2) / W) * W;
      for (; x < 180 + W; x += W) {
        j = M.round((x + cx * LP) / W); f = flick(t, j * 2.7); y = fy + LIP; g.imageSmoothingEnabled = true;
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = min(1, 0.8 * f); a = 20 * f; g.drawImage(A.orb.cv, x - a, y - 9 - a * 0.9, a * 2, a * 1.8); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        a = 0.8 * (0.85 + 0.2 * sin(t * 11 + j * 3)); g.drawImage(A.flame.cv, x - 3.6 + sin(t * 6 + j) * 0.3, y - 10.5 - 8.5 * a, 7.2, 12 * a);
        g.imageSmoothingEnabled = false; sp(g, A.shell, x, y);
      }
    } else { s = A.edge; x = 90 - cx * L6 - END * 8.4 * L6; for (i = 0; i < 7; i++, x += s.w) if (x > -s.w && x < 180) { e = min(s.w, 90 - cx * L6 + END * 8.4 * L6 - x); if (e > 0) g.drawImage(s.cv, 0, 0, e * 2, 18, half(x), fy + LIP6, e, 9); } }
    // the strings that hold you, and the hand that holds them
    ropes(g, 0, fy, Q.gold[5], 0.8, 0.5);
    if (o.strings && o.hand) {
      for (j = 0, f = 0; j < 4; j++) f += (o.strings[j][0] - cx) / 4; d = A.rx < A.px ? -1 : 1;
      for (j = 0; j < 4; j++) string(g, px(0, j, 1), fy + py(0, j, 1), f + (o.strings[j][0] - cx - f) * 0.6, fy + o.strings[j][1], A.pull[0] ? 0 : (j - 1.5) * 0.7);
      string(g, px(0, 4, 1), fy + py(0, 4, 1), f + (d > 0 ? 8 : 6), fy + A.py - 18, 1);
    }
    handAt(g, 0, fy);
    g.globalCompositeOperation = 'lighter'; for (i = 0; i < 12; i++) { e = (i * 0.618 + t * (0.012 + (i % 4) * 0.004)) % 1; x = ((i * 43.7 - cx * (0.8 + (i % 3) * 0.3) + sin(t * 0.5 + i) * 6) % 196 + 196) % 196 - 8; f = 1.2 + i % 3 * 0.7; g.globalAlpha = 0.35 * sin(e * PI); g.drawImage(A.pearl.cv, x, fy + 14 - e * 118, f, f); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  }
  R.Art.PLACE7[6] = { build: build, steps: STEPS, back: back, front: front };

  // ------------------------------------------------------------------------------------------------ the light
  var FOOT = [1, 0.66, 0.32], SUN = [1, 0.76, 0.42], GAIN = [1.12, 1.09, 1.08], RAY = { x: 0, y: 0, s: 0, col: [1, 0.78, 0.5], len: 0.55 };
  R.Art.LOOK7[6] = function (q, t, cx, fy, o, st) {
    var f = o.flash || 0, i, W = SHELL * LP, x, n, u;
    if (A) { A.f++; if (st) { A.px = st.p.x; A.py = st.p.y; A.rx = st.r.x; A.busy = st.busy; if (st.opts !== A.opts) { A.opts = st.opts; A.fresh = true; } } }
    n = A ? A.n : 0; u = n / 6;
    q.amb = [0.86 + 0.14 * u + f * 0.4, 0.82 + 0.16 * u + f * 0.4, 0.88 + 0.12 * u + f * 0.4]; q.body = [0.5, 0.45, 0.52]; q.sky = [0.26 + 0.3 * u, 0.17 + 0.2 * u, 0.26 + 0.1 * u];
    if (n < 6) { x = 90 + (0.5 * SHELL - cx) * LP; x -= M.floor(x / W) * W; for (i = 0; i < 4; i++) R.Lens7.light(x + i * W, fy + 16, 60, 0.62 * flick(t, i * 2.7), FOOT, i === 1 || i === 2); }
    else R.Lens7.light(116 - cx * 0.03, fy - 74, 100, 0.34, SUN, true); if (n > 5) R.Lens7.light(104, fy + 2, 110, 0.32, SUN);
    q.fog = 0.16; q.fogC = [0.32, 0.2, 0.26]; q.fogY = fy - 30; q.fogH = 30; q.fogV = 2; q.lift = [0.014, 0.004, 0.02]; q.sat = 1.08; q.bloom = 0.6; q.wide = 0.45; q.knee = 0.72; q.con = 1.08; q.vig = 0.36; q.gain = GAIN; q.grain = 0.016;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
