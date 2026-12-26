// SHOW ME MY RIVAL 2.0 - the Rope Bridge: what you win there, the blows that meet, the three that end it by health, and the three in which HE lands and falls. Tools as in _fort.js, the place in bridge_place.js.
// Every blow has the bridge in it: a wave, a board, a rope, a hole, the underside. It breaks exactly the planks that the rule takes (S.brk, from before()).
//   who 'fall'  his own blow breaks the last plank: the fight is yours. before() lets the stage pick these three then and only then (the stage itself has no word for it)
// Shared with bridge_deeds.js: R.Bridge = W: poses, pole, rope, how a body hangs, and gone(): the bridge is no more, his pole is caught between the cliffs and he hangs from it.
(function (R) {
  'use strict';
  if (!R.Fort || !R.BridgeRoom || !R.Rig7) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, B = R.BridgeRoom, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, PR = R.Pal.R7, INK = PR.night[0], ID = 'bridge', sfx = H.sfx, near = H.near, VS = [1.45, 1.66], PS = [1.32, 1.42];
  var W = R.Bridge = { PY: 108 };                                       // PY: how deep under the floor his pole is caught

  // ================================================================ poses. Units and letters as in poses7.js
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function small(p) { var r = mix(p, {}), k, q = 'hnfgao'; for (k = 0; k < 6; k++) if (p[q[k]]) r[q[k]] = [p[q[k]][0] * 0.74, p[q[k]][1] * 0.67]; return r; }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || (his ? his.map(small) : P7.stand.slice(0, 1)); }
  W.mix = mix; W.clip = clip;
  // by the far hand, the other free for the blade. The legs look for something to stand on
  clip('by_hang', [240, 240, 240, 240], { loop: true, fast: 0.05, rise: 1 }, V7.br_hang || V7.stand, [
    { h: [-3, 8.8], n: [-0.6, 18.4], b: 0.8, f: [3, 2], g: [-6, 0], a: [-8, 9], s: 230, o: [2.4, 33], oe: 1, r: 22 }, { h: [-3.4, 8.8], n: [-0.8, 18.4], b: 1, f: [0, 0], g: [-3, 3], a: [-9, 10], s: 236, o: [2.4, 33], oe: 1, r: 18 },
    { h: [-3.8, 8.8], n: [-1, 18.4], b: 0.8, f: [-5, 0.6], g: [1, 2], a: [-9, 9], s: 230, o: [2.4, 33], oe: 1, r: 14 }, { h: [-3.2, 8.8], n: [-0.8, 18.4], b: 0.6, f: [0, 2.4], g: [-5, 0], a: [-8, 9], s: 226, o: [2.4, 33], oe: 1, r: 20 }]);
  clip('by_hold', [600, 600], { loop: true, fast: 0.06, rise: 1 }, V7.br_hang2 || V7.stand);
  // from there the blade goes up, through whatever is above
  clip('by_poke', [110, 90, 160], { contact: 1, snap: [0.5, 0, 0], fast: 0.04, rise: 1 }, null, [
    { h: [-3, 8.8], n: [-0.6, 18.4], b: 0.8, f: [3, 3], g: [-6, 0], a: [6, 11], s: 80, o: [-3, 33], oe: 1, r: 20 }, { h: [-1, 9.6], n: [0.6, 19.2], b: 0.4, f: [-3, 0], g: [2, 4], a: [8, 31], s: 88, o: [-3, 33], oe: 1, r: 30 }, { h: [-1.6, 9.4], n: [0.2, 19], b: 0.6, f: [-4, 1], g: [1, 2], a: [8, 27], s: 86, o: [-3, 33], oe: 1, r: 26 }]);
  // you on one knee under a flat blade, he upright on his pole above it
  clip('by_perch', [90, 90], { loop: true, fast: 0.03 }, [{ h: [-3, 14], n: [0, 25], b: -0.8, f: [6, 5], g: [4, 0], a: [7, 22], s: -90, l: 44, o: [7, 30], of: 1, r: -34 }, { h: [-3, 13.4], n: [0.4, 24.2], b: -0.9, f: [6, 5], g: [4, 0], a: [7, 22], s: -90, l: 44, o: [7, 30], of: 1, r: -38 }]);
  clip('by_under', [90, 90], { loop: true, fast: 0.03 }, null, [{ h: [-1, 6], n: [0, 14.8], b: -0.4, f: [7, 0], g: [-7, 0], a: [0, 23.6], s: 0, e: 1, o: [12, 22.6], of: 1, r: 16 }, { h: [-1, 5.4], n: [0, 14], b: -0.6, f: [7, 0], g: [-7, 0], a: [0, 22.8], s: 0, e: 1, o: [12, 21.8], of: 1, r: 20 }]);
  // both feet together and forward: a kick on a rope
  clip('by_swing', [120, 260], { fast: 0.06, rise: 1 }, [{ h: [-4, 13], n: [-3, 23.4], b: -1.2, f: [-13, 5], g: [-15, 1], a: [-3, 38], l: 0, o: [2, 41], oe: 1, fg: 1, r: 4 }, { h: [0, 12.4], n: [-8, 21], b: 1.4, f: [21, 17], g: [21, 11], a: [-3, 38], l: 0, o: [2, 41], oe: 1, fg: 1, r: 14 }],
    [{ h: [-3, 9.4], n: [-2, 18.6], b: -1.4, f: [3, 7], g: [0, 5.4], a: [-3, 31], l: 0, in: 2, s: 205, o: [2, 33], oe: 1, r: 4 }, { h: [0, 11], n: [-3, 18.6], b: 1.2, f: [13, 11], g: [11, 9], a: [-3, 31], l: 0, in: 2, s: 205, o: [2, 33], oe: 1, r: 14 }]);
  // he goes along his own pole, hand before hand
  clip('by_hands', [150, 130, 150, 130], { loop: true, fast: 0.07, rise: 1 }, [
    { h: [-3, 12.6], n: [0, 23], b: 0.8, f: [5, 2], g: [-6, 0], a: [9, 36], l: 0, e: 1, o: [-3, 36], oe: 1, r: 8 }, { h: [0, 13], n: [2, 23.4], b: 0.2, f: [0, 1], g: [-2, 2], a: [7, 36], l: 0, e: 1, o: [5, 31], oe: 1, r: 4 },
    { h: [-3, 12.6], n: [0, 23], b: 0.8, f: [-5, 0], g: [4, 2], a: [-3, 36], l: 0, e: 1, o: [9, 36], oe: 1, r: 8 }, { h: [0, 13], n: [2, 23.4], b: 0.2, f: [-1, 2], g: [1, 1], a: [5, 31], l: 0, e: 1, o: [7, 36], oe: 1, r: 4 }]);
  // over the edge on his chest, and up on one knee, and down on both
  clip('by_over', [220, 240, 260], { fast: 0.1, rise: 1 }, [{ h: [-6, 6], n: [2, 14.6], b: -1, f: [-13, -6], g: [-10, -9], a: [13, 13], l: 0, o: [15, 14], of: 1, fg: 1, r: 10 }, { h: [-8, 6], n: [4, 11], b: -1.6, f: [-18, -2], g: [-8, 1], a: [13, 2], l: 0, o: [15, 2], of: 1, fg: 1, r: -8 }, { h: [-7, 6], n: [1, 14], b: -2, f: [-14, 0], g: [-2, 0], a: [8, 2], l: 0, o: [10, 1.5], of: 1, fg: 1, r: -30 }]);
  clip('by_knees', [1100, 900, 1100, 900], { loop: true, fast: 0.2 }, [
    { h: [-6, 6.2], n: [0, 15.6], b: -1.6, f: [-12, 0], g: [-14, 0], a: [6.6, 1.5], l: 0, o: [2, 7.4], of: 1, r: 10 }, { h: [-6, 6], n: [0.8, 14.2], b: -2.4, f: [-12, 0], g: [-14, 0], a: [6.6, 1.5], l: 0, o: [2.4, 6.6], of: 1, r: -12 },
    { h: [-6, 6.2], n: [0, 15.8], b: -1.4, f: [-12, 0], g: [-14, 0], a: [6.6, 1.5], l: 0, o: [2, 7.4], of: 1, r: 18 }, { h: [-6, 6], n: [0.8, 14.4], b: -2.3, f: [-12, 0], g: [-14, 0], a: [6.6, 1.5], l: 0, o: [2.4, 6.6], of: 1, r: 2 }]);
  // he knows. Straight, and looks down; and at you
  clip('by_know', [420, 420], { fast: 0.14 }, [{ h: [0, 16], n: [1.6, 26.8], f: [4, 0], g: [-4, 0], a: [8, 13], s: -8, o: [-7, 14], fg: 1, r: -46 }, { h: [0, 16.2], n: [0, 27.8], f: [4, 0], g: [-4, 0], a: [8, 13], s: -8, o: [-7, 14], fg: 1, r: 4 }]);
  // arms round like the sails of a mill
  clip('by_mill', [90, 90, 90, 90], { loop: true, fast: 0.05 }, [
    { h: [1, 15], n: [-4, 26], b: 1.8, f: [6, 3], g: [-3, 0], a: [6, 35], s: 20, e: 1, o: [-12, 34], oe: 1, fg: 1, r: 16 }, { h: [0, 15], n: [-2, 26.4], b: 0.6, f: [8, 7], g: [-2, 0], a: [13, 24], s: 8, o: [-14, 22], fg: 1, r: -8 },
    { h: [-1, 14.6], n: [2, 25], b: -1.8, f: [4, 0], g: [-6, 4], a: [9, 12], s: -14, o: [-11, 12], fg: 1, r: -26 }, { h: [0, 15], n: [-1, 26], f: [7, 4], g: [-3, 0], a: [13, 31], s: 14, e: 1, o: [-13, 31], oe: 1, fg: 1, r: 4 }]);
  // both arms up through a hole: he is stuck in the bridge to the chest
  clip('by_stuck', [300, 300], { loop: true, fast: 0.04 }, [{ h: [-2, 12], n: [1, 23], b: -0.6, f: [3, 2], g: [-5, 0], a: [13, 17], s: 2, o: [-11, 18], oe: 1, fg: 1, r: 14 }, { h: [-1, 12], n: [-1, 23], b: 0.6, f: [-3, 0], g: [3, 3], a: [13, 17], s: 2, o: [-11, 18], oe: 1, fg: 1, r: -18 }]);
  // over the hole with the neck
  clip('by_peer', [170, 800], { fast: 0.1 }, [{ h: [-1, 14.6], n: [4, 24.4], b: -1, f: [6, 0], g: [-7, 0], a: [-7, 15], s: 196, o: [5, 15], of: 1, r: -26 }, { h: [-4, 11.4], n: [8, 17], b: -2, f: [6, 0], g: [-9, 0], a: [-6, 14], s: 194, o: [11, 5], of: 1, fg: 1, r: -52 }]);
  // he throws himself on the rope and has it with both hands
  clip('by_save', [110, 700], { fast: 0.05 }, [{ h: [0, 12], n: [8, 19], b: -1, f: [6, 0], g: [-13, 2], a: [15, 24], l: 0, o: [18, 20], of: 1, r: 6 }, { h: [-1, 11], n: [6, 19], b: -1.4, f: [7, 0], g: [-10, 0], a: [11, 21.6], l: 0, o: [15, 21.6], of: 1, r: 12 }]);
  // a board stood up before you: the foot goes down, both hands have it, and you wrench
  clip('by_board', [120, 130, 200], { contact: 1, snap: [0.4, 0, 0], fast: 0.05 }, null, [{ h: [-2, 10.4], n: [-1, 19.4], b: 0.6, f: [6, 9], g: [-4, 0], a: [6, 13], l: 0, in: 2, s: 205, o: [8, 14], of: 1, r: -8 }, { h: [-4, 8.4], n: [1, 17], b: -0.8, f: [7, 0], g: [-9, 0], a: [9, 9], l: 0, in: 2, s: 205, o: [9.4, 19], of: 1, r: -4 }, { h: [3, 8.6], n: [8, 16.6], b: -1.2, f: [10, 0], g: [-9, 0], a: [16, 11], l: 0, in: 2, s: 205, o: [16, 17], of: 1, r: -16 }]);
  // blade on blade while the whole bridge swings: over to one side, and to the other
  function leaning(p, sk, d) { return [0, 24, 0, -24].map(function (q, i) { return G.turned(mix(p[i & 1 ? 1 % p.length : 0], { r: 4 }), q * d, sk, 0, 0); }); }
  clip('by_leanf', [240, 240, 240, 240], { loop: true, fast: 0.12 }, leaning(V7.lock, VS, 1), leaning(P7.lock, PS, 1));
  clip('by_leanb', [240, 240, 240, 240], { loop: true, fast: 0.12 }, leaning(V7.lock, VS, -1), leaning(P7.lock, PS, -1));
  // your back to him, on your way home
  clip('by_home', [100, 1000], { loop: false, fast: 0.12 }, null, [mix(P7.stand[0], { a: [-3, 9.4], l: 0, in: 2, s: 205, r: -4 }), mix(P7.stand[0], { a: [-3, 9.4], l: 0, in: 2, s: 205, r: 4 })]);
  // you, with a rope round you that somebody hangs on
  clip('by_anchor', [500, 500], { loop: true, fast: 0.12 }, null, [{ h: [-6, 7.6], n: [-9, 16.2], b: 0.8, f: [6, 0], g: [-3, 0], a: [4, 10.6], l: 0, in: 2, s: 205, o: [8, 11.6], of: 1, r: 6 }, { h: [-6.6, 7.2], n: [-10, 15.6], b: 0.9, f: [6, 0], g: [-3, 0], a: [4, 10.2], l: 0, in: 2, s: 205, o: [8, 11.2], of: 1, r: 2 }]);
  clip('by_open', [160, 900], { fast: 0.1 }, null, [{ h: [-3, 9.4], n: [-3, 18.4], b: 0.6, f: [5, 0], g: [-4, 0], a: [6, 12], l: 0, in: 2, s: 205, o: [9, 12.6], of: 1, r: 0 }, { h: [0, 11], n: [0.6, 20], b: 0, f: [4, 0], g: [-4, 0], a: [10, 15], l: 0, in: 2, s: 205, o: [11, 17], of: 1, fg: 1, r: -6 }]);

  // ================================================================ drawing
  function fill(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(h * 2) / 2)); }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; for (i = 0; i <= n; i++) fill(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w); }
  // his pole as a thing of its own: ink, a worn light along the top, a wrapping in the middle. x, y its middle, a its slope, L its length, sag: it bends under him
  function pole(g, x, y, a, L, sag) { B.pole(g, x, y, a * 180 / PI, L, -(sag || 0), 1); }
  function line(g, l, w) { for (var i = 2; i < l.length; i += 2) seg(g, INK, l[i - 2], l[i - 1], l[i], l[i + 1], w || 1.5); }
  W.fill = fill; W.seg = seg; W.pole = pole; W.line = line; W.INK = INK;

  // ================================================================ words of this room
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function pt(a, i) { var s = G.stateOf(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; }      // 11 the sword hand, 16 the other
  function key(S, a) { return a === S.V ? 'r' : 'p'; }
  function home(S, a) { return S.mid + (a === S.P ? -33 : 33); }
  // from now on a body is where its numbers say, not on the ropes; and back
  function off(S, a) { var q = key(S, a); if (S.o.grip[q]) return; S.kit.halt(a); a.y += B.ride(a); S.o.grip[q] = true; }
  function on(S, a) { var q = key(S, a), y; if (!S.o.grip[q]) return; S.kit.halt(a); delete S.hung[q]; y = B.Y(a.x); a.y = M.min(0, (a.y - y) / (1 + y / 46)); S.o.grip[q] = false; }
  // he hangs from (x, y): h is asked for every picture
  function hang(S, a, h) { off(S, a); S.hung[key(S, a)] = { a: a, h: h }; a.airborne = false; }
  function hold(S) { var q, u, a, p; for (q in S.hung) { u = S.hung[q]; if (!u) continue; a = u.a; p = G.stateOf(a).P; S.kit.halt(a); a.x = a.px = u.h.x - (a.flip ? -1 : 1) * p[16]; a.y = u.h.y + p[17]; } }
  function plank(S, x) { var o = S.o, i, b = -1, d = 1e9, v; for (i = 0; i < 12; i++) if (o.planks[i]) { v = M.abs(B.X(i) - x) + (i === 3 || i === 8 ? 200 : 0); if (v < d) { d = v; b = i; } } return b; }      // the nearest plank to x; the two that you stand on go last
  function crack(S, i, v) { var x = B.X(i), k = S.kit; if (i < 0) return; B.drop(S, i); k.shake(1.6 + (v || 0)); S.st.fx.burst('shard', x, B.Y(x), 7, { dir: -PI / 2, spread: 2.4, speed: 1.1, colors: [4, 5, 6, 7] }); }
  function crackAll(S, x, n, gap) { return S.fx ? R.Engine.co(function* () { for (var j = 0; j < n; j++) { crack(S, plank(S, x), 1); yield gap || 0.06; } }) : null; }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  W.tw = tw; W.pt = pt; W.off = off; W.on = on; W.hang = hang; W.hold = hold; W.plank = plank; W.crack = crack; W.buzz = buzz;

  // The way out of being hit: each his own, all of them on ropes
  function* back(S, L, how) {
    var k = S.kit, e = L === S.V ? 1 : -1, x = home(S, L), n; L.flip = e > 0; L.trail = 0;
    if (how === 'haul') {                       // up out of the hole by the arms
      sfx('string', 0.6, 0.5); if (L.y > 0) { k.lift(L, 6, 0.16, k.eOut); yield 0.18; } k.play(L, 'rise', 0.24); k.lift(L, 0, 0.14, k.eOut); k.go(L, x, 0.26, k.eOut); B.hit(S, L.x, 0.5); yield 0.24;
    } else if (how === 'roll') { H.ground(L, k); k.play(L, 'tumble', 0.4); k.go(L, x, 0.38, k.eOut); for (n = 0; n < 3; n++) { B.hit(S, L.x, 0.4); sfx('step', 0.6 + n * 0.1, 0.5); yield 0.12; } }
    else if (how === 'catch') {                 // a heel on the rope, both arms round
      H.ground(L, k); k.play(L, 'by_mill'); k.go(L, x + e * 6, 0.3, k.eOut); sfx('string', 0.8, 0.4); yield 0.42; k.play(L, 'land', 0.16); k.go(L, x, 0.14); yield 0.12;
    } else { H.ground(L, k); k.play(L, 'crouchland', 0.24, 1, 3); k.go(L, x, 0.2, k.eOut); yield 0.2; }
    H.ground(L, k);
  }
  // up from under his own pole, that lies across the hole
  function* climb(S, L, lay) { var k = S.kit, e = L === S.V ? 1 : -1; delete S.hung[key(S, L)]; k.halt(L); L.flip = e > 0; k.play(L, 'by_over', 0.34); k.lift(L, B.Y(L.x), 0.3, k.eOut); sfx('string', 0.6, 0.5); yield 0.32; S.o.grip[key(S, L)] = false; L.y = 0; lay.on = 0; k.play(L, 'crouchland', 0.24, 2, 3); k.go(L, home(S, L), 0.2, k.eOut); sfx('clank', 1, 0.4); B.hit(S, L.x, 0.5); yield 0.2; H.ground(L, k); }
  function step(S, A, how, t) { var k = S.kit, x = home(S, A); if (M.abs(A.x - x) < 5) return; k.play(A, how || 'dash', how ? undefined : 0.2); A.flip = A === S.V; k.go(A, x, t || M.max(0.2, M.abs(A.x - x) / 260), k.eOut); }

  // two blades meet: the stage's clash, but bone white. There is no fire here
  function clang(S, x, y, v) { var k = S.kit; if (v > 0.35) R.Art.fx7.clash(x, y, M.min(1.3, v), H.sgn(S.V.x - S.P.x), false, 10, S.st); k.spark(x, y, 5 + v * 12 | 0, -PI / 2, 5, 200 + 90 * v, 10, 9); if (v > 0.7) k.ring(x, y, 10 + 16 * v, 1, 0.16, 23, 3); k.hold(0.02 + 0.045 * v); k.shake(0.8 + 2 * v); k.punch(0.06 * v); }
  // his pole laid across the bridge, or your sword and his foot would have to share it: on from now, w.on = 0 when he has it again
  function laid(S, x) { var w = { on: 1, x: x, up: S.o.ropes > 1 ? 3 : 3 }; S.fx.front.push(function (g, ox, fy) { if (w.on) B.pole(g, w.x - ox, fy + B.Y(w.x) - w.up, 0, 106, 5, 1); }); return w; }
  function add(cell, id, who, flags, fn) {
    F.add(ID, cell, id, who, flags, function* (c, A, L, d, S) {
      var o = S.o, set = S.settle, n = c.won ? S.brk : 0, end = flags.indexOf('z') >= 0; d = A === S.P ? 1 : -1; c.d = d; S.hung = {}; o.keep = true; S.fx.hook = function () { hold(S); };
      try { yield* fn(c, A, L, d, S, S.kit, n); }
      finally { if (!end) { S.hung = {}; o.grip.p = o.grip.r = false; o.downT = 0; o.quiet = false; S.st.top = 'p'; if (S.ends === 'mine') { S.settle = function* () { S.settle = set; }; } } }
    });
  }
  // What the rule has settled, before the picture of it: how many planks, and whether this blow is the last plank
  var was = F.rooms[ID] && F.rooms[ID].before;
  F.on(ID, { before: function (S, F0, r) {
    var mv = R.Classic.sets['f_' + ID].moves, fall = !!(F0.over && F0.over.by === 'fall' && F0.over.winner === 'p' && r.won === 'r'), i; if (was) was(S, F0, r);
    S.brk = r.broke === undefined ? ({ S: 3, F: 2, G: 1 }[r.won === 'p' ? r.p : r.r] || 0) : r.broke; S.brk = M.min(S.brk, S.o.left); S.ends = F0.over ? (fall ? 'his' : r.won === 'p' && F0.over.winner === 'r' ? 'mine' : 'hp') : ''; S.want = S.want || null;
    for (i = 0; i < mv.length; i++) if (mv[i].who === 'fall' || mv[i].fall) { mv[i].fall = true; mv[i].who = fall ? 'r' : 'fall'; } if (fall) S.finish = true;
  } });

  // ================================================================ STRIKE against his FEINT. Three planks

  // You jump on your own end. The wave runs along the ropes, throws him, and you are there when he comes down
  add('S', 'crest', 'p', 'h', function* (c, A, L, d, S, k, n) {
    var x0 = A.x, j, x;
    near(S, 1.2, x0 + d * 22); k.play(L, 'tell_F', 0.2, 0, 3); k.play(A, 'leap', 0.1); k.hop(A, x0, 46, 0.42); sfx('leap', 0.8); yield 0.2; k.play(A, 'overback', 0.14, 0, 1); k.cut(L, 'thrust', 0.18); k.go(L, L.x - d * 12, 0.16, k.eIn); yield 0.21;
    H.ground(A, k); k.play(A, 'crouchland', 0.2, 1, 2); B.hit(S, A.x, 2.6); sfx('land', 0.4); sfx('guard_break', 0.5, 0.6); sfx('string', 0.4, 0.9); k.shake(4); k.kick(0, 7); near(S, 1.08, S.mid); yield 0.16;      // it runs
    k.play(L, 'by_mill'); yield 0.1; k.play(A, 'sprint'); k.go(A, L.x - d * 20, 0.36, k.eIO); k.play(L, 'undone', 0.5); L.trail = 0.5; k.hop(L, L.x + d * 2, 76, 0.96); sfx('whoosh_s', 0.7); sfx('string', 0.9, 0.7); yield 0.3;
    k.play(A, 'leap', 0.06); A.trail = 0.3; k.lift(A, -122, 0.24, k.eOut); k.go(A, L.x - d * 30, 0.24, k.eOut); sfx('leap', 1.2); yield 0.24; k.ts(0.4); k.play(A, 'overback', 0.06, 1, 1); yield 0.05; k.ts(1); k.cut(A, 'axe', 0.06); k.lift(A, -98, 0.06, k.eIn); yield 0.06;      // above him
    x = L.x; H.land(c, S, d); k.line(A.x + d * 8, -96, L.x, -16, 6, 0.2); k.halt(L); k.play(L, 'slam', 0.2, 0, 0); k.lift(L, 0, 0.07, k.eIn); yield 0.07;
    for (j = 0; j < n; j++) crack(S, plank(S, x - d * 14), 2); S.o.downT = S.o.down = 0.95; H.jump(S, 1.2, x - d * 10); B.hit(S, x, 2); sfx('land', 0.5); k.shake(5); buzz([30]); L.airborne = false; k.play(L, 'by_stuck'); k.lift(L, 19, 0.06); L.airborne = false; k.play(A, 'flip', 0.36, 1, 5); k.hop(A, home(S, A), 10, 0.4); A.land = 'crouchland'; yield 0.42; S.o.downT = 0; H.loose(S, 1.15);
    yield* back(S, L, 'haul');
  });

  // Over the side, under the bridge, hand over hand, and your blade comes up between his feet: one, two, three
  add('S', 'keel', 'p', '', function* (c, A, L, d, S, k, n) {
    var h = { x: A.x + d * 8, y: 4 }, j, i, x, to = L.x - d * 6, stay, lay, hl;
    near(S, 1.18); k.play(L, 'tell_F', 0.18, 0, 3); k.play(A, 'dash', 0.1); k.go(A, A.x + d * 8, 0.12); yield 0.12; k.cut(L, 'thrust', 0.12); k.play(A, 'slide', 0.16, 0, 2); sfx('whoosh_f', 0.8); yield 0.06;
    S.st.top = 'p'; off(S, A); k.lift(A, 48, 0.2, k.eIn); k.play(A, 'by_hang'); S.o.downT = 0.42; near(S, 1.08, S.mid); sfx('whoosh_s', 1.2, 0.6); yield 0.2; h.x = A.x; stay = B.Y(h.x) + 3; h.y = stay; hang(S, A, h); B.hit(S, h.x, 1); sfx('string', 0.5, 0.8); yield 0.1;
    k.play(L, 'by_peer', 0.2); L.flip = d < 0; yield 0.16;
    for (j = 0; j < 3; j++) {                 // he dances, and each time the board he left is the one
      x = to - d * (2 - j) * 15; tw(h, 'x', x - d * 9, 0.14, 'io'); k.play(A, 'by_hang'); yield 0.13; k.cut(A, 'by_poke', 0.07); sfx('swing', 1.3, 0.6); yield 0.07; h.y = B.Y(h.x) + 2; k.line(x, 40, x, -44, 3, 0.12); k.spark(x, 0, 9, -PI / 2, 1, 240, 10, 9); sfx(j < 2 ? 'cut_big' : 'draw', 1 + j * 0.15, 0.8);
      if (j < n) { i = plank(S, x); crack(S, i, 1); }
      if (j < 2) { L.flip = !L.flip; k.play(L, 'by_mill'); k.hop(L, L.x + d * (j ? -5 : 6), 16, 0.18); yield 0.14; }
    }
    H.land(c, S, d); lay = laid(S, L.x); off(S, L); k.play(L, 'br_drop', 0.2); L.y = 0; k.lift(L, 40, 0.13, k.eIn); near(S, 1.1, S.mid); yield 0.1;      // the third is under him. The pole is longer than the hole
    hl = { x: L.x, y: B.Y(L.x) - 2 }; k.play(L, 'by_hold'); hang(S, L, hl); tw(hl, 'x', home(S, L) - d * 8, 0.5, 'io'); tw(lay, 'x', home(S, L), 0.5, 'io'); B.hit(S, L.x, 1.8); sfx('clank', 0.5); sfx('string', 0.4, 0.8); k.shake(3); yield 0.05;
    k.play(A, 'by_swing'); tw(h, 'y', -4, 0.12); S.o.downT = 0; sfx('string', 0.9, 0.6); yield 0.12; on(S, A); A.y = 0; k.play(A, 'flip', 0.3, 1, 5); k.hop(A, home(S, A), 36, 0.36); A.land = 'crouchland'; yield 0.3; yield* climb(S, L, lay);
  });

  // ================================================================ GUARD against his STRIKE. One plank

  // He comes down on you with everything. You give, and the bridge gives, as deep as a bowstring; and then it is let go
  add('G', 'bowstring', 'p', 'h', function* (c, A, L, d, S, k) {
    var x = A.x;
    near(S, 1.15); k.play(A, 'tell_G', 0.2, 0, 2); k.play(L, 'leap', 0.1); L.trail = 0.4; sfx('leap', 0.6); k.hop(L, x + d * 30, 58, 0.46); yield 0.24; k.cut(L, 'axe', 0.2); yield 0.2; k.play(A, 'guard', 0.08, 1, 2); near(S, 1.2, x + d * 16);
    H.ground(L, k); L.airborne = true; L.x = L.px = x + d * 16; L.y = -47; clang(S, x + d * 9, -24, 1); sfx('clash_g', 0.6); sfx('string', 0.3, 1); k.play(A, 'by_under', 0.05); k.play(L, 'by_perch', 0.05); near(S, 1.35, x + d * 10); B.hit(S, x + d * 8, 3.6); yield 0.05;      // he stands on his pole, and his pole on your blade
    k.ts(0.2); for (var j = 0; j < 3; j++) { sfx('string', 0.35 + j * 0.05, 0.6); k.spark(x + d * 9, -24, 4, -PI / 2, 2, 120, 10, 9); k.shake(1.2); yield 0.024; } k.ts(1); yield 0.05;      // the deepest point of it, held. And now
    H.land(c, S, d); H.jump(S, 1.08, S.mid); H.loose(S, 1.08); sfx('whoosh_s', 0.6); sfx('string', 1.2, 1); k.ring(x + d * 14, 0, 40, 0.25, 0.3, 23, 4); k.play(A, 'offhand', 0.4, 1, 1); k.play(L, 'flung'); L.trail = 0.8; k.hop(L, home(S, L), 62, 0.86); B.hit(S, x, 1.4); yield 0.84;
    H.ground(L, k); k.play(L, 'by_stuck'); crack(S, plank(S, L.x - d * 6), 3); B.hit(S, L.x, 2.4); L.y = 17; sfx('land', 0.5); near(S, 1.15); buzz([24]); yield 0.24; yield* back(S, L, 'haul');
  });

  // Your heel on the end of a board: it stands up, and his pole is through it. Now it is a handle, and he is on the other end
  add('G', 'shutter', 'p', '', function* (c, A, L, d, S, k) {
    var i = plank(S, A.x + d * 22), x, w = { a: 0, x: 0, y: 0, on: 1 }, b = { g: 0 };
    x = B.X(i); k.play(A, 'dash', 0.14); k.go(A, x - d * 20, 0.16);
    near(S, 1.3, x + d * 10); k.play(L, 'tell_S', 0.24, 0, 3); k.go(L, x + d * 58, 0.2); yield 0.16; k.play(A, 'by_board', 0.1, 0, 0); k.cut(L, 'br_poke', 0.18); k.go(L, x + d * 50, 0.18, k.eIn); yield 0.09;
    k.play(A, 'by_board', 0.3, 1, 1); S.o.planks[i] = false; w.x = x; w.y = B.Y(x);
    S.fx.front.push(function (g, ox, fy) { if (!w.on) return; var c1 = M.cos(w.a), s = M.sin(w.a), X = w.x - ox, Y = fy + w.y, j, q, L1 = 33; for (j = 0; j < L1; j++) { q = 5 - (R.Grit.h(j >> 1, 2, 320) > 0.7 ? 1 : 0); fill(g, INK, X + s * j - q, Y - c1 * j, q * 2, 1.5); if (R.Grit.h(j >> 1, R.Grit.beat(), 321) > 0.35) fill(g, PR.bone[j % 7 ? 3 : 4], X + s * j - q + 2, Y - c1 * j, 3 + (j % 5), 1); } if (b.g) { fill(g, INK, X + s * 22 - 6, Y - c1 * 24, 12, 5); for (j = 0; j < 5; j++) seg(g, PR.bone[5], X + s * 22, Y - c1 * 22, X + s * 22 + (j - 2) * 5, Y - c1 * 22 + (j % 2 ? 9 : -9), 1); } });
    w.a = -d * PI / 2; tw(w, 'a', 0, 0.07, 'out'); sfx('stg_board', 0.8); sfx('stone', 1.2, 0.6); B.hit(S, x, 1.2); yield 0.09;
    b.g = 1; clang(S, x + d * 4, -24, 0.7); sfx('guard_break', 0.8); sfx('crack', 0.8); H.stone(S, x, -24, 12, -d); k.hold(0.09); k.shake(3); yield 0.16;      // through, a hand from your face
    k.go(L, L.x + d * 7, 0.16, k.eOut); sfx('resist', 0.8, 0.6); w.a = d * 0.1; yield 0.12; k.go(L, L.x - d * 7, 0.1); yield 0.12;      // it does not come out
    k.play(A, 'by_board', 0.16, 1, 2); tw(w, 'x', L.x - d * 17, 0.09, 'in'); k.go(A, L.x - d * 38, 0.09, k.eIn); tw(w, 'a', d * 0.2, 0.09); sfx('dash', 1.2); yield 0.09;
    H.land(c, S, d); sfx('stg_board', 0.6); sfx('hit', 0.7); S.o.planks[i] = true; crack(S, i, 2); w.on = 0; S.st.fx.burst('shard', L.x - d * 10, -26, 20, { dir: -PI / 2, spread: 4, speed: 1.8, colors: [4, 5, 6, 7] }); B.hit(S, L.x, 1.4); near(S, 1.15); k.play(L, 'launch', 0.24); k.hop(L, home(S, L) + d * 6, 20, 0.3); yield 0.12; step(S, A, 'land', 0.24); yield 0.2; yield* back(S, L, 'catch');
  });

  // ================================================================ FEINT against his GUARD. Two planks

  // The board under you breaks and you are gone. He looks into the hole. You are behind him
  add('F', 'trapdoor', 'p', 'h', function* (c, A, L, d, S, k, n) {
    var i = plank(S, A.x + d * 26), x = B.X(i), h, j;
    near(S, 1.2, x + d * 8); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_S', 0.16, 0, 3); k.go(A, x, 0.18, k.eIO); yield 0.2; k.play(A, 'by_mill'); off(S, A); if (n) crack(S, i, 1); sfx('whoosh_s', 0.7); k.lift(A, 60, 0.26, k.eIn); S.o.downT = 0.35; yield 0.26;
    k.play(A, 'by_hang'); h = { x: x, y: 5 }; hang(S, A, h); B.hit(S, x, 0.6); sfx('silence', 1, 0.5); near(S, 1, S.mid + d * 8); yield 0.08; k.play(L, 'stand', 0.16); yield 0.14; k.play(L, 'stalk'); k.go(L, x + d * 24, 0.2, k.eLin); yield 0.2; k.play(L, 'by_peer'); sfx('tick', 0.6); yield 0.1;      // nothing there?
    A.flip = d < 0; for (j = 0; j < 3; j++) { k.play(A, 'by_hands'); tw(h, 'x', x + d * (22 + j * 17), 0.12, 'io'); sfx('string', 1.2 + j * 0.1, 0.25); yield 0.13; }      // there, under his feet
    k.play(A, 'by_swing', 0.2, 0, 0); S.o.downT = 0; tw(h, 'y', 0, 0.1); yield 0.1; on(S, A); A.y = 0; A.flip = d > 0; k.play(A, 'air', 0.2); k.hop(A, L.x + d * 36, 34, 0.24); A.trail = 0.3; sfx('leap', 1.3); yield 0.15; k.cut(A, 'bigboot', 0.09); yield 0.09; H.ground(A, k);
    L.flip = d > 0; H.land(c, S, -d); L.flip = d > 0; sfx('shove', 0.8); L.x = L.px = L.x - d * 5; k.play(L, 'flung', 0.2, 1, 2); k.go(L, x + d * 4, 0.12, k.eOut); yield 0.11; if (n > 1) crack(S, plank(S, x + d * 12), 2); L.x = x + d * 4; k.play(L, 'by_stuck'); L.y = 20; B.hit(S, x, 2); sfx('land', 0.6); buzz([20]); yield 0.2;
    k.play(A, 'leap', 0.06); A.flip = d > 0; k.hop(A, L.x - d * 4, 58, 0.2, -46); yield 0.2; L.y = 25; B.hit(S, L.x, 1); sfx('step', 0.7); k.play(A, 'flip', 0.3, 1, 5); k.hop(A, home(S, A), 26, 0.34); A.flip = d < 0; A.land = 'crouchland'; near(S, 1.18); yield 0.3;      // home, over his head
    yield* back(S, L, 'haul');
  });

  // You lift your blade against the rope that holds you both. He throws himself on it to save it. That is all you wanted
  add('F', 'hostage', 'p', '', function* (c, A, L, d, S, k, n) {
    var m = S.mid, low = S.o.ropes > 1, i, j, w = { y: 0 }, x, s = { n: 0, x: 0 };
    near(S, 1.6, m - d * 20); k.play(L, 'guard', 0.2, 0, 2); k.go(A, m - d * 38, 0.16, k.eIO); k.play(A, 'dash', 0.2); k.go(L, m + d * 42, 0.2); yield 0.16; k.play(A, 'offhand', 0.12, 0, 0); sfx('draw', 1.2, 0.7); yield 0.08;
    s.x = m - d * 20; S.fx.front.push(function (g, ox, fy) { if (!s.n) return; var i, j, X = s.x - ox, Y1 = fy + B.Y(s.x) - (low ? 1 : 25), u; seg(g, INK, X - d * 11, Y1 - 3, X + d * 9, Y1 - 1, 3); seg(g, PR.bone[5], X - d * 11, Y1 - 3, X + d * 9, Y1 - 1, 1); for (i = 0; i < s.n; i++) for (j = 0; j < 11; j++) { u = j / 10; fill(g, INK, X + (i ? -1 : 1) * d * (2 + 9 * M.sin(u * 2.4)), Y1 + (i ? 1 : -1) * (1 + 9 * M.sin(u * 3)), 1.5, 1.5); } });
    s.n = 0.5; sfx('stone', 2.2, 0.4); yield 0.14; for (j = 1; j < 3; j++) { s.n = j; sfx('crack', 1.6 + j * 0.2, 0.7); sfx('string', 1 + j * 0.3, 0.7); k.shake(1); if (j === 1) { k.play(L, 'stand', 0.1); near(S, 1.35, m); } yield 0.16; } s.n = 0; k.play(A, 'tell_S', 0.12, 1, 3);      // the blade lies on the rope. One strand, two. He has seen it
    k.play(L, 'dash', 0.1); sfx('dash', 0.9); k.go(L, m + d * 27, 0.14, k.eIn); yield 0.04; k.cut(A, low ? 'low' : 'strike', 0.09); yield 0.09; A.haste = 0;
    k.play(L, low ? 'by_peer' : 'by_save', 0.12); sfx('string', 0.7, 1); sfx('tick', 1.4); B.hit(S, m, 0.8); k.spark(m - d * 6, low ? 0 : -26, 3, -PI / 2, 1, 80, 10, 9); k.hold(0.08); yield 0.2;      // a hair from it
    A.haste = 1; k.play(A, 'stand', 0.1); sfx('tick', 0.7); yield 0.12;      // he has both hands full. He sees it now
    k.play(A, 'low', 0.08, 0, 0); yield 0.06; k.cut(A, 'low', 0.07); k.go(A, L.x - d * 40, 0.07, k.eIn); A.trail = 0.15; yield 0.07; x = L.x; H.land(c, S, d); k.line(x - d * 34, -9, x + d * 10, -7, 3, 0.16, 10); k.slash(x - d * 6, -8, 30, H.rad(d, 0), d, 8, 0.5, 1); for (j = 0; j < n; j++) crack(S, plank(S, x), 1); L.flip = d > 0;
    near(S, 1.15, m + d * 10); k.play(L, 'by_hold'); off(S, L); hang(S, L, w); w.x = x + d * 6; w.y = B.Y(w.x) - B.HAND + 4; sfx('string', 0.5, 1); for (j = 0; j < 8; j++) { w.y = B.Y(w.x) - B.HAND + 6 + 7 * M.sin(j * 1.5) * (1 - j / 9); yield 0.05; }      // his feet have nothing under them; the rope lets him bounce
    k.play(A, 'offhand', 0.1, 1, 1); k.cut(A, 'pommel', 0.08); yield 0.08; sfx('string', 1.1, 1); B.hit(S, x, 1.6); k.shake(2); on(S, L); L.y = -20; k.play(L, 'flung', 0.3); k.hop(L, home(S, L) + d * 4, 26, 0.34); yield 0.16; step(S, A, 'skid', 0.3); yield 0.18; yield* back(S, L, 'catch');
  });

  // ================================================================ the ties. c.won: 'p', 'r' or nobody

  // Both jump, both come down: two waves meet in the middle and throw the two of you against each other in the sky
  add('SS', 'surf', 'x', 'h', function* (c, A, L, d, S, k, n) {
    var P = S.P, V = S.V, m = S.mid, j, x;
    near(S, 1); [P, V].forEach(function (a) { k.play(a, 'leap', 0.1); k.hop(a, a.x, 40, 0.38); a.trail = 0.2; }); sfx('leap', 0.8); yield 0.38; [P, V].forEach(function (a) { H.ground(a, k); k.play(a, 'crouchland', 0.16, 1, 2); B.hit(S, a.x, 2); }); sfx('land', 0.4); sfx('string', 0.4, 0.9); k.shake(3); k.kick(0, 5); yield 0.13;
    P.flip = false; V.flip = true; [P, V].forEach(function (a) { k.play(a, 'sprint'); k.go(a, m + (a === P ? -27 : 27), 0.14, k.eIn); }); yield 0.14; B.hit(S, m, 2.6); sfx('string', 0.9, 1); [P, V].forEach(function (a) { k.play(a, 'leap', 0.1); k.hop(a, m + (a === P ? -29 : 29), 80, 0.84); a.trail = 0.5; }); sfx('whoosh_s', 0.7); yield 0.26;
    k.cut(P, 'spin', 0.1); k.cut(V, 'spin', 0.1); yield 0.1; clang(S, m, -100, 1); sfx('clash_s', 0.8); k.ts(0.35); yield 0.06; k.ts(1);
    if (!c.won) { c.fire(); P.land = V.land = 'crouchland'; k.go(P, m - 33, 0.4); k.go(V, m + 33, 0.4); k.play(P, 'fall'); k.play(V, 'fall'); yield 0.48; B.hit(S, P.x, 1.2); B.hit(S, V.x, 1.2); yield 0.16; return; }
    k.cut(A, 'axe', 0.1); k.halt(L); yield 0.1; H.land(c, S, d); k.halt(L); k.play(L, 'flung', 0.2); x = home(S, L); k.go(L, x - d * 4, 0.12); k.lift(L, 0, 0.12, k.eIn); L.airborne = false; k.play(A, 'fall'); k.go(A, home(S, A) + d * 10, 0.2); yield 0.12; H.ground(L, k); k.play(L, 'by_stuck'); L.y = 19; for (j = 0; j < n; j++) crack(S, plank(S, x - d * 14), 2); B.hit(S, x, 2.2); sfx('land', 0.5); near(S, 1.18); k.play(A, 'flip', 0.3, 2, 5); k.hop(A, home(S, A), 4, 0.3); A.land = 'crouchland'; yield 0.3; yield* back(S, L, 'haul');
  });

  // Neither moves. So the bridge does: blade on pole you are swung out and back, further each time, like a bell
  add('GG', 'pendulum', 'x', '', function* (c, A, L, d, S, k) {
    var P = S.P, V = S.V, m = S.mid, j, t = 0, i;
    near(S, 1.3, m); k.play(P, 'stalk'); k.play(V, 'stalk'); k.go(P, m - 24, 0.3, k.eIO); k.go(V, m + 26, 0.3, k.eIO); yield 0.3; clang(S, m, -30, 0.5); k.shake(2); sfx('clash_g', 0.8); k.play(P, 'by_leanf'); k.play(V, 'by_leanb'); S.o.sway = 0.7;
    for (j = 0; j < 92; j++) { t += 0.016; i = M.sin(t * PI / 0.49) * [7, 14, 25][M.min(2, t / 0.49 | 0)]; k.cam.roll = i * 1.5; P.x = P.px = m - 24 + i; V.x = V.px = m + 26 + i; S.o.sway = 0.6 + t * 0.4; if (j % 30 === 14) { sfx('string', 0.4 + j * 0.004, 0.7); sfx('stone', 0.8, 0.3); k.spark(m + i, -30, 5, -PI / 2, 2, 110, 10, 9); B.hit(S, m + i, 0.7); near(S, 1.3 - j * 0.001, m); } yield 0.016; }
    P.x = m - 24; V.x = m + 26; if (!c.won) { c.fire(); k.hold(0.05); sfx('clang', 0.7); k.play(P, 'skid', 0.3); k.play(V, 'skid', 0.3); k.go(P, m - 33, 0.3, k.eOut); k.go(V, m + 33, 0.3, k.eOut); yield 0.32; return; }
    k.play(L, 'by_mill'); A.haste = 1; k.play(A, 'bow', 0.1, 0, 0); k.go(A, A.x - d * 9, 0.12); yield 0.14; H.land(c, S, d); sfx('shove', 0.7); crack(S, plank(S, L.x), 2); k.play(L, 'stagger', 0.3); k.go(L, home(S, L) + d * 5, 0.3, k.eOut); step(S, A, 'land', 0.26); near(S, 1.15); yield 0.24; yield* back(S, L, 'catch');      // you stop leaning, and he has only himself to lean on
  });

  // The same trick, at the same moment. So you meet below
  add('FF', 'cellar', 'x', '', function* (c, A, L, d, S, k, n) {
    var P = S.P, V = S.V, m = S.mid, hp = { x: m - 24, y: 4 }, hv = { x: m + 26, y: 4 }, h = A === P ? hv : hp, a = A === P ? hp : hv, j, lay;
    near(S, 1); k.play(P, 'tell_S', 0.2, 0, 3); k.play(V, 'tell_S', 0.2, 0, 3); k.go(P, m - 26, 0.2); k.go(V, m + 26, 0.2); yield 0.24; [P, V].forEach(function (q) { k.play(q, 'by_mill'); off(S, q); k.lift(q, q === P ? 48 : 58, 0.22, k.eIn); }); lay = laid(S, m + 30); sfx('whoosh_s', 0.8); S.o.downT = 0.5; yield 0.22;
    k.play(P, 'by_hang'); k.play(V, 'by_hold'); hang(S, P, hp); hang(S, V, hv); B.hit(S, m, 0.9); sfx('string', 0.5, 0.9); yield 0.16; sfx('silence', 1, 0.5); near(S, 1.15, m); yield 0.34; sfx('tick', 0.8); yield 0.16;      // you look at each other
    k.play(P, 'by_swing', 0.24, 0, 0); k.play(V, 'by_swing', 0.24, 0, 0); tw(hp, 'x', m - 36, 0.2, 'out'); tw(hv, 'x', m + 38, 0.2, 'out'); yield 0.22; k.play(P, 'by_swing', 0.2, 1, 1); k.play(V, 'by_swing', 0.2, 1, 1); tw(hp, 'x', m - 22, 0.09, 'in'); tw(hv, 'x', m + 26, 0.09, 'in'); sfx('swing', 0.8); yield 0.09;
    clang(S, m, 40, 0.8); sfx('hit', 0.8); sfx('shove', 0.8); k.ring(m, 40, 24, 1, 0.2, 23, 3); k.shake(3); B.hit(S, m, 1.4);
    if (!c.won) { c.fire(); tw(hp, 'x', m - 40, 0.2, 'out'); tw(hv, 'x', m + 40, 0.2, 'out'); yield 0.18; }
    else { tw(a, 'x', m - d * 30, 0.14, 'out'); yield 0.14; k.play(A, 'by_swing', 0.12, 1, 1); tw(a, 'x', h.x - d * 36, 0.1, 'in'); yield 0.1; H.land(c, S, d); for (j = 0; j < n; j++) crack(S, plank(S, h.x), 1); tw(h, 'x', h.x + d * 14, 0.12); tw(h, 'y', 30, 0.14, 'in'); k.play(L, L === V ? 'by_hold' : 'by_hang'); yield 0.16; sfx('string', 0.4, 0.9); tw(h, 'y', 24, 0.1); yield 0.14; tw(h, 'y', 4, 0.2, 'io'); k.play(L, 'by_hands'); yield 0.2; }
    S.o.downT = 0; near(S, 1.18); lay.on = 0; [P, V].forEach(function (q) { on(S, q); q.y = 0; q.flip = q === V; k.play(q, 'flip', 0.32, 1, 5); k.hop(q, home(S, q), 38, 0.38); q.land = 'crouchland'; }); sfx('leap', 0.9); yield 0.4;
  });

  // ================================================================ THE END OF THE BRIDGE: it tears, he goes with it, and his pole is caught between the cliffs. You are on your own cliff
  W.gone = function* (S, slow) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q, i, set = S.settle, x = H.cl(V.x, B.EL + 40, B.ER - 40), y;
    P.free = V.free = true; S.fx.hook = null; S.hung = {}; Q = W.scene(S); off(S, V); if (P.x > B.EL - 14) { k.play(P, 'skid', 0.3); k.go(P, B.EL - 22, 0.24, k.eOut); P.y = 0; }
    if (o.cut <= 0) { o.cutX = B.EL + 3; tw(o, 'cut', 1, 0.62, 'in'); o.ropes = 2; } for (i = 0; i < 12; i++) if (o.planks[i]) B.drop(S, i);
    sfx('swing', 0.4); sfx('crack', 0.5); sfx('string', 0.3, 1); k.shake(4); near(S, 1, 168); o.keep = true; o.downT = 1; k.play(V, 'br_drop'); V.trail = 0.5; y = V.y; V.flip = true; Q.pole = { x: x, y: y - 14, a: -0.9, L: 107, sag: 0 }; tw(V, 'x', x, 0.4); tw(V, 'y', W.PY + 52, 0.5, 'in'); tw(Q.pole, 'y', W.PY - 20, 0.44, 'in'); tw(Q.pole, 'x', 180, 0.4); yield 0.42;
    tw(Q.pole, 'a', 0, 0.12, 'in'); tw(Q.pole, 'y', W.PY, 0.12, 'in'); yield 0.12; sfx('land', 0.4); sfx('clank', 0.5); sfx('stone', 0.6); H.stone(S, B.EL + 26, W.PY, 10, 1); H.stone(S, B.ER - 26, W.PY, 10, -1); k.shake(5); k.hold(0.06); yield 0.09;
    Q.h = { x: x, y: W.PY }; k.play(V, 'by_hold'); V.trail = 0; hang(S, V, Q.h); Q.pole.sag = 12; tw(Q.pole, 'sag', 4, 0.5, 'back'); sfx('string', 0.35, 1); k.shake(3); buzz([50]); k.play(P, 'crouchland', 0.5, 1, 3); P.flip = false; yield 0.7;
    Q.deep = true; S.settle = function* () { S.settle = set; S.over = 'p'; W.scene(S); };
  };
  // What is drawn besides the two bodies, for as long as this fight is on the stage. Q.pole, Q.rope [x, y ...] in the world, Q.h where he hangs
  W.scene = function (S) {
    var st = S.st, Q = S.br; function mine() { return R.Scenes.nfight.stage === S && S.br === Q; }
    if (!Q || Q.o !== S.o) { Q = S.br = { o: S.o, pole: null, rope: null, h: null, front: [] };
      Q.f = function (g, ox, fy) { if (!mine()) return; var i, l; if (Q.rope) { l = Q.rope(); for (i = 0; i < l.length; i += 2) { l[i] -= ox; l[i + 1] += fy; } line(g, l, 1.5); } if (Q.pole && Q.pole.front) pole(g, Q.pole.x - ox, fy + Q.pole.y, Q.pole.a, Q.pole.L, Q.pole.sag); for (i = 0; i < Q.front.length; i++) Q.front[i](g, ox, fy, st.clock); };
      Q.b = function (g, ox, fy, hh) { var q = R.Grit.stain.k, m, x; if (Q.b0) Q.b0(g, ox, fy, hh); if (mine() && q > 0 && q < 1 && !S.V.hidden && S.V.x > B.EL && S.V.x < B.ER) { m = g.getTransform(); x = M.round(S.V.x - ox) - 30; g.drawImage(g.canvas, x * m.a + m.e, (fy + 4) * m.d + m.f, 60 * m.a, 3 * m.d, x, fy, 60, 3); }      // no shadow on air, in colour either
        if (mine() && Q.pole && !Q.pole.front) pole(g, Q.pole.x - ox, fy + Q.pole.y, Q.pole.a, Q.pole.L, Q.pole.sag); }; Q.b.rope = Q.f.rope = true; }
    if (!Q.on) { Q.on = true; if (S.fx) { S.fx.back.push(function (g, ox, fy) { if (Q.pole && !Q.pole.front) pole(g, Q.pole.x - ox, fy + Q.pole.y, Q.pole.a, Q.pole.L, Q.pole.sag); }); S.fx.hook = function () { hold(S); }; } return Q; }
    function in_() { if (st.behind && st.behind !== Q.b) { Q.b0 = st.behind; st.behind = Q.b; } }      // the place lays its own picture there first; mine goes round it
    in_(); st.front = Q.f; st.each = function () { if (!mine()) return; in_(); if (Q.deep && S.hung.r) { S.o.grip.r = true; S.o.downT = 1; } hold(S); }; return Q;
  };

  // ================================================================ YOUR LAST BLOW, by health: there are planks left. You take them all
  function last(cell, id, fn) { [cell, cell + cell].forEach(function (q) { add(q, id, 'p', 'hz', function* (c, A, L, d, S, k, n) { S.st.top = 'p'; yield* fn(c, A, L, d, S, k, n, q.length > 1); yield* W.gone(S); }); }); }
  function ashore(S, how) { var k = S.kit, A = S.P; k.play(A, how || 'flip', 0.4, 1, 5); k.hop(A, B.EL - 16, 40, 0.42); A.land = 'crouchland'; A.flip = false; sfx('leap', 0.9); }

  // You do not cut him. One leap home, one cut through all four ropes, and the bridge goes to the other side with him on it
  last('S', 'moorings', function* (c, A, L, d, S, k) {
    near(S, 1.18); k.play(L, 'tell_F', 0.16, 0, 3); k.cut(L, 'thrust', 0.14); k.go(L, S.mid + 8, 0.14, k.eIn); yield 0.14; clang(S, S.mid - 14, -28, 0.7); near(S, 1, 150); ashore(S); yield 0.42; L.flip = true; k.play(L, 'stand', 0.2); k.play(A, 'tell_S', 0.34, 0, 3); near(S, 1.25, B.EL + 24); sfx('draw', 0.8); yield 0.2; k.play(L, 'sprint'); k.go(L, B.EL + 52, 0.5, k.eIn); sfx('dash', 0.6); for (var j = 0; j < 3; j++) { B.hit(S, L.x, 0.7); sfx('step', 0.6 + j * 0.1); yield 0.08; }      // he understands, and runs
    k.cut(A, 'strike', 0.09); yield 0.09; k.arc(A, 1, 40, 1); k.line(B.EL + 6, -58, B.EL + 2, 8, 6, 0.24); k.hold(0.12); H.land(c, S, d); sfx('final_blow'); k.shake(6); S.o.cutX = B.EL + 3; S.o.ropes = 2; tw(S.o, 'cut', 1, 0.8, 'in'); k.play(L, 'by_mill'); near(S, 1, 168); yield 0.16;
  });

  // Four blows, four steps back; and then there is stone under your heel. What he brought goes back into the ropes, runs to the far side, and comes home through every plank
  last('G', 'undertow', function* (c, A, L, d, S, k) {
    var j, i, x;
    near(S, 1.15); for (j = 0; j < 3; j++) { k.cut(L, ['strike', 'slash2', 'strike'][j], 0.11); k.go(L, L.x - (j ? 17 : 12), 0.11, k.eIn); yield 0.11; k.play(A, ['parry', 'deflect', 'guard'][j], 0.16, 0, 1); clang(S, A.x + 14, -26 - j * 5, 0.5 + j * 0.15); sfx('clash_g', 0.8 + j * 0.1); B.hit(S, L.x, 0.8); k.go(A, A.x - 18, 0.13, k.eOut); A.skid = 0.13; yield 0.12; }
    if (A.x > B.EL - 8) { k.go(A, B.EL - 8, 0.12); yield 0.1; } k.play(A, 'crouchland', 0.2, 2, 2); sfx('stone', 0.7); near(S, 1.3, B.EL + 14); k.play(L, 'leap', 0.1); k.hop(L, B.EL + 26, 40, 0.34); yield 0.18; k.cut(L, 'axe', 0.15); yield 0.1; k.play(A, 'guard', 0.08, 1, 2); yield 0.06;
    H.ground(L, k); clang(S, B.EL + 8, -36, 1); sfx('clash_g', 0.5); k.hold(0.12); k.shake(4); B.hit(S, B.EL + 20, 3); sfx('string', 0.3, 1); k.play(A, 'deflect', 0.4, 0, 0); k.go(L, B.EL + 40, 0.2, k.eOut); k.play(L, 'skid', 0.3); near(S, 1, 176); yield 0.42;      // it runs away from you
    L.flip = false; k.play(L, 'stand', 0.2); sfx('guard_break', 0.5); for (i = 11, j = 0; i > 0; i--) if (S.o.planks[i] && B.X(i) > L.x + 6) { crack(S, i, 0.6); B.hit(S, B.X(i), 0.9); yield 0.05; if (j++ === 2) { L.flip = true; k.play(L, 'by_mill'); } }      // and it comes back
    H.land(c, S, d); sfx('final_blow'); k.play(L, 'undone'); k.hop(L, B.EL + 52, 40, 0.4); near(S, 1, 160); yield 0.2;
  });

  // You sheathe the sword, turn your back and walk home. He runs. Every step he takes is on a board that you have already stood on
  last('F', 'walkhome', function* (c, A, L, d, S, k) {
    var j, i, x, n; near(S, 1.18); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'sheathe7', 0.3, 1, 4); yield 0.26; sfx('lock', 0.9, 0.8); A.flip = true; k.play(A, 'by_home', 0.1); k.play(A, 'walk'); A.haste = 1.9; k.go(A, B.EL - 14, M.abs(A.x - B.EL + 14) / 76, k.eLin); near(S, 1, 158); k.play(L, 'stand', 0.2); yield 0.3;
    k.play(L, 'tell_S', 0.2, 0, 3); sfx('hunt_breath', 0.8, 0.5); yield 0.2; k.play(L, 'sprint'); L.trail = 1; sfx('dash', 0.5); x = L.x; n = 0; k.go(L, B.EL + 30, 0.78, k.eLin); near(S, 1.1, 150);
    for (j = 0; j < 14; j++) { for (i = 11; i >= 0; i--) if (S.o.planks[i] && B.X(i) > L.x - 2) { crack(S, i, 0.4); B.hit(S, B.X(i), 0.7); sfx('step', 0.6 + n * 0.05); n++; break; } k.shake(1 + j * 0.15); yield 0.055; }      // behind him there is no bridge any more
    k.play(A, 'stand', 0.2); k.play(L, 'thrust', 0.5, 0, 2); k.hop(L, B.EL + 27, 12, 0.3); k.ts(0.4); yield 0.09; k.ts(1); k.play(L, 'dive', 0.1); H.land(c, S, d); sfx('final_blow', 1, 0.8); k.line(L.x - 16, -26, B.EL - 2, -26, 2, 0.16); A.flip = true; near(S, 1, 160); yield 0.1; A.flip = false; k.play(A, 'by_home');      // a hand short
  });

  // ================================================================ HE LANDS IT, AND FALLS. His blow throws you off the bridge: on to the rock. He stands on the last plank, alone
  function felled(cell, id, fn) { [cell, cell + cell].forEach(function (q) { add(q, id, 'fall', 'hz', function* (c, A, L, d, S, k, n) { var o = S.o; S.st.top = 'r'; yield* fn(c, A, L, d, S, k, n); yield* W.gone(S); }); }); }
  function thrown(S, h, t) { var k = S.kit, P = S.P; P.flip = false; k.play(P, 'flung'); P.trail = 0.4; k.hop(P, B.EL - 26, h, t); }
  function* rock(S) { var k = S.kit, P = S.P; H.ground(P, k); k.play(P, 'slam', 0, 1); sfx('land', 0.5); sfx('hit', 0.8, 0.6); H.stone(S, P.x, -2, 10, -1); k.shake(4); k.puff(P.x, -60, true, 0); yield 0.2; }
  function short(S, n, keep) { var j; for (j = 0; j < n - 1; j++) crack(S, plank(S, S.mid), 1); }      // all but the one he stands on
  function under(S, V) { var i = -1, j; for (j = 0; j < 12; j++) if (S.o.planks[j]) i = j; return i; }

  // The pole comes round like a gate and you are on stone. He lifts it over his head. Something under him says: tick
  felled('S', 'victory', function* (c, A, L, d, S, k, n) {
    var i, x; near(S, 1.18); k.play(L, 'tell_F', 0.2, 0, 3); k.play(A, 'tell_S', 0.24, 0, 3); k.go(A, L.x + 44, 0.24, k.eIO); yield 0.24; k.cut(A, 'strike', 0.1); sfx('swing', 0.5); yield 0.1; k.arc(A, 1, 44, 1); H.land(c, S, d); thrown(S, 44, 0.46); near(S, 1, 150); short(S, n); yield 0.46; yield* rock(S);
    i = under(S); x = B.X(i); k.play(A, 'walk'); k.go(A, x, 0.3, k.eIO); yield 0.3; H.ground(A, k); near(S, 1.35, x - 26); k.play(A, 'victory', 0.5); sfx('silence', 1, 0.8); yield 0.5; k.play(S.P, 'rise', 0.5); B.strand(S, x); sfx('crack', 2, 0.5); buzz([16]); yield 0.34; k.play(A, 'by_know', 0.3, 0, 0); B.strand(S, x + 4); sfx('tick', 0.5); yield 0.42; k.play(A, 'by_know', 0.2, 1, 1); yield 0.38; crack(S, i, 3); sfx('final_blow', 0.8, 0.8); yield 0.05;
  });

  // You run into his guard and bounce off it, on to the rock. He was so strong that his own heel went through
  felled('G', 'recoil', function* (c, A, L, d, S, k, n) {
    var i = under(S), x = B.X(i), j; near(S, 1.15); k.play(A, 'tell_G', 0.2, 0, 2); k.play(L, 'tell_S', 0.2, 0, 3); k.go(A, x, 0.2); k.go(L, x - 58, 0.2); yield 0.22; k.play(L, 'leap', 0.08); k.hop(L, x - 34, 30, 0.24); k.cut(L, 'strike', 0.24); yield 0.2; k.play(A, 'guard', 0.06, 1, 2); yield 0.05; clang(S, x - 18, -34, 1); sfx('clash_g', 0.6); k.hold(0.08); yield 0.08;
    k.cut(A, 'press', 0.08); yield 0.08; H.land(c, S, d); sfx('shove', 0.5); sfx('string', 0.5, 0.8); thrown(S, 24, 0.4); near(S, 1, 150); B.hit(S, x, 2); short(S, n); yield 0.4; yield* rock(S); near(S, 1.35, x - 24);
    k.play(A, 'guard', 0.2, 2, 2); A.y = 0; yield 0.2; for (j = 0; j < 3; j++) { sfx('crack', 1.5 - j * 0.3, 0.6); B.strand(S, x + j * 3); B.hit(S, x, 0.5); k.go(A, A.x + 3, 0.06); tw(A, 'y', 1 + j, 0.05); k.shake(1 + j * 0.5); k.spark(x + 6, 2, 3, PI / 2, 1, 70, 10, 9); yield 0.22; }      // it goes a finger at a time, and he does not dare to put the pole down
    k.play(A, 'by_mill'); sfx('string', 0.6, 0.6); yield 0.42; crack(S, i, 3); sfx('final_blow', 0.8, 0.8); yield 0.05;
  });

  // He lets himself drop, takes your ankle from below and throws you out. Then he looks at what his other hand is holding
  felled('F', 'thief', function* (c, A, L, d, S, k, n) {
    var i = under(S), x = B.X(i), h = { x: x, y: 4 }, w = { on: 0 }, j; near(S, 1.18); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_F', 0.18, 0, 3); k.go(A, x + 4, 0.18); yield 0.2; k.play(A, 'by_mill'); off(S, A); k.lift(A, 60, 0.24, k.eIn); S.o.downT = 0.4; sfx('whoosh_s', 0.7); yield 0.24; k.play(A, 'by_hang'); hang(S, A, h); B.hit(S, x, 0.7); sfx('string', 0.5, 0.7); near(S, 1, 176); k.play(L, 'by_peer'); k.go(L, x - 24, 0.24); L.flip = false; yield 0.34;
    sfx('yank', 1); k.play(A, 'by_swing', 0.2, 0, 1); tw(h, 'x', x - 7, 0.1); yield 0.1; H.land(c, S, d); sfx('yank', 0.8); k.play(L, 'swept', 0.1); yield 0.08; thrown(S, 60, 0.5); near(S, 1, 156); short(S, n); yield 0.5; yield* rock(S); k.play(A, 'by_hang'); near(S, 1.2, x - 20); tw(h, 'x', x, 0.2); yield 0.2;
    for (j = 0; j < 3; j++) { sfx('crack', 1.8 - j * 0.3, 0.6); B.strand(S, x + 3 - j * 3); tw(h, 'y', 7 + j * 4, 0.08, 'out'); k.shake(1 + j * 0.4); yield 0.26; } sfx('silence', 1, 0.6); yield 0.16; S.o.planks[i] = false; S.o.left = 0; S.fx.front.push(function (g, ox, fy) { if (!w.on) return; var p = pt(A, 16); seg(g, INK, p.x - ox - 6, fy + p.y - 1, p.x - ox + 6, fy + p.y - 2, 4); seg(g, PR.bone[3], p.x - ox - 5, fy + p.y - 2, p.x - ox + 5, fy + p.y - 3, 1); }); w.on = 1; sfx('final_blow', 0.8, 0.8); sfx('crack', 0.7); k.shake(3); yield 0.05;      // it is in his hand
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
