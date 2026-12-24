// SHOW ME MY RIVAL - the seventh fight, place 3: THE THIEF (ART7.md). There is a place cut out for you.
//
// Things have been taken out of the world, and the holes are still there: paper-sharp, a plain white light in them and nothing behind.
// Each throws its own shape across the floor. One hole has the player's hood, cloak and sword. It is never seen to move; after each
// jump of k (six of them) it is nearer, in the stance the player took last, and more of the dark has been taken out.
//
// The eye stands 50 units above the floor: a thing whose foot is on row y has the parallax 1 + y / 50, and a point of the floor
// at that row the same. So one canvas and one sheared drawImage put a light exactly where it lies, for every camera.
//   THING  { p parallax, x its foot in the picture at camera 0, y row of its foot (standing things: worked out), w, h, at / to: the steps
//            it is there, go: how far it has got at each, d(g) draws it black on nothing, 0 0 = the foot in the middle, up is minus }
// o.k 0..1.  o.last 'S' 'G' 'F' or nothing: his stance.  o.held: the moon is gone, and that move was cut out in its place.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, min = M.min, max = M.max, floor = M.floor, PI = M.PI;
  var Z = R.Art.paint7, Q = R.Pal.R7, cl = Z.cl, smooth = Z.smooth, mix = Z.mix, rnd = Z.rnd, EYE = 50, A = null;
  var hex = R.Pal.hex, rgb = R.Pal.rgb;
  function foot(p) { return -EYE * (1 - p); }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = M.ceil(w); c.height = M.ceil(h); return c; }

  // ---------------------------------------------------------------------------------------------- the shapes of things
  function bar(g, w, q) { var i; g.lineWidth = w; g.beginPath(); g.moveTo(q[0], q[1]); for (i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.stroke(); }
  function form(g, q) { var i; g.beginPath(); g.moveTo(q[0], q[1]); for (i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); g.fill(); }
  function round(g, x, y, r, e) { g.beginPath(); g.ellipse(x, y, r, e || r, 0, 0, 7); g.fill(); }
  function cut(g, f) { g.save(); g.globalCompositeOperation = 'destination-out'; f(g); g.restore(); }      // paper that was left
  // a bare tree, twig by twig. up: how much of it is trunk
  var TIPS = [];
  function tree(H, spread, seed, up, bough) {
    return function (g) {
      TIPS = [];
      var n = 0;
      function limb(x, y, a, l, w, d) {
        var i, k = max(3, M.round(l / 3)), b = (rnd(n++, 1, seed) - 0.5) * 0.09, X, Y, s = l / k; g.lineCap = 'round';
        for (i = 0; i < k; i++) {
          a += b + (rnd(n, i, seed + 3) - 0.5) * 0.2 - (d > 1 ? (a + PI / 2) * 0.02 : 0); X = x + cos(a) * s; Y = y + sin(a) * s; g.lineWidth = max(0.5, mix(w, w * 0.62, (i + 0.5) / k)); g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); x = X; y = Y; if (d > 3 && (i === k - 1 || i & 1)) TIPS.push(x, y);
          if (d > 0 && d < 6 && i > 0 && rnd(n, i, seed + 9) > 0.5) { limb(x, y, a + (i & 1 ? 1 : -1) * (0.6 + rnd(n, i, seed + 5) * 0.5), l * (0.34 + 0.25 * rnd(n, i, seed + 6)), w * 0.4, d + 2); }
        }
        if (d >= 6 || l < 3) return;
        i = 0.32 + rnd(n, 7, seed) * 0.22; limb(x, y, a - i * spread, l * (0.7 + rnd(n, 8, seed) * 0.16), w * 0.62, d + 1); limb(x, y, a + (0.3 + rnd(n, 9, seed) * 0.26) * spread, l * (0.66 + rnd(n, 10, seed) * 0.18), w * 0.6, d + 1);
        if (d < 2) limb(x, y, a + (rnd(n, 11, seed) - 0.5) * 0.3, l * 0.74, w * 0.56, d + 1);
      }
      form(g, [-H * 0.05, 0, -H * 0.028, -H * 0.03, -H * 0.02, -H * 0.12, H * 0.02, -H * 0.12, H * 0.027, -H * 0.03, H * 0.055, 0]);
      limb(0, -H * 0.02, -PI / 2, H * (up || 0.27), H * 0.04, 0);
      if (bough) { g.lineCap = 'round'; bar(g, 2.4, [0, -30, -12, -40, -22, -43]); bar(g, 1.6, [-20, -43, -30, -45, -39, -50]); bar(g, 0.7, [-30, -45, -40, -44, -46, -46]); bar(g, 0.6, [-38, -49, -43, -56]); }
    };
  }
  function door(g) { g.fillRect(-11, -46, 22, 46); cut(g, function () { bar(g, 0.8, [-7, -42, 7, -42, 7, -25, -7, -25, -7, -42.4]); bar(g, 0.8, [-7, -20, 7, -20, 7, -4, -7, -4, -7, -20.4]); round(g, 8.8, -22, 1.1); }); }
  function swing(g) { bar(g, 0.55, [-21, -43, -21, -9]); bar(g, 0.55, [-31, -45.4, -31, -9]); g.fillRect(-33.5, -9.5, 15, 1.5); }
  function frame(g) { bar(g, 2.6, [-12.8, 0, -12.8, -48, 12.8, -48, 12.8, 0]); g.fillRect(-15.4, -51, 30.8, 1.6); }
  function chair(g) {                                                 // seen from a little to one side
    bar(g, 1.5, [-7, 0, -7.6, -34]); bar(g, 1.5, [4, 0, 3, -35]); bar(g, 2.6, [-8.2, -32.6, 3.7, -34]); bar(g, 1.2, [-7.4, -27, 3.4, -28]); bar(g, 1, [-4.6, -32, -4.4, -17]); bar(g, 1, [-0.9, -32, -0.8, -17]);
    form(g, [-8, -17, 3.6, -17.4, 9.6, -14.6, 9.6, -12.8, -2.8, -12.4, -8, -15]); bar(g, 1.4, [-2.2, 1.6, -2, -13]); bar(g, 1.4, [8.9, 1, 8.6, -13]); bar(g, 0.9, [-2, -5, 8.6, -5.4]);
  }
  function bell(g) {
    g.beginPath(); g.moveTo(-3, -31); g.bezierCurveTo(-10, -30, -10, -20, -11, -13); g.bezierCurveTo(-11.8, -7, -14.5, -5.4, -17, -3); g.lineTo(-16.6, -0.4); g.lineTo(16.6, -0.4); g.lineTo(17, -3); g.bezierCurveTo(14.5, -5.4, 11.8, -7, 11, -13); g.bezierCurveTo(10, -20, 10, -30, 3, -31); g.fill();
    g.lineWidth = 1.7; g.beginPath(); g.arc(0, -33.4, 2.7, 0, 7); g.stroke(); round(g, 0, 1.6, 3.4, 3); cut(g, function () { bar(g, 0.6, [-15, -4.4, 15, -4.4]); });
  }
  function bird(s) { return function (g) {                            // wings up, seen from the side
    g.save(); g.scale(s, s);
    form(g, [-15, 1, -8, -2.4, -2, -4, 4, -4.4, 8, -6, 10.6, -5.6, 13.4, -4, 10.6, -3.4, 8.6, -0.6, 3, 2.2, -3, 2.4, -8, 1.4, -15.4, 3.4]);
    form(g, [5, -3.8, 4.6, -11, 1.4, -17, -4, -22.6, -11.6, -27, -9.4, -22.8, -12.6, -23.6, -9.4, -19.4, -11.6, -19.4, -8, -15.8, -9.6, -15.2, -6, -11, -6.6, -10, -3, -3]);
    form(g, [6, -4, 9.4, -11.6, 9, -18, 13.4, -26, 6, -20.6, 2.6, -14, 1.6, -4]); g.restore();
  }; }
  function stairs(g) {                                                // a whole flight, out of nowhere, to nowhere
    var i, q = [], n = 13, a = 7, b = 6;
    for (i = 0; i < n; i++) q.push(i * a, -i * b, i * a, -(i + 1) * b); q.push(n * a, -n * b, n * a, -n * b + 4); for (i = n - 1; i >= 0; i--) q.push(i * a + 4, -i * b + 3.4 - (i ? 0 : 3.4)); g.save(); g.scale(-1, 1); g.translate(-n * a / 2, 0); form(g, q); g.restore();
  }
  function rail(g) {
    var i, n = 13, a = 7, b = 6; g.scale(-1, 1); g.translate(-n * a / 2, 0);
    for (i = 0; i < n; i++) bar(g, 0.7, [i * a + 3.5, -(i + 1) * b, i * a + 3.5, -(i + 1) * b - 14]); bar(g, 1.5, [2, -b - 13.3, n * a - 2, -n * b - 14.8]); bar(g, 2, [1.6, 0, 1.6, -b - 16]); round(g, 1.6, -b - 17, 1.7); bar(g, 2, [n * a - 2, -n * b, n * a - 2, -n * b - 17]); round(g, n * a - 2, -n * b - 18, 1.7);
  }
  function lamp(g) {
    form(g, [-4, 0, -3.4, -2, -1.8, -3, -1.4, -10, 1.4, -10, 1.8, -3, 3.4, -2, 4, 0]); bar(g, 1.5, [0, -9, 0, -72]); bar(g, 0.8, [-5, -66, 5, -66]); round(g, 0, -60, 1.5); form(g, [-2, -72, 2, -72, 4.4, -84, -4.4, -84]); form(g, [-5.4, -84.8, 5.4, -84.8, 1.4, -90, -1.4, -90]); round(g, 0, -91, 1.2);
    cut(g, function () { bar(g, 0.6, [0, -73, 0, -84]); });
  }
  function wheel(g, x) { var i; g.lineWidth = 1.1; g.beginPath(); g.arc(x, -10.4, 9.8, 0, 7); g.stroke(); for (i = 0; i < 8; i++) bar(g, 0.5, [x, -10.4, x + cos(i * PI / 4 + 0.2) * 9.6, -10.4 + sin(i * PI / 4 + 0.2) * 9.6]); round(g, x, -10.4, 1.4); }
  function bicycle(g) {
    wheel(g, -15.5); wheel(g, 15.5); g.lineJoin = 'round'; bar(g, 1.2, [-15.5, -10.4, -2, -10, -7, -25, -15.5, -10.4]); bar(g, 1.2, [-2, -10, 9.6, -24, -6.6, -23.6]); bar(g, 1.2, [15.5, -10.4, 9, -29, 11.4, -30.6, 14.4, -29.4]); bar(g, 1.1, [-7, -25, -8, -28.6]); form(g, [-13, -30, -4, -29.4, -4, -28.4, -10, -27.6, -13, -28.4]); round(g, -2, -10, 2.4); bar(g, 0.9, [-2, -10, 0.4, -4.6, 2.4, -4.6]);
  }
  function house(g) {
    form(g, [-24, 0, -24, -27, -29, -26, 0, -50, 29, -26, 24, -27, 24, 0]); g.fillRect(12, -52, 5.4, 16); cut(g, function () { bar(g, 0.8, [-24, -26, 24, -26]); bar(g, 0.8, [-4.5, 0, -4.5, -15, 4.5, -15, 4.5, 0]); round(g, 2.6, -7, 0.7); [-15, 15].forEach(function (x) { g.lineWidth = 0.8; g.strokeRect(x - 4.5, -18, 9, 10); bar(g, 0.6, [x, -18, x, -8]); bar(g, 0.6, [x - 4.5, -13, x + 4.5, -13]); }); g.lineWidth = 0.8; g.beginPath(); g.arc(0, -35, 3.6, 0, 7); g.stroke(); });
  }
  function cat(g) {                                                   // it sits, with its back to us
    g.beginPath(); g.moveTo(-7, 0); g.bezierCurveTo(-10, -9, -5, -14, -3.6, -17); g.lineTo(3.6, -17); g.bezierCurveTo(5, -14, 10, -9, 7, 0); g.fill(); round(g, 0, -19.6, 4.6, 4.1); form(g, [-4.5, -20, -4.4, -26, -1, -23]); form(g, [4.5, -20, 4.4, -26, 1, -23]); g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(5, -1); g.bezierCurveTo(13, 1, 15, -3, 12.6, -6.4); g.stroke();
  }
  function stars(g) { for (var i = 0, x, y; i < 64; i++) { x = rnd(i, 1, 51) * 204 - 102; y = -4 - 92 * rnd(i, 2, 51); if (abs(x - 47) > 22 || y > -36) round(g, x, y, [0.45, 0.6, 0.6, 0.9, 1.3][i % 5]); } }
  function moon(g) { round(g, 0, 0, 13.5); }
  var SIGN = {                                                        // the same places in the sky, for a move he holds
    S: function (g) { g.save(); g.rotate(0.6); form(g, [-1.9, 7, -1.9, -17, 0, -21, 1.9, -17, 1.9, 7]); bar(g, 2, [-6.5, 7.6, 6.5, 7.6]); bar(g, 2, [0, 8, 0, 15]); round(g, 0, 16, 2); g.restore(); },
    G: function (g) { g.beginPath(); g.moveTo(-12, -14); g.lineTo(12, -14); g.lineTo(12, -2); g.bezierCurveTo(12, 7, 5, 12, 0, 16); g.bezierCurveTo(-5, 12, -12, 7, -12, -2); g.fill(); cut(g, function () { bar(g, 0.9, [0, -14, 0, 16]); }); },
    F: function (g) { round(g, 0, 0, 14.5); cut(g, function () { round(g, 7, -1.5, 12); }); }
  };

  // real: what is still there, painted: [ramp, drawing].  leaf: how many leaves still hang where the twigs were
  var THING = [
    { id: 'stars', p: 0.06, x: 90, y: -62, w: 210, h: 100, at: 4, d: stars, t: 1 },
    { id: 'moon', p: 0.12, x: 143, y: -122, w: 32, h: 40, dy: 18, d: moon, t: 4 },
    { id: 'bird', p: 0.2, x: 98, y: -112, w: 34, h: 36, dy: 5, d: bird(0.8), t: 1, go: [0, 1, 2, 3, 4, 5] },
    { id: 'tree', p: 0.36, x: 48, w: 124, h: 112, d: tree(100, 1.2, 5, 0, 1), t: 2, reach: 30, i: 1, leaf: 120, real: swing },
    { id: 'tree2', p: 0.24, x: 194, w: 170, h: 124, at: 2, d: tree(108, 1.1, 17, 0.44), t: 1, reach: 8, i: 0.7, leaf: 70 },
    { id: 'tree3', p: 0.3, x: 264, w: 170, h: 130, at: 4, d: tree(112, 1.25, 29, 0.4), t: 1, reach: 8, i: 0.7, leaf: 70 },
    { id: 'tree4', p: 0.3, x: -84, w: 180, h: 124, at: 4, d: tree(106, 1.15, 41, 0.4), t: 1, reach: 8, i: 0.7, leaf: 70 },
    { id: 'house', p: 0.4, x: 214, w: 62, h: 56, at: 3, d: house, t: 2, reach: 6, i: 0.8 },
    { id: 'stairs', p: 0.48, x: -50, w: 100, h: 104, d: stairs, t: 3, reach: 26, i: 1, real: rail },
    { id: 'bell', p: 0.5, x: 236, y: -86, w: 40, h: 46, dy: 6, d: bell, t: 3, i: 0.6, reach: 8 },
    { id: 'cat', p: 0.6, x: 94, w: 34, h: 28, at: 3, d: cat, t: 2, reach: 24, i: 0.8 },
    { id: 'lamp', p: 0.62, x: 154, w: 14, h: 96, at: 1, d: lamp, t: 3, reach: 26, i: 0.9 },
    { id: 'door', p: 0.66, x: 178, w: 32, h: 54, d: door, t: 3, reach: 34, i: 1, real: frame },
    { id: 'bicycle', p: 0.7, x: -72, w: 56, h: 34, at: 1, d: bicycle, t: 2, reach: 26, i: 0.9 },
    { id: 'chair', p: 0.76, x: 262, w: 24, h: 40, d: chair, t: 3, reach: 28, i: 0.9 }
  ];

  // ---------------------------------------------------------------------------------------------- cutting
  // a drawing -> a mask of fine pixels with a hard edge
  function mask(w, h, dy, d) {
    var c = canvas(w * 2, h * 2), g = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height, o = new Uint8Array(W * H), q, i;
    g.scale(2, 2); g.translate(w / 2, h - dy); g.fillStyle = g.strokeStyle = '#000'; d(g); q = g.getImageData(0, 0, W, H).data;
    for (i = 0; i < o.length; i++) o[i] = q[i * 4 + 3] > 105 ? 1 : 0; return { d: o, w: W, h: H, ox: -w / 2, oy: dy - h };
  }
  // the hole as it is seen from the left (-1), from ahead (0), from the right (1): the cut edge has the thickness of paper
  function hole(m, t, side, eye, ramp) {
    var edge = min(3, t);
    var c = canvas(m.w, m.h), g = c.getContext('2d'), id = g.createImageData(m.w, m.h), d = id.data, x, y, i, k, n, v, up, W = m.w, D = m.d, a, b;
    function S(x, y) { return x >= 0 && y >= 0 && x < W && y < m.h ? D[y * W + x] : 0; }
    for (y = 0, i = 0; y < m.h; y++) for (x = 0; x < W; x++, i += 4) {
      if (!S(x, y)) {                                                 // the sheet it was cut from: it hides what is cut out further away
        for (k = 1, a = 0; k <= edge && !a; k++) a = S(x - k, y) + S(x + k, y) + S(x, y - k) + S(x, y + k); if (a) { n = rgb[Q.wood[0]]; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255; } continue;
      }
      v = ramp[4]; up = m.oy + y / 2 < eye ? -1 : 1;
      if (S(x - 1, y) + S(x + 1, y) + S(x, y - 1) + S(x, y + 1) > 2 || S(x, y - up) && S(x, y - up * 2)) {
        for (k = 1; k <= t; k++) { a = side && !S(x + side * k, y); b = k <= (t + 1) >> 1 && !S(x, y + up * k); if ((a || b) && S(x - side * 2, y - (b ? up * 2 : 0))) { v = k === 1 ? ramp[1] : k === t ? ramp[3] : ramp[2]; break; } }
      }
      n = rgb[v]; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255;
    }
    g.putImageData(id, 0, 0); return c;
  }
  var PAPER = [0, Q.wood[1], Q.wood[3], Q.wood[5], Q.bone[5]];
  // its light on the floor. q: the mask, p: parallax of the hole, lift: how far its foot hangs over the floor (in the hole's units), y1: the row where the top of it falls
  function shed(m, p, lift, y1) {
    var y0 = foot(p), z0 = 1 / p, z1 = 1 / (1 + y1 / EYE), H = m.h / 2 + lift, wide = m.w / 4 + 3, y, x, i, z, t, pr, w = 0, k, a, v, l, id, d, g, sx, sy, n = 0, e, j, dt;
    y0 = M.round(y0 * 2) / 2; for (y = y0; y <= y1; y += 0.5) w = max(w, wide / p * (1 + y / EYE) * mix(1, 0.62, (z0 - EYE / (EYE + y)) / (z0 - z1)));
    w = M.ceil(w); l = canvas(w * 4, (y1 - y0) * 2); g = l.getContext('2d'); id = g.createImageData(l.width, l.height); d = id.data;
    for (k = 0, i = 0; k < l.height; k++) {
      y = y0 + (k + 0.5) / 2; pr = 1 + y / EYE; z = 1 / pr; t = (z0 - z) / (z0 - z1); e = mix(1, 0.62, t); dt = 0.5 / EYE * z * z / (z0 - z1) / 4;
      for (x = 0; x < l.width; x++, i += 4) {
        v = (x / 2 - w + 0.25) / pr * p / e; sx = floor((v - m.ox) * 2); if (sx < 0 || sx >= m.w) continue;
        for (a = 0, j = 0; j < 4; j++) { sy = floor((-(t - (j - 1.5) * dt) * H + lift - m.oy) * 2); if (sy >= 0 && sy < m.h) a += m.d[sy * m.w + sx]; } if (!a) continue; v = 1 - t; a *= (0.14 + 0.86 * v * v) / 4; n = rgb[Q.bone[4]]; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = a * 255;
      }
    }
    g.putImageData(id, 0, 0); return { cv: l, x: -w, y: y0, w: w * 2, h: l.height / 2 };
  }

  // the player, cut out: his own body (body7_ash.js) in the four ways he stands, at the six sizes he has come to
  var NEAR = [0.32, 0.4, 0.5, 0.62, 0.78, 0.96], POSE = { '': ['idle', 0], S: ['tell_S', 3], G: ['tell_G', 3], F: ['tell_F', 3] };
  function body(s) { var q = POSE[s], f = R.Art.frameImg('ash7', q[0], q[1]); return { d: f.d, w: f.w, h: f.h, ox: f.ox / 2, oy: f.oy / 2 }; }
  function shrink(f, s) {
    var x0 = floor(f.ox * s * 2) - 1, y0 = floor(f.oy * s * 2) - 1, w = M.ceil(f.w * s) + 3, h = M.ceil(f.h * s) + 3, o = new Uint8Array(w * h), x, y, a, b, n, t, X, Y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { n = 0; for (b = 0; b < 3; b++) for (a = 0; a < 3; a++) { X = floor((x0 + x + (a + 0.5) / 3) / s - f.ox * 2); Y = floor((y0 + y + (b + 0.5) / 3) / s - f.oy * 2); if (X >= 0 && Y >= 0 && X < f.w && Y < f.h && f.d[Y * f.w + X]) n++; } if (n > 3) o[y * w + x] = 1; }
    return { d: o, w: w, h: h, ox: x0 / 2, oy: y0 / 2 };
  }

  // ---------------------------------------------------------------------------------------------- the dark
  function lut(r, m) {                                                // a ramp with m steps between its colours
    var n = (r.length - 1) * m, o = [], i, k, f, a, b; for (i = 0; i <= n; i++) { k = min(r.length - 2, floor(i / m)); f = i / m - k; a = rgb[r[k]]; b = rgb[r[k + 1]]; o.push([mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)]); } return o;
  }
  function velvet(x0, x1) {                                           // heavy cloth, very high, almost not there
    var c = A.dark || (A.dark = canvas(440, 260)), g = c.getContext('2d'), w = x1 - x0, id = g.createImageData(w, 260), d = id.data, r = lut([Q.wood[0], Q.bronze[0], Q.gold[0], Q.wood[1]], 3), x, y, i, u, v, n;
    for (y = 0, i = 0; y < 260; y++) for (x = x0; x < x1; x++, i += 4) {
      u = x + sin(y * 0.008 + x * 0.02) * 6; v = 0.5 + 0.5 * sin(u * 0.16 + 1.6 * sin(u * 0.037)); v = v * v * (0.5 + 0.5 * sin(u * 0.041 + 1)); n = v * 0.62 * smooth(-60, 150, y) * smooth(300, 190, y); n = r[M.round(n * (r.length - 1))]; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255;
    }
    g.putImageData(id, x0, 0);
  }
  function boards(y0, y1) {                                           // polished, wide, laid towards us
    var F = A.floor || (A.floor = canvas(1080, 196)), g = F.getContext('2d'), id = g.createImageData(1080, y1 - y0), d = id.data, r = lut([Q.wood[0], Q.bronze[0], Q.gold[0], Q.wood[1], Q.wood[2]], 2), x, y, i = 0, p, z, u, b, e, n, v, Y;
    for (y = y0; y < y1; y++) for (x = 0; x < 1080; x++, i += 4) {
      Y = (y - 100) / 2 + 0.25; p = max(0.01, 1 + Y / EYE); z = EYE / p; u = (x / 2 - 180 - 90) / p; b = floor(u / 26); e = u - b * 26; n = rnd(b, floor(z / 90 + rnd(b, 2, 3)), 11);
      v = 0.14 + n * 0.09 + 0.1 * smooth(0.1, 1, p) + (Z.vn(u * 0.35, z * 0.02 + b * 9, 8) - 0.5) * 0.1; if (p > 0.4 && (e < 0.55 / p || abs((z / 90 + rnd(b, 2, 3)) % 1) < 0.006 / p)) v = 0.02; else if (p > 0.7 && e < 1.1 / p) v += 0.13;
      n = r[M.round(cl(v * smooth(0, 0.3, p)) * 8)]; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255;
    }
    g.putImageData(id, 0, y0);
  }
  function post() {                                                   // the barrier they put in front of things that are not to be touched: near, dark, out of focus
    var l = Z.lay(1.5, 0, 34, -8, 160), k = Q.wood, x, y;
    for (x = 0; x < 300; x += 0.5) { y = 17 + 30 * (1 - M.pow(x / 150 - 1, 2)); Z.disc(l, x, y, 3.6, Q.cloth[0]); Z.box(l, x, y - 3, 1, 3, Q.cloth[1]); }
    Z.box(l, -4, 12, 9, 60, k[1]); Z.box(l, -2, 12, 2, 60, Q.bronze[3]); Z.disc(l, 0, 9, 7, function (X, Y, u, v) { return u + v < -0.6 ? Q.bronze[4] : u + v < 0 ? Q.bronze[2] : k[1]; }); return Z.done(l, 2);
  }

  // ---------------------------------------------------------------------------------------------- build
  var STEPS = [function () { A = { fr: 0, seen: 0, step: -1, last: '', X: 90, dir: 1, h: {}, me: {}, st: null, dark: null, floor: null, near: null }; velvet(0, 220); }, function () { velvet(220, 440); }, function () { A.near = post(); }];
  var MOON = THING[1];
  [0, 50, 80, 105, 130, 155, 196].forEach(function (y, i, q) { if (i) STEPS.push(function () { boards(q[i - 1], y); }); });
  THING.sort(function (a, b) { return a.p - b.p; });
  function addThing(q) {
    var m; if (q.y === undefined) q.y = foot(q.p);
    STEPS.push(function () { m = mask(q.w, q.h, q.dy || 0, q.d); q.m = m; if (q.leaf) q.lv = leaves(q, TIPS); if (q.real) q.rs = rest(q); q.cv = [hole(m, q.t, -1, -EYE - q.y, PAPER), hole(m, q.t, 0, -EYE - q.y, PAPER), hole(m, q.t, 1, -EYE - q.y, PAPER)]; });
    if (q.reach) STEPS.push(function () { q.s = shed(m, q.p, max(0, foot(q.p) - q.y), q.reach); q.m = null; });
  }
  // what was not taken: rough brown shapes, lit from the hole beside them
  function rest(q) {
    var c = canvas(q.w * 2, q.h * 2), g = c.getContext('2d'), m = mask(q.w, q.h, 0, q.real), id = g.createImageData(m.w, m.h), d = id.data, x, y, i = 0, n; 
    for (y = 0; y < m.h; y++) for (x = 0; x < m.w; x++, i += 4) { if (!m.d[y * m.w + x]) continue; n = rgb[!m.d[y * m.w + x + 1] ? Q.wood[1] : !m.d[y * m.w + x - 1] || !y || !m.d[(y - 1) * m.w + x] ? Q.wood[4] : Q.wood[3]]; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255; }
    g.putImageData(id, 0, 0); return c;
  }
  var LEAF = [Q.gold[2], Q.gold[1], Q.bronze[2], Q.gold[2], Q.ember[1], Q.bronze[3]];
  function leaves(q, tips) {
    var c = canvas(q.w * 2, q.h * 2), g = c.getContext('2d'), i, k, n = tips.length / 2, x, y; g.translate(q.w, q.h * 2 - (q.dy || 0) * 2);
    for (i = 0; i < q.leaf; i++) {                                    // each hangs by its stalk, exactly where it was
      k = floor(rnd(i, 1, 77) * n) * 2; x = floor(tips[k] * 2); y = floor(tips[k + 1] * 2); k = LEAF[floor(rnd(i, 2, 77) * LEAF.length)]; g.fillStyle = hex[k];
      if (i % 3 === 0) { g.fillRect(x - 1, y + 1, 4, 2); g.fillRect(x, y, 2, 4); } else if (i % 3 === 1) { g.fillRect(x, y, 2, 3); g.fillRect(x - 1, y + 1, 3, 1); } else { g.fillRect(x, y, 3, 2); g.fillRect(x + 1, y + 2, 2, 1); }
      g.fillStyle = hex[Q.wood[1]]; g.fillRect(x + 1, y + 2, 1, 2);
    }
    return c;
  }
  THING.forEach(addThing);
  ['S', 'G', 'F'].forEach(function (s) { STEPS.push(function () { var r = { S: Q.cloth, G: Q.steel, F: Q.violet }[s], m = mask(48, 48, 24, SIGN[s]); A.h[s] = { m: m, cv: hole(m, 2, 0, 60, [0, r[1], r[2], r[3], r[s === 'S' ? 5 : 4]]) }; }); });
  ['', 'S', 'G', 'F'].forEach(function (s) {
    var f; STEPS.push(function () { f = body(s); A.me[s] = []; });
    NEAR.forEach(function (p, i) { STEPS.push(function () { var m = shrink(f, p); A.me[s][i] = { m: m, cv: [hole(m, [1, 1, 1, 2, 3, 3][i], -1, -99, PAPER), hole(m, [1, 1, 1, 2, 3, 3][i], 1, -99, PAPER)], s: shed(m, p, 0, [2, 6, 12, 18, 26, 34][i]) }; }); });
  });
  function build() { for (var i = 0; i < STEPS.length; i++) STEPS[i](); }

  // ---------------------------------------------------------------------------------------------- draw
  function light(g, s, X, p, cx, fy, a, dir) {                        // one light, sheared to where the eye is
    var w = (X - 90) / p - cx; g.save(); g.globalAlpha = a; g.transform(dir || 1, 0, w / EYE, 1, 90 + w, fy); g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.restore();
  }
  function put(g, cv, m, x, y) { g.drawImage(cv, Z.half(x + m.ox), Z.half(y + m.oy), m.w / 2, m.h / 2); }
  function there(q, n) { return n >= (q.at || 0) && n <= (q.to === undefined ? 9 : q.to); }
  // where it stands now: first between the two, then at his back. Only ever called when it may change
  function stand(n, cx, l) {
    var s = A.st, px = s ? s.p.x - cx : 40, rx = s ? s.r.x - cx : 130, d = rx < px ? -1 : 1, p = NEAR[n], x;
    x = n < 3 ? mix((px + rx) / 2, px + d * 32, n / 2) : px - d * 30; A.step = n; A.last = l; A.dir = d; A.X = x + cx * p;
  }
  function held(g, cx, fy, s) { var h = A.h[s]; if (h) put(g, h.cv, h.m, MOON.x - cx * MOON.p, fy + MOON.y); }
  function back(g, t, cx, fy, o) {
    var n = min(5, floor(cl(o.k || 0) * 6 + 0.001)), l = POSE[o.last] ? o.last : '', i, q, x, p, side;
    if (n !== A.step || l !== A.last) stand(n, cx, l); x = A.X - cx * NEAR[n]; if (x < -30 || x > 210 || A.fr - A.seen > 1) stand(n, cx, l); A.seen = A.fr;      // out of the picture, or behind the drawing of a blow: nobody saw it go
    g.imageSmoothingEnabled = false;
    g.drawImage(A.dark, Z.half(-20 - cx * 0.06), fy - EYE - 128, 220, 130);
    g.save(); g.transform(1, 0, -cx / EYE, 1, -cx, fy); g.drawImage(A.floor, -180, -EYE, 540, 98); g.restore();
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < THING.length; i++) { q = THING[i]; if (q.s && there(q, n)) light(g, q.s, q.x, q.p, cx, fy, 0.68 * q.i, 1); }
    q = A.me[l][n]; light(g, q.s, A.X, NEAR[n], cx, fy, 0.75, A.dir); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    for (i = 0; i < THING.length; i++) {
      q = THING[i]; if (q.id === 'house') held(g, cx, fy, o.held); if (!there(q, n)) continue; p = q.p; x = q.x - cx * p + (q.go ? q.go[n] : 0);
      if (q.id === 'moon' && A.h[o.held]) continue;
      if (x + q.w / 2 < 0 || x - q.w / 2 > 180) continue;
      if (q.id === 'bell') { g.fillStyle = hex[Q.wood[2]]; g.fillRect(Z.half(x) - 0.5, 0, 1, fy + q.y - 35); }
      side = x < 60 ? 0 : x > 120 ? 2 : 1; put(g, q.cv[side], q.m2, x, fy + q.y); if (q.lv) put(g, q.lv, q.m2, x, fy + q.y); if (q.rs) put(g, q.rs, q.m2, x, fy + q.y);
    }
    q = A.me[l][n]; x = A.X - cx * NEAR[n]; g.save(); g.translate(Z.half(x), Z.half(fy + foot(NEAR[n]))); g.scale(A.dir, 1); g.drawImage(q.cv[x * A.dir < 90 * A.dir ? 0 : 1], q.m.ox, q.m.oy, q.m.w / 2, q.m.h / 2); g.restore();
  }
  function front(g, t, cx, fy, o) {
    var i, x, y, f; g.imageSmoothingEnabled = true;
    for (i = -2; i < 4; i++) { x = i * 152 + 14 - cx * 1.5; if (x > -170 && x < 190) g.drawImage(A.near.cv, x - 8, fy + 5, 168, 34); }
    g.imageSmoothingEnabled = false; g.fillStyle = hex[Q.wood[4]];
    for (i = 0; i < 26; i++) { f = (i * 0.618 + t * (0.006 + (i % 4) * 0.002)) % 1; x = ((i * 53.7 - cx * (0.4 + (i % 5) * 0.12) + sin(t * 0.3 + i) * 3) % 200 + 200) % 200 - 10; y = fy - 150 + f * 96; g.globalAlpha = 0.6 * sin(f * PI); g.fillRect(Z.half(x), Z.half(y), 0.5, 0.5); }
    g.globalAlpha = 1;
  }
  THING.forEach(function (q) { q.ox = -q.w / 2; q.oy = (q.dy || 0) - q.h; var w = q.w, h = q.h; q.m2 = { ox: q.ox, oy: q.oy, w: w * 2, h: h * 2 }; });
  R.Art.PLACE7[3] = { build: build, steps: STEPS, back: back, front: front };

  // ---------------------------------------------------------------------------------------------- light
  var WHITE = [1, 0.93, 0.82];
  R.Art.LOOK7[3] = function (q, t, cx, fy, o, st) {
    var L = R.Lens7.light, f = o.flash || 0; if (A && st) { A.st = st; A.fr++; }
    q.amb = [1.05 + f * 0.3, 1.03 + f * 0.3, 1.02 + f * 0.3]; q.body = [0.72, 0.69, 0.68]; q.sky = [0.45, 0.4, 0.34];
    L(50 - cx * 0.36, fy - 84, 110, 0.4, WHITE, true); L(143 - cx * 0.12, fy - 124, 110, 0.35, WHITE, true);
    q.knee = 0.9; q.bloom = 0.22; q.wide = 0.3; q.fog = 0;
    q.lift = [0.012, 0.008, 0.006]; q.sat = 1; q.con = 1.08; q.vig = 0.5; q.grain = 0.014;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
