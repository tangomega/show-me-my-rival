// SHOW ME MY RIVAL 2.0 - the Kiln goes on behind its oven: the forge, then the foundry with its river of melt, then a platform that hangs on chains over the lake it runs into. See z_deep.js.
(function (R) {
  'use strict';
  if (!R.Deep || !R.Fort.rooms.kiln) return;
  var M = Math, D = R.Deep, G = R.Grit, K = G.kit, h = G.h, st = K.st, fl = K.fl, md = K.md, E = R.Pal.R7.ember, Y = R.Pal.R7.gold, W = 280, HH = 300;
  // the melt keeps its own colours, except where a deed is poured over everything
  function hot(p, i) { return p.hue ? p.m[[1, 2, 3, 4, 5, 6][i]] : [E[0], E[1], E[2], E[3], E[4], Y[5]][i]; }
  function melt(p, x0, x1, y, hh, sp, seed) {                         // a stream seen from the side: crusts that drift, bright cracks between them
    var j, x, n = M.floor(p.t * 8), u; K.fill(p.g, hot(p, 1), x0, y, x1 - x0, hh); for (j = 0; j < hh; j += 2) for (x = -12; x < 192; x += 9) { u = h(M.floor(x / 9) + j, seed, 411); var X = md(x + u * 40 + p.t * sp * (0.7 + 0.5 * u) - p.sx * 0.6, 204) - 12; if (X < x0 || X > x1) continue; K.fill(p.g, hot(p, u > 0.78 ? 0 : u > 0.5 ? 3 : u > 0.3 ? 2 : u > 0.14 ? 4 : 5), X, y + j, 4 + u * 13, u > 0.4 ? 2 : 1); }
  }
  function sparks(p, x, y, n, up, wide, seed) { for (var i = 0, u, q; i < n; i++) { q = h(i, seed, 412); u = md(p.t * (0.7 + q) + h(i, seed, 413), 1); K.fill(p.g, hot(p, 3 + (i % 3)), x + (h(i, M.floor(p.t * (0.7 + q) + h(i, seed, 413)), 414) - 0.5) * wide * (0.3 + u), y - up * 4 * u * (1 - u) * (0.4 + q), 1 + (i % 4 === 0), 1); } }

  // ------------------------------------------------------------------ 1: the foundry
  function works(X, Y, v) {
    var x = X - W / 2, y = HH - Y, s = st(X + v * 17, Y + v * 29), f = fl(X + v * 40, Y), a, d, u, c, l;
    // two rows of iron ribs that run away to the middle, with great arches between them
    for (a = 0; a < 3; a++) {
      c = [122, 84, 58][a]; u = M.abs(x) - c; d = [8, 5, 3][a]; if (M.abs(u) < d + (f - 0.5) * 1.4) return M.abs(u) > d - 1.4 ? (x * u < 0 ? (y < 120 ? 5 : 4) : 0) : md(y + a * 9, [22, 15, 10][a]) < 1.6 ? 3 : s > 0.88 ? 2 : a ? 1 : 0;
      l = [236, 196, 168][a]; u = M.sqrt(x * x + M.pow(M.max(0, y - l + c * 0.6) * 1.5, 2)) - c; if (y > l - c * 0.6 && M.abs(u) < d * 0.8) return u < -d * 0.4 ? (f > 0.2 ? 4 : 2) : s > 0.85 ? 2 : 0;
      if (u > 0 && y > l - c * 0.6 && a < 3) return s > 0.93 - a * 0.05 ? 2 : s > 0.7 ? 1 : 0;
    }
    // smoke that stands in the hall, lit from the river: pale low down, so that he is black before it
    c = K.big(X + y * 0.2, Y + v * 4, 26) * 0.6 + K.big(X * 2, Y + v * 7, 11) * 0.3 + s * 0.24; l = 1.42 - y / 170 - M.abs(x) / 240 + c - 0.55; return l > 1.12 ? 5 : l > 0.8 ? 4 : l > 0.55 ? 3 : l > 0.3 ? 2 : l > 0.12 ? 1 : 0;
  }
  function pit(X, y, v) { var s = st(M.round(X * 0.6) + v * 31, y * 5 + v * 13), f = fl(X + v * 9, y), u = X - 180, z = 1 + y / 46, e = md(u / z + 30, 60); if (y < 2) return s > 0.1 ? 5 : 2; if (y < 4) return 0; if (y > 8 && y < 24 && e < 44) return y < 10 ? (f > 0.2 ? 4 : 1) : e < 2 || e > 42 ? 3 : y > 21 ? 2 : 0; return s > 0.86 ? 3 : s > 0.6 ? 1 : 0; }      // a sandy floor with moulds in it
  function ladle(p, x, y, pour) {                                     // the great ladle on its crane
    var i, w, g = p.g, m = p.m; D.chain(p, x, 0, y - 24, true); for (i = 0; i < 20; i++) { w = 24 + 0.2 * i; K.fill(g, m[0], x - 26 + (i > 14 ? (i - 14) * 0.6 : 0), y - 24 + i * 0.3, 2, 2); }
    K.fill(g, m[0], x - 2, y - 26, 5, 6); for (i = 0; i < 26; i++) { w = 21 - i * 0.28 - (i > 21 ? (i - 21) * 2 : 0); K.fill(g, m[0], x - w, y - 12 + i, w * 2, 1); K.fill(g, m[4], x - w, y - 12 + i, 1, 1); if (i === 8 || i === 17) K.fill(g, m[3], x - w + 2, y - 12 + i, w * 2 - 6, 1); } K.fill(g, hot(p, 4), x - 19, y - 13, 38, 2); K.fill(g, hot(p, 5), x - 10, y - 13, 16, 1);
    for (i = 0; i < 24; i++) { K.fill(g, m[0], x - 21 + i * 0.85, y - 12 - i * 0.6, 2, 2); K.fill(g, m[0], x + 20 - i * 0.85, y - 12 - i * 0.6, 2, 2); }
    if (pour) { for (i = 0; i < pour; i++) { w = 2.4 + h(i >> 2, M.floor(p.t * 12), 415) * 2.4; K.fill(g, hot(p, 3), x - 22 - w / 2 - M.min(6, i * 0.2), y - 11 + i, w + 1, 1); K.fill(g, hot(p, 5), x - 22 - w / 4 - M.min(6, i * 0.2), y - 11 + i, w / 2, 1); } sparks(p, x - 28, y - 11 + pour, 14, 26, 44, 3); }
  }
  var foundry = {
    make: function () { return { works: D.sheets(W, HH, works), floor: D.sheets(360, 110, pit) }; },
    paint: function (p) {
      var x; K.fill(p.g, p.m[0], 0, 0, 180, p.fy); p.put(p.q.works, 90 - W / 2, 0, 0.35);
      melt(p, 0, 180, p.fy - 17, 12, 16, 1); K.fill(p.g, p.m[0], 0, p.fy - 19, 180, 2); K.fill(p.g, hot(p, 4), 0, p.fy - 18, 180, 1); K.fill(p.g, p.m[0], 0, p.fy - 5, 180, 5); K.fill(p.g, p.m[3], 0, p.fy - 5, 180, 1);
      x = 142 - p.sx * 0.5 + M.sin(p.t * 0.6) * 2; ladle(p, x, p.fy - 142, 122);
      x = 20 - p.sx * 0.45; ladle(p, x + M.sin(p.t * 0.8) * 4, p.fy - 182, 0); sparks(p, 90 - p.sx * 0.5, p.fy - 12, 10, 60, 150, 5);
    },
    front: function (p) { sparks(p, 90, p.fy + 6, 7, 90, 150, 9); }
  };

  // ------------------------------------------------------------------ 2: the platform. All round it the inside of the great chimney, and the lake below
  function shaft(X, Y, v) {
    var x = X - W / 2, y = HH - Y, s = st(X + v * 17, Y + v * 29), f = fl(X + v * 40, Y), a, d, u, c, l;
    // rings of the shaft, one above the other, seen from below: they curve and grow dark on the way up
    u = y + (1 - M.pow(x / 150, 2)) * (y * 0.16 - 14); d = md(u, 46); c = M.floor(u / 46); l = 1.06 - y / 240 - M.abs(M.abs(x) - 30) / 300;
    if (d < 5) return d < 1.2 ? 0 : d > 3.8 ? (f > 0.2 ? (y < 150 ? 5 : 3) : 1) : y < 92 ? 3 : s > 0.8 ? 3 : 1;
    a = md(x + c * 21, 42); if (d > 10 && d < 34 && a > 8 && a < 34 && M.pow((a - 21) / 13, 2) + M.pow(M.max(0, d - 22) / 12, 2) < 1) { if (y < 92) return d < 12 || a < 9.6 ? 5 : s > 0.6 ? 4 : 3; if (d < 12 || a < 9.6) return 4; return h(c, M.floor((x + c * 21) / 42), 416) > 0.6 ? (s > 0.5 ? 1 : 0) : s > 0.94 ? 1 : 0; }      // black mouths of other flues
    if (a < 1.3 || M.abs(d - 40) < 0.7) return y < 92 ? 3 : 1; if (y < 92) l += 0.16; l += (s - 0.5) * 0.4 + (K.big(X, Y, 30) - 0.5) * 0.4; return l > 0.86 ? 5 : l > 0.64 ? 4 : l > 0.42 ? 3 : l > 0.2 ? 2 : l > 0.04 ? 1 : 0;
  }
  function grid(X, y, v) { var s = st(M.round(X * 0.6) + v * 31, y * 5 + v * 13), u = X - 180, z = 1 + y / 46; if (M.abs(u) > 118 + (fl(X, y + v * 9) - 0.5) * 3) return -1; if (y < 2) return s > 0.1 ? 6 : 3; if (y < 5) return 0; if (y < 9) return md(u, 9) < 6 ? -1 : 1; if (y < 12) return y < 10 ? 4 : 0; if (y < 17) return md(u, 9) < 6 ? -1 : 1; if (y < 21) return y < 18 ? 3 : 0; if (y < 25 && M.abs(md(u, 58) - 29) < 5) return s > 0.6 ? 3 : 0; return -1; }
  var platform = {
    make: function () { return { shaft: D.sheets(W, HH, shaft), floor: D.sheets(360, 110, grid) }; },
    paint: function (p) {
      var q = M.sin(p.t * 0.9) * 2.4, i, x, f = p.fy; p.fy += M.round(q); K.fill(p.g, p.m[0], 0, 0, 180, f + 200); p.put(p.q.shaft, 90 - W / 2, -8, 0.3);
      for (i = 0; i < 4; i++) { x = [18, 162, 58, 128][i] - p.sx * (i < 2 ? 0.62 : 0.4); D.chain(p, x, 0, p.fy - (i < 2 ? 96 : 150), i < 2, 4); if (i > 1) { K.fill(p.g, p.m[0], x - 8, p.fy - 152, 17, 14); K.fill(p.g, p.m[4], x - 8, p.fy - 152, 1, 13); } }
      p.fy = f; melt(p, 0, 180, f + 26 + M.round(q), 190, 7, 4); for (i = 0; i < 180; i += 3) K.fill(p.g, p.m[0], i, f + 2, 3, 20 + 9 * h(i >> 3, 2, 417) + q);
    },
    over: function (p) { var i, x; for (i = 0; i < 2; i++) { x = (i ? 201 : -21) - p.sx; x = 90 + (i ? 84 : -84) - p.sx; D.chain(p, x, 0, p.fy, true, 1.5); K.fill(p.g, p.m[0], x - 6, p.fy - 5, 13, 7); K.fill(p.g, p.m[5], x - 6, p.fy - 5, 13, 1); } sparks(p, 90 - p.sx, p.fy + 14, 16, 120, 190, 7); },
    front: function (p) { sparks(p, 90, p.fy + 20, 9, 120, 160, 11); }
  };

  D.room('kiln', {
    sheet: 'wall', none: ['open', 'floor', 'near'], fork: true, at: [1, 2], inks: [null, { back: 'petrol/ice', floor: 'rust' }, { back: 'night/clay', floor: 'rust' }], grounds: [null, foundry, platform],
    // the hole he left is in the forge's wall, not in these: the walls stand whole here
    before: function (p) { this.hole = p.o.broken; if (p.n) p.o.broken = 0; }, after: function (p) { p.o.broken = this.hole; },
    early: function (s, hue, b) { return b > 2 && !s.cv[hue + b * 4]; },      // the oven's bright drawings are made ahead, one a picture (warm() in kiln_place.js): let it
    go: [null, { way: 'down', dark: true, sec: 0.75, cause: function (S, k) { S.o.broken = 1; R.Fort.H.sfx('door_burst', 0.5, 1); R.Fort.H.sfx('fire', 0.6, 1); k.shake(6); } }, { way: 'down', dark: true, sec: 0.6, cause: function (S, k) { R.Fort.H.sfx('clank', 0.4, 1); R.Fort.H.sfx('crack', 0.5, 0.9); } }]
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
