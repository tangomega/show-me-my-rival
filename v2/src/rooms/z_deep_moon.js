// SHOW ME MY RIVAL 2.0 - the Blood Moon rises, and you with it: the hill of white flowers, then the hill under water, where the moon stands twice, then the last rock above the clouds. See z_deep.js. The moon itself is the room's own.
(function (R) {
  'use strict';
  if (!R.Deep || !R.Fort.rooms.moon) return;
  var M = Math, D = R.Deep, G = R.Grit, K = G.kit, h = G.h, st = K.st, fl = K.fl, md = K.md, W = 280, CV = null;

  // ------------------------------------------------------------------ 1: the flood
  function trees(X, Y, v) {                                           // drowned trees far out, bare; between them the roofs of something
    var y = 120 - Y, f = fl(X + v * 31, Y), i, x, d, k, q, b; for (i = 0; i < 9; i++) { x = X - [6, 30, 52, 74, 206, 226, 243, 262, 276][i]; q = [96, 74, 104, 50, 46, 88, 70, 108, 80][i]; if (y > q || M.abs(x) > 34) continue; d = x - M.sin(y * 0.07 + i) * 2; k = 2.4 * (1 - y / q) + 0.6; if (M.abs(d) < k + (f - 0.5)) return d < -k + 1.2 && f > 0.35 ? 3 : 0;
      for (b = 0; b < 6; b++) { k = q * (0.34 + b * 0.1); d = (b & 1 ? 1 : -1) * x; if (d > 0 && d < (q - k) * 0.42 + 4 && M.abs(y - k - d * (1 + 0.2 * M.sin(i + b)) - M.sin(d * 0.6 + b) * 1.4) < 0.9) return 0; } }
    q = 9 + K.big(X, 4, 15) * 12 * M.min(1, M.abs(X - 140) / 80); return y < q ? (y > q - 1.2 && f > 0.5 ? 2 : 0) : -1;
  }
  var flood = {
    make: function () { return { trees: D.sheets(W, 120, trees) }; }, paint: function () { },
    over: function (p) {
      if (p.o.far > 0.01) return; var g = p.g, m = p.m, y, i, j, x, q, w, a, B = 17, hh = 116, top = p.fy - B, S = R.MoonKit.S; p.put(p.q.trees, 90 - W / 2, B - 1, 0.3); if (!CV) { CV = document.createElement('canvas'); CV.width = 180; CV.height = 200; } a = CV.getContext('2d'); a.drawImage(g.canvas, 0, top - 200, 180, 200, 0, 0, 180, 200);
      K.fill(g, m[0], 0, top, 180, 300);
      for (y = 0; y < hh; y++) { j = 199 - M.round(y * 1.6); if (j < 0) break; if (h(y, p.v, 452) < 0.1 + y * 0.003) { K.fill(g, m[1], 0, top + y, 180, 1); continue; } x = M.sin(y * 0.55 / (1 + y * 0.03) - p.t * 3.2) * (0.8 + y * 0.07) + (h(y >> 1, p.v, 451) - 0.5) * (1 + y * 0.05); g.drawImage(CV, 0, j, 180, 1, M.round(x), top + y, 180, 1); }
      for (i = 0; i < 40; i++) { y = 3 + 90 * h(i, 1, 453); x = md(h(i, 2, 453) * 260 - p.sx * (1 + y * 0.01) + p.t * 2, 230) - 25; w = 6 + 26 * h(i, 3, 453); if (h(i, p.v, 454) > 0.3) K.fill(g, m[i % 3 ? 1 : 0], x, top + y, w, 1); }
      K.fill(g, m[5], 0, top, 180, 1); for (i = 0; i < 180; i += 6) if (h(i, p.v, 455) > 0.55) K.fill(g, m[0], i, top, 6, 1);
      // the heads of the flowers have come off and drift
      for (i = 0; i < 26; i++) { y = 4 + 60 * M.pow(h(i, 1, 456), 1.4); x = md(h(i, 2, 456) * 300 - p.sx * (1 + y * 0.012) + p.t * (2 + 3 * h(i, 3, 456)), 240) - 30; q = M.round(M.sin(p.t * 1.6 + i)); w = y > 26 ? 5 : 3; K.fill(g, m[0], x - 1, p.fy + 1 + y + q, w + 2, 2); K.fill(g, m[6], x, p.fy + y + q, w, 1); K.fill(g, m[5], x + 1, p.fy - 1 + y + q, w - 2, 1); }
      if (S) for (j = 0; j < 2; j++) { q = j ? S.V : S.P; if (q.hidden || q.y < -4) continue; for (i = 0; i < 3; i++) { w = md(p.t * 0.7 + i / 3 + j * 0.2, 1); for (a = 0; a < 20; a++) if (h(a, i + j * 5, 457) > w) K.fill(g, m[6], q.x - p.cx + M.cos(a / 20 * 6.283) * (5 + w * 26), p.fy + 4 + M.sin(a / 20 * 6.283) * (1 + w * 6), 2, 1); } }      // rings round their feet
    }
  };

  // ------------------------------------------------------------------ 2: above the clouds
  function cloud(seed, high) { return function (X, Y, v) {            // a bank that closes on itself: towers of it, white where the moon sees them
    var x = md(X, W), y = 90 - Y, a = M.min(1, M.min(x, W - x) / 34), s = st(X + v * 17, Y + v * 29), t = high * (0.35 + 1.0 * a * K.big(x + seed * 60, 4, 38)) + (K.big(x + seed * 40, 8, 12) - 0.5) * 17 * a + (K.big(x, seed, 4) - 0.5) * 5 * a, b; if (y > t) return -1; b = t - y; return b < 1.8 ? 6 : b < 7 + K.big(x, 5, 11) * 9 ? (s > 0.24 ? 5 : 4) : b < 20 ? (s > 0.8 ? 5 : s < 0.2 ? 3 : 4) : s > 0.85 ? 4 : s < 0.2 ? 2 : 3;
  }; }
  function peak(X, Y, v) { var u = M.abs(X - 120), s = st(X + v * 17, Y * 2 + v * 9), w = 92 - Y * 0.75 + (K.big(X > 120 ? 5 : 40, Y, 9) - 0.5) * 24; if (u > w) return -1; if (Y < 2) return s > 0.1 ? 6 : 3; if (u > w - 1.6) return X < 120 ? 5 : 0; if (Y < 6) return s > 0.5 ? 4 : 1; return s > 0.88 ? 3 : s > 0.62 ? 1 : 0; }
  function spire(X, Y, v) { var u = X - 22, y = 150 - Y, f = fl(X + v * 9, Y), l = y > 92 ? -20 : -9, r = y > 92 ? 13 : 12; if (y > 138 || u < l || u > r) return -1; if (y > 136.6 || u < l + 1.6 || (y > 92 && y < 93.4)) return f > 0.2 ? 5 : 0; if (md(y, 15) > 12 && y < 90 && u > -4 && u < 7) return y > 60 && y < 75 && u < 3 ? 6 : 1; return M.abs(u - r + 6) < 0.6 || f > 0.92 ? 2 : 0; }      // the last slab of the fortress that still reaches through
  var above = {
    make: function () { return { c1: D.sheets(W, 90, cloud(1, 40)), c2: D.sheets(W, 90, cloud(4, 30)), c3: D.sheets(W, 90, cloud(7, 54)), peak: D.sheets(240, 120, peak), spire: D.sheets(44, 150, spire) }; }, paint: function () { },
    over: function (p) {
      if (p.o.far > 0.01) return; var g = p.g, i, x, y; function bank(s, y, sp, par) { var x = -M.round(md(p.t * sp + p.sx * par, W)); p.put(s, x, y, 0); p.put(s, x + W, y, 0); }
      for (i = 0; i < 22; i++) if (h(i, M.floor(p.t * 2 + h(i, 1, 461) * 9), 462) > 0.2) { y = h(i, 3, 461) * 150; x = h(i, 2, 461) * 180; if (g.getImageData && !near(x, y)) K.fill(g, p.m[i % 3 ? 3 : 5], x, y, 1, 1); }
      p.put(p.q.spire, 150, -6 + M.round(M.sin(p.t * 0.3) * 1), 0.12); bank(p.q.c1, -10, 3, 0.2); bank(p.q.c2, -28, 6, 0.4); K.fill(g, p.m[3], 0, p.fy + 20, 180, 260);
      p.put(p.q.peak, 90 - 120, -120, 1); bank(p.q.c3, -96, 13, 1.1); K.fill(g, p.m[2], 0, p.fy + 96, 180, 200);
      function near(x, y) { var q = R.MoonKit.disc; return !q || M.pow(x - q[0], 2) + M.pow(y - q[1], 2) < (q[2] + 12) * (q[2] + 12); }
    },
    front: function (p) { D.rain(p, 12, 1, -3, 0.3, 6, p.fy - 200); }
  };

  D.room('moon', {
    at: [1, 3], inks: [null, { back: 'sea/butter', floor: 'sea/butter' }, { back: 'night/ice', floor: 'night/ice' }], grounds: [null, flood, above],
    go: [null, { way: 'up', dark: true, sec: 0.6, cause: function (S, k) { R.Fort.H.sfx('water_rise', 0.6, 1); }, arrive: function (S, k) { R.Fort.H.sfx('splash', 0.7, 0.8); } }, { way: 'up', dark: true, sec: 0.6, cause: function (S, k) { R.Fort.H.sfx('wind', 1, 1); R.Fort.H.sfx('stone', 0.4, 1); } }]
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
