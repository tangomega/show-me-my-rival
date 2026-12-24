// SHOW ME MY RIVAL - rooms 1 and 6 (ROOMS.md 3, LOOK6.md): THE NAVE, a dusk cathedral on the way to its great doors, and
// BLOOD MOON, a hill of white flowers under a moon with a sleeping face.
//
// Painted at two pixels to a game unit with the brushes of src/art/paint7.js, so this file comes after it in tools/build.js.
// The eye stands 52 units above the floor: what has its foot on row y has the parallax 1 + y / 52, so walls, pews and flags
// are one room. Stone is carved first and lit second (relief). Each room is built once, by a generator that yields between
// layers: R.Art.PLACE7.room_nave / room_moon, so place7idle('room_moon') can paint it ahead of time and prime() finishes it.
// Nothing is allocated in a frame. The rooms' light is at the end of each part (R.Art.LIGHT6).
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, exp = M.exp, PI = M.PI, min = M.min, max = M.max, floor = M.floor, round = M.round;
  var Z = R.Art.paint7, Q = R.Pal.R7, HEX = R.Pal.hex, cl = Z.cl, smooth = Z.smooth, mix = Z.mix, rnd = Z.rnd, half = Z.half;
  var W = 180, EYE = 52, NO = -1e6, NT = null, al = 1;

  function num(v, d) { return typeof v === 'number' && v === v ? v : d; }
  // ------------------------------------------------------------------------------------------------ brushes both rooms share
  // Whoever paints ahead of time gives it a moment now and then: every long loop stops after some 5 ms and goes on later.
  var since = 0;
  function late() { var t = performance.now(); if (t - since < 5) return false; return true; }
  function* noise() {                                                  // one tileable sheet of soft noise, 256 x 256
    var o, n, s, x, y, i, j, u, v, a = 0.5, lat, k, sum;
    if (NT) return; sum = new Float32Array(65536);
    for (o = 0, n = 8; o < 5; o++, n *= 2, a *= 0.55) {
      s = 256 / n; lat = new Float32Array(n * n); for (k = 0; k < n * n; k++) lat[k] = rnd(k, o, 57);
      for (y = 0; y < 256; y++) { if (late()) { yield; since = performance.now(); } for (x = 0; x < 256; x++) {
        i = floor(x / s); j = floor(y / s); u = x / s - i; v = y / s - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        sum[y * 256 + x] += a * mix(mix(lat[j * n + i], lat[j * n + (i + 1) % n], u), mix(lat[(j + 1) % n * n + i], lat[(j + 1) % n * n + (i + 1) % n], u), v);
      } }
    }
    for (k = 0; k < 65536; k++) sum[k] = cl((sum[k] / 1.056 - 0.5) * 1.7 + 0.5);
    NT = sum;
  }
  function nz(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function nzs(x, y) { var i = floor(x), j = floor(y), u = x - i, v = y - j; return mix(mix(nz(i, j), nz(i + 1, j), u), mix(nz(i, j + 1), nz(i + 1, j + 1), u), v); }
  // the border between two tones follows soft noise, so it reads as a brush, not as grain
  function tn(r, v, X, Y) { var i = round(v * r.length - 0.5 + (nz(X * 3 + 40, Y * 3) - 0.5) * 0.7); return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i]; }
  // f(x, y) in units -> height in fine pixels or NO; al = how light the stone itself is there.
  // q: { amb, c: [dx, dy, dz, power, mask], w: the same for the warm light, ao, ramp, warm }
  function* relief(l, x0, y0, x1, y1, f, q) {
    var a = max(0, floor(x0 * 2) - l.ox), b = min(l.w, M.ceil(x1 * 2) - l.ox), c = max(0, floor(y0 * 2) - l.oy), d = min(l.h, M.ceil(y1 * 2) - l.oy);
    var w = b - a, h = d - c, n = w * h, H, B, x, y, i, v, e, gx, gy, k, C = q.c, V = q.w, cc, ww, L, dd = l.img.d, o, X, Y;
    if (w < 3 || h < 3) return;
    H = new Float32Array(n); B = new Float32Array(n);
    for (y = 0, i = 0; y < h; y++) { if (late()) { yield; since = performance.now(); } for (x = 0; x < w; x++, i++) { al = 1; H[i] = f((x + a + l.ox) / 2, (y + c + l.oy) / 2); B[i] = al; } }
    function at(x, y, m) { var v; if (x < 0 || y < 0 || x >= w || y >= h) return m; v = H[y * w + x]; return v === NO ? m - 3 : v; }
    for (y = 0, i = 0; y < h; y++) { if (late()) { yield; since = performance.now(); } for (x = 0; x < w; x++, i++) {
      v = H[i]; if (v === NO) continue; X = x + a + l.ox; Y = y + c + l.oy;
      gx = (at(x + 1, y, v) - at(x - 1, y, v)) / 2; gy = (at(x, y + 1, v) - at(x, y - 1, v)) / 2; L = 1 / sqrt(1 + gx * gx + gy * gy);
      cc = max(0, (-gx * C[0] - gy * C[1] + C[2]) * L) * C[3]; ww = V ? max(0, (-gx * V[0] - gy * V[1] + V[2]) * L) * V[3] : 0;
      e = 0; for (k = 0; k < 8; k++) { o = k < 4 ? 3 : 8; e += min(7, max(0, at(x + ((k & 3) === 0 ? o : (k & 3) === 1 ? -o : 0), y + ((k & 3) === 2 ? -o : (k & 3) === 3 ? o : 0), v) - v)); }
      e = 1 / (1 + e * (q.ao || 0.07)); if (V && V[4]) ww *= V[4](X, Y); if (C[4]) cc *= C[4](X, Y);
      k = B[i] * e; o = (q.amb + cc) * k + ww * k * 0.8;
      dd[(y + c) * l.w + x + a] = tn(ww * k * 0.8 > 0.2 + (cc + q.amb) * k * 0.5 && q.warm ? q.warm : q.ramp, o, X, Y);
    } }
  }
  function* each(l, f) { for (var y = l.oy; y < l.oy + l.h; y += 6) { if (late()) { yield; since = performance.now(); } Z.each(l, f, undefined, y, undefined, min(y + 6, l.oy + l.h)); } }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var cr = 0, cg = 0, cb = 0, ca = 0;                                  // a soft picture in true colour, from f(x, y) -> cr cg cb ca
  function soft(w, h, f) {
    var c = canvas(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data, x, y, i = 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, i += 4) { ca = 0; f(x, y); if (ca > 0) { d[i] = min(1, cr) * 255; d[i + 1] = min(1, cg) * 255; d[i + 2] = min(1, cb) * 255; d[i + 3] = min(1, ca) * 255; } }
    g.putImageData(id, 0, 0); return c;
  }
  function glow(r, g, b, n, p) { return soft(n, n, function (x, y) { var u = (x - n / 2 + 0.5) / (n / 2), v = (y - n / 2 + 0.5) / (n / 2), d = sqrt(u * u + v * v); if (d >= 1) return; cr = r; cg = g; cb = b; ca = M.pow(1 - d, p); }); }
  function small(l, q) {                                               // bake a layer, then keep it at 1/q size: drawn smooth, it is out of focus
    var c, g; Z.done(l); c = canvas(M.ceil(l.w / q), M.ceil(l.h / q)); g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(l.cv, 0, 0, c.width, c.height); l.cv = c; return l;
  }
  function own(x0, y0, w, h, p) { return { p: p || 0, ox: x0 * 2, oy: y0 * 2, w: w * 2, h: h * 2, img: R.Pix.make(w * 2, h * 2), cv: null }; }   // a sprite, in units
  function at(g, l, x, y) { g.drawImage(l.cv, half(x) + l.ox / 2, half(y) + l.oy / 2, l.w / 2, l.h / 2); }
  function mod(v, p) { v %= p; return v < 0 ? v + p : v; }
  function tile(g, l, period, scroll, fy) { g.drawImage(l.cv, half(l.ox / 2 - mod(scroll, period)), half(fy + l.oy / 2), l.w / 2, l.h / 2); }
  // a floor under the camera: one slanted picture gives every row its own parallax. cx may be taken modulo the pattern's period
  function ground(g, l, cx, fy) { g.save(); g.transform(1, 0, -cx / EYE, 1, -cx, fy); g.drawImage(l.cv, l.ox / 2, l.oy / 2, l.w / 2, l.h / 2); g.restore(); }
  var pu = 0, ps = 0, pv = 0;                                          // where a floor pixel lies: across, scale, depth
  function plane(X, Y) { ps = 1 + Y / 2 / EYE; pu = (X / 2 - 90) / ps + 90; pv = EYE / ps; }
  function onFloor(u, y, cx) { return (u - cx - 90) * (1 + y / EYE) + 90; }
  var mb = 0;                                                          // the block one stands on, 0..1
  function mason(x, y, s, w, px) {                                     // height of ashlar: courses of s units, blocks about w wide; px: repeats after px units
    var j = floor(y / s), m = px ? round(px / w) : 1e9, a, i, dx, dy = y - j * s;
    if (px) w = px / m; a = x + (j & 1) * w * 0.5; i = floor(a / w); a -= i * w; i = mod(i, m);
    dx = min(a, w - a); dy = min(dy, s - dy); mb = rnd(i, j, 8); dx = min(dx, dy);
    return (dx < 0.5 ? -2.4 + dx * 3 : 0) + (mb - 0.5) * 1.6;
  }
  function pointed(x, y, hw, spring, R1) {                            // signed distance to a pointed arch, > 0 inside the opening
    x = abs(x); if (y > spring) return hw - x; y -= spring; var c = R1 - hw; return R1 - sqrt((x + c) * (x + c) + y * y);
  }
  function fill(g, c, x, y, w, h) { g.fillStyle = HEX[c]; g.fillRect(half(x), half(y), w, h); }
  function flick(t, s) { return 0.86 + 0.09 * sin(t * 9.1 + s) + 0.05 * sin(t * 23.7 + s * 3.1); }

  // ================================================================================================================
  // 1. THE NAVE. Lamp: the evening behind the glass, then the day behind the doors. Dark: plum. Accent: candle gold,
  //    which means ground that is banked.
  // ================================================================================================================
  var FAR = 92, MID = 48, BAY = 72, ROW = 12;                          // periods of the aisle, the arcade, the nave, the pews
  var PILLARS = [102, 174, 246, 318];                                  // world x of the piers the fight can pass; the one at 30 is the player's from the start
  var DOOR_L = 58, DOOR_HW = 34, DOOR_S = -72, DOOR_R = 56;            // the portal: half width, spring, radius of its arch
  var STONE = [Q.stone[0], Q.stone[1], Q.violet[0], Q.stone[2], Q.stone[2], Q.stone[3], Q.stone[3], Q.stone[4], Q.stone[4], Q.stone[5]];
  var SUNLIT = [Q.stone[1], Q.cloth[0], Q.wood[1], Q.wood[2], Q.wood[3], Q.wood[4], Q.gold[3], Q.gold[4]];
  var DUSK = [Q.violet[1], Q.violet[2], Q.cloth[2], Q.cloth[3], Q.ember[2], Q.ember[3], Q.gold[3], Q.gold[4]];
  var RUG = [Q.cloth[0], Q.cloth[0], Q.cloth[1], Q.cloth[1], Q.cloth[2], Q.cloth[2], Q.cloth[3]];
  var OAK = [Q.wood[0], Q.wood[1], Q.wood[1], Q.wood[2], Q.wood[2], Q.wood[3], Q.wood[4]];
  var N = null, LIT = [1, 1, 0, 0, 0, 0], litT = -1;                   // LIT[0] stands at -42, LIT[1] at 30, then the four of PILLARS

  // --- the glass. (u, y) from the axis of a window whose sill is at 0 and whose glass is 72 high -> stone height, or NO and gc, gv
  var gc = 0, gv = 0;
  function bar(d, w) { return d < w ? 3 * sqrt(1 - d * d / (w * w)) + 2 : NO; }
  function windowAt(u, y, id) {
    var a = abs(u), d = pointed(u, y, 13, -50, 22), s = u < 0 ? 0 : 1, m, q, i, w, e;
    if (d < 0) return 9; if (d < 1.2) return bar(1.2 - d, 1.3);
    m = a - 6.6;                                                       // two lights under an eye
    q = sqrt(u * u + (y + 62.5) * (y + 62.5));
    if (q < 4.6) { if (q > 3.8) return 3; gc = q < 1.4 ? 3 : 1; gv = q < 1.4 ? 0.2 : 0.06; if (abs(M.atan2(u, y + 62.5) * 4 / PI % 1) < 0.08 && q > 1.4) { gc = 9; } return NO; }
    e = pointed(m, y, 5.4, -48, 8); if (e < 0) return y < -50 && a > 1 && d > 2.6 && q > 6 ? (gc = 2, gv = -0.05, NO) : 3; if (e < 0.5) return 3;
    // glass: a border of small panes, then a standing figure under a canopy: a hood in one light, a white mask in the other
    if (e < 1.7) { if (abs((y / 4.2 + 40) % 1 - 0.5) > 0.43 || e > 1.45) { gc = 9; return NO; } i = floor(y / 4.2); gc = (i & 1) ? 1 : 3; gv = -0.02 + (rnd(i, s, id) - 0.5) * 0.16; return NO; }
    w = y > -8 ? 4.4 : y > -30 ? 2.2 + (y + 30) * 0.07 : y > -34 ? 2.5 - (-30 - y) * 0.22 : 0;
    if (y > -41 && y < -33.5) { q = sqrt(m * m + (y + 36.5) * (y + 36.5) * 0.62); if (q < 2.9) { if (q > 2.4) { gc = 9; return NO; } if (s ^ (id & 1)) { gc = y > -39.5 && q < 2 ? 5 : 4; gv = 0.1; } else { gc = q < 1.4 && y > -38 ? 7 : 6; gv = 0; } return NO; } if (q < 4.3) { gc = 3; gv = 0.12; return NO; } }
    if (abs(m) < w && y > -33.5) {
      if (w - abs(m) < 0.35 || abs((y + abs(m) * 0.9 + 80) / 7.5 % 1 - 0.5) < 0.05) { gc = 9; return NO; }
      if (abs(m) < 0.6 && y > -28 && y < -6) { gc = 3; gv = 0.08; return NO; }
      gc = s ^ (id & 1) ? 4 : 6; gv = (abs(m) < 1.2 ? 0.08 : -0.06) - (y > -10 ? 0.06 : 0); return NO;
    }
    i = floor(y * 0.24 + m * 0.3 + 60); q = floor(y * 0.24 - m * 0.3 + 60); if (abs((y * 0.24 + m * 0.3 + 60) % 1 - 0.5) > 0.445 || abs((y * 0.24 - m * 0.3 + 60) % 1 - 0.5) > 0.445) { gc = 9; return NO; }
    gc = 0; gv = (rnd(i, q, id + 3) - 0.5) * 0.26; return NO;
  }
  function paneTone(y, X, Y) {                                         // evening behind it: embers at the sill, violet at the head
    var v = cl(-y / 72), k = 0.95 - v * 0.95 + gv + (nz(X * 2, Y * 2) - 0.5) * 0.14;
    if (gc === 9) return Q.cloth[0]; if (gc === 0) return tn(DUSK, k * 0.8, X, Y); if (gc === 1) return tn(Q.cloth, 0.38 + k * 0.42, X, Y); if (gc === 2) return tn(Q.violet, 0.3 + k * 0.3, X, Y);
    if (gc === 3) return tn(Q.gold, 0.42 + k * 0.42, X, Y); if (gc === 4) return tn(Q.cloth, 0.26 + k * 0.3, X, Y); if (gc === 5) return tn(Q.bone, 0.52 + k * 0.4, X, Y); if (gc === 6) return tn(Q.wood, 0.2 + k * 0.45, X, Y); return Q.cloth[0];
  }
  function* aisle() {
    var l = Z.lay(0.3, -148, -34, 0, W + FAR), sill = -52;
    function H(x, y) {
      var i = floor(x / 46), u = x - i * 46 - 23, d = pointed(u, y - sill, 13, -50, 22), h, s;
      if (y < sill && d > -5) { if (d > 0) return windowAt(u, y - sill, i & 1); al = 0.9; return d > -2 ? 5 : 7 + 2 * sin((-d - 2) / 3 * PI); }
      if (y > sill && y < sill + 2.4) { al = 1.3; return 9; }
      if (y > sill + 2.4) { s = abs(mod(u, 11.5) - 5.75); al = 0.7; return pointed(s, y, 4, -41, 6) > 0 ? -3 : 1; }
      h = mason(x, y, 7, 15.3, FAR); al = (0.68 + mb * 0.24) * (0.7 + 0.3 * smooth(-150, -60, y)); return h;
    }
    yield* relief(l, 0, -148, W + FAR, -34, H, { amb: 0.14, c: [0.5, -0.5, 0.6, 0.26], w: [0, -0.8, 0.4, 0.16, function (X, Y) { return smooth(-116, -96, Y); }], ao: 0.07, ramp: STONE, warm: SUNLIT });
    yield* each(l, function (X, Y, v) { if (v) return; var x = X / 2, i = floor(x / 46), y = Y / 2 - sill; windowAt(x - i * 46 - 23, y, i & 1); return paneTone(y, X, Y); });
    return Z.done(l);
  }
  // the slim arcade between the aisle and the nave
  function* arcade() {
    var l = Z.lay(0.6, -148, -18, 0, W + MID);
    yield* relief(l, 0, -148, W + MID, -18, function (x, y) {
      var u = mod(x, MID) - 24, a = abs(u), h = NO, d, e, w, k;
      if (y < -90) {
        d = pointed(24 - a, y, 20.4, -90, 27); if (d > 0) return NO;
        if (d > -5) { al = 0.85; return d > -1.6 ? 4 + 2 * sin(-d / 1.6 * PI) : 7 + 2.4 * sin((-d - 1.6) / 3.4 * PI); }
        h = mason(x, y, 8, 16, MID); al = 0.5 + mb * 0.2; return h + 2;
      }
      e = y < -84 ? 2.2 - abs(y + 87) * 0.4 : y > -26 ? 1.6 : 0; w = 3.4 + e; if (a > w) return NO; al = y > -60 ? 0.7 : 0.85;
      if (e) return 8 + 4 * sqrt(1 - a * a / (w * w)) + (y < -84 ? 1.4 * abs(sin(u * 1.4)) : 0);
      for (k = -1; k < 2; k++) { d = (u - k * 2.2) / 1.35; if (d * d < 1) h = max(h, (k ? 3 : 5) + 3.6 * sqrt(1 - d * d)); } return h === NO ? 1 : h;
    }, { amb: 0.12, c: [0.7, -0.3, 0.5, 0.36], w: null, ao: 0.05, ramp: STONE });
    return Z.done(l);
  }
  // --- the nave itself: arches over the fight, and the piers that carry them, each in three states
  var SPR = -92, SHAFT = [0, 3.5, 8, 5.2, 2.2, 5];
  function* arches() {
    var l = Z.lay(1, -182, SPR, 0, W + BAY);
    yield* relief(l, 0, -182, W + BAY, SPR, function (x, y) {
      var u = mod(x - 30 + 36, BAY) - 36, r = 36 - abs(u), d = pointed(r, y, 27, SPR, 37), h, i, s;
      if (d > 0) return NO; al = 0.95 + (nz(x * 2, y * 2) - 0.5) * 0.3;
      if (d > -9) { i = M.atan2(y - SPR + 4, r + 10) * 9; if (abs(i - round(i)) < 0.04) al *= 0.7; return d > -2.4 ? 5 + 3.4 * sqrt(max(0, 1 - M.pow(d / 1.2 + 1, 2))) : d > -3.4 ? 3 : d > -6.6 ? 9 + 4 * sqrt(max(0, 1 - M.pow((d + 5) / 1.6, 2))) : 8; }
      if (y > -146 && y < -139) { al = 0.95; return y > -141 ? 12 : 14 + 2 * sin((y + 146) / 5 * PI) + (abs(mod(x, 4) - 2) < 1.1 && y > -143.5 ? 3 : 0); }       // a string course of beads
      if (y < -148 && abs(u) > 5) { s = abs(mod(u + 36, 15.5) - 7.75); d = pointed(s, y, 5.4, -166, 8); if (y > -176 && d > 0) { al = 0.32; return -8; } if (d > -1.8) { al = 0.8; return 6 + 2 * sin(-d / 1.8 * PI); } }          // the gallery
      if (abs(u) < 5) return 8 + 6 * sqrt(1 - u * u / 25);              // the shafts go on up
      h = mason(x + 6, y, 9, 18, BAY); al = (0.62 + mb * 0.18) * (y < -146 ? 0.8 : 1); return h;
    }, { amb: 0.15, c: [0.25, 0.7, 0.5, 0.42], w: null, ao: 0.05, ramp: STONE });
    return Z.done(l);
  }
  function pierH(u, y) {
    var a = abs(u), k, h = NO, d, r, e = 0;
    if (y > -13) e = 1.2 + (y > -10 ? 1.6 : 0) + (y > -4 ? 1.4 : 0); if (y < SPR + 11) e = y < SPR + 4 ? 3.2 : y < SPR + 5.2 ? 1.4 : (SPR + 11 - y) * 0.36;
    if (a > 8 + e) return NO; al = 0.86 + (nz(u * 3 + 11, y * 0.7) - 0.5) * 0.3 - 0.18 * smooth(-70, -20, y);
    if (y > -4) return 11 + (y < -3 ? 1.5 : 0); if (y > -10) return 9 + 2 * sin((y + 10) / 6 * PI);
    if (y < SPR + 4) return y < SPR + 1 ? 14 : 12 + 1.4 * sin(y * 2);
    for (k = 0; k < 6; k += 3) { r = SHAFT[k + 1] + e * 0.5; d = (a - SHAFT[k]) / r; if (d * d < 1) h = max(h, SHAFT[k + 2] + r * 1.6 * sqrt(1 - d * d)); }
    if (y < SPR + 11) h += 1.8 * abs(sin(u * 0.95)) * smooth(SPR + 11, SPR + 4, y) + 1;
    else if (abs(y + 40) < 1.6) h += 2.4 * sqrt(1 - (y + 40) * (y + 40) / 2.6); else if (mod(y + 400, 15) < 0.5) h -= 1.4;
    return h;
  }
  function* pier(k) {                                                  // k 0 whole, 1 bitten, 2 the middle of it is gone
    var l = own(-13, SPR, 26, 96, 1);
    yield* relief(l, -13, SPR, 13, 4, function (u, y) {
      var h = pierH(u, y), d, a, b; if (h === NO || y > 0) return NO;
      if (k === 1) {
        d = sqrt(u * u * 0.9 + (y + 27) * (y + 27) * 0.4) + (nz(u * 9, y * 9) - 0.5) * 5; if (d < 7) { al = 0.8; return h - (7 - d) * 1.9; }
        a = u - 1 - sin(y * 0.55) * 2 - (y + 27) * 0.12; if (abs(a) < 0.45 && y < -30 && y > -62) return h - 4; a = u + 2 + sin(y * 0.7) * 1.6; if (abs(a) < 0.4 && y > -22 && y < -8) return h - 4;
      }
      if (k === 2) {
        a = -56 + (nz(u * 11, 9) - 0.5) * 14 - u * 0.5; b = -14 + (nz(u * 11, 70) - 0.5) * 8 + u * 0.5; if (y > a && y < b) return NO;
        if (y <= a && y > a - 3) { al = 0.6; return h - 3 - (nz(u * 12, y * 12) * 4); } if (y >= b && y < b + 2.4) { al = 1.3; return h - 1 - nz(u * 12, y * 12) * 4; }
      }
      return h;
    }, { amb: 0.13, c: [0.75, -0.25, 0.45, 0.42, function (X, Y) { return 0.75 + 0.35 * smooth(-40, -170, Y); }], w: null, ao: 0.05, ramp: STONE });
    return Z.done(l);
  }
  function rimlight(p) {                                              // the side of a pier that faces the doors, in their light: laid over it
    var l = own(-13, SPR, 26, 96, 1), id = p.cv.getContext('2d').getImageData(0, 0, p.w, p.h).data, w = p.w;
    Z.each(l, function (X, Y) {
      var x = X - l.ox, y = Y - l.oy, k; if (!id[(y * w + x) * 4 + 3]) return;
      for (k = 1; k < 9; k++) if (x + k >= w || !id[(y * w + x + k) * 4 + 3]) break;
      return k < 2 ? Q.gold[4] : k < 3 ? Q.gold[3] : k < 5 && (Y & 31) > 1 ? Q.wood[4] : k < 7 && nz(X * 5, Y * 2) > 0.42 ? Q.wood[3] : undefined;
    });
    return Z.done(l);
  }
  function rubble() {
    var l = own(-24, -12, 48, 18, 1), i, q, x, y, r;
    for (i = 0; i < 34; i++) {
      q = rnd(i, 1, 71) * 2 - 1; x = q * 20 * (0.5 + rnd(i, 4, 71) * 0.5); r = 1.4 + (1 - abs(q)) * rnd(i, 2, 71) * 4; y = 3.4 - i * 0.02 - (1 - abs(x) / 22) * (33 - i) * 0.22 + i * 0.05;
      (function (x, y, r, i) { Z.poly(l, [(x - r) * 2, y * 2, (x - r * 0.7) * 2, (y - r * 0.9) * 2, (x + r * 0.2) * 2, (y - r * 1.3) * 2, (x + r) * 2, (y - r * 0.5) * 2, (x + r * 0.9) * 2, (y + 0.4) * 2], function (X, Y) { return tn(STONE, 0.42 + (y - r * 0.6 - Y / 2) * 0.2 + (x - X / 2) * 0.05 + rnd(i, 5, 71) * 0.14, X, Y); }); })(x, y, r, i);
    }
    Z.rim(l, 0, -1, Q.stone[4]); return Z.done(l);
  }
  function corona() {                                                 // an iron ring of five candles that hangs on a pier; drawn from its middle
    var l = own(-16, -11, 32, 22, 1), i, x, h, y;
    Z.each(l, function (X, Y) { var x = X / 2 / 13.6, y = Y / 2, a = abs(x), d; if (a > 1) return; d = 2.6 * sqrt(1 - a * a); if (abs(y + d) < 0.5) return Q.stone[2]; if (y > d - 0.4 && y < d + 1.5) return y > d + 0.9 ? Q.stone[0] : a > 0.92 ? Q.bronze[1] : tn(Q.bronze, 0.62 - (y - d) * 0.22 - abs(x + 0.3) * 0.2, X, Y); });
    for (i = -1; i < 2; i += 2) for (y = 2; y < 8; y += 0.5) Z.dot && Z.set(l, i * (12.6 - y * 1.7) * 2, (y - 0.5) * 2, Q.stone[1]);
    for (i = 0; i < 5; i++) { x = WICK[i * 2]; h = WICK[i * 2 + 1]; Z.each(l, function (X, Y) { var u = X / 2 - x, y = Y / 2; if (abs(u) < 1.3 && y > h + (abs(u) > 0.8 ? 0.5 : 0) && y < 2.6 * sqrt(1 - x * x / 186) + 0.4) return tn([Q.wood[2], Q.wood[3], Q.wood[4], Q.bone[3], Q.bone[4]], 0.95 - (y - h) * 0.07 - (u > 0.3 ? 0.3 : u < -0.9 ? 0.2 : 0), X, Y); }); }
    return Z.done(l);
  }
  var WICK = [-11, -5, -5.6, -7.5, 0, -9, 5.6, -6, 11, -7];
  var FW = 12, FH = 18, FS = 6;                                        // flames: 5 leanings of 6 frames
  function flames() {
    var im = R.Pix.make(FW * FS, FH * 5), s, k, x, y, t, c, w, u;
    for (s = 0; s < 5; s++) for (k = 0; k < FS; k++) for (y = 0; y < FH; y++) for (x = 0; x < FW; x++) {
      t = y / (FH - 3 + sin(k * 2.1) * 2); if (t > 1) continue; c = FW / 2 - 0.5 + (s - 2) * t * t * 4 + sin(k * PI / 3 + t * 4.2) * t * 1.1;
      w = (2.3 * M.pow(sin(PI * M.pow(cl(t * 0.93 + 0.07), 0.62)), 0.9)); u = abs(x - c) / max(0.3, w); if (u > 1.12) continue;
      im.d[(s * FH + FH - 1 - y) * im.w + k * FW + x] = t < 0.1 ? Q.night[4] : u > 0.78 || t > 0.86 ? Q.ember[3] : u > 0.5 || t > 0.62 ? Q.gold[4] : t < 0.2 ? Q.ember[4] : Q.gold[5];
    }
    return R.Pix.toCanvas(im);
  }
  function flame(g, x, y, s, i, t) { g.drawImage(N.fl, (floor(t * 8.3 + i * 2.7) % FS) * FW, s * FH, FW, FH, half(x) - 3, half(y) - 8.5, 6, 9); }

  // --- the pews: carved ends in a row, dark, just behind the fight
  function* pews(far) {
    var l = Z.lay(far ? 0.72 : 0.88, -24, -5, 0, W + ROW * 6);
    yield* relief(l, 0, -24, W + ROW * 6, -5, function (x, y) {
      var u = mod(x, ROW) - 5, b = -6.5, w, d; al = 0.8;
      if (y > b) return NO;
      d = sqrt((u + 1) * (u + 1) + (y + 21) * (y + 21)); if (d < 1.7) { al = 1; return 8 + 2 * sqrt(1 - d * d / 2.9); }
      if (y > -19.6) { w = y < -15 ? 2.2 + (y + 19.6) * 0.1 : 3.4 - sin((y + 15) / 8.5 * PI) * 0.7; if (abs(u + 1) < w) { d = pointed(u + 1, y, 1.7, -13, 2.6); return d > 0 && y < -8.4 ? 4 : 8 - (w - abs(u + 1) < 0.5 ? 2 : 0); } }
      if (y > -18.4 && y < -17) return 3; if (y > -12.4 && y < -11) { al = 0.7; return 2; } if (y > -17 && y < -12.4) { al = 0.3; return 0; }
      return NO;
    }, { amb: 0.1, c: [0.4, -0.8, 0.35, 0.34], w: null, ao: 0.06, ramp: far ? [Q.stone[0], Q.stone[0], Q.wood[0], Q.stone[1], Q.wood[1], Q.wood[1], Q.wood[2]] : OAK });
    return Z.done(l, far);
  }
  // --- the floor: worn flags, the long carpet, and the windows lying on it in coloured light
  function rugTone(v, u, X, Y) {                                      // v 0..1 across the carpet, u along it (repeats after 72)
    var n = nz(u * 3 * 256 / 216, v * 60), t = 0.48 + (n - 0.5) * 0.3, a = abs(v - 0.5) * 2, m, d;
    if (a > 0.93) return tn(RUG, 0.1, X, Y); if (a > 0.76 && a < 0.87) return tn(Q.gold, 0.4 + (n - 0.5) * 0.3, X, Y); if (a > 0.7 && a < 0.76) return Q.cloth[0];
    m = abs(mod(u, 18) / 9 - 1); d = m + a * 1.25; if (abs(d - 0.8) < 0.055 || d < 0.16) return Q.gold[2]; if (d < 0.4 && d > 0.3) return Q.cloth[0];
    if (d < 0.8) t -= 0.1; return tn(RUG, t - smooth(0.4, 0.8, nz(u * 256 / 72, 40 + v * 12)) * 0.12, X, Y);
  }
  function patchAt(u, v) {                                            // the light of a two light window, thrown long; 0..1
    var a = mod(u + (v - 44) * 0.7 + 14, BAY) - 36, m = abs(abs(a) - 6.4), e = pointed(m, -(v - 36) * 1.6, 5.4, -30, 8);
    if (v < 37 || e < 0) return 0; if (abs(mod(v * 0.8, 3) - 1.5) < 0.12 || abs(mod(a * 0.45 + v * 0.4, 2) - 1) < 0.07) return 0.35; return cl(0.55 + e * 0.3) * (0.7 + rnd(floor(v * 0.27), floor(a * 0.23), 5) * 0.5);
  }
  function* flags() {
    var y0 = -36, y1 = 48, x1 = W + BAY * 2, l = Z.lay(1, y0, y1, -8, x1);
    yield* each(l, function (X, Y) {
      plane(X, Y); var y = Y / 2, s = 11, row = floor(pv / s), w = 18, a = pu + (row & 1) * 9, i = floor(a / w), b = pv - row * s, r, v, n, e, tu = 0.5 / ps, tv = 0.5 / ps / ps, p = patchAt(pu, pv), c;
      a -= i * w; i = mod(i, 4); r = rnd(i, row, 21); n = nz(pu * 256 / 72 + r * 80, pv * 4);
      if (y > 5.5 && y < 20.5) { v = (y - 5.5) / 15; if (p > 0.1 && v > 0.12 && v < 0.88) { c = rugTone(v, pu, X, Y); return c === Q.gold[2] ? Q.gold[3] : c === Q.cloth[0] ? Q.cloth[2] : p > 0.5 ? Q.cloth[4] : Q.cloth[3]; } return rugTone(v, pu, X, Y); }
      if (y >= 20.5 && y < 21.5) return Q.stone[0];
      v = 0.36 + (r - 0.5) * 0.15 + (n - 0.5) * 0.16; e = min(a, w - a);
      if (y > -9 && (b < tv * 1.5 || a < tu * 1.4)) return p > 0.1 ? Q.cloth[1] : Q.stone[0];
      if (b > s - tv * 1.8) v += 0.14; if (e < tu * 2.5) v += a < e + 0.01 ? 0.05 : -0.05;
      v -= smooth(18, 46, y) * 0.2 + smooth(-6, -26, y) * 0.2; if (y < -8) v = v * 0.5 + 0.06;
      if (p > 0.1) return tn([Q.cloth[1], Q.violet[2], Q.cloth[2], Q.cloth[3], Q.ember[2], Q.ember[3], Q.gold[3]], v * 0.4 + p * 0.42, X, Y);
      return tn(STONE, v, X, Y);
    });
    return Z.done(l);
  }

  // --- the end of the nave: a wall, a deep portal, two leaves of oak, and what is behind them
  function portal(u, y) { return pointed(u, y, DOOR_HW, DOOR_S, DOOR_R); }
  function* endWall() {
    var l = own(-DOOR_L, -182, 158, 183, 1);
    function rose(u, y) {
      var r = sqrt(u * u + y * y), a = M.atan2(u, -y), n = floor(a / PI * 6 + 6.5), s = a - (n - 6) * PI / 6, p = r * cos(s), q = r * sin(s), d;
      if (r > 21) return 3; if (r > 19.6) return 6; if (r < 3) { gc = 3; gv = 0.2; return NO; } if (r < 4.4) return 5;
      d = p > 14 ? 3.6 - sqrt(q * q + (p - 14) * (p - 14)) : 0.2618 * p - abs(q); if (d < 0.6) return d > -0.5 ? 6 : 4;
      if (d < 1) { gc = 9; return NO; } gc = p > 14 ? (n & 1 ? 1 : 3) : n & 1 ? 0 : 2; gv = 0.1 + (rnd(n, p > 14 ? 1 : 0, 6) - 0.5) * 0.2; if (abs(mod(p, 4.4) - 2.2) < 0.2) gc = 9; return NO;
    }
    yield* relief(l, -DOOR_L, -182, 100, 1, function (u, y) {
      var d = portal(u, y), h, a = abs(u), i, r, s;
      if (d > 0) return NO; al = 0.95 + (nz(u * 2, y * 2) - 0.5) * 0.25;
      if (d > -17) {                                                   // four orders of mouldings, each on its own shaft
        i = floor(-d / 4.25); s = -d - i * 4.25; if (y > DOOR_S - 1 && y < DOOR_S + 5) return 8 + i * 5 + (y < DOOR_S + 1 ? 3 : 1.6 * abs(sin(d * 2)));
        if (y > -6) return 8 + i * 5 + (y < -4.6 ? 2 : 0); al *= 0.92 + i * 0.06;
        h = 3 + i * 5 + (s < 3 ? 3.4 * sqrt(max(0, 1 - M.pow(s / 1.5 - 1, 2))) : -2); if (y < DOOR_S - 1 && (i & 1)) { r = M.atan2(y - DOOR_S, a - DOOR_HW + DOOR_R) * 20; if (abs(r - floor(r) - 0.5) > 0.36) h -= 3; } return h;
      }
      if (d > -19) return 26;
      r = sqrt(u * u + (y + 155) * (y + 155)); if (r < 21.6) { h = rose(u, y + 155); return h; } if (r < 25) return 10 + 3 * sin((r - 21.6) / 3.4 * PI);
      if (u < -46) return pierH((u + 52) * 0.95, y < SPR + 11 ? -60 : y) === NO ? 4 : pierH((u + 52) * 0.95, y < SPR + 11 ? -60 : y);
      if (u > 56 && u < 72) { h = pierH(u - 64, y < SPR + 11 ? -60 : y); if (h !== NO) return h + 6; }
      if (y > -126 && y < -121.6) { al = 1; return 14; }
      if (y < -100 && a > 40 && a < 52 && 0) return 4;
      h = mason(u + 200, y, 8, 17); al = 0.7 + mb * 0.24; return h + 6;
    }, { amb: 0.13, c: [0.55, -0.45, 0.5, 0.36], w: null, ao: 0.06, ramp: STONE });
    Z.each(l, function (X, Y, v) { var y; if (v) return; y = Y / 2 + 155; if (abs(y) > 23) return; rose(X / 2, y); return paneTone(-26 + y * 0.8, X, Y); });
    return Z.done(l);
  }
  function* leaf() {                                                   // the left one, shut: hinge at x = 0, the seam at DOOR_HW
    var l = own(0, -118, DOOR_HW, 119, 1);
    yield* relief(l, 0, -118, DOOR_HW, 1, function (x, y) {
      var d = portal(x - DOOR_HW, y), p = mod(x, 5.7), h, i, q, a; if (d < 0) return NO;
      al = 0.72 + rnd(floor(x / 5.7), 2, 41) * 0.3 + (nz(x * 11, y * 0.9) - 0.5) * 0.4; h = p < 0.5 ? -2 : 2 + (nz(x * 14, y) - 0.5) * 1.4;
      for (i = 0; i < 3; i++) { q = [-14, -46, -78][i]; a = abs(y - q); if (a < 1.6 - x * 0.012) { al = 0.55; return 6 + (abs(mod(x, 4.6) - 2.3) < 0.8 ? 2 : 0); } if (x > 15) { a = sqrt((x - 19) * (x - 19) + (a - 5) * (a - 5)); if (a > 3.6 && a < 4.8 && x > 17) { al = 0.55; return 5; } } }   // straps, their ends curling
      a = sqrt((x - 27.5) * (x - 27.5) + (y + 32) * (y + 32)); if (a > 2.2 && a < 3.2) { al = 1.5; return 7; } if (a < 1.4 && y < -33) { al = 1.2; return 6; }
      if (d < 1.4) { al = 0.5; return 4; } return h;
    }, { amb: 0.14, c: [0.5, -0.6, 0.5, 0.4], w: null, ao: 0.06, ramp: OAK });
    return Z.done(l);
  }
  function outside() {                                                // a low sun at the edge of the world: too bright to look at
    return soft(DOOR_HW * 4, 236, function (X, Y) {
      var x = X / 2 - DOOR_HW, y = Y / 2 - 118, d, v, h, n; if (portal(x, y) < 0) return;
      d = sqrt(x * x + (y + 26) * (y + 26)); v = exp(-d / 26); ca = 1; v = M.pow(v, 1.25); n = nzs(x * 1.5 + 90, y * 6 + 50); n = smooth(0.52, 0.7, n) * smooth(-20, -60, y); cr = 0.6 + v * 0.5 - n * 0.16; cg = 0.29 + v * 0.72 - n * 0.1 + smooth(-14, -44, y) * 0.02; cb = 0.13 + v * 0.75 + smooth(-40, -118, y) * 0.17 - n * 0.02;
      h = -13 - 3 * sin(x * 0.12 + 1) - (abs(x + 19) < 1.4 ? 11 - abs(x + 19) * 3 : 0) - (abs(x - 14) < 2 ? 6 : 0) - (abs(x - 17.5) < 0.9 ? 15 : 0);
      if (y > h) { v = min(1, exp(-d / 13) * 1.1); cr = 0.36 + v * 0.6; cg = 0.13 + v * 0.62; cb = 0.13 + v * 0.45; }
      if (y > -7) { v = floor((y + 7) / 1.8) & 1; v = (v ? 0.75 : 0.6) * (1 - abs(x) / 70); cr = v; cg = v * 0.68; cb = v * 0.36; }
    });
  }
  function beam() {                                                   // window light in the dusty air, from the upper left
    return soft(96, 140, function (x, y) { var t = y / 140, c = 24 + t * 46, u = (x - c) / 12, m = abs(abs(u) - 0.52) * 2.2; if (m > 1.2) return; cr = 1; cg = 0.42 + t * 0.12; cb = 0.32; ca = smooth(1.2, 0.3, m) * smooth(0, 0.12, t) * (1 - t) * (1 - t) * 0.55 * (0.7 + 0.5 * nz(u * 40 + 90, t * 14)); });
  }
  function sill() {                                                   // the day on the floor, spreading from the threshold down the nave
    return soft(240, 60, function (x, y) { var u = x - 168, t = y / 60, w = 30 + y * 1.5, a = u < 0 ? -u / (w + 60 * t + 26) : u / w, n; if (a > 1) return; n = nzs(M.atan2(u, y + 14) * 60 + 200, 7); cr = 1; cg = 0.74 + 0.2 * (1 - a); cb = 0.36 + 0.3 * (1 - a); ca = M.pow(1 - a, 0.8) * (1 - t * 0.75) * (0.62 + n * 0.5); });
  }
  function* nearThings() {
    var a = {}, l = own(0, -182, 34, 236, 1.5);
    yield* relief(l, 0, -182, 34, 54, function (x, y) { var u = abs(x - 17), k, h = -2, d; if (u > 15 + (y > 4 ? 2 : 0)) return NO; for (k = 0; k < 6; k += 3) { d = (u - SHAFT[k] * 1.9) / SHAFT[k + 1] / 1.9; if (d * d < 1) h = max(h, SHAFT[k + 2] + 14 * sqrt(1 - d * d)); } return h; }, { amb: 0.07, c: [0.8, 0, 0.2, 0.2], w: null, ao: 0.04, ramp: STONE });
    a.pil = small(l, 6);
    l = own(0, 0, 52, 40, 1.7);                                        // two bench ends, close by
    Z.each(l, function (X, Y) { var i = X < 52 ? 0 : 1, x = X / 2 - i * 26 - 12, y = Y / 2, w = y < 9 ? 5 + (y - 5) * 0.3 : 8 - sin(min(1, (y - 9) / 16) * PI) * 1.6, d = sqrt(x * x + (y - 3.4) * (y - 3.4)); if (d < 3.4) return tn(OAK, 0.42 - x * 0.04 - y * 0.03, X, Y); if (y > 5.6 && abs(x) < w) return tn(OAK, 0.3 - x * 0.03 - (w - abs(x) < 1 ? -0.16 : 0) - y * 0.005, X, Y); if (y > 12 && y < 15) return Q.wood[1]; });
    a.pew = small(l, 3);
    return a;
  }
  function* buildNave() {
    yield* noise(); N = null; yield; var e = { pier: [] };
    e.aisle = yield* aisle(); yield; e.arcade = yield* arcade(); yield; e.arches = yield* arches(); yield; for (var i = 0; i < 3; i++) { e.pier.push(yield* pier(i)); yield; } e.rim = [rimlight(e.pier[0]), rimlight(e.pier[1]), rimlight(e.pier[2])]; yield;
    e.rub = rubble(); e.cor = corona(); e.fl = flames(); yield; e.pews = yield* pews(0); yield; e.pews2 = yield* pews(1); yield; e.flags = yield* flags(); yield; e.end = yield* endWall(); yield; e.leaf = yield* leaf(); yield; e.out = outside(); yield;
    e.beam = beam(); e.sill = sill(); yield; e.near = yield* nearThings(); yield;
    e.orb = glow(1, 0.68, 0.3, 32, 2.6); e.day = glow(1, 0.86, 0.56, 64, 1.7); e.dust = glow(0.6, 0.52, 0.56, 24, 1.5); e.puff = glow(0.95, 0.72, 0.5, 24, 1.5); N = e;
  }
  R.Art.PLACE7.room_nave = { build: buildNave, back: function () {}, front: function () {} };
  function nave() { if (!N) R.Art.place7prep('room_nave'); return N; }
  function openness(o) { return cl(max(num(o.doors, 0), num(o.turn, 0))); }

  // --- what the fight does to a pier, and keeps
  var woundT = [0, 0, 0, 0, 0], woundK = [0, 0, 0, 0, 0], vel = 0, lastX = 0, lastT = -9;
  function wound(g, e, i, x, k, fy, t, o, wind) {
    var u, j, a, b, r;
    if (k !== woundK[i]) { woundT[i] = k > woundK[i] ? t : -9; woundK[i] = k; }
    if (k > 1) {                                                       // its crown of candles lies in the rubble, still burning
      at(g, e.rub, x, fy); g.save(); g.translate(half(x - 5), fy - 4); g.rotate(-0.22); at(g, e.cor, 0, 0); g.restore();
      if (openness(o) < 0.6 && !o.snuffed) for (j = 0; j < 3; j++) flame(g, x - 16 + j * 9, fy - 8 - j * 2.6, wind, i * 3 + j, t);
    }
    u = t - woundT[i]; if (u < 0 || u > 0.9 || !k) return;
    g.imageSmoothingEnabled = true; for (j = 0; j < 8; j++) { r = 7 + rnd(j, 1, 208) * 11 + u * 16; g.globalAlpha = 0.6 * (1 - u / 0.9); g.drawImage(e.dust, x + (rnd(j, 2, 208) - 0.5) * (20 + u * 60) + (o.smashD || 1) * u * 24 - r, fy - 8 - rnd(j, 3, 208) * 48 - u * 8 - r, r * 2, r * 2); } g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    for (j = 0; j < 14 && u < 0.75; j++) {                             // blocks thrown the way the body went
      a = x + (o.smashD || 1) * u * (20 + rnd(i, j, 205) * 150); b = -14 - rnd(j, i, 206) * 40 - u * (30 + rnd(j, i, 207) * 90) + 420 * u * u; if (b > 0) b = -abs(sin(u * 14 + j)) * 3; r = 1 + (j % 4) * 0.8;
      fill(g, Q.stone[4], a, fy + b - r, r + 1, 0.5); fill(g, Q.stone[3], a, fy + b - r + 0.5, r + 1, r - 0.5); fill(g, Q.stone[1], a + r, fy + b - r + 0.5, 1, r - 0.5);
    }
  }
  function furrows(g, cx, fy, T) {                                     // where steel and heels were dragged down the carpet
    var i, u, a, b, j, y;
    if (T) for (i = 0; i + 1 < T.length; i += 2) {
      a = max(min(T[i], T[i + 1]), cx - 30); b = min(max(T[i], T[i + 1]), cx + W + 30); if (b - a < 1) continue;
      for (u = floor(a / 5) * 5; u < b; u += 5) for (j = 0; j < 3; j++) { if (Z.h32(u, i + j, 211) % 5 === 0) continue; y = 8 + j * 2.6 + (Z.h32(u, i + j, 209) & 1) * 0.5; a = onFloor(u, y, cx); fill(g, Q.stone[0], a, fy + y, 6.5, j === 1 ? 1 : 0.5); if (j === 1) fill(g, Q.cloth[4], a, fy + y - 0.5, 4, 0.5); }
    }
  }
  function px(i) { return -42 + i * BAY; }
  function naveBg(g, t, cam, o) {
    var e = nave(), cx = num(cam && cam.x, 0), fy = round(num(o.floorY, 172) - num(cam && cam.y, 0)), open = openness(o), turn = cl(num(o.turn, 0)), end = cl(num(o.end, 0));
    var doorX = num(o.doorX, 360), sd = doorX - cx, passed = num(o.passed, 0), B = o.broken, i, k, x, y, u, a, j, dt = t - lastT, wind, w, r;
    if (dt > 0.004 || dt < 0) { if (dt > 0 && dt < 0.2) vel += (cl((cx - lastX) / dt / 300 * 0.5 + 0.5) * 2 - 1 - vel) * min(1, dt * 9); else vel = 0; lastX = cx; lastT = t; }
    for (i = 0; i < 6; i++) { a = o.snuffed ? 0 : i < 2 || passed > i - 2 ? 1 : 0; LIT[i] = litT < 0 || t < litT || t - litT > 1 ? a : LIT[i] + (a - LIT[i]) * min(1, (t - litT) * 3.5); } litT = t;
    wind = max(0, min(4, round(2 - vel * 2.4 - (open > 0.5 ? 1.6 : 0))));
    tile(g, e.aisle, FAR, cx * 0.3 + 14, fy);
    tile(g, e.arcade, MID, cx * 0.6 + 6, fy);
    // the evening comes down through the dust
    g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75 * (1 - open * 0.6);
    for (i = 0; i < 4; i++) g.drawImage(e.beam, i * 64 - 40 - mod(cx * 0.45, 64), fy - 138, 96, 140);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false;
    ground(g, e.flags, mod(cx, BAY), fy); tile(g, e.pews2, ROW, cx * 0.72 + 5, fy - 7.5); tile(g, e.pews, ROW, cx * 0.88, fy);
    for (i = 0; i < 20; i++) { x = mod(i * 53 - cx * 0.5 + sin(t * 0.3 + i) * 6, 190) - 5; y = fy - 120 + mod(i * 37 + t * (1.5 + i % 3), 100); if (sin(t * 0.8 + i * 2.4) > -0.3) fill(g, i % 3 ? Q.ember[2] : Q.gold[3], x, y, 0.5, i % 4 ? 0.5 : 1); }
    tile(g, e.arches, BAY, cx, fy);
    furrows(g, cx, fy, o.torn);
    g.globalAlpha = 1;
    for (i = 0; i < 6; i++) {
      x = px(i); if (x > doorX - DOOR_L - 12) break; x -= cx; k = B && i ? B[i - 1] | 0 : 0; if (x < -40 || x > W + 40) { if (i) woundK[i - 1] = k; continue; }
      at(g, e.pier[k], x, fy); if (open > 0.1) { g.globalAlpha = open * 0.55; at(g, e.rim[k], x, fy); g.globalAlpha = 1; }
      if (k > 1) { wound(g, e, i - 1, x, k, fy, t, o, wind); continue; }
      at(g, e.cor, x, fy - 52);
      if (LIT[i] > 0.02) {
        g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = 0.4 * LIT[i] * flick(t, i * 2); g.drawImage(e.orb, x - 30, fy - 90, 60, 60); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over';
        for (j = 0; j < 5; j++) if (LIT[i] > j * 0.18 + 0.05) flame(g, x + WICK[j * 2], fy - 52 + WICK[j * 2 + 1], wind, i * 5 + j, t);
      }
      if (i) wound(g, e, i - 1, x, k, fy, t, o, wind);
    }
    if (sd - DOOR_L < W) {                                             // the end of the nave
      g.drawImage(e.out, sd - DOOR_HW, fy - 118, DOOR_HW * 2, 118);
      u = open * open * (3 - 2 * open); w = max(3, (DOOR_HW - 0.25) * cos(u * 1.42));
      g.drawImage(e.leaf.cv, sd - DOOR_HW, fy - 118, w, 119); g.save(); g.translate(sd + DOOR_HW, 0); g.scale(-1, 1); g.drawImage(e.leaf.cv, 0, fy - 118, w, 119); g.restore();
      if (u > 0.02) { fill(g, Q.gold[4], sd - DOOR_HW + w - 1, fy - 118 + 46 * (w / DOOR_HW) , 1, 118 - 46 * (w / DOOR_HW)); fill(g, Q.gold[4], sd + DOOR_HW - w, fy - 118 + 46 * (w / DOOR_HW), 1, 118 - 46 * (w / DOOR_HW)); }
      at(g, e.end, sd, fy);
      if (u < 0.02) { fill(g, Q.gold[4], sd - 24, fy, 48, 0.5); fill(g, Q.gold[3], sd - 30, fy + 0.5, 60, 0.5); }
    }
    g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter';
    if (open > 0.02) {                                                 // the day comes in: over the flags, and into the air
      g.globalAlpha = 0.85 * open; g.drawImage(e.sill, sd - 168 * (0.6 + 0.4 * open), fy, 240 * (0.6 + 0.4 * open), 60);
      g.globalAlpha = 0.12 * open; g.drawImage(e.day, sd - 105, fy - 140, 210, 200); g.globalAlpha = 0.16 * open; g.drawImage(e.day, sd - 260, fy - 190, 440, 300);
    } else if (sd < W + 40) { g.globalAlpha = 0.16 * flick(t, 3); g.drawImage(e.day, sd - 9, fy - 112, 18, 130); g.globalAlpha = 0.5; g.drawImage(e.sill, sd - 45, fy, 64, 9); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (turn > 0.02 && turn < 0.98) for (i = 0; i < 18; i++) {         // the burst: dust rolls off the sill while the doors are flung
      u = rnd(i, 1, 91); a = turn * (0.6 + u); r = (1 - abs(turn * 2 - 1)) * (9 + u * 16) + 3; x = sd - a * (50 + 200 * rnd(i, 2, 91)); y = fy - rnd(i, 3, 91) * 60 * sqrt(a);
      g.globalAlpha = 0.55 * (1 - abs(turn * 2 - 1)); g.drawImage(e.puff, x - r, y - r, r * 2, r * 2);
    }
    if (end > 0.03 && sd > -80 && sd < W + 80) {                       // the finisher: the doorway takes everything
      g.globalCompositeOperation = 'lighter'; for (i = 0; i < 3; i++) { r = (60 + 150 * end) * (1 - i * 0.3); g.globalAlpha = min(0.8, end * 1.4); g.drawImage(e.day, sd - r, fy - 44 - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over';
    }
    g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  }
  var NEAR = [-66, 62, 194, 322];                                      // near piers: they rush past at the edges and are gone before they cross a body
  function naveFg(g, t, cam, o) {
    var e = nave(), cx = num(cam && cam.x, 0), fy = round(num(o.floorY, 172) - num(cam && cam.y, 0)), open = openness(o), i, x, a, q, s, y;
    g.imageSmoothingEnabled = true;
    for (i = 0; i < 4; i++) { x = NEAR[i] + 90 - (cx - 0) * 1.5 + (NEAR[i] - 0) * 0.5; a = smooth(66, 90, abs(x - 90)); if (a > 0.02 && x > -24 && x < 204) { g.globalAlpha = a; g.drawImage(e.near.pil.cv, x - 17, fy - 182, 34, 236); } }
    g.globalAlpha = 1; x = -mod(cx * 1.75, 78); for (i = 0; i < 4; i++) if (i * 78 + x < W) g.drawImage(e.near.pew.cv, i * 78 + x, fy + 24, 52, 40);
    // wind through the open doors: leaves of light, always toward the player
    if (open > 0.3) for (i = 0; i < round(26 * open); i++) {
      s = 46 + rnd(i, 1, 95) * 80; x = 200 - mod(rnd(i, 2, 95) * 240 + t * s + cx, 240); q = rnd(i, 3, 95); y = fy + 16 - q * 128 + sin(t * (1.6 + q * 2) + i * 2.1) * 7 + (x - 90) * 0.1;
      if (abs(x - 60) < 14 && y > fy - 50 && y < fy && i & 1) continue;
      a = floor(t * 9 + i) & 3; g.fillStyle = HEX[i % 5 === 0 ? Q.gold[5] : i % 3 ? Q.gold[4] : Q.ember[3]];
      if (i % 3 === 0) { g.fillRect(half(x), half(y), a === 0 ? 0.5 : a === 2 ? 2 : 1.5, a === 0 ? 1.5 : 0.5); if (a === 1) g.fillRect(half(x) + 0.5, half(y) - 0.5, 1.5, 0.5); } else g.fillRect(half(x), half(y), i % 3 * 0.5 + 0.5, 0.5);
    }
    g.imageSmoothingEnabled = false;
  }

  // --- its light: the evening from behind the glass, a crown of candles on every pier that is passed, and at last the day
  var EVE = [1, 0.42, 0.3], CAND = [1, 0.64, 0.28], DAY = [1, 0.8, 0.5], RAY = { x: 0, y: 0, s: 0, col: [1, 0.78, 0.46], len: 0.9 };
  R.Art.LIGHT6.nave = function (q, t, cx, fy, o, st) {
    var L = R.Art.light6, open = openness(o), end = cl(num(o.end, 0)), sd = num(o.doorX, 360) - cx, i, x, k, f = num(o.flash, 0);
    k = open * 0.2 + f * 0.4 + end * 0.6;
    q.amb = [0.74 + k, 0.64 + k * 0.8, 0.8 + k * 0.3]; q.body = [0.76 + k * 0.4, 0.68 + k * 0.3, 0.8 + k * 0.1]; q.sky = [0.42 * (1 - open * 0.5), 0.2, 0.24];
    L.lamp(sd, fy - 50, open > 0.02 ? 110 + 110 * open + 120 * end : 92, open > 0.02 ? 0.5 + 0.42 * open + end : 0.95 * flick(t, 3), DAY, true);
    for (i = 0; i < 6; i++) { x = px(i) - cx; if (LIT[i] > 0.05 && x > -50 && x < W + 50) L.lamp(x, o.broken && i && o.broken[i - 1] > 1 ? fy - 8 : fy - 56, 70, 1.05 * LIT[i] * flick(t, i * 2) * (1 - open * 0.45), CAND, i > 0 && x > 0 && x < W); }
    L.lamp(120 - mod(cx * 0.3, 46), fy - 92, 74, 0.4 * (1 - open * 0.7), EVE); L.lamp(40 - mod(cx * 0.3, 46), fy - 92, 74, 0.4 * (1 - open * 0.7), EVE);
    if (open > 0.05 && sd < 330) { RAY.x = sd; RAY.y = fy - 40; RAY.s = open * (0.34 + end * 0.6); q.ray = RAY; }
    if (abs(vel) > 0.3 && !(st && (st.cam.sh > 0 || st.cam.punch > 0.02))) { q.drag = max(q.drag, smooth(0.3, 1, abs(vel)) * 0.55); q.dragX = vel > 0 ? 1 : -1; q.dragY = 0; }          // the church runs past
    q.fog = 0.32; q.fogC = [0.36 + 0.2 * open, 0.24 + 0.14 * open, 0.32]; q.fogH = 26; q.fogV = 6 + 30 * open; q.lift = [0.012, 0.004, 0.02]; q.sat = 1.08; q.bloom = 0.75; q.wide = 0.5; q.con = 1.1; q.vig = 0.6; q.grain = 0.02;
  };

  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.nave = { bg: naveBg, fg: naveFg, prime: nave, pillars: PILLARS };

  // ================================================================================================================
  // 6. BLOOD MOON. A hill of white flowers under a sleeping face. Lamp: the moon. Dark: wine. Accent: the thin ring of fire
  //    in an open eye, which is the eclipse to come. The flowers are its other eyes: a third of them opens with each lid.
  // ================================================================================================================
  var MR = 74, EYES = [[-34, -12, 21, 0], [34, -12, 21, 0], [0, -43, 17, 1]], STEPS = 7, EW = 50, EH = 34;      // eyes: x, y from the middle of the moon, half length, upright
  var PALE = [Q.violet[1], Q.stone[2], Q.stone[3], Q.bone[1], Q.bone[1], Q.stone[4], Q.bone[2], Q.bone[2], Q.stone[5], Q.bone[3], Q.bone[3], Q.bone[4]];
  var BURNT = [Q.stone[0], Q.cloth[0], Q.cloth[0], Q.ember[0], Q.cloth[1], Q.cloth[1], Q.cloth[1], Q.cloth[2], Q.ember[2]];
  var EARTH = [Q.stone[0], Q.violet[0], Q.stone[1], Q.stone[2], Q.stone[3], Q.stone[4]];
  var CRAT = [[-52, 28, 7], [-24, 47, 9], [44, 33, 10], [14, 60, 6], [-41, -44, 6], [44, -46, 7], [-14, -62, 5], [60, 6, 5], [-62, -10, 4], [27, 52, 3.5], [-8, 68, 3], [22, -60, 3.5], [58, 24, 3], [-34, 30, 3]];
  var O = null;

  function gs(x, y, w, h) { x /= w; y /= h; return exp(-x * x - y * y); }
  function cc(u, len) { u /= len; u = 1 - u * u; return u > 0 ? M.pow(u, 0.8) : 0; }
  function lidUp(e, u, q) { var c = cc(u, e[2]); return e[3] ? -7.5 * c * q : c * (5.4 - 14 * q); }          // edges of the opening at u along the eye
  function lidDn(e, u, q) { var c = cc(u, e[2]); return e[3] ? 7.5 * c * q : c * (5.4 + 1.6 * q); }
  function faceH(x, y) {                                               // a sleeping face, worn into a moon
    var r = sqrt(x * x + y * y), h, a = abs(x), i, q, d, u, v, c, w;
    if (r > MR) return NO; h = 46 * sqrt(1 - r * r / (MR + 0.6) / (MR + 0.6));
    al = 0.98 + (nzs(x * 0.9 + 70, y * 0.9 + 90) - 0.5) * 0.26 + (nzs(x * 5, y * 5) - 0.5) * 0.07; h += (nzs(x * 2 + 30, y * 2) - 0.5) * 2.4;
    for (i = 0; i < CRAT.length; i++) { q = CRAT[i]; d = sqrt((x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1])) / q[2]; if (d < 1.5) { h += d < 0.8 ? -1.6 : 2 * exp(-(d - 1) * (d - 1) / 0.02); if (d < 0.8) al *= 0.93; } }
    h += 9 * gs(a - 34, y + 12, 16, 9);                                // the ball under each lid
    h += 5 * exp(-M.pow((y + 29 - (a - 30) * (a - 30) * 0.008) / 3.4, 2)) * smooth(6, 16, a) * smooth(62, 46, a);       // brows
    h -= 5 * gs(a - 12, y + 14, 7, 9);
    v = smooth(-24, 13, y) * smooth(24, 12, y); h += v * (5 + 7 * smooth(-16, 12, y)) * exp(-x * x / (9 + 14 * smooth(-10, 14, y))); h += 3 * gs(a - 5, y - 12.5, 3, 3);
    h += 6 * gs(a - 30, y - 16, 17, 12);                               // cheeks
    h += 5 * gs(x, y - 29.5, 13, 3) * (1 - 0.35 * gs(x, y - 27, 2, 3)) + 6 * gs(x, y - 35.6, 9.5, 3.2); u = 32.4 + 0.7 * gs(x, 0, 3, 1) - a * 0.03; if (a < 14.5) h -= 3.2 * exp(-M.pow((y - u) / 0.75, 2)) * smooth(14.5, 9, a);     // lips, closed
    h += 6 * gs(x, y - 51, 12, 7) - 3 * gs(x, y - 42.5, 9, 2.4);
    for (i = 0; i < 3; i++) {
      q = EYES[i]; u = q[3] ? y - q[1] : x - q[0]; v = q[3] ? x - q[0] : y - q[1]; c = cc(u, q[2] + 1.5); if (!c || abs(v) > 14) continue;
      if (q[3]) { h += 4.5 * exp(-v * v / 26) * c - 5 * exp(-v * v / 0.5) * c; }
      else { h -= 5.5 * exp(-M.pow((v - 5.4 * c) / 0.8, 2)); h -= 3 * exp(-M.pow((v + 9.6 * c) / 1, 2)); if (v > 5.4 * c) h -= 2 * smooth(12, 6, v) * smooth(0, 0.3, c); }
    }
    return h;
  }
  function* moonL(dark) {
    var l = own(-MR - 1, -MR - 1, MR * 2 + 2, MR * 2 + 2), q;
    if (dark) q = { amb: 0.12, c: [0.1, 0.75, 0.3, 0.62, function (X, Y) { return 0.45 + 0.55 * smooth(-120, 130, Y); }], w: null, ao: 0.05, ramp: BURNT };
    else q = { amb: 0.2, c: [0.42, -0.62, 0.62, 0.72, function (X, Y) { return 1.06 - 0.44 * smooth(-10, 130, Y); }], w: null, ao: 0.024, ramp: PALE };
    yield* relief(l, -MR - 1, -MR - 1, MR + 1, MR + 1, faceH, q);
    yield* each(l, function (X, Y, v) {
      if (!v) return; var r = sqrt(X * X + Y * Y) / 2, n = nz(M.atan2(Y, X) * 40, 9); if (dark) return r > MR - 0.7 - n ? Q.gold[4] : r > MR - 1.4 - n * 1.4 ? Q.ember[3] : r > MR - 2.6 - n * 2.4 ? Q.ember[2] : r > MR - 4 - n * 3 ? Q.cloth[2] : v;
      return r > MR - 1 ? Q.cloth[2] : r > MR - 2.2 && Y > -40 ? Q.cloth[1] : v;
    });
    return l;
  }
  function lids(src, i, k, dark) {                                     // the skin round one eye with an opening in it; from the unbaked moon
    var e = EYES[i], up = e[3], w = up ? EH : EW, h = up ? EW : EH, l = own(-w / 2, -h / 2, w, h), q = k / (STEPS - 1);
    Z.each(l, function (X, Y) {
      var u = (up ? Y : X) / 2, v = (up ? X : Y) / 2, c = cc(u, e[2]), a = lidUp(e, u, q), b = lidDn(e, u, q), f = Z.get(src, X + e[0] * 2, Y + e[1] * 2), s = cc(u, e[2] + 2.4);
      if (!s || v < -12.5 * s || v > 10.5 * s) return 0;
      if (!k || !c) return f;
      if (v > a && v < b) return v < a + 0.6 ? (dark ? Q.stone[0] : Q.cloth[0]) : 0;
      if (v <= a && v > a - 1) return dark ? Q.ember[2] : Q.bone[4]; if (v >= b && v < b + 0.6) return dark ? Q.ember[2] : Q.bone[4]; if (v >= b && v < b + 1.6) return dark ? Q.cloth[1] : Q.bone[1];
      if (!up && v <= a && v > -8.4 * c && q > 0.2) return dark ? tn(BURNT, 0.5 + (a - v) * 0.02, X, Y) : tn(PALE, 0.86 - (a - v) * 0.05 - abs(u) * 0.012, X, Y);          // the lid, rolled up
      return f;
    });
    return Z.done(l);
  }
  function ball(i, dark) {
    var e = EYES[i], up = e[3], w = up ? EH : EW, h = up ? EW : EH, l = own(-w / 2, -h / 2, w, h);
    Z.each(l, function (X, Y) {
      var u = (up ? Y : X) / 2, v = (up ? X : Y) / 2, a = lidUp(e, u, 1) - 0.5, b = lidDn(e, u, 1) + 0.5, s = abs(u) / e[2]; if (s > 0.99 || v < a || v > b) return 0;
      if (dark) return tn([Q.ember[1], Q.cloth[1], Q.cloth[0], Q.cloth[0], Q.stone[0]], s * 0.9 + 0.08, X, Y);
      return tn([Q.violet[1], Q.bone[0], Q.bone[1], Q.bone[2], Q.stone[5], Q.bone[3]], 0.98 - s * s * 0.72 - smooth(5, 0, v - a) * 0.4, X, Y);
    });
    return Z.done(l);
  }
  function iris(dark) {                                                // a black sun with a thin ring of fire
    var l = own(-10, -10, 20, 20);
    Z.each(l, function (X, Y) {
      var r = sqrt((X + 0.5) * (X + 0.5) + (Y + 0.5) * (Y + 0.5)) / 2, a = M.atan2(Y, X), n = nz(a * 40.7, 20), R0 = 7.6;
      if (r > R0 + (dark ? n * 1.6 : 0)) return 0; if (r > R0 - 0.7) return dark ? Q.ember[2] : Q.stone[0];
      if (r > 5.6) return dark ? (r > 6.3 ? Q.gold[4] : Q.gold[5]) : tn([Q.cloth[0], Q.cloth[1], Q.cloth[2], Q.cloth[1]], n * 0.7 + 0.15, X, Y);
      if (r > 4.7) return dark ? Q.gold[5] : r > 5.1 ? Q.ember[2] : Q.gold[3]; if (r > 4.2) return dark ? Q.ember[3] : Q.stone[0]; return dark ? Q.stone[0] : (X + 5) * (X + 5) + (Y + 5) * (Y + 5) < 2.6 ? Q.bone[5] : Q.night[0];
    });
    return Z.done(l);
  }
  function skyL(dark) {                                                // centred on the moon, one pixel to two units
    return soft(150, 190, function (X, Y) {
      var x = X * 2 - 150, y = Y * 2 - 190, r = sqrt(x * x + y * y), n = nzs(x * 0.5 + 100, y * 1.6 + 100), d = max(0, r - MR), v, a; ca = 1;
      if (dark) { a = M.atan2(y, x) * 40.75; n = nzs(a + 128, d * 0.35); v = exp(-d / (9 + 26 * n * n)); cr = 0.02 + v * 0.85; cg = 0.012 + v * v * 0.42; cb = 0.03 + v * 0.1; if (y > 60) { cr += 0.05; } return; }
      v = exp(-d / 34) * (0.62 + 0.76 * n) + 0.14 * exp(-d / 6); cr = 0.045 + v * 0.42; cg = 0.022 + v * 0.05; cb = 0.05 + v * 0.1;
    });
  }
  function limb(l, x, y, a, len, th, d, s, c) {                       // a bare tree, one slow stroke at a time
    var i, n = round(len), k; for (i = 0; i < n; i++) { x += cos(a); y -= sin(a); a += (rnd(i, d, s) - 0.5) * 0.3; k = max(1, th * (1 - 0.45 * i / n)); Z.box(l, x - k / 2, y, M.ceil(k), 1, c); }
    if (d) { limb(l, x, y, a + 0.36, len * 0.7, th * 0.55, d - 1, s + 31, c); limb(l, x, y, a - 0.44, len * 0.64, th * 0.5, d - 1, s + 57, c); if (d > 2) limb(l, x, y, a + 0.05, len * 0.5, th * 0.4, d - 2, s + 77, c); }
  }
  function hill() {                                                    // the next hill, its lip against the moon: thin trees, and flowers too far to count
    var l = Z.lay(0.28, -104, -26, -24, W + 24), i, top = function (X) { return -84 - 7 * sin(X / 96 + 0.4) - 3 * sin(X / 31); };
    [[-10, 24, 5], [8, 15, 9], [30, 9, 14], [160, 11, 3], [174, 25, 21], [193, 18, 33]].forEach(function (q) { limb(l, q[0] * 2, top(q[0] * 2) + 3, 1.57 + (q[0] < 90 ? 0.1 : -0.1), q[1], q[1] * 0.16, 4, q[2], Q.violet[0]); });
    Z.each(l, function (X, Y, v) { var y = Y - top(X); if (y < 0) return v; if (y < 1.5) return Q.cloth[1]; if (rnd(X >> 1, Y >> 1, 3) < 0.035 * smooth(2, 12, y) && nz(X, Y * 2) > 0.45) return Q.bone[1]; return tn([Q.violet[0], Q.stone[1], Q.violet[1], Q.stone[2]], 0.62 - y * 0.012 + (nz(X, Y * 3) - 0.5) * 0.4, X, Y); });
    return Z.done(l);
  }
  function* meadow() {                                                  // the crown of the hill: grass in rows, and a strip that has been trodden
    var l = Z.lay(1, -42, 48, -130, W + 130), i, k, x, y, h, a, v, s, row;
    yield* each(l, function (X, Y) { plane(X, Y); var y = Y / 2, e = Y + 82 + 4 * sin(X / 60) ; if (e < 0) return 0; v = 0.2 + (nz(pu * 2, pv * 5) - 0.5) * 0.4; a = smooth(-7, -2, y) * smooth(16, 10, y); v += a * 0.22 - smooth(18, 46, y) * 0.24 - smooth(-10, -40, y) * 0.1; return tn(EARTH, v, X, Y); });
    for (row = -40; row < 46; row += row < -8 ? 1.6 : 2.4) { if (late()) { yield; since = performance.now(); }           // blades, back to front, thinner where they stand to fight
      s = 1 + row / EYE; a = smooth(-7, -2, row) * smooth(17, 11, row);
      for (x = l.ox; x < l.ox + l.w; x += 1.5 + rnd(x, row * 9, 2) * 3) {
        if (rnd(x | 0, row * 7 | 0, 5) < a * 0.93) continue; k = nz(x * 0.6, row * 6); h = (2 + 8 * k * k + 3 * k) * s * 1.5 * (1 - a * 0.7); y = row * 2; v = rnd(x | 0, row | 0, 6); i = (rnd(x | 0, row | 0, 7) - 0.5) * h * 0.9;
        Z.line(l, x, y, x + i, y - h, 1, 0.6, v > 0.965 && row < 14 ? Q.stone[3] : v > 0.72 && row < 24 ? Q.stone[2] : v > 0.45 ? Q.violet[0] : v > 0.2 ? Q.stone[1] : Q.stone[0]);
      }
    }
    return Z.done(l);
  }
  var FC = 26, FN = 5;                                                 // flowers: 5 states from bud to open, 3 sizes, cells of 26
  function flowers() {
    var im = R.Pix.make(FC * FN, FC * 3), z, k;
    function P(cx, cy, x, y, c) { x = round(cx + x); y = round(cy + y); if (x >= 0 && y >= 0 && x < im.w && y < im.h) im.d[y * im.w + x] = c; }
    for (z = 0; z < 3; z++) for (k = 0; k < FN; k++) (function (S, q, cx, cy) {
      var x, y, r, a, p, w;
      for (y = -12; y < 13; y++) for (x = -12; x < 13; x++) {
        if (q < 0.1) { a = y / S; w = (a > -0.95 && a < 0.55) ? 0.27 * sin((a + 0.95) / 1.5 * PI) : 0; if (abs(x) <= w * S + 0.2 && w) P(cx, cy, x, y, a > 0.2 ? Q.patina[0] : x < 0 ? Q.bone[2] : Q.bone[1]); continue; }
        a = M.atan2(y / (0.45 + 0.4 * q), x); r = sqrt(x * x + y * y / (0.45 + 0.4 * q) / (0.45 + 0.4 * q)) / S; p = (0.5 + 0.5 * q) * (0.86 + 0.14 * abs(cos((a + PI / 2) * 2.5)));
        if (y > 0 && abs(x) < 0.4 * S * (1 - y / S) && r > p && y < S * 0.9) P(cx, cy, x, y, Q.bone[0]);       // the throat, below
        if (r > p) continue; w = abs(sin((a + PI / 2) * 2.5)); P(cx, cy, x, y, r < 0.17 * (0.4 + q) ? Q.cloth[0] : r < 0.3 * (0.4 + q) ? Q.bone[1] : w > 0.97 && r > 0.3 ? Q.bone[2] : y + x * 0.5 > 0.45 * S ? Q.bone[2] : r < 0.5 ? Q.bone[2] : y + x * 0.4 < -0.1 * S && r > 0.6 ? Q.bone[4] : Q.bone[3]);
      }
    })([4.2, 6.4, 10][z], k / (FN - 1), k * FC + FC / 2, z * FC + FC / 2);
    return R.Pix.toCanvas(im);
  }
  var FL = [];                                                         // { u, y, h, z, n }, back to front
  function plant() {
    var i, y, u; FL.length = 0;
    for (i = 0; i < 74; i++) {
      y = i < 50 ? -36 + 29 * M.pow(i / 50, 0.9) : 17 + (i - 50) * 1.15; u = 90 + (mod(i * 0.61803, 1) - 0.5) * (i < 50 ? 330 : 270);
      FL.push({ u: u, y: y + rnd(i, 1, 44) * 1.5, h: (6 + rnd(i, 2, 44) * 7) * (0.7 + 0.5 * (1 + y / EYE)), z: y < -20 ? 0 : y < 24 ? (rnd(i, 3, 44) < 0.35 ? 0 : 1) : 2, n: i * 7 % 3, s: rnd(i, 4, 44) * 6 });
    }
  }
  function mistL(s) {                                                  // a bank of mist that joins itself after 256 units
    return soft(256, 40, function (x, y) { var a = PI * 2 * x / 256, v = 0.5 + 0.22 * sin(a * 3 + s) + 0.16 * sin(a * 7 + s * 2 + y * 0.1) + 0.12 * sin(a * 13 + s * 5 - y * 0.15), t = y / 40; cr = 0.62; cg = 0.44; cb = 0.52; ca = cl(v) * smooth(0, 0.7, t) * smooth(1, 0.75, t); });
  }
  function cloudL(s) { return soft(130, 14, function (x, y) { var u = (x - 65) / 65, v = (y - 7 - sin(x / 17 + s) * 2) / 5; cr = 0.12; cg = 0.045; cb = 0.09; ca = cl((1 - u * u) * 1.2 - v * v + (nzs(x * 2, y * 9 + s * 40) - 0.5) * 1.3) * 0.72; }); }
  function brink() {                                                   // grass and heads of flowers against the lens
    var l = own(0, 0, 110, 44, 1.8), i, x, h;
    for (i = 0; i < 60; i++) { x = rnd(i, 1, 66) * 216; h = 20 + rnd(i, 2, 66) * 34 * abs(x / 108 - 1); Z.line(l, x, 90, x + (rnd(i, 3, 66) - 0.5) * 26, 78 - h, 4, 1, i & 1 ? Q.stone[0] : Q.violet[0]); }
    [[16, 14, 9], [204, 10, 10], [176, 30, 7]].forEach(function (q) { Z.line(l, q[0], q[1], q[0] - 4, 90, 3, 4, Q.stone[0]); Z.disc(l, q[0], q[1], q[2], function (X, Y, u, v) { return tn([Q.stone[0], Q.stone[0], Q.violet[0], Q.violet[0], Q.cloth[0]], 0.6 - v * 0.6 - u * 0.2, X, Y); }, q[2] * 0.7); });
    return small(l, 4);
  }
  function* buildMoon() {
    yield* noise(); O = null; yield; var e = { lids: [], ball: [], iris: [] }, a, d, i, k;
    a = yield* moonL(0); yield; d = yield* moonL(1); yield;
    for (k = 0; k < 2; k++) for (i = 0; i < 3; i++) { e.ball.push(ball(i, k)); for (var s = 0; s < STEPS; s++) e.lids.push(lids(k ? d : a, i, s, k)); yield; }
    e.moon = [Z.done(a), Z.done(d)]; e.iris.push(iris(0), iris(1)); yield; e.sky = [skyL(0)]; yield; e.sky.push(skyL(1)); yield; e.hill = hill(); yield; e.mead = yield* meadow(); yield; e.fl = flowers(); plant(); yield;
    e.mist = [mistL(1), mistL(4)]; e.cloud = [cloudL(1), cloudL(3)]; e.brink = brink(); e.halo = glow(1, 0.62, 0.55, 48, 1.8); O = e;
  }
  R.Art.PLACE7.room_moon = { build: buildMoon, back: function () {}, front: function () {} };
  function moon() { if (!O) R.Art.place7prep('room_moon'); return O; }

  function lidStep(i, t, o, end) {                                     // how far eye i is open, 0..STEPS-1, blinking now and then
    var q = cl(num(o.eyes, 0) - i), b; q = q * q * (3 - 2 * q); b = mod(t + i * 1.37, 5.3 + i * 1.7);
    if (q > 0.9 && b < 0.16) q = b < 0.05 || b > 0.11 ? 0.55 : 0.15; if (end > 0.3) q *= 1 - (end - 0.3) / 0.7; return round(q * (STEPS - 1));
  }
  function face(g, e, mx, my, t, o, dark, end) {
    var i, q, k, lk = cl(num(o.look, 0) * 0.5 + 0.5) * 2 - 1;
    at(g, e.moon[dark], mx, my);
    for (i = 0; i < 3; i++) {
      k = lidStep(i, t, o, end); if (!k) continue; q = EYES[i];
      at(g, e.ball[dark * 3 + i], mx + q[0], my + q[1]);
      at(g, e.iris[dark], mx + q[0] + lk * (i === 2 ? 1.5 : 8), my + q[1] + (i === 2 ? 3 : 0.6 - abs(lk) * 0.6)); at(g, e.lids[(dark * 3 + i) * STEPS + k], mx + q[0], my + q[1]);      // both look down at whoever moved
    }
  }
  function moonY(o, fy) {                                              // it hangs lower when the arena is short, so the eyes are never cut off
    var room = min(178, max(86, num(o.floorY, 172) - num(o.top, num(o.floorY, 172) - 138)));
    return fy - round(50 + min(52, room - 86) * 0.52 + max(0, room - 138) * 0.25);
  }
  function flower(g, e, f, cx, fy, t, o, end) {
    var x = onFloor(f.u, f.y, cx), s, k, y, w; if (x < -12 || x > W + 12) return;
    k = cl(num(o.eyes, 0) - f.n) * (1 - end); k = round(cl(k * 1.3 - 0.15 * sin(f.s)) * (FN - 1)); s = sin(t * 0.9 + f.u * 0.05 + f.s) * f.h * 0.07; y = fy + f.y - f.h;
    g.fillStyle = HEX[f.y > 24 ? Q.stone[0] : Q.stone[2]]; g.fillRect(half(x), half(fy + f.y - f.h * 0.5), 0.5, f.h * 0.5); g.fillRect(half(x + s * 0.5), half(y), 0.5, f.h * 0.5 + 0.5);
    w = num(o.look, 0) * k * 0.25; if (f.y < 16) g.globalAlpha = 0.66; g.drawImage(e.fl, k * FC, f.z * FC, FC, FC, half(x + s + w) - FC / 4, half(y) - FC / 4, FC / 2, FC / 2); g.globalAlpha = 1;
  }
  function moonBg(g, t, cam, o) {
    var e = moon(), cx = min(66, max(-66, num(cam && cam.x, 0))), cy = num(cam && cam.y, 0), fy = round(num(o.floorY, 172) - cy), turn = cl(num(o.turn, 0)), end = cl(num(o.end, 0));
    var k = turn * turn * (3 - 2 * turn), mx = half(90 - cx * 0.05), my = moonY(o, round(num(o.floorY, 172) - cy * 0.15)), i, x, y, a, b, r, w;
    g.imageSmoothingEnabled = true; if (k < 1) g.drawImage(e.sky[0], mx - 150, my - 190, 300, 380); if (k > 0) { g.globalAlpha = k; g.drawImage(e.sky[1], mx - 150, my - 190, 300, 380); g.globalAlpha = 1; } g.imageSmoothingEnabled = false;
    for (i = 0; i < 26; i++) { x = mod(rnd(i, 1, 12) * 200 - cx * 0.02, 200) - 10; y = my - 86 + rnd(i, 2, 12) * 130; if ((x - mx) * (x - mx) + (y - my) * (y - my) < 7000 || sin(t * (0.5 + rnd(i, 3, 12)) + i) < -0.6) continue; fill(g, i % 4 ? Q.bone[1] : Q.bone[2], x, y, 0.5, 0.5); }
    if (turn < 1) face(g, e, mx, my, t, o, 0, end);
    if (turn > 0) {                                                    // the shadow slides across, and what it covers is already the other moon
      if (turn < 1) { g.save(); g.beginPath(); g.arc(mx - (1 - turn) * (MR * 2 + 3), my, MR + 0.6, 0, PI * 2); g.clip(); }
      face(g, e, mx, my, t, o, 1, end); if (turn < 1) g.restore();
    }
    b = num(o.cut, 0); if (b > 0.02) for (y = -MR + 5; y < MR - 5; y += 0.5) {      // the blow went on, across its face: light stands in the opening, and it closes
      if (abs(y) / (MR - 13) > b * 3) continue; w = max(0.5, b * 4.5 * (1 - abs(y) / MR)); a = mx + (num(o.cutD, 1) > 0 ? y : -y) + 0.6 * sin(y * 0.4);
      fill(g, b > 0.8 ? Q.gold[4] : b > 0.45 ? Q.ember[2] : Q.cloth[2], a - w / 2 - 0.5, my + y, w + 1, 0.5); fill(g, b > 0.5 ? Q.bone[5] : b > 0.36 ? Q.gold[5] : Q.ember[3], a - w / 2, my + y, w, 0.5);
    }
    g.imageSmoothingEnabled = true; for (i = 0; i < 2; i++) g.drawImage(e.cloud[i], mod(t * (2.1 + i * 1.3) + 150 + i * 190 - cx * 0.12, 340) - 140, my - 62 + i * 78, 130, 14); g.imageSmoothingEnabled = false;
    Z.put(g, e.hill, cx, fy);
    g.imageSmoothingEnabled = true; g.globalAlpha = 0.4 - 0.18 * k; x = mod(t * 3.1 + cx * 0.4, 256); g.drawImage(e.mist[0], -x, fy - 60, 256, 40); g.drawImage(e.mist[0], 256 - x, fy - 60, 256, 40); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    ground(g, e.mead, cx, fy);
    for (i = 0; i < FL.length; i++) flower(g, e, FL[i], cx, fy, t, o, end);
    for (i = 0; i < 16; i++) {                                         // petals fall, or rise to it once it is dark
      a = mod(rnd(i, 1, 171) * 140 + t * (4 + i % 4), 140); x = mod(rnd(i, 2, 171) * 200 + sin(t * 0.7 + i) * 9 - cx * 0.5, 190) - 5; y = fy - (turn > 0.5 ? a : 140 - a); fill(g, turn > 0.5 ? (i & 1 ? Q.ember[2] : Q.ember[3]) : i & 1 ? Q.bone[2] : Q.bone[3], x, y, sin(t * 2 + i) > 0 ? 1 : 0.5, sin(t * 2 + i) > 0 ? 0.5 : 1);
    }
  }
  function moonFg(g, t, cam, o) {
    var e = moon(), cx = min(66, max(-66, num(cam && cam.x, 0))), fy = round(num(o.floorY, 172) - num(cam && cam.y, 0)), x;
    g.imageSmoothingEnabled = true; g.globalAlpha = 0.12; x = mod(-t * 5.3 + cx * 1.2, 256); g.drawImage(e.mist[1], -x, fy - 14, 256, 30); g.drawImage(e.mist[1], 256 - x, fy - 14, 256, 30); g.globalAlpha = 1;
    g.drawImage(e.brink.cv, -34 - cx * 0.9, fy + 14, 110, 44); g.drawImage(e.brink.cv, 112 - cx * 0.9, fy + 16, 110, 44); g.imageSmoothingEnabled = false;
  }

  // --- its light: the moon stands behind everything; in the eclipse only the ring is left, and every open eye is a lamp
  var ROSE = [1, 0.84, 0.72], HOT = [1, 0.85, 0.6], RING = [1, 0.36, 0.16], MCOL = [0, 0, 0], BEAM = { x: 0, y: 0, s: 0, col: [1, 0.72, 0.7], len: 0.7 };
  R.Art.LIGHT6.moon = function (q, t, cx, fy, o) {
    var L = R.Art.light6, k = cl(num(o.turn, 0)), end = cl(num(o.end, 0)), c = min(66, max(-66, cx)), x = 90 - c * 0.05, y = moonY(o, fy), i, a, n = num(o.eyes, 0) * (1 - end), d = 1 - 0.7 * end, f = num(o.flash, 0) * 0.4; k = k * k * (3 - 2 * k);
    q.amb = [(0.7 + 0.12 * k + f) * d, (0.61 - 0.15 * k + f) * d, (0.65 - 0.2 * k + f) * d]; q.body = [0.6 + 0.16 * k, 0.56, 0.68 - 0.08 * k]; q.sky = [0.5 + 0.35 * k, 0.36 - 0.06 * k, 0.4 - 0.26 * k];
    for (i = 0; i < 3; i++) MCOL[i] = ROSE[i] + (RING[i] - ROSE[i]) * k;
    L.lamp(x, y + 10, 118, (0.62 - 0.1 * k) * d, MCOL, true); L.lamp(x, fy - 26, 100, (0.3 + 0.12 * k) * d, MCOL, true);
    if (k > 0.3) for (i = 0; i < 3; i++) { a = cl(n - i) * k; if (a > 0.05) L.lamp(x + EYES[i][0], y + EYES[i][1], 62, 0.8 * a, RING); }
    if (num(o.cut, 0) > 0.05) L.lamp(x, y, 130, num(o.cut, 0) * 0.9, HOT);
    BEAM.x = x; BEAM.y = y; BEAM.s = (0.34 + 0.2 * k) * d; for (i = 0; i < 3; i++) BEAM.col[i] = MCOL[i]; q.ray = BEAM;
    q.fog = 0.42; q.fogC = [0.34 - 0.06 * k, 0.24 - 0.12 * k, 0.34 - 0.2 * k]; q.fogH = 26; q.fogV = 5; q.lift = [0.016, 0.002, 0.014]; q.sat = 1.06; q.bloom = 0.5 + 0.35 * k; q.wide = 0.4 + 0.2 * k; q.knee = 0.7; q.con = 1.1; q.vig = 0.6; q.grain = 0.02;
  };
  R.Art.ROOMS.moon = { bg: moonBg, fg: moonFg, prime: moon };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
