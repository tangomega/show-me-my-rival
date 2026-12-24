// SHOW ME MY RIVAL - the seventh fight, place 3: THE THIEF (ART7.md). Behind the victory screen.
//
// The screen that said IT IS OVER hangs in the dark, cut in two, and the light of whatever lies behind it comes through the cut.
// Things are carved as heights and lit by that one light (relief), as in place 1. The eye stands 50 units above the floor:
// a thing whose foot is on row y has the parallax 1 + y / 50.
//   far   an avenue of racks full of frames, one point perspective, ending in haze
//   mid   the two halves on chains; a torn portrait, blank buttons as tombstones, health bars of leaded glass
//   floor black glass: everything hangs in it upside down, broken at the tiles
//   near  a fallen letter, the corner of a frame, ash: soft and dark
// o.k 0..1: the halves drift apart, more light, the picture comes off in squares.  o.held 'S' 'G' 'F': that blank button burns.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, exp = M.exp, min = M.min, max = M.max, floor = M.floor, PI = M.PI;
  var Z = R.Art.paint7, Q = R.Pal.R7, cl = Z.cl, smooth = Z.smooth, mix = Z.mix, rnd = Z.rnd, EYE = 50, NO = -1e6, A = null, NT = null;
  var SP = 0.45, SX = 90, SY = -98, HW = 68, HH = 33;                   // the screen: parallax, middle, half size
  var NX = 0.8, NY = 0.6, CX0 = 4;                                    // the cut: its normal, and where it crosses the middle row
  var FOOT = -EYE * (1 - SP);                                         // the row of the floor under the screen

  // ---------------------------------------------------------------------------------------------- tones
  function lut(r, steps) {                                            // a ramp with a few steps between its colours
    var n = r.length - 1, N = n * (steps || 3), t = [], i, f, k, a, b;
    for (i = 0; i <= N; i++) { f = i / N * n; k = min(n - 1, floor(f)); f -= k; a = R.Pal.rgb[r[k]]; b = R.Pal.rgb[r[k + 1]]; t.push(mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)); }
    t.n = N; return t;
  }
  var GILT = lut([Q.stone[0], Q.wood[0], Q.gold[0], Q.bronze[1], Q.gold[1], Q.bronze[2], Q.gold[2], Q.bronze[4], Q.gold[4], Q.gold[5]], 2),
    BONE = lut([Q.stone[0], Q.wood[1], Q.wood[2], Q.bone[1], Q.bone[2], Q.bone[3], Q.bone[4], Q.bone[5]], 3),
    WOOD = lut([Q.stone[0], Q.wood[0], Q.wood[1], Q.wood[2], Q.wood[3], Q.wood[4], Q.wood[5], Q.bone[5]], 3),
    IRON = lut([Q.stone[0], Q.stone[1], Q.stone[2], Q.wood[2], Q.stone[3], Q.stone[4], Q.bone[3], Q.bone[5]], 3),
    HAZE = lut([Q.stone[0], Q.wood[0], Q.wood[1], Q.wood[2], Q.bone[1], Q.bone[2], Q.bone[3], Q.bone[4]], 6),
    REDG = lut([Q.stone[0], Q.cloth[0], Q.cloth[1], Q.cloth[2], Q.cloth[3], Q.cloth[5]], 3),
    PANEL = lut([Q.stone[0], Q.wood[0], Q.bronze[0], Q.wood[1], Q.wood[2], Q.wood[3], Q.wood[4], Q.bone[4]], 3);
  function noise() {                                                  // one tileable sheet of soft noise, 256 x 256
    var o, n, s, x, y, i, j, u, v, a = 0.5, lat, k, sum = new Float32Array(65536);
    for (o = 0, n = 8; o < 5; o++, n *= 2, a *= 0.55) {
      s = 256 / n; lat = new Float32Array(n * n); for (k = 0; k < n * n; k++) lat[k] = rnd(k, o, 93);
      for (y = 0; y < 256; y++) for (x = 0; x < 256; x++) {
        i = floor(x / s); j = floor(y / s); u = x / s - i; v = y / s - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        sum[y * 256 + x] += a * mix(mix(lat[j * n + i], lat[j * n + (i + 1) % n], u), mix(lat[(j + 1) % n * n + i], lat[(j + 1) % n * n + (i + 1) % n], u), v);
      }
    }
    for (k = 0; k < 65536; k++) sum[k] = cl((sum[k] / 1.056 - 0.5) * 1.7 + 0.5);
    return sum;
  }
  function nz(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // layer: a canvas with its place in the world. Units; two fine pixels each
  function lay(p, x0, y0, x1, y1) { var c = canvas((x1 - x0) * 2, (y1 - y0) * 2); return { cv: c, g: c.getContext('2d'), p: p, x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }
  function put(g, l, cx, fy, dx, dy) { var x = Z.half(l.x - cx * l.p + (dx || 0)); if (x > 180 || x + l.w < 0) return; g.drawImage(l.cv, x, Z.half(fy + l.y + (dy || 0)), l.w, l.h); }
  function small(l, q) { var c = canvas(M.ceil(l.w * 2 / q), M.ceil(l.h * 2 / q)), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(l.cv, 0, 0, c.width, c.height); l.cv = c; l.g = null; return l; }

  // ---------------------------------------------------------------------------------------------- relief
  // f(x, y) in units -> height in fine pixels or NO; it sets mt (ramp), al (how light the stuff is), em (its own light).
  // li(x, y, L) sets L.x L.y L.z L.i: where the light is and how strong. amb: what the dark leaves.
  var mt = null, al = 1, em = 0, LT = { x: 0, y: 0, z: 0, i: 0 };
  function relief(l, x0, y0, x1, y1, f, li, amb, ao) {
    var w = M.round((x1 - x0) * 2), h = M.round((y1 - y0) * 2), n = w * h, H = new Float32Array(n), B = new Float32Array(n), E = new Float32Array(n), T = new Array(n), x, y, i, k, v, gx, gy, L, e, o, q, id, d, t, X, Y, u;
    ao = ao || 0.06;
    for (y = 0, i = 0; y < h; y++) for (x = 0; x < w; x++, i++) { al = 1; em = 0; H[i] = f(x0 + x / 2, y0 + y / 2); B[i] = al; E[i] = em; T[i] = mt; }
    function at(x, y, m) { if (x < 0 || y < 0 || x >= w || y >= h) return m; var v = H[y * w + x]; return v === NO ? m - 4 : v; }
    id = l.g.getImageData(M.round((x0 - l.x) * 2), M.round((y0 - l.y) * 2), w, h); d = id.data;
    for (y = 0, i = 0; y < h; y++) for (x = 0; x < w; x++, i++) {
      v = H[i]; if (v === NO) continue;
      gx = (at(x + 1, y, v) - at(x - 1, y, v)) / 2; gy = (at(x, y + 1, v) - at(x, y - 1, v)) / 2; L = 1 / sqrt(1 + gx * gx + gy * gy);
      X = x0 + x / 2; Y = y0 + y / 2; li(X, Y, LT);
      e = 0; for (k = 0; k < 8; k++) { o = k < 4 ? 2 : 7; q = k & 3; e += min(8, max(0, at(x + (q === 1 ? -o : q === 3 ? o : 0), y + (q === 0 ? -o : q === 2 ? o : 0), v) - v)); }
      e = 1 / (1 + e * ao);
      u = (amb * (0.7 - 0.3 * gy * L - 0.12 * gx * L) + max(0, (-gx * LT.x - gy * LT.y + LT.z) * L) * LT.i) * B[i] * e + E[i];
      X = floor(X * 2); Y = floor(Y * 2); t = T[i]; k = M.round(u * t.n + (nz(X * 3 + 40, Y * 3) - 0.5) * 0.9); k = (k < 0 ? 0 : k > t.n ? t.n : k) * 3; q = i * 4;
      d[q] = t[k]; d[q + 1] = t[k + 1]; d[q + 2] = t[k + 2]; d[q + 3] = 255;
    }
    l.g.putImageData(id, M.round((x0 - l.x) * 2), M.round((y0 - l.y) * 2));
  }
  // a soft picture from floats: f(x, y, p) in units sets p.v (tone) p.a; q = one point for q x q fine pixels
  function soft(l, r, q, f) {
    var w = M.ceil(l.w * 2 / q), h = M.ceil(l.h * 2 / q), c = q > 1 ? canvas(w, h) : l.cv, g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data, p = { v: 0, a: 1, r: r }, x, y, i = 0, k, t;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, i += 4) { p.a = 1; p.r = r; f(l.x + (x + 0.5) * q / 2, l.y + (y + 0.5) * q / 2, p); if (p.a <= 0) continue; t = p.r; k = M.round(p.v * t.n + (rnd(x, y, 7) - 0.5) * 0.9); k = (k < 0 ? 0 : k > t.n ? t.n : k) * 3; d[i] = t[k]; d[i + 1] = t[k + 1]; d[i + 2] = t[k + 2]; d[i + 3] = p.a * 255; }
    g.putImageData(id, 0, 0); if (q > 1) { l.cv = c; l.g = null; } return l;
  }

  // ---------------------------------------------------------------------------------------------- letters
  // written with a broad pen held at a slant, then cut as ridges: the distance to the edge is the height
  function pen(g, x, y, s, q) {                                       // q: points of one stroke, in parts of the letter's height, and how wide the pen is
    var i, k, n, a, b, w = q[0] * s, u;
    for (i = 1; i + 3 < q.length; i += 2) { n = M.ceil(M.hypot(q[i + 2] - q[i], q[i + 3] - q[i + 1]) * s * 2) + 1; for (k = 0; k <= n; k++) { u = k / n; a = x + mix(q[i], q[i + 2], u) * s; b = y + mix(q[i + 1], q[i + 3], u) * s; g.beginPath(); g.moveTo(a - w * 0.5, b + w * 0.2); g.lineTo(a - w * 0.42, b + w * 0.34); g.lineTo(a + w * 0.5, b - w * 0.2); g.lineTo(a + w * 0.42, b - w * 0.34); g.fill(); } }
  }
  function curve(w, x, y, rx, ry, a, b) { var q = [w], i, t; for (i = 0; i <= 14; i++) { t = mix(a, b, i / 14) * PI / 180; q.push(x + cos(t) * rx, y + sin(t) * ry); } return q; }
  var S1 = 0.25, GLY = {                                              // x, y in parts of the height; y from the top
    I: [0.5, [S1, 0.25, 0.08, 0.25, 0.92], [0.17, 0.06, 0.09, 0.44, 0.05], [0.17, 0.06, 0.95, 0.44, 0.91]],
    T: [0.86, [S1, 0.43, 0.08, 0.43, 0.92], [0.2, 0.06, 0.13, 0.8, 0.06], [0.13, 0.07, 0.1, 0.05, 0.27], [0.13, 0.79, 0.07, 0.81, 0.23], [0.17, 0.25, 0.95, 0.61, 0.91]],
    O: [1, curve(S1, 0.5, 0.5, 0.36, 0.42, 0, 360)],
    V: [0.94, [S1, 0.16, 0.08, 0.47, 0.9], [0.15, 0.8, 0.06, 0.5, 0.9], [0.15, 0.02, 0.09, 0.32, 0.05], [0.13, 0.66, 0.08, 0.92, 0.05]],
    E: [0.78, [S1, 0.2, 0.08, 0.2, 0.92], [0.19, 0.08, 0.09, 0.66, 0.06], [0.12, 0.68, 0.06, 0.7, 0.22], [0.17, 0.2, 0.5, 0.54, 0.47], [0.19, 0.08, 0.94, 0.68, 0.9], [0.12, 0.7, 0.92, 0.75, 0.75]],
    R: [0.9, [S1, 0.2, 0.08, 0.2, 0.92], [0.16, 0.04, 0.09, 0.3, 0.05], curve(S1 * 0.94, 0.38, 0.29, 0.25, 0.23, -100, 95), [S1, 0.42, 0.52, 0.74, 0.9], [0.15, 0.06, 0.95, 0.36, 0.91], [0.13, 0.72, 0.92, 0.9, 0.86]],
    S: [0.7, curve(S1 * 0.9, 0.36, 0.28, 0.23, 0.21, -30, -240).concat(curve(1, 0.34, 0.71, 0.26, 0.22, -62, 150).slice(1)), [0.12, 0.6, 0.05, 0.6, 0.22], [0.12, 0.08, 0.77, 0.08, 0.95]]
  };
  function glyph(g, c, x, y, s) { var q = GLY[c], i; for (i = 1; i < q.length; i++) pen(g, x, y, s, q[i]); return q[0] * s; }
  // distance in fine pixels to the edge of what `draw` paints on a w x h sheet of units
  function dist(w, h, draw) {
    var c = canvas(w * 2, h * 2), g = c.getContext('2d'), W = w * 2, H = h * 2, d, D = new Float32Array(W * H), x, y, i, a = 1, b = 1.4;
    g.scale(2, 2); g.fillStyle = '#fff'; draw(g); d = g.getImageData(0, 0, W, H).data;
    for (i = 0; i < W * H; i++) D[i] = d[i * 4 + 3] > 120 ? 99 : 0;
    for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) { i = y * W + x; if (D[i]) D[i] = min(D[i], D[i - 1] + a, D[i - W] + a, D[i - W - 1] + b, D[i - W + 1] + b); }
    for (y = H - 2; y > 0; y--) for (x = W - 2; x > 0; x--) { i = y * W + x; if (D[i]) D[i] = min(D[i], D[i + 1] + a, D[i + W] + a, D[i + W + 1] + b, D[i + W - 1] + b); }
    return { d: D, w: W, h: H };
  }
  function dat(m, x, y) {                                              // between the points, so that a turned letter keeps clean edges
    x = x * 2 - 0.5; y = y * 2 - 0.5; var i = floor(x), j = floor(y), k; if (i < 0 || j < 0 || i >= m.w - 1 || j >= m.h - 1) return 0; x -= i; y -= j; k = j * m.w + i;
    k = mix(mix(m.d[k], m.d[k + 1], x), mix(m.d[k + m.w], m.d[k + m.w + 1], x), y) - 0.45; return k > 0 ? k + 0.45 : 0;
  }

  // ---------------------------------------------------------------------------------------------- frames
  function rope(l, d, w) { var a = abs((l + d * 1.2) % 2.6 - 1.3) / 1.3; return 3 * sqrt(max(0, 1 - d * d / (w * w))) * (0.45 + 0.55 * a); }
  // moulding of a gilded frame: d units in from the outer edge, l along it, of a width of 9 (scaled by m) -> height or NO when past it
  function mould(d, l, m) {
    var a, b; d /= m; l /= m; mt = GILT;
    if (d < 1.7) { a = (d - 0.85) / 0.85; return 8 + 4 * sqrt(max(0, 1 - a * a)); }
    if (d < 5.8) {                                                    // laurel, leaf over leaf, along the hollow
      a = (d - 1.7) / 2.05 - 1; b = ((l + 600) + abs(a) * 2.6) % 3.9 / 3.9; al = 0.8 + 0.34 * b;
      return 4.4 + 3.6 * b * (1 - a * a * 0.6) - (abs(a) < 0.12 ? 1.2 : 0) - (b < 0.13 ? 1.8 : 0);
    }
    if (d < 7.4) return 5 + rope(l + 600, d - 6.6, 0.85);
    if (d < 9) { al = 0.7; return 4 - (d - 7.4) * 2.2; }
    return NO;
  }
  function edge(x, y, w, h) { var a = w - abs(x), b = h - abs(y); EL = a < b ? y : x; return min(a, b); }     // distance to the nearest side; EL = along it
  var EL = 0;
  function rosette(x, y, r) { var d = sqrt(x * x + y * y), a = M.atan2(y, x); if (d > r) return NO; mt = GILT; al = 1.08; if (d < r * 0.26) return 13 + 4 * sqrt(max(0, 1 - d * d / (r * r * 0.068))); return 8 + 5 * abs(cos(a * 4)) * sin(cl((d - r * 0.2) / (r * 0.8)) * PI) + (d > r * 0.86 ? 2 : 0); }

  // ---- the screen --------------------------------------------------------------------------------
  var LET = null, SLET = null, RLET = null, CRK = null;
  var ROW1 = -29 + 3, ROW2 = 3, LH = 22;
  function letters() {
    function word(g, list, y) { for (var i = 0; i < list.length; i += 2) glyph(g, list[i], HW + list[i + 1], HH + y, LH); }
    LET = dist(HW * 2, HH * 2, function (g) { word(g, ['I', -43, 'T', -29, 'I', 6], ROW1 + 1); word(g, ['O', -47, 'V', -24, 'E', 3], ROW2 + 1); });
    SLET = dist(HW * 2, HH * 2, function (g) { word(g, ['S', 20], ROW1 + 1); word(g, ['R', 24], ROW2 + 1); });        // where the two that fell were
    CRK = dist(HW * 2, HH * 2, function (g) {                          // cracks that run out from the cut
      var i, x, y, a, k, s; g.strokeStyle = '#fff'; g.lineWidth = 0.7;
      for (i = 0; i < 11; i++) { y = -27 + i * 5.6; x = CX0 - y * 0.75; s = i & 1 ? 1 : -1; a = (s > 0 ? 0.3 : 3.4) + (rnd(i, 1, 5) - 0.5) * 1.5; g.beginPath(); g.moveTo(HW + x, HH + y); for (k = 0; k < 3 + rnd(i, 2, 5) * 6; k++) { a += (rnd(i, k, 6) - 0.5) * 1.3; x += cos(a) * 3.4; y += sin(a) * 3.4; g.lineTo(HW + x, HH + y); } g.stroke(); }
    });
  }
  function screenH(x, y) {                                            // in the screen's own units, 0 0 = its middle
    var d = edge(x, y, HW, HH), l = EL, h, q, a, b;
    a = HW - abs(x); b = HH - abs(y); em = 0;
    q = rosette(HW - 5 - abs(x), HH - 5 - abs(y), 7.4); if (q !== NO) return q + 3;                      // corners
    if (abs(x) < 15 && y < -HH + 11) {                                // the crest: a hooded face between two wings
      h = y + HH - 2; q = sqrt(x * x / 26 + (h - 0) * (h - 0) / 42);
      if (q < 1) { mt = GILT; al = 1.1; if (sqrt(x * x / 9 + (h - 1.6) * (h - 1.6) / 15) < 1) { mt = BONE; al = 0.95; if (abs(abs(x) - 1.35) < 0.75 && abs(h - 1) < 0.8) { al = 0.05; return 8; } if (abs(x) < 0.3 && h > 1 && h < 3) return 15; return 14 + 3 * sqrt(max(0, 1 - x * x / 9)); } return 12 + 7 * sqrt(1 - q * q) + 2 * abs(sin(M.atan2(h, x) * 6)); }
      a = abs(x) - 4; b = h + 1.5 + a * 0.22; if (a > 0 && a < 11 - abs(b) * 1.4 && abs(b) < 4.2) { mt = GILT; return 11 + 4 * abs(sin(b * 1.2 + a * 0.2)) - a * 0.2; }
    }
    if (d < 0) return NO;
    h = mould(d, l, 1); if (h !== NO) return h;
    mt = PANEL; al = 0.9 + (nz(x * 3, y * 3) - 0.5) * 0.8;
    a = dat(LET, x + HW, y + HH); b = dat(SLET, x + HW, y + HH);
    if (a > 0) { mt = BONE; al = 1.02 + (nz(x * 5 + 9, y * 5) - 0.5) * 0.26; return 4 + min(a, 5) * 1.25; }
    if (b > 0) { al = 0.35 + (nz(x * 6, y * 6) - 0.5) * 0.5; return b > 1.5 && (floor(x * 2) % 9 === 0 && floor(y * 2) % 11 === 0) ? 3 : -3; }
    if (dat(CRK, x + HW, y + HH) > 0) { al = 0.15; return -3; }
    if (abs(d - 10.4) < 0.3) { mt = GILT; al = 0.8; return 1; }
    return (nz(x * 6, y * 6) - 0.5) * 1.2;
  }
  // one half: hung a little askew, its edge raw wood where the blade went through
  var PVX = CX0 - HH * 0.75, PVY = HH;
  function halfScreen(side) {
    var a = side < 0 ? -1.7 * PI / 180 : 2.7 * PI / 180, c = cos(a), s = sin(a), l = side < 0 ? lay(SP, 14, -142, 146, -58) : lay(SP, 60, -142, 170, -52), cs = 0;
    function own(x, y) { x -= SX + PVX; y -= SY + PVY; ox = x * c + y * s + PVX; oy = -x * s + y * c + PVY; cs = ((ox - CX0) * NX + oy * NY) * side; }
    var ox = 0, oy = 0;
    relief(l, l.x, l.y, l.x + l.w, l.y + l.h, function (x, y) {
      own(x, y); var h, r = (nz(oy * 9 + 30, side * 40 + 80) - 0.5) * 2.2 * smooth(0.45, 0.8, nz(oy * 3, 9)); if (cs < r * 0.5) return NO;
      h = screenH(ox, oy); if (h === NO) return NO;
      if (cs < r * 0.5 + (side < 0 ? 1.9 : 1.2)) { mt = WOOD; al = 0.75; em = (side < 0 ? 0.62 : 0.5) + (nz(oy * 14, cs * 26) - 0.5) * 0.4 + (cs - r * 0.5 < 0.6 ? 0.3 : 0); return h - 1; }
      return h;
    }, function (x, y, L) {
      own(x, y); var d = max(0, cs), q = (oy + HH) / 66;
      L.x = -NX * side * 0.86; L.y = -NY * side * 0.86; L.z = 0.3; L.i = 1 * exp(-d / 17) + 0.42 * exp(-d / 60); L.i *= 0.8 + 0.35 * (1 - q);
    }, 0.3, 0.06);
    return l;
  }
  function chains() {                                                 // one long chain, used everywhere
    var l = lay(0, 0, 0, 5, 90), y, i;
    relief(l, 0, 0, 5, 90, function (x, y) {
      var n = floor(y / 6), v = y - n * 6 - 3, u = x - 2.5, a, d; mt = IRON; al = 0.9;
      a = abs(v) < 1.7 ? abs(u) : sqrt(u * u + (abs(v) - 1.7) * (abs(v) - 1.7)); d = abs(a - 1.45); if (d < 0.62) return 6 + 3 * sqrt(1 - d * d / 0.4);
      v = v > 0 ? v - 3 : v + 3; if (abs(u) < 0.62 && abs(v) < 2.6) return 8; return NO;
    }, function (x, y, L) { L.x = 0.7; L.y = -0.3; L.z = 0.4; L.i = 0.55; }, 0.35);
    return l;
  }

  // ---- far: the avenue ----------------------------------------------------------------------------
  // Two walls of racks, seen down their length. s = 1 / depth, so a point of the wall is u = 1 / s along and h = height / s
  var WALL = 128, RF = 1;
  function avenue(l) {
    soft(l, HAZE, 1, function (x, y, p) {
      var X = x - 90, sd = X < 0 ? 0 : 1, a = abs(X), s = a / WALL, yy = y + EYE, r = sqrt(X * X + (y + 84) * (y + 84) * 1.2), gl = exp(-r / 34) * 0.56 + exp(-r / 90) * 0.2, h, u, ui, hi, fu, fh, v, k, n, f, w, e, c;
      n = nz(x * 1.3 + 60, y * 1.1 + 20); v = gl * (0.8 + 0.4 * n);
      s = max(s, 0.012); h = -yy / s; u = 1 / s;                                          // units at the fighters' depth
      e = 1; if (h < -EYE) { e = 0.62 * smooth(26, -46, y); h = -2 * EYE - h; r = sqrt(X * X * 0.8 + (y + 40) * (y + 40) * 1.5); gl = exp(-r / 30) * 0.34 + exp(-r / 90) * 0.14; v = gl * (0.85 + 0.3 * nz(x * 0.6, y * 5)); } RF = e;   // the floor beyond the floor
      f = smooth(0.95, 0.15, s);                                           // how far away: haze
      ui = floor(u / 0.42); fu = u / 0.42 - ui; hi = floor((h + 50) / 54); fh = (h + 50) / 54 - hi; k = rnd(ui, hi, 31 + sd); c = rnd(ui, hi + 40, 33 + sd);
      e = 0.035;                                                       // plain dark between
      if (fu < 0.09) e = fu < 0.03 ? 0.34 : 0.14; else if (fh < 0.05) e = fh > 0.03 ? 0.2 : 0.1;
      else if (k > 0.13) {
        w = 0.1 + c * 0.14; fu = (fu - 0.54) / (0.42 - w * 0.4); fh = (fh - 0.47 - (c - 0.5) * 0.1 + fu * (k - 0.5) * 0.12) / (0.42 - c * 0.12); n = max(abs(fu), abs(fh));
        if (n < 1) {
          if (n > 0.8) { e = 0.24 + (fu < -0.8 ? 0.2 : 0) + (fh < -0.8 ? 0.06 : 0) + (n < 0.86 ? -0.12 : 0); }
          else { e = 0.05; if (c > 0.75) e += 0.16 * max(0, 1 - M.hypot(fu * 1.7, fh + 0.2) * 1.3) + (fh > 0.1 && abs(fu) < 0.55 ? 0.09 : 0); else if (c > 0.5) { if (abs(fh) < 0.2 && abs(fu) < 0.62) e = fu < k * 1.2 - 0.6 ? 0.2 : 0.09; } else if (c > 0.3) e += abs((fu * 3 + fh * 2 + 9) % 1 - 0.5) < 0.16 ? 0.05 : 0; }
        }
      }
      k = 0.6 + 0.4 * smooth(0.95, 0.3, s); p.v = mix(e * k, v, mix(f * 0.72, 1, smooth(0.3, 0.1, s))) + e * gl * 0.9;
      p.v *= 0.35 + 0.65 * smooth(1.15, 0.5, s) + 0.1;
      p.v *= RF;
    });
    return l;
  }

  // ---- middle -------------------------------------------------------------------------------------
  var MP = 0.7, MF = -15;                                              // parallax and foot of the things that stand there
  function key(cx, cy, pw, reach) { return function (x, y, L) { var dx = cx - x, dy = cy - y, d = sqrt(dx * dx + dy * dy) + 0.01; L.x = dx / d * 0.9; L.y = dy / d * 0.9; L.z = 0.1; L.i = pw * exp(-d / reach); }; }
  // a frame that leans: middle, half size, degrees; what is in it: 'hood' a torn portrait, 'bar', 'none', 'dark'
  function frame(l, x0, y0, w, h, deg, m, what, seed) {
    var a = deg * PI / 180, c = cos(a), s = sin(a), r = M.ceil(M.hypot(w, h)) + 1, bx = M.max(l.x, x0 - min(r, w * abs(c) + h * abs(s) + 3)), ex = min(l.x + l.w, x0 + min(r, w * abs(c) + h * abs(s) + 3)), by = max(l.y, y0 - (h * abs(c) + w * abs(s) + 3)), ey = min(l.y + l.h, y0 + h * abs(c) + w * abs(s) + 3), k = key(90, -96, 2.2, 110);
    bx = Z.half(bx); ex = Z.half(ex); by = Z.half(by); ey = Z.half(ey);
    relief(l, bx, by, ex, ey, function (x, y) {
      x -= x0; y -= y0; var u = x * c + y * s, v = -x * s + y * c, d = edge(u, v, w, h), q, e, t; if (d < 0 || (v > h - 14 + nz(u * 5, seed) * 14 && u * (seed & 1 ? 1 : -1) > w - 13 + nz(v * 5, seed) * 9 && seed > 2)) return NO;
      q = rosette(w - 4 * m - abs(u), h - 4 * m - abs(v), 6 * m); if (q !== NO) return q + 2;
      q = mould(d, EL, m); if (q !== NO) return q;
      mt = PANEL; al = 0.55; t = nz(u * 3 + seed * 30, v * 3);
      if (what === 'none') return NO;
      if (what === 'hood') {
        q = -u * 0.8 + v + 10 + sin(u * 0.9) * 1.2 + t * 5; if (u > -9 && q > 0 && q < 5 + u * 0.35 && u < w - 9 * m) { al = 0.06; return q < 1.2 ? 3 : -5; }     // torn open
        e = abs(u) / (v < -10 ? 1.2 + 7 * sqrt(max(0, (v + 25) / 15)) : v < 0 ? 8.2 + (v + 10) * 0.6 : 14 + v * 0.3); mt = WOOD;
        if (v > -25 && e < 1) { al = 0.62 - e * 0.2 + (e > 0.88 ? 0.35 : 0); if (M.hypot(u / 4.6, (v + 12) / 6.6) < 1) { al = 0.04; return -1; } return 2 + 2.4 * abs(sin(u * 0.33 + sin(v * 0.09 + u * 0.2) * 0.9 + 0.5)) * smooth(-8, 6, v); }
        al = 1.75 - 0.9 * smooth(8, 24, M.hypot(u, v + 12)) + (t - 0.5) * 0.4; return t * 1.5;
      }
      return (t - 0.5) * 2;
    }, k, 0.36, 0.06);
  }
  // blank buttons, as big as tombstones: stone, an iron band, an inlaid ring where a letter was
  function tomb(l, x0, w, h, deg, id) {
    var a = deg * PI / 180, c = cos(a), s = sin(a);
    relief(l, x0 - w - 9, MF - h - 8, x0 + w + 9, MF + 1, function (x, y) {
      x -= x0; y -= MF; var u = x * c + y * s, v = -x * s + y * c, r = w * 0.55, d, e, t = nz(u * 4 + x0 * 7, v * 4), q; if (y > 0.4 + t) return NO;
      d = w - abs(u); if (v < -h + r && abs(u) > w - r) d = r - M.hypot(abs(u) - (w - r), v + h - r); else d = min(d, v + h); if (d < 0 || (d < 2 && nz(u * 7, v * 7 + x0) > 0.82)) return NO;
      if (d < 1.3) { mt = GILT; al = 0.95; return 8 + 3 * sqrt(max(0, 1 - (d - 0.65) * (d - 0.65) / 0.45)); }
      if (d < 4.4) { mt = IRON; al = 0.8; e = abs((abs(u) > w - 4.5 ? v : u) % 9 - 4.5); return M.hypot(e, d - 2.8) < 1 ? 11 : 7 + (t - 0.5); }
      if (d < 5.4) { mt = GILT; al = 0.7; return 6; }
      mt = BONE; al = 0.62 + (t - 0.5) * 0.7; q = M.hypot(u, v + h - w - 1); e = w - 8;
      if (abs(q - e) < 0.9) { mt = GILT; al = 0.9; return 4.5; }
      if (q < e && abs(M.hypot(u, v + h - w - 1) - e * 0.62) < 0.4) { al = 0.3; return 1; }
      e = u * 0.8 + v * 0.35 + sin(v * 0.35) * 2.2 + (t - 0.5) * 5; if (abs(e + id * 4 - 6) < 0.5) { al = 0.12; return -1; }
      return 3 + (t - 0.5) * 1.6;
    }, key(90, -96, 2.3, 120), 0.42, 0.06);
  }
  // a health bar: a long gilded case with red leaded glass in it, most of it knocked out
  function bar(l, x0, y0, w, h, deg, full, seed) {
    var a = deg * PI / 180, c = cos(a), s = sin(a), ew = w * abs(c) + h * abs(s) + 5, eh = w * abs(s) + h * abs(c) + 5, X0 = Z.half(max(l.x, x0 - ew)), X1 = Z.half(min(l.x + l.w, x0 + ew)), Y0 = Z.half(max(l.y, y0 - eh)), Y1 = Z.half(min(l.y + l.h, y0 + eh));
    relief(l, X0, Y0, X1, Y1, function (x, y) {
      x -= x0; y -= y0; var u = x * c + y * s, v = -x * s + y * c, d = edge(u, v, w, h), q, e, n, t;
      q = rosette(w - abs(u), v, h * 0.95); if (q !== NO) return q + 3; if (d < 0) return NO;
      if (d < 2.8) { mt = GILT; e = (d - 1.4) / 1.4; al = 0.95; return 6 + 4 * sqrt(max(0, 1 - e * e)) + 1.4 * abs(sin(EL * 1.2)); }
      e = u * 0.105 + v * 0.085 * (floor(u * 0.105 + 40) & 1 ? 1 : -0.6) + 40; n = floor(e); t = rnd(n, 1, seed); e -= n; q = (v + h) / (2 * h);
      if (e < 0.06) { mt = IRON; al = 0.8; return 6; }
      if (u > w * full && t > 0.22 || t > 0.86) return NO;
      mt = REDG; al = 0.9; em = 0.12 + t * 0.16 + (nz(u * 3, v * 5) - 0.5) * 0.22 + 0.34 * exp(-(q - 0.3) * (q - 0.3) * 60) * (0.5 + t) + 0.12 * (1 - q); return 2 + e * 2;
    }, key(90, -96, 2, 70), 0.3, 0.05);
  }
  function loose(l, m, w, h, x0, y0, deg, foot, k) {                    // a letter that came off
    var a = deg * PI / 180, c = cos(a), s = sin(a), r = M.ceil(max(w, h) * 0.8);
    relief(l, max(l.x, x0 - r), max(l.y, y0 - r), min(l.x + l.w, x0 + r), min(l.y + l.h, foot), function (x, y) { x -= x0; y -= y0; var u = x * c + y * s, v = -x * s + y * c, d = dat(m, u + w / 2, v + h / 2); if (d <= 0) return NO; mt = BONE; al = 0.98 + (nz(u * 5, v * 5) - 0.5) * 0.3; return 4 + min(d, 6) * 1.3; }, k, 0.26);
  }

  // ---- the floor ----------------------------------------------------------------------------------
  // black glass over the picture upside down: alpha is how much of itself the glass shows
  function floorArt(part) {
    var l = A.floor, y0 = part ? 6 : -36, y1 = part ? 44 : 6, w = l.w * 2, h = (y1 - y0) * 2, g = l.g, id = g.createImageData(w, h), d = id.data, x, y, i = 0, s, pu, pv, ps, row, a, b, r, v, e, n, tu, tv, al, k, t;
    for (y = 0; y < h; y++) for (x = 0, s = 0; x < w; x++, i += 4) {
      ps = 1 + (y0 + y / 2) / EYE; pu = (l.x + x / 2 - 90) / ps; pv = EYE / ps; row = floor(pv / 20); b = pv - row * 20; r = 32; a = pu + 1100; k = floor(a / r); a -= k * r; tu = 0.5 / ps; tv = 0.5 / ps / ps * 1.0; t = rnd(k, row, 41);
      n = nz(pu * 4 + t * 90, pv * 4); v = 0.05 + t * 0.05 + (n - 0.5) * 0.05; al = 0.34 + 0.14 * t;
      e = min(a, r - a); if (b < tv * 2 || a < tu * 2) { v = 0; al = 0.95; } else if (b > 20 - tv * 2) { v = 0.2 + t * 0.12; al = 0.75; } else if (b < tv * 4 || a > r - tu * 2) { v = 0.14; al = 0.6; }
      else {                                                           // the lattice of the display, only where a tile still remembers it
        e = pu * 1 - floor(pu * 1); s = pv * 0.5 - floor(pv * 0.5); if (ps > 0.7 && (e < tu * 1 || s < tv * 1.1 * 0.5)) v += 0.045 + 0.06 * smooth(0.5, 0.9, nz(pu * 1.3, pv * 1.3 + 40));
        if (nz(pu * 9 + pv * 5, pv * 1.4) > 0.86) { v += 0.09; al += 0.1; }                               // scratches
      }
      al = mix(al, 1, smooth(18, 44, y0 + y / 2) * 0.5); al *= 0.45 + 0.55 * smooth(-30, 20, y0 + y / 2); al *= smooth(-36, -24, y0 + y / 2);
      k = M.round(cl(v) * PANEL.n) * 3; d[i] = PANEL[k]; d[i + 1] = PANEL[k + 1]; d[i + 2] = PANEL[k + 2]; d[i + 3] = cl(al) * 255;
    }
    g.putImageData(id, 0, (y0 + 36) * 2);
  }
  // the blade of light, lying on the floor: a long thin wedge toward us, and in it the lattice wakes
  var LU = -20;
  function spill() {
    var l = lay(1, 20, -30, 160, 44); l.g = l.cv.getContext('2d');
    return soft(l, HAZE, 1, function (x, y, p) {
      var ps = 1 + y / EYE, pu = (x - 90) / ps, pv = EYE / ps, c = LU + (pv - 50) * -0.42, w = 2.2 + (50 / pv) * 1.6, d = abs(pu - c) / w, e, q; p.a = 0; if (d > 6) return;
      e = d < 1 ? 1 : exp(-(d - 1) * 1.5) * 0.36; q = min(pu * 1 - floor(pu), (pv * 0.5 - floor(pv * 0.5)) * 2); if (q < 0.5 / ps) e *= 1 - 0.4 * smooth(-22, 4, y);
      e *= 0.75 + 0.5 * (nz(pu * 4, pv * 6) - 0.5); if (pv % 20 < 0.5 / ps / ps) e *= 0.3; p.a = cl(e * smooth(-30, 2, y) * smooth(44, 10, y)) * 0.8; p.v = 0.55 + 0.45 * e;
    });
  }
  function slab(i) {                                                   // a loose tile of the display, seen from a little above
    var w = [10, 7, 13][i], l = lay(1, 0, 0, w * 2 + 8, 17), sk = [3, -3, 2][i], tl = [0.16, -0.2, -0.13][i];
    relief(l, 0, 0, w * 2 + 8, 17, function (x, y) {
      var v = (y - 1) / 7, q = w * (0.76 + 0.24 * v), u = x - w - 4 - sk * (0.5 - v), e, b = nz(i * 40 + 9, u * 5) * 0.18; v = (y - 3.5 - (x - w - 4) * tl) / 7; u = x - w - 4 - sk * (0.5 - v); q = w * (0.76 + 0.24 * v); if (v < 0) return NO;
      if (v >= 1) { u = x - w - 4 + sk * 0.5; if (abs(u) > w || v > 1.36 + b) return NO; mt = PANEL; al = 0.4; em = v < 1.08 ? 0.72 : 0.2 - (v - 1) * 0.3; return 0; }
      e = q - abs(u); if (e < 0) return NO; mt = PANEL; al = 0.3; em = 0.24 + 0.26 * (1 - v) * (0.5 + 0.5 * nz(u * 3 + i * 50, v * 14)); if (e < 0.6 || v < 0.08) em = u < 0 || v < 0.08 ? 0.62 : 0.4; else if (floor(u * 2 + 90) % 3 === 0 || floor(y * 2) % 3 === 0) em -= 0.045; return 0;
    }, function (x, y, L) { L.x = L.y = L.z = L.i = 0; }, 0.2);
    return l;
  }

  // ---- light as pictures ---------------------------------------------------------------------------
  function glowArt() {                                                 // the air round the cut
    return soft(lay(SP, 6, -190, 176, -8), HAZE, 4, function (x, y, p) {
      var dx = x - SX - CX0, dy = y - SY, d = abs(dx * NX + dy * NY), t = (-dx * NY + dy * NX) / 42, e = 1 / (1 + max(0, abs(t) - 0.75) * 5); p.v = 0.86; p.a = cl((exp(-d / 5) * 0.34 + exp(-d / 20) * 0.26) * e * smooth(1.9, 0.9, abs(t))); p.v = 0.62 + p.a * 0.4;
    });
  }
  function shaftArt() {                                                // from the cut down to the floor in front of it
    return soft(lay(0, 0, 0, 180, 120), HAZE, 2, function (x, y, p) {
      var v = y / 120, c = mix(104, 66, v), w = mix(26, 17, v), d = (x - c) / w, e; p.a = 0; if (abs(d) > 1) return;
      e = (1 - d * d); e *= e * (0.5 + 0.9 * nz((d * 60 + 300), 20 + v * 9) * nz(d * 140 + 500, 90 + v * 5)); p.a = cl(e * 0.42 * smooth(0, 0.3, v) * smooth(1, 0.7, v)); p.v = 0.8;
    });
  }

  // ---- near ----------------------------------------------------------------------------------------
  function nearArt() {
    var o = {}, l, m, k = function (x, y, L) { L.x = 0.6; L.y = -0.7; L.z = 0.32; L.i = 0.75; };
    m = dist(66, 72, function (g) { glyph(g, 'E', 6, 3, 64); }); l = lay(1.5, 0, 0, 84, 84); loose(l, m, 66, 72, 42, 44, -62, 84, k); o.letter = small(l, 3);
    m = dist(66, 72, function (g) { glyph(g, 'T', 6, 3, 64); }); l = lay(1.5, 0, 0, 84, 84); loose(l, m, 66, 72, 42, 44, 34, 84, k); o.letter2 = small(l, 3);
    return o;
  }
  function nearFrame() {                                               // a whole one on two chains
    var l = lay(1.5, 0, 0, 84, 130), a = 9 * PI / 180, c = cos(a), n = sin(a);
    relief(l, 0, 0, 84, 130, function (x, y) {
      var u, v, h, d; x -= 42; y -= 98; u = x * c + y * n; v = -x * n + y * c; d = edge(u, v, 34, 24);
      if (d >= 0) { h = rosette(27 - abs(u), 17 - abs(v), 9.5); if (h !== NO) return h; h = mould(d, EL, 1.25); if (h !== NO) return h; if (u + v * 0.8 > 6 + 5 * nz(u * 6, v * 6)) return NO; mt = PANEL; al = 0.5; return 0; }
      if (v < 0) { d = min(abs(x + 22), abs(x - 20)); h = (y + 300) % 11; if (d < 2.6 && (h < 7 ? d > 1 : d < 1)) { mt = IRON; return 6; } } return NO;
    }, function (x, y, L) { L.x = x < 42 ? -0.8 : 0.5; L.y = -0.5; L.z = 0.1; L.i = 0.75; }, 0.2);
    return small(l, 4);
  }

  // ---------------------------------------------------------------------------------------------- build
  var STEPS = [
    function () { NT = noise(); A = { k: 0, t: -9 }; },
    function () { letters(); A.chain = chains(); },
    function () { A.a = halfScreen(-1); },
    function () { A.b = halfScreen(1); },
    function () { A.far = lay(0.12, -20, -196, 90, 24); avenue(A.far); },
    function () { A.far2 = lay(0.12, 90, -196, 200, 24); avenue(A.far2); },
    function () { A.mid = lay(MP, -136, -110, 316, -10); frame(A.mid, -4, -47, 25, 33, -7, 0.75, 'hood', 1); },
    function () { frame(A.mid, -66, -40, 34, 26, 5, 0.75, 'dark', 3); frame(A.mid, -46, -33, 18, 19, 14, 0.6, 'dark', 2); frame(A.mid, -112, -46, 22, 32, 4, 0.7, 'dark', 5); },
    function () { tomb(A.mid, 214, 17, 56, 3, 2); tomb(A.mid, 180, 15, 44, -6, 1); tomb(A.mid, 246, 15, 38, 9, 3); },
    function () { frame(A.mid, 290, -48, 24, 34, -6, 0.75, 'dark', 7); bar(A.mid, 262, -30, 40, 7, -16, -0.3, 9); },
    function () { A.bar = lay(0.6, 128, -176, 246, -86); bar(A.bar, 188, -128, 52, 8, 24, 0.05, 5); A.bar2 = lay(0.6, -90, -170, 28, -86); bar(A.bar2, -34, -132, 50, 7.5, -17, 0.3, 6); },
    function () { A.let = lay(0.8, -4, -40, 44, -2); var m = dist(26, 26, function (g) { glyph(g, 'S', 4, 2, LH); }); loose(A.let, m, 26, 26, 20, -15, 74, -6, key(90, -80, 1.8, 90)); m = dist(26, 26, function (g) { glyph(g, 'R', 3, 2, LH); }); A.r = lay(SP, 104, -96, 144, -56); loose(A.r, m, 26, 26, 124, -76, 21, -56, key(90, -98, 1.7, 42)); },
    function () { A.floor = lay(1, -160, -36, 340, 44); floorArt(0); },
    function () { floorArt(1); },
    function () { A.spill = spill(); A.glow = glowArt(); A.shaft = shaftArt(); },
    function () { A.slab = [slab(0), slab(1), slab(2)]; A.near = nearArt(); },
    function () { A.near.frame = nearFrame(); }
  ];
  function build() { for (var i = 0; i < STEPS.length; i++) STEPS[i](); }

  // ---------------------------------------------------------------------------------------------- draw
  var hex = R.Pal.hex, GA = 0, GX = 0, GY = 0, HX = 0, HY = 0;
  function place(t, k) {                                               // where the halves hang now
    var g = 1.1 + k * 3.8, s = sin(t * 0.43) * 0.7, u = sin(t * 0.36 + 2) * 0.7;
    GX = -NX * g + s * 0.5; GY = -NY * g * 0.7 + s * 0.35; HX = NX * g + u * 0.6; HY = NY * g * 0.8 + u * 0.4; GA = g;
  }
  function blade(g, x, y, w, over, c) {                                // the light itself, seen through the gap: a long thin leaf
    var a = 34 + over, b = 41 + over, ux = -NY, uy = NX;                // from top (minus) to bottom
    g.fillStyle = hex[c]; g.beginPath(); g.moveTo(x - ux * b, y - uy * b); g.lineTo(x + NX * w * 1.5 - ux * a * 0.7, y + NY * w * 1.5 - uy * a * 0.7); g.lineTo(x + NX * w + ux * a * 0.8, y + NY * w + uy * a * 0.8); g.lineTo(x + ux * b, y + uy * b);
    g.lineTo(x - NX * w + ux * a * 0.8, y - NY * w + uy * a * 0.8); g.lineTo(x - NX * w * 1.5 - ux * a * 0.7, y - NY * w * 1.5 - uy * a * 0.7); g.fill();
  }
  function screen(g, t, cx, fy, k) {
    var x = SX + CX0 - cx * SP, y = fy + SY;
    blade(g, x, y, 4 + k * 4.5, 1, Q.gold[4]); blade(g, x, y, 3.4 + k * 4.5, 0, Q.bone[5]);
    put(g, A.a, cx, fy, GX, GY); put(g, A.b, cx, fy, HX, HY); put(g, A.r, cx, fy, HX + sin(t * 0.8) * 0.5, HY);
  }
  function link(g, x, y, h) { g.drawImage(A.chain.cv, 0, 0, 10, h * 2, Z.half(x), Z.half(y), 5, h); }
  function squares(g, t, cx, fy, k) {                                  // the picture comes off in squares and rises
    var i, n = M.round(10 + k * 44), f, s, x, y, q, sp;
    for (i = 0; i < n; i++) {
      f = (i * 0.618 + t * (0.03 + (i % 5) * 0.008)) % 1; q = i & 1 ? A.a : A.b; s = 1 + (i % 5) * 0.5 * (1 + k); sp = (i * 37 % 60);
      x = 90 + CX0 + (i & 1 ? -1 : 1) * (GA + 3 + (i % 7) * 4.5) + (30 - sp) * 0.75 - cx * SP + sin(t * 0.4 + i) * 2 * f; y = fy + SY - 33 + sp - f * f * 70;
      g.globalAlpha = min(1, f * 8) * smooth(1, 0.6, f); s *= 1 - f * 0.5; s = max(0.5, Z.half(s));
      g.drawImage(q.cv, (i & 1 ? 150 : 40) + i * 13 % 60, 50 + i * 29 % 70, s * 2, s * 2, Z.half(x), Z.half(y), s, s);
      if (i % 3) { g.globalAlpha *= i % 3 === 1 ? 0.4 : 0.85; g.fillStyle = hex[i % 5 ? Q.bone[3] : Q.gold[3]]; g.fillRect(Z.half(x), Z.half(y), s, s); }
    }
    g.globalAlpha = 1;
  }
  var LOOSE = [[34, -16, 0], [150, 15, 1], [-50, 12, 2], [230, -14, 1], [8, 24, 1], [118, -20, 1], [-100, -18, 0], [270, 20, 0]];
  function tiles(g, t, cx, fy, k, near) {
    var i, q, l, p, x, y, h;
    for (i = 0; i < LOOSE.length; i++) {
      q = LOOSE[i]; if ((q[1] > 0) !== near) continue; l = A.slab[q[2]]; p = 1 + q[1] / EYE; x = 90 + (q[0] - 90) * 1 - cx * p; if (x < -20 || x > 200) continue; h = (near ? 1.5 : 2) + 1.2 * sin(t * 0.7 + i * 2) + k * (3 + i % 3 * 3);
      g.globalAlpha = 0.6; g.fillStyle = hex[Q.stone[0]]; g.fillRect(Z.half(x - l.w * 0.36 * p), Z.half(fy + q[1] + 3), l.w * 0.72 * p, 1.5); g.globalAlpha = 1;
      g.drawImage(l.cv, Z.half(x - l.w * p / 2), Z.half(fy + q[1] - 5 * p - h), l.w * p, l.h * p);
    }
  }
  var HELD = { S: 177, G: 216, F: 249.5 }, HELDY = { S: 44 - 16, G: 56 - 18, F: 38 - 16 }, HCOL = { S: Q.cloth[4], G: Q.steel[3], F: Q.violet[3] };

  function back(g, t, cx, fy, o) {
    var k = cl(o.k || 0), dt = t - A.t, i, x, y, f, a, h;
    if (dt < 0 || dt > 0.5) A.k = k; else A.k += (k - A.k) * min(1, dt * 1.2);
    A.t = t; k = A.k; place(t, k);
    g.imageSmoothingEnabled = false; put(g, A.far, cx, fy); put(g, A.far2, cx, fy);
    // chains, then the screen
    x = 90 - cx * SP; link(g, x - 58 + GX, fy - 220 + GY, 90); link(g, x - 6 + GX, fy - 226 + GY, 90); link(g, x + 60 + HX, fy - 216 + HY, 90); link(g, x + 34 + HX, fy - 219 + HY, 90);
    // the floor: the same things again, upside down
    g.save(); g.beginPath(); g.rect(0, fy - 34, 180, 90); g.clip(); g.fillStyle = hex[Q.stone[0]]; g.fillRect(0, fy + 24, 180, 40); g.globalAlpha = 1;
    g.save(); g.translate(0, 2 * (fy + FOOT)); g.scale(1, -1); screen(g, t, cx, fy, k); g.restore();
    g.save(); g.translate(0, 2 * (fy + MF)); g.scale(1, -1); g.globalAlpha = 0.8; put(g, A.mid, cx, fy); g.restore();
    g.restore();
    floorDraw(g, A.floor, cx, fy);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 + 0.45 * k; floorDraw(g, A.spill, cx, fy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    screen(g, t, cx, fy, k);
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = 0.5 + 0.3 * k + 0.04 * sin(t * 1.7); g.drawImage(A.glow.cv, A.glow.x - cx * SP, fy + A.glow.y, A.glow.w, A.glow.h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false;
    squares(g, t, cx, fy, k);
    put(g, A.bar, cx, fy, 0, sin(t * 0.5) * 0.7); put(g, A.bar2, cx, fy, 0, sin(t * 0.45 + 1) * 0.7);
    put(g, A.mid, cx, fy);
    h = o.held; if (h && HELD[h]) { x = HELD[h] - cx * MP; y = fy + MF - HELDY[h]; g.strokeStyle = hex[HCOL[h]]; g.lineWidth = 1; g.globalAlpha = 0.7 + 0.25 * sin(t * 2.2); g.beginPath(); g.arc(x, y, h === 'G' ? 9 : 7, 0, 7); g.stroke(); g.globalAlpha = 1; }
    tiles(g, t, cx, fy, k, false); put(g, A.let, cx, fy);
    // the shaft
    g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; f = -cx * 0.75 / 108; g.globalAlpha = (0.75 + 0.1 * sin(t * 0.6)) * (0.6 + 0.4 * k); g.transform(1, 0, f, 1, -cx * SP + 98 * f, fy); g.drawImage(A.shaft.cv, 0, -106, 180, 120); g.restore();
    tiles(g, t, cx, fy, k, true);
    ash(g, t, cx, fy, k);
  }
  function floorDraw(g, l, cx, fy) { g.save(); g.transform(1, 0, -cx / EYE, 1, l.x - cx, fy + l.y); g.transform(1, 0, 0, 1, -cx / EYE * l.y, 0); g.drawImage(l.cv, 0, 0, l.w, l.h); g.restore(); }
  function ash(g, t, cx, fy, k) {                                      // it falls upwards, and burns white where it crosses the light
    var i, f, x, y, d, e, p;
    for (i = 0; i < 110; i++) {
      p = 0.4 + (i % 6) * 0.13; f = (i * 0.618 + t * (0.02 + (i % 7) * 0.005)) % 1; y = 26 - f * 176; x = ((i * 47.3 + sin(t * 0.5 + i * 1.7) * 6 + f * 9 - cx * p) % 200 + 200) % 200 - 10;
      d = abs((x - 94 + cx * SP) * NX + (y - SY) * NY); e = y > -140 && y < -30 ? exp(-d / 12) : 0; if (y > -56 && y < 0 && i % 3) continue;
      g.globalAlpha = 0.35 + e * 0.65; g.fillStyle = hex[e > 0.45 ? Q.bone[5] : e > 0.15 ? Q.bone[3] : Q.wood[4]]; d = i % 9 === 0 ? 1 : 0.5; g.fillRect(Z.half(x), Z.half(fy + y), d, d + (i % 4 === 0 ? 0.5 : 0));
    }
    g.globalAlpha = 1;
  }
  var NL = [[-2, 0], [246, 1], [-120, 1], [350, 0]], NF = [[98, -1], [-196, 1], [228, 1]];
  function front(g, t, cx, fy, o) {
    var i, x, l, a, f;
    g.imageSmoothingEnabled = true;
    for (i = 0; i < 4; i++) { l = NL[i][1] ? A.near.letter2 : A.near.letter; x = 90 + (NL[i][0] - 90) * 1 - cx * 1.5; if (x < -60 || x > 240) continue; a = smooth(46, 84, abs(x - 90)); if (a > 0.02) g.drawImage(l.cv, x - 42, fy - 14 + 56 * (1 - a), 84, 84); }      // they sink before they cross a fighter
    g.globalAlpha = 1;
    for (i = 0; i < 3; i++) {
      x = 90 + NF[i][0] - cx * 1.45; if (x < -50 || x > 230) continue; a = smooth(36, 88, abs(x - 90)) * smooth(40, 84, abs(x - 94 + cx * SP)); if (a < 0.02) continue; g.save(); g.transform(NF[i][1] * -1, 0, 0.02 * sin(t * 0.6 + i), 1, x, fy - 212 - 74 * (1 - a) + sin(t * 0.4 + i)); g.drawImage(A.near.frame.cv, -42, 0, 84, 130); g.restore();
    }
    g.fillStyle = hex[Q.wood[3]];
    for (i = 0; i < 12; i++) { f = (i * 0.618 + t * (0.06 + (i % 4) * 0.02)) % 1; x = ((i * 53 - cx * 1.4 + sin(t * 0.8 + i * 2) * 8) % 210 + 210) % 210 - 15; g.globalAlpha = 0.3 * sin(f * PI); g.fillRect(x, fy + 40 - f * 200, 1.5, 1.5 + (i & 1)); }
    g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  }
  R.Art.PLACE7[3] = { build: build, steps: STEPS, back: back, front: front };

  // ---------------------------------------------------------------------------------------------- light
  var WHITE = [1, 0.9, 0.74], RAY = { x: 0, y: 0, s: 0.5, col: [1, 0.88, 0.7], len: 0.7 };
  R.Art.LOOK7[3] = function (q, t, cx, fy, o) {
    var k = A ? A.k : 0, x = SX + CX0 - cx * SP, L = R.Lens7.light, f = o.flash || 0;
    q.amb = [1.06 + f * 0.3, 1.03 + f * 0.3, 1.04 + f * 0.3]; q.body = [0.62, 0.59, 0.6]; q.sky = [0.38 + 0.2 * k, 0.34 + 0.18 * k, 0.28 + 0.14 * k];
    L(x, fy + SY + 12, 130, 0.5 + 0.25 * k, WHITE, true); L(x - 20, fy - 74, 80, 0.3 + 0.3 * k, WHITE, true);
    RAY.x = x; RAY.y = fy + SY; RAY.s = 0.26 + 0.24 * k; q.ray = RAY;
    q.knee = 0.86; q.bloom = 0.3; q.wide = 0.34; q.fog = 0.32; q.fogC = [0.2, 0.165, 0.14]; q.fogY = fy - 36; q.fogH = 34; q.fogV = 4;
    q.lift = [0.012, 0.008, 0.008]; q.sat = 0.95; q.con = 1.1; q.vig = 0.55; q.grain = 0.018;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
