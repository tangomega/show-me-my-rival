// SHOW ME MY RIVAL 2.0 - the Bell Tower's big moment: "One blow has rung twice. The bell tears loose."
// The great bell goes down its own tower with both of them on it, breaks every floor on the way, and lies down as the floor they fight on.
// A reel of held drawings for R.Beats.stage().reel(): R.Beats.moments.bell({ ending, W, H }) -> shots.
(function (R) {
  'use strict';
  var M = Math, DEG = M.PI / 180, B = R.Beats;
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  // his body of this room cut loose from the engine's rope, so that he can fall, tumble and hang at any height (the rope is drawn here)
  B.forms.bellLoose = P(B.forms.bell, { hang: 0 });

  // ------------------------------------------------------------------ the bell. (x, y) is the middle of its crown, a its tilt (0 hangs straight, minus: the mouth goes left).
  // along the axis u from the crown to the mouth, across it v. The flank is straight from u 14 to u 200, so that at a -82 it lies level: a floor.
  var LIE = -82;
  function at(b, u, v) { var s = b.s || 1, c = M.cos(b.a * DEG), n = M.sin(b.a * DEG); return [b.x + (n * u + c * v) * s, b.y + (-c * u + n * v) * s]; }
  function shape(D, b, uv, col) { for (var o = [], i = 0, q; i < uv.length; i += 2) { q = at(b, uv[i], uv[i + 1]); o.push(q[0], q[1]); } D.poly(o, col); }
  function rad(u) { return u < 14 ? 40 + u / 14 * 18 : u < 200 ? 58 + (u - 14) / 186 * 26 : 84 + M.min(1, (u - 200) / 40) * 28; }
  function oval(u, v, ru, rv) { for (var o = [], i = 0; i < 24; i++) o.push(u + M.sin(i * M.PI / 12) * ru, v + M.cos(i * M.PI / 12) * rv); return o; }
  function band(D, b, u, w, bow, col) { var o = [], i, r = rad(u), t; for (i = 0; i <= 8; i++) { t = i / 4 - 1; o.push(u + bow * M.sqrt(1 - t * t), t * r); } for (i = 8; i >= 0; i--) { t = i / 4 - 1; o.push(u + w + bow * M.sqrt(1 - t * t), t * rad(u + w)); } shape(D, b, o, col); }
  // open: how far we look into the mouth (0..40), or minus: we see it from above. clap: where the clapper leans
  function bell(D, b, open, clap) {
    var w = open || 0, i, o, t, bow = -w * 0.4;
    shape(D, b, [2, -15, -26, -13, -34, 0, -26, 13, 2, 15, 2, 7, -18, 6, -23, 0, -18, -6, 2, -7], 'ink');          // the loop it hung by
    o = [0, -40, 14, -58, 200, -84, 240, -112, 250, -112]; for (i = 1; i < 12; i++) { t = i / 6 - 1; o.push(250 + M.abs(w) * M.sqrt(1 - t * t), t * 112); } o.push(250, 112, 240, 112, 200, 84, 14, 58, 0, 40);
    shape(D, b, o, 'accent');
    shape(D, b, [14, 58, 14, 38, 200, 58, 240, 80, 240, 112, 200, 84], 'ink');                                       // its dark side: one shape
    band(D, b, 30, 5, bow, 'ink'); band(D, b, 178, 5, bow, 'ink'); band(D, b, 190, 3, bow, 'ink');
    if (w > 0) { shape(D, b, oval(250, 0, w, 112), 'accent'); shape(D, b, oval(250, 0, w * 0.76, 102), 'ink');
      if (clap !== undefined) { shape(D, b, [250 - w * 0.7, clap * 0.6 - 4, 250 - w * 0.7, clap * 0.6 + 4, 262, clap + 5, 262, clap - 5], 'mid'); shape(D, b, oval(268, clap, 15, 15), 'mid'); } }
  }
  // a place on the bell's upper (left) side to stand on: hip h above it; the slope there, for r
  function stand(b, u, h) { var q = at(b, u, -rad(u)), sl = (b.a - LIE) * DEG; return { x: q[0] - M.sin(sl) * h, y: q[1] + M.cos(sl) * h, r: b.a - LIE }; }

  // ------------------------------------------------------------------ rope: a thick ink cord with a pale twist, so it never reads as a line of the picture
  function rope(D, p, th, twist) {
    var i, j, n, dx, dy, l, x, y;
    for (i = 0; i + 3 < p.length; i += 2) D.line(p[i], p[i + 1], p[i + 2], p[i + 3], th, 'ink');
    if (twist) for (i = 0; i + 3 < p.length; i += 2) { dx = p[i + 2] - p[i]; dy = p[i + 3] - p[i + 1]; l = M.sqrt(dx * dx + dy * dy); n = M.floor(l / twist); for (j = 0; j < n; j++) { x = p[i] + dx * (j + 0.5) / n; y = p[i + 1] + dy * (j + 0.5) / n; D.line(x - dy / l * th * 0.3 - dx / l * th * 0.3, y + dx / l * th * 0.3 - dy / l * th * 0.3, x + dy / l * th * 0.3 + dx / l * th * 0.3, y - dx / l * th * 0.3 + dy / l * th * 0.3, th * 0.16, 'paper'); } }
  }
  function coils(D, x, y) {   // rings of rope lying one on the other, each a little off the last
    for (var i = 0, w, c, h; i < 4; i++) { w = [25, 22, 23, 16][i]; c = x + [0, 3, -2, 1][i]; h = y + i * 5; D.poly([c - w, h + 1, c - w + 2, h, c + w - 2, h, c + w, h + 1, c + w, h + 4, c + w - 2, h + 5, c - w + 2, h + 5, c - w, h + 4], 'ink'); if (i) D.box(c - w + 5, h - 0.5, w * 2 - 10, 1, 'paper'); }
  }

  // ------------------------------------------------------------------ the tower
  function stones(D, x, w, y0, y1, off, col) { for (var y = y0 + ((off % 44) + 44) % 44 - 44, i = 0; y < y1; y += 22, i++) D.box(x + (M.round((y - off) / 22) % 2 ? 0 : w * 0.45), y, w * 0.5, 17, col); }
  // the bell loft: a slate room, one tall window of night sky behind the bell, the beam, the floor of boards
  function loft(D, hole) {
    var i; D.fill('mid');
    D.box(-150, 0, 300, 330, 'paper'); D.disc(0, 318, 150, 'paper');
    D.poly([-320, 440, 320, 440, 320, 474, -320, 474], 'ink'); D.poly([-320, 380, -320, 440, -262, 440], 'ink'); D.poly([320, 380, 320, 440, 262, 440], 'ink');
    if (hole) { D.box(-700, -26, 700 - 130, 26, 'ink'); D.box(130, -26, 700, 26, 'ink'); D.poly([-131, 0, -88, 0, -104, -10, -92, -26, -131, -26], 'ink'); D.poly([131, 0, 96, 0, 108, -12, 88, -26, 131, -26], 'ink'); D.box(-700, -700, 570, 674, 'mid'); D.box(130, -700, 570, 674, 'mid'); D.box(-130, -700, 260, 674, 'paper'); }
    else D.box(-700, -500, 1400, 500, 'ink');
  }
  // the shaft beside the falling bell: two walls, their stones drawn out by the speed
  function shaft(D, off, half) {
    var i, y; half = half || 150; D.fill('paper'); D.box(-900, -900, 900 - half, 2400, 'mid'); D.box(half, -900, 900, 2400, 'mid');
    for (i = 0; i < 13; i++) { y = ((i * 97 + off) % 640) - 200; D.box(-half - 14 - (i * 37 % 60), y, 4 + i % 3 * 2, 70 + (i * 53 % 80), 'ink'); D.box(half + 8 + (i * 29 % 60), y + 40, 4 + i % 3 * 2, 70 + (i * 41 % 80), 'ink'); }
    for (i = 0; i < 6; i++) { y = ((i * 131 + off * 1.3) % 560) - 180; D.box(-half + 14 + (i * 67 % (half * 2 - 28)), y, 2, 60 + i * 13, 'mid'); }
  }
  // straight up or straight down the shaft: frames one in the other. Drawn round the picture's middle (cam 0, 40, 1: world 0, 54)
  var CY = 54;
  function well(D, n, k, c0, c1, c2, tw) {
    for (var i = 0, r = 190, a; i < n; i++, r *= k) { a = (tw || 0) * i * DEG; D.poly([-1, -1.25, 1, -1.25, 1, 1.25, -1, 1.25].map(function (v, j, p) { var x = p[j & ~1], y = p[j | 1]; return j % 2 ? CY + (x * M.sin(a) + y * M.cos(a)) * r : (x * M.cos(a) - y * M.sin(a)) * r; }), i === n - 1 ? c2 : i % 2 ? c1 : c0); }
  }
  function ring(D, x, y, r, col) { D.disc(x, y, r, col); }
  // boards and stone: flat splinters thrown from (x, y)
  function bits(D, x, y, r, n, s) { for (var i = 0, a, c, w, h, t; i < n; i++) { a = (12 + i * 156 / (n - 1)) * DEG; t = r * (0.62 + (i * 37 % 10) / 18); c = [x + M.cos(a) * t * 1.25, y + M.sin(a) * t]; w = (7 + i * 5 % 9) * s; h = 3.2 * s; t = i * 67 * DEG; D.poly([-w, -h, w, -h * 0.4, w * 0.7, h, -w * 0.8, h].map(function (v, j, p) { return j % 2 ? c[1] + p[j - 1] * M.sin(t) + v * M.cos(t) : c[0] + v * M.cos(t) - p[j + 1] * M.sin(t); }), i % 3 === 2 ? 'mid' : 'ink'); } }
  function dust(D, x, y, w, h, d) { D.poly([x, y, x + d * w, y, x + d * w * 1.1, y + h * 0.45, x + d * w * 0.86, y + h * 0.35, x + d * w * 0.78, y + h, x + d * w * 0.55, y + h * 0.5, x + d * w * 0.38, y + h * 0.72, x + d * w * 0.2, y + h * 0.25], 'ink'); }
  // where it all comes to rest: the foot of the tower, every floor above it broken through the middle
  var REST = { x: 115.8, y: -55.5, a: LIE };
  function bottom(D, deep) {
    var i, y; D.fill('paper'); D.box(-900, -200, 792, 1600, 'mid'); D.box(108, -200, 792, 1600, 'mid');
    stones(D, -168, 46, 44, 700, 0, 'ink'); stones(D, 122, 46, 44, 700, 22, 'ink');
    for (i = 0; i < 4; i++) { y = 142 + i * 96; D.poly([-110, y, -58 - i * 7, y - 7, -70 - i * 7, y - 3, -52 - i * 7, y - 15, -110, y - 12], 'mid'); D.poly([110, y + 8, 78 + i * 5, y, 86 + i * 5, y - 3, 70 + i * 5, y - 12, 110, y - 5], 'mid'); }
  }
  function ground(D) { D.poly([-1400, -70, -172, -70, -150, -88, -118, -84, -80, -96, 20, -92, 80, -98, 130, -84, 166, -88, 186, -70, 1400, -70, 1400, -900, -1400, -900], 'ink'); D.poly([-196, -72, -178, -44, -156, -86], 'ink'); D.poly([158, -87, 176, -48, 202, -72], 'ink'); }

  // ------------------------------------------------------------------ the bodies
  // you: hip in the world; feet from the hip
  var YOU = { f: 1, tw: 0.3, c: -110, cl: 0.9, b: 35, af: [-70, -20], ab: 'grip' };
  // he, head down: (x, hip) in the world; f 1 looks LEFT when he is upside down. Angles are his own: 90 towards his head, so DOWN on the page; -90 up
  function he(x, hip, o) { return P({ form: 'bellLoose', f: 1, x: x, y: hip / 1.44, r: 180, t: 90, tw: 0.2, lf: [3, -56, 1], lb: [-3, -53, 1], ab: [84, 96], af: [70, 60], b: 70, c: -90, cl: 2.6 }, o); }
  function feet(p) { var r = p.r * DEG, l = 66; return [p.x + (p.f || 1) * M.sin(r) * l, p.y * 1.44 - M.cos(r) * l]; }
  var OFF = { x: 0, y: 900 };

  // the place it leaves, for the rest of the fight: back(D), under(D), over(D), each as the place's own
  (B.after = B.after || {}).bell = {
    back: function (D) { bottom(D); bell(D, REST, 24); coils(D, 94, 0); },
    over: function (D) { ground(D); }
  };

  R.Beats.moments.bell = function (o) {
    var shots = [], b, h, y;
    function S(d, s) { s.d = d; s.hide = { you: !s.you, he: !s.he }; s.you = s.you || OFF; s.he = s.he || OFF; shots.push(s); return s; }
    function hung(a) { var p = [0, 452], c = M.cos(a * DEG), n = M.sin(a * DEG); return { x: p[0] + n * 70, y: p[1] - c * 70, a: a }; }

    // 1  wide: the loft. The bell at the end of its swing, the two of them small under it
    (function () {
      var B1 = hung(-17), H = he(84, 112, { r: 176, bl: 26 }), F = feet(H);
      S(0.46, { cam: { x: 0, y: 214, z: 0.42 }, you: P(YOU, { x: -76, y: 42, t: 88, h: 14, lf: [13, 0], lb: [-13, 0] }), he: H,
        back: function (D) { loft(D); }, under: function (D) { rope(D, [0, 452, B1.x, B1.y + 26], 9); rope(D, [96, 452, F[0], F[1]], 5); bell(D, B1, 26, -26); } });
    })();
    // 2  under it: the mouth goes over their heads like a roof
    (function () {
      var B2 = { x: -76, y: 398, a: 7 }, H = he(80, 100, { h: 10, bl: 26 }), F = feet(H);
      S(0.4, { cam: { x: 0, y: 80, z: 0.82 }, you: P(YOU, { x: -52, y: 36, t: 96, h: 26, af: [-40, 20], b: 74, lf: [18, 0], lb: [-16, 0], c: -160 }), he: H,
        back: function (D) { loft(D); }, under: function (D) { bell(D, B2, 30, 34); rope(D, [F[0], F[1], 88, 460], 5, 12); } });
    })();
    // 3  close: the rope over the beam. Two of its three strands have gone
    function fray(D, k) {
      D.fill('paper'); D.box(-300, 60, 600, 46, 'ink'); D.box(-300, 70, 600, 3, 'mid'); D.box(-300, 92, 600, 3, 'mid');
      D.box(-12, 56, 24, 54, 'mid'); D.box(-12, 62, 24, 4, 'ink'); D.box(-12, 74, 24, 4, 'ink'); D.box(-12, 86, 24, 4, 'ink'); D.box(-12, 98, 24, 4, 'ink');
      rope(D, [0, 58, 0, 40], 15, 9);
      if (k < 2) { rope(D, [0, 6, 0, -80], 15, 9); D.line(0, 44, 0, 0, 3, 'ink'); }
      if (k === 0) { D.line(5, 42, 4, 4, 4, 'ink'); D.poly([-7, 42, -13, 26, -24, 20, -12, 30, -3, 42], 'ink'); D.poly([-7, 4, -15, 14, -25, 12, -14, 19, -3, 6], 'ink'); }
      if (k === 1) { D.poly([-7, 42, -13, 28, -26, 24, -12, 33, -3, 42], 'ink'); D.poly([-7, 4, -15, 14, -27, 10, -14, 19, -3, 6], 'ink'); D.poly([7, 42, 14, 30, 27, 30, 13, 36, 3, 42], 'ink'); D.poly([7, 4, 13, 17, 25, 21, 11, 22, 3, 6], 'ink'); }
      if (k === 2) { D.poly([-7, 42, -20, 30, -34, 34, -20, 37, -4, 48], 'ink'); D.poly([7, 42, 18, 26, 34, 24, 20, 33, 4, 48], 'ink'); D.poly([-3, 42, -1, 20, 7, 12, 4, 24, 4, 42], 'ink'); rope(D, [-4, -52, 0, -120], 15, 9); D.poly([-11, -52, -30, -38, -44, -44, -30, -46, -6, -60], 'ink'); D.poly([3, -52, 18, -34, 36, -34, 22, -42, 2, -62], 'ink'); D.poly([-7, -52, -3, -28, -12, -18, 1, -30, 0, -52], 'ink'); }
    }
    S(0.28, { cam: { x: 0, y: 10, z: 0.8 }, back: function (D) { fray(D, 0); bell(D, { x: 0, y: -104, a: 0 }, -14); } });
    // 4  closer, and nothing moves: one strand
    S(0.56, { cam: { x: 0, y: 26, z: 2.4 }, back: function (D) { fray(D, 1); } });
    // 5  it parts
    S(0.08, { cam: { x: 0, y: 0, z: 1.35 }, cue: 'break', fx: { shake: [0, -5] }, back: function (D) { fray(D, 2); } });
    // 6  the loft again: the bell goes through the floor as if it were paper
    (function () {
      var B6 = { x: 0, y: 176, a: -5 }, H = he(112, 250, { r: 164, t: 80, af: [40, 60], ab: [110, 140], b: null }), F = feet(H);
      S(0.12, { cam: { x: -14, y: 150, z: 0.45 }, fx: { shake: [3, 4] }, you: P(YOU, { x: -146, y: 36, t: 108, h: -10, af: [40, 70], ab: [150, 120], b: 96, lf: [20, 0], lb: [-14, 0], c: 170, cl: 1.2 }), he: H,
        back: function (D) { loft(D, 1); }, under: function (D) { rope(D, [0, 452, 3, 420, -6, 404], 9); rope(D, [B6.x, B6.y + 26, 8, 262, 50, 330, F[0], F[1]], 6); bell(D, B6, -14); }, over: function (D) { bits(D, 0, -8, 112, 10, 1.5); } });
    })();
    // 7  you jump after it
    (function () {
      var B7 = { x: 26, y: 2, a: -12 }, H = he(52, 132, { r: 168, af: [60, 40], ab: [120, 100], b: 70, bl: 26 }), F = feet(H);
      S(0.3, { cam: { x: 0, y: 58, z: 1.05 }, you: P(YOU, { x: -46, y: 92, r: -14, t: 62, h: 6, af: [150, 120], ab: [20, 50], b: 150, lf: [20, -20, 1], lb: [-22, -30, 1], c: 120, cl: 1.4 }), he: H,
        back: function (D) { shaft(D, 40, 104); }, under: function (D) { bell(D, B7, -16); }, over: function (D) { rope(D, [B7.x + 6, B7.y + 22, 40, 44, 80, 62, 80, 130, F[0] + 4, F[1] + 14, F[0], F[1]], 5, 12); } });
    })();
    // 8  straight down the well: it falls away from us, and they are on it
    function top(D, r, x, y) { ring(D, x, y, r, 'accent'); ring(D, x, y, r * 0.86, 'ink'); ring(D, x, y, r * 0.83, 'accent'); ring(D, x, y, r * 0.52, 'ink'); ring(D, x, y, r * 0.49, 'accent'); }
    S(0.1, { cam: { x: 0, y: 40, z: 1.001 }, you: P(YOU, { x: -34, y: 26, s: 0.95, r: 24, t: 70, af: [30, 60], ab: [150, 110], b: null, lf: [22, -18, 1], lb: [-8, -34, 1], c: 150, cl: 1.2 }),
      back: function (D) { well(D, 6, 0.66, 'mid', 'ink', 'paper', 4); top(D, 76, 0, CY); rope(D, [0, CY, 24, 66, 26, 92, 62, 112, 120, 190], 10, 14); } });
    S(0.24, { cam: { x: 0, y: 40, z: 1 },
      back: function (D) { well(D, 9, 0.7, 'mid', 'ink', 'paper', 4); top(D, 22, 0, CY); rope(D, [0, CY, 8, 62, 2, 74, 16, 86], 3); D.box(-9, CY + 1, 5, 5, 'mask'); } });
    // 10  very far: the whole tower cut open, one small bright thing falling through all its floors
    (function () {
      var B10 = { x: 0, y: 250, a: -16 };
      S(0.5, { cam: { x: 0, y: 40, z: 0.25 }, you: P(YOU, { x: -62, y: 262, s: 1.2, t: 70, b: 80, c: 90, cl: 1.4, lf: [10, -36, 1], lb: [-8, -36, 1] }), he: he(74, 330, { cl: 3.4 }),
        back: function (D) {
          var i, y; D.fill('ink'); D.box(-170, -600, 340, 1300, 'paper');
          for (i = 0; i < 9; i++) { y = -430 + i * 130; if (y > 200) { D.poly([-172, y, -104, y - 12, -118, y - 22, -172, y - 20], 'mid'); D.poly([172, y, 112, y - 6, 124, y - 26, 172, y - 20], 'mid'); } else D.box(-172, y - 20, 344, 20, 'mid'); }
          for (i = 0; i < 8; i++) { D.box(-270, -420 + i * 150, 34, 60, 'mid'); D.box(236, -350 + i * 150, 34, 60, 'mid'); }
        },
        under: function (D) { var i; for (i = 0; i < 5; i++) D.box(-84 + i * 40, 300 + (i * 53 % 70), 6, 190 + (i * 37 % 90), 'mid'); bell(D, B10, -12); rope(D, [12, 280, 60, 330, 84, 470, 66, 540], 6); } });
    })();
    // 11  close on it: everything loose stands straight up. He draws back
    var BC = { x: 58, y: 4, a: -34 };
    function ride(D, off) { shaft(D, off, 118); }
    (function () {
      var q = stand(BC, 62, 22), H = he(52, 112, { r: 196, t: 100, af: [150, 200], ab: [60, 80], b: 200, cl: 3.4 }), F = feet(H);
      S(0.34, { cam: { x: 6, y: 66, z: 0.98 }, you: P(YOU, { x: q.x, y: q.y, r: 0, t: 58, h: 20, af: [-10, 20], ab: [-20, -40], b: 100, lf: [16, -12, 1], lb: [-14, -30, 1], c: 96, cl: 1.4 }), he: H,
        back: function (D) { ride(D, 90); }, under: function (D) { bell(D, BC, -14); rope(D, [at(BC, -24, 0)[0], at(BC, -24, 0)[1], 92, 60, 84, 120, F[0], F[1]], 5, 12); rope(D, [F[0], F[1], F[0] + 4, 260], 5, 12); } });
      // 12  one drawing for the blow
      var H2 = he(46, 120, { r: 158, t: 76, af: [50, 30], ab: [120, 150], b: 34, bl: 37, sw: 110, cl: 3.4 }), F2 = feet(H2);
      S(0.07, { cam: { x: -8, y: 58, z: 1.22 }, fx: { lines: 1 }, you: P(YOU, { x: q.x - 2, y: q.y - 2, t: 54, h: 20, af: [30, 80], ab: [-20, -40], b: 100, lf: [16, -12, 1], lb: [-14, -30, 1], c: 96, cl: 1.4 }), he: H2,
        back: function (D) { ride(D, 230); }, under: function (D) { bell(D, BC, -14); rope(D, [F2[0], F2[1], F2[0] + 8, 260], 5, 12); } });
    })();
    // 13  it takes your feet away: you hang on by one hand
    (function () {
      var B13 = { x: 40, y: -6, a: -40 }, g = at(B13, -30, -4), H = he(62, 184, { r: 172, t: 70, af: [110, 160], ab: [60, 80], b: 200, bl: 34, cl: 3.4 }), F = feet(H);
      var Y = P(YOU, { x: 0, y: 0, r: -138, t: 84, h: 26, af: [92, 84], ab: [170, 210], b: null, lf: [14, -40, 1], lb: [-12, -40, 1], c: 236, cl: 1.4 }), k = B.body(Y, 'you').hand; Y.x = g[0] - k[0]; Y.y = g[1] - k[1];
      S(0.32, { cam: { x: 4, y: 76, z: 1.05 }, front: 'you', you: Y, he: H,
        back: function (D) { ride(D, 330); }, under: function (D) { bell(D, B13, -14); rope(D, [F[0], F[1], F[0] + 10, 290], 5, 12); } });
    })();
    // 14  the whole of it from the side, half over, taking a floor with it
    (function () {
      var B14 = { x: 92, y: 210, a: -54 }, q = stand(B14, 60, 30), H = he(112, 330, { r: 172, cl: 3.4 }), F = feet(H);
      S(0.14, { cam: { x: 0, y: 170, z: 0.55 }, fx: { shake: [-3, 3] }, you: P(YOU, { x: q.x, y: q.y, r: 10, t: 56, af: [30, 60], ab: [170, 140], b: 90, lf: [18, -20, 1], lb: [-14, -26, 1], c: 110, cl: 1.4 }), he: H,
        back: function (D) { shaft(D, 120, 160); D.poly([-162, 40, -96, 22, -112, 12, -84, -2, -162, 14], 'ink'); D.poly([162, 40, 100, 30, 116, 12, 92, 2, 162, 14], 'ink'); }, under: function (D) { bell(D, B14, -14); rope(D, [F[0], F[1], F[0] + 8, 560], 6); }, over: function (D) { bits(D, -20, 20, 80, 8, 1.4); } });
    })();
    // 15  from the ground, straight up: a gold ring in the light. Then its mouth
    function mouth(D, r, x, y, cl) { ring(D, x, y, r, 'accent'); ring(D, x, y, r * 0.86, 'ink'); ring(D, x + cl, y - cl * 0.6, r * 0.22, 'accent'); }
    S(0.18, { cam: { x: 0, y: 40, z: 1.001 }, back: function (D) { well(D, 7, 0.7, 'ink', 'mid', 'paper', -5); mouth(D, 17, 0, CY, 2); } });
    S(0.09, { cam: { x: 0, y: 40, z: 1 }, back: function (D) { well(D, 7, 0.78, 'ink', 'mid', 'paper', -5); mouth(D, 77, 0, CY, 14); } });
    // 17  it lands: the one drawing with paper and ink changed over
    var BL = { x: 48, y: 196, a: -30 };
    var youUp = P(YOU, { x: -78, y: 190, r: 60, t: 70, h: 20, af: [60, 30], ab: [160, 190], b: 40, lf: [14, -26, 1], lb: [-20, -22, 1], c: -60, cl: 1.4 });
    (function () {
      var H = he(92, 290, { r: 215, t: 80, af: [100, 60], ab: [160, 200], b: 60, cl: 3 });
      S(0.09, { cam: { x: 4, y: 136, z: 0.52 }, cue: 'land', fx: { inv: 1, shake: [0, 6] }, you: youUp, he: H,
        back: function (D) { D.fill('paper'); D.box(-1000, -500, 2000, 462, 'ink'); }, under: function (D) { bell(D, BL, -14); }, over: function (D) { bits(D, -40, -30, 90, 9, 1.8); dust(D, -20, -40, 150, 70, -1); dust(D, 60, -40, 110, 60, 1); } });
      // 18  the weight goes on through it: it leans, they are still in the air
      S(0.12, { cam: { x: 0, y: 116, z: 0.6 }, fx: { shake: [0, -5] }, you: P(youUp, { x: -62, y: 176, r: 92 }), he: P(H, { x: 66, y: 256 / 1.44, r: 225 }),
        back: function (D) { bottom(D); }, under: function (D) { bell(D, { x: 96, y: 110, a: -52 }, -14); }, over: function (D) { ground(D); dust(D, -100, -62, 90, 56, -1); dust(D, 60, -62, 100, 60, 1); bits(D, -10, -40, 130, 8, 1.2); } });
    })();
    // 19  and lies down
    S(0.12, { cam: { x: 2, y: 44, z: 0.52 }, fx: { shake: [0, 5] }, you: P(youUp, { x: -66, y: 46, r: 20, t: 50, af: [-30, -60], ab: [-100, -60], b: 10, lf: [20, -24, 1], lb: [-14, -30, 1], c: 100 }), he: he(70, 168, { r: 206, t: 80, af: [110, 160], ab: [60, 20], b: 200, bl: 34, cl: 3 }),
      back: function (D) { bottom(D); }, under: function (D) { bell(D, REST, 24); }, over: function (D) { ground(D); dust(D, -112, -84, 70, 96, -1); dust(D, 112, -84, 64, 120, 1); bits(D, 0, 0, 70, 7, 1.2); } });
    // 20  close: your hand on warm bronze
    S(0.36, { cam: { x: -46, y: 26, z: 1.7 }, you: P(YOU, { x: -56, y: 25, t: 46, h: 30, af: [-62, -80], ab: [-120, -70], b: 6, bl: 40, lf: [20, 0], lb: [-27, 0], c: 100, cl: 1 }),
      back: function (D) { bottom(D); }, under: function (D) { bell(D, REST, 24); }, over: function (D) { ground(D); } });
    // 21  the rope comes down after them, in rings, and he with it: a heap
    (function () {
      var H = { form: 'bellLoose', f: -1, x: 46, y: 25, t: 40, tw: 0.3, h: 20, af: [-66, -80], ab: [-110, -90], b: null, lf: [20, 0], lb: [-29, 0], c: 60, cl: 2.6 };
      S(0.3, { cam: { x: 10, y: 60, z: 0.94 }, you: P(YOU, { x: -58, y: 36, t: 66, h: 10, b: 62, lf: [18, 0], lb: [-16, 0] }), he: H,
        back: function (D) { bottom(D); }, under: function (D) { bell(D, REST, 24); rope(D, [84, 16, 92, 60, 68, 96, 94, 130, 74, 164, 92, 260], 5, 12); coils(D, 84, 0); }, over: function (D) { ground(D); } });
    })();
    // 22  the rope pulls itself straight, and takes him up by the feet
    (function () {
      var H = he(66, 92, { r: 150, t: 80, af: [130, 150], ab: [140, 120], b: null, lf: [2, -57, 1], lb: [-1, -55, 1], c: -20 }), F = feet(H);
      S(0.14, { cam: { x: 10, y: 84, z: 0.8 }, fx: { shake: [0, 3] }, you: P(YOU, { x: -60, y: 40, t: 84, h: 14, b: 50, lf: [16, 0], lb: [-16, 0] }), he: H,
        back: function (D) { bottom(D); }, under: function (D) { bell(D, REST, 24); rope(D, [F[0], F[1], F[0] - 4, 460], 5, 12); coils(D, 92, 0); }, over: function (D) { ground(D); } });
    })();
    // 23  the picture it leaves: he hangs again, from nothing we can see. The bell is the floor
    S(0.84, { cam: { x: -3, y: 50, z: 0.59 }, you: B.stances.A, he: P(B.stances.A, { x: 60, f: -1, form: 'bell', lf: [3, -56, 1], lb: [-3, -53, 1], bl: 32, c: -94, cl: 2.4 }),
      back: function (D) { bottom(D); }, under: function (D) { bell(D, REST, 24); rope(D, [60, 134, 66, 460], 5, 12); coils(D, 94, 0); }, over: function (D) { ground(D); } });
    return shots;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
