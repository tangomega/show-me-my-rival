// SHOW ME MY RIVAL - the scene painter of room stage: every picture of it, painted once, two pixels to a game unit.
// src/art/room_stage.js hangs them up and moves them. See LOOK6.md.
//
// A picture is a buffer of lightness (v, 0..1) and material (m, one of the ramps in MAT, blended from R.Pal.R7). It is
// built the way scenery is: a ground laid in by a function, then strokes of a brush (dab, line) over it, dark to light.
// ink() turns it into a canvas in clean steps. Painting is a generator: R.Art.stage6.work(ms) does a piece of it.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, exp = M.exp, PI = M.PI, floor = M.floor, max = M.max, min = M.min;
  var Z = R.Art.paint7, Q = R.Pal.R7, rnd = Z.rnd, vn = Z.vn, cl = Z.cl, sm = Z.smooth, mix = Z.mix, NO = -9;

  function c3(i) { return R.Pal.rgb[i]; }
  function mx(a, b, t) { a = c3(a); b = c3(b); return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
  var SUB = 3, LUT = [null], NAME = {};
  function mat(name, list) {
    var n = (list.length - 1) * SUB, o = new Uint8Array((n + 1) * 3), i, k, u, a, b, j;
    list = list.map(function (c) { return typeof c === 'number' ? c3(c) : c; });
    for (i = 0; i <= n; i++) { u = i / SUB; k = min(list.length - 2, floor(u)); u -= k; a = list[k]; b = list[k + 1]; for (j = 0; j < 3; j++) o[i * 3 + j] = mix(a[j], b[j], u); }
    NAME[name] = LUT.length; LUT.push(o);
  }
  mat('sky', [Q.night[0], mx(Q.night[1], Q.teal[0], 0.45), mx(Q.night[2], Q.teal[1], 0.5), mx(Q.night[3], Q.teal[2], 0.5), mx(Q.night[4], Q.teal[3], 0.45), mx(Q.night[5], Q.teal[4], 0.45), mx(Q.bone[4], Q.teal[4], 0.35)]);
  mat('leaf', [Q.night[0], mx(Q.teal[0], Q.night[1], 0.4), mx(Q.teal[1], Q.patina[0], 0.5), mx(Q.patina[1], Q.teal[1], 0.5), mx(Q.patina[1], Q.wood[3], 0.25), mx(Q.patina[2], Q.gold[2], 0.35), mx(Q.patina[3], Q.gold[4], 0.45)]);
  mat('bark', [Q.night[0], mx(Q.wood[0], Q.violet[0], 0.5), mx(Q.wood[1], Q.violet[1], 0.45), mx(Q.wood[2], Q.stone[3], 0.45), mx(Q.wood[3], Q.stone[4], 0.4), Q.wood[4], Q.wood[5]]);
  mat('hill', [Q.night[0], Q.night[1], mx(Q.night[2], Q.violet[1], 0.55), mx(Q.night[3], Q.violet[2], 0.45), mx(Q.stone[4], Q.night[4], 0.5), mx(Q.stone[5], Q.teal[4], 0.3)]);
  mat('moon', [mx(Q.night[2], Q.violet[1], 0.5), Q.stone[3], mx(Q.stone[4], Q.bone[1], 0.5), mx(Q.bone[2], Q.stone[5], 0.4), mx(Q.bone[3], Q.gold[4], 0.15), mx(Q.bone[4], Q.gold[4], 0.15)]);
  mat('board', [Q.wood[0], mx(Q.wood[0], Q.cloth[0], 0.4), Q.wood[1], mx(Q.wood[2], Q.gold[1], 0.25), mx(Q.wood[3], Q.gold[1], 0.25), mx(Q.wood[4], Q.gold[2], 0.2), Q.wood[5]]);
  mat('raw', [Q.night[0], Q.wood[0], Q.wood[1], Q.wood[2], Q.wood[3], Q.wood[4], Q.wood[5], mx(Q.bone[4], Q.wood[5], 0.4)]);
  mat('red', [Q.night[0], Q.cloth[0], Q.cloth[1], Q.cloth[2], Q.cloth[3], mx(Q.cloth[4], Q.gold[2], 0.15), Q.cloth[5]]);
  mat('brass', [Q.night[0], Q.bronze[0], Q.bronze[1], Q.bronze[2], Q.bronze[3], Q.bronze[4], mx(Q.bone[4], Q.bronze[4], 0.5)]);
  mat('iron', [Q.night[0], Q.steel[0], Q.steel[1], Q.steel[2], Q.steel[3], Q.steel[4], Q.steel[5]]);
  mat('dark', [Q.night[0], Q.stone[0], Q.stone[1], Q.stone[2], Q.stone[3], Q.stone[4], Q.stone[5]]);
  mat('guest', [Q.night[0], mx(Q.night[0], Q.cloth[0], 0.5), mx(Q.stone[0], Q.cloth[0], 0.4), mx(Q.stone[1], Q.wood[1], 0.5), mx(Q.wood[2], Q.cloth[1], 0.3), Q.wood[3], Q.wood[4]]);
  mat('bone', [Q.stone[0], Q.bone[0], Q.bone[1], Q.bone[2], Q.bone[3], Q.bone[4], Q.bone[5]]);
  mat('S', [Q.cloth[0], Q.cloth[1], Q.cloth[3], Q.cloth[4], Q.cloth[5], mx(Q.cloth[5], Q.gold[5], 0.6)]);
  mat('G', [Q.steel[0], Q.steel[1], mx(Q.steel[2], Q.night[4], 0.5), mx(Q.steel[3], Q.night[5], 0.6), mx(Q.steel[4], Q.teal[4], 0.2), Q.steel[5]]);
  mat('F', [Q.violet[0], Q.violet[1], Q.violet[2], Q.violet[3], Q.violet[4], mx(Q.violet[4], Q.bone[5], 0.6)]);
  mat('lamp', [Q.wood[1], Q.gold[1], Q.gold[2], mx(Q.gold[3], Q.wood[5], 0.5), mx(Q.gold[4], Q.bone[3], 0.4), mx(Q.gold[4], Q.bone[4], 0.3)]);
  mat('hall', [Q.night[0], mx(Q.night[1], Q.teal[0], 0.5), mx(Q.night[2], Q.teal[1], 0.35), mx(Q.night[3], Q.stone[2], 0.45), mx(Q.night[4], Q.stone[4], 0.4), Q.night[5]]);      // the velvet of the house: midnight, so that red stays his
  var N = NAME;

  // ---- the easel -------------------------------------------------------------------------------------------------
  function canvas(w, h) { var c; if (typeof document === 'undefined') return null; c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function buf(x0, y0, x1, y1) { var w = M.round((x1 - x0) * 2), h = M.round((y1 - y0) * 2); return { x: x0, y: y0, w: w, h: h, v: new Float32Array(w * h), m: new Uint8Array(w * h) }; }
  var mt = 0;                                                  // the material the next pixel takes: set by a painting function
  // f(x, y in units, X, Y) -> lightness, or NO to leave the pixel as it is
  function* lay(b, f, x0, y0, x1, y1) {
    var X, Y, v, k, a = x0 === undefined ? 0 : max(0, floor((x0 - b.x) * 2)), c = x1 === undefined ? b.w : min(b.w, M.ceil((x1 - b.x) * 2)), d = y0 === undefined ? 0 : max(0, floor((y0 - b.y) * 2)), e = y1 === undefined ? b.h : min(b.h, M.ceil((y1 - b.y) * 2)), n = 0;
    for (Y = d; Y < e; Y++) {
      for (X = a, k = Y * b.w + a; X < c; X++, k++) { v = f(b.x + (X + 0.5) / 2, b.y + (Y + 0.5) / 2, X, Y); if (v !== NO) { b.v[k] = v; b.m[k] = mt; } }
      n += c - a; if (n > 9000) { n = 0; yield; }
    }
  }
  // One stroke of a flat brush: an ellipse lying at `ang`, a little lighter towards its upper edge, worn at its ends.
  function dab(b, x, y, rx, ry, ang, m, v, only) {
    var c = cos(ang), s = sin(ang), r = max(rx, ry), X, Y, dx, dy, u, w, d, k, X1 = min(b.w - 1, M.ceil((x + r - b.x) * 2)), Y1 = min(b.h - 1, M.ceil((y + r - b.y) * 2));
    for (Y = max(0, floor((y - r - b.y) * 2)); Y <= Y1; Y++) for (X = max(0, floor((x - r - b.x) * 2)); X <= X1; X++) {
      dx = b.x + (X + 0.5) / 2 - x; dy = b.y + (Y + 0.5) / 2 - y; u = (dx * c + dy * s) / rx; w = (dy * c - dx * s) / ry; d = u * u + w * w;
      if (d > 1 || (d > 0.6 && rnd(X, Y, 3) < 0.3)) continue;
      k = Y * b.w + X; if (only && !b.m[k]) continue;
      b.v[k] = v - w * 0.045; b.m[k] = m;
    }
  }
  // a limb: round ends, widths w0 -> w1, light on the side `lit` (-1 left / up, 1 right / down)
  function line(b, x0, y0, x1, y1, w0, w1, m, v, lit) {
    var dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1, L = sqrt(q), r = max(w0, w1) / 2 + 0.5, X, Y, x, y, t, d, s, k, e;
    for (Y = max(0, floor((min(y0, y1) - r - b.y) * 2)); Y <= min(b.h - 1, M.ceil((max(y0, y1) + r - b.y) * 2)); Y++) for (X = max(0, floor((min(x0, x1) - r - b.x) * 2)); X <= min(b.w - 1, M.ceil((max(x0, x1) + r - b.x) * 2)); X++) {
      x = b.x + (X + 0.5) / 2; y = b.y + (Y + 0.5) / 2; t = cl(((x - x0) * dx + (y - y0) * dy) / q); e = max(0.3, mix(w0, w1, t) / 2); d = M.hypot(x - x0 - dx * t, y - y0 - dy * t); if (d > e) continue;
      s = ((x - x0) * dy - (y - y0) * dx) / L / e; k = Y * b.w + X; b.v[k] = lit ? v + s * lit * 0.16 : v; b.m[k] = m;
    }
  }
  // a clump of leaves, dark ones first; (lx, ly) = where its light is
  function* clump(b, x, y, rx, ry, n, v, lx, ly, seed, m) {
    var i, a, r, px, py, l;
    for (i = 0; i < n; i++) {
      a = rnd(i, seed, 41) * PI * 2; r = sqrt(rnd(i, seed, 42)) * (i < n * 0.3 ? 1 : 0.96); px = cos(a) * r; py = sin(a) * r; l = px * lx + py * ly;
      dab(b, x + px * rx, y + py * ry, 1.3 + rnd(i, seed, 43) * 1.7, 0.6 + rnd(i, seed, 44) * 0.6, (rnd(i, seed, 45) - 0.5) * 1.6 + (px > 0 ? 0.5 : -0.5), m || N.leaf, v * (0.45 + 0.55 * min(1, i / n * 1.3)) + (i > n * 0.3 ? l * 0.17 : -0.06) + (rnd(i, seed, 46) - 0.5) * 0.07);
      if (i % 40 === 39) yield;
    }
  }
  // the board it is sawn from: raw wood wherever the picture ends. dx, dy = the side of the edge that is seen
  function edge(b, dx, dy, v) {
    var s = b.m.slice(), X, Y, k, i, j; for (Y = 0; Y < b.h; Y++) for (X = 0; X < b.w; X++) { k = Y * b.w + X; if (!s[k]) continue; i = X + dx; j = Y + dy; if (i < 0 || j < 0 || i >= b.w || j >= b.h) continue; if (!s[j * b.w + i]) { b.m[k] = N.raw; b.v[k] = v; } }
  }
  function* ink(b, rough) {
    var cv = canvas(b.w, b.h), g, id, d, X, Y, k, n = 0, m, r, a, q = rough === undefined ? 0.5 : rough;
    if (!cv) return null;
    g = cv.getContext('2d'); id = g.createImageData(b.w, b.h); d = id.data;
    for (Y = 0, k = 0; Y < b.h; Y++) {
      for (X = 0; X < b.w; X++, k++) { if (!b.m[k]) continue; m = LUT[b.m[k]]; r = m.length / 3 - 1; a = M.round(cl(b.v[k]) * r + (rnd(X, Y, 7) - 0.5) * q); a = (a < 0 ? 0 : a > r ? r : a) * 3; d[k * 4] = m[a]; d[k * 4 + 1] = m[a + 1]; d[k * 4 + 2] = m[a + 2]; d[k * 4 + 3] = 255; }
      if ((n += b.w) > 16000) { n = 0; yield; }
    }
    g.putImageData(id, 0, 0); return { cv: cv, x: b.x, y: b.y, w: b.w / 2, h: b.h / 2 };
  }
  function* paint(x0, y0, x1, y1, f, rough) { var b = buf(x0, y0, x1, y1); yield* lay(b, f); return yield* ink(b, rough); }
  // light itself: a colour with a strength for each point, one or two units to a pixel, stretched softly when it is drawn
  function glow(x0, y0, x1, y1, st, f) {
    var w = M.ceil((x1 - x0) / st), h = M.ceil((y1 - y0) / st), cv = canvas(w, h), g, id, x, y, k = 0, a;
    if (!cv) return null; g = cv.getContext('2d'); id = g.createImageData(w, h);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, k += 4) { a = f(x0 + (x + 0.5) * st, y0 + (y + 0.5) * st); id.data[k] = C[0]; id.data[k + 1] = C[1]; id.data[k + 2] = C[2]; id.data[k + 3] = cl(a) * 255; }
    g.putImageData(id, 0, 0); return { cv: cv, x: x0, y: y0, w: w * st, h: h * st };
  }
  var C = [255, 255, 255];
  function seg(x, y, x0, y0, x1, y1) { var dx = x1 - x0, dy = y1 - y0, t = cl(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)); return M.hypot(x - x0 - dx * t, y - y0 - dy * t); }
  function dome(u, v) { u = u * u + v * v; return u < 1 ? sqrt(1 - u) : -1; }
  function fold(u) { var s = abs(u - floor(u) - 0.5) * 2; return 1 - s * s * (0.55 + 0.45 * s); }                 // a round ridge, a sharp valley

  // ---- act one: a wood at night, painted ---------------------------------------------------------------------------
  var MOONX = 98, MOONY = -66, SEA = -43;
  function ridge(x, s) { return vn(x * 0.035, 3, s) * 0.6 + vn(x * 0.11, 5, s) * 0.28 + vn(x * 0.4, 7, s) * 0.12; }
  function cloth(x, y) {
    var dx = x - MOONX, dy = y - MOONY, r = sqrt(dx * dx + dy * dy), v, h, n, a, w, d;
    // the tear: behind the painted night there is the back of a theatre, and somebody has left a light on
    d = x - 143 + (y + 64) * 0.22; w = 6.4 * (1 - M.pow(abs(y + 66) / 21, 1.4)) + (vn(y * 0.9, 1, 71) - 0.5) * 1.6;
    if (abs(y + 66) < 21 && abs(d) < w) { if (abs(d) > w - 0.7) { mt = N.raw; return d > 0 ? 0.72 : 0.4; } mt = N.raw; return abs(x - 145.5) < 0.9 && y < -52 ? 0.62 : abs((y + 200) % 7 - 1) < 0.5 ? 0.2 : 0.08 + (d < -w + 2.4 ? 0.06 : 0); }
    mt = N.sky;
    if (r < 17) {                                              // the moon: thick paint, put on in rounds
      mt = N.moon; n = vn(M.atan2(dy, dx) * 5 + 20, r * 0.45, 11); v = 0.5 + 0.11 * (-dx * 0.5 - dy * 0.7) / 17 + (n - 0.5) * 0.14;
      a = vn(x * 0.13, y * 0.15, 13) * 0.65 + vn(x * 0.4, y * 0.4, 14) * 0.35; if (a > 0.56) v -= 0.17; else if (a > 0.5) v -= 0.08;
      if (r > 15.8) v -= 0.07; return v * folds(x, y);
    }
    n = vn(M.atan2(dy, dx) * 9 + 40, r * 0.17, 15);                                               // the sky goes round it, stroke by stroke
    v = 0.17 + 0.32 * exp(-max(0, r - 17) / 24) + 0.09 * exp(-M.pow((y - SEA) / 13, 2)) + (n - 0.5) * 0.1;
    a = vn(x * 0.022 + 4, y * 0.12, 17) * 0.62 + vn(x * 0.07, y * 0.3, 18) * 0.38; if (a > 0.53 && y < SEA - 5) v += min(0.13, (a - 0.53) * 1.6) * (0.5 + 1.1 * exp(-r / 45));       // long clouds, lit from under
    if (y < -110) v *= 0.75;
    h = SEA - 6 - 24 * M.pow(ridge(x, 21), 1.7); if (y > h && y < SEA) { mt = N.hill; v = 0.44 - 0.14 * (y - h) / 14 + (ridge(x + (y - h) * 0.6, 23) - ridge(x + 1.4 + (y - h) * 0.6, 23)) * 1.5 + (vn(x * 0.5, y * 0.5, 24) - 0.5) * 0.08; }
    h = SEA - 1 - 15 * M.pow(ridge(x + 300, 25), 1.6) - 12 * exp(-M.pow((x - 44) / 15, 2)); if (y > h && y < SEA) { mt = N.hill; v = 0.27 + 0.1 * exp(-(y - h) / 2) + (vn(x * 0.6, y * 0.8, 26) - 0.5) * 0.09; }
    // somebody's house on the hill
    d = x - 43; if (y > -73 && y < -52 && ((abs(d) < 2.6 && y > -68) || (abs(d - 6) < 3.6 && y > -62) || (abs(d) < (y + 74) * 0.55 && y <= -68) || (abs(d - 6) < (y + 66) * 0.95 && y <= -62) || (abs(d + 5.5) < 1.7 && y > -60) || (abs(d + 5.5) < (y + 64) * 0.5 && y <= -60))) { mt = N.hill; v = d > 0 && d < 2.6 || d > 6 ? 0.36 : 0.18; if ((abs(d - 0.2) < 0.55 && abs(y + 63.5) < 1) || (abs(d - 5.4) < 0.5 && abs(y + 57.5) < 0.9)) { mt = N.lamp; v = 0.85; } }
    if (y >= SEA) {                                            // the lake, and the moon's road on it
      a = (y - SEA) / 28; n = vn(x * 0.05 + 9, y * 0.75, 28); v = 0.24 - 0.07 * a + (n - 0.5) * 0.12; mt = N.sky;
      d = abs(dx + (vn(3, y * 0.8, 29) - 0.5) * 9); w = 5 + a * 17; if (d < w && vn(x * 0.16, y * 1.15, 30) > 0.4 + 0.33 * d / w) v += 0.24 * (1 - 0.4 * a);
      if (y > -22 + 3 * vn(x * 0.09, 2, 31)) { mt = N.leaf; v = 0.16 + (vn(x * 0.5, y * 0.3, 32) - 0.5) * 0.14; }
    }
    if (y > -19) { mt = N.raw; v = y > -17.6 ? 0.28 : 0.42; if (abs((x + 200) % 23 - 1) < 0.5) v = 0.6; }                 // the batten it is nailed to
    return v * folds(x, y);
  }
  function folds(x, y) {
    var u = sin(x * 0.115 + sin(y * 0.03) * 0.8), s = (x + 224) % 47, k = 0.985 + 0.075 * u - (u > 0.9 ? 0.05 : 0); if (y > -19) return 1;
    if (s < 0.6) k *= 0.8; else if (s < 1.2) k *= 1.09;                                            // where two widths of canvas are sewn together
    s = vn(x * 0.7, 1, 33); if (s > 0.8 && y > -112 && y < -112 + 80 * vn(x * 0.7, 2, 34)) k *= 0.9;                        // paint that ran
    return k;
  }
  function* wood1(S) {
    var b, i, x, y, a;
    S.cloth = yield* paint(-26, -184, 206, -13, cloth, 0.7);
    // a row of reeds and brambles, sawn out of one board, in front of the lake
    b = buf(-44, -34, 224, -10);
    for (i = 0; i < 150; i++) { x = -44 + i * 1.8 + rnd(i, 1, 51) * 2; a = 5 + 11 * M.pow(vn(x * 0.045, 1, 52), 1.6) * (0.55 + 0.75 * min(1, abs(x - 92) / 70)); line(b, x, -10, x + (rnd(i, 2, 51) - 0.5) * 7, -12 - a, 1.3, 0.4, N.leaf, 0.13 + rnd(i, 3, 51) * 0.12, -1); }
    for (i = 0; i < 24; i++) { x = -40 + i * 11 + rnd(i, 4, 51) * 6; a = 0.5 + 0.8 * min(1, abs(x - 92) / 60); yield* clump(b, x, -12, 8, 4.5 * a, 26, 0.24, 0.1, -0.9, 60 + i); }
    edge(b, 0, -1, 0.36); S.reeds = yield* ink(b);
    // the trees: two flats, not the same tree
    for (i = 0; i < 2; i++) S['tree' + i] = yield* tree(i);
    b = buf(-40, -186, 220, -112);                             // leaves over everything, on a net
    for (i = 0; i < 34; i++) { x = -40 + (i % 17) * 16.5 + rnd(i, 5, 53) * 8; y = -176 + (i > 16 ? 26 : 0) + 15 * M.pow(abs(x - 92) / 105, 1.3) + rnd(i, 6, 53) * 12; yield* clump(b, x, y, 13, 10, 46, i > 16 ? 0.27 : 0.17, 0.1, 0.75, 90 + i); }
    edge(b, 0, 1, 0.3); S.leaves = yield* ink(b);
  }
  function* tree(k) {                                          // painted for the left side; the right one is hung the other way round
    var b = buf(-34, -184, 50, -8), i, x, y, j, B, r, v, s = 200 + k * 50, X;
    function bough(x0, y0, x1, y1, w0, w1, dip) { var n = 7, i, t, u, ax = x0, ay = y0, bx, by; for (i = 1; i <= n; i++) { t = i / n; u = (i - 1) / n; bx = mix(x0, x1, t); by = mix(y0, y1, t) + sin(t * PI) * dip + (rnd(i, x0 | 0, s) - 0.5) * 1.6; line(b, ax, ay, bx, by, mix(w0, w1, u), mix(w0, w1, t), N.bark, 0.3, 1); ax = bx; ay = by; } }
    yield* lay(b, function (x, y) { mt = N.leaf; return x < -8 + 5 * vn(y * 0.08, 3, s) ? 0.09 + (vn(x * 0.2, y * 0.2, s) - 0.5) * 0.1 : NO; });       // deep wood behind it
    for (i = 0; i < 9; i++) yield* clump(b, -10 + rnd(i, 1, s) * 12, -176 + i * 19, 11, 12, 40, 0.17, 0.5, -0.2, s + i);
    bough(6, -92, 34, -124, 5, 1.2, -6); bough(4, -110, -20, -150, 5, 2, 0); if (k) bough(10, -70, 30, -84, 2.6, 0.8, 3); else bough(9, -104, 44, -112, 3.2, 0.8, -7);
    // the trunk: a function, so that its bark runs with it
    yield* lay(b, function (x, y) {
      var c = 3 + 5.5 * sin((y + 30) * 0.022 + k) + (k ? 2 : 0), w = 6.2 + 7 * exp((y + 8) / 9) + (y < -110 ? -(y + 110) * -0.035 : 0), u = (x - c) / w; if (abs(u) > 1) return NO; mt = N.bark;
      return 0.24 + 0.2 * u - (u > 0.82 ? 0.1 : 0) + (vn(u * 5 + sin(y * 0.06) * 1.2, y * 0.07, s + 7) - 0.5) * 0.34 + (vn(x * 0.9, y * 0.25, s + 8) - 0.5) * 0.12;
    });
    x = k ? 5 : 8; y = k ? -52 : -60; for (j = 0; j < 3; j++) dab(b, x, y, 3.6 - j, 5 - j * 1.3, 0.2, N.bark, [0.36, 0.2, 0.05][j]);                   // a hole somebody could live in
    B = k ? [[34, -126, 13, 10, 0.3], [20, -140, 17, 12, 0.27], [42, -146, 10, 13, 0.24], [30, -88, 8, 5, 0.33], [12, -120, 11, 8, 0.33], [2, -150, 16, 12, 0.24]] : [[42, -116, 9, 6, 0.34], [30, -128, 15, 9, 0.3], [16, -146, 18, 12, 0.26], [40, -148, 12, 11, 0.24], [8, -118, 10, 7, 0.33], [24, -106, 6, 4, 0.35]];
    for (i = 0; i < B.length; i++) { r = B[i]; yield* clump(b, r[0], r[1], r[2], r[3], r[2] * r[3] * 0.85 | 0, r[4], 0.75, 0.45, s + 20 + i); }
    for (i = 0; i < 22; i++) { x = -30 + i * 2.6; X = max(0, 1 - max(0, x - 12) / 26); for (j = 0; j < 4; j++) { r = (rnd(i, j, s) - 0.4) * 9; line(b, x, -8, x + r, -10 - (5 + 9 * rnd(j, i, s)) * (0.35 + 0.65 * X), 1, 0.4, N.leaf, 0.16 + rnd(i, j + 9, s) * 0.2, 1); } }       // ferns
    for (i = 0; i < 4; i++) { v = 14 + i * 5.5 + rnd(i, 7, s) * 3; dab(b, v, -11 - rnd(i, 8, s) * 2, 1.7, 0.9, 0, N.moon, 0.44 - i * 0.03); line(b, v, -10.4, v, -8, 0.7, 0.7, N.moon, 0.32); }           // pale caps in the grass
    edge(b, 1, 0, 0.42); edge(b, 0, 1, 0.3); return yield* ink(b);
  }

  // ---- red cloth ---------------------------------------------------------------------------------------------------
  function velvet(x, y, s) { var f = fold(x * 0.115 + 0.42 * sin(x * 0.083 + s) + 0.2 * sin(x * 0.21 + s * 3) + 0.14 * sin(y * 0.022 + s + x * 0.05)), g = fold(x * 0.41 + s + sin(y * 0.03) * 0.2); return 0.12 + 0.42 * f * f + 0.12 * g * f + (vn(x * 1.6, y * 0.12, 81) - 0.5) * 0.06; }
  function* cloths(S) {
    // the house curtain, tied back: one side of it
    S.leg = yield* paint(-58, -184, 24, -8, function (x, y) {
      var d = y + 64, e = 9 + (d < 0 ? M.pow(-d / 100, 1.5) * 24 : 5 * sm(0, 14, d)) + 0.8 * sin(y * 0.3), v, k; if (x > e) return NO; mt = N.red;
      k = abs(d - (x + 20) * 0.12); if (k < 2.4) { mt = N.brass; return 0.24 + 0.18 * (1 - k / 2.4) + 0.14 * sin((x + y) * 2.6); }                                         // the cord
      v = velvet(x / (1 - 0.35 * exp(-d * d / 300)) + (d < 0 ? d * 0.12 : 0), y, 2) * (0.8 + 0.2 * cl(abs(d) / 9)); if (e - x < 2.2) { mt = N.brass; return 0.22 + 0.12 * sin(y * 2.4) + (e - x < 0.8 ? 0.12 : 0); } if (y > -11) return 0.1;
      return v * mix(0.66, 0.5, sm(-90, -160, y));
    });
    // the same cloth let down: one half of it. Its hem is iron
    S.drop = yield* paint(0, -184, 100, 4, function (x, y) {
      var v = velvet(x, y, 1), k = (x * 0.5) % 1; mt = N.red;
      if (y > -1) { mt = N.iron; return y > 2.6 ? 0.2 : y > 1 ? 0.62 - v * 0.2 : 0.42; } if (y > -2.4) { mt = N.iron; return (x % 9) < 1.6 ? 0.6 : 0.25; }
      if (y > -10) { mt = N.brass; return (y > -4 && k > 0.6 ? 0.12 : 0.3 + v * 0.5 - (y + 10) * 0.012 + (k < 0.3 ? 0.08 : 0)); } if (y > -11.4) { mt = N.brass; return 0.5 + v * 0.3; }
      if (y > -20 && y < -13) { k = (x + 4) / 12; k = abs(k - floor(k) - 0.5) * 12; if (abs(k - 3 - 1.8 * sin((y + 13) * 0.45)) < 0.6 || M.hypot(k, y + 16.5) < 1.2) { mt = N.brass; return 0.34 + v * 0.3; } }
      return v * mix(1, 0.7, sm(-100, -180, y));
    });
    // a cloth with a light behind it
    S.sheet = yield* paint(-75, -118, 75, 0, function (x, y) {
      var d = sqrt(x * x * 0.62 + (y + 46) * (y + 46)), f = fold(x * 0.045 + 0.2 * sin(y * 0.05 + x * 0.02)), v; if (y > -1.2 - 1.6 * vn(x * 0.6, 1, 83)) return NO; mt = N.lamp;
      if (y < -115) { mt = N.raw; return y < -117 ? 0.6 : 0.4; } if (abs(x) > 73.4) return 0.3;
      v = 0.82 - d * 0.0078 - (1 - f) * 0.14 + (vn(x * 0.8, y * 0.8, 84) - 0.5) * 0.05; if (abs((x + 90) % 50 - 1) < 0.4) v -= 0.1; if (d < 9) v = 0.88; return max(0.2, v);
    });
  }

  // ---- lamps, one for each move ------------------------------------------------------------------------------------
  function sign(k, x, y) {                                     // what is cut into the glass: a sword, a shield, a crescent. x, y from its middle
    var a, u, w, d;
    if (k === 0) { u = (x - y) * 0.7071; w = abs((x + y) * 0.7071); return (u > -2.2 && u < 7 && w < min(0.95, (7 - u) * 0.6)) || (abs(u + 2.4) < 0.75 && w < 3.2) || (u <= -2.4 && u > -5.4 && w < 0.75) || M.hypot(u + 5.8, w) < 1.15; }
    a = abs(x);
    if (k === 1) { d = y < 0 ? 4.8 : 4.8 * sqrt(max(0, 1 - y * y / 34)); return y > -5 && a < d && !(y > -3.7 && a < d - 1.4 && a > 0.65 && y < 5.4 - a) ; }
    return M.hypot(x + 0.6, y) < 6 && M.hypot(x - 2.4, y + 1.4) > 4.9;
  }
  var KEY = ['S', 'G', 'F'];
  function* lamps(S) {
    var i, on, a;
    S.lamp = [];
    for (i = 0; i < 6; i++) {
      on = i & 1; a = i >> 1;
      S.lamp.push(yield* paint(-19, -20, 19, 14, function (x, y) {
        var r = sqrt(x * x + y * y), X = abs(x), v;
        if (r < 8.7) {
          if (sign(a, x, y)) { mt = on ? N.dark : N.iron; return on ? 0.02 : 0.4; }
          if (!on) { mt = N[KEY[a]]; return r > 7.7 ? 0 : 0.02 + 0.13 * max(0, -x - y) / 9 + (abs(r - 5.4) < 0.35 ? 0.04 : 0); }
          mt = N[KEY[a]]; return r > 7.8 ? 0.62 : (a === 1 ? 0.74 : 0.9) - 0.2 * M.pow(r / 7.8, 2) - (abs(r - 5.6) < 0.35 ? 0.06 : 0);
        }
        if (r < 10.8) { mt = on ? N.brass : N.iron; v = (-x * 0.35 - y) / r; if (r > 10.1) return 0.05; return on ? 0.4 + 0.3 * -v : 0.26 + 0.2 * v; }                       // the rim
        if (y > -14 && y < 3 && X > 11.6 && X < 13.3) { mt = N.iron; return x < 0 ? 0.42 : 0.24; } if (abs(y) < 1.6 && X > 10.5 && X < 14.6) { mt = N.brass; return 0.45; }          // the yoke
        if (y > -15.4 && y <= -13.6 && X < 13.3) { mt = N.iron; return y < -14.8 ? 0.46 : 0.26; } if (X < 1.7 && y <= -15) { mt = N.iron; return x < -0.6 ? 0.5 : 0.28; }
        v = X - 8.8 - (y + 6) * -0.35; if (y > -7 && y < 10.5 && X > 13.4 && X < 16.6 + (y > 0 ? y * 0.12 : 0)) { mt = N.iron; return on && x * 1 && X < 14.4 ? 0.42 : X > 15.9 ? 0.32 : 0.14; }         // barn doors
        return NO;
      }, 0.25));
    }
    S.beam = []; S.pool = [];
    for (i = 0; i < 4; i++) {
      C = [[255, 74, 52], [96, 168, 232], [172, 92, 236], [255, 244, 214]][i];
      S.beam.push(glow(-34, 0, 34, 118, 1, function (x, y) { var w = 7 + y * 0.2, e = abs(x) / w, s; if (e > 1) return 0; s = 0.78 + 0.34 * vn(x / w * 4 + 9, i, 91); return (1 - e * e) * (1 - e * e * 0.4) * s * mix(0.62, 0.2, M.pow(y / 118, 0.7)); }));       // from the lamp down to the boards
      S.pool.push(glow(-36, -13, 36, 13, 1, function (x, y) { var r = sqrt(x * x / 1024 + y * y / 100); return r > 1.12 ? 0 : 0.62 * (1 - sm(0.82, 1.1, r)) * (0.72 + 0.28 * sm(0.2, 0.95, r)); }));
    }
    C = [0, 0, 0]; S.hole = glow(-60, -94, 60, 94, 2, function (x, y) { return 0.8 * sm(0.55, 1, sqrt(x * x / 2300 + M.pow((y - 40) / 78, 2))); });
  }

  // ---- floor, footlights -------------------------------------------------------------------------------------------
  var DEEP = 70;
  function* floors(S) {
    var b;
    S.floor = yield* paint(-100, -13, 280, 36, function (x, y) {
      var s = 1 + y / DEEP, u = (x - 90) / s, v = DEEP / s, w = 9.5, i = floor(u / w), a = u - i * w, r = rnd(i, 1, 31), c = v * 2.2 + r * 70, j = floor(c / 46), e = c - j * 46, t, g;
      mt = N.board; if (y < -11.8) return 0.72; if (y < -11) return 0.3;
      g = vn(u * 1.1 + r * 50, v * 0.16 + j * 9, 33) * 0.6 + vn(u * 3.4, v * 0.3 + j, 34) * 0.4; t = 0.36 + (rnd(i, j, 32) - 0.5) * 0.14 + (g - 0.5) * 0.24;
      t += 0.05 * exp(-M.pow((y - 1) / 6, 2)) + (vn(u * 0.06, v * 0.2, 35) - 0.5) * 0.12;                                                // the way they always go is worn pale
      t *= mix(0.66, 1, sm(-12, 6, y)); if (a < 0.45 / s || e < 0.5) return t * 0.42; if (a < 0.95 / s) t += 0.09; if ((e < 2.1 && e > 1.3) && abs(abs(a - w / 2) - 2.6) < 0.35) return t * 0.4;
      if (abs(M.hypot((u - 0) * 0.62, (v - 66) * 1.7) - 17) < 0.5 && vn(u, v, 36) > 0.4) t += 0.12;                                      // chalk
      return t;
    }, 0.6);
    // the edge of the stage from the seats
    S.lip = yield* paint(0, 13, 52, 24, function (x, y) { mt = N.board; if (y < 14.2) return 0.74; if (y < 15) return 0.42; if (y < 16) return 0.12; mt = N.red; return 0.05 + (y < 21 && abs(x % 13 - 6.5) < 5 && y > 17 ? 0.09 : 0); }, 0.4);
    // a footlight's tin, from the seats (its light goes the other way), and from the stage
    S.tin = yield* paint(-8, -6, 8, 5, function (x, y) { var d = dome(x / 7, (y - 3) / 7.6); if (y > 3) { if (abs(x) > 7.6 || y > 4.4) return NO; mt = N.brass; return 0.3; } if (d < 0) return NO; mt = N.brass; return d < 0.36 ? 0.86 : 0.14 + 0.16 * d + (abs(x + 2.6) < 0.7 ? 0.12 : 0); }, 0.3);
    S.shell = yield* paint(-8, -7, 8, 4, function (x, y) { var d = dome(x / 6.6, (y - 2) / 7), a; if (y > 2) { if (abs(x) > 6.8 || y > 3.4) return NO; mt = N.dark; return 0.2; } if (d < 0) return NO; a = fold(M.atan2(y - 3, x) * 2.6); if (d < 0.34) { mt = N.lamp; return 0.95; } mt = N.dark; return 0.14 + 0.1 * a; }, 0.3);
    // what stands in the pit: a music desk with its little lamp, the head of a double bass, the prompter's box
    b = buf(-13, -16, 13, 24); line(b, 0, 0, 0, 24, 1.2, 1.2, N.iron, 0.16, 1); yield* lay(b, function (x, y) { var u = y + x * 0.1; if (abs(x) < 10.5 - (y + 9) * 0.1 && u > -9 && u < 3) { mt = N.dark; return u > 1.8 ? 0.4 : abs(x) > 9.3 ? 0.22 : 0.1; } if (abs(x) < 9 && u > -10.6 && u <= -9) { mt = N.bone; return 0.42; } if (abs(x) < 5 && u > -13.4 && u <= -10.8) { mt = N.brass; return u > -11.4 ? 0.9 : 0.3; } return NO; }); S.desk = yield* ink(b, 0.3);
    b = buf(-9, -20, 9, 26); line(b, 0, -6, 1, 26, 4.2, 5.2, N.bark, 0.18, 1); yield* lay(b, function (x, y) { var r = M.hypot(x + 1.2, y + 12), a = M.atan2(y + 12, x + 1.2); if (r < 5.6) { mt = N.bark; return 0.16 + 0.2 * fold(r / 2.6 + a / PI / 2) + (r > 4.8 ? 0.16 : 0); } return NO; }); for (var i = 0; i < 4; i++) { line(b, i & 1 ? 1 : -1, -3 + i * 3.4, i & 1 ? 7 : -7, -4 + i * 3.4, 1, 1, N.bark, 0.3); dab(b, i & 1 ? 7 : -7, -4 + i * 3.4, 1.4, 1.8, 0, N.bark, 0.36); } S.bass = yield* ink(b, 0.3);
    S.prompt = yield* paint(-24, -12, 24, 24, function (x, y) { var d = dome(x / 22, (y - 4) / 15); if (y > 4 ? abs(x) > 22 : d < 0) return NO; mt = N.bark; if (y <= 4 && d < 0.3) { mt = N.brass; return 0.62; } return 0.1 + (abs((x + 44) % 7.4 - 0.4) < 0.4 ? -0.06 : 0) + 0.06 * vn(x * 0.7, y * 0.2, 38) + (y > 9 && y < 10.4 ? 0.14 : 0); }, 0.4);
    // somebody holds these up, and they are not turned to the stage
    S.lorgn = yield* paint(-9, -6, 9, 30, function (x, y) { var a = abs(x), d = M.hypot(a - 4.3, y); if (d < 3.4) { mt = N.dark; return 0.04; } if (d < 4.5) { mt = N.brass; return 0.4 - y * 0.07; } if (a < 1 && abs(y) < 0.7) { mt = N.brass; return 0.6; } if (abs(x - 7.6 - (y - 3) * 0.06) < 0.75 && y > 2) { mt = N.brass; return 0.36 - y * 0.006; } return NO; }, 0.3);
  }

  // ---- act two: the house, from the boards -------------------------------------------------------------------------
  var TIER = [-57, -85, -113], BOW = [0.0008, 0.0013, 0.0019], SCONCE = [], BOXES = [];
  function rail(k, x) { return TIER[k] - (x - 90) * (x - 90) * BOW[k]; }
  function person(x, y, s, k, up) {                            // a guest in evening dress, from the front, in half darkness; s = half a head. -> lightness or NO
    var a = abs(x), d, h = NO, v;
    d = y - s * 1.1; if (d > 0 && a < s * 0.55 + min(s * 1.9, M.pow(d / s, 0.6) * s * 1.35)) { mt = N.guest; h = 0.2 + 0.1 * x / s * 0.4; if (k !== 2 && a < s * 0.62 - d * 0.16) { mt = N.bone; h = 0.24 - d / s * 0.05; if (d < s * 0.42 && d > s * 0.08 && a < s * 0.5 && a > 0.2) { mt = N.guest; h = 0.06; } } else if (k !== 2 && a < s * 0.95 - d * 0.1) h = 0.08; if (k === 2) { if (d < s * 0.8 && a < s * 1.2) { mt = N.guest; h = 0.4 - d * 0.04 / s; } if (abs(d - s * 0.35 - a * 0.1) < s * 0.09 && a < s * 0.8) { mt = N.bone; h = 0.4; } if (d > s * 0.75) { mt = N.hall; h = 0.17; } } }
    v = dome(a / (s * 0.82), y / (s * 1.08)); if (v > 0) { mt = N.guest; h = 0.26 + 0.2 * max(0, y / s) + 0.1 * v; }                               // no face: only light from below on where it would be
    if (k === 0) { if (y < -s * 0.55 && y > -s * 2.5 && a < s * (0.88 - (y + s * 0.6) * -0.04 / s)) { mt = N.dark; h = y > -s * 0.95 ? 0.3 : 0.12 + (x < -s * 0.5 ? 0.12 : 0); } if (abs(y + s * 0.62) < s * 0.17 && a < s * 1.45) { mt = N.guest; h = 0.5; } }
    if (k === 1 && v > 0 && y < -s * 0.35 + (x > 0 ? 0.3 : 0) * s) { mt = N.dark; h = 0.16 + (abs(x + s * 0.2) < s * 0.12 ? 0.1 : 0); }
    if (k === 2) { v = dome(a / (s * 1.05), (y + s * 0.95) / (s * 1.15)); if (v > 0 && y < -s * 0.3 + a * 0.5) { mt = N.board; h = 0.1 + 0.22 * fold(M.atan2(y + s * 0.2, x) * 2.4); } d = x - s * 0.7 - (y + s * 1.6) * -0.35; if (y < -s * 1.4 && y > -s * 3.1 && abs(d) < s * 0.32 * sin((y + s * 3.1) / s / 1.7 * PI)) { mt = N.hall; h = 0.28; } }
    if (up) {
      d = a - s * 1.02 - max(0, y - s * 0.4) * 0.5; if (y > s * 0.1 && y < s * 2.6 && abs(d) < s * 0.42) { mt = N.guest; h = k === 2 ? 0.3 : 0.18; }
      if (M.hypot((a - s * 0.95) / s, (y - s * 0.4) / s) < 0.31) { mt = N.bone; h = 0.25 + 0.06 * y / s; }                                     // white gloves
      v = M.hypot(a - s * 0.46, y); if (v < s * 0.47) { mt = N.brass; h = v < s * 0.33 ? 0.04 : 0.46; }
    }
    return h;
  }
  function* house(S) {
    var i, k, x, s, u;
    for (k = 0; k < 2; k++) for (i = -5; i <= 5; i++) { x = 90 + i * 20; SCONCE.push([x + 10, rail(k, x + 10) - 12]); if (i || k) BOXES.push([x + (rnd(i, k, 61) - 0.5) * 5, rail(k, x) - 6.6 - rnd(i, k, 62) * 1.5, floor(rnd(i, k, 63) * 3), rnd(i, k, 64)]); }
    S.house = yield* paint(-12, -184, 194, -30, function (x, y) {
      var k, t, d, a = (x + 200) % 20, i = floor((x + 200) / 20), v, q, b, w;
      mt = N.dark; v = 0.1 + 0.05 * vn(x * 0.1, y * 0.1, 65); if (y < -150) v = 0.05; if (y < -134 && y > -150) { d = fold(x * 0.1); v = 0.08 + 0.06 * d; }
      for (k = 0; k < 3; k++) {
        t = rail(k, x); d = y - t; w = k === 2 ? 0.55 : k ? 0.72 : 0.8; b = abs(a - 10);
        if (d >= -19 && d < 0) {                               // a box: its pillars, its little curtains, the dark in it
          if (b > 8.2) { mt = N.hall; q = (b - 8.2) / 1.8; v = (0.2 + 0.24 * q + (d < -16.5 ? 0.14 : 0)) * w; if (d < -16.4 || d > -1.6) { mt = N.brass; v = 0.42 * w; } }
          else { q = -d - 16.5 + b * b * 0.07; if (q > 0) { mt = N.brass; v = q < 0.9 ? 0.5 * w : 0.24 * w; } else { q = 5.4 + (-d - 8) * -0.05 + (d > -8 ? (d + 8) * 0.38 : (-d - 8) * -0.4); if (b > q) { mt = N.hall; v = (0.16 + 0.26 * fold(b * 0.8 + d * 0.05)) * w; } else { mt = N.guest; v = 0.05 + 0.05 * exp(-(d + 5) * (d + 5) / 30); } } }
        }
        if (d >= 0 && d < 9.4) {                               // its front: velvet, a garland, a rail that catches the footlights
          mt = N.hall; v = (0.3 - 0.012 * d + 0.12 * fold(x * 0.35) * sm(1.5, 8, d)) * w; q = 3 + 2.6 * (1 - M.pow((a - 10) / 9, 2));
          if (d < 1.4) { mt = N.brass; v = (d < 0.6 ? 0.8 : 0.42) * w; } else if (d > 7.6) { mt = N.brass; v = (d > 8.8 ? 0.2 : 0.56) * w; } else if (abs(d - q) < 0.7) { mt = N.brass; v = (0.5 + 0.14 * sin(a * 4)) * w; } else if (M.hypot(a < 10 ? a : a - 20, d - 3.6) < 1.7) { mt = N.brass; v = 0.62 * w; }
        }
        if (d >= 9.4 && d < 14) { mt = N.dark; v = 0.05; }
      }
      if (y > -47 && y > rail(0, x) + 11) { mt = N.dark; v = 0.12 + (abs((x + 300) % 15 - 1) < 0.6 ? 0.08 : 0); }
      // the middle box is the one with the light in it
      d = x - 90; if (abs(d) < 9 && y > -78 && y < -57) { q = M.hypot(d, y + 67.5); if (abs(d) > 7.4 || y < -76) { mt = N.brass; v = 0.6; } else if (q < 3.4) { mt = N.bone; v = 1; } else if (q < 5.6) { mt = N.iron; v = 0.34 - (y + 67) * 0.03; } else { mt = N.guest; v = 0.12 - q * 0.004; } }
      if (M.hypot(d / 7, (y + 80) / 2.7) < 1 - 0.25 * abs(sin(d * 0.9))) { mt = N.brass; v = 0.62 + d * -0.02; }
      return v;
    }, 0.5);
    S.guest = [];
    for (i = 0; i < 18; i++) { s = [2.4, 3.6, 5.4][floor(i / 6)]; k = (i % 6) >> 1; u = i & 1; S.guest.push(yield* paint(-s * 2.4, -s * 3.2, s * 2.4, s * 4.6, function (x, y) { return person(x, y, s, k, u); }, 0.25)); }
    // on their feet, from behind, clapping over their heads
    S.riser = [];
    for (i = 0; i < 4; i++) { k = i >> 1; u = i & 1; S.riser.push(yield* paint(-20, -12, 20, 74, function (x, y) {
      var a = abs(x), h = NO, d, e = u ? 1.4 : 7, q, w;
      d = y - 22; if (d > 0 && a < 5 + min(12, M.pow(d, 0.62) * 4)) { mt = k ? N.red : N.dark; h = 0.17 + (a > 3 + min(12, M.pow(d, 0.62) * 4) ? 0.24 : 0) + 0.1 * fold(x * 0.12 + 0.5) * cl(d / 20) - (abs(x) < 0.4 ? 0.06 : 0); if (k && d < 12 && a < 9) { mt = N.guest; h = 0.4; } }
      w = dome(x / 6, (y - 16) / 7.4); if (w > 0) { mt = k ? N.bark : N.dark; h = 0.12 + 0.24 * (1 - w) + (k ? 0.12 * fold(M.atan2(y - 10, x) * 2) : 0); }
      if (!k && a < 6.4 && y > -2 && y < 12) { mt = N.dark; h = 0.14 + (a > 5.4 ? 0.22 : 0); } if (!k && abs(y - 12.6) < 1.3 && a < 9.6) { mt = N.dark; h = 0.4; } if (k) { w = dome(x / 4.4, (y - 6) / 4.6); if (w > 0) { mt = N.bark; h = 0.16 + 0.24 * (1 - w); } }
      q = seg(a, y, 11.5, 28, 14.5 + (u ? 1 : 0), 13); w = seg(a, y, 14.5 + (u ? 1 : 0), 13, e + 0.6, 0); d = min(q - 3.1, w - 2.3);
      if (d < 0) { mt = k ? N.bone : N.dark; h = (k ? 0.24 : 0.15) + (d > -0.9 ? (k ? 0.12 : 0.24) : 0) + (q < 3.1 && w > 2.3 ? -0.03 : 0.03) + (x < 0 ? 0.03 : 0); if (k && y > 21) { mt = N.guest; h = 0.36; } }
      if (dome((a - e) / 2.3, (y + 4) / 5.2) > 0) { mt = N.bone; h = 0.6 - (a - e) * 0.05 + y * 0.012; if (a > e + 0.4 && y < -3 && abs((a - e) % 1.5 - 0.7) < 0.26) h -= 0.2; if (y > -0.4) h = 0.3; } return h;
    }, 0.3)); }
  }
  function* backs(S) {                                         // the same flats, from the side nobody was meant to see
    var k, b, i, y;
    for (k = 0; k < 2; k++) {
      b = buf(-34, -184, 40, -10);
      yield* lay(b, function (x, y) { var e = k ? 27 : 29, v; if (x > e || (x < e - 34 && x > e - 37)) return NO; v = 0.36 + (vn(x * 0.35, y * 0.05, 66 + k) - 0.5) * 0.2 + (vn(x * 1.8, y * 1.8, 67) - 0.5) * 0.08; mt = N.raw; if (vn(x * 0.09, y * 0.07, 68 + k) > 0.62) v -= 0.06; if (y > -26) v -= 0.05; return v; });       // sized canvas, stained through
      y = k ? 27 : 29; line(b, y - 1.8, -184, y - 1.8, -10, 3.6, 3.6, N.raw, 0.56, 1); line(b, y - 32, -184, y - 32, -10, 3.4, 3.4, N.raw, 0.46, 1);
      for (i = 0; i < 4; i++) { line(b, y - 31, -30 - i * 44, y - 3, -30 - i * 44, 3.2, 3.2, N.raw, 0.52, -1); line(b, y - 30, -33 - i * 44, y - 4, -70 - i * 44, 2.6, 2.6, N.raw, 0.44, -1); dab(b, y - 4.5, -30 - i * 44, 2.8, 2.8, 0, N.raw, 0.66); dab(b, y - 4.5, -30 - i * 44, 0.5, 0.5, 0, N.iron, 0.2); }
      // stencilled, so that nobody hangs the wrong night
      if (k) { line(b, 5, -62, 8, -52, 1.6, 1.6, N.bark, 0.1); line(b, 11, -62, 8, -52, 1.6, 1.6, N.bark, 0.1); line(b, 2, -62, 2, -52, 1.7, 1.7, N.bark, 0.1); } else { line(b, 14, -62, 14, -52, 1.8, 1.8, N.bark, 0.1); line(b, 12, -62, 16, -62, 1, 1, N.bark, 0.1); line(b, 12, -52, 16, -52, 1, 1, N.bark, 0.1); }
      line(b, y - 9, -184, y - 9, -92, 0.9, 0.9, N.raw, 0.72, 1); line(b, y - 12, -92, y - 6, -92, 1.8, 1.8, N.iron, 0.4, -1); for (i = 0; i < 5; i++) { line(b, y - 11 - i * 0.4, -91, y - 10 - i, -72 - i * 2, 0.9, 0.9, N.raw, 0.6 + (i & 1) * 0.14); line(b, y - 7 + i * 0.4, -91, y - 9 + i * 0.6, -72 - i * 2, 0.9, 0.9, N.raw, 0.52 + (i & 1) * 0.14); }      // a line tied off on its cleat
      line(b, y - 20, -10, y + 9, -46, 2.2, 1.8, N.raw, 0.4, -1); edge(b, 1, 0, 0.7); S['back' + k] = yield* ink(b);
    }
    // the rail with the ropes, right in front of us
    S.pins = yield* paint(0, -14, 60, 16, function (x, y) { var a = (x + 0) % 20 - 10, h = NO, r = M.hypot(a * 0.9, y - 5); mt = N.bark; if (abs(a - 1) < 0.7 && y < 0) { mt = N.raw; h = 0.2 + 0.1 * sin(y * 1.6 + a); } if (y > -2 && y < 2) { mt = N.bark; h = y < -1.2 ? 0.4 : 0.13; } if (abs(a - 1) < 1 && y > -6 && y < 5) { mt = N.bark; h = y < -4.8 ? 0.4 : 0.22; } if (r < 8 && r > 2.6 && y > 1) { mt = N.raw; h = 0.1 + 0.16 * fold(r / 1.7); } return h; }, 0.4);
  }

  // ---- what comes down out of the flies ----------------------------------------------------------------------------
  function* props(S) {
    var k, i;
    S.flat = [];
    for (i = 0; i < 6; i++) {                                  // a moon, a bell, a door; 52 x 72, its middle at 0, its foot at 2
      k = i >> 1; S.flat.push(yield* paint(-26, -70, 26, 2, function (x, y) {
        var X = abs(x), Y = y + 32, r = sqrt(x * x + Y * Y), q, e, v, n;
        if (k === 0) { e = 25 - r; }
        else if (k === 1) { q = y > -8 ? 23.5 : 10 + M.pow((y + 56) / 48, 2.6) * 13 + min(3, (y + 56) * 0.5); e = y < -56 ? (y > -65 && r > 0 && X < 7 && M.hypot(x, (y + 58)) > 3 ? min(7 - X, y + 65) : -1) : y > -4 ? (X < 4.5 && y < 1.4 ? 4.5 - X : -1) : min(q - X, -4 - y + 0.4); }
        else { q = y < -44 ? 25 * sqrt(max(0, 1 - M.pow((y + 44) / 26, 2))) : 25; e = q - X; }
        if (!(e > 0)) return NO;
        if (e < 1) { mt = N.raw; return (i & 1) ? 0.66 : 0.6; }
        n = vn(x * 0.6, y * 0.6, 70 + k) - 0.5;
        if (i & 1) { mt = N.raw; if (X < 1.8 || abs(y + 28) < 1.8 || abs(y + 28 - x) < 1.4 || abs(y + 28 + x) < 1.4) return 0.56 + (X < 1.8 ? -x : -(y + 28)) * 0.05; return 0.36 + n * 0.16; }
        if (k === 0) {                                         // it sleeps
          mt = N.moon; v = 0.56 + 0.15 * (-x * 0.6 - Y * 0.7) / 25 + (vn(M.atan2(Y, x) * 5 + 20, r * 0.35, 72) - 0.5) * 0.12; q = vn(x * 0.12 + 5, y * 0.12, 73); if (q > 0.6) v -= 0.12;
          e = X - 9; q = Y + 4 - sqrt(max(0, 1 - e * e / 30)) * 2.6; if (abs(e) < 5.4 && abs(q) < 0.8) return 0.06; if (abs(e) < 5 && q > 0 && q < 2.6 && abs((X * 0.55) % 1 - 0.5) < 0.2) return 0.1;
          if (x > 0 && x < 1.6 && Y > -4 && Y < 5) v -= 0.18; if (abs(x) < 2.4 && abs(Y - 5.4) < 0.5) return 0.2; if (abs(Y - 11 + X * X * 0.012) < 0.75 && X < 5.5) return 0.1; if (dome((X - 14) / 4.5, (Y - 5) / 3.4) > 0) { v -= 0.05; } if (r > 22) v -= 0.06; return v;
        }
        if (k === 1) { mt = N.brass; v = 0.4 + 0.22 * -x / 24 - 0.12 * M.pow(X / max(4, q || 6), 4) + n * 0.12; if (abs(x + 0.42 * (q || 6)) < 1.6) v += 0.18; if (abs(y + 14) < 0.7 || abs(y + 17) < 0.5 || abs(y + 47) < 0.6 || abs(y + 7) < 0.5) v -= 0.22; if (y > -40 && y < -24 && M.hypot(x, y + 32) < 6 && M.hypot(x, y + 32) > 4.8) v -= 0.16; if (y > -4) return 0.2; return v; }
        if (e < 5) { mt = N.dark; v = 0.66 + n * 0.2 + (x < 0 ? 0.05 : -0.06); q = y < -44 ? M.atan2(y + 44, x) * 14 : y; if (abs(((q + 200) % 8.5) - 0.4) < 0.4) v -= 0.2; if (e > 4.3) v = 0.2; return v; }                        // stone, on canvas
        mt = N.red; q = X % 6.6; v = 0.42 + n * 0.14 - (x > 0 ? 0.07 : 0) + (q < 0.5 ? -0.2 : q < 1.1 ? 0.08 : 0); if (X < 0.6) return 0.05; if (abs(y + 14) < 1.3 || abs(y + 46) < 1.3) { mt = N.iron; return X > 2.5 && X < 18 ? 0.36 + (abs((X + 1) % 4 - 1) < 0.6 ? 0.16 : 0) : 0.2; } if (abs(M.hypot(X - 4.6, y + 27) - 2) < 0.6) { mt = N.brass; return 0.6; } return v;
      }, 0.4));
    }
    S.bag = yield* paint(-10, -26, 10, 1, function (x, y) {
      var q = y < -21 ? 1.8 + abs(sin(y)) * 0.6 : y < -16 ? 2.4 + (y + 21) * 1 : 8.2 - M.pow(max(0, y + 5) / 5.4, 2) * 2.6, u = x / q, v; if (abs(u) > 1 || y > 0.4) return NO; mt = N.raw;
      if (y > -20.4 && y < -18.2) { mt = N.raw; return 0.7 - u * 0.12; } v = 0.44 - u * 0.16 - 0.1 * u * u + (vn(x * 1.5, y * 1.5, 74) - 0.5) * 0.12; if (abs(u - 0.25 - y * 0.01) < 0.05) v -= 0.14; if (y > -13 && y < -7 && abs(x + 1) < 3 && (abs(y + 10) < 0.6 || abs(x + 1) < 0.6)) return 0.16; if (abs(u) > 0.88) return 0.12; return v;
    }, 0.4);
    // the face that looks for you: the one the Rival wears, without the Rival
    S.face = yield* paint(-17, -23, 17, 23, function (x, y) {
      var v = -y / 21.5, w = 15.4 * sqrt(max(0, 1 - v * v)) * (v < 0 ? 1 + v * 0.22 : 1), X = abs(x), u = x / w, e, h; if (abs(v) > 1 || X > w) return NO; mt = N.bone;
      h = 0.86 - 0.24 * u * u - 0.22 * max(0, u) - 0.12 * max(0, -v); if (1 - abs(u) < 0.07) return 0.34;
      e = y + 1.6 - (X - 6.6) * 0.14; if (X > 2.7 && X < 11.4) { u = 1 - M.pow((X - 7) / 4.4, 2); if (abs(e) < 1.9 * u) return 0; if (abs(e) < 1.9 * u + 0.9) return 0.42; if (e > 0 && e < 5 * u) h -= 0.16; if (e < 0 && e > -4.6 * u) h -= 0.09; }
      if (x > 0.7 && x < 2.6 && y > -3 && y < 7) h -= 0.2; if (abs(x) < 2.2 && abs(y - 7.4) < 0.7) h -= 0.3; if (x > -1.2 && x < 0.7 && y > -5 && y < 7) h = 0.96;
      e = y - 13 - X * X * 0.028; if (X < 5.2) { if (abs(e) < 0.55) return 0.06; if (e > 0 && e < 1.8 && X < 3.6) h -= 0.14; } if (x > 5 && x < 9.6 && abs(x - 7.2 - 0.7 * sin(y * 0.9)) < 0.3 && y > 4 && y < 17) h -= 0.3; return h;
    }, 0.3);
    S.finger = yield* paint(-1, -10, 11, 10, function (x, y) { var j = floor((y + 10) / 5), Y = (y + 10) % 5 - 2.5, l = [7.4, 9.4, 9, 6.6][j], d = 1 - Y * Y / 5; if (d < 0 || x > l * (0.8 + 0.2 * sqrt(d))) return NO; mt = N.iron; if (abs(Y) > 2) return 0.08; d = 0.62 - Y * 0.16; if (abs(x - l * 0.45) < 0.4 || abs(x - l * 0.75) < 0.3) d -= 0.28; if (x < 1.6) d -= 0.2; return d; }, 0.2);
  }

  // ---- the order of work --------------------------------------------------------------------------------------------
  var S = { rail: rail, SCONCE: SCONCE, BOXES: BOXES, DEEP: DEEP, MOONX: MOONX, MOONY: MOONY, ready: 0 }, job = null;      // ready: 1 = act one can be shown, 2 = everything
  function* all() { yield* lamps(S); yield* floors(S); yield* wood1(S); yield* cloths(S); S.ready = 1; yield* props(S); yield* house(S); yield* backs(S); S.ready = 2; }
  S.work = function (ms, want) {                               // paints for about ms, or until `want` is ready. -> true when all is done
    var end; if (S.ready === 2 || typeof document === 'undefined') return true;
    if (!job) job = all(); end = performance.now() + ms;
    while (S.ready < (want || 2)) { if (job.next().done) break; if (!want && performance.now() >= end) return false; }
    return S.ready === 2;
  };
  S.dome = dome; R.Art.stage6 = S;
})(globalThis.RIVAL = globalThis.RIVAL || {});
