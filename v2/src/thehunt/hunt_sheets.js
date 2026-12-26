// SHOW ME MY RIVAL 2.0 - what stands behind the big pictures of the Hunt (beatings, contacts, endings): skies, smoke, towns, ground, planets, painted ONCE into sheets
// in the hand of the Nave (soot, stone, bone; red only for fire and blood) and then only shown. scene7_beat.js and the others ask for them by name.
//
//   var K = R.HuntSheets;   K.page(g, name, hue)     a sheet over the whole picture (day, noon, night, space, pit, dust ...). hue 1: the same in red
//   K.tile(g, name, ox, oy, hue)       one that repeats, moved by ox, oy: smoke, mist, streak (sideways), rain (up and down)
//   K.strip(g, name, ox, y)            a strip that repeats sideways: far, town, ruin (they stand on y), ground (hangs from y)
//   K.burst(g, x, y, hue, v)           light torn out of the dark round a point: the contact. v 0..2: three layings
//   K.orb(g, name, x, y, r)            earth, moon, ember: a ball with a dark side        K.sun(g, x, y, r, kind)   'ink' or 'red', torn, with strokes round it
//   K.chunk(g, i, x, y, light)         a broken piece, 0..11        K.warm(ms)   paints ahead while nobody needs the time
(function (R) {
  'use strict';
  if (!R.Soot || !R.Grit) return;
  var M = Math, K = R.HuntSheets = {}, S = R.Soot, G = R.Grit, HUES = S.HUES, big = S.big1, fl = S.fl, st = S.st, A = {}, H0 = 0, order = [], hexs = R.Pal.hex;
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  function md(v, p) { v %= p; return v < 0 ? v + p : v; }
  function rnd(i) { return G.h(i, 77, 5); }
  function sm(v) { return v * v * (3 - 2 * v); }
  // blots that repeat after n cells
  function pn(x, y, s, n, k, m) { x /= s; y /= s; m = m || n; var a = M.floor(x), b = M.floor(y), u = sm(x - a), v = sm(y - b), a0 = md(a, n), a1 = md(a + 1, n), b0 = md(b, m), b1 = md(b + 1, m); return (G.h(a0, b0, k) * (1 - u) + G.h(a1, b0, k) * u) * (1 - v) + (G.h(a0, b1, k) * (1 - u) + G.h(a1, b1, k) * u) * v; }
  // light 0..1 becomes a tone: few steps, broken along the strokes
  function tone(l, s, f) { l += (s - 0.5) * 0.17 + (f - 0.5) * 0.07; return l < 0.2 ? (s > 0.93 ? 1 : 0) : l < 0.3 ? (s > 0.8 ? 2 : 1) : l < 0.4 ? 2 : l < 0.49 ? 3 : l < 0.6 ? 4 : l < 0.8 ? 5 : 6; }

  // ---------------------------------------------------------------- how a sheet is made: row by row, so that it can be done in small pieces
  function Sheet(w, h, f) { this.w = w; this.h = h; this.f = f; this.y = 0; this.a = null; this.cv = []; }
  Sheet.prototype.paint = function (end) { var a = this.a || (this.a = new Int8Array(this.w * this.h)), w = this.w, x, i; while (this.y < this.h) { i = this.y * w; for (x = 0; x < w; x++) a[i + x] = this.f(x, this.y); this.y++; if (end && performance.now() > end) return false; } return true; };
  Sheet.prototype.get = function (hue) { hue = hue || 0; var c = this.cv[hue], g, d, u, m, i, a; if (c) return c; this.paint(0); a = this.a; c = this.cv[hue] = document.createElement('canvas'); c.width = this.w; c.height = this.h; g = c.getContext('2d'); d = g.createImageData(this.w, this.h); u = new Uint32Array(d.data.buffer); m = HUES[hue].map(abgr); for (i = 0; i < a.length; i++) if (a[i] >= 0) u[i] = m[a[i]]; g.putImageData(d, 0, 0); return c; };
  function h() { return R.Engine.H || 360; }
  function sheet(n) { if (H0 !== h()) { H0 = h(); A = {}; order = []; } return A[n] || (A[n] = MAKE[n] ? MAKE[n]() : make(n)); }
  function make(n) { var q = n.split(':'); return q[0] === 'orb' ? orb(q[1], +q[2]) : MAKE.day(); }
  K.warm = function (ms, names) { var i, s, e = performance.now() + ms; if (names) { sheet('day'); order = names; } for (i = 0; i < order.length; i++) { s = sheet(order[i]); if (s.y < s.h) { if (!s.paint(e)) return false; s.get(0); return false; } if (performance.now() > e) return false; } return true; };

  // ---------------------------------------------------------------- the pages
  // light that falls in slanted shafts through soot. o: cx, cy (where it is brightest, 0..1 of the picture), rx, ry, l (how light), id, c (how torn), sh (shafts)
  function air(o) { var H = h(); return new Sheet(204, H + 24, function (x0, Y) { var X = x0 - 12, y = Y - 12, z = o.id * 57, dx = (X - 180 * o.cx) / (180 * o.rx), dy = (y - H * o.cy) / (H * o.ry), p = X + y + 300 + z, q = y - X + 500, c = big(p * 0.4, q, 27, 3) * 0.5 + big(p * 0.34, q, 11, 4) * 0.34 + big(p * 0.5, q, 5, 6) * 0.16, a = big(X - y * 0.62 + 900 + z, 3, 19, 8) * 0.65 + big(X - y * 0.62 + 900 + z, 3, 7, 9) * 0.35; return tone(o.l - (dx * dx + dy * dy) * 0.5 - (c - 0.5) * (o.c || 1.5) + (a - 0.5) * (o.sh || 0.62), st(X + z, y + 200), fl(X, y + z + 50)); }); }
  var MAKE = {
    day: function () { return air({ cx: 0.5, cy: 0.44, rx: 0.62, ry: 0.46, l: 0.92, id: 1 }); },
    noon: function () { return air({ cx: 0.52, cy: 0.56, rx: 0.9, ry: 0.5, l: 1.02, id: 4, c: 1.2 }); },
    high: function () { return air({ cx: 0.5, cy: 0.62, rx: 0.8, ry: 0.42, l: 0.96, id: 7, c: 1.7 }); },
    low: function () { return air({ cx: 0.4, cy: 0.28, rx: 0.8, ry: 0.36, l: 0.95, id: 9 }); },
    dusk: function () { return air({ cx: 0.5, cy: 0.5, rx: 0.6, ry: 0.34, l: 0.62, id: 12, c: 1.3 }); },
    // under the ground, or a night with a little light in the middle
    pit: function () { return air({ cx: 0.5, cy: 0.5, rx: 0.42, ry: 0.3, l: 0.44, id: 15, c: 0.9, sh: 0.5 }); },
    // nothing, and in it the dust of something. Stars are flakes
    space: function () { var H = h(); return new Sheet(204, H + 24, function (X, Y) { var d = X * 0.62 + Y * 0.55 - H * 0.34 + (big(X, Y, 30, 3) - 0.5) * 90, c = big(X + 40, Y, 24, 4) * 0.6 + big(X, Y, 9, 5) * 0.4, l = 0.5 - M.abs(d) / 150 - (c - 0.42) * 1.2, s = st(X + 11, Y), k = G.h(X, Y, 31); if (k > 0.9965) return 6; if (k > 0.992) return 4; if (k > 0.985 && l > 0.2) return 3; return l + (s - 0.5) * 0.3 > 0.42 ? (s > 0.86 ? 3 : 2) : l + (s - 0.5) * 0.3 > 0.24 ? (s > 0.8 ? 2 : 1) : s > 0.965 ? 1 : 0; }); },
    // tiles, 256 x 256
    smoke: function () { return blot(0.56, 21, 0); }, thick: function () { return blot(0.47, 24, 0); }, mist: function () { return blot(0.58, 27, 1); },
    streak: function () { return new Sheet(256, 256, function (X, Y) { var r = M.floor(Y / 3), t = G.h(r, 1, 41), x0 = G.h(r, 2, 41) * 256, w = 24 + G.h(r, 3, 41) * 120, x = md(X - x0, 256), d = Y % 3; if (t < 0.42 || x > w) return -1; if (d === 2 && t < 0.8 || x < 14 && d !== 1 || x > w - 16 && fl(X, Y * 3) < (x - w + 16) / 16) return -1; return t > 0.93 ? 6 : t > 0.84 ? 4 : t > 0.7 ? 2 : 0; }); },
    rain: function () { return new Sheet(256, 256, function (X, Y) { var r = M.floor(X / 3), t = G.h(r, 1, 43), y0 = G.h(r, 2, 43) * 256, w = 30 + G.h(r, 3, 43) * 130, y = md(Y - y0, 256), d = X % 3; if (t < 0.45 || y > w) return -1; if (d === 2 && t < 0.8 || y < 14 && d !== 1 || y > w - 16 && fl(X * 3, Y) < (y - w + 16) / 16) return -1; return t > 0.93 ? 6 : t > 0.84 ? 4 : t > 0.7 ? 2 : 0; }); },
    // strips, 360 wide
    far: function () { return row(120, 26, 3, 61); }, town: function () { return row(150, 17, 0, 67); },
    // what is left of a town: stumps, a wall with holes, beams
    ruin: function () { return new Sheet(360, 90, function (X, Y) { var y = 90 - Y, i = M.floor(X / 24), u = X % 24, t = 12 + G.h(i, 3, 71) * 62, w = 12 + G.h(i, 4, 71) * 14, q = 6 + pn(X, 1, 9, 40, 72) * 16 + pn(X, 1, 4, 90, 73) * 5, top = t - pn(X, 4, 5, 72, 74) * 22 - (G.h(i, 5, 71) > 0.5 ? u * 0.9 : (24 - u) * 0.9), f = fl(X, Y); if (y < q) return y > q - 2 ? (f > 0.4 ? 3 : 1) : st(X, Y) > 0.9 ? 1 : 0; if (u > w || y > top) return G.h(i, 6, 71) > 0.6 && M.abs(u - w * 0.5 - (y - top) * 0.2) < 0.8 && y < top + 16 ? 0 : -1; if (u > 3 && u < w - 3 && y % 13 > 7 && y < top - 4 && G.h(i * 3 + M.floor(u / 6), M.floor(y / 13), 75) > 0.45 && u % 6 < 4) return -1; return u < 2 ? 3 : st(X, Y) > 0.88 ? 2 : 0; }); },
    // the ground, seen a little from above: stone with a dry light on it, darker towards you
    ground: function () { return new Sheet(360, 220, function (X, Y) { var s = st(M.round(X * 0.5) & 127, Y * 5), f = fl(X, Y), p = pn(X, Y * 3, 45, 8, 81, 99), q = 1 + Y / 40, c = M.abs(md(X * 1 + pn(X, Y, 15, 24, 82, 99) * 30, 72 * 1) - 36); if (Y < 2) return f > 0.2 ? 0 : 3; if (Y < 4) return s > 0.35 ? 5 : 2; if (c < 0.8 && Y > 6 && f > 0.3) return 0; return s + p * 0.5 > 0.62 + Y / 190 + 0 * q ? (Y < 30 ? 5 : Y < 80 ? 4 : 3) : s > 0.42 + Y / 260 ? 2 : s > 0.2 ? 1 : 0; }); },
    // the same ground where no light falls
    pitch: function () { return new Sheet(360, 220, function (X, Y) { var s = st(M.round(X * 0.5) & 127, Y * 5), f = fl(X, Y), p = pn(X, Y * 3, 45, 8, 86, 99); if (Y < 2) return f > 0.3 ? 5 : 2; return s > 0.93 && p > 0.4 ? (f > 0.5 ? 4 : 3) : s + p * 0.4 > 0.95 ? 2 : s > 0.6 ? 1 : 0; }); },
    burst0: function () { return ray(0); }, burst1: function () { return ray(1); }, burst2: function () { return ray(2); }
  };
  function blot(cut, z, light) { return new Sheet(256, 256, function (X, Y) { var x = X - Y + 256, v = pn(x, Y, 64, 4, z) * 0.45 + pn(x, Y, 32, 8, z + 1) * 0.28 + pn(x, Y, 16, 16, z + 2) * 0.17 + pn(x, Y, 8, 32, z + 3) * 0.1 + (fl(X, Y) - 0.5) * 0.05, s = st(X, Y), d = v - cut; if (d < 0) return -1; if (light) return d < 0.02 ? 3 : d < 0.05 ? (s > 0.5 ? 5 : 4) : s > 0.25 ? 6 : 5; return d < 0.012 ? 3 : d < 0.035 ? (s > 0.6 ? 3 : 2) : s > 0.86 ? 2 : s > 0.55 ? 1 : 0; }); }
  // houses in a row, cut out of the dark: t their tone (3: far, in haze), w about how wide
  function row(hh, w, t, z) {
    var n = M.round(360 / w), q = [], i; w = 360 / n; for (i = 0; i < n; i++) q.push([12 + G.h(i, 1, z) * G.h(i, 2, z) * hh * 1.1 + (t ? 24 : 8), M.floor(G.h(i, 3, z) * 6), G.h(i, 4, z)]);
    return new Sheet(360, hh, function (X, Y) {
      var y = hh - Y, i = M.floor(X / w), u = X - i * w, o = q[i], H1 = M.min(hh - 14, o[0]), k = o[1], f = fl(X + z, Y), s = st(X, Y + z), c = u - w / 2, top = H1 + (f - 0.5) * 2;
      if (k === 0) top += M.max(0, 13 - M.abs(c) * 2.4); else if (k === 1) top = M.abs(c) < w * 0.2 ? top : top * 0.62; else if (k === 2 && M.abs(c) < 0.8) top += 12; else if (k === 3) top -= u * 0.5; else if (k === 4) top = M.abs(c) > w * 0.3 ? top * 0.8 : top;
      if (y > top) return -1; if (t) return y < 14 + f * 10 ? (s > 0.4 ? 4 : 3) : u < 1.6 ? 4 : s > 0.86 ? 4 : s < 0.2 ? 2 : 3;
      if (u < 1.3) return f > 0.3 ? 4 : 0; if (y > top - 1.4) return f > 0.5 ? 3 : 0; if (y > 8 && y < top - 5 && y % 8 > 3 && u > 3 && u < w - 2.5 && u % 5 > 2 && G.h(i * 5 + M.floor(u / 5), M.floor(y / 8), z + 1) > 0.52) return G.h(i, M.floor(y / 8), z + 2) > 0.3 ? 5 : 2; return s > 0.9 ? 1 : 0;
    });
  }
  // rays, twice as large as the picture, so that the point can be anywhere
  function ray(v) {
    var H = h(), N = 27, a = [], i; for (i = 0; i < N; i++) a.push([rnd(i * 7 + v * 131), rnd(i * 7 + v * 131 + 1), rnd(i * 7 + v * 131 + 2)]);
    return new Sheet(360, H * 2, function (X, Y) {
      var x = X - 180, y = Y - H, r = M.sqrt(x * x + y * y), n = M.atan2(y, x) / M.PI / 2 * N + N + (fl(X, Y) - 0.5) * 24 / (r + 12), i = M.floor(n), u = n - i, q = a[i % N], w = q[0] < 0.3 ? 0.16 : 0.45 + q[0] * 0.55, s = st(X + v * 30, Y), core = 26 + q[1] * q[1] * 96, l;
      if (r < core * (1 - M.abs(u - 0.5) * 0.7)) return r > core * 0.6 && s > 0.82 ? 5 : 6; if (u > w) return s > 0.94 ? 1 : 0;
      l = q[2] < 0.34 ? 0.12 : q[2] < 0.55 ? 0.42 : 0.95 - r / 420; return tone(l - r / 1500, s, fl(X + 9, Y));
    });
  }
  // a ball of radius r: lit from the upper left, the other side in soot. earth: land and sea and torn cloud. moon: craters. coal: cracked, embers in it
  function orb(kind, r) {
    var w = r * 2 + 6, cr = [], i, n; for (i = 0; i < 26; i++) cr.push([(rnd(i + 900) - 0.5) * 1.9, (rnd(i + 940) - 0.5) * 1.9, 0.04 + rnd(i + 970) * rnd(i + 990) * 0.26]);
    return new Sheet(w, w, function (X, Y) {
      var x = (X - w / 2 + 0.5) / r, y = (Y - w / 2 + 0.5) / r, d = x * x + y * y, f = fl(X, Y), s = st(X, Y), z, l, a, b, k, q; if (d > 1 + (f - 0.5) * 3 / r) return -1; z = M.sqrt(M.max(0, 1 - d)); l = 0.62 - x * 0.42 - y * 0.4 + z * 0.28;
      a = x / (0.55 + z * 0.6); b = y / (0.55 + z * 0.6);
      if (kind === 'earth') { n = big(a * 60 + 300, b * 60 + 300, 22, 91) * 0.62 + big(a * 60 + 300, b * 60 + 300, 8, 92) * 0.38; q = big(a * 40 + b * 18 + 400, b * 130 + 300, 17, 93); l += n > 0.52 ? 0.12 : -0.36; if (n > 0.5 && n < 0.53) l = 0.1; if (q > 0.7 && l > 0.1) l += 0.4; }
      else if (kind === 'moon') for (k = 0; k < cr.length; k++) { q = M.sqrt((a - cr[k][0]) * (a - cr[k][0]) + (b - cr[k][1]) * (b - cr[k][1])) / cr[k][2]; if (q < 0.85) l -= 0.24; else if (q < 1.12) l += (a - cr[k][0]) + (b - cr[k][1]) > 0 ? 0.14 : -0.3; }
      if (d > 0.93 && x + y > 0.4) return 3; return tone(l, s, f);
    });
  }

  // ---------------------------------------------------------------- how they are shown
  function dim(g, c) { g.imageSmoothingEnabled = false; return c; }
  K.page = function (g, n, hue) { g.drawImage(dim(g, sheet(n).get(hue)), -12, -12); };      // a hand wider than the picture on every side: it may shake
  K.tile = function (g, n, ox, oy, hue) { var c = dim(g, sheet(n).get(hue)), x, y, H = h(); ox = M.round(md(ox - 12, 256)); oy = M.round(md(oy - 12, 256)); for (y = -oy - 12; y < H + 12; y += 256) for (x = -ox - 12; x < 192; x += 256) g.drawImage(c, x, y); };
  K.strip = function (g, n, ox, y, hue) { var s = sheet(n), c = dim(g, s.get(hue)), gr = n === 'ground' || n === 'pitch', x = -M.round(md(ox - 12, s.w)) - 12; y = M.round(y) - (gr ? 0 : s.h); if (y > h()) return; for (; x < 192; x += s.w) g.drawImage(c, x, y); if (gr && y + s.h < h()) { g.fillStyle = hexs[HUES[0][0]]; g.fillRect(-12, y + s.h, 204, h()); } };
  K.burst = function (g, x, y, hue, v) { var c = dim(g, sheet('burst' + (v || 0) % 3).get(hue)), H = h(); x = M.round(M.max(0, M.min(180, x))); y = M.round(M.max(0, M.min(H, y))); g.drawImage(c, x - 180, y - H); };
  K.orb = function (g, n, x, y, r) { var c = dim(g, sheet('orb:' + n + ':' + M.max(3, M.round(r))).get(0)); g.drawImage(c, M.round(x - c.width / 2), M.round(y - c.height / 2)); };
  var B = S.beat;
  // a torn disc of any size; round it dry strokes, laid anew eight times a second
  K.disc = function (g, x, y, r, tones, strokes) {
    var H = h(), i, w, e, b = B(), t0 = hexs[tones[0]], t1 = hexs[tones[1]], a = M.max(M.ceil(-r), M.floor(-y) - 1), z = M.min(M.floor(r), M.ceil(H - y)); x = M.round(x); y = M.round(y);
    if (strokes) { g.fillStyle = hexs[strokes]; for (i = 0; i < 26; i++) { w = G.h(i, b, 51) * 6.283; e = r + 2 + G.h(i, b, 52) * M.min(14, r * 0.3); g.fillRect(M.round(x + M.cos(w) * e), M.round(y + M.sin(w) * e), 2 + (G.h(i, b, 53) * 9 | 0), 1); } }
    g.fillStyle = t0; for (i = a; i <= z; i++) { w = M.sqrt(M.max(0, r * r - i * i)); e = r > 8 ? (G.h(i >> 1, b, 54) - 0.5) * 3 : 0; g.fillRect(M.round(x - w - e), y + i, M.round(w * 2 + e + (r > 8 ? (G.h(i >> 1, b, 55) - 0.5) * 3 : 0)), 1); }
    g.fillStyle = t1; if (r > 10) for (i = 0; i < r * 0.9; i++) { w = (G.h(i, 1, 56) - 0.5) * 1.8 * r; e = M.sqrt(M.max(0, r * r - w * w)) * 0.92; a = (G.h(i, 2, 56) - 0.5) * 2 * e; z = 3 + G.h(i, 3, 56) * r * 0.35; if (y + w > -1 && y + w < H) g.fillRect(M.round(x + a), M.round(y + w), M.round(M.min(z, e - a)), 1); }
  };
  var P = R.Pal.R7;
  K.sun = function (g, x, y, r, kind) { if (kind === 'red') K.disc(g, x, y, r, [P.cloth[4], P.cloth[2]], P.cloth[3]); else if (kind === 'bone') K.disc(g, x, y, r, [P.bone[5], P.bone[3]], P.bone[4]); else K.disc(g, x, y, r, [P.night[0], P.steel[0]], P.night[0]); };
  // What the older pictures call a page, a sun, a ground, is laid on by hand here. true: done. The pictures say shot() when they change, so that two pages in a row are not the same
  var PAGES = ['day', 'low', 'noon', 'high'], no = 0; K.white = K.black = null;
  K.shot = function () { no++; K.white = K.black = null; };
  K.box = function (g, c, x, y, w, hh) {
    if (x > 0 || x + w < 180 || hh < 24) return false; var H = h(), white = c === P.bone[5] || c === P.bone[4]; if (y + hh < H - 1) return false;
    if (y <= 0) { if (white) K.page(g, K.white || PAGES[no % 4]); else if (c === P.night[0]) K.page(g, K.black || 'pit'); else if (c === P.cloth[4]) K.burst(g, 90, H * 0.46, 1, no); else return false; return true; }
    if (white) K.strip(g, 'ground', no * 71, y); else if (c === P.night[0] || c === P.steel[0]) K.strip(g, 'pitch', no * 71, y); else return false; return true;
  };
  K.round = function (g, c, x, y, r) { if (r < 13) return false; var k = c === P.night[0] ? 'ink' : c === P.cloth[4] ? 'red' : c === P.bone[4] || c === P.bone[5] ? 'bone' : null; if (!k) return false; K.sun(g, x, y, r, k); return true; };
  // broken pieces
  var BIT = []; K.chunk = function (g, i, x, y, light) {
    i = (i % 12) + (light ? 12 : 0); var c = BIT[i], w, k = i % 12; if (!c) { w = 5 + k * 2; c = BIT[i] = S.from(w, w, function (X, Y) { var a = M.atan2(Y - w / 2, X - w / 2), r = M.hypot(X - w / 2 + 0.5, Y - w / 2 + 0.5), q = w * (0.28 + 0.24 * G.h(M.floor(a * 1.4 + 9), k, 58)); return r > q ? -1 : light ? (X + Y < w * 0.8 ? 6 : 4) : X + Y < w * 0.75 && r > q - 2 ? 4 : st(X + k * 9, Y) > 0.8 ? 2 : 0; }).get(0); }
    g.drawImage(c, M.round(x - c.width / 2), M.round(y - c.height / 2));
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
