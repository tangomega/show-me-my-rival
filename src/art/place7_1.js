// SHOW ME MY RIVAL - the seventh fight, place 1: THE ALTAR (ART7.md). The service is for you.
//
// A nave that goes back far too long, and it is full: rows of seated backs, every one of them the player's own hood, in perfect
// order up to the foot of the rose. One aisle seat is empty, and lit. As k goes up some have turned round; in a turned hood
// there is no face but the same nave, very small, lit, full. Nobody is ever seen turning.
//
// All of it hangs from one vanishing point, VX, VY. A thing at distance z has the size and the parallax s = 1 / z; the floor
// of the nave lies TALL units under the eye, so that the crowd climbs the picture like a slope. The boards under the fighters
// keep the eye of the other places, 52 units up.
//   far    end wall with the rose, two side walls (one picture each, stretched from the vanishing point as the camera moves)
//   crowd  one picture a row, put together from two baked figures: the row as it is now, and the next state, made ready
//          a little at a time while nothing happens, so that the change itself costs nothing
//   near   backs of the row behind you: soft and dark, under the feet
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, exp = M.exp, PI = M.PI, min = M.min, max = M.max, floor = M.floor;
  var Z = R.Art.paint7, Q = R.Pal.R7, cl = Z.cl, smooth = Z.smooth, mix = Z.mix, rnd = Z.rnd, EYE = 52, NO = -1e6;
  var A = null, NT;
  var VX = 90, VY = -100, TALL = 141, HIGH = 44;                       // the vanishing point; the eye over the nave's floor; a seated figure
  var Z0 = 1.61, DZ = 0.4, ROWS = 50, STEP = 34, AISLE = 16, SEATS = 14, WALL = 515, SEATROW = 0;
  var RR = 43, RS = 1.5, RY = -111, MOONX = 5, MOONY = -9;             // the rose: drawn with radius 43, shown 1 / RS of it

  // ramps, dark to light
  var COLD = [Q.night[0], Q.night[1], Q.night[2], Q.stone[2], Q.steel[1], Q.stone[3], Q.steel[2], Q.stone[4], Q.steel[3], Q.steel[4]];
  var GLASS = [
    [Q.night[1], Q.night[2], Q.night[3], Q.night[4], Q.night[5], Q.steel[4], Q.steel[5]],
    [Q.cloth[0], Q.cloth[1], Q.cloth[2], Q.cloth[2], Q.cloth[3], Q.cloth[4], Q.cloth[5]],
    [Q.teal[0], Q.teal[1], Q.teal[2], Q.teal[2], Q.teal[3], Q.teal[4], Q.steel[5]],
    [Q.gold[0], Q.gold[1], Q.gold[2], Q.gold[3], Q.gold[4], Q.gold[5], Q.gold[5]],
    [Q.violet[0], Q.violet[1], Q.violet[1], Q.violet[2], Q.violet[3], Q.violet[4], Q.steel[5]]
  ];


  // ------------------------------------------------------------------------------------------------ noise, tones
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

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var cr = 0, cg = 0, cb = 0, ca = 0;                                  // a soft picture in true colour, from f(x, y) -> cr cg cb ca
  function soft(w, h, f) {
    var c = canvas(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data, x, y, i = 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, i += 4) { ca = 0; f(x, y); if (ca > 0) { d[i] = cr * 255; d[i + 1] = cg * 255; d[i + 2] = cb * 255; d[i + 3] = ca * 255; } }
    g.putImageData(id, 0, 0); return c;
  }
  function glow(c, n, p) { return soft(n, n, function (x, y) { var d = sqrt((x - n / 2 + 0.5) * (x - n / 2 + 0.5) + (y - n / 2 + 0.5) * (y - n / 2 + 0.5)) / (n / 2); if (d >= 1) return; cr = c[0]; cg = c[1]; cb = c[2]; ca = M.pow(1 - d, 2 * p); }); }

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
  function moonlight(x, y) { var dx = x - MOONX, dy = y - MOONY, d = sqrt(dx * dx + dy * dy); return 0.24 + 0.62 * exp(-d * d / 420) + 0.3 * exp(-d / 26) + (nz(x * 3 + 90, y * 6) - 0.5) * 0.2; }

  // ------------------------------------------------------------------------------------------------ the walls
  function endWall() {                                                 // parallax 0.09: the rose, and under it nothing but light
    var l = Z.lay(0.09, -172, -84, VX - 48, VX + 48);
    Z.each(l, function (X, Y) {
      var ux = X / 2 - VX + 0.25, uy = Y / 2 - RY + 0.25, x = ux * RS, y = uy * RS, r = sqrt(x * x + y * y), h, v, a;
      if (r < RR) {
        h = roseAt(x, y); if (h !== NO || gc === 9) return moonlight(x, y) > 0.8 && h === NO ? Q.night[3] : Q.night[0];
        v = moonlight(x, y) + gv + (rnd(gi, gc, 3) - 0.5) * 0.2; return tn(GLASS[gc], cl(v), X, Y);
      }
      r = r / RS - RR / RS;
      if (r < 3.4) { a = M.atan2(uy, ux) * 26 / PI + 60; return tn(COLD, r < 1 ? 0.42 : r < 1.7 ? 0.1 : abs(a - floor(a) - 0.5) > 0.42 ? 0.14 : 0.3 - r * 0.03, X, Y); }
      if (r < 4.4) return Q.night[1];
      v = 0.19 + 0.2 * exp(-r / 7) + (nz(X, Y) - 0.5) * 0.03; if (abs((X / 2 - VX + 60) % 6 - 3) < 0.3) v -= 0.07;
      return tn(COLD, v, X, Y);
    });
    return Z.done(l);
  }
  // One side wall, by the ray: the column gives the distance, the row the height. sd -1 left, 1 right. Stretched from VX.
  function sideWall(sd) {
    var l = Z.lay(0, -172, -60, sd < 0 ? VX - 150 : VX + 44, sd < 0 ? VX - 44 : VX + 150), B = 0.95;
    Z.each(l, function (X, Y) {
      var s = abs(X / 2 - VX + 0.25) / WALL, z = 1 / s, H = (VY - Y / 2) / s, b = z / B, n = floor(b), t = b - n, hz = smooth(2, 11, z), v, d, u, q;
      // t runs away from us: 0..0.34 the pier, then the opening of the arch
      u = (t - 0.67) / 0.33; v = 0.13 + 0.26 * hz;
      if (t < 0.34) {
        q = t / 0.34; v += 0.1 * (q * 3 - floor(q * 3)) - 0.06 + (q > 0.86 ? 0.13 : 0) + (q < 0.1 ? -0.08 : 0);
        if (H > 74 && H < 86) v += 0.09;
      } else {
        d = H < 80 ? 1 - abs(u) : 1 - sqrt(u * u + (H - 80) * (H - 80) / 8000) * (0.86 + 0.14 * abs(u));
        if (d > 0) { v = 0.03 + 0.15 * hz; if (abs(u - 0.1) < 0.2 && H > 10 && H < 104) v += 0.13; if (d < 0.08) v += 0.1; }
        else if (d > -0.16) v += d > -0.08 ? 0.1 : -0.04;
      }
      if (H > 186) { if (H < 196) v += 0.12; else if (H < 250) { u = (t * 4) % 1; if (u > 0.2 && u < 0.8 && H > 204 && H < 240 - abs(u - 0.5) * 40) v = 0.05 + 0.1 * hz; } else if (H < 262) v += 0.1;
        else if (H > 285) { u = abs(t - 0.67) / 0.22; if (u < 1 && H < 470 - u * 60) { q = floor(H / 22) + floor(t * 26) * 3; return (u < 0.07 || H % 22 < 1.6 / s / 12) ? Q.night[1] : tn(q % 5 === 0 ? GLASS[1] : GLASS[0], 0.3 + 0.24 * hz + (rnd(q, n, 5) - 0.5) * 0.14, X, Y); } } }
      v = max(0.07, v * (1 - 0.35 * smooth(0.25, 0.42, s))); v += (nz(z * 150, H * 0.6) - 0.5) * 0.08;
      return tn(COLD, v, X, Y);
    });
    return Z.done(l);
  }
  function aisle() {                                                   // the runner goes on, up the slope of the nave, to the light
    var l = { p: 0, ox: (VX - 24) * 2, oy: (VY + 3) * 2, w: 96, h: 170, img: R.Pix.make(96, 170) };
    Z.each(l, function (X, Y) {
      var s = (Y / 2 - VY) / TALL, u = (X / 2 - VX + 0.25) / s, a = abs(u), z = 1 / s, v; if (a > AISLE + 3) return;
      v = 0.62 * smooth(2.2, 16, z); if (a > 12.6) return tn(COLD, 0.12 + v * 0.7 + ((z * 9) % 1 < 0.16 ? -0.06 : 0), X, Y);
      if (a > 10.4 && a < 11.4) return tn(Q.gold, 0.26 + v * 0.4, X, Y);
      return tn(CARP, 0.4 + v * 0.75 - a * 0.012 + (nz(u * 6, z * 60) - 0.5) * 0.14, X, Y);
    });
    return Z.done(l);
  }

  // ------------------------------------------------------------------------------------------------ the congregation
  // One figure for all of them: no two may differ. Units: u across, h up from the floor; the hood is HOOD's, body7_ash.js.
  var HW = [44.4, 0, 43.8, 1.3, 42.6, 3.2, 40.6, 5.3, 37.6, 7.2, 34, 8.3, 31, 8.5, 28.4, 7.9, 26.6, 7.2, 25.4, 8, 24.2, 10.4, 22, 13.2, 19, 15.2, 14, 16, 0, 16];
  function halfw(h) { var i; if (h >= HW[0]) return 0; for (i = 2; i < HW.length; i += 2) if (h >= HW[i]) return mix(HW[i + 1], HW[i - 1], (h - HW[i]) / (HW[i - 2] - HW[i])); return 16.4; }
  // Tones by distance: warm and dark by us, then blue, then pale
  var FAR = [
    [Q.night[0], Q.wood[0], Q.wood[1], Q.wood[2], Q.wood[2], Q.steel[2]],
    [Q.night[0], Q.stone[0], Q.wood[1], Q.stone[2], Q.wood[2], Q.steel[2]],
    [Q.night[0], Q.stone[1], Q.night[2], Q.stone[2], Q.night[3], Q.steel[2]],
    [Q.night[1], Q.night[2], Q.night[2], Q.night[3], Q.night[4], Q.steel[3]],
    [Q.night[2], Q.night[2], Q.night[3], Q.night[3], Q.night[4], Q.steel[3]],
    [Q.night[2], Q.night[3], Q.night[3], Q.night[4], Q.night[5], Q.steel[4]]
  ];
  function level(z) { return z < 2.1 ? 0 : z < 3 ? 1 : z < 4.4 ? 2 : z < 7 ? 3 : z < 11 ? 4 : 5; }
  function figure(u, h, px, r, turned) {                               // px = units to a fine pixel -> colour or 0
    var a = abs(u), w = halfw(h), e = w - a, up, v, d, x, y, q;
    if (a > w) return 0;
    up = halfw(h + px * 1.2) < a;                                        // the light stands behind them: a line of it on every upper edge
    if (up && h > 21 || px < 2 && e < px && h > 33) return r[h > 32 ? 5 : 4];
    if (turned) {
      x = u / 6.5; y = (h - 33.2) / 7.9; d = sqrt(x * x + y * y);
      if (d < 1) return inside(u, h, px, d);
      if (d < 1.2 + px * 0.05) return r[h > 31 ? 4 : 3];
    }
    if (h > 26.4) {                                                      // the hood: round, darker to its sides, and the long point of it hanging down the back
      v = 3.5 - a * a * 0.03 + (h - 36) * 0.07; if (e < px * 1.1) v -= 0.8;
      if (!turned && px < 2) { q = 2.4 * smooth(29.4, 36, h); if (h > 29.4 && h < 37) { if (u < q && u > -q * 0.7) v += 0.5; else if (u >= q && u < q + 1.4) v -= 1.4; } else if (h > 27.8 && h <= 29.4 && abs(u) < 1) v -= 1.4; if (h > 38 && abs(u) < px * 0.5) v -= 1; }
      if (h < 27.4) v -= 0.9;
    } else {                                                             // the cape over the shoulders
      v = 2.7 - a * a * 0.005 - (h > 25.6 ? 1.9 : h > 24.4 && a < 7.6 ? 0.9 : 0) - (e < px ? 0.8 : 0); q = (a - 5 - (24 - h) * 0.12); if (h < 23.4 && (abs(q) < 0.6 || abs(q - 5) < 0.6)) v -= 1;
    }
    v = M.round(v); return r[v < 0 ? 0 : v > 4 ? 4 : v];
  }
  // what is in a hood: this place. A rose, the slope of the crowd, the aisle with its light
  function inside(u, h, px, d) {
    if (px < 0.5) return big(u, h, d);
    var a = abs(u), y = M.round((h - 36.6) / px) * px, r = sqrt(u * u + y * y), s = 34.4 - h, n;
    if (px > 3.4) return r < px * 0.8 ? Q.steel[4] : Q.night[0];
    if (px > 1.5) { if (r < px * 0.8) return Q.steel[5]; if (r < px * 1.5) return Q.night[3]; return s > 0 && d < 0.85 ? a < px * 0.55 ? Q.cloth[2] : a < s * 1.3 ? Q.night[2] : Q.night[0] : Q.night[0]; }
    if (r < 0.9) return Q.steel[5]; if (r < 1.9) return a < 0.45 || abs(y) < 0.45 ? Q.steel[2] : Q.night[4]; if (r < 2.5) return Q.night[2];
    if (d > 0.9 || s < 0 || a > 0.8 + s * 1.5) return Q.night[0];
    if (a < 0.7) return Q.cloth[2];
    n = floor(s / px); return n & 1 ? Q.night[0] : floor(a / px + 0.5) & 1 ? s < 2 ? Q.steel[2] : s < 5 ? Q.night[4] : Q.night[3] : Q.night[1];
  }
  function big(u, h, d) {                                                // the same, close by
    var a = abs(u), y = h - 36.4, r = sqrt(u * u + y * y), s = 34.6 - h, q = M.atan2(u, y) / PI * 4;
    if (r < 2.7) return r < 0.6 ? Q.steel[4] : r > 2.4 ? Q.night[2] : abs(q - M.round(q)) < 0.16 || abs(r - 1.7) < 0.14 ? Q.night[1] : r < 1.6 ? Q.steel[2] : M.round(q) & 1 ? Q.night[4] : Q.cloth[2];
    if (d > 0.92 || s < 0 || a > 0.9 + s * 1.7) return Q.night[0]; if (a < 0.2 + s * 0.1) return Q.cloth[2];
    q = M.pow(s / 9, 0.6) * 9; return q % 1 > 0.55 && abs((a / (0.35 + s * 0.13)) % 1 - 0.5) < 0.3 ? s < 3 ? Q.steel[2] : Q.night[4] : Q.night[1];
  }
  var ROW = [], NOW = -1, READY = -1, AT = 0;                             // the state shown, the state made ready and how many rows of it
  function order(i, j) { return rnd(i, j, 417); }
  // From which step on does this one look at us? The first is alone, and far; then a handful; at 8 all of them.
  var SHARE = [0, 0, 0.02, 0.1, 0.3, 0.48, 0.66, 0.85, 2], ONE = [6, -4];
  function since(i, j) { var q, n; if (i === ONE[0] && j === ONE[1]) return 1; q = order(i, j); for (n = 2; n < 8; n++) if (q < SHARE[n]) return n; return 8; }
  function row(i) {
    var z = Z0 + DZ * i, s = 1 / z, px = 0.5 / s, r = FAR[level(z)], sw = M.ceil(33 * s * 2) | 1, top = M.floor((VY + (TALL - HIGH - 1) * s) * 2), bot = M.ceil((VY + (TALL - 0) * s) * 2), h = bot - top, sp, k, x, y, q, c, g, half, o, n;
    sp = R.Pix.make(sw * 2, h);
    for (k = 0; k < 2; k++) for (y = 0; y < h; y++) for (x = 0; x < sw; x++) { c = figure((x - (sw >> 1)) * px, TALL - ((y + top + 0.5) / 2 - VY) / s, px, r, k); if (c) sp.d[y * sw * 2 + k * sw + x] = c; }
    half = min(WALL - 8, (90 + 150 * s) / s + 20); q = { s: s, w: M.ceil(half * s) * 4, h: h, top: top, sw: sw, sp: R.Pix.toCanvas(sp), cv: [], g: [], at: [], n: [] };
    // the pew they lean on
    c = R.Pix.make(q.w, h); o = q.w >> 1;
    for (y = 0; y < h; y++) for (x = 0; x < q.w; x++) {
      n = (x - o + 0.5) * px; k = TALL - ((y + top + 0.5) / 2 - VY) / s; if (abs(n) < AISLE) continue;
      if (k > (abs(n) < AISLE + 3.4 ? 20 : 15.5)) continue;
      c.d[y * q.w + x] = abs(n) < AISLE + 3.4 ? r[k > 20 - px ? 5 : abs(n) < AISLE + px ? 1 : 3] : k > 15.5 - px ? r[4] : k > 13.4 ? r[2] : k > 13.4 - px ? r[0] : (floor((abs(n) - AISLE) / STEP * 2) !== floor((abs(n) - AISLE + px) / STEP * 2)) ? r[0] : r[1];
    }
    if (i === SEATROW) for (y = 0; y < h; y++) for (x = 0; x < q.w; x++) {     // the light on the empty place
      n = (x - o + 0.5) * px + AISLE + STEP / 2; k = TALL - ((y + top + 0.5) / 2 - VY) / s; if (abs(n) > 13 || k > 15.5) continue;
      c.d[y * q.w + x] = k > 15.5 - px ? Q.steel[4] : k > 13.4 ? Q.steel[2] : k > 13.4 - px ? Q.night[2] : abs(n) > 11.5 ? Q.night[3] : Q.night[4];
    }
    q.pew = R.Pix.toCanvas(c);
    for (k = 0; k < 2; k++) { c = canvas(q.w, h); q.cv.push(c); g = c.getContext('2d'); g.imageSmoothingEnabled = false; q.g.push(g); }
    for (k = -SEATS; k < SEATS; k++) { x = (k < 0 ? -1 : 1) * (AISLE + STEP * ((k < 0 ? -k - 1 : k) + 0.5)) * s * 2 + o; if (x < -sw || x > q.w + sw) continue; if (i === SEATROW && k === -1) continue; q.at.push(M.round(x - sw / 2)); q.n.push(since(i, k)); }
    return q;
  }
  function seat(q, b, step) {                                             // put one row together in its canvas b
    var g = q.g[b], k; g.clearRect(0, 0, q.w, q.h);
    for (k = 0; k < q.at.length; k++) g.drawImage(q.sp, q.n[k] <= step ? q.sw : 0, 0, q.sw, q.h, q.at[k], 0, q.sw, q.h);
    g.drawImage(q.pew, 0, 0);
  }
  var FLIP = 0;
  function show(step) {                                                   // from now on it has always been so
    var i; if (READY !== step) { AT = 0; READY = step; } for (i = AT; i < ROWS; i++) seat(ROW[i], 1 - FLIP, step);
    FLIP = 1 - FLIP; NOW = step; READY = -1; AT = 0;
  }
  function ready() { if (NOW >= 8) return; if (READY < 0) { READY = NOW + 1; AT = 0; } for (var n = 0; n < 2 && AT < ROWS; n++) seat(ROW[AT++], 1 - FLIP, READY); }

  // ------------------------------------------------------------------------------------------------ the boards of the fight
  function plane(X, Y) { var s = 1 + Y / 2 / EYE; pu = (X / 2 - 90) / s; pv = EYE / s; ps = s; }
  var pu = 0, pv = 0, ps = 0;
  function floorL(l) {                                                 // in two halves: called twice
    var top = !l; l = l || Z.floorLay(EYE, -19, 46);
    Z.each(l, function (X, Y) {
      plane(X, Y); var row = floor(pv / 11), w = 19, o = (row & 1) * 0.5 * w, i = floor((pu + o) / w), a = pu + o - i * w, b = pv - row * 11, tu = 0.5 / ps, tv = 0.5 / ps / ps, r = rnd(i, row, 21), v, n, m, e;
      n = nz(pu * 3 + r * 80, pv * 3 + r * 50); m = nz(pu * 9, pv * 2 + 100);
      v = 0.33 + (r - 0.5) * 0.12 + (n - 0.5) * 0.13 + (m - 0.5) * 0.05; e = min(a, w - a);
      if (b < tv * 1.5 || a < tu * 1.4) return Q.night[0];                       // the joint
      if (b > 11 - tv * 1.6) v += 0.13; else if (b < tv * 3.2) v -= 0.08; if (e < tu * 3) v += a < e + 0.01 ? 0.05 : -0.05;
      if (e < 2.4 && min(b, 11 - b) < 2.4 - e * 0.8 && r > 0.72) v -= 0.12;       // a chipped corner
      v *= 0.62 + 0.5 * exp(-pu * pu / 9000); v -= smooth(12, 46, Y / 2) * 0.16;
      return tn(COLD, v, X, Y);
    }, undefined, top ? -38 : 26, undefined, top ? 26 : 92);
    return top ? l : Z.done(l);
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


  // ------------------------------------------------------------------------------------------------ light in the air, and the row behind you
  function beam() {                                                      // from the rose (top) to the empty seat (bottom), 100 x 80 units
    return soft(100, 80, function (x, y) {
      var f = y / 79, u = (x - 49.5) / mix(13, 8.5, f), a = abs(u); if (a > 1) return;
      a = smooth(1, 0.35, a) * (0.35 + 0.5 * smooth(0.25, 0.75, nz(u * 26 + 50 + f * 3, 40 + f * 6))) * (0.25 + 0.75 * smooth(0, 0.35, f)) * smooth(1, 0.94, f); cr = 0.5; cg = 0.7; cb = 1; ca = a * 0.42;
    });
  }
  function nearOne(turned) {                                              // the same figure, 2.2 times, out of focus
    var s = 2.2, w = 192, h = 132, im = R.Pix.make(w, h), r = [Q.night[0], Q.night[0], Q.wood[0], Q.wood[1], Q.wood[1], Q.steel[2]], x, y, c, o, g;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { c = figure((x - 95.5) / 2 / s, HIGH + 1 - y / 2 / s, 0.45, r, turned); if (c) im.d[y * w + x] = c; }
    o = canvas(w / 2, h / 2); g = o.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(R.Pix.toCanvas(im), 0, 0, w / 2, h / 2); return o;
  }

  // ================================================================================================ build and draw
  function* build() {                                                     // yields between layers: see warm() in paint7.js
    var i; NT = noise(); A = {}; ROW = []; NOW = READY = -1; AT = FLIP = 0; yield;
    A.end = endWall(); yield; A.left = sideWall(-1); yield; A.right = sideWall(1); yield; A.aisle = aisle(); yield;
    A.floor = floorL(null); yield; A.floor = floorL(A.floor); yield; A.run = runner(); yield;
    // the crowd: its figures, then its first state
    for (i = 0; i < ROWS; i++) { ROW.push(row(i)); if (i < 12 || i % 6 === 0) yield; }
    for (i = 0; i < ROWS; i++) { seat(ROW[i], 1, 0); if (i % 8 === 7) yield; } READY = 0; AT = ROWS; show(0);
    A.beam = beam(); yield; A.fl = flames(); A.orb = glow([1, 0.72, 0.34], 32, 1.5); A.cold = glow([0.5, 0.68, 0.95], 32, 1); yield;
    A.near = [nearOne(0), nearOne(1)]; yield;
    A.mist = soft(1, 64, function (x, y) { var t = y / 63; cr = 0.2; cg = 0.27; cb = 0.44; ca = smooth(0, 0.7, t) * smooth(1, 0.8, t); });
  }
  function ground(g, l, cx, fy, v, e) { g.save(); g.transform(1, 0, -cx / e, 1, -cx - cx * v / e, fy); g.drawImage(l.cv, l.ox / 2, l.oy / 2, l.w / 2, l.h / 2); g.restore(); }      // a painted plane: every row its own parallax
  function flick(t, s) { return 0.86 + 0.09 * sin(t * 9.1 + s) + 0.05 * sin(t * 23.7 + s * 3.1); }
  var due = -1, lastT = 0, lastX = 0, looks = 0;                           // looks: frames shown since the place was last painted; from 2 on a drawing covered it
  // It changes only where you cannot see it: behind an impact drawing, in a cut, in a flash, while the picture runs past.
  // If none of that comes for a long while, it changes all the same.
  function step(o, t, cx) {
    var s = min(8, floor(o.k * 8 + 0.02)), cut = looks > 1 || t < lastT || t - lastT > 0.12 || abs(cx - lastX) > 3 || o.flash > 0.3; if (o.blows > s) s = min(7, o.blows);
    looks = 0; lastT = t; lastX = cx;
    if (s === NOW) { due = -1; ready(); return; }
    if (due < 0) due = t; if (s < NOW || cut || t - due > 6) { show(s); due = -1; }
  }
  function back(g, t, cx, fy, o) {
    var i, q, x, y, f, l, w, c, s;
    step(o, t, cx);
    Z.put(g, A.end, cx, fy);
    g.imageSmoothingEnabled = true; l = A.left; w = 106 * (WALL + cx) / WALL; f = 44 * (WALL + cx) / WALL; g.drawImage(l.cv, VX - f - w, fy + l.oy / 2, w, l.h / 2); l = A.right; w = 106 * (WALL - cx) / WALL; f = 44 * (WALL - cx) / WALL; g.drawImage(l.cv, VX + f, fy + l.oy / 2, w, l.h / 2);
    g.globalAlpha = 0.6; g.drawImage(A.mist, 0, fy - 118, 180, 40); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    ground(g, A.aisle, cx, fy, -VY - TALL, TALL);
    for (i = ROWS - 1; i >= 0; i--) {
      q = ROW[i]; g.drawImage(q.cv[FLIP], Z.half(VX - cx * q.s) - q.w / 4, fy + q.top / 2, q.w / 2, q.h / 2);
      if (i % 3 === 2 && i < 27) for (w = -1; w < 2; w += 2) candle(g, t, VX + (w * (AISLE + 1.7) - cx) * q.s, fy + VY + (TALL - 20) * q.s, q.s, i * 2 + w);
      if (i === SEATROW + 1) light(g, t, cx, fy);
    }
    ground(g, A.floor, cx, fy, 0, EYE); ground(g, A.run, cx, fy, 0, EYE);
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = 0.34; g.drawImage(A.cold, VX - (33 + cx) * 0.66 - 17, fy - 23, 34, 17); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over';
    // dust, held up by the light
    for (i = 0; i < 40; i++) {
      f = (i * 0.618 + t * (0.006 + (i % 5) * 0.002)) % 1; x = VX - cx * mix(0.1, 0.52, f) - 14 * f + (((i * 0.377) % 1) * 2 - 1) * mix(14, 8, f) + sin(t * 0.4 + i) * 1.5; y = fy - 104 + f * 74;
      c = sin(t * 0.6 + i * 2.4); if (c < -0.3) continue; g.fillStyle = R.Pal.hex[c > 0.9 ? Q.steel[3] : Q.night[5]]; g.fillRect(Z.half(x), Z.half(y), 0.5, 0.5);
    }
  }
  function candle(g, t, x, y, s, n) {
    var h = max(1, M.round(9 * s * 2) / 2), w = max(0.5, M.round(2.6 * s * 2) / 2), a, b; if (x < -8 || x > 188) return; x = Z.half(x); y = Z.half(y);
    g.fillStyle = R.Pal.hex[s > 0.2 ? Q.wood[4] : Q.wood[3]]; g.fillRect(x - w / 2, y - h, w, h); if (s < 0.12) { g.fillStyle = R.Pal.hex[Q.gold[4]]; g.fillRect(x - w / 2, y - h - 0.5, 0.5, 0.5); return; }
    a = max(0, min(4, M.round(2 + 0.8 * sin(t * 1.3 + n * 1.7) + 0.45 * sin(t * 5.1 + n * 3)))); b = floor(t * (7 + (n * 7 & 3)) + n * 5) % 6; w = min(1, s * 1.9);
    g.drawImage(A.fl, (a * 6 + b) * FW, FH, FW, FH, x - 4 * w, y - h - 12 * w + 0.5, 8 * w, 12 * w);
  }
  function light(g, t, cx, fy) {                                          // the shaft: it leaves the rose far back and lands on the empty seat, before the row it stands in
    var q = ROW[SEATROW], x0 = VX - cx * 0.09, x1 = VX + (-(AISLE + STEP / 2) - cx) * q.s, y0 = -112, y1 = -9, f = (x1 - x0) / (y1 - y0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = 0.95 + 0.05 * sin(t * 0.47);
    g.transform(1, 0, f, 1, x0 - f * y0, fy); g.drawImage(A.beam, -50, y0, 100, y1 - y0); g.restore();
  }
  function front(g, t, cx, fy, o) {
    var i, x, l = A.near[NOW > 7 ? 1 : 0];
    g.imageSmoothingEnabled = true;
    for (i = -3; i < 3; i++) { x = VX + (i < 0 ? -1 : 1) * (73 + 75 * (i < 0 ? -i - 1 : i)) - cx * 1.7; if (x < -50 || x > 230) continue; g.drawImage(l, x - 48, fy + 5, 96, 66); }
    g.imageSmoothingEnabled = false;
  }
  R.Art.PLACE7[1] = { build: build, back: back, front: front };

  // ------------------------------------------------------------------------------------------------ the light
  var GOLD = [1, 0.6, 0.25], MOON = [0.5, 0.72, 1], TMP = { x: 0, y: 0, s: 0, col: [0.5, 0.74, 1], len: 0 };
  function lamp(x, y, r, i, c, rim) { R.Lens7.light(x, y, r, i, c, rim); }
  R.Art.LOOK7[1] = function (q, t, cx, fy, o) {
    looks++;
    var f = o.flash || 0, a = VX - cx * 0.09, s = VX - (33 + cx) * 0.62;
    q.amb = [0.74 + f * 0.4, 0.76 + f * 0.4, 0.9 + f * 0.4]; q.body = [0.6, 0.58, 0.68]; q.sky = [0.26, 0.38, 0.55];
    TMP.x = a + 4; TMP.y = fy + RY - 6; TMP.s = 0.6; TMP.len = 0.7; q.ray = TMP;
    lamp(a, fy + RY, 66, 0.7, MOON, true); lamp(s, fy - 26, 30, 0.8, MOON, true);
    lamp(VX - cx * 0.45, fy - 46, 40, 0.45 * flick(t, 2), GOLD); lamp(VX - cx, fy + 12, 80, 0.4, MOON);
    q.fog = 0.4; q.fogC = [0.2, 0.25, 0.4]; q.fogH = 26; q.lift = [0.008, 0.008, 0.03]; q.sat = 1.12; q.bloom = 0.65; q.wide = 0.42; q.con = 1.1; q.vig = 0.55; q.grain = 0.02;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
