// SHOW ME MY RIVAL 2.0 - the Hunt's beatings on the spot, one for each place it comes through (how a scene is made: hunt_ways_breaks.js). They take turns with the pavement (hunt_brutal.js), so that no Hunt shows the same beating twice.
//   h_road  THE MILE    he runs, and you are under his arm, head first, and the road has milestones
//   h_city  THE FALL    two towers, and you go through the windows of both of them, down to the street
//   h_hands THE RING    he has you by the feet and turns; the swords stand all round
//   h_dark  THE LIGHT   nothing is seen but what the blows light up, and every one is another blow
// K.by hits, K.on is hit: he does it to you, and in the picture that pays it back you to him.
//   B.ground(id, by)    which one comes now in this stage: 'ground' or a scene, the one seen least
(function (R) {
  'use strict';
  if (!R.Brutal || !R.Brutal.breakKit || !R.Brutal.breakKit.top) return;
  var B = R.Brutal, A = B.scenes, K = B.breakKit, art = B.art, M = Math, PI = M.PI, noise = art.noise, clamp = art.clamp, mix = art.mix, out = art.out, INK = K.INK, G1 = K.G1, G2 = K.G2, G3 = K.G3, PAPER = K.PAPER, WHITE = K.WHITE, RED = K.RED, WOOD = K.WOOD, WOOD2 = K.WOOD2, WOOD3 = K.WOOD3, GOLD = K.GOLD;
  var box = K.box, poly = K.poly, line = K.line, run = K.run, ell = K.ell, at = K.at, solid = K.solid, rough = K.rough, smoke = K.smoke, man = K.man, face = K.face, fingers = K.fingers, seen = K.seen, flash = K.flash, cracks = K.cracks, up = K.up;
  function sfx(n, p, v, o) { K.sfx(n, p, v, o); }

  // THE MILE. The road comes at him from the right, and on it whatever stands beside roads
  A.h_road = function (K, s) { var off = 0; return { at: [128, 0.55], last: [150, 0.48], pace: [0.62, 0.2], open: 0.6, end: 1.3, first: 'h_grip', dust: G2, dir: PI, back: 0, down: 0.09, mute: true,
    ends: [[0.02, 'h_strain', 0.6, 1], [0.3, 'whoosh_f', 0.4, 1.2], [0.46, 'h_boom', 0.6, 1.2], [0.46, 'h_tower', 0.9, 0.8], [0.46, '!', 20], [0.8, 'h_crack', 0.6, 1]],
    hit: function (s, w) { sfx(['h_stone', 'clang', 'slam', 'crack'][(s.i - 1) % 4], 0.6 + 0.2 * noise(s.i), 0.6 + 0.5 * w); sfx('h_step', 0.8, 0.8); },
    draw: function (g, h, s) {
      var gy = M.round(h * 0.74), u = up(), hit = s.f || s.a > 0.95, i, x, e = s.e, t = s.t, run0 = e > 0.28 ? 0 : 1, c = hit ? s.i - 1 : s.i, px, y = gy - 62 + 3 * M.abs(M.sin(t * 13)), k = M.sin(t * 13), q, a;
      off = t * 330; if (s.f && s.big) seen(g, h, 'noon', 130, h * 0.5); else { K.seen(g, h, 'noon'); for (i = 0; i < 9; i++) { x = 200 - (off * (0.5 + 0.12 * (i % 3)) + i * 61) % 290; line(g, i % 3 ? G3 : INK, x, gy - 150 + i * 17, x + 60 + 40 * noise(i), gy - 150 + i * 17, i % 3 ? 2 : 1.5); } }
      for (i = 0; i < 4; i++) { x = 220 - (off * 0.25 + i * 90) % 360; poly(g, G2, rough([x - 60, gy, x - 20, gy - 60 - 30 * noise(i), x + 10, gy - 40, x + 50, gy - 74 * noise(i + 3) - 20, x + 90, gy], 6, i)); }
      box(g, INK, -20, gy, 230, h); box(g, PAPER, -20, gy + 1, 230, 3); for (i = 0; i < 5; i++) { x = 220 - (off + i * 62) % 310; poly(g, WHITE, [x, gy + 26, x + 34, gy + 26, x + 26, gy + 34, x - 10, gy + 34]); } for (i = 0; i < 12; i++) { x = 230 - (off * 1.2 + i * 41) % 330; box(g, G2, x, gy + 10 + (i * 17) % 60, 22, 1.5); }
      // what comes: a milestone, a lamp, a wall of a yard, a signpost. It stands still, he does not
      px = hit ? 146 + 4 * (1 - s.a) : mix(148, 232, s.o < 1 ? 1 : u); if (!e) post(g, c % 4, px, gy, hit ? 1 : 0, c); else if (e < 0.46) { q = clamp((e - 0.05) / 0.41, 0, 1); wall(g, mix(330, 158, q), gy, 0); } else wall(g, 158, gy, 1);
      for (i = 0; i < s.i && i < 9; i++) { x = 100 - ((t * 330 - i * 57) % 260); if (!e) at(g, x, gy - 8 - 60 * M.abs(M.sin(t * 5 + i * 2)), t * 9 + i, function () { solid(g, i % 2 ? G3 : WOOD2, [-8, -5, 6, -7, 9, 5, -5, 8], INK, 3); }); }
      if (e < 0.46) {
        q = e > 0.3 ? (e - 0.3) / 0.16 : 0; x = 56 - 6 * (hit ? s.j : 0) + (e ? 10 : 0); a = e > 0.3 ? 0 : 1;
        // his arm goes round your middle, your head is what arrives first
        if (a) man(g, K.on, x + 26, y - 14, 1.2, { d: 1, r: 1.42 + 0.1 * k, lean: 4 - 26 * s.j, nod: -10 * u + 30 * s.j, A: [x + 60 - 20 * (hit ? s.j : 0), y + 30], B: hit ? [x + 50, y - 60] : [x + 74, y + 34], L: [x - 34, y + 8 + 10 * k], F: [x - 30, y - 24 - 12 * k], coat: -8, wind: -1 });
        else man(g, K.on, mix(x + 26, 150, q), y - 20 - 20 * M.sin(q * PI), 1.25, { d: 1, r: 1.5, lean: -8, A: [mix(x + 50, 170, q), y - 70], B: [mix(x + 50, 170, q), y + 20], L: [mix(20, 90, q), y - 4], F: [mix(20, 90, q), y - 34], coat: -12, wind: -1 });
        man(g, K.by, x, y, 1.36, { d: 1, lean: a ? 26 + 5 * k + (hit ? 12 * s.j : 0) : 40, nod: -14, A: a ? [x + 44, y - 8] : [mix(x + 30, x + 70, q), y - 54], B: a ? [x + 34, y - 26] : [mix(x + 24, x + 64, q), y - 40], L: [x + 30 * k + 4, gy - 2 - 16 * M.max(0, -M.cos(t * 13))], F: [x - 30 * k + 4, gy - 2 - 16 * M.max(0, M.cos(t * 13))], coat: 12, wind: -1 });
      } else { q = clamp((e - 0.46) * 3, 0, 1); for (i = 0; i < 10; i++) at(g, 150 - 30 * noise(i) - 50 * out(q) * noise(i + 4), gy - 90 * noise(i * 3) * (1 - q) - 4, i * 2 + q * 3, function () { solid(g, i % 2 ? PAPER : G3, rough([-10, -7, 9, -8, 11, 6, -8, 8], 4, i), INK, 4); }); man(g, K.on, 146, gy - 74 + 34 * M.max(0, e - 0.7), 1.3, { d: -1, r: 0.2, lean: -20, nod: 40, A: [178, gy - 110], B: [112, gy - 112], L: [164, gy - 22], F: [126, gy - 18], wind: -0.4 }); man(g, K.by, 44, gy - 64, 1.36, { d: 1, lean: 4 + 3 * M.sin(t * 6), nod: 6, A: [52, gy - 62], B: [58, gy - 64], L: [34, gy - 2], F: [56, gy - 2], wind: -0.4 }); }
      if (s.f) flash(g, 140, y - 10, 104);
    } }; };
  function post(g, k, x, gy, hit, n) {
    var b = hit ? 26 : 0, i; if (k === 0) { if (!hit) { solid(g, PAPER, [x - 14, gy, x - 14, gy - 66, x - 6, gy - 80, x + 8, gy - 80, x + 16, gy - 66, x + 16, gy], INK, 6); for (i = 0; i < 1 + n % 4; i++) line(g, INK, x - 6 + i * 5, gy - 60, x - 6 + i * 5, gy - 42, 3); } else { solid(g, PAPER, [x - 14, gy, x - 12, gy - 30, x - 2, gy - 38, x + 4, gy - 28, x + 16, gy - 34, x + 16, gy], INK, 6); at(g, x + 26, gy - 74, 0.6, function () { solid(g, PAPER, [-14, 20, -12, -8, 0, -18, 14, -6, 12, 14, 2, 8], INK, 6); }); } }
    else if (k === 1) { run(g, INK, [x, gy, x + b * 0.2, gy - 60, x + b * 1.4, gy - 104, x + b * 3 - 4, gy - 150], 13); run(g, G3, [x, gy, x + b * 0.2, gy - 60, x + b * 1.4, gy - 104, x + b * 3 - 4, gy - 150], 8); at(g, x + b * 3 - 4, gy - 156, hit ? 0.8 : 0, function () { solid(g, hit ? G1 : GOLD, [-16, -8, 10, -12, 14, 4, -18, 6], INK, 5); }); }
    else if (k === 2) { for (i = 0; i < 3; i++) { if (hit && i === 1) continue; solid(g, WOOD2, rough([x - 12, gy - 32 - i * 28, x + 90, gy - 32 - i * 28, x + 90, gy - 14 - i * 28, x - 12, gy - 14 - i * 28], 3, i), INK, 5); } box(g, INK, x - 3, gy - 100, 13, 100); box(g, WOOD3, x, gy - 98, 7, 98); if (hit) for (i = 0; i < 4; i++) at(g, x + 10 + i * 14, gy - 60 - 24 * noise(i), i + 0.5, function () { solid(g, WOOD3, [-14, -3, 12, -4, 16, 2, -10, 4], INK, 4); }); }
    else { at(g, x + 2, gy, hit ? 0.5 : 0, function () { box(g, INK, -5, -120, 10, 120); box(g, G3, -2, -120, 4, 120); solid(g, WHITE, [-26, -124, 20, -124, 34, -110, 20, -96, -26, -96], INK, 6); line(g, INK, -18, -110, 14, -110, 4); }); }
  }
  function wall(g, x, gy, k) { var i, j; box(g, INK, x - 6, gy - 170, 90, 170); box(g, G2, x, gy - 166, 90, 166); for (i = 0; i < 9; i++) { line(g, INK, x, gy - 18 * i - 8, x + 90, gy - 18 * i - 8, 2.5); for (j = 0; j < 4; j++) line(g, INK, x + 10 + j * 26 + (i % 2) * 12, gy - 18 * i - 8, x + 10 + j * 26 + (i % 2) * 12, gy - 18 * i - 26, 2.5); } if (k) { ell(g, INK, x + 2, gy - 84, 30, 52); cracks(g, x + 4, gy - 84, 1, INK, 5, 1.7, 1.2); } }

  // THE FALL. From one tower into the other, and every time it is a window further down
  A.h_city = function (K, s) { var off = 0, fall = 0; return { still: 1, at: [90, 0.46], last: [90, 0.68], pace: [0.56, 0.17], open: 0.6, end: 1.3, first: 'whoosh_f', dust: WHITE, dir: 0, back: 0, down: 0.08, mute: true,
    ends: [[0.04, 'whoosh_f', 0.4, 1], [0.34, 'h_boom', 0.6, 1.2], [0.34, 'h_crash', 0.9, 1], [0.34, '!', 20], [0.5, 'glass_clink', 0.9, 1], [0.66, 'glass_clink', 0.7, 1]],
    tick: function (s, dt) { fall += dt * (s.e > 0.34 ? 0 : s.j > 0.4 ? 90 : 300 + 40 * M.min(9, s.i)); off = fall; }, spot: function (s, h) { return [s.side > 0 ? 150 : 30, h * 0.44]; },
    hit: function (s, w) { sfx('h_crack', 0.9 + 0.3 * noise(s.i), 0.9); sfx('glass_clink', 0.8 + 0.4 * noise(s.i + 2), 0.9); if (w > 0.7) sfx('h_tower', 1, 0.6); },
    draw: function (g, h, s) {
      var u = up(), hit = s.f || s.a > 0.95, i, j, q, e = s.e, sd = s.side, y = M.round(h * 0.44), x, d = 74, dn = e > 0.34, t = s.t, f = 1 - u, z;
      if (s.f && s.big) seen(g, h, 'high', sd > 0 ? 150 : 30, y); else { K.seen(g, h, 'high'); for (i = 0; i < 8; i++) { q = h + 80 - (off * 1.6 + i * 97) % (h + 200); line(g, i % 2 ? WHITE : G3, 62 + noise(i) * 58, q, 62 + noise(i) * 58, q + 70, 2); } }
      // the towers. Behind him: windows that he has been in are holes
      for (i = 0; i < 2; i++) { x = i ? 128 : -30; box(g, INK, x - (i ? 7 : 0), -30, 89, h + 80); box(g, G1, x, -30, 82, h + 80); for (j = -1; j < 9; j++) { q = j * d - off % d + d; z = M.floor(off / d) + j; box(g, G2, x, q - 12, 82, 5); for (var w = 0; w < 3; w++) { var lit = noise(z * 7 + w * 3 + i * 31) > 0.55; box(g, INK, x + 4 + w * 27, q, 23, 48); box(g, lit ? GOLD : G2, x + 7 + w * 27, q + 3, 17, 42); box(g, INK, x + 14 + w * 27, q + 3, 2.5, 42); } } }
      if (hit && !e) { x = sd > 0 ? 154 : 26; ell(g, INK, x, y, 36 + 12 * s.w, 44); for (i = 0; i < 16; i++) { q = i / 16 * PI * 2; at(g, x + M.cos(q) * (40 + 10 * noise(i)), y + M.sin(q) * (46 + 10 * noise(i + 5)), q, function () { solid(g, WHITE, [-10, -6, 12, 0, -10, 7], INK, 3); }); } cracks(g, x, y, 0.9, WHITE, 2, 1.9, 1.1); }
      if (!e) for (i = 0; i < M.min(22, s.i * 5); i++) { q = (noise(i * 3) * h + (t * (120 + 90 * noise(i))) * -1) % (h + 40); if (q < -20) q += h + 40; at(g, 48 + noise(i) * 86, q, t * 6 + i, function () { solid(g, WHITE, [-5, -4, 7, 0, -4, 5], INK, 2); }); }
      if (!dn) {
        q = e ? 0 : hit ? 1 : f; x = e ? 90 : mix(sd > 0 ? 58 : 122, sd > 0 ? 140 : 40, q * q); y += e ? 0 : -10 * M.sin(q * PI);
        // over there he is, with both feet
        if (e) { q = e / 0.34; z = mix(h + 90, h * 0.74, q); box(g, INK, -20, z, 230, h); box(g, PAPER, -20, z + 1, 230, 3); car(g, z, 0); man(g, K.on, 92, mix(y, h * 0.66, q * q), 1.3, { d: 1, r: -1.5, lean: -18, A: [50, y - 30 + 80 * q], B: [70, y - 46 + 80 * q], L: [150, y - 20 + 90 * q], F: [140, y - 40 + 90 * q], coat: -12, wind: 1 }); man(g, K.by, 92, mix(y - 74, h * 0.66 - 66, q * q), 1.36, { d: -1, lean: 24, nod: 20, A: [62, mix(y - 130, h * 0.6 - 90, q)], B: [116, y - 130], L: [82, mix(y - 14, h * 0.66 - 10, q * q)], F: [102, mix(y - 14, h * 0.66 - 10, q * q)], coat: 16, wind: 1 }); }
        else { man(g, K.on, x, y, 1.28, { d: sd > 0 ? -1 : 1, r: sd * (0.5 - 0.9 * q + (hit ? 0.3 * s.j : 0)), lean: -24, nod: hit ? 34 : -10, A: [x + sd * 34, y - 50], B: [x + sd * 40, y - 26], L: [x + sd * (hit ? -34 : 30), y + 48], F: [x + sd * (hit ? -20 : 40), y + 56], coat: -12, wind: -sd }); q = sd > 0 ? x - 54 + 26 * (1 - f) : x + 54 - 26 * (1 - f); man(g, K.by, q, y - 30, 1.36, { d: sd, lean: -22, nod: 14, A: [q - sd * 40, y - 70], B: [q + sd * 30, y - 96], L: [x - sd * 14, y - 12], F: hit ? [x - sd * 14, y + 8] : [q - sd * 4, y + 34], coat: 12, wind: -sd }); }
      } else {
        q = clamp((e - 0.34) * 2, 0, 1); z = h * 0.74; box(g, INK, -20, z, 230, h); box(g, PAPER, -20, z + 1, 230, 3); cracks(g, 90, z + 14, 1, WHITE, 4, 2.4, 0.4);
        car(g, z, 1);
        for (i = 0; i < 26; i++) { x = noise(i) * 180; line(g, WHITE, x, mix(-40, z - 4, clamp(q * 2.2 - noise(i * 3), 0, 1)), x, mix(-40, z - 4, clamp(q * 2.2 - noise(i * 3), 0, 1)) - 12, 2.5); }
        man(g, K.on, 90, z - 28, 1.3, { d: 1, r: -1.5, lean: -20, nod: -20, A: [28, z - 4], B: [40, z - 34], L: [152, z - 12], F: [146, z - 26], wind: 0.4 }); if (e > 0.5) { x = 150; man(g, K.by, x, z - 62, 1.36, { d: -1, lean: 12 + 3 * M.sin(t * 6), nod: 22, A: [x - 6, z - 58], B: [x - 12, z - 60], L: [x + 6, z], F: [x - 14, z], wind: 0.5 }); } else man(g, K.by, 100, z - 92 + 6 * q, 1.36, { d: -1, lean: 30, nod: 20, A: [80, z - 100], B: [122, z - 98], L: [88, z - 38], F: [106, z - 36], wind: 0.8 });
      }
      if (s.f && !e) flash(g, sd > 0 ? 146 : 34, y, 100);
    } }; };

  // a car that has stood there all evening. k 1: he has come down on it
  function car(g, z, k) {
    solid(g, RED, k ? [20, z + 2, 24, z - 26, 46, z - 32, 58, z - 52, 76, z - 24, 104, z - 22, 120, z - 54, 136, z - 34, 160, z - 24, 162, z + 2] : [16, z - 4, 16, z - 34, 42, z - 40, 58, z - 70, 122, z - 70, 138, z - 40, 166, z - 34, 166, z - 4], INK, 6);
    if (k) { poly(g, INK, [52, z - 32, 59, z - 46, 72, z - 26]); poly(g, INK, [110, z - 26, 120, z - 46, 130, z - 33]); } else { poly(g, INK, [52, z - 42, 62, z - 63, 87, z - 63, 87, z - 42]); poly(g, INK, [93, z - 42, 93, z - 63, 118, z - 63, 128, z - 42]); } for (var i = 0; i < 2; i++) { ell(g, INK, 44 + i * 94, z, 15, 15); ell(g, G3, 44 + i * 94, z, 8, 8); } box(g, GOLD, 16, z - 28, 9, 8); box(g, WHITE, 157, z - 28, 9, 8);
  }

  // THE RING. Seen from above: he turns, you are what he turns, and the swords that stand in the ground are hit one after the other
  A.h_hands = function (K, s) { var N = 12, ang = 0; return { at: [90, 0.47], last: [104, 0.76], pace: [0.6, 0.14], open: 0.7, end: 1.4, first: 'h_grip', dust: GOLD, back: 0, down: 0.07, mute: true,
    ends: [[0.02, 'whoosh_f', 0.5, 1], [0.12, 'whoosh_f', 0.7, 1], [0.22, 'whoosh_f', 0.9, 1.1], [0.4, 'clang', 0.7, 1], [0.46, 'clang', 0.6, 1], [0.52, 'clang', 0.5, 1.1], [0.6, 'h_boom', 0.7, 1.2], [0.6, '!', 19]],
    spot: function (s, h) { var a = -1.2 + (s.i - 1) * PI * 2 / N; return [90 + 66 * M.cos(a), h * 0.47 + 66 * M.sin(a)]; },
    hit: function (s, w) { sfx('clang', 0.7 + 0.5 * noise(s.i), 0.6 + 0.4 * w); sfx('h_ring', 1, 0.4 * w); },
    draw: function (g, h, s) {
      var cy = M.round(h * 0.47), T = PI * 2 / N, u = up(), hit = s.f || s.a > 0.95, c = hit ? s.i - 1 : s.i, i, a, q, e = s.e, x, y, r = 34, fly;
      ang = -1.2 + c * T - (hit ? 0.1 : (s.o < 1 ? 1.4 - 0.4 * s.o : (s.i ? T - 0.1 : 1) * u + 0.1)); if (e) ang = -1.2 + (s.i - 1) * T + e * e * 70; if (e > 0.36) ang = PI / 2; if (s.f && s.big) seen(g, h, 'pit', 90, cy); else box(g, PAPER, -20, -20, 230, h + 60);
      for (i = 0; i < 40; i++) { a = noise(i) * 6.3; q = 40 + 190 * noise(i + 7); line(g, i % 3 ? G3 : G2, 90 + M.cos(a) * q, cy + M.sin(a) * q, 90 + M.cos(a + 0.12) * q, cy + M.sin(a + 0.12) * q, 2); } ell(g, G3, 90, cy, 36 + 14 * s.k, 34 + 14 * s.k); cracks(g, 90, cy, 0.3 + 0.7 * s.k, INK, 3, 1.4, 1);
      if (s.i || s.o >= 1) for (i = 1; i < 6; i++) { a = ang - i * 0.09 * (hit ? 0.5 : 1); line(g, i % 2 ? G3 : G2, 90 + M.cos(a) * 44, cy + M.sin(a) * 44, 90 + M.cos(a) * (84 - i * 3), cy + M.sin(a) * (84 - i * 3), 3); }
      // the swords: a hilt from above and a long shadow. Hit, they lie there
      for (i = 0; i < N; i++) { a = -1.2 + i * T; x = 90 + 76 * M.cos(a); y = cy + 84 * M.sin(a); q = i < s.i ? i === (s.i - 1) % N && s.i <= N ? out(clamp(1.1 - s.j, 0, 1)) : 1 : s.i > N ? 1 : 0; if (e > 0.36 && i === N - 2) q = 1; sword(g, x, y, a + 1.1, q, i); }
      if (e < 0.36) { x = 90 + 74 * M.cos(ang); y = cy + 74 * M.sin(ang); K.top(g, K.on, x, y, ang + PI / 2, 0.86, s.t, 1); K.top(g, K.by, 90 - 6 * M.cos(ang), cy - 6 * M.sin(ang), ang + PI / 2, 0.86, s.t, 0); }
      else { fly = clamp((e - 0.36) / 0.24, 0, 1); x = 90 + 14 * fly; y = cy + 60 + (h - cy - 112) * fly; for (i = 0; i < 4; i++) sword(g, 66 + i * 18, cy + 100 + i * 14, 0.6 + i, clamp(fly * 5 - i - 1, 0, 1), i); if (e >= 0.6) { ell(g, INK, x, y + 6, 50, 40); cracks(g, x, y + 6, 1, INK, 4, 1.8, 0.9); } K.top(g, K.on, x, y, PI + 0.4 + 5 * fly * (1 - fly), 0.86, e >= 0.6 ? 0 : s.t, 1); K.top(g, K.by, 90, cy, PI, 0.98, e >= 0.6 ? 0 : s.t, 2); if (e > 0.6 && e < 0.8) for (i = 0; i < 9; i++) at(g, x + M.cos(i) * 260 * (e - 0.6), y + M.sin(i) * 200 * (e - 0.6), i, function () { solid(g, G3, [-7, -5, 6, -6, 8, 5, -5, 7], INK, 3); }); }
      if (s.f) flash(g, 90 + 78 * M.cos(ang), cy + 78 * M.sin(ang), 92);
    } }; };
  function sword(g, x, y, a, q, i) { g.save(); g.translate(x, y); g.scale(1.35, 1.35); g.translate(-x, -y); sword1(g, x, y, a, q, i); g.restore(); }
  function sword1(g, x, y, a, q, i) { if (q < 0.05) { line(g, INK, x, y, x + 26, y + 30, 6); ell(g, INK, x, y, 9, 9); line(g, INK, x - 13 * M.cos(a), y - 13 * M.sin(a), x + 13 * M.cos(a), y + 13 * M.sin(a), 9); line(g, GOLD, x - 11 * M.cos(a), y - 11 * M.sin(a), x + 11 * M.cos(a), y + 11 * M.sin(a), 4.5); ell(g, WHITE, x, y, 4.5, 4.5); return; } at(g, x, y, a - 1.1 + q * (0.5 + noise(i)), function () { var l = 52 * q; solid(g, WHITE, [0, -3.4, l, -3, l + 6, 0, l, 3, 0, 3.4], INK, 4); line(g, INK, 0, -11, 0, 11, 8); line(g, GOLD, 0, -9, 0, 9, 4); line(g, INK, -12, 0, 0, 0, 7); line(g, WOOD3, -10, 0, 0, 0, 3.5); }); }

  // THE LIGHT. Black. Then a blow, and for as long as it hurts you see which one it was
  A.h_dark = function (K, s) { return { at: [90, 0.44], last: [74, 0.72], pace: [0.7, 0.24], open: 0.7, end: 1.5, first: 'h_breath', dust: WHITE, back: 0, down: 0.06, mute: true, long: 0.1,
    ends: [[0.05, 'h_breath', 0.7, 1.3], [0.3, 'h_step', 0.7, 1], [0.42, 'h_step', 0.7, 0.8], [0.56, 'h_boom', 0.6, 1.2], [0.56, '!', 18]],
    hit: function (s, w) { sfx(['h_face', 'h_crack', 'slam', 'h_land', 'h_boom'][(s.i - 1) % 5], 0.8 + 0.3 * noise(s.i), 0.7 + 0.4 * w); },
    draw: function (g, h, s) {
      var on = K.on, by = K.by, k = (s.i + 499) % 5, y = M.round(h * 0.44), i, q, lit = s.i > 0 && !s.e && (s.f || s.j > 0.34), sd = s.side, e = s.e, a, w, x;
      if (e > 0.56) { K.seen(g, h, 'noon'); q = h * 0.76; box(g, INK, -20, q, 230, h); cracks(g, 74, q + 10, 1, WHITE, 3, 2, 0.35); man(g, on, 74, q - 12, 1.2, { d: 1, r: -1.48, lean: -10, nod: -12, A: [28, q - 2], B: [40, q - 24], L: [128, q - 3], F: [122, q - 14], wind: 0.2 }); man(g, by, 118, q - 92, 2, { d: -1, lean: 16, nod: 20, A: [112, q - 82], B: [104, q - 84], L: [132, q], F: [94, q - 14], coat: 4, wind: 0.6 }); return; }
      if (!lit) {      // he is there. Only what is white is seen
        box(g, INK, -30, -30, 250, h + 80); q = e ? 0.9 + e : 0.8 + 0.5 * up(); x = e ? 90 : 90 - sd * 34 * up(); if (by === 'r') K.mask(g, x + 1.5 * M.sin(s.t * 40), y - 20, 62 * q, 0.12 * sd, WHITE, 0); else { box(g, WHITE, x - 17, y - 26, 12, 5); box(g, WHITE, x + 5, y - 26, 12, 5); } for (i = 0; i < 5; i++) line(g, G1, x - 60 - i * 6, y + 60 + i * 24, x + 60 + i * 6, y + 56 + i * 24, 2); return;
      }
      if (s.big) seen(g, h, 'noon', 90, y); else { box(g, s.i % 3 ? WHITE : RED, -30, -30, 250, h + 80); for (i = 0; i < 16; i++) { a = i / 16 * PI * 2 + s.i; poly(g, INK, [90 + M.cos(a) * 330, y + M.sin(a) * 330, 90 + M.cos(a + 0.05) * 80, y + M.sin(a + 0.05) * 80, 90 + M.cos(a + 0.12) * 330, y + M.sin(a + 0.12) * 330]); } }
      w = by === 'p' ? WOOD2 : G1; q = 14 * s.j * sd;
      if (k === 0 || k === 1) {      // the fist, from the one side and from the other
        x = 90 + q; face(g, on, x, y + 8, 1.5, { tilt: 24 * sd * (k ? 1 : 1), sq: 0.5 * s.j, br: undefined, A: [30, y + 170], B: [150, y + 170] }); for (i = 0; i < 2; i++) K.cloth(g, by, [90 - sd * 160, y + 90, 40, 90 - sd * 90, y + 44, 28, x - sd * 46, y + 14, 18], i, false, 3); solid(g, w, [x - sd * 60, y - 12, x - sd * 26, y - 16, x - sd * 14, y - 2, x - sd * 14, y + 24, x - sd * 28, y + 34, x - sd * 60, y + 30], by === 'p' ? INK : PAPER, 6); for (i = 0; i < 3; i++) line(g, by === 'p' ? INK : PAPER, x - sd * 16, y + 4 + i * 9, x - sd * 34, y + 4 + i * 9, 2.5);
      } else if (k === 2) {          // the sole, straight on
        face(g, on, 90, y + 16, 1.45, { sq: 0.7 * s.j, A: [24, y + 60], B: [156, y + 60], up: true }); at(g, 96, y - 2, 0.24 * sd, function () { solid(g, INK, [-34, 66, -40, 26, -30, 4, -36, -34, -20, -62, 8, -66, 30, -48, 32, -8, 26, 12, 30, 50, 18, 68], by === 'p' ? WOOD3 : PAPER, 7); for (i = 0; i < 9; i++) line(g, by === 'p' ? WOOD3 : G3, -26, -44 + i * 12, 22, -48 + i * 12, 4); }, 1 + 0.15 * s.j);
      } else if (k === 3) {          // his brow against yours
        face(g, on, 44 - q * 0.4, y + 14, 1.5, { tilt: -20, A: [10, y + 170], B: [70, y + 170] }); face(g, by, 128 - q * 0.4, y - 8, 1.6, { tilt: -26, br: 0, A: [80, y + 90], B: [150, y + 130] });
      } else {                       // both elbows, from above
        face(g, on, 90, y + 44, 1.45, { tilt: 8 * sd, sq: 0.8 * s.j, A: [10, y + 90], B: [170, y + 90], up: true }); for (i = 0; i < 2; i++) { K.cloth(g, by, [20, y - 210, 36, 40, y - 90, 26, 82, y - 6, 17], i, false, 5); K.cloth(g, by, [170, y - 210, 36, 146, y - 90, 26, 98, y - 6, 17], i, false, 6); } fingers(g, by, 78, y - 4, 3, -1, 2.4); fingers(g, by, 102, y - 4, 3.3, 1, 2.4);
      }
      if (s.f) flash(g, k === 3 ? 84 : 90, y + 6, 110);
    } }; };

  // ---------------------------------------------------------------- which one
  var seenOf = {};
  B.ground = function (id, by) {
    var c = A['h_' + id] ? ['h_' + id, 'ground'] : ['ground', 'h_road', 'h_dark'], b; if (id === 'road' && by === 'r') c.reverse(); b = c[0]; c.forEach(function (k) { if ((seenOf[k] || 0) < (seenOf[b] || 0)) b = k; }); seenOf[b] = (seenOf[b] || 0) + 1; return b;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
