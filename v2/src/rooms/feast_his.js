// SHOW ME MY RIVAL 2.0 - the Feast: the blows HE lands, the three ties, and how you lose. The stage's words: v2/show/scenes/_stage7.js; the table and all that is on it: R.FeastKit, feast_place.js.
// He is polite, and he is at his own table. Seated ('feast') only his arms work and the chair slides by itself; when the chair has fallen ('feast2') he is small, quick, ashamed and mean.
// One cell has three moves: one of the seated host, a heavy one that both can do in their own way, one that only the small one does. What the pick chooses is turned into one that fits his body (add).
(function (R) {
  'use strict';
  if (!R.Fort || !R.FeastKit || !R.Rig7) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, K = R.FeastKit, G = R.Rig7, Q = R.Pal.R7;
  var S, k, P, V, o, acts = [];                                      // the move that is on: stage, kit, you, him, the options, what runs beside it
  function sfx(n, p, v) { H.sfx(n, p, v); }
  function lend(s) { S = s; k = s.kit; P = s.P; V = s.V; o = s.o; acts = []; }
  function run(dt) { for (var i = acts.length - 1; i >= 0; i--) if (acts[i] && acts[i](dt) === false) acts.splice(i, 1); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ================================================================ bodies of this file
  function mix(a, b) { var r = {}, i; for (i in a) r[i] = a[i]; for (i in b) r[i] = b[i]; return r; }
  function clip(n, dur, opt, he, you) { opt.quiet = opt.quiet !== false; G.clip(n, dur, opt); G.POSE.rival[n] = he || [G.POSE.rival.stand[0]]; G.POSE.player[n] = you || [G.POSE.player.idle[0]]; }
  // seated: the hips stay in the chair
  function p(q) { return mix({ h: [-3, 35], n: [-2, 61], b: 0.3, f: [17, 0], g: [8, 0], k: [1, 1], e: -1, oe: -1, of: 1, l: 20, a: [27, 40], s: -24, o: [18, 50], u: [82, 0, 1, 0], r: 0 }, q); }
  // the fork with a guest on it: up, before the mask, turned, no; and away with it
  clip('fe_lift', [90, 130, 260, 200, 90, 90, 220], { fast: 0.08 }, [p({ h: [3, 34], n: [15, 56], b: -2, a: [6, 32], s: -80, o: [48, 34], u: [4, 0, 1, 0], r: -14 }), p({ n: [-4, 60], b: 1.4, a: [16, 38], s: -50, o: [38, 56], u: [30, 0, 1, 0], y: 10, r: 8 }),
    p({ n: [-6, 60], b: 2, a: [18, 40], s: -40, o: [30, 62], u: [38, 0, 1, 0], r: 14 }), p({ n: [3, 60], b: -1, a: [20, 40], s: -36, o: [31, 62], u: [37, 0, 1, 0], r: -8, t: -14 }), p({ n: [1, 60], a: [20, 40], s: -36, o: [30, 62], u: [39, 0, 1, 0], r: 12, y: -26 }), p({ n: [1, 60], a: [20, 40], s: -36, o: [30, 62], u: [38, 0, 1, 0], r: 12, y: 26 }), p({ n: [-3, 61], b: 1, a: [20, 42], s: -30, o: [28, 64], u: [44, 0, 1, 0], r: 6 })]);
  clip('fe_fling', [110, 60, 260, 240], { contact: 1, fast: 0.05 }, [p({ n: [-12, 59], b: 3, a: [12, 40], s: -60, o: [14, 72], oe: 1, u: [58, 0, 1, 0], r: 16 }), p({ h: [3, 34], n: [16, 56], b: -2.4, a: [-6, 40], s: 200, o: [46, 54], u: [6, 0, 1, 0], r: -16 }), p({ h: [4, 34], n: [19, 53], b: -3, a: [-8, 42], s: 196, o: [46, 34], u: [-14, 0, 1, 0], r: -22 }), p({ n: [6, 59], a: [16, 40], s: -40, o: [34, 44], u: [20, 0, 1, 0], r: -8 })]);
  clip('fe_nudge', [120, 80, 260], { contact: 1, fast: 0.07 }, [p({ n: [-3, 60], a: [20, 40], s: -40, o: [16, 30], oe: 1, u: [-14, 0, 1, 0], r: 4 }), p({ h: [2, 34], n: [12, 57], b: -1.6, a: [14, 40], s: -50, o: [44, 18], u: [-12, 0, 1, 0], r: -16 }), p({ n: [4, 60], a: [20, 40], s: -40, o: [30, 26], u: [-6, 0, 1, 0], r: 8 })]);
  clip('fe_toss', [110, 60, 240], { contact: 1, fast: 0.06 }, [p({ n: [-6, 60], b: 1.6, a: [26, 36], s: -20, o: [4, 40], u: [0, 1, 1, 0], r: 8 }), p({ n: [6, 60], b: -1, a: [10, 38], s: 10, o: [44, 58], fg: 1, u: [0, 1, 1, 0], r: -6 }), p({ n: [8, 59], b: -1, a: [2, 38], s: 12, o: [38, 50], fg: 1, u: [0, 1, 1, 0], r: -8 })]);
  clip('fe_stuck', [160, 160], { loop: true, fast: 0.08 }, [p({ h: [-2, 34], n: [-9, 58], b: 2.6, a: [33, 27], s: -34, o: [30, 30], u: [0, 1, 1, 0], r: 14 }), p({ h: [-2, 34], n: [-13, 56], b: 3, a: [30, 27], s: -36, o: [27, 30], u: [0, 1, 1, 0], r: 20 })]);
  clip('fe_palm', [100, 60, 700], { contact: 1, fast: 0.05 }, [p({ n: [-3, 60], a: [0, 36], s: 204, o: [18, 44], fg: 1, u: [0, 1, 1, 0], r: 6 }), p({ h: [1, 34], n: [9, 57], b: -1.4, a: [-12, 36], s: 204, o: [46, 22], fg: 1, u: [0, 1, 1, 0], r: -10 }), p({ h: [1, 34], n: [6, 58], b: -1, a: [-14, 36], s: 206, o: [44, 22], fg: 1, u: [0, 1, 1, 0], y: 16, r: 10 })]);
  // the lid in his hand, and a man who eats
  clip('fe_cover', [380, 380, 90, 500], { contact: 2, fast: 0.14 }, [p({ n: [-6, 61], b: 1.6, a: [22, 42], s: -26, o: [20, 86], oe: 1, u: [0, 1, 1, 0], r: 10 }), p({ n: [1, 61], a: [18, 40], s: -30, o: [40, 78], u: [0, 1, 1, 0], r: -10, t: -12 }), p({ h: [2, 34], n: [14, 56], b: -2, a: [6, 40], s: -50, o: [46, 47], u: [0, 1, 1, 0], r: -20 }), p({ h: [2, 34], n: [11, 58], b: -1.6, a: [10, 40], s: -46, o: [44, 47], u: [0, 1, 1, 0], r: -14 })]);
  clip('fe_eat', [420, 220, 300, 360], { loop: true, fast: 0.2 }, [p({ n: [4, 59], b: -1, a: [30, 24], s: -30, o: [32, 32], u: [-40, 0, 1, 0], r: -14 }), p({ n: [6, 58], b: -1.4, a: [33, 23], s: -26, o: [33, 31], u: [-42, 0, 1, 0], r: -16 }), p({ n: [2, 60], a: [29, 26], s: -28, o: [26, 52], u: [150, 0, 1, 0], r: 2 }), p({ n: [-2, 61], b: 0.6, a: [28, 28], s: -28, o: [25, 54], u: [152, 0, 1, 0], r: 12 })]);

  // small: on his feet
  function q2(q) { return mix({ h: [0, 14], n: [1, 24], f: [6, 0], g: [-6, 0], a: [8, 14], s: 20, o: [4, 14], u: [30, 0, 1, 0], of: 1, r: 0 }, q); }
  clip('fs_dive', [90, 90, 90], { fast: 0.05 }, [q2({ h: [-3, 10], n: [2, 19], b: -2, a: [10, 8], o: [12, 6], u: [0, 1, 1, 0], r: -20 }), q2({ h: [-2, 8], n: [9, 10], b: -2, f: [-8, 4], g: [-14, 1], a: [18, 5], s: 0, o: [19, 8], u: [0, 1, 1, 0], r: -40 }), q2({ h: [0, 4], n: [11, 4], b: 0, f: [-12, 5], g: [-15, 2], a: [21, 2], s: 0, o: [21, 4], u: [0, 1, 1, 0], r: -60 })]);
  clip('fs_loaf', [100, 80, 400], { contact: 1, fast: 0.05 }, [q2({ h: [-1, 12], n: [0, 21], a: [9, 20], s: 200, sb: 1, o: [11, 19], u: [0, 1, 1, 0], r: -14 }), q2({ h: [-2, 10], n: [-1, 19], b: 1, f: [8, 0], g: [-8, 0], a: [13, 25], s: 200, sb: 1, o: [15, 23], u: [0, 1, 1, 0], r: -30 }), q2({ h: [-2.4, 9.6], n: [-1.4, 18.4], b: 1, f: [8, 0], g: [-9, 0], a: [13, 24], s: 200, sb: 1, o: [15, 22], u: [0, 1, 1, 0], r: -34 })]);
  clip('fs_club', [120, 60, 260], { contact: 1, fast: 0.04 }, [q2({ h: [-2, 14], n: [-3, 24], b: 2, a: [-6, 34], s: 160, o: [-4, 36], u: [0, 1, 1, 0], r: 14 }), q2({ h: [3, 11], n: [8, 19], b: -2, f: [10, 0], g: [-9, 0], a: [19, 17], s: -20, o: [20, 18], u: [0, 1, 1, 0], r: -20 }), q2({ h: [3, 10], n: [9, 17], b: -2.4, f: [10, 0], g: [-9, 0], a: [18, 10], s: -30, o: [19, 10], u: [0, 1, 1, 0], r: -26 })]);
  clip('fs_toss', [90, 60, 200], { contact: 1, fast: 0.05 }, [q2({ n: [-3, 24], b: 1.4, a: [6, 12], s: -30, o: [-9, 20], u: [0, 1, 1, 0], r: 8 }), q2({ h: [2, 13], n: [6, 22], b: -1, a: [2, 12], s: 190, o: [18, 26], fg: 1, u: [0, 1, 1, 0], r: -8 }), q2({ h: [2, 12.6], n: [7, 21], b: -1.4, a: [0, 12], s: 190, o: [15, 18], fg: 1, u: [0, 1, 1, 0], r: -10 })]);
  clip('fs_hood', [90, 80, 240], { contact: 1, fast: 0.05 }, [q2({ h: [0, 15], n: [3, 26], a: [2, 12], s: -40, o: [13, 31], fg: 1, u: [0, 1, 1, 0], r: 10 }), q2({ h: [-2, 11], n: [1, 20], b: -1, f: [7, 0], g: [-9, 0], a: [0, 10], s: -40, o: [13, 15], u: [0, 1, 1, 0], r: -10 }), q2({ h: [-3, 10], n: [-1, 19], f: [7, 0], g: [-10, 0], a: [-2, 10], s: -40, o: [10, 13], u: [0, 1, 1, 0], r: -4 })]);
  clip('fs_stuck', [140, 140], { loop: true, fast: 0.08 }, [q2({ h: [-6, 9], n: [-9, 18], b: 2, f: [6, 0], g: [0, 0], a: [8, 14], s: -36, o: [7, 16], u: [0, 1, 1, 0], r: 16 }), q2({ h: [-9, 8], n: [-13, 16], b: 2.6, f: [6, 0], g: [-1, 0], a: [6, 14], s: -38, o: [5, 16], u: [0, 1, 1, 0], r: 24 })]);
  clip('fs_pole', [70, 90, 90, 90], { contact: 2, fast: 0.05 }, [q2({ h: [1, 13], n: [5, 22], b: -1, a: [2, 14], s: 200, o: [13, 16], u: [-60, 0, 1, 0], r: -8 }), q2({ h: [-2, 17], n: [4, 25], b: -1, f: [2, 8], g: [-3, 5], a: [0, 18], s: 170, o: [9, 12], u: [-90, 0, 1, 0], r: -10 }), q2({ h: [2, 18], n: [-7, 22], b: 2, f: [19, 16], g: [18, 10], k: [1, 1], a: [-10, 28], s: 140, o: [-12, 17], u: [-130, 0, 1, 0], r: 24 }), q2({ h: [1, 16], n: [-3, 25], b: 1, f: [10, 8], g: [6, 4], a: [-6, 30], s: 130, o: [-8, 18], u: [-150, 0, 1, 0], r: 10 })]);

  // yours: dragged on your belly by your own sword; flat under a chair leg; a look upwards; a hood over your eyes; a sword that will not come out; a cup thrown; held by the forehead
  clip('fy_drag', [110, 110], { loop: true, fast: 0.05 }, null, [{ h: [-10, 4], n: [0, 5], b: -0.6, f: [-21, 5], g: [-23, 1], k: [1, 1], a: [10, 7], s: 12, o: [9, 5], of: 1, r: -8 }, { h: [-10, 5], n: [0, 4], b: 0.6, f: [-22, 1], g: [-20, 8], k: [1, 1], a: [10, 8], s: 16, o: [8, 2], of: 1, fg: 1, r: 6 }]);
  clip('fy_flat', [60, 200, 200], { fast: 0.03 }, null, [{ h: [-1, 3], n: [-10, 3], b: -1.6, f: [9, 10], g: [11, 6], k: [1, 1], a: [-4, 13], s: 60, e: 1, o: [-14, 12], oe: 1, fg: 1, r: 84 }, { h: [0, 3], n: [-10, 3], b: 0, f: [11, 1], g: [12, 0], k: [1, 1], a: [-6, 2], s: 10, e: 1, o: [-17, 3], oe: 1, fg: 1, r: 80 }, { h: [0, 3], n: [-10, 3.4], b: -0.4, f: [11, 2], g: [10, 0], k: [1, 1], a: [-5, 3], s: 14, e: 1, o: [-15, 6], oe: 1, fg: 1, r: 70 }]);
  clip('fy_up', [80, 400], { fast: 0.06 }, null, [{ h: [-1, 8], n: [0, 16], f: [7, 0], g: [-8, 0], a: [8, 14], s: 50, o: [7, 16], of: 1, r: 20 }, { h: [-3, 6], n: [-4, 13.6], b: 1.4, f: [8, 0], g: [-7, 0], a: [6, 16], s: 60, o: [2, 21], fg: 1, r: 46 }]);
  clip('fy_blind', [120, 120, 120], { loop: true, fast: 0.07 }, null, [{ h: [1, 9], n: [6, 16], b: -1.6, f: [9, 0], g: [-6, 0], a: [12, 5], s: -30, o: [11, 19], of: 1, fg: 1, r: -52 }, { h: [0, 9], n: [4, 17], b: -1, f: [5, 0], g: [-7, 0], a: [2, 6], s: -60, o: [9, 21], of: 1, fg: 1, r: -44 }, { h: [2, 9], n: [7, 15.6], b: -1.8, f: [11, 1], g: [-4, 0], a: [14, 9], s: 0, o: [12, 18], of: 1, fg: 1, r: -56 }]);
  clip('fy_stuck', [140, 140], { loop: true, fast: 0.07 }, null, [{ h: [-6, 7], n: [-7, 15], b: 1.6, f: [8, 0], g: [-2, 0], a: [6, 13], s: -34, o: [5, 14], of: 1, r: 14 }, { h: [-9, 6], n: [-12, 13], b: 2.2, f: [8, 0], g: [-3, 0], a: [3, 13], s: -36, o: [2, 14], of: 1, r: 26 }]);
  clip('fy_toss', [90, 60, 220], { contact: 1, fast: 0.05 }, null, [{ h: [-1, 10], n: [-2, 18], b: 1, f: [6, 0], g: [-6, 0], a: [6, 10], s: -30, o: [-9, 14], r: 6 }, { h: [2, 9], n: [6, 16.6], b: -1, f: [9, 0], g: [-8, 0], a: [2, 9], s: 190, o: [16, 22], of: 1, fg: 1, r: -6 }, { h: [2, 8.4], n: [7, 15.6], b: -1.2, f: [10, 0], g: [-8, 0], a: [1, 9], s: 186, o: [14, 14], of: 1, fg: 1, r: -8 }]);
  clip('fy_point', [80, 60, 300], { contact: 1, fast: 0.05 }, null, [{ h: [-1, 9], n: [-1, 17], f: [6, 0], g: [-7, 0], a: [-6, 14], s: 20, e: 1, o: [6, 14] }, { h: [1, 10], n: [2, 19], b: 0.6, f: [9, 0], g: [-7, 0], a: [13, 20], s: 34, o: [-7, 15], r: 10 }, { h: [0.6, 10], n: [1, 19.2], b: 0.8, f: [9, 0], g: [-7, 0], a: [12, 20], s: 38, o: [-7, 14], r: 14 }]);
  clip('fy_held', [90, 90], { loop: true, fast: 0.05 }, null, [{ h: [-4, 8], n: [-3, 16.6], b: -1, f: [3, 0], g: [-12, 0], a: [5, 24], s: 60, e: 1, o: [8, 9], fg: 1, r: 26 }, { h: [-4, 8.4], n: [-3, 17], b: -1, f: [-11, 0], g: [4, 2], a: [7, 22], s: 40, e: 1, o: [6, 13], fg: 1, r: 24 }]);

  // ================================================================ shared words
  function wide(z, x1, x2) { H.near(S, z, ((x1 === undefined ? P.x : x1) + (x2 === undefined ? V.x : x2)) / 2 + (small() ? 0 : 5)); }      // both of them in the picture, where they will be
  function small() { return K.small(S); }
  function torn() { var n = 0; o.bare.forEach(function (b) { n += b[1] - b[0]; }); return n; }
  function tear(x, w) { if (torn() < 60) K.tear(S, cl(x, 30, 330), w * 0.7); }      // the table must stay a white band
  function crash(a, v) { a.airborne = false; a.y = 0; k.shake(1.8 + 3 * v); k.kick(0, 4 * v); k.puff(a.x - 7, -70, true); k.puff(a.x + 7, 70, true); K.smash(S, a.x, 8 + 10 * v); sfx('land', 1 - 0.35 * v); sfx('glass_storm', 1.3 - 0.4 * v, 0.25 + 0.3 * v); if (v > 0.6) k.ring(a.x, 0, 40, 0.22, 0.24, 23, 3); }
  function tap(y, dir, big) { P.white = 30; P.hurt = 0.1; k.hold(big ? 0.07 : 0.04); k.kick(dir * (big ? 6 : 3), 1); k.shake(big ? 3.4 : 1.8); k.spark(P.x - dir * 5, y, big ? 15 : 9, dir > 0 ? -0.4 : PI + 0.4, 1.5, 260, 23, 21); k.blood(P.x, y, big ? 7 : 4, dir > 0 ? -0.5 : PI + 0.5); k.sfx('hit', big ? 0.75 : 1.05, 0.8, undefined, 'p'); }
  function up(sec) { P.airborne = false; P.y = 0; k.play(P, 'rise', sec); P.flip = false; }
  function gone(w) { var i = o.ware.indexOf(w); if (i >= 0) o.ware.splice(i, 1); }
  // a thing of the table that this move moves itself: it stays where f(dt, w) puts it
  function mine(kind, x, y, f) { var w = K.fling(S, kind, x, y, 0, 0); w.z = 1; w.a = w.va = 0; acts.push(function (dt) { if (w.free || o.ware.indexOf(w) < 0) return false; w.vx = w.vy = 0; w.top = 0; if (f) f(dt, w); }); return w; }

  // three things of the table seen near, larger than the place's own: a goblet, a dish with a joint on it, a loaf. y up is minus, a in degrees (quarters); drawn before the bodies until .off
  var BIGS = null;
  function near(v) {
    function f(kind, w, h) { return function (x, y) {
      var a, u = R.Grit.kit.fl(x + v * 13, y + v * 7); if (x < 0 || y < 0 || x >= w || y >= h) return -1;
      if (kind === 'cup') { a = M.abs(x - 6); if (y < 9) { a -= 6 - (y > 5 ? (y - 5) * 1.1 : 0); return a > 0.4 ? -1 : a > -0.8 || y < 1 || y > 8 ? 0 : x < 4 ? 6 : x < 8 ? (y < 3 ? 0 : 5) : 3; } if (y < 15) return a > (y === 11 ? 2.2 : 1.4) ? -1 : a > 1 ? 0 : x < 6 ? 6 : 3; return a > (y - 14) * 2 + 1 ? -1 : y > 16 || a > (y - 14) * 2 - 0.4 ? 0 : 6; }
      if (kind === 'loaf') { a = (x - 13) * (x - 13) / 170 + (y - 6.4) * (y - 6.4) / (y < 6 ? 41 : 30); return a > 1 ? -1 : a > 0.8 ? 0 : (x + y * 0.8 + 1) % 7 < 1.7 && y < 7 && y > 1 ? 0 : y < 5 ? (u > 0.75 ? 4 : 5) : y < 8 ? 4 : u > 0.4 ? 3 : 2; }
      a = M.abs(x - 15.5); if (y > 9) return y > 12 ? (a < 7 ? 0 : -1) : a > 15.4 - (y - 10) * 3 ? -1 : y > 11 || a > 14 - (y - 10) * 3 ? 0 : 6;
      if (x > 20 && x < 29 && M.abs(y - 6 + (x - 20) * 0.6) < 2) return M.abs(y - 6 + (x - 20) * 0.6) < 0.9 ? 6 : 0; a = (x - 13) * (x - 13) / 84 + (y - 7) * (y - 7) / 40; return a > 1 ? -1 : a > 0.78 ? 0 : (x + y * 2) % 7 < 1 ? 0 : y < 5 && x < 14 ? 5 : u > 0.6 ? 3 : 2; }; }
    function turned(kind, w, h) { var g = f(kind, w, h); return [0, 1, 2, 3].map(function (q) { return R.Grit.kit.sheet(q & 1 ? h : w, q & 1 ? w : h, function (x, y) { return q === 0 ? g(x, y) : q === 1 ? g(y, h - 1 - x) : q === 2 ? g(w - 1 - x, h - 1 - y) : g(w - 1 - y, x); }); }); }
    return { cup: turned('cup', 13, 18), joint: turned('joint', 31, 14), loaf: turned('loaf', 27, 13) };
  }
  function piece(kind, x, y, f) {
    var w = { x: x, y: y, a: 0, off: false }; if (!BIGS) BIGS = [0, 1, 2].map(near); if (f) acts.push(function (dt) { if (w.off) return false; f(dt, w); });
    S.fx.front.push(function (g, ox, fy, t) { if (w.off) return; var q = BIGS[M.floor(t * 6) % 3][kind][((M.round(w.a / 90) % 4) + 4) % 4], a = kind === 'cup' ? 9 : 7; g.drawImage(q.get(0), M.round(w.x - ox - q.w / 2), M.round(fy + 5 + w.y - a - q.h / 2)); }); return w;
  }

  // sort: whose body a move is for, 'big', 'small' or 'both'
  var MOVES = { S: {}, G: {}, F: {} }, LAST = {};
  function add(cell, id, who, flags, sort, fn) {
    if (MOVES[cell]) MOVES[cell][id] = { fn: fn, sort: sort };
    F.add('feast', cell, id, who, flags, function* (c, A, L, d, s) {
      lend(s); s.fx.hook = run; P.drift = V.drift = 0; var f = fn, m = MOVES[cell], b = small() ? 'big' : 'small', n = id, i;
      if (m && m[id].sort === b) { for (i in m) if (m[i].sort !== b && (i !== LAST[cell] || n === id)) n = i; f = m[n].fn; } LAST[cell] = n;
      try { yield* f(c, L); } finally { acts = []; P.drift = V.drift = 0; V.flip = true; if (o.tip) K.tip(s, 0, 0.3); if (o.ruck && o.ruck.h > 0) K.ruck(s, o.ruck.x, 0, 0.5); }
    });
  }

  // ================================================================ S: his Strike beats your Feint
  // He carves the table, and you are the slice: the knife comes over his chair, the cut runs down the cloth to you, plate by plate, and throws you off your feet.
  add('S', 'course', 'r', '', 'big', function* (c) {
    var x = P.x, a = V.x - 36, u = { x: a }, i; H.near(S, 1.1, S.mid); k.play(P, 'tell_F', 0.16, 0, 3); k.play(V, 'tell_S', 0.18, 0, 2); K.lean(S, 12, 0.2); sfx('draw', 1.5, 0.5); yield 0.16;
    k.cut(P, 'feint', 0.24); k.go(P, x + 12, 0.24, k.eIO); k.cut(V, 'carve', 0.2); sfx('whoosh_s', 0.55, 1); yield 0.12; K.lean(S, -14, 0.34); yield 0.08;
    k.shake(4); k.kick(0, 5); k.spark(V.x - 70, -3, 14, PI + 0.4, 1, 280, 23, 22); sfx('cut_big', 0.7, 0.9); k.line(V.x - 30, -90, V.x - 84, -4, 6, 0.16, 23, 19); K.hop(S, V.x - 50, 60, 90);
    S.fx.front.push(function (g, ox, fy) { for (var q = a, y, w; q > u.x; q -= 3) { y = M.round(M.sin(q * 0.7) * 1.4 + M.sin(q * 0.23) * 1.6); w = 1 + M.round(2 * M.min(1, (q - u.x) / 26)); H.rect(g, Q.night[0], q - ox - 3, fy + 2 + y, 4, w + 1); } });
    for (i = 0; i < 5; i++) { u.x = a + (P.x - 4 - a) * (i + 1) / 5; K.smash(S, u.x, 9); k.spark(u.x, -2, 5, -PI / 2 - 0.4, 1, 210, 23, 22); sfx('screen_cut', 1 + i * 0.12, 0.4); yield 0.026; }
    H.land(c, S, -1); P.flip = false; k.play(P, 'launch', 0.3); k.hop(P, x - 26, 34, 0.42); P.land = ''; wide(1, x - 30); tear(P.x + 6, 22); K.sweep(S, x - 20, x + 26, -90, 130); yield 0.42;
    crash(P, 0.5); k.play(P, 'tumble', 0.34); k.go(P, x - 30, 0.3, k.eOut); P.skid = 0.2; k.play(V, 'wipe', 0.8, 1, 4); sfx('draw', 1.8, 0.3); yield 0.34; if (c.fatal) return; up(0.3); yield 0.26;
  });

  // He takes you on the long fork like a morsel, by the hood, holds you up before his mask, does not like it, and flings you down the length of the table.
  // The small one cannot lift you. He runs, sets the fork in the cloth and comes over it with both feet; then the knife, quickly, before anyone sees.
  add('S', 'morsel', 'r', 'h', 'both', function* (c) {
    var x = P.x, on = false, i;
    if (small()) {
      H.near(S, 1.25, S.mid); k.play(P, 'tell_F', 0.18, 0, 3); k.play(V, 'sprint'); k.go(V, x + 50, 0.24, k.eLin); V.trail = 0.1; for (i = 0; i < 3; i++) { sfx('step', 1.7, 0.6); k.puff(V.x + 6, 30, false); yield 0.08; }
      k.cut(P, 'feint', 0.16); k.cut(V, 'fs_pole', 0.24); tear(x + 40, 12); sfx('yank', 1.3, 0.6); k.spark(x + 38, -2, 8, -PI / 2, 1.4, 200, 23, 22); k.hop(V, x + 17, 26, 0.34); V.trail = 0.3; sfx('leap', 1.2, 0.7); yield 0.24;
      H.land(c, S, -1); P.flip = false; V.y = -12; k.play(P, 'slam', 0.4, 0, 3); k.hop(P, x - 16, 7, 0.14); P.land = ''; k.go(V, x + 2, 0.14); sfx('slam', 1.2, 0.8); yield 0.14; crash(P, 0.8); k.halt(V); V.y = -6; V.airborne = false; k.play(V, 'crouchland', 0.12, 1, 2); yield 0.1;
      for (i = 0; i < 3; i++) { k.cut(V, i & 1 ? 'slash2' : 'thrust', 0.06); yield 0.06; tap(-6, -1, i === 2); sfx('screen_cut', 1.4 + i * 0.1, 0.4); K.hop(S, x, 40, 60); yield 0.05; }      // three times, and all three small
      wide(1.1, x - 30, S.mid + 38); k.play(V, 'flip', 0.4); k.hop(V, S.mid + 38, 24, 0.4); V.land = 'idle'; k.go(P, x - 30, 0.3, k.eOut); sfx('leap', 1.4, 0.4); yield 0.42; if (c.fatal) return; up(0.32); yield 0.3; return;
    }
    H.near(S, 1.1, S.mid); k.play(P, 'tell_F', 0.16, 0, 3); k.play(V, 'tell_F', 0.18, 0, 2); yield 0.12; k.cut(P, 'feint', 0.22); k.go(P, V.x - 78, 0.22, k.eIO); k.cut(V, 'spear', 0.2); K.lean(S, 10, 0.16); sfx('whoosh_f', 0.6, 0.9); yield 0.2;
    H.land(c, S, -1); P.flip = false; k.halt(P); K.lean(S, 0, 0.1); sfx('guard_break', 1.2, 0.5); k.play(P, 'dangle');
    S.fx.hook = function (dt) { run(dt); if (!on) return; var f = K.fork(V), e = M.min(1, dt * 38); P.x += (f.tx - 3 - P.x) * e; P.y += (M.min(0, f.ty + 19) - P.y) * e; P.airborne = false; };
    on = true; S.st.top = 'r'; k.play(V, 'fe_lift', 1.0); K.lean(S, 12, 0.9); sfx('yank', 0.8, 0.8); sfx('silence'); H.near(S, 1.05, V.x - 36); yield 0.34;
    k.play(P, 'caught', 0.5, 3, 4); sfx('hunt_breath', 0.8, 0.6); yield 0.26; P.flip = true; k.play(P, 'dangle'); sfx('clank', 1.7, 0.3); yield 0.24;      // the other side of it
    k.cut(V, 'fe_fling', 0.16); K.lean(S, 22, 0.1); yield 0.1; K.lean(S, -20, 0.3); wide(1, x - 42); yield 0.06; on = false; sfx('whoosh_s', 0.5, 1); sfx('dash', 0.7, 0.8);
    P.flip = false; P.x = cl(P.x, V.x - 84, V.x - 60); P.y = M.max(-78, P.y); k.play(P, 'flung'); P.trail = 0.3; k.go(P, x - 14, 0.24, k.eLin); k.lift(P, 0, 0.24, k.eIn); P.land = ''; yield 0.24;
    crash(P, 1); tap(-8, -1, true); k.play(P, 'slam', 0.5, 1, 4); k.go(P, x - 40, 0.42, k.eOut); P.skid = 0.4; K.sweep(S, x - 60, x - 10, -170, 110); tear(x - 26, 30); K.snuff(S, x - 30, 40); for (i = 0; i < 4; i++) { yield 0.08; K.smash(S, P.x - 6, 12); k.puff(P.x + 8, 40, i & 1); }
    sfx('glass_clink', 1.7, 0.4); yield 0.24; if (c.fatal) return; up(0.34); yield 0.3;
  });

  // He goes under the cloth. A heap runs to you and passes under your feet; you cut at it; the knife comes up through the cloth behind you.
  add('S', 'mole', 'r', '', 'small', function* (c) {
    var x = P.x, u = 0, a = V.x - 8, b = x - 22, i; H.near(S, 1.3, S.mid); k.play(P, 'tell_F', 0.2, 0, 3); k.play(V, 'fs_dive', 0.16); k.go(V, V.x - 12, 0.16, k.eIn); sfx('curtain', 1.7, 0.7); yield 0.14; k.puff(V.x - 10, -20, false); V.hidden = true;
    K.ruck(S, a, 0.8, 0.05); acts.push(function (dt) { u = M.min(1, u + dt / 0.38); o.ruck.x = a + (b - a) * u; V.x = V.px = o.ruck.x; K.hop(S, o.ruck.x, 9, 90); return u < 1; }); for (i = 0; i < 2; i++) { sfx('shove', 1.5 + i * 0.2, 0.5); yield 0.09; }
    k.cut(P, 'feint', 0.1); yield 0.1; k.spark(P.x + 22, -2, 6, -PI / 2, 2, 160, 23, 22); sfx('swing', 1.3, 0.7); k.hop(P, x + 4, 9, 0.18); yield 0.12;                       // it lifts you as it goes by
    H.near(S, 1.2, x + 6); K.ruck(S, b, 1, 0.06); yield 0.06; V.x = V.px = b; V.flip = false; V.hidden = false; V.y = 6; k.lift(V, -10, 0.08); V.airborne = false; tear(b + 4, 26); k.cut(V, 'uppercut', 0.07); V.trail = 0.2; k.burst('ash', b + 4, -8, 14, -PI / 2, 2, 1.4); yield 0.07;
    H.land(c, S, 1); K.ruck(S, b, 0, 0.3); sfx('screen_cut', 0.7, 0.9); P.flip = false; k.line(b + 2, 0, b + 34, -58, 4, 0.16, 23, 19); k.play(P, 'flung'); wide(1.1, x - 26, S.mid + 40); k.hop(P, x - 6, 48, 0.5); P.land = ''; k.halt(V); V.y = 0; yield 0.08;
    k.play(V, 'slide', 0.3, 1, 4); V.trail = 0.3; k.go(V, S.mid + 40, 0.36, k.eOut); sfx('dash', 1.5, 0.6); K.sweep(S, x, x + 40, 70, 70); yield 0.36; V.flip = true; k.play(V, 'land', 0.24); yield 0.06;      // and under you, back to his side
    crash(P, 0.6); k.play(P, 'tumble', 0.34); k.go(P, x - 24, 0.28, k.eOut); yield 0.36; if (c.fatal) return; up(0.28); yield 0.24;
  });

  // ================================================================ G: his Guard beats your Strike
  // He holds your blade with knife and fork as one holds a roast, and pushes his chair back: you go after him on your belly through the plates. Then the fork puts you aside.
  add('G', 'cutlery', 'r', '', 'big', function* (c) {
    var x = P.x, on = false, v0 = V.x, to = M.min(332, V.x + 46), i; H.near(S, 1.15, S.mid); k.play(P, 'tell_S', 0.12, 0, 3); k.play(V, 'tell_G', 0.14, 0, 2); yield 0.1; k.play(P, 'dash'); P.trail = 0.2; k.go(P, V.x - 52, 0.16, k.eIn); yield 0.06; k.cut(P, 'strike', 0.12); k.cut(V, 'cross', 0.1); yield 0.12;
    H.clang(S, V.x - 33, -38, 0.9); sfx('lock', 1, 0.8); sfx('clash_g', 0.8, 0.8); k.play(P, 'lock'); yield 0.12;
    S.fx.hook = function (dt) { run(dt); if (on) { P.x = V.x - 46; P.y = 0; } };
    k.play(V, 'cross', 0.5, 3, 4); K.lean(S, 14, 0.5); k.go(V, to, 0.46, k.eOut); sfx('yank', 0.6, 0.8); yield 0.05; on = true; H.land(c, S, 1); P.flip = false; V.flip = true; k.play(P, 'fy_drag'); k.puff(P.x, 40, true); sfx('slam', 1.4, 0.5);
    wide(1.1, to - 60, to); for (i = 0; i < 6; i++) { K.smash(S, P.x + 14, 12); K.sweep(S, P.x + 4, P.x + 26, 110, 90); k.spark(P.x + 14, -3, 3, -0.6, 1, 150, 23, 21); if (i % 2) sfx('glass_clink', 0.8 + i * 0.1, 0.5); yield 0.066; }
    tear(P.x - 6, 26); on = false; k.play(P, 'fy_up', 0.2); k.cut(V, 'spear', 0.18); V.t = 150; yield 0.16; tap(-10, -1, true); sfx('clank', 0.8, 0.8); P.flip = false; k.play(P, 'flung'); P.trail = 0.2; k.hop(P, v0 - 104, 14, 0.36); P.land = ''; wide(1, v0 - 110); yield 0.36;
    crash(P, 0.5); k.play(P, 'tumble', 0.34); k.go(P, x - 24, 0.26, k.eOut); K.snuff(S, P.x, 26); k.play(V, 'listen', 0.5, 0, 2); k.go(V, v0, 0.6, k.eIO); yield 0.34; if (c.fatal) return; up(0.28); yield 0.22;
  });

  // His weight goes back, and his end of the table goes down: whatever is on it comes to him, and so do you. He stops you with one hand on your forehead; the bottles do not stop.
  // Then he sits up again, and the table throws you. The small one is too light: he has to jump on the end of it, twice.
  add('G', 'downhill', 'r', 'h', 'both', function* (c) {
    var x = P.x, on = false, sm = small(), e = sm ? 30 : 58, x1 = V.x, j, i, w; H.near(S, 1, S.mid + (sm ? 10 : 20)); k.play(P, 'tell_S', 0.18, 0, 3);
    function roll(kind, a, vx) { w = K.fling(S, kind, a, -4, vx, -40); w.va = 300 + M.random() * 300; w.z = M.random() < 0.5 ? 1 : 0; }
    if (sm) { k.play(V, 'leap', 0.1); k.hop(V, x1 + 8, 20, 0.22); V.land = 'idle'; sfx('leap', 1.5, 0.5); yield 0.22; k.shake(1); K.hop(S, S.mid, 60, 40); sfx('step', 0.9, 0.6); yield 0.08; k.play(V, 'leap', 0.1); k.hop(V, x1 + 14, 46, 0.34); V.land = 'crouchland'; sfx('leap', 1.2, 0.7); k.play(P, 'sprint'); k.go(P, x + 6, 0.32, k.eLin); yield 0.33; }
    else { k.play(V, 'tell_G', 0.2, 0, 2); yield 0.12; k.play(P, 'sprint'); k.go(P, x + 10, 0.2, k.eIn); K.lean(S, 20, 0.5); k.play(V, 'fe_palm', 0.3, 0, 0); sfx('draw', 0.35, 0.8); yield 0.2; }
    K.tip(S, 12, sm ? 0.1 : 0.2, S.mid - 40); k.shake(6); sfx('stone', 0.5, 1); sfx('thunder', 1.3, 0.5); K.hop(S, S.mid, 150, 120); k.play(P, 'skid'); P.airborne = false; k.go(P, V.x - e, 0.34, k.eIn); P.trail = 0.2; sfx('whoosh_s', 0.7, 0.8);      // you run, and then you only slide
    o.ware.forEach(function (q) { if (!q.dead || M.random() < 0.4) { q.vx = 130 + M.random() * 110; q.vy = -50 - M.random() * 50; q.va = 300; q.lit = false; } }); for (i = 0; i < 4; i++) roll(['bottle', 'cup', 'loaf', 'plate'][i], x - 40 - i * 12, 210 + i * 14); yield 0.24;
    if (sm) k.cut(V, 'kick', 0.1); else k.cut(V, 'fe_palm', 0.1); yield 0.1; P.x = V.x - e; k.halt(P); H.land(c, S, -1); P.flip = false; k.play(P, 'fy_held'); on = true; acts.push(function () { if (!on) return false; P.x = V.x - e; }); sfx('clank', 0.7, 0.9); sfx('silence', 1, 0.4); k.play(V, sm ? 'kick' : 'fe_palm', 0.6, sm ? 2 : 1, 2); wide(1.25); yield 0.26;
    for (i = 0; i < 4; i++) { j = P.x - 9; roll(['bottle', 'plate', 'bottle', 'pile'][i], j - 46, 420); w.y = -14 - i * 5; w.vy = -20; w.z = 1; w.va = 1100; yield 0.1; K.smash(S, j, 14); P.white = 20; k.kick(4, 0); k.spark(j, -12, 7, PI, 2, 190, 23, 22); sfx('glass_clink', 0.7 + i * 0.12, 0.8); k.shake(1.6); }      // in the back
    wide(1, x - 26); yield 0.08; on = false; if (!sm) { K.lean(S, -18, 0.3); k.play(V, 'land', 0.4, 1, 2); } else { k.play(V, 'leap', 0.1); k.hop(V, x1, 12, 0.24); V.land = 'idle'; } K.tip(S, 0, 0.09); yield 0.08; k.shake(8); k.kick(0, 9); sfx('door_burst', 0.6, 1); sfx('glass_storm', 0.8, 0.8); K.hop(S, S.mid, 170, 190); k.puff(60, -40, true); k.puff(S.mid - 60, 40, true);
    P.y = 0; k.play(P, 'flung'); P.trail = 0.3; k.hop(P, x - 20, 74, 0.66); P.land = ''; sfx('whoosh_f', 0.6, 0.8); K.snuff(S, S.mid - 40, 70); yield 0.66; crash(P, 1); tap(-6, -1, true); k.play(P, 'slam', 0.4, 1, 4); tear(P.x + 4, 28); k.go(P, x - 32, 0.24); yield 0.44; if (c.fatal) return; up(0.34); yield 0.3;
  });

  // He holds up a loaf of bread, and hides behind it. Your blade goes in and does not come out. He takes it from you, loaf and all, and hits you with your own bread.
  add('G', 'loaf', 'r', '', 'small', function* (c) {
    var x = P.x, w, at = 0, i; H.near(S, 1.35, S.mid); k.play(P, 'tell_S', 0.14, 0, 3); k.play(V, 'tell_G', 0.1, 0, 1);
    w = piece('loaf', V.x - 17, -14, function (dt, t) { var e = M.min(1, dt * 34), q = at < 2 ? [18, -17] : at === 2 ? [-6, -34] : [25, -12]; t.x += (V.x + (V.flip ? -1 : 1) * q[0] - t.x) * e; t.y += (q[1] - t.y) * e; t.a = at === 2 ? 90 : 0; }); yield 0.1;
    k.play(P, 'dash'); P.trail = 0.2; k.go(P, V.x - 46, 0.16, k.eIn); k.cut(V, 'fs_loaf', 0.14); yield 0.05; k.cut(P, 'strike', 0.11); yield 0.11; k.hold(0.06); k.shake(2.4); k.kick(3, 2); sfx('land', 1.6, 0.9); sfx('shove', 1.3, 0.8); k.burst('ash', w.x, w.y - 6, 12, -PI / 2, 3, 1.2); at = 1; k.play(P, 'lock'); yield 0.14;
    for (i = 0; i < 2; i++) { k.play(P, 'fy_stuck', 0.1, i, i); k.go(P, P.x - 3, 0.05); yield 0.06; k.go(P, P.x + 3, 0.05); sfx('shove', 1.6, 0.4); yield 0.05; }                              // it is good bread
    k.play(V, 'fs_club', 0.12, 0, 0); at = 2; sfx('yank', 1.3, 0.6); P.x += 4; k.play(P, 'offhand', 0.2, 1, 1); yield 0.11; k.cut(V, 'fs_club', 0.05); yield 0.045; at = 3;
    H.land(c, S, -1); P.flip = false; sfx('slam', 1.5, 0.9); k.burst('ash', P.x + 6, -20, 18, PI, 2, 1.6); k.play(P, 'launch', 0.2, 0, 2); k.go(P, x - 6, 0.2); yield 0.05; w.off = true; K.fling(S, 'loaf', w.x, w.y - 6, -80, -130); yield 0.13;
    k.cut(V, 'kick', 0.1); k.go(V, P.x + 30, 0.1, k.eIn); yield 0.1; tap(-14, -1, false); K.smash(S, P.x - 8, 14); sfx('glass_clink', 0.9, 0.7); k.play(P, 'tumble', 0.36); k.hop(P, x - 30, 10, 0.24); P.land = ''; yield 0.24; crash(P, 0.4); K.snuff(S, P.x, 24); k.play(V, 'skid', 0.2); k.go(V, S.mid + 38, 0.24, k.eOut); yield 0.22; if (c.fatal) return; up(0.28); yield 0.22;
  });

  // ================================================================ F: his Feint beats your Guard
  // An open hand: please, sit down. You guard against the hand. The knife from behind his back comes flat along the cloth and takes your feet, and you sit.
  add('F', 'please', 'r', '', 'big', function* (c) {
    var x = P.x; H.near(S, 1.15, S.mid); k.play(P, 'guard', 0.2, 0, 2); k.play(V, 'offer', 0.34, 0, 2); k.go(V, x + 88, 0.34, k.eIO); sfx('bow', 1, 0.5); sfx('glass_clink', 1.6, 0.25); yield 0.4;      // so polite
    k.cut(V, 'sweep', 0.13); K.lean(S, -12, 0.3); sfx('whoosh_s', 0.7, 1); yield 0.09; k.line(V.x - 20, -8, x - 16, -5, 5, 0.18, 23, 19); K.sweep(S, x - 20, V.x - 18, -230, 100); yield 0.04;
    H.land(c, S, -1); P.flip = false; sfx('cut_big', 1.2, 0.7); sfx('glass_storm', 1.2, 0.6); k.play(P, 'swept', 0.06); k.hop(P, x - 10, 22, 0.36); P.land = ''; yield 0.08; k.play(P, 'undone', 0.28, 0, 2); tear(x + 22, 28); K.snuff(S, x, 50); yield 0.28;
    crash(P, 0.7); k.play(P, 'offhand', 0.7, 0, 1); k.play(V, 'offer', 0.5, 1, 4); sfx('glass_clink', 1.2, 0.4); H.near(S, 1.25, S.mid - 8); yield 0.5; if (c.fatal) return; up(0.3); k.go(P, x - 14, 0.3); yield 0.26;      // there. Was that so hard
  });

  // He draws the cloth to his chest, and you come along on it, guard up, like a dish that is brought. He has only leaned back; and then the chair comes down.
  // The small one has no chair. He pulls the cloth from under your feet and jumps on you himself, with both knees.
  add('F', 'chairleg', 'r', 'h', 'both', function* (c) {
    var x = P.x, sm = small(), e = sm ? 34 : 15, i, far = M.abs(o.pulled) < 36; H.near(S, 1.1, S.mid); k.play(P, 'guard', 0.2, 0, 2); k.play(V, 'tell_F', 0.14, 0, 1); yield 0.12; k.cut(V, 'pullup', 0.3); sfx('curtain', 0.8, 0.7); yield 0.14; if (!sm) K.lean(S, 28, 1.0); yield 0.12;
    if (far) K.pull(S, 34, 0.42); else { K.hop(S, S.mid, 150, 90); sfx('curtain', 1.2, 0.8); } K.ruck(S, V.x - (sm ? 14 : 26), sm ? 0.7 : 0.9, 0.4); k.play(P, 'guard', 0.4, 1, 2); k.go(P, V.x - e, sm ? 0.34 : 0.44, k.eIO); P.skid = 0.4;
    if (sm) {
      yield 0.2; k.play(P, 'swept', 0.1); sfx('yank', 1.2, 0.8); yield 0.14; k.play(P, 'fy_flat', 0.1); P.flip = false; k.shake(2); sfx('land', 1.2, 0.8); k.play(V, 'leap', 0.12); k.hop(V, V.x - e - 2, 50, 0.4); V.trail = 0.3; sfx('leap', 1.3, 0.7); yield 0.28; k.play(V, 'crouchland', 0.3, 0, 2); yield 0.11;
      k.halt(V); V.y = -7; V.airborne = false; H.land(c, S, -1); P.flip = false; k.halt(P); k.play(P, 'fy_flat', 0.3); sfx('slam', 1.1, 1); crash(P, 0.9); k.shake(5); yield 0.16; for (i = 0; i < 2; i++) { k.cut(V, 'fs_club', 0.08); yield 0.08; tap(-6, -1, !!i); K.hop(S, P.x, 40, 70); yield 0.07; }
      tear(P.x, 30); wide(1.15, x - 6, S.mid + 40); k.play(V, 'flip', 0.4); k.hop(V, S.mid + 40, 22, 0.4); V.land = 'idle'; K.ruck(S, o.ruck.x, 0, 0.4); k.play(P, 'tumble', 0.4, 1, 3); k.go(P, x - 6, 0.4, k.eOut); yield 0.42; if (c.fatal) return; up(0.3); yield 0.3; return;
    }
    H.near(S, 1.1, V.x - 20); for (i = 0; i < 4; i++) { k.puff(P.x - 6, -30, false); sfx('shove', 1.1 + i * 0.1, 0.35); yield 0.11; } k.halt(P); P.x = V.x - e; sfx('silence', 1, 0.5); k.play(P, 'fy_up', 0.12); yield 0.24;      // you look up
    K.lean(S, -10, 0.26); sfx('draw', 0.3, 0.7); yield 0.12; H.land(c, S, -1); P.flip = false; k.halt(P); k.play(P, 'fy_flat', 0.3); S.st.top = 'p'; crash(P, 1); k.shake(8); k.kick(0, 9); sfx('door_burst', 0.7, 1); sfx('stone', 0.6, 0.9); H.stone(S, P.x - 8, -3, 14, -1); k.ring(P.x, 0, 60, 0.2, 0.26, 23, 4); K.smash(S, P.x, 30); K.snuff(S, P.x, 80); k.play(V, 'pullup', 0.4, 5, 5); yield 0.26;
    K.lean(S, 12, 0.16); yield 0.2; K.lean(S, -8, 0.16); yield 0.1; tap(-5, -1, true); sfx('stone', 0.8, 0.7); K.hop(S, P.x, 60, 90); yield 0.16;                                             // and he moves it a little nearer the table
    k.cut(V, 'sweep', 0.14); yield 0.12; wide(1, x - 20); sfx('shove', 0.7, 0.8); k.play(P, 'tumble', 0.44, 1, 3); k.go(P, x - 18, 0.42, k.eOut); P.trail = 0.2; P.skid = 0.4; K.sweep(S, x, P.x, -150, 90); K.ruck(S, o.ruck.x, 0, 0.5); tear(V.x - 40, 34); yield 0.44; if (c.fatal) { k.play(P, 'slam', 0.2, 3, 4); return; } up(0.32); k.play(V, 'wipe', 0.7, 1, 4); yield 0.34;
  });

  // A cup breaks on your guard; he is through between your legs, pulls your own hood over your eyes, kicks you, and goes home over your back.
  add('F', 'between', 'r', '', 'small', function* (c) {
    var x = P.x, u = 0, a, w; H.near(S, 1.35, S.mid); k.play(P, 'guard', 0.18, 0, 2); k.play(V, 'tell_F', 0.1, 0, 1); yield 0.08; k.cut(V, 'fs_toss', 0.1); yield 0.1; a = V.x - 16;
    w = mine('cup', a, -28, function (dt, t) { u = M.min(1, u + dt / 0.16); t.x = a + (x + 12 - a) * u; t.y = -28 - M.sin(u * PI) * 12; t.a = -u * 360; }); sfx('whoosh_f', 1.6, 0.6); yield 0.06;
    k.play(V, 'sprint'); k.go(V, x + 36, 0.14, k.eLin); yield 0.1; gone(w); K.fling(S, 'glass', x + 12, -26, -30, -60); k.spark(x + 12, -26, 14, PI, 3, 200, 23, 22); sfx('glass_clink', 0.9, 0.9); sfx('splash', 1.4, 0.6); k.play(P, 'guard', 0.2, 1, 2); P.white = 15; yield 0.04;
    k.play(V, 'slide', 0.24, 1, 3); V.trail = 0.25; S.st.top = 'p'; k.go(V, x - 26, 0.2, k.eLin); sfx('dash', 1.7, 0.7); K.sweep(S, x - 20, x + 20, -80, 60); yield 0.2; V.flip = false; k.cut(V, 'fs_hood', 0.09); k.go(V, x - 15, 0.08); yield 0.09;
    H.land(c, S, 1); P.flip = false; k.halt(P); k.play(P, 'fy_blind'); sfx('curtain', 1.8, 0.7); sfx('yank', 1.4, 0.7); k.go(P, x + 5, 0.16); yield 0.24;
    k.cut(V, 'kick', 0.1); yield 0.1; tap(-12, 1, false); sfx('slam', 1.6, 0.6); k.go(P, x + 20, 0.3, k.eOut); K.smash(S, x + 24, 12); yield 0.16;
    k.play(V, 'leap', 0.12); k.hop(V, P.x - 2, 26, 0.17, -20); V.trail = 0.3; sfx('leap', 1.5, 0.5); yield 0.17; k.play(P, 'slam', 0.4, 1, 4); tear(P.x, 22); crash(P, 0.5); k.play(V, 'flip', 0.3, 1, 5); k.hop(V, S.mid + 44, 20, 0.32); V.land = 'idle'; yield 0.34; V.flip = true; K.snuff(S, V.x, 26); yield 0.12; if (c.fatal) return; up(0.3); k.go(P, x, 0.3); yield 0.26;
  });

  // ================================================================ THE SAME FROM BOTH. If one of you has the tie, the end of it is his
  // Both blades go into the table and stay there. Both pull with all their weight. The one whose blade comes first has it.
  add('SS', 'stuck', 'x', '', 'both', function* (c) {
    var m = S.mid, sm = small(), a = m - (sm ? 34 : 42), b = m + (sm ? 38 : 66), i, he = c.won === 'r', hit = sm ? m - 4 : m - 14; H.near(S, sm ? 1.3 : 1, sm ? m : m + 12); k.play(P, 'tell_S', 0.16, 0, 3); k.play(V, 'tell_S', 0.18, 0, 3); yield 0.14; k.cut(P, 'strike', 0.13); k.cut(V, 'strike', 0.13); k.go(P, a, 0.13, k.eIn); k.go(V, b, 0.13, k.eIn); P.trail = 0.2; sfx('whoosh_s', 0.7, 0.8); yield 0.13;
    H.clang(S, hit, -16, 1); yield 0.03; k.shake(5); k.kick(0, 6); sfx('stone', 0.8, 0.9); sfx('land', 0.6, 0.9); tear(hit, 38); K.smash(S, hit, 22); K.hop(S, m, 90, 120); H.stone(S, hit, -2, 12, 1); yield 0.12;
    k.play(P, 'fy_stuck'); k.play(V, sm ? 'fs_stuck' : 'fe_stuck'); for (i = 0; i < 3; i++) { K.lean(S, 8 + i * 6, 0.2); k.go(P, a - 2 - i, 0.09); k.go(V, b + 2 + i, 0.09); sfx('yank', 0.8 + i * 0.12, 0.5); sfx('string', 0.6 + i * 0.1, 0.4); k.puff(hit, i & 1 ? 20 : -20, false); k.spark(hit, -4, 4, -PI / 2, 1.4, 120, 23, 22); K.hop(S, hit, 40, 40); yield 0.15; k.go(P, a, 0.06); k.go(V, b, 0.06); yield 0.05; }      // his chair helps him, your heels help you
    sfx('string', 1.6, 0.8); H.stone(S, hit, -4, 14, 1); sfx('stone', 1.2, 0.7);
    if (!c.won) { c.fire(); k.shake(3); k.play(P, 'undone', 0.3, 0, 2); k.hop(P, a - 20, 9, 0.26); P.land = ''; k.play(V, 'stagger', 0.5); K.lean(S, 20, 0.3); k.go(V, b + 6, 0.3, k.eOut); yield 0.28; crash(P, 0.3); k.play(P, 'offhand', 0.3, 0, 0); yield 0.2; up(0.24); yield 0.2; return; }
    if (he) { K.lean(S, 20, 0.2); k.play(V, 'tell_S', 0.14, 1, 3); yield 0.2; k.cut(V, sm ? 'slash2' : 'carve', 0.12); K.lean(S, -20, 0.3); if (sm) k.go(V, a + 30, 0.12, k.eIn); yield 0.12; H.land(c, S, -1); P.flip = false; sfx('cut_big', 0.9, 0.8); k.line(V.x - 26, -70, a - 14, -8, 5, 0.16, 23, 19); wide(1.05, a - 32); k.play(P, 'launch', 0.3); k.hop(P, a - 32, 20, 0.34); P.land = ''; yield 0.34; crash(P, 0.6); k.play(P, 'tumble', 0.34); yield 0.34; if (c.fatal) return; up(0.28); yield 0.26; return; }
    k.play(P, 'flip', 0.3, 1, 5); k.hop(P, a - 8, 16, 0.22); sfx('draw', 1.4, 0.6); yield 0.2; k.play(P, 'dash'); P.trail = 0.3; k.go(P, b - (sm ? 34 : 40), 0.13, k.eIn); yield 0.05; k.cut(P, 'uppercut', 0.09); yield 0.09;      // he still pulls
    H.land(c, S, 1); sfx('cut_big', 1.2, 0.8); k.line(P.x + 8, -6, P.x + 40, -60, 5, 0.16, 23, 19); k.play(V, sm ? 'launch' : 'stagger', 0.4); K.lean(S, 20, 0.3); wide(1, P.x, b + 26); if (sm) { k.hop(V, b + 18, 22, 0.36); V.land = 'tumble'; } else k.go(V, b + 16, 0.4, k.eOut); yield 0.3; k.play(P, 'land', 0.2); k.go(P, a, 0.44, k.eIO); yield 0.4;
  });

  // Nobody strikes. A plate goes to and fro between two who are only polite: after you; no, after you; harder each time, until it breaks on one of them.
  add('GG', 'afteryou', 'x', '', 'both', function* (c) {
    var m = S.mid, sm = small(), a, b, w, u = { a: 0, b: 0, t: 1, d: 1, h: 0 }, T = [0.3, 0.2, 0.13, 0.1], i, n = c.won === 'r' ? 3 : 4, he; H.near(S, sm ? 1.3 : 1.15, m); k.play(P, 'guard', 0.2, 0, 2); k.play(V, 'tell_G', 0.2, 0, 2); k.go(P, m - 46, 0.24); k.go(V, m + (sm ? 42 : 60), 0.24); yield 0.26; a = P.x + 18; b = sm ? V.x - 22 : V.x - 74;
    w = piece('joint', b, 0, function (dt, t) { u.t += dt; var e = M.min(1, u.t / u.d); t.x = u.a + (u.b - u.a) * e; t.y = -u.h * 4 * e * (1 - e); }); u.a = u.b = b; sfx('glass_clink', 1.4, 0.4);
    for (i = 0; i < n; i++) {
      he = !(i & 1); if (he) k.cut(V, sm ? 'kick' : 'fe_nudge', i ? 0.07 : 0.16); else k.cut(P, i > 2 ? 'strike' : 'thrust', 0.07); yield i ? 0.07 : 0.16; u.a = he ? b : a; u.b = he ? a : b; u.t = 0; u.d = T[i]; u.h = i * 3; k.spark(u.a, -4, 4 + i * 3, he ? PI : 0, 1, 160 + i * 50, 23, 22); sfx('clank', 1.3 + i * 0.16, 0.4 + i * 0.12); if (i > 1) { k.shake(1 + i * 0.6); K.hop(S, u.a, 40, 30 + i * 20); }
      if (i === n - 1) break; yield T[i] - 0.05; if (he) k.play(P, 'guard', 0.08, 1, 2); else k.play(V, 'tell_G', 0.08, 1, 2); yield 0.05; k.halt(he ? P : V); k.go(he ? P : V, (he ? P : V).x + (he ? -3 : 3), 0.08); sfx('clash_g', 1.4 + i * 0.2, 0.4); if (!i) yield 0.16;      // the first time there is still time to look at it
    }
    if (!c.won) { yield T[3] * 0.5; w.off = true; K.fling(S, 'half', w.x, w.y - 8, -40, -150); K.fling(S, 'half', w.x, w.y - 8, 40, -140); K.fling(S, 'shard', w.x, -8, 10, -170); H.clang(S, w.x, -14, 0.8); sfx('glass_storm', 1.2, 0.8); c.fire(); k.play(P, 'skid', 0.24); k.go(P, m - 58, 0.3); k.play(V, 'hit', 0.3); k.go(V, V.x + 8, 0.3); yield 0.5; return; }
    yield T[n - 1]; w.off = true; K.fling(S, 'half', w.x, -14, he ? -50 : 50, -150); K.fling(S, 'shard', w.x, -14, 40, -180); K.fling(S, 'shard', w.x, -14, -40, -120); H.land(c, S, he ? -1 : 1); sfx('glass_storm', 1, 0.9); sfx('guard_break', 1.2, 0.6); k.shake(4); tear(w.x, 20); K.snuff(S, w.x, 40);
    if (he) { P.flip = false; wide(1.1, P.x - 26); k.play(P, 'launch', 0.3); k.hop(P, P.x - 26, 16, 0.32); P.land = ''; yield 0.32; crash(P, 0.4); k.play(P, 'tumble', 0.32); k.play(V, 'offer', 0.5, 1, 4); yield 0.36; if (c.fatal) return; up(0.28); yield 0.24; }
    else { k.play(V, sm ? 'launch' : 'stagger', 0.4); K.lean(S, 20, 0.34); wide(1, m - 46, V.x + (sm ? 24 : 34)); if (sm) { k.hop(V, V.x + 16, 18, 0.34); V.land = 'tumble'; } else k.go(V, V.x + 14, 0.36, k.eOut); k.play(P, 'bow', 0.5, 0, 2); yield 0.6; }      // you bow
  });

  // Both throw a cup in the other's face, and the cups meet in the air. Under them steel stands at two throats. One cup comes down on its foot.
  add('FF', 'toast', 'x', '', 'both', function* (c) {
    var m = S.mid, sm = small(), a = m - 40, b = m + (sm ? 40 : 58), wp, wv, lose, win, u = 0, met = 0, X = m - 4, Y = -58, he = c.won === 'r', x0, y0 = -22, x1, y1; H.near(S, sm ? 1.3 : 1.1, m); k.play(P, 'tell_F', 0.12, 0, 2); k.play(V, 'tell_F', 0.14, 0, 2); k.go(P, a, 0.2); k.go(V, b, 0.2); yield 0.12; k.cut(P, 'fy_toss', 0.09); k.cut(V, sm ? 'fs_toss' : 'fe_toss', 0.09); yield 0.09; sfx('whoosh_f', 1.3, 0.7);
    x0 = P.x + 16; x1 = sm ? V.x - 18 : V.x - 44; y1 = sm ? -26 : -58;
    function fly(s) { return function (dt, t) { var e, f, i = s ? x0 : x1, j = s ? y0 : y1; if (s) u += dt; if (!met) { e = M.min(1, u / 0.26); f = M.sin(e * PI / 2); t.x = i + (X + (s ? -4 : 4) - i) * e; t.y = j + (Y - j) * f; t.a = (s ? 1 : -1) * u * 900; } else { e = M.min(1, (u - met) / 0.74); t.x = X + (s ? -1 : 1) * (4 + 13 * e); t.y = Y - 40 * e + (40 - Y) * e * e; t.a = (s ? -1 : 1) * M.round(720 * e / 90) * 90; } }; }
    wp = piece('cup', x0, y0, fly(1)); wv = piece('cup', x1, y1, fly(0)); yield 0.1; k.play(P, 'dash'); k.play(V, sm ? 'dash' : 'tell_F', 0.1); P.trail = 0.2; yield 0.16;
    met = u; sfx('glass_clink', 1.8, 1); sfx('plash', 1, 0.8); k.ring(X, Y - 6, 22, 1, 0.24, 23, 3); k.spark(X, Y - 6, 22, -PI / 2, 5, 170, 23, 22); k.hold(0.05); k.cut(P, 'fy_point', 0.1); k.cut(V, sm ? 'thrust' : 'spear', 0.1); k.go(P, sm ? m - 24 : b - 86, 0.1, k.eIn); if (sm) k.go(V, m + 23, 0.1, k.eIn); yield 0.1;
    sfx('silence', 1, 0.6); k.halt(P); k.halt(V); k.play(P, 'fy_point', 0.6, 1, 2); k.play(V, sm ? 'thrust' : 'spear', 0.6, sm ? 1 : 3, sm ? 2 : 4); H.near(S, sm ? 1.6 : 1.3, m); sfx('hunt_breath', 0.9, 0.5); yield 0.6;      // nobody moves. Two cups are still in the air
    wv.off = wp.off = true; if (!c.won) { K.fling(S, 'glass', X - 14, -2, -20, -60); K.fling(S, 'glass', X + 14, -2, 20, -60); k.spark(X, -4, 12, -PI / 2, 3, 160, 23, 22); sfx('glass_storm', 1.4, 0.6); c.fire(); k.play(P, 'skid', 0.24); k.go(P, a - 8, 0.3); k.play(V, 'land', 0.3); k.go(V, b + 6, 0.36); yield 0.5; return; }
    lose = he ? wp : wv; win = he ? wv : wp; K.fling(S, 'glass', lose.x, -3, -30, -70); K.fling(S, 'shard', lose.x, -3, 20, -90); sfx('glass_storm', 1.5, 0.5); win.y = 0; win.a = 0; win.off = false; K.fling(S, 'cup', win.x + 6, 0, 0, 0); sfx('glass_clink', 1.5, 0.8); yield 0.13;      // one stands
    if (he) { k.cut(V, sm ? 'kick' : 'fe_fling', 0.12); if (sm) k.go(V, P.x + 32, 0.1); yield 0.12; H.land(c, S, -1); P.flip = false; sfx('clank', 0.8, 0.8); k.play(P, 'flung'); P.trail = 0.2; k.hop(P, a - 34, 26, 0.4); P.land = ''; wide(1.05, a - 34); yield 0.4; crash(P, 0.6); k.play(P, 'slam', 0.3, 2, 4); yield 0.3; if (c.fatal) return; up(0.3); yield 0.24; return; }
    k.cut(P, 'spincut', 0.14); k.go(P, V.x - (sm ? 34 : 44), 0.14, k.eIn); P.trail = 0.2; yield 0.14; H.land(c, S, 1); sfx('cut_big', 1.1, 0.8); k.line(P.x + 4, -50, P.x + 40, -16, 5, 0.16, 23, 19); k.play(V, 'hit', 0.36); K.lean(S, 20, 0.3); wide(1, P.x, b + 24); if (sm) { k.play(V, 'launch', 0.3); k.hop(V, b + 16, 20, 0.34); V.land = 'tumble'; } else k.go(V, b + 16, 0.4, k.eOut); yield 0.2; k.play(P, 'crouchland', 0.24, 2, 4); k.go(P, a, 0.46, k.eIO); yield 0.42;
  });

  // ================================================================ HOW YOU LOSE (7 s)
  // He turns you onto a plate, puts the great lid over you and goes on eating. Two knocks from inside; he listens; the candles go. Then you see it from within: dark; the lid lifts.
  var GL = null, GP = null, IN = null, LW = 76, LH = 50;
  function great(X, Y, v) {                                          // the great lid: high as you are, a knob on it, black cuts of the brush for its round side
    var T = R.Grit.kit, x = X - LW / 2 + 0.5, y = LH - Y, a = M.abs(x), f = T.fl(X + v * 17, Y + v * 5), s = T.st(M.round(X * 0.7) + v * 23, Y * 3 + v * 11), r = x * x / 1190 + M.pow(M.max(0, y - 4), 2) / 1420;
    if (y > 41) { r = x * x + (y - 45.4) * (y - 45.4); return r < 13 ? (r > 7 ? 0 : x < 1 ? 6 : 3) : a < 2.4 && y < 44 ? 0 : -1; }
    if (y < 5) return a > 36.4 - (f > 0.8 ? 1 : 0) ? -1 : y < 1.4 || y > 4 || a > 35 ? 0 : x < 10 ? 6 : 4; if (r > 1) return -1; if (r > 0.9) return f < 0.14 ? 4 : 0;
    if (y < 9 && y > 7) return f > 0.2 ? 0 : 3; if (x > 15 + f * 6 - (y - 20) * 0.2) return s > 0.7 ? 3 : s > 0.36 ? 2 : 0; if (x > 6 + f * 5) return s > 0.4 ? 4 : 3; if (x < -24) return s > 0.6 ? 4 : 3; if (x > -17 && x < -12.4 && y > 13 && y < 33) return f > 0.12 ? 6 : 4; return s > 0.74 ? 4 : s < 0.1 ? 5 : 6;
  }
  function dish(X, Y, v) { var a = M.abs(X - 45.5), f = R.Grit.kit.fl(X + v * 9, Y); return Y > 5 ? (a < 22 ? 0 : -1) : a > 45 - Y * 3.4 ? -1 : Y < 1 || a > 43 - Y * 3.4 ? 0 : Y > 4 ? (f > 0.5 ? 0 : 3) : Y > 2 ? 4 : 6; }
  function within(X, Y, v) { var T = R.Grit.kit, s = T.st(M.round(X * 0.5) + v * 31, Y * 4 + v * 13), f = T.fl(X + v * 9, Y); return Y < 2 ? (f > 0.3 ? 4 : 0) : Y < 5 && f > 0.6 ? 5 : s > 0.93 ? 4 : s > 0.82 ? 5 : 6; }
  F.on('feast', { lost: function* (s) {
    lend(s); var st = S.st, each = st.each, front = st.front, behind = st.behind, x, l = { on: false, x: 0, y: -140, plate: 0, px: 0, j: 0 }, iv = { on: 0, gap: 0, fork: 1 }, i, sm = small(), T = R.Grit.kit;
    if (!GL) { GL = T.sheets(LW, LH + 1, great); GP = T.sheets(92, 8, dish); IN = T.sheets(200, 130, within); }
    S.busy = true; S.pace = null; st.breathe(false); k.halt(P); k.halt(V); P.free = V.free = true; x = cl(P.x, 74, 250); P.y = 0; P.airborne = false; P.flip = false; st.top = 'p'; if (o.ruck) K.ruck(S, o.ruck.x, 0, 0.3); if (o.tip) K.tip(S, 0, 0.2);
    st.each = function (dt) { if (each) each(dt); run(dt); };
    function gone() { return R.Scenes.nfight && R.Scenes.nfight.stage !== s; }      // the stage is used again by the next fight: the dark must not go with it
    function back(g, ox, fy, h) { if (gone()) { if (st.behind === back) st.behind = null; return; } if (behind) behind(g, ox, fy, h); if (l.plate > 0) g.drawImage(GP[M.floor(st.clock * 6) % 3].get(0), M.round(l.px - ox - 46), M.round(fy - 3)); };
    function over(g, ox, fy) {
      if (gone()) { if (st.front === over) st.front = null; return; }
      var v = M.floor(st.clock * 6) % 3, j, y, b = fy + 26, q; if (front) front(g, ox, fy); if (l.on) g.drawImage(GL[v].get(0), M.round(l.x - ox - LW / 2), M.round(fy + 4 + l.y - LH + (l.j > 0 ? M.sin(st.clock * 90) : 0)));
      if (!iv.on) return; T.fill(g, Q.night[0], -20, -40, 420, fy + 400); if (iv.gap <= 0) return; j = M.round(iv.gap); y = b - j; g.drawImage(IN[v].get(0), 0, 0, 200, j, -10, y, 200, j);      // from inside: ink, and a line of white that grows at the bottom
      if (iv.fork < 1) { q = 190 - (1 - iv.fork) * 120; T.fill(g, Q.night[0], q, b - 10, 48, 3); T.fill(g, Q.night[0], q, b - 18, 48, 3); T.fill(g, Q.night[0], q - 3, b - 9, 3, 1); T.fill(g, Q.night[0], q - 3, b - 17, 3, 1); T.fill(g, Q.night[0], q + 44, b - 18, 8, 11); T.fill(g, Q.night[0], q + 52, b - 15, 200, 4); }
    }
    st.behind = back; st.front = over;
    try {
      // the host has all the time in the world: he comes a little nearer, looks at you, and wipes the knife
      H.near(S, 1.15, x + 34); k.play(P, 'rise', 1.4, 0, 1); k.go(P, x, 0.5); k.go(V, x + (sm ? 40 : 48), 0.7, k.eIO); k.play(V, 'wipe', 0.8, 0, 4); sfx('draw', 1.7, 0.35); yield 0.44; sfx('draw', 1.9, 0.3); yield 0.34;
      // the plate goes under you
      l.px = x + 60; l.plate = 1; acts.push(function (dt) { l.px += (x - l.px) * M.min(1, dt * 16); return M.abs(l.px - x) > 0.4; }); k.play(V, sm ? 'kick' : 'fe_nudge', 0.3); sfx('glass_clink', 0.6, 0.9); K.smash(S, x, 40); K.sweep(S, x - 46, x + 46, -150, 80); yield 0.18; P.hurt = 0.05; k.play(P, 'swept', 0.12); k.hop(P, x - 4, 8, 0.2); P.land = ''; yield 0.2; k.play(P, 'offhand', 1.6, 0, 1); k.shake(2); sfx('land', 1.2, 0.6); yield 0.16;
      // the lid
      l.on = true; l.x = x + 40; l.y = -190; k.play(V, sm ? 'leap' : 'fe_cover', sm ? 0.6 : 0.84, 0, 1); i = 0; acts.push(function (dt) { i += dt; var e = M.min(1, i / (sm ? 0.7 : 0.4)), f; e = e * e * (3 - 2 * e); if (sm) { l.x = x + 40 * (1 - e); l.y = -190 + 128 * e; return e < 1; } f = K.fork(V); l.x = f.x - 3; l.y = M.min(0, (f.y + 45) * e - 190 * (1 - e)); }); sfx('clang', 0.5, 0.5); sfx('silence', 1, 0.8); if (sm) k.hop(V, x + 26, 18, 0.7, -42); H.near(S, 1.1, x + 26); yield 0.46; P.flip = false; k.play(P, 'nd_reach', 0.6, 0, 3); yield 0.42;
      acts = []; k.cut(V, sm ? 'crouchland' : 'fe_cover', 0.09); acts.push(function (dt) { l.x += (x - l.x) * M.min(1, dt * 30); l.y = M.min(0, l.y + dt * 900); return l.y < 0; }); yield 0.09; acts = []; l.y = 0; l.x = x; P.hidden = true; if (sm) { k.halt(V); V.x = x + 6; V.y = -44; V.airborne = false; } k.shake(6); k.kick(0, 7); k.hold(0.08); sfx('big_bell', 1.5, 0.8); sfx('clang', 0.4, 1); K.hop(S, x, 100, 120); K.snuff(S, x - 40, 60); k.puff(x - 36, -60, true); k.puff(x + 36, 60, true); o.dim = 2; if (o.chand) o.chand.lit = false; yield 0.5;
      if (sm) { k.hop(V, x + 48, 10, 0.4); V.land = 'idle'; yield 0.44; } else k.go(V, x + 66, 0.5, k.eIO);
      // he eats
      k.play(V, sm ? 'tap' : 'fe_eat'); sfx('glass_clink', 1.2, 0.4); yield 0.42; for (i = 0; i < 2; i++) { l.j = 1; sfx('land', 0.6, 0.6); sfx('clang', 0.8, 0.35); k.shake(1.4); yield 0.1; l.j = 0; if (!i) { K.snuff(S, x + 60, 70); k.play(V, 'listen', 0.6, 0, 2); } yield 0.26; }      // two knocks
      K.snuff(S); yield 0.3; k.play(V, sm ? 'tap' : 'fe_eat'); sfx('glass_clink', 1.3, 0.35); H.near(S, 1.35, x + 24); yield 0.7;
      // and inside
      iv.on = 1; o.ware = []; ['S', 'G', 'F'].forEach(function (n) { var q = o.lids[n]; q.on = null; q.go = q.z = q.lid.z = 0; q.lid.fly = null; }); sfx('hunt_silence', 1, 0.6); sfx('hunt_heart', 0.8, 0.6); yield 0.6; i = 0; sfx('clang', 0.55, 0.3); sfx('draw', 0.4, 0.4); acts.push(function (dt) { i += dt; var e = M.min(1, i); iv.gap = 1 + 64 * e * e; iv.fork = 1 - M.max(0, (i - 0.55) / 0.5); return i < 1.05; }); yield 1.3; iv.gap = 0; sfx('candle_out', 0.7, 0.7); yield 0.35;
    } finally { acts = []; st.each = each || null; if (!iv.on) { st.front = front || null; st.behind = behind || null; } }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
