// SHOW ME MY RIVAL 2.0 - the Penance: how he comes up the stair, the blows he wins, and how you lose. See v2/LOOK.md, penance_place.js for the options.
// A = him, L = you, d the way from him to you (-1: you are below, on the left). The sentence above a move is its idea.
// A blow means two things. o.frees: it is a kind you have not borne, so your stone breaks off and you come up lighter. Else it only hurts, and you go down on the step.
(function (R) {
  'use strict';
  var PI = Math.PI, M = Math, F = R.Fort, H = F.H, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q = R.Pal.R7, INK = Q.night[0], BONE = Q.bone, ID = 'penance', GR = R.Grit;
  var S, k, st, cam, o, T = 0, RG = [], HL = 28, KS = ['S', 'G', 'F'];      // HL: half of his beam. RG: the beams that this file holds itself just now
  var sfx = H.sfx, near = function (z, x) { H.near(S, z, x); }, jump = function (z, x) { H.jump(S, z, x); }, loose = function (z) { H.loose(S, z); };
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; T = 0; RG = []; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pen() { return F.penance || {}; }

  // ================================================================ bodies that only this file needs (units and letters: show/art/poses7.js)
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // the beam by its one end: over the shoulder, over the head, down; then on his toes behind it
  clip('ph_flail', [220, 130, 130, 260, 260], { contact: 2, fast: 0.05, snap: [0.3, 0, 0, 0, 0] }, [
    { h: [-3, 12.4], n: [-3, 23], b: 0.6, f: [7, 0], g: [-10, 0], a: [-8, 27], l: 0, o: [-5, 24], of: 1, r: 2 }, { h: [0, 15], n: [2, 26], b: 0.8, f: [8, 3], g: [-8, 0], a: [2, 39], l: 0, o: [-1, 37], of: 1, r: 6 },
    { h: [4, 10], n: [11, 18.6], b: -1.2, f: [14, 0], g: [-12, 0], a: [20, 11], l: 0, o: [16, 11], of: 1, r: -6 }, { h: [8, 11.6], n: [16, 18.6], b: -1.4, f: [13, 0], g: [-3, 4], a: [23, 7], l: 0, o: [19, 8], of: 1, r: -14 }, { h: [1, 10], n: [7, 19], b: -1, f: [12, 0], g: [-10, 0], a: [18, 12], l: 0, o: [14, 13], of: 1, r: -10 }]);
  // a stone over his head: it decides where he goes
  function up(x, f, g, y) { return { h: [x * 0.4, 14.6 + y], n: [x * 0.8, 25.6 + y], b: 0.4, f: f, g: g, a: [x + 5, 40 + y], l: 0, o: [x - 6, 40 + y], oe: 1, r: 14 }; }
  clip('ph_hoist', [200, 160, 200], { fast: 0.06, snap: [0.3, 0.3, 0] }, [{ h: [-3, 9], n: [5, 16], b: -1.8, f: [8, 0], g: [-9, 0], a: [13, 6], l: 0, o: [9, 5], of: 1, r: -20 }, { h: [-1, 9], n: [1, 20], b: 0, f: [8, 0], g: [-9, 0], a: [9, 24], l: 0, o: [4, 25], of: 1, r: 4 }, up(-1, [6, 0], [-7, 0], 0)]);
  clip('ph_totter', [120, 110, 120, 110], { loop: true, fast: 0.07 }, [up(-4, [4, 0], [-9, 0], -0.6), up(-6, [2, 4], [-7, 0], 0.4), up(-3, [-6, 0], [5, 0], -0.4), up(2, [-3, 0], [3, 5], 0.4)]);
  (function () { var p = up(1, [2, 0], [-2, 0], 0.6), sk = [1.45, 1.6], L = [-6, -30, -58, -84].map(function (a) { return G7.turned(p, a, sk, 0, 0, 0); }); clip('ph_timber', [60, 60, 60, 300], { contact: 3, fast: 0.03 }, L); })();
  clip('ph_belly', [300, 300, 260, 260], { fast: 0.08 }, [
    { h: [15, 4.4], n: [26, 6.6], b: 1.4, f: [-1, 0.6], g: [2, 0.4], a: [37, 7], l: 0, o: [35, 8], of: 1, r: 10 }, { h: [14, 5.4], n: [23, 11], b: 1.6, f: [-1, 0.4], g: [2, 0.4], a: [32, 7], l: 0, o: [30, 8], of: 1, r: 16 }, { h: [12, 9], n: [22, 16], b: -1, f: [14, 0], g: [2, 0.6], a: [29, 7], l: 0, o: [27, 8], of: 1, r: -10 }, { h: [13, 13], n: [18, 23], b: -1, f: [18, 0], g: [7, 0], a: [24, 14], l: 0, o: [21, 15], of: 1, r: -8 }]);
  // one palm. First it only lies there
  clip('ph_palm', [160, 80, 400, 90, 600], { contact: 1, fast: 0.05, snap: [0.4, 0, 0, 0.4, 0] }, [
    { h: [-2, 14], n: [0, 25], b: -0.4, f: [6, 0], g: [-8, 0], a: [-6, 14], l: 0, o: [6, 21], of: 1, r: -6 }, { h: [2, 13.4], n: [5, 24.6], b: 0, f: [12, 0], g: [-9, 0], a: [-7, 13], l: 0, o: [21, 17], oe: 1, of: 1, fg: 1, r: -4 }, { h: [2, 13.4], n: [5, 24.6], b: 0, f: [12, 0], g: [-9, 0], a: [-7, 13], l: 0, o: [21, 17], oe: 1, of: 1, fg: 1, r: -8 },
    { h: [4, 12], n: [8, 22.6], b: -0.6, f: [13, 0], g: [-12, 0], a: [-9, 15], l: 0, o: [24, 16], oe: 1, of: 1, fg: 1, r: -8 }, { h: [1, 14], n: [2, 25.4], b: -0.2, f: [9, 0], g: [-7, 0], a: [-5, 12], l: 0, o: [12, 21], oe: -1, of: 1, fg: 1, r: -24 }]);
  // both hands wide on the beam: on his knees under it, one foot, up, over his head
  clip('ph_under', [140, 260, 200, 500], { fast: 0.06, snap: [0.4, 0.3, 0.3, 0] }, [
    { h: [-3, 6.4], n: [1, 17], b: -1, f: [6, 0], g: [-11, 0], a: [11, 21], l: 0, o: [-9, 21], oe: 1, r: -8 }, { h: [-1, 11], n: [1, 22], b: -0.6, f: [8, 0], g: [-10, 0], a: [11, 27], l: 0, o: [-9, 27], oe: 1, r: 4 }, { h: [0, 15], n: [0, 26.6], b: 0.4, f: [6, 0], g: [-6, 0], a: [10, 35], l: 0, o: [-9, 35], oe: 1, r: 10 }, { h: [0, 16], n: [0, 27.6], b: 0.6, f: [5, 0], g: [-5, 0], a: [9, 42], l: 0, o: [-8, 42], oe: 1, r: 14 }]);
  // he sits down on the stair, the chain in his fists
  clip('ph_sit', [130, 90, 500, 500], { contact: 1, loop: true, loopFrom: 2, fast: 0.07, snap: [0.4, 0, 0, 0] }, [
    { h: [-1, 13], n: [1, 24], b: -0.4, f: [8, 0], g: [-7, 0], a: [15, 24], l: 0, o: [9, 22], of: 1, r: -4 }, { h: [-5, 3.6], n: [-1, 14], b: -1.4, f: [9, 0], g: [5, 0], k: [1, 1], a: [13, 7], l: 0, o: [9, 9], of: 1, r: -16 }, { h: [-5, 4], n: [-2, 15], b: -1, f: [9, 0], g: [5, 0], k: [1, 1], a: [12, 8], l: 0, o: [8, 10], of: 1, r: -22 }, { h: [-5, 4], n: [-1.6, 14.7], b: -1.1, f: [9, 0], g: [5, 0], k: [1, 1], a: [12, 7.8], l: 0, o: [8, 9.8], of: 1, r: -24 }]);
  // his back; the beam turns on it like a gate
  clip('ph_gate', [150, 200, 200, 300], { fast: 0.07 }, [{ h: [-1, 13], n: [1, 22.4], b: -0.8, f: [7, 0], g: [-7, 0], a: [6, 24], l: 0, o: [-6, 24], y: 70, t: -30, r: -14 }, { h: [0, 12], n: [2, 21], b: -1.2, f: [7, 0], g: [-7, 0], a: [6, 23], l: 0, o: [-6, 23], y: 160, t: 0, r: -20 }, { h: [0, 12.4], n: [1, 21.6], b: -1, f: [7, 0], g: [-7, 0], a: [6, 23], l: 0, o: [-6, 23], y: 250, t: 0, r: -16 }, { h: [0, 13], n: [1, 22.6], b: -0.8, f: [7, 0], g: [-7, 0], a: [6, 24], l: 0, o: [-6, 24], y: 360, t: 0, r: -10 }]);
  // out from under it, and what he is without it
  clip('ph_slip', [120, 120, 140], { fast: 0.05 }, [{ h: [-2, 9], n: [3, 17], b: -1.2, f: [7, 0], g: [-9, 0], a: [9, 6], l: 0, o: [-5, 12], r: -14 }, { h: [-8, 6], n: [-2, 11], b: -1.6, f: [4, 0], g: [-15, 0], a: [6, 1], l: 0, o: [-11, 7], r: 6 }, { h: [-12, 9], n: [-13, 20], b: 0.4, f: [-5, 0], g: [-17, 0], a: [-8, 9], l: 0, o: [-18, 9], r: 0 }]);
  clip('ph_tall', [260, 700, 700], { loop: true, loopFrom: 1, fast: 0.1 }, [{ h: [0, 16], n: [0.4, 27.4], b: 0.2, f: [4, 0], g: [-4, 0], a: [5, 14], l: 0, o: [-4, 14], r: -8 }, { h: [0, 17], n: [-0.6, 29.4], b: 0.8, f: [3, 0], g: [-3, 0], a: [4, 13], l: 0, o: [-4, 13], r: 12 }, { h: [0, 17], n: [-0.7, 29.6], b: 0.9, f: [3, 0], g: [-3, 0], a: [4.4, 13.2], l: 0, o: [-4.4, 13.2], r: 15 }]);
  clip('ph_over', [150, 90, 90, 260], { contact: 2, fast: 0.05, snap: [0.4, 0, 0.3, 0] }, [{ h: [0, 13], n: [5, 23], b: -1, f: [9, 0], g: [-8, 0], a: [19, 26], l: 0, o: [17, 24], of: 1, r: -8 }, { h: [-3, 11], n: [-4, 22], b: 1.4, f: [8, 0], g: [-10, 0], a: [8, 34], l: 0, o: [6, 32], of: 1, r: 8 }, { h: [-4, 13], n: [-9, 23], b: 2.6, f: [8, 0], g: [-11, 0], a: [-17, 34], l: 0, o: [-18, 30], of: 1, r: 20 }, { h: [-3, 12], n: [-5, 22], b: 0.6, f: [7, 0], g: [-11, 0], a: [-15, 19], l: 0, o: [-16, 15], of: 1, r: -10 }]);
  // he bowls it, he pulls it home, he stops it with his foot
  clip('ph_bowl', [170, 80, 300], { contact: 1, fast: 0.05, snap: [0.5, 0, 0] }, [{ h: [-3, 10], n: [2, 19], b: -1, f: [9, 0], g: [-9, 0], a: [-14, 10], l: 0, o: [9, 12], of: 1, r: -8 }, { h: [3, 7], n: [10, 14], b: -1.4, f: [13, 0], g: [-13, 0], a: [22, 4], l: 0, o: [-4, 11], r: 2 }, { h: [2, 7.6], n: [8, 15.4], b: -1.2, f: [13, 0], g: [-13, 0], a: [19, 10], l: 0, o: [13, 8], of: 1, r: 4 }]);
  clip('ph_reel', [130, 100, 260], { contact: 1, fast: 0.05, snap: [0.5, 0, 0] }, [{ h: [2, 8], n: [7, 17], b: -0.8, f: [13, 0], g: [-11, 0], a: [19, 14], l: 0, o: [15, 12], of: 1, r: -2 }, { h: [-7, 9], n: [-12, 19], b: 1.8, f: [11, 0], g: [-12, 0], a: [-4, 23], l: 0, o: [-7, 19], of: 1, r: 14 }, { h: [-6, 9.6], n: [-9, 20], b: 1.2, f: [11, 0], g: [-12, 0], a: [-1, 17], l: 0, o: [-5, 16], of: 1, r: 4 }]);
  // his knees go. Then they do not
  clip('ph_break', [200, 160, 260, 800], { fast: 0.09, snap: [0, 0.4, 0, 0] }, [{ h: [1, 12], n: [5, 21], b: -1.6, f: [9, 0], g: [-6, 0], a: [12, 20], l: 0, o: [-3, 20], r: -20 }, { h: [-2, 7], n: [5, 16], b: -2, f: [5, 0], g: [-12, 0], a: [13, 5], l: 0, o: [9, 5], of: 1, r: -40 }, { h: [-3, 6], n: [6, 11], b: -2.6, f: [4, 0], g: [-13, 0], a: [15, 1], l: 0, o: [11, 1], of: 1, r: -56 }, { h: [-3, 6], n: [6, 10.4], b: -2.8, f: [4, 0], g: [-13, 0], a: [15, 1], l: 0, o: [11, 1], of: 1, r: -60 }]);
  clip('ph_ram', [150, 70, 90, 380], { contact: 1, fast: 0.04, snap: [0.6, 0, 0, 0] }, [{ h: [-3, 6], n: [4, 13], b: -2, f: [7, 0], g: [-12, 0], a: [13, 13], l: 0, o: [-6, 13], r: 14 }, { h: [2, 13], n: [6, 23.6], b: 0, f: [11, 0], g: [-10, 0], a: [14, 32], l: 0, o: [-4, 19], r: 8 }, { h: [2, 16.4], n: [4, 28], b: 0.8, f: [8, 0], g: [-8, 1], a: [11, 39], l: 0, o: [-6, 23], r: 22 }, { h: [0, 15], n: [2, 25.6], b: 0, f: [7, 0], g: [-7, 0], a: [10, 32], l: 0, o: [-7, 21], r: 16 }]);
  // up the stair with a load behind him; bending to the ground; giving; light, two steps at a time
  function haul(f, g, y) { return { h: [-2, 10.4 + y], n: [7, 17.4 + y], b: -1.6, f: f, g: g, a: [-9, 14], l: 0, o: [10, 15], of: 1, r: -24 }; }
  clip('ph_haul', [240, 200, 240, 200], { loop: true, fast: 0.1 }, [haul([10, 1.6], [-9, 0], 0), haul([4, 0], [-3, 1], 1.2), haul([-9, 0], [10, 1.6], 0), haul([-3, 1], [4, 0], 1.2)], null);
  clip('ph_give', [260, 260, 700], { fast: 0.09 }, [{ h: [0, 15], n: [2, 26], b: -0.4, f: [6, 0], g: [-6, 0], a: [10, 31], l: 0, o: [-7, 31], oe: 1, r: -4 }, { h: [1, 14], n: [6, 24], b: -1, f: [9, 0], g: [-8, 0], a: [19, 27], l: 0, o: [15, 25], of: 1, r: -14 }, { h: [1, 14.6], n: [5, 25], b: -0.8, f: [9, 0], g: [-7, 0], a: [17, 20], l: 0, o: [6, 14], r: -22 }]);
  clip('ph_beside', [500, 700, 600, 700], { loop: true, fast: 0.14 }, [{ h: [-4, 4], n: [-2, 15], b: -0.8, f: [8, 0], g: [4, 0], k: [1, 1], a: [9, 10], l: 0, o: [6, 11], of: 1, r: -16 }, { h: [-4, 4], n: [-2.2, 15.4], b: -0.6, f: [8, 0], g: [4, 0], k: [1, 1], a: [9, 10], l: 0, o: [6, 11], of: 1, r: 12 }, { h: [-4, 4], n: [-2, 15.2], b: -0.7, f: [8, 0], g: [4, 0], k: [1, 1], a: [9, 10.4], l: 0, o: [6, 11], of: 1, r: 14 }, { h: [-4, 4], n: [-1.8, 14.8], b: -0.9, f: [8, 0], g: [4, 0], k: [1, 1], a: [9, 10], l: 0, o: [6, 11], of: 1, r: -10 }]);

  // yours. Lighter by one stone: up, a breath, the shoulder felt with one hand
  clip('ph_light', [120, 260, 420, 500], { fast: 0.09, snap: [0, 0.3, 0, 0] }, null, [
    { h: [-1, 8.6], n: [2, 15.6], b: -1.4, f: [5, 0], g: [-6, 0], a: [7, 9], s: -50, o: [4, 9], of: 1, r: -18 }, { h: [0, 12], n: [-1.4, 21.4], b: 1.4, f: [4, 0], g: [-3, 0], a: [5, 9.6], s: -58, o: [-6, 12], fg: 1, r: 20 }, { h: [0, 12], n: [-1, 21.4], b: 1, f: [4, 0], g: [-3, 0], a: [5, 9.6], s: -60, o: [2, 19], of: 1, r: 14 }, { h: [0, 11.6], n: [0, 20.6], b: 0.3, f: [4, 0], g: [-3, 0], a: [6, 10], s: -52, o: [3, 15], of: 1, r: 0 }]);
  // only pain: a knee, a hand on the step, and up again under the same load
  clip('ph_press', [90, 380, 200, 260], { fast: 0.07, snap: [0, 0.5, 0.2, 0] }, null, [
    { h: [-3, 4.6], n: [3, 10], b: -2.2, f: [6, 0], g: [-10, 0], a: [10, 3], s: -4, o: [9, 0.8], of: 1, r: -44 }, { h: [-3, 4.4], n: [3, 9.4], b: -2.4, f: [6, 0], g: [-10, 0], a: [10, 3], s: -4, o: [9, 0.8], of: 1, r: -52 }, { h: [-2, 6.4], n: [3.6, 13], b: -1.8, f: [6, 0], g: [-9, 0], a: [10, 8], s: -40, o: [8, 5], of: 1, r: -10 }, { h: [-1, 8.8], n: [3, 16], b: -1.2, f: [5, 0], g: [-6, 0], a: [8, 9.6], s: -46, o: [5, 8], of: 1, r: -10 }]);
  // by both hands from your own sword, and the step gone from under you
  clip('ph_hang', [150, 140, 150, 140], { loop: true, fast: 0.06 }, null, [
    { h: [-3, 7], n: [0, 16], b: 0.6, f: [2, -2], g: [-7, 0], a: [5, 26], s: 6, o: [3, 25.6], of: 1, r: 20 }, { h: [-4, 7], n: [-0.4, 16], b: 0.8, f: [5, 0], g: [-5, -3], a: [5, 26], s: 6, o: [3, 25.6], of: 1, r: 14 }, { h: [-3, 7], n: [0, 16], b: 0.4, f: [-3, -2], g: [2, 1], a: [5, 26], s: 6, o: [3, 25.6], of: 1, r: 22 }, { h: [-2, 7], n: [0.4, 16], b: 0.5, f: [-6, 0], g: [5, -1], a: [5, 26], s: 6, o: [3, 25.6], of: 1, r: 16 }]);
  // pulled off your feet by your own blade; flat; the face comes up
  clip('ph_yank', [90, 80, 320, 260, 300], { contact: 1, fast: 0.04, snap: [0.2, 0, 0, 0, 0] }, null, [
    { h: [-3, 9], n: [6, 14], b: -0.6, f: [-3, 0], g: [-12, 3], a: [15, 14], s: -14, o: [14, 13], of: 1, r: 8 }, { h: [-8, 5], n: [2, 6], b: 1.6, f: [-16, 4], g: [-19, 7], a: [13, 4], s: -4, o: [11, 4], of: 1, r: 10 }, { h: [-8, 3], n: [2, 4], b: 0.8, f: [-19, 0.4], g: [-21, 0.4], a: [13, 3], s: 2, o: [11, 2.4], of: 1, r: -10 }, { h: [-7, 3.4], n: [2, 8], b: 2, f: [-17, 0.4], g: [-19, 0.4], a: [12, 2.4], s: 2, o: [7, 0.8], of: 1, r: 24 }, { h: [-4, 5], n: [3, 12], b: -0.6, f: [5, 0], g: [-11, 0], a: [11, 5], s: 4, o: [8, 2], of: 1, r: 8 }]);
  // sitting on a stone that is on its way
  clip('ph_ride', [100, 100], { loop: true, fast: 0.05 }, null, [{ h: [0, 6], n: [-5, 13.4], b: 0.8, f: [9, 9], g: [6, 12], k: [1, 1], a: [-10, 17], s: 130, e: 1, o: [4, 21], oe: 1, fg: 1, r: 16 }, { h: [0, 6.6], n: [-6, 13.6], b: 1, f: [10, 11], g: [6, 9], k: [1, 1], a: [-11, 19], s: 124, e: 1, o: [3, 22], oe: 1, fg: 1, r: 20 }]);
  // the sword goes down on the step, and there is the empty hand
  clip('ph_bare', [170, 130, 700], { loop: true, loopFrom: 2, fast: 0.09 }, null, [{ h: [-1, 6], n: [3, 13], b: -1.6, f: [6, 0], g: [-8, 0], a: [-2, 2], l: 0, o: [6, 9], fg: 1, r: -24 }, { h: [0, 10], n: [2, 18.4], b: -0.4, f: [5, 0], g: [-5, 0], a: [-4, 9], l: 0, o: [9, 13], oe: 1, of: 1, fg: 1, r: -8 }, { h: [1, 9.6], n: [4.4, 17.6], b: -0.9, f: [9, 0], g: [-6, 0], a: [-5, 9], l: 0, o: [16, 13.4], oe: 1, of: 1, fg: 1, r: -14 }]);
  // crushed for good: flat under your own beam, one hand before you
  clip('ph_crush', [100, 260, 900, 700, 900], { loop: true, loopFrom: 2, fast: 0.12 }, null, [
    { h: [-3, 4.6], n: [3, 10], b: -2.2, f: [6, 0], g: [-10, 0], a: [10, 3], l: 0, o: [9, 0.8], of: 1, r: -44 }, { h: [-7, 3], n: [2, 4.4], b: 0.4, f: [-17, 0.4], g: [-19, 0.4], a: [9, 1], l: 0, o: [12, 0.8], oe: 1, of: 1, fg: 1, r: -20 }, { h: [-7, 3], n: [2, 4.6], b: 0.5, f: [-17, 0.4], g: [-19, 0.4], a: [9, 1], l: 0, o: [13, 0.8], oe: 1, of: 1, fg: 1, r: -8 }, { h: [-7, 3], n: [2, 4.2], b: 0.3, f: [-17, 0.4], g: [-19, 0.4], a: [9, 1], l: 0, o: [11.6, 0.8], oe: 1, of: 1, r: -24 }, { h: [-7, 3], n: [2, 4.6], b: 0.5, f: [-17, 0.4], g: [-19, 0.4], a: [9, 1], l: 0, o: [12, 0.8], oe: 1, of: 1, r: -16 }]);
  // under a load that is not yours: bent, one step, and one more
  function load(f, g, y) { return { h: [-1, 6.8 + y], n: [5, 11.8 + y], b: -2.2, f: f, g: g, a: [9, 7], s: -36, o: [7, 6], of: 1, r: -34 }; }
  clip('ph_load', [420, 420], { loop: true, fast: 0.12 }, null, [load([6, 0], [-7, 0], 0), load([6, 0], [-7, 0], -0.7)]);
  clip('ph_climb', [420, 300, 420, 300], { loop: true, fast: 0.12 }, null, [load([7, 1.4], [-6, 0], 0), load([3, 0], [-1, 0.6], 0.8), load([-6, 0], [7, 1.4], 0), load([-1, 0.6], [3, 0], 0.8)]);
  clip('ph_don', [260, 300, 220, 260], { fast: 0.08, snap: [0, 0.4, 0.2, 0] }, null, [{ h: [-2, 6], n: [5, 10], b: -2, f: [6, 0], g: [-8, 0], a: [9, 2], l: 0, o: [6, 2], of: 1, r: -30 }, { h: [-1, 7], n: [3, 13], b: -1, f: [7, 0], g: [-8, 0], a: [9, 13], l: 0, o: [-4, 13], oe: 1, r: -6 }, { h: [0, 11], n: [1, 20], b: 0, f: [6, 0], g: [-6, 0], a: [8, 22], l: 0, o: [-6, 22], oe: 1, r: 8 }, { h: [-1, 6.6], n: [3, 13], b: -2, f: [7, 0], g: [-7, 0], a: [9, 15], l: 0, o: [-5, 14], oe: 1, r: -30 }]);

  (function () { var z = F.penance = F.penance || {}, k, B = z.BEND || (z.BEND = {}), h = z.HOOK || (z.HOOK = {}); B.ph_load = 0.4; B.ph_climb = 0.3; h.ph_load = h.ph_climb = h.ph_break = h.ph_gate = 1; h.ph_beside = 0; })();

  // ================================================================ a beam that somebody holds, throws or lets go of: three stones on chains, each with its own weight
  function fill(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, w, h); }
  function stone(g, x, y, kind, rot, size, dark) { pen().stone(g, x, y, kind, rot * 180 / PI, { size: size || 11, dark: dark }); }
  function links(g, x0, y0, x1, y1, sag, dark) { pen().chain(g, x0, y0, x1, y1, undefined, sag || 0, undefined, undefined, dark); }
  // the way something heavy has just gone: a dry stroke, bone with a torn black edge. l: [x, y, x, y, ...], the newest last
  function smear(g, ox, fy, l, w) {
    var n = l.length / 2 - 1, i, j, m, x, y, dx, dy, L, u, v = GR.beat() % 3; for (m = 0; m < 2; m++) for (i = 0; i < n; i++) { dx = l[i * 2 + 2] - l[i * 2]; dy = l[i * 2 + 3] - l[i * 2 + 1]; L = M.max(1, M.ceil(M.hypot(dx, dy) / 1.5)); for (j = 0; j < L; j++) { u = (i + j / L) / n; if (GR.h((u * 15) | 0, v, 7) > 0.25 + u * 0.4) continue; x = l[i * 2] + dx * j / L - ox; y = l[i * 2 + 1] + dy * j / L + fy; dx = dx; L = L; var h = w * u * (0.7 + 0.5 * GR.h((u * 40) | 0, v, 8)); if (m) fill(g, BONE[u > 0.6 ? 3 : 2], x - 1, y - h / 2, 2, h); else fill(g, INK, x - 1.5, y - h / 2 - 1, 3, h + 2); } }
  }
  // who: 'p' 'r', whose stones hang on it. x y the middle, a its angle (0 along d, up is +), lv 1: level on the screen, 0: along the stair. yaw: turned about his neck (0 .. PI: the ends have changed places)
  var LEN = { p: { S: 11, G: 12, F: 15 }, r: { S: 17, G: 19, F: 26 } }, AT = { S: 0.93, G: -0.93, F: -0.46 };
  function rig(who, d) {
    var h = o[who === 'p' ? 'yokeP' : 'yokeR'], z = pen(), half = z.HALF[who], size = z.SIZE[who], R0 = size / 2, q = { d: d, x: 0, y: -40, a: 0, lv: 1, yaw: 0, st: [], who: who, land: null, back: false, at: null, half: half };
    KS.forEach(function (s) { if (h[s]) q.st.push({ k: s, u: AT[s], x: 0, y: 0, px: 0, py: 0, r: 0, dn: false, len: LEN[who][s] }); });
    q.end = function (u) { var w = u * half, x = q.d * w * M.cos(q.a) * M.cos(q.yaw); return [q.x + x, q.y - w * M.sin(q.a) + w * M.sin(q.yaw) * -0.62 + q.lv * z.level(x), -u * M.sin(q.yaw)]; };
    q.home = function () { q.st.forEach(function (s) { var e = q.end(s.u); s.x = s.px = e[0]; s.y = s.py = M.min(-R0, e[1] + s.len); }); return q; };
    q.step = function (dt) {
      var n = 4, i, j, s, e, vx, vy, D, dx, dy; dt = M.min(dt, 0.034) / n; if (q.at) q.at();
      if (!(dt > 0)) return; for (i = 0; i < q.st.length; i++) { s = q.st[i]; if (s.fix) { e = s.fix(s); s.px = s.x; s.py = s.y; s.x = e[0]; s.y = e[1]; continue; } e = q.end(s.u); for (j = 0; j < n; j++) {
        vx = (s.x - s.px) * 0.99; vy = (s.y - s.py) * 0.99; s.px = s.x; s.py = s.y; s.x += vx; s.y += vy + 620 * dt * dt; dx = s.x - e[0]; dy = s.y - e[1]; D = M.hypot(dx, dy) || 1; if (D > s.len) { s.x = e[0] + dx * s.len / D; s.y = e[1] + dy * s.len / D; }
        if (s.y > -R0) { vy = (s.y - s.py) / dt; s.y = -R0; s.py = -R0 + (vy > 90 ? vy * dt * 0.25 : 0); s.px = s.x - (s.x - s.px) * 0.8; if (vy > 60 && !s.dn) { s.dn = true; if (q.land) q.land(s, vy); else if (vy > 120) sfx('stone', 0.7 + M.random() * 0.2, cl(vy / 500, 0.2, 0.8)); } } else if (s.y < -R0 - 6) s.dn = false;
      } s.r = -M.atan2(s.x - e[0], s.y - e[1]); s.tr = s.tr || []; s.tr.push(s.x, s.y); if (s.tr.length > 12) s.tr.splice(0, 2); }
    };
    q.draw = function (g, ox, fy, lay) {
      var i, s, e, best, a = q.end(-1), b = q.end(1), deep, X = (b[0] - a[0]) / 2, Y = (b[1] - a[1]) / 2 - z.level((b[0] - a[0]) / 2); if (lay === (q.back ? 0 : 1)) z.yoke(g, (a[0] + b[0]) / 2 - ox, fy + (a[1] + b[1]) / 2, M.atan2(Y, X) * 180 / PI, null, null, { who: who, half: M.max(4, M.hypot(X, Y)) });
      best = 0; q.st.forEach(function (s) { var t = s.tr; s.go = t && t.length > 6 ? M.hypot(t[t.length - 2] - t[0], t[t.length - 1] - t[1]) : 0; best = M.max(best, s.go); });
      for (i = 0; i < q.st.length; i++) { s = q.st[i]; e = q.end(s.u); deep = M.abs(M.sin(q.yaw)) > 0.2 ? (e[2] < 0 ? 0 : 1) : q.back ? 0 : 1; if (s.lay !== undefined) deep = s.lay; if (deep !== lay) continue; if (!q.calm && s.go > 48 && s.go === best) smear(g, ox, fy, s.tr, 5); links(g, e[0] - ox, fy + e[1], s.x - ox, fy + s.y - R0 * 0.6, 0, who === 'p'); stone(g, s.x - ox, fy + s.y, s.k, s.r, size, who === 'p'); }
    };
    q.on = function () { if (q.at) q.at(); q.home(); RG.push(q); o.yokeHide = who; return q; }; q.off = function () { var i = RG.indexOf(q); if (i >= 0) RG.splice(i, 1); if (o.yokeHide === who) o.yokeHide = null; };
    q.kick = function (vx, vy) { q.st.forEach(function (s) { s.px = s.x - vx / 240; s.py = s.y - vy / 240; }); };
    return q;
  }
  function draw(lay) { return function (g, ox, fy) { for (var i = 0; i < RG.length; i++) RG[i].draw(g, ox, fy, lay); }; }
  function sk(a) { var b = G7.BODY[a.who]; return b && b.scale || [1.45, 1.6]; }
  function hand(a, x, y) { var s = sk(a); return [a.x + (a.flip ? -1 : 1) * x * s[0], a.y - y * s[1]]; }
  function fist(a) { var s = a.rig7, P = s && s.P; return P ? [a.x + (a.flip ? -1 : 1) * P[11], a.y - P[12]] : hand(a, 9, 20); }      // where his hand really is in this picture
  function neck(q) { return function () { var p = pen().at(S, q.who); q.x = p.x; q.y = p.y; }; }      // it lies where his neck is, whatever he does
  function* to(q, key, v, t, e) { var a = q[key], n = M.max(1, M.round(t / 0.0167)), i; for (i = 1; i <= n; i++) { q[key] = a + (v - a) * (e || k.eIO)(i / n); yield 0.0166; } }

  // ================================================================ words that several moves use
  function add(cell, id, flags, fn) {
    F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); var tick = st.tick; S.fx.back.push(draw(0)); S.fx.front.push(draw(1));
      st.tick = function (dt) { var i; if (tick) tick(dt); dt *= R.Engine.timeScale; T += dt; A.drift = L.drift = 0; for (i = 0; i < RG.length; i++) RG[i].step(dt); };
      try { yield* fn(c, A, L, d, cell); if (o.end === 'penance') R.Penance.lies(s, c); } finally { st.tick = tick; RG = []; A.airborne = L.airborne = false; A.land = L.land = ''; o.yokeHide = null; }
    });
  }
  // two things at a time: b leads, a runs beside it (a function that makes one)
  function* also(a, b) {
    var g = [a(), b], w = [0, 0], on = [true, true], i, r, t, E = R.Engine, last = E.time;
    while (on[0] || on[1]) { t = E.time - last; last = E.time; for (i = 0; i < 2; i++) if (on[i]) { w[i] -= t; while (on[i] && w[i] <= 0.004) { r = g[i].next(); if (r.done) on[i] = false; else w[i] += r.value > 0 ? r.value : 0.001; } } if (on[0] || on[1]) yield 0; }
  }
  function off(a) { k.halt(a); a.land = ''; a.airborne = false; a.sink = false; if (a.y !== 0) a.y = 0; }
  function put(a, x, y) { k.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = a.y !== 0; a.land = ''; }
  function thud(a, v) { off(a); k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(a.x - 7, -70, true); k.puff(a.x + 7, 70, true); k.hit.dust(a.x, 0, 0.5 + 0.7 * v); sfx('land', 0.9 - 0.35 * v); }
  function boom(x, v, d) { H.stone(S, x, -2, 6 + 14 * v | 0, d || 1); k.ring(x, 0, 20 + 34 * v, 0.22, 0.28, 23, 3); k.shake(2 + 5 * v); k.kick(0, 4 + 5 * v); k.puff(x - 8, -90, true); k.puff(x + 8, 90, true); sfx('stone', 0.9 - 0.4 * v); sfx('hunt_step', 1.1 - 0.4 * v, 0.5 + 0.5 * v); }
  // the blow. The third kind does not fell you, it frees you: then it lands like any other
  function hit(c, d, kind, vx, vy) { if (o.end === 'penance') c.fatal = false; H.land(c, S, d); if (o.frees && pen().off) { sfx('crack', 0.7); sfx('clank', 1.5, 0.7); pen().off(S, 'p', kind, vx, vy); } return c.fatal; }
  // the two ends of every blow: the breath without the stone, or the step
  function* relief(L, d, t) { off(L); if (o.end === 'penance') { L.flip = d > 0; k.play(L, 'pn_bent', 0.3); sfx('silence', 1, 0.8); yield 0.5; return; }      // the third: you do not know yet that you can stand up
    L.flip = d > 0; k.play(L, 'ph_light', (t || 0.7) * 1.3); sfx('silence', 1, 0.5); sfx('hunt_breath', 1.5, 0.5); k.puff(L.x, d * 20, false); yield t || 0.7; }
  function* pressed(L, d, t) { off(L); L.flip = d > 0; k.play(L, 'ph_press', (t || 0.6) * 1.15); sfx('stone', 0.6, 0.5); sfx('clank', 0.7, 0.4); k.shake(1.5); yield t || 0.6; }
  // his beam back on his neck, and his back bends
  function* shoulder(A, q, t) { q.at = null; q.calm = true; var n = 8, i, p, x = q.x, y = q.y, a = q.a, v = q.lv, u; t = t || 0.24; k.play(A, 'idle', 0.3); for (i = 1; i <= n; i++) { u = i / n; u = u * u; p = pen().at(S, 'r'); q.x = x + (p.x - x) * u; q.y = y + (p.y - y) * u - M.sin(u * PI) * 7; q.lv = v + (1 - v) * u; q.a = a * (1 - u); yield t / n; } q.off(); sfx('clank', 0.6, 0.6); sfx('step', 0.5, 0.7); k.shake(1.2); }

  // ================================================================ S: his Strike beats your Feint
  // He brings the beam down by its one end, and the stones land one after the other, down the stair. The last one is you.
  add('S', 'downthestair', 'h', function* (c, A, L, d, K) {
    var q = rig('r', d), n = 0, x0 = A.x, far, i, p, u, a; near(1.2, A.x + d * 26);
    k.play(L, 'tell_F', 0.2, 0, 3); k.play(A, 'ph_flail', 0.5, 0, 0); q.at = neck(q); q.on(); yield 0.05; k.play(L, 'dash', 0.1); k.go(L, x0 + d * 42, 0.2, k.eOut); sfx('clank', 0.7); sfx('step', 0.6);
    p = [q.x, q.y]; q.at = null; for (i = 1; i <= 9; i++) { u = i / 9; q.a = 2.75 * u; q.lv = 1 - u; a = hand(A, -7, 26); q.x = p[0] + (a[0] + d * HL * M.cos(q.a) * u - p[0]) * u; q.y = p[1] + (a[1] - HL * M.sin(q.a) * u - p[1]) * u; yield 0.024; }      // off his neck, over his shoulder
    k.play(L, 'thrust', 0.24, 0, 0); L.flip = d > 0; q.land = function (s) { n++; boom(s.x, 0.35 + n * 0.12, d); };
    q.at = function () { var g = fist(A); q.x = g[0] + d * HL * M.cos(q.a); q.y = g[1] - HL * M.sin(q.a); };
    k.play(A, 'ph_flail', 0.3, 1, 2); near(1.15, x0 + d * 40); sfx('whoosh_s', 0.5); sfx('charge', 0.6, 0.5); k.go(A, x0 + d * 6, 0.24, k.eIn); far = x0 + d * (6 + 20 * sk(A)[0] + HL * 1.93 + 22);
    for (i = 0; i <= 13; i++) { u = i / 13; q.a = 2.75 - 2.62 * u * u * (1.5 - 0.5 * u); if (i === 8) { k.play(L, 'leap', 0.08); k.hop(L, x0 + d * 76, 12, 0.13); sfx('leap', 1.4, 0.6); } if (i === 12) { k.play(L, 'leap', 0.06); k.hop(L, far, 9, 0.09); sfx('leap', 1.6, 0.5); } yield 0.019; }      // one before your feet, you jump back; one more, you jump back
    q.a = 0.06; yield 0.03; put(L, far, 0); st.top = 'r'; boom(far - d * 22, 1, d); if (hit(c, d, K, d * 26, -230)) { k.play(L, 'slam', 0.3, 1, 4); yield 0.5; yield* shoulder(A, q); return; }
    k.play(A, 'ph_flail', 0.5, 3, 3); k.go(A, A.x + d * 9, 0.3, k.eOut); for (i = 0; i < 6; i++) { if (i === 2) k.play(L, o.frees ? 'ph_light' : 'ph_press', 0.9); yield 0.03; }      // the weight takes him along
    near(1.35, L.x - d * 18); yield* also(function* () { yield 0.18; q.calm = true; k.play(A, 'ph_flail', 0.2, 4, 4); k.go(A, A.x - d * 12, 0.34, k.eIO); for (var i = 1; i <= 12; i++) { var u = i / 12; q.a = 0.06 + 2.5 * u * u; if (i === 5) k.play(A, 'ph_flail', 0.2, 0, 0); if (i % 4 === 1) sfx('clank', 0.6 + i * 0.03, 0.4); yield 0.028; } yield* shoulder(A, q, 0.2); }, (o.frees ? relief : pressed)(L, d, 0.8));
  });

  // He gets one stone up over his head. From there on the stone decides. He falls down the stair like a tree, and it falls first.
  add('S', 'timber', 'h', function* (c, A, L, d, K) {
    var q = rig('r', d), s = q.st[0], th = PI / 2, x, i, u, R0 = 66, p; near(1.2, A.x + d * 24);
    q.at = neck(q); q.on(); k.play(A, 'ph_hoist', 0.62); k.play(L, 'tell_F', 0.3, 0, 3); if (s) s.lay = 1; q.back = true;
    var hx = 15, hy = 6; if (s) s.fix = function () { var g = hand(A, hx, hy); return [g[0], g[1] - 7]; }; sfx('clank', 0.6); sfx('stone', 1.2, 0.5); yield 0.16; k.play(L, 'dash', 0.1); k.go(L, A.x + d * 44, 0.2, k.eIO);
    for (i = 1; i <= 12; i++) { u = i / 12; hx = 15 - 16 * u; hy = 6 + 35 * u; if (i === 6) { sfx('charge', 0.5, 0.6); near(1.05, A.x + d * 20); } yield 0.026; }
    k.play(A, 'ph_totter'); k.go(A, A.x - d * 15, 0.46, k.eIO); k.play(L, 'thrust', 0.2, 0, 2); k.go(L, L.x - d * 6, 0.16); sfx('whoosh_f', 1.3, 0.5); for (i = 0; i < 4; i++) { sfx('step', 0.6 + (i & 1) * 0.12, 0.8); hx = [-4, -6, -2, 3][i]; if (i === 2) { k.play(L, 'guard', 0.2, 0, 1); k.go(L, L.x + d * 16, 0.24, k.eOut); } yield 0.115; }      // three steps up, and it leans the other way
    sfx('silence', 1, 0.6); hx = 5; k.play(A, 'ph_timber', 0.1, 0, 0); yield 0.12; x = A.x; if (s) s.fix = function () { return [A.x + d * R0 * 1.04 * M.cos(th), -M.max(7, 74 * M.sin(th))]; }; q.at = function () { q.x = A.x + d * 42 * M.cos(th); q.y = -M.max(9, 44 * M.sin(th)); q.a = (th - PI / 2) * 0.25; };
    k.play(A, 'ph_timber', 0.36, 0, 3); sfx('whoosh_s', 0.4); st.top = 'r'; p = L.x - d * (R0 + 2); k.go(A, p, 0.34, k.eIn); for (i = 1; i <= 14; i++) { u = i / 14; th = PI / 2 * (1 - u * u * u) + 0.02; yield 0.024; }
    boom(L.x, 1.2, d); loose(1); cam.fast = 9; if (hit(c, d, K, d * 40, -210)) { k.play(L, 'slam', 0.3, 1, 4); k.go(L, L.x + d * 26, 0.34, k.eOut); yield 0.5; yield* rise(); return; }
    L.trail = 0.3; if (o.frees) { k.play(L, 'flip', 0.5, 1, 5); k.hop(L, L.x + d * 30, 42, 0.5); L.airborne = true; } else { put(L, L.x + d * 16, 0); k.play(L, 'slam', 0.14, 1, 2); }      // the step throws you up; or it does not
    function* rise() { k.play(A, 'ph_belly', 1.1); q.at = neck(q); yield 0.55; if (s) { s.fix = null; s.lay = undefined; } sfx('clank', 0.6, 0.6); yield 0.36; put(A, A.x + d * 14); k.play(A, 'idle', 0.2); yield* shoulder(A, q, 0.16); }
    yield* also(rise, (function* () { var j; if (o.frees) { yield 0.5; off(L); k.play(L, 'crouchland', 0.2, 1, 2); thud(L, 0.3); yield 0.16; yield* relief(L, d, 0.62); } else { for (j = 0; j < 3; j++) { k.play(L, 'slam', 0.15, 2, 4); k.hop(L, L.x + d * 11, 5, 0.15); yield 0.17; thud(L, 0.18); sfx('stone', 1.3 + j * 0.15, 0.4); } yield 0.1; yield* pressed(L, d, 0.7); } })());      // down three steps on your back, one at a time
  });

  // One palm on your chest. Nothing moves. Then the stone on your back does.
  add('S', 'onepalm', '', function* (c, A, L, d, K) {
    var x = A.x, i, X = x + d * 44, b, tuck = pen().tuck; near(1.35, x + d * 34); k.play(L, 'tell_F', 0.16, 0, 3); try { yield 0.07; tuck(8); yield 0.07; tuck(4);
    for (i = 0; i < 3; i++) { L.trail = 0.16; k.play(L, 'dash', 0.1); k.go(L, X + d * [2, 30, 4][i], 0.1, k.eOut); sfx('whoosh_f', 1.2 + i * 0.2, 0.6); k.puff(L.x, d * 40, false); yield 0.1; if (i < 2) { k.play(L, i ? 'thrust' : 'strike', 0.1, 0, 1); yield 0.07; } }      // you are here, you are there. He does not look
    k.play(L, 'thrust', 0.2, 0, 1); k.cut(A, 'ph_palm', 0.08); yield 0.08; k.halt(L); L.x = L.px = X; k.play(L, 'sway', 0.4, 1, 1); st.top = 'r'; sfx('tick_low', 0.6); sfx('silence', 1, 0.8); jump(1.62, x + d * 26); k.play(A, 'ph_palm', 0.5, 2, 2); k.ts(0.5); yield 0.24; sfx('hunt_heart', 0.7, 0.7); yield 0.1; k.ts(1);
    k.play(A, 'ph_palm', 0.1, 3, 3); b = X + d * 16; k.line(b, -26, b + d * 90, -24, 5, 0.2, 23, 23); k.line(b, -17, b + d * 60, -14, 2, 0.16, 23, 23); k.ring(b, -24, 40, 1, 0.22, 23, 4); jump(1.1, X + d * 14); near(1.1, X + d * 14); sfx('shove', 0.5); sfx('door_burst', 1.4, 0.6);
    if (hit(c, d, K, d * 90, -170)) { k.play(L, 'kneel', 0.4); yield 0.4; k.play(A, 'ph_palm', 0.3, 4, 4); yield 0.3; return; }
    if (o.frees) { k.halt(L); L.x = L.px = X; k.play(L, 'sway', 0.4, 1, 1); H.stone(S, b, -24, 14, d); yield 0.3; k.play(A, 'ph_palm', 0.4, 4, 4); L.flip = d < 0; k.play(L, 'ph_light', 0.7, 0, 1); yield 0.42; L.flip = d > 0; near(1.45, x + d * 24); yield* relief(L, d, 0.5); loose(0); }      // it went through you. You look round after it
    else { k.play(L, 'skid'); L.skid = 0.7; k.go(L, X + d * 48, 0.62, k.eOut); for (i = 0; i < 6; i++) { k.spark(L.x - d * 6, -1, 4, d > 0 ? PI + 0.5 : -0.5, 0.8, 180, 23, 21); if (i % 2 === 0) { sfx('stone', 1 + i * 0.08, 0.5); k.kick(0, 3); } yield 0.1; } k.play(A, 'ph_palm', 0.4, 4, 4); yield* pressed(L, d, 0.66); }      // it stays in you, all the way down
    } finally { tuck(); }
  });

  // ================================================================ G: his Guard beats your Strike
  // He goes down on his knees under your cut. It bites into the beam and stays there. He stands up, and you hang on it.
  add('G', 'hungup', 'h', function* (c, A, L, d, K) {
    var q = rig('r', d), y = 27, i, u, X, tilt = 0; near(1.35, A.x + d * 22); X = A.x + d * (HL + 1); q.back = false;
    k.play(A, 'ph_under', 0.2, 0, 0); q.on(); q.at = function () { var p = hand(A, 1, y); q.x = p[0]; q.y = p[1]; q.a = tilt; }; k.cut(L, 'strike', 0.3); L.trail = 0.3; k.hop(L, X + d * 6, 26, 0.28); sfx('leap', 1.1, 0.6); for (i = 0; i < 8; i++) { y = 27 - i * 0.6; yield 0.034; }
    off(L); L.x = L.px = X + d * 3; k.play(L, 'ph_hang'); st.top = 'p'; H.clang(S, X, -38, 0.8); sfx('crack', 0.8); sfx('stone', 0.7); y = 21; q.kick(0, 200); k.hold(0.06); sfx('silence', 1, 0.4); yield 0.2;
    for (i = 0; i < 2; i++) { k.go(L, L.x + d * 4, 0.06); sfx('string', 1.5 + i * 0.2, 0.4); tilt = 0.05; k.shake(1); yield 0.08; k.go(L, L.x - d * 4, 0.06); tilt = 0; yield 0.08; }      // it does not come out
    near(1.1, A.x + d * 16); k.play(A, 'ph_under', 0.66, 1, 3); sfx('charge', 0.5, 0.6); sfx('clank', 0.5); st.each = (function (e) { return function (dt) { if (e) e(dt); if (L.clip === 'ph_hang') { var b = q.end(1); L.x = L.px = b[0] + d * 3; L.y = M.min(0, b[1] + 38); L.airborne = L.y < 0; } }; })(st.each);
    for (i = 1; i <= 18; i++) { u = i / 18; u = u * u * (3 - 2 * u); y = 21 + 25 * u; if (i === 6 || i === 13) sfx('step', 0.5, 0.6); yield 0.036; } sfx('string', 0.7, 0.5); yield 0.2;      // your feet look for the step
    k.play(A, 'ph_under', 0.1, 2, 2); y = 39; tilt = -0.16; yield 0.05; y = 47; tilt = 0.18; k.play(A, 'ph_under', 0.2, 3, 3); yield 0.05; loose(1.1);
    if (hit(c, d, K, d * 10, 60)) { put(L, L.x, 0); k.play(L, 'slam', 0.3, 1, 4); thud(L, 1); yield 0.3; yield* shoulder(A, q); return; }
    if (o.frees) {                                                               // he shakes you once, as one shakes a branch. Then he puts you down
      k.play(L, 'ph_hang'); L.y = -34; L.airborne = true; for (i = 0; i <= 20; i++) { u = i / 20; tilt = 0.18 * M.cos(u * 14) * (1 - u); y = 47 - (u > 0.4 ? 22 * (u - 0.4) / 0.6 : 0); if (i === 11) k.play(A, 'ph_under', 0.5, 1, 1); yield 0.035; }
      off(L); k.go(L, A.x + d * 46, 0.16); sfx('string', 1.8, 0.5); near(1.4, A.x + d * 24); yield* also(function* () { yield 0.1; yield* shoulder(A, q); }, relief(L, d, 0.72));
    } else {                                                                     // he brings it down, and you with it
      k.play(L, 'ph_hang'); k.play(A, 'ph_flail', 0.12, 2, 2); sfx('whoosh_s', 0.6); for (i = 1; i <= 5; i++) { u = i / 5; y = 47 - 30 * u; tilt = -0.5 * u; yield 0.024; } put(L, A.x + d * 42, 0); k.play(L, 'slam', 0.05, 1, 1); thud(L, 1); boom(L.x, 0.7, d); yield 0.12; k.play(L, 'slam', 0.3, 2, 4); k.go(L, L.x + d * 16, 0.26, k.eOut); yield 0.26; yield* also(function* () { yield* shoulder(A, q, 0.4); }, pressed(L, d, 0.64));
    }
  });

  // Your cut wraps itself in his chain. He sits down.
  add('G', 'sitdown', '', function* (c, A, L, d, K) {
    var q = rig('r', d), y = 22, i, w = { on: false, x: 0, y: 0, n: 0 }, s = q.st[q.st.length - 1], u, x0 = A.x, a0; near(1.4, x0 + d * 26);
    S.fx.front.push(function (g, ox, fy) { if (!w.on) return; var e = q.end(1), i; links(g, e[0] - ox, fy + e[1], w.x - ox, fy + w.y, 1); for (i = 0; i < w.n; i++) links(g, w.x + d * i * 4 - ox, fy + w.y - 4, w.x + d * (i * 4 + 2) - ox, fy + w.y + 4, 0); });
    k.play(A, 'ph_sit', 0.3, 0, 0); q.on(); q.at = function () { var p = hand(A, A.clip === 'ph_sit' && y < 18 ? -2 : 1, y); q.x = p[0]; q.y = p[1]; }; k.cut(L, 'slash2', 0.22); L.trail = 0.2; k.go(L, x0 + d * 52, 0.2, k.eIn); sfx('whoosh_f', 1, 0.7); yield 0.2;
    w.on = true; w.x = x0 + d * 28; w.y = -30; if (s) { s.fix = function () { return [w.x + d * 3 + M.sin(T * 9) * 2, M.min(-8, w.y + 20)]; }; s.lay = 1; } k.play(L, 'thrust', 0.2, 1, 1); st.top = 'r'; for (i = 1; i <= 4; i++) { w.n = i; sfx('clank', 1.1 + i * 0.12, 0.7); k.spark(w.x, w.y, 4, -PI / 2, 5, 130, 23, 21); yield 0.034; } H.clang(S, w.x, w.y, 0.4);
    for (i = 0; i < 2; i++) { k.go(L, L.x + d * 5, 0.07); sfx('string', 1.4 + i * 0.2, 0.4); yield 0.09; k.go(L, L.x - d * 5, 0.05); yield 0.07; } sfx('silence', 1, 0.4); yield 0.16;      // you pull. He looks at you over the beam
    k.play(A, 'ph_sit', 0.2, 1, 1); a0 = w.y; k.play(L, 'ph_yank', 0.12, 0, 0); k.go(L, x0 + d * 46, 0.1, k.eIn); for (i = 1; i <= 4; i++) { u = i / 4; y = 22 - 8 * u * u; w.y = a0 + (-6 - a0) * u * u; w.x = x0 + d * (28 - 7 * u); yield 0.022; }
    boom(x0, 0.7, d); q.kick(0, 260); k.play(A, 'ph_sit'); A.t = 230; if (hit(c, d, K, -d * 70, -250)) { k.play(L, 'ph_yank', 0.5, 1, 2); yield 0.7; w.on = false; return; }
    k.play(L, 'ph_yank', 0.16, 1, 2); near(1.55, x0 + d * 24); sfx('land', 0.6); yield 0.42; k.play(L, 'ph_yank', 0.3, 3, 3); yield 0.26;      // your face beside his foot
    for (i = 3; i >= 0; i--) { w.n = i; sfx('clank', 1.4 - i * 0.1, 0.4); yield 0.04; } w.on = false; if (s) { s.fix = null; s.lay = undefined; }
    if (o.frees) { k.play(L, 'ph_yank', 0.2, 4, 4); k.go(L, L.x + d * 10, 0.3, k.eIO); yield 0.24; near(1.35, x0 + d * 26); yield* also(function* () { yield 0.34; k.play(A, 'rise', 0.34, 1, 3); yield* to0(18, 23); }, relief(L, d, 0.66)); }
    else { k.play(A, 'rise', 0.3, 0, 2); yield* to0(18, 24); q.kick(d * 90, 60); boom(L.x - d * 6, 0.5, d); k.play(L, 'ph_yank', 0.3, 1, 2); L.hurt = 0.1; yield 0.3; k.go(L, L.x + d * 12, 0.4, k.eJerk); k.play(L, 'ph_yank', 0.4, 3, 3); yield 0.36; yield* pressed(L, d, 0.4); }
    q.off(); sfx('clank', 0.6, 0.5);
    function* to0() { q.at = neck(q); for (var j = 1; j <= 8; j++) { if (j % 3 === 0) sfx('clank', 0.6 + j * 0.03, 0.3); yield 0.04; } }
  });

  // You hit the one end of the beam, so the other end comes round.
  add('G', 'gate', 'h', function* (c, A, L, d, K) {
    var q = rig('r', d), i, u, X, x0 = A.x; near(1.3, x0 + d * 26); q.at = neck(q); q.on();
    k.play(A, 'ph_gate', 0.16, 0, 0); k.cut(L, 'strike', 0.26); L.trail = 0.2; k.go(L, x0 + d * 50, 0.24, k.eIn); yield 0.26; H.clang(S, x0 + d * 28, -30, 0.9); sfx('stone', 1.1); k.play(L, 'strike', 0.4, 4, 4); k.go(L, x0 + d * 47, 0.2); sfx('silence', 1, 0.3);
    k.play(A, 'ph_gate', 0.7, 0, 3); near(1.05, x0 + d * 30); for (i = 1; i <= 19; i++) { u = i / 19; q.yaw = PI * (u < 0.55 ? 0.62 * u : 0.341 + 1.464 * (u - 0.55)); if (i === 4) sfx('string', 0.6, 0.5); if (i === 7) { k.play(L, 'stand', 0.2); L.hurt = 0; } if (i === 14) sfx('whoosh_s', 0.45); yield 0.0265; }      // it swings away, behind him. Good. Then the rest of it comes, before him, low and large
    q.yaw = PI; X = L.x; near(1, X + d * 6); i = hit(c, d, K, d * 60, -220); k.ring(X, -22, 44, 1, 0.22, 23, 4); k.shake(5); sfx('stone', 0.5); sfx('shove', 0.6);
    function* spin(n, t) { var i, a = q.yaw, m = M.round(t / 0.0167); for (i = 1; i <= m; i++) { q.yaw = a + PI * n * (1 - M.pow(1 - i / m, 2)); if (i % 11 === 1 && i < m * 0.7) { sfx('whoosh_s', 0.7 - i / m * 0.3, 0.5); k.play(A, 'ph_gate', t * 0.3, 0, 3); } yield 0.0166; } q.yaw = 0; q.off(); k.play(A, 'land', 0.24, 0, 1); sfx('clank', 0.6, 0.6); sfx('step', 0.5); k.go(A, A.x + d * 5, 0.16, k.eOut); yield 0.24; k.play(A, 'idle', 0.24); }      // and round, and round: he goes with it on his toes until it has had enough
    if (i) { k.play(L, 'flung'); L.airborne = true; k.hop(L, X + d * 34, 20, 0.36); yield 0.36; k.play(L, 'slam', 0.3, 1, 4); thud(L, 1); yield* spin(3, 0.6); return; }
    if (o.frees) { k.hop(L, X + d * 26, 12, 0.5); L.airborne = true; yield* also(function* () { yield* spin(3, 0.9); }, (function* () { var j; for (j = 0; j < 7; j++) { L.flip = j & 1 ? d < 0 : d > 0; k.play(L, 'sway', 0.1, j & 1 ? 2 : 0, j & 1 ? 2 : 0); yield 0.066; } off(L); L.flip = d > 0; k.play(L, 'crouchland', 0.14, 1, 2); thud(L, 0.2); yield 0.12; yield* relief(L, d, 0.8); })()); }      // it turns you, too, like a top
    else { k.play(L, 'flung'); k.hop(L, X + d * 46, 26, 0.42); L.airborne = true; yield* also(function* () { yield* spin(3, 0.8); }, (function* () { yield 0.42; thud(L, 0.8); k.play(L, 'tumble', 0.3, 1, 4); k.go(L, L.x + d * 12, 0.3, k.eOut); yield 0.3; yield* pressed(L, d, 0.6); })()); }
  });

  // ================================================================ F: his Feint beats your Guard
  // The beam stands before you, bent, in his sackcloth. You guard against it. He is not under it any more, and he is quick.
  add('F', 'withoutit', 'h', function* (c, A, L, d, K) {
    var q = rig('r', d), up0 = o.yokeUpRT, x0 = A.x, b = { on: false, y: 34, k: 1 }, i, u, X, s = [], got = null; near(1.25, x0 + d * 32);
    // the sackcloth: a back, and nothing in it
    //   a hump, a hood that hangs forward as his head does, long torn tongues below: one could take it for him
    S.fx.back.push(function (g, ox, fy) {
      if (!b.on) return; var j, i, f0, f1, w, n, H0 = b.y, m = GR.stain.HUES[0], v = GR.beat() % 3, x = x0 - ox, sway = M.sin(T * 2.2) * 1.2; function bar(c, a, z, y) { if (z > a) fill(g, c, d > 0 ? x + a : x - z, y, z - a, 0.5); }
      for (j = 0; j < H0; j += 0.5) {
        u = j / H0; n = (GR.h(j | 0, v, 3) - 0.5) * 1.6; f0 = u < 0.3 ? -4 - 8 * M.sqrt(u / 0.3) : -12 + 3 * M.sin((u - 0.3) * 4) + sway * u; f1 = u < 0.2 ? 3 + 9 * M.sqrt(u / 0.2) : u < 0.5 ? 12 - 8 * (u - 0.2) / 0.3 : 4 + 4 * (u - 0.5) + sway * u;
        if (u < 0.74) bar(m[0], f0 + n, f1 + n * 0.6, fy - H0 + j); else for (i = 0; i < 5; i++) { w = (f1 - f0) / 5; if (u > 0.78 + 0.22 * GR.h(i, 5, 9)) continue; bar(m[0], f0 + i * w + (u - 0.74) * 8 * (GR.h(i, 6, 9) - 0.3), f0 + (i + 1) * w - (u - 0.74) * 9, fy - H0 + j); }
        w = (u - 0.4) / 0.2; if (M.abs(w) < 1) { w = M.sqrt(1 - w * w) * 6.4; bar(m[0], 13 - w, 13 + w * 0.8, fy - H0 + j); if (M.abs(u - 0.42) < 0.09) bar(m[2], 14.5, 14.5 + w * 0.4, fy - H0 + j); }      // the hood, and nothing in it
        if (j > 3 && GR.h(j | 0, v, 8) > 0.5) bar(m[3], f0 + 2 + (j * 0.7 % 9), f0 + 4 + (j * 0.7 % 9), fy - H0 + j); if (j > 4 && GR.h(j | 0, v, 6) > 0.35) bar(m[4], f0 + 1, f0 + 2, fy - H0 + j);
      }
    });
    k.play(L, 'guard', 0.24, 0, 2); q.on(); q.at = function () { q.x = x0 + d * 4; q.y = -b.y - 1; q.a = -0.12; }; k.play(A, 'ph_slip', 0.3); b.y = 36; b.on = true; sfx('curtain', 0.7, 0.6); sfx('clank', 0.8, 0.5); o.yokeUpRT = 0; yield 0.22;
    A.trail = 0.5; X = L.x + d * 34; k.play(A, 'air', 0.3); A.airborne = true; k.hop(A, X, 74, 0.4); sfx('leap', 0.7, 0.6); st.top = 'p'; loose(1); near(1.05, (x0 + X) / 2); yield 0.4; off(A); A.flip = d > 0; k.play(A, 'crouchland', 0.16, 1, 2); k.puff(X, 0, false); yield 0.12;      // over your head. You watch the beam
    A.flip = d > 0; k.play(A, 'ph_tall', 0.4); sfx('hunt_silence', 1, 0.5); k.play(L, 'stalk'); k.go(L, L.x - d * 5, 0.3, k.eLin); yield 0.42; k.cut(L, 'thrust', 0.08); yield 0.08; b.k = 0; for (i = 0; i < 4; i++) { b.y = 36 - i * i * 2.4; q.y = -b.y; yield 0.022; } b.on = false; q.at = function () { q.x = x0; q.y = -5; q.a = -0.03; }; q.kick(0, 200); sfx('curtain', 1.3); boom(x0, 0.4, d); k.play(L, 'guard', 0.2, 0, 1); yield 0.16;
    A.flip = d > 0; k.play(A, 'ph_over', 0.16, 0, 0); k.go(A, L.x + d * 26, 0.08); st.top = 'r'; yield 0.1; sfx('lock', 0.8); k.hold(0.06); L.hurt = 0.1; yield 0.14; k.cut(A, 'ph_over', 0.12); k.go(L, A.x + d * 2, 0.12, k.eIn); k.play(L, 'launch', 0.16, 0, 1); k.lift(L, -44, 0.12, k.eOut); L.airborne = true; yield 0.12;      // by your own beam, from behind
    i = hit(c, d, K, d * (c.fatal ? 20 : 130), -40); near(1.05, A.x + d * 24); L.airborne = true; k.play(L, 'flung'); k.go(L, A.x + d * 46, 0.2, k.eLin); L.y = -44; k.lift(L, 0, 0.2, k.eIn); L.airborne = true; yield 0.2; k.play(L, 'slam', 0.05, 1, 1); thud(L, 0.9); if (i) { k.play(L, 'slam', 0.3, 2, 4); yield 0.4; }
    function* back() { yield 0.18; A.flip = d > 0; k.play(A, 'pe_two'); k.go(A, x0 - d * 2, 0.56, k.eIO); yield 0.3; A.flip = d < 0; k.play(A, 'ph_hoist', 0.3, 0, 1); q.at = null; if (up0 !== undefined) o.yokeUpRT = up0; sfx('charge', 0.5, 0.4); for (var i = 1; i <= 10; i++) { q.y = -5 - 32 * i / 10; q.x += (A.x - q.x) * 0.4; yield 0.026; } yield* shoulder(A, q, 0.16); }      // and he goes back under it
    if (i) { yield* back(); return; }
    yield* also(back, (function* () { k.play(L, 'slam', 0.24, 2, 4); yield 0.3; if (o.frees) { k.play(L, 'rise', 0.24); yield 0.22; yield* relief(L, d, 0.6); } else { yield 0.1; yield* pressed(L, d, 0.66); } })()); if (up0 !== undefined) o.yokeUpRT = up0;
  });

  // He bowls a stone past you, down the stair. You look after it. It has a chain on it.
  add('F', 'bowled', '', function* (c, A, L, d, K) {
    var q = rig('r', d), s = q.st[0], b = { on: false, x: 0, y: -7, r: 0, k: s ? s.k : 'S', tight: 0 }, i, u, x0 = A.x, X, x1, p, xl; near(1.2, x0 + d * 36); if (s) q.st.shift();
    function fist() { return A.clip === 'ph_reel' ? hand(A, -2, 20) : hand(A, 19, 9); }
    S.fx.back.push(function (g, ox, fy) { if (!b.on) return; var h = fist(); links(g, h[0] - ox, fy + h[1], b.x - ox, fy + b.y, 10 * (1 - b.tight)); stone(g, b.x - ox, fy + b.y, b.k, b.r); });
    k.play(L, 'guard', 0.24, 0, 2); q.at = neck(q); q.on(); k.play(A, 'ph_bowl', 0.24, 0, 0); b.on = true; p = hand(A, -14, 9); b.x = p[0]; b.y = M.min(-8, p[1]); sfx('clank', 0.7); yield 0.2; k.cut(A, 'ph_bowl', 0.06); yield 0.06;
    x1 = L.x + d * 46; p = x0 + d * 26; b.y = -7; sfx('stone', 0.7); X = L.x; near(1, x0 + d * 52); for (i = 1; i <= 24; i++) { u = i / 24; b.x = p + (x1 - p) * u; b.y = -7 - M.abs(M.sin(u * 13)) * 7 * (1 - u * 0.5); b.r += d * 0.42; b.tight = u * u; if (i % 6 === 2) { sfx('stone', 1 + i * 0.02, 0.5); k.kick(0, 2); H.stone(S, b.x, -1, 3, d); } if (i === 9) { k.play(L, 'guard', 0.1, 1, 2); L.hurt = 0.05; } if (i === 14) { L.flip = d < 0; k.play(L, 'stand', 0.3); } yield 0.024; }      // your guard is for a blow. This is only a stone, and it goes by
    b.tight = 1; sfx('lock', 0.6); k.spark(b.x, -6, 6, -PI / 2, 2, 130, 23, 21); sfx('silence', 1, 0.5); yield 0.34;
    k.cut(A, 'ph_reel', 0.1); xl = L.x; for (i = 1; i <= 7; i++) { u = i / 7; b.x = x1 + (xl + d * 6 - x1) * u * u; b.r -= d * 0.7; b.y = -7 - (i & 1) * 2; yield 0.02; }
    sfx('stone', 0.6); st.top = 'r'; L.flip = d > 0; i = hit(c, d, K, d * 150, -60); L.flip = d > 0; if (i) { k.play(L, 'slam', 0.3, 0, 4); b.on = false; yield 0.5; return; }
    k.play(L, 'ph_ride'); near(1.2, x0 + d * 34); L.airborne = true; xl = L.x; p = x0 + d * 46; for (i = 1; i <= 16; i++) { u = i / 16; b.x = xl + d * 4 + (p - xl) * u; b.y = -7 - M.abs(M.sin(u * 10)) * 4; b.r -= d * 0.4; L.x = L.px = b.x; L.y = b.y - 5; if (i % 4 === 1) { sfx('clank', 0.8 + u * 0.4, 0.6); sfx('stone', 1.1 + u * 0.3, 0.4); } yield 0.026; }      // up the stair, on it
    k.play(A, 'kick', 0.24, 1, 2); sfx('lock', 0.7); b.on = false; if (s) { q.st.unshift(s); var e = q.end(s.u); s.x = s.px = b.x; s.y = s.py = -8; } k.shake(2);      // his foot stops it. Not you
    k.play(L, o.frees ? 'flip' : 'ph_yank', 0.3, 0, o.frees ? 5 : 0); k.hop(L, L.x + d * (o.frees ? 14 : -4), o.frees ? 20 : 9, o.frees ? 0.3 : 0.16, 0); L.airborne = true; yield o.frees ? 0.31 : 0.17; off(L);
    if (o.frees) { near(1.4, x0 + d * 30); yield* also(settle, relief(L, d, 0.7)); } else { k.play(L, 'ph_yank', 0.2, 1, 2); thud(L, 0.6); yield 0.24; yield* also(settle, (function* () { k.go(L, L.x + d * 10, 0.3, k.eJerk); yield 0.2; yield* pressed(L, d, 0.6); })()); }
    function* settle() { yield 0.16; k.play(A, 'idle', 0.24); yield 0.3; q.off(); sfx('clank', 0.6, 0.4); }
  });

  // His knees go. He lies there under it. You let your guard down and hold out a hand.
  add('F', 'helpinghand', 'h', function* (c, A, L, d, K) {
    var q = rig('r', d), dy = 23, dx = 1, i, u, x0 = A.x, X, sw = null; near(1.2, x0 + d * 34);
    S.fx.back.push(function (g, ox, fy) { if (!sw) return; for (var j = 0; j < 19; j++) { var x = sw + d * j - ox, y = fy - 1.5 + pen().level(d * (j - 9)); fill(g, INK, x - 1, y - 1, 3, 3.5); fill(g, j < 5 ? INK : BONE[5], x, y, 1.5, 1); } });
    k.play(L, 'guard', 0.24, 0, 2); q.on(); q.at = function () { var p = hand(A, dx, dy); q.x = p[0]; q.y = p[1]; };
    k.play(A, 'ph_break', 0.8); sfx('step', 0.5); for (i = 1; i <= 14; i++) { u = i / 14; dy = 23 - 12.5 * u * u; dx = 1 + 6 * u; q.a = -0.16 * u; if (i === 4) sfx('step', 0.4, 0.8); if (i === 9) { boom(x0 + d * 22, 0.5, d); } yield 0.033; } sfx('hunt_breath', 0.7, 0.7); near(1.3, x0 + d * 32); yield 0.22;
    X = x0 + d * 62; k.play(L, 'stand', 0.2); yield 0.16; k.play(L, 'walk'); k.go(L, X, 0.3, k.eLin); yield 0.28; k.play(L, 'ph_bare', 0.3, 0, 0); yield 0.17; sw = X + d * 2; sfx('clank', 1.5, 0.35); k.play(L, 'ph_bare', 0.16, 1, 1); yield 0.13; k.play(L, 'ph_bare', 0.6, 2, 2); sfx('silence', 1, 0.6); yield 0.5;      // it is quite still
    A.t = 0; k.play(A, 'ph_ram', 0.1, 0, 0); sfx('clank', 1.2, 0.5); st.top = 'r'; yield 0.09; k.cut(A, 'ph_ram', 0.07); k.go(A, x0 + d * 19, 0.09, k.eOut); sfx('whoosh_s', 0.6); for (i = 1; i <= 4; i++) { u = i / 4; q.a = -0.16 + 1.1 * u; dy = 10.5 + 16 * u; dx = 7 + 2 * u; yield 0.018; }
    loose(1); cam.fast = 9; k.play(A, 'ph_ram', 0.3, 2, 3); q.a = 1.2; dy = 33; k.line(X, -10, X, -120, 4, 0.18, 23, 23); L.trail = 0; i = hit(c, d, K, d * 60, -200); sfx('shove', 0.6); k.play(L, 'launch', 0.3); L.airborne = true; k.lift(L, -58, 0.34, k.eOut); k.go(L, X + d * 18, 0.8, k.eLin); yield 0.3; k.play(L, 'undone', 0.3, 0, 1); yield 0.08;      // the end of the beam, under your ribs
    if (i) { k.play(L, 'fall', 0.4); k.lift(L, 0, 0.42, k.eIO); yield 0.42; k.play(L, 'slam', 0.3, 1, 4); thud(L, 1); yield 0.3; yield* shoulder(A, q); return; }
    function* back() { for (var i = 1; i <= 10; i++) { q.a = 1.2 * (1 - i / 10); dy = 33 - i; dx = 9 - 0.8 * i; yield 0.03; } yield* shoulder(A, q, 0.2); k.play(A, 'ph_break', 0.3, 0, 0); sfx('step', 0.45, 0.8); yield 0.3; k.play(A, 'idle', 0.24); }
    yield* also(back, (function* () { if (o.frees) { k.play(L, 'flip', 0.34, 2, 5); k.lift(L, 0, 0.36, k.eIn); yield 0.36; sw = null; thud(L, 0.4); k.play(L, 'crouchland', 0.2, 1, 2); yield 0.18; yield* relief(L, d, 0.66); } else { k.play(L, 'fall', 0.3); k.lift(L, -30, 0.15, k.eIn); yield 0.15; k.lift(L, 0, 0.13, k.eLin); yield 0.13; sw = null; k.play(L, 'ph_yank', 0.4, 1, 2); thud(L, 1); boom(L.x, 0.5, d); yield 0.34; yield* pressed(L, d, 0.66); } })());
  });

  // ================================================================ coming up
  // Black. Something is dragged. He comes up the stair from below, past you, and does not look. What he dragged behind him he leaves on your step: it is yours.
  function* enter(s) {
    lend(s); var P = s.P, V = s.V, tick = st.tick, b0 = st.behind, f0 = st.front, xp = s.mid - 33, xv = s.mid + 33, q = rig('p', 1), li = s.mid - 128, i, n, u, rope = true, TW = 24;
    st.tick = function (dt) { if (tick) tick(dt); dt *= R.Engine.timeScale; T += dt; P.drift = V.drift = 0; for (var i = 0; i < RG.length; i++) RG[i].step(dt); };
    st.behind = function (g, ox, fy, h) { if (b0) b0(g, ox, fy, h); draw(0)(g, ox, fy); if (rope) { var p = hand(V, -9, 14), e = q.end(1); links(g, p[0] - ox, fy + p[1], e[0] - ox, fy + e[1], 4); } };
    st.front = function (g, ox, fy, h) { draw(1)(g, ox, fy); if (f0) f0(g, ox, fy, h); };
    // the light climbs with him: at each of his footfalls one more whole step is there
    function light(n) { li += n; o.lit = li; sfx('tick_low', 0.7 + (li - s.mid) * 0.002, 0.35); }
    try {
      o.lit = li; P.free = V.free = true; put(P, xp); P.flip = true; k.play(P, 'stand'); put(V, xp - 120); V.flip = false; st.top = 'p'; k.play(V, 'ph_haul'); q.back = true; q.at = function () { q.x = V.x - 46; q.y = -4; q.a = 0.02; }; q.on(); jump(1.05, xp - 6);
      yield 0.3; sfx('stone', 0.5, 0.5); sfx('clank', 0.5, 0.3); yield 0.5; sfx('step', 0.4, 0.8); light(TW); yield 0.3;
      for (n = 0; n < 8; n++) {                                                  // a step, and what is behind him; and one more step of the stair is there
        k.go(V, V.x + 19, 0.34, k.eIO); sfx('step', 0.45 + (n & 1) * 0.06, 0.9); if (n < 5) k.shake(0.8 + n * 0.2); light(TW); V.deep = true; k.lift(V, V.x > xp - 62 ? -11 : 0, 0.3, k.eIO); if (n === 4) { k.play(P, 'guard', 0.3, 0, 0); near(1.12, xp + 6); } yield 0.18; sfx('stone', 0.5 + (n & 1) * 0.08, 0.6); sfx('clank', 0.55, 0.35); H.stone(s, q.x, -1, 2, -1); if (n === 6) { P.flip = false; k.play(P, 'stand'); } yield 0.2;      // he is as near as that, and it is only his back
      }
      rope = false; q.at = null; sfx('clank', 0.9, 0.8); boom(q.x + 20, 0.3, -1); near(1.12, s.mid); k.lift(V, 0, 0.5, k.eIO); for (n = 0; n < 3; n++) { light(34); k.go(V, V.x + (xv + 4 - V.x) / (3 - n), 0.3, k.eIO); sfx('step', 0.5 + (n & 1) * 0.05, 0.8); if (n === 0) { k.play(P, 'dash', 0.1); P.flip = q.x < P.x; k.go(P, q.x + (q.x < P.x ? 14 : -14), 0.4, k.eIO); } if (n === 1) k.play(P, 'ph_don', 0.5, 0, 0); yield 0.31; }
      V.flip = true; k.play(V, 'idle', 0.3); sfx('silence', 1, 0.6); for (i = 0; i < 4; i++) { light(38); yield 0.07; } o.lit = 999; yield 0.1;      // now he looks
      k.play(P, 'ph_don', 0.7, 0, 2); P.flip = false; q.back = false; n = q.x; k.go(P, xp, 0.5, k.eIO); for (i = 1; i <= 18; i++) { u = i / 18; u = u * u * (3 - 2 * u); q.x += (P.x - q.x) * 0.2; q.y = -4 - 27 * u; if (i % 6 === 2) sfx('clank', 0.6 + u * 0.4, 0.6); yield 0.036; }      // three stones. They come up one after the other
      k.play(P, 'ph_don', 0.3, 3, 3); q.y = -20; q.kick(0, 200); sfx('land', 0.5); sfx('hunt_step', 0.7, 0.8); k.shake(4); k.kick(0, 6); k.puff(P.x - 8, -60, true); k.puff(P.x + 8, 60, true); yield 0.44;
      q.off(); k.play(P, 'rise', 0.5, 1, 3); sfx('clank', 0.6, 0.5); loose(1); yield 0.36; k.play(P, 'idle', 0.2); sfx('clang', 0.6, 0.5); sfx('big_bell', 0.5, 0.4); yield 0.5;
    } finally {
      o.yokeHide = null; o.lit = 999; V.deep = false; RG = []; st.tick = tick; st.behind = b0 || null; st.front = f0 || null; P.free = V.free = false; put(P, xp); put(V, xv); P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6;
    }
  }

  // ================================================================ how you lose
  // the whole stair, from below and far away: treads from edge to edge, eleven rows deep down here, two up there, and then nothing
  var FAR = {}, TR = [];
  function stairs(v, HH) {
    var K = GR.kit, k = v + ':' + HH, y0 = HH * 0.97, s = 13, i; if (FAR[k]) return FAR[k]; TR = []; s = 21; for (; y0 > HH * 0.1; ) { TR.push(y0); y0 -= s; s = M.max(2.6, s * 0.945); } TR.push(y0);
    return (FAR[k] = K.sheet(180, HH, function (x, y) {
      var a = y + (x - 90) * 0.16 + 2.4 * (K.big(x, y * 0.3, 30) - 0.5), i = 0, u, q, n = K.st((x + v * 31) & 127, y * 2 + v * 17), f = K.fl(x + v * 17, y), e; while (i < TR.length && TR[i] > a) i++; if (!i || i >= TR.length) return 0;
      q = i / TR.length; u = (TR[i - 1] - a) / (TR[i - 1] - TR[i]); e = q * 1.25 + M.abs(x - 78) / 90 * 0.35 + (K.big(x, i * 9, 22) - 0.5) * 0.3; if (u < 0.36) return n > 0.82 && q < 0.5 ? 1 : 0; if (e > 1.12) return n > 0.8 ? 1 : 0;
      return e > 0.7 && n < e * 0.5 ? (e > 0.8 ? 1 : 3) : e > 0.95 ? 2 : e > 0.75 ? 3 : e > 0.52 ? 4 : n < 0.05 ? 4 : f > 0.75 || u < 0.5 ? 6 : 5;
    }));
  }
  function stepY(i, x) { i = M.min(TR.length - 1, i | 0); return M.round(TR[i] + (TR[i - 1] - TR[i]) * 0.3 - (x - 90) * 0.16); }      // on the edge of tread i
  function* lost(s) {
    lend(s); var P = s.P, V = s.V, tick = st.tick, b0 = st.behind, f0 = st.front, end = o.end, N = R.Scenes.nfight, me = {}, q, i, u, x, n, far = null;
    if (end === 'penance') for (i = 0; i < 3; i++) stairs(i, R.Engine.H);
    // from very far: the stair is the whole picture, and somebody on it
    function speck(g, x, y, z, tall, step) {
      var w = [], i; function b(c, a, t, ww, hh) { w.push([c, M.round(x + a * z), M.round(y - t * z), M.max(1, M.round(ww * z)), M.max(1, M.round(hh * z))]); }
      if (tall) { b(INK, -3, 8, 2, 8); b(INK, step ? 2 : 0, 8, 2, 8); b(INK, -3, 17, 6, 10); b(INK, -2, 22, 5, 5); b(Q.cloth[3], 2, 16, 6, 2); }
      else { b(INK, -5, 5, 3, 5); b(INK, step ? 4 : 2, 5, 3, 5); b(INK, -5, 13, 10, 9); b(Q.wood[3], -4, 12, 7, 6); b(Q.wood[4], 0, 17, 7, 7); b(INK, 4, 15, 3, 4); b(INK, -15, 21, 30, 2.4); b(INK, -13, 25, 26, 2.4); [-14, 13].forEach(function (a) { b(INK, a, 19, 1, 5); b(INK, a - 2, 15, 5, 5); }); }
      for (i = 0; i < w.length; i++) fill(g, BONE[5], w[i][1] - 2, w[i][2] - 2, w[i][3] + 4, w[i][4] + (w[i][2] + w[i][4] > y - 3 ? 1 : 4)); for (i = 0; i < w.length; i++) fill(g, w[i][0], w[i][1], w[i][2], w[i][3], w[i][4]);
    }
    function afar(g) { var z = far; g.drawImage(stairs(GR.beat() % 3, R.Engine.H).get(0), 0, 0); if (z.h > 0) speck(g, z.hx, z.hy, 1.35 * z.h, true, z.n & 1); speck(g, z.x, z.y, 1.35, false, z.s); }
    st.lostBy = me; st.tick = function (dt) { if (st.lostBy !== me) { st.tick = tick; return; } if (tick) tick(dt); dt *= R.Engine.timeScale; T += dt; P.drift = V.drift = 0; for (var i = 0; i < RG.length; i++) RG[i].step(dt); };
    function gone() { return R.Scenes.nfight && R.Scenes.nfight.stage !== s || st.lostBy !== me; }      // another fight has begun on this stage
    st.behind = function (g, ox, fy, h) { if (gone()) { st.behind = b0 || null; return; } if (b0) b0(g, ox, fy, h); draw(0)(g, ox, fy); };
    st.front = function (g, ox, fy, h) { if (gone()) { st.front = f0 || null; return; } draw(1)(g, ox, fy); if (f0) f0(g, ox, fy, h); if (far) afar(g); };
    if (R.Art.hit7) R.Art.hit7.clear(); if (N) { N.hud = false; N.line = null; } P.free = V.free = true; k.ts(1); off(P); off(V); P.hidden = V.hidden = false; P.flip = false; V.flip = true;
    if (end === 'penance') {
      // You gave him the third. He stands up. He is not cruel: he lays his beam on yours. Then he goes, and does not turn round
      x = M.max(V.x, 92); if (P.x > x - 44) { near(1.2, x - 18); P.flip = P.x > x - 52; k.play(P, 'dash', 0.12); k.hop(P, x - 52, 24, 0.5); if (V.x < x) { k.play(V, 'stagger', 0.4); k.go(V, x, 0.4, k.eOut); } yield 0.52; put(P, x - 52); P.flip = false; k.play(P, 'crouchland', 0.2, 1, 2); sfx('land', 0.8, 0.6); yield 0.22; }      // you are above him: down past him first
      o.yokeUpRT = 0; o.yokeR = { S: false, G: false, F: false }; q = rig('r', -1); q.st = []; x = V.x; q.x = x - 6; q.y = -34; q.on(); near(1.45, x - 16); k.play(V, 'ph_break', 0.3, 1, 1); k.play(P, 'ph_load'); st.top = 'r'; for (i = 1; i <= 7; i++) { q.y = -34 + 30 * i * i / 49; yield 0.03; } boom(x, 0.5, -1); sfx('clank', 0.5, 0.8); k.shake(3); yield 0.2; sfx('silence', 1, 1); yield 0.4;
      k.play(V, 'ph_tall', 2.4, 0, 1); near(1.15, x - 20); cam.fast = 2; sfx('hunt_breath', 0.6, 0.6); sfx('bell_far', 0.5, 0.5); for (i = 1; i <= 15; i++) { o.tallR = 0.7 * i / 15; yield 0.1; }                            // for the first time
      V.flip = true; k.play(V, 'ph_hoist', 0.5, 0, 1); yield 0.2; sfx('clank', 1.2, 0.5); for (i = 1; i <= 9; i++) { u = i / 9; q.x += (V.x - 4 - q.x) * 0.3; q.y = -4 - 46 * u; yield 0.03; } q.at = function () { var p = hand(V, 12, 29); q.x = p[0]; q.y = p[1]; };      // it weighs nothing now
      k.play(V, 'walk'); n = P.x + 30; k.go(V, n, M.abs(V.x - n) / 50, k.eLin); near(1.4, P.x + 12); cam.fast = 4; yield M.abs(V.x - n) / 50; k.play(V, 'ph_give', 0.8, 0, 2); q.at = null; for (i = 1; i <= 16; i++) { u = i / 16; q.x += (P.x + 2 - q.x) * 0.22; q.y = -47 + 20 * u * u; yield 0.03; }
      sfx('hunt_step', 0.6); sfx('clank', 0.5, 0.9); sfx('stone', 0.5, 0.6); k.shake(4); k.kick(0, 6); q.at = function () { q.x = P.x + 4; q.y = -23 - (P.clip === 'ph_climb' ? 1 : 0); }; k.play(P, 'ph_press', 0.9, 0, 2); q.at = function () { q.x = P.x + 4; q.y = P.clip === 'ph_press' && P.t < 420 ? -18 : -24; }; yield 0.8; k.play(P, 'ph_load'); yield 0.5;
      st.top = 'p'; V.flip = false; k.play(V, 'walk'); k.go(V, V.x + 20, 0.4, k.eIn); yield 0.4; k.play(V, 'pe_two'); near(1, P.x + 44); cam.fast = 2; for (n = 0; n < 4; n++) { k.hop(V, V.x + 21 + n * 2, 9, 0.24, 0); sfx('step', 1.1 + n * 0.05, 0.8 - n * 0.09); yield 0.25; if (V.clip !== 'pe_two') k.play(V, 'pe_two'); }      // two steps at a time, into the black
      // and from far away: that was one stair. He is up there already. You take one step. And one
      x = R.Engine.H; far = { x: 66, y: stepY(7, 66), hx: 96, n: 11, h: 1, s: 0 }; far.hy = stepY(far.n, 96); V.hidden = true; k.play(P, 'ph_load'); sfx('bell_far', 0.4, 0.8); sfx('gust', 0.5, 0.4); yield 0.45;
      for (n = 0; n < 14; n++) { far.n += n < 9 ? 1 : 2; far.hx += 1.6; far.hy = stepY(far.n, far.hx); far.h = M.max(0.2, 1 - (far.n - 11) * 0.045); if (far.n > TR.length * 0.86) far.h = 0; sfx('step', 1.4 + n * 0.03, 0.4 - n * 0.026); if (n === 4 || n === 8 || n === 12) { far.s ^= 1; far.x += 2; far.y = stepY(7 + (n >> 2), far.x); sfx('step', 0.5, 0.7); sfx('clank', 0.5, 0.5); sfx('stone', 0.6, 0.35); } yield 0.16; } yield 0.7;
    } else {
      var see = function (z, x) { if (P.x < 36) z = M.min(z, 1.2); near(z, M.max(x, 180 - 170 / z)); };      // down there the painted stair ends: do not show it
      // Down under your own stones. He comes, and sits down on the step beside you, and waits
      if (P.clip !== 'slam' && P.clip !== 'ph_yank') { k.play(P, 'ph_press', 0.3, 0, 0); yield 0.2; } P.flip = false; k.play(P, 'ph_crush'); st.top = 'r'; see(1.3, P.x + 16); sfx('land', 0.5); sfx('stone', 0.5, 0.8); sfx('clank', 0.5); k.shake(4); k.kick(0, 5); yield 0.5; sfx('silence', 1, 0.7); yield 0.4;
      pen().tuck(5); x = P.x + 47; if (V.x > x + 62) V.x = V.px = x + 62; u = M.max(0.7, M.abs(V.x - x) / 28); V.flip = x < V.x; k.play(V, 'ph_haul'); k.go(V, x, u, k.eLin); for (i = 0; i < M.round(u / 0.44); i++) { sfx('step', 0.5 + (i & 1) * 0.05, 0.7); sfx('clank', 0.5, 0.3); yield 0.44; } yield 0.1; V.flip = true; k.halt(V);
      see(1.55, P.x + 22); cam.fast = 1.6; k.play(V, 'ph_sit', 0.4, 0, 1); yield 0.3; boom(V.x, 0.4, -1); yield 0.16; k.play(V, 'ph_beside'); yield 0.8; sfx('hunt_breath', 0.6, 0.4); yield 0.5;      // he looks up the stair, and at you, and up
      k.play(P, 'ph_press', 1.6, 1, 2); sfx('clank', 0.7, 0.5); yield 0.8; sfx('stone', 0.6, 0.6); k.play(P, 'ph_crush'); k.shake(2); k.puff(P.x, -20, true); yield 0.5; see(1, P.x + 26); cam.fast = 1.2; yield 1.2;      // you try. He waits
    }
  }
  F.on(ID, { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
