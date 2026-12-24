// SHOW ME MY RIVAL - the seventh fight, place 7: THE LATE MIRROR (ART7.md). It went well without you.
//
// A bare, wet, bottle green hall. Six tall mirrors hang in it (ROOM), and none of them shows it: each holds a warm room in late
// daylight, and in the room the one with your hood, who never took up the sword. The rooms are small paintings: shapes are
// filled into a sheet of tones (fill(): lit from one side by the way the shape itself is cut), the daylight of the room is laid
// over all of them, and the tones become colours of the ramps at the end (bake()). A room has three pictures: the life, the one
// who has come to the glass (face(): two planes and one light; he is thirty, fifty, seventy), and the drawn curtain. The great one ends otherwise: nobody, and a door that stands open.
// o.k moves them on, one picture at a time (ORDER), and only behind a cut, never while somebody looks (turn()).
// Between them hang two plain dark ones (DARK): there o.reflect shows the player as he was a moment ago.
// The great one lays a table, and the table does not stop at the glass: the near end of it stands in the hall, with a plate and a
// chair, for you (board(), outside()). When he has seen you the table is gone; at the end the chair is gone as well.
// The daylight falls out of the glass and lies on the floor as long shapes; the floor also holds the picture upside down.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, exp = M.exp, PI = M.PI, min = M.min, max = M.max, floor = M.floor;
  var Z = R.Art.paint7, Q = R.Pal.R7, cl = Z.cl, smooth = Z.smooth, mix = Z.mix, rnd = Z.rnd, half = Z.half;
  var EYE = 56, WP = 0.6, WY = -22.4, A = null, NT = null, hex = R.Pal.hex;            // WY: where the wall meets the floor
  var RH = 152;                                                                      // a picture is so many fine rows tall

  // ------------------------------------------------------------------------------------------------ noise, tones, canvases
  function noise() {                                                  // one tileable sheet of soft noise, 256 x 256
    var o, n, s, x, y, i, j, u, v, a = 0.5, lat, k, sum = new Float32Array(65536);
    for (o = 0, n = 8; o < 5; o++, n *= 2, a *= 0.55) {
      s = 256 / n; lat = new Float32Array(n * n); for (k = 0; k < n * n; k++) lat[k] = rnd(k, o, 97);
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
  // a ramp: palette colours (two in a list are mixed), with steps between them so that soft forms do not band
  function lut(list, steps) {
    var n = list.length - 1, o = new Uint8Array(768), i, k, f, u, a, b;
    function col(c) { if (typeof c === 'number') return R.Pal.rgb[c]; var p = R.Pal.rgb[c[0]], q = R.Pal.rgb[c[1]]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]; }
    for (i = 0; i < 256; i++) { f = M.round(i / 255 * n * steps) / steps; k = min(n - 1, floor(f)); u = f - k; a = col(list[k]); b = col(list[k + 1]); o[i * 3] = mix(a[0], b[0], u); o[i * 3 + 1] = mix(a[1], b[1], u); o[i * 3 + 2] = mix(a[2], b[2], u); }
    return o;
  }
  var pl = null, pv = 0, pa = 1;                                       // what a painter answers: ramp, tone, cover
  function sheet(w, h, f) {                                            // f(X, Y) in fine px
    var c = canvas(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data, x, y, i = 0, k;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, i += 4) { pa = 1; f(x, y); if (pa > 0) { k = tone(pv, x, y); d[i] = pl[k]; d[i + 1] = pl[k + 1]; d[i + 2] = pl[k + 2]; d[i + 3] = pa * 255; } }
    g.putImageData(id, 0, 0); return c;
  }
  function tone(v, x, y) { v = v * 255 + (nz(x * 3 + 40, y * 3) - 0.5) * 9; return (v < 0 ? 0 : v > 255 ? 255 : v | 0) * 3; }
  function soft(w, h, q, f) {                                          // painted at 1/q and enlarged
    var s = sheet(M.ceil(w / q), M.ceil(h / q), function (x, y) { f((x + 0.5) * q, (y + 0.5) * q); }), c = canvas(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, w, h); return c;
  }
  var C = {}, RM = [];
  function ramps() {
    C.wall = lut([Q.night[0], [Q.night[0], Q.patina[0]], Q.patina[0], [Q.patina[1], Q.steel[1]], [Q.patina[2], Q.steel[2]]], 5);
    C.marb = lut([Q.night[0], [Q.night[0], Q.patina[0]], Q.patina[0], [Q.patina[1], Q.steel[1]], Q.steel[2], [Q.steel[3], Q.patina[2]], Q.steel[4]], 5);
    C.edge = lut([Q.night[0], Q.patina[0], Q.steel[1], [Q.steel[2], Q.patina[2]], Q.steel[4], Q.steel[5]], 4);
    C.warm = lut([Q.bronze[1], Q.bronze[2], [Q.bronze[3], Q.gold[2]], Q.gold[3], Q.gold[4]], 5);
    C.sun = lut([[Q.gold[3], Q.wood[5]], [Q.gold[4], Q.bone[4]], Q.gold[5]], 4);
    C.lay = lut([[Q.gold[1], Q.ember[1]], [Q.gold[2], Q.ember[2]], [Q.gold[3], Q.gold[2]], Q.gold[3], Q.gold[4]], 5);
    C.black = lut([Q.night[0], Q.night[0], Q.teal[0]], 4);
    // what the rooms are made of, dark to light: the shadows go green, the lights go to honey
    RM = [
      lut([Q.wood[0], [Q.patina[0], Q.wood[1]], [Q.wood[2], Q.bronze[1]], [Q.bronze[2], Q.gold[2]], [Q.bronze[3], Q.gold[3]], [Q.bronze[4], Q.gold[4]], Q.gold[5]], 9),      // 0 plaster
      lut([Q.wood[0], Q.wood[1], [Q.wood[2], Q.bronze[1]], [Q.wood[3], Q.bronze[2]], [Q.wood[4], Q.bronze[3]], [Q.wood[5], Q.gold[4]], Q.gold[5]], 3),              // 1 wood
      lut([Q.wood[0], Q.wood[1], Q.wood[2], Q.wood[3], Q.wood[4], Q.wood[5], [Q.wood[5], Q.gold[5]]], 3),                                                           // 2 your cloak
      lut([[Q.patina[0], Q.wood[1]], [Q.wood[3], Q.stone[3]], [Q.stone[4], Q.wood[4]], [Q.bone[2], Q.wood[5]], [Q.bone[3], Q.wood[5]], Q.bone[4], Q.bone[5]], 3),             // 3 linen
      lut([Q.wood[0], [Q.wood[1], Q.wood[2]], Q.wood[3], [Q.wood[4], Q.wood[3]], [Q.wood[5], Q.wood[4]], [Q.wood[5], Q.bone[4]], Q.gold[5]], 3), // 4 skin
      lut([Q.wood[0], Q.wood[1], Q.bronze[1], [Q.wood[3], Q.bronze[2]], [Q.bronze[3], Q.wood[4]], Q.bronze[4]], 3),                                                 // 5 hair
      lut([Q.wood[1], Q.stone[3], [Q.stone[4], Q.bone[1]], Q.stone[5], Q.bone[3], Q.bone[4]], 3),                                                                    // 6 grey hair
      lut([Q.night[0], Q.night[1], Q.night[2], [Q.night[3], Q.stone[3]], [Q.night[4], Q.stone[4]], [Q.steel[3], Q.wood[5]]], 3),                                     // 7 your scarf
      lut([Q.wood[0], Q.patina[0], [Q.patina[1], Q.witch[0]], [Q.patina[2], Q.bronze[2]], [Q.patina[3], Q.bronze[4]], Q.gold[5]], 3),                                 // 8 leaves
      lut([[Q.wood[4], Q.gold[3]], [Q.gold[3], Q.wood[5]], Q.gold[4], [Q.gold[4], Q.bone[5]], Q.gold[5], Q.bone[5]], 3),                                              // 9 daylight
      lut([Q.wood[0], Q.wood[1], Q.bronze[2], [Q.bronze[3], Q.gold[2]], [Q.gold[3], Q.wood[4]], Q.gold[4]], 3),                                                       // 10 ginger
      lut([Q.stone[1], Q.stone[2], Q.stone[3], [Q.stone[4], Q.wood[4]], [Q.stone[5], Q.wood[5]], Q.bone[4]], 3),                                                      // 11 dusty steel
      lut([Q.night[0], Q.patina[0], [Q.patina[1], Q.wood[2]], [Q.patina[1], Q.bronze[2]], [Q.bronze[3], Q.wood[4]], Q.gold[4]], 4),                                   // 12 curtain
      lut([Q.wood[0], [Q.patina[0], Q.wood[1]], [Q.patina[1], Q.wood[1]], [Q.patina[1], Q.wood[3]], [Q.patina[2], Q.wood[4]], [Q.patina[3], Q.wood[5]]], 3)       // 13 old velvet
    ];
  }
  var PL = 0, WD = 1, CO = 2, LI = 3, SK = 4, HA = 5, GR = 6, SC = 7, LE = 8, DAY = 9, CAT = 10, ST = 11, CU = 12, VE = 13;

  // ------------------------------------------------------------------------------------------------ painting a room
  var B = null, RIM = 0, LX = -0.8, LY = -0.6, MK = new Uint8Array(108 * RH);     // the sheet in work, and where its light comes from
  function open(w) { B = { w: w, V: new Float32Array(w * RH), T: new Uint8Array(w * RH) }; return B; }
  function all(f, x0, y0, x1, y1) { var x, y, i, r, w = B.w; x0 = max(0, floor(x0 || 0)); y0 = max(0, floor(y0 || 0)); x1 = min(w, x1 === undefined ? w : floor(x1)); y1 = min(RH, y1 === undefined ? RH : floor(y1)); for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) { i = y * w + x; r = f(x, y, B.V[i], B.T[i]); if (r !== undefined) B.V[i] = r; } }
  function rect(x, y, w, h, m, v) { all(function (X, Y) { var r = typeof v === 'function' ? v(X, Y) : v; if (r !== r) return; B.T[Y * B.w + X] = m; return r; }, x, y, x + w, y + h); }
  function curve(p, o) {                                               // a soft line through the points
    var n = p.length / 2, r = [], i, j, t, a, b, c, d, k, m = o ? n - 1 : n; function g(i, q) { return p[(o ? min(n - 1, max(0, i)) : (i + n) % n) * 2 + q]; }
    for (i = 0; i < m; i++) for (j = 0; j < 5; j++) { t = j / 5; for (k = 0; k < 2; k++) { a = g(i - 1, k); b = g(i, k); c = g(i + 1, k); d = g(i + 2, k); r.push(b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))); } }
    if (o) r.push(p[n * 2 - 2], p[n * 2 - 1]); return r;
  }
  function at(p, x, y, s, r, f) { var q = [], i, a, b, c = cos(r || 0), d = sin(r || 0); for (i = 0; i < p.length; i += 2) { a = p[i] * s; b = p[i + 1] * s; q.push(x + (a * c - b * d) * (f ? -1 : 1), y + a * d + b * c); } return q; }
  // a shape: hi on the side of the light, lo on the other; f(x, y, tone) changes it, NaN leaves the pixel alone
  function fill(q, m, hi, lo, f, pw) {
    var n = q.length, w = B.w, x, y, i, j, xs, k, a = 1e9, b = -1e9, c = 1e9, d = -1e9, l, r, u, v, st = 1.5;
    for (i = 0; i < n; i += 2) { c = min(c, q[i]); d = max(d, q[i]); a = min(a, q[i + 1]); b = max(b, q[i + 1]); }
    a = max(0, floor(a)); b = min(RH - 1, M.ceil(b)); c = max(0, floor(c) - 1); d = min(w - 1, M.ceil(d) + 1);
    for (y = a; y <= b; y++) { for (x = c; x <= d; x++) MK[y * w + x] = 0; xs = []; for (i = 0, j = n - 2; i < n; j = i, i += 2) if ((q[i + 1] > y + 0.5) !== (q[j + 1] > y + 0.5)) xs.push(q[i] + (y + 0.5 - q[i + 1]) / (q[j + 1] - q[i + 1]) * (q[j] - q[i])); xs.sort(function (u, v) { return u - v; }); for (i = 0; i + 1 < xs.length; i += 2) for (x = max(c, M.round(xs[i])); x < min(d + 1, M.round(xs[i + 1])); x++) MK[y * w + x] = 1; }
    function run(x, y, s) { var t = 0, X, Y; for (; t < 45; t += st) { X = M.round(x + LX * s * t); Y = M.round(y + LY * s * t); if (X < c || X > d || Y < a || Y > b || !MK[Y * w + X]) return t; } return t; }
    for (y = a; y <= b; y++) for (x = c; x <= d; x++) { k = y * w + x; if (!MK[k]) continue; if (hi === lo) v = hi; else { l = run(x, y, 1); r = run(x, y, -1); u = l / (l + r); v = lo + (hi - lo) * M.pow(1 - u, pw || 1.3); } if (f) { v = f(x, y, v); if (v !== v) continue; } if (RIM && l < 2 && y < RIM) v = max(v, 0.92); B.V[k] = v; B.T[k] = m; }
  }
  function soft7(p, m, hi, lo, f, pw) { fill(curve(p), m, hi, lo, f, pw); }
  function limb(x0, y0, r0, x1, y1, r1, m, hi, lo, f) { var a = M.atan2(y1 - y0, x1 - x0), q = [], i; for (i = 0; i <= 8; i++) q.push(x1 + cos(a - PI / 2 + i * PI / 8) * r1, y1 + sin(a - PI / 2 + i * PI / 8) * r1); for (i = 0; i <= 8; i++) q.push(x0 + cos(a + PI / 2 + i * PI / 8) * r0, y0 + sin(a + PI / 2 + i * PI / 8) * r0); fill(q, m, hi, lo, f); }
  function oval(x, y, rx, ry, m, hi, lo, f) { var q = [], i; for (i = 0; i < 24; i++) q.push(x + cos(i * PI / 12) * rx, y + sin(i * PI / 12) * ry); fill(q, m, hi, lo, f); }
  function wire(p, m, v, w, o) { var q = o === 0 ? p : curve(p, true), i, n, x, y, k, X, Y; w = w || 1; for (i = 0; i + 3 < q.length; i += 2) { n = max(1, M.ceil(max(abs(q[i + 2] - q[i]), abs(q[i + 3] - q[i + 1])))); for (k = 0; k <= n; k++) { x = floor(mix(q[i], q[i + 2], k / n) - (w - 1) / 2); y = floor(mix(q[i + 1], q[i + 3], k / n) - (w - 1) / 2); for (Y = y; Y < y + w; Y++) for (X = x; X < x + w; X++) if (X >= 0 && Y >= 0 && X < B.w && Y < RH) { B.V[Y * B.w + X] = v; B.T[Y * B.w + X] = m; } } } }
  function shade(p, k, sm) { var b = B, q = sm ? curve(p) : p, T; B = { w: b.w, V: b.V, T: b.T.slice() }; T = B.T; fill(q, 0, 1, 1, function (x, y) { var i = y * b.w + x; return b.V[i] * k; }); for (var i = 0; i < T.length; i++) T[i] = b.T[i]; B = b; }      // light or shadow that falls on what is there
  function bake(b) { var c = canvas(b.w, RH), g = c.getContext('2d'), id = g.createImageData(b.w, RH), d = id.data, i, k, l; for (i = 0; i < b.V.length; i++) { if (b.T[i] === 255) continue; k = b.V[i]; k = (k < 0 ? 0 : k > 1 ? 255 : k * 255 | 0) * 3; l = RM[b.T[i]]; d[i * 4] = l[k]; d[i * 4 + 1] = l[k + 1]; d[i * 4 + 2] = l[k + 2]; d[i * 4 + 3] = 255; } g.putImageData(id, 0, 0); return c; }

  // ---- what the rooms share
  function shell(hy, vx, v, fl) {                                      // plaster, a skirting board, boards that run away from us
    var w = B.w;
    rect(0, 0, w, hy, PL, function (x, y) { return v + (nz(x * 1.3 + v * 900, y * 1.1) - 0.5) * 0.06; });
    rect(0, hy - 6, w, 6, WD, function (x, y) { return y === hy - 6 ? 0.52 : 0.34; });
    rect(0, hy, w, RH - hy, WD, function (x, y) { var s = (y - hy + 26) / 26, u = (x - vx) / s / 9 + 40, i = floor(u), e = u - i; return (e < 0.09 / s + 0.04 ? 0.2 : fl + (rnd(i, 3, floor(rnd(i, 1, 1) * 3 + y / 23)) - 0.5) * 0.09) - (y < hy + 2 ? 0.12 : 0); });
  }
  function pane7(x, y, w, h, nx, ny, view) {                           // a window: its reveal, its bars, and what is outside
    rect(x - 3, y - 3, w + 6, h + 6, PL, 0.86); rect(x - 3, y - 3, w + 6, 1, WD, 0.5); rect(x - 5, y + h + 3, w + 10, 3, WD, function (X, Y) { return Y === y + h + 3 ? 0.95 : 0.5; }); rect(x, y, w, h, DAY, view);
    var i; for (i = 1; i < nx; i++) rect(x + M.round(w * i / nx) - 1, y, 2, h, WD, function (X) { return X & 1 ? 0.5 : 0.7; }); for (i = 1; i < ny; i++) rect(x, y + M.round(h * i / ny) - 1, w, 2, WD, 0.55); rect(x, y, w, 1, WD, 0.45); rect(x, y, 1, h, WD, 0.5);
  }
  var HAIR = [-8, 1, -7.6, -6, -2, -10.6, 4, -10, 7.6, -6.4, 7, -4, 3.4, -4.6, 2.6, -1.6, 0.6, 0.4, 0.4, 4, -2.6, 6.8, -6.4, 6], FACE = [2, -7, 7, -5, 7.4, -1.6, 9.6, 2.2, 7.8, 3.4, 8, 5.6, 6.8, 8.4, 3, 9.2, -1, 7, -1, 0];
  function side(x, y, s, r, f, old, hi, lo) {                          // a head from the side
    soft7(at([-5, 4, 4, 5, 5, 14, -5, 14], x, y, s, r, f), SK, hi * 0.8, lo * 0.7); soft7(at(FACE, x, y, s, r, f), SK, hi, lo); soft7(at(HAIR, x, y, s, r, f), old ? GR : HA, hi * 0.98, lo * 0.8, function (X, Y, v) { return v + 0.07 * sin(X * 0.9 + Y * 0.55); });
    var e = at([4.6, -0.6, 6, -0.4], x, y, s, r, f); wire(e, SK, lo * 0.5, 1, 0); e = at([-0.4, 1.4], x, y, s, r, f); oval(e[0], e[1], 1.6 * s, 2.2 * s, SK, hi * 0.9, lo);
  }
  // your hood, let down: a roll of cloth round the neck with its pale edge, and the scarf inside it
  function cowl(x, y, s, r, f, hi, lo) {
    soft7(at([-6, -3, 6, -4, 7, 2, 0, 5, -7, 3], x, y, s, r, f), SC, hi * 0.8, lo * 0.7);
    soft7(at([-13, 3, -12, -4, -7, -5, -4, 1, 3, 2.6, 8, -2, 12, 1, 11, 6, 3, 10, -7, 9.6], x, y, s, r, f), CO, hi, lo, function (X, Y, v) { return v + 0.05 * sin(X * 0.8 - Y * 0.9); });
    wire(at([-7, -4.4, -4, 1, 3, 2.4, 8, -1.6], x, y, s, r, f), CO, min(1, hi * 1.12), 1);
  }
  function hem(p, n) { return function (x, y, v) { return v + 0.055 * sin(x * n + y * 0.12) * smooth(p, p + 40, y); }; }

  // the one who has come to the glass. Everything is written for a light from the left and turned over when it comes from the
  // right; the curtain hangs on the dark side. x: his middle, y: his eyes. o: age 0 a child, 1 thirty, 2 fifty, 3 seventy; look: where the eyes go
  function face(x, y, s, o) {
    var fl = LX > 0, a = o.age, H = a > 2 ? GR : HA, d = o.dim || 1, e = o.look || 0;
    function S(p, m, h, l, f, pw) { soft7(at(p, x, y, s, 0, fl), m, h * d, l * d, f, pw); }
    function F(p, m, h, l) { fill(at(p, x, y, s, 0, fl), m, h * d, (l === undefined ? h : l) * d); }
    function W(p, m, v, w) { wire(at(p, x, y, s, 0, fl), m, v * d, w || 1); }
    function D(X, Y, w, h, m, v) { var q = at([X, Y], x, y, s, 0, fl); rect(M.round(q[0] - w / 2), M.round(q[1]), w, h, m, v * d); }
    if (o.age) S([-6, 10, 7, 10, 7.6, 28, -7, 28], SK, 0.42, 0.1);
    // two planes: the side of the day, and the other
    if (a) S([-11, -8, -11.5, 0, -10.4, 6, -8, 12, -3.4, 17, 2, 17.4, 7, 13.4, 10, 7, 11.2, 0, 10.6, -8, 6, -15, -6, -15], SK, 0.36, 0.19); else S([-11, -8, -12, 1, -11, 7, -7, 12.6, 0, 15, 7, 12.6, 11, 7, 11.8, 1, 10.6, -8, 6, -15, -6, -15], SK, 0.3, 0.17);
    if (a) S([-11, -9, -11.4, 0, -10.3, 6, -8, 11.6, -3.4, 16.2, 0.6, 16.6, 0.8, 13, 0.4, 9.6, 2.4, 6.6, 1.4, 2, 1.2, -3, 2, -9, 1, -14, -6, -14], SK, 0.82, 0.5, null, 0.8); else S([-11, -9, -12, 1, -10.8, 7, -7, 12, -1, 14.4, 1, 11, 1.6, 6, 1.2, -3, 2, -9, 1, -14, -6, -14], SK, 0.86, 0.56, null, 0.8);
    F([0.6, -4, 1.4, -14, 5.4, -14, 6, -8, 4, -4.4], SK, 0.46); F([5.2, 4, 9, 3, 7.4, 8], SK, 0.46);                              // the day finds the far cheek once
    S([-9.4, -3, -2, -3, -0.8, 0.4, -4, 2.6, -8.8, 2], SK, 0.5, 0.42); S([2.8, -3, 9.2, -3, 8.6, 1.6, 4, 2], SK, 0.25, 0.18);
    F([1.6, 0, 4.4, 6.4, 3.4, 8, 1.4, 6.6], SK, 0.16); if (a) W([1, 1, 1.4, 3, 1.6, 5.4], SK, 0.92); F([-1.6, 7.4, 2.6, 7, 2.2, 8.6, -1, 8.8], SK, 0.22);
    // the brows go up in the middle: they are sorry about it
    if (a) { W([-9, -3.2, -6, -4.6, -2.4, -5.4], H, a > 2 ? 0.5 : 0.16); W([3.8, -5.4, 6.8, -4.6, 9, -3.2], H, a > 2 ? 0.34 : 0.05); }
    D(-5.4, 0, M.round(5.6 * s), 1, SK, 0.06); D(6, 0, M.round(4.8 * s), 1, SK, 0.02); D(-5.6, 0.95, M.round(4 * s), 1, LI, 0.62); D(6, 0.95, M.round(3.4 * s), 1, LI, 0.36); D(-5.4 + e, 0.9, 2, M.round(1.9 * s) || 1, SK, 0.02); D(6 + e, 0.9, 2, M.round(1.9 * s) || 1, SK, 0.0);
    if (a) W([-8, 3.6, -5.6, 4, -3.2, 3.2], SK, a > 1 ? 0.46 : 0.62);
    W(a ? [-4, 11, -2.6, 11.8, 0.4, 11.9, 4, 11.5] : [-2.6, 10.4, 0.4, 10.8, 3, 10.2], SK, 0.16); if (a && a !== 2) W([-1.8, 13.4, 1, 13.6], SK, 0.7);
    if (a > 1) { W([-2.6, 7.4, -4.8, 11.4], SK, 0.4); W([-8, -8, -4, -8.6, 0, -8], SK, 0.6); W([-11, 2, -9.4, 3], SK, 0.5); }
    if (a > 2) { S([-9.6, 5, -7, 6.4, -5, 11, -7.4, 11.6], SK, 0.46, 0.4); W([-7.6, -10.6, -3, -11, 0.6, -10.6], SK, 0.62); W([-6, 13, -4.6, 15.4], SK, 0.44); }
    if (a === 2) { S([-10.8, 3, -9.4, 9, -5.4, 9.6, -4, 8.8, 0, 10, 4, 8.8, 7, 9, 10.2, 3, 10.4, 9, 7, 16, 1, 20, -5, 18, -9, 13], HA, 0.62, 0.12, function (X, Y, v) { return v + 0.07 * sin(X * 1.3 + Y * 0.5); }); W([-2.4, 12, 0.4, 12.4, 3, 11.8], SK, 0.12); W([-1.4, 13.4, 1, 13.6], SK, 0.46); }
    // hair: one mass, a few locks, the crown catches the day
    function lock(k) { return function (X, Y, v) { return v + k * sin(X * 0.9 + abs(X - x) * 0.35 + Y * 0.3); }; }
    if (a === 0) S([-12.6, 3, -14, -6, -10, -16, 0, -20, 10, -16, 13.6, -6, 12.4, 4, 10, -2, 7, -6.4, 1, -5, -5, -7, -9.6, -3], HA, 0.84, 0.16, lock(0.08));
    else if (a === 1) S([-12.2, 4, -13.4, -6, -10, -16, -2, -20, 7, -18.6, 12.4, -11, 13, -2, 11.6, 5, 10.4, -2, 8.6, -8, 3, -11, -3, -9.4, -8, -10.4, -10.6, -4, -11, 2], HA, 0.8, 0.12, lock(0.08));
    else if (a === 2) S([-12, 4, -13, -6, -10, -15, -3, -19, 6, -18, 12, -11, 12.6, -2, 11.4, 5, 10.2, -4, 7, -12, 0, -13.6, -7, -12.4, -10.4, -5, -11, 2], HA, 0.74, 0.12, lock(0.07));
    else S([-12, 5, -14, -3, -12, -12, -5, -17.6, 5, -17, 12, -10, 13.6, -1, 12, 6, 10.4, -2, 8.4, -11, 1, -14.4, -6, -13.4, -10, -8, -10.8, 1], GR, 0.96, 0.22, lock(0.07));
    if (a > 1) W([-12.4, 1, -12.4, -5], GR, 0.7);
    S([-12.6, 0, -11, -1, -10.6, 4, -12, 5], SK, 0.7, 0.5);
  }
  function visitor(x, y, s, o, part) {                                 // in two steps, so that no one of them is long
    var fl = LX > 0, hx = abs((fl ? 14 : B.w - 14) - x) / s, hy = o.hy || 40, i, q, hi = 0.62, lo = 0.08, w = B.w;
    if (part === 1) all(function (X, Y, v) { return v * 0.62; });      // the room steps back
    function S(p, m, a, b, f, pw) { soft7(at(p, x, y, s, 0, fl), m, a, b, f, pw); }
    function F(p, m, a, b, f) { fill(at(p, x, y, s, 0, fl), m, a, b === undefined ? a : b, f); }
    function W(p, m, v, n) { wire(at(p, x, y, s, 0, fl), m, v, n || 1); }
    function pleat(X, Y, v) { var u = (X - x) / s * (fl ? -1 : 1), t = (Y - y) / s; return v + (0.05 + 0.05 * smooth(50, 110, t)) * sin(u * 0.62 + sin(u * 0.2) * 1.6 + t * 0.01) - 0.13 * smooth(3, 14, u) * (1 - smooth(16, 24, u)); }
    if (part === 1) {
    // the hood, let down: its open mouth stands up behind the neck
    S([-19, 27, -17, 15, -11, 9, 0, 7, 11, 9, 17, 15, 19, 27, 0, 32], CO, 0.5, 0.06); S([-14, 26, -13, 17, -8, 12, 0, 10.6, 8, 12, 13, 17, 14, 26], CO, 0.1, 0.02); W([-17.4, 19, -15.6, 13.6, -10.6, 9], CO, 0.9);
    // shirt, neck and the blue scarf
    F([-9, 24, 9, 24, 10, 150, -9, 150], LI, 0.4, 0.12); face(x, y, s, o);
    S([-9.6, 20, -5, 18.6, 1, 22.6, 7, 18.6, 10, 21, 9, 28, 2, 32, -7, 29], SC, 0.74, 0.12, function (X, Y, v) { return v + 0.08 * sin((Y - y) * 1.2 + (X - x) * 0.5); }); F([-1, 28, 4, 29, 6, 44, 0, 45], SC, 0.6, 0.16);
    // the cloak in two halves, open in front; shoulders under it, not a bell
    S([-8, 22, -17, 25, -25, 30, -29, 39, -31, 56, -32, 90, -36, 150, -8, 150, -7, 90, -4, 56, -5, 36], CO, hi, lo + 0.1, pleat); S([9, 22, 17, 25, 24, 30, 28, 40, 29, 60, 31, 150, 10, 150, 9, 90, 7, 54, 8, 36], CO, 0.32, lo, pleat);
    W([-9, 23, -17, 25.6, -25, 31], CO, 0.98); W([-5, 38, -4.4, 56, -7, 92], CO, 0.74);
    return; }
    // what is left of the hood in front: two soft folds that meet at a pin
    S([-17, 17, -11, 20, -8, 28, -1, 39, -3, 44, -10, 41, -18, 32, -20.6, 24], CO, 0.86, 0.3, function (X, Y, v) { return v + 0.06 * sin((X + Y * (fl ? -1 : 1)) * 0.9); }); S([17, 17, 11, 20, 8, 28, 0, 39, 2, 44, 10, 41, 18, 32, 20.6, 24], CO, 0.4, 0.1); W([-16.6, 17.4, -11, 20.4, -8, 28.4, -1.4, 39], CO, 1); q = at([-0.4, 41], x, y, s, 0, fl); oval(q[0], q[1], 1.8, 1.8, DAY, 0.7, 0.1);
    // things not yet put down
    if (o.cat) cat(x, y, s, S, W);
    if (o.cup) { S([-29, 40, -31, 62, -27, 72, -17, 73, -9, 69, -9, 62, -19, 62, -22, 46], CO, 0.74, 0.16); q = at([-6, 64], x, y, s, 0, fl); cup(q[0], q[1] + 4, 1.5); q = at([-7, 66], x, y, s, 0, fl); oval(q[0], q[1], 3.8, 3, SK, 0.74, 0.3); W([-9, 64, -4, 65], SK, 0.3); W([-9, 66.6, -4, 67.4], SK, 0.3); W([-9, 61, -9.6, 70], LI, 0.7); }
    if (o.plate) { q = at([-13, 68], x, y, s, 0, fl); oval(q[0], q[1], 13 * s, 5 * s, LI, 0.95, 0.5); oval(q[0], q[1], 8.4 * s, 3 * s, LI, 0.6, 0.8); S([-28, 40, -31, 60, -29, 71, -20, 75, -14, 74, -15, 69, -22, 64, -22, 48], CO, 0.76, 0.18); S([-17, 68.6, -11, 68, -9, 71, -12, 74, -17, 74], SK, 0.8, 0.4); }      // the second plate: it will not be needed
    // the arm that draws the curtain: shoulder, upper arm, a wide sleeve that has slipped back, a wrist, a hand full of cloth
    var X0 = hx, Y0 = hy; cloth7(fl, y + hy * s);
    S([13, 28, 22, 29, 28, 36, 32, 48, 35, 60, 31, 67, 24, 64, 18, 50], CO, 0.42, 0.1); W([18, 27.4, 24, 30.6, 28.6, 37], CO, 0.66);
    S([24, 66, 23, 58, 29, 53, X0 - 9, Y0 + 4, X0 - 6, Y0 + 9, X0 - 7, Y0 + 19, X0 - 10, Y0 + 27, 32, 70], CO, 0.52, 0.12, function (X, Y, v) { return v + 0.06 * sin(X * 0.7 + Y * 0.9); }); W([29, 53, X0 - 9, Y0 + 4], CO, 0.76); W([X0 - 7, Y0 + 7, X0 - 6.6, Y0 + 13, X0 - 8, Y0 + 20], CO, 0.8);
    S([X0 - 12, Y0 + 6, X0 - 4, Y0 - 1.6, X0 - 0.6, Y0 + 3, X0 - 8, Y0 + 11], SK, 0.7, 0.28);
    S([X0 - 6, Y0 + 1, X0 - 4, Y0 - 5, X0 + 1, Y0 - 7, X0 + 4, Y0 - 5, X0 + 4, Y0 + 5, X0, Y0 + 7, X0 - 4, Y0 + 5], SK, 0.84, 0.42);
    for (i = 0; i < 4; i++) { q = at([X0 + 1, Y0 - 5 + i * 3.1, X0 + 6.6 - abs(i - 1.4) * 0.8, Y0 - 4.4 + i * 3.1], x, y, s, 0, fl); limb(q[0], q[1], 1.5, q[2], q[3], 1.2, SK, 0.86 - i * 0.05, 0.42); W([X0 + 0.6, Y0 - 3.4 + i * 3.1, X0 + 6, Y0 - 2.8 + i * 3.1], SK, 0.1); }
    if (o.child) {                                                      // she looks straight at us; nobody has told her
      q = at([-23, 62], x, y, s, 0, fl); S([-34, 150, -35, 96, -31, 82, -25, 78, -17, 79, -11, 84, -9, 100, -9, 150], LE, 0.95, 0.3, function (X, Y, v) { return v + 0.05 * sin(X * 0.7); }); face(q[0], q[1], s * 0.76, { age: 0, dim: 1.25 }); S([-31, 78, -28, 73, -22, 76, -16, 73, -12, 78, -14, 83, -22, 85, -30, 83], SC, 1, 0.4, function (X, Y, v) { return v + 0.1 * sin(X * 0.9 + Y); }); S([-14, 86, -10, 82, -5, 84, -6, 89, -11, 91], SK, 0.8, 0.4);
    }
    // the day in the room does not come down as far as this: below the chest they stand in the dark of the hall
    all(function (X, Y, v) { return v * (1 - 0.66 * smooth(y + 44 * s, y + 88 * s, Y)); });
  }
  function cat(x, y, s, S, W) {
    S([4, 70, 9, 80, 9, 92, 4, 99, 1, 97, 4, 91, 3, 82, -2, 74], CAT, 0.56, 0.2);                                  // the tail hangs out of the arm
    S([-22, 60, -19, 51, -10, 47, 0, 48, 7, 54, 9, 64, 5, 74, -8, 78, -19, 74], CAT, 0.92, 0.2, function (X, Y, v) { var u = (X - x) / s * (LX > 0 ? -1 : 1), t = (Y - y) / s; return v - (u > -8 && t < 66 && sin(u * 1.25 - (t - 47) * 0.35) > 0.62 ? 0.2 : 0); });
    S([-20, 52, -14, 50, -10, 56, -12, 68, -18, 70, -21, 62], LI, 0.9, 0.5);                                               // the white of its chest
    S([-23.6, 46, -24, 36, -20, 40, -14, 40, -9.6, 36, -9, 46, -11, 52, -16.4, 55, -21.6, 52], CAT, 0.98, 0.4, function (X, Y, v) { var u = abs((X - x) / s * (LX > 0 ? -1 : 1) + 16.6), t = (Y - y) / s; return v - (t < 44 && (u < 0.7 || abs(u - 2.6) < 0.6) ? 0.24 : 0); }); W([-22.8, 38.6, -21.6, 41], SK, 0.4); W([-10.6, 38.6, -11.8, 41], SK, 0.3);
    S([-19.6, 49.6, -16.6, 48.4, -13.6, 49.6, -14, 53, -16.6, 54.4, -19.2, 53], LI, 0.95, 0.6); var i, q; for (i = 0; i < 2; i++) { q = at([-20 + i * 6.8, 45.6], x, y, s, 0, LX > 0); rect(M.round(q[0]) - 1, M.round(q[1]), 3, 2, DAY, 0.7); rect(M.round(q[0]), M.round(q[1]), 1, 2, SK, 0); } W([-17.2, 49.4, -16, 49.4], SK, 0.2); W([-16.6, 50, -16.6, 51.6], SK, 0.3);
    S([-29, 42, -32, 60, -30, 74, -22, 80, -6, 81, 6, 77, 8, 71, 4, 68, -8, 72, -20, 69, -23, 60], CO, 0.74, 0.16); W([-23, 62, -20, 69, -8, 72, 4, 68], CO, 0.86); S([3, 67, 9, 66, 12, 70, 9, 75, 3, 75], SK, 0.66, 0.26);
    S([-20, 67, -16, 66, -15, 72, -18, 74, -21, 72], LI, 0.95, 0.6); S([-13, 69, -9, 68, -8, 74, -11, 76, -14, 74], LI, 0.9, 0.5);              // two paws over the sleeve
  }
  // the curtain in his hand: it hangs from the rail and is drawn to the grip, so that the folds run together there
  function cloth7(f, y) {
    var w = B.w; rect(f ? 0 : w - 24, 0, 24, RH, CU, function (a, Y) {
      var c = f ? a : w - 1 - a, d = (Y - y) / 26, e = 13 + 7 * (1 - exp(-d * d)) - 1.4 * smooth(y, RH, Y), g, z; if (c > e) return NaN; z = c / e; g = 0.5 + 0.5 * sin(z * 15 + sin(Y * 0.03) * 0.7); return e - c < 1.4 ? 0.7 : 0.10 + 0.34 * g * g * (0.5 + 0.5 * z) + (Y < 5 ? -0.06 : 0);
    });
  }
  function fold(x, y) { var a = x * 0.42 + sin(y * 0.021 + x * 0.07) * 0.9, v = 0.5 + 0.5 * sin(a) * (0.8 + 0.2 * sin(x * 0.13)); return 0.13 + 0.19 * v * v + (y > RH - 7 ? -0.05 : 0) + (y < 8 ? -0.07 : 0); }
  function curtain(w) {                                                // drawn: all that is left is a line of the day
    open(w); var m = w >> 1; rect(0, 0, w, RH, CU, function (x, y) { var g = 1.3 + 1.1 * smooth(20, 150, y) + 0.5 * sin(y * 0.05), d = abs(x + 0.5 - m - 1.6 * sin(y * 0.028)); if (d < g) return 2; return fold(x, y) + 0.3 * exp(-(d - g) / 2.2) + 0.09 * exp(-(d - g) / 11); });
    for (var i = 0; i < B.V.length; i++) if (B.V[i] > 1.5) { B.T[i] = DAY; B.V[i] = 0.78 - 0.35 * smooth(60, 152, floor(i / w)); } return bake(B);
  }

  // ---- the great one: a table for two
  function garden(x0, y0, w, h) {                                      // seen through the door
    rect(x0, y0, w, h, DAY, function (x, y) { return 0.9 - 0.36 * (y - y0) / h; });
    var gy = y0 + h * 0.6, i;
    soft7([x0 - 6, gy + 3, x0 - 4, gy - 26, x0 + 6, gy - 33, x0 + 13, gy - 24, x0 + 15, gy - 10, x0 + 24, gy - 7, x0 + w - 8, gy - 13, x0 + w + 6, gy - 20, x0 + w + 6, gy + 4], LE, 0.76, 0.5, clip(x0, y0, w, h, 0.05), 0.8);
    rect(x0, gy, w, y0 + h - gy, LE, function (x, y) { return 0.84 - 0.1 * abs(sin(y * 0.6 + x * 0.12)) - 0.1 * smooth(gy + 12, y0 + h, y); });
    fill([x0 + w * 0.5, gy, x0 + w * 0.62, gy, x0 + w * 0.8, y0 + h, x0 + w * 0.12, y0 + h], DAY, 0.74, 0.74, clip(x0, y0, w, h, 0));
    soft7([x0 - 4, y0 + h + 4, x0 - 4, gy + 6, x0 + 3, gy + 3, x0 + 7, gy + 12, x0 + 6, y0 + h + 4], LE, 0.62, 0.28, clip(x0, y0, w, h, 0.1)); soft7([x0 + w + 4, y0 + h + 4, x0 + w - 6, y0 + h, x0 + w - 8, gy + 14, x0 + w - 2, gy + 5, x0 + w + 4, gy + 6], LE, 0.6, 0.28, clip(x0, y0, w, h, 0.1));
    for (i = 0; i < 16; i++) { var fx = i & 1 ? x0 + 1 + rnd(i, 1, 3) * 6 : x0 + w - 2 - rnd(i, 1, 3) * 6; rect(fx, gy + 7 + rnd(i, 2, 3) * 22, 1, 1, i % 3 ? DAY : LI, 0.95); }
    wire([x0 + w * 0.47, gy, x0 + w * 0.47, gy - 9], WD, 0.55, 1, 0); wire([x0 + w * 0.65, gy, x0 + w * 0.65, gy - 9], WD, 0.55, 1, 0); wire([x0 + w * 0.65, gy - 7, x0 + w * 0.8, gy - 5], WD, 0.6, 1, 0); wire([x0 + w * 0.8, gy - 5, x0 + w * 0.8, gy + 2], WD, 0.6, 1, 0);      // the gate is open as well
  }
  function clip(x0, y0, w, h, n) { return function (x, y, v) { return x < x0 || x >= x0 + w || y < y0 || y >= y0 + h ? NaN : v + n * sin(x * 0.9 + sin(y * 0.7) * 2); }; }
  function chair(x, y, f, hi, lo) {                                    // rush seat, two posts, three bars; f = which way it looks
    function L(a, b, c, d, r) { limb(x + a * f, y + b, r, x + c * f, y + d, r, WD, hi, lo); }
    L(-9, 0, -10, -44, 1.5); L(3, 2, 2, -40, 1.5); L(-9, -39, 2, -36, 1.4); L(-9, -31, 2, -28, 1.2); fill([x - 10 * f, y - 20, x + 3 * f, y - 17, x + 13 * f, y - 20, x + 2 * f, y - 24], WD, hi * 1.05, hi * 0.9); L(-9, -20, 3, -17, 1.2); L(3, -17, 13, -20, 1.2); L(12, -18, 12, -3, 1.3); L(-9, -8, 3, -6, 0.8);
  }
  function plate(x, y, s) { oval(x, y, 7 * s, 2.3 * s, LI, 0.95, 0.75); oval(x, y, 4.4 * s, 1.2 * s, LI, 0.7, 0.85); }
  function cup(x, y, s) { fill([x - 2.4 * s, y - 5 * s, x + 2.4 * s, y - 5 * s, x + 2 * s, y, x - 2 * s, y], LI, 0.95, 0.5); rect(M.round(x - 2.4 * s), M.round(y - 5 * s), M.round(4.8 * s), 1, WD, 0.3); }
  function supper(who) {                                               // who: 1 somebody, 0 nobody, 2 nobody and the door open
    var DX = 58, DW = 36, DY = 26, HY = 112, i, w = 108; LX = -0.86; LY = -0.5;
    open(w); shell(HY, 60, 0.68, 0.46);
    // the day comes in from a window beside us and lies on the wall
    all(function (x, y, v) { return v * (0.46 + 0.6 * exp(-((x - 26) * (x - 26) / 1500 + (y - 62) * (y - 62) / 2400)) - 0.24 * smooth(40, 0, y)); }, 0, 0, w, HY);
    shade([8, 34, 25, 42, 25, 82, 8, 78], 1.42); shade([28, 43, 46, 52, 46, 88, 28, 83], 1.42); shade([8, 55, 46, 69, 46, 71, 8, 57], 0.74);
    rect(DX - 4, DY - 4, DW + 8, HY - DY + 4, WD, function (x, y) { return x === DX - 4 || y === DY - 4 ? 0.6 : x === DX - 1 || y === DY - 1 ? 0.16 : 0.4; });
    if (who < 2) {
      rect(DX, DY, DW, HY - DY, WD, function (x, y) { var u = (x - DX) % (DW / 2), v = y - DY, p = v < 40 ? min(v - 4, 38 - v) : min(v - 44, HY - DY - 5 - v); u = min(u - 3, DW / 2 - 4 - u); u = min(u, p); return 0.34 + (u < 0 ? 0.03 : u < 1 ? -0.14 : u < 2 ? 0.12 : 0.05) - 0.07 * (x - DX) / DW; }); rect(DX + DW - 5, DY + 42, 2, 3, WD, 0.85);
    } else {
      garden(DX, DY, DW, HY - DY);
      all(function (x, y, v, t) { if (x >= DX && x < DX + DW && y >= DY) return; return min(0.96, v + 0.16 * exp(-abs(x < DX ? DX - x : x - DX - DW) / 7)); }, 0, DY - 6, w, HY);
      fill([DX, HY, DX + DW, HY, DX + DW - 2, RH, DX - 40, RH], DAY, 0.86, 0.86, function (x, y) { var i = y * B.w + x; return B.V[i] < 0.3 ? 0.42 : 0.7 - 0.12 * smooth(HY, RH, y); });
      fill([DX + DW, DY, w, DY - 9, w, 126, DX + DW, HY], WD, 0.62, 0.5, function (x, y, v) { var u = (x - DX - DW) / 14, t = (y - DY + 9 * u) / (HY - DY + 23 * u), a = min(abs(u - 0.5) < 0.34 ? 1 : 0, t > 0.06 && t < 0.42 || t > 0.5 && t < 0.92 ? 1 : 0); return 0.55 + (a ? 0.1 : 0) - 0.16 * u - (x === DX + DW ? 0.25 : 0); });
    }
    if (who === 1) {                                                         // bent a little over the second plate
      shade([44, 58, 52, 62, 56, 78, 56, 108, 44, 108], 0.72, 1);
      soft7([28, 68, 20, 76, 15, 92, 13, 120, 46, 120, 47, 96, 45, 80, 38, 70], CO, 0.8, 0.2, hem(70, 0.5)); limb(24, 78, 6, 24, 96, 5, CO, 0.7, 0.24); limb(24, 96, 5, 34, 106, 3.5, CO, 0.74, 0.28);
      side(39, 56, 0.98, 0.32, false, false, 0.76, 0.3); cowl(32, 69, 1, 0.22, false, 0.86, 0.26);
      limb(40, 78, 6, 50, 94, 4.6, CO, 0.72, 0.3); limb(50, 94, 4.4, 58, 104, 3.4, CO, 0.74, 0.3); limb(57, 103, 2.6, 62, 107, 2, SK, 0.8, 0.45);
    }
    if (who < 2) return board(who); chair(92, 146, -1, 0.7, 0.2);
    // the table and its cloth
    fill([6, 108, 74, 108, 82, 118, 0, 118], LI, 0.93, 0.8); fill([0, 118, 82, 118, 80, 138, 41, 135, 0, 139], LI, 0.72, 0.42, function (x, y, v) { return v - 0.07 + 0.09 * sin(x * 0.45 + sin(y * 0.1)) - (y === 118 ? -0.2 : 0); }, 1); limb(72, 136, 2, 72, 150, 1.6, WD, 0.5, 0.2); limb(6, 138, 2, 6, 150, 1.6, WD, 0.6, 0.2);
    plate(17, 113, 1); plate(64, 112, 1); cup(29, 114, 1); cup(52, 113, 1); soft7([33, 114, 35, 108, 42, 107, 47, 111, 45, 115, 38, 116], WD, 0.9, 0.45, function (x, y, v) { return v - ((x - y * 0.4) % 4 < 1 ? 0.14 : 0); });
    if (who === 2) chair(16, 151, 1, 0.8, 0.24);
    all(function (x, y, v) { return v * (1 - 0.3 * smooth(130, 152, y) - 0.2 * smooth(30, 0, y)); });
    return B;
  }
  // The table stands end-on, and it does not stop at the glass: the near end of it is out here, in the hall, laid for you.
  function board(who) {
    chair(72, 118, -1, 0.6, 0.2);
    fill([41, 104, 79, 104, 95, 152, 25, 152], LI, 0.9, 0.9, function (x, y) { return 0.86 - 0.34 * smooth(106, 152, y) - (abs(x - 60 + (y - 104) * 0.02) < 0.7 ? 0.05 : 0) + 0.03 * sin(x * 0.7 + y * 0.2); }); wire([41, 104, 25, 152], LI, 0.98, 1, 0); wire([79, 104, 95, 152], LI, 0.4, 1, 0);
    fill([79, 104, 95, 152, 100, 152, 82, 112], LI, 0.34, 0.24);
    plate(60, 109, 0.9); cup(71, 112, 0.9); soft7([44, 128, 47, 121, 55, 119, 62, 123, 61, 128, 52, 131], WD, 0.86, 0.36, function (x, y, v) { return v - ((x - y * 0.4) % 5 < 1 ? 0.14 : 0); }); cup(73, 134, 1.3); limb(80, 128, 2.6, 80, 122, 1.8, ST, 0.7, 0.3); rect(80, 113, 1, 9, DAY, 0.95);
    all(function (x, y, v) { return v * (1 - 0.2 * smooth(30, 0, y)); }); return B;
  }
  // px: 2 (u + 30), 2 (y + 51); u from the middle of the mirror
  function outside() {
    open(120); B.T.fill(255);
    fill([28, 0, 97, 0, 103, 20, 22, 20], LI, 0.9, 0.9, function (x, y) { return 0.5 - 0.011 * y + 0.03 * sin(x * 0.7 + y * 0.2); }); wire([28, 0, 22, 20], LI, 0.8, 1, 0);
    oval(64, 11, 11, 4, LI, 0.84, 0.5); oval(64, 11, 7, 2.2, LI, 0.42, 0.6); wire([47, 7, 45, 16], ST, 0.8, 1, 0); wire([80, 7, 82, 16], ST, 0.8, 1, 0); wire([84, 7, 86, 16], ST, 0.7, 1, 0); cup(91, 10, 1.7);
  }
  function outside2(seat) {
    open(120); B.T.fill(255); var Y0 = seat === 1 ? 20 : 0;
    if (!Y0) { fill([22, 20, 103, 20, 101, 52, 82, 49, 62, 53, 42, 49, 24, 52], LI, 0.42, 0.3, function (x, y, v) { return 0.29 + 0.07 * sin(x * 0.5 + sin(y * 0.09) * 1.5) - 0.005 * (y - 20) + (y < 22 ? 0.2 : 0); }); limb(28, 50, 2, 28, 74, 1.7, WD, 0.4, 0.14); limb(97, 50, 2, 97, 74, 1.7, WD, 0.3, 0.1); }
    // your chair, a little pulled out, its back to us
    var a = 47, b = 80; limb(a + 4, 52, 1.8, a + 4, 76, 1.6, WD, 0.3, 0.1); limb(b - 5, 52, 1.8, b - 5, 76, 1.6, WD, 0.3, 0.1);
    fill([a, 56, b, 56, b - 3, 49, a + 3, 49], WD, 0.44, 0.44); fill([a, 56, b, 56, b, 60, a, 60], WD, 0.3, 0.24);
    limb(a, 12, 2.1, a, 85, 2, WD, 0.44, 0.08); limb(b, 12, 2.1, b, 85, 2, WD, 0.36, 0.06); for (var i = 0; i < 3; i++) { fill([a, 15 + i * 11, 63, 13 + i * 11, b, 15 + i * 11, b, 20 + i * 11, 63, 18.4 + i * 11, a, 20 + i * 11], WD, 0.36, 0.18); wire([a + 2, 15 + i * 11, 63, 13 + i * 11, b - 2, 15 + i * 11], WD, 0.7, 1); } limb(a, 71, 1.2, b, 71, 1.2, WD, 0.36, 0.14);
    return B;
  }
  // ---- asleep, with the cat; over him the sword, for show
  function asleep(who) {
    var w = 88, HY = 114; LX = -0.86; LY = -0.5; open(w); shell(HY, 30, 0.7, 0.44);
    all(function (x, y, v) { return v * (0.42 + 0.66 * exp(-((x - 18) * (x - 18) / 1300 + (y - 60) * (y - 60) / 2300)) - 0.16 * smooth(36, 0, y)); }, 0, 0, w, HY);
    pane7(5, 22, 21, 50, 2, 3, function (x, y) { return y > 58 + 3 * sin(x * 0.4) ? 0.55 : 0.92; });
    shade([44, 50, 64, 58, 64, 90, 44, 84], 1.3); 
    // the sword on its two pegs, and the dust on it
    fill([44, 37, 80, 32, 84, 33, 80, 35, 44, 40], ST, 0.62, 0.5, function (x, y) { return y < 37 - (x - 44) * 0.13 + 0.6 ? 0.72 : 0.4; }); limb(43, 33.6, 1, 44.4, 43, 1, ST, 0.7, 0.4); limb(33, 40, 1.2, 43, 38.4, 1.2, WD, 0.5, 0.3); oval(32, 40, 2, 2, ST, 0.7, 0.3); rect(50, 39, 2, 3, WD, 0.2); rect(72, 36, 2, 3, WD, 0.2); shade([44, 41, 82, 36, 82, 38, 44, 44], 0.75);
    wire([80, 34, 86, 24, 87, 20], ST, 0.5, 1); wire([76, 34, 84, 26], ST, 0.45, 1);
    // the chair
    shade([40, 118, 88, 112, 88, 140, 36, 144], 0.6, 1);
    soft7([45, 70, 47, 56, 58, 51, 72, 53, 80, 62, 81, 92, 82, 122, 44, 122], VE, 0.56, 0.2, function (x, y, v) { return v + (floor(x / 5 + y / 7) + floor(y / 7 - x / 5) & 1 ? 0.025 : 0); });
    soft7([44, 98, 62, 97, 66, 104, 66, 138, 44, 138], VE, 0.42, 0.14); limb(48, 136, 1.6, 47, 145, 1.2, WD, 0.4, 0.15); limb(79, 134, 1.6, 80, 144, 1.2, WD, 0.3, 0.12);
    // he sits low, his head has gone over
    if (who) {
    limb(50, 106, 9, 27, 108, 7.4, CO, 0.76, 0.26); limb(27, 108, 7, 23, 134, 4.4, CO, 0.7, 0.22); limb(48, 114, 7, 33, 114, 6.4, CO, 0.56, 0.18); limb(33, 114, 6, 32, 137, 4.2, CO, 0.5, 0.16); soft7([26, 132, 25, 141, 12, 142, 13, 138, 19, 133], WD, 0.55, 0.16); soft7([36, 135, 36, 143, 22, 145, 22, 141, 30, 135], WD, 0.45, 0.14);
    soft7([52, 78, 46, 84, 43, 98, 44, 112, 66, 114, 69, 96, 67, 82, 60, 76], CO, 0.78, 0.22, hem(80, 0.5));
    side(51, 69, 1, 0.55, true, false, 0.86, 0.34); cowl(57, 80, 0.98, -0.15, true, 0.86, 0.24);
    // the cat, round, in the sun
    soft7([28, 100, 31, 93, 39, 90, 47, 93, 50, 100, 46, 105, 33, 106], CAT, 1, 0.42, function (x, y, v) { return v - (sin(x * 1.1 + y * 0.5) > 0.7 ? 0.14 : 0); }); oval(32, 98, 4.6, 4, CAT, 1, 0.5); fill([28, 96, 29, 91, 32, 95], CAT, 0.9, 0.7); fill([33, 95, 36, 91, 37, 96], CAT, 0.8, 0.6); wire([30, 99, 32, 100], CAT, 0.1, 1, 0); wire([48, 99, 47, 105, 38, 107, 32, 106], CAT, 0.66, 2);
    limb(64, 88, 5.4, 60, 101, 4.4, CO, 0.6, 0.24); limb(60, 101, 4, 48, 101, 3, CO, 0.7, 0.28); oval(46, 100, 3, 2.4, SK, 0.85, 0.5);
    } else soft7([44, 104, 56, 99, 68, 102, 68, 112, 46, 114], VE, 0.62, 0.3);
    soft7([60, 104, 76, 102, 82, 108, 82, 136, 74, 139, 62, 138], VE, 0.5, 0.16); soft7([58, 100, 74, 98, 81, 103, 76, 108, 61, 107], VE, 0.62, 0.3);
    fill([6, 140, 17, 137, 22, 141, 10, 145], LI, 0.85, 0.6); wire([14, 138.6, 16, 143], LI, 0.4, 1, 0);      // the book went down by itself
    shade([0, 116, 28, 116, 44, 150, 6, 150], 1.22); all(function (x, y, v) { return v * (1 - 0.3 * smooth(134, 152, y)); }); return B;
  }
  // ---- old, at the window, with a cup
  function old(who) {
    var w = 88, HY = 116; LX = 0.88; LY = -0.42; open(w); shell(HY, 60, 0.7, 0.42);
    all(function (x, y, v) { return v * (0.4 + 0.68 * exp(-((x - 66) * (x - 66) / 1500 + (y - 60) * (y - 60) / 2600)) - 0.14 * smooth(36, 0, y)); }, 0, 0, w, HY);
    pane7(46, 18, 36, 62, 2, 3, function (x, y) { var h = 58 - 7 * exp(-(x - 72) * (x - 72) / 60) + 1.5 * sin(x * 0.5), h2 = 64 + (x - 46) * 0.1; return y > h2 ? 0.4 : y > h ? 0.62 : 0.97 - (y - 18) * 0.004; });
    if (who) fill([40, 12, 52, 12, 49, 50, 45, 84, 38, 86], LI, 0.8, 0.4, function (x, y, v) { return v + 0.12 * sin(x * 1.1 + y * 0.03); }); 
    rect(68, 74, 9, 9, WD, function (x) { return 0.62 + (x - 68) * 0.03; }); for (var i = 0; i < 7; i++) { var a = -2.7 + i * 0.36; wire([72, 74, 72 + cos(a) * 6, 74 + sin(a) * 9, 72 + cos(a) * 11, 74 + sin(a) * 12 + 2], LE, 0.35 + (i & 1) * 0.25, 2); }
    fill([44, 118, 84, 118, 66, 152, 10, 152], WD, 0.8, 0.8, function (x, y) { var k = B.V[y * B.w + x]; return (x + (y - 118) * 0.75 - 60) % 40 > -1 && (x + (y - 118) * 0.75 - 60) % 40 < 1.5 ? k : k * 1.5; });
    shade([6, 140, 30, 134, 50, 140, 40, 152, 2, 152], 0.55, 1);
    // he stoops, and the cloak is the same cloak
    if (who) {
    soft7([27, 62, 17, 69, 11, 84, 10, 108, 7, 144, 44, 145, 41, 116, 42, 92, 40, 74, 34, 64], CO, 0.84, 0.16, hem(72, 0.42), 1.5); wire([20, 100, 19, 143], CO, 0.16, 1); wire([30, 104, 32, 144], CO, 0.3, 1);
    side(37, 52, 1, 0.3, false, true, 0.98, 0.3); cowl(29, 65, 1.02, 0.25, false, 0.94, 0.24);
    limb(30, 77, 6.4, 33, 95, 5.4, CO, 0.72, 0.22); limb(33, 95, 5, 46, 87, 3.8, CO, 0.86, 0.3); oval(49, 85, 3.4, 3, SK, 1, 0.5); cup(52, 85, 1.25); wire([52, 77, 54, 72, 51, 67, 53, 61], LI, 0.93, 1);
    }
    all(function (x, y, v) { return v * (1 - 0.3 * smooth(134, 152, y)); }); return B;
  }
  // ---- a child's scarf
  function scarf(who) {
    var w = 88, HY = 114, i; LX = -0.7; LY = -0.7; open(w); shell(HY, 44, 0.7, 0.46);
    all(function (x, y, v) { return v * (0.44 + 0.62 * exp(-((x - 48) * (x - 48) / 1300 + (y - 78) * (y - 78) / 1500)) - 0.2 * smooth(40, 0, y)); }, 0, 0, w, HY);
    // the front door, and the day in the glass over it
    rect(49, 14, 34, 100, WD, 0.42); rect(52, 34, 28, 80, WD, function (x, y) { var u = (x - 52) % 14; return 0.34 + (u < 1 ? -0.14 : u < 2 ? 0.1 : 0); }); rect(52, 17, 28, 14, DAY, function (x) { return (x - 52) % 14 === 13 ? 0.1 : 0.92; }); rect(56, 38, 20, 24, DAY, function (x, y) { return x === 65 || x === 66 || y === 49 ? 0.05 : 0.86; }); rect(55, 74, 2, 4, WD, 0.9);
    rect(4, 42, 36, 3, WD, 0.56); for (i = 0; i < 3; i++) { rect(9 + i * 12, 44, 2, 4, WD, 0.8); } fill(curve([10, 46, 5, 51, 4, 60, 3, 88, 10, 90, 18, 88, 17, 60, 16, 51]), LE, 0.55, 0.24, hem(50, 0.8)); limb(5.5, 53, 2.6, 4, 74, 2.2, LE, 0.5, 0.2); limb(15.5, 53, 2.6, 17.5, 73, 2.2, LE, 0.36, 0.14); wire([10, 47, 10.6, 88], LE, 0.12, 1); fill(curve([33, 46, 29, 50, 29, 66, 34, 67, 39, 66, 38, 50]), CAT, 0.55, 0.24, hem(50, 0.8)); limb(29.5, 51, 1.8, 28.5, 61, 1.5, CAT, 0.5, 0.2); rect(20, 46, 3, 14, SC, 0.5);      // a big coat and a small one
    if (who) shade([10, 142, 40, 136, 80, 138, 84, 148, 20, 151], 0.6, 1);
    if (who) {                                                         // the small one stands very straight
    limb(63, 124, 4, 62, 141, 3.2, WD, 0.5, 0.2); limb(69, 124, 4, 70, 142, 3.2, WD, 0.44, 0.16); soft7([58, 143, 56, 139, 61, 137, 66, 140, 66, 144], WD, 0.4, 0.14); soft7([66, 144, 66, 140, 71, 138, 75, 141, 75, 145], WD, 0.36, 0.12);
    soft7([62, 100, 57, 106, 55, 126, 76, 127, 75, 107, 70, 100], LE, 0.72, 0.28, hem(100, 0.7)); limb(72, 105, 3.6, 75, 118, 3, LE, 0.6, 0.26); oval(75.6, 121, 2, 2.2, SK, 0.7, 0.4);
    side(66, 89, 0.92, 0.05, true, false, 0.86, 0.34);
    soft7([57, 97, 65, 95, 75, 97, 75, 103, 66, 105, 58, 103], SC, 0.95, 0.4, function (x, y, v) { return v + 0.1 * sin(x * 0.9 + y); }); fill([60, 103, 65, 104, 64, 118, 59, 117], SC, 0.9, 0.4, function (x, y, v) { return y > 115 && x & 1 ? NaN : v; });
    // down on one knee
    limb(27, 118, 9, 45, 119, 7, CO, 0.74, 0.24); limb(45, 119, 6.6, 43, 140, 4.4, CO, 0.66, 0.2); soft7([38, 138, 38, 145, 53, 145, 52, 141, 46, 137], WD, 0.5, 0.16); limb(24, 126, 8, 14, 141, 5, CO, 0.5, 0.16); limb(14, 141, 4.6, 3, 143, 3.4, WD, 0.4, 0.14);
    soft7([29, 84, 20, 90, 15, 104, 13, 124, 10, 142, 26, 140, 36, 126, 41, 108, 40, 94, 35, 86], CO, 0.82, 0.2, hem(90, 0.5)); 
    side(38, 73, 1, 0.12, false, false, 0.88, 0.32); cowl(32, 86, 1, 0.12, false, 0.9, 0.26);
    limb(34, 94, 6, 45, 108, 4.8, CO, 0.74, 0.28); limb(45, 108, 4.4, 56, 101, 3.2, CO, 0.8, 0.34); oval(59, 100, 3, 2.6, SK, 0.95, 0.55);
    }
    shade([44, 116, 84, 116, 72, 152, 20, 152], 1.18); all(function (x, y, v) { return v * (1 - 0.3 * smooth(136, 152, y)); }); return B;
  }
  // ---- washing, late in the day
  function washing(who) {
    var w = 88, HY = 104, i; LX = 0.7; LY = -0.7; open(w);
    rect(0, 0, w, HY, DAY, function (x, y) { return 0.62 + 0.36 * smooth(0, 96, y); }); soft7([-6, 104, -6, 70, 4, 62, 14, 66, 24, 80, 36, 84, 50, 82, 62, 86, 74, 72, 86, 66, 94, 74, 94, 106], LE, 0.8, 0.55, function (x, y, v) { return v + 0.05 * sin(x * 0.8 + sin(y * 0.6) * 2); });
    rect(0, 94, w, 11, PL, function (x, y) { return y === 94 ? 0.92 : 0.58 + ((x + (floor(y / 4) & 1) * 5) % 10 < 1 || y % 4 === 0 ? -0.09 : 0); }); rect(0, 105, w, RH - 105, LE, function (x, y) { return 0.66 - 0.2 * smooth(105, 152, y) + 0.07 * sin(x * 0.9 + sin(y * 0.8) * 3) * sin(y * 0.5); });
    function sheet7(x0, x1, y0, y1, k, kid) { fill([x0, y0, x1, y0 - 2, x1 + 2, y1 - 3, (x0 + x1) / 2, y1, x0 - 1, y1 - 2], LI, 0.95, 0.95, function (x, y) { var v = 0.86 + 0.09 * sin((x - x0) * 0.42 + sin(y * 0.05) * 1.4) + k - 0.1 * (y - y0) / (y1 - y0); if (kid && (((x - kid) * (x - kid) / 26 + (y - 88) * (y - 88) / 30) < 1 || y > 93 && abs(x - kid) < 4 + (y - 93) * 0.14)) v -= 0.3; return v; }); }
    shade([0, 126, 34, 122, 34, 132, 0, 138], 0.6); shade([52, 122, 88, 120, 88, 132, 52, 132], 0.6); if (who) shade([22, 142, 40, 136, 62, 140, 48, 152, 16, 152], 0.6, 1);
    sheet7(0, 27, 38, 112, 0, 0); sheet7(60, 90, 36, 114, 0, who ? 74 : 0); wire([-2, 37, 44, 39, 90, 33], WD, 0.3, 1);
    for (i = 0; i < 6; i++) rect([2, 14, 25, 61, 74, 86][i], 35 - (i > 2 ? 1 : 0), 2, 5, WD, 0.45);
    // from behind, both arms up, the hood hanging down the back
    if (who) {
    limb(36, 118, 5.4, 35, 144, 4, WD, 0.5, 0.2); limb(48, 118, 5.4, 49, 144, 4, WD, 0.6, 0.22); soft7([30, 147, 31, 142, 39, 142, 40, 147], WD, 0.4, 0.14); soft7([44, 147, 45, 142, 53, 142, 54, 147], WD, 0.45, 0.14);
    soft7([36, 72, 29, 78, 28, 94, 25, 120, 33, 124, 42, 121, 50, 125, 59, 120, 55, 94, 54, 78, 47, 72], CO, 0.86, 0.24, hem(78, 0.55)); limb(32, 78, 5.4, 28, 60, 4.4, CO, 0.66, 0.24); limb(28, 60, 4.2, 31, 45, 3, CO, 0.7, 0.28); limb(51, 78, 5.4, 57, 60, 4.4, CO, 0.92, 0.34); limb(57, 60, 4.2, 58, 44, 3, CO, 0.95, 0.36); oval(31, 41, 2.4, 3, SK, 0.8, 0.5); oval(58, 40, 2.4, 3, SK, 0.95, 0.5);
    soft7([38, 66, 46, 66, 47, 74, 37, 74], SK, 0.7, 0.4); soft7([34, 60, 33, 52, 38, 46, 45, 46, 50, 52, 49, 60, 46, 67, 37, 67], HA, 0.95, 0.3, function (x, y, v) { return v + 0.06 * sin(x * 1.1); });
    soft7([31, 74, 35, 69, 42, 71, 49, 69, 53, 74, 50, 86, 42, 95, 34, 86], CO, 0.95, 0.34); soft7([36, 73, 42, 75, 48, 73, 46, 82, 42, 87, 38, 82], CO, 0.4, 0.22); wire([33, 73, 42, 76, 51, 73], CO, 1, 1);
    }
    fill([4, 134, 24, 134, 21, 146, 7, 146], WD, 0.75, 0.4, function (x, y, v) { return v - ((x + y) % 4 < 1 ? 0.12 : 0); }); soft7([5, 134, 9, 129, 15, 131, 20, 128, 24, 134], LI, 0.95, 0.6);
    return B;
  }
  // ---- a chair by the window, and nobody in it
  function empty() {
    var w = 88, HY = 114; LX = -0.86; LY = -0.5; open(w); shell(HY, 24, 0.7, 0.44);
    all(function (x, y, v) { return v * (0.42 + 0.64 * exp(-((x - 24) * (x - 24) / 1500 + (y - 62) * (y - 62) / 2400)) - 0.16 * smooth(36, 0, y)); }, 0, 0, w, HY);
    pane7(8, 18, 32, 58, 2, 3, function (x, y) { return y > 60 + 2 * sin(x * 0.3) ? 0.6 : 0.95; }); shade([56, 44, 80, 52, 80, 92, 56, 84], 1.34); shade([67, 44, 69, 45, 69, 90, 67, 90], 0.75); shade([56, 64, 80, 72, 80, 74, 56, 66], 0.75);
    cup(30, 78, 1.1); wire([30, 71, 32, 66, 29, 61], LI, 1, 1);
    fill([14, 118, 50, 118, 84, 152, 34, 152], WD, 0.8, 0.8, function (x, y) { return B.V[y * B.w + x] * 1.5; }); shade([44, 140, 62, 134, 82, 142, 80, 152, 52, 152], 0.6, 1);
    // the chair, larger than life, and your cloak over its back
    limb(42, 128, 2, 42, 149, 1.8, WD, 0.7, 0.2); limb(66, 124, 2, 68, 146, 1.8, WD, 0.5, 0.16); fill([38, 118, 60, 114, 70, 120, 46, 126], WD, 0.95, 0.75); fill([38, 118, 46, 126, 46, 130, 38, 121], WD, 0.7, 0.7); fill([46, 126, 70, 120, 70, 124, 46, 130], WD, 0.42, 0.42); limb(47, 126, 2.2, 47, 151, 2, WD, 0.7, 0.2);
    limb(61, 116, 2, 63, 70, 2, WD, 0.7, 0.24); limb(71, 122, 2.2, 74, 74, 2, WD, 0.6, 0.2); limb(70, 122, 2.2, 71, 151, 2, WD, 0.5, 0.16);
    limb(62, 74, 1.6, 75, 78, 1.6, WD, 0.8, 0.4); limb(62, 88, 1.4, 74, 92, 1.4, WD, 0.7, 0.3);
    fill(curve([61, 73, 66, 70, 76, 74, 79, 80, 81, 104, 80, 126, 74, 122, 69, 130, 64, 118, 65, 98, 60, 84]), CO, 0.86, 0.2, hem(74, 0.7)); wire([61, 76, 65, 90, 66, 104, 64, 119], CO, 1, 1); wire([64, 72, 70, 74, 77, 77], CO, 1, 1); soft7([70, 72, 79, 75, 84, 86, 82, 98, 75, 100, 71, 90], CO, 0.6, 0.18, hem(70, 0.9)); wire([72, 90, 76, 97, 81, 94], CO, 0.8, 1);
    all(function (x, y, v) { return v * (1 - 0.3 * smooth(134, 152, y)); }); return B;
  }
  var LIFE = [empty, old, supper, asleep, scarf, washing];
  function low(b, i) { all(function (x, y, v) { return v * (1 - (i === 2 ? 0.1 : 0.5) * smooth(76, 140, y)); }); return b; }      // the dark of the hall lies on the lower half of the glass: the fight is in front of it
  function atGlass(i, part) {                                                // and then they have noticed
    if (!part) { LIFE[i](0); return; }
    if (i === 0) visitor(37, 37, 0.9, { age: 2, look: 1 }, part);
    else if (i === 1) visitor(50, 41, 0.86, { age: 3, cup: 1, look: 1, hy: 46 }, part);
    else if (i === 2) visitor(48, 37, 1, { age: 1, plate: 1, look: 1 }, part);
    else if (i === 3) visitor(37, 39, 0.88, { age: 2, cat: 1, look: 0.8, hy: 43 }, part);
    else if (i === 4) visitor(42, 36, 0.86, { age: 1, child: 1, hy: 42 }, part);
    else visitor(51, 38, 0.88, { age: 1, look: -0.8 }, part);
  }

  // ------------------------------------------------------------------------------------------------ the hall
  var ROOM = [{ x: 279, w: 22, y: -120 }, { x: -11, w: 22, y: -121 }, { x: 78, w: 27, y: -126 }, { x: 141, w: 22, y: -119 }, { x: 227, w: 22, y: -122 }, { x: -64, w: 22, y: -119 }], DARK = [31, 184], DW = 11, DT = -113, DH = 128, RS = 0.62;      // y: top of the glass
  // which mirror moves on, blow by blow: first they come to the glass one after another, then the curtains, and the great one last
  var ORDER = [3, 1, 4, 0, 5, 2, 3, 1, 4, 0, 5, 2], LAST = 0.88;
  function wall(part) {                                                // smooth dark boards, a skirting, and plain frames
    var x0 = -94, y0 = -152, w = 736, h = 260, W = A.wall || (A.wall = { x: x0, y: y0, w: w / 2, h: h / 2, cv: canvas(w, h) }), pw = w / 8;
    W.cv.getContext('2d').drawImage(sheet(pw, h, function (X, Y) {
      X += part * pw; var x = X / 2 + x0 + 0.25, y = Y / 2 + y0 + 0.25, i, d = 99, sh = 99, rope = 0, T = 0, e, n = nz(X * 0.8, Y * 0.35), u; pl = C.wall;
      pv = 0.2 + (n - 0.5) * 0.07 + 0.1 * smooth(-60, -132, y) - 0.1 * smooth(-60, -26, y);
      if (y > -26) { pv = y < -25.4 ? 0.36 : 0.09; } else if (y < -146) { pv = y > -147 ? 0.08 : y > -148 ? 0.42 : 0.2; }
      function f(c, w, t, h) { var o = y - t + 16 - abs(x - c) * 14 / (w * 0.7); if (y < t - 1 && y > t - 16.5 && abs(o) < 14 / (w * 0.7) * 0.4) rope = 1; if (abs(x - c - 0.25) < 0.5 && abs(y - t + 16) < 0.5) rope = 2; var a = abs(x - c) - w, b = max(t - y, y - t - h); e = max(a, b); if (e < d) { d = e; u = x - c; T = t; } var q = max(abs(x - c - 1) - w, max(t + 3 - y, y - t - h - 5)); if (q < sh) sh = q; }
      for (i = 0; i < 6; i++) f(ROOM[i].x, ROOM[i].w, ROOM[i].y, RH / 2); for (i = 0; i < DARK.length; i++) f(DARK[i], DW, DT, DH / 2);
      if (d < 0) { pl = C.black; pv = 0; } else if (d < 2) { pl = C.edge; pv = d < 0.5 ? 0.42 : d < 1.5 ? 0.16 : 0.06; if (d >= 1.5 && (y < T - 1.4 || u < 0)) pv = 0.5; }
      else if (y < -26) { pv *= 0.3 + 0.7 * smooth(1, 7, sh); if (rope) { pl = C.edge; pv = rope > 1 ? 0.75 : 0.36; } }
    }), part * pw, 0);
  }
  function dark() {                                                    // glass that has nobody's room behind it
    A.dk = sheet(DW * 4, DH, function (X, Y) { var f = (X * 0.9 + Y * 0.5) % 90; pl = C.wall; pv = 0.24 - 0.1 * Y / DH + (nz(X, Y * 0.5) - 0.5) * 0.05; if (f > 30 && f < 41 || f > 44 && f < 47) pv += 0.1; if (X === 0 || Y === 0) { pl = C.edge; pv = 0.8; } });
    A.dg = sheet(DW * 4, DH, function (X, Y) { var f = (X * 0.9 + Y * 0.5) % 90; pl = C.edge; pv = 0.7; pa = f > 30 && f < 41 ? 0.13 : f > 44 && f < 47 ? 0.2 : 0; if (X < 1 || Y < 1) pa = 0.7; });
  }
  function glassOf(w) {                                                // what lies on a warm mirror: its cut edge, and one breath of the hall
    return sheet(w, RH, function (X, Y) { var f = X * 0.8 + Y * 0.5, a = min(X, Y); pl = C.edge; pv = 0.95; pa = 0; if (a < 1) pa = 0.75; else if (min(w - 1 - X, RH - 1 - Y) < 1) { pv = 0.2; pa = 0.6; } else if (a < 3) pa = 0.12; else if (f > w * 0.42 && f < w * 0.58 || f > w * 0.62 && f < w * 0.66) pa = 0.07; });
  }
  function floorL() {                                                  // large slabs of wet marble
    var y0 = -23, y1 = 46, m = 14 + M.ceil(152 * (1 + y1 / EYE)), w = (180 + 2 * m) * 2, h = (y1 - y0) * 2, n = 3; if (!A.fl) A.fl = { x: -m, y: y0, w: w / 2, h: h / 2, cv: canvas(w, h) };
    return function (part) {
      var pw = M.ceil(w / n); A.fl.cv.getContext('2d').drawImage(sheet(pw, h, function (X, Y) {
        X += part * pw; var y = (Y + 0.5) / 2 + y0, s = 1 + y / EYE, u = (X / 2 - m - 90) / s, v = EYE / s, b = v / 17 + 0.1, j = floor(b), a = u / 38 + 40.5 + (j & 1) * 0.5, i = floor(a), r = rnd(i, j, 31), q = nz(u * 2.2 + r * 200, v * 2.2 + r * 90), v2 = nz(u * 1.3 + r * 90 + q * 30, v * 1.8 + r * 160), e = min(a - i, 1 - a + i) * 38, d = min(b - j, 1 - b + j) * 17;
        pl = C.marb; pv = 0.27 + (r - 0.5) * 0.07 + (q - 0.5) * 0.12; pa = 0.52; if (abs(v2 - 0.5) < 0.012) { pv += 0.16; pa = 0.62; }
        if (e < 0.32 / s || d < 0.36 / s / s) { pv = 0.03; pa = 0.85; } else if (d < 0.85 / s / s && b - j > 0.5) pv += 0.16;
        u = smooth(8, 46, y); pv *= 1 - 0.6 * u; pa += (1 - pa) * u * 0.5; pa = min(1, pa + 0.4 * smooth(-19, -23, y));
      }), part * pw, 0);
    };
  }
  // The daylight on the floor: straight strips that fall out of a mirror towards us. kind 0 the glass, 1 with somebody in it, 2 a slit, 3 the open door
  var LH = 66;
  function strip(hw, kind) {
    var W = M.ceil(hw * 3.2) + 6, o = { w: W, cv: null }; o.cv = sheet(W * 2, LH * 2, function (X, Y) {
      var y = Y / 2 + WY + 0.25, s = (1 + y / EYE) / WP, x = (X / 2 + 0.25 - W / 2) / s, a = abs(x) / hw, f = (y - WY) / LH, g, z = 26 * (1 + f), t = Y / 2; pl = C.lay; pa = 0;
      if (kind === 2) { g = abs(x + 0.4) - 0.7 - f * 0.7; if (g < 0) { pv = 0.9; pa = 0.95 * (1 - smooth(0.2, 1, f)); } else if (g < 3) { pv = 0.6; pa = 0.2 * (1 - g / 3) * (1 - f); } return; }
      if (a > 1) { if (a < 1.12) { pv = 0.5; pa = 0.12 * (1 - f); } return; }
      pv = 0.6; pa = (kind === 3 ? 0.7 : 0.66) * M.pow(1 - f, 0.8); if (a > 0.95) pa *= 0.6;
      if (kind === 3) { if (x > 2 && x < hw * 0.68) { pv = 0.9; pa = 0.95 * (1 - f); } }
      if (kind === 1) { g = t < 40 ? 10.6 + 0.5 * sin(t * 0.3) : 0; if (t > 34) { a = (t - 44) / 11; g = max(t < 40 ? 10.6 - (t - 34) * 0.9 : 0, a * a < 1 ? 5.6 * sqrt(1 - a * a) : 0); } if (abs(x + 1) < g) { pa *= 0.16; } }      // his shadow comes out to us
      pa = M.round(pa * 9) / 9;
    }); return o;
  }
  function blob(w, h, l, v, pw) { return soft(w * 2, h * 2, 1, function (x, y) { var a = x / w - 1, b = y / h - 1, d = sqrt(a * a + b * b); pl = l; pv = v; pa = d < 1 ? M.pow(1 - d, pw) : 0; }); }
  function near() { var l = Z.lay(0, -140, 46, 0, 30); Z.each(l, function (x) { return x > 27 ? undefined : x > 25 ? Q.steel[1] : x > 18 ? Q.patina[0] : Q.night[0]; }); A.edge = Z.done(l, 4).cv; }      // the edge of a mirror that is close to us

  // rooms: PIC[i][0] the life, [1] at the glass, [2] afterwards
  var PIC = [], FL = null, steps = [
    function () { A = { n: 0, t: -9, k: 0, lk: 0, lb: 0, cx: 0, S: [0, 0, 0, 0, 0, 0] }; PIC = [[], [], [], [], [], []]; NT = noise(); }, ramps,
    function () { wall(0); }, function () { wall(1); }, function () { wall(2); }, function () { wall(3); }, function () { wall(4); }, function () { wall(5); }, function () { wall(6); }, function () { wall(7); },
    function () { FL = floorL(); FL(0); }, function () { FL(1); }, function () { FL(2); }
  ];
  function add(i, j) {
    if (!j) steps.push(function () { PIC[i][0] = bake(low(LIFE[i](1), i)); B = null; });
    else steps.push(function () { atGlass(i, 0); }, function () { atGlass(i, 1); }, function () { atGlass(i, 2); PIC[i][1] = bake(B); B = null; });
  }
  for (var i0 = 0; i0 < 6; i0++) { add(i0, 0); add(i0, 1); }
  steps.push(
    function () { PIC[2][2] = bake(supper(2)); B = null; }, function () { var c = curtain(88), i; for (i = 0; i < 6; i++) if (i !== 2) PIC[i][2] = c; A.g0 = glassOf(88); A.g1 = glassOf(108); B = null; },
    function () { A.st = [strip(22, 0), strip(22, 1), strip(22, 2)]; }, function () { A.sg = [strip(27, 0), strip(27, 1), strip(27, 3)]; },
    function () { outside(); A.t1 = bake(B); A.t2 = bake(outside2(0)); A.t3 = bake(outside2(1)); A.sh = blob(30, 6, C.black, 0, 0.8); B = null; },
    function () { near(); }, function () { dark(); A.rc = canvas(180, 70); A.rg = A.rc.getContext('2d'); A.glow = blob(60, 60, C.warm, 0.9, 1.8); }
  );
  function build() { for (var i = 0; i < steps.length; i++) steps[i](); }

  // ------------------------------------------------------------------------------------------------ a frame
  // The pictures change only where a frame was not shown (an impact drawing, a cut) or on a mirror that is out of sight.
  function turn(t, cx, k) {
    var w = min(ORDER.length, floor(min(k, LAST) / LAST * ORDER.length + 0.001)), dt = t - A.t, i, x;
    if (dt < 0 || dt > 0.5 || w < A.n || w - A.n > 4 || A.lk - A.lb > 1 || abs(cx - A.cx) > 7) A.n = w;
    else while (A.n < w) { i = ORDER[A.n]; x = ROOM[i].x - cx * WP; if (x > -ROOM[i].w && x < 180 + ROOM[i].w) break; A.n++; }
    for (i = 0; i < 6; i++) A.S[i] = 0; for (i = 0; i < A.n; i++) A.S[ORDER[i]]++;
    A.t = t; A.lb = A.lk; A.cx = cx;
  }
  var PO = { i: 0, x: 0, y: 0, w: 0, h: 0, wx: 0, floorY: 0 };
  function late(g, x, w, y, h, cx, fy, o, al) {                              // the hall as this glass has it: a beat late
    if (!o.reflect) return;
    g.save(); g.beginPath(); g.rect(x - w, y, w * 2, h); g.clip(); g.translate(x, y + h - 5); g.scale(RS, RS);
    PO.x = -w / RS; PO.w = w * 2 / RS; PO.h = h / RS; PO.y = 5 / RS - PO.h; PO.wx = 90 + cx + (x - 90) * 0.5; g.globalAlpha = al; o.reflect(g, PO); g.restore(); g.globalAlpha = 1;
  }
  function back(g, t, cx, fy, o) {
    var k = cl(o.k || 0), i, x, y, q, s, w, bot = (o.bottom || fy + 44) - fy; turn(t, cx, k); g.imageSmoothingEnabled = false;
    q = A.wall; g.drawImage(q.cv, half(q.x - cx * WP), fy + q.y, q.w, q.h); if (fy > 152) g.drawImage(q.cv, 0, 0, q.w * 2, 1, half(q.x - cx * WP), 0, q.w, fy - 152);
    for (i = 0; i < 6; i++) {
      w = ROOM[i].w; x = half(ROOM[i].x - cx * WP); if (x < -w || x > 180 + w) continue; s = min(2, A.S[i]);
      y = fy + ROOM[i].y; g.drawImage(PIC[i][s], x - w, y, w * 2, RH / 2); if (s === 2 && i !== 2) late(g, x, w, y, RH / 2, cx, fy, o, 0.7); g.drawImage(i === 2 ? A.g1 : A.g0, x - w, y, w * 2, RH / 2);
    }
    for (i = 0; i < DARK.length; i++) { x = half(DARK[i] - cx * WP); if (x < -DW || x > 180 + DW) continue; y = fy + DT; g.drawImage(A.dk, x - DW, y, DW * 2, DH / 2); late(g, x, DW, y, DH / 2, cx, fy, o, 0.92); g.drawImage(A.dg, x - DW, y, DW * 2, DH / 2); }
    under(g, t, cx, fy, bot);
    if (A.S[2] < 2) {                                                  // your place: laid while he lays the table; when he has seen you only the chair is left; then not even that
      x = half(ROOM[2].x - cx * WP); if (x > -50 && x < 230) {
        s = (x - 90) * 0.2; g.globalAlpha = 0.7; g.drawImage(A.sh, x + 3 + s - 34, fy - 18, 68, 12); g.globalAlpha = 1;
        if (!A.S[2]) { g.save(); g.transform(1, 0, s / 10, 1, x - 30, fy - 51); g.drawImage(A.t1, 0, 0, 120, 20, 0, 0, 60, 10); g.restore(); g.drawImage(A.t2, half(x + s - 30), fy - 51, 60, 76); } else g.drawImage(A.t3, half(x + s - 30), fy - 51, 60, 76);
      }
    }
  }
  function under(g, t, cx, fy, bot) {                                  // the floor: the picture above, upside down, seen through stone, and the light that lies on it
    var r = A.rg, wy = fy + WY, i, q, H = 70, n, h, s, x; r.setTransform(1, 0, 0, 1, 0, 0); r.globalAlpha = 1; r.imageSmoothingEnabled = true;
    g.fillStyle = hex[Q.night[0]]; g.fillRect(0, wy, 180, bot - WY); r.drawImage(g.canvas, 0, (wy - H) * 2, 360, H * 2, 0, 0, 180, H); g.imageSmoothingEnabled = true; g.globalAlpha = 0.85;
    g.save(); g.translate(0, wy); g.scale(1, -1); for (i = 0; i < 17; i++) { h = 4; n = i * h; q = sin(i * 1.9 + t * 0.7) * 0.05 * i; g.drawImage(A.rc, 0, H - n - h, 180, h, q, -n - h - 0.25, 180, h + 0.25); } g.restore(); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
    q = A.fl; g.save(); g.transform(1, 0, -cx / EYE, 1, 0, 0); n = -cx * (1 - fy / EYE); g.drawImage(q.cv, q.x + n, fy + q.y, q.w, q.h); g.restore();
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < 6; i++) {
      x = ROOM[i].x - cx * WP; if (x < -60 || x > 240) continue; s = min(2, A.S[i]); q = (i === 2 ? A.sg : A.st)[s]; h = (x - 90) / WP / EYE;
      g.save(); g.transform(1, 0, h, 1, half(90 + (x - 90) / WP) - h * fy, 0); g.globalAlpha = s === 2 ? 0.8 : 0.74; g.drawImage(q.cv, -q.w / 2, fy + WY, q.w, LH); g.restore();
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  function front(g, t, cx, fy) {
    var i, x, y, d, u, a, b; g.imageSmoothingEnabled = false;
    for (i = 0; i < 26; i++) {                                         // dust: cold, and gold where it drifts through the light of a room
      d = 0.6 + (i % 5) * 0.12; u = (i * 0.618 + t * 0.01 * (1 + i % 3)) % 1; x = ((i * 47.3 - cx * d + sin(t * 0.23 + i) * 5) % 200 + 200) % 200 - 10; y = fy + 18 - ((u * 140 + i * 13) % 140); b = abs(x - (78 - cx * WP)) < 27 && y > fy - 108; a = 0.5 + 0.5 * sin(t * (0.5 + (i % 4) * 0.2) + i * 2.4);
      g.globalAlpha = b ? 0.25 + 0.55 * a : 0.12 + 0.2 * a; g.fillStyle = hex[b ? Q.gold[5] : Q.patina[3]]; g.fillRect(half(x), half(y), 0.5, 0.5);
    }
    g.globalAlpha = 1; g.imageSmoothingEnabled = true;
    x = min(0, -9 - cx * 0.14); if (x > -30) g.drawImage(A.edge, x, fy - 152, 30, 186);
    x = min(0, -11 + cx * 0.14); if (x > -30) { g.save(); g.translate(180 - x, 0); g.scale(-1, 1); g.drawImage(A.edge, 0, fy - 150, 30, 186); g.restore(); }
    g.imageSmoothingEnabled = false;
  }

  R.Art.PLACE7[7] = { build: build, back: back, front: front, steps: steps };
  var KEY = [0.7, 0.92, 0.88], DAWN = [1, 0.72, 0.38];
  function set3(a, x, y, z) { a[0] = x; a[1] = y; a[2] = z; }
  R.Art.LOOK7[7] = function (q, t, cx, fy, o) {
    var f = o && o.flash || 0, i, x, s; if (A) A.lk++;
    set3(q.amb, 1.02 + f * 0.4, 0.98 + f * 0.4, 0.94 + f * 0.4); set3(q.body, 0.7, 0.75, 0.76); set3(q.sky, 0.3, 0.42, 0.4);
    R.Lens7.light(90, fy - 168, 110, 0.5, KEY, true);                 // cold, from high up: all that the two of them get
    if (A) for (i = 0; i < 6; i++) { x = ROOM[i].x - cx * WP; if (x < -20 || x > 200) continue; s = A.S[i]; R.Lens7.light(90 + (x - 90) / WP, fy + 24, i === 2 ? 48 : 38, s < 2 ? 0.35 : i === 2 ? 0.5 : 0.1, DAWN); }      // the day on the floor; it stops at the knee
    q.ray = null; q.knee = 0.74; q.bloom = 0.62; q.wide = 0.42; q.fog = 0.1; set3(q.fogC, 0.12, 0.2, 0.19); q.fogY = fy - 20; q.fogH = 18; q.fogV = 2.4; set3(q.lift, 0.002, 0.01, 0.01); q.con = 1.16; q.vig = 0.62; q.grain = 0.014;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
