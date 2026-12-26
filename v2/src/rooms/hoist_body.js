// SHOW ME MY RIVAL 2.0 - his body in the Hoist ('hoist'): nothing but limbs. A small trunk, arms and legs a third too long, an iron hook in each hand, a coil of rope over one shoulder; pale leather on elbows and knees. His outline is an X in the air.
// At rest he stands with one foot on his plank and hangs by one hook from its bar, folded up (the hand finds the bar by itself, wherever the deck is: clips idle and ho_sidle).
// All clips of 'rival' work here; where a clip says nothing about the second hand, that hand goes the other way than the first, so blows open him into an X.
// THE TWO HOOKS: the near one is the sword of a clip (a, s, l: l 0 = not in his hand). The far one: u: [angle, 1 = gone]; angle left out = in line with his forearm. Angles: 0 ahead, 90 up, -90 down; the hook curls to the right of its angle (up: ahead, ahead: down).
// Clips of his own, all quiet (no blow in them), feet at 0 0 unless said (hanging, his feet reach 10 lower). Heights are world units above his feet: V.y = (what you want to hold) + that height
//   ho_hang   loop, hangs from ONE hook, one knee up, the other arm loose. The hook is HOLD = 74 over his feet: V.y = B.rope(S, side).bar + 74 hangs him on the bar, .knot + 74 on the knot
//   ho_hang2  the same, he looks down and lifts the free hook to strike                 ho_fold   loop, folded up on both hooks like a parcel, knees over his elbows (74)
//   ho_climb  loop, hook over hand, quick (74)         ho_scissor  hanging by his knees round the rope, both hooks open wide and shut on it (0.5 s, shut at 0.26 s)
//   ho_head   loop, head first down a rope, legs round it: his mask is 24, his feet 74 over his 0         ho_turn   from ho_head over to standing, 0.5 s
//   ho_x      loop, spread out in the air, all four            ho_perch  loop, squats on a bar or on the wheel, knees by his ears         ho_wheel  loop, treads a wheel under his feet
//   ho_cross  both hooks crossed before him, a blade is held in them (loop)      ho_tie    pulls a rope tight with both hands, twice (0.8 s)      ho_haul  loop, hand over hand, hauls a rope down
//   ho_throw  throws a rope's end (0.5 s, it leaves the hand at 0.2 s)           ho_edge   loop, HIS KNEELING: hangs from the edge of a plank by one hook, the hook is EDGE = 70 over his feet: V.y = B.top(S, 'p') + 70. Looks up
//   ho_edge2  the same, the free hand comes up open                             ho_sit    loop, sits on the edge, legs hang down (his seat is at 0)          ho_tap    his hook taps on something at the height of his head, twice (0.6 s)
// R.Fort.hoistHook(g, x, y, deg, size, hue)   one hook by itself, on the screen: x y its grip, deg as above, size 1 = as in his hand (for close pictures 2 to 6)
(function (R) {
  'use strict';
  var G = R.Rig7; if (!G || !G.visage || !R.Fort) return;
  var C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, ST = P7.steel, BO = P7.bone, CL = P7.cloth, V7 = G.POSE.rival, U7 = G.POSE.player, SX = 1.42, SY = 1.58, OVER = {};
  var HOOK = 17;

  // ------------------------------------------------------------------ the shared clips, opened into an X
  (function () {
    var k, own = { idle: 1, walk: 1 }; function wide(p) { var q = {}, i, n = p.n, a = p.a; for (i in p) q[i] = p[i]; if (!n || !a) return q; if (!p.o) { q.o = [n[0] - (a[0] - n[0]) * 0.95, M.max(4, M.min(n[1] + 15, n[1] + (n[1] - a[1]) * 0.8 - 2))]; q.oe = q.o[1] > n[1] ? 1 : -1; } if (p.f && p.g && p.f[1] < 3 && p.g[1] < 3 && !p.k) { q.f = [p.f[0] * 1.3, p.f[1]]; q.g = [p.g[0] * 1.3, p.g[1]]; } return q; }
    for (k in V7) if (!own[k] && V7[k] && V7[k][0] && V7[k][0].h && V7[k].length < 9) OVER[k] = V7[k].map(wide);
  })();
  var F1 = { f: [7.4, 0], g: [-8, 5.4] };
  function P(q, b) { var p = {}, k; for (k in (b || F1)) p[k] = (b || F1)[k]; for (k in q) p[k] = q[k]; return p; }
  OVER.idle = [
    P({ h: [-3, 11.6], n: [1.6, 21.4], b: -1.4, a: [14.6, 12.6], s: -58, o: [2, 37], oe: 1, u: [90], r: 4 }), P({ h: [-3, 11.2], n: [1.8, 20.8], b: -1.6, a: [15, 11.8], s: -62, o: [2, 37], oe: 1, u: [90], r: 2 }),
    P({ h: [-3.2, 11], n: [1.6, 20.6], b: -1.7, a: [15.4, 12], s: -66, o: [2, 37], oe: 1, u: [90], r: 0, g: [-8.6, 6.4] }), P({ h: [-3, 11.4], n: [1.6, 21.2], b: -1.5, a: [14.8, 12.8], s: -60, o: [2, 37], oe: 1, u: [90], r: 3 })];
  OVER.stand = OVER.idle;
  OVER.tell_S = [      // both hooks go up and back, he opens like a pair of shears
    { h: [-1, 13], n: [1, 23.6], a: [10, 29], s: 70, o: [-7, 30], oe: 1, u: [110], f: [8, 0], g: [-8, 0] }, { h: [-2, 13.4], n: [-1.6, 24.4], b: 1, a: [8, 38], s: 96, o: [-13, 36], oe: 1, u: [128], f: [10, 0], g: [-9, 0] },
    { h: [-3, 12.6], n: [-4, 23.6], b: 1.6, a: [6, 40], s: 108, o: [-19, 35], oe: 1, u: [142], f: [12, 0], g: [-10, 0], r: 8, gl: 0.3 }, { h: [-2.8, 12.9], n: [-3.6, 24], b: 1.5, a: [6.4, 40.4], s: 106, o: [-18.4, 35.6], oe: 1, u: [140], f: [12, 0], g: [-10, 0], r: 8, gl: 1 }, { h: [-2.9, 12.7], n: [-3.8, 23.8], b: 1.5, a: [6.2, 40.2], s: 107, o: [-18.8, 35.2], oe: 1, u: [141], f: [12, 0], g: [-10, 0], r: 8, gl: 0.35 }];
  OVER.tell_G = [      // the hooks cross before the mask
    { h: [0, 12.6], n: [1.6, 23], a: [13, 20], s: 50, o: [12, 24], u: [100], of: 1, f: [8, 0], g: [-8, 0] }, { h: [-1, 9.6], n: [0.6, 19.6], b: -1, a: [14, 20], s: 62, o: [12.6, 23], u: [116], of: 1, f: [12, 0], g: [-12, 0] },
    { h: [-1.6, 8.4], n: [0, 18.4], b: -1.4, a: [14.6, 19.6], s: 60, o: [12.6, 23], u: [120], of: 1, f: [14, 0], g: [-14, 0], gl: 0.3 }, { h: [-1.6, 8.8], n: [0, 18.8], b: -1.4, a: [14.6, 20], s: 60, o: [12.6, 23.4], u: [120], of: 1, f: [14, 0], g: [-14, 0], gl: 1 }, { h: [-1.6, 8.6], n: [0, 18.6], b: -1.4, a: [14.6, 19.8], s: 60, o: [12.6, 23.2], u: [120], of: 1, f: [14, 0], g: [-14, 0], gl: 0.35 }];
  OVER.tell_F = [      // almost flat on the wood, all knees and elbows
    { h: [-1, 12], n: [2, 21.6], a: [-4, 14], s: 210, o: [12, 12], u: [-40], f: [8, 0], g: [-8, 0] }, { h: [-3, 8], n: [4, 15], b: -2, a: [-12, 16], s: 190, o: [17, 6], u: [-20], f: [12, 0], g: [-14, 0] },
    { h: [-5, 6.4], n: [5, 11.6], b: -2.6, a: [-15, 21], s: 158, o: [20, 3], u: [-8], f: [14, 0], g: [-18, 0], r: 6, gl: 0.3 }, { h: [-5, 6.8], n: [4.8, 12.2], b: -2.6, a: [-14.6, 21.6], s: 160, o: [20, 3], u: [-8], f: [14, 0], g: [-18, 0], r: 6, gl: 1 }, { h: [-5, 6.6], n: [4.9, 11.9], b: -2.6, a: [-14.8, 21.3], s: 159, o: [20, 3], u: [-8], f: [14, 0], g: [-18, 0], r: 6, gl: 0.35 }];
  OVER.strike = [      // the shears shut: one hook from above, one from below
    { h: [-3, 13.4], n: [-4.6, 24.6], b: 1.8, a: [4, 41], s: 112, o: [-19, 30], oe: 1, u: [160], f: [10, 0], g: [-10, 0] }, { h: [0, 13.6], n: [0, 24.6], a: [12, 41], s: 84, o: [-16, 17], u: [206], f: [13, 2], g: [-11, 0] },
    { h: [3, 12.4], n: [5, 22.6], b: -1, a: [22, 33], s: 34, o: [2, 7], u: [-60], f: [15, 0], g: [-12, 0.6] }, { h: [4, 10.6], n: [8, 20], b: -1.8, a: [25, 20], s: -14, o: [24, 13], of: 1, u: [28], f: [15, 0], g: [-14, 0.6] }, { h: [4, 10.6], n: [8, 19.4], b: -1.6, a: [18, 9], s: -48, o: [20, 24], of: 1, u: [66], f: [15, 0], g: [-14, 0] }];
  OVER.thrust = [
    { h: [-5, 11.6], n: [-4, 22], a: [-14, 25], s: 10, o: [10, 27], of: 1, u: [20], f: [6, 0], g: [-13, 0] }, { h: [2, 8.6], n: [7, 17.4], b: -1, a: [27, 18], s: 0, o: [-14, 24], oe: 1, u: [170], f: [16, 0], g: [-18, 0.4] },
    { h: [2, 8.6], n: [7, 17.2], b: -1, a: [26.4, 17.6], s: -2, o: [-13, 23], oe: 1, u: [172], f: [16, 0], g: [-18, 0.4] }, { h: [0, 11.6], n: [3, 21.4], a: [15, 16], s: -30, o: [-6, 17], u: [230], f: [10, 0], g: [-10, 0] }];
  OVER.guard = [
    { h: [-1, 13.4], n: [-0.4, 24.2], a: [12, 22], s: 50, o: [11, 26], of: 1, u: [100], f: [7, 0], g: [-8, 0] }, { h: [-2, 11.4], n: [-1.8, 21.8], a: [14, 25], s: 62, o: [13, 28], of: 1, u: [118], f: [9, 0], g: [-12, 0], r: 4 },
    { h: [-0.6, 10.8], n: [0.8, 21], a: [17, 25], s: 58, o: [15.4, 28.6], of: 1, u: [122], f: [10, 0], g: [-14, 0], r: 4 }, { h: [-1, 13], n: [0, 23.6], a: [12, 21], s: 40, o: [9, 24], of: 1, u: [90], f: [7, 0], g: [-8, 0] }];
  OVER.parry = [{ h: [-3, 12], n: [-5, 22.6], b: 1.4, a: [12, 34], s: 30, o: [10, 30], of: 1, u: [66], f: [8, 0], g: [-12, 0], r: 10 }, { h: [-4, 12], n: [-7, 22.6], b: 1.6, a: [6, 40], s: 80, o: [12, 24], of: 1, u: [20], f: [8, 0], g: [-13, 0], r: 12 }, { h: [-1, 13], n: [-1, 23.8], a: [12, 24], s: 30, o: [-6, 20], u: [240], f: [7, 0], g: [-8, 0] }];
  OVER.air = [{ h: [-1, 20], n: [3, 29.6], b: -1, a: [18, 38], s: 40, o: [-17, 36], oe: 1, u: [140], f: [13, 9], g: [-15, 10], k: [1, -1] }, { h: [-1, 20.6], n: [3, 30.2], b: -1, a: [18.6, 39], s: 44, o: [-17.6, 37], oe: 1, u: [138], f: [14, 10], g: [-15.6, 11], k: [1, -1] }];
  OVER.leap = [{ h: [-3, 7], n: [3, 15], b: -2, a: [14, 5], s: -40, o: [-12, 8], u: [220], f: [9, 0], g: [-10, 0] }, { h: [2, 18.6], n: [5, 29], a: [10, 42], s: 84, o: [-7, 24], u: [230], f: [3, 4], g: [-9, 0] }, OVER.air[0]];
  OVER.fall = [{ h: [-4, 25], n: [3, 31], b: -2, a: [19, 20], s: -40, o: [10, 42], oe: 1, u: [50], f: [-11, 13], g: [-19, 22], r: -10 }, { h: [-4, 25], n: [3, 31], b: -2, a: [19.4, 19], s: -44, o: [11, 42.6], oe: 1, u: [48], f: [-12, 14], g: [-20, 23], r: -10 }];
  OVER.land = [{ h: [-5, 5.4], n: [4, 11], b: -2, a: [19, 4], s: -10, o: [-15, 24], oe: 1, u: [130], f: [13, 0], g: [-16, 0], r: 4 }, { h: [-5, 6.4], n: [3, 13], b: -2, a: [18, 7], s: -16, o: [-14, 22], oe: 1, u: [140], f: [13, 0], g: [-16, 0], r: 4 }, { h: [-2, 11], n: [2, 21], a: [14, 14], s: -50, o: [-6, 16], u: [240], f: [8, 0], g: [-9, 0] }];
  OVER.launch = [
    { h: [-6, 15], n: [0, 22], b: 1, a: [16, 26], s: 10, o: [12, 14], u: [-20], f: [12, 5], g: [6, 1], r: 10 }, { h: [-7, 17.4], n: [-5, 26], b: 2, a: [14, 33], s: 40, o: [15, 19], u: [0], f: [14, 13], g: [10, 5], r: 20 },
    { h: [-5, 18.6], n: [-10, 26], b: 2, a: [6, 40], s: 70, o: [11, 24], u: [30], f: [18, 20], g: [14, 10], r: 26 }, { h: [-3, 17], n: [-13, 19], b: 1, a: [-10, 36], s: 100, o: [-24, 26], u: [150], f: [18, 24], g: [18, 13], r: 46 }, { h: [-1, 13], n: [-11, 11], a: [-22, 22], s: 150, o: [-27, 8], u: [190], f: [18, 21], g: [18, 10], r: 70 }];
  OVER.kneel = [{ h: [-4, 7], n: [2, 16], b: -2, a: [16, 4], s: -60, o: [2, 5], u: [-80], f: [8, 0], g: [-13, 0], r: -16 }, { h: [-4, 7.2], n: [2.4, 16.6], b: -2, a: [16, 4], s: -60, o: [2, 5], u: [-80], f: [8, 0], g: [-13, 0], r: -12 }];

  // ------------------------------------------------------------------ the clips of his own
  function clip(n, dur, o, his) { o.quiet = true; G.clip(n, dur, o); V7[n] = OVER[n] = his; if (!U7[n]) U7[n] = U7.idle || U7.stand.slice(0, 1); }
  var L = { loop: true, fast: 0.1 }; function loop(f) { return { loop: true, fast: f || 0.1 }; }
  clip('ho_sidle', [260, 260], loop(0.12), [P({ h: [-3, 12.4], n: [1.6, 22.4], b: -1.2, a: [14, 13], s: -58, o: [2, 37], oe: 1, u: [90], f: [9, 0], g: [-4, 3.6] }), P({ h: [-3, 12], n: [1.6, 22], b: -1.4, a: [14.6, 12.4], s: -62, o: [2, 37], oe: 1, u: [90], f: [2, 3.6], g: [-9, 0] })]);
  var HG = { h: [-2.6, 13], n: [-1.4, 24.6], b: -0.6, f: [-3, -6], g: [6, 6], k: [1, 1], a: [-7, 14], s: 250, o: [2, 41], oe: 1, u: [90], r: 8 };
  clip('ho_hang', [700, 700], loop(0.14), [P({}, HG), P({ h: [-3.4, 13], f: [-5, -5.6], g: [5, 7], a: [-8.4, 14.6], s: 244, r: 12 }, HG)]);
  clip('ho_hang2', [200, 600], { loop: true, loopFrom: 1, fast: 0.1 }, [P({ a: [-9, 26], s: 150, r: -8 }, HG), P({ a: [-12, 34], e: 1, s: 128, r: -20, n: [-0.4, 24], g: [7, 10] }, HG)]);
  clip('ho_fold', [900, 900], loop(0.16), [{ h: [-5, 24], n: [0, 31], b: -4, f: [2, 21], g: [-2, 19], k: [1, 1], a: [5, 41], e: 1, s: 90, o: [-3, 41], oe: 1, u: [90], r: -20 }, { h: [-5, 23.4], n: [0, 30.4], b: -4, f: [2, 20.4], g: [-2, 18.4], k: [1, 1], a: [5, 41], e: 1, s: 90, o: [-3, 41], oe: 1, u: [90], r: -26 }]);
  clip('ho_climb', [90, 110, 90, 110], loop(0.05), [
    { h: [-6, 18], n: [-3, 28], b: 1, f: [1, 6], g: [2, 14], k: [1, 1], a: [2, 43], e: 1, s: 90, o: [2, 29], u: [90], r: 16 }, { h: [-6, 16], n: [-3, 27], b: -1, f: [2, 10], g: [1, 4], k: [1, 1], a: [2, 38], e: 1, s: 90, o: [2, 32], u: [90], r: 10 },
    { h: [-6, 18], n: [-3, 28], b: 1, f: [2, 14], g: [1, 6], k: [1, 1], a: [2, 29], s: 90, o: [2, 43], oe: 1, u: [90], r: 16 }, { h: [-6, 16], n: [-3, 27], b: -1, f: [1, 4], g: [2, 10], k: [1, 1], a: [2, 32], s: 90, o: [2, 38], oe: 1, u: [90], r: 10 }]);
  clip('ho_scissor', [180, 80, 60, 180], { fast: 0.06 }, [
    { h: [-9, 18], n: [-8, 29], b: 1, f: [2, 14], g: [3, 9], k: [1, 1], a: [10, 43], e: 1, s: 60, o: [-22, 38], oe: 1, u: [120], r: 10 }, { h: [-10, 18], n: [-10, 29], b: 1.6, f: [2, 14], g: [3, 9], k: [1, 1], a: [9, 45], e: 1, s: 40, o: [-20, 20], u: [200], r: 14 },
    { h: [-8, 18], n: [-5, 28], b: -1, f: [2, 14], g: [3, 9], k: [1, 1], a: [5, 34], s: -10, o: [4, 28], u: [30], of: 1, r: 0 }, { h: [-8, 18], n: [-5, 28], b: -1, f: [2, 14], g: [3, 9], k: [1, 1], a: [8, 24], s: -40, o: [10, 38], oe: 1, u: [60], of: 1, r: -4 }]);
  clip('ho_head', [500, 500], loop(0.12), [
    { h: [-5, 33], n: [-2, 22], b: 1, f: [2, 45], g: [1, 40], k: [-1, -1], a: [4, 5], s: -80, o: [-14, 13], u: [230], r: 172 }, { h: [-5, 33], n: [-2.4, 22], b: 1.4, f: [2, 45], g: [1, 40], k: [-1, -1], a: [2, 5], s: -88, o: [-15, 15], u: [220], r: 176 }]);
  clip('ho_turn', [90, 110, 120, 180], { fast: 0.06 }, [
    { h: [-6, 32], n: [-4, 21], b: 2, f: [2, 42], g: [-10, 44], k: [-1, -1], a: [6, 4], s: -60, o: [-12, 6], u: [230], r: 170 }, { h: [-8, 26], n: [2, 17], b: 3, f: [-16, 36], g: [-24, 28], a: [12, 4], s: -20, o: [4, 4], u: [-40], r: 240 },
    { h: [-7, 13], n: [3, 14], b: -3, f: [-12, 4], g: [-20, 7], a: [17, 5], s: -10, o: [9, 5], u: [-20], r: 350 }, { h: [-3, 9], n: [2, 18], b: -2, f: [9, 0], g: [-11, 0], a: [15, 10], s: -40, o: [-7, 14], u: [230], r: 360 }]);
  clip('ho_x', [240, 240], loop(0.05), [{ h: [0, 22], n: [0.6, 32], b: 0, f: [15, 8], g: [-15, 8], k: [1, -1], a: [19, 43], e: -1, s: 50, o: [-19, 43], oe: 1, u: [130], y: 40, r: 0 }, { h: [0, 22], n: [0.4, 32], b: 0, f: [16, 9.6], g: [-14, 7], k: [1, -1], a: [20, 41], e: -1, s: 44, o: [-18, 44], oe: 1, u: [126], y: 40, r: 4 }]);
  clip('ho_perch', [900, 900], loop(0.14), [{ h: [-6, 6], n: [2, 14], b: -3, f: [4, 0], g: [0, 0], k: [1, 1], a: [9, 3], s: -80, o: [-12, 5], u: [250], r: -8 }, { h: [-6, 5.6], n: [2.4, 13.4], b: -3, f: [4, 0], g: [0, 0], k: [1, 1], a: [9.6, 2.6], s: -80, o: [-12.6, 5], u: [250], r: 4 }]);
  clip('ho_wheel', [120, 120, 120, 120], loop(0.06), [
    { h: [-3, 14], n: [2, 24], b: -1, f: [9, 1.6], g: [-9, 0], a: [16, 30], s: 40, o: [-16, 28], oe: 1, u: [140], r: 0 }, { h: [-3, 15.4], n: [2, 25.4], b: -1, f: [2, 0], g: [-1, 6], a: [17, 28], s: 30, o: [-17, 30], oe: 1, u: [150], r: 0 },
    { h: [-3, 14], n: [2, 24], b: -1, f: [-9, 0], g: [9, 1.6], a: [16, 26], s: 24, o: [-16, 32], oe: 1, u: [146], r: 0 }, { h: [-3, 15.4], n: [2, 25.4], b: -1, f: [-1, 6], g: [2, 0], a: [17, 28], s: 30, o: [-17, 30], oe: 1, u: [140], r: 0 }]);
  clip('ho_cross', [160, 160], loop(0.05), [{ h: [-1, 9.6], n: [2, 19.6], b: -1, f: [12, 0], g: [-15, 0], a: [18, 24], s: 56, o: [16.4, 27.6], of: 1, u: [124], r: 6 }, { h: [-1.4, 9.2], n: [1.6, 19.2], b: -1, f: [12, 0], g: [-15, 0], a: [17.4, 23.6], s: 57, o: [15.8, 27.2], of: 1, u: [123], r: 6 }]);
  clip('ho_tie', [160, 200, 140, 300], { fast: 0.06 }, [{ h: [-2, 11], n: [2, 20.6], b: -1.6, a: [9, 33], s: 90, l: 0, o: [7, 30], of: 1, u: [0, 1], f: [8, 0], g: [-10, 0], r: 12 }, { h: [-3, 9], n: [0, 18.6], b: -1.6, a: [22, 27], s: 30, l: 0, o: [-15, 27], oe: 1, u: [0, 1], f: [9, 0], g: [-13, 0], r: 6 },
    { h: [-2, 11], n: [2, 20.6], b: -1.6, a: [10, 32], s: 90, l: 0, o: [7, 32], of: 1, u: [0, 1], f: [8, 0], g: [-10, 0], r: 12 }, { h: [-3.4, 8.4], n: [-0.6, 18], b: -1.6, a: [23, 29], s: 30, l: 0, o: [-17, 29], oe: 1, u: [0, 1], f: [9, 0], g: [-14, 0], r: 4 }]);
  clip('ho_haul', [130, 170, 130, 170], loop(0.06), [
    { h: [-2, 14], n: [1, 25], b: 0.6, a: [7, 42], e: 1, s: 90, o: [8, 22], u: [90], f: [8, 0], g: [-9, 0], r: 12 }, { h: [-4, 7], n: [1, 15.6], b: -2, a: [8, 22], s: 90, o: [6, 33], u: [90], f: [9, 0], g: [-12, 0], r: 4 },
    { h: [-2, 14], n: [1, 25], b: 0.6, a: [8, 22], s: 90, o: [7, 42], oe: 1, u: [90], f: [8, 0], g: [-9, 0], r: 12 }, { h: [-4, 7], n: [1, 15.6], b: -2, a: [6, 33], e: 1, s: 90, o: [8, 22], u: [90], f: [9, 0], g: [-12, 0], r: 4 }]);
  clip('ho_throw', [200, 70, 230], { fast: 0.06 }, [{ h: [-4, 11], n: [-5, 21.6], b: 1, a: [-20, 27], e: 1, s: 150, l: 0, o: [12, 27], of: 1, f: [8, 0], g: [-12, 0], r: 4 }, { h: [2, 10.4], n: [6, 20], b: -1, a: [26, 27], s: 10, l: 0, o: [-12, 18], f: [14, 0], g: [-14, 0] }, { h: [2, 10], n: [6.6, 19], b: -1, a: [25, 21], s: 0, l: 0, o: [-13, 20], oe: 1, f: [14, 0], g: [-14, 0] }]);
  var ED = { h: [-4, 13], n: [-4.6, 24], b: 0.6, f: [-3, -6.4], g: [-9, -2], k: [1, 1], a: [-12, 11], s: 262, l: 0, o: [2, 38.4], oe: 1, u: [90], r: 26 };
  clip('ho_edge', [800, 900, 700], loop(0.16), [P({}, ED), P({ h: [-5, 13.2], f: [-5, -6], g: [-11, -1], a: [-13.4, 11.6], r: 30 }, ED), P({ h: [-3.4, 13], f: [-1, -6.4], g: [-7, -3], a: [-11, 11], r: 22 }, ED)]);
  clip('ho_edge2', [500, 800, 800], { loop: true, loopFrom: 1, fast: 0.2 }, [P({ a: [-10, 24], e: 1, r: 28 }, ED), P({ a: [-9, 38], e: 1, r: 32 }, ED), P({ a: [-8, 39], e: 1, h: [-4.4, 13.2], f: [-4.4, -6], r: 32 }, ED)]);
  clip('ho_sit', [1100, 1100], loop(0.2), [{ h: [-2, 2], n: [-1, 13], b: -1.4, f: [9, -14], g: [6, -15], k: [1, 1], a: [6, 3], s: -40, l: 0, o: [-9, 2.6], u: [0, 1], r: -10 }, { h: [-2, 2], n: [-0.6, 12.6], b: -1.6, f: [10, -13.4], g: [5, -15], k: [1, 1], a: [6, 3], s: -40, l: 0, o: [-9, 2.6], u: [0, 1], r: -4 }]);
  clip('ho_tap', [180, 60, 120, 60, 200], { fast: 0.06 }, [{ h: [-3, 11.4], n: [1.6, 21.4], b: -1.4, a: [14, 33], s: 80, o: [-4, 18], f: [8, 0], g: [-8, 0], r: 6 }, { h: [-3, 11.4], n: [2, 21.4], b: -1.4, a: [19, 30], s: 30, o: [-4, 18], f: [8, 0], g: [-8, 0], r: 6 }, { h: [-3, 11.4], n: [1.6, 21.4], b: -1.4, a: [15, 32], s: 66, o: [-4, 18], f: [8, 0], g: [-8, 0], r: 6 },
    { h: [-3, 11.4], n: [2, 21.4], b: -1.4, a: [19, 30], s: 30, o: [-4, 18], f: [8, 0], g: [-8, 0], r: 6 }, { h: [-3, 11.4], n: [1.6, 21.4], b: -1.4, a: [14, 27], s: 40, o: [-4, 18], f: [8, 0], g: [-8, 0], r: 4 }]);

  // the hand on the bar: it stays there while he shifts his feet
  function live(P_, s, a) {
    var B = R.Fort.hoist, S = B && B.stage && B.stage(), q, d, x, y; if (!S || a !== S.V || a.clip !== 'idle' && a.clip !== 'ho_sidle' || S.o.goneR) return; q = B.rope(S, 'r'); if (M.abs(q.y0 - a.y) > 8 || M.abs(a.x - q.x) > 34) return;
    d = a.flip ? -1 : 1; x = (M.max(q.x - 15, M.min(q.x + 15, a.x + d * 3)) - a.x) * d; y = a.y - q.bar - 6; P_[16] = x; P_[17] = y; P_[32] = 90;
  }

  // on the wood his knees go out to both sides, never down on the floor: a frog, a spider, but a man
  (function () { var k, q = { kneel: 1, tumble: 1, ho_sit: 1 }; for (k in OVER) if (!q[k]) OVER[k].forEach(function (p) { if (!p.k && p.g && p.g[0] < -3 && p.f && p.f[0] > -2) p.k = [1, -1]; }); })();

  // ------------------------------------------------------------------ how he is drawn
  var skin = mat([NI[0], NI[0], ST[2]], 0, 3), skinF = mat([NI[0], NI[0], NI[1]], 0, 3), hide = mat([BO[0], BO[2], BO[3]], 0, 3), hideF = mat([NI[0], BO[0], BO[1]], 0, 3), SCARF = mat([CL[2], CL[3], CL[4]], 0, 3), HEMP = [BO[2], BO[4]];
  function coatCol(U, V, T, inner) { if (V > 0.92 - 0.3 * M.abs(M.sin(U * 19)) || V > 0.2 && U > 0.46 && U < 0.55) return 0; return inner ? NI[0] : M.sin(U * 29) > 0.7 && V > 0.1 ? ST[2] : NI[0]; }
  function tailCol(U, V, T, inner) { return V > 0.84 && M.abs(U - 0.5) < (V - 0.84) * 3 ? 0 : inner ? CL[2] : V > 0.5 && V < 0.62 ? CL[3] : CL[4]; }
  function bone(ax, ay, bx, by, w0, w1, m) { C.next(); C.cap(ax, ay, w0, bx, by, w1, m); }
  function pad(x, y, r, far) { C.next(); C.cap(x, y, r, x + 0.3, y - 0.6, r * 0.9, far ? hideF : hide); }
  function limb(K, far) {                                            // an arm: thin, black, a pale leather at the elbow, rope wound round the wrist
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, q = far ? K.handF : K.hand, dx = q[0] - e[0], dy = q[1] - e[1], l = M.sqrt(dx * dx + dy * dy) || 1, i, x, y, back = (far ? K.shF[2] : K.sh[2]) < 0; dx /= l; dy /= l;
    bone(s[0], s[1], e[0], e[1], 2.5, 1.7, back ? skinF : skin); bone(e[0], e[1], q[0] - dx, q[1] - dy, 1.8, 1.5, back ? skinF : skin); pad(e[0], e[1], 1.9, back);
    for (i = l - 7; i < l - 2; i += 2.6) { x = e[0] + dx * i; y = e[1] + dy * i; C.line(x - dy * 1.7 - dx * 0.7, y + dx * 1.7 - dy * 0.7, x + dy * 1.7 + dx * 0.7, y - dx * 1.7 + dy * 0.7, back ? BO[1] : BO[3], 1); }
    C.next(); C.hand(q[0], q[1], M.atan2(dy, dx) / RAD, back ? hideF : hide, far && K.fg > 0.5, far && K.fg > 0.5 ? 0 : 1);
  }
  function shin(K, far, B) {
    var q = far ? K.hipF : K.hipN, k = far ? K.knF : K.kn, f = far ? K.ftF : K.ft, ay = f[1] + B.ankle, dx = f[0] - k[0], dy = ay - k[1], l = M.sqrt(dx * dx + dy * dy) || 1, i, x, y, air = f[1] > 1.4 || f[1] < -1, g; dx /= l; dy /= l;
    bone(q[0], q[1], k[0], k[1], 3, 2, far ? skinF : skin); bone(k[0], k[1], f[0], ay, 2, 1.4, far ? skinF : skin); pad(k[0], k[1], 2.3, far);
    for (i = l - 8; i < l - 1; i += 2.8) { x = k[0] + dx * i; y = k[1] + dy * i; C.line(x - dy * 1.5, y + dx * 1.5, x + dy * 1.5 + dx * 0.8, y - dx * 1.5 + dy * 0.8, far ? BO[1] : BO[2], 1); }
    g = air ? M.atan2(dy, dx) - 0.35 : 0; if (air) bone(f[0], ay, f[0] + dx * 4 + dy * -1.6, ay + dy * 4 + dx * 1.6, 1.4, 0.9, far ? hideF : hide); else bone(f[0] - 1, f[1] + 1, f[0] + 5, f[1] + 0.7, 1.3, 0.9, far ? hideF : hide);
  }
  // a hook: a bar of iron, a cross grip in the fist, a wide curl with a point
  var Q = new Float32Array(16);
  function hook(h, a, k) {
    if (k < 0.1) return; var c = M.cos(a * RAD), s = M.sin(a * RAD), L = HOOK * k, r = 5 * k, x, y, i, t, px, py, l = L - r * 1.2, qx, qy; C.next(); C.line(h[0] - c * 3 - s * 2.4, h[1] - s * 3 + c * 2.4, h[0] - c * 3 + s * 2.4, h[1] - s * 3 - c * 2.4, BO[1], 2);
    C.next(); C.line(h[0] - c * 3, h[1] - s * 3, h[0] + c * l, h[1] + s * l, ST[1], 3); x = h[0] + c * l + s * r; y = h[1] + s * l - c * r; px = h[0] + c * l; py = h[1] + s * l;
    for (i = 1; i <= 7; i++) { t = i / 7 * 3.7; qx = x - s * r * M.cos(t) + c * r * M.sin(t); qy = y + c * r * M.cos(t) + s * r * M.sin(t); C.line(px, py, qx, qy, ST[i > 5 ? 4 : 1], i > 6 ? 1 : i > 4 ? 2 : 3); Q[i * 2] = px = qx; Q[i * 2 + 1] = py = qy; } for (i = 2; i <= 6; i++) C.line(Q[i * 2 - 2], Q[i * 2 - 1], Q[i * 2], Q[i * 2 + 1], ST[5], 1);
    C.line(h[0] + c * 2 - s * 0.6, h[1] + s * 2 + c * 0.6, h[0] + c * l - s * 0.6, h[1] + s * l + c * 0.6, ST[5], 1);
  }
  function hooks(K, far) { if (!far) { hook(K.hand, K.s, K.L / HOOK); return; } if (K.u[1] > 0.5 || K.fg > 0.5) return; var a = K.u[0]; if (!a) a = M.atan2(K.handF[1] - K.elF[1], K.handF[0] - K.elF[0]) / RAD; hook(K.handF, a, 1); }
  function torso(K) {
    var q = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, i, x, y, w = 0.8 + 0.2 * M.abs(K.cos); C.next(); C.cap(m[0], m[1], 3 * w, q[0], q[1], 3, skin); C.cap(n[0] - U[0] * 4.4, n[1] - U[1] * 4.4, 4.7 * w, m[0], m[1], 3 * w, skin);
    C.next(); C.line(q[0] - 3.2, q[1] + 1.6, q[0] + 3.2, q[1] + 1.6, BO[2], 2);
    for (i = 0; i < 2; i++) C.line(n[0] - F[0] * 4.6 - U[0] * (1 + i * 1.8), n[1] - F[1] * 4.6 - U[1] * (1 + i * 1.8), q[0] + F[0] * 3.4 + U[0] * (4 - i * 1.8), q[1] + F[1] * 3.4 + U[1] * (4 - i * 1.8), HEMP[i], 1);      // the coil of rope he carries
  }
  function wrap(K) { var n = K.neck, U = K.U, F = K.F; C.next(); C.cap(n[0] - F[0] * 2.8 + U[0] * 0.8, n[1] - F[1] * 2.8 + U[1] * 0.8, 2, n[0] + F[0] * 2.6 + U[0] * 0.6, n[1] + F[1] * 2.6 + U[1] * 0.6, 2.2, SCARF); }
  function plain(D) { var v = G.visage, V = v.V, t = V.t, c = V.c, e = V.e, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t)); v.row(c - n - t, e, n, NI[0], t); v.row(c - n - t, e + t, t, NI[0], t); if (!V.side) { v.row(c + t, e, k, NI[0], t); } v.row(c - (V.side ? 0 : t), e + t, t, BO[2], M.round(2.6 * D)); v.row(c - M.round(1.4 * D), M.round(V.h * 0.78), M.round(2.4 * D), BO[1], t); }
  G.body('hoist', {
    px: true, from: 'rival', poses: 'rival', scale: [SX, SY], face: 38, shoulder: 6, hipw: 2.6, drop: 2.6, arm: [15, 15.4], leg: [17, 17.4], ankle: 1.8, blade: HOOK, head: [8.2, 1.2], manner: false,
    armw: [2.5, 1.7, 1.5], legw: [3, 2, 1.4], bladeu: 2, cuff: false, live: live, mat: { arm: skin, armF: skinF, glove: hide, gloveF: hideF, leg: skin, legF: skinF, boot: hide, bootF: hideF }, solid: [4.4, 4, 2.8], over: OVER,
    cloth: [
      { id: 'coat', C: 11, N: 5, th: [40, 320], pin: 'hip', top: [3.6, 4], drop: 0, hem: [5.4, 5], len: function (th) { return 6 + 3 * (0.5 - 0.5 * M.cos(th * RAD)); }, mem: 0.03, air: 2.4, col: coatCol, sub: 2 },
      { id: 'tail', chain: true, N: 11, len: 32, w: 4.4, dir: [-1], wid: function (v) { return 3 + 2.4 * v; }, ph: 0, air: 3.2, mem: 0.02, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 3.4; o[1] = K.neck[1] - K.F[1] * 3.4 + 0.8; o[2] = -2; }, col: tailCol, solid: false },
      { id: 'end', chain: true, N: 7, len: 17, w: 3, dir: [-1], wid: function (v) { return 2.4 + 1.2 * v; }, ph: 2, air: 3, mem: 0.02, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 3; o[1] = K.neck[1] - 0.6; o[2] = -1; }, col: tailCol, solid: false }],
    draw: function (C, K) {
      var B = this, first = K.sh[2] < K.shF[2];
      C.sheet(K.coat, -1); if (first) { hooks(K, false); limb(K, false); } else { hooks(K, true); limb(K, true); }
      shin(K, true, B); torso(K); C.next(); C.sheet(K.coat, 1); shin(K, false, B); C.next(); C.sheet(K.end, 0); C.next(); C.sheet(K.tail, 0); wrap(K);
      G.visage.head(K, NI[0], BO[5], BO[4], BO[2], plain); if (first) { hooks(K, true); limb(K, true); } else { hooks(K, false); limb(K, false); }
    }
  });

  // one hook without him, with the brush of the place
  R.Fort.hoistHook = function (g, x, y, deg, size, hue) {
    var m = R.Grit.stain.HUES[hue || 0], f = R.Grit.kit.fill, h = R.Grit.h, v = R.Grit.beat ? R.Grit.beat() % 3 : 0, c = M.cos(deg * RAD), s = -M.sin(deg * RAD), l = 11.5 * size, r = 4.6 * size, i, t, p, w = M.max(3, 2.6 * size), n, pass, W, cx = x + c * l - s * r, cy = y + s * l + c * r;
    for (pass = 0; pass < 2; pass++) { n = M.ceil(l + 3.7 * r); for (i = -3 * size; i < n; i += 0.7) {
      if (i < l) p = [x + c * i, y + s * i]; else { t = (i - l) / r; p = [cx + s * r * M.cos(t) + c * r * M.sin(t), cy - c * r * M.cos(t) + s * r * M.sin(t)]; }
      W = i > n - 5 * size ? w * M.max(0.2, (n - i) / (5 * size)) : w; if (!pass) f(g, m[0], p[0] - W / 2 - 1, p[1] - W / 2 - 1 + (h(i | 0, v, 7) - 0.5), W + 2, W + 2); else if (h(i >> 1, 3, 8 + v) > 0.12) { f(g, m[h(i >> 2, 5, 8) > 0.5 ? 2 : 1], p[0] - W / 4, p[1] - W / 4, W * 0.6, W * 0.6); if (h(i >> 1, 4, 8 + v) > 0.35) f(g, m[5], p[0] - W * 0.32, p[1] - W * 0.4, M.max(1, W * 0.18), M.max(1, W * 0.18)); } } }
    for (i = -3; i <= 3; i += 0.4) f(g, m[0], x - c * 3 * size - s * i * size - size, y - s * 3 * size + c * i * size - size, 2 * size, 2 * size);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
