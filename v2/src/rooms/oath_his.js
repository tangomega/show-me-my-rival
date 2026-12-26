// SHOW ME MY RIVAL 2.0 - the Oath Hall: how he steps down out of the judge's hand, the blows he lands, and how the judge lets you go under. See v2/LOOK.md; options and kit: oath_place.js; his arm: oath_body.js.
// A = him, L = you, d the way from him to you. All of them are court manners, carried out to the letter, with a steel arm. Each ends in a held picture; the stroke for it is chalked by the place (hook `hit`).
// His fist is 40 pixels in front of his hand (l 1): straight out it stands about 57 before his feet.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, SL = PR.steel, WO = PR.wood, ID = 'oath', sfx = H.sfx, h = R.Grit.h;
  var LINEN = [INK, BO[2], BO[4], BO[5], BO[5]], PLATE = [INK, SL[0], SL[2], SL[3], BO[5]], ROCK = [INK, BO[1], BO[3], BO[4], BO[5]], MASK = [INK, BO[3], BO[4], BO[5], BO[5]], IN = { l: 0, in: 2, s: 205 };
  function Y() { return R.OathYours || {}; }
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  var LOOP = { loop: true, loopFrom: 1, fast: 0.08 };

  // ================================================================ poses. oh_ his, ou_ yours
  // out of the bow, from behind his heels up under your chin
  var RISE = { h: [3, 14.8], n: [6.4, 26], b: 0.2, f: [8, 0], g: [-8, 0], a: [11, 21], s: 22, o: [-3, 14], r: 6 };
  clip('oh_rise', [120, 50, 70, 800], { contact: 2, snap: [0.6, 0, 0, 0], fast: 0.03 }, [{ h: [-6, 14.6], n: [6.6, 20.4], b: -1.2, f: [3, 0], g: [-3, 0], a: [-5, 16], s: 188, o: [-2, 13], r: -42 }, { h: [0, 12.6], n: [8, 20], b: -0.8, f: [6, 0], g: [-6, 0], a: [2, 13], s: 318, l: 0.6, o: [-3, 12], r: -20 }, mix(RISE, { s: 382 }), mix(RISE, { s: 384, r: 9 })]);
  // two fingers, all of the arm behind them
  clip('oh_poke', [120, 60, 700], { contact: 1, snap: [0.6, 0, 0], fast: 0.03 }, [{ h: [-4, 13.4], n: [-3, 24.4], b: 0.8, f: [6, 0], g: [-9, 0], a: [-3, 23], s: 60, u: [2, 0, 0], o: [-6, 14], r: 0 }, { h: [5, 13.4], n: [9, 23.6], f: [13, 0], g: [-12, 0], a: [16, 22.4], s: 2, u: [2, 0, 0], o: [-2, 13], r: -4 }, { h: [5, 13.3], n: [8.8, 23.4], f: [13, 0], g: [-12, 0], a: [16, 22.2], s: 2, u: [2, 0, 0], o: [-2, 13], r: -5 }]);
  clip('oh_flick', [160, 50, 700], { contact: 1, snap: [0.7, 0, 0], fast: 0.03 }, [{ h: [0, 16], n: [0, 27], b: 0.5, f: [4, 0], g: [-5, 0], a: [8, 24], s: 12, o: [-4, 15], r: -6 }, { h: [1, 15.6], n: [2, 26.4], b: 0.2, f: [5, 0], g: [-6, 0], a: [12, 23], s: 1, u: [1, 0, 0], o: [-4, 14], r: -4 }, { h: [1, 15.6], n: [2, 26.3], b: 0.2, f: [5, 0], g: [-6, 0], a: [12, 23.2], s: 4, u: [1, 0, 0], o: [-4, 14], r: -2 }]);
  clip('oh_slap', [200, 60, 130, 600], { contact: 1, snap: [0.7, 0, 0, 0], fast: 0.03 }, [{ h: [-3, 15], n: [-3, 26], b: 0.8, f: [6, 0], g: [-7, 0], a: [-8, 26], s: 148, fg: 1, y: 26, t: -24, o: [-2, 15], r: 0 }, { h: [3, 14.6], n: [6, 25.4], f: [9, 0], g: [-8, 0], a: [12, 23], s: 2, fg: 1, y: -10, o: [-3, 14], r: -2 }, { h: [4, 14.8], n: [5, 25.8], f: [9, 0], g: [-8, 0], a: [5, 31], s: 74, fg: 1, y: -34, t: 24, o: [-5, 14], r: 2 }, { h: [2, 15.8], n: [2, 27], b: 0.4, f: [6, 0], g: [-6, 0], a: [3, 31], s: 92, fg: 1, y: -24, t: 18, o: [-4, 15], r: 2 }]);
  clip('oh_stop', [120, 700, 700], LOOP, [{ h: [1, 15.4], n: [2, 26.4], f: [6, 0], g: [-7, 0], a: [8, 26], s: 34, u: [1, 0, 0], o: [-4, 14] }, { h: [2, 15], n: [3, 26], b: 0.2, f: [8, 0], g: [-8, 0], a: [12, 22], s: 2, u: [1, 0, 0], o: [-4, 14], r: -2 }, { h: [2, 15], n: [3, 25.9], b: 0.2, f: [8, 0], g: [-8, 0], a: [12, 21.8], s: 2, u: [1, 0, 0], o: [-4, 14], r: -4 }]);
  // the open hand takes the blade; and turns it. The fist cannot turn, so he does, from the hip
  var HOLD = { h: [0, 15.6], n: [1, 26.4], b: 0.4, f: [6, 0], g: [-7, 0], a: [11, 21], s: 0, fg: 1, o: [-4, 15], r: 0 };
  clip('oh_take', [60, 60, 700, 700], { contact: 1, loop: true, loopFrom: 2, fast: 0.04 }, [mix(HOLD, { a: [6, 24], s: 50 }), HOLD, HOLD, mix(HOLD, { n: [1, 26.1] })]);
  clip('oh_key', [90, 700, 700], LOOP, [mix(HOLD, { y: 24, n: [0, 25.6], r: -10 }), mix(HOLD, { h: [1, 14.8], n: [3, 25], y: -30, a: [11, 20.6], r: -12 }), mix(HOLD, { h: [1, 14.8], n: [3, 24.8], y: -30, a: [11, 20.4], r: -14 })]);
  // one boot on your steel; then nothing, for as long as it takes; then the fist
  var FOLD = { h: [0, 16.2], n: [-0.4, 27.6], b: 0.8, a: [8.6, 21], l: 0, s: 90, o: [-4, 15] };
  clip('oh_stamp', [150, 60, 700, 700], { contact: 1, loop: true, loopFrom: 2, snap: [0.6, 0, 0, 0], fast: 0.04 }, [mix(FOLD, { h: [-2, 16], n: [-3, 27], f: [13, 15], g: [-4, 0], r: -6 }), mix(FOLD, { h: [2, 13], n: [2.6, 24], f: [15, 0.8], g: [-6, 0], r: -14 }), mix(FOLD, { h: [2, 15], n: [2, 26.2], f: [15, 0.8], g: [-6, 0], r: -8 }), mix(FOLD, { h: [2, 15], n: [2, 25.9], f: [15, 0.8], g: [-6, 0], r: -10 })]);
  clip('oh_bolt', [90, 50, 800], { contact: 1, snap: [0.6, 0, 0], fast: 0.02 }, [{ h: [-3, 14], n: [-4, 25], b: 1, f: [15, 0.8], g: [-9, 0], a: [-4, 22], s: 20, l: 0.5, o: [-3, 15], r: -4 }, { h: [5, 13], n: [8.4, 23.6], f: [15, 0.8], g: [-13, 0], a: [13, 22.6], s: 0, o: [-3, 13], r: -4 }, { h: [5, 13], n: [8.2, 23.5], f: [15, 0.8], g: [-13, 0], a: [13, 22.5], s: 0, o: [-3, 13], r: -4 }]);
  clip('oh_knock', [70, 60, 170], { contact: 1, fast: 0.04 }, [{ h: [0, 16.2], n: [0, 27.2], b: 0.5, f: [4, 0], g: [-5, 0], a: [6, 23], s: 26, o: [-4, 15], r: -8 }, { h: [0, 16.2], n: [1, 27], b: 0.4, f: [4, 0], g: [-5, 0], a: [9, 22], s: 2, o: [-4, 15], r: -8 }, { h: [0, 16.2], n: [0.4, 27.2], b: 0.5, f: [4, 0], g: [-5, 0], a: [7, 23], s: 16, o: [-4, 15], r: -6 }]);
  // up there. And down here
  clip('oh_there', [200, 700, 700], LOOP, [{ h: [0, 16.2], n: [0, 27.4], f: [4, 0], g: [-4, 0], a: [9, 24], s: 40, u: [1, 0, 0], o: [-4, 15], r: 4 }, { h: [-0.6, 16.4], n: [-1.4, 27.8], b: 0.9, f: [4, 0], g: [-4, 0], a: [7, 29], s: 96, u: [1, 0, 0], o: [-4, 15], r: 20 }, { h: [-0.6, 16.4], n: [-1.5, 27.7], b: 0.9, f: [4, 0], g: [-4, 0], a: [7, 29], s: 97, u: [1, 0, 0], o: [-4, 15], r: 22 }]);
  clip('oh_seal', [130, 60, 120, 700], { contact: 1, snap: [0.7, 0, 0, 0], fast: 0.03 }, [{ h: [-2, 17], n: [-3, 28.4], b: 1.6, f: [6, 0], g: [-7, 0], a: [0, 34], s: 112, o: [-4, 16], r: 4 }, { h: [2, 14.4], n: [6, 25], b: -0.4, f: [9, 0], g: [-8, 0], a: [11, 29], s: -10, o: [-3, 14], r: -14 }, { h: [3, 13], n: [8, 22.6], b: -0.8, f: [9, 0], g: [-9, 0], a: [13, 24], s: -26, o: [-2, 12], r: -22 }, { h: [3, 13], n: [8, 22.5], b: -0.8, f: [9, 0], g: [-9, 0], a: [13, 24], s: -27, o: [-2, 12], r: -24 }]);
  clip('oh_let', [200, 700, 700], LOOP, [{ h: [0, 16], n: [1, 27], f: [3, 0], g: [-4, 0], a: [6, 20], l: 0, s: 60, o: [-4, 15], r: -10 }, { h: [0, 16], n: [1.4, 26.8], f: [3, 0], g: [-4, 0], a: [13, 23], l: 0, s: 10, fg: 1, o: [-4, 15], r: -16 }, { h: [0, 16], n: [1.4, 26.6], f: [3, 0], g: [-4, 0], a: [13, 22.8], l: 0, s: 10, fg: 1, o: [-4, 15], r: -20 }]);
  // yours
  clip('ou_peek', [180, 600, 600], LOOP, null, [{ h: [-2, 10.6], n: [2, 18.6], b: -0.4, f: [4, 0], g: [-4, 0], a: [-7, 11], s: 206, o: [2, 11], of: 1, r: -10 }, { h: [-4, 9.4], n: [6, 14.6], b: -1.2, f: [5, 0], g: [-6, 0], a: [-10, 11], s: 206, o: [3, 9], of: 1, r: 14 }, { h: [-4, 9.4], n: [6.2, 14.2], b: -1.2, f: [5, 0], g: [-6, 0], a: [-10, 11], s: 206, o: [3, 9], of: 1, r: 18 }]);
  clip('ou_chin', [60, 700, 700], LOOP, null, [{ h: [-1, 11], n: [-3, 20], b: 1.6, f: [1, 0], g: [-3, 0], a: [-10, 9], s: 240, o: [-7, 13], fg: 1, r: 44 }, { h: [-3, 11.6], n: [-2.4, 21], b: 1.4, f: [-3, -1.6], g: [-6, -2.6], a: [-9, 8], s: 262, o: [4, 9], fg: 1, r: 52 }, { h: [-3, 11.6], n: [-2.4, 21], b: 1.4, f: [-2, -1.2], g: [-6.6, -2.2], a: [-9, 7.6], s: 264, o: [4, 8.6], fg: 1, r: 50 }]);
  clip('ou_bent', [200, 700, 700], LOOP, null, [{ h: [-3, 8], n: [3, 14], b: -1, f: [5, 0], g: [-6, 0], a: [-6, 6], s: 200, o: [6, 4], of: 1, r: -20 }, { h: [-4, 5], n: [5, 9.4], b: -1.6, f: [4, 0], g: [-10, 0], k: [1, 1], a: [-7, 5], s: 198, o: [8, 1], of: 1, r: -40 }, { h: [-4, 5], n: [5, 9.8], b: -1.6, f: [4, 0], g: [-10, 0], k: [1, 1], a: [-7, 5], s: 198, o: [8, 1], of: 1, r: -34 }]);
  // both hands on the hilt: upright, and the same head down (the drawing between the two is a man seen from his soles)
  var GRIP = { h: [-4, 9.6], n: [2, 18], b: -0.4, f: [3, 0], g: [-8, 0], a: [11, 18], s: 2, o: [8.6, 17.6], of: 1, r: -4 };
  function under(p, u) { var r = mix(p, {}), k, q = 'hnfgo'; for (k = 0; k < 5; k++) r[q[k]] = [p[q[k]][0], 18 + (p[q[k]][1] - 18) * u]; return r; }
  var DOWN = mix(under(GRIP, -1), { f: [1, 35], g: [-9, 33], h: [-3, 27], n: [2, 18.6], r: -30, b: 0.6 });
  clip('ou_grip', [500, 500], { loop: true, fast: 0.05 }, null, [GRIP, mix(GRIP, { r: -8 })]);
  clip('ou_side', [500, 500], { loop: true, fast: 0.03 }, null, [mix(under(GRIP, 0.1), { h: [-6, 18], f: [-18, 20], g: [-17, 15], r: 0 }), mix(under(GRIP, 0.1), { h: [-6, 18], f: [-17, 14], g: [-18, 21], r: 6 })]);
  clip('ou_down', [400, 400], { loop: true, fast: 0.05 }, null, [DOWN, mix(DOWN, { f: [4, 32], g: [-10, 35], r: -24 })]);
  clip('ou_stuck', [170, 170, 170, 170], { loop: true, fast: 0.04 }, null, [{ h: [-6, 9], n: [2, 14], b: -1.2, f: [2, 0], g: [-11, 0], a: [9, 4.4], s: -14, o: [7, 5], of: 1, r: -26 }, { h: [-9, 7.4], n: [-3, 14], b: -0.4, f: [3, 0], g: [-12, 0], a: [8, 4.6], s: -14, o: [6, 5], of: 1, r: -6 }, { h: [-6, 9], n: [2, 14], b: -1.2, f: [2, 0], g: [-11, 0], a: [9, 4.4], s: -14, o: [7, 5], of: 1, r: -26 }, { h: [-9, 7], n: [-3.4, 13.6], b: -0.2, f: [3, 0], g: [-12, 0], a: [8, 4.6], s: -14, o: [6, 5], of: 1, r: 0 }]);
  clip('ou_uh', [160, 700, 700], LOOP, null, [{ h: [-6, 8.4], n: [0, 14.6], b: -0.8, f: [3, 0], g: [-10, 0], a: [8, 5], s: -14, o: [6, 5], of: 1, r: 4 }, { h: [-6, 8.6], n: [-1, 16], b: -0.2, f: [3, 0], g: [-10, 0], a: [8, 5.4], s: -14, o: [5, 7], of: 1, r: 28 }, { h: [-6, 8.6], n: [-1, 15.8], b: -0.2, f: [3, 0], g: [-10, 0], a: [8, 5.4], s: -14, o: [5, 7], of: 1, r: 26 }]);
  // the door is opened a hand's breadth, and somebody looks out
  clip('ou_open', [160, 700, 700], LOOP, null, [{ h: [-1, 10.6], n: [0, 19.4], f: [4, 0], g: [-5, 0], a: [8, 14], s: 70, o: [6, 12], of: 1 }, { h: [0, 10.8], n: [3, 19.4], b: -0.4, f: [4, 0], g: [-5, 0], a: [4, 9], s: -36, o: [-3, 9.4], r: 4 }, { h: [0, 10.8], n: [3.2, 19.2], b: -0.4, f: [4, 0], g: [-5, 0], a: [4, 9], s: -38, o: [-3, 9.4], r: 8 }]);
  clip('ou_up', [180, 700, 700], LOOP, null, [{ h: [-1, 10.6], n: [-0.4, 19.4], f: [4, 0], g: [-5, 0], a: [7, 13], s: 74, o: [5, 11], of: 1, r: 10 }, { h: [-1, 10.8], n: [-2, 19.6], b: 0.8, f: [4, 0], g: [-5, 0], a: [3, 9], s: 30, o: [-4, 9], r: 34 }, { h: [-1, 10.8], n: [-2.2, 19.5], b: 0.8, f: [4, 0], g: [-5, 0], a: [3, 9], s: 26, o: [-4, 9], r: 38 }]);
  clip('ou_flat', [70, 700, 700], LOOP, null, [{ h: [-2, 7.6], n: [-1, 14.6], b: -0.6, f: [6, 0], g: [-8, 0], a: [9, 8], s: 10, o: [-9, 8], fg: 1, r: -26 }, { h: [-3, 3.6], n: [1, 8.6], b: -1.6, f: [9, 0], g: [-10, 0], a: [12, 1.4], s: 4, o: [-10, 1], fg: 1, r: -44 }, { h: [-3, 3.6], n: [1, 8.8], b: -1.6, f: [9, 0], g: [-10, 0], a: [12, 1.4], s: 4, o: [-10, 1], fg: 1, r: -40 }]);
  clip('ou_sit', [160, 700, 700], LOOP, null, [{ h: [-3, 5], n: [-4, 13], b: 0.4, f: [9, 1], g: [6, 0], a: [-8, 4], s: 190, o: [-9, 3], r: 10 }, { h: [-4, 2.4], n: [-6, 10.6], b: -0.6, f: [12, 0], g: [10, 0], k: [1, 1], a: [-10, 1], s: 186, o: [-12, 1], fg: 1, r: 6 }, { h: [-4, 2.4], n: [-5.4, 10.4], b: -0.6, f: [12, 0], g: [10, 0], k: [1, 1], a: [-10, 1], s: 186, o: [-12, 1], fg: 1, r: -8 }]);
  clip('ou_plank', [110, 500], { fast: 0.03 }, null, [18, 84].map(function (q) { return G.turned({ h: [0, 11.4], n: [-0.4, 20.6], b: 0.6, f: [1.6, 0], g: [-1.8, 0], a: [3, 9], s: -80, o: [-3, 9.6], r: 6 }, q, [1.32, 1.42], 0, 0, q > 60 ? 2.4 : 0); }));
  // under the stone
  function atlas(i) { var q = [[-1, 11, 20.4, 0], [-2, 9, 17.4, -8], [-3, 5.6, 13.4, -16], [-3, 3.4, 9, -26]][i], f = i > 1 ? [5, 0] : [5 + i, 0], g = i > 1 ? [-10, 0] : [-6 - i, 0]; return [0, 1, 2].map(function (j) { var w = (j - 1) * 0.5; return mix(IN, { h: [q[0] + w, q[1]], n: [q[0] + 1.4 - w, q[2] + w * 0.6], b: -0.6 - i * 0.2, f: f, g: g, k: [1, 1], a: [-5 + w, q[2] + 9.4], e: 1, o: [7 - w, q[2] + 9.6], oe: 1, of: 1, fg: 1, r: q[3] + w * 6 }); }); }
  [0, 1, 2, 3].forEach(function (i) { clip('ou_atlas' + i, [110, 130, 110], { loop: true, fast: 0.05 }, null, atlas(i)); });

  // ================================================================ words
  function near(S, z, x) { H.near(S, z, x); }
  function hit(c, S, d) { var w = c.pow; c.pow = M.min(0.55, w); c.dmg = 0; H.land(c, S, d); c.pow = w; S.st.top = 'r'; }      // it is only counted
  // Stop dead: a picture. Only cloth, light and dust go on
  function* tableau(S, sec) { S.P.haste = S.V.haste = 0.04; S.kit.halt(S.P); S.kit.halt(S.V); S.kit.cam.punch = 0; sfx('silence', 1, 0.5); yield sec || 0.26; S.P.haste = S.V.haste = 1; }
  function home(S, a) { return S.mid + (a === S.P ? -33 : 33); }
  function add(cell, id, flags, fn) { F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, S) { d = L.x > A.x ? 1 : -1; c.d = d; try { yield* fn(c, A, L, d, S, S.kit); } finally { A.haste = L.haste = 1; S.kit.ts(1); if (S.o.point) S.o.point = null; } }); }
  function stand(S, a) { S.kit.halt(a); a.land = ''; a.airborne = false; a.y = 0; }
  // he goes to his place in measured steps, his arm upright; you as you can
  function* walk(S, a, x, t, clip_, p) { var k = S.kit, n = M.max(1, M.round(t / 0.24)), i; k.play(a, clip_ || (a === S.V ? 'oa_step' : 'walk')); a.haste = M.min(2, M.abs(x - a.x) / t / (a === S.P ? 40 : 34)); k.go(a, x, t, k.eLin); for (i = 0; i < n; i++) { sfx('step', p || (a === S.P ? 0.95 : 0.5), 0.5); if (a === S.V) sfx('clank', 1.7, 0.12); yield t / n; } a.haste = 1; }
  function* both(S, d, t) { var A = S.V, L = S.P, k = S.kit; stand(S, A); stand(S, L); A.flip = d < 0; L.flip = d > 0; if (M.abs(L.x - home(S, L)) > 3) { k.play(L, 'walk'); k.go(L, home(S, L), t, k.eIO); } if (M.abs(A.x - home(S, A)) > 3) yield* walk(S, A, home(S, A), t); else yield t; k.play(A, 'idle', 0.2); }
  function dust(S, x, y, n, v) { S.kit.burst('ash', x, y, n || 8, PI / 2, 2.4, v || 0.8); }
  // a page of its own over everything: f(g, HH, B) while it is on
  function page(S, f) { var q = { on: false }; S.fx.front.push(function (g) { var B = Y().brush && Y().brush(); if (q.on && B) f(g, R.Engine.H, B, q); }); return q; }
  function dark(g, HH, sd) { var i, b = R.Grit.beat() % 3; Y().fill(g, INK, 0, 0, 180, HH); for (i = 0; i < 54; i++) Y().fill(g, i % 5 ? SL[0] : BO[1], h(i, 1, sd) * 190 - 8, h(i, 2, sd + b) * HH, 1 + (i & 1), 6 + 30 * h(i, 3, sd)); }
  function mask(B, x, y, s, lx) { B.limb([x, y - 9 * s, 15 * s, x, y + 12 * s, 11 * s], MASK, { seed: 77, dry: 0.5, lit: 0.1 }); B.dash(x - 10 * s + lx, y - 3 * s, x - 3 * s + lx, y - 3 * s, 3 * s, INK, 0, 3); B.dash(x + 3 * s + lx, y - 3 * s, x + 10 * s + lx, y - 3 * s, 3 * s, INK, 0, 4); }

  // ================================================================ S: his Strike beats your Feint
  // He bows to you, very low, and stays there. The bow is the wind-up
  add('S', 'lowbow', 'h', function* (c, A, L, d, S, k) {
    var m = S.mid, x = m - d * 28, i;
    near(S, 1.2, m); k.go(A, x, 0.3, k.eIO); k.play(A, 'oa_bow', 0.34, 0, 1); sfx('clank', 0.7, 0.8); sfx('bow', 0.8, 0.7); k.play(L, 'tell_F', 0.2, 0, 3); yield 0.3; k.play(A, 'oa_bow'); A.t = 330;
    for (i = 0; i < 2; i++) { k.play(L, i ? 'thrust' : 'feint', 0.24); k.go(L, x + d * (i ? 52 : 60), 0.1, k.eIn); sfx('swing', 1.2 + i * 0.2, 0.6); yield 0.14; k.play(L, 'dash', 0.1); k.go(L, x + d * 74, 0.12); sfx('step', 1.2, 0.5); yield 0.14; }      // you try this, you try that. He is still being polite
    k.play(L, 'ou_peek'); k.go(L, x + d * 56, 0.4, k.eIO); near(S, 1.6, m); sfx('silence', 1, 0.8); yield 0.24; sfx('tick', 0.6); yield 0.3;      // is there anybody in there?
    k.cut(A, 'oh_rise', 0.07); yield 0.05; sfx('whoosh_f', 0.5); yield 0.02; hit(c, S, d); L.flip = d > 0; k.play(L, 'ou_chin'); L.x = L.px = x + d * 61; L.airborne = true; L.y = -20; A.flip = d < 0; k.line(x + d * 22, 2, x + d * 60, -62, 4, 0.18); sfx('clang', 0.7, 0.8); sfx('big_bell', 1.4, 0.4); k.puff(L.x, d * 40, true); yield 0.02; yield* tableau(S, 0.36);
    near(S, 1.15, m); k.lift(L, 0, 0.3, k.eIn); k.play(A, 'oa_out', 0.3, 1, 1); yield 0.22; stand(S, L); k.play(L, 'y_deep', 0.3, 0, 1); k.play(A, 'oa_salute', 0.44, 0, 1); sfx('land', 1.2, 0.5); sfx('clank', 0.9, 0.6); yield 0.5;      // now it is you who bows
    yield* both(S, d, 0.3);
  });

  // He counts aloud, on steel. One. Two is not a number any more
  add('S', 'ontwo', '', function* (c, A, L, d, S, k) {
    var m = S.mid, E = { a: 1, b: 0, go: 0 }, x = m - d * 34, p;
    p = page(S, function (g, HH, B) {
      var t = S.st.clock, u = E.go, s = 2 + 2.6 * u * u, br = M.sin(t * 2.6) * 1.4; dark(g, HH, 111); B.wet(HH); B.limb([64, HH * 0.42 + 26, 30, 58, HH, 58], [INK, INK, INK, INK, BO[1]], { seed: 9, dry: 0.4 }); B.limb([40, HH * 0.6, 6, 92, HH * 0.86, 8], [PR.cloth[0], PR.cloth[2], PR.cloth[3], PR.cloth[4], PR.cloth[4]], { seed: 12, dry: 0.6 }); mask(B, 64, HH * 0.32, 2.1 + u * 0.3, 5);
      for (var i = 2; i >= 0; i--) { B.limb([128 + 8 * u, HH * 0.8 + i * 26, (16 + i * 2) * s / 1.9, 130 + 6 * u, HH * 0.8 + 20 + i * 26, (18 + i * 2) * s / 1.9], PLATE, { seed: 130 + i, dry: 0.35 }); B.dash(130 - 17 * s / 1.9, HH * 0.8 + 20 + i * 26, 130 + 17 * s / 1.9, HH * 0.8 + 20 + i * 26, 3, INK, 0, i); }
      Y().hand({ x: 122 - 26 * u, y: HH * (0.72 + 0.14 * u) + br, a: -PI / 2 - 0.1, s: s, d: -1, m: PLATE, seed: 131, box: 1, th: [-0.7, 0.8, -0.9], f: [[-0.05, 0.34 + 0.7 * E.a, 1.5 * (1 - E.a)], [0.12, 0.34 + 0.7 * E.b, 1.5 * (1 - E.b)], [0.05, 0.4, 1.6], [0.14, 0.4, 1.6]] }); B.lay(g);
    });
    near(S, 1.2, m); k.play(A, 'oa_count1'); k.go(A, x, 0.2, k.eIO); sfx('clank', 1.1); k.play(L, 'tell_F', 0.24, 0, 3); yield 0.22; E.a = 0; tw(E, 'a', 1, 0.09, 'out'); p.on = true; sfx('lock', 1); sfx('tick', 0.7); yield 0.4; p.on = false;      // one
    k.play(L, 'dash', 0.1); L.trail = 0.2; k.go(L, x + d * 96, 0.14); sfx('dash', 1.3, 0.5); yield 0.14; k.play(L, 'feint', 0.3, 0, 3); k.go(L, x + d * 72, 0.18, k.eIO); yield 0.17;
    k.play(A, 'oh_poke', 0.1, 0, 0); p.on = true; tw(E, 'b', 1, 0.08, 'out'); sfx('lock', 1.3); sfx('tick', 0.9); yield 0.2; tw(E, 'go', 1, 0.09, 'in'); sfx('whoosh_f', 0.8); yield 0.09; p.on = false;      // two
    x -= d * 6; A.x = A.px = x; k.cut(A, 'oh_poke', 0.03); k.halt(L); L.x = L.px = x + d * 78; k.go(A, x + d * 5, 0.03); yield 0.03; hit(c, S, d); near(S, 1.35, m); k.play(L, 'y_salute', 0.1, 1, 1); L.flip = d > 0; k.ring(L.x - d * 5, -38, 22, 1, 0.2, 23, 3); sfx('clang', 1.5, 0.7); sfx('stone', 1.4, 0.6); yield 0.02; yield* tableau(S, 0.34);      // exactly between the eyes
    near(S, 1.1, m); k.play(L, 'ou_plank', 0.3, 0, 1); k.play(A, 'oa_count2'); yield 0.2; sfx('land', 0.7); k.shake(2.4); k.puff(L.x + d * 16, d * 60, true); k.puff(L.x + d * 4, -d * 40, true); yield 0.3; k.play(L, 'rise', 0.36); yield 0.32; yield* both(S, d, 0.26);      // like a board
  });

  // The slap of a court of honour, with the open hand, very formal. You go round three times, and he stops you with one finger
  add('S', 'theslap', 'h', function* (c, A, L, d, S, k) {
    var m = S.mid, i, x, t;
    near(S, 1.2, m); k.play(A, 'oa_step'); k.go(A, m - d * 26, 0.3, k.eLin); k.play(L, 'tell_F', 0.2, 0, 3); sfx('step', 0.5); yield 0.16; k.play(L, 'thrust', 0.3); k.go(L, m + d * 31, 0.18, k.eIO); sfx('swing', 1.3, 0.6); yield 0.14; k.play(A, 'oh_slap', 0.2, 0, 0); sfx('clank', 1.4, 0.6); yield 0.08; k.play(L, 'ou_up'); k.go(L, A.x + d * 65, 0.1); yield 0.12;
    k.cut(A, 'oh_slap', 0.05); yield 0.05; hit(c, S, d); sfx('hit', 1.5, 0.8); sfx('clash', 1.6, 0.7); k.ring(L.x - d * 4, -34, 34, 1, 0.2, 23, 4); k.play(L, 'ou_chin', 0.1, 0, 0); L.flip = d > 0; yield 0.02; yield* tableau(S, 0.22);
    x = L.x; k.play(L, 'whirl'); near(S, 1.1, m);
    for (i = 0; i < 9; i++) { t = 0.055 + i * 0.011; L.haste = 0.32 / (t * 3) * 0.34 + 0.35; k.go(L, x + d * (i + 1) * 2.4, t, k.eLin); if (i % 3 === 0) { sfx('whoosh_s', 1.6 - i * 0.09, 0.6); k.ring(L.x, 0, 20 + i, 0.24, 0.2, 23, 2); k.puff(L.x, d * 40, true); } k.spark(L.x + (i & 1 ? 6 : -6), -1, 3, i & 1 ? 0 : PI, 1, 130, 23, 21); if (i === 4) { k.play(A, 'oh_stop', 0.2, 0, 0); k.go(A, x + d * 25 - d * 70, 0.3, k.eIO); } yield t; }
    L.haste = 1; k.play(A, 'oh_stop'); A.t = 120; k.halt(L); L.flip = d > 0; k.play(L, 'stand'); L.x = L.px = A.x + d * 70; sfx('lock', 1.6); sfx('tick', 1); k.hold(0.05); near(S, 1.3, m); yield 0.42;      // thank you
    k.play(L, 'ou_sit', 0.34, 0, 1); k.go(L, L.x + d * 6, 0.2); yield 0.16; sfx('land', 1.1, 0.7); dust(S, L.x, -2, 8); k.play(A, 'oa_salute', 0.4, 0, 1); yield 0.34; k.play(L, 'rise', 0.3); yield 0.28; yield* both(S, d, 0.3);
  });

  // ================================================================ G: his Guard beats your Strike
  // Your blade goes into his open hand like a key into a lock. And he turns it: once, twice
  add('G', 'thekey', 'h', function* (c, A, L, d, S, k) {
    var m = S.mid, x = m - d * 42, X = x + d * 88, i;
    function click(p) { sfx('lock', p); sfx('clank', p * 0.7, 0.9); k.shake(2.6); k.hold(0.05); k.spark(x + d * 58, -34, 10, d > 0 ? 0 : PI, 3, 190, 23, 21); k.ring(x + d * 60, -34, 14, 1, 0.14, 23, 2); }
    near(S, 1.1, m); k.go(A, x, 0.24, k.eIO); k.play(A, 'oh_take', 0.24, 0, 0); k.play(L, 'tell_S', 0.24, 0, 4); k.go(L, X + d * 10, 0.22); yield 0.24; k.cut(L, 'strike', 0.12); k.go(L, X, 0.1, k.eIn); sfx('swing', 0.9); yield 0.06; k.cut(A, 'oh_take', 0.05); yield 0.06;
    k.play(L, 'ou_grip'); L.x = L.px = X; S.st.top = 'r'; H.clang(S, x + d * 60, -34, 0.9); sfx('resist', 0.8, 0.7); near(S, 1.25, m); yield 0.2; for (i = 0; i < 2; i++) { k.go(L, X + d * 2, 0.05); yield 0.06; k.go(L, X, 0.05); sfx('resist', 1.2, 0.4); yield 0.07; }      // it does not come out again
    k.play(A, 'oh_key', 0.1, 0, 0); sfx('silence', 1, 0.6); yield 0.16; k.play(L, 'ou_side'); L.airborne = true; click(0.8); yield 0.2;      // a quarter: you lie in the air
    k.play(A, 'oh_key'); A.t = 90; k.play(L, 'ou_down'); yield 0.05; click(1.1); hit(c, S, d); L.flip = d > 0; k.play(L, 'ou_down'); L.airborne = true; yield 0.02; yield* tableau(S, 0.4);      // half a turn: locked
    near(S, 1.05, m); k.play(A, 'oh_take', 0.12, 1, 1); sfx('lock', 0.7); yield 0.1; k.play(L, 'undone', 0.14, 0, 0); k.lift(L, 0, 0.1, k.eIn); yield 0.1; stand(S, L); k.play(L, 'sink', 0.5, 1, 3); k.play(A, 'oa_out', 0.2, 1, 1); sfx('land', 0.6); k.shake(3); k.puff(L.x - 8, -60, true); k.puff(L.x + 8, 60, true); yield 0.3; k.play(A, 'idle', 0.3); yield 0.14; k.play(L, 'rise', 0.34); yield 0.3; yield* both(S, d, 0.26);
  });

  // He puts a boot on your sword and waits, politely, until you have finished pulling. The fist stops a finger's breadth from your face. The air does not
  add('G', 'thewait', 'h', function* (c, A, L, d, S, k) {
    var m = S.mid, x = m - d * 30, X = x + d * 58, w = { k: 0 }, i;
    S.fx.back.push(function (g, ox, fy) { if (w.k <= 0) return; for (var i = 0; i < 44; i++) { var a = (h(i, 1, 81) - 0.5) * 1.5, r = 10 + 120 * w.k * (0.3 + h(i, 2, 81)), e = r + 34 * (1 - w.k), q = x + d * 60 - ox; Y().seg(g, i % 4 ? BO[5] : BO[3], q + d * M.cos(a) * r, fy - 35 + M.sin(a) * r, q + d * M.cos(a) * e, fy - 35 + M.sin(a) * e, i % 5 ? 1 : 2); } });
    near(S, 1.15, m); k.play(L, 'tell_S', 0.2, 0, 4); k.go(L, X + d * 12, 0.18); yield 0.2; k.cut(L, 'strike', 0.11); k.go(L, X, 0.1, k.eIn); k.play(A, 'oh_stamp', 0.12, 0, 0); k.go(A, x - d * 6, 0.1); sfx('swing', 0.9); yield 0.12;
    k.cut(A, 'oh_stamp', 0.04); k.go(A, x, 0.04); S.st.top = 'r'; yield 0.04; k.play(L, 'ou_stuck'); L.x = L.px = X; sfx('clank', 0.5); sfx('stone', 0.8); sfx('land', 0.6); k.shake(4); k.hold(0.05); H.stone(S, x + d * 26, -2, 9, d); near(S, 1.35, m); yield 0.12;
    for (i = 0; i < 3; i++) { sfx('resist', 0.9 + i * 0.14, 0.5); k.spark(x + d * 30, -2, 3, -PI / 2, 2, 90, 23, 21); yield 0.21; } sfx('tick', 0.6); k.play(L, 'ou_uh'); sfx('silence', 1, 1); yield 0.4;      // are you done?
    k.play(A, 'oh_bolt', 0.06, 0, 0); yield 0.08; k.cut(A, 'oh_bolt', 0.03); k.go(A, x + d * 1, 0.03); L.x = L.px = X + d * 8; k.play(L, 'ou_up', 0.06, 1, 1); yield 0.04; near(S, 1.6, m + d * 10); k.kick(d * 3, 0); sfx('whoosh_f', 0.4, 0.8); yield 0.03; yield* tableau(S, 0.42);      // nothing happens
    w.k = 0.01; tw(w, 'k', 1, 0.4, 'out'); hit(c, S, d); L.flip = d > 0; near(S, 1, m + d * 4); sfx('door_burst', 0.6); sfx('gust', 0.5); k.shake(6); k.play(L, 'skid'); L.skid = 0.5; k.go(L, X + d * 44, 0.46, k.eOut); k.play(A, 'oh_bolt', 0.4, 2, 2); for (i = 0; i < 5; i++) { k.puff(L.x - d * 8, d * 120, i & 1); dust(S, L.x, -26, 4, 1.2); yield 0.09; } w.k = 0;
    k.play(L, 'ou_sit', 0.3, 0, 1); sfx('land', 1, 0.5); k.play(A, 'oa_salute', 0.4, 0, 1); sfx('clank', 1.1, 0.5); yield 0.42; k.play(L, 'rise', 0.3); yield 0.24; yield* both(S, d, 0.34);
  });

  // ================================================================ F: his Feint beats your Guard
  // The white glove of the hand he no longer has. x y where it touches the floor, m: 0 it lies there, 1 it stands on its fingers, 2 a fist, 3 it falls like a leaf; f its way, z how large
  function glove(B, x, y, m, t, f, z) {
    var w = function (i) { return m === 1 ? M.sin(t * 15 + i * 1.7) * 0.16 : 0; }, q = { x: x, y: y, s: z, d: f, m: z < 1 ? [INK, BO[3], BO[5], BO[5], BO[5]] : LINEN, seed: 60, a: PI / 2, th: [-1.1, 0.9, 0.5], f: [0, 1, 2, 3].map(function (i) { return [(i - 1.5) * 0.24 + w(i), 0.92 - M.max(0, w(i)), 0.12]; }) };
    if (m === 0) { q.a = f > 0 ? 0.06 : PI - 0.06; q.x -= f * 18 * z; q.y -= 5 * z; q.th = [-0.7, 0.8, 0.5]; q.f = [[-0.06, 0.9, 0.12], [0, 0.95, 0.1], [0.05, 0.9, 0.1], [0.1, 0.85, 0.1]]; } else if (m === 1) q.y -= 40 * z; else if (m === 2) { q.a = f > 0 ? -0.5 : PI + 0.5; q.x -= f * 14 * z; q.th = [-0.1, 0.8, 0.9]; q.f = [[0, 0.62, 1.5], [0, 0.62, 1.5], [0, 0.6, 1.5], [0, 0.6, 1.5]]; } else { q.a = PI / 2 + M.sin(t * 9) * 1.1; q.y -= 24 * z; }
    B.limb([q.x - M.cos(q.a) * 9 * z, q.y - M.sin(q.a) * 9 * z, 9.4 * z, q.x, q.y, 8 * z], LINEN, { seed: 61, dry: 0.6 }); Y().hand(q);
  }
  // He throws you the glove, as it is done. You look at it. It looks at you
  add('F', 'theglove', '', function* (c, A, L, d, S, k) {
    var m = S.mid, q = { on: false, x: 0, y: 0, m: 3, f: -d }, X = m + d * 30, E = { m: 0, z: 0 }, p, i;
    S.fx.front.push(function (g, ox, fy) { var B = Y().brush && Y().brush(); if (!q.on || !B) return; B.wet(R.Engine.H); glove(B, q.x - ox, fy + q.y + 1, q.m, S.st.clock, q.f, 0.52); B.lay(g); });
    p = page(S, function (g, HH, B) { var y = HH * 0.66, i, z = E.z; dark(g, HH, 171); for (i = 0; i < 60; i++) Y().fill(g, SL[i % 3 ? 1 : 3], h(i, 1, 172) * 190 - 9, y + 3 + 60 * h(i, 2, 172) * h(i, 2, 172), 5 + 18 * h(i, 3, 172), 1); B.wet(HH); glove(B, 90, y + (E.m === 2 ? -44 + 10 * z : 4), E.m, S.st.clock, d, 2 + 1.5 * z); B.lay(g); });
    near(S, 1.2, m); k.play(L, 'guard', 0.24, 0, 2); k.go(L, X, 0.2); k.play(A, 'oh_let'); k.go(A, m - d * 40, 0.2); yield 0.24; q.on = true; q.x = A.x + d * 25; q.y = -38; tw(q, 'x', X - d * 19, 0.52, 'lin'); tw(q, 'y', 0, 0.52, 'in'); sfx('curtain', 2, 0.4); yield 0.52; q.m = 0; sfx('land', 1.7, 0.5); dust(S, q.x, -1, 5, 0.4); near(S, 1.4, m); yield 0.2;
    k.play(L, 'ou_peek', 0.3, 0, 1); yield 0.22; sfx('silence', 1, 0.8); k.play(L, 'ou_bent', 0.34, 0, 1); near(S, 1.6, m + d * 8); yield 0.34; p.on = true; sfx('silence', 1, 1); yield 0.3; E.m = 1; k.shake(1); sfx('tick', 1.6); for (i = 0; i < 4; i++) { sfx('step', 2 + i * 0.1, 0.4); yield 0.1; } E.m = 2; sfx('resist', 1.8, 0.6); yield 0.12; tw(E, 'z', 1, 0.09, 'in'); sfx('whoosh_f', 1.4, 0.7); yield 0.09; p.on = false;      // it gets up
    q.m = 2; q.y = -1; yield 0.05; S.st.top = 'p'; tw(q, 'x', X - d * 9, 0.05, 'in'); tw(q, 'y', -14, 0.05, 'in'); yield 0.05; hit(c, S, d); k.play(L, 'ou_chin', 0.06, 0, 0); L.airborne = true; L.y = -17; L.flip = d > 0; q.x = X - d * 6; q.y = -32; k.ring(q.x, -30, 24, 1, 0.18, 23, 3); sfx('hit', 1.2, 0.8); sfx('clang', 1.3, 0.5); yield 0.02; yield* tableau(S, 0.3);
    near(S, 1.1, m); k.play(L, 'flung'); k.hop(L, X + d * 22, 26, 0.42); L.trail = 0.3; tw(q, 'y', 0, 0.26, 'in'); yield 0.26; q.m = 1; q.f = d; tw(q, 'x', A.x + d * 10, 0.5, 'lin'); for (i = 0; i < 2; i++) { sfx('step', 1.9 + i * 0.1, 0.35); yield 0.08; }      // and trots home
    stand(S, L); k.play(L, 'slam', 0.24, 1, 4); sfx('land', 0.7); k.shake(3); k.puff(L.x, d * 60, true); for (i = 0; i < 4; i++) { sfx('step', 2 + (i & 1) * 0.1, 0.35); yield 0.085; } k.play(A, 'oh_let', 0.2, 1, 1); q.m = 3; tw(q, 'y', -34, 0.14, 'out'); tw(q, 'x', A.x + d * 20, 0.14); yield 0.15; q.on = false; sfx('clank', 1.6, 0.4); k.play(A, 'oa_fold'); k.play(L, 'rise', 0.3); yield 0.26; yield* both(S, d, 0.24);
  });

  // He knocks on your guard, twice, as one does. You open
  add('F', 'knocks', '', function* (c, A, L, d, S, k) {
    var m = S.mid, X = m + d * 34, i;
    near(S, 1.2, m); k.play(L, 'guard', 0.24, 0, 2); k.go(L, X, 0.2); yield* walk(S, A, X - d * 70, 0.36); near(S, 1.4, m + d * 4);
    for (i = 0; i < 2; i++) { k.cut(A, 'oh_knock', 0.09); yield 0.09; sfx('clank', 1.5, 0.8); sfx('land', 1.8, 0.7); L.skid = 0; k.go(L, X + d * 1.6, 0.04); k.spark(X - d * 13, -34, 3, d > 0 ? PI : 0, 1.6, 90, 23, 21); k.ring(X - d * 12, -34, 9, 1, 0.12, 23, 2); yield 0.05; k.go(L, X, 0.08); yield 0.13; }
    k.play(A, 'oa_fold'); sfx('silence', 1, 0.7); yield 0.42; k.play(L, 'ou_open', 0.3, 0, 1); k.go(L, X - d * 2, 0.3); sfx('door_burst', 2.4, 0.15); sfx('resist', 0.5, 0.3); yield 0.46;      // yes?
    k.play(A, 'oh_flick', 0.1, 0, 0); near(S, 1.7, m + d * 14); sfx('clank', 2, 0.4); yield 0.2; k.cut(A, 'oh_flick', 0.02); yield 0.02; hit(c, S, d); k.play(L, 'ou_chin', 0.05, 0, 0); L.flip = d > 0; sfx('lock', 2); sfx('clang', 1.7, 0.7); k.ring(L.x - d * 5, -36, 18, 1, 0.16, 23, 3); yield 0.02; yield* tableau(S, 0.3);
    near(S, 1.1, m + d * 4); L.flip = d < 0; for (i = 0; i < 4; i++) { k.play(L, 'stagger', 0.2, i & 1, 1 + (i & 1)); k.go(L, L.x + d * (9 - i), 0.12, k.eOut); sfx('step', 1.3 - i * 0.12, 0.6); if (i === 1) k.play(A, 'oh_flick', 0.3, 2, 2); yield 0.12; } k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'oa_salute', 0.3, 0, 1); sfx('guard_up', 1.2, 0.5); yield 0.34;      // and shut the door again, too late
    yield* both(S, d, 0.34);
  });

  // He points up. You look: the judge points at you. Then the seal comes down on it
  add('F', 'sealed', 'h', function* (c, A, L, d, S, k) {
    var m = S.mid, X = m + d * 42, i;
    near(S, 1.1, m); k.play(L, 'guard', 0.24, 0, 2); k.go(L, X, 0.24); k.play(A, 'oh_there'); k.go(A, m - d * 26, 0.2, k.eIO); sfx('clank', 1.2, 0.7); yield 0.24; if (R.OathKit && R.OathKit.point) R.OathKit.point(S, L === S.P ? 'p' : 'r'); near(S, 1, 180); yield 0.24; k.play(L, 'ou_up'); sfx('stone', 0.6, 0.6); yield 0.52;
    sfx('tick', 0.5); k.play(A, 'oh_seal', 0.14, 0, 0); k.go(A, X - d * 50, 0.22, k.eIO); A.trail = 0.2; near(S, 1.35, m); yield 0.22; k.cut(A, 'oh_seal', 0.05); S.st.top = 'r'; sfx('whoosh_f', 0.6); yield 0.05;
    hit(c, S, d); L.flip = d > 0; k.play(L, 'ou_flat'); sfx('seal', 0.7); sfx('land', 0.4); sfx('big_bell', 0.9, 0.5); k.shake(6); k.kick(0, 6); k.ring(X, 0, 60, 0.22, 0.3, 23, 4); H.stone(S, X, -2, 14, d); H.stone(S, X, -2, 14, -d); for (i = -1; i < 2; i += 2) k.puff(X + i * 10, i * 100, true); yield 0.1; yield* tableau(S, 0.36);
    if (S.o.point) S.o.point = null; sfx('stone', 0.45, 0.6); near(S, 1.1, m); k.play(A, 'oh_seal', 0.24, 1, 1); yield 0.2; k.play(A, 'idle', 0.3); dust(S, X, -8, 8, 0.6); yield 0.24; k.play(L, 'ou_bent', 0.24, 1, 0); yield 0.16; k.play(L, 'rise', 0.3); yield 0.26; yield* both(S, d, 0.3);      // approved
  });

  // ================================================================ coming in
  // Three stone fingers, lit one after the other. A fist. It turns over, and opens, and somebody has been kneeling in it
  function* enter(S) {
    var k = S.kit, st = S.st, o = S.o, P = S.P, V = S.V, cam = st.cam, b0 = st.each, i, seat = { on: false, y: 0 };
    st.each = function (dt) { if (b0) b0(dt); if (seat.on) { V.airborne = true; V.y = seat.y; V.x = V.px = seat.x; } };
    try {
      P.free = V.free = true; P.hidden = V.hidden = true; cam.hold = cam.foc = 180; cam.zf = 1; cam.zt = 1; cam.fast = 6; o.dim = 0.86; o.chalk = 0; o.lit = 0; o.fingers = 3; o.paid = 3; o.point = null; sfx('silence', 1, 1); yield 0.55;
      for (i = 1; i < 4; i++) { sfx('candle_out', 0.7 + i * 0.12, 0.7); sfx('tick', 0.5 + i * 0.08, 0.8); o.lit = i; yield i < 3 ? 0.46 : 0.6; }
      delete o.lit; sfx('big_bell', 0.45, 0.6); tw(o, 'dim', 0, 1, 'io'); P.hidden = false; P.flip = false; P.x = P.px = 92; o.fingers = 0; o.paid = 0; k.shake(1.5); yield* walk(S, P, 118, 0.7);
      k.play(P, 'ou_up'); sfx('stone', 0.32, 1); o.hand.sit = 0; tw(o.hand, 'sit', 1, 0.9, 'io'); k.shake(2); yield 0.5; V.flip = true; seat.x = 182; seat.y = -58; seat.on = true; k.play(V, 'oa_kneel'); V.hidden = false; V.white = 0; yield 0.44; sfx('land', 0.4, 0.8); k.shake(3); yield 0.5;      // the hand lies open
      sfx('clank', 0.7); k.play(V, 'idle', 0.4); tw(seat, 'y', -72, 0.4, 'io'); yield 0.75; k.play(V, 'oa_fold'); sfx('step', 0.5); tw(seat, 'y', -84, 0.2, 'out'); tw(seat, 'x', 213, 0.52, 'io'); yield 0.2; tw(seat, 'y', 0, 0.32, 'in'); yield 0.33; seat.on = false; stand(S, V); k.play(V, 'oh_stamp', 0.2, 1, 2); sfx('land', 0.55); sfx('clank', 0.6); k.shake(3); k.puff(V.x - 8, -60, true); k.puff(V.x + 8, 60, true); yield 0.3;      // down off the thumb, as off a throne
      tw(o.hand, 'sit', 0, 1, 'io'); sfx('stone', 0.36, 1); k.play(V, 'oa_step'); yield 0.3; k.play(P, 'walk'); k.go(P, 147, 0.66, k.eLin); sfx('step', 0.9, 0.5); yield 0.7; k.play(P, 'stand');
      near(S, 1.25, 180); k.play(V, 'oa_salute'); sfx('clang', 0.6, 0.7); sfx('clank', 0.8); yield 0.5; k.play(P, 'y_salute'); sfx('draw', 1.2, 0.5); yield 0.55; k.play(V, 'idle', 0.3); sfx('stone', 0.6, 0.6); yield 0.35;
    } finally { st.each = b0 || null; delete o.lit; delete o.hand.sit; o.dim = 0; o.fingers = 0; o.paid = 0; o.chalk = 1; P.hidden = V.hidden = P.free = V.free = false; stand(S, P); stand(S, V); P.x = P.px = 147; V.x = V.px = 213; P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6; }
  }

  // ================================================================ how you lose
  // The thumb goes down. You hold the stone up for as long as you can. He chalks you up with the others
  function* lost(S) {
    var k = S.kit, st = S.st, o = S.o, P = S.P, V = S.V, cam = st.cam, sc = R.Scenes.nfight, E = null, T = 0, B0 = R.OathKit || {}, i, x, hem = 0, f0 = st.front, e0 = st.each, n;
    function mine() { return R.Scenes.nfight && R.Scenes.nfight.stage === S && S.o === o; }
    st.each = function (dt) { if (!mine()) { st.each = e0 || null; return; } T += dt; };
    st.front = function (g, ox, fy) {
      if (!mine()) { st.front = f0 || null; return; } var B = Y().brush && Y().brush(), i, j, a; if (E && B) { E.f(g, R.Engine.H, B); return; }
      if (hem) for (i = 0; i < 17; i++) { a = M.sin(T * 5 - i * 0.5) * i * 0.12; j = 6 - i * 0.2; Y().fill(g, INK, hem - n * i - 1 - ox, fy - j + a - 1, 3, j + 2); Y().fill(g, WO[i % 5 === 3 ? 1 : i & 2 ? 3 : 2], hem - n * i - ox, fy - j + a, 1, j); } if (f0) f0(g, ox, fy);
    };
    // the fist of the judge: q 0 the thumb lies level, 1 it points at the floor
    function thumb(q) {
      return function (g, HH, B) {
        var u = q.u, t = PI / 2 * (1 + u), c = M.cos(t), s = M.sin(t), X = 96 - 8 * u, Yy = HH * 0.4 + M.sin(T * 1.7) * 1.2, z = 1.12, i; dark(g, HH, 141); for (i = 0; i < 90 * (1 - u); i++) Y().fill(g, BO[i % 4 ? 2 : 4], h(i, 1, 142) * 180, HH * 0.04 + (i % 9) * HH * 0.075 + 4 * h(i, 2, 142), 1, 5 + 4 * h(i, 3, 142));      // the lights of the hall go out with it
        function P2(a) { var r = [], j; for (j = 0; j < a.length; j += 3) r.push(X + (a[j] * c - a[j + 1] * s) * z, Yy + (a[j] * s + a[j + 1] * c) * z, a[j + 2] * z); return r; }
        B.wet(HH); for (i = 3; i >= 0; i--) B.limb(P2([44 + i * 34, i, 26 + i * 3, 74 + i * 34, i + 1, 28 + i * 3]), ROCK, { seed: 150 + i, dry: 0.3, lit: -0.1 }); B.limb(P2([10, -20, 26, 14, 24, 25, 30, -14, 24, 34, 18, 23]), ROCK, { seed: 151, k: 10, dry: 0.3 });
        for (i = 0; i < 4; i++) B.limb(P2([20, -27 + i * 18, 12.6, -20, -26 + i * 17, 12.8, -20, -26 + i * 17, 12.8, -29, -25 + i * 17, 10]), ROCK, { seed: 152 + i * 4, k: 3, dry: 0.3, lit: 0.04 + i * 0.03 });
        B.limb(P2([22, -36, 16, 10, -62, 15, 10, -62, 14.4, 13, -98, 11]), ROCK, { seed: 190, k: 3, dry: 0.3, lit: 0.1 }); function cut(a, w, c0) { a = P2(a); B.dash(a[0], a[1], a[3], a[4], w, c0 || INK, 0.12, a[0] | 0); } cut([-3, -62, 1, 24, -60, 1], 3); cut([16, -96, 1, 20, -86, 1], 3); for (i = 0; i < 4; i++) { cut([2, -34 + i * 17, 1, 3, -20 + i * 17, 1], 2); cut([-26, -20 + i * 17, 1, -16, -20 + i * 17, 1], 2); }
        for (i = 0; i < 40; i++) { c = c; var a = h(i, 1, 144) * 150 - 24, e = h(i, 2, 144) * 58 - 30; cut([a, e, 1, a + 3 + 5 * h(i, 3, 144), e + 4, 1], 1.5, i % 3 ? BO[1] : BO[2]); } for (i = 0; i < 9; i++) cut([38 + i * 8 + 5 * (i & 1), -14 + i * 3, 1, 46 + i * 8 + 5 * (~i & 1), -11 + i * 3, 1], 2); B.lay(g);
        for (i = 0; i < 26; i++) Y().fill(g, BO[3 + (i & 1)], X + (h(i, 1, 143) - 0.5) * 110, (Yy + 30 + h(i, 2, 143) * HH + T * 190 * (0.5 + h(i, 3, 143))) % HH, 1 + (i % 3 === 0), 1 + (i % 4 === 0));
      };
    }
    // the outside of the stone, and what is written there. q.u your stroke, q.w how far he has tidied the row
    function wall(q) {
      return function (g, HH, B) {
        var i, j, X, Yy, u = q.u, top = HH * 0.36, br = M.sin(T * 2.2) * 1.2, tx, ty, fl = Y().fill, v = R.Grit.beat() % 3; fl(g, BO[1], 0, 0, 180, HH); for (i = 0; i < 180; i += 3) { j = 26 + 9 * h(i >> 3, 1, 162) + 4 * h(i, v, 162); fl(g, INK, i, 0, 3, j); fl(g, BO[4], i, j, 3, 2); }
        for (i = 0; i < 420; i++) { X = h(i, 1, 167) * 190 - 8; Yy = 36 + h(i, 2, 167) * HH; j = 4 + 11 * h(i, 3, 167); if (h(i, v, 168) > 0.12) for (var e = 0; e < j; e += 2) fl(g, i % 11 === 0 ? BO[3] : h(i, 4, 167) * HH < Yy * 0.9 ? INK : i & 1 ? BO[0] : BO[2], X + e, Yy - e * 0.5, 2, i % 5 ? 1 : 2); } for (i = 0, X = 150; i < HH; i += 2) { X += (h(i, 1, 169) - 0.52) * 5; fl(g, INK, X, i, 3, 2); if (h(i, 2, 169) > 0.4) fl(g, BO[4], X + 3, i, 1, 2); }
        for (j = 0; j < 4; j++) for (i = 0; i < 9; i++) { if (j === 1 && i > 4 || h(i, j, 163) < 0.08) continue; X = 12 + i * 18 + 4 * h(i, j, 164); Yy = HH * 0.13 + j * 40 + (j > 1 ? 30 : 0); Y().chalk(g, X + 2, Yy, X - 1 + 3 * h(i, j, 165), Yy + (j === 1 ? 44 : 27), j === 1 ? 4 : 3, 1, i + j * 9, j === 1 ? BO[5] : BO[3]); }      // all the others
        X = 106; Yy = HH * 0.13 + 40; if (u > 0) Y().chalk(g, X + 2, Yy, X - 1, Yy + 46, 5, u, 77, BO[5]); tx = X + (q.w > 0 ? -104 + 150 * q.w : 2 - 3 * u); ty = Yy + (q.w > 0 ? 52 : 46 * u) + br;
        B.wet(HH); B.limb([tx + 52, ty + 44, 15, tx + 150, ty + 118, 27], PLATE, { seed: 180, dry: 0.8 }); for (i = 0; i < 3; i++) B.dash(tx + 78 + i * 18, ty + 46 + i * 14, tx + 62 + i * 18, ty + 74 + i * 14, 3, INK, 0.05, i);
        Y().hand({ x: tx + 46, y: ty + 38, a: PI + 0.68, s: 1.7, d: 1, m: PLATE, seed: 181, box: 1, th: q.w > 0 ? [-0.2, 0.6, 0.4] : [-0.5, 0.95, 0.3], f: q.w > 0 ? [[0, 0.8, 0.1], [0, 0.8, 0.1], [0, 0.8, 0.1], [0, 0.8, 0.1]] : [[-0.05, 0.86, 0.12], [0.06, 0.6, 0.9], [0.1, 0.5, 1.3], [0.16, 0.46, 1.4]] }); if (!(q.w > 0)) B.limb([tx + 1, ty, 3, tx + 9, ty + 7, 3.4], MASK, { seed: 4 }); B.lay(g);
        for (i = 0; i < 16; i++) if (u > 0 && u < 1 || q.w > 0 && q.w < 1) Y().fill(g, BO[5], tx + (h(i, 1, 166) - 0.5) * 24, ty + ((h(i, 2, 166) * 60 + T * 80) % 60), 1, 1 + (i % 5 === 0));
      };
    }
    if (B0.stand) B0.stand(S); if (sc) { sc.hud = false; sc.line = null; } S.busy = true; P.free = V.free = true; stand(S, P); stand(S, V); P.hidden = V.hidden = false; P.flip = V.x < P.x; V.flip = !P.flip; cam.hold = 180; cam.zf = 1; cam.fast = 5; o.hand.y = 0; o.hand.k = 0; o.hand.x = 180;
    n = P.flip ? 1 : -1; k.play(P, 'ou_up'); k.play(V, 'oa_fold'); sfx('silence', 1, 1); yield 0.4; o.fingers = 0; sfx('stone', 0.36, 0.9); yield 0.5;
    i = { u: 0 }; E = { f: thumb(i) }; sfx('silence', 1, 1); yield 0.5; tw(i, 'u', 1, 0.95, 'io'); sfx('stone', 0.28, 1); for (x = 0; x < 4; x++) { sfx('stone', 0.4 - x * 0.03, 0.6); k.shake(1.4); yield 0.24; } sfx('big_bell', 0.4, 1); sfx('land', 0.35, 1); k.shake(5); yield 0.42;      // down
    E = null; x = 180 + n * 20; k.play(V, 'oa_step'); k.go(V, 180 - n * 58, 1, k.eLin); k.play(P, 'ou_up'); P.x = P.px = x; o.hand.k = 1; tw(o.hand, 'x', x, 0.5, 'io'); sfx('stone', 0.3, 1); yield 0.5; sfx('whoosh_f', 0.35, 0.9); tw(o.hand, 'y', 0.5, 0.16, 'in'); yield 0.1; k.play(P, 'ou_atlas0'); yield 0.06; k.shake(6); k.kick(0, 5); k.hold(0.06); sfx('land', 0.4); sfx('resist', 0.6); H.stone(S, x, -2, 14, 1); H.stone(S, x, -2, 14, -1); k.play(V, 'oa_fold'); near(S, 1.12, 180); yield 0.7;      // you hold it
    for (i = 1; i < 4; i++) { tw(o.hand, 'y', [0, 0.63, 0.78, 0.9][i], 0.12, 'in'); k.play(P, 'ou_atlas' + i); sfx('crack', 0.8 - i * 0.12, 0.9); sfx('stone', 0.6 - i * 0.07, 0.8); k.shake(2.4 + i); k.kick(0, 3); H.stone(S, x, 0, 7, i & 1 ? 1 : -1); yield 0.13; for (var j = 0; j < 4 - i; j++) { sfx('resist', 0.6 + j * 0.1 - i * 0.05, 0.4); k.shake(0.8); dust(S, x + (j - 1) * 14, -34 + i * 7, 3, 0.4); yield 0.15; } }      // stone by stone
    sfx('silence', 1, 1); yield 0.22; tw(o.hand, 'y', 1, 0.07, 'in'); yield 0.07; P.hidden = true; hem = x - n * 50; near(S, 1, 180); sfx('final_blow', 0.5, 1); sfx('big_bell', 0.32, 1); k.shake(9); k.kick(0, 8); o.broken = M.max(o.broken, 1); for (i = 0; i < 4; i++) k.puff(x + (i - 1.5) * 24, (i - 1.5) * 80, true); H.stone(S, x - 40, -4, 14, -1); H.stone(S, x + 40, -4, 14, 1); yield 0.8;
    yield* walk(S, V, x - n * 76, 0.5); k.play(V, 'oa_out'); yield 0.24; i = { u: 0, w: 0 }; E = { f: wall(i) }; o.dim = 1; yield 0.34; tw(i, 'u', 1, 0.34, 'io'); sfx('string', 1.7, 0.6); sfx('candle_out', 2.2, 0.8); yield 0.62; i.w = 0.01; tw(i, 'w', 1, 0.62, 'io'); sfx('curtain', 1.8, 0.5); yield 0.72;      // one more. And the row is straight again
    E = null; o.dim = 0; o.hand.x = x + 0.5; k.play(V, 'oa_salute'); sfx('clank', 0.7); yield 0.9; V.flip = !V.flip; sfx('step', 0.5); tw(o, 'dim', 0.62, 2.2, 'lin'); near(S, 1.1, x - n * 14); cam.fast = 1.5; yield* walk(S, V, V.x - n * 56, 1.7); V.hidden = true; sfx('tick', 0.5, 0.6); yield 0.5;
  }
  F.on(ID, { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
