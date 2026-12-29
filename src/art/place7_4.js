// SHOW ME MY RIVAL - place 4 of the seventh fight: THE STILL WATER (ART7.md, "The wrongness": it was looking away). Black
// water without a shore, and over it a pale moon that is no moon: the bowed head of someone who kneels in the water with his
// back to you, hood, nape, the hem of the cowl, so large that the horizon is his shoulders. On a tall screen his arms come round
// on both sides and the open hands lie under you. Above there is no sky but the same water once more, and he is mirrored in it,
// upside down. The mirror is wrong by exactly one thing: while he looks away, it looks at you; when he has turned, it has turned away.
//
// Drawn by "The classic pixel" (ART7.md). Four drawings of the head, KEY, each the same few outlines with the same number of
// points; the eight states of the turn lie on them or half way between two, so all are in one hand. A drawing is flat tones
// with hard edges: light, shade, deep, and the dark. Patches, the seam and the gold crack sit on the round of it and leave with the turn.
// Inside the opening lies this same fight, very small. It is never seen to move: a new state waits until the picture has been
// away for a moment (an impact drawing, a cut).
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, abs = M.abs, max = M.max, min = M.min, round = M.round, floor = M.floor, RAD = M.PI / 180;
  var Z = R.Art.paint7, Q = R.Pal.R7, N = Q.night, S = Q.steel, G = Q.gold, T = Q.teal, W = Q.wood, hex = R.Pal.hex, mix = Z.mix, rnd = Z.rnd;
  var HZ = -40, MX = 90, MY = -91, SP = 0.06, UW = 224, UH = 112, FW = UW * 2, FH = UH * 2;      // horizon; middle of the hood; the sheet: units, fine px. Its foot is the horizon
  var A = null;

  // ---- the four drawings. Units from the middle of the hood, y down ---------------------------------
  // out: the hood, clockwise from the crown. eye: its opening. fold: [from, over, to, width], a cut in the cloth, tapered at its ends
  var KEY = [
    { at: 0, out: [4, -44, 17, -38, 28, -26, 35, -10, 35, 5, 31, 17, 33, 31, -33, 31, -31, 17, -35, 5, -34, -11, -26, -27, -10, -40], eye: [47, -27, 54, -15, 56, 0, 52, 12, 45, 22, 45, 10, 46, -3, 46, -16],
      fold: [[-20, 34, -24, 10, -30, -6, 3.4], [-8, 38, -13, 18, -20, 0, 3], [21, 33, 25, 10, 27, -8, 3.4], [9, 38, 11, 22, 17, 6, 2.8], [4, -44, -8, -40, -20, -25, 2.2]] },
    { at: 3, out: [9, -45, 24, -38, 35, -24, 39, -6, 35, 9, 30, 20, 32, 32, -33, 32, -32, 17, -37, 6, -38, -8, -31, -26, -12, -40], eye: [31, -27, 37, -16, 39, -1, 35, 9, 28, 19, 27, 8, 28, -3, 28, -16],
      fold: [[-22, 33, -28, 14, -33, -6, 3.4], [-9, 37, -16, 20, -21, 0, 3], [10, 37, 15, 22, 19, 6, 3], [22, 32, 25, 24, 24, 16, 2], [9, -45, -8, -42, -24, -25, 2.6]] },
    { at: 5, out: [13, -49, 29, -40, 39, -25, 42, -5, 36, 12, 29, 23, 32, 34, -33, 34, -33, 19, -40, 6, -42, -8, -36, -27, -16, -42], eye: [20, -34, 32, -26, 37, -8, 32, 10, 20, 20, 8, 12, 2, -8, 7, -25],
      fold: [[-23, 33, -31, 14, -35, -8, 3.4], [-9, 37, -19, 22, -22, 6, 3], [4, 36, 9, 30, 11, 23, 2.6], [22, 33, 26, 26, 28, 18, 2], [10, -48, -10, -45, -28, -26, 2.8]] },
    { at: 7, out: [14, -54, 31, -43, 43, -27, 46, -6, 40, 13, 31, 26, 34, 37, -34, 37, -34, 22, -42, 9, -47, -8, -42, -28, -20, -46], eye: [10, -42, 25, -30, 32, -9, 27, 13, 10, 24, -8, 14, -15, -8, -8, -29],
      fold: [[-24, 35, -33, 14, -38, -12, 3.6], [-10, 38, -21, 28, -24, 14, 3], [18, 36, 27, 27, 33, 15, 2.8], [4, 39, 5, 34, 5, 28, 2], [8, -53, -16, -48, -36, -26, 3]] }
  ];
  var PLEAT = [[-26, 20, -40, 26, -50, 32, 2.6], [-14, 34, -18, 38, -24, 43, 2.4], [14, 34, 20, 38, 27, 42, 2.4], [26, 20, 40, 27, 49, 33, 2.6], [-62, 31, -72, 40, -74, 52, 3], [-34, 38, -39, 44, -40, 52, 2.6], [28, 40, 32, 45, 32, 52, 2.6], [58, 30, 70, 38, 74, 52, 3]];        // folds of the cowl, and under it of the cloak
  var NS = 8, YAW = [0, 20, 42, 64, 92, 114, 130, 146];
  // worn thin and patched: two squares of other cloth, never a pair, each with a few long stitches round it
  var SEA = [[-25, -20, -7, -23, -5, -6, -14, -1, -24, -4], [12, -9, 25, -7, 23, 5, 13, 4]];
  var STITCH = [[-27, -11, -23, -11], [-15, -24, -15, -21], [-8, -14, -4, -14], [-17, -4, -17, 0], [18, -10, 18, -7], [22, 0, 26, 0]];
  var SEAM = [[3, -43, 1, -30, 1, -16, 0, 0, 0, 14, 0, 35]];                                 // the seam down the back of a hood
  var CRACK = [[9, -38, 4, -30, 10, -22, 3, -13, 8, -5, 2, 4, 5, 12], [3, -13, -4, -9]];      // torn once beside it, and mended with gold
  function key(n) {                                   // the drawing of state n
    var i = 0, a, b, t; while (i < 2 && KEY[i + 1].at < n) i++; a = KEY[i]; b = KEY[i + 1]; t = (n - a.at) / (b.at - a.at);
    function m(p, q) { return p.map(function (v, k) { return mix(v, q[k], t); }); }
    return { out: m(a.out, b.out), eye: m(a.eye, b.eye), fold: a.fold.map(function (f, k) { return m(f, b.fold[k]); }) };
  }
  function turned(p, yaw) { var o = [], i, a; for (i = 0; i < p.length; i += 2) { a = M.asin(max(-1, min(1, p[i] / 42))) / RAD - yaw; if (a < -84) a = -84; o.push(42 * sin(a * RAD), p[i + 1]); } return o; }
  function sees(p, yaw) { for (var i = 0, a = -99; i < p.length; i += 2) a = max(a, M.asin(p[i] / 42) / RAD - yaw); return a > -66; }

  // ---- shapes into masks, in fine px ----------------------------------------------------------------
  function curve(p) {                                 // a smooth closed line through the points
    var n = p.length / 2, o = [], i, k, t, c, a, b, d, j;
    for (i = 0; i < n; i++) for (k = 0; k < 8; k++) for (j = 0, t = k / 8; j < 2; j++) { a = p[((i + n - 1) % n) * 2 + j]; b = p[i * 2 + j]; c = p[((i + 1) % n) * 2 + j]; d = p[((i + 2) % n) * 2 + j]; o.push(b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))); }
    return o;
  }
  function fill(p) {                                  // -> a mask of the sheet
    var m = new Uint8Array(FW * FH), n = p.length, y, x, i, j, v, xs;
    for (y = 0; y < FH; y++) {
      v = (y + 0.5) / 2 - UH + HZ - MY; xs = [];
      for (i = 0, j = n - 2; i < n; j = i, i += 2) if ((p[i + 1] > v) !== (p[j + 1] > v)) xs.push(p[i] + (v - p[i + 1]) / (p[j + 1] - p[i + 1]) * (p[j] - p[i]));
      xs.sort(function (a, b) { return a - b; });
      for (i = 0; i + 1 < xs.length; i += 2) for (x = max(0, M.ceil((xs[i] + UW / 2) * 2 - 0.5)); x < FW && x + 0.5 <= (xs[i + 1] + UW / 2) * 2; x++) m[y * FW + x] = 1;
    }
    return m;
  }
  function wedge(f, grow) {                           // a fold: thin, wide, thin
    var a = [], b = [], i, t, x, y, dx, dy, l, w;
    for (i = 0; i <= 14; i++) { t = i / 14; x = (1 - t) * (1 - t) * f[0] + 2 * t * (1 - t) * f[2] + t * t * f[4]; y = (1 - t) * (1 - t) * f[1] + 2 * t * (1 - t) * f[3] + t * t * f[5]; dx = 2 * (1 - t) * (f[2] - f[0]) + 2 * t * (f[4] - f[2]); dy = 2 * (1 - t) * (f[3] - f[1]) + 2 * t * (f[5] - f[3]); l = M.hypot(dx, dy) || 1; w = 0.35 + f[6] * (t < 0.3 ? 0.7 + t : 1.0 * (1 - (t - 0.3) / 0.7)); a.push(x, y); b.unshift(x - dy / l * w * grow, y + dx / l * w * grow); }
    return a.concat(b);
  }
  function at(m, i, X, Y, dx, dy) { X += dx * 2; Y += dy * 2; return X >= 0 && Y >= 0 && X < FW && Y < FH && m[(Y | 0) * FW + (X | 0)]; }
  var SH = [0, 14, 24, 17, 40, 21, 58, 27, 74, 34, 88, 43, 100, 53, 200, 60];
  function shoulder(x) { var i = 2; x = abs(x); while (x > SH[i]) i += 2; return round(mix(SH[i - 1], SH[i + 1], (x - SH[i - 2]) / (SH[i] - SH[i - 2]))); }
  function hem(x) { return round(43 - x * x * 0.0055); }                                     // the cowl's edge, from shoulder to shoulder

  function* form(n) {
    var pl, k = key(n), out = fill(curve(k.out)), eye, sea = [], fo, fs, D = R.Pix.make(FW, FH), X, Y, i, j, c, x, y, d, s, b, near, e = null, sx = 0, sy = 0, sn = 0, RM = R.Pix.make(FW, FH), UM = R.Pix.make(FW, FH); yield;
    eye = fill(curve(k.eye)); for (i = 0; i < 2; i++) if (sees(SEA[i], YAW[n])) { yield; sea.push(fill(turned(SEA[i], YAW[n]))); }
    fo = []; fs = []; for (i = 0; i < 5; i++) { yield; fo.push(fill(wedge(k.fold[i], 1))); fs.push(fill(wedge(k.fold[i], 2.2))); } if (!A.pl) { A.pl = []; for (i = 0; i < PLEAT.length; i++) { yield; A.pl.push(fill(wedge(PLEAT[i], 1.5))); } } pl = A.pl;
    for (Y = 0; Y < FH; Y++) {
      if (Y % 3 === 2) yield;
      for (X = 0; X < FW; X++) {
        i = Y * FW + X; x = (X + 0.5) / 2 - UW / 2; y = floor(Y / 2) - UH + HZ - MY;
        if (out[i]) {
          if (eye[i] && at(out, i, X, Y, 2.5, 0)) { c = N[0]; sx += X; sy += Y; sn++; }
          else {
            near = 0; if (n > 1) for (j = 0; j < 16 && !near; j++) if (at(eye, i, X, Y, 3.4 * M.cos(j * 0.3927), 3.4 * sin(j * 0.3927))) near = 1;
            if (!near && n > 1) for (j = 0; j < 16 && !near; j++) if (at(eye, i, X, Y, 6 * M.cos(j * 0.3927), 6 * sin(j * 0.3927))) near = 2;
            s = 0; if (!at(out, i, X, Y, 9, 6)) s = 1; if (!at(out, i, X, Y, 3, 3)) s = 2;
            for (j = 0; j < sea.length; j++) if (sea[j][i] && s < 1) s = 1;
            for (j = 0; j < fs.length; j++) if (fs[j][i] && s < 1) s = 1; for (j = 0; j < fo.length; j++) if (fo[j][i]) s = 2;
            if (near === 1) s = x > k.eye[0] + 6 || y > k.eye[9] - 8 ? 1 : 0; else if (near === 2 && s < 2) s = x < k.eye[0] && y < 24 ? 2 : s;
            if (y > 20 && s < 2 && !near) s++;                                        // the nape lies in the shade of the head
            c = [S[4], S[3], S[2]][s];
          }
        } else {
          d = y - shoulder(floor(abs(x))); if (d < 0) continue; b = hem(floor(abs(x)) + 0.5) - y;
          if (b >= 0) {                                                            // the cowl: it lies on the shoulders and ends in a hem
            c = b < 2 ? S[3] : b === 2 ? S[1] : d === 0 ? S[4] : at(out, i, X, Y, -3, -6) || at(out, i, X, Y, 3, -6) ? S[1] : S[2];
            if (b > 2) for (j = 0; j < 4; j++) if (pl[j][i]) c = S[1];
          } else if (d === 0) c = abs(x) < 84 ? S[3] : S[2]; else if (b > -4) c = T[0];
          else { c = S[1]; for (j = 4; j < 8; j++) if (pl[j][i]) c = T[0]; }
        }
        D.d[i] = c;
      }
    }
    function seam(p, c) {                         // one thin line, one whole unit
      var q = turned(p, YAW[n]), a, l, x, y, r; if (!sees(p, YAW[n])) return;
      for (a = 0; a + 3 < q.length; a += 2) for (l = 0; l <= 16; l++) { x = floor(mix(q[a], q[a + 2], l / 16) + UW / 2) * 2; y = floor(mix(q[a + 1], q[a + 3], l / 16) + UH - HZ + MY) * 2; r = y * FW + x; if (!out[r] || !out[r + 5] || eye[r] || D.d[r] === N[0]) continue; D.d[r] = D.d[r + 1] = D.d[r + FW] = D.d[r + FW + 1] = c; }
    }
    if (n < 6) { SEAM.forEach(function (p) { seam(p, S[2]); }); STITCH.forEach(function (p) { seam(p, S[2]); }); CRACK.forEach(function (p) { seam(p, G[4]); }); }
    if (n > 3) { e = { x: round(sx / sn / 2 - UW / 2), y: round(sy / sn / 2) - UH + HZ, r: [7, 10, 12, 13][n - 4] }; yield; small(D, eye, e); yield; }
    A.eye[n] = e; A.f[n] = R.Pix.toCanvas(D); yield;
    // the same in the water, upside down: below, every tone two steps down; and above (A.u), where it is as clear as he is but a tone darker
    for (Y = 0; Y < FH; Y++) { if (Y % 30 === 29) yield; for (X = 0; X < FW; X++) { c = D.d[(FH - 1 - Y) * FW + X]; RM.d[Y * FW + X] = c === S[4] ? S[1] : c === S[3] ? T[1] : c === S[2] ? T[1] : c === G[4] ? S[1] : c === S[1] || c === T[1] || c === T[0] ? T[0] : c === T[2] ? T[0] : 0; UM.d[Y * FW + X] = c === S[4] ? S[3] : c === S[3] ? S[2] : c === S[2] ? S[1] : c === S[1] ? T[1] : c === G[4] ? G[3] : c; } }
    yield; A.r[n] = R.Pix.toCanvas(RM); yield; A.u[n] = R.Pix.toCanvas(UM);
  }
  // In the hood: the same water, the same moon, the back of the same head
  function small(D, eye, e) {
    var X, Y, i, x, y, d, c, r = e.r, h = floor(r * 0.7), j, in3;
    for (Y = 36; Y < 200; Y++) for (X = 190; X < 350; X++) {
      i = Y * FW + X; if (!eye[i] || D.d[i] !== N[0]) continue; in3 = 1; for (j = 0; j < 8 && in3; j++) if (!at(eye, i, X, Y, 3 * M.cos(j * 0.785), 3 * sin(j * 0.785))) in3 = 0; if (!in3) continue;
      x = floor(X / 2) - UW / 2 - e.x; y = floor(Y / 2) - UH + HZ - e.y; d = M.hypot(x + 0.5, y + 4.5);
      if (y > h) { c = y === h + 1 ? S[3] : S[1]; if ((y === h + 5 && abs(x) < r * 0.8) || (y === h + 8 && abs(x + 1) < r * 0.5) || (y === h + 12 && abs(x - 1) < r * 0.3)) c = S[3]; }
      else if (d < r) c = M.hypot(x + r * 0.3, y + 4.5 + r * 0.25) > r ? S[3] : S[4]; else if (y > h - 4 + floor(abs(x) / 7)) c = y === h - 3 + floor(abs(x) / 7) ? S[2] : T[1]; else c = T[0];
      D.d[i] = c;
    }
  }
  var MITE = [['...kk....', '..kkkk...', '..kkkk...', '..kkkk...', '.kkkkk...', '.kkkkkk..', 'kkkkk..k.', 'kkkkk...k', '.kk.k....', '.k...k...'],
    ['....g.g....', '..g.....g..', '....kkk....', '.g..kkk..g.', '....kkk....', '..gkkkkkg..', '...kkkkk...', '..kkkkkk...', '.k.kkkkk...', 'k..kkkkkk..', '...kkkkkk..', '...kk.kk...']];         // you, and him with his halo
  function mite(q) { var im = R.Pix.make(q[0].length * 2, q.length * 2); q.forEach(function (l, y) { for (var x = 0; x < l.length; x++) if (l[x] !== '.') R.Pix.fill(im, x * 2, y * 2, 2, 2, l[x] === 'k' ? N[0] : l[x] === 'g' ? G[4] : S[5]); }); return R.Pix.toCanvas(im); }

  // ---- the water ---------------------------------------------------------------------------------
  // slices of the reflection: [first row under the horizon, rows, how far it has slipped]; between them the water is black
  var SLICE = [[0, 6, 0], [6, 4, 1], [11, 4, -1], [16, 3, 1], [20, 3, -2], [25, 3, 2], [30, 2, -1], [34, 3, 3], [40, 2, -3], [44, 2, 1], [49, 2, 4], [54, 2, -3], [60, 2, 2], [66, 1, -4], [71, 1, 2], [77, 1, 0]];
  // the pale water behind him, broken into slices like everything that lies in it: [first row over the floor, rows, half its width, how far aside, tone]
  var PALE = [[-36, 2, 13, 4], [-33, 3, 22, -2], [-29, 4, 27, 3], [-24, 5, 31, -3], [-18, 4, 34, 2], [-13, 4, 31, -4], [-8, 4, 35, 3], [-3, 3, 29, -2], [2, 2, 33, 4], [6, 2, 22, -5], [10, 1, 26, 3], [14, 1, 14, -4]];
  // the threads of light: [world x, row, length, tone]. Few, long and straight
  var LINE = [[8, -34, 26, 0], [190, -31, 34, 0], [-60, -27, 40, 0], [128, -22, 18, 1], [44, -14, 22, 0], [236, -12, 44, 0], [-20, -6, 30, 0], [150, 5, 30, 1], [12, 10, 40, 1], [260, 14, 36, 0], [-90, 17, 50, 0], [86, 22, 34, 1], [196, 26, 48, 1], [-10, 31, 44, 1], [120, 40, 52, 1], [20, 52, 60, 1]];
  // His arms, one pixel a unit, the left one written out: outlines [tone, x, y, x, y ...]; the right one is its mirror. They lie open. They do not reach.
  var ARM = [[S[1], -20, -34, 3, -46, 9, -30, 12, -8, 13, 14, 17, 34, 24, 46, 6, 56, -20, 62], [S[2], 3, -46, 9, -30, 12, -8, 13, 14, 17, 34, 24, 46, 21, 48, 14, 35, 10, 14, 9, -8, 6, -30, 0, -44], [T[0], -10, -40, -4, -14, 0, 12, 4, 36, -2, 48, -5, 14, -9, -12],
    [N[0], 14, 54, 34, 50, 47, 59, 62, 58, 78, 62, 85, 68, 91, 79, 86, 92, 76, 102, -20, 102, -20, 60],
    [S[2], 19, 55, 25, 45, 34, 36, 42, 32, 47, 35, 44, 43, 37, 53, 34, 64], [S[3], 25, 45, 34, 36, 42, 32, 47, 35, 45, 37, 41, 35, 35, 39, 27, 48, 22, 55, 19, 55],
    [S[2], -20, 60, 6, 56, 22, 52, 36, 56, 45, 63, 47, 78, 40, 92, 30, 102, -20, 102], [S[1], -2, 74, 10, 65, 26, 64, 36, 71, 40, 80, 33, 73, 22, 70, 12, 73, 7, 84, 14, 95, 2, 92], [S[3], 24, 52, 36, 56, 45, 63, 47, 70, 43, 65, 34, 58, 24, 55],
    [N[0], 45, 57, 56, 59, 70, 56, 79, 50, 86, 54, 86, 60, 91, 64, 90, 72, 91, 77, 89, 84, 82, 90, 81, 97, 73, 102, 44, 102],
    [S[2], 34, 59, 56, 61, 70, 58, 79, 52, 84, 55, 82, 62, 72, 69, 56, 71, 34, 71], [S[1], 49, 71, 57, 68, 71, 66, 80, 60, 84, 57, 82, 62, 72, 69, 56, 71], [S[3], 50, 60, 57, 61, 70, 58, 79, 52, 84, 55, 79, 56, 71, 61, 57, 63],
    [S[2], 34, 72, 61, 73, 77, 70, 86, 62, 90, 65, 88, 72, 78, 80, 61, 83, 34, 82], [S[1], 52, 83, 62, 80, 77, 77, 86, 70, 90, 67, 88, 72, 78, 80, 61, 83], [S[3], 53, 72, 62, 73, 77, 70, 86, 62, 90, 65, 86, 66, 78, 73, 62, 75],
    [S[2], 34, 83, 58, 84, 73, 81, 82, 74, 87, 77, 85, 84, 74, 91, 58, 94, 34, 93], [S[1], 49, 94, 58, 91, 73, 88, 82, 82, 87, 79, 85, 84, 74, 91, 58, 94], [S[3], 50, 84, 58, 84, 73, 81, 82, 74, 87, 77, 82, 78, 74, 84, 58, 86],
    [S[2], 30, 95, 50, 95, 63, 92, 70, 86, 75, 89, 72, 95, 64, 102, 30, 102], [S[3], 45, 95, 50, 95, 63, 92, 70, 86, 75, 89, 70, 90, 64, 95, 50, 97], [G[3], 6, 71, 14, 68, 19, 73, 25, 72, 32, 80, 32, 82, 24, 74, 18, 75, 13, 70, 6, 73],
    [S[3], 24, 46, 6, 56, -20, 62, -20, 59, 6, 53, 22, 44], [N[0], -20, 63, 7, 57, 25, 47, 25, 49, 8, 60, -20, 66]];
  function* arms() {
    var w = 220, h = 148, im = R.Pix.make(w, h), n, q, y, x, i, j, m, xs; m = q = 0;
    for (n = 0; n < ARM.length; n++) { q = ARM[n]; for (y = 0; y < h; y++) {
      xs = []; for (i = 1, j = q.length - 2; i < q.length; j = i, i += 2) if ((q[i + 1] > y - 45.5) !== (q[j + 1] > y - 45.5)) xs.push(q[i] + (y - 45.5 - q[i + 1]) / (q[j + 1] - q[i + 1]) * (q[j] - q[i])); xs.sort(function (a, b) { return a - b; });
      for (i = 0; i + 1 < xs.length; i += 2) for (x = round(xs[i]); x < round(xs[i + 1]); x++) { im.d[y * w + w - 21 - x] = q[0]; if (q[0] !== G[3]) im.d[y * w + x + 20] = q[0]; }
    } if (n % 4 === 3) yield; }
    // below row 84 they lie under water: a tone down, and a pale line where they go in
    for (y = 130; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; q = im.d[i]; if (q) im.d[i] = q === G[3] ? G[2] : y === 130 && (x * 7 + 40) % 330 < 210 ? S[3] : q === S[3] ? S[1] : q === S[2] ? T[1] : q === S[1] ? T[0] : q; }
    A.arm = R.Pix.toCanvas(im);
  }
  // footfalls: this file keeps its own pool; the old arena still gets every call
  var RN = 8, RP = [], ri = 0, now = 0, stir = 0, old = R.Art.arena7ripple;
  for (var i0 = 0; i0 < RN; i0++) RP.push({ x: 0, y: 0, p: 0, t: -99 });
  R.Art.arena7ripple = function (x, y, power) {
    var r, i, d; if (old) old(x, y, power);
    for (i = 0; i < RN; i++) { d = now - RP[i].t; if (d >= 0 && d < 0.8 && abs(RP[i].x - x) < 16) { stir = min(1, stir + 0.1); return; } }      // one ring for one place: no chains of them
    r = RP[ri]; ri = (ri + 1) % RN; r.x = x; r.y = y || 0; r.p = power > 0 ? min(1.5, power) : 0.6; r.t = now; stir = min(1, stir + r.p * 0.5);
  };
  function ring(g, x, y, r, c) {                      // an oval of whole units: long at the front and the back, open at its shoulders when it is old
    var h = max(1, round(r * 0.22)), j, a, b; if (r < 3) return; g.fillStyle = hex[c]; x = round(x); y = round(y);
    for (j = 0; j <= h; j++) { a = round(r * M.sqrt(1 - j * j / ((h + 0.4) * (h + 0.4)))); b = j === h ? 0 : round(r * M.sqrt(1 - (j + 1) * (j + 1) / ((h + 0.4) * (h + 0.4)))) || 0; a -= b; if (a < 1) a = 1; if (j === h) { g.fillRect(x - a, y - j, a * 2, 1); g.fillRect(x - a, y + j, a * 2, 1); } else { g.fillRect(x - a - b, y - j, a, 1); g.fillRect(x + b, y - j, a, 1); g.fillRect(x - a - b, y + j, a, 1); g.fillRect(x + b, y + j, a, 1); } }
  }

  function* build() {                                // yields between layers: see warm() in paint7.js
    A = { f: [], r: [], u: [], eye: [], s: -1, t: -9, k: 0, seen: 0, cut: true, held: 0, px: 60, rx: 120, m: [mite(MITE[0]), mite(MITE[1])] }; yield;
    for (var n = 0; n < NS; n++) { yield* form(n); yield; } yield* arms();
  }

  var TOP = -291, BAR = [0, 34, 38, 10, 51, 5, 59, 2];                                    // where the other water begins; the light over a horizon: [from, rows]
  function sky(g, y, d) { g.fillStyle = hex[T[0]]; for (var i = 0; i < BAR.length; i += 2) g.fillRect(0, d < 0 ? y - BAR[i] - BAR[i + 1] : y + BAR[i], 180, BAR[i + 1]); }
  function above(g, x0, y) {                            // the other water, and him in it: he looks where the one below does not
    var n = NS - 1 - A.s, e = A.eye[n], i, d, q = SLICE;
    sky(g, y, 1); g.drawImage(A.u[n], x0, y, UW, UH);
    if (e && n > 4) { d = e.r - 4; i = y - e.y - floor(e.r * 0.7) - 2 + HZ; g.save(); g.scale(1, -1); g.drawImage(A.m[0], x0 + UW / 2 + e.x - d - 4, -i - 10, 9, 10); g.drawImage(A.m[1], x0 + UW / 2 + e.x + d - 5, -i - 12, 11, 12); g.restore(); }
    g.fillStyle = hex[S[2]]; g.fillRect(0, y - 1, 180, 1);
  }
  function back(g, t, cx, fy, o) {
    var dt = t - A.t, k = Z.cl(o.k || 0), n = min(NS - 1, floor(k * NS)), hz = fy + HZ, bot = (o.bottom || fy + 44) - hz, i, j, q, d, a, x, y, w, s, e, x0;
    // It turns only on a blow: while the world is stopped (the third picture of the same moment; a fast screen may show two),
    // or when this was not drawn for a moment behind an impact drawing. Between blows a new state waits.
    if (dt === 0) { if (++A.held > 2) A.cut = true; } else A.held = 0;
    if (dt < 0 || dt > 0.5) { A.cut = true; for (i = 0; i < RN; i++) RP[i].t = -99; }
    if (A.s < 0 || A.cut || n < A.s || k - A.k > 0.2) A.s = n;
    A.k = k; A.cut = false; A.seen = 1; stir *= 1 - min(1, max(0, dt) * 0.9); A.t = now = t;
    x0 = Z.half(MX - UW / 2 - cx * SP); e = A.eye[A.s];
    g.fillStyle = hex[N[0]]; g.fillRect(0, 0, 180, hz + bot); sky(g, hz, -1); if (fy > 170) { above(g, x0, fy + TOP); }
    g.drawImage(A.f[A.s], x0, hz - UH, UW, UH);
    if (e) { d = round(max(e.r - 5, min(e.r - 3, abs(A.rx - A.px) * 0.12))); s = A.rx < A.px ? -1 : 1; x = x0 + UW / 2 + e.x; y = hz - HZ + e.y + floor(e.r * 0.7) + 2; if (A.s > 4) { g.drawImage(A.m[0], x - s * d - 4, y - 10, 9, 10); g.drawImage(A.m[1], x + s * d - 5, y - 12, 11, 12); } }
    // Where he stands the water is one tone lighter: a black figure needs something behind it. Whole bars with hard ends, and it goes with him in steps of two
    x = round((A.rx - cx) / 2) * 2; g.fillStyle = hex[T[1]];
    for (i = 0; i < PALE.length; i++) { q = PALE[i]; g.fillRect(x - q[2] + q[3], fy + q[0], q[2] * 2, q[1]); }
    for (i = 0; i < SLICE.length; i++) {              // the mirror: still, until somebody steps on it
      q = SLICE[i]; if (q[0] > bot) break; d = q[2] + round(sin(t * 0.7 + i * 2.1) * (0.55 + stir * (1 + q[0] * 0.06)));
      g.drawImage(A.r[A.s], 0, q[0] * 2, FW, q[1] * 2, x0 + d, hz + q[0], UW, q[1]);
    }
    for (i = 0; i < LINE.length; i++) {
      q = LINE[i]; if (q[1] - HZ > bot) break; s = 1 + q[1] / 52; if (s < 0.2) s = 0.2; x = Z.half(90 + (q[0] - 90 - cx) * s); w = q[2] + round(sin(t * 0.4 + i * 1.9) * 2); if (x > 180 || x + w < 0) continue;
      g.fillStyle = hex[q[3] ? S[2] : T[1]]; g.fillRect(x, fy + q[1], w, 1);
    }
    g.drawImage(A.arm, x0 + UW / 2 - 110, fy - 46, 220, 148);
    // One ring, now and then, where nobody stands.
    j = floor(t / 11); a = t - j * 11; if (a < 5) ring(g, 90 + (rnd(j, 1, 111) < 0.5 ? -1 : 1) * (20 + 34 * rnd(j, 2, 111)), fy - 29 + 13 * rnd(j, 3, 111), 2 + a * 6, a < 2.5 ? S[2] : T[1]);
    for (i = 0; i < RN; i++) {
      q = RP[i]; a = t - q.t; d = 1.1 + q.p; if (a < 0 || a > d) continue; s = 1 + q.y / 46; x = 90 + (q.x - 90 - cx) * s;
      w = a * (17 + q.p * 11) * (1 - a / d * 0.35); if (w > 2) ring(g, x, fy + q.y + 1, w, a < d * 0.35 ? S[3] : a < d * 0.7 ? S[2] : T[1]);
    }
  }
  function front() {}                                // nothing stands between you and it

  R.Art.PLACE7[4] = { pals: [PAL], build: build, back: back, front: front };
  var PAL = N.slice(0, 5).concat(T.slice(0, 4), S.slice(1), G.slice(1), W.slice(0, 5), [Q.cloth[2], Q.cloth[3], Q.ember[3], Q.violet[3]]);
  R.Art.LOOK7[4] = function (q, t, cx, fy, o, st) {   // the place is shown as it is painted; the moon draws one cold edge on the bodies
    if (A) { if (!A.seen) A.cut = true; A.seen = 0; if (st) { A.px = st.p.x; A.rx = st.r.x; } }
    q.amb = [1.05, 1.05, 1.05]; q.body = [0.92, 0.94, 1]; q.sky = [0.34, 0.46, 0.56]; q.con = 1; q.pal = PAL;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
