// SHOW ME MY RIVAL 2.0 - the end of the Wake when it returns in fight 7: "The boards were never boards."
// The wall of the coffin is the row of mourners, shoulder to shoulder. At your last blow the lid is off and every head comes up, at you.
// Then he is let down into the grave, and the ground they stand on turns over like a lid and goes down on him, with all of them on it.
//   R.Beats.moments.shut_wake({ blow, size }) -> shots for stage.reel()
(function (R) {
  'use strict';
  var M = Math, DEG = M.PI / 180, B = R.Beats; if (!B) return;
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  // a: where a shape's own up points
  function put(D, pts, x, y, a, s, col) { var c = M.cos((a - 90) * DEG), n = M.sin((a - 90) * DEG), o = [], i; for (i = 0; i < pts.length; i += 2) o.push(x + (pts[i] * c - pts[i + 1] * n) * s, y + (pts[i] * n + pts[i + 1] * c) * s); D.poly(o, col); }
  function off(x, y, a, s, lx, ly) { var c = M.cos((a - 90) * DEG), n = M.sin((a - 90) * DEG); return [x + (lx * c - ly * n) * s,y + (lx * n + ly * c) * s]; }

  // --- the mourners: a board with an empty hood on it
  var HEAD = [-7,-22,7,-22,13,-8,14,4,8,14,-8,14,-14,4,-13,-8], H1 = [-14,2,-5,14,-20,35], H2 = [14,2,5,14,20,35], HOLE = [-4,-10,4,-10,9,-3,9,5,4,11,-4,11,-9,5,-9,-3];
  function hood(D, x, y, a, s, dx, dy, hole) { put(D, HEAD, x, y, a, s, 'mid'); put(D, H1, x, y, a, s, 'mid'); put(D, H2, x, y, a, s, 'mid'); if (hole !== 0) put(D, HOLE, x + (dx || 0) * s, y + (dy || 0) * s, a, s, hole || 'ink'); }
  var COAT = [-19,0,19,0,17,78,11,92,-11,92,-17,78];
  // (x, y) its foot, a its up, (tx, ty) what it looks at
  function mourner(D, x, y, a, s, tx, ty) {
    var h = off(x, y, a, s, 0, 108), dx = tx - h[0], dy = ty - h[1], l = M.sqrt(dx * dx + dy * dy) || 1, side = (dx * M.sin(a * DEG) - dy * M.cos(a * DEG)) / l;
    put(D, COAT, x, y, a, s, 'mid'); hood(D, h[0], h[1], a - side * 24, s, dx / l * 4, dy / l * 4);
  }
  // the wall of the coffin once its lid is off
  function wall(D, tx, ty, rows, bow) {
    var r, i, x, s, y, w, dx; D.fill('paper');
    for (r = rows; r >= 0; r--) {
      s = 1 - r * 0.13; w = 44 * s; y = 118 + r * 52; if (r < rows) D.box(-900, 0, 1800, y + 46 * s, 'ink');
      for (i = -9; i <= 9; i++) { x = i * w + (r % 2 ? w / 2 : 0) + 12; dx = M.max(-1, M.min(1, (tx - x) / 90)); D.box(x - w / 2, 0, w, y - 16, 'mid'); D.box(x - w / 2 - 1, 0, 2, y - 20, 'ink'); if (bow) hood(D, x, y - 8, 270, s, 0, 0, 0); else hood(D, x, y, 90 - dx * 20, s, dx * 5, -5); }
    }
    D.floor('ink');
  }
  // the room as you know it
  function coffin(D) {
    var i; D.fill('mid'); for (i = -6; i <= 6; i++) D.box(i * 44 - 11, 0, 2, 400, 'ink');
    D.poly([-400,134,400,106,400,700,-400,700], 'ink'); D.poly([-400,134,400,106,400,118,-400,140], 'accent'); D.box(72, 0, 7, 120, 'red'); D.floor('ink');
  }

  // --- the grave from the side. Its left edge is x 0, its right edge the hinge
  var L = 176, DEEP = 236;
  // open: how far the ground right of the grave has turned over, 180 shuts it
  function lid(D, open) {
    var a = open, u = [M.cos(a * DEG),M.sin(a * DEG)], v = [-u[1], u[0]], i, d, T = 20;
    for (i = 0; i < 4; i++) { d = 22 + i * 44; mourner(D, L + u[0] * d, u[1] * d, a + 90, 1, -30, 50); }
    D.poly([L, 0, L + u[0] * L, u[1] * L, L + u[0] * L - v[0] * T, u[1] * L - v[1] * T, L - v[0] * T, -v[1] * T], 'ink');
    D.poly([L - v[0] * T, -v[1] * T, L + u[0] * L - v[0] * T, u[1] * L - v[1] * T, L + u[0] * L - v[0] * (T + 5), u[1] * L - v[1] * (T + 5), L - v[0] * (T + 5), -v[1] * (T + 5)], 'accent');
  }
  function grave(D, open) {
    D.fill('paper'); D.floor('ink');
    D.box(0, -DEEP, L, DEEP + 1, 'paper'); D.poly([L,0,L - 16,-14,L - 16,-DEEP,L,-DEEP], 'mid');
    if (open > 0) D.poly([L - 1,1,1600,1,1600,-20,L - 1,-20], 'paper');
    lid(D, open);
  }
  // the floor of the room, on straps. (x, y) its middle, a its tilt
  function tray(D, x, y, a) { put(D, [-72,0,72,0,72,-9,-72,-9], x, y, a + 90, 1, 'ink'); put(D, [-72,0,-66,0,-66,26,-72,32], x, y, a + 90, 1, 'ink'); put(D, [72,0,66,0,66,32,72,26], x, y, a + 90, 1, 'ink'); }
  function straps(D, y) { D.line(4, 0, 18, y + 28, 4, 'red'); D.line(L - 4, 0, L - 18, y + 28, 4, 'red'); }

  // a coffin
  var HEX = [-0.5,-1.15,0.5,-1.15,0.86,0.42,0.46,1.15,-0.46,1.15,-0.86,0.42];

  // --- the bodies
  var YOU = { f: 1, tw: 0.3, c: -110, cl: 0.9, b: 35, af: [-70,-20], ab: 'grip', lf: [14,0], lb: [-13,0], y: 43, t: 80 }, OFF = { x: 0, y: 9000 };
  var HE = { f: -1, form: 'wake', c: -100, cl: 1, tw: 0.2, t: 86, h: 0, af: [-62,-20], ab: [-96,-84], b: 96, lf: [9,-59,1], lb: [-9,-59,1] };
  function Y(o) { return P(YOU, o); }
  function CALM(o) { return P(P(YOU, { t: 88, b: -58, af: [-84,-70], ab: [-100,-80] }), o); }
  function C(x, y, z) { return { x: x, y: y, z: z }; }
  function streaks(D) { for (var i = 0; i < 6; i++) D.box(12 + i * 27, -60 - (i * 37 % 60), 3, 50 + (i * 29 % 40), 'mid'); }
  // he with his feet at height y, wherever that is
  function he(x, y, o) { return P(P(HE, { x: x, y: (y + 68) / 1.495 }), o); }
  var UP = { h: 46, t: 92, af: [-70,-60], ab: [-104,-92], b: null, c: -92 };

  B.moments.shut_wake = function (o) {
    var z = M.max(0, M.min(1, o.size || 0)), K = o.blow === 'G' ? 'G' : o.blow === 'F' ? 'F' : 'S', shots = [], slow = 0.88 + z * 0.32, rows = M.round(z * 3);
    function S(d, s) { s.d = d; s.hide = { you: !s.you, he: !s.he }; s.you = s.you || OFF; s.he = s.he || OFF; shots.push(s); }
    var A = { S: { y: 30, x: -34, t: 48, tw: 0.6, h: 22, af: [-20,-26], ab: [-130,-110], b: -30, lf: [30,0], lb: [-26,0], c: 168, cl: 1.4 },
      G: { y: 34, x: -30, t: 72, tw: 0.3, h: 6, af: [16,30], ab: 'grip', b: 104, lf: [24,0], lb: [-24,0], c: 170, cl: 1.2 },
      F: { y: 36, x: -58, t: 112, tw: 0.5, h: -14, af: [-90,-110], ab: [-120,-100], b: -140, lf: [16,0], lb: [-20,0], c: 30, cl: 1.2 } }[K];
    var hurt = { S: { x: 40, y: 32, t: 116, h: 14, af: [120,150], ab: [40,70], b: 160, lf: [20,0], lb: [-14,0], c: 30, cl: 1.4 },
      G: { x: 48, y: 33, t: 112, h: -10, af: [60,80], ab: [150,120], b: 100, lf: [24,0], lb: [-18,0], c: 10, cl: 1.3 },
      F: { x: 22, y: 24, t: 20, h: 10, af: [-16,-6], ab: [-150,-170], b: -4, lf: [30,0], lb: [-30,0], c: 170, cl: 1.4 } }[K];
    var y1 = Y(A), h1 = P(HE, hurt), h2 = P(HE, { x: 56, y: 24, t: 44, h: -24, af: [-64,-84], ab: [-104,-90], b: null, lf: [20,0], lb: [-22,0], cl: 0.6 });

    // 1  the blow: the one drawing with paper and ink changed over
    S(0.09, { you: P(y1, { sw: K === 'S' ? 130 : 0 }), he: h1, front: 'you', cam: C(K === 'F' ? -8 : 14, 50, 1.12), cue: K === 'G' ? 'ring' : 'cut', fx: { inv: 1, shake: [4,0], hit: K === 'F' ? null : [18,50,17,K === 'G' ? 0 : -30,K === 'G' ? 'block' : 'cut'] },
      back: coffin });
    // 2  the room as it was, and nothing moves
    S(0.36 * slow, { you: y1, he: h2, cam: C(4, 66, 0.8), cue: 'hush', back: coffin });
    // 3  the lid goes: light
    S(0.1, { you: y1, he: h2, cam: C(4, 84, 0.74), cue: 'break', fx: { shake: [0,-4] },
      back: function (D) { wall(D, -40, 40, 0, 1); }, over: function (D) { D.poly([-300,118,300,330,300,460,-300,240], 'ink'); D.poly([-300,118,300,330,300,320,-300,106], 'accent'); } });
    S(0.34, { you: y1, he: h2, cam: C(0, 92, 0.72), back: function (D) { wall(D, -46, 50, rows, 1); } });
    // 4  the boards were never boards. They look at you
    S(0.75 * slow, { you: CALM({ x: -46, h: 18 }), he: h2, cam: C(0, 92, 0.72), cue: 'hush', back: function (D) { wall(D, -46, 50, rows); } });
    // 5  what is in the hood
    if (z >= 0.34) S(0.42 * slow, { you: CALM({ x: 0, y: 23, s: 0.62, h: 10 }), cam: C(0, 40, 1.02),
      back: function (D) { D.fill('paper'); put(D, [-19,-120,19,-120,15,-16,-15,-16], 0, 34, 90, 4.8, 'mid'); hood(D, 0, 34, 90, 4.8, 0, 0); put(D, HEX, 0, 34, 90, 37, 'paper'); D.box(-17, -10, 34, 10, 'ink'); } });
    // 6  from where he lies: the last of the sky, and who stands round it
    S(0.34 * slow, { you: Y({ x: 0, y: 190, r: 180, s: 0.8, t: 90, h: 4, af: [50,80], ab: [130,100], b: null, lf: [8,-44,1], lb: [-8,-44,1], c: 90, cl: 0.5 }), cam: C(0, 40, 1),
      back: function (D) {
        var i, q = [[-74,116,-25], [74,116,205], [-90,52,0], [90,52,180], [-66,-26,42], [66,-26,138], [0,-52,90]], v, dx, dy, l;
        D.fill('ink'); [170,136,109].forEach(function (r, i) { put(D, HEX, 0, 54, 90, r, ['mid','ink','paper'][i]); });
        for (i = 0; i < q.length; i++) { v = q[i]; dx = -v[0]; dy = 140 - v[1]; l = M.sqrt(dx * dx + dy * dy); put(D, [-15,-90,15,-90,13,-14,-13,-14], v[0], v[1], v[2], 1.15, 'mid'); hood(D, v[0], v[1], v[2], 1.15, dx / l * 4, dy / l * 4); }
      } });

    // 7, 8  he goes down. Each blow its own way
    if (K === 'S') {
      S(0.1, { you: Y({ x: -26, y: 30, t: 38, tw: 0.6, h: 26, af: [-30,-40], ab: [-150,-130], b: -36, sw: 150, lf: [22,0], lb: [-28,0], c: 150, cl: 1.4 }), he: he(96, -52, UP), cam: C(58, 24, 0.74), cue: 'cut', fx: { shake: [3,3] },
        back: function (D) { grave(D, 0); tray(D, 88, -52, 0); D.line(L - 4, 0, L - 18, -24, 4, 'red'); D.line(18, -24, 14, -8, 4, 'red'); D.poly([2,2,10,2,34,44,26,64,24,42], 'red'); } });
      S(0.26, { you: Y({ x: -30, y: 30, t: 40, h: 10, af: [-40,-50], ab: [-140,-120], b: -50, lf: [22,0], lb: [-26,0], c: 120 }), he: he(70, -138, { r: 28, t: 84, h: 20, af: [70,100], ab: [110,130], b: null, lf: [22,-46,1], lb: [-16,-54,1], c: 80, cl: 1.4 }), cam: C(78, -20, 0.6), fx: { shake: [0,-4] },
        back: function (D) { grave(D, 0); streaks(D); tray(D, 78, -172, 30); D.line(L - 4, 0, L - 26, -128, 4, 'red'); } });
    } else if (K === 'G') {
      [-46,-132].forEach(function (y, n) {
        var p = Y(n ? { x: -34, y: 35, t: 104, h: -34, tw: 0.4, af: [-34,-24], ab: [-46,-30], b: null, lf: [26,0], lb: [4,0], c: -120 } : { x: -40, y: 32, t: 124, tw: 0.4, h: -40, af: [-10,-14], ab: [-18,-18], b: null, lf: [32,0], lb: [12,0], c: -140 });
        S((n ? 0.3 : 0.4) * slow, { you: p, he: he(92, y, UP), cam: n ? C(78, -20, 0.6) : C(54, 26, 0.72), cue: n ? 'land' : 'ring',
          back: function (D) { grave(D, 0); tray(D, 88, y, 0); straps(D, y); },
          over: function (D) { var h = B.body(p, 'you').hand; D.line(h[0], h[1], 4, 1, 4, 'red'); D.line(h[0] - 3, h[1] + 3, h[0] - 14, 2, 4, 'red'); } });
      });
    } else {
      var aside = Y({ x: -46, y: 41, t: 100, h: -20, af: [-100,-84], ab: [-120,-96], b: -70, lf: [12,0], lb: [-14,0], c: -60 });
      S(0.42 * slow, { you: aside, he: he(74, 6, { t: 26, h: 24, tw: 0.4, af: [-4,4], ab: [-160,-178], b: 2, lf: [36,-40,1], lb: [-50,-30,1], c: 168, cl: 1.4 }), cam: C(40, 34, 0.72), cue: 'hush',
        back: function (D) { grave(D, 0); } });
      S(0.14, { you: aside, he: he(84, -92, { r: 150, t: 84, h: 20, af: [60,40], ab: [130,100], b: 60, lf: [20,-48,1], lb: [-16,-52,1], c: -60, cl: 1.4 }), cam: C(78, -20, 0.6), cue: 'cut', fx: { shake: [0,-3] },
        back: function (D) { grave(D, 0); streaks(D); } });
    }
    // 10 .. 12  the ground turns over, and they are on it
    var low = K === 'F' ? he(84, -DEEP + 6, { t: 60, h: 40, af: [-40,-70], ab: [-110,-90], b: null, lf: [26,-30,1], lb: [-26,-40,1], y: (-DEEP + 46) / 1.495 }) : K === 'S' ? he(80, -DEEP + 6, { r: 16, t: 88, h: 30, af: [40,70], ab: [-110,-90], b: null }) : he(88, -DEEP + 9, UP);
    var by = { S: Y({ x: -30, y: 42, t: 84, af: [100,96], ab: 'grip', b: 104, c: -130, lf: [16,0], lb: [-16,0] }), G: Y({ x: -28, y: 42, t: 84, h: 8 }), F: Y({ x: -46, f: -1, y: 44, t: 86, h: -12, af: [-96,-84], ab: [-104,-90], b: -60, lf: [12,0], lb: [-14,2], c: -120 }) }[K];
    function turning(open) { return function (D) { grave(D, open); tray(D, 88, -DEEP + 8, K === 'S' ? 5 : 0); }; }
    if (z >= 0.67) S(0.28, { you: by, he: low, cam: C(114, 30, 0.5), cue: 'break', fx: { shake: [0,3] }, back: turning(34) });
    S(0.12, { you: by, he: low, cam: C(70, 30, 0.58), cue: z < 0.67 ? 'break' : null, fx: { shake: [-2,0] }, back: turning(112) });
    // it stops
    var last = { S: Y({ x: -38, y: 44, t: 78, tw: 0.6, h: 30, af: [112,128], ab: 'grip', b: 150, lf: [20,0], lb: [-20,0], c: 170, cl: 1.3 }), G: Y({ x: -20, y: 36, t: 78, tw: 0.3, h: 24, af: [50,74], ab: [40,66], b: 12, bl: 48, lf: [18,0], lb: [-22,0], c: -120 }), F: P(by, { lf: [18,0], lb: [-16,3] }) }[K];
    S(0.55 * slow, { you: last, he: low, cam: C(52, -44, 0.68), cue: K === 'G' ? 'ring' : 'hush', back: turning(K === 'G' ? 154 : 146) });
    // 13  what you see of him, last
    S(0.38 * slow, { he: P(he(4, -88, UP), { f: 1, h: 16, t: 88 }), cam: C(8, 24, 2), back: function (D) { D.fill('paper'); }, over: function (D) { D.poly([-300,38,300,58,300,500,-300,500], 'ink'); D.box(-300, -500, 600, 506, 'ink'); hood(D, -30, 42, 262, 0.8, 0, 1); hood(D, 42, 45, 276, 0.8, 0, 1); } });
    // 14  shut: the ground jumps under you
    S(0.14, { you: K === 'F' ? P(last, { x: -30, c: 15, cl: 1.5 }) : Y({ x: -30, y: 58, t: 58, h: 20, af: [-20,10], ab: [-150,-170], b: 20, lf: [20,-30,1], lb: [-20,-36,1], c: 110, cl: 1.4 }), cam: C(14, 44, 0.92), cue: 'land', fx: { shake: [0,6] },
      back: function (D) { D.fill('paper'); D.floor('ink'); D.box(0, -5, 900, 4, 'accent'); D.poly([-4,0,-100,0,-60,7,-22,12], 'ink'); D.poly([20,14,50,26,42,34,26,30], 'ink'); D.poly([64,40,78,44,74,54], 'ink'); D.poly([86,10,104,12,98,24], 'ink'); } });
    // 15  the ground is whole. Under it they still look at you
    (function () {
      var dp = 330 + z * 260, zz = 238 / (dp + 110), a = K === 'S' ? 24 : 0, s = 1.15 + z * 0.3, hy = -dp - 60;
      S(0.85 + z * 0.4, { you: Y({ x: 0, s: 1.1 + z * 0.5, f: K === 'F' ? -1 : 1, y: 45, t: 88, h: K === 'F' ? 0 : -26, af: [-94,-84], ab: [-100,-88], b: -78, lf: [8,0], lb: [-9,0], c: -96 }), he: he(0, hy, P(UP, { s: s, r: K === 'S' ? -24 : K === 'F' ? 180 : 0, y: (hy + 68 * s) / 1.495 / s })), cam: C(0, 60 - 130 / zz, zz),
        back: function (D) { D.fill('paper'); D.floor('ink'); put(D, HEX, 0, -dp, K === 'G' ? 0 : 90 + a, 130 + z * 45, 'paper');
          [-1,1].forEach(function (v) { var u = 270 + a, f = off(0, -dp, u, 1, v * (K === 'G' ? 104 : 74), (K === 'G' ? 0.62 : 1.08) * (-130 - z * 45) + 12); mourner(D, f[0], f[1], u, 1, 0, 0); });
          if (K === 'G') D.line(6, 0, 6, -dp + 90, 3, 'red'); } });
    })();
    return shots;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
