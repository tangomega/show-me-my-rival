// SHOW ME MY RIVAL - place 2 of the seventh fight (ART7.md): THE STORM. "It has already happened."
// A small wet roof, and the sea standing upright around it, stopped in the act of falling. A drowned town hangs in it with its
// windows lit, sideways where the water climbs. The rain hangs in the air and goes on only while the two of you move.
//   Every picture is painted one pixel to a unit, in whole palette colours: flat shapes with hard edges, no noise anywhere.
//   The wall is painted six times, one picture for each step of k: a wave that comes further over, until only its eye is open.
//   For the stage: a block of the sea at the end of the roof, its fall and rise, and what happens where it is touched (see `every frame`).
//   A step is changed behind an impact drawing or in a rush of the camera, so nobody sees it lean (see `motion`).
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, flo = M.floor, rnd = M.round, min = M.min, max = M.max, PI = M.PI;
  var Z, P7 = R.Pal.R7, A = null, PXN = 0;
  var DEPTH = 74;                                         // the floor's vanishing line lies this far above it
  // The colours of the place. T water, S foam and moon, N night and slate, G the lamps
  var T = P7.teal, S = P7.steel, N = P7.night, G = P7.gold, W = P7.wood;
  var LAT = null;                                         // a table of chance: which drop, which window
  function* lattice() { var i, s = 9127, L = new Float32Array(65536); for (i = 0; i < 65536; i++) { if ((i & 8191) === 8191) yield; s = (M.imul(s, 1103515245) + 12345) | 0; L[i] = ((s >>> 8) & 0xffff) / 65535; } LAT = L; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sm(a, b, v) { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function half(v) { return M.round(v * 2) / 2; }

  // ================================================================ the brushes. All numbers in units, y < 0 above the floor.
  function pic(x0, y0, w, h) { return { x0: x0, y0: y0, w: w, h: h, d: new Uint8Array(w * h) }; }
  function bake(p) { PXN += p.w * p.h; return R.Pix.toCanvas(p); }
  function spr(p, par) { return { cv: bake(p), x: p.x0, y: p.y0, p: par, w: p.w, h: p.h }; }
  function put(g, s, cx, fy) { g.drawImage(s.cv, half(s.x - cx * s.p), fy + s.y, s.w, s.h); }
  function dot(p, x, y, c) { x = flo(x) - p.x0; y = flo(y) - p.y0; if (x >= 0 && y >= 0 && x < p.w && y < p.h) p.d[y * p.w + x] = c; }
  function box(p, x, y, w, h, c) { var i, j; for (j = 0; j < h; j++) for (i = 0; i < w; i++) dot(p, x + i, y + j, c); }
  function at(p, x, y) { x -= p.x0; y -= p.y0; return x >= 0 && y >= 0 && x < p.w && y < p.h ? p.d[y * p.w + x] : 0; }
  // a polygon [x, y, x, y ...]: a pixel is in when its middle is, so that corners on whole numbers give even steps
  function poly(p, q, c) {
    var n = q.length, i, j, y, a = 1e9, b = -1e9, xs, k, x, Y; for (i = 1; i < n; i += 2) { a = min(a, q[i]); b = max(b, q[i]); }
    for (y = max(p.y0, flo(a)); y < min(p.y0 + p.h, b); y++) { Y = y + 0.5; xs = []; for (i = 0, j = n - 2; i < n; j = i, i += 2) if ((q[i + 1] > Y) !== (q[j + 1] > Y)) xs.push(q[i] + (Y - q[i + 1]) / (q[j + 1] - q[i + 1]) * (q[j] - q[i])); xs.sort(function (u, v) { return u - v; });
      for (k = 0; k + 1 < xs.length; k += 2) for (x = M.ceil(xs[k] - 0.5); x < xs[k + 1] - 0.5; x++) dot(p, x, y, c); }
  }
  function disc(p, x, y, r, c, ry) { var a, b, e = ry || r; for (b = flo(y - e); b <= y + e; b++) for (a = flo(x - r); a <= x + r; a++) if ((a + 0.5 - x) * (a + 0.5 - x) / (r * r) + (b + 0.5 - y) * (b + 0.5 - y) / (e * e) <= 1) dot(p, a, b, c); }
  // a picture written out by hand, one letter a pixel
  function letters(p, x, y, rows, key, up) { var i, j, r; for (j = 0; j < rows.length; j++) { r = rows[up ? rows.length - 1 - j : j]; for (i = 0; i < r.length; i++) if (key[r[i]]) dot(p, x + i, y + j, key[r[i]]); } }
  // A claw of foam: a hook that thins out along a bend, white, with one flat shade on its hollow side. q collects several, so that they are one body.
  function claw(q, x, y, a, len, w, bend) { var n = max(6, rnd(len)), i, t; for (i = 0; i <= n; i++) { t = i / n; q.push(x, y, w * M.pow(1 - t, 0.8), a, bend < 0 ? -1 : 1); a += bend / n * (0.3 + 2.1 * t * t); x += cos(a) * len / n; y += sin(a) * len / n; } }
  function inkClaws(p, q, line, lit, shade) {
    if (!q.length) return; var k, i, r; for (k = 0; k < 3; k++) for (i = 0; i < q.length; i += 5) { r = q[i + 2]; if (k === 0) { if (line) disc(p, q[i], q[i + 1], r + 1.1, line); } else if (k === 1) disc(p, q[i], q[i + 1], max(0.72, r), r > 1.4 ? shade : lit); else if (r > 1.4) disc(p, q[i] + sin(q[i + 3]) * r * 0.42 * q[i + 4], q[i + 1] - cos(q[i + 3]) * r * 0.42 * q[i + 4], r * 0.72, lit); }
    // no crumbs: a spot of shade that stands in the white is painted over
    var x, y, a, b, n, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (i = 0; i < q.length; i += 5) { x0 = min(x0, q[i]); x1 = max(x1, q[i]); y0 = min(y0, q[i + 1]); y1 = max(y1, q[i + 1]); }
    for (k = 0; k < 3; k++) for (y = flo(y0) - 8; y < y1 + 8; y++) for (x = flo(x0) - 8; x < x1 + 8; x++) if (at(p, x, y) === shade) { for (n = 0, b = -1; b < 2; b++) for (a = -1; a < 2; a++) if (at(p, x + a, y + b) === lit) n++; if (n > 4) dot(p, x, y, lit); }
    // nor a hole of a few pixels: what the white shuts in all round, and is smaller than a window, is white
    var X0 = flo(x0) - 6, Y0 = flo(y0) - 6, X1 = flo(x1) + 6, Y1 = flo(y1) + 6, w = X1 - X0, h = Y1 - Y0, seen = new Uint8Array(w * h), c = new Int32Array(w * h), o, e, open;      // c: the cells of one hole, in the order they are found
    for (o = 0, y = Y0; y < Y1; y++) for (x = X0; x < X1; x++, o++) if (at(p, x, y) === lit) seen[o] = 1;
    for (o = 0; o < w * h; o++) {
      if (seen[o]) continue; seen[o] = 1; c[0] = o; e = 1; open = false;
      for (k = 0; k < e; k++) { n = c[k]; a = n % w; b = n / w | 0;
        if (a) { if (!seen[n - 1]) { seen[n - 1] = 1; c[e++] = n - 1; } } else open = true;
        if (a < w - 1) { if (!seen[n + 1]) { seen[n + 1] = 1; c[e++] = n + 1; } } else open = true;
        if (b) { if (!seen[n - w]) { seen[n - w] = 1; c[e++] = n - w; } } else open = true;
        if (b < h - 1) { if (!seen[n + w]) { seen[n + w] = 1; c[e++] = n + w; } } else open = true; }
      if (!open && e < 25) for (k = 0; k < e; k++) dot(p, X0 + c[k] % w, Y0 + (c[k] / w | 0), lit);
    }
  }

  // ================================================================ the town. A house leans only by steps a hand would draw: upright, 1:2, 1:1, 2:1, flat
  var DIR = [0, -1, 1, -2, 1, -1, 2, -1, 1, 0, 2, 1, 1, 1, 1, 2, 0, 1, -1, 2, -1, 1, -2, 1, -1, 0, -2, -1, -1, -1, -1, -2];
  // c: { w wall, s its shaded side, r roof, q its shaded side, e the edge the moon finds, l lamp, n a dark window }
  // kind 0: gable to the front. 1: a long house. 2: the church. 3: the clock tower. side: which way the light comes from, seen from the house
  function house(p, bx, by, dir, w, h, kind, c, seed, side) {
    var vx = DIR[(dir & 15) * 2], vy = DIR[(dir & 15) * 2 + 1], ux = -vy, uy = vx, L = sqrt(vx * vx + vy * vy), n = max(2, rnd(w / L / 2)), m = max(2, rnd(h / L)), f = side < 0 ? -1 : 1, t, r;
    function q(c) { var a = [], i; for (i = 1; i < arguments.length; i += 2) a.push(bx + ux * arguments[i] * f + vx * arguments[i + 1], by + uy * arguments[i] * f + vy * arguments[i + 1]); poly(p, a, c); }
    function pane(a, b, lit, big) { var x = flo(bx + ux * a / L * f + vx * b / L), y = flo(by + uy * a / L * f + vy * b / L), d = dir & 15; if (d % 8 === 0) box(p, x - 1, y - 2, 3, big ? 5 : 4, lit); else if (d % 4 === 0) box(p, x - 2, y - 1, big ? 5 : 4, 3, lit); else box(p, x - 1, y - 1, 3, 3, lit); }
    function rows(a0, a1, b0, b1) { var i, j, nx = max(1, flo((a1 - a0 - 1) / 6)), ny = max(1, flo((b1 - b0) / 7)), sx = (a1 - a0) / nx; for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) pane(a0 + sx * (i + 0.5), b0 + (b1 - b0) * (j + 0.5) / ny + 0.5, LAT[seed * 31 + j * 7 + i * 3] < 0.62 ? c.l : c.n); }
    if (kind === 0) {
      r = n; q(c.w, -n, 0, n, 0, n, m, -n, m); q(c.s, -n, 0, -n + max(1, rnd(n * 0.45)), 0, -n + max(1, rnd(n * 0.45)), m, -n, m);
      q(c.e, 0, m + r + 1, n + 1, m, n + 1, m - 1, 0, m + r); q(c.r, 0, m + r, n + 1, m - 1, n - 1, m - 1, 0, m + r - 2); q(c.q, 0, m + r + 1, -n - 1, m, -n - 1, m - 1, -n + 1, m - 1, 0, m + r - 2);
      q(c.w, 0, m + r - 2, n - 1, m - 1, -n + 1, m - 1); rows(-n * L + 1, n * L - 1, 1, m * L - 1); if (n * L > 9) pane(0, (m + r * 0.36) * L, c.l);
    } else if (kind === 1) {
      r = max(2, rnd(9 / L)); t = rnd(n * 0.5); q(c.s, t, m, t + max(1, rnd(3 / L)), m, t + max(1, rnd(3 / L)), m + r + rnd(4 / L), t, m + r + rnd(4 / L));
      q(c.w, -n, 0, n, 0, n, m, -n, m); q(c.s, -n, 0, -n + max(1, rnd(3 / L)), 0, -n + max(1, rnd(3 / L)), m, -n, m); q(c.r, -n - 1, m, n + 1, m, n + 1 - r, m + r, -n - 1 + r, m + r); q(c.q, -n - 1, m, -n - 1 + r, m + r, -n + r + rnd(4 / L), m + r, -n + rnd(4 / L), m);
      q(c.e, n + 1, m, n + 1 - r, m + r, n - r, m + r, n, m); rows(-n * L + 2, n * L - 2, 1, m * L - 1); pane(L * n * 0.1, (m + r * 0.4) * L, c.l);
    } else if (kind === 2) {
      t = max(1, rnd(n * 0.34)); r = rnd(n * 0.5); q(c.w, -n, 0, n, 0, n, m, -n, m); q(c.r, -n - 1, m, n + 1, m, n - 1, m + r, -n - 1, m + r); q(c.e, n + 1, m, n - 1, m + r, n - 2, m + r, n, m);
      q(c.s, -n, 0, -n + t * 2, 0, -n + t * 2, m + r * 2, -n, m + r * 2); q(c.w, -n + t, 0, -n + t * 2, 0, -n + t * 2, m + r * 2, -n + t, m + r * 2);
      q(c.q, -n - 1, m + r * 2, -n + t, m + r * 2 + t * 3, -n + t, m + r * 2); q(c.r, -n + t, m + r * 2 + t * 3, -n + t * 2 + 1, m + r * 2, -n + t, m + r * 2); q(c.e, -n + t, m + r * 2 + t * 3, -n + t * 2 + 1, m + r * 2, -n + t * 2, m + r * 2);
      pane((-n + t) * L, (m + r) * L, c.l, true); for (t = -n + t * 2 + 3 / L; t < n - 1 / L; t += 6 / L) pane((t + 0.5 / L) * L, m * L * 0.5, c.l, true);
    } else {
      q(c.w, -n, 0, n, 0, n, m, -n, m); q(c.s, -n, 0, -n + max(1, rnd(n * 0.6)), 0, -n + max(1, rnd(n * 0.6)), m, -n, m); q(c.e, -n - 1, m, n + 1, m, n + 1, m + 1, -n - 1, m + 1);
      q(c.q, -n, m + 1, 0, m + 1, 0, m + 1 + n * 2); q(c.r, 0, m + 1, n, m + 1, 0, m + 1 + n * 2); t = m * L - n * L; vx = bx + vx * t / L; vy = by + vy * t / L; r = min(5.5, n * L - 1.5);
      disc(p, rnd(vx), rnd(vy), r, c.l); box(p, rnd(vx), rnd(vy) - 3, 1, 4, N[0]); box(p, rnd(vx), rnd(vy), 3, 1, N[0]); 
    }
  }

  // ================================================================ the sea
  // One picture is SW x SH: world x SX0.., from SY0 above the floor down to just under it. Six pictures, one for
  // each step of k. In the last there is no sky left. What lies over them (seen only in a climb) is one more, `high`: sea, crest, and a hole of night.
  var SX0 = -16, SY0 = -212, SW = 230, SH = 214, SP = 0.09, MX = 104, MY = -119, NS = 6;      // MX, MY: the moon behind the water
  // The wave's edge, from the top of the picture over the crest to the tip, back along the inside and out over the far wall.
  // Left and below of it is water. EDGE0 at k 0, EDGE1 past the middle, EDGE2 when it has closed over you and only its eye is open.
  var EDGE0 = [48, -230, 66, -182, 92, -154, 124, -135, 147, -114, 153, -94, 146, -80, 138, -92, 122, -101, 102, -102, 84, -93, 76, -78, 80, -64, 96, -55, 120, -52, 146, -54, 172, -62, 204, -78, 240, -92];
  var EDGE1 = [156, -230, 186, -190, 212, -160, 226, -134, 220, -108, 204, -86, 180, -72, 172, -84, 154, -96, 134, -101, 114, -97, 102, -87, 100, -74, 112, -65, 130, -61, 150, -61, 174, -66, 204, -80, 240, -96];
  var EDGE2 = [270, -230, 264, -190, 252, -154, 240, -112, 214, -70, 184, -56, 156, -54, 157, -68, 147, -82, 131, -90, 113, -91, 99, -84, 92, -72, 97, -60, 112, -53, 134, -50, 164, -52, 204, -58, 240, -64];
  var TIP = 6;                                            // the point of the edge that is the tip
  function spline(q, n) {                                 // Catmull-Rom through the points, n pieces between two
    var o = [], m = q.length / 2, i, j, k, t, a, b, c, d; for (i = 0; i < m - 1; i++) for (j = 0; j < n; j++) { t = j / n; for (k = 0; k < 2; k++) { a = q[max(0, i - 1) * 2 + k]; b = q[i * 2 + k]; c = q[(i + 1) * 2 + k]; d = q[min(m - 1, i + 2) * 2 + k]; o.push(b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))); } } o.push(q[q.length - 2], q[q.length - 1]); return o;
  }
  // tongues: a border between two tones is cut into long points that all lean the way the water runs. s along the edge, d away from it -> 0..1
  function tongue(s, d, len, lean) { var p = mod((s + d * lean) / len, 1); p = p < 0.72 ? p / 0.72 : (1 - p) / 0.28; return p * sqrt(p); }
  // the town along the wave: angle round its middle, width, height, kind
  var ROUND = [0.86, 26, 14, 0, 1.34, 34, 13, 1, 1.8, 24, 16, 0, 2.22, 32, 14, 1, 2.68, 24, 17, 0, 3.12, 28, 15, 2, 3.6, 20, 27, 3, 3.98, 28, 14, 1, 4.32, 22, 16, 0, 4.94, 34, 14, 1, 5.72, 30, 14, 1];
  var TX = 116, TY = -78, TRX = 108, TRY = 76;             // the street: a ring round the eye of the wave
  function street(X, Y) { X = (X - TX) / TRX; Y = (Y - TY) / TRY; return sqrt(X * X + Y * Y); }
  var LIT = null, DIM = null, NIGHTLY = null, FARLY = null;
  function houses(p, u) {
    var i, n, t, x, y, a, c, s; for (i = 0, n = 0; i < ROUND.length; i += 4, n++) {
      t = ROUND[i] + u * 0.05; x = TX + TRX * cos(t); y = min(-3, TY + TRY * sin(t)); a = mod(rnd(M.atan2(-cos(t) / TRX, sin(t) / TRY) / (PI / 8)), 16);
      x = rnd(x); y = rnd(y); c = at(p, x, y); if (y > SY0 && (!c || c === N[2] || c === N[3])) continue; s = -DIR[a * 2 + 1] * (MX - x) + DIR[a * 2] * (MY - y);
      house(p, x, y, a, ROUND[i + 1], ROUND[i + 2], ROUND[i + 3], y > -44 ? DIM : LIT, n + 5, s);
    }
  }
  function* wave(n, u) {
    var q = [], i, y, e = u < 0.6 ? u / 0.6 : (u - 0.6) / 0.4, E0 = u < 0.6 ? EDGE0 : EDGE1, E1 = u < 0.6 ? EDGE1 : EDGE2, p = pic(SX0, SY0, SW, SH), len = [0], c = [], k, a;
    e = e * e * (3 - 2 * e); for (i = 0; i < E0.length; i++) q.push(E0[i] + (E1[i] - E0[i]) * e);
    q = spline(q, 5); for (i = 2; i < q.length; i += 2) len.push(len[len.length - 1] + M.hypot(q[i] - q[i - 2], q[i + 1] - q[i - 1]));
    for (y = 0; y < SH; y += 8) { water(p, q, len, u, y, min(SH, y + 8)); yield; }
    moon(p); yield; houses(p, u); yield;
    // the claws of the crest. They are few, and each is as long as a house
    for (i = 0; i < CLAWS.length; i += 5) { k = rnd(CLAWS[i] * 5) * 2; a = M.atan2(q[k + 3] - q[k + 1], q[k + 2] - q[k]); claw(c, q[k], q[k + 1], a + CLAWS[i + 1], CLAWS[i + 2], CLAWS[i + 3], CLAWS[i + 4]); }
    yield; inkClaws(p, c, 0, S[5], T[4]); yield; k = TIP * 10; if (u < 0.5) for (i = 0; i < FLUNG.length; i += 3) if ((a = at(p, rnd(q[k] + FLUNG[i]), rnd(q[k + 1] + FLUNG[i + 1]) + 3)) === N[2] || a === N[3]) box(p, rnd(q[k] + FLUNG[i]), rnd(q[k + 1] + FLUNG[i + 1]), FLUNG[i + 2], FLUNG[i + 2] + 1, S[5]);
    yield; A.sea[n] = bake(p);
  }
  // where on the edge, which way from it, how long, how wide, how it bends
  var CLAWS = [4.45, -0.3, 27, 5, 0.95, 5.6, 0.1, 15, 4, 0.9];
  var FLUNG = [18, 9, 2, 14, 17, 1, 25, 15, 1, 9, 24, 2, 21, 27, 1];                          // drops thrown ahead of the tip
  function water(p, q, len, u, ya, yb) {
    var m = q.length / 2, i, j, x, y, X, Y, x0, y0, dx, dy, t, d, b, s, c, bt, w, v, o;
    // The nearest piece of the edge. Pieces that cannot be nearer than the one found for the pixel before are passed over, and which rows cross the edge is worked out once a row.
    var n = m - 1, S0 = new Float64Array(n * 9), k, e = 0, f, xs, row = new Float64Array(n);
    for (i = 0, k = 0; i < n; i++, k += 9) { x0 = q[i * 2]; y0 = q[i * 2 + 1]; dx = q[i * 2 + 2] - x0; dy = q[i * 2 + 3] - y0; S0[k] = x0; S0[k + 1] = y0; S0[k + 2] = dx; S0[k + 3] = dy; S0[k + 4] = dx * dx + dy * dy; S0[k + 5] = min(x0, x0 + dx) - 0.001; S0[k + 6] = max(x0, x0 + dx) + 0.001; S0[k + 7] = min(y0, y0 + dy) - 0.001; S0[k + 8] = max(y0, y0 + dy) + 0.001; }
    for (y = ya; y < yb; y++) {
      Y = y + SY0 + 0.5; xs = [];
      for (i = 0, k = 0; i < n; i++, k += 9) { y0 = S0[k + 1]; dy = S0[k + 3]; if ((y0 > Y) !== (y0 + dy > Y)) xs.push(S0[k] + (Y - y0) / dy * S0[k + 2]); d = Y < S0[k + 7] ? S0[k + 7] - Y : Y > S0[k + 8] ? Y - S0[k + 8] : 0; row[i] = d * d; }
      f = Y >= y0 + dy;
      for (x = 0, o = y * SW; x < SW; x++, o++) {
      X = x + SX0 + 0.5; b = 1e9; c = false;
      k = e * 9; t = cl(((X - S0[k]) * S0[k + 2] + (Y - S0[k + 1]) * S0[k + 3]) / S0[k + 4]); d = X - S0[k] - S0[k + 2] * t; w = Y - S0[k + 1] - S0[k + 3] * t; v = (d * d + w * w) * 1.000001 + 1e-6; if (!(v < 1e9)) v = 1e9;
      for (i = 0, k = 0; i < n; i++, k += 9) {
        if (row[i] > v) continue; d = X < S0[k + 5] ? S0[k + 5] - X : X > S0[k + 6] ? X - S0[k + 6] : 0; if (d * d + row[i] > v) continue;
        x0 = S0[k]; y0 = S0[k + 1]; dx = S0[k + 2]; dy = S0[k + 3]; t = cl(((X - x0) * dx + (Y - y0) * dy) / S0[k + 4]); d = X - x0 - dx * t; w = Y - y0 - dy * t; d = d * d + w * w; if (d < b) { b = d; e = i; s = len[i] + t * (len[i + 1] - len[i]); bt = (i + t) / 5; }
      }
      for (i = 0; i < xs.length; i++) if (X < xs[i]) c = !c;
      if (f) c = !c; d = sqrt(b);
      if (!c) { if (u === 1) v = d < 5 + 7 * tongue(s, d, 58, 0.9) ? T[1] : T[0]; else v = Y > -76 + 5 * sin(X * 0.05) ? N[3] : N[2]; }      // at the end there is no night in the eye: only more sea
      else {
        w = bt < 5.8 ? 2 + 4 * tongue(s, 0, 47, 0) * sm(1.6, 4, bt) : bt < 7.5 ? 2.4 : 1.4 + 1.8 * tongue(s, 0, 64, 0); v = tongue(s, d, 46, bt < TIP ? 1.1 : -1.1);
        if (d < w) v = S[5]; else if (d < w + 1.5) v = T[4];
        else if (d < 7 + 11 * v) v = T[3];
        else if (d < 16 + 20 * v) v = T[2];
        else if (d < 40 + 26 * tongue(s + 20, d, 74, -0.8)) v = T[1]; else v = T[0];
        w = street(X, Y); if (d > 12 && w > 1) v = w < 1.018 ? T[1] : w < 1.17 ? N[0] : T[0];
      }
      p.d[o] = v;
      }
    }
  }
  // the moon: a disc, two flat patches, and the water before it cut into three slices
  function moon(p, dry) {
    var x, y, d, c, X; for (y = -13; y < 13; y++) for (x = -16; x < 16; x++) { X = x + 0.5 + (dry ? 0 : y > 4 ? 1 : y < -6 ? -1 : 0); d = M.hypot(X, y + 0.5); if (d > 12) continue; c = S[5]; if (M.hypot(X + 4, (y + 4) * 1.2) < 4.6 || M.hypot((X - 3) * 0.8, y - 4) < 4.2) c = S[4]; dot(p, MX + x, MY + y, c); }
  }
  // a few stars, each put where the picture is empty
  var STARS = [158, -150, 174, -132, 166, -112, 186, -120, 142, -160, 112, -88, 126, -80, 104, -72, 160, -84, 178, -92, 96, -80, 138, -66];
  function stars(p, q, on) { for (var i = 0; i < q.length; i += 2) if (at(p, q[i], q[i + 1]) === on) dot(p, q[i], q[i + 1], i % 6 ? S[3] : S[5]); }

  // Over the wall: a second lip of sea, a last street of the town the right way up in it, the crest, and night. Rows HY0 .. -164.
  // Its lowest rows belong to the place itself (a tall telephone sees them all the time).
  var HY0 = -352, HH = 188;
  function* high() {
    var p = pic(SX0, HY0, SW, HH), q = [], x, y, X, Y, d, v, lip, top, H = [14, 34, 18, 1, 50, 24, 20, 0, 88, 34, 18, 2, 126, 30, 20, 1, 164, 24, 26, 3, 196, 30, 18, 0], i, C;
    var LIP = [-16, 34, 118, 172, 230], DIP = [20, 13, 22, 15];                                     // four bights, no two alike
    function lipAt(X) { var i = 0, u; while (i < 3 && X >= LIP[i + 1]) i++; u = (X - LIP[i]) / (LIP[i + 1] - LIP[i]) * 2 - 1; return -186 - DIP[i] * (1 - u * u); }
    function topAt(X) { return -262 - 14 * sin(X * 0.034 - 0.5); }
    for (y = 0; y < HH; y++) for (y % 12 === 11 && (yield), x = 0; x < SW; x++) {
      X = x + SX0 + 0.5; Y = y + HY0 + 0.5; lip = lipAt(X); top = topAt(X); d = lip - Y; if (d < 0) continue;
      if (Y < top) { dot(p, X, Y, Y > top - 26 - 5 * sin(X * 0.05) ? N[3] : N[2]); continue; }
      v = d < 2.2 ? S[5] : d < 3.6 ? T[4] : d < 5 + 9 * tongue(X, d, 40, 1) ? T[2] : 0; if (!v) { d = Y - top; v = d < 2 + 3.5 * tongue(X, 0, 61, 0) ? S[5] : d < 6 ? T[4] : d < 8 + 9 * tongue(X, d, 46, 1.1) ? T[3] : d < 16 + 16 * tongue(X, d, 46, 1.1) ? T[2] : T[1]; if (v === T[1] && Y > -226 + 4 * sin(X * 0.06)) v = T[0]; }
      dot(p, X, Y, v);
    }
    yield; for (i = 0; i < H.length; i += 4) house(p, H[i], rnd(lipAt(H[i])) - 14, 0, H[i + 1], H[i + 2], H[i + 3], LIT, i + 40, i < 8 ? 1 : -1); yield;
    C = [70, 1, 88, 1.5, 98, 0.8]; for (i = 0; i < C.length; i += 2) claw(q, C[i], topAt(C[i]) + 1, -0.5, 16 * C[i + 1], 3.6 * C[i + 1], 1.2); inkClaws(p, q, 0, S[5], T[4]);
    stars(p, [20, -300, 44, -330, 70, -280, 98, -316, 120, -286, 150, -324, 172, -296, 4, -334, 132, -340, 186, -334, 84, -344, 58, -306], N[2]); A.high = bake(p);
  }
  // The block of water at the end of the roof, its cut face at x 0. It repeats after 400 units.
  var BX0 = -14, BW = 128, BH = 400, DW = 96;
  function* block() {
    var p = pic(BX0, 0, BW, BH), x, y, d, v, i, q = [], H = [30, 32, 16, 1, 72, 24, 20, 0, 118, 32, 16, 2, 160, 30, 18, 1, 204, 24, 22, 0, 244, 26, 22, 3, 288, 34, 16, 1, 330, 24, 18, 0, 370, 32, 16, 1];
    for (y = 0; y < BH; y++) for (y % 24 === 23 && (yield), x = 0; x < BW - 14 - 14 * tongue(y, 0, 100, 0); x++) { d = tongue(y, x, 80, 0.9); v = x < 2 ? S[5] : x < 4 ? T[4] : x < 7 + 4 * d ? T[3] : x < 13 + 10 * d ? T[2] : x < 47 ? T[1] : T[0]; dot(p, x, y, v); }
    yield;                                                                                                        // three long glints, as on a pane
    for (i = 0; i < 4; i++) { y = 20 + i * 100; poly(p, [12, y + 50, 47, y + 15, 47, y + 25, 12, y + 60], T[2]); poly(p, [12, y + 64, 47, y + 29, 47, y + 32, 12, y + 67], T[2]); }
    for (i = 0; i < H.length; i += 4) house(p, 47, H[i], 12, H[i + 1], H[i + 2], H[i + 3], LIT, i + 9, 1); yield;
    for (i = 0; i < 5; i++) claw(q, 1, 26 + i * 80, -PI / 2 - 0.5, 9, 2.4, -1.4); inkClaws(p, q, 0, S[5], T[4]); A.block = bake(p); yield;
    // the water behind it, as often as it is wanted: a street that is farther off, its lamps dim
    p = pic(0, 0, DW, BH); H = [44, 30, 16, 1, 112, 24, 20, 0, 206, 26, 20, 3, 296, 32, 15, 1, 352, 22, 18, 0]; for (y = 0; y < BH; y++) for (x = 0; x < DW; x++) dot(p, x, y, x > 30 + 20 * tongue(y, x, 100, 0.8) && x < 76 ? T[1] : T[0]);
    for (i = 0; i < H.length; i += 4) house(p, 76, H[i], 12, H[i + 1], H[i + 2], H[i + 3], FARLY, i + 21, 1); A.deep = bake(p);
    // where it stands on the slates: a heap of foam, and its light on the wet roof. Rows -8 .. 34
    p = pic(-16, -8, 132, 42); q = [-9, 4, 2, 1, 1, 6, 10, 3, 4, 30, 5, 3, 37, 3, 5, 45, 5, 3, 74, 4, 4, 81, 5, 3, 104, 4, 5];
    poly(p, [2, -8, 116, -8, 116, 6, 2, 6], T[1]); box(p, 0, 6, 116, 1, S[5]); box(p, 2, 7, 114, 1, T[4]); for (i = 0; i < q.length; i += 3) disc(p, q[i], q[i + 1] + 1.6, q[i + 2], T[4]); for (i = 0; i < q.length; i += 3) disc(p, q[i], q[i + 1], q[i + 2], S[5]);
    box(p, 4, 14, 60, 2, T[3]); box(p, 16, 19, 74, 2, T[2]); box(p, 24, 26, 44, 3, T[2]); A.foot = bake(p);
  }

  // ================================================================ it comes down: seven drawings, in flat colours like cut paper
  var FW = 230, FY0 = -176, FH = 214, HITX = 96;           // HITX: where it strikes
  // falling water above a lip that hangs in bights from claw to claw (D: where, how long, how wide): a white border, and long tongues of the three tones above it
  function* curtain(p, D, mid, base, bow, turn) {
    var x, y, X, Y, d, v, i, u, l, q = []; function low(X) { return base - bow * (X - mid) * (X - mid); }
    for (i = 0; i < D.length; i += 3) { claw(q, D[i], low(D[i]) - 5, PI / 2 + (mid - D[i]) * 0.006, D[i + 1], D[i + 2], D[i] < mid ? turn : -turn); u = D[i] < mid ? 1 : -1; claw(q, D[i] - u * 9, low(D[i]) - 12, PI / 2 + (mid - D[i]) * 0.006, D[i + 1] * 0.62, D[i + 2] * 0.6, u * turn); } yield; inkClaws(p, q, 0, S[5], T[4]); yield;
    for (x = 0; x < FW; x++) { if (x % 12 === 11) yield; X = x + SX0 + 0.5; for (i = 0; i < D.length - 6 && X >= D[i + 3]; i += 3); u = (X - D[i]) / (D[i + 3] - D[i]) * 2 - 1; l = low(X) - 15 * max(0, 1 - u * u); for (y = 0; y < FH; y++) { Y = y + FY0 + 0.5; d = l - Y; if (d < 0) break; v = d < 3 ? S[5] : d < 5 ? T[4] : d < 8 + 26 * tongue(X, d, 38, 0.14) ? T[3] : d < 24 + 60 * tongue(X + 17, d, 53, -0.1) ? T[2] : T[1]; dot(p, X, Y, v); } }
  }
  function* falling() {
    var p, q, i, x, y, X, Y, a, r, v, f = A.fall = [], L, D;
    function sheet() { q = []; p = pic(SX0, FY0, FW, FH); }
    function end() { f.push(bake(p)); }
    // 0: the crest arrives over your head
    sheet(); yield* curtain(p, [-30, 26, 5, 6, 30, 7, 50, 34, 8, 104, 40, 9, 142, 28, 7, 176, 36, 7, 214, 24, 5], 80, -96, 0.0034, 1.7); yield; end(); yield;
    // 1: the whole weight, claws to the ground
    sheet(); yield* curtain(p, [-40, 40, 8, 14, 52, 11, 78, 40, 9, 126, 58, 13, 172, 44, 10, 226, 40, 8], 92, -34, 0.0042, 1.6); yield; end(); yield;
    // 2: it strikes. Spikes of white out of one point, no two alike
    sheet(); D = [150, 60, 118, 170, 84, 190, 96, 140, 176, 70, 128]; for (y = 0; y < FH; y++) for (y % 12 === 11 && (yield), x = 0; x < FW; x++) {
      X = x + SX0 + 0.5 - HITX; Y = y + FY0 + 0.5 - 2; r = sqrt(X * X + Y * Y * (Y > 0 ? 9 : 1)); a = mod(M.atan2(Y, X) + PI, PI * 2) / PI * 9; i = flo(a); a = abs(a - i - 0.5) * 2; v = D[i % 11]; v = 30 + (v - 30) * (1 - a) * (1 - a); dot(p, X + HITX, Y + 2, r < v ? S[5] : r < v * 1.22 + 5 ? T[4] : r < v * 1.7 + 20 ? T[3] : i & 1 ? T[2] : T[1]);
    } yield;
    D = [0.3, 74, 0.72, 96, 1.2, 110, 1.9, 112, 2.4, 92, 2.86, 70]; for (i = 0; i < D.length; i += 2) claw(q, HITX + cos(-D[i]) * 30, sin(-D[i]) * 30, -D[i], D[i + 1], 10, D[i] < 1.57 ? 1.2 : -1.2); yield; inkClaws(p, q, 0, S[5], T[4]); disc(p, HITX, 2, 46, S[5], 40); yield; end(); yield;
    // 3: white, and what is left of the water in it: seven splinters that all point at you
    sheet(); p.d.fill(S[5]); D = [-2.9, 0.07, 74, -2.45, 0.05, 96, -2, 0.09, 82, -1.5, 0.045, 104, -1.12, 0.08, 78, -0.7, 0.05, 98, -0.22, 0.08, 80]; for (i = 0; i < D.length; i += 3) { a = D[i]; r = D[i + 1]; poly(p, [HITX + cos(a) * D[i + 2], sin(a) * D[i + 2], HITX + cos(a - r) * 330, sin(a - r) * 330, HITX + cos(a + r) * 330, sin(a + r) * 330], T[4]); poly(p, [HITX + cos(a) * (D[i + 2] + 40), sin(a) * (D[i + 2] + 40), HITX + cos(a) * 330, sin(a) * 330, HITX + cos(a + r) * 330, sin(a + r) * 330], T[3]); } yield; end(); yield;
    // 4: the white tears open; what went down comes up again
    sheet(); D = [8, 60, 11, -0.5, 34, 104, 14, -0.3, 64, 82, 12, -0.16, 98, 146, 16, 0.05, 130, 92, 13, 0.2, 160, 116, 14, 0.34, 188, 62, 11, 0.5]; for (i = 0; i < D.length; i += 4) claw(q, D[i], 6, -PI / 2 + D[i + 3] * 0.5, D[i + 1], D[i + 2], D[i + 3] < 0 ? -1.7 : 1.7); yield; inkClaws(p, q, T[2], S[5], T[4]);
    yield; for (y = -18; y < 38; y++) for (y % 16 === 0 && (yield), x = 0; x < FW; x++) { X = x + SX0 + 0.5; if (y > -10 - 6 * abs(sin(X * 0.07))) dot(p, X, y, y > 6 + 5 * tongue(X, y, 50, 2) ? T[4] : S[5]); } yield; end(); yield;
    // 5: it runs off the roof; the last of it is still in the air
    sheet(); for (x = 0; x < FW; x++) { X = x + SX0 + 0.5; a = abs(X - HITX) / 100; L = -4 - 11 * a * a - 3 * abs(sin(X * 0.09)); for (y = flo(L); y < 0; y++) dot(p, X, y, y < L + 2 ? S[5] : T[4]); }
    pools(p, [[2, 0, 120, S[5]], [8, -20, 76, T[4]], [13, 26, 100, T[3]], [19, -34, 90, T[4]], [26, 14, 130, T[3]], [33, -10, 100, T[2]]]);
    D = [10, -34, 3, 28, -78, 2, 42, -24, 2, 56, -112, 3, 74, -52, 2, 88, -140, 2, 104, -88, 4, 118, -30, 2, 132, -122, 2, 146, -62, 3, 164, -96, 2, 182, -40, 3]; for (i = 0; i < D.length; i += 3) drip(p, D[i], D[i + 1], D[i + 2]); end();
    // 6: thin water on an empty roof
    sheet(); pools(p, [[5, 20, 52, T[3]], [12, -50, 44, T[2]], [19, 54, 60, T[3]], [28, -20, 70, T[2]]]); yield; end(); yield;
    // Three more that come between. 7, just before 2: all of it stands on one point, and the first white runs out flat to both sides
    sheet(); p.d.fill(T[1]); D = [-16, 34, T[2], 30, 60, T[3], 66, 78, T[2], 86, 108, T[4], 116, 132, T[2], 138, 170, T[3], 184, 214, T[2]]; for (i = 0; i < D.length; i += 3) poly(p, [D[i], FY0, D[i + 1], FY0, HITX + (D[i + 1] - HITX) * 0.12, 6, HITX + (D[i] - HITX) * 0.12, 6], D[i + 2]);
    box(p, SX0, 6, FW, 32, T[0]); D = [-14, 0, 24, -7, 34, -20, 58, -14, 70, -44, 84, -26, 97, -62, 108, -28, 124, -40, 134, -15, 160, -22, 170, -7, 206, 0, 160, 12, 96, 18, 34, 12]; q = D.slice(); for (i = 1; i < q.length; i += 2) q[i] = q[i] < 0 ? q[i] - 6 : q[i] + 4; poly(p, q, T[4]); poly(p, D, S[5]); q = []; yield; end(); yield;
    // 8, after 3: the white is a sheet that breaks, and through the cracks there is night, and the two of you
    sheet(); p.d.fill(S[5]); D = [[-16, -176, 44, -176, 66, -92, 82, -40, 40, -74, -16, -112], [64, -176, 128, -176, 112, -100, 100, -52, 84, -104], [150, -176, 214, -176, 214, -120, 158, -66, 118, -36, 136, -96], [214, -92, 214, -34, 160, -20, 122, -16, 168, -52], [-16, -84, 34, -46, 74, -20, 24, -22, -16, -36]];
    for (i = 0; i < D.length; i++) { q = D[i]; poly(p, q, T[4]); L = []; X = Y = 0; for (x = 0; x < q.length; x += 2) { X += q[x] / (q.length / 2); Y += q[x + 1] / (q.length / 2); } for (x = 0; x < q.length; x += 2) L.push(q[x] <= SX0 || q[x] >= SX0 + FW ? q[x] : q[x] + (X - q[x]) * 0.16, q[x + 1] <= FY0 ? q[x + 1] : q[x + 1] + (Y - q[x + 1]) * 0.16); poly(p, L, 0); } q = []; yield; end(); yield;
    // 9, before 4: it comes back up as one low wall with a torn top
    sheet(); D = [-10, 54, 11, 10, 76, 12, 32, 50, 10, 56, 96, 14, 80, 66, 12, 98, 128, 17, 120, 74, 13, 142, 104, 14, 166, 58, 11, 188, 84, 13, 210, 50, 10]; for (i = 0; i < D.length; i += 3) claw(q, D[i], 4, -PI / 2 + (D[i] - HITX) * 0.0022, D[i + 1], D[i + 2], D[i] < HITX ? -0.35 : 0.35); yield; inkClaws(p, q, 0, S[5], T[4]);
    yield; for (y = -34; y < 38; y++) for (y % 16 === 0 && (yield), x = 0; x < FW; x++) { X = x + SX0 + 0.5; if (y > -22 - 8 * abs(sin(X * 0.09))) dot(p, X, y, y > 10 + 5 * tongue(X, y, 50, 2) ? T[4] : S[5]); } end();
  }
  function pools(p, q) { var i, s, x; for (i = 0; i < q.length; i++) { s = q[i]; x = HITX + s[1]; box(p, x - s[2] / 2 + 6, s[0], s[2] - 12, 1, s[3]); box(p, x - s[2] / 2, s[0] + 1, s[2], 2, s[3]); box(p, x - s[2] / 2 + 14, s[0] + 3, s[2] - 24, 1, s[3]); } }
  function drip(p, x, y, r) { box(p, x, y - 4, 1, 8, S[5]); box(p, x - 1, y - 1, 3, r + 1, S[5]); if (r > 2) box(p, x, y, 1, 2, T[4]); }
  // What the sea was standing in front of. Nothing: a night, a moon with no water before it, and the town, dry, far below, its lamps lit.
  function* bare() {
    var p = pic(SX0, SY0, SW, SH), i, H = [-4, 26, 14, 0, 26, 32, 10, 1, 58, 22, 16, 0, 86, 26, 12, 2, 118, 34, 11, 1, 146, 20, 22, 3, 172, 30, 11, 1, 198, 22, 14, 0, 222, 28, 11, 1];
    box(p, SX0, SY0, SW, SH, N[2]); for (i = 0; i < SW; i++) box(p, SX0 + i, rnd(-52 - 7 * sin((i + 6) * 0.03)), 1, 60, N[3]); yield; moon(p, true);
    for (i = 0; i < H.length; i += 4) house(p, H[i], 0, 0, H[i + 1], H[i + 2], H[i + 3], NIGHTLY, i + 3, 1);
    stars(p, [10, -150, 34, -120, 24, -92, 58, -158, 62, -104, 76, -134, 132, -92, 140, -148, 158, -120, 176, -96, 182, -152, 46, -72, 92, -84, 190, -74], N[2]); A.bare = bake(p);
  }

  // ================================================================ something touches the standing water
  function* touch() {
    var i, j, k, p, q, x, y, d, a, R0 = [9, 17, 25, 32, 37, 39], len = [7, 15, 22, 27, 29], n; A.ring = []; A.crown = []; A.spur = [];
    for (i = 0; i < 6; i++) { p = pic(-40, -40, 80, 80); yield; for (y = -40; y < 40; y++) for (x = -40; x < 40; x++) { d = M.hypot(x + 0.5, y + 0.5); a = M.atan2(y + 0.5, x + 0.5); for (j = 0; j < 2; j++) { k = R0[i] - j * 8; if (k > 9 && d <= k && d > k - (i < 3 && !j ? 2 : 1) && (!j || i > 1) && mod(a / PI * 1.5 + j * 0.6 + i * 0.13, 1) < 0.72 - i * 0.07) dot(p, x, y, j ? T[3] : i < 3 ? S[5] : T[4]); } } A.ring.push(bake(p)); }
    yield;
    // crowns: fingers of water with a drop at the end; near the end they are drops alone, and stay. j 0: from the front, 1: from the side
    for (j = 0; j < 2; j++) for (i = 0; i < 5; i++) {
      yield; p = pic(j ? -54 : -32, -32, 64, 64); q = []; n = 6; if (i < 3) disc(p, j ? -1 : 0, 0, j ? [5, 8, 7][i] : [4, 5, 3][i], S[5], j ? [8, 14, 16][i] : [4, 5, 3][i]); if (j && i && i < 3) disc(p, 1, 0, [0, 5, 5][i], T[3], [0, 11, 14][i]);
      for (k = 0; k < n; k++) { a = j ? PI + (k - 2.5) * 0.3 : k / n * PI * 2 + 0.35; d = len[i] * (k & 1 ? 0.72 : 1) * (j ? 1.4 : 1); y = j ? (k - 2.5) * len[i] * 0.24 : 0; if (i && i < 3) claw(q, cos(a) * d * (j ? 0.2 : 0.5), y + sin(a) * d * 0.5 * (1 - j), a, d * (j ? 0.8 : 0.5), 1.4, j ? (2.5 - k) * 0.35 : 0.01); disc(p, cos(a) * d, y + sin(a) * d, i && !(k & 1) ? 2 : 1.2, S[5]); if (i > 2) dot(p, cos(a) * d * 0.7, y + sin(a) * d * 0.7, T[4]); }
      inkClaws(p, q, 0, S[5], T[4]); (j ? A.spur : A.crown).push(bake(p));
    }
  }

  // ================================================================ the roof underfoot: seven rows of slates, as wide as doors, in two tones
  // They are drawn anew each frame, row of pixels by row of pixels, so that a joint is a straight line of even steps wherever the camera stands.
  var ROWS = [0, 4, 9, 15, 22, 31, 42, 56];
  function slates(g, cx, fy, shine) {
    var H = R.Pal.hex, base = H[shine ? S[1] : N[2]], other = H[shine ? S[2] : S[1]], wet = H[shine ? S[3] : S[2]], pool = H[shine ? S[4] : S[2]], line = H[N[0]], r, y, s, o, k, k0, k1, a, b, t;
    fy = rnd(fy); g.fillStyle = line; g.fillRect(0, fy - 1, 180, 1);
    for (r = 0; r < 7; r++) { o = r & 1 ? 15 : 0;
      for (y = ROWS[r]; y < ROWS[r + 1]; y++) {
        if (y === ROWS[r + 1] - 1) { g.fillStyle = line; g.fillRect(0, fy + y, 180, 1); continue; }
        s = 1 + (y + 0.5) / DEPTH; k0 = flo((cx + 90 - 90 / s + o + 600) / 30); k1 = flo((cx + 90 + 90 / s + o + 600) / 30); g.fillStyle = base; g.fillRect(0, fy + y, 180, 1);
        for (k = k0; k <= k1; k++) { t = (k * 5 + r * 3) % 7; a = rnd((k * 30 - 600 - o - cx - 90) * s + 90); b = rnd(((k + 1) * 30 - 600 - o - cx - 90) * s + 90);
          if (t === 1 || t === 4) { g.fillStyle = t === 1 && y === ROWS[r] ? wet : other; g.fillRect(a, fy + y, b - a, 1); }                                   // the wet edge of one that lies a little higher
          if (t === 4 && r > 0 && y - ROWS[r] === (r > 3 ? 3 : 2)) { g.fillStyle = pool; g.fillRect(a + rnd(6 * s), fy + y, rnd(12 * s), 1); }              // water standing in a hollow
          g.fillStyle = line; g.fillRect(a, fy + y, 1, 1); }
      }
    }
  }
  // Under the last slates: the gutter, the drop, and very far down the street, dry, at night. In its one patch of light stands the boat, on its keel; until it is wanted above.
  function depth() {
    var p = pic(-70,56,320,52), i, H = [-52,34,9,1,-18,22,13,0,18,30,8,1,146,24,14,0,182,34,8,1,216,22,12,0]; box(p,-70,56,320,52, N[0]); box(p,-70,56,320,1, S[3]); box(p,-70,57,320,2, S[1]);
    for (i = 0; i < H.length; i += 4) house(p, H[i], 88, 0, H[i + 1], H[i + 2], H[i + 3], NIGHTLY, i + 60, 1); box(p, -70, 88, 320, 20, N[1]); box(p, -70, 88, 320, 1, N[2]);
    disc(p, 84, 97, 34, N[3], 6); disc(p, 84, 97, 24, S[2], 4); box(p, 112, 70, 1, 27, S[1]); box(p, 107, 70, 6, 1, S[1]); box(p, 106, 71, 3, 3, G[4]); box(p, 105, 74, 5, 1, S[1]); return p;
  }
  // the ridge behind the fight: a row of round tiles, and a chimney far out on either side
  function ridge() {
    var p = pic(-150, -40, 484, 42), x, i; for (x = -150; x < 334; x += 12) { box(p, x, -2, 11, 3, S[1]); box(p, x + 1, -3, 9, 1, S[2]); box(p, x + 11, -2, 1, 3, N[0]); box(p, x, 0, 12, 2, N[0]); }
    for (i = 0; i < 2; i++) { x = i ? 228 : -70; box(p, x, -24, 18, 24, N[2]); box(p, i ? x : x + 12, -24, 6, 24, S[1]); box(p, x - 2, -28, 22, 4, S[1]); box(p, x - 2, -29, 22, 1, S[2]); box(p, x + 1, -36, 5, 7, N[2]); box(p, x + 11, -34, 5, 5, N[2]); box(p, x + 1, -36, 5, 1, S[2]); box(p, x + 11, -34, 5, 1, S[2]); }
    return p;
  }
  // the moon on the wet slates: five bars, the longest in the middle
  function glade() { var p = pic(-20, 0, 40, 40); box(p, -7, 2, 13, 1, S[4]); box(p, -14, 6, 25, 2, S[2]); box(p, -4, 6, 11, 1, S[4]); box(p, -9, 12, 21, 2, S[2]); box(p, -15, 19, 24, 2, S[1]); box(p, -6, 19, 11, 1, S[3]); box(p, -8, 27, 19, 2, S[1]); return p; }
  // ================================================================ the rain that has stopped: one sheet of drops, 240 x 200 units, that repeats
  function beads(n, seed, l, c, tip) { var p = pic(0, 0, 240, 200), i, x, y, j; for (i = 0; i < n; i++) { x = flo((i + 0.15 + 0.7 * LAT[i * 7 + seed]) / n * 240); y = flo(mod(i * 0.618 + LAT[i * 5 + seed] * 0.12, 1) * 200); for (j = 0; j < l; j++) dot(p, x, mod(y - j, 200), j ? c : tip); } return bake(p); }
  // The boat, the right way up as it was drawn; it hangs keel to the water. A lantern on a pole, and somebody with your hood who rows on.
  var BOAT = [
    '.yyy......................',
    'yyLyy......mmm............',
    'yLLLy.....mwwmm...........',
    'yyLyy.....mwkkm...........',
    '.yyy......mmkkm........ww.',
    '..d.......mmmm........ww..',
    '..d......mmmmmdww....w....',
    '..d.....mmmmmddd.www......',
    'wwdww...mmmmmddd...www..ww',
    '.wwwwwwwwwwwwwwwwwwwwwwww.',
    '..mmmmmmmmmmmmmmmmmmmmmm..',
    '...dddddddddddddddddddd...',
    '.....kddddddddddddddk.....'];

  // ================================================================
  function* build(z) {                                    // yields between layers: see warm() in paint7.js
    var a, p; Z = z; if (!LAT) { yield* lattice(); yield; } PXN = 0; A = a = { sea: [] };
    FARLY = { w: T[2], s: T[1], r: T[2], q: T[1], e: T[3], l: G[2], n: T[0] }; LIT = { w: T[2], s: T[1], r: T[3], q: T[2], e: T[4], l: G[4], n: T[0] }; DIM = { w: T[1], s: T[0], r: T[1], q: T[0], e: T[2], l: G[2], n: T[0] }; NIGHTLY = { w: N[1], s: N[1], r: N[1], q: N[1], e: N[1], l: G[4], n: N[2] };
    yield* wave(0, 0); yield; yield* wave(NS - 1, 1); yield;                                                // the first and the last; those between follow (see `between`)
    yield* high(); yield;
    a.ridge = spr(ridge(), 1); a.depth = spr(depth(), 0.4); a.glade = spr(glade(), SP); yield;
    p = pic(0, 0, 26, 13); letters(p, 0, 0, BOAT, { y: G[3], L: G[4], m: W[3], w: W[4], d: W[2], k: N[0] }, true); a.boat = bake(p);
    a.far = [beads(16, 3, 3, T[2], T[3]), beads(16, 3, 16, T[2], T[3])]; a.mid = [beads(9, 41, 4, T[3], S[5]), beads(9, 41, 22, T[3], S[4])]; a.fore = beads(5, 77, 34, S[3], S[5]); yield;
    R.Art.PLACE7[2].px = PXN; late();
    // The place is ready. What only the showpiece, a climb or a touch can ask for follows, while there is time. Somebody who
    // comes back at once is waiting for the picture (prep): then it is over here, and back() goes on with it in quiet moments.
    while (LATE) { yield; if (Z.hurry) return; later(); }
  }
  function* between() { for (var i = 1; i < NS - 1; i++) { yield* wave(i, i / (NS - 1)); yield; } }
  var LATE = null, LGEN = null, LREST = 0, ORDER = ['waves', 'block', 'touch', 'bare', 'fall'];
  function late() { LGEN = { waves: between(), block: block(), touch: touch(), bare: bare(), fall: falling() }; LATE = ORDER.slice(); }
  function need(k) { var i = LATE ? LATE.indexOf(k) : -1; if (i < 0) return; while (!LGEN[k].next().done); LATE.splice(i, 1); R.Art.PLACE7[2].px = PXN; if (!LATE.length) LATE = LGEN = null; }      // at once
  function later() { if (LATE && LGEN[LATE[0]].next().done) need(LATE[0]); }                      // one small step
  function wants(F, q, tl) { if (!LATE) return; while (LATE && !A.sea[shown]) if (LGEN.waves.next().done) need('waves'); if (q) need('block'); if (tl) need('touch'); if (F > 0) { need('fall'); need('bare'); } }
  // On a slow machine a step is felt, so: only when nothing moves, and six times as long a rest after it.
  function quietly(ok) { var t; if (!LATE || !ok) return; t = performance.now(); if (t < LREST) return; do later(); while (LATE && performance.now() - t < 2); LREST = performance.now(); LREST += max(30, (LREST - t) * 6); }

  // ================================================================ every frame
  // mt: a clock that runs only while the two of them move. rate: 0 still .. 1 a dash.
  // What the stage may ask for, in st.opts (or in o):
  //   side   { x, d, y }   the sea stands at the end of the roof with its face at x; d 1 = it lies to the right of x, -1 to the left. y (or nothing): how far its face has run down past them
  //   fall   0..1          the wall comes down (0.6 s suits it) and is gone at 1. The picture depends on nothing else, so it may run at any speed, both ways
  //   splash { x, y, t }   or a list (4 are drawn): x in the world, y from the floor (up is minus), t seconds since the touch. Within 16 of side.x it is on the side
  //   bodies [{ x, y }]    only if others than st.p and st.r are to burst the drops
  var ST = null, mt = 0, rate = 0, lastT = -1, px = 0, py = 0, rx = 0, ry = 0, lcx = 0, shown = 0, seen = false, wait = 0, real = 0, bx = 46, NA = [1, 1];
  function opt(o, k) { return o[k] !== undefined ? o[k] : ST && ST.opts ? ST.opts[k] : undefined; }
  function step(k) { return min(NS - 1, flo(k * (NS - 1) + 0.3)); }
  function motion(t, cx, k) {
    var dt = t - lastT, v = 0, p, r, n = step(k), now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0; lastT = t;
    if (n !== shown && (abs(n - shown) > 1 && (dt < 0 || dt > 0.2 || n < shown || abs(n - shown) > 2))) shown = n;
    if (dt < 0 || dt > 0.2) dt = 0; DT = dt;
    if (ST) { p = ST.p; r = ST.r; if (dt > 0) { v = min(30, abs(p.x - px) + abs(p.y - py) + abs(r.x - rx) + abs(r.y - ry)); if (p.clip !== 'idle' || r.clip !== 'idle') mt += dt * 0.1; } px = p.x; py = p.y; rx = r.x; ry = r.y; }
    else if (dt > 0) { v = abs(cx - lcx); if (v < 0.3) v = 0; }
    if (v < 0.02) v = 0; mt += v / 230; v = min(1, v / max(dt, 0.0166) / 300); rate += (v - rate) * (v > rate ? 0.5 : 0.3); if (!v && rate < 0.03) rate = 0;
    // when it leans: behind an impact drawing (see LOOK7), else in a rush of the camera
    if (n !== shown) { wait += dt; if (dt > 0 && abs(cx - lcx) / dt > 150 || wait > 6 && rate > 0.4) { shown = n; wait = 0; } } else wait = 0;
    lcx = cx; p = now - real; real = now; bx += min(0.05, max(0, p)) * 2.6; if (bx > 230) bx = -60;
  }
  var DT = 0, RAIN = 1;                                   // RAIN 0..1: after the fall it comes back within a second, a few drops first
  // people who asked for less motion get the fall without its glare
  function calm() { try { return !!(R.Save && R.Save.data && R.Save.data.settings && R.Save.data.settings.calm) || typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function hidden(k) { shown = step(k); wait = 0; }
  function sheets(g, cv, x, y, fy) { var i, j; x = -mod(x, 240); y = mod(y, 200) - 200 + mod(fy, 200) - 200; for (j = 0; j < 4; j++) if (y + j * 200 > -200 && y + j * 200 < fy + 40) for (i = 0; i < 2; i++) if (x + i * 240 < 180) g.drawImage(cv, half(x + i * 240), half(y + j * 200), 240, 200); }
  function rain(g, q, cx, p, sp, fy) { sheets(g, q[rate > 0.35 ? 1 : 0], cx * p, mt * sp, fy); }                 // hanging, or running
  // ---------------------------------------------------------------- the block at the end of the roof
  // y: how far its face has run down past them. Its picture runs with it, and begins again after BH
  function strips(g, cv, x, w, r, fy, lean) {
    var i, y, h, n; if (lean > 0) for (y = 8, i = 0; i < 56 && y > -fy - 6; i++) { h = i * 4 - 8; n = 1 + lean * max(0, h) / 300; y -= 4 * n; g.drawImage(cv, 0, mod(BH - (i + 1) * 4 - r, BH), w, 4, half(x - lean * max(0, h) * h / 230), y, w, 4 * n + 0.5); }      // it bows over the roof
    else for (y = 8 + r; y > -fy - 8; y -= BH) g.drawImage(cv, x, y - BH, w, BH);
  }
  function blockAt(g, q, cx, fy, lean) {
    var x = half(q.x - cx), d = q.d < 0 ? -1 : 1, a = A, n, r = rnd(mod(q.y || 0, BH) / 4) * 4 % BH; if (d > 0 ? x > 196 : x < -16) return; if (lean <= 0) r = rnd(mod(q.y || 0, BH)) % BH;
    g.save(); g.translate(x, fy); g.scale(d, 1); g.save(); g.beginPath(); g.rect(-400, -fy - 8, 800, fy + 16); g.clip();
    for (n = 84; (d > 0 ? x + n - 60 < 180 : x - n + 60 > 0) && n < 500; n += DW) strips(g, a.deep, n, DW, (r + n * 2) % BH >> 2 << 2, fy, lean);      // it has come in over the roof: more of the same water behind its face
    strips(g, a.block, BX0, BW, r, fy, lean); g.restore();
    if (lean < 0.9) { for (n = 100; d > 0 ? x + n < 180 : x - n > 0; n += 100) g.drawImage(a.foot, 18, 0, 100, 42, n, -8, 100, 42); g.drawImage(a.foot, -16, -8, 132, 42); } g.restore();
  }
  // ---------------------------------------------------------------- something touches the water
  var SPX = new Float64Array(16), SPN = 0;                // x, y, the camera when it began, the age it was seen at
  var ONE = [null];
  function touches(s) { if (!s) return null; if (s.length === undefined) { ONE[0] = s; return ONE; } return s; }
  function camOf(s, cx) { var i; for (i = 0; i < 16; i += 4) if (SPX[i] === s.x && SPX[i + 1] === s.y && s.t >= SPX[i + 3] - 0.5) { SPX[i + 3] = s.t; return SPX[i + 2]; } i = SPN; SPN = (SPN + 4) % 16; SPX[i] = s.x; SPX[i + 1] = s.y; SPX[i + 2] = cx; SPX[i + 3] = s.t; return cx; }
  function onSide(s, q) { return !!q && abs(s.x - q.x) < 16; }
  function touched(g, list, q, cx, fy, when, sea, sx) {         // when 0: on the wall; 1: out of the side. Always behind the two of them: no drop lies on a face
    var i, j, s, x, y, t, r, w, sd, d, a = A, u, v, n = min(4, list.length), c0; for (i = 0; i < n; i++) {
      s = list[i]; if (!s || !(s.t >= 0) || s.t > 3) continue; t = s.t; sd = onSide(s, q); if (sd !== !!when) continue; y = half(fy + s.y); d = sd && q.d < 0 ? -1 : 1; if (sd) x = half(q.x - cx); else { c0 = camOf(s, cx); x = half(s.x - c0 - (cx - c0) * SP); }
      if (x < -50 || x > 230 || y < -50) continue;
      w = 2.2 * M.exp(-t * 2.4) * (i < 2 ? 1 : 0); if (w > 0.25) for (j = -11; j < 11; j++) { u = half(sin(j * 1.15 + t * 34) * w * (1 - abs(j) / 13)); if (!u) continue;                          // the water shivers, and the lamps in it
        if (sd) { v = min(BH - 2, mod(BH - 8 + s.y + j * 2 - (q.y || 0), BH)); g.save(); g.translate(x, 0); g.scale(d, 1); g.drawImage(a.block, 18, flo(v), 46, 2, 4 + u, y + j * 2, 46, 2); g.restore(); }
        else { v = flo(s.y + j * 2 - SY0); if (v < 0 || v > SH - 2) continue; r = flo(x - sx) - 26; if (r < 2 || r > SW - 55) continue; g.drawImage(sea, r, v, 52, 2, x - 26 + u, y + j * 2, 52, 2); } }
      j = t < 0.05 ? 0 : t < 0.12 ? 1 : t < 0.22 ? 2 : t < 0.36 ? 3 : t < 0.56 ? 4 : 5; if (t < 0.9) { if (sd) { g.save(); g.translate(x + 4 * d, y); g.scale(d, 1); g.drawImage(a.ring[j], 40, 0, 40, 80, 0, -40, 40, 80); g.restore(); } else g.drawImage(a.ring[j], x - 40, y - 40, 80, 80); }
      crownAt(g, a, t, x, y, sd, d);
    }
  }
  // pulled out towards us; then it hangs, as everything here does, and is drawn back in
  function crownAt(g, a, t, x, y, sd, d) {
    var j = t < 0.05 ? 0 : t < 0.11 ? 1 : t < 0.2 ? 2 : t < 0.36 ? 3 : 4, s = t > 2.2 ? 1 - (t - 2.2) / 0.5 : 1; if (s <= 0) return;
    if (j === 4) s *= 1 + 0.1 * min(1, (t - 0.36) * 4); j = t > 2.5 ? 2 : t > 2.4 ? 3 : j;
    g.save(); g.translate(x, y); g.scale((sd ? d : 1) * s, s); g.drawImage((sd ? a.spur : a.crown)[j], sd ? -54 : -32, -32, 64, 64); g.restore();
  }
  // ---------------------------------------------------------------- the fall. Times of the drawings; all else is a function of f alone
  var KEY = [0.2, 0.32, 0.42, 0.49, 0.6, 0.75, 0.88, 1.01], THROWN = 16;
  function drawingAt(f) { var i = 0; while (f >= KEY[i]) i++; return i - 1; }                    // -1: it leans; 0..6
  function leanOf(f) { var u = f / 0.32; return u < 0.18 ? -0.06 * sin(u / 0.18 * PI) : 2.7 * M.pow((u - 0.18) / 0.82, 1.6); }      // it draws breath, then comes
  function leaning(g, cv, x, fy, k) {                     // the top comes at us: it grows with its height
    var i, h, s, y = 2, H = 7; for (i = 0; i < 26; i++) { h = i * H; s = 1 + k * h * h / 32400 * 0.9; y -= H * s; g.drawImage(cv, 0, SH - (i + 1) * H, SW, H, x - (s - 1) * 100, fy + y, SW * s, H * s + 0.5); if (fy + y < -4) break; }
  }
  function plate(g, i, cx, fy, dy, s) {                   // a drawing of the fall; where the floor has sunk it is pulled up to the top of the picture
    var h = FH, w = FW, y = fy + FY0 + dy, x = half(SX0 - cx * SP); if (s !== 1) { dy = y - h * (s - 1) * 0.82; h = dy + h * s; dy = min(0, dy); g.drawImage(A.fall[i], x + (HITX - SX0) * (1 - s), dy, w * s, h - dy); return; } if (y > 0) g.drawImage(A.fall[i], x, 0, w, y + h); else g.drawImage(A.fall[i], x, half(y), w, h);
  }
  function runoff(g, f, cx, fy) {                         // the drops fall out of the air, the floor empties to both sides
    var cv = A.fall[5], n = -FY0 - 18, x = half(SX0 - cx * SP), u = (f - 0.75) / 0.13, s = 1 + 0.7 * u * u, m = x + HITX - SX0; if (f > 0.75) g.drawImage(cv, 0, 0, FW, n, x, half(fy + FY0 - 14 + u * 90), FW, n);
    g.drawImage(cv, 0, n + 18, FW, FH - n - 18, half(m - (m - x) * s), fy, FW * s, FH - n - 18); u = half(u * u * 17); if (u < 18) g.drawImage(cv, 0, n, FW, flo(18 - u), half(m - (m - x) * s), fy - 18 + u, FW * s, flo(18 - u));
  }
  function thrown(g, f, cx, fy) {                         // drops: out of the blow, up, over and away, or straight up into nothing when it runs back
    var i, u = (f - 0.44) / 0.44, a, v, x, y, s; if (u <= 0 || u >= 1) return; g.fillStyle = R.Pal.hex[P7.steel[5]];
    for (i = 0; i < THROWN; i++) { a = PI + 0.12 + Z.rnd(i, 1, 9) * (PI - 0.24); v = 70 + 150 * Z.rnd(i, 2, 9); x = HITX - 16 + SX0 + 16 + cos(a) * v * u * 1.25; y = 4 + sin(a) * v * u * 1.5 + 175 * u * u; s = i % 4 ? 1 : 2; if (y > 26) continue; g.fillRect(rnd(x), rnd(fy + y), s, s * (u < 0.5 ? 3 : 2)); }
  }

  // Lightning is one short step up of every tone, however long the flash is asked for; never over the dry town, which is a quiet picture
  var FL = 0, FT = 9;
  function strike(f, F) { if (f > FL + 0.2) FT = 0; else FT += DT; FL = f; return f > 0.3 && FT < 0.22 && !F ? 1 : 0; }
  function back(g, t, cx, fy, o) {
    var a = A, k = o.k || 0, f = o.flash || 0, x, y, s, F = cl(opt(o, 'fall') || 0), q = opt(o, 'side'), dr = drawingAt(F), l, tl = touches(opt(o, 'splash')); motion(t, cx, k); f = strike(f, F); RAIN = F > 0 ? 0 : min(1, RAIN + DT * 1.4); wants(F, q, tl); quietly(!rate && !F && !q && !tl && !(ST && ST.busy)); s = dr >= 3 ? a.bare : a.sea[shown]; seen = true;
    x = half(SX0 - cx * SP); y = fy + SY0;
    if (fy + (dr >= 3 ? SY0 : HY0) > 0) { g.fillStyle = R.Pal.hex[N[2]]; g.fillRect(0, 0, 180, fy); }
    if (dr >= 3) g.drawImage(s, x, y, SW, SH);
    else {
      if (F > 0) { l = leanOf(F); leaning(g, s, x, fy, l); } else g.drawImage(s, x, y, SW, SH);
      if (fy > 160) g.drawImage(a.high, x, fy + HY0, SW, HH);
    }
    if (f > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.7; g.drawImage(s, x, y, SW, SH); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }      // lightning: every tone one step up
    if (shown > 3 && dr < 0 && F < 0.05) { l = (bx + 60) / 290 * PI * 2; l = 122 + 11 * sin(l); g.drawImage(a.boat, rnd(l - 13 - cx * SP), rnd(fy - (shown > 4 ? 88 : 93) + (l - 122) * (l - 122) * 0.03), 26, 13); }      // it hangs from the roof of the eye
    if (tl && F < 0.05) touched(g, tl, q, cx, fy, 0, s, x);
    if (!F && RAIN > 0.4) { rain(g, a.far, cx, 0.3, 150, fy); g.drawImage(s, MX - 12 - SX0, MY - 12 - SY0, 24, 24, x + MX - 12 - SX0, fy + MY - 12, 24, 24); }      // none before the moon
    put(g, a.ridge, cx, fy); roof(g, cx, fy, f > 0 || F > 0.6 && F < 0.8, F);
    if (q && dr < 1) { blockAt(g, q, cx, fy, F > 0.05 ? (F - 0.05) * 3.4 : 0); if (tl && F < 0.05) touched(g, tl, q, cx, fy, 1); }
    if (!F && RAIN > 0.8) rain(g, a.mid, cx, 0.8, 250, fy);
    if (dr === 0) plate(g, 0, cx, fy, (F - KEY[0]) * 150 - 8, 1); if (dr === 6) plate(g, 6, cx, fy, 0, 1);
  }
  function roof(g, cx, fy, lit, F) {
    var i, n, u, v, e, x, y; slates(g, cx, fy, lit);
    if (fy + 56 < g.canvas.height) { put(g, A.depth, cx, rnd(fy)); if (shown < 4) { g.save(); g.translate(half(71 - cx * 0.4), rnd(fy) + 98); g.scale(1, -1); g.drawImage(A.boat, 0, 0); g.restore(); } }
    g.drawImage(A.glade.cv, half(MX - cx * SP - 20), fy, 40, 40);
    // drops that had just struck when it stopped: small crowns of water
    if (F) return; n = rnd(6 * RAIN); for (i = 0; i < n; i++) { u = mt * 7 + i * 0.37; v = u - flo(u); e = flo(u) * 31 + i; x = rnd(Z.rnd(e, i, 3) * 184 - 2); y = Z.rnd(e, i, 4); y = rnd(fy + 3 + y * y * 28); crown(g, x, y, v); }
  }
  function crown(g, x, y, v) { g.fillStyle = R.Pal.hex[S[3]]; if (v < 0.5) { g.fillRect(x - 2, y, 5, 1); g.fillStyle = R.Pal.hex[S[5]]; g.fillRect(x, y - 3, 1, 2); } else g.fillRect(x - 3, y, 7, 1); }

  // ---------------------------------------------------------------- drops that hang where they fight: 24 x 16 of them, each with a place of its own
  // A body that comes through bursts them; the pieces hang for a while, then the drop is whole again.
  var HX = 24, HY = 16, AGE = new Float32Array(HX * HY), POS = [0, 0, 0, 0], HAD = 0, SPD = [0, 0]; AGE.fill(9);
  function hanging(g, cx, fy, o) {
    var B = opt(o, 'bodies'), i, j, n = 0, x, y, k, s, c = 0, X, Y, l = rate > 0.2 ? 6 + rnd(rate * 10) : 3, e, u, hx = R.Pal.hex, p;
    if (B) for (i = 0; i < B.length && n < 2; i++, n++) { X = B[i].x; Y = B[i].y || 0; SPD[n] = HAD ? abs(X - POS[n * 2]) + abs(Y - POS[n * 2 + 1]) : 0; POS[n * 2] = X; POS[n * 2 + 1] = Y; }
    else if (ST) for (n = 0; n < 2; n++) { p = n ? ST.r : ST.p; SPD[n] = HAD ? abs(p.x - POS[n * 2]) + abs(p.y - POS[n * 2 + 1]) : 0; POS[n * 2] = p.x; POS[n * 2 + 1] = p.y; } HAD = 1;
    for (j = 0; j < HY; j++) for (i = 0; i < HX; i++, c++) {
      AGE[c] += DT; if (LAT[c * 7 + 3] < 0.8 || LAT[c + 5000] > RAIN * 1.01) continue; x = -150 + (i + LAT[c * 5 + 900]) * 20; y = 24 - mod((j + LAT[c * 3 + 1700]) * 20 - mt * 250 * (0.85 + 0.3 * LAT[c + 2500]), 320);
      for (k = 0; k < n; k++) { s = x - POS[k * 2]; u = y - POS[k * 2 + 1]; if (abs(s) < 10 && u > -52 && u < 2) { if (AGE[c] > 2.6 && SPD[k] > 0.8) AGE[c] = 0; else if (AGE[c] > 2.6 || AGE[c] > 0.22) AGE[c] = 2; } }      // burst, or simply not there while somebody stands in it
      X = x - cx; Y = fy + y; if (X < -14 || X > 194 || Y < -14 || Y > fy + 22 || abs(X - MX + cx * SP) < 13 && abs(Y - fy - MY) < 15) continue; e = AGE[c];
      if (e > 2.6) { g.fillStyle = hx[T[4]]; g.fillRect(rnd(X), rnd(Y - l), 1, l); g.fillStyle = hx[S[5]]; g.fillRect(rnd(X), rnd(Y), 1, 1); }
      else if (e < 1.9) { u = 1 - M.exp(-e * 11); g.fillStyle = hx[e < 0.1 ? S[5] : T[4]]; for (k = 0; k < (e < 1.4 ? 4 : 2); k++) { s = k * 1.26 + LAT[c + k] * 1.1; g.fillRect(rnd(X + cos(s) * (3 + 9 * LAT[c + k * 9 + 1]) * u), rnd(Y + sin(s) * (3 + 9 * LAT[c + k * 9 + 1]) * u), 1, k < 2 ? 2 : 1); } }
    }
  }
  function front(g, t, cx, fy, o) {
    var a = A, F = cl(opt(o, 'fall') || 0), dr = drawingAt(F); wants(F, opt(o, 'side'), touches(opt(o, 'splash')));
    if (F > 0) {
      if (F >= 0.42 && F < 0.452) plate(g, 7, cx, fy, 0, 1 + (F - 0.42) * 1.6); else if (F >= 0.545 && F < 0.6) plate(g, 8, cx, fy, 0, 1 + (F - 0.545) * 2.4); else if (F >= 0.6 && F < 0.64) plate(g, 9, cx, fy, 12 - (F - 0.6) * 450, 1); else if (dr === 1) plate(g, 1, cx, fy, (F - 0.32) * 260 - 14, 1); else if (dr === 2) plate(g, 2, cx, fy, 0, 1 + (F - 0.42) * 1.6); else if (dr === 3) plate(g, 3, cx, fy, 0, 1 + (F - 0.49) * 1.2); else if (dr === 4) { g.save(); if (F > 0.69) { g.beginPath(); g.rect(0, 0, 180, fy); g.clip(); } plate(g, 4, cx, fy, F < 0.67 ? 8 - 18 * sin((F - 0.6) / 0.07 * PI * 0.5) : -10 + 200 * M.pow((F - 0.67) / 0.08, 2), 1); g.restore(); } else if (dr === 5) runoff(g, F, cx, fy);
      if (dr === 4 && F > 0.69) runoff(g, 0.75, cx, fy);
      thrown(g, F, cx, fy); return;
    }
    hanging(g, cx, fy, o);
    if (rate > 0.35 && RAIN > 0.5) sheets(g, a.fore, cx * 1.2, mt * 380, fy);
  }

  // The colours of the finished picture: his reds and gold, your browns, steel and porcelain, the red and the violet of a move, then night and water
  var PAL = [P7.cloth[1], P7.cloth[2], P7.cloth[3], P7.cloth[4], P7.gold[2], P7.gold[3], P7.gold[4], W[1], W[2], W[3], W[4], P7.bone[3], P7.violet[3], S[1], S[2], S[3], S[4], S[5], P7.bone[4], N[0], N[1], N[2], N[3], T[0], T[1], T[2], T[3], T[4]];
  R.Art.PLACE7[2] = { pals: [PAL], build: build, back: back, front: front, side: true };         // side: it draws the block at the end of the roof itself
  R.Art.LOOK7[2] = function (q, t, cx, fy, o, st) {
    var f = FT < 0.22 ? o.flash || 0 : 0, F, w, s, i; if (!seen) hidden(o.k || 0); seen = false; if (st && st.p && st.r) ST = st;      // not drawn: an impact drawing had the screen
    F = cl(opt(o, 'fall') || 0); w = sm(0.36, 0.46, F) * sm(0.68, 0.58, F);                                                   // w: how white it is
    // The place is painted in the colours it is seen in, so its light is plain white, with no lamp of its own: the moon stands on the bodies' edges only
    q.amb = [1, 1, 1]; q.body = [0.92 + 0.3 * f, 0.98 + 0.3 * f, 1.04 + 0.3 * f]; q.sky = [0.24 + f * 0.4, 0.42 + f * 0.4, 0.46 + f * 0.4];
    s = touches(opt(o, 'splash')); if (s && !F) for (i = 0; i < s.length && i < 1; i++) if (s[i] && s[i].t >= 0 && s[i].t < 0.7) R.Lens7.wave(s[i].x - cx, fy + s[i].y, 4 + 62 * (1 - M.exp(-s[i].t * 4)), 10, 3.2 * (1 - s[i].t / 0.7));
    q.ray = null; q.fog = 0; q.lift = [0, 0, 0]; q.con = 1; q.sat = 1; q.gain = [1.12, 1.12, 1.12]; q.pal = PAL; if (w > 0 && calm()) q.gain = [1.12 - 0.6 * w, 1.12 - 0.56 * w, 1.12 - 0.52 * w];
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
