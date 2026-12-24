// SHOW ME MY RIVAL - the seventh fight, place 1: THE ALTAR (ART7.md). A cathedral that was built for him.
//
// Everything of stone is carved first and lit second: a shape is a function that gives a height for each fine pixel, relief()
// turns heights into normals, hollows and tones of a ramp. The eye stands 52 units above the floor; a thing whose foot is on
// row y has the parallax 1 + y / 52, so walls, altar and flags all belong to one room.
//   far   the glass (five states of ruin) and the wall with its tracery, the colossus
//   mid   piers and the chancel arch, floor, runner, altar and candles, censers
//   near  banner, pillars, candle bowls, dust: soft and dark
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, exp = M.exp, PI = M.PI, min = M.min, max = M.max, floor = M.floor;
  var Z = R.Art.paint7, Q = R.Pal.R7, cl = Z.cl, smooth = Z.smooth, mix = Z.mix, rnd = Z.rnd, EYE = 52, NO = -1e6;
  var A = null, NT, wind = 0, lastX = null, lastT = 0;
  var RX = 90, RY = -99, RR = 43;                                     // the rose: centre and radius of its glass
  var MOONX = 9, MOONY = -15;                                         // where the moon stands behind it

  // ramps, dark to light
  var COLD = [Q.night[0], Q.night[1], Q.night[2], Q.stone[2], Q.steel[1], Q.stone[3], Q.steel[2], Q.stone[4], Q.steel[3], Q.steel[4]];
  var WARM = [Q.stone[0], Q.stone[1], Q.wood[1], Q.wood[2], Q.wood[3], Q.wood[4], Q.wood[5], Q.bone[4]];
  var IRON = [Q.night[0], Q.stone[0], Q.stone[1], Q.stone[2], Q.stone[3], Q.steel[3]];
  var GLASS = [
    [Q.night[1], Q.night[2], Q.night[3], Q.night[4], Q.night[5], Q.steel[4], Q.steel[5]],
    [Q.cloth[0], Q.cloth[1], Q.cloth[2], Q.cloth[2], Q.cloth[3], Q.cloth[4], Q.cloth[5]],
    [Q.teal[0], Q.teal[1], Q.teal[2], Q.teal[2], Q.teal[3], Q.teal[4], Q.steel[5]],
    [Q.gold[0], Q.gold[1], Q.gold[2], Q.gold[3], Q.gold[4], Q.gold[5], Q.gold[5]],
    [Q.violet[0], Q.violet[1], Q.violet[1], Q.violet[2], Q.violet[3], Q.violet[4], Q.steel[5]]
  ];

  // ------------------------------------------------------------------------------------------------ noise, tones, relief
  function noise() {                                                  // one tileable sheet of soft noise, 256 x 256
    var o, n, s, x, y, i, j, u, v, a = 0.5, lat, k, sum = new Float32Array(65536);
    for (o = 0, n = 8; o < 5; o++, n *= 2, a *= 0.55) {
      s = 256 / n; lat = new Float32Array(n * n); for (k = 0; k < n * n; k++) lat[k] = rnd(k, o, 91);
      for (y = 0; y < 256; y++) for (x = 0; x < 256; x++) {
        i = floor(x / s); j = floor(y / s); u = x / s - i; v = y / s - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        sum[y * 256 + x] += a * mix(mix(lat[j * n + i], lat[j * n + (i + 1) % n], u), mix(lat[(j + 1) % n * n + i], lat[(j + 1) % n * n + (i + 1) % n], u), v);
      }
    }
    for (k = 0; k < 65536; k++) sum[k] = cl((sum[k] / 1.056 - 0.5) * 1.7 + 0.5);
    return sum;
  }
  function nz(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  // the border between two tones follows soft noise, so it reads as a brush, not as grain
  function tn(r, v, X, Y) { var i = M.round(v * r.length - 0.5 + (nz(X * 3 + 40, Y * 3) - 0.5) * 0.7); return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i]; }

  var al = 1, HB = null;                                              // al: how light the stone itself is, set by a height function
  // f(x, y) in units -> height in fine pixels or NO. q: { amb, c: [dx, dy, dz, power], w: [..], ao, ramp, warm }
  function relief(l, x0, y0, x1, y1, f, q) {
    var a = max(0, floor(x0 * 2) - l.ox), b = min(l.w, M.ceil(x1 * 2) - l.ox), c = max(0, floor(y0 * 2) - l.oy), d = min(l.h, M.ceil(y1 * 2) - l.oy);
    var w = b - a, h = d - c, n = w * h, H, B, x, y, i, v, e, gx, gy, k, C = q.c, W = q.w, cc, ww, L, r = q.ramp || COLD, rw = q.warm || WARM, dd = l.img.d, o;
    if (w < 3 || h < 3) return;
    H = new Float32Array(n); B = new Float32Array(n);
    for (y = 0, i = 0; y < h; y++) for (x = 0; x < w; x++, i++) { al = 1; H[i] = f((x + a + l.ox) / 2, (y + c + l.oy) / 2); B[i] = al; }
    function at(x, y, m) { var v; if (x < 0 || y < 0 || x >= w || y >= h) return m; v = H[y * w + x]; return v === NO ? m - 3 : v; }
    for (y = 0, i = 0; y < h; y++) for (x = 0; x < w; x++, i++) {
      v = H[i]; if (v === NO) continue;
      gx = (at(x + 1, y, v) - at(x - 1, y, v)) / 2; gy = (at(x, y + 1, v) - at(x, y - 1, v)) / 2;
      L = 1 / sqrt(1 + gx * gx + gy * gy);
      cc = max(0, (-gx * C[0] - gy * C[1] + C[2]) * L) * C[3]; ww = W ? max(0, (-gx * W[0] - gy * W[1] + W[2]) * L) * W[3] : 0;
      e = 0; for (k = 0; k < 8; k++) { o = k < 4 ? 3 : 8; e += min(7, max(0, at(x + (k & 3 ? (k & 3) === 1 ? -o : (k & 3) === 2 ? 0 : 0 : o), y + ((k & 3) === 2 ? -o : (k & 3) === 3 ? o : 0), v) - v)); }
      e = 1 / (1 + e * (q.ao || 0.07)); if (W && W[4]) ww *= W[4](x + a + l.ox, y + c + l.oy); if (C[4]) cc *= C[4](x + a + l.ox, y + c + l.oy);
      k = B[i] * e; o = (q.amb + cc) * k + ww * k * 0.8;
      dd[(y + c) * l.w + x + a] = tn(ww * k * 0.8 > 0.2 + (cc + q.amb) * k * 0.5 ? rw : r, o, x + a + l.ox, y + c + l.oy);
    }
  }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var cr = 0, cg = 0, cb = 0, ca = 0;                                  // a soft picture in true colour, from f(x, y) -> cr cg cb ca
  function soft(w, h, f) {
    var c = canvas(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data, x, y, i = 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, i += 4) { ca = 0; f(x, y); if (ca > 0) { d[i] = cr * 255; d[i + 1] = cg * 255; d[i + 2] = cb * 255; d[i + 3] = ca * 255; } }
    g.putImageData(id, 0, 0); return c;
  }
  function small(l, q) {                                               // bake a layer, then keep it at 1/q size: drawn smooth, it is out of focus
    var c, g; Z.done(l); c = canvas(M.ceil(l.w / q), M.ceil(l.h / q)); g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(l.cv, 0, 0, c.width, c.height); l.cv = c; return l;
  }

  // ------------------------------------------------------------------------------------------------ the rose
  // rose(x, y) in units from its centre -> height of the stone, or NO where there is glass; then gc = colour, gi = pane, gv = tone
  var gc = 0, gi = 0, gv = 0;
  function mull(d, w) { return d < w ? 5 * sqrt(1 - d * d / (w * w)) + 2 : NO; }   // a rounded bar: d from its middle line, half width w
  function roseAt(x, y) {
    var r = sqrt(x * x + y * y), a = M.atan2(x, -y), s, u, v, n, d, b = 1e3, q, i, w;
    if (r > RR) return NO;
    if (r > RR - 1) return mull(RR - r, 1.5);
    if (r < 9.2) {                                                     // the eye: eight petals round a disc
      b = abs(r - 8.4) ; if (b < 1) return mull(b, 1);
      if (r < 2.7) { gc = 3; gi = 1; gv = 0.2; return NO; }
      n = floor(a / PI * 4 + 8.5); s = a - (n - 8) * PI / 4; v = r * sin(s); b = min(abs(r - 3.1), r * 0.3927 - abs(v)); if (r > 6) b = min(b, max(0, 2.2 - sqrt(v * v + (r - 6) * (r - 6)) + 0.2));
      if (b < 0.5) return mull(b, 0.62); gc = n & 1 ? 1 : 0; gi = 2 + (n & 7); gv = 0.12; return NO;
    }
    if (r < 10.4) return mull(abs(r - 9.3), 1.2);
    if (r < 30.5) {                                                    // twelve lancets, their heads round
      n = floor(a / PI * 6 + 12.5); s = a - (n - 12) * PI / 6; u = r * cos(s); v = r * sin(s); w = 0.2618 * u; i = 20 + (n % 12) * 10;
      d = u > 23.6 ? 6.2 - sqrt(v * v + (u - 23.6) * (u - 23.6)) : w * 0.985 - abs(v); d = min(d, u - 10);
      if (d > 0.9) {                                                   // glass: a border, a medallion, a stem
        d -= 0.9; q = sqrt(v * v + (u - 23.4) * (u - 23.4)); if (abs(d - 1.25) < 0.26 || (d > 1.25 && abs(q - 3.3) < 0.26)) { gc = 9; return NO; }
        if (d < 1.25) { if (abs((u * 0.52 + 40) % 1 - 0.5) < 0.05) { gc = 9; return NO; } gc = n & 1 ? 2 : 0; gi = i + (floor(u * 0.52) & 3) + (v > 0 ? 4 : 0); gv = 0; return NO; }
        if (q < 3.3) { if (min(abs(v), abs(u - 23.4)) < 0.22 && q > 1.5) { gc = 9; return NO; } gc = q < 1.5 ? 3 : n & 1 ? 4 : 1; gi = i + (q < 1.5 ? 8 : 9); gv = q < 1.5 ? 0.16 : 0; return NO; }
        if (abs((u * 0.3 + abs(v) * 0.42 + 40) % 1 - 0.5) < 0.055) { gc = 9; return NO; }
        q = floor(u * 0.3 + abs(v) * 0.42); gc = (q + n) & 1 ? 1 : n & 1 ? 1 : 0; gi = i + 300 + q * 2 + (v > 0 ? 1 : 0); gv = 0.05; return NO;
      }
      if (d > -0.9) return mull(abs(d), 0.95);
      n = floor(a / PI * 6 + 12); s = a - (n - 11.5) * PI / 6; u = r * cos(s) - 28.9; v = r * sin(s); d = sqrt(u * u + v * v);           // an eyelet between two heads
      if (d < 1.55) { gc = 2; gi = 500 + n % 12; gv = 0.12; return NO; }
      return mull(max(0, 2.3 - abs(d - 2.3)) > 1.3 ? abs(d - 2.3) : 0.2, 1.1) === NO ? 3 : 6;
    }
    if (r < 32) return mull(abs(r - 31.2), 1.1);
    n = floor(a / PI * 12 + 24.5); s = a - (n - 24) * PI / 12; u = r * cos(s) - 37; v = r * sin(s); d = sqrt(u * u + v * v); i = 600 + (n % 24) * 4;
    if (d < 4.55) {                                                    // twenty-four roundels with four lobes
      b = M.atan2(v, u); q = 3.35 + 0.75 * abs(cos(b * 2)); if (d > q) return 4 + (d - q);
      if (d < 1.3) { gc = n & 1 ? 2 : 3; gi = i; gv = 0.06; return NO; } if (d < 1.65 || abs(sin(b * 2 + PI / 2)) < 0.09) { gc = 9; return NO; }
      gc = n % 3 ? 0 : 1; gi = i + 1; gv = 0.05; return NO;
    }
    if (d < 5.1) return mull(abs(d - 4.8), 0.6);
    b = RR - 1 - r; if (b < 0.7 || r < 32.8) return 4; gc = 2; gi = i + 2 + (r > 37 ? 1 : 0); gv = -0.08; return NO;
  }
  var RN = 2 * RR + 2, RW = RN * 2 + 1, RT = null;                       // asked for many times over, so worked out once for each fine pixel
  function rose(x, y) {
    var i, j, k, r;
    if (!RT) { RT = { h: new Float32Array(RW * RW), c: new Uint8Array(RW * RW), i: new Uint16Array(RW * RW), v: new Float32Array(RW * RW) }; for (j = 0, k = 0; j < RW; j++) for (i = 0; i < RW; i++, k++) { gc = gi = gv = 0; r = roseAt((i - RN) / 2, (j - RN) / 2); RT.h[k] = r; RT.c[k] = gc; RT.i[k] = gi; RT.v[k] = gv; } }
    i = M.round(x * 2) + RN; j = M.round(y * 2) + RN; if (i < 0 || j < 0 || i >= RW || j >= RW) return NO; k = j * RW + i; gc = RT.c[k]; gi = RT.i[k]; gv = RT.v[k]; return RT.h[k];
  }
  // how much of the night stands behind a point of the window
  function moonlight(x, y) { var dx = x - MOONX, dy = y - MOONY, d = sqrt(dx * dx + dy * dy); return 0.1 + 0.72 * exp(-d * d / 300) + 0.26 * exp(-d / 24) + (nz(x * 3 + 90, y * 6) - 0.5) * 0.2; }
  function paneTone(x, y, c, i, v, X, Y) { return tn(GLASS[c], cl(moonlight(x, y) + v + (rnd(i, c, 3) - 0.5) * 0.24 + (nz(X * 2, Y * 2 + 50) - 0.5) * 0.1), X, Y); }
  function skyTone(x, y, red, X, Y) {
    var d = sqrt((x - MOONX) * (x - MOONX) + (y - MOONY) * (y - MOONY)), n = nz(x * 4 + 30, y * 9 + 20), v;
    if (d < 8.5) return red ? tn(Q.ember, 0.9 - d * 0.03 - (n - 0.5) * 0.3, X, Y) : tn(Q.steel, 1 - d * 0.02 - max(0, n - 0.55) * 0.5, X, Y);
    v = 0.16 + 0.6 * exp(-(d - 8) / 13) + (n - 0.5) * 0.5; return tn(red ? Q.cloth : Q.night, v, X, Y);
  }
  function fallAt(i) { return 0.14 + 0.92 * rnd(i, 5, 77); }                 // the k at which pane i goes
  function glass(st) {                                                 // st 0..4: whole ... a skeleton with a red night behind it
    var l = Z.lay(0.4, RY - RR - 1, -34, RX - 122, RX + 122), k = st / 4;
    Z.each(l, function (X, Y) {
      var x = X / 2 - RX, y = Y / 2 - RY, h, e;
      if (abs(x) < RR + 1 && y < RR + 1) {
        h = rose(x, y); if (h !== NO || x * x + y * y > RR * RR) return Q.night[0];
        if (gc === 9) return k > 0.9 ? skyTone(x, y, 1, X, Y) : Q.night[0];
        e = fallAt(gi); if (k > e * 0.98) return skyTone(x, y, st > 2, X, Y);
        return paneTone(x, y, st > 2 && gc === 0 && rnd(gi, 1, 9) < 0.5 ? 1 : gc, gi, gv, X, Y);
      }
      h = abs(x) - 93; if (abs(h) < 13) {                              // the lancets of the side bays: grisaille, nearly out
        y = Y / 2; if (y < -108 || y > -42) return; e = floor((y + 200) / 5.2); if (abs((y + 200) / 5.2 - e) < 0.08 || abs(abs(h) - 5.6) < 0.25 && 0) return Q.night[0];
        if (abs((h * 0.32 + y * 0.19 + 50) % 1 - 0.5) < 0.05 || abs((h * 0.32 - y * 0.19 + 50) % 1 - 0.5) < 0.05) return Q.night[0];
        gi = floor(h * 0.32 + y * 0.19 + 50) * 31 + floor(h * 0.32 - y * 0.19 + 50);
        return tn(gi % 5 === 0 ? GLASS[1] : gi % 7 === 0 ? GLASS[2] : GLASS[0], 0.25 + 0.27 * smooth(-50, -104, y) + (rnd(gi, 2, 2) - 0.5) * 0.18, X, Y);
      }
    });
    return Z.done(l);
  }

  // ------------------------------------------------------------------------------------------------ masonry and the wall
  var mb = 0;                                                          // the block one stands on, 0..1
  function mason(x, y, s, w) {                                         // height of ashlar: courses of s units, blocks about w wide
    var j = floor(y / s), o = rnd(j, 1, s) * w, i = floor((x + o) / w), e = (rnd(i, j, 4) - 0.5) * w * 0.45, a = x + o - i * w, b, dy = y - j * s, dx;
    if (a < e * (e > 0 ? 1 : 0)) { i--; a += w; e = (rnd(i, j, 4) - 0.5) * w * 0.45; }
    b = (rnd(i + 1, j, 4) - 0.5) * w * 0.45; b = w + (b > 0 ? b : 0); dx = min(a - (e > 0 ? e : 0), b - a); dy = min(dy, s - dy);
    mb = rnd(i, j, 8); b = min(dx, dy);
    return (b < 0.5 ? -2.4 + b * 3 : 0) + (mb - 0.5) * 1.6 + (nz(x * 5, y * 5 + mb * 99) - 0.5) * 1.6;
  }
  function pointed(x, y, hw, spring, R1) {                            // signed distance to a pointed arch, > 0 inside the opening
    x = abs(x); if (y > spring) return hw - x; y -= spring; var c = R1 - hw; return R1 - sqrt((x + c) * (x + c) + y * y);
  }
  function wallH(x, y) {
    var dx = x - RX, dy = y - RY, r = sqrt(dx * dx + dy * dy), h, d, a, s;
    if (r < RR + 0.3) { h = rose(dx, dy); al = 0.62; return h; }
    if (r < RR + 11.5) {                                               // the splay: rolls and hollows, stepping out toward us
      d = r - RR; a = M.atan2(dy, dx) * 38 / PI + 80; s = abs(a - floor(a) - 0.5); al = 0.95 + (rnd(floor(a), 3, 5) - 0.5) * 0.2;
      if (d < 3) return 3 + d * 1.2 + 3.4 * sqrt(max(0, 1 - (d - 1.5) * (d - 1.5) / 2.25));
      if (d < 4.6) { al *= 0.55; return 5; }
      if (d < 8) { a = M.atan2(dy, dx) * 30 / PI + 80; s = abs(a - floor(a) - 0.5); return 9 + 4 * sqrt(max(0, 1 - (d - 6.3) * (d - 6.3) / 2.9)) + (s < 0.3 ? 1.6 * sqrt(1 - s * s / 0.09) : -1); }    // a ring of beads
      return 12 + 2.6 * sin((d - 8) / 3.5 * PI) - (s > 0.46 ? 2 : 0);
    }
    a = abs(dx); d = pointed(a - 93, y, 11, -92, 17);                  // side lancets
    if (d > 0 && y < -44) { if (abs(a - 93) < 0.9) return 4; return NO; }
    if (d > -5 && y < -41) { al = 0.9; return d > -2 ? 3 + 3 * sin((d + 2) / 2 * PI) : 6 + 2 * sin((-d - 2) / 3 * PI); }
    // below: a blind arcade the whole length of the wall, and a string course over it
    al = 0.86 + (nz(x * 1.2, y * 0.5) - 0.5) * 0.5;
    if (y > -41) { s = (x + 1000) % 15 - 7.5; d = pointed(s, y, 5.2, -33.5, 7.2); if (y > -39.6 && y < 0) { if (d > 0) { al = 0.5; return -9 + min(5, 3 / (d + 0.4)); } if (d > -1.8) return 3 + 2 * sin(-d / 1.8 * PI); } if (y < -39.6) return 6; }
    h = mason(x, y, 8, 17); al *= (0.8 + mb * 0.36) * (1 - 0.3 * smooth(-95, -45, y)); return h;
  }
  function wall() {
    var l = Z.lay(0.4, -152, -28);
    relief(l, -90, -152, 270, -28, wallH, { amb: 0.13, c: [0.55, -0.62, 0.56, 0.3, function (X, Y) { var x = X / 2 - RX, y = Y / 2 - RY, r = sqrt(x * x + y * y); return 0.6 + 1.1 * exp(-max(0, r - RR) / 16) - (r < RR ? 0.35 : 0); }], w: [0, 0.8, 0.5, 0.12, function (X, Y) { var x = X / 2 - RX; return cl(1 - abs(x) / 70) * cl((Y / 2 + 86) / 60); }], ao: 0.08 });
    // stone edges beside bright panes catch the moon
    Z.each(l, function (X, Y, v) {
      if (!v) return; var x = X / 2 - RX, y = Y / 2 - RY, r = sqrt(x * x + y * y), m; if (r > RR + 3) return;
      m = moonlight(x, y); if (m > 0.42 && (!Z.get(l, X + (x > MOONX ? -1 : 1), Y) || !Z.get(l, X, Y + (y > MOONY ? -1 : 1)))) return m > 0.72 ? Q.steel[2] : m > 0.55 ? Q.night[3] : Q.night[2];
    }, (RX - RR - 3) * 2, (RY - RR - 3) * 2, (RX + RR + 3) * 2, (RY + RR + 3) * 2);
    return Z.done(l);
  }

  // ------------------------------------------------------------------------------------------------ the colossus
  function tab(t, y) { var i; if (y <= t[0]) return t[1]; for (i = 2; i < t.length; i += 2) if (y <= t[i]) return mix(t[i - 1], t[i + 1], smooth(0, 1, (y - t[i - 2]) / (t[i] - t[i - 2])) * 0.4 + 0.6 * (y - t[i - 2]) / (t[i] - t[i - 2])); return t[t.length - 1]; }
  var HOOD = [-124, 0.4, -122.5, 3, -119, 6.4, -113, 9.8, -105, 12.4, -96, 13.8, -89, 15.6, -85, 19, -82.5, 24],
    BODY = [-90, 15, -86, 23, -82, 29.5, -76, 33.5, -66, 35.5, -50, 36.5, -26, 39];
  function fold(u, p) { var s = abs((u + 100) % 1 - 0.5) * 2; return M.pow(s, p); }          // ridges with sharp valleys
  var ct = 0, cs = 0;
  function limb(x, y, x0, y0, x1, y1, r0, r1) {                         // a rounded limb; leaves how far along (ct) and across (cs)
    var dx = x1 - x0, dy = y1 - y0, t = cl(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)), r = mix(r0, r1, t), ex = x - x0 - dx * t, ey = y - y0 - dy * t, d = sqrt(ex * ex + ey * ey) / r;
    ct = t; cs = (ex * dy - ey * dx > 0 ? 1 : -1) * d; return d < 1 ? sqrt(1 - d * d) : NO;
  }
  function cowl(x, y, a, s, w) { var d = sqrt(a * a / 7.4 + (y + 97) * (y + 97)); return 30 * sqrt(max(0, 1 - a * a / (w * w))) + 40 + 9 * fold(d * 0.13 + a * 0.012 * s + nz(x * 1.2, y) * 0.16, 0.6); }   // it lies on the shoulders in rings
  // two gauntlets closed over the pommel, one from each side: four bent fingers each, painted by hand
  function hands(l) {
    var h, i, s, y;
    for (h = 0; h < 2; h++) {
      s = h ? 1 : -1; y = h ? -160 : -147;
      Z.line(l, 180 - s * 26, y + 8, 180 - s * 10, y + 4, 13, 14, function (t, u, X, Y) { return tn(COLD, 0.42 - (u * s > 0 ? u * s : 0) * 0.3 + (u * s < -0.5 ? 0.16 : 0) - (abs(t - 0.3) < 0.05 ? 0.25 : 0), X, Y); });
      for (i = 3; i >= 0; i--) {
        var x0 = 180 - s * (11 - i), y0 = y - 1 + i * 4, x1 = 180 + s * (3 - abs(i - 1.2) * 1.2), x2 = 180 + s * (10 - abs(i - 1) * 2);
        Z.line(l, x1, y0 + 1, x2, y0 + 5, 5, 4, Q.night[0]); Z.line(l, x0, y0, x1, y0 + 1, 6, 5, Q.night[0]);
        Z.line(l, x1, y0 + 1, x2, y0 + 5, 3, 2.4, function (t, u, X, Y) { return tn(COLD, 0.5 - t * 0.25 - (u * s > 0 ? 0.18 : -0.06), X, Y); });
        Z.line(l, x0, y0, x1, y0 + 1, 4, 3.4, function (t, u, X, Y) { return tn(COLD, 0.6 + (t > 0.8 ? 0.12 : 0) - t * 0.08 - (u * s > 0.2 ? 0.24 : 0), X, Y); });
      }
    }
  }
  function saintH(x, y) {
    var s = x < 0 ? -1 : 1, a = abs(x), w, n, h = NO, d, u, v, q;
    al = 0.95 + (nz(x * 2 + 70, y * 0.7) - 0.5) * 0.18;
    if (a < 11 - abs(y + 75) * 0.4 && y > -83 && y < -68) { al = 0.5; return 60; }
    if (y > -69.5 && y < -64 && a < 15.5) { d = abs(y + 66.8) - (a > 12 ? 1 : 0); if (d < 1.7) { al = 1.2; return 66 + 5 * sqrt(max(0, 1 - d * d / 2.9)); } }
    if (y > -66 && a < 5) { al = 1.25; return a < 1.1 ? 52 : 62 - a * 3; }
    if (y > -72 && a < 7) { al = 0.35; return 22; }                     // the dark behind the blade
    if (y < -82.5) {                                                   // the hood
      w = tab(HOOD, y); if (a < w) {
        n = a / w; q = (y + 100) / (y < -100 ? 14 : 12.5); d = sqrt(a * a / (y < -100 ? 58 * max(0.2, 1 - q * q * 0.4) : 58) + q * q);
        if (d < 1) { al = 0; return d > 0.93 ? 24 : 2; }                // the face: nothing
        h = 34 * sqrt(1 - n * n) + 26; h += 9 * exp(-(d - 1.08) * (d - 1.08) / 0.01);
        h += 6 * fold(d * 2.2 + s * 0.12 + nz(x + 20, y) * 0.3, 0.6) * smooth(1.18, 1.5, d); return y < -90 ? h : mix(h, cowl(x, y, a, s, tab(BODY, y)), smooth(-90, -82.5, y));
      }
    }
    w = tab(BODY, y) + 0.8 * sin(y * 0.23 + s);
    if (y > -92 && y < -71) { d = sqrt(a * a / 7.4 + (y + 97) * (y + 97)); if (a < w && d < 22 + 1.4 * sin(a * 0.35 + s)) return cowl(x, y, a, s, w); }
    if (a > w || y < -90) return NO;
    n = a / w;
    // the forearm comes in from the elbow to the hands, over a sleeve that hangs open below it
    u = limb(a, y, 33, -60, 8, -74, 9, 5.2); if (u !== NO) { al = 1.05; return 46 + 18 * u + 5 * fold(ct * 2.7 + cs * 0.35 + s * 0.13, 0.6); }
    q = -38 - (a - 10) * (a - 10) * 0.03 - (a < 14 ? (14 - a) * 3.2 : 0); if (a > 8 && a < 33 && y > -72 && y < q) { al *= 0.92; return 34 + 9 * fold((a - 33) / (y + 92) * 3.1 + s * 0.2, 0.62) - (q - y < 1.2 ? 4 : 0); }
    u = limb(a, y, 26, -80, 34, -58, 10, 10); if (u !== NO) return 26 + 20 * u + 6 * fold(cs * 0.9 - ct * 0.9 + s * 0.2, 0.62);
    // the mantle falls in a few heavy folds
    if (a < 33 && y > -72 && y - q < 7) al *= 0.35 + max(0, y - q) * 0.09;
    return 30 * sqrt(1 - n * n) + 9 * fold(x * 0.085 + nz(x * 0.5, y * 0.25 + 60) * 0.5 + s * 0.2, 0.55);
  }
  function saint() {
    var l = Z.lay(0.5, -126, -24, 48, 132), i, x, y;
    relief(l, 48, -126, 132, -24, function (x, y) { return saintH(x - 90, y); }, { amb: 0.04, c: [0.62, -0.72, 0.16, 0.5, function (X, Y) { return 0.6 + 0.5 * smooth(-56, -120, Y / 2); }], w: [0.05, 0.86, 0.3, 0.55, function (X, Y) { return smooth(-112, -46, Y / 2) * cl(1.15 - abs(X / 2 - 90) / 46); }], ao: 0.07 });
    // the window behind him cuts his outline out
    Z.rim(l, 1, 0, function (v, X, Y) { return Y < -165 ? Q.steel[3] : Y < -128 ? Q.steel[2] : Q.steel[1]; }); Z.rim(l, -1, 0, function (v, X, Y) { return Y < -190 ? Q.steel[2] : Y < -130 ? Q.night[3] : v; });
    Z.rim(l, 0, -1, function (v, X, Y) { return Y < -218 ? v : Y < -150 && X > 180 ? Q.steel[3] : Q.steel[2]; });
    hands(l);
    // an old crack over the shoulder
    x = 226; y = -164; for (i = 0; i < 40; i++) { Z.set(l, x, y, Q.night[0]); if (i % 3 === 0) Z.set(l, x + 1, y, Q.stone[3]); y++; x += rnd(i, 1, 6) < 0.42 ? -1 : rnd(i, 1, 6) > 0.75 ? 1 : 0; }
    return Z.done(l);
  }

  // ------------------------------------------------------------------------------------------------ piers and arches, parallax 0.6
  var PIER = [-228, -148, -68, 68, 148, 228], SP = -90;
  var SHAFT = [0, 5.4, 11, 7.6, 3.2, 7, 12.2, 2.4, 3.5];                 // offset, radius, how far it stands out
  function pierH(u, y) {
    var a = abs(u), k, h = NO, d, r, e = 0;
    if (y > -32) e = smooth(-32, -22, y) * 2.4 + (y > -26 ? 1.4 : 0); if (y < SP + 8) e += (1 - smooth(SP - 1, SP + 8, y)) * 3.6 * (y > SP - 3 ? 1 : 0.5);
    if (a > 14.5 + e) return NO; h = a < 14 + e ? -2 : -4;
    if (y > -24) { al = 0.9; return 12 - (a > 13 + e ? 4 : 0) + (y > -23.2 ? 1 : 0); }
    for (k = 0; k < 9; k += 3) { r = SHAFT[k + 1] + e * 0.5; d = (a - SHAFT[k]) / r; if (d * d < 1) h = max(h, SHAFT[k + 2] + r * 1.7 * sqrt(1 - d * d)); }
    al = 0.9 + (nz(u * 2 + 11, y * 0.6) - 0.5) * 0.55;
    if (y > SP - 3 && y < SP + 8) h += y < SP - 0.4 ? 5 : 2.6 * abs(sin(u * 0.62 + (y - SP) * 0.05)) * smooth(SP + 8, SP + 1, y) + 1.6 * sin((y - SP) * 1.4);   // leaves under the slab
    else if (abs(y + 57) < 1.8) h += 2.6 * sqrt(1 - (y + 57) * (y + 57) / 3.3); else if ((y + 400) % 13 < 0.5) h -= 1.4;
    return h;
  }
  function rolls(d) { return d < 2.6 ? 6 + 4 * sqrt(1 - M.pow(d / 1.3 - 1, 2)) : d < 4 ? 2 : d < 8 ? 9 + 6 * sqrt(1 - M.pow((d - 6) / 2, 2)) : d < 9.2 ? 5 : 13 + 3 * sqrt(max(0, 1 - M.pow((d - 11) / 1.9, 2))); }
  function archH(x, y) {
    var u = x - 90, a = abs(u), d, e, k, i, h;
    if (y > SP) return NO;
    d = pointed(u, y, 56, SP, 98); if (d > 0) return NO; e = pointed(a - 108, y, 27, SP, 45); if (e > 0) return NO; k = pointed(a - 188, y, 27, SP, 45); if (k > 0) return NO;
    d = min(-d, -e, -k); al = 0.9 + (nz(x * 1.7, y * 1.7) - 0.5) * 0.4;
    if (d < 12.6) { i = M.atan2(y - SP, a < 68 ? a + 42 : a - 108) * 22; if (abs(i - M.round(i)) < 0.05) al *= 0.7; return rolls(d); }
    for (i = 0; i < 6; i++) if (abs(x - 90 - PIER[i]) < 6) { h = pierH(u - PIER[i], -60); if (h > 4) return h + 3; }    // the shafts go on up, out of sight
    h = mason(x, y, 9, 19); al = 0.62 + mb * 0.2; return h - 2;
  }
  function piers() {
    var l = Z.lay(0.6, -152, -18), i, q;
    q = { amb: 0.1, c: [0, -0.3, 0.55, 0.3, function (X, Y) { return 0.75 + 0.35 * smooth(-60, -140, Y / 2); }], w: [0, 0.45, 0.4, 0.42, null], ao: 0.045 };
    relief(l, -30, -152, 210, SP, archH, { amb: 0.1, c: [0, 0.8, 0.45, 0.32, function (X) { return cl(1.25 - abs(X / 2 - 90) / 170); }], w: null, ao: 0.05 });
    relief(l, -95, -152, -30, SP, archH, { amb: 0.08, c: [0, 0.8, 0.45, 0.24], w: null, ao: 0.05 }); relief(l, 210, -152, 275, SP, archH, { amb: 0.08, c: [0, 0.8, 0.45, 0.24], w: null, ao: 0.05 });
    for (i = 0; i < 6; i++) (function (c) {
      q.c = [c < 90 ? 0.8 : -0.8, -0.2, 0.42, 0.42, function (X, Y) { return 0.55 + 0.5 * smooth(-40, -120, Y / 2); }]; q.w = [c < 90 ? 0.75 : -0.75, 0.35, 0.3, 0.44, function (X, Y) { return cl(1 - abs(Y / 2 + 34) / 52) * (abs(c - 90) < 70 ? 1 : 0.6); }];
      relief(l, c - 20, SP - 3.5, c + 20, -19, function (x, y) { return pierH(x - c, y); }, q);
    })(90 + PIER[i]);
    return Z.done(l);
  }

  // ------------------------------------------------------------------------------------------------ the floor
  function plane(X, Y) { var s = 1 + Y / 2 / EYE; pu = (X / 2 - 90) / s; pv = EYE / s; ps = s; }
  var pu = 0, pv = 0, ps = 0;
  function floorL() {
    var l = Z.floorLay(EYE, -30, 46);
    Z.each(l, function (X, Y) {
      plane(X, Y); var row = floor(pv / 11), w = 19, o = (row & 1) * 0.5 * w, i = floor((pu + o) / w), a = pu + o - i * w, b = pv - row * 11, tu = 0.5 / ps, tv = 0.5 / ps / ps, r = rnd(i, row, 21), v, n, m, e;
      n = nz(pu * 3 + r * 80, pv * 3 + r * 50); m = nz(pu * 9, pv * 2 + 100);
      v = 0.33 + (r - 0.5) * 0.12 + (n - 0.5) * 0.13 + (m - 0.5) * 0.05; e = min(a, w - a);
      if (b < tv * 1.5 || a < tu * 1.4) return Q.night[0];                       // the joint
      if (b > 11 - tv * 1.6) v += 0.13; else if (b < tv * 3.2) v -= 0.08; if (e < tu * 3) v += a < e + 0.01 ? 0.05 : -0.05;
      if (e < 2.4 && min(b, 11 - b) < 2.4 - e * 0.8 && r > 0.72) v -= 0.12;       // a chipped corner
      v *= 0.62 + 0.5 * exp(-pu * pu / 9000); v -= smooth(12, 46, Y / 2) * 0.16;
      return tn(COLD, v, X, Y);
    });
    return Z.done(l);
  }
  var CARP = [Q.cloth[0], Q.cloth[0], Q.cloth[1], Q.cloth[1], Q.cloth[2], Q.cloth[2], Q.cloth[3]];
  function carpetTone(u, v, f, X, Y) {                                 // u -1..1 across, v along in units
    var a = abs(u), n = nz(u * 30 + 60, v * 2.2), m = nz(u * 60, v * 7 + 90), t = 0.5 + (n - 0.5) * 0.24 + f, w = nz(u * 22 + 30, v * 1.6 + 130);
    if (a > 0.955) return tn(CARP, t - 0.35, X, Y);
    if (a > 0.8 && a < 0.89) { if (m > 0.62) return tn(CARP, t - 0.2, X, Y); return tn(Q.gold, 0.32 + f * 0.8 + (n - 0.5) * 0.3, X, Y); }
    if (a > 0.72 && a < 0.745) return Q.gold[1];
    if (a < 0.62) { v = abs((v * 0.075 + 20) % 1 - 0.5) * 2; if (abs(a * 1.5 + v - 0.92) < 0.07) return m > 0.5 ? tn(CARP, t - 0.3, X, Y) : Q.gold[1]; }
    t -= a * 0.08; if (a < 0.6) t -= smooth(0.5, 0.9, w) * 0.14;                                              // worn dark where he walked
    return tn(CARP, t, X, Y);
  }
  function runner() {
    var l = Z.floorLay(EYE, -19, 46); l.img = null; l = { p: l.p, depth: EYE, ox: 50 * 2, oy: -38, w: 160, h: 130, img: R.Pix.make(160, 130) };
    Z.each(l, function (X, Y) {
      plane(X, Y); var u = (pu + 0.35 * sin(pv * 0.31) + 0.2 * sin(pv * 0.9)) / 14.5, f; if (abs(u) > 1) return;
      f = 0.13 * sin(pv * 0.55 + sin(u * 2 + pv * 0.11) * 1.6) * smooth(0.35, 0.7, nz(pv * 3, 40)) - smooth(14, 46, Y / 2) * 0.16;
      return carpetTone(u, pv, f, X, Y);
    });
    Z.rim(l, 1, 0, Q.night[0]);
    return Z.done(l);
  }
  // the rose, lying on the flags in light: moonlight has carried it down through the dust; his hood stands in it
  var PU = -41, PV = 40.5, PW = 27, PH = 13.5;
  function patch(red) {
    var w = 170, h = 100, ox = -30, oy = -14;                             // fine pixels / units
    return { ox: ox, oy: oy, w: w * 2, h: h, cv: soft(w * 2, h, function (x, y) {
      plane(x + ox * 2, y + oy * 2); var a, b, i, j, r = 0, g = 0, bl = 0, n = 0, c, X, Y, d, s;
      a = (pu - PU + (pv - PV) * 0.55) / PW; b = (pv - PV) / PH; if (a * a + b * b > 1.15) return;
      for (j = -1; j < 2; j++) for (i = -1; i < 2; i++) { X = (a + i * 0.021) * RR; Y = -(b + j * 0.03) * RR; n++; if (X * X + Y * Y > RR * RR || (abs(X + 4) < tab(HOOD, Y - 98) && Y > -26) || (Y > 15 && abs(X + 4) < 33)) continue; s = rose(X, Y); if (s !== NO || gc === 9) continue; c = GLASS[red && gc === 0 ? 1 : gc]; d = R.Pal.rgb[c[gc === 3 ? 3 : 4]]; s = 0.55 + 0.6 * moonlight(X, Y); r += d[0] * s; g += d[1] * s; bl += d[2] * s; }
      if (!r && !bl) return; s = 1 / n / 255; s *= 1.35; cr = min(1, r * s); cg = min(1, g * s); cb = min(1, bl * s); ca = 1 * (0.85 + 0.5 * (nz(pu * 3, pv * 3) - 0.5));
      if (red) { cr *= 1.25; cg *= 0.55; cb *= 0.5; }
    }) };
  }
  // the beam itself: the window drawn out into the air. One pixel a unit, drawn smooth
  function beam(red, seed, front) {
    var w = 190, h = 150, k, prof = new Float32Array(101), n = R.Pal.rgb[red ? Q.cloth[4] : Q.night[5]], i, j, s;
    for (i = 0; i <= 100; i++) { s = 0; for (j = -20; j <= 20; j++) { k = rose((i - 50) / 50 * RR, j / 20 * RR); if (k === NO && gc !== 9) s += moonlight((i - 50) / 50 * RR, j / 20 * RR); } prof[i] = s / 18; }
    return { ox: -52, oy: -136, w: w, h: h, cv: soft(w, h, function (x, y) {
      x += -52; y += -136; var f = (y - RY) / 116, c = 90 - 54 * f, hw = 41 - 8 * f, u, a, i, m; if (f < -0.32) return;
      u = (x - c) / hw; if (abs(u) > 1.1) return; i = (cl(u * 0.5 + 0.5)) * 100; m = floor(i); a = mix(prof[m], prof[min(100, m + 1)], i - m);
      a = 0.25 + a * 0.75; m = 0.6 * nz(u * 34 + seed * 60 + f * 3, seed * 31 + f * 5) + 0.4 * nz(u * 90 + seed * 20, seed * 77); a *= front ? (0.34 + 0.95 * smooth(0.46, 0.6, m)) : 0.45 + 0.9 * smooth(0.25, 0.75, m);
      a *= smooth(1.02, 0.86, abs(u)) * smooth(front ? -0.05 : -0.32, front ? 0.3 : 0.1, f) * (1 - 0.5 * smooth(0.3, 1, f)) * smooth(1.18, 0.96, f);
      if (front && y < -84) { i = (y + 100) / 14; m = sqrt((x - 90) * (x - 90) / 70 + i * i); a *= smooth(0.8, 1.35, m); }                  // none of it reaches the face
      cr = n[0] / (red ? 255 : 290); cg = n[1] / 235; cb = n[2] / 190; ca = cl(a * (front ? (0.7 - 0.42 * smooth(-0.1, 0.8, u)) * 1.15 : 0.8));
    }) };
  }

  // ------------------------------------------------------------------------------------------------ altar, steps, candles, parallax 0.654
  var CAN = [];                                                        // x, y of the wick, size 0..2, layer parallax, seed, fall k, foot row
  function candle(l, x, base, h, w, p, dim) {                          // units; w = fine pixels
    var X = M.round(x * 2), B = M.round(base * 2), T = M.round((base - h) * 2), i, y, u, t, r, a = -(w >> 1), run = rnd(X, B, 4), s, d = abs(x - 90);
    for (y = T; y <= B; y++) for (i = 0; i < w; i++) {
      u = (i + 0.5) / w * 2 - 1; t = (y - T) / max(1, B - T); s = (y - T) / 2;
      r = (dim ? 0.62 : 0.86) - 0.5 * smooth(0, 9, s) - 0.16 * t - abs(u) * 0.22 - (u > 0 ? 0.08 : 0);
      if (y === T && (i === 0 || i === w - 1) && w > 3) continue;
      Z.set(l, X + a + i, y, tn(s < 3.5 ? [Q.gold[1], Q.wood[3], Q.wood[4], Q.wood[5], Q.gold[3], Q.gold[4]] : [Q.bone[0], Q.wood[2], Q.wood[3], Q.wood[4], Q.bone[3], Q.bone[4]], r, X + i, y));
    }
    // wax that ran: a bead on one flank, a skirt at the foot
    for (i = 0; i < 2; i++) { t = i ? X + a - 1 : X + a + w; s = floor((0.2 + 0.75 * rnd(X, i, 9)) * (B - T)); if (rnd(X, i, 2) < 0.3 || h < 4) continue; for (y = T + 1; y < T + s; y++) Z.set(l, t, y, y > T + s - 3 ? Q.wood[5] : Q.wood[3 + (y < T + 5 ? 1 : 0)]); if (w > 4) Z.set(l, t + (i ? -1 : 1), T + s - 2, Q.wood[4]); }
    for (i = -1; i < w + 1; i++) Z.set(l, X + a + i, B, Q.wood[3]); for (i = -2 - (run * 3 | 0); i < w + 2; i++) if (rnd(i, X, 3) > 0.2) Z.set(l, X + a + i, B + 1, Q.wood[2]);
    Z.set(l, X, T - 1, Q.stone[0]);
    CAN.push({ x: X / 2 + (w & 1 ? 0.25 : 0), y: (T - 1) / 2, s: dim ? (w > 5 ? 4 : 3) : w > 5 ? 2 : w > 3 ? 1 : 0, p: p, r: rnd(X, B, 7), k: d < 16 ? 1.2 : 1.12 - d / 78 * 0.95 + (rnd(X, B, 5) - 0.5) * 0.3, b: base });
  }
  function altarH(x, y) {
    var a = abs(x - 90), h, d, s;
    if (y < -49.4) return NO; al = 0.95 + (nz(x * 3, y * 3) - 0.5) * 0.35;
    if (y < -48) { al = 1.35; return a < 27 - (y + 48) * -0.6 ? 20 : NO; }                                   // the slab: top, edge, hollow
    if (y < -45) return a < 27.4 ? 22 + (y < -47.4 ? 1 : 0) - (y > -46 ? (y + 46) * 5 : 0) : NO;
    if (y < -28.8) { if (a > 24.5) return NO; s = (a - 12) % 6.4 - 3.2; if (a < 12) return 10; if (y < -43.6 || y > -30.6 || a > 24) return 14; d = pointed(s, y, 2.3, -40, 3.2); return d > 0 ? (al = 0.6, 5) : 13 + max(0, 1.4 + d) * 2; }
    if (y < -27.4) { al = 1.3; return a < 50 - (y + 28) ? 20 : NO; } if (y < -23.4) return a < 51.5 ? 22 + (y < -26.6 ? 1.6 : 0) - (abs((x + 200) % 17 - 8) < 0.25 ? 2 : 0) + (nz(x * 5, y * 5) - 0.5) * 2 : NO;
    if (y < -22) { al = 1.3; return a < 61.5 - (y + 22) ? 26 : NO; } return a < 63 ? 28 + (y < -21.2 ? 1.6 : 0) - (abs((x + 200) % 21 - 8) < 0.25 ? 2 : 0) + (nz(x * 5, y * 5 + 50) - 0.5) * 2 : NO;
  }
  function altar() {
    var l = Z.lay(0.654, -84, -16, 14, 166), i, k, s, x, c;
    relief(l, 26, -50, 154, -18, altarH, { amb: 0.13, c: [0, -0.8, 0.35, 0.3], w: [0, -0.62, 0.42, 0.3, function (X) { return cl(1.2 - abs(X / 2 - 90) / 52); }], ao: 0.06 });
    // the frontal, and the runner climbing the steps
    Z.each(l, function (X, Y) {
      var x = X / 2 - 90, y = Y / 2, a = abs(x), f, d; if (a > 11 || y < -49) return;
      if (y < -29) { if (y > -31) return (X & 1) && y > -30.6 ? undefined : y < -30.6 ? Q.gold[2] : Q.gold[1]; f = y < -48 ? 0.02 : 0.06 * sin(x * 1.5 + 0.4) - 0.1 + (y > -45.6 && y < -44.8 ? -0.2 : 0);
        if (a > 10.3) return tn(CARP, 0.1, X, Y); if (y < -45.8 && y > -48) return tn(CARP, 0.34, X, Y); d = sqrt(a * a + (y + 39.6) * (y + 39.6)); if (abs(d - 4.4) < 0.36 || (a < 0.6 && y > -43 && y < -33.4) || (abs(y + 41) < 0.5 && a < 2.4) || (a > 8.6 && a < 9.2)) return tn(Q.gold, 0.26 + f + (nz(X * 5, Y * 5) - 0.5) * 0.3, X, Y); return tn(CARP, 0.17 + f * 2 + (nz(X * 2, Y) - 0.5) * 0.3 + (d < 4.4 ? -0.12 : 0), X, Y); }
      if (a > 9.4) return; f = -0.12 + (y < -27.4 || (y > -23.4 && y < -22)) * 0.16; f += y < -27.4 || (y > -23.4 && y < -22) ? 0 : y < -23.4 ? -0.02 - (y + 27.4) * 0.05 : -0.02 - (y + 22) * 0.05; return carpetTone(x / 9.4, y * 3, f, X, Y);
    });
    // back row first
    for (s = -1; s < 2; s += 2) {
      [[12, 6, 4], [15, 11, 5], [18, 7.5, 4], [21, 17, 6], [25, 11, 5]].forEach(function (c, i) { candle(l, 90 + s * (c[0] + (s > 0 ? 0.6 : 0)), -48.2, c[1] + (s > 0 ? (i & 1 ? -2.5 : 2) : 0), c[2], 0.654); });
      // a drift of them down the steps, high against the altar, a few strays beyond; never a row at the height of a face
      for (k = 0; k < 3; k++) for (i = 0; i < 7; i++) {
        x = i > 4 ? 48 + i * 2.6 - k * 2 + rnd(i, k, 41 + s) * 5 : (k === 0 ? 27.5 : k === 1 ? 17 : 21) + i * (k === 0 ? 2.7 : 3.9) + (rnd(i, k, 31 + s) - 0.5) * 2.4; if (i === 4 || k === 0 && i > 3 || i > 4 && rnd(i, k, 3 + s) < 0.4) continue;
        if (k && (i + k + (s > 0 ? 1 : 0)) % 3 === 0) continue; c = i > 4 ? 0 : exp(-(x - 27) * (x - 27) / 60); candle(l, 90 + s * x, k === 0 ? -28 : k === 1 ? -22.4 : -17.2, (k === 0 ? 3 + 11 * c : k === 1 ? 2 + 4 * c : 1.6 + 2 * c) * (0.72 + 0.6 * rnd(i, k, 8 + s)), rnd(i, k, 6 + s) > 0.66 && i < 5 ? 6 : rnd(i, k, 6 + s) > 0.3 ? 5 : 3, 0.654, true);
      }
    }
    return Z.done(l);
  }
  // wrought-iron stands to either side, and low racks in the side bays, parallax 0.7
  function hearse() {
    var l = Z.lay(0.7, -92, -14, -70, 250), T = [-165, -66, 66, 165], i, j, x, y, s, n;
    for (i = 0; i < 4; i++) {
      x = (90 + T[i]) * 2; n = i === 0 || i === 3 ? 3 : 4;
      Z.line(l, x, -150, x, -34, 3, 3, function (t, u) { return tn(IRON, 0.5 - u * 0.4, x + u * 3, t * 200); });
      for (j = 0; j < 4; j++) Z.disc(l, x, -146 + j * 34, 3, tn(IRON, 0.62, j, 3), 2);
      for (s = -1; s < 2; s += 2) { Z.line(l, x, -46, x + s * 13, -31, 3, 2, Q.stone[1]); Z.disc(l, x + s * 14, -30, 2, Q.stone[2]); }
      for (j = 0; j < 2; j++) {                                          // two crowns
        y = j ? -122 : -146; s = (j ? 13 : 9) * 2 * (n === 3 ? 0.85 : 1);
        Z.each(l, function (X, Y) { var u = (X - x) / s, d = (Y - y) / (s * 0.17), r = u * u + d * d; if (r < 1 && r > 0.72) return tn(IRON, d > 0 ? 0.66 : 0.34, X, Y); }, x - s, y - s, x + s + 1, y + s);
        for (var q = 0; q < (j ? 6 : 4); q++) { var a = (q + 0.5) / (j ? 6 : 4) * PI, u = cos(a) * s * 0.94; candle(l, (x + u) / 2, (y + sin(a) * s * 0.17 * (q & 1 ? 1 : -1)) / 2, 4.5 + 4 * rnd(q, i, 5 + j), 4, 0.7); }
      }
    }
    return Z.done(l);
  }
  // the tombs of the side bays: a chest with a sleeper on it, parallax 0.62
  function tombs() {
    var l = Z.lay(0.62, -60, -18, -60, 240), s, i;
    function tombH(u, y) {
      var a = abs(u), d, h; al = 0.95 + (nz(u * 3 + 9, y * 3) - 0.5) * 0.4;
      if (y > -21.4) return a < 25 ? 16 : NO; if (y > -33) { if (a > 23) return NO; if (y > -22.6 || y < -31.6) return 13; d = pointed((u + 100) % 5.6 - 2.8, y, 2, -28.6, 2.8); return d > 0 ? (al = 0.55, 4) : 11 + max(0, 1.2 + d) * 2; }
      if (y > -35.4) { al = 1.25; return a < 24.5 ? 17 : NO; }
      h = NO; d = (u + 15.5) / 3; i = (y + 39.4) / 2.7; if (d * d + i * i < 1) return 14 + 9 * sqrt(1 - d * d - i * i);                     // helmet, pillow, body, feet
      if (abs(u + 16) < 6 && y > -37.4) return 12; if (u > -12.5 && u < 19) { d = 3.4 - 0.8 * smooth(0, 16, u) + (u > 16 ? 2.4 : 0) + (abs(u + 4) < 2.4 ? (2.4 - abs(u + 4)) * 1.1 : 0); if (y > -35.4 - d) return 10 + 8 * sqrt(cl((y + 35.4 + d) / d)) + 2.4 * fold((u * 0.2 + (y + 36) * 0.12), 0.7); }
      return h;
    }
    for (s = -1; s < 2; s += 2) (function (c, s) {
      relief(l, c - 26, -46, c + 26, -19, function (x, y) { return tombH((x - c) * s, y); }, { amb: 0.17, c: [0.3 * s, -0.8, 0.35, 0.5], w: [-0.55 * s, -0.4, 0.4, 0.44, function (X) { return cl(1.1 - abs(X / 2 - c - 24 * s) / 40); }], ao: 0.06 });
      candle(l, c + s * 21, -35.4, 9, 6, 0.62); candle(l, c + s * 24, -35.2, 5, 5, 0.62); candle(l, c + s * 28, -19.4, 8, 5, 0.62); candle(l, c + s * 31, -19, 4.5, 6, 0.62); candle(l, c + s * 26, -18.8, 3, 5, 0.62); candle(l, c - s * 22, -35.3, 6, 5, 0.62);
    })(90 + s * 108, s);
    return Z.done(l);
  }
  // flames: 5 leans x 6 moments x 3 sizes, 16 x 24 fine pixels each
  var FW = 16, FH = 24;
  function flames() {
    var im = R.Pix.make(FW * 30, FH * 5), s, q, k, x, y, t, w, h, c, u, W;
    for (s = 0; s < 5; s++) for (q = 0; q < 5; q++) for (k = 0; k < 6; k++) {
      h = [8, 11.5, 15, 7, 9][s] * (0.88 + 0.16 * sin(k * 2.2)); W = [1.7, 2.25, 2.9, 1.5, 1.9][s];
      for (y = 0; y < h; y++) for (x = 0; x < FW; x++) {
        t = y / h; c = FW / 2 + (q - 2) * 2.1 * t * t + 0.75 * sin(k * 1.05 + t * 4) * t; w = W * M.pow(sin(PI * M.pow(1 - t * 0.98, 1.7) * 0.93 + 0.12), 0.8) * (1 - t * 0.25); u = abs(x - c) / max(0.3, w); if (u > 1.12) continue;
        im.d[(s * FH + FH - 1 - y) * im.w + (q * 6 + k) * FW + x] = s > 2 ? (t < 0.12 ? Q.night[3] : u > 0.78 || t > 0.8 ? Q.ember[2] : u > 0.45 || t > 0.5 ? Q.ember[3] : Q.gold[4]) : t < 0.1 ? Q.night[4] : u > 0.78 || t > 0.86 ? Q.ember[3] : u > 0.5 || t > 0.62 ? Q.gold[4] : t < 0.2 ? Q.ember[4] : Q.gold[5];
      }
    }
    return R.Pix.toCanvas(im);
  }

  // ------------------------------------------------------------------------------------------------ hanging things
  function chain(l, x, y0, y1, c) { for (var y = y0, i = 0; y < y1; y += 5, i++) { if (i & 1) { Z.box(l, x, y, 1, 6, c[2]); } else { Z.box(l, x - 1, y, 1, 5, c[1]); Z.box(l, x + 1, y, 1, 5, c[3]); Z.set(l, x, y - 1, c[2]); Z.set(l, x, y + 5, c[2]); } } }
  function censer() {                                                  // drawn hanging straight down from 0, 0
    var l = { p: 0, ox: -20, oy: 0, w: 40, h: 190, img: R.Pix.make(40, 190) }, i;
    chain(l, 0, 0, 128, IRON);
    for (i = -1; i < 2; i++) Z.line(l, 0, 130, i * 10, 152, 1, 1, i ? IRON[3] : IRON[4]);
    relief(l, -9, 62, 9, 95, function (x, y) {
      var w = y < 75 ? (y < 64 ? 0.8 : 1 + (y - 64) * 0.42) : y < 78 ? 6.6 : y < 88 ? 6.2 * sqrt(max(0, 1 - M.pow((y - 78) / 10, 2))) : y < 90.5 ? 2.6 : 0, a = abs(x); if (a > w) return NO;
      al = 1; if (y > 66 && y < 74.5 && abs((x * 0.42 + 9.5) % 1 - 0.5) < 0.2 && (y | 0) & 1) al = 0.25; return 11 * sqrt(1 - a * a / (w * w)) + (y > 75 && y < 78 ? 3 : 0) + (y > 78 ? 1.4 * abs(sin(x * 1.6)) : 0);
    }, { amb: 0.16, c: [0.6, -0.55, 0.4, 0.4], w: [-0.5, 0.7, 0.4, 0.6], ao: 0.06, ramp: Q.bronze, warm: [Q.bronze[0], Q.gold[0], Q.gold[1], Q.gold[2], Q.gold[3], Q.gold[4]] });
    return Z.done(l);
  }
  function banner(l, x, w, y0, y1, dark) {                              // cloth with a swallow tail; units
    Z.each(l, function (X, Y) {
      var u = (X / 2 - x) / w, y = Y / 2, t = (y - y0) / (y1 - y0), a = abs(u), v, q, f; if (a > 1 || y < y0 || y > y1 - (1 - a) * w * 0.9) return;
      f = 0.17 * sin(u * 7 + 0.6 + t * 1.2) + 0.08 * sin(u * 15 + t * 3); v = 0.55 + f - t * 0.12 - dark + (nz(X * 2, Y) - 0.5) * 0.2;
      if (a > 0.94) return tn(CARP, v - 0.3, X, Y); if (a > 0.8 && a < 0.87 || (y1 - (1 - a) * w * 0.9 - y) < 1.4) return tn(Q.gold, 0.36 + f - dark * 0.6, X, Y);
      q = sqrt(u * u * w * w + (y - y0 - (y1 - y0) * 0.44) * (y - y0 - (y1 - y0) * 0.44)) / w; if (abs(q - 0.52) < 0.05 || (q < 0.52 && min(a * w, abs(y - y0 - (y1 - y0) * 0.44)) < 0.055 * w) || q < 0.13) return tn(Q.gold, 0.4 + f - dark * 0.6, X, Y);
      return tn(CARP, v, X, Y);
    });
  }
  function banners() { var l = { p: 0.63, ox: 0, oy: -300, w: 44, h: 170, img: R.Pix.make(44, 170) }; banner(l, 11, 8.5, -150, -76, 0.2); Z.box(l, 1, -300, 42, 2, Q.gold[1]); return Z.done(l); }

  // ------------------------------------------------------------------------------------------------ near things, out of focus
  function near() {
    var a = {}, l, i;
    l = { p: 1.45, ox: 0, oy: -304, w: 104, h: 160, img: R.Pix.make(104, 160) }; banner(l, 26, 17, -152, -86, 0.26); a.ban = small(l, 5);
    l = { p: 1.5, ox: 0, oy: -304, w: 88, h: 400, img: R.Pix.make(88, 400) };
    relief(l, 0, -152, 44, 48, function (x, y) { var u = x - 22, q, k, h = -2; q = abs(u); if (q > 18) return NO; for (k = 0; k < 9; k += 3) { h = max(h, q < 99 && M.pow((q - SHAFT[k] * 1.2) / SHAFT[k + 1] / 1.2, 2) < 1 ? SHAFT[k + 2] + 16 * sqrt(1 - M.pow((q - SHAFT[k] * 1.2) / SHAFT[k + 1] / 1.2, 2)) : -2); } return h; }, { amb: 0.05, c: [0.8, 0, 0.2, 0.22], w: [-0.8, 0, 0.1, 0.2], ao: 0.04 });
    a.pil = small(l, 7);
    l = { p: 1.6, ox: 0, oy: 0, w: 120, h: 90, img: R.Pix.make(120, 90) };
    [[14, 13, 12], [24, 5, 14], [33, 15, 10], [43, 9, 13]].forEach(function (c) { Z.each(l, function (X, Y) { var u = (X / 2 - c[0]) / (c[2] / 2.6); if (abs(u) < 1 && Y / 2 > c[1] + abs(u) * 0.6) return tn([Q.night[0], Q.stone[0], Q.stone[1], Q.wood[1], Q.gold[1], Q.gold[2]], 0.95 - (Y / 2 - c[1]) * 0.075 - abs(u) * 0.2, X, Y); }); });
    Z.each(l, function (X, Y) { var u = (X / 2 - 29) / 28, d = (Y / 2 - 29) / 4.5; if (u * u + d * d < 1 || (abs(u) < 0.1 && Y / 2 > 29) || (Y / 2 > 29 && Y / 2 < 38 && abs(u) < 1 - (Y / 2 - 29) * 0.09)) return u * u + d * d < 0.8 && d < 0 ? undefined : Q.stone[0]; });
    a.bowl = small(l, 4);
    a.orb = glow([1, 0.72, 0.34], 32, 1.5); a.dust = glow([0.62, 0.76, 0.95], 16, 1); for (i = 0; i < 1; i++) a.cold = glow([0.5, 0.68, 0.95], 32, 1);
    return a;
  }
  function glow(c, n, p) { return soft(n, n, function (x, y) { var d = sqrt((x - n / 2 + 0.5) * (x - n / 2 + 0.5) + (y - n / 2 + 0.5) * (y - n / 2 + 0.5)) / (n / 2); if (d >= 1) return; cr = c[0]; cg = c[1]; cb = c[2]; ca = M.pow(1 - d, 2 * p); }); }

  // ------------------------------------------------------------------------------------------------ ruin
  function cracks() {                                                  // on the wall, growing up from the floor; drawn from the bottom to a height
    var l = Z.lay(0.4, -150, -28, 0, 180), i;
    function go(x, y, dx, n, w, s) {
      for (var i = 0; i < n; i++) {
        var W = max(1, M.round(w * (1 - i / n))), e; for (e = 0; e < W; e++) Z.set(l, x + e, y, Q.night[0]); Z.set(l, x + W, y, Q.steel[2]);
        y--; x += dx + (rnd(i, s, 1) - 0.5) * 2.6; if (i % 19 === 9) { dx = (rnd(i, s, 2) - 0.5) * 1.4; if (w > 1.5 && n - i > 24) go(x, y, dx > 0 ? -1.1 : 1.1, floor((n - i) * 0.5), w * 0.55, s * 7 + i); }
      }
    }
    go(60, -58, 0.2, 150, 4, 3); go(296, -58, -0.3, 170, 4, 5); go(96, -60, 0.3, 70, 3, 8); go(262, -60, -0.1, 60, 3, 12); for (i = 0; i < 1; i++) go(20, -60, 0.2, 120, 3, 21);
    return Z.done(l);
  }

  // ================================================================================================ build and draw
  function* build() {                                     // yields between layers: see warm() in paint7.js
    var i, c, g, w, h; NT = noise(); CAN = [];
    A = { gl: [], pat: [], beam: [] }; yield;
    A.wall = wall(); yield; A.saint = saint(); yield; A.piers = piers(); yield; A.floor = floorL(); yield; A.run = runner(); yield; A.pat.push(patch(0), patch(1)); yield;
    A.beam.push(beam(0, 1)); yield; A.beam.push(beam(0, 4, 1)); yield; A.beam.push(beam(1, 4, 1)); yield;
    for (i = 0; i < 5; i++) { A.gl.push(glass(i)); yield; }
    A.altar = altar(); yield; A.tomb = tombs(); yield; A.hearse = hearse(); A.fl = flames(); A.cen = censer(); yield; A.ban = banners(); yield; A.near = near(); yield; A.crack = cracks(); yield;
    // the altar once more, upside down, for the polish of the floor: softened down its length, fading out
    w = A.altar.w >> 1; h = 50; c = canvas(w, h); g = c.getContext('2d'); g.translate(0, h); g.scale(1, -1); g.imageSmoothingEnabled = true; g.drawImage(A.altar.cv, 0, A.altar.h - 104, A.altar.w, 100, 0, 0, w, h);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; i = g.createLinearGradient(0, 0, 0, h); i.addColorStop(0, 'rgba(0,0,0,.8)'); i.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = i; g.fillRect(0, 0, w, h); A.mir = c;
    A.mist = soft(1, 64, function (x, y) { var t = y / 63; cr = 0.16; cg = 0.2; cb = 0.34; ca = 0.6 * smooth(0, 0.8, t) * smooth(1, 0.86, t); });
    A.dark = soft(1, 64, function (x, y) { var t = y / 63; cr = 0.03; cg = 0.035; cb = 0.075; ca = 0.72 * M.pow(1 - t, 1.6); });
    RT = null; CAN.sort(function (a, b) { return a.b - b.b; });
  }
  // a painted plane under the camera: one slanted picture gives every row its own parallax
  function ground(g, l, cx, fy) { g.save(); g.transform(1, 0, -cx / EYE, 1, -cx, fy); g.drawImage(l.cv, l.ox / 2, l.oy / 2, l.w / 2, l.h / 2); g.restore(); }
  function hang(g, l, x, y, a) { g.save(); g.translate(Z.half(x), y); g.rotate(a); g.drawImage(l.cv, l.ox / 2, l.oy / 2, l.w / 2, l.h / 2); g.restore(); }
  function flick(t, s) { return 0.86 + 0.09 * sin(t * 9.1 + s) + 0.05 * sin(t * 23.7 + s * 3.1); }

  function back(g, t, cx, fy, o) {
    var k = o.k, st = min(4, floor(k * 4 + 0.02)), i, c, x, y, f, l, n = 0, dt = t - lastT;
    if (dt > 0.004 || dt < 0) { if (lastX !== null && dt > 0 && dt < 0.2) wind += (max(-2, min(2, (lastX - cx) / dt / 45)) - wind) * min(1, dt * 7); else wind = 0; lastX = cx; lastT = t; }
    Z.put(g, A.gl[st], cx, fy);
    Z.put(g, A.wall, cx, fy);
    if (k > 0.05) { l = A.crack; f = min(l.h, M.round(l.h * k * 1.1)); g.drawImage(l.cv, 0, l.h - f, l.w, f, Z.half(-cx * 0.4), fy - 28 - f / 2, l.w / 2, f / 2); }
    g.imageSmoothingEnabled = true; g.drawImage(A.mist, 0, fy - 104, 180, 80);
    g.globalCompositeOperation = 'lighter'; x = -cx * 0.5; f = 0.85 + 0.15 * sin(t * 0.31);
    l = A.beam[0]; g.globalAlpha = f * (1 - 0.75 * k); g.drawImage(l.cv, x + l.ox, fy + l.oy, l.w, l.h); if (k > 0.1) { l = A.beam[2]; g.globalAlpha = k; g.drawImage(l.cv, x + l.ox, fy + l.oy, l.w, l.h); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    Z.put(g, A.saint, cx, fy);
    g.imageSmoothingEnabled = true; g.globalAlpha = 0.3; g.drawImage(A.mist, 0, fy - 70, 180, 50);
    g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    Z.put(g, A.piers, cx, fy);
    for (i = 0; i < 4; i++) { x = 90 + (i - 1.5) * 160 * (i === 1 || i === 2 ? 0.85 : 0.985) - 11 - cx * 0.63; if (x > -24 && x < 184) { g.save(); g.transform(1, 0, 0.012 * sin(t * 0.9 + i) + wind * 0.02, 1, Z.half(x) , fy - 150); g.drawImage(A.ban.cv, 0, 0, 22, 85); g.restore(); } }
    ground(g, A.floor, cx, fy);
    // what the polish keeps of the lights
    g.imageSmoothingEnabled = true; g.drawImage(A.mir, A.altar.ox / 2 - cx * 0.654, fy - 17, A.altar.w / 2, 50);
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < CAN.length; i += 3) { c = CAN[i]; if (c.k < k) continue; x = c.x - cx * c.p; if (x < -8 || x > 188) continue; y = (c.p === 0.7 ? -15 : -17) * 2 - c.y; f = flick(t, c.r * 9); g.globalAlpha = 0.34 * f; g.drawImage(A.near.orb, x - 2.5, fy + min(y, 34) - 13, 5, 26); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    ground(g, A.run, cx, fy);
    g.globalCompositeOperation = 'lighter'; f = 0.8 + 0.14 * sin(t * 0.31) + 0.06 * sin(t * 0.83);
    g.globalAlpha = f * (1 - k * 0.85); ground(g, A.pat[0], cx, fy); if (k > 0.1) { g.globalAlpha = f * k * 0.7; ground(g, A.pat[1], cx, fy); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (abs(cx) > 30) Z.put(g, A.tomb, cx, fy); Z.put(g, A.hearse, cx, fy); Z.put(g, A.altar, cx, fy);
    for (i = 0; i < CAN.length; i++) {
      c = CAN[i]; x = c.x - cx * c.p; if (x < -5 || x > 185) continue;
      if (c.k < k) { if (c.k > k - 0.16 && n < 10) { n++; g.fillStyle = R.Pal.hex[Q.stone[3]]; for (f = 0; f < 9; f++) g.fillRect(Z.half(x + sin(t * 1.7 + f * 0.5 + i) * f * 0.28 + wind * f * 0.4), Z.half(fy + c.y - 2 - f * 2.1), 0.5, 2); } continue; }
      f = max(0, min(4, M.round(2 + wind * 1.5 + 0.8 * sin(t * 1.3 + c.r * 40 + c.x * 0.06) + 0.45 * sin(t * 5.1 + c.r * 90)))); l = floor(t * (7 + c.r * 4) + c.r * 60) % 6;
      g.drawImage(A.fl, (f * 6 + l) * FW, c.s * FH, FW, FH, Z.half(x) - FW / 4, Z.half(fy + c.y) - FH / 2 + 0.5, FW / 2, FH / 2);
    }
    // the shaft: it leaves the rose far back and lands near us, so it slides like the floor does
    g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; l = A.beam[1]; f = -cx * 0.9 / 114; g.globalAlpha = (0.84 + 0.16 * sin(t * 0.47 + 2)) * (1 - 0.7 * k);
    g.transform(1, 0, f, 1, -cx * 0.4 + f * -RY, fy); g.drawImage(l.cv, l.ox, l.oy, l.w, l.h); if (k > 0.1) { l = A.beam[2]; g.globalAlpha = k * 0.8; g.drawImage(l.cv, l.ox, l.oy, l.w, l.h); } g.restore();
    // censers
    hang(g, A.cen, 90 - 42 - cx * 0.66, fy - 192, 0.05 * sin(t * 1.15) + wind * 0.05); hang(g, A.cen, 90 + 46 - cx * 0.66, fy - 200, 0.045 * sin(t * 1.05 + 2) + wind * 0.05);
    g.drawImage(A.dark, 0, fy - 150, 180, 70);
    // dust, held up by the light
    for (i = 0; i < 46; i++) {
      f = (i * 0.618 + t * (0.008 + (i % 5) * 0.003)) % 1; x = 90 - 40 * f + (((i * 0.377) % 1) * 2 - 1) * (36 - f * 4) - cx * (0.5 + (i % 4) * 0.12) + sin(t * 0.5 + i) * 2 + wind * (i % 3) * 2; y = fy - 118 + f * 116;
      c = sin(t * 0.7 + i * 2.4); if (c < -0.4) continue; g.fillStyle = R.Pal.hex[c > 0.93 ? Q.steel[3] : c > 0.2 ? Q.night[5] : Q.night[4]]; g.fillRect(Z.half(x), Z.half(y), 0.5, i % 6 ? 0.5 : 1);
    }
    // glass, falling
    if (k > 0.08) for (i = 0; i < 6 + k * 22; i++) {
      f = (i * 0.381 + t * (0.42 + (i % 4) * 0.09)) % 1; if ((i * 7 + floor(t * 0.5 + i * 0.381)) % 5 > k * 5) continue;
      x = 90 - cx * 0.45 + ((i * 0.618) % 1 - 0.5) * 74 + f * (i % 5 - 2) * 9; g.fillStyle = R.Pal.hex[(floor(t * 9) + i) % 4 === 0 ? Q.steel[5] : GLASS[i % 3][3 + (i & 1)]]; g.fillRect(Z.half(x), Z.half(fy + RY - 20 + f * f * 116), 0.5 + (i & 1) * 0.5, 1 + (i % 3) * 0.5);
    }
  }
  var PILX = [-285, -116, 116, 285], BANX = [-205, -82, 150], BOWX = [-225, -74, 76, 222], ORBX = [14, 24, 33, 43], ORBY = [13, 5, 15, 9];
  function front(g, t, cx, fy, o) {
    var i, x, a, l, N = A.near, f;
    g.imageSmoothingEnabled = true;
    for (i = 0; i < 4; i++) {                                           // pillars: only at the edges, they dissolve before they cross a fighter
      l = N.pil; x = 90 + PILX[i] - cx * 1.5; a = smooth(70, 88, abs(x - 90)); if (a > 0.02 && x > -26 && x < 206) { g.globalAlpha = a; g.drawImage(l.cv, x - 22, fy - 152, 44, 200); }
    }
    g.globalAlpha = 1;
    for (i = 0; i < 3; i++) { l = N.ban; x = 90 + BANX[i] - cx * 1.45; if (x > -40 && x < 220) { g.save(); g.transform(1, 0, 0.03 * sin(t * 0.8 + i * 2) + wind * 0.05, 1, x - 26, fy - 156); g.drawImage(l.cv, 0, 0, 52, 80); g.restore(); } }
    for (i = 0; i < 4; i++) {
      l = N.bowl; x = 90 + BOWX[i] - cx * 1.6; if (x < -50 || x > 230) continue; f = flick(t, i * 3);
      g.drawImage(l.cv, x - 30, fy + 13, 60, 45); if (o.k > 0.35 + (i % 3) * 0.2) continue;
      g.globalCompositeOperation = 'lighter'; for (a = 0; a < 4; a++) { g.globalAlpha = 0.62 * flick(t, i * 3 + a * 2); g.drawImage(N.orb, x - 30 + ORBX[a] - 7 + wind, fy + 13 + ORBY[a] - 14, 14, 18); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    for (i = 0; i < 9; i++) { x = ((i * 47 - cx * 1.5 + sin(t * 0.3 + i) * 9 + wind * 12) % 210 + 210) % 210 - 15; g.globalAlpha = 0.1 + 0.08 * sin(t * 0.6 + i * 2); f = 3 + i % 4 * 1.6; g.drawImage(N.dust, x, fy - 148 + ((i * 53 + t * (2 + i % 3)) % 180), f, f); }
    g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  }
  R.Art.PLACE7[1] = { build: build, back: back, front: front };

  // ------------------------------------------------------------------------------------------------ the light
  function lamp(x, y, r, i, c, rim) { R.Lens7.light(x, y, r, i, c, rim); }
  var GOLD = [1, 0.6, 0.25], MOON = [0.45, 0.68, 1], TMP = { x: 0, y: 0, s: 0, col: [0, 0, 0], len: 0 };
  R.Art.LOOK7[1] = function (q, t, cx, fy, o) {
    var k = o.k || 0, f = o.flash || 0, c = 90 - cx * 0.654, a = 90 - cx * 0.4, w = 1 - 0.55 * k;
    q.amb = [0.66 + 0.1 * k + f * 0.4, 0.68 - 0.1 * k + f * 0.4, 0.86 - 0.16 * k + f * 0.4]; q.body = [0.52 + 0.08 * k, 0.52 - 0.04 * k, 0.66 - 0.1 * k]; q.sky = [0.16 + 0.2 * k, 0.26 - 0.1 * k, 0.4 - 0.14 * k];
    TMP.x = a + MOONX; TMP.y = fy + RY + MOONY; TMP.s = 0.75; TMP.len = 0.8; TMP.col[0] = 0.5 + 0.5 * k; TMP.col[1] = 0.74 - 0.3 * k; TMP.col[2] = 1 - 0.55 * k; q.ray = TMP;
    MOON[0] = 0.45 + 0.5 * k; MOON[1] = 0.68 - 0.34 * k; MOON[2] = 1 - 0.6 * k;
    lamp(c - 27, fy - 44, 66, 0.7 * w * flick(t, 1), GOLD, true); lamp(c + 28, fy - 44, 66, 0.7 * w * flick(t, 4), GOLD, true);
    lamp(90 - 66 - cx * 0.7, fy - 78, 60, 0.8 * (1 - k) * flick(t, 7), GOLD); lamp(90 + 66 - cx * 0.7, fy - 78, 60, 0.8 * (1 - k) * flick(t, 9), GOLD);
    lamp(a + 8, fy + RY - 18, 72, 0.8, MOON); lamp(50 - cx, fy + 10, 52, 0.75, MOON);
    if (cx > 50) lamp(216 - cx * 0.62, fy - 40, 58, 0.95 * w * flick(t, 11), GOLD); else if (cx < -50) lamp(-36 - cx * 0.62, fy - 40, 58, 0.95 * w * flick(t, 11), GOLD);
    if (abs(cx) > 50) lamp(90 + (cx > 0 ? 93 : -93) - cx * 0.4, fy - 82, 64, 0.7, MOON);
    q.fog = 0.42; q.fogC = [0.2 + 0.1 * k, 0.24 - 0.06 * k, 0.4 - 0.12 * k]; q.fogH = 30; q.lift = [0.01 + 0.02 * k, 0.008, 0.03 - 0.012 * k]; q.sat = 1.12; q.bloom = 0.8; q.wide = 0.55; q.con = 1.1; q.vig = 0.6; q.grain = 0.02;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
