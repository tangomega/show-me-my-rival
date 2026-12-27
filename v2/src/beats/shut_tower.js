// SHOW ME MY RIVAL 2.0 - fight 7, the Bell Tower ends. You two fought inside the bell, the night under your feet.
// S: the blow goes on into the bronze, and the bell splits like a nut; only the clapper stays, hung on nothing. G: you stop the clapper,
// so the bell has to swing round it, and stays standing on its crown, a cup with him in it. F: he rings it himself, and it falls off in hoops.
(function (R) {
  'use strict';
  var M = Math, DEG = M.PI / 180, B = R.Beats; if (!B) return; B.moments = B.moments || {};
  function P(b, o) { var q = {}, k; for (k in b) q[k] = b[k]; for (k in o) q[k] = o[k]; return q; }
  function Y(o) { return P(YOU, o); }
  function H(o) { return P(HE, o); }
  function turn(p, x, y, a, s) { var o = [], i, c = M.cos(a * DEG) * s, n = M.sin(a * DEG) * s; for (i = 0; i < p.length; i += 2) o.push(x + p[i] * c - p[i + 1] * n, y + p[i] * n + p[i + 1] * c); return o; }
  function arc(x, y, rx, ry, a0, a1) { for (var o = [], i = 0, a; i <= 16; i++) { a = (a0 + (a1 - a0) * i / 16) * DEG; o.push(x + M.cos(a) * rx, y + M.sin(a) * ry); } return o; }
  function oval(D, x, y, rx, ry, c) { D.poly(arc(x, y, rx, ry, 0,180).concat(arc(x, y, rx, ry, 180,360)), c); }

  var YOU = { f: 1, y: 43, tw: 0.3, t: 80, h: 0, af: [-70,-20], ab: 'grip', b: 35, lf: [14,0], lb: [-13,0], c: -110, cl: 0.9, r: 0 };
  var HE = P(YOU, { form: 'rival', f: -1, cl: 1 });
  var KNEEL = H({ t: 62, h: -20, af: [-70,-84], ab: [-96,-80], b: null, lf: [20,0], lb: [-15,2] });
  var LIE = H({ t: 6, h: 6, af: [-20,0], ab: [-160,-178], b: null, lf: [-28,1], lb: [-34,1], c: 178, cl: 0.7 });
  var FALL = H({ t: 70, h: 20, af: [60,100], ab: [130,100], b: null, lf: [22,-24,1], lb: [-8,-40,1], c: 90, cl: 1.5 });
  var DIVE = Y({ t: 74, h: 16, af: [20,50], ab: [150,120], b: 60, lf: [20,-20,1], lb: [-14,-36,1], c: 120, cl: 1.5 });
  var REST = Y({ af: [-80,-70], ab: [-100,-90], b: -70 }), OFF = { x: 0, y: 900 };
  function put(p, x, y, s, o) { return P(P(p, o), { x: x, y: y / s, s: s }); } // the hip at (x, y)

  // the clapper: hung at (x, y), l long, a degrees out of the plumb
  function clapper(D, x, y, l, a, r) { D.poly(turn([-4,0,4,0,5,-l,-5,-l], x, y, a, 1), 'ink'); D.disc(x + M.sin(a * DEG) * l, y - M.cos(a * DEG) * l, r || 24, 'ink'); }
  // from inside: bronze all round, night for a floor, the tower far below.
  function inside(D, still) {
    D.fill('mid'); D.disc(0,30,205, 'paper', 0.5); D.disc(0,20,150, 'mid', 0.5); D.disc(0,14,128, 'paper', 0.5); if (!still) clapper(D, 0,420,310,0);
    D.box(-900,-900,1800,900, 'accent'); D.box(-26,-900,52,850, 'ink'); D.tri(-34,-50,34,-50,0,-18, 'ink');
  }
  function crack(D, p, w, c) { for (var i = 0, o = [], q = [], n = p.length; i < n; i += 2) { o.push(p[i] - w * (0.4 + i / n), p[i + 1]); q.unshift(p[i] + w * (0.4 + i / n), p[i + 1]); } D.poly(o.concat(q), c); }
  // from outside. (x, y) its crown, a its turn: 0 hangs, 180 stands on its crown
  function bell(D, x, y, a, s, open) {
    function sh(p, c) { D.poly(turn(p, x, y, a, s), c); }
    sh([-12,0,-12,30,12,30,12,0,5,0,5,22,-5,22,-5,0], 'ink');
    sh([-40,0,40,0,58,-14,84,-200,112,-240,112,-250,-112,-250,-112,-240,-84,-200,-58,-14], 'paper'); sh([40,0,58,-14,84,-200,112,-240,112,-250,80,-250,58,-200,38,-14,26,0], 'mid');
    sh([-61,-32,61,-32,62,-38,-62,-38], 'ink'); sh([-82,-180,82,-180,83,-186,-83,-186], 'ink');
    if (open) { sh(arc(0,-250,112,open, 0,360), 'mid'); sh(arc(0,-250,100,open * 0.8,0,360), 'ink'); }
  }
  function half(D, x, y, a, s, m) { // one half, with the broken edge
    function sh(p, c) { D.poly(turn(p.map(function (v, i) { return i % 2 ? v : v * m; }), x, y, a, s), c); }
    sh([0,0,40,0,58,-14,84,-200,112,-240,112,-250,-6,-250,10,-212,-12,-160,8,-112,-10,-60,6,-26], 'mid'); sh([18,0,40,0,58,-14,84,-200,112,-240,112,-250,22,-250,36,-212,14,-160,34,-112,16,-60,28,-26], 'paper');
    sh([22,-32,61,-32,62,-38,20,-38], 'ink'); sh([22,-180,82,-180,83,-186,24,-186], 'ink');
  }
  function tower(D, y, bare) { // its top, two posts and the beam
    D.box(-90, y - 2000,180,2000, 'ink'); D.box(-104, y - 26,208,26, 'ink'); D.box(-10, y - 110,20,44, 'accent'); D.disc(0, y - 66,10, 'accent');
    if (!bare) { D.box(-96, y, 12,196, 'ink'); D.box(84, y, 12,196, 'ink'); D.box(-112, y + 188,224,14, 'ink'); }
  }
  // from under it: rings in the night, each a little off the last
  function mouth(D, r, off) { D.fill('accent'); for (var i = 0; i < 6; i++) D.disc(M.cos(i * 1.9) * i * off, 40 + M.sin(i * 1.9) * i * off, r * (1 - i * 0.14), ['ink', 'paper', 'mid', 'paper', 'mid', 'ink'][i]); }
  // one hoop: the far side, then the near side over the bodies
  function hoop(D, x, y, r, h, near) {
    if (!near) { oval(D, x, y, r, r * 0.27, 'ink'); oval(D, x, y - 3, r - 4, r * 0.27 - 3, 'mid'); return; }
    var a = arc(x, y, r, r * 0.27,180,360), b = arc(x, y - h, r, r * 0.27,360,180), c = arc(x, y - h + 4, r, r * 0.27,360,180); D.poly(a.concat(b), 'ink'); D.poly(a.concat(c), 'paper'); D.poly(arc(x, y, r, r * 0.27,318,360).concat(arc(x, y - h + 4, r, r * 0.27,360,318)), 'mid');
  }
  // the picture itself shakes: each row comes from f(y) beside it
  function shiver(D, f) { var p = D.px(), q = Uint8Array.from(p), W = D.W, x, y, d; for (y = 0; y < D.H; y++) for (d = M.round(f(y)), x = 0; x < W; x++) p[y * W + x] = q[y * W + M.max(0, M.min(W - 1, x + d))]; }
  function sky(D, y) { D.fill('accent'); if (y !== undefined) D.box(-2000, y - 2000,4000,2000, 'ink'); }

  B.moments.shut_tower = function (o) {
    var z = M.max(0, M.min(1, o.size || 0)), shots = [];
    function S(d, x, y, zoom, you, he, back, cue, fx, over) { shots.push({ d: d > 0.2 ? d * (1.17 + z * 0.17) : d, cam: { x: x, y: y, z: zoom }, hide: { you: !you, he: !he }, you: you || OFF, he: he || OFF, back: back, cue: cue, fx: fx, over: over }); }
    // what you once did here: killed, he lies; spared, he looks at you; betrayed, he turns away
    function left(x, y, s) { return o.ending === 'S' ? put(LIE, x, y + 7 * s, s) : put(KNEEL, x, y + 23 * s, s, o.ending === 'F' ? { f: 1 } : { h: 6 }); }

    if (o.blow === 'G') {
      var UP = Y({ x: -30, y: 38, t: 70, h: 4, af: [20,40], b: 84, lf: [18,0], lb: [-24,0], c: -160 });
      S(0.1,14,62,1.05, UP, H({ x: 60, y: 92, t: 112, h: -10, af: [160,130], ab: [150,120], b: null, lf: [24,-14,1], lb: [16,-34,1], c: 20, cl: 1.4 }), function (D) { inside(D, 1); clapper(D, 150,300,260,-30,30); }, 'ring', { lines: -1, hit: [-8,76,20,90, 'block'] });
      // your edge, and all that iron. It has stopped
      S(0.55,-8,66,3.4, UP, 0, function (D) { inside(D, 1); clapper(D, 150,300,260,-30,30); }, 'hush');
      // so the bell has to go on without it
      S(0.16,0,60,0.66, P(UP, { r: 0 }), P(FALL, { x: 56, y: 60, r: 20 }), function (D) { D.fill('mid'); D.poly(turn([-700,-700,700,-700,700,0,-700,0], 0,0,28,1), 'accent'); D.poly(turn([-26,-900,26,-900,26,-60,34,-60,0,-20,-34,-60,-26,-60], 0,0,28,1), 'ink'); clapper(D, 0,420,310,0); }, 'break', { shake: [5,0] });
      function swing(D, a, w) { sky(D); tower(D, 0); bell(D, 0,182,a, 0.72, w); }
      S(0.5,-56,110,0.6, put(DIVE, -168,30,0.72), put(FALL, -110,-10,0.72, { r: 40 }), function (D) { swing(D, -62,20); }, 'ring');
      S(0.1,-60,190,0.6, put(DIVE, -110,360,0.72, { r: -60 }), put(FALL, -40,400,0.72, { r: 120 }), function (D) { swing(D, -128,26); }, 0, { lines: 1 });
      if (z > 0.3) S(0.5,0,40,1, put(DIVE, -46,90,0.8, { r: 20 }), put(FALL, 58,-24,0.8, { r: -20 }), function (D) { mouth(D, 150,0); });
      // the top of the swing. Nothing weighs anything
      S(0.92,0,250,0.52 - z * 0.06, put(DIVE, -76,470,0.9, { r: 150 }), put(FALL, 74,440,0.9, { r: 200 }), function (D) { swing(D, 180,24); clapper(D, -10,440,70,165,18); }, 'hush');
      S(0.1,0,200,0.62, put(DIVE, -92,400,0.72), 0, function (D) { swing(D, 172,24); D.poly([-40,364,-70,440,-20,392,-6,470,14,396,60,452,44,364], 'ink'); }, 'land', { inv: 1, shake: [0,8] });
      function cup(a) { return function (D) { sky(D); tower(D, 0,1); D.box(-102,0,10,26, 'ink'); D.box(92,0,10,60, 'ink'); bell(D, 0,2,180 + a, 0.72,18); }; }
      function lip(a) { return function (D) { bell(D, 0,2,180 + a, 0.72); }; }
      var y = put(REST, -72,31,0.72), h = left(14, o.ending === 'S' ? 184 : 176,0.9);
      if (z > 0.7) S(0.45,0,110,0.76, P(y, { x: -80 }), h, cup(-7), 0,0, lip(-7));
      S(1.1,0,110,0.76, y, h, cup(0), 'hush', 0, lip(0));
    } else if (o.blow === 'F') {
      // he hits where you were
      S(0.1,-4,52,1.15, Y({ x: -26, y: 24, t: 22, h: 24, af: [-150,-170], ab: [-60,-20], b: 176, bl: 40, lf: [24,0], lb: [-22,0], c: 170 }), H({ x: 46, y: 44, t: 64, h: 10, af: [30,14], b: 10, sw: 70, bl: 62, lf: [20,0], lb: [-24,0], c: 160, cl: 1.4 }), function (D) { inside(D); D.poly([-400,-10,-62,0,-74,60,-68,140,-92,400,-400,400], 'mid'); }, 'cut');
      // his own blade in the bronze, and it sings
      S(0.55,0,40,1,0,0, function (D) { D.fill('paper'); for (var i = 5; i > 0; i--) D.disc(-40,50, i * 30 - 4, i % 2 ? 'mid' : 'paper'); [[18,'mid'],[-18,'mid'],[9,'ink'],[-9,'ink'],[0,'ink'],[0,'blade']].forEach(function (b, i) { var w = i > 4 ? 4 : 7; D.poly([-44,50,-30,50 + w,200,80 + b[0] * 4 + w,200,80 + b[0] * 4 - w,-30,50 - w], b[1]); }); }, 'hush');
      S(0.16,0,60,0.8, Y({ x: -36, y: 34, t: 70, af: [-60,-40], b: 20 }), H({ x: 46, y: 40, t: 100, h: 20, af: [30,10], b: 20 }), function (D) { inside(D); shiver(D, function (y) { return 13 * M.sin(y / 9); }); }, 'ring', { shake: [4,0] });
      S(0.3,0,40,1,0,0, function (D) { mouth(D, 100,2); }, 'ring');
      S(0.1,0,40,1,0,0, function (D) { mouth(D, 128,9); });
      S(0.5,0,120,0.5,0,0, function (D) { sky(D); tower(D, 0); bell(D, 0,182,0,0.72); }, 'hush');
      function part(D, g, near) { for (var i = 0, r; i < 7; i++) { r = [81,66,58,53,49,45,38][i]; hoop(D, [0,14,-12,10,-16,8,-6][i] * g, 24 + i * 30 + i * i * 4 * g + (i > 2 ? 34 : 0), r, 20, near); } }
      S(0.75,0,170,0.5, put(DIVE, -132,170,0.8), put(FALL, 0,130,0.8), function (D) { sky(D); tower(D, 0); part(D, 1); }, 'break', { shake: [0,4] }, function (D) { part(D, 1,1); });
      function ring(D, near) { hoop(D, 34,150,84,30, near); hoop(D, 40,66,92,34, near); }
      S(0.4,10,70,0.9, Y({ x: -66, y: 43, t: 96, b: 60 }), P(FALL, { x: 38, y: 50 }), function (D) { sky(D, 0); ring(D); }, 0,0, function (D) { ring(D, 1); });
      function heap(D, near, k, a) { for (var i = 0; i < k; i++) hoop(D, 34 + [0,3,-4,2][i], 14 + i * 15,52 - i * 3,14, near); }
      var N = H({ x: 34, y: 40, t: 92, h: 12, af: [-80,-80], ab: [-100,-90], b: null });
      S(0.1,0,60,0.9, Y({ x: -62, y: 36, t: 98, b: 60 }), N, function (D) { sky(D, 0); D.poly([-10,0,-60,60,-26,40,-20,90,10,30,70,40,100,96,108,36,150,54,90,0], 'ink'); heap(D, 0,3); }, 'land', { inv: 1, shake: [0,8] }, function (D) { heap(D, 1,3); });
      N = P(N, o.ending === 'S' ? { t: 60, h: -50 } : { f: o.ending === 'F' ? 1 : -1 });
      if (z > 0.7) S(0.36,0,70,0.86, P(REST, { x: -62 }), N, function (D) { sky(D, 0); heap(D, 0,3); hoop(D, 30,120,43,14); }, 0,0, function (D) { heap(D, 1,3); hoop(D, 30,120,43,14,1); });
      S(1.1,0,70,0.86, P(REST, { x: -62 }), N, function (D) { sky(D, 0); heap(D, 0,4); }, 'hush', 0, function (D) { heap(D, 1,4); });
    } else {
      S(0.1,4,52,1.3, Y({ x: -34, y: 38, t: 58, h: 10, af: [20,-10], b: 6, sw: -110, lf: [24,0], lb: [-22,0], c: 150, cl: 1.4 }), H({ x: 36, y: 40, t: 112, h: -24, af: [100,60], ab: [150,120], b: 80, lf: [16,0], lb: [-16,0], c: 20 }), function (D) { inside(D); }, 'cut');
      S(0.55,0,40,1,0,0, function (D) { D.fill('paper'); D.box(-300,-90,600,26, 'mid'); D.box(-300,170,600,12, 'mid'); crack(D, [22,62,16,84,30,102,24,122,34,140], -2, 'ink'); D.poly([-200,-28,-200,-6,8,60,24,62,14,48], 'ink'); D.poly([-200,-23,-200,-11,8,56,20,59,12,50], 'blade'); }, 'hush');
      var C = [64,40,46,84,70,120,40,170,58,220,30,290,44,420];
      S(0.14,0,80,0.66, Y({ x: -30, y: 38, t: 64, h: 8, af: [10,0], b: 10, lf: [22,0], lb: [-20,0], c: 160 }), H({ x: 44, y: 36, t: 110, h: -20, b: null, af: [100,60], ab: [150,120] }), function (D) { inside(D); crack(D, C, 10, 'ink'); crack(D, C, 6, 'accent'); }, 'ring', { shake: [4,0] });
      S(0.36,0,40,1,0,0, function (D) { mouth(D, 118,0); crack(D, [40,-90,8,-50,26,-10,-6,40,14,80,-10,120,10,170], 7, 'accent'); }, 'ring');
      function open(D, g) { sky(D); D.poly([-900,-300,-g - 60,-300,-g,-60,-g - 22,0,-g + 12,60,-g - 16,120,-g + 14,190,-g - 10,260,-g + 6,500,-900,500], 'mid'); D.poly([900,-300,g + 60,-300,g,-60,g - 22,0,g + 12,60,g - 16,120,g + 14,190,g - 10,260,g + 6,500,900,500], 'mid'); D.poly([-900,-300,-g - 88,-300,-g - 26,-60,-g - 48,0,-g - 14,60,-g - 42,120,-g - 12,190,-g - 36,260,-g - 20,500,-900,500], 'paper'); D.poly([900,-300,g + 88,-300,g + 26,-60,g + 4,0,g + 38,60,g + 10,120,g + 40,190,g + 16,260,g + 32,500,900,500], 'paper'); clapper(D, 0,420,310,0); }
      S(0.1,0,60,0.8, P(DIVE, { x: -46, y: 40 }), P(FALL, { x: 44, y: 36 }), function (D) { open(D, 66); }, 'break', { inv: 1, shake: [0,6] });
      // very far: it falls off the night like a shell
      S(0.8,0,120,0.62 - z * 0.08, put(DIVE, -30,80,0.8), put(FALL, 34,44,0.8, { r: 20 }), function (D) { sky(D); tower(D, 0); half(D, -34,176,-24,0.72,-1); half(D, 34,176,24,0.72,1); clapper(D, 0,188,96,0,16); }, 'ring');
      S(0.42,0,50,0.95, P(DIVE, { x: -44, y: 100, r: -16 }), P(FALL, { x: 32, y: 34, r: 40 }), function (D) { sky(D); half(D, 170,190,-38,1.3,-1); clapper(D, -80,500,330,0,28); });
      if (z > 0.3) S(0.36,0,40,0.42,0,0, function (D) { sky(D, -190); tower(D, 130); half(D, -40,90,-64,0.8,-1); half(D, 40,30,78,0.8,1); }, 0, { shake: [3,0] });
      S(0.14,0,60,0.62,0,0, function (D) { sky(D, 0); half(D, -120,74,98,1,-1); D.poly([-70,0,-150,30,-128,40,-146,92,-104,50,-60,14], 'ink'); D.poly([70,0,166,34,132,44,150,84,104,46,60,14], 'ink'); }, 'land', { shake: [0,7] });
      function none(a) { return function (D) { sky(D); clapper(D, 0,420,300,a); D.box(-20,-900,40,740, 'ink'); D.box(-26,-166,52,8, 'ink'); }; }
      if (z > 0.7) S(0.4,0,60,0.7, P(REST, { x: -58 }), left(56,0,1), none(9));
      S(1.1,0,60,0.7, P(REST, { x: -58 }), left(56,0,1), none(0), 'hush');
    }
    return shots;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
