// SHOW ME MY RIVAL 2.0 - the Kiln's big moment, which ends the fight: "The iron was still hot."
// One blow leaves a glowing cut in the smith. The second goes into the same cut: the crack runs out of him through the floor and up the
// oven, the oven splits, and every blade he ever hung up comes down and stands round the two of you. If he wins, you are the iron.
// Reels of held drawings for R.Beats.stage().reel(): R.Beats.moments.kiln({ side: 'p' | 'r', ending, W, H }) -> shots.
(function (R) {
  'use strict';
  var M = Math, DEG = M.PI / 180, B = R.Beats, NONE = { you: true, he: true };
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  function hash(n) { var v = M.sin(n * 127.1 + 11.7) * 43758.5453; return v - M.floor(v); }
  // a flat shape, turned (a: where its local +y points, 90 = upright), sized and put down
  function put(D, pts, x, y, a, s, col) { var c = M.cos((a - 90) * DEG), n = M.sin((a - 90) * DEG), o = [], i; for (i = 0; i < pts.length; i += 2) o.push(x + (pts[i] * c - pts[i + 1] * n) * s, y + (pts[i] * n + pts[i + 1] * c) * s); D.poly(o, col); }

  // ------------------------------------------------------------------ the things
  // a blade as he makes them: no hilt yet, only the bare tang it hung by. Its point is at 0, its tang at 100.
  var IRON = [[0, 0, 7, 16, 6.5, 80, 2, 82, 2, 100, -2, 100, -2, 82, -6.5, 80, -7, 16], [0, 0, 10, 26, 7, 84, 2, 86, 2, 98, -2, 98, -2, 86, -7, 84, -5, 10], [0, 0, 5, 12, 5, 76, 12, 78, 12, 82, 2, 82, 2, 100, -2, 100, -2, 82, -12, 82, -12, 78, -5, 76, -5, 12]];
  // the same, driven into the floor: the point is gone
  var STUCK = [[-3.5, 0, 3.5, 0, 5.5, 12, 5, 70, 12, 71, 12, 76, 1.7, 76, 1.7, 94, -1.7, 94, -1.7, 76, -12, 76, -12, 71, -5, 70, -5.5, 12], [-4, 0, 5, 0, 7.5, 14, 5.5, 78, 1.7, 80, 1.7, 94, -1.7, 94, -1.7, 80, -5.5, 78, -4, 6], [-3, 0, 3, 0, 4, 64, 10, 65, 10, 70, 1.7, 70, 1.7, 92, -1.7, 92, -1.7, 70, -10, 70, -10, 65, -4, 64]];
  // the row under the roof. gone: how far each has fallen
  function hang(D, gone, near, up) {
    var i, x, n, ROOF = 330 + (up || 0);
    D.box(-900, ROOF + 60, 1800, 900, 'ink');
    for (i = -22; i < 22; i++) { x = i * 27 + 12 + hash(i + 60) * 9; put(D, IRON[(i + 44) % 3], x, ROOF - 34 - hash(i + 90) * 26 - (gone || 0), 90, 1.25, 'mid'); if (!gone) D.box(x - 1, ROOF + 50, 2, 16, 'mid'); }
    for (i = -14; i < 14; i++) { x = i * 43 + 5 + hash(i + 30) * 15; n = hash(i + 7) * 44; put(D, IRON[(i + 42) % 3], x, ROOF - 78 - n + (near || 0), 90, 1.75, 'ink'); }
  }
  // a crack: a run of points, w0 wide where it begins and w1 where it ends
  function crack(D, p, w0, w1, col, part) {
    var n = p.length >> 1, a = [], b = [], i, w, m = M.max(2, M.round(n * (part || 1))), dx, dy, l, k;
    for (i = 0; i < m; i++) { k = M.min(n - 1, i + 1); dx = p[k * 2] - p[M.max(0, k - 2) * 2]; dy = p[k * 2 + 1] - p[M.max(0, k - 2) * 2 + 1]; l = M.sqrt(dx * dx + dy * dy) || 1; w = (w0 + (w1 - w0) * i / (m - 1)) / 2 * (i % 2 ? 1.35 : 0.8); a.push(p[i * 2] - dy / l * w, p[i * 2 + 1] + dx / l * w); b.unshift(p[i * 2] + dy / l * w, p[i * 2 + 1] - dx / l * w); }
    D.poly(a.concat(b), col);
  }
  // the oven: a thick arch of stone in the middle tone round a pale mouth. x, y: the middle of its foot. open: 0 whole .. 1 parted, each half leaning away
  var RO = 100, RI = 50, AY = 96;
  function half(D, x, y, s, m, open) {
    var o = [], i, a, t = -m * open * 7 * DEG, px = m * RO, c = M.cos(t), n = M.sin(t);
    function T(u, v) { u = u * m - px; return [x + (px + m * open * 5 + u * c - v * n) * s, y + (u * n + v * c) * s]; }
    function add(u, v) { var q = T(u, v); o.push(q[0], q[1]); }
    add(RO, 0); for (i = 0; i <= 8; i++) { a = i / 8 * 90 * DEG; add(RO * M.cos(a), AY + RO * M.sin(a)); } if (open) { add(7, AY + 84); add(-4, AY + 70); add(5, AY + 60); }
    for (i = 8; i >= 0; i--) { a = i / 8 * 90 * DEG; add(RI * M.cos(a), AY + RI * M.sin(a)); } add(RI, 0); D.poly(o, 'mid');
    for (i = 0; i < 4; i++) { a = (i * 22.5) * DEG; o = T(RI * M.cos(a), AY + RI * M.sin(a)); a = T(RO * M.cos(a), AY + RO * M.sin(a)); D.line(o[0], o[1], a[0], a[1], 1.6 * s, 'ink'); }
    o = T(RI, 46); a = T(RO, 46); D.line(o[0], o[1], a[0], a[1], 1.6 * s, 'ink');
  }
  function mouth(D, x, y, s, wide) { var o = [], i, a, r = RI + (wide || 3); o.push(x + r * s, y); for (i = 0; i <= 12; i++) { a = i * 15 * DEG; o.push(x + r * M.cos(a) * s, y + (AY + r * M.sin(a)) * s); } o.push(x - r * s, y); D.poly(o, 'accent'); }
  function fire(D, x, y, s, k) { var i, h; for (i = 0; i < 5; i++) { h = [34, 52, 74, 46, 30][(i + (k || 0)) % 5]; D.tri(x + (-46 + i * 19) * s, y, x + (-46 + i * 19 + 17) * s, y, x + (-46 + i * 19 + 6 + (i % 2) * 5) * s, y + h * s, 'paper'); } }
  function oven(D, x, y, s, open, k) { mouth(D, x, y, s, open ? 12 : 3); fire(D, x, y, s, k); half(D, x, y, s, -1, open || 0); half(D, x, y, s, 1, open || 0); }
  // the crack in the wall over it: goes up out of the picture
  var UP = [0, 140, 7, 165, -6, 192, 9, 222, -4, 256, 12, 290, 2, 326, 14, 366, 6, 410, 16, 460, 8, 520];
  function scaled(p, x, y, s) { for (var o = [], i = 0; i < p.length; i += 2) o.push(x + p[i] * s, y + p[i + 1] * s); return o; }
  function wall(D, x, y, s, w0, part) { crack(D, scaled(UP, x, y, s), w0 * s, w0 * 0.3 * s, 'accent', part); }
  // the floor, and the crack in it from his feet to the oven's
  var FLOOR = [62, 2, 50, -9, 40, -5, 24, -17, 8, -10, -10, -20, -30, -12, -48, -20, -66, -10, -76, 2], STONES = [-76, 0, -69, 24, -80, 46, -72, 74, -82, 98, -66, 124, -62, 148, -36, 160, -26, 178, -4, 188, 7, 204, -5, 226];
  function ground(D, open) { D.poly([-1800, 0, 1800, 0, 1800, -1200, -1800, -1200], 'ink'); if (open) crack(D, FLOOR, 9, 6, 'accent'); }

  // the standing blades, seen from far and high: rows from the wall (h0) down to y1, each nearer and larger; a ring and the road of light to the oven are left free
  function wood(D, h0, y1, rx, ry) {
    var y, i, x, z, n = 0, j = 0, c;
    for (y = h0 - 4; y > y1; y -= 27 * z, j++) {
      z = 0.5 + (h0 - y) / 230;
      for (i = -26; i <= 26; i++) {
        n++; x = (i + (j % 2) / 2 + (hash(n) - 0.5) * 0.36) * 40 * z; if (M.abs(x) > 420 || (y > 0 && M.abs(x) < 62 + (h0 - y) * 0.95 + 14)) continue;
        c = (x / rx) * (x / rx) + (y / ry) * (y / ry); if (c < 1) continue;
        c = hash(n + 500); put(D, STUCK[(n * 7) % 3], x, y - hash(n + 77) * 7 * z, 90 + (hash(n + 900) - 0.5) * 15, z * (0.5 + c * 0.16), c > 0.88 ? 'accent' : 'mid');
      }
    }
  }
  // the same from near. Behind the two, against the wall, in ink ...
  function behind(D, up) { for (var i = 0, x, m, c; i < 28; i++) { m = i % 2 ? 1 : -1; c = hash(i + 3); x = m * ((m > 0 ? 116 : 88) + (i >> 1) * 21 + c * 6); put(D, STUCK[i % 3], x, up || 0, 90 + (hash(i + 40) - 0.5) * 12, 0.7 + c * 0.55, i % 4 === 1 ? 'mid' : 'ink'); } }
  // ... and before them, on the dark of the floor, nearer and larger
  function row(D, y, s, n, sd) { for (var i = -n; i <= n; i++) { var c = hash(i + sd), x = (i + (c - 0.5) * 0.3 + (sd % 2) / 2) * 33 * s; put(D, STUCK[(i + 60) % 3], x, y - c * 8 * s, 90 + (hash(i + sd + 9) - 0.5) * 13, s * (0.52 + 0.1 * hash(i + sd + 5)), c > 0.84 ? 'accent' : 'mid'); } }
  function before(D) { put(D, STUCK[0], 2, -72, 86, 0.66, 'blade'); row(D, -74, 1, 10, 41); row(D, -132, 1.45, 8, 80); row(D, -224, 2.1, 7, 121); }
  // the head of his hammer, off its shaft. a: its long side's lean
  function head(D, x, y, a, s) { put(D, [-9, -13, 9, -13, 9, 13, -9, 13], x, y, a, s * 1.22, 'ink'); put(D, [-6.8, -11, 6.8, -11, 6.8, 11, -6.8, 11], x, y, a, s * 1.22, 'blade'); put(D, [-6.8, 5, -1, 1.5, 0, -2, 3, -4, 1.6, -0.6, 0.6, 3, -6.8, 8], x, y, a, s * 1.22, 'ink'); }

  // ------------------------------------------------------------------ the bodies
  function anchors(p, who) { return B.body(who === 'he' ? P(p, { form: p.form || 'kiln' }) : p, who === 'he' ? 'rival' : 'you'); }
  // the cut across him, hot. It leans with his back
  function cut(D, p, s, grow) {
    var c = anchors(p, 'he').chest, a = 42 - (90 - (p.t || 84)) * (p.f || 1) * 0.5, g = grow || 1;
    put(D, [0, -25 * g, 5, -8, 3, 4, 2, 23 * g, -4, 9, -2, -5], c[0], c[1] - 4, a, s * 1.25, 'ink'); put(D, [0, -23 * g, 3, -8, 1.4, 4, 0.8, 21 * g, -2.4, 9, -0.6, -5], c[0], c[1] - 4, a, s * 1.25, 'accent');
  }
  var ON = { x: -60, y: 43, f: 1, t: 80, tw: 0.3, af: [-70, -20], ab: 'grip', b: 35, lf: [14, 0], lb: [-13, 0], c: -110, cl: 0.9 };
  var CUT1 = P(ON, { x: 0, y: 35, t: 54, tw: 0.4, h: 12, af: [0, -20], b: -34, sw: -150, lf: [22, 0], lb: [-30, 0], c: 160, cl: 1.3 });
  var OFF1 = P(ON, { x: -30, y: 38, t: 70, tw: 0.4, af: [-60, -30], b: -22, lf: [16, 0], lb: [-18, 0], c: 170, cl: 1 });
  var DRAW = P(ON, { x: -34, y: 32, t: 78, tw: 0.7, h: 4, af: [120, 100], b: 152, lf: [22, 0], lb: [-24, 0], c: -130, cl: 1 });
  var CUT2 = P(CUT1, { x: 2, y: 30, t: 46, lf: [26, 0], lb: [-36, 0], sw: -172, b: -40 });
  var IN   = P(CUT2, { x: -10, sw: 0, y: 28, t: 48, h: 18, b: -14, af: [4, -4], lb: [-30, 0] });
  var BACK = P(OFF1, { x: -46, y: 34, t: 66, b: -20 });
  var DUCK = P(ON, { x: -50, y: 27, t: 60, tw: 0.4, h: -10, af: [20, 80], ab: 'grip', b: 150, lf: [18, 0], lb: [-20, 0], c: 100, cl: 1.1 });
  var STAND = P(ON, { y: 45, t: 86, af: [-84, -66], ab: [-100, -84], b: -58, lf: [9, 0], lb: [-10, 0], c: -104, cl: 0.8 });
  var HE = { x: 62, f: -1, form: 'kiln', c: -100, cl: 1 };
  var REEL = P(HE, { x: 60, y: 41, t: 106, tw: 0.6, h: -20, af: [-10, 24], ab: [-150, -120], b: 34, lf: [16, 0], lb: [-14, 0], c: 40, cl: 1.2 });
  var LOOK = P(HE, { y: 44, t: 86, tw: 0.7, h: -34, af: [-84, -50], ab: [-104, -76], b: -70, lf: [14, 0], lb: [-12, 0] });
  var LIFT = P(HE, { x: 60, y: 47, t: 100, tw: 0.8, h: -14, af: [60, 118], ab: 'grip', b: 96, bl: 40, lf: [12, 0], lb: [-12, 0] });
  var HURT = P(LIFT, { y: 41, t: 112, h: 26, af: [74, 108], b: 84, lf: [18, 0], lb: [-10, 0], c: 30, cl: 1.3 });
  var SAG  = P(HE, { x: 62, y: 40, t: 92, tw: 0.6, h: -20, af: [30, 80], ab: [-110, -90], b: 104, bl: 40, lf: [15, 0], lb: [-14, 0] });
  var KNEEL = P(HE, { x: 60, y: 18, t: 66, tw: 0.4, h: -30, af: [-74, -92], ab: [-100, -84], b: null, lf: [2, 0], lb: [-30, 0], c: -100, cl: 0.8 });
  function shaft(D, p) {   // his hammer without its head
    var h = anchors(P(p, { b: null }), 'he').hand, a = (p.b || 0) * DEG, f = p.f || 1, x = M.cos(a) * f, y = M.sin(a); D.line(h[0] - x * 8, h[1] - y * 8, h[0] + x * 42, h[1] + y * 42, 2.6, 'ink'); }

  // ------------------------------------------------------------------ the place it leaves
  function room(D, k) { D.fill('paper'); oven(D, 0, 0, 1, 0, k); hang(D); ground(D, 0); }
  function broken(D, k, open) { D.fill('paper'); wall(D, 0, 0, 1, 30); oven(D, 0, 0, 1, open || 1, k); D.box(-900, 390, 1800, 900, 'ink'); }
  (B.after = B.after || {}).kiln = { back: function (D) { broken(D, 0); behind(D); ground(D, 1); before(D); head(D, 97, 9, 74, 1); } };
  var after = B.after.kiln.back;
  function bare(D) { broken(D, 0); behind(D); ground(D, 1); before(D); }

  function won(o) {
    var shots = [];
    function S(d, s) { s.d = d; shots.push(s); }
    // 1  close: the first blow goes through him
    S(0.12, { you: CUT1, he: REEL, cam: { x: 28, y: 58, z: 1.28 }, front: 'you', fx: { shake: [3, 0] }, back: function (D) { room(D, 1); } });
    // 2  very close: it has left a cut, and the cut is hot
    S(0.55, { you: OFF1, he: LOOK, cam: { x: 58, y: 74, z: 2.35 }, hide: { you: true }, back: function (D) { room(D, 0); }, over: function (D) { cut(D, LOOK, 1); } });
    // 3  very far: how large the room is, how many hang there
    S(0.45, { you: DRAW, he: LIFT, cam: { x: 0, y: 150, z: 0.5 }, back: function (D) { room(D, 1); }, over: function (D) { cut(D, LIFT, 1); } });
    // 4  close on you: the blade goes back along the same line
    S(0.32, { you: DRAW, he: LIFT, cam: { x: -36, y: 66, z: 1.75 }, hide: { he: true }, back: function (D) { room(D, 1); } });
    // 5  the held breath
    S(0.55, { you: DRAW, he: LIFT, cam: { x: 8, y: 74, z: 0.95 }, back: function (D) { room(D, 0); }, over: function (D) { cut(D, LIFT, 1); } });
    // 6  the same line again
    S(0.08, { you: CUT2, he: HURT, cam: { x: 34, y: 60, z: 1.42 }, front: 'you', fx: { lines: 1 }, back: function (D) { room(D, 1); } });
    // 7  the one drawing with paper and ink changed over
    S(0.08, { you: IN, he: HURT, cam: { x: 50, y: 66, z: 2.1 }, front: 'you', fx: { inv: 1, hit: [60, 66, 44, -48, 'cut'] }, back: function (D) { room(D, 1); } });
    // 8  it goes on out of him: up the shaft, down into the floor
    S(0.12, { you: IN, he: HURT, cam: { x: 36, y: 72, z: 1.12 }, fx: { shake: [0, 3] }, back: function (D) { room(D, 1); }, over: function (D) { var a = anchors(HURT, 'he'), c = a.chest, t = a.tip; cut(D, HURT, 1.05, 1); crack(D, [c[0], c[1] - 18, c[0] - 5, 30, c[0] + 4, 18, c[0] - 2, 2, 50, -9, 40, -5, 24, -17, 12, -10], 5, 5, 'accent'); crack(D, [a.hand[0], a.hand[1], (a.hand[0] + t[0]) / 2 + 4, (a.hand[1] + t[1]) / 2, t[0] - 3, t[1] - 4, t[0] + 5, t[1] + 9], 3, 6, 'ink'); } });
    // 9  along the floor to the oven's foot and up its stones
    S(0.1, { you: IN, he: HURT, cam: { x: -4, y: 116, z: 1.0 }, hide: NONE, back: function (D) { room(D, 0); crack(D, FLOOR, 9, 6, 'accent'); crack(D, STONES, 6, 11, 'accent'); } });
    // 10  the oven splits
    S(0.16, { you: BACK, he: HURT, cam: { x: 0, y: 130, z: 0.62 }, cue: 'break', fx: { shake: [0, -4] }, back: function (D) { broken(D, 1, 1.9); hang(D); ground(D, 1); }, over: function (D) { cut(D, HURT, 1.05, 1); stones(D, 0, 190, 1); } });
    // 11  under the roof, silence: one of them is already lower than the others
    S(0.42, { cam: { x: 6, y: 262, z: 1.3 }, hide: NONE, back: function (D) { broken(D, 0); hang(D); put(D, IRON[1], 4, 190, 90, 1.75, 'blade'); } });
    // 12  all of them
    S(0.1, { you: DUCK, he: SAG, cam: { x: 0, y: 122, z: 0.45 }, back: function (D) { broken(D, 1); ground(D, 1); hang(D, 150, -110); } });
    S(0.09, { you: DUCK, he: SAG, cam: { x: 0, y: 78, z: 1.0 }, back: function (D) { broken(D, 0); behind(D, 70); ground(D, 1); }, over: function (D) { rain(D); } });
    // 14  they stand
    S(0.12, { you: DUCK, he: SAG, cam: { x: 0, y: 56, z: 0.74 }, cue: 'land', fx: { shake: [0, 5] }, back: function (D) { broken(D, 1); behind(D); ground(D, 1); before(D); } });
    // 15  as far as the camera goes: hundreds, and none has touched them
    S(1.0, { you: STAND, he: SAG, cam: { x: 0, y: 44, z: 0.42 }, back: ring });
    // 16  close: the head of the hammer leaves its shaft
    S(0.34, { you: STAND, he: P(SAG, { b: null }), cam: { x: 66, y: 100, z: 1.5 }, hide: { you: true }, back: bare, over: function (D) { shaft(D, SAG); cut(D, SAG, 1); head(D, 104, 126, 40, 1); } });
    // 17  middle, low: it lands before he does
    S(0.3, { you: STAND, he: KNEEL, cam: { x: 52, y: 44, z: 1.2 }, hide: { you: true }, fx: { shake: [0, 4], dust: [84, -1, 108, 1] }, back: after, over: function (D) { cut(D, KNEEL, 0.9); } });
    // 18  the picture it leaves
    S(0.95, { you: STAND, he: KNEEL, cam: { x: 7, y: 56, z: 0.76 }, back: after, over: function (D) { cut(D, KNEEL, 0.9); } });
    return shots;
  }
  function stones(D, x, y, s) { [[-46, 24, 14], [-20, 52, 10], [30, 40, 15], [58, 10, 11], [8, 70, 8]].forEach(function (q, i) { put(D, [-1, -0.7, 0.8, -1, 1, 0.6, -0.6, 1], x + q[0] * s, y + q[1] * s, 60 + i * 50, q[2] * s, i % 2 ? 'ink' : 'mid'); }); }
  function rain(D) { for (var i = 0, x; i < 11; i++) { x = [-88, -24, 2, 98, -52, 24][i]; if (x === undefined) break; put(D, IRON[i % 3], x, [22, 118, 60, 30, 150, 142][i], 90, 1.5, i === 2 ? 'blade' : 'ink'); } }
  function ring(D) {
    var h0 = 78; D.fill('paper'); wall(D, 0, h0, 1.4, 26); oven(D, 0, h0, 1.4, 1, 0);
    D.poly([-900, h0, 900, h0, 900, -900, -900, -900], 'ink'); D.poly([-62, h0, 62, h0, 140, -4, 126, -34, 70, -50, -70, -50, -126, -34, -140, -4], 'paper');
    wood(D, h0, -420, 158, 66); put(D, STUCK[0], 2, -40, 86, 0.6, 'ink'); put(D, [-3.5, 2, 3.5, 2, 3.5, 70, 10, 71, 10, 75, -10, 75, -10, 71, -3.5, 70], 2, -40, 86, 0.6, 'blade');
  }

  // ------------------------------------------------------------------ he wins: you are the iron
  var BLOW = P(HE, { x: 70, y: 31, t: 60, tw: 0.4, h: 0, af: [60, 60], ab: 'grip', b: -10, lf: [22, 0], lb: [-16, 0], c: 110, cl: 1.3 });
  var UNDER = P(ON, { x: -58, y: 28, t: 80, tw: 0.6, h: -10, af: [60, 100], ab: [80, 60], b: 6, lf: [14, 0], lb: [-22, 0], c: -100, cl: 0.9 });
  var UP1 = P(HE, { x: 50, y: 47, t: 100, tw: 0.8, h: -20, af: [60, 118], ab: 'grip', b: 96, bl: 42, lf: [13, 0], lb: [-13, 0] });
  var DOWN = P(BLOW, { x: 66, y: 25, t: 35, h: 24, af: [-10, -4], b: -5, lf: [24, 0], lb: [-20, 0] });
  var FOLD = P(ON, { x: -72, y: 23, t: -16, tw: 0.4, h: -6, af: [-24, 2], ab: [-40, -8], b: 0, bl: 15, lf: [-4, 0], lb: [-14, 0], c: -165, cl: 0.8 });
  var AWAY = { x: 50, f: 1, form: 'kiln', y: 45, t: 80, tw: 0.3, h: -8, af: [-60, -30], ab: [-100, -80], b: 146, bl: 34, lf: [15, 0], lb: [-14, 2], c: -110, cl: 0.9 };
  function heat(D, p) { var a = anchors(p, 'you'), h = a.hand, t = a.tip; function L(u, w, c) { D.line(h[0] + (t[0] - h[0]) * (u - 0.17), h[1] + (t[1] - h[1]) * (u - 0.17), h[0] + (t[0] - h[0]) * (u + 0.17), h[1] + (t[1] - h[1]) * (u + 0.17), w, c); } L(0.62, 6.5, 'ink'); L(0.62, 4.5, 'accent'); }
  // half of your sword. a: where the broken point looks
  function shard(D, x, y, a, s) { put(D, [-2.4, 0, 0, 3, 2.4, -1, 2.4, 20, 0, 27, -2.4, 20], x, y, a, s * 1.35, 'ink'); put(D, [-1.2, 1, 0, 4, 1.2, 1, 1.2, 19, 0, 24, -1.2, 19], x, y, a, s * 1.35, 'blade'); }
  // the smith from behind, at his fire. up: the hammer over him, or down on the anvil
  function smith(D, x, y, s, up) {
    function Q(p, c) { put(D, p, x, y, 90, s, c); }
    Q([-22, 0, -8, 0, -4, 34, 4, 34, 9, 0, 23, 0, 20, 40, 15, 52, -15, 52, -20, 40], 'ink');
    Q([-17, 46, 17, 46, 29, 92, 14, 101, -14, 101, -29, 92], 'ink'); Q([-8, 97, 8, 97, 11, 108, 7, 119, -5, 121, -11, 110], 'ink');
    Q([-6, 52, 0, 52, -5, 26, -13, 14], 'red'); Q([2, 52, 7, 52, 12, 30, 7, 22], 'red');
    if (up) { Q([-29, 92, -21, 84, -14, 124, 8, 142, 4, 149, -20, 131], 'ink'); Q([29, 92, 21, 84, 24, 118, 12, 140, 17, 146, 33, 122], 'ink'); put(D, [-2, -20, 2, -20, 2, 44, -2, 44], x + 10 * s, y + 145 * s, 48, s, 'ink'); put(D, [-19, 34, 19, 34, 19, 58, -19, 58], x + 10 * s, y + 145 * s, 48, s, 'ink'); put(D, [-16, 37, 16, 37, 16, 55, -16, 55], x + 10 * s, y + 145 * s, 48, s, 'blade'); }
    else { Q([-29, 92, -18, 84, 10, 74, 34, 66, 36, 73, 12, 84], 'ink'); Q([29, 92, 20, 82, 34, 64, 44, 68], 'ink'); put(D, [-2, -14, 2, -14, 2, 30, -2, 30], x + 36 * s, y + 70 * s, -4, s, 'ink'); put(D, [-19, 24, 19, 24, 19, 48, -19, 48], x + 34 * s, y + 70 * s, -4, s, 'ink'); put(D, [-16, 27, 16, 27, 16, 45, -16, 45], x + 34 * s, y + 70 * s, -4, s, 'blade'); }
  }
  function anvil(D, x, y, s) { put(D, [-16, 0, 16, 0, 9, 8, 8, 18, 26, 26, 26, 36, -20, 36, -38, 34, -10, 20, -9, 8], x, y, 90, s, 'ink'); }
  function lost(o) {
    var shots = [];
    function S(d, s) { s.d = d; shots.push(s); }
    // 1  middle: the first blow. It stops on your sword, and you go down under it
    S(0.16, { you: UNDER, he: BLOW, cam: { x: 0, y: 66, z: 1.05 }, front: 'he', fx: { shake: [0, 4], dust: [-78, -1, -34, 1] }, back: function (D) { room(D, 1); } });
    // 2  very close: where it hit, your sword is hot
    S(0.5, { you: UNDER, he: BLOW, cam: { x: -34, y: 78, z: 2.4 }, hide: { he: true }, back: function (D) { D.fill('mid'); [[-80, 112], [-60, 60], [-20, 34]].forEach(function (q) { D.line(-120, q[1], 60, q[1], 1.6, 'ink'); }); D.line(-46, 112, -46, 170, 1.6, 'ink'); D.line(-20, 60, -20, 34, 1.6, 'ink'); ground(D, 0); }, over: function (D) { heat(D, UNDER); } });
    // 3  wide: he lifts it again, further
    S(0.45, { you: UNDER, he: UP1, cam: { x: -6, y: 96, z: 0.7 }, back: function (D) { room(D, 1); }, over: function (D) { heat(D, UNDER); } });
    // 4-6  from behind the hammer, straight down: you, on the light of the oven, and its shadow
    [[0.7, 1.5, 26, 0.9], [0.08, 1.05, -2, 1.35], [0.08, 0.62, -34, 1.9]].forEach(function (q, i) {
      S(q[0], { you: tiny(0.34 + i * 0.05, -78), cam: { x: 0, y: 0, z: 1 + i * 0.12 }, hide: { he: true }, back: function (D) { down(D, q[3]); }, over: function (D) { sledge(D, q[2], q[1]); } });
    });
    // 7  the one drawing with paper and ink changed over
    S(0.08, { you: UNDER, he: DOWN, cam: { x: -22, y: 48, z: 1.5 }, front: 'he', cue: 'break', fx: { inv: 1, hit: [-44, 40, 40, -90, 'block'] }, back: function (D) { room(D, 1); } });
    // 8  the sword is in two and you are under it
    S(0.14, { you: FOLD, he: DOWN, cam: { x: -4, y: 66, z: 0.9 }, cue: 'land', front: 'he', fx: { shake: [0, 6], dust: [-88, -1, -10, 1] }, back: function (D) { room(D, 0); dent(D); }, over: function (D) { shard(D, -8, 122, 30, 1.6); } });
    // 9  close, on the floor: the half of it that is not in your hand
    S(0.45, { you: FOLD, he: DOWN, cam: { x: -34, y: 34, z: 1.6 }, hide: { he: true }, back: function (D) { room(D, 1); dent(D); }, over: function (D) { shard(D, -6, 6, 74, 1.1); } });
    // 10  he has already turned round
    S(0.45, { you: FOLD, he: AWAY, cam: { x: -4, y: 60, z: 0.95 }, back: function (D) { room(D, 0); dent(D); } });
    // 11-13  and goes on working; each time we are further away
    [[0.4, 0.62, 1], [0.32, 0.52, 0], [1.1, 0.42, 1]].forEach(function (q, i) {
      S(q[0], { you: P(low(FOLD, -128, 1.5), { x: -34 }), cam: { x: 0, y: 52 + i * 6, z: q[1] }, hide: { he: true }, fx: q[2] ? {} : { shake: [0, 2] }, back: function (D) { forge(D, i, q[2]); } });
    });
    return shots;
  }
  // a pose on floor that lies at height y instead of 0, its body s large
  function low(p, y, s) { var q = P(p, { s: s, y: p.y + y / s }); q.lf = [p.lf[0], p.lf[1] + 1.5 - p.y, 1]; q.lb = [p.lb[0], p.lb[1] + 1.5 - p.y, 1]; return q; }
  function tiny(s, y) { return P(low(UNDER, y, s), { x: 6 }); }
  function down(D, sh) { var i; D.fill('ink'); D.poly([-46, 260, 46, 260, 104, -210, -104, -210], 'paper'); for (i = 0; i < 5; i++) D.line(-104, 40 - i * 46, 104, 40 - i * 46, 2, 'mid'); D.poly([6 - 24 * sh, -62 + 8 * sh, 6 + 24 * sh, -62 + 8 * sh, 6 + 27 * sh, -78 - 12 * sh, 6 - 27 * sh, -78 - 12 * sh], 'mid'); }
  function sledge(D, y, s) { put(D, [-4, 20, 4, 20, 8, 190, -2, 190], 6, y, 66, s, 'ink'); put(D, [-46, -30, 46, -30, 46, 34, -46, 34], 6, y, 84, s, 'ink'); put(D, [-43, -8, 43, -8, 43, 31, -43, 31], 6, y, 84, s, 'blade'); put(D, [-43, -27, 43, -27, 43, -11, -43, -11], 6, y, 84, s, 'mid'); }
  function dent(D) { D.poly([-128, -5, -104, -9, -84, -7, -62, -12, -40, -8, -18, -11, 14, -5, -14, -17, -36, -17, -58, -29, -78, -19, -104, -20], 'mid'); }
  function forge(D, k, up) {
    var h0 = 40; D.fill('paper'); oven(D, 0, h0, 1.75, 0, k); hang(D, 0, 0, 110);
    D.poly([-900, h0, 900, h0, 900, -900, -900, -900], 'ink'); D.poly([-84, h0, 84, h0, 340, -560, -340, -560], 'paper');
    anvil(D, 64, h0 - 14, 1.2); D.box(38, h0 + 28, 50, 6, 'ink'); D.box(40, h0 + 30, 46, 2.4, 'blade'); D.box(54, h0 + 30, 14, 2.4, 'accent'); smith(D, -10, h0 - 20, 1.25, up);
  }
  B.moments.kiln = function (o) { o = o || {}; return o.side === 'r' ? lost(o) : won(o); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
