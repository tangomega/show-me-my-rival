// SHOW ME MY RIVAL 2.0 - THE WAKE: the place, its box, and how both change. A cut through the ground, as if a doll's house had been sawn open: a line of sky with a few who
// mourn, black earth with roots and old boxes, and in it one long hole full of light, open to the sky in the middle (x 140..220), dug on under the earth to both sides.
//
// ---- S.o, WHAT MOVES MAY CHANGE (all of it is new in each fight; turn() below changes some of it by itself)
//   roof: [0, 0]     0 whole .. 1 fallen in: the earth over the left (x 34..82) and the right end (x 278..326). Light comes in there from then on.   R.WakeBox.roof(0 | 1) lets it come down, clods and all
//   cave: [0, 0]     0 .. 1 the end wall, left and right, has slid into the grave as a heap (up to 74 wide, 62 high)                                 R.WakeBox.cave(0 | 1, how far)
//   earth: 0         0 .. 1 loose earth on the floor, up over your shins (drawn before the bodies)
//   pour: null       { x, k } earth that is shovelled in from above at x, k 0 .. 1 how much. null: none
//   shut: 0          0 .. 1 how far the light from above has gone
//   mourn: 9         how many still stand up there. Make it less and the next one turns and leaves.   look: null   the x they look at (null: down, before themselves)   hats: 0 .. 1 they take them off
//   furrow: []       [x0, x1, x0, x1 ...] what the box has dragged into the floor; it adds to it by itself
//   coffin           THE BOX, see below.       second   a rotten one in the wall of the grave at the right (x 300, 58 up), dull; R.WakeBox.knock(d) and it goes to pieces
//   flash            as everywhere
//
// ---- THE BOX: S.o.coffin = { who: 'p' | 'r' | null whose strap it hangs on, mode, x, y (its middle, the floor is 0, up is negative), a (0 upright, + its head tips to the right, in radians), vx, vy, va,
//      open 0 .. 1 the lid, front: true draws it before the bodies, tight 0 .. 1 how hard the strap pulls, len the strap's length, hide }        It is 50 long, 22 wide. It has weight: it comes late and stops late.
//   mode 'back'  on the back of who      'free'  a thing with weight: it falls, tips, bounces, slides, lies; if who is set, the strap (len) drags it behind him      'held'  it is where the move puts it      'swing'  it flies round who on the strap
//   R.WakeBox (all of it works on the fight that is on; sec in seconds, angles of a swing as seen by one who looks along d: 0 ahead, PI / 2 up, PI behind, -PI / 2 down):
//     .give(who, now)               on the back of 'p' | 'r' | an actor. It gets there in its own time; now: at once.   S.o.coffin.who tells whose it is
//     .drag(who, len)               off the back and behind him on the strap (len 30)           .strap(who | null, len)   only who holds the strap; the box stays what it is
//     .drop()                       let go of it: it falls from where it is, nobody holds it     .toss(vx, vy, va)         the same with a push (300, -200, 6 is a strong throw)
//     .swing(who, { d, from, to, r: 36, sec, ease, up: 30, front, then: 'back' | 'free' | 'held' })     round him, its foot outwards. It never goes through the floor. Returns sec
//     .move(x, y, a, sec, ease)     carry it there ('held' from now on)                           .stand(x, sec)            on its end at x, upright, and then left alone
//     .topple(d, force)             push it over to the side d                                     .kick(vx, vy, va)         a push while it stays what it is
//     .open(u, sec)                 the lid                                                        .ride(who, off) .unride()  he stands on it as it lies, and goes where it goes
//     .top(x)                       how high its upper side is at x (y, negative) or 0             .at(u, v)                 a point of it in the world: u -11 .. 11 across, v -25 foot .. 25 head
//     .hits(actor, pad)             does it touch him now                                          .speed()                  how fast its middle is
//     .burst(x, y, sec, must)       a great blow as one drawing: a black page torn open at x, y; not twice in 4.5 s unless must         .gasp(v)  those above start, crows fly up (0 .. 1)
//     .hush = true                  no sound, dust or shaking from it (it is false again in each new fight)
//   When a move ends, leave it with .give(who) (it finds its way) or lying where it fell; both are fine. .settle() does what is right for its who.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.place) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Grit, cl = H.cl, W = R.WakeBox = {}, S = null;
  var ROOF = -78, TOP = -122, SKY = -168, X0 = 5, X1 = 355, MX = 180, MW = 40, LX = -40, WW = 440, UP = 300, DN = 130;

  // ================================================================ the ground
  function gap(K, x, y, cx, hw) { return M.abs(x - cx + (K.big(3, y + cx, 21) - 0.5) * 9) - hw - (ROOF - y) * 0.05 - (K.big(x, y, 6) - 0.5) * 6; }       // < 0: open to the sky
  function hole(K, x, y, all) {                                       // > 0: air, about so far from the edge
    var r = ROOF + (K.big(x, 3, 30) - 0.5) * 20 + (K.big(x, 9, 9) - 0.5) * 11 + (K.big(x, 5, 4) - 0.5) * 4, w = (K.big(4, y, 15) - 0.5) * 16 + (K.big(9, y, 5) - 0.5) * 5, e = M.max(0, -y - 44), d;
    if (y >= 0) return -1; d = M.min(y - r, x - X0 - 3 + w - e * e * 0.012, X1 - 3 - x + w - e * e * 0.012);
    if (y < r + 6) { d = M.max(d, M.min(6, -gap(K, x, y, MX, MW))); if (all) d = M.max(d, M.min(6, -gap(K, x, y, 58, 22)), M.min(6, -gap(K, x, y, 302, 22))); }
    return d;
  }
  // old boxes, askew: [x, y, half length, how it lies in degrees, tone of its edge]
  var OLD = [[22, 34, 21, 78, 4], [92, 62, 24, 112, 3], [150, 30, 17, 86, 3], [216, 54, 25, 66, 3], [292, 28, 20, 100, 4], [346, 60, 22, 60, 3], [-14, -46, 20, 12, 4], [378, -40, 21, -16, 4], [118, 96, 22, 84, 2], [262, 98, 23, 108, 2], [26, -99, 16, 78, 4], [106, -100, 19, 98, 4], [256, -99, 18, 81, 4], [336, -101, 17, 102, 4], [388, 24, 16, 88, 3], [-22, 70, 20, 100, 3]];
  function shapeAt(u, v, h) { var k = 11 / 25, w = v > h * 0.36 ? h * k + (h * 0.26 - h * k) * (v - h * 0.36) / (h * 0.64) : h * 0.27 + (h * k - h * 0.27) * (v + h) / (h * 1.36); return M.min(w - M.abs(u), (h - M.abs(v))); }      // > 0 inside a box of that half length
  function old(x, y) { var i, b, c, s, u, v, d; for (i = 0; i < OLD.length; i++) { b = OLD[i]; if (M.abs(x - b[0]) > b[2] + 2 || M.abs(y - b[1]) > b[2] + 2) continue; c = M.cos(b[3] * PI / 180); s = M.sin(b[3] * PI / 180); u = (x - b[0]) * c + (y - b[1]) * s; v = (x - b[0]) * s - (y - b[1]) * c; d = shapeAt(u, v, b[2]); if (d > -1.6) return [d, u, v, b[4], i]; } return null; }
  var STONES = []; (function () { for (var i = 0; i < 46; i++) STONES.push([LX + G.h(i, 1, 81) * WW, i % 3 ? 8 + G.h(i, 2, 81) * 110 : -116 + G.h(i, 2, 81) * 34, 1.5 + G.h(i, 3, 81) * 4.5, 1 + G.h(i, 4, 81) * 2.4]); })();
  function stone(x, y) { for (var i = 0, q, d; i < STONES.length; i++) { q = STONES[i]; if (M.abs(y - q[1]) > 5 || M.abs(x - q[0]) > 7) continue; d = (x - q[0]) * (x - q[0]) / q[2] / q[2] + (y - q[1]) * (y - q[1]) / q[3] / q[3]; if (d < 1) return y < q[1] - q[3] * 0.1 ? 3 : 1; } return -1; }
  // roots: lines that wander down from the grass
  var ROOT = []; (function () { var i, x, y, q, n, dx; for (i = 0; i < 26; i++) { x = LX + 8 + i * 17 + G.h(i, 1, 83) * 12; if (M.abs(x - MX) < 46) continue; y = TOP; q = []; n = 12 + G.h(i, 2, 83) * 30; dx = 0; while (n-- > 0) { dx = cl(dx + (G.h(i, n, 84) - 0.5) * 1.6, -1.4, 1.4); q.push([x, y]); x += dx; y += 1.4; } ROOT.push(q); } })();
  function rootMap(w, h, x0, y0) { var a = new Uint8Array(w * h); ROOT.forEach(function (q, i) { q.forEach(function (p, j) { var X = M.round(p[0] - x0), Y = M.round(p[1] - y0), t = j < q.length * 0.4 ? 2 : 1, k; for (k = 0; k < t; k++) if (X + k >= 0 && X + k < w && Y >= 0 && Y < h) { a[Y * w + X + k] = 1; if (Y + 1 < h) a[(Y + 1) * w + X + k] = 1; } }); }); return a; }

  function build(K) {
    var RM = rootMap(WW, UP, LX, -UP), q = {};
    function earth(all) {
      return function (X, Y, v) {
        var x = X + LX, y = Y - UP, f = K.fl(X + v * 40, Y + v * 9), s = K.st(X + v * 17, Y + v * 29), g, d, b, t;
        g = TOP + (K.big(x, 6, 40) - 0.5) * 4 + (f > 0.72 ? -2 : 0) - (M.abs(M.abs(x - MX) - MW - 9) < 9 ? 4 : 0);        // the grass, with a heap of dug earth at each lip
        if (y < g) return -1;
        d = hole(K, x, y, all) + (f - 0.5) * 2.4; if (d > 0) return RM[Y * WW + X] && d < (all ? 7 : 26) ? 0 : -1;
        if (y < g + 2) return f > 0.3 ? 4 : 0;
        if (RM[Y * WW + X]) return s > 0.24 ? 4 : 2;
        b = old(x, y); if (b) return paintOld(b, f, s);
        t = stone(x, y); if (t >= 0) return f > 0.2 ? t : 0;
        if (d > -2.6) return 0; if (d > -5 && f > 0.62) return 2;                                                       // the crust along the cut
        return s > 0.975 ? 2 : s > 0.92 || s < 0.03 ? 1 : 0;
      };
    }
    function paintOld(b, f, s) { var d = b[0]; if (d < 0) return 0; if (d < 1.5) return f > 0.16 ? b[3] : 0; if (d < 2.6) return 0; if (d < 3.4 && f > 0.5) return M.max(1, b[3] - 2); return s > 0.88 ? 2 : (b[1] + 60) % 6 < 0.8 && f > 0.3 ? 1 : 0; }
    function cone(K, x, y, cx, hw, k, v, f) { return M.abs(x - cx) - hw - (y - TOP) * k + (K.big(x + v * 31, y, 10) - 0.5) * 13 + (f - 0.5) * 8; }
    // what stands behind the two of them: the far wall of the grave, cut with a spade, and the light that has fallen on it
    function wall(all) {
      return function (X, Y, v) {
        var x = X + LX, y = Y - UP, f = K.fl(X + v * 40, Y), s = K.st(X + v * 17, Y + v * 29), a = M.abs(x - MX), d, l, far, t, b;
        if (y > -1) return 0; if (y < TOP + 6 + (K.big(x + v * 9, 7, 16) - 0.5) * 22 + (f - 0.5) * 10) return -1;
        d = cone(K, x, y, MX, 33, 0.2, v, f); if (all) { l = M.min(cone(K, x, y, 58, 15, 0.12, v, f), cone(K, x, y, 302, 15, 0.12, v, f)); if (l < d) d = l; }
        far = cl((a - 70) / 100, 0, 1); b = y + (K.big(x, 2, 26) - 0.5) * 14; b = ((b % 21) + 21) % 21;                  // the layers of the ground
        if (d < -9) t = s > 0.94 ? 4 : s < 0.05 ? 4 : y < -58 + (K.big(x + v * 13, 3, 22) - 0.5) * 46 + (f - 0.5) * 16 && s > 0.2 ? 6 : 5; else if (d < 2) t = s > 0.52 ? 5 : s < 0.12 ? 3 : 4; else if (y < -52 + (K.big(x + v * 13, 8, 17) - 0.5) * 22 + (f - 0.5) * 10) t = s > 0.8 ? 3 : s < 0.3 ? 1 : 2; else t = s > 0.62 + far * 0.34 ? 4 : s < 0.12 + far * 0.36 ? 2 : 3;
        if (b < 1.3 && f > 0.42) t -= 2; else if (b < 5 && b > 1.3 && d > 2 && s > 0.5) t = M.max(1, t - 1);
        if (((x + M.floor(y / 21) * 7) % 13 + 13) % 13 < 1 && b > 3 && b < 15 && f > 0.5) t -= 1;                         // the marks of the spade
        if (y > -7 - f * 4) t -= 1; return M.max(1, t);
      };
    }
    q.earth = K.sheets(WW, UP, earth(false)); q.earthB = K.sheets(WW, UP, earth(true)); q.wall = K.sheets(WW, UP, wall(false)); q.wallB = K.sheets(WW, UP, wall(true));
    function round(X, Y, z) { var w = X / 220; return K.big(X, Y, z) * (1 - w) + K.big(X - 220, Y, z) * w; }
    q.sky = K.sheets(220, UP, function (X, Y, v) {                      // pale over the ground; above it the clouds hang, torn, and it gets dark towards the top
      var y = Y - UP, f = K.fl(X + v * 23, Y), s = K.st(X * 2 + v * 19, Y * 2 + v * 7), c = round(X, y * 1.7, 34), L = (SKY + 16 - y) / 96 + (c - 0.5) * 1.1 + (round(X, y * 2.2, 9) - 0.5) * 0.34 + (f - 0.5) * 0.12;
      if (L < 0.06) return s > 0.86 ? 4 : s < 0.07 ? 3 : y > SKY + 7 && s > 0.4 ? 6 : 5; if (L < 0.14) return f > 0.4 ? 6 : 4;
      return L < 0.32 ? (s > 0.5 ? 4 : 3) : L < 0.5 ? (s > 0.6 ? 3 : 2) : L < 0.74 ? (s > 0.8 ? 3 : s > 0.4 ? 1 : 0) : s > 0.94 ? 1 : 0;
    });
    (function () {                                                     // a dead tree that leans over the hole, and three old crosses
      var a = new Uint8Array(WW * UP), n = 0; function dot(x, y, r) { for (var i = M.floor(-r); i <= r; i++) for (var j = M.floor(-r); j <= r; j++) { var X = M.round(x - LX + i), Y = M.round(y + UP + j); if (X >= 0 && X < WW && Y >= 0 && Y < UP) a[Y * WW + X] = 1; } }
      function bough(x, y, d, len, r, k) { var i, m = M.max(6, len | 0); for (i = 0; i < m; i++) { n++; d += (G.h(n, k, 87) - 0.5) * (k ? 0.4 : 0.1); x += M.cos(d); y += M.sin(d); dot(x, y, r * (1 - i / m * 0.45)); if (k > 0 && k < 3 && i > m * 0.4 && G.h(n, 5, 88) > 0.93) bough(x, y, d + (G.h(n, 6, 88) > 0.5 ? 1 : -1) * (0.5 + G.h(n, 7, 88) * 0.5), len * 0.5, r * 0.55, k + 1); } if (k < 3) { bough(x, y, d - 0.5, len * 0.66, r * 0.55, k + 1); bough(x, y, d + 0.42, len * 0.6, r * 0.5, k + 1); } }
      bough(84, TOP + 6, -1.34, 50, 3.4, 0);
      [[292, 24, -0.1], [312, 17, 0.14], [30, 20, 0.12]].forEach(function (c) { for (var i = 0; i < c[1]; i++) { dot(c[0] + c[2] * i, TOP + 2 - i, 1.5); if (i === (c[1] * 0.68 | 0)) for (var j = -6; j <= 6; j++) dot(c[0] + c[2] * i + j, TOP + 2 - i + j * c[2], 1.4); } });
      q.tree = K.sheets(WW, UP, function (X, Y, v) { return a[Y * WW + X] ? (K.fl(X + v * 40, Y) > 0.93 ? 2 : 0) : -1; });
    })();
    q.low = K.sheets(WW, DN, function (X, Y, v) {
      var x = X + LX, y = Y, f = K.fl(X + v * 40, Y + v * 9), s = K.st(X + v * 17, Y + v * 29), l = K.st(M.round(X * 0.5) + v * 31, Y * 5 + v * 13), a = M.abs(x - MX), b, t, e = 6 + (K.big(x, 2, 13) - 0.5) * 7;
      if (x < X0 - 2 || x > X1 + 2) e = -9; if (y < 1.5 && e > 0) return a < 74 ? (l > 0.2 ? 6 : 4) : l > 0.45 ? 4 : 2;
      if (y < e) return l > (a < 72 ? 0.38 : 0.74) + y * 0.05 ? (a < 72 ? 5 : 3) : 0;                                   // the light on the bottom, down to where the saw went through
      if (y < e + 1.4 && f > 0.5) return 3; b = old(x, y); if (b) return paintOld(b, f, s); t = stone(x, y); if (t >= 0) return f > 0.2 ? t : 0;
      return s > 0.98 ? 2 : s > 0.92 || s < 0.03 ? 1 : 0;
    });
    q.heap = [0, 1].map(function (side) { return K.sheets(84, 70, function (X, Y, v) { var x = side ? 83 - X : X, y = 70 - Y, f = K.fl(X + v * 23, Y), s = K.st(X + v * 9, Y + v * 17), h = 64 * M.pow(cl(1 - x / 78, 0, 1), 1.25) + (K.big(X, 4 + side, 9) - 0.5) * 13 + (K.big(X, 2, 4) - 0.5) * 5; return y > h ? -1 : y > h - 1.8 ? (f > 0.3 ? 4 : 0) : s > 0.9 ? 3 : s > 0.8 ? 2 : K.big(X, Y, 5) > 0.72 ? 1 : 0; }); });
    q.rubble = K.sheets(66, 20, function (X, Y, v) { var x = M.abs(X - 33), y = 20 - Y, f = K.fl(X + v * 23, Y), h = 13 - x * 0.42 + (K.big(X, 4, 5) - 0.5) * 12; return y > h ? -1 : y > h - 1.7 ? (f > 0.3 ? 5 : 0) : K.st(X + v * 9, Y) > 0.86 ? 3 : 0; });
    q.loose = K.sheets(WW, 24, function (X, Y, v) { var f = K.fl(X + v * 23, Y), h = 15 + (K.big(X, 4, 17) - 0.5) * 12 + (K.big(X, 8, 5) - 0.5) * 5, y = 24 - Y; return y > h ? -1 : y > h - 1.5 ? (f > 0.36 ? 4 : 0) : K.st(X + v * 9, Y) > 0.9 ? 2 : 0; });
    q.dusk = K.sheets(256, UP, function (X, Y, v) { return K.st(X + v * 17, Y + v * 29); }); q.dusk = [0, 1, 2].map(function (v) { return [0.36, 0.62, 0.86].map(function (u) { return K.sheet(256, 230, function (X, Y) { var s = K.st(X + v * 17, Y + v * 29); return s < u ? 0 : -1; }); }); });
    return q;
  }

  // ---------------------------------------------------------------- the ones who came. Long coats and hats, no faces; one has an umbrella, two wear a veil
  var WHO = [[131, 27, 0], [230, 26, 2], [116, 22, 3], [247, 19, 1], [101, 26, 2], [266, 22, 3], [86, 20, 2], [281, 27, 0], [71, 24, 0]], gone = [];
  function mourners(p, o) {
    var i, w, x, y, h, u, b, side, n = o.mourn, st, e, jump, lk = o.look !== null && o.look !== undefined ? o.look : o.coffin ? o.coffin.x : MX; function box(X, Y, w, h) { p.K.fill(p.g, p.m[0], X - p.cx, p.fy + Y, w, h); }
    for (i = 0; i < 9; i++) {
      w = WHO[i]; if (i >= n && !gone[i]) gone[i] = p.t + (n < 9 ? (i - n) * 0.5 : 0); if (i < n) gone[i] = 0; side = w[0] < MX ? -1 : 1; u = gone[i] ? M.max(0, p.t - gone[i] - 0.4) : 0; x = w[0] + side * u * 14; if (o.aside && M.abs(x - o.aside) < 25) x = o.aside + (x < o.aside ? -25 : 25); if (!u) { e = M.max(0, p.t - gasp.t - i * 0.035); x += side * gasp.v * (e < 0.16 ? e / 0.16 * 9 : 9 * M.max(0, 1 - (e - 0.16) / 0.9)); if (e > 0.9 && e < 2.8 && gasp.v) x -= side * 3 * M.sin((e - 0.9) / 1.9 * PI); jump = e < 0.22 ? M.sin(e / 0.22 * PI) * 5 * gasp.v : 0; } else jump = 0; if (u > 13) continue; h = w[1]; st = u > 0 ? M.floor(u * 3.4) & 1 : 0; y = TOP - 2 - st - jump + (M.abs(M.abs(w[0] - MX) - 51) < 9 && !u ? -3 : 0);
      b = u ? side * 2 : H.sgn(lk - x) * (M.abs(lk - x) > 40 ? 2 : 1); figure(box, x, y, h, w[2], b, u > 0, st, u ? 0 : cl((o.hats || 0) * 3 - i * 0.22, 0, 1), M.floor(p.t * 1.1 + i * 1.7) % 5 === 0 ? 1 : 0);
    }
  }
  // one of them: a long coat, a small head, a hat with a wide brim or a tall one. b where the head leans, off 0 .. 1 the hat is taken down before the chest
  function figure(box, x, y, h, kind, b, goes, st, off, nod) {
    var a = b < 0 ? -1 : 1, X = x + b * 0.8, Y = y - h + (goes ? 0 : 1 + nod), i; for (i = 0; i < 4; i++) box(x - 2.5 - i * 0.7, y - h * (0.78 - i * 0.2), 5 + i * 1.4, h * 0.2 + 1); box(x - 3, y - h + 6, 6, 4); if (goes) box(x - 4 + (st ? 2 : -2), y - 1, 3, 3);
    box(X - 1.5, Y + 1, 4, 5);
    if (kind === 1) { box(x + 4, y - h - 9, 1, h + 2); box(x - 10, y - h - 8, 28, 1.5); box(x - 8, y - h - 10, 24, 2); box(x - 5, y - h - 12, 18, 2); box(x - 1, y - h - 13.5, 10, 2); box(x + 3.5, y - h - 16, 1.5, 3); for (i = 0; i < 3; i++) box(x - 10 + i * 13, y - h - 7, 1.5, 1.5); return; }
    if (kind === 3) { box(X - 3, Y, 7, 3); box(X - 4, Y + 3, 3 + (a < 0 ? 3 : 0), 7); box(X + 2 - (a > 0 ? 1 : 0), Y + 3, 3, 7); return; }                  // a veil
    var hx = X + off * a * 5, hy = Y + 1 + off * 11 - M.sin(off * PI) * 3; box(hx - 4.5, hy, 10, 1.5); box(hx - 2.5, hy - (kind === 0 ? 5 : 3), 6, kind === 0 ? 5 : 3); if (kind === 2 && !goes) { box(x + a * 5, y - 14, 1.5, 15); box(x + a * 5 - 1, y - 15, 4, 1.5); }
  }
  W.figure = figure; W.WHO = WHO;
  // they start at a heavy blow and then lean in to see; the crows leave the tree and come back. v 0 .. 1
  var gasp = { t: -9, v: 0 }, CROW = [[112, -201], [96, -178], [131, -190], [74, -196], [292, -148], [313, -142], [148, -176]].map(function (c, i) { return { hx: c[0], hy: c[1], x: c[0], y: c[1], up: 0, i: i }; });
  W.gasp = function (v) { gasp.t = W.t; gasp.v = v = M.min(1, v); if (v < 0.4) return; CROW.forEach(function (c) { if (c.up <= 0 && M.random() < v + 0.1) { c.up = 3.4 + M.random() * 2.4; c.t = 0; c.a = M.random() * 6; c.d = M.random() < 0.5 ? -1 : 1; } }); H.sfx('whoosh_f', 1.9, 0.12); };
  function crows(p) {
    var dt = p.t - (crows.t || 0); crows.t = p.t; if (!(dt > 0 && dt < 0.2)) dt = 0;
    CROW.forEach(function (c) {
      var u, X, Y, n, w; function b(x, y, w, h) { p.K.fill(p.g, p.m[0], X + x, Y + y, w, h); }
      if (c.up > 0) { c.up -= dt; c.t += dt; u = M.min(1, c.t * 1.6) * M.min(1, c.up * 0.8); u = u * u * (3 - 2 * u); X = c.hx + (150 + 62 * M.cos(c.a + c.t * 1.3 * c.d) - c.hx) * u; Y = c.hy + (-196 + 22 * M.sin(c.a * 2 + c.t * 1.9) - c.hy) * u - 16 * M.sin(u * PI); w = X < c.x ? -1 : 1; c.x = X; c.y = Y; X = M.round(X - p.cx); Y = M.round(p.fy + Y); n = M.floor(p.t * 9 + c.i * 1.3) % 3; b(-2, 0, 5, 2); b(w > 0 ? 3 : -3, -1, 2, 2); if (n === 0) { b(-5, -4, 3, 2); b(-3, -2, 2, 2); b(3, -4, 3, 2); b(2, -2, 2, 2); } else if (n === 1) { b(-6, -1, 5, 1); b(3, -1, 5, 1); } else { b(-5, 2, 3, 2); b(-3, 1, 2, 2); b(3, 2, 3, 2); b(2, 1, 2, 2); } return; }
      X = M.round(c.hx - p.cx); Y = p.fy + c.hy; n = M.floor(p.t * 0.8 + c.i * 2.7) % 4 ? 1 : -1; b(-2, -4, 4, 4); b(n > 0 ? 1 : -3, -6, 3, 3); b(n > 0 ? 4 : -5, -5, 2, 1); b(n > 0 ? -4 : 2, -1, 3, 2);
    });
  }
  // the instant of a great blow as one drawing: a black page, torn open where it hits
  function burst(g, p, c) {
    var m = hue(), b = G.beat() % 3, x = c.x - p.cx, y = p.fy + c.y, i, a, r, k = 1 - c.t / c.sec; g.fillStyle = R.Pal.hex[m[0]]; g.fillRect(0, 0, 180, 420); g.fillStyle = R.Pal.hex[m[6]];
    g.beginPath(); for (i = 0; i < 44; i++) { a = i / 44 * PI * 2 + b * 0.05; r = (i & 1 ? 40 : 58 + 120 * M.pow(G.h(i, b, 95), 2.4)) * (0.8 + 0.5 * k); g.lineTo(M.round(x + M.cos(a) * r * 1.15), M.round(y + M.sin(a) * r)); } g.closePath(); g.fill();
    for (i = 0; i < 26; i++) { a = G.h(i, b, 96) * PI * 2; r = 34 + G.h(i, b, 97) * 60; g.fillStyle = R.Pal.hex[m[i % 3 ? 0 : 4]]; for (var j = 0; j < 9; j++) g.fillRect(M.round(x + M.cos(a) * (r + j * 2) * 1.15), M.round(y + M.sin(a) * (r + j * 2)), 2, 1); }
    g.fillStyle = R.Pal.hex[m[5]]; g.fillRect(0, p.fy, 180, 1);
  }
  var bust = null, lastBust = -9;
  // the eye goes in at the contact, and lets go again by itself unless the move has sent it elsewhere
  var bite = null; W.bite = function (z, sec) { var c = S.st.cam; if (bite && c.zf === bite.z) c.zf = bite.z0; bite = { z: z, z0: c.zf, t: sec || 0.2 }; c.zf = z; c.fast = 15; };
  function letgo(dt) { var c = S.st.cam; if (bite && (bite.t -= dt) <= 0) { if (c.zf === bite.z) { c.zf = bite.z0; c.fast = 7; } bite = null; } }
  W.burst = function (x, y, sec, must) { if (!must && W.t - lastBust < 4.5) return; lastBust = W.t; bust = { x: x, y: y, t: 0, sec: sec || 0.12 }; };

  // ================================================================ the picture
  var falls = [];                                                      // earth on its way down: { x, y, vx, vy, s, m }
  function clods(x, y, n, wide, vx, vy) { if (vy === undefined && y < -60 && M.abs(x - MX) < MW - 4) y = TOP + 4; for (var i = 0; i < n; i++) falls.push({ x: x + (M.random() - 0.5) * wide, y: y + (M.random() - 0.5) * 12, vx: (vx || 0) + (M.random() - 0.5) * 70, vy: (vy || 0) - M.random() * 40, s: 1 + M.random() * M.random() * 8, d: M.random() * 0.16 }); if (falls.length > 160) falls.splice(0, falls.length - 160); }
  W.clods = clods; W.TOP = TOP;
  function stepFalls(dt) { var i, c, o = S && S.o; if (o && o.pour && o.pour.k > 0 && M.random() < o.pour.k * dt * 40) clods(o.pour.x, TOP + 2, 1 + (M.random() * 2 | 0), 16); for (i = falls.length - 1; i >= 0; i--) { c = falls[i]; if ((c.d -= dt) > 0) continue; c.vy += 420 * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.y > 0) { if (c.s > 4 && c.vy > 60) { c.y = 0; c.vy *= -0.28; c.vx *= 0.5; c.s *= 0.6; } else falls.splice(i, 1); } } }
  function drawFalls(p, big) { falls.forEach(function (c) { if (c.d > 0 || (c.s > 4) !== big) return; var s = c.s; p.K.fill(p.g, p.m[0], c.x - p.cx - s / 2, p.fy + c.y - s, s + 1, s); if (s > 2.4) p.K.fill(p.g, p.m[4], c.x - p.cx - s / 2 + 1, p.fy + c.y - s, s * 0.6, 1); }); }
  function pieces(p, a, b, y, h, f) { var o = p.o, l = o.roof[0] >= 1, r = o.roof[1] >= 1, x = LX - p.cx + (f || 0); function part(q, u, w) { p.g.drawImage(q[p.v].get(p.hue), u, 0, w, h, x + u, p.fy + y, w, h); } if (l === r) { part(l ? b : a, 0, WW); return; } part(l ? b : a, 0, 150); part(r ? b : a, 150, WW - 150); }
  var arena = G.place({
    id: 'wake', bounds: [0, 360], flakes: 0, wind: 0, snug: false, build: build, rush: function (p) { var m = p.m; return [m[5], m[4], m[3], m[6], m[2]]; },      // he is black: where the place smears, it stays pale
    back: function (p) {
      var g = p.g, q = p.q, K = p.K, o = p.o, v = p.v, i, x, y, a;
      x = M.round(-K.md(p.cx * 0.35, 220)); g.drawImage(q.sky[v].get(p.hue), x, p.fy - UP); g.drawImage(q.sky[v].get(p.hue), x + 220, p.fy - UP);
      g.drawImage(q.tree[v].get(p.hue), LX - p.cx, p.fy - UP); crows(p); mourners(p, o);
      g.save(); g.beginPath(); g.rect(0, p.fy + TOP - 20, 180, 20 - TOP); g.clip(); pieces(p, q.wall, q.wallB, -UP, UP, M.round((p.cx + 90 - MX) * 0.12)); g.restore();      // the far wall stands a little deeper than the cut
      if (o.shut > 0.08) { i = o.shut > 0.72 ? 2 : o.shut > 0.4 ? 1 : 0; for (y = 230; y < 470; y += 230) g.drawImage(q.dusk[v][i].get(p.hue), -K.md(p.cx, 76), p.fy - y); }      // the dusk takes the sky as well
      pieces(p, q.earth, q.earthB, -UP, UP, 0);
      for (i = 0; i < 26; i++) {                                        // what comes down with it: dust, always down
        a = G.h(i, 3, 92); y = K.md(a * 118 + p.t * (8 + G.h(i, 4, 92) * 14), 118) - 118; x = MX + (G.h(i, 5, 92) - 0.5) * (70 + (y + 118) * 0.4) + M.sin(p.t * 0.9 + i) * 4; if (y < -3) K.fill(g, i % 3 ? p.m[0] : p.m[3], x - p.cx, p.fy + y, 1 + (i % 4 === 0 ? 1 : 0), 1); }
    },
    floor: function (p) {
      var g = p.g, q = p.q, K = p.K, o = p.o, i, f = o.furrow, x;
      K.fill(g, p.m[0], 0, p.fy, 180, 260); g.drawImage(q.low[p.v].get(p.hue), LX - p.cx, p.fy);
      for (i = 0; i + 1 < f.length; i += 2) { x = M.min(f[i], f[i + 1]) - p.cx; K.fill(g, p.m[0], x, p.fy, M.abs(f[i + 1] - f[i]), 3); K.fill(g, p.m[4], x + 2, p.fy + 3, M.max(1, M.abs(f[i + 1] - f[i]) - 5), 1); }
      for (i = 0; i < 2; i++) { if (o.cave[i] > 0.02) { x = i ? X1 + 3 - 84 * (0.3 + 0.7 * o.cave[i]) : X0 - 3 - 84 * (0.7 - 0.7 * o.cave[i]); g.drawImage(q.heap[i][p.v].get(p.hue), 0, 0, 84, M.round(70 * o.cave[i]), M.round(x - p.cx), p.fy - M.round(70 * o.cave[i]), 84, M.round(70 * o.cave[i])); }
        if (o.roof[i] >= 1) g.drawImage(q.rubble[p.v].get(p.hue), (i ? 302 : 58) - 33 - p.cx, p.fy - 19); }
      drawFalls(p, false);
    },
    front: function (p) { var o = p.o, h; drawFalls(p, true); if (o.earth > 0.02) { h = M.round(18 * o.earth); p.g.drawImage(p.q.loose[p.v].get(p.hue), 0, 0, WW, h, LX - p.cx, p.fy - h + 2, WW, h); } }
  });

  // ================================================================ the box: a stiff thing with weight
  var HL = 25, POLY = [-6.5, -25, 6.5, -25, 11, 9, 6.5, 25, -6.5, 25, -11, 9], GRAV = 640;
  function newBox(z) { return { who: null, mode: 'free', x: MX, y: -25 * (z || 1), a: 0, vx: 0, vy: 0, va: 0, z: z || 1, open: 0, front: false, tight: 0, len: 30, hide: false, still: 0, job: null, rider: null, off: 0, lx: 0, ropes: 0 }; }
  function act(w) { return w === 'p' ? S.P : w === 'r' ? S.V : w || null; }
  function name(w) { return !w ? null : typeof w === 'string' ? w : w === S.P ? 'p' : 'r'; }
  function pt(b, u, v) { var c = M.cos(b.a), s = M.sin(b.a), z = b.z; return [b.x + (u * c + v * s) * z, b.y + (u * s - v * c) * z]; }
  function low(b) { var i, q, m = -999; for (i = 0; i < 12; i += 2) { q = pt(b, POLY[i], POLY[i + 1])[1]; if (q > m) m = q; } return m; }
  function P7(a) { return R.Rig7.stateOf(a).P; }
  function dirOf(a) { return a.flip ? -1 : 1; }
  function hand(a) { var q = P7(a), f = dirOf(a); return [a.x + f * q[11], a.y - q[12]]; }
  function neck(a) { var q = P7(a), f = dirOf(a); return [a.x + f * q[2], a.y - q[3]]; }
  W.hand = hand; W.neck = neck;
  // where it belongs on somebody's back
  function seat(a, o) {
    var q = P7(a), f = dirOf(a), me = a === S.P, lean = M.atan2(q[2] - q[0], M.max(3, q[3] - q[1])) * 0.75, up = me ? q[3] + 6 : q[3] - 4; lean = cl(lean, -1.3, 1.3);
    o[2] = f * (lean + (me ? 0.12 : 0.05)); o[0] = a.x + f * (q[2] - (me ? 9.5 : 12.5) - M.sin(lean) * 4); o[1] = a.y - M.max(9, up); return o;
  }
  var ST = [0, 0, 0];
  function bump(b, v, x) { if (W.hush || b.still > 0.4 || v < 46 || !S) return; var k = S.kit, u = cl(v / 330, 0.1, 1.2) * (b.z < 1 ? 0.6 : 1); if (W.t - (b.lb || -9) < 0.09) return; b.lb = W.t; H.sfx('stone', 0.62 - u * 0.2, 0.35 + u * 0.6); H.sfx('land', 0.7 - u * 0.25, 0.3 + u * 0.7); if (u > 0.3) { k.shake(1 + u * 4); k.puff(x - 9, -60 * u, u > 0.5); k.puff(x + 9, 60 * u, u > 0.5); } if (u > 0.55) { k.kick(0, 3 + 4 * u); clods(b.x, ROOF + 4, 3 + u * 7 | 0, 90); if (S.st.fx) H.stone(S, x, -2, 5 + u * 8 | 0, b.vx || 1); } }
  function solid(b, h) {                                               // one short step of a thing that falls
    var i, q, rx, ry, vx, vy, j, jt, I = 250 * b.z * b.z, mu = b.rider ? 0.16 : 0.62, hit, n, wall;
    b.vy += GRAV * h; b.x += b.vx * h; b.y += b.vy * h; b.a += b.va * h; b.va *= 1 - 0.5 * h; b.vx *= 1 - 0.15 * h;
    for (i = 0; i < 12; i += 2) {
      q = pt(b, POLY[i], POLY[i + 1]); rx = q[0] - b.x; ry = q[1] - b.y;
      if (q[1] > 0) { vx = b.vx - b.va * ry; vy = b.vy + b.va * rx; if (vy > 0) { n = 1 + rx * rx / I; hit = vy > 60 ? 0.16 : 0; j = -(1 + hit) * vy / n; jt = -vx / (1 + ry * ry / I); jt = cl(jt, mu * j, -mu * j); bump(b, vy, q[0]); b.vy += j; b.vx += jt; b.va += (rx * j - ry * jt) / I; } b.y -= q[1] * 0.5; if (M.abs(b.vx) > 14) furrow(b, q[0]); }
      wall = q[0] < X0 + 4 ? 1 : q[0] > X1 - 4 ? -1 : 0; if (wall) { vx = b.vx - b.va * ry; if (vx * wall < 0) { j = -1.2 * vx / (1 + ry * ry / I); if (M.abs(vx) > 60) bump(b, M.abs(vx), q[0]); b.vx += j; b.va -= ry * j / I; } b.x += wall * 0.4; }
    }
  }
  function furrow(b, x) { var f = S.o.furrow, n = f.length; if (b.z < 1 || x < X0 + 6 || x > X1 - 6) return; if (n && W.t - (b.ft || -9) < 0.2) { f[n - 2] = M.min(f[n - 2], x); f[n - 1] = M.max(f[n - 1], x); } else { f.push(x, x + 1); if (f.length > 16) f.splice(0, 2); } b.ft = W.t; }
  function spring(b, t, h, k, c) { b.vx += ((t[0] - b.x) * k - b.vx * c) * h; b.vy += ((t[1] - b.y) * k - b.vy * c) * h; b.va += (R.Rig7.C.near(0, (t[2] - b.a) * 180 / PI) * PI / 180 * k * 0.7 - b.va * c * 0.7 + b.vx * -0.012 * k * 0.02) * h; b.x += b.vx * h; b.y += b.vy * h; b.a += b.va * h; }
  function step(b, dt) {
    var n = M.max(1, M.ceil(dt * 240)), h = dt / n, i, a = b.who && act(b.who), q, r, d, dx, dy, v, u, j = b.job, x = b.x, y = b.y, an = b.a;
    if (b.mode === 'stuck') return;
    if (b.mode === 'back' && a) {
      seat(a, ST); if (M.abs(ST[0] - b.x) > 110 || b.now) { b.x = ST[0]; b.y = ST[1]; b.a = ST[2]; b.vx = b.vy = b.va = 0; b.now = false; }
      for (i = 0; i < n; i++) spring(b, ST, h, b.slow > 0 ? 60 : 210, b.slow > 0 ? 11 : 19); if (b.slow > 0) b.slow -= dt; v = low(b); if (v > 0) { b.y -= v; if (b.vy > 0) b.vy *= -0.1; } b.tight = 1;
    } else if (b.mode === 'free') {
      if (a) { q = hand(a); r = pt(b, 0, HL); d = M.hypot(q[0] - r[0], q[1] - r[1]); b.tight = cl((d - b.len + 5) / 5, 0, 1); if (d > b.len + 1) b.still = 0; }
      if (b.still < 0.4 || M.abs(b.vx) + M.abs(b.vy) > 26) for (i = 0; i < n; i++) {
        if (a) { r = pt(b, 0, HL); dx = q[0] - r[0]; dy = q[1] - r[1]; d = M.hypot(dx, dy) || 1; if (d > b.len) { u = M.min(90, d - b.len) * 95 * h; dx /= d; dy /= d; b.vx += dx * u; b.vy += dy * u * 0.6; b.va += ((r[0] - b.x) * dy - (r[1] - b.y) * dx) * u / 250; b.vx *= 1 - 1.6 * h; if (d > b.len + 46) { b.x += dx * (d - b.len - 46); } } }
        solid(b, h); }
      v = M.abs(b.vx) + M.abs(b.va) * 12; if (v < 7 && low(b) > -0.6) { b.still += dt; if (b.still > 0.25) { b.vx = b.vy = b.va = 0; } } else b.still = 0;
    } else if (j) {
      j.t += dt; u = cl(j.t / j.sec, 0, 1); v = j.ease ? j.ease(u) : u * u * (3 - 2 * u); j.fn(b, v, dt); i = low(b); if (i > 0) { b.y -= i; if (j.scrape) j.scrape(b); }
      if (dt > 0) { b.vx = (b.x - x) / dt; b.vy = (b.y - y) / dt; b.va = R.Rig7.C.near(0, (b.a - an) * 180 / PI) * PI / 180 / dt; }
      if (u >= 1) { b.job = null; if (j.end) j.end(b); }
    } else if (dt > 0) { b.vx = (b.x - (b.ox === undefined ? b.x : b.ox)) / dt; b.vy = 0; }
    b.ox = b.x; b.lv = M.hypot(b.vx, b.vy);
    if (b.lid) { b.lid.t += dt; u = cl(b.lid.t / b.lid.sec, 0, 1); b.open = b.lid.a + (b.lid.b - b.lid.a) * u * u * (3 - 2 * u); if (u >= 1) b.lid = null; }
    if (b.rider) { a = b.rider; if (a.hidden) return; a.x = a.px = b.x + b.off; a.y = W.top(a.x); a.airborne = true; }
  }
  function B() { return S && S.o.coffin; }
  function set(b, m) { b.mode = m; b.job = null; b.still = 0; b.now = false; }
  W.t = 0; W.moves = R.WakeMoves = R.WakeMoves || [];                                               // every blow says here for whom it is: { cell, who, id, heavy, forms: ['he', 'you'] } who carries the box when it begins
  W.stage = function () { return S; };
  W.give = function (w, now) { var b = B(), a = act(w); b.who = name(a); set(b, a ? 'back' : 'free'); b.front = false; b.slow = now ? 0 : 0.35; b.now = !!now; b.rider = null; };
  W.strap = function (w, len) { var b = B(); b.who = name(act(w)); if (len) b.len = len; b.still = 0; if (b.mode === 'back' && !b.who) set(b, 'free'); };
  W.drag = function (w, len) { var b = B(); b.who = name(act(w)); b.len = len || 30; set(b, 'free'); b.front = false; };
  W.drop = function () { var b = B(); b.who = null; set(b, 'free'); };
  W.toss = function (vx, vy, va) { var b = B(); b.who = null; set(b, 'free'); b.vx = vx; b.vy = vy; b.va = va || 0; };
  W.kick = function (vx, vy, va) { var b = B(); b.vx += vx; b.vy += vy || 0; b.va += va || 0; b.still = 0; };
  W.topple = function (d, f) { var b = B(); set(b, 'free'); b.va += d * (f || 2.2); b.vx += d * (f || 2.2) * 9; };
  W.swing = function (w, q) {
    var b = B(), a = act(w), d = q.d || dirOf(a), r = q.r || 36, y0 = q.up === undefined ? 30 : q.up, r0 = null, p0, sec = q.sec || 0.4; b.who = name(a); set(b, 'swing'); b.front = !!q.front; b.tight = 1;
    b.job = { t: 0, sec: sec, ease: q.ease || function (u) { return u * u * (2.2 - 1.2 * u); }, fn: function (b, v, dt) {
      var px = a.x + d * (q.x || 0), py = a.y - y0, th = q.from + (q.to - q.from) * v, X = px + M.cos(th) * d * r, Y = py - M.sin(th) * r, A = M.atan2(-M.cos(th) * d, -M.sin(th)), u; if (!p0) p0 = [b.x, b.y, b.a];
      r0 = r0 === null ? 0 : r0 + dt; u = cl(r0 / M.min(0.14, sec * 0.4), 0, 1); b.x = p0[0] + (X - p0[0]) * u; b.y = p0[1] + (Y - p0[1]) * u; b.a = p0[2] + R.Rig7.C.near(0, (A - p0[2]) * 180 / PI) * PI / 180 * u;
    }, scrape: function (b) { if (M.abs(b.vx) > 60) { furrow(b, b.x); if (M.random() < 0.3) S.kit.puff(b.x, b.vx * 0.2, false); } }, end: function (b) { if (q.then === 'back') W.give(a); else if (q.then !== 'held') { b.mode = 'free'; if (q.then === 'loose') b.who = null; b.front = false; } else b.mode = 'held'; } }; return sec;
  };
  W.move = function (x, y, a, sec, ease, end) { var b = B(), p = null; set(b, 'held'); if (!(sec > 0)) { b.x = x; b.y = y; b.a = a; b.vx = b.vy = b.va = 0; return; } b.job = { t: 0, sec: sec, ease: ease, fn: function (b, v) { if (!p) p = [b.x, b.y, b.a, R.Rig7.C.near(0, (a - b.a) * 180 / PI) * PI / 180]; b.x = p[0] + (x - p[0]) * v; b.y = p[1] + (y - p[1]) * v; b.a = p[2] + p[3] * v; }, end: end }; };
  W.stand = function (x, sec) { var b = B(); b.who = null; W.move(x, -25, 0, sec || 0.3, null, function (b) { b.mode = 'free'; b.vx = b.va = 0; b.vy = 60; b.a = 0; }); };
  W.open = function (u, sec) { var b = B(); if (sec > 0) b.lid = { t: 0, sec: sec, a: b.open, b: u }; else { b.open = u; b.lid = null; } };
  W.ride = function (w, off) { var b = B(); b.rider = act(w); b.off = off === undefined ? 0 : off; b.still = 0; };
  W.unride = function () { B().rider = null; };
  W.at = function (u, v) { return pt(B(), u, v); };
  W.top = function (x) { var b = B(), i, j, p, q, m = 0, y; for (i = 0; i < 12; i += 2) { j = (i + 2) % 12; p = pt(b, POLY[i], POLY[i + 1]); q = pt(b, POLY[j], POLY[j + 1]); if ((p[0] - x) * (q[0] - x) <= 0 && p[0] !== q[0]) { y = p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); if (y < m) m = y; } } return m; };
  W.hits = function (a, pad) { var b = B(), c = M.cos(b.a), s = M.sin(b.a), h, dx, dy; pad = pad || 0; for (h = 6; h < (a === S.P ? 36 : 58); h += 6) { dx = a.x - b.x; dy = a.y - h - b.y; if (shapeAt(dx * c + dy * s, dx * s - dy * c, HL) > -5 - pad) return true; } return false; };
  W.speed = function () { return B().lv || 0; };
  W.settle = function () { var b = B(); if (b.who) { if (b.mode !== 'back') W.give(b.who); } else if (b.mode !== 'free') W.drop(); b.front = false; b.rider = null; };
  W.roof = function (i) { var o = S.o; if (o.roof[i] >= 1) return; o.roof[i] = 1; clods(i ? 302 : 58, ROOF - 4, 44, 46); S.kit.shake(6); H.sfx('guard_break', 0.45, 0.8); H.sfx('stone', 0.4); H.sfx('gust', 0.7, 0.5); S.kit.puff(i ? 296 : 52, -70, true); S.kit.puff(i ? 308 : 64, 70, true); };
  W.cave = function (i, u, sec) { var o = S.o, c = o.cave, E = R.Engine; if (u === undefined) u = 1; if (E.tween) E.tween(c, i, u, sec || 0.7, 'out'); else c[i] = u; clods(i ? 340 : 20, -50, 30, 50, i ? -60 : 60); S.kit.shake(4); H.sfx('stone', 0.42); H.sfx('shove', 0.5, 0.8); };
  W.knock = function (d) { var b = S.o.second; if (b.mode !== 'stuck') return; clods(b.x, -60, 22, 36); H.stone(S, b.x, -56, 16, d); H.stone(S, b.x, -50, 10, -d); H.sfx('guard_break', 0.7, 0.6); H.sfx('crack', 0.6, 0.7); b.mode = 'gone'; b.hide = true; b.x = -999; };      // rotten: it goes to pieces. There is only ever one box in this fight

  // ---------------------------------------------------------------- how it is drawn: black, sawn edges of bone, two straps round it, a lid in its lid. Turned pixel by pixel, never as a picture
  var CV = null, CG, CI, CU, CN = 144;
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  function tones(m) { if (!m.u32) { m.u32 = m.map(abgr); } return m.u32; }
  function skin(u, v, d, bt, dark) {                                   // tone of the box at u across, v along; d the way in from the edge
    var f = G.kit.fl(M.round(u * 1.6) + 64 + bt * 31, M.round(v * 1.6) + 64), s = G.kit.st(M.round(u * 2) + 60 + bt * 17, M.round(v * 2) + 60 + bt * 11), q;
    if (d < 1.5) return f > 0.07 ? (dark ? 2 : s > 0.86 ? 5 : 6) : 0; if (d < 2.4) return 0;
    if (dark) return s > 0.8 ? 1 : 0; q = M.abs(u); if (q < 1.7 && v > -9 && v < 20 || q < 6 && v > 8.5 && v < 12) return f > 0.08 ? 6 : 4;      // the cross on its lid: by it you know the box, on whoever's back
    if (q < 2.9 && v > -10.4 && v < 21.2 || q < 7.2 && v > 7.2 && v < 13.2) return 0; if (v > -15 && v < -12) return M.abs(v + 13.5) < 0.9 && f > 0.14 ? 4 : 0;
    if (d > 3.4 && d < 4.3) return f > 0.36 ? 3 : 0;
    return s > 0.9 ? 3 : s > 0.55 ? 2 : s < 0.16 ? 0 : 1;
  }
  function inside(u, v, d, bt) { var s = G.kit.st(M.round(u * 2) + 40 + bt * 23, M.round(v * 2) + 20), f = G.kit.fl(M.round(u * 1.6) + bt * 31, M.round(v * 1.6)); return d < 1.5 ? 6 : d < 3 ? 0 : d < 4.4 ? (f > 0.4 ? 1 : 0) : v > 14 ? (s > 0.4 ? 4 : 3) : s > 0.84 ? 3 : s < 0.2 ? 1 : 2; }
  function drawBox(b, g, cx, fy, m) {
    if (b.hide || b.x - cx < -50 || b.x - cx > 230) return; var T = tones(m), z = b.z, c = M.cos(b.a), s = M.sin(b.a), X, Y, x, y, u, v, d, t, bt = G.beat() % 3, R0 = M.ceil(29 * z * 2), o, op = b.open, lx = 0, lc = 1, ls = 0, e, U, V, k = CN / 2, bx = M.round(b.x * 2) / 2, by = M.round(b.y * 2) / 2;
    if (!CV) { CV = document.createElement('canvas'); CV.width = CV.height = CN; CG = CV.getContext('2d'); CI = CG.createImageData(CN, CN); CU = new Uint32Array(CI.data.buffer); }
    CU.fill(0); if (op > 0.01) { lx = op * 19; e = op * 0.34; lc = M.cos(e); ls = M.sin(e); R0 = k - 1; } R0 = M.min(R0 + 8, k - 1);
    for (Y = -R0; Y <= R0; Y++) for (X = -R0; X <= R0; X++) {
      x = (X + 0.5) / 2; y = (Y + 0.5) / 2; u = (x * c + y * s) / z; v = (x * s - y * c) / z; t = -1;
      if (op > 0.01) { U = (u - lx) * lc + (v + op * 4) * ls; V = (v + op * 4) * lc - (u - lx) * ls; d = shapeAt(U, V, HL) * z; if (d > 0) t = skin(U, V, d, bt); else if (d > -1.1) t = 0; if (t < 0) { d = shapeAt(u, v, HL) * z; if (d > 0) t = inside(u, v, d, bt); } }
      else { d = shapeAt(u, v, HL) * z; if (d > 0) t = skin(u, v, d, bt, z < 1); }
      if (t < 0) { d = shapeAt(((x - 2.4) * c + (y - 1.6) * s) / z, ((x - 2.4) * s - (y - 1.6) * c) / z, HL) * z; if (d > 0) t = d < 1.3 && y > -20 ? 3 : 0; else if (d > -1.2 && shapeAt(u, v, HL) > -5) t = 0; }      // how thick it is
      if (t >= 0) { o = (Y + k) * CN + X + k; CU[o] = T[t]; }
    }
    CG.putImageData(CI, 0, 0); g.drawImage(CV, bx - cx - k / 2, fy + by - k / 2, k, k);
  }
  function rope(g, m, x0, y0, x1, y1, sag, cx, fy, ink) {                   // a strap: straight when it pulls, hanging when it does not
    var L = M.hypot(x1 - x0, y1 - y0), n = M.max(3, M.ceil(L * 1.3 + sag * 2)), i, j, u, X, Y; for (j = 0; j < (ink ? 1 : 2); j++) for (i = 0; i <= n; i++) { u = i / n; X = x0 + (x1 - x0) * u - cx; Y = M.min(-0.5, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)) + fy; g.fillStyle = R.Pal.hex[j ? m[(i + (sag > 3 ? i >> 2 : 0)) % 9 === 0 ? 3 : 5] : m[0]]; X = M.round(X * 2) / 2; Y = M.round(Y * 2) / 2; if (j) g.fillRect(X - 0.5, Y - 0.5, 1.5, 1.5); else if (ink) g.fillRect(X - 0.5, Y - 0.5, 1.5, 1.5); else g.fillRect(X - 1.5, Y - 1.5, 3.5, 3.5); }
  }
  function hue() { return G.stain.HUES[G.stain.k > 0.6 ? G.stain.hue : 0]; }
  function straps(b, g, cx, fy, m, front) {
    var a = b.who && act(b.who), q, r, n, h, f, d; if (b.hide) return;
    if (b.ropes > 0 && !front) { [[-9, -13.5, 150], [9, 12.5, 210]].forEach(function (e) { var p = pt(b, 0, e[1]), y = (1 - b.ropes) * -90; rope(g, m, p[0], p[1] + y, b.ropes < 1 ? p[0] : e[2] * 0.25 + p[0] * 0.75, TOP - 26, 0, cx, fy, true); }); }
    if (!a || a.hidden) return; f = dirOf(a);
    if (b.mode === 'back') { if (!front) return; q = P7(a); n = [a.x + f * (q[2] - 5), a.y - q[3] + 1]; h = [a.x + f * (q[0] + (a === S.P ? 3 : 5)), a.y - (q[1] + (q[3] - q[1]) * 0.42)]; r = pt(b, 0, -13); rope(g, m, n[0], n[1], h[0], h[1], 0, cx, fy); rope(g, m, h[0], h[1], r[0] * 0.55 + h[0] * 0.45, r[1] * 0.5 + h[1] * 0.5, 0, cx, fy); return; }
    if (front !== b.front) return; q = hand(a); r = pt(b, 0, b.y - q[1] > -6 || b.mode === 'swing' ? HL : HL); d = M.hypot(q[0] - r[0], q[1] - r[1]); rope(g, m, q[0], q[1], r[0], r[1], b.mode === 'swing' ? 0 : cl((b.len - d) * 0.5, 0, 16), cx, fy);
  }
  W.rope = rope;
  // the embers that rise when the two of them breathe would be the only fire down here: they become ash
  function quiet(fx) { var f = fx.burst; if (fx.wake) return; fx.wake = true; fx.burst = function (n) { if (n === 'ember') arguments[0] = 'ash'; return f.apply(fx, arguments); }; }
  F.wake = function (o) {
    var A = arena(o), back = A.back, front = A.front, lt = -1;
    A.back = function (g, t, cam, op) {
      var dt = lt < 0 ? 0 : t - lt, cx = M.round(cam.x), fy = op.floorY, m, b = o.coffin; lt = t; if (dt < 0 || dt > 0.5) dt = 0; back(g, t, cam, op); if (!b || !S || S.o !== o || !S.P.def) return;
      W.t = t; if (dt > 0.1) dt = 0.1; stepFalls(dt); letgo(dt); step(b, dt); step(o.second, dt); m = hue(); if (bust) { bust.t += dt; if (bust.t > bust.sec) bust = null; else burst(g, { cx: cx, fy: fy }, bust); } drawBox(o.second, g, cx, fy, m); if (!b.front) { straps(b, g, cx, fy, m, false); drawBox(b, g, cx, fy, m); }
    };
    A.front = function (g, t, cam, op) { var cx = M.round(cam.x), fy = op.floorY, b = o.coffin, m; if (b && S && S.o === o && S.P.def) { m = hue(); if (b.front) drawBox(b, g, cx, fy, m); straps(b, g, cx, fy, m, true); } front(g, t, cam, op); };
    return A;
  };

  // ================================================================ the room
  F.room('wake', {
    name: 'THE WAKE', arena: F.wake, who: R.Rig7.BODY.veil ? 'veil' : 'r1', near: 88, far: 106, walk: 'veilwalk', walkSpeed: 21, mid: 180, span: [76, 284], music: 'wake', ghost: [96, 95],
    options: function () { var z = newBox(0.72); z.mode = 'stuck'; z.x = 300; z.y = -56; z.a = 1.15; return { roof: [0, 0], cave: [0, 0], earth: 0, pour: null, shut: 0, mourn: 9, hats: 0, look: null, furrow: [], coffin: newBox(1), second: z, flash: 0 }; },
    ready: function (s) { S = s; falls.length = 0; gone.length = 0; bust = bite = null; lastBust = -9; gasp.v = 0; CROW.forEach(function (c) { c.up = 0; }); W.hush = false; s.st.near = 1; quiet(s.st.fx); s.V.fill = 1; s.V.lean = 0; W.give('r', true); },
    text: {
      look: 'THE BOX HANGS BETWEEN YOU. ONE STRAP IS HIS, ONE IS YOURS.', says: '"IT HAS NEVER TOUCHED THE BOTTOM. HELP ME."',
      break: { act: 'CUT YOUR END OF THE STRAP.', after: ['THE GRAVE IS SHUT.', 'NOBODY IS UP THERE ANY MORE.'] },
      letup: { act: 'LOWER IT WITH HIM.', after: ['IT TOUCHED THE GROUND.', 'THE DRESS LIES FOLDED ON THE LID.'] },
      betray: { act: 'TAKE THE WEIGHT, THEN OPEN YOUR HAND.', after: ['HE CLIMBED DOWN BECAUSE YOU HELD IT.', 'THE STRAP STILL PULLS AT YOUR SLEEVE.'] }
    }
  });
  // How the place answers. Those who mourn him leave as he loses; the earth over the side where you drive him falls in, then the other; as you lose, the end of the grave behind you comes down and earth lies on the floor
  F.on('wake', {
    // which picture comes: of those that fit (who carries the box), none of the last five
    before: function (s, f, r) {
      var o = s.o, cell = r.p === r.r ? r.p + r.r : r[r.won], who = r.p === r.r ? 'x' : r.won, form = o.coffin.who === 'r' ? 'he' : 'you', h = o.seen || (o.seen = []), heavy = (r.dmg || 2) >= 4, a, best, w, bw = -99; if (s.want && s.want === o.mine) s.want = null; o.mine = null;
      if (s.finish && who === 'p') return; a = W.moves.filter(function (m) { return m.cell === cell && m.who === who && m.forms.indexOf(form) >= 0; });
      if (!s.want) { a.forEach(function (m) { var n = h.lastIndexOf(m.cell + who + m.id); w = M.random() + (n < 0 ? 9 : M.min(5, h.length - n) * 1.8) + (m.heavy === heavy ? 1.6 : 0); if (w > bw) { bw = w; best = m; } }); if (best) s.want = o.mine = best.id; }
      if (s.want) h.push(cell + who + s.want);
    },
    // those above start at it; and whenever you are the one who falls, a handful of earth comes down on you
    hit: function (s, f, r) { if (!r.won) { W.gasp(0.4); return; } W.gasp(0.3 + (r.dmg || 2) / 8); if (r.won === 'r') { var x = cl(s.P.x, 146, 214); W.clods(x, TOP + 4, 9, 12, (s.P.x - x) * 1.1, 20); } },
    turn: function (s, f, r) {
      var o = s.o, mr = o.mr = M.max(o.mr || 0, f.r.max || 0, f.r.hp), mp = o.mp = M.max(o.mp || 0, f.p.max || 0, f.p.hp), h = f.r.hp / M.max(1, mr), y = f.p.hp / M.max(1, mp), side = s.mid > MX ? 1 : 0;
      o.mourn = M.min(o.mourn, 4 + M.ceil(5 * h)); if (h <= 0.62 && !o.roof[0] && !o.roof[1]) W.roof(side); if (h <= 0.3) { if (!o.roof[0]) W.roof(0); else if (!o.roof[1]) W.roof(1); W.knock(-1); }
      if (y <= 0.5 && !o.cave[0]) { o.cave[0] = 0.02; W.cave(0, 0.8); } if (y <= 0.5) R.Engine.tween(o, 'earth', M.max(o.earth, y <= 0.25 ? 0.7 : 0.4), 1.2, 'out');
      if (f.coffin && o.coffin.who !== f.coffin) W.give(f.coffin); else if (r && r.won && o.coffin.mode !== 'back' && o.coffin.who) W.settle();
    },
    start: function (s, f) { if (f.coffin) W.give(f.coffin, true); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
