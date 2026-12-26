// SHOW ME MY RIVAL - place 9 of the seventh fight, for the one who spared all six: THE FIELD. Tall dark grass without an end under a plain sky.
// The impossible fact: the ring that always hung behind his head has been the sun all along. It waits under the edge of the world. Every promise that
// is kept lets it climb one step, and at the last it stands behind his head, as it always did.
//
// Drawn by "The classic pixel" (ART7.md). Five hours, HOUR: flat bands of sky, a disc, a field in three tones, each with its own palette.
// o.karma = { trust: 0..1, step: 0..3 (his guard, see body7_9.js), broken: seconds since a broken word, or null, snap: true: there at once }; without it trust is o.k.
// The sun climbs by whole steps, and the edge of the light goes with it over the grass to your feet. When a word is broken it runs back, and the day with it.
// Far off on the line stand the six he was, the ones you let live, each with a small light. They come nearer, but only while you do not look; for a liar
// they put out their lights and turn away.
// High up hangs a ring of twelve stars, as large as the ring behind his head. With every step the sun takes, one of them is out (RING).
// Close to your eyes stand a few tall blades and one flower, shut at night; it opens with the day (tallGrass, FLOWER).
// This file is the first of its four places, and the last one's day; what the field becomes in between is in place7_9b.js.
(function (R) {
  'use strict';
  var M = Math, abs = M.abs, max = M.max, min = M.min, round = M.round, floor = M.floor, sqrt = M.sqrt, sin = M.sin;
  var Z = R.Art.paint7, Q = R.Pal.R7, N = Q.night, S = Q.steel, G = Q.gold, T = Q.teal, W = Q.wood, B = Q.bone, O = Q.stone, K = Q.cloth, U = Q.patina, C = R.Pal.C, hex = R.Pal.hex;
  var HZ = -17, SR = 34, FAR = 0.06, TOP = 296;          // the horizon; the radius of the sun; how far the far things follow the eye; how high the sky is painted
  var PEAK = 12, Y0 = 21, Y1 = -52;                     // the sun has twelve steps, and one place to go: behind the head of someone who stands (Y1: its middle)

  // sky: [a flat colour, where the band begins, in units over the horizon]; its upper edge is cut by hand (EDGE). sun, rim: the disc and its edge.
  // edge: light on the horizon. cloud, belly: a cloud and the light under it. field, lit, gust: grass, grass in the sun, wind in it. dark: shadow. near: right before your eyes
  var HOUR = [
    { sky: [[N[0], 999], [N[1], 96], [T[0], 72], [T[1], 50], [T[2], 22]], cloud: T[0], belly: T[0], edge: T[3], sun: 0, rim: 0, field: T[0], lit: 0, gust: 0, dark: N[0], man: N[0], lamp: G[4], near: N[0], reed: T[0], edgy: T[1] },
    { sky: [[N[0], 999], [N[1], 214], [N[2], 98], [C.bruiseViolet, 58], [B[1], 26]], cloud: N[1], belly: B[1], edge: K[5], sun: K[4], rim: 0, field: T[1], lit: C.dustBrown, gust: 0, dark: T[0], man: N[0], lamp: G[4], near: N[0], reed: T[0], edgy: T[1] },
    { sky: [[N[1], 999], [N[2], 204], [C.bruiseViolet, 112], [B[1], 78], [B[2], 48], [K[5], 14]], cloud: N[2], belly: C.ember, edge: C.flameCore, sun: C.ember, rim: 0, field: T[1], lit: W[4], gust: 0, dark: T[0], man: N[1], lamp: G[5], near: N[0], reed: T[0], edgy: T[1] },
    { sky: [[C.bruiseViolet, 999], [B[1], 218], [B[2], 110], [B[3], 74], [C.ember, 40], [C.flameCore, 12]], cloud: B[1], belly: C.ember, edge: G[5], sun: G[4], rim: 0, field: U[1], lit: W[5], gust: 0, dark: T[1], man: T[0], lamp: G[5], near: T[0], reed: T[1], edgy: U[1] },
    { sky: [[S[2], 999], [S[3], 236], [B[2], 172], [B[3], 112], [C.ember, 76], [C.candleAmber, 46], [G[5], 16]], cloud: B[2], belly: G[5], edge: G[5], sun: C.flameCore, rim: G[3], field: W[3], lit: G[4], gust: G[5], dark: W[2], man: W[2], lamp: G[5], near: W[1], reed: W[2], edgy: W[3] }
  ];
  var OF = [0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4];      // which hour each step of the sun belongs to
  var BODY = [N[0], B[1], B[2], B[3], B[4], B[5], W[0], W[1], W[2], W[3], W[4], W[5], O[2], O[3], S[1], S[3], S[5], Q.cloth[3], Q.violet[3], C.bone, C.parchment, C.dustBrown];      // the two of them, and the colour of a blow
  HOUR.forEach(function (h) { var p = BODY.slice(); h.sky.forEach(function (b) { add(b[0]); }); [h.cloud, h.belly, h.edge, h.sun, h.rim, h.field, h.lit, h.gust, h.dark, h.man, h.lamp, h.near, h.reed, h.edgy].forEach(add); function add(c) { if (c && p.indexOf(c) < 0) p.push(c); } h.pal = p; });
  var A = null, seen = -9;

  function rows(s) { return s.split('/'); }
  // ---- the six, as one knows people from far away: how they stand. One in a long robe, one whose coat the wind has, one with an arm that hangs too low, one who is broad, one with a hand on the hip, one narrow and straight.
  // a: as they stand at first. b: the same people, when they have come nearer. x, bx: where. l: the light in the hand
  var SIX = [
    { x: 7, a: rows('.###./.###./.###./#####/#####/#####/#####/#####/#####/#####'), l: [5, 5], bx: 2,
      b: rows('..###../.#####./.#####./.#####./..###../.######/#######/#######/######./######./######./######./######./#######/#######/#######'), bl: [8, 7] },
    { x: 18, a: rows('.###.../.###.../#####../#######/#####.#/.###.../##.##../##.##../##.##..'), l: [-2, 4], bx: 16,
      b: rows('...###.../...###.../...###.../..#####../.#######./.########/#.#####.#/#.#####../..######./..#######/..###.###/..##..##./..##..##./..##..##./..##..##.'), bl: [-3, 7] },
    { x: 74, a: rows('.###../.###../#####./#####./###.##/###.##/##.###/##.##./##.##.'), l: [-2, 5], bx: 31,
      b: rows('...###../...###../...###../.######./########/######.#/######.#/#.####.#/..####.#/..##.#.#/..##.###/..##.##./..##.##./..##.##./..##.##.'), bl: [-3, 8] },
    { x: 97, a: rows('..###../..###../#######/#######/#######/.#####./.##.##./.##.##./.##.##.'), l: [7, 4], bx: 149,
      b: rows('...####../...####../...####../.#######./#########/#########/#########/#.#####.#/#.#####.#/..#####../..#####../..##.##../..##.##../..##.##../..##.##..'), bl: [10, 7] },
    { x: 162, a: rows('..###/..###/#####/#####/##.##/.####/.##.#/.##.#/.##.#'), l: [5, 4], bx: 162,
      b: rows('...###../...###../...###../..#####./.######./##.####./#..#####/##.###.#/.#####../...####./...####./...#.##./..##.##./..##.##./..##.##.'), bl: [9, 6] },
    { x: 173, a: rows('###/###/###/###/###/###/#.#/#.#/#.#/#.#'), l: [-2, 5], bx: 173,
      b: rows('.###./.###./.###./..#../.####/#####/#####/####./####./####./####./#.##./#.##./#.##./#.##./#.##.'), bl: [-3, 6] }];
  var TURNED = { a: rows('.##./.##./####/####/####/####/####/.##./.##.'), b: rows('..###../..###../..###../.#####./#######/#######/#######/#######/#######/#######/.#####./.#####./.#####./.##.##./.##.##.') };      // the arms before them, where you do not see them: they have nothing for you
  var ORDER = [2, 3, 1, 4, 0, 5];                      // whose light goes out first: whoever is next to you

  // ---- the edges of the bands, as one cuts them with a knife: [from x, how many rows higher], long flats and a few steps. And two clouds: [x, over the horizon, rows of [from, to], the lowest last]
  var EDGE = [[0, 0, 22, 1, 27, 3, 34, 5, 58, 4, 64, 2, 70, 0, 118, 1, 124, 2, 150, 1, 156, 0], [0, 3, 12, 2, 18, 0, 74, 1, 79, 3, 84, 4, 90, 6, 116, 5, 122, 3, 131, 1, 138, 0], [0, 0, 40, 1, 46, 2, 72, 1, 78, 0, 128, 2, 134, 4, 141, 5, 168, 4, 174, 2], [0, 1, 26, 2, 30, 3, 52, 2, 58, 0, 98, 1, 104, 2, 140, 1, 146, 0]];
  function cut(i, x) { var e = EDGE[i % 4], k = 0; while (k + 2 < e.length && e[k + 2] <= x) k += 2; return e[k + 1]; }
  var CLOUD = [[8,86,[[30,40],[18,47],[13,52],[0,60],[4,44]]],[122,112,[[16,25],[13,28],[12,38],[7,42],[5,45],[0,50],[0,52],[6,40]]],
    [196,146,[[0,34],[8,70],[40,78]]],[40,168,[[20,32],[17,36],[16,37],[15,52],[8,57],[6,60],[6,74],[2,78],[0,80],[0,80],[9,66],[16,44]]],[150,204,[[0,56],[4,62],[12,58],[22,46],[27,38],[29,35]]],[20,244,[[4,12],[2,15],[2,26],[0,30],[5,24]]]], CW = 280;      // they drift, and come round again

  // ---- grass: every blade leans the way the wind goes. Three ways to stand: at rest, bent, bowed. A gust is a stretch of bowed grass that wanders; six drawings, then the same again
  var TUFT = [[[0, 5, 2], [3, 9, 4], [7, 6, 3]], [[0, 8, 3], [4, 5, 2]], [[0, 5, 2], [3, 11, 5], [7, 8, 3], [11, 4, 2]], [[0, 7, 3], [4, 10, 5], [9, 5, 2]], [[0, 6, 3], [4, 4, 2]]];
  var TALL = [6, 9, 14, 8, 5, 11, 16, 12, 7, 4, 3, 5, 9, 7, 4, 10, 13, 18, 11, 6, 8, 5, 3, 4, 7, 12, 8, 15, 10, 5];      // a meadow's edge, blade by blade
  var WAVE = 6, LONG = 120, BOW = [1, 1, 1, 1.5, 2, 1.5];
  function bow(x, f) { x = x / LONG - f / WAVE; return BOW[(x - floor(x)) * 6 | 0]; }
  function blade(l, x, y, h, lean, w, c, o) {          // two or three straight pieces, each thinner and further over
    lean *= o; h *= 1.12 - o * 0.12; var a = round(h * 0.45), b = round(h * 0.8), u = round(lean * 0.25), v = round(lean * 0.6); lean = round(lean); h = round(h);
    Z.poly(l, [x * 2, y * 2 + 1, (x + u) * 2, (y - a) * 2, (x + v) * 2, (y - b) * 2, (x + lean) * 2, (y - h) * 2, (x + lean) * 2 + 1, (y - h) * 2, (x + v + max(1, w - 1)) * 2 - 1, (y - b) * 2, (x + u + w) * 2 - 1, (y - a) * 2, (x + w) * 2 - 1, y * 2 + 1], c);
  }
  // the edge of a meadow: every blade a little behind the last, the ground under it filled
  function meadow(p, y, z, w, step, f, low) {
    var l = Z.lay(p, y - round(21 * z), y + 4), x = l.ox / 2, i = 0, h, g; l.fill = y + 3; Z.box(l, l.ox, (y + 3) * 2, l.w, 2, 1);
    for (; x < (l.ox + l.w) / 2; x += step, i++) { h = TALL[(i + floor(i / 30) * 13) % 30] * z * (low ? low(x) : 1); g = round(TALL[(i / 3 + 9 | 0) % 30] * 0.35 * z); Z.box(l, x * 2, (y - g) * 2, step * 2, (g + 4) * 2, 1); if (h > g + 2) blade(l, x, y - g, h, h * 0.42, w, 1, bow(x, f)); }
    return Z.done(snapped(l));
  }
  function snapped(l) {                                // one pixel is one unit: every square of two by two gets one colour
    var d = l.img.d, x, y, i, c; for (y = 0; y + 1 < l.h; y += 2) for (x = 0; x + 1 < l.w; x += 2) { i = y * l.w + x; c = d[i + l.w + 1] || 0; d[i] = d[i + 1] = d[i + l.w] = d[i + l.w + 1] = c; } return l;
  }
  // a row of tufts, y their foot
  function row(p, y, step, z, w, seed, f) {
    var l = Z.lay(p, y - 12, y + 2), x = l.ox / 2, i = 0, q, k;
    for (; x < (l.ox + l.w) / 2; i++) { q = TUFT[Z.h32(i, 3, seed) % 5]; for (k = 0; k < q.length; k++) blade(l, round(x + q[k][0] * z * 0.9), y + 1, q[k][1] * z, q[k][2] * z, w, 1, bow(x, f)); x += step * (0.55 + Z.rnd(i, 5, seed)); }
    return Z.done(snapped(l));
  }
  function mite(a, c, l) { var im = R.Pix.make(32, 34); a.forEach(function (s, y) { for (var x = 0; x < s.length; x++) if (s[x] === '#') R.Pix.fill(im, x * 2 + 6, (y + 17 - a.length) * 2, 2, 2, c); }); if (l) R.Pix.fill(im, l[0] * 2 + 6, (l[1] + 17 - a.length) * 2, 4, 4, l[2]); return R.Pix.toCanvas(im); }
  function hollow(x) { x = ((x - 100) % 190 + 285) % 190 - 95; return x > -46 && x < 46 ? 0.4 : 1; }      // the near grass opens in the middle

  // the sky of one hour, one pixel to a unit: flat bands, cut edges
  function sky(h) {
    var im = R.Pix.make(180, TOP), d = im.d, x, y, i, n = h.sky.length, up;
    for (x = 0; x < 180; x++) for (y = 0; y < TOP; y++) { up = TOP - y; for (i = 0; i + 1 < n && h.sky[i + 1][1] + cut(i, x) >= up; i++); d[y * 180 + x] = h.sky[i][0]; }
    return R.Pix.toCanvas(im);
  }

  function clouds(h) {                                 // those that hang high have the colour of the next band of sky under them
    var im = R.Pix.make(CW, TOP), i, c; CLOUD.forEach(function (q, n) {
      for (i = 0; i + 1 < h.sky.length && h.sky[i + 1][1] >= q[1] - q[2].length - 4; i++); c = n < 1 || !h.sun ? h.cloud : h.sky[min(h.sky.length - 1, i + 1)][0];
      q[2].forEach(function (r, j) { for (var k = q[0] + r[0]; k < q[0] + r[1]; k++) im.d[(TOP - q[1] + j) * CW + k % CW] = j === q[2].length - 1 ? h.belly : c; }); }); return R.Pix.toCanvas(im);
  }

  // ---- close to your eyes: [foot, height, how far it leans, width]. Two canvases a drawing: the blades, and their lit edges
  var REEDS = [[-24,62,26,7],[-6,72,30,9],[10,44,24,6],[60,34,22,5],[154,60,-22,8],[172,76,-34,10]], LOW = 110, STEM = 112, AGAIN = 200;      // the same again after so many
  function tallGrass(f, edge) {
    var l = Z.lay(1.35, 30, LOW), i, t, q, r, b; function at(b, t, side) { return (b[0] + (b[2] + f * 2) * t * t + side * b[3] / 2 * M.pow(1 - t, 0.7)) * 2; }
    for (i = 0; i < REEDS.length * 3; i++) {
      b = REEDS[i % REEDS.length].slice(); b[0] += AGAIN * ((i / REEDS.length | 0) - 1); q = []; if (edge) for (t = 0; t < 0.95; t += 0.1) q.push(at(b, t, 1) - 3, (LOW - b[1] * t) * 2); else for (t = 0; t < 1.01; t += 0.1) q.push(at(b, t, -1), (LOW - b[1] * t) * 2);
      for (t = edge ? 0.9 : 1; t > -0.01; t -= 0.1) q.push(at(b, t, 1), (LOW - b[1] * t) * 2); Z.poly(l, q, 1);
    }
    if (edge) for (i = -1; i < 2; i++) { r = STEM + AGAIN * i; Z.poly(l, [r * 2, LOW * 2, (r + 3 + f) * 2, 160, (r + f * 2) * 2, 118, (r + 2 + f * 2) * 2 - 1, 118, (r + 5 + f) * 2 - 1, 160, (r + 2) * 2, LOW * 2], 1); Z.poly(l, [(r + 3 + f) * 2, 176, (r + 14 + f) * 2, 158, (r + 10 + f) * 2, 174, (r + 3 + f) * 2, 186], 1); }
    return Z.done(snapped(l));
  }
  // the flower, five states. w petal, v its shade, g the heart, n leaf
  var FLOWER = [rows('..n../.nnn./.nnn./.nnn./..n..'), rows('..w../.wwv./.wwv./.nnn./..n..'), rows('.w.w.w./.wwwvv./.wwwvv./..wwv../..nnn../...n...'), rows('..w...w../.www.wwv./.wwwwwwv./wwwgggwwv/.vwwgwwv./...vvv.../....n....'),
    rows('....www..../.ww.www.ww./.wwwwwwwww./..wwgggww../wwwgggggwww/wwwgggggwwv/..wwgggwv../.wwwwwwwvv./.wv.wwv.vv./....wvv....')];
  // twelve stars in a ring: the middle, over the horizon, and half its size. And a few that are only stars: [x, over the horizon, 1 a small one]
  var RING = [90,210,46], SKY = [14,118,0,40,142,1,66,106,1,128,128,0,166,150,1,152,100,1,12,178,1,168,196,0,22,236,0,90,214,1,74,200,1,160,252,1,40,262,1];
  function stars(g, h, hz, now) {
    var i, a, x, y, b = floor(now * 1.5) % 12; if (A.s > 3) return;
    if (A.s < 2) for (g.fillStyle = hex[S[3]], i = 0; i < SKY.length; i += 3) if (!A.s || i % 2) g.fillRect(SKY[i], hz - SKY[i + 1], SKY[i + 2] ? 1 : 2, 2);
    for (g.fillStyle = hex[h.lamp], i = A.lv; i < 12; i++) { a = i * M.PI / 6; x = round(RING[0] + sin(a) * RING[2]); y = hz - round(RING[1] + M.cos(a) * RING[2]); g.fillRect(x - 1, y - 1, 3, 3); a = i === b ? 3 : 2; g.fillRect(x - a, y, a * 2 + 1, 1); g.fillRect(x, y - a, 1, a * 2 + 1); }
  }
  // a flight of birds when it is day: three drawings of a wing. [behind the first, below it, beat]
  var WING = [rows('#.......#/##.....##/.###.###./...###...'),['.........', '####.####', '...###...'], rows('...###.../.###.###./##.....##/#.......#')], V = [0,0,0,13,7,1,11,-9,2,25,15,3,24,-16,1,39,21,2,50,30,0];
  function birds(g, hz, now) { var i, d, t; if (A.lv < PEAK) { A.day = now; return; } t = (now - A.day) % 24; for (i = 0; i < V.length; i += 3) { d = floor(t * 7 + V[i + 2]) % 9; d = d < 4 ? [0, 1, 2, 1][d] : 1; g.drawImage(A.wing[d], round(-10 + t * 15 - V[i]), hz - 70 - round(t * 6.5 - V[i] * 0.4) + V[i + 1] - (d < 1 ? 2 : 0)); } }
  function lettered(a, key) { var w = a[0].length, im = R.Pix.make(w, a.length > 3 ? a.length : 3); a.forEach(function (r, y) { for (var x = 0; x < w; x++) if (key[r[x]]) im.d[y * w + x] = key[r[x]]; }); return R.Pix.toCanvas(im); }

  function* build() {
    var n, h, f; A = { s: -1, lv: 0, y: Y0, u: 0, v: 0, rest: 0, at: -9, f: 0, t: -9, r0: -9, k: 0, seen: 0, held: 0, cut: true, sx: 0, px: 40, rx: 130, big: false, day: 0, did: [-1, -1, -1, -1, -1, -1], away: false, h: [], grass: [], tint: -1 }; yield;
    for (n = 0; n < 5; n++) {
      h = HOUR[n]; A.h[n] = { sky: sky(h) }; yield; A.h[n].clouds = clouds(h); yield; A.h[n].flower = lettered(FLOWER[n], { w: B[5], v: B[4], g: G[4], n: h.edgy }); yield;
      A.h[n].six = SIX.map(function (q) { return [mite(q.a, h.man, q.l.concat(h.lamp)), mite(q.a, h.man), mite(TURNED.a, h.man), mite(q.b, h.man, q.bl.concat(h.lamp)), mite(q.b, h.man), mite(TURNED.b, h.man)]; }); yield; A.h[n].does = n > 1 ? DOES.map(function (q) { return [mite(q[0], h.man, q[2].concat(h.lamp)), mite(q[1], h.man, q[3].concat(h.lamp))]; }) : null; yield;
    }
    A.wing = WING.map(function (q) { return lettered(q, { '#': W[2] }); }); A.reed = []; for (f = 0; f < 3; f++) { A.reed[f] = [tallGrass(f, 0)]; yield; A.reed[f][1] = tallGrass(f, 1); yield; }
    for (f = 0; f < WAVE; f++) { A.grass[f] = [row(1, 5, 31, 0.75, 1, 31, f)]; yield; A.grass[f].push(meadow(1.16, 22, 0.8, 2, 3, f)); yield; A.grass[f].push(meadow(1.5, 40, 1.6, 3, 5, f, hollow)); yield; }
    if (R.Art.build9) yield* R.Art.build9();
  }
  function dye(h) {                                    // another hour: the same grass in other colours
    var f, i, g, l, c = [h.dark, h.dark, h.near, h.reed, h.edgy]; for (f = 0; f < WAVE; f++) for (i = 0; i < 5; i++) { if (i > 2 && f > 2) continue; l = i > 2 ? A.reed[f][i - 3] : A.grass[f][i]; g = l.cv.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = hex[c[i]]; g.fillRect(0, 0, l.w, l.h); g.globalCompositeOperation = 'source-over'; }
  }

  // ---- how much of it is true. trust 0..1 -> a step of the sun; it climbs one step after another, each in a few drawings, and it falls all at once
  function level(k) { return k > 0.97 ? PEAK : min(PEAK - 1, round(k * PEAK)); }
  function stand(l) { return round(Y0 + (Y1 - Y0) * l / PEAK); }
  function tick(want) {                                // ten drawings a second
    var y;
    if (want < A.lv) {                                 // a word was broken. First the light leaves your feet; then the day goes
      A.v += 1; A.u = max(want / PEAK, A.u - 0.15); if (A.v > 2) A.y = min(stand(want), A.y + (A.v - 1) * 2);
      while (A.lv > want && A.y > stand(A.lv) + 3) A.lv--; if (A.y >= stand(want)) { A.lv = want; A.v = 0; } return;
    }
    A.v = 0;
    if (A.lv < want && A.y === stand(A.lv) && --A.rest < 0) { A.lv++; A.rest = 3; }
    y = goal(); if (A.y !== y) A.y += max(-2, min(2, y - A.y)); if (A.u < A.lv / PEAK) A.u = min(A.lv / PEAK, A.u + 0.03); else A.u = max(A.lv / PEAK, A.u - 0.15);
  }
  // At the last it is behind his head, wherever his head is: when he kneels it is low, and when he gets up it rises
  function goal() { var r = A.st && A.st.r; if (r && joined(r) >= 0) return -43; return A.lv < PEAK || !r || !(r.eyeY > 0) || r.y < -2 ? stand(A.lv) : round(max(-56, min(-34, 1 - r.eyeY))); }

  // Their hands are one (body7_9.js): the sun goes between the two of them, the six let their arms fall, and for half a second no wind moves the grass
  function joined(r) { return R.Art.joined9 ? R.Art.joined9(r) : -1; }

  // the light on the grass: it comes from under the sun, and its edge goes to where you stand. How far it has come is how far he believes you
  var CUT = [0, 0, 3, 3, 1, 1, 1, 5, 5, 2, 2, 6, 6, 6, 3, 3, 0, 0, 4, 4];
  var TOOTH = [9, 1, 5, 2, 14, 1, 6, 3, 11, 2, 7, 1];
  var GUST = [[-34, -3, 30], [22, 3, 24], [-12, 9, 34], [52, 12, 40], [-58, 15, 22]];
  function light(g, h, sx, fy, bot) {
    var y, w, q, a, b, u = A.u, n = 0, d = A.px < A.rx ? -1 : 1, end = u >= 1 ? 26 : round(HZ + 1 + 21 * u), to = A.pxs + d * 15, e0 = sx + d * 24, e1 = sx - d * 24, f0 = e0 + (to - e0) * u, f1 = e1 - d * 44 * u;
    if (!h.lit || u <= 0) return; g.fillStyle = hex[h.lit];
    for (y = HZ; y <= end; y++) { q = (y - HZ) / max(4, min(end, 4) - HZ); a = round(e0 + (f0 - e0) * q + d * CUT[(y + 24) % 20] * u); b = round(e1 + (f1 - e1) * q - d * CUT[(y + 33) % 20] * u); if (a > b) { w = a; a = b; b = w; } a = max(0, a); b = min(180, b); if (b > a) g.fillRect(a, fy + y, b - a, 1); }
    if (end < bot) for (a += 4, q = 0; a < b - 6; a += TOOTH[q] + 3, q = (q + 2) % 12) { w = TOOTH[q]; if (a > 0 && a + w < 180) { g.fillRect(a, fy + y, w, TOOTH[q + 1]); g.fillRect(a + 2, fy + y + TOOTH[q + 1], w - 3, 1); } }      // where it ends, it ends in the grass
    if (h.gust) for (g.fillStyle = hex[h.gust]; n < 5; n++) {                     // the wind in it: a few long flat strokes, one drawing further each time
      q = GUST[n]; if (q[1] > end - 3) continue; a = round(sx + q[0] + ((A.f + n * 2) % WAVE) * 5); w = q[2] - abs((A.f + n * 2) % WAVE - 3) * 6; g.fillRect(a, fy + q[1], w, 1); g.fillRect(a + 5, fy + q[1] + 1, w - 13, 1);
    }
  }
  // the shadow of someone who stands before the sun: one shape, cut once, that lies from the feet towards you. [rows, half its width]
  var UPRIGHT = [2, 5, 2, 6, 2, 7, 4, 8, 1, 7, 1, 5, 1, 3, 1, 4, 3, 5, 1, 4, 1, 2], KNEEL = [1, 10, 1, 13, 3, 14, 1, 12, 1, 9, 1, 6, 1, 4, 1, 5, 3, 6, 1, 5, 1, 3];
  function shade(g, h, a, cx, sx, fy) {
    var x = a.x - cx, d = (x - sx) / 60, y = 1, i, j, q, t = a.clip; if (!h.lit || A.u < 0.9 || a.hidden || a.y < -2) return; g.fillStyle = hex[h.dark]; d = max(-1, min(1, round(d * 2) / 2)); q = t === 'laydown' && a.t > 1000 || t === 'arise' && a.t < 1100 || t === 'offer' && a.t > 1000 || /9$/.test(t) && a.rig7 && a.rig7.P[1] < (a.who === 'k9' ? 14 : 9.4) ? KNEEL : UPRIGHT;
    for (i = 0; i < q.length; i += 2) for (j = 0; j < q[i]; j++, y++) g.fillRect(round(x) + round(d * y) - q[i + 1], fy + y, q[i + 1] * 2, 1);
  }

  // They greet him. When he kneels, one lifts the light over the head, then the next: [which side the arm goes up]
  var LIFT = [1, -1, -1, 1, 1, -1];
  // and each has its own way: a deep bow; a wave; the light held high; both arms up; one sits down in the grass at last; one turns, and goes home
  // [first drawing, what the second has in place of its first rows (or of its last ones), the light in each]
  var DOES = [
    ['.###..../#####.../#####.../.#####../.######./#######./#######./######../.#####../.######./.######./.######./.#######/########/########', '.###..../#####.../#######./.#######/..######/.######./.######./.######./.######./.#######/########/########', 99, [-2, 7], [-2, 6]],
    ['........##/........##/...###..#./...###.##./...######./..######../.######.../.######.../#.#####.../#.#####.../..######../..#######./..##..###./..##..##../..##..##../..##..##..', '........../........../...###..../...###..##/...#######',5,[-2,9],[-2,9]],
    ['##......./.#.###.../.#.###.../.#.###.../.#######./..#######/...####.#/...####.#/...####.#/...##.#.#/...##.###/...##.##./...##.##./...##.##./...##.##.', '',0,[0,-2],[0,-2]],
    ['#...###...#/#...###...#/##..###..##/.#########./..#######../..#######../..#######../..#######../...#####.../...#####.../...#####.../...##.##.../...##.##.../...##.##.../...##.##...', '....###..../....###..../#...###...#/##.#####.##/.#########.',5,[10,-2],[10,0]],
    ['..###.../..###.../..###.../.#####../.######./.#######/########/########', '',0,[10,5],[10,5]],
    ['.##../.###./##.##/#...#/#...#', '.##../.##../.##../.###./.##..', 9, [6, 7], [6, 7]]].map(function (q, i) { var a = rows(q[0]); if (i > 4) { a = SIX[5].b.slice(0, 11).concat(a); return [a, a.slice(0, 11).concat(rows(q[1])), q[3], q[4]]; } return [a, (q[1] ? rows(q[1]) : []).concat(a.slice(q[2])), q[3], q[4]]; });
  function raised(j) { var r = A.st && A.st.r, t; if (!r) return false; t = joined(r); if (t >= 0) return j === 4 || j === 3 || j === 5 || t < 0.2 + j * 0.14 || t > 3.2 + j * 0.4; if (r.clip === 'laydown') return r.t > 1900 + j * 620; return r.clip !== 'laydown' && !!R.Art.laid9 && R.Art.laid9(r); }
  function six(g, cx, hz, kr, now) {
    if (R.Duel7Scene && R.Duel7Scene.peek()) return;      // the champion's duel: nobody is there but the two of them
    var L = A.h[A.s], i, j, q, m, x, w, u, k, b = kr ? kr.broken : null, on = typeof b === 'number';
    if (on) A.away = true; else if (A.away && A.lv > 0 && (A.cut || A.lv > 3)) A.away = false;
    if (on && A.lv > 1 && b > 2) A.away = false;
    if (A.cut) A.big = A.lv > 7;
    for (j = 0; j < 6; j++) {
      i = ORDER[j]; q = SIX[i]; m = 0; if (A.away) m = !on ? 2 : b < 0.1 + j * 0.17 ? 0 : b < 0.32 + j * 0.17 ? 1 : 2;
      x = round((A.big ? q.bx : q.x) - cx * FAR * (A.big ? 2 : 1)) - 3; w = !m && !A.away && raised(j); if (w && A.big && L.does) { if (A.did[i] < 0) A.did[i] = now; k = now - A.did[i]; if (i === 5) x += min(40, round(k * 3)); g.drawImage(L.does[i][i ? floor(k * (i === 3 ? 2 : 3)) & 1 : k > 0.5 && k % 5 < 3 ? 1 : 0], x, hz - 15, 16, 17); continue; } A.did[i] = -1;
      g.drawImage(L.six[i][(w ? 1 : m) + (A.big ? 3 : 0)], x, hz - (A.big ? 15 : 16), 16, 17);
if (w) {                                         // an arm, two pixels wide, from the shoulder straight up, and the light in the hand
        u = (A.big ? q.b : q.a)[0].length; u = x + 3 + (LIFT[i] > 0 ? u - 1 : -1); k = A.big ? 20 : 13; g.fillStyle = hex[HOUR[A.s].man]; g.fillRect(u, hz - k, 2, A.big ? 11 : 7); g.fillStyle = hex[HOUR[A.s].lamp]; g.fillRect(u - (LIFT[i] > 0 ? 0 : 1), hz - k - 3, 3, 3);
      }
    }
  }

  var AY = 0;
  function back(g, t, cx, fy, o) {
    AY = R.Art.step7(o); A.turn = R.Art.turn7(o); A.wound = o.karma && o.karma.wound || 0; var dt = t - A.t, kr = o.karma || null, k = Z.cl(kr && kr.trust !== undefined ? kr.trust : o.k || 0), want = level(k), hz = fy + HZ, bot = (o.bottom || fy + 44) - fy, now = R.Engine && R.Engine.real !== undefined ? R.Engine.real : t, h, q, i, y, w, to, L, r = A.st && A.st.r, rdt = now - A.r0;
    if (R.Art.karma9) R.Art.karma9(kr && kr.step !== undefined ? kr.step > 2 ? kr.step - 1 : kr.step : min(3, floor(k * 4)));
    if (dt === 0) { if (++A.held > 2) A.cut = true; } else A.held = 0;
    if (dt < 0 || dt > 0.5 || rdt > 0.5 || rdt < 0) A.cut = true;
    if (A.s < 0 || kr && kr.snap || !kr && abs(k - A.k) > 0.2) { A.lv = want; A.y = goal(); A.u = want / PEAK; A.v = 0; A.cut = true; A.s = -1; }
    A.k = k; A.r0 = now; i = floor(now * 10); if (i !== A.at) { A.at = i; tick(want); q = r ? joined(r) : -1; if (!(q >= 0 && q < 0.55) && i % (A.lv === PEAK ? 2 : 3) === 0) A.f = (A.f + 1) % WAVE; }
    // it is behind him. When he has gone elsewhere it is there, later; at the last it is there at once
    to = A.rx - cx + cx * FAR + (A.lv === PEAK && r && r.eyeX !== undefined ? (r.flip ? -1 : 1) * (r.eyeX - 4) : 0); q = r ? joined(r) : -1; if (q >= 0 && A.lv === PEAK) to += ((A.st.p.x + (A.st.p.flip ? -1 : 1) * (A.st.p.eyeX - 4)) - (r.x + (r.flip ? -1 : 1) * (r.eyeX - 4))) / 2; if (rdt < 0 || rdt > 0.1) rdt = 0.1;
    if (A.s < 0) { A.sx = to; A.pxs = A.px - cx; } else { w = to - A.sx; A.sx += max(-1, min(1, w)) * min(abs(w), rdt * (q >= 0 ? 24 : A.lv === PEAK || A.busy ? 90 : 14)); w = A.px - cx - A.pxs; A.pxs += max(-1, min(1, w)) * min(abs(w), rdt * 160); }
    A.s = OF[A.lv]; A.seen = 1; A.t = t; q = A.lv === PEAK ? 0 : AY; if (q && q < 4 && R.Art.more9) { hush(); if (A.st && !A.busy) A.st.fx.clear(); A.cut = false; R.Art.more9(g, q, cx, fy, bot, now); return; }      // when the day is there it is there, wherever they stand
    if (q) { R.Art.night9(g, cx, fy, bot); g.save(); R.Art.ring9(g, cx, fy); }
    paint(g, cx, fy, bot, now, kr); if (q) { g.restore(); R.Art.round9(g, cx, fy, now); }
  }
  function paint(g, cx, fy, bot, now, kr) {
    var h = HOUR[A.s], L = A.h[A.s], hz = fy + HZ, w, i, y, q; if (A.tint !== A.s) { dye(h); A.tint = A.s; } hush(); if (A.st && !A.busy) A.st.fx.clear();                // no sparks from him while it is quiet
    g.fillStyle = hex[h.sky[0][0]]; if (hz > TOP) g.fillRect(0, 0, 180, hz - TOP); g.drawImage(L.sky, 0, hz - TOP); stars(g, h, hz, now); w = floor(now * 1.2) % CW; for (i = w; i < 180; i += CW) g.drawImage(L.clouds, i, hz - TOP); g.drawImage(L.clouds, w - CW, hz - TOP);
    q = round(A.sx - cx * FAR);
    if (h.sun) for (i = h.rim ? 0 : 1; i < 2; i++) { g.fillStyle = hex[i ? h.sun : h.rim]; w = i ? SR : SR + 3; for (y = -w; y <= w; y++) if (A.y + y < HZ) g.fillRect(q - round(sqrt((w + 0.3) * (w + 0.3) - y * y)), fy + A.y + y, 2 * round(sqrt((w + 0.3) * (w + 0.3) - y * y)), 1); }
    birds(g, hz, now); g.fillStyle = hex[h.edge]; g.fillRect(0, hz - 1, 180, 1);
    g.fillStyle = hex[h.field]; g.fillRect(0, hz, 180, bot - HZ);
    if (A.turn && AY === 0) R.Art.motes7(g, h.blade || h.edge, 34, cx, max(0, hz - 74), fy + 6, now, -6, A.turn);      // the turn: the grass lets go of its seeds
    six(g, cx, hz, kr, now); A.cut = false;
    light(g, h, q, fy, bot);
    if (A.st) { shade(g, h, A.st.p, cx, q, fy); shade(g, h, A.st.r, cx, q, fy); }
    grass(g, h, 1, h.dark, cx, fy, bot);
  }
  function grass(g, h, i, c, cx, fy, bot) { var l = A.grass[A.f][i]; Z.put(g, l, cx, fy); if (l.fill) { g.fillStyle = hex[c]; g.fillRect(0, fy + l.fill, 180, max(0, bot - l.fill)); } }
  var OVER = [[-1, 4], [1, 7], [3, 3], [9, 5], [11, 8], [13, 4], [24, 6], [30, 5], [32, 3]];      // what grows in front of a sword that lies in it: [from his feet towards you, height]
  function front(g, t, cx, fy, o) {
    var h = HOUR[max(0, A.s)], bot = (o.bottom || fy + 44) - fy, r = A.st && A.st.r, d, i, x, n, q = A.lv === PEAK ? 0 : AY;
    if (q && q < 4) { R.Art.over9(g, q, cx, fy); return; } if (q) { g.save(); R.Art.ring9(g, cx, fy); }
    grass(g, h, 0, h.dark, cx, fy, bot);
    if (r && r.who === 'k9' && R.Art.laid9 && R.Art.laid9(r)) { g.fillStyle = hex[h.dark]; d = r.flip ? -1 : 1; for (i = 0; i < OVER.length; i++) { x = round((r.lie9 === undefined ? r.x : r.lie9) - cx + d * OVER[i][0]); n = OVER[i][1]; g.fillRect(x, fy + 3 - n, 1, n); g.fillRect(x + 1, fy + 1 - n, 1, 3); } }
    r = A.st && A.st.p; if (r && R.Art.sunk9 && R.Art.sunk9(r)) { g.fillStyle = hex[h.dark]; x = round(r.x - cx + (r.flip ? -1 : 1) * R.Art.sunk9(r)); g.fillRect(x - 4, fy + 1, 9, 3); g.fillRect(x - 4, fy - 3, 1, 4); g.fillRect(x - 2, fy - 5, 1, 6); g.fillRect(x + 2, fy - 4, 1, 5); g.fillRect(x + 4, fy - 2, 1, 3); }
    grass(g, h, 2, h.near, cx, fy, bot);
    if (bot > 34) { d = [0, 0, 1, 2, 2, 1][A.f]; Z.put(g, A.reed[d][0], cx, fy); Z.put(g, A.reed[d][1], cx, fy); i = A.h[max(0, A.s)].flower; for (x = round(STEM + 1 + d * 2 - cx * 1.35) % AGAIN - (i.width >> 1); x < 180; x += AGAIN) g.drawImage(i, x, fy + 64 - i.height); }
    if (q) g.restore();
  }

  // There is no wheel in this place: the ring is the sun. (fx7.js is loaded later, so its brush is asked for the first time a picture is made.)
  function hush() {
    var F = R.Art.fx7, f; if (!F || F.sun9) return; f = F.wheel; F.sun9 = true;
    F.wheel = function () { if (R.Engine && abs(R.Engine.real - seen) < 0.2) return; return f.apply(this, arguments); };
  }

  R.Art.kit9 = { A: function () { return A; }, HZ: HZ, SIX: SIX, FLOWER: FLOWER, mite: mite, lettered: lettered, dye: dye, bow: bow, BODY: BODY, WAVE: WAVE };
  R.Art.PLACE7[9] = { pals: HOUR.map(function (h) { return h.pal; }), build: build, back: back, front: front };
  var LIGHT = [[0.86, 0.88, 0.92], [0.9, 0.88, 0.94], [0.92, 0.88, 0.94], [1.05, 1.02, 1.02], [1.12, 1.08, 1.06]], RIM = [[0.14, 0.3, 0.34], [0.34, 0.2, 0.2], [0.34, 0.22, 0.2], [0.3, 0.26, 0.2], [0.3, 0.26, 0.2]];
  R.Art.LOOK7[9] = function (q, t, cx, fy, o, st) {
    var s = 0, i; if (A) { if (!A.seen) A.cut = true; A.seen = 0; if (st) { A.px = st.p.x; A.rx = st.r.x; A.busy = st.busy; A.st = st; } s = max(0, A.s); }
    seen = R.Engine ? R.Engine.real : 0; q.amb = [1.16, 1.16, 1.16]; q.body = LIGHT[s]; q.sky = RIM[s]; q.con = 1; q.pal = HOUR[s].pal;
    i = A && A.lv === PEAK ? 0 : AY; if (i && R.Art.light9) R.Art.light9(q, i); if (st && st.act === 9) st.rise = i === 1 ? -34 : 0;      // the field that has an underside needs room to show it
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
