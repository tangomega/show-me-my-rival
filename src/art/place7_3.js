// SHOW ME MY RIVAL - the seventh fight, place 3: THE THIEF (ART7.md). There is a place cut out for you.
//
// One house at night, open at the top like a doll's: a wall with a window, a door and a flight of stairs, a table, a chair. All of
// it is paper to somebody. Things have been cut out, and there is a plain white behind the holes; their light lies on the floor in
// exactly their shape. In the door somebody has cut out the player: hood, sword, and only the dark inside the hood was left. It is
// never seen to move; after each jump of k (six of them) it is nearer, in the stance the player took last, and more is gone.
// Above the house (a tall picture) are the scissors. They have come down through the sky; one blade is already in the room.
//
// Everything is painted at one pixel to a unit, by hand: lists of corners, whole numbers. The eye stands 50 units above the floor: a
// thing whose foot is on row y has the parallax 1 + y / 50, and a point of the floor at that row the same. So one canvas and one
// sheared drawImage put a light exactly where it lies, for every camera. The far wall stands at 0.5, on row -25, and ends on row TOP.
//   THING  { p parallax, x its foot in the picture at camera 0, w, h, dy its foot above the lower edge, at / to: the steps it is there,
//            d(l) draws it, 0 0 = the foot in the middle, up is minus, real(l): what was left of it, reach: how far its light goes }
// Once, at the third jump, something goes by behind the world, very slowly. It is seen only where there is a hole.
// o.whole: nothing is cut out of it for now (scene7_shape.js cuts its own); 2: and the scissors are in its hands.
// o.k 0..1.  o.last 'S' 'G' 'F' or nothing: his stance.  o.held: the moon is gone, and that move was cut out in its place.
(function (R) {
  'use strict';
  var M = Math, min = M.min, max = M.max, floor = M.floor, abs = M.abs;
  var Z = R.Art.paint7, Q = R.Pal.R7, EYE = 50, A = null, hex = R.Pal.hex, rgb = R.Pal.rgb, W = Q.wood, N = Q.night, S = Q.steel, PAPER = Q.bone[5], EDGE = W[4];
  var FAR = 0.5, TOP = -138, DOOR = 91, XL = -58, XR = 238;
  function foot(p) { return M.round(-EYE * (1 - p)); }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = M.ceil(w); c.height = M.ceil(h); return c; }
  function pic(x0, y0, w, h) { return { ox: x0, oy: y0, w: w, h: h, img: R.Pix.make(w, h) }; }
  function bake(l) { return { cv: R.Pix.toCanvas(l.img), x: l.ox, y: l.oy }; }
  function box(l, x, y, w, h, c) { Z.box(l, x, y, w, h, c === undefined ? 1 : c); }
  function form(l, q, c) { Z.poly(l, q, c || 1); }
  function crack(l, q, c) { for (var i = 0; i < q.length - 2; i += 2) Z.line(l, q[i], q[i + 1], q[i + 2], q[i + 3], 1, 1, c); }

  // ---------------------------------------------------------------------------------------------- the shapes of things
  function chair(l, c) {                                              // turned a little to the right
    box(l, -13, -48, 3, 50, c); box(l, 2, -48, 3, 48, c); box(l, -13, -48, 18, 5, c); box(l, -10, -37, 12, 3, c); form(l, [-13, -24, 5, -24, 11, -18, 11, -16, -6, -16, -13, -21], c); box(l, -6, -16, 3, 21, c); box(l, 9, -16, 3, 21, c);
  }
  function half(a) { return function (l) { chair(l); var x, y, d = l.img.d; for (y = 0; y < l.h; y++) for (x = 0; x < l.w; x++) if ((x + l.ox > -1 - ((y + l.oy) >> 3)-4) !== a) d[y * l.w + x] = 0; }; }
  function table(l) { form(l, [-24, -36, 18, -36, 26, -29, -16, -29]); box(l, -16, -29, 43, 3); box(l, -15, -26, 3, 31); box(l, 23, -26, 3, 31); box(l, -23, -30, 3, 30); }
  var SA = 11, SB = 11, SN = 10, SX = -55;                            // the stairs
  function steps(a, b) { return function (l) { for (var i = a; i < b; i++) form(l, [SX + i * SA, -(i + 1) * SB, SX + i * SA + SA - 1, -(i + 1) * SB, SX + i * SA + SA - 1, -i * SB + 2 - SB + 11, SX + i * SA, -i * SB + 11]); }; }
  function rail(l) { var i, x; for (i = 0; i < SN; i += 2) { x = SX + i * SA + 5; box(l, x, -(i + 1) * SB - 26, 2, 26); } form(l, [SX + 4, -SB - 26, SX + 104, -SB - 126, SX + 104, -SB - 123, SX + 4, -SB - 23]); box(l, SX + 3, -SB - 31, 5, 31); }
  function door(l) { box(l, -15, -66, 31, 66); }
  function pane(l) { box(l, -20, -46, 41, 46); }
  function moon(l) { Z.disc(l, 3, -27, 14, 1); box(l, -1, -46, 3, 46, 0); box(l, -20, -25, 41, 3, 0); }
  // The player, cut out. 64 high, looking to the right; z is his size, s his stance
  var SWORD = { '': [12, -27, 40, 1], S: [9, -46, 37, -74], G: [17, -26, 20, -72], F: [-12, -25, -43, -7] };
  function you(s, z) {
    return function (l) {
      function f(q, c) { form(l, q.map(function (v) { return M.round(v * z); }), c); }
      var w = SWORD[s], x = w[0], y = w[1], a = w[2] - x, b = w[3] - y, n = M.hypot(a, b); a /= n; b /= n;
      f([-9, -40, -15, -28, -19, -14, -22, -5, -15, -7, -10, -10, -4, -24]); f([-9, -42, 7, -42, 11, -37, 8, -28, 10, -18, -9, -18, -10, -30]);                              // cloak, body
      f([1, -19, 9, -19, 11, -10, 12, -3, 17, -2, 17, 0, 7, 0, 5, -8]); f([-9, -19, 1, -19, -2, -9, -3, 0, -11, 0, -11, -2, -8, -4, -9, -10]);                              // two legs, two boots
      f([-2, -65, 3, -64, 7, -60, 9, -55, 10, -50, 8, -45, 6, -41, -8, -41, -10, -45, -12, -51, -13, -58, -7, -63]);
      if (s === 'S') f([4, -38, 6, -48, 12, -48, 13, -34]); else if (s === 'F') f([-6, -36, -15, -27, -11, -22, -2, -28]); else f([6, -36, 17, -29, 15, -23, 5, -26]);      // the arm
      f([x - b * 2.4, y + a * 2.4, w[2] - b, w[3] + a, w[2] + a * 3, w[3] + b * 3, w[2] + b, w[3] - a, x + b * 2.4, y - a * 2.4, x + b * 2.4 - a * 7, y - a * 2.4 - b * 7, x - b * 2.4 - a * 7, y + a * 2.4 - b * 7]);      // his sword, and its guard
      f([x - b * 8, y + a * 8, x - b * 8 + a * 3, y + a * 8 + b * 3, x + b * 8 + a * 3, y - a * 8 + b * 3, x + b * 8, y - a * 8]);
f([4, -59, 7, -58, 9, -54, 8, -47, 5, -46, 2, -50, 2, -55], 2); f([-9, -41, -1, -41, -1, -40, -9, -40], 2);
    };
  }
  // the same place in the window, for a move he holds
  var SIGN = {
    S: function (l) { form(l, [-9, -13, -6, -13, 14, -33, 15, -38, 10, -37, -10, -16]); form(l, [-14, -20, -11, -21, -1, -11, -3, -9]); form(l, [-12, -14, -8, -10, -14, -5, -17, -8]); },
    G: function (l) { form(l, [-13, -39, 13, -39, 13, -24, 8, -14, 0, -7, -8, -14, -13, -24]); box(l, 0, -39, 1, 33, 0); },
    F: function (l) { Z.disc(l, 0, -23, 15, 1); Z.disc(l, 7, -25, 12, 2); }
  };
  var THING = [
    { id: 'moon', p: FAR, x: 39, up: 42, w: 48, h: 54, dy: 2, to: 3, d: moon },
    { id: 'pane', p: FAR, x: 39, up: 42, w: 48, h: 54, dy: 2, at: 4, d: pane },                       // somebody went on cutting
    { id: 'door', p: FAR, x: DOOR, w: 34, h: 68, at: 3, d: door, reach: 13, lit: 0 },
    { id: 'some', p: FAR, x: 173, w: 114, h: 114, dy: 2, to: 1, d: steps(5, SN), reach: 22, lit: 0 },
    { id: 'all', p: FAR, x: 173, w: 114, h: 114, dy: 2, at: 2, d: steps(0, SN), reach: 22, lit: 0 },
    { id: 'wood', p: 0.66, x: -34, w: 56, h: 44, dy: 6, to: 3, real: table },
    { id: 'table', p: 0.66, x: -34, w: 56, h: 44, dy: 6, at: 4, d: table, reach: 20, lit: 0 },
    { id: 'half', p: 0.7, x: 14, w: 30, h: 56, dy: 6, to: 2, d: half(true), reach: 24, lit: 0, real: half(false) },
    { id: 'chair', p: 0.7, x: 14, w: 30, h: 56, dy: 6, at: 3, d: chair, reach: 24, lit: 0 }
  ], MOON = THING[0];

  // ---------------------------------------------------------------------------------------------- cutting
  function mask(w, h, dy, d) { var l = pic(-(w >> 1), dy - h, w, h); d(l); return { v: l.img.d, d: l.img.d.map(function (v) { return v === 1 ? 1 : 0; }), w: w, h: h, ox: l.ox, oy: l.oy }; }
  function flat(m, f) {                                               // a mask -> a canvas; f(x, y, i) = the colour
    var o = R.Pix.make(m.w, m.h), x, y, i = 0; for (y = 0; y < m.h; y++) for (x = 0; x < m.w; x++, i++) if (m.d[i]) o.d[i] = typeof f === 'function' ? f(x, y, i) : f; return R.Pix.toCanvas(o);
  }
  // the hole: white, and one pixel of the thickness of the world, on the side that the eye can see (sd -1 left, 1 right)
  function hole(m, sd) { var D = m.v, w = m.w; return flat({ w: w, h: m.h, d: D }, function (x, y, i) { return D[i] > 1 ? W[0] : x + sd < 0 || x + sd >= w || !D[i + sd] || !y || !D[i - w] ? EDGE : PAPER; }); }
  // two pixels of dark all round, so that a hole in front of a hole is still a hole
  function ring(m) {
    var w = m.w + 4, h = m.h + 4, o = new Uint8Array(w * h), x, y, a, b; for (y = 0; y < m.h; y++) for (x = 0; x < m.w; x++) if (m.d[y * m.w + x]) for (b = 0; b < 5; b++) for (a = 0; a < 5; a++) if ((a & 3 || b & 3) && y + b < h - 4) o[(y + b) * w + x + a] = 1;
    return flat({ d: o, w: w, h: h }, W[0]);
  }
  // its light on the floor. p: parallax of the hole, lift: how far its foot hangs over the floor, y1: the row where the top of it falls
  function* shed(m, p, lift, y1, col, out) {
    var y0 = foot(p), z0 = 1 / p, z1 = 1 / (1 + y1 / EYE), H = m.h + lift, wide = m.w / 2 + 3, y, x, z, t, pr, w = 0, k, v, l, id, d, g, sx, sy, n = rgb[col], i;
    for (y = y0; y <= y1; y++) w = max(w, wide / p * (1 + y / EYE)); w = M.ceil(w); l = canvas(w * 2, (y1 - y0) * 2); g = l.getContext('2d'); id = g.createImageData(l.width, l.height); d = id.data;
    for (k = 0; k < l.height; k++) {
      y = y0 + (k + 0.5) / 2; pr = 1 + y / EYE; z = 1 / pr; t = (z0 - z) / (z0 - z1); v = p / pr; if (k % 16 === 15) yield; sy = floor(-t * H + lift - m.oy); if (sy < 0 || sy >= m.h) continue;
      for (x = 0; x < l.width; x++) { sx = floor((x - w + 0.5) * v - m.ox); if (sx < 0 || sx >= m.w || !m.d[sy * m.w + sx]) continue; i = (k * l.width + x) * 4; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255; }
    }
    g.putImageData(id, 0, 0); out.s = { cv: l, x: -w, y: y0, w: w * 2, h: y1 - y0 };
  }


  // ---------------------------------------------------------------------------------------------- the house
  function* wall() {
    var l = pic(-76, TOP, 334, 114), x, i, q; yield;
    box(l, -76, TOP, 334, 114, W[2]); box(l, -76, TOP, 334, 1, W[5]); box(l, -76, TOP + 1, 334, 2, W[3]);                         // its upper edge, where the roof was cut off
    box(l, -76, -55, 334, 30, W[1]); box(l, -76, -57, 334, 2, W[3]); box(l, -76, -55, 334, 1, W[0]); for (x = -68; x < 258; x += 22) box(l, x, -54, 1, 27, W[0]); box(l, -76, -27, 334, 2, W[0]);
    box(l, -23, -54, 21, 27, W[0]); form(l, [-19, -52, 0, -56, 5, -29, -14, -26], W[2]); box(l, -15, -48, 2, 2, W[0]); yield;                     // one loose board
    for (q = [[126, -137, 122, -126, 127, -118, 123, -109, 129, -101], [123, -109, 116, -104], [-30, -137, -26, -124, -34, -112, -30, -100], [-34, -112, -42, -106], [66, -58, 69, -68, 65, -75]], i = 0; i < q.length; i++) crack(l, q[i], W[1]);
    // window
    box(l, 14, -117, 51, 52, W[1]); box(l, 15, -116, 49, 50, W[4]); box(l, 19, -112, 41, 45, N[3]); box(l, 12, -67, 55, 3, W[4]); box(l, 12, -64, 55, 1, W[1]); box(l, 38, -112, 3, 45, W[4]); box(l, 19, -92, 41, 3, W[4]); form(l, [19, -78, 26, -82, 33, -79, 37, -81, 37, -68, 19, -68], N[2]); form(l, [41, -80, 50, -76, 59, -79, 59, -68, 41, -68], N[2]); yield;
    // door
    box(l, 72, -95, 39, 70, W[1]); box(l, 73, -94, 37, 69, W[4]); box(l, 75, -92, 33, 67, W[0]); box(l, 76, -91, 31, 66, W[3]); [[80, -86, 10, 22], [93, -86, 10, 22], [80, -58, 10, 28], [93, -58, 10, 28]].forEach(function (q) { box(l, q[0], q[1], q[2], q[3], W[2]); }); box(l, 102, -60, 3, 3, Q.gold[3]); yield;
    // under the stairs, and the stairs
    form(l, [128, -26, 257, -26, 257, -137, 238, -137], W[1]); for (i = 0; i < SN; i++) { x = 118 + i * SA; q = -25 - (i + 1) * SB; form(l, [x, q, x + SA - 1, q, x + SA - 1, q + 13, x, q + 23], W[3]); box(l, x, q, SA, 2, W[4]); box(l, x, q, 1, SB, W[4]); } box(l, -76, -25, 334, 1, W[0]);
    // what is cut next
    for (i = TOP + 5; i < -98; i += 7) box(l, DOOR, i, 1, 4, W[5]);
    A.wall = bake(l);
  }
  // The scissors, about their bolt, in three openings. half 0: the blade behind the paper, 1: the one before it
  function* scissors() {
    var i, h, l, c, s, f; function q(p, k) { var o = [], j, x; for (j = 0; j < p.length; j += 2) { x = p[j] * f; o.push(M.round(x * c - p[j + 1] * s * f), M.round(x * s * f + p[j + 1] * c)); } form(l, o, k); }
    for (i = 0; i < 3; i++) for (h = 0; h < 2; h++) {
      f = h ? 1 : -1; c = [0.31, 0.2, 0.09][i]; s = M.sin(c); c = M.cos(c); l = pic(-62, -100, 124, 186); yield;
      q([1, -6, 8, -10, 12, 4, 9, 36, 2, 80, 0, 80], h ? S[3] : S[2]); q([12, 4, 9, 36, 2, 80, 4, 40, 6, 0], h ? S[2] : S[1]); q([-1, 0, 2, 0, 2, 81, 0, 81], PAPER);      // blade, its hollow, its edge
      q([-1, 4, 11, 4, 7, -16, 11, -40, 3, -40, 0, -18], S[2]); q([-1, 4, 2, 4, 3, -18, 5, -40, 3, -40, 0, -18], S[3]);
      ring2(l, q); yield; A.cut.push(bake(l));
    }
    function ring2(l, q) { var a, o = [], n = [], u = []; for (a = 0; a < 24; a++) { o.push(12 + M.cos((a + 0.5) * M.PI / 12) * 19, -64 + M.sin((a + 0.5) * M.PI / 12) * 28); n.push(12 + M.cos((a + 0.5) * M.PI / 12) * 19, -64 + M.sin((a + 0.5) * M.PI / 12) * 28); u.push(12.5 + M.cos((a + 0.5) * M.PI / 12) * 11, -64 + M.sin((a + 0.5) * M.PI / 12) * 19); } q(o, S[3]); q(n.map(function (v) { return v + 2; }), S[2]); hollow(l, q, u); }
    function hollow(l, q, u) { var k, d = l.img.d; q(u, 255); for (k = 0; k < d.length; k++) if (d[k] === 255) d[k] = 0; }
  }
  // what lies on the floor is one canvas, straight from above the vanishing point, and sheared to the camera. It repeats every 56 units (two boards)
  function laid() {
    var c = canvas(360, 252), g = c.getContext('2d'), y, k, p, x; g.fillStyle = hex[W[1]]; g.fillRect(0, 0, 360, 252);
    for (y = 0; y < 252; y++) { p = 0.5 + (y + 0.5) / 100; g.fillStyle = hex[W[0]]; for (k = -14; k < 15; k++) { x = M.round(180 + (k + 0.5) * 28 * p); if (y > 10 || k & 1) g.fillRect(x, y, max(1, M.round(p * 0.9)), 1); } }
    for (k = -14; k < 14; k++) for (p = k & 1 ? 0.62 : 0.8; p < 3; p *= k & 1 ? 1.9 : 1.62) g.fillRect(M.round(180 + (k + 0.5) * 28 * p), M.round((p - 0.5) * 50) * 2, M.round(28 * p), p > 1.4 ? 4 : 2);
    return c;
  }
  // The cut goes on through the floor, towards you: white, and the thickness of the boards. It begins on row y0
  function gap(y0) {
    var c = canvas(60, 104 - y0), g = c.getContext('2d'), y, w, a; for (y = y0; y < 104; y++) { w = 2 + ((y - y0) >> 3) * 2; a = 30 + M.round(2 * (1 + (y + 0.5) / EYE)) - (w >> 1); g.fillStyle = hex[PAPER]; g.fillRect(a, y - y0, w, 1); g.fillStyle = hex[W[3]]; g.fillRect(a - 1 - (w >> 3), y - y0, 1 + (w >> 3), 1); }
    return { cv: c, y: y0 };
  }

  // ---------------------------------------------------------------------------------------------- build
  var NEAR = [FAR, 0.58, 0.66, 0.76, 0.88, 1], SIZE = [0.7, 0.72, 0.75, 0.78, 0.82, 0.88], POSE = { '': 0, S: 1, G: 1, F: 1 };
  function setup() { A = { fr: 0, seen: 0, step: -1, last: '', X: 90, dir: 1, h: {}, me: {}, cut: [], st: null, wall: null, floor: null, gap: null, by: -1, t: 0 }; }
  // Every step is one small piece of work: see warm() in paint7.js
  function* paint() {
    var i, q, m, s, z; setup(); A.floor = laid(); yield; A.gap = [52, 46, 40, 34, 28, 22].map(gap); yield* wall(); yield; yield* scissors(); yield;
    for (i = 0; i < THING.length; i++) {
      q = THING[i]; q.y = foot(q.p) - (q.up || 0);
      if (q.real) { m = mask(q.w, q.h, q.dy || 0, q.real); q.rs = flat(m, (function (m) { return function (x, y, i) { return !y || !m.d[i - m.w] ? W[4] : W[3]; }; })(m)); yield; }
      if (!q.d) continue; m = mask(q.w, q.h, q.dy || 0, q.d); q.cv = [hole(m, -1), hole(m, 1)]; yield; if (q.p > FAR) q.ring = ring(m);
      q.tmp = canvas(m.w, m.h); q.tg = q.tmp.getContext('2d'); yield; if (q.reach) yield* shed(m, q.p, 0, q.reach, W[2], q); yield;
    }
    m = mask(120, 142, 2, rail); A.rail = flat(m, W[4]); yield;
    for (s in SIGN) { m = mask(48, 54, 2, SIGN[s]); A.h[s] = flat(m, { S: Q.cloth[4], G: S[3], F: Q.violet[4] }[s]); } yield;
    for (s in POSE) for (A.me[s] = [], i = 0; i < 6; i++) { z = SIZE[i]; m = mask(M.ceil(94 * z), M.ceil(82 * z), 3, you(s, z)); yield; q = A.me[s][i] = { m: m, cv: [hole(m, -1), hole(m, 1)], ring: ring(m) }; yield; yield* shed(m, NEAR[i], 0, [14, 20, 25, 30, 34, 38][i], W[3], q); yield; }
  }

  // ---------------------------------------------------------------------------------------------- draw
  function light(g, s, X, p, cx, fy, dir) {                           // one light, sheared to where the eye is
    var w = (X - 90) / p - cx; g.save(); g.transform(dir || 1, 0, w / EYE, 1, 90 + w, fy); g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.restore();
  }
  function put(g, cv, x, y) { g.drawImage(cv, Z.half(x), Z.half(y), cv.width, cv.height); }
  function there(q, n) { return !(A.whole && q.d) && !(A.gone && (q.id === 'some' || q.id === 'all')) && n >= (q.at || 0) && n <= (q.to === undefined ? 9 : q.to); }
  // where it stands now: first in the door, then between the two, then at his back. Only ever called when it may change
  function stand(n, cx, l) {
    var s = A.st, px = s ? s.p.x - cx : 40, rx = s ? s.r.x - cx : 130, d = rx < px ? -1 : 1, x = n < 3 ? M.round((px + rx) / 2 + (px + d * 30 - (px + rx) / 2) * (n - 1)) : px - d * [0, 0, 0, 22, 23, 24][n]; A.step = n; A.last = l;
    A.dir = n ? d : 1; A.X = n ? x + cx * NEAR[n] : DOOR;
  }
  // Something goes by, behind the world. How large it is one learns from how long it takes: a shoulder, a hood, and long after it a straight line
  function passing(q, m, x, y) {
    var g = q.tg, s = 10 - (A.t - A.by) * 5; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-atop';
    g.setTransform(1, 0, 0, 1, -M.round(x), -M.round(y)); g.translate(M.round(200 + s), 0); g.fillStyle = hex[Q.wood[4]]; form(g, [0, 140, 6, 92, 22, 70, 44, 58, 52, 34, 66, 14, 84, 4, 100, 8, 112, 26, 114, 46, 128, 62, 160, 78, 176, 140]); form(g, [186, 150, 262, -30, 266, -30, 190, 150]); return q.tmp;
  }
  function me(g, n, l, cx, fy) { if (A.whole) return; var q = A.me[l][n], x = A.X - cx * NEAR[n]; g.save(); g.translate(Z.half(x), fy + foot(NEAR[n])); g.scale(A.dir, 1); if (n) g.drawImage(q.ring, q.m.ox - 2, q.m.oy - 2); g.drawImage(q.cv[x * A.dir < 90 * A.dir ? 0 : 1], q.m.ox, q.m.oy); g.restore(); }
  function thing(g, q, n, cx, fy, held) {
    var x = q.x - cx * q.p - (q.w >> 1), y = fy + q.y + (q.dy || 0) - q.h, c; if (!there(q, n) || x + q.w < 0 || x > 180) return;
    if (q === MOON && held) return; if (q.cv) { c = q.cv[x + q.w / 2 > 90 ? 1 : 0]; if (A.by >= 0) c = passing(q, c, x, y); if (q.ring) put(g, q.ring, x - 2, y - 2); put(g, c, x, y); } if (q.rs) put(g, q.rs, x, y);
  }
  // the two side walls, seen only from the ends of the room: a column at a time, from the corner
  function flank(g, x, d, fy) {
    var i, p, y; for (i = 0; x + d * i > -1 && x + d * i < 181 && i < 60; i++) { p = 1 + i / 148; y = -EYE + M.round(EYE * FAR * p); g.fillStyle = hex[W[1]]; box2(g, x + d * i, fy - EYE + M.round((TOP + EYE) * p), fy + y); g.fillStyle = hex[W[3]]; g.fillRect(x + d * i, fy - EYE + M.round((TOP + EYE) * p), 1, 2); g.fillRect(x + d * i, fy - EYE - M.round(7 * p), 1, 2); }
  }
  function box2(g, x, y0, y1) { g.fillRect(x, y0, 1, y1 - y0); }
  function back(g, t, cx, fy, o) {
    var n = min(5, floor(Z.cl(o.k || 0) * 6 + 0.001)), l = o.last in POSE ? o.last : '', i, x, y, w, held = A.h[o.held];
    if (n < A.step || t < A.t) A.by = -1; if (n > 1 && A.by === -1) A.by = -2 - t; if (A.by < -1 && t > 6 - A.by - 2) A.by = t; if (A.by >= 0 && t - A.by > 100) A.by = -1e9; A.t = t;
    if (n !== A.step || l !== A.last) stand(n, cx, l); x = A.X - cx * NEAR[n]; if (n && (x < -30 || x > 210) || A.fr - A.seen > 1) stand(n, cx, l); A.seen = A.fr;      // out of the picture, or behind the drawing of a blow: nobody saw it go
    g.imageSmoothingEnabled = false; g.fillStyle = hex[N[1]]; g.fillRect(0, 0, 180, fy);
    x = M.round(DOOR - cx * FAR); y = fy - 192 + n * 9;                   // the bolt of the scissors, and the way they have come
    g.fillStyle = hex[PAPER]; for (i = y, w = 2; i > 0; i -= 14, w += 2) g.fillRect(x - (w >> 1), i - 14, w, 14);
    i = A.cut[(n >> 1) * 2]; if (A.whole !== 2) put(g, i.cv, x + i.x, y + i.y); put(g, A.wall.cv, A.wall.x - cx * FAR, fy + TOP);
    A.whole = A.st && A.st.opts && A.st.opts.whole || 0; A.gone = !!(A.st && A.st.opts && A.st.opts.nostair); if (A.gone) for (i = 0; i < 4; i++) { w = i ? 44 : 31; g.drawImage(A.wall.cv, i ? 0 : 13, 0, w, 114, M.round((i ? 100 + i * 44 : 113) - cx * FAR), fy + TOP, w, 114); }      // plain wall, where the stairs were
    for (i = 0; i < 5; i++) thing(g, THING[i], n, cx, fy, held); if (held) put(g, held, 39 - cx * FAR - 24, fy - 67 + 2 - 54);
    if (!A.gone) put(g, A.rail, 173 - cx * FAR - 60, fy - 25 + 2 - 142);
    i = A.cut[(n >> 1) * 2 + 1]; if (A.whole !== 2) { put(g, i.cv, x + i.x, y + i.y); g.fillStyle = hex[Q.gold[3]]; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = hex[Q.gold[1]]; g.fillRect(x - 2, y, 5, 1); }
    x = M.round(XL - cx * FAR); if (x > 0) flank(g, x, -1, fy); x = M.round(XR - cx * FAR); if (x < 180) flank(g, x, 1, fy);
    x = ((cx + 28) % 56 + 56) % 56 - 28; g.save(); g.transform(1, 0, -x / EYE, 1, -x, fy); g.drawImage(A.floor, -90, -25, 360, 126); g.restore();
    x = cx; g.save(); g.transform(1, 0, -x / EYE, 1, -x, fy); g.drawImage(A.gap[n].cv, 60, A.gap[n].y); g.restore();
    for (i = 0; i < THING.length; i++) { w = THING[i]; if (w.s && there(w, n)) light(g, w.s, w.x, w.p, cx, fy, 1); }
    if (!A.whole) light(g, A.me[l][n].s, A.X, NEAR[n], cx, fy, A.dir);
    for (i = 5, w = !n; i < THING.length; i++) { if (!w && THING[i].p > NEAR[n]) { me(g, n, l, cx, fy); w = true; } thing(g, THING[i], n, cx, fy); if (!n && i === 5) me(g, n, l, cx, fy); }
    if (!w) me(g, n, l, cx, fy);
  }
  R.Art.PLACE7[3] = { pals: [PAL], build: paint, back: back };

  // ---------------------------------------------------------------------------------------------- light
  // No lamps: here light is only what comes through a hole, and that is painted. The place at rest is dimmed a quarter, so it is lit a quarter over.
  var PAL = [].concat(
    W, Q.bone[1], Q.bone[2], Q.bone[3], Q.bone[5], N[0], N[1], N[2], N[3], S[1], S[2], S[3],
    Q.cloth[1], Q.cloth[2], Q.cloth[3], Q.cloth[4], Q.cloth[5], Q.gold[1], Q.gold[2], Q.gold[3], Q.gold[4], Q.violet[2], Q.violet[4]);
  R.Art.LOOK7[3] = function (q, t, cx, fy, o, st) {
    var f = o.flash || 0; if (A && st) { A.st = st; A.fr++; }
    q.pal = PAL; q.amb = [1.28 + f * 0.2, 1.26 + f * 0.2, 1.22 + f * 0.2]; q.body = [1.02, 0.98, 0.94]; q.sky = [0.7, 0.62, 0.5];
    q.con = 1;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
