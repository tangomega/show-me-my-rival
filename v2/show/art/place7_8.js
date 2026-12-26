// SHOW ME MY RIVAL - the seventh fight, version 8: RUTHLESS (ART7.md). You have ended everything, and this is what is left of everything.
//
// A page of bone white, a black sun larger than anything on it, two men in ink, and one red. The red is a clock and a fever:
//   o.karma = { heat: 0..3, time: 0..1 }   time: the rim of the sun runs out like the hand of a clock; in its last fifth it beats
//   heat 0 the rim and his sash | 1 his shadow turns red and reaches for you | 2 the horizon and the edge of his blade | 3 his half of the ground
// The world is taken away by k: a ruined city, banners, crows | the banners lie | the horizon alone | not even that, and the sun hangs there whole.
// Woodcut: what is black in front of the sun is cut free of it by a white line. The bodies are drawn once in white, a pixel to each side, under themselves.
// The wheel is not drawn here: the six stand in his back (body7_8.js). The player's browns become ink (map7).  In the rough hands (grit7.js) he keeps them.
// This file is the first of its four places. The other three (a blade for a bridge, the fall, the page as a clock) are in place7_8b.js: STEP says which.
(function (R) {
  'use strict';
  // Which of its four places a pure fight stands in, 0 to 3: the stage, unless a passage says otherwise (scene7_pure.js). u: how far that passage is, 0 to 1
  var WAY = R.Art.way7 = { step: null, u: 1 };
  R.Art.step7 = function (o) { var q = o.karma; return WAY.step !== null ? WAY.step : q && q.step !== undefined ? q.step : Math.max(0, Math.min(4, Math.floor((o.k || 0) * 5 + 0.001))); };
  // The turn of a stage (karma.half: 0, then 1 to its end): something about the place is another one from then on. 0 to 1, in twelve drawings
  var SINCE = null; R.Art.turn7 = function (o) { var q = o.karma, now = R.Engine && R.Engine.real || 0; if (!q || !q.half) { SINCE = null; return 0; } if (SINCE === null || now < SINCE) SINCE = now; return Math.min(12, Math.floor((now - SINCE) * 11)) / 12; };
  // small things in the air, slowly: n of them, dy: which way, and how fast. up to y1 (0 is the top of the picture)
  R.Art.motes7 = function (g, c, n, cx, y0, y1, now, dy, u) {
    var i, h = y1 - y0, x, y, t = Math.floor(now * 8) / 8; g.fillStyle = R.Pal.hex[c];
    for (i = 0; i < n * u; i++) { x = ((i * 53 + i * i * 7 - cx * (0.3 + i % 3 * 0.25) + Math.round(Math.sin(t * 0.7 + i) * 4)) % 180 + 180) % 180; y = ((i * 37 + i * i * 11 + t * dy * (1 + i % 3 * 0.4)) % h + h) % h + y0; g.fillRect(Math.floor(x), Math.floor(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
  };
  var M = Math, round = M.round, max = M.max, Z = R.Art.paint7, Q = R.Pal.R7, hex = R.Pal.hex, A = null;
  var INK = Q.night[0], G1 = Q.stone[1], G2 = Q.stone[3], G3 = Q.stone[5], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var HZ = 12, SR = 60, SX = 90, SY = -68, SP = 0.06;                         // the horizon over the floor line; the sun: radius, middle, parallax

  function form(g, q, x, y) { var i; g.beginPath(); g.moveTo(x + q[0], y + q[1]); for (i = 2; i < q.length; i += 2) g.lineTo(x + q[i], y + q[i + 1]); g.closePath(); g.fill(); }
  // a list of forms -> a canvas at two pixels a unit, no soft edge. x0, y0 its left upper corner
  function bake(w, h, x0, y0, col, list) {
    var cv = document.createElement('canvas'), g, d, i, c = R.Pal.rgb[col], im; cv.width = w * 2; cv.height = h * 2; g = cv.getContext('2d', { willReadFrequently: true }); g.scale(2, 2); for (i = 0; i < list.length; i++) form(g, list[i], -x0, -y0);
    im = g.getImageData(0, 0, w * 2, h * 2); d = im.data; for (i = 0; i < d.length; i += 4) { d[i + 3] = d[i + 3] > 120 ? 255 : 0; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } g.putImageData(im, 0, 0); return cv;
  }
  // His shadow, as a low sun lays it: a stencil with two legs, a back, a head. While he is calm it is ink and short; when it grows red it reaches for your feet. The six are not in it
  var MAN = [[-6, 1, -1, 1, -1, 12, 2, 12, 2, 1, 7, 1, 7, 12, 9, 12, 9, 22, -8, 22, -8, 12, -6, 12], [-3, 22, 4, 22, 4, 29, -3, 29]];      // every edge runs with it or across it
  function lean(d, along, deep, l) { return FORM[l].map(function (q) { return q.map(function (v, i) { return i & 1 ? max(1, v * deep) : (v * (1 + q[i + 1] / 40) - q[i + 1] * along) * d; }); }); }
  // Where the picture has room for it the shadow is far larger than he is, and has a sword up that he has not (ARMED)
  var LONG = [[-7,1,-2,1,-1,14,1,14,3,1,9,1,6,15,-5,15],[-10,9,11,7,6,17,11,24,7,26,-7,26,-11,24,-5,17],[-2,24,2,24,2,27,4,29,4,33,2,35,-2,35,-4,33,-4,29,-2,27]];
  var ARMED = LONG.concat([[-7,26,-8,20,-18,25,-15,29],[-18,25,-13,26,-9,37,-13,38],[-15,35.5,-14,38.5,13,46,17,46,15,43.5]]), FORM = [MAN, LONG, ARMED];
  var CAST = [[INK,0.8,0.4,20,0],[RED,1.7,1,34,0],[INK,1.7,1,34,0],[INK,1,1.4,52,1],[RED,1,1.6,58,1],[RED,0.7,2.1,99,2],[INK,1,1.6,58,1],[INK,0.7,2.1,99,2]];       // colour, how far it leans, how deep it lies, rows, FORM
  function cast(heat, bot) { return heat < 1 ? bot > 58 ? 3 : 0 : (bot < 62 ? 1 : bot < 99 ? 4 : 5) + (heat > 2 ? bot < 62 ? 1 : 2 : 0); }
  // Over the sun there is nothing at all, only the point of a sword, straight above the hand of the clock. It hangs still. With every stage it hangs lower
  var POINT = [-262,-222,-182,-137], WIDE = 10;
  function point(g, sx, fy, to, cut) {
    var k = M.floor(real() * 14), y, i; if (cut) A.py = to; else if (k !== A.pt) A.py = M.abs(to - A.py) < 3 ? to : A.py + (to - A.py) * 0.6; A.pt = k; y = fy + round(A.py); if (y < 0) return;
    for (i = 0; i < WIDE; i++) { g.fillStyle = hex[INK]; g.fillRect(sx - 1 - i, y - (i + 1) * 4, i + 1, 4); g.fillStyle = hex[G2]; g.fillRect(sx, y - (i + 1) * 4, i + 1, 4); }
    y -= WIDE * 4; if (y > 0) { g.fillRect(sx, 0, WIDE, y); g.fillStyle = hex[INK]; g.fillRect(sx - WIDE, 0, WIDE, y); }
  }
  // the sun, and round it the red that is left of your time. Its pixels are put in order once, by the hand of a clock, from the top
  var R0 = SR + 0.5, STEPS = 60, RIMS = {};
  function rimOf(w) { var l = [], x, y, d, a; if (RIMS[w]) return RIMS[w]; for (y = -SR - 9; y < SR + 9; y++) for (x = -SR - 9; x < SR + 9; x++) { d = M.sqrt((x + 0.5) * (x + 0.5) + (y + 0.5) * (y + 0.5)); a = M.atan2(x + 0.5, -y - 0.5) / (2 * M.PI); if (a < 0) a += 1; if (d >= R0 - 0.5 && d < R0 + w) l.push([a, x, y, d]); } return (RIMS[w] = l.sort(function (p, q) { return p[0] - q[0]; })); }
  var LOW = 0.092;                                                              // this much of the circle to each side of the lowest point lies behind the ground: the clock does not lose time there
  function rim(left, w, whole) {
    var key = left * 100 + w * 2 + (whole ? 1 : 0), g, l, i, a, q, s = SR + 9; if (A.rk === key) return A.rim; A.rk = key;
    if (!A.rim) { A.rim = document.createElement('canvas'); A.rim.width = A.rim.height = s * 2; } g = A.rim.getContext('2d'); g.clearRect(0, 0, s * 2, s * 2); if (left <= 0) return A.rim; g.fillStyle = hex[RED];
    a = 1 - left / STEPS; if (!whole) { a *= 1 - 2 * LOW; if (a > 0.5 - LOW) a += 2 * LOW; }
    for (l = rimOf(w), i = 0; i < l.length; i++) { q = l[i]; if (q[0] >= a && q[3] < R0 + w) g.fillRect(q[1] + s, q[2] + s, 1, 1); }      // where it ends, it is cut, along the hand
    a *= 2 * M.PI; for (i = -4; i <= R0 + w - 1; i += 0.5) for (l = i < 34 ? 3 : 2, q = 0; q < l; q++) g.fillRect(M.floor(M.sin(a) * i + M.cos(a) * (q - (l - 1) / 2)) + s, M.floor(-M.cos(a) * i + M.sin(a) * (q - (l - 1) / 2)) + s, 1, 1);      // the hand: from the middle of the sun to where the red begins
    return A.rim;
  }
  function disc(r, c) { var cv = document.createElement('canvas'), g, y, w; cv.width = cv.height = r * 2; g = cv.getContext('2d'); g.fillStyle = hex[c]; for (y = -r; y < r; y++) { w = round(M.sqrt(r * r - (y + 0.5) * (y + 0.5))); g.fillRect(r - w, r + y, w * 2, 1); } return cv; }

  // [parallax, x, corners from the horizon up, when it falls (drawings), which way it leans in falling]
  var CITY = [
    [0.16, -34, [0, 0, 0, -30, 6, -30, 6, -24, 10, -24, 10, -34, 15, -34, 15, 0], 1, -1],
    [0.16, -8, [0, 0, 0, -16, 9, -16, 9, -21, 16, -14, 16, 0], 0, 1],
    [0.16, 14, [0, 0, 0, -44, 3, -44, 3, -50, 6, -50, 6, -40, 11, -34, 11, 0], 2, -1],
    [0.16, 34, [0, 0, 0, -12, 14, -12, 14, -18, 20, -18, 20, 0], 1, 1],
    [0.16, 122, [0, 0, 0, -20, 5, -26, 12, -26, 12, -12, 20, -12, 20, 0], 0, 1],
    [0.16, 146, [0, 0, 0, -38, 4, -38, 4, -32, 8, -32, 8, -42, 13, -46, 13, 0], 2, 1],
    [0.16, 166, [0, 0, 0, -22, 10, -17, 22, -17, 22, 0], 1, -1],
    [0.16, 194, [0, 0, 0, -30, 8, -30, 8, -20, 14, -20, 14, 0], 0, 1]
  ];
  // a banner is a pole and a cloth. It goes over like a tree: slow, then all at once; then it lies there
  var FLAG = [[0.4, 8, 62, -1, 0], [0.4, 168, 70, 1, 1], [0.4, 186, 50, 1, 0]], TURN = [0, 9, 27, 56, 90];
  var CLOTH = [[1, 0, 1, 26, 7, 21, 12, 27, 12, 1], [1, 0, 1, 24, 6, 29, 14, 22, 14, 3]];
  function flag(q, n) {
    var a = TURN[n] * q[3] * M.PI / 180, c = M.cos(a), s = M.sin(a), h = q[2], l, down = n === 4; function tip(p) { return p.map(function (v, i) { var X = p[i & ~1], Y = p[i | 1]; return i & 1 ? X * s + Y * c : X * c - Y * s; }); }
    if (down) l = [[0, -1, q[3] * h, -1, q[3] * h, 1, 0, 1], [q[3] * (h - 2), -1, q[3] * (h - 27), -1, q[3] * (h - 30), 4, q[3] * (h - 21), 7, q[3] * (h - 25), 11, q[3] * (h - 3), 9]];
    else l = [tip([0, 0, 1, 0, 1, -h, 0, -h]), tip(CLOTH[q[4]].map(function (v, i) { return i & 1 ? v - h : v; }))];
    return bake(160, 92, -80, -76, INK, l);
  }
  function tilted(q, n) { var a = n * 6 * q[4] * M.PI / 180, c = M.cos(a), s = M.sin(a); return bake(44, 56, -10, -54, G3, [q[2].map(function (v, i) { var X = q[2][i & ~1], Y = q[2][i | 1]; return i & 1 ? X * s + Y * c : X * c - Y * s; })]); }
  var DROP = [0, 2, 9, 24, 46];                                                 // how deep a house has sunk behind the horizon: cut paper, let go
  // a crow in three drawings: wings up, level, down. Slow
  var CROW = [[0, -5, 3, -5, 7, 0, 11, -5, 14, -5, 8, 3, 6, 3], [0, -1, 7, 0, 14, -1, 8, 3, 6, 3], [1, 4, 4, 0, 7, -1, 10, 0, 13, 4, 8, 2, 6, 2]], FLY = [0, 1, 2, 1];
  var FLOCK = [[2, 22, -118, 0], [1, 42, -128, 2], [1, 12, -98, 1], [2, 158, -112, 3], [1, 150, -96, 1]];      // [the stage at which it is gone, x, y, its beat]

  // ---- the six in the ground. Each one that has left his back comes down in four drawings, point first, and stands where it fell to the end of the fight
  var BLADE = [[0, 1], [1, 4], [-1, 4], [0, 1], [1, 3], [-1, 3]], DEEP = [8, 5, 9, 6, 8, 5], PLACE = [-36, 24, -50, 38, -24, 52];      // [aside, up]: an even slope; how far behind the two it stands; where, from his feet, + in front of him
  function standing(q, C1) {                                                       // a sword on its point, one pixel a unit: 24 x 34, the point at 12, 33
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), m = [], x, y, i, c; cv.width = 24; cv.height = 34; function at(X, Y, k) { m[Y * 24 + X] = k; }
    for (y = 0; y < 31; y++) { x = 11 + q[0] * M.floor(y / q[1]); if (y < 20) { at(x, 32 - y, WHITE); at(x + 1, 32 - y, y < 2 ? 0 : y < 18 ? G3 : WHITE); } else if (y < 22) for (i = -3; i < 5; i++) at(x + i, 32 - y, C1); else { at(x, 32 - y, C1); at(x + 1, 32 - y, C1); } }
    for (y = 0; y < 34; y++) for (x = 0; x < 24; x++) { c = m[y * 24 + x]; if (!c && (x && m[y * 24 + x - 1] || x < 23 && m[y * 24 + x + 1] || y && m[y * 24 - 24 + x] || m[y * 24 + 24 + x])) c = INK; if (c) { g.fillStyle = hex[c]; g.fillRect(x, y, 1, 1); } } return cv;
  }
  function shed(n, now) {                                                      // n of them are out
    var i, j, x, r = A.st.r, d = r.flip ? -1 : 1, dead = r.clip === 'death'; if (n < A.out) A.out = n;
    for (; A.out < n; A.out++) { i = A.out; x = round(r.x + d * PLACE[dead ? i % 4 : i & 1]); for (j = 0; j < i; j++) if (M.abs(A.at6[j] - x) < 11) { x -= d * 12; j = -1; } A.at6[i] = x; A.when[i] = A.fresh ? -9 : now; }
  }
  function planted(g, cx, fy, now, sx) {
    var i, d, x, u, v; for (i = 0; i < A.out; i++) { d = M.floor((now - A.when[i]) * 15); if (d < 0 || d > 3) d = 3; x = round(A.at6[i] - cx) - 12; u = x + 12 - sx; v = -DEEP[i] - 26 - [44, 30, 12, 0][d] - SY; g.drawImage(A.six[i][u * u + v * v < (SR - 2) * (SR - 2) ? 1 : 0], x, fy - DEEP[i] - 33 - [44, 30, 12, 0][d]); if (d > 2) { g.fillStyle = hex[INK]; g.fillRect(x + 8, fy - DEEP[i], 8, 1); } }
  }

  // ---- the hilts in his back want quiet round them: no red, no houses, no white line between one and the next. ROW: from, to, for every row of the fan he had a drawing ago
  var ROW = new Int16Array(400), ROWS = { y: 0, n: 0 };
  function fan(a, cx, fy) {
    var F = R.Art.fan8, n = F ? F.n : 0, i, j, x0, y0, x1, y1, y, x, lo = 999, hi = -999, d = a.flip ? -1 : 1, ax = round(a.x - cx), ay = fy + a.y; ROWS.n = 0; if (n < 3 || a.hidden) return;
    for (i = 0; i < n; i++) { y = round(ay - F.p[i * 2 + 1]); if (y < lo) lo = y; if (y > hi) hi = y; } if (hi - lo > 190) return; ROWS.y = lo; ROWS.n = hi - lo + 1; for (i = 0; i < ROWS.n; i++) { ROW[i * 2] = 999; ROW[i * 2 + 1] = -999; }
    for (i = 0; i < n; i++) { j = (i + 1) % n; x0 = ax + d * F.p[i * 2]; y0 = ay - F.p[i * 2 + 1]; x1 = ax + d * F.p[j * 2]; y1 = ay - F.p[j * 2 + 1]; if (y0 > y1) { x = x0; x0 = x1; x1 = x; x = y0; y0 = y1; y1 = x; }
      for (y = max(lo, round(y0)); y <= round(y1); y++) { x = round(y1 - y0 < 1 ? x0 : x0 + (x1 - x0) * M.max(0, M.min(1, (y - y0) / (y1 - y0)))); j = (y - lo) * 2; if (x < ROW[j]) ROW[j] = x; if (x > ROW[j + 1]) ROW[j + 1] = x; if (y1 - y0 < 1) { if (x1 < ROW[j]) ROW[j] = round(x1); if (x1 > ROW[j + 1]) ROW[j + 1] = round(x1); } } }
  }
  function quiet(g, sx, sy, hz) {                                              // paper, and the sun where the sun is
    var i, y, a, b, w, l, r; for (i = 0; i < ROWS.n; i++) { y = ROWS.y + i; if (y >= hz) break; a = ROW[i * 2]; b = ROW[i * 2 + 1] + 1; if (b <= a) continue; g.fillStyle = hex[PAPER]; g.fillRect(a, y, b - a, 1); w = y - sy + 0.5; w = w > -SR && w < SR ? round(M.sqrt(SR * SR - w * w)) : 0; l = max(a, sx - w); r = M.min(b, sx + w); if (w && r > l) { g.fillStyle = hex[INK]; g.fillRect(l, y, r - l, 1); } }
  }

  function* build() {
    A = { out: 0, at6: new Float32Array(6), when: new Float32Array(6), fresh: true, six: BLADE.map(function (q) { return [standing(q, INK), standing(q, PAPER)]; }), st: null, sun: disc(SR, INK), n: -1, at: -9, t: -9, seen: -9, rk: -1, rim: null, py: POINT[0], pt: 0 }; A.cast = []; for (var j = 0, q; j < CAST.length; j++) { q = CAST[j]; A.cast[j] = [bake(150, q[3], -130, 0, q[0], lean(1, q[1], q[2], q[4])), bake(150, q[3], -20, 0, q[0], lean(-1, q[1], q[2], q[4]))]; yield; }
    var i; yield; for (i = 0; i < CITY.length; i++) { CITY[i].cv = [tilted(CITY[i], 0), tilted(CITY[i], 1), tilted(CITY[i], 2)]; yield; }
    for (i = 0; i < FLAG.length; i++) { FLAG[i].cv = TURN.map(function (v, n) { return flag(FLAG[i], n); }); yield; } A.crow = CROW.map(function (q) { return bake(16, 12, 0, -6, INK, [q]); }); yield; rimOf(3); yield; rimOf(4); }
  function stage(k) { return k >= 0.75 ? 3 : k >= 0.5 ? 2 : k >= 0.25 ? 1 : 0; }      // 0 everything, 1 the banners are down, 2 the horizon alone, 3 not even that
  function real() { return R.Engine ? R.Engine.real : 0; }

  function cutOut(g, a, cx, fy, low, open) {                                         // the white line round a body
    var k, x = a.x - cx, y = fy + a.y; if (a.hidden || !a.def || !a.def.hd) return; g.save(); g.beginPath(); if (low) { g.rect(0, 0, 180, fy - HZ); g.clip(); g.beginPath(); }
    if (open && ROWS.n) { g.rect(-20, -60, 220, 460); for (k = 0; k < ROWS.n; k++) if (ROW[k * 2 + 1] >= ROW[k * 2]) g.rect(ROW[k * 2], ROWS.y + k, ROW[k * 2 + 1] + 1 - ROW[k * 2], 1); g.clip('evenodd'); }
    for (k = 0; k < 8; k++) R.Art.live7(g, a, x + [1, -1, 0, 0, 1, -1, 1, -1][k], y + [0, 0, 1, -1, 1, 1, -1, -1][k], A.st.clock, k ? 3 : 1, PAPER); g.restore();
  }
  function shadow(g, a, cx, fy, heat, bot) {                                        // it does not do what he does. It lies there, and goes where he goes
    var d = A.st.p.x < a.x ? 0 : 1, n = cast(heat, bot); if (!a.hidden) g.drawImage(A.cast[n][d], Z.half(a.x - cx) - (d ? 20 : 130), fy + 1 + round(max(0, -a.y) * 0.2), 150, CAST[n][3]);
  }
  // the third hit: his half of the ground is red, up to a hard slanting edge that comes for your feet
  function flood(g, cx, fy, hz, bot) {
    var p = A.st.p, r = A.st.r, d = p.x < r.x ? 1 : -1, x = round(((p.x + r.x) / 2 - cx) / 2) * 2, h = fy + bot - hz, i; g.fillStyle = hex[RED];
    for (i = 0; i < h; i++) { x -= d; if (d > 0) g.fillRect(max(0, x), hz + i, 180 - max(0, x), 1); else g.fillRect(0, hz + i, max(0, x), 1); }
  }
  function back(g, t, cx, fy, o) {
    var now = real(), kr = o.karma, heat = kr ? M.max(0, M.min(3, kr.heat | 0)) : 0, time = kr && kr.time !== undefined ? M.max(0, M.min(1, kr.time)) : 1, n = stage(o.k || 0), turn = R.Art.turn7(o), late = time <= 0.2 && !(A.st && A.st.r.clip === 'death'), hz = fy - HZ, bot = (o.bottom || 170) - fy, i, q, x, y, d, w, sx = round(SX - cx * SP), sy = fy + SY, s = SR + 9, u, left;
    if (R.Art.fx7) R.Art.fx7.bare = R.Engine && R.Engine.frame; R.Art.heat8 = heat; g.imageSmoothingEnabled = false;
    if (A.n < 0 || n < A.n || n > A.n + 1 || now < A.seen || now - A.seen > 0.7) { A.at = -9; A.n = n; A.t = -9; } else if (n !== A.n) { A.at = now; A.n = n; } A.seen = now;
    d = M.floor((now - A.at) * 11); if (d < 0) d = 99;                          // which drawing of the falling
    // one of the six leaves him with every quarter of the way; the others when he falls. The last fifth of the time has room for the sun, his face and the red, and for nothing else
    R.Art.last8 = late; A.fresh = A.at < 0 && now - A.t > 0.7; A.t = now;
    if (A.st) { i = o.shed !== undefined ? o.shed : M.min(4, M.floor((o.k || 0) * 4 + 0.001)); if (A.st.r.clip === 'death' && !A.fresh) { shed(max(i, R.Art.gone8), now); } else { R.Art.gone8 = 0; if (i > A.out || A.fresh || o.k < 0.25 || i < A.base) shed(i, now); } A.base = i; R.Art.shed8 = A.st.r.clip === 'death' ? R.Art.shed8 : M.max(i, A.out); if (R.Art.live7 && !A.st.r.hidden && A.st.r.def && A.st.r.def.hd) R.Art.live7(g, A.st.r, -200, 0, A.st.clock, 1, PAPER); if (late) ROWS.n = 0; else fan(A.st.r, cx, fy); }
    i = R.Art.step7(o); if (i && R.Art.more8) {
      ROWS.n = 0; R.Art.more8(g, i, { cx: cx, fy: fy, bot: bot, t: t, now: now, heat: heat, time: time, k: o.k || 0, turn: turn, tilt: kr && kr.share !== undefined && A.st ? (A.st.p.x < A.st.r.x ? 1 : -1) * (kr.share - 0.5) : 0 });
      if (A.st) { if (i === 4) planted(g, cx, fy, now, -999); cutOut(g, A.st.r, cx, fy, false, false); cutOut(g, A.st.p, cx, fy, false); if (i !== 2 && i !== 3) shadow(g, A.st.r, cx, fy, i === 1 ? 0 : heat, i === 1 ? 32 : bot); }
      return;
    }
    if (R.Art.sun8) R.Art.sun8.span = null;
    g.fillStyle = hex[PAPER]; g.fillRect(0, 0, 180, fy + bot);
    if (turn && !late) { y = fy - 160 + round(turn * 74); g.fillStyle = hex[G1]; g.fillRect(0, 0, 180, max(0, y)); for (i = 0; i < 9; i++) g.fillRect(i * 20, max(0, y), 20, y > -9 ? [5, 9, 3, 7, 0, 6, 9, 4, 8][i] : 0); }      // the turn: a lid of cloud comes down behind the sun
    left = M.ceil(time * STEPS - 0.001); w = (heat ? 4 : 3) + (time > 0 && time <= 0.2 && now * 2 % 1 < 0.3 ? 2 : 0);
    point(g, sx, fy, late ? POINT[3] : POINT[n], A.at < 0 && A.fresh);
    g.drawImage(A.sun, sx - SR, sy - SR); g.drawImage(rim(left, w, n === 3 || late), sx - s, sy - s);
    if (!late) for (i = 0; i < FLOCK.length; i++) { q = FLOCK[i]; if (n > q[0] || n === q[0] && d > 6) continue; u = n === q[0] ? d * d * 3 : 0; if (n > 0 && q[0] === 1 && n > 1) continue; x = round(q[1] - cx * 0.1 + M.floor(t * 2 + q[3]) % 3 + (q[1] < 90 ? -u : u) * 0.7); g.drawImage(A.crow[FLY[M.floor(now * (u ? 8 : 2.4) + q[3]) & 3]], x, fy + q[2] - 6 - u, 16, 12); }
    if (!late && (n < 2 || n === 2 && d < 8)) for (i = 0; i < CITY.length; i++) { q = CITY[i]; y = n === 2 ? d - q[3] : 0; if (y > 4) continue; if (y < 0) y = 0; g.save(); g.beginPath(); g.rect(0, 0, 180, hz); g.clip(); g.drawImage(q.cv[y < 1 ? 0 : y < 3 ? 1 : 2], round(q[1] - cx * q[0]) - 10, hz - 54 + DROP[y], 44, 56); g.restore(); }
    quiet(g, sx, sy, n < 3 && !late ? hz : 999);
    if (n < 3 && !late) { g.fillStyle = hex[PAPER]; g.fillRect(0, hz, 180, HZ + bot); }
    if (heat > 2 && A.st && !late) flood(g, cx, fy, hz, bot);
    g.fillStyle = hex[heat === 2 ? RED : INK]; if (late) ; else if (n < 3) g.fillRect(0, heat === 2 ? hz - 1 : hz, 180, heat === 2 ? 2 : 1);
    else if (d < 6) for (i = 0; i < 6; i++) { y = d - (i * 5 % 3); if (y < 4) g.fillRect(i * 30 + (y > 0 ? 3 : 0), hz + (y > 0 ? y * y * 4 : 0), y > 0 ? 24 - 6 * y : 30, 1); }      // the line itself comes away in six pieces
    if (!late && (n < 2 || n === 2 && d < 3)) for (i = 0; i < FLAG.length; i++) { q = FLAG[i]; y = n === 0 ? 0 : n === 1 ? max(0, M.min(4, d - i)) : 4; g.drawImage(q.cv[y], round(q[1] - cx * q[0]) - 80, fy - 6 - 76, 160, 92); }
    if (R.Art.sun8 === undefined) R.Art.sun8 = { x: 0, y: 0, r: SR, hz: 0 }; q = R.Art.sun8; q.x = sx + cx; q.y = SY; q.hz = n < 3 && !late ? -HZ : 99;      // for the strokes of fx7.js: white on the sun, ink on the paper
    if (A.st) { if (!late) planted(g, cx, fy, now, sx); cutOut(g, A.st.r, cx, fy, heat > 2 && !late, true); cutOut(g, A.st.p, cx, fy, heat > 2 && !late); shadow(g, A.st.r, cx, fy, heat, bot); }
  }
  R.Art.PLACE7[8] = { pals: [PAL], build: build, back: back, front: function () {} };

  // ---------------------------------------------------------------- no lamps: ink and paper, shown as they are
  var PAL = [INK, G1, G2, G3, PAPER, WHITE, RED, DARK];
  var MAP = new Uint8Array(256); (function () { var i, w = [INK, INK, G1, G2, G2, G3], s = [INK, INK, INK, G3, G3, WHITE]; for (i = 0; i < 256; i++) MAP[i] = i; for (i = 0; i < 6; i++) { MAP[Q.wood[i]] = w[i]; MAP[Q.steel[i]] = s[i]; } MAP[Q.stone[2]] = INK; MAP[Q.stone[3]] = G1; MAP[Q.bone[3]] = WHITE; })();
  // the player's browns become ink
  // and in the last of the time he has no greys either
  var LATE = new Uint8Array(256); (function () { for (var i = 0; i < 256; i++) LATE[i] = i; [G1, G2, G3].forEach(function (c) { LATE[c] = INK; }); })();
  function dim(st) { var a = st.r, own = a.map7 || null; if (a.dim8) return; a.dim8 = true; Object.defineProperty(a, 'map7', { configurable: true, get: function () { return st.act === 8 && R.Art.last8 ? LATE : own; }, set: function (v) { own = v; } }); }
  function dye(st) { var a = st.p, own = a.map7 || null; if (a.dyed8) return; a.dyed8 = true; Object.defineProperty(a, 'map7', { configurable: true, get: function () { return st.act === 8 && !(R.Grit && R.Grit.style) ? MAP : own; }, set: function (v) { own = v; } }); }
  R.Art.LOOK7[8] = function (q, t, cx, fy, o, st) {
    if (A && st) { A.st = st; dye(st); dim(st); }
    q.pal = PAL; q.amb = [1.1, 1.1, 1.1]; q.body = [1, 1, 1]; q.sky = [0, 0, 0]; q.con = 1; q.flat = 0.85;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
