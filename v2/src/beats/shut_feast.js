// SHOW ME MY RIVAL 2.0 - the end of the Feast, when it has come back in fight 7 and you have won it.
// Everybody at the endless table is him. They go over like a row of cards, and they are cards, all but the one beside you.
// The Strike opens the board, the Guard heaves it off, the Feint pulls the cloth away and they come over towards you.
//   R.Beats.moments.shut_feast({ blow, size, ending, W, H }) -> shots for stage.reel()
(function (R) {
  'use strict';
  var M = Math, DEG = M.PI / 180, B = R.Beats; if (!B) return; B.moments = B.moments || {};
  var I = 'ink', W = 'paper', K = 'mid', Q = 'mask';
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  function mask(D, x, y, h, turn, tilt, col, edge) { var j, q, i; for (j = edge ? 0 : 1; j < 2; j++) { q = R.Mask.points(0, 0, j ? h : h + edge * 2, turn, tilt); for (i = 0; i < q.length; i += 2) { q[i] += x; q[i + 1] = y - q[i + 1]; } D.poly(q, j ? col : I); } }

  // under the table. up: how high its board is, lean: how far it tips
  function under(D, up, lean, noCloth) {
    var i, x; D.fill(W);
    for (i = 0; i < 8 && !noCloth; i++) { x = -344 + i * 86; D.poly([x, 700, x + 86, 700, x + 86, up - 24, x + 43, up - 44, x, up - 24], i % 2 ? K : W); }
    for (i = 0; i < 6; i++) { x = -262 + i * 92; D.box(x, 0, 6, 86, I); D.box(x + 34, 0, 6, 86, I); D.box(x - 4, 82, 48, 7, I); }
    D.poly([-500, up - 500 * lean, 500, up + 500 * lean, 500, 1200, -500, 1200], I); D.floor(I);
  }
  function cup(D, up) { D.box(8, 0, 3, up, 'accent'); D.disc(9.5, 0, 15, 'accent'); D.floor(I); }

  // on the table: k 1 is where we stand, 0 where it ends
  var VX = 30, VY = 190, X0 = -14, Y0 = -146, HALF = 45, N = 15;
  function px(u, k) { return VX + (X0 + u - VX) * k; }
  function py(k) { return VY - (VY - Y0) * k; }
  function kOf(i) { return 0.97 * M.pow(0.8, i); }
  function him(D, p) { var b = B.body(p, 'rival'); b.forEach(function (q) { if (q.k === 'poly') D.poly(q.p, q.c); }); return b; }
  function strip(D, u0, u1, k0, k1, col) { D.poly([px(u0, k0), py(k0), px(u1, k0), py(k0), px(u1, k1), py(k1), px(u0, k1), py(k1)], col); }
  // one guest: side -1 left, 1 right; r: how far he has gone over; look: his mask is on you
  function guest(D, i, side, r, lift, look) {
    var k = kOf(i), s = k * 1.12, b = him(D, { form: 'rival', s: s, f: -side, x: px(side * (HALF + 13), k), y: (py(k) + 6 * k + lift * k) / s, r: r, t: look ? 92 : 78, h: look ? 0 : -26, tw: 0.4, af: [-50, -4], ab: [-60, -10], b: null, lf: [15, -13, 1], lb: [12, -15, 1], c: -96, cl: 0.8 });
    if (look && k > 0.12) mask(D, b.head[0], b.head[1], 17 * s, 0, 0, Q, M.max(1, 2 * s));
  }
  // w: how many have gone over (from us on; the Feint: from the far end)
  function table(D, blow, w, look) {
    var i, k, f, kw = kOf(M.max(0, w - 0.5)), far = blow === 'F', n, gone; D.fill(K); D.box(-300, VY - 1, 600, 400, I); D.disc(VX, VY + 3, 3, Q); D.box(VX - 1, VY - 3, 2, 3, 'red');
    function up(p, c) { for (var q = [], j = 0; j < p.length; j += 2) q.push(px(p[j], kw), py(kw) + p[j + 1] * kw); D.poly(q, c); }
    function rows(top) { for (i = N; i >= 0; i--) { n = far ? N - i : i; gone = w - n; f = gone <= 0 ? 0 : gone < 1 ? 0.4 : gone < 2 ? 0.75 : 1; if ((far && f > 0) !== top) continue; for (n = -1; n < 2; n += 2) guest(D, i, n, (far ? -88 : blow === 'G' ? 60 : 84) * f, blow === 'G' ? (gone > 0 && gone < 3 ? 64 : -10 * f) : 0, look && !f); } }
    if (!far) rows(false);
    strip(D, -HALF - 3, HALF + 3, 1.3, 0.004, I); strip(D, -HALF, HALF, 1.3, 0.004, W);
    if (far) { kw = w ? M.min(0.9, kOf(N - w)) : 0; if (w) { strip(D, -HALF, HALF, kw, 0.004, 'accent'); up([-57, -4, -31, 30, -14, 10, 8, 44, 26, 12, 57, 26, 49, -30, -45, -30], W); } rows(false); }
    for (i = N; i >= 0; i--) { k = kOf(i) * 0.94; if (far && k < kw || k < 0.05) continue; if (blow === 'S' && i < w) continue; for (f = -1; f < 2; f += 2) { gone = kw; kw = k; up([f * 32 - 10, 0, f * 32 - 6, -4, f * 32 + 6, -4, f * 32 + 10, 0, f * 32 + 6, 4, f * 32 - 6, 4], I); kw = gone; } }
    if (w && blow === 'S') D.poly([px(-15 - w, 1.3), py(1.3), px(15 + w, 1.3), py(1.3), px(5, kw), py(kw), px(0, kw * 0.6), py(kw * 0.6), px(-5, kw), py(kw)], I);
    if (w && blow === 'G') { up([-53, -3, -45, 74, 45, 86, 53, -3], I); up([-50, 0, -42, 70, 42, 81, 50, 0], W); up([-30, 0, -22, 71, -10, 0], K); up([8, 0, 14, 76, 28, 0], K); }
    if (far) rows(true);
  }

  // from the side they have no thickness. a: how far the card has gone over, d: to which side
  function card(D, x, a, d, h) {
    var c = M.cos(a * DEG), s = M.sin(a * DEG) * d; function q(u, v) { return [x + s * u + c * v, c * u - s * v]; }
    function bar(u0, u1, v0, v1, col) { D.poly([].concat(q(u0, v0), q(u0, v1), q(u1, v1), q(u1, v0)), col); }
    bar(0, h, -2.5, 2.5, I); bar(h * 0.84, h * 0.98, d > 0 ? 1 : -4.5, d > 0 ? 4.5 : -1, Q); bar(h * 0.38, h * 0.54, -3.5, 3.5, 'red');
  }
  // front: the card the fall has reached
  function row(D, x0, gap, n, front, d, h) { for (var i = n - 1, j, a; i >= 0; i--) { j = d > 0 ? i : n - 1 - i; a = front - j; card(D, x0 + j * gap * d, a <= 0 ? 0 : M.min(78, 8 + a * 15), d, h); } }
  // from above: the table is a ring. done: how much of it has gone over, d: which way round
  function ring(D, X, Y, r, done, d, bg) {
    var i, a, c, t, q, l, w = r * 0.18, u = r * 0.045, v; D.fill(bg); [[w + 3, I], [w, W], [-w, I], [-w - 3, bg]].forEach(function (z) { D.disc(X, Y, r + z[0], z[1]); });
    function at(m, n) { return [X + c * (r + q * w * 1.8 + n) - t * d * m, Y + t * (r + q * w * 1.8 + n) + c * d * m]; }
    for (i = 1; i < 36; i++) for (q = -1; q < 2; q += 2) { a = (d * i * 10 - 90) * DEG; c = M.cos(a); t = M.sin(a); l = i / 36 < done ? r * 0.15 : u; D.poly([].concat(at(-u, u), at(l, u), at(l, -u), at(-u, -u)), I); v = at(l > u ? l : 0, 0); D.disc(v[0], v[1], r * 0.032, Q); }
    [[0, Q], [r * 0.2 * d, 'red']].forEach(function (z) { D.disc(X + z[0], Y - r, r * 0.09, I); D.disc(X + z[0], Y - r, r * 0.06, z[1]); });
  }

  function you(x, y, t, h, af, b, ab, l, m, c, o) { return P({ f: 1, tw: 0.4, x: x, y: y, t: t, h: h, af: af, b: b, ab: ab, lf: [l, 0], lb: [m, 0], c: c, cl: 1.1 }, o); }
  function he(x, y, t, h, af, b, ab, l, m, c, o) { return P(you(x, y, t, h, af, b, ab, l, m, c, { f: -1 }), o); }
  // drawn back, and struck: you, he
  var G = 'grip', AB = [-100, -70], ACT = {
    S: [you(-34, 26, 50, 10, [-120, -150], -160, G, 20, -20, -115), he(44, 42, 78, 0, [90, 120], 128, AB, 18, -14, -110), you(-12, 48, 92, 14, [70, 88], 92, G, 12, -14, -100, { sw: 200, bl: 62 }), he(50, 36, 116, -26, [40, 70], 60, [150, 120], 18, -14, 10)],
    G: [you(-34, 40, 84, 4, [40, 80], 100, G, 16, -16, -115), he(44, 46, 96, 6, [70, 88], null, [80, 92], 16, -14, -110), you(-24, 27, 88, 10, [72, 96], 4, [108, 84], 18, -18, -90, { bl: 56 }), he(46, 28, 66, 14, [60, 84], null, [84, 100], 18, -18, -70)],
    F: [you(-40, 38, 74, 4, [-10, 24], 20, [140, 110], 20, -16, -115), he(44, 38, 92, -4, [20, 80], 104, G, 16, -16, -110), you(-44, 27, 118, -12, [-60, -30], -24, [120, 170], 28, -12, -60), he(42, 42, 86, 40, [30, 70], 96, G, 14, -14, -100)] };
  var STAND = you(-36, 45, 88, -6, [-86, -76], -64, [-104, -88], 9, -10, -96, { cl: 0.8 }), SPENT = he(44, 24, 62, -16, [-70, -84], null, [-100, -80], 15, -17, -100, { cl: 0.9 });

  B.moments.shut_feast = function (o) {
    var z = M.max(0, M.min(1, o.size || 0)), k = ACT[o.blow] ? o.blow : 'S', A = ACT[k], shots = [], slow = 1.1 + z * 0.12, low = z < 0.34, back = k === 'F', d1 = back ? -1 : 1;
    var y0 = A[0], h0 = A[1], y1 = A[2], h1 = A[3], y2 = P(y1, { sw: 0 });
    function C(x, y, z) { return { x: x, y: y, z: z }; }
    var far = C(0, 40, 1);
    function blank(D) { D.fill(W); }
    function T(w, look) { return function (D) { table(D, k, w, look); }; }
    function S(d, s) { s.d = d; s.hide = { you: !s.you, he: !s.he }; shots.push(s); }
    function sheet(D, x, y) { D.poly([-300, 150, -30, 150, x + 7, y + 4, x - 3, y - 6, -104, 60, -300, 52], I); D.poly([-300, 150, -36, 150, x + 3, y + 3, x - 3, y - 2, -106, 65, -300, 57], W); D.poly([-96, 150, -68, 150, x, y, -100, 92], K); }

    // 1  under the table, as the whole fight was   2  somebody's cup is still running over
    S(0.42 * slow, { cam: C(0, 112, 0.86), you: y0, he: h0, back: function (D) { under(D, 150, 0); cup(D, 150); if (back) sheet(D, -56, 92); } });
    if (!low) S(0.34, { cue: 'hush', cam: far, back: function (D) {
      D.fill(W); D.box(-200, 150, 400, 200, I); D.poly([-4, 152, 8, 152, 11, 84, 34, 44, 40, 16, 30, -8, 14, -18, -10, -18, -26, -8, -36, 16, -30, 44, -7, 84], 'accent'); mask(D, 2, 18, 42, 0, 0, Q);
      D.poly([-90, -74, -60, -62, 50, -62, 90, -76, 90, -200, -90, -200], 'accent');
    } });
    // 3  the blow   4  its contact, paper and ink changed over
    if (k === 'S') {
      S(0.07, { cam: C(0, 92, 1.05), you: y1, he: h0, back: function (D) { under(D, 146, 0); } });
      S(0.09, { cue: 'cut', cam: C(0, 92, 1.05), fx: { inv: 1, shake: [0, 5] }, you: y2, he: h1, back: function (D) { under(D, 146, 0); D.poly([-4, 146, 8, 146, 46, 600, 14, 600], W); } });
      S(0.24 * slow, { cue: 'break', cam: C(0, 130, 0.7), fx: { shake: [0, -4] }, you: y2, he: h1, back: function (D) { under(D, 700, 0); D.poly([-600, 250, -20, 132, 26, 170, 150, 700, -600, 700], I); D.poly([600, 270, 54, 128, 30, 160, 230, 700, 600, 700], I); D.poly([10, 152, 36, 150, 230, 700, 150, 700], Q); } });
    } else if (k === 'G') {
      S(0.12, { cue: 'land', cam: C(0, 84, 1.1), fx: { shake: [0, 6] }, you: y1, he: h1, back: function (D) { under(D, 84, 0); } });
      S(0.09, { cue: 'cut', cam: C(0, 84, 1.1), fx: { inv: 1 }, you: P(y1, { y: 24 }), he: h1, back: function (D) { under(D, 81, 0); } });
      S(0.26 * slow, { cue: 'break', cam: C(0, 130, 0.7), fx: { shake: [0, -4] }, you: P(y2, { y: 47, t: 86, lf: [12, 0], lb: [-14, 0], b: 34 }), he: P(h1, { t: 118, h: -20, af: [120, 90] }), back: function (D) { under(D, 140, 0.62); D.poly([-500, -215, 500, 405, 500, 429, -500, -191], W); D.floor(I); } });
    } else {
      S(0.09, { cam: C(0, 92, 1.0), fx: { lines: -1 }, you: y1, he: h1, back: function (D) { under(D, 150, 0, 1); D.poly([260, 156, 260, 120, -20, 60, -62, 48, -58, 66, 30, 110], I); D.poly([260, 153, 260, 124, -20, 63, -58, 52, -56, 63, 30, 106], K); } });
      S(0.26 * slow, { cue: 'break', cam: far, back: function (D) { D.fill(W); for (var i = 0, a, b; i < 6; i++) { a = i * 52; b = i * 62; D.poly([a - 120, 300, a - 96, 300, b - 210, -200, b - 250, -200], K); D.poly([a - 70, 300, a - 68, 300, b - 182, -200, b - 186, -200], I); } D.poly([20, 300, 200, 300, 200, 120, 130, 170], I); } });
    }
    // 6  on top of it: it has no end, and all of them eat   7  all of them have seen you   8, 9  it runs down the whole table
    var ON = P(STAND, { x: -14, y: -29, lf: [9, -45, 1], lb: [-10, -45, 1] });
    if (k === 'S') ON = P(ON, { y: -46, t: 62, h: -10, af: [-60, -80], ab: G, b: -88, bl: 36, lf: [18, -31, 1], lb: [-18, -31, 1] }); else if (back) ON = P(ON, { y: -40, t: 112, af: [-30, -10], ab: [-20, -4], b: null, lf: [24, -34, 1], lb: [-12, -35, 1] });
    S(0.4, { cam: far, you: ON, back: T(0, 0) });
    S(0.52 * slow, { cue: low ? 'hush' : undefined, cam: far, you: ON, back: T(0, 1) });
    S(0.12, { cue: 'cut', cam: far, fx: { shake: [0, 3] }, you: ON, back: T(back ? 9 : 2.5, 1) });
    S(0.12, { cam: far, fx: { shake: [0, -3] }, you: ON, back: T(back ? 13.5 : 6, 1) });
    // 10  from the side: they are only cards
    S(0.34 * slow, { cue: 'ring', cam: C(0, 150, 0.72), fx: { shake: [back ? -2 : 2, 0] }, back: function (D) { D.fill(W); row(D, -210 * d1, 34, 14, 8.2, d1, 300); D.floor(I); } });
    // 11  from above: the table is a ring, and it comes round to the one beside you
    if (!low) S(0.5 * slow, { cam: far, back: function (D) { ring(D, 0, 34, 66, 0.86, d1, K); } });
    // 12  he hears it   13  it reaches him
    var REAL = he(22, 44, 84, 8, [-50, 10], null, [-110, -80], 12, -12, -110, { f: 1 }), NEAR = P(STAND, { x: -62 });
    S(0.44 * slow, { cue: 'hush', cam: C(4, 130, 0.9), you: NEAR, he: REAL, back: blank, over: function (D) { row(D, 214, 36, 5, 5.2, -1, 146); D.floor(I); } });
    S(0.1, { cue: 'land', cam: C(2, 100, 1.04), fx: { shake: [0, 7] }, you: NEAR, he: P(REAL, { x: 4, f: -1, y: 21, t: 36, h: 24, af: [-50, -80], ab: [-70, -90], lf: [15, 0], lb: [-24, 0], c: -170, cl: 0.8 }), back: blank, over: function (D) { row(D, 214, 36, 5, 6.9, -1, 146); D.floor(I); } });
    // 14  what is left of the table
    S(1.05 - z * 0.2, { cam: C(0, 150, 0.66), you: P(STAND, { x: -50 }), he: back ? null : SPENT, back: function (D) {
      var i, n; blank(D);
      if (k === 'S') for (i = -1; i < 2; i += 2) { D.poly([i * 64, 0, i * 92, 0, i * 236, 470, i * 208, 480], I); D.poly([i * 58, 0, i * 64, 0, i * 208, 480, i * 200, 482], K); D.poly([i * 118, 90, i * 160, 0, i * 170, 0, i * 126, 118], I); }
      if (k === 'G') { D.box(-6, 0, 16, 700, I); D.box(-14, 0, 8, 700, K); for (i = 0; i < 6; i++) { n = i * 92; D.box(10, 66 + n, 44, 5, I); D.box(10, 98 + n, 44, 5, I); D.box(50, 62 + n, 5, 45, I); } }
      if (back) { D.box(-300, 168, 600, 15, I); for (i = 0; i < 5; i++) D.box(-246 + i * 120, 0, 8, 170, I); }
    }, over: function (D) {
      if (back) { D.poly([-52, 34, -47, 28, -14, 5, 8, 4, 18, 26, 22, 50, 34, 64, 50, 62, 60, 48, 84, 40, 74, 26, 86, 4, 180, 0, -60, 0], I); D.poly([-52, 31, -14, 2, 11, 1, 21, 26, 25, 48, 35, 61, 49, 59, 58, 45, 78, 38, 70, 25, 83, 1, 170, 0, -58, 0], Q); D.poly([58, 45, 52, 20, 60, 0, 83, 0, 70, 25, 78, 38], K); mask(D, 35, 47, 17, -0.4, -16, Q, 1.5); D.poly([84, 0, 112, 9, 100, 0], 'red'); }
      D.floor(I); for (i = 0; i < 7; i++) { D.box(-150 + (i * 61 % 40), -14 - i * 12, 300 - (i * 47 % 90), 2, K); D.box(-150 + (i * 97 % 260), -15 - i * 12, 12, 4, Q); } var i;
    } });
    // 15  late in the fight, from very far: the ring was a plate, and the one who sat at it has gone over too
    if (z > 0.6) S(0.95, { cam: far, back: function (D) {
      ring(D, -38, 104, 27, 2, d1, W);
      him(D, { form: 'rival', s: 3.1, f: -1, x: 72, y: -26, r: -58, t: 78, h: 0, tw: 0.5, af: [40, 70], ab: [10, -20], b: null, lf: [16, -30, 1], lb: [-6, -40, 1], c: -120, cl: 0.9 });
    } });
    return shots;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
