// SHOW ME MY RIVAL - what the Draught (room6_draught.js) and the Wake (room6_wake.js) share: R.Art.kit6c.
//
// Paint in fine pixels, two to a game unit, from reliefs: every built thing is a height for each pixel, lit once when it is
// baked. Numbers are game units; x is the world, y is measured from the floor, up is negative. The lens adds the lamps later,
// so things are baked shaped but dim, and only what must glow is painted bright.
//
//   lut([colours], n)                   a ramp of palette colours with steps in between
//   rel(x0, y0, x1, y1)                 an empty relief; form / slab / tube / ball / bar / cut write into it
//   bake(rel, light)                    -> { cv, x, y, w, h }    put(g, spr, cx, fy, parallax) draws it
//   buf                                 one picture of fine pixels painted anew every frame: cloth, grass, what the wind carries
(function (R) {
  'use strict';
  var M = Math, OUT = -999, P7 = R.Pal.R7, RGB = R.Pal.rgb, LAT = null;
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sm(a, b, v) { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function half(v) { return M.round(v * 2) / 2; }
  function num(v) { return v > 0 || v < 0 ? +v : 0; }
  function h32(x, y, s) { var n = (M.imul(x | 0, 374761393) + M.imul(y | 0, 668265263) + M.imul(s | 0, 1442695041)) | 0; n = M.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; }
  function rnd(x, y, s) { return h32(x, y, s) / 4294967296; }
  (function () { var i, s = 7919; LAT = new Float32Array(65536); for (i = 0; i < 65536; i++) { s = (M.imul(s, 1103515245) + 12345) | 0; LAT[i] = ((s >>> 8) & 0xffff) / 65535; } })();
  // smooth noise; per: repeats after that many cells in x
  function nz(x, y, per) {
    var i = M.floor(x), j = M.floor(y), u = x - i, v = y - j, r, a, b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    if (per) { i = mod(i, per); r = (i + 1) % per; } else { i &= 255; r = i + 1 & 255; } j &= 255;
    a = LAT[j << 8 | i]; a += (LAT[j << 8 | r] - a) * u; j = j + 1 & 255; b = LAT[j << 8 | i]; b += (LAT[j << 8 | r] - b) * u; return a + (b - a) * v;
  }
  function fb(x, y, n, per) { var v = 0, a = 0.5, t = 0; while (n--) { v += a * nz(x, y, per); t += a; a *= 0.5; x = x * 2 + (per ? 0 : 31.7); y = y * 2 + 11.3; if (per) per *= 2; } return v / t; }

  function lut(list, n) {
    var o = new Uint8Array(n * 3), i, f, k, a, b, c; o.n = n;
    for (i = 0; i < n; i++) { f = i / (n - 1) * (list.length - 1); k = M.min(list.length - 2, M.floor(f)); f -= k; a = RGB[list[k]]; b = RGB[list[k + 1]]; for (c = 0; c < 3; c++) o[i * 3 + c] = a[c] + (b[c] - a[c]) * f; }
    return o;
  }
  function sheet(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; K.px += w * h; return c; }
  // f(x, y, o) in pixels sets o[0..2] 0..255 and o[3] 0..1. d: pixels to a unit
  var O = new Float64Array(4);
  function paint(x0, y0, x1, y1, d, f) {
    var w = M.round((x1 - x0) * d), h = M.round((y1 - y0) * d), c = sheet(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), D = id.data, x, y, i = 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, i += 4) { O[3] = 1; f(x0 + (x + 0.5) / d, y0 + (y + 0.5) / d, O); if (O[3] > 0) { D[i] = O[0]; D[i + 1] = O[1]; D[i + 2] = O[2]; D[i + 3] = O[3] * 255; } }
    g.putImageData(id, 0, 0); return { cv: c, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function ink(o, L, v, gx, gy) { var i = M.round(cl(v) * (L.n - 1) + (LAT[(gx * 26 + gy * 114) & 65535] - 0.5) * 0.5) * 3; if (i < 0) i = 0; else if (i > L.n * 3 - 3) i = L.n * 3 - 3; o[0] = L[i]; o[1] = L[i + 1]; o[2] = L[i + 2]; }
  function blur(s, r) { var c, g; if (!s.cv.getContext('2d').filter) return s; c = sheet(s.cv.width, s.cv.height); g = c.getContext('2d'); g.filter = 'blur(' + r + 'px)'; g.drawImage(s.cv, 0, 0); s.cv = c; return s; }

  // ---------------------------------------------------------------- reliefs
  function rel(x0, y0, x1, y1) { var w = M.round((x1 - x0) * 2), h = M.round((y1 - y0) * 2), H = new Float32Array(w * h); H.fill(OUT); return { x0: x0, y0: y0, w: w, h: h, H: H, m: new Uint8Array(w * h) }; }
  // f(x, y) -> height, or OUT for nothing. how: 0 the higher one stays, 1 only where something is, 2 always (OUT erases)
  function form(r, x0, y0, x1, y1, mat, f, how) {
    var a = M.max(0, M.floor((x0 - r.x0) * 2)), b = M.min(r.w - 1, M.ceil((x1 - r.x0) * 2)), c = M.max(0, M.floor((y0 - r.y0) * 2)), d = M.min(r.h - 1, M.ceil((y1 - r.y0) * 2)), x, y, z, i;
    for (y = c; y <= d; y++) for (x = a; x <= b; x++) { i = y * r.w + x; if (how === 1 && r.H[i] === OUT) continue; z = f(x / 2 + r.x0 + 0.25, y / 2 + r.y0 + 0.25, r.H[i]); if (z === undefined) continue; if (how === 2 && z === OUT) { r.H[i] = OUT; r.m[i] = 0; } else if (z > OUT && (how || z > r.H[i])) { r.H[i] = z; r.m[i] = mat; } }
  }
  function slab(r, x, y, w, h, z, mat, edge) { edge = edge || 0; form(r, x, y, x + w, y + h, mat, function (X, Y) { if (X < x || X > x + w || Y < y || Y > y + h) return OUT; var d = M.min(X - x, x + w - X, Y - y, y + h - Y); return z - (edge && d < edge ? (edge - d) * 0.8 : 0); }); }
  function tube(r, x, y0, y1, a0, a1, z, mat) { form(r, x - M.max(a0, a1), y0, x + M.max(a0, a1), y1, mat, function (X, Y) { if (Y < y0 || Y > y1) return OUT; var a = a0 + (a1 - a0) * (Y - y0) / (y1 - y0 || 1), u = (X - x) / a; return u * u > 1 ? OUT : z + a * M.sqrt(1 - u * u); }); }
  function course(r, x0, x1, y, h, z, mat) { form(r, x0, y, x1, y + h, mat, function (X, Y) { if (X < x0 || X > x1 || Y < y || Y > y + h) return OUT; var u = (Y - y) / h * 2 - 1; return z + h * 0.7 * M.sqrt(1 - u * u); }); }
  function ball(r, x, y, a, b, z, mat) { form(r, x - a, y - b, x + a, y + b, mat, function (X, Y) { var u = (X - x) / a, v = (Y - y) / b, d = u * u + v * v; return d > 1 ? OUT : z + a * M.sqrt(1 - d); }); }
  function bar(r, x0, y0, x1, y1, w0, w1, z, mat) {
    var dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1, W = M.max(w0, w1);
    form(r, M.min(x0, x1) - W, M.min(y0, y1) - W, M.max(x0, x1) + W, M.max(y0, y1) + W, mat, function (X, Y) { var t = cl(((X - x0) * dx + (Y - y0) * dy) / q), d = M.sqrt(M.pow(X - x0 - dx * t, 2) + M.pow(Y - y0 - dy * t, 2)), w = w0 + (w1 - w0) * t; return d > w ? OUT : z + M.sqrt(w * w - d * d); });
  }
  // a pointed arch: < 0 inside, in units from its edge. y = where it stands, h = its height, w = its width
  function arch(X, Y, x, y, w, h) { var u = M.abs(X - x), k = y - h + w * 0.86; if (Y > y) return M.max(u - w / 2, Y - y); return Y >= k ? u - w / 2 : M.sqrt(M.pow(u + w / 2, 2) + M.pow(Y - k, 2)) - w; }

  // L: { luts: [by material], amb, up (light from above), dir: [x, y, z, k], pts: [x, y, reach, k, ...] (points of light, in the relief's units),
  //      tint: [r, g, b] of those points, haze(X, Y) 0..1, hazeC, vary, own(X, Y, m, z, o) -> true if it painted the pixel itself, ao }
  function bake(r, L) {
    var w = r.w, h = r.h, H = r.H, m = r.m, cv = sheet(w, h), g = cv.getContext('2d'), id = g.createImageData(w, h), D = id.data, x, y, i, j, k, z, a, b, nx, ny, nl, n, v, q, X, Y, dx, dy, d, p = L.pts || [], T = L.tint || [120, 64, 20], tk, lu, e, s, o = O, AO = [-3, -3, 3, -3, -3, 3, 3, 3, 0, -8, 0, 8, -8, 0, 8, 0];
    for (y = 0, i = 0; y < h; y++) for (x = 0; x < w; x++, i++) {
      if (!m[i]) continue; z = H[i]; X = x / 2 + r.x0; Y = y / 2 + r.y0; k = i * 4; o[3] = 1;
      if (!L.own || !L.own(X, Y, m[i], z, o)) {
        a = x ? H[i - 1] : z; b = x < w - 1 ? H[i + 1] : z; nx = M.max(-3, M.min(3, z - b)) - M.max(-3, M.min(3, z - a)); a = y ? H[i - w] : z; b = y < h - 1 ? H[i + w] : z; ny = M.max(-3, M.min(3, z - b)) - M.max(-3, M.min(3, z - a));
        nl = 1 / M.sqrt(nx * nx + ny * ny + 1.6); nx *= nl; ny *= nl; n = 1.26 * nl;
        v = L.amb + (L.up || 0) * (0.5 - 0.5 * ny); if (L.dir) v += L.dir[3] * M.max(0, nx * L.dir[0] + ny * L.dir[1] + n * L.dir[2]); tk = 0;
        for (j = 0; j < p.length; j += 4) { dx = p[j] - X; dy = p[j + 1] - Y; d = M.sqrt(dx * dx + dy * dy) + 0.01; e = cl(1 - d / p[j + 2]); if (e > 0) tk += e * e * p[j + 3] * M.max(0, (nx * dx + ny * dy) / d * 0.9 + n * 0.35); }
        v += tk * 0.35; s = 0; for (j = 0; j < 16; j += 2) { q = i + AO[j] + AO[j + 1] * w; dx = x + AO[j]; if (q >= 0 && q < H.length && dx >= 0 && dx < w) { a = H[q] - z; if (a > 0.4) s += M.min(4, a); } } v -= s * (L.ao || 0.012);
        v += (nz(X * 0.23, Y * 0.23) - 0.5) * (L.vary || 0.1) + (nz(X * 0.9, Y * 0.9) - 0.5) * (L.vary || 0.1) * 0.6;
        ink(o, L.luts[m[i]] || L.luts[1], v, x, y); o[0] += T[0] * tk; o[1] += T[1] * tk; o[2] += T[2] * tk;
      }
      if (L.haze && (e = L.haze(X, Y)) > 0) { o[0] += (L.hazeC[0] - o[0]) * e; o[1] += (L.hazeC[1] - o[1]) * e; o[2] += (L.hazeC[2] - o[2]) * e; }
      D[k] = o[0]; D[k + 1] = o[1]; D[k + 2] = o[2]; D[k + 3] = o[3] * 255;
    }
    g.putImageData(id, 0, 0); return { cv: cv, x: r.x0, y: r.y0, w: w / 2, h: h / 2 };
  }
  function put(g, s, cx, fy, p, dx, dy) { g.drawImage(s.cv, half(s.x - cx * p + (dx || 0)), half(fy + s.y + (dy || 0)), s.w, s.h); }
  // a floor in one picture: a slanted copy gives every row its own parallax. eye = how far above the floor its lines meet
  function ground(g, s, cx, fy, eye) { g.save(); g.transform(1, 0, -cx / eye, 1, -cx, fy); g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.restore(); }
  function glow(c, n, pow) { c = RGB[c]; return paint(0, 0, n, n, 1, function (x, y, o) { var r = M.sqrt(M.pow(x - n / 2, 2) + M.pow(y - n / 2, 2)) / (n / 2); o[3] = r < 1 ? M.pow(1 - r, pow) * (1 - r * r) : 0; o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; }); }
  function light(g, s, x, y, w, h, a) { if (a < 0.01) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = M.min(1, a); g.imageSmoothingEnabled = true; g.drawImage(s.cv, x - w / 2, y - h / 2, w, h); g.restore(); }

  // ---------------------------------------------------------------- the picture that is new every frame
  var BW = 360, BH = 520, B = { U: null, cv: null, g: null, id: null, x0: BW, y0: BH, x1: -1, y1: -1, c: null };
  function pack(i) { var c = RGB[i]; return (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }
  B.begin = function () { if (!B.cv) { B.cv = sheet(BW, BH); B.g = B.cv.getContext('2d'); B.id = B.g.createImageData(BW, BH); B.U = new Uint32Array(B.id.data.buffer); B.c = new Uint32Array(256); for (var i = 1; i < RGB.length; i++) B.c[i] = pack(i); } };
  B.dot = function (X, Y, c) { X |= 0; Y |= 0; if (X < 0 || Y < 0 || X >= BW || Y >= BH) return; B.U[Y * BW + X] = c; if (X < B.x0) B.x0 = X; if (X > B.x1) B.x1 = X; if (Y < B.y0) B.y0 = Y; if (Y > B.y1) B.y1 = Y; };
  B.run = function (X, Y, n, c) { X |= 0; Y |= 0; if (Y < 0 || Y >= BH) return; var e = M.min(BW, X + (n | 0)), o; if (X < 0) X = 0; if (e <= X) return; for (o = Y * BW + X; o < Y * BW + e; o++) B.U[o] = c; if (X < B.x0) B.x0 = X; if (e - 1 > B.x1) B.x1 = e - 1; if (Y < B.y0) B.y0 = Y; if (Y > B.y1) B.y1 = Y; };
  B.flush = function (g) {
    var w = B.x1 - B.x0 + 1, h = B.y1 - B.y0 + 1, y; if (w < 1 || h < 1) return;
    B.g.putImageData(B.id, 0, 0, B.x0, B.y0, w, h); g.drawImage(B.cv, B.x0, B.y0, w, h, B.x0 / 2, B.y0 / 2, w / 2, h / 2);
    for (y = B.y0; y <= B.y1; y++) B.U.fill(0, y * BW + B.x0, y * BW + B.x1 + 1); B.x0 = BW; B.y0 = BH; B.x1 = B.y1 = -1;
  };

  // ---------------------------------------------------------------- flames: 9 leans (0 upright .. 8 blown flat), 4 moments, 3 sizes, one sheet
  var FW = 40, FH = 34, FL = null, FC = null;
  function flames() {
    var s, q, k, x, y, i, len, w, t, a, u, X, Y, sx, c, im = R.Pix.make(FW * 36, FH * 3), E = P7.ember, Gd = P7.gold, col = [E[3], E[4], Gd[4], Gd[5]], r;
    for (s = 0; s < 3; s++) for (q = 0; q < 9; q++) for (k = 0; k < 4; k++) for (r = 0; r < 4; r++) {
      len = [9, 14, 20][s] * (0.9 + 0.1 * M.sin(k * 1.9)) * (1 + q * 0.05); w = [1.7, 2.5, 3.4][s]; X = 8; Y = FH - 6;
      for (i = 0; i < len; i += 0.5) {
        t = i / len; a = M.min(1.5, q * 0.19 * (0.35 + t)) + 0.28 * t * M.sin(t * 5 - k * M.PI / 2) * (0.5 + q * 0.09);
        u = w * M.pow(M.sin(M.PI * M.pow(1 - t * 0.97, 1.6) * 0.92 + 0.12), 0.8) * [1, 0.72, 0.46, 0.22][r]; if (r && t < 0.06 * r || t > [1, 0.84, 0.66, 0.46][r]) u = 0;
        if (u > 0) for (c = -u; c <= u; c += 0.45) { x = M.round(X + c * M.cos(a)); y = M.round(Y + c * M.sin(a)); if (x >= 0 && x < FW && y >= 0 && y < FH) im.d[(s * FH + y) * im.w + (q * 4 + k) * FW + x] = col[r]; }
        X += M.sin(a) * 0.5; Y -= M.cos(a) * 0.5;
      }
    }
    K.px += im.w * im.h; FL = R.Pix.toCanvas(im); FC = [];
  }
  // x, y = the wick's top in the picture; lean -1..1; still: does not move
  function flame(g, x, y, size, lean, t, i, still) {
    var q, k = still ? 0 : (M.floor(t * (8 + (i % 5) * 0.7) + i * 1.7) & 3), d = lean < 0; if (!FL) flames(); q = M.min(8, M.round(M.abs(lean) * 8)); x = half(x); y = half(y);
    if (!d) { g.drawImage(FL, (q * 4 + k) * FW, size * FH, FW, FH, x - 4, y - (FH - 6) / 2, FW / 2, FH / 2); return; }
    g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(FL, (q * 4 + k) * FW, size * FH, FW, FH, -4, y - (FH - 6) / 2, FW / 2, FH / 2); g.restore();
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

  var K = { px: 0, OUT: OUT, cl: cl, sm: sm, mod: mod, half: half, num: num, h32: h32, rnd: rnd, nz: nz, fb: fb, lut: lut, sheet: sheet, paint: paint, ink: ink, blur: blur, rel: rel, form: form, slab: slab, tube: tube, course: course, ball: ball, bar: bar, arch: arch, bake: bake, put: put, ground: ground, glow: glow, light: light, buf: B, flame: flame, frameOf: frameOf, person: person, painted: painted };
  R.Art.ROOMS = R.Art.ROOMS || {}; R.Art.kit6c = K;
})(globalThis.RIVAL = globalThis.RIVAL || {});
