// SHOW ME MY RIVAL 2.0 - the Icehouse is a river: the hall with its sawn blocks, then the tunnel where those before you hang in the ice, then the frozen bay under the cliff, with the whole fortress above. See z_deep.js.
(function (R) {
  'use strict';
  if (!R.Deep || !R.Fort.rooms.ice) return;
  var M = Math, D = R.Deep, G = R.Grit, K = G.kit, h = G.h, st = K.st, fl = K.fl, md = K.md, W = 300, HH = 262;
  function near() { var q = R.Lens7.state(); return q.gl && !q.dead && q.sw > 90 && q.sw < 150; }
  function line(p) { var A = R.IceRoom.state(); return M.round(p.fy - 74 - A.v * 0.35); }      // the row where the water begins
  function run(p) { return R.IceRoom.state().turn; }

  // ------------------------------------------------------------------ 1: the tunnel
  function cave(X, Y, v) {                                            // walls of ice, in long hollows as water melts them, light behind them
    var y = HH - Y, s = st(X * 0.7 + v * 31, Y * 2 + v * 13), f = fl(X + v * 17, Y), a = md(X, 100), q = K.big(md(X, 300) + 20, Y * 0.7, 22), c = M.floor(X / 100), d, u; u = 6 + 10 * h(c, 1, 471);
    // pillars between the blocks
    if (a < 12 + q * 7) return a < 1.5 ? 0 : a > 10.4 + q * 7 ? (f > 0.2 ? 6 : 3) : s > 0.6 ? 4 : s > 0.25 ? 3 : 2;
    d = y - 142 + K.big(X, 9, 14) * 20; if (d > 0) return d < 2 ? 5 : s > 0.75 ? 3 : s < 0.3 ? 1 : 2;      // the roof
    d = md(X + y * 0.55 + q * 40, 47); if (d < 1.4) return 6; if (d < 5) return 5; if (M.abs(md(X - y * 0.4, 71) - q * 30) < 0.9) return 5; return s > 0.86 ? 5 : s < 0.22 + q * 0.14 ? 3 : 4;
  }
  function frozen(id) { return function (X, Y, v) {                    // one of them: his mask is all that is still white, the rest is a dark shape with a long scarf
    var x = X - 30, y = 104 - Y, s = st(X + v * 9, Y + v * 7), f = fl(X + v * 23, Y) - 0.5, d = id & 1 ? -1 : 1, t, w, k; x *= d; x -= M.sin(y * 0.04 + id) * 3; t = D.mask((x - 2) / 7.2, (84 - y) / 9); if (t >= 0) return t === 2 ? 0 : t === 1 ? 4 : 6;
    k = M.sqrt(M.pow((x + 1) / 10.4, 2) + M.pow((y - 85) / 13, 2)); if (k < 1 + f * 0.1) return 0; w = y < 74 ? 6 + (74 - y) * 0.14 + M.sin(y * 0.3 + id) * 1.2 : 0; if (y < 74 && y > 4 + M.abs(x) * 0.6 + f * 4 && M.abs(x) < w) return s > 0.93 ? 2 : id === 2 && M.abs(x - y * 0.2 + 8) < 1 ? 4 : 0;
    if (y > 40 && y < 74 && M.abs(x - 8 - (74 - y) * 0.42) < 3 && id !== 1) return 0; if (id === 1 && y > 56 && y < 112 && M.abs(x - 13 - M.sin(y * 0.1) * 1.5) < 2.4) return y > 104 ? 1 : 0; k = 70 + M.sin(x * 0.12 + id) * 5 - x * -0.1; if (x < -5 && x > -28 && M.abs(y - k) < 2.6 + x * 0.03) return 1; return -1;
  }; }
  function below(f) { return function (X, Y, v) { var t = f(Y, X, v), s = st(X * 0.7 + Y * 0.9 + v * 31, Y * 2 - X * 0.35 + v * 13); return t < 0 || s > 0.8 ? -1 : t === 6 ? 6 : t === 0 ? (s > 0.4 ? 3 : 2) : t === 2 ? 3 : 4; }; }      // the same ones, lying under the ice you stand on
  function ice2(X, Y, v) { var s = st((X >> 1) + v * 5, Y * 3 + v * 3), b = K.big(md(X, 256) * 0.5, Y * 2, 17), e = M.min(1, M.min(X, 255 - X) / 14); if (Y < 60 && s * e > 0.5 + Y * 0.004) return Y < 20 ? 4 : 3; return b * e < 0.55 ? 0 : s > 0.72 ? 2 : s > 0.45 ? 1 : 0; }
  var tunnel = {
    make: function () { return { cave: D.sheets(W, HH, cave), under: [0, 1].map(function (i) { return D.sheets(104, 60, below(frozen(i))); }), men: [frozen(0), frozen(1), frozen(2)].map(function (f) { return D.sheets(60, 104, f); }), sea: D.sheets(256, 220, ice2) }; },
    paint: function (p) {
      var hz = line(p), y = p.fy - hz, go = p.t * 7 + run(p) + p.sx * 0.4, x = -M.round(md(go, W)), i, X, n; K.fill(p.g, p.m[1], 0, 0, 180, hz + 2); p.put(p.q.cave, x, y, 0); p.put(p.q.cave, x + W, y, 0); n = M.floor(go / 100);
      for (i = 0; i < 3; i++) { X = M.round((n + i) * 100 - go + 28); p.put(p.q.men[md((n + i) * 2 + (n + i > 0 ? M.floor((n + i) / 3) : 0), 3)], X, y - (near() ? 60 : 4) + M.round(8 * h(n + i, 1, 472)), 0); K.fill(p.g, p.m[6], X + 4, hz - 96, 1, 60); K.fill(p.g, p.m[5], X + 7, hz - 90, 1, 34); }
    },
    over: function (p) { var A = R.IceRoom.state(), z = 180 / (near() ? R.Lens7.state().sw : 180), x = 90 - p.sx - A.u * 0, i, q, y; for (i = 0; i < 2; i++) { q = p.q.under[i][p.v].get(p.hue); y = p.fy + (i ? 27 : 20) * z + A.bob; p.g.save(); p.g.beginPath(); p.g.rect(0, p.fy + 9 * z, 180, 200); p.g.clip(); p.g.drawImage(q, M.round(90 + ((i ? 44 : -26) - p.sx) * z - 52), M.round(y - 14)); p.g.restore(); } },
    front: function (p) {                                             // icicles pass, quite near
      var i, x, y, l, w, top = p.fy - 138; for (i = 0; i < 7; i++) { x = md(h(i, 1, 473) * 260 - p.t * 21 - p.sx * 1.4, 260) - 30; l = 14 + 26 * h(i, 2, 473); for (y = 0; y < l; y++) { w = 5 * (1 - y / l) + 0.6; K.fill(p.g, p.m[2], x - w, top + y, w * 2, 1); K.fill(p.g, p.m[6], x - w, top + y, 1, 1); } K.fill(p.g, p.m[2], x - 5, top - 90, 10, 90); K.fill(p.g, p.m[5], x - 5, top - 90, 1, 90); }
    }
  };

  // ------------------------------------------------------------------ 2: the bay
  function night(X, Y, v) { var y = 310 - Y, s = st(X + v * 17, Y + v * 29), x = X - 62, q = M.sqrt(x * x + (y - 206) * (y - 206)), c = K.big(X * 0.7, Y * 2.4, 30) * 0.7 + s * 0.24; if (q < 19) return K.big(X, Y, 7) > 0.66 ? 5 : 6; if (q < 21) return 2; if (c > 0.64) return q < 60 ? 4 : 3; if (c > 0.5) return 2; if (h(X, Y, 474) > 0.9985) return 5; return y < 100 ? 2 : 1; }
  function shore(X, Y, v) { var y = 34 - Y, s = st(X + v * 17, Y + v * 9), t = 3 + 9 * K.big(md(X, W), 3, 24) * M.min(1, M.min(X, W - X) / 20) + (K.big(X, 7, 5) - 0.5) * 3; if (y > t) return -1; return t - y < 2 ? 6 : s > 0.6 ? 4 : s < 0.2 ? 1 : 3; }
  function bay(X, Y, v) { var s = st((X >> 1) + v * 5, Y * 3 + v * 3), e = M.min(1, M.min(X, 255 - X) / 14), b = K.big(md(X, 256) * 0.6, Y * 1.8, 15), c = M.abs(X - 66) < 10 + Y * 0.4; if (c && s > 0.42 + Y * 0.003) return s > 0.7 ? 6 : 5; if (Y < 70 && b * e > 0.62) return Y < 8 ? 4 : 5; return b * e > 0.56 && Y < 70 ? 0 : s > 0.8 ? 2 : s > 0.55 ? 1 : 0; }
  var lake = {
    make: function () { return { night: D.sheets(W, 250, night), fort: D.sheets(364, 210, D.fort(1.4, [0, 4, 6, 0]), 'night/butter'), small: D.sheets(130, 75, D.fort(0.5, [0, 4, 6, 0]), 'night/butter'), shore: D.sheets(W, 34, shore), sea: D.sheets(256, 220, bay) }; },
    paint: function (p) { var hz = line(p), y = p.fy - hz, x = -M.round(md(run(p) * 0.6 + p.sx * 0.35 + p.t * 2, W)); K.fill(p.g, p.m[1], 0, 0, 180, hz + 2); p.put(p.q.night, 90 - W / 2 + 14, y, 0.05); if (near()) p.put(p.q.small, 24, y - 13, 0.14); else p.put(p.q.fort, -128, y - 6, 0.14); p.put(p.q.shore, x, y, 0); p.put(p.q.shore, x + W, y, 0); },
    over: function (p) { D.rain(p, 34, 1, -1.1, 0.13, 6, p.fy - 230); }, front: function (p) { D.rain(p, 14, 2, -1.8, 0.24, 6, p.fy - 210); }
  };

  D.room('ice', {
    sheet: 'sea', none: ['wall'], at: [2, 5], inks: [null, { back: 'patina/ice' }, { back: 'night/ice' }], sheets: ['night/butter'], grounds: [null, tunnel, lake],
    go: [null, { way: 'side', stay: true, sec: 0.5, cause: function (S, k) { R.Fort.H.sfx('crack', 0.5, 1); R.Fort.H.sfx('water_rise', 0.7, 1); S.o.spin = 0.5; } }, { way: 'side', stay: true, sec: 0.5, cause: function (S, k) { R.Fort.H.sfx('crack', 0.45, 1); R.Fort.H.sfx('wind', 1, 1); S.o.spin = 0.5; } }]
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
