// SHOW ME MY RIVAL 2.0 - the Nave's end, as held drawings. Whoever has no stone left goes out of the door behind him.
//   side 'p': you put him through his own great doors. He jams the bar across the frame and hangs on it; it bends, it snaps, both leaves fly
//   and the whole dark church is one road of white light with your shadow down the length of it. You walk to the threshold. He is on his knees.
//   side 'r': the small door. You are folded into it, you stick, he sets the end of the bar to you and pushes once. Then outside: a black
//   wall as high as the picture, one tiny lit door, you on the ground before it, his shape in it, and it shuts.
//   R.Beats.moments.nave({ side, ending, W, H }) -> shots for stage.reel();  R.Beats.after.nave: the threshold, dark church left, white right.
(function (R) {
  'use strict';
  var B = R.Beats, M = Math, DEG = M.PI / 180;
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  // a flat shape put down at x, y; s its size, a turned by so many degrees, m -1 mirrored
  function put(D, pts, x, y, s, a, col, m) { var c = M.cos((a || 0) * DEG) * s, n = M.sin((a || 0) * DEG) * s, o = [], i, u; for (i = 0; i < pts.length; i += 2) { u = pts[i] * (m || 1); o.push(x + u * c - pts[i + 1] * n, y + u * n + pts[i + 1] * c); } D.poly(o, col); }
  function limb(D, x0, y0, x1, y1, w0, w1, col) { var dx = x1 - x0, dy = y1 - y0, l = M.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l, ny = dx / l; D.poly([x0 + nx * w0, y0 + ny * w0, x0 - nx * w0, y0 - ny * w0, x1 - nx * w1, y1 - ny * w1, x1 + nx * w1, y1 + ny * w1], col); }
  // the light on one side of a body: the body itself, once more, moved a little and in the light's colour. Hard-edged, drawn under him
  function rim(D, pose, who, dx, dy, col) {
    var sh = B.body(pose, who), i, j, s, q;
    for (i = 0; i < sh.length; i++) { s = sh[i]; if (s.k !== 'poly') continue; for (q = [], j = 0; j < s.p.length; j += 2) q.push(s.p[j] + dx, s.p[j + 1] + dy); D.poly(q, col); }
  }

  // ------------------------------------------------------------------ the great doors: 112 wide, 236 high in the point of the arch
  var DW = 56, SP = 140, DH = 236;
  var HALF = [0, 0, DW, 0, DW, SP, DW - 3, 164, DW - 13, 190, DW - 30, 215, 0, DH];           // the right half of the arch
  function arch(D, x, k, col) { put(D, HALF, x, 0, k, 0, col, 1); put(D, HALF, x, 0, k, 0, col, -1); }
  // one leaf, its hinge at 0 and its free edge at w: boards and two straps
  function leafPts(w) { var p = [], i, u; for (i = 0; i < HALF.length; i += 2) { u = (DW - HALF[i]) / DW; p.push(u * w, HALF[i + 1] * (1 - 0.6 * u * M.max(0, 0.65 - M.abs(w) / DW))); } return p; }   // turned away from us it is narrower and its far edge lower
  function leaf(D, x, y, w, a, col, line) {
    var m = w < 0 ? -1 : 1, W = M.abs(w), k = W / DW;
    put(D, leafPts(W), x, y, 1, a, col, m);
    if (k > 0.4) { put(D, [18 * k, 0, 20 * k, 0, 20 * k, 198, 18 * k, 194], x, y, 1, a, line, m); put(D, [37 * k, 0, 39 * k, 0, 39 * k, 220, 37 * k, 217], x, y, 1, a, line, m); }
    put(D, [0, 16, 48 * k, 16, 53 * k, 21, 48 * k, 26, 0, 26], x, y, 1, a, line, m); put(D, [0, 146, 48 * k, 146, 53 * k, 151, 48 * k, 156, 0, 156], x, y, 1, a, line, m);
  }

  // ------------------------------------------------------------------ inside, from the side
  function aisle(D, dark) {
    var i; D.fill(dark ? 'mid' : 'paper');
    for (i = -4; i < 5; i++) { D.box(i * 92 - 12, 0, 24, 520, dark ? 'paper' : 'mid', 0.45); D.box(i * 92 - 17, 150, 34, 9, dark ? 'paper' : 'mid', 0.45); }
    D.floor('ink');
  }
  function greatDoors(D, x, gap) { arch(D, x, 1.14, 'ink'); arch(D, x, 1, 'blade'); leaf(D, x - DW, 0, DW - (gap || 0.8), 0, 'mid', 'ink'); leaf(D, x + DW, 0, -(DW - (gap || 0.8)), 0, 'mid', 'ink'); }
  function stones(D, x0, n, col) { for (var i = 0; i < n; i++) D.box(x0 + i * 40, -8, 36, 5, col); }

  // ------------------------------------------------------------------ inside, along the aisle: everything runs to one point. k: 1 at the doors, more is nearer to us
  var EYE = 62;
  function pr(x, y, k) { return [x * k, EYE + (y - EYE) * k]; }
  function quad(D, l, col) { for (var o = [], i = 0, q; i < l.length; i++) { q = pr(l[i][0], l[i][1], l[i][2]); o.push(q[0], q[1]); } D.poly(o, col); }
  function along(D, o) {   // o.gap: how far the leaves stand apart (0 shut .. 1 open); o.path: the colour of the floor
    var i, k, s, KS = [1.12, 1.5, 2.1, 3.2]; D.fill('ink');
    quad(D, [[-DW - 14, 0, 1], [DW + 14, 0, 1], [DW + 14, 0, 16], [-DW - 14, 0, 16]], o.path);
    if (o.path === 'blade') quad(D, [[-DW - 34, 0, 1.5], [-DW - 10, 0, 1.01], [-DW - 10, 0, 16], [-DW - 34, 0, 16]], 'blade'), quad(D, [[DW + 34, 0, 1.5], [DW + 10, 0, 1.01], [DW + 10, 0, 16], [DW + 34, 0, 16]], 'blade');
    for (i = 0; i < 5; i++) { k = [1.12, 1.32, 1.62, 2.1, 3][i]; quad(D, [[-DW - 34, 0, k], [DW + 34, 0, k], [DW + 34, 0, k * 1.018], [-DW - 34, 0, k * 1.018]], o.path === 'blade' ? 'paper' : 'ink'); }
    for (i = 0; i < KS.length; i++) for (s = -1; s < 2; s += 2) { k = KS[i]; quad(D, [[s * 98, 0, k], [s * 116, 0, k], [s * 116, 400, k], [s * 98, 400, k]], 'mid'); if (o.path === 'blade') quad(D, [[s * 98, 0, k], [s * 103, 0, k], [s * 103, 400, k], [s * 98, 400, k]], 'blade'); }
    arch(D, 0, 1.08, 'mid'); arch(D, 0, 1, 'blade');
    var w = DW * (1 - (o.gap || 0)); if (w > 3) { leaf(D, -DW, 0, w - 0.7, 0, o.leaf || 'mid', 'ink'); leaf(D, DW, 0, -(w - 0.7), 0, o.leaf || 'mid', 'ink'); }
  }
  // he, from the front: a board with a mask on it, arms out along whatever he holds. hl, hr: his hands
  function heFront(D, x, y, s, a, hl, hr, legs) {
    function T(u, v) { var c = M.cos((a || 0) * DEG) * s, n = M.sin((a || 0) * DEG) * s; return [x + u * c - v * n, y + u * n + v * c]; }
    function arm(m, h) { var p = T(m * 20, 80), q = T(h[0], h[1]), e = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 9 * s]; limb(D, p[0], p[1], e[0], e[1], 5.5 * s, 4.5 * s, 'ink'); limb(D, e[0], e[1], q[0], q[1], 4.5 * s, 4 * s, 'ink'); }
    var L = legs || [[-17, 0], [17, 0]], i, p, q;
    for (i = 0; i < 2; i++) { p = T(i ? 11 : -11, 44); q = T(L[i][0], L[i][1]); limb(D, p[0], p[1], q[0], q[1], 7 * s, 5 * s, 'ink'); put(D, [-6, 0, 6, 0, 5, 5, -5, 5], q[0], q[1], s, a, 'ink'); }
    put(D, [-23, 36, 23, 36, 24, 88, 19, 93, -19, 93, -24, 88], x, y, s, a, 'ink');
    arm(-1, hl); arm(1, hr);
    put(D, [-23, 46, 23, 43, 23, 49, -23, 52], x, y, s, a, 'red'); put(D, [-19, 50, -9, 49, -12, 26, -18, 14, -17, 28], x, y, s, a, 'red');
    put(D, [-10, 78, 10, 78, 13, 92, 8, 104, -8, 104, -13, 92], x, y, s, a, 'ink');
    for (p = [], i = 0; i < B_MASK.length; i++) p.push(B_MASK[i][0] * 9, 89 + B_MASK[i][1] * 11); put(D, p, x, y, s, a, 'mask');
  }
  var B_MASK = R.Mask ? R.Mask.shape : [[-0.55, 1], [0.55, 1], [0.72, 0.35], [0.5, -0.55], [0, -1], [-0.5, -0.55], [-0.72, 0.35]];
  // you, from behind: the point of the hood, the pale mantle, the coat. push: both hands up in front (only the elbows show)
  function youBack(D, x, y, s, a, o) {
    o = o || {}; var i, e = o.edge;
    if (e) for (i = 0; i < 4; i++) youBack({ poly: function (q) { D.poly(q, e); } }, x + [e === 'ink' ? 2 : 3, -(e === 'ink' ? 2 : 3), 0, 0][i], y + [0, 0, 2, -2][i], s, a, P(o, { edge: null }));   // cut out of what is behind it
    put(D, [-9, 40, -1, 40, o.l === undefined ? -7 : o.l, 0, (o.l === undefined ? -7 : o.l) - 6, 0], x, y, s, a, 'ink'); put(D, [9, 40, 1, 40, o.r === undefined ? 7 : o.r, 0, (o.r === undefined ? 7 : o.r) + 6, 0], x, y, s, a, 'ink');
    put(D, [-9, 62, 9, 62, 17, 20, 8, 27, 1, 13, -7, 27, -16, 17], x, y, s, a, 'ink');
    if (o.push) { put(D, [-11, 60, -19, 66, -11, 74], x, y, s, a, 'ink'); put(D, [11, 60, 19, 66, 11, 74], x, y, s, a, 'ink'); }
    else { put(D, [-9, 64, -15, 62, -19, 40, -14, 40], x, y, s, a, 'ink'); put(D, [9, 64, 15, 62, 21, 41, 16, 40], x, y, s, a, 'ink'); }
    put(D, [-5, 78, 5, 78, 13, 65, 15, 55, 5, 59, -3, 52, -14, 57, -12, 66], x, y, s, a, o.mantle || 'you');
    put(D, [-8, 75, 8, 75, 8, 84, 1, 98, -4, 91, -8, 84], x, y, s, a, 'ink');
    if (o.blade) { put(D, [17, 42, 20, 43, 31, 5, 28, 3], x, y, s, a, 'ink'); put(D, [18, 41, 19.4, 41.4, 29.6, 6, 28.8, 5], x, y, s, a, 'blade'); }
  }
  // half a bar, the broken end in splinters; x, y is its whole end
  function half(D, x, y, a, len, s) { put(D, [-2, -5, len, -5, len + 9, -2, len + 1, 0, len + 14, 3, len, 5, -2, 5], x, y, s, a, 'ink'); put(D, [0, -3, len - 1, -3, len + 4, -1.5, len - 1, 0, len + 6, 2, len - 1, 3, 0, 3], x, y, s, a, 'blade'); put(D, [6, -5, 12, -5, 12, 5, 6, 5], x, y, s, a, 'ink'); }
  var CH = [[-0.9, 0.5, 9], [-0.4, 1, 7], [0.3, 0.8, 10], [0.9, 0.6, 8], [0.7, -0.3, 7], [-0.7, -0.4, 8], [0.05, -0.8, 6]];
  function chips(D, x, y, r, s, col) { for (var i = 0; i < CH.length; i++) put(D, [-1.2, -0.2, 0.2, -0.35, 1.3, 0.05, 0, 0.3], x + CH[i][0] * r, y + CH[i][1] * r, CH[i][2] * s, 25 + i * 52, col); }

  // ------------------------------------------------------------------ outside, from the side: the church is cut open at its door. Dark left, white right
  var WALL = -26;
  function outside(D, cam, o) {
    o = o || {}; var i, x;
    D.fill('blade');
    // the far leaf hangs from its upper hinge; the other one has gone out with him and stands in the ground
    if (!o.whole) { put(D, leafPts(DW), 131, -20, 0.92, -14, 'mid', -1); put(D, [0, 16, 48, 16, 53, 21, 48, 26, 0, 26], 131, -20, 0.92, -14, 'ink', -1); put(D, [0, 146, 48, 146, 53, 151, 48, 156, 0, 156], 131, -20, 0.92, -14, 'ink', -1); }
    leaf(D, WALL + 2, o.whole ? 0 : -5, DW, o.whole ? 0 : 5, 'mid', 'ink');
    // the landing, and the stair that goes down from it
    D.poly([WALL, 0, 150, 0, 150, -12, 186, -12, 186, -24, 222, -24, 222, -36, 258, -36, 258, -48, 294, -48, 294, -60, 330, -60, 330, -72, 366, -72, 366, -84, 1600, -84, 1600, -1400, WALL, -1400], 'paper');
    for (i = 0; i < 6; i++) D.box(150 + i * 36 - 4, -12 - i * 12, 4, 12, 'mid');
    D.box(WALL, -3, 176, 3, 'mid');
    for (i = 0; i < 9; i++) { x = 26 + i * 26 + i * i * 2; D.box(WALL, -x, i > 2 ? 1700 : 176 + M.floor(x / 12) * 36, 3 + i, 'mid'); }         // the broad steps before it, towards us
    // the church
    D.box(-1600, -1400, 1600 + WALL, 3000, 'ink');
    for (i = 1; i < 9; i++) { x = -92 - i * 74; D.box(x, 6, 5, 1200, 'mid'); }                 // the pillars catch the light on one edge
    D.poly([WALL, 0, WALL, 128, -206, 0], 'mid');                                              // the light that falls in through the arch
    D.poly([WALL, 0, WALL, -4, -232, -4, -206, 0], 'blade');                                    // what falls in over the sill
    D.poly([WALL - 7, 1, WALL, 1, WALL, 1600, WALL - 7, 1600], 'ink');
  }
  function kneeBar(D) { half(D, 92, 4, 172, 26, 1); }

  // ------------------------------------------------------------------ outside of the small door, from the front: a black wall and one lit hole
  var SW = 17, SH = 50;
  function front(D, o) {   // o.lit: 1 open .. 0 shut
    var i, l = o.lit === undefined ? 1 : o.lit;
    D.fill('mid'); D.poly([-1700, 0, 1700, 0, 1700, -1700, -1700, -1700], 'paper');
    D.poly([-330, 0, 330, 0, 330, 640, 236, 640, 236, 930, 190, 1010, 144, 930, 144, 640, 60, 640, 0, 760, -60, 640, -144, 640, -144, 930, -190, 1010, -236, 930, -236, 640, -330, 640], 'ink');
    for (i = 0; i < 3; i++) D.box(-60 - i * 5, -4 - i * 4, 120 + i * 10, 4, i % 2 ? 'mid' : 'ink');
    D.disc(0, 420, 74, 'mid'); D.disc(0, 420, 64, 'ink'); for (i = 0; i < 4; i++) { D.line(-68 * M.cos(i * 45 * DEG), 420 - 68 * M.sin(i * 45 * DEG), 68 * M.cos(i * 45 * DEG), 420 + 68 * M.sin(i * 45 * DEG), 5, 'mid'); }   // the great round window, blind
    D.poly([-SW - 5, 0, SW + 5, 0, SW + 5, SH + 5, -SW - 5, SH + 5], 'mid'); D.box(-SW, 0, SW * 2, SH, 'ink');
    if (l > 0) { D.poly([-SW, 0, -SW + SW * 2 * l, 0, -SW + SW * 2 * l, SH, -SW, SH], 'accent'); D.poly([-SW, 0, -SW + SW * 2 * l, 0, -SW * 4 + SW * 8 * l, -132, -SW * 4, -132], 'accent'); }
  }
  function inDoor(D) {   // and what he leaves of the light
    D.poly([-SW + 1.5, 0, SW - 1.5, 0, SW * 3.65, -132, -SW * 3.65, -132], 'mid'); D.poly([-2, 0, 2, 0, 9, -60, -9, -60], 'accent');
     // he has to bend to look out: coat to coat with the frame, the mask down in the corner of it
    D.poly([-14, 0, -3, 0, -3, 16, 3, 16, 3, 0, 14, 0, 15.5, SH, -15.5, SH], 'ink'); D.poly([-15, 17, 15, 14, 15, 19, -15, 22], 'red'); D.poly([-12, 20, -5, 20, -7, 4, -11, 8], 'red');
    for (var p = [], i = 0; i < B_MASK.length; i++) p.push(B_MASK[i][0] * 7, B_MASK[i][1] * 8.4); put(D, p, 1, 36, 1, -10, 'mask');
  }

  // ------------------------------------------------------------------ bodies
  var YOU = { f: 1, c: -110, cl: 0.9 }, HE = { f: -1, form: 'nave', c: -100, cl: 1 };
  var YEND = P(YOU, { x: -60, y: 45, t: 86, tw: 0.4, h: -14, af: [-72, -46], ab: [-104, -84], b: -58, bl: 40, lf: [12, 0], lb: [-12, 0], c: -168, cl: 0.8 });
  var KNEEL = P(HE, { x: 62, y: 22, t: 66, tw: 0.2, h: -20, af: [-72, -92], ab: [-104, -86], b: null, lf: [13, 0], lb: [-17, 0], c: 222, cl: 1.4 });
  (B.after = B.after || {}).nave = {
    back: function (D, cam) { outside(D, cam); },
    under: function (D, w) { D.box(24, -3, 66, 3, 'mid'); kneeBar(D); }
  };

  // ================================================================== you put him out
  function won(o) {
    var H = o.H || 330, shots = [], none = { you: true, he: true };
    function S(d, s) { s.d = d; shots.push(s); }
    var cy = function (z, py) { return (py / 330 - 0.56) * H / z; };                           // the camera height that puts the floor at line py of a 330 high picture, and as far down in any other

    // 1  wide: his own doors behind him, twice his height, his heel against them. One stone left, and it is under him
    var he1 = P(HE, { x: 62, y: 45, t: 96, tw: 0.2, h: -4, af: [28, 84], ab: [16, 70], b: 168, lf: [15, 0], lb: [-12, 0] });
    var you1 = P(YOU, { x: -62, y: 30, t: 52, tw: 0.4, h: 20, af: [-160, 172], ab: [-40, -10], b: 160, bl: 36, lf: [22, 0], lb: [-24, 0], c: -120, cl: 0.9 });
    S(0.6, { you: you1, he: he1, cam: { x: 10, y: cy(0.74, 252), z: 0.74 }, back: function (D) { aisle(D, 1); greatDoors(D, 62, 0.8); stones(D, -118, 4, 'mid'); D.box(42, -8, 40, 5, 'blade'); } });
    // 2  close: you, wound up
    S(0.26, { you: P(you1, { x: -60, y: 25, t: 42, h: 30, b: 150 }), he: he1, cam: { x: -56, y: 44, z: 2 }, hide: { he: true }, back: function (D) { aisle(D, 1); } });
    // 3  the run: under the bar
    S(0.09, { you: P(YOU, { x: -30, y: 29, t: 24, tw: 0.2, h: 40, af: [-172, -178], ab: [-10, 20], b: 178, bl: 34, lf: [30, 3], lb: [-34, 6], c: 176, cl: 1.4 }), he: P(he1, { x: 66, af: [40, 96], ab: [30, 90], b: 150 }), cam: { x: 36, y: cy(0.96, 245), z: 0.96 }, fx: { lines: 1 }, back: function (D) { aisle(D, 1); greatDoors(D, 70, 0.8); } });
    // 4  shoulder first, the whole body one line from the heel: the board gives
    var ram = P(YOU, { x: -9, y: 31, t: 34, tw: 0.3, h: 24, af: [8, 4], ab: [20, 30], b: null, lf: [6, 0], lb: [-35, 0], c: 172, cl: 1.3 });
    var hit = P(HE, { x: 72, y: 40, t: 74, tw: 0.2, h: -26, af: [10, 30], ab: [30, 60], b: 60, lf: [30, 0], lb: [2, 0], c: 10, cl: 1.2 });
    S(0.12, { you: ram, he: hit, cam: { x: 38, y: 56, z: 1.4 }, fx: { hit: [38, 58, 22, 84, 'cut'], shake: [3, 0], dust: [-46, -1] }, back: function (D) { aisle(D, 1); greatDoors(D, 78, 1.2); } });
    // 5  along the aisle: he has thrown the bar across his own door frame and hangs on it. The leaves are open by a hand. Nothing moves
    function bar(D, bend, y) { D.poly([-DW - 20, y - 5, 0, y - 5 + bend, DW + 20, y - 5, DW + 20, y + 5, 0, y + 5 + bend, -DW - 20, y + 5], 'ink'); D.poly([-DW - 18, y - 3, 0, y - 3 + bend, DW + 18, y - 3, DW + 18, y + 3, 0, y + 3 + bend, -DW - 18, y + 3], 'blade'); D.box(-DW - 14, y - 5, 5, 10, 'ink'); D.box(DW + 9, y - 5, 5, 10, 'ink'); }
    function pushing(D, x, y, s, a) { youBack(D, x, y, s, a, { push: 1, l: -14, r: 12, edge: 'mid' }); }
    S(0.62, { cam: { x: 0, y: cy(0.9, 232), z: 0.9 }, hide: none, back: function (D) { along(D, { gap: 0.16, path: 'mid' }); }, over: function (D) { heFront(D, 0, 0, 1, 0, [-41, 66], [41, 66], [[-26, 0], [26, 0]]); bar(D, 4, 68); pushing(D, -44, -48, 1.05, -28); } });
    // 6  close: it bends round him
    S(0.24, { cam: { x: 0, y: 74, z: 1.9 }, hide: none, back: function (D) { along(D, { gap: 0.3, path: 'mid' }); }, over: function (D) { heFront(D, 0, 2, 1, 0, [-37, 70], [37, 70], [[-26, 0], [26, 0]]); bar(D, 15, 62); D.poly([-3, 70, 1, 83, 3, 76, 6, 84, 4, 69], 'ink'); D.poly([-9, 70, -6, 78, -5, 71], 'ink'); } });
    // 7  it snaps: paper and ink changed over, once
    function snapped(D, r, s) { half(D, -DW - 6 - r * 0.5, 66 + r * 0.5, 24 + r * 0.4, 50, s || 1); half(D, DW + 6 + r * 0.5, 66 + r * 0.7, 156 - r * 0.5, 50, s || 1); }
    S(0.09, { cue: 'break', cam: { x: 0, y: 70, z: 1.25 }, hide: none, fx: { inv: 1, shake: [0, -4] }, back: function (D) { along(D, { gap: 0.4, path: 'mid' }); }, over: function (D) { heFront(D, 0, 4, 1, 0, [-46, 104], [46, 104], [[-26, 2], [26, 2]]); snapped(D, 10); chips(D, 0, 78, 40, 1, 'blade'); } });
    // 8  both leaves go, and he with them
    S(0.1, { cam: { x: 0, y: cy(0.66, 214), z: 0.66 }, hide: none, fx: { shake: [0, 3] }, back: function (D) { along(D, { gap: 0.62, path: 'blade' }); }, over: function (D) { heFront(D, 10, 46, 0.84, -14, [-46, 100], [44, 112], [[-32, 22], [26, 16]]); snapped(D, 46); chips(D, 0, 70, 74, 1.1, 'ink'); youBack(D, -46, -54, 1.1, -20, { push: 1, l: -16, r: 14, edge: 'ink', mantle: 'paper' }); } });
    // 9  as far down the church as one can stand: a road of light, your shadow the length of it, and him, small, still going
    function road(D, u) { quad(D, u, 'ink'); }
    S(0.9, { cam: { x: 0, y: cy(0.46, 150), z: 0.46 }, hide: none, back: function (D) {
      along(D, { gap: 0.93, path: 'blade' });
      road(D, [[-13, 0, 1.34], [-4, 0, 1.34], [-0.5, 0, 1.55], [0.5, 0, 1.55], [4, 0, 1.34], [13, 0, 1.34], [16, 0, 2.1], [12, 0, 3.3], [5.5, 0, 3.8], [6, 0, 4.4], [1, 0, 5.8], [-5, 0, 4.4], [-5, 0, 3.8], [-12, 0, 3.3], [-15, 0, 2.1]]);
    }, over: function (D) { heFront(D, 8, 138, 0.46, -28, [-52, 104], [50, 112], [[-34, 24], [28, 8]]); half(D, -36, 128, 60, 30, 0.8); half(D, 38, 104, 130, 30, 0.8); youBack(D, 0, -21, 1.3, 0, { l: -11, r: 11, edge: 'ink', mantle: 'paper' }); } });
    // 10  outside: he comes out of the dark, backwards
    var fly = P(HE, { x: 5, y: 68, r: 34, t: 88, tw: 0.3, h: -16, af: [-20, 10], ab: [150, 120], b: null, lf: [26, -20, 1], lb: [22, -34, 1], c: 0, cl: 1.4 });
    S(0.1, { he: fly, cam: { x: 20, y: 92, z: 0.86 }, hide: { you: true }, fx: { shake: [3, 0] }, back: function (D, c) { outside(D, c, { whole: 1 }); }, over: function (D) { half(D, 78, 150, 40, 30, 1); half(D, 92, 70, -20, 30, 1); chips(D, 20, 110, 54, 1, 'ink'); } });
    // 11  close: over he goes
    S(0.11, { he: P(fly, { x: 74, y: 62, r: 122, h: -10, c: -30 }), cam: { x: 78, y: 74, z: 1.5 }, hide: { you: true }, back: function (D, c) { outside(D, c); } });
    // 12  down, on the flat of his back
    S(0.14, { cue: 'land', he: P(HE, { x: 78, y: 16, t: 172, tw: 0.2, h: -20, af: [60, 100], ab: [-150, -170], b: null, lf: [30, 26, 1], lb: [22, 32, 1], c: 60, cl: 1.2 }), cam: { x: 74, y: 52, z: 1.05 }, hide: { you: true }, fx: { shake: [0, 5], dust: [70, -1, 118, 1] }, back: function (D, c) { outside(D, c); }, over: function (D) { chips(D, 90, 40, 50, 0.9, 'ink'); } });
    // 13  very far: the size of what he was thrown out of, and he in the white before it
    S(0.7, { he: P(HE, { x: 62, y: 13, t: 168, tw: 0.2, h: -20, af: [-160, 170], ab: [-170, 170], b: null, lf: [26, 0], lb: [18, 0], c: 170, cl: 0.7 }), cam: { x: 138, y: 230, z: 0.3 }, hide: { you: true }, back: function (D, c) { outside(D, c); } });
    // 14  from behind you: you walk to the sill, he is getting to his knees beyond it
    S(0.5, { he: P(KNEEL, { x: 33, y: 20, s: 0.5, t: 48, h: -30 }), cam: { x: 0, y: H * 0.44 / 1.6 - 42, z: 1.6 }, hide: { you: true }, back: function (D) { D.fill('blade'); D.poly([-600, 0, 600, 0, 600, -600, -600, -600], 'paper'); D.box(-600, -26, 1200, 3, 'mid'); D.box(-600, -44, 1200, 4, 'ink'); D.box(-600, -400, 1200, 358, 'ink'); D.poly([-40, -44, 46, -44, 70, -300, -70, -300], 'blade'); D.box(-600, -400, 1200, 0, 'ink'); }, over: function (D) { D.box(-600, -400, 553, 1200, 'ink'); D.box(51, -400, 553, 1200, 'ink'); youBack(D, -22, -48, 1.18, 0, { l: -12, r: 9, blade: 1, edge: 'ink', mantle: 'paper' }); } });
    // 15  over the sill, out of the dark, the light down your front
    var step = P(YOU, { x: -50, y: 44, t: 84, tw: 0.4, h: -10, af: [-84, -60], ab: [-120, -100], b: -70, bl: 40, lf: [20, 5], lb: [-16, 0], c: -165, cl: 1 });
    S(0.3, { you: step, cam: { x: -44, y: 58, z: 1.75 }, hide: { he: true }, back: function (D, c) { outside(D, c); rim(D, step, 'you', 2.2, 0.6, 'blade'); } });
    // 16  the picture it leaves
    S(0.95, { you: YEND, he: KNEEL, cam: { x: 3, y: cy(0.88, 236), z: 0.88 }, back: function (D, c) { outside(D, c); rim(D, YEND, 'you', 2.6, 0.6, 'blade'); }, under: function (D) { kneeBar(D); } });
    return shots;
  }

  // ================================================================== he puts you out
  function small(D) {   // the small door, cut through: a hole in a black wall, lower than your chest
    var i; D.fill('paper'); for (i = -4; i < 5; i++) { D.box(i * 92 + 30, 0, 24, 520, 'mid', 0.45); D.box(i * 92 + 25, 150, 34, 9, 'mid', 0.45); }
    D.floor('ink'); D.box(-1100, 0, 1024, 1200, 'ink'); D.box(-1100, 0, 1024, SH, 'mid'); D.box(-1100, -2, 1024, 3, 'ink');
  }
  function lost(o) {
    var H = o.H || 330, shots = [], none = { you: true, he: true };
    function S(d, s) { s.d = d; shots.push(s); }
    var cy = function (z, py) { return (py / 330 - 0.56) * H / z; };
    var palm = function (D, p, s) { var h = B.body(p, 'rival').hand, i; for (i = 0; i < 5; i++) D.box(h[0] - (i === 0 ? 9 : i === 4 ? 12 : 15), h[1] - 15 + i * 6.6, 17, 4.4, 'ink'); D.box(h[0] - 1, h[1] - 15, 6, 31, 'ink'); };
    var u1 = P(YOU, { x: -56, y: 40, t: 92, tw: 0.3, h: -4, af: [-20, 50], ab: 'grip', b: 78, lf: [15, 0], lb: [-11, 0] });
    var h1 = P(HE, { x: 34, y: 46, t: 84, tw: 0.2, h: -10, af: [-80, -40], b: 100, lf: [14, 0], lb: [-14, 0] });
    // 1  wide: the hole behind you comes to your belt. He is in no hurry
    S(0.5, { you: u1, he: h1, cam: { x: -14, y: cy(0.78, 245), z: 0.78 }, back: function (D) { small(D); D.box(-74, -8, 36, 5, 'mid'); } });
    // 2  close: his open hand, five boards, laid on your chest
    var u2 = P(u1, { x: -45, y: 41, t: 98, h: -16, af: [-60, -20], ab: [-120, -100], b: -30, bl: 30 }), h2 = P(HE, { x: 13, y: 46, t: 82, tw: 0.2, h: -18, af: [-52, -28], ab: [-110, -90], b: null });
    S(0.34, { you: u2, he: h2, cam: { x: -22, y: 62, z: 1.65 }, back: function (D) { small(D); }, over: function (D) { palm(D, h2); } });
    // 3  one push: you go in where you do not fit
    var fold = P(YOU, { x: -92, y: 22, t: 50, tw: 0.4, h: 26, af: [-20, -70], ab: [30, -20], b: null, lf: [42, 14, 1], lb: [40, -6, 1], c: 150, cl: 0.6 });
    S(0.1, { cue: 'break', you: fold, he: P(h2, { x: 8, t: 60, af: [-44, -14], lf: [24, 0], lb: [-16, 0] }), cam: { x: -44, y: 52, z: 1.15 }, fx: { lines: -1, shake: [-4, 0] }, back: function (D) { small(D); }, over: function (D) { palm(D, P(h2, { x: 8, t: 60, af: [-44, -14] })); } });
    // 4  and there you stick. He looks
    S(0.5, { you: fold, he: P(h1, { x: 30, t: 78, h: -26 }), cam: { x: -20, y: cy(0.86, 250), z: 0.86 }, back: function (D) { small(D); } });
    // 5  close: the end of the bar, set against you
    var h5 = P(HE, { x: 38, y: 42, t: 72, tw: 0.2, h: -30, af: [-80, -40], ab: 'grip', b: -6 });
    S(0.3, { you: fold, he: h5, cam: { x: -60, y: 44, z: 1.9 }, back: function (D) { small(D); } });
    // 6  gone
    S(0.09, { he: P(h5, { x: 6, t: 60, af: [-20, -14], lf: [24, 0], lb: [-18, 0] }), you: P(fold, { x: -132, y: 28, t: 20, c: 0 }), cam: { x: -62, y: 50, z: 1.05 }, fx: { lines: -1 }, back: function (D) { small(D); } });
    // 7  very far: a black wall, one lit hole, and something thrown out of it
    S(0.4, { you: P(YOU, { x: 4, y: -84, r: 60, t: 40, h: 20, s: 1, af: [60, 80], ab: [120, 140], b: null, lf: [20, -20, 1], lb: [-6, -34, 1], c: 90, cl: 1.2 }), cam: { x: 0, y: cy(0.27, 287), z: 0.27 }, hide: { he: true }, back: function (D) { front(D, {}); } });
    // 8  the ground
    var down = P(YOU, { x: -20, y: -50, t: 172, tw: 0.3, h: 4, af: [-30, -14], ab: [96, 60], b: null, lf: [28, -3, 1], lb: [18, 14, 1], c: 176, cl: 0.8 });
    S(0.16, { cue: 'land', you: down, cam: { x: -30, y: -12, z: 1.45 }, hide: { he: true }, fx: { shake: [0, 5] }, back: function (D) { front(D, {}); }, over: function (D) { chips(D, -14, -44, 40, 0.7, 'mid'); } });
    // 9  he bends to look out. There is no room left in the door
    var up = P(YOU, { x: -34, y: -60, t: 40, tw: 0.3, h: 30, af: [-60, -88], ab: [-80, -96], b: null, lf: [-10, -14, 1], lb: [-32, -12, 1], c: -150, cl: 0.7 });
    S(0.6, { you: up, cam: { x: 0, y: 0, z: 1.25 }, hide: { he: true }, back: function (D) { front(D, {}); inDoor(D); } });
    // 10  it shuts
    S(0.12, { you: up, cam: { x: 0, y: 30, z: 0.8 }, hide: { he: true }, back: function (D) { front(D, { lit: 0.3 }); } });
    // 11  and is a wall
    S(1.1, { you: up, cam: { x: 0, y: cy(0.48, 246), z: 0.48 }, hide: { he: true }, back: function (D) { front(D, { lit: 0 }); D.box(-SW, 0, SW * 2, 3, 'accent'); } });
    return shots;
  }

  B.moments.nave = function (o) { o = o || {}; return o.side === 'r' ? lost(o) : won(o); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
