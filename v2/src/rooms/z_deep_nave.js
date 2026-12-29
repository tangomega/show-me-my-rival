// SHOW ME MY RIVAL 2.0 - the Nave is one long church, and the fight itself walks through it: behind you the great round window, then the bays you know, then the place where the roof has come down and it rains, then the gate, and behind the gate the fortress. See z_deep.js.
// The church is painted by place7_grit_nave.js. Here two of its drawings are used as a sign that the wall is done (the first pier) or the gate is about to be framed (its wall), and the new parts go in there.
(function (R) {
  'use strict';
  if (!R.Deep || !R.Art.gritNave) return;
  var M = Math, D = R.Deep, G = R.Grit, K = G.kit, h = G.h, st = K.st, fl = K.fl, md = K.md, SH = null, now = null, HH = 300;

  function roseWindow(X, Y, v) {                                      // as wide as the church; the light is behind it
    var x = X - 100, y = HH - Y - 132, d = M.sqrt(x * x + y * y), a = M.atan2(y, x), s = st(X + v * 17, Y + v * 29), f = fl(X + v * 40, Y), i = md(a / M.PI * 6, 1) - 0.5, u; if (HH - Y < 9) return -1; if (d > 98 + (K.big(X, Y, 9) - 0.5) * 9) return -1;
    if (d > 88) return d < 90 ? (f > 0.2 ? 4 : 0) : s > 0.8 ? 2 : 0; if (d > 82) return 0; if (d < 15) return d < 12 ? (s > 0.3 ? 6 : 5) : 0; if (M.abs(i) * d < 2.1 + (d < 30 ? 1 : 0) || M.abs(d - 47) < 2) return 0;
    if (d > 49) { u = md(a / M.PI * 12, 1) - 0.5; if (M.abs(u) * d * 0.52 < 0.8) return 0; if (M.abs(u) * d * 0.5 > 13.6 - M.max(0, d - 68) * 0.86) return 0; }
    u = h(M.floor(a / M.PI * 6) + 9, d > 49 ? 1 : 2, 481); return s > 0.9 ? 6 : u > 0.72 ? (s > 0.3 ? 5 : 4) : u > 0.4 ? (s > 0.4 ? 4 : 3) : s > 0.6 ? 3 : 2;
  }
  function hole(X, Y, v) {                                            // the wall is bitten off from above, the sky stands in it; beams, a heap of roof, a bush that has begun to grow in it
    var x = X - 130, y = HH - Y, s = st(X + v * 17, Y + v * 29), f = fl(X + v * 40, Y), e = 118 - M.abs(x) + (K.big(X * 0 + 7, Y, 21) - 0.5) * 50 + (K.big(3, Y, 6) - 0.5) * 12 - M.max(0, 60 - y) * 0.7, t = 24 + 20 * K.big(X, 6, 26) - M.abs(x) * 0.12 + (K.big(X, 9, 5) - 0.5) * 9, c; if (y < 8) return -1;
    if (y < t && M.abs(x) < 112) { if (t - y < 1.8) return 4; c = md(X + M.floor(y / 6) * 7, 13); return c < 1.2 || md(y, 6) < 1 ? 0 : s > 0.8 ? 3 : s > 0.45 ? 1 : 0; }
    if (e < 0) return -1; if (e < 2) return 5; if (e < 7) return s > 0.6 ? 3 : 1;
    c = M.sqrt((x + 32) * (x + 32) + (y - 196) * (y - 196)); if (c < 20) return K.big(X, Y, 7) > 0.68 ? 5 : 6; if (c < 22) return 2; c = K.big(X * 0.8, Y * 2, 34) * 0.7 + s * 0.26 + (y < 110 ? 0.2 : 0) + (c < 60 ? 0.08 : 0); return c > 0.72 ? 5 : c > 0.56 ? 4 : c > 0.42 ? 3 : 2;
  }
  function make() { if (!SH) { SH = { rose: D.sheets(200, HH, roseWindow, 'night/butter'), hole: D.sheets(260, HH, hole), fort: D.sheets(188, 230, D.endless(0.9, [3, 5, 6, 6], 188, 230, { lamp: 0 }), 'butter') }; D.add(SH); } return SH; }

  function wall(hue) {                                                // right after the wall, before the first pier
    var n = now, q = make(), g = n.g, x, i, m = K.HUES[hue], p = { g: g, t: n.t, v: n.v, m: m, fy: n.fy, sx: n.cx - 180, hue: hue }; if (n.o.end) return;
    x = M.round(90 - (n.cx + 30) * 0.9) - 100; if (x > -200) g.drawImage(q.rose[n.v].get(hue), x, n.fy - HH);
    x = M.round(90 - (n.cx - 188)) - 130; if (x < 180 && x > -260) {
      g.drawImage(q.hole[n.v].get(hue), x, n.fy - HH); g.save(); g.beginPath(); g.rect(x + 34, 0, 192, n.fy); g.clip(); D.rain(p, 60, 11, -0.6, 1.5, 5, n.fy - 280); g.restore();
      for (i = 0; i < 3; i++) { var X = x + [70, 128, 196][i], l = [96, 60, 120][i]; D.line(g, m[0], X, n.fy - 300, X + [16, -12, -20][i], n.fy - 300 + l * 1.3, 6); D.line(g, m[4], X - 3, n.fy - 300, X + [13, -15, -23][i], n.fy - 300 + l * 1.3, 1); }      // beams that still hang
    }
  }
  function gate(hue) { var n = now, o = n.o, q, op = M.max(K.num(o.doors, 0), K.num(o.turn, 0)), sd = M.round(K.num(o.doorX, 360) - n.cx); if (op < 0.35) return; q = make(); n.g.save(); n.g.beginPath(); n.g.rect(sd - 48 * M.min(1, op), 0, 96 * M.min(1, op), n.fy); n.g.clip(); n.g.drawImage(q.fort[n.v].get(hue), sd - 112, n.fy - 230); n.g.restore(); }
  function drops() { var n = now, x0 = 90 - (n.cx - 188) - 90, i, u, x, m = K.HUES[0]; for (i = 0; i < 24; i++) { u = md(n.t * 3 + h(i, 1, 482), 1); x = x0 + h(i, M.floor(n.t * 3 + h(i, 1, 482)), 483) * 180; if (x < -4 || x > 184) continue; K.fill(n.g, m[5], x - u * 3, n.fy + 1 + h(i, 2, 482) * 22 - u * 3, 1, 1); K.fill(n.g, m[5], x + u * 3, n.fy + 1 + h(i, 2, 482) * 22 - u * 3, 1, 1); } }

  var ink0 = G.sheetInks; G.sheetInks = function (id, q) { var r = ink0.apply(G, arguments); if (id === 'nave' && q && q.pier && !q.deep) { q.deep = true; tie(q.pier, 'wall', wall); tie(q.end, 'gate', gate); } return r; };
  function tie(s, name, fn) { if (Array.isArray(s)) { s.forEach(function (z) { tie(z, name, fn); }); return; } var g0 = s.get; s.get = function (hue) { var k = name + (hue || 0); if (now && D.on && !now.done[k]) { now.done[k] = 1; fn(hue || 0); } return g0.call(s, hue); }; }
  var make0 = R.Art.gritNave; R.Art.gritNave = function (o) { var A = make0(o), b = A.back; make();
    if (G.ink) ['night/butter', 'butter'].forEach(function (n) { G.ink(n).forEach(function (c) { if (A.pal.indexOf(c) < 0) A.pal.push(c); }); });
    A.back = function (g, t, cam, op) { D.work(3); now = { g: g, t: t, v: M.floor(t * 6) % 3, cx: M.round(K.num(cam && cam.x, 0)), fy: M.round(op.floorY - K.num(cam && cam.y, 0)), o: o, done: {} }; b.call(A, g, t, cam, op); if (D.on && !(G.rush.k > 0) && !o.end) drops(); now = null; }; return A; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
