// SHOW ME MY RIVAL 2.0 - THE KILN in soot and bone: a nearly black page with one low half circle of fire at the floor. Light comes from below. Everything else is soot and bone and stays quiet:
// the wall, the hood and what hangs are dark on dark, no tips glow, so that he and his hammer are the palest things in the room. Do not put fire anywhere else, except where a move needs it for a moment.
// The room stands round x = 90, as the older Kiln did: the anvil is at 90, its face 15 high, you stand left of it, he stands right.
//
// WHAT MOVES MAY CHANGE (S.o, fresh for each fight; the place draws it, the bodies are lit by it):
//   fire    0 .. 1.5     how hot the fire is. 0 dead, 0.3 banked, 0.55 as the fight begins, 1 roaring, above 1 it comes out over the arch. Tween it: R.Engine.tween(S.o, 'fire', 1, 0.3)
//   hot     { p: { S, G, F }, r: { S, G, F } }     true: this kind is hot. An iron glows in the fire (yours left, his right: S a bar, G a plate, F a hook), and his hammer or your blade glows (kiln_body.js)
//   anvil   { x: 90, y: 0, tip: 0, split: 0, hot: 0 }     x where it stands, y height (0 floor, minus up), tip in radians, split 0..1 its two halves apart, hot 0..1 its face glows. Written by moves or by R.KilnRoom.shove
//   fallen  [ { x, kind: 0..2, lean: -1 0 1, hot: 0..1, at: 1 } ]     blades that stick in the floor, at: 0 up in the roof .. 1 in the floor. At most 6. Use R.KilnRoom.drop. While you both rest the picture shows x 35 to 145
//   broken  0 .. 1       the wall of the furnace: 0 whole, up to 1 broken open, a black hole as high as two men, its fire still low (above 0.95 it fills the hole). Bricks fly when it rises
//   great   0 .. 1       the great hammer on its chain over the anvil: 0 up under the hood, 1 its face lies on the anvil.   greatOn: false = it is gone
//   scars   [ x, ... ]   where a hammer went into the floor: a hole that glows at first. At most 8
//   coals   0 .. 1       burning coals lie over the floor
//   mist    0 .. 1       steam over the floor
// S.flare(v, sec) and S.jolt(v) work as in the older Kiln: the fire jumps, the blades ring. They fall again by themselves.
//
// R.KilnRoom.drop(S, x, { sec: 0.24, kind, lean, hot })   a blade comes loose and is in the floor after sec (you hear and see it); returns its entry. .pull(S, entry) takes it away
// R.KilnRoom.shove(S, x, sec)    the anvil slides there with sparks.     .home(S)  the anvil back to 90 (moves that jump over it expect it there)
// R.KilnRoom.lend(...ids)        takes moves of the older Kiln (src/beats/kiln_his.js, kiln_yours.js) into this room as they are. For a cell that has no move of its own yet, they all come by themselves
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.place) return;
  var M = Math, F = R.Fort, H = F.H, K = R.Grit.kit, P = K.P, INK = K.INK, E = P.ember, Y = P.gold, UP = 300, AX = 90, FW = 200, FHH = 150, LIVE = { flare: 0, jolt: 0, heat: 0, flash: 0 }, ROOM = R.KilnRoom = { AX: AX, TOP: 15 };
  var RX = 47, RY = 38, PW = 0.62;                                       // the mouth, and how fast the wall passes
  var FIRE = [E[0], E[1], E[2], E[3], E[4], Y[5]];
  // tones 0..6 the world, 7..12 fire. A deed takes the fire too
  // The lens takes a pixel of a body that has the wall's own colour for wall, so the black of the wall is not quite the black of what stands before it
  var DEEP = P.stone[0];
  function ramp(hue, own) { var m = K.HUES[hue].slice(); if (!own) m[0] = DEEP; else if (!hue && own > 1) { m[1] = P.stone[1]; m[2] = P.stone[2]; m[3] = P.stone[3]; m[4] = P.stone[5]; } return m.concat(hue ? [INK, m[1], m[2], m[3], m[4], m[6]] : FIRE); }
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  // how much light the fire gives the room: 0 as the fight goes, 1 little, 2 none, 3 the fire is high, 4 a blow has landed: for a moment the wall is white and both of you are black before it
  var LEV = [[0, 0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12], [0, 0, 0, 1, 1, 2, 3, 0, 7, 8, 8, 9, 10], [0, 0, 0, 0, 1, 1, 2, 0, 0, 0, 7, 8, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [0, 2, 3, 4, 5, 6, 6, 8, 9, 10, 11, 12, 12]];
  function sheet(w, h, f, own) {
    var a = new Int8Array(w * h), x, y, q = { w: w, h: h, cv: [] }; for (y = 0; y < h; y++) for (x = 0; x < w; x++) a[y * w + x] = f(x, y);
    q.get = function (hue, cold) { var n = hue + (cold || 0) * 4, c = q.cv[n], g, d, u, i, m; if (c) return c; c = q.cv[n] = document.createElement('canvas'); c.width = w; c.height = h; g = c.getContext('2d'); d = g.createImageData(w, h); u = new Uint32Array(d.data.buffer); m = ramp(hue, own); m = LEV[cold || 0].map(function (j) { return m[j]; });
      m = m.map(abgr); for (i = 0; i < a.length; i++) if (a[i] >= 0) u[i] = m[a[i]]; g.putImageData(d, 0, 0); return c; };
    return q;
  }
  function three(w, h, f, own) { return [0, 1, 2].map(function (v) { return sheet(w, h, function (x, y) { return f(x, y, v); }, own); }); }
  var h = K.h, fl = K.fl, st = K.st, big = K.big, cl = K.cl;

  // ---------------------------------------------------------------- the wall. x from the middle of the mouth, y from the floor, up is minus
  var WX = 170, WW = WX * 2, LIP = -118;
  function hood(y) { return y > LIP ? 0 : 27 + 45 * M.exp((y - LIP) / 34); }        // half as wide as the smoke hood is at this height
  function mouth(x, y, open) {                                           // under 1: in the fire
    var a = x / RX, b = y / RY, r = M.sqrt(a * a + b * b), c, d; if (!open) return r;
    a = (x + 4 + 5 * M.sin(y * 0.07)) / 62; b = y / 92; c = M.sqrt(a * a + b * b) + (big(x + 300, y + 300, 11) - 0.5) * 0.5 + (big(x + 90, y + 400, 5) - 0.5) * 0.16; d = M.abs(x - 6 + big(4, y + 300, 9) * 20) / (7 + (y + 140) * 0.05); if (y < -70 && y > -136 && d < 1) c = M.min(c, d);
    return M.min(r, c);
  }
  function wall(open) {
    return function (X, Y0, v) {
      var x = X - WX, y = Y0 - UP, s = st(X + v * 17, Y0 + v * 29), f = fl(X + v * 40, Y0), d = mouth(x, y, open) + (f - 0.5) * 0.07, r = M.sqrt(x * x + y * y), a = M.atan2(-y, x), i, u, w, b;
      if (y > -3) return M.abs(x) < 60 ? 0 : s > 0.6 ? 1 : 0;
      if (d < 1) return -1;
      w = LIP + x * x * 0.0035 + (big(X, 7, 20) - 0.5) * 7;                // the hood: its lip is lit from below and sags at both ends; in its throat the light of the fire stands in the smoke, up to the roof
      if (y < w + 8 && M.abs(x) < 84 + (f - 0.5) * 6) {
        u = w + 8 - y; if (u < 11) return u < 2.6 ? (f < 0.16 ? 1 : 5) : u < 5 ? (s > 0.4 ? 3 : 2) : s > 0.8 ? 2 : 0;
        b = hood(y - 6) + (f - 0.5) * 5 + (big(4, Y0, 13) - 0.5) * 7 - M.abs(x); if (b < 0) return b > -3 ? 0 : slab(X, Y0, s, f, 0.42 - (LIP - y) * 0.0016);
        if (b < 3) return f < 0.3 ? 1 : 3;
        // smoke: long torn strokes that climb. Palest low down and on one side
        i = big(X + (y * 0.24 | 0), Y0 + v * 5, 16) * 0.55 + big(X * 2 + y * 0.3, Y0 + v * 9, 9) * 0.3 + s * 0.24; r = 1.02 - (LIP - y) / 235 - M.abs(x + 9 - (y + 118) * 0.05) / 74; r += i - 0.6;
        return b < 9 && s > 0.35 ? 0 : r > 0.86 ? 5 : r > 0.62 ? 4 : r > 0.38 ? 3 : r > 0.17 ? 2 : r > 0 ? 1 : 0;
      }
      if (d < (open && y < -44 ? 1.13 : 1.07)) return f < 0.2 ? 0 : open && (y < -44 || M.abs(x) > 50) ? (s > 0.8 ? 5 : 4) : s > 0.5 ? 11 : 10;              // the edge of the stone in the fire itself
      u = open ? 9 : (d - 1.07) * RY;
      if (!open && u < 13) {                                             // the ring of the arch: big stones, each its own light
        i = M.floor(a / M.PI * 13 + 0.02); w = a / M.PI * 13 - i; if (w < 0.08 || u > 11.8) return 0; b = h(i, 4, 31);
        return u < 1.6 ? 0 : u < 6 ? (s > 0.25 + b * 0.4 ? 5 : 3) : s > 0.45 + b * 0.4 ? 4 : b > 0.5 ? 2 : 3;
      }
      if (open && d < 1.2) return s > 0.7 ? 2 : 0;
      // the wall: the fire throws its light up it as a wide torn fan. He is black before it
      b = 1 - (r - 52) / (92 + 34 * big(a * 40 + 200, 4, 9)) + (y > -14 ? (y + 14) * 0.03 : 0); return slab(X, Y0, s, f, M.max(b, 0.2 - r * 0.0006), a, r);
    };
  }
  // courses of stone round the mouth, and how light l (0..1) lies on them with a dry brush
  function slab(X, Y0, s, f, l, a, r) {
    var i, w, u, q, x = X - WX; if (a === undefined) { r = M.sqrt(x * x + (Y0 - UP) * (Y0 - UP)); a = M.atan2(UP - Y0, x); }
    w = a / M.PI * 21 + (big(X, Y0, 34) - 0.5) * 1.1 + (f - 0.5) * 0.1; i = M.floor(w); w -= i; q = (r + h(i, 3, 35) * 30) / 24; u = M.floor(q); if (w < 0.07 || q - u < 0.08) return l > 0.7 && s > 0.8 ? 1 : 0;
    l += (h(i, u, 36) - 0.5) * 0.36 + (s - 0.5) * 0.5 + (q - u < 0.24 ? 0.12 : 0); return l > 0.98 ? 5 : l > 0.74 ? 4 : l > 0.5 ? 3 : l > 0.27 ? 2 : l > 0.06 ? 1 : 0;
  }
  // ---------------------------------------------------------------- the floor: what falls out of the mouth lies on it in broken strokes
  function floor(X, y, v) {
    var x = X - 180, k = 1 + y / 60, u = M.abs(x) / k, s = st(M.round(X * 0.6) + v * 31, y * 5 + v * 13), f = fl(X + v * 9, y); if (y < 2) return u < 50 ? (s > 0.3 ? 10 : 0) : s > 0.5 ? 3 : 0;
    if (u < 42 && y < 20) return s > 0.78 + y / 60 + u / 160 ? (y < 5 && s > 0.9 ? 10 : 9) : 0;
    return s > 0.84 + y / 500 + u / 900 ? (u < 74 && y < 24 ? 4 : y < 50 ? 2 : 1) : 0;
  }
  // ---------------------------------------------------------------- iron. Blades hang with the point down: 0 a long sword, 1 a cleaver, 2 a saw-backed one. lean: the same, in the floor
  var KIND = [function (t) { return t < 5 ? 7 : t < 50 ? 3.4 : 3.4 - (t - 50) * 0.3; }, function (t) { return t < 6 ? 1.6 : t < 44 ? 6 + M.sin(t * 0.1) : 6.6 - (t - 44) * 0.6; }, function (t, x) { return t < 5 ? 5 : t < 52 ? (x < 0 ? 3.2 + (t % 6) * 0.5 : 3) : 3.4 - (t - 52) * 0.36; }];
  function s1(X, Y0, v) { return st(X + v * 5, Y0); }
  function steel(kind, x, y, X, Y0, v, dull) {                                 // y down from the hand guard
    var u = x + (fl(X + v * 23, Y0) - 0.5) * 1.2, n; if (y < -9 || y > 64) return -1; if (y < 0) return M.abs(u) < 1.6 ? (y < -7 ? 4 : 0) : -1;
    n = KIND[kind](y, u); if (M.abs(u) > n || n <= 0) return -1; if (dull) return u > n - 1.5 ? (fl(X * 2, Y0 + v * 9) > 0.24 ? 3 : 0) : u < 0 ? 1 : s1(X, Y0, v) > 0.7 ? 2 : 0; if (y < 6 && kind !== 1) return u > n - 2 || y < 1.4 ? 4 : 0;
    if (u > n - 1.5) return fl(X * 2, Y0 + v * 9) > 0.24 ? (y > 40 ? 5 : 4) : 0; return u < -n + 1.2 ? 3 : u > n * 0.3 ? 2 : 1;
  }
  // Things the bodies touch are painted for the size the eye shows now, as the bodies are, and stand where the bodies stand (the wall and the floor keep their size, lens7.js 'place').
  // f(x, y, v, X, Y) x, y in units from the thing's own foot, y up is minus; X, Y its pixel, for the noise
  function prop(x0, y0, w, hh, f) { var q = {}; return function (d, hue, v, cold) { var k = M.round(d * 100), s = q[k] || (q[k] = three(M.ceil(w * d), M.ceil(hh * d), function (X, Y0, v) { return f(x0 + (X + 0.5) / d, y0 + (Y0 + 0.5) / d, v, X, Y0); }, 2)); return [s[v].get(hue, cold), x0, y0, s[v].w / d, s[v].h / d]; }; }
  function put(g, a, x, y, d, z) { z = z || 1; g.drawImage(a[0], M.round((x + a[1] * z) * d) / d, M.round((y + a[2] * z) * d) / d, a[3] * z, a[4] * z); }
  function anvil(half) { return prop(-24, -16, 42, 16, function (x, y, v, X, Y0) {      // face 15 high, a horn to the left, on a block
    var f = fl(X + v * 13, Y0), w, l, cut = M.sin(y * 0.9) * 1.6 + 1; if (half && (half < 0 ? x > cut : x < cut)) return -1; if (y < -15 || y >= 0) return -1;
    if (y < -8.6) { l = y < -13 ? -22 : -20 + (y + 13) * 3; if (x < l || x > 16) return -1; if (x < -12 && y > -13.4 + (x + 22) * 0.8) return -1; return y < -14 ? (f > 0.1 ? 5 : 3) : half && M.abs(x - cut) < 1.4 ? 11 : x > 14.8 && f > 0.4 ? 3 : 0; }
    w = y < -5 ? 7 : 7 + (y + 5) * 1.7; if (half && M.abs(x - cut) < 1.4 && M.abs(x) < w) return 10; if (M.abs(x) > w) return -1; return 0;
  }); }
  var ANV = [anvil(0), anvil(-1), anvil(1)];
  var GREAT = prop(-22, -34, 44, 34, function (x, y, v, X, Y0) {         // the great hammer: its face is the lowest row
    var f = fl(X + v * 13, Y0), s = st(X + v * 7, Y0), w = y < -28 ? 10 : y < -25 ? 17 : y > -5 ? 21 : 18.5; w += (f - 0.5) * 1.2; if (M.abs(x) > w) return -1;
    if (y > -1.8) return f < 0.12 ? 0 : 4; if (y > -4) return s > 0.5 ? 2 : 0; if (y > -7 && y < -5.6) return 0; if (x < -w + 1.6) return f < 0.2 ? 0 : 3; if (x > w - 1.4) return f < 0.5 ? 0 : 2; if (y < -25 && y > -26.2) return x < 6 + f * 8 ? 4 : 0; return x < -w * 0.45 ? (s > 0.4 ? 2 : 1) : s > 0.92 ? 2 : x < w * 0.2 - y * 0.3 - 8 ? 1 : 0;
  });
  var STUCK = [0, 1, 2].map(function (k) { return [-1, 0, 1].map(function (l) { var a = -l * 0.3, c = M.cos(a), s = M.sin(a); return prop(-24, -56, 48, 57, function (x, y, v, X, Y0) { return steel(k, (x * c + y * s) * 1.25, (-x * s + y * c) * 1.25 + 62, X, Y0, v); }); }); });
  function heap(X, Y0, v) { var x = X - 40, y = 30 - Y0, t = 24 - M.abs(x) * 0.62 + (big(X, 4, 6) - 0.5) * 13 + (big(X, 9, 3) - 0.5) * 5, s; if (y > t) return -1; s = st(X + v * 9, Y0 + v * 3); return y > t - 1.6 && x > -6 ? (s > 0.5 ? 1 : 0) : 0; }
  function near(X, Y0, v) { var y = 46 - Y0, t = 15 + (big(X % 260, 3, 24) - 0.5) * 34 + (big(X % 260, 6, 5) - 0.5) * 9, s = st(X + v * 9, Y0); if (y > t) return -1; return y > t - 1.6 ? (s > 0.55 ? 1 : 0) : 0; }

  // ---------------------------------------------------------------- the fire: 12 drawings a second. A dark bed, torn tongues, and only at the root of them something bright
  var FB = null, FQ = '';
  function fire(t, heat, open, hue) {
    var n = M.floor(t * 12), key = n + ':' + M.round(heat * 12) + ':' + open + ':' + hue, x, y, i, u, q, a, b, d, m, c, r, top; if (key === FQ) return FB.c; FQ = key;
    if (!FB) { FB = { c: document.createElement('canvas'), top: new Float32Array(FW * 4) }; FB.c.width = FW; FB.c.height = FHH; FB.g = FB.c.getContext('2d'); FB.d = FB.g.createImageData(FW, FHH); FB.u = new Uint32Array(FB.d.data.buffer); }
    u = FB.u; u.fill(0); m = ramp(hue).map(abgr); top = FB.top; var hh = [0.96, 0.62, 0.36, 0.17], T = t;
    for (x = 0; x < FW; x++) { a = x - FW / 2; for (i = 0; i < 4; i++) { q = 0.5 + 0.5 * M.sin(a * 0.19 + T * 3.1 + i * 2) * M.sin(a * 0.083 - T * 1.9 + i) + 0.34 * M.sin(a * 0.41 - T * 5 + i * 3); d = 1 - M.pow(M.abs(a) / ((open ? 60 : 54) + 8 * heat), 2); top[i * FW + x] = M.max(0, d) * hh[i] * (10 + heat * (open ? 56 : 48)) * (0.45 + 0.75 * M.max(0, q)); } }
    for (y = open || heat >= 0.95 ? 0 : FHH - RY * 1.2 | 0; y < FHH; y++) { r = y - FHH; for (x = 0; x < FW; x++) {
      a = x - FW / 2; b = -r; d = mouthQ(x, y, open); if (d > 1 && heat < 0.95) continue; c = 0; for (i = 3; i >= 0; i--) if (b < top[i * FW + x]) { c = i + 1; break; }
      q = st(x * 2 + n * 11, y + n * 23); if (c && q < 0.13 + 0.34 * (b / (top[(c - 1) * FW + x] + 1) - 0.4)) c--;
      if (d > 1) { if (c > 1 && b > 20) u[y * FW + x] = m[c === 2 ? 9 : c === 3 ? 10 : 11]; continue; }
      if (!c) { u[y * FW + x] = m[b > 44 + 14 * q || M.abs(a) > 52 - M.max(0, b - 14) * 0.5 - 6 * q ? 0 : heat < 0.1 ? 0 : q > 0.88 - heat * 0.1 ? 8 : q < 0.3 ? 0 : 7]; continue; }
      u[y * FW + x] = m[7 + (heat < 0.14 ? M.max(0, c - 2) : c < 4 ? c : heat > 0.5 || q > 0.5 ? 5 : 4)];
    } }
    FB.g.putImageData(FB.d, 0, 0); return FB.c;
  }
  var MQ = [null, null];
  function mouthQ(x, y, open) { var k = open ? 1 : 0, q = MQ[k], i, j; if (!q) { q = MQ[k] = new Float32Array(FW * FHH); for (j = 0; j < FHH; j++) for (i = 0; i < FW; i++) q[j * FW + i] = mouth(i - FW / 2, j - FHH, k); } return q[y * FW + x]; }

  function line(g, c, x0, y0, x1, y1, w) { var n = M.max(M.abs(x1 - x0), M.abs(y1 - y0)) || 1, i; g.fillStyle = R.Pal.hex[c]; for (i = 0; i <= n; i++) g.fillRect(M.round(x0 + (x1 - x0) * i / n - w / 2), M.round(y0 + (y1 - y0) * i / n), w, w > 1 ? 2 : 1); }
  function chain(g, x, y0, y1, big_) { var y, w = big_ ? 5 : 3, i = 0; for (y = y1; y > y0; y -= big_ ? 7 : 5, i++) { K.fill(g, INK, x - (i & 1 ? 1 : w / 2), y - (big_ ? 7 : 5), i & 1 ? 2 : w, big_ ? 8 : 5); if (!(i & 1)) K.fill(g, P.steel[0], x + w / 2 - 1, y - (big_ ? 5 : 3), 1, 2); } }
  // the irons that are hot stand in the fire behind the anvil, their ends up. d: -1 yours, 1 his
  function irons(p, hot, x0, d) {
    var i, x, y, ex, ey, r = ramp(p.hue), g = p.g, c = r[h(M.floor(p.t * 8), d, 6) > 0.4 ? 12 : 11]; if (!hot) return; if (CO === 2) { r[11] = r[7]; c = r[8]; }      // with the fire they go dark too
    for (i = 0; i < 3; i++) {
      if (!hot['SGF'[i]]) continue; x = x0 + d * (5 + i * 6); y = p.fy - 6; ex = x0 + d * (8 + i * 11); ey = p.fy - 25 + i * 3; line(g, INK, x, y, ex, ey + 8, 4);
      if (i === 0) { line(g, INK, ex, ey - 9, ex, ey + 10, 6); line(g, r[11], ex, ey - 7, ex, ey + 9, 4); line(g, c, ex, ey - 9, ex, ey + 7, 2); }
      else if (i === 1) { K.fill(g, INK, ex - 6, ey - 5, 12, 12); K.fill(g, r[11], ex - 4, ey - 3, 8, 7); K.fill(g, r[11], ex - 2, ey + 4, 4, 2); K.fill(g, c, ex - 2, ey - 1, 4, 3); }
      else { line(g, INK, ex, ey + 8, ex, ey - 4, 5); line(g, INK, ex, ey - 4, ex + d * 9, ey - 5, 5); line(g, INK, ex + d * 9, ey - 5, ex + d * 9, ey + 3, 5); line(g, r[11], ex, ey + 8, ex, ey - 4, 3); line(g, r[11], ex, ey - 4, ex + d * 9, ey - 4, 3); line(g, c, ex + d * 9, ey - 4, ex + d * 9, ey + 3, 2); }
    }
  }

  // ---------------------------------------------------------------- what hangs. [x from the middle, point's height, kind, how fast it passes]
  var HANG = [[-104, -92, 1, 0.7], [-84, -118, 0, 0.7], [-66, -98, 2, 0.76], [-124, -128, 2, 0.8], [64, -104, 0, 0.76], [82, -84, 1, 0.7], [100, -116, 2, 0.8], [122, -96, 0, 0.7], [146, -110, 1, 0.76], [-142, -104, 0, 0.76], [-46, -124, 1, 0.76], [44, -128, 2, 0.76]], NEARH = [[-48, -168, 1, 1.12], [52, -176, 0, 1.12], [-92, -178, 2, 1.12], [100, -182, 1, 1.12]];
  var S0 = { broken: 0, breakT: -9, jolt: 0, joltT: -9 };
  function hang(p, L, jt) { var i, q, x, a; for (i = 0; i < L.length; i++) { q = L[i]; if (gone(p.o, L === HANG ? i : -1)) continue; x = AX + q[0] * 1 - 90 - p.cx * q[3] + 90; a = M.sin(p.t * (0.7 + i * 0.13) + i) * 1.2 + jt * M.sin(p.t * 46 + i * 2) * 3; x = M.round(x + a); if (x < -20 || x > 200) continue; chain(p.g, x, -4, p.fy + q[1] - 70); p.g.drawImage(p.q.steel[q[2]][p.v].get(p.hue, CO), x - 12, p.fy + q[1] - 74); } }
  var CO = 0;                                                            // 0 the fire lights the room, 1 hardly, 2 no more
  function gone(o, i) { var l = o.fallen, j; if (l && i >= 0) for (j = 0; j < l.length; j++) if (l[j].from === i) return true; return false; }

  // paint the bright sheets one a picture while nothing happens, so the first blow does not have to wait for them
  function warm(p) {
    var i, j, k, q, n = ['wall', 'floor', 'heap', 'near', 'open']; if (p.hue) return;
    for (i = 0; i < 5; i++) for (j = 4; j > 2; j--) for (k = 0; k < 3; k++) { q = p.q[n[i]][k]; if (!q.cv[j * 4]) { q.get(0, j); return; } }
  }

  function back(p) {
    var o = p.o, g = p.g, t = p.t, m = p.m, r = ramp(p.hue), x0 = M.round(AX - p.cx * PW), jt = cl(LIVE.jolt || 0), heat = cl(K.num(o.fire, 0.55) + cl(LIVE.flare || 0) * 0.7, 0, 1.6), br = cl(K.num(o.broken, 0)), i, x, y, u, a, L = R.KilnBody.lit;
    L.fire = M.min(1.3, heat); L.hot = o.hot; if (br > S0.broken + 0.01) S0.breakT = t; else if (t < S0.breakT) S0.breakT = -9; S0.broken = br; CO = heat < 0.16 ? 2 : heat < 0.34 ? 1 : (LIVE.flare || 0) > 0.72 ? 4 : heat < 0.74 ? 0 : 3; if (LIVE.flash > 0) CO = LIVE.flash > 0.16 ? 4 : M.max(3, CO === 4 ? 4 : 3); L.wall = CO === 0 || CO > 2;
    K.fill(g, DEEP, 0, 0, 180, p.fy);
    if (!(LIVE.flash > 0)) warm(p);
    // the fire first, then the wall with a hole in it
    g.drawImage(fire(t, heat, br > 0 ? 1 : 0, p.hue), x0 - FW / 2, p.fy - FHH);
    if (br < 1) g.drawImage(p.q.wall[p.v].get(p.hue, CO), x0 - WX, p.fy - UP);
    if (br > 0) { g.save(); if (br < 1) { K.torn(g, x0, p.fy - 40, 24 + br * 130); g.clip(); g.drawImage(fire(t, heat, 1, p.hue), x0 - FW / 2, p.fy - FHH); } g.drawImage(p.q.open[p.v].get(p.hue, CO), x0 - WX, p.fy - UP); g.restore(); }
    if (heat >= 0.95) g.drawImage(fire(t, heat, br > 0 ? 1 : 0, p.hue), 0, 0, FW, FHH - 34, x0 - FW / 2, p.fy - FHH, FW, FHH - 34);
    irons(p, o.hot && o.hot.p, x0, -1); irons(p, o.hot && o.hot.r, x0, 1);
    // slag on both sides, sparks up the throat
    g.drawImage(p.q.heap[p.v].get(p.hue, CO), M.round(4 - p.cx * 0.8) - 40, p.fy - 29); g.save(); g.translate(M.round(182 - p.cx * 0.8), 0); g.scale(-1, 1); g.drawImage(p.q.heap[p.v].get(p.hue, CO), -40, p.fy - 29); g.restore();
    for (i = 0; i < 3 + heat * 12; i++) { u = K.md(h(i, 1, 81) + t * (0.16 + h(i, 2, 81) * 0.3) * (0.6 + heat), 1); y = 20 + u * (40 + heat * 70); a = (h(i, 3, 81) - 0.5) * 80 * (1 - u * 0.7) + M.sin(t * 2 + i) * 5; K.fill(g, r[u < 0.3 ? 11 : u < 0.7 ? 10 : 9], x0 + a, p.fy - y, 1, 1 + (i % 3 === 0 ? 1 : 0)); }
    hang(p, HANG, jt);
    // bricks of the wall, thrown out when it breaks
    if ((u = t - S0.breakT) >= 0 && u < 1.1) for (i = 0; i < 26; i++) { a = (h(i, 1, 91) - 0.5) * 2; x = x0 + a * (20 + u * 150); y = -20 - h(i, 2, 91) * 90 - u * (40 + h(i, 3, 91) * 130) + 420 * u * u; if (y > 0) y = 0; a = 3 + i * 5 % 7; K.fill(g, INK, x, p.fy + y - a, a + 3, a); K.fill(g, i & 1 ? m[4] : r[10], x, p.fy + y - (i & 1 ? a : 1), a + 2, 1); }
  }
  // ---------------------------------------------------------------- what the bodies touch, in their own size. x of the world minus ox, y from the floor
  function world(g, t, ox, fy, o, hue) {
    var q = R.Lens7.state(), d = q.gl && !q.dead && q.sw > 0 ? 180 / q.sw : 1, r = ramp(hue), m = K.HUES[hue], v = M.floor(t * 6) % 3, jt = cl(LIVE.jolt || 0), a = o.anvil, l = o.fallen, s = o.scars, i, j, k, x, y, u, w, n;
    function fill(c, x, y, w, hh) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * d) / d, M.round(y * d) / d, M.max(1, M.round(w * d)) / d, M.max(1, M.round(hh * d)) / d); }
    function bar(c, x0, y0, x1, y1, w) { var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) * d) || 1, i; for (i = 0; i <= n; i++) fill(c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n, w, 1 / d); }
    if (s) { if (ROOM.of !== s) { ROOM.of = s; ROOM.at = []; ROOM.atx = []; } for (i = M.max(0, s.length - 8); i < s.length; i++) {
      x = s[i] - ox; if (ROOM.atx[i] !== s[i]) { ROOM.at[i] = t; ROOM.atx[i] = s[i]; } u = cl(1 - (t - ROOM.at[i]) / 6);      // a hole, cracks out of it, and for a while the heat of the blow
      for (j = 0; j < 8; j++) { y = j * 1.4; w = 3 + 10 * M.sin((j + 1) / 9 * M.PI) * (0.7 + 0.5 * h(i, j, 95)); k = (h(i, j, 96) - 0.5) * 6; fill(m[4], x - w + k - 2, fy + y, 2.4, 0.7); fill(INK, x - w + k, fy + y, w * 2, 1.5); if (u > 0 && j > 1 && j < 7) fill(r[u > 0.7 ? 11 : u > 0.3 ? 10 : 9], x - w * 0.6 * u + k, fy + y + 0.6, w * 1.2 * u, 0.7); else if (j & 1) fill(m[3], x + w + k - 2, fy + y + 1, 3, 0.7); }
      for (j = 0; j < 4; j++) { w = (j & 1 ? 1 : -1); k = 10 + h(i, j, 97) * 16; bar(u > 0.4 ? r[9] : m[3], x + w * 9, fy + 2 + j * 2, x + w * (9 + k), fy + 1 + j * 3.4, 0.8); }
    } }
    if (o.coals > 0) for (i = 0; i < 46 * o.coals; i++) { x = AX + (h(i, 1, 97) - 0.5) * 210 - ox; y = 0.5 + h(i, 2, 97) * 20; w = 2 + h(i, 3, 97) * 3.4; fill(INK, x - 0.6, fy + y - 1.4, w + 1.2, 2.6); fill(r[9 + (h(i, M.floor(t * 5 + i), 98) * 3 | 0)], x, fy + y, w, 0.7); }
    if (o.greatOn !== false) { u = K.num(o.great, 0); y = -132 / d * (1 - u) - 15 * u; x = AX - ox + M.sin(t * 0.8) * 1.6 * (1 - u) + jt * M.sin(t * 40) * 2; w = (1 - u) / d + u; k = M.max(1, M.round(d * w * 4) / 4); for (n = y - 33 * w, i = 0; n > -fy - 8; n -= 5, i++) { w = i & 1 ? 1.4 : 4; fill(INK, x - w / 2 - 0.6, fy + n - 5, w + 1.2, 6); fill(m[i & 1 ? 2 : 3], x + w / 2 - 0.8, fy + n - 4, 0.8, 3); } put(g, GREAT(k, hue, v, CO), x, fy + y, d, (1 - u) / d + u); }
    if (a && !a.gone) {
      x = a.x - ox; y = fy + K.num(a.y, 0); u = cl(K.num(a.split, 0));
      if (u > 0) [-1, 1].forEach(function (e) { g.save(); g.imageSmoothingEnabled = false; g.translate(x + e * (1 + u * 8), y); g.rotate(e * u * 0.4 + K.num(a.tip, 0)); put(g, ANV[e < 0 ? 1 : 2](d, hue, v, CO === 2 ? 1 : 0), 0, 0, d); g.restore(); });
      else if (a.tip) { g.save(); g.imageSmoothingEnabled = false; g.translate(x, y); g.rotate(a.tip); put(g, ANV[0](d, hue, v, CO === 2 ? 1 : 0), 0, 0, d); g.restore(); } else put(g, ANV[0](d, hue, v, CO === 2 ? 1 : 0), x, y, d);
      if (a.hot > 0.05 && !u) { fill(r[a.hot > 0.6 ? 12 : 11], x - 14 * a.hot, y - 15, 28 * a.hot, 0.8); fill(r[10], x - 11 * a.hot, y - 14.2, 22 * a.hot, 0.8); }
    }
    if (l) for (i = 0; i < l.length; i++) {
      q = l[i]; u = K.num(q.at, 1); if (u >= 1 && !q.t0) q.t0 = t; x = q.x - ox; if (x < -40 || x > 220) continue; y = u < 1 ? -(fy + 10) * (1 - u * u) : 0; if (u >= 1 && t - q.t0 < 0.5) x += M.sin(t * 60) * 1.6 * (1 - (t - q.t0) * 2);
      put(g, STUCK[q.kind || 0][(u < 1 ? 0 : q.lean || 0) + 1](d, hue, v), x, fy + y, d); if (q.hot > 0.1) bar(r[q.hot > 0.6 ? 11 : 10], x, fy + y, x + (u < 1 ? 0 : q.lean || 0) * 8 * q.hot, fy + y - 26 * q.hot, 2); if (u >= 1) { fill(INK, x - 5, fy, 10, 1.4); fill(m[4], x + 2, fy - 0.7, 4, 0.7); }
    }
  }
  function ground(p) {
    var o = p.o, g = p.g, r = ramp(p.hue), m = p.m, i, j, x, y, w, s = o.scars, k, heat = R.KilnBody.lit.fire, u; K.fill(g, INK, 0, p.fy, 180, 240); g.drawImage(p.q.floor[p.v].get(p.hue, CO), M.round(AX - p.cx) - 180, p.fy);
  }
  function front(p) {
    var o = p.o, g = p.g, i, x, y, u, jt = cl(LIVE.jolt || 0); hang(p, NEARH, jt);
    if (o.mist > 0) for (i = 0; i < 34 * o.mist; i++) { u = K.md(h(i, 1, 99) + p.t * (0.1 + h(i, 2, 99) * 0.2), 1); x = AX - p.cx + (h(i, 3, 99) - 0.5) * 200 + M.sin(p.t + i) * 8; y = p.fy + 6 - u * 60; K.fill(g, p.m[u < 0.4 ? 4 : 3], x, y, (10 + h(i, 4, 99) * 24) * (1 - u), 1 + (i & 1)); }
    x = -K.md(p.cx * 1.7 + 40, 260); for (; x < 180; x += 260) g.drawImage(p.q.near[p.v].get(p.hue, CO), M.round(x), p.fy + 26);
  }
  ROOM.at = []; ROOM.atx = []; ROOM.of = null;      // when each scar was made

  var place = R.Grit.place({ id: 'kiln', bounds: [-132, 312], flakes: 14, wind: 0, rush: function (p) { var r = ramp(p.hue); return [p.m[0], p.m[0], p.m[1], p.m[2], p.m[4], r[9]]; },
    build: function () {
      var i, q = { wall: three(WW, UP, wall(false)), open: three(WW, UP, wall(true)), floor: three(360, 110, floor, true), heap: three(80, 30, heap), near: three(260, 46, near), steel: [] };
      for (i = 0; i < 3; i++) { (function (i) { q.steel.push(three(26, 76, function (X, Y0, v) { return steel(i, X - 12, Y0 - 10, X, Y0, v, true); })); })(i); }
      return q;
    }, back: back, floor: ground, front: front });

  // ---------------------------------------------------------------- what moves call
  var SLOT = 0;
  ROOM.drop = function (S, x, q) {
    q = q || {}; var o = S.o, i, b = -1, e; for (i = 0; i < HANG.length; i++) if (!gone(o, i) && (b < 0 || M.abs(HANG[i][0] + AX - x) < M.abs(HANG[b][0] + AX - x))) b = i;      // the blade that hangs nearest is the one that comes
    e = { x: x, kind: q.kind === undefined ? (b < 0 ? SLOT++ % 3 : HANG[b][2]) : q.kind, lean: q.lean === undefined ? (x < AX ? 1 : -1) : q.lean, hot: q.hot || 0, at: 0, from: b }; o.fallen.push(e); if (o.fallen.length > 6) o.fallen.shift();
    H.sfx('clank', 1.3, 0.6); R.Engine.tween(e, 'at', 1, q.sec || 0.24, 'lin'); R.Engine.co(function* () { yield q.sec || 0.24; if (S.o.fallen.indexOf(e) < 0) return; H.sfx('clang', 0.8, 0.7); H.sfx('land', 1.2, 0.5); S.kit.shake(2); S.kit.spark(x, -2, 9, -M.PI / 2, 1.8, 190, 22, 20); S.kit.puff(x, 0, true); }); return e;
  };
  ROOM.pull = function (S, e) { var i = S.o.fallen.indexOf(e); if (i >= 0) S.o.fallen.splice(i, 1); };
  ROOM.shove = function (S, x, sec) { var a = S.o.anvil, d = x > a.x ? 1 : -1; H.sfx('shove', 0.6, 0.9); S.kit.spark(a.x - d * 8, -1, 12, d > 0 ? M.PI + 0.4 : -0.4, 0.8, 210, 22, 20); R.Engine.tween(a, 'x', x, sec || 0.3, 'out'); };
  ROOM.home = function (S) { if (M.abs(S.o.anvil.x - AX) > 1) ROOM.shove(S, AX, 0.4); };

  // ---------------------------------------------------------------- the room
  function fresh() { return { fire: 0.55, hot: { p: { S: false, G: false, F: false }, r: { S: false, G: false, F: false } }, anvil: { x: AX, y: 0, tip: 0, split: 0, hot: 0 }, fallen: [], broken: 0, great: 0, greatOn: true, scars: [], coals: 0, mist: 0 }; }
  var REST = null, HELD = null, EYE = 1.2;                                           // between the blows the eye stands a little further off than in other rooms: he is as wide as he is high. A blow has the camera to itself
  F.room('kiln', { name: 'THE KILN', arena: function (o) { var A = place(o), b = A.back; A.live = LIVE; A.back = function (g, t, cam, op) { if (REST && REST.busy) { if (REST.kit.cam.zf === EYE) REST.kit.cam.zf = 0; if (REST.kit.cam.hold === HELD) REST.kit.cam.hold = null; REST = null; } b(g, t, cam, op); if (R.Grit.rush.k > 0) return; var T = R.Grit.stain; world(g, t, K.num(cam && cam.x, 0), op.floorY - K.num(cam && cam.y, 0), o, T.k > 0.4 ? T.hue : 0); }; return A; }, options: fresh, who: R.Rig7.BODY.forge ? 'forge' : 'smith', ink: 'kiln', mid: AX, span: [66, 114], near: 70, far: 82, walk: 'smithWalk', walkSpeed: 24, music: 'kiln', lamp: [1, 0.62, 0.3],
    text: { look: 'ONE HAND ON HIS ANVIL. HE DOES NOT LOOK UP.', says: '"TWICE IN THE FIRE. NOT A THIRD TIME."', break: { act: 'HIS HAND ON THE ANVIL. HIS OWN HAMMER.', after: ['HE HOLDS THE HAND CLOSE. NOT A WORD.', 'THE FIRE BURNS LOW, AND RED.'] }, letup: { act: 'THE GREAT HAMMER FALLS. STAND UNDER IT.', after: ['HE SITS DOWN AT THE FIRE.', '"THAT ONE WAS MEANT FOR ME," HE SAYS.'] }, betray: { act: 'GIVE HIM THE HANDLE, HOT END FIRST.', after: ['HE TOOK IT. HE BELIEVED YOU.', 'THE HAND DOES NOT OPEN AGAIN.'] } } });

  R.Classic.sets.f_kiln.rest = function (S) { var c = S.kit.cam, x = (S.P.x + S.V.x) / 2 + (S.V.x > S.P.x ? 15 : -15); REST = S; if (!c.zf && c.hold === null) { c.zf = EYE; c.fast = 6; c.hold = HELD = x; } else if (c.hold === HELD && c.zf === EYE) c.hold = HELD = x; };

  // The older moves. lend('swat', 'nail') takes these two; lend() alone fills every cell and side that has no move of its own. It is asked for by itself before a fight, when all files are in.
  // They think that the floor is theirs from 0 to 180 and the anvil at 90 to 96, which is so here. The list is shared, the functions are not copied: a move of this room with the same id wins
  ROOM.lend = function () {
    var set = R.Classic.sets.f_kiln, old = R.Classic.sets.kiln, ask = [].slice.call(arguments), have = {}; if (!old) return;
    set.moves.forEach(function (m) { have[m.id] = 1; if (!m.last) have[m.cell + (m.who === 'x' ? 'x' : m.who)] = 1; else have['z' + m.who] = 1; });
    old.moves.forEach(function (m) { var c = m.last ? 'z' + m.who : m.cell + m.who, n = {}, k; if (have[m.id] || (ask.length ? ask.indexOf(m.id) < 0 : have[c])) return; for (k in m) n[k] = m[k]; n.used = -99; n.lent = true; set.moves.push(n); });
  };
  (function (set) { var get = set.arena, done = false; set.arena = function () { if (!done) { done = true; ROOM.lend(); } return get(); }; })(R.Classic.sets.f_kiln);

  // As the fight goes on. The fire grows with what he has lost; at half of it a blade comes down; near the end the wall behind the fire breaks. Which kinds are hot is the rule's word (F.p.glow, F.r.glow).
  // A move that did one of these things itself has set S.o already, and nothing is done twice
  // a hard one is seen from near: a cut in at the contact, a fifth of a second, and out again. A move that sends the eye somewhere itself in that time has the word
  function closer(S) {
    var m = S.kit.cam, P = S.P, V = S.V, x = (P.x + V.x) / 2, z0 = m.zf, h0 = m.hold, f0 = P.free, f1 = V.free; if (m.zf > 1.45 || M.abs(P.x - V.x) > 84 || M.min(P.y, V.y) < -46) return; x = M.max(44, M.min(136, x)); H.jump(S, 1.62, x);
    R.Engine.co(function* () { yield 0.22; if (m.zf !== 1.62 || m.hold !== x) return; P.free = f0; V.free = f1; m.zf = z0 || 1; m.zt = 1 + (m.zf - 1) * 1.5; m.hold = h0; m.foc = h0 === null ? (P.x + V.x) / 2 : h0; m.look = 0; });
  }
  // every blow that lands: the wall goes white, and for four pictures both of you are only shapes before it
  F.on('kiln', { hit: function (S, FT, r) {
    var P = S.P, V = S.V, t = r && r.last ? 0.3 : 0.24; LIVE.flash = t; R.Engine.tween(LIVE, 'flash', 0, t, 'lin'); if (S.kit.black) P.tint = V.tint = INK; R.Engine.co(function* () { yield 0.075; P.tint = V.tint = 0; }); if (r && !r.last && (r.dmg >= 3 || r.w >= 3)) closer(S);
  }, turn: function (S, FT, r) {
    var o = S.o, all = FT.r.max || 20, u = 1 - M.max(0, FT.r.hp) / all, w; for (w in o.hot) (FT[w].glow || []).forEach(function (k) { if (!o.hot[w][k]) H.sfx('ember', 0.8, 0.8); o.hot[w][k] = true; });
    R.Engine.tween(o, 'fire', M.max(0.45, 0.55 + u * 0.4), 0.8, 'io');
    if (u >= 0.4 && !o.fallen.length) ROOM.drop(S, AX - 20, { lean: 1 }); if (u >= 0.7 && !o.broken) { H.sfx('door_burst', 0.6, 0.9); H.sfx('stone', 0.6, 0.8); S.kit.shake(5); S.flare(1, 1); S.jolt(1); R.Engine.tween(o, 'broken', 1, 0.5, 'out'); }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
