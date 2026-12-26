// SHOW ME MY RIVAL 2.0 - the Feast, the place. A black hall and one white band straight across it: a table, and you walk on it. Look: v2/LOOK.md, v2/ROOM_LOOKS.md
// Files: feast_place.js (this: the place, what lies on it, R.FeastKit), feast_body.js (his two bodies and his clips), feast_enter.js (how he comes in, how he sits between blows).
//
// Files load in the order of the alphabet, so feast_deeds.js and feast_his.js come before this one: write  var K = R.FeastKit;  at the top (feast_body.js has made it) and call it only inside your moves.
//
// THE TABLE is the floor. Its top goes from 9 rows behind your feet to 9 rows before them; the cloth hangs down from there. x 2 .. 358 is table.
// HIS CHAIR stands on the table and goes where he goes (V.x, V.y), rocks with him, screeches when it slides. You never move it, you move him. He sits in EVERY clip ('hit', 'slam', 'kneel', 'walk' ... too).
//   They stand 96 to 112 apart while he sits. He has long arms: his knife reaches about 85 ahead of V.x in 'strike' and 'thrust', the fork about 75.
//
// S.o, the options of this fight (draw state; use the kit to change them)
//   dish   { S: null | 'p' | 'r', G:, F: }     null: the silver lid of this kind stands shut in the middle; 'p', 'r': open, on your / his side, before the feet
//   chair  'up' | 'down'                       down: he is the small one and stands ('feast2'), the chair lies on the table at S.o.chairX
//   bare   [[x0, x1], ...]                     where the cloth is gone (dark wood)            pulled  how far it has slid (units)          ruck  { x, h } a heap of cloth, or null
//   ware   the things on the table (K.WARE)    lids  { S:, G:, F: } where each lid and dish is       tip  slope of the table in degrees, tipX its pivot       chand  the chandelier
//
// R.FeastKit = K, everything takes the stage S first. Seconds are seconds of the world; everything runs on by itself, a move does not wait for it unless it wants to
//   DISHES   K.take(S, kind, who, sec, h)      the lid springs up, the dish slides to who ('p' | 'r'), the lid comes down leaning on it (0.7 s). Also steals it back. Call it at the contact.
//            K.shut(S, kind)                   back to the middle and shut
//            K.lid(S, kind) -> L               { x, y (up is minus), a (degrees), z: 1 before the bodies, held }     the lid itself
//            K.hold(S, kind, a, dx, dy, ang)   the lid is in the hand of body a: dx ahead of him, dy up, turned by ang (a shield: ang 90 is the hollow side to him). K.hold(S, kind, a, 'hand') on his fork hand, your sword hand
//            K.throwLid(S, kind, x, y, sec, h, spin)   it flies there from where it is, h high, and stays there (y 0: it falls on the cloth, rings and settles)
//            K.home(S, kind, sec)              it flies back to its dish. When a move ends, every lid that is not at home goes there by itself
//            K.dish(S, kind) -> D { x, y, on }     K.next(S, who) -> the kind that who does not hold yet, or null
//   PLATES   K.hop(S, x, r, v)                 everything within r of x jumps (v 60 a little, 160 high); hard landings break. Every k.shake above 2.4 does this by itself, near the two of them
//            K.smash(S, x, r)                  everything within r breaks and stays broken          K.sweep(S, x0, x1, vx, vy)   all of it is flung along the table
//            K.fling(S, 'plate'|'cup'|'bottle'|'loaf', x, y, vx, vy)   one more thing in the air      K.hang(S, sec)    everything in the air stands still for so long
//   CLOTH    K.tear(S, x, w)                   a hole, w wide, for good       K.ruck(S, x, h, sec)   a heap of cloth grows at x (h 0 .. 1 = 30 high; 0: smooth again), drawn behind the bodies
//            K.pull(S, dx, sec)                the whole cloth slides by dx and what stands on it jumps and slides with it; behind it bare wood
//   LIGHT    K.snuff(S, x, r)                  the candles within r go out (r omitted: all)       K.light(S, x, r)
//            K.chandelier(S, x, sec)           it comes down on x (0.55 s), and lies there. Hits the table, not the bodies: that is your move's business
//   TABLE    K.tip(S, deg, sec, x)             it tips about x (+: the right end goes down; at most 14), things and standing bodies go with it. Bring it back with K.tip(S, 0, 0.3)
//   CHAIR    K.lean(S, deg, sec)               he rocks with the chair (+ back, - forward, 40 at most) and comes back by himself after sec
//            K.chairDown(S, fx)                it falls backwards for good, he comes out of it small and on his feet (0.7 s). fx: how far from V.x he lands, away from the chair (default 26 towards you)
//            K.chairUp(S)                      as at the start            K.small(S) -> true when he is the small one
//   HANDS    K.knife(V) -> { x, y, tx, ty, a }    K.fork(V) -> the same     world, y up is minus: where the handle and the point are in this picture
//   K.settle(S) puts everything to rest at once.
// The turn hook below gives the dish of a heavy blow to its winner if the move has not done so, tears the cloth and puts candles out as health goes, and brings the chandelier down once.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.place) return;
  var M = Math, F = R.Fort, G = R.Grit, ST = G.stain, Q = G.kit, K = R.FeastKit = R.FeastKit || {}, RAD = M.PI / 180, X0 = 2, X1 = 358, KIND = ['S', 'G', 'F'], h = G.h;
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
    return [0, 1, 2, 3].map(function (q) {                             // four ways up, so that a thing in the air turns without a blurred pixel. It stands on the last row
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
    if (y < 33) {                                                      // four legs, turned like bones, on claws
      if (y >= 27) { if (x < -27 || x > 20) return -1; return y > 31.4 ? (f > 0.3 ? 4 : 0) : x < -25 && f > 0.5 ? 3 : 0; }
      if (y > 22 && x > -25 && x < 19 && M.abs(((x + 60) % 9) - 4.5) > 27 - y - 1) return 0;
      if (y > 9 && y < 12 && x > -22 && x < 17) return f > 0.8 ? 3 : 0;
      n = 1.9 + (y < 4 ? (4 - y) * 0.9 : 0) + (M.abs(y - 17) < 2 ? 1.3 : 0) + (y > 21 ? 1 : 0);
      a = M.min(M.abs(x + 23 + (y < 5 ? 1 : 0)), M.abs(x - 16 - (y < 5 ? 1.4 : 0))); if (a < n + (f - 0.5)) return a > n - 1.2 && s > 0.62 ? 4 : 0;
      a = M.min(M.abs(x + 13), M.abs(x - 7)); return y > 4 && a < n - 0.7 ? 0 : -1;
    }
    if (x > -4 && x < 21 && y > 47 - (x > 15 ? (x - 15) * 0.7 : 0) && y < 51 - (x > 15 ? (x - 15) * 0.7 : 0)) return y > 49.4 && f > 0.3 ? 4 : 0;      // the arm of it
    if (x > 13 && x < 16.4 && y < 49) return s > 0.8 ? 3 : 0;
    c = -11 - (y - 33) * 0.075; u = x - c; a = M.abs(u);
    if (a < 1.8 + (y < 116 ? 1 : 0) - (y > 118 ? (y - 118) * 0.25 : 0) && y > 104) return a > 1.2 && f > 0.55 ? 4 : 0;      // three spikes
    if (M.abs(a - 18.5) < 2.4 - (y > 106 ? (y - 106) * 0.3 : 0) && y > 90 && y < 114) return f > 0.7 ? 4 : 0;
    top = 108 - a * a * 0.028 - (a > 9 ? 3 : 0); if (a > 20 + (f - 0.5) * 1.6 || y > top + (f - 0.5) * 2) return -1;
    if (a > 16.4 || y > top - 4) return a > 18.9 && f > 0.42 || y > top - 1.3 && f > 0.3 ? 4 : s > 0.9 ? 2 : 0;
    if (y > 88 && u * u + (y - 95) * (y - 95) < 26) return u * u + (y - 95) * (y - 95) < 10 ? 0 : 5;      // a ring of bone at its head
    if (M.abs(u + 5.6) < 1 || M.abs(u - 5.6) < 1 || M.abs(y - 84) < 1.4) return 0;
    if (y < 46 && f < 0.3) return 0; return s > 0.72 ? 4 : s > 0.3 ? 3 : s > 0.14 ? 2 : 0;      // worn cloth: grey, so that he is black before it
  }
  var CW = 260, CH = 150, CX = 130, chairs = {};
  function pivot(a, x, y, o) { var px = a > 0 ? -23 : 17, c = M.cos(a * RAD), s = M.sin(a * RAD), dx = x - px; o[0] = px + dx * c - y * s; o[1] = dx * s + y * c; return o; }      // a: + back
  K.pivot = pivot;
  function chairSheet(a, dir, v) {
    var k = a + ':' + dir, q = chairs[k] || (chairs[k] = []); if (q[v]) return q[v];
    var px = a > 0 ? -23 : 17, c = M.cos(a * RAD), s = M.sin(a * RAD);
    return (q[v] = Q.sheet(CW, CH, function (X, Y) { var x = (X + 0.5 - CX) * dir - px, y = CH - 6 - Y - 0.5; return chairAt(px + x * c + y * s, -x * s + y * c, v); }));
  }
  // ---------------------------------------------------------------- silver
  var SIGN = { S: ['......00', '.....000', '....000.', '0..000..', '00000...', '.000....', '00.00...', '0....0..'], G: ['00000000', '0..00..0', '0..00..0', '0..00..0', '.0.00.0.', '.000000.', '..0000..', '...00...'], F: ['..0000..', '.000....', '000.....', '000.....', '000....0', '.000..00', '.000000.', '...000..'] };
  function sign(k, x, y) { var r = SIGN[k][7 - M.floor(y + 4)], c = r && r[M.floor(x + 4)]; return c === '0'; }      // his three blows, as on the cards, in black
  function domeAt(k, x, y, v) {
    var f = Q.fl(x + 50 + v * 13, y + 20 + v * 7), r, a = M.abs(x); y *= 0.86; r = x * x / 104 + y * y / 122;
    if (y > 10 && y < 14.6) return a < (y > 12 ? 2 : 1.2) ? (x < 0 ? 6 : 0) : a < 3 && y > 11 ? 0 : -1;
    if (y < 0 || y > 11) return -1; if (y < 2) return a > 11.6 ? -1 : a > 10.6 || y < 0.9 ? 0 : x < 4 ? 6 : 4;
    if (r > 1) return -1; if (r > 0.84) return f < 0.1 ? 4 : 0; if (y < 3) return 0;
    if (sign(k, x + 0.4, (y - 5.9) / 0.86)) return 0; if (x > 6 + f) return 3; return x < -7 ? 4 : 6;
  }
  function foodAt(k, x, y) {                                          // the plate, and on it a joint, a crown, a fish: three black shapes that nobody confuses
    var a = M.abs(x); if (y < 2.6) return a > 12 - (y < 1 ? 3 : 0) ? -1 : a > 11 || y < 0.8 ? 0 : 6;
    if (k === 'S') { if (x > 4 && x < 10.4 && M.abs(y - 4.4 - (x - 4) * 0.7) < 1.4) return y > 4.6 + (x - 4) * 0.7 ? 6 : 0; if ((x - 10.4) * (x - 10.4) + (y - 9.4) * (y - 9.4) < 4) return 5; return (x + 2) * (x + 2) / 52 + (y - 5.4) * (y - 5.4) / 20 < 1 ? (y > 7.4 && x < 0 ? 4 : (x + y) % 5 < 1 ? 2 : 0) : -1; }
    if (k === 'G') { if (a > 8 || y > 8 + ((x + 40) % 4 < 2 ? 2.4 : 0)) return -1; return y > 7.4 ? (x < 2 ? 5 : 0) : (x + 40) % 4 < 1 ? 3 : 0; }
    if (x > 6) return M.abs(y - 5) < (x - 6) * 1.1 + 0.6 && x < 10.6 ? 0 : -1; return (x + 2) * (x + 2) / 66 + (y - 5) * (y - 5) / 9 < 1 ? (M.abs(x + 7) < 0.8 && M.abs(y - 5.6) < 0.8 ? 6 : y > 6 ? ((x + 30) % 3 < 1.4 ? 4 : 0) : 0) : -1;
  }
  var lidS = {};
  function lidSheet(k, a, v) {                                         // turned about the middle of the dome
    var n = k + a, q = lidS[n] || (lidS[n] = []); if (q[v]) return q[v]; var c = M.cos(a * RAD), s = M.sin(a * RAD);
    return (q[v] = Q.sheet(36, 36, function (X, Y) { var x = X - 17.5, y = 17.5 - Y; return domeAt(k, x * c + y * s, -x * s + y * c + 6, v); }));
  }

  // ================================================================ the place
  function haze(v, n) {                                                // what the cloth throws back at the wall. n 0 every candle burns, 2 only the cloth is left
    var up = [150, 104, 62][n]; return Q.sheet(360, 270, function (X, Y) {
      var y = 270 - Y, x = X, s = Q.st(M.round(x * 0.4) + v * 17, M.round(Y * 1.3) + v * 29), f = Q.fl(x + v * 40, Y), a, i, u, d = 1 - (y + (Q.big(x, 3, 40) - 0.5) * 30) / up, t;
      if (y > 206 && y < 222) return y < 208 ? (f > 0.4 ? 2 : 0) : s > 0.86 ? 1 : 0;                                // a rafter, and the braces that end in the dark
      u = Q.md(x, 120) - 60; if (y >= 222 && M.abs(M.abs(u) - (y - 214)) < 5) return s > 0.8 ? 2 : 0;
      if (M.abs(u) < 7 + f * 2 && y > 58) return M.abs(u) > 6 && f > 0.6 && d > -0.3 ? 2 : 0;                      // the posts that carry it
      i = M.floor(x / 24); a = M.abs(Q.md(x, 24) - 12); if (y < 40 - (i % 3) * 3 - a * a * 0.12 + f * 2 && a < 8) return a > 5.6 || y > 33 - (i % 3) * 3 || a < 1.3 ? (s > 0.94 ? 2 : 1) : 2;      // the other row, far off
      if (d <= 0) return s > 0.985 ? 1 : 0;
      t = d > 0.76 ? (s > 0.5 ? 4 : 3) : d > 0.62 ? (s > 0.78 ? 4 : s > 0.22 ? 3 : 2) : d > 0.44 ? (s > 0.8 ? 3 : s > 0.26 ? 2 : 1) : d > 0.2 ? (s > 0.84 ? 2 : s > 0.34 ? 1 : 0) : s > 0.8 ? 1 : 0; return t;
    });
  }
  function rowBack(v) {                                                // 3 x 52 units of empty chairs, nearly at the table
    return Q.sheet(208, 84, function (X, Y) { var i = M.floor(X / 52), x = Q.md(X, 52) - 26, y = 84 - Y; return backOf(x - (i === 2 ? (y * 0.12) : 0), y, i, 62 + [6, -4, 10, 0][i], 13 + (i & 1) * 2, Q.fl(X + v * 19, Y + v * 5)); });
  }
  function rowFront(v) { return Q.sheet(188, 130, function (X, Y) { var i = M.floor(X / 94), x = Q.md(X, 94) - 47, y = 130 - Y; return backOf(x, y, 1 + i * 2, 112 + i * 9, 21, Q.fl(X + v * 9, Y)); }); }
  var DEEP = 58;                                                       // how far the cloth hangs
  function cloth(v) {
    return Q.sheet(360, 18 + DEEP, function (X, Y) {
      var s = Q.st(M.round(X * 0.5) + v * 31, Y * 4 + v * 13), f = Q.fl(X + v * 9, Y + v * 5), y = Y - 18, u, n, i, d, w;
      if (Y < 1) return f > 0.36 ? 4 : 0; if (Y < 17) return s > 0.93 ? 4 : s > 0.8 ? 5 : 6; if (Y < 18) return f > 0.3 ? 3 : 5;      // the top: nearly white, a few dry strokes along it
      i = M.floor(X / 60); w = Q.md(X, 60) / 60; d = 7 + 19 * 4 * w * (1 - w);                                       // it is caught up every sixty units, and hangs in a bow between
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
  function wheel(v, down) {                                            // an iron wheel with candles, seen from a little below
    return Q.sheet(78, 26, function (X, Y) { var x = X - 39, y = 13 - Y, f = Q.fl(X + v * 9, Y), r = M.sqrt(x * x / 1300 + y * y / 26), i; if (r < 1.12 && r > 0.8) return y < 0 && f > 0.5 ? 3 : 0; if (M.abs(y - 1) < 1.2 && M.abs(x) < 35) return 0; if (M.abs(x) < 4 && y < 5 && y > -7) return 0;
      for (i = -2; i < 3; i++) if (M.abs(x - i * 15) < 1.6 && y > 3 && y < 10) return down && f > 0.5 ? -1 : 5; return -1; });
  }
  function wreck(v) {                                                  // the same wheel on the table: it stands half up on its rim, one side bent, its chain over it
    return Q.sheet(84, 46, function (X, Y) { var x = X - 40, y = 24 - Y, c = 0.95, s = 0.31, u = x * c + y * s, w = -x * s + y * c, f = Q.fl(X + v * 9, Y), b = (Q.big(X, 3, 9) - 0.5) * 0.3, r = M.sqrt(u * u / 1200 + w * w / 105) + b, i;
      if (Y > 43) return -1; if (r < 1.14 && r > 0.86) return w > 0 && r > 1.05 && f > 0.25 ? (f > 0.7 ? 5 : 3) : 0; if (r < 1 && (M.abs(w - u * 0.12) < 1.3 || M.abs(u - w * 1.6) < 1.5)) return f > 0.8 ? 3 : 0; if (r < 1 && u * u + w * w < 26) return 0;
      i = 20 + M.sin(X * 0.2) * 5; if (X > 44 && M.abs(Y - 40 + (X < 60 ? (60 - X) * 0.9 : 0)) < 1.4) return (X & 3) < 3 ? 0 : 3;
      for (i = -1; i < 3; i++) if (M.abs(u - i * 15) < 1.7 && w > 6 + i && w < 13 + i && r > 0.7) return f > 0.86 ? 0 : 5; return -1; });
  }
  function fall(g, sh, p, x, y, w, hh) { g.drawImage(sh.get(p.hue), M.round(x), M.round(y), w, hh); }

  var place = G.place({
    id: 'feast', bounds: [0, 360], flakes: 20, wind: 0,
    build: function () {
      var q = { haze: [0, 1, 2].map(function (n) { return [0, 1, 2].map(function (v) { return haze(v, n); }); }), back: [0, 1, 2].map(rowBack), front: [0, 1, 2].map(rowFront), cloth: [0, 1, 2].map(cloth), wood: [0, 1, 2].map(wood), edge: [0, 1, 2].map(edge), under: [0, 1, 2].map(under), heap: [0, 1, 2].map(heap), wheel: [0, 1, 2].map(function (v) { return wheel(v, false); }), wheelD: [0, 1, 2].map(function (v) { return wreck(v); }), art: {}, food: {} }, k;
      for (k in ART) q.art[k] = sprite(ART[k]); KIND.forEach(function (k) { q.food[k] = Q.sheets(28, 14, function (x, y, v) { return foodAt(k, x - 13.5, 13.5 - y, v); }); }); return q;
    },
    back: function (p) {
      var g = p.g, o = p.o, n = o.dim || 0, x; Q.fill(g, p.m[0], 0, 0, 180, p.fy + 200);
      for (x = -Q.md(p.cx * 0.3, 360); x < 180; x += 360) fall(g, p.q.haze[n][p.v], p, x, p.fy - 276, 360, 270);
      for (x = -Q.md(p.cx * 0.86 + 20, 208); x < 180; x += 208) fall(g, p.q.back[p.v], p, x, p.fy - 90, 208, 84);
      if (o.chand && o.chand.y < -44) lamp(p);
    },
    floor: function (p) { table(p); things(p, 0); chair(p); lids(p, 0); ruck(p); if (p.o.chand && p.o.chand.y >= -44) lamp(p); },
    front: function (p) { things(p, 1); lids(p, 1); },
    rush: function (p) { return [p.m[0], p.m[0], p.m[1], p.m[3], p.m[5], p.m[6]]; }
  });
  function slope(o, x) { return o.tip ? (cl(x, X0, X1) - o.tipX) * M.tan(o.tip * RAD) : 0; }      // rows down at x
  K.slope = slope;
  function lamp(p) {                                                   // the chandelier
    var c = p.o.chand, g = p.g, x, y, i; if (!c) return; x = M.round(c.x - p.cx + M.sin(p.t * 0.9) * (c.down ? 0 : 2)); y = M.round(p.fy + c.y); if (x < -50 || x > 230) return;
    if (!c.down) { for (i = 0; i < 60; i += 3) Q.fill(g, i % 6 ? p.m[2] : p.m[0], x - 1, y - 16 - i * 2, 2, 4); Q.fill(g, p.m[2], x, y - 14, 1, 12); for (i = 0; i < 12; i++) { Q.fill(g, p.m[0], x - i * 2.6, y - 13 + i, 2, 1); Q.fill(g, p.m[0], x + i * 2.6, y - 13 + i, 2, 1); } }
    if (c.down) fall(g, p.q.wheelD[p.v], p, x - 40, p.fy - 41 + slope(p.o, c.x), 84, 46); else fall(g, p.q.wheel[p.v], p, x - 39, y - 13, 78, 26);
    if (c.lit) for (i = -2; i < 3; i++) Q.flame(g, x + i * 15, y - 11, i + 20, p.t, p.wind + (c.v || 0) * 0.004);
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
  function under_(L, x) { for (var i = 0; i < 3; i++) if (!L[KIND[i]].z && M.abs(L[KIND[i]].x - x) < 13) return true; return false; }      // nothing small stands behind the silver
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
  function spread() {                                                  // the table as it is laid: nobody has touched it
    var L = [], x, i, n = 0, F0 = ['sticks', 'plate', 'cup', 'bottle', 'pile', 'cup', 'candle', 'bowl', 'cup', 'plate', 'loaf', 'bottle', 'candle', 'pile', 'cup'];
    for (x = 14; x < 350; x += 12 + h(n, 5, 4) * 8) { i = F0[n % F0.length]; L.push(thing(i, x, i === 'sticks' || i === 'candle')); n++; }
    for (x = 30; x < 350; x += 34 + h(n, 6, 4) * 20) { n++; i = thing(['plate', 'cup', 'plate', 'plate'][n & 3], x); i.z = 1; L.push(i); } return L;
  }
  function thing(k, x, lit) { return { k: k, x: x, y: 0, vx: 0, vy: 0, a: 0, va: 0, z: 0, lit: !!lit }; }
  function lay() { var o = {}; KIND.forEach(function (k, i) { o[k] = { x: 160 + i * 20, y: 0, on: null, z: 0, go: 0, lid: { x: 160 + i * 20, y: 0, a: 0, z: 0, held: null, fly: null } }; }); return o; }
  function spot(S, k, who) { var i = KIND.indexOf(k), near = 96; return who === null ? S.mid - 28 + i * 22 : who === 'p' ? S.mid - near / 2 + 5 + i * 19 : S.mid + near / 2 - 5 - (2 - i) * 19; }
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
  K.next = function (S, who) { for (var i = 0; i < 3; i++) if (S.o.dish[KIND[i]] !== who) return KIND[i]; return null; };
  function rest(q) { return q.on ? { x: q.x + (q.on === 'p' ? -4 : 4), y: -8, a: q.on === 'p' ? -20 : 20, z: 0 } : { x: q.x, y: 0, a: 0, z: 0 }; }      // where its lid belongs: shut over it, or leaning behind it
  function flyTo(l, x, y, sec, hh, spin, end) { l.held = null; l.fly = { x0: l.x, y0: l.y, a0: l.a, x1: x, y1: y, h: hh === undefined ? 30 : hh, spin: spin === undefined ? 360 : spin, t: 0, d: sec || 0.4, end: end }; }
  K.take = function (S, k, who, sec, hh) {
    var q = S.o.lids[k], l = q.lid, was = q.on; S.o.dish[k] = who; q.on = who; q.go = 1; q.x0 = q.x; q.x1 = spot(S, k, who); q.t = 0; q.d = sec || 0.55; q.busy = true;
    l.z = 1; flyTo(l, q.x1 + (who === 'p' ? -4 : 4), -8, (sec || 0.55) + 0.15, hh === undefined ? 46 : hh, (who === 'p' ? 1 : -1) * 360 + (who === 'p' ? -20 : 20) - l.a, function () { sfx('clang', 1.9, 0.35); l.z = 0; }); sfx('clang', was ? 1.35 : 1.6, 0.6); sfx('draw', 1.5, 0.4);
  };
  K.shut = function (S, k) { var q = S.o.lids[k]; S.o.dish[k] = null; q.on = null; q.go = 1; q.x0 = q.x; q.x1 = spot(S, k, null); q.t = 0; q.d = 0.5; K.home(S, k, 0.6); };
  K.home = function (S, k, sec) { var q = S.o.lids[k], x = q.go ? q.x1 : q.x, r = rest({ x: x, on: q.on }); q.lid.z = 1; flyTo(q.lid, r.x, r.y, sec || 0.4, 26, 360 + r.a - Q.md(q.lid.a, 360), function () { q.lid.a = r.a; q.lid.z = 0; sfx('clang', 1.7, 0.4); }); };
  K.hold = function (S, k, a, dx, dy, ang) { var l = S.o.lids[k].lid; l.fly = null; l.away = true; l.z = 1; l.held = { a: a, dx: dx, dy: dy || 0, ang: ang || 0 }; };
  K.throwLid = function (S, k, x, y, sec, hh, spin) { var l = S.o.lids[k].lid; l.z = 1; l.away = true; flyTo(l, x, y || 0, sec, hh, spin, function () { if (!y) { l.a = M.round(l.a / 180) * 180; sfx('clang', 1.5, 0.55); sfx('glass_clink', 0.7, 0.3); } }); sfx('whoosh_s', 1.5, 0.5); };
  function silver(S, dt) {
    var L = S.o.lids, i, k, q, l, f, u, d, r, w, s;
    for (i = 0; i < 3; i++) {
      k = KIND[i]; q = L[k]; l = q.lid; s = spot(S, k, q.on);
      if (q.go) { q.t += dt; u = M.min(1, q.t / q.d); q.x = q.x0 + (q.x1 - q.x0) * (1 - (1 - u) * (1 - u)); if (u > 0.5) q.z = q.on ? 1 : 0; if (u >= 1) q.go = 0; }
      else if (!S.busy && M.abs(s - q.x) > 0.5) { d = cl(s - q.x, -70 * dt, 70 * dt); q.x += d; q.z = q.on ? 1 : 0; if (!l.fly && !l.held) l.x += d; }      // the table is served anew wherever they stand
      if (l.held) { f = l.held; if (f.dx === 'hand') { w = f.a === S.V ? K.fork(f.a) : K.knife(f.a); l.x = w.x; l.y = w.y + 6; l.a = w.a - 90; } else { d = f.a.flip ? -1 : 1; l.x = f.a.x + d * f.dx; l.y = f.a.y - f.dy; l.a = -d * f.ang; } }
      else if (l.fly) { f = l.fly; f.t += dt; u = M.min(1, f.t / f.d); l.x = f.x0 + (f.x1 - f.x0) * u; l.y = f.y0 + (f.y1 - f.y0) * u - f.h * 4 * u * (1 - u); l.a = f.a0 + f.spin * u; if (u >= 1) { l.fly = null; if (f.end) f.end(); } }
      else if (l.away) { if (!S.busy) { l.away = false; K.home(S, k, 0.35); } }
      else { r = rest(q); l.x = r.x; l.y = r.y; l.a = r.a; l.z = q.on ? 1 : 0; }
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
    if (c.was && (c.a > 0) !== (c.was > 0) && M.abs(c.v) > 60) { sfx('step', 0.4, 0.6); S.kit.puff(c.x + (c.a > 0 ? -1 : 1) * c.dir * 20, 0, false); K.hop(S, c.x, 34, 46); } c.was = c.a;      // it comes down on its other legs
    if (V.y > -1 && M.abs(c.vx) > 16) {
      c.cry -= dt * (0.6 + M.abs(c.vx) / 90); if (c.cry <= 0) { c.cry = 0.42; sfx('draw', 0.42 + M.min(0.3, M.abs(c.vx) / 500), 0.32); sfx('shove', 0.7, 0.25); if (M.abs(c.vx) > 50) { S.kit.scar(c.x - 18, 16, c.vx > 0 ? 1 : -1); S.kit.puff(c.x - (c.vx > 0 ? 1 : -1) * 20, -c.vx * 0.2, false); } }
      if (M.abs(c.vx) > 60) each(S, c.x + (c.vx > 0 ? 20 : -20), 7, function (t) { if (t.y > -1) { t.vx = c.vx * rnd(0.5, 0.9); t.vy = -rnd(50, 100); t.va = rnd(-300, 300); } });
    }
  }
  K.lean = function (S, deg, sec) { var c = S.o.seat; c.want = cl(deg, -40, 40); c.hold = sec || 0.3; };
  K.small = function (S) { return S.o.chair === 'down'; };
  K.chairDown = function (S, fx) {
    var o = S.o, c = o.seat, V = S.V, k = S.kit; if (o.chair === 'down') return; o.chair = 'down'; o.chairX = c.x; c.fall = true; c.v = 40; c.a = M.max(4, c.a); c.y = 0; k.halt(V); V.who = 'feast2'; V.y = -30; S.set.near = 78; S.set.far = 92;
    k.play(V, 'fall', 0.3); V.land = 'crouchland'; k.hop(V, c.x + c.dir * (fx === undefined ? 26 : fx), 6, 0.42); sfx('yank', 0.4, 0.9); sfx('silence');
    tw(S, { v: 0 }, 'v', 1, 0.85, null, function () { if (V.clip === 'crouchland' || V.clip === 'fall') k.play(V, 'idle', 0.3); });
  };
  K.chairUp = function (S) { var o = S.o; o.chair = 'up'; o.seat = stool(S.V.x); S.V.who = 'feast'; S.set.near = 96; S.set.far = 112; S.kit.play(S.V, 'idle'); };
  function stool(x) { return { x: x, y: 0, a: 0, v: 0, dir: -1, vx: 0, want: null, hold: 0, cry: 0, was: 0, fall: false, off: false }; }

  // ---------------------------------------------------------------- everything that flies
  function ware(S, dt) {
    var o = S.o, L = o.ware, i, w, n = 0, sh = S.st.cam.sh, on = 0, all = 0; if (o.hang > 0) { o.hang -= dt; return; }
    if (sh > 2.4 && sh > (o.sh || 0) + 0.8) K.hop(S, (S.P.x + S.V.x) / 2, 90, 26 + sh * 15); o.sh = sh;
    for (i = L.length - 1; i >= 0; i--) {
      w = L[i]; if (w.k === 'candle' || w.k === 'sticks') { all++; if (w.lit) on++; }
      if (!w.vy && !w.vx && w.y === 0) continue; w.vy += 520 * dt; w.x += w.vx * dt; w.y += w.vy * dt; w.a += w.va * dt; if (w.y < (w.top || 0)) w.top = w.y;
      if (w.x < X0 || w.x > X1) { if (w.y > 200) L.splice(i, 1); w.out = true; continue; }
      if (w.y >= 0 && w.vy > 0 && !w.out) {
        w.y = 0; if (!w.dead && (w.vy > 135 || w.top < -12 && M.abs(Q.md(w.a + 180, 360) - 180) > 50) && BREAK[w.k] && M.random() < 0.75) { smashOne(S, w, n++ > 2); w.vy = -40; w.top = 0; continue; }
        w.vy = w.vy > 50 ? -w.vy * 0.28 : 0; w.vx *= 0.5; w.va *= 0.4; if (!w.vy) { w.vx = 0; w.va = 0; w.top = 0; w.a = w.dead || w.k === 'bottle' || w.k === 'cup' ? M.round(w.a / 90) * 90 : 0; if (w.a % 360) w.lit = false; if (!n++ && !w.dead) sfx('tick', 1.6, 0.2); }
      }
    }
    if (all) o.lit = on / all;
  }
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
  R.Classic.sets.f_feast.rest = function (S, dt) { if (K.idle) K.idle(S, dt); };      // feast_enter.js
  F.on('feast', {
    ready: function (S) {
      var st = S.st, o = S.o, b; S.set.near = 96; S.set.far = 112; o.seat.x = S.V.x; S.V.who = 'feast'; S.kit.play(S.V, 'idle'); KIND.forEach(function (k) { var q = o.lids[k]; q.x = q.lid.x = spot(S, k, null); });
      if (R.Art.feastHost) R.Art.feastHost.level = 0.92; b = st.behind = ghostChair(S); st.tick = function () { if (S.fort && S.fort.id === 'feast') { if (!st.behind) st.behind = b; tick(S); } };
    },
    // the state of the fight, in the place: heavy blows serve a dish; his glass runs low; the cloth tears, the lights go
    hit: function (S, f, r) { if (f.over && r.dish && S.o.dish[r.dish.k] !== r.won) K.take(S, r.dish.k, r.won); },
    turn: function (S, f, r) {
      var o = S.o, k = r.won === 'p' ? r.p : r.r, a = f.r.hp / (f.r.max || f.r.hpMax || 20), n = 3 - M.ceil(cl(a, 0, 1) * 3), i; if (R.Art.feastHost) R.Art.feastHost.level = 0.14 + 0.78 * cl(a, 0, 1);
      if (f.dish) KIND.forEach(function (q) { if (f.dish[q] && o.dish[q] !== f.dish[q]) K.take(S, q, f.dish[q]); });
      if (n > (o.step || 0)) { o.step = n; K.snuff(S, S.mid + (n & 1 ? -60 : 60), 90); o.dim = M.max(o.dim, n - (o.chand.down ? 0 : 1)); if (o.bare.length < n) K.tear(S, S.mid + (n & 1 ? 34 : -40), 26 + 10 * n); if (n === 2 && !o.chand.down) K.chandelier(S, cl(S.mid + (S.mid > 180 ? -120 : 120), 50, 310)); }
      i = f.p.hp / (f.p.max || f.p.hpMax || 20); if (i < 0.4 && !o.low) { o.low = true; K.snuff(S, S.P.x, 70); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
