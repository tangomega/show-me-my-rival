// SHOW ME MY RIVAL - the seventh fight, place 3: THE THIEF (ART7.md). There is a place cut out for you.
//
// A bare wood at dusk, a floor of boards laid in it. Things have been taken out of this world and the holes are still there:
// paper-sharp, a plain white in them and nothing behind. The white falls out of them, down through the air and long across the
// boards, in exactly their shape. A flight of stairs as big as a house (its banister still stands), a cup (its saucer is still
// there), one half of a chair. And one hole has the player's hood, cloak and sword. It is never seen to move; after each jump of k
// (six of them) it is nearer, in the stance the player took last, and more of the wood has been taken out.
//
// The eye stands 50 units above the floor: a thing whose foot is on row y has the parallax 1 + y / 50, and a point of the floor
// at that row the same. So one canvas and one sheared drawImage put a light exactly where it lies, for every camera.
//   THING  { p parallax, x its foot in the picture at camera 0, y row of its foot (standing things: worked out), w, h, at / to: the steps
//            it is there, d(g) draws it black on nothing, 0 0 = the foot in the middle, up is minus, real(g): what was left of it }
// Once, at the third jump, something goes by behind the world, very slowly. It is seen only where there is a hole.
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
  // a tree of the wood: a mast that goes up out of the picture, dead boughs, high
  function trunk(seed, w, lean, bare) {
    return function (g) {
      var i, n = 0, x = 0, y = 2, a, L = [], q; g.lineCap = 'round'; form(g, [-w * 0.95, 2, -w * 0.55, -4, -w * 0.45, -16, w * 0.45, -16, w * 0.55, -4, w * 0.95, 2]);
      for (i = 0; i < 24; i++) { a = x + lean * 0.33 + (rnd(i, 1, seed) - 0.5) * 1.1; bar(g, w * (1 - i * 0.026), [x, y, a, y - 7.4]); x = a; y -= 7.4; L.push(x, y); }
      function bough(x, y, a, l, w, d) {
        var k = max(2, M.round(l / 4)), i, X, Y; for (i = 0; i < k; i++) { a += (rnd(n++, 2, seed) - 0.5) * 0.36 + (a < -PI / 2 ? 0.05 : -0.05); X = x + cos(a) * l / k; Y = y + sin(a) * l / k; bar(g, max(0.6, w * (1 - i / k * 0.5)), [x, y, X, Y]); x = X; y = Y; if (d < 2 && i && rnd(n, 3, seed) > 0.4) bough(x, y, a + (n & 1 ? 1 : -1) * (0.5 + rnd(n, 4, seed) * 0.4), l * 0.45, w * 0.5, d + 1); }
      }
      for (i = 9; i < 22; i++) if (rnd(i, 5, seed) > 0.35 && !(bare && i > 9)) { q = i & 1 ? 1 : -1; bough(L[i * 2], L[i * 2 + 1], -PI / 2 + q * (0.75 + rnd(i, 6, seed) * 0.45), 10 + rnd(i, 7, seed) * 16, w * 0.32, 0); }
    };
  }
  function chair(g) {                                                 // seen from a little to one side
    g.scale(1.22, 1.22);
    bar(g, 1.7, [-7, 0, -7.6, -34]); bar(g, 1.7, [4, 0, 3, -35]); bar(g, 3, [-8.4, -32.6, 3.9, -34]); bar(g, 1.3, [-7.4, -27, 3.4, -28]); bar(g, 1.1, [-4.6, -32, -4.4, -17]); bar(g, 1.1, [-0.9, -32, -0.8, -17]);
    form(g, [-8, -17, 3.6, -17.4, 9.6, -14.6, 9.6, -12.4, -2.8, -12, -8, -14.6]); bar(g, 1.6, [-2.2, 1.6, -2, -13]); bar(g, 1.6, [8.9, 1, 8.6, -13]); bar(g, 1, [-2, -5, 8.6, -5.4]);
  }
  function side(a) { return function (g) { g.beginPath(); if (a) { g.moveTo(-40, -60); g.lineTo(3.4, -60); g.lineTo(-1.6, 9); g.lineTo(-40, 9); } else { g.moveTo(40, -60); g.lineTo(3.4, -60); g.lineTo(-1.6, 9); g.lineTo(40, 9); } g.clip(); chair(g); }; }
  function cup(g) { form(g, [-5, -7.6, 5, -7.6, 4.3, -2.6, 2.6, -0.6, -2.6, -0.6, -4.3, -2.6]); g.lineWidth = 1; g.beginPath(); g.arc(5.4, -5, 2, -1.7, 1.9); g.stroke(); }
  function saucer(g) { round(g, 0, 0.2, 8.6, 1.9); }
  var SA = 13.4, SB = 12, SN = 15;                                    // stairs as big as a house
  function stairs(g) {
    var i, q = []; g.translate(-SN * SA / 2, 0);
    for (i = 0; i < SN; i++) q.push(i * SA - (i ? 1.6 : 0), -i * SB - (i ? 9.8 : 0), i * SA - 2.4, -(i + 1) * SB + 2.4, i * SA - 2.4, -(i + 1) * SB); q.push(SN * SA, -SN * SB, SN * SA, -SN * SB + 8); q.push(9, 0); form(g, q);
  }
  function rail(g) {
    var i, X, Y; g.translate(-SN * SA / 2, 0);
    for (i = 0; i < SN; i++) { X = i * SA + 5; Y = -(i + 1) * SB; if (i) { bar(g, 1.2, [X - 3, Y, X - 3, Y - 24]); bar(g, 1.2, [X + 3.4, Y, X + 3.4, Y - 30]); } } bar(g, 2.6, [2, -SB - 24, SN * SA, -SN * SB - 37]); bar(g, 3.6, [2.4, -SB, 2.4, -SB - 30]); round(g, 2.4, -SB - 32, 3.1);
  }
  function moon(r) { return function (g) { round(g, 0, 0, r); }; }
  var SIGN = {                                                        // the same places in the sky, for a move he holds
    S: function (g) { g.save(); g.rotate(0.6); form(g, [-1.9, 7, -1.9, -17, 0, -21, 1.9, -17, 1.9, 7]); bar(g, 2, [-6.5, 7.6, 6.5, 7.6]); bar(g, 2, [0, 8, 0, 15]); round(g, 0, 16, 2); g.restore(); },
    G: function (g) { g.beginPath(); g.moveTo(-12, -14); g.lineTo(12, -14); g.lineTo(12, -2); g.bezierCurveTo(12, 7, 5, 12, 0, 16); g.bezierCurveTo(-5, 12, -12, 7, -12, -2); g.fill(); cut(g, function () { bar(g, 0.9, [0, -14, 0, 16]); }); },
    F: function (g) { round(g, 0, 0, 14.5); cut(g, function () { round(g, 7, -1.5, 12); }); }
  };


  var WOOD = [[-52, 6.5, 0.3], [-22, 4, -0.5], [16, 5.4, 0.4], [40, 3.4, -0.2], [77, 4.6, 0.2], [112, 3.6, -0.5], [126, 6.2, -0.5], [168, 4.6, 0.5], [197, 7, -0.3], [226, 4, 0.2], [252, 5.6, -0.2]];
  var GONE = { 7: 1, 1: 2, 9: 2, 2: 3, 5: 3, 8: 4, 0: 4, 10: 4, 3: 5 };          // tree -> the step from which it is a hole
  var THING = [
    { id: 'moon', p: 0.12, x: 143, y: -120, w: 32, h: 32, dy: 16, to: 3, d: moon(13.5), t: 2, fall: 96, pass: true },
    { id: 'moon', p: 0.12, x: 143, y: -120, w: 48, h: 48, dy: 24, at: 4, to: 4, d: moon(21.5), t: 3, fall: 90, pass: true },       // somebody went on cutting
    { id: 'moon', p: 0.12, x: 143, y: -120, w: 74, h: 74, dy: 37, at: 5, d: moon(34.5), t: 4, fall: 84, pass: true },
    { id: 'stairs', p: 0.42, x: 26, w: SN * SA + 4, h: SN * SB + 3, d: stairs, t: 4, reach: 40, i: 1, real: rail, rh: 40, fall: 92, pass: true },
    { id: 'half', p: 0.66, x: 16, w: 30, h: 50, dy: 4, to: 2, d: side(1), t: 1, reach: 30, i: 0.9, real: side(0) },
    { id: 'cup', p: 1.2, x: 92, w: 20, h: 12, dy: 3, d: cup, t: 3, reach: 26, i: 0.9, real: saucer }
  ];
  WOOD.forEach(function (w, i) { THING.push({ id: 'tree', p: 0.24, x: w[0], w: 62, h: 146, dy: 2, at: GONE[i] || 9, d: trunk(i * 13 + 3, w[1], w[2], i === 5 || i === 6), t: 1, reach: 12, i: 0.75, up: 1 }); });

  // ---------------------------------------------------------------------------------------------- cutting
  // a drawing -> a mask of fine pixels with a hard edge
  function mask(w, h, dy, d) {
    var c = canvas(w * 2, h * 2), g = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height, o = new Uint8Array(W * H), q, i, n;
    g.scale(2, 2); g.translate(w / 2, h - dy); g.fillStyle = g.strokeStyle = '#000'; d(g); q = g.getImageData(0, 0, W, H).data;
    for (i = 0, n = o.length; i < n; i++) o[i] = q[i * 4 + 3] > 105 ? 1 : 0; return { d: o, w: W, h: H, ox: -w / 2, oy: dy - h };
  }
  // the hole as it is seen from the left (-1), from ahead (0), from the right (1): the world it was cut from has a thickness.
  // y0: its foot over the floor line. Behind the fighters the white is less; low: how much is left of it on the ground
  function hole(m, t, side, y0, low) {
    var c = canvas(m.w, m.h), g = c.getContext('2d'), id = g.createImageData(m.w, m.h), d = id.data, x, y, i, k, n, v, up, W = m.w, H = m.h, D = m.d, a, b, j, R0 = A.white, w, e = min(2, t), last = R0.length - 1;
    function S(x, y) { return x >= 0 && y >= 0 && x < W && y < H ? D[y * W + x] : 0; }
    for (y = 0, i = 0, j = 0; y < H; y++) {
      v = y0 + m.oy + y / 2; up = v < -EYE ? -1 : 1; w = R0[M.round(last * mix(low, 1, smooth(-24, -92, v)))];
      for (x = 0; x < W; x++, i += 4, j++) {
        if (!D[j]) {                                                  // the edge of the sheet: a hair of shadow, and light caught on the far lip
          if (!t) continue;
          for (k = 1, a = 0; k <= e && !a; k++) a = S(x - k, y) + S(x + k, y) + S(x, y - k) + S(x, y + k); if (!a) continue;
          n = rgb[t > 1 && side && S(x + side, y) ? Q.wood[4] : t > 2 && S(x, y - 1) ? Q.wood[3] : Q.wood[0]]; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255; continue;
        }
        n = w;
        if (t > 1) for (k = 1; k <= t; k++) { a = side && !S(x + side * k, y) && S(x - side * (t + 3 - k), y); b = k <= (t + 1) >> 1 && !S(x, y + up * k); if (a || b) { n = rgb[k === 1 ? Q.wood[2] : k === t ? Q.wood[5] : Q.wood[4]]; break; } }
        d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255;
      }
    }
    g.putImageData(id, 0, 0); return c;
  }
  // its light on the floor. q: the mask, p: parallax of the hole, lift: how far its foot hangs over the floor (in the hole's units), y1: the row where the top of it falls
  function* shed(m, p, lift, y1, out) {
    var y0 = foot(p), z0 = 1 / p, z1 = 1 / (1 + y1 / EYE), H = m.h / 2 + lift, wide = m.w / 4 + 3, y, x, i, z, t, pr, w = 0, k, a, v, l, id, d, g, sx, sy, n = rgb[Q.bone[4]], e, j, dt, X0, X1;
    y0 = M.round(y0 * 2) / 2; for (y = y0; y <= y1; y += 0.5) w = max(w, wide / p * (1 + y / EYE) * mix(1, 0.62, (z0 - EYE / (EYE + y)) / (z0 - z1)));
    w = M.ceil(w); l = canvas(w * 4, (y1 - y0) * 2); g = l.getContext('2d'); id = g.createImageData(l.width, l.height); d = id.data;
    for (k = 0, i = 0; k < l.height; k++) {
      y = y0 + (k + 0.5) / 2; pr = 1 + y / EYE; z = 1 / pr; t = (z0 - z) / (z0 - z1); e = mix(1, 0.62, t); dt = 0.5 / EYE * z * z / (z0 - z1) / 4; v = p / pr / e; X0 = max(0, floor((m.ox / v + w) * 2)); X1 = min(l.width, M.ceil(((m.ox + m.w / 2) / v + w) * 2));
      for (x = X0; x < X1; x++) {
        sx = floor(((x / 2 - w + 0.25) * v - m.ox) * 2); if (sx < 0 || sx >= m.w) continue; i = (k * l.width + x) * 4;
        for (a = 0, j = 0; j < 4; j++) { sy = floor((-(t - (j - 1.5) * dt) * H + lift - m.oy) * 2); if (sy >= 0 && sy < m.h) a += m.d[sy * m.w + sx]; } if (!a) continue; a *= (0.14 + 0.86 * (1 - t) * (1 - t)) / 4; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = a * 255;
      }
      if (k % 24 === 23) yield;
    }
    g.putImageData(id, 0, 0); out.s = { cv: l, x: -w, y: y0, w: w * 2, h: l.height / 2 };
  }
  // the white falling out of it, down through the air: every column of the hole goes on, slantwise, and thins out
  var SLANT = 0.34;
  function fall(m, len, y0) {
    var w = (m.w >> 1) + M.ceil(len * SLANT) + 2, h = (m.h >> 1) + len, c = canvas(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data, a = new Float32Array(w + 1), b = new Float32Array(w + 1), x, y, i = 0, n = rgb[Q.bone[4]], v, r, t, f;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++, i += 4) {
        v = (x ? a[x] * (1 - SLANT) + a[x - 1] * SLANT : 0) - 1 / len; if (y * 2 < m.h && x * 2 < m.w && m.d[y * 2 * m.w + x * 2]) v = 1; b[x] = v = max(0, v); if (!v) continue;
        r = x - y * SLANT; r = 0.45 + 0.55 * smooth(0.25, 0.75, Z.vn(r * 0.22, 3, 5)) * (0.6 + 0.4 * Z.vn(r * 0.9, 8, 6)); f = y0 + m.oy + y; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 92 * v * M.sqrt(v) * r * smooth(4, -40, f);
      }
      t = a; a = b; b = t;
    }
    g.putImageData(id, 0, 0); return { cv: c, w: w, h: h };
  }

  // the player, cut out: his own body (body7_ash.js) in the four ways he stands, at the six sizes he has come to.
  // The dark inside his hood was not taken: that is how one knows him
  var NEAR = [0.36, 0.44, 0.54, 0.66, 0.8, 0.98], POSE = { '': ['idle', 0], S: ['tell_S', 3], G: ['tell_G', 3], F: ['tell_F', 3] };
  function body(s) {
    var q = POSE[s], f = R.Art.frameImg('ash7', q[0], q[1]), o = new Uint8Array(f.w * f.h), i, x, y, j, n, w = f.w, a = Q.night[0], b = a, c;
    for (i = 0; i < o.length; i++) if (f.d[i]) o[i] = 1;
    for (y = -f.oy - 88; y < -f.oy - 50; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; if (i < w || f.d[i] !== a && f.d[i] !== b) continue; for (n = 0, j = 0; j < 9; j++) { c = f.d[i + j % 3 - 1 + (floor(j / 3) - 1) * w]; if (c === a || c === b) n++; } if (n > 6) for (j = 0; j < 9; j++) { n = i + j % 3 - 1 + (floor(j / 3) - 1) * w; if (f.d[n] === a || f.d[n] === b) o[n] = 0; } }
    return { d: o, w: f.w, h: f.h, ox: f.ox / 2, oy: f.oy / 2 };
  }
  function shrink(f, s) {
    var x0 = floor(f.ox * s * 2) - 1, y0 = floor(f.oy * s * 2) - 1, w = M.ceil(f.w * s) + 3, h = M.ceil(f.h * s) + 3, o = new Uint8Array(w * h), x, y, a, b, n, X, Y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { n = 0; for (b = 0; b < 3; b++) for (a = 0; a < 3; a++) { X = floor((x0 + x + (a + 0.5) / 3) / s - f.ox * 2); Y = floor((y0 + y + (b + 0.5) / 3) / s - f.oy * 2); if (X >= 0 && Y >= 0 && X < f.w && Y < f.h && f.d[Y * f.w + X]) n++; } if (n > 4) o[y * w + x] = 1; }
    return { d: o, w: w, h: h, ox: x0 / 2, oy: y0 / 2 };
  }

  // ---------------------------------------------------------------------------------------------- the dark
  function lut(r, m) {                                                // a ramp with m steps between its colours
    var n = (r.length - 1) * m, o = [], i, k, f, a, b; for (i = 0; i <= n; i++) { k = min(r.length - 2, floor(i / m)); f = i / m - k; a = rgb[r[k]]; b = rgb[r[k + 1]]; o.push([mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)]); } return o;
  }
  function dusk(y0, y1) {                                             // the air behind the wood, in long strokes, as if it had been planed: the grain goes on behind every hole
    var c = A.dark || (A.dark = canvas(440, 260)), g = c.getContext('2d'), id = g.createImageData(440, y1 - y0), d = id.data, r = lut([Q.wood[0], Q.bronze[0], Q.gold[0], Q.wood[1], Q.wood[2], Q.wood[3]], 4), x, y, i = 0, v, n, e, f;
    for (y = y0; y < y1; y++) for (x = 0; x < 440; x++, i += 4) {
      e = y * 0.16 + 7 * Z.vn(x * 0.011, y * 0.012, 41) + 1.6 * Z.vn(x * 0.05, y * 0.05, 42); f = e - floor(e); n = rnd(floor(e), 1, 43);
      v = 0.13 + 0.33 * smooth(60, 262, y) * (0.75 + 0.25 * sin(x * 0.013 + 0.7)) + (n - 0.5) * 0.09 - (f < 0.16 ? 0.07 : 0) + 0.03 * f; n = r[M.round(cl(v) * (r.length - 1))]; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255;
    }
    g.putImageData(id, 0, y0);
  }
  var FR = null;
  function boards(y0, y1) {                                           // polished, wide, laid towards us
    var F = A.floor || (A.floor = canvas(1080, 196)), g = F.getContext('2d'), id = g.createImageData(1080, y1 - y0), d = id.data, r = FR || (FR = lut([Q.wood[0], Q.bronze[0], Q.gold[0], Q.wood[1], Q.wood[2], Q.wood[3]], 3)), x, y, i = 0, p, z, u, b, e, n, v, Y;
    for (y = y0; y < y1; y++) { Y = (y - 100) / 2 + 0.25; p = max(0.01, 1 + Y / EYE); z = EYE / p; for (x = 0; x < 1080; x++, i += 4) {
      u = (x / 2 - 180 - 90) / p; b = floor(u / 26); e = u - b * 26; n = rnd(b, floor(z / 90 + rnd(b, 2, 3)), 11);
      v = 0.30 + n * 0.10 + 0.08 * smooth(0.1, 0.8, p) - 0.2 * smooth(1.05, 1.7, p) + (Z.vn(u * 0.35, z * 0.02 + b * 9, 8) - 0.5) * 0.12; if (p > 0.4 && (e < 0.55 / p || abs((z / 90 + rnd(b, 2, 3)) % 1) < 0.006 / p)) v = 0.02; else if (p > 0.7 && e < 1.1 / p) v += 0.13;
      n = r[M.round(cl(v) * 15)]; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255;
    } }
    g.putImageData(id, 0, y0);
  }
  // boards that have been taken up: [which, from, to (parallax), step]
  var GAP = [[0, 0.3, 0.5, 1], [-3, 0.42, 0.82, 2], [3, 0.36, 0.7, 3], [-6, 0.5, 1.3, 3], [5, 0.6, 1.36, 4], [-1, 1.16, 1.34, 5], [1, 0.44, 0.62, 5]];
  function gap(q) {
    var y0 = M.round(-EYE * (1 - q[1]) * 2), y1 = M.round(-EYE * (1 - q[2]) * 2), a = min(q[0] * 26 * q[1], q[0] * 26 * q[2]), b = max((q[0] + 1) * 26 * q[1], (q[0] + 1) * 26 * q[2]), c, g, y, p, x0, x1, w;
    a = floor(a) - 1; b = M.ceil(b) + 1; c = canvas((b - a) * 2, y1 - y0); g = c.getContext('2d');
    for (y = y0; y < y1; y++) { p = 1 + (y + 0.5) / 2 / EYE; x0 = M.round((q[0] * 26 * p - a) * 2); x1 = M.round(((q[0] + 1) * 26 * p - a) * 2); w = M.round(1 + 2.4 * p); g.fillStyle = hex[y - y0 < w ? Q.wood[4] : p > 0.7 ? Q.bone[3] : Q.wood[5]]; g.fillRect(x0, y - y0, x1 - x0, 1); g.fillStyle = hex[Q.wood[0]]; g.fillRect(x0 - 1, y - y0, 1, 1); g.fillRect(x1, y - y0, 1, 1); g.fillStyle = hex[Q.wood[5]]; if (q[0] < 0) g.fillRect(x0, y - y0, w >> 1, 1); else g.fillRect(x1 - (w >> 1), y - y0, w >> 1, 1); }
    q.cv = c; q.x = 90 + a; q.y = y0 / 2;
  }
  function post() {                                                   // the barrier they put in front of things that are not to be touched: near, dark, out of focus
    var l = Z.lay(1.5, 0, 34, -8, 160), k = Q.wood, x, y;
    for (x = 0; x < 300; x += 0.5) { y = 17 + 30 * (1 - M.pow(x / 150 - 1, 2)); Z.disc(l, x, y, 3.6, Q.cloth[0]); Z.box(l, x, y - 3, 1, 3, Q.cloth[1]); }
    Z.box(l, -4, 12, 9, 60, k[1]); Z.box(l, -2, 12, 2, 60, Q.bronze[3]); Z.disc(l, 0, 9, 7, function (X, Y, u, v) { return u + v < -0.6 ? Q.bronze[4] : u + v < 0 ? Q.bronze[2] : k[1]; }); return Z.done(l, 2);
  }

  // ---------------------------------------------------------------------------------------------- build
  function setup() { A = { fr: 0, seen: 0, step: -1, last: '', X: 90, dir: 1, h: {}, me: {}, st: null, dark: null, floor: null, near: null, by: -1, t: 0, white: lut([Q.wood[4], Q.wood[5], Q.bone[4], Q.bone[5]], 5) }; }
  var MOON = THING[0];
  THING.sort(function (a, b) { return a.p - b.p; });
  // what was not taken: painted, lit from the hole beside it. far: a tree of the wood
  function rest(q, m) {
    var c = canvas(m.w, m.h), g = c.getContext('2d'), id = g.createImageData(m.w, m.h), d = id.data, x, y, i = 0, n, W = m.w, D = m.d, f = q.id === 'tree', r = f ? A.bark || (A.bark = lut([Q.wood[0], Q.bronze[0], Q.wood[1]], 4)) : Q.wood, j = 0, h;
    for (y = 0; y < m.h; y++) for (x = 0, h = q.y + m.oy + y / 2; x < W; x++, i += 4, j++) {
      if (!D[j]) continue; if (f) n = r[M.round(8 * cl(0.1 + (x && D[j - 1] ? 0 : 0.6) + 0.2 * Z.vn(x * 0.6, y * 0.06, 9) - 0.5 * smooth(-60, -140, h)))]; else { h = q.id === 'half' ? 1 : 0; n = rgb[!D[j + 1] ? Q.wood[0] : !x || !D[j - 1] || !h && (!y || !D[j - W]) ? Q.wood[5 - h] : x > 1 && !D[j - 2] ? Q.wood[4 - h] : Q.wood[3 - h]]; h = q.y + m.oy + y / 2; }
      d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255;
    }
    g.putImageData(id, 0, 0); return c;
  }
  // Every step is one small piece of work: see warm() in paint7.js
  function* paint() {
    var i, q, m, s, k, f, y; setup(); yield;
    for (y = 0; y < 260; y += 65) { dusk(y, y + 65); yield; }
    for (q = [0, 40, 70, 90, 110, 130, 150, 173, 196], i = 1; i < q.length; i++) { boards(q[i - 1], q[i]); yield; }
    A.near = post(); yield; for (i = 0; i < GAP.length; i++) gap(GAP[i]); yield;
    for (i = 0; i < THING.length; i++) {
      q = THING[i]; if (q.y === undefined) q.y = foot(q.p);
      if (q.real) { q.rs = rest(q, mask(q.w, q.h + (q.rh || 0), q.dy || 0, q.real)); yield; } if (!q.d) continue;
      m = mask(q.w, q.h, q.dy || 0, q.d); yield; if (q.id === 'tree') { q.rs = rest(q, m); yield; }
      q.cv = []; for (k = -1; k < 2; k++) if (q.t > 1 || !k) { q.cv[k + 1] = hole(m, q.t, k, q.y, q.p > 1 ? 1 : q.id === 'tree' ? 0.1 : 0.55); yield; }
      if (q.t < 2) q.cv[0] = q.cv[2] = q.cv[1];
      if (q.pass) { q.tmp = canvas(m.w, m.h); q.tg = q.tmp.getContext('2d'); }
      if (q.reach) { yield* shed(m, q.p, max(0, foot(q.p) - q.y), q.reach, q); yield; } if (q.fall) { q.f = fall(m, q.fall, q.y); yield; }
    }
    for (s in SIGN) { f = { S: Q.cloth, G: Q.steel, F: Q.violet }[s]; m = mask(48, 48, 24, SIGN[s]); i = A.white; A.white = [rgb[f[s === 'S' ? 5 : 4]]]; A.h[s] = { m: m, cv: hole(m, 2, 0, MOON.y, 1) }; A.white = i; yield; }
    for (s in POSE) { f = body(s); A.me[s] = []; yield; for (i = 0; i < 6; i++) { m = shrink(f, NEAR[i]); k = [1, 2, 2, 2, 3, 4][i]; q = A.me[s][i] = { m: m, cv: [hole(m, k, -1, foot(NEAR[i]), 0.8), hole(m, k, 1, foot(NEAR[i]), 0.8)] }; yield* shed(m, NEAR[i], 0, [4, 8, 14, 20, 28, 38][i], q); yield; } }
  }

  // ---------------------------------------------------------------------------------------------- draw
  function light(g, s, X, p, cx, fy, a, dir) {                        // one light, sheared to where the eye is
    var w = (X - 90) / p - cx; g.save(); g.globalAlpha = a; g.transform(dir || 1, 0, w / EYE, 1, 90 + w, fy); g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.restore();
  }
  function put(g, cv, x, y, w, h) { g.drawImage(cv, Z.half(x), Z.half(y), w, h); }
  function there(q, n) { return n >= (q.at || 0) && n <= (q.to === undefined ? 9 : q.to); }
  // where it stands now: first between the two, then at his back. Only ever called when it may change
  function stand(n, cx, l) {
    var s = A.st, px = s ? s.p.x - cx : 40, rx = s ? s.r.x - cx : 130, d = rx < px ? -1 : 1, p = NEAR[n], x;
    x = n < 3 ? mix((px + rx) / 2, px + d * 30, n / 2) : px - d * [0, 0, 0, 30, 29, 28][n]; A.step = n; A.last = l; A.dir = d; A.X = x + cx * p;
  }
  // Something goes by, behind the world. How large it is one learns from how long it takes: a shoulder, a hood, and long after it a straight line
  function passing(q, m, x, y) {
    var g = q.tg, s = 10 - (A.t - A.by) * 5; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-atop';
    g.setTransform(2, 0, 0, 2, -x * 2, -y * 2); g.translate(200 + s, 0); g.fillStyle = hex[Q.wood[4]]; g.strokeStyle = hex[Q.wood[3]]; form(g, [0, 140, 6, 92, 22, 70, 44, 58, 52, 34, 66, 14, 84, 4, 100, 8, 112, 26, 114, 46, 128, 62, 160, 78, 176, 140]); for (s = 0; s < 5; s++) bar(g, 1.5 + s % 2, [44 + s * 22, 70 + (s & 1) * 12, 38 + s * 24, 96, 30 + s * 30, 150]); form(g, [186, 150, 262, -30, 266, -30, 190, 150]); return q.tmp;
  }
  function me(g, n, l, cx, fy) { var q = A.me[l][n], x = A.X - cx * NEAR[n]; g.save(); g.translate(Z.half(x), Z.half(fy + foot(NEAR[n]))); g.scale(A.dir, 1); g.drawImage(q.cv[x * A.dir < 90 * A.dir ? 0 : 1], q.m.ox, q.m.oy, q.m.w / 2, q.m.h / 2); g.restore(); }
  function things(g, n, l, cx, fy, held, p0, p1) {
    var i, q, x, y, w, c, done = !(NEAR[n] >= p0 && NEAR[n] < p1), h = A.h[held];
    for (i = 0; i < THING.length; i++) {
      q = THING[i]; if (q.p < p0 || q.p >= p1) continue; if (!done && q.p > NEAR[n]) { me(g, n, l, cx, fy); done = true; }
      if (q.id === 'moon' && h) { if (q === MOON) put(g, h.cv, q.x - cx * q.p + h.m.ox, fy + q.y + h.m.oy, 48, 48); continue; }
      x = q.x - cx * q.p - q.w / 2; if (x + q.w < 0 || x > 180) continue; y = fy + q.y + (q.dy || 0) - q.h;
      if (there(q, n) && q.cv) { c = q.cv[x + q.w / 2 < 70 ? 0 : x + q.w / 2 > 110 ? 2 : 1]; if (q.pass && A.by >= 0) c = passing(q, c, x, y); put(g, c, x, y, q.w, q.h); if (q.rs && q.id !== 'tree') put(g, q.rs, x, y - (q.rh || 0), q.w, q.h + (q.rh || 0)); }
      else if (q.rs && (q.id === 'tree' || !q.d && there(q, n))) put(g, q.rs, x, y, q.w, q.h);
    }
    if (!done) me(g, n, l, cx, fy);
  }
  function back(g, t, cx, fy, o) {
    var n = min(5, floor(cl(o.k || 0) * 6 + 0.001)), l = POSE[o.last] ? o.last : '', i, q, x, y;
    if (n < A.step || t < A.t) A.by = -1; if (n > 1 && A.by === -1) A.by = -2 - t; if (A.by < -1 && t > 6 - A.by - 2) A.by = t; if (A.by >= 0 && t - A.by > 100) A.by = -1e9; A.t = t;
    if (n !== A.step || l !== A.last) stand(n, cx, l); x = A.X - cx * NEAR[n]; if (x < -30 || x > 210 || A.fr - A.seen > 1) stand(n, cx, l); A.seen = A.fr;      // out of the picture, or behind the drawing of a blow: nobody saw it go
    g.imageSmoothingEnabled = false;
    g.drawImage(A.dark, Z.half(-20 - cx * 0.06), fy - EYE - 128, 220, 130); things(g, n, l, cx, fy, o.held, 0, 0.23);
    g.save(); g.transform(1, 0, -cx / EYE, 1, -cx, fy); g.drawImage(A.floor, -180, -EYE, 540, 98); for (i = 0; i < GAP.length; i++) if (n >= GAP[i][3]) { q = GAP[i]; g.drawImage(q.cv, q.x, q.y, q.cv.width / 2, q.cv.height / 2); }
    g.restore(); g.globalCompositeOperation = 'lighter';
    for (i = 0; i < THING.length; i++) { q = THING[i]; if (q.s && there(q, n)) light(g, q.s, q.x, q.p, cx, fy, 0.68 * q.i, 1); }
    q = A.me[l][n]; light(g, q.s, A.X, NEAR[n], cx, fy, 0.75, A.dir); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    things(g, n, l, cx, fy, o.held, 0.23, 0.42);
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
    for (i = 0; i < THING.length; i++) { q = THING[i]; if (!q.f || !there(q, n) || q.id === 'moon' && A.h[o.held]) continue; x = q.x - cx * q.p; if (A.by >= 0) { y = x - 210 + (A.t - A.by) * 5; g.globalAlpha = 1 - 0.7 * smooth(-10, 40, y) * smooth(180, 130, y); } else g.globalAlpha = 1; g.drawImage(q.f.cv, q.x - cx * q.p - q.w / 2, fy + q.y + (q.dy || 0) - q.h, q.f.w, q.f.h); }
    g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    things(g, n, l, cx, fy, o.held, 0.42, 9);
  }
  function front(g, t, cx, fy, o) {
    var i, x, y, f, h; g.imageSmoothingEnabled = true;
    for (i = -2; i < 4; i++) { x = i * 152 + 14 - cx * 1.5; if (x > -170 && x < 190) g.drawImage(A.near.cv, x - 8, fy + 5, 168, 34); }
    g.imageSmoothingEnabled = false; g.fillStyle = hex[Q.bone[3]];
    for (i = 0; i < 44; i++) {                                        // dust. One sees it where the white comes down
      f = (i * 0.618 + t * (0.004 + (i % 4) * 0.0015)) % 1; x = ((i * 53.7 - cx * (0.4 + (i % 5) * 0.12) + sin(t * 0.3 + i) * 3) % 200 + 200) % 200 - 10; y = -150 + f * 140; h = 29 + (x - (y + 90) * SLANT + 74 + cx * 0.42) * SB / SA;
      h = -y < h && -y > h - 80 ? 0.75 : 0.14; g.globalAlpha = h * sin(f * PI); g.fillRect(Z.half(x), Z.half(fy + y), i % 7 ? 0.5 : 1, 0.5);
    }
    g.globalAlpha = 1;
  }
  R.Art.PLACE7[3] = { build: paint, back: back, front: front };

  // ---------------------------------------------------------------------------------------------- light
  var WHITE = [1, 0.93, 0.82], RAY = { x: 0, y: 0, s: 0.5, col: [1, 0.9, 0.74], len: 0.55 };
  R.Art.LOOK7[3] = function (q, t, cx, fy, o, st) {
    var L = R.Lens7.light, f = o.flash || 0, px = 40; if (A && st) { A.st = st; A.fr++; px = st.p.x - cx; }
    q.amb = [1.02 + f * 0.3, 1.0 + f * 0.3, 0.99 + f * 0.3]; q.body = [0.86, 0.81, 0.78]; q.sky = [0.95, 0.84, 0.68];
    L(40 - cx * 0.42, fy - 100, 104, 0.6, WHITE, true); L(143 - cx * 0.12, fy - 122, 100, 0.4, WHITE, true); L(px - 4, fy - 6, 46, 0.4, WHITE);
    RAY.x = 60 - cx * 0.3; RAY.y = fy - 190; q.ray = RAY;
    q.knee = 0.86; q.bloom = 0.3; q.wide = 0.34; q.fog = 0;
    q.lift = [0.012, 0.008, 0.006]; q.sat = 1; q.con = 1.08; q.vig = 0.45; q.grain = 0.014;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
