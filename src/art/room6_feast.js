// SHOW ME MY RIVAL - what is painted for the Feast (src/art/room_feast.js draws it, ROOMS.md section 3).
//
// Set by hand in whole units (ART7.md, "The classic pixel"): a thing is a few big flat shapes, three tones, hard edges. Only two
// things here are red: the wine and the Rival. R.Art.FEAST6.build(K) is a generator: it paints a thing, then lets the game breathe.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, abs = M.abs, sqrt = M.sqrt, max = M.max, min = M.min, floor = M.floor, ceil = M.ceil, PI = M.PI, Z = R.Art.paint7, Q = R.Pal.R7;
  var N = Q.night[0], T = Q.teal, W = Q.wood, B = Q.bone, S = Q.steel, C = Q.cloth, G = Q.gold, ST = Q.stone;

  // ------------------------------------------------------------------------------------------------ the brush: a sheet of whole units
  // s: everything drawn s times as big, still in whole units. c: a colour, or a function (x, y) -> colour.
  function sheet(x0, y0, x1, y1, s) { s = s || 1; x0 = floor(x0 * s); y0 = floor(y0 * s); x1 = ceil(x1 * s); y1 = ceil(y1 * s); return { s: s, x: x0, y: y0, W: x1 - x0, H: y1 - y0, d: new Uint8Array((x1 - x0) * (y1 - y0)) }; }
  function fill(l, f, x0, y0, x1, y1) {
    var s = l.s, X, Y, c, a = x0 === undefined ? l.x : max(l.x, floor(x0 * s)), b = x0 === undefined ? l.x + l.W : min(l.x + l.W, ceil(x1 * s)), e = x0 === undefined ? l.y + l.H : min(l.y + l.H, ceil(y1 * s));
    for (Y = x0 === undefined ? l.y : max(l.y, floor(y0 * s)); Y < e; Y++) for (X = a; X < b; X++) { c = f((X + 0.5) / s, (Y + 0.5) / s); if (c) l.d[(Y - l.y) * l.W + X - l.x] = c; }
  }
  function box(l, x, y, w, h, c) { fill(l, function () { return c; }, x, y, x + w, y + h); }
  function ell(l, x, y, rx, ry, c) { fill(l, function (a, b) { a = (a - x) / rx; b = (b - y) / ry; return a * a + b * b < 1 ? c : 0; }, x - rx, y - ry, x + rx, y + ry); }
  function line(l, x0, y0, x1, y1, w0, w1, c) {
    var m = max(w0, w1) / 2, dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1;
    fill(l, function (x, y) { var t = ((x - x0) * dx + (y - y0) * dy) / q, r; t = t < 0 ? 0 : t > 1 ? 1 : t; r = (w0 + (w1 - w0) * t) / 2; x -= x0 + dx * t; y -= y0 + dy * t; return x * x + y * y < r * r ? c : 0; }, min(x0, x1) - m, min(y0, y1) - m, max(x0, x1) + m, max(y0, y1) + m);
  }
  function poly(l, q, c) {
    var n = q.length, i, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (i = 0; i < n; i += 2) { x0 = min(x0, q[i]); x1 = max(x1, q[i]); y0 = min(y0, q[i + 1]); y1 = max(y1, q[i + 1]); }
    fill(l, function (x, y) { var i, j, o = 0; for (i = 0, j = n - 2; i < n; j = i, i += 2) if ((q[i + 1] > y) !== (q[j + 1] > y) && x < q[i] + (y - q[i + 1]) / (q[j + 1] - q[i + 1]) * (q[j] - q[i])) o ^= 1; return o ? c : 0; }, x0, y0, x1, y1);
  }
  function two(l, q, c) { var r = q.slice(), i; for (i = 0; i < r.length; i += 2) r[i] = -r[i]; poly(l, q, c); poly(l, r, c); }          // the same on both sides
  function rim(l, c) {                                                   // a dark line round the whole thing
    var o = l.d.slice(), w = l.W, h = l.H, x, y, i; for (y = 0, i = 0; y < h; y++) for (x = 0; x < w; x++, i++) if (!o[i] && (x && o[i - 1] || x < w - 1 && o[i + 1] || y && o[i - w] || y < h - 1 && o[i + w])) l.d[i] = c;
  }
  function done(l) {                                                     // two fine pixels to a unit, as the layers want them
    var a = R.Pix.make(l.W * 2, l.H * 2), x, y, c, i = 0, k, w = l.W * 2; for (y = 0; y < l.H; y++) for (x = 0; x < l.W; x++) if ((c = l.d[i++])) { k = y * 2 * w + x * 2; a.d[k] = a.d[k + 1] = a.d[k + w] = a.d[k + w + 1] = c; }
    return { cv: R.Pix.toCanvas(a), ox: l.x * 2, oy: l.y * 2, w: w, h: l.H * 2 };
  }

  // ------------------------------------------------------------------------------------------------ him
  // The coat: from the middle of the chair and from the floor (up is negative). A mountain with a collar.
  function host(s) {
    var l = sheet(-84, -78, 84, 0, s), i;
    two(l, [0, -74, 16, -74, 36, -68, 56, -56, 70, -38, 78, -14, 78, 0, 0, 0], T[1]);
    two(l, [36, -68, 56, -56, 70, -38, 78, -14, 74, -14, 64, -36, 50, -52, 34, -63], T[2]);                                   // the candles on his shoulders
    two(l, [30, -40, 40, -34, 34, -8, 22, -8], T[0]); two(l, [54, -30, 62, -26, 62, -6, 48, -6], T[0]);                       // two deep folds
    two(l, [0, -74, 14, -74, 20, -48, 6, -8, 0, -8], W[1]);                                                                   // the waistcoat
    two(l, [12, -76, 20, -70, 28, -50, 20, -46, 22, -40, 5, -6, 4, -14, 15, -46], T[2]); two(l, [14, -72, 18, -69, 24, -51, 17, -48, 18, -42, 9, -20, 16, -46], T[1]);
    two(l, [0, -76, 11, -76, 12, -66, 8, -54, 0, -50], B[2]); two(l, [0, -76, 7, -76, 6, -64, 0, -58], B[3]); two(l, [0, -52, 8, -56, 8, -54, 0, -50], B[1]);
    for (i = 0; i < 3; i++) box(l, -1, -42 + i * 10, 2, 3, G[3]);
    return done(l);
  }
  // The head, from the middle of the face: a wig of eight big curls, and a dark. The glasses are drawn by the room.
  function head(s) {
    var l = sheet(-29, -29, 29, 27, s), i, j, y, x;
    ell(l, 0, -5, 20, 21, B[2]); poly(l, [-14, -19, -8, -24, 2, -25, 2, -21, -7, -20, -12, -14], B[3]); two(l, [12, -20, 17, -14, 19, -6, 14, -6, 13, -14], B[1]);
    for (i = 0; i < 3; i++) for (j = -1; j < 2; j += 2) { x = j * [20, 21, 19][i]; y = [-7, 5, 16][i]; ell(l, x, y, 7, 6.5, B[1]); ell(l, x, y - 1, 6, 5, B[2]); box(l, x + (j < 0 ? -4 : 0), y - 4, 4, 2, B[3]); box(l, x - 1, y, 3, 1, B[1]); }
    ell(l, 0, 1, 14, 18.5, N); rim(l, N); return done(l);
  }
  function glass(s, lit) {                                               // round, thin, very clean. lit 0: the dark; 1: full of light
    var l = sheet(-14, -8, 14, 8, s), j;
    box(l, -3, -2, 6, 1, G[3]); for (j = -1; j < 2; j += 2) { ell(l, j * 7.5, 0, 6, 6, G[4]); if (!lit) { ell(l, j * 7.5, 0, 4.7, 4.7, T[2]); ell(l, j * 7.5, 1, 4, 3.6, T[1]); } else ell(l, j * 7.5, 0, 4.7, 4.7, B[4]); }
    return done(l);
  }
  function chair() {
    var l = sheet(-48, -152, 48, -8);
    function arch(w, t, c) { fill(l, function (x, y) { var u = abs(x); return y > -100 ? u < w ? c : 0 : u * u / (w * w) + (y + 100) * (y + 100) / (t * t) < 1 ? c : 0; }); }
    arch(46, 50, W[2]); arch(44, 48, W[3]); arch(41, 45, W[2]); arch(39, 43, W[1]); return done(l);
  }

  // ------------------------------------------------------------------------------------------------ gloves: the only clean thing he shows
  function fold(k) {                                                     // 0, 1: laid on each other, a finger up; 2, 3: apart, together
    var l = sheet(-28, -24, 28, 2), i, o = k === 2 ? 6 : 1, j;
    if (k < 2) {                                                         // the near hand lies over the far one, four round fingers and a thumb
      two(l, [18, -12, 28, -15, 28, 1, 18, 0], T[2]); two(l, [15, -12, 19, -13, 19, 1, 15, 0], B[4]);
      ell(l, 7, -7, 11, 7, B[2]);
      poly(l, [-16, -11, -8, -15, 0, -15, 4, -12, 4, -1, -16, -1], B[3]); poly(l, [-16, -11, -8, -15, 0, -15, 3, -13, -8, -12, -16, -9], B[4]);
      for (i = 0; i < 3; i++) { line(l, 2, -10.5 + i * 4, 9 - i, -9 + i * 4, 5.6, 5, B[1]); line(l, 2, -11 + i * 4, 9 - i, -10 + i * 4, 4, 4, B[3]); }
      line(l, -6, -11, k ? 4 : 5, k ? -20 : -15, 4, 3.4, B[4]);
    } else for (j = -1; j < 2; j += 2) { poly(l, [j * (o + 14), -10, j * (o + 26), -13, j * (o + 26), 1, j * (o + 13), 0], T[2]); poly(l, [j * o, -8, j * (o + 1), -22, j * (o + 4), -22, j * (o + 14), -9, j * (o + 14), 0, j * (o + 4), 0], B[3]); line(l, j * (o + 5), -17, j * (o + 5), -8, 1.4, 1.4, B[1]); }
    return done(l);
  }
  function sleeve(l, x0, y0, x1, y1, w0, w1) {                            // an arm out of the dark, lit along its upper side
    line(l, x0, y0, x1, y1, w0, w1, T[2]); line(l, x0 + 3, y0 + 3, x1 + 3, y1 + 4, w0 - 6, w1 - 6, T[1]); line(l, x0 + 6, y0 + 7, x1 + 6, y1 + 8, w0 - 14, w1 - 14, T[0]);
  }
  function pour() {                                                      // a silver jug and the hand round its handle; its lip is at 0, 0, the arm goes away up and to the right
    var l = sheet(-4, -100, 76, 6), i;
    sleeve(l, 52, -34, 82, -88, 24, 38); line(l, 43, -25, 48, -31, 19, 19, B[4]);
    poly(l, [-2, -3, 5, -11, 14, -20, 22, -14, 32, -8, 33, 0, 26, 5, 14, 5, 4, 1, -2, 0], S[3]); poly(l, [2, -1, 24, -11, 32, -8, 33, 0, 26, 5, 14, 5, 4, 1], S[2]); poly(l, [14, 3, 31, -3, 33, 0, 26, 5, 14, 5], S[1]); poly(l, [-2, -3, 5, -11, 14, -20, 16, -18, 8, -9, 2, -2], S[5]);
    line(l, 18, -19, 30, -24, 3, 3, S[4]); line(l, 30, -24, 34, -6, 3, 3, S[4]);
    ell(l, 38, -20, 10, 9, B[3]); for (i = 0; i < 3; i++) { line(l, 37, -23 + i * 6, 28, -19 + i * 5.4, 6, 5.6, N); line(l, 38, -24 + i * 6, 28, -20 + i * 5.4, 4.6, 4.4, i ? B[2] : B[3]); }
    rim(l, N); return done(l);
  }
  function pinch() {                                                     // finger and thumb on a knob at 0, 0
    var l = sheet(-14, -104, 48, 4), i;
    sleeve(l, 20, -52, 34, -100, 28, 36); line(l, 14, -42, 18, -47, 20, 21, B[4]); ell(l, 9, -32, 13, 11, B[3]);
    for (i = 2; i >= 0; i--) { line(l, 13 + i * 4, -28, 13 + i * 4, -13, 5.4, 5, i & 1 ? B[2] : B[3]); line(l, 13 + i * 4, -13, 9 + i * 3, -5, 5, 4, i & 1 ? B[2] : B[3]); }
    line(l, 8, -28, 8, -14, 6, 5.4, B[3]); line(l, 8, -14, 3, -2, 5.4, 4, B[3]); line(l, 0, -32, -6, -16, 6, 5.4, B[4]); line(l, -6, -16, -2, -2, 5.4, 4, B[4]); rim(l, N); return done(l);
  }

  // ------------------------------------------------------------------------------------------------ the guests, as big as houses, all in the hood of the one who stands on the table
  function gBody(s) {
    var l = sheet(-36, -54, 36, 2, s);
    poly(l, [-32, 0, -32, -22, -24, -40, -10, -50, 12, -50, 24, -40, 33, -20, 33, 0], W[1]); poly(l, [12, -50, 24, -40, 33, -20, 33, -6, 28, -20, 19, -36, 8, -46], W[3]); poly(l, [-6, -44, 8, -44, 18, -30, 14, 0, -10, 0], W[2]);
    line(l, -20, -12, 4, -6, 9, 7, W[2]); line(l, 25, -26, 8, -6, 9, 7, W[3]); ell(l, 6, -5, 5, 4, B[2]); return done(l);
  }
  function gHood(s) {
    var l = sheet(-24, -30, 26, 26, s);
    poly(l, [-18, 20, -20, 0, -14, -16, -12, -26, -2, -20, 10, -17, 17, -6, 17, 10, 12, 22, 0, 24], W[2]); poly(l, [-4, -20, 10, -17, 17, -6, 17, 10, 12, 22, 9, 22, 13, 8, 12, -5, 6, -13, -6, -16], W[4]); poly(l, [-18, 20, -20, 0, -14, -14, -11, 0, -8, 22], W[1]);
    ell(l, 4, 3, 9, 14, N); return done(l);
  }
  function seat() {                                                      // the one who lost, in his chair, seen from in front: your hood, and nobody in it
    var l = sheet(-60, -124, 60, 0);
    two(l, [0, -74, 20, -72, 44, -56, 56, -30, 58, 0, 0, 0], W[2]); two(l, [20, -72, 44, -56, 56, -30, 58, 0, 52, 0, 48, -28, 38, -50, 16, -66], W[4]); two(l, [0, -60, 12, -58, 18, 0, 0, 0], W[1]);
    two(l, [0, -122, 9, -116, 22, -104, 28, -88, 26, -70, 16, -56, 0, -52], W[3]); two(l, [9, -116, 22, -104, 28, -88, 26, -70, 21, -63, 22, -86, 15, -102, 0, -112, 0, -122], W[5]);
    ell(l, 0, -84, 17, 24, N); rim(l, N); return done(l);
  }
  function gArm(k) {                                                     // from the shoulder; 1 lifted, 2 high, 3 at the lips
    var l = sheet(-24, -68, 22, 10), a = k === 1 ? [7, -10] : k === 2 ? [8, -26] : [2, -15], b = k === 1 ? [9, -20] : k === 2 ? [8, -47] : [-13, -29], x = b[0], y = b[1];
    line(l, 0, 0, a[0], a[1], 15, 12, W[2]); line(l, a[0], a[1], x, y, 12, 9, W[3]);
    poly(l, [x - 5, y - 18, x + 6, y - 18, x + 5, y - 10, x + 2, y - 7, x + 2, y, x - 1, y, x - 1, y - 7, x - 4, y - 10], G[3]); box(l, x - 5, y - 18, 11, 2, G[4]); ell(l, x, y - 3, 4.5, 4, B[2]); return done(l);
  }

  // ------------------------------------------------------------------------------------------------ silver, wax, porcelain
  var WICK = [[-14, -80], [0, -92], [14, -80]];                            // from the foot, on the cloth
  function candelabra() {
    var l = sheet(-20, -94, 20, 2), i, x, y;
    poly(l, [-10, 0, -8, -4, -2, -8, 2, -8, 8, -4, 10, 0], W[3]); box(l, -10, -2, 20, 2, W[4]); box(l, -1, -68, 3, 62, W[3]); box(l, -1, -68, 1, 62, G[3]); ell(l, 0.5, -36, 4, 4, W[3]); box(l, -2, -39, 3, 2, G[3]);
    fill(l, function (x, y) { var r = sqrt(x * x + (y + 58) * (y + 58) * 1.7); return y > -59 && r > 12.4 && r < 15.6 ? r > 14.4 ? W[2] : W[3] : 0; }, -17, -59, 17, -40);
    for (i = 0; i < 3; i++) { x = WICK[i][0]; y = WICK[i][1]; box(l, x - 4, y + 21, 8, 2, W[4]); box(l, x - 3, y + 23, 6, 1, W[2]); box(l, x - 2, y + 2, 4, 19, B[3]); box(l, x + 1, y + 6, 1, 15, B[1]); box(l, x - 2, y + 2, 4, 3, G[4]); }
    return done(l);
  }
  function chandelier() {                                                // hangs from 0, 0; its wicks are at -28 + i * 14, 7
    var l = sheet(-34, -1, 34, 30), i; box(l, -1, 0, 3, 24, W[3]); ell(l, 0.5, 23, 5, 5, W[4]); poly(l, [-31, 17, 31, 17, 27, 21, -27, 21], W[3]); box(l, -31, 16, 62, 2, G[3]);
    for (i = 0; i < 5; i++) { box(l, i * 14 - 30, 8, 4, 8, B[3]); box(l, i * 14 - 32, 15, 8, 2, W[4]); } return done(l);
  }
  function dome() {                                                      // 0, 0 the middle of its lower edge; the knob at -68
    var l = sheet(-39, -72, 39, 1);
    function half(w, h, c, dx) { fill(l, function (x, y) { x -= dx || 0; y = (y + 5) / h; return y < 0 && x * x / (w * w) + y * y < 1 ? c : 0; }); }
    half(34, 55, S[3]); half(32, 53, S[2]); fill(l, function (x, y) { var e = (y + 5) / 53; return y < -5 && x * x / 1024 + e * e < 1 && (x - 8) * (x - 8) / 1400 + e * e > 0.98 && x < 0 ? S[2] : 0; });
    fill(l, function (x, y) { var e = (y + 5) / 53, r = x * x / 1024 + e * e; if (y > -5 || r > 1) return 0; return x > 14 + e * 6 ? S[1] : x < -15 + e * -8 && x > -22 + e * -10 && y > -44 && y < -10 ? S[4] : 0; });
    box(l, -37, -6, 74, 6, S[3]); box(l, -37, -2, 74, 2, S[1]); box(l, -30, -6, 24, 2, S[5]); box(l, -5, -62, 10, 3, G[3]); ell(l, 0, -65, 5, 5, G[3]); box(l, -3, -68, 3, 3, G[4]); rim(l, N); return done(l);
  }
  function plate(ry) { var l = sheet(-16, -16, 16, 16); ell(l, 0, 0, 15, ry, B[1]); ell(l, 0, -0.6, 15, max(1.2, ry - 0.8), B[4]); if (ry > 4) { ell(l, 0, 0, 10, ry * 0.66, B[2]); ell(l, 0, 0.6, 9, ry * 0.6, B[3]); } return done(l); }
  function apple() { var l = sheet(-7, -8, 7, 7); ell(l, 0, 0.5, 6, 5.6, G[3]); box(l, -4, -3, 3, 3, G[4]); box(l, 2, 2, 3, 2, W[4]); box(l, 0, -7, 2, 3, W[2]); return done(l); }            // golden: red is for the wine
  function half() { var l = sheet(-6, -6, 6, 6); ell(l, 0, 0, 5, 5, G[3]); poly(l, [0, -5, 4, -4, 5, 0, 4, 4, 0, 5], B[4]); box(l, 1, -1, 2, 2, W[2]); return done(l); }
  function cup1() { var l = sheet(-6, -8, 6, 8); poly(l, [-5, -7, 5, -7, 5, -3, 2, 1, 2, 5, -1, 5, -1, 1, -5, -3], S[3]); box(l, -4, 5, 8, 2, S[2]); box(l, -5, -7, 10, 2, S[5]); box(l, 2, -4, 2, 3, S[1]); return done(l); }
  function spoon() { var l = sheet(-37, -7, 37, 7); box(l, -26, -1, 44, 2, S[3]); ell(l, -29, 0, 6, 3, S[3]); ell(l, 26, 0, 10, 5, S[4]); ell(l, 27, 0.6, 7, 3, S[1]); return done(l); }
  function fork() { var l = sheet(-59, -6, 60, 6), i; line(l, -52, 0, 24, 0, 4, 3, S[2]); ell(l, 30, 0, 9, 5, S[2]); for (i = -1; i < 2; i++) box(l, 32, i * 4 - 1, 26, 2, S[3]); box(l, -50, -2, 60, 1, S[3]); return done(l); }
  function knife() { var l = sheet(-60, -5, 58, 6); line(l, 14, 0, 52, 0, 4, 5, S[2]); poly(l, [-58, 0, -40, -4, 13, -4, 13, 4, -46, 4], S[3]); box(l, -44, 3, 57, 1, S[5]); box(l, 12, -4, 3, 8, S[1]); return done(l); }
  function fruit() {                                                     // a dish nobody has touched for years; its foot is at 0, 0
    var l = sheet(-36, -46, 40, 1), i, x, y; poly(l, [-14, 0, -4, -6, -4, -10, -30, -16, -32, -20, 32, -20, 30, -16, 4, -10, 4, -6, 14, 0], S[2]); box(l, -32, -21, 64, 2, S[3]);
    for (i = 0; i < 5; i++) { x = [-20, 20, -8, 9, 0][i]; y = [-27, -27, -29, -28, -38][i]; ell(l, x, y, 8, 7.5, [W[3], W[3], G[3], W[4], W[3]][i]); box(l, x - 4, y - 5, 4, 2, [W[4], W[4], G[4], W[5], W[4]][i]); } rim(l, N); return done(l);
  }
  function card(k) {                                                     // a place card: whose cup this is
    var l = sheet(-9, -13, 9, 1); box(l, -8, -12, 16, 12, B[1]); box(l, -8, -12, 16, 10, B[3]);
    if (k) { poly(l, [-6, -2, -5, -8, -2, -11, 2, -11, 5, -8, 6, -2], C[2]); poly(l, [-2, -10, 2, -10, 3, -7, 1, -3, -1, -3, -3, -7], B[4]); }          // its white face in a red collar
    else { poly(l, [-5, -2, -5, -8, -2, -12, 2, -11, 5, -8, 5, -2], W[3]); ell(l, 0.5, -6, 3, 3.6, N); }
    return done(l);
  }

  // ------------------------------------------------------------------------------------------------ the two cups
  // Where they stand, the height of the rim, of the bowl's floor and of the middle the sprites are drawn round; rows of wine in a notch. Seven notches to the brim.
  var FOOT = -9, RIM = 64, BOWL = 34, MID = 50, UNIT = 4;
  function prof(v) { return v < 2 ? 11 : v < 4 ? 6 : abs(v - 19) < 2.4 ? 3 : v < BOWL ? 1.5 : v < 45 ? 14 * sqrt(1 - (45 - v) * (45 - v) / 140) : 14 - (v - 45) * (v - 45) * 0.0095; }
  function cups(K) {                                                     // back, wine, wine at a toast, front
    var b = sheet(-17, -18, 17, 51), f = sheet(-17, -18, 17, 51), w = sheet(-17, -18, 17, 51), h = sheet(-17, -18, 17, 51), i;
    function inside(x, y, e) { var v = MID - y; return v > BOWL + e && v < RIM && abs(x) < prof(v) - e; }
    fill(b, function (x, y) { return inside(x, y, 0) ? T[0] : 0; }); ell(b, 0, MID - RIM, 10.6, 2.4, S[1]);
    fill(w, function (x, y) { return inside(x, y, 1) ? x < -9 ? C[3] : C[4] : 0; }); fill(h, function (x, y) { return inside(x, y, 1) ? x < -9 ? C[4] : C[5] : 0; });
    fill(f, function (x, y) {
      var v = MID - y, p = prof(max(0, v)); if (v < 0 || v > RIM || abs(x) > p) return 0;
      if (v < BOWL) return v < 2 ? x < 2 ? S[4] : S[3] : v < 4 ? S[2] : x < 0 ? S[5] : S[3];
      return abs(x) > p - 1.2 || v < BOWL + 1.2 ? x < 4 ? S[5] : S[4] : 0;
    });
    fill(f, function (x, y) { y -= MID - RIM; var d = x * x / 112 + y * y / 5.8; return d < 1 && (y > 1 || d > 0.8 && y > 0) ? S[5] : d < 1 && y < -1 ? S[4] : 0; });
    box(f, -10, -6, 2, 9, S[4]); box(f, -8, 5, 2, 3, S[3]); for (i = 1; i < 7; i++) box(f, 9, MID - BOWL - i * UNIT, 3, 1, S[3]);
    K.cupB = done(b); K.cupF = done(f); K.wine = done(w); K.hot = done(h);
  }

  // ------------------------------------------------------------------------------------------------ the cloth, and the plate they stand on
  function dish(x, y) { return sqrt((x - 90) * (x - 90) / (92 * 92) + (y - 0.5) * (y - 0.5) / 72); }
  function* cloth(K) {                                                   // red: what it is when the host has taken an interest
    var r, l;
    for (r = 0; r < 2; r++) {
      l = sheet(-72, -14, 262, 10);
      fill(l, function (x, y) {
        var d = dish(x, y), u = (x - 90) / (1 + y / 36);
        if (y < -13) return r ? C[0] : B[1];
        if (d < 1) return y > 6 || y > 3 && d > 0.93 ? B[4] : B[3];                                              // a plate: one flat shape, its near edge white
        if (dish(x, y - 2) < 1) return r ? C[0] : B[1];
        if (r) return abs(u + 118) < 26 - abs(y) || abs(u - 126) < 30 - abs(y + 2) ? C[1] : C[2];
        return abs(abs(u) - 112) < 1 ? B[1] : B[2];
      });
      l = done(l); l.depth = 36; if (r) K.topRed = l; else K.top = l; yield;
      l = sheet(-84, 0, 262, 48);
      fill(l, function (x, y) {
        var s = ((x % 26) + 26) % 26, e = 9 + (s < 13 ? s : 26 - s) * 0.42, n;
        if (r) { n = [10, 26, 14, 34, 18, 12, 30, 16][(floor((x + 90) / 13) + 8) % 8]; s = ((x + 90) % 13) - 6.5; n -= s * s * 0.3; return y < 2 ? C[3] : y < n ? C[2] : C[1]; }
        return y < 2 ? B[3] : y < e ? B[2] : y < e + 2 ? ST[3] : s < 9 ? ST[3] : B[1];
      });
      l = done(l); l.p = 1.28; if (r) K.hemRed = l; else K.hem = l; yield;
    }
  }
  function hall() {                                                      // a wall, and four pillars that hold up nothing you can see
    var l = sheet(-40, -220, 220, -8), i; box(l, -40, -220, 260, 212, S[0]); for (i = 0; i < 4; i++) { box(l, [-22, 22, 134, 178][i], -220, 24, 212, N); } l = done(l); l.p = 0.12; return l;
  }
  function flames() {                                                    // six pictures in a row, 7 x 11 units each
    var l = sheet(0, 0, 42, 11), i, j, a; for (i = 0; i < 6; i++) { a = [0, 1, 0, -1, 0, 1][i]; for (j = 0; j < 3; j++) poly(l, [i * 7 + 3.5 + a, 1 + j * 3 + (i & 1), i * 7 + 6.6 - j, 7 + j * 0.6, i * 7 + 4.5, 11, i * 7 + 2.5, 11, i * 7 + 0.4 + j, 7 + j * 0.6], [G[3], G[4], B[4]][j]); } return done(l);
  }
  function near() { var l = sheet(-34, 0, 34, 52); poly(l, [-14, 22, -11, 6, 0, 0, 11, 6, 14, 22, 32, 36, 34, 52, -34, 52, -32, 36], N); poly(l, [-11, 7, 0, 1, 11, 7, 9, 8, 0, 3, -9, 8], W[1]); return done(l); }

  function* build(K) {
    var i;
    K.WICK = WICK; K.FOOT = FOOT; K.RIM = RIM; K.BOWL = BOWL; K.UNIT = UNIT; K.MID = MID; K.prof = prof;
    cups(K); yield; K.flame = flames(); yield; yield* cloth(K); K.hall = hall(); yield; K.chair = chair(); yield;
    K.host = host(1); yield; K.hostBig = host(1.2); yield; K.head = head(1); yield; K.headBig = head(1.3); yield;
    K.glass = [glass(1, 0), glass(1, 1)]; K.glassBig = [glass(1.3, 0), glass(1.3, 1)]; yield;
    K.fold = []; for (i = 0; i < 4; i++) { K.fold.push(fold(i)); yield; }
    K.cand = candelabra(); yield; K.card = [card(0), card(1)]; yield;
    K.gBody = gBody(1); yield; K.gHood = gHood(1); yield; K.seat = seat(); yield; K.gArm = [null]; for (i = 1; i < 4; i++) { K.gArm.push(gArm(i)); yield; }
    K.fruit = fruit(); yield; K.fork = fork(); yield; K.knife = knife(); yield; K.apple = apple(); K.half = half(); K.cup1 = cup1(); K.spoon = spoon(); yield;
    K.plate = [plate(2.4), plate(6), plate(11), plate(14.6)]; yield; K.chand = chandelier(); yield; K.dome = dome(); yield; K.pour = pour(); yield; K.pinch = pinch(); yield; K.near = near();
    return K;
  }
  R.Art.FEAST6 = { build: build };
})(globalThis.RIVAL = globalThis.RIVAL || {});
