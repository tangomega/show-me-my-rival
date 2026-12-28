// SHOW ME MY RIVAL 2.0 - the fortress as a place (R.Headland): everything that stands behind, on and before its wall. night_path.js walks through it.
// A headland over the sea: the road comes in at the left halfway up, the last tower is at the right end and can be seen from nearly everywhere.
// Five bands by height, each with its own ink, torn into each other: snowy roofs, battlements, the halls at the gate, the cellars, rock and black water.
//   F.make(P)                    the wall for this seed (kept until another seed comes)
//   F.sky / F.keep               the far things, each moving slower than the wall     F.fore   the few black things near the eye
//   F.tile(v, i, j, now)         one piece of the wall in one laying (0..2)
//   F.house(n, how, v)           the building of one room, FW x FH, its window at FX, FY. how: 'door', 'near', 'shut', 'gone', or 1..3 for what you did there
//   F.live(..)                   what moves on a building: smoke, flags, water, weights
// Moonlight falls from the upper left: left edges are light, right ones black. One pixel size, no soft edge anywhere.
(function (R) {
  'use strict';
  var S = R.Soot, M = Math, G = R.Grit, A = R.Path, H1 = G.h, F = R.Headland = {};
  var CW = F.CW = 76, RH = F.RH = 48, X0 = F.X0 = 118, Y0 = F.Y0 = 372, WW = F.WW = 42, WH = F.WH = 40, W = F.W = 716, H = F.H = 710, TS = F.TS = 96, LX = F.LX = X0 + 6 * CW + 22, SEA = H - 54;
  var FW = F.FW = 92, FH = F.FH = 160, FX = F.FX = 25, FY = F.FY = 104, INK = 'petrol', BAND = [INK, INK, INK, INK, INK], MODE = (/abs=(\d)/.exec((globalThis.location || {}).search || '') || [0, '2'])[1] | 0, EDGE = [Y0 - 128, Y0 - 34, Y0 + 88, Y0 + 176], W1 = { key: null, tiles: {} };
  // ONE BLACK SHAPE: what is built is ink; only the edge the moon touches is not. wall and houses, from the tone they are built in to the tone they are laid in
  var LUT = { wall: [[0, 0, 0, 0, 1, 2, 3], [0, 0, 0, 1, 3, 4, 5]][MODE - 1], door: [[0, 0, 0, 1, 3, 4, 5], [0, 0, 1, 2, 4, 5, 6]][MODE - 1], near: [[0, 0, 0, 0, 1, 2, 2], [0, 0, 0, 1, 2, 3, 4]][MODE - 1] };
  function black(s, m) { for (var i = 0; i < s.a.length; i++) if (s.a[i] > 0) s.a[i] = m[s.a[i]]; return s; }
  F.wx = function (n) { return X0 + (n.s - 1) * CW + M.round((H1(n.s, n.r + 9, 71) - 0.5) * 9); }; F.wy = function (n) { return Y0 + n.r * RH + M.round((H1(n.s, n.r + 9, 72) - 0.5) * 15); };      // nobody built this with a ruler
  F.ly = function (z) { return Y0 - 14 + (z - 1) * 4 * RH; };      // the last tower has three doors: 0 at the peak, 1 between, 2 at the bottom
  F.gate = [74, Y0 + WH];
  // Places no path leads to yet, where a hidden way can begin or end; x, y on the wall. Whoever builds one draws it there
  F.SPOTS = { crown: [LX + 26, F.ly(0) - 62], falls: [56, Y0 + 190], channel: [330, Y0 + 72], sea: [380, SEA], arches: [16, Y0 + 90] };
  function rgb(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  function band(x, y) { var i, d = (S.big1(x, y, 17, 31) - 0.5) * 46 + (S.st(x, y) - 0.5) * 26; for (i = 0; i < 4; i++) if (y + d < EDGE[i]) return i; return 4; }
  F.band = function (y) { for (var i = 0; i < 4; i++) if (y < EDGE[i]) return i; return 4; };
  F.ink = function (y) { return BAND[F.band(y)]; };
  // a sheet of tones printed with an ink that depends on the place
  function print(a, w, h, f) { var c = document.createElement('canvas'), g, d, u, i, q = {}, n, x; c.width = w; c.height = h; g = c.getContext('2d'); d = g.createImageData(w, h); u = new Uint32Array(d.data.buffer); for (i = 0; i < a.length; i++) if (a[i] >= 0) { x = i % w; n = f(x, (i - x) / w); (q[n] || (q[n] = G.ink(n).map(rgb))); u[i] = q[n][a[i]]; } g.putImageData(d, 0, 0); return c; }

  // Laid with a brush that is less dry than that of the rooms: so many small things would drown in its strokes
  function lay(p, v, o) { var s, i, x, y, t, q, u = o.part || [0, 0]; o.dry = false; s = p.ink(v, o); for (i = 0; i < s.a.length; i++) { t = s.a[i]; if (t < 1) continue; x = i % s.w; y = (i - x) / s.w; q = S.st(x + u[0] + v * 17, y + u[1] + v * 29); if (q > 0.9 && t < 6) s.a[i] = t + 1; else if (q < 0.13) s.a[i] = t - 1; } return s; }

  // ------------------------------------------------------------------ the mason's kit: a plate seen from the corner of the window. t: the tone of the wall, light edges two steps up, shadow one down
  function kit(p, ox, oy, z) {
    var K = { p: p, z: z || 0 }; function up(t, n) { return M.max(0, M.min(6, t + n)); }
    K.r = function (x, y, w, h, t) { p.rect(ox + x, oy + y, w, h, t); return K; }; K.q = function (q, t) { p.poly(q.map(function (v, i) { return v + (i & 1 ? oy : ox); }), t); return K; };
    K.d = function (x, y, r, t, ry) { p.disc(ox + x, oy + y, r, t, ry); return K; }; K.l = function (a, b, c, d, t, th, th1) { p.line(ox + a, oy + b, ox + c, oy + d, t, th, th1); return K; }; K.a = function (x, y, hw, s, t, r) { p.arch(ox + x, oy + y, hw, s, t, r); return K; };
    // a wall with its light edge, its shadow side and some of its stones
    K.wall = function (x, y, w, h, t) {
      var i, j, q; K.r(x, y, w, h, t); for (j = 5; j < h - 1; j += 6) for (i = 3 + (j * 5) % 7; i < w - 7; i += 8 + (i * 3 + j) % 5) { q = H1(x + i, y + j + K.z, 17); if (q > 0.7) K.r(x + i, y + j, 4 + q * 4, 1, t - 1); else if (q < 0.2) K.r(x + i, y + j - 2, 4, 2, t + 1); }
      K.r(x + w - M.min(5, w * 0.2), y, M.min(5, w * 0.2), h, up(t, -1)); K.r(x + w - 1, y, 1, h, 0); K.r(x, y, 2, h, up(t, 2)); return K.r(x, y, w, 1, up(t, 1));
    };
    K.roof = function (x, y, w, h, t) { var c = x + w * 0.5, i; K.q([x - 3, y, c, y - h, x + w + 3, y], up(t, -1)); K.q([x - 3, y, c, y - h, c + 1, y], up(t, 1)); for (i = 4; i < h; i += 5) K.l(c - (w * 0.5 + 3) * i / h, y - h + i, c, y - h + i + 1, t, 1); K.l(x - 3, y, c, y - h, up(t, 3), 1); return K.r(x - 4, y, w + 8, 2, 0); };
    K.cone = function (x, y, w, h, t) { K.roof(x, y, w, h, t); return K.r(x + w * 0.5 - 0.5, y - h - 7, 1, 8, up(t, 1)); };
    K.dome = function (c, y, rx, ry, t) { var i, w; for (i = 0; i < ry; i++) { w = rx * M.sqrt(1 - M.pow((i + 0.5) / ry, 2)); K.r(c - w, y - i - 1, w * 2, 1, up(t, -1)); K.r(c - w, y - i - 1, w * 1.25, 1, t); K.r(c - w, y - i - 1, M.max(2, w * 0.5), 1, up(t, 2)); [-0.5, 0, 0.5].forEach(function (k) { K.r(c + w * k, y - i - 1, 1, 1, up(t, -1)); }); } return K.r(c - rx - 2, y, rx * 2 + 4, 2, 0); };
    K.teeth = function (x, y, w, t) { for (var i = 0; i < w - 2; i += 8) { K.r(x + i, y - 5, 5, 5, t); K.r(x + i, y - 5, 1, 5, up(t, 2)); } return K.r(x - 1, y, w + 2, 2, up(t, 1)); };
    K.slit = function (x, y, h, on) { K.r(x - 1, y - 1, 4, h + 2, 0); if (on !== false) K.r(x, y, 2, h, 6); return K; };
    K.col = function (x, y, h, t) { K.r(x, y, 5, h, t); K.r(x, y, 2, h, up(t, 2)); K.r(x + 4, y, 1, h, 0); K.r(x - 1, y - 2, 7, 2, up(t, 1)); return K.r(x - 1, y + h - 2, 7, 2, up(t, 1)); };
    K.prop = function (x, y, h, d, t) { K.q([x, y, x + 3 * d, y, x + 9 * d, y + h, x, y + h], t); return K.l(d < 0 ? x + 3 * d : x + 3 * d, y, x + 9 * d, y + h, d < 0 ? up(t, 2) : 0, 1); };
    // the mouldings round the window: 'a' pointed, 'r' square, 'o' round
    K.frame = function (k, t) { if (k === 'a') { K.a(21, 40, 23, 17, 0, 25); K.a(21, 40, 22, 17, t, 24); K.a(21, 40, 20, 17, 0, 22); } else if (k === 'o') K.d(21, 21, 23, t).d(21, 21, 20.5, 0); else K.r(-3, -1, 48, 42, 0).r(-2, 0, 46, 41, t).r(0, 2, 42, 39, 0); return K; };
    K.base = function (x, w, t) { K.r(x, 40, w, 3, up(t, 2)).r(x, 43, w, 1, 0); return K.wall(x + 3, 44, w - 6, 12, up(t, -1)); };
    return K;
  }
  F.kit = kit;

  // ------------------------------------------------------------------ one building for every room. The window is 0, 0 to 42, 40; the ground at 40
  var HOUSE = {
    // a church front: two towers of unequal height, a gable, a rose
    nave: function (K) { K.wall(-15, -34, 15, 74, 2).cone(-15, -34, 15, 40, 2).slit(-9, -24, 6).slit(-9, -8, 5); K.wall(42, -18, 14, 58, 2).cone(42, -18, 14, 26, 2).slit(48, -9, 5); K.roof(-1, -6, 44, 26, 2).wall(0, -8, 42, 48, 2).d(21, -13, 5.5, 5).d(21, -13, 3, 0).r(20, -18, 2, 11, 0).r(16, -14, 11, 1, 0); K.frame('a', 4).base(-18, 77, 2); },
    // a tower that is almost only bells, open to the sky on top
    bell: function (K) { K.wall(-9, -48, 60, 88, 2).r(-12, -50, 66, 3, 4).r(-12, -47, 66, 1, 0); [3, 20, 37].forEach(function (x, i) { K.a(x + 1, -14, 7, 16, 4, 11).a(x + 1, -14, 6, 15, 0, 10); K.r(x + 1, -42, 1, 9, 3).q([x - 2, -34 + i % 2 * 3, x + 4, -34 + i % 2 * 3, x + 6, -24, x - 4, -24], 5).r(x + 1, -23, 1, 2, 6); }); K.cone(-9, -50, 60, 42, 2).r(-12, -8, 66, 2, 4); K.frame('a', 4).base(-13, 68, 2); },
    // a round observatory with the moon it was built for in its wall
    moon: function (K) { K.wall(-12, -14, 66, 54, 2).dome(21, -16, 31, 30, 2).q([25, -46, 45, -29, 42, -24, 24, -38], 0).l(23, -34, 45, -52, 4, 5, 3).l(23, -36, 45, -54, 6, 1).r(-15, -16, 72, 3, 4); K.frame('o', 4).d(21, 21, 23, -1).d(21, 21, 23.5, 4).d(21, 21, 21, 0); K.prop(-12, 6, 34, -1, 2).prop(54, 6, 34, 1, 1).base(-20, 82, 2); },
    // the great dome, columns, and two who swore something
    oath: function (K) { K.wall(-17, -16, 76, 56, 2).wall(-6, -34, 54, 18, 2); [0, 9, 18, 27, 36].forEach(function (x) { K.slit(x + 2, -29, 8); }); K.dome(21, -35, 30, 34, 3).wall(16, -80, 10, 11, 3).dome(21, -80, 6, 6, 3).r(20, -95, 2, 10, 4); K.r(-19, -17, 80, 3, 5); K.col(-13, -12, 52, 3).col(-6, -12, 52, 2).col(44, -12, 52, 2).col(51, -12, 52, 2); K.frame('a', 4).base(-21, 84, 2); },
    // the weigh house: a beam over the roof as wide as the house, a full pan and an empty one
    scales: function (K) { K.wall(-8, -10, 58, 50, 2); K.wall(-2, -18, 46, 9, 2).wall(5, -26, 32, 9, 2).wall(13, -33, 16, 8, 3); K.r(19, -52, 4, 20, 4); K.l(-20, -44, 62, -56, 5, 3).l(-20, -42, 62, -54, 0, 1).d(21, -50, 4, 5).d(21, -50, 2, 0); K.l(-19, -42, -23, -14, 3, 1).l(-19, -42, -13, -14, 3, 1).q([-24, -14, -11, -14, -13, -9, -22, -9], 5).r(-22, -21, 9, 7, 3).r(-20, -25, 5, 4, 4); K.l(61, -54, 56, -34, 3, 1).l(61, -54, 66, -34, 3, 1).q([55, -34, 67, -34, 65, -30, 57, -30], 4); K.frame('a', 4).base(-12, 66, 2); },
    // bottle ovens with fire in their throats
    kiln: function (K) { function pot(x, y, w, h) { K.q([x, 40, x + w * 0.02, y + h * 0.55, x + w * 0.3, y + h * 0.16, x + w * 0.32, y, x + w * 0.68, y, x + w * 0.7, y + h * 0.16, x + w * 0.98, y + h * 0.55, x + w, 40], 2); K.q([x, 40, x + w * 0.02, y + h * 0.55, x + w * 0.3, y + h * 0.16, x + w * 0.32, y, x + w * 0.42, y, x + w * 0.42, y + h * 0.18, x + w * 0.2, y + h * 0.55, x + w * 0.2, 40], 3); K.q([x + w * 0.8, 40, x + w * 0.8, y + h * 0.55, x + w * 0.6, y + h * 0.2, x + w * 0.6, y, x + w * 0.68, y, x + w * 0.7, y + h * 0.16, x + w * 0.98, y + h * 0.55, x + w, 40], 1); for (var i = 0; i < 4; i++) K.r(x + w * (0.3 - i * 0.07), y + 6 + i * h * 0.13, w * (0.4 + i * 0.14), 1, 0); K.r(x + w * 0.32, y - 2, w * 0.36, 3, 6); } pot(-19, -52, 34, 92); pot(28, -36, 32, 76); pot(2, -70, 40, 110); K.wall(-6, -6, 54, 46, 2).slit(-15, 18, 5).slit(-10, 26, 5).slit(52, 22, 5); K.frame('r', 4).base(-20, 82, 2); },
    // no house at all: a pale cut into the mountain, benches, and a crane
    quarry: function (K) { K.q([-22, 44, -20, -20, -10, -46, 8, -60, 34, -62, 54, -44, 64, -12, 64, 44], 1); [[-14, -44, 24, 16], [4, -57, 34, 14], [-19, -28, 34, 18], [18, -43, 34, 16], [-20, -10, 20, 20], [40, -27, 20, 22], [44, -5, 18, 22], [-20, 10, 18, 26], [45, 17, 17, 20]].forEach(function (q, i) { K.r(q[0], q[1], q[2], q[3], i % 3 === 1 ? 5 : 4).r(q[0], q[1], q[2], 2, 6).r(q[0] + q[2] - 5, q[1] + 2, 5, q[3] - 2, 3).r(q[0], q[1] + q[3] - 1, q[2], 1, 1); for (var j = 6; j < q[2] - 6; j += 7) K.l(q[0] + j, q[1] + 3, q[0] + j - 2, q[1] + q[3] - 3, 2, 1); }); K.l(50, -26, 50, -78, 0, 3).l(50, -76, 14, -88, 0, 3).l(50, -60, 26, -84, 0, 1).l(50, -78, 60, -58, 0, 1).l(16, -88, 16, -56, 0, 1).r(10, -56, 12, 7, 0).r(11, -55, 10, 2, 5); K.frame('r', 3).base(-20, 82, 3); },
    // a hall under a waterfall that stopped
    ice: function (K) { K.wall(-10, -14, 62, 54, 2); K.q([-20, 0, -14, -26, 4, -36, 22, -32, 44, -38, 58, -22, 64, 2, 52, -8, 40, -10, 21, -14, 2, -10, -10, -8], 5).q([-14, -26, 4, -36, 22, -32, 44, -38, 50, -32, 20, -26, 0, -26, -16, -16], 6); [[-20, 34, 8], [-13, 28, 6], [-7, 14, 4], [47, 22, 5], [53, 36, 9], [60, 20, 5]].forEach(function (q) { K.q([q[0], -12, q[0] + q[2], -12, q[0] + q[2] * 0.6, -12 + q[1] * 1.5, q[0] + q[2] * 0.3, -12 + q[1] * 1.3], 4).l(q[0] + 1, -10, q[0] + q[2] * 0.35, -12 + q[1], 6, 1); }); [0, 5, 11, 16, 23, 29, 34, 39].forEach(function (x, i) { K.q([x, -12, x + 4, -12, x + 2, -4 + i * 5 % 7], 5); }); K.q([22, -96, 40, -96, 44, -60, 40, -32, 20, -30, 18, -58], 4).l(24, -94, 22, -36, 6, 2).l(33, -92, 36, -36, 5, 1).l(38, -88, 40, -40, 3, 2); K.frame('a', 5).base(-20, 82, 3); },
    // timber, wide eaves, one big smoking chimney
    feast: function (K) { K.wall(36, -62, 13, 40, 2).r(34, -64, 17, 3, 4); K.roof(-15, -6, 72, 40, 2).wall(-12, -6, 66, 46, 2); [-9, 46].forEach(function (x) { K.l(x, -4, x + 5, 38, 0, 2).l(x + 5, -4, x, 38, 0, 2); }); K.q([2, -8, 21, -28, 40, -8], 3).l(2, -8, 21, -28, 0, 2).l(40, -8, 21, -28, 0, 2).r(20, -27, 2, 20, 0).slit(12, -14, 5).slit(28, -14, 5); K.frame('r', 4).base(-17, 76, 2); },
    // a playhouse: a mask in the gable, bunting
    stage: function (K) { K.wall(-12, -12, 66, 52, 2).q([-16, -13, 21, -42, 58, -13], 3).q([-10, -15, 21, -38, 52, -15], 1).l(-16, -13, 21, -42, 5, 2).r(-16, -13, 74, 3, 5); K.d(15, -22, 6, 5, 7).d(28, -21, 6, 3, 7).r(11, -25, 3, 2, 0).r(16, -25, 3, 2, 0).l(11, -19, 18, -19, 0, 1).r(25, -23, 2, 2, 0).r(30, -23, 2, 2, 0).l(24, -17, 31, -17, 0, 1); K.l(-14, -13, -14, -44, 3, 1).l(56, -13, 56, -44, 3, 1); K.col(-10, -8, 48, 3).col(47, -8, 48, 2); K.frame('r', 5).base(-18, 78, 2); },
    // an arcade over an arcade and the tree that was there before
    cloister: function (K) { K.wall(-16, -20, 74, 60, 2).teeth(-16, -20, 74, 2); [-9, 4, 17, 30, 43].forEach(function (x) { K.a(x + 4, -4, 5, 6, 4, 6).a(x + 4, -4, 4, 6, 0, 5); }); K.l(48, -18, 45, -46, 0, 4, 2).l(45, -40, 30, -58, 0, 2, 1).l(45, -44, 58, -64, 0, 2, 1).l(38, -48, 40, -66, 0, 1).l(52, -54, 64, -54, 0, 1); [[28, -60, 7], [40, -68, 9], [56, -66, 9], [64, -54, 6], [48, -58, 7]].forEach(function (q) { K.d(q[0], q[1], q[2], 2, q[2] * 0.7).d(q[0] - 2, q[1] - 2, q[2] * 0.6, 4, q[2] * 0.3); }); K.frame('a', 4).base(-20, 82, 2); },
    // a tall house with dormers, a hammer for a sign, lots hung out
    auction: function (K) { K.wall(-12, -18, 66, 58, 2).q([-16, -18, -8, -44, 50, -44, 58, -18], 2).q([-16, -18, -8, -44, 4, -44, 0, -18], 4).r(-9, -46, 60, 2, 5); [-1, 17, 35].forEach(function (x) { K.roof(x, -30, 9, 8, 3).r(x, -30, 9, 10, 3).slit(x + 3, -28, 6); }); K.r(-14, -19, 70, 3, 4); [[-9, 24], [46, 18]].forEach(function (q) { K.r(q[0], -12, 6, q[1], 5).r(q[0] + 1, -9, 4, 3, 1).q([q[0], q[1] - 12, q[0] + 6, q[1] - 12, q[0] + 3, q[1] - 16], 2); }); K.l(21, -46, 21, -62, 3, 2).r(12, -68, 18, 7, 5).r(12, -62, 18, 1, 0); K.frame('a', 4).base(-16, 74, 2); },
    // two pylons and what hangs between them
    bridge: function (K) { [-19, 47].forEach(function (x, i) { K.wall(x, -50 + i * 8, 14, 90 - i * 8, 2).teeth(x - 1, -50 + i * 8, 16, 2).slit(x + 6, -36, 6).slit(x + 6, -14, 5); }); var i, y; for (i = 0; i <= 52; i += 1) { y = -30 + M.sin(i / 52 * M.PI) * 16; K.r(-5 + i, y, 1, 2, 4).r(-5 + i, y - 11, 1, 1, 3); if (i % 6 === 0) K.r(-5 + i, y - 11, 1, 11, 2); if (i % 9 === 4) K.r(-5 + i, y + 2, 3, 4 + i % 4, 1); } K.wall(-6, -8, 54, 48, 1); K.frame('a', 4).base(-20, 82, 2); },
    // a tower full of holes; everything it had blows out of it
    draught: function (K) { K.wall(-8, -58, 54, 98, 2).q([-10, -58, 0, -72, 12, -62, 22, -80, 32, -64, 48, -58], 3).l(0, -72, 12, -62, 5, 1); [[2, -46, 10, 14], [24, -50, 13, 18], [6, -24, 13, 14], [29, -24, 9, 12]].forEach(function (q) { K.r(q[0], q[1], q[2], q[3], 0).r(q[0], q[1], 1, q[3], 4).r(q[0], q[1] - 1, q[2], 1, 4); }); K.q([36, -44, 56, -50, 66, -44, 58, -40, 66, -34, 48, -36, 36, -34], 5).q([18, -20, 44, -24, 60, -16, 46, -13, 18, -12], 4); K.frame('a', 4).base(-13, 66, 2); },
    // a wheel house: the wheel, the beam, a load over the edge
    hoist: function (K) { K.wall(-10, -22, 60, 62, 2).roof(6, -40, 46, 20, 2).wall(8, -40, 40, 19, 2); K.d(27, -30, 13, 5).d(27, -30, 11, 0); [0, 0.79, 1.57, 2.36].forEach(function (a) { K.l(27 - M.cos(a) * 11, -30 - M.sin(a) * 11, 27 + M.cos(a) * 11, -30 + M.sin(a) * 11, 4, 1); }); K.d(27, -30, 3, 5); K.l(40, -44, -22, -58, 0, 5).l(40, -46, -22, -60, 4, 1).l(8, -40, -8, -54, 0, 2).r(-20, -58, 1, 44, 4).r(-25, -14, 11, 12, 4).r(-25, -14, 11, 2, 6).r(-25, -9, 11, 1, 1); K.frame('a', 4).base(-14, 68, 2); },
    // the pipes were longer than the house
    organ: function (K) { [[-14, 58], [-7, 72], [0, 84], [7, 94], [14, 100], [21, 97], [28, 88], [35, 76], [42, 64], [49, 50]].forEach(function (q, i) { K.r(q[0], 8 - q[1], 6, q[1], 3).r(q[0], 8 - q[1], 2, q[1], 6).r(q[0] + 5, 8 - q[1], 1, q[1], 0).r(q[0] - 1, 7 - q[1], 8, 3, 5).a(q[0] + 3, 2 - q[1] * 0.5, 2, 3, 0, 3); }); K.wall(-16, -12, 74, 52, 2).r(-18, -14, 78, 3, 5).slit(-9, 4, 8).slit(48, 4, 8); K.frame('a', 5).base(-19, 80, 2); },
    // a great dial on a tower, half of it always dark
    sundial: function (K) { K.wall(-8, -16, 58, 56, 2).wall(2, -22, 38, 8, 3).d(21, -46, 26, 5).d(21, -46, 23, 3); K.q([21, -69, 30, -66, 38, -60, 43, -50, 43, -40, 38, -31, 30, -26, 21, -23], 0); for (var i = 0; i < 12; i++) K.l(21 + M.cos(i * 0.5236) * 19, -46 + M.sin(i * 0.5236) * 19, 21 + M.cos(i * 0.5236) * 22, -46 + M.sin(i * 0.5236) * 22, i > 3 && i < 9 ? 0 : 5, 1); K.l(21, -46, 10, -58, 6, 2).d(21, -46, 2, 6).r(-10, -17, 62, 3, 4); K.frame('a', 4).base(-13, 68, 2); },
    // a chapel for one night: low, black trees, candles on every ledge
    wake: function (K) { K.wall(-10, -10, 62, 50, 2).roof(-10, -10, 62, 22, 2).r(20, -46, 2, 15, 4).r(16, -42, 10, 2, 4); [[-17, -30, 8], [56, -40, 9], [-23, -8, 6]].forEach(function (q) { K.q([q[0] - q[2], 40, q[0] - q[2] * 0.6, q[1] + 20, q[0], q[1] - 12, q[0] + q[2] * 0.6, q[1] + 20, q[0] + q[2], 40], 0).l(q[0] - q[2] * 0.6, 34, q[0] - 1, q[1] - 6, 2, 1); }); [-6, -2, 3, 38, 43, 47].forEach(function (x, i) { K.r(x, -14 + i % 2, 1, 4, 5).r(x, -16 + i % 2, 1, 2, 6); }); K.frame('a', 4).base(-20, 82, 2); },
    // an aqueduct that lost its bed, and the wheel under it
    leak: function (K) { K.wall(-20, -40, 82, 12, 2).r(-20, -42, 82, 3, 5); [-14, 8, 30, 52].forEach(function (x) { K.wall(x - 4, -28, 8, 24, 2); }); [-3, 19, 41].forEach(function (x) { K.a(x, -4, 7, 14, 0, 9); }); K.wall(-10, -6, 62, 46, 2); K.q([-22, -40, -14, -40, -13, 40, -23, 40], 4).l(-20, -40, -20, 40, 6, 2).l(-16, -34, -16, 40, 5, 1); K.d(56, 10, 13, 4).d(56, 10, 11, 1); [0, 0.52, 1.05, 1.57, 2.09, 2.62].forEach(function (a) { K.l(56 - M.cos(a) * 14, 10 - M.sin(a) * 14, 56 + M.cos(a) * 14, 10 + M.sin(a) * 14, 3, 1); }); K.d(56, 10, 3, 5).l(58, -40, 60, -4, 5, 3); K.frame('r', 4).base(-20, 82, 2); },
    // a wall of shelves, and what is on them
    bones: function (K) { K.wall(-14, -44, 70, 84, 2).q([-18, -44, 21, -62, 60, -44], 3).l(-18, -44, 21, -62, 5, 1).r(-17, -45, 76, 3, 5); var i, j, x, y; for (j = 0; j < 4; j++) { y = -37 + j * 9; K.r(-9, y - 1, 60, 8, 0).r(-9, y + 6, 60, 1, 4); for (i = 0; i < 7; i++) { x = -5 + i * 8.6; if (H1(i, j, 44) < 0.16) continue; K.d(x, y + 2.4, 3, 5, 2.8).r(x - 2, y + 2, 2, 2, 0).r(x + 1, y + 2, 2, 2, 0).r(x - 1, y + 5, 3, 1, 4); } } K.frame('a', 4).base(-18, 78, 2); },
    // many small shutters, sheets out to dry
    fever: function (K) { K.wall(-14, -50, 70, 90, 2).r(-17, -52, 76, 3, 4).roof(4, -52, 34, 12, 2); [-40, -24, -8].forEach(function (y, j) { [-8, 5, 18, 31, 44].forEach(function (x, i) { var on = (i * 3 + j * 5) % 4 === 0; K.r(x - 1, y, 8, 10, 0).r(x, y + 1, 6, 8, on ? 6 : 1); if (!on) K.r(x, y + 3, 6, 1, 3).r(x, y + 6, 6, 1, 3); }); }); K.l(-13, -27, 55, -29, 4, 1); [[-10, 8, 11], [6, 7, 8], [22, 9, 13], [40, 8, 9]].forEach(function (q) { K.r(q[0], -27, q[1], q[2], 5).r(q[0] + 2, -26, 1, q[2] - 1, 3).r(q[0] + q[1] - 1, -26, 1, q[2] - 2, 3); }); K.frame('a', 4).base(-18, 78, 2); },
    // a wall without a window, and cages on it
    penance: function (K) { K.wall(-16, -58, 74, 98, 2).teeth(-16, -58, 74, 2); K.prop(-16, -30, 70, -1, 2).prop(58, -30, 70, 1, 1); [[-6, 22], [20, 9], [47, 28]].forEach(function (q, i) { var y = -50 + q[1]; K.r(q[0], -52, 1, q[1], 4).r(q[0] - 6, y, 13, 16, 0).r(q[0] - 6, y, 13, 1, 5).r(q[0] - 6, y + 16, 13, 1, 5); [-6, -2, 2, 6].forEach(function (d) { K.r(q[0] + d, y, 1, 16, 4); }); if (i !== 1) K.d(q[0], y + 9, 2, 3).r(q[0] - 2, y + 11, 4, 5, 3); }); K.frame('r', 3).base(-20, 82, 2); },
    // somebody large, asleep in the mountain
    sleeper: function (K) { K.q([-24, 44, -22, -10, -10, -30, 4, -38, 40, -40, 60, -24, 66, 44], 1); K.d(16, -30, 27, 4, 22).d(20, -27, 25, 3, 20).q([-13, -36, -21, -22, -12, -20], 4).l(-13, -36, -21, -22, 6, 1); K.l(-6, -34, 6, -33, 0, 2).l(-5, -31, 5, -30, 5, 1).l(-9, -44, 7, -43, 2, 1).l(-10, -14, 2, -15, 0, 2).l(-9, -11, 1, -12, 5, 1); K.d(32, -28, 5, 2, 7).d(31, -28, 3, 4, 5); K.q([-22, 6, -12, -4, 30, -6, 62, 0, 64, 40, -22, 40], 2).l(-20, 4, -12, -4, 5, 2).l(-12, -4, 30, -6, 4, 1); [50, 56].forEach(function (x) { K.l(x, 2, x - 1, 36, 1, 2); }); K.frame('a', 4).base(-20, 82, 2); }
  };
  // Rooms nobody has told you about are only houses of their height: 0 snow, 1 battlements, 2 halls, 3 cellars, 4 rock
  function plain(K, b, z) {
    var q = M.floor(H1(z, b, 5) * 3);
    if (b === 4) { K.q([-20, 44, -17, -12, -4, -30, 22, -36, 46, -28, 60, -8, 62, 44], 2).l(-17, -12, -4, -30, 4, 2).l(-4, -30, 22, -36, 3, 1); [[-12, 4], [48, 0]].forEach(function (p) { K.r(p[0], p[1], 4, 40, 1).r(p[0], p[1], 1, 40, 4); }); K.r(-14, -4, 70, 5, 1).r(-14, -4, 70, 1, 4); if (q) K.l(8, -34, 8, -5, 3, 1).l(34, -33, 34, -5, 3, 1); K.frame('a', 2).base(-18, 78, 1); return; }
    if (b === 3) { K.wall(-14, -30, 70, 70, 2); K.a(21, -4, 26, 6, 3, 30).a(21, -4, 23, 6, 1, 27); [2, 21, 40].forEach(function (x, i) { K.a(x, -6, 4, 6, i === q ? 6 : 0, 5); }); if (q === 1) K.wall(44, -56, 10, 28, 2).r(42, -58, 14, 3, 3); K.frame('a', 2).base(-18, 78, 1); return; }
    if (q === 0) { K.wall(-10, -20, 62, 60, 2).roof(-10, -20, 62, 30, b ? 2 : 4); K.slit(18, -34, 6, b < 2).slit(4, -12, 5, false).slit(36, -12, 5); }
    else if (q === 1) { K.wall(-8, -34, 58, 74, 2).teeth(-10, -34, 62, 2).wall(30, -56, 16, 22, 2).teeth(29, -56, 18, 2).slit(37, -48, 6); K.slit(2, -22, 6, false).slit(16, -24, 6); }
    else { K.wall(-14, -16, 40, 56, 2).cone(-14, -16, 40, 26, b ? 2 : 4).wall(26, -36, 26, 76, 2).cone(26, -36, 26, 34, b ? 2 : 4).slit(38, -26, 7).slit(2, -8, 5, false); }
    if (!b) { K.l(-14, -18, 6, -40, 6, 3, 1).r(-14, -20, 24, 3, 6); } K.frame('a', 2).base(-15, 72, 1);
  }
  // What you did there can be seen from outside. 1: it is broken open. 2: every lamp is lit. 3: it is boarded up, and nobody talks of it
  function deed(K, p, k, z) {
    var i, x, y, a = p.a, w = p.w; if (k === 1) {
      for (y = 0; y < FY - 6; y++) for (x = 0; x < w; x++) { i = x - (FX + 26 + (S.big1(y, z, 6) - 0.5) * 22) - (FY - 10 - y) * 0.34; if (i > 0 && a[y * w + x] >= 0) a[y * w + x] = i < 2.5 ? 5 : i < 5 ? 0 : -1; }
      K.l(26, -10, 34, -2, 6, 1).l(34, -2, 46, 2, 5, 1).l(46, 2, 44, 14, 5, 1).l(44, 14, 52, 26, 4, 1).l(8, -12, -4, 6, 4, 1).l(-4, 6, -8, 24, 4, 1); [[48, 36, 7], [58, 38, 5], [38, 41, 4], [62, 41, 6], [-14, 40, 4]].forEach(function (q) { K.r(q[0], q[1], q[2], q[2] - 1, 3).r(q[0], q[1], q[2], 1, 5); }); K.l(40, -8, 62, -22, 0, 2).l(44, -4, 58, 10, 0, 2);
    } else if (k === 2) { for (i = 0; i < 9; i++) { x = -14 + i * 8.6; if (x > -4 && x < 44) y = 45; else y = 18 + (i * 7) % 12; K.r(x, y - 2, 3, 5, 0).r(x + 1, y - 1, 1, 3, 6); } K.l(-16, -8, 21, 0, 4, 1).l(21, 0, 58, -8, 4, 1); [-10, 0, 10, 21, 32, 42, 52].forEach(function (x, j) { K.r(x, -7 + 7 * (1 - M.abs(x - 21) / 37), 2, 3, 6); }); }
    else { [[-12, -26, 30, -34], [6, -44, 50, -36], [-16, 6, 0, -2], [44, 2, 60, 10], [-14, 28, 4, 24], [42, 26, 60, 30]].forEach(function (q) { K.l(q[0], q[1] + 1, q[2], q[3] + 1, 0, 7).l(q[0], q[1], q[2], q[3], 3, 4).l(q[0], q[1] - 2, q[2], q[3] - 2, 5, 1); }); K.q([50, -14, 57, -14, 58, 12, 54, 6, 50, 14], 4).q([-16, -12, -10, -12, -9, 8, -13, 3, -16, 10], 3); }
  }
  var DIM = { near: [0, 0, 1, 2, 2, 3, 4], shut: [0, 1, 1, 2, 2, 3, 4], gone: [0, 0, 1, 1, 2, 2, 3], past: [0, 0, 1, 1, 2, 3, 3] };
  F.house = function (id, n, how, v, dim) {
    var hue = typeof how === 'number' ? how : 0, known = how === 'door' || how === 'near' || hue, y = F.wy(n), b = F.band(y), z = n.s * 9 + n.r + 5;
    return S.keep('fh' + how + v + (dim ? 'd' : '') + (known ? n.room + b : id), function () {
      var p = drawn(n, dim ? 'near' : how, hue, known, b, z), s = black(lay(p, v, { warp: 0.4, seed: z * 3 }), how === 'door' ? LUT.door : hue && !dim ? LUT.door : hue ? LUT.door : LUT.near); if (hue) return s; s.inked(INK); return s;
    }).get(hue);
  };
  function drawn(n, how, hue, known, b, z) {
      var p = S.plate(FW, FH), K = kit(p, FX, FY, z), i, m = DIM[how]; if (known && HOUSE[n.room]) HOUSE[n.room](K); else plain(K, b, z); if (hue) deed(K, p, hue, z); if (m) for (i = 0; i < p.a.length; i++) if (p.a[i] > 0) p.a[i] = m[p.a[i]];
      if (known && !b) snow(p); return p;
  }
  // The same house from far away, k times smaller, its window lit; the corner of the window is at FX / k, FY / k
  F.mini = function (id, n, how, v, k) {
    var hue = typeof how === 'number' ? how : 0, known = how === 'door' || how === 'near' || how === 'past' || hue, b = F.band(F.wy(n)), z = n.s * 9 + n.r + 5;
    return S.keep('fm' + how + v + k + (known ? n.room + b : id), function () {
      var p = drawn(n, how, hue, known, b, z), q, f = A.ROOMS[n.room].window || R.NightMap.IN[n.room], i, j, x, y, w = M.floor(FW / k), h = M.floor(FH / k), o = S.plate(w, h), c, t, a, s; q = S.plate(WW, WH);
      if (known) f(q, how === 'past' ? 2 : how === 'near' ? 4 : 6, how === 'past' ? 1 : 3); else q.arch(21, 40, 17, 15, how === 'shut' ? 1 : 0, 20); for (y = 0; y < WH; y++) for (x = 0; x < WW; x++) if (q.a[y * WW + x] >= 0) p.a[(y + FY) * FW + x + FX] = q.a[y * WW + x];
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) { c = [0, 0, 0, 0, 0, 0, 0]; t = 0; for (j = 0; j < k; j++) for (i = 0; i < k; i++) { a = p.a[(y * k + j) * FW + x * k + i]; if (a >= 0) { c[a] += a === 0 || a > 4 ? 1.35 : 1; t++; } } if (t * 2 < k * k) continue; for (a = 0, i = 1; i < 7; i++) if (c[i] >= c[a]) a = i; o.a[y * w + x] = a; }
      s = o.ink(v, { warp: 0, dry: false }); i = M.round(FX / k) - 1; j = M.round(FY / k) - 1; t = how === 'door' || hue ? LUT.door : LUT.near;
      function inside(x, y) { return x > i && x <= i + 42 / k + 1 && y > j && y <= j + 40 / k + 1; } for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (s.a[y * w + x] > 0 && !(known && inside(x, y))) s.a[y * w + x] = t[s.a[y * w + x]];
      if (hue) return s; a = print(s.a, w, h, function (x, y) { return how === 'door' && inside(x, y) ? G.doorInk(n.room) : INK; }); return { get: function () { return a; } };
    }).get(hue);
  };
  // The whole of it from far out at sea, 180 wide. L: { x(s), y(r), k, top, base } where the towers and floors are and how small the houses
  F.far = function (P, L, v) {
    return S.keep('ff' + P.seed + ',' + v + ',' + M.round(L.y(4)) + ',' + L.top, function () {
      var h = L.h, p = S.plate(180, h), r = A.rng(P.seed ^ 0x77), i, x, y, w, t, s, q, ids = Object.keys(P.nodes), g = L.y(0), sea = L.base, u = L.y(1) - L.y(0), low = L.y(2); q = [10, sea + 4]; for (y = sea; y > g + 8; y -= 6) q.push(18 + (S.big1(y, 5, 11) - 0.5) * 10 - (y > sea - 4 ? 5 : 0), y); q.push(20, g + 3, 180, g, 180, sea + 4); p.poly(q, 1);
      for (i = 0; i < 40; i++) { x = 14 + r() * 160; y = low + r() * (sea - low); t = 5 + r() * 12; p.poly([x, y, x + 3, y - 1, x + t * 0.3, y + t, x, y + t], r() < 0.5 ? 0 : 2); p.line(x, y, x, y + t, 3, 1); }
      for (s = 6; s >= 1; s--) {
        q = ids.filter(function (k) { return P.nodes[k].s === s; }).map(function (k) { return P.nodes[k].r; }); t = L.y(M.min.apply(null, q)) - 14 - r() * 8; x = L.x(s) - 11; w = 22; p.rect(x + 4, t, w - 8, g - t, 1); p.rect(x + 4, t, 1, g - t, 3); p.rect(x + w - 7, t, 3, g - t, 0); p.rect(x - 1, g - u * 0.6, w + 2, low - g + u, 1); p.rect(x - 1, g - u * 0.6, 1, low - g + u, 3); p.rect(x + w - 3, g - u * 0.6, 3, low - g + u, 0);
        if (r() < 0.5) p.poly([x + 2, t + 1, x + w / 2, t - 12 - r() * 6, x + w - 2, t + 1], 2); else for (i = 3; i < w - 5; i += 4) p.rect(x + i, t - 3, 2, 4, 1); for (i = 0; i < 5; i++) p.rect(x + 3 + r() * 16, t + 8 + r() * (low - t), 1, 2, r() < 0.5 ? 6 : 4); if (s > 1) { p.arch(x + 6, low + u + 2, 4, 5, 3, 5); p.arch(x + 6, low + u + 2, 3, 5, 0, 4); p.arch(x + 16, low + u + 2, 4, 5, 3, 5); p.arch(x + 16, low + u + 2, 3, 5, 0, 4); }
        for (y = t + 14; y < g - 14; y += 17 + r() * 14) { p.rect(x - 7, y, 14, 2, 1); p.rect(x - 7, y, 14, 1, 4); }
      }
      // the aqueduct through all of it, and its water
      y = M.round(L.y(1.45)); p.rect(16, y, 140, 3, 1); p.rect(16, y, 140, 1, 5); for (x = 19; x < 154; x += 7) { p.rect(x, y + 3, 2, 9, 1); p.rect(x, y + 3, 1, 9, 3); p.arch(x + 4, y + 12, 2, 7, 0, 3); } for (x = 13; x < 18; x++) for (i = y + 1; i < sea; i++) if (S.st(x * 9, i) > 0.25) p.rect(x, i, 1, 1, S.st(x * 9, i) > 0.6 ? 6 : 4);
      // the road over the sea, the gate
      y = g + 6; p.rect(0, y, 26, 3, 1); p.rect(0, y, 26, 1, 4); for (i = 0; i < 3; i++) { p.rect(i * 9 + 1, y, 3, sea - y, 1); p.rect(i * 9 + 1, y, 1, sea - y, 3); p.arch(i * 9 + 7, y + 7, 4, 4, -1, 4); } p.rect(13, y - 15, 5, 15, 1); p.rect(13, y - 15, 1, 15, 4); p.rect(20, y - 21, 6, 21, 1); p.rect(20, y - 21, 1, 21, 4); p.poly([19, y - 20, 23, y - 30, 27, y - 20], 2); p.arch(18, y, 2, 4, 5, 3);
      // the last tower
      t = L.y(-4) - 34; p.poly([157, t, 178, t, 184, sea, 151, sea], 0); p.line(157, t, 151, sea, 5, 1); p.line(158, t, 152, sea, 3, 1); for (y = t + 12; y < sea; y += 15) { p.rect(160 + r() * 14, y, 1, 3, 4); p.rect(156, y + 5, 26, 1, 1); } [158, 163, 168, 173].forEach(function (x, i) { p.poly([x, t + 1, x + 2, t - 10 - (i & 1) * 8, x + 5, t + 1], 0); p.line(x, t + 1, x + 2, t - 10 - (i & 1) * 8, 5, 1); }); p.rect(154, t, 27, 1, 4);
      p.rect(0, sea, 180, h - sea, 4); for (i = 0; i < 60; i++) { x = 24 + r() * 150; p.rect(x, sea, 2 + r() * 9, 1 + r() * r() * 9, 1); } for (i = 0; i < 80; i++) { y = sea + 1 + r() * (h - sea); p.rect(r() * 180, y, 3 + r() * 12, 1, r() < 0.4 ? 6 : r() < 0.5 ? 5 : 1); }
      // caves the sea has eaten into the rock: down there the light comes from below
      for (i = 0; i < 5; i++) { x = 34 + i * 25 + r() * 8; w = 4 + r() * 5; p.arch(x, sea, w + 1, 5 + r() * 9, 3, w * 1.3); p.arch(x, sea, w, 4, 5, w * 1.2); p.arch(x + 1, sea, w - 1, 3, 1, w); } snowTop(p, L.y(-2.5));
      s = black(p.ink(v, { warp: 0.3, dry: false }), LUT.wall); return { get: (function (c) { return function () { return c; }; })(print(s.a, 180, h, function (x, y) { var d = (S.big1(x, y, 9, 31) - 0.5) * 16, z = (y + d - L.y(0)) / u; return BAND[z < -2.6 ? 0 : z < -0.7 ? 1 : z < 1.8 ? 2 : z < 3.6 ? 3 : 4]; })) };
    }).get();
  };
  function snowTop(p, to) { var x, y, i; for (x = 26; x < 180; x++) for (y = 1; y < to; y++) { i = y * 180 + x; if (p.a[i] >= 0 && p.a[i - 180] < 0) { p.a[i] = 6; if (S.fl(x, y) > 0.5) p.a[i + 180] = 5; break; } } }
  // Snow lies on whatever looks at the sky
  function snow(p) { var x, y, i, t, w = p.w; for (x = 0; x < w; x++) for (y = 1; y < p.h - 20; y++) { i = y * w + x; if (p.a[i] < 1 || p.a[i - w] >= 0) continue; t = 1 + M.floor(S.fl(x * 3, y) * 3); while (t-- > 0 && p.a[i] >= 0) { p.a[i] = t ? 5 : 6; i += w; } break; } }

  // ------------------------------------------------------------------ the wall itself
  function plate(P) {
    var p = S.plate(W, H), g = A.rng(P.seed ^ 0x51ed), K = kit(p, 0, 0, P.seed & 63), c, i, j, x, y, t, w, q, ids = Object.keys(P.nodes), col = [], b;
    for (c = 1; c <= 6; c++) { q = ids.filter(function (k) { return P.nodes[k].s === c; }).map(function (k) { return P.nodes[k].r; }); col[c] = { t: Y0 + M.min.apply(null, q) * RH, b: Y0 + M.max.apply(null, q) * RH + WH }; }
    // the headland: rock under everything, falling into the sea at the left
    q = [40, H]; for (y = H; y > Y0 + 46; y -= 14) q.push(52 + (y > SEA - 6 ? -22 : 0) + S.big1(y, 3, 30) * 30 - (y - Y0) * 0.09 + (S.big1(y, 9, 9) - 0.5) * 12, y); q.push(80, Y0 + 44, W, Y0 + 30, W, H); p.poly(q, 1);
    for (i = 0; i < 90; i++) { x = 44 + g() * (W - 60); y = Y0 + 100 + g() * (H - Y0 - 120); t = 10 + g() * 26; p.poly([x, y, x + 3 + g() * 5, y - 2, x + t * 0.35, y + t, x + t * 0.1 - 2, y + t * 1.1], g() < 0.5 ? 0 : 2); p.line(x, y, x + t * 0.1 - 2, y + t, 3, 1); }
    // a tower for every step. High up there is air between them, in the middle they are one wall
    for (c = 6; c >= 1; c--) {
      x = X0 + (c - 1) * CW - 15; t = c === 1 ? Y0 - 96 : col[c].t - 30 - M.floor(g() * 16); w = CW; b = c === 1 ? Y0 + 88 : Y0 + 150 + M.floor(g() * 30);
      K.z = c * 31; K.wall(x + 14, t, w - 30, Y0 - 40 - t, 1); K.wall(x - 1, Y0 - 44, w + 1, b - Y0 + 44, 1);
      q = c === 1 ? 1 : M.floor(g() * 3); if (q === 0) K.cone(x + 15, t, w - 32, 34 + g() * 14, 2); else if (q === 1) K.teeth(x + 12, t, w - 26, 1); else { K.wall(x + 22, t - 30, 24, 32, 1); K.cone(x + 22, t - 30, 24, 28, 2); }
      // arches at the foot of the wall, where the cellars begin; and what grows out of them
      if (c > 1) for (i = 0; i < 2; i++) { p.arch(x + 18 + i * 38, b + 4, 13, 22, 2, 16); p.arch(x + 19 + i * 38, b + 4, 12, 21, 0, 15); if (g() < 0.4) { p.arch(x + 19 + i * 38, b + 4, 5, 8, 4, 7); p.arch(x + 19 + i * 38, b + 4, 3, 7, 0, 5); } }
      for (i = 0; i < 6; i++) { y = b + 4 + g() * 30; q = x + g() * w; for (j = 0, i; j < 20 + g() * 40; j += 3) { p.rect(q, y + j, 1.6 - j * 0.02, 4, 3); q += (S.big1(y + j, i + c, 6) - 0.5) * 4; } }
      // buttresses in the joints of the wall
      p.poly([x - 6, Y0 - 34, x + 1, Y0 - 38, x + 4, b, x - 10, b], 2); p.line(x - 6, Y0 - 34, x - 10, b, 4, 1); p.line(x + 2, Y0 - 38, x + 5, b, 0, 2); p.poly([x - 8, Y0 - 34, x - 2, Y0 - 48, x + 4, Y0 - 34], 3);
      // small lights, in groups: somebody lives here
      for (i = 0; i < 4; i++) { q = x + 6 + g() * (w - 22); y = t + 20 + g() * (b - t - 40); for (j = 0; j < 1 + g() * 3; j++) { p.rect(q + j * 5 - 1, y - 1, 3, 5, 0); p.rect(q + j * 5, y, 1, 3, g() < 0.6 ? 6 : 4); } }
      // banners in the middle, chains below, bridges high up
      if (c > 1 && g() < 0.7) { q = x + 4; y = Y0 + 6 + g() * 30; p.rect(q - 1, y, 9, 34, 0); p.rect(q, y, 7, 30, 4); p.poly([q, y + 30, q + 7, y + 30, q + 7, y + 36, q + 3, y + 31, q, y + 36], 4); p.rect(q + 2, y + 6, 3, 10, 1); }
      if (c > 1) for (i = 0; i < 2; i++) { y = Y0 - 60 - g() * 100; p.rect(x - 9, y, 18, 4, 1); p.rect(x - 9, y, 18, 1, 4); p.arch(x, y + 14, 8, 2, 1, 8); p.arch(x, y + 15, 6, 2, -1, 7); }
      if (g() < 0.8) { q = x + 8 + g() * 50; y = b + 20; for (j = 0; j < SEA - y - 20; j += 4) { p.rect(q + (j >> 2 & 1), y + j, 2, 3, 3); } }
    }
    // the aqueduct: it ran through all of it before there were rooms; at the cliff its water still falls into the sea
    y = Y0 + 70; p.rect(60, y, LX - 60, 9, 1); p.rect(60, y, LX - 60, 2, 4); p.rect(60, y + 8, LX - 60, 1, 0); for (x = 66; x < LX; x += 19) { p.rect(x, y + 9, 5, 46, 1); p.rect(x, y + 9, 1, 46, 4); p.arch(x + 12, y + 56, 7, 38, 0, 9); }
    for (x = 50; x < 64; x++) for (j = y + 3 + M.abs(x - 58) * 0.7; j < SEA; j += 1) if (S.st(x * 9, j * 0.35) > 0.3) p.rect(x - (j - y) * 0.03, j, 1, 1, S.st(x * 9, j * 0.35) > 0.62 ? 6 : 4);
    road(p, K); tower(p, K);
    // the sea at its foot, and what the light leaves on it
    p.rect(0, SEA, W, H - SEA, 5); for (x = 60; x < W; x += 5) p.rect(x, SEA, 6, 6 + S.big1(x, 2, 13) * 26, 1); for (i = 0; i < 260; i++) { y = SEA + 1 + g() * g() * (H - SEA); x = g() * W; t = (y - SEA) / (H - SEA); p.rect(x, y, 4 + g() * 22 * (0.4 + t), 1, g() < 0.3 ? 6 : g() < 0.5 ? 5 : 1); } for (x = 20; x < W; x += 9 + g() * 9) p.rect(x, SEA - 1 + g() * 2, 6 + g() * 8, 1, 4);
    W1.edges.forEach(function (e, i) { flight(p, e, i, P); }); snowy(p); return p;
  }
  function snowy(p) { var x, y, i, n; for (x = 90; x < W; x++) for (y = 2; y < Y0 - 60; y++) { i = y * W + x; if (p.a[i] < 0 || p.a[i - W] >= 0) continue; if (y > EDGE[0] + 30 + S.big1(x, 4, 9) * 40) break; n = 1 + M.floor(S.fl(x, y) * 3.4); while (n-- > 0 && p.a[i] >= 0) { p.a[i] = n ? 5 : 6; i += W; } y += 6; } }
  // The road runs in over the sea on arches; the gate, its towers, two fires
  function road(p, K) {
    var y = Y0 + WH, i; for (i = -1; i < 3; i++) { p.rect(i * 30 - 4, y + 8, 10, SEA - y, 1); p.rect(i * 30 - 4, y + 8, 2, SEA - y, 4); p.rect(i * 30 + 4, y + 8, 2, SEA - y, 0); p.arch(i * 30 + 16, y + 36, 10, 14, -1, 11); }
    for (i = 0; i < 90; i++) { var u = M.abs((i + 4) % 30 - 20), s = 9 - M.sqrt(M.max(0, 100 - u * u)); p.rect(i, y, 1, u < 10 ? 18 + s : 26, 1); } p.rect(0, y, 100, 2, 4); p.rect(0, y + 2, 100, 1, 0); for (i = 0; i < 60; i += 7) { p.rect(i, y - 5, 2, 5, 1); p.rect(i, y - 5, 1, 5, 4); } p.rect(0, y - 6, 58, 1, 3);
    K.z = 7; K.wall(50, Y0 - 40, 17, 80, 1).teeth(48, Y0 - 40, 21, 1).slit(57, Y0 - 26, 6); K.wall(82, Y0 - 62, 20, 102, 1).cone(82, Y0 - 62, 20, 34, 2).slit(90, Y0 - 48, 7).slit(90, Y0 - 24, 6, false); K.wall(66, Y0 - 16, 17, 56, 1).teeth(65, Y0 - 16, 19, 1); p.arch(74, y, 9, 18, 4, 11); p.arch(74, y, 7.5, 18, 0, 9.5); for (i = -5; i < 7; i += 4) { p.rect(74 + i, Y0 + 12, 1, 9, 3); } p.rect(67, Y0 + 15, 14, 1, 3); p.rect(67, Y0 + 20, 14, 1, 3);
  }
  // The last tower: nothing on it is friendly. Higher than its rooms need. At its foot stands the gate you came in by, from inside: the keep is round
  function tower(p, K) {
    var x = LX - 18, y = F.ly(0) - 58, i, q; p.poly([x + 4, y, x + 84, y, x + 96, H, x - 12, H], 0); p.poly([x + 4, y, x + 8, y, x - 6, H, x - 12, H], 3); for (i = 0; i < 5; i++) { q = x + 6 + i * 16; p.poly([q, y + 2, q + 13, y + 2, q + 11, y - 18 - (i % 2) * 22, q + 7, y - 34 - (i % 2) * 34, q + 2, y - 18 - (i % 2) * 22], 0); p.line(q, y + 2, q + 7, y - 34 - (i % 2) * 34, 4, 1); } p.poly([x - 4, y + 2, x + 92, y + 2, x + 86, y + 12, x + 4, y + 12], 1); p.rect(x - 4, y + 1, 96, 1, 4);
    for (i = 0; i < 12; i++) { q = y + 22 + i * 34; p.rect(x - 4 - i * 0.6, q, 100, 2, i % 3 ? 1 : 2); } for (i = 0; i < 3; i++) { q = F.ly(i); p.poly([x + 8, q + 56, x + 18, q - 14, x + 44, q - 34, x + 70, q - 14, x + 80, q + 56], 1); p.line(x + 8, q + 56, x + 18, q - 14, 4, 2); p.line(x + 18, q - 14, x + 44, q - 34, 4, 2); p.poly([x + 8, q + 56, x + 80, q + 56, x + 88, q + 62, x, q + 62], 2); p.rect(x, q + 62, 88, 1, 4); }
    // two of stone beside every door, who have looked down on everybody
    for (i = 0; i < 3; i++) [x + 1, x + 71].forEach(function (z) { q = F.ly(i) + 56; p.poly([z, q, z + 1, q - 26, z + 4, q - 34, z + 4, q - 40, z + 8, q - 45, z + 12, q - 40, z + 12, q - 34, z + 15, q - 26, z + 17, q], 1); p.line(z, q, z + 1, q - 26, 4, 1); p.line(z + 1, q - 26, z + 4, q - 34, 5, 1); p.line(z + 4, q - 40, z + 8, q - 45, 5, 1); p.rect(z + 6, q - 41, 4, 4, 0); p.rect(z + 7, q - 34, 2, 34, 3); p.line(z + 4, q - 26, z + 12, q - 26, 3, 1); });
    for (i = 0; i < 14; i++) { q = y + 26 + i * 31; p.rect(x + 14 + (i * 23) % 60, q, 2, 6, i % 3 ? 3 : 6); }
    p.poly([W - 26, 300, W, 280, W, H, W - 26, H], 0);
  }
  // Stairs, bridges, ladders: how you get from a sill to the next one. Built into the wall, they are there also when nobody may use them
  function stair(a, b) { var l = [], dx = b[0] - a[0], dy = b[1] - a[1], n = M.max(5, M.round(M.max(M.abs(dx), M.abs(dy)) / 5)), i; for (i = 0; i <= n; i++) l.push([M.round(a[0] + dx * i / n), M.round(a[1] + dy * i / n)]); return l; }
  F.foot = function (n) { return n && n.last !== undefined ? [LX + 26, F.ly(n.last) + 54] : n ? [F.wx(n) + 21, F.wy(n) + WH] : F.gate.slice(); };
  F.out = function (n) { var f = F.foot(n); return n ? [F.wx(n) + WW + 1, f[1]] : [88, f[1]]; };
  F.into = function (n) { var f = F.foot(n); return n.last !== undefined ? [LX - 4, f[1]] : [F.wx(n) - 3, f[1]]; };
  function edges(P) {
    var l = []; P.first.forEach(function (k) { l.push({ a: null, b: k, st: stair(F.out(null), F.into(P.nodes[k])) }); });
    Object.keys(P.nodes).forEach(function (k) { var n = P.nodes[k]; if (n.up) [n.up, n.down].forEach(function (z) { l.push({ a: k, b: z, st: stair(F.out(n), F.into(P.nodes[z])) }); }); else l.push({ a: k, b: 'seven', st: stair(F.out(n), F.into({ last: A.zone(n.r) })) }); }); return l;
  }
  function flight(p, e, z, P) {
    var a = e.st[0], b = e.st[e.st.length - 1], dy = b[1] - a[1], dx = b[0] - a[0], i, s, t, steep = M.abs(dy) > dx * 2.2, n = e.st.length;
    if (steep) { for (i = 0; i < n; i++) { s = e.st[i]; p.rect(s[0] - 4, s[1] - 1, 9, 6, 0); } for (i = 0; i < n; i++) { s = e.st[i]; p.rect(s[0] - 3, s[1], 1, 5, 3); p.rect(s[0] + 3, s[1], 1, 5, 3); p.rect(s[0] - 3, s[1] + 2, 7, 1, 2); } return; }
    for (i = 0; i < n; i++) { s = e.st[i]; t = 7 + M.round(M.sin(i / (n - 1) * M.PI) * -3); p.rect(s[0] - 3, s[1], 8, t + 2, 0); p.rect(s[0] - 3, s[1] + 1, 7, t - 1, 1); } for (i = 0; i < n; i++) { s = e.st[i]; p.rect(s[0] - 3, s[1], 7, 1, 3); if (i % 2 === 0) { p.rect(s[0], s[1] - 6, 1, 6, 2); } }
  }
  F.make = function (P) { if (W1.key === P.seed) return W1; W1 = F.now = { key: P.seed, edges: edges(P), tiles: {} }; W1.plate = plate(P); return W1; };
  // One tile of one laying. now: it is on the screen, so it has to be there; else it waits its turn
  F.tile = function (v, i, j, now) { var k = v + ',' + i + ',' + j, q = W1.tiles[k], s; if (q || !now) return q; s = black(lay(W1.plate, v, { warp: 0.5, part: [i * TS, j * TS, TS, TS] }), LUT.wall); return (W1.tiles[k] = print(s.a, s.w, s.h, function (x, y) { return BAND[band(x + i * TS, y + j * TS)]; })); };

  // ------------------------------------------------------------------ what lies behind it. Each is laid once and stays still; it is far away
  var SKY = null, KEEP = null, SW = 250, SH = 560, KW = 480, KH = 600, HOR = 372;
  F.sky = function (g, c, top, t) {
    if (!SKY) SKY = (function () {
      var mx = 66, my = 150, a = S.from(SW, SH, function (x, y) {
        var dx = x - mx, dy = (y - my) * 1.05, d = M.sqrt(dx * dx + dy * dy) + (S.fl(x, y) - 0.5) * 2, s = S.st(x, y * 2), n = S.big1(x * 0.32, y, 13, 21) * 0.6 + S.big1(x * 0.5, y, 5, 22) * 0.25 + s * 0.25, q;
        if (d < 31) { q = S.big1(x, y, 9, 40); return q > 0.72 || d > 29.6 && s > 0.5 ? 5 : 6; }
        if (y < HOR - 40 * S.big1(x, 1, 34) * S.big1(x, 2, 11) - 5) { q = 2.2 + n * 2.4 - M.min(2, d / 110) + (y > HOR - 90 ? (y - HOR + 90) / 42 : 0); if (d < 48 && n > 0.32) q = 5; if (n < 0.36 && d > 40) q -= 1; return M.max(1, M.min(5, M.floor(q + (s - 0.5) * 0.7))); }
        if (y < HOR) return s > 0.8 ? 3 : 2; q = M.abs(dx + (s - 0.5) * 20) < 9 + (y - HOR) * 0.12 && S.st(x * 0.5, y * 7) > 0.42; return q ? 5 : S.st(x * 0.6, y * 5) > 0.72 ? 3 : S.st(x * 0.6, y * 5) < 0.3 ? 1 : 2;
      });
      for (var i = 0; i < a.a.length; i++) if (i / SW < HOR) a.a[i] = [3, 3, 3, 4, 4, 5, 6][a.a[i]]; else a.a[i] = [1, 1, 2, 3, 4, 5, 6][a.a[i]]; return print(a.a, SW, SH, function (x, y) { return INK; var q = y + (S.big1(x, y, 23, 33) - 0.5) * 70 + (S.st(x, y) - 0.5) * 20; return q < 90 ? 'night' : q < 215 ? 'petrol' : q < 300 ? 'rose' : y < HOR ? 'sand' : 'sea'; });
    })();
    var x = M.round(c.x * (SW - 180) / (W - 180)), y = M.round((c.y + top) * 0.42) - 4; g.drawImage(SKY, x, M.max(0, y), 180, 400, 0, top, 180, 400);
  };
  // The inner fortress, further up the hill: smaller, paler, with its own few lights
  F.keep = function (g, c, top) {
    if (!KEEP) KEEP = (function () {
      var p = S.plate(KW, KH), r = A.rng(77), K = kit(p, 0, 0, 3), i, x, y, w, q; for (i = 0; i < 26; i++) { x = 70 + i * 16 + r() * 8; w = 16 + r() * 26; y = 330 - (x - 70) * 0.42 - r() * 70 + (i % 3) * 22; p.rect(x, y, w, KH, 2); p.rect(x, y, 2, KH, 4); p.rect(x + w - 4, y, 4, KH, 1); q = r(); if (q < 0.45) { p.poly([x - 2, y, x + w / 2, y - w * (0.9 + r()), x + w + 2, y], 1); p.poly([x - 2, y, x + w / 2, y - w * 1.0, x + w / 2, y], 3); } else if (q < 0.7) for (q = 0; q < w - 2; q += 6) p.rect(x + q, y - 4, 4, 4, 2); else p.rect(x + w * 0.4, y - 26, 1, 26, 2); for (q = 0; q < 5; q++) if (r() < 0.6) p.rect(x + 4 + r() * (w - 8), y + 8 + r() * 120, 1, 3, r() < 0.5 ? 6 : 5); }
      for (i = 0; i < 7; i++) { x = 100 + i * 52; y = 330 - i * 20 + r() * 30; p.rect(x, y, 40, 3, 3); p.arch(x + 20, y + 26, 17, 6, -1, 18); }
      return p.ink(0, { warp: 0.6 });
    })(), KEEP = print(KEEP.a, KW, KH, function (x, y) { return INK; y + (S.big1(x, y, 20, 8) - 0.5) * 60 < 210 ? 'petrol' : 'smoke'; });
    g.drawImage(KEEP, -M.round(c.x * (KW - 180) / (W - 180)), top - M.round((c.y + top) * 0.72) + 60);
  };
  // Near the eye, black, one thing at a time: a branch, a statue that looks where you look
  var NEAR = [[40, Y0 - 150, 'branch'], [26, Y0 + 170, 'gull'], [832, Y0 - 60, 'branch']];      // only where no door is
  F.fore = function (g, c, top, floor) {
    NEAR.forEach(function (q) {
      var x = M.round(q[0] - c.x * 1.32), y = M.round(q[1] - (c.y + top) * 1.25 + 90) + top, s; if (x < -70 || x > 180 || y > floor || y < top - 120) return;
      s = S.keep('ff' + q[2], function () {
        var p = S.plate(70, 120); if (q[2] === 'branch') { p.line(0, 70, 34, 48, 0, 6, 3); p.line(34, 48, 60, 20, 0, 3, 1); p.line(26, 53, 30, 24, 0, 2, 1); p.line(40, 42, 64, 44, 0, 2, 1); p.line(48, 32, 46, 14, 0, 1); p.line(12, 62, 22, 84, 0, 2, 1); p.line(54, 44, 60, 54, 0, 1); p.disc(31, 20, 3.4, 0); p.poly([33, 18, 38, 20, 33, 21], 0); p.poly([22, 26, 30, 18, 32, 24], 0); }
        else { p.poly([0, 120, 6, 70, 18, 56, 34, 60, 40, 74, 44, 120], 0); p.disc(36, 48, 9, 0, 8); p.poly([40, 44, 58, 50, 40, 54], 0); p.poly([14, 60, 2, 26, 18, 38, 28, 58], 0); p.line(4, 28, 16, 56, 2, 1); p.rect(38, 46, 2, 2, 4); p.poly([30, 42, 26, 32, 35, 41], 0); p.poly([38, 40, 40, 30, 43, 42], 0); }
        return p.ink(0, { warp: 0.7 }).inked('petrol');
      }).get(0); g.drawImage(s, x, y);
    });
  };

  // ------------------------------------------------------------------ what moves on a building; x, y: the corner of its window
  function smoke(g, x, y, t, c, id, n) { for (var i = 0; i < (n || 7); i++) { var u = (t * 0.16 + i / 7) % 1, r = 1 + u * 4; R.D.rect(g, M.round(x + M.sin(i * 2.4 + t * 0.7) * 3 * u + u * u * 22 - r / 2), M.round(y - u * 34), M.round(r + (i & 1)), M.max(1, M.round(r * 0.7)), c); } }
  function flag(g, x, y, t, c, d, l) { for (var i = 0; i < l; i++) { var o = M.round(M.sin(t * 5 - i * 0.6) * i * 0.16); R.D.rect(g, x + i, y + o, 1, 7 - M.floor(i * 5 / l), i % 5 === 4 ? d : c); } }
  F.live = function (g, room, x, y, t, hue, b) {
    var m = hue ? S.HUES[hue] : G.ink(INK), i, u, f = M.floor(t * 6);
    if (hue === 1) { smoke(g, x + 40, y - 30, t, S.INK, 1, 7); return; }
    if (room === 'kiln') { smoke(g, x + 22, y - 72, t, m[1], 0, 7); smoke(g, x - 2, y - 54, t + 3, m[1], 0, 5); for (i = 0; i < 5; i++) { u = (t * 0.4 + i * 0.2) % 1; if ((f + i) % 3) R.D.rect(g, M.round(x + 22 + M.sin(i * 9) * 4 + u * 9), M.round(y - 72 - u * 26), 1, 1, m[6]); } }
    else if (room === 'feast') smoke(g, x + 42, y - 66, t, m[2], 0, 6);
    else if (room === 'stage') { flag(g, x - 14, y - 44, t, m[5], m[3], 13); flag(g, x + 56, y - 44, t + 1, m[5], m[3], 10); }
    else if (room === 'leak' || room === 'ice' && b > 1) { for (i = 0; i < 5; i++) R.D.rect(g, x + (room === 'ice' ? 24 + i * 3 : -21 + i * 1.6 | 0), y + (room === 'ice' ? -92 : -38) + (t * 60 + i * 23) % (room === 'ice' ? 56 : 76) | 0, 1, 4, m[6]); }
    else if (room === 'bell') { u = M.round(M.sin(t * 1.7) * 2); R.D.rect(g, x + 21 + u, y - 22, 1, 3, m[6]); }
    else if (room === 'wake') [-6, -2, 3, 38, 43, 47].forEach(function (q, j) { if ((f + j * 3) % 7 < 2) R.D.rect(g, x + q, y - 17 + j % 2, 1, 1, m[6]); });
  };
  // The title: the same place from out at sea, a night nobody has walked yet, and he before the moon on the highest stone. Gives back where he stands
  var TP = null;
  F.title = function (g, top, t, fl) {
    if (!TP) TP = A.build(5); var P = TP, h = fl - top, u = (h - 74) / 8.5, k = u < 21 ? 4 : 3, L = { top: top, h: h + 60, base: h - 6, x: function (s) { return 38 + (s - 1) * 21.5; }, y: function (r) { return 48 + (r + 4) * u; } }, v = S.beat(), x = M.round(L.x(2)), y = M.round(top + L.y(-4)) + 7 - M.round((FY - 8) / k), ids = Object.keys(P.nodes).sort(function (a, b) { return P.nodes[b].r - P.nodes[a].r; });
    F.sky(g, { x: 0, y: (150 - y + 14) / 0.42 }, 0, t); g.drawImage(F.far(P, L, v), 0, top); ids.forEach(function (id, i) { var n = P.nodes[id], l = (i * 7 + M.floor(t / 1.7)) % 9; g.drawImage(F.mini(id, n, l < 3 ? 'door' : l < 7 ? 'near' : 'shut', v, k), M.round(L.x(n.s)) - M.round((FX + 21) / k), M.round(top + L.y(n.r)) + 7 - M.round((FY + 40) / k)); });
    return [x, y];
  };
  F.smoke = smoke; F.flag = flag;
})(globalThis.RIVAL = globalThis.RIVAL || {});
