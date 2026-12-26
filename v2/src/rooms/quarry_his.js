// SHOW ME MY RIVAL 2.0 - the Quarry: how he comes out of the wall, the blows he wins, and how you lose. See v2/LOOK.md; the place and its options: quarry_place.js, his body: quarry_body.js.
// A = him (right), L = you (left), d = -1. The sentence above a move says what it is. Strike and Feint take stones out of the wall while you watch (loose); a Guard brings down all that hangs (down()),
// and what it looks like is the heap's: tier 0 a pebble, 1 a fall, 2 the whole picture.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q = R.Pal.R7, INK = Q.night[0], BONE = Q.bone, STEEL = Q.steel, RED = Q.cloth, WOOD = Q.wood, ID = 'quarry', MT = R.Grit.stain.HUES[0], CEIL = -62;
  var S, k, st, cam, o, T = 0, W;
  var sfx = H.sfx, near = function (z, x) { H.near(S, z, x); }, jump = function (z, x) { H.jump(S, z, x); }, loose = function (z) { H.loose(S, z); };
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; T = 0; W = F.quarry; }
  function rnd(a, b) { return a + M.random() * (b - a); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h(a, b, c) { return R.Grit.h(a, b, c); }

  // ================================================================ bodies that only this file needs (units and letters: show/art/poses7.js). His far hand (o) carries the slab, his sword hand (a) the pick
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // you: the head goes back, and stays there
  clip('qh_up', [120, 500, 500], { loop: true, loopFrom: 1, fast: 0.06 }, [
    { h: [0, 15], n: [0, 26], f: [5, 0], g: [-6, 0], a: [9, 16], s: -30, o: [-4, 14], r: 6 }, { h: [-1, 15], n: [-2, 26], b: 0.8, f: [5, 0], g: [-6, 0], a: [9, 15], s: -34, o: [-5, 14], r: 34 }, { h: [-1, 15], n: [-2, 26], b: 0.8, f: [5, 0], g: [-6, 0], a: [9, 15], s: -34, o: [-5, 14], r: 36 }], [
    { h: [0, 9.4], n: [0.6, 17.8], b: 0.2, f: [4, 0], g: [-4, 0], a: [6, 9], s: -40, o: [-3, 9], r: 10 }, { h: [-1, 9.2], n: [-2, 17.6], b: 1.2, f: [4, 0], g: [-4, 0], a: [6, 8.4], s: -50, o: [-5, 9], r: 42 }, { h: [-1, 9.4], n: [-2.2, 17.8], b: 1.2, f: [4, 0], g: [-4, 0], a: [6, 8.2], s: -52, o: [-5, 9], r: 45 }]);
  // the same without the sword, while it is somewhere else
  function bare(n, dur, q) { clip('qh0_' + n, dur, q, null, P7[n].map(function (p) { var z = {}, j; for (j in p) z[j] = p[j]; z.l = 0; delete z.in; return z; })); }
  bare('qh_up', [120, 500, 500], { loop: true, loopFrom: 1, fast: 0.06 }); bare('fall', [80, 80], { fast: 0.05 }); bare('land', [80, 80], { fast: 0.05 }); bare('kneel', [120, 120, 200, 200], { fast: 0.06 });
  // you, with a stone in your arms that is too much: high, lower, lower, down
  clip('qh_load', [260, 260, 260, 300], { fast: 0.07 }, null, [
    { h: [-1, 9.4], n: [-2, 17.6], b: 1, f: [6, 0], g: [-6, 0], a: [8, 16], l: 0, o: [8, 8], of: 1, r: 10 }, { h: [-2, 7.4], n: [-1.4, 15.4], b: 0.6, f: [8, 0], g: [-7, 0], a: [8, 12.6], l: 0, o: [8, 5], of: 1, r: 16 },
    { h: [-3, 5.4], n: [0, 13], b: -0.6, f: [9, 0], g: [-8, 0], a: [8, 9.6], l: 0, o: [8, 2.6], of: 1, r: 22 }, { h: [-4, 3.8], n: [0.4, 10.6], b: -1.4, f: [10, 0], g: [-9, 0], a: [8, 6.6], l: 0, o: [8, 1], of: 1, r: 26 }]);
  // you, shoulder to a door
  clip('qh_push', [200, 200], { loop: true, fast: 0.08 }, null, [
    { h: [-6, 8], n: [2.4, 14.4], b: -0.8, f: [0, 0], g: [-14, 0], a: [7.4, 15.4], l: 0, o: [7.4, 11], of: 1, r: -16 }, { h: [-5.4, 7.4], n: [3, 13.6], b: -1, f: [0, 0], g: [-13, 1], a: [7.4, 14.6], l: 0, o: [7.4, 10], of: 1, r: -24 }]);
  // you, by both hands on a hilt that is stuck over your head; the hands are 38 above the feet
  clip('qh_dangle', [160, 160], { loop: true, fast: 0.08 }, null, [
    { h: [-2, 7], n: [-0.4, 16], b: 0.6, f: [2, -2], g: [-5, 1], a: [1, 26.6], l: 0, o: [2, 25], of: 1, r: 24 }, { h: [-3, 7], n: [-0.8, 16], b: 0.4, f: [-3, 1], g: [2, -2], a: [1, 26.6], l: 0, o: [2, 25], of: 1, r: 30 }]);
  // out of a heap: one arm and the point, the head, the elbows, the rest
  clip('qh_out', [200, 200, 220, 200], { fast: 0.08, snap: [0.5, 0.2, 0.2, 0] }, null, [
    { h: [-1, 8], n: [0, 16], b: 0.6, f: [2, 0], g: [-2, 0], a: [3, 27], s: 82, e: 1, o: [-5, 14], r: 30 }, { h: [-2, 8], n: [2, 15], b: -0.8, f: [2, 0], g: [-3, 0], a: [9, 16], s: 20, o: [7, 12], of: 1, r: -8 },
    { h: [-1, 9], n: [4, 15.4], b: -1.6, f: [5, 5], g: [-4, 0], a: [9, 9], s: -10, o: [7, 7], of: 1, r: -18 }, { h: [0, 9], n: [1.6, 17.4], b: 0, f: [5, 0], g: [-5, 0], a: [8, 10], s: -20, o: [-2, 9], r: 4 }]);
  // you, sitting against something
  clip('qh_sit', [500, 700, 700], { loop: true, loopFrom: 1, fast: 0.12 }, null, [
    { h: [-5, 4], n: [-7, 12.4], b: 0.6, f: [8, 0], g: [5, 0], a: [4, 3], s: -8, o: [-3, 4], of: 1, r: 0 }, { h: [-5, 3.4], n: [-6.6, 11.6], b: 0, f: [9, 0], g: [5, 0], a: [5, 2], s: -4, o: [-2, 3], of: 1, r: -26 }, { h: [-5, 3.4], n: [-6.4, 11.3], b: -0.2, f: [9, 0], g: [5, 0], a: [5, 2], s: -4, o: [-2, 3], of: 1, r: -32 }]);

  // he: stands straight, the slab over him as other people hold an umbrella
  clip('qh_shade', [200, 600], { loop: true, loopFrom: 1, fast: 0.08 }, [{ h: [0, 15], n: [0, 25.6], f: [5, 0], g: [-5, 0], a: [-6, 14], s: 206, o: [8, 30], of: 1, r: 0, u: [0.5, 0, 0, 20] }, { h: [0, 15.4], n: [0, 26], f: [5, 0], g: [-5, 0], a: [-6, 14], s: 206, o: [3, 38], of: 1, r: 4, u: [0.6, 0, 0, 42] }]);
  // he: one finger up to the wall
  clip('qh_finger', [220, 160, 90, 500], { loop: true, loopFrom: 3, fast: 0.08 }, [
    { h: [0, 15], n: [0, 26], f: [5, 0], g: [-5, 0], a: [6, 24], l: 0, o: [14, 14], of: 1, u: [0.1, 0, 1, 24], r: 0 }, { h: [0, 15.6], n: [1, 26.4], f: [5, 0], g: [-5, 0], a: [15, 33], l: 0, e: 1, o: [14, 14], of: 1, u: [0.1, 0, 1, 24], r: 20 }, { h: [0, 16], n: [1, 27], f: [5, 0], g: [-5, 0], a: [15.6, 36], l: 0, e: 1, o: [14, 14], of: 1, u: [0.1, 0, 1, 24], r: 24 }, { h: [0, 15.6], n: [1, 26.4], f: [5, 0], g: [-5, 0], a: [15, 33.4], l: 0, e: 1, o: [14, 14], of: 1, u: [0.1, 0, 1, 24], r: 14 }]);
  // he: from the floor to the wall in one stroke of the slab
  clip('qh_scoop', [150, 60, 300], { contact: 1, fast: 0.03, snap: [0.7, 0, 0], quiet: false }, [
    { h: [-3, 9], n: [-1, 19], b: -0.8, f: [8, 0], g: [-10, 0], a: [-8, 14], s: 200, o: [-6, 5], of: 1, r: -8, u: [0.7, 0, 0, -20] }, { h: [3, 14], n: [6, 25], b: 0.4, f: [12, 0], g: [-10, 0], a: [-9, 16], s: 210, o: [18, 22], of: 1, r: 8, u: [0.6, 0, 0, 10] }, { h: [3, 16], n: [4, 27], b: 1.2, f: [11, 0], g: [-9, 0], a: [-10, 17], s: 214, o: [12, 36], of: 1, r: 20, u: [0.5, 0, 0, 40] }]);
  // he: a foot lifted, held, put down
  clip('qh_stamp', [260, 160, 60, 500], { contact: 2, fast: 0.05, snap: [0, 0.7, 0, 0] }, [
    { h: [-1, 15.6], n: [-1, 26.6], f: [7, 9], g: [-3, 0], a: [-7, 14], s: 206, o: [6, 20], of: 1, r: 4, u: [0.3, 0, 0, 10] }, { h: [-1, 16], n: [-2, 27], f: [8, 14], g: [-3, 0], a: [-7, 14], s: 206, o: [6, 21], of: 1, r: 10, u: [0.3, 0, 0, 10] }, { h: [1, 12.6], n: [2, 23], f: [8, 0], g: [-6, 0], a: [-7, 12], s: 202, o: [7, 17], of: 1, r: -8, u: [0.3, 0, 0, 10] }, { h: [0, 14.6], n: [1, 25.4], f: [7, 0], g: [-6, 0], a: [-7, 14], s: 204, o: [6, 19], of: 1, r: 0, u: [0.3, 0, 0, 10] }]);
  // he: both hands hold something out to you; then they are open
  clip('qh_give', [200, 400, 120, 500], { fast: 0.06 }, [
    { h: [-1, 15], n: [-1, 26], b: 0.6, f: [6, 0], g: [-7, 0], a: [9, 20], l: 0, o: [10, 14], of: 1, r: 0, u: [0, 1, 1] }, { h: [1, 14.4], n: [4, 25], b: -0.6, f: [8, 0], g: [-8, 0], a: [18, 21], l: 0, o: [18, 13], of: 1, r: -6, u: [0, 1, 1] }, { h: [0, 15], n: [1, 26], b: 0.2, f: [7, 0], g: [-7, 0], a: [13, 24], l: 0, o: [13, 16], of: 1, r: 0, u: [0, 1, 1] }, { h: [-1, 15.4], n: [-1, 26.4], b: 0.4, f: [6, 0], g: [-6, 0], a: [8, 25], l: 0, o: [8, 13], of: 1, r: 4, u: [0, 1, 1] }]);
  // he: pulls a stone down out of the wall with both hands
  clip('qh_pull', [160, 200, 200], { fast: 0.06, snap: [0, 0.6, 0] }, [
    { h: [0, 15.6], n: [1, 26.6], f: [5, 0], g: [-6, 0], a: [6, 36], l: 0, e: 1, o: [9, 36], of: 1, r: 18, u: [0, 1, 1] }, { h: [-1, 11], n: [0, 21.6], b: 0.6, f: [7, 0], g: [-8, 0], a: [7, 31], l: 0, e: 1, o: [10, 31], of: 1, r: 20, u: [0, 1, 1] }, { h: [-1, 14], n: [-1, 25], b: 0.6, f: [6, 0], g: [-7, 0], a: [9, 20], l: 0, o: [10, 14], of: 1, r: 0, u: [0, 1, 1] }]);
  // he: a small thing put on top, with two fingers; and the hand on a grip high up, that turns
  clip('qh_put', [240, 220, 300], { fast: 0.08 }, [{ h: [0, 15], n: [0, 26], f: [5, 0], g: [-6, 0], a: [8, 29], l: 0, e: 1, o: [-6, 14], r: 0, u: [0, 1, 1] }, { h: [2, 14], n: [5, 24.6], b: -0.6, f: [8, 0], g: [-8, 0], a: [19, 27], l: 0, e: 1, o: [-6, 14], r: -12, u: [0, 1, 1] }, { h: [0, 15], n: [0, 26], f: [6, 0], g: [-6, 0], a: [12, 29], l: 0, e: 1, o: [-6, 14], r: -4, u: [0, 1, 1] }]);
  clip('qh_key', [200, 260, 90, 500], { contact: 2, fast: 0.06, snap: [0, 0.6, 0, 0] }, [
    { h: [1, 15], n: [2, 26], f: [6, 0], g: [-6, 0], a: [12, 30], l: 0, e: 1, o: [2, 14], of: 0, r: 10, u: [0.1, 0, 1, 24] }, { h: [2, 15.6], n: [4, 26.6], f: [7, 0], g: [-6, 0], a: [19, 31], l: 0, e: 1, o: [2, 14], of: 0, r: 16, u: [0.1, 0, 1, 24] }, { h: [2, 14.6], n: [3, 25.4], b: 0.6, f: [7, 0], g: [-6, 0], a: [19, 28.6], l: 0, e: -1, o: [2, 14], of: 0, r: 6, u: [0.1, 0, 1, 24] }, { h: [0, 15], n: [0, 26], f: [6, 0], g: [-6, 0], a: [8, 24], l: 0, o: [2, 14], of: 0, r: 4, u: [0.1, 0, 1, 24] }]);
  // he: the knuckle on a door; the flat hand
  clip('qh_knock', [130, 80, 130, 80, 300], { fast: 0.05 }, [
    { h: [0, 15], n: [1, 26], f: [5, 0], g: [-6, 0], a: [-7, 14], s: 206, o: [9, 25], of: 1, r: 0, u: [0, 1] }, { h: [1, 15], n: [2, 26], f: [5, 0], g: [-6, 0], a: [-7, 14], s: 206, o: [14, 25], of: 1, r: -4, u: [0, 1] }, { h: [0, 15], n: [1, 26], f: [5, 0], g: [-6, 0], a: [-7, 14], s: 206, o: [9, 25], of: 1, r: 0, u: [0, 1] }, { h: [1, 15], n: [2, 26], f: [5, 0], g: [-6, 0], a: [-7, 14], s: 206, o: [14, 25], of: 1, r: -4, u: [0, 1] }, { h: [0, 15], n: [0, 26], f: [5, 0], g: [-6, 0], a: [-7, 14], s: 206, o: [7, 20], of: 1, r: 4, u: [0, 1] }]);

  // ================================================================ drawn by hand
  function fill(g, c, x, y, w, hh) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(hh))); }
  function rock(g, x, y, w, hh, a, seed) { W.block(g, MT, x, y, w, hh, a || 0, seed || 5, 0); }
  // a jagged crack from (x0, y0) to (x1, y1), k of it, 1 to 3 thick
  function crack(g, x0, y0, x1, y1, kk, w, seed) {
    var n = M.ceil(M.hypot(x1 - x0, y1 - y0)), i, u, v, e, z, l = 0, fl = M.abs(x1 - x0) > M.abs(y1 - y0); for (i = 0; i < n * kk; i++) { u = i / n; v = i / 6; z = v - (v | 0); e = ((h(v | 0, seed, 91) - 0.5) * (1 - z) + (h((v | 0) + 1, seed, 91) - 0.5) * z) * 9 * M.min(1, i / 6); v = w * (0.8 + 0.7 * h(i >> 2, seed, 92)); if (fl) fill(g, INK, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + M.min(e, l) * 0.6, 1.4, v + M.abs(e - l)); else fill(g, INK, x0 + (x1 - x0) * u + M.min(e, l), y0 + (y1 - y0) * u, v + M.abs(e - l), 1.4); l = e; }
  }
  // his pick by itself: x, y the end of its handle, a the way to its head (0 right, PI / 2 down)
  function pick(g, x, y, a) { if (F.quarryPick) F.quarryPick(g, x, y, -a * 180 / PI, 0); }
  function planted(x) { var q = { on: true, x: x }; S.fx.back.push(function (g, ox, fy) { if (q.on) pick(g, q.x - ox, fy - 30, PI / 2 + 0.16); }); sfx('clank', 0.7, 0.7); k.spark(x, 0, 6, -PI / 2, 1.8, 150, 23, 21); return q; }      // it stands in the ground while he needs the hand
  // your sword by itself: x, y the point, a the way from the point to the hilt
  function blade(g, x, y, a, len) { var c = M.cos(a), s = M.sin(a), i, L = len || 27; for (i = 0; i < L; i++) fill(g, INK, x + c * i - 1, y + s * i - 1, 4, 4); for (i = 0; i < L; i++) fill(g, i < L - 8 ? BONE[5] : i < L - 6 ? INK : WOOD[2], x + c * i, y + s * i, 2, 2); for (i = -4; i < 5; i++) fill(g, INK, x + c * (L - 7) - s * i, y + s * (L - 7) + c * i, 2, 2); }

  // ================================================================ words that several moves use
  function add(cell, id, flags, fn) {
    F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); var tick = st.tick; st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; A.drift = L.drift = 0; };
      try {
        var it = fn(c, A, L, d), q = it.next(), low = null;                      // the last blow: from it on you do not get up again
        while (!q.done) { if (c.done && c.fatal && low === null && /^(rise|sink|walk|sprint)$/.test(L.clip) || L.buried) { if (!L.buried) { k.play(L, 'slam', 0.05, 4, 4); off(L); } low = 0.5; off(A); A.flip = d < 0; k.play(A, 'stand'); break; } yield q.value; q = it.next(); }
        if (low) { it.return(); yield low; if (L.buried) { L.buried = false; L.alpha = 0; } }
      } finally { st.tick = tick; A.airborne = L.airborne = false; A.land = L.land = ''; o.tilt = 0; o.look = 0; o.noslab = 0; o.nopick = 0; delete o.pressT; }
    });
  }
  function* also(a, b) {                                                         // two things at a time
    var g = [a(), b], w = [0, 0], on = [true, true], i, r, t, E = R.Engine, last = E.time;
    while (on[0] || on[1]) { t = E.time - last; last = E.time; for (i = 0; i < 2; i++) if (on[i]) { w[i] -= t; while (on[i] && w[i] <= 0.004) { r = g[i].next(); if (r.done) on[i] = false; else w[i] += r.value > 0 ? r.value : 0.001; } } if (on[0] || on[1]) yield 0; }
  }
  function off(a) { k.halt(a); a.land = ''; a.airborne = false; a.sink = false; a.y = 0; }
  function put(a, x, y) { k.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = a.y < 0; a.land = ''; }
  function step(a, v) { k.puff(a.x, a.flip ? 40 : -40, true); k.shake(v || 1.2); sfx('step', 0.5, 0.9); sfx('stone', 1.5, 0.25); }
  // he puts slab and pick down behind him; the function that comes back lets him take them again
  function things(x) { var q = { on: true }; o.noslab = o.nopick = 1; S.fx.back.push(function (g, ox, fy) { if (!q.on) return; F.quarrySlab(g, x - ox, fy - 17, 8, 0.7); pick(g, x - 13 - ox, fy - 2, -PI / 2 - 0.3); }); sfx('stone', 0.7, 0.7); sfx('clank', 0.8, 0.5); return function () { q.on = false; o.noslab = o.nopick = 0; sfx('clank', 0.6, 0.6); }; }
  function thud(a, v) { off(a); k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(a.x - 7, -70, true); k.puff(a.x + 7, 70, true); k.hit.dust(a.x, 0, 0.5 + 0.7 * v); sfx('land', 0.9 - 0.35 * v); }
  function tap(L, y, dir) { L.white = 30; L.hurt = 0.1; k.hold(0.05); k.kick(dir * 4, 1); k.shake(2.4); k.spark(L.x, y, 10, dir > 0 ? -0.4 : PI + 0.4, 1.5, 260, 23, 21); sfx('hit', 0.9, 0.7); }
  function chip(x, y, v) { H.clang(S, x, y, v); sfx('clank', 0.8, 0.8); H.stone(S, x, y, 5 + 8 * v | 0, -1); }
  function home(A, d, t) { var x = S.mid - d * 37; A.flip = d < 0; k.play(A, 'walk'); k.go(A, x, t || M.max(0.24, M.abs(x - A.x) / 90), k.eIO); }
  function back(L, d, t) { var x = S.mid + d * 37; L.flip = d > 0; k.go(L, x, t, k.eIO); }
  function tw(q, key, v, sec, e) { R.Engine.tween(q, key, v, sec, e || 'io'); }
  function tier() { return o.heapWas < 3 ? 0 : o.heapWas < 7 ? 1 : 2; }

  // ================================================================ everything comes down
  // One crumb on your nose, silence, then all of it. q: { x where, dry a dry square, on() at the ground, quick }. Returns the tier; at 1 and 2 you lie under the pile (hidden) and the move must take you out
  function* down(c, A, L, d, q) {
    var n = o.heapWas, t = tier(), C = { y: CEIL, on: true }, x = q.x === undefined ? L.x : q.x, i, sec; q = q || {};
    S.fx.front.push(function (g, ox, fy) { if (C.on) { fill(g, INK, L.x + 1 - ox, fy + C.y - 1, 4, 4); fill(g, BONE[5], L.x + 2 - ox, fy + C.y, 2, 2); } });
    o.shiver = 1; sfx('stone', 0.4, 0.5 + 0.2 * t); if (t) sfx('tide', 0.45, 0.4 + 0.3 * t); st.top = 'p';
    for (i = 1; i <= 6; i++) { C.y = CEIL + (CEIL * -1 - 33) * i * i / 36; yield 0.022; } sfx('tick', 1.5, 1); L.hurt = 0.05; k.play(L, q.bare ? 'qh0_qh_up' : 'qh_up', 0.16, 0, 1); for (i = 0; i < 6; i++) { C.y = -33 - M.sin(i / 6 * PI) * 5 + i * 2.4; yield 0.016; } C.on = false;      // on your nose
    if (!t) {                                                                    // hardly anything hangs there: one stone the size of a head, and it finds you
      yield 0.1; sec = 0.26; if (n) W.fall(S, x, { secs: sec, stay: 0.7, wide: 0.7 }); C = { y: CEIL, on: true, a: 0 }; S.fx.front.push(function (g, ox, fy) { if (C.on) rock(g, L.x + 1 + (C.dx || 0) - ox, fy + C.y, 13, 11, C.a, 21); });
      for (i = 1; i <= 8; i++) { C.y = CEIL + 26 * i * i / 64; C.a = i * 0.12; yield sec / 8; } H.land(c, S, d); sfx('clank', 0.6); sfx('stone', 1.2, 0.9); H.stone(S, L.x, -36, 9, d); if (q.on) q.on(); k.play(L, q.bare ? 'qh0_kneel' : 'kneel', 0.16, 0, 2);
      for (i = 1; i <= 9; i++) { C.y = -38 - M.sin(i / 9 * PI) * 9 + 34 * i * i / 81; C.dx = -d * -15 * i / 9; C.a += 0.5; yield 0.026; } sfx('step', 0.8, 0.8); C.dx = d * 15; yield 0.1; return 0;
    }
    near(1); cam.fast = 9; if (t > 1) { tw(o, 'look', 0.9, 0.3); k.play(A, A.clip === 'qh_up' ? 'qh_up' : A.clip); } o.pressT = 1; sfx('silence', 1, 1); sfx('hunt_silence', 1, 0.6); yield t > 1 ? 0.5 : 0.2; o.shiver = 1;      // nobody breathes
    sec = t > 1 ? 0.46 : 0.36; W.fall(S, x, { secs: sec, stay: t > 1 ? 0.8 : 0.7, dry: q.dry, wide: q.wide }); k.play(L, q.bare ? 'qh0_land' : 'land', 0.2, 0, 1); sfx('whoosh_s', 0.35); yield sec - 0.05;
    H.land(c, S, d); sfx('guard_break', 0.4, 1); L.hidden = true; if (t > 1) { k.hold(0.1); sfx('deathblow', 0.4, 0.9); sfx('cut_big', 0.4, 0.8); } k.shake(5 + 4 * t); k.kick(0, 8 + 5 * t); if (q.on) q.on(); delete o.pressT; yield 0.12; o.look = 0; if (t > 1) { yield 0.3; o.dust = M.min(o.dust, 0.74); sfx('land', 0.35, 0.6); yield 0.14; } else o.dust = M.min(o.dust, 0.5);
    if (c.fatal) { L.buried = true; yield 0.2; yield 0; }
    return t;
  }
  // out of the pile. way: 'point' the sword first, 'pop' the hood first, 'burst' all at once
  function* dig(L, d, way) {
    var x = L.x, t, u = tier() > 1 ? 13 : 0; off(L); L.hidden = false; L.flip = d > 0; st.top = 'p';
    if (way === 'point') { k.play(L, 'qh_out', 0.3, 0, 0); put(L, x, 20); L.sink = true; k.lift(L, -8 - u, 0.16, k.eOut); sfx('draw', 1.2, 0.8); H.stone(S, x, -26, 8, d); yield 0.3; k.play(L, 'qh_out', 0.34, 1, 2); k.lift(L, -22 - u, 0.24, k.eIO); L.sink = false; sfx('stone', 1.3, 0.7); H.stone(S, x, -22, 8, -d); yield 0.32; }
    else if (way === 'pop') { k.play(L, 'qh_up', 0.3, 1, 1); put(L, x, 16); L.sink = true; k.lift(L, -10 - u, 0.1, k.eOut); sfx('clank', 1.4, 0.6); H.stone(S, x, -28, 10, -d); yield 0.24; L.flip = !L.flip; k.play(L, 'stand'); yield 0.16; L.flip = d > 0; yield 0.14; L.sink = false; k.play(L, 'qh_out', 0.2, 2, 2); k.lift(L, -20 - u, 0.14, k.eOut); sfx('stone', 1.4, 0.7); yield 0.16; }
    else { put(L, x, -6); k.play(L, 'uppercut', 0.2); k.lift(L, -40, 0.18, k.eOut); L.trail = 0.3; sfx('door_burst', 1, 0.8); H.stone(S, x, -20, 16, d); H.stone(S, x, -20, 16, -d); k.shake(3); yield 0.18; }
    t = 0.3; k.play(L, 'flip', t, 1, 5); k.hop(L, S.mid + d * 37, 12, t, 0); sfx('leap', 1.2, 0.6); yield t + 0.01; off(L); k.play(L, 'crouchland', 0.16, 1, 2); k.puff(L.x, d * 40, true); yield 0.14;
  }
  // after a pebble: you hold your head, and get up
  function* ouch(L, d) { k.play(L, 'kneel', 0.16, 2, 3); yield 0.16; k.play(L, 'rise', 0.26); back(L, d, 0.26); yield 0.24; }

  // ================================================================ S: his Strike beats your Feint
  // He does not hit you. He hits the step you stand on: his end goes down, yours goes up, and there is a wall over you.
  add('S', 'seesaw', 'h', function* (c, A, L, d) {
    var x, i, u; near(1.2); k.play(L, 'tell_F', 0.16, 0, 3); k.play(A, 'heave', 0.5, 0, 0); k.go(A, L.x - d * 74, 0.3, k.eIO); yield 0.14; k.play(L, 'dash', 0.1); k.go(L, L.x + d * 8, 0.14); sfx('dash', 1.3, 0.5); yield 0.14; L.flip = d < 0; k.play(L, 'sway', 0.14, 0, 1); k.go(L, L.x - d * 6, 0.12); yield 0.12;      // left, right: who can say where you will be
    x = L.x; o.tiltX = x - d * 8; k.cut(A, 'axe', 0.12); k.go(A, x - d * 62, 0.12, k.eIn); sfx('whoosh_s', 0.45); yield 0.12;
    st.top = 'p'; sfx('guard_break', 0.5); sfx('stone', 0.5); sfx('land', 0.4); k.hold(0.06); k.shake(6); k.kick(0, 8); k.ring(x - d * 26, 0, 40, 0.22, 0.26, 20, 4); H.stone(S, x - d * 26, -3, 16, -d); o.tilt = d; loose(1); L.flip = d > 0; k.play(L, 'flung', 0, 0); L.airborne = true; L.trail = 0.3; k.lift(L, CEIL + 24, 0.13, k.eOut); yield 0.12;
    k.halt(L); L.y = CEIL + 11; L.airborne = true; k.play(L, 'slam', 0.05, 4, 4); H.land(c, S, d); L.y = CEIL + 11; L.airborne = true; L.flip = d > 0; k.play(L, 'slam', 0.05, 4, 4); sfx('crack', 0.5); H.stone(S, x, CEIL + 2, 14, 1); o.shiver = 0.8; k.shake(5); k.kick(0, -7); yield 0.24;      // flat against the wall. It gives
    k.play(L, 'undone', 0.3, 0, 1); k.lift(L, -12, 0.26, k.eIn); k.play(A, 'land', 0.2, 1, 2); A.flip = d < 0; yield 0.25; k.play(L, 'slam', 0.05, 1, 1); o.tilt = 0; thud(L, 0.7); sfx('stone', 0.8); k.play(A, 'hit', 0.1, 0, 0); k.hop(A, A.x - d * 6, 9, 0.2); yield 0.08;      // and the step comes level under you: now he goes up a little
    k.play(L, 'slam', 0.24, 2, 4); yield 0.2; step(A, 2.4); home(A, d); yield 0.1; k.play(L, 'rise', 0.28); back(L, d, 0.28); yield 0.28;
  });

  // You look for him everywhere, only not among the stones. One of them has a red ribbon.
  add('S', 'oneofthem', 'h', function* (c, A, L, d) {
    var q = { on: false, x: 0, y: 0, a: 0, red: 0 }, x = L.x, i, w = 32, hh = 34;
    S.fx.front.push(function (g, ox, fy) { if (!q.on) return; var j, X = q.x - ox, Y = fy + q.y; rock(g, X, Y, w, hh, q.a, 63); if (q.red > 0) for (j = 0; j < 22 * q.red; j++) fill(g, j % 5 === 4 ? RED[2] : RED[3], X + 8 + M.sin(T * 5 - j * 0.35) * j * 0.16, Y + hh / 2 - 1 + j, 3 - j * 0.07, 1); });
    near(1.15); k.play(L, 'tell_F', 0.24, 0, 3); k.play(A, 'tell_S', 0.2, 0, 2); yield 0.16; k.play(A, 'leap', 0.14); A.trail = 0.3; sfx('leap', 0.6); step(A, 2); k.hop(A, x - d * 26, 8, 0.24, -20); yield 0.16; k.play(L, 'dash', 0.1); L.trail = 0.3; k.go(L, x - d * 26, 0.2, k.eIO); sfx('dash', 1.2); yield 0.07;      // you go under him, very clever
    A.hidden = true; q.on = true; q.x = x - d * 8; q.y = CEIL - 12; sfx('clank', 0.5); W.loose(S, 1, q.x); k.shake(2.5); H.stone(S, q.x, CEIL, 8, 1); A.free = true; yield 0.14; k.cut(L, 'spin', 0.12); L.flip = d > 0; yield 0.12; k.arc(L, 1, 27, 0); sfx('whoosh_f', 1.3, 0.7); yield 0.14;
    sfx('hunt_silence', 1, 0.5); near(1.35, x - d * 16); k.play(L, 'stand'); yield 0.16; L.flip = d < 0; yield 0.2; L.flip = d > 0; k.play(L, 'walk'); k.go(L, x - d * 7, 0.34, k.eLin); for (i = 1; i <= 8; i++) { q.red = i / 8; yield 0.04; }      // nobody. Stones
    k.play(L, 'qh_up', 0.2, 0, 1); sfx('string', 1.2, 0.5); yield 0.3; q.a = -0.05; sfx('tick', 0.7); yield 0.07;
    sfx('whoosh_s', 0.4); st.top = 'p'; for (i = 1; i <= 5; i++) { q.y = CEIL - 12 + (CEIL * -1 + 12 - hh / 2 - 9) * i * i / 25; yield 0.018; } L.y = 0; H.land(c, S, d); k.play(L, 'slam', 0.05, 4, 4); loose(1); sfx('land', 0.35); sfx('stone', 0.5); k.shake(6); k.kick(0, 9); k.ring(q.x, 0, 52, 0.22, 0.3, 23, 4); H.stone(S, q.x, -6, 12, d); H.stone(S, q.x, -6, 12, -d); yield 0.1;
    // he folds out again, and he has been sitting on you all the time
    q.on = false; put(A, q.x - d * 4, -12); A.airborne = true; A.hidden = false; A.flip = d < 0; k.play(A, 'land', 0.3, 0, 1); k.puff(A.x, 40, true); yield 0.24; k.play(A, 'leap', 0.1); k.hop(A, S.mid - d * 37, 14, 0.34, 0); yield 0.16; k.play(A, 'crouchland', 0.2, 1, 3); yield 0.18; off(A); A.free = false; step(A, 2);
    k.play(L, 'slam', 0.2, 3, 4); yield 0.12; k.play(L, 'sink', 0.3, 4, 5); yield 0.12; k.play(L, 'rise', 0.3); back(L, d, 0.3); home(A, d); yield 0.28;
  });

  // Three tricks, and each time his pick is in the wall where your head has just been. The fourth thing is not the pick.
  add('S', 'three', '', function* (c, A, L, d) {
    var i, x = L.x, X = [d * 10, -d * 4, d * 12], n = 0; near(1.3); k.play(L, 'tell_F', 0.14, 0, 2); k.go(A, x - d * 68, 0.2, k.eIO); k.play(A, 'tell_S', 0.16, 0, 1); yield 0.16;
    for (i = 0; i < 3; i++) {
      k.cut(A, i === 1 ? 'slash2' : 'uppercut', 0.12); A.trail = 0.1; k.go(A, x - d * 64, 0.12, k.eIO); yield 0.05; k.play(L, ['sway', 'low', 'flip'][i], i === 2 ? 0.3 : 0.18); if (i === 2) k.hop(L, x + X[i], 12, 0.28); else k.go(L, x + X[i], 0.12, k.eOut); sfx('whoosh_f', 1.2 + i * 0.15, 0.7); yield 0.07;
      n = i ? x + X[i - 1] : x; k.arc(A, 1, 36, 0); sfx('whoosh_s', 0.7 + i * 0.1); k.line(n - d * 4, -34, n + d * 4, CEIL, 3, 0.12, 23, 23); k.spark(n, CEIL + 1, 10, PI / 2, 1.6, 220, 23, 21); sfx('clank', 0.6 + i * 0.12); k.shake(2.4); W.loose(S, 1, n); k.hold(0.03); yield 0.17 - i * 0.02;
    }
    k.play(L, 'stand'); off(L); sfx('silence', 1, 0.3); yield 0.15;               // three out of three. You are quite pleased
    k.cut(A, 'qh_scoop', 0.1); k.go(A, L.x - d * 47, 0.1, k.eIn); sfx('whoosh_s', 0.45); yield 0.1; H.land(c, S, d); sfx('shove', 0.5); sfx('clang', 0.45, 0.7); loose(1.05); k.ring(L.x, -22, 38, 1, 0.22, 23, 4); k.play(L, 'gutted', 0.3); L.trail = 0.3; k.hop(L, S.mid + d * 62, 12, 0.34); yield 0.34;
    off(L); k.play(L, 'tumble', 0.34); k.go(L, S.mid + d * 70, 0.3, k.eOut); sfx('land', 1); k.puff(L.x, d * 50, true); yield 0.16; k.play(A, 'overback', 0.3, 0, 2); yield 0.2; home(A, d); k.play(L, 'rise', 0.24); yield 0.18; k.play(L, 'walk'); back(L, d, 0.32); yield 0.32;
  });

  // ================================================================ G: his Guard beats your Strike, and the heap comes down
  // He goes down under his slab. Your blow goes into the slab, through it, and up into the wall.
  add('G', 'under', 'h', function* (c, A, L, d) {
    var q = { k: 0, x: 0 }, t, i; S.fx.back.push(function (g, ox, fy) { if (q.k > 0) { crack(g, q.x - ox, fy - 46, q.x - d * -8 - ox, fy + CEIL, M.min(1, q.k * 3), 2, 4); crack(g, q.x + d * 8 - ox, fy + CEIL, q.x + d * 34 - ox, fy - 190, cl(q.k * 1.4 - 0.4, 0, 1), 3, 5); crack(g, q.x + d * 14 - ox, fy - 100, q.x + d * -22 - ox, fy - 170, cl(q.k * 2 - 1, 0, 1), 2, 6); } });
    near(1.2); k.play(L, 'tell_S', 0.16, 0, 2); k.play(A, 'guard', 0.2, 0, 1); yield 0.14; k.play(L, 'leap', 0.14); L.trail = 0.3; sfx('leap', 1.1); k.hop(L, A.x + d * 38, 18, 0.34); yield 0.12; k.cut(L, 'strike', 0.2); k.play(A, 'qa_roof'); step(A, 2); yield 0.2;
    q.x = A.x + d * 8; st.top = 'p'; chip(q.x, -44, 1); sfx('big_bell', 0.9, 0.6); off(L); for (i = 1; i <= 7; i++) { q.k = i / 7; if (i % 2) sfx('crack', 0.7 + i * 0.07, 0.6); if (i === 2) { k.play(L, 'stagger', 0.3, 0, 1); k.go(L, A.x + d * 62, 0.24, k.eOut); } yield 0.026; }      // you can see it go up
    t = yield* down(c, A, L, d, { dry: A.x, on: function () { q.k = 0; } });
    if (!t) { k.play(A, 'rise', 0.3); yield* ouch(L, d); home(A, d); yield 0.1; return; }
    sfx('stone', 1.6, 0.4); yield 0.2; near(1.1); yield* also(function* () { yield 0.26; k.play(A, 'rise', 0.3); sfx('clank', 0.6, 0.6); yield 0.3; k.play(A, 'stand'); yield 0.1; home(A, d); }, dig(L, d, 'point'));
  });

  // Your sword stays standing in his slab. He turns his back on you, and puts one foot down.
  add('G', 'onefoot', 'h', function* (c, A, L, d) {
    var t, x; near(1.3); k.play(L, 'tell_S', 0.16, 0, 2); k.play(A, 'guard', 0.16, 0, 2); yield 0.12; k.cut(L, 'strike', 0.16); L.trail = 0.2; k.go(L, A.x + d * 48, 0.16, k.eIn); yield 0.16; chip(A.x + d * 22, -26, 0.8); k.play(L, 'stagger', 0.2, 0, 0); k.go(L, A.x + d * 60, 0.16); yield 0.1; k.cut(L, 'slash2', 0.12); k.go(L, A.x + d * 50, 0.12, k.eIn); yield 0.12; chip(A.x + d * 22, -30, 0.6); sfx('clash_s', 1.4, 0.5); k.play(L, 'stagger', 0.2, 0, 1); k.go(L, A.x + d * 60, 0.2); yield 0.12;      // twice. He has not even noticed
    A.flip = d > 0; k.play(A, 'walk'); k.go(A, A.x - d * 16, 0.32, k.eLin); step(A, 1); yield 0.3; k.play(L, 'stand'); x = A.x; k.play(A, 'qh_stamp', 0.26, 0, 1); near(1.45, x + d * 24); sfx('hunt_silence', 1, 0.4); yield 0.24;      // he walks away from it
    k.play(A, 'qh_stamp', 0.3, 2, 3); sfx('land', 0.4); sfx('hunt_step', 0.6, 1); sfx('stone', 0.6); k.ring(x, 0, 60, 0.22, 0.34, 20, 4); k.shake(4); k.kick(0, 7); k.hold(0.04); near(1.1);
    t = yield* down(c, A, L, d, { dry: A.x });
    if (!t) { L.flip = d > 0; yield* ouch(L, d); home(A, d, 0.3); yield 0.3; return; }
    k.play(A, 'walk'); k.go(A, x - d * 10, 0.3, k.eLin); near(1.1); yield* also(function* () { yield 0.3; k.play(A, 'stand'); yield 0.24; A.flip = d < 0; k.play(A, 'land', 0.2, 1, 2); yield 0.2; home(A, d); }, dig(L, d, 'pop'));
  });

  // He puts your own sword into a joint of the wall, with you on it, and turns it like a key.
  add('G', 'key', 'h', function* (c, A, L, d) {
    var q = { on: false, x: 0, y: 0, a: PI / 2 }, t, x, i, p; S.fx.front.push(function (g, ox, fy) { if (q.on) blade(g, q.x - ox, fy + q.y, q.a, 30); });
    near(1.25); k.play(L, 'tell_S', 0.16, 0, 2); k.play(A, 'tell_G', 0.2, 0, 2); yield 0.12; k.play(L, 'leap', 0.12); sfx('leap', 1.2); x = A.x + d * 44; k.go(L, x, 0.3, k.eIO); k.lift(L, -10, 0.2, k.eOut); L.trail = 0.3; yield 0.14; k.cut(A, 'qh_scoop', 0.1); yield 0.1; chip(x - d * 6, -34, 0.7); k.go(A, x - d * 38, 0.12);      // the slab from below, against the flat of it
    off(L); L.y = -14; L.airborne = true; k.play(L, 'qh_dangle'); q.on = true; q.x = x + 1; q.y = CEIL - 12; put(L, x, -9); k.shake(3); sfx('crack', 0.9); sfx('string', 1.3, 0.6); H.stone(S, x, CEIL, 9, 1); k.play(A, 'land', 0.2, 1, 2); near(1.45, x - d * 18); for (i = 0; i < 7; i++) { q.a = PI / 2 + M.sin(i * 1.5) * 0.09 * (1 - i / 7); L.x = L.px = x + M.sin(i * 1.5) * 3 * (1 - i / 7); yield 0.05; }      // it does not come out
    p = planted(A.x - d * 14); o.nopick = 1; k.play(A, 'qh_key', 0.36, 0, 1); k.go(A, x - d * 27, 0.3, k.eIO); sfx('step', 0.6); yield 0.4; k.play(A, 'qh_key', 0.2, 2, 3); for (i = 1; i <= 4; i++) { q.a = PI / 2 - d * 0.1 * i; yield 0.018; } sfx('lock', 0.5, 1); sfx('clank', 0.4, 1); sfx('unlocked', 0.6, 0.5); k.shake(2.5); k.hold(0.05); near(1.1); yield 0.08;
    p.on = false; o.nopick = 0; k.play(L, 'qh0_fall', 0.12); k.lift(L, 0, 0.12, k.eIn); k.go(L, x + d * 12, 0.14); k.play(A, 'qh_shade', 0.3); k.go(A, S.mid - d * 40, 0.3, k.eIO); yield 0.12; off(L);
    t = yield* down(c, A, L, d, { dry: S.mid - d * 40, bare: 1, on: function () { q.y = CEIL - 8; } });
    // it comes down after you. He sees to it that you get it back
    for (i = 1; i <= 5; i++) { q.a = PI / 2 + PI; q.y = CEIL + 38 * i * i / 25 + (t ? 0 : 20); q.x = x - d * 16; yield 0.026; } q.a = -PI / 2; q.y = t ? -14 : 3; sfx('clash_s', 1.2, 0.8); sfx('string', 1.6, 0.4); k.spark(q.x, q.y, 8, -PI / 2, 2, 170, 23, 21);
    if (!t) { k.play(A, 'stand'); yield 0.12; q.on = false; sfx('draw', 1.2, 0.7); yield* ouch(L, d); home(A, d); yield 0.14; return; }
    near(1.1); k.play(A, 'stand'); yield 0.2; put(L, q.x, 20); L.hidden = false; L.sink = true; k.play(L, 'qh_out', 0.3, 0, 0); k.lift(L, -4, 0.16, k.eOut); H.stone(S, L.x, -20, 8, d); yield 0.24; q.on = false; sfx('draw', 1.1); L.sink = false; home(A, d); k.play(L, 'qh_out', 0.2, 1, 3); k.lift(L, -18, 0.18); yield 0.2; k.play(L, 'flip', 0.3, 1, 5); k.hop(L, S.mid + d * 37, 14, 0.32, 0); sfx('leap', 1.2, 0.6); yield 0.33; off(L); k.play(L, 'land', 0.16); yield 0.12;
  });

  // He catches your sword in the crook of the pick and throws both arms up. The pick flies. You both look where it goes.
  add('G', 'thrown', 'h', function* (c, A, L, d) {
    var q = { on: false, x: 0, y: 0, a: 0, len: 32 }, t, x, i, u, sx; S.fx.front.push(function (g, ox, fy) { if (q.on) pick(g, q.x - ox, fy + q.y, q.a, q.len); });
    near(1.35); k.play(L, 'tell_S', 0.18, 0, 2); yield 0.1; k.play(A, 'tell_G', 0.16, 0, 1); k.cut(L, 'strike', 0.18); k.go(L, A.x + d * 50, 0.18, k.eIn); L.trail = 0.2; yield 0.1; k.play(A, 'deflect', 0.2, 0, 1); yield 0.08; chip(A.x + d * 24, -34, 0.7); sfx('lock', 0.8); yield 0.12;
    k.cut(A, 'uppercut', 0.08); yield 0.08; sfx('whoosh_s', 0.7); q.on = true; o.nopick = 1; x = A.x + d * 14; sx = x; k.play(L, 'stagger', 0.3, 0, 1); k.go(L, A.x + d * 66, 0.24, k.eOut); k.play(A, 'qh_finger', 0.3, 3, 3); near(1.1);
    for (i = 0; i <= 8; i++) { u = i / 8; q.x = sx + d * 22 * u; q.y = -36 - 1 * u; q.a = -PI / 2 + d * -1 * (1 - u) * 9; q.y = -30 - 6 * u + 4 * M.sin(u * PI); yield 0.02; } q.a = -PI / 2 - 0.12; q.y = CEIL + 24; k.shake(4); sfx('clank', 0.45, 1); sfx('crack', 0.6); k.spark(q.x, CEIL, 12, PI / 2, 1.8, 220, 23, 21); H.stone(S, q.x, CEIL, 10, 1); k.kick(0, -5);      // it is in
    k.play(A, 'qh_up', 0.2, 0, 1); k.play(L, 'qh_up', 0.2, 0, 1); for (i = 0; i < 8; i++) { q.a = -PI / 2 - 0.12 + M.sin(i * 1.9) * 0.05 * (1 - i / 8); yield 0.04; } A.flip = d < 0; k.play(A, 'qh_shade'); yield 0.14;      // he looks at you, and puts up the slab
    t = yield* down(c, A, L, d, { dry: A.x, on: function () { if (!tier()) return; q.y = -300; } });
    if (t) { for (i = 1; i <= 7; i++) { q.a = PI / 2 + i * 1.8; q.x = L.x - d * 18; q.y = -150 + 118 * i * i / 49; yield 0.024; } q.a = PI / 2 + 0.2; q.y = -40; } else { sx = q.x; for (i = 1; i <= 7; i++) { q.a = -PI / 2 + i * 0.449; q.y = CEIL + 24 + 2 * i; q.x = sx - d * i * 1.4; yield 0.024; } q.a = PI / 2 - 0.2; q.y = -34; } sfx('clank', 0.7, 1); sfx('stone', 1, 0.6); k.shake(2.6); k.spark(q.x, q.y + 32, 9, -PI / 2, 2, 190, 23, 21);      // it comes last, and stands
    k.play(A, 'qh_finger', 0.4, 0, 1); near(1.1); k.go(A, q.x - d * 30, 0.34, k.eIO); step(A, 1); yield 0.36; q.on = false; o.nopick = 0; sfx('draw', 0.6, 0.8); k.play(A, 'overback', 0.3, 0, 2); yield 0.12; home(A, d);
    if (!t) { yield* ouch(L, d); return; } yield* dig(L, d, 'burst');
  });

  // ================================================================ F: his Feint beats your Guard
  // One finger on the wall. You look up, and it comes from below.
  add('F', 'onefinger', 'h', function* (c, A, L, d) {
    var q, i, X, f = 0; S.fx.front.push(function (g, ox, fy) { var j, X = A.x + d * 21 - ox; if (f) for (j = 0; j < 8; j++) { fill(g, INK, X - 2, fy + CEIL + 1 + f + j, 5, 1); fill(g, j === 3 ? BONE[3] : BONE[5], X - 1, fy + CEIL + 1 + f + j, 3, 1); } }); near(1.35); k.play(L, 'guard', 0.24, 0, 2); k.play(A, 'walk'); k.go(A, L.x - d * 56, 0.3, k.eLin); step(A); yield 0.3; q = planted(A.x - d * 16);
    k.play(A, 'qh_finger', 0.36, 0, 2); near(1.45, L.x - d * 26); sfx('hunt_silence', 1, 0.4); yield 0.24; f = 5; yield 0.12; f = 1; X = A.x + d * 21; sfx('tick', 0.8, 1); W.loose(S, 1, X); yield 0.1; f = 5; yield 0.06; k.play(A, 'qh_finger', 0.12, 1, 2); yield 0.1; f = 1; sfx('tick', 0.7, 1); W.loose(S, 1, L.x); k.play(L, 'qh_up', 0.2, 0, 1); W.crumbs(S, L.x, 5); yield 0.3;      // up there, something moves. Everybody would look
    o.nopick = 1; f = 0; k.play(A, 'qh_scoop', 0.12, 0, 0); k.go(A, L.x - d * 46, 0.12); yield 0.1; k.cut(A, 'qh_scoop', 0.05); yield 0.05; loose(1); H.land(c, S, d); sfx('shove', 0.45); sfx('clang', 0.4, 0.8); k.ring(L.x, -26, 46, 1, 0.24, 23, 4); k.play(L, 'launch', 0.24, 0, 2); L.airborne = true; L.trail = 0.4; k.go(L, S.mid + d * 66, 0.5, k.eLin); k.lift(L, CEIL + 34, 0.16, k.eOut); yield 0.17; k.play(L, 'undone', 0.2, 0, 1); k.lift(L, 0, 0.32, k.eIn); yield 0.3;
    thud(L, 0.6); k.play(L, 'crouchland', 0.24, 1, 3); L.skid = 0.3; k.go(L, S.mid + d * 74, 0.24); for (i = 0; i < 4; i++) { k.spark(L.x, -1, 4, 0.6, 0.8, 150, 23, 21); yield 0.05; } sfx('tick', 1.4, 0.8); L.hurt = 0.05; home(A, d); q.on = false; o.nopick = 0; sfx('draw', 0.6, 0.5); k.play(A, 'walk'); yield 0.14; k.play(L, 'walk'); back(L, d, 0.36); yield 0.36;
  });

  // He leaves his slab standing before you, and goes round it while you hold the door shut. Then he shuts it, on you, and walks home over it.
  add('F', 'door', 'h', function* (c, A, L, d) {
    var q = { on: false, x: 0, a: 0, y: 0 }, x = L.x, i, u, X = x - d * 19, SH = 34; S.fx.front.push(function (g, ox, fy) { if (q.on) F.quarrySlab(g, q.x + M.sin(q.a) * SH / 2 - ox, fy + q.y - M.cos(q.a) * SH / 2, -q.a * 180 / PI, 0.3); });
    near(1.35); k.play(L, 'guard', 0.24, 0, 2); k.play(A, 'qa_slam', 0.3, 0, 1); k.go(A, X - d * 30, 0.26, k.eIO); yield 0.26; k.play(A, 'qa_slam', 0.1, 2, 2); yield 0.07; q.on = true; o.noslab = 1; q.x = X; sfx('land', 0.4); sfx('stone', 0.6); k.shake(4); k.kick(0, 5); k.puff(X, 40, true); k.puff(X, -40, true); yield 0.1;
    near(1.45, X); k.play(A, 'qh_knock', 0.44, 0, 3); k.play(L, 'qh_push'); for (i = 0; i < 2; i++) { yield 0.13; sfx('clank', 0.5, 0.7); sfx('stone', 1.4, 0.8); k.shake(1.6); W.loose(S, 1, X - i * 20); q.a = d * 0.06; yield 0.05; q.a = 0; yield 0.04; } yield 0.04;      // knock, knock. The wall hears it too
    k.play(A, 'walk'); A.flip = d < 0; st.top = 'p'; k.go(A, x + d * 38, 0.66, k.eLin); near(1.3, x - d * 2); for (i = 0; i < 4; i++) { sfx('step', 0.55 + (i & 1) * 0.06, 0.6); if (i & 1) { sfx('clash_s', 1.6, 0.25); q.a = -d * 0.03; } else q.a = 0; yield 0.165; }      // you push. How strong he is today
    A.flip = d > 0; k.play(A, 'stand'); yield 0.12; sfx('silence', 1, 0.4); sfx('tick', 0.7, 0.8); L.flip = d < 0; k.play(L, 'stand'); yield 0.18; L.flip = d > 0; k.play(L, 'land', 0.2, 1, 1); o.nopick = 0; k.play(A, 'qa_heave', 0.14, 2, 3); yield 0.09; sfx('clank', 0.7); sfx('lock', 0.6);      // his pick reaches over your head, and takes the door by its upper edge
    for (i = 1; i <= 7; i++) { q.a = d * PI / 2 * i * i / 49; q.y = -7 * i / 7; if (i === 4) { k.play(A, 'land', 0.2, 1, 2); k.go(A, x + d * 50, 0.14, k.eOut); } yield 0.02; }
    H.land(c, S, d); st.top = 'r'; k.play(L, 'slam', 0.05, 4, 4); L.x = L.px = x + d * 4; loose(1.1); sfx('land', 0.3); sfx('door_burst', 0.5); sfx('stone', 0.5); k.shake(6); k.kick(0, 9); k.ring(x, 0, 52, 0.22, 0.3, 23, 4); k.puff(x + d * 24, d * 70, true); k.puff(X, -d * 70, true); yield 0.3;
    k.play(A, 'walk'); A.haste = 1.3; u = X - d * 20; k.go(A, u, 0.62, k.eLin); A.flip = d < 0; for (i = 0; i < 4; i++) { k.lift(A, i === 3 ? 0 : -12, 0.1, k.eIO); q.y = -7; yield 0.05; q.y = -5; L.hurt = 0.05; sfx('step', 0.45 + i * 0.05, 1); if (i < 3) sfx('stone', 1.5, 0.5); k.shake(1.8); yield 0.105; } off(A);      // the short way back
    k.play(A, 'land', 0.2, 1, 2); yield 0.06; sfx('clank', 0.6); sfx('stone', 0.8); for (i = 1; i <= 5; i++) { q.a = d * PI / 2 * (1 - i / 5); q.y = -5 * (1 - i / 5); q.x = X - d * 8 * i / 5; yield 0.022; } q.on = false; o.noslab = 0; k.play(L, 'sink', 0.3, 4, 5); home(A, d); yield 0.16; k.play(L, 'rise', 0.28); back(L, d, 0.28); yield 0.26;      // and a foot on its edge brings it back to his arm
  });

  // He takes a stone out of the wall and gives it to you to hold.
  add('F', 'holdthis', '', function* (c, A, L, d) {
    var q = { on: false, x: 0, y: 0, a: 0, w: 26, h: 24, p: false, px: 0, py: 0 }, i, x = L.x, put2; S.fx.front.push(function (g, ox, fy) { if (q.on) rock(g, q.x - ox, fy + q.y, q.w, q.h, q.a, 88); if (q.p) rock(g, q.px - ox, fy + q.py, 7, 6, 0.1, 12); });
    near(1.35); k.play(L, 'guard', 0.24, 0, 2); k.go(A, x - d * 58, 0.24, k.eIO); put2 = things(A.x - d * 26); k.play(A, 'qh_pull', 0.3, 0, 1); yield 0.26; W.loose(S, 1, A.x + d * 12); k.shake(2); yield 0.1; q.on = true; q.x = A.x + d * 14; for (i = 0; i <= 6; i++) { q.y = CEIL - 6 + 36 * i / 6; if (i === 2) { k.play(A, 'qh_pull', 0.2, 2, 2); W.loose(S, 1, A.x); H.stone(S, q.x, CEIL, 9, 1); } yield 0.022; }      // the others miss it
    k.play(A, 'qh_give', 0.24, 0, 1); k.go(A, x - d * 44, 0.24, k.eIO); for (i = 1; i <= 6; i++) { q.x = A.x + d * (14 + 12 * i / 6); q.y = -32 + 6 * i / 6; yield 0.04; } k.play(L, 'qh_load', 0.2, 0, 0); q.x = x - d * 14; sfx('stone', 1.2); L.hurt = 0.06; k.shake(1.6); near(1.5, x - d * 20); yield 0.2;      // so that you have it well
    k.play(A, 'qh_give', 0.4, 2, 3); sfx('silence', 1, 0.4); yield 0.12; k.play(L, 'qh_load', 0.55, 0, 2); for (i = 1; i <= 11; i++) { q.y = -26 + 9 * i / 11 + (i % 4 === 0 ? 1 : 0); q.a = M.sin(i * 1.4) * 0.05; if (i % 4 === 0) { sfx('string', 0.5 + i * 0.03, 0.4); k.puff(x, 20, false); } yield 0.05; }
    k.play(A, 'qh_put', 0.5, 0, 1); k.go(A, x - d * 40, 0.3, k.eIO); q.p = true; for (i = 1; i <= 8; i++) { q.px = A.x + d * (12 + 14 * i / 8); q.py = -48 + 14 * M.max(0, i - 4) / 4; yield 0.045; } q.px = q.x; q.py = q.y - 15; sfx('tick', 1.3, 1); k.hold(0.04); yield 0.18;      // and this
    H.land(c, S, d); k.play(L, 'slam', 0.05, 4, 4); loose(1.05); q.y = -10; q.p = false; q.a = 0.04; sfx('land', 0.35); sfx('stone', 0.5); k.shake(5); k.kick(0, 8); k.ring(x, 0, 44, 0.22, 0.3, 23, 4); k.puff(x, 70, true); k.puff(x, -70, true); q.x = x - d * 6; yield 0.3;
    k.play(A, 'qh_put', 0.2, 2, 2); yield 0.1; k.cut(A, 'kick', 0.14); yield 0.14; sfx('shove', 0.7); for (i = 1; i <= 8; i++) { q.x = x + d * (-6 + 6 * i + i * i * 0.6); q.a += d * 0.3; q.y = -11 - (i & 1) * 2; if (i % 3 === 0) sfx('stone', 0.9, 0.5); if (i === 3) { k.play(L, 'sink', 0.3, 4, 5); } yield 0.03; }      // he rolls it off you with his foot
    home(A, d); k.play(L, 'rise', 0.3); back(L, d, 0.3); for (i = 1; i <= 8; i++) { if (i === 6) put2(); q.x += d * 8; q.a += d * 0.25; yield 0.034; } q.on = false;
  });

  // ================================================================ coming in
  // A knock, from inside the wall. A stone is pushed out of it, very slowly, and in the hole stands somebody who fits it exactly. He takes the stone for his shield.
  var HW = 40, HH = 52;
  function* enter(s) {
    lend(s); var P = s.P, V = s.V, tick = st.tick, b0 = st.behind, f0 = st.front, X = o.holeX, q = { line: 0, out: 0, on: false, a: 0, y: 0, x: 0, w: HW, h: HH, sh: 0 }, i, u;
    st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; P.drift = V.drift = 0; };
    // the joint that runs round the stone, and the stone: the further out, the larger and the lower, over its own black shadow
    st.behind = function (g, ox, fy, hh) {
      if (b0) b0(g, ox, fy, hh); var x = X - ox, e = q.out, n = q.line * (2 * HH + HW), w = HW / 2;
      if (n > 0 && !o.hole) { crack(g, x - w, fy, x - w, fy - HH, cl(n / HH, 0, 1), 2, 3); if (n > HH) crack(g, x - w, fy - HH, x + w, fy - HH, cl((n - HH) / HW, 0, 1), 2, 8); if (n > HH + HW) crack(g, x + w, fy - HH, x + w, fy, cl((n - HH - HW) / HH, 0, 1), 2, 9); }
      if (e > 0 && !o.hole) { fill(g, INK, x - w - 1, fy - HH - 1, HW + 2, HH + 1); rock(g, x - e * 1.5 + q.sh, fy - HH / 2 + e * 1.6, HW + e * 1.4, HH + e * 1.2, 0, 63); }
    };
    st.front = function (g, ox, fy, hh) { if (q.on) rock(g, X + q.x - ox, fy + q.y, q.w, q.h, q.a, 63); if (f0) f0(g, ox, fy, hh); };
    function knock(v, p) { sfx('land', p, v); sfx('stone', p + 0.2, v); sfx('hunt_step', p, v); k.shake(1 + 2.4 * v); W.crumbs(s, X - 8, 3 + v * 4 | 0); }
    try {
      o.hole = 0; o.heap = 0; o.noslab = 1; o.nopick = 1; P.free = V.free = true; V.hidden = true; put(V, X, 0); V.flip = true; put(P, s.mid - 104, 0); P.flip = false; jump(1, s.mid); k.play(P, 'walk'); k.go(P, s.mid - 30, 1.5, k.eLin); for (i = 0; i < 4; i++) { yield 0.34; sfx('step', 1 + (i & 1) * 0.1, 0.6); } yield 0.1;
      k.play(P, 'stand'); yield 0.15; knock(0.6, 0.5); k.play(P, 'land', 0.2, 1, 2); yield 0.55; knock(0.9, 0.42); P.flip = false; yield 0.35;      // somebody knocks. There is no door
      near(1.35, X - 22); k.play(P, 'stalk'); k.go(P, X - 58, 0.7, k.eLin); yield 0.3; knock(1, 0.36); sfx('crack', 0.6); for (i = 1; i <= 16; i++) { q.line = i / 16; if (i % 5 === 0) sfx('crack', 0.8 + i * 0.03, 0.5); yield 0.03; } k.play(P, 'stand'); yield 0.1;
      for (i = 0; i < 3; i++) { sfx('stone', 0.42 + i * 0.06, 1); sfx('tide', 0.5, 0.4); k.shake(2); for (u = 0; u < 7; u++) { q.out += 0.32; q.sh = (u & 1) ? 0.6 : -0.6; if (u === 3) k.puff(X - 16 + i * 14, 0, true); yield 0.03; } q.sh = 0; W.crumbs(s, X, 3); if (i === 1) { k.play(P, 'guard', 0.2, 0, 1); k.go(P, P.x - 16, 0.3); } yield 0.16; }
      sfx('silence', 1, 0.5); yield 0.16; o.hole = 1; q.on = true; q.w = HW + 9; q.h = HH + 7; q.y = -HH / 2; for (i = 1; i <= 7; i++) { u = i * i / 49; q.x = -8 - 14 * u; q.y = -HH / 2 + (HH / 2 - 8) * u; q.h = (HH + 7) * (1 - u) + 17 * u; q.w = HW + 9 + 6 * u; if (i === 3) V.hidden = false; yield 0.026; }
      k.play(V, 'qa_cube'); V.hidden = false; sfx('land', 0.3); sfx('door_burst', 0.5); sfx('stone', 0.5); k.shake(8); k.kick(0, 9); k.hold(0.05); H.stone(s, X - 20, -4, 16, -1); H.stone(s, X - 10, -4, 12, 1); k.puff(X - 40, -90, true); k.puff(X + 10, 60, true); o.dust = 0.34; k.play(P, 'skid'); P.skid = 0.4; k.go(P, s.mid - 26, 0.4); yield 0.45;
      jump(1.5, X - 34); sfx('hunt_silence', 1, 0.5); yield 0.85; sfx('eye_open', 0.5, 0.4); V.white = 0; yield 0.25;                 // a cube, with a face
      near(1.25, X - 34); st.top = 'r'; k.play(V, 'walk'); k.go(V, X - 6, 0.5, k.eLin); sfx('clash_s', 0.4, 0.6); H.stone(s, X + 16, -46, 6, 1); H.stone(s, X - 18, -40, 6, -1); k.shake(2); yield 0.44; step(V, 3); k.play(V, 'qh_pull', 0.24, 2, 2); yield 0.2;
      k.play(V, 'press', 0.3, 0, 1); sfx('stone', 0.6, 0.8); for (i = 1; i <= 8; i++) { u = i / 8; q.w = 55 + (18 - 55) * u; q.h = 17 + 17 * u; q.x = -22 - 2 * u; q.y = -8 - 14 * u; q.a = -0.5 * M.sin(u * PI); if (i === 4) { sfx('crack', 0.7); H.stone(s, X - 30, -12, 12, -1); H.stone(s, X - 14, -12, 12, 1); } yield 0.03; }      // what is too much of it breaks off in his hands
      q.on = false; o.noslab = 0; o.nopick = 0; k.play(V, 'qa_slam', 0.36, 0, 1); k.go(V, s.mid + 37, 0.36, k.eIO); near(1.1, s.mid); sfx('draw', 0.5, 0.7); yield 0.36; k.play(V, 'qa_slam', 0.4, 2, 4); yield 0.05; sfx('land', 0.35); sfx('clang', 0.4); sfx('big_bell', 0.5, 0.6); k.ring(V.x - 20, 0, 66, 0.22, 0.34, 23, 4); k.shake(7); k.kick(0, 8); H.stone(s, V.x - 20, -3, 14, -1);
      o.shiver = 1; W.crumbs(s, s.mid - 20, 10); yield 0.2; k.play(P, 'qh_up', 0.2, 0, 1); tw(o, 'look', 0.7, 0.3); sfx('tick', 0.7, 0.9); sfx('stone', 0.36, 0.6); W.crumbs(s, P.x + 3, 8); yield 0.8; tw(o, 'look', 0, 0.3); k.play(P, 'walk'); k.go(P, s.mid - 37, 0.3); P.flip = false; yield 0.34;      // and it is heard, up there
    } finally {
      st.tick = tick; st.behind = b0 || null; st.front = f0 || null; o.hole = 1; o.look = 0; o.noslab = o.nopick = 0; P.hidden = V.hidden = P.free = V.free = false; put(P, s.mid - 37, 0); put(V, s.mid + 37, 0); P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6;
    }
  }

  // ================================================================ how you lose
  // Under the heap: a white plain, and one who works on it, all day. What he builds is for you.  By anything else: he puts you where he came out, and the slab before it. Then somebody knocks.
  function gone(s) { return R.Scenes.nfight && R.Scenes.nfight.stage !== s; }
  function* lost(s) {
    lend(s); var P = s.P, V = s.V, sc = R.Scenes.nfight, by = sc && sc.F && sc.F.over && sc.F.over.by, tick = st.tick; if (R.Art.hit7) R.Art.hit7.clear(); if (sc) { sc.hud = false; sc.line = null; } P.free = V.free = true; k.halt(P); k.halt(V); if (P.alpha < 1) { P.hidden = true; P.alpha = 1; } st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; P.drift = V.drift = 0; };
    yield* (by === 'heap' && o.fell > 2 ? plain(s, P, V) : shut(s, P, V)); st.tick = tick;
  }
  function* shut(s, P, V) {
    var b0 = st.behind, f0 = st.front, X = o.holeX, q = { s: false, sx: X + 34, on: false, shut: 0, x: 0, y: 0, a: 0, w: HW + 6, h: HH + 4 }, i, u, x;
    st.behind = function (g, ox, fy, hh) { var x, u; if (gone(s)) { st.behind = b0 || null; return; } if (b0) b0(g, ox, fy, hh); if (q.s) F.quarrySlab(g, q.sx - ox, fy - 17, 6, 0.8); if (q.shut) { x = X - HW / 2 - ox; u = q.shut; crack(g, x, fy, x, fy - HH, 1, u, 3); crack(g, x, fy - HH, x + HW, fy - HH, 1, u, 8); crack(g, x + HW, fy - HH, x + HW, fy, 1, u, 9); } };
    st.front = function (g, ox, fy, hh) { if (gone(s)) { st.front = f0 || null; return; } if (q.on) { rock(g, X + q.x - ox, fy + q.y, q.w, q.h, q.a, 63); } if (f0) f0(g, ox, fy, hh); };
    off(P); if (P.clip !== 'slam') k.play(P, 'slam', 0.2, 3, 4); P.flip = false; off(V); V.flip = true; near(1.15, s.mid); yield 0.4;
    q.s = true; o.noslab = 1; o.nopick = 1; sfx('stone', 0.7, 0.8); sfx('clank', 0.7, 0.5); x = P.x + 26; k.play(V, 'walk'); u = M.max(0.3, M.abs(V.x - x) / 62); V.flip = x < V.x; k.go(V, x, u, k.eLin); for (i = 0; i < 3; i++) { yield u / 3; sfx('step', 0.5, 0.7); }
    V.flip = true; k.play(V, 'press', 0.3, 0, 0); yield 0.3; sfx('lock', 0.6, 0.8); V.flip = false; k.play(V, 'walk'); st.top = 'r'; u = (X - 8 - V.x) / 58; k.go(V, X - 4, u, k.eLin); near(1.2, X - 24); for (i = 0; i < 40; i++) { P.x = P.px = M.min(X - 2, V.x - 24 + 2 * M.sin(i * 0.9)); if (i % 7 === 0) { sfx('step', 0.48 + (i % 2) * 0.06, 0.6); sfx('clash_s', 1.7, 0.2); k.puff(P.x - 8, -20, false); } yield u / 40; }      // by the hood, over the stones
    V.flip = true; k.go(V, X + 24, 0.4, k.eIO); k.play(P, 'qh_sit', 0.5, 0, 1); k.go(P, X + 3, 0.4, k.eIO); P.flip = true; sfx('curtain', 1.2, 0.5); yield 0.5; near(1.45, X); k.play(P, 'qh_sit'); k.play(V, 'stand'); yield 0.7;      // it is the right size for two of you
    q.s = false; k.play(V, 'press', 0.4, 0, 2); q.on = true; for (i = 1; i <= 12; i++) { u = i / 12; u = u * u * (3 - 2 * u); q.x = 40 * (1 - u); q.y = -HH / 2 - 10 * M.sin(u * PI); q.a = 0.34 * (1 - u); if (i === 3 || i === 7) sfx('stone', 0.5 + i * 0.02, 0.8); if (i === 7) { k.play(V, 'qa_push'); k.go(V, X + 34, 0.3); } yield 0.045; }
    P.hidden = true; q.on = false; q.shut = 2; o.hole = 0; sfx('land', 0.3); sfx('door_burst', 0.5, 0.7); k.shake(6); k.kick(0, 6); o.dust = 0.3; W.crumbs(s, X, 10); yield 0.5; sfx('silence', 1, 1); near(1.2, X + 12); cam.fast = 2; k.play(V, 'stand'); yield 0.4; k.play(V, 'walk'); V.flip = false; k.go(V, X + 50, 0.4, k.eLin); yield 0.55; k.play(V, 'stand'); yield 0.55;
    function knock(v, p) { sfx('land', p, v); sfx('stone', p + 0.2, v); k.shake(1 + v); W.crumbs(s, X - 4, 8); W.crumbs(s, X + 10, 5); k.puff(X - 14, -24, false); k.puff(X + 14, 24, false); q.shut = 4; }
    knock(0.6, 0.5); yield 0.09; q.shut = 2; k.play(V, 'land', 0.24, 1, 2); yield 0.26; V.flip = true; k.play(V, 'stand'); yield 0.5; knock(0.8, 0.44); yield 0.09; q.shut = 2; yield 1.3;      // from inside
  }
  // the plain after it: his work, seen from very far
  var FIELD = null;
  function field() {
    if (FIELD) return FIELD; var K = R.Grit.kit; return FIELD = K.sheets(180, 420, function (x, y, v) {      // the horizon lies at row 300
      var s = K.st(x * 2 + v * 31, y * 2 + v * 7), f = K.fl(x + v * 17, y), u, j, b; if (y < 300) { u = 300 - y; j = u < 40 ? 0 : u < 104 ? 1 : 2; b = u - [0, 40, 104][j]; if (b < 1.6) return f < 0.2 ? 5 : 1; if (b > [40, 64, 999][j] - 3) return 6; if (K.md(x + j * 31, [38, 66, 118][j]) < 1.2 + f) return 1; if (K.md(x, 7) === 0 && b > [40, 64, 999][j] - 12 && h(x / 7 | 0, j, 41) > 0.4) return 1; return s < 0.12 + 0.05 * j ? 4 : s < 0.4 ? 5 : 6; }
      u = y - 300; b = 3 + u * 0.12; j = M.floor((y - 300) / b); if (y < 302) return f < 0.3 ? 1 : 3; if (h(M.floor((x + j * 5) / (b * 1.7)), j, 94) > 0.8 - u * 0.0008) { if (K.md(y - 300, b) < 1) return 6; if (K.md(y - 300, b) > b - 2) return 0; return s < 0.3 ? 3 : 5; } return s < 0.14 ? 3 : s < 0.34 ? 4 : s < 0.75 ? 5 : 6;
    });
  }
  // he, as small as a finger nail: t his step, w how he works: 0 stands, 1 swings, 2 pushes
  function mini(g, x, y, d, w) {
    var a = w === 1 ? M.sin(T * 8) : 0, s = w === 2 ? M.sin(T * 7) * 3 : 0, i, u = a > 0 ? 0.3 : -1.1, X = x + d * 9, Y = y - 15, px = X + d * M.cos(u) * 15, py = Y + M.sin(u) * 15; for (i = 0; i < 40; i++) if (h(i, 1, 95) > 0.2) fill(g, MT[3], x - 9 - i, y, 1, i < 24 ? 2 : 1);
    fill(g, INK, x - 7 + s, y - 7, 5, 8); fill(g, INK, x + 2 - s, y - 7, 5, 8); fill(g, INK, x - 9, y - 23, 18, 17); fill(g, INK, x - 8, y - 24, 15, 1); fill(g, RED[3], x - 9, y - 18, 18, 3); fill(g, RED[4], x - d * 11 - 1, y - 17, 3, 8); fill(g, BONE[5], x + (d > 0 ? 1 : -6), y - 24, 5, 7); fill(g, INK, x + (d > 0 ? 3 : -5), y - 21, 2, 1);
    if (w === 1) { crack(g, X - d * 4, Y, px, py, 1, 2, 3); crack(g, px + M.sin(u) * 6 * -d, py + M.cos(u) * 6 * -1, px + M.sin(u) * 6 * d, py + M.cos(u) * 6, 1, 2, 4); if (a > 0.8) { fill(g, INK, px + d * 6, py - 5, 2, 2); fill(g, BONE[5], px + d * 9, py - 9, 2, 2); } } if (w === 2) { fill(g, INK, x + d * 8 - (d < 0 ? 6 : 0), y - 17, 7, 3); fill(g, INK, x + d * 8 - (d < 0 ? 6 : 0), y - 11, 7, 3); }
  }
  function* plain(s, P, V) {
    var b0 = st.behind, F0 = field(), q = { n: 0, on: false }, i, u, B = [[-74, -22, 15, 9], [2, -30, 12, 7], [66, -14, 17, 10], [-66, 34, 30, 17], [74, -28, 11, 6]], px = 122, rag = 0;
    // n: the picture: 1 2 3 he works far away, at another place each time; 4 what it became
    st.behind = function (g, ox, fy, hh) {
      if (gone(s)) { st.behind = b0 || null; return; } if (b0) b0(g, ox, fy, hh); if (!q.on) return; var t = (T * 6 | 0) % 3, i, j, n = q.n, y0 = fy - 46, w; g.drawImage(F0[t].get(0), 0, y0 - 300); fill(g, MT[5], 0, y0 + 120, 180, 200);
      // the light goes round: the shadow of the wall lies over another part of the plain
      for (i = 0; i < 64; i++) { if (n > 3) break; w = [0, 34 - i * 0.2, 26 - i * 0.2, 48 - i * 0.4][n] * (0.9 + 0.2 * h(i >> 2, n, 96)); for (j = 0; j < w; j += 6) if (h(i, j, 97 + t) > 0.12) { fill(g, h(i >> 1, j >> 3, 98) > 0.75 ? MT[4] : MT[2], n === 2 ? 180 - j - 6 : j, y0 + 2 + i, 6, 1); } }
      if (n < 4) { for (i = 0; i < 5; i++) if (i + n > 3) rock(g, 90 + B[i][0], y0 + 34 + B[i][1], B[i][2], B[i][3], (h(i, 2, 99) - 0.5) * 0.3, i + 30); w = [0, 1, 3, 5][n]; for (i = 0; i < w; i++) rock(g, px + (h(i, 4, 99) - 0.5) * 2, y0 + 46 - i * 12, 23 - i * 1.2, 12, 0, i + 50); if (n === 1) { rock(g, 84, y0 + 45, 22, 13, 0, 44); mini(g, 54, y0 + 52, 1, 1); } if (n === 2) { rock(g, px - 60 + q.u * 34, y0 + 52, 22, 13, 0, 44); mini(g, px - 87 + q.u * 34, y0 + 59, 1, 2); } if (n === 3) mini(g, px - 33, y0 + 53, 1, 1); return; }
      for (i = 0; i < 6; i++) rock(g, 112 + (h(i, 4, 99) - 0.5) * 3, fy - 10 - i * 19, 40 - i * 2.6, 20, 0, i + 50); blade(g, 112, fy - 112, -PI / 2, 29);      // the pillar. Your sword stands in it, and your cloak hangs from its hilt
      for (i = 0; i < 26; i++) { w = M.sin(T * 3.2 - i * 0.24) * i * 0.13; j = 3 + i * 0.36; if (i > 20) j *= 0.6; fill(g, INK, 113 + w - 1, fy - 134 + i, j + 2, 1); fill(g, WOOD[(i + (T * 6 | 0)) % 7 === 0 ? 1 : 2], 113 + w, fy - 134 + i, j, 1); }
    };
    if (P.hidden === false && o.fell) P.hidden = true; near(1, s.mid); o.dust = 1; V.hidden = true; sfx('silence', 1, 1); yield 0.25; q.on = true; q.n = 1; q.u = 0; o.rubble = 0; o.hole = 0; jump(1, s.mid); cam.zt = 1; sfx('hunt_silence', 1, 0.6); for (i = 0; i < 10; i++) { o.dust = 1 - 0.1 * i; yield 0.07; }      // all of it was white
    for (i = 0; i < 4; i++) { yield 0.36; sfx('tick', 0.9 - i * 0.05, 0.6); sfx('clank', 1.5, 0.12); } yield 0.2;
    q.n = 2; for (i = 0; i <= 24; i++) { q.u = i / 24; if (i % 6 === 0) sfx('stone', 0.6, 0.3); yield 0.06; } q.n = 3; sfx('land', 0.6, 0.3); for (i = 0; i < 4; i++) { yield 0.34; sfx('tick', 1 - i * 0.05, 0.6); } yield 0.1;
    q.n = 4; o.nopick = 0; o.noslab = 1; put(V, s.mid - 90 + 74, 0); V.flip = false; V.hidden = false; k.play(V, 'qa_dig'); st.top = 'r'; for (i = 0; i < 2; i++) { yield 0.35; sfx('clank', 1.2, 0.5); sfx('tick', 0.8, 0.8); k.spark(V.x + 20, -30, 4, PI + 0.6, 1, 120, 23, 21); yield 0.24; }
    k.play(V, 'stand'); yield 0.45; o.nopick = 1; k.play(V, 'qa_push', 0.6); k.go(V, V.x - 1, 0.3); sfx('stone', 1.3, 0.4); yield 0.9; V.flip = true; k.go(V, s.mid - 90 + 77, 0.5, k.eIO); k.play(V, 'qa_sit'); sfx('step', 0.5, 0.5); sfx('bell_far', 0.5, 0.5); yield 1.7;      // he sits down against it. It is the only shade there is
  }
  F.on(ID, { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
