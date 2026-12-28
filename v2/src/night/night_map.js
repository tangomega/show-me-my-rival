// SHOW ME MY RIVAL 2.0 - the fortress in soot (scene 'nmap', and the title 'title'): one black torn mass before a pale brushed sky, nine rooms on three floors and a stair.
// It is painted here, in the pixels of the fight (180 wide), in the hand of a_soot.js: three layings of the same drawing, baked when a scene begins, shown in turn.
//   rooms: { nave: 'new'|'lamp'|'dark'|'ajar', kiln: ... }     what you did there: nothing yet | let him up (gold) | broke him (red) | betrayed him (violet)
// A room you can go to is lit bone. A room where you did something holds the colour of it, and it has run down the wall. Every other room is nailed shut.
(function (R) {
  'use strict';
  var S = R.Soot, M = Math, P = R.Pal.R7, NM = R.NightMap = { W: 180, H: 250 }, E, T, FORT = [], SKY = {}, ROOM = {}, RUNS = {}, W = 180, H = 250, GR = 212;
  var RX = [16, 61, 128], RY = [60, 116, 172], RW = 42, RH = 40;
  var NAMES = [['bell', 'BELLS'], ['draught', 'DRAUGHT'], ['moon', 'MOON'], ['nave', 'NAVE'], ['feast', 'FEAST'], ['stage', 'STAGE'], ['wake', 'WAKE'], ['kiln', 'KILN'], ['leak', 'LEAK']];
  var CELLS = NAMES.map(function (q, i) { return { id: q[0], s: q[1], x: RX[i % 3], y: RY[M.floor(i / 3)] }; }), CELL = {}; CELLS.forEach(function (c) { CELL[c.id] = c; });
  var FULL = { bell: 'THE BELL TOWER', draught: 'THE DRAUGHT', moon: 'THE BLOOD MOON', nave: 'THE NAVE', feast: 'THE FEAST', stage: 'THE STAGE', wake: 'THE WAKE', kiln: 'THE KILN', leak: 'THE LEAK' };
  var HUE = { dark: 1, lamp: 2, ajar: 3 }, LAND = [100, 156, 212], SX = [111, 122];      // the three floors; the stair goes to and fro between two places
  function place(id) { var c = CELL[id]; return c ? [c.x + 21, c.y + 40] : [-10, 156]; }                    // 'out' is the left end of the middle floor
  // his way from one room to another: along the floor, up or down the stair, along the other floor
  function way(from, to) {
    var a = place(from), b = place(to), q = [a], y = a[1], d = b[1] > a[1] ? 1 : -1; if (a[1] === b[1]) return [a, b]; q.push([SX[0], y]);
    while (y !== b[1]) { q.push([SX[1], y + 14 * d], [109, y + 28 * d], [SX[1], y + 42 * d], [SX[0], y + 56 * d]); y += 56 * d; } q.push(b); return q;
  }
  // ------------------------------------------------------------------ what stands in each room, cut out of its light. L: the light, 0: ink, D: what the light only touches
  function arch(p, L) { p.arch(21, 40, 19, 17, L, 21); }
  var IN = {
    bell: function (p, L, D) { arch(p, L); p.rect(20, 2, 2, 12, 0); p.poly([17, 12, 25, 12, 28, 26, 32, 31, 10, 31, 14, 26], 0); p.disc(21, 33, 2.4, 0); p.line(14, 28, 27, 28, D, 1); p.rect(2, 37, 38, 3, 0); p.line(29, 31, 34, 40, 0, 1); },
    draught: function (p, L, D) { arch(p, L); [[8, 5, 26], [18, 2, 20], [29, 6, 24]].forEach(function (q, i) { p.poly([q[0], q[1], q[0] + 7, q[1], q[0] + 12, q[1] + q[2] * 0.7, q[0] + 5 + i * 2, q[1] + q[2], q[0] + 3, q[1] + q[2] * 0.6], 0); p.line(q[0] + 3, q[1] + 3, q[0] + 7, q[1] + q[2] * 0.7, D, 1); }); p.line(3, 34, 20, 33, D, 1); p.line(16, 36, 38, 35, D, 1); p.rect(2, 38, 38, 2, 0); },
    moon: function (p, L, D) { p.disc(21, 21, 19, D); p.disc(21, 21, 16, L); p.disc(27, 17, 4, D); p.disc(14, 26, 3, D); p.disc(17, 13, 2, D); p.line(21, 1, 21, 40, 0, 1.6); p.line(2, 21, 40, 21, 0, 1.6); p.line(7, 7, 35, 35, 0, 1); p.line(35, 7, 7, 35, 0, 1); },
    nave: function (p, L, D) { arch(p, L); p.rect(2, 6, 4, 34, 0); p.rect(13, 0, 3, 40, 0); p.rect(27, 0, 3, 40, 0); p.rect(36, 8, 4, 32, 0); p.poly([6, 10, 13, 4, 13, 9, 6, 16], 0); p.poly([30, 4, 36, 10, 36, 16, 30, 9], 0); p.rect(8, 30, 1, 9, 0); p.rect(33, 30, 1, 9, 0); p.rect(2, 38, 38, 2, 0); },
    feast: function (p, L, D) { p.rect(2, 8, 38, 32, L); p.poly([2, 8, 21, 2, 40, 8], L); p.rect(5, 26, 32, 3, 0); p.rect(8, 28, 2, 10, 0); p.rect(32, 28, 2, 10, 0); p.disc(20, 24, 5, 0, 3); p.rect(11, 20, 2, 6, 0); p.rect(29, 21, 3, 5, 0); [4, 34].forEach(function (x) { p.rect(x, 17, 3, 21, 0); }); p.line(12, 6, 12, 14, 0, 1); p.poly([10, 13, 15, 13, 14, 19, 11, 19], 0); p.line(28, 6, 28, 12, 0, 1); p.disc(28, 13, 2, 0); p.rect(2, 38, 38, 2, 0); },
    stage: function (p, L, D) { p.rect(2, 4, 38, 36, L); p.poly([2, 4, 40, 4, 40, 9, 30, 13, 21, 9, 12, 13, 2, 9], 0); p.poly([2, 4, 11, 4, 9, 20, 5, 33, 2, 33], 0); p.poly([31, 4, 40, 4, 40, 33, 37, 33, 33, 20], 0); p.line(6, 10, 5, 28, D, 1); p.line(36, 10, 37, 28, D, 1); p.rect(2, 33, 38, 7, 0); p.rect(5, 35, 32, 1, D); p.rect(20, 20, 3, 13, 0); p.disc(21.5, 18, 2.4, 0); p.line(17, 23, 26, 20, 0, 1.4); },
    wake: function (p, L, D) { arch(p, L); p.poly([9, 26, 33, 26, 35, 30, 7, 30], 0); p.rect(9, 29, 24, 9, 0); p.rect(12, 32, 18, 1, D); p.disc(14, 24.5, 2.2, 0); p.poly([15, 25, 30, 23, 32, 26, 15, 27], 0); p.rect(5, 18, 1, 20, 0); p.rect(36, 18, 1, 20, 0); p.rect(4, 14, 3, 4, 0); p.rect(35, 14, 3, 4, 0); p.rect(2, 38, 38, 2, 0); },
    kiln: function (p, L, D) { p.rect(2, 4, 38, 36, 0); p.arch(21, 38, 17, 14, D, 18); p.arch(21, 38, 14, 12, 0, 15); p.arch(21, 38, 13, 11, L > 1 ? 4 : 1, 14); [[12, 24, -2], [18, 15, 2], [25, 21, -1], [30, 27, 2]].forEach(function (q) { p.poly([q[0] - 5, 38, q[0] - 3, q[1] + 9, q[0] + q[2], q[1], q[0] + 3, q[1] + 8, q[0] + 5, 38], L > 1 ? 6 : 2); }); p.rect(4, 2, 1, 14, D); p.disc(4.5, 17, 1.6, D); p.rect(37, 2, 1, 9, D); p.poly([25, 31, 40, 31, 37, 34, 34, 34, 35, 39, 28, 39, 30, 34, 27, 34], 0); p.line(26, 31, 39, 31, L, 1); p.rect(2, 38, 38, 2, 0); },
    leak: function (p, L, D) { p.rect(2, 6, 38, 34, L); p.disc(21, 7, 19, L, 5); p.rect(2, 11, 24, 4, 0); p.rect(23, 11, 4, 10, 0); p.rect(21, 20, 8, 2, 0); p.rect(24, 23, 2, 3, 0); p.rect(25, 28, 1, 5, 0); p.rect(2, 34, 38, 6, 0); p.disc(25, 35, 9, D, 1.4); p.disc(25, 35, 5, 0, 0.8); p.rect(33, 6, 2, 28, 0); p.line(8, 15, 8, 20, 0, 1); }
  };
  function lit(id, v) { return S.keep('mr' + id + v, function () { var p = S.plate(RW, RH), c = CELL[id]; IN[id](p, 5, 3); return p.ink(v, { warp: 0.55, seed: c.x * 3 + c.y }).inked(R.Grit.doorInk && R.Grit.doorInk(id)); }); }
  function nailed(c, i, v) {                                         // shut: you can just see what stands in there
    return S.keep('mn' + i + v, function () {
      var p = S.plate(RW + 6, RH), q = S.plate(RW, RH), x, y, n; IN[c.id](q, 1, 2); for (y = 0; y < RH; y++) for (x = 0; x < RW; x++) p.a[y * (RW + 6) + x + 3] = q.a[y * RW + x];
      BOARDS[i].forEach(function (b, j) { var l = 1 + (i * 5 + j * 3) % 4, r = 43 + (i * 3 + j) % 4; p.line(l, b[0] + 1, r, b[1] + 1, 0, 8); p.line(l, b[0], r, b[1], 2, 5); p.line(l, b[0] - 2, r, b[1] - 2, 3, 1); [l + 4, r - 5].forEach(function (z) { p.rect(z, b[0] + (b[1] - b[0]) * (z - l) / (r - l) - 1, 2, 2, 0); }); });
      return p.ink(v, { warp: 0.4, seed: i * 19 });
    });
  }

  var BOARDS = [[[24, 19]], [[13, 16], [31, 27]], [[29, 33]], [], [[13, 11], [25, 30]], [[24, 20]], [[14, 19], [31, 30]], [[30, 27]], [[12, 9], [27, 31]]];

  // ------------------------------------------------------------------ the mass
  var PLATE = null, STEPS = [];
  function plate() {
    if (PLATE) return PLATE; var p = PLATE = S.plate(W, H), i, x, y;
    // rock, and the road that ends at the gate
    p.poly([0, 222, 9, 214, 13, 200, 170, 200, 176, 212, 180, 216, 180, 250, 0, 250], 0); p.poly([0, 156, 18, 156, 18, 163, 11, 164, 8, 170, 6, 164, 0, 163], 0); p.rect(3, 163, 3, 60, 0); p.rect(0, 151, 1, 6, 0); p.rect(5, 150, 1, 6, 0); p.rect(10, 151, 1, 6, 0); p.line(0, 151, 11, 152, 0, 1);
    // walls: the left one leans, the right one has lost its corner
    p.poly([12, 52, 174, 56, 175, 120, 177, 212, 9, 214, 12, 158, 13, 104], 0); p.poly([9, 214, 13, 160, 13, 214], 0); p.poly([172, 118, 178, 122, 178, 160, 180, 168, 180, 220, 170, 220], 0); p.poly([12, 88, 7, 96, 7, 104, 12, 108], 0); p.rect(173, 96, 4, 9, 0); p.poly([174, 70, 178, 74, 178, 80, 174, 84], 0);
    for (x = 62, i = 0; x < 104; x += 8, i++) p.rect(x, 49 - (i & 1), 5, 6, 0); for (x = 130, i = 0; x < 172; x += 8, i++) if (i !== 3) p.rect(x, 51 + (i & 1), 5, 6, 0);
    // the bell tower, the stair's tower, a chimney over the Kiln, a stump
    p.poly([15, 56, 16, 34, 13, 34, 13, 30, 59, 30, 59, 34, 57, 34, 58, 56], 0); p.poly([12, 31, 32, 7, 34, -2, 36, 7, 60, 31], 0); p.arch(28, 46, 3, 5, 3, 5); p.arch(44, 46, 3, 5, 3, 5); p.rect(33, 1, 2, 4, 0);
    p.poly([103, 60, 105, 22, 102, 22, 101, 15, 128, 15, 128, 22, 125, 22, 127, 60], 0); for (x = 102; x < 128; x += 7) p.rect(x, 11, 4, 5, 0); p.arch(115, 44, 3, 6, 5, 6);
    p.poly([76, 52, 77, 36, 75, 36, 75, 33, 86, 33, 86, 36, 85, 52], 0); p.poly([155, 58, 156, 44, 160, 41, 163, 45, 167, 39, 170, 44, 170, 60], 0);
    p.line(142, 54, 142, 30, 0, 1.4); p.poly([143, 30, 156, 33, 151, 36, 157, 41, 143, 40], 0);
    // small hard lights in the stone
    [[20, 44], [90, 46], [109, 30], [121, 53], [160, 50]].forEach(function (q) { p.rect(q[0], q[1], 1, 4, 6); });
    // the stair: a shaft, a landing on every floor
    p.poly([106, 66, 115, 58, 124, 66, 125, 212, 105, 212], 0); for (i = 0; i < 5; i++) { x = i & 1; y = 100 + i * 28; if (y > 212) break; steps(p, x ? 122 : 109, y, x ? 109 : 122, y + (y + 14 > 212 ? 0 : 14)); if (y + 28 <= 212) steps(p, x ? 109 : 122, y + 14, x ? 122 : 109, y + 28); }
    function steps(p, x0, y0, x1, y1) { var n = 6, k, X = x0 < x1 ? 1 : -1; for (k = 0; k < n; k++) STEPS.push([M.round(M.min(x0 + X * k * 2.4, x0 + X * (k + 1) * 2.4)), M.round(y0 + (y1 - y0) * k / n)]); }
    // the ledges he walks on
    [100, 156, 212].forEach(function (y) { p.rect(13, y, 162, 2, 0); p.line(14, y, 175, y, 2, 1); });
    return p;
  }
  // under it: the light of the sky on wet rock, and roots of the wall
  function fort(v) { if (!FORT[v]) CELLS.forEach(function (c, i) { nailed(c, i, v); }); return FORT[v] || (FORT[v] = plate().ink(v, { warp: 0.85 }).inked('petrol')); }
  function sky(v, top) {                                              // top: where the fortress begins on this screen
    var k = v + ',' + top + ',' + E.H; if (SKY[k]) return SKY[k]; if (v === 0) SKY = {};
    return (SKY[k] = S.from(180, E.H, function (x, y) {
      var q = y - top, dx = x - 140, dy = q - 24, r = M.sqrt(dx * dx + dy * dy) + (S.fl(x + v * 30, y) - 0.5) * 6 + (S.big1(x + v * 40, y, 9) - 0.5) * 6, s = S.st(x + v * 17, y + v * 29), f = S.fl(x + v * 40, y), t; if (q > 226) return 0;
      if (r < 35) return s < 0.04 ? 5 : 6; if (r < 38) return 3;
      t = r < 62 ? 5 : 4; if (S.big1(x * 0.55 + y * 0.5, y * 1.6 - x * 0.3, 26, 4) > 0.66) t = 3; if (y < 26 - S.big1(x, 3, 14) * 20) t = 3; if (q > 150 && t > 3) t = 5; return S.brush(t, s, f);
    }).inked('rose').get(0));
  }
  function runs(id, v, hue) {                                        // what ran down the wall from the window
    return S.keep('mu' + id + v, function () { var z = CELL[id].x; return S.from(46, 46, function (x, y) { var c = M.floor(x / 2), l = 4 + M.pow(R.Grit.h(c, z, 81), 3) * 42 * (1 - M.abs(x - 23) / 34), s = S.st(x * 3 + z, y + v * 9), w = R.Grit.h(c, z, 82) < 0.24; if (x < 3 || x > 42) return -1; if (y < 3) return s < 0.2 ? 2 : 4; if (w || y > l) return -1; return y > l - 2 ? 4 : s > 0.6 ? 3 : 2; }); }).get(hue);
  }
  NM.load = function () { /* nothing to fetch: it is painted */ }; NM.ready = function () { return true; };
  NM.bake = function (top) { E = R.Engine; NM.next = { top: top, n: 1 }; fort(0); sky(0, top); };
  NM.more = function () { var q = NM.next; if (!q || q.n > 2) return; fort(q.n); sky(q.n, q.top); q.n++; };          // the other two layings, one for each picture that follows

  function flame(g, x, y, i, t) { var n = M.floor(t * 9 + i * 3), h = 2 + M.floor(R.Grit.h(n, i, 3) * 3); g.fillStyle = R.Pal.hex[P.gold[4]]; g.fillRect(x, y - h, 1, h); if (h > 3) { g.fillStyle = R.Pal.hex[P.gold[5]]; g.fillRect(x, y - 2, 1, 1); } }
  // what moves in a room that is open: seen from outside, so only a few hard pixels
  function alive(g, id, x, y, t, m) {
    var i, a, b, H = R.Grit.h, r = function (c, u, v, w, h) { R.D.rect(g, M.round(x + u), M.round(y + v), M.max(1, M.round(w)), M.max(1, M.round(h)), c); }, two = M.floor(t * 6);
    if (id === 'bell') { a = M.sin(t * 1.7) * 7; for (i = 0; i < 9; i++) r(m[0], 34 + a * i / 9, 6 + i * 3, 1, 3); r(m[0], 31 + a, 31, 6, 2); }
    if (id === 'draught') for (i = 0; i < 9; i++) { a = (H(i, 1, 5) * 44 + t * (24 + i * 3)) % 40; b = 8 + H(i, 2, 5) * 28 + M.sin(t * 2 + i) * 2; if (a < 37) r(i % 3 ? m[0] : m[6], 2 + a, b, 3, 1); }
    if (id === 'moon') { a = t % 7; if (a < 0.5) { r(m[0], 12, 19, 7, 1); r(m[0], 24, 19, 7, 1); } else { r(m[0], 12, 17, 7, 1); r(m[0], 24, 17, 7, 1); r(m[0], 14 + (a > 3.5 ? 2 : 0), 18, 2, 2); r(m[0], 26 + (a > 3.5 ? 2 : 0), 18, 2, 2); } }
    if (id === 'feast') { for (i = 0; i < 3; i++) flame(g, M.round(x + 14 + i * 7), M.round(y + 24), i + 5, t); }
    if (id === 'stage') { a = 21 + M.sin(t * 0.8) * 9; for (i = 0; i < 12; i++) r(m[6], a - i * 0.5, 14 + i, 2 + i, 1); r(m[0], 20, 20, 3, 13); r(m[0], 19, 16, 5, 5); }
    if (id === 'wake') if (t % 5 < 0.25) r(m[0], 12, 22, 18, 1);
    if (id === 'kiln') for (i = 0; i < 5; i++) { a = (H(i, 3, 5) + t * (0.3 + i * 0.07)) % 1; r(P.gold[i & 1 ? 4 : 5], 13 + H(i, 4, 5) * 16 + M.sin(t * 3 + i) * 2, 34 - a * 26, 1, 1); }
    if (id === 'leak') { a = (t * 1.3) % 1; if (a < 0.7) r(m[0], 25, 27 + a * 9, 1, 2); for (i = 0; i < 4; i++) r(m[(two + i) % 3 ? 3 : 5], 5 + i * 9 + (two + i) % 3, 36 + (i & 1) * 2, 6, 1); }
  }
  function windows(g, id, v, y, hue, mark, k) {                      // k: 0..1, how far the colour has run
    var c = CELL[id]; if (!hue || k < 1) g.drawImage(lit(id, v).get(0), c.x, y + c.y);
    if (hue && k > 0) { g.save(); if (k < 0.7) S.spread(g, c.x + 21, y + c.y + 24, k * 60 + 2); g.drawImage(lit(id, v).get(hue), c.x, y + c.y); g.restore(); if (k > 0.4) { var l = M.round(46 * M.min(1, (k - 0.4) / 0.6)); g.drawImage(runs(id, v, hue), 0, 0, 46, l, c.x - 2, y + c.y + 37, 46, l); } }
    if (mark !== 'dark' || id !== 'nave') alive(g, id, c.x, y + c.y, E.real, S.HUES[hue && k > 0.6 ? hue : 0]);
    if (id === 'nave' && mark !== 'dark') { flame(g, c.x + 8, y + c.y + 30, 1, E.real); flame(g, c.x + 33, y + c.y + 30, 2, E.real); }
  }
  // s: { rooms, open, at, back, walk, names, pour: id of the room whose colour is running now, k }; y: the top of the fortress
  NM.draw = function (g, s, t, y) {
    var v = NM.next && NM.next.n > 2 ? S.beat() : 0, i, c, m, hue, on, u, x; NM.more(); g.drawImage(sky(v, y), 0, 0);
    for (i = 0; i < 16; i++) { u = 1 - ((R.Grit.h(i, 1, 2) + t * (0.02 + R.Grit.h(i, 2, 2) * 0.03)) % 1); x = (R.Grit.h(i, 3, 2) * 220 + M.sin(t + i) * 7 + t * 5) % 200 - 10; R.D.rect(g, x, y - 20 + u * 220, 1 + (i % 3), 1 + (i & 1), S.INK); }
    if (s.him) him(g, 114, y + 12, t);
    g.drawImage(fort(v).get(0), 0, y); R.D.rect(g, 0, y + H - 1, 180, 400, S.INK);
    for (i = 0; i < STEPS.length; i++) { R.D.rect(g, STEPS[i][0], y + STEPS[i][1], 3, 3, P.steel[0]); R.D.rect(g, STEPS[i][0], y + STEPS[i][1], 3, 1, (i + v) % 7 ? S.DUST : S.DEEP); }
    for (i = 0; i < CELLS.length; i++) {
      c = CELLS[i]; m = s.rooms[c.id]; on = s.open.indexOf(c.id) >= 0; hue = HUE[m] || 0;
      if (hue || on || s.lit && s.lit.indexOf(c.id) >= 0 || m === 'new' && (s.at || c.id === 'nave') && c.id === 'nave') windows(g, c.id, v, y, hue, m, s.pour === c.id ? s.k : 1); else g.drawImage(nailed(c, i, v).get(0), c.x - 3, y + c.y);
      if (s.names) { if (on) { u = M.floor(t * 3) & 1; x = M.max(RW + 2, R.Font.width(c.s) + 17); S.stroke(g, c.x + 21 - (x >> 1) + (c.s.length > 6 ? 3 : 0), y + c.y + 42, x, 11, 0, u ? 6 : 5, 3, false); T(g, c.s, c.x + 21, y + c.y + 44, S.INK, 'center'); } else T(g, c.s, c.x + 21, y + c.y + 44, m && m !== 'new' ? S.WHITE : S.DUST, 'center'); }
    }
    if (s.open.indexOf('out') >= 0) { u = M.floor(t * 3) & 1; S.stroke(g, -3, y + 167, 33, 15, 0, 0, 9, false, true); R.D.poly(g, [6 - u, y + 170, 2 - u, y + 174.5, 6 - u, y + 179], S.WHITE); T(g, 'OUT', 9, y + 171, S.WHITE); }
    if (s.at) S.you(g, s.at.x, y + s.at.y + 1, s.walk ? M.floor(t * 9) : 0, s.back);
  };
  function him(g, x, y, t) {                                         // on the highest stone, before the sun: the one the title means
    var i, a, b, px = x - 3, py = y - 10, n = 15; for (i = 0; i < n; i++) { a = x + 2 + i * 2.1; b = y - 9 + M.sin(t * 5 - i * 0.55) * i * 0.3 - i * 0.14; R.D.rect(g, a, b, 3, M.max(1, 3 - i * 0.12), i % 5 === 3 ? P.cloth[2] : P.cloth[4]); if (i > 3) R.D.rect(g, a, b + 3 + M.sin(t * 6 - i * 0.5) * 1.6, 2, 1, P.cloth[3]); }
    S.him(g, x, y); R.D.line(g, x - 5, y - 9, x - 9, y, S.INK, 1);
  }

  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function music(n) { try { R.Audio.music(n, 1.2); } catch (e) { /* silent */ } }
  function button(g, b, down) { S.paper(g, b.x, b.y + (down ? 1 : 0), b.w, b.h, 40 + b.s.length % 3, { kind: down ? 2 : b.soft ? 3 : 0 }); R.NightUI.T(g, b.s, b.x + (b.w >> 1), b.y + (b.h >> 1) - 3 + (down ? 1 : 0), down || b.soft ? S.BONE : S.INK, 'center'); }
  function hitB(bs, x, y) { for (var i = 0; i < bs.length; i++) if (x >= bs[i].x && x < bs[i].x + bs[i].w && y >= bs[i].y - 2 && y < bs[i].y + bs[i].h + 2) return bs[i].id; return null; }
  NM.button = button; NM.hitB = hitB; NM.IN = IN; NM.alive = alive; NM.flame = flame; NM.sky = sky; NM.him = him; NM.closer = closer;

  // through the window: the picture itself, nearer in whole steps, until the room's light is all there is
  function dive(g, id, k) { var c = CELL[id]; closer(g, [1, 2, 2, 3, 3, 4, 5, 6, 8][M.min(8, M.floor(k * 9))], c.x + 21, sc.top + c.y + 22); }
  function closer(g, z, cx, cy) {
    E = R.Engine; var w = 180 / z, h = E.H / z, x = M.max(0, M.min(180 - w, cx - w / 2)), y = M.max(0, M.min(E.H - h, cy - h / 2)), m, q; if (z < 2) return;
    m = g.getTransform(); if (!NM.cv) NM.cv = document.createElement('canvas'); if (NM.cv.width !== 180 || NM.cv.height !== E.H) { NM.cv.width = 180; NM.cv.height = E.H; }
    q = NM.cv.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(g.canvas, m.e, m.f, 180 * m.a, E.H * m.d, 0, 0, 180, E.H); g.save(); g.imageSmoothingEnabled = false; g.drawImage(NM.cv, M.round(x), M.round(y), M.ceil(w), M.ceil(h), 0, 0, M.ceil(w) * z, M.ceil(h) * z); g.restore();
  }

  // ------------------------------------------------------------------ the map between two fights
  var sc = {
    enter: function (o) {
      E = R.Engine; T = R.NightUI.T; sc.o = o; sc.t = 0; sc.line = o.line; sc.gone = null; sc.pressed = null; sc.zoom = 0; sc.s = { rooms: o.rooms, open: o.open.slice(), lit: o.whole ? o.open.slice() : null, at: { x: place(o.from)[0], y: place(o.from)[1] }, names: true, back: false, walk: false, pour: HUE[o.rooms[o.from]] ? o.from : null, k: 0 }; music(o.music || 'bonfire');
      sc.top = M.max(E.safe.top || 0, 0); sc.top += o.whole ? M.max(0, M.round((E.H - sc.top - 262) * 0.5)) : M.max(0, M.min(44, M.round((E.H - sc.top - 324) * 0.62))); NM.bake(sc.top); if (sc.s.pour) E.after(0.7, function () { sfx('splash', 0.6, 0.7); });
      var y = E.H - 22 - M.min(8, E.safe.bottom || 0), n = o.go.length, w = M.floor((174 - (n - 1) * 4) / n); sc.bs = o.go.map(function (q, i) { return { id: q.id, s: q.s, x: 3 + i * (w + 4), y: y, w: w, h: 18 }; });
    },
    update: function (dt) { sc.t += dt; sc.s.k = M.max(0, M.min(1, (sc.t - 0.6) / 2.2)); sc.s.k = 1 - (1 - sc.s.k) * (1 - sc.s.k); },
    draw: function (g) {
      var i, y = sc.top + 232, ls, f = sc.o.file || [], b = (sc.bs[0] ? sc.bs[0].y : E.H - 14) - 9; NM.draw(g, sc.s, sc.t, sc.top);
      ls = R.Font.wrap(sc.line, 172); if (E.H - sc.top > 345) y += 8; for (i = 0; i < ls.length && y < b; i++, y += 9) T(g, ls[i], 90, y, S.BONE, 'center');
      y += 5; for (i = 0; i < f.length; i++) { if (y > b) break; T(g, f[i], 90, y, i ? S.WHITE : S.GREY, 'center'); y += 9; }
      if (!sc.gone) for (i = 0; i < sc.bs.length; i++) button(g, sc.bs[i], sc.pressed === sc.bs[i].id);
      if (sc.zoom > 0) dive(g, sc.into, sc.zoom);
    },
    at: function (x, y) {
      var h = hitB(sc.bs, x, y), my = y - sc.top, i, q; if (h || sc.gone) return h; if (x < 15 && my > 122 && my < 168) return 'out';
      for (i = 0; i < CELLS.length; i++) { q = CELLS[i]; if (x >= q.x - 1 && x < q.x + RW + 1 && my >= q.y - 1 && my < q.y + 54) return q.id; }
      return null;
    },
    down: function (x, y) { sc.pressed = sc.at(x, y); },
    up: function (x, y) { var k = sc.at(x, y), p = sc.pressed; sc.pressed = null; if (!k || k !== p || sc.gone) return; if (sc.s.open.indexOf(k) >= 0) sc.leave(k); else { sfx('clank', 0.7, 0.6); sc.line = k === sc.o.from ? 'YOU COME FROM THERE.' : k === 'out' ? 'THE GATE IS SHUT.' : FULL[k] + '. NAILED SHUT. THIS ROOM IS NOT BUILT YET.'; } },
    key: function (k) { var i = +k - 1; if (sc.gone) return; if (sc.bs[i]) sc.leave(sc.bs[i].id); else if (sc.bs.length === 1) sc.leave(sc.bs[0].id); },
    leave: function (k) {
      var pa = way(sc.o.from, k); sc.gone = k; sc.s.open = []; sfx('select');
      E.co(function* () { var i, a, b, d, t = 0, n = 0; sc.s.walk = true; for (i = 0; i + 1 < pa.length; i++) { a = pa[i]; b = pa[i + 1]; d = M.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); sc.s.back = b[0] < a[0]; for (; t < d; t += sc.o.whole ? 1.7 : 1.05) { sc.s.at.x = a[0] + (b[0] - a[0]) * t / d; sc.s.at.y = a[1] + (b[1] - a[1]) * t / d; if (n++ % 13 === 0) sfx('step', 0.7 + (n % 26 > 13 ? 0.08 : 0), 0.6); yield 0.016; } t -= d; } sc.s.walk = false; if (CELL[k]) { sfx('gust', 0.7, 0.8); sc.into = k; for (i = 0; i <= 14; i++) { sc.zoom = i / 14; yield 0.016; } } sc.o.done(k); });
    }
  };

  // ------------------------------------------------------------------ the title. It begins close to him, on the highest stone; then the eye steps back until the whole fortress stands there, and the name is painted over it
  var BACK = [[1.5, 6], [1.9, 5], [2.2, 4], [2.5, 3], [2.9, 2]], NAME = 3.1, DONE = 4.3;
  var ti = {
    enter: function (o) { E = R.Engine; T = R.NightUI.T; ti.t = 0; ti.pressed = null; ti.o = o; ti.gone = 0; ti.ask = false; if (ti.seen) ti.t = DONE; ti.seen = true; music('title'); ti.make(); ti.top = M.max((E.safe.top || 0) + 40, ti.bs[0].y - 226); NM.bake(ti.top); ti.s = { rooms: o.rooms, open: [], at: null, names: false, him: true }; },
    make: function () { var y = E.H - 24 - M.min(8, E.safe.bottom || 0), m = R.Save.data.settings.muted; var row = [{ id: 'list', s: 'PICK A FIGHT' }, { id: 'mute', s: m ? 'SOUND: OFF' : 'SOUND: ON' }], w; if (ti.ask) { row = [{ id: 'erase', s: 'START OVER' }, { id: 'keep', s: 'KEEP IT' }]; if (R.NightGame.knows()) row.unshift({ id: 'skip', s: 'ALL AT ONCE' }); } else if (ti.o.goon) row.unshift({ id: 'new', s: 'NEW GAME' }); w = M.floor((174 - (row.length - 1) * 3) / row.length); row.forEach(function (b, i) { b.x = 3 + i * (w + 3); b.y = y; b.w = w; b.h = 18; b.soft = true; }); if (ti.o.goon && !ti.ask) row[1].s = 'ANY FIGHT'; ti.bs = ti.ask ? row : [{ id: 'go', s: ti.o.goon ? 'GO ON' : 'GO IN', x: 3, y: y - 24, w: 174, h: 21 }].concat(row); },
    update: function (dt) { var a = ti.t; ti.t += dt; BACK.forEach(function (q, i) { if (a < q[0] && ti.t >= q[0]) sfx(i === 4 ? 'big_bell' : 'gust', i === 4 ? 0.5 : 0.6 + i * 0.1, i === 4 ? 0.7 : 0.4); }); if (ti.gone) { ti.gone += dt; if (ti.gone > 0.3 && !ti.left) { ti.left = true; ti.o.done('go'); } } },
    draw: function (g) {
      var i, p, st = E.safe.top || 0, up = M.max(ti.top - 26, st + 50), room = up - st - 4, h = S.fit('MY RIVAL', 32, 166), y; h = M.min(h, M.floor((room + 2) / 2.5)); y = st + M.max(5, M.round((room - h * 2.3) * 0.42)); p = R.Headland.title(g, up, ti.t, ti.bs[0].y - 2); him(g, p[0], p[1], ti.t);
      for (i = 0; i < 2; i++) {                                        // bone with a black hem, so that it can be read over sky and stone alike
        var w = [ 'SHOW ME', 'MY RIVAL' ][i], u = (ti.t - NAME - i * 0.5) / 0.6, Y = y + M.round(h * 1.26) * i; if (u <= 0) continue;
        g.save(); if (u < 1) { g.beginPath(); g.rect(0, 0, 180 * u, E.H); g.clip(); } [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (q) { S.big(g, w, 7 + q[0], Y + q[1], h, S.INK); }); S.big(g, w, 7, Y, h, S.WHITE); g.restore();
      }
      for (i = 0; i < BACK.length; i++) if (ti.t < BACK[i][0]) { closer(g, BACK[i][1], p[0], p[1] - 8); return; }
      if (ti.gone) { closer(g, [1, 2, 3, 4, 6, 8][M.min(5, M.floor(ti.gone * 20))], 18, M.round(ti.top + (ti.bs[0].y - ti.top) * 0.5)); return; }
      if (ti.t < DONE) return;
      if (ti.ask) { S.slab(g, ti.bs[0].y - 25, 60, true); T(g, 'YOUR NIGHT IN THE FORTRESS WILL', 90, ti.bs[0].y - 21, S.WHITE, 'center'); T(g, 'BE GONE. START OVER?', 90, ti.bs[0].y - 11, S.WHITE, 'center'); }
      for (i = 0; i < ti.bs.length; i++) button(g, ti.bs[i], ti.pressed === ti.bs[i].id);
    },
    down: function (x, y) { if (ti.t < DONE) { ti.t = DONE; ti.pressed = null; return; } ti.pressed = hitB(ti.bs, x, y); },
    up: function (x, y) { if (ti.gone) return; var k = hitB(ti.bs, x, y), p = ti.pressed; ti.pressed = null; if (k && k === p) ti.press(k); },
    key: function (k) { if (ti.ask) { ti.press(k === 'y' ? 'erase' : 'keep'); return; } ti.press(k === 'n' && ti.o.goon ? 'new' : 'go'); },
    press: function (k) { if (ti.gone) return; ti.t = M.max(ti.t, DONE); sfx('select'); if (k === 'mute') { var s = R.Save.data.settings; s.muted = !s.muted; R.NightGame.mute(); R.Save.commit(); ti.make(); return; } if (k === 'new' && ti.o.goon || k === 'keep') { ti.ask = k === 'new'; ti.make(); return; } if (k === 'erase') k = 'new'; if (k === 'go' && !ti.o.goon) { ti.gone = 0.001; ti.left = false; sfx('gust', 0.7, 0.8); return; } ti.o.done(k); }
  };
  R.Scenes = R.Scenes || {}; R.Scenes.nmap = sc; R.Scenes.title = ti;
})(globalThis.RIVAL = globalThis.RIVAL || {});
