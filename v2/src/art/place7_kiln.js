// SHOW ME MY RIVAL 2.0 - THE KILN, painted for the first game's stage (ART7.md, "The classic pixel"): a forge as large as a cathedral.
//
//   st.setArena({ ...R.Art.kilnArena, opts: { who: 'k1', pwho: 'ash7' } })
//
// What is there, from the back: the fire in the mouth of the kiln (drawn anew 16 times a second, six flat tones); the wall, its arch, the masks of clay
// that wait in their niches (one niche is empty); pillars, the bellows, the great hammer; blades on chains in three depths, each with its own time; a channel of
// molten iron along the foot of the wall; the floor, every row at its own speed; an anvil; and, nearest, a few black things that slide past.
//
// The strange thing here is quiet: the place breathes, slowly, like a sleeper. The bellows only follow. While it breathes in, the sparks go back to the fire.
//
// What the fight can ask for. Set the fields of R.Art.kilnArena.live (or hand an object of your own over as `o` of the arena; fields that are not there are 0):
//   flare 0..1   the fire roars up; from about 0.35 it comes out over the arch. All the light goes up with it, in steps. Let it fall again yourself
//   jolt  0..1   blades, chains and hammer rattle, dust and grit come down from above when it rises. Let it fall again yourself
//   heat  0..1   how hot the fight has become: the masks are fired one after another, the melt loses its crust, the light keeps one step more
//   crack 0..1   kept for later, does nothing yet
//   calm  true   nothing but fire and melt moves (reduced motion)
// Other fields of kilnArena: hold (true: the place keeps its size while the eye goes in, see below; false: it grows with the bodies, one pixel of it is then one or two of the picture),
// pal (the colours the lens may use: push what a new body needs), warm(ms) -> true when all is painted, prime() paints the rest at once.
//
// One pixel to a unit everywhere. The stage keeps a place at that size while the eye goes in on the bodies (R.Lens7.place), so the wall is never chewed; what makes the eye
// go IN here is that the depths part: near blades, pillars and hammer move out from the middle by whole pixels, far ones hardly do (`part`).
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, abs = M.abs, min = M.min, max = M.max, floor = M.floor, rnd0 = M.round, hyp = M.hypot;
  var Q = R.Pal && R.Pal.R7, T = {}, job = null, ready = false;
  if (!Q || !R.Art) return;                                     // a build without the first game's stage (--no-show)
  var N0 = Q.night[0], W = Q.wood, S = Q.steel, E = Q.ember, C = Q.cloth, ST = Q.stone, HOT = Q.gold[5];
  var PW = 0.24, PF = 0.18, PM = 0.44, DEPTH = 70;              // how fast the wall, the fire, the middle things pass; the floor's eye height
  var MX = 90, SILL = -72, SPR = -102, MR = 36, UP = -330;       // the mouth: middle, sill, where the arch springs, its radius; the wall's upper end
  var FY0 = -16, FY1 = 104;                                     // the floor's rows: from the foot of the wall to the lowest a tall screen shows
  var LIVE = { flare: 0, jolt: 0, heat: 0, crack: 0, calm: false };

  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function num(v) { return v > 0 || v < 0 ? +v : 0; }
  function mod(v, n) { v %= n; return v < 0 ? v + n : v; }
  function h32(x, y, s) { var n = (M.imul(x | 0, 374761393) + M.imul(y | 0, 668265263) + M.imul(s | 0, 1442695041)) | 0; n = M.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; }
  function rnd(x, y, s) { return h32(x, y, s) / 4294967296; }

  // ---------------------------------------------------------------- the paint box: small pictures of palette numbers, with their own origin
  function spr(x0, y0, x1, y1) { return { ox: x0, oy: y0, w: x1 - x0, h: y1 - y0, d: new Uint8Array((x1 - x0) * (y1 - y0)), cv: null }; }
  function set(l, x, y, c) { x -= l.ox; y -= l.oy; if (x >= 0 && y >= 0 && x < l.w && y < l.h) l.d[y * l.w + x] = c; }
  function get(l, x, y) { x -= l.ox; y -= l.oy; return x >= 0 && y >= 0 && x < l.w && y < l.h ? l.d[y * l.w + x] : 0; }
  function box(l, x, y, w, h, c) { var i, j; for (j = 0; j < h; j++) for (i = 0; i < w; i++) set(l, x + i, y + j, c); }
  function poly(l, q, c) {                                      // filled where the middle of a pixel lies inside; c a colour or f(x, y)
    var y, i, j, n = q.length, xs, x, a = 1e9, b = -1e9; for (i = 1; i < n; i += 2) { a = min(a, q[i]); b = max(b, q[i]); }
    for (y = floor(a); y < b; y++) { xs = []; for (i = 0, j = n - 2; i < n; j = i, i += 2) if (q[i + 1] > y + 0.5 !== q[j + 1] > y + 0.5) xs.push(q[i] + (y + 0.5 - q[i + 1]) * (q[j] - q[i]) / (q[j + 1] - q[i + 1])); xs.sort(function (u, v) { return u - v; });
      for (i = 0; i + 1 < xs.length; i += 2) for (x = rnd0(xs[i]); x < rnd0(xs[i + 1]); x++) set(l, x, y, typeof c === 'function' ? c(x, y) : c); }
  }
  function line(l, x0, y0, x1, y1, w, c) { var n = max(abs(x1 - x0), abs(y1 - y0)) || 1, i; for (i = 0; i <= n; i++) box(l, rnd0(x0 + (x1 - x0) * i / n - (w - 1) / 2), rnd0(y0 + (y1 - y0) * i / n - (w - 1) / 2), w, w, c); }
  function map(l, x0, y0, rows, cols) { var x, y, c; for (y = 0; y < rows.length; y++) for (x = 0; x < rows[y].length; x++) { c = cols[rows[y][x]]; if (c) set(l, x0 + x, y0 + y, c); } }
  function edge(l, dx, dy, c, only) { var o = l.d.slice(), w = l.w, x, y, X, Y; for (y = 0; y < l.h; y++) for (x = 0; x < w; x++) if (o[y * w + x] && (!only || only(x + l.ox, y + l.oy, o[y * w + x]))) { X = x + dx; Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= l.h || !o[Y * w + X]) l.d[y * w + x] = c; } return l; }
  function bake(l) {
    var g, id, u, k, c; l.cv = document.createElement('canvas'); l.cv.width = l.w; l.cv.height = l.h; g = l.cv.getContext('2d'); id = g.createImageData(l.w, l.h); u = new Uint32Array(id.data.buffer);
    for (k = 0; k < l.d.length; k++) { c = l.d[k]; if (c) u[k] = abgr(c); } g.putImageData(id, 0, 0); l.d = null; return l;
  }
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  function at(g, s, x, y) { g.drawImage(s.cv, half(x) + s.ox, rnd0(y) + s.oy); }
  function half(v) { return rnd0(v * 2) / 2; }

  // ---------------------------------------------------------------- the light, in four hard steps. LIT: a surface in the dark, touched, lit, close to the fire: [joint, face, upper edge]
  var LIT = [[N0, W[0], W[0]], [N0, W[1], W[1]], [E[0], C[1], W[2]], [C[1], E[1], E[2]]], LV = 5;
  // how much of the fire a stone at x, y of the wall gets, when the fire stands at k (0..4)
  function shine(x, y, k) {
    var d, a = abs(x - MX);
    if (y > SILL + 6) {                                         // under the sill the light comes from below, from the channel
      d = (-16 - y) + a * a * 0.0016; return d < 14 + k * 2 ? 3 : d < 38 + k * 4 ? 2 : d < 66 + k * 3 ? 1 : 0;
    }
    d = hyp(a, (y - SPR - 6) * (y < SPR ? 0.9 : 1.1)); return d < 53 + k * 2 ? 3 : d < 60 + k * 5 ? 2 : d < 76 + k * 8 ? 1 : 0;
  }
  function mouth(x, y, r) { x += 0.5 - MX; y += 0.5; if (y > SILL) return false; return y > SPR ? abs(x) < r : x * x + (y - SPR) * (y - SPR) < r * r; }

  var NICHE = [], NX = [20, 160, -16, 196, -52, 232], NY = [-84, -117, -150, -198, -234];
  (function () { var i, j; for (i = 0; i < NX.length; i++) for (j = 0; j < NY.length; j++) NICHE.push([NX[i], NY[j], i === 1 && j === 1]); })();
  // a face of clay, not fired yet: no mouth. The light lies on the side of the fire
  var FACE = ['..aabbb..', '.aabbbbc.', 'aabbbbbbc', 'aabbbbbbc', 'aabbbbbbc', 'ak..b..kc', 'aabbbbbbc', 'aabbbbbbc', 'aabbbbbbc', '.aabbbbc.', '.aabbbc..', '..aabbc..', '...abb...'];
  function mask(l, x, y, flip, col) { map(l, x - 4, y - 13, flip ? FACE.map(function (r) { return r.split('').reverse().join(''); }) : FACE, col); }

  function* walls() {
    var k, l, m = 10 + M.ceil(152 * PW), x, y, i, r, c, u, v, L, n;
    T.wall = [];
    for (k = 0; k < LV; k++) {
      l = spr(-m, UP, 180 + m, -14);
      for (y = UP; y < -14; y++) {
        for (x = -m; x < 180 + m; x++) {
          if (mouth(x, y, MR)) continue;
          if (y > SILL + 6) {                                   // the foot of the wall: large blocks, nothing on them
            r = floor((y - SILL - 6) / 13); v = y - SILL - 6 - r * 13; u = x + (r & 1) * 19 + 400; i = floor(u / 38); u -= i * 38; L = LIT[shine(i * 38 - 400 - (r & 1) * 19 + 19, SILL + 12 + r * 13, k)];
            c = v === 12 || u === 37 ? L[0] : v === 0 && rnd(i, r, 5) < 0.6 && u > 3 && u < 16 + rnd(i, r, 6) * 20 ? L[2] : L[1];
          } else {                                              // brick
            r = floor((y + 400) / 7); v = y + 400 - r * 7; u = x + (r & 1) * 8 + 400; i = floor(u / 16); u -= i * 16; n = shine(i * 16 - 392 - (r & 1) * 8, r * 7 - 397, k); L = LIT[n]; c = rnd(i, r, 1);
            if (n > 2) n = 3; if (v === 6 || u === 15) c = n || rnd(i >> 1, r >> 2, 3) < 0.35 ? L[0] : L[1];
            else if (c > 0.9) c = L[0]; else if (c < 0.12) c = n ? LIT[n - 1][1] : N0; else c = v === 0 && c < 0.5 ? L[2] : L[1];
          }
          l.d[(y - UP) * l.w + x + m] = c;
        }
        if (y % 60 === 0) yield;
      }
      soot(l, k); yield; arch(l, k); yield;
      for (i = 0; i < NICHE.length; i++) niche(l, NICHE[i], k);
      iron(l, k); sill(l, k);
      T.wall.push(bake(l)); yield;
    }
    // the masks once more, in the fire: red, and white
    T.fired = [[E[2], E[1], C[1]], [E[4], E[3], E[2]]].map(function (q) { return [false, true].map(function (f) { var s = spr(-6, -16, 7, 1); mask(s, 0, 0, f, { a: q[0], b: q[1], c: q[2], k: N0 }); return bake(s); }); });
  }
  function soot(l, k) {                                         // what a thousand fires have left over the arch: one black tongue, cut in steps
    var x, y, a, w; for (y = UP; y < -144; y++) { w = 26 + 9 * sin(y * 0.05) + (y < -200 ? (-200 - y) * 0.12 : 0); for (x = 40; x < 140; x++) { a = abs(x - MX + 4 * sin(floor(y / 6) * 1.7)); if (a < w - 9) set(l, x, y, get(l, x, y) === LIT[3][1] || y > -170 ? E[0] : N0); else if (a < w && floor(y / 4) % 2) set(l, x, y, W[0]); } }
  }
  function arch(l, k) {
    var x, y, X, Y, d, w, n, e, q, ring, len, V = [C[1], E[1], E[2], E[3]], O = [W[0], W[1], W[2], W[3]];
    for (y = SPR - 66; y < SILL + 1; y++) for (x = MX - 60; x < MX + 60; x++) {
      X = x + 0.5 - MX; Y = y + 0.5 - SPR; d = Y > 0 ? abs(X) : hyp(X, Y); if (d < MR || d >= MR + 20) continue; d += 42 - MR;
      if (d < 43.2) { set(l, x, y, Y > 26 && k < 2 ? E[2] : E[3]); continue; }                                      // the inner edge, in the fire itself
      ring = d < 51 ? 0 : d < 52 ? 1 : d < 60 ? 2 : 3;
      if (ring === 1 || ring === 3) { set(l, x, y, ring > 1 ? N0 : E[0]); continue; }
      len = Y > 0 ? Y + 66 * (X > 0 ? 1 : -1) * 0 : 0; e = ring ? 14 : 8;                                       // along the arch: angle, and below it the height
      w = Y > 0 ? Y / (ring ? 13 : 7.4) : -(X > 0 ? M.atan2(-Y, X) : M.PI - M.atan2(-Y, X)) / M.PI * 180 / e + (0); if (abs(X) < 4.6 && Y < 0 && ring) { set(l, x, y, Y < -58 ? E[1] : abs(X) > 3.6 ? N0 : W[2]); continue; }      // the keystone
      n = floor(w); w -= n; q = (Y > 0 ? 1 : (d * e / 57.3)) ; w = Y > 0 ? w * (ring ? 13 : 7.4) : w * q; len = Y > 0 ? (ring ? 13 : 7.4) : q;
      if (w < 1) { set(l, x, y, ring ? N0 : E[0]); continue; }
      q = rnd(n + 50, ring + (X > 0 ? 7 : 0), 9);
      if (!ring) set(l, x, y, d < 44.4 + (k > 2 ? 1 : 0) ? V[3] : q < 0.22 ? V[0] : d < 48 ? V[2] : V[1]);
      else { e = Y > 22 ? 0 : 1; set(l, x, y, w < 2 && Y < 0 ? O[2 + (k > 2 ? 1 : 0)] : d < 53 ? E[1 + (k > 2 ? 1 : 0)] : q < 0.2 ? O[0] : q > 0.72 ? O[1] : d > 58 ? O[1 + e] : q > 0.4 ? O[2] : O[1]); }
    }
    // an iron hoop that holds it together, with its bolts, and where it has burst
    for (n = 0; n <= 180; n += 0.4) { d = 14 + MR; if (n > 57 && n < 66) continue; x = MX + d * M.cos(n * M.PI / 180); y = SPR - d * sin(n * M.PI / 180); box(l, floor(x), floor(y), 2, 2, S[0]); }
    for (n = 8; n < 180; n += 20.5) { if (n > 50 && n < 70) continue; x = floor(MX + (14 + MR) * M.cos(n * M.PI / 180)); y = floor(SPR - (14 + MR) * sin(n * M.PI / 180)); box(l, x - 1, y - 1, 4, 4, N0); box(l, x, y, 2, 2, S[2]); set(l, x + (x < MX ? 1 : 0), y + 1, E[2]); }
    line(l, 110, -148, 115, -155, 2, S[1]); line(l, 118, -141, 124, -144, 2, S[1]);
  }
  function niche(l, q, k) {
    var x = q[0], y = q[1], n = shine(x, y - 10, k), D = LIT[max(1, n)], f = x > MX, i, j; if (y > -90 && abs(x - MX) > 90) n = max(0, n - 1);
    for (j = -24; j < 1; j++) for (i = -9; i < 9; i++) if (j > -16 || (i + 0.5) * (i + 0.5) + (j + 15.5) * (j + 15.5) < 81) set(l, x + i, y + j, abs(i + 0.5) > 7 || j < -15 && (i + 0.5) * (i + 0.5) + (j + 15.5) * (j + 15.5) > 50 ? D[1] : N0);
    for (j = -21; j < 0; j++) set(l, x + (f ? 6 : -7), y + j, j > -16 ? LIT[max(1, n)][0] : N0); box(l, x - 11, y, 22, 2, D[2]); box(l, x - 11, y + 2, 22, 1, N0);
    if (q[2]) { box(l, x - 1, y - 14, 2, 2, W[2]); box(l, x - 5, y - 1, 9, 1, W[1]); return; }                        // here nobody waits. A peg, and dust in the shape of a face
    mask(l, x, y, f, n > 2 ? { a: W[1], b: W[3], c: E[3], k: N0 } : n > 1 ? { a: W[1], b: W[2], c: W[4], k: N0 } : n ? { a: W[0], b: W[2], c: W[3], k: N0 } : { a: W[0], b: W[1], c: W[2], k: N0 });
  }
  function iron(l, k) {                                         // ribs of iron up the wall, and the ties that hold them
    var i, x, y, X = [2, 178, -34, 214], n, h; for (i = 0; i < 4; i++) { x = X[i]; h = x < MX;
      for (y = UP; y < SILL + 6; y++) { n = shine(x, floor(y / 12) * 12, k); set(l, x - 3, y, N0); set(l, x + 3, y, N0); box(l, x - 2, y, 5, 1, n ? S[1] : S[0]); set(l, x + (h ? 2 : -2), y, n > 1 ? E[2] : n ? W[3] : S[1]); set(l, x + (h ? -2 : 2), y, S[0]); }
      for (y = UP + 8; y < SILL; y += 18) { box(l, x - 1, y, 2, 2, N0); set(l, x + (h ? 0 : -1), y, S[2]); }
      box(l, x - 5, -181, 11, 9, N0); box(l, x - 4, -180, 9, 7, S[1]); box(l, x - 4, -180, 9, 1, S[2]); box(l, x - 1, -178, 3, 3, N0); }
    for (y = 0; y < 2; y++) for (x = l.ox; x < l.ox + l.w; x++) { n = shine(x, -177, k); i = -179 + y * 2; if (get(l, x, i) === S[2]) continue; if (abs(x - MX) > 13 || y > 5) { set(l, x, -178 + y, y ? S[0] : n > 1 ? E[1] : S[1]); } }
  }
  function sill(l, k) {
    var x, y, n; for (y = SILL; y < SILL + 7; y++) for (x = MX - 60; x < MX + 60; x++) { n = abs(x - MX + 0.5); if (n > 58 - (y > SILL + 4 ? 3 : 0)) continue; set(l, x, y, y < SILL + 1 ? n < MR ? E[4] : n < 48 ? E[2] : W[3] : y < SILL + 2 && n < MR + 2 ? E[3] : y > SILL + 5 ? N0 : (x + 7) % 33 === 0 ? N0 : n < 30 + k * 4 ? E[1] : n < 46 ? C[1] : W[1]); }
    box(l, MX - 5, SILL, 10, 9, N0); box(l, MX - 4, SILL, 8, 8, S[1]); box(l, MX - 2, SILL, 4, 7, E[3]); box(l, MX - 1, SILL, 2, 8, E[4]);       // the spout: from here it drips
  }

  // ---------------------------------------------------------------- the fire, drawn anew each time: tongues that grow, bend and let go, one leaf in the other
  var FW = 92, FH = 80, FB = null, SW = 120, SH = 190, TONES = null, SPILL = null;
  var HOTS = null, COOL = null;      // the fire at rest is dull, so that the two before it are the brightest thing; it is bright only while it flares
  var TG = [[-38, 11, 0.62], [-27, 13, 0.84], [-14, 14, 1.02], [0, 16, 0.92], [13, 14, 1.08], [27, 13, 0.80], [38, 11, 0.66], [-6, 12, 0.72], [20, 12, 0.7]];
  var NEST = [[1.22, 1.35], [0.92, 0.88], [0.56, 0.60], [0.33, 0.40], [0.15, 0.22]];
  function span(b, w, h, x0, x1, y, c) { if (y < 0 || y >= h) return; x0 = x0 < 0 ? 0 : x0; x1 = x1 > w ? w : x1; for (var o = y * w + x0, e = y * w + x1; o < e; o++) b[o] = c; }
  function tongues(b, w, h, mx, base, t, high, wide, cols, from) {
    var k, i, q, H, Wd, y, v, u, a, x, p, r, n, f;
    for (k = 0; k < NEST.length; k++) for (i = 0; i < TG.length; i++) {
      q = TG[i]; p = i * 2.4; H = high * q[2] * (0.80 + 0.20 * sin(t * (2.3 + i % 3 * 0.7) + p) + 0.10 * sin(t * (5.1 + i % 4) + p * 2)); Wd = q[1] * wide; n = floor(H * NEST[k][0]);
      for (y = 0; y < n; y++) {
        v = y / n; u = y / H; a = Wd * NEST[k][1] * (v < 0.3 ? 0.86 + v * 0.47 : M.pow((1 - v) / 0.7, 0.85)); x = mx + q[0] * wide + (sin(u * 4.6 - t * 7.5 + p) * 5 * u + sin(t * 1.1 + i) * 5 * u * u) * wide - q[0] * u * u * 0.35;
        if (base - y >= from) continue; span(b, w, h, rnd0(x - a), rnd0(x + a), base - y, cols[k]);
      }
      if (k < 2) {                                              // what has let go of the tip goes on alone, and is gone
        u = mod(t * (0.9 + i % 3 * 0.22) + p, 1); f = 1 - u; r = floor((k ? 5 : 9) * f * wide + 1); x = mx + q[0] * wide * (1 - 0.35 * 0.8) + (sin(4.6 - t * 7.5 + p) * 5 + sin(t * 1.1 + i) * 5) * wide; y = base - floor(H * (0.98 + u * 0.34)) - (k ? 1 : 0);
        for (n = 0; n < r; n++) { a = (k ? 1.4 : 2.8) * f * sin((n + 0.7) / r * 3) * wide; if (a > 0.4 && y - n < from) span(b, w, h, rnd0(x - a), rnd0(x + a), y - n, cols[k]); }
      }
    }
  }
  function flames(t, hi, spill) {
    var b, x, y, o, g, k, w = FW, c, d;
    if (!FB) {
      FB = canvas(FW, FH); SPILL = canvas(SW, SH); HOTS = [E[1], E[2], E[3], E[4], HOT].map(abgr); COOL = [E[0], E[1], E[1], E[2], E[3]].map(abgr); TONES = COOL;
      FB.bg = new Uint32Array(FW * FH); for (y = 0; y < FH; y++) for (x = 0; x < FW; x++) {       // the inside of the oven: its far wall, nearly dark at the top
        k = floor(y / 8); c = (y % 8 === 0 || (x + (k & 1) * 9) % 18 === 0) ? C[1] : E[0]; FB.bg[y * FW + x] = abgr(c); }
    }
    TONES = LAST.fl > 0.25 ? HOTS : COOL; b = FB.u; b.set(FB.bg); tongues(b, w, FH, w / 2, FH - 3, t, hi, 0.86, TONES, 999);
    for (x = 0; x < w; x++) { d = 3 + floor(3 * abs(sin(x * 0.21 + 1)) * abs(sin(x * 0.083))) ; for (y = FH - d; y < FH; y++) { k = floor(t * 1.5 + rnd(x >> 2, 3, 3) * 9) % 5; b[y * w + x] = TONES[y === FH - d ? 4 : (x >> 2) % 3 === k % 3 ? 3 : 2]; } }      // the coals
    FB.g.putImageData(FB.id, 0, 0);
    if (spill > 0) {                                            // out over the arch: the same tongues, taller, and only where they are inside the mouth or above its crown
      b = SPILL.u; b.fill(0); tongues(b, SW, SH, SW / 2, SH - 3, t, hi + 74 * spill, 0.86, TONES, 999);
      for (y = max(0, SH - (SILL - SPR) - 1); y < SH; y++) for (x = 0; x < SW; x++) if (abs(x + 0.5 - SW / 2) > MR - 9 + (SH - y) * 0.1) b[y * SW + x] = 0;
      for (y = max(0, SH - (SILL - SPR) - MR); y < SH - (SILL - SPR) - 1; y++) for (x = 0; x < SW; x++) if (abs(x + 0.5 - SW / 2) > MR - 6) b[y * SW + x] = 0;
      for (y = SH - 6; y < SH; y++) for (x = 0; x < SW; x++) b[y * SW + x] = 0;
      SPILL.g.putImageData(SPILL.id, 0, 0);
    }
  }
  function canvas(w, h) { var c = document.createElement('canvas'), g; c.width = w; c.height = h; g = c.getContext('2d'); g = { cv: c, g: g, id: g.createImageData(w, h), u: null, ox: 0, oy: 0 }; g.u = new Uint32Array(g.id.data.buffer); return g; }

  // ---------------------------------------------------------------- the blades. A kind is an outline: half widths from the tang down, [rows, left, right]; hung by the tang
  var KIND = [
    [[4, 1, 1], [2, 5, 5], [30, 2, 3], [5, 2, 2], [4, 1, 1], [2, 0, 1]],                    // a long sword, its guard on it
    [[3, 1, 1], [3, 3, 3], [22, 3, 6], [6, 3, 5], [4, 2, 3], [2, 0, 1]],                    // a cleaver
    [[5, 1, 1], [2, 3, 3], [10, 2, 2], [9, 3, 1], [9, 4, 0], [6, 5, -2], [3, 6, -4]],       // a sabre
    [[4, 1, 1], [2, 4, 4], [38, 1, 1], [5, 0, 1]],                                          // a thrusting blade
    [[3, 1, 1], [2, 7, 7], [34, 4, 5], [6, 3, 4], [4, 2, 2], [2, 0, 1]],                    // a great one
    [[6, 1, 1], [3, 3, 3], [5, 5, 5], [8, 4, 4], [6, 2, 3], [4, 1, 1], [2, 0, 1]],          // the head of a spear
    [[4, 1, 1], [2, 5, 5], [16, 2, 3], [2, 2, 1], [1, 1, 0]],                               // broken
    [[3, 1, 1], [16, 1, 1], [3, 1, 4], [3, 2, 6], [3, 3, 6], [3, 5, 5]]                     // a hook
  ];
  // three depths: [how fast it passes, scale of width, scale of length, chain, face, second face, edge in low light, edge in high light, sway]
  var DEP = [{ p: 0.33, w: 0.62, l: 0.52, chain: C[1], face: C[1], dark: E[0], lo: E[1], hi: E[2] }, { p: 0.50, w: 1, l: 0.9, chain: S[1], face: S[1], dark: S[0], lo: E[2], hi: E[3] }, { p: 0.70, w: 1.5, l: 1.45, chain: S[0], face: S[0], dark: N0, lo: E[2], hi: E[3] }];
  var HANG = 250, SWAY = 3, NS = SWAY * 2 + 1, BL = [];
  function* blades() {
    var d, k, q, s, D, y, i, x, a, b, j, r, l, w, X, n, f, yy, len, HW, tip; T.bl = [];
    for (d = 0; d < 3; d++) { T.bl.push([]); D = DEP[d]; HW = d > 1 ? 16 : d ? 13 : 9;
      for (k = 0; k < KIND.length; k++) { q = KIND[k]; len = 0; for (i = 0; i < q.length; i++) len += max(1, rnd0(q[i][0] * D.l));
        l = spr(0, 0, HW * 2 * NS, HANG * 4);                    // seven leans side by side; low and high light, lit from the right and from the left
        for (f = 0; f < 4; f++) for (s = 0; s < NS; s++) { X = HW * 2 * s + HW; yy = f * HANG; r = 0; j = 0; tip = HANG - len;
          for (y = 0; y < HANG; y++) { x = X + rnd0((s - SWAY) * y / HANG);
            if (y < tip) { n = y % (d > 1 ? 8 : d ? 6 : 4); if (d > 1) { if (n < 5) { set(l, x - 2, yy + y, D.chain); set(l, x + 1, yy + y, D.chain); if (n === 0 || n === 4) box(l, x - 1, yy + y, 2, 1, D.chain); } else box(l, x - 1, yy + y, 2, 1, D.dark === N0 ? S[1] : D.dark); } else if (d) { if (n < 4) { set(l, x - 1, yy + y, D.chain); set(l, x + (n === 0 || n === 3 ? 0 : 1), yy + y, D.chain); } else set(l, x, yy + y, D.dark); } else if (n < 3) set(l, x, yy + y, D.chain); continue; }
            while (r < q.length - 1 && y - tip >= j + max(1, rnd0(q[r][0] * D.l))) { j += max(1, rnd0(q[r][0] * D.l)); r++; }
            a = q[r][1]; b = q[r][2]; a = a > 0 ? max(1, rnd0(a * D.w)) : rnd0(a * D.w); b = b > 0 ? max(1, rnd0(b * D.w)) : rnd0(b * D.w); w = f > 1 ? b : a; n = f > 1 ? a : b;      // w to the left, n to the right of it
            for (i = -w; i < n; i++) set(l, x + i, yy + y, f > 1 ? i === -w ? f & 1 ? D.hi : D.lo : i < 0 ? D.face : D.dark : i === n - 1 ? f & 1 ? D.hi : D.lo : i >= 0 ? D.face : D.dark);
            if (d && r < 2 && q[r][0] < 4 && w > 2) for (i = -w; i < n; i++) if (get(l, x + i, yy + y) !== D.hi) set(l, x + i, yy + y, D.dark);
          } }
        T.bl[d].push({ cv: bake(l).cv, w: HW * 2, hw: HW }); yield; }
    }
    // who hangs where: over the mouth they end high, beside it they come down lower, never into the room of the heads
    BL = [[], [], []];
    var step = [7, 19, 52], from = [-50, -88, -110], to = [232, 270, 300], low = [-100, -92, -100], top = [-146, -150, -140], rag = [44, 40, 36];
    for (d = 0; d < 3; d++) for (i = 0, x = from[d]; x < to[d]; x += step[d] * (0.7 + rnd(i, d, 21) * 0.6), i++) {
      if (d && abs(x - HAM.x) < (d > 1 ? 34 : 27)) continue; a = cl((abs(x - MX) - 34) / 26); y = top[d] + (low[d] - top[d]) * a - rnd(i, d, 22) * rag[d] - (d === 1 && i % 4 === 0 ? 40 : 0);
      BL[d].push([rnd0(x), rnd0(y), d === 2 ? [4, 0, 1, 2, 7][h32(i, d, 23) % 5] : h32(i, d, 23) % KIND.length, rnd(i, d, 24) * 6.28, 0.55 + rnd(i, d, 25) * 0.6, 0.5 + rnd(i, d, 26) * 0.6]);
    }
  }
  function hang(g, d, t, cx, fy, lv, jolt, z) {
    var L = BL[d], D = DEP[d], i, q, s, x, k, f, mx = MX - cx * PW, jt = jolt > 0.02 ? jolt : 0;
    for (i = 0; i < L.length; i++) {
      q = L[i]; x = part(q[0] - cx * D.p, D.p, z); s = T.bl[d][q[2]]; if (x < -s.hw || x > 180 + s.hw) continue; k = sin(t * q[4] + q[3]) * q[5] * SWAY * (LIVE.calm ? 0 : 1);
      if (jt) k += sin(t * (23 + i % 5 * 4) + i) * 3 * jt; k = rnd0(k); k = k < -SWAY ? -SWAY : k > SWAY ? SWAY : k;
      f = (x > mx ? 2 : 0) + (lv + (i * 7 % 3) > 3 ? 1 : 0); g.drawImage(s.cv, (k + SWAY) * s.w, f * HANG, s.w, HANG, half(x) - s.hw, fy + q[1] - HANG + (jt > 0.4 ? rnd0(sin(t * 31 + i * 2) * jt) : 0), s.w, HANG);
    }
  }
  function part(x, p, z) { return x + (x - 90) * (z - 1) * p * 0.7; }                                       // the eye goes in: near things leave the middle

  // ---------------------------------------------------------------- the middle: pillars, the bellows, the hammer
  var NB = 9, BEL = { x: -4, y: -14 }, HAM = { x: 161, y: -92, p: 0.56 };
  function* middle() {
    var l, y, x, i, k, a, b, c, n, f, q;
    l = spr(-17, UP, 17, -12);                                  // a pillar: stone drums, a collar of iron where one has cracked; its edge has the fire
    for (y = UP; y < -12; y++) for (x = -14; x < 14; x++) { a = mod(y, 34); n = floor(y / 34); if (y > -26 && x > -99) a = 5; c = a === 0 ? N0 : x < -9 ? N0 : x < 3 ? W[0] : x < 10 ? ST[1] : x < 12 ? W[1] : a > 24 && n % 2 ? E[1] : E[1]; if (a === 1 && x > -4 && x < 11) c = W[1]; if (a > 1 && a < 24 && x === 5 && n % 3 === 0) c = W[0]; set(l, x, y, c); }
    for (y = -26; y < -12; y++) for (x = -17; x < 17; x++) set(l, x, y, y === -26 ? W[1] : x > 14 ? E[1] : x < -6 ? N0 : W[0]);
    for (i = 0; i < 4; i++) { y = -78 - i * 68; box(l, -15, y, 30, 7, S[0]); box(l, -4, y, 18, 1, S[1]); box(l, 12, y, 3, 7, E[2]); for (x = -10; x < 12; x += 7) box(l, x, y + 3, 2, 2, x < 0 ? N0 : S[2]); }
    T.pil = [l]; q = spr(-17, UP, 17, -12); for (y = UP; y < -12; y++) for (x = -17; x < 17; x++) set(q, -1 - x, y, get(l, x, y)); T.pil.push(bake(q)); bake(l); yield;
    // the bellows, as large as a house: two boards and a skin between them, on a frame of beams. f: how far they are open
    T.bel = [];
    for (f = 0; f < NB; f++) {
      l = spr(-62, -96, 62, 2); k = f / (NB - 1);
      function up(X) { return -30 - (6 + 40 * k) * cl((40 - X) / 84) - 3; }                                    // the upper board turns about the nozzle
      function dn(X) { return -26 + 0 * X; }
      for (x = -46; x < 38; x++) { a = rnd0(up(x)); b = dn(x); for (y = a; y < b; y++) { n = (y - a) / max(1, b - a); i = floor(n * 5); c = n * 5 - i; q = 2 * sin(c * 3.14); if (x < -44 + q || x > 37) continue; set(l, x, y, c < 0.2 ? N0 : (x + i * 5 & 15) === 0 && c > 0.4 ? N0 : c < 0.55 ? C[1] : C[0]); } }
      for (x = -52; x < 42; x++) { a = rnd0(up(x)); box(l, x, a - 5, 1, 5, W[1]); set(l, x, a - 5, x > -20 ? W[3] : W[2]); set(l, x, a - 1, N0); if (mod(x, 21) === 3) box(l, x, a - 4, 1, 3, W[0]); b = dn(x); box(l, x, b, 1, 5, W[1]); set(l, x, b, x > 0 ? W[3] : W[2]); set(l, x, b + 4, N0); if (mod(x, 21) === 9) box(l, x, b + 1, 1, 3, W[0]); }
      a = rnd0(up(-44)); box(l, -50, a - 9, 9, 5, S[0]); box(l, -50, a - 9, 9, 1, S[1]);                          // the weight on it, and the ring for the chain
      poly(l, [38, -37, 50, -33, 62, -32, 62, -26, 50, -25, 38, -21], S[0]); line(l, 38, -36, 61, -32, 1, E[1]); box(l, 40, -36, 2, 14, S[1]); box(l, 52, -33, 2, 8, S[1]);
      box(l, -44, -21, 7, 23, W[0]); box(l, -38, -21, 1, 23, W[1]); box(l, 18, -21, 7, 23, W[0]); box(l, 24, -21, 1, 23, E[1]); line(l, -38, -2, 16, -19, 4, N0); line(l, -37, -4, 16, -21, 1, W[1]);
      l.top = a; T.bel.push(bake(l)); yield;
    }
    // the hammer: a block that no hand has lifted. Five leans, the rows slipped by whole pixels
    T.ham = [];
    for (f = -4; f < 5; f++) { l = spr(-34, -62, 34, 1);
      function slab(x0, y0, x1, y1, fn) { for (var Y = y0; Y < y1; Y++) for (var X = x0; X < x1; X++) set(l, X + rnd0(-X * 0 + f * (Y + 62) / 62), Y + rnd0(-X * f / 26), fn(X, Y)); }
      slab(-4, -62, 4, -28, function (X, Y) { return X < -2 ? W[2] : X > 2 ? N0 : mod(Y, 9) === 0 ? W[0] : W[1]; }); slab(-6, -58, 6, -53, function (X) { return X < -4 ? E[1] : S[0]; });
      slab(-23, -25, 23, 0, function (X, Y) { X = X < 0 ? X - 4 : X + 4; Y = Y < -14 ? Y - 3 : Y; var ex = abs(X + 0.5); if (ex > 23 && (Y < -26 || Y > -3)) return 0; if (ex > 26 || Y === -1 || ex > 19 && ex < 20) return N0; if (X < -25) return E[3]; if (Y === -28 || Y === -27 && ex > 20) return X < 0 ? S[2] : S[1]; if (X < -20) return X < -23 ? E[2] : E[1]; if (X > 20) return N0; if (Y > -6) return X < -8 ? E[1] : N0; if (X > -9 && X < 9 && Y > -24 && Y < -8) return X === -8 || Y === -9 ? S[1] : X === 8 || Y === -23 ? N0 : S[0]; return Y < -19 ? S[1] : X > 4 ? N0 : S[0]; });
      T.ham.push(bake(l)); yield; }
    // an anvil, before the wall
    l = spr(-30, -26, 30, 3); poly(l, [-11, -18, 12, -18, 22, -16, 14, -12, 7, -10, 7, -6, 11, -2, 11, 0, -10, 0, -10, -2, -6, -6, -6, -10, -11, -12, -11, -15, -18, -16, -18, -17], N0); box(l, -11, -18, 23, 1, S[2]); box(l, -11, -17, 23, 2, S[0]); box(l, 5, -9, 2, 4, S[0]); box(l, -10, -1, 21, 1, S[0]); T.anvil = bake(l); yield;
  }

  // ---------------------------------------------------------------- the floor: iron plates and flagstones in turn. Rows after the wall: its lip, the channel, its lip, the plates
  var JY = [-8, 0, 11, 26, 47, 76, 120], ROWW = [40, 34, 46, 38, 50, 44];
  function* floors() {
    var k, l, m = 12 + M.ceil(152 * (1 + FY1 / DEPTH)), x, y, r, s, u, i, w, c, n, e, v, H, L, j; T.floor = [];
    var IR = [[N0, N0, S[0]], [N0, S[0], S[0]], [N0, S[0], S[1]], [E[0], E[1], E[2]]], SL = [[N0, W[0], W[0]], [N0, W[1], W[1]], [E[0], C[1], W[2]], [E[0], E[1], E[2]]];
    for (k = 0; k < LV; k++) {
      l = spr(-m, FY0, 180 + m, FY1);
      for (y = FY0; y < FY1; y++) { s = 1 + y / DEPTH; for (r = 5; r > 0 && y < JY[r]; r--); H = JY[r + 1] - JY[r];
        for (x = -m; x < 180 + m; x++) { u = (x + 0.5 - 90) / s;
          if (y < -8) { n = abs(u) < 120 + k * 14 ? 1 : 0; c = y < -15 ? N0 : y < -14 ? E[1] : y < -10 ? E[2] : y < -9 ? E[1] : n ? E[2] : W[2]; if (y === -9 && mod(floor(u), 26) === 0) c = N0; }
          else { w = ROWW[r]; i = floor((u + r * 17) / w); v = (u + r * 17 - i * w) * s; e = abs((i + 0.5) * w - r * 17); n = r < 1 ? e < 52 + k * 9 ? 3 : e < 112 + k * 9 ? 2 : 1 : e < 22 + k * 11 - r * 9 ? 3 : e < 62 + k * 13 - r * 9 ? 2 : e < 130 + k * 9 ? 1 : 0; if (r < 4) n = max(n, 1); if (r > 3) n = 1; if (r > 2) n = min(n, 2);
            j = rnd(i, r, 31) < 0.5; L = (j ? IR : SL)[n]; c = v < 1 || y === JY[r] ? L[0] : y === JY[r] + 1 ? L[2] : L[1];
            if (j && r) { e = max(2, floor(H / 7)); if ((abs(v - 2 - e * 1.5) < e / 2 + 0.4 || abs(w * s - v - 1 - e * 1.5) < e / 2 + 0.4) && (y - JY[r] === 2 + floor(e / 2) || y - JY[r] === 2 + floor(e / 2) + (e > 3 ? 1 : 0))) c = n > 2 ? E[0] : n > 1 ? N0 : n ? S[1] : N0; }
          }
          l.d[(y - FY0) * l.w + x + m] = c; }
        if (y % 24 === 0) yield; }
      // scratches where things were dragged, and one flagstone that is broken
      for (i = 0; i < 26; i++) { x = rnd0(-190 + i * 22 + rnd(i, 1, 33) * 14); y = [4, 15, 31, 53, 84][i % 5] + floor(rnd(i, 2, 33) * 5); n = 5 + floor(rnd(i, 3, 33) * 9) + y / 8; for (j = 0; j < n; j++) { r = floor(j / 4); if (get(l, x + j, y - r) !== N0) set(l, x + j, y - r, get(l, x + j, y - r) === E[1] ? E[0] : N0); } }
      for (y = 28; y < 70; y++) { s = 1 + y / DEPTH; for (x = -200; x < 380; x++) { u = (x + 0.5 - 90) / s; for (i = -2; i < 3; i++) { v = u - i * 128 + 34; if (abs(v) > 21) continue; n = floor((y - 28) / 7); j = (y - 28) % 7; r = (abs(v) + 200) % 7; c = y < 30 || y > 67 || abs(v) > 19 ? S[1] : j < 2 ? j ? N0 : S[1] : r < 1.6 ? S[0] : abs(i) > 1 ? E[0] : j > 4 && k > 1 && !i ? E[2] : E[1]; if (y === 29 || abs(v) > 20 && y > 28) c = N0; set(l, x, y, c); } } }      // gratings: something is lit down there as well
      poly(l, [128, 11, 132, 15, 129, 18, 136, 22, 134, 26, 137, 26, 139, 22, 132, 18, 135, 15, 131, 11], N0);
      T.floor.push(bake(l)); yield;
    }
  }
  function ground(g, l, cx, fy, bot) { var i, y, n = min(l.h, bot - fy - FY0); for (i = 0; i < n; i++) { y = FY0 + i; g.drawImage(l.cv, 0, i, l.w, 1, half(l.ox - cx * (1 + y / DEPTH)), fy + y, l.w, 1); } }
  function rect(g, x, y, w, h, c) { g.fillStyle = R.Pal.hex[c]; g.fillRect(x, y, w, h); }
  function melt(g, t, cx, fy, heat) {                           // it runs from left to right: bright in the middle, with plates of crust on it that are carried along
    var i, x, w, p = 1 - 12 / DEPTH, n; rect(g, 0, fy - 14, 180, 4, E[3]); g.fillStyle = R.Pal.hex[E[4]]; g.fillRect(0, fy - 13, 180, 1);
    for (i = 0; i < 26; i++) { w = 6 + h32(i, 1, 41) % 15; x = floor(mod(i * 24 + rnd(i, 2, 41) * 12 + t * (9 + i % 3 * 2) - cx * p, 312) - 60); if (x > 180 || x < -w) continue; n = i % 4;
      if (n === 0) rect(g, x, fy - 12, w, 1, HOT); else if (n === 1) rect(g, x, fy - 14, w, 1, E[4]); else if (heat < 0.3 + n * 0.2) { rect(g, x, fy - 12 + (n & 1), w, 1, E[1]); rect(g, x + 2, fy - 11 - (n & 1) * 2 + 0, max(2, w - 5), 1, E[2]); } }
  }

  // ---------------------------------------------------------------- the nearest things: black, one edge in the light. They stand under the feet or hang over the heads, nothing between
  var NEAR = [[6, 'anv', 1.62], [176, 'tng', 1.62], [330, 'bkt', 1.62], [-170, 'bkt', 1.62], [440, 'anv', 1.62], [-300, 'tng', 1.62]], OVER = [[20, 'chn', 1.5], [212, 'big', 1.5], [-170, 'big', 1.5], [370, 'chn', 1.5]];
  function* nears() {
    var l, i, y, x, a; T.nr = {};
    l = spr(-52, 0, 60, 74); poly(l, [-30, 4, 26, 4, 40, 6, 56, 10, 44, 15, 26, 18, 18, 22, 16, 34, 26, 44, 30, 74, -30, 74, -26, 44, -14, 34, -14, 22, -30, 17, -46, 14, -46, 8, -30, 8], N0); edge(l, 0, -1, E[1], function (x, y) { return y < 16; }); T.nr.anv = bake(l); yield;
    l = spr(-26, 0, 30, 74); line(l, -16, 3, 2, 40, 4, N0); line(l, 16, 0, -2, 40, 4, N0); line(l, 2, 40, 14, 60, 6, N0); line(l, -2, 40, -12, 60, 6, N0); line(l, 14, 60, 4, 74, 6, N0); line(l, -12, 60, -3, 74, 6, N0); box(l, -4, 37, 8, 8, N0); edge(l, -1, 0, E[1], function (x, y) { return x < -1 && y < 36; }); T.nr.tng = bake(l); yield;
    l = spr(-34, 0, 34, 74); poly(l, [-26, 26, 26, 26, 22, 74, -22, 74], N0); box(l, -28, 24, 56, 5, N0); line(l, -14, 26, -22, 6, 3, N0); line(l, -26, 9, -17, 5, 2, N0); line(l, 0, 26, 2, 2, 3, N0); line(l, -5, 7, 9, 8, 2, N0); line(l, 14, 26, 22, 9, 3, N0); line(l, 16, 9, 27, 13, 2, N0); edge(l, 0, -1, E[1], function (x, y) { return y > 22 && y < 30 || y < 10; }); T.nr.bkt = bake(l); yield;
    l = spr(-14, -230, 14, 1); for (y = -230, i = 0; y < -34; y += 13, i++) { if (i & 1) { box(l, -2, y - 3, 4, 19, N0); set(l, 1, y, E[1]); } else { box(l, -7, y, 14, 16, N0); box(l, -3, y + 4, 6, 8, 0); box(l, 6, y + 2, 1, 12, E[1]); } }
    line(l, 0, -34, 0, -22, 5, N0); line(l, 0, -22, 8, -14, 5, N0); line(l, 8, -14, 6, -5, 5, N0); line(l, 6, -5, -4, -3, 5, N0); line(l, -4, -3, -9, -10, 4, N0); edge(l, 1, 0, E[1], function (x, y) { return y > -30; }); T.nr.chn = bake(l); yield;
    l = spr(-20, -230, 20, 1); box(l, -3, -230, 6, 136, N0); poly(l, [-18, -96, 18, -96, 18, -89, -18, -89], N0); poly(l, [-10, -92, 11, -92, 11, -26, 7, -12, 1, 0, -3, -8, -10, -26], N0); edge(l, -1, 0, E[1], function (x, y) { return y > -90; }); T.nr.big = bake(l); yield;
  }

  // ---------------------------------------------------------------- the clockwork: one breath, and what follows from it
  function* all() { yield* floors(); yield* walls(); yield* middle(); yield* blades(); yield* nears(); }
  function warm(ms) { var end; if (ready) return true; if (typeof document === 'undefined') return true; if (!job) job = all(); end = performance.now() + (ms || 0); do { if (job.next().done) { ready = true; return true; } } while (performance.now() < end); return false; }
  function prime() { while (!ready) if (warm(1e6)) return true; return true; }
  // in for two parts of five, a rest, out for two, a longer rest. 0 empty .. 1 full
  var TB = 6.4; function breath(t) { t = mod(t, TB) / TB; t = t < 0.38 ? t / 0.38 : t < 0.5 ? 1 : t < 0.86 ? 1 - (t - 0.5) / 0.36 : 0; return t * t * (3 - 2 * t); }
  function opt(o, k) { return num(o && o[k] !== undefined ? o[k] : LIVE[k]); }
  function level(t, o) { return max(0, min(LV - 1, rnd0((1 - breath(t - 0.25)) * 1.2 + opt(o, 'flare') * 2.6 + opt(o, 'heat') * 0.8 + sin(t * 5.3) * sin(t * 2.1) * 0.12))); }      // it is bright when it breathes out
  var LAST = { f: -1, fl: 0, spill: false, hi: 0, st: null, j: 0, dust: -99, t: 0 };
  function zoom() { var s = R.Lens7.state(); return R.Art.kilnArena.hold && s.gl && !s.dead && s.sw > 0 && s.sw > 90 ? 180 / s.sw : 1; }

  function back(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = o.floorY, bot = o.bottom || fy + 44, lv, z, f, b, fl = opt(o, 'flare'), ht = opt(o, 'heat'), jt = opt(o, 'jolt'), i, x, y, u, q, k, mx;
    prime(); z = zoom(); lv = level(t, o); b = breath(t); mx = MX - cx * PW; if (t < LAST.t - 0.5) LAST.f = -1; LAST.t = t;
    f = floor(t * 16); if (f !== LAST.f) { LAST.f = f; LAST.fl = fl; LAST.spill = fl > 0.3; flames(f / 16, 28 + 16 * (1 - breath(t - 0.25)) + 36 * fl + 6 * ht, LAST.spill ? fl : 0); }
    if (jt > LAST.j + 0.25) LAST.dust = t; LAST.j = jt; if (LAST.dust > t) LAST.dust = -99;
    g.drawImage(FB.cv, half(MX - cx * PF) - FW / 2, fy + SILL + 1 - FH);
    at(g, T.wall[lv], -cx * PW, fy);
    k = floor(ht * NICHE.length * 1.2); for (i = 0; i < NICHE.length; i++) { u = k - (i * 7 % 30); if (u > 0 && !NICHE[i][2]) at(g, T.fired[u > 5 ? 1 : 0][NICHE[i][0] > MX ? 1 : 0], NICHE[i][0] - cx * PW, fy + NICHE[i][1]); }
    if (LAST.spill) g.drawImage(SPILL.cv, half(MX - cx * PF) - SW / 2, fy + SILL + 1 - SH);
    hang(g, 0, t, cx, fy, lv, jt, z);
    embers(g, t, cx, fy, 0, 40, fl);
    drip(g, t, mx, fy);
    for (i = 0; i < 4; i++) { x = part([-92, 206, -210, 330][i] - cx * PM, PM, z); if (x > -18 && x < 198) at(g, T.pil[x > mx ? 1 : 0], x, fy); }
    x = part(BEL.x - cx * PM, PM, z); q = T.bel[rnd0(b * (NB - 1))]; if (x > -64) { rect(g, half(x) - 46, 0, 1, max(0, fy + q.top - 9), S[1]); at(g, q, x, fy + BEL.y); }
    hang(g, 1, t, cx, fy, lv, jt, z);
    hammer(g, t, part(HAM.x - cx * HAM.p, HAM.p, z), fy, jt);
    embers(g, t, cx, fy, 40, 66, fl);
    hang(g, 2, t, cx, fy, lv, jt, z);
    dust(g, t, cx, fy);
    ground(g, T.floor[lv], cx, fy, bot); melt(g, t, cx, fy, ht);
    at(g, T.anvil, 96 - cx * 0.9 + (jt > 0.3 ? 0 : 0), fy - 7);
    shades(g, cx, fy, bot, z);
    if (R.Art.kilnArena.hold && R.Lens7.place) R.Lens7.place(true);
  }
  function hammer(g, t, x, fy, jt) {
    var a = sin(t * 0.62) * 4 * (LIVE.calm ? 0 : 1) + sin(t * 19) * jt * 1.6, k = max(-4, min(4, rnd0(a))), y = fy + HAM.y - 62, i, n = 0, X; if (x < -50 || x > 230) return; x = half(x);
    for (i = y; i > -14; i -= 12, n++) { X = x + rnd0(a * 1.6 * (1 - n / 16)); if (n & 1) { rect(g, X - 1, i - 14, 3, 15, S[0]); rect(g, X - 1, i - 14, 1, 15, E[1]); } else { rect(g, X - 4, i - 12, 9, 13, S[0]); rect(g, X - 4, i - 12, 1, 13, E[1]); rect(g, X - 1, i - 8, 3, 6, N0); } }
    at(g, T.ham[k + 4], x + rnd0(a * 1.6), fy + HAM.y);
  }
  // sparks: one hard pixel each. They leave the fire while it breathes out and are drawn back to it while it breathes in
  function embers(g, t, cx, fy, a, n, fl) {
    var i, u, x, y, p, r, c, pull = breath(t - 0.2) * 26, m = fl > 0.2 ? n : a + rnd0((n - a) * 0.7);
    for (i = a; i < m; i++) { r = rnd(i, 1, 51); u = mod(r + t * (0.16 + rnd(i, 2, 51) * 0.14), 1); p = i < 40 ? 0.26 + rnd(i, 3, 51) * 0.2 : 0.6; y = SILL - 8 - u * (130 + 90 * rnd(i, 4, 51)) + pull * (0.5 + u); if (y > SILL - 4) continue;
      x = MX + (rnd(i, 5, 51) - 0.5) * (64 + 120 * u) * (1 - pull * 0.012) + sin(t * (1.2 + r) + i) * 5 * u - cx * p; c = u < 0.25 ? E[4] : u < 0.6 ? E[3] : u < 0.85 ? E[2] : E[1]; rect(g, floor(x), fy + floor(y), 1, u < 0.3 && i % 3 === 0 ? 2 : 1, c); }
  }
  function drip(g, t, mx, fy) {                                 // at the spout it gathers, lets go, and the channel answers
    var u = mod(t, 1.9), y, i, v; mx = floor(mx); if (u < 0.9) { rect(g, mx - 1, fy + SILL + 8, 2, 1 + floor(u * 4), E[4]); return; } u -= 0.9; y = SILL + 11 + 210 * u * u; if (y < -15) { rect(g, mx - 1, fy + floor(y), 2, 4, HOT); rect(g, mx - 1, fy + floor(y) - 3, 1, 2, E[3]); return; }
    u -= 0.45; if (u < 0) return; for (i = 0; i < 7; i++) { v = (rnd(i, floor(t / 1.9), 61) - 0.5) * 60; y = -15 - (34 + 26 * rnd(i, 4, 61)) * u + 160 * u * u; if (y < -13) rect(g, floor(mx + v * u), fy + floor(y), 1, 1, u < 0.2 ? HOT : E[3]); }
  }
  function dust(g, t, cx, fy) {                                 // after a jolt: grit and lumps from above, straight down
    var u = t - LAST.dust, i, y, x, s; if (u < 0 || u > 2.2) return; for (i = 0; i < 44; i++) { s = u - rnd(i, 1, 71) * 0.7; if (s < 0) continue; y = -fy - 10 + 60 * s + 190 * s * s - rnd(i, 2, 71) * 30; x = floor(mod(rnd(i, 3, 71) * 260 - cx * 0.6, 200) - 10); if (y > -12) continue; if (i % 4 === 0) { rect(g, x, fy + floor(y), 4, 3, W[2]); rect(g, x + 1, fy + floor(y) - 1, 2, 1, W[4]); rect(g, x, fy + floor(y), 3, 1, W[4]); } else rect(g, x, fy + floor(y), 1, 2 + i % 3, i & 1 ? W[4] : W[3]); }
  }
  // the shadows of the two, thrown towards us by the fire behind them: flat, on the floor, as large as the bodies are shown
  var FORM = [[0, 9, 3, 8], [0, 9, -7, -3], [9, 22, -8, 8], [22, 27, -6, 6], [27, 34, -4, 4], [34, 37, -2, 3]];
  function shades(g, cx, fy, bot, z) {
    var st = LAST.st, s = R.Lens7.state(), n, a, x, y, i, q, d, Y, w0; if (!st || !st.p) return; g.fillStyle = R.Pal.hex[N0]; w0 = s.sx + s.sw / 2;
    for (n = 0; n < 2; n++) { a = n ? st.r : st.p; if (!a || a.hidden || a.sink || a.alpha < 0.5) continue; x = a.x - cx; if (z > 1) x = 90 + (x - w0) * z; if (x < -40 || x > 220) continue; d = (x - 90) * 0.012; Y = max(0, -num(a.y)) * 0.25;
      if (num(a.y) < -5) { d = max(5, 13 + num(a.y) * 0.07) * z; rect(g, x - d, fy + 3, d * 2, 2, N0); rect(g, x - d + 3, fy + 2, d * 2 - 6, 4, N0); continue; }      // in the air: one flat patch that shrinks
      for (i = 0; i < FORM.length; i++) { q = FORM[i]; for (y = q[0]; y < q[1]; y++) { w0 = (1 + (y + Y) * 0.012) * z * 0.94; g.fillRect(rnd0(x + d * (y + Y) * z + q[2] * w0), fy + 1 + floor((y + Y) * z * 0.9), max(1, rnd0((q[3] - q[2]) * w0)), 2); } } w0 = s.sx + s.sw / 2; }
  }

  function front(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = o.floorY, h = o.bottom || fy + 44, s = R.Lens7.state(), px = s.sw > 0 ? s.sw / 180 : 1, i, q, x, y, u, jt = opt(o, 'jolt'), low = fy + max(12, (h - fy) * px - ((h - fy) * px > 60 ? 46 : 27)), top = fy - max(112, fy * px - 34), c;
    prime();
    for (i = 0; i < NEAR.length; i++) { q = NEAR[i]; x = q[0] - cx * q[2]; if (x > -64 && x < 244) at(g, T.nr[q[1]], x, low); }
    for (i = 0; i < OVER.length; i++) { q = OVER[i]; x = q[0] - cx * q[2] + rnd0(sin(t * 0.7 + i) * 2 + sin(t * 27 + i) * jt * 2); if (x > -30 && x < 210) at(g, T.nr[q[1]], x, top); }
    for (i = 0; i < 9; i++) { u = mod(rnd(i, 1, 81) + t * (0.12 + rnd(i, 2, 81) * 0.1), 1); x = mod(rnd(i, 3, 81) * 240 + sin(t * 0.8 + i) * 8 - cx * 1.2, 220) - 20; y = 8 - u * 170 + breath(t - 0.2) * 20; c = u < 0.4 ? E[4] : u < 0.7 ? E[3] : E[2]; g.fillStyle = R.Pal.hex[c]; g.fillRect(s.sx + floor((x - s.sx) / px) * px, fy + floor(y / px) * px, px, px); }      // one pixel of the picture, at any size
  }

  // ---------------------------------------------------------------- the light: the place is shown as it was painted; the lamps stand on the bodies only
  var PAL = [N0, Q.night[1]].concat(S, W, [ST[1], ST[2], ST[3], ST[4]], C.slice(0, 5), E, [HOT, Q.gold[2], Q.gold[3]], Q.bone), FIRE = [1, 0.52, 0.2];
  function light(q, t, cx, fy, o, st) {
    var lv = level(t, o), mx = MX - cx * PW, k = 0.34 + lv * 0.07; LAST.st = st || null;
    q.amb = [1.045, 1.045, 1.045]; q.body = [1.06, 1.0, 1.0]; q.sky = [0.52, 0.47, 0.42]; q.con = 1; q.pal = PAL;
    R.Lens7.light(mx, fy - 84, 150, k, FIRE, true, 0); R.Lens7.light(90, fy + 4, 90, 0.10 + lv * 0.03, FIRE, false, 0);
  }

  R.Art.kilnArena = { back: back, front: front, light: light, style: 1, tag: 'k', bounds: [-132, 312], walls: [null, null], mirror: false, hold: true, live: LIVE, pal: PAL, warm: warm, prime: prime, breath: breath };
})(globalThis.RIVAL = globalThis.RIVAL || {});
