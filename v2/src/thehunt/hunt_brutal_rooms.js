// SHOW ME MY RIVAL 2.0 - what every room beats him into, when you break him there (hunt_brutal.js: the near picture). The same hatred, the same count; never the same thing.
//   R.Brutal.rooms[id] = () -> a skin, new each time:
//     sky      the page behind: 'noon' (light) | 'low' | 'high' | 'day'
//     back     (t, g, y, n)  behind them, does not lean with the camera          under  (t, g, y, n)  what his face comes down on; its top is y
//     front    (t, g, y, n)  before his face                                     hit    (t, x, y, n, near)  the moment of a blow: sounds, and what flies
//     end      (t, x, y, n)  it gives way                                        breaks true: the slabs of the road jump here too      glass true: the picture from inside the ice is allowed
//   t: { g, H, y, n blows so far, k 0..1 how broken, j 0..1 how high loose things jump now, f flash, t clock, c crater 0..1, w weight of the blow, big, U the pen, S sheets, limb, plate, cracks, sfx, cx }
(function (R) {
  'use strict';
  if (!R.Brutal) return;
  var B = R.Brutal, M = Math, PI = M.PI, T = B.tone, hex = R.Pal.hex, Q = R.Pal.R7, noise = B.art.noise, clamp = B.art.clamp, INK = T.INK, G1 = T.G1, G2 = T.G2, G3 = T.G3, PAPER = T.PAPER, WHITE = T.WHITE, RED = T.RED, DARK = T.DARK, GOLD = Q.gold[4], WOOD = Q.wood[3], WOOD2 = Q.wood[4], WOOD3 = Q.wood[5];
  var L = -60, W = 330;                                            // from where to how far the ground is drawn: the camera leans
  function box(g, c, x, y, w, h) { g.fillStyle = hex[c]; g.fillRect(M.round(x), M.round(y), M.round(w), M.round(h)); }
  function poly(g, c, l) { g.fillStyle = hex[c]; g.beginPath(); for (var i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.fill(); }
  function line(g, c, x0, y0, x1, y1, w) { g.strokeStyle = hex[c]; g.lineWidth = w || 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  function ell(g, c, x, y, a, b, r, w) { g.beginPath(); g.ellipse(x, y, M.max(0.1, a), M.max(0.1, b), r || 0, 0, PI * 2); if (w) { g.strokeStyle = hex[c]; g.lineWidth = w; g.stroke(); } else { g.fillStyle = hex[c]; g.fill(); } }
  function hop(t, i, h) { return -t.j * (0.3 + noise(i + t.n * 7)) * (h || 16); }
  function tilt(t, i, a) { return (noise(i * 3 + t.n) - 0.5) * (a || 1) * M.min(1, t.j + 0.02 * t.n); }
  function at(g, x, y, a, fn) { g.save(); g.translate(M.round(x), M.round(y)); if (a) g.rotate(a); fn(); g.restore(); }
  function rows(g, c, y, H, d, w) { for (var i = 1, q; (q = y + i * d + i * i * 1.6) < H + 70; i++) box(g, c, L, q, W, w || 1); }
  // wood: long boards, their grain, the nails
  function wood(g, y, H, c, d) { box(g, INK, L, y - 3, W, H); box(g, c, L, y, W, H); box(g, WOOD3, L, y, W, 3); for (var i = 0, q; i < 9; i++) { q = y + 13 + i * (d || 17); box(g, INK, L, q, W, 2); for (var j = 0; j < 7; j++) box(g, j % 2 ? INK : WOOD2, L + noise(i * 9 + j) * W, q + 4 + noise(j + i * 3) * 9, 12 + noise(j * 5 + i) * 34, 1); } }
  function shard(t, x, y, n, c, spd, dir) { t.U.spill(x, y, n, c, dir === undefined ? -PI / 2 : dir, spd || 260); }
  function rings(t, g, x, y, c, r, w) { for (var i = 0, q; i < 3; i++) { q = (1 - t.j) * r + i * 15; if (t.j > 0.06) ell(g, c, x, y, q, q, 0, (w || 3) * t.j); } }
  var A = B.rooms = {};

  // the altar step: two rows of candles, and every blow puts some of them out
  A.nave = function () { return {
    back: function (t, g, y, n) { var i, x, h, o; for (i = 0; i < 11; i++) { x = i * 18 - 4; h = 42 + 40 * noise(i + 4) + 18 * M.abs(i - 5) * 0.4; box(g, INK, x - 4, y - h, 9, h); box(g, G3, x - 2, y - h + 2, 2, h); o = noise(i * 7) > t.k * 1.15; if (o) { ell(g, INK, x + 0.5, y - h - 7, 6, 10); ell(g, GOLD, x + 0.5 + M.sin(t.t * 9 + i) - t.j * 5, y - h - 6, 3, 7); } else line(g, G2, x, y - h, x + 5 * M.sin(t.t * 3 + i), y - h - 24, 2); } },
    under: function (t, g, y) { var i; box(g, INK, L, y - 2, W, 300); for (i = 0; i < 5; i++) { box(g, i % 2 ? G1 : PAPER, L + 3 - i * 4, y + i * 34 + 2, W, i ? 3 : 4); box(g, G1, L, y + i * 34 + 8, W, 22); } t.cracks(g, t.cx, y + 10, t.k, 0.42, INK, 5, 1.6); t.cracks(g, t.cx, y + 9, t.k * 0.7, 0.42, PAPER, 1.4, 1.6); for (i = 0; i < 9; i++) at(g, 20 + i * 24 + noise(i) * 9, y + 14 + noise(i + 3) * 40 + hop(t, i), noise(i) * 3 + tilt(t, i, 3), function () { if (i < t.k * 10) box(g, WHITE, -9, -2, 18, 4); }); },
    hit: function (t, x, y, n, near) { t.sfx('h_stone', 0.9, 0.6 + 0.4 * t.w); t.sfx('candle_out', 0.9 + noise(n) * 0.3, 0.8); if (t.big) t.sfx('bell_far', 0.6, 0.7); if (near) { shard(t, x, y, 10, INK); shard(t, 30, y - 70, 6, GOLD, 120, 0.6); } },
    end: function (t) { t.sfx('big_bell', 0.6, 0.8); }, breaks: true }; };

  // the anvil. It rings, the scale flies off as it does off iron, and the coals behind you wake with every blow
  A.kiln = function () { return { sky: 'space',
    back: function (t, g, y, n) { var i, q, r = 30 + 60 * t.k + 40 * t.j; for (i = 3; i >= 0; i--) ell(g, [WHITE, GOLD, RED, DARK][i], 20, y - 60, r * (0.45 + i * 0.3) + 3 * M.sin(t.t * 20 + i), r * (0.6 + i * 0.32)); poly(g, INK, [-14, y - 210, 74, y - 210, 60, y - 130, -14, y - 122]); for (i = 0; i < 9; i++) { q = (noise(i) + t.t * (0.3 + noise(i + 5) * 0.4)) % 1; box(g, i % 2 ? GOLD : RED, 10 + noise(i * 3) * 150 + 10 * M.sin(t.t * 4 + i), y - q * 260, 2, 3); } },
    under: function (t, g, y, n) {
      var q = 2 * M.sin(t.t * 90) * t.j, i; box(g, DARK, L, y + 8, W, 100); box(g, INK, L, y + 96, W, 260); g.save(); g.translate(0, q); poly(g, PAPER, [-26, y - 3, 220, y - 3, 220, y + 33, 24, y + 33, -26, y + 6]); poly(g, INK, [-22, y, 220, y, 220, y + 30, 26, y + 30]); box(g, G3, -16, y + 1, 240, 3); box(g, G1, 20, y + 13, 210, 6);
      poly(g, INK, [58, y + 28, 190, y + 28, 158, y + 62, 172, y + 100, 72, y + 100, 88, y + 62]); line(g, G2, 92, y + 34, 100, y + 62, 3); line(g, G2, 100, y + 62, 86, y + 98, 3); ell(g, RED, t.cx, y + 3, 14 + 36 * t.k, 2 + 5 * t.k); ell(g, GOLD, t.cx, y + 2, (8 + 26 * t.k) * (0.6 + 0.4 * t.j), 1 + 3 * t.k); if (t.k > 0.5) { line(g, GOLD, t.cx + 6, y, t.cx + 2 + 9 * t.k, y + 30 * t.k, 2); line(g, RED, t.cx + 8, y + 12, t.cx + 28 * t.k, y + 30, 2); } g.restore(); },
    hit: function (t, x, y, n, near) { t.sfx('clang', 0.42 + 0.05 * (n % 3), 0.8 + 0.4 * t.w); t.sfx('clank', 0.6, 0.6); if (t.big) t.sfx('ember', 0.6, 1); if (near) { shard(t, x, y - 2, t.big ? 26 : 12, GOLD, 330, -PI * 0.75); shard(t, x + 20, y - 2, t.big ? 18 : 8, WHITE, 360, -PI * 0.2); } },
    end: function (t, x, y) { t.sfx('clang', 0.3, 1.2); t.sfx('quench', 0.7, 0.9); shard(t, x, y, 40, GOLD, 380); } }; };

  // the bell itself, brought down on its side: his mask is the clapper
  A.bell = function () { var sw = 0; return { sky: 'high',
    back: function (t, g, y) { var i; for (i = 0; i < 4; i++) { box(g, INK, -10 + i * 62, y - 260, 9, 260); box(g, G2, -7 + i * 62, y - 260, 2, 260); } box(g, INK, -14, y - 170, 210, 13); rings(t, g, 70, y + 20, INK, 190, 8); rings(t, g, 70, y + 20, WHITE, 176, 4); },
    under: function (t, g, y, n) {
      sw = 0.05 * M.sin(t.t * 13) * t.j; at(g, 80, y + 120, sw, function () { var i; ell(g, PAPER, 0, 0, 144, 123); ell(g, INK, 0, 0, 140, 119); ell(g, G2, 0, 4, 131, 109, 0, 3); ell(g, G1, 0, 10, 116, 95, 0, 7); ell(g, G3, 0, 12, 104, 84, 0, 2); for (i = 0; i < 11; i++) at(g, M.cos(-PI * (0.12 + i * 0.076)) * 124, M.sin(-PI * (0.12 + i * 0.076)) * 102, 0, function () { box(g, i % 2 ? G3 : G2, -3, -4, 6, 7); }); });
      t.cracks(g, t.cx, y + 5, t.k, 0.5, WHITE, 3, 1.3); t.cracks(g, t.cx, y + 6, t.k * 0.8, 0.5, INK, 1.6, 1.3); },
    hit: function (t, x, y, n) { t.sfx(t.big ? 'big_bell' : 'bell', t.big ? 0.5 : 0.52 - 0.012 * M.min(20, n), 0.6 + 0.5 * t.w); if (t.big) t.sfx('clang', 0.4, 0.8); },
    end: function (t) { t.sfx('big_bell', 0.33, 1.2); t.sfx('guard_break', 0.4, 0.9); } }; };

  // the lid of the coffin that stands ready for him: it splits, and what is under it is empty
  A.wake = function () { return {
    back: function (t, g, y, n) { var i, x; for (i = 0; i < 4; i++) { x = 8 + i * 54; box(g, INK, x - 2, y - 118 - 14 * (i % 2), 4, 130); box(g, INK, x - 9, y - 122 - 14 * (i % 2), 18, 4); box(g, PAPER, x - 3, y - 144 - 14 * (i % 2), 6, 22); if (i * 0.25 + 0.2 > t.k) { ell(g, INK, x, y - 152 - 14 * (i % 2), 5, 9); ell(g, GOLD, x - t.j * 5, y - 151 - 14 * (i % 2), 3, 7); } } },
    under: function (t, g, y, n) {
      var i, x, d = 10 * t.k + 34 * t.c, a; box(g, INK, L, y - 3, W, 300); box(g, WOOD, L, y + 32, W, 200); for (i = 0; i < 6; i++) { box(g, INK, L + i * 50, y + 44, 40, 70); box(g, WOOD2, L + i * 50 + 3, y + 47, 34, 64); box(g, WOOD, L + i * 50 + 6, y + 50, 30, 61); }
      for (i = 0; i < 2; i++) { a = (i ? -1 : 1) * (0.08 * t.k + 0.05 * t.j + 0.2 * t.c); at(g, i ? 232 : -34, y + d * 0.2, a, function () { x = i ? -176 : 0; box(g, INK, x, -3, i ? 176 : 92, 31); box(g, WOOD, x, 0, i ? 176 : 92, 25); box(g, WOOD3, x, 0, i ? 176 : 92, 3); box(g, INK, x, 14, i ? 176 : 92, 2); }); }
      if (t.k > 0.15) poly(g, INK, [54 - d, y - 2, 60 - d * 0.4, y + 12, 52 - d * 0.6, y + 30, 66 + d * 0.8, y + 30, 60 + d * 0.5, y + 15, 66 + d, y - 2]); for (i = 0; i < 12 * t.k; i++) at(g, t.cx + (i - 5) * 11, y + 2 + hop(t, i, 30), 0.5 + noise(i) * 2.2 + tilt(t, i, 2), function () { box(g, INK, -11, -3, 22, 6); box(g, WOOD2, -9, -1, 18, 2); }); },
    hit: function (t, x, y, n, near) { t.sfx('slam', 0.7 + 0.1 * noise(n), 0.9 * t.w + 0.2); if (n % 3 === 0 || t.big) t.sfx('crack', 0.55, 0.9); if (near) { shard(t, x, y, t.big ? 22 : 9, WOOD2, 290); shard(t, x, y, 5, INK); } },
    end: function (t, x, y) { t.sfx('guard_break', 0.45, 1); t.sfx('door_burst', 0.6, 1); shard(t, x, y, 30, WOOD2, 350); } }; };

  // the laid table: all that stands on it jumps, falls, and lies in pieces under him
  A.feast = function () { return { sky: 'low',
    back: function (t, g, y) { var i, x; for (i = 0; i < 3; i++) { x = 24 + i * 66; box(g, INK, x - 3, y - 96, 6, 96); line(g, INK, x - 20, y - 84, x + 20, y - 84, 5); for (var j = -1; j < 2; j++) { box(g, PAPER, x + j * 19 - 3, y - 108, 6, 22); ell(g, GOLD, x + j * 19 - t.j * 4, y - 114, 3, 7); } } },
    under: function (t, g, y, n) {
      var i, x, u; wood(g, y, t.H, WOOD, 40); poly(g, PAPER, [L, y - 1, 240, y - 1, 240, y + 30, 208, y + 44, 176, y + 30, 140, y + 46, 104, y + 31, 70, y + 47, 34, y + 31, 4, y + 45, L, y + 30]); for (i = 0; i < 14; i++) line(g, G3, L + i * 20, y + 8, L + 4 + i * 20, y + 32, 2);
      for (i = 0; i < 6; i++) { x = [-8, 22, 104, 132, 160, 190][i]; u = hop(t, i, 34); if (noise(i + 2) < t.k * 1.1) { for (var q = 0; q < 4; q++) at(g, x + (q - 1.5) * 9, y + 6 + q * 2 + hop(t, i * 4 + q, 24), noise(i + q) * 6, function () { poly(g, INK, [-7, -4, 7, -3, 2, 7]); poly(g, WHITE, [-4, -2, 4, -1, 1, 4]); }); continue; }
        if (i % 2) { at(g, x, y + u, tilt(t, i, 1.4), function () { box(g, INK, -8, -30, 16, 17); box(g, GOLD, -6, -28, 12, 12); box(g, INK, -2, -14, 4, 12); box(g, INK, -8, -3, 16, 4); }); } else at(g, x, y + u + 3, tilt(t, i, 0.7), function () { ell(g, INK, 0, 0, 21, 6); ell(g, WHITE, 0, -1, 18, 4); ell(g, G3, 0, -1, 11, 2); }); }
      ell(g, DARK, t.cx + 6, y + 9, 20 + 46 * t.k, 3 + 6 * t.k); },
    hit: function (t, x, y, n, near) { t.sfx('glass_clink', 0.7 + 0.5 * noise(n), 1); t.sfx('slam', 0.8, 0.6); if (n % 3 === 1 || t.big) t.sfx('glass_storm', 0.8 + 0.3 * noise(n), 0.5 + 0.4 * t.w); if (near) { shard(t, x, y - 4, t.big ? 20 : 9, WHITE, 300); shard(t, x + 40, y - 14, 7, GOLD, 210); } },
    end: function (t, x, y) { t.sfx('glass_storm', 0.6, 1.1); t.sfx('guard_break', 0.5); shard(t, x, y, 34, WHITE, 360); } }; };

  // soft ground, white flowers. It makes almost no sound there, and that is worse
  A.moon = function () { return { sky: 'high',
    back: function (t, g, y) { ell(g, WHITE, 34, y - 150, 44, 44); ell(g, G3, 24, y - 160, 9, 7); ell(g, G3, 46, y - 138, 12, 8); for (var i = 0, u; i < 18 + 24 * t.k; i++) { u = (noise(i) + t.t * 0.2 * (0.5 + noise(i + 9))) % 1; at(g, 190 * noise(i * 3) - 30 * u + t.j * 10, y - 210 * (1 - u), t.t * 3 + i, function () { box(g, INK, -4, -2, 8, 5); box(g, i % 6 ? WHITE : RED, -3, -1, 6, 3); }); } },
    under: function (t, g, y, n) {
      var i, x, a, h, d = 6 + 32 * t.k; poly(g, INK, [L, y - 2, 20, y - 2, 34, y + d * 0.5, 60, y + d, 92, y + d * 0.5, 108, y - 2, 240, y - 2, 240, t.H + 90, L, t.H + 90]); for (i = 0; i < 18; i++) line(g, G1, L + noise(i) * W, y + 24 + noise(i + 7) * 80, L + noise(i) * W + 16, y + 26 + noise(i + 7) * 80, 2);
      for (i = 0; i < 46; i++) { x = L + i * 6 + noise(i) * 5; a = x - t.cx; if (M.abs(a) < 18 + 34 * t.k) continue; h = 14 + 24 * noise(i + 3); a = clamp(30 / a, -1, 1) * (t.j + 0.5 * t.k) * 20 + 2 * M.sin(t.t * 2 + i); line(g, INK, x, y + 4, x + a, y - h, 3); if (i % 2 === 0) { ell(g, INK, x + a, y - h - 2, 8, 7); ell(g, noise(i) < t.k * 0.5 ? RED : WHITE, x + a, y - h - 2, 6, 5); } } },
    hit: function (t, x, y, n, near) { t.sfx('land', 0.4, 1); t.sfx('grit', 0.6, 0.9); if (t.big) t.sfx('gust', 0.7, 0.6); if (near) { shard(t, x, y, t.big ? 24 : 9, INK, 250); shard(t, x, y - 8, t.big ? 26 : 10, WHITE, 170); } },
    end: function (t, x, y) { t.sfx('gust', 0.5, 1); shard(t, x, y, 40, WHITE, 240); } }; };

  // under water. He is not beaten to death here: he is not let up
  A.leak = function () { return { sky: 'low',
    back: function (t, g, y) { var i, q; for (i = 0; i < 5; i++) { q = 6 + i * 46; box(g, INK, q, y - 260, 14, 260); box(g, G2, q + 3, y - 260, 3, 260); } for (i = 0; i < 12; i++) { q = (noise(i) + t.t * 1.7) % 1; box(g, WHITE, 22 + 46 * (i % 4), y - 200 + 200 * q, 3, 18); } },
    under: function (t, g, y, n) {
      var i, j, q, r, up = 5 * t.k; box(g, INK, L, y + 4 - up, W, 300); box(g, G1, L, y + 10 - up, W, 300); for (i = 0; i < 22; i++) { q = L + i * 13; r = 4 * M.sin(t.t * 5 + i * 0.9) + 9 * t.j * M.sin(i * 1.7 + t.t * 30); poly(g, PAPER, [q, y + r - up, q + 7, y - 4 + r - up, q + 14, y + r - up, q + 14, y + 3 + r - up, q, y + 3 + r - up]); }
      for (i = 0; i < 5; i++) { r = ((t.t * 0.8 + i / 5) % 1); ell(g, i % 2 ? G3 : INK, t.cx + 4, y + 16, 20 + 110 * r, 3 + 24 * r, 0, 3 * (1 - r)); } for (i = 0; i < 26; i++) { q = (noise(i) + t.t * (0.6 + noise(i + 4))) % 1; ell(g, WHITE, t.cx - 24 + 56 * noise(i * 3) + 4 * M.sin(t.t * 9 + i), y + 90 * (1 - q), 1 + 4 * noise(i + 1), 1 + 4 * noise(i + 1), 0, 1.4); }
      for (j = 0; j < 4 * t.k; j++) ell(g, DARK, t.cx + 12 * j - 10, y + 24 + j * 9, 26, 5); },
    front: function (t, g, y) { var i, a, l; g.globalAlpha = 0.72; box(g, G1, L, y + 2, 176, 26); g.globalAlpha = 1; box(g, PAPER, L, y + 1, 176, 2); if (t.j > 0.12) for (i = 0; i < 15; i++) { a = -PI * (0.12 + 0.76 * i / 14); l = t.j * (50 + 80 * noise(i + t.n)); poly(g, i % 3 ? WHITE : INK, [t.cx + M.cos(a) * 24 - 5, y + 4, t.cx + M.cos(a) * l, y + M.sin(a) * l, t.cx + M.cos(a) * 24 + 5, y + 4]); } },
    hit: function (t, x, y, n, near) { t.sfx('splash', 0.7 + 0.2 * noise(n), 0.9); t.sfx('plash', 0.6, 0.9); if (t.big) { t.sfx('water_rise', 0.7, 0.8); t.sfx('oh_under', 0.8, 0.8); } if (near) shard(t, x, y - 6, t.big ? 34 : 16, WHITE, 300); },
    end: function (t) { t.sfx('tide', 0.6, 1); } }; };

  // the edge of the stage, and the row of lamps in it. One bulb for each blow, and at last it is dark up there
  A.stage = function () { return {
    back: function (t, g, y, n) { var i, x; box(g, DARK, -14, y - 300, 208, 300); for (i = 0; i < 12; i++) { x = -14 + i * 19 + 3 * M.sin(t.t * 2 + i); poly(g, i % 2 ? RED : INK, [x, y - 300, x + 11, y - 300, x + 13 + 5 * t.j, y, x - 2, y]); } poly(g, WHITE, [70, y - 300, 110, y - 300, 196, y, 0, y]); poly(g, PAPER, [80, y - 300, 100, y - 300, 172, y, 24, y]); },
    under: function (t, g, y, n) {
      var i, x, on; wood(g, y, t.H, WOOD, 26); t.cracks(g, t.cx, y + 8, t.k, 0.36, INK, 4, 1.4); box(g, INK, L, y + 42, W, 18); for (i = 0; i < 9; i++) { x = L + 12 + i * 28; on = i * 7 % 9 >= t.k * 9.4; poly(g, INK, [x - 13, y + 60, x - 10, y + 34, x + 10, y + 34, x + 13, y + 60]); if (on) { poly(g, WHITE, [x - 6, y + 38, x + 6, y + 38, x + 24, y - 26, x - 24, y - 26]); ell(g, GOLD, x, y + 40, 8, 8); ell(g, WHITE, x, y + 39, 5, 5); } else { ell(g, G2, x, y + 40, 7, 6, 0, 2); line(g, PAPER, x - 5, y + 37, x + 1, y + 32, 2); } } box(g, INK, L, y + 60, W, 240); },
    hit: function (t, x, y, n, near) { t.sfx('stg_board', 0.7, 1); t.sfx('glass_clink', 0.5 + 0.4 * noise(n), 1); if (t.big) { t.sfx('glass_storm', 1, 0.7); t.sfx('lamp_off', 0.7, 0.9); } if (near) { shard(t, 20 + 130 * noise(n * 3), y + 36, 12, WHITE, 260); shard(t, 20 + 130 * noise(n * 3), y + 36, 8, GOLD, 220); shard(t, x, y, 7, WOOD2); } },
    end: function (t) { t.sfx('glass_storm', 0.7, 1); t.sfx('stg_switch', 0.6, 1); } }; };

  // the parapet: beyond it there is nothing. Stone after stone of it goes down before he does
  A.draught = function () { return { sky: 'day',
    back: function (t, g, y) { var i, q; for (i = 0; i < 16; i++) { q = (noise(i) + t.t * (1.2 + noise(i + 2))) % 1; line(g, i % 3 ? G3 : INK, 220 * q - 40, y - 230 + 220 * noise(i * 3), 220 * q - 10, y - 236 + 220 * noise(i * 3), 2); } poly(g, G2, [-14, y - 10, 30, y - 46, 60, y - 18, 96, y - 60, 140, y - 22, 194, y - 50, 194, y + 60, -14, y + 60]); },
    under: function (t, g, y, n) {
      var i, x, d, r; g.save(); r = 1; box(g, INK, 34 - 6 * t.k, y - 3, 220, 300); for (i = 0; i < 7; i++) for (d = 0; d < 5; d++) { x = 36 + i * 36 + (d % 2) * 16; box(g, d ? G1 : G2, x + 2, y + d * 30 + (d ? 2 : 0), 31, 26); box(g, PAPER, x + 2, y + d * 30 + (d ? 2 : 0), 31, 2); } g.restore();
      for (i = 0; i < 6; i++) { x = -30 + i * 14; d = i < t.k * 6 ? 40 + 420 * ((t.t * 0.9 + noise(i)) % 1) : hop(t, i, 10); if (d > 0 && t.k > 0.95 && i > 3) d = 400; at(g, x + 8, y + d, d > 0 ? t.t * 3 + i : tilt(t, i, 0.3), function () { box(g, INK, -11, -3, 22, 24); box(g, G2, -8, 0, 16, 18); box(g, PAPER, -8, 0, 16, 2); }); }
      t.cracks(g, t.cx + 6, y + 9, t.k, 0.5, INK, 4, 1.4); for (i = 0; i < 6; i++) line(g, WHITE, -30 + i * 9, y + 60 + i * 30, 26 + i * 4, y + 48 + i * 34, 2); },
    hit: function (t, x, y, n, near) { t.sfx('h_stone', 0.7 + 0.2 * noise(n), 0.9); t.sfx('gust', 0.9 + 0.3 * noise(n), 0.4 + 0.3 * t.w); if (near) { shard(t, 24, y + 8, t.big ? 24 : 10, INK, 220, PI * 0.8); shard(t, x, y, 7, G2, 280); } },
    end: function (t) { t.sfx('h_tower', 0.9, 1); t.sfx('gust', 0.5, 1); }, breaks: true }; };

  // the ice. You can see it coming to an end from below
  A.ice = function () { return { sky: 'day', glass: true,
    back: function (t, g, y) { var i, x; for (i = 0; i < 10; i++) { x = -8 + i * 22; poly(g, i % 2 ? INK : G2, [x, y - 300, x + 18, y - 300, x + 9, y - 190 + 60 * noise(i) + t.j * 8]); } },
    under: function (t, g, y, n) {
      var i, q; box(g, INK, L, y - 3, W, 300); box(g, WHITE, L, y, W, 8); box(g, PAPER, L, y + 8, W, 22); box(g, G3, L, y + 30, W, 20); box(g, G2, L, y + 50, W, 10); box(g, INK, L, y + 60, W, 300); for (i = 0; i < 12; i++) line(g, WHITE, L + i * 24, y + 12 + noise(i) * 20, L + i * 24 + 26, y + 6 + noise(i) * 20, 2);
      t.cracks(g, t.cx, y + 14, t.k * 1.1, 0.44, INK, 5, 1.9); t.cracks(g, t.cx, y + 13, t.k * 0.9, 0.44, WHITE, 1.6, 1.9); for (i = 0; i < 9 * t.k; i++) { q = (i - 4) * 14; line(g, INK, t.cx + q, y + 6, t.cx + q * 1.7 + 6, y + 58, 3); } if (t.k > 0.35) { ell(g, INK, t.cx + 2, y + 6, 58 * (t.k - 0.3) + 60 * t.c, 7 * t.k + 14 * t.c); ell(g, G2, t.cx + 2, y + 8, 40 * (t.k - 0.3) + 40 * t.c, 3 * t.k + 7 * t.c, 0, 2); } },
    front: function (t, g, y) { for (var i = 0, u; i < 7; i++) { u = (t.k * 0.4 + t.j + t.c) * (12 + 26 * noise(i)); if (u > 4) poly(g, i % 2 ? WHITE : INK, [t.cx + (i - 3) * 19 - 9, y + 22, t.cx + (i - 3) * 22, y + 16 - u, t.cx + (i - 3) * 19 + 10, y + 23]); } },
    hit: function (t, x, y, n, near) { t.sfx('ice_crack', 0.6 + 0.4 * noise(n), 1.1); if (t.big) t.sfx('glass_storm', 0.5, 0.8); if (t.k > 0.5) t.sfx('plash', 0.7, 0.6); if (near) { shard(t, x, y, t.big ? 26 : 12, WHITE, 320); shard(t, x, y, 6, INK); } },
    end: function (t, x, y) { t.sfx('ice_crack', 0.4, 1.3); t.sfx('splash', 0.5, 1.2); shard(t, x, y, 40, WHITE, 330); } }; };

  // the manual. He is played: every blow is a chord, and keys fly like teeth
  A.organ = function () { return { sky: 'low',
    back: function (t, g, y, n) { var i, x, h; for (i = 0; i < 11; i++) { x = -12 + i * 19; h = 110 + 130 * M.abs(M.sin(i * 1.3 + 1)); box(g, INK, x, y - 40 - h, 16, h + 40); box(g, i % 2 ? G2 : G3, x + 3, y - 38 - h, 4, h + 38); poly(g, PAPER, [x + 3, y - 66, x + 13, y - 66, x + 8, y - 48]); if (t.j > 0.1 && (i + n) % 3 === 0) for (var q = 1; q < 4; q++) box(g, WHITE, x + 2 - q, y - 46 - h - q * 13 * (1.2 - t.j), 12 + q * 2, 3); } },
    under: function (t, g, y, n) {
      var i, x, d, a, w = 17; box(g, INK, L, y - 3, W, 300); for (i = 0; i < 16; i++) { x = L + i * w; a = M.abs(x + 8 - t.cx); d = a < 34 + 20 * t.j ? 7 * M.min(1, t.j * 2) : 0; if (noise(i * 5 + 1) < t.k * 0.75 && a < 110) { box(g, WOOD, x + 2, y + 6, w - 4, 34); box(g, INK, x + 4, y + 9, w - 8, 28); continue; } box(g, WHITE, x + 1, y + d, w - 2, 40); box(g, G3, x + 1, y + d + 36, w - 2, 6); if (i % 7 !== 2 && i % 7 !== 6) { box(g, INK, x + 11, y - 5 + d, 12, 24); box(g, G2, x + 13, y - 5 + d, 6, 3); } }
      box(g, WOOD, L, y + 44, W, 12); box(g, WOOD3, L, y + 44, W, 2); for (i = 0; i < 16; i++) { x = L + i * w; box(g, G3, x + 1, y + 58, w - 2, 32); if (i % 7 !== 2 && i % 7 !== 6) box(g, INK, x + 11, y + 56, 12, 20); } box(g, WOOD, L, y + 92, W, 8); },
    front: function (t, g, y, n) { for (var i = 0, u; i < 8 * t.k + 1; i++) { u = t.j; if (u > 0.05) at(g, t.cx + (i - 4) * 20 * (1.6 - u), y - 60 * u * (0.5 + noise(i + n)) + 12, i * 2 + u * 7, function () { box(g, INK, -5, -13, 10, 26); box(g, i % 3 ? WHITE : G2, -3, -11, 6, 22); }); } },
    hit: function (t, x, y, n, near) { var k = ['S', 'G', 'F'][n % 3]; t.sfx(t.big ? 'organ_full' : 'organ_' + k, 0.7 + 0.25 * noise(n * 3), 0.8); t.sfx('organ_key', 0.6, 1); t.sfx('h_crack', 1, 0.4); if (near) shard(t, x, y - 2, t.big ? 20 : 8, WHITE, 280); },
    end: function (t) { t.sfx('organ_full', 0.5, 1); t.sfx('organ_die', 0.6, 0.9); } }; };

  // the pan of the great scales. The hand above it says how much he weighs by now
  A.scales = function () { var hand = 0; return {
    back: function (t, g, y, n) { hand += (t.k - hand) * 0.2; var a = -PI * (1.1 - 1.2 * (hand + 0.16 * t.j)), i, q; ell(g, INK, 30, y - 126, 62, 62); ell(g, PAPER, 30, y - 126, 57, 57); for (i = 0; i <= 12; i++) { q = -PI * (1.1 - 1.2 * i / 12); line(g, i > 9 ? RED : INK, 30 + M.cos(q) * 44, y - 126 + M.sin(q) * 44, 30 + M.cos(q) * 53, y - 126 + M.sin(q) * 53, i % 3 ? 2 : 4); } line(g, INK, 30 - M.cos(a) * 12, y - 126 - M.sin(a) * 12, 30 + M.cos(a) * 46, y - 126 + M.sin(a) * 46, 5); ell(g, INK, 30, y - 126, 7, 7); for (i = 0; i < 2; i++) for (q = 0; q < 15; q++) ell(g, INK, i ? 206 - q * 2.4 : -26 + q * 2.4, y - 6 - q * 15 + 5 * t.j * M.sin(q + t.t * 40), 3.4, 7, i ? 0.2 : -0.2, 3); },
    under: function (t, g, y, n) { var d = 5 * M.sin(t.t * 34) * t.j, i; at(g, 0, d, 0.012 * M.sin(t.t * 30) * t.j, function () { poly(g, PAPER, [L - 4, y - 4, 246, y - 4, 214, y + 42, 150, y + 64, 60, y + 64, -4, y + 42]); poly(g, INK, [L, y - 1, 240, y - 1, 209, y + 38, 148, y + 59, 62, y + 59, 1, y + 38]); line(g, G3, L + 6, y + 4, 232, y + 4, 3); line(g, G2, 6, y + 36, 60, y + 53, 3); for (i = 0; i < 12; i++) ell(g, G2, -20 + i * 21, y + 14, 3, 3); ell(g, G1, t.cx + 4, y + 3, 14 + 40 * t.k, 3 + 9 * t.k); ell(g, G3, t.cx + 4, y + 4 + 6 * t.k, 12 + 32 * t.k, 1 + 4 * t.k, 0, 2); }); for (i = 0; i < 4; i++) at(g, [-4, 118, 146, 184][i], y + hop(t, i, 26), tilt(t, i, 0.8), function () { box(g, INK, -10, -21, 20, 21); box(g, G2, -7, -18, 4, 16); box(g, INK, -4, -27, 8, 7); }); },
    hit: function (t, x, y, n, near) { t.sfx('clank', 0.42 + 0.06 * (n % 4), 1.1); t.sfx('clang', 0.5, 0.5 + 0.4 * t.w); t.sfx('tick', 0.8 + 0.03 * n, 0.9); if (near) shard(t, x, y - 2, 10, WHITE, 300); },
    end: function (t) { t.sfx('ring_out', 0.6, 1); t.sfx('clang', 0.3, 1.2); } }; };

  // the block. You bring him down on it like the hammer, and the paddles go up
  A.auction = function () { return { sky: 'low',
    back: function (t, g, y, n) { var i, x, u, h, l = M.min(26, 2 + t.n); for (i = 25; i >= 0; i--) { x = -10 + (i * 37) % 200; h = y - 26 - 30 * (i % 4); u = i < l ? 24 + 16 * noise(i) + 9 * t.j : 0; ell(g, i % 3 ? INK : G1, x, h, 10, 13); box(g, i % 3 ? INK : G1, x - 14, h + 9, 28, 60); if (u) { line(g, INK, x + 9, h + 16, x + 11, h - u, 4); ell(g, INK, x + 11, h - u - 10, 13, 13); ell(g, i % 5 === t.n % 5 ? RED : WHITE, x + 11, h - u - 10, 10, 10); R.Font.draw(g, String(1 + (i * 7) % 9), M.round(x + 11), M.round(h - u - 13), INK, { align: 'center' }); } } },
    under: function (t, g, y, n) { var i; poly(g, INK, [L, y - 3, 240, y - 3, 240, y + 20, L, y + 20]); box(g, WOOD, L, y, W, 15); box(g, WOOD3, L, y, W, 3); box(g, INK, L, y + 18, W, 300); box(g, WOOD, L, y + 24, W, 260); for (i = 0; i < 5; i++) { box(g, INK, L + 6 + i * 54, y + 36, 44, 120); box(g, WOOD2, L + 10 + i * 54, y + 40, 36, 112); box(g, WOOD, L + 13 + i * 54, y + 43, 33, 109); } ell(g, INK, t.cx + 4, y + 5, 58, 11); ell(g, WOOD2, t.cx + 4, y + 2 + 3 * t.j, 55, 9); ell(g, WOOD3, t.cx + 4, y + 1 + 3 * t.j, 40, 5, 0, 2); t.cracks(g, t.cx, y + 8, t.k, 0.4, INK, 4, 1.3); },
    hit: function (t, x, y, n, near) { t.sfx('oh_rap', 0.6 + 0.1 * noise(n), 1.2); t.sfx('slam', 0.9, 0.7); if (t.big) t.sfx('applause', 1.1, 0.35); if (near) shard(t, x, y, 9, WOOD2, 280); },
    end: function (t) { t.sfx('oh_stop', 0.7, 1); t.sfx('slam', 0.4, 1.2); t.sfx('applause', 0.9, 0.6); } }; };

  // a squared block with the wedges already in it. He is the hammer
  A.quarry = function () { return { sky: 'day',
    back: function (t, g, y) { var i; for (i = 0; i < 5; i++) { box(g, INK, -14 + i * 9, y - 52 - i * 46, 220 - i * 30, 50); box(g, i % 2 ? G2 : G3, -11 + i * 9, y - 49 - i * 46, 214 - i * 30, 44); for (var j = 0; j < 5; j++) line(g, INK, 4 + j * 44 + i * 7, y - 49 - i * 46, 1 + j * 44 + i * 7, y - 22 - i * 46, 2); } for (i = 0; i < 10; i++) { j = (noise(i) + t.t * 0.9) % 1; if (t.k > 0.2) box(g, INK, noise(i * 3) * 180, y - 220 + 220 * j, 3 + 4 * noise(i), 3 + 4 * noise(i)); } },
    under: function (t, g, y, n) {
      var d = 26 * t.k * t.k + 40 * t.c, i; box(g, INK, L, y - 3, W, 300); for (i = 0; i < 2; i++) at(g, i ? t.cx + 6 + d * 0.7 : t.cx + 6 - d, y + (i ? 0.1 : 0.3) * d, (i ? 1 : -1) * 0.002 * d, function () { box(g, INK, i ? 0 : -110, -3, i ? 190 : 110, 160); box(g, PAPER, i ? 3 : -107, 0, i ? 184 : 104, 12); box(g, G3, i ? 3 : -107, 12, i ? 184 : 104, 140); for (var j = 0; j < 9; j++) line(g, G2, (i ? 14 : -100) + j * (i ? 20 : 11), 18, (i ? 8 : -104) + j * (i ? 20 : 11), 44 + 40 * noise(j), 2); });
      if (d > 2) poly(g, INK, [t.cx + 6 - d - 2, y - 4, t.cx + 8 + d * 0.7, y - 4, t.cx + 6, y + 160]); for (i = 0; i < 5; i++) at(g, t.cx + 6 + (i - 2) * 3, y + 22 + i * 26 - 3 * t.j, 0, function () { poly(g, INK, [-9, -10, 9, -10, 0, 16]); poly(g, G2, [-6, -8, 2, -8, 0, 10]); }); t.cracks(g, t.cx, y + 8, t.k, 0.5, INK, 4, 1.5); },
    hit: function (t, x, y, n, near) { t.sfx('h_stone', 0.6 + 0.2 * noise(n), 0.7 + 0.5 * t.w); t.sfx('stone', 0.6, 0.9); if (t.big) t.sfx('h_crack', 0.6, 1); if (near) { shard(t, x, y, t.big ? 26 : 11, INK, 300); shard(t, x, y, 9, WHITE, 320); } },
    end: function (t, x, y) { t.sfx('h_tower', 0.7, 1); t.sfx('crack', 0.4, 1); shard(t, x, y, 34, PAPER, 340); }, breaks: true }; };

  // the great wheel of the hoist: it turns one tooth further with every blow, and he is in the way of it
  A.hoist = function () { var a = 0; return {
    back: function (t, g, y, n) { var i, q; for (i = 0; i < 4; i++) { q = 14 + i * 52; for (var j = 0; j < 20; j++) ell(g, INK, q, y - 260 + j * 14 + (i % 2 ? 1 : -1) * ((t.n * 7 + 9 * t.j) % 14), j % 2 ? 2 : 5, 8, 0, 3); } box(g, INK, -14, y - 230, 210, 16); },
    under: function (t, g, y, n) {
      a += ((t.n * 0.18) - a) * 0.35; at(g, 92, y + 178, 0, function () { var i, q, r; for (i = 0; i < 30; i++) { q = i * PI / 15 + a; r = 186; at(g, M.cos(q) * r, M.sin(q) * r, q, function () { box(g, PAPER, -16, -14, 24, 28); box(g, INK, -16, -11, 21, 22); box(g, G2, 0, -8, 3, 16); }); } ell(g, PAPER, 0, 0, 177, 177); ell(g, INK, 0, 0, 174, 174); ell(g, G2, 0, 0, 160, 160, 0, 3); ell(g, G1, 0, 0, 128, 128, 0, 16); for (i = 0; i < 6; i++) { q = i * PI / 3 + a; line(g, G1, 0, 0, M.cos(q) * 128, M.sin(q) * 128, 18); line(g, G3, M.cos(q + 0.06) * 20, M.sin(q + 0.06) * 20, M.cos(q + 0.06) * 120, M.sin(q + 0.06) * 120, 2); } });
      ell(g, DARK, t.cx, y + 6, 12 + 36 * t.k, 2 + 5 * t.k); },
    hit: function (t, x, y, n, near) { t.sfx('wheel_arm', 0.6 + 0.1 * noise(n), 0.9); t.sfx('clank', 0.5, 1); if (t.big) t.sfx('clang', 0.4, 1); if (near) { shard(t, x, y - 2, t.big ? 22 : 10, WHITE, 340); shard(t, x, y - 2, 7, GOLD, 330); } },
    end: function (t) { t.sfx('wheel_arm', 0.35, 1.2); t.sfx('guard_break', 0.4, 1); } }; };

  // the stairs of the penitents. He goes down them on his face, one for each blow
  A.penance = function () { var s = 0; return { sky: 'day',
    back: function (t, g, y, n) { var i; s += (t.n - s) * 0.3; for (i = 0; i < 9; i++) { var q = i * 46 - (s * 15) % 46; poly(g, i % 2 ? G2 : G3, [q - 20, y - 260, q + 12, y - 260, q + 12, y, q - 20, y]); box(g, INK, q - 22, y - 260, 4, 260); } },
    under: function (t, g, y, n) {
      var i, f = (s % 1), x, h; box(g, INK, 96, y - 3, 140, 300); for (i = -2; i < 9; i++) { x = 96 - (i + 1 - f) * 34; h = y + (i - f) * 25 + 22; if (i < 0) { x = 96; h = y; } box(g, INK, L, h - 3, x - L + (i < 0 ? 200 : 34), 300); box(g, PAPER, L, h, x - L + (i < 0 ? 200 : 34), 5); box(g, i % 2 ? G2 : G3, L, h + 5, x - L + (i < 0 ? 200 : 34), 18); }
      poly(g, PAPER, [L, y - 1, 240, y - 1, 240, y + 5, L, y + 5]); box(g, G2, L, y + 5, W, 16); box(g, INK, L, y + 21, W, 4); t.cracks(g, t.cx, y + 8, t.k, 0.4, INK, 4, 1.3); for (i = 0; i < M.min(14, t.n); i++) ell(g, i % 2 ? RED : DARK, 20 + noise(i) * 70, y + 28 + i * 14, 8 + 7 * noise(i), 2); },
    hit: function (t, x, y, n, near) { t.sfx('step', 0.4, 1.2); t.sfx('h_stone', 0.9 - 0.012 * M.min(30, n), 0.8); if (near) { shard(t, x, y, t.big ? 20 : 9, INK, 270); shard(t, x, y, 6, PAPER, 280); } },
    end: function (t) { t.sfx('h_tower', 1, 0.8); t.sfx('bell_far', 0.5, 0.8); }, breaks: true }; };

  // the wall of tallies. Somebody keeps count of what you do here, and it is you
  A.oath = function () { return { sky: 'high',
    back: function (t, g, y, n) { var i, x, z, q; box(g, INK, -14, y - 330, 208, 330); for (i = 0; i < t.n && i < 50; i++) { q = i / 5 | 0; x = 6 + (q % 2) * 44; z = y - 70 - 40 * (((t.n - 1) / 10 | 0) - (q / 2 | 0)); if (z < y - 330) continue; if (i % 5 < 4) line(g, i === t.n - 1 && t.j > 0.2 ? RED : WHITE, x + (i % 5) * 7 + noise(i) * 2, z, x + (i % 5) * 7 - 2 + noise(i + 3) * 3, z + 28, 3); else line(g, i === t.n - 1 && t.j > 0.2 ? RED : WHITE, x - 7, z + 22, x + 28, z + 5, 3); } },
    under: function (t, g, y, n) { var i; box(g, PAPER, L, y - 3, W, 6); box(g, INK, L, y + 3, W, 300); box(g, G2, L, y + 3, W, 40); for (i = 0; i < 6; i++) box(g, INK, L + i * 48, y + 3, 3, 40); box(g, INK, L, y + 43, W, 4); box(g, G1, L, y + 47, W, 60); t.cracks(g, t.cx, y + 9, t.k, 0.44, INK, 5, 1.6); for (i = 0; i < 16; i++) box(g, WHITE, L + noise(i) * W, y + 5 + noise(i + 4) * 12 + hop(t, i, 9), 6 + 5 * noise(i), 2); },
    hit: function (t, x, y, n, near) { t.sfx('h_stone', 0.9, 0.8); t.sfx('grit', 1.3 + 0.3 * noise(n), 1); if (t.big) t.sfx('seal', 0.6, 1); if (near) { shard(t, x, y, 14, WHITE, 230); shard(t, x, y, 8, INK); } },
    end: function (t) { t.sfx('seal', 0.4, 1.2); t.sfx('bow', 0.5, 0.7); }, breaks: true }; };

  // the foot of a column in the walk round the garden. The column does not mind for long
  A.cloister = function () { return { sky: 'high',
    back: function (t, g, y, n) { var i, x, q = 3 * M.sin(t.t * 50) * t.j; for (i = 0; i < 4; i++) { x = -30 + i * 66; g.strokeStyle = hex[INK]; g.lineWidth = 12; g.beginPath(); g.arc(x + 33, y - 150, 30, PI, 0); g.stroke(); box(g, INK, x - 7, y - 152, 14, 152); box(g, G3, x - 4, y - 152, 3, 152); } x = -2 + q; poly(g, INK, [x - 22 - 3, y - 300, x + 27, y - 300, x + 24 - 16 * t.k * noise(1), y - 80, x + 29, y - 3, x - 26, y - 3]); box(g, PAPER, x - 18, y - 300, 7, 298); box(g, G2, x - 8, y - 300, 8, 298); for (i = 0; i < 9 * t.k; i++) line(g, WHITE, x - 16 + noise(i) * 20, y - 20 - i * 26, x + 2 + noise(i + 4) * 20, y - 42 - i * 26, 3); },
    under: function (t, g, y, n) { var i; box(g, INK, L, y - 3, W, 300); box(g, PAPER, L, y, W, 5); for (i = 0; i < 7; i++) { poly(g, i % 2 ? G2 : G1, [t.cx + (i - 3) * 40, y + 5, t.cx + (i - 2) * 40, y + 5, t.cx + (i - 2) * 70, y + 170, t.cx + (i - 3) * 70, y + 170]); } rows(g, INK, y, y + 90, 22, 3); t.cracks(g, t.cx, y + 10, t.k, 0.42, INK, 5, 1.6); poly(g, INK, [L, y - 18, 28, y - 18, 34, y - 2, L, y - 2]); box(g, PAPER, L, y - 15, 58, 3); for (i = 0; i < 10; i++) at(g, 14 + i * 19, y + 16 + hop(t, i, 26), i, function () { poly(g, INK, [-6, 0, 0, -4, 7, 0, 0, 4]); poly(g, i % 4 ? G3 : RED, [-4, 0, 0, -2, 5, 0, 0, 2]); }); },
    hit: function (t, x, y, n, near) { t.sfx('h_stone', 0.8 + 0.2 * noise(n), 0.9); if (t.big || n % 5 === 0) t.sfx('bell_far', 0.8, 0.6); if (near) { shard(t, x, y, t.big ? 22 : 10, INK); shard(t, 6, y - 90 * noise(n), 9, PAPER, 200, 0.3); } },
    end: function (t) { t.sfx('h_tower', 0.8, 1.1); t.sfx('bell_far', 0.5, 1); }, breaks: true }; };

  // on the back of the thing that sleeps under the floor. It feels every one of them, and its quills stand up
  A.sleeper = function () { return { sky: 'low',
    back: function (t, g, y, n) { var i, x, h, q = 5 * M.sin(t.t * 1.6); for (i = 0; i < 24; i++) { x = -14 + i * 9; h = 40 + 60 * noise(i) + q + 60 * t.k * noise(i + 3) + 40 * t.j; poly(g, i % 3 ? INK : G2, [x - 5, y + 4, x + 24 - 34 * t.k - 14 * t.j, y - h, x + 5, y + 4]); } },
    under: function (t, g, y, n) {
      var i, x, q = 4 * M.sin(t.t * 1.6) - 5 * t.j, d = 12 * M.min(1, t.j * 1.4) + 7 * t.k; g.fillStyle = hex[INK]; g.beginPath(); g.moveTo(L, t.H + 80); g.lineTo(L, y + 8 - q); g.quadraticCurveTo(12, y - 8 - q, t.cx - 34, y); g.quadraticCurveTo(t.cx + 4, y + d * 2, t.cx + 44, y); g.quadraticCurveTo(150, y - 10 - q, 240, y + 6 - q); g.lineTo(240, t.H + 80); g.fill();
      for (i = 0; i < 40; i++) { x = L + (i * 47) % W; line(g, i % 4 ? G1 : G2, x, y + 18 + (i % 8) * 17 + 4 * t.j * M.sin(i), x + 17, y + 12 + (i % 8) * 17, 3); } for (i = 0; i < 5; i++) { x = -8 + i * 24 + (i > 1 ? 50 : 0); q = 16 + 6 * t.j; line(g, INK, x, y + 8, x + 12 - 20 * t.k, y - 26 - q, 5); line(g, PAPER, x + 1, y + 6, x + 12 - 20 * t.k, y - 22 - q, 1.6); }
      if (t.k > 0.45) { i = clamp((t.k - 0.45) * 3, 0, 1); ell(g, PAPER, 30, y + 74, 32, 15 * i); ell(g, INK, 30 + 8 * M.sin(t.t * 2), y + 74, 9, 13 * i); ell(g, WHITE, 33 + 8 * M.sin(t.t * 2), y + 70, 2, 3 * i); } },
    hit: function (t, x, y, n, near) { t.sfx('land', 0.35, 1.1); t.sfx('oh_lid', 0.5, 0.7); if (t.big) t.sfx('thunder', 0.6, 0.8); if (near) shard(t, x, y, 12, INK, 240); },
    end: function (t) { t.sfx('eye_open', 0.5, 1); t.sfx('thunder', 0.4, 1.1); } }; };

  // the iron bed of the ward. The rails bend, the sheet does not stay white
  A.fever = function () { return {
    back: function (t, g, y, n) { var i, x; for (i = 0; i < 4; i++) { x = -14 + i * 56; poly(g, WHITE, [x, y - 260, x + 50, y - 260, x + 46 + 5 * M.sin(t.t + i) + 8 * t.j, y - 20, x + 4 + 5 * M.sin(t.t + i), y - 14]); for (var j = 0; j < 4; j++) line(g, G3, x + 8 + j * 11, y - 256, x + 9 + j * 11 + 4 * t.j, y - 24, 2); line(g, INK, x + 50, y - 260, x + 47 + 6 * t.j, y - 18, 3); } box(g, INK, -14, y - 264, 210, 6); },
    under: function (t, g, y, n) {
      var i, x, d; box(g, INK, L, y + 34, W, 300); poly(g, INK, [L, y - 3, 240, y - 3, 240, y + 36, L, y + 36]); g.fillStyle = hex[WHITE]; g.beginPath(); g.moveTo(L, y + 32); g.lineTo(L, y); g.lineTo(t.cx - 48, y); g.quadraticCurveTo(t.cx + 4, y + 14 + 14 * t.j, t.cx + 56, y); g.lineTo(240, y); g.lineTo(240, y + 32); g.fill(); for (i = 0; i < 11; i++) line(g, G3, t.cx + (i - 5) * 9, y + 8, t.cx + (i - 5) * 24, y + 30, 2);
      ell(g, DARK, t.cx + 2, y + 11, 12 + 42 * t.k, 3 + 8 * t.k); ell(g, RED, t.cx + 6, y + 10, 8 + 26 * t.k, 2 + 5 * t.k); for (i = 0; i < 9; i++) { x = L + 6 + i * 30; d = (noise(i) - 0.5) * 34 * (t.k + t.j * 0.4); g.strokeStyle = hex[PAPER]; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y + 40); g.quadraticCurveTo(x + d, y + 78, x, y + 116); g.stroke(); g.strokeStyle = hex[INK]; g.lineWidth = 2; g.stroke(); } g.strokeStyle = hex[PAPER]; g.lineWidth = 8; g.beginPath(); g.moveTo(L, y + 38); g.quadraticCurveTo(t.cx, y + 38 + 26 * t.k + 8 * t.j, 240, y + 38); g.stroke(); box(g, PAPER, L, y + 116, W, 7); },
    hit: function (t, x, y, n, near) { t.sfx('clank', 0.5 + 0.2 * noise(n), 0.9); t.sfx('cloth', 0.6, 1); if (t.big) t.sfx('h_slam', 0.7, 0.9); if (near) shard(t, x, y - 2, 9, WHITE, 230); },
    end: function (t) { t.sfx('guard_break', 0.4, 1); t.sfx('clang', 0.35, 1); } }; };

  // the shelves of the dead. They come down to look
  function skull(g, s) { ell(g, INK, 0, 0, 13 * s, 12 * s); box(g, INK, -8 * s, 6 * s, 16 * s, 10 * s); ell(g, WHITE, 0, 0, 10.5 * s, 9.5 * s); box(g, WHITE, -5.5 * s, 6 * s, 11 * s, 7 * s); ell(g, INK, -4.4 * s, 1.5 * s, 3 * s, 3.4 * s); ell(g, INK, 4.4 * s, 1.5 * s, 3 * s, 3.4 * s); poly(g, INK, [0, 5 * s, 2 * s, 8 * s, -2 * s, 8 * s]); }
  A.bones = function () { return { sky: 'low',
    back: function (t, g, y, n) { var i, x, z, f; for (i = 0; i < 4; i++) { box(g, INK, -14, y - 58 - i * 58, 210, 54); box(g, G3, -14, y - 5 - i * 58, 210, 4); } for (i = 0; i < 28; i++) { x = -2 + (i % 7) * 30; z = y - 24 - (i / 7 | 0) * 58; f = noise(i * 3 + 1) < t.k * 0.7; if (f) continue; at(g, x + tilt(t, i, 5), z + hop(t, i, 9), tilt(t, i, 0.9), function () { skull(g, 1); }); } },
    under: function (t, g, y, n) { var i, x; box(g, INK, L, y - 3, W, 300); for (i = 0; i < 64; i++) { x = L + (i * 31) % W; at(g, x, y + 8 + (i % 7) * 19 + hop(t, i, i % 7 ? 5 : 26), i * 1.3 + tilt(t, i, 1.2), function () { box(g, PAPER, -15, -2.5, 30, 5); ell(g, PAPER, -15, -2.5, 4, 3); ell(g, PAPER, -15, 2.5, 4, 3); ell(g, PAPER, 15, -2.5, 4, 3); ell(g, PAPER, 15, 2.5, 4, 3); line(g, G2, -12, 2, 12, 2, 1); }); } for (i = 0; i < 9 * t.k; i++) at(g, 6 + (i * 53) % 190, y + 12 + 13 * (i % 3) + hop(t, i + 7, 34), i, function () { skull(g, 1.05); }); },
    front: function (t, g, y, n) { for (var i = 0; i < 9; i++) if (t.j > 0.06) at(g, t.cx + (i - 4) * 22 * (1.5 - t.j), y + 8 - 80 * t.j * noise(i + n), i + t.j * 9, function () { box(g, INK, -13, -4, 26, 8); box(g, WHITE, -11, -2, 22, 4); }); },
    hit: function (t, x, y, n, near) { t.sfx('h_crack', 1 + 0.3 * noise(n), 0.9); t.sfx('clank', 1.3, 0.4); if (t.big) t.sfx('h_drag', 1.2, 0.7, { sec: 0.3 }); if (near) shard(t, x, y, t.big ? 26 : 12, WHITE, 300); },
    end: function (t, x, y) { t.sfx('h_tower', 1.3, 1); shard(t, x, y, 40, PAPER, 330); } }; };

  // the boards of the bridge: they break, one after the other, and there is a long way under them
  A.bridge = function () { return { sky: 'day',
    back: function (t, g, y, n) { var i, q = 6 * M.sin(t.t * 24) * t.j; for (i = 0; i < 2; i++) { g.strokeStyle = hex[INK]; g.lineWidth = i ? 3 : 6; g.beginPath(); g.moveTo(-14, y - 120 - i * 26); g.quadraticCurveTo(90, y - 76 - i * 26 + q * 3, 194, y - 120 - i * 26); g.stroke(); } for (i = 0; i < 9; i++) { var x = -4 + i * 23, u = (x - 90) / 104; line(g, INK, x, y - 98 - 22 * u * u + q, x + q, y, 3); } },
    under: function (t, g, y, n) {
      var i, x, b, d, q = 4 * M.sin(t.t * 24) * t.j; for (i = 0; i < 5; i++) { d = ((t.t * 0.4 + i / 5) % 1); line(g, G3, 10 + i * 40, y + 60 + 200 * d, 30 + i * 40, y + 54 + 200 * d, 2); } line(g, INK, L, y + 22 + q, 240, y + 22 + q, 6);
      for (i = 0; i < 9; i++) { x = L + i * 30; b = [5, 7, 2, 4, 8, 1, 6, 3, 9].indexOf(i) >= 0 && noise(i * 5 + 2) < t.k * 0.9 && i !== 3 && i < 8; if (b) { d = (t.t * 0.7 + noise(i)) % 1; at(g, x + 6, y + 6, 0.8, function () { box(g, INK, -2, -3, 15, 14); box(g, WOOD2, 0, 0, 11, 8); }); at(g, x + 14, y + 40 + 330 * d, t.t * 4 + i, function () { box(g, INK, -13, -5, 26, 10); box(g, WOOD, -11, -3, 22, 6); }); continue; } at(g, x, y + hop(t, i, 7) + q, tilt(t, i, 0.16), function () { box(g, INK, 0, -3, 29, 24); box(g, WOOD, 2, 0, 25, 18); box(g, WOOD3, 2, 0, 25, 3); box(g, INK, 6, 10, 15, 1); }); } t.cracks(g, t.cx, y + 6, t.k, 0.3, INK, 4, 1.1); },
    hit: function (t, x, y, n, near) { t.sfx('stg_board', 0.55 + 0.2 * noise(n), 1.1); if (n % 4 === 0 || t.big) t.sfx('crack', 0.5 + 0.2 * noise(n), 1); t.sfx('stg_rope', 0.6, 0.6); if (near) { shard(t, x, y, t.big ? 22 : 9, WOOD2, 300); shard(t, x, y, 5, INK); } },
    end: function (t, x, y) { t.sfx('guard_break', 0.4, 1.1); t.sfx('gust', 0.5, 1); shard(t, x, y, 32, WOOD2, 330); } }; };

  // the bars of the outer gate, laid down. They take his shape
  A.outer = function () { return {
    back: function (t, g, y, n) { var i; for (i = 0; i < 7; i++) { box(g, INK, -8 + i * 32, y - 280, 9, 280); box(g, G3, -6 + i * 32, y - 280, 2, 280); } for (i = 0; i < 3; i++) box(g, INK, -14, y - 70 - i * 80, 210, 9); },
    under: function (t, g, y, n) { var i, x, d; box(g, INK, L, y + 60, W, 300); for (i = 0; i < 12; i++) line(g, G1, L + i * 26, y + 70, L + i * 26 - 20, y + 150, 3); for (i = 0; i < 10; i++) { x = L + i * 28; d = clamp(1 - M.abs(x - t.cx) / 60, 0, 1) * (22 * t.k + 14 * t.j); g.lineCap = 'round'; line(g, PAPER, x, y + d - 1, x + 4, y + 62, 13); line(g, INK, x, y + d, x + 4, y + 62, 9); } g.strokeStyle = hex[PAPER]; g.lineWidth = 15; g.beginPath(); g.moveTo(L, y + 6); g.quadraticCurveTo(t.cx, y + 8 + 44 * t.k + 14 * t.j, 240, y + 6); g.stroke(); g.strokeStyle = hex[INK]; g.lineWidth = 11; g.stroke(); g.strokeStyle = hex[G3]; g.lineWidth = 2; g.stroke(); g.lineCap = 'butt'; },
    hit: function (t, x, y, n, near) { t.sfx('clang', 0.36 + 0.08 * noise(n), 0.9 + 0.3 * t.w); t.sfx('lock', 0.5, 0.8); if (near) { shard(t, x, y - 2, t.big ? 20 : 9, WHITE, 340); shard(t, x, y - 2, 5, GOLD, 320); } },
    end: function (t) { t.sfx('guard_break', 0.35, 1.2); t.sfx('door_burst', 0.6, 1); } }; };

  // the face of the great dial: with every blow a day goes by
  A.sundial = function () { var a = 0; return {
    back: function (t, g, y, n) { var d = t.n % 2, i, q; a += ((t.n + 1) * 0.7 - a) * 0.3; if (d) { box(g, INK, -14, y - 400, 208, 400); for (i = 0; i < 26; i++) box(g, WHITE, noise(i) * 180, y - 300 + noise(i + 7) * 290, 2, 2); } q = 52 + 7 * t.j; ell(g, INK, 44, y - 158, q + 4, q + 4); ell(g, d ? WHITE : GOLD, 44, y - 158, q, q); if (d) ell(g, INK, 68, y - 170, 44, 44); else for (i = 0; i < 16; i++) line(g, INK, 44 + M.cos(i * PI / 8 + a) * 64, y - 158 + M.sin(i * PI / 8 + a) * 64, 44 + M.cos(i * PI / 8 + a) * (80 + 14 * t.j), y - 158 + M.sin(i * PI / 8 + a) * (80 + 14 * t.j), 4); },
    under: function (t, g, y, n) { var i, q; box(g, INK, L, y - 3, W, 300); at(g, 98, y + 62, 0, function () { ell(g, PAPER, 0, 0, 168, 62); ell(g, INK, 0, 2, 160, 56, 0, 3); ell(g, G3, 0, 4, 128, 42); for (i = 0; i < 24; i++) { q = i * PI / 12; line(g, INK, M.cos(q) * 132, 3 + M.sin(q) * 45, M.cos(q) * 153, 3 + M.sin(q) * 53, i % 2 ? 2 : 5); } poly(g, INK, [0, 0, M.cos(a) * 150, M.sin(a) * 52, M.cos(a + 0.24) * 150, M.sin(a + 0.24) * 52]); }); t.cracks(g, t.cx, y + 11, t.k, 0.4, INK, 5, 1.6); },
    hit: function (t, x, y, n, near) { t.sfx('h_stone', 0.8, 0.8); t.sfx(n % 2 ? 'tick_low' : 'tick', 0.7, 1.2); if (t.big) t.sfx('toll', 0.7, 0.9); if (near) shard(t, x, y, t.big ? 22 : 10, n % 2 ? WHITE : INK, 290); },
    end: function (t) { t.sfx('toll', 0.45, 1.1); t.sfx('eclipse', 0.7, 0.7); }, breaks: true }; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
