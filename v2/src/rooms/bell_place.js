// SHOW ME MY RIVAL 2.0 - THE BELL TOWER (bell): a shaft that pulls the eye up. You stand on a hoist of old boards that hangs in it. Light falls from the top and the great bell hangs in the
// middle of it: two slanted rays go past it, a black wedge stands under it, and all of that swings with the bell. He hangs from the bell rope. Body: bell_body.js. Entrance, idle: bell_enter.js.
//
// WHERE THINGS ARE   X = 180 the middle of the shaft and of the bell. y is up from the boards. You stand at S.mid - 39, he hangs at S.mid + 39. His rope is tied far above, at S.o.rope.x.
// OPTIONS S.o (the place draws them; use R.BellKit, or R.Engine.tween(S.o, name, to, sec) on the plain numbers)
//   bell  { a: angle (rad, + = its mouth is to the right), v: speed of it, amp: how far it swings by itself (0.10), still: 1 = nothing moves it }      it is a pendulum: 3.4 s there and back
//   high    84    how high the bell's mouth is above the boards. 72 is as near as it may hang while he fights, 0 = it stands on the boards. Set by turn as his health goes
//   over    0     1 = the bell is drawn before the bodies (it comes down over somebody; go out first: k.cam.zf = 1, H.near(S, 1, X), it is 92 wide)           shut  0..1  you are inside it: all is black but a line of light along the boards
//   keep    null  the blow it keeps: { k: 'S'|'G'|'F', left: 0..2, side: 'p'|'r' }: a white scratch of its sign, one stroke beside it for each time it will still ring, on the half of the bell of the one who landed it
//   low     0..1  while you think it hangs 22 lower, so that all of it stands in the small picture above the cards; bell_enter.js moves it
//   crack   0..1  how far the crack has run up the bell                                          toll  a clock: set by BellKit.toll
//   up      0     storeys (one = 120) the hoist has gone up. The walls run down past you. -1 is the pit, +2 near the light. It moves by itself as the fight goes (turn)
//   stair   0|1   1 = the stair on the right is broken off                                       wall  0..1  the wall on the right broken open (the town far below, bone sky)
//   rope    { x, cut: 0|1, slack: 0..1 }   his rope. x: where it is tied. cut: a frayed end swings above and a piece hangs on his ankle
//   yours   { x, h, cut, on: 0|1 }         a second bell rope, for you: x where it hangs, h how high above the boards it ends, on: you hold it (it is tight and follows you)
//   wide    0     the light is so much wider to each side (your tolls), or narrower (his)          big  null: the bell as large as the page, for a toll: BellKit.knell
//   dim     0..1  the light goes out from the top (1: only what is bone on the bodies is seen)     tilt 0  the boards hang crooked, in pixels at the ends
//
// R.BellKit = B, for moves and deeds (S = the stage as always). This file is read after bell_deeds, bell_enter and bell_his, so take it as   var B = R.BellKit = R.BellKit || {};   and use it inside your moves
//   B.x(S), B.mouth(S) -> {x, y (minus = up), a}    the bell's mouth now        B.lip(S, side) -> [x, y] its rim, side -1 left, 1 right      B.at(S, u, v) -> [x, y] a point ON the bell: u across, v up from the mouth (0..84)
//   B.kick(S, v, quiet)      a push: v in rad a second, + to the right; 0.5 light, 1 heavy, 1.8 it flies up to the beam. Rings by itself, higher the harder
//   B.toll(S, v)             it is struck: black and white rings run out of it, the light jumps, sound. v 0..1.3          B.still(S, sec)  it comes to rest and stays      B.free(S)
//   B.keep(S, k, left, side) scratches the sign into it (or null: wipes it)      B.tick(S)  one count less, a short ring; -> how many are left
//   yield* B.knell(S, k, side, n, f)   A TOLL BY THE RULE: the eye is under the bell, it comes, the page turns over, n strokes stand there; f() in that moment: what the note does to the other one
//   B.lower(S, high, sec)    the bell comes down or goes up on its chain         B.fall(S, sec)  it tears loose and drops on the boards (over: 1). yield as long          B.break(S, k)  the crack jumps on to k, splinters
//   B.hoist(S, up, sec)      the boards go up or down in the tower, chains rattle                 B.stair(S), B.wall(S, k)   something breaks for good
//   B.swing(S, x, sec, clip) he swings to x on his rope: slow at the ends, through the bottom in a frame or two (clip 'bl_swing'). B.pass(S, sec) from his side past you to the other and back
//   B.hang(S, sec)           he is on the rope again, in his place, whatever was (rope whole, y 0)               B.climb(S, a, h, sec)   up the rope to h (his own; you: S.o.yours, where you must stand)
//   B.drop(S, a, sec)        let go / let down: from where he is to the floor of his swing (or you to the boards), lands with a sound      B.cut(S)  his rope is cut: he falls on the boards (bl_drop, then bl_lie), 0.8 s
//   B.eSwing                 the ease of a pendulum, for k.go                    B.S  the stage that is running
(function (R) {
  'use strict';
  if (!R.Grit || !R.Grit.place || !R.Fort) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Grit, X = 180, ARM = 104, PER = 240, NA = 21, AMAX = 0.44, BW = 160, BH = 170, W0 = 1.85, B = R.BellKit = R.BellKit || {}; B.X = X;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function num(v, d) { return typeof v === 'number' && v === v ? v : d; }

  // ================================================================ sheets
  function half(v) { return v < 9 ? 46 - v : v < 58 ? 37 - 10 * M.pow((v - 9) / 49, 0.7) : v < 76 ? 27 - 11 * M.pow((v - 58) / 18, 2) : v < 82 ? 13 : 0; }
  function bellTone(u, v, K, X_, Y_, n) {                            // u across, v up from the mouth
    var a = M.abs(u), f = K.fl(X_ + n * 31, Y_ + n * 7), s = K.st(X_ + n * 17, Y_ + n * 23), w = half(v) + (f - 0.5) * 1.6, r, d, c;
    if (v > ARM - 9 && v < ARM + 8 && a < 58 + (f - 0.5) * 4) return v > ARM + 5 ? (s > 0.35 ? 3 : 1) : v < ARM - 7 ? 0 : s > 0.8 ? 2 : s < 0.14 ? 1 : 0;      // the beam
    if (v > 60 && v < ARM + 8 && a > 9 && a < 13.5) return s > 0.55 ? 3 : 0;                                                                                     // two straps
    if (v >= 82 && v < ARM - 8) { r = M.sqrt(u * u + (v - 88) * (v - 88)); return r < 9 && r > 4 ? (s > 0.6 ? 3 : 0) : -1; }
    if (v < 0) { r = 1 - (v / 9) * (v / 9); if (r <= 0) return -1; r = 46 * M.sqrt(r); if (a > r) return -1; return a > r - 2.6 || v < -7.4 ? (f > 0.14 ? 5 : 0) : 0; }      // the mouth, seen from below
    if (v > 82 || a > w) return -1;
    d = w - a; c = v - (1 - (u / w) * (u / w)) * -3.2;                // rings lie round it, not across it
    if (d < 1.1) return f > 0.2 ? 5 : 0; if (d < 3.4) return u < 0 ? (s > 0.42 ? 4 : 0) : (s > 0.6 ? 3 : 0);
    if (v < 2.4) return f > 0.12 ? 5 : 0;
    if (c > 11.6 && c < 13.2 || c > 15.4 && c < 16.6) return f > 0.22 ? 4 : 0; if (c > 60 && c < 61.4 || c > 64 && c < 65) return f > 0.3 ? 3 : 0;
    r = u / w; if (r < -0.45 && r > -0.72) return s > 0.4 ? 3 : 1; if (r > 0.55) return s > 0.86 ? 2 : 0;
    return s > 0.93 ? 2 : s < 0.07 ? 1 : 0;
  }
  // a stair that goes up along the wall from corner to corner, and back: two flights in one period. d > 0: below the tread's edge
  function flight(x, Y, off) { var y = K_.md(Y + off, PER), u = y < PER / 2 ? x : PER - x, t = y % (PER / 2), st = 10, i = M.floor(u / st), q = 120 - (i + 1) * st * 0.5; return { d: t - q, x: u - i * st, y: t }; }
  var K_ = G.kit;
  // a hole in a wall of blocks: course by course, some stones still stand into it
  function gap(g, x, y, r, e) { var j, d, w, a, b; g.beginPath(); for (j = -9; j < 9; j++) { d = (j + 0.5) / 9.2; w = r * M.sqrt(1 - d * d); a = (G.h(j >> 1, 1, 58) - 0.5) * 13 + (G.h(j, 2, 58) - 0.5) * 6; b = (G.h(j >> 1, 3, 58) - 0.5) * 13 + (G.h(j, 4, 58) - 0.5) * 6; g.rect(M.round(x - w - a - e), M.round(y + j * r / 8 - e), M.round(2 * w + a + b + 2 * e), M.ceil(r / 8 + 2 * e)); } }
  function build(K) {
    var q = {}, i;
    // the far wall: courses of stone, a stair in the dark, thin slits of sky that go up beside it
    q.wall = K.sheets(PER, PER, function (x, y, v) {
      var f = K.fl(x + v * 40, y + v * 9), s = K.st(x + v * 17, y + v * 29), e = flight(x, y, 0), i, sx, sy, a, d;
      if (e.d > -1.2 && e.d < 0.6) return f > 0.2 ? 3 : 0; if (e.d >= 0 && e.d < 15 + f * 4) return e.x < 1.3 && e.d < 5 ? 3 : e.d > 12 ? 0 : s > 0.9 ? 2 : 0;
      for (i = 0; i < 6; i++) { sx = [34, 76, 206, 164, 14, 222][i]; sy = [18, 78, 150, 214, 128, 60][i]; a = M.abs(x - sx); d = K.md(y - sy + 120, PER) - 120; if (a < 6 && d > -24 && d < 20) { if (a < 1.6 + (f - 0.5) && d > -19 + a * 3 && d < 15) return s > 0.12 ? 5 : 3; return a < 4 && d > -22 && d < 17 ? 0 : s > 0.5 ? 2 : 0; } }
      d = K.md(y + (M.floor(x / 60) & 1) * 9, 18); if (d < 1.2) return f > 0.45 ? 1 : 0; if (K.md(x + M.floor(y / 18) * 23, 46) < 1.2) return f > 0.5 ? 1 : 0;
      return s > 0.95 ? 2 : s < 0.07 ? 1 : 0;
    });
    // what the light is made of, near the middle of a ray and at its edge
    q.pale = K.sheets(PER, PER, function (x, y, v) {
      var f = K.fl(x + v * 23, y), s = K.st(x + v * 19, y + v * 31), e = flight(x, y, 0); if (e.d > -1 && e.d < 1) return f > 0.4 ? 4 : 5; if (e.d >= 1 && e.d < 14 + f * 5) return s < 0.1 ? 3 : 4;      // a quiet page: whoever stands before it is read at once
      return s > 0.9 ? 6 : s < 0.09 ? 4 : f < 0.012 ? 3 : 5;
    });
    q.low = K.sheets(PER, 120, function (x, y, v) { var s = K.st(x + v * 13, y + v * 11), f = K.fl(x + v * 7, y), h = 120 - y; if (h > 52 + (K.big(x, y, 26) - 0.5) * 46 + (K.st(x * 2, y * 2 + v * 7) - 0.5) * 40) return -1; return s > 0.93 ? 4 : s < 0.13 ? 2 : 3; });      // near the boards it is grey: a white mask and white steel are read before it, and a black man, too
    q.shade = K.sheets(PER, 120, function (x, y, v) { var s = K.st(x + v * 13, y + v * 11); return s > 0.95 ? 4 : s < 0.34 ? 2 : 3; });      // the bell's shadow, where the bodies are: only a little darker
    q.dusk = K.sheets(PER, PER, function (x, y, v) { var s = K.st(x + v * 11, y + v * 17), e = flight(x, y, 0); if (e.d > -1 && e.d < 1) return 3; if (e.d >= 1 && e.d < 14) return 1; return s > 0.92 ? 3 : s < 0.16 ? 1 : 2; });
    // the stair near you: only its ends stand into the picture, black, each step with a bone edge. [whole, broken on the right]
    function near(bad) {
      return K.sheets(PER, PER, function (x, y, v) {
        var a = x - PER / 2, e = flight(x, y, 60), f = K.fl(x + v * 13, y), s = K.st(x + v * 7, y + v * 3), w = 62 + (f - 0.5) * 5 + (e.d > 4 ? (e.d - 4) * 0.8 : 0), h = 26 + f * 5;
        if (bad && a > 0) { w = 88 + K.big(x, y, 7) * 14; h = 22 + f * 8; } if (M.abs(a) > 112 + (f - 0.5) * 6) return M.abs(a) < 114 ? 3 : s > 0.9 ? 1 : 0;      // the wall in which it is set
        if (M.abs(a) < w || e.d < 0 || e.d > h) return -1; if (M.abs(a) < w + 1.6) return f > 0.3 ? 4 : 0;
        return e.d < 1.7 ? (f > 0.08 ? 5 : 0) : e.x < 1.4 && e.d < 6.6 ? 4 : e.d > h - 2 ? (f > 0.5 ? 2 : 0) : s > 0.9 ? 2 : 0;
      });
    }
    q.near = [near(false), near(true)];
    q.bell = []; for (i = 0; i < NA; i++) (function (i) {
      var a = (i / (NA - 1) * 2 - 1) * AMAX, c = M.cos(a), n = M.sin(a); q.bell.push(K.sheets(BW, BH, function (x, y, v) { var dx = x - BW / 2, dy = BH - 26 - y, u = dx * c + dy * n, w = dy * c - dx * n; return bellTone(u, w, K, M.round(u) + 80, M.round(w) + 40, v); }));
    })(i);
    // the hoist: thick boards with torn ends, a beam under them
    q.deck = K.sheets(212, 34, function (x, y, v) {
      var a = M.abs(x - 106), f = K.fl(x + v * 9, y), s = K.st(M.round(x * 0.5) + v * 31, y * 5 + v * 13), b = K.md(x + 11, 37), end = 100 + K.big(y < 9 ? M.floor(x / 106) * 9 : 3, y, 3) * 6; if (a > end) return -1;
      if (y < 2) return b < 1.3 ? 0 : s > 0.16 ? 5 : 3; if (y < 10) return b < 1.6 ? 0 : y === 9 ? 0 : s > 0.72 ? 4 : s > 0.5 ? 2 : s < 0.2 ? 1 : 0;
      if (y < 13) return a > 92 ? -1 : 0; if (y < 21 && (a > 66 && a < 82 || a < 9)) return s > 0.6 ? 3 : 0; if (y >= 21 && y < 28 && a < 94) return y < 23 ? (f > 0.3 ? 4 : 0) : s > 0.8 ? 2 : 0; return -1;
    });
    if (B.shaft) B.shaft();
    function large(neg) { return K.sheets(250, 288, function (x, y, v) { var t = bellTone((x - 125) / BIG, ARM + (19 - y) / BIG, K, x, y, v); return t < 0 || !neg ? t : t > 2 ? 0 : t ? 5 : 6; }); }
    q.big = large(false); q.neg = large(true);
    q.town = K.sheets(110, 120, function (x, y, v) { var s = K.st(x + v * 9, y + v * 21), r = 74 + M.floor(K.big(M.floor(x / 9), 3, 1.3) * 5) * 4 - (x % 27 < 5 ? 11 : 0) - (K.md(x, 41) < 3 ? 14 : 0); return y > r ? (s > 0.95 ? 2 : 0) : s > 0.9 ? 5 : s < 0.12 ? 3 : 4; });
    return q;
  }

  // ================================================================ painting
  // The lens shows a place pixel for pixel while the eye goes in on the bodies (lens7.js, place(true)). So that the bell stays where the bodies are, its place is reckoned from what the lens shows: Z.k screen pixels a unit
  var Z = { k: 1, x: 0 };
  function look() { var q = R.Lens7.state && R.Lens7.state(), w = q && q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? q.sw : 180; Z.k = 180 / w; Z.x = w < 180 ? num(q.sx, 0) : 0; B.k = Z.k; }
  function mx(p, x) { return (x - p.cx - Z.x) * Z.k; }
  function bellAt(o) { var b = o.bell || {}, a = cl(num(b.a, 0), -1, 1); return { a: a, x: X + M.sin(a) * ARM / Z.k, h: num(o.high, 84) - num(o.low, 0) * 22 + (ARM - M.cos(a) * ARM) / Z.k }; }
  function onPage(p, o, plain) { var b = bellAt(o); if (plain) return { a: b.a, x: X + M.sin(b.a) * ARM - p.cx, h: num(o.high, 84) - num(o.low, 0) * 22 + ARM - M.cos(b.a) * ARM }; return { a: b.a, x: mx(p, b.x), h: b.h * Z.k }; }
  function light(p, b) {                                             // the rays: for each strip of four rows what is lit
    var K = p.K, g = p.g, o = p.o, q = p.q, v = p.v, h, y, i, c = mx(p, X), dx = b.x - c, hm = M.max(30, b.h), sc = M.round(num(o.up, 0) * 120), dim = num(o.dim, 0), T = num(o.toll, 9), jolt = T < 0.35 ? (0.35 - T) * 30 : 0, lift = cl(num(o.up, 0), -1, 2.5), in0, in1, ou, u, sh, src;
    var pale = q.pale[v].get(p.hue), low = q.low[v].get(p.hue), dusk = q.dusk[v].get(p.hue), shade = q.shade[v].get(p.hue), top = p.fy + 6, r1, r2, j;
    function strip(s, x0, x1) { var src0 = src; if (s === pale && h > 0 && h <= 116) { strip0(s, x0, x1); src = 120 - h; strip0(low, x0, x1); src = src0; return; } strip0(s, x0, x1); }
    function strip0(s, x0, x1) { x0 = M.max(0, M.round(x0)); x1 = M.min(180, M.round(x1)); if (x1 <= x0) return; var sx = M.round(K.md(x0 - c + PER / 2, PER)), w = x1 - x0, w1 = M.min(w, PER - sx); g.drawImage(s, sx, src, w1, 4, x0, y, w1, 4); if (w > w1) g.drawImage(s, 0, src, w - w1, 4, x0 + w1, y, w - w1, 4); }
    for (y = top - 4 - ((top - 4) % 4); y >= 0; y -= 4) {
      h = p.fy - y; 
      src = M.floor(K.md(p.fy - y + sc, PER) / 4) * 4; src = PER - 4 - src; ou = M.max(40, 90 - h * 0.135 + lift * 5 + num(o.wide, 0)) * (1 - dim); u = cl(h / hm, 0, 1); in0 = h < hm ? 9 + u * 32 : 0; sh = dx * (1.5 - 0.5 * u);
      r1 = (G.h(y, v, 31) - 0.5) * 4; r2 = (G.h(y, v, 32) - 0.5) * 4; j = 11 + G.h(y, v, 33) * 7 - jolt;
      if (dim > 0.97) continue; if (h >= hm) { strip(dusk, c - ou - j + r1, c + ou + j + r2); strip(pale, c - ou + r1, c + ou + r2); continue; }
      if (h < 66 + G.h(y, v, 34) * 9 && h > 0) { u = src; src = 120 - h; strip(shade, c - in0 + sh - 4, c + in0 + sh + 4); src = u; } else strip(dusk, c - in0 + sh - 4, c + in0 + sh + 4);      // the shadow under the bell is grey near the boards: he is black
      strip(dusk, c - ou - j + r1, c - in0 + sh + 6 + r2); strip(pale, c - ou + r1, c - in0 + sh - 3 + r2 - (jolt | 0)); strip(dusk, c + in0 + sh - 6 + r1, c + ou + j + r2); strip(pale, c + in0 + sh + 3 + r1 + (jolt | 0), c + ou + r2);
    }
  }
  var SIGN = {                                                       // scratches: strokes [x0, y0, x1, y1] in a field 24 by 24, y up
    S: [[2, 2, 21, 22], [3, 11, 12, 2], [4, 3, 20, 20]], G: [[3, 21, 21, 21], [3, 21, 3, 10], [21, 21, 21, 10], [3, 10, 12, 1], [21, 10, 12, 1], [12, 20, 12, 5]], F: [[16, 22, 8, 19], [8, 19, 4, 12], [4, 12, 8, 4], [8, 4, 17, 2], [16, 22, 11, 14], [11, 14, 12, 8], [12, 8, 17, 2]] };
  function scratch(p, b, x0, y0, x1, y1, w, c) { var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) * 1.3), i, u, v, k = M.cos(b.a), s = M.sin(b.a), X0 = b.x, Y0 = p.fy - b.h; for (i = 0; i <= n; i++) { if (G.h(i, p.v, 77) < 0.08) continue; u = x0 + (x1 - x0) * i / n; v = y0 + (y1 - y0) * i / n; p.K.fill(p.g, c, X0 + u * k - v * s - (w >> 1), Y0 - v * k - u * s, w, w); } }
  function drawBell(p, b) {
    var o = p.o, i = M.round((cl(b.a, -AMAX, AMAX) / AMAX + 1) / 2 * (NA - 1)), x = M.round(b.x), y = M.round(p.fy - b.h), k = o.keep, m = p.m, c, q, j, s, u0, cr = num(o.crack, 0), Z;
    if (b.h > 4) { c = M.sin(b.a + num(o.bell && o.bell.lag, 0)) * 34; for (j = -14; j < 15; j++) { p.K.fill(p.g, m[0], x + (c * (j + 14) / 30) - (j > 6 ? 5 - M.abs(j - 11) * 0.7 : 1.5), y + j, j > 6 ? 11 - M.abs(j - 11) * 1.6 : 4, 1); } p.K.fill(p.g, m[4], x + c * 0.8 - 4, y + 9, 1, 4); }      // the clapper
    p.g.drawImage(p.q.bell[i][p.v].get(p.hue), x - BW / 2, y - (BH - 26));
    q = p.K; if (!(o.over && b.h < 60)) for (j = 0; j < 40; j++) { s = y - ARM - 8 - j * 7; if (s < -8) break; q.fill(p.g, m[0], x - M.sin(b.a) * ARM - 3, s - 6, 7, 6); q.fill(p.g, j & 1 ? m[4] : m[3], x - M.sin(b.a) * ARM - 1, s - 6, j & 1 ? 1 : 3, 6); }      // the chain it hangs on
    if (k && SIGN[k.k]) { u0 = k.side === 'r' ? 3 : -25; Z = SIGN[k.k]; for (j = 0; j < Z.length; j++) { scratch(p, b, u0 + Z[j][0] * 0.95 + 0.6, 21 + Z[j][1] * 1.25, u0 + Z[j][2] * 0.95 + 0.6, 21 + Z[j][3] * 1.25, 3, m[6]); } for (j = 0; j < num(k.left, 0); j++) scratch(p, b, (k.side === 'r' ? -8 : 6) + (k.side === 'r' ? -j : j) * 6, 24, (k.side === 'r' ? -6 : 8) + (k.side === 'r' ? -j : j) * 6, 40, 3, m[6]); }
    if (cr > 0) for (j = 0; j < 80 * cr; j++) {                       // a split, open at the rim where a piece has fallen out, and shut before it is at the top. Light stands in it
      s = j < 6 ? 11 - j * 0.9 : M.max(0.8, 5.4 * (1 - j / (84 * cr))); u0 = 13 + [0, 1, 3, 2, 4, 3, 1, 2, 0, -2, -1, -3, -2, 0][(j / 6 | 0) % 14] * 1.3 + (G.h(j >> 1, 3, 71) - 0.5) * 1.6;
      scratch(p, b, u0 - s / 2 - 1.5, j - 1, u0 + s / 2 + 1.5, j - 1, 1, m[0]); scratch(p, b, u0 - s / 2, j - 1, u0 + s / 2, j - 1, 1, j < 22 ? m[5] : m[4]); if (j % 17 === 9) { scratch(p, b, u0 + s / 2, j, u0 + s / 2 + 7, j + 5, 1, m[3]); scratch(p, b, u0 - s / 2, j + 3, u0 - s / 2 - 5, j + 9, 1, m[3]); }
    }
  }
  function drawToll(p, b) {                                          // rings of short strokes, black on the light and white on the dark
    var T = num(p.o.toll, 9), P = num(p.o.tollv, 1), i, r, a, k, x, y, n; if (T > 0.8) return;
    for (k = 0; k < 3; k++) { r = 40 + (T - k * 0.09) * 330 * P; if (r < 42 || T - k * 0.09 > 0.5) continue; n = 64; for (i = 0; i < n; i++) { if (G.h(i, k + p.v * 3, 91) < 0.25 + T) continue; a = i / n * PI * 2 + k; x = b.x + M.cos(a) * r; y = p.fy - b.h - 34 + M.sin(a) * r * 0.8; if (y > p.fy) continue; p.K.fill(p.g, k === 1 ? p.m[0] : p.m[6], x, y, 2 + M.abs(M.sin(a)) * 5, 1 + M.abs(M.cos(a)) * 5); } }
  }
  // a heavy blow: for a moment there is no tower, only the page and what comes out of the place that was hit. Yours: a burst; his: all of it falls one way
  function drawPage(p) {
    var K = p.K, g = p.g, m = p.m, b = p.o.page, x = mx(p, b.x), y = p.fy + b.y * Z.k, i, j, a, r, w, c, s, his = b.side === 'r', y0; K.fill(g, m[5], 0, 0, 180, 500);
    for (y0 = p.fy - PER; y0 > -2 * PER; y0 -= PER) g.drawImage(p.q.pale[p.v].get(p.hue), -30, y0);
    for (i = 0; i < 26; i++) {
      a = his ? 0.62 + (G.h(i, 1, 68) - 0.5) * 0.12 : (i + G.h(i, p.v, 68) * 0.7) / 26 * PI * 2; w = 3 + G.h(i, 2, 68) * 11; r = his ? -260 : 46 + G.h(i, p.v, 69) * 26; c = M.cos(a); s = M.sin(a); j = his ? (i - 13) * 15 : 0; if (his && M.abs(j) < 40) continue;
      for (; r < 330; r += 3) { y0 = his ? w * (0.5 + 0.5 * G.h(i, 7, 68)) : w * M.min(1, (r - 40) / 130) * 1.8; if (G.h(i, r / 3 | 0, 70 + p.v) > 0.07) K.fill(g, m[0], x + c * r - s * j - y0 / 2, y + s * r + c * j - y0 / 2, y0 + 1, y0 + 1); }
    }
    K.fill(g, m[0], 0, p.fy, 180, 300);
  }
  function back(p) {
    look(); if (p.o.big) { drawBig(p); return; } if (p.o.page) { drawPage(p); return; } var K = p.K, g = p.g, o = p.o, q = p.q, v = p.v, m = p.m, b = onPage(p, o), sc = num(o.up, 0) * 120, y, x, r, k, a, i, c = mx(p, X);
    K.fill(g, m[0], 0, 0, 180, 500); x = M.round(90 + (c - 90) * 0.7 - PER / 2); y = M.round(p.fy + K.md(sc * 0.8, PER)); while (y < 400) y += PER; for (y -= PER; y > -PER; y -= PER) g.drawImage(q.wall[v].get(p.hue), x, y);
    light(p, b);
    x = M.round(c - PER / 2); y = M.round(p.fy + K.md(sc, PER)) + PER; while (y < 400) y += PER; for (y -= PER; y > -PER; y -= PER) g.drawImage(q.near[o.stair ? 1 : 0][v].get(p.hue), x, y);
    if (num(o.wall, 0) > 0.02) { r = 8 + o.wall * 38; a = c + 70; i = p.fy - 84; g.save(); gap(g, a, i, r, 2); g.clip(); K.fill(g, m[0], a - 80, i - 80, 160, 160); g.restore(); g.save(); gap(g, a, i, r, 0); g.clip(); g.drawImage(q.town[v].get(p.hue), M.round(a) - 55, i - 62); g.restore(); }
    for (k = -1; k < 2; k += 2) { a = c + k * 90; if (a > -6 && a < 186) for (y = p.fy - 1; y > -6; y -= 6) { i = (p.fy - y) / 6 & 1; K.fill(g, m[0], a - 2, y - 6, 5, 6); K.fill(g, i ? m[4] : m[2], a - (i ? 0 : 1), y - 6, i ? 1 : 3, 5); } }      // the corners of the hoist hang on chains
    if (!num(o.over, 0)) { drawBell(p, b); drawToll(p, b); }
  }
  // the two ropes belong to the bodies: they are drawn with them, on their grid (st.behind; bell_enter.js hangs it there)
  function cord(g, m, x0, y0, x1, y1, bow, hum) {                    // from (x0, y0) down to (x1, y1), in units of the picture: black, with a bone twist
    var z = Z.k > 1 ? Z.k : 180 / num(R.Lens7.state && R.Lens7.state().sw, 180), n = M.round((y1 - y0) * z), i, u, x, y, e = 1 / z; if (!(n > 0) || n > 3000) return;
    for (i = M.max(0, M.round(-y0 * z)); i < n; i++) { u = i / n; x = M.round((x0 + (x1 - x0) * u + M.sin(u * PI) * bow + (hum ? M.sin(i * 0.4 + R.Engine.time * 90) * hum : 0)) * z) / z; y = y0 + i / z; g.fillStyle = R.Pal.hex[m[0]]; g.fillRect(x - 2 * e, y, 5 * e, e); i % 5 < 3 && (g.fillStyle = R.Pal.hex[i % 5 === 1 ? m[6] : m[4]], g.fillRect(x + (i % 5 - 1) * e, y, 2 * e, e)); }
  }
  // a black man before a black bell: where it is behind him he gets a torn edge of light. Drawn before he is, a little wider than he is
  function rim(S, g, ox, fy) {
    var V = S.V, s = !V.hidden && R.Rig7.stateOf(V), P = s && s.P, b, c, n, d = V.flip ? -1 : 1, m, t = M.floor(S.st.clock * 6) % 3; if (!P || S.st.empty) return; b = bellAt(S.o); c = M.cos(b.a); n = M.sin(b.a); m = G.stain.ramp(); g.fillStyle = R.Pal.hex[m[4]];
    function on(x, y) { var X0 = (x - b.x) * Z.k, Y0 = (y - b.h) * Z.k, u = X0 * c - Y0 * n, w = Y0 * c + X0 * n; return w > -2 ? w < 82 && M.abs(u) < half(M.max(0, w)) - 1 : M.abs(X0) < 34 && y > 8; }
    function cap(x0, y0, x1, y1, r0, r1) { var l = M.ceil(M.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0))), i, x, y, r; for (i = 0; i <= l; i++) { x = V.x + d * (x0 + (x1 - x0) * i / l); y = y0 + (y1 - y0) * i / l - V.y; r = r0 + (r1 - r0) * i / l + 1.7; if (G.h(i, t, 52) < 0.06 || !on(x, y)) continue; g.fillRect(x - r - ox, fy - y - 1, r * 2, 2); g.fillRect(x - 1 - ox, fy - y - r, 2, r * 2); } }
    if (M.abs(P[5] - P[0]) + M.abs(P[6] - P[1]) > 23) cap(P[0], P[1], P[5], P[6], 3.2, 1.8); cap(P[0], P[1], P[2], P[3], 4.4, 5.6);
  }
  B.ropes = function (S, g, ox, fy) {
    var o = S.o, V = S.V, m = G.stain.ramp(), t = S.st.clock, k = o.yours, a, r, i, w = num(o.bell.v, 0); rim(S, g, ox, fy);
    if (k && !k.gone) { r = k.on ? S.P : null; a = r ? r.x + (r.flip ? -8 : 8) : k.x + M.sin(t * 1.3) * 3 - w * 7; i = r ? 0 : num(k.h, 14); if (!k.cut) cord(g, m, k.x - ox, fy - 330, a - ox, fy - i, r ? 0 : M.sin(t * 1.3 + 1) * 3, 0); if (!r && !k.cut) { g.fillStyle = R.Pal.hex[m[0]]; g.fillRect(M.round(a - ox) - 3, fy - i - 1, 6, 6); g.fillStyle = R.Pal.hex[m[4]]; g.fillRect(M.round(a - ox) - 2, fy - i, 4, 4); } }
    k = o.rope; if (!k) return; a = k.end || (V.hidden ? null : V.ank); if (k.cut) { a = k.x + M.sin(t * 2.1) * 9 - w * 10; cord(g, m, k.x - ox, fy - 330, a - ox, fy - 92, M.sin(t * 2.1 + 1) * 3, 0); g.fillStyle = R.Pal.hex[m[5]]; for (i = -1; i < 2; i++) g.fillRect(a - ox + i * 1.5, fy - 92, 1, 3 + (i + (t * 6 | 0)) % 3); }
    else if (a) cord(g, m, k.x - ox, fy - 330, a[0] - ox, fy - a[1], num(k.slack, 0) * (18 + M.sin(t * 2) * 3), num(k.hum, 0) * 1.5);
    if (k.end) { g.strokeStyle = R.Pal.hex[m[0]]; g.fillStyle = R.Pal.hex[m[5]]; for (i = 0; i < 14; i++) g.fillRect(a[0] - ox + M.sin(i * 0.449) * 4 - 1, fy - a[1] + 6 - M.cos(i * 0.449) * 6, 2, 2); }      // the empty noose
  };
  function floor(p) {
    var K = p.K, x = M.round(mx(p, X) - 106), d = num(p.o.tilt, 0), i; if (!d) { p.g.drawImage(p.q.deck[p.v].get(p.hue), x, p.fy); return; }
    for (i = 0; i < 212; i += 8) p.g.drawImage(p.q.deck[p.v].get(p.hue), i, 0, 8, 34, x + i, p.fy + M.round(d * (i / 106 - 1)), 8, 34);
  }
  function front(p) {
    if (p.o.big || p.o.page) return; var o = p.o, b = onPage(p, o, true), K = p.K, s = num(o.shut, 0), y;
    if (num(o.over, 0)) { drawBell(p, b); drawToll(p, b); }
    if (s > 0) for (y = 0; y < p.fy - 2; y += 4) if (G.h(y, p.v, 81) < s * 1.3) K.fill(p.g, p.m[0], 0, y, 180, 4);
    y = M.round(X - 74 - (p.cx - 90) * 1.8 + M.sin(p.t * 0.9) * 3 - num(o.bell && o.bell.a, 0) * 30 - 90); if (y > -5 && y < 185) for (s = 0; s < 400; s += 5) { K.fill(p.g, p.m[0], y + M.sin(p.t * 0.9 + s * 0.01) * 3 - 2, s, 5, 5); K.fill(p.g, p.m[1], y + M.sin(p.t * 0.9 + s * 0.01) * 3 - 1, s + 1, 2, 2); }      // a rope quite near to you, black
  }
  // ---------------------------------------------------------------- the toll: the same bell, 2.3 times as large, over both of you
  var BIG = 2.3;
  function drawBig(p) {
    var K = p.K, g = p.g, m = p.m, q = p.q, v = p.v, b = p.o.big, T = b.t - b.hit, neg = T >= 0 && T < 0.15, s = b.side === 'p' ? -1 : 1, my = p.fy - 122, u = K.cl(b.t / b.hit), a, y, i, j, k, r, x, z, w, e, Z = SIGN[b.k];
    K.fill(g, m[neg ? 0 : 5], 0, 0, 180, 500);
    if (!neg) { for (y = p.fy - PER; y > -2 * PER; y -= PER) g.drawImage(q.pale[v].get(p.hue), -30, y); g.drawImage(q.low[v].get(p.hue), -30, p.fy - 120); for (y = 0; y < p.fy; y += 4) { w = 7 + G.h(y, v, 61) * 6 + M.max(0, 1 - M.abs(T) * 3) * 5; K.fill(g, m[0], 0, y, w, 4); K.fill(g, m[0], 180 - w, y, w, 4); } }
    K.fill(g, m[0], 0, p.fy, 180, 300); a = T < 0 ? s * (0.4 - 0.62 * u * u) : -s * 0.22 * M.cos(T * 5) * M.exp(-T * 1.6); y = my - ARM * BIG - (1 - K.cl(b.t / 0.14)) * 70;
    if (T >= 0) for (k = 0; k < 4; k++) { r = 40 + (T - k * 0.055) * 620; if (T < k * 0.055 || r > 420) continue; for (i = 0; i < 72; i++) { if (G.h(i, k + v * 5, 62) < 0.2 + T * 0.6) continue; x = i / 72 * PI * 2; w = 4 + (k & 1) * 3; K.fill(g, m[neg ? 6 : 0], 90 + M.cos(x) * r, my - 30 + M.sin(x) * r * 0.9, w + M.abs(M.sin(x)) * 2, w + M.abs(M.cos(x)) * 9); } }
    g.save(); g.imageSmoothingEnabled = false; g.translate(90, M.round(y)); g.rotate(-a);
    x = T < 0 ? s * (12 - 70 * u * u * u) : -s * 58 * M.exp(-T * 9) * M.cos(T * 9); z = ARM * BIG; for (i = 0; i < 34; i++) { w = i > 25 ? M.sqrt(M.max(0, 1 - M.pow((i - 29.5) / 4.6, 2))) * 13 : 3; K.fill(g, m[neg ? 6 : 0], x * i / 34 - w, z - 40 + i * 2, w * 2, 3); }      // the clapper
    g.drawImage(q[neg ? 'neg' : 'big'][v].get(p.hue), -125, -19);
    e = b.side === 'r' ? 3 : -25;                                     // the blow that hung there
    for (j = 0; j < Z.length; j++) for (i = 0; i <= 26; i++) {
      x = (e + (Z[j][0] + (Z[j][2] - Z[j][0]) * i / 26) * 0.95 + 0.6) * BIG; w = z - (21 + (Z[j][1] + (Z[j][3] - Z[j][1]) * i / 26) * 1.25) * BIG;
      if (T > 0) { r = G.h(i, j, 63); x += (r - 0.5) * 300 * T + s * -40 * T; w += (G.h(i, j, 64) - 0.7) * 220 * T + 420 * T * T; k = M.max(1, 7 * (1 - T * 1.5)); } else k = 7; if (G.h(i, j + v, 65) > 0.08) K.fill(g, m[neg ? 0 : T > 0 && (i & 1) ? 0 : 6], x - k / 2, w - k / 2, k, k);
    }
    g.restore();
    if (T > 0.02) for (j = 0; j < b.n; j++) { x = 90 + (j - (b.n - 1) / 2) * 19; for (k = 0; k < 2; k++) for (i = 0; i < 40; i++) { w = 2 + M.sin(i / 39 * PI) * 5 + G.h(i >> 1, j + v, 67) * 2; y = p.fy - 90 + i * 2; e = x + 9 - i * 0.45 - w / 2; if (!k) K.fill(g, m[0], e - 2, y - 1, w + 4, 4); else if (G.h(i, j + v * 3, 66) > 0.05) K.fill(g, m[6], e, y, w, 2); } }      // one, two, three
  }
  var place = R.Grit.place({ id: 'bell', bounds: [92, 268], flakes: 18, wind: 0.1, build: build, back: back, floor: floor, front: front });

  // when the place smears upright (a fall, a climb) it is the shaft that runs by, pale in the middle, for a black man (B.shaft: bell_yours.js)
  function tower(o) {
    var A = place(o), b = A.back; A.back = function (g, t, cam, op) {
      if (!(G.rush.k > 0) || M.abs(G.rush.y) <= M.abs(G.rush.x) || !B.shaft) { G.rush.k = 0; b(g, t, cam, op); return; }      // sideways nothing smears: the bell stays in the picture
      var cv = B.shaft()[M.floor(t * 6) % 3].get(0), fy = M.round(op.floorY - num(cam && cam.y, 0)), y = -M.round(K_.md(t * 1500 * (G.rush.y < 0 ? -1 : 1), 240)); look(); for (; y < fy + 60; y += 240) g.drawImage(cv, M.round(90 - num(cam && cam.x, 0)), y); R.Lens7.place(true);
    }; return A;
  }

  F.room('bell', { name: 'THE BELL TOWER', arena: tower, who: 'ringer', near: 78, far: 92, walk: 'bl_swing', walkSpeed: 40, music: 'bell', span: [158, 202], lamp: [1, 0.96, 0.88],
    options: function () { return { bell: { a: 0, v: 0, amp: 0.1, lag: 0 }, high: 84, over: 0, shut: 0, keep: null, big: null, page: null, wide: 0, low: 0, crack: 0, toll: 9, tollv: 1, up: 0, stair: 0, wall: 0, rope: { x: 219, cut: 0, slack: 0 }, yours: { x: 112, h: 16, cut: 0, on: 0 }, dim: 0, tilt: 0 }; },
    text: { look: 'THE RIGHT WAY UP, FOR THE FIRST TIME.', says: '"IS IT STILL RINGING?"', break: { act: 'RING IT WITH HIM INSIDE.', after: ['THE BELL IS ON THE FLOOR. IT WILL NOT RING AGAIN.'] }, letup: { act: 'STOP THE BELL WITH YOUR HAND.', after: ['IT IS QUIET. HE HEARS THAT IT IS QUIET.'] }, betray: { act: 'SAY NO. THEN SWING IT.', after: ['HE BELIEVED YOU FOR ONE BREATH.'] } } });

  // ================================================================ the kit
  function tw(o, k, v, t, e) { if (t > 0) R.Engine.tween(o, k, v, t, e || 'io'); else o[k] = v; }
  B.eSwing = function (p) { return p < 0.5 ? 0.5 * M.pow(2 * p, 2.5) : 1 - 0.5 * M.pow(2 * (1 - p), 2.5); };
  B.mouth = function (S) { var b = bellAt(S.o); return { x: b.x, y: -b.h, a: b.a }; }; B.x = function (S) { return bellAt(S.o).x; };
  B.at = function (S, u, v) { var b = bellAt(S.o), c = M.cos(b.a) / Z.k, s = M.sin(b.a) / Z.k; return [b.x + u * c - v * s, -(b.h + v * c + u * s)]; };
  B.lip = function (S, side) { return B.at(S, 46 * side, 0); };
  B.kick = function (S, v, quiet) { var b = S.o.bell; b.still = 0; b.v += v; v = M.abs(v); if (!quiet) { H.sfx(v > 0.9 ? 'big_bell' : 'bell_far', v > 1.4 ? 1.1 : v > 0.9 ? 1 : 0.9 + v * 0.3, 0.4 + v * 0.4); } };
  B.toll = function (S, v) { var o = S.o; v = v === undefined ? 1 : v; o.toll = 0; o.tollv = 0.6 + v * 0.5; H.sfx(v > 0.7 ? 'big_bell' : 'bell_far', 1.15 - v * 0.2, 0.5 + v * 0.4); if (v > 0.9) S.kit.shake(2.5 * v); };
  B.still = function (S, sec) { S.o.bell.still = 1; tw(S.o.bell, 'a', 0, sec || 0.4, 'out'); S.o.bell.v = 0; };
  B.free = function (S) { S.o.bell.still = 0; };
  B.keep = function (S, k, left, side) { if (!k) { S.o.keep = null; return; } S.o.keep = { k: k, left: left === undefined ? 2 : left, side: side || 'p' }; var q = B.at(S, side === 'r' ? 14 : -14, 34); S.kit.spark(q[0], q[1], 10, PI / 2, 2, 150, 23, 22); H.sfx('clang', 1.5, 0.5); };
  B.tick = function (S) { var k = S.o.keep; if (!k) return 0; k.left = M.max(0, k.left - 1); B.toll(S, 0.45); return k.left; };
  B.knell = function* (S, k, side, n, f) {
    var o = S.o, c = S.kit.cam, h = 0.34 + n * 0.05, z; H.sfx('silence', 1, 0.6); S.kit.halt(S.P); S.kit.halt(S.V); yield 0.1;
    B.shot = null; o.page = null; H.jump(S, 1, X); H.sfx('whoosh_s', 0.42, 1); H.sfx('clank', 0.45, 0.7); o.big = { t: 0, hit: h, k: k, side: side, n: n }; yield h;
    H.sfx('big_bell', 0.95 - n * 0.13, 1); H.sfx('slam', 0.55, 0.9); S.kit.shake(5 + n * 2); S.kit.kick(0, 8); o.keep = null; if (f) f(); S.kit.hold(0.06 + n * 0.03); yield 0.34 + n * 0.1;
    o.big = null; B.toll(S, 1.1); B.kick(S, side === 'p' ? 1.1 : -1.1, true); z = B.at(S, 13, 40); H.stone(S, z[0], z[1], 8 + n * 6, 1); if (o.crack < 0.25 * n) o.crack = 0.25 * n; c.hold = null; c.zf = 1;
  };
  B.lower = function (S, h, sec) { tw(S.o, 'high', h, sec || 0.6); H.sfx('clank', 0.7, 0.6); };
  B.fall = function (S, sec) { var o = S.o; sec = sec || 0.34; o.over = 1; B.still(S, sec); H.sfx('crack', 0.6, 0.9); tw(o, 'high', 0, sec, 'in'); B.due = { S: S, t: sec, f: function () { S.kit.shake(8); B.toll(S, 1.3); H.stone(S, X - 44, -3, 12, -1); H.stone(S, X + 44, -3, 12, 1); o.tilt = 0; } }; };
  B.break = function (S, k) { var q = B.at(S, 10, 20 + k * 40); S.o.crack = k === undefined ? 1 : k; H.sfx('crack', 0.8, 0.9); H.stone(S, q[0], q[1], 10, 1); };
  B.hoist = function (S, up, sec) { S.up = up; tw(S.o, 'up', up, sec || 1); H.sfx('clank', 0.8, 0.45); };
  B.stair = function (S) { if (S.o.stair) return; S.o.stair = 1; H.sfx('guard_break', 0.5, 0.8); S.kit.shake(3); H.stone(S, X + 74, -96, 16, -1); H.stone(S, X + 78, -60, 10, -1); };
  B.wall = function (S, k) { var a = S.o.wall; k = k === undefined ? 1 : k; if (k <= a) return; tw(S.o, 'wall', k, 0.12, 'out'); H.sfx('door_burst', 0.7, 0.8); H.sfx('gust', 0.8, 0.5); S.kit.shake(6); H.stone(S, X + 78, -66, 20, -1); H.stone(S, X + 84, -40, 12, -1); };
  B.home = function (S) { return S.mid + 39; };
  B.swing = function (S, x, sec, clip) { var V = S.V; if (clip !== null) S.kit.play(V, clip || 'bl_swing', 0); S.kit.go(V, x, sec || 0.6, B.eSwing); };
  B.pass = function* (S, sec) { var V = S.V, d = S.P.x < V.x ? 1 : -1, x = V.x; sec = sec || 0.5; H.sfx('swing', 0.7, 0.8); B.swing(S, S.P.x - d * 46, sec); yield sec; V.flip = !V.flip; yield 0.06; H.sfx('swing', 0.8, 0.8); B.swing(S, x, sec); yield sec; V.flip = d > 0; };
  B.hang = function (S, sec) { var V = S.V, r = S.o.rope; r.cut = 0; r.slack = 0; r.end = null; V.stiff = false; V.rope = r; if (V.y < 0) S.kit.lift(V, 0, sec || 0.3, S.kit.eIO); V.airborne = false; if (R.Ringer.DOWN[V.clip]) S.kit.play(V, 'rise', sec || 0.5); };
  B.climb = function (S, a, h, sec) { var k = S.kit; k.play(a, a === S.V ? 'bl_climb' : 'climb'); if (a === S.P) { S.o.yours.on = 1; a.free = true; } k.lift(a, -h, sec || h / 90, k.eIO); a.airborne = false; H.sfx('string', a === S.V ? 0.5 : 0.7, 0.5); };
  B.drop = function (S, a, sec) { var k = S.kit; k.play(a, 'fall'); if (a === S.P) S.o.yours.on = 0; k.lift(a, 0, sec || 0.22, k.eIn); a.land = 'land'; };
  B.cut = function (S) { var k = S.kit, V = S.V; S.o.rope.cut = 1; V.stiff = true; if (V.y < 0) k.lift(V, 0, 0.12, k.eIn); V.airborne = false; H.sfx('yank', 0.7, 0.9); k.play(V, 'bl_drop'); V.next = 'bl_lie'; V.nextT = 0.76; };

  // THE CUT AT THE CONTACT: the eye is on the two of them at once, for as long as the blow is held, and then back where the move had it. A heavy blow gets a page of its own
  B.cutin = function (S, L, A, side, heavy) {
    var c = S.kit.cam, d = M.abs(L.x - A.x), x = d < 74 ? (L.x + A.x) / 2 : L.x + (A.x < L.x ? -16 : 16), z = heavy ? 1.62 : 1.5; if (S.o.big || S.finish || L.y < -90) return;
    B.shot = { S: S, L: L, x: x, t: heavy ? 0.1 : 0.075, z: z, zf: c.zf, hold: c.hold, zt: c.zt, foc: c.foc, p: S.P.free, v: S.V.free }; S.P.free = S.V.free = true; c.zf = z; c.zt = 1.85; c.hold = c.foc = x; c.look = 0;
    if (heavy) { S.o.page = { x: (L.x * 2 + A.x) / 3, y: L.y - 26, side: side }; S.kit.hold(0.09); }
  };
  function shot(S, dt) {
    // over at once when the loser flies out of the picture
    var q = B.shot, c; if (!q || q.S !== S) return; c = S.kit.cam; if ((q.t -= dt) > 0 && q.L.y > -56 && M.abs(q.L.x - q.x) < 60) return; B.shot = null; S.o.page = null;
    if (c.zf === q.z) { c.zf = q.zf; c.hold = q.hold; } c.zt = q.zt; c.foc = c.hold === null || c.hold === undefined ? q.foc : c.hold; S.P.free = q.p; S.V.free = q.v;
  }
  // the bell is a pendulum that is never quite at rest, its clapper comes late; called by the stage (bell_enter.js), dt in seconds
  B.step = function (S, dt) {
    var o = S.o, b = o.bell, e, q = B.due; if (!b || !(dt > 0)) return; B.S = S; o.toll = num(o.toll, 9) + dt; if (o.big) o.big.t += dt; shot(S, dt); S.V.rope = o.rope; if (q && q.S === S && (q.t -= dt) <= 0) { B.due = null; q.f(); }
    if (!b.still) {
      e = b.v * b.v + W0 * W0 * b.a * b.a; b.v += -W0 * W0 * M.sin(b.a) * dt; b.v *= 1 - 0.22 * dt; if (e < W0 * W0 * b.amp * b.amp) b.v += (b.v < 0 ? -1 : 1) * 0.16 * dt * (b.amp > 0 ? 1 : 0);
      b.a += b.v * dt; if (b.a > 0.62 || b.a < -0.62) { b.a = cl(b.a, -0.62, 0.62); b.v *= -0.35; H.sfx('clank', 0.6, 0.7); S.kit.shake(2); }
    }
    b.lag = num(b.lag, 0) + (-b.v * 0.35 - num(b.lag, 0)) * M.min(1, dt * 5); o.rope.hum = M.max(0, num(o.rope.hum, 0) - dt * 3);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
