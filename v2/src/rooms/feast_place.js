// SHOW ME MY RIVAL 2.0 - the Feast, the place. A black hall and one white band straight across it: a table, and you walk on it. Look: v2/LOOK.md, v2/ROOM_LOOKS.md
// Files: feast_place.js (the place, what lies on it, R.FeastKit), feast_body.js (his two bodies, his clips), feast_enter.js (how he comes, how he sits). They load by the alphabet: use K only inside moves.
// The table is the floor: x 2 .. 358, from 9 rows behind your feet to 9 before them; then the cloth hangs. His chair goes where he goes, rocks with him, and falls once (K.chairDown): then he is small ('feast2') and the
// chairs along the wall go over with it (o.dom, o.domX). Before each dish a runner hangs over the edge: red his, brown yours. Six far lamps go out as he loses (o.dim 0 .. 2).
// S.o: dish { S, G, F: null | 'p' | 'r' }, third (the dish that ends the fight, until K.serve), chair 'up' | 'down', bare [[x0, x1]], pulled, ruck { x, h }, ware, lids, tip, tipX, chand, run (length of the runners), plain (no runners)
// R.FeastKit = K, the stage S comes first. Everything runs on by itself:
//   dishes   take(S, kind, who, sec, h)  lid(S, kind) -> { x, y, a, z, held }  dish(S, kind)  hold(S, kind, body, dx | 'hand', dy, ang)  throwLid(S, kind, x, y, sec, h, spin)  home(S, kind, sec)  serve(S) the third dish, a coroutine
//   things   hop(S, x, r, v)  smash(S, x, r)  sweep(S, x0, x1, vx, vy)  fling(S, thing, x, y, vx, vy)  hang(S, sec) all in the air stands still
//   cloth    tear(S, x, w)  ruck(S, x, h, sec)  pull(S, dx, sec)      light  snuff(S, x, r)  light(S, x, r)  chandelier(S, x, sec)
//   table    tip(S, deg, sec, x), + the right end goes down      chair  lean(S, deg, sec) + back  chairDown(S, fx)  small(S)      hands  knife(V), fork(V) -> { x, y, tx, ty, a }
// turn below: a heavy blow's dish goes to its winner, the cloth tears and lights go out as health goes, the chandelier comes down once.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.place) return;
  var M = Math, F = R.Fort, G = R.Grit, ST = G.stain, Q = G.kit, K = R.FeastKit = R.FeastKit || {}, RAD = M.PI / 180, PI2 = M.PI / 2, X0 = 2, X1 = 358, KIND = ['S', 'G', 'F'], h = G.h;
  function rnd(a, b) { return a + M.random() * (b - a); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sfx(n, p, v) { F.H.sfx(n, p, v); }

  // ================================================================ sheets
  // small things are set by hand: a number is a tone, a dot is nothing
  var ART = {
    plate: ['.00000000000.', '0566666666540', '.04555555430.', '...0000000...'],
    pile: ['.00000000000.', '0566666666540', '.00000000000.', '0566666665430', '.00000000000.', '0466666665430', '.03444444330.', '...0000000...'],
    cup: ['0000000', '0650040', '0650040', '0560040', '.05000.', '..060..', '..040..', '..040..', '.05630.', '0000000'],
    bottle: ['.000.', '.050.', '.050.', '.040.', '.050.', '00500', '05000', '06000', '06030', '06000', '05020', '05000', '06030', '05000', '00000'],
    candle: ['.000.', '.650.', '.650.', '.640.', '.540.', '.640.', '04530', '00000'],
    sticks: ['.00...000...00.', '.65...650...65.', '.65...650...65.', '.65...640...65.', '.00...640...00.', '.03...000...30.', '.00...040...00.', '..00..040..00..', '...0000400000..', '.....00300.....', '......040......', '......040......', '......030......', '.....04330.....', '....0444330....', '...000000000...'],
    loaf: ['...0000000....', '.00454354400..', '04535543543300', '05434344343230', '.000000000000.'],
    bowl: ['0000000000000', '0466654333320', '.04554333220.', '..044333220..', '...0000000...', '....04330....', '...0000000...'],
    shard: ['0650.', '.0450', '..00.'], glass: ['.0..', '0650', '.040', '..0.'], half: ['.00000..', '0566540.', '.045540.', '...0000.'], stump: ['.00.', '.650', '0540', '0000']
  };
  function sprite(rows) {
    var H = rows.length, W = rows.reduce(function (a, r) { return M.max(a, r.length); }, 0), S = M.max(W, H) + 1;
    function at(x, y) { var c = rows[y] && rows[y][x]; return c === undefined || c === '.' ? -1 : +c; }
    return [0, 1, 2, 3].map(function (q) {  // four ways up, so that a thing in the air turns without a blurred pixel. It stands on the last row
      var w = q & 1 ? H : W, hh = q & 1 ? W : H, z = Q.sheets(w, hh, function (x, y, v) {
        var c = q === 0 ? at(x, y) : q === 1 ? at(y, H - 1 - x) : q === 2 ? at(W - 1 - x, H - 1 - y) : at(W - 1 - y, x); if (c < 0) return -1;
        if (c === 0 && (x === 0 || y === 0 || x === w - 1) && h(x + q * 9, y, v + 70) < 0.24) return -1; return c >= 3 && h(x, y, v + 80) < 0.12 ? c - 1 : c; });
      z.w = w; z.h = hh; return z;
    });
  }
  // one empty chair, only its back is seen. x from its middle, y up from the edge of the table
  function backOf(x, y, k, H, w, f) {
    var a = M.abs(x), top = k === 0 ? H - a * a * 0.05 * 14 / w : k === 1 ? H - a * 0.9 : k === 2 ? H - (a < 4 ? 0 : 7) + (a > w - 4 ? 6 : 0) : H - 4 + M.cos(x * 0.55) * 4;
    if (a > w + (f - 0.5) * 2.2 || y > top + (f - 0.5) * 3) return -1;
    if (a > w - 3.4 || y > top - 4) return a > w - 1.3 && f > 0.62 || y > top - 1.2 && f > 0.4 ? 4 : 0;
    if (y < H * 0.42 && y > H * 0.36 || k === 3 && y < H * 0.72 && y > H * 0.66) return 0;
    if (k === 0) return M.abs(M.abs(x) - w * 0.32) < 1.4 ? 0 : -1; if (k === 1) return a < 1.8 || M.abs(y - H * 0.66 - x * 0.7) < 1.3 || M.abs(y - H * 0.66 + x * 0.7) < 1.3 ? 0 : -1; if (k === 2) return f > 0.14 ? 0 : 2; return (x + 40) % 6 < 2.6 ? 0 : -1;
  }
  // ---------------------------------------------------------------- his chair. x ahead of its middle, y up from the table. Twice as high as a man
  function chairAt(x, y, v) {
    var f = Q.fl(x * 1 + v * 23 + 60, y + 40), s = Q.st(M.round(x) * 2 + v * 11 + 90, M.round(y) + v * 7), c, u, a, top, n;
    if (y < 0 || y > 126) return -1;
    if (y < 33) {  // four legs, turned like bones, on claws
      if (y >= 27) { if (x < -27 || x > 20) return -1; return y > 31.4 ? (f > 0.3 ? 4 : 0) : x < -25 && f > 0.5 ? 3 : 0; }
      if (y > 22 && x > -25 && x < 19 && M.abs(((x + 60) % 9) - 4.5) > 27 - y - 1) return 0;
      if (y > 9 && y < 12 && x > -22 && x < 17) return f > 0.8 ? 3 : 0;
      n = 1.9 + (y < 4 ? (4 - y) * 0.9 : 0) + (M.abs(y - 17) < 2 ? 1.3 : 0) + (y > 21 ? 1 : 0);
      a = M.min(M.abs(x + 23 + (y < 5 ? 1 : 0)), M.abs(x - 16 - (y < 5 ? 1.4 : 0))); if (a < n + (f - 0.5)) return a > n - 1.2 && s > 0.62 ? 4 : 0;
      a = M.min(M.abs(x + 13), M.abs(x - 7)); return y > 4 && a < n - 0.7 ? 0 : -1;
    }
    if (x > -4 && x < 21 && y > 47 - (x > 15 ? (x - 15) * 0.7 : 0) && y < 51 - (x > 15 ? (x - 15) * 0.7 : 0)) return y > 49.4 && f > 0.3 ? 4 : 0;  // the arm of it
    if (x > 13 && x < 16.4 && y < 49) return s > 0.8 ? 3 : 0;
    c = -11 - (y - 33) * 0.075; u = x - c; a = M.abs(u);
    if (a < 1.8 + (y < 116 ? 1 : 0) - (y > 118 ? (y - 118) * 0.25 : 0) && y > 104) return a > 1.2 && f > 0.55 ? 4 : 0;  // three spikes
    if (M.abs(a - 18.5) < 2.4 - (y > 106 ? (y - 106) * 0.3 : 0) && y > 90 && y < 114) return f > 0.7 ? 4 : 0;
    top = 108 - a * a * 0.028 - (a > 9 ? 3 : 0); if (a > 20 + (f - 0.5) * 1.6 || y > top + (f - 0.5) * 2) return -1;
    if (a > 16.4 || y > top - 4) return a > 18.9 && f > 0.42 || y > top - 1.3 && f > 0.3 ? 4 : s > 0.9 ? 2 : 0;
    if (y > 88 && u * u + (y - 95) * (y - 95) < 26) return u * u + (y - 95) * (y - 95) < 10 ? 0 : 5;  // a ring of bone at its head
    if (M.abs(u + 5.6) < 1 || M.abs(u - 5.6) < 1 || M.abs(y - 84) < 1.4) return 0;
    if (y < 46 && f < 0.3) return 0; return s > 0.72 ? 4 : s > 0.3 ? 3 : s > 0.14 ? 2 : 0;  // worn cloth: grey, so that he is black before it
  }
  var CW = 260, CH = 150, CX = 130, chairs = {};
  function pivot(a, x, y, o) { var px = a > 0 ? -23 : 17, c = M.cos(a * RAD), s = M.sin(a * RAD), dx = x - px; o[0] = px + dx * c - y * s; o[1] = dx * s + y * c; return o; }  // a: + back
  K.pivot = pivot;
  function chairSheet(a, dir, v) {
    var k = a + ':' + dir, q = chairs[k] || (chairs[k] = []); if (q[v]) return q[v];
    var px = a > 0 ? -23 : 17, c = M.cos(a * RAD), s = M.sin(a * RAD);
    return (q[v] = Q.sheet(CW, CH, function (X, Y) { var x = (X + 0.5 - CX) * dir - px, y = CH - 6 - Y - 0.5; return chairAt(px + x * c + y * s, -x * s + y * c, v); }));
  }
  // ---------------------------------------------------------------- silver
  var SIGN = { S: ['......00', '.....000', '....000.', '0..000..', '00000...', '.000....', '00.00...', '0....0..'], G: ['00000000', '0..00..0', '0..00..0', '0..00..0', '.0.00.0.', '.000000.', '..0000..', '...00...'], F: ['..0000..', '.000....', '000.....', '000.....', '000....0', '.000..00', '.000000.', '...000..'] };
  function sign(k, x, y) { var r = SIGN[k][7 - M.floor(y + 4)], c = r && r[M.floor(x + 4)]; return c === '0'; }  // his three blows, as on the cards, in black
  function domeAt(k, x, y, v) {
    var f = Q.fl(x + 50 + v * 13, y + 20 + v * 7), r, a = M.abs(x); y *= 0.86; r = x * x / 104 + y * y / 122;
    if (y > 10 && y < 14.6) return a < (y > 12 ? 2 : 1.2) ? (x < 0 ? 6 : 0) : a < 3 && y > 11 ? 0 : -1;
    if (y < 0 || y > 11) return -1; if (y < 2) return a > 11.6 ? -1 : a > 10.6 || y < 0.9 ? 0 : x < 4 ? 6 : 4;
    if (r > 1) return -1; if (r > 0.84) return f < 0.1 ? 4 : 0; if (y < 3) return 0;
    if (sign(k, x + 0.4, (y - 5.9) / 0.86)) return 0; if (x > 6 + f) return 3; return x < -7 ? 4 : 6;
  }
  function foodAt(k, x, y) {  // the plate, and on it a joint, a crown, a fish: three black shapes that nobody confuses
    var a = M.abs(x); if (y < 2.6) return a > 12 - (y < 1 ? 3 : 0) ? -1 : a > 11 || y < 0.8 ? 0 : 6;
    if (k === 'S') { if (x > 4 && x < 10.4 && M.abs(y - 4.4 - (x - 4) * 0.7) < 1.4) return y > 4.6 + (x - 4) * 0.7 ? 6 : 0; if ((x - 10.4) * (x - 10.4) + (y - 9.4) * (y - 9.4) < 4) return 5; return (x + 2) * (x + 2) / 52 + (y - 5.4) * (y - 5.4) / 20 < 1 ? (y > 7.4 && x < 0 ? 4 : (x + y) % 5 < 1 ? 2 : 0) : -1; }
    if (k === 'G') { if (a > 8 || y > 8 + ((x + 40) % 4 < 2 ? 2.4 : 0)) return -1; return y > 7.4 ? (x < 2 ? 5 : 0) : (x + 40) % 4 < 1 ? 3 : 0; }
    if (x > 6) return M.abs(y - 5) < (x - 6) * 1.1 + 0.6 && x < 10.6 ? 0 : -1; return (x + 2) * (x + 2) / 66 + (y - 5) * (y - 5) / 9 < 1 ? (M.abs(x + 7) < 0.8 && M.abs(y - 5.6) < 0.8 ? 6 : y > 6 ? ((x + 30) % 3 < 1.4 ? 4 : 0) : 0) : -1;
  }
  var lidS = {};
  function lidSheet(k, a, v) {  // turned about the middle of the dome
    var n = k + a, q = lidS[n] || (lidS[n] = []); if (q[v]) return q[v]; var c = M.cos(a * RAD), s = M.sin(a * RAD);
    return (q[v] = Q.sheet(36, 36, function (X, Y) { var x = X - 17.5, y = 17.5 - Y; return domeAt(k, x * c + y * s, -x * s + y * c + 6, v); }));
  }

  // ================================================================ the place
  function haze(v, n) {  // what the cloth throws back at the wall. n 0 every candle burns, 2 only the cloth is left
    var up = [196, 164, 136][n]; return Q.sheet(360, 270, function (X, Y) {
      var y = 270 - Y, x = X, s = Q.st(M.round(x * 0.4) + v * 17, M.round(Y * 1.3) + v * 29), f = Q.fl(x + v * 40, Y), a, i, u, d = 1 - (y + (Q.big(x, 3, 40) - 0.5) * 30) / up, t;
      if (y > 206 && y < 222) return y < 208 ? (f > 0.4 ? 2 : 0) : s > 0.86 ? 1 : 0;  // a rafter, and the braces that end in the dark
      u = Q.md(x, 120) - 60; if (y >= 222 && M.abs(M.abs(u) - (y - 214)) < 5) return s > 0.8 ? 2 : 0;
      if (M.abs(u) < 7 + f * 2 && y > 58) return M.abs(u) > 6 && f > 0.6 && d > -0.3 ? 2 : 0;  // the posts that carry it
      i = M.floor(x / 24); a = M.abs(Q.md(x, 24) - 12); if (y < 40 - (i % 3) * 3 - a * a * 0.12 + f * 2 && a < 8) return a > 5.6 || y > 33 - (i % 3) * 3 || a < 1.3 ? (s > 0.94 ? 2 : 1) : 2;  // the other row, far off
      if (d <= 0) return s > 0.985 ? 1 : 0;
      t = d > 0.8 ? (s > 0.6 ? 5 : s > 0.14 ? 4 : 3) : d > 0.66 ? (s > 0.74 ? 5 : s > 0.34 ? 4 : 3) : d > 0.48 ? (s > 0.8 ? 4 : s > 0.3 ? 3 : 2) : d > 0.24 ? (s > 0.8 ? 3 : s > 0.3 ? 2 : 1) : s > 0.8 ? 2 : s > 0.4 ? 1 : 0; return t;
    });
  }
  var tipped = {};
  function backChair(i, a, v) {  // chair i of the row, a degrees over to the right; its foot in the middle of the sheet
    var n = i + ':' + a, q = tipped[n] || (tipped[n] = []), c = M.cos(a * RAD), s = M.sin(a * RAD); if (a % 90) v = 0;
    return q[v] || (q[v] = Q.sheet(172, 88, function (X, Y) { var x = X - 86 - (a ? 13 : 0), y = (88 - Y) * (a === 90 ? 1.7 : 1), u = x * c - y * s, w = x * s + y * c; if (a) u += 13; return w < 0 ? -1 : backOf(u - (i === 2 ? w * 0.12 : 0), w, i, 62 + [6, -4, 10, 0][i], 13 + (i & 1) * 2, Q.fl(M.round(u) + 90 + v * 19, M.round(w) + v * 5)); }));
  }
  // chair n of the row, counted along the hall: how far it lies over, 0 .. 1. They go down one after the other, away from his; in the gold they get up again (o.glow)
  K.fallen = function (o, n, x) { var j = n - ((o.domX || 0) * 0.86 + 6) / 52, u = o.dom ? cl(o.dom * 9 - M.abs(j), 0, 1) : 0; if (o.glow) u = M.min(u, 1 - cl((o.glow * 130 - M.abs(x - 90) + 30) / 34, 0, 1)); return u * u * (j < 0 ? -1 : 1); };
  function rowFront(v) { return Q.sheet(188, 130, function (X, Y) { var i = M.floor(X / 94), x = Q.md(X, 94) - 47, y = 130 - Y; return backOf(x, y, 1 + i * 2, 112 + i * 9, 21, Q.fl(X + v * 9, Y)); }); }
  var DEEP = 58;  // how far the cloth hangs
  function cloth(v) {
    return Q.sheet(360, 18 + DEEP, function (X, Y) {
      var s = Q.st(M.round(X * 0.5) + v * 31, Y * 4 + v * 13), f = Q.fl(X + v * 9, Y + v * 5), y = Y - 18, u, n, i, d, w;
      if (Y < 1) return f > 0.36 ? 4 : 0; if (Y < 17) return s > 0.93 ? 4 : s > 0.8 ? 5 : 6; if (Y < 18) return f > 0.3 ? 3 : 5;  // the top: nearly white, a few dry strokes along it
      i = M.floor(X / 60); w = Q.md(X, 60) / 60; d = 7 + 19 * 4 * w * (1 - w);  // it is caught up every sixty units, and hangs in a bow between
      if (y > DEEP - 5 - 6 * M.abs(M.sin(X * 0.105)) - f * 4) return -1;
      u = X + (Q.big(X, 1, 22) - 0.5) * y * 0.36; n = Q.big(u, 3, 4.6) * 0.72 + f * 0.28;
      if (M.abs(y - d) < 1.2 + f && w > 0.05 && w < 0.95) return f > 0.25 ? 2 : 4; if (y < d) return M.abs(y - d * 0.55) < 0.9 && f > 0.4 ? 4 : n > 0.72 ? 4 : s > 0.8 ? 5 : 6;
      if (M.abs(w - 0.5) > 0.47) return y % 7 < 5 ? 3 : 2; if (y > DEEP - 15 && y < DEEP - 13) return f > 0.3 ? 3 : 5;
      return n > 0.7 ? (y > 22 ? 1 : 2) : n > 0.6 ? 3 : n > 0.52 ? 4 : y > 40 ? (n < 0.3 ? 5 : 4) : 5;
    });
  }
  function wood(v) { return Q.sheet(360, 18 + DEEP, function (X, Y) { var s = Q.st(M.round(X * 0.4) + v * 5, Y * 6 + v), f = Q.fl(X, Y + v * 9); if (Y < 1) return f > 0.5 ? 4 : 0; if (Y < 18) return Y === 6 || Y === 12 ? 0 : s > 0.86 ? 3 : s > 0.5 ? 2 : 1; if (Y < 25) return Y < 20 ? (f > 0.3 ? 4 : 0) : s > 0.8 ? 2 : 0; return -1; }); }
  // the torn edge of the cloth: 10 wide, cloth on the left of it
  function edge(v) { return Q.sheet(12, 18 + DEEP, function (x, Y) { var w = 5 + (Q.big(3 + v, Y, 6) - 0.5) * 9 + (Q.fl(x + v * 9, Y) - 0.5) * 3 + (Y > 18 ? (Y - 18) * 0.05 : 0); if (x > w || Y > DEEP + 8) return -1; return x > w - 1.6 ? (Q.fl(x, Y) > 0.4 ? 0 : 3) : Y < 17 ? 6 : (Y * 3 + x) % 11 < 3 ? 3 : 5; }); }
  function under(v) { return Q.sheet(300, 150, function (X, Y) { var s = Q.st(M.round(X * 0.6) + v * 31, Y * 5 + v * 13), f = Q.fl(X + v * 9, Y), l = Q.md(X, 150); if (Y < 74 && (l > 66 && l < 74 + (Y > 60 ? 4 : 0))) return l > 72 && f > 0.4 ? 2 : 0; return Y > 66 && Y < 100 ? (s > 0.84 ? (Y < 80 ? 3 : 2) : 0) : s > 0.97 ? 1 : 0; }); }
  function heap(v) { return Q.sheet(64, 30, function (X, Y) { var x = X - 32, y = 30 - Y, f = Q.fl(X + v * 9, Y), t = 27 * M.exp(-x * x / 230) + (Q.big(X, 5, 6) - 0.5) * 8, d; if (y > t || M.abs(x) > 29) return -1; if (y > t - 1.6) return f > 0.12 ? 0 : 5; d = M.sin(x * 0.5 + M.sin(y * 0.3) * 1.4 + (x > 0 ? y * 0.12 : -y * 0.12)); return d < -0.62 ? (f > 0.3 ? 0 : 2) : d < -0.25 ? (f > 0.5 ? 3 : 4) : x > 8 && f > 0.5 ? 5 : 6; }); }
  function wheel(v, down) {  // an iron wheel with candles, seen from a little below
    return Q.sheet(78, 26, function (X, Y) { var x = X - 39, y = 13 - Y, f = Q.fl(X + v * 9, Y), r = M.sqrt(x * x / 1300 + y * y / 26), i; for (i = -2; i < 3; i++) if (M.abs(x - i * 15) < 2.6 && y > (i & 1 ? 1 : 3) && y < 13 - (i & 1) * 2) return down && f > 0.5 ? -1 : M.abs(x - i * 15) > 1.6 ? 0 : x - i * 15 > 0.6 ? 4 : 6; if (r < 1.12 && r > 0.8) return y < 0 && f > 0.24 ? (r < 1 ? 5 : 3) : 0; if (M.abs(y - 1) < 1.2 && M.abs(x) < 35) return 0; return M.abs(x) < 4 && y < 5 && y > -7 ? 0 : -1; });
  }
  function wreck(v) {  // the same wheel on the table: it stands half up on its rim, one side bent, its chain over it
    return Q.sheet(84, 46, function (X, Y) { var x = X - 40, y = 24 - Y, c = 0.95, s = 0.31, u = x * c + y * s, w = -x * s + y * c, f = Q.fl(X + v * 9, Y), b = (Q.big(X, 3, 9) - 0.5) * 0.3, r = M.sqrt(u * u / 1200 + w * w / 105) + b, i;
      if (Y > 43) return -1; if (r < 1.14 && r > 0.86) return w > 0 && r > 1.05 && f > 0.25 ? (f > 0.7 ? 5 : 3) : 0; if (r < 1 && (M.abs(w - u * 0.12) < 1.3 || M.abs(u - w * 1.6) < 1.5)) return f > 0.8 ? 3 : 0; if (r < 1 && u * u + w * w < 26) return 0;
      i = 20 + M.sin(X * 0.2) * 5; if (X > 44 && M.abs(Y - 40 + (X < 60 ? (60 - X) * 0.9 : 0)) < 1.4) return (X & 3) < 3 ? 0 : 3;
      for (i = -1; i < 3; i++) if (M.abs(u - i * 15) < 1.7 && w > 6 + i && w < 13 + i && r > 0.7) return f > 0.86 ? 0 : 5; return -1; });
  }
  function fall(g, sh, p, x, y, w, hh) { g.drawImage(sh.get(p.hue), M.round(x), M.round(y), w, hh); }

  var place = G.place({
    id: 'feast', bounds: [0, 360], flakes: 20, wind: 0,
    build: function () {
      var q = { haze: [0, 1, 2].map(function (n) { return [0, 1, 2].map(function (v) { return haze(v, n); }); }), glow: [0, 1, 2].map(pool), front: [0, 1, 2].map(rowFront), cloth: [0, 1, 2].map(cloth), wood: [0, 1, 2].map(wood), edge: [0, 1, 2].map(edge), under: [0, 1, 2].map(under), heap: [0, 1, 2].map(heap), wheel: [0, 1, 2].map(function (v) { return wheel(v, false); }), wheelD: [0, 1, 2].map(function (v) { return wreck(v); }), art: {}, food: {} }, k;
      for (k in ART) q.art[k] = sprite(ART[k]); KIND.forEach(function (k) { q.food[k] = Q.sheets(28, 14, function (x, y, v) { return foodAt(k, x - 13.5, 13.5 - y, v); }); }); return q;
    },
    back: function (p) {
      var g = p.g, o = p.o, n = o.dim || 0, x, i, a; Q.fill(g, p.m[0], 0, 0, 180, p.fy + 200);
      for (x = -Q.md(p.cx * 0.3, 360); x < 180; x += 360) fall(g, p.q.haze[n][p.v], p, x, p.fy - 276, 360, 270);
      far(p);
      for (x = -Q.md(p.cx * 0.86 + 20, 52) - 26; x < 232; x += 52) { i = M.round((x + p.cx * 0.86 - 6) / 52); a = K.fallen(o, i, x); g.save(); g.translate(M.round(x), 0); if (a < 0) g.scale(-1, 1); fall(g, backChair(Q.md(i, 4), M.round(M.abs(a) * 6) * 15, p.v), p, -86, p.fy - 94, 172, 88); g.restore(); }
      if (o.chand && o.chand.y < -44) lamp(p);
    },
    floor: function (p) { table(p); runners(p); things(p, 0); chair(p); lids(p, 0); ruck(p); if (p.o.chand && p.o.chand.y >= -44) lamp(p); },
    front: function (p) { things(p, 1); lids(p, 1); },
    rush: function (p) { return [p.m[0], p.m[0], p.m[1], p.m[3], p.m[5], p.m[6]]; }
  });
  // the hall goes on: six small lamps, far off and high up, each with a piece of wall that it can reach. They go out as he loses (o.dim)
  function pool(v) { return Q.sheet(96, 74, function (X, Y) { var x = X - 48, y = Y - 30, s = Q.st(M.round(X * 0.5) + v * 17, M.round(Y * 1.2) + v * 29), d = 1 - M.sqrt(x * x / 2100 + y * y / (y < 0 ? 800 : 1700)) - (Q.fl(X + v * 9, Y) - 0.5) * 0.24; return d < 0 ? -1 : d > 0.6 ? (s > 0.5 ? 4 : 3) : d > 0.34 ? (s > 0.6 ? 3 : 2) : s > 0.5 ? 2 : s > 0.3 ? 1 : -1; }); }
  function far(p) {
    var g = p.g, i, j, x, y, lit; for (i = 0; i < 6; i++) {
      x = M.round(i * 71 + 34 - p.cx * 0.42 + M.sin(p.t * 0.5 + i * 2) * 1.5); y = p.fy - [150, 196, 168, 204, 156, 188][i]; if (x < -50 || x > 230) continue; lit = [2, 0, 1, 2, 0, 1][i] >= (p.o.dim || 0);
      if (lit) fall(g, p.q.glow[p.v], p, x - 48, y - 34, 96, 74); Q.fill(g, p.m[0], x, y - 150, 1, 150); Q.fill(g, p.m[0], x - 12, y, 25, 2); Q.fill(g, p.m[0], x - 8, y + 2, 17, 2); Q.fill(g, p.m[lit ? 5 : 2], x - 9, y, 7, 1);
      for (j = -1; j < 2; j++) { Q.fill(g, p.m[lit ? 6 : 2], x + j * 8, y - 4, 2, 4); if (lit) Q.flame(g, x + 1 + j * 8, y - 5, i * 3 + j, p.t, p.wind); }
    }
  }
  function slope(o, x) { return o.tip ? (cl(x, X0, X1) - o.tipX) * M.tan(o.tip * RAD) : 0; }  // rows down at x
  K.slope = slope;
  function flame(g, x, y, i, t, w) { var n = M.floor(t * 12 + i * 5), H = 9 + h(n, i, 3) * 5, q, b, m = G.stain.HUES[2]; for (q = 0; q < H; q++) { b = q < 2 ? 1 : q < H * 0.45 ? 2 : q < H * 0.75 ? 1 : 0; Q.fill(g, m[q < H * 0.55 ? 5 : 4], x - b + w * q * 0.5, y - q, b * 2 + 1, 1); if (q < H * 0.55 && b) Q.fill(g, m[6], x - b + 1 + w * q * 0.5, y - q, b * 2 - 1, 1); } }
  function lamp(p) {  // the chandelier
    var c = p.o.chand, g = p.g, x, y, i; if (!c) return; x = M.round(c.x - p.cx + M.sin(p.t * 0.9) * (c.down ? 0 : 2)); y = M.round(p.fy + c.y); if (x < -50 || x > 230) return;
    if (!c.down) { for (i = 0; i < 60; i += 3) Q.fill(g, i % 6 ? p.m[2] : p.m[0], x - 1, y - 16 - i * 2, 2, 4); Q.fill(g, p.m[2], x, y - 14, 1, 12); for (i = 0; i < 12; i++) { Q.fill(g, p.m[0], x - i * 2.6, y - 13 + i, 2, 1); Q.fill(g, p.m[0], x + i * 2.6, y - 13 + i, 2, 1); } }
    if (c.down) fall(g, p.q.wheelD[p.v], p, x - 40, p.fy - 41 + slope(p.o, c.x), 84, 46); else fall(g, p.q.wheel[p.v], p, x - 39, y - 13, 78, 26);
    if (c.lit) for (i = -2; i < 3; i++) flame(g, x + i * 15, y - 13 + (i & 1) * 2, i + 20, p.t, p.wind + (c.v || 0) * 0.004);
  }
  function table(p) {
    var g = p.g, o = p.o, q = p.q, y = p.fy - 9, a = -p.cx, cut = [], i, b, x, H = 18 + DEEP, n, w, dy, e, z = p.v, sh = o.pulled || 0, L = X0 - p.cx, Rr = X1 - p.cx;
    Q.fill(g, p.m[0], 0, p.fy + 9 + (o.tip ? 30 : 0), 180, 240); for (x = -Q.md(p.cx, 300); x < 180; x += 300) fall(g, q.under[z], p, x, p.fy + 28, 300, 150);
    // strips: the whole band at once, or thin ones when it is tipped
    n = o.tip ? 6 : 360; for (x = X0; x < X1; x += n) { w = M.min(n, X1 - x); if (x + w - p.cx < 0 || x - p.cx > 180) continue; dy = M.round(slope(o, x + w / 2)); g.drawImage(q.wood[z].get(p.hue), x, 0, w, H, x - p.cx, y + dy, w, H); }
    b = (o.bare || []).slice().sort(function (s, t) { return s[0] - t[0]; }); e = M.max(X0, X0 + sh); w = M.min(X1, X1 + sh);
    for (i = 0; i < b.length; i++) { if (b[i][0] > e + 2) cut.push([e, M.min(b[i][0], w)]); e = M.max(e, b[i][1]); } if (e < w) cut.push([e, w]);
    for (i = 0; i < cut.length; i++) {
      for (x = cut[i][0]; x < cut[i][1]; x += n) { w = M.min(n, cut[i][1] - x); if (x + w - p.cx < 0 || x - p.cx > 180) continue; dy = M.round(slope(o, x + w / 2)); e = Q.md(M.round(x - sh), 360); b = M.min(w, 360 - e); g.drawImage(q.cloth[z].get(p.hue), e, 0, b, H, M.round(x) - p.cx, y + dy, b, H); if (b < w) g.drawImage(q.cloth[z].get(p.hue), 0, 0, w - b, H, M.round(x) - p.cx + b, y + dy, w - b, H); }
      if (cut[i][1] < X1 - 1) g.drawImage(q.edge[z].get(p.hue), M.round(cut[i][1]) - p.cx - 1, y + M.round(slope(o, cut[i][1])));
      if (cut[i][0] > X0 + 1) { g.save(); g.scale(-1, 1); g.drawImage(q.edge[z].get(p.hue), -(M.round(cut[i][0]) - p.cx + 1), y + M.round(slope(o, cut[i][0]))); g.restore(); }
    }
    if (L > 0) Q.fill(g, p.m[0], 0, y, L, H); if (Rr < 180) Q.fill(g, p.m[0], Rr, y, 180 - Rr, H);
    for (x = -Q.md(p.cx * 1.35 + 30, 188); x < 180; x += 188) fall(g, q.front[z], p, x, p.fy + 26, 188, 130);
  }
  // over the edge of the table before each dish hangs a runner with its sign: red is his, brown is yours, only sewn into the cloth: nobody's yet
  function runners(p) {
    var g = p.g, o = p.o, R7 = Q.P, i, k, q, c, x, y, j, a, H, gone = p.hue && G.stain.k > 0.6; if (!o.lids || o.plain) return;
    for (i = 0; i < 3; i++) {
      k = KIND[i]; q = o.lids[k]; x = M.round(q.x - p.cx) - 7; if (x < -16 || x > 180) continue; y = p.fy + 8 + M.round(slope(o, q.x)); c = q.on === 'r' ? R7.cloth : R7.wood; H = q.on ? M.round(34 + 12 * (o.run || 0)) : 24;
      if (!q.on) { Q.fill(g, p.m[5], x - 1, y + 3, 17, 21); for (j = 0; j < 17; j += 3) { Q.fill(g, p.m[3], x - 1 + j, y + 3, 2, 1); Q.fill(g, p.m[3], x - 1 + j, y + 23, 2, 1); } for (j = 0; j < 20; j += 3) { Q.fill(g, p.m[3], x - 1, y + 3 + j, 1, 2); Q.fill(g, p.m[3], x + 15, y + 3 + j, 1, 2); } }
      else for (j = 0; j < H; j++) { a = M.round(M.sin(p.t * 1.6 + i + j * 0.12) * j * 0.03); if (j > H - 4 && (j + i) % 2) continue; Q.fill(g, p.m[0], x - 1 + a, y + j, 17, 1); Q.fill(g, gone ? p.m[3] : c[j > H - 5 ? 2 : 3], x + a, y + j, 15, 1); if (j < 3 || h(j, i, p.v + 30) > 0.8) Q.fill(g, gone ? p.m[4] : c[4], x + a + (j < 3 ? 0 : 2), y + j, j < 3 ? 15 : 5, 1); }
      for (j = 0; j < 8; j++) for (a = 0; a < 8; a++) if (SIGN[k][j][a] === '0') { if (q.on) Q.fill(g, p.m[0], x + a * 1.75 + 1.5, y + 7 + j * 2, 2, 2); Q.fill(g, q.on ? p.m[6] : p.m[2], x + a * 1.75 + 0.5, y + 6 + j * 2, 2, 2); }
    }
  }
  function ruck(p) {
    var o = p.o, w; if (!o.ruck || o.ruck.h < 0.03) return; w = M.min(30, M.round(30 * o.ruck.h)); p.g.drawImage(p.q.heap[p.v].get(p.hue), 0, 0, 64, w, M.round(o.ruck.x - p.cx) - 32, p.fy + 5 - w + M.round(slope(o, o.ruck.x)), 64, w);
  }
  function things(p, z) {
    var L = p.o.ware, i, w, a, sh, x, y, s; if (!L) return;
    for (i = 0; i < L.length; i++) {
      w = L[i]; if ((w.z ? 1 : 0) !== z) continue; x = w.x - p.cx; if (!z && w.y === 0 && p.o.lids && under_(p.o.lids, w.x)) continue; if (x < -20 || x > 200) continue; a = p.q.art[w.k]; if (!a) continue; sh = a[Q.md(M.round(w.a / 90), 4)]; s = sh[p.v];
      y = p.fy + (z ? 8 : -4) + w.y + slope(p.o, w.x); fall(p.g, s, p, x - sh.w / 2, y - sh.h, sh.w, sh.h);
      if (w.lit && M.abs(w.a) < 20) { if (w.k === 'sticks') { Q.flame(p.g, x - 5, y - 17, i, p.t, p.wind); Q.flame(p.g, x + 1, y - 17, i + 3, p.t, p.wind); Q.flame(p.g, x + 6, y - 17, i + 5, p.t, p.wind); } else Q.flame(p.g, x, y - 9, i, p.t, p.wind); }
    }
  }
  function under_(L, x) { for (var i = 0; i < 3; i++) if (!L[KIND[i]].z && M.abs(L[KIND[i]].x - x) < 13) return true; return false; }  // nothing small stands behind the silver
  function lids(p, z) {
    var L = p.o.lids, i, k, q, l, a; if (!L) return; function food() { if (q.z === z) fall(p.g, p.q.food[k][p.v], p, q.x - p.cx - 14, p.fy + (z ? 10 : -3) + q.y + slope(p.o, q.x) - 14, 28, 14); }
    for (i = 0; i < 3; i++) {
      k = KIND[i]; q = L[k]; l = q.lid; if (!q.on) food();
      if (l.z === z) { a = Q.md(M.round(l.a / 10) * 10, 360); fall(p.g, lidSheet(k, a, p.v), p, l.x - p.cx - 18, p.fy + (z ? 9 : -4) + l.y + (l.held ? 0 : slope(p.o, l.x)) - 6 - 18, 36, 36); } if (q.on) food();
    }
  }
  function chair(p) { var c = p.o.seat, a; if (!c || c.off) return; a = cl(M.round(c.a / 4) * 4, -88, 90); fall(p.g, chairSheet(a, c.dir, p.v), p, c.x - p.cx - CX, p.fy + c.y + slope(p.o, c.x) - CH + 6, CW, CH); }

  // ================================================================ what moves by itself
  K.WARE = { plate: 1, pile: 1, cup: 1, bottle: 1, candle: 1, sticks: 1, loaf: 1, bowl: 1 };
  var BREAK = { plate: ['half', 'shard'], pile: ['plate', 'half', 'shard'], cup: ['glass', 'glass'], bottle: ['glass', 'shard', 'glass'], bowl: ['half', 'shard'], candle: ['stump'], sticks: ['stump', 'stump'] }, RINGS = { cup: 1.5, bottle: 0.9, plate: 1.15, pile: 1, bowl: 0.8 };
  function spread() {  // the table as it is laid: nobody has touched it
    var L = [], x, i, n = 0, F0 = ['sticks', 'plate', 'cup', 'bottle', 'pile', 'cup', 'candle', 'bowl', 'cup', 'plate', 'loaf', 'bottle', 'candle', 'pile', 'cup'];
    for (x = 14; x < 350; x += 12 + h(n, 5, 4) * 8) { i = F0[n % F0.length]; L.push(thing(i, x, i === 'sticks' || i === 'candle')); n++; }
    for (x = 30; x < 350; x += 34 + h(n, 6, 4) * 20) { n++; i = thing(['plate', 'cup', 'plate', 'plate'][n & 3], x); i.z = 1; L.push(i); } return L;
  }
  function thing(k, x, lit) { return { k: k, x: x, y: 0, vx: 0, vy: 0, a: 0, va: 0, z: 0, lit: !!lit }; }
  function lay() { var o = {}; KIND.forEach(function (k, i) { o[k] = { x: 160 + i * 20, y: 0, on: null, z: 0, go: 0, lid: { x: 160 + i * 20, y: 0, a: 0, z: 0, held: null, fly: null } }; }); return o; }
  function spot(S, k, who) { var i = KIND.indexOf(k); return S.mid + (who === null ? -17 : who === 'p' ? -67 : 33) + i * 17; }
  function smashOne(S, w, quiet) {
    var L = S.o.ware, b = BREAK[w.k], i, n; if (!b) return; if (!quiet) { n = S.kit; sfx(RINGS[w.k] ? 'glass_clink' : 'clank', rnd(0.8, 1.2) * (RINGS[w.k] || 1), 0.45); F.H.stone(S, w.x, w.y - 3, 3, rnd(-1, 1)); }
    for (i = 1; i < b.length; i++) { n = thing(b[i], w.x + i * 2, false); n.y = w.y; n.vx = rnd(-70, 70); n.vy = -rnd(30, 90); n.va = rnd(-500, 500); n.z = w.z; n.dead = true; L.push(n); } w.k = b[0]; w.lit = false; w.dead = w.k !== 'plate' && w.k !== 'half' || undefined; w.va = rnd(-300, 300); while (L.length > 90) L.splice(L.findIndex(function (q) { return q.dead; }), 1);
  }
  function each(S, x, r, f) { var L = S.o.ware.slice(), i; for (i = 0; i < L.length; i++) if (r === undefined || M.abs(L[i].x - x) < r) f(L[i], r === undefined ? 1 : 1 - M.abs(L[i].x - x) / r); }
  K.hop = function (S, x, r, v) { each(S, x, r || 60, function (w, n) { if (w.y > -2) { w.vy = -(v || 80) * (0.35 + n * 0.65) * rnd(0.7, 1.15); w.vx += rnd(-9, 9); w.va = rnd(-1, 1) * (v || 80); w.top = 0; } }); if ((v || 80) > 90) sfx('glass_clink', rnd(0.85, 1.15), cl((v || 80) / 260, 0.15, 0.6)); };
  K.smash = function (S, x, r) { each(S, x, r || 16, function (w) { if (!w.dead) { w.vy = -rnd(40, 110); smashOne(S, w); } }); };
  K.sweep = function (S, a, b, vx, vy) { each(S, (a + b) / 2, M.abs(b - a) / 2 + 1, function (w) { w.vx = vx * rnd(0.6, 1.2); w.vy = -(vy || 60) * rnd(0.6, 1.2); w.va = (vx < 0 ? -1 : 1) * rnd(100, 420); w.lit = false; }); sfx('glass_clink', 0.8, 0.6); };
  K.fling = function (S, k, x, y, vx, vy) { var w = thing(k, x); w.y = y; w.vx = vx; w.vy = vy; w.va = rnd(-300, 300); S.o.ware.push(w); return w; };
  K.hang = function (S, sec) { S.o.hang = sec; };
  K.snuff = function (S, x, r) { var n = 0; each(S, x, r, function (w) { if (w.lit) { w.lit = false; n++; S.kit.puff(w.x, 0, false, -14); } }); if (n) sfx('candle_out', rnd(0.8, 1.1), 0.6); };
  K.light = function (S, x, r) { each(S, x, r, function (w) { if (w.k === 'candle' || w.k === 'sticks') w.lit = true; }); };
  K.tear = function (S, x, w) { var b = S.o.bare, i, a = [x - w / 2, x + w / 2]; for (i = b.length - 1; i >= 0; i--) if (b[i][0] < a[1] + 8 && b[i][1] > a[0] - 8) { a = [M.min(a[0], b[i][0]), M.max(a[1], b[i][1])]; b.splice(i, 1); } b.push(a); sfx('screen_cut', 0.7, 0.5); };
  K.ruck = function (S, x, hh, sec) { var o = S.o; if (!o.ruck) o.ruck = { x: x, h: 0 }; o.ruck.x = x; tw(S, o.ruck, 'h', hh, sec || 0.2); };
  K.pull = function (S, dx, sec) { var o = S.o, x0 = o.pulled; tw(S, o, 'pulled', x0 + dx, sec || 0.3, function (v, d) { var L = o.ware, i; for (i = 0; i < L.length; i++) if (L[i].y > -2) L[i].x += d * 0.5; for (i = 0; i < o.bare.length; i++) { o.bare[i][0] += d; o.bare[i][1] += d; } }); K.hop(S, S.mid, 150, 110); sfx('curtain', 1.2, 0.8); };
  K.tip = function (S, deg, sec, x) { var o = S.o; if (x !== undefined) o.tipX = x; tw(S, o, 'tip', cl(deg, -14, 14), sec || 0.25); if (deg) sfx('yank', 0.45, 0.8); };
  K.chandelier = function (S, x, sec) { var c = S.o.chand; if (!c || c.down) return; c.x = x; c.v = 0; tw(S, c, 'y', -8, sec || 0.55, null, function () { c.down = true; c.lit = false; S.o.dim = M.min(2, S.o.dim + 1); K.smash(S, x, 34); K.hop(S, x, 130, 170); S.kit.shake(7); S.kit.puff(x - 20, -60, true); S.kit.puff(x + 20, 60, true); sfx('thunder', 0.9, 0.7); sfx('clang', 0.45, 0.8); S.kit.burst('ember', x, -8, 12, -M.PI / 2, 2.4, 1); }, 'in'); sfx('yank', 0.6); };

  // tweens in the time of the world
  function tw(S, o, k, to, sec, on, end, how) { var L = S.o.tw, i; for (i = L.length - 1; i >= 0; i--) if (L[i].o === o && L[i].k === k) L.splice(i, 1); L.push({ o: o, k: k, a: o[k] || 0, b: to, t: 0, d: M.max(0.001, sec), on: on, end: end, how: how, last: o[k] || 0 }); }
  function tweens(S, dt) { var L = S.o.tw, i, q, u, v; for (i = 0; i < L.length; i++) { q = L[i]; q.t += dt; u = M.min(1, q.t / q.d); v = q.a + (q.b - q.a) * (q.how === 'in' ? u * u : 1 - (1 - u) * (1 - u)); q.o[q.k] = v; if (q.on) q.on(v, v - q.last); q.last = v; if (u >= 1) { L.splice(i--, 1); if (q.end) q.end(); } } }

  // ---------------------------------------------------------------- lids and dishes
  K.lid = function (S, k) { return S.o.lids[k].lid; }; K.dish = function (S, k) { return S.o.lids[k]; };
  function rest(q) { return q.on ? { x: q.x + (q.on === 'p' ? -4 : 4), y: -8, a: q.on === 'p' ? -20 : 20, z: 0 } : { x: q.x, y: 0, a: 0, z: 0 }; }  // where its lid belongs: shut over it, or leaning behind it
  function flyTo(l, x, y, sec, hh, spin, end) { l.held = null; l.fly = { x0: l.x, y0: l.y, a0: l.a, x1: x, y1: y, h: hh === undefined ? 30 : hh, spin: spin === undefined ? 360 : spin, t: 0, d: sec || 0.4, end: end }; }
  K.take = function (S, k, who, sec, hh) {
    var q = S.o.lids[k], l = q.lid, was = q.on; S.o.dish[k] = who; q.on = who; q.go = 1; q.x0 = q.x; q.x1 = spot(S, k, who); q.t = 0; q.d = sec || 0.55; q.busy = true;
    l.z = 1; flyTo(l, q.x1 + (who === 'p' ? -4 : 4), -8, (sec || 0.55) + 0.15, hh === undefined ? 46 : hh, (who === 'p' ? 1 : -1) * 360 + (who === 'p' ? -20 : 20) - l.a, function () { sfx('clang', 1.9, 0.35); l.z = 0; }); sfx('clang', was ? 1.35 : 1.6, 0.6); sfx('draw', 1.5, 0.4);
  };
  K.home = function (S, k, sec) { var q = S.o.lids[k], x = q.go ? q.x1 : q.x, r = rest({ x: x, on: q.on }); q.lid.z = 1; flyTo(q.lid, r.x, r.y, sec || 0.4, 26, 360 + r.a - Q.md(q.lid.a, 360), function () { q.lid.a = r.a; q.lid.z = 0; sfx('clang', 1.7, 0.4); }); };
  K.hold = function (S, k, a, dx, dy, ang) { var l = S.o.lids[k].lid; l.fly = null; l.away = true; l.z = 1; l.held = { a: a, dx: dx, dy: dy || 0, ang: ang || 0 }; };
  K.throwLid = function (S, k, x, y, sec, hh, spin) { var l = S.o.lids[k].lid; l.z = 1; l.away = true; flyTo(l, x, y || 0, sec, hh, spin, function () { if (!y) { l.a = M.round(l.a / 180) * 180; sfx('clang', 1.5, 0.55); sfx('glass_clink', 0.7, 0.3); } }); sfx('whoosh_s', 1.5, 0.5); };
  function silver(S, dt) {
    var L = S.o.lids, i, k, q, l, f, u, d, r, w, s;
    for (i = 0; i < 3; i++) {
      k = KIND[i]; q = L[k]; l = q.lid; s = spot(S, k, q.on);
      if (q.go) { q.t += dt; u = M.min(1, q.t / q.d); q.x = q.x0 + (q.x1 - q.x0) * (1 - (1 - u) * (1 - u)); if (u > 0.5) q.z = q.on && S.o.chair === 'up' ? 1 : 0; if (u >= 1) q.go = 0; }
      else if (!S.busy && M.abs(s - q.x) > 0.5) { d = cl(s - q.x, -70 * dt, 70 * dt); q.x += d; q.z = q.on && S.o.chair === 'up' ? 1 : 0; if (!l.fly && !l.held) l.x += d; }  // the table is served anew wherever they stand
      if (l.held) { f = l.held; if (f.dx === 'hand') { w = f.a === S.V ? K.fork(f.a) : K.knife(f.a); l.x = w.x; l.y = w.y + 6; l.a = w.a - 90; } else { d = f.a.flip ? -1 : 1; l.x = f.a.x + d * f.dx; l.y = f.a.y - f.dy; l.a = -d * f.ang; } }
      else if (l.fly) { f = l.fly; f.t += dt; u = M.min(1, f.t / f.d); l.x = f.x0 + (f.x1 - f.x0) * u; l.y = f.y0 + (f.y1 - f.y0) * u - f.h * 4 * u * (1 - u); l.a = f.a0 + f.spin * u; if (u >= 1) { l.fly = null; if (f.end) f.end(); } }
      else if (l.away) { if (!S.busy) { l.away = false; K.home(S, k, 0.35); } }
      else { r = rest(q); l.x = r.x; l.y = r.y; l.a = r.a; l.z = q.on && S.o.chair === 'up' ? 1 : 0; }
    }
  }

  // ---------------------------------------------------------------- his chair
  var ROCK = { hit: 11, launch: 24, stagger: 13, skid: 9, tumble: 16, flung: 26, slam: 30, slamwall: 26, undone: 26, dash: -12, sprint: -14, slide: -10, strike: -7, thrust: -9, lock: -5, leap: 10, fall: -10, land: -4, death: -6, kneel: -8, crouchland: -9, caught: 10, taunt: 6, victory: 8 };
  function seat(S, dt) {
    var o = S.o, c = o.seat, V = S.V, vx, w, a, q; if (o.chair === 'down') { if (c.fall) { c.v += 620 * dt * (0.3 + c.a / 60); c.a += c.v * dt; c.x -= c.dir * c.v * 0.05 * dt; if (c.a >= 90) { c.a = 90; if (c.v > 90) { K.hop(S, c.x - c.dir * 40, 110, 170); K.smash(S, c.x - c.dir * 50, 44); S.kit.shake(8); S.kit.puff(c.x - c.dir * 20, -40, true); S.kit.puff(c.x - c.dir * 90, 50, true); sfx('door_burst', 0.6, 0.9); sfx('stone', 0.45, 0.8); } c.v *= -0.16; if (M.abs(c.v) < 40) { c.fall = false; c.a = 90; } } } return; }
    V.seat7 = c; vx = dt > 0 ? (V.x - c.x) / dt : 0; c.x = V.x; c.y = V.y > 0 ? 0 : V.y; c.dir = V.flip ? -1 : 1; c.off = V.hidden;
    a = cl((vx - c.vx) / M.max(0.008, dt), -4000, 4000); c.vx += (vx - c.vx) * M.min(1, dt * 14);
    w = c.want !== null ? c.want : (ROCK[V.clip] || 0) * (V.clip === 'slam' || V.clip === 'death' || V.clip === 'kneel' || V.t < 620 ? 1 : 0) + cl(c.dir * c.vx * 0.05, -9, 9);
    if (c.want !== null && (c.hold -= dt) <= 0) c.want = null; q = dt; c.v += ((w - c.a) * 190 - c.v * (w === 0 ? 11 : 17)) * q; c.a = cl(c.a + c.v * q, -40, 40);
    if (c.was && (c.a > 0) !== (c.was > 0) && M.abs(c.v) > 60) { sfx('step', 0.4, 0.6); S.kit.puff(c.x + (c.a > 0 ? -1 : 1) * c.dir * 20, 0, false); K.hop(S, c.x, 34, 46); } c.was = c.a;  // it comes down on its other legs
    if (V.y > -1 && M.abs(c.vx) > 16) {
      c.cry -= dt * (0.6 + M.abs(c.vx) / 90); if (c.cry <= 0) { c.cry = 0.42; sfx('draw', 0.42 + M.min(0.3, M.abs(c.vx) / 500), 0.32); sfx('shove', 0.7, 0.25); if (M.abs(c.vx) > 50) { S.kit.scar(c.x - 18, 16, c.vx > 0 ? 1 : -1); S.kit.puff(c.x - (c.vx > 0 ? 1 : -1) * 20, -c.vx * 0.2, false); } }
      if (M.abs(c.vx) > 60) each(S, c.x + (c.vx > 0 ? 20 : -20), 7, function (t) { if (t.y > -1) { t.vx = c.vx * rnd(0.5, 0.9); t.vy = -rnd(50, 100); t.va = rnd(-300, 300); } });
    }
  }
  K.lean = function (S, deg, sec) { var c = S.o.seat; c.want = cl(deg, -40, 40); c.hold = sec || 0.3; };
  K.small = function (S) { return S.o.chair === 'down'; };
  K.chairDown = function (S, fx) {
    var o = S.o, c = o.seat, V = S.V, k = S.kit; if (o.chair === 'down') return; o.chair = 'down'; o.chairX = c.x; c.fall = true; c.v = 40; c.a = M.max(4, c.a); c.y = 0; k.halt(V); V.who = 'feast2'; V.y = -30; S.set.near = 78; S.set.far = 92;
    o.domX = c.x; o.row = 0; tw(S, { v: 0 }, 'v', 1, 0.45, null, function () { tw(S, o, 'dom', 1, 1.1, function (v) { var n = M.floor(v * 9); if (n > o.row && n < 7) { o.row = n; sfx('clank', 0.9 - n * 0.07, 0.8 - n * 0.1); sfx('stone', 0.9 - n * 0.06, 0.6 - n * 0.08); k.shake(2.6 - n * 0.3); K.hop(S, c.x, 60 * n, 60 - n * 6); } }, null, 'in'); });
    k.play(V, 'fall', 0.3); V.land = 'crouchland'; k.hop(V, c.x + c.dir * (fx === undefined ? 26 : fx), 6, 0.42); sfx('yank', 0.4, 0.9); sfx('silence');
    tw(S, { v: 0 }, 'v', 1, 0.85, null, function () { if (V.clip === 'crouchland' || V.clip === 'fall') k.play(V, 'idle', 0.3); });
  };
  function stool(x) { return { x: x, y: 0, a: 0, v: 0, dir: -1, vx: 0, want: null, hold: 0, cry: 0, was: 0, fall: false, off: false }; }

  // ---------------------------------------------------------------- everything that flies
  function ware(S, dt) {
    var o = S.o, L = o.ware, i, w, n = 0, sh = S.st.cam.sh, on = 0, all = 0; if (o.hang > 0) { o.hang -= dt; return; }
    if (sh > 2.4 && sh > (o.sh || 0) + 0.8) K.hop(S, (S.P.x + S.V.x) / 2, 90, 26 + sh * 15); o.sh = sh;
    for (i = L.length - 1; i >= 0; i--) {
      w = L[i]; if (!w) continue; if (w.k === 'candle' || w.k === 'sticks') { all++; if (w.lit) on++; }
      if (!w.vy && !w.vx && w.y === 0) continue; w.vy += 520 * dt; w.x += w.vx * dt; w.y += w.vy * dt; w.a += w.va * dt; if (w.y < (w.top || 0)) w.top = w.y;
      if (w.x < X0 || w.x > X1) { if (w.y > 200) L.splice(i, 1); w.out = true; continue; }
      if (w.y >= 0 && w.vy > 0 && !w.out) {
        w.y = 0; if (!w.dead && (w.vy > 135 || w.top < -12 && M.abs(Q.md(w.a + 180, 360) - 180) > 50) && BREAK[w.k] && M.random() < 0.75) { smashOne(S, w, n++ > 2); w.vy = -40; w.top = 0; continue; }
        w.vy = w.vy > 50 ? -w.vy * 0.28 : 0; w.vx *= 0.5; w.va *= 0.4; if (!w.vy) { w.vx = 0; w.va = 0; w.top = 0; w.a = w.dead || w.k === 'bottle' || w.k === 'cup' ? M.round(w.a / 90) * 90 : 0; if (w.a % 360) w.lit = false; if (!n++ && !w.dead) sfx('tick', 1.6, 0.2); }
      }
    }
    if (all) o.lit = on / all;
    if (o.chair === 'down' && !S.busy) for (i = 0; i < L.length; i++) if (L[i].z && M.abs(L[i].x - S.V.x) < 24) L[i].z = 0;  // nothing before the small one
  }
  // THE THIRD DISH. The one who has lost still reaches for it. It goes from under his fingers, along the table; then three lids go up, one after the other, and three runners fall to their full length
  K.serve = function* (S) {
    var o = S.o, k = S.kit, w = o.third, me, A, B, q, d, x, i, e0 = S.st.each, cam = S.st.cam; if (!w) return; o.third = null; me = S.over !== 'r'; A = me ? S.P : S.V; B = me ? S.V : S.P; q = K.dish(S, w); d = B.x > A.x ? 1 : -1;
    KIND.forEach(function (n) { var l = K.lid(S, n); if (l.held || l.away) { l.away = false; K.home(S, n, 0.2); } }); o.plain = false; o.hang = 0; k.halt(A); k.halt(B); A.y = B.y = 0; A.airborne = B.airborne = false; A.free = B.free = true; B.flip = d > 0; A.flip = d < 0;
    if (!q.on || M.abs(q.x - (B.x - d * 25)) > 30) { q.go = 0; q.x = B.x - d * 25; } F.H.jump(S, 1.6, B.x - d * 16); k.play(B, me ? 'fk_push' : 'nd_reach', 0.8, 0, me ? 1 : 3); sfx('silence', 1, 0.8); sfx('hunt_breath', 1.2, 0.4); yield 0.62;
    K.take(S, w, me ? 'p' : 'r', 0.55, 70); q.x1 = x = A.x + (KIND.indexOf(w) - 1) * 17; K.lid(S, w).fly.x1 = x; S.st.each = function (dt) { if (e0) e0(dt); if (q.go) cam.foc = cam.hold = q.x + (A.x - q.x) * 0.3; }; k.kick(-d * 5, 0); sfx('draw', 0.7, 0.9); sfx('dash', 1.2, 0.7); yield 0.5;
    S.st.each = e0; F.H.near(S, 1.3, A.x + d * 8); k.play(A, 'idle', 0.2); KIND.forEach(function (n, j) { var z = K.dish(S, n); z.go = 1; z.x0 = z.x; z.x1 = A.x + (j - 1) * 17; z.t = 0; z.d = 0.14; }); yield 0.2;
    k.play(A, me ? 'victory' : 'offer', 1.1); for (i = 0; i < 3; i++) { x = K.dish(S, KIND[i]).x; K.throwLid(S, KIND[i], x, -9, 0.95, 86 + i * 12, 720); sfx('toll', [1, 1.26, 1.5][i], 0.9); sfx('clang', 1.1 + i * 0.2, 0.7); k.ring(x, -8, 30, 0.6, 0.3, 23, 4); k.spark(x, -8, 14, -PI2, 0.8, 250, 23, 22); k.shake(2.4 + i); K.hop(S, x, 90, 70 + i * 30); yield 0.17; }
    tw(S, o, 'run', 1, 0.24, null, null, 'in'); k.hold(0.05); sfx('big_bell', me ? 1 : 0.6, 1); sfx('curtain', 0.6, 0.8); if (me) K.light(S); k.ring(A.x, -14, 90, 1, 0.45, 23, 5); yield 0.75;
  };
  K.settle = function (S) { var o = S.o; o.ware = o.ware.filter(function (w) { return !w.out; }); o.ware.forEach(function (w) { w.y = w.vx = w.vy = w.va = 0; w.a = M.round(w.a / 90) * 90; }); };

  // ---------------------------------------------------------------- where the steel is
  function out(a, x, y, s, L) { var d = a.flip ? -1 : 1, X = a.x + d * x, Y = a.y - y; return { x: X, y: Y, tx: X + d * M.cos(s * RAD) * L, ty: Y - M.sin(s * RAD) * L, a: d > 0 ? s : 180 - s }; }
  K.knife = function (a) { var q = a.rig7 && a.rig7.hist; return q ? out(a, q[0], q[1], q[2], q[3]) : out(a, 10, 30, 0, 30); };
  K.fork = function (a) { var q = a.rig7 && a.rig7.fork; return q ? out(a, q[0], q[1], q[2], q[3]) : out(a, 14, 40, 60, 40); };

  // ================================================================ the clock of it all
  function tick(S) {
    var t = S.st.clock, o = S.o, dt = t - (o.t0 === undefined ? t : o.t0), P = S.P, V = S.V; o.t0 = t; if (!S.st.behind && !S.busy) S.st.behind = null; if (!(dt > 0)) { return; } if (dt > 0.05) dt = 0.05;
    tweens(S, dt); seat(S, dt); ware(S, dt); silver(S, dt);
    if (o.tip || o.tipped) { [P, V].forEach(function (a) { if (!a.airborne && !(a.yt < a.yd)) a.y = slope(o, a.x) || 0; }); o.tipped = !!o.tip; }
    if (o.lampAt !== undefined && o.chand && !o.chand.down && !S.busy) { o.chand.x += (S.mid - o.chand.x) * M.min(1, dt * 0.5); }
  }
  // while the hall gives way to strokes, his chair is still under him
  function ghostChair(S) { return function (g, ox, fy) { if (!G.rush.k) return; var hue = ST.k >= 1 ? ST.hue : 0; chair({ g: g, o: S.o, cx: M.round(ox), fy: fy, hue: hue, v: M.floor(S.st.clock * 6) % 3 }); }; }

  F.room('feast', {
    name: 'THE FEAST', arena: place, who: 'feast', near: 96, far: 112, mid: 180, span: [100, 262], walk: 'walk', walkSpeed: 30, music: 'room_feast', ghost: [96, 95],
    options: function () { return { dish: { S: null, G: null, F: null }, chair: 'up', chairX: 0, bare: [], pulled: 0, ruck: null, ware: spread(), lids: lay(), tip: 0, tipX: 180, chand: { x: 180, y: -152, lit: true, down: false }, seat: stool(228), dim: 0, hang: 0, tw: [], lit: 1, lampAt: 1 }; },
    text: {
      look: 'HE PUSHES THE LAST PLATE TO YOU.', says: '"STAY. EAT."',
      break: { act: 'PUT THE GREAT LID OVER HIM.', after: ['NOBODY SITS THERE NOW.'] }, letup: { act: 'BREAK THE BREAD IN TWO.', after: ['HE TURNS HIS CUP OVER.'] }, betray: { act: 'TAKE THE PLATE, AND THE HAND.', after: ['HE EATS WITH ONE HAND.'] }
    }
  });
  R.Classic.sets.f_feast.rest = function (S, dt) { if (K.idle) K.idle(S, dt); };  // feast_enter.js
  F.on('feast', {
    floors: function (L, H) { return [L.y - 44, M.min(H - 62, L.y + 34)]; },  // the runners must be seen while you choose
    start: function (S, f) { KIND.forEach(function (k) { var q = S.o.lids[k]; if (f.dish && f.dish[k]) { S.o.dish[k] = q.on = f.dish[k]; q.x = spot(S, k, q.on); } }); },
    ready: function (S) {
      var st = S.st, o = S.o, b; S.set.near = 96; S.set.far = 112; o.seat.x = S.V.x; S.V.who = 'feast'; S.kit.play(S.V, 'idle'); KIND.forEach(function (k) { var q = o.lids[k]; q.x = q.lid.x = spot(S, k, null); });
      if (R.Art.feastHost) R.Art.feastHost.level = 0.92; b = st.behind = ghostChair(S); st.tick = function () { if (S.fort && S.fort.id === 'feast') { if (!st.behind) st.behind = b; tick(S); } };
    },
    // the state of the fight, in the place: heavy blows serve a dish; his glass runs low; the cloth tears, the lights go
    hit: function (S, f, r) { if (f.over && r.dish && S.o.dish[r.dish.k] !== r.won) { if (f.over.by === 'dishes') S.o.third = r.dish.k; else K.take(S, r.dish.k, r.won); } },  // the third one waits: K.serve
    turn: function (S, f, r) {
      var o = S.o, k = r.won === 'p' ? r.p : r.r, a = f.r.hp / (f.r.max || f.r.hpMax || 20), n = 3 - M.ceil(cl(a, 0, 1) * 3), i; if (R.Art.feastHost) R.Art.feastHost.level = 0.14 + 0.78 * cl(a, 0, 1);
      if (f.dish) KIND.forEach(function (q) { if (f.dish[q] && o.dish[q] !== f.dish[q]) K.take(S, q, f.dish[q]); });
      if (n > (o.step || 0)) { o.step = n; K.snuff(S, S.mid + (n & 1 ? -60 : 60), 90); o.dim = M.max(o.dim, n - (o.chand.down ? 0 : 1)); if (o.bare.length < n) K.tear(S, S.mid + (n & 1 ? 34 : -40), 26 + 10 * n); if (n === 2 && !o.chand.down) K.chandelier(S, cl(S.mid + (S.mid > 180 ? -120 : 120), 50, 310)); }
      i = f.p.hp / (f.p.max || f.p.hpMax || 20); if (i < 0.4 && !o.low) { o.low = true; K.snuff(S, S.P.x, 70); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
