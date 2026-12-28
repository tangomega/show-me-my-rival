// test only: three stories on one body, and the red on the true one
(function (R) {
  'use strict';
  var G = R.Rig7, W = R.Watch, X = R.LiarWatch, M = Math, NC = 37, ST = {}, KS = ['S', 'G', 'F'], RED = R.Pal.R7.cloth, SW = { S: 5, G: 6, F: 7 }, HP = { S: 1, G: 2, F: 3 };
  // the foot by itself: back and off the ground, wide and flat, far forward
  var FOOT = { S: [-9, 3, -17, 0], G: [13, 0, -15, 0], F: [27, 0, -5, 0] };
  function near(a, b) { b = (b - a) % 360; return b > 180 ? b - 360 : b < -180 ? b + 360 : b; }
  function turn(a, b, k) { var d = near(a, b); if (k === 'S' && d < -90) d += 360; if (k === 'F' && d > 100) d -= 360; return d; }
  var HAND = [11, 12, 13, 14, 15, 16, 17, 18, 19, 25, 26, 27, 28, 29];
  X.drive = function (body) {
    var B = G.BODY[body], old = B.live; if (B.lied) return; B.lied = true;
    B.live = function (P, s, a) {
      if (!a.lie) { if (old) old.call(this, P, s, a); return; } var L = G.posesOf(a.who, 'rk_watch'), q = a.lie, o = L[0].slice(), i, u, k, dx, dy, sx = B.scale[0], sy = B.scale[1];
      k = q.say.hip; u = q.u.hip; for (i = 0; i < 5; i++) o[i] += (L[HP[k]][i] - L[0][i]) * u * 1.15; o[20] += (L[HP[k]][20] - L[0][20]) * u * 1.15;
      k = q.say.foot; u = q.u.foot; for (i = 0; i < 4; i++) o[5 + i] += (FOOT[k][i] * (i & 1 ? sy : sx) - L[0][5 + i]) * u;
      k = q.say.sword; u = q.u.sword; HAND.forEach(function (i) { o[i] += (i === 14 ? turn(L[4][14], L[SW[k]][14], k) : L[SW[k]][i] - L[4][i]) * u; });
      dx = o[2] - L[0][2]; dy = o[3] - L[0][3]; [11, 16, 25].forEach(function (i) { o[i] += dx; o[i + 1] += dy; }); for (i = 0; i < NC; i++) P[i] = o[i];
    };
  };
  function P_(S) { var a = S.V, P = G.stateOf(a).P, d = a.flip ? -1 : 1; return { a: a, P: P, d: d, at: function (i, h) { return [a.x + d * P[i], a.y - P[i + 1] - (h || 0)]; } }; }
  function RC(g, c, x, y, w, h) { R.D.rect(g, x, y, w, h, c); }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; for (i = 0; i <= n; i++) RC(g, c, M.round(x0 + (x1 - x0) * i / n - w / 2), M.round(y0 + (y1 - y0) * i / n - w / 2), w, w); }
  var INK = R.Soot.INK, BONE = R.Soot.WHITE;
  // his front leg stands out from the black coat: bandaged from the knee down; and the ground keeps where the foot came from
  X.leg = function (S, red) { return function (g, ox, fy) { var q = P_(S), f = q.at(5), h = q.at(0), k = [(f[0] * 0.55 + h[0] * 0.45) - q.d * -3, (f[1] * 0.55 + h[1] * 0.45)], u = S.V.lie ? S.V.lie.u.foot : 0, i, x0 = q.a.x + q.d * 5, c = red ? RED[4] : BONE;
    seg(g, INK, k[0] - ox, fy + k[1], f[0] - ox, fy + f[1] - 2, 7); seg(g, c, k[0] - ox, fy + k[1], f[0] - ox, fy + f[1] - 2, 4); RC(g, INK, M.round(f[0] - ox + (q.d > 0 ? -3 : -8)), M.round(fy + f[1] - 4), 11, 6); RC(g, c, M.round(f[0] - ox + (q.d > 0 ? -2 : -7)), M.round(fy + f[1] - 3), 9, 3); for (i = 1; i < 4; i++) RC(g, INK, M.round(k[0] + (f[0] - k[0]) * i / 4 - ox - 2), M.round(fy + k[1] + (f[1] - k[1]) * i / 4), 4, 1);
    if (u > 0.1) for (i = 0; i < 3; i++) RC(g, INK, M.round(M.min(x0, f[0]) - ox + i * 3), fy + 3 + i * 2, M.abs(f[0] - x0) * u | 0, 1); }; };
  X.thread = function (S, part) {
    return function (g, ox, fy, t) {
      var q = P_(S), P = q.P, i, n = 30, w, p, x, y, a, e; if (!part) return;
      if (part === 'sword') { p = q.at(11); a = P[14] * M.PI / 180; e = [M.cos(a) * q.d, -M.sin(a)]; for (i = 2; i < 24; i++) if (i % 6 < 4) RC(g, RED[4], M.round(p[0] + e[0] * i - ox - 2), M.round(fy + p[1] + e[1] * i - 2), 4, 4); x = p[0] + e[0] * 22; y = p[1] + e[1] * 22; }
      else { p = part === 'hip' ? q.at(0, 1) : q.at(5, 6); x = p[0]; y = p[1]; if (part === 'hip') { RC(g, INK, M.round(x - ox - 6), M.round(fy + y - 4), 13, 8); RC(g, RED[4], M.round(x - ox - 6), M.round(fy + y - 3), 13, 6); } }
      for (i = part === 'hip' ? n : 16; i >= 0; i--) { w = i / n; RC(g, RED[M.sin(i * 0.5 - t * 7) > 0 ? 4 : 3], M.round(x - ox - q.d * i * 1.15), M.round(fy + y - i * 0.22 + M.sin(i * 0.32 - t * 7) * 3.4 * w), 2, M.max(1, 4 - w * 2)); }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
