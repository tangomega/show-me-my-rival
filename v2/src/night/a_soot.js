// SHOW ME MY RIVAL 2.0 - R.Soot: soot, bone and torn paper for everything that is not the fight itself (map, title, HUD, pages). The hand is that of the Nave
// (src/art/place7_grit_nave.js): seven tones, dark to light, and one row of them for each colour a deed has (R.Grit.stain.HUES: 0 none, 1 red, 2 gold, 3 violet).
//
//   var p = R.Soot.plate(w, h);  p.rect(..), p.poly(..), p.disc(..), p.line(..)     a drawing in tones 0..6, -1 is nothing there
//   p.ink(v, o)                  makes a sheet of it: lines torn, tones laid on with a dry brush. v 0..2: three layings of the same drawing
//   sheet.get(hue)               that sheet as a canvas in one of the four rows
//   R.Soot.paper / slab / stroke ready made pieces, kept by size      R.Soot.big   words in brush letters
// PAPER IS STILL, INK IS ALIVE: what has to be read never moves; what is only painted is laid anew seven times a second (R.Soot.beat()).
(function (R) {
  'use strict';
  var M = Math, S = R.Soot = {}, G = R.Grit, N = G.N, P = R.Pal.R7, HUES = G.stain.HUES, KEEP = {}, kept = 0;
  S.HUES = HUES; S.INK = HUES[0][0]; S.BONE = HUES[0][5]; S.WHITE = HUES[0][6]; S.ASH = HUES[0][4]; S.GREY = P.stone[5]; S.DUST = P.stone[4]; S.DEEP = P.stone[3]; S.HIS = P.cloth[4]; S.HUE = { break: 1, letup: 2, betray: 3 }; S.DEEDS = ['break', 'letup', 'betray'];
  S.beat = function () { return M.floor((R.Engine.real || 0) * 7) % 3; };
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  function fl(x, y) { return G.flake[(y & 127) * N + (x & 127)] / 256; }
  function st(x, y) { return G.stroke[(y & 127) * N + (x & 127)] / 256; }
  function fi(x, y) { return G.fine[(y & 127) * N + (x & 127)] / 256; }
  function sm(v) { return v * v * (3 - 2 * v); }
  function big(x, y, s, k) { x /= s; y /= s; k = k || 9; var a = M.floor(x), b = M.floor(y), u = sm(x - a), v = sm(y - b); return (G.h(a, b, k) * (1 - u) + G.h(a + 1, b, k) * u) * (1 - v) + (G.h(a, b + 1, k) * (1 - u) + G.h(a + 1, b + 1, k) * u) * v; }
  S.fl = fl; S.st = st; S.big1 = big;
  // the dry brush: what a flat tone becomes when it is laid on by hand
  function brush(t, s, f) {
    switch (t) {
      case 6: return s < 0.1 ? 5 : f < 0.012 ? 3 : 6;
      case 5: return s > 0.84 ? 6 : s < 0.13 ? 4 : f < 0.02 ? 2 : 5;
      case 4: return s > 0.8 ? 5 : s < 0.2 ? 3 : 4;
      case 3: return s > 0.82 ? 4 : s < 0.26 ? 2 : 3;
      case 2: return s > 0.76 ? 3 : s < 0.24 ? 1 : 2;
      case 1: return s > 0.87 ? 2 : s < 0.28 ? 0 : 1;
      case 0: return s > 0.975 && f > 0.5 ? 1 : 0;
    }
    return t;
  }
  S.brush = brush;

  function Sheet(w, h, a) { this.w = w; this.h = h; this.a = a; this.cv = []; }
  Sheet.prototype.get = function (hue) {
    var c = this.cv[hue || 0], g, d, u, m, i, a = this.a; if (c) return c; c = this.cv[hue || 0] = document.createElement('canvas'); c.width = this.w; c.height = this.h; g = c.getContext('2d'); d = g.createImageData(this.w, this.h); u = new Uint32Array(d.data.buffer); m = (!hue && this.own || HUES[hue || 0]).map(abgr);
    for (i = 0; i < a.length; i++) if (a[i] >= 0) u[i] = m[a[i]]; g.putImageData(d, 0, 0); return c;
  };
  S.from = function (w, h, f) { var a = new Int8Array(w * h), x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) a[y * w + x] = f(x, y); return new Sheet(w, h, a); };

  Sheet.prototype.inked = function (name) { if (R.Grit.ink && name) this.own = R.Grit.ink(name); return this; };      // printed with an ink of its own (place7_grit_color.js)

  function Plate(w, h) { this.w = w; this.h = h; this.a = new Int8Array(w * h).fill(-1); }
  S.plate = function (w, h) { return new Plate(w, h); };
  Plate.prototype = {
    rect: function (x, y, w, h, t) { var i, j, x1 = M.min(this.w, M.round(x + w)), y1 = M.min(this.h, M.round(y + h)); for (j = M.max(0, M.round(y)); j < y1; j++) for (i = M.max(0, M.round(x)); i < x1; i++) this.a[j * this.w + i] = t; return this; },
    poly: function (q, t) {
      var n = q.length >> 1, y0 = 1e9, y1 = -1e9, i, j, y, k, xs, a, b; for (i = 0; i < n; i++) { y0 = M.min(y0, q[i * 2 + 1]); y1 = M.max(y1, q[i * 2 + 1]); }
      for (y = M.max(0, M.floor(y0)); y < M.min(this.h, M.ceil(y1)); y++) { xs = []; for (i = 0, j = n - 1; i < n; j = i++) { a = q[i * 2 + 1]; b = q[j * 2 + 1]; if (a <= y + 0.5 && b > y + 0.5 || b <= y + 0.5 && a > y + 0.5) xs.push(q[i * 2] + (y + 0.5 - a) / (b - a) * (q[j * 2] - q[i * 2])); } xs.sort(function (u, v) { return u - v; }); for (i = 0; i + 1 < xs.length; i += 2) this.rect(M.round(xs[i]), y, M.round(xs[i + 1]) - M.round(xs[i]), 1, t); }
      return this;
    },
    disc: function (cx, cy, r, t, ry) { var y, w; ry = ry || r; for (y = -M.ceil(ry); y <= ry; y++) { w = 1 - y * y / (ry * ry); if (w > 0) { w = M.sqrt(w) * r; this.rect(M.round(cx - w), M.round(cy + y), M.max(1, M.round(2 * w)), 1, t); } } return this; },
    line: function (x0, y0, x1, y1, t, th, th1) { var dx = x1 - x0, dy = y1 - y0, l = M.sqrt(dx * dx + dy * dy) || 1, n = M.ceil(l), i, q, a = th || 1, b = th1 === undefined ? a : th1; for (i = 0; i <= n; i++) { q = a + (b - a) * i / n; this.rect(x0 + dx * i / n - q / 2, y0 + dy * i / n - q / 2, M.max(1, q), M.max(1, q), t); } return this; },
    // a pointed window standing on y, half as wide as hw, its straight side s high
    arch: function (cx, y, hw, s, t, r) { var i, j, x, d; r = r || hw * 1.7; for (j = 0; j < s + r * 1.2; j++) for (i = -M.ceil(hw); i <= hw; i++) { x = M.abs(i); d = j < s ? hw - x : r - M.sqrt((x + r - hw) * (x + r - hw) + (j - s) * (j - s)); if (d > 0) this.rect(cx + i, y - 1 - j, 1, 1, t); } return this; },
    // v: which laying. o: { warp: how far a line wanders (1), dry: false for flat tones, sx: how much the strokes are drawn out, part: [x, y, w, h] only this piece of a large plate, without a seam to the next }
    ink: function (v, o) {
      o = o || {}; var w = this.w, h = this.h, a = this.a, U = o.part || [0, 0, w, h], x0 = U[0], y0 = U[1], x1 = M.min(w, x0 + U[2]), y1 = M.min(h, y0 + U[3]), n = x1 - x0, b = new Int8Array(n * (y1 - y0)), x, y, k = o.warp === undefined ? 1 : o.warp, X, Y, t, q = v * 37, z = o.seed || 0;
      for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) {
        X = M.round(x + (big(x + q, y + z, 5, 11) - 0.5) * 2.6 * k + (fl(x + q, y + z) - 0.5) * 1.7 * k); Y = M.round(y + (big(x + z, y + q, 5, 12) - 0.5) * 2.2 * k + (fi(x + z, y + q) - 0.5) * 1.1 * k); X = X < 0 ? 0 : X >= w ? w - 1 : X; Y = Y < 0 ? 0 : Y >= h ? h - 1 : Y;
        t = a[Y * w + X]; b[(y - y0) * n + x - x0] = t < 0 ? -1 : o.dry === false ? t : brush(t, st(x + v * 17 + z, y + v * 29), fl(x + v * 40 + z, y));
      }
      return new Sheet(n, y1 - y0, b);
    }
  };

  // Pieces are kept by their size, so ask with whole numbers that do not run through a hundred values.
  function keep(k, f) { var q = KEEP[k]; if (q) return q; if (++kept > 420) { KEEP = {}; kept = 0; } return (KEEP[k] = f()); }
  S.keep = keep;
  // A torn piece: how far the edge is eaten at a place of the outline
  function edge(x, y, w, h, id, deep) { var d = M.min(x - (big(y, id, 7) * deep + fi(id * 7, y) * deep * 0.5), w - 1 - x - (big(y, id + 5, 6) * deep + fi(id * 7 + 9, y) * deep * 0.5), y - (big(x, id + 9, 9) * deep * 0.8 + fi(x, id * 5) * deep * 0.45), h - 1 - y - (big(x, id + 14, 8) * deep * 0.8 + fi(x, id * 5 + 9) * deep * 0.45)); return d; }
  // Bone paper with torn sides. dark: burnt through, a thing that is spent
  S.paper = function (g, x, y, w, h, id, o) {
    o = o || {}; w = M.round(w); h = M.round(h); var kind = o.kind || 0;
    g.drawImage(keep('p' + w + ',' + h + ',' + id + ',' + kind + (o.deep || ''), function () {
      return S.from(w, h, function (X, Y) {
        var d = edge(X, Y, w, h, id, o.deep || 2.4), s = st(X + id * 23, Y * 2 + id * 31), f = fl(X + id * 41, Y + id * 13); if (d < 0) return -1;
        if (kind === 1) return d < 1 ? (f > 0.45 ? 2 : 1) : s > 0.93 ? 2 : s < 0.3 ? 0 : 1;                // burnt
        if (kind === 2) return d < 1 ? 5 : s > 0.97 ? 1 : 0;                                              // pressed: ink, with a bone hem
        if (kind === 3) return d < 1 ? 3 : s > 0.95 ? 2 : s < 0.5 ? 0 : 1;                                 // a dark scrap that can be pressed
        if (d < 1) return Y > h * 0.6 || X > w - 5 ? 3 : 4; if (d < 2.4 && f < 0.4) return 4;
        return s > 0.8 && d < 3 + big(X + id * 50, Y, 9) * 6 ? 4 : s < 0.3 ? 5 : 6;
      });
    }).get(0), M.round(x), M.round(y));
  };
  // A field of ink with a torn upper or lower side, over the whole width
  S.slab = function (g, y, h, up) {                                    // up: the torn side is on top, at y
    var v = S.beat(), c = keep('s' + v + (up ? 'u' : 'd'), function () { return S.from(180, 9, function (X, Y) { var q = 2.5 + big(X + v * 3, 3, 13) * 4 + (fi(X + v * 31, 5) - 0.5) * 3; if (!up) Y = 8 - Y; return Y > q ? 0 : Y > q - 1.2 && fl(X, v * 9) > 0.62 ? 2 : -1; }); }).get(0);
    R.D.rect(g, 0, up ? y : y, 180, h, S.INK); g.drawImage(c, 0, up ? y - 8 : y + h - 1);
  };
  // One stroke of a wide dry brush. tone 0..6 in the row hue. id: which stroke. v < 0: it stays still
  S.stroke = function (g, x, y, w, h, hue, tone, id, alive, solid) {
    var v = alive ? S.beat() : 0; w = M.round(w); h = M.round(h);
    g.drawImage(keep('b' + w + ',' + h + ',' + tone + ',' + id + ',' + v + (solid ? 's' : ''), function () {
      return S.from(w, h, function (X, Y) {
        var u = Y / M.max(1, h - 1), r = 1 - M.abs(u * 2 - 1), l = (1 - r) * 5 + big(Y, id, 2.2) * M.min(9, w * 0.08), e = (1 - r) * 7 + G.h(Y, id + v * 3, 61) * M.min(20, w * 0.16), z = solid ? 0 : X / w, s = G.h(Y, id, 62) * 0.75 + fl(X + v * 11, Y + id * 9) * 0.35;
        if (solid) { l = fi(id * 9, Y) * 3; e = fi(id * 9 + 40, Y) * 3; }
        if (X < l || X > w - 1 - e) return -1; if ((Y === 0 || Y === h - 1) && fi(X + id * 17 + v * 9, Y) < 0.55) return -1;
        if (z > 0.62 && s > 1.12 - (z - 0.62) * 0.9) return -1; return s > 0.88 && tone < 6 ? tone + 1 : s < 0.13 && tone > 0 ? tone - 1 : tone;
      });
    }).get(hue || 0), M.round(x), M.round(y));
  };

  // ------------------------------------------------------------------ brush letters: a few strokes each, in a box 1 x 1
  var L = { A: '0,1 .5,0 1,1|.2,.66 .8,.66', B: '0,0 0,1|0,.02 .8,.06 .82,.38 .05,.48|.05,.48 .98,.56 .95,.95 0,.98', C: '1,.14 .5,0 0,.3 0,.72 .45,1 1,.86', D: '0,0 0,1|0,.02 .65,.08 1,.4 .92,.75 .55,.96 0,.98', E: '1,.02 0,0 0,1 1,.98|0,.48 .8,.48', F: '1,.02 0,0 0,1|0,.48 .8,.48', G: '1,.14 .5,0 0,.3 0,.72 .45,1 1,.88 1,.55 .55,.55', H: '0,0 0,1|1,0 1,1|0,.5 1,.48', I: '.5,0 .5,1', J: '.9,0 .9,.75 .5,1 .05,.85', K: '0,0 0,1|1,0 .05,.56|.32,.42 1,1', L: '0,0 0,1 1,.98', M: '0,1 .08,0 .5,.62 .92,0 1,1', N: '0,1 0,0 1,1 1,0', O: '.5,0 .04,.25 0,.7 .45,1 .95,.78 1,.28 .5,0', P: '0,1 0,.02 .8,.05 1,.28 .8,.5 0,.54', Q: '.5,0 .04,.25 0,.7 .45,1 .95,.78 1,.28 .5,0|.6,.7 1,1.08', R: '0,1 0,.02 .8,.05 1,.27 .8,.48 0,.52|.42,.54 1,1', S: '.95,.12 .45,0 .05,.2 .2,.44 .8,.55 1,.78 .55,1 0,.88', T: '0,.02 1,0|.5,0 .5,1', U: '0,0 0,.75 .45,1 1,.75 1,0', V: '0,0 .5,1 1,0', W: '0,0 .22,1 .5,.36 .78,1 1,0', X: '0,0 1,1|1,0 0,1', Y: '0,0 .5,.5 1,0|.5,.5 .5,1', Z: '0,0 1,.02 0,.98 1,1',
    0: '.5,0 .04,.25 0,.7 .45,1 .95,.78 1,.28 .5,0', 1: '.2,.2 .6,0 .6,1', 2: '.02,.2 .5,0 .98,.25 .8,.55 0,1 1,.98', 3: '0,.08 .6,0 .95,.22 .4,.47 1,.7 .6,1 0,.9', 4: '.75,1 .75,0 0,.68 1,.68', 5: '.95,.02 .1,0 .05,.45 .7,.42 1,.7 .6,1 0,.92', 6: '.85,0 .2,.35 0,.75 .5,1 1,.75 .6,.5 .05,.66', 7: '0,.02 1,0 .35,1', 8: '.5,0 .05,.22 .95,.72 .5,1 .05,.74 .95,.24 .5,0', 9: '.95,.35 .4,.5 .02,.25 .5,0 .95,.25 .8,1', '+': '.5,.25 .5,.8|.05,.52 .95,.52', '-': '.1,.52 .9,.52', '.': '.4,.96 .5,1', ',': '.55,.92 .35,1.14', ':': '.45,.35 .5,.4|.45,.9 .5,.94', '!': '.5,0 .5,.66|.48,.95 .5,1', '?': '.05,.18 .5,0 .98,.22 .55,.5 .5,.68|.48,.95 .5,1', "'": '.5,0 .4,.2', '"': '.25,0 .2,.2|.75,0 .7,.2', '/': '1,0 0,1' }, SEG = {}, NAR = { I: 0.22, '.': 0.25, ',': 0.25, ':': 0.25, '!': 0.25, "'": 0.25, '"': 0.5, 1: 0.62, M: 1.32, W: 1.36, ' ': 0.55, '-': 0.8, '+': 0.9, E: 0.88, L: 0.86, F: 0.86, T: 1.02 };
  function segs(c) { if (SEG[c]) return SEG[c]; return (SEG[c] = (L[c] || '').split('|').filter(Boolean).map(function (s) { return s.split(' ').map(function (q) { return q.split(',').map(Number); }); })); }
  function cw(c, h) { return (NAR[c] || 1) * h * 0.5; }
  function gap(h) { return M.max(2, h * 0.27); }
  S.wide = function (s, h) { var w = 0, i; for (i = 0; i < s.length; i++) w += M.round(cw(s[i], h) + gap(h)); return w; };
  S.fit = function (s, h, w, min) { while (h > (min || 8) && S.wide(s, h) > w) h--; return h; };
  S.wrap = function (s, h, w) { var q = s.split(' '), o = [], l = '', i, t; for (i = 0; i < q.length; i++) { t = l ? l + ' ' + q[i] : q[i]; if (l && S.wide(t, h) > w) { o.push(l); l = q[i]; } else l = t; } if (l) o.push(l); return o; };
  // c: palette number of the ink, o: { align, dry: 0..1 how much of it is worn off, n: how many letters are there yet }
  S.big = function (g, s, x, y, h, c, o) {
    o = o || {}; var n = o.n, dry = o.dry === undefined ? (h > 15 ? 0.5 : 0) : o.dry, w = S.wide(s, h), k, i, px;
    k = keep('t' + h + ',' + c + ',' + dry + s, function () {
      var cv = document.createElement('canvas'), q = cv.getContext('2d'), pad = 4, th = M.max(0.95, h * 0.098), cx = pad, i, a, b, j, m, x, y, p, d, u, X, Y, e, Q, col = abgr(c), W, H, D; cv.width = W = w + pad * 2 + 4; cv.height = H = M.ceil(h * 1.2) + pad * 2; D = q.createImageData(W, H); Q = new Uint32Array(D.data.buffer);
      for (i = 0; i < s.length; i++) {
        a = segs(s[i]); b = cw(s[i], h); for (j = 0; j < a.length; j++) for (m = 0; m + 1 < a[j].length; m++) {
          p = a[j][m]; d = a[j][m + 1]; var x0 = cx + p[0] * b, y0 = pad + p[1] * h, x1 = cx + d[0] * b, y1 = pad + d[1] * h, lx = x1 - x0, ly = y1 - y0, l2 = lx * lx + ly * ly || 1;
          for (Y = M.floor(M.min(y0, y1) - th * 2); Y <= M.max(y0, y1) + th * 2; Y++) for (X = M.floor(M.min(x0, x1) - th * 2); X <= M.max(x0, x1) + th * 2; X++) {
            u = M.max(0, M.min(1, ((X - x0) * lx + (Y - y0) * ly) / l2)); x = X - x0 - lx * u; y = Y - y0 - ly * u; e = th * (1.08 - 0.3 * u) * (M.abs(ly) > M.abs(lx) ? 1 : 0.82); if (h > 15) e += (big(X + i * 9, Y, 4) - 0.5) * th * 0.5 + (fi(X, Y + i * 5) - 0.5) * 0.5;
            if (x * x + y * y > e * e || X < 0 || Y < 0 || X >= W || Y >= H) continue; if (dry && st(X * 2 + i * 13, Y * 2) < dry * 0.1 && u > 0.3) continue; Q[Y * W + X] = col;
          }
        }
        cx += M.round(b + gap(h));
      }
      q.putImageData(D, 0, 0); return cv;
    });
    x = M.round(o.align === 'center' ? x - (w - gap(h)) / 2 : o.align === 'right' ? x - w + gap(h) : x) - 4; y = M.round(y) - 4;
    if (n !== undefined && n < s.length) { if (n <= 0) return; for (px = 4, i = 0; i < n; i++) px += M.round(cw(s[i], h) + gap(h)); g.drawImage(k, 0, 0, M.max(1, px), k.height, x, y, M.max(1, px), k.height); } else g.drawImage(k, x, y);
  };

  // ink that runs into the paper: everything drawn after this stays inside a torn round shape. Between g.save() and g.restore()
  S.spread = function (g, x, y, r) { var i, a, q, b = S.beat(); g.beginPath(); for (i = 0; i <= 56; i++) { a = i / 56 * M.PI * 2; q = r * (0.78 + 0.36 * G.h(i % 56, 0, 21) + 0.05 * G.h(i % 56, b, 22)); g.lineTo(M.round(x + M.cos(a) * q), M.round(y + M.sin(a) * q)); } g.closePath(); g.clip(); };
  // a stain that has dried on paper: r its size, hue its colour
  S.stain = function (g, x, y, r, hue, id, u) {
    r = M.round(r); var w = r * 2 + 14, c = keep('o' + r + ',' + id, function () { return S.from(w, w, function (X, Y) { var dx = X - w / 2, dy = Y - w / 2, a = M.atan2(dy, dx), l = M.sqrt(dx * dx + dy * dy), q = r * (0.72 + big((M.cos(a) + 2) * 3, (M.sin(a) + 2) * 3 + id * 7, 1.1) * 0.5) + (fi(X + id * 9, Y) - 0.5) * 1.5, s = st(X + id * 31, Y), f = fl(X, Y + id * 23), i; if (l > q) { for (i = 0; i < 5; i++) { a = G.h(i, id, 71) * 6.28; u = r * (1.02 + G.h(i, id, 72) * 0.22); if (M.abs(dx - M.cos(a) * u) + M.abs(dy - M.sin(a) * u) < 1.4 + G.h(i, id, 73) * 1.6) return 3; } return -1; } return l > q - 1.5 ? 2 : s > 0.86 ? 4 : s < 0.16 || f < 0.05 ? 2 : 3; }); }).get(hue);
    if (u !== undefined && u < 1) { if (u <= 0) return; g.save(); S.spread(g, x, y, u * r * 1.5 + 1); g.drawImage(c, M.round(x - w / 2), M.round(y - w / 2)); g.restore(); } else g.drawImage(c, M.round(x - w / 2), M.round(y - w / 2));
  };

  // ------------------------------------------------------------------ the two of them, small
  // k ink, w worn cloth, l its light, b bone, r scarf, d scarf dark, g grey rim
  var MAP = { k: S.INK, w: P.wood[3], l: P.wood[5], m: P.wood[4], b: S.WHITE, r: P.cloth[4], d: P.cloth[2], g: P.steel[2], s: S.BONE };
  var YOU = ['...kkkk....', '..klwwwk...', '.klwwwwwk..', '.kwwkkkwk..', '.kwkkbbk...', '.kwwkkbk...', '..kwwwk....', '.kmwwwwk...', 'kmwwmwwwk..', 'kmwwwmwwks.', 'kwwwwwwmks.', 'kwwmwwwwk.s', 'kwwwmwwwk.s', '.kwwwwwk..s'], LEGS = [['..kwkwwk...', '..kk..kk...'], ['..kwwkwk...', '.kk....kk..'], ['...kwwk....', '...kkkk....'], ['..kwkkwk...', '..kk...kk..']];
  var HIM = ['....kkk....', '...kkkkk...', '..kbbbbk...', '..bkbbkk...', '..bbbbkk...', '..kbbbkk...', '.rrrrrrk...', 'rrdkkkkkk..', 'rd.kgkkkkk.', '.d.kgkkkkk.', '...kkgkkkk.', '..kkkgkkkk.', '..kkgkkkkkk', '..kkgkkkkkk', '..kkkkkkkk.', '...kk..kk..'];
  function sprite(id, rows) { return keep('f' + id, function () { var c = document.createElement('canvas'), g, i, j; c.width = 11; c.height = rows.length; g = c.getContext('2d'); for (j = 0; j < rows.length; j++) for (i = 0; i < rows[j].length; i++) if (MAP[rows[j][i]]) { g.fillStyle = R.Pal.hex[MAP[rows[j][i]]]; g.fillRect(i, j, 1, 1); } return c; }); }
  function put(g, c, x, y, back) { g.save(); g.translate(M.round(x), M.round(y) - c.height); if (back) g.scale(-1, 1); g.drawImage(c, -5, 0); g.restore(); }
  S.you = function (g, x, y, step, back) { var n = step === undefined ? 0 : step & 3; put(g, sprite('y' + n, YOU.concat(LEGS[n])), x, y - (n === 2 ? 1 : 0), back); };      // feet on y
  S.him = function (g, x, y, back) { put(g, sprite('h', HIM), x, y, back); };
  // the same two as they stand on the runner over the fight: 11 high, only what tells them apart
  var YOU1 = ['..kkk...', '.klwwk..', '.kwkbbk.', '.kwwbk..', '.kwwwk..', 'kmwwwk.s', 'kwwmwwss', 'kwwwwk.s', 'kwmwwk..', 'kwwwwk..'], LEG1 = ['.kk.kk..', '..kkk...'], HIM1 = ['...kkk..', '..bbbkk.', '..kbkbk.', '..bbbkk.', '.rrrrrrr', '.kkkkkrr', 's.kkkk.d', 'skkkkkk.', '.kkkkkk.', '.kkkkkk.', '..kk.kk.'];
  S.duel = function (g, a, b, y, step) { put(g, sprite('d' + (step & 1), YOU1.concat([LEG1[step & 1]])), a, y, false); put(g, sprite('dh', HIM1), b, y, false); };
  S.head = function (g, who, x, y) { put(g, who === 'p' ? sprite('hy', YOU.slice(0, 7)) : sprite('hh', HIM.slice(0, 8)), x, y, false); };

  // ------------------------------------------------------------------ the three blows as brushed signs, k: S G F, z: height
  S.sign = function (g, k, x, y, z, c) {
    g.drawImage(keep('i' + k + z + ',' + c, function () {
      var p = S.plate(z, z), q = z / 22, a; function l(x0, y0, x1, y1, t, u) { p.line(x0 * q, y0 * q, x1 * q, y1 * q, 0, t * q, u === undefined ? undefined : u * q); }
      if (k === 'S') { l(7, 15, 20, 1.5, 4.4, 1.2); l(2.5, 11, 10.5, 19, 2.8); l(1.5, 20.5, 6, 16, 3.4); }
      else if (k === 'G') { p.poly([2, 2, 20, 2, 20, 11, 16, 17, 11, 21, 6, 17, 2, 11].map(function (v) { return v * q; }), 0); a = q; p.poly([5, 5, 10, 5, 10, 17, 7.5, 14.5, 5, 10.5].map(function (v) { return v * a; }), -1); p.poly([12.4, 5, 17, 5, 17, 10.5, 14.7, 14.5, 12.4, 17].map(function (v) { return v * a; }), -1); }
      else { l(18, 2, 10, 4.5, 1.6, 4); l(10, 4.5, 6, 10, 4, 5); l(6, 10, 9, 16.5, 5, 4.2); l(9, 16.5, 18.5, 20, 4.2, 1.2); l(15, 10.5, 16, 11.5, 3); }
      var s = p.ink(1, { warp: z > 14 ? 0.55 : 0, dry: false, seed: k.charCodeAt(0) }), cv = document.createElement('canvas'), r = cv.getContext('2d'), i; cv.width = cv.height = z; r.fillStyle = R.Pal.hex[c]; for (i = 0; i < s.a.length; i++) if (s.a[i] >= 0) r.fillRect(i % z, i / z | 0, 1, 1); return cv;
    }), M.round(x), M.round(y));
  };
  // n of 2 blows still held: two cuts of a pen; a spent one is only a dot
  S.cuts = function (g, x, y, n, h, c, off, th) { var i, j, m = M.max(2, n), d = m > 2 ? M.max(3, th) : th + 3; if (m > 2) th = M.max(1, th - 2); for (i = 0; i < m; i++) { g.fillStyle = R.Pal.hex[i < n ? c : off]; if (i < n) for (j = 0; j < h; j++) g.fillRect(x + i * d + M.round((h - j) * 0.22), y + j, j === 0 || j === h - 1 ? M.max(1, th - 1) : th, 1); else g.fillRect(x + i * d, y + h - 2, th, 2); } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
