// SHOW ME MY RIVAL - the seventh fight, place 6: THE WAGER (ART7.md). A baroque puppet theatre, seen from the stalls; the two
// of them are the puppets, and somebody holds the strings.
//
// Nearly everything is carved: a function gives a height, a material and a lightness for each fine pixel, carve() turns the
// heights into normals and hollows, lights them from the footlights (below, warm) and from the dark (above, plum), and
// writes blended steps of the palette's ramps. The eye stands 52 units above the boards; a thing whose foot is on row y has
// the parallax 1 + y / 52.
//   far   somebody behind the sky; the sky on three canvases; moon, clouds, ship; three rows of wave boards on their machine
//   mid   curtains, gilt proscenium and boxes (half of each is carved, the other half is its mirror), boards
//   near  shells with lamps, the audience, the hand
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, exp = M.exp, PI = M.PI, min = M.min, max = M.max, floor = M.floor;
  var Z = R.Art.paint7, Q = R.Pal.R7, cl = Z.cl, smooth = Z.smooth, mix = Z.mix, rnd = Z.rnd, half = Z.half, EYE = 52, NO = -1e6;
  var A = null, NT = null, PP = 0.42, SILL = -30, LIP = 20, LP = 1 + LIP / EYE, SHELL = 33;

  // ------------------------------------------------------------------------------------------------ colour
  function c3(i) { return R.Pal.rgb[i]; }
  function mx(a, b, t) { a = c3(a); b = c3(b); return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
  function lut(list, sub) {                                             // a ramp with `sub` steps between two of its colours
    var n = (list.length - 1) * (sub || 6), o = new Float32Array((n + 1) * 3), i, k, u, a, b, j;
    list = list.map(function (c) { return typeof c === 'number' ? c3(c) : c; });
    for (i = 0; i <= n; i++) { u = i / n * (list.length - 1); k = min(list.length - 2, floor(u)); u -= k; a = list[k]; b = list[k + 1]; for (j = 0; j < 3; j++) o[i * 3 + j] = mix(a[j], b[j], u); }
    return o;
  }
  var T = {
    gilt: lut([Q.night[0], mx(Q.gold[0], Q.violet[0], 0.4), Q.gold[1], Q.gold[2], Q.gold[3], Q.gold[4], Q.gold[5]]),
    plum: lut([Q.night[0], mx(Q.violet[0], Q.cloth[0], 0.4), mx(Q.violet[1], Q.cloth[1], 0.62), mx(Q.violet[2], Q.cloth[2], 0.68), mx(Q.violet[3], Q.cloth[3], 0.72), mx(Q.cloth[4], Q.gold[3], 0.45)]),
    wine: lut([Q.night[0], Q.cloth[0], Q.cloth[1], Q.cloth[2], mx(Q.cloth[3], Q.gold[2], 0.3), mx(Q.cloth[4], Q.gold[3], 0.5)]),
    wall: lut([Q.night[0], Q.violet[0], mx(Q.violet[1], Q.stone[1], 0.5), mx(Q.violet[2], Q.wood[2], 0.6), mx(Q.wood[3], Q.violet[2], 0.35), Q.wood[4]]),
    sky: lut([Q.night[0], Q.violet[0], mx(Q.violet[1], Q.night[2], 0.35), mx(Q.violet[2], Q.stone[3], 0.45), mx(Q.stone[4], Q.cloth[3], 0.35), mx(Q.gold[2], Q.stone[5], 0.45), Q.gold[3], Q.gold[4]], 9),
    sea: lut([Q.night[0], mx(Q.teal[0], Q.violet[0], 0.4), mx(Q.teal[1], Q.violet[1], 0.3), mx(Q.teal[2], Q.stone[2], 0.4), mx(Q.teal[3], Q.stone[4], 0.45), Q.bone[3], Q.bone[4]]),
    bone: lut([Q.night[0], mx(Q.violet[0], Q.bone[0], 0.5), mx(Q.bone[1], Q.wood[2], 0.5), mx(Q.bone[2], Q.wood[4], 0.4), mx(Q.bone[3], Q.gold[4], 0.18), Q.bone[4], Q.bone[5]]),
    pale: lut([Q.night[0], mx(Q.violet[0], Q.gold[0], 0.5), mx(Q.violet[2], Q.gold[1], 0.6), mx(Q.gold[2], Q.stone[4], 0.35), mx(Q.gold[3], Q.bone[3], 0.35), mx(Q.gold[4], Q.bone[4], 0.4), Q.gold[5]]),
    wood: lut([Q.night[0], mx(Q.wood[0], Q.violet[0], 0.5), Q.wood[1], Q.wood[2], Q.wood[3], Q.wood[4], Q.wood[5], mx(Q.bone[4], Q.gold[4], 0.4)]),
    cloud: lut([Q.night[0], Q.violet[0], mx(Q.violet[1], Q.stone[2], 0.6), mx(Q.stone[3], Q.violet[2], 0.35), mx(Q.stone[4], Q.gold[2], 0.2), mx(Q.stone[5], Q.gold[4], 0.35), Q.bone[4]]),
    kid: lut([Q.night[0], mx(Q.violet[0], Q.stone[0], 0.5), mx(Q.violet[1], Q.cloth[0], 0.4), mx(Q.violet[2], Q.stone[2], 0.5), mx(Q.violet[3], Q.stone[4], 0.6), Q.stone[5]]),
    lamp: lut([Q.night[0], Q.gold[0], mx(Q.gold[1], Q.ember[1], 0.4), mx(Q.gold[2], Q.ember[2], 0.4), mx(Q.gold[3], Q.ember[3], 0.35), Q.gold[4], Q.gold[5]]),
    rim: lut([Q.night[0], Q.stone[0], mx(Q.violet[0], Q.gold[0], 0.5), Q.gold[1], Q.gold[2], Q.gold[3]]),
    dark: lut([Q.night[0], Q.stone[0], mx(Q.violet[0], Q.stone[1], 0.5), mx(Q.violet[1], Q.stone[2], 0.5)])
  };
  var COOL = mx(Q.violet[2], Q.night[4], 0.45);

  function noise() {                                                    // one tileable sheet of soft noise, 256 x 256
    var o, n, s, x, y, i, j, u, v, a = 0.5, lat, k, sum = new Float32Array(65536);
    for (o = 0, n = 8; o < 5; o++, n *= 2, a *= 0.55) {
      s = 256 / n; lat = new Float32Array(n * n); for (k = 0; k < n * n; k++) lat[k] = rnd(k, o, 61);
      for (y = 0; y < 256; y++) for (x = 0; x < 256; x++) {
        i = floor(x / s); j = floor(y / s); u = x / s - i; v = y / s - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        sum[y * 256 + x] += a * mix(mix(lat[j * n + i], lat[j * n + (i + 1) % n], u), mix(lat[(j + 1) % n * n + i], lat[(j + 1) % n * n + (i + 1) % n], u), v);
      }
    }
    for (k = 0; k < 65536; k++) sum[k] = cl((sum[k] / 1.056 - 0.5) * 1.7 + 0.5);
    return sum;
  }
  function nz(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function nzs(x, y) { var i = floor(x), j = floor(y), u = x - i, v = y - j; return mix(mix(nz(i, j), nz(i + 1, j), u), mix(nz(i, j + 1), nz(i + 1, j + 1), u), v); }

  // ------------------------------------------------------------------------------------------------ the chisel
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function spr(cv, x, y, w, h) { return { cv: cv, x: x, y: y, w: w, h: h }; }
  var mt = null, al = 1, em = -1;                                       // set by a shape: its ramp, its lightness, or a fixed tone
  // f(x, y) in units -> height in fine pixels, or NO.  q: { a: ambient, k: [x, y, z, power], kf(x, y), f: fill, ao, s: gloss }
  function carve(x0, y0, x1, y1, f, q) { return cutOut(x0, y0, x1, y1, f, q)(); }
  function cutOut(x0, y0, x1, y1, f, q) {                               // the heights now, the light when the answer is called
    var w = M.round((x1 - x0) * 2), h = M.round((y1 - y0) * 2), n = w * h, H = new Float32Array(n), B = new Float32Array(n), E = new Float32Array(n), MT = new Array(n), cv = canvas(w, h), g = cv.getContext('2d'), id = g.createImageData(w, h), d = id.data;
    var x, y, i, v, gx, gy, L, K = q.k, F = q.f || FILL, e, o, r, m, X, Y, t, a, s, ao = q.ao || 0.07;
    for (y = 0, i = 0; y < h; y++) for (x = 0; x < w; x++, i++) { al = 1; em = -1; H[i] = f(x0 + (x + 0.5) / 2, y0 + (y + 0.5) / 2); B[i] = al; E[i] = em; MT[i] = mt; }
    return function (part) {
    var y0_ = part === 2 ? h >> 1 : 0, y1_ = part === 1 ? h >> 1 : h;
    function at(x, y, m) { var v; if (x < 0 || y < 0 || x >= w || y >= h) return m; v = H[y * w + x]; return v === NO ? m - 2.5 : v; }
    for (y = y0_, i = y0_ * w; y < y1_; y++) for (x = 0; x < w; x++, i++) {
      v = H[i]; if (v === NO) continue; X = x0 + x / 2; Y = y0 + y / 2; m = MT[i]; t = E[i]; e = 0;
      if (t < 0) {
        gx = (at(x + 1, y, v) - at(x - 1, y, v)) / 2; gy = (at(x, y + 1, v) - at(x, y - 1, v)) / 2; gx = gx > 4 ? 4 : gx < -4 ? -4 : gx; gy = gy > 4 ? 4 : gy < -4 ? -4 : gy;
        L = 1 / sqrt(1 + gx * gx + gy * gy);
        o = min(7, max(0, at(x + 3, y, v) - v)) + min(7, max(0, at(x - 3, y, v) - v)) + min(7, max(0, at(x, y - 3, v) - v)) + min(7, max(0, at(x, y + 3, v) - v)) + min(9, max(0, at(x + 8, y, v) - v)) + min(9, max(0, at(x - 8, y, v) - v)) + min(9, max(0, at(x, y + 9, v) - v));
        o = 1 / (1 + o * ao);
        t = max(0, (-gx * K[0] - gy * K[1] + K[2]) * L); s = t; t = t * K[3]; if (q.kf) { a = q.kf(X, Y); t *= a; s *= a; }
        e = max(0, (-gx * F[0] - gy * F[1] + F[2]) * L) * F[3] * o * (0.4 + B[i] * 0.6);
        t = (q.a + t) * o * B[i]; if (q.s) { s = s * s; s = s * s; t += s * s * q.s * B[i] * o; }
      }
      r = m.length / 3 - 1; a = M.round(cl(t) * r + (nz(x * 3 + 40, y * 3) - 0.5) * 1.1); a = (a < 0 ? 0 : a > r ? r : a) * 3; i <<= 2;
      d[i] = min(255, m[a] + COOL[0] * e); d[i + 1] = min(255, m[a + 1] + COOL[1] * e); d[i + 2] = min(255, m[a + 2] + COOL[2] * e); d[i + 3] = 255; i >>= 2;
    }
    if (part !== 1) g.putImageData(id, 0, 0); return spr(cv, x0, y0, w / 2, h / 2);
    };
  }
  var FILL = [0, -0.7, 0.35, 0.35];
  var pr = 0, pg = 0, pb = 0, pa = 0;                                    // a soft picture: f(x, y) sets the colour, pa its strength
  function soft(x0, y0, x1, y1, st, f) { return softly(x0, y0, x1, y1, st, f)(0); }
  function softly(x0, y0, x1, y1, st, f) {                                // st: fine pixels per painted one
    var w = M.ceil((x1 - x0) * 2 / st), h = M.ceil((y1 - y0) * 2 / st), cv = canvas(w, h), g = cv.getContext('2d'), id = g.createImageData(w, h), d = id.data;
    return function (part) {
    var x, y = part === 2 ? h >> 1 : 0, e = part === 1 ? h >> 1 : h, i = y * w * 4;
    for (; y < e; y++) for (x = 0; x < w; x++, i += 4) { pa = 0; f(x0 + (x + 0.5) * st / 2, y0 + (y + 0.5) * st / 2, x, y); if (pa > 0) { d[i] = pr; d[i + 1] = pg; d[i + 2] = pb; d[i + 3] = cl(pa) * 255; } }
    if (part !== 1) g.putImageData(id, 0, 0); return spr(cv, x0, y0, w * st / 2, h * st / 2);
    };
  }
  function ink(m, v, x, y) { var r = m.length / 3 - 1, a = M.round(cl(v) * r + (nz(x * 3 + 40, y * 3) - 0.5) * 1.1); a = (a < 0 ? 0 : a > r ? r : a) * 3; pr = m[a]; pg = m[a + 1]; pb = m[a + 2]; }
  function shrink(s, q) { var c = canvas(M.ceil(s.cv.width / q), M.ceil(s.cv.height / q)), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(s.cv, 0, 0, c.width, c.height); s.cv = c; return s; }
  function dome(u, v) { var d = u * u + v * v; return d < 1 ? sqrt(1 - d) : -1; }
  function fold(u) { var s = abs(u - floor(u) - 0.5) * 2; return 1 - s * s * (0.55 + 0.45 * s); }      // a round ridge, a sharp valley

  // ------------------------------------------------------------------------------------------------ gilt: proscenium and boxes
  function archY(u, w, h) { return u >= w ? 0 : -h * sqrt(1 - u * u / (w * w)); }
  var LG = { a: 0.1, k: [-0.42, 0.62, 0.5, 0.86], kf: function (x, y) { return mix(0.42, 1, smooth(-44, -92, y)) * (1 - 0.45 * smooth(96, 150, x)) * (1 - 0.35 * smooth(-112, -140, y)); }, ao: 0.075, s: 0.55 };
  function cherub(x, y, s) {                                            // a putto whose face has worn down to the bone; s = side of the longer wing
    var a = abs(x), h = NO, d, i, r, th, v, L;
    if (a > 4) {                                                        // wings: three tiers of feathers
      v = a - 4; d = y - 3; r = sqrt(v * v + d * d); th = M.atan2(-d, v); L = 19 - 9 * abs(th - 0.35);
      if (th > -0.75 && th < 1.35) for (i = 0; i < 3; i++) { v = L * (1 - i * 0.28); d = fold(th * (3.4 - i * 0.5) + i * 0.4); if (r < v - (1 - d) * 2.6) { h = 1.5 + i * 2 + d * 2.6 - max(0, r - v + 3) * 0.35; al = 0.62 + i * 0.08; } }
    }
    for (i = 0; i < 9; i++) { th = -PI * (i + 0.5) / 9; d = dome((x - cos(th) * 6.6) / 2.6, (y + 1.5 - sin(th) * 6.6) / 2.6); if (d > 0) { d = 5 + 5 * d + 1.1 * sin(M.atan2(y + 1.5 - sin(th) * 6.6, x - cos(th) * 6.6) * 2 + d * 9); if (d > h) { h = d; al = 0.85; } } }   // curls
    d = dome(x / 6.1, (y + 1.6) / 6); if (d > 0) { d = 7 + d * 8; if (d > h) { h = d; al = 1; } }
    d = dome((a - 3.6) / 2.3, (y - 2) / 2); if (d > 0) h = max(h, 10 + d * 3.2);
    d = dome(x / 3.9, (y - 4.6) / 4.2); if (d > 0) h = max(h, 9.5 + d * 3.4);
    d = dome((a - 2.55) / 2.05, (y - 0.3) / 1.95); if (d > 0) { al = 0.12; h = 9; }
    if (a < (y - 1.7) * 0.75 && y < 3.6 && a < 1.2) { al = 0.14; h = 9; }
    if (y > 4.9 && y < 7.4 && a < 2.9) { al = abs(y - 6.1) < 0.3 || abs(a - floor(a) - 0.5) > 0.36 ? 0.2 : 1.1; }
    return h;
  }
  function solomon(u, y) {                                              // the twisted column
    var p = y * 0.36, r = 7.2 + 1.5 * sin(p + (u < 0 ? PI : 0) + 0.4), n = u / r, h, v; if (abs(n) > 1) return NO;
    v = p + M.asin(n) * 1.15; h = 17 * sqrt(1 - n * n) + 5.4 * sin(v); al = 0.82 + 0.1 * sin(v);
    v = (v / PI / 2 + 0.52) % 1; if (v < 0) v += 1;                                                               // a vine lies in the hollow
    if (v < 0.2) { h += 2.6 * sin(v / 0.2 * PI) * (0.5 + 0.9 * abs(sin(y * 1.1 + u * 0.7))); al = 1.05; }
    return h;
  }
  function gilt(u, y) {                                                 // half of the portal; u from its middle
    var h, d, e, a, i, s;
    mt = T.gilt;
    // the opening, and a frame of rolls round it
    e = u < 72 ? archY(u, 72, 31) - 93 : -93; d = u < 72 ? e - y : min(u - 72, 99); if (u < 72 && y > e) return NO;
    if (u < 74 && y < -93) { a = sqrt(u * u / 5184 + (y + 93) * (y + 93) / 961) - 1; d = a * mix(31, 72, cl(u / 74 * cl((y + 124) / 31))); } else d = u - 72;
    if (d < 0) return NO;
    // cherubs sit where the arch springs
    if (u > 58 && u < 108 && y > -121 && y < -88) { h = cherub(u - 83, y + 101, 1); if (h !== NO) return h + 16; } al = 1;
    s = y < -93 ? M.atan2(y + 93, u) * 62 : y;
    if (d < 2) return 6 + 5 * sqrt(max(0, 1 - (d - 1) * (d - 1)));
    if (d < 3) { al = 0.4; return 4; }
    if (d < 6 && (y < -93 || y > -999)) { a = s / 2.6; a = (a - floor(a) - 0.5) * 2; e = dome(a, (d - 4.5) / 1.6); al = e > 0 ? 1 : 0.35; return 5 + max(0, e) * 7; }                     // eggs
    if (d < 7) { al = 0.7; return 8; }
    if (y < -93 && d < 14) { a = s / 11; i = floor(a); a = (a - i - 0.5) * 11; e = d - 10.4; h = dome(a / 2.3, e / 2.3); if (h > 0) { al = 1; return 8 + 6 * h + (h < 0.9 ? 1.3 * cos(M.atan2(e, a) * 5) : 2); } i = 5.5 - abs(a); h = 2.9 * sqrt(max(0, 1 - i * i / 10)) - abs(e); if (h > 0) { al = 0.8; return 6 + min(3.4, h * 2.2) - (abs(e) < 0.35 || abs(i - 1.2) < 0.25 ? 1.6 : 0); } al = 0.2; return 3; }       // leaves
    if (y < -93 && d < 15.6) return 7 + 4 * sqrt(max(0, 1 - M.pow((d - 14.8) / 0.9, 2)));
    if (u < 80 && y >= -93 && u < 79) { al = 0.55; mt = T.wall; return 3 + (u > 78 ? 3 : 0); }
    // columns
    if (u < 99 && y > -93) {
      a = u - 88;
      if (y < -84) { e = 8 + (-84 - y) * 0.42; if (abs(a) < e) { if (y < -90.6) return 24 + (y > -91.2 ? -3 : 0); d = abs(a) / e; al = 0.95; return 14 + 7 * sqrt(1 - d * d) + 4 * abs(sin(a * 0.75 + (y + 84) * 0.12)) + 2.4 * sin((y + 84) * 1.5); } }
      else if (y < -53) { h = solomon(a, y); if (h !== NO) return h + 4; }
      else if (y < -50) { if (abs(a) < 9.4) return 22 + 4 * sin((y + 53) * 2.1); }
      else if (y < -47.5) { if (abs(a) < 11) return 26; }
      else if (abs(a) < 10) { al = 0.62; e = min(10 - abs(a), min(y + 47.5, -31 - y)); if (y > -31) return 28; mt = e < 3 && e > 2.1 ? T.gilt : T.wall; if (e < 3) return e < 2.1 ? 20 : 23; d = dome(a / 5.4, (y + 39) / 5.4); if (d > 0) { mt = T.gilt; al = 0.5; return 16 + 8 * d + 2 * sin(M.atan2(y + 39, a) * 8); } return 15; }
      mt = T.wall; al = 0.42; return -4;
    }
    // the boxes
    if (u > 99 && u < 146) {
      a = u - 122.5;
      if (y > -98 && y < -58) {
        e = 17.5; d = y < -80 ? 1 - sqrt(a * a / (e * e) + (y + 80) * (y + 80) / 240) : 1 - abs(a) / e;
        if (d > 0) {                                                    // inside: a drape, the dark, and somebody
          mt = T.plum; s = abs(a) - (4 + (y + 97) * 0.33 - max(0, y + 70) * 0.7);
          if (s > 0 && y > -96) { al = 0.75; return -14 + 8 * fold(s * 0.33 + (y + 70) * 0.02 * s * 0.2 + 0.2); }
          mt = T.bone; i = a - 1.5; e = dome(i / 3.3, (y + 72) / 4.6);
          if (e > 0) { al = 0.5; if (dome((abs(i + 0.4) - 1.4) / 0.9, (y + 72.6) / 0.7) > 0 || (y > -70.4 && y < -69.7 && abs(i) < 1.5)) al = 0.05; return -14 + e * 5; }
          mt = T.dark; em = 0.12 + (abs(i) < 7 && y > -68 + abs(i) * 0.4 ? -0.1 : 0) + 0.12 * exp(-((y + 74) * (y + 74) + i * i) / 90); return -20;
        }
        if (d > -0.16) return 4 + 5 * sin(cl(-d / 0.16) * PI);
      }
      if (y >= -58 && y < -55) return 22 + 3 * sin((y + 58) * 1.2) - a * a * 0.01;
      if (y >= -55 && y < -44) { d = 1 - (y + 50) * (y + 50) / 60; e = (a + 30) / 5.6; e = (e - floor(e) - 0.5) * 2; s = 1 - abs(e) / (0.32 + 0.5 * sin((y + 55) / 11 * PI)); al = s > 0 ? 0.85 : 0.22; if (s <= 0) mt = T.wall; return (s > 0 ? 14 + 5 * sqrt(s) : 6) + 8 * d - a * a * 0.012; }
      if (y >= -44 && y < -41.5) return 18 + 3 * sin((y + 44) * 1.4) - a * a * 0.012;
      if (y >= -41.5 && y < -36) { d = dome(a / 11, (y + 41.5) / 5.5); if (d > 0) { al = 0.6; return 8 + 8 * d + 2 * abs(sin(a * 0.9)); } }
    }
    if (u >= 146) { a = u - 152; al = 0.55; e = (a + 6) / 3; return y > -34 ? 14 : 8 + 3 * fold(e); }
    // the wall itself: panels, worn, with a scroll
    mt = T.wall; al = 0.5 + (nz(u * 3, y * 3) - 0.5) * 0.35;
    if (y < -106) { e = min(abs(y + 108), 9); if (e < 1) { mt = T.gilt; al = 0.7; return 8; } a = (u % 20) - 10; d = sqrt(a * a + (y + 122) * (y + 122)); if (abs(d - 5 + 2 * sin(M.atan2(y + 122, a) * 3)) < 0.7) { mt = T.gilt; al = 0.3; return 3; } }
    return 0;
  }

  // ------------------------------------------------------------------------------------------------ cloth
  function edgeU(y) { return y < -70 ? mix(3, 59, M.pow(cl((y + 128) / 58), 0.62)) : 59 - 8 * smooth(0, 1, (y + 70) / 34); }
  function curtain(u, y) {
    var e = edgeU(y) + 0.7 * sin(y * 0.4), v, w, h, d, f; if (u < e) return NO;
    d = abs(y + 70 + (u - 70) * 0.16); if (d < 2 && u > e - 1) { mt = T.gilt; al = 0.62; return 26 + 5 * sqrt(1 - d * d / 4) + 1.6 * sin((u + y) * 3); }          // the cord
    w = 82 - e; v = (u - e) / w; mt = T.plum;
    f = y < -70 ? 1 : 0; h = v + 0.05 * sin(v * 9 + 1) + 0.025 * sin(y * 0.05 + v * 5);
    d = fold(h * (f ? 7 : 5.5) + (f ? 0 : 0.3)); al = 0.78 + 0.24 * d;
    h = d * w * (f ? 0.42 : 0.36) + 2.2 * fold(h * 19 + 0.3) * (1 - d * 0.5);
    h *= mix(1, 0.35, exp(-(y + 70) * (y + 70) / 40)); h += f ? 0 : 2; al *= 0.8 + 0.4 * nz(u * 2, y * 0.6);
    if (u - e < 2.6) { mt = T.gilt; al = 0.62 * (abs((y * 1.2) % 1) < 0.35 && u - e < 1.6 ? 0.5 : 1); h += 2; }
    return h;
  }
  function heap(x, y) {                                                  // what is left of it on the floor
    var i, h = NO, d, c, w, z; if (y > -29) return NO;
    for (i = 0; i < 9; i++) { c = -30 + i * 7.5 + 3 * rnd(i, 1, 8); w = 10 + 8 * rnd(i, 2, 8); z = 5 + 11 * rnd(i, 3, 8) * (1 - M.pow(abs(c) / 40, 2)); d = dome((x - c - (y + 29) * (rnd(i, 4, 8) - 0.5) * 0.9) / w, (y + 29) / z); if (d <= 0) continue; d = d * 13 + 6 * fold((x - c) / w * 1.3 + (y + 29) * 0.05 * (i & 1 ? 1 : -1) + rnd(i, 5, 8)); if (d > h) { h = d; mt = T.plum; al = 0.85; if (i % 4 === 1 && abs((x - c) / w - 0.1) < 0.07) { mt = T.gilt; al = 0.6; } } }
    return h;
  }
  var LC = { a: 0.055, k: [-0.55, 0.42, 0.42, 0.72], kf: function (x, y) { return mix(0.4, 1, smooth(-40, -78, y)) * (1 - 0.72 * smooth(-88, -126, y)); }, ao: 0.05, f: [0.5, -0.4, 0.2, 0.22] };
  function valance(u, y) {
    var i, c, W, a, bot, top = -140, d, h = NO, e, k;
    for (k = 0; k < 2; k++) {                                            // k 0: the middle swag; 1: the one beside it, over it
      c = k ? 53 : 0; W = k ? 31 : 29; a = (u - c) / W; if (abs(a) > 1) continue; e = 1 - a * a; bot = -123 + 13 * e + (k ? 2 : 0);
      if (y > bot + 3.6) continue;
      d = (bot - y) / (bot - top);
      if (y > bot) { mt = T.gilt; al = 0.62 * (abs((u * 1.05) % 1 - 0.5) < 0.17 ? 0.35 : 1); h = 12 + (y - bot < 0.9 ? 3 : 0); continue; }
      mt = T.wine; h = 14 + 11 * fold(d * 5.2 / (0.55 + e * 0.6) + 0.5 + 0.02 * u) + 6 * e; al = 0.95 - 0.25 * (1 - e) - d * 0.4;
    }
    a = abs(u - 26.5) ; if (a < 4.4 - max(0, y + 112) * 0.2 && y < -101 + a * 0.6 + 2 * sin(u * 1.8)) { mt = T.wine; al = 0.9; h = 28 + 9 * fold(u * 0.34 + (y + 125) * 0.01); if (y > -103 + a * 0.6 + 2 * sin(u * 1.8)) { mt = T.gilt; al = 0.7; } }
    d = dome((u - 26.5) / 4.6, (y + 126) / 4); if (d > 0) { mt = T.gilt; al = 0.8; h = 38 + 6 * d + 2 * sin(M.atan2(y + 126, u - 26.5) * 6); }
    return h;
  }

  // ------------------------------------------------------------------------------------------------ the painted sea
  function skyArt() {
    var X0 = -24, X1 = 204;
    return softly(X0, -146, X1, -26, 1, function (x, y) {
      var dx = x - 104, dy = y + 84, r = sqrt(dx * dx + dy * dy), n = nzs(x * 0.9 + 20, y * 2.2), m = nzs(x * 0.35, y * 0.5 + 60), v, a, i, d;
      v = 0.1 + 0.42 * exp(-r * r / 2300) + 0.13 * exp(-r * r / 420) + 0.12 * exp(-M.pow((y + 60) / 14, 2)) + (n - 0.5) * 0.16 + (m - 0.5) * 0.16;
      a = M.atan2(dy, dx) * 24 / PI; d = a - floor(a); v += (d < 0.5 ? 0.022 : -0.015) * smooth(18, 60, r);                     // rays, put down with a wide brush
      d = abs(((x + 24) % 38) - 0.5); if (d < 0.5) v -= 0.09; else if (d < 1.2) v += 0.025;                                 // where two widths of canvas are sewn together
      v += 0.02 * sin(x * 0.3 + y * 0.05 + 3 * sin(y * 0.03)) - 0.1 * smooth(80, 120, abs(x - 90));                              // it hangs in slow folds
      ink(T.sky, v, x * 2, y * 2); pa = 1;
      for (i = 0; i < 26; i++) {                                         // stars, gilt, each with four points
        a = abs(x - (rnd(i, 1, 5) * 200 - 10)); d = abs(y + 66 + rnd(i, 2, 5) * 74); m = 0.8 + rnd(i, 3, 5) * 1.5; if (a > m || d > m) continue;
        if ((a < 0.3 && d < m) || (d < 0.3 && a < m) || a + d < m * 0.45) ink(T.gilt, 0.5 + 0.2 * rnd(i, 4, 5), x, y);
      }
    });
  }
  var LM = { a: 0.2, k: [-0.35, 0.55, 0.62, 0.72], ao: 0.05, s: 0.12, f: [0.3, -0.6, 0.3, 0.25] };
  function moon(x, y) {                                                  // it looks to the left; the thick side is on the right
    var r = sqrt(x * x + y * y), e, b, h, d, k; if (r > 21) return NO;
    b = abs(y) > 19 ? -9.9 : sqrt(361 - y * y) - 14;                                                              // the inner edge
    e = -3.1 * exp(-M.pow((y + 0.2) / 2.3, 2)) - (y > -3.5 && y < 0.8 ? (y + 3.5) * 0.5 : 0) - 1.1 * exp(-M.pow((y - 4.6) / 0.9, 2)) - 1.3 * exp(-M.pow((y - 7) / 1, 2)) - 2.4 * exp(-M.pow((y - 11.4) / 2, 2)) - 1.3 * exp(-M.pow((y + 7.5) / 3, 2));
    d = x - b - e * 1.15; if (d < 0) return NO;
    mt = T.pale; h = 24 * sqrt(max(0, 1 - r * r / 441)) + min(6, d * 1.6); al = 1.12 - 0.35 * (nz(x * 5 + 9, y * 5) > 0.68 ? 1 : 0) * 0.4 + (nzs(x * 2, y * 2 + 9) - 0.5) * 0.3;
    k = x - b; h += 3 * exp(-M.pow((y + 4.6) / 1.1, 2)) * smooth(9, 2, k); h += 5 * exp(-(M.pow((k - 5.5) / 3, 2) + M.pow((y - 3.6) / 2.6, 2)));     // brow, cheek
    if (abs(y - 5.8 + k * 0.32) < 0.45 && k < 4.6 && k > -2) { al = 0.12; h -= 3; }                                                   // it is amused
    d = dome((k - 2.6) / 2.4, (y + 2.4) / 1.35); if (d > 0) { al = y < -2.9 ? 0.55 : 0.1; h += y < -2.9 ? 3 : -1; }
    if (abs(x * 0.4 - y * 0.9 - 15 + 1.1 * sin(x * 1.3)) < 0.22 || abs(x * 0.9 + y * 0.35 - 18.6 + 0.9 * sin(y * 0.9)) < 0.2 && y > 5) al = 0.2;               // cracks in the paint
    if (r > 19.6) { mt = T.wood; al = 0.8; }                                                                                // the edge of the board
    if (abs(r - 18.4) < 0.35) { mt = T.gilt; al = 0.9; }
    return h;
  }
  function cloud(s, W, H, P) {                                         // P: [x, y, r] of its scrolls
    return carve(-W, -H, W, 5, function (x, y) {
      var h = NO, i, q, d, r, a; mt = T.cloud;
      if (y > 2.5 + sin(x * 0.3 + s)) return NO;
      for (i = 0; i < P.length; i++) {
        q = P[i]; d = x - q[0]; a = y - q[1]; r = sqrt(d * d + a * a); if (r > q[2] || (y > 0 && abs(x) > W - 6)) continue;
        a = M.atan2(a, d * (i & 1 ? -1 : 1)); d = r / 2.5 + a / PI / 2; d = fold(d); h = 5 + i * 1.6 + 2.6 * d - max(0, r - q[2] + 1.6) * 1.6; al = 0.62 + 0.2 * d + (nz(x * 3 + s * 40, y * 3) - 0.5) * 0.3; if (r > q[2] - 0.7) { al = 1.15; }
      }
      if (h === NO && y > -3 && abs(x) < W - 7) { h = 4; al = 0.6; }
      return h;
    }, { a: 0.13, k: [-0.2, 0.75, 0.42, 0.62], ao: 0.06, f: [0, -0.7, 0.3, 0.4] });
  }
  function paperShip(x, y) {
    var a = abs(x), h = NO, u; mt = T.pale; al = 1.02 + (nz(x * 4, y * 4) - 0.5) * 0.22;
    if (y > -3 && y < 7 && a < 17 - (y + 3) * 0.75) { h = 6 + (x < 0 ? x : -x) * 0.16 + (y + 3) * 0.3; if (abs(y - 1.5 - a * 0.16) < 0.35) al *= 0.45; if (x > 0) al *= 0.72; return h; }                       // the hull, folded
    if (y <= -3 && y > -15 && a < (y + 15) * 0.82) { al *= x > 0 ? 0.56 : 0.9; return 4 - a * 0.4; }
    if (a < 0.45 && y > -31 && y < -14) { mt = T.wood; return 3; }
    if (y > -29 && y < -16) { u = (y + 29) / 13; if (x > 0.4 && x < 1 + u * 10 * (1 - 0.15 * sin(u * 3)) && u < 0.95) { al *= 0.8 - x * 0.02; return 3 + 6 * sin(x / (1 + u * 10) * PI); } }
    if (y > -32 && y < -29.4 && x < 0 && x > -7 + abs(y + 30.7) * 1.2) { mt = T.wine; al = 1.1; return 3 + sin(x) * 1.2; }
    return NO;
  }
  // a row of waves: one board, sawn out in crests that curl, painted in bands. y0 = its trough, A = height, L = length
  function waves(j, p, y0, Am, L, lit) {
    var m = 26 + M.ceil(152 * p);
    return carve(-m, y0 - Am - 6, 180 + m, -24, function (x, y) {
      var i = floor(x / L), f = x / L - i, top, d, h, cx, cy, r, a, q, hi = Am * (0.86 + 0.28 * rnd(i, j, 3)), k, best = NO; mt = T.sea;
      top = y0 - hi * M.pow(sin(cl(f / 0.74) * PI / 2), 2.1) * (f < 0.74 ? 1 : 1 - smooth(0.74, 1, f)) - (f > 0.74 ? Am * 0.05 * (1 - f) : 0);
      d = y - top; if (d > 0) {
        q = d / 3.4 + 0.25 * sin(x * 0.16 + j); k = fold(q); h = 4 + 2.4 * k; al = (0.74 - 0.03 * min(d, 16)) * (0.6 + 0.55 * k); if (d < 1) al = lit * (0.55 + 0.45 * cl(f / 0.74)); else if (d < 1.9) al *= 0.5; best = h;
        if (f > 0.7 && f < 1 && d < hi * 0.6) al *= 0.62;                                                                       // the hollow under the crest
      }
      q = hi * 0.34; cx = (i + 0.74) * L + q * 0.35; cy = y0 - hi + q * 0.95; r = sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
      if (r < q) { a = M.atan2(y - cy, x - cx); k = fold(r / q * 2.2 + a / PI / 2 + 0.2); al = 0.3 + 0.5 * k; best = 7 + 3 * k; if (r > q - 0.9 && !(x < cx && y > cy - q * 0.3)) al = lit * 1.05; else if (r > q - 1.7) al *= 0.45; }                         // the curl
      if (best === NO) return NO;
      al *= 0.86 + (nzs(x * 1.6 + j * 50, y * 0.8) - 0.5) * 0.5;
      if (abs((x + j * 19 + 900) % 46 - 1) < 0.3) { al *= 0.45; }                                                                       // the boards it is sawn from
      a = (x + j * 19 + 900) % 46; if (dome((a - 4) / 0.7, (y - y0 - 3) / 0.7) > 0 || dome((a - 42) / 0.7, (y - y0 - 3) / 0.7) > 0) { mt = T.gilt; al = 0.7; best += 2; }
      return best;
    }, { a: 0.14 - j * 0.02, k: [0.15, 0.62, 0.55, 0.52 - j * 0.07], ao: 0.06, f: [0, -0.8, 0.25, 0.34 - j * 0.06] });
  }
  // Somebody is behind the sky.
  function giant() {
    var s = carve(-37, -37, 37, 37, function (x, y) {
      var a = abs(x), h, d, k; mt = T.wood; d = dome(x / (32 - max(0, y) * 0.22), y / 37); if (d < 0) return NO;
      h = 30 * d; al = 0.86 + (nzs(x * 2.6 + 5 * sin(y * 0.09), y * 0.3) - 0.5) * 0.75 - (abs((x + 1.5 * sin(y * 0.07) + 60) % 17 - 1) < 0.35 ? 0.4 : 0);
      h += 4.5 * exp(-M.pow((y + 9 - a * 0.12) / 2.4, 2)) * smooth(2, 6, a) * smooth(25, 17, a);
      h += 9 * exp(-M.pow(x / 3.1, 2)) * smooth(-9, 7, y) * smooth(10.5, 8.5, y); h += 5.5 * exp(-M.pow((a - 16) / 5, 2) - M.pow((y - 5) / 5.5, 2));
      d = dome((a - 11.5) / 6, (y + 2.4) / (3.7)); if (d > 0) { mt = T.dark; em = 0.02; return h - 14; }
      k = 15.5 - a * a * 0.017; d = 5.2 * sqrt(max(0, 1 - a * a / 400));
      if (abs(y - k) < d) { if (abs(y - k) < 0.35 || abs((x / 3.6 + 9) % 1 - 0.5) > 0.42 || abs(y - k) > d - 0.6) { em = 0.02; mt = T.dark; return h - 6; } mt = T.bone; al = 0.62; return h + 1; }
      if (abs(a - 19) < 0.35 && y > 12 || abs(x + 5 - sin(y * 0.4) * 1.5) < 0.3 && y < -9) al = 0.16;
      return h;
    }, { a: 0.03, k: [0, 0.85, 0.32, 0.88], ao: 0.05, f: [0.3, -0.6, 0.2, 0.4] });
     return s;
  }
  function backstage() {                                                 // bare brick, beams, ropes: what the sky was hiding
    return soft(-24, -146, 204, -26, 2, function (x, y) {
      var v = 0.12 + 0.1 * smooth(-120, -40, y) + (nzs(x * 0.7, y * 0.7) - 0.5) * 0.16, j = floor(y / 5), b = (x + (j & 1) * 6 + 600) % 12; if (y / 5 - j < 0.13 || b < 0.6) v -= 0.05;
      ink(T.wall, v, x, y); b = (x + 400) % 31; if (b < 1) ink(T.wood, 0.3, x, y); if (abs(y + 118 + x * 0.02) < 2.5) ink(T.wood, 0.2 + (y + 118) * 0.04, x, y); pa = 1;
    });
  }

  // ------------------------------------------------------------------------------------------------ the boards
  var TRAP = [0, 47, 15, 7.5, -74, 50, 11, 6.5, 92, 45, 11, 6], MARK = [-46, 51.5, 46, 51.5, -118, 49, 150, 50];
  function boards() {
    var m = 14 + M.ceil(152 * LP), x0 = -m, x1 = 180 + m;
    return softly(x0, SILL, x1, LIP + 1, 1, function (x, y, X, Y) {
      var s = 1 + y / EYE, u = (x - 90) / s, v = EYE / s, tu = 0.5 / s, w = 8.4, i = floor(u / w), a = u - i * w, r = rnd(i, 1, 31), c = v + r * 60, j = floor(c / 34), b = c - j * 34, q, e, n, d, t, z;
      n = nzs(u * 6 + r * 90, v * 0.7 + j * 40); q = nzs(u * 1.2, v * 2.2 + 80);
      t = 0.33 + (rnd(i, j, 32) - 0.5) * 0.14 + (n - 0.5) * 0.2 + (q - 0.5) * 0.12;
      e = u / SHELL - 0.5; e = (e - M.round(e)) * SHELL; d = (LIP + 2 - y); t += 0.42 * exp(-d / 9) * (0.55 + 0.6 * exp(-e * e / (18 + d * 9))) + 0.1 * exp(-d / 26);                 // fans of light from the shells
      t *= 1 - 0.5 * smooth(-14, SILL, y); t -= 0.08 * smooth(90, 230, abs(u));
      if (a < tu * 1.3) t *= 0.32; else if (a < tu * 2.8) t += 0.05; else if (a > w - tu * 1.6) t -= 0.05;
      if (b < 0.5 / s / s * 1.6) t *= 0.4; else if (b < 2.4 && (abs(a - 1.4) < 0.3 || abs(a - w + 1.4) < 0.3) && b > 1.4) t = 0.12;
      q = 0;                                                             // trapdoors: seam, iron ring, hinges
      for (z = 0; z < 12; z += 4) {
        c = abs(u - TRAP[z]) - TRAP[z + 2]; if (c > 1.5) continue; d = abs(v - TRAP[z + 1]) - TRAP[z + 3]; e = max(c, d); if (e > 1.5) continue;
        if (e > -0.35 && e < 0.35) q = 1; else if (e > 0.35 && e < 0.9) t += 0.09; else if (e < 0) { t *= 0.86; b = v - TRAP[z + 1] - TRAP[z + 3] * 0.55; a = sqrt((u - TRAP[z]) * (u - TRAP[z]) + b * b * 2.25); if (abs(a - 1.7) < 0.42) q = 2; if (abs(d + 1.2) < 0.7 && abs(abs(u - TRAP[z]) - TRAP[z + 2] * 0.6) < 1.8 && v > TRAP[z + 1]) q = 2; }
      }
      ink(T.wood, q === 1 ? 0.04 : t, X, Y); if (q === 2) ink(T.gilt, 0.27, X, Y); pa = 1;
      // chalk: where to stand
      n = nz(u * 9, v * 9); d = 0;
      for (z = 0; z < 8; z += 2) { a = abs(u - MARK[z]); if (a > 10) continue; b = abs(v - MARK[z + 1]) * 1.4; c = sqrt(a * a + b * b); if (abs(c - 9) < 0.45 || (abs(a - b) < 0.5 && c < 3.4)) d = 1; }
      if (abs(v - 41 - sin(u * 0.03)) < 0.25 && abs(u) < 60 && (u + 100) % 8 < 5) d = 0.8;
      if (d && n > 0.42) { d *= 0.42; pr = mix(pr, 190, d); pg = mix(pg, 176, d); pb = mix(pb, 168, d); }
    });
  }

  // ------------------------------------------------------------------------------------------------ lamps in shells, seen from the seats
  function shell() {                                                     // one length of the stage's edge with one shell on it
    var W = SHELL * LP; return carve(-W / 2, -11, W / 2, 32, function (x, y) {
      var a, r, h, L, e;
      a = M.atan2(x, 2 - y); r = sqrt(x * x + (y - 2) * (y - 2)); L = 9.6 + 0.6 * cos(a * 11);
      if (y < 2.2 && r < L && abs(a) < 1.45) { e = fold(a * 11 / PI / 2); mt = T.lamp; al = 1; em = 0.3 + 0.4 * M.pow(r / L, 1.6) * (0.45 + 0.65 * e) + (r > L - 0.9 ? 0.22 : 0) - (e < 0.4 ? 0.1 : 0) - (r < 2.6 ? 0.12 : 0); return 9; }                   // light comes through its ribs
      if (y < 0) return NO; mt = T.gilt;
      if (y < 1.4) { em = 0.52 - y * 0.12; return 8; }
      if (y < 3) { al = 0.35; return 5; }
      if (y < 5.6) { a = x / 3.05 ; a = (a - floor(a) - 0.5) * 2; h = dome(a, (y - 4.3) / 1.3); al = h > 0 ? 0.5 : 0.15; return 5 + max(0, h) * 6; }
      if (y < 6.6) { al = 0.45; return 9; }
      mt = T.plum; al = 0.4 * (1 - smooth(6, 20, y)); return 2 + 3 * fold(x / 5);
    }, { a: 0.1, k: [0, -0.8, 0.3, 0.6], ao: 0.06 });
  }
  function orb(c, p) { return soft(-16, -16, 16, 16, 1, function (x, y) { var d = sqrt(x * x + y * y) / 16; if (d >= 1) return; pr = c[0]; pg = c[1]; pb = c[2]; pa = M.pow(1 - d, p); }); }
  function flame() { return soft(-4, -11, 4, 3, 0.5, function (x, y) { var t = (y + 11) / 13, w = 2.7 * M.pow(cl(t), 0.8) * sqrt(max(0, 1 - M.pow(max(0, t - 0.72) / 0.28, 2))), d = abs(x) / (w + 0.01); if (d > 1 || t < 0) return; ink(T.lamp, 1.02 - d * d * 0.3 - (1 - t) * 0.28, x, y); pa = (1 - d) * 4; }); }

  // ------------------------------------------------------------------------------------------------ the audience
  // seven of them, black against the lamps: a thread of light round the top; faces for those who look round
  function who(v, x, y) {                                                // is there any of him here?
    var a = abs(x), d, k, e = 11.5 + 0.018 * x * x + (a > 13 ? (a - 13) * (a - 13) * 0.3 : 0); if (y > e && a < 18.5) return true;
    if (dome(x / 6.6, (y + 1) / 8.4) > 0 || (y > 3 && y < 14 && a < 4 + max(0, y - 9) * 0.8)) return true;
    if (v === 0) return dome(x / 7.8, (y + 6) / 8) > 0 || dome((a - 7.2) / 2.6, (y + 1) / 2.4) > 0 || dome((a - 7.4) / 2.6, (y - 3.6) / 2.4) > 0 || dome(x / 2.6, (y - 9) / 5) > 0;     // a wig with rolls
    if (v === 1) return (y > -11 - 0.022 * x * x && y < -5 - 0.03 * x * x + a * 0.1 && a < 14.5) || dome(x / 6.6, (y + 9) / 5.4) > 0;                                        // three corners
    if (v === 2) { if (dome(x / 4.2, (y + 10.5) / 4) > 0) return true; for (k = -1; k < 2; k++) { d = x - k * 2.6 + (y + 12) * 0.36 * (k + 0.3); if (y < -11 && y > -21 + abs(k) * 2 && abs(d) < 2 * sqrt(max(0, 1 - M.pow((y + 16) / 5.2, 2)))) return true; } return false; }   // plumes
    if (v === 3) return y > -17 && y < 14 && a < 8.8 - max(0, -y - 3) * 0.6 + max(0, y) * 0.35;                                                                                 // a hood
    if (v === 4) { d = a - 4.6 - sin((y + 6) * 0.28) * -3.4; return y < -5 && y > -18 && abs(d) < (y + 18) * 0.15 + 0.35; }                                                          // horns
    if (v === 5) return dome(x / 9, (y + 2.5) / 9.6) > 0 || dome(x / 4, (y + 13) / 3.6) > 0;
    return (x > 5 && x < 14 && abs(y - 0.5 + (x - 6) * 0.12) < 2.4) || (abs(x - 13.4 + (y - 3) * 0.1) < 0.8 && y > 1 && y < 16);                                                     // opera glasses on a stick
  }
  function head(v, back) {
    var N = new Uint8Array(78 * 112), i, j, s;                                // asked once for each pixel, with a margin
    for (j = 0; j < 112; j++) for (i = 0; i < 78; i++) N[j * 78 + i] = who(v, (i - 1.5) / 2 - 18.5, (j - 9.5) / 2 - 21) ? 1 : 0;
    s = soft(-19, -21, 19, 30, 1, function (x, y, X, Y) {
      var a, d, k, e, m, n = (Y + 10) * 78 + X + 1; if (!N[n]) return; pa = 1; a = 0.1 - y * 0.002;
      if (!N[n - 78]) a = 0.86; else if (!N[n - 234]) a = 0.5; else if (!N[n - 468]) a = 0.27; else if (!N[n - 780]) a = 0.18;
      a *= 1 - 0.45 * smooth(4, 14, abs(x)); m = T.rim;
      if (!back && (d = dome(x / 5.4, (y + 0.4) / 7.4)) > 0) {                                                                                                                     // the face it shows is a mask
        m = v === 2 || v === 5 ? T.gilt : T.bone; k = abs(x) - 2.4; e = y + 1.8 + (v & 1 ? k * 0.5 : -k * 0.35); a = (v === 2 || v === 5 ? 0.14 : 0.2) + 0.24 * d - x * 0.018 - y * 0.012 - (abs(x) < 0.8 && y > -2 && y < 2 ? -0.09 : 0);
        if (dome(k / 1.7, e / 1.25) > 0) a = 0.02; e = y - 3.8 + (v % 3 === 0 ? 0.1 : -0.06) * x * x; if (abs(e) < 0.8 && abs(x) < 3.2) a = 0.03;
      }
      ink(m, a, X, Y);
    }); return shrink(s, 2);
  }

  // ------------------------------------------------------------------------------------------------ the hand
  // 0, 0 is the middle of the control bar. Wood, brass pins, a fingerless kid glove, lace, a black sleeve.
  var FI = [[-14, -25], [-23.5, -17.5], [-28.5, -5], [-26, 7]], FL = [[16, -24], [26, -18], [31, -7.5], [29.5, 3.5]], bh = 0;
  var LH = { a: 0.07, k: [-0.42, 0.72, 0.4, 0.86], kf: function (x, y) { return mix(1.15, 0.45, smooth(6, -62, y)); }, ao: 0.06, s: 0.3, f: [0.55, -0.55, 0.2, 0.42] };
  function bone(x, y, a, b, r0, r1, z) {                                  // one joint of a finger: turned wood
    var dx = b[0] - a[0], dy = b[1] - a[1], L = sqrt(dx * dx + dy * dy), t = ((x - a[0]) * dx + (y - a[1]) * dy) / L, s = ((x - a[0]) * dy - (y - a[1]) * dx) / L, u = cl(t / L), r = mix(r0, r1, u) * (1 - 0.13 * sin(u * PI)), e = max(0, max(1.3 - t, t - L + 1.3)), h;
    if (t < 0.2 || t > L - 0.2 || abs(s) > r - e * 0.6) return; h = z + 2.1 * sqrt(max(0, r * r - s * s)); if (h <= bh) return;
    bh = h; mt = T.wood; al = 1.34 + (nzs(s * 5 + a[0] * 7, t * 0.55 + a[1]) - 0.5) * 0.62 - 0.12 * abs(sin(s * 2.1 + 0.6 * sin(t * 0.4 + a[0]))); if (e > 0.75) al *= 0.7;
  }
  function pin(x, y, p, r, z) { var d = dome((x - p[0]) / r, (y - p[1]) / r), h; if (d < 0) return; h = z + d * r * 2.2; if (h <= bh) return; bh = h; mt = T.gilt; al = 0.72; d = sqrt(M.pow(x - p[0], 2) + M.pow(y - p[1], 2)); if (d < 0.8) al = 0.2; }
  function finger(x, y, P, r, z) {
    var i; for (i = 0; i < 3; i++) bone(x, y, P[i], P[i + 1], r - i * 0.55, r - 0.45 - i * 0.55, z - (i === 2 ? 1 : 0)); for (i = 1; i < 3; i++) pin(x, y, P[i], r - 0.5 - i * 0.45, z + 1.4);
    i = dome((x - P[3][0]) / (r - 1.5), (y - P[3][1]) / (r - 0.7)); if (i > 0 && z + i * 6 > bh) { bh = z + i * 6; mt = T.wood; al = 1.25; }
  }
  function one(P) { var X = P[1][0] < 0 ? [-37, -8] : [10, 40]; return carve(X[0], -40, X[1], 12, function (x, y) { bh = NO; finger(x, y, P, 4.7, 6); var d = sqrt(M.pow(x - P[3][0], 2) + M.pow(y - P[3][1] - 1, 2)); if (bh !== NO && abs(y - P[3][1] + 1.6) < 0.7) { mt = T.gilt; al = 0.9; bh += 2; } return bh; }, LH); }
  function palm() {
    return cutOut(-46, -96, 46, 14, function (x, y) {
      var y0, d, r, s, h, t, a = abs(x), i, k; bh = NO;
      // the sleeve, the lace, the wrist
      y0 = y; s = x - 3 + (y + 40) * 0.1; y -= 10;
      if (y < -56) { r = 21 + (-56 - y) * 0.3; if (abs(s) < r) { bh = 16 * sqrt(1 - s * s / r / r) + 5 * fold(s * 0.1 + (y + 56) * 0.006 * s * 0.2 + 0.3); mt = T.kid; al = 0.8; if (y > -61 && y < -58.4) { mt = T.gilt; al = 0.75; bh += 2 + sin(x * 2); } } }
      r = 19.5; d = s / r; t = -49 + 1.7 * abs(sin(s * 0.42)) + d * d * -3; if (abs(d) < 1 && y >= -57 && y < t) { h = 16 + 15 * sqrt(1 - d * d) + 7 * fold(s * 0.21 + 0.1) - (y + 57) * 0.4; if (h > bh) { bh = h; mt = T.bone; k = t - y; al = 0.74 - (k > 1 && k < 2.4 && (floor(s * 1.4) & 1) ? 0.5 : 0) - (k > 3.6 && k < 5 && abs((s * 0.42 / PI) % 1 - 0.5 * (s < 0 ? -1 : 1)) < 0.24 ? 0.42 : 0); } }
      // the glove: a back with four cords in it
      y = y0; d = dome((x - 1) / (17.5 + (y + 30) * 0.12), (y + 30) / 12); if (d > 0) { h = 10 + 13 * d + 2.4 * smooth(-42, -26, y) * fold((x - 1) / 10.5 * (1 - (y + 24) * 0.012)); if (h > bh) { bh = h; mt = T.kid; al = 1.35 + (nzs(x * 4, y * 4) - 0.5) * 0.3; for (i = -1; i < 2; i++) { t = abs(x - 1 - i * 7 * (1 + (y + 32) * 0.02)); if (y > -38.5 && y < -28.5 + abs(i) && t < 0.8) { mt = T.gilt; al = t < 0.35 ? 0.4 : 0.85; } } } }
      // thumb behind the bar, two fingers over it
      bone(x, y, [-12, -33], [-18.5, -19], 5.6, 4.8, 2); bone(x, y, [-18.5, -19], [-12, -6], 4.9, 4.2, 3); pin(x, y, [-18.5, -19], 4.2, 3);
      // the bar: turned, with gilt ends, and a crosspiece that comes towards us
      if (a < 42) { t = a; r = t > 38.5 ? 2.5 * sqrt(max(0, 1 - M.pow((t - 39.6) / 2.4, 2))) : t > 36 ? 1.6 : t > 34.6 ? 2.7 : 2.1 + 0.55 * cos(t * 0.36); if (abs(y) < r) { h = 9 + 2.4 * sqrt(r * r - y * y); if (h > bh) { bh = h; mt = t > 34.6 || abs(t - 17) < 1 ? T.gilt : T.wood; al = mt === T.gilt ? 0.95 : 0.78 + (nzs(x * 0.8, y * 7) - 0.5) * 0.5; } } }
      finger(x, y, [[-5, -26], [-7.5, -14.5], [-6.5, -1.5], [-4, 7]], 5.1, 17); finger(x, y, [[6, -26], [8, -14.5], [7.5, -1.5], [5.5, 8]], 4.9, 15);
      // where the glove ends: a gilt hem on each knuckle
      for (i = 0; i < 4; i++) { r = [-14, -5, 6, 16][i]; t = [-25, -26, -26, -24][i] + 1; d = dome((x - r) / 5.6, (y - t) / 5); if (d > 0) { h = 19 + d * 9; if (h > bh) { bh = h; mt = y > t + 1.8 && y < t + 3.4 ? T.gilt : T.kid; al = mt === T.gilt ? 0.95 : 1.4; } } }
      return bh;
    }, LH);
  }

  // ================================================================================================ build
  function veil(f) { return soft(0, 0, 0.5, 64, 1, f); }
  var STEPS = [
    function () { NT = noise(); A = { ks: -1, t: -9, fell: [], head: [], face: [], wv: [] }; },
    function () { A.gilt = cutOut(0, -140, 156, -28, gilt, LG); },
    function () { A.gilt(1); },
    function () { A.gilt = A.gilt(2); },
    function () { A.cur = carve(0, -134, 84, -28, curtain, LC); },
    function () { A.heap = carve(-46, -46, 46, -28, heap, { a: 0.07, k: [0.4, -0.2, 0.5, 0.62], ao: 0.05, f: [-0.4, -0.6, 0.2, 0.25] }); A.val = carve(0, -141, 86, -98, valance, { a: 0.05, k: [-0.2, 0.75, 0.4, 0.62], kf: function (x, y) { return 0.55 + 0.45 * smooth(-128, -108, y); }, ao: 0.045 }); },
    function () { A.sky = skyArt(); A.sky(1); },
    function () { A.sky = A.sky(2); },
    function () { A.moon = carve(-22, -22, 22, 22, moon, LM); A.cl = [cloud(1, 30, 17, [[-19, -3, 7], [17, -4, 8], [-9, -7, 8.5], [6, -9, 7.5]]), cloud(2, 24, 13, [[13, -3, 7], [-14, -3, 6], [1, -6, 7]])]; A.ship = carve(-14, -25, 14, 6, function (x, y) { return paperShip(x * 1.32, y * 1.32); }, { a: 0.2, k: [-0.4, 0.6, 0.5, 0.6], ao: 0.06 }); },
    function () { A.wv[0] = waves(0, 0.16, -57, 13, 37, 1.5); },
    function () { A.wv[1] = waves(1, 0.24, -47, 14, 46, 1.35); },
    function () { A.wv[2] = waves(2, 0.33, -36, 15, 57, 1.2); },
    function () { A.fl = boards(); A.fl(1); },
    function () { A.fl = A.fl(2); },
    function () { A.shell = shell(); A.orb = orb([255, 176, 84], 2.1); A.pearl = orb([255, 236, 190], 3); A.flame = flame(); A.giant = giant(); A.bs = backstage(); },
    function () { for (var i = 0; i < 7; i++) A.head.push(head(i, 1)); },
    function () { for (var i = 0; i < 6; i++) A.face.push(head(i, 0)); A.face.push(A.face[4]); },
    function () { A.palm = palm(); },
    function () { A.palm = A.palm(0); A.fi = one(FI); A.fj = one(FL); },
    function () {
      A.shade = veil(function (x, y) { pr = 8; pg = 5; pb = 14; pa = 0.75 * M.pow(1 - y / 64, 1.5); });                       // under every row: the shadow of the one behind it
      A.fly = veil(function (x, y) { pr = 7; pg = 9; pb = 18; pa = smooth(64, 4, y); });
      A.pit = veil(function (x, y) { pr = 7; pg = 5; pb = 12; pa = 0.95 * smooth(0, 30, y); });
      A.gloom = soft(-16, -16, 16, 16, 1, function (x, y) { var d = sqrt(x * x + y * y) / 16; if (d < 1) { pr = 9; pg = 5; pb = 15; pa = smooth(1, 0.35, d); } });
      A.glow = soft(-60, -30, 60, 30, 4, function (x, y) { var d = sqrt(x * x / 3600 + y * y / 900); if (d < 1) { pr = 226; pg = 142; pb = 96; pa = 0.5 * M.pow(1 - d, 1.7); } });
    }
  ];
  function build() { for (var i = 0; i < STEPS.length; i++) STEPS[i](); }

  // ================================================================================================ draw
  function sp(g, s, x, y) { g.drawImage(s.cv, half(x + s.x), half(y + s.y), s.w, s.h); }
  function turn(g, s, x, y, a, fx) { g.save(); g.translate(x, y); g.rotate(a); if (fx) g.scale(-1, 1); g.imageSmoothingEnabled = true; g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.restore(); g.imageSmoothingEnabled = false; }
  function flick(t, s) { return 0.86 + 0.09 * sin(t * 9.1 + s) + 0.05 * sin(t * 23.7 + s * 3.1); }
  // when a thing gives way: [k]. fell[i] is the moment it began, so that it falls in its own time however k moves
  var GIVE = [0.34, 0.5, 0.62, 0.78, 0.4, 0.7, 0.56, 0.88];                      // curtain, sky left, sky right, sky middle, moon, ship, valance, the moon's last rope
  function age(i) { return A.fell[i] === undefined ? -1 : A.t - A.fell[i]; }
  function drape(g, x, fy, side, t, b) {                                   // six strips whose borders wander: the folds breathe
    var i, s = A.cur, n = 7, w = s.w / n, a, e; g.save(); g.translate(x, fy); if (side < 0) g.scale(-1, 1);
    for (i = 0; i < n; i++) { a = half(i * w + sin(t * 0.7 + i * 1.3) * b * (1 - i / n)); e = half((i + 1) * w + sin(t * 0.7 + (i + 1) * 1.3) * b * (1 - (i + 1) / n)); g.drawImage(s.cv, i * w * 2, 0, w * 2, s.cv.height, a, s.y, e - a, s.h); }
    g.restore();
  }
  function flat(g, i, sx, sw, x, fy, a) {                                  // a canvas of the sky: its ropes go, it drops and leans away
    var s = A.sky; if (a > 1.1) return;
    if (a < 0) { g.drawImage(s.cv, sx * 2, 0, sw * 2, s.cv.height, half(x + s.x + sx), fy + s.y, sw, s.h); return; }
    g.save(); g.translate(x + s.x + sx + sw / 2, fy - 26); g.rotate((i - 1) * 0.16 * a); g.translate(0, a * a * 130); g.drawImage(s.cv, sx * 2, 0, sw * 2, s.cv.height, -sw / 2, -s.h, sw, s.h); g.restore();
  }
  function wire(g, x, y0, y1, a) { g.globalAlpha = a; g.fillStyle = R.Pal.hex[Q.wood[2]]; g.fillRect(half(x), y0, 0.5, max(0, y1 - y0)); g.globalAlpha = 1; }

  function back(g, t, cx, fy, o) {
    var k = cl(o.k || 0), dt = t - A.t, i, x, y, a, e, s, q, jump = dt < 0 || dt > 0.5, ks, u;
    A.t = t; if (jump) A.ks = k; else A.ks += (k - A.ks) * min(1, dt * 2); ks = A.ks;
    for (i = 0; i < GIVE.length; i++) if (k < GIVE[i]) A.fell[i] = undefined; else if (A.fell[i] === undefined) A.fell[i] = jump ? t - 9 : t;
    g.imageSmoothingEnabled = false; g.fillStyle = R.Pal.hex[Q.night[0]]; g.fillRect(0, 0, 180, fy);
    if (k >= GIVE[1]) {
      sp(g, A.bs, -cx * 0.05, fy); a = 90 - cx * 0.04; y = fy - 86 + sin(t * 0.5) * 1.5; g.imageSmoothingEnabled = true; g.drawImage(A.giant.cv, half(a - 57), half(y - 57), 114, 114); g.imageSmoothingEnabled = false;
      x = o.hand ? cl((o.hand.x - cx) / 180) * 8 - 4 : 0; if (t % 5.1 > 0.14) { g.globalCompositeOperation = 'lighter'; for (i = -1; i < 2; i += 2) for (e = 0; e < 2; e++) { q = e ? 2.2 : 7; g.globalAlpha = e ? 1 : 0.55; g.drawImage((e ? A.pearl : A.orb).cv, a + i * 17.5 + x - q, y - 3.5 - q, q * 2, q * 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    }
    x = -cx * 0.06; s = A.sky; if (age(3) < 1.1) flat(g, 1, 76, 76, x, fy, age(3)); flat(g, 0, 0, 76, x, fy, age(1)); flat(g, 2, 152, 76, x, fy, age(2));
    // what hangs from the flies
    a = age(4); x = 106 - cx * 0.1 + sin(t * 0.43) * 1.6; y = fy - 87 + sin(t * 0.7) * 1.2;
    e = age(7); if (e > 0) y += e * e * 120; else wire(g, x + 9, fy - 146, y - 17, 0.9); if (e > 1) { /* gone */ } else if (a < 0) { wire(g, x - 2, fy - 146, y - 19.5, 0.9); turn(g, A.moon, x, y, sin(t * 0.43 + 0.8) * 0.03); }
    else turn(g, A.moon, x + 2, y + 3, 0.62 + 0.35 * exp(-a * 0.8) * cos(a * 4) + sin(t * 0.6) * 0.03);                                           // one rope has snapped
    q = o.hand ? cl((x - o.hand.x + cx) / 120) : 0.5; u = a < 0 ? 0 : 0.6; if (a < 0 && t % 6.3 > 0.18) { g.fillStyle = R.Pal.hex[Q.gold[4]]; g.fillRect(half(x + 1.2 - q * 1.6), half(y - 2.6), 1, 1); }
    for (i = 0; i < 2; i++) { x = (i ? 52 : 143) - cx * (i ? 0.13 : 0.16) + sin(t * 0.19 + i * 2) * 7; y = fy - (i ? 84 : 70) + sin(t * 0.5 + i) * 0.8; wire(g, x - 11, fy - 146, y - 6, 0.8); wire(g, x + 10, fy - 146, y - 6, 0.8); turn(g, A.cl[i], x, y, sin(t * 0.4 + i) * 0.02 + ks * (i ? 0.25 : -0.2)); }
    // the sea on its machine
    g.imageSmoothingEnabled = true; g.drawImage(A.glow.cv, 104 - cx * 0.08 - 90, fy - 92, 180, 62); g.imageSmoothingEnabled = false;
    for (i = 0; i < 3; i++) {
      s = A.wv[i]; q = t * (0.62 - i * 0.05) + i * 2.1; x = -cx * [0.16, 0.24, 0.33][i] + sin(q) * (7 + i * 1.5) * (i & 1 ? -1 : 1); y = fy + half(cos(q) * 1.6);
      if (i === 1) { a = age(5); turn(g, A.ship, 76 - cx * 0.2 + sin(t * 0.21) * 9, fy - 51 + cos(t * 0.62) * 1.8 + (a > 0 ? min(40, a * a * 22) : 0), sin(t * 0.62 + 0.6) * 0.09 + (a > 0 ? min(0.9, a * 0.7) : 0)); }
      a = ks * [0.05, -0.075, 0.045][i]; if (abs(a) > 0.002) { g.save(); g.translate(90, fy - 30); g.rotate(a); g.translate(-90, 30 - fy + ks * 4); g.drawImage(s.cv, half(x + s.x), y + s.y, s.w, s.h); g.restore(); } else g.drawImage(s.cv, half(x + s.x), half(y + s.y), s.w, s.h);
    }
    // cloth, then gilt
    x = half(90 - cx * PP); a = age(0);
    drape(g, x, fy, 1, t, 1.5);
    if (a < 0) drape(g, x, fy, -1, t + 1.7, 1.5); else { g.save(); g.beginPath(); g.rect(0, 0, 180, fy + SILL + 1); g.clip(); if (a < 1.2) { g.translate(-a * 5, a * a * 100); drape(g, x, fy, -1, t * 5, 3); } else sp(g, A.heap, x - 66, fy); g.restore(); }
    a = age(6); s = A.val; g.drawImage(s.cv, x + s.x, fy + s.y, s.w, s.h); g.save(); g.translate(x, fy); g.scale(-1, 1); if (a > 0) { g.translate(0, -138); g.rotate(min(0.34, a * a * 0.8) + sin(t * 1.1) * 0.012); g.translate(0, 138); } g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.restore();
    s = A.gilt; g.drawImage(s.cv, x, fy + s.y, s.w, s.h); g.save(); g.translate(x, fy); g.scale(-1, 1); g.drawImage(s.cv, 0, s.y, s.w, s.h); g.restore();
    if (fy > 118) { g.drawImage(A.fly.cv, 0, 0, 1, 128, 0, fy - 141, 180, 26); if (fy > 141) { g.fillStyle = R.Pal.hex[Q.night[0]]; g.fillRect(0, 0, 180, fy - 140.5); } }     // above it all, nothing
    // the boards: one slanted picture gives every row its own parallax
    s = A.fl; g.save(); g.transform(1, 0, -cx / EYE, 1, -cx, fy); g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.restore();
    g.globalAlpha = 0.8; g.drawImage(A.shade.cv, 0, 0, 1, 128, 0, fy + SILL, 180, 16); g.globalAlpha = 1;
  }

  var HIX = [-40, 0, 0, 40], TIP = [0, 0];
  function tipOf(P, a) { var x = P[3][0] - P[0][0], y = P[3][1] + 2 - P[0][1], c = cos(a), s = sin(a); TIP[0] = P[0][0] + x * c - y * s; TIP[1] = P[0][1] + x * s + y * c; }
  function string(g, x0, y0, x1, y1, sag, t, j) {
    var mxx = (x0 + x1) / 2 + sag * (x0 < x1 ? -1 : 1) + sin(t * 1.9 + j) * sag * 0.4, my = (y0 + y1) / 2 + sag * 1.5, n;
    for (n = 0; n < 2; n++) { g.strokeStyle = R.Pal.hex[n ? Q.bone[3] : Q.night[0]]; g.globalAlpha = n ? 0.8 : 0.5; g.lineWidth = 0.75; g.beginPath(); g.moveTo(x0 + (n ? 0 : 0.6), y0); g.quadraticCurveTo(mxx + (n ? 0 : 0.6), my, x1 + (n ? 0 : 0.6), y1); g.stroke(); }
    g.globalAlpha = 1;
  }
  function front(g, t, cx, fy, o) {
    var i, j, x, y, a, s, p, n, ks = max(0, A.ks), W = SHELL * LP, x0, f, hx, hy, c, e, q, up, tl;
    // lamps
    x0 = 90 + (0.5 * SHELL - cx) * LP; x0 = x0 - M.ceil((x0 + W / 2) / W) * W;
    for (i = 0, x = x0; x < 180 + W; x += W, i++) {
      j = M.round((x + cx * LP) / W); f = flick(t, j * 2.7) * (1 + 0.5 * ks); y = fy + LIP; g.imageSmoothingEnabled = true;
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = min(1, 0.95 * f); a = 27 * f; g.drawImage(A.orb.cv, x - a, y - 9 - a * 0.9, a * 2, a * 1.8); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      for (n = -1; n < 2; n++) { a = 0.72 * (1 + 0.8 * ks) * (0.85 + 0.2 * sin(t * 11 + j * 3 + n * 2)) * (n ? 0.75 : 1); g.drawImage(A.flame.cv, x + n * 4.4 - 3.6 + sin(t * 6 + n + j) * 0.3, y - 5 - 8.5 * a - (n ? 0 : 2), 7.2, 12 * a); }
      g.imageSmoothingEnabled = false; sp(g, A.shell, x, y);
    }
    g.drawImage(A.pit.cv, 0, 0, 1, 128, 0, fy + LIP + 6, 180, 60);
    // the hand and what hangs from it
    hx = (o.hand ? o.hand.x : 40 + cx) - cx; hy = fy + (o.hand ? o.hand.y : -92 + sin(t * 0.8) * 2); tl = max(-1, min(1, o.tilt || 0)); a = tl * 0.17; c = cos(a); s = sin(a);
    p = 0.09 * sin(t * 1.7) - tl * 0.14; q = 0.08 * sin(t * 1.3 + 2) - tl * 0.12;
    for (j = 0, f = 0, n = 0; o.strings && j < 4; j++) if (o.strings[j]) { f += o.strings[j][0] - cx; n++; } f = n ? f / n : 0;          // they meet closer on him than the stage says: his shoulders are narrow
    if (o.strings) for (j = 0; j < 4; j++) {
      if (j === 1) tipOf(FI, p); else if (j === 2) tipOf(FL, q); else { TIP[0] = HIX[j]; TIP[1] = 1.5; } x = hx + TIP[0] * c - TIP[1] * s; y = hy + TIP[0] * s + TIP[1] * c; e = o.strings[j]; 
      if (e) string(g, x, y, f + (e[0] - cx - f) * 0.6, fy + e[1], max(0.4, 4 - abs(tl) * 6) + sin(t * 1.2 + j * 2) * 0.6, t, j); else string(g, x, y, x + 5 * sin(t * 2.1 + j), y + 17 + 3 * cos(t * 2.1 + j), 4, t, j);
    }
    g.save(); g.translate(hx, hy); g.rotate(a); g.imageSmoothingEnabled = true; g.globalAlpha = 0.8; g.drawImage(A.gloom.cv, -62, -72, 124, 96); g.globalAlpha = 1; s = A.palm;
    g.drawImage(s.cv, s.x, s.y, s.w, s.h); for (i = 0; i < 2; i++) { s = i ? A.fj : A.fi; e = i ? FL : FI; g.save(); g.translate(e[0][0], e[0][1]); g.rotate(i ? q : p); g.drawImage(s.cv, s.x - e[0][0], s.y - e[0][1], s.w, s.h); g.restore(); }
    g.restore();
    // the audience
    for (j = 0; j < 2; j++) for (p = j ? 1.98 : 1.68, n = j ? 34 : 27, i = floor((cx * p - 90 - 24) / n); i * n + 90 - cx * p < 200; i++) {
      x = 90 + (i + 0.5) * n - cx * p + (rnd(i, j, 71) - 0.5) * 7; if (x < -24 || x > 204) continue; q = floor(rnd(i, j, 72) * 7); e = rnd(i, j, 73);
      f = sin(t * 0.23 + e * 40); f = max(smooth(0.86, 0.95, f), smooth(e * 0.7 + 0.25, e * 0.7 + 0.35, ks));                                          // now and then one looks round; at the end all of them do
      up = smooth(e * 0.5 + 0.3, e * 0.5 + 0.5, ks) * smooth(12, 78, abs(x - 90)) * 15; a = 0.05 * sin(t * 0.5 + e * 20) + 0.13 * smooth(0.5, 0.9, sin(t * 0.17 + e * 30));
      y = fy + (j ? 40 : 32) - up + sin(t * 0.8 + e * 9) * 0.4; s = f > 0.5 ? A.face[q] : A.head[q]; c = max(0.25, abs(f * 2 - 1)); e = j ? 1.05 : 0.86;
      g.save(); g.translate(x, y + 14); g.rotate(a); g.scale(c * e, e); g.drawImage(s.cv, s.x, s.y - 14, s.w, s.h); g.restore();
      if (q === 6 && f < 0.5) { a = M.pow(max(0, sin(t * 0.9 + i * 3)), 12); if (a > 0.05) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(A.pearl.cv, x + 11 * e - 5, y - 5, 10, 10); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }
    }
    // dust in the light of the lamps
    g.globalCompositeOperation = 'lighter'; for (i = 0; i < 14; i++) { e = (i * 0.618 + t * (0.018 + (i % 4) * 0.006)) % 1; x = ((i * 43.7 - cx * (0.8 + (i % 3) * 0.3) + sin(t * 0.5 + i) * 6) % 196 + 196) % 196 - 8; f = 1.4 + i % 3; g.globalAlpha = 0.4 * sin(e * PI); g.drawImage(A.pearl.cv, x, fy + 14 - e * 118, f, f); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  }
  R.Art.PLACE7[6] = { build: build, steps: STEPS, back: back, front: front };

  // ------------------------------------------------------------------------------------------------ the light
  var FOOT = [1, 0.66, 0.32], DUSK = [0.95, 0.62, 0.5], GAIN = [1.14, 1.1, 1.1];
  R.Art.LOOK7[6] = function (q, t, cx, fy, o) {
    var k = o.k || 0, f = o.flash || 0, i, W = SHELL * LP, x;
    q.amb = [0.86 + f * 0.4, 0.82 + f * 0.4, 0.9 + f * 0.4]; q.body = [0.44, 0.4, 0.5]; q.sky = [0.2, 0.13, 0.3];
    x = 90 + (0.5 * SHELL - cx) * LP; x -= M.floor(x / W) * W;
    for (i = 0; i < 4; i++) R.Lens7.light(x + i * W, fy + 16, 66, (0.62 + 0.3 * k) * flick(t, i * 2.7), FOOT, i === 1 || i === 2);
    R.Lens7.light(104 - cx * 0.08, fy - 86, 70, 0.3 * (1 - 0.5 * k), DUSK);
    q.fog = 0.2; q.fogC = [0.34, 0.2, 0.24]; q.fogY = fy - 30; q.fogH = 34; q.fogV = 3; q.lift = [0.016, 0.004, 0.022]; q.sat = 1.08; q.bloom = 0.8; q.wide = 0.5; q.knee = 0.66; q.con = 1.08; q.vig = 0.42; q.gain = GAIN; q.grain = 0.018;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
