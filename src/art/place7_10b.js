// SHOW ME MY RIVAL - DECEITFUL, its second, third and fourth place (place7_10.js has the first, and the two who live in the floor). The hall lies:
//   1 THE CEILING  it has turned over, and the two fight on what was above them. It is night up here; the chandelier stands on its stem like a tree,
//                  and overhead, on the floor, the guests sit and look up, which is down. Under the feet the day goes on, the right way up.
//   2 THE DOORS    the door was a door into the same hall, at another hour, and that one's door too. In the second of them two small people fight your
//                  fight, and they are one blow ahead of you. The one in the floor moves first here.
//   3 THE FLOOR    nobody has a room any more but the ones below: they have the light, the guests and the colours. Up here one door stands in the dark.
(function (R) {
  'use strict';
  var M = Math, Z = R.Art.paint7, Q = R.Pal.R7, hex = R.Pal.hex, K = R.Art.kit10, WAY = R.Art.way7, half = Z.half, box = K.box;
  var N = Q.night, S = Q.steel, B = Q.bone, G = Q.gold, V = Q.violet, DOORS = null, TWO = null;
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
  };

  function ceiling(g, v) {
    var A = v.A, up = A.room[2], x = half(up.ox / 2 - v.cx * K.PX), hz = v.hz, i = A.lamp[3], y = hz + K.TOP;
    fill(g, K.NIGHT.hi, 0, 0, 180, hz); g.save(); g.translate(0, y); g.scale(1, -1); g.drawImage(up.cv, x, K.TOP, up.w / 2, up.h / 2); g.restore();
    fill(g, N[0], 0, y - 5, 180, 5); fill(g, S[1], 0, y - 1, 180, 1); fill(g, N[1], 0, 0, 180, M.max(0, y - 5));      // the floor of it, over their heads: polished, and with a door that hangs
    g.save(); g.translate(0, y); g.scale(1, -1); K.audience(g, 5, v.cx, -24); g.restore();
    g.save(); g.translate(0, hz); g.scale(1, -1); g.drawImage(i.cv, half(i.ox / 2 - v.cx * 0.6) + v.sway, 40 + i.oy / 2 - 12, i.w / 2, i.h / 2); g.restore();
    fill(g, K.DAY.hi, 0, hz, 180, v.bot - hz); g.drawImage(A.day.cv, x, hz, A.day.w / 2, A.day.h / 2);
    fill(g, G[3], 0, hz, 180, 1);
  }
  function hall(g, v) {
    var l = DOORS[0], x = half(l.ox / 2 - v.cx * K.PX), hz = v.hz, d = v.n, s = 1 + (1 - WAY.u) * 1.1;
    fill(g, V[2], 0, 0, 180, hz); g.save(); g.beginPath(); g.rect(0, 0, 180, hz); g.clip(); if (s > 1) { g.translate(90, hz - 30); g.scale(s, s); g.translate(-90, 30 - hz); }
    g.drawImage(l.cv, x, hz + l.oy / 2, l.w / 2, l.h / 2); if (TWO[d]) g.drawImage(TWO[d], half(90 - v.cx * K.PX) - 32, hz - 16 - 26); g.restore();
    l = DOORS[1]; g.save(); g.beginPath(); g.rect(0, hz, 180, v.bot - hz); g.clip(); g.translate(0, hz); g.scale(1, -1); g.drawImage(l.cv, x, l.oy / 2, l.w / 2, l.h / 2); g.restore(); fill(g, N[0], 0, hz, 180, 1);
  }
  function floor(g, v) {
    var A = v.A, l = A.day, x = half(l.ox / 2 - v.cx * K.PX), hz = v.hz, i = A.lamp[3], m = half(90 - v.cx * K.PX), sink = M.round((1 - WAY.u) * 130);
    fill(g, N[0], 0, 0, 180, hz);
    if (sink < 130 && sink) { g.save(); g.beginPath(); g.rect(0, 0, 180, hz); g.clip(); g.drawImage(l.cv, x, hz + K.TOP + 130 - sink, l.w / 2, l.h / 2); g.restore(); }
    // a door, and light in it. Behind it is what is round it
    fill(g, G[1], m - 19, hz - 58, 38, 58); fill(g, G[3], m - 18, hz - 57, 36, 57); fill(g, N[0], m - 15, hz - 54, 30, 54); fill(g, V[1], m - 13, hz - 52, 26, 52); fill(g, B[4], m + 9, hz - 52, 4, 52); fill(g, B[3], m + 13, hz - 54, 6, 54); fill(g, G[3], m + 14, hz - 28, 2, 3);
    g.save(); g.beginPath(); g.rect(0, hz, 180, v.bot - hz); g.clip(); g.translate(0, hz); g.scale(1, -1); g.drawImage(l.cv, x, K.TOP, l.w / 2, l.h / 2); g.drawImage(i.cv, half(i.ox / 2 - v.cx * 0.6) + v.sway, -92 + i.oy / 2, i.w / 2, i.h / 2); g.restore();
    if (v.bot - hz > 104) K.audience(g, 5, v.cx, hz + 116);
    fill(g, B[5], 0, hz, 180, 1);
  }
  R.Art.more10 = function (g, i, v) { (i === 1 ? ceiling : i === 2 ? hall : floor)(g, v); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
