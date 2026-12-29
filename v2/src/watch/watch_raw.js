// SHOW ME MY RIVAL 2.0 - "Watch him", the blows as they feel: heavy, close and ugly. The same three moves and the same rule as watch_duel.js; only how the two bodies carry them is different.
//   A STRIKE  he plants his foot, the whole back goes behind the blade, and it drives the other one down where he stands. Nobody leaps, nobody flies
//   A GUARD   is caught: the knees give, the steel is pressed into your own shoulder, the floor grinds under your feet. Then the forehead, because the hands are busy
//   A FEINT   ends inside his arms: the hilt goes in under the ribs and lifts him, and an elbow puts him on the floor
//   What makes it heavy: the wind-up is held, the fall takes three pictures, and then everything stops dead. What is hit goes down, not away. The eye goes in, not out. No sparks where it is flesh.
//   R.Watch.raw(sc, o, t) -> { yours, aside, his, clash } for W.duel when o.raw is set. t: { look, still }
(function (R) {
  'use strict';
  var W = R.Watch, G = R.Rig7, M = Math, HIS = { S: 'strike', G: 'guard', F: 'feint' }, V = G.POSE.rival, Y = G.POSE.player, YES = { contact: 1, quiet: true };
  var LOUD = 0.45;      // five sounds lie on top of each other in one blow: at full strength the limiter flattens them, and it hurts
  function sfx(n, p, v, w, sec) { try { R.Audio.sfx(n, { pitch: p || 1, vol: LOUD * (v === undefined ? 1 : v), w: w, sec: sec }); } catch (e) { /* silent */ } }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function rnd(a, b) { return a + M.random() * (b - a); }

  // ------------------------------------------------------------------ the poses. Written for him; you are the same man, smaller
  function low(p) { var r = {}, k; for (k in p) r[k] = p[k]; ['h', 'n', 'a', 'o'].forEach(function (q) { if (p[q]) r[q] = [p[q][0] * 0.84, p[q][1] * 0.68]; }); ['f', 'g'].forEach(function (q) { r[q] = [p[q][0] * 0.88, p[q][1]]; }); return r; }
  function clip(name, dur, o, l) { var q = {}, i; for (i in YES) q[i] = YES[i]; for (i in o) q[i] = o[i]; G.clip(name, dur, q); V[name] = l; Y[name] = l.map(low); }
  // he who strikes: the back reared up and held, then all of him comes down with it and stays there
  clip('raw_strike', [110, 200, 160], { snap: [0.72, 0, 0], fast: 0.04 }, [
    { h: [-5, 14.2], n: [-10, 25.4], b: 2.8, f: [9, 2.4], g: [-9, 0], a: [-9, 38], s: 206, o: [-6.6, 36.6], r: 15 },
    { h: [6, 9.6], n: [12.6, 17.4], b: -2.6, f: [14, 0], g: [-12.6, 0.6], a: [15, 16.4], s: -14, o: [12.6, 17], of: 1, r: -22 },
    { h: [6, 8.8], n: [12.8, 15.8], b: -2.8, f: [14, 0], g: [-12.6, 0.6], a: [14.4, 12.6], s: -22, o: [12, 13.6], of: 1, r: -28 }]);
  // he catches it: steel up in both hands, then driven down into his own shoulder, and held there
  clip('raw_catch', [60, 90, 240], { snap: [0.3, 0, 0], fast: 0.03 }, [
    { h: [0, 13], n: [2, 23.6], b: -0.6, f: [8, 0], g: [-10, 0], a: [12, 24], s: 112, o: [10.6, 32], of: 1, r: -4 },
    { h: [-3.4, 8.6], n: [-3, 17.6], b: 0.8, f: [10.4, 0], g: [-13, 0], a: [6.6, 18.6], s: 118, o: [2, 26], of: 1, r: -16 },
    { h: [-2.4, 7.8], n: [-0.6, 16.6], b: -0.8, f: [10.4, 0], g: [-13, 0], a: [7.4, 17.6], s: 114, o: [3, 25.4], of: 1, r: -20 }]);
  // his blow as it lies on that steel, and leans on it
  clip('raw_press', [100, 90, 240], { snap: [0.7, 0, 0], fast: 0.04 }, [
    { h: [-4, 14.4], n: [-8, 25.8], b: 2.4, f: [9, 1.6], g: [-9, 0], a: [-7, 38], s: 196, o: [-5, 36.6], r: 12 },
    { h: [4, 12], n: [9.4, 21.6], b: -1.4, f: [13, 0], g: [-12, 0.6], a: [13, 23.6], s: -4, o: [10.6, 24], of: 1, r: -18 },
    { h: [5, 11], n: [11, 20], b: -1.8, f: [13, 0], g: [-12, 0.6], a: [13.4, 20.6], s: -8, o: [11, 21], of: 1, r: -22 }]);
  // the boot, low, into somebody who is already down
  clip('raw_boot', [110, 130, 170], { snap: [0.62, 0, 0], fast: 0.035 }, [
    { h: [-2, 14.6], n: [-3, 25], b: -1.4, f: [6, 12.6], g: [-3, 0], a: [-11, 16], s: 212, o: [7, 22], of: 1, r: -14 },
    { h: [5, 12.4], n: [0, 22], b: -1.4, f: [19, 6.4], g: [-3, 0], a: [-13, 15], s: 206, o: [-4, 19], of: 1, r: -20 },
    { h: [4, 11.4], n: [2, 20.6], b: -1.8, f: [16, 0.6], g: [-4, 0], a: [-10, 12], s: 212, o: [6, 15], of: 1, r: -26 }]);
  // what it does to him: over backwards, on to his seat and one hand, and he stays there
  clip('raw_off', [70, 90, 700], { contact: 0, fast: 0.015 }, [
    { h: [-6, 7.4], n: [-6, 16], b: -2.6, f: [8, 1], g: [-4, 0], a: [6, 15], s: -20, o: [7, 13], oe: 1, fg: 1, r: -10, q: [-1, 0] },
    { h: [-9, 4], n: [-15, 11.4], b: -1.4, f: [7, 2], g: [3, 0], a: [-2, 9], s: -14, o: [-17, 3], oe: 1, fg: 1, r: 14 },
    { h: [-9, 3.6], n: [-13.6, 12.6], b: -2, f: [7, 0], g: [2, 0], a: [0, 6], s: -22, o: [-17, 1.4], oe: 1, fg: 1, r: -16 }]);
  // the forehead: drawn back, and through
  clip('raw_head', [80, 150, 160], { snap: [0.62, 0, 0], fast: 0.035 }, [
    { h: [-5, 11.4], n: [-9, 21.4], b: 2.4, f: [9, 0], g: [-10, 0], a: [5, 17], s: 104, o: [7, 24], of: 1, r: 26 },
    { h: [7, 12.6], n: [14.4, 21], b: -2.2, f: [13, 0], g: [-13, 0.8], a: [7, 13.6], s: 100, o: [15, 18], of: 1, r: -40, q: [2.4, -0.4] },
    { h: [6.4, 12], n: [13.4, 20.4], b: -2.2, f: [13, 0], g: [-13, 0.8], a: [7, 13], s: 98, o: [14, 17.6], of: 1, r: -36, q: [1.6, -0.4] }]);
  // the hilt from below: coiled, in, and lifted
  clip('raw_gut', [90, 130, 170], { snap: [0.62, 0, 0], fast: 0.04 }, [
    { h: [-3, 8.6], n: [0, 16.6], b: -1.6, f: [9, 0], g: [-9, 0], a: [-12, 7], s: 206, o: [11, 21], of: 1, fg: 1, y: 36, t: -26, r: -10 },
    { h: [6, 10], n: [9, 19.4], b: 0.8, f: [13, 0], g: [-11, 0.8], a: [18, 13.4], s: 200, o: [13, 24], of: 1, y: -50, t: 40, r: -16 },
    { h: [6.6, 12.4], n: [9, 22], b: 1.2, f: [13, 0], g: [-10, 0.8], a: [17.6, 16.4], s: 204, o: [12, 25], of: 1, y: -50, t: 40, r: -14 }]);
  // the elbow on the back of him who is bent over it
  clip('raw_elbow', [100, 220], { snap: [0.6, 0], fast: 0.035 }, [
    { h: [3, 14.6], n: [0, 26], b: 2.2, f: [11, 0], g: [-9, 0], a: [-4, 38], s: 128, o: [10, 24], of: 1, r: 8 },
    { h: [6, 8.4], n: [12, 16], b: -2.6, f: [13, 0], g: [-11, 0.6], a: [8, 15], s: 160, o: [6, 10], of: 1, r: -30 }]);
  // struck from above: his neck goes into his shoulders, the knees are gone, and he hangs over his own hands
  clip('raw_down', [60, 90, 190, 700], { contact: 0, fast: 0.012 }, [
    { h: [-1, 9], n: [3.4, 15.4], b: -3, f: [8, 0], g: [-9.4, 0], a: [9, 6], s: -40, o: [4, 6], oe: 1, r: -42, q: [0.6, -1.6] },
    { h: [-2.4, 7], n: [5, 12.4], b: -3.2, f: [8, 0], g: [-10.4, 0], a: [11, 3], s: -12, l: 18, o: [8, 1.6], of: 1, fg: 1, r: -46, q: [0.6, -1.6] },
    { h: [-3, 7.4], n: [4.4, 14], b: -2.8, f: [8, 0], g: [-10.6, 0], a: [11, 3.4], s: -10, l: 18, o: [8, 1.4], of: 1, fg: 1, r: -34 },
    { h: [-3, 7.2], n: [4.8, 13.4], b: -3, f: [8, 0], g: [-10.6, 0], a: [11, 3.2], s: -10, l: 18, o: [8, 1.4], of: 1, fg: 1, r: -40 }]);
  // struck in the face: the head first, the rest of him later, and the legs look for the floor
  clip('raw_face', [70, 120, 160, 180, 500], { contact: 0, fast: 0.012 }, [
    { h: [1.6, 14], n: [-5, 24.4], b: 3, f: [7, 0], g: [-6, 0], a: [6, 25], s: 40, e: 1, o: [6, 27], oe: 1, fg: 1, r: 46, q: [-2.4, -0.2] },
    { h: [0, 12.6], n: [-9, 21.4], b: 3.2, f: [9, 1.6], g: [-9, 0], a: [2, 14], s: -20, o: [3, 30], oe: 1, fg: 1, r: 38, q: [-1.6, 0] },
    { h: [-3, 11], n: [-5, 20.4], b: 1, f: [6, 0], g: [-12, 0], a: [0, 9], s: -48, o: [4, 25], of: 1, fg: 1, r: 6 },
    { h: [-3, 9.4], n: [2, 17.6], b: -2, f: [8, 0], g: [-10, 0], a: [6, 7], s: -58, o: [7, 20], of: 1, fg: 1, r: -26 },
    { h: [-3, 9.2], n: [2.4, 17], b: -2.2, f: [8, 0], g: [-10, 0], a: [6, 6.6], s: -58, o: [7, 19.4], of: 1, fg: 1, r: -30 }]);
  // struck under the ribs: he folds round it, his heels leave the floor
  clip('raw_fold', [70, 400], { contact: 0, fast: 0.012 }, [
    { h: [-6, 14.6], n: [3.6, 20], b: -3.4, f: [3, 0.8], g: [-6, 0.8], a: [14, 14], s: -30, o: [13, 11], of: 1, fg: 1, r: -34, q: [1, -0.6] },
    { h: [-6, 15.4], n: [4, 20.4], b: -3.6, f: [3, 1.8], g: [-6, 2], a: [13, 12], s: -46, o: [12, 9.6], of: 1, fg: 1, r: -42, q: [1, -0.6] }]);
  // pushed to the floor from there: on his face and his arms
  clip('raw_floor', [60, 120, 600], { contact: 0, fast: 0.03 }, [
    { h: [-5, 8], n: [5, 8.6], b: -2.2, f: [-1, 0], g: [-12, 0.6], a: [13, 3], s: 0, l: 18, o: [9, 1.6], of: 1, fg: 1, r: -46 },
    { h: [-6, 5.6], n: [5.6, 6], b: -1.4, f: [-3, 0], g: [-14, 0.6], a: [14, 2], s: 0, l: 18, o: [10, 1.4], of: 1, fg: 1, r: -30 },
    { h: [-6, 6.4], n: [5, 8.4], b: -2, f: [-3, 0], g: [-14, 0.6], a: [13.4, 2], s: 0, l: 18, o: [9, 1.4], of: 1, fg: 1, r: -36 }]);

  W.raw = function (sc, o, t) {
    var n = { S: 0, G: 0, F: 0 }, S = sc.stage, st = S.st, k = S.kit, P = S.P, V = S.V, look = t.look;
    function shut(a) { a.trail = 0; a.drift = 0; }
    // the striker is carried on to what he hits, if he falls short of it by a step
    function on(a) { st.reach = { far: 24, was: [P.hurt > 0, V.hurt > 0] }; st.top = a === P ? 'p' : 'r'; }
    function off() { st.reach = null; }
    // flesh. y: how high it lands, v: 0..1 how hard, down: which way it goes
    function thump(A, L, y, v, down, dmg) {
      var d = L.x > A.x ? 1 : -1, i; on(A); L.white = 26; L.hurt = 0.16; k.hold(0.07 + 0.07 * v); k.kick(d * (3 + 3 * v) * (down ? 0.4 : 1), down ? 5 + 4 * v : 1.5); k.shake(2.5 + 4 * v); k.punch(0.12 + 0.14 * v);
      if (dmg) k.blood(L.x - d * 2, -y, 4 + dmg * 2, down ? (d > 0 ? 0.5 : M.PI - 0.5) : d > 0 ? -0.45 : M.PI + 0.45); buzz(L === P ? [45] : [18]);
      if (down) for (i = -1; i < 2; i += 2) { k.puff(L.x + i * 10, i * rnd(60, 95), false); k.burst('dust', L.x + i * 7, -1, 3, -M.PI / 2 + i * 0.8, 1, 0.9); }
    }
    // two throats: his is lower. push: what it costs to hit like that. out: what is left of a breath when it is knocked out of you
    function push(A, v) { sfx('h_rage', (A === P ? 1.18 : 0.86) * rnd(0.95, 1.06), 0.55 * v, 0.4, 0.2); }
    function out(L, v) { sfx('h_rage', (L === P ? 1.05 : 0.74) * rnd(0.95, 1.05), 0.75 * v, 0.3); sfx('h_breath', L === P ? 1.05 : 0.8, 0.8 * v); }
    // steel that is caught: hardly a ring, all weight
    function caught(A, L, v) { var x = (P.x + V.x) / 2; k.spark(x, -32, 5 + 5 * v | 0, L.x > A.x ? 0.4 : M.PI - 0.4, 1.6, 190, 23, 22); k.hold(0.05 + 0.03 * v); k.shake(2 + 2.5 * v); k.kick(0, 3 + 3 * v); k.puff(L.x - 12, -60, false); k.puff(L.x + 9, 50, false); sfx('h_guard', 0.8, 0.9); sfx('h_clash', 0.62, 0.55, 0.5); sfx('h_dull', 0.8, 1, 0.9); sfx('h_land', 0.75, 0.8); buzz([12]); }
    function grind(a, x, s) { a.skid = s; k.go(a, x, s, k.eOut); sfx('h_drag', 1.2, 0.35, undefined); }

    // ---- the three ways to win, each with two ends that take turns, the same for both. A wins, L loses, r: the result. deep: he goes all the way down
    function* strike(A, L, r, lead, deep, near) {
      var d = L.x > A.x ? 1 : -1; k.cut(A, 'raw_strike', lead); k.go(A, L.x - d * (near + 10), lead * 0.9, k.eIn); push(A, 1); sfx('h_air', 0.7, 0.7, 0.9); if (lead > 0.09) { yield lead - 0.03; sfx('h_step', 0.8, 1); yield 0.03; } else yield lead;
      k.halt(A); k.halt(L); shut(A); k.play(L, 'raw_down'); thump(A, L, 30, deep ? 1 : 0.7, true, r.dmg); o.health(r); sfx('h_cut', 0.72, 0.8, 0.8); sfx('h_slam', 0.85, 1, 0.8); sfx('h_crack', 0.8, 0.7, 0.6); out(L, 0.8); look(1.6, (A.x + L.x) / 2 + d * 6);
      k.go(L, L.x + d * 5, 0.12, k.eOut); yield 0.26;
      if (n.S++ % 2) { yield* elbow(A, L, deep, d); return; }
      // the blade is dragged out of him, and the boot sends him off it
      k.cut(A, 'raw_boot', 0.13); k.go(A, L.x - d * near, 0.13, k.eIn); yield 0.13; k.halt(A); thump(A, L, 18, 0.6, false, 0); sfx('h_fist', 0.75, 1, 0.8); sfx('h_land', 0.7, 0.8); yield* away(A, L, deep, d);
    }
    function* guard(A, L, r, lead, deep, near) {
      var d = L.x > A.x ? 1 : -1; k.cut(L, 'raw_press', lead); k.go(L, A.x + d * (near + 8), lead, k.eIn); k.cut(A, 'raw_catch', lead); push(L, 0.8); yield lead;
      k.halt(L); caught(L, A, 0.8); out(A, 0.45); o.health(r); look(1.6, (A.x + L.x) / 2); grind(A, A.x - d * 5, 0.12); k.go(L, L.x - d * 4, 0.12, k.eOut); yield 0.13;
      if (n.G++ % 2) { k.cut(A, 'pommel', 0.11); k.go(A, L.x - d * (near + 2), 0.11, k.eIn); yield 0.11; } else { k.cut(A, 'raw_head', 0.1); k.go(A, L.x - d * (near - 6), 0.1, k.eIn); yield 0.1; }      // the forehead, or the knob of the hilt
      k.halt(A); shut(A); k.play(L, 'raw_face'); thump(A, L, 42, deep ? 0.9 : 0.6, false, r.dmg); sfx('h_fist', 0.78, 1, 1); sfx('h_crack', 0.9, 0.9, 0.7); sfx('h_dull', 0.6, 0.8); out(L, 0.7);
      k.go(L, L.x + d * (deep ? 26 : 20), 0.5, k.eOut); yield 0.18; L.skid = 0.2; sfx('h_step', 0.7, 1); if (deep) { yield 0.16; k.play(L, 'raw_down', 0.5, 1, 3); k.puff(L.x, -30, true); k.shake(2); sfx('h_land', 0.7, 1); yield 0.2; } else yield 0.24;
    }
    function* feint(A, L, r, lead, deep, near) {
      var d = L.x > A.x ? 1 : -1; k.cut(L, 'guard', lead); k.cut(A, 'raw_gut', lead + 0.03); k.go(A, L.x - d * near, lead + 0.03, k.eIn); yield lead + 0.03;
      k.halt(A); shut(A); k.play(L, 'raw_fold'); thump(A, L, 22, deep ? 0.9 : 0.6, false, r.dmg); o.health(r); sfx('h_fist', 0.62, 1, 1); sfx('h_dull', 0.7, 1, 1); out(L, 1); look(1.65, (A.x + L.x) / 2);
      k.lift(L, -5, 0.07, k.eOut); k.go(L, L.x + d * 4, 0.1, k.eOut); yield 0.24;
      if (n.F++ % 2) {      // or he is met by a forehead on his way down
        k.lift(L, 0, 0.1, k.eIn); L.land = ''; k.cut(A, 'raw_head', 0.13); yield 0.13; k.play(L, 'raw_face'); thump(A, L, 36, deep ? 0.9 : 0.6, false, 0); sfx('h_fist', 0.8, 1, 0.9); sfx('h_crack', 0.85, 0.8, 0.6); k.go(L, L.x + d * 22, 0.45, k.eOut); L.skid = 0.4; yield 0.2; sfx('h_step', 0.7, 1); yield 0.22; return;
      }
      yield* elbow(A, L, deep, d);
    }
    function* elbow(A, L, deep, d) {
      k.cut(A, 'raw_elbow', 0.12); k.lift(L, 0, 0.12, k.eIn); L.land = ''; yield 0.12; k.play(L, 'raw_floor'); thump(A, L, 20, deep ? 0.9 : 0.6, true, 0); sfx('h_slam', 0.8, 1, 0.9); sfx('h_fist', 0.7, 0.8, 0.8); k.go(L, L.x + d * 10, 0.3, k.eOut); L.y = 0; yield 0.38;
    }
    function* away(A, L, deep, d) {
      k.play(L, 'raw_off'); L.skid = 0.4; k.go(L, L.x + d * (deep ? 32 : 24), 0.36, k.eOut); yield 0.1; k.shake(2.5); k.puff(L.x - 10, -50, false); k.puff(L.x + 10, 50, false); sfx('h_land', 0.65, 1); if (deep) sfx('h_slam', 0.9, 0.7, 0.6); yield deep ? 0.4 : 0.3;
    }
    var WIN = { S: strike, G: guard, F: feint };

    function* yours(r) { var deep = r.deep || r.when === 'hips'; still(); if (r.k !== 'G') k.cut(V, HIS[r.real], 0.24); try { yield* WIN[r.k](P, V, r, 0.13, deep, 34); } finally { off(); P.trail = 0; } k.play(P, 'idle', 0); }
    function* his(r) {
      var lead = r.k ? r.when === 'blow' ? M.max(0.05, M.min(0.12, r.b.hit - r.t)) : 0.15 : 0.05, heavy = r.dmg > 2; if (r.k) k.cut(P, HIS[r.k], 0.24);
      try { yield* WIN[r.real](V, P, r, lead, heavy, 38); } finally { off(); V.trail = 0; }
    }
    // turned aside at the last moment: it costs you your ground and your breath
    function* aside(r) {
      var lead = M.max(0.05, M.min(0.12, r.b.hit - r.t)), x; k.cut(P, 'raw_catch', lead); k.cut(V, 'raw_press', lead); k.go(V, P.x + 44, lead, k.eIn); yield lead; k.halt(V); st.top = 'p'; caught(V, P, r.graze ? 1 : 0.7); x = P.x; grind(P, x - (r.graze ? 20 : 14), 0.3); k.go(V, V.x - 8, 0.2, k.eOut); look(1.7, (P.x + V.x) / 2);
      o.health(r); if (r.graze) { P.hurt = 0.14; k.blood(P.x, -26, 5, M.PI + 0.35); sfx('h_cut', 0.9, 0.8, 0.4); } out(P, 0.5); yield 0.36;
    }
    // the blow that ends it, held until its shape has been read. Then the room goes on with its own great picture
    function* last(r) {
      var A = r.won === 'p' ? P : V, L = A === P ? V : P, w = r.won === 'p' ? r.k || 'S' : r.real, d = L.x > A.x ? 1 : -1, l = { S: ['raw_strike', 'raw_down'], G: ['raw_head', 'raw_face'], F: ['raw_gut', 'raw_fold'] }[w]; still(); push(A, 1);
      k.cut(A, l[0], 0.14); k.go(A, L.x - d * (w === 'S' ? 46 : 36), 0.13, k.eIn); yield 0.14; k.halt(A); k.halt(L); k.play(L, l[1]); o.said(r); thump(A, L, w === 'F' ? 22 : 34, 1, w === 'S', 4); sfx('h_fist', 0.65, 1, 1); sfx('h_slam', 0.75, 1, 1); sfx('h_crack', 0.8, 0.9, 0.8); out(L, 1); yield 0.42; off();
    }
    function still() { t.still(); }
    return { last: last, yours: yours, his: his, aside: aside };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
