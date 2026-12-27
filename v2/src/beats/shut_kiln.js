// SHOW ME MY RIVAL 2.0 - the end of the Kiln, when it has come back in fight 7 and you have won it.
// The fire goes out, and it was never fire: every flame is a stack of his masks, white from the casting, and they cool all at once.
// Your last blow decides how: the Strike cuts the fire in two, the Guard stands in its light until your shadow is the bigger,
// the Feint makes it run after a blow that goes nowhere.
//   R.Beats.moments.shut_kiln({ blow, size, ending, W, H }) -> shots for stage.reel()
(function (R) {
  'use strict';
  var M = Math, DEG = M.PI / 180, B = R.Beats; if (!B) return; B.moments = B.moments || {};
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  // one mask, y up. side: the colour of its far half; half: 1 or -1 when it is cut in two along the slant
  function mask(D, x, y, h, turn, tilt, col, edge, side, half) {
    var q = R.Mask.points(0, 0, h, turn, tilt), o, e = [], a = R.Mask.points(0, 0, h + (edge || 0) * 2, turn, tilt);
    function put(p) { for (var i = 0, r = []; i < p.length; i += 2) r.push(x + p[i], y - p[i + 1]); return r; }
    if (half) { e = half > 0 ? [0, 1, 2, 3, 4, 5] : [0, 6, 5, 4, 3]; for (o = [], a = 0; a < e.length; a++) o.push(q[e[a] * 2], q[e[a] * 2 + 1]); if (half > 0) o = o.slice(0, 8); D.poly(put(o), col); return; }
    if (edge) D.poly(put(a), 'ink'); D.poly(put(q), col);
    if (side) D.poly(put([(q[0] + q[2] * 2) / 3, (q[1] + q[3] * 2) / 3, q[2], q[3], q[4], q[5], q[6], q[7], q[8], q[9]]), side);
  }
  // the fire as the room shows it from inside. lean: where the tongues go; tall: how high
  var F = [[-238, 250], [-186, 330], [-140, 236], [-96, 372], [-58, 262], [66, 300], [104, 404], [150, 262], [196, 346], [240, 250]];
  function fire(D, lean, tall) {
    var i, f, h; D.fill('paper');
    for (i = 0; i < F.length; i++) { f = F[i]; h = f[1] * tall; D.poly([f[0] - 38, 0, f[0] + 38, 0, f[0] + 30 + lean * 0.3, h * 0.42, f[0] + lean + (i % 2 ? 10 : -10), h, f[0] - 22 + lean * 0.42, h * 0.5], 'mid'); }
    D.box(-50, 0, 100, 84, 'accent'); D.disc(0, 84, 50, 'accent');
    for (i = 0; i < 5; i++) D.tri(-33 + i * 15, 134, -27 + i * 15, 134, -30 + i * 15, 92 + (i * 29 % 17), 'ink');
    D.floor('ink');
  }
  // the picture cut along a line through (x, y) and its upper part slid along it; the gap is dark
  function split(D, x, y, ang, slide, gap) {
    var W = D.W, H = D.H, px = D.px(), was = Uint8Array.from(px), c = M.cos(ang * DEG), s = M.sin(ang * DEG), cx = D.X(x), cy = D.Y(y), i, j, d, u, v, k;
    for (j = 0; j < H; j++) for (i = 0; i < W; i++) {
      d = (i - cx) * s + (j - cy) * c; if (M.abs(d) < gap) { px[j * W + i] = D.pal.ink; continue; }
      k = d < 0 ? 1 : -1; u = M.round(i + k * (gap * s - slide * c)); v = M.round(j + k * (gap * c + slide * s));
      px[j * W + i] = was[M.max(0, M.min(H - 1, v)) * W + M.max(0, M.min(W - 1, u))];
    }
  }
  // the same fire, now that one can see what it is: rows of him, the tongues still standing. heat(x, y): a colour, or 'hot'
var T = [[-166, 410], [-80, 300], [4, 545], [88, 330], [170, 460]];
  function top(x) { for (var i = 0, h = 0; i < T.length; i++) h = M.max(h, T[i][1] - M.abs(x - T[i][0]) * 5.5); return h; }
  function faces(D, heat, turn) {
    var y, h, n = 0, q, x, r = 0, w;
    for (y = 40; y < 540; y += h * 0.9, r++) { h = 74 - y * 0.085; w = h * 0.78; for (x = 4 - w * (5 + (r % 2) * 0.5); x < 190; x += w) { n++; if (y > top(x)) continue; q = heat(x, y); mask(D, x, y, h * 0.92, turn === undefined ? ((n * 53 % 5) - 2) * 0.1 : turn, ((n * 41 % 5) - 2) * 3, q === 'hot' ? 'paper' : q, 0, q === 'hot' ? 'mid' : 0); } }
  }
  // what is left: a hill of them. After the Strike they lie in halves; after the Feint they all still look where the fire went
  function hill(x) { return 14 - x * x * 0.0011; }
  function heap(D, col, k) {
    var r, x, n = 0; D.poly([-700, -600, -700, -500, -330, -110, -190, -30, -90, 0, 0, 10, 90, 0, 190, -30, 330, -110, 700, -500, 700, -600], 'ink');
    for (r = 0; r < 8; r++) for (x = -264 + (r % 2) * 24; x < 270; x += 48) { n++; mask(D, x + (n * 29 % 13) - 6, hill(x) - 22 - r * 34 + (n * 17 % 11), 46 + (n * 13 % 8), k === 'F' ? 0.8 : ((n * 53 % 5) - 2) * 0.2, k === 'F' ? (n * 7 % 5) * 5 - 20 : (n * 97 % 150) - 75, col(n, x), 3, 0, k === 'S' ? (n % 2 ? 1 : -1) : 0); }
  }
  var YOU = { f: 1, tw: 0.4, c: -120, cl: 1, ab: 'grip' }, HE = { f: -1, tw: 0.4, c: -110, cl: 1, ab: [-100, -70] };
  // for each blow: the wind-up, the smear, the contact, and how they stand in the dark
  var ACT = {
    S: { y0: { x: -46, y: 33, t: 104, h: 8, af: [100, 130], b: 138, lf: [20, 0], lb: [-20, 0] }, h0: { x: 48, y: 42, t: 76, af: [100, 130], b: 120, lf: [18, 0], lb: [-14, 0] },
      y1: { x: -6, y: 30, t: 48, h: 20, af: [-14, -24], b: -34, sw: -176, bl: 58, lf: [26, 0], lb: [-26, 0], c: 170, cl: 1.4 }, h1: { x: 52, y: 40, t: 112, h: -22, af: [60, 90], ab: [150, 120], b: 96, lf: [16, 8], lb: [-12, 0], c: 10, cl: 1.3 }, hit: [40, 56, 26, -52] },
    G: { y0: { x: -34, y: 37, t: 86, h: 2, af: [10, 70], b: 92, lf: [16, 0], lb: [-20, 0] }, h0: { x: 48, y: 48, t: 100, h: -6, af: [96, 130], ab: 'grip', b: 128, lf: [22, 10], lb: [-10, 0] },
      y1: { x: -34, y: 34, t: 78, h: 6, af: [8, 66], b: 104, lf: [18, 0], lb: [-24, 0], c: 176, cl: 1.4 }, h1: { x: 34, y: 34, t: 56, h: 10, af: [10, 0], ab: 'grip', b: 14, sw: -118, bl: 50, lf: [24, 0], lb: [-20, 0], c: 20, cl: 1.2 }, hit: [-10, 74, 22, 78, 'block'] },
    F: { y0: { x: -44, y: 34, t: 74, h: 8, af: [150, 178], b: 176, lf: [22, 0], lb: [-18, 0] }, h0: { x: 44, y: 40, t: 84, af: [10, 60], ab: 'grip', b: 76, lf: [16, 0], lb: [-16, 0] },
      y1: { x: -30, y: 28, t: 66, h: -10, af: [30, 60], ab: [170, 150], b: 62, sw: -130, bl: 58, lf: [26, 0], lb: [-18, 0], c: 200, cl: 1.4 }, h1: { x: 42, y: 42, t: 100, h: 26, af: [84, 96], ab: [120, 100], b: 98, lf: [12, 0], lb: [-16, 0], c: -40, cl: 1.2 }, hit: null } };

  B.moments.shut_kiln = function (o) {
    var z = M.max(0, M.min(1, o.size || 0)), k = ACT[o.blow] ? o.blow : 'S', A = ACT[k], shots = [], slow = 1 + z * 0.22, low = z < 0.34;
    var y0 = P(YOU, A.y0), h0 = P(HE, A.h0), y1 = P(YOU, A.y1), h1 = P(HE, A.h1), y2 = P(y1, { sw: 0 }), h2 = P(h1, { sw: 0 });
    var STAND = P(YOU, { x: -36, y: 45, t: 88, h: -6, af: [-86, -76], ab: [-104, -88], b: -64, lf: [9, 0], lb: [-10, 0], c: -96, cl: 0.8 }), SPENT = P(HE, { x: 38, y: 24, t: 62, h: -16, af: [-70, -84], ab: [-100, -80], b: null, lf: [15, 0], lb: [-17, 0], c: -100, cl: 0.9 });
    function S(d, s) { s.d = d; s.hide = { you: !s.you, he: !s.he }; shots.push(s); }

    // 1  inside the fire, the last blow drawn back
    S(0.42 * slow, { cam: { x: 0, y: 128, z: 0.78 }, you: y0, he: h0, back: function (D) { fire(D, 0, 1); } });
    // 2  your blade, and the fire in it. The fire in it has a face
    if (!low) S(0.36, { cam: { x: 0, y: 40, z: 1 }, back: function (D) {
      var a = { S: -58, G: 90, F: -20 }[k] * DEG, c = M.cos(a), s = M.sin(a), e = 66, W = D.W, H = D.H, i, j, v, px = D.px(), was = D.layer(function () { fire(D, 0, 1.2); }), Y = D.H / 2 - D.Y(40);
      D.fill('blade'); D.poly([-70, -200, 70, -200, 74, 20 - Y, 20, 90, 6, 200 - Y, -26, 110, -66, 30], 'mid'); mask(D, 0, 28 - Y, 104, 0.1, k === 'F' ? 8 : -5, 'paper', 4);
      for (j = 0; j < H; j++) for (i = 0; i < W; i++) { v = M.abs((i - W / 2) * s - (j - H / 2) * c); if (v > e + 4) px[j * W + i] = was[j * W + i]; else if (v > e) px[j * W + i] = D.pal.ink; }
    } });
    // 3  the blow   4  its contact, paper and ink changed over
    S(0.07, { cam: { x: 6, y: 80, z: 1.12 }, fx: { lines: k === 'G' ? -1 : 1 }, you: y1, he: k === 'G' ? h1 : h0, back: function (D) { fire(D, k === 'F' ? 60 : 0, 1); } });
    if (k !== 'F') S(0.09, { cue: 'cut', cam: { x: 6, y: 80, z: 1.12 }, fx: { inv: 1, shake: [4, 2], hit: A.hit }, you: y2, he: h2, back: function (D) { fire(D, 0, 1); } });

    // 5, 6  what it does to the fire
    if (k === 'S') {
      S(0.36 * slow, { cue: 'break', cam: { x: 0, y: 140, z: 0.66 }, fx: { shake: [0, 3] }, you: y2, he: h2, back: function (D) { fire(D, 0, 1.08); split(D, 6, 130, -52, 22 + z * 14, 5 + z * 5); } });
      S(0.12, { cam: { x: 0, y: 190, z: 0.5 }, you: y2, he: P(h2, { x: 60, t: 130 }), back: function (D) { fire(D, 0, 1.1); split(D, 6, 110, -52, 60, 62 + z * 14); } });
    } else if (k === 'G') {
      S(0.36 * slow, { cue: 'break', cam: { x: 0, y: 130, z: 0.7 }, fx: { shake: [-3, 0] }, you: y2, he: h2, back: function (D) { fire(D, -70, 1); D.poly([-14, 0, -14, 88, -700, 330, -700, 0], 'ink'); } });
      S(0.12, { cam: { x: 0, y: 190, z: 0.5 }, you: P(y2, { lb: [-28, 0] }), he: P(h2, { x: 42, t: 70 }), back: function (D) { fire(D, -40, 1); D.poly([4, -10, 0, 100, 90, 900, -900, 900, -900, -10], 'ink'); } });
    } else {
      S(0.36 * slow, { cue: 'cut', cam: { x: 0, y: 130, z: 0.7 }, you: y2, he: h2, back: function (D) { fire(D, 190, 0.86); } });
      S(0.13, { cue: 'break', cam: { x: 0, y: 150, z: 0.62 }, fx: { shake: [5, 0] }, you: P(y2, { t: 80, af: [-20, 10], b: 30 }), he: P(h2, { h: 40 }), back: function (D) {
        D.fill('ink'); D.poly([-60, 90, 60, 150, 400, 260, 400, 700, 60, 420, 120, 400, -90, 270, 40, 290, -150, 160, 20, 200], 'paper'); D.poly([20, 160, 400, 300, 400, 560, 130, 370, 190, 370, 40, 250, 130, 270], 'mid'); D.floor('ink');
      } });
    }
    // 7  dark. Two white things
    S(0.5 * slow, { cue: 'hush', cam: { x: 0, y: 70, z: 1.45 }, you: STAND, he: P(SPENT, { x: 30 }), back: function (D) { D.fill('ink'); } });
    // 8  something in it is still hot: it was a face
    var turn = k === 'F' ? 0.75 : undefined;
    S(0.3, { cue: 'ring', cam: { x: 0, y: 40, z: 1 }, back: function (D) {
      D.fill('ink'); mask(D, -78, 214, 130, turn || -0.3, 14, 'mid', 3); mask(D, 92, 196, 130, turn || 0.4, -20, 'mid', 3); mask(D, 84, -74, 150, turn || 0.3, 12, 'mid', 3); mask(D, -84, -64, 130, turn || -0.2, -16, 'mid', 3); mask(D, -4, 64, 226, turn || 0.1, 4, 'paper', 5, 'mid'); if (k === 'S') split(D, 0, 60, -52, 10, 4);
    } });
    // 9  the whole fire, standing still: all of it is him   10, 11  it cools from the top   12  cold
    function wall(D, h) { D.fill('ink'); faces(D, h, turn); if (k === 'S') split(D, 6, 180, -52, 16, 5); D.floor('ink'); }
    var far = { x: 0, y: 170, z: 0.6 };
    S(0.66 * slow, { cam: far, you: STAND, he: SPENT, back: function (D) { wall(D, function () { return 'hot'; }); } });
    S(0.12, { cam: far, you: STAND, he: SPENT, back: function (D) { wall(D, function (x, y) { return y > 270 ? 'accent' : y > 150 ? 'mid' : 'hot'; }); } });
    S(0.12, { cam: far, you: STAND, he: SPENT, back: function (D) { wall(D, function (x, y) { return y > 100 ? 'accent' : 'mid'; }); } });
    function cold(x, y) { return k === 'G' && x < -36 && y < 60 - (x + 36) * 1.5 ? 'mid' : 'accent'; }
    S(0.44 * slow, { cam: far, you: STAND, he: SPENT, back: function (D) { wall(D, cold); } });
    // 13  and nothing holds them up
    S(0.11, { cue: 'land', cam: { x: 0, y: 40, z: 1 }, fx: { shake: [0, 6] }, back: function (D) {
      D.fill('accent'); for (var i = 0, h; i < 15; i++) { h = 60 + (i * 37 % 64); if (k !== 'S') mask(D, -88 + (i * 71 % 178), 236 - i * 25, h + 9, turn || 0, (i * 67 % 110) - 55, 'accent'); mask(D, -88 + (i * 71 % 178), 236 - i * 25, h, turn || 0, (i * 67 % 110) - 55, i % 5 === 2 ? 'mid' : 'ink', 0, 0, k === 'S' ? (i % 2 ? 1 : -1) : 0); }
    } });
    // 14  a hill of him, and the two of you on it
    function ash(n, x) { return k === 'G' ? (x < -30 && n % 3 ? 'mid' : 'accent') : n % 11 ? 'accent' : 'mid'; }
    S(0.95 - z * 0.1, { cam: { x: 0, y: 24, z: 0.72 }, you: P(STAND, { y: 52, x: -40, lf: [9, 6], lb: [-10, 4] }), he: P(SPENT, { x: 40, y: 31, lf: [15, 6], lb: [-17, 7] }), back: function (D) { D.fill('accent'); }, under: function (D) { heap(D, ash, k); } });
    // 15  and from far away, late in the fight: what the hill is
    if (z > 0.6) S(1, { cam: { x: 0, y: 40, z: 1 }, you: P(STAND, { x: -26, y: 505, s: 0.3, lf: [9, 460], lb: [-10, 460] }), he: P(SPENT, { x: 22, y: 484, s: 0.3, lf: [15, 460], lb: [-17, 460] }), back: function (D) {
      var r, x, n = 0, y, e; D.fill('accent'); mask(D, 0, 4, 268, 0, 0, 'ink');
      for (r = 0; r < 11; r++) for (y = 122 - r * 22, e = y > 50 ? 84 : y > -70 ? 84 - (50 - y) * 0.2 : 60 - (-70 - y) * 1.15, x = -96 + (r % 2) * 9; x < 100; x += 18) { n++; if (M.abs(x) < e - 6) mask(D, x, y, 18, turn || 0, k === 'F' ? 0 : (n * 47 % 60) - 30, k === 'G' && x < -20 ? 'mid' : n % 17 ? 'accent' : 'mid'); }
    } });
    return shots;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
