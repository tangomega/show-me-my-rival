// SHOW ME MY RIVAL - place 5 of the seventh fight, THE TOLL (ART7.md, "Someone lives in it"): the fighters stand inside the bell.
// The bronze is four flat tones in great bows, with one row of small cast houses in it; the clapper is a house, hung upside down by its garden.
// Everything about the house keeps to its own up and down: its tree, its table, its smoke. What changes, changes on a toll.
//
// In a tall picture one sees more. Above: the bell goes on and narrows, all its rings whole, up to a hole; and in the hole stands the same small
// house once more, as large as the sky: this bell is no more than a thing in somebody's house. Below: the flames, the rim of the bell, and far under it
// the town from above. In the middle of the town one plot is empty.
//
// All of it is painted at one pixel to a unit. The house has three drawings, upright, leaning one in eight and one in four, and the last two mirrored:
// every line of it goes down in even steps, and all of them step at the same columns. It is never turned as a picture.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, min = M.min, max = M.max, floor = M.floor, sqrt = M.sqrt, Z = R.Art.paint7, Q = R.Pal.R7, hex = R.Pal.hex, A = null;
  var W = Q.wood, B = Q.bronze, E = Q.ember, G = Q.gold, P = Q.patina, S = Q.steel, O = Q.bone, CL = Q.cloth;
  var EDGE = 14, DEPTH = 44, REAR = -8;                  // the boards: front edge, eye height, back edge (units from the floor line)
  var PW = 0.22, PH = 0.27, PIV = -176, GND = 56, SWING = 0.25;   // parallax of wall and house; where the stem hangs from; its garden, below that; the widest angle

  function pic(x0, y0, x1, y1) { return { ox: x0, oy: y0, w: x1 - x0, h: y1 - y0, img: R.Pix.make(x1 - x0, y1 - y0), cv: null }; }
  function bake(l) { l.cv = R.Pix.toCanvas(l.img); l.img = null; return l; }
  function put(g, l, x, y) { g.drawImage(l.cv, Z.half(x + l.ox), Z.half(y + l.oy), l.w, l.h); }

  // ================================================================ the bell from within
  // a ring of it, seen from below: the lower half of an ellipse, a wide, b deep, hung at c
  function bow(a, b, c, d) { d = d / a; return d * d < 1 ? c + b * sqrt(1 - d * d) : -999; }
  function low(d) { return bow(182, 86, -146, d); }        // the ledge the houses stand on
  function mid(d) { return bow(164, 66, -154, d); }        // the ledge over them
  function top(d) { return bow(132, 44, -160, d); }        // the crown begins
  var HOLE = -214;
  function up(a, b, c, d) { d /= a; return d * d < 1 ? c - b * sqrt(1 - d * d) : 999; }      // the nearer half of a ring, over your head
  function lip(d) { d /= 200; return 24 - 40 * sqrt(max(0, 1 - d * d)); }
  // the same small house, over and over. ' ' the bronze, 1 dark, 2 wall, 3 the edge that has the light, 4 the window
  var CAST = [
    '       33         ',
    '      3222        ',
    '     322222  33   ',
    '    32222222 32   ',
    '   3222222222 2   ',
    '  322222222222    ',
    ' 32222222222222   ',
    '3333333333333333  ',
    '  3222222222221   ',
    '  3244422221121   ',
    '  3244422211121   ',
    '  3244422211121   ',
    '  3222222211121   ',
    '  3222222211121   ',
    '  3222222211121   '];
  var WT = -300;
  // from the third ledge up to the hole: three rings, each a tone and an edge, the lower ones cut by the picture
  function crown(d, Y) {
    var i, q, e = Y - HOLE, s = M.atan2(e * 2.1, d) + 0.35; s = s - floor(s / 1.5708) * 1.5708; s = s < 0.3 || s > 0.42 && s < 0.48;      // what the bronze gives back runs up to the hole
    for (i = 0; i < 3; i++) {
      q = RING[i]; e = (d * d) / (q[0] * q[0]) + (Y - q[1]) * (Y - q[1]) / (Y > q[1] ? q[2] * q[2] : q[3] * q[3]); if (e >= 1) continue;
      if (i === 0) { e = (d * d) / ((q[0] - 5) * (q[0] - 5)) + (Y - q[1]) * (Y - q[1]) / (Y > q[1] ? (q[2] - 3) * (q[2] - 3) : (q[3] - 5) * (q[3] - 5)); return e < 1 ? 0 : Y > q[1] ? B[4] : B[2]; }
      e = (d * d) / ((q[0] - 3) * (q[0] - 3)) + (Y - q[1]) * (Y - q[1]) / (Y > q[1] ? (q[2] - 2) * (q[2] - 2) : (q[3] - 3) * (q[3] - 3)); if (e >= 1) return s ? B[3] : B[2];
      return i === 1 ? s ? B[2] : B[1] : s ? B[1] : W[1];
    }
    return s ? W[1] : W[0];
  }
  var RING = [[52, -214, 22, 32], [80, -204, 30, 58], [108, -188, 38, 92]];      // half width, middle, how deep below it and how high above it
  // what stands over the hole
  function* above() {
    var l, y, on; A.sky = [];
    for (on = 0; on < 3; on++) {
      l = pic(-62, -40, 62, 34); Z.box(l, -62, -40, 124, 74, S[1]);
      for (y = -40; y < -9; y++) { Z.box(l, -14 - (y + 40), y, 28 + (y + 40) * 2, 1, (y + 40) % 8 ? S[2] : S[1]); }
      [[-28, -15], [-8, -23], [12, -15], [20, -23]].forEach(function (q) { Z.box(l, q[0], q[1], 13, 7, S[3]); });
      Z.box(l, -47, -9, 94, 2, O[5]); Z.box(l, -42, -7, 84, 41, W[5]); Z.box(l, -42, -7, 84, 3, W[4]);
      Z.box(l, -31, -2, 48, 36, O[5]); Z.box(l, -29, 0, 44, 34, on ? G[4] : S[1]); if (!on) { Z.box(l, -23, 4, 5, 8, S[2]); Z.box(l, -18, 0, 5, 8, S[2]); }
      Z.box(l, 25, -2, 17, 36, O[5]); Z.box(l, 27, 0, 15, 34, P[2]); Z.box(l, 31, 4, 11, 30, P[1]);
      if (on > 1) { Z.poly(l, [-29, 34, -28, 22, -23, 18, -25, 11, -22, 5, -17, 3, -13, 6, -10, 12, -12, 18, -6, 22, -5, 34], B[2]); Z.poly(l, [-19, 9, -15, 8, -12, 12, -13, 17, -18, 17, -20, 13], W[0]); }      // someone has come to the window. It is your hood
      A.sky.push(bake(l)); yield;
    }
  }
  function* wall() {
    var l = pic(-46, WT, 226, 0), w = [pic(-46, -182, 226, 0), pic(-46, -182, 226, 0)], X, Y, d, y0, y1, y2, y3, f, c, u, k, i, r, sh;
    for (X = -46; X < 226; X++) {
      if (X % 32 === 0) yield; d = X + 0.5 - 90; y0 = M.round(lip(d)); y1 = M.round(low(d)); y2 = M.round(mid(d)); y3 = M.round(top(d));
      u = M.asin(max(-1, min(1, d / 176))) * 176 + 1006; k = floor(u / 24); i = floor(u - k * 24) - 3;
      for (Y = WT; Y < 0; Y++) {
        f = d / (Y > y1 ? 182 + (Y - y1) * 0.35 : 182 - (y1 - Y) * 0.75); sh = f > -0.62 && f < -0.36 || f > -0.32 && f < -0.29 || f > 0.56 && f < 0.63;      // what the polished bronze gives back: one broad light, two thin ones
        if (Y >= y0 + 2) c = E[1]; else if (Y >= y0) c = E[2]; else if (Y >= y0 - 9) c = CL[2];
        else if (Y >= y1 + 4) c = sh ? CL[2] : CL[1];
        else if (Y >= y1 + 3) c = W[0]; else if (Y >= y1 + 1) c = B[1]; else if (Y >= y1 - 1) c = sh ? B[3] : B[2];
        else if (Y >= y2 + 3) { c = sh ? B[1] : W[1]; r = CAST[Y - (y1 - 1 - CAST.length)]; if (r && i >= 0 && i < 18 && r[i] !== ' ') { c = +r[i]; if (c === 4) { r = Z.rnd(k, 3, 5); if (r > 0.62) Z.set(w[0], X, Y, G[4]); if (r > 0.25) Z.set(w[1], X, Y, G[4]); } c = c === 3 ? sh ? B[3] : B[2] : c === 2 ? sh ? B[2] : B[1] : W[0]; } }
        else if (Y >= y2 + 2) c = W[0]; else if (Y >= y2) c = sh ? B[3] : B[2];
        else if (Y >= y3 + 2) c = sh ? W[1] : W[0]; else if (Y >= y3) c = B[1]; else c = crown(d, Y);
        Z.set(l, X, Y, c);
      }
    }
    A.wall = bake(l); A.lit = [bake(w[0]), bake(w[1])];
  }

  // ================================================================ the clapper: a house. x across, y up from its own ground
  var FX = 58, FY0 = -30, FY1 = 66, NA = 5, LEAN = [-1 / 4, -1 / 8, 0, 1 / 8, 1 / 4];             // one drawing: x -58..57, y -30..65 around the middle of its ground
  function house(s) {
    var l = pic(-40, -16, 40, 50), x, y, k, c, w;
    function b(x, y, w, h, c) { Z.box(l, x, y, w, h, c); }
    function rows(x, y, q, c) { for (var j = 0, i; j < q.length; j++) for (i = 0; i < q[j].length; i++) if (q[j][i] !== ' ') Z.set(l, x + i, y + q.length - 1 - j, c); }      // a small shape, written the right way up
    function win(x, y, w, h, on) {                       // white frame, a sill, lamplight or the dark
      b(x - 1, y - 1, w + 2, h + 2, O[5]); b(x - 2, y - 2, w + 4, 1, O[5]); b(x, y, w, h, on ? G[4] : S[1]); if (!on) { b(x + 2, y + h - 4, 2, 3, S[2]); b(x + 4, y + h - 6, 2, 3, S[2]); }
    }
    // the piece of ground it all came with, and the iron it is held by
    b(-19, -10, 38, 3, W[1]); b(-28, -8, 57, 3, W[1]); b(-34, -6, 69, 3, B[1]); b(-37, -4, 74, 3, B[1]); b(-38, -3, 76, 2, P[1]); b(-38, -1, 76, 1, P[2]); b(-7, -14, 14, 5, S[1]); b(-7, -11, 14, 1, S[2]);
    // the tree
    b(-33, 0, 2, 9, B[2]); Z.disc(l, -32, 15, 6.4, P[1], 7.4); Z.disc(l, -34, 17, 2.6, P[2], 2.6); b(-30, 11, 3, 2, P[2]);
    // chimney
    b(12, 32, 7, 11, E[1]); b(12, 32, 2, 11, E[2]); b(11, 42, 9, 2, O[3]); b(12, 38, 7, 1, W[0]);
    // the roof: four courses of a few slates each
    for (y = 0; y < 16; y++) for (w = 27 - (y >> 1), x = -w; x < w; x++) { k = y >> 2; c = y % 4 === 0 ? S[1] : S[2]; Z.set(l, x, 21 + y, c); }
    [[-22, 26], [-13, 22], [10, 26], [15, 22], [-14, 34], [9, 34]].forEach(function (q) { b(q[0], q[1], 7, 3, S[3]); });      // six slates say a roof
    b(-20, 37, 40, 1, S[3]);
    // walls
    b(-23, 0, 46, 20, W[5]); b(-23, 17, 46, 3, W[4]); b(-23, 0, 46, 2, B[2]); b(-23, 2, 1, 18, O[5]); b(22, 2, 1, 18, O[3]); b(-27, 20, 54, 1, O[5]);
    // the attic
    for (y = 0; y < 6; y++) b(-6 + y, 32 + y, 12 - y * 2, 1, y < 5 ? W[5] : O[5]); b(-6, 24, 12, 8, W[5]); for (y = 0; y < 7; y++) { b(-8 + y, 31 + y, 2, 1, O[5]); b(6 - y, 31 + y, 2, 1, O[5]); } win(-3, 25, 6, 6, s > 1); if (s > 1) rows(-1, 25, ['##', '##', '##'], W[1]);
    // the room: a table, and it is being laid
    win(-20, 6, 13, 11, true); b(-16, 9, 5, 2, W[1]); b(-14, 6, 1, 3, W[1]);
    if (s > 0) rows(-19, 6, ['# ', '# ', '# ', '# ', '##', '##', '##'], W[1]); if (s > 1) rows(-10, 6, [' #', ' #', ' #', ' #', '##', '##', '##'], W[1]); if (s > 2) rows(-15, 11, ['## ', '###'], W[1]); if (s > 3) rows(-15, 15, [' # ', '###'], W[1]);
    // the hall: a hook. Then a hood and a long cloak on it
    win(9, 6, 11, 11, s > 0); if (s > 0) b(13, 15, 3, 2, W[1]); if (s > 2) rows(11, 6, ['  ###  ', ' ##### ', ' ##  # ', ' ##### ', '  ###  ', ' ##### ', ' ##### ', '#######', '#######'], W[1]);
    // the door
    b(-5, 0, 11, 17, O[5]); b(-4, 0, 9, 1, B[2]); b(-4, 1, 9, 15, P[2]); b(-2, 3, 5, 4, P[1]); b(-2, 9, 5, 5, P[1]); b(3, 8, 1, 1, G[5]);
    if (s === 4) b(-4, 1, 3, 15, G[5]); if (s > 4) { b(-4, 1, 9, 15, G[5]); b(6, 1, 4, 15, P[2]); b(7, 3, 2, 11, P[1]); }
    // its fence
    for (x = 0; x < 3; x++) { b(-37 + x * 4, 0, 2, 7, O[5]); b(27 + x * 4, 0, 2, 7, O[5]); } b(-37, 3, 12, 2, O[3]); b(25, 3, 12, 2, O[3]);
    return l;
  }
  // Each lean is the same drawing set down again on a slope of 1 : 8 or 1 : 4: first the levels go down in even steps, then the uprights. What was one pixel stays one pixel
  function* turned(s, only) {
    var l = house(s), c = document.createElement('canvas'), o = pic(0, 0, FX * 2 * NA, FY1 - FY0), i, X, Y, v, n, x, y; c = o;
    for (i = 0; i < NA; i++) { yield; n = LEAN[i]; for (Y = 0; Y < l.h; Y++) for (X = 0; X < l.w; X++) { v = l.img.d[Y * l.w + X]; if (!v) continue; x = X + l.ox; y = Y + l.oy + floor(x * n + 0.5); x -= floor(y * n + 0.5); Z.set(c, i * FX * 2 + FX + x, y - FY0, only || v); } }
    return bake(c);
  }
  function lean(a) { a /= SWING; return a < -0.72 ? 0 : a < -0.26 ? 1 : a <= 0.26 ? 2 : a <= 0.72 ? 3 : 4; }
  function show(g, s, x, y, a) { var i = lean(a); g.drawImage(s.cv, i * FX * 2, 0, FX * 2, FY1 - FY0, M.round(x) - FX, M.round(y) + FY0, FX * 2, FY1 - FY0); }

  // ================================================================ the stage: a few wide planks, one beam, the furnace under them
  var PLANK = 34;
  function* boards(burnt) {
    var m = 14 + M.ceil(152 * (1 + EDGE / DEPTH)), l = pic(-m, 0, 180 + m, (EDGE - REAR) * 2), f = pic(-m, EDGE, 180 + m, 54), X, Y, y, s, u, k, e, c, r, q;
    for (Y = 0; Y < l.h; Y++) for (Y % 16 === 0 && (yield), y = REAR + (Y + 0.5) / 2, s = 1 + y / DEPTH, X = l.ox; X < l.ox + l.w; X++) {
      u = (X + 0.5 - 90) / s + 90 - PLANK / 2; k = floor(u / PLANK); e = u - k * PLANK; r = ((k * 7) % 5 + 5) % 5;
      c = r === 1 || r === 4 ? B[1] : B[2]; if (e < 1.2 + abs(u + PLANK / 2 - 90) / 70) c = W[0]; else if (y < REAR + 1) c = B[3]; else if ((e > 4 && e < 6 || e > PLANK - 5 && e < PLANK - 3) && y > -4 && y < -3) c = W[0];
      if (burnt && (r === 0 || r === 3)) { q = [3, 5, 9, 8, 10, 6, 4, 1][floor(e / PLANK * 8)] + (r ? 1 : -2); if (e > 1.2 && y > q) c = y < q + 1.4 ? E[2] : y > q + 6 && e > 11 && e < 24 ? E[1] : W[0]; }
      Z.set(l, X, Y, c);
    }
    s = 1 + EDGE / DEPTH; yield;
    for (Y = 0; Y < 40; Y++) for (Y === 20 && (yield), X = f.ox; X < f.ox + f.w; X++) {
      u = (X + 0.5 - 90) / s + 90; e = ((u % 68) + 68) % 68; k = floor(u / 68);
      if (Y > 9) c = e < 8 ? W[0] : 0; else if (e < 7) c = Y === 3 || Y === 6 ? e > 2.4 && e < 4 ? S[3] : S[1] : S[1]; else if (Y === 0) c = B[2]; else if (Y === 9) c = E[2]; else c = Y > 7 ? CL[1] : W[1];
      if (c && burnt && (k & 1) && e > 20 && e < 48) { q = abs(e - 34) / 3; if (Y > q - 1) c = Y < q ? E[2] : Y === 9 ? E[2] : W[0]; }
      Z.set(f, X, EDGE + Y, c);
    }
    return { top: bake(l), front: bake(f) };
  }
  // the furnace: two flat colours, big slow tongues. It repeats every 60 units; four pictures
  var FH = 36;
  var TONGUE = [7, 8, 10, 12, 10, 7, 5, 4, 4, 5, 7, 9, 8, 6, 5];
  function* fires() {
    var i, l, x, y, h; A.fire = [];
    for (i = 0; i < 4; i++) { yield; l = pic(0, 0, 240, FH); for (x = 0; x < 240; x++) { h = TONGUE[((x >> 2) + (i === 1 ? 1 : i === 3 ? 14 : 0)) % 15] * 2 + (i === 2 ? 2 : 0); for (y = 0; y < FH; y++) Z.set(l, x, y, FH - y <= h - 11 ? G[4] : FH - y <= h + 2 ? E[3] : FH - y <= h + 9 ? E[2] : E[1]); } A.fire.push(bake(l)); }
    var LICK = [['   #   ', '   #   ', '  ##   ', '  ### #', ' #### #', ' ######', '###o###', '##oo## ', ' #oo## '], ['       ', '  #    ', '  ##   ', '# ##   ', '# #### ', '###### ', '##o### ', '##oo###', ' #oo## '], ['    #  ', '    #  ', ' #  ## ', ' # ### ', ' ##### ', '#####  ', '##oo## ', '##oo## ', ' #oo## ']];
    A.lick = LICK.map(function (q) { var l = pic(-3, -9, 4, 0), x, y; for (y = 0; y < 9; y++) for (x = 0; x < 7; x++) if (q[y][x] !== ' ') Z.set(l, x - 3, y - 9, q[y][x] === 'o' ? G[4] : E[3]); return bake(l); });
  }
  // far down: rim, night, roofs. The town is one drawing, -170 .. 170 wide
  var ROOF = [E[1], E[2], S[1], S[2]];
  function* town() {
    var l = pic(-170, 48, 170, 104), x, y, k, j, c, e, w; for (x = -170; x < 170; x++) { e = 64 - M.round(9 * (x / 150) * (x / 150)); for (y = 48; y < 104; y++) Z.set(l, x, y, y < e - 9 ? B[1] : y < e - 7 ? B[4] : y < e - 3 ? B[3] : y < e ? B[2] : y < e + 2 ? W[0] : P[0]); } yield;
    function roof(x, y, w, c, n) { Z.box(l, x, y + 4, w, 5, W[0]); Z.box(l, x, y + 4, w - 2, 4, c === 2 ? W[4] : W[5]); for (var i = 0; i < 5; i++) Z.box(l, x + 1 - (i >> 1), y + i, w - 4 + (i >> 1) * 2, 1, ROOF[i < 1 ? c + 1 : c]); if (n < 4) Z.box(l, x + 2 + n, y + 5, 2, 2, G[4]); if (n > 5) Z.box(l, x + 3, y - 2, 2, 3, ROOF[c]); }
    for (j = 0; j < 4; j++) for (x = -170 + j * 5; x < 168; x += w + 2) { k = floor(Z.rnd(x, j, 4) * 9); w = 9 + k % 3 * 2; y = 66 + j * 11 - M.round(9 * (x / 150) * (x / 150)); if (x > -26 - w && x < 24 && j > 0 && j < 3 || abs(x + w / 2 - 46 - j * 4) < 7 || abs(x + w / 2 + 62 - j * 6) < 7) continue; roof(x, y, w, k % 3 ? 2 : 0, floor(Z.rnd(j, x, 5) * 9)); }
    yield; Z.box(l, -19, 77, 38, 18, O[3]); Z.box(l, -17, 79, 34, 14, P[1]); Z.box(l, -5, 81, 14, 8, W[0]); Z.box(l, -5, 81, 14, 1, W[4]); Z.box(l, 0, 89, 4, 6, W[5]); Z.disc(l, -12, 85, 3, P[2]);      // the plot: a fence, grass, a path, and where a house stood
    A.town = bake(l);
  }
  function* build() {                                    // yields between layers: see warm() in paint7.js
    var i; A = {}; yield* wall(); yield; yield* above();  yield* town(); yield; A.burnt = [yield* boards(false)]; yield; A.burnt.push(yield* boards(true)); yield; yield* fires(); yield;
    A.house = []; for (i = 0; i < 6; i++) { A.house.push(yield* turned(i)); yield; } A.shade = yield* turned(0, W[0]); yield;
    A.puff = [2, 3, 4].map(function (r) { var l = pic(-5, -5, 5, 5); Z.disc(l, 0, 0, r - 0.4, S[2], r - 0.9); return bake(l); });
  }

  // ---------------------------------------------------------------- drawing
  // It changes only while the bell speaks. (Coming in, or taken far on at once, it is simply as it is by then.)
  var ST = { n: 0, t: -99, k: 0, w: 0 }, NEXT = [0.10, 0.28, 0.48, 0.70, 0.92];
  function state(t, k, f) {
    var n = 0; while (n < 5 && k >= NEXT[n]) n++;
    if (t < ST.t || t - ST.t > 0.7 || abs(k - ST.k) > 0.3 || n < ST.n) { ST.n = n; ST.w = 0; } else if (n > ST.n) { ST.w += t - ST.t; if (f > 0.3 || ST.w > 9) { ST.n++; ST.w = 0; } }
    ST.t = t; ST.k = k; return ST.n;
  }
  var AT = { x: 0, y: 0 }, LEN = GND;                     // LEN: how far below the pivot its garden is. In the held moment of this place it comes down (o.drop)
  function at(hx, py, a, x, y) { AT.x = hx + x * cos(a) - (LEN + y) * sin(a); AT.y = py + x * sin(a) + (LEN + y) * cos(a); return AT; }      // a point of the house, on the screen
  // the end of the ridge that leads, when it swings that way (d: -1 to the right, 1 to the left), as it is at the end of the swing
  function strike(d, hx, py) { return at(hx, py, d * SWING, d > 0 ? -22 : 22, 36); }
  function angle(t, o) { return -(o.swing === null || o.swing === undefined ? sin(t * 1.05) * 0.62 : o.swing) * SWING; }
  function back(g, t, cx, fy, o) {
    var k = o.k || 0, f = o.flash || 0, a = angle(t, o), s = state(t, k, f), l = A.wall, r, i, x, y, e, q, n, hx = 90 - cx * PH, py = fy + PIV + s;         // and each time it hangs a little lower
    g.imageSmoothingEnabled = false; LEN = GND + (o.drop || 0);
    // the wall; when it is struck its rings shiver, whole pixels at a time
    if (fy > 170) put(g, A.sky[s < 2 ? 0 : s < 5 ? 1 : 2], 90 - cx * 0.16, fy + HOLE);
    x = Z.half(l.ox - cx * PW); if (f > 0.06) for (i = 0; i < 43; i++) g.drawImage(l.cv, 0, i * 7, l.w, 7, x + M.round(sin(i * 2.1 + t * 70) * f * f * 2), fy + l.oy + i * 7, l.w, 7); else g.drawImage(l.cv, x, fy + l.oy, l.w, l.h);
    if (s > 1) put(g, A.lit[s > 3 ? 1 : 0], -cx * PW, fy);                                // it is not the only house
    // its shadow on the wall. At the end of a swing house, shadow and wall are one thing
    n = 1 - abs(a) / SWING; q = at(hx, py, a, 0, 0); x = q.x; y = q.y; show(g, A.shade, x - (a < 0 ? -1 : 1) * n * 7, y + 3 + n * 5, a);
    if (f > 0.04 && abs(a) > SWING * 0.3) {              // the sound goes out from there: rings, drawn
      q = strike(a < 0 ? -1 : 1, hx, py); g.lineWidth = 2; g.strokeStyle = hex[f > 0.5 ? G[4] : B[3]]; e = (1 - f) * 120;
      for (i = 0; i < 3; i++) if (e - i * 16 > 6) { g.beginPath(); g.ellipse(q.x, q.y, e - i * 16, (e - i * 16) * 0.75, 0, 0, 7); g.stroke(); }
    }
    if (s > 4) {                                         // the door is open: one flat slant of light
      q = at(hx, py, a, 0, 30); x = q.x; y = q.y; e = sin(a) * 90; g.globalAlpha = 0.2; g.fillStyle = hex[G[4]]; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + 8, y); g.lineTo(x + 32 - e, fy + REAR); g.lineTo(x - 32 - e, fy + REAR); g.fill(); g.globalAlpha = 1;
    }
    // the stem and the house
    q = at(hx, py, a, 0, 0); x = q.x; y = q.y; n = LEAN[lean(a)]; e = n ? abs(1 / n) : 64; l = M.round(x); i = M.round(y) - 12; r = M.round(py);
    for (n = n < 0 ? -1 : 1, x = l + n * 2; i > r; i -= e, x += n) { g.fillStyle = hex[S[1]]; g.fillRect(x - 3, i - e, 6, e); g.fillStyle = hex[S[2]]; g.fillRect(x - 2, i - e, 2, e); } x -= n; g.fillStyle = hex[S[1]]; g.fillRect(x - 3, 0, 6, r + 2); g.fillStyle = hex[S[2]]; g.fillRect(x - 2, 0, 2, r); g.fillRect(x - 6, r - 3, 12, 6); g.fillStyle = hex[S[1]]; g.fillRect(x - 6, r + 3, 12, 2); x = q.x;      // the stem: from its garden up, in the same even steps
    show(g, A.house[s], x, y, a);
    for (i = 0; i < 3; i++) { e = (i / 3 + t * 0.05) % 1; q = at(hx, py, a, 15.5, 46); put(g, A.puff[min(2, floor(e * 3))], q.x + M.round(sin(e * 5 + i) * 2 - a * 12 * e), q.y + 2 + e * 20); }      // smoke, which rises, for them
    if (f > 0.55 && abs(a) > SWING * 0.6) { q = strike(a < 0 ? -1 : 1, hx, py); x = M.round(q.x); y = M.round(q.y); e = M.round((f - 0.55) * 30); g.fillStyle = hex[G[5]]; g.fillRect(x - e, y - 1, e * 2, 2); g.fillRect(x - 1, y - (e >> 1), 2, e); e >>= 2; g.fillRect(x - e, y - e, e * 2, e * 2); }
    // under the boards
    put(g, A.town, 90 - cx * 0.3, fy); g.fillStyle = hex[E[1]]; g.fillRect(0, fy + REAR, 180, 58); i = floor(t * 3) % 4; q = A.fire[i]; x = -((cx * 1.2 % 60 + 60) % 60); g.drawImage(q.cv, Z.half(x), fy + 14, 240, FH);
    q = A.burnt[s < 3 ? 0 : 1]; l = q.top;
    for (i = 0; i < l.h; i++) g.drawImage(l.cv, 0, i, l.w, 1, Z.half(l.ox - cx * (1 + (REAR + i / 2) / DEPTH)), fy + REAR + i / 2, l.w, 0.5);
    if (s > 4) { q = at(hx, py, a, 0, 8); x = q.x - sin(a) * 120; g.globalAlpha = 0.32; g.fillStyle = hex[G[4]]; g.beginPath(); g.moveTo(x - 32, fy + REAR); g.lineTo(x + 32, fy + REAR); g.lineTo(x + 40, fy + EDGE); g.lineTo(x - 40, fy + EDGE); g.fill(); g.globalAlpha = 1; q = A.burnt[1]; }
    put(g, q.front, -cx * (1 + EDGE / DEPTH), fy);
    // where the boards have begun to go
    if (s > 2) for (i = 0; i < 5; i++) { x = -106 + i * 90 - cx * (1 + EDGE / DEPTH); if (x > -8 && x < 188) put(g, A.lick[(floor(t * 7) + i) % 3], x, fy + EDGE + 1); }
  }
  R.Art.PLACE7[5] = { pals: [PAL], build: build, back: back };

  // ---------------------------------------------------------------------------------------------- light
  // No lamps: the light of the furnace and of the house is painted. The place at rest is dimmed a quarter, so it is lit a quarter over.
  var PAL = [
    W[0], W[1], B[1], B[2], W[4], W[5], B[3], E[0], E[1], E[2], E[3], G[4], G[5], P[0], P[1], P[2], B[4], S[1], S[2], S[3], O[3], O[5], CL[0], CL[1], CL[2], CL[3], Q.night[0], Q.violet[3]];
  function set3(a, x, y, z) { a[0] = x; a[1] = y; a[2] = z; }
  R.Art.LOOK7[5] = function (q, t, cx, fy, o, st) {
    var f = o.flash || 0, s = state(t, o.k || 0, f), on = s > 4 ? 1 : 0;
    q.pal = PAL; q.con = 1; set3(q.amb, 1.34 + f * 0.1, 1.32 + f * 0.1, 1.28 + f * 0.1); set3(q.body, 1.0, 0.95, 0.94); set3(q.sky, 0.5 + on * 0.3, 0.38 + on * 0.3, 0.28 + on * 0.2);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
