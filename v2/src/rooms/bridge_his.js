// SHOW ME MY RIVAL 2.0 - the Rope Bridge: how he waits there, the blows he wins, and how you fall. See v2/LOOK.md; the ropes, planks and options: bridge_place.js
// A = him, L = you, d the way from him to you (-1: you have the left end). One idea each; the sentence above a move says it.
// His blows break his own ground: Strike 3 planks, Feint 2, Guard 1. bust() breaks them inside the blow, never more than are there. With few left he winces at it (wince), and the last one leaves him on a bare rope.
(function (R) {
  'use strict';
  if (!R.Fort || !R.BridgeRoom) return;
  var PI = Math.PI, M = Math, F = R.Fort, H = F.H, B = R.BridgeRoom, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q = R.Pal.R7, INK = Q.night[0], BONE = Q.bone, RED = Q.cloth, WOOD = Q.wood, ID = 'bridge', MT = R.Grit.stain.HUES[0], HALF = 53, h = R.Grit.h;
  var S, k, st, cam, o, T = 0, TW = [], W = null, need = 0;                       // W: his pole while a move leads it. need: planks this blow still has to break
  var sfx = H.sfx, near = function (z, x) { H.near(S, z, x); }, jump = function (z, x) { H.jump(S, z, x); }, loose = function (z) { H.loose(S, z); };
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; T = 0; TW.length = 0; W = { on: 0, a: 0, hand: null, x: 0, y: 0, l: HALF, m: HALF, bend: 0, ox: 0, oy: 0 }; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function fill(g, c, x, y, w, hh) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, w, hh); }
  function tw(q, key, to, sec, e) { for (var i = TW.length - 1; i >= 0; i--) if (TW[i].q === q && TW[i].k === key) TW.splice(i, 1); if (!(sec > 0)) { q[key] = to; return; } TW.push({ q: q, k: key, a: q[key], b: to, t: 0, s: sec, e: e || k.eIO }); }
  function tick(dt) { var i, w, u; T += dt; for (i = TW.length - 1; i >= 0; i--) { w = TW[i]; w.t += dt; u = M.min(1, w.t / w.s); w.q[w.k] = w.a + (w.b - w.a) * w.e(u); if (u >= 1) TW.splice(i, 1); } }

  // ================================================================ bodies that only this file needs (units and letters: show/art/poses7.js). l: 0 = the pole is not drawn by the body, W has it
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  function low(y, hy, s) { return { h: [-1, 10.4 + y], n: [3, 20 + y], b: -1, f: [10, 0], g: [-10, 0], a: [8, 17 + hy], s: s || 0, l: 0, o: [-4, 16.4 + hy], of: 1, r: -4 }; }
  clip('bh_low', [420, 420], { loop: true, fast: 0.1 }, [low(0, 0), low(-0.8, -1)]);
  clip('bh_load', [200, 260], { fast: 0.08 }, [low(-2, -3), { h: [-2, 5.6], n: [4, 14.4], b: -1.6, f: [11, 0], g: [-11, 0], a: [9, 11.6], l: 0, o: [-3, 11], of: 1, r: -14 }]);
  clip('bh_tuck', [300, 300], { loop: true, fast: 0.07 }, [{ h: [0, 15], n: [2, 25], b: -1.2, f: [8, 9], g: [-7, 7.4], a: [8, 31], l: 0, o: [-4, 31], of: 1, r: -8 }, { h: [0, 15.6], n: [2, 25.4], b: -1.2, f: [8, 10], g: [-7, 8.6], a: [8, 32], l: 0, o: [-4, 32], of: 1, r: -12 }]);
  clip('bh_stomp', [120, 500], { contact: 0, fast: 0.02 }, [{ h: [-1, 5], n: [3, 13], b: -1.8, f: [12, 0], g: [-12, 0], a: [9, 10], l: 0, o: [-4, 9.4], of: 1, r: -18 }, { h: [-1, 6.4], n: [3, 15.4], b: -1.4, f: [12, 0], g: [-12, 0], a: [9, 12], l: 0, o: [-4, 11.4], of: 1, r: 0 }]);
  clip('bh_swat', [160, 60, 300], { contact: 1, snap: [0.6, 0.2, 0], fast: 0.04, quiet: false }, [
    { h: [-3, 11], n: [-6, 21], b: 1.2, f: [10, 0], g: [-9, 0], a: [-8, 26], l: 0, o: [1, 28], of: 1, r: 8 }, { h: [3, 10.4], n: [9, 19], b: -1, f: [13, 0], g: [-12, 0], a: [17, 22], l: 0, o: [8, 17], of: 1, r: 0 }, { h: [3, 9.4], n: [10, 17.4], b: -1.4, f: [13, 0], g: [-12, 0], a: [14, 10], l: 0, o: [4, 11], of: 1, r: -8 }]);
  clip('bh_lever', [200, 200, 60, 380], { contact: 2, snap: [0, 0.3, 0.7, 0], fast: 0.06 }, [
    { h: [-3, 8.6], n: [4, 16.6], b: -1.4, f: [10, 0], g: [-11, 0], a: [8, 12], l: 0, o: [-3, 14], of: 1, r: -10 }, { h: [1, 8], n: [9, 14.6], b: -1.6, f: [11, 0], g: [-11, 0], a: [13, 8], l: 0, o: [2, 10], of: 1, r: -4 },
    { h: [-5, 6], n: [0, 15.4], b: -1, f: [11, 0], g: [-10, 0], a: [8, 5.4], l: 0, o: [-3, 3], of: 1, r: 12 }, { h: [-5, 6.4], n: [0, 16], b: -0.8, f: [11, 0], g: [-10, 0], a: [8, 6], l: 0, o: [-3, 3.6], of: 1, r: 16 }]);
  // by both hands from the ropes over him, feet first through what is above
  clip('bh_under', [170, 170], { loop: true, fast: 0.07 }, [{ h: [2, 10], n: [-3, 20], b: 1, f: [12, 7], g: [8, 2], a: [-3, 37], l: 0, o: [2, 37.4], of: 1, r: 6 }, { h: [3, 10.6], n: [-3, 20.4], b: 0.8, f: [14, 9], g: [10, 4], a: [-3, 37], l: 0, o: [2, 37.4], of: 1, r: 8 }]);
  clip('bh_upkick', [120, 260], { contact: 0, fast: 0.03 }, [{ h: [6, 22], n: [-3, 18], b: -0.6, f: [16, 38], g: [12, 34], a: [-6, 34], l: 0, o: [-2, 35], of: 1, r: 30 }, { h: [5, 18], n: [-3, 19], b: 0, f: [15, 28], g: [11, 22], a: [-5, 36], l: 0, o: [0, 36.4], of: 1, r: 22 }]);
  clip('bh_one', [260, 260], { loop: true, fast: 0.1 }, [{ h: [-1, 12], n: [0, 23], b: 0.3, f: [2, -2], g: [-4, 1], a: [6, 15], l: 0, o: [1, 41], of: 1, r: 14 }, { h: [0, 12], n: [0.4, 23], b: 0.1, f: [4, 0], g: [-2, -3], a: [7, 16], l: 0, o: [1, 41], of: 1, r: 18 }]);
  clip('bh_grab', [90, 300], { contact: 0, fast: 0.04 }, [{ h: [-2, 12], n: [1, 23], b: 0.6, f: [1, -1], g: [-5, 2], a: [-6, 34], l: 0, o: [9, 40], of: 1, r: 30 }, { h: [-3, 10], n: [-1, 21], b: 0.8, f: [3, 1], g: [-5, 0], a: [-6, 34], l: 0, o: [7, 32], of: 1, r: 24 }]);
  // the pole stands before him: held, pushed at, let go
  clip('bh_gate', [140, 400], { fast: 0.05 }, [{ h: [-4, 10], n: [2, 20], b: -1, f: [9, 0], g: [-12, 0], a: [13, 25], l: 0, o: [12, 13], of: 1, r: -6 }, { h: [-7, 8], n: [-2, 17.6], b: -0.8, f: [8, 0], g: [-14, 0], a: [10, 23], l: 0, o: [9, 11], of: 1, r: -12 }]);
  // the pole over his shoulders, he is its axle
  clip('bh_axle', [130, 130], { loop: true, fast: 0.05 }, [{ h: [0, 10.4], n: [1, 20.4], b: 0.2, f: [10, 0], g: [-10, 0], a: [6, 24], l: 0, o: [-6, 24], oe: 1, e: 1, r: 6 }, { h: [0, 9.6], n: [1, 19.6], b: 0, f: [10, 0], g: [-10, 0], a: [7, 22], l: 0, o: [-6, 26], oe: 1, e: 1, r: 0 }]);
  clip('bh_toss', [140, 60, 500], { contact: 1, snap: [0.5, 0, 0], fast: 0.05 }, [{ h: [-1, 6], n: [2, 15], b: -1.2, f: [10, 0], g: [-10, 0], a: [9, 8], l: 0, o: [5, 7], of: 1, r: -8 }, { h: [0, 13], n: [1, 24], b: 0.6, f: [9, 0], g: [-9, 0], a: [8, 36], l: 0, o: [4, 36], of: 1, r: 26 }, { h: [0, 11], n: [1, 21.4], b: 0, f: [9, 0], g: [-9, 0], a: [9, 26], l: 0, o: [11, 24], of: 1, r: 16 }]);
  clip('bh_mow', [80, 60, 260], { contact: 1, snap: [0.5, 0, 0], fast: 0.03 }, [{ h: [-3, 6], n: [-6, 14], b: 0, f: [8, 0], g: [-10, 0], a: [-10, 10], l: 0, o: [-14, 2], r: 6 }, { h: [-3, 4.6], n: [-9, 11.6], b: 0.4, f: [21, 3], g: [2, 0], a: [-12, 2], l: 0, o: [-7, 17], r: 10 }, { h: [-3, 5], n: [-7, 13], b: 0, f: [18, 2], g: [2, 0], a: [-11, 2], l: 0, o: [-3, 15], r: 8 }]);
  clip('bh_open', [500, 500], { loop: true, fast: 0.1 }, [{ h: [-1, 11], n: [0, 21.6], b: 0.2, f: [9, 0], g: [-9, 0], a: [-9, 18], l: 0, o: [15, 25], of: 1, fg: 1, r: -8 }, { h: [-1, 10.8], n: [0, 21.4], b: 0.2, f: [9, 0], g: [-9, 0], a: [-9, 18], l: 0, o: [15, 25.4], of: 1, fg: 1, r: -8 }]);
  // he climbs his mast, and rides it down
  clip('bh_mast', [110, 110, 110, 110], { loop: true, fast: 0.05 }, [{ h: [-2, 14], n: [0, 24], b: 0.4, f: [7, 9], g: [6, 3], a: [7, 26], l: 0, o: [7, 36], of: 1, r: 12 }, { h: [-3, 13], n: [-1, 23], b: 0.8, f: [7, 4], g: [6, 9], a: [7, 35], l: 0, o: [7, 28], of: 1, r: 16 }, { h: [-2, 14], n: [0, 24], b: 0.4, f: [7, 9], g: [6, 3], a: [7, 26], l: 0, o: [7, 36], of: 1, r: 12 }, { h: [-3, 13], n: [-1, 23], b: 0.8, f: [7, 4], g: [6, 9], a: [7, 35], l: 0, o: [7, 28], of: 1, r: 16 }]);
  // what he thinks of a plank less: he looks after it, a hand still out; and on nothing but rope
  clip('bh_wince', [160, 420, 360], { fast: 0.09 }, [{ h: [-2, 8.6], n: [2, 20.4], b: -0.6, f: [11, 0], g: [-10, 0], a: [-8, 19], l: 0, o: [19, 9], fg: 1, r: -12 }, { h: [-1, 7.4], n: [4, 18.4], b: -1, f: [11, 0], g: [-10, 0], a: [-8, 17], l: 0, o: [21, 3], fg: 1, r: -20 }, { h: [-3, 9], n: [-1, 19], b: 0.2, f: [8, 0], g: [-11, 0], a: [-3, 21], l: 0, o: [9, 24], of: 1, fg: 1, r: -8 }]);
  clip('bh_wobble', [130, 110, 130, 110], { loop: true, fast: 0.07 }, [
    { h: [-1, 11], n: [-6, 20.6], b: 1.2, f: [3, 0], g: [-3, 0], a: [6, 22], l: 0, o: [-14, 24], r: -12 }, { h: [0, 11], n: [-2, 21], b: 0.4, f: [3, 0], g: [-3, 0], a: [7, 24], l: 0, o: [-13, 29], r: -18 },
    { h: [2, 10.6], n: [6, 19.6], b: -0.8, f: [3, 0], g: [-7, 5], a: [9, 25], l: 0, o: [-7, 30], r: -20 }, { h: [0, 11], n: [0, 21], b: 0.4, f: [3, 0], g: [-4, 1], a: [7, 24], l: 0, o: [-12, 28], r: -14 }]);
  // by one hand from the last rope, and the other arm as far down as an arm goes
  clip('bh_down', [240, 300, 300], { loop: true, loopFrom: 1, fast: 0.1, snap: [0.3, 0, 0] }, [{ h: [-3, 13], n: [1, 24], b: 0.4, f: [-3, 0], g: [-9, 3], a: [0, 41], l: 0, o: [12, 20], fg: 1, r: -14 }, { h: [-6, 15], n: [2, 23], b: -0.6, f: [-9, 1], g: [-14, 5], a: [-1, 41], l: 0, o: [15, 4], fg: 1, r: -34 }, { h: [-6, 15], n: [2.4, 22.6], b: -0.8, f: [-9, 1.6], g: [-14, 5.6], a: [-1, 41], l: 0, o: [15.6, 3], fg: 1, r: -38 }]);
  // yours: by the hands from a rope, up again, one leg through the bridge, looking over the edge, pressed against his pole, looking into the sky
  clip('bhp_hang', [180, 160, 180, 160], { loop: true, fast: 0.05 }, null, [{ h: [-4, 6.4], n: [-1, 15], b: 0.4, f: [-5, -5], g: [-1, -3], a: [3, 26.6], l: 0, o: [5, 26.8], of: 1, r: 16 }, { h: [-3, 6], n: [-0.6, 14.8], b: 0.6, f: [1, -3], g: [-6, -4], a: [3, 26.6], l: 0, o: [5, 26.8], of: 1, r: 22 }, { h: [0, 6.4], n: [0, 15], b: 0.2, f: [5, 0], g: [-1, -4], a: [3, 26.6], l: 0, o: [5, 26.8], of: 1, r: 10 }, { h: [-3, 6], n: [-1, 14.8], b: 0.6, f: [-2, -5], g: [3, -1], a: [3, 26.6], l: 0, o: [5, 26.8], of: 1, r: 20 }]);
  clip('bhp_haul', [120, 160, 140, 160], { fast: 0.07, snap: [0.4, 0.3, 0.3, 0] }, null, [{ h: [-4, 7.4], n: [-0.6, 16.4], b: 0.4, f: [2, 0], g: [-4, -3], a: [4, 25], l: 0, o: [6, 25.4], of: 1, r: 20 }, { h: [-4, 6], n: [2, 14.4], b: -1.2, f: [-2, 0], g: [-8, -2], a: [5, 14], l: 0, o: [8, 14], of: 1, r: 4 }, { h: [-3, 9], n: [4, 14.6], b: -1.6, f: [4, 4], g: [-7, 0], a: [5, 4], l: 0, o: [9, 4], of: 1, r: -14 }, { h: [-3, 6.6], n: [3, 13.6], b: -1.4, f: [4, 0], g: [-6, 0], a: [-6, 7], s: 200, o: [8, 1], of: 1, r: 10 }]);
  clip('bhp_through', [90, 300, 160], { fast: 0.03 }, null, [{ h: [-1, 0.6], n: [2, 9], b: -1.2, f: [1, -9], g: [-9, 0.4], a: [9, 5], s: 20, o: [-6, 2], r: -20 }, { h: [-1, 1.4], n: [0, 10.6], b: 0.4, f: [2, -8], g: [-9, 0.4], a: [9, 3], s: 14, o: [-7, 1], r: 24 }, { h: [-2, 5], n: [3, 12], b: -1.2, f: [3, -2], g: [-8, 0], a: [9, 3], s: 12, o: [-4, 1], r: -10 }]);
  clip('bhp_peer', [180, 600], { fast: 0.09 }, null, [{ h: [-2, 9.4], n: [2, 17], b: -0.8, f: [4, 0], g: [-7, 0], a: [-8, 13], s: 200, o: [7, 15], of: 1, r: -24 }, { h: [-3, 8.4], n: [5, 13.6], b: -1.6, f: [4, 0], g: [-8, 0], a: [-9, 14], s: 196, o: [7, 6], of: 1, r: -46 }]);
  clip('bhp_press', [90, 90], { loop: true, fast: 0.04 }, null, [{ h: [-4, 8], n: [4, 14.6], b: -1, f: [-1, 0], g: [-12, 0], a: [8, 17], s: 62, o: [9, 13], of: 1, r: -14 }, { h: [-4, 7.6], n: [4.4, 14], b: -1, f: [1, 0], g: [-11, 0], a: [8, 16.4], s: 60, o: [9, 12.6], of: 1, r: -18 }]);
  clip('bhp_up', [120, 700], { fast: 0.1 }, null, [{ h: [-1, 9], n: [-2, 17.8], b: 0.4, f: [4, 0], g: [-5, 0], a: [6, 15], s: 76, o: [7, 13], of: 1, r: 14 }, { h: [-1, 9.4], n: [-3, 18], b: 1, f: [4, 0], g: [-5, 0], a: [5, 12], s: 60, o: [6, 11], of: 1, r: 44 }]);
  clip('bhp_want', [200, 500], { loop: true, loopFrom: 1, fast: 0.08 }, null, [{ h: [-3, 9], n: [2, 17], b: 0.6, f: [-6, 1], g: [-10, 4], a: [-8, 12], l: 0, o: [10, 26], of: 1, fg: 1, r: 24 }, { h: [-3, 8], n: [0, 16.6], b: 1, f: [-3, -3], g: [-9, 1], a: [-10, 16], l: 0, o: [7, 28], of: 1, fg: 1, r: 34 }]);

  // folded over the hand rope like washing
  clip('bhp_wash', [260, 260], { loop: true, fast: 0.04 }, null, [{ h: [0, 13], n: [6.4, 7], b: 1.6, f: [-6, 2], g: [-9, 5], a: [9, -3], s: 268, o: [6, -4], r: -76 }, { h: [0, 13], n: [5.6, 6.2], b: 1.8, f: [-4, 0.6], g: [-8, 3], a: [6, -4], s: 274, o: [3, -5], r: -88 }]);

  // movements of every Rival without the pole in his hands
  function bare(n, dur, q) { clip('bh0_' + n, dur, q, V7[n].map(function (p) { var r = {}, k; for (k in p) r[k] = p[k]; r.l = 0; delete r.in; return r; })); }
  bare('flip', [80, 60, 60, 60, 60, 110], { snap: [0.4, 0, 0, 0, 0, 0], fast: 0.05, go: [-90, 60] }); bare('bigboot', [70, 100, 130, 130], { contact: 2, snap: [0.3, 0.6, 0, 0], fast: 0.03 }); bare('sprint', [55, 45, 55, 55, 45, 55], { loop: true, fast: 0.05, go: [420, 0], wind: -600 });

  // ================================================================ the pole while a move leads it, drawn as his body draws it (bridge_body.js). l, m: how long in front of and behind the hand. bend: how far its middle is pushed
  function pole(g, x, y, a, l, m, bend) {
    var c = M.cos(a), s = M.sin(a), n = l + m, i, u, b, px, py, j, z = n < 60 ? 0.5 : 1; for (j = 0; j < 2; j++) for (i = -m; i <= l; i += 0.7) { u = (i + m) / n; b = bend ? bend * 4 * u * (1 - u) : 0; px = x + c * i - s * b; py = y + s * i + c * b + M.abs(c) * 5 * (2 * u - 1) * (2 * u - 1) * z; if (!j) fill(g, INK, px - 1.5, py - 1.5, 3, 3); else if (h(M.floor((i + m) / 2.4), 7, 330) > 0.34) fill(g, MT[5], px - (M.abs(c) > 0.6 ? 0.5 : 1), py - (M.abs(c) > 0.6 ? 1 : 0.5), 1, 1); }
    for (j = 0; j < 2; j++) { i = j ? l : -m; px = x + c * i; py = y + s * i + M.abs(c) * 5 * z; fill(g, INK, px - 2.5, py - 3, 5, 6); fill(g, INK, px - 3, py - 2, 6, 4); fill(g, MT[4], px - 1, py - 2, 2, 2); }
    for (i = -5; i <= 5; i += 2.5) { u = (i + m) / n; b = bend ? bend * 4 * u * (1 - u) : 0; fill(g, INK, x + c * i - s * b - 2, y + s * i + c * b + M.abs(c) * 5 * (2 * u - 1) * (2 * u - 1) * z - 2, 4, 4); }
  }
  // where his hand is in the world, the ride of the bridge counted in
  function grip(a) { var q = a.rig7 && a.rig7.hist, y = a.y + B.ride(a); return q && q[0] === q[0] ? [a.x + (a.flip ? -q[0] : q[0]), y - q[1]] : [a.x + (a.flip ? -10 : 10), y - 24]; }
  function drawPole(g, ox, fy) { var p; if (W && W.off && T > W.off) { W.on = 0; W.off = 0; } if (!W || !W.on) return; if (W.hand) { p = grip(W.hand); W.x = p[0]; W.y = p[1]; } pole(g, W.x + W.ox - ox, fy + W.y + W.oy, W.a, W.l, W.m, W.bend); }
  // angles as he sees them: 0 ahead of him, up is positive
  function ang(d, deg) { var r = deg * PI / 180; return d > 0 ? -r : PI + r; }
  function turnTo(d, deg, sec, e) { tw(W, 'a', ang(d, deg), sec, e); }
  function take(A, d, deg) { W.on = 1; W.off = 0; W.hand = A; W.a = ang(d, deg || 0); W.ox = W.oy = W.bend = 0; W.l = W.m = HALF; }
  function tip(way) { var n = way < 0 ? -W.m : W.l; return [W.x + W.ox + M.cos(W.a) * n, W.y + W.oy + M.sin(W.a) * n]; }

  // ================================================================ words that several moves use
  function add(cell, id, flags, fn) {
    F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); var tk = st.tick, was = o.left; o.keep = true; need = M.min(o.left, { S: 3, F: 2, G: 1 }[cell]);
      st.tick = function (dt) { if (tk) tk(dt); tick(dt * R.Engine.timeScale); A.drift = L.drift = 0; }; S.fx.front.push(drawPole);
      try { yield* fn(c, A, L, d); while (need > 0) bust(L.x); if (was !== o.left && o.left <= 3) yield* wince(A, L, d); } finally { st.tick = tk; o.downT = 0; o.grip.p = o.grip.r = false; A.airborne = L.airborne = false; A.land = L.land = ''; W.on = 0; }
    });
  }
  // one plank goes, the nearest to x; those two that they stand on in the end last of all
  function bust(x, dust) {
    var i, b = -1, w, m = 999, p = o.planks; if (need <= 0) return -1; for (i = 0; i < 12; i++) if (p[i]) { w = M.abs(B.X(i) - x) + (i === 3 || i === 8 ? 60 : i === 2 || i === 9 ? 30 : 0); if (w < m) { m = w; b = i; } }
    if (b < 0) return -1; need--; B.drop(S, b); k.shake(3.4); k.kick(0, 4); H.stone(S, B.X(b), B.Y(B.X(b)), 5, 1); return b;
  }
  function off(a) { k.halt(a); a.land = ''; a.airborne = false; a.sink = false; if (a.y !== 0) a.y = 0; }
  function put(a, x, y) { k.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = a.y !== 0; a.land = ''; }
  function own(a, on) { var q = a === S.V ? 'r' : 'p'; if (on === o.grip[q]) return; if (on) { a.y += B.ride(a); o.grip[q] = true; } else { o.grip[q] = false; if (a.y > -1) a.y = 0; } }
  function thud(a, v) { off(a); B.hit(S, a.x, 0.7 + v); k.shake(2 + 4 * v); k.kick(0, 5 * v); sfx('land', 0.9 - 0.3 * v); sfx('clank', 0.45, 0.4 * v); }
  function tap(L, y, dir, v) { v = v || 1; L.white = 30; L.hurt = 0.1; k.hold(0.045 * v); k.kick(dir * 4 * v, 1); k.shake(2.4 * v); k.spark(L.x, y, 10, dir > 0 ? -0.4 : PI + 0.4, 1.5, 260, 10, 9); sfx('hit', 0.9, 0.7); }
  function wood(p, v) { sfx('clank', p || 0.7, v === undefined ? 0.8 : v); sfx('stone', (p || 0.7) * 1.8, 0.35); }
  function hx(d) { return S.mid - d * 32.5; }
  function lx(d) { return S.mid + d * 32.5; }
  function walk(A, d, x, t) { x = x === undefined ? hx(d) : x; k.play(A, 'walk'); A.flip = d < 0; k.go(A, x, t || M.max(0.2, M.abs(x - A.x) / 80), k.eIO); }
  // the pole goes back to his body: for a moment both draw it on the same line
  function tidy(A, d) { k.play(A, 'idle', 0.3); W.hand = A; turnTo(d, 8, 0.2); tw(W, 'l', 44, 0.2); tw(W, 'm', 62, 0.2); W.off = T + 0.3; }
  function aim(A, x, y) { var p = grip(A), a = M.atan2(y - p[1], x - p[0]); while (a - W.a > PI) a -= 2 * PI; while (a - W.a < -PI) a += 2 * PI; return a; }
  // you, hanging on the ropes under your place, and up again
  function* haul(L, x) { k.play(L, 'bhp_haul', 0.5); k.go(L, x, 0.44, k.eIO); k.lift(L, B.Y(x), 0.4, k.eIO); L.land = ''; sfx('step', 1.4, 0.6); sfx('swing', 0.7, 0.4); yield 0.44; own(L, false); off(L); B.hit(S, L.x, 0.3); yield 0.08; }
  // the bridge throws you back on your feet: it is a net as well
  function* net(L, d, x) { thud(L, 0.7); k.play(L, 'slam', 0.06, 1, 1); yield 0.1; k.play(L, 'flip', 0.34, 1, 5); sfx('swing', 1.2, 0.7); k.hop(L, x, 26, 0.36); L.land = 'crouchland'; yield 0.37; k.play(L, 'crouchland', 0.2, 1, 2); yield 0.12; }
  // few planks left: he looks after the one that falls, and would rather have missed
  function* wince(A, L, d) {
    A.flip = d < 0; off(A); W.on = 1; W.off = 0; W.hand = A; turnTo(d, 12, 0.14); if (!L.airborne) L.flip = d > 0;
    if (o.left > 0) { k.play(A, 'bh_wince', 0.7); sfx('hunt_breath', 1.2, 0.5); near(1.15, S.mid - d * 6); yield 0.4; k.go(A, hx(d), 0.3); tidy(A, d); yield 0.3; }
    else { sfx('silence', 1, 0.6); k.play(A, 'bh_wobble'); near(1.2, A.x + d * 14); B.tear(S); turnTo(d, 24, 0.2); yield 0.22; sfx('swing', 0.6, 0.8); turnTo(d, -26, 0.26); yield 0.28; turnTo(d, 14, 0.24); yield 0.26; tidy(A, d); yield 0.2; }      // there is nothing under him now, and he knows who did it
  }

  // ================================================================ S: his Strike beats your Feint. Three planks
  // He jumps once. The wave does the rest: it comes to you plank by plank, throws you up, and his pole is there already.
  add('S', 'onejump', '', function* (c, A, L, d) {
    var x = A.x, i, y; take(A, d); near(1.2, S.mid); k.play(L, 'tell_F', 0.3, 0, 3); k.go(L, L.x - d * 8, 0.3, k.eIO); k.play(A, 'bh_load', 0.26); B.hit(S, x, 0.5); sfx('swing', 0.6, 0.6); yield 0.27;
    loose(1.08); k.play(A, 'bh_tuck'); sfx('leap', 0.7); A.trail = 0.6; k.hop(A, x + d * 5, 74, 0.52); turnTo(d, 8, 0.2); yield 0.2; k.play(L, 'bhp_up', 0.2); sfx('silence', 1, 0.4); yield 0.3;
    off(A); k.pose(A, 'bh_stomp', 0); turnTo(d, 0, 0.04); B.hit(S, x, 2); k.shake(6); k.kick(0, 9); sfx('land', 0.4); sfx('hunt_step', 0.6, 0.9); k.hold(0.05); yield 0.05; k.play(A, 'bh_stomp', 0.3, 1, 1);
    for (i = 0; i < 3; i++) { bust(x + d * (22 + i * 13)); sfx('swing', 0.9 + i * 0.25, 0.8); yield 0.075; }
    k.play(L, 'flung'); L.trail = 0.7; k.hop(L, L.x - d * 12, 84, 0.62); sfx('whoosh_s', 1.3, 0.7); k.play(A, 'bh_swat', 0.36, 0, 0); turnTo(d, 128, 0.3); yield 0.4; k.go(A, L.mx1 - d * 52, 0.1, k.eIn); k.cut(A, 'bh_swat', 0.09); tw(W, 'a', aim(A, L.x, L.y + 14), 0.09, k.eIn); sfx('whoosh_s', 1); yield 0.09;
    y = L.y; k.halt(L); L.y = y; W.a = aim(A, L.x - d * 4, y - 12); k.ring(L.x, y - 14, 34, 1, 0.2, 23, 4); H.land(c, S, d); wood(0.55, 1); L.airborne = true; k.play(L, 'flung'); L.trail = 0.4; k.hop(L, lx(d) + d * 9, 16, 0.3); tw(W, 'a', aim(A, L.x + d * 20, 20), 0.12); yield 0.29; yield* also(function* () { yield 0.1; tidy(A, d); k.go(A, hx(d), 0.34, k.eIO); }, net(L, d, lx(d)));
  });

  // The pole goes under the boards, and he leans on it: up goes the first, up goes the second. You are standing on the third.
  add('S', 'lever', 'h', function* (c, A, L, d) {
    var i, x = L.x, bd = { a: 0, x: 0, y: 0, on: 0 }, n = 42, u; take(A, d, 0); near(1.25, S.mid); k.play(L, 'dash', 0.1); k.go(L, S.mid + d * 26, 0.2, k.eIO); x = S.mid + d * 26; k.play(A, 'bh_lever', 0.34, 0, 1); k.go(A, S.mid - d * 40, 0.24, k.eIO); turnTo(d, -13, 0.22);  sfx('charge', 1.4, 0.3); yield 0.22; k.play(L, 'tell_F', 0.3, 1, 3);
    tw(W, 'l', 72, 0.12, k.eIn); tw(W, 'm', 34, 0.12, k.eIn); W.oy = 6; wood(1.2, 0.6); yield 0.16;
    for (i = 0; i < 2; i++) { k.cut(A, 'bh_lever', 0.05); turnTo(d, 12, 0.05, k.eIn); yield 0.05; bust(S.mid + d * (-6 + i * 15)); if (!i) { o.downT = o.down = 0.9; jump(1.15, S.mid); } wood(0.8 + i * 0.25, 1); B.strand(S, S.mid + d * i * 14); L.flip = d > 0; if (!i) k.play(L, 'stagger', 0.3, 0, 1); else { k.play(L, 'bhp_peer', 0.16); L.flip = d > 0; } yield 0.1; k.play(A, 'bh_lever', 0.12, 1, 1); k.go(A, A.x + d * 7, 0.1); turnTo(d, -12, 0.1); yield 0.15; }
    sfx('silence', 1, 0.3); yield 0.07; k.cut(A, 'bh_lever', 0.05); turnTo(d, 26, 0.05, k.eIn); yield 0.05; o.downT = o.down = 0; loose(1.2); bust(x); H.land(c, S, d); wood(0.45, 1); k.ring(x, -4, 40, 0.3, 0.24, 23, 4); k.line(x, 4, x + d * 8, -80, 4, 0.18, MT[6]);
    // the board under you is a slide now: down it on your back, and by the hands from its end
    bd.on = 1; bd.x = lx(d) - d * 12; bd.a = -d * 0.3; S.fx.back.push(function (g, ox, fy) { if (!bd.on) return; var c1 = M.cos(bd.a), s1 = M.sin(bd.a), X = bd.x - ox, Y1 = fy + B.Y(bd.x), j, q; for (j = 0; j < n; j += 0.8) { q = j * d; fill(g, INK, X + q * c1 - 2, Y1 + q * s1 - 2, 4, 5); if (h(j >> 1, 3, 331) > 0.4) fill(g, MT[4], X + q * c1, Y1 + q * s1 - 2, 1, 1); } });
    own(L, true); L.airborne = true; tw(bd, 'a', d * 1.25, 0.5, k.eIn); k.play(L, 'slam', 0.3, 0, 1); sfx('whoosh_s', 1.1); sfx('stone', 0.6, 0.6); L.flip = d > 0;
    for (i = 0; i < 14; i++) { u = 6 + 30 * M.pow(i / 13, 1.6); L.x = L.px = bd.x + d * u * M.cos(bd.a); L.y = B.Y(bd.x) + u * M.sin(bd.a * d) - 3; if (i === 5) { tidy(A, d); tw(W, 'oy', 0, 0.2); k.go(A, hx(d), 0.3, k.eIO); } yield 0.034; }
    k.play(L, 'bhp_hang'); W.sw = 0; for (i = 0; i < 14; i++) { bd.a = d * (1.42 + 0.32 * M.sin(i * 0.55) * (1 - i / 15)); L.x = L.px = bd.x + d * n * M.cos(bd.a); L.y = B.Y(bd.x) + n * M.sin(bd.a * d) + 25; if (!i) { B.hit(S, L.x, 1.2); sfx('clank', 0.7); sfx('swing', 0.8, 0.9); k.shake(3); } yield 0.03; }
    k.go(L, lx(d), 0.2, k.eIO); k.lift(L, B.Y(lx(d)) + 26, 0.2, k.eOut); yield 0.2; bd.on = 0; sfx('crack', 1.1, 0.5); yield* haul(L, lx(d));
  });

  // He lets go of the bridge, swings under it on the ropes, and comes up through the floor with both boots where you stand.
  add('S', 'frombelow', 'h', function* (c, A, L, d) {
    var x = A.x, X, i, u, a; take(A, d); near(1.2, S.mid); k.play(L, 'dash', 0.1); X = S.mid + d * 18; k.go(L, X, 0.3, k.eIO); k.play(A, 'bh_load', 0.16); yield 0.18; k.cut(L, 'thrust', 0.14); W.hand = null; W.a = ang(d, 0); W.x = x; tw(W, 'y', B.Y(x) - (o.ropes > 1 ? 4 : 31), 0.08); S.fx.hook = function () { if (!W.hand && T > 0.5) W.y = B.Y(W.x) - (o.ropes > 1 ? 4 : 31); }; own(A, true); k.play(A, 'bh_tuck'); sfx('leap', 0.6); k.lift(A, 54, 0.2, k.eIn); yield 0.14; sfx('whoosh_f', 1.2, 0.6);      // your point goes over nothing: he is not there
    loose(1.1); jump(1, S.mid); o.downT = 0.25; yield 0.06; k.play(A, 'bh_under'); B.hit(S, A.x, 1.1); sfx('swing', 0.5); k.play(L, 'bhp_peer', 0.3); L.flip = d > 0 ? true : false; A.trail = 0.6;
    for (i = 0; i <= 8; i++) { u = i / 8; a = 0.5 - 0.5 * M.cos(u * PI); A.x = A.px = x - d * 6 + (X + d * 2 - x) * a; A.y = 54 + 12 * M.sin(u * PI); if (i === 3 || i === 5) sfx('swing', 0.7 + i * 0.1, 0.5); if (i === 4) L.flip = d < 0; yield 0.034; }
    L.flip = d > 0; A.y = 56; k.play(L, 'bhp_peer', 0.1, 1, 1); sfx('silence', 1, 0.4); yield 0.1; k.pose(A, 'bh_upkick', 0); k.lift(A, 42, 0.05, k.eOut); yield 0.035; L.y = -16; L.airborne = true; bust(X); bust(X - 9); bust(X + 9); H.land(c, S, d); sfx('door_burst', 1.4, 0.8); wood(0.5, 1); H.stone(S, X, -4, 16, d); k.ring(X, -6, 48, 0.4, 0.26, 23, 4); o.downT = 0;
    L.airborne = true; k.play(L, 'flung'); L.trail = 0.7; k.hop(L, X + d * 9, 46, 0.42); yield 0.1; k.play(A, 'bh_under'); k.lift(A, 56, 0.2, k.eIn); yield 0.12;
    for (i = 0; i <= 6; i++) { u = i / 6; A.x = A.px = X + (hx(d) - d * 6 - X) * u; A.y = 54 + 8 * M.sin(u * PI) - 8 * u; yield 0.036; } k.play(A, 'bh0_flip', 0.36, 1, 5); sfx('leap', 1); k.hop(A, hx(d), 62, 0.4, B.Y(hx(d)));      // back the way he came, up on his own side
    yield 0.06; L.land = ''; thud(L, 0.8); k.play(L, 'slam', 0.05, 1, 1); L.y = 3; sfx('crack', 1.2, 0.6); yield 0.33; own(A, false); off(A); k.play(A, 'bh_stomp', 0.2, 1, 1); S.fx.hook = null; i = W.y; take(A, d, 0); u = grip(A); W.oy = i - u[1]; tw(W, 'oy', 0, 0.16); B.hit(S, A.x, 1); sfx('land', 0.8); wood(1, 0.5); yield 0.08; k.play(L, 'rise', 0.26); k.go(L, lx(d), 0.26); yield 0.26;
  });

  // ================================================================ G: his Guard beats your Strike. One plank
  // He sets the pole upright between two boards like a bar in a gate. You run into it, it bends like a bow; and you are the arrow.
  add('G', 'gate', '', function* (c, A, L, d) {
    var x = S.mid - d * 14, i, q; take(A, d); near(1.2, S.mid); k.play(A, 'bh_gate', 0.2, 0, 0); k.go(A, x - d * 25, 0.2, k.eIO); turnTo(d, 88, 0.16); sfx('whoosh_f', 0.8, 0.6); k.play(L, 'sprint'); L.trail = 0.4; k.go(L, x + d * 34, 0.24, k.eLin); yield 0.17;
    W.hand = null; W.a = PI / 2; W.x = x; W.y = B.Y(x) - 26; W.l = 34; W.m = 44; B.hit(S, x, 0.6); wood(0.7, 0.9); H.stone(S, x, 0, 5, d); yield 0.08; k.cut(L, 'strike', 0.1); k.go(L, x + d * 15, 0.1, k.eIn); yield 0.1;
    k.play(L, 'bhp_press'); k.spark(x, -26, 12, d > 0 ? 0 : PI, 1.4, 200, 10, 9); sfx('clash_g', 0.8); k.shake(2.4); tw(W, 'bend', d * 17, 0.34, k.eOut); k.go(L, x - d * 2, 0.34, k.eOut); k.play(A, 'bh_gate', 0.3, 1, 1); k.go(A, A.x - d * 12, 0.34, k.eOut); near(1.55, x); for (i = 0; i < 4; i++) { sfx('swing', 0.5 + i * 0.13, 0.7); B.strand(S, x + d * (i * 7 - 10)); yield 0.09; } W.bend += d * 2; sfx('silence', 1, 0.3); yield 0.16;      // it creaks. You begin to see it
    tw(W, 'bend', -d * 9, 0.05, k.eIn); k.play(A, 'bh_axle'); yield 0.04; H.land(c, S, d); sfx('swing', 1.8, 1); sfx('whoosh_s', 0.7); wood(0.5, 1); loose(1.1); L.airborne = true; k.play(L, 'flung'); L.trail = 0.6; k.hop(L, lx(d) + d * 2, 20, 0.3); k.line(x, -24, lx(d) + d * 6, -30, 4, 0.18, MT[6]); q = { b: 9 }; tw(W, 'bend', d * 6, 0.07); yield 0.08; tw(W, 'bend', -d * 4, 0.07); yield 0.08; tw(W, 'bend', d * 2, 0.07); yield 0.1; tw(W, 'bend', 0, 0.06); yield 0.03;
    off(L); L.x = L.px = lx(d) + d * 2; L.flip = d > 0; bust(L.x + d * 13); k.play(L, 'bhp_through', 0.5, 0, 2); thud(L, 0.8); sfx('crack', 1.2, 0.6); yield 0.2;      // one leg goes through
    k.play(A, 'bh_gate', 0.2, 0, 0); k.go(A, x - d * 18, 0.16); yield 0.16; W.a = d > 0 ? -PI / 2 : PI * 1.5; W.y = W.y; q = W.l; W.l = W.m; W.m = q; W.hand = A; tidy(A, d); k.go(A, hx(d), 0.3, k.eIO); yield 0.14; k.play(L, 'bhp_haul', 0.3, 2, 3); k.go(L, lx(d), 0.26); yield 0.28;
  });

  // You hit one end of the pole. He is its axle, and the other end is on its way.
  add('G', 'otherend', 'l', function* (c, A, L, d) {
    var i, a0, y; take(A, d, 0); near(1.25, S.mid); k.play(A, 'bh_axle'); W.oy = -2; k.go(A, S.mid - d * 23, 0.24, k.eIO); turnTo(d, 22, 0.2); k.play(L, 'leap', 0.12); L.trail = 0.3; k.hop(L, S.mid + d * 24, 26, 0.3); sfx('leap', 1.3, 0.6); yield 0.2; k.cut(L, 'strike', 0.1); yield 0.1; off(L);
    k.spark(S.mid + d * 12, -34, 12, -PI / 2, 2, 220, 10, 9); wood(0.9, 1); k.hold(0.05); k.shake(2); a0 = ang(d, 22); W.a = a0; tw(W, 'a', a0 + d * 1.2, 0.09, k.eIn); yield 0.09; bust(S.mid - d * 6); sfx('whoosh_s', 1.1); tw(W, 'a', a0 + d * (PI + 0.75), 0.13, k.eLin); k.play(L, 'strike', 0.2, 4, 5); yield 0.12;      // through a board, and round
    H.land(c, S, d); wood(0.6, 1); k.ring(L.x, -16, 28, 1, 0.18, 23, 3); L.airborne = true; k.play(L, 'launch', 0.3, 0, 2); k.lift(L, -26, 0.14, k.eOut); y = W.a; tw(W, 'a', a0 + d * (2 * PI + 0.9), 0.17, k.eLin); near(1.35, S.mid + d * 8); sfx('whoosh_s', 1.3, 0.8); yield 0.17;      // and because it is turning
    tap(L, L.y - 18, d, 1.4); wood(0.45, 1); k.play(L, 'flung'); L.trail = 0.5; loose(1.15); k.hop(L, lx(d) + d * 4, 16, 0.3, o.ropes < 2 ? -13 : 0); tw(W, 'a', a0 + d * (4 * PI - 0.38), 0.55, k.eOut); for (i = 0; i < 4; i++) { sfx('whoosh_f', 1.2 - i * 0.18, 0.5 - i * 0.1); yield 0.085; }
    if (o.ropes < 2) {      // over the hand rope, and there you hang like washing
      k.halt(L); L.land = ''; L.airborne = false; L.x = L.px = lx(d) + d * 4; L.flip = d < 0; k.play(L, 'bhp_wash'); B.hit(S, L.x, 1.3); sfx('string', 0.6, 0.9); for (i = 0; i < 13; i++) { L.y = -13 + 6 * M.sin(i * 0.9) * (1 - i / 13); if (i === 6) { W.a = ang(d, 0); tidy(A, d); tw(W, 'oy', 0, 0.2); k.go(A, hx(d), 0.24, k.eIO); } yield 0.036; }
      k.play(L, 'crouchland', 0.24, 1, 3); L.flip = d > 0; k.hop(L, lx(d), 4, 0.16); yield 0.17; off(L); B.hit(S, L.x, 0.5); sfx('step', 0.7); yield 0.14; return;
    }
    off(L); k.play(L, 'crouchland', 0.2, 1, 2); L.skid = 0.2; B.hit(S, L.x, 0.8); sfx('land', 1); k.go(L, lx(d), 0.24, k.eOut); yield 0.18; W.a = ang(d, 0); tidy(A, d); tw(W, 'oy', 0, 0.2); k.go(A, hx(d), 0.24, k.eIO); yield 0.16;
  });

  // He climbs his own pole like a mast, stands over your blow, and lets the mast fall.
  add('G', 'mast', 'h', function* (c, A, L, d) {
    var x = S.mid - d * 22, X = S.mid + d * 40, i, a, r = 78, q = { a: 0, on: 0 }; take(A, d); near(1.1, S.mid); k.play(A, 'bh_gate', 0.14, 0, 0); k.go(A, x - d * 12, 0.16, k.eIO); turnTo(d, 88, 0.14); k.play(L, 'sprint'); L.trail = 0.4; k.go(L, S.mid + d * 14, 0.3, k.eIn); yield 0.16;
    W.hand = null; W.a = -PI / 2; W.x = x; W.y = B.Y(x); W.l = 84; W.m = 6; wood(0.6, 0.9); B.hit(S, x, 0.7); loose(1.1); own(A, true); k.play(A, 'bh_mast'); A.x = A.px = x - d * 10; A.trail = 0.4; k.lift(A, -52, 0.26, k.eOut); for (i = 0; i < 3; i++) { sfx('step', 1.2 + i * 0.2, 0.7); yield 0.04; }
    k.cut(L, 'strike', 0.1); k.go(L, x + d * 24, 0.1, k.eIn); yield 0.1; k.spark(x, -22, 9, -PI / 2, 2, 190, 10, 9); wood(1.1, 1); k.shake(2); k.play(L, 'lock', 0.2); yield 0.16; sfx('swing', 0.6, 0.6);
    k.play(L, 'bhp_up', 0.14); k.play(A, 'bh_tuck'); A.flip = d < 0; yield 0.12; sfx('silence', 1, 0.4); tw(q, 'a', 1, 0.4, k.eIn); L.flip = d < 0; k.play(L, 'sprint'); k.go(L, X, 0.36, k.eIO);      // you run the way it falls
    q.on = 1; S.fx.hook = function () { a = -PI / 2 + d * q.a * 1.46; W.a = a; if (q.on) { A.x = A.px = x + M.cos(a) * r * 0.86 - d * 9; A.y = W.y + M.sin(a) * r * 0.86 + 6; } }; yield 0.2;
    q.on = 0; k.play(A, 'bh0_flip', 0.5, 1, 5); k.hop(A, hx(d), 22, 0.5, B.Y(hx(d))); A.airborne = true; A.trail = 0.4; sfx('leap', 1, 0.7); sfx('whoosh_s', 0.6); yield 0.19;      // he steps off half way
    L.flip = d > 0; bust(X + d * 4); H.land(c, S, d); wood(0.4, 1); sfx('door_burst', 1.2, 0.6); k.ring(X, -4, 52, 0.28, 0.28, 23, 4); B.hit(S, X, 1.6); k.shake(6); off(L); k.play(L, 'slam', 0.05, 1, 1); st.top = 'r'; yield 0.28; S.fx.hook = null; k.play(L, 'slam', 0.2, 2, 3); L.skid = 0.2;
    yield 0.06; own(A, false); off(A); A.flip = d < 0; k.play(A, 'bh_open', 0.2); B.hit(S, A.x, 1); sfx('land', 0.9); W.a = d > 0 ? W.a : W.a; tw(W, 'x', hx(d) - d * 8, 0.24, k.eOut); tw(W, 'y', -22, 0.24, k.eOut); tw(W, 'a', ang(d, 6), 0.22); tw(W, 'l', HALF, 0.24); tw(W, 'm', HALF, 0.24); sfx('whoosh_f', 0.9, 0.5); yield 0.22; tidy(A, d); wood(1, 0.6); k.play(L, 'rise', 0.26); k.go(L, lx(d), 0.24); yield 0.3;
  });

  // ================================================================ F: his Feint beats your Guard. Two planks
  // He slips and falls. You lower your sword and look after him. Then a hand has your ankle.
  add('F', 'hefell', 'h', function* (c, A, L, d) {
    var X = S.mid + d * 20, x = A.x, i, q; take(A, d); near(1.25, S.mid - d * 10); k.play(A, 'bh_wobble'); k.play(L, 'guard', 0.2, 0, 1); turnTo(d, 24, 0.14); sfx('swing', 0.7, 0.8); B.hit(S, x, 0.5); yield 0.18; turnTo(d, -28, 0.18); B.hit(S, x, 0.6); sfx('stone', 1.6, 0.5); yield 0.2;
    W.hand = null; own(A, true); k.play(A, 'br_drop'); k.lift(A, 150, 0.56, k.eIn); W.y -= 2; tw(W, 'y', 170, 0.62, k.eIn); tw(W, 'a', W.a - d * 2.4, 0.6, k.eLin); sfx('whoosh_f', 0.6, 0.7); o.downT = 0.5; loose(1.1); jump(1, S.mid); k.play(L, 'guard', 0.2, 2, 2); yield 0.56; A.hidden = true; W.on = 0; sfx('silence', 1, 0.7);
    k.play(L, 'walk'); k.go(L, X, 0.34, k.eLin); L.flip = d > 0; near(1.4, X); o.downT = 0; yield 0.34; k.play(L, 'bhp_peer', 0.3); yield 0.42;                                    // nothing. The river
    jump(1.5, X - d * 4); put(A, X - d * 6, 82 + B.Y(X)); A.hidden = false; A.flip = d < 0; k.play(A, 'bh_one'); k.lift(A, 55 + B.Y(X), 0.08, k.eOut); k.play(A, 'bh_grab', 0.3); yield 0.07; bust(X); sfx('crack', 0.6); sfx('yank', 0.7); L.hurt = 0.1; k.hold(0.06); k.shake(3); k.play(L, 'bhp_through', 0.1, 0, 0); L.x = L.px = X; k.lift(A, 68, 0.12, k.eIn); yield 0.24;
    k.play(L, 'bhp_through', 0.1, 1, 1); k.halt(A); jump(1.1, S.mid); k.play(A, 'bh0_flip', 0.34, 1, 4); own(A, true); k.go(A, X - d * 40, 0.24, k.eIO); k.lift(A, -34, 0.24, k.eOut); sfx('leap', 0.7); A.trail = 0.4; st.top = 'r'; yield 0.24; k.cut(A, 'bh0_bigboot', 0.09); k.lift(A, B.Y(X - d * 40) - 8, 0.1, k.eIn); yield 0.09;      // up over the edge, and the boot
    bust(X + d * 9); H.land(c, S, d); sfx('hit', 0.6, 1); sfx('door_burst', 1.6, 0.6); k.ring(X, -12, 34, 1, 0.2, 23, 4); own(A, false); off(A); loose(1.1); L.airborne = true; k.play(L, 'flung'); L.trail = 0.5; k.hop(L, lx(d) + d * 14, 22, 0.32); yield 0.3;
    W.hand = null; W.on = 1; W.x = hx(d); W.y = 120; W.a = -PI / 2; W.l = W.m = HALF; tw(W, 'y', -40, 0.26, k.eOut); k.play(L, 'skid', 0.3); L.flip = d > 0; off(L); L.skid = 0.3; k.go(L, lx(d), 0.3, k.eOut); B.hit(S, L.x, 0.8); k.play(A, 'bh_open', 0.2); A.flip = d < 0; k.go(A, hx(d) - d * 6, 0.24); yield 0.26; W.a = d > 0 ? -PI / 2 : PI * 1.5; tidy(A, d); wood(1, 0.8); sfx('lock', 1, 0.5); yield 0.24;      // he had tied a string to it
  });

  // He throws his pole into the sky. While you look at it he takes your feet away; and then the pole comes back.
  add('F', 'skypole', '', function* (c, A, L, d) {
    var X = S.mid + d * 24, i, p; take(A, d); near(1.1, S.mid); k.play(L, 'guard', 0.24, 0, 2); k.go(L, X, 0.24, k.eIO); k.play(A, 'bh_toss', 0.18, 0, 0); B.hit(S, A.x, 0.4); yield 0.2; k.cut(A, 'bh_toss', 0.05); yield 0.05; p = tip(1); W.hand = null; sfx('whoosh_s', 0.8); wood(1.4, 0.5); tw(W, 'y', -250, 0.5, k.eOut); tw(W, 'x', S.mid, 0.6); tw(W, 'a', W.a + d * 9, 0.7, k.eLin); loose(1.1); yield 0.2;
    k.play(L, 'bhp_up', 0.24); for (i = 0; i < 4; i++) { sfx('whoosh_f', 1.6 - i * 0.1, 0.4 - i * 0.08); yield 0.07; }      // up there it is only a stroke
    sfx('silence', 1, 0.4); near(1.35, S.mid + d * 8); k.play(A, 'bh0_sprint'); A.trail = 0.3; k.go(A, X - d * 40, 0.12, k.eIn); yield 0.12; k.cut(A, 'bh_mow', 0.07); k.go(A, X - d * 31, 0.07); yield 0.07; tap(L, -4, d); bust(X); sfx('whoosh_f', 0.8); L.airborne = true; k.play(L, 'slam', 0.3, 0, 0); k.hop(L, X + d * 5, 13, 0.22); yield 0.23; thud(L, 0.5); k.play(L, 'slam', 0.05, 1, 1); L.airborne = false;
    k.play(A, 'bh_open', 0.2); k.go(A, hx(d), 0.26, k.eIO); near(1.1, S.mid); yield 0.2; W.x = X + d * 2; W.a = PI / 2; W.y = -260; k.play(L, 'bhp_through', 0.2, 1, 1); L.flip = d > 0; sfx('whoosh_s', 1.5, 0.7); tw(W, 'y', B.Y(X) - 26, 0.17, k.eIn); yield 0.165;      // he does not look
    bust(X + d * 10); H.land(c, S, d); wood(0.4, 1); sfx('deathblow', 1.4, 0.4); k.line(X + d * 2, -190, X + d * 2, -10, 4, 0.2, MT[6]); k.ring(X, -26, 34, 1, 0.2, 23, 4); loose(1.1); k.shake(5); k.play(L, 'slam', 0.05, 1, 1); L.y = 0; yield 0.05;
    tw(W, 'y', -96, 0.2, k.eOut); tw(W, 'x', S.mid - d * 6, 0.44, k.eLin); W.a = d > 0 ? PI / 2 : PI / 2; tw(W, 'a', W.a + d * (d > 0 ? 1.5 * PI : 1.5 * PI), 0.4, k.eLin); k.play(L, 'slam', 0.2, 2, 3); k.hop(L, lx(d), 9, 0.24); yield 0.2; p = grip(A); tw(W, 'y', p[1], 0.2, k.eIn); tw(W, 'x', p[0], 0.2, k.eLin); yield 0.2; W.a = ang(d, 0); W.hand = A; k.play(A, 'bh_low', 0.2); wood(1.2, 0.8); B.hit(S, A.x, 0.4); k.play(L, 'rise', 0.3); yield 0.28;
  });

  // two things at a time: b leads, a runs beside it (a function that makes one)
  function* also(a, b) {
    var g = [a(), b], w = [0, 0], on = [true, true], i, r, t, E = R.Engine, last = E.time;
    while (on[0] || on[1]) { t = E.time - last; last = E.time; for (i = 0; i < 2; i++) if (on[i]) { w[i] -= t; while (on[i] && w[i] <= 0.004) { r = g[i].next(); if (r.done) on[i] = false; else w[i] += r.value > 0 ? r.value : 0.001; } } if (on[0] || on[1]) yield 0; }
  }

  // ================================================================ the entrance
  // The river, and far over it a line with a knot in it. You set your foot on the line, and the knot has felt it.
  function* enter(s) {
    lend(s); var P = s.P, V = s.V, tk = st.tick, f0 = st.front, i, X = 188;
    st.tick = function (dt) { if (tk) tk(dt); tick(dt * R.Engine.timeScale); P.drift = V.drift = 0; };
    st.front = function (g, ox, fy, hh) { if (f0) f0(g, ox, fy, hh); drawPole(g, ox, fy); };
    try {
      P.free = V.free = true; o.down = o.downT = 1; o.keep = true; o.grip.p = true; put(P, B.EL - 16, B.GY); P.flip = false; k.play(P, 'stand'); put(V, X, 0); V.flip = true; k.play(V, 'bh_load', 0.1, 1, 1); take(V, -1); jump(1, 180); sfx('gust', 0.5, 0.7); sfx('bell_far', 0.5, 0.3); yield 1; o.downT = 0; sfx('swing', 0.4, 0.4); yield 1.1;
      k.walk(P, B.EL - 1); near(1.5, B.EL + 26); yield 0.4; sfx('step', 0.8); yield 0.1; o.grip.p = false; put(P, B.EL + 3, 0); k.play(P, 'bhp_peer', 0.3, 0, 0); k.go(P, B.EL + 10, 0.24); B.hit(S, B.EL + 10, 0.9); B.strand(S, B.EL + 12); sfx('swing', 0.7); sfx('stone', 1.8, 0.4); yield 0.55;      // one foot
      jump(1.7, X - 12); yield 0.18; k.shake(1); turnTo(-1, 3, 0.1); sfx('tick', 0.7, 0.6); yield 0.3; turnTo(-1, 0, 0.2); k.play(V, 'bh_low', 0.5); sfx('eye_open', 0.8, 0.4); yield 0.75;      // the mask comes up
      jump(1.05, 176); k.play(P, 'walk'); k.go(P, 140, 0.6, k.eLin); yield 0.45; k.play(V, 'bh_load', 0.2); sfx('swing', 0.5); yield 0.22; k.play(V, 'bh_tuck'); sfx('leap', 0.7); k.hop(V, X + 6, 58, 0.46); turnTo(-1, 10, 0.3); yield 0.45; off(V); k.play(V, 'bh_stomp', 0.4, 0, 1); turnTo(-1, 0, 0.05); B.hit(S, V.x, 2); k.shake(6); k.kick(0, 8); sfx('land', 0.4); sfx('hunt_step', 0.6); wood(0.4, 1);      // and answers
      for (i = 0; i < 3; i++) { yield 0.08; wood(0.8 + i * 0.2, 0.5); B.strand(S, V.x - 20 - i * 14); } k.play(P, 'leap', 0.1); k.hop(P, 143, 36, 0.44); P.flip = false; yield 0.44; off(P); k.play(P, 'crouchland', 0.4, 1, 2); B.hit(S, P.x, 1); sfx('land', 1.1); near(1.2, 180); yield 0.3;
      k.play(V, 'bh_axle'); tw(W, 'a', W.a - 2 * PI, 0.5, k.eIO); sfx('whoosh_s', 0.8); yield 0.24; sfx('whoosh_s', 1.1, 0.8); k.play(P, 'guard', 0.2, 0, 1); yield 0.27; W.a = PI; k.play(V, 'bh_low', 0.2); k.go(V, 212.5, 0.3); k.go(P, 147.5, 0.3); wood(1, 0.7); near(1.05, 180); yield 0.5;
    } finally { st.tick = tk; st.front = f0 || null; W.on = 0; o.keep = false; o.downT = 0; o.grip.p = o.grip.r = false; P.hidden = V.hidden = P.free = V.free = false; put(P, 147.5, 0); put(V, 212.5, 0); P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6; }
  }

  // ================================================================ how you lose
  // The planks you broke are still falling. You run up them, back to him, one after the other; and there is one too few.
  // Then the eye lets go of you: two cliffs, a line between them, a man on the line. You are the speck.
  function* lost(s) {
    lend(s); var P = s.P, V = s.V, tk = st.tick, i, j, u, q, mine = !!(R.Scenes.nfight && R.Scenes.nfight.F && R.Scenes.nfight.F.over && R.Scenes.nfight.F.over.by === 'fall'), RIV = 540;
    var E = { x: 180, y: -20, z: 1 }, B0 = [], Y0 = { x: 0, y: 0, vy: 0, spin: 0, dot: 0 }, he = { x: 0, y: 0 }, ringT = -1, pace = 3, sag = 26, far = { k: 0 };
    function gone() { return R.Scenes.nfight && R.Scenes.nfight.stage !== s; }
    function ropeY(x) { var a = (x - B.EL) / (B.ER - B.EL), b = (he.x - B.EL) / (B.ER - B.EL); if (a <= 0 || a >= 1) return B.GY; return B.GY + sag * (a < b ? a / b : (1 - a) / (1 - b)); }
    // this picture was made while the stage was still breathing, which runs its clock three times as fast. The fall itself is right that way; from the moment he lets go it needs its real time
    st.breathe(false);
    st.tick = function (dt) { if (tk) tk(dt); dt *= R.Engine.timeScale * pace; tick(dt); P.drift = V.drift = 0; for (var i = 0; i < B0.length; i++) { u = B0[i]; if (u.t0 > T) continue; u.vy += (u.g || 60) * dt; u.y += u.vy * dt; u.a += u.va * dt; u.x += u.vx * dt; } };
    function sx(x) { return 90 + (x - E.x) * E.z; }
    function sy(y, H0) { return H0 * 0.46 + (y - E.y) * E.z; }
    function fig(g, a, x, y, z) { g.save(); g.translate(M.round(x), M.round(y)); g.scale(z, z); var X = a.x; try { R.Art.live7(g, a, 0, 0, st.clock, 0); } finally { a.x = X; g.restore(); } }
    // how far a cliff stands out at world height y: broad shelves, and a torn edge on them. It gets narrow towards the river
    function soft(y, c, n) { var v = M.floor(y / c), w = y / c - v, a = h(v, n, 61), b = h(v + 1, n, 61); w = cl(w * 2.2 - 0.6, 0, 1); return a + (b - a) * w; }
    function wall(y, n) { return y < -12 ? -6 - M.min(40, (-12 - y) * 0.3) + soft(y, 40, n) * 14 : soft(y, 70, n) * 20 * cl((y + 12) / 60, 0, 1) + soft(y, 9, n + 7) * 7 - 5 + cl((y - 150) / 400, 0, 1) * 40; }
    function paint(g, H0, fy) {
      var v = R.Grit.beat() % 3, y, w, l, r, i, j, q, z = E.z, a, c, sn, wy, p, n, top = E.y - H0 * 0.46 / z; if (gone()) { st.wild = null; return false; }
      fill(g, MT[5], 0, 0, 180, H0);
      // the gap: bone, laid on in long strokes that fall. Each goes grey and then dark at a depth of its own
      for (i = 0; i < 180; i += n) { n = 1 + (h(i, 2, 63) * 3 | 0); a = M.floor((E.x * z * 0.5 + i) / 2); q = 0; for (j = 0; j < 6; j++) { p = 130 + j * 78 + (h(a, j, 64) - 0.5) * 160 + (h(a >> 3, j, 65) - 0.5) * 90; y = j < 5 ? sy(p, H0) : H0; if (y > q) { fill(g, MT[[h(a, 1, 66 + v) > 0.8 ? 6 : 5, h(a, 2, 66) > 0.7 ? 5 : 4, 3, 2, 1, 0][j]], i, q, n, M.min(H0, y) - q); q = y; if (q >= H0) break; } } }
      // the river
      for (y = 0; y < H0; y++) { wy = top + y / z; if (wy < RIV || wy > RIV + 420) continue; a = sx(180 + M.sin(wy * 0.017) * 20); n = M.max(1.5, (7 + (wy - RIV) * 0.07) * z); fill(g, h(y, M.floor(T * 7), 66) > 0.9 ? MT[3] : MT[6], a - n / 2, y, n, 1); }
      if (ringT >= 0 && T - ringT < 1.6) { u = T - ringT; n = 2 + u * 9; y = sy(RIV + 30, H0); fill(g, MT[6], 90 - n, y, n * 0.8, 1); fill(g, MT[6], 90 + n * 0.2, y, n * 0.8, 1); if (u < 0.35) fill(g, MT[6], 90, y - 9 * M.sin(u * 9), 1, 8); }
      // the cliffs
      for (y = 0; y < H0; y++) { wy = top + y / z; l = sx(B.EL + wall(wy, 1)); r = sx(B.ER - wall(wy, 2)); if (l > 0) fill(g, INK, 0, y, l + h(y, v, 67) * 2, 1); if (r < 180) { a = h(y, v, 68) * 2; fill(g, INK, r - a, y, 182 - r + a, 1); } n = M.floor(wy / 3); if (h(n, v, 69) > 0.45) { fill(g, MT[4], l - 2, y, 2, 1); } if (h(n, v, 70) > 0.6) fill(g, MT[4], r + 1, y, 2, 1); }
      for (i = M.floor(top / 38) - 2; i < (top + H0 / z) / 38 + 1; i++) for (j = 0; j < 2; j++) { n = 24 + 50 * h(i, j, 71); wy = i * 38 + 30 * h(i, j, 72); a = j ? B.ER - wall(wy, 2) : B.EL + wall(wy, 1); for (q = 3; q < n; q += 1 / M.max(0.4, z)) { if (h(M.floor(q / 5), i, 73 + v) < 0.3) continue; fill(g, MT[q < 26 ? 3 : 2], sx(a + (j ? q : -q)), sy(wy + q * (0.3 + 0.25 * h(i, j, 74)) + 5 * h(M.floor(q / 9), i, 75), H0), 1, 1); } }      // it broke along slanting lines
      // the last rope, and what hangs from it
      l = M.max(0, sx(B.EL - 4)); r = M.min(180, sx(B.ER + 4)); for (i = l; i < r; i++) fill(g, INK, i, sy(ropeY(E.x + (i - 90) / z), H0), 1, M.max(1, 1.6 * z)); for (i = 0; i < 9; i++) { a = B.EL + 14 + i * 17; n = (8 + 16 * h(i, 1, 72)) * z; for (j = 0; j < n; j++) fill(g, INK, sx(a) + M.sin(T * 3 + i + j * 0.1) * j * 0.15, sy(ropeY(a), H0) + j, 1, 1); }
      // planks
      for (i = 0; i < B0.length; i++) { q = B0[i]; if (q.off) continue; a = q.a; c = M.cos(a); sn = M.sin(a); n = q.w * z; w = M.max(1, q.h * z); for (j = -n / 2; j <= n / 2; j++) { fill(g, INK, sx(q.x) + j * c, sy(q.y, H0) + j * sn, 1.5, w); if (z > 0.5 && h(j | 0, i, 73) > 0.4) fill(g, MT[4], sx(q.x) + j * c, sy(q.y, H0) + j * sn, 1, 1); if (q.w > 100) { fill(g, MT[4], sx(q.x) + j * c, sy(q.y, H0) + j * sn, 1.5, 2); if (h(j >> 2, 3, 78) > 0.35) fill(g, MT[2], sx(q.x) + j * c, sy(q.y, H0) + j * sn + 7 + 3 * h(j >> 4, 4, 78), 1.5, 1); if (h(j >> 3, 5, 78) > 0.5) fill(g, MT[3], sx(q.x) + j * c, sy(q.y, H0) + j * sn + 15, 1.5, 1); } } }
      // he, and you
      y = ropeY(he.x) + he.y; if (z > 0.42) { fig(g, V, sx(he.x), sy(y, H0), z); if (W.on) { u = W.x; W.x = 0; pole(g, sx(he.x + W.ox), sy(y + W.oy, H0), W.a, W.l * z, W.m * z, 0); W.x = u; } }
      else { u = sx(he.x); a = sy(y, H0); fill(g, INK, u - 10, a - 5, 21, 1); fill(g, INK, u - 1.5, a - 7, 4, 7); fill(g, BONE[5], u - 1, a - 8, 2, 2); fill(g, RED[4], u + 1, a - 6, 4 + (M.sin(T * 5) > 0 ? 1 : 0), 2); fill(g, RED[3], u + 5, a - 5 + (M.sin(T * 5) > 0 ? 1 : 0), 3, 2); }
      if (!P.hidden) { u = sx(Y0.x); a = sy(Y0.y, H0); if (!Y0.dot) fig(g, P, u, a, z); else { fill(g, MT[6], u - Y0.dot * 0.7 - 1, a - Y0.dot * 0.8 - 1, Y0.dot * 1.5 + 2, Y0.dot * 1.5 + 2); for (i = 0; i < 4; i++) { c = T * 5 + i * 1.6; for (j = 0; j < Y0.dot * 1.5; j++) fill(g, INK, u + M.cos(c) * j, a + M.sin(c) * j, 1.5, 1.5); } fill(g, INK, u - Y0.dot * 0.7, a - Y0.dot * 0.8, Y0.dot * 1.5, Y0.dot * 1.5); fill(g, WOOD[4] || WOOD[3], u - Y0.dot * 0.5, a - Y0.dot * 0.8, M.max(1.5, Y0.dot), M.max(1.5, Y0.dot * 0.7)); for (j = 0; j < 6 + Y0.vy; j++) if (h(j, v, 74) > 0.3) fill(g, INK, u + M.sin(j * 0.5 + T * 9), a - Y0.dot - j, 1, 1); } }
      if (E.z > 0.5 && far.k > 0) for (i = 0; i < 14; i++) { a = h(i, 1, 75) * 180; y = ((h(i, 2, 75) * 400 - T * 900) % (H0 + 80) + H0 + 80) % (H0 + 80) - 60; fill(g, INK, a, y, 1, 50 * far.k); }
      return true;
    }
    // ---- the last look at it from where the fight was
    if (R.Art.hit7) R.Art.hit7.clear(); if (R.Scenes.nfight) { R.Scenes.nfight.hud = false; R.Scenes.nfight.line = null; } s.busy = true; s.pace = null; o.keep = true; k.halt(P); k.halt(V); P.hidden = V.hidden = false; P.free = V.free = true; P.y = V.y = 0; o.grip.p = o.grip.r = false; P.flip = V.x < P.x; V.flip = !P.flip; var d = P.x < V.x ? -1 : 1;
    take(V, d); S.st.front = (function (f) { return function (g, ox, fy, hh) { if (f) f(g, ox, fy, hh); if (gone()) { st.front = f; return; } if (!st.wild) drawPole(g, ox, fy); }; })(st.front);
    near(1.15, S.mid); k.play(V, 'bh_low'); k.play(P, mine ? 'bhp_peer' : 'kneel', 0.4); sfx('silence', 1, 0.7); yield 0.5;
    if (mine) { sfx('stone', 2, 0.5); k.play(P, 'bhp_up', 0.2); yield 0.3; sfx('swing', 0.6); }                                       // you know it before it happens
    else { k.play(V, 'bh_load', 0.2); yield 0.3; k.play(V, 'bh_stomp', 0.3); B.hit(S, V.x, 1.4); sfx('land', 0.6); k.shake(3); yield 0.25; }      // he does not strike again. He only shifts his weight
    need = 12; for (i = 0; i < 12; i++) if (o.planks[i]) { B.drop(S, i); if (i % 3 === 0) yield 0.03; } if (o.ropes < 2) B.tear(S); sfx('door_burst', 1.1, 0.7); k.shake(6); k.play(V, 'bh_wobble'); o.grip.p = true; P.y += B.Y(P.x); k.play(P, 'undone', 0.3, 0, 1); k.lift(P, 26, 0.24, k.eIn); yield 0.2;
    // ---- the picture of its own
    he.x = V.x; Y0.x = P.x; Y0.y = 30; E.x = 180; E.y = 40; E.z = 1.05; V.flip = d < 0; P.flip = d > 0; k.play(V, 'bh_low'); W.hand = null; W.a = PI; W.ox = 0; W.oy = -24; P.y = V.y = 0; o.grip.p = o.grip.r = true;
    if (mine) {                                                        // steps[] of falling wood, each a little higher and nearer to him
      for (i = 0; i < 6; i++) B0.push({ x: M.max(126, Y0.x) + (i - 0.4) * 12 * (he.x > 180 ? 1 : -1), y: 176 - i * 17, vx: 0, vy: -4, g: 5, a: (h(i, 1, 76) - 0.5) * 0.5, va: (h(i, 2, 76) - 0.5) * 0.3, w: 23, h: 5, t0: 0 });
      for (i = 0; i < 7; i++) B0.push({ x: 122 + h(i, 3, 76) * 118, y: 60 + h(i, 4, 76) * 170, vx: 0, vy: 10, g: 20, a: h(i, 5, 76) * 6, va: 2 * (h(i, 6, 76) - 0.5), w: 10, h: 3, t0: 0 });
      Y0.y = 40; E.z = 1.15; far.k = 0.5; st.wild = paint; k.play(P, 'flung'); tw(Y0, 'y', 173, 0.5, k.eIn); tw(Y0, 'x', B0[0].x, 0.5, k.eLin); tw(E, 'y', 98, 0.5); sfx('whoosh_s', 0.6); yield 0.5; far.k = 0;
      for (i = 0; i < 6; i++) {                                        // a foot, and it sinks away; the next foot
        q = B0[i]; sfx('step', 0.8 + i * 0.12); wood(0.7 + i * 0.12, 0.7); Y0.y = q.y - 1; Y0.x = q.x; P.flip = he.x < Y0.x; q.vy = i ? 50 : 24; q.g = i ? 300 : 60; q.va = (i & 1 ? 1 : -1) * 3.4; if (!i) { k.play(P, 'crouchland', 0.2, 1, 2); k.shake(3); yield 0.16; }
        if (i < 5) { u = B0[i + 1]; k.play(P, 'leap', 0.12, 0, 1); tw(Y0, 'x', u.x, 0.25, k.eLin); j = u.y + u.vy * 0.25; tw(Y0, 'y', j - 15, 0.14, k.eOut); tw(E, 'y', 96 - i * 9, 0.3); yield 0.14; k.play(P, 'sprint', 0.3, i & 1 ? 3 : 0, i & 1 ? 5 : 2); tw(Y0, 'y', j, 0.11, k.eIn); yield 0.11; }
      }
      // from the last one you jump, and he has let himself down as far as an arm goes
      k.play(V, 'bh_down', 0.4); V.flip = d < 0; he.y = 52; W.on = 0; k.play(P, 'bhp_want'); sfx('leap', 1.2); sfx('silence', 1, 0.8); u = he.x + d * 17; tw(Y0, 'x', u, 0.46, k.eOut); j = ropeY(he.x) + 52; tw(Y0, 'y', j + 44, 0.46, k.eOut); tw(E, 'z', 1.6, 0.4); tw(E, 'x', he.x + d * 16, 0.4); tw(E, 'y', j + 6, 0.4); yield 0.46;
      sfx('hunt_heart', 0.8, 0.8); tw(Y0, 'y', j + 50, 0.5, k.eIn); yield 0.5;      // so near that you see the threads of his glove
    } else {                                                           // no strength left: on your back, among your planks, and the pole he holds down to you is too short
      for (i = 0; i < 9; i++) B0.push({ x: 120 + h(i, 3, 77) * 118, y: 34 + h(i, 4, 77) * 70, vx: (h(i, 1, 77) - 0.5) * 14, vy: 20, g: 40, a: h(i, 5, 77) * 6, va: 3 * (h(i, 6, 77) - 0.5), w: 12, h: 3, t0: 0 });
      Y0.y = 34; E.y = 30; st.wild = paint; k.play(P, 'undone', 0.6, 1, 2); tw(Y0, 'y', 74, 1.5, k.eLin); tw(E, 'y', 38, 0.8); W.on = 1; k.play(V, 'bh_wince', 0.5, 0, 1); u = M.max(1, M.abs(he.x - Y0.x)); tw(W, 'oy', -14, 0.3); tw(W, 'ox', d * 10, 0.3); W.a = d > 0 ? 0 : PI; tw(W, 'a', d > 0 ? M.atan2(52, u) : PI - M.atan2(52, u), 0.35, k.eOut); tw(Y0, 'x', he.x + d * 66, 1.4, k.eOut); sfx('silence', 1, 0.8); sfx('whoosh_s', 0.6, 0.5); yield 0.6; k.play(P, 'bhp_want'); tw(E, 'z', 1.5, 0.5); tw(E, 'x', he.x + d * 38, 0.5); tw(E, 'y', 34, 0.5); yield 0.85;
    }
    // ---- and it lets go
    pace = 1; sfx('hunt_silence', 1, 0.6); k.play(P, 'br_drop'); B0.forEach(function (q) { q.vy = M.max(q.vy, 60); q.g = 160; }); j = Y0.y; tw(Y0, 'y', j + 120, 0.7, k.eIn); tw(E, 'z', 0.95, 0.7); tw(E, 'x', 180, 0.7); tw(E, 'y', j + 10, 0.7); yield 0.7;
    if (he.y) { he.y = 0; W.on = 1; } W.a = PI; W.ox = 0; W.oy = -24; k.play(V, 'bh_low'); sfx('gust', 0.4, 0.8); far.k = 1; tw(Y0, 'y', 300, 0.9, k.eLin); tw(E, 'y', 227, 1); tw(E, 'z', 0.45, 0.9, k.eIO); yield 0.62; far.k = 0; yield 0.26; Y0.dot = 5; Y0.vy = 16;
    // one more plank comes down past your eye. He waits until the river has you, then he turns round and walks off along the rope
    B0.push({ x: 180 - d * 34, y: -210, vx: d * 14, vy: 420, g: 260, a: 0.35 * d, va: 2.2 * d, w: 250, h: 52, t0: 0 }); sfx('gust', 0.4, 0.5); tw(Y0, 'y', RIV + 24, 1.25, k.eLin); tw(Y0, 'x', 176, 1.2); tw(Y0, 'dot', 2.8, 1, k.eOut); yield 0.35; sfx('whoosh_s', 0.4, 0.6); yield 0.9;
    P.hidden = true; ringT = T; sfx('plash', 0.6, 0.5); sfx('bell_far', 0.4, 0.4); yield 0.3; V.flip = d > 0; k.play(V, 'br_walk'); W.a = V.flip ? PI : 0; V.haste = 1.6; tw(he, 'x', cl(he.x - d * 46, B.EL + 6, B.ER - 6), 1.3, k.eLin); yield 1.25;
  }
  F.on(ID, { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
