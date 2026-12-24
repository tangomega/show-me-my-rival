// SHOW ME MY RIVAL - what is painted for the Feast (src/art/room_feast.js draws it, ROOMS.md section 3), two pixels to a game unit.
//
// Nearly everything is carved first and lit second: a shape is a function that lays parts over each other, part(height, ramp, tone),
// and sculpt() turns the heights into slopes, hollows and tones of the part's own ramp, lit by the candles that stand on the table.
// R.Art.FEAST6.build(K) is a generator: it paints a little, then lets the game breathe.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, max = M.max, min = M.min, floor = M.floor, PI = M.PI;
  var Z = R.Art.paint7, Q = R.Pal.R7, cl = Z.cl, smooth = Z.smooth, rnd = Z.rnd, vn = Z.vn, NO = -1e6;

  var COAT = [Q.night[0], Q.stone[0], Q.teal[0], Q.patina[0], Q.teal[1], Q.patina[1]], HOOD = [Q.stone[0], Q.wood[0], Q.wood[1], Q.wood[2], Q.wood[3], Q.wood[4]];
  var LINEN = [Q.stone[0], Q.stone[1], Q.bone[0], Q.stone[3], Q.bone[1], Q.stone[4], Q.bone[2], Q.stone[5], Q.bone[3], Q.bone[4]], GILT = [Q.bronze[0], Q.bronze[1], Q.bronze[1], Q.bronze[2], Q.bronze[3], Q.gold[3], Q.gold[4]];
  var SILVER = [Q.steel[0], Q.steel[1], Q.steel[2], Q.steel[3], Q.steel[4], Q.steel[5]], WINE = [Q.cloth[0], Q.cloth[1], Q.cloth[2], Q.cloth[3], Q.cloth[4], Q.cloth[5]];
  var VELVET = [Q.stone[0], Q.cloth[0], Q.cloth[0], Q.cloth[1], Q.cloth[1], Q.cloth[2]], WAX = [Q.wood[2], Q.wood[4], Q.wood[5], Q.bone[3], Q.bone[4], Q.gold[5]], DARK = [Q.night[0], Q.night[0], Q.stone[0], Q.stone[1]];
  var WIG = [Q.stone[0], Q.stone[1], Q.stone[2], Q.stone[3], Q.bone[1], Q.bone[2], Q.stone[5], Q.bone[3]];

  // ------------------------------------------------------------------------------------------------ the chisel
  var hh = NO, rr = null, aa = 1, zz = 0;
  function part(h, ramp, a) { if (h > hh && h > -1e5) { hh = h; rr = ramp; aa = a === undefined ? 1 : a; } }
  function ball(x, y, rx, ry, h) { var d = x * x / (rx * rx) + y * y / (ry * ry); return d < 1 ? h * sqrt(1 - d) : NO; }
  function limb(x, y, x0, y0, x1, y1, r0, r1) {                       // round stroke: height above its own axis; zz = how far along
    var dx = x1 - x0, dy = y1 - y0, t = cl(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)), r = r0 + (r1 - r0) * t, a = x - x0 - dx * t, b = y - y0 - dy * t, d = a * a + b * b;
    zz = t; return d < r * r ? 2 * sqrt(r * r - d) : NO;
  }
  function spr(x0, y0, x1, y1) { return { p: 0, ox: x0 * 2, oy: y0 * 2, w: (x1 - x0) * 2, h: (y1 - y0) * 2, img: R.Pix.make((x1 - x0) * 2, (y1 - y0) * 2), cv: null }; }
  // f(x, y) in units calls part(). q: { amb, ao, L: [[x, y, z, power], ...] lamps in units, rough }
  function* sculpt(l, f, q) {
    var w = l.w, h = l.h, n = w * h, H = new Float32Array(n), A = new Float32Array(n), S = [], C = new Uint8Array(n), x, y, i, j, v, gx, gy, k, e, L = q.L, m, a, b, c, o, d = l.img.d, r, step = max(4, floor(3400 / w)), ao = q.ao === undefined ? 0.06 : q.ao;
    for (y = 0, i = 0; y < h; y++) {
      for (x = 0; x < w; x++, i++) { hh = NO; f((x + l.ox) / 2, (y + l.oy) / 2); H[i] = hh; if (hh !== NO) { k = S.indexOf(rr); if (k < 0) k = S.push(rr) - 1; C[i] = k; A[i] = aa; } }
      if (y % step === step - 1) yield;
    }
    function at(x, y, v) { var u; if (x < 0 || y < 0 || x >= w || y >= h) return v; u = H[y * w + x]; return u === NO ? v - 2.4 : u; }
    for (y = 0, i = 0; y < h; y++) {
      for (x = 0; x < w; x++, i++) {
        v = H[i]; if (v === NO) continue;
        gx = cl((at(x + 1, y, v) - at(x - 1, y, v)) / 12 + 0.5) * 6 - 3; gy = cl((at(x, y + 1, v) - at(x, y - 1, v)) / 12 + 0.5) * 6 - 3;
        e = 1 / sqrt(1 + gx * gx + gy * gy); k = q.amb;
        for (j = 0; j < L.length; j++) { m = L[j]; a = m[0] * 2 - x - l.ox; b = m[1] * 2 - y - l.oy; c = m[2] * 2; o = (-gx * a - gy * b + c) * e / sqrt(a * a + b * b + c * c); if (o > 0) k += o * m[3]; }
        o = 0; if (ao) { for (j = 3; j < 9; j += 5) o += min(7, max(0, at(x + j, y, v) - v)) + min(7, max(0, at(x - j, y, v) - v)) + min(7, max(0, at(x, y + j, v) - v)) + min(7, max(0, at(x, y - j, v) - v)); }
        r = S[C[i]]; k = k * A[i] / (1 + o * ao) * r.length - 0.5 + (vn((x + l.ox) * 0.22, (y + l.oy) * 0.22, 5) - 0.5) * (q.rough === undefined ? 0.5 : q.rough); k = M.round(k);
        d[i] = r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
      }
      if (y % step === step - 1) yield;
    }
    l.img = l.img; return l;
  }
  function small(l, q) {                                               // out of focus: kept at 1/q size and drawn smooth
    var c = document.createElement('canvas'), g; Z.done(l); c.width = M.ceil(l.w / q); c.height = M.ceil(l.h / q); g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(l.cv, 0, 0, c.width, c.height); l.cv = c; l.soft = true; return l;
  }
  function glow(r, c0, c1) {                                           // a round light with no edge
    var c = document.createElement('canvas'), g, a, i; c.width = c.height = r * 2; g = c.getContext('2d'); a = g.createRadialGradient(r, r, 0, r, r, r); c0 = R.Pal.rgb[c0]; c1 = R.Pal.rgb[c1 === undefined ? 0 : c1] || c0;
    for (i = 0; i < 6; i++) a.addColorStop(i / 5, 'rgba(' + M.round(c0[0] + (c1[0] - c0[0]) * i / 5) + ',' + M.round(c0[1] + (c1[1] - c0[1]) * i / 5) + ',' + M.round(c0[2] + (c1[2] - c0[2]) * i / 5) + ',' + (1 - i / 5) * (1 - i / 5) + ')');
    g.fillStyle = a; g.fillRect(0, 0, r * 2, r * 2); return c;
  }

  // ------------------------------------------------------------------------------------------------ the hall: tables beyond tables
  var HAZE = [Q.night[0], Q.teal[0], Q.patina[0], Q.teal[1], Q.patina[1]];
  function* hall() {
    var l = Z.lay(0.12, -214, 0, -12, 192), y, r, i, s, w, x, b, hw, y0, q, SZ = [1.1, 1.8, 2.8, 4.2, 6.4, 9.4], Y = [-117, -114.5, -111, -105, -96, -82];
    for (y = l.oy; y < 0; y += 16) {
      Z.each(l, function (X, Y) {
        var v = -Y / 2, x = X / 2, u = abs(x - 90), f = sin(x * 0.42 + sin(x * 0.11) * 2 + v * 0.004 * (x - 90)), c, p = abs((u + 6) % 46 - 23);
        c = v < 118 ? 0.16 + 0.42 * smooth(60, 116, v) : 0.5 - 0.42 * smooth(118, 196, v);
        if (v > 118) c += p < 7 ? 0.1 - abs(p - 3) * 0.012 : 0.05 * f - 0.05;                           // hangings between pilasters
        if (v > 118 && v < 121) c += 0.1;
        c += (vn(X * 0.03, Y * 0.05, 3) - 0.5) * 0.12; return Z.tone(HAZE, c, X, Y, 0.2);
      }, l.ox, y, l.ox + l.w, y + 16); yield;
    }
    for (r = 0; r < 6; r++) {
      s = SZ[r]; y = Y[r]; w = s * 2.9; b = 96 / w; hw = 62 + r * 34;
      for (i = -M.ceil(hw / w); i <= hw / w; i++) {
        x = 90 + i * w + (r & 1) * w * 0.5; y0 = y - s * 0.4 + rnd(i, r, 4) * s * 0.3;
        Z.disc(l, x * 2, (y0 + s * 2.4) * 2, s * 2.5, r > 3 ? Q.stone[0] : Q.teal[0], s * 2.6);
        Z.disc(l, x * 2, y0 * 2 + s * 1.2, s * 1.9, (function (r) { return function (X, Y, u, v) { return u * u * 1.9 + (v - 0.1) * (v - 0.1) * 1.6 < 0.62 ? Q.night[0] : r > 3 ? (v < -0.62 ? Q.wood[2] : Q.wood[1]) : r > 1 ? Q.wood[1] : Q.teal[1]; }; })(r), s * 2.4);
      }
      for (x = 90 - hw; x < 90 + hw; x += 0.5) { Z.box(l, x * 2, (y + s * 2) * 2, 1, max(1, s * 0.9), sin(x * 9 / s) > 0.3 ? (r > 3 ? Q.stone[4] : Q.stone[3]) : r > 3 ? Q.stone[3] : Q.stone[2]); if (r > 2) Z.box(l, x * 2, (y + s * 2.45) * 2, 1, s * 2.6, sin(x * 5 / s) > 0.2 ? Q.stone[2] : Q.stone[1]); }
      for (i = -4; i < 5; i++) { x = 90 + i * w * 1.7 + w * 0.3; q = max(1, M.round(s * 0.45)); if (abs(x - 90) > hw) continue; if (r > 2) Z.box(l, x * 2, (y + s * 0.6) * 2, q, s * 2.8, Q.bone[3]); Z.box(l, x * 2, (y + s * 0.6) * 2 - q * 2.4, q, q * 2.4, r > 1 ? Q.gold[5] : Q.gold[4]); if (r > 2) Z.box(l, x * 2 - 1, (y + s * 0.6) * 2 - q, q + 2, q, Q.gold[3]); }
      yield;
    }
    return small(l, 2);
  }

  // ------------------------------------------------------------------------------------------------ the chair, and who sits in it
  // Units from the middle of the chair (x) and from the floor (y, negative is up). His candles stand to both sides, lower than his face.
  var TWO = [[-60, -92, 34, 0.5], [60, -92, 34, 0.5], [0, -190, 60, 0.12]];
  function chairShape(x, y) {
    var u = abs(x), v = -y, w, d, b;
    if (v < 10) return;
    w = v < 118 ? 45 + (v - 60) * 0.03 : 47 * sqrt(max(0, 1 - M.pow((v - 118) / 44, 2)));
    d = w - u; if (v > 118) d = min(d, (162 - v) * 1.4);
    if (d > 6.5) { b = (x + v) / 11; w = (x - v) / 11; b = abs(b - M.round(b)); w = abs(w - M.round(w)); d = min(b, w); part(2 + 9 * M.pow(d * 2, 0.6), VELVET, 0.86); b = (x + v) / 11 + 0.0; w = (x - v) / 11; b -= M.round(b); w -= M.round(w); d = sqrt(b * b + w * w); if (d < 0.11) part(9 - d * 20, GILT, 0.7); }
    else if (d > 0) { b = v > 118 ? M.atan2(x, v - 118) * 44 : v; part(6 + 5 * sqrt(max(0, 1 - M.pow((d - 3.2) / 3.3, 2))) + (d > 1.4 && d < 5 ? 1.6 * sin(b * 0.9 + (d - 3.2) * 0.8) : 0), GILT, 0.72); }
    part(ball(u - 45, v - 122, 5.4, 5.4, 11) + 4, GILT, 0.8); part(ball(u - 45, v - 129.5, 2.6, 3.4, 6) + 4, GILT, 0.8);
    if (v > 152) { d = sqrt(x * x + (v - 156) * (v - 156)); if (d < 13) { b = M.atan2(x, v - 153); part(8 + 3 * abs(sin(b * 5.5)) + 4 * sqrt(max(0, 1 - d * d / 170)), GILT, 0.8); } }      // a shell
  }
  function hostShape(x, y) {
    var u = abs(x), v = -y, h, w, d;
    h = ball(x, v - 26, 47, 58, 40); if (h !== NO) { d = u - 3 - (v - 26) * 0.2; part(h, COAT, 0.86); }
    h = limb(u, v, 6, 84, 38, 66, 13, 17); if (h !== NO) part(h + 2, COAT, 1.02);
    w = 4 + (v - 34) * 0.26; if (v > 20 && v < 86 && u < w) { h = 41 - u * u * 0.02; d = ((x + v * 0.5) * 0.24 % 1 + 1) % 1; h += abs(d - 0.5) < 0.1 && abs(((x - v * 0.5) * 0.24 % 1 + 1) % 1 - 0.5) < 0.2 ? 1 : 0; part(h, WINE, 0.5); d = (v + 100) % 8 - 4; if (u < 1.5 && u * u + d * d < 2) part(h + 3, GILT, 0.9); }
    if (v > 22 && v < 92) { d = u - min(w, 13.5); h = v < 66 ? 3 + (v - 34) * 0.2 : v < 69 ? 6 : max(0, 9.5 - (v - 69) * 0.3); if (d > -0.5 && d < h) part(46 - d * 0.4 + (d > h - 1 ? 1.2 : 0), COAT, d > h - 1.2 ? 1.6 : 1.2); }      // lapels
    h = limb(u, v, 40, 63, 57, 31, 17, 15); if (h !== NO) part(h + 4 + 0.7 * sin(zz * 9 + u * 0.3), COAT, 1);
    h = limb(u, v, 57, 29, 15, 15, 14, 8.5); if (h !== NO) part(h + 14 + 1.0 * sin(zz * 11 + v * 0.3), COAT, 1.05);
                                                                        // lace
    h = limb(u, v, 23, 17, 18.5, 15.8, 10, 9.6); if (h !== NO) part(h + 25, COAT, 1.25); d = abs(u - 21 + (v - 16) * 0.2); if (d < 1.3 && abs(v - 16) < 9 && ((v + 40) % 5) < 2.4) part(50, GILT, 0.9);
    // the cravat: three falls of lace
    for (d = 0; d < 3; d++) { w = 10.5 - d * 1.6; h = v - (62 + d * 7.5); if (h > -abs(sin(x * 0.9 + d)) * 1.6 && h < 10 && u < w * (0.72 + 0.3 * (1 - h / 10))) part(47 + d * 2 + 1.7 * sin(x * 1.15 + d * 1.7) - h * 0.25, LINEN, 0.76); }
    h = ball(x, v - 86.5, 7.5, 4.2, 6); part(h + 52, LINEN, 0.7); if (v > 86 && v < 98 && u < 12.5 && u > 2 + (v - 86) * 0.55) part(47 + (13 - u) * 0.3, LINEN, 0.62);
    h = ball(x, v - 86.5, 2.4, 2.4, 3); part(h + 58, WINE, 0.95);
  }
  // Units from the middle of the face. Nobody has seen it: a wig, a dark, and what the glasses catch.
  function headShape(x, y) {
    var u = abs(x), v = -y, h, k, d;
    h = ball(x, v - 5, 19, 25, 26); if (h !== NO) part(h + 1.5 * sin(sqrt(x * x + (v + 26) * (v + 26)) * 1.05), WIG, 0.74);
    for (k = 0; k < 3; k++) { d = sqrt((u - 18.5 + k) * (u - 18.5 + k) * 0.62 + (v - 7 + k * 8.4) * (v - 7 + k * 8.4)); if (d < 4.7) part(22 + sqrt(22.1 - d * d) * 1.9 + 1.1 * sin(d * 3.2), WIG, 0.76); }
    if (x * x / 156 + (v - 0.5) * (v - 0.5) / 324 < 1) { hh = 18 - sqrt(max(0, 1 - x * x / 156 - (v - 0.5) * (v - 0.5) / 324)) * 5; rr = DARK; aa = 0.5; }
  }

  // ------------------------------------------------------------------------------------------------ gloves
  // One finger: two joints. The gloves are the only clean thing he shows.
  function finger(x, y, x0, y0, x1, y1, x2, y2, r, z, a) { var h = limb(x, y, x0, y0, x1, y1, r, r * 0.95); if (h !== NO) part(h + z, LINEN, a); h = limb(x, y, x1, y1, x2, y2, r * 0.95, r * 0.78); if (h !== NO) part(h + z, LINEN, a); }
  function folded(k) { return function (x, y) {                        // k 0, 1: at rest, a finger up; 2, 3: apart, together
    var i, s, a = 0.86, o = k === 2 ? 5 : k === 3 ? 0.6 : 0, h, u;
    for (s = -1; s < 2; s += 2) {
      if (k < 2) {                                                    // one hand laid on the other
        if (s < 0) { h = limb(x, y, 15, -5, -3, -6.4, 4.8, 5.4); if (h !== NO) part(h, LINEN, a * 0.9); for (i = 0; i < 3; i++) finger(x, y, -4, -8.6 + i * 3, -9, -7.4 + i * 2.7, -12.5, -4.2 + i * 1.6, 1.5, 3, a * 0.86); }
        else { h = limb(x, y, -15, -6, -3, -9.4, 4.8, 5.2); if (h !== NO) part(h + 6, LINEN, a); for (i = 0; i < 4; i++) finger(x, y, 0.6 - i * 0.5, -12.6 + i * 2.7, 5.4 - i * 0.5, -12.6 + i * 2.9 - (k && i === 0 ? 2.2 : 0), 9.4 - i * 0.8, -9.8 + i * 2.6 - (k && i === 0 ? 4.6 : 0), 1.72, 13 - i * 0.6, a); }
      } else { h = ball(x - s * (6 + o), y + 7, 6.6, 5.6, 9); part(h + (s > 0 ? 1 : 0), LINEN, a); for (i = 0; i < 4; i++) finger(x, y, s * (5 + o), -10 + i * 2, s * (2.6 + o), -14 + i * 1.6, s * (1.2 + o * 0.7), -18.4 + i * 1.8, 1.4, 6 + i, a); }
      u = x * s - o; h = limb(u, y, 15, -4.8, 18.5, -4, 5.6, 7); if (h !== NO) part(h + 3 + 1.5 * sin((y + 6) * 1.9), LINEN, 0.72);
    }
  }; }
  // A decanter and the hand round it; its lip is at 0, 0 and the arm goes away up and to the right.
  function pourShape(x, y) {
    var h, d, i, t;
    h = limb(x, y, 0.4, -1, 11, -11, 1.9, 2.6); if (h !== NO) part(h + 7, SILVER, 0.74); h = limb(x, y, -0.4, -0.2, 1.4, -1.8, 2.7, 2.4); if (h !== NO) part(h + 8, SILVER, 0.85);
    d = (x - 20.5) * (x - 20.5) + (y + 18.5) * (y + 18.5); if (d < 132) { h = sqrt(132 - d); t = (x - 20.5) * 0.7 - (y + 18.5) * 0.7; part(h + 7, y > -21.5 ? WINE : SILVER, y > -21.5 ? 0.62 : 0.5); if (abs((x * 0.7 + y * 0.7 + 60) % 5 - 2.5) < 0.35 || abs((t + 60) % 5 - 2.5) < 0.35) part(h + 8, SILVER, 0.62); }
    h = limb(x, y, 28, -34, 34, -28, 8.4, 8.6); if (h !== NO) part(h + 9, LINEN, 0.7);
    for (i = 0; i < 4; i++) finger(x, y, 26 + i * 2.4, -31 + i * 3, 18 + i * 2.6, -27.5 + i * 3.4, 15.6 + i * 2.9, -21 + i * 2.6, 2.4, 14 + i, 0.72);
    finger(x, y, 27, -36, 19, -36.5, 13, -31, 2.5, 15, 0.72);
    h = limb(x, y, 35, -34, 40, -39, 11, 12); if (h !== NO) part(h + 8 + 1.7 * sin((x + y) * 1.2 + (x - y) * 0.2), LINEN, 0.55);
    h = limb(x, y, 42, -42, 74, -84, 13, 19); if (h !== NO) part(h + 9 + 2 * sin(zz * 21 + x * 0.12), COAT, 1.05 - zz * 0.35); h = limb(x, y, 41, -41, 44, -45, 13.4, 13.8); if (h !== NO) part(h + 11, COAT, 1.2); d = abs(x * 0.72 - y * 0.7 - 61); if (d < 1 && (y + 200) % 5 < 2 && h !== NO) part(h + 13, GILT, 0.9);
  }
  function pinchShape(x, y) {                                          // finger and thumb on a knob at 0, 0
    var h, i;
    for (i = 3; i > 0; i--) finger(x, y, 6 + i * 5, -29, 11 + i * 5, -16, 6 + i * 4.4, -8, 3, 6 - i, 0.62);
    finger(x, y, 2, -31, -6, -16, -1.6, -1.6, 3.2, 12, 0.74); finger(x, y, 10, -29, 9, -14, 2.4, -1.4, 3, 9, 0.7);
    part(ball(x - 10, y + 33, 13, 10, 18), LINEN, 0.7); h = limb(x, y, 17, -42, 20, -48, 12, 13); if (h !== NO) part(h + 1.8 * sin((x * 0.4 - y) * 1.4) + 2, LINEN, 0.55); h = limb(x, y, 21, -52, 34, -92, 15, 20); if (h !== NO) part(h + 4 + 2 * sin(zz * 20), COAT, 1);
  }

  // ------------------------------------------------------------------------------------------------ the guests
  // As big as houses, all in the hood of the one who stands on the table. Faces the right; flipped for the other side.
  function guestShape(x, y) {
    var v = -y, h, w;
    h = ball(x, v - 4, 34, 48, 34); if (h !== NO) part(h + 3 * sin(x * 0.42 + v * 0.05 * (x < 0 ? -1 : 1)), HOOD, 0.8);
    h = limb(x, v, -24, 30, -4, 8, 8.5, 7); if (h !== NO) part(h + 22 + 1.6 * sin(zz * 12), HOOD, 0.85); h = limb(x, v, 25, 30, 6, 7, 8.5, 7); if (h !== NO) part(h + 24 + 1.6 * sin(zz * 12), HOOD, 0.95);
    w = 0; h = ball(x - 2, v, 5, 4.4, 8); part(h + 40 + w, WIG, 0.6);
  }
  function cowlShape(x, y) {                                           // from the middle of the hood
    var v = -y, d = (x + v * 0.1) * (x + v * 0.1) / 290 + v * v / 440, a, h;
    if (v > 12) { a = x + (v - 12) * 0.55; if (abs(a) < (27 - v) * 0.85) d = min(d, 0.72 + abs(a) * 0.01); }
    if (d < 1) part(30 * sqrt(1 - d) + 1.8 * sin(x * 0.55 + v * 0.18) + 1.2 * sin(v * 0.5 - x * 0.2), HOOD, 0.86);
    a = x - 5.4; h = v + 3; d = a * a / 88 + h * h / 170; if (d < 1.24) { if (d > 1) part(34, HOOD, 1.1); else { hh = 14; rr = DARK; aa = 0.4; } }
  }
  function gob(x, y, k) { var v = -y, u = abs(x), w = v < 1.4 ? 3.6 : v < 6 ? 0.9 : v < 14.5 ? 1.2 + 4 * sqrt(max(0, 1 - M.pow((13 - v) / 7, 2))) : 0; if (v >= 0 && u < w) part(k + sqrt(w * w - u * u) * 1.6, v > 12.6 ? WINE : GILT, v > 12.6 ? 0.8 : 0.8); }
  function armShape(k) { return function (x, y) {                      // from the shoulder; k 1 lifted, 2 high, 3 at the lips
    var h, a = k === 1 ? [7, -10] : k === 2 ? [8, -26] : [2, -15], b = k === 1 ? [9, -20] : k === 2 ? [8, -47] : [-13, -29];
    gob(x - b[0] - 1, y - b[1] + 1, 12);
    h = limb(x, y, 0, 0, a[0], a[1], 8.4, 6.4); if (h !== NO) part(h + 1.6 * sin(zz * 9), HOOD, 0.95); h = limb(x, y, a[0], a[1], b[0], b[1], 6.4, 5); if (h !== NO) part(h + 2 + 1.4 * sin(zz * 11), HOOD, 1);
    part(ball(x - b[0], y - b[1] + 3, 3.6, 3.2, 7) + 14, WIG, 0.72); for (h = 0; h < 3; h++) finger(x, y, b[0] + 2.4, b[1] - 1.6 - h * 1.7, b[0], b[1] - 1.6 - h * 1.7, b[0] - 2, b[1] - 1.8 - h * 1.7, 0.9, 20, 0.6);
  }; }

  // ------------------------------------------------------------------------------------------------ silver, wax, porcelain
  var WICK = [[-17, -84], [-9, -97], [0, -106], [9, -97], [17, -84]];     // from the foot, on the cloth
  function candelabra(x, y) {
    var u = abs(x), v = -y, w, i, d, s, h;
    w = v < 2 ? 11.5 : v < 4 ? 10 : v < 9 ? 2 + (9 - v) * (9 - v) * 0.24 : 1.15; if (v >= 0 && v < 80) { s = [16, 30, 47, 62, 74]; for (i = 0; i < 5; i++) { d = abs(v - s[i]); if (d < 3) w = max(w, 1.2 + (i === 2 ? 3 : 1.9) * sqrt(1 - d * d / 9)); } if (u < w) part(sqrt(w * w - u * u) * 2 + (v < 9 ? 0.7 * sin(v * 2.4) : 0), GILT, 0.82); }
    for (i = 0; i < 5; i++) {
      s = WICK[i]; h = -s[1]; d = abs(s[0]);
      if (d && x * s[0] > 0 && u < d + 1) { w = d > 12 ? 47 + 10 * M.pow(u / d, 3) * 1.6 - 9 * sin(u / d * PI) : 62 + 13 * M.pow(u / d, 2) * 0.9 - 6 * sin(u / d * PI); if (abs(v - w) < 1.1) part(5 - abs(v - w) * 2, GILT, 0.85); if (d > 12 && abs(u - 7) + abs(v - w + 3) < 2.4) part(4, GILT, 0.7); }
      w = x - s[0]; d = h - 20;                                                                                                       // pan, socket, candle
      if (v > d - 4 && v < d - 1.6 && abs(w) < 4.4 - (d - 1.6 - v) * 1.2) part(8 + sqrt(20 - w * w), GILT, 0.9); if (v >= d - 1.7 && v < d + 1 && abs(w) < 2) part(9 + sqrt(4 - w * w) * 2, GILT, 0.8);
      if (v >= d + 1 && v < h - 1.6 + 0.6 * sin(w * 1.7 + i)) { if (abs(w) < 1.75) part(8 + sqrt(3.1 - w * w) * 1.6, WAX, 0.5 + 0.42 * smooth(d, h, v)); else if (abs(w) < 2.4 && v < h - 3 - 5 * rnd(i, w > 0 ? 1 : 2, 8) && v > h - 12 + 4 * rnd(i, w > 0 ? 3 : 4, 8)) part(8, WAX, 0.7); }
    }
  }
  function chandelier(x, y) {                                          // hangs from 0, 0; its wicks are at -28 + i * 14, 7
    var u = abs(x), w, i, a;
    w = y < 2 ? 1.6 : y < 22 ? 1.2 + 2 * max(0, 1 - abs(y - 12) / 4) : y < 29 ? 3.6 * sqrt(max(0, 1 - (y - 24) * (y - 24) / 26)) : 0; if (y >= 0 && u < w) part(5 + sqrt(w * w - u * u) * 2, GILT, 0.8);
    a = 21 + 4.4 * sin(u / 28 * PI) - M.pow(u / 28, 5) * 6; if (u < 29 && abs(y - a) < 1.2) part(5 - abs(y - a) * 2, GILT, 0.85); if (abs(y - 19.4) < 0.8 && u < 30) part(3 + (x * 1.1 % 2 > 1 ? 1 : 0), GILT, 0.7);
    for (i = 0; i < 5; i++) { w = x + 28 - i * 14; if (y > 13.6 && y < 16 && abs(w) < 4 - (y - 13.6)) part(8, GILT, 0.9); if (y > 8 && y < 13.8 && abs(w) < 1.6) part(7 + sqrt(2.6 - w * w) * 2, WAX, 0.9 - (y - 8) * 0.05); a = i * 14 - 28; if (abs(w) < 1 && y > 16 && y < 26 && i !== 2) part(ball(w, y - 24, 1, 2, 3) + 4, SILVER, 0.9); }
  }
  function domeShape(x, y) {                                           // 0, 0 the middle of its lower edge; the knob at -68
    var v = -y, u, w, h, n;
    if (v >= 0 && v < 5) { w = 37; if (abs(x) < w) part(16 + 2 * sin(v * 1.6) + sqrt(w * w - x * x) * 0.3, SILVER, 0.8); }
    else if (v < 60) { w = 34 * sqrt(max(0, 1 - M.pow((v - 5) / 55, 2))); if (abs(x) < w) { n = x / w; u = n * n * 0.6 + M.pow((v - 5) / 55, 2) * 0.5; h = 40 * sqrt(max(0, 1 - u)); part(h, SILVER, n < -0.5 && n > -0.66 && v < 44 ? 1.6 : n > 0.62 && n < 0.7 && v < 40 ? 1.2 : v > 13 && v < 15 ? 0.45 : v < 30 && abs(n) < 0.42 ? 0.5 - 0.1 * sin(x * 0.3) : 0.72); } }
    part(ball(x, v - 60, 5, 2.4, 5) + 20, GILT, 0.85); part(ball(x, v - 65, 4.2, 4.6, 8) + 22, GILT, 0.95);
  }
  function plateShape(ry) { return function (x, y) { var d = sqrt(x * x / 225 + y * y / (ry * ry)); if (d < 1) part(d > 0.97 ? 3 : d > 0.66 ? 3 + (d - 0.66) * 5 : 2.6, d > 0.88 && d < 0.94 ? GILT : LINEN, d > 0.88 && d < 0.94 ? 0.75 : d > 0.64 && d < 0.7 ? 0.62 : 0.86); }; }
  function pome(x, y) {                                                // a pomegranate
    var h = ball(x, y - 0.6, 5.6, 5.2, 11); part(h + 0.5 * sin(x * 1.4), WINE, 0.86); if (y < -3.6 && y > -7.4 && abs(x) < 1.2 - (y + 3.6) * 0.45 && !(abs(x) < 0.6 - (y + 5) * 0.4 && y < -5.6)) part(12, WINE, 1.0);
  }
  function pomeHalf(x, y) { var d = x * x / 24 + y * y / 27, h; if (x < -1.6 && d < 1) part(8 * sqrt(1 - d), WINE, 0.8); else if (d < 1) { h = abs(sin(x * 2.1 + y * 0.7) * sin(y * 1.9 - x * 0.6)); part(9 + h * 2, d > 0.8 ? WAX : WINE, d > 0.8 ? 0.7 : h > 0.4 ? 0.98 : 0.55); } }
  function cupShape(x, y) { var v = 7 - y, u = abs(x), w = v < 1.4 ? 3.6 : v < 6 ? 0.8 + max(0, 1 - abs(v - 4)) : v < 14 ? 1.2 + 4 * sqrt(max(0, 1 - M.pow((12.6 - v) / 6.6, 2))) : 0; if (v >= 0 && u < w) part(sqrt(w * w - u * u) * 1.8, SILVER, v > 12.8 ? 1.1 : abs(v - 9.6) < 0.4 ? 0.5 : 0.8); }
  function spoonShape(x, y) { var h = limb(x, y, -24, 0, 18, 0, 1.1, 1.1); if (h !== NO) part(h + 2, SILVER, 0.8); part(ball(x + 28, y, 6, 2.4, 4), SILVER, 0.8); h = ball(x - 26, y, 9.4, 5.2, 4); if (h !== NO) { h = ball(x - 26, y, 8, 4, 3); part(h === NO ? 4 : 4 - h, SILVER, h === NO ? 0.95 : 0.62); } }
  function forkShape(x, y) {                                           // lies on the cloth, seen from low down: tines to the right
    var u = y * 2.1, h = limb(x, u, -52, 0, 24, 0, 4.6, 2.2), i; if (h !== NO) part(h, SILVER, 0.62); h = ball(x - 30, u, 12, 9, 8); if (h !== NO && x < 34) part(h, SILVER, 0.66); for (i = -3; i < 4; i += 2) if (x > 30 && x < 58 && abs(u - i * 2.7) < 1.5 - (x > 54 ? (x - 54) * 0.3 : 0)) part(5, SILVER, 0.68);
  }
  function knifeShape(x, y) { var u = y * 2.1, h = limb(x, u, 14, 0, 52, 0, 3.4, 4.6); if (h !== NO) part(h, SILVER, 0.62); if (x > -58 && x < 14) { h = min(7.5, (x + 60) * 0.6); if (u > -4.6 && u < -4.6 + h + 2.6) part(4 + (u + 5) * 0.35 + (u > h - 4 ? -2.4 : 0), SILVER, u > h - 3.4 ? 0.98 : 0.56); } part(ball(x - 13, u, 2.4, 5.6, 6), SILVER, 0.7); }
  function fruit(x, y) {                                               // a dish nobody has touched for years; its foot is at 0, 0
    var v = -y, u = abs(x), w, i, h, a;
    w = v < 2 ? 15 : v < 8 ? 3 + (8 - v) * 0.5 : 0; if (v >= 0 && u < w) part(sqrt(w * w - u * u), SILVER, 0.6); if (v >= 8 && v < 18) { w = 12 + 20 * sqrt(max(0, 1 - M.pow((18 - v) / 10, 2))); if (u < w) part(sqrt(w * w - u * u) * 0.9 + 8 + (v > 16 ? 3 : 0) + sin(x * 0.8), SILVER, v > 16 ? 0.72 : 0.55); }
    if (v > 15) { h = v; for (i = 0; i < 4; i++) { w = [-20, -7, 9, 20][i]; a = [24, 27, 25, 23][i]; part(ball(x - w, v - a, 8.4, 8, 16) + (i & 1 ? 4 : 0), i === 2 ? HOOD : WINE, i === 2 ? 1.3 : 0.62); } for (i = 0; i < 17; i++) { w = -13 + (i * 7) % 27; a = 34 + ((i * 5) % 9) - abs(w) * 0.25; part(ball(x - w, v - a, 3.2, 3.2, 6) + 12 + i % 3, COAT, 1.35); } v = h; }
    for (i = 0; i < 6; i++) { w = 22 + i * 2.2; a = 15 - i * 3.4; part(ball(x - w, v - a, 2.8, 2.8, 5) + 22 + i, COAT, 1.3); }
  }
  function cardShape(k) { return function (x, y) {                     // a place card, folded: whose cup this is
    var v = -y, u = abs(x), a, d, h;
    if (v < 0 || v > 11 || u > 8.4 - v * 0.08) return; part(8 - v * 0.25, LINEN, u > 7.4 || v < 0.8 || v > 10.4 ? 0.62 : 0.78);
    a = v - 5.6; hh = max(hh, 0);
    if (k) { d = x * x / 9.6 + a * a / (a > 0 ? 15 : 20); if (d < 1) { part(9, d > 0.72 ? WINE : DARK, 0.6); if (d < 0.72 && !(abs(u - 1.2) < 0.7 && abs(a - 0.6) < 0.55) && !(u < 0.8 && abs(a + 2) < 0.3)) part(9.4, LINEN, 1); } }
    else { d = x * x / 13 + a * a / (a > 0 ? 17 : 14); if (a > 2.6 && u < (5 - a) * 1.6) d = min(d, 0.9); if (d < 1) part(9, HOOD, 0.84); h = x * x / 5 + (a + 0.7) * (a + 0.7) / 7.4; if (h < 1) { hh = 9; rr = DARK; aa = 0.4; } }
  }; }

  // ------------------------------------------------------------------------------------------------ the two cups: clear glass
  var FOOT = -9, RIM = 55, BOWL = 28, UNIT = 3.6;                       // where they stand, height of rim and of the bowl's floor, rows of wine in a notch
  function prof(v) { return v < 1 ? 11.5 : v < 3 ? 11 - (v - 1) * 2.6 : v < 6 ? 2 + (6 - v) * (6 - v) * 0.4 : abs(v - 15) < 3 ? 1.5 + 2.2 * sqrt(1 - (v - 15) * (v - 15) / 9) : v < BOWL - 3 ? 1.5 : v < BOWL ? 1.5 + (v - BOWL + 3) * 0.9 : v < 43 ? 4 + 10.4 * sqrt(1 - M.pow((43 - v) / 16, 2)) : 14.4 - (v - 43) * 0.07; }
  function* cups(K) {                                                  // sprites whose 0, 0 is the middle of the bowl, 42 above the foot
    var b = spr(-17, -17, 17, 43), f = spr(-17, -17, 17, 43), w0 = spr(-17, -17, 17, 43), w1 = spr(-17, -17, 17, 43), X, Y, x, v, w, n, e, c, s;
    for (Y = -34; Y < 86; Y++) for (X = -34; X < 34; X++) {
      x = X / 2 + 0.25; v = 42 - Y / 2; if (v < 0 || v > RIM + 1.6) continue; w = prof(min(v, RIM)); n = x / w; e = w - abs(x); s = null;
      if (v > RIM - 1.7) { c = x * x / (14.2 * 14.2) + (v - RIM) * (v - RIM) / 2.6; if (c < 1.0 && c > 0.8) Z.set(v > RIM ? b : f, X, Y, v > RIM ? Q.steel[2] : x < -4 && x > -11 ? Q.steel[4] : Q.steel[3]); else if (c < 0.8) Z.set(b, X, Y, Q.stone[1]); if (v > RIM) continue; }
      if (abs(n) > 1) continue;
      if (v < BOWL + 0.6) {                                            // foot and stem: solid glass
        c = v < 3 ? 0.36 + 0.3 * (n < -0.3 && n > -0.7 ? 1 : 0) - 0.16 * abs(n) + (v < 0.6 ? -0.2 : 0) : n < -0.5 ? 0.5 : n < -0.1 ? 0.78 : n < 0.35 ? 0.24 : n < 0.7 ? 0.46 : 0.3; if (v > 12 && v < 18) c += 0.08 * sin(v * 4);
        Z.set(f, X, Y, Z.tone([Q.night[0], Q.teal[0], Q.steel[0], Q.steel[1], Q.steel[2], Q.steel[3], Q.steel[4]], c, X, Y, 0.2)); continue;
      }
      Z.set(b, X, Y, n > 0.4 && n < 0.8 ? Q.teal[0] : Q.stone[0]);
      if (e < 0.75) s = n < 0 ? Q.steel[3] : Q.steel[2]; else if (e < 1.3) s = Q.steel[1];
      else if (n > -0.74 && n < -0.62 && v > 35 && v < 51) s = v > 48 || v < 38 ? Q.steel[3] : Q.steel[4]; else if (n > -0.56 && n < -0.52 && v > 38 && v < 49) s = Q.steel[2]; else if (n > 0.7 && n < 0.76 && v > 37 && v < 46) s = Q.steel[2];
      c = (v - BOWL - 1) / UNIT; if (c > 0.6 && c < 7.3 && abs(c - M.round(c)) < 0.08 && e > 1.2 && (n > 0.42 && n < (M.round(c) === 5 ? 0.99 : 0.7) || n > 0.8)) s = Q.steel[3];         // seven lines cut in the glass
      if (s) Z.set(f, X, Y, s);
      if (e > 0.7) { c = 0.3 + 0.34 * n * n + 0.22 * smooth(12, 0, v - BOWL) * (1 - abs(n)) + (n < -0.3 && n > -0.6 ? 0.1 : 0) + (vn(X * 0.16, Y * 0.1, 8) - 0.5) * 0.12; Z.set(w0, X, Y, Z.tone([Q.cloth[0], Q.cloth[1], Q.cloth[1], Q.cloth[1], Q.cloth[2], Q.cloth[3]], c + 0.1, X, Y, 0.1)); Z.set(w1, X, Y, Z.tone([Q.cloth[1], Q.cloth[2], Q.cloth[2], Q.cloth[3], Q.cloth[4]], c + 0.1, X, Y, 0.1)); }
    }
    yield; K.cupB = Z.done(b); K.cupF = Z.done(f); K.wine = Z.done(w0); K.hot = Z.done(w1);
  }

  // ------------------------------------------------------------------------------------------------ the cloth, and the plate they stand on
  function dish(x, y) { return sqrt((x - 90) * (x - 90) / (92 * 92) + (y - 0.6) * (y - 0.6) / 72); }
  function* cloth(K) {
    var l = Z.floorLay(36, -14, 10), s = Z.floorLay(36, -14, 10), h, t, y;
    l.ox = s.ox = -72 * 2; l.w = s.w = 334 * 2; l.img = R.Pix.make(l.w, l.h); s.img = R.Pix.make(s.w, s.h);
    for (y = -28; y < 20; y += 4) {
      Z.each(l, function (X, Y) {
        var x = X / 2, y = Y / 2, q = Z.plane(l, X, Y), u = q.u, v = q.v, d = dish(x, y), c = 0.6 + 0.012 * y - 0.0009 * abs(x - 90), a;
        if (y < -13) return Q.stone[2];
        if (d > 1) {
          a = abs(((u + v * 0.9) / 13 % 1 + 1) % 1 - 0.5) + abs(((u - v * 0.9) / 13 % 1 + 1) % 1 - 0.5); c += a > 0.42 && a < 0.58 ? 0.045 : a < 0.14 ? 0.045 : 0;             // damask
          a = ((u - 20) % 58 + 58) % 58; c += a < 0.7 ? -0.12 : a < 1.6 ? 0.09 : 0; a = sin(u * 0.21 + sin(v * 0.3) * 1.3); c += a > 0.8 ? 0.03 : 0;                                 // the folds it was ironed in
          if (d < 1.05 && y > -2) c -= 0.2; else if (d < 1.03) c -= 0.1;
        } else {
          c = d > 0.985 ? 0.9 : d > 0.955 ? 0.7 : d > 0.79 ? 0.76 + (y < 0 ? -0.08 : 0.05) : d > 0.75 ? (y < 0 ? 0.55 : 0.9) : 0.7 + 0.04 * sin(x * 0.05 + y * 0.35);
          if (d > 0.93 && d < 0.95) return y > 0 ? Q.bronze[3] : Q.bronze[2];
          if (d > 0.82 && d < 0.91) { a = M.atan2((y - 0.6) / 8.5, (x - 90) / 92) * 14; if (sin(a) * (d - 0.865) > 0.011 * abs(cos(a))) return Q.teal[1]; }               // a painted border
        }
        if (y > 9) c = 0.84; return Z.tone(LINEN, c, X, Y, 0.3);
      }, l.ox, y, l.ox + l.w, y + 4); yield;
      Z.each(s, function (X, Y) {                                       // what has been spilled since the host took an interest
        var x = X / 2, y = Y / 2, a = vn(x * 0.045 + 3, 1.5, 21), b = vn(x * 0.16, y * 0.3, 22), e = a * 1.25 + b * 0.3 - 0.86 - abs(y - 1) * 0.012; if (y < -12.5 || e < 0) return;
        return e < 0.025 ? Q.cloth[0] : e < 0.09 || b > 0.62 && y > -8 ? Q.cloth[2] : Q.cloth[1];
      }, s.ox, y, s.ox + s.w, y + 4); yield;
    }
    K.top = Z.done(l); K.topRed = Z.done(s);
    l = Z.lay(1.28, 10, 58, -84, 262); s = Z.lay(1.28, 10, 58, -84, 262);
    for (y = 20; y < 116; y += 12) {
      Z.each(l, function (X, Y) {
        var x = X / 2, y = Y / 2 - 10, f = sin(x * 0.27 + sin(x * 0.071) * 2.3), g = sin(x * 0.62 + 1 + y * 0.01), s = ((x % 9) + 9) % 9 - 4.5, c = 0.5 + 0.17 * f * min(1, 0.3 + y / 12) + 0.05 * g - y * 0.0066, e = 5.6 + 1.9 * cos(s / 4.5 * PI);
        if (y < 1) c = 0.74; else if (y < e) { c += 0.11; if (abs(s) < 1.1 && abs(y - 4.4) < 1.1 || abs(abs(s) - 3) < 0.7 && abs(y - 3) < 0.7) c -= 0.3; if (y > e - 0.8) c += 0.1; } else if (y < e + 1.4) c -= 0.2;                           // lace over the edge
        return Z.tone(LINEN, c, X, Y, 0.3);
      }, l.ox, y, l.ox + l.w, y + 12);
      Z.each(s, function (X, Y) { var x = X / 2, y = Y / 2 - 10, a = vn(x * 0.045 + 3, 1.5, 21) * 1.25 + 0.15 - 0.98, b = vn(x * 0.5, 3, 23), n = 46 * b * b * vn(x * 0.09, 5, 24) * 2.4; if (a < 0 || y > 3 + n) return; return y > n + 1.6 ? Q.cloth[0] : b > 0.6 ? Q.cloth[2] : Q.cloth[1]; }, s.ox, y, s.ox + s.w, y + 12); yield;
    }
    K.hem = Z.done(l); K.hemRed = Z.done(s);
  }

  // ------------------------------------------------------------------------------------------------ flames: six pictures in a row, 7 x 11 units each
  function flames() {
    var l = spr(0, 0, 42, 11), i, x, y, v, w, s, d;
    for (i = 0; i < 6; i++) for (y = 0; y < 22; y++) for (x = 0; x < 14; x++) {
      v = (20 - y) / 18; if (v < 0 || v > 1) continue; s = sin(i * 2.1 + v * 3.4) * v * 2.1; w = 3.3 * sqrt(v * 3 > 1 ? 1 : v * 3) * M.pow(1 - v, 0.62) * (1 + 0.1 * sin(i * 1.7)) + 0.35; d = abs(x + 0.5 - 7 - s) / w; if (d > 1) continue;
      Z.set(l, i * 14 + x, y, v < 0.13 && d < 0.6 ? Q.night[4] : d < 0.52 && v < 0.72 ? Q.gold[5] : d < 0.8 && v < 0.88 ? Q.ember[4] : v > 0.8 ? Q.ember[3] : Q.gold[3]);
    }
    return Z.done(l);
  }

  function* build(K) {
    var ONE = [[-40, -60, 50, 0.72], [60, -30, 40, 0.18]], S1 = { amb: 0.2, L: ONE, ao: 0.04 }, H = { amb: 0.1, L: TWO }, l, i, q;
    function* make(x0, y0, x1, y1, f, q) { var l = spr(x0, y0, x1, y1); yield* sculpt(l, f, q); return Z.done(l); }
    K.WICK = WICK; K.FOOT = FOOT; K.RIM = RIM; K.BOWL = BOWL; K.UNIT = UNIT; K.prof = prof;
    yield* cups(K); K.flame = flames(); yield;
    yield* cloth(K);
    K.hall = yield* hall();
    K.chair = yield* make(-52, -170, 52, -10, chairShape, { amb: 0.12, L: TWO, rough: 0.12 });
    K.host = yield* make(-74, -98, 74, -6, hostShape, { amb: 0.1, L: TWO });
    K.head = yield* make(-24, -31, 24, 24, headShape, { amb: 0.12, L: [[-60, 14, 30, 0.52], [60, 14, 30, 0.52], [0, -70, 40, 0.12]] });
    q = { amb: 0.2, L: [[-50, -80, 40, 0.42], [50, -80, 40, 0.42], [0, -40, 40, 0.16]], ao: 0.07 };
    K.fold = []; for (i = 0; i < 4; i++) K.fold.push(yield* make(-26, -22, 26, 2, folded(i), q));
    K.cand = yield* make(-23, -108, 23, 2, candelabra, { amb: 0.24, L: [[-20, -130, 30, 0.4], [30, -110, 24, 0.4]], ao: 0.03 });
    K.card = [yield* make(-9, -12, 9, 1, cardShape(0), S1), yield* make(-9, -12, 9, 1, cardShape(1), S1)];
    K.gBody = yield* make(-36, -53, 36, 2, guestShape, q = { amb: 0.12, L: [[70, -60, 40, 0.7], [-40, -120, 50, 0.16]] });
    K.gHood = yield* make(-22, -28, 24, 24, cowlShape, { amb: 0.12, L: [[70, -20, 34, 0.7], [-40, -80, 50, 0.16]] });
    K.gArm = [null]; for (i = 1; i < 4; i++) K.gArm.push(yield* make(-24, -66, 20, 10, armShape(i), q));
    K.fruit = yield* make(-36, -46, 40, 1, fruit, S1); K.fork = yield* make(-59, -6, 60, 6, forkShape, S1); K.knife = yield* make(-60, -4, 58, 5, knifeShape, S1);
    K.apple = yield* make(-7, -8, 7, 7, pome, S1); K.half = yield* make(-6, -6, 6, 6, pomeHalf, S1); K.cup1 = yield* make(-6, -8, 6, 8, cupShape, S1); K.spoon = yield* make(-36, -7, 37, 7, spoonShape, S1);
    K.plate = []; for (i = 0; i < 4; i++) K.plate.push(yield* make(-16, -16, 16, 16, plateShape([2.4, 6, 11, 14.6][i]), S1));
    K.chand = yield* make(-34, -1, 34, 31, chandelier, { amb: 0.26, L: [[-30, -20, 30, 0.5], [30, -20, 30, 0.3]], ao: 0.03 });
    K.dome = yield* make(-38, -71, 38, 1, domeShape, { amb: 0.14, L: [[-60, -90, 60, 0.5], [70, -40, 40, 0.24]], ao: 0.03, rough: 0.1 });
    l = { amb: 0.16, L: [[-40, 10, 50, 0.56], [60, -60, 40, 0.2]] }; K.pour = yield* make(-4, -106, 70, 4, pourShape, l); K.pinch = yield* make(-14, -108, 46, 4, pinchShape, l);
    l = spr(-34, 0, 34, 52);                                           // our side of the table: more hoods, seen from behind
    yield* sculpt(l, function (x, y) { var w = y < 24 ? 14.5 * sqrt(max(0, 1 - M.pow((20 - min(y, 20)) / 20, 2))) : 14.5 + (y - 24) * 1.7; if (abs(x) < min(w, 33)) part(sqrt(max(0, w * w - x * x)) * 1.7 + sin(x * 0.6 + y * 0.1) * 1.4, HOOD, 0.62); }, { amb: 0.02, L: [[0, -60, -8, 0.95]], ao: 0 }); K.near = small(l, 3); yield;
    K.red = glow(24, Q.cloth[4], Q.cloth[2]); K.warm = glow(20, Q.gold[3], Q.ember[2]); K.shade = glow(24, Q.night[0]);
    return K;
  }
  R.Art.FEAST6 = { build: build };
})(globalThis.RIVAL = globalThis.RIVAL || {});
