// SHOW ME MY RIVAL - the seventh fight, version 8: RUTHLESS (ART7.md). You have ended everything, and this is what is left of everything.
//
// A page of bone white, a black sun larger than anything on it, two men in ink, and one red. The red is a clock and a fever:
//   o.karma = { heat: 0..3, time: 0..1 }   time: the rim of the sun runs out like the hand of a clock; in its last fifth it beats
//   heat 0 the rim and his sash | 1 his shadow turns red and reaches for you | 2 the horizon and the edge of his blade | 3 his half of the ground
// The world is taken away by k: a ruined city, banners, crows | the banners lie | the horizon alone | not even that, and the sun hangs there whole.
// Woodcut: what is black in front of the sun is cut free of it by a white line. The bodies are drawn once in white, a pixel to each side, under themselves.
// The wheel is not drawn here: the six stand in his back (body7_8.js). The player's browns become ink (map7).
(function (R) {
  'use strict';
  var M = Math, round = M.round, max = M.max, Z = R.Art.paint7, Q = R.Pal.R7, hex = R.Pal.hex, A = null;
  var INK = Q.night[0], G1 = Q.stone[1], G2 = Q.stone[3], G3 = Q.stone[5], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4];
  var HZ = 12, SR = 60, SX = 90, SY = -68, SP = 0.06;                         // the horizon over the floor line; the sun: radius, middle, parallax

  function form(g, q, x, y) { var i; g.beginPath(); g.moveTo(x + q[0], y + q[1]); for (i = 2; i < q.length; i += 2) g.lineTo(x + q[i], y + q[i + 1]); g.closePath(); g.fill(); }
  // a list of forms -> a canvas at two pixels a unit, no soft edge. x0, y0 its left upper corner
  function bake(w, h, x0, y0, col, list) {
    var cv = document.createElement('canvas'), g, d, i, c = R.Pal.rgb[col], im; cv.width = w * 2; cv.height = h * 2; g = cv.getContext('2d', { willReadFrequently: true }); g.scale(2, 2); for (i = 0; i < list.length; i++) form(g, list[i], -x0, -y0);
    im = g.getImageData(0, 0, w * 2, h * 2); d = im.data; for (i = 0; i < d.length; i += 4) { d[i + 3] = d[i + 3] > 120 ? 255 : 0; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } g.putImageData(im, 0, 0); return cv;
  }
  // His shadow, as a low sun lays it: a stencil with two legs, a back, a head. While he is calm it is ink and short; when it grows red it reaches for your feet. The six are not in it
  var MAN = [[-6, 1, -1, 1, -1, 12, 2, 12, 2, 1, 7, 1, 7, 12, 9, 12, 9, 22, -8, 22, -8, 12, -6, 12], [-3, 22, 4, 22, 4, 29, -3, 29]];      // every edge runs with it or across it
  function lean(d, along, deep) { return MAN.map(function (q) { return q.map(function (v, i) { return i & 1 ? max(1, v * deep) : (v * (1 + q[i + 1] / 40) - q[i + 1] * along) * d; }); }); }
  var CAST = [[INK, 0.8, 0.4, 20], [RED, 1.7, 1, 34], [INK, 1.7, 1, 34]];       // colour, how far it leans, how deep it lies, rows
  // the sun, and round it the red that is left of your time. Its pixels are put in order once, by the hand of a clock, from the top
  var R0 = SR + 0.5, STEPS = 72, RIMS = {};
  function rimOf(w) { var l = [], x, y, d, a; if (RIMS[w]) return RIMS[w]; for (y = -SR - 9; y < SR + 9; y++) for (x = -SR - 9; x < SR + 9; x++) { d = M.sqrt((x + 0.5) * (x + 0.5) + (y + 0.5) * (y + 0.5)); a = M.atan2(x + 0.5, -y - 0.5) / (2 * M.PI); if (a < 0) a += 1; if (d >= R0 - 0.5 && d < R0 + w + 3) l.push([a, x, y, d]); } return (RIMS[w] = l.sort(function (p, q) { return p[0] - q[0]; })); }
  var LOW = 0.092;                                                              // this much of the circle to each side of the lowest point lies behind the ground: the clock does not lose time there
  function rim(left, w, whole) {
    var key = left * 100 + w * 2 + (whole ? 1 : 0), g, l, i, a, q, s = SR + 9; if (A.rk === key) return A.rim; A.rk = key;
    if (!A.rim) { A.rim = document.createElement('canvas'); A.rim.width = A.rim.height = s * 2; } g = A.rim.getContext('2d'); g.clearRect(0, 0, s * 2, s * 2); if (left <= 0) return A.rim; g.fillStyle = hex[RED];
    a = 1 - left / STEPS; if (!whole) { a *= 1 - 2 * LOW; if (a > 0.5 - LOW) a += 2 * LOW; }
    for (l = rimOf(w), i = 0; i < l.length; i++) { q = l[i]; if (q[0] >= a && q[3] < R0 + w + (left < STEPS && q[0] < a + 0.014 ? 3 : 0)) g.fillRect(q[1] + s, q[2] + s, 1, 1); }      // where it ends it stands out a little: that is the hand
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

  function* build() {
    A = { st: null, sun: disc(SR, INK), n: -1, at: -9, t: -9, seen: -9, rk: -1, rim: null }; A.cast = CAST.map(function (q) { return [bake(120, q[3], -104, 0, q[0], lean(1, q[1], q[2])), bake(120, q[3], -16, 0, q[0], lean(-1, q[1], q[2]))]; }); yield;
    var i; for (i = 0; i < CITY.length; i++) { CITY[i].cv = [tilted(CITY[i], 0), tilted(CITY[i], 1), tilted(CITY[i], 2)]; if (i & 1) yield; }
    for (i = 0; i < FLAG.length; i++) { FLAG[i].cv = TURN.map(function (v, n) { return flag(FLAG[i], n); }); yield; } A.crow = CROW.map(function (q) { return bake(16, 12, 0, -6, INK, [q]); }); rimOf(3); yield; rimOf(4); }
  function stage(k) { return k >= 0.75 ? 3 : k >= 0.5 ? 2 : k >= 0.25 ? 1 : 0; }      // 0 everything, 1 the banners are down, 2 the horizon alone, 3 not even that
  function real() { return R.Engine ? R.Engine.real : 0; }

  function cutOut(g, a, cx, fy, low) {                                         // the white line round a body
    var k, x = a.x - cx, y = fy + a.y; if (a.hidden || !a.def || !a.def.hd) return; if (low) { g.save(); g.beginPath(); g.rect(0, 0, 180, fy - HZ); g.clip(); }
    for (k = 0; k < 8; k++) R.Art.live7(g, a, x + [1, -1, 0, 0, 1, -1, 1, -1][k], y + [0, 0, 1, -1, 1, 1, -1, -1][k], A.st.clock, k ? 3 : 1, PAPER); if (low) g.restore();
  }
  function shadow(g, a, cx, fy, heat) {                                        // it does not do what he does. It lies there, and goes where he goes
    var d = A.st.p.x < a.x ? 0 : 1, c = CAST[heat < 1 ? 0 : heat > 2 ? 2 : 1]; if (!a.hidden) g.drawImage(A.cast[heat < 1 ? 0 : heat > 2 ? 2 : 1][d], Z.half(a.x - cx) - (d ? 16 : 104), fy + 1 + round(max(0, -a.y) * 0.2), 120, c[3]);
  }
  // the third hit: his half of the ground is red, up to a hard slanting edge that comes for your feet
  function flood(g, cx, fy, hz, bot) {
    var p = A.st.p, r = A.st.r, d = p.x < r.x ? 1 : -1, x = round(((p.x + r.x) / 2 - cx) / 2) * 2, h = fy + bot - hz, i; g.fillStyle = hex[RED];
    for (i = 0; i < h; i++) { x -= d; if (d > 0) g.fillRect(max(0, x), hz + i, 180 - max(0, x), 1); else g.fillRect(0, hz + i, max(0, x), 1); }
  }
  function back(g, t, cx, fy, o) {
    var now = real(), kr = o.karma, heat = kr ? M.max(0, M.min(3, kr.heat | 0)) : 0, time = kr && kr.time !== undefined ? M.max(0, M.min(1, kr.time)) : 1, n = stage(o.k || 0), hz = fy - HZ, bot = (o.bottom || 170) - fy, i, q, x, y, d, w, sx = round(SX - cx * SP), sy = fy + SY, s = SR + 9, u, left;
    if (R.Art.fx7) R.Art.fx7.bare = R.Engine && R.Engine.frame; R.Art.heat8 = heat; g.imageSmoothingEnabled = false;
    if (A.n < 0 || n < A.n || n > A.n + 1 || now < A.seen || now - A.seen > 0.7) { A.at = -9; A.n = n; } else if (n !== A.n) { A.at = now; A.n = n; } A.seen = now;
    d = M.floor((now - A.at) * 11); if (d < 0) d = 99;                          // which drawing of the falling
    g.fillStyle = hex[PAPER]; g.fillRect(0, 0, 180, fy + bot);
    left = M.ceil(time * STEPS - 0.001); w = (heat ? 4 : 3) + (time > 0 && time <= 0.2 && now * 2 % 1 < 0.3 ? 2 : 0);
    g.drawImage(rim(left, w, n === 3), sx - s, sy - s); g.drawImage(A.sun, sx - SR, sy - SR);
    for (i = 0; i < FLOCK.length; i++) { q = FLOCK[i]; if (n > q[0] || n === q[0] && d > 6) continue; u = n === q[0] ? d * d * 3 : 0; if (n > 0 && q[0] === 1 && n > 1) continue; x = round(q[1] - cx * 0.1 + M.floor(t * 2 + q[3]) % 3 + (q[1] < 90 ? -u : u) * 0.7); g.drawImage(A.crow[FLY[M.floor(now * (u ? 8 : 2.4) + q[3]) & 3]], x, fy + q[2] - 6 - u, 16, 12); }
    if (n < 2 || n === 2 && d < 8) for (i = 0; i < CITY.length; i++) { q = CITY[i]; y = n === 2 ? d - q[3] : 0; if (y > 4) continue; if (y < 0) y = 0; g.save(); g.beginPath(); g.rect(0, 0, 180, hz); g.clip(); g.drawImage(q.cv[y < 1 ? 0 : y < 3 ? 1 : 2], round(q[1] - cx * q[0]) - 10, hz - 54 + DROP[y], 44, 56); g.restore(); }
    if (n < 3) { g.fillStyle = hex[PAPER]; g.fillRect(0, hz, 180, HZ + bot); }
    if (heat > 2 && A.st) flood(g, cx, fy, hz, bot);
    g.fillStyle = hex[heat === 2 ? RED : INK]; if (n < 3) g.fillRect(0, heat === 2 ? hz - 1 : hz, 180, heat === 2 ? 2 : 1);
    else if (d < 6) for (i = 0; i < 6; i++) { y = d - (i * 5 % 3); if (y < 4) g.fillRect(i * 30 + (y > 0 ? 3 : 0), hz + (y > 0 ? y * y * 4 : 0), y > 0 ? 24 - 6 * y : 30, 1); }      // the line itself comes away in six pieces
    if (n < 2 || n === 2 && d < 3) for (i = 0; i < FLAG.length; i++) { q = FLAG[i]; y = n === 0 ? 0 : n === 1 ? max(0, M.min(4, d - i)) : 4; g.drawImage(q.cv[y], round(q[1] - cx * q[0]) - 80, fy - 6 - 76, 160, 92); }
    if (R.Art.sun8 === undefined) R.Art.sun8 = { x: 0, y: 0, r: SR, hz: 0 }; q = R.Art.sun8; q.x = sx + cx; q.y = SY; q.hz = n < 3 ? -HZ : 99;      // for the strokes of fx7.js: white on the sun, ink on the paper
    if (A.st) { cutOut(g, A.st.r, cx, fy, heat > 2); cutOut(g, A.st.p, cx, fy, heat > 2); shadow(g, A.st.r, cx, fy, heat); }
  }
  R.Art.PLACE7[8] = { build: build, back: back, front: function () {} };

  // ---------------------------------------------------------------- no lamps: ink and paper, shown as they are
  var PAL = [INK, G1, G2, G3, PAPER, WHITE, RED];
  var MAP = new Uint8Array(256); (function () { var i, w = [INK, INK, G1, G2, G2, G3], s = [INK, INK, INK, G3, G3, WHITE]; for (i = 0; i < 256; i++) MAP[i] = i; for (i = 0; i < 6; i++) { MAP[Q.wood[i]] = w[i]; MAP[Q.steel[i]] = s[i]; } MAP[Q.stone[2]] = INK; MAP[Q.stone[3]] = G1; MAP[Q.bone[3]] = WHITE; })();
  // the player's browns become ink
  function dye(st) { var a = st.p, own = a.map7 || null; if (a.dyed8) return; a.dyed8 = true; Object.defineProperty(a, 'map7', { configurable: true, get: function () { return st.act === 8 ? MAP : own; }, set: function (v) { own = v; } }); }
  R.Art.LOOK7[8] = function (q, t, cx, fy, o, st) {
    if (A && st) { A.st = st; dye(st); }
    q.pal = PAL; q.amb = [1.1, 1.1, 1.1]; q.body = [1, 1, 1]; q.sky = [0, 0, 0]; q.con = 1; q.flat = 0.85;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
