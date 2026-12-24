// SHOW ME MY RIVAL - place 2 of the seventh fight (ART7.md): THE STORM. The broken roof of the cathedral, a drowned city far
// below, a sky that turns around one pale eye. Everything built is a relief (a height for every fine pixel), lit twice when
// it is baked: once by the eye of the storm, once by the bolt. Everything that moves is a sprite over that.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, flo = M.floor, min = M.min, max = M.max, PI = M.PI;
  var Z, P7, RGB, A = null, PXN = 0;
  var EX = 104, EY = -101, EP = 0.05;                     // the eye of the storm: world x, y above the floor, parallax
  var DEPTH = 74;                                         // the floor's vanishing line lies this far above it
  var HX = 90, HY = 18.5;                                 // the hole
  var WIND = -0.4;                                        // the rain goes this far sideways for one down

  // ---------------------------------------------------------------- noise from a table (many octaves, many pixels)
  var LAT = null;
  function lattice() { var i, s = 9127; LAT = new Float32Array(65536); for (i = 0; i < 65536; i++) { s = (M.imul(s, 1103515245) + 12345) | 0; LAT[i] = ((s >>> 8) & 0xffff) / 65535; } }
  function nz(x, y) {
    var i = flo(x), j = flo(y), u = x - i, v = y - j, a, b, c, d, r; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    i &= 255; r = i + 1 & 255; j &= 255; a = LAT[j << 8 | i]; b = LAT[j << 8 | r]; j = j + 1 & 255; c = LAT[j << 8 | i]; d = LAT[j << 8 | r];
    a += (b - a) * u; c += (d - c) * u; return a + (c - a) * v;
  }
  function fb(x, y, n) { var v = 0, a = 0.5, t = 0; while (n--) { v += a * nz(x, y); t += a; a *= 0.5; x = x * 2 + 31.7; y = y * 2 + 11.3; } return v / t; }
  // the same, repeating every `per` in x
  function nzp(x, y, per) { var i = flo(x), j = flo(y), u = x - i, v = y - j, a, b, c, d, r; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); i = ((i % per) + per) % per; r = (i + 1) % per; j &= 255; a = LAT[j << 8 | i]; b = LAT[j << 8 | r]; j = j + 1 & 255; c = LAT[j << 8 | i]; d = LAT[j << 8 | r]; a += (b - a) * u; c += (d - c) * u; return a + (c - a) * v; }
  function fbp(x, y, n, per) { var v = 0, a = 0.5, t = 0; while (n--) { v += a * nzp(x, y, per); t += a; a *= 0.5; x *= 2; per *= 2; y = y * 2 + 11.3; } return v / t; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sm(a, b, v) { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function half(v) { return M.round(v * 2) / 2; }

  // ---------------------------------------------------------------- colour: ramps of the palette, more steps in between
  function lut(list, n) {
    var o = new Uint8Array(n * 3), i, f, k, a, b, c;
    for (i = 0; i < n; i++) { f = i / (n - 1) * (list.length - 1); k = min(list.length - 2, flo(f)); f -= k; a = RGB[list[k]] || list[k]; b = RGB[list[k + 1]] || list[k + 1]; for (c = 0; c < 3; c++) o[i * 3 + c] = a[c] + (b[c] - a[c]) * f; }
    o.n = n; return o;
  }
  function mixc(a, b, t) { a = RGB[a] || a; b = RGB[b] || b; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function sheet(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; PXN += w * h; return c; }
  // paint(w, h, f): f(x, y, out) sets out[0..3] (rgb, alpha 0..1)
  function paint(w, h, f) {
    var c = sheet(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data, o = new Float64Array(4), x, y, i = 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, i += 4) { o[3] = 0; f(x, y, o); if (o[3] > 0) { d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; d[i + 3] = o[3] * 255; } }
    g.putImageData(id, 0, 0); return c;
  }
  function soft(cv, r) { var c = sheet(cv.width, cv.height), g = c.getContext('2d'); g.filter = 'blur(' + r + 'px)'; g.drawImage(cv, 0, 0); if (!g.filter) return cv; return c; }

  // ================================================================ reliefs. All numbers in units, y < 0 above the floor.
  var STONE = 1, COPPER = 2, IRON = 3, GLASS = 4, SLATE = 5, LEAD = 6, FIRE = 7, WOOD = 8, OUT = -999;
  function rel(p, x0, x1, y0, y1) { var w = (x1 - x0) * 2, h = (y1 - y0) * 2, H = new Float32Array(w * h); H.fill(OUT); return { p: p, x0: x0, y0: y0, w: w, h: h, H: H, m: new Uint8Array(w * h) }; }
  // f(ux, uy) -> height or OUT, in a box; put where higher (cut = 1: always)
  function form(r, x0, y0, x1, y1, mat, f, cut) {
    var a = max(0, flo((x0 - r.x0) * 2)), b = min(r.w - 1, M.ceil((x1 - r.x0) * 2)), c = max(0, flo((y0 - r.y0) * 2)), d = min(r.h - 1, M.ceil((y1 - r.y0) * 2)), x, y, z, i;
    for (y = c; y <= d; y++) for (x = a; x <= b; x++) { z = f(x / 2 + r.x0 + 0.25, y / 2 + r.y0 + 0.25); i = y * r.w + x; if (z > OUT && (cut ? r.H[i] > OUT : z > r.H[i])) { r.H[i] = z; r.m[i] = mat; } }
  }
  function slab(r, x, y, w, h, z, mat, round) { form(r, x, y, x + w, y + h, mat, function (X, Y) { if (X < x || X > x + w || Y < y || Y > y + h) return OUT; var u = (X - x) / w * 2 - 1; return z + (round ? round * sqrt(max(0, 1 - u * u)) : 0); }); }
  // a moulding: a half-round course that stands out over the wall
  function course(r, x, y, w, h, z, mat) { form(r, x, y, x + w, y + h, mat || STONE, function (X, Y) { if (X < x || X > x + w || Y < y || Y > y + h) return OUT; var u = (Y - y) / h * 2 - 1; return z + h * sqrt(max(0, 1 - u * u)); }); }
  // eight-sided taper: a spire, a pinnacle, a turret
  function taper(r, x, y0, w0, y1, w1, z, mat, bend) {
    var W = max(w0, w1); form(r, x - W, y0, x + W, y1, mat, function (X, Y) { if (Y < y0 || Y > y1) return OUT; var t = (Y - y0) / (y1 - y0), w = w0 + (w1 - w0) * t, u = (X - x - (bend ? bend * (1 - t) * (1 - t) : 0)) / w, a = abs(u); if (a > 1) return OUT; return z + w * (a < 0.42 ? 1 : 1 - (a - 0.42) * 1.25); });
  }
  function bar(r, x0, y0, x1, y1, w0, w1, z, mat) {
    var dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1, W = max(w0, w1);
    form(r, min(x0, x1) - W, min(y0, y1) - W, max(x0, x1) + W, max(y0, y1) + W, mat, function (X, Y) { var t = cl(((X - x0) * dx + (Y - y0) * dy) / q), d = M.hypot(X - x0 - dx * t, Y - y0 - dy * t), w = w0 + (w1 - w0) * t; return d > w ? OUT : z + sqrt(w * w - d * d); });
  }
  function ball(r, x, y, a, z, mat, b) { b = b || a; form(r, x - a, y - b, x + a, y + b, mat, function (X, Y) { var u = (X - x) / a, v = (Y - y) / b, d = u * u + v * v; return d > 1 ? OUT : z + a * sqrt(1 - d); }); }
  function hoop(r, x, y, a, w, z, mat, a0, a1) {
    form(r, x - a - w, y - a - w, x + a + w, y + a + w, mat, function (X, Y) { var d = abs(M.hypot(X - x, Y - y) - a), g; if (d > w) return OUT; if (a0 !== undefined) { g = mod(M.atan2(Y - y, X - x) - a0, 2 * PI); if (g > a1 - a0) return OUT; } return z + sqrt(w * w - d * d); });
  }
  function inside(q, X, Y) { var n = q.length, i, j, c = false; for (i = 0, j = n - 2; i < n; j = i, i += 2) if ((q[i + 1] > Y) !== (q[j + 1] > Y) && X < (q[j] - q[i]) * (Y - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) c = !c; return c; }
  function at(q, x, y, s, sy) { var o = [], i; for (i = 0; i < q.length; i += 2) o.push(x + q[i] * s, y + q[i + 1] * (sy || abs(s))); return o; }
  // a cut-out blown up like a cushion: height grows with the distance from its edge
  function cushion(r, q, z, puff, mat) {
    var a = 1e9, b = -1e9, c = 1e9, d = -1e9, i, w, h, D, x, y, k, v;
    for (i = 0; i < q.length; i += 2) { a = min(a, q[i]); b = max(b, q[i]); c = min(c, q[i + 1]); d = max(d, q[i + 1]); }
    a = flo(a * 2) / 2 - 1; c = flo(c * 2) / 2 - 1; w = M.ceil((b - a) * 2) + 3; h = M.ceil((d - c) * 2) + 3; D = new Float32Array(w * h);
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) if (inside(q, a + x / 2 + 0.25, c + y / 2 + 0.25)) { k = y * w + x; D[k] = min(D[k - 1] + 1, D[k - w] + 1, D[k - w - 1] + 1.4, D[k - w + 1] + 1.4); }
    for (y = h - 2; y > 0; y--) for (x = w - 2; x > 0; x--) { k = y * w + x; if (D[k]) D[k] = min(D[k], D[k + 1] + 1, D[k + w] + 1, D[k + w + 1] + 1.4, D[k + w - 1] + 1.4); }
    form(r, a, c, a + w / 2 - 0.5, c + h / 2 - 0.5, mat, function (X, Y) { var v = D[flo((Y - c) * 2) * w + flo((X - a) * 2)]; return v ? z + puff * sqrt(v) : OUT; });
  }
  // a pointed window cut into the wall, with its moulding
  function lancet(r, x, y, w, h, z, mat, frame) {
    function in_(X, Y, g) { var u = abs(X - x), W = w / 2 + g, k = y - h + w * 0.86; if (Y > y + (g ? 0.5 : 0)) return false; if (Y >= k) return u <= W; return M.hypot(u + w / 2, Y - k) <= w + g; }
    if (frame) form(r, x - w, y - h - 2, x + w, y + 1, STONE, function (X, Y) { return in_(X, Y, frame) && !in_(X, Y, 0) ? z + frame * 1.3 : OUT; }, 1);
    form(r, x - w / 2, y - h - 1, x + w / 2, y, mat, function (X, Y) { return in_(X, Y, 0) ? z - 3 : OUT; }, 1);
  }
  function crockets(r, x0, y0, x1, y1, n, s, z, mat) { var i, t; for (i = 1; i <= n; i++) { t = i / (n + 0.6); ball(r, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, s * (0.55 + 0.6 * t), z, mat, s * (0.5 + 0.4 * t)); } }
  function finial(r, x, y, s, z, cross) {
    ball(r, x, y - 0.8 * s, 1.1 * s, z, IRON, 0.8 * s); bar(r, x, y, x, y - 6 * s, 0.35 * s, 0.25 * s, z, IRON);
    if (cross) { bar(r, x - 1.9 * s, y - 4 * s, x + 1.9 * s, y - 4 * s, 0.35 * s, 0.35 * s, z, IRON); ball(r, x - 2 * s, y - 4 * s, 0.6 * s, z, IRON); ball(r, x + 2 * s, y - 4 * s, 0.6 * s, z, IRON); ball(r, x, y - 6.2 * s, 0.6 * s, z, IRON); }
  }
  function pinnacle(r, x, yb, yt, w, z, mat) {
    var h = yb - yt, ys = yt + h * 0.52; slab(r, x - w * 0.8, ys, w * 1.6, yb - ys, z, STONE, w * 0.35); lancet(r, x, yb - h * 0.1, w * 0.62, h * 0.28, z + w * 0.3, IRON, 0.5);
    course(r, x - w * 1.05, ys - 0.6, w * 2.1, 1.6, z + w * 0.3); course(r, x - w, yb - 1.4, w * 2, 1.6, z + w * 0.3);
    taper(r, x, yt, 0.3, ys, w * 0.92, z, mat || STONE); crockets(r, x, yt, x - w * 0.95, ys, 5, w * 0.24, z, mat || STONE); crockets(r, x, yt, x + w * 0.95, ys, 5, w * 0.24, z, mat || STONE); finial(r, x, yt, w * 0.2, z + 0.5);
  }
  // a flying buttress: a straight rake over a quarter of an arch; cutAt 0..1 = it breaks off there
  function flyer(r, x0, y0, x1, y1, th, drop, z, cutAt) {
    var L = x1 - x0, a = min(x0, x1), b = max(x0, x1); cutAt = cutAt || 1;
    form(r, a, min(y0, y1) - 2, b, max(y0, y1) + drop + th, STONE, function (X, Y) {
      var t = (X - x0) / L, top = y0 + (y1 - y0) * t, bot = top + th + drop * (1 - sqrt(max(0, 1 - t * t))), c = cutAt - 0.1 * nz(Y * 0.55, 3) - 0.03 * nz(Y * 2, 8); if (t < 0 || t > 1 || t > c || Y < top || Y > bot) return OUT;
      return z + (Y < top + 1.3 ? 1.7 : bot - Y < 1.1 ? 1.1 : 0);
    });
  }
  function erase(r, x0, y0, x1, y1, f) { form(r, x0, y0, x1, y1, 0, function (X, Y) { var i; if (f(X, Y)) { i = flo((Y - r.y0) * 2) * r.w + flo((X - r.x0) * 2); r.H[i] = OUT; r.m[i] = 0; } return OUT; }); }

  // Stone has courses, copper has seams, everything has weather.
  function weather(r, amp, joint) {
    var x, y, i, m, X, Y, row, c, h;
    for (y = 0, i = 0; y < r.h; y++) for (x = 0; x < r.w; x++, i++) {
      m = r.m[i]; if (!m || m === GLASS || m === FIRE) continue; X = x + r.x0 * 2; Y = y + r.y0 * 2; h = 0;
      if (m === STONE && joint) { row = flo(Y / 7); c = flo((X + (row & 1) * 7 + LAT[row & 255] * 5) / 15); if (mod(Y, 7) < 1 && nz(X * 0.09, row * 1.7) > 0.4) h -= joint; else if (mod(X + (row & 1) * 7 + LAT[row & 255] * 5, 15) < 1 && LAT[(c & 255) | (row & 255) << 8] > 0.45) h -= joint; h += (LAT[(c * 7 & 255) | (row * 3 & 255) << 8] - 0.5) * 0.5; }
      if (m === COPPER && mod(Y + X * 0.15, 9) < 1) h -= 0.35;
      r.H[i] += h + (nz(X * 0.13, Y * 0.13) * 0.65 + nz(X * 0.37, Y * 0.37) * 0.35 - 0.5) * amp;
    }
  }
  // Light a relief. L = { x, y (the light, in the relief's own units), key, fill, amb, col, z, warm: [x, y, r, s], haze: f(X, Y) 0..1, hazeC, luts, glow(X, Y, m, o) }
  function shade(r, L, L2) {
    var w = r.w, h = r.h, H = r.H, m = r.m, B = r.B, T, x, y, i, j, s, c, n, q, z, zl, zr, zu, zd, nx, ny, nl, X, Y, dx, dy, d, v, lu, k, wm, hz, o = new Float64Array(3), hw = w >> 1, hh = h >> 1, S, al, nr;
    // how deep a pixel lies in its surroundings
    if (!B) { B = r.B = new Float32Array(hw * hh); T = new Float32Array(hw * hh); S = new Float32Array(hw); r.V = new Float32Array(hw * hh); for (y = 0, i = 0; y < hh; y++) for (x = 0; x < hw; x++, i++) { j = m[(y * w + x) * 2]; if (j) { X = x + r.x0; Y = y + r.y0; r.V[i] = nz(X * 0.13, Y * 0.07) - 0.5 - (j === STONE || j === COPPER ? sm(0.56, 0.8, nz(X * 0.8, Y * 0.045)) * 0.6 : 0); } }
      if (!L.flat) { for (y = 0; y < hh; y++) { s = 0; j = y * hw; for (x = -4; x < hw; x++) { if (x + 3 < hw) { q = H[(y * w + x + 3) * 2]; s += q > OUT ? q : -6; } if (x > 3) { q = H[(y * w + x - 4) * 2]; s -= q > OUT ? q : -6; } if (x >= 0) T[j + x] = s; } }
        for (y = 0; y < hh; y++) { j = y * hw; for (x = 0; x < hw; x++) { S[x] += (y + 3 < hh ? T[j + 3 * hw + x] : 0) - (y > 3 ? T[j - 4 * hw + x] : 0); if (!y) S[x] += T[x] + T[hw + x] + T[2 * hw + x]; B[j + x] = S[x] / 49; } } } }
    var cv = sheet(w, h), g = cv.getContext('2d'), id = g.createImageData(w, h), D = id.data, D1 = D, V = r.V, LS = L2 ? [L, L2] : [L], np = LS.length, pp, b, cv2, g2, id2, D2, hz1, hz2, W, em = RGB[P7.ember[3]], em2 = RGB[P7.ember[2]];
    if (L2) { cv2 = sheet(w, h); g2 = cv2.getContext('2d'); id2 = g2.createImageData(w, h); D2 = id2.data; }
    for (y = 0, i = 0; y < h; y++) for (Y = y / 2 + r.y0, hz1 = L.haze ? L.haze(0, Y) : 0, hz2 = L2 ? L2.haze(0, Y) : 0, al = L.fade ? 255 * (1 - sm(L.fade[0], L.fade[1], Y)) : 255, x = 0; x < w; x++, i++) {
      c = m[i]; if (!c) continue; z = H[i]; X = x / 2 + r.x0; L = LS[0]; k = i * 4;
      if ((c === GLASS || c === FIRE) && L.glow && L.glow(X, Y, c, o, z)) { D[k] = o[0]; D[k + 1] = o[1]; D[k + 2] = o[2]; D[k + 3] = 255; if (D2) { D2[k] = o[0]; D2[k + 1] = o[1]; D2[k + 2] = o[2]; D2[k + 3] = 255; } continue; }
      zl = x ? H[i - 1] : z; zr = x < w - 1 ? H[i + 1] : z; zu = y ? H[i - w] : z; zd = y < h - 1 ? H[i + w] : z;
      nx = max(-4, min(4, z - zr)) - max(-4, min(4, z - zl)); ny = max(-4, min(4, z - zd)) - max(-4, min(4, z - zu)); nl = 1 / sqrt(nx * nx + ny * ny + 1.7); nx *= nl; ny *= nl; n = 1.3 * nl; b = (y >> 1) * hw + (x >> 1);
      for (pp = 0; pp < np; pp++) {
      L = LS[pp]; hz = pp ? hz2 : hz1; D = pp ? D2 : D1; nr = L.near; W = L.warm; dx = L.x - X; dy = L.y - Y; d = 1 / sqrt(dx * dx + dy * dy + 1); dx *= d; dy *= d;
      v = L.amb + L.fill * (0.5 - 0.5 * ny) * (0.6 + 0.4 * n) + L.key * max(0, nx * dx + ny * dy + L.z * n) * (L.fall ? cl(1.15 - 1 / (d * L.fall)) : 1);
      if (!L.flat) v *= max(0.35, min(1.12, 1 + (z - B[b]) * 0.075));
      v += V[b] * L.vary; if (nr) v += nr[0] * n * cl(1 - 1 / d / nr[1]);
      lu = L.luts[c] || L.luts[1]; q = cl(v) * (lu.n - 1) + (LAT[(x * 13 + y * 57) & 65535] - 0.5) * 0.7; q = (q < 0 ? 0 : q > lu.n - 1 ? lu.n - 1 : M.round(q)) * 3;
      o[0] = lu[q] + (L.hazeC[0] - lu[q]) * hz; o[1] = lu[q + 1] + (L.hazeC[1] - lu[q + 1]) * hz; o[2] = lu[q + 2] + (L.hazeC[2] - lu[q + 2]) * hz;
      for (wm = 0, j = 0; W && j < W.length; j += 4) { dx = W[j] - X; dy = W[j + 1] - Y; d = sqrt(dx * dx + dy * dy) + 0.01; wm = cl(1 - d / W[j + 2]); if (wm > 0) { wm = wm * wm * W[j + 3] * max(0, 0.25 * n + (nx * dx + ny * dy) / d); o[0] += em[0] * wm; o[1] += (em2[1] + em[1]) * 0.5 * wm; o[2] += em2[2] * wm; } }
      D[k] = o[0]; D[k + 1] = o[1]; D[k + 2] = o[2]; D[k + 3] = al;
      } D = D1;
    }
    g.putImageData(id, 0, 0); if (L2) { g2.putImageData(id2, 0, 0); return [cv, cv2]; } return cv;
  }
  function spr(cv, x0, y0, p) { return { cv: cv, x: x0, y: y0, p: p, w: cv.width / 2, h: cv.height / 2 }; }
  function put(g, s, cx, fy, dx, dy) { g.drawImage(s.cv, half(s.x - cx * s.p + (dx || 0)), fy + s.y + (dy || 0), s.w, s.h); }

  // ================================================================ the sky
  // Seen from below, as a wheel: painted flat and round, drawn squashed and turning.
  var SKYR = 200;
  function wheelSky(rag) {
    var N = rag ? 270 : 350, U = 2 * SKYR / N, D = new Float32Array(N * N), x, y, X, Y, r, a, c, s, i, sk = lut([P7.night[0], P7.night[1], P7.night[2], P7.steel[1], P7.night[4], P7.steel[2], P7.steel[3], P7.steel[4]], 44), ey = lut([P7.teal[0], P7.teal[1], P7.teal[2], P7.steel[2], P7.patina[3], P7.steel[4], P7.steel[5]], 44), w1, w2;
    for (y = 0, i = 0; y < N; y++) for (x = 0; x < N; x++, i++) {
      X = (x - N / 2 + 0.5) * U; Y = (y - N / 2 + 0.5) * U; r = sqrt(X * X + Y * Y); if (r > SKYR) continue;
      // long bands wound around the eye, and heaps of cloud that keep more of their own shape
      a = (rag ? 2 : 1.75) * M.log(r + 14); c = cos(a); s = sin(a); a = X * c - Y * s; s = X * s + Y * c; c = a; w1 = nz(c * 0.02 + 7, s * 0.02 + 3) * 2.2; w2 = nz(c * 0.02 + 70, s * 0.02 + 33) * 2.2;
      D[i] = fb(c * 0.022 + w1 + (rag ? 50 : 0), s * 0.022 + w2, 3) * 0.62;
      a = 0.75 * M.log(r + 14); c = cos(a); s = sin(a); a = X * c - Y * s; s = X * s + Y * c; c = a * 0.062 + w1; s = s * 0.062 + w2;
      D[i] += (1 - abs(2 * nz(c, s) - 1)) * 0.2 + (1 - abs(2 * nz(c * 2.1 + 9, s * 2.1) - 1)) * 0.115 + nz(c * 4.7, s * 4.7) * 0.075;
    }
    return paint(N, N, function (x, y, o) {
      var i = y * N + x, d = D[i], l, v, q, k, j, e, r, X, Y; X = (x - N / 2 + 0.5) * U; Y = (y - N / 2 + 0.5) * U; r = sqrt(X * X + Y * Y); if (r > SKYR) return;
      k = min(3.4, r * 0.4) / (r + 0.01) / U; j = D[M.round(y - Y * k) * N + M.round(x - X * k)]; l = (d - j) * 4.2;                       // the side that faces the eye is lit
      k = min(12, r * 0.4) / (r + 0.01) / U; j = D[M.round(y - Y * k) * N + M.round(x - X * k)]; l += (d - j) * 2.6;
      e = r * (0.45 + 1.05 * d);
      if (rag) { o[3] = sm(0.52, 0.64, d) * sm(18, 44, e) * sm(SKYR, SKYR - 30, r) * 0.94; if (o[3] <= 0) return; v = 0.07 + 0.5 * sm(170, 10, r) * cl(0.3 + l) * sm(1.0, 0.55, d); }
      else { o[3] = 1; v = 0.12 + 0.4 * M.exp(-e / 40) + (0.12 + 0.42 * M.exp(-e / 90)) * l * sm(2, 16, e); v += 0.24 * sm(22, 3, e); }
      q = M.round(cl(v) * 43 + (LAT[i * 31 & 65535] - 0.5) * 0.5); q = max(0, min(43, q)) * 3; k = rag ? 0.35 * sm(100, 20, r) : 0.7 * sm(100, 10, e);
      o[0] = sk[q] + (ey[q] - sk[q]) * k; o[1] = sk[q + 1] + (ey[q + 1] - sk[q + 1]) * k; o[2] = sk[q + 2] + (ey[q + 2] - sk[q + 2]) * k;
    });
  }
  // towers of cloud along the horizon, lit from the eye above; a ribbon that repeats
  var BW = 320;
  function bank(seed, h, n, big, ramp) {
    var w = BW * 2, H = h * 2, lu = lut(ramp, 26), D = new Float32Array(w * H), i, j, x, y, X, Y, r, e, t, a, z, q, N = 0;
    D.fill(-1);
    function heap(cx, cy, r, z0) { var x, y, d, z, yy, i; for (y = max(0, flo(cy - r)); y < min(H, cy + r); y++) for (x = flo(cx - r); x <= cx + r; x++) { d = (x - cx) * (x - cx) + (y - cy) * (y - cy); if (d >= r * r) continue; z = z0 + sqrt(r * r - d) * 0.8; i = y * w + mod(x, w); if (z > D[i]) D[i] = z; } }
    // towers of round heads: small ones above and behind, large ones below and in front
    for (i = 0; i < n; i++) {
      X = rnd(i, seed) * w; t = 0.12 + 0.62 * nzp(X / w * 5, seed + 3, 5) + 0.12 * rnd(i, seed + 2); a = (0.5 + rnd(i, seed + 1)) * big; e = 16;
      for (j = 0; j < e; j++) { q = j / e; r = a * (0.24 + 0.75 * q) * (0.6 + 0.6 * rnd(N, seed + 4)); Y = H * (1 - t * 0.9) + q * H * 0.6; heap(X + (rnd(N, seed + 5) - 0.5) * a * (0.5 + 3.4 * q), Y, r, q * 34 + rnd(N++, seed + 6) * 6); }
    }
    return paint(w, H, function (x, y, o) {
      var i, z, l, nx, ny, xx = mod(M.round(x + (nzp(x / w * 90, y * 0.14, 90) - 0.5) * 9), w), yy = max(0, min(H - 3, M.round(y + (nzp(x / w * 90 + 20, y * 0.14 + 9, 90) - 0.5) * 9))); i = yy * w; z = D[i + xx]; if (z < 0) return;
      nx = max(-6, min(6, z - D[i + (xx + 2) % w])); ny = max(-6, min(6, z - D[max(0, yy - 2) * w + xx])); l = 0.2 + 0.085 * ny * 0.75 + 0.03 * nx + (nzp(x / w * 60, y * 0.1, 60) - 0.5) * 0.1; l = l * sm(H * 1.05, H * 0.2, y) + 0.06;
      o[3] = sm(H, H * 0.62, y); q = M.round(cl(l) * 25) * 3; o[0] = lu[q]; o[1] = lu[q + 1]; o[2] = lu[q + 2];
    });
  }
  // a cloud with a fire of light inside, laid over the dark ones
  function burst(seed) {
    var c1 = RGB[P7.night[5]], c2 = RGB[P7.steel[5]], c0 = RGB[P7.violet[2]];
    return paint(150, 100, function (x, y, o) {
      var u = (x - 75) / 75, v = (y - 50) / 50, d = fb(x * 0.045 + seed * 9, y * 0.06 + seed, 5), r = sqrt(u * u + v * v) + (d - 0.5) * 1.1, a = sm(1, 0.1, r) * sm(1, 0.8, sqrt(u * u + v * v)), e = fb(x * 0.045 + seed * 9 + 0.2, y * 0.06 + seed - 0.3, 5);
      if (a <= 0) return; a *= cl(0.35 + (d - e) * 3.4 + sm(0.5, 0, r) * 0.7); o[3] = cl(a); d = sm(0.2, 0.9, a); e = sm(0, 0.35, a); o[0] = c0[0] * (1 - e) + (c1[0] * (1 - d) + c2[0] * d) * e; o[1] = c0[1] * (1 - e) + (c1[1] * (1 - d) + c2[1] * d) * e; o[2] = c0[2] * (1 - e) + (c1[2] * (1 - d) + c2[2] * d) * e;
    });
  }
  function glowOf(n, c, pow) { return paint(n, n, function (x, y, o) { var r = M.hypot(x - n / 2 + 0.5, y - n / 2 + 0.5) / (n / 2); if (r < 1) { o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; o[3] = M.pow(1 - r, pow) * (1 - r * r); } }); }
  function rnd(a, b) { return Z.rnd(a, b, 77); }
  function bolt(n) {
    var c = sheet(220, 280), g = c.getContext('2d'), k = 0, out, h;
    function run(x, y, a, len, w, lev) {
      var s, i = 0, X, Y; while (len > 0 && y < 278) { k++; s = 5 + rnd(k, n) * 13; X = x + sin(a + (rnd(k, n + 9) - 0.5) * 1.7) * s; Y = y + abs(cos(a + (rnd(k, n + 9) - 0.5) * 1.1)) * s; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); x = X; y = Y; len -= s; i++;
        if (lev < 3 && rnd(k, n + 20) < (lev ? 0.2 : 0.42)) run(x, y, a + (rnd(k, n + 30) < 0.5 ? -1 : 1) * (0.5 + rnd(k, n + 31) * 0.6), len * (0.25 + 0.3 * rnd(k, n + 32)), w * 0.55, lev + 1); if (lev) w *= 0.94; }
    }
    g.lineCap = 'round'; g.strokeStyle = R.Pal.hex[P7.steel[5]]; run(110 + (n - 1) * 20, 0, (1 - n) * 0.12, 420, 2.6, 0);
    out = sheet(220, 280); h = out.getContext('2d'); h.globalAlpha = 0.5; h.drawImage(soft(c, 9), 0, 0); h.drawImage(soft(c, 4), 0, 0); h.globalCompositeOperation = 'source-in'; h.globalAlpha = 1; h.fillStyle = R.Pal.hex[P7.night[5]]; h.fillRect(0, 0, 220, 280); h.globalCompositeOperation = 'source-over'; h.drawImage(soft(c, 1.2), 0, 0); h.drawImage(c, 0, 0); return out;
  }

  // ================================================================ far below: a sea where a city was
  function city() {
    var x0 = -30, x1 = 210, y0 = -62, y1 = 8, w = (x1 - x0) * 2, h = (y1 - y0) * 2, V = new Float32Array(w * h), i, n, x, y, HZ = (-52 - y0) * 2, e, lu = lut([P7.night[1], P7.steel[0], P7.night[2], P7.steel[1], mixc(P7.steel[2], P7.teal[2], 0.4), P7.steel[2], P7.steel[3], P7.steel[4]], 30), ex = (EX - x0) * 2;
    function pt(X, Y, v) { X = M.round(X); Y = M.round(Y); if (X >= 0 && Y >= 0 && X < w && Y < h) V[Y * w + X] = v; }
    for (y = 0, i = 0; y < h; y++) for (x = 0; x < w; x++, i++) {
      if (y < HZ) { V[i] = -1; continue; }
      e = (y - HZ) / (h - HZ); n = M.exp(-abs(x - ex) / (22 + 70 * e));
      V[i] = 0.62 - 0.42 * M.pow(e, 0.6) + n * 0.24 * sm(0.4, 0.62, nz(x * (0.09 - 0.05 * e), y * (1.1 - 0.75 * e) + 9)) * (1 - e * 0.5) + (nz(x * 0.05, y * 0.55) - 0.5) * 0.09;
    }
    for (n = 0; n < 88; n++) {
      e = n / 88; e = e * e * 0.8 + e * 0.2; y = HZ + 2 + e * 62; x = rnd(n, 1) * w; var s = 0.5 + e * 2.1, kind = rnd(n, 2), dk = 0.36 - 0.3 * M.pow(e, 0.6), bw = (4 + rnd(n, 3) * 7) * s, bh = (2 + rnd(n, 4) * 5) * s, X, Y, t;
      if (abs(x - ex) < 7 + 12 * e) continue;
      function col(Xa, topY, lit) { for (Y = topY; Y < y; Y++) pt(Xa, Y, dk + (lit ? 0.09 : 0) + 0.1 * sm(5, 0, y - Y)); for (Y = 0; Y < (y - topY) * 0.8; Y++) if (nz(Y * 0.7, n) > 0.32) pt(Xa + sin(Y * 1.1) * s * 0.5, y + 1 + Y, dk * 0.6 + V[min(h - 1, M.round(y + 1 + Y)) * w + min(w - 1, max(0, M.round(Xa)))] * 0.4); }
      for (X = -bw / 2; X <= bw / 2; X++) { t = X / (bw / 2);
        if (kind < 0.55) col(x + X, y - bh - (1 - abs(t)) * bw * 0.42, (x + X < ex) === (t > 0));
        else if (kind < 0.8) { if (abs(t) < 0.4) col(x + X, y - bh * 2.2 - (1 - abs(t) / 0.4) * bw * 1.5, (x < ex) === (t > 0)); }
        else if (kind < 0.9) col(x + X, y - bh * 0.8 - sqrt(1 - t * t) * bw * 0.45, (x < ex) === (t > 0.2));
        else if (abs(t) < 0.16) col(x + X, y - bh * 3 - (1 - abs(t) / 0.16) * bw * 0.9, (x < ex) === (t > 0)); }
      if (rnd(n, 6) < 0.12 && e > 0.2) A.lit.push(x / 2 + x0, y / 2 + y0 - bh * 0.3);
    }
    return spr(paint(w, h, function (x, y, o) { var v = V[y * w + x], q, d = (y - HZ) / 24, f; if (v < 0) return; f = sm(0, 1, d); q = M.round(cl(v) * 29) * 3; o[0] = lu[q]; o[1] = lu[q + 1]; o[2] = lu[q + 2]; o[3] = sm(-0.02, 0.32, d); }), x0, y0, 0.1);
  }

  // ================================================================ the cathedral
  var ROSEX = 20, ROSEY = -88, ROSER = 21, TWX = 164;
  var ANGEL = [-5, 0, -4.4, -9, -3.3, -17, -4.4, -21.5, -2.4, -24.4, 0, -25, 2.4, -24.4, 4.4, -21.5, 3.3, -17, 4.6, -9, 5.6, 0];
  var WING = [-1.5, -23, -5, -28, -8, -36, -12, -46, -14.6, -41, -15.6, -33, -14.8, -26, -13.6, -19, -11, -12, -8, -7, -5, -11, -3, -16];
  var STUB = [1.5, -23, 5, -28, 8, -33, 8.4, -29, 11, -29.4, 9.2, -25, 11.4, -21, 8, -18.6, 7.6, -14, 4, -13];
  var GARG = [-9, 0, -11.5, -5, -11, -11, -8, -15.5, -5, -17.5, -7, -23, -11, -32, -4, -27.5, 1, -22, 4.5, -19.6, 8, -21, 9.4, -24, 7, -29, 11.6, -26, 15, -25, 19, -22.8, 21.6, -21, 21, -19.6, 16, -19.4, 19.6, -17.6, 18.6, -16, 14, -16.4, 11.4, -14.6, 9.4, -10.6, 11, -6, 14, -3.4, 15, 0];
  function angel(r, x, y, s, z) {
    var k = abs(s), i, t; cushion(r, at(ANGEL, x, y, s), z + 1, 1.5 * k, STONE); cushion(r, at(WING, x, y, s), z, 0.7 * k, STONE); cushion(r, at(STUB, x, y, s), z, 0.7 * k, STONE);
    for (i = 0; i < 6; i++) { t = i / 5; bar(r, x + s * (-4 - 5 * t), y - k * (22 + 9 * t), x + s * (-7 - 7.4 * t), y - k * (9 + 18 * t), 0.75 * k, 0.4 * k, z + 1.4 * k, STONE); }
    bar(r, x - 3.4 * s, y - 21.5 * k, x - 3.4 * s, y - 15.5 * k, 1.3 * k, 1 * k, z + 4 * k, STONE); bar(r, x + 3.6 * s, y - 21.5 * k, x + 3.6 * s, y - 15.5 * k, 1.3 * k, 1 * k, z + 4 * k, STONE); bar(r, x - 3.4 * s, y - 15.5 * k, x + 0.4 * s, y - 18 * k, 1 * k, 0.8 * k, z + 5 * k, STONE); bar(r, x + 3.6 * s, y - 15.5 * k, x + 0.4 * s, y - 18 * k, 1 * k, 0.8 * k, z + 5 * k, STONE);
    for (i = -2; i < 3; i++) bar(r, x + s * i * 0.9, y - 13 * k, x + s * i * 1.9, y, 0.5 * k, 0.8 * k, z + (4.4 - abs(i) * 0.7) * k, STONE);
    ball(r, x + 0.7 * s, y - 27 * k, 2.1 * k, z + 2 * k, STONE, 2.6 * k); hoop(r, x + 0.4 * s, y - 28 * k, 4 * k, 0.35 * k, z + 1, IRON);
  }
  function gargoyle(r, x, y, s, z) { var k = abs(s); cushion(r, at(GARG, x, y, s), z, 1.1 * k, STONE); bar(r, x - 5 * s, y - 17 * k, x - 9.6 * s, y - 29 * k, 0.8 * k, 0.4 * k, z + 2.4 * k, STONE); bar(r, x - 3 * s, y - 17 * k, x - 6 * s, y - 25 * k, 0.8 * k, 0.4 * k, z + 2.4 * k, STONE); ball(r, x - 4 * s, y - 6 * k, 5.4 * k, z + 1.4 * k, STONE); bar(r, x - 1 * s, y - 2 * k, x + 7 * s, y - 1.4 * k, 1.5 * k, 1.2 * k, z + 4 * k, STONE); bar(r, x + 8 * s, y - 14 * k, x + 11 * s, y - 2 * k, 1.8 * k, 1.3 * k, z + 2.4 * k, STONE); }
  function snap(X) { return -99 + 7 * (nz(X * 0.35, 4) - 0.5) * 2 + 3 * (nz(X * 1.6, 9) - 0.5) * 2 + (X - TWX) * 0.45; }        // where the spire will break
  function spireTop(r) {
    var x = TWX, i; taper(r, x, -135, 0.5, -70, 14.5, 4, COPPER, 1.6);
    crockets(r, x + 1.6, -135, x - 14.6, -70, 13, 1.25, 4, COPPER); crockets(r, x + 1.6, -135, x + 14.6, -70, 13, 1.25, 4, COPPER);
    for (i = 0; i < 3; i++) { lancet(r, x + 0.4, -76 - i * 16, 4.4 - i * 1, 8 - i * 1.5, 16 - i * 3, IRON, 0.8); course(r, x - 13 + i * 3.6, -74.5 - i * 16 + 2, 26 - i * 7.2, 1, 12 - i * 2, COPPER); }
    finial(r, x + 1.6, -135, 1.15, 5, true);
  }
  function middle() {
    var r = rel(0.6, -106, 286, -168, 10), x = ROSEX, i, a, b, c, X;
    // the front of the transept
    slab(r, x - 35, -98, 70, 108, 0, STONE); form(r, x - 36, -160, x + 36, -96, STONE, function (X, Y) { return Y > -156 + abs(X - x) * 1.62 ? 0 : OUT; });
    for (i = -1; i < 2; i += 2) { bar(r, x, -157, x + i * 36, -98, 1.7, 1.7, 1, STONE); crockets(r, x, -157, x + i * 36, -98, 9, 1.7, 1, STONE); }
    // the rose
    form(r, x - 26, ROSEY - 26, x + 26, ROSEY + 26, GLASS, function (X, Y) { var d = M.hypot(X - x, Y - ROSEY); return d < ROSER ? -5 : OUT; }, 1);
    hoop(r, x, ROSEY, ROSER + 3.4, 1.3, 1.5, STONE); hoop(r, x, ROSEY, ROSER + 1, 1.7, 0.6, STONE); hoop(r, x, ROSEY, ROSER * 0.36, 0.85, -1, STONE); hoop(r, x, ROSEY, ROSER * 0.11, 0.6, -1, STONE);
    for (i = 0; i < 12; i++) {
      a = i / 12 * 2 * PI + PI / 12; b = cos(a); c = sin(a); bar(r, x + b * ROSER * 0.36, ROSEY + c * ROSER * 0.36, x + b * ROSER * 0.7, ROSEY + c * ROSER * 0.7, 0.6, 0.6, -1, STONE);
      a += PI / 12; hoop(r, x + cos(a) * ROSER * 0.7, ROSEY + sin(a) * ROSER * 0.7, ROSER * 0.183, 0.55, -1, STONE, a - PI / 2, a + PI / 2); a -= PI / 12; ball(r, x + b * ROSER * 0.88, ROSEY + c * ROSER * 0.88, 1.5, -1.6, STONE);
      a += PI / 12; if (i & 1) bar(r, x + cos(a) * ROSER * 0.11, ROSEY + sin(a) * ROSER * 0.11, x + cos(a) * ROSER * 0.36, ROSEY + sin(a) * ROSER * 0.36, 0.45, 0.45, -1.4, STONE);
    }
    // a third of it is gone: open fire behind
    form(r, x - 2, ROSEY - 22, x + 24, ROSEY + 8, FIRE, function (X, Y) { var u = (X - x - 10.5) / 9.5, v = (Y - ROSEY + 9) / 9.5, d = u * u + v * v + (nz(X * 0.42, Y * 0.42) - 0.5) * 1.5; return M.hypot(X - x, Y - ROSEY) < ROSER - 0.6 && d < 0.9 ? -8 : OUT; }, 1);
    // under it: an arcade, a string course, a tall blind arcade that sinks into the mist
    course(r, x - 36, -60.5, 72, 2.4, 0.5); course(r, x - 35, -39, 70, 1.8, 0.5); for (i = -4; i <= 4; i++) lancet(r, x + i * 7.2, -41, 4.2, 15, 0, i === 1 || i === -3 ? FIRE : IRON, 0.8);
    for (i = -2; i <= 2; i++) lancet(r, x + i * 13, 8, 8.4, 40, 0, IRON, 1.2);
    // small lights above
    lancet(r, x, -124, 5, 13, 0, IRON, 1); lancet(r, x - 8, -121, 3.4, 8, 0, IRON, 0.8); lancet(r, x + 8, -121, 3.4, 8, 0, IRON, 0.8);
    // stair turrets left and right of it
    for (i = -1; i < 2; i += 2) {
      X = x + i * 40; slab(r, X - 6.6, i < 0 ? -108 : -96, 13.2, 118, 3, STONE, 4.5); a = i < 0 ? -108 : -96;
      course(r, X - 7.8, a - 1, 15.6, 2.6, 6); course(r, X - 7.4, -61, 14.8, 2.2, 6); course(r, X - 7.4, -28, 14.8, 2, 6); for (b = 0; b < 3; b++) lancet(r, X, a + 21 + b * 31, 3.4, 15, 7.5, IRON, 0.8);
      taper(r, X, a - 34 - (i < 0 ? 6 : 0), 0.4, a - 1, 7.4, 4, COPPER); crockets(r, X, a - 34, X - 7.4, a - 1, 8, 1, 4, COPPER); crockets(r, X, a - 34, X + 7.4, a - 1, 8, 1, 4, COPPER); finial(r, X, a - 34 - (i < 0 ? 6 : 0), 0.9, 5, true);
    }
    // the tower on the right, whose spire will not last
    X = TWX; slab(r, X - 15, -72, 30, 82, 2, STONE); for (i = -1; i < 2; i += 2) { slab(r, X + i * 15 - 3.2, -74, 6.4, 84, 5, STONE, 2); pinnacle(r, X + i * 15, -72, -100, 3, 6); course(r, X + i * 15 - 4, -40, 8, 2, 7); }
    course(r, X - 18, -73, 36, 2.6, 5); course(r, X - 17, -36, 34, 2, 4); lancet(r, X - 5.8, -40, 7.4, 26, 2, IRON, 1.1); lancet(r, X + 5.8, -40, 7.4, 26, 2, IRON, 1.1); lancet(r, X, 8, 13, 38, 2, IRON, 1.5); for (i = -1; i < 2; i += 2) bar(r, X + i * 5.8, -62, X + i * 5.8, -40, 0.5, 0.5, 0, STONE);
    spireTop(r); erase(r, X - 20, -146, X + 20, -88, function (U, V) { return V < snap(U) && (abs(U - X) < 9.8 || V < -106); });
    // flying buttresses, one of them broken off over the gulf
    flyer(r, X - 16, -58, X - 62, -38, 5.5, 26, -2, 0.62); flyer(r, X + 16, -62, X + 58, -34, 5.5, 28, -2); flyer(r, X + 16, -34, X + 58, -10, 5, 26, -3);
    slab(r, X + 55, -40, 13, 50, 2, STONE, 1); course(r, X + 53.5, -41, 16, 2.4, 3); pinnacle(r, X + 61.5, -40, -86, 5.4, 3); flyer(r, X + 68, -36, X + 112, -12, 5, 28, -2); slab(r, X + 108, -20, 14, 30, 1, STONE, 1); angel(r, X + 114, -20, 0.95, 2);
    flyer(r, x - 46, -60, x - 92, -34, 5.5, 28, -2); flyer(r, x - 46, -30, x - 92, -8, 5, 24, -3); slab(r, x - 104, -36, 14, 46, 2, STONE, 1); course(r, x - 105, -37, 16, 2.4, 3); pinnacle(r, x - 97, -36, -88, 5.6, 3);
    weather(r, 0.9, 0.7); return r;
  }
  function far() {
    var r = rel(0.32, -50, 234, -120, 6), i, x, h, T = [-38, 62, 5, -18, 78, 7, 4, 58, 5, 30, 92, 8, 56, 54, 4.4, 74, 44, 4, 98, 36, 3.6, 124, 50, 4.4, 146, 84, 7, 176, 66, 6, 200, 98, 8, 224, 60, 5];
    for (i = 0; i < T.length; i += 3) { x = T[i]; h = T[i + 1]; slab(r, x - T[i + 2], -h * 0.52, T[i + 2] * 2, h, 0, STONE, 1.5); course(r, x - T[i + 2] - 1, -h * 0.52 - 0.5, T[i + 2] * 2 + 2, 1.6, 1); taper(r, x, -h, 0.3, -h * 0.52, T[i + 2], 0, COPPER); crockets(r, x, -h, x - T[i + 2], -h * 0.52, 7, 0.8, 0, COPPER); crockets(r, x, -h, x + T[i + 2], -h * 0.52, 7, 0.8, 0, COPPER); finial(r, x, -h, 0.6, 1, i % 6 === 0);
      lancet(r, x, -h * 0.2, T[i + 2] * 0.9, h * 0.26, 1, IRON, 0.7); if (T[i + 2] > 5) { pinnacle(r, x - T[i + 2] - 1.5, -h * 0.4, -h * 0.68, 1.7, -1); pinnacle(r, x + T[i + 2] + 1.5, -h * 0.4, -h * 0.68, 1.7, -1); } }
    for (i = 0; i + 3 < T.length; i += 3) { x = T[i + 1] < T[i + 4]; if (i === 15 || i === 18) continue; if (x) flyer(r, T[i + 3], -T[i + 4] * 0.36, T[i], -T[i + 1] * 0.3, 1.7, 6, -3); else flyer(r, T[i], -T[i + 1] * 0.36, T[i + 3], -T[i + 4] * 0.3, 1.7, 6, -3); }
    slab(r, -50, -13, 108, 20, -4, STONE); slab(r, 130, -14, 104, 20, -4, STONE); weather(r, 0.5, 0); return r;
  }
  // the edge of the roof, right behind the fight: low, dark, broken; the watchers stand to the sides
  var SPOUT = [];
  function parapet() {
    var r = rel(0.88, -152, 332, -62, 8), x, i, G = [-122, 1, -52, -1, 4, 1, 214, -1, 268, 1], q;
    form(r, -152, -10, 332, 8, STONE, function (X, Y) { var b = nz(X * 0.045, 2) * 9 + nz(X * 0.4, 7) * 1.6; if (X > 34 && X < 150) b *= 0.55; return Y > 1.4 - max(0, b - 1.2) ? 0 : OUT; });
    form(r, -152, -10, 332, 8, STONE, function (X, Y) { var b = nz(X * 0.045, 2) * 9 + nz(X * 0.4, 7) * 1.6, u = mod(X, 9); return b > 6.2 && Y > -8 && Y < -5.6 ? 2 : b > 5.8 && u > 3 && u < 6 && Y > -6 ? 1 + sqrt(max(0, 2.25 - (u - 4.5) * (u - 4.5))) : OUT; });
    for (i = 0; i < G.length; i += 2) { x = G[i]; slab(r, x - 13, -8, 26, 16, 2, STONE); course(r, x - 14.5, -9, 29, 2.4, 3); gargoyle(r, x, -8.5, G[i + 1] * 1.02, 3); SPOUT.push(x + G[i + 1] * 20, -27.6, G[i + 1]); }
    q = [-90, 0.95, 176, -0.98, 306, 1]; for (i = 0; i < q.length; i += 2) { x = q[i]; slab(r, x - 8, -12, 16, 20, 2, STONE); course(r, x - 9.4, -13.4, 18.8, 2.4, 3); course(r, x - 9, -2, 18, 2, 3); angel(r, x, -13, q[i + 1], 3); }
    // a sword left standing, and a pole for the banner
    bar(r, 246, 4, 240, -60, 0.8, 0.6, 2, IRON); bar(r, -24, 4, -20, -52, 0.8, 0.6, 2, IRON);
    weather(r, 0.7, 0.6); return r;
  }

  // ================================================================ the roof underfoot
  function holeD(X, Y) { if (abs(X - HX) > 66) return 9; var u = (X - HX) / 35, v = (Y - HY) / 11.5, a = M.atan2(v, u); return sqrt(u * u + v * v) + (nz(a * 3.1 + 20, 5) - 0.5) * 0.36 + (nz(a * 9 + 40, 15) - 0.5) * 0.2; }
  function slates() {
    var x0 = -224, x1 = 404, y1 = 34, r = rel(1, x0, x1, -1, y1), y, x, i = 0, X, Y, s, u, v, k, row, f, id, off, z, e, d, tone = new Float32Array(r.w * r.h), wet = new Float32Array(r.w * r.h), LD = 45, lead, ww, lx;
    for (y = 0; y < r.h; y++) for (x = 0; x < r.w; x++, i++) {
      X = x / 2 + x0 + 0.25; Y = y / 2 - 1 + 0.25; s = 1 + max(0, Y) / DEPTH; u = (X - 90) / s; v = DEPTH / s; d = holeD(X, Y); if (Y < 0) { r.H[i] = 1.5; r.m[i] = LEAD; tone[i] = 0.06; wet[i] = 0.7; continue; }
      if (d < 1) continue;
      k = (DEPTH - v) / 3.05; row = flo(k); f = k - row; ww = 7.6; off = row * 3.8 + LAT[row * 17 + 5] * 2.4; id = flo((u + off) / ww); e = (u + off) / ww - id; off = LAT[(id & 255) | (row & 255) << 8];
      lx = mod(u + 22, LD) - LD / 2; lead = abs(lx) < 1.25;
      if (lead) { r.H[i] = 3 + sqrt(1.6 - lx * lx) * 1.7; r.m[i] = LEAD; tone[i] = -0.02 + (mod(v, 7) < 0.35 ? -0.12 : 0); wet[i] = 0.55; continue; }
      z = f * 1.7 * s + (off - 0.5) * 1.1 + (e - 0.5) * (LAT[(id * 3 & 255) | (row * 5 & 255) << 8] - 0.5) * 2;       // each slate lies over the one behind it and tilts a little
      if (off > 0.955 || d < 1.1 && off > 0.5) { r.H[i] = -1.5 + (abs(mod(u, 3) - 1.5) < 0.4 ? 1 : 0); r.m[i] = WOOD; tone[i] = -0.06; continue; }
      if (e < 0.055 / s || e > 1 - 0.03) { z -= 2; } if (off > 0.8 && f > 0.72 && e < 0.4) z -= 1.7;                                           // joints, chipped corners
      r.H[i] = z; r.m[i] = SLATE; tone[i] = (off - 0.5) * 0.17; wet[i] = 0.5 + 0.5 * off + (abs(lx) < 4 ? 0.2 : 0);
    }
    r.tone = tone; r.wet = wet; weather(r, 0.5, 0); return r;
  }
  function floorSheet(r, L) {
    // the relief gives the slates their edges, the sky lies on them as long soft streaks
    var cv = shade(r, L), g = cv.getContext('2d'), id = g.getImageData(0, 0, r.w, r.h), D = id.data, x, y, i, X, Y, s, u, v, w, e, c = RGB[P7.steel[3]], c2 = RGB[P7.steel[4]], n, em = RGB[P7.ember[3]], d, ex, dim, cf = sheet(r.w, r.h), gf = cf.getContext('2d'), idf = gf.createImageData(r.w, r.h), F = idf.data, cb = RGB[P7.steel[5]];
    for (y = 0, i = 0; y < r.h; y++) for (x = 0; x < r.w; x++, i++) {
      if (!r.m[i]) continue; X = x / 2 + r.x0; Y = y / 2 + r.y0; s = 1 + max(0, Y) / DEPTH; u = (X - 90) / s; ex = abs(X - 90 - 14 * s);
      n = nz(X * 0.13, Y * 0.12 + 7) * 0.65 + nz(X * 0.42, Y * 0.2) * 0.35; w = r.wet[i] * sm(0.4, 0.74, n);
      e = w * (0.5 * sm(30, 0, Y) + 0.16) + w * 0.35 * M.exp(-ex / 26); d = holeD(X, Y); v = sm(1.6, 1.0, d) * (0.45 + 0.55 * sm(-0.6, 0.6, (Y - HY) / 12)); dim = 1 + r.tone[i] * 2.4 - 0.4 * sm(12, 36, Y);
      n = i * 4; F[n] = cb[0] * 0.85; F[n + 1] = cb[1] * 0.92; F[n + 2] = cb[2]; F[n + 3] = 255 * cl(w * 0.55 + max(0, D[n + 2] - 70) * 0.004); D[n] = D[n] * dim * (1 - e) + c[0] * e; D[n + 1] = D[n + 1] * dim * (1 - e) + c[1] * e; D[n + 2] = D[n + 2] * dim * (1 - e) + c[2] * e;
      if (v > 0) { v *= v * (0.18 + 0.55 * w); D[n] += em[0] * v; D[n + 1] += em[1] * v * 0.8; D[n + 2] += em[2] * v * 0.6; }
      if (e > 0.5) { v = (e - 0.5) * 0.8; D[n] += (c2[0] - D[n]) * v; D[n + 1] += (c2[1] - D[n + 1]) * v; D[n + 2] += (c2[2] - D[n + 2]) * v; }
    }
    g.putImageData(id, 0, 0); gf.putImageData(idf, 0, 0); r.F = spr(cf, r.x0, r.y0, 1); return spr(cv, r.x0, r.y0, 1);
  }
  // what you see through the hole: the nave, a long way down, on fire
  function nave() {
    var w = 260, h = 72, lu = lut([P7.stone[0], P7.ember[0], P7.cloth[1], P7.ember[1], P7.ember[2], P7.ember[3], P7.ember[4], P7.gold[5]], 34);
    return paint(w, h, function (x, y, o) {
      var X = (x - w / 2) / 2, Y = y / 2, e = Y / 36, a, b, v, u = X / (0.4 + e * 0.8), q, k = 0; a = fb(X * 0.11, Y * 0.12, 4); b = nz(X * 0.5, Y * 0.16 + 9);
      v = 0.16 + 0.2 * e + (a - 0.5) * 0.5;                                                                                  // smoke-red dark, the floor of the nave
      q = max(0, 1 - abs(abs(u) - 18) / 11); v += q * (0.3 + 0.75 * sm(0.35, 0.75, a * 0.6 + b * 0.4)) * (0.45 + 0.6 * e);     // both rows of pews, in flames
      v += 0.34 * sm(6, 0, abs(u)) * sm(0.3, 1, e) * (0.3 + b); k = mod(Y * (1.7 - e), 5); if (k < 1.5 && q > 0.1 && a < 0.62) v *= 0.4;
      if (abs(abs(u) - 34) < 2.4) v *= 0.3;                                                                                       // pillars
      q = M.round(cl(v) * 33) * 3; o[0] = lu[q]; o[1] = lu[q + 1]; o[2] = lu[q + 2]; o[3] = 1;
    });
  }
  function rafters() {
    var r = rel(0.94, 40, 140, 2, 36), i, x; for (i = 0; i < 5; i++) { x = 58 + i * 17; if (i === 2) { bar(r, x - 5, 3, x + 1, 12, 1.1, 0.7, 2, WOOD); bar(r, x + 6, 36, x + 3, 27, 1.5, 0.8, 2, WOOD); } else bar(r, x - (x - 90) * 0.12, 2, x + (x - 90) * 0.12, 36, 1.1, 1.6, 2, WOOD); }
    bar(r, 50, 9.4, 96, 10.6, 0.8, 0.7, 4, WOOD); bar(r, 108, 25, 130, 24, 1, 1, 4, WOOD); bar(r, 50, 27, 74, 25.6, 1.1, 0.8, 4, WOOD); weather(r, 1.4, 0); return r;
  }

  // ================================================================ weather
  function rain(n, len, w, al, c, blur) {
    var W = 400, H = 360, cv = sheet(W, H), g = cv.getContext('2d'), i, x, y, l, a, j, k, z; g.strokeStyle = R.Pal.hex[c]; g.lineCap = 'butt';
    for (i = 0; i < n; i++) { x = rnd(i, len) * W; y = rnd(i, len + 1) * H; z = nz(x * 0.012, y * 0.01 + len); if (z < 0.36 && rnd(i, len + 4) < 0.75) continue; l = len * 2 * (0.55 + 0.9 * rnd(i, len + 2)); a = al * (0.35 + 0.65 * rnd(i, len + 3)); g.lineWidth = w * (0.7 + 0.5 * rnd(i, len + 5));
      for (j = -1; j < 2; j++) for (k = -1; k < 1; k++) { g.globalAlpha = a * 0.5; g.beginPath(); g.moveTo(x + j * W, y + k * H); g.lineTo(x + j * W + l * WIND, y + k * H + l); g.stroke(); g.globalAlpha = a * 0.6; g.beginPath(); g.moveTo(x + j * W + l * WIND * 0.55, y + k * H + l * 0.55); g.lineTo(x + j * W + l * WIND, y + k * H + l); g.stroke(); } }
    return blur ? soft(cv, blur) : cv;
  }
  function vapour(w, h, c, seed, thick) { return paint(w, h, function (x, y, o) { var a = fbp(x / w * 6, y * 0.05 + seed, 4, 6); o[3] = sm(0.34, 0.8, a) * sm(0, h * 0.45, y) * sm(h, h * 0.6, y) * thick; o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; }); }
  function puff(seed, hot, cold) { return paint(72, 72, function (x, y, o) { var u = (x - 36) / 36, v = (y - 36) / 36, d = fb(x * 0.07 + seed * 5, y * 0.07, 4), r = sqrt(u * u + v * v) + (d - 0.5) * 0.9, e = fb(x * 0.07 + seed * 5, y * 0.07 - 0.35, 4), k; if (u * u + v * v > 1) return; o[3] = sm(0.95, 0.25, r) * sm(1, 0.8, sqrt(u * u + v * v)); k = cl(0.45 + (d - e) * 3 + v * 0.3); o[0] = cold[0] + (hot[0] - cold[0]) * k; o[1] = cold[1] + (hot[1] - cold[1]) * k; o[2] = cold[2] + (hot[2] - cold[2]) * k; }); }
  function flame(seed) { var lu = lut([P7.ember[1], P7.ember[2], P7.ember[2], P7.ember[3], P7.ember[4]], 10); return paint(40, 72, function (x, y, o) { var u = (x - 19.5) / 20, v = y / 72, n = nz(x * 0.11 + seed * 7, y * 0.06) - 0.5, w = (0.12 + 0.6 * v) * sm(1.05, 0.72, v), d = 1 - abs(u + n * (1.1 - v)) / (w + 0.01) - 0.8 * nz(x * 0.2, y * 0.09 + seed) * (1 - v), q; if (d <= 0 || v < 0.06) return; q = M.round(cl(d * 0.9 + v * 0.25) * 9) * 3; o[0] = lu[q]; o[1] = lu[q + 1]; o[2] = lu[q + 2]; o[3] = cl(d * 5) * sm(1, 0.85, v); }); }
  // a banner, flat; it is drawn in strips that ride the wind. side 1 is the turned-away face
  function cloth(side) {
    var lu = lut(side ? [P7.night[0], P7.teal[0], P7.witch[0], P7.patina[0], P7.patina[1]] : [P7.night[1], P7.witch[0], P7.patina[0], mixc(P7.witch[1], P7.patina[1], 0.75), P7.patina[1], P7.patina[2], P7.bone[2]], 14);
    return paint(112, 36, function (x, y, o) {
      x = 111 - x; var t = x / 112, top = 2 + t * 5 * nz(x * 0.05, 1), bot = 33 - t * 9 * nz(x * 0.07, 5) - (nz(x * 0.5, 9) > 0.7 ? 3 * t : 0), v, q, e, u; if (y < top || y > bot) return;
      e = t + 0.5 * (nz(y * 0.28, 3) - 0.3) * 0.9 - (y > 14 && y < 20 ? -0.2 : 0); if (e > 0.94) return; u = nz(x * 0.12 + 5, y * 0.2); if (t > 0.3 && u > 0.8) return;
      v = 0.4 + (nz(x * 0.06, y * 0.35) - 0.5) * 0.5 + (bot - y < 2 ? -0.2 : 0); u = abs(x - 34); q = abs(y - 17); if (u < 12 && q < 1 + u * u * 0.028 || q < 12 && u < 1 + q * q * 0.028) v += side ? 0.2 : 0.5;
      q = M.round(cl(v) * 13) * 3; o[0] = lu[q]; o[1] = lu[q + 1]; o[2] = lu[q + 2]; o[3] = 1;
    });
  }
  function near() {
    var a = rel(1.5, -40, 60, -40, 48), b = rel(1.5, -24, 24, -74, 44), k, L = { x: 40, y: -130, key: 0.5, fill: 0.16, amb: 0.02, z: 0.02, vary: 0.05, hazeC: [0, 0, 0], luts: [0, lut([P7.night[0], P7.night[1], P7.night[2], P7.night[3], P7.steel[2]], 12)] };
    gargoyle(a, 0, 42, 2.1, 0); slab(a, -26, 42, 60, 12, 2, STONE); weather(a, 1, 0);
    bar(b, 7, 44, -3, -72, 2.8, 2.4, 1, STONE); bar(b, -17, -46, 16, -51, 2.4, 2.4, 1, STONE); hoop(b, -0.8, -48.5, 9, 1.4, 1, STONE); weather(b, 1.2, 0);
    return [spr(soft(shade(a, L), 1.7), -40, -22, 1.5), spr(soft(shade(b, L), 1.7), -24, -31, 1.5)];
  }

  // ================================================================
  function build(z) {
    var a, L, LF, r, hz, s1, s2, s3, sp, wood, glass, ex; Z = z; P7 = Z.R; RGB = R.Pal.rgb; if (!LAT) lattice(); PXN = 0; A = a = { lit: [] }; SPOUT.length = 0;
    var T = R.Art.PLACE7[2].times = {}, t0 = Date.now(); function lap(n) { T[n] = Date.now() - t0; t0 = Date.now(); }
    a.sky = wheelSky(0); a.rag = wheelSky(1); lap('sky');
a.bank = [bank(1, 66, 26, 30, [P7.night[1], P7.night[2], P7.steel[1], P7.night[4], P7.steel[2], P7.steel[3], P7.steel[4], P7.steel[5]]), bank(6, 46, 20, 24, [P7.night[0], P7.night[1], P7.steel[0], P7.night[2], P7.steel[1], P7.steel[2]])]; lap('bank');
    a.burst = [burst(1), burst(2), burst(3)]; a.bolt = [bolt(0), bolt(1), bolt(2)]; lap('bolt');
    a.cold = glowOf(96, RGB[P7.steel[4]], 1.7); a.warm = glowOf(96, RGB[P7.ember[3]], 1.7); a.green = glowOf(48, RGB[P7.witch[2]], 2);
    a.dawn = paint(64, 64, function (x, y, o) { var c = mixc(P7.steel[3], P7.patina[3], 0.25), v = abs(y - 36) / 32, u = abs(x - 36) / 40; o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; o[3] = sm(1, 0, v) * (0.45 + 0.55 * sm(1, 0, u)); });
    a.city = city(); lap('city');
    hz = mixc(P7.steel[2], P7.teal[2], 0.25);
    s1 = lut([P7.night[0], P7.stone[1], P7.night[1], P7.steel[0], P7.night[2], P7.steel[1], P7.steel[2], P7.steel[3], P7.steel[4]], 26); s2 = lut([P7.night[0], P7.teal[0], P7.steel[0], P7.patina[0], P7.teal[1], P7.steel[1], P7.patina[1], P7.steel[2], P7.patina[3], P7.steel[4]], 26); s3 = lut([P7.night[0], P7.night[0], P7.night[1], P7.night[2], P7.steel[2], P7.steel[4]], 20);
    glass = lut([P7.ember[1], P7.ember[2], P7.gold[3], P7.gold[4]], 12); wood = lut([P7.wood[0], P7.wood[1], P7.wood[2], P7.wood[3], P7.wood[4]], 14); sp = lut([P7.night[0], P7.night[1], P7.steel[0], P7.night[2], P7.steel[1], P7.night[4], P7.steel[2], P7.steel[3], P7.steel[4]], 30);
    ex = [0, s1, s2, s3, 0, sp, lut([P7.night[1], P7.steel[0], P7.steel[1], P7.steel[2], P7.steel[3], P7.steel[4], P7.steel[5]], 26), 0, wood];
    function fires(X, Y, m, o) {
      var d, a, i, j, q, v, c; if (m !== GLASS && m !== FIRE) return false;
      d = M.hypot(X - ROSEX, Y - ROSEY); if (d > ROSER + 1) { v = 0.1 + 0.5 * nz(X * 0.3, Y * 0.2); }
      else if (m === FIRE) v = 0.12 + 0.62 * sm(-20, 6, Y - ROSEY) + (fb(X * 0.2, Y * 0.13, 3) - 0.5) * 1.3;
      else { a = M.atan2(Y - ROSEY, X - ROSEX) / (2 * PI) * 12 + 12.5; i = flo(a) % 12; j = d < ROSER * 0.36 ? 0 : d < ROSER * 0.72 ? 1 : 2; q = rnd(i * 3 + j, 40); v = 0.06 + 0.46 * q * q + 0.24 * sm(-20, 20, Y - ROSEY) + (nz(X * 0.9, Y * 0.9) - 0.5) * 0.12; if (rnd(i * 5 + j, 41) < 0.2) { c = mixc(P7.teal[1], P7.teal[3], cl(v)); o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; return true; } }
      q = M.round(cl(v) * 11) * 3; o[0] = glass[q]; o[1] = glass[q + 1]; o[2] = glass[q + 2]; return true;
    }
    function both(n, r, L, F) { var c = shade(r, L, F); a[n] = spr(c[0], r.x0, r.y0, r.p); a[n + 'F'] = spr(c[1], r.x0, r.y0, r.p); }
    r = far(); a.far = spr(shade(r, { x: 98, y: -110, key: 0.5, fill: 0.2, amb: 0.1, z: 0.1, vary: 0.12, near: [0.12, 110], fade: [-36, -12], hazeC: hz, haze: function (X, Y) { return 0.24 + 0.68 * sm(-52, -6, Y); }, luts: [0, s1, lut([P7.night[0], P7.night[1], P7.steel[0], P7.teal[1], P7.steel[1], P7.steel[2], P7.steel[3]], 26), s3] }), r.x0, r.y0, r.p); lap('far');
    r = middle(); lap('middle form'); L = { x: 98, y: -112, key: 0.66, fill: 0.2, amb: 0.1, z: 0.1, vary: 0.12, warm: [98, 14, 104, 0.6, ROSEX + 6, ROSEY - 4, 40, 1.1], fall: 160, near: [0.2, 120], hazeC: hz, haze: function (X, Y) { return 0.04 + 0.46 * sm(-62, 2, Y); }, luts: ex, glow: fires };
    LF = { x: 96, y: -128, key: 0.95, fill: 0.2, amb: 0.05, z: 0.16, vary: 0.08, near: [0.14, 100], hazeC: RGB[P7.night[4]], haze: function (X, Y) { return 0.05 + 0.4 * sm(-60, 2, Y); }, luts: ex, glow: fires };
    both('mid', r, L, LF); lap('middle light');
    r = rel(0.6, TWX - 20, TWX + 22, -146, -86); spireTop(r); erase(r, TWX - 20, -146, TWX + 22, -86, function (U, V) { return !(V < snap(U) && (abs(U - TWX) < 9.8 || V < -106)); }); weather(r, 0.9, 0.7); both('top', r, L, LF);
    r = parapet(); L = { x: 96, y: -150, key: 0.5, fill: 0.16, amb: 0.04, z: 0.02, vary: 0.1, warm: [92, 30, 110, 0.2], hazeC: hz, haze: function (X, Y) { return 0.03 + 0.2 * sm(-20, 6, Y); }, luts: ex }; LF = { x: 96, y: -150, key: 1, fill: 0.16, amb: 0.04, z: 0.12, vary: 0.1, warm: L.warm, hazeC: RGB[P7.night[4]], haze: L.haze, luts: ex }; both('par', r, L, LF); lap('parapet');
    r = slates(); L = { flat: true, x: 104, y: -60, key: 0.5, fill: 0.22, amb: 0.14, z: 0.2, vary: 0.16, warm: [HX, HY, 58, 0.45], hazeC: hz, haze: function (X, Y) { return 0.28 * sm(9, -1, Y); }, luts: ex }; a.floor = floorSheet(r, L); a.floorF = r.F; lap('floor');
    a.nave = nave(); r = rafters(); a.raft = spr(shade(r, { x: 90, y: 60, key: 0, fill: 0.05, amb: 0.1, z: 0, vary: 0.1, warm: [90, 40, 60, 0.75], hazeC: hz, luts: ex }), r.x0, r.y0, r.p); lap('nave');
    a.rain = [rain(620, 7, 0.8, 0.34, P7.steel[3]), rain(240, 15, 1.1, 0.5, P7.steel[4]), rain(64, 34, 2.4, 0.42, P7.steel[4], 0.8)]; lap('rain');
    a.mist = vapour(560, 90, hz, 3, 0.75); a.mist2 = vapour(560, 60, mixc(hz, P7.steel[3], 0.35), 9, 0.6);
    a.flame = [flame(1), flame(2)]; a.puff = [puff(1, RGB[P7.wood[3]], RGB[P7.stone[1]]), puff(2, RGB[P7.steel[1]], RGB[P7.stone[1]]), puff(3, RGB[P7.steel[2]], RGB[P7.steel[0]])]; a.cloth = [cloth(0), cloth(1)]; a.near = near(); lap('small');
    R.Art.PLACE7[2].px = PXN;
  }

  // ================================================================ every frame
  var ph = 0, wet = 0, lastT = -1, bn = 0, lit = false, BX = [76, 134, 122];
  function wheel(g, cv, x, y, a, s) { g.save(); g.translate(x, y); g.scale(1, 0.46); g.rotate(a); g.drawImage(cv, -SKYR * s, -SKYR * s, 2 * SKYR * s, 2 * SKYR * s); g.restore(); }
  function ribbon(g, cv, x, y, w, h) { x = -mod(x, w); while (x < 180) { g.drawImage(cv, half(x), y, w, h); x += w; } }
  function sheets(g, cv, t, sp, cx, fy, al) { if (al <= 0) return; var y = mod(t * sp, 180), x = -mod(cx - t * sp * WIND, 200), i, j; g.globalAlpha = al; for (j = -1; j < 1; j++) for (i = 0; i < 2; i++) g.drawImage(cv, half(x + i * 200), half(y + j * 180 + (fy > 150 ? fy - 138 : 0)), 200, 180); if (fy > 150) g.drawImage(cv, half(x), half(y - 180), 200, 180); g.globalAlpha = 1; }
  function banner(g, x, y, t, s, seed, k) {        // strips of three units, from the pole out along the wind
    var i, n = 23, w = 56 * s / n, X = x, Y = y, a, b, c; t = t * (7 + 4 * k) + seed * 5;
    for (i = 0; i < n; i++) { a = i / n; b = sin(t - i * 0.4) * (0.15 + a * 0.85) + sin(t * 0.63 - i * 0.21) * 0.3 * a; c = w * (1 - 0.25 * abs(b)); g.drawImage(A.cloth[b > 0.2 ? 1 : 0], 112 - (i + 1) * 112 / n, 0, 112 / n, 36, X - c, half(Y), c + 0.5, 18 * s); X -= c; Y += b * w * 0.55 + 0.12 * w; }
  }
  function saint(g, x, y, t, s) {                 // green fire on the points of the spires
    var i, f = 0.7 + 0.3 * sin(t * 17 + s * 9) * sin(t * 5.3 + s), W = P7.witch; g.globalAlpha = cl(0.75 * f); g.drawImage(A.green, x - 9, y - 11, 18, 18); g.globalAlpha = 1; for (i = 0; i < 5; i++) Z.dot(g, i < 2 ? W[3] : W[2], x - 0.5 + sin(t * 13 + i * 1.3 + s) * 0.3 * i, y - i * (0.6 + f * 0.5), i < 3 ? 1 : 0.5, 1);
  }
  function flick(t, s) { return 0.84 + 0.1 * sin(t * 9.1 + s) + 0.06 * sin(t * 23.7 + s * 3.1); }
  // small lightning far away, by the clock: strength 0..1 of slot n now
  function distant(t, n) { var p = 3.7 + n * 1.9, u = t / p + n * 0.37, i = flo(u), q = (u - i) * p, w = rnd(i, n + 60) * 1.5; if (rnd(i, n + 61) < 0.3) return 0; q -= w; if (q < 0 || q > 0.7) return 0; return (q < 0.07 ? 1 : q < 0.13 ? 0.25 : q < 0.2 ? 0.8 : 0.8 * (0.7 - q) / 0.5) * (0.5 + 0.5 * rnd(i, n + 62)); }

  function back(g, t, cx, fy, o) {
    var a = A, k = o.k || 0, f = o.flash || 0, dt = t - lastT, i, x, y, u, v, s, e, n, ex = EX - cx * EP, ey = fy + EY; if (dt < 0 || dt > 0.2) dt = 0.016; lastT = t;
    ph += dt * (0.55 + 1.5 * k); wet += dt * (1 + 0.35 * k); if (f > 0.15 && !lit) { bn = (bn + 1) % 3; lit = true; } else if (f < 0.05) lit = false;
    g.imageSmoothingEnabled = true;
    wheel(g, a.sky, ex, ey, ph * 0.035, 1);
    // light inside the clouds
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < 3; i++) { e = distant(t, i); if (e > 0) { n = flo((t / (3.7 + i * 1.9)) + i * 0.37); x = rnd(n, i + 70); x = x < 0.5 ? x * 110 - 46 : x * 80 + 84; g.globalAlpha = e * 0.42; g.drawImage(a.burst[i], x, ey - 34 + rnd(n, i + 71) * 40, 84, 42); } }
    if (f > 0) { g.globalAlpha = f * 0.26; x = BX[bn] - cx * 0.06; g.drawImage(a.burst[bn], x - 95, fy - 178, 190, 100); g.drawImage(a.burst[(bn + 1) % 3], x - 50, fy - 116, 120, 60); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; wheel(g, a.rag, ex, ey, ph * 0.075, 1.04); if (k > 0.05) { g.globalAlpha = 0.8 * sm(0, 0.8, k); wheel(g, a.rag, ex, ey, 2 + ph * 0.11, 1.45); g.globalAlpha = 1; }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.1 + 0.03 * sin(t * 0.7); g.drawImage(a.cold, ex - 62, ey - 34, 124, 74);
    if (f > 0.12) { g.globalAlpha = min(1, f * 1.2); x = BX[bn] - cx * 0.06; g.drawImage(a.bolt[bn], x - 55, fy - 172, 110, 140); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    ribbon(g, a.bank[0], cx * 0.05 + ph * 3.2, fy - 108, BW, 66); ribbon(g, a.bank[1], cx * 0.08 + ph * 7.5 + 90, fy - 82, BW, 46);
    if (f > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = f * 0.35; g.drawImage(a.burst[(bn + 2) % 3], BX[bn] - cx * 0.06 - 80, fy - 104, 160, 60); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    g.globalAlpha = 0.62; g.drawImage(a.dawn, -10, fy - 78, 200, 44); g.globalAlpha = 1; g.imageSmoothingEnabled = false; put(g, a.city, cx, fy); g.globalAlpha = 0.34; g.drawImage(a.dawn, -10, fy - 64, 200, 30); g.globalAlpha = 1;
    for (i = 0; i < a.lit.length; i += 2) Z.dot(g, P7.ember[flick(t, i) > 0.84 ? 3 : 2], a.lit[i] - cx * 0.1, fy + a.lit[i + 1], 0.5, 1);
    g.globalAlpha = 0.4; ribbon(g, a.mist, cx * 0.18 + t * 3, fy - 58, 280, 45); g.globalAlpha = 1;
    put(g, a.far, cx, fy); g.globalAlpha = 0.6; ribbon(g, a.mist, cx * 0.42 + t * 6 + 130, fy - 38, 280, 45); g.globalAlpha = 1;
    sheets(g, a.rain[0], t, 210, cx * 0.4, fy, 0.7 + 0.3 * k);
    // the cathedral; when the bolt falls you see it by the bolt
    put(g, a.mid, cx, fy); u = sm(0.42, 0.62, k); if (u <= 0) put(g, a.top, cx, fy);
    else if (u < 1) { g.save(); g.translate(TWX - cx * 0.6 - 6, fy - 98); g.rotate(-u * u * 1.9); g.translate(-u * 14, u * u * 74); g.globalAlpha = 1 - sm(0.8, 1, u); g.drawImage(a.top.cv, -TWX + 6 + a.top.x, 98 + a.top.y, a.top.w, a.top.h); g.restore(); }
    if (f > 0) { g.globalAlpha = f; put(g, a.midF, cx, fy); if (u <= 0) put(g, a.topF, cx, fy); g.globalAlpha = 1; }
    // the rose breathes
    g.globalCompositeOperation = 'lighter'; x = ROSEX - cx * 0.6; if (x > -60 && x < 240) { g.globalAlpha = (0.17 + 0.12 * k) * flick(t, 5); g.drawImage(a.warm, x - 40, fy + ROSEY - 40, 80, 80); g.globalAlpha = 0.22 * flick(t * 1.3, 2); g.drawImage(a.warm, x - 6, fy + ROSEY - 28, 34, 36); }
    if (u > 0.3) { x = TWX - cx * 0.6; g.globalAlpha = u * 0.4 * flick(t, 8); g.drawImage(a.warm, x - 20, fy - 120, 40, 38); for (i = 0; i < 10; i++) { v = (t * (0.7 + i % 3 * 0.2) + i * 0.31) % 1; Z.dot(g, P7.ember[v < 0.4 ? 4 : v < 0.7 ? 3 : 2], x + (i % 5 - 2) * 2.6 - v * v * 24, fy - 98 - v * 18, 1 - (v > 0.5 ? 0.5 : 0), 1); } }
    if (k > 0.08 || f > 0.2) { u = cl(k * 1.6); g.globalAlpha = 1; saint(g, ROSEX - 40 - cx * 0.6, fy - 153, t, 1); if (k > 0.25) saint(g, ROSEX + 40 - cx * 0.6, fy - 135.5, t, 2); if (k < 0.42) saint(g, TWX + 1.6 - cx * 0.6, fy - 142.5, t, 3); if (k > 0.5) saint(g, TWX + 61.5 - cx * 0.6, fy - 92, t, 4); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    x = TWX - 15 - cx * 0.6; if (x > -10 && x < 250) banner(g, x, fy - 97, t, 0.72, 1, k); x = ROSEX - 46 - cx * 0.6; if (x > -10 && x < 220) banner(g, x, fy - 104, t, 0.6, 2, k);
    g.globalAlpha = 0.85; ribbon(g, a.mist2, cx * 0.75 + t * 11, fy - 27, 280, 30); g.globalAlpha = 1;
    // the watchers at the edge, spitting water
    put(g, a.par, cx, fy); if (f > 0) { g.globalAlpha = f; put(g, a.parF, cx, fy); g.globalAlpha = 1; }
    x = 240 - cx * 0.88; if (x > -10 && x < 250) banner(g, x, fy - 59, t, 1, 3, k); x = -20 - cx * 0.88; if (x > -10 && x < 240) banner(g, x, fy - 51, t, 0.85, 4, k);
    for (n = 0; n < SPOUT.length; n += 3) { x = SPOUT[n] - cx * 0.88; if (x < -10 || x > 190) continue; for (i = 0; i < 16; i++) { v = (i / 16 + t * 1.9) % 1; Z.dot(g, P7.steel[v < 0.5 ? 4 : 3], x + SPOUT[n + 2] * v * 6 - v * v * 3, fy + SPOUT[n + 1] + v * v * 28, 0.5, 1.5); } }
    roof(g, t, cx, fy, k, f);
    sheets(g, a.rain[1], t, 330, cx * 0.8, fy, 0.65); sheets(g, a.rain[1], t + 7.7, 390, cx * 0.9 + 60, fy, cl(k * 1.2) * 0.7);
  }
  function roof(g, t, cx, fy, k, f) {
    var a = A, i, x, y, u, v, n, hx = HX - cx, e = 0.75 + 0.5 * k, hc = HX - cx * (1 + HY / DEPTH);
    // the nave burning below, then what is left of the rafters, then the slates with their hole
    x = hc; if (x > -80 && x < 260) {
      g.drawImage(a.nave, half(HX - 65 - cx * 0.86), fy + 2, 130, 36); g.globalCompositeOperation = 'lighter'; g.globalAlpha = cl(0.55 * e * flick(t, 3)); g.imageSmoothingEnabled = true; g.drawImage(a.warm, hc - 46 + sin(t * 1.7) * 5, fy + 6, 92, 44); g.globalAlpha = cl(0.7 * e * flick(t * 1.4, 1)); g.drawImage(a.warm, hc - 30 - sin(t * 2.3) * 9, fy + 14, 44, 28); g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; put(g, a.raft, cx, fy);
    }
    g.save(); g.transform(1, 0, -cx / DEPTH, 1, cx * fy / DEPTH, 0); g.drawImage(a.floor.cv, half(a.floor.x - cx), fy + a.floor.y, a.floor.w, a.floor.h); if (f > 0) { g.globalAlpha = f * 0.8; g.drawImage(a.floorF.cv, half(a.floor.x - cx), fy + a.floor.y, a.floor.w, a.floor.h); } g.restore();
    // the eye lies on the wet slates
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = 0.16 + 0.12 * f; g.drawImage(a.cold, EX - cx * EP - 36, fy - 12, 72, 40);
    // heat over the hole
    if (x > -80 && x < 260) { g.globalAlpha = (0.1 + 0.16 * k) * flick(t, 6); g.drawImage(a.warm, hc - 52, fy - 26, 104, 62); g.globalCompositeOperation = 'source-over';
      for (i = 0; i < 9; i++) { v = (i / 9 + t * (0.13 + 0.05 * k)) % 1; u = 16 + v * 34; g.globalAlpha = sm(0, 0.15, v) * sm(1, 0.45, v) * (0.5 + 0.25 * k); g.drawImage(a.puff[v < 0.24 ? 0 : v < 0.55 ? 1 : 2], hc + ((i * 7) % 9 - 4) * 5 - v * v * 46 - u / 2 + sin(t + i * 2) * 3, fy + 15 - v * 74 - u / 2, u, u); } }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    if (x > -80 && x < 260) { n = 5 + flo(k * 5); for (i = 0; i < n; i++) { u = (i * 0.37 + t * (0.9 + (i % 3) * 0.22)) % 1; v = 9 + (i * 5) % 7 + 7 * k; s3(g, hc + ((i * 11) % 17 - 8) * 3 - u * 4, fy + 27 - ((i * 7) % 5) * 2.4 - u * 7, v * (0.7 + 0.3 * u), v * (1.2 + 0.8 * u), i & 1, sm(0, 0.25, u) * sm(1, 0.5, u) * 0.92); } g.globalAlpha = 1; }
    // sparks: they rise, then the wind has them
    n = 16 + flo(k * 26); for (i = 0; i < n; i++) { u = 0.42 + (i % 7) * 0.09; v = (i * 0.618 + t * u) % 1; Z.dot(g, P7.ember[v < 0.35 ? 4 : v < 0.7 ? 3 : 2], hc + (Z.rnd(i, 1, 5) - 0.5) * 50 - v * v * 60 + sin(v * 9 + i) * 4, fy + 20 - v * (50 + (i % 5) * 16), i % 4 && v < 0.8 ? 0.5 : 1, i % 3 ? 0.5 : 1); }
    // rain breaking on the roof
    n = 22 + flo(k * 20); for (i = 0; i < n; i++) { u = t * 9 + i * 0.37; v = u - flo(u); e = flo(u) * 31 + i; x = Z.rnd(e, i, 3) * 184 - 2; y = Z.rnd(e, i, 4); y = 1 + y * y * 31; if (abs(x - hc) < 34 && abs(y - HY) < 10) continue; s2(g, x, fy + y, v, 0.6 + y / 40); }
  }
  function s3(g, x, y, w, h, n, al) { g.globalAlpha = al; g.drawImage(A.flame[n], half(x - w / 2), half(y - h), w, h); }
  function s2(g, x, y, v, s) { var c = P7.steel; if (v < 0.35) { Z.dot(g, c[4], x, y - 2 * s, 0.5, 2 * s); Z.dot(g, c[3], x - 1, y, 2.5, 0.5); } else if (v < 0.7) { Z.dot(g, c[4], x - 1.5 * s, y - 1.5 * s, 0.5, 0.5); Z.dot(g, c[4], x + 1.5 * s, y - 2 * s, 0.5, 0.5); Z.dot(g, c[3], x - 2 * s, y, 4 * s, 0.5); } else { Z.dot(g, c[2], x - 3 * s, y, 1.5 * s, 0.5); Z.dot(g, c[2], x + 1.5 * s, y, 1.5 * s, 0.5); } }

  var NEAR = [0, -96, 0, 318, 1, -230, 1, 236, 0, 440];
  function front(g, t, cx, fy, o) {
    var a = A, k = o.k || 0, i, x, v, s, hc = HX - cx * (1 + HY / DEPTH);
    for (i = 0; i < 7; i++) { v = (i * 0.41 + t * (0.5 + (i % 3) * 0.12)) % 1; Z.dot(g, P7.ember[v < 0.5 ? 4 : 3], hc + (i % 5 - 2) * 9 - v * v * 90, fy + 24 - v * 90, 1, 1); }
    g.imageSmoothingEnabled = true; for (i = 0; i < NEAR.length; i += 2) { s = a.near[NEAR[i]]; x = NEAR[i + 1] - cx * 1.5; if (x > -45 && x < 225) g.drawImage(s.cv, x + s.x, fy + s.y, s.w, s.h); }
    g.globalAlpha = 0.45 + 0.25 * k; ribbon(g, a.mist2, cx * 1.4 + t * 46, fy + 12, 280, 30); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    sheets(g, a.rain[2], t, 520, cx * 1.4, fy, 0.5 + 0.2 * k); sheets(g, a.rain[2], t + 3.1, 600, cx * 1.5 + 77, fy, cl(k * 1.3 - 0.2) * 0.6);
  }

  R.Art.PLACE7[2] = { build: build, back: back, front: front };
  R.Art.LOOK7[2] = function (q, t, cx, fy, o) {
    var f = o.flash || 0, k = o.k || 0, h = HX - cx * (1 + HY / DEPTH);
    q.amb = [0.95 + f * 0.05, 0.98 + f * 0.08, 1.04 + f * 0.14]; q.body = [0.56, 0.6, 0.74]; q.sky = [0.4 + f, 0.52 + f, 0.66 + f];
    R.Lens7.light(h, fy + 16, 80 + 20 * k, (0.42 + 0.4 * k) * flick(t, 2), [1, 0.5, 0.18], true);
    if (f > 0.05) R.Lens7.light(96, fy - 120, 250, 0.4 * f, [0.7, 0.82, 1], true);
    q.ray = { x: EX - cx * EP, y: fy + EY, s: 0.35 * (1 - f), col: [0.6, 0.85, 0.95], len: 0.7 };
    q.fog = 0.42 + 0.15 * k; q.fogC = [0.27, 0.36, 0.44]; q.fogV = 24 + 20 * k; q.fogH = 44; q.lift = [0.002, 0.01, 0.026]; q.con = 1.12; q.sat = 1.08; q.bloom = 0.8; q.vig = 0.5; q.haze = 0.25; q.hazeY = fy + 4;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
