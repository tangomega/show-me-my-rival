// SHOW ME MY RIVAL - DECEITFUL, its second to fifth place (place7_10.js has the first, and the two who live in the floor). The hall lies:
//   1 THE CEILING  it has turned over, and the two fight on what was above them. It is night up here; the chandelier stands on its stem like a tree,
//                  and overhead, on the floor, the guests sit and look up, which is down. Under the feet the day goes on, the right way up.
//   2 THE DOORS    the door was a door into the same hall, at another hour, and that one's door too. In the second of them two small people fight your
//                  fight, and they are one blow ahead of you. The one in the floor moves first here.
//   3 THE HOUSE    now it is you who are small: the hall stands open like a toy, and behind it, in a dark one, two as high as towers fight your fight.
//                  When you have a stance to show him, the tall one of you shows it, and the tall one of him leans down to look.
//   4 THE FLOOR    nobody has a room any more but the ones below: they have the light, the guests and the colours. Up here one door stands in the dark.
(function (R) {
  'use strict';
  var M = Math, Z = R.Art.paint7, Q = R.Pal.R7, hex = R.Pal.hex, K = R.Art.kit10, WAY = R.Art.way7, half = Z.half, box = K.box;
  var N = Q.night, W = Q.wood, S = Q.steel, B = Q.bone, G = Q.gold, V = Q.violet, DOORS = null, TWO = null, TALL = null, HOUSE = null;
  function fill(g, c, x, y, w, h) { g.fillStyle = hex[c]; g.fillRect(x, y, w, h); }

  // ---------------------------------------------------------------- what is behind a door: the hall again. Each one is [its height in units, the hour]
  // One opening after another round one point, a door's height over the ground: walls, floor and ceiling run to it in flat tones
  var HOURS = [K.DAY, K.NIGHT, { wall: V[1], hi: V[2], lo: N[0], frame: B[2], edge: N[0], gold: G[3], floor: N[1], side: V[2] }, K.DAY, K.NIGHT];
  function* doors(q0) {
    var l = Z.lay(K.PX, K.TOP - 40, 0), i, h = 112, w = 116, y = 0, q, h1, w1, y1, X = function (x) { return (x + 90) * 2; }, foot = -30; Z.box(l, l.ox, l.oy, l.w, l.h, q0.wall);
    for (i = 0; i < 9; i++) { box(l, -200 + i * 50 - 2, K.TOP - 40, 4, 200, q0.lo); } Z.box(l, l.ox, -8, l.w, 8, q0.lo); yield;
    for (i = 0; i < 5; i++) {
      q = HOURS[i]; box(l, -w / 2 - 5, y - h - 5, w + 10, h + 5, q0.edge); box(l, -w / 2 - 4, y - h - 4, w + 8, h + 4, i ? q0.frame : q0.gold); box(l, -w / 2 - 1, y - h - 1, w + 2, h + 1, q0.edge);
      h1 = h * 0.74; w1 = w * 0.74; y1 = foot + (y - foot) * 0.74;
      box(l, -w / 2, y - h, w, h, q.side || (q === K.DAY ? B[3] : N[1])); yield;
      Z.poly(l, [X(-w / 2), y * 2, X(-w1 / 2), y1 * 2, X(w1 / 2), y1 * 2, X(w / 2), y * 2], q.floor || (q === K.DAY ? S[4] : N[0]));
      Z.poly(l, [X(-w / 2), (y - h) * 2, X(-w1 / 2), (y1 - h1) * 2, X(w1 / 2), (y1 - h1) * 2, X(w / 2), (y - h) * 2], q.hi); yield;
      box(l, -w1 / 2, y1 - h1, w1, h1, q.wall); box(l, -w1 / 2, y1 - h1, w1, 1, q.lo); box(l, -w1 / 2, y1 - 2, w1, 2, q.lo);
      if (i < 2) { box(l, -w1 / 2 + 2, y1 - h1 * 0.82, w1 * 0.11, h1 * 0.6, q.pane); box(l, w1 / 2 - 2 - w1 * 0.11, y1 - h1 * 0.82, w1 * 0.11, h1 * 0.6, q.pane); }
      q0 = { frame: q.frame, edge: q.edge || q.lo, gold: q.gold }; h = h1 * 0.76; w = w1 * 0.62; y = y1; yield;
    }
    box(l, -w / 2, y - h, w, h, B[5]); return Z.done(l, 0);                  // and at the end of all of them it is bright
  }
  R.Art.build10 = function* () {
    var i; DOORS = [yield* doors({ wall: V[2], lo: V[1], edge: N[0], gold: G[3], frame: B[4] })]; yield; DOORS[1] = yield* doors({ wall: N[1], lo: N[0], edge: N[0], gold: S[2], frame: S[2] }); TWO = []; for (i = 0; i < 5; i++) { TWO[i] = K.scenes(K.SCENE[i], i); yield; }
    HOUSE = [yield* toy(), yield* lid()]; TALL = []; for (i = 0; i < 6; i++) { TALL[i] = yield* tall(i); yield; }
  };

  var BIG = 1.56;                                                              // how tall they are: their heads just under the edge of the picture
  // ---------------------------------------------------------------- the house, and the two behind it. x from the middle, y from the foot of the wall
  function pts(q, s, x, y) { return q.map(function (v, i) { return i & 1 ? (v + y) * BIG : (90 + x + v * s * BIG / 2) * 2; }); }
  function bar(l, s, x, y, a, b, c, d, w, col) { var n = M.sqrt((c - a) * (c - a) + (d - b) * (d - b)) || 1, i = (d - b) / n * w / 2, j = (a - c) / n * w / 2; Z.poly(l, pts([a + i, b + j, c + i, d + j, c - i, d - j, a - i, b - j], s, x, y), col); }
  // [where the head is, the hand, the point of the sword] of you, and of him; x towards the other one
  var GIANT = [[[0, 0, 30, -86, 66, -146], [0, 0, 30, -86, 66, -146]], [[8, 4, 40, -112, 62, -68], [-6, 0, 24, -116, 52, -134]], [[-8, 2, 14, -110, 54, -126], [10, 6, 42, -108, 66, -76]], 
    // and what you show him, while he looks and has to guess: strike, guard, feint
    [[-4, 0, 36, -110, -6, -150], [20, 12, 20, -76, 30, -30]], [[-6, 4, 26, -76, 30, -142], [20, 12, 20, -76, 30, -30]], [[4, 6, -22, -84, -64, -60], [20, 12, 20, -76, 30, -30]]];
  function* tall(n) {
    var l = Z.lay(K.PX, K.TOP - 60, 0), i, q, s, x, y, c, him; Z.box(l, l.ox, l.oy, l.w, l.h, N[0]);
    for (i = -3; i < 4; i++) { box(l, i * 74 - 21, K.TOP - 60, 42, 200, N[1]); box(l, i * 74 - 1, K.TOP - 60, 2, 200, N[0]); box(l, i * 74 - 21, -104, 42, 2, N[0]); } yield;      // windows as high as houses, and night in them
    for (him = 1; him >= 0; him--) {
      q = GIANT[n][him]; s = him ? -1 : 1; x = him ? 48 : -48; c = him ? { coat: V[1], back: N[0], lit: V[2], arm: V[2] } : { coat: W[1], back: W[0], lit: W[2], arm: W[2] };
      bar(l, s, x, 0, q[2], q[3], q[4], q[5], 5, S[3]); bar(l, s, x - s, -1, q[2], q[3], q[4], q[5], 2, S[5]); yield;
      Z.poly(l, pts([-44, 4, -36, -62, -24, -98, 12, -100, 24, -72, 30, 4], s, x, 0), c.coat); Z.poly(l, pts([-44, 4, -36, -62, -24, -98, -10, -98, -18, -50, -20, 4], s, x, 0), c.back); Z.poly(l, pts([8, -98, 14, -100, 24, -72, 28, -30, 18, -58], s, x, 0), c.lit); yield;
      y = q[1];
      if (!him) { Z.poly(l, pts([-20, -94, -20, -118, -8, -136, 8, -134, 18, -120, 14, -96], s, x + q[0], y), W[2]); Z.poly(l, pts([-20, -94, -20, -118, -8, -136, -2, -135, -10, -116, -8, -94], s, x + q[0], y), W[1]); Z.poly(l, pts([4, -124, 14, -121, 13, -102, 4, -102], s, x + q[0], y), N[0]); Z.poly(l, pts([7, -110, 13, -110, 12, -103, 6, -103], s, x + q[0], y), W[4]); }
      else { Z.poly(l, pts([-16, -90, -20, -118, -8, -138, 8, -137, 16, -122, 14, -98], s, x - q[0], y), N[2]); Z.poly(l, pts([0, -126, 14, -122, 15, -108, 8, -98, 0, -102], s, x - q[0], y), B[4]); Z.poly(l, pts([0, -126, 4, -125, 4, -101, 0, -102], s, x - q[0], y), B[2]); Z.poly(l, pts([7, -115, 13, -115, 13, -113, 7, -113], s, x - q[0], y), N[0]); }
      bar(l, s, x, 0, 2, -88, q[2], q[3], 15, c.arm); bar(l, s, x, 3, 2, -88, q[2], q[3], 5, c.coat); bar(l, s, x, 0, q[2] - 4, q[3] + 4, q[2] + 4, q[3] - 4, 9, him ? B[3] : W[4]); yield;
    }
    return Z.done(l, 0);
  }
  function* toy() {                                                            // what is left of the hall: two walls cut through, and a low rail at the back
    var l = Z.lay(K.PX, K.TOP - 60, 0), i, y; for (i = 0; i < 5; i++) { y = -[86, 70, 48, 30, 18][i]; K.two(l, 128 - i * 9, y, 9, -y, B[4]); K.two(l, 128 - i * 9, y, 9, 2, G[3]); } K.two(l, 90, -18, 2, 18, B[2]); yield;
    box(l, -92, -11, 184, 11, B[4]); box(l, -92, -12, 184, 1, G[3]); box(l, -92, -2, 184, 2, B[2]); for (i = -4; i < 5; i++) box(l, i * 20 - 8, -9, 16, 5, B[3]); yield; return Z.done(l, 0);
  }
  function* lid() {                                                            // its front, as long as it is shut: a wall like all the others
    var l = Z.lay(K.PX, K.TOP - 60, 0), i; box(l, -140, K.TOP - 60, 280, 192, K.DAY.wall); for (i = -1; i < 2; i++) { K.arch(l, i * 64 - 15, 30, -56, -9, B[3]); K.arch(l, i * 64 - 13, 26, -54, -11, S[4]); box(l, i * 64 - 1, -54, 2, 43, B[5]); } yield; box(l, -140, -7, 280, 7, B[3]); box(l, -140, -8, 280, 1, G[3]); return Z.done(l, 0);
  }
  function house(g, v) {
    var hz = v.hz, l = TALL[WAY.shown > 0 ? WAY.shown : v.shown || WAY.shown ? 3 + 'SGF'.indexOf(v.shown || WAY.shown) : v.n % 3], x = half(l.ox / 2 - v.cx * K.PX), y = hz + l.oy / 2, up = M.round(WAY.u * 200), d = v.A.day;
    fill(g, N[0], 0, 0, 180, hz); g.drawImage(l.cv, x, y, l.w / 2, l.h / 2); g.drawImage(HOUSE[0].cv, half(HOUSE[0].ox / 2 - v.cx * 0.7), y, l.w / 2, l.h / 2);
    if (up < 200) { g.save(); g.beginPath(); g.rect(0, 0, 180, hz); g.clip(); g.drawImage(HOUSE[1].cv, half(HOUSE[1].ox / 2 - v.cx * 0.7), y - up, l.w / 2, l.h / 2); g.restore(); }
    if (v.turn) R.Art.motes7(g, B[5], 60, v.cx, 0, hz, v.now, 11, v.turn);      // the turn: somebody has shaken it, and it snows in the toy
    g.save(); g.beginPath(); g.rect(0, hz, 180, v.bot - hz); g.clip(); g.translate(0, hz); g.scale(1, -1); l = v.A.room[2]; g.drawImage(l.cv, x, K.TOP, l.w / 2, l.h / 2); g.restore(); fill(g, G[3], 0, hz, 180, 1);
  }

  function ceiling(g, v) {
    var A = v.A, up = A.room[2], x = half(up.ox / 2 - v.cx * K.PX), hz = v.hz, i = A.lamp[3], y = hz + K.TOP;
    fill(g, K.NIGHT.hi, 0, 0, 180, hz); g.save(); g.translate(0, y); g.scale(1, -1); g.drawImage(up.cv, x, K.TOP, up.w / 2, up.h / 2); g.restore();
    fill(g, N[0], 0, y - 5, 180, 5); fill(g, S[1], 0, y - 1, 180, 1); fill(g, N[1], 0, 0, 180, M.max(0, y - 5));      // the floor of it, over their heads: polished, and with a door that hangs
    g.save(); g.translate(0, y); g.scale(1, -1); K.audience(g, 5, v.cx, -24); g.restore();
    g.save(); g.translate(0, hz); g.scale(1, -1); g.drawImage(i.cv, half(i.ox / 2 - v.cx * 0.6) + v.sway, 40 + i.oy / 2 - 12, i.w / 2, i.h / 2); g.restore();
    if (v.turn) R.Art.motes7(g, G[4], 40, v.cx, M.max(0, y), hz, v.now, -9, v.turn);      // the turn: the gold comes off the ceiling, and falls up
    fill(g, K.DAY.hi, 0, hz, 180, v.bot - hz); g.drawImage(A.day.cv, x, hz, A.day.w / 2, A.day.h / 2);
    fill(g, G[3], 0, hz, 180, 1);
  }
  function hall(g, v) {
    var l = DOORS[0], x = half(l.ox / 2 - v.cx * K.PX), hz = v.hz, d = v.n, s = 1 + (1 - WAY.u) * 1.1;
    fill(g, V[2], 0, 0, 180, hz); g.save(); g.beginPath(); g.rect(0, 0, 180, hz); g.clip(); if (s > 1) { g.translate(90, hz - 30); g.scale(s, s); g.translate(-90, 30 - hz); }
    g.drawImage(l.cv, x, hz + l.oy / 2, l.w / 2, l.h / 2); if (TWO[d]) g.drawImage(TWO[d], half(90 - v.cx * K.PX) - 32, hz - 16 - 26); g.restore();
    if (v.turn) { g.globalAlpha = 0.45; d = M.round(90 * v.turn); fill(g, N[1], 0, 0, d, hz); fill(g, N[1], 180 - d, 0, d, hz); g.globalAlpha = 1; }      // the turn: the light goes out, from the walls in
    l = DOORS[1]; g.save(); g.beginPath(); g.rect(0, hz, 180, v.bot - hz); g.clip(); g.translate(0, hz); g.scale(1, -1); g.drawImage(l.cv, x, l.oy / 2, l.w / 2, l.h / 2); g.restore(); fill(g, N[0], 0, hz, 180, 1);
  }
  function floor(g, v) {
    var A = v.A, l = A.day, x = half(l.ox / 2 - v.cx * K.PX), hz = v.hz, i = A.lamp[3], m = half(90 - v.cx * K.PX), sink = M.round((1 - WAY.u) * 130);
    fill(g, N[0], 0, 0, 180, hz);
    if (sink < 130 && sink) { g.save(); g.beginPath(); g.rect(0, 0, 180, hz); g.clip(); g.drawImage(l.cv, x, hz + K.TOP + 130 - sink, l.w / 2, l.h / 2); g.restore(); }
    // a door, and light in it. Behind it is what is round it
    fill(g, G[1], m - 19, hz - 58, 38, 58); fill(g, G[3], m - 18, hz - 57, 36, 57); fill(g, N[0], m - 15, hz - 54, 30, 54); fill(g, v.turn > 0.2 ? B[5] : V[1], m - 13, hz - 52, 26, 52); if (v.turn) { g.fillStyle = hex[S[1]]; for (i = 0; i < 52; i++) g.fillRect(0, hz - 1 - i, M.max(0, M.round((m - 19) * v.turn - i * 1.2)), 1); i = A.lamp[3]; }      // the turn: there is light in it
    fill(g, B[4], m + 9, hz - 52, 4, 52); fill(g, B[3], m + 13, hz - 54, 6, 54); fill(g, G[3], m + 14, hz - 28, 2, 3);
    g.save(); g.beginPath(); g.rect(0, hz, 180, v.bot - hz); g.clip(); g.translate(0, hz); g.scale(1, -1); g.drawImage(l.cv, x, K.TOP, l.w / 2, l.h / 2); g.drawImage(i.cv, half(i.ox / 2 - v.cx * 0.6) + v.sway, -92 + i.oy / 2, i.w / 2, i.h / 2); g.restore();
    if (v.bot - hz > 104) K.audience(g, 5, v.cx, hz + 116);
    fill(g, B[5], 0, hz, 180, 1);
  }
  R.Art.more10 = function (g, i, v) { (i === 1 ? ceiling : i === 2 ? hall : i === 3 ? house : floor)(g, v); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
