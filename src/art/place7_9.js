// SHOW ME MY RIVAL - place 9 of the seventh fight, for the one who spared all six: THE FIELD. Tall dark grass without an end under a plain sky.
// The impossible fact: the ring that always hung behind his head has been the sun all along. It waits under the edge of the world. Every promise that
// is kept lets it climb one step, and at the last it stands behind his bowed head, as it always did.
//
// Drawn by "The classic pixel" (ART7.md). Five hours, HOUR, one for each quarter of k: flat bands of sky, a disc, a field in three tones, each with
// its own palette. Nothing in the sky or in the light moves while you look: a new hour waits for a cut or an impact drawing (as in place 4).
// Far off on the line stand the six he was, the ones you let live, each with a small light.
(function (R) {
  'use strict';
  var M = Math, abs = M.abs, max = M.max, min = M.min, round = M.round, floor = M.floor, sqrt = M.sqrt;
  var Z = R.Art.paint7, Q = R.Pal.R7, N = Q.night, S = Q.steel, G = Q.gold, T = Q.teal, W = Q.wood, B = Q.bone, O = Q.stone, C = R.Pal.C, hex = R.Pal.hex;
  var HZ = -17, SR = 42, SY = -36, FAR = 0.06;         // the horizon; the sun: its radius, and where its middle stands at the last (the height of a head that is bowed, on its knees)

  // sky: bands from the top down. edge: a thin line of light on the horizon. y: how far under its last place the sun still is. far, field, lit, dark: the grass
  var HOUR = [
    { sky: [N[0], N[1], T[0], T[1], C.deepTeal], edge: T[3], sun: 0, y: 80, field: T[0], lit: 0, dark: N[0], man: N[0], lamp: G[4], near: N[0], reach: -99 },
    { sky: [N[1], N[2], C.deepTeal, C.coldTeal], edge: C.moonBlue, sun: B[3], y: 48, field: T[1], lit: C.coldTeal, dark: T[0], man: N[0], lamp: G[4], near: N[0], reach: -11 },
    { sky: [O[2], O[3], B[1], B[2], B[3]], edge: B[4], sun: B[4], y: 34, field: T[1], lit: B[2], dark: T[0], man: T[0], lamp: G[4], near: N[0], reach: -6 },
    { sky: [B[1], B[2], B[3], W[5]], edge: C.flameCore, sun: C.flameCore, y: 17, field: T[1], lit: W[5], dark: T[0], man: T[0], lamp: G[5], near: N[0], reach: 0 },
    { sky: [C.moonBlue, B[3], C.ember, C.candleAmber], edge: G[5], sun: C.flameCore, y: 0, field: T[2], lit: G[3], dark: T[1], man: T[1], lamp: B[5], near: T[0], reach: 22 }
  ];
  var BAND = [999, 104, 71, 41, 17];                    // where a band of five begins, in units over the horizon
  var BODY = [N[0], B[1], B[2], B[3], B[4], B[5], W[0], W[1], W[2], W[3], W[4], W[5], O[2], O[3], S[1], S[3], S[5], Q.cloth[3], Q.violet[3]];      // the two of them, and the colour of a blow
  HOUR.forEach(function (h) { var p = BODY.slice(); h.sky.concat([h.edge, h.sun, h.field, h.lit, h.dark, h.man, h.lamp, h.near]).forEach(function (c) { if (c && p.indexOf(c) < 0) p.push(c); }); h.pal = p; });
  var A = null, seen = -9;

  // ---- the six, as one knows people from far away: how they stand. One in a long robe, one whose coat the wind has, one with an arm that hangs too low, one who is broad, one with a hand on the hip, one narrow and straight
  var SIX = [
    { x: 7, a: ['.###.', '.###.', '.###.', '#####', '#####', '#####', '#####', '#####', '#####', '#####'], l: [5, 5] },
    { x: 18, a: ['.###...', '.###...', '#####..', '#######', '#####.#', '.###...', '##.##..', '##.##..', '##.##..'], l: [-2, 4] },
    { x: 74, a: ['.###..', '.###..', '#####.', '#####.', '###.##', '###.##', '##.###', '##.##.', '##.##.'], l: [-2, 5] },
    { x: 97, a: ['..###..', '..###..', '#######', '#######', '#######', '.#####.', '.##.##.', '.##.##.', '.##.##.'], l: [7, 4] },
    { x: 162, a: ['..###', '..###', '#####', '#####', '##.##', '.####', '.##.#', '.##.#', '.##.#'], l: [5, 4] },
    { x: 173, a: ['###', '###', '###', '###', '###', '###', '#.#', '#.#', '#.#', '#.#'], l: [-2, 5] }];

  // ---- grass: long blades, all leaning one way. A tuft is a few of them with air between: [x, height, how far the point leans]
  var TUFT = [[[0, 5, 2], [3, 9, 4], [7, 6, 3]], [[0, 8, 3], [4, 5, 2]], [[0, 5, 2], [3, 11, 5], [7, 8, 3], [11, 4, 2]], [[0, 7, 3], [4, 10, 5], [9, 5, 2]], [[0, 6, 3], [4, 4, 2]]];
  var TALL = [6, 9, 14, 8, 5, 11, 16, 12, 7, 4, 3, 5, 9, 7, 4, 10, 13, 18, 11, 6, 8, 5, 3, 4, 7, 12, 8, 15, 10, 5];      // a meadow's edge, blade by blade
  function blade(l, x, y, h, lean, w, c) {             // two or three straight pieces, each thinner and further over
    var a = round(h * 0.45), b = round(h * 0.8), u = round(lean * 0.25), v = round(lean * 0.6); lean = round(lean); h = round(h);
    Z.poly(l, [x * 2, y * 2 + 1, (x + u) * 2, (y - a) * 2, (x + v) * 2, (y - b) * 2, (x + lean) * 2, (y - h) * 2, (x + lean) * 2 + 1, (y - h) * 2, (x + v + max(1, w - 1)) * 2 - 1, (y - b) * 2, (x + u + w) * 2 - 1, (y - a) * 2, (x + w) * 2 - 1, y * 2 + 1], c);
  }
  // the edge of a meadow: every blade a little behind the last, the ground under it filled
  function meadow(p, y, z, w, step, c, to, low) {
    var l = Z.lay(p, y - 48, to), x = l.ox / 2, i = 0, h, g; Z.box(l, l.ox, (y + 3) * 2, l.w, (to - y - 3) * 2, c);
    for (; x < (l.ox + l.w) / 2; x += step, i++) { h = TALL[(i + floor(i / 30) * 13) % 30] * z * (low ? low(x) : 1); g = round(TALL[(i / 3 + 9 | 0) % 30] * 0.35 * z); Z.box(l, x * 2, (y - g) * 2, step * 2, (g + 4) * 2, c); if (h > g + 2) blade(l, x, y - g, h, h * 0.42, w, c); }
    return Z.done(snapped(l));
  }
  function snapped(l) {                                // one pixel is one unit: every square of two by two gets one colour
    var d = l.img.d, x, y, i, c; for (y = 0; y + 1 < l.h; y += 2) for (x = 0; x + 1 < l.w; x += 2) { i = y * l.w + x; c = d[i + l.w + 1] || 0; d[i] = d[i + 1] = d[i + l.w] = d[i + l.w + 1] = c; } return l;
  }
  // a row of grass: y its foot, step the usual distance between tufts, z how large, solid: the ground under it is filled down to there
  function row(p, y, step, z, w, seed, c, solid, gap) {
    var l = Z.lay(p, y - 34, (solid || y) + 2), x = l.ox / 2, i = 0, q, k; if (solid) Z.box(l, l.ox, y * 2, l.w, (solid - y + 2) * 2, c);
    for (; x < (l.ox + l.w) / 2; i++) { q = TUFT[Z.h32(i, 3, seed) % 5]; if (!gap || !gap(x)) for (k = 0; k < q.length; k++) blade(l, round(x + q[k][0] * z * 0.9), y + 1, q[k][1] * z, q[k][2] * z, w, c); x += step * (0.55 + Z.rnd(i, 5, seed)); }
    return Z.done(snapped(l));
  }
  function mite(q, c, l) { var im = R.Pix.make(24, 20); q.a.forEach(function (s, y) { for (var x = 0; x < s.length; x++) if (s[x] === '#') R.Pix.fill(im, x * 2 + 6, (y + 10 - q.a.length) * 2, 2, 2, c); }); if (l) R.Pix.fill(im, q.l[0] * 2 + 6, (q.l[1] + 10 - q.a.length) * 2, 4, 4, l); return R.Pix.toCanvas(im); }

  function hollow(x) { x = ((x - 100) % 190 + 285) % 190 - 95; return x > -46 && x < 46 ? 0.4 : 1; }      // the near grass opens in the middle

  function* build() {
    var n, h; A = { s: -1, t: -9, k: 0, seen: 0, held: 0, cut: true, sx: 0, px: 40, rx: 130, h: [] }; yield;
    for (n = 0; n < 5; n++) {
      h = HOUR[n]; A.h[n] = { six: SIX.map(function (q) { return mite(q, h.man, h.lamp); }) }; yield;
      A.h[n].feet = row(1, 5, 31, 0.75, 1, 31, h.dark); yield;
      A.h[n].low = meadow(1.16, 22, 0.8, 2, 3, h.dark, 80); yield;
      A.h[n].near = meadow(1.5, 40, 1.6, 3, 5, h.near, 80, hollow); yield;
    }
  }

  // the light on the grass: a long shape that opens towards you, its sides cut by the grass in steps
  var CUT = [0, 0, 3, 3, 1, 1, 1, 5, 5, 2, 2, 6, 6, 6, 3, 3, 0, 0, 4, 4];
  var TOOTH = [9, 1, 5, 2, 14, 1, 6, 3, 11, 2, 7, 1];
  function light(g, h, sx, fy) {
    var y, w, u, a, b; if (!h.lit) return; g.fillStyle = hex[h.lit];
    for (y = HZ + 1; y <= h.reach; y++) { u = y - HZ; w = 30 + u * 2.7; a = round(sx - w * 1.12 + CUT[(u + 7) % 20]); b = round(sx + w * 0.8 - CUT[u % 20]); g.fillRect(max(0, a), fy + y, min(180, b) - max(0, a), 1); }
    if (h.reach < 9) for (a += 6, u = 0; a < b - 8; a += TOOTH[u] + 3, u = (u + 2) % 12) { w = TOOTH[u]; if (a > 0 && a + w < 180) { g.fillRect(a, fy + y, w, TOOTH[u + 1]); g.fillRect(a + 2, fy + y + TOOTH[u + 1], w - 3, 1); } }      // where it ends, it ends in the grass
  }
  // the shadow of someone who stands before the sun: from his feet away from it, wider and wider, towards you
  function shade(g, h, x, sx, fy, w0, w1, bot) {
    var y, d = (x - sx) / (-HZ + 26), w; if (!h.lit || h.reach < 0) return; g.fillStyle = hex[h.dark];
    for (y = 1; y < bot; y++) { w = w0 + (w1 - w0) * y / 30; g.fillRect(round(x + d * y * 1.5 - w / 2), fy + y, round(w), 1); }
  }

  function back(g, t, cx, fy, o) {
    var dt = t - A.t, k = Z.cl(o.k || 0), n = min(4, floor(k * 4 + 0.01)), hz = fy + HZ, bot = (o.bottom || fy + 44) - fy, h, q, i, y, y1, w, to, L;
    if (dt === 0) { if (++A.held > 2) A.cut = true; } else A.held = 0;
    if (dt < 0 || dt > 0.5) A.cut = true;
    to = A.rx - cx + (A.rx < A.px ? 11 : -11);
    if (A.s < 0 || A.cut || n < A.s || k - A.k > 0.2) { A.s = n; A.sx = to + cx * FAR; } else { w = to + cx * FAR - A.sx; A.sx += max(-1, min(1, w)) * min(abs(w), max(0, dt) * (A.busy ? 90 : 14)); }      // it is behind him. When he has gone elsewhere it is there, later
    A.k = k; A.cut = false; A.seen = 1; A.t = t; h = HOUR[A.s]; L = A.h[A.s]; hush(); if (A.st && !A.busy) A.st.fx.clear();                // no sparks from him while it is quiet
    for (i = 0, y1 = -999, q = h.sky.length; i < q; i++) { y = i ? hz - BAND[i + 5 - q] : 0; y1 = i < q - 1 ? hz - BAND[i + 6 - q] : hz; g.fillStyle = hex[h.sky[i]]; if (y1 > 0) g.fillRect(0, max(0, y), 180, y1 - max(0, y)); }
    q = round(A.sx - cx * FAR);
    if (h.sun) { g.fillStyle = hex[h.sun]; for (i = -SR; i <= SR; i++) { y = SY + h.y + i; if (y >= HZ) break; w = round(sqrt((SR + 0.3) * (SR + 0.3) - i * i)); g.fillRect(q - w, fy + y, w * 2, 1); } }
    g.fillStyle = hex[h.edge]; g.fillRect(0, hz - 1, 180, 1);
    g.fillStyle = hex[h.field]; g.fillRect(0, hz, 180, bot - HZ);
    for (i = 0; i < 6; i++) g.drawImage(L.six[i], round(SIX[i].x - cx * FAR) - 3, hz - 9, 12, 10);
    light(g, h, q, fy);
    shade(g, h, A.px - cx, q, fy, 13, 34, bot); shade(g, h, A.rx - cx, q, fy, 22, 62, bot);
    Z.put(g, L.low, cx, fy);
  }
  function front(g, t, cx, fy) { var L = A.h[A.s < 0 ? 0 : A.s]; Z.put(g, L.feet, cx, fy); Z.put(g, L.near, cx, fy); }

  // There is no wheel in this place: the ring is the sun. (fx7.js is loaded later, so its brush is asked for the first time a picture is made.)
  function hush() {
    var F = R.Art.fx7, f; if (!F || F.sun9) return; f = F.wheel; F.sun9 = true;
    F.wheel = function () { if (R.Engine && abs(R.Engine.real - seen) < 0.2) return; return f.apply(this, arguments); };
  }

  R.Art.PLACE7[9] = { build: build, back: back, front: front };
  var LIGHT = [[0.62, 0.7, 0.86], [0.74, 0.8, 0.92], [0.94, 0.93, 0.97], [1.06, 1.05, 1.05], [1.12, 1.11, 1.12]], RIM = [[0.14, 0.3, 0.34], [0.2, 0.3, 0.34], [0.24, 0.24, 0.24], [0.3, 0.28, 0.24], [0.3, 0.28, 0.24]];
  R.Art.LOOK7[9] = function (q, t, cx, fy, o, st) {
    var s = 0; if (A) { if (!A.seen) A.cut = true; A.seen = 0; if (st) { A.px = st.p.x; A.rx = st.r.x; A.busy = st.busy; A.st = st; } s = max(0, A.s); }
    seen = R.Engine ? R.Engine.real : 0; q.amb = [1.16, 1.16, 1.16]; q.body = LIGHT[s]; q.sky = RIM[s]; q.con = 1; q.pal = HOUR[s].pal;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
