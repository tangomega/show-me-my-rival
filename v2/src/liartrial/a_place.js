// SHOW ME MY RIVAL 2.0 - TRIAL of a new Liar ("a lie has no weight"), a page of its own that can be thrown away: node v2/tools/liar/build_trial.js. Nothing of the night or of the built Liar reads this folder.
// The hall: one wall with windows without an end, one slit of light, piers, and a floor of slabs that breaks under whoever is really there. R.Fort room 'lie'.
//   S.o.cracks [{ x, y, s: seed, v: size, t: when }]   where a real foot came down; they stay.      S.o.web [{ x, y, s, v }]   what the great sequence breaks: painted, and gone when the picture tears
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, G = R.Grit, h = G.h; R.Trial = { PIER: [68, 292] };
  G.color('lie', { back: 'petrol', floor: 'petrol', front: 'petrol' });
  function wall(K, x, y, v) {      // 240 wide, 330 high, its foot at 330
    var f = K.fl(x + v * 40, y), s = K.st(x + v * 17, y + v * 29), a = x - 120, wx = x % 11, wy = y % 17, up = y < 70 ? (70 - y) / 24 : 0, t;
    if (M.abs(a - 26) < 9 && y > 64) { t = y > 190 - f * 30 ? 6 : 5; return s < 0.08 ? 4 : t; }
    if (M.abs(a) > 82) return s > 0.93 ? 2 : 1;
    t = wx > 2 && wx < 7 && wy > 3 && wy < 11 && h(x / 11 | 0, y / 17 | 0, 4) > 0.13 ? 0 : 2; if (t === 2) t = s > 0.955 ? 3 : s < 0.2 ? 1 : 2; return M.max(0, t - M.floor(up + f * 0.8));
  }
  function pier(K, x, y, v, w, lit) { var f = K.fl(x + v * 23, y), s = K.st(x + v * 11, y * 2), e = K.big(y, v * 7, 6) * 1.6; if (x < e || x > w - 1 - e) return -1; if (x < 3) return lit > 1 ? 3 : 2; if (x > w - 5) return f < 0.75 ? (lit > 1 ? 5 : 3) : 2; if ((y + 9) % 46 < 2) return 0; if (lit < 2 && x > w * 0.35 && x < w * 0.6 && y % 46 > 12 && y % 46 < 26) return 0; return s > 0.88 ? lit + 1 : s < 0.16 ? lit - 1 : lit; }
  function jag(p, q, x, y, flat, c, big) {      // a break: seven arms from one spot
    var i, j, a, X, Y, nx, ny, n = big ? 9 : 7, r = 5 + 7 * q.v; for (i = 0; i < n; i++) { a = i / n * 6.283 + h(q.s, i, 1); X = x; Y = y; for (j = 0; j < 4; j++) { a += (h(q.s + j, i, 2) - 0.5) * 1.2; nx = X + M.cos(a) * r * (0.6 + h(q.s, i, j + 3)); ny = Y + M.sin(a) * r * flat * (0.6 + h(q.s, i, j + 3)); ray(p, c, X, Y, nx, ny, j < 2 ? 2 : 1); X = nx; Y = ny; } }
  }
  function ray(p, c, x0, y0, x1, y1, w) { var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0), 1)), i; for (i = 0; i <= n; i++) p.K.fill(p.g, c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, 1); }
  R.Trial.ray = ray;
  var place = G.place({
    id: 'lie', bounds: [0, 360], flakes: 10, wind: 0.15,
    build: function (K) { return { wall: K.sheets(240, 330, function (x, y, v) { return wall(K, x, y, v); }), far: K.sheets(26, 330, function (x, y, v) { return pier(K, x, y, v, 26, 1); }), mid: K.sheets(40, 330, function (x, y, v) { return pier(K, x, y, v, 40, 1); }), near: K.sheets(34, 330, function (x, y, v) { return pier(K, x, y, v, 34, 2); }) }; },
    back: function (p) {
      var g = p.g, c = p.cx - 90, i, x, o = p.o, y = p.fy; R.Trial.ink = { q: p.q, hue: p.hue, m: p.m }; if (y > 326) p.K.fill(g, p.m[0], 0, 0, 180, y - 320); g.drawImage(p.q.wall[p.v].get(p.hue), M.round(-30 - c * 0.1), y - 328);
      [-1, 1].forEach(function (d) { for (i = 0; i < 3; i++) { x = 90 + d * (66 + i * 40) - c * 0.3; g.drawImage(p.q.far[p.v].get(p.hue), M.round(x - 13), y - 329); } });
      [-1, 1].forEach(function (d) { for (i = 0; i < 3; i++) { x = 90 + d * (104 + i * 74) - c * 0.6; g.drawImage(p.q.mid[p.v].get(p.hue), M.round(x - 20), y - 328); } });
      R.Trial.PIER.forEach(function (X) { x = X - p.cx; if (x > -30 && x < 210) g.drawImage(p.q.near[p.v].get(p.hue), M.round(x - 17), y - 327); });
      if (o.lit) { x = M.round(o.lit - p.cx); p.K.fill(g, p.m[4], x - 15, 0, 30, y); p.K.fill(g, p.m[6], x - 15, 0, 2, y); p.K.fill(g, p.m[2], x + 11, 0, 4, y); for (i = 0; i < 40; i++) { c = h(i, p.v, 21) * y; p.K.fill(g, p.m[i % 3 ? 3 : 5], x - 12 + h(i, p.v, 22) * 18, c, 5, 2); } for (c = y - 58; c > 0; c -= 58) p.K.fill(g, p.m[1], x - 15, c, 30, 2); }      // the one he is against stands in the light
      g.save(); g.beginPath(); R.Trial.PIER.forEach(function (X) { g.rect(M.round(X - p.cx) - 15, 0, 30, y); }); g.clip(); (o.web || []).forEach(function (q) { if (q.y < -8) { jag(p, q, q.x - p.cx + 1, y + q.y + 1, 1, p.m[0]); jag(p, q, q.x - p.cx, y + q.y, 1, p.m[4]); } }); g.restore();
    },
    floor: function (p) {
      var g = p.g, K = p.K, m = p.m, y, i, u, c = 90 + 26 - (p.cx - 90) * 0.1, w, X, o = p.o, k; K.fill(g, m[1], 0, p.fy, 180, 230); K.fill(g, m[4], 0, p.fy, 180, 1);
      for (y = 1; y < 100; y += 1) { u = y / 60; w = 9 + y * 0.8; X = c - (p.cx - 90) * u * 0.5; k = h(y, p.v, 5) * 5; K.fill(g, y % 5 === p.v ? m[2] : m[3], X - w - k, p.fy + y, w * 2 + k * 1.5, 1); if (h(y, p.v, 8) > 0.6) K.fill(g, m[4], X - w * 0.5, p.fy + y, w * h(y, p.v, 9), 1); if (h(y, p.v, 12) > 0.5) K.fill(g, m[2], h(y, p.v, 13) * 180, p.fy + y, 14, 1); }
      [5, 14, 29, 52, 86].forEach(function (q) { K.fill(g, m[0], 0, p.fy + q, 180, q > 20 ? 2 : 1); }); for (i = -5; i < 12; i++) { X = i * 52 - p.cx; ray(p, m[0], X + (X - 90) * 0.02, p.fy + 1, X + (X - 90) * 1.1, p.fy + 100, 1); }
      (o.cracks || []).forEach(function (q) { X = q.x - p.cx; if (X < -50 || X > 230) return; k = R.Engine.time - q.t; if (k < 1.6 && k >= 0) { jag(p, q, X, p.fy + q.y + 1, 0.34, m[k < 0.9 ? 6 : 4], 1); jag(p, q, X, p.fy + q.y, 0.34, m[0], 1); K.fill(g, m[0], X - 7 * q.v, p.fy + q.y - 1, 14 * q.v, 4); } else jag(p, { x: q.x, y: q.y, s: q.s, v: q.v * 0.55 }, X, p.fy + q.y, 0.26, m[k < 3 ? 0 : 1]); });
      
    }
  });
  F.room('lie', { name: 'THE LIAR', arena: place, options: function () { return { cracks: [], web: [] }; }, who: 'r1', pwho: 'ash7', near: 58, far: 70, mid: 180, span: [60, 300], music: 'liar', text: {} });

  // his body without a sword, for the fists
  var B = R.Rig7, d = {}, q; for (q in B.BODY.r1) d[q] = B.BODY.r1[q]; d.blade = 0; delete d.live; delete d.watched; B.body('r1b', d); B.OWN.r1b = {}; for (q in B.OWN.r1 || {}) B.OWN.r1b[q] = B.OWN.r1[q];
  var L = B.POSE.rival.rk_watch;
  B.OWN.r1b.rk_watch = R.Watch.poses({ N: L[0], S: L[1], G: L[2], F: L[3] }, {
    N: { a: [9.4, -5], e: -1, s: 0, o: [12, -1.6], oe: -1, of: 1 }, S: { a: [-12, 5], e: 1, s: 0, o: [16.4, 1.6], oe: -1, of: 1 }, G: { a: [13.6, -9.4], e: -1, s: 0, o: [13.6, 10], oe: -1, of: 1 }, F: { a: [-14.6, 3], e: 1, s: 0, o: [7.6, -15], oe: -1, of: 1 } }, [{}]);
})(globalThis.RIVAL = globalThis.RIVAL || {});
