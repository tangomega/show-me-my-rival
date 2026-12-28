// SHOW ME MY RIVAL 2.0 - the Oath Hall answers: the gallery with its small lights, then the witnesses, who have stood up and come down, then the hall without a roof, in the storm. See z_deep.js.
(function (R) {
  'use strict';
  if (!R.Deep || !R.Fort.rooms.oath) return;
  var M = Math, D = R.Deep, G = R.Grit, K = G.kit, h = G.h, st = K.st, fl = K.fl, md = K.md, W = 280, HH = 320;

  // one who listens: a hood, a robe to the ground, a candle before the breast.  x from his middle, y over his feet, s his size -> 0 the cloth, 1 its edge to the light, 2 the dark in the hood, 3 the candle's light on him, -1
  function witness(x, y, s, id) {
    x /= s; y /= s; var a, w, l = id & 1 ? 1 : -1; if (y < 0 || y > 92) return -1; a = M.abs(x); w = y < 62 ? 15 - y * 0.075 + (y < 5 ? 2 : 0) : y < 74 ? 12 - (y - 62) * 0.5 : 8.6 * M.sqrt(M.max(0, 1 - M.pow((y - 76) / 15, 2))); if (a > w) return -1;
    if (y > 68 && y < 84 && M.pow((x - l) / 5, 2) + M.pow((y - 76) / 7.4, 2) < 1) return 2; if (x * -l > w - 1.7) return 1; if (y > 44 && y < 56 && a < 5) return 3; return M.abs(md(x + y * 0.05, 5)) < 0.8 && y < 58 ? 4 : 0;
  }
  function row(n, step, size, tone) {                                  // a sheet with a row of them, for one of three depths
    return function (X, Y, v) {
      var i, q, y = n - Y, c = M.floor(X / step), t = -1, s = st(X + v * 17, Y + v * 29), f = fl(X + v * 40, Y) - 0.5; for (i = c + 1; i >= c - 1; i--) { var id = md(i, 9), hh = size * (0.9 + 0.2 * h(id, 1, 431)); q = witness(X - (i + 0.5) * step - (h(id, 2, 431) - 0.5) * step * 0.3 + f * 1.2, y, hh, id); if (q < 0) continue; t = q === 0 ? (s > 0.9 ? tone[1] : tone[0]) : q === 1 ? (f > -0.3 ? tone[2] : tone[0]) : q === 2 ? 0 : q === 3 ? (s > 0.3 ? tone[2] : tone[1]) : tone[1]; }
      return t;
    };
  }
  function haze(X, Y, v) { var x = X - W / 2, y = HH - Y, s = st(X + v * 17, Y + v * 29), c = K.big(X, Y + v * 3, 34), l = 1 - M.sqrt(x * x + (y - 118) * (y - 118) * 0.6) / 118 + (s - 0.5) * 0.3 + (c - 0.5) * 0.3; return l > 0.62 ? 4 : l > 0.4 ? 3 : l > 0.16 ? 2 : l > 0 ? 1 : 0; }
  function light(p, s, x, y, i) { G.kit.flame(p.g, x, y, i, p.t, 0, p.hue ? p.m : G.stain.HUES[2]); K.fill(p.g, p.m[5], x - 1, y, 2, 4 * s); }
  function rank(p, name, step, size, y, par, seed) {                    // they breathe, and now and then one bows
    var s = p.q[name], w = step * 9, x = -md(p.sx * par + seed * 17, w), i, id, b = M.round(M.sin(p.t * 0.9 + seed) * 1.2 * size); p.put(s, x, y + b, 0); p.put(s, x + w, y + b, 0); for (i = -1; i < 18; i++) { id = md(i, 9); var X = x + (i + 0.5) * step + (h(id, 2, 431) - 0.5) * step * 0.3; if (X > -4 && X < 184) light(p, size, X, p.fy - y - b - 50 * size * (0.9 + 0.2 * h(id, 1, 431)), i + seed * 9); }
  }
  var crowd = {
    make: function () { return { haze: D.sheets(W, HH, haze), far: D.sheets(24 * 9, 62, row(62, 24, 0.62, [2, 3, 5])), mid: D.sheets(37 * 9, 100, row(100, 37, 1.02, [2, 3, 4])), near: D.sheets(58 * 9, 160, row(160, 58, 1.66, [1, 2, 4])) }; },
    paint: function (p) { K.fill(p.g, p.m[0], 0, 0, 180, p.fy); p.put(p.q.haze, 90 - W / 2, 0, 0.1); rank(p, 'far', 24, 0.62, 118, 0.2, 1); rank(p, 'mid', 37, 1.02, 62, 0.35, 2); rank(p, 'near', 58, 1.66, -26, 0.5, 4); },
    front: function (p) { var i, x, y, k; for (i = 0; i < 2; i++) { x = i ? p.R + 2 : p.L - 3; for (y = 0; y < 60; y++) { k = y < 14 ? M.sqrt(M.max(0, 196 - (14 - y) * (14 - y))) : 14 + (y - 14) * 0.16; K.fill(p.g, p.m[0], x - k, p.fy + 2 - 34 + y, k * 2, 1); if (y > 2) K.fill(p.g, p.m[3], i ? x - k : x + k - 1, p.fy + 2 - 34 + y, 1, 1); } } }      // two of the front row, quite near to you
  };

  // ------------------------------------------------------------------ the storm
  function sky(X, Y, v) {
    var x = X - W / 2, y = HH - Y, s = st(X + v * 17, Y + v * 29), c = K.big(X + y * 0.5, Y * 2.1 + v * 3, 44) * 0.62 + K.big(X * 1.4 + 90, Y * 3 + v * 5, 17) * 0.3 + (s - 0.5) * 0.22, l = 0.52 + (y > 150 ? -(y - 150) * 0.0016 : (150 - y) * 0.0005);
    c += 0.12 - l * 0.2; return c > 0.72 ? 5 : c > 0.6 ? 4 : c > 0.44 ? 3 : c > 0.3 ? 2 : 1;
  }
  function ruin(X, Y, v) {                                            // what is left of the hall: the ribs of the dome like a broken cage, walls bitten off, two of the witnesses made of stone
    var x = X - W / 2, y = HH - Y, s = st(X + v * 17, Y + v * 29), f = fl(X + v * 40, Y), a = M.abs(x), i, r, d, e, top; 
    top = 84 + K.big(X, 3, 17) * 62 + K.big(X, 5, 5) * 14 - M.max(0, 96 - a) * 1.25; if (y < top) { if (top - y < 1.6) return 4; d = md(y, 15); e = md(X + M.floor(y / 15) * 13, 27); if (y > 30 && y < 74 && M.abs(md(X, 46) - 23) < 8 && M.abs(md(X, 46) - 23) < 8 + (74 - y)) { i = M.abs(md(X, 46) - 23); if (y > 62 + (8 - i) * 1.2) return 0; return i > 6.6 ? 3 : -1; } return d < 1.2 || e < 1.2 ? 0 : s > 0.88 ? 3 : s > 0.66 ? 2 : 1; }
    for (i = 0; i < 4; i++) { r = [128, 96, 60, 22][i]; d = M.pow(a / r, 2) + M.pow((y - 96) / 196, 2); e = [214, 282, 150, 262][x < 0 ? i : 3 - i] + (K.big(X, i, 3) - 0.5) * 12; if (M.abs(M.sqrt(d) - 1) < (i ? 4.2 : 5) / r + (f - 0.5) * 0.02 && y > 100 && y < e) return x * (M.sqrt(d) - 1) < 0 === x < 0 ? 0 : f > 0.3 ? 3 : 0; }
    if (M.abs(y - 196 - a * a * 0.0014) < 3 && a > 34 && (x < 0 || a > 70)) return y - 196 - a * a * 0.0014 > 1.6 ? 4 : 0; return -1;
  }
  var ZZ = [[0, 0]], storm = {
    make: function () { return { sky: D.sheets(W, HH, sky), ruin: D.sheets(W, HH, ruin) }; },
    paint: function (p) {
      var u = md(p.t, 7.3), n = M.floor(p.t / 7.3), on = u < 0.09 || u > 0.17 && u < 0.24, i, x, y, X; K.fill(p.g, p.m[2], 0, 0, 180, p.fy); X = M.round(md(p.t * 5, W)); p.g.drawImage(p.q.sky[p.v].get(p.hue), -X, p.fy - HH); p.g.drawImage(p.q.sky[p.v].get(p.hue), W - X, p.fy - HH);
      if (on || u < 0.4) { x = 30 + h(n, 1, 432) * 120; y = p.fy - 250; if (on) K.fill(p.g, p.m[5], 0, 0, 180, p.fy - 60); for (i = 0; i < 17; i++) { X = x + (h(i, n, 433) - 0.5) * 26; if (on || h(i, p.v, 434) > 0.6) { D.line(p.g, p.m[0], x, y, X, y + 11, 4); D.line(p.g, p.m[6], x, y, X, y + 11, on ? 3 : 1); if (i % 5 === 3 && on) D.line(p.g, p.m[6], X, y + 11, X + (h(i, n, 435) - 0.5) * 50, y + 32, 1); } x = X; y += 11; } }
      p.put(p.q.ruin, 90 - W / 2, 0, 0.3); D.rain(p, 70, 12, -0.9, 1.7, 4, p.fy - 260);
    },
    over: function (p) { for (var i = 0, u, x; i < 26; i++) { u = md(p.t * 3 + h(i, 1, 436), 1); x = md(h(i, M.floor(p.t * 3 + h(i, 1, 436)), 437) * 200 - p.sx, 200) - 10; K.fill(p.g, p.m[5], x - u * 3, p.fy - 1 + h(i, 2, 436) * 16 - u * 3, 1, 1); K.fill(p.g, p.m[5], x + u * 3, p.fy - 1 + h(i, 2, 436) * 16 - u * 3, 1, 1); } },
    front: function (p) { D.rain(p, 16, 20, -0.9, 2.3, 5, p.fy - 250); }
  };

  D.room('oath', {
    sheet: 'crowd', none: ['pillar'], at: [3, 9], inks: [null, { back: 'patina/butter', floor: 'patina' }, { back: 'slate', floor: 'patina' }], grounds: [null, crowd, storm],
    go: [null, { way: 'break', stay: true, sec: 0.8, see: 1, cause: function (S, k) { var i; for (i = 0; i < 4; i++) R.Fort.H.sfx('step', 0.4 + i * 0.05, 0.9); R.Fort.H.sfx('big_bell', 0.4, 0.6); S.o.dim = 0; } }, { way: 'break', stay: true, sec: 0.7, see: 1.1, cause: function (S, k) { R.Fort.H.sfx('thunder', 0.7, 1); S.o.dust = 1; k.shake(8); }, arrive: function (S, k) { S.o.dust = 0; R.Fort.H.sfx('thunder', 0.5, 1); } }]
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
