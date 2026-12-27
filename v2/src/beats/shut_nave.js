// SHOW ME MY RIVAL 2.0 - fight 7, the Nave ends. A church stood on its face: you two fought on the inside of its doors.
// S: both doors open, it empties itself into the evening and falls over, the right way up. G: the doors hold, so it all comes down on them,
// and the rose window falls round you like a hoop. F: only his door opens; the church tips after him, and you walk out of it.
(function (R) {
  'use strict';
  var M = Math, DEG = M.PI / 180, B = R.Beats; if (!B) return; B.moments = B.moments || {};
  function P(b, o) { var q = {}, k; for (k in b) q[k] = b[k]; for (k in o) q[k] = o[k]; return q; }
  function turn(p, x, y, a, s) { var o = [], i, c = M.cos(a * DEG) * s, n = M.sin(a * DEG) * s; for (i = 0; i < p.length; i += 2) o.push(x + p[i] * c - p[i + 1] * n, y + p[i] * n + p[i + 1] * c); return o; }
  function oval(D, x, y, rx, ry, c) { for (var o = [], i = 0; i < 28; i++) o.push(x + M.cos(i * M.PI / 14) * rx, y + M.sin(i * M.PI / 14) * ry); D.poly(o, c); }

  function Y(o) { return P(YOU, o); }
  function H(o) { return P(HE, o); }
  var YOU = { f: 1, y: 43, tw: 0.3, t: 80, h: 0, af: [-70,-20], ab: 'grip', b: 35, lf: [14,0], lb: [-13,0], c: -110, cl: 0.9, r: 0 };
  var HE = P(YOU, { form: 'rival', f: -1, cl: 1 });
  var KNEEL = H({ t: 62, h: -20, af: [-70,-84], ab: [-96,-80], b: null, lf: [20,0], lb: [-15,2] });
  var LIE = H({ t: 6, h: 6, af: [-20,0], ab: [-160,-178], b: null, lf: [-28,1], lb: [-34,1], c: 178, cl: 0.7 });
  var FALL = H({ t: 70, h: 20, af: [60,100], ab: [130,100], b: null, lf: [22,-24,1], lb: [-8,-40,1], c: 90, cl: 1.5 });
  var DIVE = Y({ t: 74, h: 16, af: [20,50], ab: [150,120], b: 60, lf: [20,-20,1], lb: [-14,-36,1], c: 120, cl: 1.5 });
  var REST = Y({ af: [-80,-70], ab: [-100,-90], b: -70 }), OFF = { x: 0, y: 900 };
  function put(p, x, y, s, o) { return P(P(p, o), { x: x, y: y / s, s: s }); }  // the hip at (x, y)

  function pew(D, x, y, a, s) { D.poly(turn([-13,-10,-9,-10,-8,0,7,0,7,-10,11,-10,11,4,-8,4,-11,20,-16,20], x, y, a, s), 'ink'); }
  function pews(D, l) { for (var i = 0; i < l.length; i += 4) pew(D, l[i], l[i + 1], l[i + 2], l[i + 3]); }
  function rain(D, n, x, w, y0, y1) { for (var i = 0; i < n; i++) pew(D, x - w + (i * 61 + 17) % (w * 2), y0 + (i + 0.5) * (y1 - y0) / n, i * 77,0.45 + (i % 3) * 0.12); }
  function inside(D) {
    var i, r; D.fill('mid');
    for (i = 0; i < 6; i++) D.disc(0,150,190 - i * 30, i % 2 ? 'mid' : 'paper', 0.4);
    for (i = 0; i < 7; i++) { r = 150 - i * 19; D.box(-r - 2,18 + i * 17,3,9 - i, 'accent', 0.6); D.box(r - 1,18 + i * 17,3,9 - i, 'accent', 0.6); }
  }
  // the two doors, and how far each hangs open
  function leaf(D, m, a) {
    var q = -m, k = m > 0 ? 180 + a : -a;
    D.poly(turn([0,0,127,0,127,-15 * q, 0,-15 * q], m * 128,0, k, 1), 'ink'); D.poly(turn([22,-4 * q, 100,-4 * q, 108,-7.5 * q, 100,-11 * q, 22,-11 * q], m * 128,0, k, 1), 'mid');
  }
  function doors(D, l, r) { D.box(-700,-900,1400,900, 'accent'); D.box(-900,-900,772,900, 'ink'); D.box(128,-900,900,900, 'ink'); leaf(D, -1, l); leaf(D, 1, r); }
  function shut(D, gap) { D.box(-900,-900,1800,900, 'ink'); if (gap) D.box(-gap / 2,-900, gap, 900, 'accent'); }
  function open(l, r) { return function (D) { inside(D); doors(D, l, r); }; }
  function closed(D) { inside(D); shut(D, 2); }
  function bare(D) { D.fill('paper'); shut(D); }
  function rose(D, x, y, r, q, hole) { // q: how flat it lies
    var i, a; if (q < 1) oval(D, x, y - r * 0.09, r, r * q, 'mid'); oval(D, x, y, r, r * q, 'ink'); oval(D, x, y, r * 0.94, r * 0.94 * q, 'mid'); oval(D, x, y, r * 0.88, r * 0.88 * q, 'ink');
    for (i = 0; i < 8; i++) { a = (i * 45 + 22.5) * DEG; oval(D, x + M.cos(a) * r * 0.61, y + M.sin(a) * r * 0.61 * q, r * 0.2, r * 0.2 * q, hole || 'accent'); }
    oval(D, x, y, r * 0.31, r * 0.31 * q, hole || 'accent');
  }
  // its front, from below
  function arch(D, y, w, h, c) { var o = [-w, y, w, y], i, a; for (i = 0; i < 18; i++) { a = (i < 9 ? i : 17 - i) * 7.5 * DEG; o.push((i < 9 ? 1 : -1) * (2 * w * M.cos(a) - w), y + h - w * 1.73 + 2 * w * M.sin(a)); } D.poly(o, c); }
  function front(D, both) {
    var i, w, m; D.fill('ink'); D.box(-300,-400,600,330, 'accent');
    for (i = 0; i < 7; i++) { w = M.pow(0.76, i); arch(D, 46 - 116 * w, w * 74, w * 222, i % 2 ? 'mid' : 'paper'); }
    rose(D, 0,62,13,1);
    for (m = both ? -1 : 1; m < 2; m += 2) { D.poly([m * 74,-70, m * 74,60, m * 120,38, m * 120,-104], 'mid'); }
    if (!both) { D.poly([-74,-70,0,-70,0,151,-30,116,-58,72,-74,24], 'mid'); D.box(-34,-56,5,120, 'ink'); }
  }
  // straight up the well
  function up(D, r) { for (var i = 0; i < 8; i++) { D.disc(0,40,300 * M.pow(0.72, i), i % 2 ? 'mid' : 'paper'); } for (i = 0; i < 12; i++) pew(D, M.cos(i * 30 * DEG) * 132,40 + M.sin(i * 30 * DEG) * 132, i * 30 + 90,1); rose(D, 0,40, r, 1); }
  // the church from outside: a 90 on its face, 0 as churches lie; dark: windows gone out
  function church(D, x, y, a, dark) {
    function sh(p, c) { D.poly(turn(p, x, y, a, 1), c); }
    sh([0,0,220,0,238,14,238,48,220,62,200,100,36,100,40,62,40,0], 'ink'); sh([0,0,42,0,42,118,48,118,21,216,-6,118,0,118], 'ink'); sh([20,210,22,210,22,236,20,236], 'ink'); sh([14,224,28,224,28,227,14,227], 'ink');
    for (var i = 0, u; i < 5; i++) { u = 62 + i * 31; sh([u, 14, u + 12,14, u + 12,40, u + 6,50, u, 40], 5 - i <= dark ? 'mid' : 'accent'); sh([u + 20,0, u + 26,0, u + 26,58, u + 20,44], 'mid'); }
    sh([15,84,27,84,27,102,21,110,15,102], dark > 5 ? 'mid' : 'accent');
  }
  function land(D, y) { D.fill('paper'); D.box(-2000, y - 2000,4000,2000, 'mid'); D.box(-2000, y - 5,4000,5, 'ink'); }
  function dust(D, x, y, m, s) { D.poly(turn([0,0,104,0,128,44,92,26,70,72,48,30,14,44], x, y, 0, s).map(function (v, i) { return i % 2 ? v : x + (v - x) * m; }), 'ink'); }
  // the picture itself gives way: each pixel comes from f(x, y) away
  function tear(D, f) { var p = D.px(), q = Uint8Array.from(p), W = D.W, H = D.H, x, y, d, a, b; for (y = 0; y < H; y++) for (x = 0; x < W; x++) { d = f(x, y); a = M.max(0, M.min(W - 1, x + d[0])); b = M.max(0, M.min(H - 1, y + d[1])); p[y * W + x] = q[b * W + a]; } }

  B.moments.shut_nave = function (o) {
    var z = M.max(0, M.min(1, o.size || 0)), shots = [];
    function S(d, x, y, zoom, you, he, back, cue, fx, over) { shots.push({ d: d > 0.2 ? d * (1.17 + z * 0.17) : d, cam: { x: x, y: y, z: zoom }, hide: { you: !you, he: !he }, you: you || OFF, he: he || OFF, back: back, cue: cue, fx: fx, over: over }); }
    // what you once did here: killed, he lies; spared, he looks at you; betrayed, he turns away
    function left(x, y, s, m) { return o.ending === 'S' ? put(LIE, x, y + 7 * s, s) : put(KNEEL, x, y + 23 * s, s, o.ending === 'F' ? { f: -m } : { f: m, h: 6 }); }
    function home(hx, yx, yf) { // an ordinary church, on ordinary ground
      function d(n) { return function (D) { land(D, 0); D.poly([-18,0,-18,52,-150,-30,-190,-74,-30,-7], 'accent'); church(D, -18,0,0, n); D.box(-23,0,7,50, 'accent'); if (n > 5) pew(D, 24,-44,95,0.9); }; }
      var y = put(REST, yx, 31,0.72, { f: yf, c: yf * -90 - 90 }), h = left(hx, 0,0.72, -yf);
      if (z > 0.7) S(0.4,-46,106,0.82, y, h, d(2));
      S(1.1,-46,106,0.82, y, h, d(6), 'hush');
    }

    if (o.blow === 'G') {
      var UP = Y({ x: -18, y: 38, t: 86, h: 10, af: [60,50], b: 8, lf: [16,0], lb: [-20,0], c: -100 });
      S(0.1,4,62,1.15, UP, H({ x: 50, y: 96, t: 62, h: 10, af: [30,10], b: 10, sw: -120, lf: [18,-22,1], lb: [-22,-30,1], c: 130, cl: 1.4 }), closed, 'ring', { lines: 1, hit: [18,102,20,10, 'block'] });
      // your heels on the doors. They bend, and hold
      S(0.55,-12,6,2.5, UP, 0, function (D) { D.fill('mid'); D.disc(0,60,66, 'paper'); D.box(-300,-600,600,600, 'accent'); for (var m = -1; m < 2; m += 2) { D.poly([m * 200,0, m * 37,0, m * 2,-8, m * 2,-300, m * 200,-300], 'ink'); D.poly([m * 70,-10, m * 24,-14, m * 16,-18, m * 24,-21, m * 70,-17], 'mid'); } }, 'hush');
      // so it goes the other way: up
      S(0.16,0,130,0.62, UP, H({ x: 52, y: 40, t: 96, h: 20 }), function (D) { inside(D); D.box(-3,0,6,900, 'ink'); tear(D, function (x, y) { var c = 90 + [0,9,-5,12,-9,4,-12][M.floor(y / 23) % 7] * (1 - y / 420) + (y % 23) * 0.5; return x > c ? [0,17] : [0,-9]; }); shut(D); }, 'break', { shake: [4,0] });
      S(0.24,0,40,1,0,0, function (D) { up(D, 24); });
      S(0.1,0,40,1,0,0, function (D) { up(D, 86); });
      if (z > 0.3) S(0.5,-20,30,0.6,0,0, function (D) { land(D, -110); church(D, 70,-108,90,0); tear(D, function (x, y) { y = (y / 27) | 0; return y > 1 && y < 11 ? [[0,9,-7,15,-12,5,-4][y % 7], 0] : [0,0]; }); dust(D, 74,-112,1,1); dust(D, 4,-112,-1,1); rain(D, 5,40,120,170,-60); }, 0, { shake: [0,3] });
      S(0.5,0,70,0.86, UP, H({ x: 60, y: 36, t: 100, h: 34, af: [80,100], ab: [120,100], b: null }), function (D) { D.fill('paper'); rose(D, 0,192,104,0.3); shut(D); }, 'hush');
      S(0.1,0,46,0.86, P(UP, { x: 0 }), P(KNEEL, { x: 60, y: 24 }), function (D) { bare(D); dust(D, 40,0,1,1.7); dust(D, -40,0,-1,1.7); rose(D, 0,0,100,0.3, 'mid'); }, 'land', { inv: 1, shake: [0,8] });
      S(0.7,0,34,0.96, P(UP, { x: 0, y: 40 }), P(KNEEL, { x: 56, y: 24 }), function (D) { bare(D); rose(D, 0,0,92,0.3); }, 0,0, function (D) { D.poly([-26,-3,26,-3,20,-10,-20,-10], 'ink'); pews(D, [-66,-50,20,1.2,60,-58,200,1.2]); });
      // the doors are shut for good, with a whole church lying on them
      var ribs = function (gap) { return function (D) { D.fill('paper'); for (var i = 3, m, x; i >= 0; i--) for (m = -1; m < 2; m += 2) { x = 84 + i * 30; D.poly([m * x, 0, m * (x + 8), 56 + i * 34, m * (x - 34), 116 + i * 46, m * (x - 12), 58 + i * 30, m * (x - 14), 0], i % 2 ? 'mid' : 'ink'); } shut(D, gap); rose(D, 0,0,74,0.24); }; }, y = put(REST, -8,34,0.8), h = left(62,0,0.8, -1);
      if (z > 0.7) S(0.4,0,70,0.6, y, h, ribs(3));
      S(1.1,0,70,0.6, y, h, ribs(0), 'hush');
    } else if (o.blow === 'F') {
      // the blow that is not one: he guards against nothing
      S(0.1,0,50,1.2, Y({ x: -44, y: 36, t: 104, h: -6, af: [10,60], ab: [170,150], b: 120, sw: 100, lf: [18,0], lb: [-18,0], c: 20 }), H({ x: 40, y: 38, af: [40,70], b: 100, lf: [18,0], lb: [-14,0] }), closed, 'cut');
      S(0.55,3,20,2, Y({ x: -34, b: 80 }), H({ x: 38, y: 37, af: [40,70], b: 100, lf: [18,0], lb: [-14,0] }), function (D) { inside(D); D.box(-700,-900,1400,900, 'accent'); leaf(D, -1,0); leaf(D, 1,2.6); }, 'hush');
      S(0.1,0,34,0.8, Y({ x: -42, t: 92, b: 60 }), P(FALL, { x: 48, y: 16 }), open(0,48), 'break', { inv: 1, shake: [5,4] });
      S(0.42,0,-10,0.66, Y({ x: -34, y: 38, t: 58, h: -26, b: -50, af: [-60,-50], ab: [-130,-110], lf: [20,0], lb: [-14,0] }), P(FALL, { x: 44, y: -88, r: 24 }), function (D) { inside(D); doors(D, 0,88); pew(D, 96,120,60,1.3); });
      S(0.4,0,28,1.02,0, put(FALL, 24,-36,1, { r: -20 }), function (D) { front(D, 0); pew(D, 34,66,40,0.7); });
      // the whole church leans after him, and you stay
      S(0.4,0,40,0.86, Y({ x: -26, y: 47, t: 112, h: -10, af: [-110,-100], ab: [150,170], b: -100, lf: [18,-12], lb: [-20,12], c: 30, cl: 1.4 }), 0, function (D) { function t(p, c) { D.poly(turn(p, 0,0,-30,1), c); } D.fill('mid'); t([0,-400,130,-400,130,500,0,500], 'paper'); t([60,-500,500,-500,500,0,60,0], 'accent'); t([-500,-600,56,-600,56,0,-500,0], 'ink'); pews(D, [40,112,40,1.8,70,40,100,1.8,84,160,10,1.6,74,-40,60,1.8]); }, 0, { shake: [4,2] });
      S(0.75,-10,40,0.58 - z * 0.06,0, put(FALL, 86,-110,0.6, { r: 30 }), function (D) { land(D, -170); D.poly([40,60,74,76,150,-166,34,-166], 'accent'); church(D, 76,76,62); D.poly([74,76,81,76,120,30,114,28], 'ink'); rain(D, 6 + M.round(z * 6), 84,22,40,-160); }, 'ring');
      if (z > 0.3) S(0.12,10,158,0.56,0, left(-104,0,0.72, 1), function (D) { land(D, 0); church(D, 0,52,30); rain(D, 6,0,90,238,58); }, 0, { shake: [3,0] });
      S(0.12,-20,100,0.7,0, left(-116,0,0.72, 1), function (D) { land(D, 0); church(D, -18,-2,5); dust(D, -30,0,-0.5,0.8); }, 'land', { shake: [0,7] });
      home(-114,-38,-1);
    } else {
      // the blow goes through him and on, down
      S(0.1,2,52,1.3, Y({ x: -34, y: 38, t: 58, h: 10, af: [20,-20], b: -40, sw: -130, lf: [24,0], lb: [-22,0], c: 150, cl: 1.4 }), H({ x: 40, y: 38, t: 112, h: -24, af: [100,60], ab: [150,120], b: 80, lf: [16,0], lb: [-16,0], c: 20 }), closed, 'cut');
      S(0.55,0,4,5,0,0, function (D) { D.fill('mid'); D.disc(0,40,30, 'paper'); shut(D, 1.6); D.box(-14,-9,11,2.6, 'mid'); D.box(3,-9,11,2.6, 'mid'); D.poly([-1.9,60,1.9,60,1.9,3,0,-5,-1.9,3], 'ink'); D.poly([-1.1,60,1.1,60,1.1,3,0,-4,-1.1,3], 'blade'); }, 'hush');
      S(0.1,0,26,0.76, P(DIVE, { x: -30, y: 40, b: -80, af: [-60,-80], ab: 'grip' }), P(FALL, { x: 42, y: 34 }), open(34,34), 'break', { inv: 1, shake: [0,6] });
      S(0.38,0,-2,0.62, P(DIVE, { x: -34, y: 20, r: -20 }), P(FALL, { x: 46, y: -40, r: 30 }), function (D) { inside(D); doors(D, 78,84); pews(D, [-78,70,200,1.3,84,96,70,1.3,10,150,130,1.2]); });
      S(0.42,0,28,1.02, put(DIVE, -28,24,0.62, { r: -24 }), put(FALL, 26,-36,0.95, { r: 24 }), function (D) { front(D, 1); pews(D, [-22,88,40,.6,24,70,200,.7]); });
      // emptied like a box
      S(0.8,-10,40,0.6 - z * 0.08, put(DIVE, 58,24,0.6), put(FALL, 100,-64,0.6, { r: 20 }), function (D) { land(D, -170); D.poly([32,90,94,90,150,-170,200,-400,-80,-400,-30,-170], 'accent'); church(D, 94,88,90); D.poly([32,90,26,90,10,38,16,38], 'ink'); D.poly([94,90,100,90,116,40,110,40], 'ink'); rain(D, 8 + M.round(z * 7), 64,42,70,-160); }, 'ring');
      S(0.1,0,60,1.05, P(DIVE, { x: -36, y: 86, r: -38, af: [30,0], ab: [170,200], b: -6, sw: 120, c: 160 }), P(FALL, { x: 38, y: 30, r: 50 }), function (D) { D.fill('accent'); D.poly([-300,180,300,420,300,600,-300,600], 'mid'); pews(D, [-60,0,30,2.2,70,130,160,2]); }, 'cut', { lines: 1 });
      // and falls over
      if (z > 0.3) S(0.36,20,40,0.52, put(DIVE, -84,-32,0.6), put(FALL, -30,-92,0.6, { r: 40 }), function (D) { land(D, -130); church(D, 20,-50,52); rain(D, 8,30,90,60,-120); }, 0, { shake: [3,0] });
      S(0.12,20,100,0.6, put(DIVE, -100,176,0.72), put(FALL, -104,92,0.72, { r: 60 }), function (D) { land(D, 0); church(D, -56,-2,7); dust(D, -60,0,-1,1); rain(D, 6,60,110,250,130); }, 'land', { shake: [0,7] });
      home(-60,-124,1);
    }
    return shots;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
