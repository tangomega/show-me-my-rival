// SHOW ME MY RIVAL - THE PAGE (place 12 of the seventh fight, ART7.md). A sheet of drawing paper as large as the world, and on it a child's picture of a
// summer's day: a sun, a house, a tree, a hill, a fence. It is still being drawn.
// The impossible fact: you have been drawn here before. Under the paper's white stand the tries that were rubbed out, and every one of them is you, on the floor.
//   k   the day is coloured in, one thing with every step, behind the drawing of a blow. At 1 all of it is finished, and the fight is the last thing that is not.
// The pencil is as long as a church is high. It comes only when a blow lands, and does its work by itself: it draws what is next, and with its other end it rubs.
(function (R) {
  'use strict';
  var M = Math, round = M.round, Q = R.Pal.R7, hex = R.Pal.hex;
  var N = Q.night, S = Q.steel, B = Q.bone, G = Q.gold, T = Q.teal, P = Q.patina, W = Q.wood, C = Q.cloth, E = Q.ember, PAPER = B[5], LINE = N[4], FAINT = S[4], A = null, HZ = -26;
  function box(g, c, x, y, w, h) { if (w > 0 && h > 0) { g.fillStyle = hex[c]; g.fillRect(round(x), round(y), round(w), round(h)); } }

  // ---------------------------------------------------------------- the picture: outlines in units, y up from the ground line. fill: the crayon it gets, dk: its darker stripe
  var SUN = [], i; for (i = 0; i < 20; i++) SUN.push(30 + M.cos(i * M.PI / 10) * 19 + (i % 3 - 1), 118 + M.sin(i * M.PI / 10) * 19 + (i % 2));
  var SHAPES = [
    { n: 3, p: 0.12, fill: P[3], dk: P[2], o: [-90, 0, -90, 24, -60, 33, -20, 40, 26, 37, 70, 26, 108, 22, 150, 31, 196, 42, 236, 39, 290, 24, 290, 0] },
    { n: 1, p: 0.08, fill: G[4], dk: G[3], o: SUN, sun: true },
    { n: 2, p: 0.34, fill: W[5], dk: W[4], o: [120, 0, 121, 44, 168, 45, 167, 0], also: [{ fill: C[3], dk: C[2], o: [112, 43, 143, 71, 177, 44] }, { fill: S[3], dk: S[2], o: [137, 0, 137, 22, 150, 23, 150, 0] }, { fill: S[4], dk: S[3], o: [126, 27, 126, 38, 136, 38, 136, 27] }, { fill: S[4], dk: S[3], o: [153, 27, 153, 38, 163, 38, 163, 27] }, { fill: C[2], dk: C[1], o: [155, 58, 155, 74, 163, 74, 163, 53] }] },
    { n: 4, p: 0.34, fill: W[3], dk: W[2], o: [32, 0, 34, 34, 42, 34, 45, 0], also: [{ fill: P[2], dk: P[1], o: [38, 30, 22, 28, 12, 38, 13, 52, 20, 58, 22, 70, 36, 77, 50, 72, 54, 61, 63, 54, 63, 40, 54, 30] }] }];
  function inside(o, x, y) { var a, b, j, r = false; for (a = 0, j = o.length - 2; a < o.length; j = a, a += 2) { b = (o[a + 1] > y) !== (o[j + 1] > y) && x < (o[j] - o[a]) * (y - o[a + 1]) / (o[j + 1] - o[a + 1]) + o[a]; if (b) r = !r; } return r; }
  function wob(k) { return ((k * 7919 + 13) % 17 / 17 - 0.5) * 1.6; }
  function stroke(g, c, x0, y0, x1, y1, seed) { var n = M.max(M.abs(x1 - x0), M.abs(y1 - y0)) | 0, k, u; g.fillStyle = hex[c]; for (k = 0; k <= n; k++) { u = n ? k / n : 0; g.fillRect(round(x0 + (x1 - x0) * u + (M.abs(y1 - y0) > M.abs(x1 - x0) ? M.sin(u * 3.1) * wob(seed) : 0)), round(y0 + (y1 - y0) * u + (M.abs(x1 - x0) >= M.abs(y1 - y0) ? M.sin(u * 3.1) * wob(seed) : 0)), 1, 1); } }
  function outline(g, c, o, x0, y0, s) { var a, n = o.length, j; for (a = 0; a < n; a += 2) { j = (a + 2) % n; stroke(g, c, o[a] - x0, y0 - o[a + 1], o[j] - x0, y0 - o[j + 1], a + s); if (a % 6 === 0) stroke(g, c, o[a] - x0 - 1, y0 - o[a + 1] + 1, o[j] - x0 + 2, y0 - o[j + 1] - 1, a + s + 5); } }
  // crayon: broad slanting strokes laid side by side. They start late, end early, and a few go over the line
  function crayon(g, q, o, x0, y0, w, h, s) {
    var x, y, k, b, j; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { k = x + y; b = M.floor(k / 7); j = (b * 5 + s) % 4; if (k % 7 === 6 && (y + b * 3) % 19 < 11) continue; if (!inside(o, x + x0 + (j === 1 ? 2 : j === 2 ? -2 : 0), y0 - y)) continue; box(g, b % 5 === s % 5 ? q.dk : q.fill, x, y, 1, 1); }
  }
  function sheet(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // each shape in two pictures: the pencil alone, and coloured
  function* build() {
    var j, k, q, l, x0, x1, y1, a, c, m; A = { st: null, S: [], was: -1, at: -9, t: 0, paper: null, pencil: null };
    for (j = 0; j < SHAPES.length; j++) {
      q = SHAPES[j]; l = [q].concat(q.also || []); x0 = 999; x1 = -999; y1 = 0; l.forEach(function (s) { for (a = 0; a < s.o.length; a += 2) { x0 = M.min(x0, s.o[a]); x1 = M.max(x1, s.o[a]); y1 = M.max(y1, s.o[a + 1]); } }); x0 = M.floor(x0 - (q.sun ? 16 : 4)); x1 = M.ceil(x1 + (q.sun ? 16 : 4)); y1 = M.ceil(y1 + (q.sun ? 16 : 4));
      m = []; for (k = 0; k < 2; k++) {
        c = sheet(x1 - x0, y1 + 2); c.x0 = x0; c.y1 = y1; var g = c.getContext('2d');
        l.forEach(function (s, n) { if (k) crayon(g, s, s.o, x0, y1, c.width, c.height, n + j); outline(g, k ? N[2] : LINE, s.o, x0, y1, j * 3 + n); });
        if (q.sun) for (a = 0; a < 12; a++) stroke(g, k ? G[3] : LINE, 30 - x0 + M.cos(a * M.PI / 6) * 23, y1 - 118 + M.sin(a * M.PI / 6) * 23, 30 - x0 + M.cos(a * M.PI / 6) * (a & 1 ? 29 : 33), y1 - 118 + M.sin(a * M.PI / 6) * (a & 1 ? 29 : 33), a);
        m.push(c); yield;
      }
      A.S.push(m);
    }
    A.pencil = pencil(); yield;
  }
  // the pencil: point at 0,0, leaning away to the upper right. Six-sided, so three flat tones; wood, a ring of brass, and the rubber far out of sight
  function pencil() {
    var c = sheet(150, 260), g = c.getContext('2d'), y, w, x, v, u; for (y = 0; y < 260; y++) { v = 259 - y; x = 6 + v * 0.46; w = M.min(24, 1 + v * 0.62); u = v < 9 ? 0 : v < 37 ? 1 : 2;
      for (var k = 0; k < w; k++) { var f = k / w; box(g, u === 0 ? (f < 0.5 ? S[1] : N[0]) : u === 1 ? (f < 0.3 ? W[5] : f < 0.74 ? W[4] : W[3]) : v < 37 + 3 * M.abs((f * 3 % 1) - 0.5) * 4 ? W[4] : f < 0.3 ? T[4] : f < 0.72 ? T[3] : T[2], x + k - w * 0.4, y, 1, 1); } }
    return c;
  }
  // ---------------------------------------------------------------- the tries that were rubbed out: you, seven times, on this very line
  var TRY = [[62, 'death', 9, 0], [128, 'kneel', 9, 1], [20, 'tumble', 9, 0], [164, 'death', 9, 1], [96, 'stagger', 2, 0], [-8, 'kneel', 9, 0], [196, 'tumble', 9, 1]];
  function tries(g, cx, fy, n) {
    if (!R.Art.ghost7 && !R.Art.anim) return; var j, q, d, c, x; if (!A.tries) A.tries = TRY.map(function (t) { d = R.Art.anim('ash7', t[1]); if (!d) return null; c = sheet(110, 90); x = c.getContext('2d'); try { silhouette(x, t, d); } catch (e) { return null; } return c; });
    for (j = 0; j < n; j++) { q = A.tries[j]; if (q) g.drawImage(q, round(TRY[j][0] - cx) - 55, fy - 78); }
  }
  // only the outline of a body, in the grey a rubber leaves
  function silhouette(g, t, d) {
    var a = { who: 'ash7', clip: t[1], def: d, flip: !!t[3], t: d.total, x: 0, y: 0, vx: 0 }, s = sheet(110, 90), h = s.getContext('2d'), im, D, x, y, o = [];
    R.Art.fighter(h, 'ash7', t[1], M.min(d.n - 1, t[2]), 55, 78, { flip: !!t[3] }); im = h.getImageData(0, 0, 110, 90); D = im.data;
    for (y = 1; y < 89; y++) for (x = 1; x < 109; x++) { var p = (y * 110 + x) * 4 + 3; if (D[p] < 90 && (D[p - 4] > 90 || D[p + 4] > 90 || D[p - 440] > 90 || D[p + 440] > 90)) o.push(x, y); }
    for (x = 0; x < o.length; x += 2) box(g, FAINT, o[x], o[x + 1], 1, 1);
    g.clearRect(26, 66, 50, 2); g.clearRect(40, 59, 44, 2);      // where the rubber went across
  }

  function paper(g, cx, fy, h) {
    var x, y; box(g, PAPER, 0, 0, 180, h); for (x = -((cx * 0.12 % 30) + 30) % 30; x < 180; x += 30) box(g, B[4], x, 0, 1, h); for (y = (fy + HZ) % 30; y < h; y += 30) box(g, B[4], 0, y, 180, 1);
  }
  function back(g, t, cx, fy, o) {
    var h = o.bottom || fy + 44, k = o.k || 0, n = M.min(4, M.floor(k * 4 + 0.05)), hz = fy + HZ, i, q, c, d = t - A.at, x, y, w; cx = round(cx); A.t = t;
    if (n !== A.was) { A.at = A.was < 0 || n < A.was ? -9 : t; A.was = n; d = t - A.at; } d = M.floor(d * 11);
    paper(g, cx, fy, h);
    if (n > 3) { box(g, S[4], 0, 0, 180, n === 4 && d < 12 ? hz * d / 12 : hz); for (i = 0; i < 26; i++) box(g, PAPER, (i * 47) % 190 - 10, (i * 31) % M.max(1, hz), 14 + i % 5 * 4, 1); }      // the last of it is the sky
    for (i = 0; i < SHAPES.length; i++) {
      q = SHAPES[i]; c = A.S[i]; x = -round(cx * q.p); y = hz - c[0].y1; w = c[0].width;
      if (q.n > n) { if (n > 3) box(g, PAPER, 0, 0, 0, 0); g.drawImage(c[0], x + c[0].x0, y); continue; }
      if (q.n === n && d < 10) { w = round(w * (d + 1) / 11); g.drawImage(c[0], x + c[0].x0, y); }      // the colour goes on from left to right
      g.drawImage(c[1], 0, 0, w, c[1].height, x + c[1].x0, y, w, c[1].height);
    }
    // the ground: one line, gone over twice, and grass when the hill has it
    box(g, PAPER, 0, hz + 1, 180, h - hz); if (n > 2) { box(g, P[3], 0, hz + 1, 180, h - hz); for (i = 0; i < 34; i++) box(g, i % 3 ? P[2] : PAPER, ((i * 53 - cx) % 200 + 200) % 200 - 16, hz + 3 + (i * 29) % M.max(1, h - hz - 4), 9 + i % 4 * 4, 1); }
    box(g, n > 2 ? N[2] : LINE, 0, hz, 180, 1);
    for (i = 0; i < 3; i++) { x = ((i * 90 - cx) % 270 + 270) % 270 - 45; box(g, n > 2 ? P[1] : LINE, x, fy + 3 + i, 56, 1); }
    patches(g, PG.under, cx, fy);
    if (!PG.under.length) tries(g, cx, fy, 2 + n);
    if (A.st) [A.st.p, A.st.r].forEach(function (a, j) { if (a.hidden || a.y < -40) return; w = a.y < -8 ? 14 : 22; for (i = 0; i < 4; i++) box(g, n > 2 ? P[1] : LINE, a.x - cx - w / 2 + i * 3, fy + 2 + i, w - i * 4, 1); });      // a shadow is four strokes
    if (d >= 0 && d < 12 && n) lead(g, cx, fy, n, d);
  }
  // the pencil at its work: its point goes to and fro over what is being coloured, one drawing in two
  function lead(g, cx, fy, n, d) { var q = SHAPES.filter(function (s) { return s.n === n; })[0] || SHAPES[1], c = A.S[SHAPES.indexOf(q)][0], u = (d >> 1) / 5, x = c.x0 + c.width * M.min(1, u) - round(cx * q.p), y = fy + HZ - c.y1 * (d & 2 ? 0.35 : 0.7); if (d > 10) y -= 60; g.drawImage(A.pencil, round(x) - 6, round(y) - 259); }
    // ---------------------------------------------------------------- what a scene may do to the sheet (scene7_page.js). All of it in world units, y up from the floor; it is laid over the bodies
  //   blank   [{ x, w, y0, y1 }]  paper with nothing on it: rubbed out, or not drawn yet. What stood there comes back when it is taken away
  //   lines   [{ q: [x, y, x, y, ...], c, w }] pencil strokes, as many corners as you like       fill   [{ q, c, d }] the same, coloured in
  //   pen     { x, y, up } the pencil: its point there, or its rubber (up)       slit  { x, w }  the sheet is cut from top to bottom, and there is nothing behind it
  var PG = R.Art.page12 = { under: [], blank: [], lines: [], fill: [], pen: null, slit: null, at: -9,
    clear: function () { PG.blank.length = PG.lines.length = PG.fill.length = 0; PG.pen = PG.slit = null; }, work: function () { PG.at = A ? A.t : -9; } };
  function rubber() {
    var c = sheet(150, 260), g = c.getContext('2d'), y, w, x, v, k, f; for (y = 0; y < 260; y++) { v = 259 - y; x = 6 + v * 0.46; w = v < 3 ? 14 + v * 2 : 24; for (k = 0; k < w; k++) { f = k / w; box(g, v < 18 ? (f < 0.3 ? C[4] : f < 0.72 ? C[3] : C[2]) : v < 30 ? (v % 5 === 0 ? G[2] : f < 0.3 ? G[4] : G[3]) : f < 0.3 ? T[4] : f < 0.72 ? T[3] : T[2], x + k - w * 0.4, y, 1, 1); } } return c;
  }
  function patches(g, L, cx, fy) { for (var i = 0, q; i < L.length; i++) { q = L[i]; box(g, PAPER, q.x - cx, fy - q.y1, q.w, q.y1 - q.y0); if (q.y0 <= 0 && q.y1 > 0) box(g, LINE, q.x - cx, fy + 3, q.w, 1); } }
  function front(g, t, cx, fy, o) {
    var h = o.bottom || fy + 44, i, j, q, l; if (!A) return; cx = round(cx);
    patches(g, PG.blank, cx, fy);
    for (i = 0; i < PG.fill.length; i++) { q = PG.fill[i]; l = 999; j = -999; var lo = 999, hi = -999; for (var n = 0; n < q.q.length; n += 2) { l = M.min(l, q.q[n]); j = M.max(j, q.q[n]); lo = M.min(lo, q.q[n + 1]); hi = M.max(hi, q.q[n + 1]); } l = M.floor(l); lo = M.floor(lo);
      for (var y = lo; y <= hi; y++) for (var x = l; x <= j; x++) if (inside(q.q, x + 0.5, y + 0.5) && ((x + y) % 7 !== 6 || (y * 3) % 19 > 10)) box(g, M.floor((x + y) / 7) % 4 ? q.c : q.d, x - cx, fy - y - 1, 1, 1); }
    for (i = 0; i < PG.lines.length; i++) { q = PG.lines[i]; for (j = 0; j + 3 < q.q.length; j += 2) for (l = 0; l < (q.w || 1); l++) stroke(g, q.c === undefined ? LINE : q.c, q.q[j] - cx + l, fy - q.q[j + 1], q.q[j + 2] - cx + l, fy - q.q[j + 3], j + i); }
    if (PG.slit) { q = PG.slit; box(g, N[0], q.x - cx - q.w / 2, 0, q.w, h); for (i = 0; i < h; i += 7) { box(g, PAPER, q.x - cx - q.w / 2 - 1 + (i * 5 % 3), i, 2, 4); box(g, B[3], q.x - cx + q.w / 2 - (i * 3 % 3), i, 1, 7); } }
    if (!A.rubber) A.rubber = rubber();
    if (PG.pen && PG.pen.off) { if (PG.pen.off === true) PG.pen.off = t; i = t - PG.pen.off; j = i * i * 1500; if (j > 300 || i < 0) PG.pen = null; else PG.pen.away = j; }
    if (PG.pen) g.drawImage(PG.pen.up ? A.rubber : A.pencil, round(PG.pen.x - cx) - 6, round(fy - PG.pen.y - (PG.pen.away || 0) - (PG.pen.hover ? M.sin(t * 3) * 5 : 0)) - 259);
  }
  var PAL = [PAPER, B[4], B[3], FAINT, S[3], S[2], S[1], N[0], N[1], N[2], LINE, G[3], G[4], P[1], P[2], P[3], T[2], T[3], T[4], W[0], W[1], W[2], W[3], W[4], W[5], E[3], C[1], C[2], C[3], C[4], S[5]];
  R.Art.PLACE7[12] = { pals: [PAL], build: build, back: back, front: front };
  R.Art.LOOK7[12] = function (q, t, cx, fy, o, st) { if (A && st) A.st = st; q.pal = PAL; q.amb = [1.12, 1.12, 1.12]; q.body = [1.12, 1.12, 1.12]; q.sky = [0, 0, 0]; q.ray = null; q.fog = 0; q.con = 1; q.sat = 1; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
