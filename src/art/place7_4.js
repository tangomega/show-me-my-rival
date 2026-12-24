// SHOW ME MY RIVAL - place 4 of the seventh fight: THE STILL WATER (ART7.md, "The wrongness": it was looking away). Black
// water without a shore, and low over it a pale moon: the back of a hood, of someone who kneels in the water with his back
// to you, so large that the horizon is his shoulders. The two of them fight between the hood and its reflection.
//
// Drawn by "The classic pixel" (ART7.md). Four drawings of the hood, KEY, each the same few outlines with the same number of
// points; the eight states of the turn lie on them or half way between two, so all are in one hand. A drawing is flat tones
// with hard edges: light, shade, deep, and the dark. Stains and the gold crack sit on the round of it and leave with the turn.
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
    { at: 0, out: [0, -41, 21, -35.5, 35, -21.5, 41, -1, 38, 17, 28, 31, 12, 37, -12, 37, -28, 31, -38, 17, -41, -1, -35, -21.5, -21, -35.5], eye: [47, -27, 54, -15, 56, 0, 52, 12, 45, 22, 45, 10, 46, -3, 46, -16],
      fold: [[-12, 37, -31, 24, -33, -4, 3.2], [2, 38, -9, 22, -20, 14, 2.6], [12, 37, 29, 24, 30, 0, 3.2], [-4, -41, -20, -36, -30, -21, 2.4]] },
    { at: 3, out: [4, -42, 24, -36, 37, -23, 41, -4, 37, 14, 28, 31, 12, 37, -12, 37, -29, 31, -40, 16, -43, -2, -37, -22, -20, -37], eye: [31, -27, 38, -16, 41, 0, 37, 12, 29, 23, 28, 10, 29, -3, 29, -16],
      fold: [[-22, 35, -36, 20, -36, -6, 3.2], [-8, 38, -20, 20, -24, 2, 3], [8, 38, 18, 26, 22, 10, 3], [-24, -34, -4, -37, 14, -28, 2.8]] },
    { at: 5, out: [10, -47, 28, -39, 39, -25, 42, -5, 37, 15, 27, 32, 10, 39, -14, 38, -31, 30, -42, 14, -45, -4, -38, -25, -18, -40], eye: [20, -33, 33, -25, 38, -6, 33, 15, 20, 25, 8, 16, 2, -6, 7, -24],
      fold: [[-28, 32, -36, 14, -34, -10, 3.4], [-10, 39, -21, 28, -22, 12, 2.8], [0, 39, 6, 34, 9, 26, 2.6], [-32, -30, -16, -37, 4, -35, 3]] },
    { at: 7, out: [13, -53, 30, -43, 43, -27, 46, -6, 41, 17, 29, 36, 10, 43, -15, 42, -33, 33, -45, 15, -48, -5, -42, -27, -20, -44], eye: [10, -41, 25, -29, 33, -7, 28, 18, 10, 30, -9, 19, -16, -6, -9, -28],
      fold: [[-32, 33, -37, 12, -36, -14, 3.6], [-10, 43, -23, 36, -27, 20, 2.8], [24, 39, 30, 32, 35, 22, 2.8], [-36, -31, -22, -40, -8, -40, 3]] }
  ];
  var PLEAT = [[-19, 34, -26, 42, -44, 51, 3], [-6, 36, -8, 44, -14, 51, 2.4], [12, 36, 14, 44, 24, 51, 3], [24, 32, 34, 42, 62, 51, 3]];        // the cloak falls from the nape
  var NS = 8, YAW = [0, 20, 42, 64, 92, 114, 130, 146];
  var SEA = [[-25, -9, -23, -21, -12, -28, 0, -25, 3, -16, -5, -11, -8, -2, -17, 1], [17, 5, 24, 3, 28, 9, 24, 15, 17, 14]];       // the stains of a moon: a large one and a small one, never a pair
  var CRACK = [[9, -39, 14, -29, 10, -21, 17, -11, 13, -1, 18, 8, 14, 19], [17, -11, 25, -7]];                                                           // torn once, and mended with gold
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
  function shoulder(x) { x = abs(x); return x < 28 ? 26 : 46 - (110 - x) * (110 - x) * 0.00297; }      // one line, down into the dark

  function* form(n) {
    var pl, k = key(n), out = fill(curve(k.out)), eye, sea = [], fo, fs, D = R.Pix.make(FW, FH), X, Y, i, j, c, x, y, d, s, b, near, e = null, sx = 0, sy = 0, sn = 0, RM = R.Pix.make(FW, FH); yield;
    eye = fill(curve(k.eye)); SEA.forEach(function (p) { if (sees(p, YAW[n])) sea.push(fill(curve(turned(p, YAW[n])))); }); yield;
    fo = k.fold.map(function (f) { return fill(wedge(f, 1)); }); fs = k.fold.map(function (f) { return fill(wedge(f, 2.2)); }); pl = PLEAT.map(function (f) { return fill(wedge(f, 1.6)); }); yield;
    for (Y = 0; Y < FH; Y++) {
      if (Y % 8 === 7) yield;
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
            c = [S[4], S[3], S[2]][s];
          }
        } else {
          d = y - floor(shoulder(x)); if (d < 0) continue; b = abs(x);
          if (d === 0) c = b < 58 ? S[3] : b < 80 ? S[2] : T[2];
          else if (at(out, i, X, Y, -2, -5)) c = T[0];                              // the shade of the hood
          else { c = b < 84 - d * 1.5 ? S[1] : T[1]; for (j = 0; j < 4; j++) if (pl[j][i]) c = T[0]; }
        }
        D.d[i] = c;
      }
    }
    if (n < 6) CRACK.forEach(function (p) {            // one thin seam, one whole unit
      var q = turned(p, YAW[n]), a, l, x, y, r; if (!sees(p, YAW[n])) return;
      for (a = 0; a + 3 < q.length; a += 2) for (l = 0; l <= 16; l++) { x = floor(mix(q[a], q[a + 2], l / 16) + UW / 2) * 2; y = floor(mix(q[a + 1], q[a + 3], l / 16) + UH - HZ + MY) * 2; r = y * FW + x; if (!out[r] || eye[r] || D.d[r] === N[0]) continue; D.d[r] = D.d[r + 1] = D.d[r + FW] = D.d[r + FW + 1] = G[4]; }
    });
    if (n > 3) { e = { x: round(sx / sn / 2 - UW / 2), y: round(sy / sn / 2) - UH + HZ, r: [7, 10, 12, 13][n - 4] }; small(D, eye, e); }
    A.eye[n] = e; A.f[n] = R.Pix.toCanvas(D); yield;
    // the same in the water: upside down, and every tone two steps down
    for (Y = 0; Y < FH; Y++) for (X = 0; X < FW; X++) { c = D.d[(FH - 1 - Y) * FW + X]; RM.d[Y * FW + X] = c === S[4] ? S[1] : c === S[3] ? T[1] : c === S[2] ? T[1] : c === G[4] ? G[2] : c === S[1] || c === T[1] || c === T[0] ? T[0] : c === T[2] ? T[0] : 0; }
    A.r[n] = R.Pix.toCanvas(RM);
  }
  // In the hood: the same water, the same moon, the back of the same head
  function small(D, eye, e) {
    var X, Y, i, x, y, d, c, r = e.r, h = floor(r * 0.7), j, in3;
    for (Y = 0; Y < FH; Y++) for (X = 0; X < FW; X++) {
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
  // the pale water behind him: [first row over the floor, rows, half its width, how far aside]
  var PALE = [[-37, 3, 19, 3], [-34, 5, 27, 0], [-29, 9, 31, -2], [-20, 12, 34, 1], [-8, 9, 38, -1], [1, 4, 30, 2], [5, 2, 20, -3]];
  // the threads of light: [world x, row, length, tone]. Few, long and straight
  var LINE = [[8, -34, 26, 0], [190, -31, 34, 0], [-60, -27, 40, 0], [128, -22, 18, 1], [44, -14, 22, 0], [236, -12, 44, 0], [-20, -6, 30, 0], [150, 5, 30, 1], [12, 10, 40, 1], [260, 14, 36, 0], [-90, 17, 50, 0], [86, 22, 34, 1], [196, 26, 48, 1], [-10, 31, 44, 1], [120, 40, 52, 1], [20, 52, 60, 1]];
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
    A = { f: [], r: [], eye: [], s: -1, t: -9, k: 0, seen: 0, cut: true, held: 0, px: 60, rx: 120, m: [mite(MITE[0]), mite(MITE[1])] }; yield;
    for (var n = 0; n < NS; n++) { yield* form(n); yield; }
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
    g.fillStyle = hex[N[0]]; g.fillRect(0, 0, 180, hz + bot); g.fillStyle = hex[T[0]]; g.fillRect(0, hz - 64, 180, 64);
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
