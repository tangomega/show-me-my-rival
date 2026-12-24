// SHOW ME MY RIVAL - each of them falls once (scene7_duel.js), at half health: the sword is out of the hand, and the other one has both.
//   down(who)      the sword turns high in the sky and comes down behind the one who stands. It ends in a picture that breathes for as long as nobody chooses
//   give(who)      the hilt is turned to the one on the ground. The first time he gets up he throws off the cloak: under it, one gold seam for every time you let him up
//   cut(who, hit)  with his own sword. What you do here he does later, drawing for drawing: raise, cut and all the times are the same lines of code (blow)
// Drawings of its own: the clips f9_* below, for both bodies, in game units. A body here can be without a sword (a.bare7), hold a second one (a.two7), and he can be without his cloak (a.open7).
(function (R) {
  'use strict';
  if (!R.Rig7) return;                               // a page without the drawings (tools/test_flow.js)
  var M = Math, PI = M.PI, RAD = PI / 180, Q = R.Pal.R7, hex = R.Pal.hex, PC = R.Pal.C, G = R.Rig7, C = G.C, OAT = PC.bone, HUSK = PC.parchment, BRAN = PC.dustBrown, SEAM = Q.gold;
  function mix(a, b, u) { return a + (b - a) * u; }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function eio(u) { u = cl(u); return u * u * (3 - 2 * u); }

  // ---------------------------------------------------------------- the drawings. V: him, P: you. What a row does not name stays as it was
  var SC = { rival: [1.42, 1.6], player: [1.32, 1.42] }, PT = { h: 1, n: 1, f: 1, g: 1, a: 1, o: 1 };
  function rows(who, L) { var o = {}; return L.map(function (q) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in q) r[k] = PT[k] ? [q[k][0] / SC[who][0], q[k][1] / SC[who][1]] : q[k]; o = r; return r; }); }
  function clip(n, dur, from, fast, V, P) { G.clip(n, dur, { loop: true, loopFrom: from, fast: fast, quiet: true }); G.POSE.rival[n] = rows('rival', V); G.POSE.player[n] = rows('player', P); }
  // the blow has gone through the hand: the arm is still up there, and the eyes go after the sword
  clip('f9_torn', [140, 1600, 1600], 1, 0.03,
    [{ h: [-2, 23.6], n: [-9, 38.6], b: 1, f: [9, 0], g: [-8, 0], a: [-10, 56], s: 100, o: [8, 30], of: 1, fg: 1, r: 2 }, { h: [-2, 23.4], n: [-7, 39.6], a: [-6, 60], o: [6, 24], r: 26 }, { n: [-7, 40], a: [-6, 59.4] }],
    [{ h: [-2, 14.4], n: [-7, 25.4], b: 0.8, f: [7, 0], g: [-7, 0], a: [-8, 37], s: 100, o: [6, 20], of: 1, fg: 1, r: 2 }, { h: [-2, 14.2], n: [-5, 26.4], a: [-4, 41], o: [5, 16], r: 24 }, { n: [-5, 26.8], a: [-4, 40.6] }]);
  // one knee, two empty hands, and he looks up
  clip('f9_knee', [170, 420, 1500, 1500], 2, 0.1,
    [{ h: [-2, 14], n: [7, 29], b: -1, f: [10, 0], g: [-12, 0], a: [10, 20], s: 0, o: [2, 8], of: 1, fg: 1, r: -30 }, { h: [-4, 9.6], n: [4, 25], b: -0.8, a: [11, 15], o: [4, 3], r: -26 }, { h: [-6, 7.6], n: [-2, 23.4], b: -0.2, a: [10, 13.4], o: [-1, 7], r: 24 }, { n: [-1.8, 24.2], a: [10, 13.8], o: [-1, 7.6], r: 25 }],
    [{ h: [-2, 8.6], n: [4, 18.6], b: -1, f: [7, 0], g: [-9, 0], a: [8, 13], s: 0, o: [2, 5], of: 1, fg: 1, r: -26 }, { h: [-3, 6], n: [3, 15.6], b: -0.6, a: [8, 9.4], o: [5, 1.6], r: -22 }, { h: [-3, 6.2], n: [0, 17.2], b: -0.2, a: [8, 9.6], o: [2, 5], r: 22 }, { n: [0.2, 17.7], a: [8, 9.9], o: [2, 5.4], r: 23 }]);
  // the other hand on the other one's sword; it does not come at once; it comes
  clip('f9_pull', [240, 380, 160, 1000, 1000], 3, 0.1,
    [{ h: [0, 24], n: [6, 39.6], f: [8, 0], g: [-7, 0], a: [-6, 19], s: 214, o: [15, 19], of: 1, r: -16 }, { h: [-2, 20.6], n: [5, 34.4], b: -0.8, r: -20 }, { h: [-1, 25], n: [-4, 42], b: 0.6, o: [10, 42], r: 8 }, { h: [0, 25.4], n: [0, 43], b: 0, o: [10, 38], r: 0 }, { n: [0, 42.4] }],
    [{ h: [0, 15], n: [3, 27], f: [6, 0], g: [-6, 0], a: [-6, 13], s: 210, o: [13, 26], of: 1, r: 2 }, { h: [-2, 12], n: [2, 23.4], b: -0.8, r: 6 }, { h: [-2, 15.4], n: [-4, 28], b: 0.6, o: [9, 38], r: 12 }, { h: [0, 15.8], n: [0, 28.8], b: 0, o: [9, 34], r: 6 }, { n: [0, 28.3] }]);
  // over him, with both
  clip('f9_over', [1300, 1300], 0, 0.22,
    [{ h: [0, 25.4], n: [2, 42.6], b: -0.2, f: [6, 0], g: [-6, 0], a: [-7, 20], s: 218, o: [13, 25], of: 1, r: -20 }, { n: [2, 41.8], a: [-7, 19.4], o: [13, 24.4], r: -21 }],
    [{ h: [0, 15.6], n: [0.6, 28.6], b: -0.2, f: [5, 0], g: [-5, 0], a: [-6, 13], s: 210, o: [10, 20], of: 1, r: -2 }, { n: [0.6, 28], a: [-6, 12.6], o: [10, 19.4], r: -3 }]);
  clip('f9_raise', [1200, 1200], 0, 0.42,
    [{ h: [-2, 25], n: [-3, 42], b: 0.7, f: [8, 0], g: [-7, 0], a: [-7, 18], s: 216, o: [-5, 59], of: 1, r: -14 }, { n: [-3.4, 42.4], o: [-6, 59.6] }],
    [{ h: [-2, 15.2], n: [-3, 28], b: 0.7, f: [7, 0], g: [-6, 0], a: [-6, 12], s: 208, o: [-4, 40], of: 1, r: -4 }, { n: [-3.4, 28.4], o: [-5, 40.6] }]);
  clip('f9_cut', [50, 1400, 1400], 1, 0.03,
    [{ h: [3, 22], n: [10, 37], b: -0.6, f: [13, 0], g: [-11, 0], a: [-8, 18], s: 206, o: [21, 25], of: 1, r: -24 }, { h: [3, 20.6], n: [11, 34], b: -1, o: [17, 13], r: -34 }, { n: [11, 33.4], o: [17, 12.6] }],
    [{ h: [2, 13], n: [8, 24], b: -0.6, f: [10, 0], g: [-9, 0], a: [-7, 12], s: 200, o: [17, 19], of: 1, r: -14 }, { h: [2, 12], n: [8.6, 22], b: -1, o: [14, 9], r: -26 }, { n: [8.6, 21.6], o: [14, 8.7] }]);
  // the same cut, and it is not finished: the edge is in the cloth of the hood
  clip('f9_stop', [50, 900, 900], 1, 0.03,
    [{ h: [3, 22], n: [10, 37], b: -0.6, f: [13, 0], g: [-11, 0], a: [-8, 18], s: 206, o: [18, 29], of: 1, r: -24 }, {}, { n: [10, 36.6] }], [{ h: [2, 13], n: [8, 24], f: [10, 0], g: [-9, 0], a: [-7, 12], s: 200, o: [17, 21], of: 1 }, {}, {}]);
  // the hilt goes first. (He goes down on a knee for it: you are small)
  clip('f9_offer', [1300, 1300], 0, 0.3,
    [{ h: [-4, 9.6], n: [3, 25.6], b: -0.5, f: [10, 0], g: [-13, 0], a: [-12, 6], s: 180, o: [15, 16], of: 1, r: -10 }, { n: [3, 25], o: [15, 15.6] }],
    [{ h: [1, 14.8], n: [4, 27], b: -0.5, f: [7, 0], g: [-6, 0], a: [-7, 12], s: 208, o: [15, 19], of: 1, r: -6 }, { n: [4, 26.5], o: [15, 18.6] }]);
  // his own hand: it starts, stops half way, and he looks at it as if it were somebody else's
  clip('f9_half', [420, 1500, 1500], 1, 0.16,
    [{ h: [-4, 9.8], n: [2, 26], b: -0.4, f: [9, 0], g: [-13, 0], a: [12, 19], s: 20, o: [1, 8], of: 0, r: 10 }, { n: [3, 25.6], a: [12.6, 19.4], r: -20 }, { n: [3, 25.2], a: [12.2, 18.6], r: -22 }],
    [{ h: [-3, 6.2], n: [1, 17], b: -0.3, f: [7, 0], g: [-9, 0], a: [9, 13], s: 20, o: [2, 5], r: 16 }, { n: [1.6, 16.8], r: 4 }, { a: [8.6, 12.6] }]);
  clip('f9_take', [900, 900], 0, 0.14,
    [{ h: [-3, 10], n: [6, 25.6], b: -0.7, f: [9, 0], g: [-13, 0], a: [18, 14], s: 20, o: [2, 8], r: 4 }, { r: 6 }],
    [{ h: [-2, 6.6], n: [4, 17], b: -0.6, f: [7, 0], g: [-9, 0], a: [13.4, 13], s: 16, o: [3, 6], r: 16 }, { r: 18 }]);
  // up, on that grip: two hands round one hilt, and the blade stands between the two faces
  clip('f9_up', [300, 260, 260, 1400, 1400], 3, 0.12,
    [{ h: [-4, 12.4], n: [7, 27], b: -1, f: [6, 0], g: [-11, 0], a: [16, 17], s: 30, o: [6, 14], of: 0, r: -8 }, { h: [0, 19], n: [6, 34.6], b: -0.8, f: [5, 0], g: [-7, 1.6], a: [11, 22], s: 62 }, { h: [1, 25.6], n: [2.4, 43], b: 0, f: [4, 0], g: [-4, 0], a: [9, 27], s: 90, o: [-1, 20], r: -14 }, { h: [1, 25], n: [3, 41.6], b: -0.3, a: [9, 25], r: -28 }, { n: [3, 42.2], a: [9, 25.4] }],
    [{ h: [-3, 6], n: [4, 17], b: -0.8, f: [6, 0], g: [-8, 0], a: [12, 15], s: 34, o: [2, 8], of: 0, r: 14 }, { h: [0, 11], n: [3, 23.6], b: -0.6, f: [4, 0], g: [-6, 1.4], a: [10, 18], s: 64 }, { h: [0, 16], n: [0, 29.4], b: 0.2, f: [4, 0], g: [-4, 0], a: [8.6, 21], s: 90, o: [-2, 13], r: 16 }, { h: [0, 15.4], n: [-0.4, 28.4], a: [8.6, 20], r: 26 }, { n: [-0.4, 28.9], a: [8.6, 20.3] }]);
  clip('f9_haul', [300, 260, 260, 1400, 1400], 3, 0.12,
    [{ h: [-6, 10], n: [-1, 26], b: 0.2, f: [9, 0], g: [-13, 0], a: [-10, 9], s: 196, o: [15, 18], of: 1, r: -4 }, { h: [-3, 18], n: [0, 35], f: [6, 0], g: [-8, 0], a: [-7, 15], s: 208, o: [12, 21] }, { h: [0, 25.4], n: [0, 42.6], f: [4, 0], g: [-5, 0], a: [-5, 20], s: 220, o: [8.6, 24.6], r: -20 }, { n: [1.4, 41.4], b: -0.3, o: [8.6, 23.6], r: -30 }, { n: [1.4, 42], o: [8.6, 23.9] }],
    [{ h: [-4, 12.4], n: [-6, 24.6], b: 0.6, f: [9, 0], g: [-10, 0], a: [-9, 11], s: 204, o: [13, 20], of: 1, r: 4 }, { h: [-2, 14], n: [-4, 27], f: [6, 0], g: [-7, 0], o: [10, 23] }, { h: [0, 16], n: [-1, 29.4], b: 0.1, f: [4, 0], g: [-4, 0], a: [-6, 13], s: 210, o: [8.6, 28.4], r: 20 }, { h: [0, 15.6], n: [-1, 28.4], o: [8.6, 26.4], r: 30 }, { n: [-1, 28.9], o: [8.6, 26.8] }]);
  // a hand at the throat, the whole body wound up behind it, and off
  clip('f9_throw', [620, 420, 90, 900, 900], 3, 0.06,
    [{ h: [0, 25.6], n: [1.4, 42.6], b: -0.2, f: [5, 0], g: [-5, 0], a: [-6, 20], s: 222, o: [4, 40], of: 1, r: -14 }, { h: [-1, 21], n: [6, 35.6], b: -1.2, f: [9, 0], g: [-10, 0], a: [-10, 17], s: 200, o: [-2, 32], r: -30 }, { h: [0, 24], n: [-1, 41], b: 0.8, f: [11, 0], g: [-10, 0], a: [-13, 24], s: 206, o: [18, 56], fg: 1, r: 8 }, { h: [0, 24.4], n: [-3, 41.6], b: 1, a: [-14, 25], o: [14, 61], r: 18 }, { n: [-3, 42], o: [13.6, 61.6], r: 19 }], [{}]);
  // the sword up before the face
  clip('f9_salute', [1200, 1200], 0, 0.22, [{ h: [0, 25.8], n: [0.4, 43.4], b: 0, f: [4, 0], g: [-4, 0], a: [8, 34], s: 90, o: [-3, 20], r: 0 }, { n: [0.4, 42.8], a: [8, 33.6] }], [{ h: [0, 15.8], n: [0.4, 28.8], f: [4, 0], g: [-4, 0], a: [7, 22], s: 90, o: [-3, 13], r: 2 }, { n: [0.4, 28.4] }]);

  // ---------------------------------------------------------------- what a hand holds
  var SLOPE = [[1, 0], [8, 1], [5, 1], [3, 1], [2, 1], [3, 2], [1, 1]];
  function even(s) { var c = M.abs(M.cos(s * RAD)), n = M.abs(M.sin(s * RAD)), st = n > c, u = st ? c / n : n / c, i, k = 0; for (i = 1; i < 7; i++) if (M.abs(SLOPE[i][1] / SLOPE[i][0] - u) < M.abs(SLOPE[k][1] / SLOPE[k][0] - u)) k = i; return [st ? SLOPE[k][1] : SLOPE[k][0], st ? SLOPE[k][0] : SLOPE[k][1]]; }      // steel lies on even steps only (rig7.js)
  function second(K, B, t) {                           // the other one's sword, in the far hand. off: how far down the blade the hand is, when the hilt goes first
    var X = G.BODY[t.w], c = M.cos(t.s * RAD), n = M.sin(t.s * RAD), k = [K.grip[0], K.grip[1], K.tip[0], K.tip[1], K.s, K.L, K.bn, K.bm], e = even(t.s), hy = K.handF[1], L = X.blade;
    K.grip[0] = K.handF[0] - c * t.off; K.grip[1] = hy - n * t.off; if (n < 0 && !t.off && K.grip[1] + n * L < 0.6) L = M.max(6, (K.grip[1] - 0.6) / -n);
    K.s = t.s; K.L = L; K.bn = e[0]; K.bm = e[1]; C.blade(K, X); K.grip[0] = k[0]; K.grip[1] = k[1]; K.s = k[4]; K.L = k[5]; K.bn = k[6]; K.bm = k[7];
    C.next(); C.cap(K.handF[0], hy, 1.5, K.handF[0], hy, 1.5, B.mat.gloveF);
  }
  var NOW = {}, wired = false;
  var CUTS = [[-3.4, 9, 1.4, 7], [-0.6, 5.4, 3.8, 7.6], [-3.6, 4.6, -0.4, 2.6], [0.4, 1.6, 3.6, 3.6], [-3.2, 0.4, 1.8, -1], [0.2, -3.4, 3.2, -2]];      // none of them lies like another: six different blows
  function seams(K, n) {                               // one for each time: over the breast, each laid down like a tally
    var m = K.mid, U = K.U, F = K.F, i, u, w;
    for (i = 0; i < 6; i++) { if (i >= n) continue; u = CUTS[i]; w = n - i < 1.5 && n < 7 ? SEAM[5] : SEAM[4]; C.line(m[0] + F[0] * u[0] + U[0] * u[1], m[1] + F[1] * u[0] + U[1] * u[1], m[0] + F[0] * u[2] + U[0] * u[3], m[1] + F[1] * u[2] + U[1] * u[3], w, 1); }
  }
  // The blow he was given lies in his blade (a.held7: { m, step }): S makes it longer, G broader, F more than one. It runs in from the point to the hilt, in four steps.
  var HUE = { S: 19, G: 28, F: 30 };
  function lay(K, u0, w, c0, c1) {                     // a strip along the blade, from u0 of its length to the point. c0 its edges, c1 the middle
    var D = C.D, e = even(K.s), s = e[1] > e[0], a = M.max(e[0], e[1]), b = M.min(e[0], e[1]), c = M.cos(K.s * RAD), n = M.sin(K.s * RAD), L = K.L * D * M.max(M.abs(c), M.abs(n)), sx = c < 0 ? -1 : 1, sy = n < 0 ? 1 : -1, bx = M.floor(C.X0 + K.grip[0] * D), by = M.floor(C.Y0 - K.grip[1] * D), i, j, k, q; C.next();
    for (i = M.round(L * u0); i <= L; i++) { k = M.floor(i * b / a + 0.5); q = M.max(1, M.round(M.min(w * D, L - i + 1))); for (j = 0; j < q; j++) C.set(bx + sx * (s ? k : i) + (s ? j - (q >> 1) : 0), by + sy * (s ? i : k) + (s ? 0 : j - (q >> 1)), j && j < q - 1 ? c1 : c0); }
  }
  function given(K, h, u) {                            // u: how much of it is there, 0.25 .. 1
    var s = K.s, i, c = HUE[h.m], n = h.step;
    if (h.m === 'S') lay(K, 1 - 0.55 * u, 1.6 + n * 0.4, c, Q.bone[5]); else if (h.m === 'G') lay(K, 1 - 0.85 * u, 2 + n * 2, c, Q.steel[4]);
    else { for (i = n; i > 0; i--) { K.s = s + (M.cos(s * RAD) < 0 ? -17 : 17) * i; lay(K, 1 - 0.8 * u, 1.6, c, c); } K.s = s; }
  }
  function wire() {
    if (wired) return; wired = true; if (R.Art.PLACE7 && R.Art.PLACE7[9]) R.Art.PLACE7[9].pals.forEach(function (p) { [19, 28, 30, SEAM[3], SEAM[4], SEAM[5]].forEach(function (i) { if (p.indexOf(i) < 0) p.push(i); }); });      // his gold is gold at every hour
    ['k9', 'ash7'].forEach(function (id) {
      var B = G.BODY[id], d0 = B.draw, l0 = B.live;
      B.live = function (P, s, a) { if (l0) l0.call(this, P, s, a); NOW[id] = a; };
      B.draw = function (c, K) {
        var a = NOW[id], L0 = K.L, blade = C.blade, sheet = C.sheet, poly = C.poly, line = C.line, body = this, i, far, h = a && !a.bare7 && a.held7 || null, u = h ? h.m + h.step : ''; if (a && a.was7 !== u) { a.was7 = u; a.at7 = R.Engine.real; } if (!a || !(h || a.bare7 || a.two7 || a.open7 !== undefined && a.open7 !== null)) return d0.call(this, c, K);
        try {
          if (a.bare7) { K.L = 0; C.blade = function () {}; }
          if (a.open7 !== undefined && a.open7 !== null) {
            C.sheet = function (q) { if (q !== K.cloak && q !== K.cape) sheet.apply(C, arguments); };
            C.poly = function (p, col, x, y) { if (x === K.head[0] && y === K.head[1] && col !== Q.wood[4]) return; poly.apply(C, arguments); };      // the hood was a part of it
            C.line = function (x0, y0, x1, y1, col) { if (col === Q.bone[4] || col === Q.bone[3]) return; line.apply(C, arguments); if (col === Q.wood[1] && M.abs(y0 - y1) < 8 && M.abs(y0 - K.hip[1]) < 6) { C.line = line; seams(K, a.open7); } };
          }
          if (h) {      // over the shoulder the blade is behind him, and the longest of his point higher, or they would leave the picture
            u = M.min(4, 1 + M.floor((R.Engine.real - a.at7) / 0.08)) / 4; far = !K.swN || K.sb || K.clip === 'tell_S';
            if (h.m === 'S') { if (K.clip === 'tell_S' && h.step > 1 && id === 'k9') { K.s = h.step > 2 ? 123.7 : 135; K.bn = h.step - 1; K.bm = h.step * 2 - 3; } i = M.sin(K.s * RAD); K.L *= 1 + [0.25, 0.6, 1][h.step - 1] * u; if (i < 0 && K.grip[1] + i * K.L < 0.6) K.L = M.max(L0, (K.grip[1] - 0.6) / -i); far = false; }
            if (far) given(K, h, u);
          }
          d0.call(this, c, K); if (h && !far) given(K, h, u);
        } finally { K.L = L0; C.blade = blade; C.sheet = sheet; C.poly = poly; C.line = line; }
        if (a.two7) second(K, body, a.two7);
      };
    });
  }

  R.Duel7Fall = function (d) {
    var k = d.k, st = d.st, P = d.P, V = d.V, cam = d.cam, sfx = k.sfx, A = null, t0 = 0; wire(); P.bare7 = V.bare7 = P.two7 = V.two7 = null; P.open7 = V.open7 = null;

    // ---------------------------------------------------------------- what lies about: a sword that nobody holds, a cloak that nobody wears
    function dot() { return C.D > 1.7 ? 0.5 : C.D > 1.3 ? 2 / 3 : 1; }                          // the pixel the bodies are drawn with
    function sword(g, B, x, y, a, L) {                                                      // its grip at x, y; the point at a, in degrees, up is +
      var u = dot(), c = M.cos(a * RAD), s = -M.sin(a * RAD), st0 = M.abs(s) > M.abs(c), n = M.round(L * M.max(M.abs(c), M.abs(s)) / u), w = M.max(2, M.round(L * 0.055 / u)), i, j, q, X, Y, sx = c < 0 ? -1 : 1, sy = s < 0 ? -1 : 1, r = B.steel || Q.steel, z = L / B.blade;
      function put(col, X, Y) { g.fillStyle = hex[col]; g.fillRect(M.round(X / u) * u, M.round(Y / u) * u, u, u); }
      function bar(col, p0, q0, p1, q1, w) { var m = M.ceil(M.max(M.abs(p1 - p0), M.abs(q1 - q0)) / u), i, e, f; for (i = 0; i <= m; i++) for (e = 0; e < w; e++) for (f = 0; f < w; f++) put(col, p0 + (p1 - p0) * i / M.max(1, m) + (e - w / 2) * u, q0 + (q1 - q0) * i / M.max(1, m) + (f - w / 2) * u); }
      for (i = 1; i <= n; i++) { q = i > n - 2 * z ? 1 : i > n - 6 * z ? M.max(1, w - 1) : w; X = x + (st0 ? c / M.abs(s) * i * u : sx * i * u); Y = y + (st0 ? sy * i * u : s / M.abs(c) * i * u); for (j = -1; j <= q; j++) put(j < 0 || j === q ? Q.night[0] : j === 0 ? r[5] : j === q - 1 && q > 2 ? r[2] : r[3], X + (st0 ? (j - w / 2) * u : 0), Y + (st0 ? 0 : (j - w / 2) * u)); }
      bar(Q.wood[4], x - c * 4.4 * z, y - s * 4.4 * z, x + c * z, y + s * z, M.round(2 * z)); bar(Q.gold[3], x + c * 1.6 * z - s * 3 * z, y + s * 1.6 * z + c * 3 * z, x + c * 1.6 * z + s * 3 * z, y + s * 1.6 * z - c * 3 * z, M.max(1, M.round(1.5 * z / u))); bar(Q.gold[3], x - c * 5 * z, y - s * 5 * z, x - c * 5 * z, y - s * 5 * z, M.round(2.4 * z / u));
    }
    function planted(g, w, x, y) {                                                          // upright, and the grass before it
      var B = G.BODY[w], u = dot(), hy = B.blade - 7, q = A.sway > 0 ? M.round(M.sin(A.t * 46) * A.sway * 2) : 0, i; sword(g, B, x, y - hy, -90 + q * 2, hy + 1);
      g.fillStyle = hex[Q.teal[0]]; for (i = -3; i < 4; i++) { q = [3, 5, 4, 2, 6, 4, 3][i + 3]; g.fillRect(M.round(x + i * 1.6), y + 2 - q, 1, q + 1); }
    }
    // cloth in the wind: columns, light where it rises to the light and dark where it falls away. It leads with its left edge
    var EDGES = [[-2.153, BRAN], [-1.471, HUSK], [-0.535, OAT], [0.535, Q.bone[4]], [1.471, OAT], [2.153, HUSK], [4.13, BRAN]];      // up to which place in a wave, which tone
    function cloth(g, x, y, W, H, tm) {
      var i, k, m, u, b, yc, hh, lo, v, w, p, X, n = M.round(W), tone; for (i = 0; i < n; i++) {
        u = i / n; X = M.round(x - W / 2 + i); if (X < 0 || X > 179) continue; b = u * 8.4 - tm * 5; hh = H * 0.5 * (0.1 + 0.9 * M.sqrt(M.sin(PI * cl(u * 0.9 + 0.03))));
        yc = y + M.sin(b) * H * 0.13 * (0.35 + u) + M.sin(u * 3 - tm * 2.2) * H * 0.16 - (u - 0.5) * H * 0.35; lo = hh + [0, 1, 3, 4, 2, 0, 0, 3][(i * 0.5 / M.max(1, H / 40) | 0) & 7] * H / 60;
        p = b + M.sin(u * 5 + tm) * 0.8; p = p - M.floor((p + 4.13 - 2 * PI + 2 * PI) / (2 * PI)) * 2 * PI; if (p < -2.153) p += 2 * PI; if (p > 4.13) p -= 2 * PI; for (k = 0; k < 6 && EDGES[k][0] < p; k++);      // walk down the column from one fold into the next
        v = yc - hh; g.fillStyle = hex[Q.night[0]]; g.fillRect(X, M.round(v) - 1, 1, M.round(hh + lo) + 2);
        for (m = 0; m < 9 && v < yc + lo; m++) { tone = EDGES[k][1]; w = (EDGES[k][0] - p) / 2.4 * H; w = M.min(yc + lo - v, M.max(1, w)); g.fillStyle = hex[tone]; g.fillRect(X, M.round(v), 1, M.max(1, M.round(v + w) - M.round(v))); v += w; p = EDGES[k][0]; if (++k > 6) { k = 0; p -= 2 * PI; } }
      }
    }
    function aux() {
      if (A) { st.aux = A; return; }
      A = { t: 0, rise: 0, fly: null, stuck: null, cloth: null, shade: 0, still: false, broken: -1, sway: 0,
        step: function (dt) {
          var a, w, q; A.t += dt; st.rise = A.rise;                 // (the place itself puts it back to 0 with every picture)
          A.sway = M.max(0, A.sway - dt * 1.3); if (A.fly) A.fly.t += dt; if (A.cloth) A.cloth.t += dt;
          for (w = 0; w < 2; w++) { a = w ? V : P; if ((q = a.two7) && q.to !== q.s) q.s = M.abs(q.to - q.s) <= q.v * dt ? q.to : q.s + (q.to > q.s ? 1 : -1) * q.v * dt; }
          if (A.still && R.Art.kit9 && (q = R.Art.kit9.A())) q.at = M.floor((R.Engine.real || 0) * 10);      // no wind: the grass stays as it is
          if (A.broken >= 0) { A.broken = M.min(1.9, A.broken + dt * 0.4); d.karma.broken = A.broken; }
        },
        draw: function (g, layer, fy, ox, still, mode) {
          var q, u, x, y; if (mode) return;
          if (layer === 0 && A.shade > 0) shadow(g, fy, ox);
          if (layer === 1 && A.stuck) planted(g, A.stuck.w, A.stuck.x - ox, fy);
          if (layer !== 2) return;
          if ((q = A.fly)) { u = cl(q.t / q.sec); x = mix(q.x0, q.x1, u < 0.5 ? eio(u * 2) * 0.5 : 0.5 + eio(u * 2 - 1) * 0.5); y = q.y0 + (q.y1 - q.y0) * u * u - q.h * M.pow(M.sin(PI * M.pow(u, 0.86)), 0.8); sword(g, G.BODY[q.w], x - ox, fy + y, q.a0 + (q.a1 - q.a0) * u, G.BODY[q.w].blade * (1 + q.big * M.pow(M.sin(PI * u), 1.4))); if (u >= 1) A.fly = null; }
          if ((q = A.cloth)) { u = q.t / q.sec; if (u >= 1) { A.cloth = null; return; } x = 90 + M.cos(u * 3.4 - 0.5) * (30 + 60 * u) * (1 - u * 0.2) - u * u * 70; x = mix(q.x - ox, x, eio(u * 4)); y = mix(-58, -170 - u * 130, eio(u * 1.7)); cloth(g, x, fy + y, mix(26, 250, eio(u * 3)) * (1 - eio((u - 0.5) * 2) * 0.86), mix(20, 170, eio(u * 3)) * (1 - eio((u - 0.5) * 2) * 0.86), q.t); }
        } };
      st.aux = A;
    }
    function shadow(g, fy, ox) {                                                            // his, from his feet over you: it comes as he comes
      var e = V.flip ? -1 : 1, x = V.x - ox, i, w, n = M.round(70 * A.shade); g.fillStyle = hex[Q.teal[0]]; for (i = 0; i < n; i++) { w = i < 44 ? 4 + i * 0.12 : i < 48 ? 3 : 6; g.fillRect(M.round(x + e * i), M.round(fy + 3 + i * 0.12 - w / 2), 1, M.round(w)); }
    }
    function done(cam0) { A = null; st.aux = null; st.wild = null; if (cam0) { cam.hold = null; cam.zf = 0; } P.two7 = V.two7 = P.bare7 = V.bare7 = null; k.dark(0); k.black(0); }
    function* rise(to, sec) { var a = A ? A.rise : 0, t = 0; while (t < sec) { t += 1 / 30; if (A) A.rise = M.round(mix(a, to, eio(t / sec))); yield 1 / 30; } }      // the ground is lifted out from under the two buttons
    function hold(a, w, s, off) { a.two7 = { w: w, s: s, to: s, v: 0, off: off || 0 }; }
    function turn(a, to, sec) { var q = a.two7; if (!q) return; q.to = to; q.v = M.abs(to - q.s) / M.max(0.01, sec); }
    function* walk(a, x, back) { var f = a.flip, s = k.walk(a, x), t = 0; if (back) { a.flip = f; a.rate = 1; } while (t < s) { yield M.min(0.35, s - t); t += 0.35; if (t < s) sfx('step', a === V ? 0.6 : 0.85, 0.5); } k.halt(a); a.x = a.px = x; k.play(a, 'stand'); }

    // ---------------------------------------------------------------- down: X stands, L falls. e: from X to L
    var MID = 92, GAP = { r: 40, p: 40 };
    function* down(w) {
      var L = w === 'p' ? P : V, X = L === P ? V : P, e = L.x < X.x ? -1 : 1, big = L === V, x1, lw = big ? 'k9' : 'ash7';
      k.reset(); k.halt(P); k.halt(V); k.face(P); k.face(V); A = null; aux(); st.top = X === P ? 'p' : 'r'; cam.fast = 8; cam.hold = MID; cam.zf = 1.5; L.bare7 = L.two7 = null;
      k.play(X, 'dash', 0.12); k.play(L, 'guard', 0.12, 0, 1); k.go(X, L.x - e * 38, 0.2, k.eIn); sfx('dash', 0.8, 0.7); yield 0.12; k.cut(X, 'uppercut', 0.1); yield 0.1;
      // the hand is empty
      L.bare7 = true; k.play(L, 'f9_torn'); L.white = 40; sfx('clang', 0.7, 1); sfx('hit', 0.6, 0.8); k.spark(L.x - e * 6, big ? -44 : -30, 14, -PI / 2, 1.4, 240, 23, 21); k.shake(4); k.punch(0.2); d.buzz(40);
      x1 = X.x - e * (big ? 13 : 15); A.fly = { w: lw, t: 0, sec: 2.7, x0: L.x - e * 6, x1: x1, y0: big ? -54 : -38, y1: -(G.BODY[lw].blade - 7), h: big ? 118 : 134, a0: 90, a1: 90 + e * 1260, big: big ? 1.5 : 1.9 };
      k.hold(0.16); yield 0.1; sfx('silence', 1); cam.fast = 5; cam.zf = 1; st.top = X === P ? 'p' : 'r'; yield 0.5;
      for (var i = 0; i < 4; i++) { sfx('whoosh_f', 0.5 + i * 0.05, 0.35 - i * 0.04); yield i < 3 ? 0.42 : 0.3; }
      k.play(L, 'f9_knee'); if (w === 'p') k.play(X, 'stand'); yield 0.36;
      // two things touch the ground at once: the point, and the knee
      A.fly = null; A.stuck = { w: lw, x: x1 }; A.sway = 1; sfx('land', 0.7, 0.7); sfx('clank', 0.5, 0.8); k.puff(x1, 20, true); k.puff(L.x, e * 20, true); k.shake(2.5); k.ring(x1, 1, 26, 0.2, 0.7, Q.gold[4], 2); d.buzz(25); yield 0.1; sfx('bell', 0.5, 0.5); yield 0.75;
      // you turn your back on him to get it, and nothing happens
      X.flip = !X.flip; k.play(X, 'f9_pull'); sfx('step', big ? 0.9 : 0.6, 0.6); yield 0.24; sfx('clash_s', 0.4, 0.25); yield 0.38; A.stuck = null; hold(X, lw, -90); turn(X, 60, 0.18); sfx('draw', big ? 0.7 : 0.9, 0.9); k.puff(x1, 10, true); yield 0.5;
      X.flip = !X.flip; k.play(X, 'f9_over'); turn(X, big ? 0 : -46, 0.4); if (big) k.go(X, L.x - e * 49, 0.5, k.eIO); sfx('step', big ? 0.9 : 0.6, 0.6); cam.fast = 4; cam.hold = (X.x + L.x) / 2; cam.zf = 1.5; if (w === 'p') { k.go(X, L.x - e * 36, 0.5, k.eIO); for (i = 0; i < 8; i++) { A.shade = (i + 1) / 8; yield 0.06; } } yield* rise(-40, 0.5);
    }

    // ---------------------------------------------------------------- the blow, by whoever has both swords: up, a breath, down. stop: it is not finished
    function* blow(X, L, e, hit, stop) {
      cam.fast = 4; cam.hold = (X.x + L.x) / 2; cam.zf = 1.5; k.play(X, 'f9_raise'); turn(X, 128, 0.44); sfx('draw', 0.5, 0.5); sfx('hunt_silence', 1, 0.6); yield 1.35;
      k.play(X, stop ? 'f9_stop' : 'f9_cut'); if (!stop) k.go(X, L.x - e * 37, 0.06, k.eIn); turn(X, stop ? 2 : -24, 0.05); sfx('whoosh_s', 0.7, 0.9); yield 0.06;
      if (stop) return; k.hold(0.22); hit(); sfx('hit', 0.45, 1); d.buzz(80); turn(X, -52, 0.1); k.play(L, 'f9_knee', 0.5, 1, 1); L.white = 50;
    }

    function* giveR() {
      var e = V.x < P.x ? -1 : 1, i, x; aux(); st.top = 'p'; cam.fast = 4; cam.zf = 1.5; cam.hold = (P.x + V.x) / 2;
      // the hilt goes first
      if (!P.two7) hold(P, 'k9', -18); k.go(P, V.x - e * 46, 0.4, k.eIO); k.play(P, 'f9_offer'); sfx('step', 0.9, 0.4); P.two7.s = P.two7.s < 0 ? P.two7.s + 360 : P.two7.s; turn(P, 160, 0.5); for (i = 1; i < 11; i++) { P.two7.off = 14 * i / 10; yield 0.05; } sfx('clash_s', 1.2, 0.2); yield 0.45; cam.fast = 3; cam.zf = 2;
      k.play(V, 'f9_half'); yield 1.9; k.play(V, 'f9_take'); yield 0.16;
      // he has it
      cam.zf = 2; cam.fast = 6; sfx('clank', 0.8, 0.5); sfx('bell', 0.9, 0.6); d.buzz(30); V.bare7 = null; P.two7 = null; st.top = 'r'; yield 0.7;
      k.play(P, 'f9_haul'); k.play(V, 'f9_up'); sfx('yank', 0.6, 0.35); k.go(V, P.x + e * 18, 0.8, k.eIO); yield 0.42; sfx('step', 0.6, 0.7); yield 0.38; sfx('step', 0.9, 0.5); sfx('bell', 0.6, 0.6); cam.hold = P.x + e * 9; yield 1.15;      // breast to breast
      x = P.x; cam.zf = 1; cam.fast = 3; cam.hold = MID; k.play(P, 'stand'); st.top = 'r'; k.play(V, 'low', 0.3); k.go(V, x + e * 44, 0.62, k.eIO); sfx('step', 0.6, 0.5); yield* rise(0, 0.32); sfx('step', 0.64, 0.5); yield 0.34;
      k.play(V, 'bow', 0.34, 0, 2); sfx('bow', 0.8, 0.8); yield 0.8;
      // and off
      k.play(V, 'f9_throw'); sfx('hunt_silence', 1, 0.5); yield 0.62; sfx('step', 0.5, 0.6); yield 0.42;
      V.open7 = 0; A.cloth = { t: 0, sec: 2.7, x: V.x - e * 14 }; d.karma.step = 2; sfx('gust', 0.7, 1); sfx('whoosh_f', 0.35, 1); k.shake(3); d.buzz(50); k.go(P, P.x - e * 6, 0.4, k.eOut); yield 1.5; cam.fast = 5; cam.hold = V.x; cam.zf = 2; k.play(V, 'stand'); yield 0.55;
      for (i = 1; i < 7; i++) { V.open7 = i; sfx('bell', 0.7 + i * 0.1, 0.35); sfx('tick', 0.6 + i * 0.08, 0.3); yield 0.17; } V.open7 = 7; yield 0.4;
      cam.fast = 4; cam.zf = 1; cam.hold = MID; k.play(V, 'f9_salute'); sfx('guard_up', 0.6, 0.6); yield 0.6; yield* apart(e, true);
    }
    // both armed, about 70 apart round the middle
    function* apart(e, soft) {
      k.play(V, 'stand'); k.play(P, 'stand'); st.top = null; k.go(P, 90 - e * 35, 0.6, k.eIO); k.go(V, 90 + e * 35, 0.6, k.eIO); if (soft) sfx('step', 0.7, 0.5); yield 0.3; sfx('step', 0.6, 0.4); yield* rise(0, 0.36); k.halt(P); k.halt(V); P.x = P.px = 90 - e * 35; V.x = V.px = 90 + e * 35; k.face(P); k.face(V); done(true);
    }
    function* giveP() {
      var e = P.x < V.x ? -1 : 1, i; aux(); st.top = 'r'; if (!V.two7) hold(V, 'ash7', -46);
      yield* blow(V, P, e, null, true); sfx('step', 1.6, 0.3); k.hold(0.1); yield 1; turn(V, 14, 0.5); sfx('tick', 0.5, 0.3); yield 0.7;      // the hood goes up with it, a little
      k.play(V, 'f9_offer'); k.go(V, P.x - e * 42, 0.4, k.eIO); A.shade = 0; turn(V, 164, 0.5); cam.zf = 2; for (i = 1; i < 11; i++) { V.two7.off = 10 * i / 10; yield 0.05; } sfx('land', 0.8, 0.3); yield 0.5;
      k.play(P, 'f9_half'); yield 0.7; k.play(P, 'f9_take'); yield 0.16; P.bare7 = null; V.two7 = null; st.top = 'p'; sfx('clank', 1, 0.5); sfx('bell', 0.9, 0.6); d.buzz(30); yield 0.4; d.line('UP.', 1.1); yield 0.3;
      k.play(P, 'f9_up'); k.play(V, 'f9_haul'); sfx('yank', 0.7, 0.35); k.go(P, V.x + e * 18, 0.8, k.eIO); yield 0.4; sfx('step', 0.9, 0.6); yield 0.4; sfx('step', 0.6, 0.6); sfx('bell', 0.6, 0.6); cam.hold = (P.x + V.x) / 2; yield 1.1; cam.fast = 3; cam.zf = 1; cam.hold = MID; yield* apart(-e, true);
    }
    function* cut(w, hit) {
      var L = w === 'p' ? P : V, X = L === P ? V : P, e = L.x < X.x ? -1 : 1, lw = L === V ? 'k9' : 'ash7', x; aux(); st.top = X === P ? 'p' : 'r'; if (!X.two7) hold(X, lw, -30); A.shade = 0; d.music(null, 0.2);
      yield* blow(X, L, e, hit, false); A.still = true; if (w === 'r') { A.broken = 0; d.karma.broken = 0; } yield 0.9; cam.fast = 5; cam.zf = 1; cam.hold = MID; yield* rise(0, 0.4); yield 1;
      // nobody says anything. The sword is left where it can be reached
      X.two7 = null; x = X.x + e * 14; A.stuck = { w: lw, x: x }; A.sway = 0.6; sfx('clank', 0.4, 0.5); k.play(X, 'stand'); k.go(X, 90 - e * 35, 0.9, k.eIO); yield 0.45; sfx('step', X === V ? 0.6 : 0.85, 0.4); yield 0.45; k.play(X, 'stand');
      k.play(L, 'f9_up', 1, 0, 2); yield 0.36; sfx('step', L === V ? 0.5 : 0.8, 0.5); yield 0.7; k.play(L, 'stand'); yield* walk(L, x + e * 14);
      k.play(L, 'f9_pull'); yield 0.62; A.stuck = null; hold(L, lw, -90); turn(L, 40, 0.24); sfx('draw', L === V ? 0.6 : 0.9, 0.5); yield 0.5; L.two7 = null; L.bare7 = null; k.play(L, 'stand'); yield 0.1;
      yield* apart(X === P ? e : -e, false);
    }
    return { down: down, give: function (w) { return w === 'p' ? giveP() : giveR(); }, cut: cut };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
