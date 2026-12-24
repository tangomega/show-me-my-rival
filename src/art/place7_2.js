// SHOW ME MY RIVAL - place 2 of the seventh fight (ART7.md): THE STORM. "It has already happened."
// A small wet roof, and the sea standing upright around it, stopped in the act of falling. A drowned town hangs in it with its
// windows lit, sideways where the water climbs. The rain hangs in the air and goes on only while the two of you move.
//   The wall is painted eight times, one picture for each step of k: five of a wave with sky left in it, three of a ceiling.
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
  function spr(cv, x0, y0, p) { return { cv: cv, x: x0, y: y0, p: p, w: cv.width / 2, h: cv.height / 2 }; }
  function put(g, s, cx, fy, dx, dy) { g.drawImage(s.cv, half(s.x - cx * s.p + (dx || 0)), fy + s.y + (dy || 0), s.w, s.h); }

  // ================================================================ the sea
  // One picture is SW x SH fine pixels: world x SX0.., from SY0 above the floor down to just under it.
  var SX0 = -16, SY0 = -172, SW = 424, SH = 348, SP = 0.09, MX = 101, MY = -115;      // MX, MY: the moon behind the water
  var WATER = null, FOAM = null, NIGHT = null, WN = 26;
  // The wave's edge, from the top of the picture over the crest to the tip, back along the inside and out over the far wall.
  // Left and below of it is water. EDGE0 at k 0, EDGE1 when it has nearly closed.
  var EDGE0 = [48, -220, 66, -178, 92, -152, 124, -134, 147, -114, 153, -94, 146, -80, 138, -92, 122, -101, 102, -102, 84, -93, 76, -78, 80, -64, 96, -55, 120, -52, 146, -54, 172, -62, 204, -78, 240, -92];
  var EDGE1 = [156, -220, 186, -186, 214, -160, 232, -134, 226, -108, 208, -90, 178, -76, 172, -84, 154, -96, 134, -99, 114, -95, 104, -86, 104, -76, 114, -70, 130, -67, 148, -67, 172, -70, 204, -84, 240, -100];
  var TIP = 6;                                            // the point of the edge that is the tip
  function spline(q, n) {                                 // Catmull-Rom through the points, n pieces between two
    var o = [], m = q.length / 2, i, j, k, t, a, b, c, d; for (i = 0; i < m - 1; i++) for (j = 0; j < n; j++) { t = j / n; for (k = 0; k < 2; k++) { a = q[max(0, i - 1) * 2 + k]; b = q[i * 2 + k]; c = q[(i + 1) * 2 + k]; d = q[min(m - 1, i + 2) * 2 + k]; o.push(b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))); } } o.push(q[q.length - 2], q[q.length - 1]); return o;
  }
  // how far every eighth pixel lies from the edge (water > 0), and where along it
  var GW = (SW >> 3) + 2, GH = (SH >> 3) + 3, DF = null, TF = null;
  function field(q, n) {
    var x, y, i, j, X, Y, x0, y0, dx, dy, t, d, b, bt, c, m = q.length / 2; if (!DF) { DF = new Float32Array(GW * GH); TF = new Float32Array(GW * GH); }
    for (y = 0, j = 0; y < GH; y++) for (x = 0; x < GW; x++, j++) {
      X = x * 4 + SX0; Y = y * 4 + SY0; b = 1e9; c = false;
      for (i = 0; i < m - 1; i++) {
        x0 = q[i * 2]; y0 = q[i * 2 + 1]; dx = q[i * 2 + 2] - x0; dy = q[i * 2 + 3] - y0; t = cl(((X - x0) * dx + (Y - y0) * dy) / (dx * dx + dy * dy)); d = X - x0 - dx * t; t = (Y - y0 - dy * t); d = d * d + t * t; if (d < b) { b = d; bt = i / n; }
        if ((y0 > Y) !== (y0 + dy > Y) && X < x0 + (Y - y0) / dy * dx) c = !c;                                    // crossings to the right of the point
      }
      if (Y >= y0 + dy) c = !c;                                                                                   // the far side, down from the last point
      DF[j] = sqrt(b) * (c ? 1 : -1); TF[j] = bt;
    }
  }
  // The town. A house is stamped whole, turned the way the water holds it: upright below, on its side where the wave climbs,
  // on its head above. TOWN[0] hangs around the wave, TOWN[1] from the ceiling. Bright = brightness, + 2 where a window is lit.
  var TOWN = [null, null], CX = 118, CY = -78;
  function house(b, bx, by, ang, w, h, roof, c, seed) {     // foot in the middle, degrees from upright, units
    var s = sin(ang), k = cos(ang), top = h + (roof === 2 ? w * 1.9 : roof === 1 ? w * 0.62 : roof === 3 ? w * 0.5 : 0), R0 = max(top, w) + 2, x, y, X, Y, u, v, e, f, q, o, x0 = max(0, flo((bx - R0 - SX0) * 2)), x1 = min(SW - 1, (bx + R0 - SX0) * 2), y0 = max(0, flo((by - R0 - SY0) * 2)), y1 = min(SH - 1, (by + R0 - SY0) * 2);
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
      X = x / 2 + SX0 - bx + 0.25; Y = y / 2 + SY0 - by + 0.25; u = X * k + Y * s; v = X * s - Y * k; if (v < 0 || v > top || abs(u) > w / 2 + 0.6) continue;
      e = u / (w / 2); f = 0;
      if (v <= h) { if (abs(e) > 1) continue; q = e < 0.3 ? 0.8 : 0.5; if (v > h - 0.7) q *= 0.6; if (e >= 0.3 && e < 0.38) q = 0.95;
        o = mod(v, 4.6); X = mod(u + w / 2, 2.8); if (v < h - 2.4 && v > 2 && o > 1.5 && o < 3.6 && X > 0.9 && X < 2.1 && abs(e) < 0.86) { q *= 0.45; if (rnd(flo(v / 4.6) * 31 + flo((u + w / 2) / 2.8), seed) < (c < 0.9 ? 0.16 : 0.34)) f = 2; } }
      else { o = (v - h) / (top - h); if (roof === 3 ? e * e + o * o > 1 : abs(e) > (roof === 2 ? 0.92 : 1.12) * (1 - o)) continue; q = e < 0.05 * (1 - o) ? 1 : 0.62; if (mod(v, 1.5) < 0.5) q *= 0.88; }
      b[y * SW + x] = c * q * (0.55 + 0.45 * min(1, v / 14)) + f + 0.01;
    }
  }
  function* town() {
    var a = TOWN[0] = new Float32Array(SW * SH), b = TOWN[1] = new Float32Array(SW * SH), i, j, t, r, w, h, q, row, x, n = 0, c, U;
    // three rows, the far ones first; t runs around the wave from its foot on the right, below, up the left and over
    for (row = 0; row < 2; row++) for (t = 0.34 + row * 0.1; t < 5; t += q) {
      n++; w = 11 + rnd(n, 1) * 6; h = [23, 9][row] + rnd(n, 2) * [16, 10][row]; q = rnd(n, 3); c = [0.45, 1][row]; r = [94, 91][row] + rnd(n, 5) * 4; U = row ? q < 0.17 : q < 0.1;
      house(a, CX + r * 1.22 * cos(t), CY + r * sin(t), t - PI / 2 + (rnd(n, 6) - 0.5) * 0.14, U ? 8 : w, U ? 32 + rnd(n, 7) * 8 : h, U ? 2 : q > 0.93 ? 3 : 1, c, n); q = (w + 1 + rnd(n, 4) * [16, 7][row]) / 96; if (n % 14 === 0) yield; }
    yield;
    for (row = 0; row < 2; row++) for (x = -20 + row * 5; x < 204; x += q) { n++; w = 12 + rnd(n, 1) * 7; h = [25, 9][row] + rnd(n, 2) * [16, 11][row]; q = rnd(n, 3); c = [0.45, 1][row]; U = row ? q < 0.17 : q < 0.1; house(b, x, -146 - rnd(n, 5) * 3, PI + (rnd(n, 6) - 0.5) * 0.08, U ? 9 : w, U ? 33 + rnd(n, 7) * 8 : h, U ? 2 : q > 0.93 ? 3 : 1, c, n); q = w + 1 + rnd(n, 4) * [18, 8][row]; if (n % 14 === 0) yield; }
  }
  // torn lace: bright threads between cells that lie around scattered points. -> 0 on a thread, growing into the holes
  function lace(x, y) {
    var i = flo(x), j = flo(y), a = 9, b = 9, u, v, d, p, q, h;
    for (q = j - 1; q <= j + 1; q++) for (p = i - 1; p <= i + 1; p++) { h = (q * 57 + p * 131) & 65535; u = p + LAT[h] - x; v = q + LAT[(h + 7919) & 65535] - y; d = u * u + v * v; if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    return sqrt(b) - sqrt(a);
  }
  function lampAt(x, y, r) { x = (x - MX) / 1.15; y -= MY; return M.exp(-(x * x + y * y) / (r * r)); }
  function put3(D, i, l, v) { var q = M.round(cl(v) * (l.n - 1)) * 3; D[i] = l[q]; D[i + 1] = l[q + 1]; D[i + 2] = l[q + 2]; }
  // a wave with sky left in it. u 0..1: how far it has come over
  function* wave(n, u) {
    var q = [], i, x, y, X, Y, d, t, r, a, dx, dy, e = u * u * (3 - 2 * u), Cx = 118 + 18 * u, Cy = -78 - 4 * u, cv = sheet(SW, SH), g = cv.getContext('2d'), id = g.createImageData(SW, SH), D = id.data, k, v, m, w, c, f, s, gx, gy, tr, b, wx, wy, h, foamW, l, mr = 11, em = RGB[P7.ember[4]], TC = TOWN[0], ca = cos(u * 0.42), sa = sin(u * 0.42);
    for (i = 0; i < EDGE0.length; i++) q.push(EDGE0[i] + (EDGE1[i] - EDGE0[i]) * e);
    field(spline(q, 5), 5); yield;
    for (y = 0, i = 0; y < SH; y++) { if (y && y % 58 === 0) yield; for (x = 0; x < SW; x++, i += 4) {
      X = x / 2 + SX0; Y = y / 2 + SY0; dx = (x & 7) / 8; dy = (y & 7) / 8; k = (y >> 3) * GW + (x >> 3);
      d = (DF[k] * (1 - dx) + DF[k + 1] * dx) * (1 - dy) + (DF[k + GW] * (1 - dx) + DF[k + GW + 1] * dx) * dy; t = TF[(y + 4 >> 3) * GW + (x + 4 >> 3)];
      wx = nz(X * 0.16, Y * 0.16) - 0.5; wy = nz(X * 0.16 + 40, Y * 0.16 + 9) - 0.5; d += wx * 5; if (d < 16 && d > -14) d += (nz(X * 0.5 + 9, Y * 0.5) - 0.5) * 2.2;
      m = lampAt(X, Y, 34); D[i + 3] = 255;
      foamW = t < 12 ? 4.5 + 7 * M.exp(-(t - TIP) * (t - TIP) / 5) : 2.2; foamW *= 1 + 0.25 * u;
      f = 0; if (d < foamW * 1.7 && d > -foamW * 0.55) {                                                 // lace, thick at the edge, thinner inwards, a few torn pieces outside
        l = lace((X + wx * 5) * 0.27, (Y + wy * 5) * 0.27); s = d > 0 ? 1 - d / (foamW * 1.7) : 1 + d / (foamW * 0.55); f = l < 0.05 + 0.42 * s * s ? 0.45 + 0.55 * s : 0; if (d > 0 && d < foamW * 0.4) f = max(f, 0.8); }
      if (d <= 0 && !f) {                                                                                   // the night that is left
        r = 0.1 + 0.24 * M.exp(-((X - MX) * (X - MX) + (Y - MY) * (Y - MY)) / 3600) + 0.2 * sm(-110, -52, Y) + (nz(X * 0.02 + 3, Y * 0.09) - 0.5) * 0.06; put3(D, i, NIGHT, r); if (rnd(x, y) > 0.9975 && r < 0.5) put3(D, i, NIGHT, 0.75); continue; }
      dx = (X - Cx) / 1.28; dy = Y - Cy; r = sqrt(dx * dx + dy * dy); a = M.atan2(dy, dx);
      // light that comes through: the thinner the water the more
      tr = M.exp(-max(0, d) / 26); b = nz(a * 5.5 + wx * 0.7, r * 0.17) * 0.6 + nz(a * 9 + 7, r * 0.5) * 0.4;                    // long threads along the way the water climbs
      v = 0.07 + 0.05 * sm(0, -120, Y) + tr * (0.12 + 0.4 * m) + 0.1 * m; v *= 0.74 + 0.52 * b; l = 1 - abs(2 * nz(a * 1.7 + 30 + wx * 0.5, r * 0.3 + wx) - 1); if (l > 0.9) v += (0.05 + 0.16 * m) * tr + 0.02;
      // the town, deep inside
      dx = X - CX; dy = Y - CY; h = CX + dx * ca + dy * sa * 1.22 + wx * 2.2 + sin(Y * 0.5) * 0.5; k = CY - dx * sa / 1.22 + dy * ca + wy * 2.2; k = flo((k - SY0) * 2); h = flo((h - SX0) * 2); c = k >= 0 && k < SH && h >= 0 && h < SW ? TC[k * SW + h] : 0; w = c >= 2; if (w) c -= 2;
      s = (0.42 + 0.58 * sm(-30, -70, Y)) * sm(3, 16, d); if (c > 0) v += (0.13 + 0.38 * c + 0.12 * m - v) * 0.88 * s; else v *= 1 - 0.32 * s * sm(40, 70, sqrt(dx * dx / 1.5 + dy * dy));
      put3(D, i, WATER, v);
      if (w && s > 0.1) { s *= 0.62 + 0.34 * sm(-40, -70, Y); D[i] += (em[0] - D[i]) * s; D[i + 1] += (em[1] - D[i + 1]) * s; D[i + 2] += (em[2] - D[i + 2]) * s * 0.7; }
      s = X - MX - wx * 2; k = Y - MY - wy * 2.5; s = sqrt(s * s + k * k); if (s < mr && d > 0) put3(D, i, WATER, (0.68 + 0.2 * sm(mr, mr - 5, s) - 0.1 * nz(X * 0.2, Y * 0.3)) * (1 - 0.14 * u));      // the moon itself, through the lip
      if (f) put3(D, i, FOAM, f * (0.44 + 0.55 * m) + 0.1 * (d < 1.5 ? 1 : 0));
    } }
    small(D, n); g.putImageData(id, 0, 0); A.sea[n] = cv;
  }
  // things that give the size: a lighthouse at the foot of the wall, birds that hang in the air
  function small(D, n) {
    function dot(X, Y, c, k) { var i = (flo((Y - SY0) * 2) * SW + flo((X - SX0) * 2)) * 4; c = RGB[c]; k = k || 1; D[i] += (c[0] - D[i]) * k; D[i + 1] += (c[1] - D[i + 1]) * k; D[i + 2] += (c[2] - D[i + 2]) * k; }
    var i, x, y, w, X, Y, s, B = [88, -86, 1, 94, -89, 1, 99, -85, 0, 91, -80, 0, 104, -88, 1, 150, -72, 0, 155, -75, 1, 40, -62, 0, 36, -58, 1];
    for (i = 0; i < B.length; i += 3) { X = B[i] + n * 1.5; Y = B[i + 1] + (n > 4 ? 26 : 0); s = B[i + 2]; w = s ? 3 : 2; for (x = -w; x <= w; x++) dot(X + x / 2, Y - (abs(x) === w ? 0 : x ? 0.5 : 0), P7.steel[4], abs(x) === w ? 0.5 : 0.9); }
    X = 166; for (y = 0; y < 22; y++) { w = y > 18 ? 1 : 1.5 + (18 - y) * 0.06; for (x = -w; x <= w; x += 0.5) dot(X + x / 2, -6 - y / 2, y === 17 || y === 18 ? P7.ember[4] : y % 7 < 3 ? P7.steel[3] : P7.steel[2], x > 0 && y < 17 ? 0.5 : 0.9); }
    for (x = -14; x <= 14; x++) for (y = 0; y < 5 - abs(x) * 0.3 + LAT[x + 60] * 2; y++) dot(X + x / 2, -3 - y / 2, P7.night[0]);
    for (x = 0; x < 60; x++) for (y = -x / 9 | 0; y <= x / 9; y++) dot(X - 1.5 - x / 2, -14.5 + y / 2, P7.gold[4], 0.3 * (1 - x / 60));
  }
  function* ceiling(n, gap) {
    var x, y, i, X, Y, cv = sheet(SW, SH), g = cv.getContext('2d'), id = g.createImageData(SW, SH), D = id.data, w, u, v, m, r, a, b, c, l, h, k, s, wx, HZ = -52, em = RGB[P7.ember[4]], lip, back, f, q;
    for (y = 0, i = 0; y < SH; y++) { if (y && y % 70 === 0) yield; for (x = 0; x < SW; x++, i += 4) {
      X = x / 2 + SX0; Y = y / 2 + SY0; D[i + 3] = 255; wx = nz(X * 0.12, Y * 0.12) - 0.5;
      lip = -72 + (X - 90) * (X - 90) * 0.0011 - gap * 0.5 + wx * 5; back = lip + gap * sm(20, 150, X) * 1.2;
      m = M.exp(-((X - MX) * (X - MX) / 900 + (Y + 104) * (Y + 104) / 1100));
      if (gap && Y > lip && Y < back) { put3(D, i, NIGHT, 0.24 + 0.24 * sm(lip, back, Y) + 0.16 * M.exp(-(X - MX) * (X - MX) / 4000)); f = min(Y - lip, back - Y); s = lace(X * 0.27, Y * 0.27); if (f < 1 || f < 7 && s < 0.5 - f * 0.07) put3(D, i, FOAM, (Y - lip < back - Y ? 0.62 : 0.5) + 0.25 * M.exp(-(X - MX) * (X - MX) / 1800)); continue; }
      if (Y < lip) {                                                                                         // the underside of the sea, seen flat from below: near at the top, far at the bottom
        w = 46 / (HZ - Y); u = (X - 96) * w; v = 46 * w; q = nz(u * 0.13 + 50, v * 0.2) - 0.5;
        a = 1 - abs(2 * nz(u * 0.11 + q * 1.5 + 9, v * 0.34) - 1); b = 1 - abs(2 * nz(u * 0.24 + 20 + q * 2, v * 0.7 + 5) - 1);
        s = 0.12 + 0.36 * m + 0.05 * sm(-70, -130, Y); r = s * (0.5 + 0.55 * a * a + 0.35 * b * b) + (a > 0.9 ? 0.1 + 0.2 * m : 0);
        // the town hangs from above with its roofs down
        k = flo((Y + q * 5 + sin(Y * 0.7) * 0.5 - SY0) * 2); h = flo((X + q * 7 - SX0) * 2); c = k >= 0 && k < SH && h >= 0 && h < SW ? TOWN[1][k * SW + h] : 0; f = c >= 2; if (f) c -= 2;
        if (c > 0) r += (0.13 + 0.4 * c + 0.16 * m - r) * 0.86; else r *= 0.62 + 0.38 * sm(-122, -100, Y); put3(D, i, WATER, r); if (f) { s = 0.9; D[i] += (em[0] - D[i]) * s; D[i + 1] += (em[1] - D[i + 1]) * s; D[i + 2] += (em[2] - D[i + 2]) * s * 0.7; }
      } else {                                                                                                // the wall behind you: calm
        r = 0.055 + 0.16 * M.exp(-(Y - max(lip, back)) / 9) * (0.5 + 0.5 * nz(X * 0.07, 3)) + 0.05 * nz(X * 0.09 + wx, Y * 0.02); put3(D, i, WATER, r);
      }
    } }
    small(D, n); g.putImageData(id, 0, 0); A.sea[n] = cv;
  }

  // ================================================================ the roof underfoot
  function slates(x0, x1) {
    var y1 = 34, r = rel(1, x0, x1, -1, y1), y, x, i = 0, X, Y, s, u, v, k, row, f, id, off, z, e, d, tone = new Float32Array(r.w * r.h), wet = new Float32Array(r.w * r.h), LD = 45, lead, ww, lx;
    for (y = 0; y < r.h; y++) for (x = 0; x < r.w; x++, i++) {
      X = x / 2 + x0 + 0.25; Y = y / 2 - 1 + 0.25; s = 1 + max(0, Y) / DEPTH; u = (X - 90) / s; v = DEPTH / s; if (Y < 0) { r.H[i] = 1.5; r.m[i] = LEAD; tone[i] = 0.06; wet[i] = 0.7; continue; }
      
      k = (DEPTH - v) / 3.05; row = flo(k); f = k - row; ww = 7.6; off = row * 3.8 + LAT[row * 17 + 5] * 2.4; id = flo((u + off) / ww); e = (u + off) / ww - id; off = LAT[(id & 255) | (row & 255) << 8];
      lx = mod(u + 22, LD) - LD / 2; lead = abs(lx) < 1.25;
      if (lead) { r.H[i] = 3 + sqrt(1.6 - lx * lx) * 1.7; r.m[i] = LEAD; tone[i] = -0.02 + (mod(v, 7) < 0.35 ? -0.12 : 0); wet[i] = 0.55; continue; }
      z = f * 1.7 * s + (off - 0.5) * 1.1 + (e - 0.5) * (LAT[(id * 3 & 255) | (row * 5 & 255) << 8] - 0.5) * 2;       // each slate lies over the one behind it and tilts a little
      if (off > 0.955) { r.H[i] = -1.5 + (abs(mod(u, 3) - 1.5) < 0.4 ? 1 : 0); r.m[i] = WOOD; tone[i] = -0.06; continue; }
      if (e < 0.055 / s || e > 1 - 0.03) { z -= 2; } if (off > 0.8 && f > 0.72 && e < 0.4) z -= 1.7;                                           // joints, chipped corners
      r.H[i] = z; r.m[i] = SLATE; tone[i] = (off - 0.5) * 0.17; wet[i] = 0.5 + 0.5 * off + (abs(lx) < 4 ? 0.2 : 0);
    }
    r.tone = tone; r.wet = wet; weather(r, 0.5, 0); return r;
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
  // the boat, keel up against the water; 34 x 30 fine pixels
  function boat() {
    var ROWS = [
      '..........mmmmmmmmmmmmmmmmmm..........', '......mmmmhhhhhhhhhhhhhhhhhhmmmm......', '....mmhhhhhhhhhhhhhhhhhhhhhhhhhhmm....', '...mhhhhddddddddddddddddddddhhhhhhm...', '..mhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhm..', '..wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww..', '.www......ppp......ss............www..', '.ww......ppppp.....ss..........l..ww..',
      '.w.......ppppp.....ss..........l...w..', '.........pppppp....ss.........LLL.....', '..........pppp.....ss........LLYLL....', '..........ppp......ss........LYYYL....', '...........p.......ss........LLYLL....', '...................ss.........LLL.....', '...................ss.................', '...................ss.................', '...................ss.................', '.............bbbbbbbbbbbbbb...........', '..............bbbbbbbbbbbb............', '...................ss.................', '...................s..................', '...................s..................'];
    var c = { m: P7.night[0], d: P7.night[0], h: P7.wood[1], w: P7.wood[4], p: P7.night[0], b: P7.bone[1], s: P7.wood[3], l: P7.wood[2], L: P7.ember[4], Y: P7.gold[5] };
    return paint(38, ROWS.length, function (x, y, o) { var k = ROWS[y][x], q; if (k === '.') return; q = RGB[c[k]]; o[0] = q[0]; o[1] = q[1]; o[2] = q[2]; o[3] = 1; });
  }

  // ================================================================
  function* build(z) {                                    // yields between layers: see warm() in paint7.js
    var a, i, L, r, s, ex, hz, sl; Z = z; P7 = Z.R; RGB = R.Pal.rgb; if (!LAT) lattice(); PXN = 0; A = a = { sea: [], drop: [], floor: [], floorF: [] };
    WATER = lut([P7.night[0], P7.teal[0], P7.teal[0], mixc(P7.teal[0], P7.teal[1], 0.5), P7.teal[1], mixc(P7.teal[1], P7.patina[1], 0.5), mixc(P7.teal[2], P7.patina[1], 0.5), P7.teal[2], mixc(P7.teal[2], P7.teal[3], 0.5), P7.teal[3], P7.patina[3], P7.teal[4], mixc(P7.patina[3], P7.steel[5], 0.6), P7.steel[5]], WN);
    FOAM = lut([P7.teal[1], P7.teal[2], mixc(P7.teal[3], P7.steel[2], 0.5), P7.steel[3], P7.steel[4], P7.steel[5], P7.steel[5]], 12);
    NIGHT = lut([P7.night[0], P7.night[1], P7.night[2], P7.night[3], mixc(P7.night[4], P7.steel[2], 0.5), P7.steel[2], P7.steel[3]], 14);
    yield* town(); yield;
    for (i = 0; i < 5; i++) { yield* wave(i, i / 4); yield; }
    yield* ceiling(5, 26); yield; yield* ceiling(6, 9); yield; yield* ceiling(7, 0); yield;
    hz = mixc(P7.teal[1], P7.steel[1], 0.4); sl = lut([P7.night[0], P7.stone[0], P7.steel[0], P7.teal[0], P7.steel[1], mixc(P7.steel[1], P7.teal[1], 0.5), P7.steel[2], P7.steel[3], P7.steel[4]], 26);
    ex = [0, sl, sl, lut([P7.night[0], P7.steel[0], P7.steel[1], P7.steel[3]], 16), 0, sl, lut([P7.night[1], P7.steel[0], P7.steel[1], P7.steel[2], P7.steel[3], P7.steel[4]], 22), 0, lut([P7.wood[0], P7.wood[1], P7.wood[2]], 10)];
    r = ridge(); a.ridge = spr(shade(r, { x: 104, y: -120, key: 0.6, fill: 0.16, amb: 0.03, z: 0.04, vary: 0.1, hazeC: hz, haze: function () { return 0; }, luts: ex }), r.x0, r.y0, r.p); yield;
    L = { flat: true, x: 104, y: -60, key: 0.5, fill: 0.2, amb: 0.1, z: 0.2, vary: 0.16, hazeC: hz, haze: function (X, Y) { return 0.2 * sm(9, -1, Y); }, luts: ex };
    for (i = 0; i < 3; i++) { r = slates([-224, -16, 194][i], [-12, 198, 404][i]); yield; s = shade(r, L); yield; floorSheet(r, s); yield; }
    a.net = ripples(); a.boat = boat(); a.cold = glowOf(96, RGB[P7.teal[4]], 1.7); a.warm = glowOf(48, RGB[P7.ember[3]], 1.8); yield;
    a.far = [beads(420, 3, 1.5, 0.7, 0), beads(420, 3, 1.5, 0.7, 1)]; yield; a.mid = [beads(210, 9, 4, 1.4, 0), beads(210, 9, 4, 1.4, 1)]; a.fore = [beads(70, 15, 6, 1.6, 0), beads(70, 15, 6, 1.6, 1)]; yield;
    for (i = 0; i < 2; i++) { r = a.sea[i * 7].getContext('2d').getImageData(0, 0, SW, SH).data; a.drop.push(soft(drop(r, 8), 0.7), soft(drop(r, 5), 0.6), soft(drop(r, 11), 1)); yield; }
    R.Art.PLACE7[2].px = PXN;
  }

  // ================================================================ every frame
  // mt: a clock that runs only while the two of them move. rate: 0 still .. 1 a dash.
  var ST = null, mt = 0, rate = 0, lastT = -1, px = 0, py = 0, rx = 0, ry = 0, lcx = 0, shown = 0, seen = false, wait = 0, real = 0, bx = 46, NA = [1, 1, 1, 1, 1];
  function motion(t, cx, k) {
    var dt = t - lastT, v = 0, p, r, n = min(7, flo(k * 7 + 0.3)), now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; lastT = t;
    if (n !== shown && (abs(n - shown) > 1 && (dt < 0 || dt > 0.2 || n < shown || abs(n - shown) > 2))) shown = n;
    if (dt < 0 || dt > 0.2) dt = 0;
    if (ST) { p = ST.p; r = ST.r; if (dt > 0) { v = min(30, abs(p.x - px) + abs(p.y - py) + abs(r.x - rx) + abs(r.y - ry)); if (p.clip !== 'idle' || r.clip !== 'idle') mt += dt * 0.1; } px = p.x; py = p.y; rx = r.x; ry = r.y; }
    else if (dt > 0) { v = abs(cx - lcx); if (v < 0.3) v = 0; }
    if (v < 0.02) v = 0; mt += v / 230; v = min(1, v / max(dt, 0.0166) / 300); rate += (v - rate) * (v > rate ? 0.5 : 0.3); if (!v && rate < 0.03) rate = 0;
    // when it leans: behind an impact drawing (see LOOK7), else in a rush of the camera
    if (n !== shown) { wait += dt; if (dt > 0 && abs(cx - lcx) / dt > 150 || wait > 6 && rate > 0.4) { shown = n; wait = 0; } } else wait = 0;
    lcx = cx; p = now - real; real = now; bx += min(0.05, max(0, p)) * 2.6; if (bx > 214) bx = -44;
  }
  function hidden(k) { shown = min(7, flo(k * 7 + 0.3)); wait = 0; }
  function sheets(g, cv, x, y, fy, al) { var i, j; if (al <= 0.02) return; g.globalAlpha = al; x = -mod(x, 240); y = mod(y, 200) - 200 + fy - 172; for (j = 0; j < 3; j++) if (y + j * 200 > -200 && y + j * 200 < fy + 40) for (i = 0; i < 2; i++) if (x + i * 240 < 180) g.drawImage(cv, half(x + i * 240), half(y + j * 200), 240, 200); g.globalAlpha = 1; }
  function rain(g, q, cx, p, sp, fy, al) { var s = sm(0.2, 0.55, rate); sheets(g, q[0], cx * p, mt * sp, fy, al * (1 - s)); sheets(g, q[1], cx * p, mt * sp, fy, al * s); }

  function back(g, t, cx, fy, o) {
    var a = A, k = o.k || 0, f = o.flash || 0, x, y, s; motion(t, cx, k); s = a.sea[shown]; seen = true;
    x = half(SX0 - cx * SP); g.drawImage(s, x, fy + SY0, SW / 2, SH / 2); if (fy + SY0 > 0) g.drawImage(s, 0, 0, SW, 1, x, 0, SW / 2, fy + SY0);
    if (f > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = min(1, f); g.drawImage(s, x, fy + SY0, SW / 2, SH / 2); g.globalAlpha = f * 0.35; g.imageSmoothingEnabled = true; g.drawImage(a.cold, MX - cx * SP - 130, fy - 190, 260, 200); g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    if (shown > 5) { x = bx - cx * SP; y = fy - 94 + (bx - 90) * (bx - 90) * 0.0006; g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(a.warm, x - 17, y - 12, 36, 36); g.globalAlpha = 0.6; g.drawImage(a.warm, x - 5, y - 22, 12, 28); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(a.boat, half(x - 14.5), half(y), 19, 11); Z.dot(g, P7.patina[3], x - 25, y - 0.5, 10, 0.5); Z.dot(g, P7.teal[4], x + 6, y - 0.5, 7, 0.5); Z.dot(g, P7.teal[3], x - 38, y - 1.5, 17, 0.5); }
    rain(g, a.far, cx, 0.3, 150, fy, 0.75);
    put(g, a.ridge, cx, fy); roof(g, t, cx, fy, k, f);
    rain(g, a.mid, cx, 0.8, 250, fy, 0.9);
  }
  function tile(g, s, cx, fy, al) { g.globalAlpha = al; g.drawImage(s.cv, half(s.x - cx), fy + s.y, s.w, s.h); g.globalAlpha = 1; }
  function roof(g, t, cx, fy, k, f) {
    var a = A, i, n, u, v, e, x, y;
    g.save(); g.transform(1, 0, -cx / DEPTH, 1, cx * fy / DEPTH, 0); for (i = 0; i < 3; i++) tile(g, a.floor[i], cx, fy, 1); if (f > 0) for (i = 0; i < 3; i++) tile(g, a.floorF[i], cx, fy, f * 0.8);
    if (shown > 2) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (shown - 2) * 0.12; x = -mod(cx + mt * 9, 240) - 8; g.drawImage(a.net, half(x), fy, 256, 36); g.drawImage(a.net, half(x + 240), fy, 256, 36); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    g.restore();
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = 0.24 + 0.12 * f; g.drawImage(a.cold, MX - cx * SP - 40, fy - 12, 80, 44); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over';
    // drops that had just struck when it stopped: small crowns of water
    n = 24; for (i = 0; i < n; i++) { u = mt * 7 + i * 0.37; v = u - flo(u); e = flo(u) * 31 + i; x = Z.rnd(e, i, 3) * 184 - 2; y = Z.rnd(e, i, 4); y = 1 + y * y * 31; crown(g, x, fy + y, v, 0.7 + y / 30); }
  }
  function crown(g, x, y, v, s) { var c = P7.steel, d = P7.patina[3]; if (v < 0.4) { Z.dot(g, c[5], x - 1.5 * s, y - 2 * s, 0.5, s); Z.dot(g, c[5], x + 1.5 * s, y - 2.5 * s, 0.5, s); Z.dot(g, d, x, y - 1.5 * s, 0.5, s); Z.dot(g, d, x - s, y, 2 * s + 0.5, 0.5); } else if (v < 0.7) { Z.dot(g, c[5], x - 2.5 * s, y - 3 * s, 0.5, 0.5); Z.dot(g, c[5], x + 2 * s, y - 4 * s, 0.5, 0.5); Z.dot(g, c[4], x, y - 3 * s, 0.5, s); Z.dot(g, d, x - 2 * s, y, 4 * s, 0.5); } else { Z.dot(g, c[2], x - 3 * s, y, 1.5 * s, 0.5); Z.dot(g, c[2], x + 1.5 * s, y, 1.5 * s, 0.5); } }

  // x, y at mt 0, which drop, speed
  var NEAR = [18, -96, 0, 1, 96, -138, 1, 1.15, 168, -30, 2, 1.05, 236, -112, 1, 0.9, 300, -66, 0, 1.1];
  function front(g, t, cx, fy, o) {
    var a = A, i, n, x, y, s, h, b = shown > 4 ? 3 : 0, w;
    rain(g, a.fore, cx, 1.2, 380, fy, 0.9);
    g.imageSmoothingEnabled = true;
    for (i = 0, n = 0; i < NEAR.length; i += 4, n++) {
      s = a.drop[NEAR[i + 2] + b]; h = s.height / 2; w = s.width / 2; x = mod(NEAR[i] - cx * 1.5, 340) - 60; y = fy - 190 + mod(NEAR[i + 1] + 190 + mt * 430 * NEAR[i + 3], 240);
      // never in front of a body that stands still
      h = 1; if (ST) { h = min(abs(x - ST.p.x + cx), abs(x - ST.r.x + cx)); h = y > fy - 96 && y < fy + 10 ? sm(14, 30, h) : 1; } NA[n] += (h - NA[n]) * 0.2; if (x < -20 || x > 200 || NA[n] < 0.03) continue;
      g.globalAlpha = NA[n]; g.drawImage(s, x - w / 2, y - s.height / 4 * (1 + rate * 0.4), w, s.height / 2 * (1 + rate * 0.8));
    }
    g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  }

  R.Art.PLACE7[2] = { build: build, back: back, front: front };
  R.Art.LOOK7[2] = function (q, t, cx, fy, o, st) {
    var f = o.flash || 0, k, x = MX - cx * SP; if (!seen) hidden(o.k || 0); seen = false; if (st && st.p && st.r) ST = st; k = shown / 7;      // not drawn: an impact drawing had the screen
    q.amb = [0.96 + f * 0.05, 1 + f * 0.08, 1.02 + f * 0.12]; q.body = [0.5, 0.62, 0.7]; q.sky = [0.34 + f, 0.66 + f, 0.66 + f];
    R.Lens7.light(x, fy - 100, 130, 0.62 + 0.15 * k, [0.55, 0.95, 0.9], true);
    if (f > 0.05) R.Lens7.light(96, fy - 120, 250, 0.4 * f, [0.6, 0.95, 0.95], true);
    if (shown > 5) R.Lens7.light(bx - cx * SP + 4, fy - 92, 46, 0.35, [1, 0.6, 0.25], true);
    q.ray = { x: x, y: fy + MY, s: 0.4 + 0.25 * f, col: [0.5, 0.95, 0.88], len: 0.75 };
    q.fog = 0.2; q.fogC = [0.1, 0.24, 0.26]; q.fogV = 0; q.fogH = 40; q.lift = [0, 0.008, 0.014]; q.con = 1.1; q.sat = 1.06; q.bloom = 0.62; q.vig = 0.5;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
