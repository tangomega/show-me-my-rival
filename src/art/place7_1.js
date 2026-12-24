// SHOW ME MY RIVAL - the seventh fight, place 1: THE ALTAR (ART7.md). The service is for you.
//
// A window without a wall stands in the middle of a congregation that has no end: eight rows of seated backs, every one of
// them the player's own hood, the last ones a scalloped line, and then only dark. One aisle seat is empty, and lit. As k goes
// up they have turned round, those about the seat first; in a turned hood there is no face but the same dark nave with its one
// small window. Nobody is ever seen turning.
//
// On a tall screen: the vault over them is no vault. All of it, window, rows and dark, stands in the opening of a hood, and that
// one sits in a row of others, each as large, which turn round like the small ones; and in each a service is held.
//
// Drawn by "The classic pixel" (ART7.md): flat tones, hard edges, nothing thinner than one unit. A thing at distance z has the
// size and the parallax s = 1 / z. The rows are chosen so that a seat is a whole number of units wide: 20, 16, 13, 10, 8, 6, 5, 4.
// The four near rows are one shape, cut at four sizes; the four far ones are set pixel by pixel below.
//   crowd  one picture a row: the row as it is now, and the next state, made ready while nothing happens
//   near   backs of the row behind you: flat and dark, under the feet
(function (R) {
  'use strict';
  var M = Math, abs = M.abs, sqrt = M.sqrt, min = M.min, max = M.max, floor = M.floor, round = M.round;
  var Z = R.Art.paint7, Q = R.Pal.R7, N = Q.night, S = Q.steel, G = Q.gold, C = Q.cloth, W = Q.wood, mix = Z.mix, rnd = Z.rnd, EYE = 52;
  var A = null, VX = 90, VY = -120, TALL = 173, HIGH = 44.4;             // the vanishing point; the eye over the nave's floor; a seated figure
  var WIDE = [20, 16, 13, 10, 8, 6, 5, 4], ROWS = 8, STEP = 34, AISLE = 16, SEATROW = 0, GATE = 5;      // GATE: the window stands before this row
  var ROSEP = 0.2, RY = -112, RR = 31;

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // ------------------------------------------------------------------------------------------------ the rose: eight petals about an eye, five colours
  function roseAt(x, y) {                                               // whole units from the middle; one eighth is worked out, the rest is its mirror
    var t, r, u, v, w; x = abs(x); y = abs(y); if (x > y) { t = x; x = y; y = t; } r = sqrt(x * x + y * y);
    if (r > 31.4) return 0;
    if (r > 30.3) return N[3]; if (r > 28.4) return S[2]; if (r > 27.2) return N[0];
    if (r < 2.4) return G[5]; if (r < 5.3) return G[4]; if (r < 6.6) return N[0];
    if (x > y * 0.4142) { u = (x + y) * 0.7071; v = (y - x) * 0.7071; t = 1; } else { u = y; v = x; t = 0; }        // a petal along the slant, or along the upright
    w = u < 20 ? (u - 2.6) * 0.392 : sqrt(max(0, 1 - (u - 20) * (u - 20) / 46)) * 6.82;
    if (u > 8 && v < w) { if (v > w - 2 || u > 24.8) return t ? N[4] : C[2]; if (u < 15.5 - v * 0.5) return t ? S[5] : C[4]; return t ? N[5] : C[3]; }
    x = r * M.sin(M.PI / 8 - M.atan2(x, y)); y = r * M.cos(M.PI / 8 - M.atan2(sqrt(max(0, r * r - y * y)), y)) - 24.2; if (sqrt(x * x + y * y) < 1.9) return G[4];
    return N[0];
  }
  function* rose() {
    var n = 63, im = R.Pix.make(n * 2, n * 2), x, y, c;
    for (y = 0; y < n; y++) { if (y % 8 === 7) yield; for (x = 0; x < n; x++) { c = roseAt(x - 31, y - 31); if (c) block(im, x, y, c); } }
    return { p: ROSEP, ox: (VX - 31) * 2, oy: (RY - 31) * 2, w: n * 2, h: n * 2, cv: R.Pix.toCanvas(im) };
  }
  function block(im, x, y, c) { var i = (y * im.w + x) * 2; im.d[i] = im.d[i + 1] = im.d[i + im.w] = im.d[i + im.w + 1] = c; }       // one unit = 2 x 2 fine pixels

  // ------------------------------------------------------------------------------------------------ the congregation
  // One figure for all of them, but for a few in the near rows who sit in their own way (ODD). Half its width at a height, both in units of the nave.
  var HW = [44.4, 0.4, 43.4, 2, 41.8, 4, 39.4, 6.2, 36.4, 7.9, 33, 8.9, 30, 8.8, 27.6, 7.6, 26.2, 7, 25, 8.2, 23.4, 11.4, 21, 14, 17.6, 15.6, 13, 16.2, 0, 16.2];
  function halfw(h) { var i; if (h >= HW[0]) return 0; for (i = 2; i < HW.length; i += 2) if (h >= HW[i]) return mix(HW[i + 1], HW[i - 1], (h - HW[i]) / (HW[i - 2] - HW[i])); return 16.2; }
  // dark, middle, light: dark by us, bluer to where the window stands, and past it into the dark again
  var FAR = [[N[1], N[2], N[3]], [N[1], N[2], N[3]], [N[1], N[2], N[3]], [N[1], N[2], N[4]], [N[2], N[3], N[4]], [N[2], N[3], N[4]], [N[1], N[2], N[3]], [N[0], N[1], N[2]]];
  function mouth(h) { var y = h - 33; return y > 0 ? 6 * sqrt(max(0, 1 - M.pow(y / 7.6, 1.7))) : 6 * sqrt(max(0, 1 - y * y / 52)); }     // the opening of a hood, pointed above
  function figure(u, h, one, r, turned) {                               // one = a unit of the picture, in units of the nave
    var a = abs(u), w = halfw(h), d;
    if (a > w) return 0;
    if (turned) { d = mouth(h); if (a < d) return N[0]; }
    if (h > 18 && (halfw(h + one) < a)) return r[2];                     // light from above, on every upper edge
    if (turned && d > 0 && a < d + one && h > 27) return r[2];
    if (h > 24.4 && h < 24.4 + max(one, 2.2)) return r[0];              // the shade under the hood
    if (h > 24.4) return u > (one > 2.4 ? 3 : 1.5 + (h - 24) * 0.17) ? r[0] : r[1];      // one long fold from the point of it down the back
    return u > 5 + (24 - h) * 0.45 ? r[0] : r[1];
  }
  // Set by hand: 1 bent over, 2 taller, 3 leans to the one beside him, 4 not there. [row, seat from the aisle, which]
  var ODD = [[0, 1, 1], [0, -4, 2], [1, 2, 3], [1, -4, 1], [1, -2, 2], [2, 3, 2], [2, -5, 4], [2, -2, 3], [3, 4, 1], [3, -4, 3]], KINDS = 4;
  function odd(i, k) { for (var n = 0; n < ODD.length; n++) if (ODD[n][0] === i && ODD[n][1] === k) return ODD[n][2]; return 0; }
  function posed(v, u, h, one, r, turned) {
    if (v === 1 && h > 20) return figure(u + (h - 20) * 0.16, h < 24 ? 20 + (h - 20) * 0.6 : h + 6, one, r, turned);
    if (v === 2 && h > 18) return figure(u, h < 24 ? 18 : h - 6, one, r, turned);
    if (v === 3 && h > 10) return figure(u + (h - 10) * 0.2, h + (h > 26 ? 2 : 0), one, r, turned);
    return figure(u, h, one, r, turned);
  }
  var WHEEL = ['..b..', '.b.b.', 'b.g.b', '.b.b.', '..b..'], CROSS = ['.w.', 'wbw', '.w.'];        // this place, in a hood
  var WHEEL2 = ['...rrr...', '.bb.r.bb.', '.bb...bb.', 'r...g...r', 'rr.ggg.rr', 'r...g...r', '.bb...bb.', '.bb.r.bb.', '...rrr...'];
  // the far rows, [as they sat, as they sit]: d dark, m middle, l light, k the dark in the hood, w the window in it
  var FAROFF = {
    4: [['...l...', '..lml..', '.lmmdl.', '.mmmdd.', '.mmmdd.', '..ddd..', '.lmmml.', 'lmmmmdl', 'mmmmmdd', 'mmmmmdd', 'mmmmmdd'], ['...l...', '..lkl..', '.lkkkl.', '.mkwkm.', '.mkkkm.', '..dkd..', '.lmmml.', 'lmmmmdl', 'mmmmmdd', 'mmmmmdd', 'mmmmmdd']],
    5: [['..m..', '.mmm.', '.mmd.', '.mmd.', 'mmmmd', 'mmmmd', 'mmmmd', 'mmmmd'], ['..m..', '.mkm.', '.kwk.', '.mkd.', 'mmmmd', 'mmmmd', 'mmmmd', 'mmmmd']],
    6: [['.mm..', 'mmmm.', 'mmmm.', 'mmmmm', 'mmmmm', 'mmmmm'], ['.mm..', 'mkkm.', 'mkkm.', 'mmmmm', 'mmmmm', 'mmmmm']],
    7: [['.mm.', 'mmmm', 'mmmm', 'mmmm', 'mmmm', 'mmmm'], ['.mm.', 'mddm', 'mmmm', 'mmmm', 'mmmm', 'mmmm']]
  };
  var ROW = [], NOW = -1, READY = -1, AT = 0;                             // the state shown, the state made ready and how many rows of it
  // From which step on does this one look at us? Those about the empty seat first, and from there it spreads; at 8 all of them.
  var RING = [0, 2.2, 3.4, 5.2, 6.6, 8.6, 11, 15];
  function since(i, j) { var a = j + 1, b = (i - SEATROW) * 1.5, d = sqrt(a * a * 1.1 + b * b * 0.8) + (rnd(i, j, 417) - 0.5) * 0.9, n; for (n = 1; n < 8; n++) if (d < RING[n]) return n; return 8; }
  function stamp(im, q, X, Y, r) { var x, y, c; for (y = 0; y < q.length; y++) for (x = 0; x < q[y].length; x++) { c = q[y][x]; c = c === 'b' ? S[4] : c === 'g' ? G[4] : c === 'r' ? C[3] : c === 'l' ? r[2] : c === 'm' ? r[1] : c === 'd' ? r[0] : c === 'k' ? N[0] : c === 'w' ? N[5] : 0; if (c) { im.d[(Y + y * 2) * im.w + X + x * 2] = im.d[(Y + y * 2) * im.w + X + x * 2 + 1] = im.d[(Y + y * 2 + 1) * im.w + X + x * 2] = im.d[(Y + y * 2 + 1) * im.w + X + x * 2 + 1] = c; } } }
  function* row(i) {
    var wd = WIDE[i], s = wd / STEP, one = 1 / s, r = FAR[i], base = round(VY + TALL * s), top = base - (i > 3 ? FAROFF[i][0].length : M.ceil((HIGH + 6) * s)), h = (base - top) * 2, sw = (i > 3 ? FAROFF[i][0][0].length : wd + 1) * 2, sp, k, x, y, c, u, v, half, q, n, o, a, z, vn = i > 3 ? 1 : KINDS;
    sp = R.Pix.make(sw * 2 * vn, h);
    for (z = 0; z < vn; z++) for (k = 0; k < 2; k++) {
      if (i > 3) { stamp(sp, FAROFF[i][k], k * sw, 0, r); continue; }
      o = (z * 2 + k) * sw; for (y = 0; y < h; y++) { if (y % 32 === 31) yield; for (x = 0; x < sw; x++) { c = posed(z, (x + 0.5 - sw / 2) / 2 / s, (h - y - 0.5) / 2 / s, one, r, k); if (c) sp.d[y * sp.w + o + x] = c; } }
      if (k) { q = i < 2 ? WHEEL : CROSS; stamp(sp, q, o + (sw >> 1) - q.length - 2 * round([0, 1.6, 0, 4.4][z] * s), h - 2 * round((33.2 + [0, -6, 6, -2][z]) * s) - q.length, r); }
    }
    half = M.ceil((94 + 150 * s) / wd) * wd + wd; q = { s: s, w: half * 4, h: h, top: top, sw: sw, sp: R.Pix.toCanvas(sp), cv: [], g: [], at: [], n: [], v: [] }; o = half * 2; a = round(AISLE * s);
    if (i < 4) {                                                        // the bench: one dark board, its upper edge lit; at the aisle it ends in a post
      c = R.Pix.make(q.w, h);
      for (y = 0; y < h; y++) { if (y % 8 === 0) yield; for (x = 0; x < q.w; x++) {
        u = floor(abs(x - o + 0.5) / 2) - a; v = floor((h - y - 0.5) / 2); n = round(15 * s); if (u < 0) continue;
        k = i < 2 ? 3 : 2; if (u < k ? v > n + 2 : v > n) continue;
        c.d[y * q.w + x] = u < k ? (v === n + 2 ? r[2] : r[1]) : v === n ? r[2] : N[0];
        if (i === SEATROW && x < o && u >= k + 1 && u < wd - 1) c.d[y * q.w + x] = v === n ? S[4] : v > n - 3 ? N[5] : N[4];       // the light on the empty place
      } }
      yield;
      q.pew = R.Pix.toCanvas(c);
    }
    for (k = 0; k < 2; k++) { c = canvas(q.w, h); q.cv.push(c); q.g.push(c.getContext('2d')); }
    n = floor((half - a) / wd) + 1;
    for (k = -n; k < n; k++) { if (i === SEATROW && k === -1) continue; z = i > 3 ? 0 : odd(i, k); if (z === 4) continue; x = k < 0 ? o - a * 2 + k * wd * 2 : o + a * 2 + k * wd * 2; q.at.push(x + wd - (sw >> 1)); q.n.push(since(i, k)); q.v.push(z); }
    return q;
  }
  function seat(q, b, step) {                                             // put one row together in its canvas b
    var g = q.g[b], k; g.clearRect(0, 0, q.w, q.h);
    for (k = 0; k < q.at.length; k++) g.drawImage(q.sp, (q.v[k] * 2 + (q.n[k] <= step ? 1 : 0)) * q.sw, 0, q.sw, q.h, q.at[k], 0, q.sw, q.h);
    if (q.pew) g.drawImage(q.pew, 0, 0);
  }
  var FLIP = 0;
  function show(step) {                                                   // from now on it has always been so
    var i; if (READY !== step) { AT = 0; READY = step; } for (i = AT; i < ROWS; i++) seat(ROW[i], 1 - FLIP, step);
    FLIP = 1 - FLIP; NOW = step; READY = -1; AT = 0;
  }
  function ready() { if (NOW >= 8) return; if (READY < 0) { READY = NOW + 1; AT = 0; } if (AT < ROWS) seat(ROW[AT++], 1 - FLIP, READY); }

  // ------------------------------------------------------------------------------------------------ the runner and the boards
  function* aisle() {                                                    // the runner goes on, up the slope of the nave, to the light
    var y0 = VY + 38, l = { p: 0, ox: (VX - 24) * 2, oy: y0 * 2, w: 96, h: 140, img: R.Pix.make(96, 140) };
    yield* Z.run(l, function (X, Y) {
      var s = (floor(Y / 2) + 0.5 - VY) / TALL, a = abs(X + 0.5 - VX * 2) / 2, w = 12 * s; if (a > AISLE * s + 1) return;
      if (a > w) return s < 0.2 ? N[1] : N[2]; if (s > 0.25 && a > w - 1) return G[2]; return s < 0.3 ? C[1] : s < 0.47 ? C[2] : C[1];
    });
    return Z.done(l);
  }
  var LIP = -18;
  function* boards(y0, y1) {                                                   // few and large: five courses of slabs, those in the middle in the light
    var l = Z.floorLay(EYE, y0, y1);
    yield* Z.run(l, function (X, Y) {
      var y = floor(Y / 2), s = 1 + (y + 0.5) / EYE, u = (X / 2 - 90) / s, n = y < -10 ? 0 : y < 3 ? 1 : y < 22 ? 2 : y < 50 ? 3 : 4, w = 34, o = n & 1 ? 0.5 : 0, i = floor(u / w + o), a = (u / w + o - i) * w * s;
      if (y === LIP) return N[4]; if (y > 41 && y < 48) return y < 43 ? N[4] : N[1]; if (y < LIP + 3) return N[0];
      if (y === -10 || y === 3 || y === 22 || y === 50 || a < 1) return N[1];
      i = abs((i + 0.5 - o) * w); return i < 150 + (n === 1 ? 34 : 0) ? N[2] : N[1];
    });
    return Z.done(l);
  }
  function* runner() {
    var l = { p: 1, ox: 100, oy: LIP * 2, w: 160, h: 240, img: R.Pix.make(160, 240) };
    yield* Z.run(l, function (X, Y) {
      var y = floor(Y / 2), s = 1 + (y + 0.5) / EYE, a = abs(X + 0.5 - 180) / 2, w = 13 * s;
      if (a > w + 1) return; if (a > w) return N[0]; if (y === LIP) return C[3]; if (y < LIP + 3) return C[1]; if (y > 41 && y < 48) return y < 43 ? C[3] : a > w - 2 ? G[1] : C[1];
      if (a > w - 3 * s && a < w - 3 * s + (s > 1.2 ? 2 : 1)) return G[2]; return a > w - 3 * s ? C[1] : C[2];
    });
    return Z.done(l);
  }

  // ------------------------------------------------------------------------------------------------ light, candles, the row behind you
  function beam() {                                                     // two flat shapes, one in the other: from the window (top) to the empty seat, 60 x 54 units
    var c = canvas(120, 108), g = c.getContext('2d'), y, w; g.fillStyle = '#fff';
    for (y = 0; y < 54; y++) { w = 6 + floor(y / 13); g.globalAlpha = 0.55; g.fillRect((30 - w) * 2, y * 2, w * 4, 2); w -= 4; g.globalAlpha = 1; g.clearRect((30 - w) * 2, y * 2, w * 4, 2); g.fillRect((30 - w) * 2, y * 2, w * 4, 2); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgb(38,52,82)'; g.fillRect(0, 0, 120, 108); return c;
  }
  var FL = [['..o..', '..o..', '.oyo.', '.oyo.', '..y..'], ['.....', '..o..', '.oyo.', '.oyo.', '..y..'], ['.o...', '.oo..', '.oyo.', '.oyo.', '..y..'], ['...o.', '..oo.', '.oyo.', '.oyo.', '..y..']], FS = [['.o.', '.y.', '.y.'], ['...', '.o.', '.y.']];
  function flames() { var im = R.Pix.make(60, 10), k; function put(q, X) { q.forEach(function (s, y) { for (var x = 0; x < s.length; x++) if (s[x] !== '.') block(im, X + x, y, s[x] === 'o' ? G[3] : G[5]); }); } for (k = 0; k < 4; k++) put(FL[k], k * 5); put(FS[0], 20); put(FS[1], 23); return R.Pix.toCanvas(im); }
  function candle(g, t, x, y, n, big) {
    if (x < -8 || x > 188) return; x = round(x * 2) / 2; var h = big ? 5 : 3, f = floor(t * 6 + n * 1.7), k = [0, 1, 0, 2, 0, 1, 3][f % 7];
    g.fillStyle = R.Pal.hex[Q.bone[4]]; g.fillRect(x - 1, y - h, big ? 2 : 1, h);
    if (big) g.drawImage(A.fl, k * 10, 0, 10, 10, x - 3, y - h - 5, 5, 5); else g.drawImage(A.fl, 40 + (k & 1) * 6, 0, 6, 6, x - 2, y - h - 3, 3, 3);
  }
  function* nearOne(turned) {
    var s = 2.2, w = 160, h = 196, im = R.Pix.make(w, h), r = [N[0], N[0], N[2]], x, y, c;
    for (y = 0; y < h; y++) { if (y % 16 === 15) yield; for (x = 0; x < w; x++) { c = figure((x + 0.5 - w / 2) / 2 / s, HIGH - (y + 0.5) / 2 / s, 1 / s, r, turned); if (c) im.d[y * w + x] = c; } }
    if (turned) stamp(im, WHEEL2, w / 2 - 9, 28, r);
    return R.Pix.toCanvas(im);
  }

  // ------------------------------------------------------------------------------------------------ what this building is: a hood, and the ones about it
  // The same cut as theirs, at 13 times the size. FOLD: the folds, [tone, x, y ...] from the middle and over the floor
  var HX = 146, HY = -264, HH = 157, FOLD = [[N[1], 4, -262, 40, -234, 74, -204, 100, -166, 118, -114, 122, -80, 150, -80, 150, -262], [N[3], -6, -248, -40, -229, -72, -196, -98, -150, -84, -182, -58, -212, -30, -232], [N[1], -14, -238, -44, -218, -72, -186, -92, -150, -70, -178, -42, -207], [N[1], 12, -240, 42, -220, 70, -188, 91, -150, 68, -180, 40, -209],
    [N[0], -6, -222, -40, -190, -62, -150, -48, -182, -28, -208], [N[0], 8, -222, 34, -200, 58, -166, 72, -124, 48, -160, 28, -194], [N[0], -58, -178, -82, -140, -90, -106, -80, -128, -68, -150]];
  function* mantle() {
    var im = R.Pix.make(HX * 2, HH), i, k;
    function fold(q, c) { var y, x, i, j, xs; for (y = 0; y < HH; y++) { xs = []; for (i = 1, j = q.length - 2; i < q.length; j = i, i += 2) if ((q[i + 1] > y + HY + 0.5) !== (q[j + 1] > y + HY + 0.5)) xs.push(q[i] + (y + HY + 0.5 - q[i + 1]) / (q[j + 1] - q[i + 1]) * (q[j] - q[i])); xs.sort(function (a, b) { return a - b; }); for (i = 0; i + 1 < xs.length; i += 2) for (x = round(xs[i]); x < round(xs[i + 1]); x++) if (im.d[y * im.w + HX + x] === c) im.d[y * im.w + HX + x] = q[0]; } }
    function dome(top, w, e, c) { var y, x, a, t = -88 - top; for (y = 0; y < HH; y++) { a = -88 - (y + HY + 0.5); if (a >= t) continue; a = round(w * (a > 0 ? M.pow(1 - M.pow(a / t, e), 0.62) : 1)); for (x = -a; x < a; x++) im.d[y * im.w + HX + x] = c; } }
    dome(-263, 128, 1.45, N[5]); dome(-261, 126, 1.45, N[2]); yield; for (i = 0; i < 4; i++) fold(FOLD[i], N[2]); yield;
    dome(-237, 107, 1.6, N[4]); dome(-234, 104, 1.6, S[4]); dome(-232, 102, 1.6, N[0]); yield; dome(-229, 99, 1.6, N[1]); for (; i < 7; i++) fold(FOLD[i], N[1]); dome(-198, 72, 1.7, N[0]); yield;
    A.hood = R.Pix.toCanvas(im); yield;
    A.big = []; for (k = 0; k < 4; k++) { A.big.push((yield* giant(k < 2 ? 2.2 : 1.5, k & 1, k < 2 ? [N[1], N[2], N[4]] : [N[1], N[2], N[3]]))); yield; }
  }
  // the service in a hood: the window, the rows, the runner
  var MASS = ['.........bbb.........', '.......bbrrrbb.......', '......bbb.r.bbb......', '......bbb...bbb......', '.....brr..g..rrb.....', '.....brrrgggrrrb.....', '.....brr..g..rrb.....', '......bbb...bbb......', '......bbb.r.bbb......', '.......bbrrrbb.......', '.........bbb.........', '.....................', '.d.d.d.d..r..d.d.d.d.', 'ddddddddd.r.ddddddddd', '.........rrr.........', 'mm.mm.mm.rrr.mm.mm.mm', 'mmmmmmm..rrr..mmmmmmm', '........rrrrr........', '........rrrrr........'];
  function* giant(s, turned, r) {
    var w = round(33 * s), h = round(44 * s), im = R.Pix.make(w, h), q = s > 2 ? MASS : WHEEL2, x, y, c;
    for (y = 0; y < h; y++) { if (y % 24 === 23) yield; for (x = 0; x < w; x++) { c = figure((x + 0.5 - w / 2) / s, HIGH - (y + 0.5) / s, 1 / s, r, turned); if (c) im.d[y * w + x] = c; } }
    if (turned) for (y = 0; y < q.length; y++) for (x = 0; x < q[0].length; x++) { c = q[y][x]; if (c !== '.' && im.d[(y + round(7 * s)) * w + x + (w - q[0].length >> 1)] === N[0]) im.d[(y + round(7 * s)) * w + x + (w - q[0].length >> 1)] = c === 'b' ? S[3] : c === 'g' ? G[4] : c === 'r' ? C[3] : c === 'm' ? N[4] : N[3]; }
    return { cv: R.Pix.toCanvas(im), w: w, h: h };
  }
  // the others: [x, y of the point, 0 near or 2 far, turned from which step on]
  var OTHERS = [[-108, -274, 2, 7], [-36, -288, 2, 5], [37, -290, 2, 0], [112, -276, 2, 6], [0, -298, 2, 8], [-72, -279, 0, 4], [73, -276, 0, 2], [-138, -240, 0, 3], [140, -238, 0, 1]];
  function vault(g, cx, fy) {
    var i, q, b; for (i = 0; i < OTHERS.length; i++) { q = OTHERS[i]; b = A.big[q[2] + (NOW >= q[3] ? 1 : 0)]; g.drawImage(b.cv, round(VX + q[0] - cx * (q[2] ? 0.13 : 0.17) - b.w / 2), fy + q[1], b.w, b.h); }
    g.drawImage(A.hood, round(VX - HX - cx * ROSEP), fy + HY, HX * 2, HH);
  }

  // ================================================================================================ build and draw
  function* build() {                                                     // yields between layers: see warm() in paint7.js
    var i; A = {}; ROW = []; NOW = READY = -1; AT = FLIP = 0;
    A.rose = (yield* rose()); yield; A.aisle = (yield* aisle()); yield; A.floor = (yield* boards(LIP, 26)); yield; A.floor2 = (yield* boards(26, 104)); yield; A.run = (yield* runner()); yield;
    yield* mantle(); yield;
    for (i = 0; i < ROWS; i++) { ROW.push((yield* row(i))); yield; }
    for (i = 0; i < ROWS; i++) { seat(ROW[i], 1, 0); yield; } READY = 0; AT = ROWS; show(0); yield;
    A.beam = beam(); yield; A.fl = flames(); A.near = [(yield* nearOne(0)), (yield* nearOne(1))];
  }
  function ground(g, l, cx, fy, v, e) { g.save(); g.transform(1, 0, -cx / e, 1, -cx - cx * v / e, fy); g.drawImage(l.cv, l.ox / 2, l.oy / 2, l.w / 2, l.h / 2); g.restore(); }      // a painted plane: every row its own parallax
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
    var i, q, w;
    step(o, t, cx);
    g.fillStyle = R.Pal.hex[N[0]]; g.fillRect(0, 0, 180, fy + LIP); vault(g, cx, fy);
    for (i = ROWS - 1; i >= 0; i--) {
      q = ROW[i]; if (i === GATE - 1) Z.put(g, A.rose, cx, fy);
      g.drawImage(q.cv[FLIP], round((VX - cx * q.s) * 2) / 2 - q.w / 4, fy + q.top, q.w / 2, q.h / 2);
      if (i === 1 || i === 3) for (w = -1; w < 2; w += 2) candle(g, t, VX + (w > 0 ? 1.5 : -0.5) + w * (round(AISLE * q.s) + 0.5) - cx * q.s, fy + q.top + q.h / 2 - round(15 * q.s) - 3, i * 2 + w, i === 1);
      if (i === SEATROW + 1) { light(g, cx, fy); ground(g, A.aisle, cx, fy, -VY - TALL, TALL); }
    }
    ground(g, A.floor, cx, fy, 0, EYE); if ((o.bottom || 999) > fy + 26) ground(g, A.floor2, cx, fy, 0, EYE); ground(g, A.run, cx, fy, 0, EYE);
  }
  function light(g, cx, fy) {                                             // the shaft: it leaves the window far back and lands on the empty seat, before the row it stands in
    var q = ROW[SEATROW], x0 = VX - cx * ROSEP - 4, x1 = VX - 19 - cx * q.s, y0 = -81, y1 = -27, f = (x1 - x0) / (y1 - y0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.transform(1, 0, f, 1, x0 - f * y0, fy); g.drawImage(A.beam, -30, y0, 60, 54); g.restore();
  }
  function front(g, t, cx, fy, o) {
    var i, x, l = A.near[NOW > 7 ? 1 : 0];
    for (i = -3; i < 3; i++) { x = VX + (i < 0 ? -1 : 1) * (73 + 75 * (i < 0 ? -i - 1 : i)) - cx * 1.7; if (x < -50 || x > 230) continue; g.drawImage(l, round(x) - 40, fy + 8, 80, 98); }
    if ((o.bottom || 999) > fy + 72) for (i = -1; i < 2; i += 2) {             // the back of their bench
      x = round(VX - cx * 1.7) + i * 38; g.fillStyle = R.Pal.hex[N[1]]; g.fillRect(i < 0 ? 0 : x, fy + 74, i < 0 ? max(0, x) : max(0, 180 - x), 30); g.fillStyle = R.Pal.hex[N[4]]; g.fillRect(i < 0 ? 0 : x, fy + 73, i < 0 ? max(0, x) : max(0, 180 - x), 1);
      g.fillStyle = R.Pal.hex[N[2]]; g.fillRect(x - 3, fy + 68, 6, 36); g.fillStyle = R.Pal.hex[N[4]]; g.fillRect(x - 4, fy + 67, 8, 2);
    }
  }
  R.Art.PLACE7[1] = { pals: [PAL], build: build, back: back, front: front };

  // ------------------------------------------------------------------------------------------------ the light: the place is shown as it is painted, only the bodies are lit
  var PAL = N.concat(C.slice(0, 5), G.slice(1), [Q.bone[1], Q.bone[2], Q.bone[4]], S.slice(1), W.slice(1), [Q.violet[3]]);
  R.Art.LOOK7[1] = function (q, t, cx, fy, o) {
    looks++;
    var f = (o.flash || 0) * 0.4;
    q.amb = [1.05 + f, 1.05 + f, 1.05 + f]; q.body = [0.96, 0.94, 1]; q.sky = [0.42, 0.56, 0.78];
    q.con = 1; q.pal = PAL;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
