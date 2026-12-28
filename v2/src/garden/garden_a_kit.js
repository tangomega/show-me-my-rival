// SHOW ME MY RIVAL 2.0 - the garden at the top of the fortress: the paint. The whole picture is one sheet of palette numbers, 180 wide, so it can be made in the page and in plain Node alike.
//
//   K = R.Garden.K     K.pic(w, h) -> { w, h, d }      K.box(b, x, y, w, h, c)   K.poly(b, [x, y, ...], c)   K.disc(b, x, y, r, c, ry)   K.line(b, x0, y0, x1, y1, c, th, th1)
//                      c: a palette number, or f(x, y, old) -> a palette number, 0 or less leaves what is there
//   K.ink(name) seven tones, dark to light (place7_grit_color.js)      K.st, K.fl stroke and flake noise 0..1      K.h(a, b, c) a fixed random number
//   K.SHEET(w, h, f(x, y, v)) three drawings of a thing (-1 nothing), K.stamp(b, sheet, x, y, inks, v)      an actor of the game: K.actor, K.play, K.step, K.body
(function (R) {
  'use strict';
  var M = Math, G = R.Grit, N = G.N, K = {}, T = R.Garden = { K: K };
  K.h = G.h; K.ink = G.ink; K.cl = function (v, a, b) { a = a || 0; b = b === undefined ? 1 : b; return v < a ? a : v > b ? b : v; };
  K.md = function (v, p) { v %= p; return v < 0 ? v + p : v; }; K.sm = function (v) { v = K.cl(v); return v * v * (3 - 2 * v); }; K.mix = function (a, b, u) { return a + (b - a) * u; };
  K.fl = function (x, y) { return G.flake[(y & 127) * N + (x & 127)] / 256; }; K.st = function (x, y) { return G.stroke[(y & 127) * N + (x & 127)] / 256; }; K.fi = function (x, y) { return G.fine[(y & 127) * N + (x & 127)] / 256; };
  K.big = function (x, y, s, k) { x /= s; y /= s; k = k || 9; var a = M.floor(x), b = M.floor(y), u = K.sm(x - a), v = K.sm(y - b); return (G.h(a, b, k) * (1 - u) + G.h(a + 1, b, k) * u) * (1 - v) + (G.h(a, b + 1, k) * (1 - u) + G.h(a + 1, b + 1, k) * u) * v; };
  K.pic = function (w, h) { return { w: w, h: h, d: new Uint8Array(w * h) }; };
  K.set = function (b, x, y, c) { if (x >= 0 && y >= 0 && x < b.w && y < b.h && c > 0) b.d[y * b.w + x] = c; };
  K.box = function (b, x, y, w, h, c) { var x0 = M.max(0, M.round(x)), x1 = M.min(b.w, M.round(x + w)), y0 = M.max(0, M.round(y)), y1 = M.min(b.h, M.round(y + h)), i, j, f = typeof c === 'function', q; for (j = y0; j < y1; j++) for (i = x0; i < x1; i++) if (!f) b.d[j * b.w + i] = c; else if ((q = c(i, j, b.d[j * b.w + i])) > 0) b.d[j * b.w + i] = q; };
  var XS = new Float64Array(64);
  K.poly = function (b, q, c) {
    var n = q.length, lo = 1e9, hi = -1e9, i, j, y, yy, m, a, x, e, f = typeof c === 'function', o, k, t; for (i = 1; i < n; i += 2) { if (q[i] < lo) lo = q[i]; if (q[i] > hi) hi = q[i]; }
    for (y = M.max(0, M.floor(lo)); y < M.min(b.h, M.ceil(hi)); y++) {
      yy = y + 0.5; m = 0; for (i = 0, j = n - 2; i < n; j = i, i += 2) if (q[i + 1] > yy !== q[j + 1] > yy && m < 64) XS[m++] = q[i] + (yy - q[i + 1]) / (q[j + 1] - q[i + 1]) * (q[j] - q[i]);
      for (i = 1; i < m; i++) { t = XS[i]; for (j = i - 1; j >= 0 && XS[j] > t; j--) XS[j + 1] = XS[j]; XS[j + 1] = t; }
      for (i = 0; i + 1 < m; i += 2) { a = M.max(0, M.ceil(XS[i] - 0.5)); e = M.min(b.w, M.ceil(XS[i + 1] - 0.5)); for (x = a, o = y * b.w + a; x < e; x++, o++) if (!f) b.d[o] = c; else if ((k = c(x, y, b.d[o])) > 0) b.d[o] = k; }
    }
  };
  K.disc = function (b, x, y, r, c, ry) { var j, w, f = typeof c === 'function', i, x0, x1, q, o; ry = ry || r; for (j = M.max(0, M.ceil(y - ry - 0.5)); j < M.min(b.h, y + ry); j++) { w = 1 - (j + 0.5 - y) * (j + 0.5 - y) / (ry * ry); if (w <= 0) continue; w = M.sqrt(w) * r; x0 = M.max(0, M.ceil(x - w - 0.5)); x1 = M.min(b.w, M.ceil(x + w - 0.5)); for (i = x0; i < x1; i++) { o = j * b.w + i; if (!f) b.d[o] = c; else if ((q = c(i, j, b.d[o])) > 0) b.d[o] = q; } } };
  K.line = function (b, x0, y0, x1, y1, c, a, e) { var dx = x1 - x0, dy = y1 - y0, l = M.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l / 2, ny = dx / l / 2; a = a || 1; e = e === undefined ? a : e; K.poly(b, [x0 + nx * a, y0 + ny * a, x1 + nx * e, y1 + ny * e, x1 - nx * e, y1 - ny * e, x0 - nx * a, y0 - ny * a], c); };
  // a ribbon along a list of points [x, y, width]...
  K.ribbon = function (b, p, c, grow) { var l = [], r = [], i, a, e, dx, dy, s, n = p.length; grow = grow || 0; for (i = 0; i < n; i++) { a = p[M.max(0, i - 1)]; e = p[M.min(n - 1, i + 1)]; dx = e[0] - a[0]; dy = e[1] - a[1]; s = (p[i][2] / 2 + grow) / (M.sqrt(dx * dx + dy * dy) || 1); l.push(p[i][0] - dy * s, p[i][1] + dx * s); r.unshift(p[i][0] + dy * s, p[i][1] - dx * s); } K.poly(b, l.concat(r), c); };
  K.SHEET = function (w, h, f) { return [0, 1, 2].map(function (v) { var a = new Int8Array(w * h), x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) a[y * w + x] = f(x, y, v); return { w: w, h: h, a: a }; }); };
  // inks: seven palette numbers, or f(x, y) of the sheet -> seven of them.   flip: mirrored
  K.stamp = function (b, S, x, y, inks, v, flip) {
    var s = S[v || 0], w = s.w, X, Y, t, o, f = typeof inks === 'function', x0, x1, y0, y1; x = M.round(x); y = M.round(y); x0 = M.max(0, -x); x1 = M.min(w, b.w - x); y0 = M.max(0, -y); y1 = M.min(s.h, b.h - y);
    for (Y = y0; Y < y1; Y++) for (X = x0, o = (y + Y) * b.w + x + x0; X < x1; X++, o++) { t = s.a[Y * w + (flip ? w - 1 - X : X)]; if (t >= 0) b.d[o] = f ? inks(X, Y)[t] : inks[t]; }
  };

  // the bodies of the game on our own clock and grid: the lens and the engine's clock stand aside for one step
  var LENS = { look: {}, sw: 180, state: function () { return LENS; } }, ENG = { frame: 1e6, real: 0, thrift: 0 };
  K.actor = function (who, clip, x, flip) { var d = R.Art.anim(who, clip); return { who: who, clip: clip, def: d, t: 0, f0: 0, f1: d.n - 1, seg: 0, rate: 1, pre: 0, x: x, y: 0, flip: flip, hurt: 0, mask: null, white: 0, alpha: 1, vx: 0 }; };
  K.play = function (a, clip, seg) { var d = R.Art.anim(a.who, clip); if (!d) return; a.clip = clip; a.def = d; a.t = 0; a.f0 = 0; a.f1 = d.n - 1; a.seg = seg || 0; a.rate = 1; a.pre = 0; };
  // so that its contact comes `lead` seconds from now
  K.cut = function (a, clip, lead) { var d, c, i, s = 0; K.play(a, clip); d = a.def; c = d.contact > 0 ? d.contact : 0; for (i = 0; i < c; i++) s += d.dur[i]; a.pre = s; a.rate = s > 0 && lead > 0 ? s / (lead * 1000) : 1; if (s > 0 && !(lead > 0)) a.t = s; };
  K.step = function (a, dt, ck, D) { var L = R.Lens7, E = R.Engine; LENS.sw = 180 / (D || 1); ENG.frame++; ENG.real = ck; a.t += dt * 1000 * (a.pre > 0 && a.t < a.pre ? a.rate : 1); a.hurt = M.max(0, a.hurt - dt); a.white = M.max(0, a.white - dt); try { R.Lens7 = LENS; R.Engine = ENG; R.Rig7.advance(a, ck); } finally { R.Lens7 = L; R.Engine = E; } };
  // edge: a colour laid round him, so that he stands out from what is as dark as he is.   all: one colour for all of him (a shadow, a flash)
  K.body = function (b, a, x, y, edge, all) {
    var G7 = R.Rig7, s = G7.stateOf(a), w = s.rx1 - s.rx0 + 1, fl = s.dir < 0, X0 = M.round(x), Y0 = M.round(y), X, Y, c, i, j, p, q; if (a.white > 0) all = all || K.ink('linen')[6];
    for (p = edge ? 0 : 1; p < 2; p++) for (j = s.ry0; j <= s.ry1; j++) for (i = s.rx0; i <= s.rx1; i++) { c = s.raw[(j - s.ry0) * w + i - s.rx0]; if (!c) continue; X = X0 + (fl ? G7.X0 - i - 1 : i - G7.X0); Y = Y0 + j - G7.Y0; if (p) K.set(b, X, Y, all || c); else { K.set(b, X - 1, Y, edge); K.set(b, X + 1, Y, edge); K.set(b, X, Y - 1, edge); } }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
