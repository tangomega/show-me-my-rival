// SHOW ME MY RIVAL 2.0 - R.Brutal: a face and the ground. The one beating without a flight, a planet or a trick: somebody is held down by the head, and it does not stop.
// Near, heavy, on the spot. What makes it hard to watch is the count, the sound (h_face, h_peel, h_ring in hunt_sound.js) and the waiting, not wounds: a mask that breaks, blood on stone, nothing torn.
//   beating 6 of the Hunt    R.Beat7.more[6]: fifty blows, he does it to you; with swap you do it to him (R.HuntShow.beat(sc, 6, { swap }))
//   R.Brutal.run(st, o)      function*: only the pictures, on any stage (rooms print them in their own inks).
//        o: { n: how many blows, by: 'r' he holds you | 'p' you hold him, slow: true the cruel way: half as many, further apart, and he has to look at you between them, end: false: the last blow leaves no crater }
//   R.Brutal.deed(S, d, tapped)   function*: what stands before the room's own scene of your deed, by what you have done to him so far tonight
//   R.Brutal.past()          { break, letup, betray }: your deeds of tonight before this one (night_main.js)
//   R.Brutal.blows(d)        { n, slow }: how it will be
// Pictures: near (the head, the hand, all of his weight, the stone; he grinds it along the road there, and stops to breathe), hate (face to face, over your shoulder), face (he comes down over the picture), wide (both of them, small, and the road breaking), under (his mask, seen from inside the stone)
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, hex = R.Pal.hex, INK = Q.night[0], G1 = Q.steel[0], G2 = Q.stone[4], G3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var HOOD = [Q.night[0], Q.night[0], Q.wood[3], Q.wood[3], Q.wood[4], Q.wood[5], Q.bone[4]], BLACK = [Q.night[0], Q.night[0], Q.steel[0], Q.steel[1], Q.stone[4], Q.bone[3], Q.bone[5]], CLOTH = [Q.night[0], Q.cloth[0], Q.cloth[1], Q.cloth[2], Q.cloth[3], Q.cloth[4], Q.cloth[5]];
  var B = R.Brutal = {}; B.tone = { INK: INK, G1: G1, G2: G2, G3: G3, PAPER: PAPER, WHITE: WHITE, RED: RED, DARK: DARK };
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mix(a, b, u) { return a + (b - a) * u; }
  function noise(i) { var x = M.sin(i * 127.1 + 11.7) * 43758.5453; return x - M.floor(x); }
  function out(u) { return 1 - (1 - u) * (1 - u) * (1 - u); }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }

  // two bodies for the far picture: he kneels on a back and his arm goes up and down; the other lies on the belly, held by the head
  var G = R.Rig7;
  if (G && G.POSE) {
    G.clip('br_beat', [100, 60], { quiet: true, fast: 0.02 });
    G.POSE.rival.br_beat = [{ h: [-5, 13], n: [-7, 28], b: 2.6, f: [2, 0], g: [-13, 0], a: [5, 24], s: 0, l: 0, o: [2, 27], of: 1, r: 12 }, { h: [-5, 8], n: [4.4, 16], b: -2, f: [2, 0], g: [-13, 0], a: [12.4, 3.4], s: 0, l: 0, o: [-1, 8], of: 1, r: -26 }];
    G.POSE.player.br_beat = [{ h: [-3, 9], n: [-4, 19], b: 1.8, f: [2, 0], g: [-10, 0], a: [5, 17], s: 0, l: 0, in: 2, o: [2, 19], of: 1, r: 10 }, { h: [-3, 5.6], n: [3.4, 11], b: -1.6, f: [2, 0], g: [-10, 0], a: [9.6, 2.6], s: 0, l: 0, in: 2, o: [0, 6], of: 1, r: -26 }];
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
  // What says hatred here: his weight. He rears up with all of him, he throws himself down behind the head, it stops dead, the ground jumps; no two blows come evenly, and he cannot stop
  function make(st, o) {
    var U = Object.create(st.beat.pen), K = st.kit, SK = o.skin || null, sfx = K.sfx, P = st.p, V = st.r, by = o.by || 'r', on = by === 'r' ? 'p' : 'r', X = { hits: 0, H: 360, seen: 0, t: 1 }, S = R.HuntSheets, box = U.box, bar = U.bar, E = R.Engine;
    var lift = 0, from = 0, body = 0.4, nod = 0, grip = 0, two = 0, sq = 0, sway = 0, z = 1.5, spot = [], pool = 0, cr = 0, flash = 0, crater = 0, hue = 0, page = '', far = 0, jump = 0, dep = 0, zoom = 1.06, roll = 0, heave = 0, scr = 0, furrow = 0, rage = 0, claw = 1, steam = [], big = 0, pull = 0, drag = 0, side = 1, hop = 0, twist = 0;
    U.run = function (sec, fn) { return st.beat.pen.run(sec, function (u, dt) { X.t += dt || 0; if (fn) fn(u, dt); }); };      // the world may stand still while the pictures go on
    var CX = 66, rays = []; (function () { for (var i = 0, k, a, x, y, l; i < 17; i++) { a = i / 17 * PI * 2 + noise(i) * 0.3; l = [[0, 0]]; x = y = 0; for (k = 0; k < 7; k++) { a += (noise(i * 9 + k) - 0.5) * 1.1; x += M.cos(a) * (12 + noise(i + k * 5) * 16); y += M.sin(a) * (12 + noise(i + k * 5) * 16); l.push([x, y]); } rays.push(l); } })();
    // a round limb that gets thinner: r0, r1 its half width at each end
    function limb(g, c, x0, y0, r0, x1, y1, r1) { var a = M.atan2(y1 - y0, x1 - x0), s = M.sin(a), k = M.cos(a); g.fillStyle = hex[c]; g.beginPath(); g.moveTo(x0 - s * r0, y0 + k * r0); g.lineTo(x1 - s * r1, y1 + k * r1); g.lineTo(x1 + s * r1, y1 - k * r1); g.lineTo(x0 + s * r0, y0 - k * r0); g.fill(); g.beginPath(); g.arc(x0, y0, r0, 0, 6.3); g.arc(x1, y1, r1, 0, 6.3); g.fill(); }
    // an arm or a leg in cloth, joint after joint: x, y, half its width, ... Frayed at the edge, hatched on the side that lies in the dark, creased where it bends. who: 'p' | 'r'
    function sleeve(g, who, q) {
      var p = who === 'p', c = p ? Q.wood[3] : INK, pass, i, j, k, a, s, n, x, y, r, e, N = q.length / 3 - 1, v = v3();
      for (pass = 0; pass < 2; pass++) { e = pass ? 0 : 2.6; g.fillStyle = hex[pass ? c : p ? INK : PAPER]; for (i = 0; i < N; i++) { j = i * 3; a = M.atan2(q[j + 4] - q[j + 1], q[j + 3] - q[j]); s = M.sin(a); k = M.cos(a); g.beginPath(); for (n = 0; n <= 14; n++) { x = n < 7 ? n / 6 : (14 - n) / 6; x = M.min(1, x); r = (mix(q[j + 2], q[j + 5], x) + e + (noise(i * 31 + n * 7 + v) - 0.5) * (p ? 3.4 : 2.4)) * (n < 7 ? 1 : -1); g.lineTo(mix(q[j], q[j + 3], x) - s * r, mix(q[j + 1], q[j + 4], x) + k * r); } g.fill(); g.beginPath(); g.arc(q[j], q[j + 1], q[j + 2] + (i ? e : 0), 0, 6.3); g.arc(q[j + 3], q[j + 4], q[j + 5] + e, 0, 6.3); g.fill(); } }
      for (i = 0; i < N; i++) { j = i * 3; x = q[j + 3] - q[j]; y = q[j + 4] - q[j + 1]; a = M.sqrt(x * x + y * y) || 1; s = y / a; k = x / a; if (k < 0) { s = -s; k = -k; }      // the lower side of it is dark
        for (n = 2; n * 5 < a; n++) { e = n * 5 / a; r = mix(q[j + 2], q[j + 5], e); x = mix(q[j], q[j + 3], e); y = mix(q[j + 1], q[j + 4], e); pass = noise(i * 17 + n * 3 + v); if (r < 5) break; bar(g, p ? n % 3 ? Q.wood[2] : INK : G1, x - s * r * (0.1 + 0.5 * pass), y + k * r * (0.1 + 0.5 * pass), x - s * r * 0.96 - k * 5, y + k * r * 0.96 - s * 5, 1.6 + pass); if (n % 2) bar(g, p ? Q.wood[pass > 0.5 ? 5 : 4] : G2, x + s * r * 0.86, y - k * r * 0.86, x + s * r * (0.3 + 0.3 * pass) + k * 6, y - k * r * (0.3 + 0.3 * pass) + s * 6, 1.8); }
        if (i) for (n = -1; n < 3; n++) { r = q[j + 2]; bar(g, p ? INK : G2, q[j] + s * r * 0.8 + k * n * 5, q[j + 1] - k * r * 0.8 + s * n * 5, q[j] - s * r * 0.1 - k * (3 - n * 4), q[j + 1] + k * r * 0.1 - s * (3 - n * 4), 1.7); } }
    }
    function v3() { return R.Soot.beat(); }
    function shiver(i) { return noise(M.floor(X.t * 30) * 7 + i) - 0.5; }      // -0.5..0.5, another one every other picture
    function gy() { return M.round(X.H * (SK ? 0.6 : 0.66)); }
    function turn(g, x, y, a, sx, sy, fn) { g.save(); g.translate(M.round(x), M.round(y)); g.rotate(a); g.scale(sx, sy); fn(); g.restore(); }
    // the stone is broken from one spot outwards. k 0..1; flat: seen along the ground
    function cracks(g, x, y, k, flat, c, w, scale) { var i, j, l, n, u; for (i = 0; i < 17; i++) { l = rays[i]; u = clamp(k * 1.5 - noise(i + 3) * 0.5, 0, 1) * 7; for (j = 0; j < u && j < 7; j++) { n = M.min(1, u - j); if (flat && l[j][1] * flat < -7) continue; bar(g, c, x + l[j][0] * scale, y + l[j][1] * flat * scale, x + mix(l[j][0], l[j + 1][0], n) * scale, y + mix(l[j][1], l[j + 1][1], n) * flat * scale, M.max(1, w * (1 - j / 8))); } } }
    function blood(x, y, n, s) { for (var i = 0; i < n && spot.length < 110; i++) spot.push([x + (noise(spot.length * 3 + 1) - 0.6) * s * 2.2, y + noise(spot.length * 5 + 2) * s * 0.8, 1 + noise(spot.length + 8) * 4]); }
    function splats(g) { var i, q; for (i = 0; i < spot.length; i++) { q = spot[i]; g.fillStyle = hex[i % 4 ? DARK : RED]; g.fillRect(M.round(q[0]), M.round(q[1]), M.round(q[2] * 1.8), M.max(1, M.round(q[2] * 0.7))); } if (pool > 0) for (i = -9; i <= 9; i++) { q = M.sqrt(1 - i * i / 100) * 46 * pool; box(g, i < -6 ? RED : DARK, CX - 6 - q + noise(i + 20) * 6, gy() + 12 + i * pool, q * 2 + noise(i + 40) * 7, 1); } }
    // lines that all run to one spot: nothing else is there for him
    function focus(g, c, x, y, r, n, w) { var i, a, q; for (i = 0; i < n; i++) { a = (i + noise(i + M.floor(X.t * 20) * 3) * 0.8) / n * PI * 2; q = r * (0.8 + 0.5 * noise(i * 3 + M.floor(X.t * 20))); U.plank(g, c, [x + M.cos(a - w) * 330, y + M.sin(a - w) * 330, x + M.cos(a) * q, y + M.sin(a) * q, x + M.cos(a + w) * 330, y + M.sin(a + w) * 330]); } }
    // his breath, thrown out from under the mask
    function puff(x, y, vx, vy, r) { if (steam.length < 9) steam.push({ x: x, y: y, vx: vx, vy: vy, r: r, t: X.t, i: steam.length + X.hits }); }
    function breaths(g, c) {
      var i, j, q, u, a, d, n, l; for (i = steam.length - 1; i >= 0; i--) {
        q = steam[i]; u = (X.t - q.t) / 0.5; if (u >= 1 || u < 0) { steam.splice(i, 1); continue; } d = M.atan2(q.vy, q.vx); l = M.sqrt(q.vx * q.vx + q.vy * q.vy) * (0.4 + q.r / 20);
        for (j = 0; j < 13; j++) { n = noise(j * 5 + q.i * 3); a = d + (n - 0.5) * 1.1; n = l * (0.35 + 0.65 * noise(j + q.i * 7)); bar(g, j % 3 ? c : G3, q.x + M.cos(a) * n * out(u) * 0.9, q.y + M.sin(a) * n * out(u) * 0.9, q.x + M.cos(a) * n * M.min(1, out(u) * 1.25), q.y + M.sin(a) * n * M.min(1, out(u) * 1.25) - 4 * u, M.max(1, q.r / 7 * (1 - u))); }
      }
    }

    // where the head is, for a height of 0..1.2: up in a bow, over his own shoulder
    function headAt(a) { return [CX + 46 * a - 10 * a * a + sway, gy() - 19 - 100 * a + 12 * dep * (a < 0.15 ? 1 : 0)]; }
    // NEAR: the ground is at two thirds; the head comes down on it from the right, under a hand, and all of him comes down behind it
    function near(g, h) {
      var H = X.H = h, y = gy(), v = v3(), a = lift, c, q, i, j, d, sx, sy, A = mix(-0.27, 0.15, body) + heave * 0.02, px = 158 + (drag ? 0.7 * sway : 0), py = y + 4 - 16 * M.max(0, body - 0.3) - 40 * hop + heave * 2, co = M.cos(A), si = M.sin(A), p, hx, hy, ax, ay, ex, ey, dx, dy, l, y0, tr = big ? 3 : 0;
      function at(x, yy) { return [px + x * co - yy * si + shiver(1) * 5 * rage, py + x * si + yy * co + shiver(2) * 4 * rage]; }      // a place on him
      if (flash > 0 && big) S.burst(g, CX, y, hue, X.hits % 3); else S.page(g, hue ? 'low' : SK && SK.sky || 'noon'); if (SK) { sync(g, H, y); if (SK.back && !(flash > 0 && big)) SK.back(TT, g, y, X.hits); }
      g.save(); g.translate(CX + 14 - 17 * M.max(0, body - 0.15), y - 20 + 34 * M.max(0, body - 0.15)); g.rotate(roll); q = SK ? zoom * 0.84 : zoom; g.scale(q, q); if (!SK) box(g, INK, -30, y, 260, H); g.translate(-CX - 14, 20 - y);
      if (flash > 0 && !big) S.spark(g, CX - 4, y - 4, 74, X.hits % 3); if (SK) SK.under(TT, g, y, X.hits); else { for (i = 0; i < 2; i++) { g.save(); g.translate(180 * i, 0); S.strip(g, 'ground', 40 + scr + 180 * i, y - 2); g.restore(); }
      cracks(g, CX - 8, y + 12, cr, 0.42, INK, 5, 1.5); cracks(g, CX - 8, y + 11, cr * 0.8, 0.42, G2, 1.5, 1.5); } splats(g);
      if (furrow > 0) for (i = 0; i < 3; i++) for (j = -furrow; j < furrow; j += 4) box(g, i ? noise(j + i + 70) > 0.35 ? DARK : RED : INK, CX - 14 - j, y + 3 + i * 3 + noise(j * 3 + i) * 4, 5, i ? 1 + noise(j) * 2 : 5);
      // the hole that it makes, and the slabs behind it: they jump each time
      d = cr * 0.5 + jump; if (!SK || SK.breaks) { if (dep > 0.05) for (i = -5; i <= 5; i++) box(g, INK, CX - 6 - M.sqrt(30 - i * i) * 9 * dep, y + 5 + i * 1.4 * dep, M.sqrt(30 - i * i) * 18 * dep, 2);
      if (d > 0.08 || crater > 0) for (i = -5; i < 6; i++) { q = noise(i + 30); l = (d * (10 + 20 * q) + crater * (12 + 30 * q)) * (0.45 + M.abs(i) / 9); U.plank(g, i % 2 ? G2 : INK, [CX - 6 + i * 15 - 9, y + 5, CX - 6 + i * 17 - 3 * q, y - l, CX - 6 + i * 16 + 9, y + 6]); } }
      // the far arm, when he takes both
      p = headAt(a); hx = p[0] + shiver(3) * 7 * rage; hy = p[1] + shiver(4) * 6 * rage; ax = hx + 32 + a * 4; ay = hy - 28 + a * 14; if (grip < 1) { q = at(-52, -92); ax = mix(q[0], ax, grip); ay = mix(q[1], ay, grip); }
      function arm(ox, oy, hx1, hy1, back) {
        var s = at(ox, oy), L = 50; dx = hx1 + 6 - s[0]; dy = hy1 - 7 - s[1]; l = M.sqrt(dx * dx + dy * dy) || 1; q = M.sqrt(M.max(0, L * L - l * l / 4)); ex = (s[0] + hx1) / 2 + M.abs(dy) / l * q * 0.8; ey = (s[1] + hy1) / 2 - M.abs(dx) / l * q * 0.7;
        sleeve(g, by, [s[0], s[1], 17, ex, ey, 13, hx1 + 6, hy1 - 7, 9]);
        if (by !== 'p') { limb(g, G1, s[0] - 8, s[1] + 4, 2.5, ex - 6, ey - 2, 2); limb(g, G1, ex - 3, ey - 5, 2.5, hx1 + 10, hy1 - 12, 1.5); for (i = 0; i < 3; i++) bar(g, i === 1 ? DARK : RED, hx1 + 9 + i * 4, hy1 - 17 - i * 2, hx1 + 15 + i * 4, hy1 + 1 - i * 2, 4); }
      }
      if (two > 0.05) arm(-62, -132, mix(ax + 40, hx - 24, two), mix(ay - 60, hy - 22, two), true);
      // he: turned about his hips
      c = own(mass(by, v), by).get(0); g.save(); g.beginPath(); g.rect(-60, y - 420, 340, 426); g.clip(); turn(g, px, py, A, 1, 1 + 0.05 * body, function () { g.drawImage(c, -64, -210); g.drawImage(c, -96, -210); }); g.restore();
      p = at(-40, -160); scarf(g, p[0], p[1] + 14, X.t * (rage || big ? 2 : 1), 84);
      p = at(-46, -176); c = own(above(by, 0, v), by).get(0); turn(g, p[0] - 9 * nod + heave, p[1] + 15 * nod + heave * 2, A * 1.3 - 0.42 * nod + shiver(5) * 0.16 * rage, 1.06, 1.06, function () { g.drawImage(c, -38, -40); if (!flash) for (var i = 0; i < M.min(14, X.hits / 2.4); i++) box(g, i % 3 ? DARK : RED, -24 + noise(i + 50) * 24, -10 + noise(i + 70) * 34, 2 + i % 2, 2 + (i % 4 === 0 ? 3 : 0)); });
      // the back he kneels on. It comes up with the head, as far as a back does
      c = on === 'p'; dx = CX + 60 + a * 16; dy = y - 12 - 46 * a; for (i = 0; i < 2; i++) { limb(g, i ? c ? Q.wood[3] : G1 : INK, hx + 26, hy + 2 + 14 * a, i ? 9 : 12, dx, dy, i ? 12 : 15); limb(g, i ? c ? Q.wood[3] : INK : c ? INK : PAPER, dx, dy + 3, i ? 15 : 18, 200, y - 4 - 6 * a, i ? 13 : 16); }
      limb(g, c ? Q.wood[5] : G1, dx - 4, dy - 9, 2, 186, y - 14 - 8 * a, 2); for (i = 0; i < 6; i++) { q = i / 6; bar(g, c ? INK : G1, mix(dx, 196, q) + 2, mix(dy, y - 6, q) - 9, mix(dx, 196, q) + 5, mix(dy, y - 4, q) + 11, 1.6); }
      l = -10 * M.max(0, body - 0.4); sleeve(g, by, [196, y - 64 + l, 20, 152, y - 30 + l * 0.6, 16, 148, y - 10 - 10 * a, 10]);
      // your hand, on the ground in front: it claws, and later it does not
      ax = CX - 40 + 5 * shiver(9) * claw - 16 * (1 - claw); ay = y + 19 + 5 * (1 - claw); q = claw > 0.5 ? 7 * M.abs(M.sin(X.t * 9)) * claw : 0; ex = mix(dx, ax, 0.5) + 8 + 6 * a; ey = mix(y + 17, y - 12, claw) - 12 * a; for (i = 0; i < 2; i++) { l = i ? c ? Q.wood[3] : INK : c ? INK : PAPER; limb(g, l, dx - 6, dy + 8, i ? 9 : 11, ex, ey, i ? 7 : 9); limb(g, l, ex, ey, i ? 7 : 9, ax + 9, ay - 2, i ? 5 : 7); limb(g, i ? INK : PAPER, ax + 9, ay - 2, i ? 5 : 6.5, ax, ay - q * 0.5, i ? 5 : 6.5); for (j = 0; j < 4; j++) { bar(g, i ? INK : PAPER, ax, ay - 3 + j * 2.4 - q * 0.5, ax - 7, ay - 5 + j * 3.4 - q, i ? 3 : 5); bar(g, i ? INK : PAPER, ax - 7, ay - 5 + j * 3.4 - q, ax - 12, ay - 1 + j * 3.6, i ? 2.4 : 4.4); } }
      // what the eye still has of the way down
      if (from > lift + 0.1) for (i = 0; i < 9; i++) { q = (i - 4) * 9; p = headAt(M.min(1.2, from)); d = headAt(mix(lift, from, 0.15)); U.plank(g, i % 3 === 1 ? c ? Q.wood[4] : PAPER : INK, [p[0] + q * 0.7 + 8, p[1] - 16 + noise(i) * 26, d[0] + q - 3, d[1] - 8, d[0] + q + 4, d[1] - 8]); }
      // the head, turned about the neck; flat for an instant when it arrives
      c = own(head(on, M.min(1, a) * 0.95, on === 'p' ? 0 : X.hits < 9 ? 0 : X.hits < 24 ? 1 : X.hits < 44 ? 2 : 3, v), on).get(0); sx = 1 + 0.2 * sq; sy = 1 - 0.3 * sq; g.save(); g.translate(M.round(hx), M.round(hy)); if (twist) g.rotate(twist * M.min(1, a * 2)); g.drawImage(c, M.round(-W / 2 * sx), M.round(-W / 2 * sy + 20 * (1 - sy)), M.round(W * sx), M.round(W * sy)); g.restore();
      ax = hx + 32 + a * 4; ay = hy - 28 + a * 14; if (grip < 1) { q = at(-52, -92); ax = mix(q[0], ax, grip); ay = mix(q[1], ay, grip); }
      arm(-30, -142, ax, ay); y0 = own(hand(by, grip > 0.9 ? 1 : 0, v), 'r').get(0); if (two > 0.05) turn(g, mix(ax + 40, hx - 27, two), mix(ay - 60, hy - 14, two), 0.35, -0.92, 0.92, function () { g.drawImage(y0, -40, -32); }); g.drawImage(y0, M.round(ax - 40), M.round(ay - 22));
      // slabs in front, over the chin
      if (SK && SK.front) SK.front(TT, g, y, X.hits); d = cr * 0.4 + jump; if ((!SK || SK.breaks) && d > 0.08) for (i = -4; i < 4; i++) { q = noise(i + 60); l = d * (7 + 15 * q); U.plank(g, i % 2 ? INK : G2, [CX - 4 + i * 17 - 8, y + 19, CX - 4 + i * 19, y + 13 - l, CX - 4 + i * 17 + 10, y + 20]); }
      if (drag > 0.6) for (i = 0; i < 7; i++) { q = noise(i * 3 + M.floor(X.t * 30) * 5); l = noise(i + M.floor(X.t * 30)); bar(g, i % 4 ? INK : WHITE, -10 + 210 * l, i < 3 ? y - 8 - 60 * q : y + 6 + 30 * q, 30 + 210 * l + 40 * q, i < 3 ? y - 8 - 60 * q : y + 6 + 30 * q, 2); }
      breaths(g, INK); U.fx(g); g.restore();
    }
    // a plate as one piece: the pen's planks are rows, and turned rows show seams
    function plate(g, c, l) { g.fillStyle = hex[c]; g.beginPath(); for (var i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.fill(); }
    // Him, from the front, at any size: the head between shoulders that are higher than it. brow: how far the hood is down over the mask, 0..1: he has no face, and it still frowns
    function bust(g, x, y, k, a, brow, h) {
      turn(g, x, y, a, k, k, function () {
        var i, j, u, e, l, p = by === 'p', c = p ? Q.wood[3] : INK, rim = p ? INK : PAPER; for (i = 0; i < 2; i++) for (e = -1; e < 2; e += 2) { limb(g, i ? c : rim, 0, 92, 60 - i * 3, e * 104, 34 + e * side * 10 + 4 * heave, 46 - i * 3); limb(g, i ? c : rim, e * 104, 34 + e * side * 10 + 4 * heave, 46 - i * 3, e * 128, h, 60 - i * 3); }
        box(g, c, -120, 90, 240, h); for (i = 0; i < 7; i++) for (e = -1; e < 2; e += 2) bar(g, p ? i % 2 ? INK : Q.wood[4] : G1, e * (14 + i * 5), 84 + i * 5, e * (60 + i * 16), 52 + i * 26, 2.4);
        for (i = 0; i < 2; i++) { g.fillStyle = hex[i ? c : p ? INK : G3]; for (j = -92; j < 84; j++) { e = i ? 3 : 0; u = 62 * M.sqrt(M.max(0, 1 - (j - 8) * (j - 8) / 10400)) - e; if (u > 0 && j > -92 + e) g.fillRect(M.round(-u - (noise(j + 7) > 0.7 ? 1 : 0)), j, M.round(2 * u + (noise(j + 99) > 0.7 ? 2 : 0)), 1.6); } }
        if (p) { plate(g, INK, [-42, 40, -44, -40, 44, -40, 42, 40, 0, 78]); limb(g, Q.wood[4], -46, -46, 3, -20, -78, 2); limb(g, Q.wood[4], 24, -76, 2, 48, -42, 3); } else { plate(g, G1, [-49, -58, 49, -58, 47, 22, 0, 74, -47, 22]); plate(g, WHITE, [-44, -56, 44, -56, 42, 19, 0, 67, -42, 19]); plate(g, PAPER, [26, -56, 44, -56, 42, 19, 0, 67, 20, 14]); }
        for (i = -1; i < 2; i += 2) { l = 20 + 24 * (1 - brow); plate(g, c, [0, -82, i * 40, -72, i * 59, -30 - 10 * brow, 0, 8 - l]); plate(g, p ? Q.wood[5] : G2, [0, 7 - l, i * 59, -32 - 10 * brow, i * 59, -27 - 10 * brow, 0, 13 - l]); bar(g, p ? INK : G1, i * 8, -6 - l, i * 44, -44 - 6 * brow, 2); }
        for (i = 0, e = M.min(60, X.hits * 1.5); i < e; i++) { l = noise(i * 7 + 3); box(g, i % 3 ? RED : DARK, -44 + noise(i * 3 + 9) * 88, 74 - l * l * 96, 1 + noise(i + 60) * 5, 1 + noise(i + 61) * 4 + (i % 5 === 0 ? 9 : 0)); }
      });
    }
    // HATE: over your shoulder. He has you by the hood, and pulls you up to where his face would be
    function hate(g, h) {
      var H = X.H = h, x = 96 + shiver(1) * 9 * rage, y = H * 0.37 + shiver(2) * 9 * rage, c = on === 'p', i, q, fx = 40 + 12 * pull + shiver(3) * 12 * rage, fy = H * (0.92 - 0.1 * pull) + shiver(4) * 12 * rage;
      S.page(g, 'pit'); g.fillStyle = hex[RED]; g.fillRect(-14, -14, 208, H + 28); focus(g, INK, x, y, 118 - 20 * pull, 26, 0.045); focus(g, DARK, x, y, 150, 13, 0.03);
      bust(g, x, y, 0.86 + 0.42 * pull, 0.05 * M.sin(X.t * 23) * rage - 0.05, 0.35 + 0.65 * rage, 260);
      // the arm that holds you
      limb(g, by === 'p' ? INK : PAPER, 190, H * 0.82, 27, fx + 34, fy - 42, 17); limb(g, by === 'p' ? Q.wood[3] : INK, 190, H * 0.82, 24, fx + 34, fy - 42, 14); for (i = 0; i < 5; i++) bar(g, by === 'p' ? INK : i % 2 ? RED : DARK, fx + 48 + i * 6, fy - 58 - i, fx + 54 + i * 6, fy - 30 + i, 4);
      // you, from behind
      for (i = 0; i < 3; i++) { q = c ? [INK, Q.wood[3], Q.wood[3]][i] : [PAPER, INK, INK][i]; limb(g, q, fx, fy, 56 - i * 3, fx - 4, fy + 70, 78 - i * 3); } if (c) { limb(g, Q.wood[4], fx - 30, fy - 34, 6, fx + 8, fy - 46, 3); limb(g, Q.wood[4], fx - 42, fy - 4, 5, fx - 34, fy - 28, 3); }
      for (i = 0; i < 9; i++) bar(g, c ? INK : G1, fx + 20 + noise(i) * 10, fy - 34 + i * 2, fx - 46 + i * 11, fy + 8 + noise(i + 5) * 40, 2.4);
      q = own(hand(by, 1, v3()), 'r').get(0); turn(g, fx + 20, fy - 36, 0.12 + shiver(5) * 0.1 * rage, 1.5, 1.5, function () { g.drawImage(q, -40, -30); }); breaths(g, WHITE); U.fx(g);
    }
    // WIDE: both of them small on a road that comes apart, a little further away with every blow
    function wide(g, h) {
      var H = X.H = h, y = M.round(H * 0.62), i, x, q, up = lift > 0.4, a = by === 'r' ? V : P, b = by === 'r' ? P : V, d, l = 9 * z * lift;
      if (flash > 0 && X.hits % 5 === 0) S.burst(g, 90, y, 1, 1); else { S.page(g, hue ? 'low' : 'day'); S.strip(g, 'far', 30, y + 3 - far * 14); } S.strip(g, 'ground', 90, y);
      cracks(g, 90, y + 8 * z, 0.25 + cr, 0.3, INK, 4 * z, 1.2 * z); for (i = 0; i < 9; i++) { x = (i - 4) * 46 * z + 90 + 18; if (M.abs(x - 90) < 30 * z) continue; q = jump * 9 * noise(i + X.hits) * z; d = (noise(i + 3) - 0.5) * 9 * (1 + cr * 3 + jump * 2) * z; bar(g, INK, x, y + 4, x + d, y - 40 * z - q, 3 * z); bar(g, INK, x + d * 0.8 - 5 * z, y - 31 * z - q, x + d * 0.8 + 5 * z, y - 33 * z - q, 2.4 * z); }
      q = M.max(crater, jump * 0.35); if (q > 0.03) for (i = -9; i < 10; i++) { d = noise(i + 9); if (i) U.plank(g, i % 3 ? INK : G2, [90 + i * 13 - 9, y + 12, 90 + i * 14 + (i < 0 ? -8 : 8), y - q * (24 + 70 * d) * (1 - M.abs(i) / 16), 90 + i * 13 + 11, y + 12]); }
      K.pose(a, 'br_beat', up ? 0 : 1); K.pose(b, 'br_under', up ? 0 : 1); q = R.Art.shed8; R.Art.shed8 = 6; a.flip = b.flip = true;
      U.cut(g, b, 90 - 2 * z, y + 4 * z, z, null, INK, 0, true); U.cut(g, a, 90 + 5 * z + l * 0.3, y + 1 - l, z, null, WHITE, 0, true); R.Art.shed8 = q; U.fx(g);
    }
    // UNDER: from inside the stone, as if it were ice. A face comes down on it, and every blow breaks it further
    function under(g, h) {
      var H = X.H = h, x = 90 + shiver(6) * 5 + 12 * M.sin(X.hits * 2.1), y = M.round(H * 0.45 + 9 * M.sin(X.hits * 3.7)), k = cr, a = M.min(1.1, lift), z = 1.55 - 1.08 * a, i, j, w, u, q, c, n = X.hits; S.page(g, 'day'); if (flash > 0) S.spark(g, x, y, 150 + 40 * k, n % 3); if (a > 0.1) focus(g, INK, x, y, 150 - 40 * a, 15, 0.03);
      g.save(); g.beginPath(); g.rect(-12, -12, 204, y - 30 * z + 12); g.clip(); bust(g, x + 12, y - 40 - 104 * z, 0.6 + 0.35 * z, -0.12 * side, 1, 330); g.restore(); if (flash > 0) S.spark(g, x, y + 20, 150, n % 3); for (i = 0; i < 2; i++) { limb(g, by === 'p' ? i ? Q.wood[3] : INK : i ? INK : PAPER, x + 74, y - 40 - 60 * z, 25 - i * 2, x + 26 * z, y - 88 * z, 18 * z + 6 - i * 2); } for (i = 0; i < 4; i++) { w = [-52, -20, 16, 46][i]; limb(g, INK, x + w * z * 1.25, y - 96 * z, 13 * z, x + w * z, y - (62 - M.abs(w) * 0.28) * z, 9.5 * z); }      // his arm, and his fingers over the crown
      if (on === 'p') { c = own(below(X.hits % 3), on).get(0); turn(g, x, y, 0.34 * M.sin(n * 2.4), z * (1 + 0.14 * sq), z * (1 - 0.08 * sq), function () { g.drawImage(c, -74, -88); }); }
      else { limb(g, INK, x, y - 22 * z, 60 * z, x, y + 26 * z, 56 * z); R.Mask.draw(g, x, y + 4, M.round(118 * z), { col: hex[flash > 0 ? WHITE : PAPER], edge: hex[INK], crack: M.min(3, k * 3.4), tilt: 17 * M.sin(n * 2.4) }); }
      // what it leaves on the other side of the ice
      if (pool > 0.02 || n > 4) for (i = 0; i < M.min(60, n * 1.6); i++) { u = noise(i * 3 + 2) * 6.3; w = noise(i * 5 + 1) * (24 + 60 * k); box(g, i % 3 ? DARK : RED, x + M.cos(u) * w, y + 6 + M.sin(u) * w * 0.9, 3 + noise(i) * 9, 1 + noise(i + 4) * 3); }
      // the web: spokes, and between them rungs that never quite meet
      for (i = 0; i < 17; i++) for (j = 0; j < 7; j++) { q = clamp(k * 9 - noise(i + 3) * 2.4 - j, 0, 1); if (!q) break; u = rays[i]; w = 2.3 + 0.25 * jump; bar(g, flash > 0 && (i + X.hits) % 3 === 0 ? WHITE : INK, x + u[j][0] * w, y + u[j][1] * w, x + mix(u[j][0], u[j + 1][0], q) * w, y + mix(u[j][1], u[j + 1][1], q) * w, M.max(1, 3.6 - j * 0.45)); if (j < 5 && noise(i * 7 + j) > 0.45 && q === 1) { n = rays[(i + 1) % 17][j + 1]; bar(g, INK, x + u[j + 1][0] * w, y + u[j + 1][1] * w, x + mix(u[j + 1][0], n[0], 0.86) * w, y + mix(u[j + 1][1], n[1], 0.86) * w, 1.4); } }
      U.fx(g);
    }
    // FACE: what you would see of him. He goes up, small, and comes down over all of the picture; what flies up lands on him
    function face(g, h) {
      var H = X.H = h, q = M.min(1, lift), k = mix(1.62, 0.62, q), x = 90 + side * mix(17, -16, q) + shiver(1) * 6, y = H * mix(0.4, 0.3, q), i, n, c = by === 'p' ? Q.wood[3] : INK, e = by === 'p' ? INK : PAPER, v = own(hand(by, 1, v3()), 'r').get(0), hx, hy, ex, ey, sx, sy, w, f = from > lift + 0.1;
      if (flash > 0) S.burst(g, x, H * 0.7, X.hits % 2, X.hits % 3); else { S.page(g, 'pit'); g.fillStyle = hex[DARK]; g.fillRect(-14, -14, 208, H + 28); focus(g, INK, x, y, 96, 30, 0.06); focus(g, RED, x, y, 150, 12, 0.02); }
      bust(g, x, y, k, side * mix(0.24, -0.16, q), 1, 330); if (f) for (i = 0; i < 12; i++) { n = noise(i + X.hits * 3); bar(g, i % 3 ? INK : WHITE, 180 * n, H * 0.05 + 70 * noise(i * 3), 90 + (180 * n - 90) * 1.4, H * 0.5 + 100 * noise(i * 5), 3); }
      w = mix(56, 34, q); hy = H * mix(1.06, 0.68, q) + 4; hx = 90 - side * mix(12, -8, q); for (n = 0; n < 2; n++) { sx = on === 'p' ? n ? Q.wood[3] : INK : n ? INK : PAPER; limb(g, sx, hx, hy, w - n * 3, hx, hy + 60, w * 1.1 - n * 3); limb(g, sx, hx, hy + 70, w * 1.4 - n * 3, hx, H + 60, w * 1.8 - n * 3); } for (i = 0; i < 9; i++) bar(g, on === 'p' ? i % 3 ? INK : Q.wood[5] : G1, hx + (i - 4) * w * 0.1, hy - w * 0.55, hx + (i - 4) * w * 0.24, hy + w * (0.3 + 0.5 * noise(i)), 2.4);
      for (i = -1; i < 2; i += 2) { sx = x + i * 100 * k; sy = y + 50 * k; ex = 90 + i * mix(112, 78, q); ey = H * mix(0.86, 0.74, q); hx = 90 + i * mix(62, 37, q) - side * mix(12, -8, q); hy = H * mix(1.03, 0.68, q) - i * side * 9; w = mix(38, 19, q); for (n = 0; n < 2; n++) { limb(g, n ? c : e, sx, sy, w + 2 - n * 2, ex, ey, w * 0.85 + 2 - n * 2); limb(g, n ? c : e, ex, ey, w * 0.85 + 2 - n * 2, hx, hy, w * 0.6 + 2 - n * 2); } if (by === 'r') for (n = 0; n < 4; n++) bar(g, n % 2 ? DARK : RED, mix(hx, ex, 0.4 + n * 0.07) - w * 0.6, mix(hy, ey, 0.4 + n * 0.07) - 5, mix(hx, ex, 0.4 + n * 0.07) + w * 0.6, mix(hy, ey, 0.4 + n * 0.07) + 5, 4); turn(g, hx, hy, i * mix(0.5, 0.2, q), -i * mix(2.5, 1.2, q), mix(2.5, 1.2, q), function () { g.drawImage(v, -40, -32); }); }
      if (by === 'r') scarf(g, x - 58 * k, y + 74 * k, X.t * 2, 170); breaths(g, WHITE); U.fx(g);
    }
    // what a room gets to draw with (hunt_brutal_rooms.js)
    var TT = { U: U, S: S, st: st, sfx: sfx, limb: limb, plate: plate, cracks: cracks, turn: turn, cx: CX - 8 };
    function sync(g, H, y) { TT.g = g; TT.H = H; TT.y = y; TT.n = X.hits; TT.k = cr; TT.j = jump; TT.f = flash; TT.t = X.t; TT.big = big; TT.c = crater; TT.on = on; return TT; }
    // what every other way to hit him shares with the blow on the ground: the count, the sound, the jump of all that is loose
    X.land = function (w, b, how) {
      X.hits++; X.seen++; flash = 1; big = b; side = -side; cr = M.min(1, cr + X.step); jump = 0.35 + 0.75 * w; rage = 0; sync(TT.g, X.H, gy()); TT.w = w;
      sfx('h_face', how === 'boot' ? 0.7 : 0.95 + 0.2 * noise(X.hits) - 0.25 * w, 0.8 + 0.3 * w, { w: 0.45 + 0.5 * w, pan: (noise(X.hits + 5) - 0.5) * 0.3 }); if (b) { sfx('h_slam', 0.7, 0.9); sfx('h_crack', 0.8, 0.8); } if (SK && SK.hit && how !== 'fist') SK.hit(TT, CX - 10, gy(), X.hits, how === 'boot'); U.quake(5 + 11 * w); buzz(b ? [40, 20, 40] : [18]);
    };
    X.calm = function (dt) { settle(dt || 0); }; X.dark = function () { flash = 0; }; X.sync = sync; X.set = function (l, b, n) { lift = l; body = b; nod = n; grip = 1; }; X.angry = function (v) { rage = v; };
    X.kit = { U: U, TT: TT, K: K, sfx: sfx, sleeve: sleeve, S: S, SK: SK, by: by, on: on, limb: limb, plate: plate, turn: turn, shiver: shiver, focus: focus, puff: puff, breaths: breaths, splats: splats, scarf: scarf, v3: v3, bust: bust, CX: CX, gy: gy };
    var PIC = { near: near, wide: wide, under: under, face: face, hate: hate };
    X.show = function (n) { if (page === n) return; page = n; U.wipe(); steam.length = 0; from = 0; U.paint(PIC[n]); };
    X.growl = function (w, v, sec) { sfx('h_rage', by === 'r' ? 0.9 : 1.6, (by === 'r' ? 0.62 : 0.42) * (v || 1), { w: w, sec: sec }); };
    function settle(dt) { jump *= M.max(0, 1 - 11 * dt); zoom += (1.06 + 0.1 * cr - zoom) * M.min(1, 7 * dt); roll *= M.max(0, 1 - 8 * dt); }

    // ONE blow. All of him goes up with it, hangs there, and comes down. sec: from one to the next; w 0..1 how heavy; high: how far up
    X.blow = function* (sec, w, high, kind) {
      var slow = sec > 0.3, dn = slow ? 0.05 : M.min(0.05, sec * 0.36), up = slow ? sec * 0.66 - dn : sec * 0.5, rest = M.max(0.001, sec - up - dn), y, b = w > 0.8, l0 = lift, b0 = body, n0 = nod, m; high = high || 1; side = -side; from = 0;
      if (slow && X.hits) sfx('h_peel', 1, 0.7); if (slow) X.growl(b ? 0.9 : 0.5, b ? 1 : 0.8, up - 0.05); else if (X.hits % 3 === 0) X.growl(0.4, 0.75);
      yield* U.run(up, function (u, dt) { m = out(M.min(1, u / 0.72)); settle(dt || 0); lift = mix(l0, high, m); body = mix(b0, high > 0.7 ? 1.15 + (high - 1) * 0.6 : 0.35 + high, out(M.min(1, u / 0.6))); nod = mix(n0, -0.5, m); sq = 0; rage = slow ? 0.25 + 0.75 * M.max(0, u - 0.55) / 0.45 : 0.25; if (slow) zoom = mix(zoom, 0.93, 0.14); hop = kind === 'leap' ? out(M.max(0, (u - 0.35) / 0.65)) : 0; if (kind === 'twist') { sway = side * 24 * m; twist = side * 0.7 * m; } });
      from = lift; rage = 0; if (slow) { sfx('whoosh_f', 0.6, 0.8); if (page === 'near') { m = headAt(0.9); puff(m[0] - 30, m[1] - 60, -50, 26, 15); } }
      yield* U.run(dn, function (u) { lift = high * (1 - u * u * u); body = mix(1.1, -0.1, u); nod = mix(-0.5, 1, u); hop *= 1 - u; sway *= 1 - u; twist *= 1 - u; }); hop = sway = twist = 0; lift = 0; body = -0.12; nod = 1; sq = 1; X.hits++; X.seen++; flash = 1; big = b; cr = M.min(1, cr + X.step); dep = M.min(1, dep + X.step * 1.1); jump = 0.35 + 0.75 * w; claw = X.hits > 30 ? 0 : 1; y = page === 'near' ? gy() : page === 'wide' ? X.H * 0.62 : page === 'face' ? X.H : X.H * 0.45;
      zoom = page === 'near' ? 1.12 + 0.24 * w + 0.08 * cr : zoom; roll = side * (0.015 + 0.04 * w);
      sfx('h_face', page === 'under' ? 0.5 : 0.86 + 0.2 * noise(X.hits) - 0.2 * w, 0.8 + 0.3 * w, { w: 0.5 + 0.5 * w, pan: (noise(X.hits + 5) - 0.5) * 0.3 }); if (SK) { TT.big = b; TT.w = w; TT.k = cr; if (b) sfx('h_slam', 0.6, 1); if (SK.hit) SK.hit(TT, CX - 10, gy(), X.hits, page === 'near'); } else { if (X.hits % 4 === 0 || b) sfx('h_crack', 0.8, 0.5 + 0.4 * w); if (b) { sfx('h_slam', 0.6, 1); sfx('h_stone', 0.8, 0.7); } }
      U.quake(page === 'face' ? 5 + 5 * w : 5 + 12 * w); buzz(b ? [50, 20, 50] : [18]);
      if (page === 'near') { blood(CX - 16, gy() + 4, b ? 10 : 3, 26); U.spill(CX - 22, gy() - 4, b ? 16 : 6, RED, -PI * 0.8, 190 + 130 * w); if (!SK || SK.breaks) U.spill(CX, gy(), b ? 22 : 9, INK, -PI / 2, 160 + 190 * w); U.spill(CX + 10, gy(), b ? 8 : 3, G2, -PI * 0.42, 190 + 120 * w); U.pop(CX - 14, gy() + 2, 34 + 46 * w, RED); }
      else if (page === 'wide') { U.spill(90 - 16 * z, y, 10, INK, -PI / 2, 250); U.pop(90 - 15 * z, y, 26 * z, RED); } else if (page === 'face') { U.spill(90 + (noise(X.hits) - 0.5) * 90, X.H * 0.78, 10, RED, -PI / 2, 330); if (X.hits % 2) puff(90 + side * 12, X.H * 0.52, side * 40, 60, 30); } else U.spill(90, y, 5, INK, PI / 2, 60, 260);
      yield* U.run(0.017); from = 0; if (b || sec > 0.17) { yield* U.run(0.017); K.hold(b ? 0.14 : slow ? 0.09 : 0.03); yield* U.run(0.017); } flash = 0;
      // it is thrown back by the stone, and he leans on it
      if (rest < 0.03) { settle(0.03); return; } yield* U.run(M.max(0.001, rest - 0.034), function (u, dt) { settle(dt || 0); sq = 1 - out(M.min(1, u * 2.4)); lift = slow ? 0.13 * w * M.sin(PI * M.min(1, u * 2.2)) : 0; body = -0.12 + 0.1 * u; nod = 1 - 0.3 * u; sway = slow ? shiver(8) * 4 * (1 - u) : 0; }); sway = 0;
    };
    // face to face. It is not enough for him that it hurts
    X.hate = function* (sec) {
      X.show('hate'); flash = 0; pull = 0; rage = 0.4; sfx('h_grip', 0.7, 1); X.growl(1, 1.2); U.quake(7); buzz([30, 30, 30]); var n = 0;
      yield* U.run(0.13, function (u) { pull = 0.75 * out(u); rage = 0.4 + 0.6 * u; }); yield* U.run(sec, function (u) { pull = 0.75 + 0.25 * u + 0.09 * M.sin(u * sec * 38); rage = 1 - 0.35 * u * u; if (u * sec > n * 0.16) { n++; puff(92 + shiver(n) * 20, X.H * 0.5, -46 - 30 * noise(n), 50, 30); U.quake(3.5); if (n % 2) sfx('h_grip', 1.2, 0.35); } });
      rage = 0; X.show('near'); lift = 0.75; body = 0.8; nod = -0.4;
    };
    // along the road with it
    X.grind = function* (sec) {
      X.show('near'); flash = 0; var l0 = lift, n = 0; yield* U.run(0.07, function (u) { lift = l0 * (1 - u * u); body = mix(0.8, 0, u); nod = 0.6; }); lift = 0; sfx('h_face', 0.8, 0.9, { w: 0.7 }); sfx('h_drag', 0.6, 1.5, { near: 3, sec: sec }); X.growl(0.95, 1); jump = 0.6; U.quake(8); buzz([sec * 1000 | 0]);
      yield* U.run(sec, function (u, dt) { var t = u * sec * 15, i = M.sin(t); settle(dt * 0.4); drag = M.abs(M.cos(t)); sway = 27 * i - 6 + 3 * shiver(8); furrow = M.min(60, furrow + 260 * dt); body = 0.16 - 0.26 * i; nod = 0.9; sq = 0.3 + 0.25 * drag; jump = M.max(jump, 0.2 + 0.2 * drag); zoom = 1.2; rage = 0.3; if (u * sec > n * 0.05) { n++; U.spill(CX - 14 + sway, gy() + 2, 3, n % 2 ? RED : INK, M.cos(t) > 0 ? -PI * 0.14 : -PI * 0.86, 230); U.spill(CX - 10 + sway, gy() + 2, 2, G2, M.cos(t) > 0 ? -PI * 0.2 : -PI * 0.8, 260); if (n % 4 === 0) { sfx('h_peel', 0.7 + 0.3 * noise(n), 0.9); U.quake(4); } } });
      rage = 0; sq = 0; sway = 0; drag = 0;
    };
    // it stops. He lifts the head and looks at it, and all that is heard is him
    X.hold = function* (sec) {
      X.show('near'); flash = 0; var l0 = lift, b0 = body, n = 0, k = 0; sfx('h_peel', 0.8, 1); sfx('h_ring', 1, 0.8); sfx('h_hush', 1, 0.7, { sec: M.min(0.5, sec) }); yield* U.run(0.24, function (u) { lift = mix(l0, 0.62, out(u)); body = mix(b0, 0.3, out(u)); nod = mix(1, 0.2, u); sq = 0; });
      yield* U.run(sec, function (u, dt) { settle(dt || 0); var t = u * sec; heave = 2.6 * M.sin(t * 15); sway = shiver(8) * (2 + 7 * u); nod = 0.2 + 0.7 * out(M.min(1, u * 2)); rage = 0.2 + 0.8 * u; lift = 0.62 + 0.2 * u * u; pool = M.min(1, pool + 0.004); if (t > k * 0.55 + 0.1) { k++; sfx('h_breath', 0.75, 1.3, { left: 0 }); var p = headAt(0.62); puff(p[0] - 12, p[1] - 42, -34, 40, 20); X.growl(0.5, 0.8); } if (t > n * 0.32 + 0.15) { n++; U.spill(CX - 2, gy() - 58, 1, RED, PI / 2, 14, 420); sfx('h_drop', 1 + 0.1 * (n % 3), 0.5); } }); heave = 0; rage = 0; sway = 0;
    };
    X.ruin = function* (sec) { crater = 0.01; TT.c = 0.01; sfx('h_boom', 0.7, 1); if (SK && SK.end) SK.end(TT, CX - 10, gy(), X.hits); yield* U.run(sec, function (u, dt) { settle(dt || 0); crater = out(u); }); crater = 1; };
    X.take = function* () { X.show('near'); lift = 0.1; grip = 0; body = 0.9; nod = -0.3; X.growl(0.6, 0.9); sfx('h_air', 0.6, 1); yield* U.run(0.13, function (u) { grip = u * u; body = mix(0.9, 0.05, u); nod = mix(-0.3, 0.9, u); }); grip = 1; jump = 0.4; zoom = 1.22; sfx('h_grip', 0.7, 1); sfx('h_land', 0.8, 0.8); U.quake(8); buzz([25]); yield* U.run(0.16, function (u, dt) { settle(dt || 0); lift = 0.1 * (1 - out(u)); rage = 0.4 * u; }); };
    X.both = function (v) { two = v ? 1 : 0; };
    X.far = function (a, b, u) { z = mix(a, b, u); far = u; };
    X.end = function* (road) {      // the ground gives. Then he throws the head away, like something that is of no more use
      crater = 0.01; sfx('h_boom', 0.7, 1); if (SK) { TT.c = 0.01; if (SK.end) SK.end(TT, CX - 10, gy(), X.hits); } else sfx('h_tower', 0.9, 0.7); if (road && !SK) { X.show('wide'); hue = 1; lift = 0; X.far(2.2, 2.2, 0); U.quake(16); K.hold(0.1); yield* U.run(0.95, function (u) { crater = out(M.min(1, u * 3)); X.far(2.2, 0.5, u * u * (3 - 2 * u)); cr = 1; }); hue = 0; }
      else { X.show('near'); yield* U.run(0.45, function (u) { crater = out(u); }); }
      X.show('near'); two = 0; crater = 1; lift = 0; body = 0; nod = 0.8; zoom = 1.1; sfx('h_ring', 0.9, 0.7); sfx('h_breath', 0.7, 1.3, { left: 0 }); yield* U.run(SK ? 0.25 : 0.5, function (u) { heave = 2 * M.sin(u * 7); pool = M.min(1, pool + 0.012); rage = 0.15; });
      sfx('h_land', 0.7, 0.8); U.quake(4); jump = 0.3; yield* U.run(0.1, function (u) { sq = 1 - u; nod = 1; }); rage = 0; yield* U.run(0.5, function (u, dt) { settle(dt || 0); grip = 1 - out(u); body = out(u); nod = 0.8 * (1 - u); heave = 1.5 * M.sin(u * 8); pool = M.min(1, pool + 0.012); }); heave = 0; yield* U.run(SK ? 0.08 : 0.25);
    };
    X.wideOk = function () { return !SK && st.r.who === 'k8' || st.r.who === 'k8b'; };
    X.pic = PIC; if (B.ways) B.ways(st, X, U, TT, o); X.st = st; return X;
  }

  // How the blows are shared out: [picture, how many, seconds from one to the next: at first, at last]. hate, grind, hold: what is between them, [name, seconds]
  function plan(n, slow, wide) {      // what does not come out even goes to the picture with his whole weight in it
    var l = share(n, slow, wide).filter(function (q) { return PICS[q[0]] ? q[1] > 0 : true; }), c = 0, m = null; l.forEach(function (q) { if (PICS[q[0]]) { c += q[1]; if (q[0] === 'near' && !q[4] && (!m || q[1] > m[1])) m = q; } });
    if (m) m[1] += n - c; return l.filter(function (q) { return !PICS[q[0]] || q[1] > 0; });
  }
  var PICS = { near: 1, face: 1, wide: 1, under: 1, last: 1 };
  function share(n, slow, wide) {
    var l = [], k; if (slow) { if (n > 3) l.push(['hate', 0.7]); l.push(['near', 1, 0.95, 0.95], ['hold', 0.7]); if (n > 3) l.push(['near', M.min(3, n - 2), 0.62, 0.8], ['grind', 0.8]); if (n > 6) l.push(['face', M.min(5, n - 5), 0.62, 0.5]); if (n > 11) l.push(['under', n - 11, 0.5, 0.36]); if (n > 1) l.push(['hold', 1], ['last', 1, 1, 1]); return l; }
    if (n < 4) return n > 1 ? [['near', n - 1, 0.5, 0.44], ['last', 1, 0.8, 0.8]] : [['last', 1, 0.8, 0.8]];
    if (n < 8) return [['near', 2, 0.55, 0.44], ['near', n - 3, 0.2, 0.15], ['hate', 0.5], ['last', 1, 0.75, 0.75]];
    if (n < 20) { l.push(['near', 2, 0.55, 0.46], ['near', 3, 0.22, 0.15], ['hate', 0.55], ['face', n - 7, 0.2, 0.15], ['both'], ['near', 1, 0.5, 0.5, 'leap'], ['last', 1, 0.85, 0.85]); return l; }
    k = n - (n > 40 ? 20 : 13); var w = wide && n > 30 ? 7 : 0, d = n > 30 ? 3 : 0, f = M.round((k - w - d) * 0.6);
    l.push(['near', 1, 0.62, 0.62], ['near', 1, 0.55, 0.55, 'twist'], ['near', 1, 0.6, 0.6, 'leap'], ['hate', 0.7], ['near', 6, 0.27, 0.14], ['face', f, 0.24, 0.15], ['grind', 0.86]); if (w) l.push(['wide', w, 0.2, 0.13]); l.push(['near', k - w - d - f, 0.15, 0.09], ['under', d, 0.3, 0.24]);
    if (n > 40) l.push(['both'], ['near', 2, 0.42, 0.46, 'leap'], ['one'], ['near', 6, 0.2, 0.11]); l.push(['hold', n > 30 ? 0.75 : 0.55], ['hate', 0.36]); if (n > 40) l.push(['near', 1, 0.55, 0.55, 'twist']); l.push(['both'], ['near', 1, 0.66, 0.66, 'leap'], ['last', 1, 1, 1]); return l;
  }
  B.plan = plan; B.make = make; B.art = { head: head, hand: hand, above: above, mass: mass, own: own, noise: noise, clamp: clamp, mix: mix, out: out };
  var UNEVEN = [1, 0.72, 1.3, 0.66, 0.85, 1.5, 0.6, 0.95, 0.7, 1.35, 0.8];      // nobody who hates keeps time
  B.run = function* (st, o) {
    o = o || {}; var X = make(st, o), l = plan(o.n || 50, o.slow, X.wideOk()).map(function (q) { return q[0] === 'under' && (o.by !== 'p' || o.skin && !o.skin.glass) ? ['near', q[1], q[2] * 0.7, q[3] * 0.7] : q; }),      // from inside the stone only his mask can be read, not your hood
      i, j, q, u, s, h, n = o.n || 50, own = X.strike && o.way; X.step = 0.92 / n;
    try {
      if (own && B.scene && o.way !== 'fist') {      // a room that has its own way
        l = B.scene(o.way, n, o.slow); X.at(); for (i = 0; i < l.length; i++) {
          q = l[i]; if (q[0] === 'wait') yield* X.wait(q[1]); else if (q[0] === 'hate') yield* X.hate(q[1]); else if (q[0] === 'last') yield* X.finish(o.way);
          else for (X.at(), j = 0; j < q[1]; j++) { s = mix(q[2], q[3], q[1] > 1 ? j / (q[1] - 1) : 0); if (s <= 0.3) s = M.max(0.11, s * UNEVEN[X.hits % UNEVEN.length]); if (q[0] === 'near') { X.show('near'); yield* X.blow(s, 0.8, 1); } else yield* X.strike(q[0], s, s > 0.4 ? 0.85 : clamp(0.4 + s * 1.3, 0.45, 0.75)); }
        }
        B.last = X.hits; return;
      }
      yield* X.take();
      for (i = 0; i < l.length; i++) {
        q = l[i]; if (q[0] === 'both' || q[0] === 'one') { X.both(q[0] === 'both'); continue; } if (q[0] === 'hold' || q[0] === 'hate' || q[0] === 'grind') { yield* X[q[0]](q[1]); if (q[0] !== 'hold') X.both(0); continue; }
        if (q[0] === 'last') { X.show('near'); yield* X.blow(q[2], 1, 1.35, 'leap'); if (o.end !== false) yield* X.end(X.wideOk() && n > 30); else yield* st.beat.pen.run(0.45); continue; }
        if (own && (q[0] === 'face' || n < 8 && i === (n < 4 ? 0 : 1))) { X.at(); for (j = 0; j < q[1]; j++) { s = mix(q[2], q[3], q[1] > 1 ? j / (q[1] - 1) : 0); if (s <= 0.3) s = M.max(0.13, s * UNEVEN[X.hits % UNEVEN.length]); yield* X.strike(o.way, s, s > 0.4 ? 0.85 : clamp(0.4 + s * 1.3, 0.45, 0.75)); } continue; }      // the room's own way
        X.show(q[0]); for (j = 0; j < q[1]; j++) { u = q[1] > 1 ? j / (q[1] - 1) : 0; if (q[0] === 'wide') X.far(3, 2, u); s = mix(q[2], q[3], u); if (s <= 0.3) s *= UNEVEN[X.hits % UNEVEN.length]; h = q[0] === 'near' ? s > 0.4 ? 1 : 0.5 + s : q[0] === 'under' ? 1 : 0.85; yield* X.blow(s, s > 0.4 ? q[0] === 'near' && s > 0.6 ? 0.9 : 0.75 : clamp(0.3 + s * 1.3, 0.35, 0.7), h, q[4]); }
      }
      B.last = X.hits;
    } finally { st.beat.pen.gone(); }
  };

  // ---------------------------------------------------------------- the Hunt's beating
  R.Beat7 = R.Beat7 || {}; R.Beat7.more = R.Beat7.more || {};
  R.Beat7.more[6] = function (st, U) {
    return function* (c) {
      var V = st.r, P = st.p, w = V.who, b = R.Art.bareYou7, f, k; yield* U.begin(c);
      try { if (w === 'k8') V.who = 'k8b'; R.Art.bareYou7 = true; f = st.opts && st.opts.swap ? 'p' : 'r'; k = B.ground ? B.ground((R.Scenes.hfight && R.Scenes.hfight.def || {}).id, f) : 'ground'; if (k === 'ground') yield* B.run(st, { n: c.short ? 14 : 50, by: f }); else yield* B.room(st, k, { n: 12, by: f }); } finally { V.who = w; R.Art.bareYou7 = b; }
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
  // A room's machine does not need fifty turns: it gets faster, the eye jumps, and it is over. Only the Hunt's ground counts to fifty
  B.turns = function (n) { return n < 8 ? n : M.round(8 + (n - 11) * 0.3); };
  // One break, one ending. The room's own scene of the same deed is not played after it a second time: it runs behind the last picture of the break, fast and without a sound,
  // and what you see next is only what it leaves behind, with you in it.
  var ONE = /^(nave|kiln|scales|quarry|oath|bell|moon|ice)$/, SKIM = 14, behind = null;
  function skims() { return behind && R.Engine.sceneName === 'nfight' && R.Scenes.nfight.stage === behind; }
  function quiet(o, f) { var was = o && o[f]; if (typeof was === 'function') o[f] = function () { if (!skims()) return was.apply(this, arguments); }; }
  B.act = function* (S, d) {
    var E = R.Engine, sc = R.Scenes.nfight, pic = S.last, h, t0 = E.real, t = 0, dt; if (d !== 'break' || !S.broke || !pic) { yield* R.NightSets.act(S, d); return; }
    if (!B.hushed) { B.hushed = true; ['sfx', 'music', 'sour', 'duck'].forEach(function (f) { quiet(R.Audio, f); }); quiet(E, 'hitStop'); quiet(E, 'buzz'); }
    S.broke = false; S.last = null; behind = S; sc.cover = function (g) { S.draw(g); if (E.under) E.under = null; g.drawImage(pic, 0, 0); };
    h = E.co(function () { return R.NightSets.act(S, d); });
    while (!h.done || t < 0.7) { dt = E.real - t0 - t; t += dt; if (t > 6) break; E.timeScale = h.done ? 1 : M.max(1, M.min(SKIM, 0.24 / M.max(0.004, dt || 0.0167))); yield 0; }
    E.timeScale = 1; behind = null; sc.cover = null; try { R.Audio.sfx('big_bell', 0.42, 0.9); R.Audio.sfx('land', 0.4, 0.8); R.Audio.music('bonfire', 2); } catch (e) { /* silent */ } S.kit.shake(3); yield 1.1;
  };
  // tapped(): a wish to go past it. The music of the room stops for it: only the stone is heard
  // The room again: he lies where you have left him, and gets up on his knees for what is still to come
  B.left = function* (S, n) {
    var k = S.kit, V = S.V; if (!V || n < 2) return; k.halt(V); k.play(V, 'death', 0.06); yield 0.45 + 0.05 * M.min(8, n); k.play(V, 'kneel', 0.5); try { R.Audio.sfx('h_land', 0.9, 0.4); } catch (e) { /* silent */ } yield 0.55;
  };
  B.deed = function* (S, d, tapped) {
    var rm, o = B.blows(d), st = S.st, sk = B.rooms && B.rooms[(S.name || 'nave').replace(/^[fn]_/, '')] || null, E = R.Engine, it, r, w = 0, t = 0, t0, s = st && st.beat; if (!o.n || !s || !s.pen || S.name === 'f_cruel' || !R.HuntSheets) return;      // the Cruel has no head to hold
    S.broke = false; if (tapped) tapped(); rm = (S.name || 'nave').replace(/^[fn]_/, ''); it = B.hasRoom && B.hasRoom(rm) ? B.room(st, rm, { n: B.turns(o.n), slow: o.slow, skin: sk && sk() }) : B.run(st, { n: o.n, by: 'p', slow: o.slow, end: o.n > 5, skin: sk && sk(), way: sk && B.way && (B.way(S) || [])[0], thing: sk && B.way && (B.way(S) || [])[2] }); st.long = true; try { R.Audio.music(null, 0.25); R.Audio.pummel(true); } catch (e) { /* silent */ }
    try {
      for (;;) { r = it.next(); if (r.done) { if (d === 'break' && ONE.test(rm)) S.broke = true; else yield* B.left(S, o.n); break; } w += +r.value > 0 ? +r.value : 0.001; while (w > 0) { t0 = E.time; yield 0; w -= E.time - t0; t += E.time - t0; if (tapped && tapped() && t > 0.8) { if (d === 'break' && ONE.test(rm)) S.broke = true; return; } } }
    } finally { if (S.broke) { try { S.last = E.snapshot(1); } catch (e) { S.last = null; } } it.return(); st.long = false; E.timeScale = 1; try { R.Audio.pummel(false); R.Audio.music('bonfire', 2); } catch (e) { /* silent */ } }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
