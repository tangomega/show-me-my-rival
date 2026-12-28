// SHOW ME MY RIVAL 2.0 - the Draught: how he waits there, the blows he wins, and how you go over the edge. See v2/LOOK.md, draught_place.js for the options.
// A = him, L = you, d the way from him to you (-1: you have the left end). One idea each; the sentence above a move says it.
// Every move knows two cases: at() you stand at the edge, a stone breaks and you need a way back up; or he stands there, and the wind is against him.
(function (R) {
  'use strict';
  var PI = Math.PI, M = Math, F = R.Fort, H = F.H, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q = R.Pal.R7, INK = Q.night[0], BONE = Q.bone, STEEL = Q.steel, RED = Q.cloth, WOOD = Q.wood, ID = 'draught', MT = R.Grit.stain.HUES[0];
  var S, k, st, cam, o, T = 0, BL = 55;                                          // BL: his blade, from the guard to the tip
  var sfx = H.sfx, near = function (z, x) { H.near(S, z, x); }, jump = function (z, x) { H.jump(S, z, x); }, loose = function (z) { H.loose(S, z); };
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; T = 0; }
  function at() { return o.edge === 'p'; }
  function rnd(a, b) { return a + M.random() * (b - a); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ================================================================ bodies that only this file needs (units and letters: show/art/poses7.js)
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // heels over nothing: the arms go round
  clip('dh_teeter', [130, 110, 130, 110], { loop: true, fast: 0.07 }, [
    { h: [-1, 15.4], n: [-5, 25.6], b: 1.4, f: [3, 0], g: [-3, 0], a: [-15, 27], s: 128, o: [9, 33], of: 1, r: -8 }, { h: [0, 15], n: [-3, 25.4], b: 0.8, f: [3, 0], g: [-3, 0], a: [-12, 33], s: 104, o: [14, 25], of: 1, r: -16 },
    { h: [2, 14.6], n: [3, 25], b: -0.8, f: [3, 0], g: [-3, 0], a: [-6, 34], s: 80, o: [13, 16], of: 1, r: -20 }, { h: [0, 15], n: [-2, 25.6], b: 0.6, f: [3, 0], g: [-3, 0], a: [-14, 30], s: 112, o: [13, 28], of: 1, r: -10 }], [
    { h: [-1.6, 9.4], n: [-5, 17.2], b: 1.4, f: [2, 0], g: [-3, 0], a: [-14, 19], s: 150, o: [6, 26], of: 1, r: -6 }, { h: [0, 9], n: [-3, 17.2], b: 0.8, f: [2, 0], g: [-3, 1.6], a: [-11, 25], s: 118, o: [10, 20], of: 1, r: -14 },
    { h: [2.4, 8.6], n: [4, 16.2], b: -1, f: [2, 0], g: [-7, 5], a: [-4, 25], s: 84, o: [13, 11], of: 1, r: -22 }, { h: [0, 9], n: [-2, 17.4], b: 0.6, f: [2, 0], g: [-3, 0.6], a: [-13, 22], s: 130, o: [9, 23], of: 1, r: -8 }]);
  // by the hands, from an edge 38 above his feet; then up
  clip('dh_hang', [190, 170, 190, 170], { loop: true, fast: 0.05 }, null, [
    { h: [-4, 6.4], n: [-1, 15], b: 0.4, f: [-5, -5], g: [-1, -3], a: [4, 26.6], l: 0, o: [6, 26.8], of: 1, r: 16 }, { h: [-3, 6], n: [-0.6, 14.8], b: 0.6, f: [1, -3], g: [-6, -4], a: [4, 26.6], l: 0, o: [6, 26.8], of: 1, r: 22 },
    { h: [-2, 6.4], n: [-0.4, 15], b: 0.2, f: [4, 0], g: [-3, -5], a: [4, 26.6], l: 0, o: [6, 26.8], of: 1, r: 10 }, { h: [-4, 6], n: [-1, 14.8], b: 0.6, f: [-2, -5], g: [3, -1], a: [4, 26.6], l: 0, o: [6, 26.8], of: 1, r: 20 }]);
  clip('dh_haul', [130, 170, 150, 170], { fast: 0.07, snap: [0.4, 0.3, 0.3, 0] }, null, [
    { h: [-4, 7.4], n: [-0.6, 16.4], b: 0.4, f: [2, 0], g: [-4, -3], a: [4, 25], l: 0, o: [6, 25.4], of: 1, r: 20 }, { h: [-4, 6], n: [2, 14.4], b: -1.2, f: [-2, 0], g: [-8, -2], a: [5, 14], l: 0, o: [8, 14], of: 1, r: 4 },
    { h: [-3, 9], n: [4, 14.6], b: -1.6, f: [4, 4], g: [-7, 0], a: [5, 4], l: 0, o: [9, 4], of: 1, r: -14 }, { h: [-3, 6.6], n: [3, 13.6], b: -1.4, f: [4, 0], g: [-6, 0], a: [-6, 7], s: 200, o: [8, 1], of: 1, r: 10 }]);
  // you, bent double against the wind, one arm before the face
  function bent(f, g, y) { return { h: [-4, 8 + y], n: [5.6, 13.4 + y], b: -1.6, f: f, g: g, a: [-8, 9], s: 196, o: [11, 16.4], of: 1, r: -26 }; }
  clip('dh_bent', [170, 150, 170, 150], { loop: true, fast: 0.12 }, null, [bent([6, 0], [-9, 1], 0), bent([0, 0], [-3, 4], 0.7), bent([-9, 1], [6, 0], 0), bent([-3, 4], [0, 0], 0.7)]);
  // he, flat in the wind, both hands on something that stands 27 behind his feet
  clip('dh_flag', [90, 90, 90], { loop: true, fast: 0.07 }, [
    { h: [1, 12.6], n: [-9, 17.6], b: 0.4, f: [16, 9.6], g: [13, 5.4], a: [-19, 19.6], l: 0, o: [-18.4, 16.4], of: 1, r: 26 }, { h: [1, 12], n: [-9, 17.2], b: 0.9, f: [15.4, 11], g: [14, 7], a: [-19, 19.6], l: 0, o: [-18.4, 16.4], of: 1, r: 24 },
    { h: [1, 13.2], n: [-9, 18], b: -0.3, f: [16.4, 7.6], g: [12, 4], a: [-19, 19.6], l: 0, o: [-18.4, 16.4], of: 1, r: 28 }],
    [{ h: [1, 10.6], n: [-7, 11.6], b: 0.4, f: [12, 13], g: [11, 9], a: [-15, 13.6], l: 0, o: [-14.6, 11], of: 1, r: 20 }, { h: [1, 9.8], n: [-7, 11.4], b: 0.8, f: [12, 14], g: [11.4, 11], a: [-15, 13.6], l: 0, o: [-14.6, 11], of: 1, r: 20 }, { h: [1, 11.2], n: [-7, 11.8], b: -0.2, f: [12.4, 11.6], g: [10.6, 8], a: [-15, 13.6], l: 0, o: [-14.6, 11], of: 1, r: 20 }]);
  clip('dh_boots', [80, 90, 160], { contact: 1, snap: [0.6, 0, 0], fast: 0.03 }, [
    { h: [-3, 17], n: [-9, 24], b: 1, f: [3, 15], g: [1, 11], a: [-17, 19.6], l: 0, o: [-16.4, 16.4], of: 1, r: -8 }, { h: [6, 13], n: [-6, 17], b: 0, f: [25, 12], g: [23, 8], a: [-16, 19.6], l: 0, o: [-15.4, 16.4], of: 1, r: 12 }, { h: [4, 13], n: [-7, 18], b: 0.4, f: [19, 9], g: [14, 5], a: [-17, 19.6], l: 0, o: [-16.4, 16.4], of: 1, r: 12 }]);
  // under your feet: all of him goes down, and the blade lies on the floor
  clip('dh_mow', [150, 60, 420], { contact: 1, snap: [0.8, 0, 0], fast: 0.05, quiet: false }, [
    { h: [-6, 12], n: [-2, 21.4], b: -0.6, f: [7, 0], g: [-11, 0], a: [-13, 11], s: 176, o: [8, 14], r: -8 }, { h: [2, 7.6], n: [9, 15.4], b: -1.2, f: [14, 0], g: [-13, 0], a: [18, 3.4], s: -2, o: [-5, 13], r: 4 }, { h: [2, 7.2], n: [8.6, 15], b: -1.2, f: [14, 0], g: [-13, 0], a: [18, 3.2], s: -2, o: [-6, 12], r: 2 }]);
  // the whole sword at the end of the whole arm: standing, walking you back, being pushed back
  function tip(h, n, f, g, y) { return { h: h, n: n, b: -0.3, f: f, g: g, a: [n[0] + 14.6, 23.4 + (y || 0)], s: -3, o: [-7, 17], r: 0 }; }
  clip('dh_tip', [300, 300], { loop: true, fast: 0.05, quiet: false }, [tip([-1, 15.4], [1.4, 26.4], [9, 0], [-8, 0]), tip([-1, 15.1], [1.4, 26], [9, 0], [-8, 0], -0.4)]);
  clip('dh_tipwalk', [110, 100, 110, 100], { loop: true, fast: 0.08 }, [tip([0, 15.4], [3, 26.2], [10, 0], [-10, 1.4]), tip([0, 16], [3, 26.8], [2, 0], [-1, 4]), tip([0, 15.4], [3, 26.2], [-10, 1.4], [10, 0]), tip([0, 16], [3, 26.8], [-1, 4], [2, 0])]);
  clip('dh_tipback', [120, 120], { loop: true, fast: 0.08 }, [tip([-5, 11.4], [2.6, 21.4], [9, 0], [-14, 0], -3), tip([-5, 11.8], [2.2, 21.8], [9, 0], [-14, 0], -2.6)]);
  // the lever: the blade over a stone, both boots on the hilt, down
  clip('dh_lever', [260, 200, 70, 420], { contact: 2, snap: [0, 0.3, 0.7, 0], fast: 0.06 }, [
    { h: [-3, 12], n: [2, 22], b: -0.8, f: [7, 0], g: [-10, 0], a: [9, 14.6], s: -17, o: [6, 15], of: 1, r: 0 }, { h: [-2, 21], n: [2, 31], b: -0.8, f: [6, 14], g: [1, 14.4], a: [9, 15], s: -17, o: [6, 16], of: 1, r: -18 },
    { h: [0, 9], n: [2, 19.6], b: -0.6, f: [6, 1], g: [1, 1], a: [9, 3], s: 24, o: [7, 5], of: 1, r: 12 }, { h: [-1, 8.6], n: [0.6, 19.4], b: 0.2, f: [6, 1], g: [0, 1], a: [9, 3], s: 25, o: [7, 5], of: 1, r: 30 }]);
  // the blade comes down from his shoulder and is laid on you, slowly; then he leans on it
  clip('dh_lay', [150, 170, 90, 260, 500], { contact: 2, loop: true, loopFrom: 3, snap: [0.2, 0.3, 0, 0, 0], fast: 0.06 }, [
    { h: [-2, 16], n: [-1, 27], b: 0.4, f: [7, 0], g: [-8, 0], a: [-3, 33], s: 128, e: 1, o: [0, 30], of: 1, r: 4 }, { h: [-1, 16.4], n: [0.6, 27.6], b: 0.2, f: [8, 0], g: [-8, 0], a: [6, 38], s: 74, e: 1, o: [6, 34], of: 1, r: 0 },
    { h: [0, 15.4], n: [2.4, 26.2], b: -0.4, f: [9, 0], g: [-9, 0], a: [13, 27], s: 7, o: [9, 26], of: 1, r: -4 }, { h: [1, 14.4], n: [5, 24.6], b: -1, f: [9, 0], g: [-10, 0], a: [14, 25], s: 5, o: [10, 24.6], of: 1, r: -12 }, { h: [1.6, 13.4], n: [6.4, 23.4], b: -1.2, f: [9, 0], g: [-11, 0], a: [14.6, 23], s: 3, o: [10.6, 23], of: 1, r: -18 }]);
  // flat on the stone still: the hand that was too late closes on nothing and comes back
  clip('dh_shut', [500, 420, 500], { fast: 0.12 }, [{ h: [-9, 4.4], n: [3.2, 7], b: -2, f: [-20, 0], g: [-24, 0], a: [13.2, -4.4], l: 0, o: [4, 0.6], oe: 1, r: -26 }, { h: [-9, 4.6], n: [2.6, 7.6], b: -2, f: [-20, 0], g: [-24, 0], a: [12, -1.4], l: 0, o: [4, 0.6], oe: 1, r: -14 }, { h: [-9, 4.8], n: [1.4, 7.8], b: -1.8, f: [-20, 0], g: [-24, 0], a: [8.4, 1.4], l: 0, o: [4, 0.6], oe: 1, r: -34 }]);
  // upright behind his own cloak, both hands on something that stands before him
  clip('dh_behind', [700, 700], { loop: true, fast: 0.12 }, [{ h: [0, 16.4], n: [1.6, 27.4], b: -0.2, f: [5, 0], g: [-6, 0], a: [8, 24], l: 0, o: [7.4, 22], of: 1, r: -10 }, { h: [0, 16.2], n: [1.8, 27], b: -0.2, f: [5, 0], g: [-6, 0], a: [8, 24], l: 0, o: [7.4, 22], of: 1, r: -14 }]);
  // nothing in his hands any more; the palms that stop; the sword lifted with somebody on it
  clip('dh_open', [90, 700], { loop: true, loopFrom: 1, fast: 0.05 }, [{ h: [-1, 16], n: [0, 27], b: 0.3, f: [5, 0], g: [-7, 0], a: [12, 25], l: 0, o: [13, 21], of: 1, r: 0 }, { h: [-2, 16.2], n: [-2.4, 27.4], b: 0.6, f: [5, 0], g: [-7, 0], a: [9, 30], l: 0, o: [10, 17], of: 1, r: -6 }]);
  clip('dh_take', [180, 220, 420], { fast: 0.08, snap: [0, 0.4, 0] }, [{ h: [-2, 11], n: [4, 20.4], b: -1.2, f: [7, 0], g: [-9, 0], a: [12, 3], l: 0, o: [6, 12], r: -24 }, { h: [-3, 14], n: [-1, 24.6], b: 0, f: [7, 0], g: [-9, 0], a: [12, 20], l: 0, o: [-6, 15], r: 4 }, { h: [-4, 15.4], n: [-6, 26], b: 0.8, f: [7, 0], g: [-9, 0], a: [8, 33], l: 0, o: [-9, 17], r: 10 }]);
  clip('dh_palm', [90, 700], { loop: true, loopFrom: 1, fast: 0.05 }, [{ h: [-4, 14.6], n: [-3, 25.4], b: 0.4, f: [6, 0], g: [-10, 0], a: [-11, 21], s: 136, o: [5, 20], of: 1, r: 0 }, { h: [0, 15], n: [3.4, 25.4], b: -0.8, f: [8, 0], g: [-10, 0], a: [-9, 22], s: 140, o: [19, 24], of: 1, r: 0 }]);
  clip('dh_late', [160, 160], { loop: true, fast: 0.08 }, null, [{ h: [-6, 8], n: [-1, 16.4], b: 0.8, f: [-3, -2], g: [-10, 2], a: [-9, 20], l: 0, o: [6.4, 27], of: 1, r: 30 }, { h: [-6, 7.6], n: [-1, 16.2], b: 1, f: [-5, -3], g: [-9, 4], a: [-10, 17], l: 0, o: [6.8, 27], of: 1, r: 32 }]);
  // from below: one hand holds the wall, the other wants you
  clip('dh_below', [160, 90, 400], { contact: 1, fast: 0.05, snap: [0.5, 0, 0] }, [{ h: [-6, 17], n: [-3, 28], b: 0.6, f: [-3, 4], g: [-9, 2], a: [-2, 22], l: 0, o: [6, 37], of: 1, r: 26 }, { h: [-4, 20], n: [-1, 31], b: 0.4, f: [0, 6], g: [-7, 4], a: [10, 41], l: 0, o: [6, 34], of: 1, r: 28 }, { h: [-6, 15], n: [-4, 26], b: 0.8, f: [2, 8], g: [-6, 0], a: [5, 36], l: 0, o: [6, 38], of: 1, r: 20 }]);
  // flat on the stone, all of his arm over the edge; and what he holds at the end
  clip('dh_reach', [110, 700, 700], { loop: true, loopFrom: 1, fast: 0.06, snap: [0.5, 0, 0] }, [{ h: [-8, 9], n: [2, 15], b: -1.4, f: [-14, 0], g: [-18, 0], a: [15, 8], l: 0, o: [4, 1], oe: 1, r: 0 }, { h: [-9, 4.4], n: [3, 7], b: -2, f: [-20, 0], g: [-24, 0], a: [13, -4], l: 0, o: [4, 0.6], oe: 1, r: -20 }, { h: [-9, 4.4], n: [3.4, 6.8], b: -2, f: [-20, 0], g: [-24, 0], a: [13.4, -4.8], l: 0, o: [4, 0.6], oe: 1, r: -24 }]);
  clip('dh_catch', [120, 260, 900, 900], { loop: true, loopFrom: 2, fast: 0.12, snap: [0.5, 0, 0, 0] }, [{ h: [0, 16], n: [1, 27], b: 0, f: [6, 0], g: [-6, 0], a: [9, 36], l: 0, o: [-6, 15], r: 26 }, { h: [0, 16.4], n: [1, 27.4], b: 0, f: [5, 0], g: [-5, 0], a: [13, 30], l: 0, o: [-4, 14], r: 8 }, { h: [0, 16.6], n: [1.6, 27.4], b: -0.4, f: [4, 0], g: [-4, 0], a: [13, 22], l: 0, o: [-3, 14], r: -20 }, { h: [0, 16.6], n: [1.8, 27.2], b: -0.5, f: [4, 0], g: [-4, 0], a: [13, 21.6], l: 0, o: [-3, 14], r: -24 }]);
  clip('dh_empty', [600, 600], { loop: true, fast: 0.1 }, [{ h: [0, 16.4], n: [2.4, 26.8], b: -0.6, f: [4, 0], g: [-5, 0], a: [4, 13], l: 0, o: [-2, 13], r: -18 }, { h: [0, 16.2], n: [2.6, 26.4], b: -0.7, f: [4, 0], g: [-5, 0], a: [4, 12.6], l: 0, o: [-2, 13], r: -20 }]);

  // the same movements while his sword stands somewhere else
  function bare(n, dur, q) { clip('dh0_' + n, dur, q, V7[n].map(function (p) { var r = {}, k; for (k in p) r[k] = p[k]; r.l = 0; delete r.in; return r; })); }
  bare('sprint', [55, 45, 55, 55, 45, 55], { loop: true, fast: 0.05, go: [420, 0], wind: -600 }); bare('flip', [80, 60, 60, 60, 60, 110], { snap: [0.4, 0, 0, 0, 0, 0], fast: 0.05, go: [-90, 60] }); bare('press', [110, 130, 500, 500], { loop: true, loopFrom: 2, snap: [0.3, 0.4, 0, 0], fast: 0.05 });
  bare('catch', [70, 70, 130, 180, 180], { contact: 1, loop: true, loopFrom: 3, snap: [0.3, 0.4, 0, 0, 0], fast: 0.05 }); bare('undone', [110, 420, 380, 420], { loop: true, loopFrom: 1, fast: 0.08, go: [0, -330], rise: 1 }); bare('axe', [80, 110, 100, 200], { contact: 2, snap: [0, 0.6, 0.5, 0], fast: 0.03 });

  bare('rise', [220, 240, 240, 260], { fast: 0.08 }); bare('walk', [117, 116, 117, 117, 116, 117], { loop: true, even: 1, feet: 1, fast: 0.14, go: [50, 0] });

  // ================================================================ drawn by hand
  function fill(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, w, h); }
  // his sword without him: the tip at x, y, the hilt in the direction a
  function sword(g, x, y, a, len) { if (F.draughtSword) F.draughtSword(g, x, y, -a * 180 / PI, len || BL, 0); }
  // his cloak without him, tied to the sword at x, y: len along dir, h high, five rags at its end. open 0..1; man 0..1 how much it is filled like somebody who stands in it. red: his scarf is tied there too
  function flag(g, x, y, dir, len, h, open, man, red, own) {
    var i, j, u, v, top, hh, w, t = st.clock, n = len * open, b = R.Grit.beat() % 3, m = own || MT, E = [0.86, 0.98, 0.76, 1, 0.82], a, z, f; if (n < 1) return;
    for (i = 0; i < n; i += 0.5) {
      u = i / len; v = M.sin(M.min(1, u * 1.7) * PI); w = M.sin(u * 7 - t * 11) * 5 * u + M.sin(u * 15 - t * 17) * 1.6 * u; f = M.min(1, 0.22 + M.sqrt(u) * 1.25); top = y + w + u * u * 7 - man * v * 5; hh = h * (f * (1 - u * 0.3) + man * v * 0.22);
      for (j = 0; j < 5; j++) { if (u > E[j] * open + 0.04 * M.sin(t * 13 + j * 2)) continue; a = top + hh * j / 5; z = hh / 5 + 0.5; if (u > 0.62) z *= 1 - (u - 0.62) * (1.3 + 0.5 * (j & 1)); if (own) { if (j === 0) fill(g, INK, x + dir * i, a - 1, 1, 1); if (j === 4 || u > 0.62) fill(g, INK, x + dir * i, a + z, 1, 1); } fill(g, own && R.Grit.h(i >> 3, j, b) > 0.8 ? m[1] : m[0], x + dir * i, a, 1, z); if (u > 0.1 && u < E[j] - 0.12 && R.Grit.h(i >> 2, j, b + 3) > 0.3 && M.sin(u * 8 - t * 11 + j * 1.3) > -0.2) fill(g, m[j & 1 ? 3 : 5], x + dir * i, a + z * 0.5, 1, 1); }
    }
    if (red) for (i = 0; i < 34 * open; i += 0.5) { u = i / 34; w = M.sin(u * 8 - t * 13) * 4 * u; fill(g, RED[M.sin(u * 8 - t * 13 + 1) > 0 ? 4 : 3], x + dir * i, y - 2 + w - u * 5, 1, 4 - u * 1.5); }
  }
  // a block of the wall, turned by a
  function block(g, x, y, w, h, a) {
    var c = M.cos(a), s = M.sin(a), P = [[-w, -h], [w * 0.9, -h], [w, h * 0.8], [-w * 0.8, h]].map(function (p) { return [x + (p[0] * c - p[1] * s) / 2, y + (p[0] * s + p[1] * c) / 2]; }), i, j, u, p, q, n;
    g.fillStyle = R.Pal.hex[INK]; g.beginPath(); for (i = 0; i < 4; i++) g.lineTo(P[i][0], P[i][1]); g.closePath(); g.fill();
    for (i = 0; i < 4; i++) { p = P[i]; q = P[(i + 1) & 3]; if (q[0] - p[0] < 1) continue; n = M.ceil(M.hypot(q[0] - p[0], q[1] - p[1])); for (j = 0; j < n; j++) { u = j / n; if (R.Grit.h(j >> 1, i, 3 + R.Grit.beat() % 3) > 0.25) fill(g, MT[6], p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, 1, 1); } }
  }
  // the wind made visible: long strokes, n of them, that run with it while the move lasts
  function gale(q) { q.s = q.s || []; for (var i = q.s.length; i < 16; i++) q.s.push([rnd(0, 260), rnd(-120, 6), rnd(18, 60), rnd(0.7, 1.3)]); return function (g, ox, fy) { if (!(q.k > 0)) return; var i, p, x; for (i = 0; i < q.s.length * q.k; i++) { p = q.s[i]; x = ((p[0] + q.dir * T * 520 * p[3]) % 260 + 260) % 260 - 40; fill(g, i % 3 ? MT[6] : MT[3], x, fy + p[1], p[2], i % 4 ? 1 : 1.5); } }; }

  // ================================================================ words that several moves use
  function add(cell, id, flags, fn) {
    F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); var tick = st.tick, keep = { still: o.still };
      st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; A.drift = L.drift = 0; };
      try { yield* fn(c, A, L, d); } finally { st.tick = tick; o.still = keep.still; A.airborne = L.airborne = false; A.land = L.land = ''; delete o.cape; o.windT = o.edge === 'p' ? -1 : 1; }
    });
  }
  // two things at a time: b leads, a runs beside it (a function that makes one)
  function* also(a, b) {
    var g = [a(), b], w = [0, 0], on = [true, true], i, r, t, E = R.Engine, last = E.time;
    while (on[0] || on[1]) { t = E.time - last; last = E.time; for (i = 0; i < 2; i++) if (on[i]) { w[i] -= t; while (on[i] && w[i] <= 0.004) { r = g[i].next(); if (r.done) on[i] = false; else w[i] += r.value > 0 ? r.value : 0.001; } } if (on[0] || on[1]) yield 0; }
  }
  function off(a) { k.halt(a); a.land = ''; a.airborne = false; a.sink = false; if (a.y !== 0) a.y = 0; }
  function put(a, x, y) { k.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = a.y !== 0; a.land = ''; }
  function crumbs(x, n) { st.fx.burst('shard', x, 2, n || 6, { dir: PI / 2, spread: 1.2, speed: 0.7, colors: [INK, STEEL[1], STEEL[2]] }); }
  function thud(a, v) { off(a); k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(a.x - 7, -70, true); k.puff(a.x + 7, 70, true); k.hit.dust(a.x, 0, 0.5 + 0.7 * v); sfx('land', 0.9 - 0.35 * v); }
  function tap(L, y, dir) { L.white = 30; L.hurt = 0.1; k.hold(0.05); k.kick(dir * 4, 1); k.shake(2.4); k.spark(L.x, y, 10, dir > 0 ? -0.4 : PI + 0.4, 1.5, 260, 23, 21); sfx('hit', 0.9, 0.7); }
  // the blow. true: it was the last one and you stand at the edge. Then the stone stays under you until lost() takes it
  function hit(c, d) { var e = at(), L0 = o.leftT; H.land(c, S, d); if (!e || o.leftT === L0) return false; if (c.fatal) { o.leftT = L0; S.go(F.edgeMid(o)); return true; } sfx('crack', 0.6); sfx('stone', 0.55); k.shake(4); return false; }
  function* brink(A, L, d) {                                                     // the last stone still holds, for as long as it takes to understand that
    if (R.Art.hit7) R.Art.hit7.clear(); off(L); loose(1.2); L.flip = d > 0; k.play(L, 'dh_teeter'); k.go(L, o.left + 3, 0.16, k.eOut); off(A); A.flip = d < 0; k.play(A, 'land', 0.2); k.go(A, o.left + 56, 0.3, k.eOut); crumbs(o.left + 2, 8); sfx('stone', 1.3, 0.6); yield 0.4;
  }
  function home(A, L, d, t) { var x = S.mid - d * 33; A.flip = d < 0; k.play(A, 'walk'); k.go(A, x, t || M.max(0.2, M.abs(x - A.x) / 90), k.eIO); }
  // your ways back onto the wall. e = where it ends now
  function* fingers(L, d, t) {
    var e = o.leftT; put(L, e - 5, 38); L.flip = d > 0; k.play(L, 'dh_hang'); sfx('land', 1.5, 0.8); k.shake(2.5); k.kick(0, 4); crumbs(e, 6); yield t || 0.34; yield* haul(L, e);
  }
  function* haul(L, e) { k.play(L, 'dh_haul', 0.56); k.go(L, e + 4, 0.5, k.eIO); k.lift(L, 0, 0.44, k.eIO); L.land = ''; sfx('step', 1.4, 0.6); yield 0.28; crumbs(e, 4); yield 0.28; off(L); L.x = L.px = e + 4; }
  // the wind lays you where the fight goes on
  function* blown(L, d, t) { var x = S.mid + d * 33; off(L); L.flip = d > 0; k.play(L, 'skid', t); L.skid = t; k.go(L, x, t, k.eOut); yield t; if (at()) { crumbs(o.leftT, 6); sfx('stone', 1.5, 0.5); k.play(L, 'dh_teeter'); yield 0.26; } }
  function* totter(A, d, t) { off(A); A.flip = d < 0; k.play(A, 'dh_teeter'); crumbs(o.rightT, 9); sfx('stone', 1.2, 0.7); yield t || 0.4; k.play(A, 'land', 0.16); yield 0.12; }
  function turned() { sfx('wind_turn', 0.8, 1); sfx('gust', 0.55, 1); sfx('curtain', 1.5, 0.7); }      // the wind changes hands

  // ================================================================ S: his Strike beats your Feint
  // He is past you already, his toes over nothing; his sword is so long that it is still coming.
  add('S', 'stillcoming', 'h', function* (c, A, L, d) {
    var e = at(), X = e ? o.left + 7 : L.x + d * 44, i, n, a, u, w = { k: 0, dir: o.wind < 0 ? -1 : 1 }; S.fx.back.push(gale(w));
    near(1.25); k.play(A, 'tell_F', 0.26, 0, 3); k.go(A, A.x - d * 9, 0.24, k.eIO); sfx('gust', 0.8, 0.7); sfx('clash_s', 0.45, 0.6); k.play(L, 'tell_F', 0.14, 0, 2); yield 0.16; k.play(L, 'sprint'); k.go(L, X - d * 34, 0.18, k.eIO); yield 0.1; w.k = 0.6;
    k.play(A, 'sprint'); A.trail = 0.4; sfx('dash', 0.7); sfx('curtain', 0.8, 0.7); st.top = 'p'; n = 8; u = M.max(0.2, M.abs(X - A.x) / 400); k.go(A, X, u, k.eIn); for (i = 0; i < n; i++) { k.spark(A.x - d * 44, -1, 5, d > 0 ? PI + 0.6 : -0.6, 0.6, 260, 23, 21); if (i === 4) { k.play(L, 'sway', 0.2, 0, 1); L.flip = d < 0; } yield u / n; }
    k.halt(A); k.play(A, 'land', 0.12, 0, 1); w.k = 0; if (e) crumbs(o.left, 7); sfx('step', 0.6); sfx('silence', 1, 0.4); k.hold(0.05); near(1.5, X - d * 18); yield 0.26;      // he stands there with his back to you
    A.flip = d > 0; k.cut(A, 'uppercut', 0.09); yield 0.05; sfx('clash_s', 0.7, 0.9); yield 0.04; tap(L, -4, -d); sfx('whoosh_s', 0.5); loose(1); k.play(L, 'flung'); L.sink = false; L.trail = 0.5; k.arc(A, 1, 44, 1); st.top = 'p';
    k.go(A, X - d * (e ? 54 : 26), 0.42, k.eIO); for (i = 0; i <= 14; i++) { a = i / 14; a = a * a * (1.6 - 0.6 * a); u = PI * a; L.x = L.px = A.x - d * (47 + 14 * a) * M.cos(u); L.y = -M.sin(u) * 78; L.airborne = true; if (i === 7) { A.flip = d < 0; k.cut(A, 'strike', 0.2); sfx('whoosh_s', 0.42); } yield 0.03; }      // over his head on the flat of it
    put(L, L.x, 0); k.play(L, 'slam', 0.05, 1, 1); if (hit(c, d)) { yield* brink(A, L, d); return; } st.top = 'p'; thud(L, 1.1); k.ring(L.x, 0, 56, 0.22, 0.3, 23, 4); yield 0.08;
    if (e) { k.play(L, 'undone', 0.4, 0, 2); k.go(L, o.leftT - 10, 0.3, k.eLin); k.lift(L, 40, 0.3, k.eIn); home(A, L, d, 0.6); yield 0.3; yield* onSword(L, d); }
    else { k.play(L, 'slam', 0.2, 2, 2); k.hop(L, L.x + d * 8, 13, 0.24); yield 0.25; thud(L, 0.3); home(A, L, d); k.play(L, 'rise', 0.24); yield 0.24; yield* blown(L, d, 0.3); }
  });
  // your blade in the joint of the wall: you hang from it, swing once, and stand
  function* onSword(L, d) {
    var e = o.leftT, q = { on: true }, i; function pin(g, ox, fy) { if (!q.on) return; for (var i = 0; i < 17; i++) fill(g, i > 12 ? INK : BONE[4], e - i - ox + 2, fy + 15 - i * 0.12, 1, 2); }
    S.fx.front.push(pin); put(L, e - 18, 53); L.flip = d > 0; k.play(L, 'dh_hang'); sfx('clank', 1.3); sfx('string', 1.4, 0.5); k.spark(e, 15, 12, PI, 1.6, 200, 23, 21); k.shake(3); yield 0.2; k.go(L, e - 24, 0.16, k.eIO); yield 0.17; q.on = false; k.play(L, 'flip', 0.36, 1, 5); L.flip = d < 0; sfx('leap', 1.3, 0.7); k.hop(L, e + 4, 30, 0.38, 0); L.airborne = true; yield 0.37; L.flip = d > 0; off(L); k.play(L, 'crouchland', 0.24, 1, 2); sfx('clank', 1.6, 0.4); yield 0.16;
  }

  // He does not cut you. He cuts the stone you stand on, and has his sword on his shoulder again before it knows.
  add('S', 'thejoint', '', function* (c, A, L, d) {
    var e = at(), x = L.x, q = { cut: 0, on: false, x: x, y: 0, a: 0 }, i;
    // the cut: a bone line under your feet; without a drop, the slab that comes out of the floor
    S.fx.front.push(function (g, ox, fy) { if (q.cut > 0) fill(g, BONE[5], x - 13 - ox, fy + 7, 26 * q.cut, 1.5); if (q.on) block(g, q.x - ox, fy + q.y, 26, 8, q.a); });
    near(1.3, x - d * 32); k.play(L, 'tell_F', 0.3, 0, 3); k.play(A, 'dh_mow', 0.4, 0, 0); k.go(A, L.x - d * 74, 0.3, k.eIO); sfx('charge', 1.3, 0.4); yield 0.2; k.play(L, 'dash', 0.1); k.hop(L, x, 9, 0.18); sfx('leap', 1.4, 0.5); yield 0.18;
    k.cut(A, 'dh_mow', 0.07); yield 0.07; sfx('whoosh_s', 1.5, 0.8); sfx('clash_s', 0.5); k.line(A.x + d * 24, 5, L.x + d * 24, 7, 3, 0.16, 23, 23); k.spark(x, 6, 12, d > 0 ? 0 : PI, 0.5, 280, 23, 21); for (i = 1; i < 5; i++) { q.cut = i / 4; yield 0.016; }
    sfx('silence', 1, 0.5); k.play(L, 'guard', 0.2, 0, 1); yield 0.16; k.play(A, 'overback', 0.24, 0, 2); k.play(L, 'stand'); yield 0.28;      // nothing. You look at your feet
    L.flip = d > 0; q.cut = 0; if (hit(c, d)) { yield* brink(A, L, d); return; }
    if (e) {
      loose(1.1); k.play(L, 'sprint'); L.airborne = true; k.go(L, x + d * 5, 0.42, k.eLin); k.lift(L, 20, 0.44, k.eIn); for (i = 0; i < 6; i++) { crumbs(L.x + 4, 3); sfx('step', 1.2 + i * 0.12, 0.8); yield 0.07; }      // you run, up a stone that is falling
      k.play(L, 'leap', 0.12); L.trail = 0.3; sfx('leap', 1.2); k.hop(L, o.leftT + 12, 24, 0.36, 0); L.airborne = true; yield 0.2; k.play(L, 'fall', 0.16); yield 0.16; off(L); k.play(L, 'tumble', 0.3, 1, 4); thud(L, 0.3); home(A, L, d, 0.3); yield 0.3; k.play(L, 'rise', 0.24); k.go(L, o.leftT + 3, 0.24); yield 0.22;
    } else {
      loose(1.05); q.on = true; k.play(L, 'launch', 0.3); k.hop(L, x + d * 20, 40, 0.5); L.airborne = true; sfx('stone', 0.6); sfx('door_burst', 1.5, 0.5); H.stone(S, x, -2, 12, d);
      for (i = 0; i <= 15; i++) { q.x = x - d * i * 5.4; q.y = -4 - M.sin(i / 15 * PI) * 62; q.a += 0.5; if (i === 10) k.cut(A, 'slash2', 0.12); yield 0.033; }      // the wind has the slab and brings it to him
      q.on = false; H.stone(S, q.x, -30, 22, -d); sfx('guard_break', 0.7); k.shake(3); thud(L, 0.6); k.play(L, 'slam', 0.16, 1, 3); yield 0.2; home(A, L, d); k.play(L, 'rise', 0.26); yield 0.26; yield* blown(L, d, 0.28);
    }
  });

  // He plants his sword, holds on to it, and lets the wind have him. A flag with boots.
  add('S', 'mast', 'h', function* (c, A, L, d) {
    var e = at(), mx, q = { on: false, a: -PI / 2 }, i, w = { k: 0, dir: o.wind < 0 ? -1 : 1 }; S.fx.back.push(gale(w));
    S.fx.back.push(function (g, ox, fy) { if (q.on) sword(g, mx - ox, fy + 7, q.a + M.sin(T * 40) * 0.02, BL - 6); });
    near(1.15); k.cut(A, 'axe', 0.24); yield 0.05; k.play(L, 'tell_F', 0.16, 0, 3); mx = L.x - d * (e ? 76 : 50); k.go(A, mx - d * 16, 0.18, k.eIO); o.cape = 1; yield 0.19; q.on = true; sfx('clank', 0.5); sfx('stone', 0.9); k.spark(mx, -1, 16, -PI / 2, 1.8, 240, 23, 21); k.shake(3); k.hold(0.05);
    k.play(A, 'dh_flag'); A.airborne = true; sfx('curtain', 0.7); sfx('gust', 0.7); w.k = 0.7; st.top = 'p';
    if (e) { put(A, mx + d * 2, -8); k.lift(A, -20, 0.16, k.eOut); k.go(A, mx + d * 27, 0.18, k.eOut); }
    else { put(A, mx - d * 2, -8); A.flip = d > 0; k.lift(A, -20, 0.16, k.eOut); k.go(A, mx - d * 27, 0.18, k.eOut); }
    yield 0.14; k.play(L, 'dash', 0.1); k.go(L, L.x - d * 14, 0.16, k.eIn); yield 0.1; k.cut(L, 'thrust', 0.1); yield 0.12; sfx('whoosh_f', 1.2, 0.6); for (i = 0; i < 3; i++) { sfx('curtain', 1.4 + i * 0.2, 0.5); yield 0.07; }      // you cut under him: there is nobody on the ground
    if (!e) { k.play(A, 'dh0_flip', 0.24, 1, 4); k.go(A, mx + d * 20, 0.2, k.eIO); k.lift(A, -34, 0.1); sfx('whoosh_s', 0.7); yield 0.1; A.flip = d < 0; k.lift(A, -20, 0.1); yield 0.1; }
    k.go(L, mx + d * 58, 0.12, k.eIO); k.cut(A, 'dh_boots', 0.1); k.play(L, 'guard', 0.1, 0, 0); yield 0.1; k.halt(A); put(A, mx + d * 25, -20); k.ring(L.x, -26, 46, 1, 0.24, 23, 4); sfx('shove', 0.6); sfx('hunt_step', 0.9, 0.8); w.k = 0; if (hit(c, d)) { q.on = false; yield* brink(A, L, d); return; }
    loose(1); k.play(L, 'launch', 0.3, 0, 2); L.trail = 0.4; L.airborne = true;
    function* down() { yield 0.14; k.play(A, 'dh_flag'); yield 0.12; k.play(A, 'dh0_flip', 0.26, 2, 5); k.go(A, mx - d * 14, 0.26, k.eIO); k.lift(A, 0, 0.26, k.eIn); yield 0.27; off(A); q.on = false; k.play(A, 'heave', 0.24, 0, 2); yield 0.12; sfx('draw', 0.7, 0.7); yield 0.12; home(A, L, d); }
    yield* also(down, (function* () {
      if (e) { k.hop(L, o.leftT - 44, 16, 0.42, 26); yield 0.2; k.play(L, 'undone', 0.3, 0, 1); yield 0.2; k.play(L, 'dash', 0.1); k.go(L, o.leftT - 5, 0.13, k.eIn); k.lift(L, 38, 0.13); sfx('whoosh_f', 1.4, 0.5); yield 0.13; yield* fingers(L, d, 0.3); }
      else { k.hop(L, L.x + d * 46, 18, 0.34); yield 0.34; thud(L, 0.4); k.play(L, 'tumble', 0.3); k.go(L, L.x + d * 8, 0.24); yield 0.3; k.play(L, 'rise', 0.24); yield 0.24; k.play(L, 'dh_bent'); k.go(L, S.mid + d * 33, 0.3, k.eOut); yield 0.3; }
    })());
  });

  // ================================================================ G: his Guard beats your Strike, and the wind turns
  // Your blade meets his, planted. He takes your wrist round it, and you both go round the sword like two flags on one pole, until the wind has turned.
  add('G', 'onepole', 'h', function* (c, A, L, d) {
    var mx = A.x + d * 24, q = { on: false }, th = 0, i, n = 26, a, s, w = { k: 0, dir: 1 }; S.fx.back.push(gale(w));
    S.fx.back.push(function (g, ox, fy) { if (q.on) sword(g, mx - ox, fy + 7, -PI / 2 + M.sin(T * 34) * 0.035, BL - 6); });
    near(1.3); k.cut(A, 'axe', 0.22); k.cut(L, 'strike', 0.3); yield 0.12; o.cape = 1; k.go(L, mx + d * 32, 0.18, k.eIn); L.trail = 0.2; yield 0.1; q.on = true; st.top = 'p'; k.play(A, 'dh0_press', 0.2, 0, 1); k.go(A, mx - d * 25, 0.08); sfx('stone', 0.9); yield 0.08; H.clang(S, mx, -30, 1); sfx('big_bell', 1.7, 0.5); sfx('clang', 0.5); k.play(L, 'stagger', 0.2, 0, 0); yield 0.12;
    k.play(A, 'dh0_catch', 0.12, 0, 1); k.go(A, mx - d * 21, 0.1); yield 0.1; sfx('lock', 0.7); L.hurt = 0.1; k.hold(0.05); yield 0.05; hit(c, d); turned(); w.k = 0.8; w.dir = o.windT; loose(1.05); o.cape = 2;
    k.play(L, 'dh_flag'); k.play(A, 'dh0_sprint'); L.airborne = true; L.trail = A.trail = 0.9;
    for (i = 1; i <= n; i++) {                                                   // twice round; who is before the pole and who behind it changes at every half
      th = PI * 4 * (1 - M.pow(1 - i / n, 1.35)); a = M.cos(th); s = M.sin(th); A.x = A.px = mx - d * 24 * a; L.x = L.px = mx + d * 34 * a; L.y = -19 - 14 * M.sin(i / n * PI) + s * 3; A.y = 0; A.flip = d * s < 0; L.flip = L.x < mx; st.top = s > 0 ? 'p' : 'r'; if (i % 5 === 1) { sfx('whoosh_s', 0.7 + i * 0.03, 0.7); sfx('step', 0.6, 0.7); sfx('string', 0.6 + i * 0.03, 0.4); k.spark(mx, 0, 5, -PI / 2, 2.6, 170, 23, 21); } yield 0.036; }
    L.flip = d > 0; A.flip = d < 0; delete o.cape; w.k = 0.4; st.top = 'r'; q.on = false; sfx('draw', 0.6); sfx('shove', 0.9);
    if (at()) { k.play(L, 'launch', 0.24, 1, 3); k.hop(L, S.mid + d * 14, 20, 0.34); home(A, L, d, 0.8); yield 0.34; thud(L, 0.4); yield* blown(L, d, 0.32); }
    else { k.play(L, 'flung'); k.hop(L, mx + d * 14, 12, 0.24); k.play(A, 'skid'); A.skid = 0.5; k.go(A, S.mid - d * 33, 0.55, k.eOut); for (i = 0; i < 6; i++) { k.spark(A.x + d * 16, -1, 5, d > 0 ? 0.4 : PI - 0.4, 0.8, 210, 23, 21); if (i === 2) { thud(L, 0.5); k.play(L, 'slam', 0.2, 1, 3); } yield 0.09; } yield* also(function* () { k.play(L, 'tumble', 0.3); k.go(L, S.mid + d * 33, 0.34, k.eOut); yield 0.34; k.play(L, 'rise', 0.24); yield 0.24; }, totter(A, d, 0.5)); }
  });

  // You step on his blade to get at him. The blade lies over a stone. He jumps on the other end.
  add('G', 'seesaw', 'h', function* (c, A, L, d) {
    var bx = A.x + d * 32, tx = A.x + d * 64, q = { on: true, y: 9 }, i, to, t;
    S.fx.front.push(function (g, ox, fy) { if (q.on) block(g, bx - ox, fy - 4 + q.y, 13, 9, 0.1); });
    near(1.3); k.play(A, 'bigboot', 0.2, 1, 2); for (i = 0; i < 5; i++) { q.y = 9 - i * 2.2; yield 0.024; } q.y = 0; sfx('stone', 1.2, 0.7); H.stone(S, bx, -2, 6, d); k.play(A, 'dh_lever', 0.4, 0, 0); sfx('clank', 0.8, 0.8); k.play(L, 'dash', 0.1); yield 0.12;
    k.play(L, 'leap', 0.1); L.trail = 0.2; k.hop(L, tx - d * 6, 20, 0.24); L.land = 'crouchland'; sfx('leap', 1.1, 0.6); yield 0.25; k.play(L, 'tell_S', 0.24, 0, 2); sfx('clank', 1.4, 0.6); yield 0.08;      // one foot on the steel, the sword over your head
    k.play(A, 'dh_lever', 0.2, 1, 1); k.hop(A, A.x + d * 2, 12, 0.24); sfx('curtain', 1.2, 0.7); yield 0.2; sfx('silence', 1, 0.3); yield 0.04; k.play(A, 'dh_lever', 0.05, 2, 2); yield 0.04; off(A); k.play(A, 'dh_lever', 0.3, 3, 3);
    hit(c, d); turned(); sfx('string', 0.4); sfx('door_burst', 1.2, 0.7); H.stone(S, bx, -5, 18, d); q.on = false; k.shake(6); k.kick(0, 8); k.line(L.x, 0, L.x, -110, 4, 0.2, 23, 23); loose(1); cam.fast = 8;
    to = S.mid + d * 33; k.play(L, 'flung'); L.airborne = true; L.trail = 0.6; k.lift(L, -128, 0.34, k.eOut); k.go(L, L.x + (to - L.x) * 0.25, 0.34, k.eOut); yield 0.32; k.play(L, 'undone', 0.4, 0, 2); k.lift(L, -136, 0.2, k.eOut); k.go(L, L.x + (to - L.x) * 0.3, 0.3, k.eIO); yield* k.slowmo(0.4, 0.2); sfx('gust', 0.7, 0.8);      // up there the wind decides where you live
    if (!at()) { k.play(A, 'skid'); A.skid = 0.4; k.go(A, S.mid - d * 33, 0.5, k.eIO); } else home(A, L, d, 0.7);
    k.play(L, 'fall', 0.3); k.go(L, to, 0.3, k.eIn); k.lift(L, 0, 0.3, k.eIn); yield 0.3;
    if (at()) { off(L); L.flip = d > 0; k.play(L, 'crouchland', 0.2, 1, 2); thud(L, 0.8); crumbs(o.leftT, 12); yield 0.2; k.play(L, 'dh_teeter'); yield 0.4; }
    else yield* also(function* () { k.play(L, 'slam', 0.05, 1, 1); thud(L, 1); k.play(L, 'slam', 0.2, 2, 3); yield 0.3; k.play(L, 'rise', 0.26); yield 0.24; }, (function* () { yield 0.2; yield* totter(A, d, 0.36); })());
  });

  // His arm and his sword are longer than you are. You cut and cut, a yard from him, with the point on your chest; then somebody has to walk backwards.
  add('G', 'armslength', 'l', function* (c, A, L, d) {
    var D = 80, i, x, w = { k: 0, dir: 1 }, t, to; S.fx.back.push(gale(w));
    near(1.3); k.play(A, 'guard', 0.16, 0, 1); if (at()) k.go(A, o.left + 4 + D, 0.2, k.eIO); k.cut(L, 'strike', 0.26); L.trail = 0.2; k.go(L, (at() ? o.left + 4 + D : A.x) + d * 56, 0.24, k.eIn); yield 0.16; k.play(A, 'dh_tip'); A.trail = 0.1; yield 0.08; x = A.x; k.go(L, x + d * D, 0.1); L.hurt = 0.08; k.play(L, 'stagger', 0.1, 0, 0); H.clang(S, x + d * (D - 8), -28, 0.4); sfx('lock', 1.3); k.hold(0.05); yield 0.14; near(1.35, x + d * D * 0.55);
    k.cut(L, 'strike', 0.12); yield 0.12; k.arc(L, 0, 26, 0); sfx('whoosh_f', 1.2, 0.7); yield 0.08; k.cut(L, 'slash2', 0.08); yield 0.08; k.arc(L, 1, 26, 0); sfx('whoosh_f', 1.5, 0.7); yield 0.05;      // nothing but snow
    k.play(L, 'leap', 0.1); L.trail = 0.3; sfx('leap', 1.3); k.go(L, x + d * 60, 0.24, k.eOut); k.lift(L, -40, 0.22, k.eOut); yield 0.12; k.cut(L, 'thrust', 0.12); near(1.5, x + d * 34); yield 0.12; k.halt(L); L.airborne = true; k.hold(0.12); sfx('silence', 1, 0.3); sfx('string', 1.8, 0.4); yield 0.1;      // over the blade, and a finger's width too short
    k.cut(A, 'dh_tip', 0.04); A.trail = 0.1; k.go(A, x + d * 8, 0.05); L.y = 0; L.airborne = false; k.go(L, x + d * (D + 8), 0.06); yield 0.04; hit(c, d); if (c.fatal) { o.edge = 'p'; k.play(L, 'stagger', 0.4); near(1.45, x + d * 40); yield 0.2; k.play(A, 'stand'); sfx('clash_s', 0.6, 0.5); return; } turned(); w.k = 0.8; w.dir = o.windT; loose(1.15); x = A.x;
    if (at()) {                                                                  // the wind is his now: he walks you to your end of the wall
      to = S.mid + d * 33; t = M.max(0.7, M.abs(to - L.x) / 95); o.cape = 2; k.play(A, 'dh_tipwalk'); k.go(A, to - d * D, t, k.eIO); k.play(L, 'skid'); L.skid = t; k.go(L, to, t, k.eIO); for (i = 0; i < 6; i++) { sfx('step', 0.6 + (i & 1) * 0.08, 0.8); if (i & 1) sfx('stone', 1.6, 0.3); k.puff(L.x + d * 6, d * 40, false); yield t / 6; }
      k.play(L, 'dh_teeter'); crumbs(o.leftT, 10); w.k = 0; near(1.4, to - d * 34); yield 0.36; delete o.cape; k.play(A, 'sheathe', 0.2, 0, 1); sfx('clash_s', 1.4, 0.5); loose(0); k.play(A, 'walk'); k.go(A, S.mid - d * 33, 0.24); yield 0.24;      // and there he takes the point away
    } else {                                                                     // the wind is yours: you lean on the point, and he goes backwards until there is no more wall
      to = S.mid - d * 33; t = M.max(0.7, M.abs(to - A.x) / 95); k.play(L, 'dh_bent'); k.go(L, to + d * D, t, k.eIO); k.play(A, 'dh_tipback'); A.skid = t; k.go(A, to, t, k.eIO); for (i = 0; i < 8; i++) { k.spark(A.x - d * 18, -1, 5, d > 0 ? -0.6 : PI + 0.6, 0.8, 190, 23, 21); sfx('stone', 1.1 + i * 0.05, 0.4); yield t / 8; }
      w.k = 0; k.cut(A, 'slash2', 0.1); yield 0.1; k.arc(A, 1, 40, 0); tap(L, -20, d); k.play(L, 'stagger', 0.4); k.go(L, S.mid + d * 33, 0.3, k.eOut); yield* totter(A, d, 0.44);
    }
  });

  // ================================================================ F: his Feint beats your Guard
  // You hold his sword off with all you have. So he lets you have it. It is heavier than the wall.
  add('F', 'yours', 'h', function* (c, A, L, d) {
    var e = at(), q = { on: false, x: 0, y: 0, a: 0 }, i, x, gx, a0, u, hx;
    S.fx.front.push(function (g, ox, fy) { if (q.on) sword(g, q.x - ox, fy + q.y, q.a, BL); });
    near(1.4); x = L.x; o.cape = 1; k.play(L, 'guard', 0.2, 0, 2); k.cut(A, 'dh_lay', 0.4); k.go(A, x - d * 58, 0.36, k.eIO); sfx('curtain', 0.7, 0.6); yield 0.4; H.clang(S, x - d * 6, -33, 0.5); st.top = 'p'; sfx('clang', 0.45, 0.8); sfx('lock', 0.6); near(1.5, x - d * 28);      // no blow: he lays it on you, as you lay a beam on a wall
    for (i = 0; i < 2; i++) { yield 0.12; k.go(L, x + d * (i ? 2 : 1), 0.1); if (i) k.play(L, 'sinking', 0.3, 0, 1); k.spark(x - d * 6, -30, 5, -PI / 2, 2, 160, 23, 21); sfx('clash_s', 0.8 - i * 0.15, 0.6); k.shake(1.4); }
    yield 0.12; k.play(A, 'dh_open'); A.flip = d < 0; sfx('silence', 1, 0.5); q.on = true;                                                 // both hands open. It hangs there
    function lay(hx, hy, f) { q.x = hx + d * BL * M.cos(f); q.y = hy - BL * M.sin(f); q.a = M.atan2(M.sin(f), -d * M.cos(f)); }      // by its hilt, f: how high the point stands
    a0 = A.x + d * 20; for (i = 0; i <= 15; i++) { u = cl((i - 5) / 10, 0, 1); u = u * u * u; lay(a0 + d * 6 * u, -36 + 26 * u, 0.05 - 0.05 * u + 0.1 * M.sin(u * PI)); if (i === 6) k.play(L, 'sinking', 0.16); yield i < 6 ? 0.03 : 0.022; }
    off(L); k.play(L, 'kneel', 0.1, 0, 2); if (hit(c, d)) { q.on = false; yield* brink(A, L, d); return; } k.play(L, 'kneel', 0.1, 1, 3); sfx('big_bell', 0.8, 0.7); sfx('clang', 0.4); k.ring(x, 0, 50, 0.22, 0.3, 23, 4); k.shake(6); k.kick(0, 7);
    if (e) {
      e = o.leftT; delete o.cape; loose(1.15); st.top = 'r'; for (i = 0; i <= 8; i++) { u = i / 8; lay(a0 + d * 6 + (e + 15 - a0 - d * 6) * u, -10 + 8 * u, 0); put(L, x + (e - 25 - x) * u, 36 * u * u); L.airborne = true; if (i === 2) k.play(L, 'dh_hang'); yield 0.024; }      // your stone is gone. The sword lies on the wall, and you hang on it
      sfx('string', 0.6); sfx('clank', 0.6); crumbs(e, 8); k.play(A, 'dh_empty'); for (i = 0; i < 12; i++) { L.y = 36 + M.sin(i * 1.2) * 3 * (1 - i / 12); lay(e + 15, -2, M.sin(i * 1.2) * -0.05 * (1 - i / 12)); yield 0.034; }
      k.play(A, 'dh0_walk'); k.go(A, e + 33 - d * 12, 0.24); yield 0.24; k.play(A, 'dh_take', 0.5); sfx('step', 0.6); yield 0.14; sfx('whoosh_s', 0.6, 0.7); gx = L.x;
      for (i = 0; i <= 12; i++) { u = i / 12; u = u * u * (3 - 2 * u); hx = e + 15 + (A.x + d * 9 - e - 15) * u; lay(hx, -2 - 46 * u, 0.42 * u); L.x = L.px = gx + (e + 5 - gx) * u; L.y = 36 - 50 * u; yield 0.03; }      // he picks it up, with you on it, and shakes you off
      q.on = false; k.play(A, 'overback', 0.24, 0, 2); k.play(L, 'fall', 0.14); k.lift(L, 0, 0.14, k.eIn); yield 0.14; thud(L, 0.3); k.play(L, 'crouchland', 0.2, 1, 2); home(A, L, d, 0.3); yield 0.24;
    } else {
      delete o.cape; loose(1.2); k.play(L, 'slam', 0.1, 2, 4); lay(x - d * 32, -7, 0); crumbs(x, 8); H.stone(S, x, -2, 12, d); yield 0.3; k.play(L, 'slam', 0.1, 4, 4); L.hurt = 0.2; sfx('clash_s', 1.4, 0.4); yield 0.24; k.play(A, 'dh0_walk'); k.go(A, x - d * 44, 0.16); yield 0.18; k.play(A, 'dh_take', 0.4); for (i = 0; i <= 9; i++) { u = i / 9; lay(x - d * (32 - 2 * u), -7 - 40 * u * u, 0.6 * u); yield 0.03; }
      q.on = false; sfx('draw', 0.7); k.play(A, 'overback', 0.24, 0, 2); k.play(L, 'rise', 0.3); yield 0.26; home(A, L, d); yield* blown(L, d, 0.26);
    }
  });

  // You keep your guard up against his cloak. He is not in it.
  add('F', 'notinit', 'h', function* (c, A, L, d) {
    var e = at(), px = A.x + d * 6, q = { on: false, open: 0, man: 1, len: 30, x: 0, y: 0, fly: 0 }, i, w = o.wind < 0 ? -1 : 1, x;
    S.fx.back.push(function (g, ox, fy) { if (!q.on) return; sword(g, px - ox, fy + 7, -PI / 2, BL - 6); }); S.fx.back.push(function (g, ox, fy) { if (q.on) flag(g, px - ox + q.x, fy - 46 + q.y, w, q.len, 40, q.open, q.man, true); });
    near(1.35); k.play(L, 'guard', 0.24, 0, 2); k.cut(A, 'axe', 0.2); yield 0.2; k.spark(px, -1, 14, -PI / 2, 1.8, 230, 23, 21); sfx('clank', 0.5); sfx('stone', 1); k.shake(2.5); q.on = true; k.play(A, 'dh_empty'); sfx('curtain', 0.6); for (i = 1; i <= 6; i++) { q.open = i / 6; yield 0.022; }
    if (e) A.hidden = true; else { k.play(A, 'dh0_undone', 0.3, 0, 1); k.hop(A, o.right + 16, 10, 0.34, 90); A.airborne = true; } A.free = true; q.len = 42; cam.hold = (px + L.x) / 2; k.play(L, 'deflect', 0.3, 0, 0); yield 0.34; A.hidden = true;
    sfx('hunt_silence', 1, 0.4); near(e ? 1.6 : 1.35, L.x - d * (e ? 22 : 38)); k.play(L, 'stalk'); k.go(L, L.x - d * 7, 0.3, k.eLin); yield 0.3; k.cut(L, 'thrust', 0.1); k.go(L, L.x - d * 5, 0.1); yield 0.1; q.man = 0; q.len = 52; sfx('curtain', 1.5, 0.8); sfx('gust', 1.4, 0.5); yield 0.2; k.play(L, 'stand'); yield 0.16;      // cloth, and wind
    if (e) {
      k.play(L, 'guard', 0.14, 0, 1); k.go(L, o.left + 4, 0.18, k.eIO); yield 0.18; x = o.left; put(A, x - 12, 74); A.flip = d < 0 ? false : true; k.play(A, 'dh_below', 0.2, 0, 0); A.hidden = false; st.top = 'r'; k.lift(A, 60, 0.22, k.eOut); near(1.6, x - 2); crumbs(x, 5); sfx('stone', 1.6, 0.6); yield 0.26;
      k.cut(A, 'dh_below', 0.07); yield 0.07; sfx('lock', 0.7); L.hurt = 0.1; k.hold(0.06); yield 0.12; k.play(A, 'dh_below', 0.2, 2, 2); k.lift(A, 72, 0.08, k.eIn); yield 0.05; if (hit(c, d)) { q.on = false; put(A, S.mid + 26, 0); yield* brink(A, L, d); return; }      // a hand, out of the drop behind you
      loose(1.1); A.free = true; k.play(L, 'slam', 0.1, 3, 3); thud(L, 0.6); L.flip = d > 0; k.go(L, o.leftT + 2, 0.12); yield 0.12; o.cape = 2; k.play(A, 'dh0_flip', 0.5, 0, 5); A.trail = 0.3; sfx('leap', 0.7); sfx('curtain', 1); k.go(A, px, 0.56, k.eIn); k.hop(A, px - d * 2, 70, 0.56, 0);
      yield* also(function* () { yield 0.3; q.man = 1; for (var i = 5; i >= 0; i--) { q.open = i / 6; yield 0.035; } A.flip = d < 0; yield 0.06; delete o.cape; off(A); thud(A, 0.7); q.on = false; k.play(A, 'heave', 0.24, 0, 3); sfx('draw', 0.7); A.free = false; yield 0.24; home(A, L, d); }, fingers(L, d, 0.42));
    } else {
      x = L.x; put(A, o.right + 14, 70); A.hidden = false; A.flip = d < 0; k.play(A, 'dh0_flip', 0.44, 0, 4); A.trail = 0.8; sfx('leap', 0.6); sfx('curtain', 0.8); loose(1); A.free = true; k.go(A, x - d * 26, 0.42, k.eLin); k.lift(A, -92, 0.34, k.eOut); st.top = 'r'; yield 0.2; k.play(L, 'guard', 0.12, 0, 1); yield 0.1; k.cut(A, 'dh0_axe', 0.2); yield 0.08; k.lift(A, -8, 0.12, k.eIn); yield 0.12; off(A); hit(c, d); k.play(L, 'slam', 0.05, 1, 1); thud(L, 0.9); k.ring(L.x, 0, 50, 0.22, 0.3, 23, 4); yield 0.1;      // out of the drop behind his own sword, and over it
      k.play(L, 'slam', 0.24, 2, 3); k.hop(L, L.x + d * 20, 12, 0.26); yield 0.26; k.play(A, 'dh0_flip', 0.36, 0, 5); k.hop(A, px - d * 14, 26, 0.36); yield* also(function* () { yield 0.18; for (var i = 5; i >= 0; i--) { q.open = i / 6; yield 0.03; } A.free = false; k.play(A, 'heave', 0.24, 0, 3); q.on = false; sfx('draw', 0.7); yield 0.2; home(A, L, d); }, (function* () { k.play(L, 'rise', 0.3); yield 0.3; yield* blown(L, d, 0.3); })());
    }
  });

  // He was standing between you and the wind. He steps aside.
  add('F', 'aside', '', function* (c, A, L, d) {
    var e = at(), x = L.x, dir = o.wind < 0 ? -1 : 1, w = { k: 0, dir: dir }, i, X, u; S.fx.back.push(gale(w)); S.fx.front.push(gale({ get k() { return w.k * 0.4; }, dir: dir }));
    near(1.35); k.play(L, 'guard', 0.24, 0, 2);
    if (e) {
      k.play(A, 'stalk'); k.go(A, x - d * 44, 0.36, k.eIO); sfx('step', 0.6); o.windT = 0.12 * dir; sfx('gust', 0.5, 0.4); yield 0.2; sfx('step', 0.66); yield 0.16; k.play(A, 'overback', 0.5, 0, 2); sfx('curtain', 0.6, 0.7); near(1.6, x - d * 18); sfx('hunt_silence', 1, 0.4); yield 0.3; k.play(L, 'land', 0.4, 0, 1); yield 0.3;      // the sword across his shoulders, the cloak wide: a wall. It is quite still behind him
      k.play(A, 'dh_palm', 0.12, 0, 0); k.go(A, x - d * 46, 0.08); sfx('whoosh_s', 1, 0.6); k.play(L, 'guard', 0.1, 1, 2); yield 0.1; k.play(A, 'dh_palm', 0.2, 1, 1); yield 0.18;      // the shove does not come
      A.flip = d > 0; k.play(A, 'sway', 0.2, 0, 1); k.go(A, x - d * 58, 0.14, k.eOut); st.top = 'r'; yield 0.06; o.windT = dir; o.wind = dir; w.k = 1; sfx('gust', 0.45, 1); sfx('door_burst', 1.4, 0.5); sfx('curtain', 1.7); if (hit(c, d)) { yield* brink(A, L, d); return; }
      loose(1); cam.fast = 10; k.play(L, 'launch', 0.3, 0, 2); L.airborne = true; L.trail = 0.5; k.hop(L, o.leftT - 52, 26, 0.5, -8); for (i = 0; i < 5; i++) { k.puff(x + d * i * 9, d * 120, i & 1); yield 0.07; } k.play(L, 'dash', 0.2, 0, 1); yield 0.15; w.k = 0.4;
      k.play(L, 'dh_teeter'); k.go(L, o.leftT - 14, 0.24, k.eIO); k.lift(L, 44, 0.24, k.eIn); sfx('whoosh_f', 0.8, 0.6); home(A, L, d, 0.8); yield 0.24; k.go(L, o.leftT - 5, 0.05); L.y = 38; yield 0.03; w.k = 0; near(1.5, o.leftT + 14); yield* fingers(L, d, 0.26);
    } else {
      X = o.right; o.cape = 2; k.play(A, 'turnaway', 0.3, 0, 3); sfx('curtain', 0.6, 0.7); sfx('step', 0.6); near(1.35, x - d * 34); yield 0.22; w.k = 0.5; sfx('gust', 0.7, 0.8); k.play(L, 'guard', 0.1, 1, 2); L.skid = 0.5; k.go(L, A.x + d * 38, 0.5, k.eIO); for (i = 0; i < 6; i++) { k.spark(L.x + d * 6, -1, 4, d > 0 ? -0.5 : PI + 0.5, 0.7, 180, 23, 21); sfx('stone', 1.4 + i * 0.06, 0.35); w.k += 0.08; yield 0.08; }      // he turns his back on you, and the wind is in yours. Your guard does not help you: it is a sail
      delete o.cape; k.play(A, 'sway', 0.24, 0, 1); k.go(A, X - 34, 0.2, k.eIO); w.k = 1; sfx('gust', 0.5); sfx('curtain', 1.5); st.top = 'p'; loose(1.1); k.play(L, 'dash', 0.1); L.trail = 0.3; u = M.abs(X + 5 - L.x) / 210; k.go(L, X + 5, u, k.eIn); yield u; L.flip = d > 0; k.play(L, 'dh_teeter'); L.flip = d > 0; crumbs(X, 10); k.go(L, X + 9, 0.3, k.eLin); near(1.4, X - 14);      // past him, and over his own edge
      A.flip = d > 0; o.cape = 2; yield 0.24; k.cut(A, 'catch', 0.06); yield 0.06; sfx('lock', 0.7); L.hurt = 0.1; k.hold(0.06); w.k = 0.3; yield 0.22; loose(1); k.play(A, 'hurl', 0.34, 0, 3); st.top = 'r'; A.flip = d < 0; delete o.cape; k.go(L, X - 60, 0.16, k.eIn); k.play(L, 'caught', 0.2, 2, 3); k.lift(L, -40, 0.1, k.eOut); L.airborne = true; yield 0.16;
      hit(c, d); sfx('whoosh_s', 0.6); L.flip = d > 0; k.play(L, 'flung'); L.airborne = true; L.y = -36; L.trail = 0.4; k.go(L, S.mid + d * 50, 0.26, k.eLin); k.lift(L, 0, 0.26, k.eIn); w.k = 0; yield 0.26; k.play(L, 'slam', 0.05, 1, 1); thud(L, 0.8); k.play(L, 'slam', 0.2, 2, 3); home(A, L, d, 0.3); yield 0.3; k.play(L, 'rise', 0.26); yield 0.24; yield* blown(L, d, 0.2);
    }
  });

  // ================================================================ coming in
  // A black line on white: his sword, alone, and the wind sings on it. You come up over the end of the wall. Then the line opens, and he was standing behind it all the time.
  function* enter(s) {
    lend(s); var P = s.P, V = s.V, tick = st.tick, b0 = st.behind, f0 = st.front, X = s.mid + 40, q = { on: true, open: 0, len: 74, man: 0, tx: 0, ty: 0, a: 0, flag: true }, i, u, w = { k: 0, dir: -1 }, wind = gale(w);
    st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; P.drift = V.drift = 0; };
    st.behind = function (g, ox, fy, h) { if (b0) b0(g, ox, fy, h); wind(g, ox, fy); if (q.on) sword(g, X - ox, fy + 9, -PI / 2 + M.sin(T * 46) * 0.012, BL); };
    st.front = function (g, ox, fy, h) { if (q.flag && q.open > 0) flag(g, X + 2 + q.tx - ox, fy - 50 + q.ty, -1, q.len, 46 - q.ty * 0.6, q.open, q.man); if (f0) f0(g, ox, fy, h); };
    try {
      P.free = V.free = true; V.hidden = true; V.x = V.px = X + 10; V.flip = true; put(P, -500, 0); P.flip = false; o.wind = o.windT = -1; jump(1.75, X); sfx('gust', 0.5, 0.8); sfx('string', 0.35, 0.8); yield 0.55; sfx('string', 0.42, 0.5); sfx('bell_far', 0.5, 0.4); yield 0.75;
      jump(1.05, s.mid - 8); put(P, o.left - 6, 70); k.play(P, 'dh_hang'); k.lift(P, 38, 0.22, k.eOut); sfx('land', 1.5, 0.7); crumbs(o.left, 8); yield 0.5; yield* haul(P, o.left); sfx('gust', 0.7); w.k = 0.6; k.play(P, 'skid', 0.2); k.go(P, o.left + 7, 0.14); yield 0.16;
      k.play(P, 'dh_bent'); k.go(P, s.mid - 8, 1.2, k.eLin); for (i = 0; i < 4; i++) { sfx('step', 0.9 + (i & 1) * 0.1, 0.7); if (i === 2) sfx('gust', 0.9, 0.6); yield 0.3; } w.k = 0.2; k.play(P, 'stand'); yield 0.2;
      sfx('curtain', 0.5); sfx('gust', 0.6); jump(1.45, X - 24); for (i = 1; i <= 12; i++) { u = i / 12; q.open = u * u; q.man = 1 - u; yield 0.036; } sfx('curtain', 0.9, 0.8); k.play(P, 'guard', 0.2, 0, 1); yield 0.3;      // a flag. It has shoulders
      jump(1.7, X - 14); sfx('silence', 1, 0.5); o.cape = 2; put(V, X - 12, 34); V.flip = true; k.play(V, 'dh_behind'); V.hidden = false; k.lift(V, 7, 0.44, k.eOut); k.go(V, X + 12, 0.44, k.eIO); for (i = 1; i <= 12; i++) { u = i / 12; u = u * (2 - u); q.tx = 30 * u; q.ty = 15 * u; q.man = u * 0.9; q.len = 74 - 8 * u; yield 0.036; if (i === 6) sfx('mask_off', 0.6, 0.6); } yield 0.16; k.lift(V, 1, 0.4, k.eIO); yield 0.24;      // half of a mask looks over the edge of the cloth
      off(V); V.x = V.px = X + 11; q.on = false; sfx('curtain', 1.2); near(1.2, s.mid + 6); k.play(V, 'dr_pull', 1.3); delete o.cape; for (i = 9; i >= 0; i--) { u = i / 10; q.open = M.pow(u, 1.4); q.man = u * 0.8; q.ty = 15 - 9 * (1 - u); q.tx = 30 - 14 * (1 - u); yield 0.034; } q.flag = false; off(V); sfx('stone', 0.6); for (i = 0; i < 2; i++) { sfx('stone', 0.8 + i * 0.2, 0.8); k.spark(X, 0, 8, -PI / 2, 2, 170, 23, 21); k.shake(1.5 + i); yield 0.25; }      // and it folds itself back on his shoulders
      q.on = false; k.cut(V, 'uppercut', 0.08); yield 0.08; sfx('draw', 0.5); sfx('clang', 0.5, 0.7); sfx('gust', 0.4); sfx('door_burst', 1.2, 0.6); k.arc(V, 1, 52, 1); H.stone(s, X, -2, 16, -1); k.shake(6); w.k = 1; k.play(V, 'overback', 0.5, 0, 2); k.play(P, 'skid'); P.skid = 0.8; k.go(P, o.left + 3, 0.8, k.eOut); for (i = 0; i < 8; i++) { k.spark(P.x + 5, -1, 4, -0.6, 0.7, 190, 23, 21); k.puff(P.x - 6, -60, i & 1); yield 0.09; }      // the draught
      near(1.35, s.mid - 2); w.k = 0.4; k.play(P, 'dh_teeter'); crumbs(o.left, 12); sfx('stone', 1.4); yield 0.7; w.k = 0; k.play(P, 'guard', 0.24, 0, 1); near(1.2, s.mid); k.play(V, 'dh_tip'); sfx('clash_s', 0.7, 0.8); yield 0.7; k.play(V, 'walk'); k.go(V, s.mid + 33, 0.3); yield 0.3;
    } finally {
      delete o.cape; st.tick = tick; st.behind = b0 || null; st.front = f0 || null; P.hidden = V.hidden = P.free = V.free = false; put(P, s.mid - 33, 0); put(V, s.mid + 33, 0); P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6;
    }
  }

  // ================================================================ how you lose
  // Your stone goes. He throws himself down to catch you, and is too late by a hand. You get very small. What comes back up is your cloak.
  var BROWN = [WOOD[2], WOOD[1], WOOD[1], WOOD[1], WOOD[3], WOOD[3], WOOD[4] || WOOD[3]];
  function* lost(s) {
    lend(s); var P = s.P, V = s.V, tick = st.tick, b0 = st.behind, f0 = st.front, q = { on: false, sx: 0, fall: -1, cloak: 0, x: 0, y: 0, r: 0, held: false }, i, u, e, hx, w = { k: 0, dir: -1 }, wind = gale(w);
    st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; P.drift = V.drift = 0; };
    // you, falling into the picture: a hood, a cloak that stands up over it, arms and legs that still look for something. Down to a dot
    function small(g, x, y, z) {
      var a = T * 1.7, i, j, c, r = 9 * z, n; if (z < 0.36) { fill(g, INK, x - 1.5, y - 1, 3, 3); fill(g, WOOD[2], x - 0.5, y - 2.5, 1.5, 1.5); return; }
      for (i = 0; i < 4; i++) { c = a + [0.5, 2.5, 3.8, 5.6][i] + M.sin(T * 7 + i * 2) * 0.35; for (j = 0; j < r * 1.15; j += 0.5) fill(g, INK, x + M.cos(c) * j - z, y + M.sin(c) * j - z, M.max(1, 2.6 * z), M.max(1, 2.6 * z)); }
      for (j = 0; j < 15 * z; j += 0.5) { n = (9 - j / z * 0.35) * z * (R.Grit.h(j | 0, R.Grit.beat() % 3, 5) * 0.2 + 0.85); i = M.sin(T * 13 - j / z * 0.5) * j * 0.16; fill(g, INK, x - n / 2 - 1 + i, y - j, n + 2, 1); fill(g, R.Grit.h(j | 0, 3, R.Grit.beat() % 3) > 0.86 ? WOOD[1] : WOOD[2], x - n / 2 + i, y - j, M.max(1, n), 1); }
      fill(g, WOOD[3], x - 2.6 * z, y - z, M.max(1, 5 * z), M.max(1, 3.4 * z)); fill(g, INK, x - 1.6 * z, y + 0.6 * z, M.max(1, 3 * z), M.max(1, 1.6 * z));
    }
    // your cloak: a rag that turns in the air, or streams from his hand
    function rag(g, x, y) { var c = M.cos(q.r); if (q.held) flag(g, x, y, -1, 42, 25, 1, 0, false, BROWN); else flag(g, x + (c < 0 ? -9 : 9), y - 8, c < 0 ? 1 : -1, 14 + 15 * M.abs(c), 15 + 8 * M.abs(M.sin(q.r)), 1, 0.4, false, BROWN); }
    function gone() { return R.Scenes.nfight && R.Scenes.nfight.stage !== s; }      // another fight has begun on this stage
    st.behind = function (g, ox, fy, h) { if (b0) b0(g, ox, fy, h); wind(g, ox, fy); if (q.on) sword(g, q.sx - ox, fy + 7, -PI / 2 + 0.1 + (q.fall < 0 ? M.sin(T * 40) * 0.02 : 0), BL - 6); if (q.fall >= 0) small(g, q.x - ox, fy + q.y, q.z); };
    st.front = function (g, ox, fy, h) { if (gone()) { st.front = f0 || null; return; } if (q.cloak) rag(g, q.x - ox, fy + q.y); if (f0) f0(g, ox, fy, h); };
    if (R.Art.hit7) R.Art.hit7.clear(); P.free = V.free = true; k.halt(P); k.halt(V); P.flip = false; V.flip = true; P.hidden = V.hidden = false; st.top = 'r';
    if (M.abs(P.x - o.left - 3) > 8) {                                          // not at the edge yet: the wind takes you there
      o.edge = 'p'; o.windT = -1; sfx('wind_turn', 0.8); sfx('gust', 0.5); w.k = 1; off(P); k.play(P, 'skid'); P.skid = 1; near(1, o.left + 50); u = M.max(0.6, M.abs(P.x - o.left - 3) / 100); k.go(P, o.left + 3, u, k.eIO); k.play(V, 'walk'); k.go(V, o.left + 62, u + 0.2, k.eLin); yield u; w.k = 0;
    }
    e = o.left; if (P.clip !== 'dh_teeter') k.play(P, 'dh_teeter'); if (V.md <= V.mt) { k.play(V, 'stand'); k.go(V, e + 60, 0.3); } near(1.35, e + 31); crumbs(e, 6); sfx('stone', 1.4, 0.5); yield 0.3;
    // the stone. All wind and sound stop
    if (R.Scenes.nfight) { R.Scenes.nfight.hud = false; R.Scenes.nfight.line = null; } sfx('crack', 0.5); k.shake(5); o.leftT = e + 22; o.stones = 0; yield 0.12; o.still = 1; sfx('silence', 1, 1); sfx('hunt_silence', 1, 0.6); near(1.3, e + 26); k.play(P, 'undone', 0.8, 0, 1); P.airborne = true; k.go(P, e - 1, 0.7, k.eLin); k.lift(P, 7, 0.6, k.eIn); yield 0.24;
    q.on = true; q.sx = V.x - 12; sfx('clank', 0.6, 0.8); k.play(V, 'dh0_sprint'); V.trail = 0.3; k.go(V, e + 44, 0.2, k.eIn); sfx('dash', 0.8); yield 0.2; k.play(V, 'dh_reach'); k.go(V, e + 35, 0.14, k.eOut); sfx('land', 0.8); k.puff(V.x, 0, true); yield 0.1;      // he lets the sword stand and throws himself down
    P.flip = false; hx = e + 17; near(1.6, hx + 6); cam.fast = 7; k.play(P, 'dh_late'); P.airborne = true; k.lift(P, 48, 0.34, k.eOut); k.go(P, hx - 15, 0.34, k.eOut); V.free = P.free = true; yield 0.34; sfx('string', 1.6, 0.3); k.lift(P, 55, 0.36, k.eIn); k.go(P, hx - 17, 0.36, k.eLin); yield 0.36;                    // two hands, and what is between them
    P.hidden = true; near(1, e + 30); cam.fast = 4; q.x = P.x - 2; q.y = 40; q.z = 1.5; q.fall = 0; u = q.x; for (i = 0; i <= 42; i++) { e = i / 42; q.fall = e; q.z = 1.5 / (1 + e * e * 1.2 + e * 5); q.y = 40 + 42 * (1 - M.pow(1 - e, 1.7)); q.x = u - 34 * e; if (i === 24) sfx('hunt_heart', 0.7, 0.6); yield 0.033; } e = o.left - 22; q.fall = -1;      // you get very small, before the pale ridge, to the end
    k.play(V, 'dh_shut'); near(1.3, hx + 14); cam.fast = 1.5; yield 0.62; sfx('land', 0.35, 0.25); yield 0.36;                                // his hand closes on nothing. After a long time a sound
    // the wind comes back, upwards, and brings something brown
    o.still = 0; sfx('gust', 0.5, 0.9); sfx('curtain', 0.7, 0.7); w.k = 0.4; q.cloak = 1; q.x = hx - 26; q.y = 120; near(1.2, e + 34);
    for (i = 0; i <= 26; i++) { u = i / 26; q.y = 120 - 178 * u * (1.5 - 0.5 * u); q.x = hx - 26 + M.sin(u * 5) * 9 + 12 * u; q.r = T * 5; if (i === 10) k.play(V, 'dh0_rise', 0.4); if (i === 16) { k.play(V, 'dh_empty'); k.go(V, e + 44, 0.3); } if (i === 21) k.play(V, 'dh_catch', 0.36, 0, 1); yield 0.036; }
    u = V.x - 19; for (i = 1; i <= 5; i++) { q.x += (u - q.x) * i / 5; q.y += (-46 - q.y) * i / 5; yield 0.024; } q.held = true; sfx('curtain', 1.6); sfx('lock', 1.2, 0.5); k.shake(1.5); st.each = function () { q.x = V.x - 19; }; yield 0.3;
    k.play(V, 'dh_catch'); V.t = 380; for (i = 1; i <= 10; i++) { q.y = -46 + 13 * i / 10; yield 0.04; } near(1.45, V.x - 14); cam.fast = 1.6; w.k = 0.15; yield 1.6;
    st.tick = tick;                                                               // the picture stays: he, his sword in the wall, and what is left of you in his hand
  }
  F.on(ID, { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
