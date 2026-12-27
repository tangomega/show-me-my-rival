// SHOW ME MY RIVAL 2.0 - the Stage: the blows you land, the ties, and the three (and the ties) that bring the curtain down. R.StageKit: painted boards and small tools, also used by stage_deeds.js.
// He is an actor: every pose is held a beat too long. You are the one who knows where the ropes are: rope, lamp, door, trap, hat.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, K = R.Grit.kit, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, ST = R.Grit.stain, INK = K.INK, T = R.StageKit = R.StageKit || {}, SH = null;
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function tones() { return K.HUES[ST.k > 0.4 ? ST.hue : 0]; }
  function rect(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(h))); }
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  T.tones = tones; T.rect = rect; T.tw = tw; T.mix = mix;

  // ================================================================ poses. sy_ of both: ovation (the arm goes up, chest out, turned to the seats), sink (the arm comes down), low (a deep bow)
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  T.clip = clip;
  var OV = { h: [0.4, 16.8], n: [-0.8, 28.2], b: 1.4, f: [5, 0], g: [-4, 0], a: [-11, 23], s: 206, e: -1, o: [9, 42], oe: 1, fg: 1, y: -34, r: 14 }, OP = { h: [0.2, 11], n: [-0.6, 19.8], b: 1, f: [4, 0], g: [-3, 0], a: [-8, 14.6], s: 206, o: [7, 31], oe: 1, fg: 1, y: -34, r: 12 };
  clip('sy_ovation', [120, 140, 900], { loop: true, loopFrom: 2, fast: 0.08 }, [mix(OV, { o: [15, 27], r: 0 }), mix(OV, { o: [10, 40], r: 10 }), OV], [mix(OP, { o: [11, 19], r: 0 }), mix(OP, { o: [8, 29], r: 8 }), OP]);
  clip('sy_sink', [500, 420, 520, 900], { fast: 0.2 }, [OV, mix(OV, { o: [13, 33], r: 4, b: 0.6 }), mix(OV, { o: [9, 21], h: [0, 16], n: [0.6, 26.8], b: -0.6, a: [-7, 15], s: 236, r: -12, y: -20 }), mix(OV, { o: [4, 14], h: [0, 15.6], n: [2, 25.4], b: -1.4, a: [-4, 13], s: 250, r: -30, y: -10 })]);
  clip('sy_low', [140, 160, 900], { loop: true, loopFrom: 2, fast: 0.08 }, [mix(OV, { o: [14, 25], y: 0, r: 0 }), { h: [-2, 15], n: [5, 22.6], b: -0.8, f: [8, 0], g: [-6, 0], a: [-10, 20], s: 160, e: 1, o: [10, 14], of: 1, fg: 1, r: -26 }, { h: [-4, 13.6], n: [7.6, 16.4], b: -1.5, f: [10, 0], g: [-7, 0], a: [-13, 19], s: 164, e: 1, o: [9, 5], of: 1, fg: 1, r: -52 }],
    [mix(OP, { o: [10, 18], y: 0, r: 0 }), { h: [-1.4, 10], n: [3.6, 16.4], b: -0.6, f: [6, 0], g: [-4, 0], a: [-8, 14], s: 168, e: 1, o: [8, 9], of: 1, fg: 1, r: -20 }, { h: [-3, 9.4], n: [5.4, 11.8], b: -1.1, f: [7, 0], g: [-5, 0], a: [-10, 13.4], s: 172, e: 1, o: [7, 3], of: 1, fg: 1, r: -44 }]);
  // you die, beautifully: the hand to the heart, the hand to the brow, once round, one knee, gone; and one foot that is not finished yet
  clip('sy_die', [160, 260, 180, 200, 240, 160, 180, 160, 500], { fast: 0.1 }, null, [
    { h: [-1, 10.6], n: [2, 18.4], b: -1.2, f: [5, 0], g: [-5, 0], a: [-6, 10], s: 220, o: [4, 14], of: 1, fg: 1, r: -14 }, { h: [0.4, 10.8], n: [-3.4, 18.8], b: 2, f: [6, 0], g: [-4, 0], a: [-10, 12], s: 226, o: [-1, 25.6], oe: 1, of: 1, r: 30 },
    { h: [0, 10.4], n: [-1, 19], b: 0.6, f: [-3, 0], g: [5, 0], a: [-9, 15], s: 196, o: [7, 25], r: 10, y: 170 }, { h: [-2, 7], n: [-2, 15.6], b: 1.2, f: [6, 0], g: [-7, 0], a: [-10, 9], s: 200, o: [5, 23], fg: 1, r: 26, y: 340 },
    { h: [-3, 2.4], n: [-12, 3.4], b: 0.8, f: [8, 0], g: [6, 0], k: [1, 1], a: [-19, 1.2], s: 180, o: [-12, 13], fg: 1, r: 60, y: 350 }, { h: [-3, 2.2], n: [-12.4, 2.4], f: [10, 0], g: [7, 0], a: [-19, 1], s: 180, o: [-8, 1], r: 76, y: 350 },
    { h: [-3, 2.2], n: [-12.4, 2.4], f: [9, 8], g: [7, 0], a: [-19, 1], s: 180, o: [-8, 1], r: 76, y: 350 }, { h: [-3, 2.2], n: [-12.4, 2.4], f: [10, 0], g: [7, 0], a: [-19, 1], s: 180, o: [-8, 1], r: 76, y: 350 }, { h: [-3, 2.2], n: [-12.4, 2.4], f: [10, 0], g: [7, 0], a: [-19, 1], s: 180, o: [-8, 1], r: 76, y: 350 }]);
  // a stage sword: it goes into its own hilt. in, out again before the mask, in with one finger
  var TH = { h: [4, 12], n: [10, 21.8], b: 0.2, f: [13, 0], g: [-13, 0], a: [21, 21.4], s: -4, o: [-8, 24], fg: 1, r: -4 };
  clip('sy_toy', [150, 120, 600, 260, 120, 420, 160, 420], { fast: 0.06 }, [TH, mix(TH, { l: 9 }), mix(TH, { l: 3, r: -12 }), { h: [0, 15.6], n: [1, 26.6], f: [5, 0], g: [-5, 0], a: [9, 24], s: 84, l: 3, o: [3, 18], r: -6 }, { h: [0, 15.6], n: [1, 26.6], f: [5, 0], g: [-5, 0], a: [9, 23], s: 84, l: 20, o: [4, 20], r: 6 },
    { h: [0, 15.6], n: [1, 26.6], f: [5, 0], g: [-5, 0], a: [9, 23], s: 84, l: 20, o: [8.6, 40], oe: 1, fg: 1, r: 14 }, { h: [0, 15.6], n: [1, 26.6], f: [5, 0], g: [-5, 0], a: [9, 23], s: 84, l: 4, o: [8.6, 32], oe: 1, r: 4 }, { h: [0, 15.6], n: [0.4, 26.8], f: [5, 0], g: [-5, 0], a: [9, 22], s: 84, l: 4, o: [8, 31], oe: 1, r: -4 }]);
  // the same body without its hat
  (function () { var no = { u: [1, 0, 0] }, B = { h: [0, 15.8], n: [0.6, 27], f: [5, 0], g: [-4, 0], a: [9, 15], s: -60 }; function off(l) { return l.map(function (p) { return mix(p, no); }); }
    clip('sy_bare', [400, 160, 160, 700], { fast: 0.12 }, off([B, mix(B, { o: [6, 34], oe: 1, r: 6 }), mix(B, { o: [3, 40], oe: 1, fg: 1, r: 10 }), mix(B, { o: [0, 41], oe: 1, fg: 1, r: 14 })]));
    clip('sy_barecut', [170, 60, 90, 220, 260], { contact: 2, fast: 0.08, snap: [0.5, 0, 0.5, 0.3, 0] }, off(V7.ac_lunge || [V7.thrust[0], V7.thrust[1], V7.thrust[1], V7.thrust[1], V7.thrust[2]]));
    clip('sy_baregut', [70, 120, 260, 300, 300], { fast: 0.02 }, off([V7.hit[1], V7.hit[1], V7.stagger[0], V7.stagger[1], V7.stagger[2]])); }());
  // you: the arms open. Well then
  clip('sy_open', [180, 900], { loop: true, loopFrom: 1, fast: 0.1 }, null, [{ h: [0, 10.8], n: [0.4, 19.6], f: [4, 0], g: [-4, 0], a: [-7, 12], s: 238, o: [8, 14], fg: 1, r: 4 }, { h: [0, 11], n: [-0.4, 19.8], b: 0.8, f: [4, 0], g: [-4, 0], a: [-10, 13], s: 232, o: [10, 17], fg: 1, r: 8 }]);
  clip('sy_finger', [120, 90, 500], { contact: 1, fast: 0.06 }, null, [{ h: [-1, 10.8], n: [0, 19.6], f: [5, 0], g: [-4, 0], a: [-7, 11], s: 226, o: [6, 18], of: 1, r: 4 }, { h: [1.6, 10.6], n: [4, 19.2], f: [6, 0], g: [-5, 0], a: [-6, 11], s: 226, o: [17, 21], of: 1, r: 4 }, { h: [1.6, 10.6], n: [4, 19.2], f: [6, 0], g: [-5, 0], a: [-6, 11], s: 226, o: [17.6, 21.4], of: 1, r: 8 }]);
  // he turns round to the seats, his back to us, both arms wide (sy_seats; sy_seatsb without the hat), and the arms come down (sy_drop, sy_dropb)
  (function () { var A = { h: [0, 16.4], n: [-0.4, 28.2], b: 1.2, f: [5, 0], g: [-5, 0], a: [13, 37], s: 62, e: 1, o: [-13, 37], oe: 1, fg: 1, y: 112, r: 12 }, D = mix(A, { h: [0, 15.8], n: [1, 26.6], b: -0.6, a: [7, 15.6], s: -72, o: [-8, 16], y: 104, r: -14 });
    [['', [1, 1, 0, 160]], ['b', [1, 0, 0]]].forEach(function (q) { var u = { u: q[1], of: 0 }; clip('sy_seats' + q[0], [110, 150, 460, 460], { loop: true, loopFrom: 2, fast: 0.09 }, [mix(A, { y: 60, a: [11, 26], o: [-9, 27], r: 2 }), mix(A, { r: 18 }), A, mix(A, { h: [0, 16.8], n: [-0.6, 28.8], a: [13.4, 38], o: [-13.4, 38], r: 15 })].map(function (p) { return mix(p, u); }));
      clip('sy_drop' + q[0], [260, 260, 420, 700, 700], { loop: true, loopFrom: 3, fast: 0.2 }, [mix(A, { a: [14, 32], o: [-14, 32], r: 6 }), mix(A, { a: [11, 23], s: 0, o: [-12, 24], b: 0.2, r: -2 }), D, mix(D, { n: [1.2, 26.2], r: -20 }), D].map(function (p) { return mix(p, u); })); });
    clip('sy_seatsw', [120, 160, 460, 460], { loop: true, loopFrom: 2, fast: 0.09 }, [mix(A, { y: 60, a: [11, 26], o: [-9, 27], r: 2 }), mix(A, { r: 18 }), A, mix(A, { h: [0, 16.8], a: [13.4, 38], o: [-13.4, 38], r: 15 })]); }());
  // he goes stiff as a board, and falls like one
  clip('sy_board', [150, 200, 240], { fast: 0.03 }, [{ h: [-1, 16], n: [-3, 27.4], f: [3, 0], g: [-1, 0], a: [-7, 14], s: 250, o: [6, 30], fg: 1, r: 10 }, { h: [-6, 14], n: [-14, 22], f: [2, 1], g: [-1, 0], a: [-16, 12], s: 240, o: [-6, 34], fg: 1, r: 30 }, { h: [-12, 7], n: [-23, 9.6], f: [3, 4], g: [0, 1], a: [-20, 3], s: 200, o: [-17, 24], fg: 1, r: 60 }]);

  // ================================================================ painted boards. All openly fake: flat colour, brush, a cut edge, a batten behind
  function sheets() {
    if (SH) return SH; var st = K.st, fl = K.fl, h = K.h, DK = [0, 1, 1, 2, 3, 4, 5], hd;
    function dull(w, h, f) { return K.sheets(w, h, function (x, y, v) { var t = f(x, y, v); return t < 0 ? t : DK[t]; }); }      // a tone darker than the light behind them, so that the bodies stay in front
    function mask(w, h, f) { var c = document.createElement('canvas'), g, d, a = new Uint8Array(w * h), i; c.width = w; c.height = h; g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#fff'; f(g); d = g.getImageData(0, 0, w, h).data; for (i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 120 ? 1 : 0; return a; }
    function breakers(W, HH, pw, ph) {
      var i, n = W / pw + 2 | 0, body = mask(W, HH, function (g) { g.fillRect(0, HH - ph * 0.3, W, HH); for (i = -1; i < n; i++) { var x = i * pw, y = HH - 2, q = ph * (i & 1 ? 0.84 : 0.98); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + pw * 0.22, y - q * 0.1, x + pw * 0.24, y - q * 0.85, x + pw * 0.6, y - q); g.bezierCurveTo(x + pw * 0.86, y - q * 1.04, x + pw * 1.04, y - q * 0.78, x + pw * 0.9, y - q * 0.5); g.bezierCurveTo(x + pw * 0.86, y - q * 0.7, x + pw * 0.72, y - q * 0.74, x + pw * 0.7, y - q * 0.5); g.bezierCurveTo(x + pw * 0.68, y - q * 0.24, x + pw * 0.9, y - q * 0.12, x + pw * 1.14, y); g.fill(); } });
      var ln = mask(W, HH, function (g) { var k, m; g.lineWidth = 1.5; for (i = -1; i < n; i++) for (m = 1; m < 4; m++) { var x = i * pw, y = HH - 2, q = ph * (i & 1 ? 0.84 : 0.98); k = m / 4; g.beginPath(); g.moveTo(x + pw * (0.14 + k * 0.4), y); g.bezierCurveTo(x + pw * (0.27 + k * 0.3), y - q * 0.2, x + pw * (0.28 + k * 0.26), y - q * (0.74 - k * 0.12), x + pw * (0.58 + k * 0.1), y - q * (0.94 - k * 0.16)); g.stroke(); } });
      return dull(W, HH, function (x, y, v) { var i = y * W + x, s = st(x * 2 + v * 11, y + v * 7); if (!body[i]) return -1; if (x && !body[i - 1] || x < W - 1 && !body[i + 1] || y && !body[i - W]) return 0; if (y > 4 && !body[i - W * 4] || x < W - 4 && !body[i + 3]) return s < 0.12 ? 4 : 6; if (ln[i]) return s > 0.12 ? 0 : 3; return s > 0.76 ? 5 : s < 0.22 ? 2 : 4; });
    }
    SH = {
      // rows of breakers, sawn out of one long board: they lean over, a white lip, three strokes of the brush in each
      wave: breakers(256, 66, 64, 58), low: breakers(256, 44, 52, 40), foam: breakers(256, 28, 40, 26),
      // the city gate: two towers and a wall between, one doorway cut right through
      gate: dull(134, 160, function (x, y, v) {
        var c = x - 67, a = M.abs(c), tower = a > 38, top = tower ? 6 : 34, hole = K.lancet(c, y, 17, 122, 26), m = K.md(x + (tower ? 0 : 5), 12); if (hole > 0 && y > 98) return -1; if (y < top + 7 && y >= top && m > 6) return -1; if (y < top) return -1;
        if (hole > -3 && y > 94) return 0; if (y < top + 2 || a > 65 || (a > 36.5 && a < 38.5)) return 0; if (tower && y > 40 && y < 62 && M.abs(a - 52) < 4) return 0; if (y === (tower ? 24 : 46) || y === (tower ? 25 : 47)) return 0;
        var r = M.floor(y / 11), b = K.md(x + (r & 1) * 9, 18), s = st(M.round(x * 0.8) + v * 27, y * 2 + v * 19), f = fl(x + v * 21, y + 40); if ((K.md(y, 11) < 1 || b < 1) && f > 0.42) return 1; return s > 0.8 ? 5 : s < 0.2 ? 3 : tower ? 4 : 5;
      }),
      // its back: canvas on a frame
      back: K.sheets(134, 160, function (x, y, v) { var c = x - 67, hole = K.lancet(c, y, 17, 122, 26); if (hole > 0 && y > 98) return -1; var a = M.abs(c), bar = a > 60 || y < 14 || y > 152 || M.abs(y - 82) < 4 || M.abs(M.abs(c) * 1.2 - (y - 14)) < 3; if (a > 65.5 || y < 9) return y < 7 ? -1 : 0; return bar ? (fl(x * 3 + v * 9, y) > 0.6 ? 5 : 4) : st(x + v * 23, y * 2) > 0.8 ? 3 : fl(x + v * 5, y) < 0.25 ? 1 : 2; }),
      // a bare tree, sawn out of a plank
      tree: [0, 1, 2].map(function (n) { return dull(74, 176, function (x, y, v) {
        var c = x - 37 + M.sin(y / 23 + n * 2) * 4, w = 4 + (y > 150 ? (y - 150) * 0.28 : 0) - (y < 60 ? (60 - y) * 0.04 : 0), on = y > 18 && M.abs(c) < w, i, bx, by, d, s; for (i = 0; i < 7 && !on; i++) { by = 34 + i * 15 + h(i, n, 7) * 8; s = (i + n) & 1 ? 1 : -1; bx = c * s; d = by - bx * (0.7 + h(i, n, 8) * 0.8) - bx * bx * 0.012; if (bx > 0 && bx < 15 + h(i, n, 9) * 18 && M.abs(y - d) < 2.6 - bx * 0.06) on = true; }
        if (!on) return -1; return M.abs(c) > w - 1.4 && M.abs(c) < w ? 0 : fl(x + v * 19, y) > 0.72 ? 5 : st(x * 3 + v * 13, y) > 0.66 ? 4 : 3;
      }); })
    };
    // your hand as a shadow, 150 x 250: ink laid on with a dry brush. [open, two fingers that pinch]; the tips meet at 116, 104
    hd = [[[[66, 66], [102, 52], [142, 46], 13, 5], [[64, 58], [100, 30], [138, 18], 13, 5], [[56, 54], [84, 18], [108, 2], 12, 5], [[46, 58], [58, 26], [70, 8], 10, 4], [[58, 98], [88, 112], [116, 120], 14, 6]],
      [[[66, 66], [100, 48], [122, 66], [117, 103], 13, 5], [[62, 58], [100, 30], [132, 36], [140, 54], 13, 5], [[56, 54], [88, 14], [120, 14], [134, 28], 12, 5], [[46, 58], [64, 18], [90, 4], [106, 8], 10, 4], [[58, 98], [88, 110], [115, 107], 14, 5]]];
    SH.hand = hd.map(function (F) { var a = mask(150, 250, function (g) { function lim(l) { var n = l.length - 2, w0 = l[n], w1 = l[n + 1], i, j, u, k; for (i = 0; i + 1 < n; i++) for (j = 0; j < 30; j++) { u = j / 30; k = (i + u) / (n - 1); g.beginPath(); g.arc(l[i][0] + (l[i + 1][0] - l[i][0]) * u, l[i][1] + (l[i + 1][1] - l[i][1]) * u, (w0 + (w1 - w0) * k) / 2 * (1 + 0.16 * M.sin(k * 9)), 0, 7); g.fill(); } } lim([[-20, 262], [20, 170], [38, 116], 46, 27]); lim([[38, 118], [52, 90], [58, 72], 30, 38]); F.forEach(lim); });
      return K.sheets(150, 250, function (X, Y, v) { var x = X & ~1, y = Y & ~1, q = fl(x + v * 23, y), z = st(x * 3 + v * 17, y + v * 11), i = x + M.round((q - 0.5) * 7), j = y + M.round((z - 0.5) * 7), in3; if (i < 0 || j < 0 || i > 149 || j > 249 || !a[j * 150 + i]) return -1; in3 = x > 4 && a[y * 150 + x - 4] && a[y * 150 + M.min(149, x + 4)]; if (z > 0.93 && y > 120) return -1; return in3 && z > 0.86 ? 1 : in3 && z > 0.82 && q > 0.6 ? 2 : 0; }); });
    // somebody under a cloth, 88 x 46: a back, a head before it, the folds run off them. No outline
    SH.lump = K.sheets(88, 46, function (x, y, v) { var c = x - 44, Y = 45 - y, f = fl(x + v * 21, y), s = st(x * 2 + v * 19, M.round(y * 0.6)); function b(m, w, h) { var u = (c - m) / w; return u * u < 1 ? h * (1 - u * u) * (1 - 0.3 * u * u) : 0; } var H = M.max(b(9, 30, 33), b(-17, 14, 22), b(26, 18, 13), b(-6, 38, 11)) + (K.big(x, v * 9, 7) - 0.5) * 5 + (f - 0.5) * 3, m = c < -7 ? -17 : 9, p, t; if (Y > H || Y < 1 + K.h(x / 5 | 0, v, 3) * 3) return -1;
      p = K.md(M.atan2(c - m, H * 0.5 + 16 - Y * 0.3) * 4.4 + (K.big(x, y, 11) - 0.5) * 0.7 + 9, 1); t = p < 0.14 ? 0 : p < 0.3 ? 1 : p < 0.55 ? 2 : p < 0.8 ? 3 : 2; if (Y > 14 && c < m + 9 && p > 0.3) t++; if (Y < 6) return s > 0.6 ? 5 : 4; if (H - Y < 6 && c < m + 5) t++; if (c > m + 14 && t > 0) t--; if (s > 0.84) t++; if (s < 0.14 && t) t--; return M.min(5, t); });
    // the curtain: heavy folds, a torn hem with a cord in it. As wide as the picture and more
    SH.cur = K.sheets(220, 300, function (x, y, v) { var w = x + M.sin(y / 60 + x * 0.02) * 5, p = K.md(w, 26) / 26, hem = 286 + h(M.floor(x / 5), v, 3) * 7 + M.sin(x / 7) * 3, s = st(x * 2 + v * 19, M.round(y * 0.5)), q = p < 0.12 ? 0 : p < 0.3 ? 1 : p < 0.52 ? 2 : p < 0.66 ? 3 : p < 0.8 ? 2 : 1; if (y > hem) return -1; if (y > hem - 3) return 0; if (y > hem - 9) return s > 0.6 ? 5 : 4; if (s > 0.86 && q) return q + 1; return s < 0.13 && q ? q - 1 : q; });
    return SH;
  }
  T.sheets = sheets;
  // A board on its foot at x, fy + z. a: 0 stands, 1 lies on its face towards you; swing: it leans to the side by that many pixels at the top. q: { s (sheets), b (its back), x, z, y (above the floor), a, swing, flip }
  // away: 0..1 it goes down to the back instead, and a strip of wreck stays; hole [x, up, r]: somebody went through it
  T.board = function (g, ox, fy, q) {
    if (q.away !== undefined) { var c0 = q.s[M.floor(R.Engine.time * 6) % 3].get(ST.k > 0.4 ? ST.hue : 0), H = M.max(9, c0.height * M.cos(q.away * PI / 2)), i0, a0, r0; g.drawImage(c0, M.round(q.x - ox - c0.width / 2), M.round(fy + (q.z || 0) + (q.y || 0) - H), c0.width, M.round(H));
      if (q.hole && q.away < 0.9) for (i0 = 0; i0 < 2; i0++) { g.fillStyle = R.Pal.hex[tones()[i0 ? 0 : 6]]; g.beginPath(); for (a0 = 0; a0 < 22; a0++) { r0 = q.hole[2] * (i0 ? 0.88 : 1.05) * (0.7 + 0.5 * K.h(a0, 4, 33)); g.lineTo(M.round(q.hole[0] - ox + M.cos(a0 / 22 * PI * 2) * r0 * 0.8), M.round(fy - (q.hole[1] + M.sin(a0 / 22 * PI * 2) * r0) * H / c0.height)); } g.fill(); } return; }
    var v = M.floor(R.Engine.time * 6) % 3, hue = ST.k > 0.4 ? ST.hue : 0, over = q.a > 0.62, S0 = (over && q.b ? q.b : q.s)[v], cv = S0.get(hue), w = S0.w, h = S0.h, x = q.x - ox, y0 = fy + (q.z || 0) + (q.y || 0), a = (q.a || 0) * PI / 2, up = M.cos(a), dn = M.sin(a) * 0.34, sc, i, n, y, u, last = null;
    if (x < -w && x > 180 + w) return;
    if (!q.a && !q.swing) { g.drawImage(cv, M.round(x - w / 2), M.round(y0 - h)); return; }
    n = h; for (i = 0; i < n; i += 1) {                             // row by row from the foot up; rows that fall on one another are drawn once
      u = i / n; y = M.round(y0 - u * h * (up - dn)); if (y === last) continue; sc = 1 + u * M.sin(a) * 0.3; var j = last === null ? 1 : M.max(1, M.abs(y - last)); g.drawImage(cv, 0, h - 1 - i, w, 1, M.round(x - w / 2 * sc + (q.swing || 0) * u * u), M.min(y, y - (up > dn ? 0 : j - 1)), M.round(w * sc), j); last = y;
    }
  };
  // a rope from the flies. sway: how far its lower end hangs out
  T.rope = function (g, x, y0, y1, sway, t) { var m = tones(), n = M.max(4, M.ceil((y1 - y0) / 3)), i, u; for (i = 0; i <= n; i++) { u = i / n; rect(g, INK, x + u * u * sway - 2 + M.sin(u * 7 - t * 20) * (sway ? 1.4 : 0), y0 + (y1 - y0) * u, 4, 4); } for (i = 0; i <= n; i++) { u = i / n; rect(g, m[i & 1 ? 5 : 3], x + u * u * sway - 1 + M.sin(u * 7 - t * 20) * (sway ? 1.4 : 0), y0 + (y1 - y0) * u, 2, 3); } };
  // a footlight: a tin shell, its mouth to the stage. on: it burns
  T.lamp = function (g, x, y, on, a) { var m = tones(), i, w; if (a) { g.save(); g.translate(M.round(x), M.round(y)); g.rotate(a); x = y = 0; } rect(g, INK, x - 6, y - 7, 12, 10); rect(g, m[2], x - 5, y - 6, 10, 8); rect(g, m[4], x - 5, y - 6, 10, 1); rect(g, m[0], x - 3, y - 4, 6, 3); if (on) { rect(g, m[6], x - 4, y - 8, 8, 3); if (on > 1) for (i = 0; i < 9; i++) { w = 4 + i * 1.6; rect(g, m[i < 4 ? 6 : 5], x - w / 2 + K.h(i, M.floor(R.Engine.time * 12), 4) * 3 - 1, y - 10 - i * 2, w, i % 3 === 2 ? 1 : 2); } } if (a) g.restore(); };
  // his hat: a wide black brim with an edge of bone, a plume that streams. s: which way it looks; a: how far it is tipped
  T.hat = function (g, x, y, s, a, t, big) {
    var m = tones(), i, u, k = big || 1, c = M.cos(a || 0), n = M.sin(a || 0); function at(px, py, w, h, col) { px *= s; rect(g, col, x + (px * c - py * n * s) * k - w * k / 2, y + (px * n * s + py * c) * k - h * k / 2, w * k, h * k); }
    for (i = 0; i < 12; i++) { u = i / 11; at(-3 - u * 17, -6 - M.sin(u * PI) * 7 + M.sin((t || 0) * 5 - u * 4) * 1.6 * u, 4 + M.sin(u * PI) * 3, 5, INK); } for (i = 0; i < 12; i++) { u = i / 11; at(-3 - u * 17, -6 - M.sin(u * PI) * 7 + M.sin((t || 0) * 5 - u * 4) * 1.6 * u, 3, 2 + M.sin(u * PI) * 1.6, m[i & 1 ? 5 : 4]); }
    for (i = -9; i <= 9; i++) at(i, -M.abs(i) * 0.12 - (i > 5 ? (i - 5) * 0.7 : 0), 2, 4, INK); for (i = -9; i <= 9; i++) at(i, -1.6 - M.abs(i) * 0.12 - (i > 5 ? (i - 5) * 0.7 : 0), 2, 1, m[5]); at(0, -4, 10, 5, INK); at(0, -4, 8, 4, m[1]); at(0, -2.4, 9, 1, m[4]);
  };
  // your hood on a stick, seen from the side: brown cloth, two pins of light for eyes. lean: it is hit
  var CL = K.P.wood;
  T.hood = function (g, x, y, s, lean, t) { var i, w, q; for (i = 0; i < 26; i++) { rect(g, INK, x + lean * (26 - i) / 40 - 1.5, y - 1 - i, 3, 1); rect(g, K.P.bone[3], x + lean * i / 60, y - 1 - i, 1, 1); } for (q = 0; q < 2; q++) for (i = 0; i < 21; i++) { w = (i < 6 ? 3 + i : i < 9 ? 7 : 6 + (i - 8) * 0.55) + (i > 16 ? M.sin(i * 3 + t * 9) : 0); rect(g, q ? CL[i % 5 === 3 ? 1 : i < 3 ? 3 : 2] : INK, x + lean * (31 - i) / 34 - w * 0.5 - (q ? 0 : 1), y - 33 + i, w + (q ? 0 : 2), q ? 1 : 2); } rect(g, INK, x + lean * 0.8 + s * 1 - 2, y - 30, 5, 5); rect(g, K.P.bone[5], x + lean * 0.8 + s * 2 - 1, y - 28, 1, 1); rect(g, K.P.bone[5], x + lean * 0.8 + s * 2 + 1, y - 28, 1, 1); };
  // the light: it goes to x with the clack of a switch, or glides there
  T.spot = function (S, x, r, sec) { var o = S.o; o.spotFast = 99; if (o.spotX === null || o.spotX === undefined) o.spotX = S.mid; if (sec) { tw(o, 'spotX', x, sec, 'io'); if (r) tw(o, 'spotR', r, sec, 'io'); } else { tw(o, 'spotX', x, 0); if (r) tw(o, 'spotR', r, 0); H.sfx('lamp_on', 0.8); } };
  T.out = function (S) { H.sfx('lamp_off', 0.7); S.kit.black(1); };
  T.clap = function (p, v) { if (T.S) { T.S.o.clap = 1; T.S.o.spotFast = T.S.o.spotFast || 7; } H.sfx('seal', 2.3 * (p || 1), 0.55 * (v || 1)); H.sfx('crack', 0.55 * (p || 1), 0.5 * (v || 1)); };
  T.bang = function (S, x, v) { var k = S.kit; H.sfx('door_burst', 0.55 + M.random() * 0.2, v); H.sfx('seal', 0.5, v); k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(x - 34, -90, true, 8); k.puff(x + 34, 90, true, 8); k.puff(x, -30, true, 14); k.burst('ash', x, 2, 12 * v | 0, -PI / 2, 2.8, 1.4); };
  // his hat with the opening to him and the crown to us: a round black brim, the plume hangs out of it
  T.hatFace = function (g, x, y, t) { var m = tones(), v = M.floor(t * 6) % 3, i, a, r, u; for (i = 0; i < 13; i++) { u = i / 12; r = 1.4 + M.sin(u * PI) * 2.4; rect(g, INK, x + 5 + M.sin(u * 2.6) * 6 - r - 1, y + 2 + u * 17, r * 2 + 2, 2); } for (i = 0; i < 13; i++) { u = i / 12; r = 0.6 + M.sin(u * PI) * 1.8; rect(g, m[i % 3 ? 4 : 5], x + 5 + M.sin(u * 2.6 + M.sin(t * 2) * 0.1) * 6 - r, y + 2 + u * 17, r + (i & 1), 1); }
    for (i = -9; i <= 9; i++) { a = M.sqrt(100 - i * i) * 1.02 + K.h(i, v, 5) * 1.2; rect(g, INK, x - a, y + i * 0.92, a * 2, 1); if (K.h(i, v, 6) > 0.2) rect(g, m[5], x - a, y + i * 0.92, 1, 1); if (K.h(i, v, 7) > 0.45) rect(g, m[4], x + a - 1, y + i * 0.92, 1, 1); } for (i = -4; i <= 4; i++) { a = M.sqrt(20 - i * i); rect(g, m[1], x - a, y - 1 + i, a * 2, 1); rect(g, m[4], x - a, y - 1 + i, 1, 1); if (i === 4) rect(g, m[4], x - a, y + 3, a * 2, 1); } };
  // what the last blow was goes from the picture again; the end needs no words
  T.hush = function (S, sec) { R.Engine.co(function* () { yield sec; var c = R.Scenes.nfight; if (c.stage === S && S.finish) c.line = null; }); };
  // small things all of these moves need
  function add(cell, id, who, flags, fn) { F.add('stage', cell, id, who, flags, function* (c, A, L, d, S) { T.S = S; var f0 = c.fire; c.fire = function () { var o = S.o, s = o.shadow; if (s) { o.shadow = 0; R.Engine.co(function* () { yield 0.3; if (!S.finish && !o.shOff) o.shadow = 1; }); } return f0.apply(c, arguments); }; S.o.shOff = false; try { yield* fn(c, A, L, d, S, S.kit, S.fx); } finally { var o = S.o; S.st.empty = false; o.shadow = 1; o.shOff = false; o.shLag = 0.16; o.spotFast = 7; o.foot = 1; if (!S.finish) { o.spotX = null; o.spotR = 74; } } }); }
  var near = H.near, jump = H.jump, loose = H.loose, rad = H.rad, sfx = H.sfx;
  function chips(S, x, y, n, d) { S.st.fx.burst('shard', x, y, n, { dir: d > 0 ? -0.5 : PI + 0.5, spread: 2, speed: 1.7, colors: [K.P.bone[4], K.P.bone[3], INK, K.P.bone[5]] }); }
  // over the boards on heels or back: hollow knocks, splinters
  function* drag(S, L, x, t, ease) { var k = S.kit, n = M.max(2, M.round(t / 0.07)), i; x = H.cl(x, 24, 336); k.go(L, x, t, ease || k.eOut); L.skid = t; for (i = 0; i < n; i++) { sfx('seal', 0.7 + i * 0.05, 0.3); k.puff(L.x, H.sgn(x - L.x) * 40, i % 2 === 0); yield t / n; } }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 30 + 26 * v, 0.22, 0.3, 11, 4); k.puff(x - 12, -80, true); k.puff(x + 12, 80, true); k.shake(1.5 + 3 * v); k.kick(0, 4 * v); sfx('land', 0.55); sfx('seal', 0.42, 0.9); }
  function come(S, A, x) { var k = S.kit, t = M.max(0.2, M.abs(x - A.x) / 280); A.land = ''; A.trail = 0; A.flip = x < A.x; k.play(A, 'sprint'); k.go(A, x, t, k.eLin); }
  function X(n) { return G.EXTRA[n] ? n : n === 'ac_sink' ? 'sy_sink' : 'sy_ovation'; }                                        // his body for this room brings poses of its own
  T.X = X; T.chips = chips; T.drag = drag; T.thud = thud;

  // ================================================================ STRIKE against his FEINT: the storm

  // You cut the rope. The painted sea drops round him, and you come along on its crest
  add('S', 'sea', 'p', 'h', function* (c, A, L, d, S, k, q) {
    var x0 = A.x, rx = x0 - d * 40, sh = sheets(), w = [{ z: -3, y: -330, u: 0, a: 0, s: sh.wave }, { z: 7, y: -330, u: 30, a: 0, s: sh.low }, { z: 17, y: -330, u: 11, a: 0, s: sh.foam }], r = { cut: 0 }, n, i, x, ride = false, holeAt = null, v0 = d;
    function row(g, ox, fy, b) { if (b.y < -320) return; T.board(g, ox, fy, { s: b.s, x: S.mid + b.u, z: b.z, y: b.y, a: b.a }); }
    q.back.push(function (g, ox, fy, t) { if (r.cut < 2) T.rope(g, rx - ox + (r.cut ? -d * 6 : 0), fy - 260, fy - (r.cut ? 60 + r.cut * 90 : 16), r.cut ? -d * 20 : 0, t); row(g, ox, fy, w[0]); });
    q.front.push(function (g, ox, fy) { row(g, ox, fy, w[1]); row(g, ox, fy, w[2]); if (holeAt && w[1].y > -4) { g.fillStyle = R.Pal.hex[tones()[6]]; K.torn(g, holeAt - ox, fy - 8, 16); g.fill(); g.fillStyle = R.Pal.hex[INK]; K.torn(g, holeAt - ox, fy - 8, 13); g.fill(); } });
    q.hook = function () { var t = S.st.clock; w[0].u = M.sin(t * 5) * 13; w[1].u = 30 + M.sin(t * 5 + 2) * 15; w[2].u = 11 + M.sin(t * 5 + 4) * 17; };
    near(S, 1.15); k.play(L, 'tell_F', 0.16, 0, 3); k.play(A, 'sway', 0.2, 0, 1); k.go(A, rx + d * 14, 0.26, k.eOut); yield 0.14; k.cut(L, 'thrust', 0.14); k.go(L, L.x - d * M.min(48, M.abs(L.x - x0) - 26), 0.18, k.eIn); yield 0.15; k.line(L.x - d * 30, -25, L.x - d * 74, -25, 3, 0.14); sfx('whoosh_f', 1.3); k.play(L, 'sy_low', 0.3, 0, 1);
    yield 0.06; A.flip = d > 0; k.cut(A, 'slash2', 0.09); yield 0.09; k.arc(A, 1, 28, 1); k.spark(rx, -34, 12, -PI / 2, 2.4, 200, 23, 22); r.cut = 0.4; tw(r, 'cut', 2, 0.3, 'in'); sfx('string', 0.6); sfx('yank', 1.4); sfx('wheel_arm', 1.4, 0.8); k.hold(0.05); A.flip = d < 0; k.play(A, 'land', 0.2); near(S, 1);
    yield 0.1; k.play(L, 'tell_G', 0.22, 0, 1); sfx('thunder', 1.5, 0.7); yield 0.06;                                              // tin thunder. He looks up
    for (n = 0; n < 3; n++) { tw(w[n], 'y', 0, 0.16, 'in'); yield n ? 0.09 : 0.16; if (n === 0) k.play(L, 'sway', 0.4, 0, 1); T.bang(S, S.mid + (n - 1) * 34, 0.55 + n * 0.15); }
    sfx('splash', 0.6, 0.9); k.play(L, 'tell_G', 0.3, 1, 3); yield 0.1;
    k.play(A, 'leap', 0.1); sfx('leap', 1.1); k.hop(A, A.x + d * 16, 20, 0.2, -36); A.trail = 0.3; yield 0.2; A.airborne = false; k.halt(A); k.play(A, 'slide'); x = L.x - d * 34; k.go(A, x, 0.36, k.eIn); sfx('gust', 0.8); near(S, 1.1);      // a crest under your heels
    for (n = 0; n < 6; n++) { A.y = -36 - M.sin(n / 5 * PI) * 9; k.spark(A.x - d * 8, A.y, 5, rad(d, PI + 0.6), 0.9, 160, 23, 22); sfx('splash', 1.1 + n * 0.1, 0.35); if (n === 3) k.play(L, 'tell_G', 0.2, 0, 3); yield 0.06; }
    k.play(A, 'leap', 0.06); k.lift(A, -66, 0.12, k.eOut); k.go(A, L.x - d * 24, 0.16, k.eLin); yield 0.1; k.pose(A, 'tell_S', 3); k.ts(0.3); yield 0.03; k.ts(1); k.cut(A, 'strike', 0.08); k.lift(A, -2, 0.08, k.eIn); yield 0.08; H.ground(A, k); k.line(A.x + d * 12, -100, A.x + d * 26, -4, 7, 0.2); k.arc(A, 0, 40, 1);
    H.land(c, S, d); thud(S, L.x, 0.8); sfx('crack', 0.6); k.play(L, 'launch', 0.24, 1, 4); holeAt = L.x + d * 14; chips(S, holeAt, -20, 22, d); sfx('guard_break', 1.4, 0.6); k.hop(L, L.x + d * 34, 16, 0.26); near(S, 1.05); yield 0.2;      // out through the third row: it keeps his shape
    yield 0.06; H.ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.6); k.play(A, 'land', 0.24); yield* drag(S, L, L.x + d * 18, 0.2); k.play(L, 'tumble', 0.3, 2, 4); yield 0.14; sfx('wheel_arm', 1.6, 0.5); w.forEach(function (b) { b.a = 0; tw(b, 'y', -340, 0.22, 'in'); }); yield 0.2;
  });

  // You kick a footlight up into his mask, and he goes down the whole row of them on his back, lamp after lamp
  add('S', 'lamps', 'p', '', function* (c, A, L, d, S, k, q) {
    var o = S.o, n, x, i, f = { on: false, x: 0, y: 0, a: 0 }, ray = 0, rx = 0, to; function at(x) { return 9 + M.round((x - 9) / 27) * 27; }
    x = at((A.x + L.x) / 2); if (o.footOut.length) { o.footOut.length = 0; sfx('lamp_on', 0.9); }
    q.front.push(function (g, ox, fy, t) { if (f.on) T.lamp(g, f.x - ox, fy + f.y, 2, f.a); });
    q.back.push(function (g, ox, fy) { if (!ray) return; var m = tones(), i, u, w, n = M.floor(R.Engine.time * 12), X = rx - ox; for (i = 0; i < 260; i += 2) { w = 7 + i * 0.36; rect(g, m[6], X - w - K.h(i, n, 5) * 5, fy - 26 - i, w * 2 + K.h(i, n, 6) * 10, 2); } for (i = 0; i < 60; i++) { u = K.h(i, n, 7) * 2 - 1; w = K.h(i, n, 8) * 200; for (var j = 0; j < 22; j += 2) rect(g, m[i % 5 ? 5 : 3], X + u * (7 + (w + j) * 0.36), fy - 26 - w - j, 1, 2); } });
    near(S, 1.2); k.play(L, 'tell_F', 0.16, 0, 3); k.play(A, 'tell_S', 0.12, 0, 1); yield 0.14; k.cut(L, 'thrust', 0.13); k.go(L, A.x + d * 44, 0.13, k.eIn); yield 0.07; k.play(A, 'slide'); k.go(A, x - d * 16, 0.14, k.eLin); k.lift(A, 20, 0.14, k.eLin); yield 0.06; k.line(L.x - d * 26, -26, L.x - d * 78, -26, 3, 0.16); sfx('whoosh_f', 1.2); sfx('dash', 1.4, 0.6);      // under his point, down to the edge of the stage
    yield 0.08; near(S, 1.3); o.shadow = 0; k.cut(A, 'punt', 0.09); yield 0.09; o.footOut.push(x); f.on = true; f.x = x; f.y = 30; sfx('clank', 1.5); sfx('step', 1.6); tw(f, 'x', L.x - d * 5, 0.12); tw(f, 'y', -36, 0.12, 'out'); tw(f, 'a', d * 7, 0.12); yield 0.12;
    f.on = false; ray = 1; rx = L.x; o.shadow = 0; L.white = 40; k.play(L, 'hit', 0.4, 0, 1); sfx('glass_storm', 1.6, 0.8); sfx('lamp_on', 1.5); k.burst('shard', L.x - d * 6, -36, 16, rad(d, PI), 3, 1.6); k.silhouette(9); k.hold(0.12); near(S, 1.1); yield 0.14;                        // the whole light in one eye
    k.play(L, 'slash2', 0.2); L.flip = d > 0; k.go(L, L.x + d * 8, 0.16); sfx('swing', 0.8); k.play(A, 'crouchland', 0.2, 2, 3); yield 0.1; ray = 0; o.shadow = 1; k.arc(L, 1, 38, 0); yield 0.1; k.play(L, 'strike', 0.16); sfx('swing', 1); yield 0.16; k.arc(L, 0, 36, 0);      // he fights the wrong way, and well
    k.play(A, 'dash'); k.lift(A, 0, 0.12); k.go(A, L.x - d * 30, 0.12, k.eIn); yield 0.12; H.ground(A, k); sfx('tick', 0.6); L.flip = d < 0; k.play(L, 'swept', 0.1); yield 0.05; L.flip = d > 0; k.cut(A, 'spin', 0.08); yield 0.08; k.slash(A.x + d * 8, -22, 34, rad(d, 0), d, 9, 0.6, 1);
    H.land(c, S, d); to = H.cl(L.x + d * 86, 24, 336); k.play(L, 'flung'); L.trail = 0.2; k.hop(L, L.x + d * 12, 14, 0.16, 25); near(S, 1.02); yield 0.16; k.halt(L); L.y = 25; L.airborne = false; k.go(L, to, 0.46, k.eOut); k.play(L, 'flung'); sfx('land', 0.7);      // off his feet, and along the edge like a barrel
    for (n = 0, i = -1; n < 12; n++) { x = at(L.x); if (x !== i && o.footOut.indexOf(x) < 0) { i = x; o.footOut.push(x); sfx('glass_clink', 0.8 + n * 0.09); sfx('lamp_off', 0.8 + n * 0.08, 0.6); k.burst('shard', x, 24, 9, -PI / 2, 1.6, 1.6); k.spark(x, 22, 10, -PI / 2, 1.4, 200, 23, 22); k.shake(2); k.kick(0, 3); } if (n === 8) k.play(L, 'slam', 0.2, 1, 4); yield 0.04; }
    k.play(L, 'tumble', 0.3, 2, 4); k.lift(L, 0, 0.26, k.eIO); come(S, A, L.x - d * 70); S.go(S.mid + d * 22); yield 0.28; H.ground(L, k);
  });

  // He thinks that it is over. He turns to the seats and lets them have him. You do not clap
  add('S', 'ovation', 'p', 'h', function* (c, A, L, d, S, k, q) {
    var x;
    near(S, 1.2); k.play(L, 'tell_F', 0.14, 0, 3); k.play(A, 'tell_S', 0.14, 0, 2); yield 0.14; k.cut(L, 'thrust', 0.12); k.go(L, A.x + d * 46, 0.12, k.eIn); L.trail = 0.1; yield 0.12; H.clang(S, A.x + d * 14, -24, 0.7); sfx('clash_f', 1.2); k.play(A, 'sy_die', 0.62, 0, 4); k.go(A, A.x - d * 14, 0.4, k.eOut); yield 0.26;
    S.o.foot = 0.1; S.o.shadow = 0; S.o.shOff = true; T.spot(S, L.x + d * 6, 40, 0.24); k.play(L, 'sy_seatsw'); L.flip = d > 0; k.go(L, L.x + d * 8, 0.26, k.eIO); sfx('step', 0.6); sfx('bow', 1); near(S, 1.14, (A.x + L.x) / 2); yield 0.24; k.puff(A.x, -20, true); sfx('land', 1.3, 0.5); tw(S.o, 'foot', 1, 0.3, 'io'); sfx('lamp_on', 0.7); sfx('silence', 1, 0.6); yield 0.24;      // his back to you, his arms wide, and the lamps come up for him. Nobody claps
    near(S, 1.2); k.play(A, 'rise', 0.16); A.flip = d < 0; yield 0.14; k.play(A, 'stalk'); k.go(A, L.x - d * 50, 0.22, k.eLin); sfx('step', 1.5, 0.3); yield 0.12; sfx('step', 1.6, 0.3); yield 0.1; k.play(A, 'iaidraw', 0.16, 0, 1); yield 0.14; T.clap(1, 1.2); yield 0.1;
    k.cut(A, 'iaidraw', 0.06); k.go(A, L.x - d * 42, 0.06, k.eIn); yield 0.06; k.line(L.x - d * 50, -6, L.x + d * 50, -46, 6, 0.24); sfx('screen_cut', 1); k.hold(0.08); x = L.flip; H.land(c, S, d); L.flip = x; k.pose(L, 'sy_seatsw', 3); yield 0.06; near(S, 1); k.hop(L, L.x + d * 44, 62, 0.56); L.trail = 0.3; T.spot(S, L.x + d * 40, 40, 0.4); yield 0.28; sfx('silence', 1, 0.4); yield 0.28;      // he flies in his pose, and lands in it
    H.ground(L, k); k.pose(L, 'sy_seatsw', 3); thud(S, L.x, 0.5); k.play(A, 'sheathe', 0.3); yield 0.26; L.flip = d > 0; k.play(L, 'sy_board', 0.26); sfx('crack', 0.7, 0.6); yield 0.24; T.thud(S, L.x + d * 16, 0.9); k.play(L, 'tumble', 0.34, 1, 4); S.go(S.mid + d * 18); yield 0.24;
  });

  // ================================================================ GUARD against his STRIKE: the gate

  // He drives you through the whole city. The gate comes down on both of you, and it has one door
  add('G', 'door', 'p', 'h', function* (c, A, L, d, S, k, q) {
    var sh = sheets(), b = { s: sh.gate, b: sh.back, x: 0, z: -5, y: -330, a: 0, swing: 0 }, n, x0 = A.x, lump = 0, lp = { k: 0.5 }, done = false, dx;
    b.x = x0 - d * 6; q.back.push(function (g, ox, fy) { if (b.y > -320 && b.a < 0.35 && !done) T.board(g, ox, fy, b); });
    q.front.push(function (g, ox, fy, t) { if (b.a < 0.35 || done) return; T.board(g, ox, fy, b); if (!lump) return; var w = M.sin(t * 26) * lump, X = dx - ox, m = tones(), i, cv = sh.lump[M.floor(t * 8) % 3].get(0);      // he is under it: a heap in the canvas, his point and his plume through it
      g.drawImage(cv, M.round(X - 36 + w), M.round(fy + 27 - 34 * lump), 72, M.round(34 * lump)); for (i = 0; i < 34; i++) { rect(g, INK, X + d * (20 + i * 0.3) + w - 1, fy + 8 - i, 3, 1); rect(g, m[6], X + d * (20 + i * 0.3) + w, fy + 8 - i, 1, 1); } T.hat(g, X - d * 16 - w, fy + 6 - 10 * lump, -d, d * 0.3 + w * 0.1, t); });
    near(S, 1.1); tw(b, 'y', 0, 0.2, 'in'); k.play(A, 'tell_G', 0.12, 0, 2); k.play(L, 'tell_S', 0.18, 0, 3); sfx('wheel_arm', 1.2, 0.8); yield 0.2; T.bang(S, b.x, 0.7); sfx('stone', 1.4, 0.5);
    for (n = 0; n < 2; n++) { k.cut(L, n ? 'slash2' : 'strike', 0.12); k.go(L, A.x + d * 42, 0.12, k.eIn); L.trail = 0.1; yield 0.12; k.play(A, n ? 'parry' : 'deflect', 0.14, 0, 1); k.arc(L, n, 32, 0); H.clang(S, A.x + d * 18, -30 - n * 6, 0.45 + n * 0.15); sfx(n ? 'parry' : 'clash_s', 1 + n * 0.2); k.go(A, A.x - d * 4, 0.08); yield 0.1; }
    k.play(L, 'tell_S', 0.16, 0, 3); k.go(L, b.x + d * 58, 0.14); yield 0.16; k.cut(L, 'thrust', 0.1); k.go(L, b.x + d * 47, 0.1, k.eIn); L.trail = 0.2; yield 0.05; k.play(A, 'sway', 0.12, 0, 0); k.go(A, b.x, 0.1); yield 0.05;                        // past you, and into the painted stone
    k.line(L.x - d * 20, -26, L.x - d * 74, -26, 4, 0.16); sfx('crack', 0.7); chips(S, b.x - d * 24, -28, 10, -d); k.hold(0.06); b.swing = -8; tw(b, 'swing', 6, 0.16, 'io'); yield 0.16; tw(b, 'swing', -5, 0.16, 'io'); sfx('yank', 0.6, 0.7); yield 0.14; tw(b, 'swing', 0, 0.12); near(S, 1.0); k.play(L, 'tell_G', 0.4, 0, 1); k.go(L, b.x + d * 46, 0.1); sfx('string', 0.4); yield 0.12;      // it rocks. He looks at it, and he is not in the doorway
    k.play(A, 'sy_open'); A.flip = d < 0; k.go(A, b.x, 0.06); sfx('silence', 1, 0.6); yield 0.1; k.play(L, X('ac_applause'), 0.2, 0, 2); L.flip = d > 0; tw(b, 'a', 1, 0.4, 'in'); sfx('wheel_arm', 0.6); sfx('gust', 0.5); yield 0.2; k.play(L, 'sinking', 0.2); yield 0.2;
    b.a = 1; dx = L.x; L.hidden = true; S.o.shadow = 0; S.o.shOff = true; lump = 0.5; tw(b, 'a', 0.93, 0.06); T.bang(S, b.x, 1); sfx('door_burst', 0.4); sfx('thunder', 1.3, 0.6); k.hold(0.12); k.shake(8); A.y = 0; k.puff(b.x - 60, -120, true); k.puff(b.x + 60, 120, true); k.puff(dx, 60, true, 16); k.puff(dx, -60, true, 16); k.ring(b.x, 6, 90, 0.24, 0.4, 23, 5); yield 0.07; tw(b, 'a', 1, 0.07); yield 0.1;      // you stand where the door was. He does not
    near(S, 1.25, dx - d * 18); tw(lp, 'k', 1, 0.16, 'back'); q.hook = function () { lump = lp.k; }; sfx('curtain', 0.7, 0.8); k.play(A, 'stalk'); A.flip = d < 0; k.go(A, dx - d * 42, 0.14, k.eIO); yield 0.24; k.cut(A, 'punt', 0.12); yield 0.12; k.line(A.x + d * 8, -4, dx + d * 14, -14, 4, 0.16);
    L.x = L.px = dx + d * 4; L.y = 0; H.land(c, S, d); sfx('seal', 0.35); q.hook = null; lump = 0; k.kick(0, 5); L.hidden = false; k.play(L, 'launch', 0.26, 1, 4); chips(S, dx, -8, 26, d); T.bang(S, dx, 0.6); sfx('curtain', 1.4, 0.7); yield 0.05; k.hop(L, dx + d * 40, 18, 0.28); near(S, 1.02); yield 0.27;      // up through the canvas
    H.ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.7); k.play(A, 'land', 0.2); tw(b, 'z', 120, 0.34, 'in'); sfx('curtain', 0.8, 0.5); yield* drag(S, L, L.x + d * 14, 0.2); k.play(L, 'tumble', 0.3, 2, 4); yield 0.16; done = true;
  });

  // You guard with the city wall. His point comes through it three times; then you run him down with it
  add('G', 'wall', 'p', 'h', function* (c, A, L, d, S, k, q) {
    var w = { x: 0, y: -330, a: 0, on: true }, n, pk = [], x, LEN = 84, bump = 0;
    function wall(g, ox, fy, t) {                                  // seen from its edge: canvas to him, laths to you. Turns about its foot
      var m = tones(), i, y, e; if (!w.on || w.y < -320) return; g.save(); g.translate(M.round(w.x - ox), M.round(fy + w.y)); g.rotate(d * w.a); if (d < 0) g.scale(-1, 1); rect(g, INK, -4, -LEN - 1, 10, LEN + 1); rect(g, m[3], -3, -LEN, 4, LEN); rect(g, m[6], 2, -LEN, 3, LEN);
      for (i = 0; i < LEN; i += 11) { rect(g, INK, 2, -i - 1, 3, 1); if ((i / 11 | 0) % 2) rect(g, m[4], 1, -i - 8, 4, 5); } for (i = 0; i < 26; i++) { rect(g, INK, -5 - i * 0.7, -LEN * 0.62 + i * 2 - 1, 4, 4); } for (i = 0; i < 26; i++) rect(g, m[4], -4 - i * 0.7, -LEN * 0.62 + i * 2, 2, 2); for (i = 0; i < 5; i++) rect(g, m[5], 2, -LEN - 6 + i % 2, 3, 6);
      if (bump) { rect(g, INK, -5 - bump, -47, 6, 15); rect(g, m[4], -4 - bump, -45, 4, 11); } pk.forEach(function (p) { rect(g, INK, -4, p.y - 2, 9, 5); if (p.l > 0) { rect(g, INK, -5 - p.l, p.y - 1, p.l + 3, 3); rect(g, m[6], -4 - p.l, p.y, p.l + 3, 1); } }); g.restore();
    }
    q.front.push(function (g, ox, fy, t) { if (w.up) { var X = w.x - ox + d * LEN * M.sin(w.a), Y = fy + w.y - LEN * M.cos(w.a); if (Y > fy - 260) T.rope(g, X, fy - 270, Y + 4, 0, 0); } wall(g, ox, fy, t); }); x = A.x + d * 15; w.x = x;
    near(S, 1.15); k.play(L, 'tell_S', 0.18, 0, 3); k.play(A, 'tell_G', 0.14, 0, 2); sfx('wheel_arm', 1.4, 0.7); yield 0.1; tw(w, 'y', 0, 0.14, 'in'); yield 0.1; k.cut(L, 'strike', 0.09); k.go(L, x + d * 34, 0.09, k.eIn); yield 0.05; T.bang(S, x, 0.6); k.play(A, 'nd_shut', 0.2, 0, 0); k.go(A, x - d * 15, 0.06); yield 0.05; chips(S, x + d * 4, -40, 12, d); sfx('crack', 0.8); k.hold(0.05); w.a = -0.07; tw(w, 'a', 0, 0.12); yield 0.14;      // a wall comes down between you, and you take it by the laths
    near(S, 1.4, x + d * 4); for (n = 0; n < 3; n++) { k.play(L, 'tell_F', 0.1, 2, 3); k.go(L, x + d * 48, 0.09); yield 0.1; k.cut(L, 'thrust', 0.07); k.go(L, x + d * 38, 0.07, k.eIn); yield 0.07; var p = { y: [-33, -15, -26][n], l: 2 }; pk.push(p); tw(p, 'l', 26, 0.03); sfx('curtain', 2.2, 0.7); sfx('whoosh_f', 1.4 + n * 0.1, 0.7); chips(S, x - d * 6, p.y, 6, -d); k.play(A, ['sway', 'leap', 'low'][n], 0.12, 0, n === 1 ? 1 : 0); if (n === 1) k.hop(A, A.x, 20, 0.24); w.a = 0.04; tw(w, 'a', 0, 0.1); k.shake(1.6); yield n === 1 ? 0.2 : 0.13; H.ground(A, k); if (n < 2) { tw(p, 'l', -4, 0.06); yield 0.05; } }      // over the hood, under the boots, past the ear
    near(S, 1.15); k.play(A, 'heave', 0.14, 0, 1); sfx('yank', 0.8); w.a = -0.06; k.go(L, x + d * 30, 0.1); k.play(L, 'caught', 0.14, 0, 1); yield 0.14; p.l = -4; sfx('clang', 1.5, 0.6); sfx('clank', 0.8); k.spark(x, -26, 10, rad(d, 2.6), 1, 200, 23, 22); k.play(L, 'stagger', 0.2, 0, 1); yield 0.08;
    k.play(A, 'nd_shut', 0.3, 1, 2); q.hook = function () { w.x = A.x + d * 15; if (L.x * d < (w.x + d * 13) * d) { L.x = L.px = w.x + d * 13; if (!bump) { bump = 4; sfx('seal', 0.5); sfx('shove', 0.8); L.white = 20; k.play(L, 'skid'); k.shake(3); } } }; k.go(A, A.x + d * 74, 0.5, k.eIn); S.st.top = 'r'; for (n = 0; n < 6; n++) { sfx('step', 0.8 + n * 0.12, 0.8); k.puff(w.x, -d * 60, true); if (bump) k.spark(L.x + d * 6, -1, 4, rad(d, 3.7), 0.8, 170, 23, 21); yield 0.08; }      // and you run
    q.hook = null; k.halt(L); H.land(c, S, d); sfx('door_burst', 0.9, 0.8); k.play(L, 'slam', 0.3, 0, 3); k.go(L, L.x + d * 26, 0.2); near(S, 1.02); k.play(A, 'land', 0.3); tw(w, 'a', PI / 2 - 0.12, 0.24, 'in'); yield 0.24; T.bang(S, w.x + d * 40, 0.9); k.hold(0.08); chips(S, w.x + d * 60, -4, 14, d); L.white = 0; bump = 0; tw(w, 'a', PI / 2 - 0.2, 0.07); yield 0.08; tw(w, 'a', PI / 2 - 0.07, 0.07); yield 0.3;      // flat, with him under it
    k.play(A, 'leap', 0.1); k.hop(A, w.x + d * 14, 16, 0.2, -8); yield 0.2; sfx('seal', 0.6); sfx('step', 0.7); k.play(A, 'land', 0.2); yield 0.12; w.up = true; sfx('string', 0.7); sfx('yank', 1.1, 0.7); A.airborne = false; k.play(A, 'leap', 0.1); k.hop(A, w.x - d * 34, 14, 0.28); A.land = 'land'; yield 0.1; tw(w, 'a', 0, 0.34, 'io'); sfx('wheel_arm', 1.1, 0.8); yield 0.2; k.play(L, 'tumble', 0.4, 2, 4); k.go(L, L.x - d * 20, 0.4, k.eIO); S.go(S.mid + d * 24); yield 0.14; tw(w, 'y', -340, 0.42, 'in'); yield 0.3;      // the stage hands haul it up by its rope. He is still lying there
  });

  // ================================================================ FEINT against his GUARD: the wood

  // The light goes out and comes on. He duels your hood on a stick, and he is very good
  add('F', 'stick', 'p', 'h', function* (c, A, L, d, S, k, q) {
    var o = S.o, x0 = A.x, xs = L.x - d * 50, p = { on: false, l: 0, h: true }, n, m;
    q.front.push(function (g, ox, fy, t) { if (p.on) { if (p.h) T.hood(g, xs - ox, fy, d, p.l * d, t); else { rect(g, INK, xs - ox - 2, fy - 22, 4, 22); rect(g, K.P.bone[4], xs - ox - 1, fy - 21, 2, 21); } } });
    near(S, 1.15); k.play(L, 'guard', 0.24, 0, 2); k.play(A, 'tell_S', 0.16, 0, 3); k.go(A, xs, 0.18, k.eOut); T.spot(S, xs + d * 14, 52, 0.18); yield 0.24; T.out(S); yield 0.12; sfx('step', 1.6, 0.4); p.on = true; A.hidden = true; k.halt(A); A.x = A.px = L.x + d * 48; A.flip = d > 0; yield 0.12; sfx('string', 1.7, 0.3); yield 0.1;
    k.black(0); o.shadow = 0; o.shOff = true; T.spot(S, xs + d * 16, 40); near(S, 1.35, xs + d * 24); k.play(L, 'guard', 0.2, 2, 3); yield 0.26; sfx('bow', 1.1); k.play(L, 'tell_S', 0.16, 0, 3); yield 0.16;
    for (n = 0; n < 3; n++) { m = ['strike', 'thrust', 'slash2'][n]; k.cut(L, m, 0.1); yield 0.1; k.arc(L, n === 2 ? 1 : 0, 34, 0); p.l = 12 - n * 3; tw(p, 'l', 0, 0.14, 'back'); k.burst('ash', xs, -28, 5, rad(d, PI), 2, 1.2); sfx(['swing', 'whoosh_f', 'swing'][n], 1 + n * 0.2); sfx('seal', 1.7 + n * 0.2, 0.5); yield 0.1; }      // it does not fall. It does not even bleed
    p.h = false; k.burst('ash', xs, -28, 16, -PI / 2, 4, 1.6); sfx('curtain', 1.8, 0.6); k.play(L, 'land', 0.2, 1, 2); k.hold(0.05); yield 0.18; sfx('silence', 1, 0.5); sfx('tick', 0.7); near(S, 1.2); yield 0.22;       // a stick
    A.hidden = false; k.play(A, 'stand'); k.pose(A, 'overback', 1); T.spot(S, A.x - d * 14, 46); sfx('lamp_on', 0.6); yield 0.1; k.play(L, 'turnaway', 0.2, 0, 1); L.flip = d < 0; yield 0.16;                              // the light finds out who is behind him
    S.st.top = 'p'; k.play(A, 'leap', 0.05); k.go(A, L.x + d * 46, 0.1, k.eIn); yield 0.05; k.cut(A, 'slash2', 0.07); yield 0.07; k.arc(A, 1, 42, 1); H.land(c, S, -d); L.flip = d < 0; p.on = false; chips(S, xs, -10, 6, -d); near(S, 1, L.x - d * 14); k.play(L, 'launch', 0.4); yield 0.05; L.trail = 0.3; k.hop(L, xs + d * 14, 46, 0.4); k.play(A, 'land', 0.3); yield 0.4; H.ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.8); yield 0.16;
    T.out(S); sfx('step', 1.5, 0.4); A.hidden = true; k.halt(A); A.x = A.px = xs - d * 34; A.flip = d < 0; yield 0.13; sfx('step', 1.6, 0.4); L.flip = d > 0; L.x = L.px = xs + d * 26; k.play(L, 'tumble', 0.5, 2, 4); yield 0.13; A.hidden = false; k.play(A, 'stand'); k.black(0); T.spot(S, L.x, 46); k.go(A, xs - d * 28, 0.2); yield 0.26;      // once more, only to walk past him
  });

  // There is a trap in every stage. You go down one. He bends over it. There is another
  add('F', 'trap', 'p', '', function* (c, A, L, d, S, k, q) {
    var h1 = A.x, h2, t = [{ x: 0, o: 0 }, { x: 0, o: 0 }], n, x;
    h1 = L.x - d * 44; t[0].x = h1; 
    function trap(g, ox, fy, b, half) { if (b.o <= 0) return; var m = tones(), w = 15, X = b.x - ox, i; if (!half) { rect(g, INK, X - w - 1, fy - 1, w * 2 + 2, 9); rect(g, m[5], X - w - 1, fy - 2, w * 2 + 2, 1); for (i = 0; i < 17 * b.o; i++) { rect(g, i === 0 || i > 14 ? INK : m[i % 5 === 4 ? 1 : 3], X - w - 1 + i * 0.25, fy - 2 - i, w * 2 + 2 - i * 0.5, 1); } } else { rect(g, INK, X - w, fy + 1, w * 2, 7); rect(g, m[4], X - w - 1, fy + 8, w * 2 + 2, 1); } }
    q.back.push(function (g, ox, fy) { trap(g, ox, fy, t[0], 0); trap(g, ox, fy, t[1], 0); }); q.front.push(function (g, ox, fy) { trap(g, ox, fy, t[0], 1); trap(g, ox, fy, t[1], 1); });
    near(S, 1.2); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_S', 0.14, 0, 3); k.go(A, h1, 0.16, k.eOut); yield 0.18; k.play(A, 'leap', 0.1); k.lift(A, -16, 0.12, k.eOut); sfx('leap', 1.2); k.play(L, 'tell_G', 0.2, 0, 3); yield 0.12; k.lift(A, 0, 0.09, k.eIn); yield 0.09; sfx('step', 0.5); sfx('lock', 1.2);      // one stamp of the heel
    t[0].o = 0.01; tw(t[0], 'o', 1, 0.08); sfx('door_burst', 1.8, 0.5); A.sink = true; k.play(A, 'fall'); k.lift(A, 58, 0.14, k.eIn); k.puff(h1, 0, true); yield 0.15; A.hidden = true; tw(t[0], 'o', 0.7, 0.1); k.play(L, 'guard', 0.2, 2, 3); yield 0.2;
    near(S, 1.35, h1 + d * 16); k.play(L, 'stalk'); k.go(L, h1 + d * 25, 0.3, k.eLin); sfx('step', 0.8, 0.6); yield 0.16; sfx('step', 0.75, 0.6); yield 0.14; S.o.shadow = 0; S.o.shOff = true; k.play(L, 'sy_low', 0.4, 1, 2); L.flip = d > 0; yield 0.3; sfx('tick', 0.9); yield 0.14;       // he bows to look
    h2 = L.x + d * 40; t[1].x = h2; sfx('lock', 0.9); yield 0.1; t[1].o = 0.01; tw(t[1], 'o', 1, 0.05); A.x = A.px = h2; A.y = 40; A.flip = d > 0; A.hidden = false; k.cut(A, 'uppercut', 0.07); k.lift(A, -26, 0.11, k.eOut); A.trail = 0.3; S.st.top = 'p'; yield 0.06;
    near(S, 1); H.land(c, S, d); L.flip = d > 0; sfx('door_burst', 1.1, 0.8); k.burst('ash', h2, -2, 18, -PI / 2, 1.8, 2.6); k.ring(L.x + d * 10, -26, 24, 1, 0.2, 23, 4); k.kick(0, -8); k.play(L, 'launch', 0.5); yield 0.05; A.sink = false; L.trail = 0.4; S.st.top = 'r'; k.hop(L, h2 + d * 22, 92, 0.66); yield 0.12; k.play(A, 'flip', 0.36, 1, 5); k.hop(A, h2 - d * 44, 14, 0.36); A.land = 'land'; yield 0.18; A.flip = d < 0; tw(t[1], 'o', 0, 0.08); tw(t[0], 'o', 0, 0.1); sfx('seal', 0.9, 0.7); yield 0.2; k.play(L, 'flung'); yield 0.13;      // from behind; and he goes over you, to where he came from
    H.ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 1); yield 0.14; k.play(L, 'tumble', 0.34, 2, 4); S.go(S.mid + d * 14); yield 0.24;
  });

  // You hold your hand before a footlight. On the wall it is as large as a house, and it picks up his shadow
  add('F', 'hand', 'p', 'h', function* (c, A, L, d, S, k, q) {
    var h = { x: 0, y: 110, c: 0, on: false }, n, o = S.o, lx, m;
    q.back.push(function (g, ox, fy) {                              // h.x, h.y: where the two finger tips meet
      if (!h.on) return; var cv = sheets().hand[h.c > 0.5 ? 1 : 0][M.floor(R.Engine.time * 6) % 3].get(0); g.save(); g.beginPath(); g.rect(0, 0, 180, fy); g.clip(); g.translate(M.round(h.x - ox), M.round(fy + h.y)); if (d < 0) g.scale(-1, 1); g.drawImage(cv, -116, -104); g.restore(); });
    near(S, 1.15); k.play(L, 'guard', 0.24, 0, 2); k.play(A, 'tell_S', 0.14, 0, 3); k.go(A, L.x - d * 66, 0.16); yield 0.2; k.play(A, 'dash', 0.1); lx = 9 + M.round((A.x - d * 6 - 9) / 27) * 27; k.go(A, lx - d * 12, 0.16); k.lift(A, 22, 0.16); T.spot(S, L.x - d * 10, 90, 0.3); yield 0.17; k.play(A, 'press', 0.2, 0, 1); sfx('ember', 0.8); yield 0.2;      // down at the edge, on one knee, a hand before the lamp
    near(S, 1.05); m = L.x - 4 * d; h.on = true; h.x = m - d * 20; h.y = 90; tw(h, 'y', -46, 0.4, 'out'); sfx('gust', 0.45); sfx('wheel_arm', 0.5, 0.6); k.dark(0); yield 0.2; k.play(L, 'guard', 0.3, 2, 3); yield 0.24; L.flip = d > 0; k.play(L, 'turnaway', 0.2, 0, 1); sfx('tick', 0.5); yield 0.26;                      // he turns to see what it is that has five fingers
    o.shLag = 0; k.cut(A, 'graspwrist', 0.08); tw(h, 'c', 1, 0.09, 'in'); tw(h, 'x', m + d * 4, 0.09); tw(h, 'y', -27, 0.09); o.shadow = 0; yield 0.09; sfx('seal', 0.4); sfx('shove', 0.6); sfx('string', 0.5); k.hold(0.1); k.shake(4); L.flip = d < 0; k.play(L, 'caught', 0.3, 1, 2); L.white = 25; yield 0.14;
    k.play(A, 'graspwrist', 0.2, 2, 3); k.play(L, 'caught'); k.lift(L, -40, 0.42, k.eIO); tw(h, 'y', -67, 0.42, 'io'); sfx('yank', 0.5); k.cam.zf = 1; yield 0.3; sfx('hunt_breath', 0.8, 0.6); k.lift(L, -44, 0.3, k.eIO); tw(h, 'y', -71, 0.3, 'io'); yield 0.22;                                              // nothing touches him, and his boots are off the floor
    k.play(A, 'heave', 0.16, 0, 1); k.lift(L, -58, 0.12); tw(h, 'y', -85, 0.12); yield 0.13; L.sink = true; k.cut(A, 'hurl', 0.1); k.play(L, 'flung'); L.trail = 0.3; tw(h, 'y', -20, 0.11, 'in'); k.lift(L, 0, 0.11, k.eIn); k.go(L, L.x + d * 22, 0.11, k.eIn); tw(h, 'x', h.x + d * 22, 0.11, 'in'); sfx('whoosh_s', 0.4); yield 0.11;
    L.sink = false; H.ground(L, k); H.land(c, S, d); T.bang(S, L.x, 1); sfx('thunder', 0.8, 0.7); k.ring(L.x, 2, 90, 0.24, 0.36, 23, 6); k.hit.slabs(L.x, d, 1); k.hold(0.1); k.play(L, 'slam', 0, 1); o.wob = 1; yield 0.1; tw(h, 'c', 0, 0.12); yield 0.14; tw(h, 'y', 120, 0.26, 'in'); k.play(A, 'rise', 0.24); k.lift(A, 0, 0.3); k.go(A, L.x - d * 74, 0.3); yield* drag(S, L, L.x + d * 16, 0.24); k.play(L, 'tumble', 0.36, 2, 4); yield 0.26; H.ground(A, k); h.on = false;
  });

  // ================================================================ THE CURTAIN, without a word: what is painted falls down and there is a brick wall. He holds his pose. The house lights: nobody. His arms sink
  // how: 'door' the gate comes down over him and its doorway spares him.  'wreck' he stands in what you ran him through (old).  'wood' two trees, and no hat to wave: it lies at your feet
  function* bare(S, d, k, q, how, old) {
    var sh = sheets(), V = S.V, P = S.P, o = S.o, b = [], s0 = S.settle, on = true, no = how === 'wood', Q, n;
    if (how === 'door') b = [{ s: sh.gate, b: sh.back, x: V.x, z: 0 }]; if (no) b = [{ s: sh.tree[2], x: V.x + d * 30, z: 0 }, { s: sh.tree[0], x: V.x - d * 26, z: 2 }];
    b.forEach(function (e) { e.y = -330; e.a = 0; }); q.back.push(function (g, ox, fy) { if (on) b.forEach(function (e) { if (e.y > -320 && e.a < 0.2) T.board(g, ox, fy, e); }); }); q.front.push(function (g, ox, fy) { if (on) b.forEach(function (e) { if (e.a >= 0.2) T.board(g, ox, fy, e); }); });
    P.free = V.free = true; k.halt(V); V.flip = d > 0; V.y = 0; V.airborne = false; H.near(S, 1.12, V.x - d * 22); k.dark(0); T.spot(S, V.x, 42); o.shadow = 0; if ((V.x - P.x) * d < 46) { k.play(P, 'slide', 0.3); P.flip = d < 0; k.go(P, V.x - d * 50, 0.26, k.eOut); } else if ((V.x - P.x) * d > 60) { k.play(P, 'stalk'); P.flip = d < 0; k.go(P, V.x - d * 54, 0.3, k.eLin); }
    sfx('string', 0.4); sfx('yank', 0.6); if (how === 'door') k.play(V, 'stagger', 0.4, 1, 3); else if (no) k.play(V, 'sy_bare', 0.5, 0, 2); else k.play(V, 'ac_up', 0.3, 0, 1);
    b.forEach(function (e) { tw(e, 'y', 0, 0.13, 'in'); }); yield 0.13; if (b.length) { sfx('seal', 0.7, 0.9); k.shake(3); } tw(o, 'bare', 1, 0.6, 'in'); yield 0.05;
    for (n = 0; n < M.max(1, b.length); n++) { if (b[n]) tw(b[n], 'a', 1, 0.3, 'in'); yield b.length > 1 ? 0.2 : 0.3; } if (b.length > 1) yield 0.1;
    T.bang(S, V.x, 1); sfx('door_burst', 0.4, 0.9); sfx('thunder', 0.8, 0.7); k.hold(0.08); o.set = o.setT = ''; k.burst('ash', V.x, -4, 30, -PI / 2, 3, 1.6); k.play(V, no ? 'sy_bare' : X('ac_pose'), no ? 0.4 : undefined, no ? 1 : undefined, no ? 3 : undefined); yield 0.3; o.bare = 1; sfx('silence', 1, 1); near(S, 1.3, V.x - d * 20); k.cam.fast = 2;
    k.burst('ash', V.x - 20, -120, 5, PI / 2, 1, 0.5); yield 0.4; k.burst('ash', V.x + 14, -130, 4, PI / 2, 1, 0.5); tw(o, 'spotR', 36, 0.3); yield 0.35;                                                                     // brick. One lamp. He waits for it
    on = false; if (old) old.forEach(function (e) { e.y = -330; }); sfx('lamp_on', 0.45); sfx('seal', 0.5); o.house = 1; o.turned = 1; P.flip = d < 0; k.halt(P); P.x = P.px = V.x - d * 52; k.play(P, 'stand'); Q = T.hang(S); if (no) Q.hat = { x: V.x - d * 31, y: 7, a: 0, s: d }; q.back.push(function (g, ox, fy) { T.flips(Q, g, ox, fy); }); q.front.push(function (g, ox, fy, t) { if (Q.hat) T.hat(g, Q.hat.x - ox, fy + Q.hat.y, Q.hat.s || -d, Q.hat.a, t); });
    H.jump(S, 1.5, V.x - d * 14); k.cam.fast = 0.8; k.cam.hold = V.x - d * 26; tw(k.cam, 'zf', 1, 3.4, 'io'); k.play(V, no ? 'sy_seatsb' : 'sy_seats'); yield 0.75;                                                                                                    // CUT. This is what he played to: he has turned round to them, his arms are wide
    T.flip(Q, V.x + d * 34, 27); yield 0.35; k.play(V, no ? 'sy_dropb' : 'sy_drop'); sfx('step', 0.4, 0.4); yield 0.7;                                                                                                      // one seat folds up. That is all of the applause
    S.mid = V.x - d * 38; S.settle = function* () { S.settle = s0; T.hang(S); };
  }
  T.bare = bare;

  // Your third is his own lunge. It goes through the sea, through the gate, through the wood: one after the other, each behind him, each down before the next
  add('S', 'acts', 'p', 'hz', function* (c, A, L, d, S, k, q) {
    var sh = sheets(), u, b = [], n, x, e, SET = [['wave', 0, 24], ['gate', 0, 0], ['tree', 0, 0]];
    q.back.push(function (g, ox, fy) { b.forEach(function (e) { if (e.y > -320) T.board(g, ox, fy, e); }); });
    near(S, 1.2); k.play(L, 'tell_F', 0.16, 0, 3); k.play(A, 'sy_ovation', 0.2, 0, 2); sfx('bow', 1.2); yield 0.22; k.cut(L, 'thrust', 0.13); k.go(L, A.x + d * 48, 0.13, k.eIn); yield 0.08; k.play(A, 'parry', 0.1); yield 0.05; H.clang(S, A.x + d * 18, -26, 0.7); sfx('parry', 1.3); k.play(L, 'swept', 0.12); yield 0.1;      // his own salute, turned on him
    S.o.shadow = 0; k.play(A, 'iaidraw', 0.2, 0, 1); S.P.free = S.V.free = true; u = M.max(28, M.min(42, ((d > 0 ? 320 - L.x : L.x - 40) - 14) / 3)); near(S, 1.35, L.x - d * 18);
    for (n = 0; n < 3; n++) {
      e = { s: n === 2 ? sh.tree[1] : sh[SET[n][0]], x: L.x + d * 22 + SET[n][2], z: -4, y: -330, away: 0 }; b.push(e); if (n === 2) { b.push({ s: sh.tree[0], x: L.x + d * 60, z: -6, y: -330, away: 0 }); b.push({ s: sh.tree[2], x: L.x - d * 24, z: -7, y: -330, away: 0 }); tw(b[3], 'y', 0, 0.16, 'in'); tw(b[4], 'y', 0, 0.2, 'in'); }
      tw(e, 'y', 0, 0.13, 'in'); k.play(L, 'tell_G', 0.2, 0, 1); k.play(A, 'dash'); k.go(A, L.x - d * 56, 0.13, k.eLin); yield 0.13; sfx('seal', 0.6 + n * 0.1, 0.9); k.shake(2); k.puff(e.x - 30, -60, true); k.puff(e.x + 30, 60, true); sfx(['thunder', 'stone', 'crack'][n], [1.4, 1.2, 0.6][n], 0.6); yield 0.07;
      k.cut(A, 'thrust', 0.07); k.go(A, L.x - d * 43, 0.07, k.eIn); yield 0.07; k.line(A.x + d * 12, -24, L.x + d * 30, -25, 5 + n, 0.18); L.white = 25; k.play(L, 'hit', 0.3, 0, 1); sfx('hit', 1.2 - n * 0.15); sfx(['screen_cut', 'cut_big', 'cut_big'][n], 1.1 - n * 0.1); k.hold(0.07 + n * 0.02); k.blood(L.x, -26, 3, 0); yield 0.05;      // the point, him, the painted board
      x = L.x + d * u; e.hole = [L.x + d * 16, 27, 17]; chips(S, L.x + d * 16, -26, 24, d); sfx(['splash', 'door_burst', 'guard_break'][n], [0.7, 1.1, 1.2][n], 0.8); k.play(L, 'launch', 0.24); k.hop(L, x, 12, 0.22); k.cam.hold = x - d * 20; b.forEach(function (w) { if (w.away === 0) tw(w, 'away', 1, 0.34, 'in'); }); yield 0.22; H.ground(L, k); k.play(L, 'stagger', 0.12, 0, 1); T.bang(S, e.x, 0.6); yield 0.04;      // through it, and it lies down behind him
    }
    c.pow = 1.18; k.play(A, 'dash'); k.go(A, L.x - d * 50, 0.12); yield 0.12; k.cut(A, 'slash2', 0.08); k.go(A, L.x - d * 38, 0.08, k.eIn); yield 0.08; k.silhouette(12); k.arc(A, 1, 44, 1); H.land(c, S, d); T.hush(S, 1.1); sfx('final_blow', 1.1); k.hold(0.24); k.play(L, 'stagger', 0.3, 0, 2); yield* drag(S, L, L.x + d * 10, 0.24); yield* bare(S, d, k, q, 'wreck', b);
  });

  // His best lunge, and you open your arms. It is a stage sword. It goes into its own hilt
  add('G', 'toy', 'p', 'hz', function* (c, A, L, d, S, k, q) {
    var n;
    near(S, 1.1); T.spot(S, S.mid, 60, 0.2); for (n = 0; n < 3; n++) { k.play(A, 'tell_G', 0.06, 1, 2); k.cut(L, ['strike', 'thrust', 'slash2'][n], 0.11 - n * 0.01); k.go(L, A.x + d * 42, 0.1, k.eIn); L.trail = 0.1; yield 0.11 - n * 0.01; k.play(A, ['deflect', 'parry', 'parry'][n], 0.12, 0, 1); k.arc(L, n === 2, 32, 0); H.clang(S, A.x + d * 18, [-34, -24, -38][n], 0.4 + n * 0.15); sfx(['clash_s', 'parry', 'clang'][n], 0.9 + n * 0.15); k.go(A, A.x - d * 5, 0.07); yield 0.08; }
    k.play(L, 'tell_F', 0.26, 0, 3); k.go(L, A.x + d * 78, 0.24, k.eOut); k.play(A, 'land', 0.2); near(S, 1.05); yield 0.26; S.o.shadow = 0; k.play(A, 'sy_open'); sfx('silence', 1, 0.8); jump(S, 1.3, (A.x + L.x) / 2); k.dark(0.5); yield 0.26;                              // all the way back. And you take your guard away
    k.dark(0); L.trail = 0.3; sfx('dash', 0.8); k.play(L, 'sy_toy', 1.9, 0, 5); L.t = 0; k.go(L, A.x + d * 56, 0.1, k.eIn); S.st.top = 'r'; yield 0.1; sfx('hit', 1.4, 0.5); k.hold(0.1); k.silhouette(10); jump(S, 1.6, A.x + d * 26); k.go(L, A.x + d * 40, 0.16, k.eIO); for (n = 0; n < 4; n++) { sfx('clank', 1.7 + n * 0.14, 0.45); yield 0.04; }      // click, click, click, click
    k.pose(L, 'sy_toy', 2); near(S, 1.7, A.x + d * 22); k.cam.fast = 2; yield 0.22; A.flip = d < 0; k.play(L, 'sy_toy', 0.36, 3, 5); L.flip = d > 0; k.go(L, A.x + d * 46, 0.24, k.eIO); yield 0.14; sfx('string', 1.8); sfx('tick', 1.3); yield 0.22; k.play(L, 'sy_toy', 0.2, 6, 7); sfx('clank', 2, 0.4); yield 0.2;      // out. In
    S.st.top = 'p'; k.play(A, 'sy_finger', 0.26, 0, 1); k.go(A, L.x - d * 32, 0.22, k.eIO); yield 0.26; sfx('tick', 0.6); k.hold(0.06); c.pow = 0.7; k.pose(A, 'sy_finger', 2); H.land(c, S, d); T.hush(S, 1.1); near(S, 1.05); S.P.free = S.V.free = true; k.play(L, 'stagger', 0.5, 0, 3); yield 0.06;                                                          // one finger
    for (n = 0; n < 2; n++) { k.go(L, L.x + d * 11, 0.15, k.eOut); L.flip = n === 1 ? d < 0 : d > 0; sfx('step', 0.8 - n * 0.1, 0.9); sfx('seal', 0.6, 0.4); yield 0.16; } sfx('final_blow', 1.3, 0.7); yield* bare(S, d, k, q, 'door');
  });

  // The light goes out. When it comes on you wear his hat, and you take his bow. The sword goes back as low as the head goes down
  add('F', 'hat', 'p', 'hz', function* (c, A, L, d, S, k, q) {
    var h = { on: false, a: 0, fly: null }, m;
    q.front.push(function (g, ox, fy, t) { var s, p; if (h.fly) { T.hat(g, h.fly.x - ox, fy + h.fly.y, d, h.fly.a, t); return; } if (!h.on || A.hidden) return; p = R.Rig7.stateOf(A).P; s = A.flip ? -1 : 1; T.hat(g, A.x + s * (p[2] + (A.clip === 'sy_low' ? 5 : 1)) - ox, fy + A.y - p[3] - (A.clip === 'sy_low' ? 1 : 9), s, A.clip === 'sy_low' ? h.a : 0, t); });
    near(S, 1.15); k.play(L, 'guard', 0.24, 0, 2); k.play(A, 'tell_F', 0.16, 0, 3); k.go(A, L.x - d * 60, 0.16); T.spot(S, S.mid, 50, 0.2); yield 0.22; k.play(A, 'leap', 0.1); sfx('leap', 1.2); k.hop(A, L.x + d * 14, 58, 0.42); A.trail = 0.3; k.play(L, 'tell_G', 0.2, 0, 3); yield 0.2; k.play(A, 'flip', 0.2, 2, 4); T.out(S);      // over his head, and out
    A.hidden = true; k.halt(A); A.y = 0; A.airborne = false; yield 0.14; sfx('steal', 1.2, 0.8); yield 0.14; sfx('step', 1.4, 0.4); yield 0.12; sfx('step', 1.5, 0.4); yield 0.1;
    m = L.x - d * 46; A.hidden = false; A.x = A.px = m; A.flip = d > 0; h.on = true; k.play(A, 'sy_ovation', 0.1, 2, 2); k.pose(L, 'sy_bare', 0); L.flip = d > 0; k.black(0); S.o.shadow = 0; T.spot(S, m + d * 20, 48); jump(S, 1.4, m + d * 18); yield 0.3; T.clap(1, 0.8); yield 0.2;                             // it suits you
    k.play(L, 'sy_bare', 0.6); sfx('tick', 0.7); near(S, 1.3, m + d * 18); yield 0.56; k.play(L, 'sy_barecut', 0.2, 0, 0); k.go(L, m + d * 66, 0.16); sfx('draw', 0.8); yield 0.2; k.cut(L, 'sy_barecut', 0.14); k.go(L, m + d * 54, 0.14, k.eIn); L.trail = 0.2; yield 0.04; h.a = 0; tw(h, 'a', 0.5, 0.1); k.play(A, 'sy_low', 0.1, 0, 2); S.st.top = 'p'; yield 0.1;
    k.line(L.x - d * 24, -33, L.x - d * 96, -33, 4, 0.2); sfx('whoosh_f', 1.2); yield 0.07; k.play(L, 'sy_baregut', 0.4, 0, 2); k.go(L, m + d * 58, 0.03); yield 0.03; k.line(m + d * 10, -15, L.x + d * 12, -27, 4, 0.2); sfx('screen_cut', 0.9); k.silhouette(16); c.pow = 1.18; H.land(c, S, d); T.hush(S, 1.1); k.play(L, 'sy_baregut', 0.4, 0, 2); sfx('final_blow', 1); k.hold(0.26); near(S, 1.15); S.P.free = S.V.free = true; yield 0.3;      // his point goes by over your back; and the bow is the cut
    k.play(L, 'sy_baregut', 0.4, 2, 4); yield* drag(S, L, L.x + d * 12, 0.24); k.play(A, 'land', 0.3); A.flip = d < 0; h.fly = { x: A.x, y: -30, a: 0 }; h.on = false; tw(h.fly, 'x', A.x + d * 18, 0.34); tw(h.fly, 'y', 7, 0.34, 'in'); tw(h.fly, 'a', 6.28 * d, 0.34); sfx('gust', 1.4, 0.4); yield* bare(S, d, k, q, 'wood');      // you give it back: on the floor
  });

  // ================================================================ THE SAME BLOW FROM BOTH. The one with c.won lands it; if it is the last one of the fight, the sets come down
  function o0(S) { S.o.spotX = null; S.o.spotR = 74; sfx('lamp_on', 0.8); }
  function nobody(c, S) { if (!c.done) c.fire(); S.kit.apart(c, 30, 0.34); }
  function tie(cell, id, fn) { add(cell, id, 'x', '', fn); add(cell, id + '_end', 'p', 'hz', function* (c, A, L, d, S, k, q) { yield* fn(c, A, L, d, S, k, q); if (c.won) { T.hush(S, 0.5); if (S.V.clip !== 'stand') k.play(S.V, 'rise', 0.24); yield 0.24; yield* bare(S, d, k, q, 'door'); } }); }

  // Three blows, both the same, both at once, like in a mirror. Then the same pose. The light has to choose
  tie('SS', 'choose', function* (c, A, L, d, S, k, q) {
    var m = (A.x + L.x) / 2, n, a = ['strike', 'slash2', 'spin'], end = S.finish, x;
    near(S, 1.15, m); k.play(A, 'tell_S', 0.16, 0, 3); k.play(L, 'tell_S', 0.16, 0, 3); k.go(A, m - d * 44, 0.16); k.go(L, m + d * 44, 0.16); yield 0.18;
    for (n = 0; n < 3; n++) { k.cut(A, a[n], 0.11); k.cut(L, a[n], 0.11); k.go(A, m - d * 22, 0.11, k.eIn); k.go(L, m + d * 22, 0.11, k.eIn); yield 0.11; k.arc(A, n & 1, 28, 0); k.arc(L, n & 1, 32, 0); H.clang(S, m, [-30, -40, -24][n], 0.5 + n * 0.16); sfx(['clash_s', 'parry', 'clang'][n], 1 + n * 0.12); k.go(A, m - d * (30 + n * 7), 0.07); k.go(L, m + d * (30 + n * 7), 0.07); yield 0.09 + (n === 2 ? 0.06 : 0); }
    A.flip = d > 0; L.flip = d < 0; S.o.shadow = 0; S.o.shOff = true; k.play(S.P, 'sy_ovation'); k.play(S.V, X('ac_pose')); k.go(A, m - d * 40, 0.12); k.go(L, m + d * 40, 0.12); sfx('step', 0.5); yield 0.24; sfx('silence', 1, 0.6); yield 0.14;      // both have finished. Both want the light
    if (!c.won) { T.spot(S, m, 20); yield 0.4; T.out(S); yield 0.14; k.black(0); o0(S); A.flip = d < 0; L.flip = d > 0; k.play(A, 'land', 0.2); k.play(L, 'land', 0.2); nobody(c, S); yield 0.4; return; }
    T.spot(S, m - d * 40, 26); k.dark(0.4); yield 0.17; T.spot(S, m + d * 40, 26); yield 0.17; T.spot(S, m - d * 40, 26); yield 0.12; T.spot(S, m + d * 40, 26); yield 0.24; T.spot(S, A.x, 32); T.clap(1, 1); near(S, 1.35, m); yield 0.24;
    k.play(L, 'turnaway', 0.2, 0, 0); L.flip = d > 0; sfx('tick', 0.6); yield 0.16; k.dark(0); near(S, 1.1); A.flip = d < 0; k.play(L, 'tell_S', 0.14, 0, 2); k.cut(A, 'thrust', 0.1); k.go(A, L.x - d * (A === S.P ? 42 : 52), 0.1, k.eIn); A.trail = 0.2; yield 0.1; k.line(A.x, -24, L.x + d * 40, -26, 5, 0.2); H.land(c, S, d); T.spot(S, L.x + d * 16, 44, 0.3);
    k.play(L, 'launch', 0.3); yield 0.05; k.hop(L, L.x + d * 26, 22, 0.34); L.trail = 0.3; yield 0.34; H.ground(L, k); k.play(L, end ? 'crouchland' : 'tumble', 0.34); thud(S, L.x, 0.5); k.play(A, 'land', 0.3); yield 0.3;
  });

  // Both wait. Neither has a line. Then somebody claps, once, in all those seats, and one of you looks
  tie('GG', 'cue', function* (c, A, L, d, S, k, q) {
    var m = (A.x + L.x) / 2, end = S.finish;
    near(S, 1.1, m); k.play(A, 'stalk'); k.play(L, 'stalk'); k.go(A, m - d * 30, 0.4, k.eIO); k.go(L, m + d * 30, 0.4, k.eIO); sfx('step', 0.7, 0.6); yield 0.2; sfx('step', 0.62, 0.6); yield 0.22; k.play(A, 'guard', 0.2, 0, 2); k.play(L, 'guard', 0.2, 0, 2); k.spark(m, -32, 4, -PI / 2, 2, 60, 23, 22); sfx('clank', 1.5, 0.4); T.spot(S, m, 40, 0.3); yield 0.2;
    jump(S, 1.5, m); S.o.shadow = 0; S.o.shOff = true; k.dark(0.4); sfx('silence', 1, 1); yield 0.14; k.spark(m, -32, 5, -PI / 2, 2, 90, 23, 22); sfx('clank', 1.7, 0.3); k.go(A, A.x + d * 3, 0.1); k.go(L, L.x + d * 3, 0.1); yield 0.14; T.clap(0.8, 1.5); yield 0.1;
    if (!c.won) { k.play(A, 'turnaway', 0.2, 0, 0); k.play(L, 'turnaway', 0.2, 0, 0); yield 0.3; k.dark(0); k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'guard', 0.2, 0, 1); loose(S, 1); nobody(c, S); yield 0.4; return; }
    k.play(L, L === S.V ? 'sy_seatsw' : 'sy_ovation'); L.flip = d > 0; k.go(L, m + d * 34, 0.2); sfx('bow', 1); k.play(A, 'land', 0.2); yield 0.3; k.dark(0); near(S, 1.15);                                                   // it was not for you
    k.play(A, 'tell_S', 0.1, 0, 1); k.go(A, L.x - d * (A === S.P ? 46 : 56), 0.1); yield 0.12; k.cut(A, 'punt', 0.1); k.go(A, L.x - d * (A === S.P ? 38 : 46), 0.1, k.eIn); yield 0.1; H.land(c, S, d); sfx('shove', 0.7); sfx('hit', 0.8); k.ring(L.x - d * 8, -20, 24, 1, 0.18, 23, 4); k.hold(0.07); k.shake(3); yield 0.06; near(S, 1.05);      // the boot, from behind
    k.play(L, 'skid'); L.flip = d > 0; yield* drag(S, L, L.x + d * 36, 0.32); k.play(L, end ? 'crouchland' : 'kneel', 0.16); k.play(A, 'land', 0.24); yield 0.2;
  });

  // The light goes out. Two stand-ins fight under it: a hood on a stick, a hat on a stick. Whoever comes to look first has lost
  tie('FF', 'standins', function* (c, A, L, d, S, k, q) {
    var P = S.P, V = S.V, m = (A.x + L.x) / 2, ap = A === P, sp = P.x < V.x ? -1 : 1, on = false, hp = { l: 0, u: 1 }, hv = { l: 0, u: 1 }, n, xp = m + sp * 17, xv = m - sp * 17, end = S.finish;
    q.back.push(function (g, ox, fy, t) { if (!on) return; if (hp.u) T.hood(g, xp - ox, fy, -sp, hp.l, t); var y; if (hv.u) { for (y = 0; y < 34; y++) { rect(g, INK, xv - ox + hv.l * y / 40 - 2, fy - y, 4, 1); rect(g, K.P.bone[3], xv - ox + hv.l * y / 40 - 1, fy - y, 2, 1); } T.hat(g, xv - ox + hv.l * 0.9, fy - 37, sp, hv.l * 0.03, t); } });
    near(S, 1.15, m); k.play(A, 'tell_F', 0.16, 0, 3); k.play(L, 'tell_F', 0.16, 0, 3); k.go(A, m - d * 26, 0.18, k.eIn); k.go(L, m + d * 26, 0.18, k.eIn); yield 0.17; T.out(S); yield 0.12; sfx('step', 1.6, 0.4); S.st.empty = true; A.hidden = L.hidden = true; k.halt(A); k.halt(L); A.x = A.px = m - d * 62; L.x = L.px = m + d * 62; yield 0.1; sfx('step', 1, 0.4); yield 0.1; on = true;
    k.black(0); S.o.shadow = 0; S.o.shOff = true; T.spot(S, m, 34); near(S, 1.35, m); yield 0.2; for (n = 0; n < 2; n++) { hp.l = n ? 10 : -10; hv.l = n ? 10 : -10; tw(hp, 'l', 0, 0.2, 'back'); tw(hv, 'l', 0, 0.2, 'back'); sfx('seal', 1.6 + n * 0.2, 0.5); sfx('clank', 1.6, 0.2); yield 0.17; } sfx('silence', 1, 0.5); yield 0.06;      // they are not bad
    if (!c.won) { A.hidden = L.hidden = false; k.cut(A, 'thrust', 0.12); k.cut(L, 'thrust', 0.12); k.go(A, m - d * 30, 0.12, k.eIn); k.go(L, m + d * 30, 0.12, k.eIn); yield 0.12; hp.u = hv.u = 0; k.burst('ash', m, -28, 24, -PI / 2, 5, 1.8); H.clang(S, m, -28, 0.9); sfx('curtain', 1.6, 0.6); loose(S, 1); nobody(c, S); yield 0.4; return; }
    L.hidden = false; L.flip = d > 0; k.play(L, 'stalk'); k.go(L, m + d * 36, 0.3, k.eLin); sfx('step', 0.9, 0.6); yield 0.3; k.cut(L, 'strike', 0.11); yield 0.11; k.arc(L, 0, 30, 0); if (ap) hp.u = 0; else hv.u = 0; k.burst('ash', ap ? xp : xv, -28, 18, -PI / 2, 4, 1.6); sfx('swing', 0.9); sfx('curtain', 1.7, 0.5); yield 0.2; sfx('tick', 0.7); yield 0.1;
    A.hidden = false; A.x = A.px = m + d * 78; A.flip = d > 0; T.spot(S, A.x - d * 16, 44); near(S, 1.15); k.play(A, 'tell_S', 0.1, 1, 3); yield 0.1; k.play(L, 'turnaway', 0.1, 0, 1); L.flip = d < 0; yield 0.08; if (ap) hv.u = 0; else hp.u = 0; k.cut(A, 'slash2', 0.09); k.go(A, L.x + d * (ap ? 42 : 52), 0.09, k.eIn); A.trail = 0.2; yield 0.09;      // from behind
    on = false; k.arc(A, 1, 40, 1); H.land(c, S, -d); k.play(L, 'launch', 0.36); near(S, 1, m); yield 0.05; L.trail = 0.3; k.hop(L, m - d * 12, 40, 0.4); T.spot(S, m, 60, 0.4); yield 0.4; H.ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.7); yield 0.12;
    S.st.top = ap ? 'r' : 'p'; k.play(A, 'sprint'); k.go(A, m - d * 48, 0.4, k.eLin); yield 0.18; sfx('clank', 0.8, 0.8); sfx('step', 0.8); k.puff(L.x, -d * 40, true); L.flip = d > 0; k.play(L, 'tumble', 0.5, 1, 4); k.go(L, m + d * 20, 0.36, k.eOut); yield 0.22; H.ground(A, k); A.flip = d < 0; k.play(A, 'land', 0.12); yield 0.1;      // past him, with a foot on his sword
  });

  // The boards are painted before the fight, not in it
  (function (r) { var old = r.ready; r.ready = function (S) { S.st.empty = false; if (S.sd) { S.sd = null; S.st.behind = S.st.front = S.st.each = null; } if (old) old(S); if (!S.wideB) { S.wideB = true; (function (go) { S.settle = function* () { var m = S.kit.cam; m.hold = S.mid; m.zf = 1; try { yield* go.call(S); } finally { m.hold = null; m.zf = 0; } }; })(S.settle); } sheets(); var k, v; for (k in SH) (SH[k][0].get ? SH[k] : [].concat.apply([], SH[k])).forEach(function (q) { q.get(0); }); }; })(F.rooms.stage);
})(globalThis.RIVAL = globalThis.RIVAL || {});
