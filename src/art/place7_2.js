// SHOW ME MY RIVAL - place 2 of the seventh fight (ART7.md): THE STORM. "It has already happened."
// A small wet roof, and the sea standing upright around it, stopped in the act of falling. A drowned town hangs in it with its
// windows lit, sideways where the water climbs. The rain hangs in the air and goes on only while the two of you move.
//   The wall is painted six times, one picture for each step of k: a wave that comes further over, until only its eye is open.
//   For the stage: a block of the sea at the end of the roof, its fall and rise, and what happens where it is touched (see `every frame`).
//   A step is changed behind an impact drawing or in a rush of the camera, so nobody sees it lean (see `when it leans`).
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, flo = M.floor, min = M.min, max = M.max, PI = M.PI;
  var Z, P7, RGB, A = null, PXN = 0;
  var DEPTH = 74;                                         // the floor's vanishing line lies this far above it
  // ---------------------------------------------------------------- noise from a table (many octaves, many pixels)
  var LAT = null;
  function lattice() { var i, s = 9127; LAT = new Float32Array(65536); for (i = 0; i < 65536; i++) { s = (M.imul(s, 1103515245) + 12345) | 0; LAT[i] = ((s >>> 8) & 0xffff) / 65535; } }
  function nz(x, y) {
    var i = flo(x), j = flo(y), u = x - i, v = y - j, a, b, c, d, r; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    i &= 255; r = i + 1 & 255; j &= 255; a = LAT[j << 8 | i]; b = LAT[j << 8 | r]; j = j + 1 & 255; c = LAT[j << 8 | i]; d = LAT[j << 8 | r];
    a += (b - a) * u; c += (d - c) * u; return a + (c - a) * v;
  }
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

  function rnd(a, b) { return Z.rnd(a, b, 77); }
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
  function bar(r, x0, y0, x1, y1, w0, w1, z, mat) {
    var dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1, W = max(w0, w1);
    form(r, min(x0, x1) - W, min(y0, y1) - W, max(x0, x1) + W, max(y0, y1) + W, mat, function (X, Y) { var t = cl(((X - x0) * dx + (Y - y0) * dy) / q), d = M.hypot(X - x0 - dx * t, Y - y0 - dy * t), w = w0 + (w1 - w0) * t; return d > w ? OUT : z + sqrt(w * w - d * d); });
  }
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
  function* bands(n, by, f) { for (var y = 0; y < n; y += by) { f(y, min(n, y + by)); yield; } }              // f(from, to): some rows at a time, with a rest after each
  function turned(q) { var c = sheet(q.cv.width, q.cv.height), g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(q.cv, 0, 0); return spr(c, 180 - q.x - q.w, q.y, q.p); }
  function spr(cv, x0, y0, p) { return { cv: cv, x: x0, y: y0, p: p, w: cv.width / 2, h: cv.height / 2 }; }
  function put(g, s, cx, fy, dx, dy) { g.drawImage(s.cv, half(s.x - cx * s.p + (dx || 0)), fy + s.y + (dy || 0), s.w, s.h); }

  // ================================================================ the sea
  // One picture is SW x SH fine pixels: world x SX0.., from SY0 above the floor down to just under it. Six pictures, one for
  // each step of k. What lies over them (seen only in a climb) is one more, `high`: sea, crest, and a hole of night.
  var SX0 = -16, SY0 = -180, SW = 424, SH = 364, SP = 0.09, MX = 104, MY = -119, NS = 6;      // MX, MY: the moon behind the water
  var WATER = null, FOAM = null, NIGHT = null, FALL = null, WN = 26;
  // The wave's edge, from the top of the picture over the crest to the tip, back along the inside and out over the far wall.
  // Left and below of it is water. EDGE0 at k 0, EDGE1 past the middle, EDGE2 when it has closed over you and only its eye is open.
  var EDGE0 = [48, -230, 66, -182, 92, -154, 124, -135, 147, -114, 153, -94, 146, -80, 138, -92, 122, -101, 102, -102, 84, -93, 76, -78, 80, -64, 96, -55, 120, -52, 146, -54, 172, -62, 204, -78, 240, -92];
  var EDGE1 = [156, -230, 186, -190, 212, -160, 226, -134, 220, -108, 204, -86, 180, -72, 172, -84, 154, -96, 134, -101, 114, -97, 102, -87, 100, -74, 112, -65, 130, -61, 150, -61, 174, -66, 204, -80, 240, -96];
  var EDGE2 = [270, -230, 264, -190, 246, -154, 228, -122, 206, -90, 180, -64, 153, -54, 153, -70, 142, -83, 128, -90, 112, -90, 100, -83, 94, -71, 100, -60, 114, -53, 134, -48, 164, -45, 204, -44, 240, -44];
  var TIP = 6;                                            // the point of the edge that is the tip
  function spline(q, n) {                                 // Catmull-Rom through the points, n pieces between two
    var o = [], m = q.length / 2, i, j, k, t, a, b, c, d; for (i = 0; i < m - 1; i++) for (j = 0; j < n; j++) { t = j / n; for (k = 0; k < 2; k++) { a = q[max(0, i - 1) * 2 + k]; b = q[i * 2 + k]; c = q[(i + 1) * 2 + k]; d = q[min(m - 1, i + 2) * 2 + k]; o.push(b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))); } } o.push(q[q.length - 2], q[q.length - 1]); return o;
  }
  // how far every eighth pixel lies from the edge (water > 0), and where along it
  var GW = (SW >> 3) + 2, GH = (SH >> 3) + 3, DF = null, TF = null;
  function field(q, n, r0, r1) {
    var x, y, i, j, X, Y, x0, y0, dx, dy, t, d, b, bt, c, m = q.length / 2; if (!DF) { DF = new Float32Array(GW * GH); TF = new Float32Array(GW * GH); }
    for (y = r0, j = r0 * GW; y < r1; y++) { for (x = 0; x < GW; x++, j++) {
      X = x * 4 + SX0; Y = y * 4 + SY0; b = 1e9; c = false;
      for (i = 0; i < m - 1; i++) {
        x0 = q[i * 2]; y0 = q[i * 2 + 1]; dx = q[i * 2 + 2] - x0; dy = q[i * 2 + 3] - y0; t = cl(((X - x0) * dx + (Y - y0) * dy) / (dx * dx + dy * dy)); d = X - x0 - dx * t; t = (Y - y0 - dy * t); d = d * d + t * t; if (d < b) { b = d; bt = i / n; }
        if ((y0 > Y) !== (y0 + dy > Y) && X < x0 + (Y - y0) / dy * dx) c = !c;                                    // crossings to the right of the point
      }
      if (Y >= y0 + dy) c = !c;                                                                                   // the far side, down from the last point
      DF[j] = sqrt(b) * (c ? 1 : -1); TF[j] = bt;
    } }
  }
  // ---------------------------------------------------------------- the town: few, large, each with a roof of its own
  // b = { d, w, h, x0, y0 }. A house is stamped whole, turned the way the water holds it. A pixel holds its tone, + 2 where a window is lit.
  // kind: 0 a gable, 1 a long roof with dormers, 2 a church with its spire, 3 a clock tower
  function tbuf(w, h, x0, y0) { return { d: new Float32Array(w * h), w: w, h: h, x0: x0, y0: y0 }; }
  function win(u, v, seed, half_, h, dark) {              // windows in rows: 2.5 x 4 units, lit in runs of neighbours
    var n = max(1, flo((half_ * 2 - 3) / 5)), a = -n * 2.5, i = flo((u - a) / 5), j = flo((v - 3.5) / 7.5), p = u - a - i * 5, q = v - 3.5 - j * 7.5, r;
    if (i < 0 || i >= n || j < 0 || v > h - 2.5 || p < 1 || p > 4 || q > 4.6) return 0; if (q > 4 && (p < 1.5 || p > 3.5)) return 0;
    r = rnd(j * 17 + 3, seed); if (dark || r > 0.72) return 1; r = flo(rnd(j * 29 + 7, seed) * n); return i >= r && i <= r + 1 + flo(n / 3) ? 2 : 1;
  }
  function gable(u, v, w, h, rise, c, seed, dark) {        // tone of a house that is w wide: 0 = nothing there
    var e = abs(u) / (w / 2), o, q;
    if (v <= h) { if (e > 1) return 0; q = win(u, v, seed, w / 2, h, dark); if (q === 2) return 2.9; if (q === 1) return c * 0.34; o = u > w * 0.28 ? 0.5 : 0.72; if (v > h - 1) o = 0.3; if (e > 1 - 1.4 / w * 2) o *= u < 0 ? 1.5 : 0.7; return c * o; }
    o = (v - h) / rise; if (o > 1 || e > 1.16 * (1 - o) + 0.02) return 0; q = 1.16 * (1 - o) - e; if (q < 2.6 / w) return c * (u < 0 ? 1.75 : 0.85);      // the edge of the roof catches the light
    if (u * u + (v - h - rise * 0.32) * (v - h - rise * 0.32) < 3.2) return dark ? c * 0.4 : 2.9; return c * (u < 0 ? 1.12 : 0.6) * (mod(v, 2.5) < 0.5 ? 0.86 : 1);
  }
  function house(b, bx, by, ang, w, h, kind, c, seed, dark) {     // foot in the middle, radians from upright, units
    var s = sin(ang), k = cos(ang), top = h + (kind === 2 ? 44 : kind === 3 ? 30 : w * 0.9), R0 = sqrt(top * top + w * w / 2) + 3, x, y, X, Y, u, v, f, e, o, tw, x0 = max(0, flo((bx - R0 - b.x0) * 2)), x1 = min(b.w - 1, (bx + R0 - b.x0) * 2), y0 = max(0, flo((by - R0 - b.y0) * 2)), y1 = min(b.h - 1, (by + R0 - b.y0) * 2);
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
      X = x / 2 + b.x0 - bx + 0.25; Y = y / 2 + b.y0 - by + 0.25; u = X * k + Y * s; v = X * s - Y * k; if (v < -7 || v > top || abs(u) > w / 2 * 1.2 + 1) continue; f = 0;
      if (v < 0) f = abs(u) < w / 2 ? c * 0.3 : 0;                                                                 // what it stood on came along
      else if (kind === 0) { if (abs(u - w * 0.27) < 1.7 && v > h + w * 0.3 && v < h + w * 0.86) f = c * (u < w * 0.27 ? 1 : 0.6); e = gable(u, v, w, h, w * 0.9, c, seed, dark); f = e || f; }
      else if (kind === 1) {
        if (v <= h) f = gable(u, v, w, h, 1, c, seed, dark); else { o = (v - h) / 13; e = abs(u) / (w / 2); if (o <= 1 && e < 1.08 - o * 0.3) f = c * (1.08 - o * 0.3 - e < 2.4 / w ? (u < 0 ? 1.7 : 0.8) : o > 0.88 ? 1.7 : mod(v, 2.5) < 0.5 ? 0.76 : 0.92);
          e = mod(u + w / 2, w / 2) - w / 4; o = v - h - 1; if (o > 0 && o < 8 && abs(e) < 3) { if (o > 5) f = abs(e) < 3 - (o - 5) ? c * 1.7 : f; else f = abs(e) < 1.6 && o > 0.6 ? (dark ? c * 0.3 : 2.9) : c * 0.6; } if (!f && abs(abs(u) - w * 0.3) < 1.7 && v < h + 18) f = c * 0.8; }
      } else if (kind === 2) {                                                                                      // nave at the back, tower with a spire before it
        tw = w * 0.42; e = u + w * 0.24; if (abs(e) < tw / 2 && v < h + 12) { f = c * (e < -tw / 2 + 1 ? 1.5 : e < tw * 0.2 ? 0.85 : 0.55); o = v - h; if (abs(e) < 1.8 && o > 1 && o < 9 - abs(e)) f = dark ? c * 0.3 : 2.9; if (o > 11 || abs(o) < 0.6) f = c * 1.5; if (abs(e) < 1.3 && v > 6 && v < 14) f = c * 0.3; }
        else if (v >= h + 12) { o = (v - h - 12) / 32; if (abs(e) < tw * 0.58 * (1 - o)) f = c * (e < -tw * 0.58 * (1 - o) + 1 ? 1.75 : e < 0 ? 1.05 : 0.6); }
        else { e = u - w * 0.12; if (abs(e) < w * 0.4) { f = gable(e, v, w * 0.76, h - 8, w * 0.6, c, seed, true); if (f && v > 5 && v < h - 10 && mod(e + 1.6, 6) < 3.2) f = dark ? c * 0.34 : 2.9; } }
      } else { if (v < h + 10) { if (abs(u) < w / 2) { f = c * (u < -w / 2 + 1 ? 1.5 : u < w * 0.2 ? 0.8 : 0.52); o = v - h - 1; e = u * u + o * o; if (e < 30) f = e < 20 ? (abs(u) < 0.5 && o > -0.5 && o < 3.6 || abs(o) < 0.5 && u > -0.5 && u < 2.6 ? 0.05 : 2.9) : c * 1.6; else if (v < h - 7 && abs(u) < 1.5 && mod(v, 9) < 5) f = c * 0.34; if (v > h + 8.6) f = c * 1.6; } }
        else { o = (v - h - 10) / 20; if (abs(u) < w * 0.6 * (1 - o * o)) f = c * (u < -w * 0.6 * (1 - o * o) + 1.2 ? 1.75 : u < 0 ? 1.05 : 0.6); } }
      if (f) b.d[y * b.w + x] = f;
    }
  }
  var TOWN = null, CX = 118, CY = -78;
  // t runs around the wave from its foot on the right, below, up the left and over: angle, width, height, kind
  var ROUND = [0.62, 28, 14, 1, 1.0, 24, 16, 0, 1.4, 30, 13, 1, 1.8, 24, 16, 0, 2.2, 26, 17, 0, 2.55, 28, 14, 1, 2.86, 24, 20, 0, 3.16, 26, 15, 2, 3.46, 30, 15, 1, 3.76, 21, 17, 3, 4.1, 27, 14, 0, 4.46, 32, 13, 1, 4.86, 27, 15, 0, 5.26, 26, 11, 2];
  function* town() {
    var a = TOWN = tbuf(SW, SH, SX0, SY0), i, t, n, x, y;
    for (i = 0, n = 0; i < ROUND.length; i += 4, n++) { t = ROUND[i]; x = 113 * cos(t); y = 82 * sin(t); house(a, CX + x, CY + y, M.atan2(y * 1.9, x) - PI / 2 + (rnd(n, 6) - 0.5) * 0.1, ROUND[i + 1], ROUND[i + 2], ROUND[i + 3], 0.5, n + 5, false); if (n & 1) yield; }
  }
  // torn lace: bright threads between cells that lie around scattered points. -> 0 on a thread, growing into the holes
  function lace(x, y) {
    var i = flo(x), j = flo(y), a = 9, b = 9, u, v, d, p, q, h;
    for (q = j - 1; q <= j + 1; q++) for (p = i - 1; p <= i + 1; p++) { h = (q * 57 + p * 131) & 65535; u = p + LAT[h] - x; v = q + LAT[(h + 7919) & 65535] - y; d = u * u + v * v; if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    return sqrt(b) - sqrt(a);
  }
  function lampAt(x, y, r) { x = (x - MX) / 1.15; y -= MY; return M.exp(-(x * x + y * y) / (r * r)); }
  function put3(D, i, l, v) { var q = M.round(cl(v) * (l.n - 1)) * 3; D[i] = l[q]; D[i + 1] = l[q + 1]; D[i + 2] = l[q + 2]; }
  // the moon: x, y from its middle, r its size, w how much water lies before it. A hard edge, seas on it, the shadow of its own side.
  function moonAt(x, y, r, w) {
    var a, d; if (w) { a = flo((y + 40) / 2.5); x += (LAT[a * 7 & 255] - 0.5) * w; }                                 // the water cuts it into slices that do not quite meet
    d = x * x + y * y; if (d > r * r) return 0; d = sqrt(d) / r; a = 0.92; if (d > 0.9) a = 1;
    if (M.hypot(x + r * 0.28, (y + r * 0.3) * 1.25) < r * 0.36 || M.hypot(x - r * 0.18, y + r * 0.06) < r * 0.24 || M.hypot((x + r * 0.1) * 0.8, y - r * 0.44) < r * 0.24) a = 0.66; if (M.hypot(x - r * 0.4, y - r * 0.4) < r * 0.1) a = 0.74;
    if (M.hypot(x + r * 0.42, y + r * 0.34) > r * 1.12) a *= 0.72; return a;
  }
  // what is the same in all six: how the water bends things, and the light of the moon in it
  var WARP = null, LAMP = null;
  function bend() { var x, y, i; NX = new Float32Array(SW); NY = new Float32Array(SH); for (x = 0; x < SW; x++) NX[x] = M.exp(-(x / 2 + SX0 - MX) * (x / 2 + SX0 - MX) / 3600); for (y = 0; y < SH; y++) NY[y] = M.exp(-(y / 2 + SY0 - MY) * (y / 2 + SY0 - MY) / 3600); WARP = new Float32Array(SW * SH); LAMP = new Float32Array(SW * SH); for (y = 0, i = 0; y < SH; y++) for (x = 0; x < SW; x++, i++) { WARP[i] = nz((x / 2 + SX0) * 0.16, (y / 2 + SY0) * 0.16) - 0.5; LAMP[i] = lampAt(x / 2 + SX0, y / 2 + SY0, 32); } }
  // a wave with sky left in it. u 0..1: how far it has come over
  // (The loops over pixels are plain functions, a band of rows at a time: a generator that stops in the middle of a loop runs slowly.)
  function* wave(n, u) {
    var q = [], i, y, e = u < 0.6 ? u / 0.6 : (u - 0.6) / 0.4, E0 = u < 0.6 ? EDGE0 : EDGE1, E1 = u < 0.6 ? EDGE1 : EDGE2, cv = sheet(SW, SH), g = cv.getContext('2d'); if (!SEA) SEA = g.createImageData(SW, SH);
    e = e * e * (3 - 2 * e); for (i = 0; i < E0.length; i++) q.push(E0[i] + (E1[i] - E0[i]) * e);
    q = spline(q, 5); field(q, 5, 0, GH >> 1); yield; field(q, 5, GH >> 1, GH); yield;
    for (y = 0; y < SH; y += 52) { waveRows(SEA.data, u, y, min(SH, y + 52)); yield; }
    small(SEA.data, n); g.putImageData(SEA, 0, 0); A.sea[n] = cv;
  }
  var SEA = null, NX = null, NY = null;                   // one sheet of pixels for all of them; the glow of the night around the moon, across and down
  function waveRows(D, u, ya, yb) {
    var i, x, y, X, Y, d, t, r, a, dx, dy, Cx = 118 + 14 * u, Cy = -78, k, v, m, w, c, f, s, tr, b, wx, wy, h, fw, l, em = RGB[P7.ember[4]], go = RGB[P7.gold[4]], TC = TOWN.d, ca = cos(u * 0.34), sa = sin(u * 0.34), side, s2, s3, s4, near;
    for (y = ya, i = ya * SW * 4; y < yb; y++) { Y = y / 2 + SY0; s2 = 0.075 + 0.045 * sm(0, -120, Y); s3 = 0.3 + 0.7 * sm(-26, -84, Y); s4 = 0.09 + 0.2 * sm(-110, -52, Y); near = abs(Y - MY) < 18; for (x = 0; x < SW; x++, i += 4) {
      X = x / 2 + SX0; dx = (x & 7) / 8; dy = (y & 7) / 8; k = (y >> 3) * GW + (x >> 3);
      d = (DF[k] * (1 - dx) + DF[k + 1] * dx) * (1 - dy) + (DF[k + GW] * (1 - dx) + DF[k + GW + 1] * dx) * dy; t = TF[(y + 4 >> 3) * GW + (x + 4 >> 3)];
      wx = WARP[i >> 2]; wy = WARP[(i >> 2) + 9000] || 0; d += wx * 5;
      m = LAMP[i >> 2]; D[i + 3] = 255; f = 0; 
      if (d < 19.1 && d > -4 && (fw = t < 12 ? 2.6 + 8 * M.exp(-(t - TIP) * (t - TIP) / 3.4) : 1.4, d < fw * 1.8)) {                 // foam is thick at the tip, a rope along the rest
        if (d > 0) { l = d / fw; f = d < 1.6 ? 1 : l < 0.62 ? 0.72 : 0; if (l > 0.3 && nz(X * 0.3 + 5, Y * 0.3) < 0.3 + 0.34 * (l - 0.3)) f = 0; else if (!f && lace((X + wx * 4) * 0.17, (Y + wy * 4) * 0.17) < 0.22 * (1.8 - l) * 0.6) f = 0.5; }
        else if (t > 1 && t < 9.5 && nz(X * 0.42 + 9, Y * 0.42) > 0.66 - d * 0.06) f = 0.9; }                       // a few flecks thrown ahead of it
      if (d <= 0 && !f) {                                                                                   // the night that is left
        r = (s4 + 0.2 * NX[x] * NY[y]) * (1 - 0.3 * u); put3(D, i, NIGHT, flo(r * 26 + nz(X * 0.03 + 3, Y * 0.12)) / 26); if (rnd(x >> 1, y >> 1) > 0.9965 && Y < -64) put3(D, i, NIGHT, (x ^ y) & 1 ? 0.5 : 0.9); continue; }
      dx = (X - Cx) / 1.28; dy = Y - Cy; r = sqrt(dx * dx + dy * dy); a = M.atan2(dy, dx);
      // light that comes through: the thinner the water the more; behind the town it is a pale street of light, so that the roofs stand before it
      tr = d < 120 ? M.exp(-max(0, d) / 20) : 0; b = nz(a * 4.2 + wx * 0.5, r * 0.13); side = r > 34 && r < 112 ? sm(34, 58, r) * sm(112, 78, r) : 0;
      v = s2 + tr * (0.1 + 0.34 * m) + 0.12 * m ; v *= 1 - 0.5 * side; v += (flo(b * 4) - 1.5) * 0.028 * (1 + 2.4 * v);      // flat bands along the way the water climbs
      if (r < 60 && abs(2 * nz(a * 1.5 + 30 + wx * 0.4, r * 0.24 + wx) - 1) < 0.07) v += 0.05 + 0.18 * m;
      dx = X - CX; dy = Y - CY; h = CX + dx * ca + dy * sa * 1.22 + wx * 1.4; k = CY - dx * sa / 1.22 + dy * ca + wy * 1.4; k = flo((k - SY0) * 2); h = flo((h - SX0) * 2); c = k >= 0 && k < SH && h >= 0 && h < SW ? TC[k * SW + h] : 0; w = c >= 2;
      if (c > 0) { l = d > 9 ? 1 : sm(2, 9, d); s = s3 * l; v += ((w ? 0.5 : c * 0.95 + 0.03 + 0.1 * m) - v) * (0.45 + 0.55 * s) * l; }
      put3(D, i, WATER, v);
      if (w && s > 0.08) { s = 0.42 + 0.58 * s; c = nz(X * 0.05, Y * 0.05) > 0.52 ? go : em; D[i] += (c[0] - D[i]) * s; D[i + 1] += (c[1] - D[i + 1]) * s; D[i + 2] += (c[2] - D[i + 2]) * s; }
      if (near && abs(X - MX) < 18) { s = moonAt(X - MX, Y - MY, 11.5, 2.2); if (s && d > 2) put3(D, i, NIGHT2, s); else { s = M.hypot(X - MX, Y - MY); if (s > 15.5 && s < 16.5 && d > 4 && !(flo(a * 9) & 1)) put3(D, i, WATER, 0.62); } }
      if (f) put3(D, i, FOAM, f * (0.5 + 0.42 * min(1, m * 1.4)));
    } }
  }
  var NIGHT2 = null;                                      // the moon's own ramp
  // things that give the size: a lighthouse at the foot of the wall, birds that hang in the air
  function small(D, n) {
    function dot(X, Y, c, k) { var i = (flo((Y - SY0) * 2) * SW + flo((X - SX0) * 2)) * 4; c = RGB[c]; k = k || 1; D[i] += (c[0] - D[i]) * k; D[i + 1] += (c[1] - D[i + 1]) * k; D[i + 2] += (c[2] - D[i + 2]) * k; }
    var i, x, y, w, X, Y, s, B = [112, -80, 1, 119, -84, 1, 124, -79, 0, 131, -83, 1, 106, -76, 0];
    for (i = 0; i < B.length; i += 3) { X = B[i] + n * 1.8; Y = B[i + 1] + n; s = B[i + 2]; w = s ? 4 : 3; for (x = -w; x <= w; x++) dot(X + x / 2, Y - (abs(x) === w ? 0 : x ? 0.5 : 0), P7.steel[4], abs(x) === w ? 0.5 : 0.9); }
    X = 166; for (y = 0; y < 22; y++) { w = y > 18 ? 1 : 1.5 + (18 - y) * 0.06; for (x = -w; x <= w; x += 0.5) dot(X + x / 2, -6 - y / 2, y === 17 || y === 18 ? P7.ember[4] : y % 7 < 3 ? P7.steel[3] : P7.steel[2], x > 0 && y < 17 ? 0.5 : 0.9); }
    for (x = -14; x <= 14; x++) for (y = 0; y < 5 - abs(x) * 0.3 + LAT[x + 60] * 2; y++) dot(X + x / 2, -3 - y / 2, P7.night[0]);
    for (x = 0; x < 60; x++) for (y = -x / 9 | 0; y <= x / 9; y++) dot(X - 1.5 - x / 2, -14.5 + y / 2, P7.gold[4], 0.3 * (1 - x / 60));
  }
  // Over the wall: a second lip of sea, a last street of the town the right way up in it, the crest, and night. Rows HY0 .. -164.
  var HY0 = -352, HH = 376;
  // Its lowest rows belong to the place itself (a tall telephone sees them all the time), the rest is painted later.
  var HIGH = null, HLOW = (-182 - HY0) * 2;
  function highInk() {
    var b = tbuf(SW, HH, SX0, HY0), cv = sheet(SW, HH), g = cv.getContext('2d'), id = g.createImageData(SW, HH), D = id.data, i, x, y, X, Y, lip, top, d, v, f, c, wx, n, r, LX = new Float32Array(SW), TX = new Float32Array(SW), em = RGB[P7.ember[4]], H = [2, 30, 24, 0, 34, 32, 18, 1, 66, 28, 18, 2, 98, 30, 16, 1, 130, 24, 24, 0, 160, 26, 18, 3, 190, 32, 22, 0];
    HIGH = { b: b, cv: cv, g: g, id: id, H: H, rows: rows };
    for (x = 0; x < SW; x++) { X = x / 2 + SX0; LX[x] = -166 - 24 * M.pow(abs(sin((X - 6) * 0.0222)), 1.5); TX[x] = -246 - 0.0042 * (X - 92) * (X - 92) + (nz(X * 0.07, 9) - 0.5) * 12; }
    function rows(ya, yb) { for (y = ya, i = ya * SW * 4; y < yb; y++) { Y = y / 2 + HY0; for (x = 0; x < SW; x++, i += 4) {
      X = x / 2 + SX0; wx = WARP[(y * SW + x) % (SW * SH)]; lip = LX[x] + wx * 6; top = TX[x] + wx * 6; if (Y > lip + 5) continue; if (Y < top - 16) { n = rnd(x >> 1, y >> 1); put3(D, i, NIGHT, n > 0.9945 ? (n > 0.998 ? 1 : 0.62) : flo((0.05 + 0.2 * M.exp((Y - top) / 26)) * 26 + nz(X * 0.03, Y * 0.1)) / 26); D[i + 3] = 255; continue; }
      D[i + 3] = 255; f = 0; d = lip - Y; if (d < 0) { if (nz(X * 0.42, Y * 0.42) > 0.66 - d * -0.06) f = 0.8; else { D[i + 3] = 0; continue; } } else if (d < 1.6) f = 0.9; else if (d < 5 && nz(X * 0.3, Y * 0.3) > 0.36) f = 0.6; else if (d < 12 && lace(X * 0.17, Y * 0.17) < 0.16 * (1 - d / 14)) f = 0.45;
      d = Y - top; if (d < 0 && !f) {                                                                       // the hole of night
        r = 0.05 + 0.2 * M.exp(d / 26); put3(D, i, NIGHT, flo(r * 26 + nz(X * 0.03, Y * 0.1)) / 26); n = rnd(x >> 1, y >> 1); if (n > 0.9945) put3(D, i, NIGHT, n > 0.998 ? 1 : 0.62); if (d > -4 && nz(X * 0.42 + 3, Y * 0.42) > 0.7 - d * 0.05) put3(D, i, FOAM, 0.85); continue; }
      if (d < 1.8) f = max(f, 1); else if (d < 7 && nz(X * 0.3 + 60, Y * 0.3) > 0.3 + d * 0.03) f = max(f, 0.74); else if (d < 16 && lace((X + wx * 4) * 0.15, Y * 0.17) < 0.2 * (1 - d / 18)) f = max(f, 0.5);
      v = 0.13 + 0.34 * M.exp(-d / 12) + 0.16 * sm(-186, -240, Y) + (flo(nz(X * 0.03 + wx * 0.4, Y * 0.12) * 4) - 1.5) * 0.04; c = b.d[y * SW + x]; if (c > 0) v = c >= 2 ? 0.5 : c * 0.95 + 0.03; put3(D, i, WATER, v); if (c >= 2) { D[i] = em[0]; D[i + 1] = em[1]; D[i + 2] = em[2]; }
      if (f) put3(D, i, FOAM, f * 0.82);
    } } }
  }
  function highLow() { highInk(); HIGH.rows(HLOW, HH); HIGH.g.putImageData(HIGH.id, 0, 0); A.high = HIGH.cv; }
  function* highRest() {
    var i, H = HIGH.H; for (i = 0; i < H.length; i += 4) { house(HIGH.b, H[i], -190 - 0.0032 * (H[i] - 92) * (H[i] - 92), 0, H[i + 1], H[i + 2], H[i + 3], 0.3, i + 90, false); yield; }
    yield* bands(HLOW, 34, HIGH.rows); HIGH.g.putImageData(HIGH.id, 0, 0); HIGH = null;
  }
  // ---------------------------------------------------------------- the end of the roof: the sea as a block of glass
  // x 0 = the face they are slammed into. From -14 (foam that stands out) to 50, 400 units high, so that no climb sees a house twice.
  var BX0 = -14, BW = 128, BH = 800;
  function* block() {
    var b = tbuf(BW, BH, BX0, 0), cv = sheet(BW, BH), g = cv.getContext('2d'), id = g.createImageData(BW, BH), D = id.data, i, x, y, X, Y, e, d, v, c, f, t, em = RGB[P7.ember[4]], go = RGB[P7.gold[4]], q, H = [16, 28, 16, 0, 46, 28, 13, 1, 75, 24, 18, 0, 103, 26, 8, 2, 133, 30, 14, 1, 163, 26, 19, 0, 190, 22, 9, 3, 218, 30, 14, 0, 249, 28, 12, 1, 279, 28, 7, 2, 310, 30, 17, 0, 341, 28, 14, 1, 371, 26, 20, 0];
    function np(a, Y, s, o) { var t = sm(340, 400, Y); return t ? nz(a, Y * s + o) * (1 - t) + nz(a, (Y - 400) * s + o) * t : nz(a, Y * s + o); }
    for (i = 0; i < H.length; i += 4) { house(b, 38, H[i], -PI / 2, H[i + 1], H[i + 2], H[i + 3], 0.3, i + 7, false); if (i % 8 === 4) yield; }
    yield* bands(BH, 100, function (ya, yb) { for (y = ya, i = ya * BW * 4; y < yb; y++) { Y = y / 2; e = (np(1, Y, 0.05, 3) - 0.5) * 5 + (np(5, Y, 0.19, 60) - 0.5) * 2.4; for (x = 0; x < BW; x++, i += 4) {
      X = x / 2 + BX0; d = X - e; f = 0; if (d < -9) continue; q = np(X * 0.34 + 8, Y, 0.3, 0);
      if (d < -4) { if (q > 0.7 - (d + 4) * 0.05) { D[i + 3] = 255; put3(D, i, FOAM, 0.8); } continue; }              // thrown out of the face, and hanging
      D[i + 3] = 255;
      if (d < 3) { v = 0.3 + 0.1 * (d + 4) / 7 + (flo(np(X * 0.5, Y, 0.045, 20) * 4) - 1.5) * 0.09; if (d < -3) f = 0.8; else if (q > 0.6) f = 0.55; put3(D, i, WATER, v); }      // the face itself, seen nearly from the side
      else if (d < 4) { put3(D, i, FOAM, np(3, Y, 0.09, 5) > 0.3 ? 1 : 0.6); continue; }                                        // the edge of the cut
      else {
        v = 0.12 + 0.42 * M.exp(-(d - 4) / 5.5) + 0.1 * sm(40, 14, d); t = d + (np(d * 0.02, Y, 0.03, 40) - 0.5) * 12; v += (flo(mod(t, 11) / 11 * 3) - 1) * 0.03 + (d < 13 && mod(t, 5.5) < 0.8 ? 0.13 : 0);      // layers, like a block of ice
        c = b.d[y * BW + x]; if (c > 0) v = c >= 2 ? 0.5 : c * 0.95 + 0.05; put3(D, i, WATER, v); if (c >= 2) { c = nz(Y * 0.04, 1) > 0.5 ? go : em; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; }
      }
      if (f) put3(D, i, FOAM, f);
    } } });
    g.putImageData(id, 0, 0); A.block = cv; yield;
    // where it stands on the slates: the cut goes on to the front, foam at its foot, its light on the wet roof. Rows -8 .. 34
    A.foot = paint(168, 84, function (x, y, o) {
      var X = x / 2 - 34, Y = y / 2 - 8, s = max(0, Y) * 0.55, edge = X - s - 2, n = nz(X * 0.24, Y * 0.36), low = 9 + n * 3, v; if (edge > -3 && Y < low && Y > -3 + n * 4) { v = Y > low - 2.4 || edge < 1 ? 1 : 0; put4(o, v ? FOAM : WATER, v ? (n > 0.42 ? 0.95 : 0.6) : 0.2 + 0.2 * M.exp(-edge / 6)); o[3] = 1; return; }
      if (edge > -9 - n * 6 && edge <= -3 && Y > -1.5 && Y < low - 1 && n > 0.4) { put4(o, FOAM, n > 0.55 ? 0.85 : 0.55); o[3] = 1; return; }
      if (Y > 0) { v = M.exp(-abs(edge - 4) / 13) * sm(34, 8, Y) * (nz(X * 0.12, Y * 0.5) > 0.45 ? 0.5 : 0.24); if (v > 0.03) { put4(o, WATER, 0.62); o[3] = v; } }
    });
  }
  function put4(o, l, v) { var q = M.round(cl(v) * (l.n - 1)) * 3; o[0] = l[q]; o[1] = l[q + 1]; o[2] = l[q + 2]; }

  // ================================================================ it comes down: seven drawings, in flat tones like cut paper
  var FW = 424, FY0 = -176, FH = 428;
  function ink() { return new Float32Array(FW * FH); }
  function blob(T, x, y, r, v) { var X = (x - SX0) * 2, Y = (y - FY0) * 2, a, b, y0 = max(0, M.ceil(Y - r * 2)), y1 = min(FH - 1, flo(Y + r * 2)), x0 = max(0, M.ceil(X - r * 2)), x1 = min(FW - 1, flo(X + r * 2)); r *= r * 4; for (b = y0; b <= y1; b++) for (a = x0; a <= x1; a++) if ((a - X) * (a - X) + (b - Y) * (b - Y) <= r) T[b * FW + a] = v; }
  // Claws of foam: tapering arcs that hook at the end, a few smaller ones on the back. All of a drawing are gathered first and
  // inked together: one dark contour around the lot, then the shaded side, then the light, so that they are one body.
  var CLAWS = [];
  function claw(x, y, a, len, w, bend, seed, lv) {
    var n = max(5, flo(len * 1.3)), P = [], i, t, s, c = lv || 0, st = len / n, sg = bend > 0 ? 1 : -1; P.sg = sg;
    for (i = 0; i <= n; i++) { t = i / n; P.push(x, y, a, w * M.pow(1 - t, 0.85) + 0.3); a += bend / n * (0.25 + 2.2 * t * t); x += cos(a) * st; y += sin(a) * st; }
    CLAWS.push(P); if (!c) for (i = 0; i < 3; i++) { s = flo(n * (0.2 + 0.2 * i + 0.1 * rnd(seed, i))) * 4; claw(P[s], P[s + 1], P[s + 2] - sg * (0.5 + 0.2 * i), len * (0.5 - 0.09 * i), P[s + 3] * 0.55, bend * 1.1, seed + i + 9, 1); }
    for (i = 0; i < 3 - c; i++) CLAWS.push([x + cos(a - 0.5 * i * sg) * (2.5 + 5 * i), y + sin(a) * (3 + 5 * i), a, (1.5 - 0.4 * i) * (c ? 0.6 : 1)]);
  }
  function* inkClaws(T) {
    var p, i, s, P, r, t, g; for (p = 0; p < 3; p++, yield) for (i = 0; i < CLAWS.length; i++) for (P = CLAWS[i], g = P.sg || 1, s = 0; s < P.length; s += 4) { r = P[s + 3]; t = P[s + 2]; if (p === 0) blob(T, P[s], P[s + 1], r + 0.8, 0.2); else if (p === 1) blob(T, P[s], P[s + 1], r, 0.66); else if (r > 0.6) blob(T, P[s] + sin(t) * r * 0.34 * g, P[s + 1] - cos(t) * r * 0.34 * g, r * 0.68, 1); }
    CLAWS.length = 0;
  }
  // Falling water down to the line L(x): broad sheets, threads in them, holes that the light comes through.
  function* body(T, L, sd, hole) {
    var x, y, i, X, Y, d, l, v, h, s; yield* bands(FW, 60, function (xa, xb) { for (x = xa; x < xb; x++) { X = x / 2 + SX0; l = L(X) + (nz(X * 0.1, sd) - 0.5) * 14; for (y = 0; y < FH; y++) {
      Y = y / 2 + FY0; d = l - Y; if (d < 0) break; i = y * FW + x; s = nz((X + d * 0.12) * 0.075 + sd, Y * 0.013); v = 0.16 + 0.17 * flo(s * 4.4) * 0.8 + (nz(X * 0.62, Y * 0.022 + sd) > 0.7 ? 0.2 : 0);
      if (d < 9) v = max(v, d < 3 ? 1 : 0.8); else if (d < 26 && nz(X * 0.24, Y * 0.06) > 0.44) v = max(v, 0.66);
      if (hole && d > 14) { h = nz(X * 0.05 + sd * 3, Y * 0.028 + sd) - hole; if (h < 0) { T[i] = 0; continue; } if (h < 0.05) v = h < 0.022 ? 1 : 0.78; }
      T[i] = v;
    } } });
  }
  function* bake(T, f) { yield; var cv = sheet(FW, FH), g = cv.getContext('2d'), id = g.createImageData(FW, FH), D = id.data; yield* bands(FW * FH, FW * 143, function (a, b) { for (var i = a; i < b; i++) if (T[i] > 0) { put3(D, i * 4, FALL, T[i]); D[i * 4 + 3] = 255; } }); g.putImageData(id, 0, 0); f.push(cv); yield; }
  var HITX = 96;                                          // where it strikes
  function* falling() {
    var T, x, y, i, X, Y, a, r, q, v, n, f = A.fall = [], L;
    // 0: the crest arrives over your head
    T = ink(); L = function (X) { return -104 - 0.0034 * (X - 76) * (X - 76); }; 
    for (i = 0; i < 11; i++) { X = -10 + i * 20 + rnd(i, 8) * 9; claw(X, L(X) - 10, PI / 2 + (76 - X) * 0.005, 20 + rnd(i, 1) * 26 - abs(X - 76) * 0.06, 4 + 4 * rnd(i, 1), X < 76 ? 1.9 : -1.9, i); } yield* inkClaws(T); yield; yield* body(T, L, 3, 0.3); yield* bake(T, f);
    // 1: the whole weight, sheets and holes, claws to the ground
    T = ink(); L = function (X) { return -46 - 0.0042 * (X - 88) * (X - 88); }; 
    for (i = 0; i < 9; i++) { X = -6 + i * 24 + rnd(i, 6) * 10; claw(X, L(X) - 14, PI / 2 + (88 - X) * 0.008, 30 + rnd(i, 2) * 34 - abs(X - 88) * 0.08, 6 + 6 * rnd(i, 2), X < 88 ? 1.7 : -1.7, i + 20); } yield* inkClaws(T); yield; yield* body(T, L, 8, 0.36); yield* bake(T, f);
    // 2: it strikes
    T = ink(); yield* body(T, function () { return 60; }, 12, 0);
    for (i = 0; i < 9; i++) { a = PI + 0.22 + i * 0.34; claw(HITX + cos(a) * 28, sin(a) * 28, a, 62 + rnd(i, 5) * 58, 9 + 6 * rnd(i, 5), i < 4 ? -1.2 : 1.2, i + 40); } yield* inkClaws(T);
    yield* bands(FH, 62, function (ya, yb) { for (y = ya, i = ya * FW; y < yb; y++) for (x = 0; x < FW; x++, i++) { X = x / 2 + SX0 - HITX; Y = y / 2 + FY0 - 2; a = M.atan2(Y * (Y > 0 ? 3 : 1), X); r = sqrt(X * X + Y * Y * (Y > 0 ? 9 : 1)); n = nz(a * 5 + 20, 4); q = nz(a * 13 + 40, 8); v = 40 + 130 * n * n * n * 1.5 + 30 * q * q + 40 * M.pow(abs(cos(a)), 6); if (r < v) T[i] = r < v * 0.8 - 3 ? (nz(a * 24 + 9, r * 0.012) > 0.76 && r > 24 ? 0.8 : 1) : 0.8; } });
    yield* bake(T, f);
    // 3: white
    T = ink(); yield* bands(FH, 86, function (ya, yb) { for (y = ya, i = ya * FW; y < yb; y++) for (x = 0; x < FW; x++, i++) { X = x / 2 + SX0 - HITX; Y = y / 2 + FY0 - 2; a = M.atan2(Y, X); r = sqrt(X * X + Y * Y); n = nz(a * 15 + 60, r * 0.006); T[i] = r > 40 + 90 * (1 - n) && n > 0.62 ? (n > 0.76 ? 0.66 : 0.8) : 1; } }); yield* inkClaws(T); yield* bake(T, f);
    // 4: the white tears open; what went down comes up again
    T = ink(); v = [26, 84, -0.5, 58, 122, -0.26, 98, 148, 0.1, 138, 112, 0.32, 172, 80, 0.55]; for (i = 0; i < 15; i += 3) claw(v[i], 6, -PI / 2 + v[i + 2] * 0.5, v[i + 1], 13, v[i + 2] < 0 ? -1.8 : 1.8, i + 60); yield* inkClaws(T); yield;
    yield* bands(FH, 62, function (ya, yb) { for (y = ya, i = ya * FW; y < yb; y++) { Y = y / 2 + FY0; for (x = 0; x < FW; x++, i++) {
      X = x / 2 + SX0 - HITX; a = M.atan2(min(Y - 24, -2), X * 0.8); r = sqrt(X * X + Y * Y); n = nz(a * 6 + 30, r * 0.016) * 0.62 + nz(a * 17 + 9, r * 0.05) * 0.38; q = 0.62 - 0.1 * sm(40, 90, r) + 0.12 * sm(120, 190, r);                          // rags of white, torn outwards
      if (Y > -20 + 14 * nz(X * 0.1, 6) || n > q) { v = Y > -10 ? nz(X * 0.16, Y * 0.3) > 0.62 : n < q + 0.035; T[i] = v ? 0.7 : 1; } } } });
    yield* bake(T, f);
    // 5: it runs off the roof; the last of it is still in the air
    T = ink(); for (y = (0 - FY0 - 16) * 2; y < FH; y++) for (Y = y / 2 + FY0, i = y * FW, x = 0; x < FW; x++, i++) {
      X = x / 2 + SX0; a = abs(X - HITX) / 100; q = -2 - 13 * a * a - 5 * nz(X * 0.12, 3); if (Y < q) continue; r = 1 + max(0, Y) / DEPTH; n = nz((X - HITX) / r * 0.035, max(Y, -2) * 0.42 / r + 5); v = nz(X * 0.2, Y * 0.5); if (Y < q + 1.4) T[i] = 1; else if (Y < 0) T[i] = v > 0.5 ? 1 : 0.7; else if (n > 0.6) T[i] = n > 0.66 ? 1 : 0.7; else if (n > 0.34) T[i] = 0.4 + (v > 0.6 ? 0.12 : 0); }
    for (i = 0; i < 26; i++) { X = 4 + i * 7.6 + rnd(i, 1) * 6; Y = -8 - 110 * M.pow(rnd(i, 2), 1.3); v = 0.5 + 1.9 * M.pow(rnd(i, 3), 2); a = (HITX - X) * 0.004; for (n = 0; n < 1; n += 0.03) blob(T, X + a * 30 * n, Y - n * (8 + v * 16), max(0.3, v * (1 - n) * (1 - n)), n < 0.4 ? 1 : 0.72); }
    yield* bake(T, f);
    // 6: thin water on an empty roof
    T = ink(); for (y = (0 - FY0) * 2; y < FH; y++) for (Y = y / 2 + FY0, i = y * FW, x = 0; x < FW; x++, i++) { X = x / 2 + SX0; r = 1 + Y / DEPTH; n = nz((X - HITX) / r * 0.03 + 9, Y * 0.5 / r); if (n > 0.7) T[i] = n > 0.74 ? 0.9 : 0.6; } yield* inkClaws(T); yield* bake(T, f);
  }
  // What the sea was standing in front of. Nothing: a night, a moon with no water before it, and the town, dry, far below, all lamps lit.
  function* bare() {
    var b = tbuf(SW, SH, SX0, SY0), cv = sheet(SW, SH), g = cv.getContext('2d'), id = g.createImageData(SW, SH), D = id.data, i, x, y, X, Y, c, v, n, em = RGB[P7.ember[4]], H = [-6, 26, 12, 0, 20, 30, 8, 1, 47, 22, 16, 0, 72, 26, 10, 2, 98, 30, 10, 1, 125, 22, 14, 0, 149, 22, 14, 3, 175, 30, 9, 1, 201, 24, 14, 0];
    for (i = 0; i < H.length; i += 4) { house(b, H[i], -4, 0, H[i + 1], H[i + 2], H[i + 3], 0.19, i + 33, false); if (i % 12 === 8) yield; }
    yield* bands(SH, 92, function (ya, yb) { for (y = ya, i = ya * SW * 4; y < yb; y++) { Y = y / 2 + SY0; for (x = 0; x < SW; x++, i += 4) {
      X = x / 2 + SX0; D[i + 3] = 255; c = b.d[y * SW + x]; if (c > 0) { put3(D, i, NIGHT, c >= 2 ? 0.5 : c * 1.1); if (c >= 2) { D[i] += (em[0] - D[i]) * 0.8; D[i + 1] += (em[1] - D[i + 1]) * 0.8; D[i + 2] += (em[2] - D[i + 2]) * 0.7; } continue; }
      v = moonAt(X - MX, Y - MY, 11.5, 0); if (v) { put3(D, i, NIGHT2, v); continue; }
      v = 0.05 + 0.21 * sm(-130, -10, Y); n = rnd(x >> 1, y >> 1); put3(D, i, NIGHT, n > 0.9955 && Y < -46 ? (n > 0.9985 ? 1 : 0.6) : flo(v * 26 + nz(X * 0.02, Y * 0.14)) / 26); } } });
    g.putImageData(id, 0, 0); A.bare = cv;
  }

  // ================================================================ something touches the standing water
  var RN = 160, CN = 128;                                 // rings and crowns, fine pixels across
  function* touch() {
    var i, j, T, a, r, n, c = RGB[P7.steel[5]], c1 = RGB[P7.patina[3]], c2 = RGB[P7.teal[3]], P;
    A.ring = []; A.crown = []; A.spur = [];
    for (i = 0; i < 6; i++) { r = [9, 17, 25, 32, 37, 39][i]; A.ring.push(paint(RN, RN, function (x, y, o) {          // rings: two or three, broken, each with a dark side
      var X = (x - 79.5) / 2, Y = (y - 79.5) / 2, d = sqrt(X * X + Y * Y), a = M.atan2(Y, X), j, q, w; if (d > 40) return; for (j = 0; j < 3; j++) { q = r - j * (6 + i * 0.7); if (q < 3) return; q += (nz(a * 3 + 9, j + i) - 0.5) * 2.2; w = d - q; if (abs(w) < 1.7) { P = nz(a * 1.6 + 20, j * 7 + i * 3); if (P < 0.12 + i * 0.05 + j * 0.05 || abs(w) > 0.4 + 2.2 * P) return; P = w > 0.6 ? c2 : w > -0.6 ? (j || i > 3 ? c1 : c) : c2; o[0] = P[0]; o[1] = P[1]; o[2] = P[2]; o[3] = w > 0.6 || w < -0.6 ? 0.55 : 1 - i * 0.1; return; } }
    })); if (i & 1) yield; }
    // crowns: fingers of water with a drop at the end; near the end they are drops alone, and stay. what 0: from the front, 1: from the side
    for (j = 0; j < 2; j++) for (i = 0; i < 5; i++) { (j ? A.spur : A.crown).push(crownOf(i, j)); if (i === 2) yield; } yield;
  }
  function crownOf(i, sideways) {
    var cv = sheet(CN, CN), g = cv.getContext('2d'), k, a, l, w, n = sideways ? 9 : 13, x, y, t, s, r, len = [6, 15, 23, 27, 28][i], X, Y, p;
    function dab(x, y, r, c) { var b, q; g.fillStyle = R.Pal.hex[c]; for (b = M.ceil(-r); b <= r; b++) { q = M.round(sqrt(r * r - b * b)); g.fillRect(M.round(x) - q, M.round(y) + b, q * 2 + 1, 1); } }
    if (i === 0) for (k = 0; k < 9; k++) { a = sideways ? PI / 2 + PI * (k + 0.5) / 9 : k * 0.7; for (t = 0; t < 14 + (k % 3) * 8; t++) dab((sideways ? 108 : 64) + cos(a) * t * 1.2, 64 + sin(a) * t * 1.2, max(0, 5 - t * 0.24), P7.steel[5]); }
    else { X = sideways ? 108 : 64; Y = 64;
      if (i < 3) for (p = 0; p < 3; p++) for (t = 0; t < 160; t++) {                                                       // the skirt of the crown, torn at its rim
        a = sideways ? 0 : t / 160 * PI * 2; r = len * (0.62 + 0.3 * nz(a * 2.6 + 5, 2 + i) + 0.12 * nz(a * 9, i)); if (sideways) { y = (t - 80) / 80; l = len * (1.35 + 0.5 * nz(t * 0.1, 7)) * (1 - y * y) * 0.62; x = X - l; dab(x + (p ? 0 : -1), Y + y * len * 1.25, p === 0 ? 1.6 : p === 1 ? 1 : 0, P7[p === 2 ? 'steel' : p ? 'patina' : 'teal'][p === 2 ? 5 : p ? 3 : 1]); if (p === 1) { g.fillStyle = R.Pal.hex[P7.teal[1 + flo(nz(t * 0.21, 3) * 3.2)]]; g.fillRect(M.round(x) + 1, M.round(Y + y * len * 1.25), M.round(l), 2); } }
        else { r *= 0.9; x = X + cos(a) * r; y = Y + sin(a) * r; if (p === 0) dab(x, y, 1.8, P7.teal[1]); else if (p === 1) { for (s = 0.62; s < 1; s += 0.09) dab(X + cos(a) * r * s, Y + sin(a) * r * s, 0.8, P7.teal[3]); } else dab(x, y, sin(a) < 0 ? 0.8 : 0.4, P7.steel[sin(a) < 0.3 ? 5 : 4]); } }
      for (p = 0; p < 2; p++) for (k = 0; k < n; k++) {
        a = sideways ? PI - (k - 4) * 0.2 + (rnd(k, 8) - 0.5) * 0.2 : k / n * PI * 2 + rnd(k, 3) * 0.4; l = len * (0.5 + 0.6 * rnd(k, 4)) * 2 * (sideways ? 1.2 - 0.1 * abs(k - 4) : 0.86); w = 1.1 + 2.1 * rnd(k, 5); if (sideways) Y = 64 + (k - 4) * len * 0.26;
        if (i < 4) for (t = 0.42; t < 1; t += 0.02) { if (i === 3 && (t < 0.56 || t > 0.62 && t < 0.72 || t > 0.86)) continue; r = (1 - sin(t * PI) * 0.62) * w * (i === 3 ? 0.55 : 1.05); x = X + cos(a) * l * t; y = Y + sin(a) * l * t; if (p === 0) dab(x, y, r + 1, P7.teal[1]); else { dab(x, y, r, P7.patina[3]); if (r > 0.8) dab(x - r * 0.3, y - r * 0.4, r * 0.45, P7.steel[5]); } }
        x = X + cos(a) * l; y = Y + sin(a) * l; r = w + (i > 2 ? 0.9 : 0.4); if (p === 0) dab(x, y, r + 1, P7.teal[1]); else { dab(x, y, r, P7.patina[3]); dab(x - r * 0.3, y - r * 0.35, max(0, r * 0.5), P7.steel[5]); }
        if (i > 2 && k % 2 === 0) { x = X + cos(a + 0.12) * l * 0.62; y = Y + sin(a + 0.12) * l * 0.62; dab(x, y, p ? 0.9 : 1.8, p ? P7.steel[4] : P7.teal[1]); }
      }
    }
    return cv;
  }

  // ================================================================ the roof underfoot
  function* slates(x0, x1, out) {
    var y1 = 34, r = rel(1, x0, x1, -1, y1), y, x, i, X, Y, s, u, v, k, row, f, id, off, z, e, d, tone = new Float32Array(r.w * r.h), wet = new Float32Array(r.w * r.h), LD = 45, lead, ww, lx;
    yield* bands(r.h, 24, function (ya, yb) { for (y = ya, i = ya * r.w; y < yb; y++) for (x = 0; x < r.w; x++, i++) {
      X = x / 2 + x0 + 0.25; Y = y / 2 - 1 + 0.25; s = 1 + max(0, Y) / DEPTH; u = (X - 90) / s; v = DEPTH / s; if (Y < 0) { r.H[i] = 1.5; r.m[i] = LEAD; tone[i] = 0.06; wet[i] = 0.7; continue; }
      
      k = (DEPTH - v) / 3.05; row = flo(k); f = k - row; ww = 7.6; off = row * 3.8 + LAT[row * 17 + 5] * 2.4; id = flo((u + off) / ww); e = (u + off) / ww - id; off = LAT[(id & 255) | (row & 255) << 8];
      lx = mod(u + 22, LD) - LD / 2; lead = abs(lx) < 1.25;
      if (lead) { r.H[i] = 3 + sqrt(1.6 - lx * lx) * 1.7; r.m[i] = LEAD; tone[i] = -0.02 + (mod(v, 7) < 0.35 ? -0.12 : 0); wet[i] = 0.55; continue; }
      z = f * 1.7 * s + (off - 0.5) * 1.1 + (e - 0.5) * (LAT[(id * 3 & 255) | (row * 5 & 255) << 8] - 0.5) * 2;       // each slate lies over the one behind it and tilts a little
      if (off > 0.955) { r.H[i] = -1.5 + (abs(mod(u, 3) - 1.5) < 0.4 ? 1 : 0); r.m[i] = WOOD; tone[i] = -0.06; continue; }
      if (e < 0.055 / s || e > 1 - 0.03) { z -= 2; } if (off > 0.8 && f > 0.72 && e < 0.4) z -= 1.7;                                           // joints, chipped corners
      r.H[i] = z; r.m[i] = SLATE; tone[i] = (off - 0.5) * 0.17; wet[i] = 0.5 + 0.5 * off + (abs(lx) < 4 ? 0.2 : 0);
    } });
    r.tone = tone; r.wet = wet; weather(r, 0.5, 0); out.r = r;
  }
  function floorSheet(r, cv) {
    // the relief gives the slates their edges, the sky lies on them as long soft streaks
    var g = cv.getContext('2d'), id = g.getImageData(0, 0, r.w, r.h), D = id.data, x, y, i, X, Y, s, u, v, w, e, c = mixc(P7.steel[2], P7.teal[3], 0.5), c2 = mixc(P7.steel[3], P7.teal[4], 0.5), n, ex, dim, cf = sheet(r.w, r.h), gf = cf.getContext('2d'), idf = gf.createImageData(r.w, r.h), F = idf.data, cb = RGB[P7.teal[4]];
    for (y = 0, i = 0; y < r.h; y++) for (x = 0; x < r.w; x++, i++) {
      if (!r.m[i]) continue; X = x / 2 + r.x0; Y = y / 2 + r.y0; s = 1 + max(0, Y) / DEPTH; u = (X - 90) / s; ex = abs(X - 90 - 20 * s);
      n = nz(X * 0.13, Y * 0.12 + 7) * 0.65 + nz(X * 0.42, Y * 0.2) * 0.35; w = r.wet[i] * sm(0.4, 0.74, n);
      e = w * (0.5 * sm(30, 0, Y) + 0.16) + w * 0.35 * M.exp(-ex / 26); dim = 1 + r.tone[i] * 2.4 - 0.4 * sm(12, 36, Y);
      n = i * 4; F[n] = cb[0] * 0.85; F[n + 1] = cb[1] * 0.92; F[n + 2] = cb[2]; F[n + 3] = 255 * cl(w * 0.55 + max(0, D[n + 2] - 70) * 0.004); D[n] = D[n] * dim * (1 - e) + c[0] * e; D[n + 1] = D[n + 1] * dim * (1 - e) + c[1] * e; D[n + 2] = D[n + 2] * dim * (1 - e) + c[2] * e;
      if (e > 0.5) { v = (e - 0.5) * 0.8; D[n] += (c2[0] - D[n]) * v; D[n + 1] += (c2[1] - D[n + 1]) * v; D[n + 2] += (c2[2] - D[n + 2]) * v; }
    }
    g.putImageData(id, 0, 0); gf.putImageData(idf, 0, 0); A.floor.push(spr(cv, r.x0, r.y0, 1)); A.floorF.push(spr(cf, r.x0, r.y0, 1));
  }

  // the ridge behind the fight, and what stands on it far to the sides
  function ridge() {
    var r = rel(0.94, -150, 334, -58, 6), i, x, w, q = [-62, 236], X;
    form(r, -150, -6, 334, 6, STONE, function (U, V) { var k = flo(U / 6.5), u = U / 6.5 - k - 0.5, h = 2.1 + LAT[k & 255 | 512] * 0.8; if (LAT[k & 255 | 1024] > 0.94) h = 0.4; return V > -h * sqrt(max(0, 1 - 3.4 * u * u)) - 0.6 ? 1 + 1.6 * sqrt(max(0, 1 - 4 * u * u)) : OUT; });      // half-round tiles
    for (i = 0; i < 2; i++) { X = q[i]; slab(r, X - 9, -25, 18, 30, 3, STONE); course(r, X - 10.5, -27, 21, 2.6, 4); for (x = -1; x < 2; x++) { w = X + x * 5.6; slab(r, w - 1.8, -33 - (x + i & 1) * 2, 3.6, 8, 3, STONE, 1.6); course(r, w - 2.2, -34 - (x + i & 1) * 2, 4.4, 1.4, 4); } }
    x = 128 + 170; bar(r, x, 4, x, -46, 0.55, 0.4, 2, IRON); bar(r, -20, 4, -20, -40, 0.5, 0.4, 2, IRON);
    weather(r, 0.6, 0.6); return r;
  }
  // ================================================================ the rain that has stopped
  function beads(n, seed, len, w, streak) {                 // one sheet of drops, 240 x 200 units, that repeats
    var W = 480, H = 400, cv = sheet(W, H), g = cv.getContext('2d'), i, x, y, l, j, s, c = [P7.teal[3], P7.patina[3], P7.steel[4], P7.steel[5]];
    for (i = 0; i < n; i++) { x = flo(rnd(i, seed) * W); y = flo(rnd(i, seed + 1) * H); if (nz(x * 0.014, y * 0.01 + seed) < 0.34) continue; s = 0.6 + 0.8 * rnd(i, seed + 2); l = max(1, M.round(len * s)); j = w > 1 && s > 1 ? 2 : 1;
      if (streak) { l = M.round(l * 7); g.globalAlpha = 0.07 * w; g.fillStyle = R.Pal.hex[c[1]]; g.fillRect(x, y - l, j, l * 0.5); g.globalAlpha = 0.17 * w; g.fillRect(x, y - l * 0.5, j, l * 0.5); g.globalAlpha = 0.34 * w; g.fillStyle = R.Pal.hex[c[2]]; g.fillRect(x, y, j, 2); if (y < l) { g.globalAlpha = 0.12 * w; g.fillRect(x, y + H - l, j, l); } }
      else { g.globalAlpha = 1; g.fillStyle = R.Pal.hex[c[w > 1 ? 1 : 0]]; g.fillRect(x, y - l, j, l); g.fillStyle = R.Pal.hex[c[w > 1 ? 3 : 2]]; g.fillRect(x, y, j, w > 1 ? 2 : 1); if (j > 1) { g.fillStyle = R.Pal.hex[c[0]]; g.fillRect(x + 1, y - l, 1, l); } }
    }
    return cv;
  }
  // a large drop close to the eye: the whole scene in it, upside down
  function drop(src, r) {
    var n = r * 4 + 6, c0 = RGB[P7.night[0]], hi = RGB[P7.steel[5]], jd = RGB[P7.teal[4]], bn = RGB[P7.wood[3]], rd = RGB[P7.cloth[3]];
    return paint(n, n + r, function (x, y, o) {
      var u = (x - n / 2 + 0.5) / (r * 2), v = (y - n * 0.5 - r * 0.5 + 0.5) / (r * 2), d, k, X, Y, i, e; if (v < 0) u /= 1 - 0.5 * v * v * (v < -0.6 ? 1.6 : 1); v /= v < 0 ? 1.28 : 1; d = sqrt(u * u + v * v); if (d > 1) return;
      k = 0.55 + 0.75 * d * d; X = 96 - u * k * 92; Y = -62 - v * k * 92; o[3] = 1;                                                // upside down, bent towards the rim
      if (Y > 0) { o[0] = c0[0] + 14; o[1] = c0[1] + 22; o[2] = c0[2] + 26; }
      else { i = (min(SH - 1, max(0, flo((Y - SY0) * 2))) * SW + min(SW - 1, max(0, flo((X - SX0) * 2)))) * 4; o[0] = src[i] * 1.15; o[1] = src[i + 1] * 1.15; o[2] = src[i + 2] * 1.15; }
      if (Y > -30 && Y < 0) { if (abs(X - 62) < 7 + Y * 0.12) { o[0] = bn[0]; o[1] = bn[1]; o[2] = bn[2]; } if (abs(X - 124) < 7 + Y * 0.12) { o[0] = rd[0]; o[1] = rd[1]; o[2] = rd[2]; } }      // two figures
      e = sm(0.8, 1, d); o[0] *= 1 - 0.75 * e; o[1] *= 1 - 0.68 * e; o[2] *= 1 - 0.6 * e;
      if (d > 0.72 && v > 0.35) { e = sm(0.72, 0.86, d) * sm(1, 0.92, d) * 0.7; o[0] += (jd[0] - o[0]) * e; o[1] += (jd[1] - o[1]) * e; o[2] += (jd[2] - o[2]) * e; }
      if (M.hypot(u + 0.36, v + 0.4) < 0.13) { o[0] = hi[0]; o[1] = hi[1]; o[2] = hi[2]; }
    });
  }
  // light through the ceiling, lying on the slates as a net
  function ripples() {
    var w = 512, h = 72, c = RGB[P7.teal[4]], hi = RGB[P7.patina[3]];
    return paint(w, h, function (x, y, o) { var Y = y / 2, s = 1 + Y / DEPTH, u = (x / 2 - 128) / s, v = DEPTH / s, q = nz(u * 0.1, v * 0.2) - 0.5, q2 = nz(u * 0.1 + 60, v * 0.2) - 0.5, l = lace(u * 0.085 + q * 0.9, v * 0.17 + q2 * 0.9), k = sm(0.17, 0.02, l); k = k > 0.75 ? 1 : k > 0.3 ? 0.5 : k > 0.05 ? 0.2 : 0; o[0] = k === 1 ? hi[0] : c[0]; o[1] = k === 1 ? hi[1] : c[1]; o[2] = k === 1 ? hi[2] : c[2]; o[3] = k * sm(0, 16, x) * sm(w, w - 16, x); });
  }
  function glowOf(n, c, pow) { return paint(n, n, function (x, y, o) { var r = M.hypot(x - n / 2 + 0.5, y - n / 2 + 0.5) / (n / 2); if (r >= 1) return; o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; o[3] = M.pow(1 - r, pow); }); }
  // The boat, keel up against the water, 112 x 84 fine pixels: a lantern on a pole, and somebody with your hood who rows on.
  function boat() {
    var w0 = P7.wood, em = P7.ember[4], lamp = P7.gold[5], cl0 = P7.cloth;
    return paint(112, 84, function (x, y, o) {
      var u = (x - 55.5) / 54, c = 0, d, a, b, X, Y; a = 30 - 11 * u * u * abs(u); b = 30 - 28 * sqrt(max(0, 1 - M.pow(abs(u), 2.6)));               // a the gunwale (it rises to both ends), b the bottom of the hull
      if (abs(u) < 1 && y >= b && y <= a) { d = (y - b) / max(1, a - b); c = y - b < 1.5 ? w0[3] : a - y < 3 ? (a - y < 1 ? w0[2] : w0[5]) : mod(d * 5, 1) < 0.2 ? w0[0] : u < -0.35 ? w0[3] : w0[2]; if (abs(x - 55 - u * 3) < 1 && y < 6) c = w0[1]; if (d < 0.3 && nz(x * 0.2, y * 0.3) > 0.6) c = P7.patina[1]; }
      X = x - 48; Y = y - 26;                                                                                    // the rower: a cloak, a hood, nothing in it
      if (!c && Y > 0 && Y < 34) { d = Y / 22; if (Y < 24 && abs(X + 1) < 12 - d * 5.5) c = X < -4 ? w0[4] : mod(X + Y * 0.3, 5) < 1 ? w0[1] : w0[3]; if (M.hypot((X - 1) * 1.05, Y - 25) < 8.6) c = M.hypot((X - 4) * 1.25, Y - 25.5) < 5.2 ? P7.night[0] : X < -2 ? w0[5] : w0[4]; if (Y > 9 && Y < 14 && X > 4 && X < 17) c = w0[5]; }
      if (!c || Y > 5 && Y < 40) { d = (Y - 11) - (X - 14) * 0.62; if (X > 2 && abs(d) < 1.2 && X < 52) c = w0[5]; if (X > 36 && X < 56 && abs(d) < 3.6) c = d < 0 ? w0[5] : w0[4]; }         // the oar
      if (!c && abs(x - 15) < 1.5 && y > 18 && y < 54) c = w0[4]; if (!c && y >= 52 && y < 54 && x >= 9 && x < 16) c = w0[4];
      if (y >= 54 && y < 72 && abs(x - 10) < 6.6) c = y < 57 || y > 69 ? w0[3] : abs(x - 10) > 5 || abs(x - 10) < 0.6 && y < 60 ? em : lamp;
      if (!c) return; c = RGB[c]; o[0] = c[0]; o[1] = c[1]; o[2] = c[2]; o[3] = 1;
    });
  }

  // ================================================================
  function* build(z) {                                    // yields between layers: see warm() in paint7.js
    var a, i, L, r, s, ex, hz, sl; Z = z; P7 = Z.R; RGB = R.Pal.rgb; if (!LAT) lattice(); PXN = 0; A = a = { sea: [], drop: [], floor: [], floorF: [] };
    WATER = lut([P7.night[0], P7.teal[0], P7.teal[0], mixc(P7.teal[0], P7.teal[1], 0.5), P7.teal[1], mixc(P7.teal[1], P7.patina[1], 0.5), mixc(P7.teal[2], P7.patina[1], 0.5), P7.teal[2], mixc(P7.teal[2], P7.teal[3], 0.5), P7.teal[3], P7.patina[3], P7.teal[4], mixc(P7.patina[3], P7.steel[5], 0.6), P7.steel[5]], WN);
    FOAM = lut([P7.teal[1], P7.teal[2], mixc(P7.teal[3], P7.steel[2], 0.5), P7.steel[3], P7.steel[4], P7.steel[5], P7.steel[5]], 12);
    NIGHT = lut([P7.night[0], P7.night[1], P7.night[2], P7.night[3], mixc(P7.night[4], P7.steel[2], 0.5), P7.steel[2], P7.steel[3]], 27);
    NIGHT2 = lut([P7.teal[1], P7.teal[2], mixc(P7.steel[2], P7.teal[3], 0.4), P7.steel[3], P7.steel[4]], 9);
    FALL = lut([P7.night[0], P7.teal[0], P7.teal[1], P7.teal[2], mixc(P7.teal[2], P7.teal[3], 0.6), P7.teal[3], P7.patina[3], P7.steel[4], P7.steel[5]], 9);
    bend(); yield; yield* town(); yield;
    yield* wave(0, 0); yield; yield* wave(NS - 1, 1); yield;                                                // the first and the last; those between follow (see `between`)
    highLow(); yield;
    hz = mixc(P7.teal[1], P7.steel[1], 0.4); sl = lut([P7.night[0], P7.stone[0], P7.steel[0], P7.teal[0], P7.steel[1], mixc(P7.steel[1], P7.teal[1], 0.5), P7.steel[2], P7.steel[3], P7.steel[4]], 26);
    ex = [0, sl, sl, lut([P7.night[0], P7.steel[0], P7.steel[1], P7.steel[3]], 16), 0, sl, lut([P7.night[1], P7.steel[0], P7.steel[1], P7.steel[2], P7.steel[3], P7.steel[4]], 22), 0, lut([P7.wood[0], P7.wood[1], P7.wood[2]], 10)];
    r = ridge(); yield; a.ridge = spr(shade(r, { x: 104, y: -120, key: 0.6, fill: 0.16, amb: 0.03, z: 0.04, vary: 0.1, hazeC: hz, haze: function () { return 0; }, luts: ex }), r.x0, r.y0, r.p); yield;
    L = { flat: true, x: 104, y: -60, key: 0.5, fill: 0.2, amb: 0.1, z: 0.2, vary: 0.16, hazeC: hz, haze: function (X, Y) { return 0.2 * sm(9, -1, Y); }, luts: ex };
    for (i = 0; i < 2; i++) { r = {}; yield* slates([-224, -16][i], [-12, 198][i], r); r = r.r; yield; s = shade(r, L); yield; floorSheet(r, s); yield; }
    a.floor.push(turned(a.floor[0])); a.floorF.push(turned(a.floorF[0]));                                       // the right end of the roof is the left one in a mirror: the light stands in the middle
    a.net = ripples(); a.boat = boat(); a.cold = glowOf(96, RGB[P7.teal[4]], 1.7); a.warm = glowOf(48, RGB[P7.ember[3]], 1.8); yield;
    a.far = [beads(300, 3, 1.5, 0.7, 0), beads(300, 3, 1.5, 0.7, 1)]; yield; a.mid = [beads(120, 9, 4, 1.4, 0), beads(120, 9, 4, 1.4, 1)]; a.fore = beads(70, 15, 6, 1.6, 1); yield;
    for (i = 0; i < 2; i++) { r = a.sea[i * (NS - 1)].getContext('2d').getImageData(0, 0, SW, SH).data; a.drop.push(soft(drop(r, 6), 0.6)); yield; }
    R.Art.PLACE7[2].px = PXN; late();
    // The place is ready. What only the showpiece, a climb or a touch can ask for follows, while there is time. Somebody who
    // comes back at once is waiting for the picture (prep): then it is over here, and back() goes on with it in quiet moments.
    while (LATE) { s = performance.now(); yield; if (performance.now() - s < 0.3) return; later(); }
  }
  function* between() { for (var i = 1; i < NS - 1; i++) { yield* wave(i, i / (NS - 1)); yield; } LAMP = TOWN = DF = TF = SEA = NX = NY = null; }
  var LATE = null, LGEN = null, LREST = 0, ORDER = ['waves', 'block', 'touch', 'high', 'bare', 'fall'];
  function late() { LGEN = { waves: between(), block: block(), touch: touch(), high: highRest(), bare: bare(), fall: falling() }; LATE = ORDER.slice(); }
  // Any of these may be wanted before the others, so what they share (WARP) is let go only with the last.
  function need(k) { var i = LATE ? LATE.indexOf(k) : -1; if (i < 0) return; while (!LGEN[k].next().done); LATE.splice(i, 1); R.Art.PLACE7[2].px = PXN; if (!LATE.length) LATE = LGEN = WARP = null; }      // at once
  function later() { if (LATE && LGEN[LATE[0]].next().done) need(LATE[0]); }                      // one small step
  function wants(fy, F, q, tl) { if (!LATE) return; if (!A.sea[shown]) need('waves'); if (q) need('block'); if (tl) need('touch'); if (fy > 182 || F > 0) need('high'); if (F > 0) { need('fall'); need('bare'); } }
  // On a slow machine a step is felt, so: only when nothing moves, and six times as long a rest after it.
  function quietly(ok) { var t; if (!LATE || !ok) return; t = performance.now(); if (t < LREST) return; later(); LREST = performance.now(); LREST += max(30, (LREST - t) * 6); }

  // ================================================================ every frame
  // mt: a clock that runs only while the two of them move. rate: 0 still .. 1 a dash.
  // What the stage may ask for, in st.opts (or in o):
  //   side   { x, d, y }   the sea stands at the end of the roof with its face at x; d 1 = it lies to the right of x, -1 to the left. y: how far its face has run down past them
  //   fall   0..1          the wall comes down (0.6 s suits it) and is gone at 1. The picture depends on nothing else, so it may run at any speed, both ways
  //   splash { x, y, t }   or a list (4 are drawn): x in the world, y from the floor (up is minus), t seconds since the touch. Within 16 of side.x it is on the side
  //   bodies [{ x, y }]    only if others than st.p and st.r are to burst the drops
  var ST = null, mt = 0, rate = 0, lastT = -1, px = 0, py = 0, rx = 0, ry = 0, lcx = 0, shown = 0, seen = false, wait = 0, real = 0, bx = 46, NA = [1, 1];
  function opt(o, k) { return o[k] !== undefined ? o[k] : ST && ST.opts ? ST.opts[k] : undefined; }
  function step(k) { return min(NS - 1, flo(k * (NS - 1) + 0.3)); }
  function motion(t, cx, k) {
    var dt = t - lastT, v = 0, p, r, n = step(k), now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; lastT = t;
    if (n !== shown && (abs(n - shown) > 1 && (dt < 0 || dt > 0.2 || n < shown || abs(n - shown) > 2))) shown = n;
    if (dt < 0 || dt > 0.2) dt = 0; DT = dt;
    if (ST) { p = ST.p; r = ST.r; if (dt > 0) { v = min(30, abs(p.x - px) + abs(p.y - py) + abs(r.x - rx) + abs(r.y - ry)); if (p.clip !== 'idle' || r.clip !== 'idle') mt += dt * 0.1; } px = p.x; py = p.y; rx = r.x; ry = r.y; }
    else if (dt > 0) { v = abs(cx - lcx); if (v < 0.3) v = 0; }
    if (v < 0.02) v = 0; mt += v / 230; v = min(1, v / max(dt, 0.0166) / 300); rate += (v - rate) * (v > rate ? 0.5 : 0.3); if (!v && rate < 0.03) rate = 0;
    // when it leans: behind an impact drawing (see LOOK7), else in a rush of the camera
    if (n !== shown) { wait += dt; if (dt > 0 && abs(cx - lcx) / dt > 150 || wait > 6 && rate > 0.4) { shown = n; wait = 0; } } else wait = 0;
    lcx = cx; p = now - real; real = now; bx += min(0.05, max(0, p)) * 2.6; if (bx > 230) bx = -60;
  }
  var DT = 0, RAIN = 1;                                   // RAIN 0..1: after the fall it comes back within a second, a few drops first
  // people who asked for less motion get the fall without its glare
  function calm() { try { return !!(R.Save && R.Save.data && R.Save.data.settings && R.Save.data.settings.calm) || typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function hidden(k) { shown = step(k); wait = 0; }
  function sheets(g, cv, x, y, fy, al) { var i, j; if (al <= 0.02) return; g.globalAlpha = al; x = -mod(x, 240); y = mod(y, 200) - 200 + mod(fy, 200) - 200; for (j = 0; j < 4; j++) if (y + j * 200 > -200 && y + j * 200 < fy + 40) for (i = 0; i < 2; i++) if (x + i * 240 < 180) g.drawImage(cv, half(x + i * 240), half(y + j * 200), 240, 200); g.globalAlpha = 1; }
  function rain(g, q, cx, p, sp, fy, al) { var s = sm(0.2, 0.55, rate); sheets(g, q[0], cx * p, mt * sp, fy, al * (1 - s)); sheets(g, q[1], cx * p, mt * sp, fy, al * s); }

  // ---------------------------------------------------------------- the block at the end of the roof
  function blockAt(g, q, cx, fy, lean) {
    var x = half(q.x - cx), y, d = q.d < 0 ? -1 : 1, i, a = A, h, n, r = mod(q.y || 0, 400); if (d > 0 ? x > 196 : x < -16) return;
    g.save(); g.translate(x, fy); g.scale(d, 1);
    if (lean > 0) for (y = 8, i = 0; i < 64 && y > -fy - 6; i++) { h = i * 3.5 - 8; n = 1 + lean * max(0, h) / 300; y -= 3.5 * n; g.drawImage(a.block, 0, BH - (i + 1) * 7, BW, 7, half(BX0 - lean * max(0, h) * h / 230), y, 64, 3.5 * n + 0.5); }      // it bows over the roof
    else for (y = 8 + r, i = 0; y > -fy - 8 && i < 4; y -= 400, i++) g.drawImage(a.block, BX0, y - 400, 64, 400);
    if (lean <= 0) for (n = 50; (d > 0 ? x + n < 180 : x - n > 0); n += 42) for (y = 8, i = 0; y > -fy - 8 && i < 3; y -= 400, i++) g.drawImage(a.block, 44, 0, 84, BH, n, y - 400, 42, 400);      // it has come in over the roof: more of the same water behind its face
    if (lean < 0.9) g.drawImage(a.foot, -34, -8, 84, 42); g.restore();
  }
  // ---------------------------------------------------------------- something touches the water
  var SPX = new Float64Array(16), SPN = 0;                // x, y, the camera when it began, the age it was seen at
  var ONE = [null];
  function touches(s) { if (!s) return null; if (s.length === undefined) { ONE[0] = s; return ONE; } return s; }
  function camOf(s, cx) { var i; for (i = 0; i < 16; i += 4) if (SPX[i] === s.x && SPX[i + 1] === s.y && s.t >= SPX[i + 3] - 0.5) { SPX[i + 3] = s.t; return SPX[i + 2]; } i = SPN; SPN = (SPN + 4) % 16; SPX[i] = s.x; SPX[i + 1] = s.y; SPX[i + 2] = cx; SPX[i + 3] = s.t; return cx; }
  function onSide(s, q) { return !!q && abs(s.x - q.x) < 16; }
  function touched(g, list, q, cx, fy, when, sea, sx) {         // when 0: on the wall; 1: out of the side. Always behind the two of them: no drop lies on a face
    var i, j, s, x, y, t, r, w, sd, d, a = A, u, v, n = min(4, list.length), c0; for (i = 0; i < n; i++) {
      s = list[i]; if (!s || !(s.t >= 0) || s.t > 3) continue; t = s.t; sd = onSide(s, q); if (sd !== !!when) continue; y = half(fy + s.y); d = sd && q.d < 0 ? -1 : 1; if (sd) x = half(q.x - cx); else { c0 = camOf(s, cx); x = half(s.x - c0 - (cx - c0) * SP); }
      if (x < -50 || x > 230 || y < -50) continue;
      w = 2.2 * M.exp(-t * 2.4) * (i < 2 ? 1 : 0); if (w > 0.25) for (j = -11; j < 11; j++) { u = half(sin(j * 1.15 + t * 34) * w * (1 - abs(j) / 13)); if (!u) continue;                          // the water shivers, and the lamps in it
        if (sd) { v = mod(BH - 16 + (s.y + j * 2) * 2, BH - 4); g.save(); g.translate(x, 0); g.scale(d, 1); g.drawImage(a.block, 36, flo(v), BW - 36, 4, 4 + u, y + j * 2, 46, 2); g.restore(); }
        else { v = flo((s.y + j * 2 - SY0) * 2); if (v < 0 || v > SH - 4) continue; r = flo((x - sx) * 2) - 52; if (r < 4 || r > SW - 110) continue; g.drawImage(sea, r, v, 104, 4, x - 26 + u, y + j * 2, 52, 2); } }
      j = t < 0.05 ? 0 : t < 0.12 ? 1 : t < 0.22 ? 2 : t < 0.36 ? 3 : t < 0.56 ? 4 : 5; g.globalAlpha = t < 0.5 ? 1 : max(0, 1 - (t - 0.5) / 0.7);
      if (g.globalAlpha > 0.02) { if (sd) { g.save(); g.translate(x + 4 * d, y); g.scale(d, 1); g.drawImage(a.ring[j], RN / 2, 0, RN / 2, RN, 0, -40, 40, 80); g.restore(); } else g.drawImage(a.ring[j], x - 40, y - 40, 80, 80); } g.globalAlpha = 1;
      crownAt(g, a, t, x, y, sd, d);
    }
  }
  // pulled out towards us; then it hangs, as everything here does, and is drawn back in
  function crownAt(g, a, t, x, y, sd, d) {
    var j = t < 0.05 ? 0 : t < 0.11 ? 1 : t < 0.2 ? 2 : t < 0.36 ? 3 : 4, s = t > 2.2 ? 1 - (t - 2.2) / 0.5 : 1; if (s <= 0) return;
    if (j === 4) s *= 1 + 0.1 * min(1, (t - 0.36) * 4); j = t > 2.5 ? 2 : t > 2.4 ? 3 : j;
    g.save(); g.translate(x, y); g.scale((sd ? d : 1) * s, s); g.drawImage((sd ? a.spur : a.crown)[j], sd ? -54 : -32, -32, 64, 64); g.restore();
  }
  // ---------------------------------------------------------------- the fall. Times of the drawings; all else is a function of f alone
  var KEY = [0.2, 0.32, 0.42, 0.49, 0.6, 0.75, 0.88, 1.01], THROWN = 54;
  function drawingAt(f) { var i = 0; while (f >= KEY[i]) i++; return i - 1; }                    // -1: it leans; 0..6
  function leanOf(f) { var u = f / 0.32; return u < 0.18 ? -0.06 * sin(u / 0.18 * PI) : 2.7 * M.pow((u - 0.18) / 0.82, 1.6); }      // it draws breath, then comes
  function leaning(g, cv, x, fy, k) {                     // the top comes at us: it grows with its height
    var i, h, s, y = 2, H = 7; for (i = 0; i < 26; i++) { h = i * H; s = 1 + k * h * h / 32400 * 0.9; y -= H * s; g.drawImage(cv, 0, SH - (i + 1) * H * 2, SW, H * 2, x - (s - 1) * 100, fy + y, SW / 2 * s, H * s + 0.5); if (fy + y < -4) break; }
  }
  function plate(g, i, cx, fy, dy, s) {                   // a drawing of the fall; where the floor has sunk it is pulled up to the top of the picture
    var h = FH / 2, w = FW / 2, y = fy + FY0 + dy, x = half(SX0 - cx * SP); if (s !== 1) { dy = y - h * (s - 1) * 0.82; h = dy + h * s; dy = min(0, dy); g.drawImage(A.fall[i], x + (HITX - SX0) * (1 - s), dy, w * s, h - dy); return; } if (y > 0) g.drawImage(A.fall[i], x, 0, w, y + h); else g.drawImage(A.fall[i], x, half(y), w, h);
  }
  function runoff(g, f, cx, fy) {                         // the drops fall out of the air, the floor empties to both sides
    var cv = A.fall[5], n = (-FY0 - 18) * 2, x = half(SX0 - cx * SP), u = (f - 0.75) / 0.13, s = 1 + 0.7 * u * u, m = x + HITX - SX0; if (f > 0.75) g.drawImage(cv, 0, 0, FW, n, x, half(fy + FY0 - 14 + u * 90), FW / 2, n / 2);
    g.drawImage(cv, 0, n + 36, FW, FH - n - 36, half(m - (m - x) * s), fy, FW / 2 * s, (FH - n - 36) / 2); u = half(u * u * 17); if (u < 18) g.drawImage(cv, 0, n, FW, (18 - u) * 2, half(m - (m - x) * s), fy - 18 + u, FW / 2 * s, 18 - u);
  }
  function thrown(g, f, cx, fy) {                         // drops: out of the blow, up, over and away, or straight up into nothing when it runs back
    var i, u = (f - 0.44) / 0.44, a, v, x, y, s; if (u <= 0 || u >= 1) return; g.fillStyle = R.Pal.hex[P7.steel[5]];
    for (i = 0; i < THROWN; i++) { a = PI + 0.12 + Z.rnd(i, 1, 9) * (PI - 0.24); v = 70 + 150 * Z.rnd(i, 2, 9); x = HITX - 16 + SX0 + 16 + cos(a) * v * u * 1.25; y = 4 + sin(a) * v * u * 1.5 + 175 * u * u; s = (0.7 + 2 * Z.rnd(i, 3, 9)) * (1 - u * 0.5); if (y > 26) continue; g.fillRect(half(x), half(fy + y), half(s) || 0.5, half(s * (1 + abs(sin(a)) * (1 - u))) || 0.5); }
  }

  function back(g, t, cx, fy, o) {
    var a = A, k = o.k || 0, f = o.flash || 0, x, y, s, F = cl(opt(o, 'fall') || 0), q = opt(o, 'side'), dr = drawingAt(F), l, tl = touches(opt(o, 'splash')), wet = F > 0.6; motion(t, cx, k); RAIN = F > 0 ? 0 : min(1, RAIN + DT * 1.4); wants(fy, F, q, tl); quietly(!rate && !F && !q && !tl && !(ST && ST.busy)); s = dr >= 3 ? a.bare : a.sea[shown]; seen = true;
    x = half(SX0 - cx * SP); y = fy + SY0;
    if (dr >= 3) { for (l = y - 50; l > -50; l -= 50) g.drawImage(a.high, 0, 0, SW, 100, x, l, SW / 2, 50); g.drawImage(s, x, y, SW / 2, SH / 2); }
    else {
      if (fy > 164) { if (fy + HY0 > 0) { g.fillStyle = R.Pal.hex[P7.night[0]]; g.fillRect(0, 0, 180, fy + HY0 + 1); } }
      if (F > 0) { l = leanOf(F); leaning(g, s, x, fy, l); } else g.drawImage(s, x, y, SW / 2, SH / 2);
      if (fy > 160) g.drawImage(a.high, x, fy + HY0, SW / 2, HH / 2);
      if (F > 0.1) { g.globalAlpha = min(0.6, (F - 0.1) * 2.6); g.fillStyle = R.Pal.hex[P7.night[0]]; g.fillRect(0, 0, 180, fy + 2); g.globalAlpha = 1; }                   // its shadow is there first
    }
    if (f > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = min(1, f); g.drawImage(s, x, y, SW / 2, SH / 2); g.globalAlpha = f * 0.35; g.imageSmoothingEnabled = true; g.drawImage(a.cold, MX - cx * SP - 130, fy - 190, 260, 200); g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    if (shown > 3 && dr < 0 && F < 0.05) boatAt(g, cx, fy);
    if (tl && F < 0.05) touched(g, tl, q, cx, fy, 0, s, x);
    if (!F) rain(g, a.far, cx, 0.3, 150, fy, 0.75 * RAIN);
    put(g, a.ridge, cx, fy); roof(g, t, cx, fy, k, max(f, F > 0.6 ? 0.55 : 0), F);
    if (q && dr < 1) { blockAt(g, q, cx, fy, F > 0.05 ? (F - 0.05) * 3.4 : 0); if (tl && F < 0.05) touched(g, tl, q, cx, fy, 1); }
    if (!F) rain(g, a.mid, cx, 0.8, 250, fy, 0.9 * RAIN * RAIN);
    if (dr === 0) plate(g, 0, cx, fy, (F - KEY[0]) * 150 - 8, 1); if (dr === 6) plate(g, 6, cx, fy, 0, 1);
  }
  function boatAt(g, cx, fy) {
    var a = A, x = bx - cx * SP, y = fy - 141 + (bx - 96) * (bx - 96) * 0.0014; if (x < -60 || x > 240) return; g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45; g.drawImage(a.warm, x - 56, y - 2, 66, 66); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    Z.dot(g, P7.patina[3], x - 30, y + 1.5, 60, 0.5); Z.dot(g, P7.teal[4], x - 36, y + 3.5, 20, 0.5); Z.dot(g, P7.teal[3], x + 20, y + 3.5, 26, 0.5); Z.dot(g, P7.teal[3], x - 52, y + 2, 26, 0.5); g.drawImage(a.boat, half(x - 28), half(y), 56, 42);
  }
  function tile(g, s, cx, fy, al) { g.globalAlpha = al; g.drawImage(s.cv, half(s.x - cx), fy + s.y, s.w, s.h); g.globalAlpha = 1; }
  function roof(g, t, cx, fy, k, f, F) {
    var a = A, i, n, u, v, e, x, y;
    g.save(); g.transform(1, 0, -cx / DEPTH, 1, cx * fy / DEPTH, 0); for (i = 0; i < 3; i++) tile(g, a.floor[i], cx, fy, 1); if (f > 0) for (i = 0; i < 3; i++) tile(g, a.floorF[i], cx, fy, f * 0.8);
    if (shown > 2 && !F) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (shown - 2) * 0.16; x = -mod(cx + mt * 9, 240) - 8; g.drawImage(a.net, half(x), fy, 256, 36); g.drawImage(a.net, half(x + 240), fy, 256, 36); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    g.restore();
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = 0.24 + 0.12 * f; g.drawImage(a.cold, MX - cx * SP - 40, fy - 12, 80, 44); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over';
    // drops that had just struck when it stopped: small crowns of water
    if (F) return; n = M.round(20 * RAIN); for (i = 0; i < n; i++) { u = mt * 7 + i * 0.37; v = u - flo(u); e = flo(u) * 31 + i; x = Z.rnd(e, i, 3) * 184 - 2; y = Z.rnd(e, i, 4); y = 1 + y * y * 31; crown(g, x, fy + y, v, 0.7 + y / 30); }
  }
  function crown(g, x, y, v, s) { var c = P7.steel, d = P7.patina[3]; if (v < 0.4) { Z.dot(g, c[5], x - 1.5 * s, y - 2 * s, 0.5, s); Z.dot(g, c[5], x + 1.5 * s, y - 2.5 * s, 0.5, s); Z.dot(g, d, x, y - 1.5 * s, 0.5, s); Z.dot(g, d, x - s, y, 2 * s + 0.5, 0.5); } else if (v < 0.7) { Z.dot(g, c[5], x - 2.5 * s, y - 3 * s, 0.5, 0.5); Z.dot(g, c[5], x + 2 * s, y - 4 * s, 0.5, 0.5); Z.dot(g, c[4], x, y - 3 * s, 0.5, s); Z.dot(g, d, x - 2 * s, y, 4 * s, 0.5); } else { Z.dot(g, c[2], x - 3 * s, y, 1.5 * s, 0.5); Z.dot(g, c[2], x + 1.5 * s, y, 1.5 * s, 0.5); } }

  // ---------------------------------------------------------------- drops that hang where they fight: 24 x 16 of them, each with a place of its own
  // A body that comes through bursts them; the pieces hang for a while, then the drop is whole again.
  var HX = 24, HY = 16, AGE = new Float32Array(HX * HY), POS = [0, 0, 0, 0], HAD = 0, SPD = [0, 0]; AGE.fill(9);
  function hanging(g, cx, fy, o) {
    var B = opt(o, 'bodies'), i, j, n = 0, x, y, k, s, c = 0, X, Y, l = 2 + rate * 13, e, u, hx = R.Pal.hex, p;
    if (B) for (i = 0; i < B.length && n < 2; i++, n++) { X = B[i].x; Y = B[i].y || 0; SPD[n] = HAD ? abs(X - POS[n * 2]) + abs(Y - POS[n * 2 + 1]) : 0; POS[n * 2] = X; POS[n * 2 + 1] = Y; }
    else if (ST) for (n = 0; n < 2; n++) { p = n ? ST.r : ST.p; SPD[n] = HAD ? abs(p.x - POS[n * 2]) + abs(p.y - POS[n * 2 + 1]) : 0; POS[n * 2] = p.x; POS[n * 2 + 1] = p.y; } HAD = 1;
    for (j = 0; j < HY; j++) for (i = 0; i < HX; i++, c++) {
      AGE[c] += DT; if (LAT[c * 7 + 3] < 0.36 || LAT[c + 5000] > RAIN * 1.01) continue; x = -150 + (i + LAT[c * 5 + 900]) * 20; y = 24 - mod((j + LAT[c * 3 + 1700]) * 20 - mt * 250 * (0.85 + 0.3 * LAT[c + 2500]), 320);
      for (k = 0; k < n; k++) { s = x - POS[k * 2]; u = y - POS[k * 2 + 1]; if (abs(s) < 10 && u > -52 && u < 2) { if (AGE[c] > 2.6 && SPD[k] > 0.8) AGE[c] = 0; else if (AGE[c] > 2.6 || AGE[c] > 0.22) AGE[c] = 2; } }      // burst, or simply not there while somebody stands in it
      X = x - cx; Y = fy + y; if (X < -14 || X > 194 || Y < -14 || Y > fy + 22) continue; e = AGE[c];
      if (e > 2.6) { s = LAT[c + 4000] > 0.6 ? 1 : 0.5; g.fillStyle = hx[P7.patina[3]]; g.fillRect(half(X), half(Y - l), s, l); g.fillStyle = hx[P7.steel[5]]; g.fillRect(half(X), half(Y), s, 1); }
      else if (e < 1.9) { u = 1 - M.exp(-e * 11); g.globalAlpha = e < 1.4 ? 1 : (1.9 - e) * 2; g.fillStyle = hx[e < 0.1 ? P7.steel[5] : P7.patina[3]]; for (k = 0; k < 5; k++) { s = k * 1.26 + LAT[c + k] * 1.1; g.fillRect(half(X + cos(s) * (2 + 11 * LAT[c + k * 9 + 1]) * u), half(Y + sin(s) * (2 + 11 * LAT[c + k * 9 + 1]) * u), e < 0.05 ? 1 : 0.5, k < 2 ? 1 : 0.5); } g.globalAlpha = 1; }
    }
  }
  // two large drops close to the eye, above their heads and nowhere else: x, y at mt 0, speed
  var NEAR = [30, -150, 1, 250, -132, 0.9];
  function front(g, t, cx, fy, o) {
    var a = A, i, n, x, y, s, w, F = cl(opt(o, 'fall') || 0), dr = drawingAt(F), tl = touches(opt(o, 'splash')), q = opt(o, 'side');
    wants(fy, F, q, tl);
    if (F > 0) {
      if (dr === 1) plate(g, 1, cx, fy, (F - 0.32) * 260 - 14, 1); else if (dr === 2) plate(g, 2, cx, fy, 0, 1 + (F - 0.42) * 1.6); else if (dr === 3) plate(g, 3, cx, fy, 0, 1 + (F - 0.49) * 1.2); else if (dr === 4) plate(g, 4, cx, fy, F < 0.67 ? 8 - 18 * sin((F - 0.6) / 0.07 * PI * 0.5) : -10 + 200 * M.pow((F - 0.67) / 0.08, 2), 1); else if (dr === 5) runoff(g, F, cx, fy);
      if (dr === 4 && F > 0.69) runoff(g, 0.75, cx, fy);
      thrown(g, F, cx, fy); return;
    }
    hanging(g, cx, fy, o);
    if (rate > 0.2) sheets(g, a.fore, cx * 1.2, mt * 380, fy, 0.9 * RAIN * sm(0.2, 0.55, rate));
    g.imageSmoothingEnabled = true;
    for (i = 0, n = 0; i < NEAR.length; i += 3, n++) {
      s = a.drop[shown > 2 ? 1 : 0]; w = s.width / 2; x = mod(NEAR[i] - cx * 1.5, 440) - 60; y = fy - 190 + mod(NEAR[i + 1] + 190 + mt * 430 * NEAR[i + 2], 240);
      w = y > fy - 112 ? 0 : 1; NA[n] += (w - NA[n]) * 0.4; if (x < -20 || x > 200 || NA[n] < 0.03) continue; w = s.width / 2;
      g.globalAlpha = NA[n] * sm(0.6, 1, RAIN); g.drawImage(s, x - w / 2, y - s.height / 4 * (1 + rate * 0.4), w, s.height / 2 * (1 + rate * 0.8));
    }
    g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  }

  R.Art.PLACE7[2] = { build: build, back: back, front: front };
  R.Art.LOOK7[2] = function (q, t, cx, fy, o, st) {
    var f = o.flash || 0, k, x = MX - cx * SP, F, sd, w, s, i; if (!seen) hidden(o.k || 0); seen = false; if (st && st.p && st.r) ST = st; k = shown / (NS - 1);      // not drawn: an impact drawing had the screen
    F = cl(opt(o, 'fall') || 0); sd = opt(o, 'side'); w = sm(0.36, 0.46, F) * sm(0.68, 0.58, F);                                                  // w: how white it is
    q.amb = [0.96 + f * 0.05, 1 + f * 0.08, 1.02 + f * 0.12]; q.body = [0.5, 0.62, 0.7]; q.sky = [0.34 + f, 0.66 + f, 0.66 + f];
    if (F > 0.8) q.body = [0.62, 0.7, 0.86];
    R.Lens7.light(x, fy - 100, 130, (0.34 + 0.12 * k) * (1 - 0.6 * F), [0.55, 0.95, 0.9], true);
    if (f > 0.05) R.Lens7.light(96, fy - 120, 250, 0.4 * f, [0.6, 0.95, 0.95], true);
    if (shown > 3 && !F) R.Lens7.light(bx - cx * SP - 18, fy - 112, 60, 0.24, [1, 0.6, 0.25], true);
    if (sd && F < 0.3) { R.Lens7.light(sd.x + (sd.d < 0 ? -8 : 8) - cx, fy - 40, 70, 0.4, [0.5, 1, 0.95], true); }                                 // the light inside the block falls on who comes near
    s = touches(opt(o, 'splash')); if (s && !F) for (i = 0; i < s.length && i < 1; i++) if (s[i] && s[i].t >= 0 && s[i].t < 0.7) R.Lens7.wave(s[i].x - cx, fy + s[i].y, 4 + 62 * (1 - M.exp(-s[i].t * 4)), 10, 3.2 * (1 - s[i].t / 0.7));
    q.ray = F ? null : { x: x, y: fy + MY, s: 0.26 + 0.25 * f, col: [0.5, 0.95, 0.88], len: 0.7 };
    q.fog = F ? 0 : 0.16; q.fogC = [0.1, 0.24, 0.26]; q.fogV = 0; q.fogH = 40; q.lift = [0, 0.008, 0.014]; q.con = 1.1; q.sat = 1.06; q.bloom = 0.5 - 0.3 * w; q.wide = 0.6 - 0.35 * w; q.vig = 0.5 - 0.35 * w; if (w > 0 && calm()) q.gain = [1 - 0.6 * w, 1 - 0.56 * w, 1 - 0.52 * w];
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
