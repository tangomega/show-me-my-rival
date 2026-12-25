// SHOW ME MY RIVAL - RUTHLESS, its second to fifth place (place7_8.js has the first, and the state of all five). Every one is faster and barer
// than the one before, in the same ink, paper and red, and in every one the red clock runs:
//   1 THE BLADE   the sword that hung over the sun lies across the sky, and the two stand on it. The page is black now and the sun white.
//   2 THE FALL    everything is red, and falls. The city goes past them, upwards. The sun is small, far above, where they came from.
//   3 THE SHEARS two blades as high as the sky, and red between them. They close as the breath runs out: what is left of it is as wide as the gap.
//                 There is one life for the two of you, and the red is that life: it stands on the side of whoever has more of it (share).
//   4 THE PAGE    nothing is left but the clock itself: the ink goes round behind the two of them, and when the page is black, the breath is spent.
// heat 0..3: the edge of the blade, then its face, turns red | more and longer lines | the hand grows, then all that is spent is red.
(function (R) {
  'use strict';
  var M = Math, round = M.round, Q = R.Pal.R7, hex = R.Pal.hex, WAY = R.Art.way7, CLOCK = {};
  var INK = Q.night[0], G1 = Q.stone[1], G2 = Q.stone[3], G3 = Q.stone[5], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  function box(g, c, x, y, w, h) { g.fillStyle = hex[c]; g.fillRect(round(x), round(y), round(w), round(h)); }
  function disc(g, c, x, y, r) { var j, w; g.fillStyle = hex[c]; x = round(x); y = round(y); for (j = -r; j < r; j++) { w = round(M.sqrt(r * r - (j + 0.5) * (j + 0.5))); g.fillRect(x - w, y + j, w * 2, 1); } }
  // rows of a shape: [x0, x1] at its top, then at every corner further down [y, x0, x1]. No soft edges
  function slab(g, c, x, y, q) { var i, j, a, b, u; g.fillStyle = hex[c]; for (i = 0; i + 5 < q.length; i += 3) for (j = q[i]; j < q[i + 3]; j++) { u = (j - q[i]) / (q[i + 3] - q[i]); a = round(q[i + 1] + (q[i + 4] - q[i + 1]) * u); b = round(q[i + 2] + (q[i + 5] - q[i + 2]) * u); if (b > a) g.fillRect(round(x) + a, round(y) + j, b - a, 1); } }
  // what is left of the red round the sun: its pixels in the order of a clock's hand, painted again only when a step of it is gone
  function clock(g, c, x, y, r, w, left, steps) {
    var q = CLOCK[r], s = r + 8, i, j, d, a, l, n = left * 10 + w; if (!q) { q = CLOCK[r] = { cv: document.createElement('canvas'), at: -1, l: [] }; q.cv.width = q.cv.height = s * 2; for (j = -s; j < s; j++) for (i = -s; i < s; i++) { d = M.sqrt((i + 0.5) * (i + 0.5) + (j + 0.5) * (j + 0.5)); a = M.atan2(i + 0.5, -j - 0.5) / (2 * M.PI); if (d >= r && d < r + 7) q.l.push([a < 0 ? a + 1 : a, i + s, j + s, d - r]); } }
    if (q.at !== n) { q.at = n; l = q.cv.getContext('2d'); l.clearRect(0, 0, s * 2, s * 2); l.fillStyle = hex[c]; a = 1 - left / steps; if (left > 0) { for (i = 0; i < q.l.length; i++) if (q.l[i][0] >= a && q.l[i][3] < w) l.fillRect(q.l[i][1], q.l[i][2], 1, 1); a *= 2 * M.PI; for (i = 0; i < r; i += 0.5) for (j = 0; j < 2; j++) l.fillRect(M.floor(M.sin(a) * i + M.cos(a) * (j - 0.5)) + s, M.floor(-M.cos(a) * i + M.sin(a) * (j - 0.5)) + s, 1, 1); } }
    g.drawImage(q.cv, round(x) - s, round(y) - s);
  }
  function dark(span, inv) { var q = R.Art.sun8 || (R.Art.sun8 = { x: 0, y: 0, r: 60, hz: 99 }); q.span = span; q.inv = inv; }      // where a stroke is white and where it is ink (fx7.js, body7_8.js)

  // ---------------------------------------------------------------- 1 the blade
  var BR = 84, BY = -62, AT = { x: 0 };
  function moon(y, s) { var w = (y - BY) * (y - BY); w = w < BR * BR ? M.sqrt(BR * BR - w) : 0; s[0] = AT.x - w; s[1] = AT.x + w; }
  function blade(g, v) {
    var sx = 90 - v.cx * 0.06, y = v.fy + BY, x0 = -148 - v.cx, h = v.heat, far = round((1 - WAY.u) * 300), i; AT.x = sx + v.cx; dark(moon, true);
    box(g, INK, 0, 0, 180, v.fy + v.bot); disc(g, PAPER, sx, y, BR); if (v.turn) R.Art.motes7(g, G3, 46, v.cx, 0, v.fy, v.now, 9, v.turn); clock(g, RED, sx, y, BR + 2, h ? 4 : 3, M.ceil(v.time * 60 - 0.001), 60);
    x0 += far; y = v.fy;
    slab(g, G1, x0, y - 1, [0, 18, 430, 11, 18, 454, 25, 18, 410]); slab(g, h > 1 ? DARK : G2, x0, y - 1, [0, 18, 430, 11, 18, 454]); slab(g, h > 2 ? RED : G3, x0, y - 1, [0, 18, 430, 6, 18, 443]);      // its face in three tones: the edge, the hollow, what is turned away
    box(g, h ? RED : WHITE, x0 + 18, y - 1, 412, 1); box(g, INK, x0 + 40, y + 11, 330, 3);
    box(g, G3, x0 + 8, y - 34, 10, 86); box(g, WHITE, x0 + 8, y - 34, 2, 86); box(g, G1, x0 - 70, y + 4, 78, 9); for (i = 0; i < 7; i++) box(g, G2, x0 - 66 + i * 11, y + 4, 4, 9);      // the guard and the grip, a whole field away
  }

  // ---------------------------------------------------------------- 2 the fall
  // [parallax, x, how fast, where it begins, shape]: houses upside down and right side up, a banner, a sheet of the page
  var LUMP = [
    [0.3, 6, 90, 20, [0, 0, 18, 8, 0, 18, 9, 0, 26, 48, 0, 26]], [0.3, 150, 90, 190, [0, 0, 22, 40, 0, 22, 41, 4, 16, 54, 4, 16]], [0.3, 74, 74, 300, [0, 6, 14, 14, 0, 14, 36, 0, 14]],
    [0.6, 34, 170, 80, [0, 0, 3, 60, 0, 3]], [0.6, 172, 170, 260, [0, 0, 3, 14, 0, 3, 15, 0, 17, 40, 0, 17, 46, 0, 9, 70, 0, 3]], [0.6, -20, 170, 210, [0, 0, 30, 24, 6, 36, 44, 8, 30]], [0.6, 118, 150, 20, [0, 0, 11, 28, 0, 11, 38, 3, 8]]], LOOP = 380;
  var STREAK = [[12, 40, 0], [168, 70, 130], [92, 26, 60], [140, 54, 240], [30, 60, 300], [58, 34, 180], [176, 90, 20], [3, 80, 200], [110, 44, 330], [76, 60, 90], [152, 30, 170], [44, 90, 30]];
  function all(y, s) { s[0] = -9999; s[1] = 9999; }
  function fall(g, v) {
    var now = M.floor(v.now * 15) / 15, i, q, y, r = round(40 - 18 * M.min(1, M.max(0, v.k * 4 - 2))), sx = 90 - v.cx * 0.03, rush = 1 + v.heat * 0.25; dark(all, false);
    box(g, RED, 0, 0, 180, v.fy + v.bot);
    r = r >> 1 << 1; disc(g, INK, sx, v.fy - 102, r); clock(g, WHITE, sx, v.fy - 102, r + 1, 3, M.ceil(v.time * 48 - 0.001), 48);
    for (i = 0; i < LUMP.length; i++) { q = LUMP[i]; y = LOOP - 90 - (now * q[2] * 1.6 + q[3]) % LOOP; if (v.turn > 0.5) y = LOOP - 180 - y; slab(g, DARK, q[1] - v.cx * q[0], v.fy - 130 + y, q[4]); }
    for (i = 0; i < 3 + v.heat * 3; i++) { q = STREAK[i]; y = LOOP - 90 - (now * 760 * rush + q[2]) % LOOP; if (v.turn > 0.5) y = LOOP - 180 - y; box(g, PAPER, ((q[0] - v.cx * 0.8) % 180 + 180) % 180, v.fy - 130 + y, 1, q[1]); }
    for (i = 0; i < SHEET.length; i++) { q = SHEET[i]; y = v.fy + (i === 1 ? 0 : round((1 - WAY.u) * 200)); slab(g, INK, q[0] - v.cx, y, q[1]); box(g, PAPER, q[0] - v.cx + q[1][1], y - 1, q[1][2] - q[1][1], 2); }
  }
  // the ground they still have: three pieces of the page, torn off below
  var SHEET = [[-160, [0, 0, 136, 4, 2, 131, 9, 20, 96, 14, 34, 60]], [-14, [0, 0, 206, 3, 4, 203, 7, 10, 170, 12, 34, 162, 16, 52, 120, 22, 70, 96]], [204, [0, 0, 150, 5, 6, 150, 10, 40, 120, 18, 60, 90]]];

  // ---------------------------------------------------------------- 3 the shears. One blade, painted once for each side; only the gap between them changes
  var UP = 260, DOWN = 180, LEAN = 0.16, WIDE = 200, PAIR = [];
  function half(d, hot) {                                                       // its edge crosses the ground at the middle of the picture, d: which way its back is
    var cv = document.createElement('canvas'), g, y, e; cv.width = WIDE * 2; cv.height = UP + DOWN; g = cv.getContext('2d');
    function run(c, a, b, y) { g.fillStyle = hex[c]; g.fillRect(WIDE + (d < 0 ? e - b : -e + a), y, b - a, 1); }
    for (y = 0; y < UP + DOWN; y++) { e = -round((UP - y) * LEAN); run(G1, 0, WIDE, y); run(G2, 0, 34, y); run(G3, 0, 12, y); run(hot > 1 ? RED : WHITE, 0, hot ? 3 : 2, y); run(INK, 34, 36, y); if (hot > 2) run(DARK, 3, 12, y); }
    return cv;
  }
  function shears(g, v) {
    var h = v.heat, u = WAY.u, w = 10 + M.ceil(v.time * 24 - 0.001) * 2.6, x; dark(all, false); w = u < 1 ? w + (1 - u) * 45 : w * (2 - u) - (u - 1) * 6;
    if (!PAIR[h]) PAIR[h] = [half(-1, h), half(1, h)]; x = 90 - v.cx * 0.5 + v.tilt * 70 * (u > 1 ? 2 - u : u);
    box(g, RED, 0, 0, 180, v.fy + v.bot); if (h > 1) box(g, DARK, 0, v.fy, 180, v.bot);
    w += M.sin(v.turn * M.PI) * 80; g.save(); g.translate(0, v.fy); if (v.turn > 0.5) g.scale(1, -1);      // the turn: they swing open, and lean the other way, together over your heads
    g.drawImage(PAIR[h][0], round(x - w) - WIDE, -UP); g.drawImage(PAIR[h][1], round(x + w) - WIDE, -UP); g.restore();
    box(g, INK, 0, v.fy, 180, 9); box(g, PAPER, 0, v.fy - 1, 180, 2); box(g, G1, 0, v.fy + 8, 180, 1);
  }

  // ---------------------------------------------------------------- 4 the page is the clock. The hand turns about a point between the two of them
  var CY = -34, HAND = { x: 90, a: 0 };
  // the spent part of one row, from .. to; a: how far round, 0 to 1 from the top
  function spent(y, s) {
    var a = HAND.a, d = y - CY, x = d ? HAND.x + d * M.sin(a * 2 * M.PI) / -M.cos(a * 2 * M.PI) : HAND.x; s[0] = s[1] = HAND.x; if (a <= 0) return; if (a >= 1) { s[0] = -9999; s[1] = 9999; return; }
    if (d < 0) { if (a < 0.25) s[1] = x; else { s[1] = 9999; if (a > 0.75) s[0] = -9999, s[2] = x; } if (a > 0.75) { s[0] = HAND.x; } }
    else { s[1] = 9999; if (a <= 0.25) s[0] = 9999; else s[0] = a >= 0.75 ? -9999 : x; }
  }
  var S = [0, 0];
  function page(g, v) {
    var y, a, h = v.heat, t = v.turn > 0.5, c = h > 2 ? RED : t ? PAPER : INK, n = v.time > 0.2 ? 60 : 120, x, w; HAND.x = 90; HAND.a = 1 - M.ceil(v.time * n - 0.001) / n; if (WAY.u < 1) HAND.a = 0; dark(spent, t); a = HAND.a;      // the turn: the page is the other way round, black, and white where the hand has been
    box(g, t ? INK : PAPER, 0, 0, 180, v.fy + v.bot); g.fillStyle = hex[c];
    for (y = 0; y < v.fy + v.bot; y++) {
      spent(y + 0.5 - v.fy, S); x = M.max(0, round(S[0] - v.cx)); w = M.min(180, round(S[1] - v.cx)); if (w > x) g.fillRect(x, y, w - x, 1);
      if (a > 0.75 && y - v.fy < CY) { x = round(S[2] - v.cx); if (x > 0) g.fillRect(0, y, M.min(180, x), 1); }      // the last quarter has a second piece, on the left
    }
    if (a < 1) { a *= 2 * M.PI; w = h ? 3 : 2; g.fillStyle = hex[h > 2 ? INK : RED]; for (y = -6; y < 260; y++) g.fillRect(round(90 - v.cx + M.sin(a) * y - w / 2), round(v.fy + CY - M.cos(a) * y - w / 2), w, w); }
    if (v.time <= 0.2 && v.time > 0 && v.now * 2 % 1 < 0.3) disc(g, RED, 90 - v.cx, v.fy + CY, 7);
  }
  R.Art.more8 = function (g, i, v) { (i === 1 ? blade : i === 2 ? fall : i === 3 ? shears : page)(g, v); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
