// SHOW ME MY RIVAL 2.0 - R.Brutal: a face and the ground. The one beating without a flight, a planet or a trick: somebody is held down by the head, and it does not stop.
// Near, heavy, on the spot. What makes it hard to watch is the count, the sound (h_face, h_peel, h_ring in hunt_sound.js) and the waiting, not wounds: a mask that breaks, blood on stone, nothing torn.
//   beating 6 of the Hunt    R.Beat7.more[6]: fifty blows, he does it to you; with swap you do it to him (R.HuntShow.beat(sc, 6, { swap }))
//   R.Brutal.run(st, o)      function*: only the pictures, on any stage (rooms print them in their own inks).
//        o: { n: how many blows, by: 'r' he holds you | 'p' you hold him, slow: true the cruel way: half as many, further apart, and he has to look at you between them, end: false: the last blow leaves no crater }
//   R.Brutal.deed(S, d, tapped)   function*: what stands before the room's own scene of your deed, by what you have done to him so far tonight
//   R.Brutal.past()          { break, letup, betray }: your deeds of tonight before this one (night_main.js)
//   R.Brutal.blows(d)        { n, slow }: how it will be
// Pictures: near (the head, the hand, the stone), wide (both of them, small, and the road breaking), under (seen from inside the stone), face (the one who does it, and his face does not change), held (the pause: he lifts it to look)
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, hex = R.Pal.hex, INK = Q.night[0], G1 = Q.steel[0], G2 = Q.stone[4], G3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var HOOD = [Q.night[0], Q.night[0], Q.wood[3], Q.wood[3], Q.wood[4], Q.wood[5], Q.bone[4]], BLACK = [Q.night[0], Q.night[0], Q.steel[0], Q.steel[1], Q.stone[4], Q.bone[3], Q.bone[5]], CLOTH = [Q.night[0], Q.cloth[0], Q.cloth[1], Q.cloth[2], Q.cloth[3], Q.cloth[4], Q.cloth[5]];
  var B = R.Brutal = {};
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mix(a, b, u) { return a + (b - a) * u; }
  function noise(i) { var x = M.sin(i * 127.1 + 11.7) * 43758.5453; return x - M.floor(x); }
  function out(u) { return 1 - (1 - u) * (1 - u) * (1 - u); }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }

  // two bodies for the far picture: he kneels on a back and his arm goes up and down; the other lies on the belly, held by the head
  var G = R.Rig7;
  if (G && G.POSE) {
    G.clip('br_beat', [100, 60], { quiet: true, fast: 0.02 });
    G.POSE.rival.br_beat = [{ h: [-6, 9], n: [-1, 21], b: 1.2, f: [2, 0], g: [-13, 0], a: [9, 13], s: 0, l: 0, o: [-3, 15], of: 1, r: -14 }, { h: [-5, 8], n: [4.4, 16], b: -2, f: [2, 0], g: [-13, 0], a: [12.4, 3.4], s: 0, l: 0, o: [-1, 8], of: 1, r: -26 }];
    G.POSE.player.br_beat = [{ h: [-4, 6.4], n: [0, 14.6], b: 1, f: [2, 0], g: [-10, 0], a: [8, 9], s: 0, l: 0, in: 2, o: [-3, 10], of: 1, r: -10 }, { h: [-3, 5.6], n: [3.4, 11], b: -1.6, f: [2, 0], g: [-10, 0], a: [9.6, 2.6], s: 0, l: 0, in: 2, o: [0, 6], of: 1, r: -26 }];
    G.clip('br_under', [100, 60], { quiet: true, fast: 0.02 });
    G.POSE.rival.br_under = [{ h: [-8, 2.6], n: [5, 7.6], b: 2.4, f: [-20, 0], g: [-22, 1], a: [10, 1], s: 0, l: 0, o: [2, 0], of: 1, oe: 1, r: 26 }, { h: [-8, 2.6], n: [6, 2.6], b: 0.4, f: [-20, 0], g: [-22, 1], a: [12, 1], s: 0, l: 0, o: [2, 0], of: 1, oe: 1, r: -74 }];
    G.POSE.player.br_under = [{ h: [-6, 2.2], n: [4, 6.4], b: 2, f: [-15, 0], g: [-17, 1], a: [8, 1], s: 0, l: 0, in: 2, o: [2, 0], of: 1, oe: 1, r: 26 }, { h: [-6, 2.2], n: [5, 2.2], b: 0.4, f: [-15, 0], g: [-17, 1], a: [9, 1], s: 0, l: 0, in: 2, o: [2, 0], of: 1, oe: 1, r: -74 }];
  }

  // ---------------------------------------------------------------- painted pieces: made once each, in three layings
  function turned(q, a, x, y) { var c = M.cos(a), s = M.sin(a), r = [], i; for (i = 0; i < q.length; i += 2) r.push(x + q[i] * c - q[i + 1] * s, y + q[i] * s + q[i + 1] * c); return r; }
  // The head from the side, its face towards the ground and its crown to the left. a: how far it is pulled back (0..1), kind: 'p' your hood, 'r' his mask, br: 0..3 how broken
  var AN = 7, W = 128;
  function head(kind, a, br, v) {
    a = M.round(clamp(a, 0, 1) * AN); br = kind === 'r' ? br : 0;
    return R.Soot.keep('br' + kind + a + ',' + br + ',' + v, function () {
      var p = R.Soot.plate(W, W), c = W / 2, t = a / AN * 1.02, i, s; function P(q, k) { p.poly(turned(q, t, c, c), k); } function L(x0, y0, x1, y1, k, w, w1) { var q = turned([x0, y0, x1, y1], t, c, c); p.line(q[0], q[1], q[2], q[3], k, w, w1); }
      if (kind === 'p') {      // brown cloth, worn, with the dark where a face should be
        P([-36, 4, -33, -14, -22, -28, -4, -35, 18, -33, 38, -24, 58, -14, 60, 14, 34, 16, 20, 25, -8, 26, -30, 18], 0); P([-33, 3, -30, -13, -20, -25, -3, -32, 17, -30, 36, -21, 56, -11, 57, 10, 32, 12, 18, 20, -8, 21, -28, 14], 3);
        P([-30, -13, -20, -25, -3, -32, 17, -30, 30, -24, 8, -22, -14, -14, -28, 2], 5); P([-20, -2, 8, -4, 34, 2, 40, 12, 18, 20], 2); P([-34, -4, -27, -2, -16, 3, 4, 6, 17, 9, 16, 20, -8, 23, -30, 18], 0); L(-33, -7, -16, 1, 6, 2.6, 2); L(-16, 1, 18, 7, 5, 2.4, 1.6);
        for (i = 0; i < 6; i++) L(-22 + i * 10, -22 - (i % 2) * 4, -14 + i * 12, -4 + (i % 3) * 3, i % 2 ? 1 : 4, 1.6, 0.8); L(-31, 4, 16, 11, 5, 2); L(40, -20, 38, 10, 1, 2);
        return p.ink(v, { warp: 1.1, seed: a * 11 });
      }
      P([-36, 6, -34, -14, -22, -29, -2, -36, 20, -33, 40, -24, 62, -16, 62, 16, 34, 16, 20, 20, -30, 20], 6); P([-33, 5, -31, -13, -20, -26, -2, -33, 19, -30, 38, -21, 62, -13, 62, 13, 32, 13, 20, 18, -30, 18], 0);
      for (i = 0; i < 5; i++) L(-18 + i * 12, -23 - (i % 2) * 3, -8 + i * 13, -6 + i, i % 2 ? 2 : 1, 1.6, 0.8);
      // his mask, on edge: a long pale shield. Pieces of it are gone when it has met the stone often enough
      P([-35, 6, -28, 2, 4, 5, 21, 8, 24, 15, 14, 24, -10, 28, -30, 22], 0); P([-33, 8, -27, 4, 4, 7, 19, 10, 21, 15, 13, 22, -10, 25, -29, 20], 6); P([-29, 17, 12, 18, 13, 22, -10, 25, -29, 20], 4);
      if (br > 0) { L(-14, 5, -10, 14, 0, 2.4); L(-10, 14, -17, 25, 0, 2); } if (br > 1) { L(6, 7, 1, 15, 0, 2.4); L(1, 15, 7, 24, 0, 2); L(1, 15, -10, 14, 0, 1.6); P([-34, 7, -26, 4, -25, 12, -32, 14], 0); } if (br > 2) { P([-10, 15, 1, 15, 6, 25, -14, 26], 0); P([14, 9, 24, 12, 18, 20], 0); L(-26, 5, -20, 22, 0, 1.6); }
      return p.ink(v, { warp: 1, seed: a * 11 });
    });
  }
  // the hand on the back of it. by: whose. shut: 0 open, 1 it has hold
  function hand(by, shut, v) {
    return R.Soot.keep('brh' + by + shut + v, function () {
      var p = R.Soot.plate(84, 70), i, f = shut ? [[24, 32, 9, 44, 10, 54], [31, 34, 20, 50, 23, 61], [40, 35, 33, 53, 37, 63], [49, 34, 47, 50, 52, 58]] : [[24, 28, 6, 24, 2, 34], [29, 32, 12, 42, 8, 54], [39, 35, 30, 52, 28, 65], [49, 34, 50, 52, 52, 64]], q;
      for (q = 0; q < 2; q++) { p.poly(q ? [22, 26, 34, 12, 60, 10, 62, 32, 48, 42, 28, 40] : [18, 26, 33, 8, 63, 6, 66, 34, 49, 46, 26, 44], q ? 1 : 6); for (i = 0; i < 4; i++) { p.line(f[i][0], f[i][1], f[i][2], f[i][3], q ? 1 : 6, q ? 9 : 13, q ? 8 : 12); p.line(f[i][2], f[i][3], f[i][4], f[i][5], q ? 1 : 6, q ? 8 : 12, q ? 5 : 9); } }
      for (i = 0; i < 4; i++) { p.disc(f[i][0] + 1, f[i][1] - 2, 3, 3); p.line(f[i][0], f[i][1] - 3, f[i][2] + 1, f[i][3] - 3, 3, 1.6, 0.8); } p.line(46, 12, 61, 13, 3, 2);
      return p.ink(v, { warp: 0.9, seed: 31 });
    });
  }
  // He who kneels there: a black mass that fills the upper right, the scarf thrown over it; and a hood with a mask in it, or yours with nothing in it
  function mass(by, v) {
    return R.Soot.keep('brm' + by + v, function () {
      var p = R.Soot.plate(150, 210), i, y = by === 'p'; p.poly([26, 74, 44, 46, 78, 34, 122, 40, 150, 58, 150, 210, 46, 210, 58, 160, 40, 118], y ? 0 : 6); p.poly([29, 76, 46, 50, 79, 38, 121, 44, 150, 62, 150, 210, 50, 210, 62, 160, 44, 118], y ? 2 : 0);
      if (y) p.poly([46, 50, 79, 38, 121, 44, 150, 62, 150, 78, 110, 58, 72, 56, 48, 72], 4);
      for (i = 0; i < 13; i++) p.line(62 + i * 7, 58 + (i % 3) * 9, 70 + i * 6.4, 130 + (i % 4) * 18, y ? i % 2 ? 1 : 3 : i % 3 ? 1 : 2, 2.2, 1); return p.ink(v, { warp: 1.3, seed: 5 });
    });
  }
  // the head of him who does it, looking down to the left, about 62 high. spat: how much of it he has on him
  function above(by, br, v) {
    return R.Soot.keep('bra' + by + br + v, function () {
      var p = R.Soot.plate(76, 80), i, q; if (by === 'p') { p.poly([10, 44, 14, 20, 32, 5, 54, 8, 70, 28, 72, 60, 50, 74, 26, 70], 0); p.poly([13, 43, 17, 22, 33, 9, 53, 12, 67, 30, 69, 58, 49, 70, 28, 66], 3); p.poly([17, 22, 33, 9, 53, 12, 60, 20, 36, 20, 20, 34], 5); p.poly([12, 42, 22, 28, 38, 32, 42, 52, 32, 66, 18, 62], 0); p.line(22, 27, 39, 32, 5, 2); p.line(39, 32, 43, 52, 4, 2); return p.ink(v, { warp: 1.1, seed: 8 }); }
      p.poly([8, 44, 12, 18, 32, 3, 56, 6, 72, 28, 74, 62, 50, 76, 24, 72], 6); p.poly([11, 44, 15, 20, 33, 7, 55, 10, 69, 30, 71, 60, 49, 72, 26, 69], 0);
      q = R.Mask.points(28, 44, 48, -0.55, -16); p.poly(q, 6); for (i = 0; i < 5; i++) p.line(40 + i * 5, 14 + i * 2, 50 + i * 4, 60 - i * 2, 1, 2, 1); return p.ink(v, { warp: 0.8, seed: 8 });
    });
  }
  // your hood pressed flat, from below: cloth in folds round a hole
  function below(v) {
    return R.Soot.keep('bru' + v, function () {
      var p = R.Soot.plate(148, 172), i, a, c, s; p.poly([70, 2, 96, 10, 124, 36, 138, 78, 134, 118, 146, 150, 108, 166, 62, 170, 14, 160, 10, 124, 8, 82, 20, 40, 44, 12], 0); p.poly([71, 6, 94, 14, 120, 39, 133, 79, 129, 119, 138, 147, 106, 161, 62, 165, 19, 156, 15, 123, 13, 83, 25, 42, 47, 16], 3);
      p.poly([71, 6, 94, 14, 112, 32, 86, 30, 60, 30, 34, 50, 22, 92, 13, 83, 25, 42, 47, 16], 5); p.poly([129, 119, 138, 147, 106, 161, 62, 165, 60, 146, 100, 134], 1);
      for (i = 0; i < 15; i++) { a = i * 0.43 + 0.2; c = M.cos(a); s = M.sin(a); p.line(74 + c * 42, 86 + s * 52, 74 + c * 57, 84 + s * 70, i % 3 ? 1 : 6, 3, 1.4); } p.poly([72, 30, 98, 44, 112, 78, 106, 116, 80, 138, 54, 130, 36, 104, 36, 66, 50, 40], 0); p.poly([72, 34, 95, 47, 107, 79, 102, 113, 79, 133, 57, 126, 41, 102, 41, 67, 53, 44], 0); p.line(50, 40, 72, 30, 6, 2); p.line(72, 30, 98, 44, 6, 2);
      return p.ink(v, { warp: 1.5, seed: 17 });
    });
  }
  function own(s, by) { if (!s.own) s.own = by === 'p' ? HOOD : BLACK; return s; }
  function scarf(g, x, y, t, l) { var i, u, w, a; for (w = 0; w < 2; w++) for (i = 0; i <= 26; i++) { u = i / 26; a = y + M.sin(u * 5 - t * 7) * 7 * u + u * u * 12; g.fillStyle = hex[w ? i % 7 === 3 ? Q.cloth[3] : RED : INK]; g.fillRect(M.round(x + u * l), M.round(a - (w ? 5 : 7) + noise(i) * 2), M.ceil(l / 26) + 1, w ? M.round(11 - 4 * u) : M.round(15 - 4 * u)); } }

  // ---------------------------------------------------------------- the pictures
  function make(st, o) {
    var U = st.beat.pen, K = st.kit, sfx = K.sfx, P = st.p, V = st.r, by = o.by || 'r', on = by === 'r' ? 'p' : 'r', X = { hits: 0, H: 360 }, S = R.HuntSheets, box = U.box, bar = U.bar;
    var lift = 0, grip = 0, sq = 0, look = 0, sway = 0, z = 1.5, spot = [], pool = 0, cr = 0, flash = 0, crater = 0, hue = 0, page = '', far = 0, rise = 0, away = 0;
    var CX = 66, rays = []; (function () { for (var i = 0, k, a, x, y, l; i < 17; i++) { a = i / 17 * PI * 2 + noise(i) * 0.3; l = [[0, 0]]; x = y = 0; for (k = 0; k < 7; k++) { a += (noise(i * 9 + k) - 0.5) * 1.1; x += M.cos(a) * (12 + noise(i + k * 5) * 16); y += M.sin(a) * (12 + noise(i + k * 5) * 16); l.push([x, y]); } rays.push(l); } })();
    // a round limb that gets thinner: r0, r1 its half width at each end
    function limb(g, c, x0, y0, r0, x1, y1, r1) { var dx = x1 - x0, dy = y1 - y0, l = M.sqrt(dx * dx + dy * dy) || 1, n = M.ceil(l / 2), i, j, x, y, r, q; g.fillStyle = hex[c]; for (i = 0; i <= n; i++) { x = x0 + dx * i / n; y = y0 + dy * i / n; r = r0 + (r1 - r0) * i / n + (i % 5 === 2 ? 0.7 : 0); for (j = -M.floor(r); j <= r; j += 2) { q = M.sqrt(r * r - j * j); g.fillRect(M.round(x - q), M.round(y + j), M.round(2 * q), 2); } } }
    function v3() { return R.Soot.beat(); }
    function gy() { return M.round(X.H * 0.66); }
    // the stone is broken from one spot outwards. k 0..1; flat: seen along the ground
    function cracks(g, x, y, k, flat, c, w, scale) { var i, j, l, n, u; for (i = 0; i < 17; i++) { l = rays[i]; u = clamp(k * 1.5 - noise(i + 3) * 0.5, 0, 1) * 7; for (j = 0; j < u && j < 7; j++) { n = M.min(1, u - j); if (flat && l[j][1] * flat < -7) continue; bar(g, c, x + l[j][0] * scale, y + l[j][1] * flat * scale, x + mix(l[j][0], l[j + 1][0], n) * scale, y + mix(l[j][1], l[j + 1][1], n) * flat * scale, M.max(1, w * (1 - j / 8))); } } }
    function blood(x, y, n, s) { for (var i = 0; i < n && spot.length < 90; i++) spot.push([x + (noise(spot.length * 3 + 1) - 0.6) * s * 2.2, y + noise(spot.length * 5 + 2) * s * 0.8, 1 + noise(spot.length + 8) * 4]); }
    function splats(g) { var i, q; for (i = 0; i < spot.length; i++) { q = spot[i]; g.fillStyle = hex[i % 4 ? DARK : RED]; g.fillRect(M.round(q[0]), M.round(q[1]), M.round(q[2] * 1.8), M.max(1, M.round(q[2] * 0.7))); } if (pool > 0) for (i = -9; i <= 9; i++) { q = M.sqrt(1 - i * i / 100) * 46 * pool; box(g, i < -6 ? RED : DARK, CX - 6 - q + noise(i + 20) * 6, gy() + 12 + i * pool, q * 2 + noise(i + 40) * 7, 1); } }

    // NEAR: the ground is at two thirds; the head comes down on it from the right, under a hand
    function near(g, h) {
      var H = X.H = h, y = gy(), v = v3(), a = lift, hx, hy, c, d = grip, hs, dy, ax, ay, sx, sy, ex, ey, i;
      if (flash > 0) S.burst(g, CX, y, hue, X.hits % 3); else S.page(g, 'noon');
      dy = -rise * 9 + (lift < 0.12 ? 5 : 0); S.strip(g, 'ground', 40, y - 2); cracks(g, CX - 8, y + 12, cr, 0.42, INK, 5, 1.5); cracks(g, CX - 8, y + 11, cr * 0.8, 0.42, G2, 1.5, 1.5); splats(g);
      if (crater > 0) { for (i = -8; i < 9; i++) { d = noise(i + 30); U.plank(g, i % 2 ? G2 : INK, [CX - 6 + i * 11 - 8, y + 16, CX - 6 + i * 13, y + 6 - crater * (12 + 26 * d) * (0.5 + M.abs(i) / 8), CX - 6 + i * 12 + 9, y + 18]); } d = grip; }
      // whose back it is, and whose knee is in it
      c = mass(by, v); g.drawImage(own(c, by).get(0), 62, y - 206 + dy); scarf(g, 116, y - 158 + dy, st.clock, 80);
      g.drawImage(own(above(by, 0, v), by).get(0), 74, y - 214 + dy + (look ? 5 : 0));
      if (!flash) for (i = 0; i < M.min(9, X.hits / 3); i++) box(g, i % 3 ? DARK : RED, 88 + noise(i + 50) * 22, y - 184 + dy + noise(i + 70) * 34, 2 + i % 2, 2);
      c = on === 'p'; for (i = 0; i < 2; i++) { limb(g, i ? c ? Q.wood[3] : G1 : INK, CX + 30 + a * 5, y - 20 - 34 * a, i ? 9 : 12, CX + 58, y - 13, i ? 12 : 15); limb(g, i ? c ? Q.wood[3] : INK : c ? INK : PAPER, CX + 56, y - 9 - 3 * a, i ? 15 : 18, 196, y - 4, i ? 13 : 16); }      // the neck, and the back he kneels on
      limb(g, c ? Q.wood[5] : G1, CX + 50, y - 20 - 3 * a, 2, 186, y - 14, 2); for (i = 0; i < 6; i++) bar(g, c ? INK : G1, CX + 60 + i * 11, y - 18, CX + 64 + i * 12, y + 5, 1.6);
      limb(g, c ? INK : Q.wood[3], 190, y - 62 + dy, 19, 140, y - 30 + dy * 0.6, 15); limb(g, c ? INK : Q.wood[3], 140, y - 30 + dy * 0.6, 14, 134, y - 14, 10); if (c) { limb(g, PAPER, 124, y - 30 + dy * 0.6, 1, 124, y - 8, 1); limb(g, PAPER, 125, y - 8, 1, 146, y - 6, 1); }      // his knee, in the middle of it
      // the head, turned about the neck; flat for an instant when it arrives
      hx = CX + a * 9 + sway; hy = y - 19 - 47 * a + (lift < 0.02 ? 2 : 0); c = own(head(on, a * 0.92, X.hits < 9 ? 0 : X.hits < 24 ? 1 : X.hits < 44 ? 2 : 3, v), on).get(0); sx = 1 + 0.13 * sq; sy = 1 - 0.2 * sq; g.drawImage(c, M.round(hx - W / 2 * sx), M.round(hy - W / 2 * sy + 20 * (1 - sy)), M.round(W * sx), M.round(W * sy));
      // the arm: from up there, through an elbow, into the hand
      ax = hx + 34 + a * 2; ay = hy - 30 + a * 10; sx = 128; sy = y - 142 + dy; ex = mix(142, 150, a); ey = mix(y - 78, y - 104, a) + dy; if (d < 1) { ax = mix(118, ax, d); ay = mix(y - 120, ay, d); }
      for (i = 0; i < 2; i++) { c = i ? by === 'p' ? Q.wood[3] : INK : by === 'p' ? INK : PAPER; limb(g, c, sx, sy, 17 + (i ? 0 : 2), ex, ey, 12 + (i ? 0 : 2)); limb(g, c, ex, ey, 12 + (i ? 0 : 2), ax + 6, ay - 7, 8 + (i ? 0 : 2)); }
      if (by === 'p') { limb(g, Q.wood[4], sx - 8, sy, 3, ex - 6, ey - 6, 2); limb(g, INK, ex + 5, ey + 4, 3, ax + 12, ay - 2, 2); } else { limb(g, G1, sx - 8, sy + 4, 2.5, ex - 6, ey - 4, 2); limb(g, G1, ex - 3, ey - 5, 2.5, ax + 10, ay - 12, 1.5); for (i = 0; i < 3; i++) bar(g, i === 1 ? DARK : RED, ax + 9 + i * 4, ay - 17 - i * 2, ax + 15 + i * 4, ay + 1 - i * 2, 4); }
      g.drawImage(own(hand(by, d > 0.9 ? 1 : 0, v), 'r').get(0), M.round(ax - 40), M.round(ay - 22));
      U.fx(g);
    }
    // WIDE: both of them small on a road that comes apart, a little further away with every blow
    function wide(g, h) {
      var H = X.H = h, y = M.round(H * 0.62), i, x, q, up = lift > 0.4, a = by === 'r' ? V : P, b = by === 'r' ? P : V, d;
      if (flash > 0 && X.hits % 5 === 0) S.burst(g, 90, y, 1, 1); else { S.page(g, hue ? 'low' : 'day'); S.strip(g, 'far', 30, y + 3 - far * 14); } S.strip(g, 'ground', 90, y);
      cracks(g, 90, y + 8 * z, 0.25 + cr, 0.3, INK, 4 * z, 1.2 * z); for (i = 0; i < 9; i++) { x = (i - 4) * 46 * z + 90 + 18; if (M.abs(x - 90) < 30 * z) continue; q = flash > 0 ? 3 * noise(i + X.hits) * z : 0; d = (noise(i + 3) - 0.5) * 9 * (1 + cr * 3) * z; bar(g, INK, x, y + 4, x + d, y - 40 * z - q, 3 * z); bar(g, INK, x + d * 0.8 - 5 * z, y - 31 * z - q, x + d * 0.8 + 5 * z, y - 33 * z - q, 2.4 * z); }
      if (crater > 0) for (i = -9; i < 10; i++) { q = noise(i + 9); if (i) U.plank(g, i % 3 ? INK : G2, [90 + i * 13 - 9, y + 12, 90 + i * 14 + (i < 0 ? -8 : 8), y - crater * (24 + 70 * q) * (1 - M.abs(i) / 16), 90 + i * 13 + 11, y + 12]); }
      K.pose(a, 'br_beat', up ? 0 : 1); K.pose(b, 'br_under', up ? 0 : 1); q = R.Art.shed8; R.Art.shed8 = 6; if (by === 'r') a.flip = true; else a.flip = true; b.flip = true;
      U.cut(g, b, 90 + 7 * z, y + 4 * z, z, null, INK, 0, true); U.cut(g, a, 90 + 17 * z, y + 1, z, null, WHITE, 0, true); R.Art.shed8 = q; U.fx(g);
    }
    // UNDER: from inside the stone, as if it were ice. A face comes down on it, and every blow breaks it further
    function under(g, h) {
      var H = X.H = h, x = 90, y = M.round(H * 0.45), k = cr, a = lift, z = 1.28 - 0.42 * a, i, j, w, u, q, c, n = X.hits; S.page(g, 'day'); if (flash > 0) S.spark(g, x, y, 150 + 40 * k, n % 3);
      for (i = 0; i < 4; i++) { w = [-52, -20, 16, 46][i]; limb(g, INK, x + w * z * 1.25, y - 96 * z, 13 * z, x + w * z, y - (62 - M.abs(w) * 0.28) * z, 9.5 * z); }      // his fingers, over the crown
      if (on === 'p') { c = own(below(X.hits % 3), on).get(0); g.drawImage(c, M.round(x - 74 * z), M.round(y - 88 * z), M.round(148 * z), M.round(172 * z)); }
      else { limb(g, INK, x, y - 22 * z, 60 * z, x, y + 26 * z, 56 * z); R.Mask.draw(g, x, y + 4, M.round(118 * z), { col: hex[flash > 0 ? WHITE : PAPER], edge: hex[INK], crack: M.min(3, k * 3.4), tilt: 5 * M.sin(n) }); }
      // what it leaves on the other side of the ice
      if (pool > 0.02 || n > 4) for (i = 0; i < M.min(60, n * 1.6); i++) { u = noise(i * 3 + 2) * 6.3; w = noise(i * 5 + 1) * (24 + 60 * k); box(g, i % 3 ? DARK : RED, x + M.cos(u) * w, y + 6 + M.sin(u) * w * 0.9, 3 + noise(i) * 9, 1 + noise(i + 4) * 3); }
      // the web: spokes, and between them rungs that never quite meet
      for (i = 0; i < 17; i++) for (j = 0; j < 7; j++) { q = clamp(k * 9 - noise(i + 3) * 2.4 - j, 0, 1); if (!q) break; u = rays[i]; w = 2.3; bar(g, flash > 0 ? WHITE : INK, x + u[j][0] * w, y + u[j][1] * w, x + mix(u[j][0], u[j + 1][0], q) * w, y + mix(u[j][1], u[j + 1][1], q) * w, M.max(1, 3.6 - j * 0.45)); if (j < 5 && noise(i * 7 + j) > 0.45 && q === 1) { n = rays[(i + 1) % 17][j + 1]; bar(g, INK, x + u[j + 1][0] * w, y + u[j + 1][1] * w, x + mix(u[j + 1][0], n[0], 0.86) * w, y + mix(u[j + 1][1], n[1], 0.86) * w, 1.4); } }
      U.fx(g);
    }
    // FACE: the one who does it. It is only heard; what flies up lands on him
    function face(g, h) {
      var H = X.H = h, x = 90, y = M.round(H * 0.4) + (lift < 0.3 ? 5 : 0), i, q, n = M.min(46, X.seen * 3); S.page(g, 'pit'); if (flash > 0) S.spark(g, x, H + 20, 210, X.hits % 3);
      q = M.sin(X.hits * 1.9) * 3; for (i = 0; i < 2; i++) { g.fillStyle = hex[i ? by === 'p' ? Q.wood[3] : INK : by === 'p' ? Q.wood[4] : G3]; for (var j = -96; j < H - y + 14; j++) { var u = j < 60 ? 62 * M.sqrt(M.max(0, 1 - (j - 14) * (j - 14) / 12300)) : 60 + (j - 60) * 1.25 + 6 * M.sin(j / 13), e = i ? 3 : 0; u -= e; if (u > 0 && j > -96 + e) g.fillRect(M.round(x - u - (noise(j + 7) > 0.7 ? 1 : 0)), y + j + (j > 60 ? M.round(q) : 0), M.round(2 * u + (noise(j + 99) > 0.7 ? 2 : 0)), 1); } }
      for (i = 0; i < 12; i++) { u = -1 + i * 0.18; bar(g, by === 'p' ? (i % 2 ? INK : Q.wood[4]) : G1, x + u * 70, y + 66 + noise(i) * 14, x + u * 120, H + 8, 2); }
      if (by === 'p') { U.plank(g, Q.wood[5], [x - 52, y - 38, x - 28, y - 82, x + 28, y - 82, x + 14, y - 70, x - 30, y - 60, x - 46, y + 10]); U.plank(g, INK, [x - 40, y + 50, x - 42, y - 26, x - 18, y - 60, x + 18, y - 60, x + 42, y - 26, x + 40, y + 50, x, y + 84]); }
      else R.Mask.draw(g, x, y, 128, { col: hex[WHITE], edge: hex[G1], tilt: -5 * away });
      for (i = 0; i < n; i++) { q = noise(i * 7 + 3); box(g, i % 3 ? RED : DARK, x - 44 + noise(i * 3 + 9) * 88, y + 74 - q * q * 150, 1 + noise(i + 60) * 5, 1 + noise(i + 61) * 4 + (i % 5 === 0 ? 7 : 0)); }
      if (by === 'r') scarf(g, 34, y + 92, st.clock, 160); U.fx(g);
    }
    var PIC = { near: near, wide: wide, under: under, face: face };
    X.show = function (n) { if (page === n) return; page = n; U.wipe(); if (n === 'face') X.seen = 1; U.paint(PIC[n]); };

    // ONE blow: up, and down. sec: how long it takes from one to the next; w 0..1 how heavy; high: how far up
    X.blow = function* (sec, w, high) {
      var up = sec * (sec > 0.3 ? 0.62 : 0.5), dn = M.min(0.075, sec * 0.3), rest = M.max(0, sec - up - dn), y, i, big = w > 0.9, l0 = lift; high = high || 1;
      if (sec > 0.34 && X.hits) sfx('h_peel', 1, 0.8);
      yield* U.run(up, function (u) { lift = mix(l0, high, u < 0.75 ? out(u / 0.75) : 1); rise = lift; sway = sec > 0.3 ? M.sin(u * 40) * 0.8 : 0; }); if (sec > 0.3) sfx('whoosh_f', 0.8, 0.5);
      yield* U.run(dn, function (u) { lift = high * (1 - u * u); }); lift = 0; rise = 0; sq = 1; X.hits++; X.seen = (X.seen || 0) + 1; flash = 1; cr = M.min(1, cr + X.step); y = page === 'near' ? gy() : page === 'wide' ? X.H * 0.62 : page === 'face' ? X.H : X.H * 0.45;
      sfx('h_face', page === 'under' ? 0.5 : 0.86 + 0.2 * noise(X.hits) - 0.16 * w, 0.8 + 0.25 * w, { w: 0.55 + 0.45 * w, pan: (noise(X.hits + 5) - 0.5) * 0.3 }); if (X.hits % 4 === 0 || big) sfx('h_crack', 0.8, 0.5 + 0.4 * w); if (big) { sfx('h_slam', 0.6, 1); sfx('h_stone', 0.8, 0.7); }
      U.quake(page === 'face' ? 2.5 : 4 + 9 * w); buzz(big ? [50, 20, 50] : [18]); K.hold(big ? 0.13 : sec > 0.3 ? 0.075 : 0.02);
      if (page === 'near') { blood(CX - 16, gy() + 4, big ? 9 : 3, 24); U.spill(CX - 22, gy() - 4, big ? 12 : 5, RED, -PI * 0.8, 150 + 90 * w); U.spill(CX, gy(), big ? 14 : 6, INK, -PI / 2, 120 + 120 * w); U.pop(CX - 14, gy() + 2, 30 + 40 * w, RED); }
      else if (page === 'wide') { U.spill(90 - 8 * z, y, 6, INK, -PI / 2, 190); U.pop(90 - 6 * z, y, 24 * z, RED); } else if (page === 'face') U.spill(90 + (noise(X.hits) - 0.5) * 70, X.H * 0.75, 7, RED, -PI / 2, 260); else U.spill(90, y, 5, INK, PI / 2, 60, 260);
      yield* U.run(0.034); flash = 0; yield* U.run(M.max(0.001, rest - 0.034), function (u) { sq = 1 - out(M.min(1, u * 2)); });
    };
    // it stops. He lifts the head by the hood and looks at it
    X.hold = function* (sec) {
      X.show('near'); flash = 0; var l0 = lift, n = 0; sfx('h_peel', 0.8, 1); sfx('h_ring', 1, 0.8); sfx('h_hush', 1, 0.7, { sec: M.min(1, sec) }); yield* U.run(0.3, function (u) { lift = mix(l0, 0.98, out(u)); rise = 0.4 * u; sq = 0; });
      yield* U.run(sec, function (u) { sway = M.sin(u * sec * 9) * 1.1 * (1 - u); look = u > 0.25 ? 1 : 0; pool = M.min(1, pool + 0.004); if (u * sec > n * 0.32 + 0.15) { n++; U.spill(CX - 22, gy() - 40, 1, RED, PI / 2, 14, 420); sfx('h_drop', 1 + 0.1 * (n % 3), 0.6); } if (n === 2) { n += 0.001; sfx('h_breath', 1, 1, { left: 0 }); } }); look = 0;
    };
    X.take = function* () { X.show('near'); lift = 0.18; grip = 0; sfx('h_air', 0.8, 0.8); yield* U.run(0.24, function (u) { grip = u * u; }); grip = 1; sfx('h_grip', 0.8, 1); U.quake(3); buzz([12]); yield* U.run(0.3, function (u) { lift = 0.18 - 0.1 * out(u); }); };
    X.far = function (a, b, u) { z = mix(a, b, u); far = u; };
    X.end = function* (road) {      // the ground gives. Then he lets go
      crater = 0.01; sfx('h_boom', 0.7, 1); sfx('h_tower', 0.9, 0.7); if (road) { X.show('wide'); hue = 1; lift = 0; X.far(1.9, 1.9, 0); U.quake(14); K.hold(0.1); yield* U.run(1.05, function (u) { crater = out(M.min(1, u * 3)); X.far(1.9, 0.5, u * u * (3 - 2 * u)); cr = 1; }); hue = 0; }
      else { X.show('near'); yield* U.run(0.5, function (u) { crater = out(u); }); }
      X.show('near'); crater = 1; lift = 0; sfx('h_ring', 0.9, 0.7); yield* U.run(0.42, function (u) { grip = 1 - out(u); pool = M.min(1, pool + 0.012); }); yield* U.run(0.5, function () { pool = M.min(1, pool + 0.012); });
    };
    X.wideOk = function () { return st.r.who === 'k8' || st.r.who === 'k8b'; };
    X.st = st; return X;
  }

  // How the blows are shared out: [picture, how many, seconds from one to the next: at first, at last]
  function plan(n, slow, wide) {
    var l = []; if (slow) { l.push(['near', 1, 0.95, 0.95], ['hold', 0.8]); if (n > 3) l.push(['near', M.min(3, n - 2), 0.75, 0.6], ['hold', 0.9]); if (n > 6) l.push(['face', M.min(5, n - 5), 0.62, 0.5]); if (n > 11) l.push(['under', n - 11, 0.5, 0.36], ['hold', 1.2]); if (n > 1) l.push(['last', 1, 1, 1]); return l; }
    if (n < 4) return n > 1 ? [['near', n - 1, 0.52, 0.42], ['last', 1, 0.75, 0.75]] : [['last', 1, 0.8, 0.8]];
    if (n < 8) return [['near', 2, 0.52, 0.4], ['near', n - 3, 0.2, 0.15], ['hold', 0.5], ['last', 1, 0.7, 0.7]];
    var a = n < 16 ? 5 : n < 30 ? 6 : 8, m = n - a - (n > 40 ? 3 : 1), f = M.round(m * (n < 16 ? 1 : 0.4)), w = wide && n > 30 ? M.round(m * 0.24) : 0;
    l.push(['near', 3, 0.56, 0.42], ['near', a - 3, 0.24, 0.16]); if (w) l.push(['wide', w, 0.17, 0.12]); if (m - f - w > 0) l.push(['under', m - f - w, 0.135, 0.085]); l.push(['face', f, 0.115, 0.1]); l.push(['hold', n > 30 ? 1.25 : 0.8]); if (n > 40) l.push(['near', 2, 0.62, 0.56]); l.push(['last', 1, 0.85, 0.85]); return l;
  }
  B.plan = plan;
  B.run = function* (st, o) {
    o = o || {}; var X = make(st, o), l = plan(o.n || 50, o.slow, X.wideOk()), i, j, q, u, n = o.n || 50; X.step = 0.92 / n;
    try {
      yield* X.take();
      for (i = 0; i < l.length; i++) {
        q = l[i]; if (q[0] === 'hold') { yield* X.hold(q[1]); continue; }
        if (q[0] === 'last') { X.show('near'); yield* X.blow(q[2], 1, 1.12); if (o.end !== false) yield* X.end(X.wideOk() && n > 30); else yield* st.beat.pen.run(0.45); continue; }
        X.show(q[0]); for (j = 0; j < q[1]; j++) { u = q[1] > 1 ? j / (q[1] - 1) : 0; if (q[0] === 'wide') X.far(2.7, 1.9, u); yield* X.blow(mix(q[2], q[3], u), q[0] === 'near' ? q[2] > 0.3 ? 0.7 : 0.45 : 0.35 + 0.35 * u, q[2] > 0.3 ? 1 : 0.62 - 0.14 * u); }
      }
      B.last = X.hits;
    } finally { st.beat.pen.gone(); }
  };

  // ---------------------------------------------------------------- the Hunt's beating
  R.Beat7 = R.Beat7 || {}; R.Beat7.more = R.Beat7.more || {};
  R.Beat7.more[6] = function (st, U) {
    return function* (c) {
      var V = st.r, P = st.p, w = V.who, b = R.Art.bareYou7; yield* U.begin(c);
      try { if (w === 'k8') V.who = 'k8b'; R.Art.bareYou7 = true; yield* B.run(st, { n: c.short ? 14 : 50, by: st.opts && st.opts.swap ? 'p' : 'r' }); } finally { V.who = w; R.Art.bareYou7 = b; }
      st.kit.play(P, 'idle'); st.kit.play(V, 'idle');
    };
  };

  // ---------------------------------------------------------------- your deeds
  // The first time tonight that you break him it is three blows, the sixth time it is fifty. Mercy first makes your hand heavy: one, a long look, and it is over.
  // Betray him after you have hurt him tonight, and it begins with the ground too, slowly. Then you hold out your hand, and he takes it: that is the room's own scene.
  var LADDER = [3, 6, 11, 20, 34, 50], CRUEL = [0, 2, 4, 7, 11, 15];
  B.past = function () { return { break: 0, letup: 0, betray: 0 }; };
  B.blows = function (d, p) {
    p = p || B.past(); if (d === 'betray') return { n: CRUEL[M.min(5, p.break + p.betray)], slow: true };
    if (d !== 'break') return { n: 0 }; if (!p.break && p.letup > 1) return { n: 1, slow: true }; return { n: LADDER[M.min(5, p.break)], slow: p.betray > p.break };
  };
  // tapped(): a wish to go past it. The music of the room stops for it: only the stone is heard
  B.deed = function* (S, d, tapped) {
    var o = B.blows(d), st = S.st, E = R.Engine, it, r, w = 0, t = 0, t0, s = st && st.beat; if (!o.n || !s || !s.pen || S.name === 'f_cruel' || !R.HuntSheets) return;      // the Cruel has no head to hold
    if (tapped) tapped(); it = B.run(st, { n: o.n, by: 'p', slow: o.slow, end: o.n > 5 }); st.long = true; try { R.Audio.music(null, 0.25); R.Audio.pummel(true); } catch (e) { /* silent */ }
    try {
      for (;;) { r = it.next(); if (r.done) break; w += +r.value > 0 ? +r.value : 0.001; while (w > 0) { t0 = E.time; yield 0; w -= E.time - t0; t += E.time - t0; if (tapped && tapped() && t > 0.8) return; } }
    } finally { it.return(); st.long = false; E.timeScale = 1; try { R.Audio.pummel(false); R.Audio.music('bonfire', 2); } catch (e) { /* silent */ } }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
