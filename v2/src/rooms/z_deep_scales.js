// SHOW ME MY RIVAL 2.0 - the Weigh House goes on behind its dial: the hall, then the clockwork that moves the hand, then the vault where everything that was ever weighed is kept. See z_deep.js.
(function (R) {
  'use strict';
  if (!R.Deep || !R.Fort.rooms.scales) return;
  var M = Math, D = R.Deep, G = R.Grit, K = G.kit, h = G.h, st = K.st, fl = K.fl, md = K.md;

  // ------------------------------------------------------------------ 1: behind the dial. Daylight comes through the glass, and before it the wheels turn
  var W = 280, HH = 300;
  function glass(X, Y, v) {
    var x = X - W / 2, y = HH - Y, s = st(X + v * 17, Y + v * 29), f = fl(X + v * 40, Y), d = M.sqrt(x * x + (y - 66) * (y - 66)) + (f - 0.5) * 2, a = M.atan2(y - 66, x), u = a / M.PI * 30, c, e;
    if (d < 104) {                                                    // the glass: panes of a great round window, the strokes of the hours seen from behind
      if (d > 101) return 0; if (d > 97) return f > 0.2 ? 4 : 0; e = M.abs(md(u + 0.5, 5) - 0.5) < 0.42; if (d > 78 && d < 94 && M.abs(md(u, 5) - 2.5) > 2.24) return f < 0.1 ? 2 : 0;
      if (M.abs(d - 74) < 0.9) return f > 0.15 ? 3 : 4; if (d > 88 && d < 92 && M.abs(md(u, 1) - 0.5) < 0.1) return 3;
      c = K.big(X + 50, Y + 20, 40); if (d > 80) return s > 0.8 ? 5 : s < 0.2 ? 3 : 4; return s > 0.93 - c * 0.1 ? 6 : s < 0.05 + c * 0.1 ? 4 : 5;
    }
    if (d < 113) return d < 105.5 ? 0 : d > 111.4 ? (f > 0.3 ? 3 : 0) : M.abs(md(u, 3) - 1.5) < 0.12 ? 4 : s > 0.7 ? 2 : 1;      // its iron ring, riveted
    // girders of the clock, and planks behind them that take a little of the light
    if (M.abs(M.abs(x) - 118) < 6 + (f - 0.5)) return M.abs(M.abs(x) - 118) > 5 ? (x < 0 === M.abs(x) > 118 ? 4 : 0) : md(y, 13) < 2.2 && M.abs(M.abs(x) - 118) < 2 ? 4 : s > 0.86 ? 2 : 1;
    c = md(y - 196, 74); if (y > 178 && c < 8) return c > 6.8 ? (f > 0.25 ? 4 : 1) : c < 1 ? 0 : md(x, 17) < 2 && c > 3 && c < 5 ? 3 : 1;
    e = md(X, 21); return e < 1.2 ? 0 : s > 0.9 - M.max(0, 130 - d) * 0.012 ? 2 : s > 0.6 ? 1 : 0;
  }
  function grate(X, y, v) {                                           // the floor of the clock: iron slats, and the light of the glass between them
    var s = st(M.round(X * 0.6) + v * 31, y * 5 + v * 13), f = fl(X + v * 9, y), u = X - 180, z = 1 + y / 46, l = M.abs(u) < 86 * z; if (y < 2) return s > 0.12 ? (l ? 6 : 3) : 1; if (y < 4) return 0;
    var r = [9, 17, 28, 42, 60, 84], i; for (i = 0; i < 6; i++) { if (M.abs(y - r[i]) < 1 + i * 0.35) return f > 0.2 ? (l ? 4 - (i > 2) : 2) : 0; if (y > r[i] && y < r[i] + 3 + i) return 0; }
    return md(u / z, 15) < 1.6 / z ? 0 : s > 0.9 ? 2 : s > 0.55 ? 1 : 0;
  }
  var clock = {
    make: function () { return { glass: D.sheets(W, HH, glass), floor: D.sheets(360, 110, grate) }; },
    paint: function (p) {
      var t = p.t * 0.32, fy = p.fy, tick = M.floor(p.t * 2) / 2 + M.min(1, (p.t * 2 % 1) * 5) / 2, i, a, x, y; K.fill(p.g, p.m[0], 0, 0, 180, fy); p.put(p.q.glass, 90 - W / 2, 0, 0.3);
      // the pendulum of the whole house, slow, quiet in its tone: he has to be read before it
      a = M.sin(p.t * 1.25) * 0.34; x = 90 - p.sx * 0.45; for (i = 0; i < 150; i += 2) K.fill(p.g, p.m[3], x + M.sin(a) * i - 1, fy - 262 + M.cos(a) * i, 2, 2); x += M.sin(a) * 158; y = fy - 262 + M.cos(a) * 158; for (i = -15; i <= 15; i++) { a = M.sqrt(225 - i * i); K.fill(p.g, p.m[M.abs(i) > 13 ? 2 : 3], x - a, y + i, a * 2, 1); if (i > -9 && i < 2) K.fill(p.g, p.m[4], x - a * 0.6, y + i, 5, 1); }
      x = -p.sx * 0.55; D.wheel(p, x + 168, fy - 168, 54, 26, -tick * 0.24); D.wheel(p, x + 10, fy - 186, 40, 20, tick * 0.312 + 0.1); D.wheel(p, x + 62, fy - 226, 22, 12, -tick * 0.52); D.wheel(p, x + 107, fy - 222, 20, 10, tick * 0.624); 
      x = -p.sx * 0.8; D.wheel(p, x + 4, fy - 92, 25, 14, -tick * 0.45); D.wheel(p, x + 184, fy - 84, 30, 16, tick * 0.39); D.chain(p, x + 34, 0, fy - 150, false, 3); D.chain(p, x + 150, 0, fy - 122, false, 2); K.fill(p.g, p.m[0], x + 145, fy - 124, 11, 17); K.fill(p.g, p.m[4], x + 145, fy - 124, 1, 16);
    },
    front: function (p) { var a = M.floor(p.t * 2) / 2 + M.min(1, (p.t * 2 % 1) * 5) / 2; D.wheel(p, p.L - 9, p.fy + 14, 30, 16, a * 0.39, true); D.wheel(p, p.R + 10, p.fy + 19, 24, 12, -a * 0.52, true); }
  };

  // ------------------------------------------------------------------ 2: the vault. Shelves as high as the house, and one shaft of light from where you fell through
  function shelves(X, Y, v) {
    var x = X - W / 2, y = HH - Y, s = st(X + v * 17, Y + v * 29), f = fl(X + v * 40, Y), side = M.abs(x), k, r, c, e, z, w = 46 + (HH - y) * -0.06, l = 69 - M.max(0, y - 60) * 0.19 + (K.big(9, y, 12) - 0.5) * 14 + (f - 0.5) * 8, lit = side < l;
    if (lit && side < l - 7) {                                        // the light: dust in it, and far behind it the last aisle, pale
      z = md(y, 38); if (y > 116 && z < 2.4) return 4; if (y > 116 && side > 20 && md(x, 11) < 1.4) return 4; if (y > 116 && z < 13 && z > 2.4) { c = h(M.floor(x / 7) + 40, M.floor(y / 38), 401); if (c > 0.35 && md(x, 7) > 1.5 && z < 5 + c * 8) return s > 0.5 ? 4 : 3; }
      return s > 0.92 ? 6 : s < 0.1 + (y < 90 ? 0.07 : 0) ? 4 : 5;
    }
    // the shelves near you run away to the middle: posts, boards, and on every board weights, jars, a chest, a bell
    k = side - 30; r = M.floor(y / 34); e = md(y, 34); c = M.floor(side / 13); z = h(c * (x < 0 ? 1 : 7), r, 402); if (md(side, 39) < 4) return md(side, 39) < 1.1 ? (f > 0.3 ? 4 : 0) : s > 0.88 ? 2 : 1; if (e < 4) return e > 2.8 ? (f > 0.2 ? 4 : 1) : e < 0.8 ? 0 : 1;
    e -= 4; w = md(side, 13) - 6.5; if (z > 0.2) { var H1 = 8 + z * 16, B = z > 0.7 ? 5.4 - e * 0.12 : z > 0.45 ? 4.6 : 3.6 + M.sin(e * 0.4); if (e < H1 && M.abs(w) < B) return M.abs(w) > B - 1 ? (w * x < 0 ? 5 : 0) : e > H1 - 1.2 ? 5 : s > 0.7 ? 3 : 2; if (z > 0.7 && e >= H1 && e < H1 + 3 && M.abs(w) < 1.8) return 3; }
    return lit ? (s > 0.4 ? 3 : 2) : s > 0.94 ? 1 : 0;
  }
  function flags(X, y, v) { var s = st(M.round(X * 0.6) + v * 31, y * 5 + v * 13), f = fl(X + v * 9, y), u = X - 180, z = 1 + y / 46, l = M.abs(u) < 60 * z, r = y < 11 ? 0 : y < 27 ? 1 : y < 50 ? 2 : 3, e = md(u / z + r * 19, 38); if (y < 2) return s > 0.1 ? (l ? 6 : 4) : 1; if (M.abs(y - [11, 27, 50, 999][r]) < 1.2 || e < 1.3 / z) return 0; if (l) return s > 0.75 + y / 200 ? 5 : s > 0.36 + y / 160 ? 4 : s > 0.2 ? 3 : 2; return s > 0.88 ? 3 : s > 0.6 ? 1 : 0; }
  var vault = {
    make: function () { return { shelf: D.sheets(W, HH, shelves), floor: D.sheets(360, 110, flags) }; },
    paint: function (p) {
      var i, x, y, u; K.fill(p.g, p.m[0], 0, 0, 180, p.fy); p.put(p.q.shelf, 90 - W / 2, 0, 0.35);
      for (i = 0; i < 26; i++) { u = md(h(i, 1, 403) + p.t * 0.035 * (0.5 + h(i, 2, 403)), 1); x = 90 - p.sx * 0.4 + (h(i, 3, 403) - 0.5) * 96 + M.sin(p.t * 0.7 + i) * 5; K.fill(p.g, p.m[i % 3 ? 3 : 6], x, p.fy - 210 + u * 205, 1, 1 + (i & 1)); }      // the dust it all has become
      // a crate on its chain that nobody let down
      x = 20 - p.sx * 0.7 + M.sin(p.t * 0.8) * 3; D.chain(p, x, 0, p.fy - 138); K.fill(p.g, p.m[0], x - 13, p.fy - 140, 27, 22); K.fill(p.g, p.m[4], x - 13, p.fy - 140, 27, 1); K.fill(p.g, p.m[3], x + 12, p.fy - 139, 1, 20); for (i = 0; i < 3; i++) K.fill(p.g, p.m[2], x - 11, p.fy - 134 + i * 6, 23, 1);
    },
    front: function (p) { heap(p, p.L - 4, 26, 5); heap(p, p.R + 5, 30, 9); }
  };
  function heap(p, x, w, n) { for (var i = 0; i < n; i++) R.Scales && R.Scales.weight ? R.Scales.weight(p.g, x + (h(i, n, 404) - 0.5) * w, p.fy + 26 - (i % 3) * 7, 1 + i % 3, 1.1, h(i, n, 405) > 0.7 ? 1 : 0, p.m) : 0; }

  D.room('scales', {
    sheet: 'face', none: ['wall', 'floor', 'band'], at: [1, 4], inks: [null, { back: 'petrol/butter', floor: 'petrol' }, { back: 'night/linen', floor: 'night/linen' }], grounds: [null, clock, vault],
    go: [null, { way: 'down', sec: 0.7, cause: function (S, k) { R.Fort.H.sfx('big_bell', 0.5, 0.8); S.o.crack = 1; k.burst && k.burst('shard', S.mid + 60, -70, 14, 1.2, 1.6, 1.8); R.Fort.H.sfx('crack', 0.6, 1); } }, { way: 'down', dark: true, sec: 0.6, cause: function (S, k) { R.Fort.H.sfx('clank', 0.5, 1); R.Fort.H.sfx('crack', 0.5, 0.9); } }]
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
