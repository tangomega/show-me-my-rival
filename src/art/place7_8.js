// SHOW ME MY RIVAL - the seventh fight, version 8: RUTHLESS (ART7.md). You have ended everything, and this is what is left of everything.
//
// A page of bone white, a black sun larger than anything on it, two men in ink. One red, for three things: his sash, the edge of the sun, his shadow.
// The world is taken away by k, in steps, never while you look: 0 a ruined city, banners, crows | then fewer | .5 the horizon alone | 1 not even that,
// and then one sees that the sun was never setting: it hangs there whole.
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
  // his shadow, as a low sun lays it: long and plain, two legs, a back, a head, and the head at your feet. The six are not in it
  var MAN = [[-6, 1, -1, 1, -1, 12, 2, 12, 2, 1, 7, 1, 7, 12, 9, 12, 9, 22, -8, 22, -8, 12, -6, 12], [-3, 22, 4, 22, 4, 29, -3, 29]];      // every edge runs with it or across it: a stencil and not a stain
  function lean(d) { return MAN.map(function (q) { return q.map(function (v, i) { return i & 1 ? v : (v * (1 + q[i + 1] / 40) - q[i + 1]) * d; }); }); }
  function disc(r, c, dx, dy, c2) {                                            // a disc of whole pixels, and a crescent of c2 that it leaves uncovered
    var cv = document.createElement('canvas'), g, y, w; cv.width = cv.height = r * 2 + 8; g = cv.getContext('2d'); function one(X, Y, col) { g.fillStyle = hex[col]; for (y = -r; y < r; y++) { w = round(M.sqrt(r * r - (y + 0.5) * (y + 0.5))); g.fillRect(r + 4 + X - w, r + 4 + Y + y, w * 2, 1); } }
    one(dx, dy, c2); one(0, 0, c); return cv;
  }
  // [the step at which it is gone, parallax, x, a list of corners from the horizon up]
  var CITY = [
    [1, 0.16, -34, [0, 0, 0, -30, 6, -30, 6, -24, 10, -24, 10, -34, 15, -34, 15, 0]],
    [2, 0.16, -8, [0, 0, 0, -16, 9, -16, 9, -21, 16, -14, 16, 0]],
    [3, 0.16, 14, [0, 0, 0, -44, 3, -44, 3, -50, 6, -50, 6, -40, 11, -34, 11, 0]],
    [1, 0.16, 34, [0, 0, 0, -12, 14, -12, 14, -18, 20, -18, 20, 0]],
    [2, 0.16, 122, [0, 0, 0, -20, 5, -26, 12, -26, 12, -12, 20, -12, 20, 0]],
    [1, 0.16, 146, [0, 0, 0, -38, 4, -38, 4, -32, 8, -32, 8, -42, 13, -46, 13, 0]],
    [3, 0.16, 166, [0, 0, 0, -22, 10, -17, 22, -17, 22, 0]],
    [1, 0.16, 194, [0, 0, 0, -30, 8, -30, 8, -20, 14, -20, 14, 0]]
  ];
  var FLAG = [[2, 0.4, 8, 62], [1, 0.4, 168, 70], [3, 0.4, 186, 50]];
  var CLOTH = [[1, 0, 1, 26, 7, 21, 12, 27, 12, 1], [1, 0, 1, 24, 6, 29, 14, 22, 14, 3]];
  var CROW = [[0, -3, 7, 0, 14, -3, 7, 3], [0, 0, 6, 1, 14, -5, 8, 4]], FLOCK = [[1, 22, -118, 0], [2, 42, -128, 1], [1, 12, -98, 1], [3, 158, -112, 0], [2, 150, -96, 1]];

  function* build() { A = { st: null, sun: disc(SR * 2, INK, 4, -4, RED), hush: false, sh: [bake(96, 34, -80, 0, RED, lean(1)), bake(96, 34, -16, 0, RED, lean(-1))] }; yield;
    CITY.forEach(function (q) { q.cv = bake(24, 52, 0, -52, G3, [q[3]]); }); CLOTH = CLOTH.map(function (q) { return bake(16, 30, 0, 0, INK, [q]); }); CROW = CROW.map(function (q) { return bake(16, 12, 0, -6, INK, [q]); }); yield; }
  function steps(k) { return k >= 0.99 ? 5 : k >= 0.5 ? 4 : k >= 0.34 ? 3 : k >= 0.2 ? 2 : k >= 0.08 ? 1 : 0; }      // 4 the horizon alone, 5 nothing

  function cutOut(g, a, cx, fy) {                                              // the white line round a body
    var k, x = a.x - cx, y = fy + a.y; if (a.hidden || !a.def || !a.def.hd) return;
    for (k = 0; k < 8; k++) R.Art.live7(g, a, x + [1, -1, 0, 0, 1, -1, 1, -1][k], y + [0, 0, 1, -1, 1, 1, -1, -1][k], A.st.clock, k ? 3 : 1, PAPER);
  }
  function shadow(g, a, cx, fy) {                                              // it does not do what he does. It lies there with its six swords, and goes where he goes
    var d = A.st.p.x < a.x ? 0 : 1; if (!a.hidden) g.drawImage(A.sh[d], Z.half(a.x - cx) - (d ? 16 : 80), fy + 1 + round(max(0, -a.y) * 0.2), 96, 34);
  }
  function noWheel() {                                                         // fx7 draws the ring for every act; here its place is taken
    var f = R.Art.fx7, w; if (!f || f.no8) return; w = f.wheel; f.no8 = true; f.wheel = function () { if (A && A.hush) { A.hush = false; return; } return w.apply(this, arguments); };
  }
  function back(g, t, cx, fy, o) {
    var n = steps(o.k || 0), hz = fy - HZ, bot = (o.bottom || 170) - fy, i, q, x; noWheel(); A.hush = true; g.imageSmoothingEnabled = false;
    g.fillStyle = hex[PAPER]; g.fillRect(0, 0, 180, fy + bot);
    g.drawImage(A.sun, round(SX - cx * SP) - SR - 2, fy + SY - SR - 2, SR * 2 + 4, SR * 2 + 4);
    g.fillStyle = hex[INK];
    for (i = 0; i < FLOCK.length; i++) { q = FLOCK[i]; if (n < q[0]) g.drawImage(CROW[q[3]], round(q[1] - cx * 0.1), fy + q[2] - 6, 16, 12); }
    for (i = 0; i < CITY.length; i++) { q = CITY[i]; if (n < q[0]) g.drawImage(q.cv, round(q[2] - cx * q[1]), hz - 52, 24, 52); }
    if (n < 5) { g.fillStyle = hex[PAPER]; g.fillRect(0, hz, 180, HZ + bot); g.fillStyle = hex[INK]; g.fillRect(0, hz, 180, 1); }
    for (i = 0; i < FLAG.length; i++) { q = FLAG[i]; if (n < q[0]) { x = round(q[2] - cx * q[1]); g.fillStyle = hex[INK]; g.fillRect(x, fy - 6 - q[3], 1, q[3]); g.drawImage(CLOTH[i & 1], x, fy - 6 - q[3], 16, 30); } }
    if (A.st) { cutOut(g, A.st.r, cx, fy); cutOut(g, A.st.p, cx, fy); shadow(g, A.st.r, cx, fy); }
  }
  R.Art.PLACE7[8] = { build: build, back: back, front: function () {} };

  // ---------------------------------------------------------------- no lamps: ink and paper, shown as they are
  var PAL = [INK, G1, G2, G3, PAPER, WHITE, RED, Q.night[4], Q.violet[3]];     // the last two only ever appear in a blow: they are the moves
  var MAP = new Uint8Array(256); (function () { var i, w = [INK, INK, G1, G2, G2, G3], s = [INK, INK, INK, G3, G3, WHITE]; for (i = 0; i < 256; i++) MAP[i] = i; for (i = 0; i < 6; i++) { MAP[Q.wood[i]] = w[i]; MAP[Q.steel[i]] = s[i]; } MAP[Q.stone[2]] = INK; MAP[Q.stone[3]] = G1; MAP[Q.bone[3]] = WHITE; })();
  // the player's browns become ink, and the loose sparks of the older fights (one pixel each) stay out of this picture
  function dye(st) { var a = st.p, own = a.map7 || null, d; if (a.dyed8) return; a.dyed8 = true; Object.defineProperty(a, 'map7', { configurable: true, get: function () { return st.act === 8 ? MAP : own; }, set: function (v) { own = v; } }); d = st.fx.draw; st.fx.draw = function () { if (st.act !== 8) d.apply(st.fx, arguments); }; }
  R.Art.LOOK7[8] = function (q, t, cx, fy, o, st) {
    if (A && st) { A.st = st; dye(st); }
    q.pal = PAL; q.amb = [1.1, 1.1, 1.1]; q.body = [1, 1, 1]; q.sky = [0, 0, 0]; q.con = 1; q.flat = 0.85;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
