// SHOW ME MY RIVAL - what the Draught (room6_draught.js) and the Wake (room6_wake.js) share: R.Art.kit6c.
//
// Both rooms are drawn by "The classic pixel" (ART7.md): ONE PIXEL IS ONE GAME UNIT, flat tones out of R.Pal.R7, hard edges,
// nothing worked out by noise. Pictures are painted once in the colours they are seen in; the lens lights only the bodies.
// Numbers are game units: x is the world, y is measured from the floor, up is negative.
//
//   pic(x0, y0, x1, y1, f)              f(x, y) -> palette index or 0, whole units. -> { cv, x, y, w, h }
//   stamp(rows, key)                    a small picture written down: letters, and what colour each letter is
//   put(g, spr, cx, fy, parallax)       draws one; ground(...) draws a floor in which every row has its own parallax
//   box(g, x, y, w, h, c)               a flat piece straight onto the layer, on whole units
//   buf                                 one picture painted anew every frame: cloth, grass, what the wind carries
(function (R) {
  'use strict';
  var M = Math, P7 = R.Pal.R7, RGB = R.Pal.rgb, HEX = R.Pal.hex;
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sm(a, b, v) { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function half(v) { return M.round(v * 2) / 2; }
  function num(v) { return v > 0 || v < 0 ? +v : 0; }
  function h32(x, y, s) { var n = (M.imul(x | 0, 374761393) + M.imul(y | 0, 668265263) + M.imul(s | 0, 1442695041)) | 0; n = M.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; }
  function rnd(x, y, s) { return h32(x, y, s) / 4294967296; }
  function sheet(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; K.px += w * h; return c; }
  function pack(i) { var c = RGB[i]; return (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }

  function pic(x0, y0, x1, y1, f) {
    var w = x1 - x0, h = y1 - y0, c = sheet(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), U = new Uint32Array(id.data.buffer), x, y, i = 0, q;
    for (y = y0; y < y1; y++) for (x = x0; x < x1; x++, i++) { q = f(x, y); if (q) U[i] = pack(q); }
    g.putImageData(id, 0, 0); return { cv: c, x: x0, y: y0, w: w, h: h };
  }
  function stamp(rows, key) { return pic(0, 0, rows[0].length, rows.length, function (x, y) { return key[rows[y][x]] || 0; }); }
  function put(g, s, cx, fy, p, dx, dy) { g.drawImage(s.cv, half(s.x - cx * p + (dx || 0)), M.round(fy + s.y + (dy || 0)), s.w, s.h); }
  function box(g, x, y, w, h, c) { g.fillStyle = HEX[c]; g.fillRect(half(x), M.round(y), M.round(w), M.round(h)); }
  // a floor in one picture: a slanted copy gives every row its own parallax. eye = how far above the floor its lines meet
  function ground(g, s, cx, fy, eye) { g.save(); g.transform(1, 0, -cx / eye, 1, -cx, fy); g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.restore(); }
  // a flat disc in the colour of g.fillStyle, cut off below row y1 if given
  function disc(g, x, y, r, y1) { var i, w, p = -1, n = 0, b = y1 === undefined ? r : M.min(r, y1 - y); x = half(x); y = M.round(y); for (i = -r; i <= b; i++) { w = i >= b ? -1 : M.round(M.sqrt(r * r - (i + 0.5) * (i + 0.5))); if (w !== p) { if (p > 0) g.fillRect(x - p, y + i - n, p * 2, n); p = w; n = 0; } n++; } }
  // a line of points [x, y, x, y ...] read at x
  function along(p, x) { var i; if (x <= p[0]) return p[1]; for (i = 2; i < p.length; i += 2) if (x < p[i]) return p[i - 1] + (p[i + 1] - p[i - 1]) * (x - p[i - 2]) / (p[i] - p[i - 2]); return p[p.length - 1]; }
  // big slabs in few courses: 1 a joint, 0 a slab; u = how far from the middle its own middle lies
  var CUT = [-13, -6, 5, 22, 48], SL = { joint: false, u: 0, n: 0 };
  function slabs(x, y, eye, wide) { var s = 1 + (y + 0.5) / eye, u = (x + 0.5 - 90) / s, n = 0, a, i; while (n < CUT.length - 1 && y >= CUT[n + 1]) n++; a = u / wide + (n & 1) * 0.5; i = M.floor(a); SL.joint = y === CUT[n] || (a - i) * wide * s < 1; SL.u = (i + 0.5 - (n & 1) * 0.5) * wide; SL.n = n; return SL; }

  // ---------------------------------------------------------------- the picture that is new every frame, one pixel a unit
  var BW = 180, BH = 260, B = { U: null, cv: null, g: null, id: null, x0: BW, y0: BH, x1: -1, y1: -1, c: null };
  B.begin = function () { if (!B.cv) { B.cv = sheet(BW, BH); B.g = B.cv.getContext('2d'); B.id = B.g.createImageData(BW, BH); B.U = new Uint32Array(B.id.data.buffer); B.c = new Uint32Array(256); for (var i = 1; i < RGB.length; i++) B.c[i] = pack(i); } };
  B.dot = function (X, Y, c) { X = M.floor(X); Y = M.floor(Y); if (X < 0 || Y < 0 || X >= BW || Y >= BH) return; B.U[Y * BW + X] = c; if (X < B.x0) B.x0 = X; if (X > B.x1) B.x1 = X; if (Y < B.y0) B.y0 = Y; if (Y > B.y1) B.y1 = Y; };
  B.run = function (X, Y, n, c) { X = M.floor(X); Y = M.floor(Y); if (Y < 0 || Y >= BH) return; var e = M.min(BW, X + M.round(n)), o; if (X < 0) X = 0; if (e <= X) return; for (o = Y * BW + X; o < Y * BW + e; o++) B.U[o] = c; if (X < B.x0) B.x0 = X; if (e - 1 > B.x1) B.x1 = e - 1; if (Y < B.y0) B.y0 = Y; if (Y > B.y1) B.y1 = Y; };
  B.flush = function (g) {
    var w = B.x1 - B.x0 + 1, h = B.y1 - B.y0 + 1, y; if (w < 1 || h < 1) return;
    B.g.putImageData(B.id, 0, 0, B.x0, B.y0, w, h); g.drawImage(B.cv, B.x0, B.y0, w, h, B.x0, B.y0, w, h);
    for (y = B.y0; y <= B.y1; y++) B.U.fill(0, y * BW + B.x0, y * BW + B.x1 + 1); B.x0 = BW; B.y0 = BH; B.x1 = B.y1 = -1;
  };

  // ---------------------------------------------------------------- flames: 9 leans (0 upright .. 8 blown flat), 3 moments, 3 sizes. Three flat colours
  var FW = 22, FH = 18, FL = null;
  function flames() {
    var s, q, k, r, i, c, a, u, X, Y, len, t, im = R.Pix.make(FW * 27, FH * 3), col = [P7.ember[3], P7.gold[4], P7.bone[4]];
    for (s = 0; s < 3; s++) for (r = 0; r < 3; r++) for (q = 0; q < 9; q++) for (k = 0; k < 3; k++) {
      len = [4, 8, 12][s] + (k === 1 && !q ? 1 : 0); X = 5.5; Y = FH - 4.5;
      for (i = 0; i < len; i += 0.25) {
        t = i / len; a = M.min(1.5, q * 0.19 * (0.45 + t)) + (k === 2 ? 0.3 * t : 0);
        u = [1.1, 1.6, 2.2][s] * (t < 0.2 ? 0.7 + t * 1.5 : 1 - M.pow((t - 0.2) / 0.8, 1.5)) * [1, 0.66, 0.4][r]; if (r && (t < 0.08 * r || t > [1, 0.72, 0.5][r]) || r === 2 && !s) u = -1;
        for (c = -u; c <= u; c += 0.3) { im.d[(s * FH + M.floor(Y + c * M.sin(a))) * im.w + (q * 3 + k) * FW + M.floor(X + c * M.cos(a))] = col[r]; }
        X += M.sin(a) * 0.25; Y -= M.cos(a) * 0.25;
      }
    }
    FL = R.Pix.toCanvas(im);
  }
  // x, y = the wick's top in the picture; lean -1..1; still: does not move
  function flame(g, x, y, size, lean, t, i, still) {
    var q, k = still ? 0 : [0, 1, 0, 2][M.floor(t * 7 + i * 1.7) & 3], d = lean < 0; if (!FL) flames(); q = M.min(8, M.round(M.abs(lean) * 8)); x = half(x); y = M.round(y);
    if (!d) { g.drawImage(FL, (q * 3 + k) * FW, size * FH, FW, FH, x - 5, y - FH + 4, FW, FH); return; }
    g.save(); g.translate(x + 1, 0); g.scale(-1, 1); g.drawImage(FL, (q * 3 + k) * FW, size * FH, FW, FH, -5, y - FH + 4, FW, FH); g.restore();
  }

  // ---------------------------------------------------------------- a body the room draws itself: a = one of the stage's actors
  function frameOf(a) {
    var d = a.def, t = a.t, n = a.f1 - a.f0 + 1, F = R.Art.frameAt;
    if (a.seg > 0) return a.f0 + M.min(n - 1, M.floor(n * t / (a.seg * 1000)));
    if (t < d.total) return F(d, t);
    if (d.loopFrom && d.tail > 0) return F(d, d.total - d.tail + (t - d.total) % d.tail);
    return d.loop ? F(d, t % d.total) : d.n - 1;
  }
  var PO = { flip: false, alpha: 1, mask: undefined };
  function person(g, who, clip, f, x, y, flip, alpha, mask) { PO.flip = flip; PO.alpha = alpha === undefined ? 1 : alpha; PO.mask = mask || undefined; R.Art.fighter(g, who, clip, f, x, y, PO); }

  // A room is painted in steps, a few milliseconds each: all at once by prime(), or a step at a time by warm() -> true when done
  function painted(steps) { var i = 0; return { warm: function () { if (i < steps.length) steps[i++](); return i >= steps.length; }, prime: function () { if (typeof document === 'undefined') return; while (i < steps.length) steps[i++](); }, get ready() { return i >= steps.length; } }; }

  var K = { px: 0, cl: cl, sm: sm, mod: mod, half: half, num: num, h32: h32, rnd: rnd, sheet: sheet, pic: pic, stamp: stamp, put: put, box: box, ground: ground, disc: disc, along: along, slabs: slabs, buf: B, flame: flame, frameOf: frameOf, person: person, painted: painted };
  R.Art.ROOMS = R.Art.ROOMS || {}; R.Art.kit6c = K;
})(globalThis.RIVAL = globalThis.RIVAL || {});
