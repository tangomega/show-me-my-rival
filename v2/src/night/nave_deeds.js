// SHOW ME MY RIVAL 2.0 - the heart of the Nave: he is beaten, he kneels in his own gate, and you do one of three things. Coroutines on the stage S of night_sets.js.
//   R.NaveDeeds.kneel(S)     out over the threshold, back on his belly, on his knees; you walk up
//   .break(S)                red.    You shut the gate on his sword hand: a slam, a slow lean, a run. His sword stays inside
//   .letup(S)                gold.   You pull him in and shut the day out; he strikes a flame off the stone and carries it down the nave on his blade
//   .betray(S)               violet. The same hand as in letup, the same first gold, he puts his sword away; then yours. His scarf stays in your hand
//   .after(S, deed)          the next time you meet: what it changed. break: bound hand, no stance to read. letup: he waits in the light and salutes. betray: he shows one blow and lands the other
// With ?after in the address the matching after() is played at the end of each deed (for films only).
// The stage draws two bodies; what else is seen here (him behind the leaves, flames, fingers, the scarf) hangs on st.behind and st.front and leaves by itself when another fight begins.
(function (R) {
  'use strict';
  if (!R.Rig7 || !R.Grit || !R.Grit.stain) return;
  var N = R.NaveDeeds = {}, M = Math, PI = M.PI, RAD = PI / 180, DOOR = 360, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, ST = R.Grit.stain, PR = R.Pal.R7, INK = PR.night[0];
  var CROWN = [246, 174, 102];                                        // the piers whose candles he passes on his way in: broken[3], [2], [1]

  // ================================================================ bodies that only this file needs. Same units and letters as poses7.js
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); if (his) V7[n] = his; if (yours) P7[n] = yours; if (!his) V7[n] = V7.stand.slice(0, 1); if (!yours) P7[n] = P7.stand.slice(0, 1); }
  // on his belly: the free hand goes out, takes hold, and all of him is pulled up to it. The blade comes behind, flat on the stone
  clip('nd_crawl', [240, 260, 240, 260], { loop: true, fast: 0.1 }, [
    { h: [-7, 5.4], n: [4, 10.6], b: -2.6, f: [-9, 0], g: [-17, 0], a: [1, 2.6], s: 176, o: [15.4, 1], of: 1, oe: 1, fg: 1, r: 16 },
    { h: [-6, 7], n: [6.6, 8.6], b: -4, f: [-13, 0], g: [-10, 0], a: [0, 2.6], s: 176, o: [9, 1], of: 1, oe: 1, fg: 1, r: -26 },
    { h: [-7, 5.4], n: [4, 10.4], b: -2.6, f: [-17, 0], g: [-9, 0], a: [1, 2.6], s: 176, o: [15.4, 1], of: 1, oe: 1, fg: 1, r: 12 },
    { h: [-6, 7], n: [6.4, 8.8], b: -4, f: [-10, 0], g: [-13, 0], a: [0, 2.6], s: 176, o: [9, 1], of: 1, oe: 1, fg: 1, r: -26 }]);
  // on both knees, the sword laid flat towards you, the hand still on it
  clip('nd_beg', [1100, 900, 1100, 900], { loop: true, fast: 0.2 }, [
    { h: [-6, 6.2], n: [1, 15.4], b: -1.6, f: [-12, 0], g: [-14, 0], a: [9.6, 1.5], s: 0, o: [3, 8], of: 1, r: 14 },
    { h: [-6, 6], n: [1.8, 14], b: -2.4, f: [-12, 0], g: [-14, 0], a: [9.6, 1.5], s: 0, o: [3.4, 7.2], of: 1, r: 4 },
    { h: [-6, 6.2], n: [1, 15.6], b: -1.4, f: [-12, 0], g: [-14, 0], a: [9.6, 1.5], s: 0, o: [3, 8], of: 1, r: 18 },
    { h: [-6, 6], n: [1.8, 14.2], b: -2.3, f: [-12, 0], g: [-14, 0], a: [9.6, 1.5], s: 0, o: [3.4, 7.2], of: 1, r: 8 }]);
  // outside, one arm through the gap: thrown in, hit, clawing, asking, gone
  clip('nd_reach', [90, 160, 400, 400, 400, 500], { fast: 0.05 }, [
    { h: [-7, 9], n: [0, 17], b: -1, f: [-6, 0], g: [-14, 0], a: [6, 9], s: 10, o: [-4, 10], r: 4 },
    { h: [-5, 7.4], n: [4.6, 13.6], b: -2.4, f: [-10, 0], g: [-14, 0], a: [17.4, 1.8], s: 0, o: [4, 1], oe: 1, r: 8 },
    { h: [-5, 6.4], n: [4, 11.6], b: -3, f: [-10, 0], g: [-14, 0], a: [17.4, 1.6], l: 0, o: [6, 12], oe: 1, r: -34 },
    { h: [-5, 7.4], n: [4.4, 14.4], b: -1.8, f: [-10, 0], g: [-14, 0], a: [16, 2.2], l: 0, o: [6, 14], oe: 1, r: 18 },
    { h: [-5, 7], n: [5, 13], b: -2.4, f: [-10, 0], g: [-14, 0], a: [18.2, 2.6], l: 0, o: [5, 9], oe: 1, r: 14 },
    { h: [-5, 6], n: [4, 9.6], b: -3.4, f: [-10, 0], g: [-14, 0], a: [17.4, 1.2], l: 0, o: [5, 1], oe: 1, r: -50 }]);
  // you against the edge of a leaf: set, leaning, all of you
  clip('nd_shut', [200, 300, 300], { fast: 0.06 }, null, [
    { h: [-3, 9.4], n: [2, 17], b: -0.6, f: [3, 0], g: [-10, 0], a: [6.4, 18], s: 96, o: [8.4, 14], of: 1, r: -10 },
    { h: [-5, 8], n: [2.6, 14.6], b: -1.2, f: [0, 0], g: [-14, 0], a: [6.6, 17], s: 96, o: [8.6, 12], of: 1, r: -26 },
    { h: [-7, 6.8], n: [2.6, 12.2], b: -1.4, f: [-3, 0], g: [-17, 0], a: [7, 15.4], s: 96, o: [9, 9.6], of: 1, r: -34 }]);
  // the blade struck up along the stone, and then carried like a torch
  clip('nd_strike', [260, 110, 70, 260], { contact: 2, snap: [0.4, 0.2, 0, 0], fast: 0.12 }, [
    { h: [-1, 14.4], n: [2, 25], b: -0.6, f: [7, 0], g: [-6, 0], a: [-7, 12], s: 208, o: [6, 20], of: 0, r: 6 },
    { h: [0, 14.8], n: [2.4, 25.6], b: 0, f: [7, 0], g: [-6, 0], a: [6, 13], s: -20, o: [0, 17], r: 10 },
    { h: [0.6, 16.6], n: [1.4, 28], b: 0.8, f: [7, 0], g: [-6, 0], a: [10.6, 23.4], s: 58, o: [-7, 17], r: 20 },
    { h: [0.4, 16.6], n: [1, 28], b: 0.8, f: [6, 0], g: [-6, 0], a: [10.4, 22], s: 54, o: [-6, 17], r: 18 }]);
  clip('nd_torch', [117, 116, 117, 117, 116, 117], { loop: true, even: 1, feet: 1, fast: 0.14, go: [50, 0] }, V7.walk.map(function (p, i) { return mix(p, { a: [10.4, 21.4 + (i % 3 === 1 ? 0.6 : 0)], s: 52, r: 8 }); }));
  clip('nd_torchstand', [700, 700], { loop: true, fast: 0.16 }, [mix(V7.stand[0], { a: [9.4, 21], s: 64, r: 2 }), mix(V7.stand[1], { a: [9.4, 20.6], s: 64, r: 0 })]);
  // the sword is in, and he looks down before you
  clip('nd_bow', [420, 700, 420, 900], { fast: 0.2 }, [
    mix(V7.stand[0], { a: [-3, 14], l: 0, in: 2, s: 205 }), { h: [-2, 16], n: [4, 25.4], b: -1.2, f: [4, 0], g: [-4, 0], a: [2.6, 19], of: 1, o: [4, 19.4], l: 0, in: 2, s: 205, r: -20 }, { h: [-2, 16], n: [4.2, 25], b: -1.3, f: [4, 0], g: [-4, 0], a: [2.6, 18.6], of: 1, o: [4, 19], l: 0, in: 2, s: 205, r: -23 }, mix(V7.stand[1], { a: [-3, 14], l: 0, in: 2, s: 205, r: 4 })]);
  clip('nd_rest', [900, 800], { loop: true, fast: 0.2 }, [mix(V7.stand[0], { a: [-3, 14], l: 0, in: 2, s: 205 }), mix(V7.stand[1], { a: [-3, 13.8], l: 0, in: 2, s: 205 })], [mix(P7.stand[0], { a: [-3, 9.4], l: 0, in: 2, s: 205 }), mix(P7.stand[1], { a: [-3, 9.2], l: 0, in: 2, s: 205 })]);
  // his hand stays in yours while the other puts the sword away. HOLD: where the two hands are, 38 apart
  var HOLD = [15.6, 14.8], UPR = { h: [0, 16.6], n: [1.8, 27.4], f: [4, 0], g: [-4, 0], o: HOLD, of: 1, r: -8 };
  function belt(v, l) { return { a: [(4.4 + v * 0.906) / 1.45, 16.6 + (2 + v * 0.423) / 1.66], s: 205, l: l, in: 1 }; }
  clip('nd_trust', [240, 240, 170, 280, 500, 900], { fast: 0.16 }, [mix(UPR, { a: [8, 21], s: 84, in: 1 }), mix(UPR, mix(belt(15.9, 8.9), { r: -18 })), mix(UPR, mix(belt(8.1, 4.5), { r: -18 })), mix(UPR, mix(belt(1, 0), { r: -16 })), mix(UPR, { a: [-3, 14], l: 0, in: 2, s: 205, r: 0 }), mix(UPR, { a: [-3, 14], l: 0, in: 2, s: 205, r: 5, h: [0.6, 16.6], n: [3, 27.2] })]);
  clip('nd_stab', [130, 260, 1200], { contact: 1, snap: [0.5, 0, 0], fast: 0.05 }, null, [
    { h: [-1.6, 9.6], n: [2, 17.4], b: 0.4, f: [6, 0], g: [-6, 0], a: [-10, 11], s: 6, o: [12.6, 16], of: 1, r: 0 },
    { h: [3.4, 9], n: [8, 16.4], b: -0.6, f: [9, 0], g: [-7, 0], a: [14, 12.6], s: 7, o: [12.6, 15.4], of: 1, r: -14 },
    { h: [3.2, 9], n: [7.8, 16.6], b: -0.6, f: [9, 0], g: [-7, 0], a: [13.8, 12.4], s: 7, o: [12.6, 15.4], of: 1, r: -4 }]);
  // it goes in; he folds over it; he looks up at you, and his hand is still in yours
  clip('nd_gut', [90, 300, 500, 1200], { snap: [0.3, 0, 0, 0], fast: 0.02 }, [
    { h: [-3.4, 15.4], n: [3.6, 23.4], b: -3, f: [5, 1], g: [-6, 0], a: [8, 19], e: 1, l: 0, in: 2, s: 205, o: HOLD, of: 1, r: -40 },
    { h: [-3.6, 13.4], n: [4.6, 21], b: -3, f: [6, 0], g: [-7, 0], a: [6, 14], l: 0, in: 2, s: 205, o: HOLD, of: 1, r: -48 },
    { h: [-3.4, 13], n: [3.4, 22], b: -2.4, f: [6, 0], g: [-7, 0], a: [6, 14], l: 0, in: 2, s: 205, o: HOLD, of: 1, r: -14 },
    { h: [-3.4, 12.8], n: [3, 22.4], b: -2.2, f: [6, 0], g: [-7, 0], a: [6, 13.6], l: 0, in: 2, s: 205, o: HOLD, of: 1, r: 14 }]);
  clip('nd_fall', [150, 200, 260], { fast: 0.05 }, [
    { h: [0, 15], n: [-5, 25], b: 1.6, f: [7, 2], g: [2, 0], a: [9, 24], e: 1, l: 0, in: 2, s: 205, o: [16, 21], of: 1, oe: 1, fg: 1, r: 4 },
    { h: [0, 14], n: [-8.6, 19.6], b: 1.8, f: [12, 9], g: [8, 5], a: [8, 28], e: 1, l: 0, in: 2, s: 205, o: [8, 28], of: 1, oe: 1, fg: 1, r: 26 },
    { h: [0, 13], n: [-10.6, 13], b: 1.6, f: [13, 17], g: [11, 12], a: [0, 29], e: 1, l: 0, in: 2, s: 205, o: [0, 30], of: 1, oe: 1, fg: 1, r: 46 }]);
  clip('nd_keep', [500, 900, 1000], { loop: true, loopFrom: 1, fast: 0.2 }, null, [
    { h: [0.4, 10.4], n: [3, 19], b: -0.4, f: [6, 0], g: [-5, 0], a: [-5, 9], s: 220, o: [13.4, 16.6], of: 1, r: 0 },
    { h: [-0.6, 11.2], n: [0.2, 20.2], b: 0, f: [4, 0], g: [-4, 0], a: [-4, 9.2], s: 214, o: [11.4, 17.4], of: 1, r: -16 }, { h: [-0.6, 11.2], n: [0.2, 20], b: 0, f: [4, 0], g: [-4, 0], a: [-4, 9.2], s: 214, o: [11.2, 17], of: 1, r: -20 }]);
  // after break: the bad hand tied to his chest, the blade low behind him. No stance, no sign
  var TIED = { o: [4.6, 20.4], of: 1, oe: -1, fg: 0 };
  clip('nd_tiedwalk', [167, 166, 167, 167, 166, 167], { loop: true, even: 1, feet: 1, fast: 0.14, go: [34, 0] }, V7.walk.map(function (p) { return mix(p, mix(TIED, { a: [-6.6, 13], s: 200, r: -10 })); }));
  clip('nd_tied', [900, 900], { loop: true, fast: 0.16 }, [mix(TIED, { h: [-1, 14], n: [2, 24.4], b: -0.8, f: [6.6, 0], g: [-6, 0], a: [-7.6, 13], s: 198, r: -14 }), mix(TIED, { h: [-1, 13.9], n: [2, 24.2], b: -0.8, f: [6.6, 0], g: [-6, 0], a: [-7.6, 12.8], s: 198, r: -14 })]);
  clip('nd_tiedcut', [120, 60, 50, 320], { contact: 2, snap: [0.4, 0, 0, 0.4], fast: 0.03 }, [mix(TIED, { h: [-3, 12], n: [-1, 22], b: 0.6, f: [7, 0], g: [-7, 0], a: [-10, 11], s: 190, y: -20, r: -6 }), mix(TIED, { h: [1, 11], n: [5, 20], b: -1, f: [9, 0], g: [-8, 0], a: [4, 8], s: -30, r: -16 }), mix(TIED, { h: [3, 12.6], n: [7, 23], b: 0, f: [11, 0], g: [-8, 0], a: [16, 24], e: 1, s: 40, y: 16, r: -4 }), mix(TIED, { h: [2, 14], n: [4, 25.6], b: 0.8, f: [10, 0], g: [-7, 0], a: [6, 34], e: 1, s: 118, y: 20, r: 6 })]);
  // after letup: the blade upright before the mask, then down and out to the side
  clip('nd_salute', [260, 520, 200, 500], { fast: 0.14, snap: [0, 0.6, 0.2, 0] }, [
    mix(V7.stand[0], { a: [7, 17], s: 60 }), { h: [-0.6, 16.8], n: [-0.4, 28], b: 0.4, f: [2, 0], g: [-2, 0], a: [6.4, 23], s: 90, o: [-3, 15], r: -6 }, { h: [-0.6, 16.6], n: [1, 27.4], b: -0.4, f: [3, 0], g: [-3, 0], a: [13, 17], s: 20, o: [-4, 15], r: -14 }, { h: [-0.6, 16.4], n: [2, 26.6], b: -0.8, f: [3, 0], g: [-3, 0], a: [12, 12], s: -36, o: [-5, 15], r: -26 }], [
    mix(P7.stand[0], { a: [5, 12], s: 60 }), { h: [-0.6, 11.4], n: [-0.4, 20.4], b: 0.4, f: [2, 0], g: [-2, 0], a: [5.4, 16.4], s: 90, o: [-3, 10], r: -6 }, { h: [-0.6, 11.2], n: [1, 20], b: -0.4, f: [3, 0], g: [-3, 0], a: [9, 12], s: 20, o: [-4, 10], r: -14 }, { h: [-0.6, 11], n: [2, 19], b: -0.8, f: [3, 0], g: [-3, 0], a: [9, 9], s: -30, o: [-5, 10], r: -26 }]);
  // after betray: one hand on his side, the near leg drags
  var SIDE = { o: [3.6, 15.4], of: 1, oe: -1 };
  clip('nd_limp', [260, 130, 130, 330, 130, 150], { loop: true, even: 1, feet: 1, fast: 0.14, go: [30, 0] }, V7.walk.map(function (p, i) { return mix(p, mix(SIDE, { h: [-0.4, p.h[1] - (i > 2 ? 2.6 : 0.6)], n: [3.4 + (i > 2 ? 1.6 : 0), p.n[1] - (i > 2 ? 4.4 : 1.6)], b: -1.6, a: [7, 13], s: -52, r: i > 2 ? -26 : -10 })); }));
  clip('nd_sore', [700, 700], { loop: true, fast: 0.16 }, [mix(SIDE, { h: [-1, 13.4], n: [3.6, 23], b: -1.8, f: [7, 0], g: [-6, 0], a: [9, 13], s: -50, r: -18 }), mix(SIDE, { h: [-1, 13], n: [4, 22.2], b: -2.2, f: [7, 0], g: [-6, 0], a: [9, 12.6], s: -50, r: -24 })]);
  // you, eating what you took from him
  clip('nd_eat', [360, 260, 220, 260, 220, 400], { fast: 0.14 }, null, [{ o: [6, 13], r: -10 }, { o: [5.6, 18.4], r: -4 }, { o: [5.4, 18.8], r: 6 }, { o: [5.8, 18.2], r: -6 }, { o: [5.4, 18.8], r: 6 }, { o: [3, 11], r: -2 }].map(function (q) { return mix(P7.stand[0], mix(q, { of: 1 })); }));

  // ================================================================ the place and the bodies are not shown at one scale: while the eye goes in, the painted place stays as it is and only the bodies come
  // nearer (v2/show/gfx/lens7.js, place). So what belongs to the place (flames, colour that runs down a pier) is painted into it, before the lens takes it; and px() says where a spot of the place is among the bodies
  var PAINT = null, NAVE = R.Art.gritNave;
  if (NAVE) R.Art.gritNave = function (o) {
    var A = NAVE(o), b = A.back;
    A.back = function (g, t, cam, op) { var L = R.Lens7, p = L.place, f = PAINT; if (!f) { b(g, t, cam, op); return; } L.place = function (own) { L.place = p; f(g, t, M.round(cam && cam.x || 0), M.round(op.floorY - (cam && cam.y || 0)), o); p(own); }; try { b(g, t, cam, op); } finally { L.place = p; } };
    return A;
  };
  function shown() { var q = R.Lens7.state(); return q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? q.sw / 180 : 1; }
  function eye(S, Q) {                                                // the same sums as the stage's view() and the lens's snap(): where the picture's middle is for the bodies, and for the place
    var c = S.st.cam, sw = 180 / M.max(1, M.min(2.2, c.zt + c.punch)), m = M.max(-20 + sw / 2, M.min(440 - sw / 2, c.foc + c.kx)), k = shown(), x = m - 90 * k - Q.ox, f;
    x = x < 0 ? 0 : x > 180 - 180 * k ? 180 - 180 * k : x; f = k < 1 ? M.round((x + 90 * k - 90) / k) : 0; Q.k = k; Q.sx = x; Q.fx = M.abs(f) < 4 ? f : 0;
  }
  function px(Q, x) { return Q.k < 1 ? Q.ox + Q.sx + Q.k * (x - Q.ox - Q.fx) : x; }

  // ================================================================ small tools
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* no sound is not a fault */ } }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function rnd(a, b) { return a + M.random() * (b - a); }
  function h(a, b, c) { return R.Grit.h(a, b, c); }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 5; }
  // real steps: the drawn walk at any speed, the feet hold
  function walk(S, a, x, sp, name) { var q = { walk: a === S.P ? 40 : 50, nd_torch: 50, nd_tiedwalk: 35, nd_limp: 32 }[name || 'walk'], t = M.abs(x - a.x) / sp; S.kit.play(a, name || 'walk'); a.haste = sp / q; a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function* steps(S, a, t, n, p, v) { for (var i = 0; i < n; i++) { sfx('step', p + (i & 1) * 0.06, v === undefined ? 0.6 : v); yield t / n; } }
  function rig(a) { return G.stateOf(a); }
  function pt(a, i) { var s = rig(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; }      // 11 the sword hand, 16 the other, 2 the neck, 0 the hip
  function tip(a) { var s = rig(a), c = s.hist, u = c[2] * RAD; return { x: a.x + (a.flip ? -1 : 1) * (c[0] + M.cos(u) * c[3]), y: a.y - (c[1] + M.sin(u) * c[3]) }; }
  function fill(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(q * 2) / 2)); }
  function half(v) { return M.round(v * 2) / 2; }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; for (i = 0; i <= n; i++) fill(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w); }
  // how far the gate has to be open for a gap of so many units on each side of the middle (the drawing's own curve, turned round)
  function gate(gap) { var a = 0, b = 1, i, m, u; for (i = 0; i < 18; i++) { m = (a + b) / 2; u = m * m * (3 - 2 * m); if (48 - 48 * M.cos(u * 1.45) < gap) a = m; else b = m; } return a; }
  function leaf(S, gap, sec, ease) { var u = gap <= 0 ? 0 : gate(gap); tw(S.o, 'turn', u, sec, ease || 'io'); tw(S.o, 'doors', u, sec, ease || 'io'); }
  function gapNow(S) { var m = cl(M.max(S.o.doors, S.o.turn)), u = m * m * (3 - 2 * m); return 48 - 48 * M.cos(u * 1.45); }
  // the colour of a deed: it comes out of one point, and goes as far as it is told (k: the reach, 520 units at 1)
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; spread(k, sec); }
  function spread(k, sec, e) { tw(ST, 'k', k, sec, e || 'out'); }
  // What this scene draws besides the two bodies. Q lives as long as this fight is on the stage
  function hang(S) {
    var st = S.st, Q = S.nd; if (Q && st.behind === Q.b && st.front === Q.f) return Q;
    Q = S.nd = Q || { ox: 0, k: 1, sx: 0, fx: 0, out: false, lean: null, vin: 0, wound: 0, reach: 9, shiver: 0, flame: [0, 0, 0], drops: [], runs: [], marks: [], sword: null, fist: null, scarf: null, torch: 0, bread: 0, tied: false, belt: false };
    function mine() { if (R.Scenes.nfight.stage === S) return true; st.behind = st.front = PAINT = null; return false; }
    Q.b = st.behind = function (g, ox, fy) { if (mine()) back(S, Q, g, ox, fy); }; Q.f = st.front = function (g, ox, fy) { if (mine()) front(S, Q, g, ox, fy); }; PAINT = function (g, t, ox, fy, o) { if (mine() && o === S.o) place(S, Q, g, t, ox, fy); }; Q.t = st.clock; return Q;
  }
  function clean(S) { S.nd = PAINT = null; S.st.behind = S.st.front = null; }
  // the end of his scarf is gone from his neck. It comes back by itself with the next fight
  var TORN = null;
  function tear(S) { var c = rig(S.V).cloth.filter(function (q) { return q.q.id === 'tail'; })[0], f; TORN = S; if (!c || c.g.torn) return; f = c.g.col; c.g.torn = true; c.g.col = function (a, b, d, e, x, y) { return TORN && R.Scenes.nfight.stage === TORN && a !== undefined ? 0 : f(a, b, d, e, x, y); }; }
  function start(S) { var k = S.kit; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; S.P.free = S.V.free = true; k.halt(S.P); k.halt(S.V); }

  // ------------------------------------------------------------------ behind the bodies
  function back(S, Q, g, ox, fy) {
    var t = S.st.clock, m, i, j, q, u, n, k, x, y, w, V = S.V, a = S.set.arena(), L = R.Lens7, p = L.place; Q.ox = ox; eye(S, Q);
    if (Q.lean !== null) S.P.x = S.P.px = px(Q, DOOR + gapNow(S)) + Q.lean;      // your shoulder is on the edge of the leaf
    if (Q.out) {                                                      // he is outside: the leaves close before him, and only what comes through the gap is with you
      V.x = V.px = px(Q, DOOR) + Q.vin; V.hidden = false; S.kit.drawActor(g, V, fy, false); V.hidden = true; w = gapNow(S); x = half(px(Q, DOOR - w) - ox); y = half(px(Q, DOOR + w) - ox); k = half(px(Q, DOOR - 48) - ox);
      g.save(); g.beginPath(); g.rect(k - 2, fy - 240, x - k + 2, 240); g.rect(y, fy - 240, 140, 240); g.clip(); L.place = function () { /* the lens has the place already */ }; try { a.back(g, t, { x: ox, y: 0 }, { floorY: fy }); } finally { L.place = p; } g.restore();
    }
    m = ST.HUES[ST.hue];
    for (i = 0; i < Q.runs.length; i++) {                             // the colour runs ahead of itself: over the floor in the joints of the stone, or down a wall
      q = Q.runs[i]; u = cl((t - q.t) / q.sec); if (u <= 0) continue; u = 1 - (1 - u) * (1 - u); n = ST.HUES[q.hue];
      if (q.down) continue;
      for (j = 0; j < 20; j++) { y = 1 + j * j * 0.2; w = 1 + y / 60; k = q.w * u * (0.25 + 0.75 * h(j, 4, q.s)) * w; x = (q.x - ox - 90) * w + 90; fill(g, n[2 + (h(j, 5, q.s) * 3 | 0)], x - k * h(j, 6, q.s), fy + y, k, j % 3 ? 1 : 2); }
    }
    for (i = 0; i < Q.marks.length; i++) { q = Q.marks[i]; for (j = 0; j < 4; j++) if (q.w > 1) fill(g, PR.bone[5], q.x - ox + j * 0.7, fy + 2 + j * 1.5, q.w - h(j, 7, i) * 3, 0.5); }      // four fingers in the stone
    if ((q = Q.sword)) { x = q.x - ox; y = fy + q.y; u = M.cos(q.a); w = M.sin(q.a); seg(g, INK, x - u * 8, y - w * 8, x + u * 27, y + w * 27, 3); seg(g, PR.bone[5], x, y, x + u * 26, y + w * 26, 1); seg(g, PR.wood[4], x - u * 7, y - w * 7, x - u, y - w, 1.5); seg(g, PR.bone[4], x + w * 3.4, y - u * 3.4, x - w * 3.4, y + u * 3.4, 1.2); }
  }
  // ------------------------------------------------------------------ in the place itself
  function place(S, Q, g, t, ox, fy) {
    var i, j, q, u, n, k, x, y, w;
    for (i = 0; i < Q.runs.length; i++) { q = Q.runs[i]; u = cl((t - q.t) / q.sec); if (!q.down || u <= 0) continue; u = 1 - (1 - u) * (1 - u); n = ST.HUES[q.hue]; for (j = 0; j < 9; j++) { x = q.x + (h(j, 1, q.s) - 0.5) * q.w; y = q.y + h(j, 2, q.s) * 3; fill(g, n[3 + (j & 1)], x - ox, fy + y, 1 + (j % 3 === 0), M.max(0, -y * u * (0.4 + 0.6 * h(j, 3, q.s)))); } }
    for (i = 0; i < 3; i++) if (Q.flame[i] > 0) {                     // candles lit by hand. Where the pier is gone, they stand in the rubble
      u = t - Q.flame[i]; y = S.o.broken[3 - i] > 1 ? -13 : -63; x = CROWN[i] - ox; for (j = 0; j < 5; j++) if (u > j * 0.07) { k = 4 - j; w = M.floor(t * 12 + (4 - i) * 7 + k * 5); n = 5 + h(w, (4 - i) * 7 + k, 3) * 4 + M.max(0, 9 - (u - j * 0.07) * 22); fill(g, ST.HUES[2][4], x - 13 + k * 6, fy + y - 4 + (y > -20 ? (k & 1) * 3 : 0), 2, 4); for (q = 0; q < n; q++) fill(g, ST.HUES[2][q < n * 0.5 ? 6 : 5], x - 12 + k * 6 - (q < 2 ? 1 : q < n * 0.6 ? 1 : 0), fy + y - 5 - q + (y > -20 ? (k & 1) * 3 : 0), q < 2 ? 2 : q < n * 0.6 ? 3 : 1, 1); }
    }
  }
  // ------------------------------------------------------------------ and before them
  function front(S, Q, g, ox, fy) {
    var t = S.st.clock, dt = M.min(0.05, M.max(0, t - Q.t)), i, j, q, u, w, x, y, p, k, V = S.V, n; Q.t = t;
    if (Q.out && Q.fist !== null) {                                   // his arm on this side of the gap. Drawn here and not by the rig: a black sleeve on a black leaf needs its edge of light, and a hand has to have fingers
      p = pt(V, 11); n = p.x - Q.reach - ox; x = px(Q, DOOR - gapNow(S)) - ox; w = pt(V, 2); i = w.x - ox - 3; q = fy + w.y + 6; if (n > x - 7) x = n + 7; u = fy - 6 - Q.shiver * 0.3 * h(M.floor(t * 18), 1, 2); y = fy + p.y;
      if (gapNow(S) > 3) { seg(g, INK, i, q, x, u, 6); seg(g, PR.steel[0], i, q, x, u, 3.4); seg(g, PR.bone[4], i, q - 2, x, u - 2, 1); }
      seg(g, INK, x, u, n + 3, y, 6); seg(g, PR.steel[0], x, u, n + 3, y, 3.4); seg(g, PR.bone[4], x, u - 2, n + 4, y - 2, 1); seg(g, INK, n + 5, y - 3.4, n + 4, y + 3, 2.6); seg(g, PR.cloth[4], n + 5, y - 3, n + 4, y + 2.4, 1.5); seg(g, INK, n + 2, y, n - 1, y, 5.6);
      for (i = 0; i < 2; i++) for (j = 0; j < 4; j++) { w = (j - 1.5) * 0.6 * Q.fist + PI; q = 2.6 + 5 * Q.fist - M.abs(j - 1.4) * 0.6; u = Q.shiver ? (h(M.floor(t * 24), j, 1) - 0.5) * Q.shiver : 0; k = y + (j - 1.5) * 1.1; seg(g, i ? PR.bone[5] : INK, n - 1, k, n - 1 + M.cos(w) * q, k + M.sin(w) * q + u, i ? 1.1 : 2.6); }
      seg(g, PR.bone[5], n + 2, y, n - 1, y, 3.6);
    }
    if (Q.torch > 0 && !V.hidden) { p = tip(V); w = M.floor(t * 12); n = (13 + h(w, 1, 8) * 6) * Q.torch; for (j = -4; j < n; j++) { u = j < 0 ? 1 + (j + 4) * 0.7 : 3.6 * M.pow(1 - j / n, 0.7) + (h(w, j >> 1, 9) - 0.5) * 1.4; x = p.x - ox - (V.vx || 0) * M.max(0, j) * 0.012 + M.sin(t * 11 + j * 0.5) * j * 0.06; fill(g, PR.gold[3], x - u - 0.5, fy + p.y - j, u * 2 + 1, 1); if (u > 1) fill(g, PR.gold[5], x - u * 0.6, fy + p.y - j, u * 1.2, 1); if (u > 2.4 && j < n * 0.4) fill(g, PR.bone[5], x - 0.8, fy + p.y - j, 1.6, 1); } }
    if (Q.bread > 0) { p = pt(S.P, 16); w = 5 * Q.bread; fill(g, INK, p.x - ox - 1, fy + p.y - 4, w + 2, 5); fill(g, PR.bone[4], p.x - ox, fy + p.y - 3, w, 3); fill(g, PR.wood[4], p.x - ox, fy + p.y - 3, w, 1); }
    if (Q.tied && !V.hidden) { p = pt(V, 16); w = pt(V, 2); n = V.flip ? -1 : 1; x = p.x - ox; y = fy + p.y; seg(g, PR.bone[3], x + n, y - 1, w.x - ox + n * 2, fy + w.y - 1, 1.6); seg(g, PR.bone[3], x - n * 8, y + 1, w.x - ox - n * 2, fy + w.y, 1.4);      // a rag round the neck and the bad hand in it
      seg(g, INK, x + n * 2, y, x - n * 8, y + 2, 6.4); seg(g, PR.bone[4], x + n * 2, y, x - n * 8, y + 2, 4.6); seg(g, PR.bone[2], x + n * 2, y + 2, x - n * 8, y + 4, 1); seg(g, PR.cloth[4], x + n * 2, y, x, y + 0.6, 3.2); seg(g, PR.cloth[3], x - n, y + 1.6, x - n * 3, y + 2, 1.4); }
    if (Q.wound) { p = pt(V, 0); n = V.flip ? -1 : 1; u = cl((t - Q.wound) / 1.1); for (j = 0; j < 8; j++) { x = p.x - ox + n * (j < 5 ? 3 - j * 0.8 : -5 - (j - 5)); y = p.y - 4 + h(j, 1, 77) * 4; q = -y * M.min(1, u * (0.5 + h(j, 2, 77))); for (i = 0; i < q; i += 3) if (h(j, i - (t * 14 | 0) * 3, 78) > 0.22) fill(g, ST.HUES[3][3 + (h(j, i, 79) * 3 | 0)], x + (h(j, i, 80) - 0.5) * 1.6, fy + y + i, 1 + (j & 1) * 0.5, M.min(3.5, q - i)); } fill(g, ST.HUES[3][2], p.x - ox - 13 * u, fy, 26 * u, 2.5); fill(g, ST.HUES[3][4], p.x - ox - 10 * u, fy, 20 * u, 1); }      // what pours out of him
    if (Q.scarf) cloth(S, Q, g, ox, fy, dt);
    for (i = Q.drops.length - 1; i >= 0; i--) { q = Q.drops[i]; q.vy += 300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > 0) { q.y = 0; if (!q.at) q.at = t; } if (q.at ? t - q.at > q.stay : false) { Q.drops.splice(i, 1); continue; } if (q.at) fill(g, ST.HUES[q.hue][3], q.x - ox - q.r, fy + 2 + q.r, q.r * 2.4, 1); else fill(g, ST.HUES[q.hue][q.c], q.x - ox, fy + q.y, q.r, q.r + M.abs(q.vy) * 0.012); }
  }
  function drip(Q, hue, x, y, n, vx, vy, stay) { while (n-- > 0) Q.drops.push({ hue: hue, x: x + rnd(-2, 2), y: y + rnd(-2, 2), vx: vx * rnd(0.3, 1) + rnd(-14, 14), vy: vy * rnd(0.3, 1), r: rnd(1, 2.4), c: 3 + (M.random() * 3 | 0), stay: stay || 1.2, at: 0 }); if (Q.drops.length > 120) Q.drops.splice(0, Q.drops.length - 120); }
  function run(S, Q, hue, x, w, sec, y) { Q.runs.push({ hue: hue, x: x, y: y || 0, down: y !== undefined, w: w, sec: sec, t: S.st.clock, s: 60 + Q.runs.length }); }
  // his scarf as a thing of its own: nine knots, one end in your hand (or at your belt), the other at his neck until it tears
  function cloth(S, Q, g, ox, fy, dt) {
    var L = Q.scarf, a = S.P, p = Q.belt ? { x: pt(a, 0).x - (a.flip ? -4 : 4), y: pt(a, 0).y } : pt(a, 16), e = L.tied ? pt(S.V, 2) : null, i, j, k, q, r, d, dx, dy, t = S.st.clock, w, nx, ny, C = PR.cloth;
    if (!L.k) { L.k = []; for (i = 0; i < 9; i++) L.k.push({ x: p.x + (e ? (e.x - p.x) * i / 8 : 0), y: p.y + (e ? (e.y - p.y) * i / 8 : i * 4), ox: p.x, oy: p.y }); L.k.forEach(function (q) { q.ox = q.x; q.oy = q.y; }); }
    if (dt > 0) { for (i = 1; i < 9; i++) { q = L.k[i]; dx = (q.x - q.ox) * 0.95; dy = (q.y - q.oy) * 0.95; q.ox = q.x; q.oy = q.y; q.x += dx + (L.wind + M.sin(t * 7 - i * 0.9) * 160) * dt * dt; q.y += dy + (170 + M.cos(t * 6 - i) * 220) * dt * dt; }
      for (j = 0; j < 6; j++) { L.k[0].x = p.x; L.k[0].y = p.y; if (e) { L.k[8].x = e.x; L.k[8].y = e.y; } for (i = 1; i < 9; i++) { q = L.k[i]; r = L.k[i - 1]; dx = q.x - r.x; dy = q.y - r.y; d = M.sqrt(dx * dx + dy * dy) || 0.01; if (e && d < 4.4) continue; d = (d - 4.4) / d * 0.5; q.x -= dx * d; q.y -= dy * d; if (i > 1) { r.x += dx * d; r.y += dy * d; } if (q.y > -1) q.y = -1; } } }
    for (k = 0; k < 2; k++) for (i = 1; i < 9; i++) { q = L.k[i]; r = L.k[i - 1]; w = 1.8 + i * 0.34 + M.sin(t * 5 - i * 1.1) * 0.5; dx = q.x - r.x; dy = q.y - r.y; d = M.sqrt(dx * dx + dy * dy) || 1; nx = -dy / d; ny = dx / d; if (!k) { seg(g, C[0], r.x - ox, fy + r.y, q.x - ox, fy + q.y, w + 1); continue; }
      if (i === 8) { for (j = -1; j < 2; j += 2) seg(g, C[4], r.x - ox, fy + r.y, q.x - ox + nx * j * 1.8, fy + q.y + ny * j * 1.8, 1.4); continue; } seg(g, C[(i + (t * 5 | 0)) % 4 ? 4 : 3], r.x - ox, fy + r.y, q.x - ox, fy + q.y, w); }
  }

  // ================================================================ he is out, and he comes back
  N.kneel = function* (S) {
    var k = S.kit, P = S.P, V = S.V, i, t; k.reset(); start(S); clean(S); P.y = V.y = 0; P.airborne = V.airborne = false; ST.set('', 0); ST.k = 0;
    P.flip = false; V.flip = true; t = 0.3;
    // the blow still carries him: into his own gate, through it, down on the step
    k.play(V, 'launch', 0.3); k.hop(V, DOOR + 26, 13, 0.36); V.land = ''; cam(S, 1.2, DOOR - 36, 9); if (P.x > DOOR - 66 || P.x < DOOR - 130) { k.play(P, 'walk'); k.go(P, M.max(DOOR - 120, M.min(DOOR - 74, P.x)), t, k.eIO); } else k.play(P, 'land', 0.4);
    yield 0.16; sfx('door_burst', 0.8); k.shake(5); leaf(S, 42.5, 0.24, 'out'); k.puff(DOOR - 12, -70, true); k.puff(DOOR + 12, 70, true); yield 0.2; V.y = 0; V.airborne = false; k.play(V, 'slam', 0.26, 1, 4); sfx('hit', 0.5); sfx('land', 0.6); k.shake(4); k.puff(DOOR + 30, 90, true); V.skid = 0.3; k.go(V, DOOR + 32, 0.3); k.play(P, 'stand'); yield 0.44;
    // back, by one hand. Two pulls
    k.play(V, 'nd_crawl'); cam(S, 1.45, DOOR - 26, 4); yield 0.24; walk(S, P, DOOR - 54, 26);
    for (i = 0; i < 3; i++) { k.go(V, V.x - 13.4, 0.24, k.eIO); sfx('stone', 0.6 + i * 0.05, 0.5); k.spark(tip(V).x, -1, 4, -PI / 2, 1.6, 90, 23, 18); k.puff(V.x - 6, -20, false); sfx('step', 0.5, 0.5); yield 0.26; if (i < 2) yield 0.24; }
    k.play(V, 'nd_beg'); sfx('clang', 1.3, 0.25); sfx('step', 0.42, 0.7); cam(S, 1.6, DOOR - 32, 3); yield 0.3; while (P.mt < P.md) yield 0.02; k.play(P, 'stand'); yield 0.3;
  };

  // ================================================================ BREAK: red
  N.break = function* (S) {
    var k = S.kit, P = S.P, V = S.V, Q, i, p; start(S); clean(S); Q = hang(S);
    // the sole of your boot, first
    k.go(P, V.x - 35, 0.2, k.eIn); k.cut(P, 'bigboot', 0.24); cam(S, 1.5, DOOR - 6, 8); sfx('whoosh_s', 0.7); yield 0.24; V.white = 40; V.hurt = 0.2; sfx('hit', 0.6); sfx('shove', 0.6); k.shake(4); k.hold(0.08); k.play(V, 'launch', 0.2); k.hop(V, DOOR + 26, 7, 0.24); yield 0.22; V.y = 0; V.airborne = false;
    // to the other leaf; he sees what you are going to do
    k.play(P, 'dash', 0.3); sfx('dash', 0.8); tw(P, 'x', px(Q, DOOR + 42) + 13, 0.4, 'io'); k.play(V, 'slam', 0.2, 1, 3); k.shake(2); yield 0.24; Q.vin = V.x - px(Q, DOOR); Q.out = true; V.hidden = true; k.play(V, 'nd_reach', 0.3, 0, 0); yield 0.16; P.flip = true; k.play(P, 'nd_shut', 0.12, 0, 0); sfx('stone', 0.4, 0.8); yield 0.14;
    // ONE: quick. His arm comes in under it
    Q.lean = P.x - px(Q, DOOR + gapNow(S)); tw(Q, 'lean', 16, 0.2); leaf(S, 9, 0.22, 'in'); k.play(P, 'nd_shut', 0.2, 0, 1); k.play(V, 'nd_reach', 0.16, 0, 1); tw(Q, 'vin', 11, 0.16, 'out'); cam(S, 1.4, DOOR, 9); yield 0.22; Q.fist = 1; Q.shiver = 2; bang(S, 1); p = pt(V, 11); p.x -= Q.reach; k.play(V, 'nd_reach', 0.1, 2, 2);
    Q.sword = { x: p.x - 3, y: p.y, a: PI }; tw(Q.sword, 'x', p.x - 34, 0.5, 'out'); tw(Q.sword, 'a', PI + 0.5, 0.5, 'out'); tw(Q.sword, 'y', 7, 0.3, 'in'); k.spark(p.x - 20, -2, 12, PI, 0.9, 220, 23, 20);
    dye('break', DOOR - 14, -4, 0.13, 0.7); run(S, Q, 1, DOOR - 6, 120, 1.6); drip(Q, 1, p.x + 6, -8, 9, -60, -90, 2); leaf(S, 13, 0.16, 'out'); yield 0.3; sfx('clang', 1.1, 0.4); yield 0.3;
    k.play(V, 'nd_reach', 0.3, 3, 3); Q.fist = 0.3; Q.shiver = 0.6; yield 0.5;                                    // he looks up at you through the gap
    // TWO: slow, and near. You only lean, and it goes on for as long as you want it to
    near(S, DOOR - 2); k.play(P, 'nd_shut', 1, 1, 2); leaf(S, 5, 1.35, k.eJerk); spread(0.3, 1.7, 'io'); Q.shiver = 2.4; Q.fist = 0.9; Q.marks.push({ x: pt(V, 11).x - Q.reach - 6, w: 0 });
    for (i = 0; i < 3; i++) { sfx('guard_break', 0.42 - i * 0.05, 0.55 + i * 0.12); sfx('stone', 0.5 - i * 0.06, 0.6); k.shake(1.5 + i * 0.6); V.hurt = 0.1; k.play(V, 'nd_reach', 0.14, i & 1 ? 3 : 2, i & 1 ? 3 : 2); tw(Q, 'vin', 11 + (i + 1) * 1.6, 0.3, 'io'); tw(Q.marks[0], 'w', 5 + i * 4, 0.3, 'out'); drip(Q, 1, DOOR - 6, -6, 4, -30, -40, 2); buzz([20]); yield 0.45; }
    run(S, Q, 1, DOOR - 10, 190, 1.4); yield 0.2;
    // you step back, and it gives. His hand is open. Nothing is heard
    cam(S, 1.4, DOOR + 4, 9); S.st.cam.zt = 1.6; Q.lean = null; k.play(P, 'guard', 0.3, 0, 0); tw(P, 'x', P.x + 28, 0.4, 'io'); leaf(S, 9, 0.5, 'out'); Q.shiver = 0; k.play(V, 'nd_reach', 0.5, 4, 4); tw(Q, 'fist', 1, 0.5, 'io'); tw(Q, 'reach', 12, 0.5, 'io'); yield 0.95;
    // THREE: all of you, at a run
    k.play(P, 'dash', 0.16); tw(P, 'x', px(Q, DOOR + 9) + 13, 0.17, 'in'); sfx('dash', 0.6); yield 0.17; k.play(P, 'nd_shut', 0.05, 2, 2); Q.lean = 13; leaf(S, 1.2, 0.04, 'in'); yield 0.05; bang(S, 3); k.play(V, 'nd_reach', 0.08, 5, 5); Q.fist = 1; drip(Q, 1, DOOR - 8, -8, 22, -120, -150, 2.4);
    spread(1, 1.3, 'out'); run(S, Q, 1, DOOR - 10, 320, 1); cam(S, 1.25, DOOR - 28, 3); yield 0.5; tw(Q, 'fist', 0.35, 0.7, 'io'); yield 0.7;
    // the hand is drawn out, and the gate falls shut without anybody's help
    tw(Q, 'reach', -26, 0.5, 'in'); sfx('stone', 0.8, 0.35); yield 0.5; Q.fist = null; leaf(S, 0, 0.12, 'in'); yield 0.12; Q.out = false; Q.lean = null; V.hidden = true; sfx('land', 0.5, 0.8); sfx('tick', 0.5, 0.7); k.play(P, 'stand'); yield 0.5; walk(S, P, DOOR + 4, 26); yield 0.4; k.play(P, 'stand'); P.flip = true; cam(S, 1.2, DOOR - 38, 1.6); yield 0.7;
    ST.set('break', 1); yield* hook(S, 'break');
  };
  // CUT in: at twice the size the place comes along, whole (lens7.js)
  function near(S, x) { var c = S.st.cam; c.zf = 1.7; c.zt = 2; c.punch = 0.1; c.hold = c.foc = x; c.look = 0; c.fast = 9; }
  function bang(S, w) {
    var k = S.kit; sfx('guard_break', 0.62 - w * 0.06); sfx('hit', 0.6 - w * 0.06); sfx('slam', 0.7 - w * 0.08, 0.9); if (w > 2) { sfx('door_burst', 0.45); sfx('big_bell', 0.45, 0.9); sfx('final_blow', 0.6, 0.6); }
    S.V.hurt = 0.3; k.shake(3 + w * 1.4); k.kick(-3 * w, 3, 0); k.hold(0.08 + w * 0.05); k.blood(DOOR - 8, -7, 5 + w * 5, PI); k.spark(DOOR, -30, 6 + w * 3, PI, 3, 160, 23, 18); k.puff(DOOR - 16, -60, true); k.puff(DOOR + 16, 60, true); buzz([30 + w * 20]);
  }

  // ================================================================ the hand: the same beginning for the two that need one
  function* hand(S) {
    var k = S.kit, P = S.P, V = S.V, t; t = walk(S, P, V.x - 38, 34); cam(S, 1.75, DOOR - 26, 3); yield* steps(S, P, t, 2, 0.6); k.halt(P); P.x = V.x - 38; P.flip = false; V.flip = true; S.st.top = 'p'; k.play(P, 'offhand'); k.play(V, 'takehand'); yield 0.64; sfx('bow', 0.8, 0.6); sfx('land', 1.2, 0.4); yield 0.5; sfx('step', 0.5, 0.6); yield 0.56;
  }
  // ================================================================ LETUP: gold
  N.letup = function* (S) {
    var k = S.kit, P = S.P, V = S.V, Q, i, t, x; start(S); clean(S); Q = hang(S); yield* hand(S);
    // past you, into the dark; you shut the day out with one hand
    S.st.top = 'r'; cam(S, 1.15, 308, 2.4); walk(S, V, 262, 52); t = walk(S, P, DOOR - 12, 52); sfx('step', 0.6, 0.6); yield t; k.play(P, 'pushaside', 0.6, 0, 3); leaf(S, 0, 0.75, 'in'); yield 0.2; sfx('step', 0.6, 0.5); yield 0.55; sfx('shove', 0.5, 0.8); sfx('land', 0.4, 0.8); k.shake(2); S.o.snuffed = true; sfx('gust', 0.8, 0.7); while (V.mt < V.md) yield 0.02;
    // steel on stone, and there is fire
    cam(S, 1.25, 252, 3); k.play(V, 'stand'); yield 0.16; k.cut(V, 'nd_strike', 0.3); yield 0.24; for (i = 0; i < 5; i++) k.spark(V.x - 14, -14 - i * 11, 6, -PI / 2, 1.4, 170, 23, 21); sfx('clang', 1.5, 0.7); sfx('draw', 1.3, 0.5); yield 0.08; k.hold(0.05); Q.torch = 1; light(S, Q, 0); dye('letup', CROWN[0], -62, 0.15, 0.9); yield 0.5;
    // down the nave with it. He does not stop; they catch as he passes
    for (i = 1; i < 3; i++) { x = CROWN[i] + 9; t = walk(S, V, x, 64, 'nd_torch'); cam(S, 1.25, x + 24, 3); if (i === 1) walk(S, P, 178, 56); yield* steps(S, V, t, 3, 0.58, 0.45); light(S, Q, i); spread(i === 1 ? 0.36 : 1, i === 1 ? 1.2 : 2.2); k.punch(0.05); }
    t = walk(S, V, 96, 40, 'nd_torch'); yield t; while (P.mt < P.md) yield 0.02; k.play(P, 'stand'); k.play(V, 'nd_torchstand'); yield 0.12; V.flip = false; cam(S, 1.25, 134, 3); sfx('step', 0.6, 0.5); yield 0.45;
    tw(Q, 'torch', 0, 0.3); sfx('gust', 1.6, 0.4); k.play(V, 'sheathe7', 1); yield 0.5; k.play(P, 'sheathe7', 1); sfx('sheathe', 0.8, 0.8); yield 0.5; k.play(V, 'nd_bow'); yield 0.5; k.play(P, 'nd_rest'); sfx('bell', 1.2, 0.4); yield 1.0;
    S.o.snuffed = false; S.o.passed = 5; for (i = 0; i < 3; i++) if (S.o.broken[3 - i] < 2) Q.flame[i] = 0; k.play(V, 'nd_rest'); ST.set('letup', 1); yield* hook(S, 'letup');
  };
  function light(S, Q, i) { var k = S.kit, y = S.o.broken[3 - i] > 1 ? -14 : -64, j; Q.flame[i] = S.st.clock; run(S, Q, 2, CROWN[i], 30, 1.4, y + 2); run(S, Q, 2, CROWN[i], 150, 1.8); sfx('ember', 0.9 + i * 0.12, 0.8); sfx('bell', 0.9 + i * 0.16, 0.35); for (j = 0; j < 3; j++) k.burst('ember', CROWN[i] - 12 + j * 12, y - 6, 4, -PI / 2, 1.6, 0.9); }

  // ================================================================ BETRAY: violet
  N.betray = function* (S) {
    var k = S.kit, P = S.P, V = S.V, Q, i, p, t; start(S); clean(S); Q = hang(S); yield* hand(S);
    // it begins as mercy does: a little gold where the hands are. And he puts his sword away
    dye('letup', V.x - 20, -23, 0.085, 1.6); cam(S, 1.95, DOOR - 26, 2.4); sfx('bell', 1.1, 0.3); k.play(P, 'offhand', 0.1, 5, 5); k.play(V, 'nd_trust'); yield 0.72; sfx('sheathe', 0.8, 0.7); yield 0.9; yield 0.75;
    // steel
    k.cut(P, 'nd_stab', 0.13); yield 0.13; ST.k = 0; k.play(V, 'nd_gut'); V.white = 50; V.hurt = 0.35; k.silhouette(3); k.hold(0.24); k.shake(5); k.kick(5, 0, 0); k.punch(0.12); sfx('hit', 0.45); sfx('draw', 0.6); sfx('deathblow', 0.7, 0.8); buzz([60]); k.line(V.x - 30, -18, V.x + 46, -23, 3, 0.3, 23, 30); yield 0.04;
    dye('betray', V.x + 6, -20, 0.11, 0.9); run(S, Q, 3, V.x + 4, 130, 2.6); drip(Q, 3, V.x + 10, -22, 16, 120, -80, 3); k.play(P, 'nd_stab', 0.1, 2, 2); Q.wound = S.st.clock;
    for (i = 0; i < 6; i++) { yield 0.17; drip(Q, 3, V.x + 2, -18, 3, 10, 10, 3); if (i === 3) { sfx('step', 0.4, 0.5); spread(0.24, 1.4, 'io'); } }      // he looks up from the blade. He has not let go of you
    // out of him, and he out of the gate. All you still have hold of is the scarf
    sfx('yank', 0.8); Q.wound = 0; k.play(P, 'nd_keep', 0.12, 0, 0); k.play(V, 'nd_fall', 0.5); tear(S); Q.scarf = { tied: true, wind: 160 }; p = V.x; k.go(V, DOOR + 44, 0.62, k.eOut); k.lift(V, -9, 0.2); V.hurt = 0.1; drip(Q, 3, p, -20, 18, 60, -110, 3); spread(1, 2, 'out'); run(S, Q, 3, p, 330, 1.6); cam(S, 1.5, DOOR - 14, 5); yield 0.16;
    Q.scarf.tied = false; sfx('screen_cut', 1.4, 0.5); sfx('whoosh_f', 0.7); k.shake(3); Q.scarf.k[8].ox -= 5; yield 0.05; V.sink = true; k.lift(V, 64, 0.5, k.eIn); yield 0.5; V.hidden = true; V.sink = false; V.y = 0; k.halt(V); V.airborne = false; sfx('land', 0.4, 0.5);
    leaf(S, 22, 2, 'io'); sfx('gust', 0.7, 0.7); Q.scarf.wind = 330; yield 0.5; k.play(P, 'nd_keep'); cam(S, 1.7, DOOR - 32, 1.8); yield 1.3; Q.scarf.wind = 190; yield 0.4;
    ST.set('betray', 1); yield* hook(S, 'betray');
  };

  // ================================================================ the next time
  function* fade(S, a, b, sec) { for (var i = 0; i <= 5; i++) { S.kit.black(a + (b - a) * i / 5); yield sec / 5; } }
  function* hook(S, deed) { var q = ''; try { q = window.location.search || ''; } catch (e) { q = ''; } if (/[?&]after\b/.test(q)) { yield 1; yield* N.after(S, deed); } }
  // from: 0 as the last scene left it. x the middle of the picture, w half the way between them
  function scene(S, x, a, b) { var k = S.kit, o = S.o, Q; S.V.sink = false; R.NightSets.place(S, x, 38); k.black(1); start(S); clean(S); Q = hang(S); o.doors = o.turn = 0; o.snuffed = false; S.P.x = S.P.px = a; S.V.x = S.V.px = b; S.P.flip = false; S.V.flip = true; S.st.cam.foc = x; k.play(S.P, 'stand'); k.play(S.V, 'stand'); return Q; }
  function follow(S, dx) { ST.x = S.V.x + dx; }      // the colour goes where he goes: it is on him
  function* go(S, t, dx, f) { while (t > 0) { yield 0.02; t -= 0.02; if (dx !== null) follow(S, dx); if (f) f(); } }
  N.after = function* (S, deed) {
    yield* fade(S, 0, 1, 0.35);
    if (deed === 'break') yield* tied(S); else if (deed === 'letup') yield* waits(S); else yield* lies(S);
    ST.set(deed, ST.k);
  };
  // you eat. He comes with his hand tied to his chest and gives you nothing to read; what he does is no blow that you know
  function* tied(S) {
    var k = S.kit, P = S.P, V = S.V, Q = scene(S, 214, 176, 300), t, i, m; S.o.passed = 3; ST.set('break', 0.13); ST.y = -26; follow(S, 2); Q.tied = true; Q.bread = 1; k.play(P, 'nd_eat'); k.play(V, 'nd_tied'); cam(S, 1.3, 210, 6); t = walk(S, V, 236, 36, 'nd_tiedwalk'); yield* fadeIn(S, 2);
    for (i = 0; i < 2; i++) { yield* go(S, 0.3, 2); sfx('crack', 1.6, 0.3); Q.bread -= 0.35; sfx('step', 0.45, 0.5); k.burst('ash', P.x + 8, -24, 2, PI / 2, 1, 0.5); yield* go(S, 0.26, 2); } Q.bread = 0; sfx('heal', 1, 0.6);
    // he stands there. You try one guard against him, and another
    k.play(P, 'tell_G', 0.2, 0, 2); yield* go(S, 0.42, 2); k.halt(V); k.play(V, 'nd_tied'); cam(S, 1.5, 202, 3); k.play(P, 'tell_S', 0.18, 0, 2); k.go(P, P.x - 6, 0.2); sfx('step', 0.7, 0.4); yield* go(S, 0.4, 2); k.play(P, 'tell_G', 0.2, 0, 3); yield* go(S, 0.42, 2);
    // you strike first. He goes under it with his shoulder, the blade comes up from behind his back
    k.cut(P, 'strike', 0.2); k.go(P, V.x - 40, 0.2, k.eIn); m = V.x; k.play(V, 'nd_tiedcut', 0.2, 0, 0); k.go(V, m + 9, 0.16, k.eOut); sfx('swing', 1, 0.6); yield* go(S, 0.2, 2); k.arc(P, 0, 28, 1); sfx('whoosh_s', 0.9); yield* go(S, 0.1, 2);
    k.play(V, 'slide', 0.2, 1, 2); k.go(V, P.x + 24, 0.13, k.eIn); yield* go(S, 0.13, 2); sfx('shove', 0.6); sfx('hit', 0.8, 0.7); P.hurt = 0.1; k.shake(3); k.play(P, 'stagger', 0.2); k.go(P, P.x - 15, 0.16); k.hold(0.05); k.cut(V, 'nd_tiedcut', 0.12); yield* go(S, 0.12, 2);
    P.white = 40; P.hurt = 0.2; k.impact(1, 1, 18, 1); k.hold(0.14); k.shake(6); k.slash(V.x - 20, -26, 34, PI - 0.4, 1, 8, 1, 1); k.blood(P.x, -22, 14, PI); sfx('hit', 0.6); sfx('cut_big', 0.8); k.play(P, 'launch', 0.3); k.hop(P, P.x - 52, 18, 0.36); P.land = 'tumble'; P.trail = 0.3; cam(S, 1.3, P.x - 14, 5); yield* go(S, 0.7, 2);
    k.play(V, 'nd_tied'); k.play(P, 'sink', 0.6, 2, 5); yield* go(S, 0.6, 2); t = walk(S, V, V.x - 14, 20, 'nd_tiedwalk'); yield* go(S, t, 2); k.play(V, 'nd_tied'); yield* go(S, 0.7, 2);
  }
  // he was there before you, with the candles. He greets you with the blade, and the blow he shows is the blow he throws
  function* waits(S) {
    var k = S.kit, P = S.P, V = S.V, Q = scene(S, 214, 128, 236), t, i; S.o.passed = 5; for (i = 0; i < 3; i++) if (S.o.broken[3 - i] > 1) Q.flame[i] = 0.01; ST.set('letup', 0.2); ST.x = 246; ST.y = -50; run(S, Q, 2, 246, 30, 0.1, -60); run(S, Q, 2, 246, 130, 0.1); V.flip = false; k.play(V, 'nd_rest'); cam(S, 1.35, 206, 6); t = walk(S, P, 178, 40); yield* fadeIn(S);
    yield* steps(S, P, t - 0.6, 2, 0.66, 0.5); k.play(V, 'draw7', 0.8); V.flip = true; sfx('draw', 0.9, 0.6); k.halt(P); k.play(P, 'stand'); yield 0.75;
    k.play(V, 'nd_salute'); cam(S, 1.6, 208, 3); sfx('whoosh_f', 1.2, 0.3); yield 0.3; sfx('bell', 1.3, 0.4); k.spark(V.x - 10, -64, 5, -PI / 2, 1.2, 60, 23, 21); yield 0.42; k.play(P, 'nd_salute', 1); yield 0.95;
    // the known one, honestly shown; you have the answer
    k.play(V, 'tell_S', 0.4, 0, 3); k.go(V, 226, 0.4, k.eIO); sfx('step', 0.6, 0.6); yield 0.4; k.play(P, 'guard', 0.16, 0, 1); yield 0.3; k.cut(V, 'strike', 0.1); k.go(V, P.x + 43, 0.1, k.eIn); V.trail = 0.1; yield 0.1; k.play(P, 'lock', 0.1); k.arc(V, 0, 32, 1); k.spark(P.x + 16, -28, 22, -PI / 2, 3.4, 260, 23, 21); k.ring(P.x + 16, -26, 30, 1, 0.24, 23, 4); sfx('clash_g', 0.9); sfx('clang', 1.2, 0.7); k.shake(4); k.hold(0.12); k.burst('ember', P.x + 16, -28, 10, -PI / 2, 2.4, 1.4); k.play(V, 'lock', 0.1); yield 0.45;
    k.play(P, 'skid', 0.3); k.play(V, 'skid', 0.3); cam(S, 1.45, (P.x + V.x) / 2, 4); k.go(P, P.x - 16, 0.34); k.go(V, V.x + 17, 0.34); P.skid = V.skid = 0.3; sfx('dash', 1.1, 0.5); yield 0.4; k.play(P, 'idle', 0.2); k.play(V, 'nd_salute', 0.3, 2, 3); yield 0.9;
  }
  // he drags himself in, and the violet comes with him. The stance is the one in your file. The blow is not
  function* lies(S) {
    var k = S.kit, P = S.P, V = S.V, Q = scene(S, 214, 166, 296), t, i, d = 0; S.o.passed = 2; ST.set('betray', 0.11); ST.y = -20; follow(S, 0); tear(S); Q.scarf = { tied: false, wind: -60 }; Q.belt = true; cam(S, 1.3, 208, 6); t = walk(S, V, 224, 32, 'nd_limp'); yield* fadeIn(S, 0);
    function leak() { if ((d += 0.02) > 0.13) { d = 0; drip(Q, 3, V.x - 2, -22, 2, 6, 6, 9); } }
    for (i = 0; i < 3; i++) { sfx('step', i & 1 ? 0.5 : 0.38, 0.6); if (i === 1) k.play(P, 'idle', 0.2); yield* go(S, (t - 0.3) / 3, 0, leak); } k.halt(V); k.play(V, 'nd_sore'); yield* go(S, 0.3, 0, leak);
    // he straightens for it, he lifts the blade over his shoulder: this you know
    cam(S, 1.65, 200, 3); k.play(V, 'tell_S', 0.5, 0, 3); sfx('swing', 0.7, 0.5); yield* go(S, 0.42, 0, leak); k.play(P, 'guard', 0.16, 0, 1); sfx('guard_up', 1, 0.7); yield* go(S, 0.5, 0, leak);
    // the arm comes over - and stops. It was never a strike. Low, from the other side, under your guard
    k.play(V, 'strike', 0.16, 0, 1); k.go(V, V.x - 7, 0.12, k.eIn); sfx('swing', 1.2, 0.5); yield* go(S, 0.17, 0); k.play(P, 'guard', 0.1, 2, 2); yield* go(S, 0.1, 0); k.halt(V); k.cut(V, 'feint', 0.17); k.go(V, P.x + 38, 0.17, k.eIn); V.trail = 0.16; yield* go(S, 0.17, 0);
    P.white = 40; P.hurt = 0.3; k.silhouette(3); k.hold(0.2); k.shake(6); k.line(P.x + 34, -12, P.x - 40, -22, 4, 0.35, 23, 30); k.blood(P.x, -18, 14, PI); drip(Q, 3, P.x + 6, -16, 12, -80, -60, 4); sfx('hit', 0.5); sfx('lie', 0.8, 0.8); sfx('cut_big', 0.7); buzz([50]); k.play(P, 'hit', 0.2); yield 0.04; k.play(P, 'launch', 0.3); k.hop(P, P.x - 40, 12, 0.32); P.land = 'tumble'; cam(S, 1.35, P.x - 1, 5); yield* go(S, 0.6, 0);
    // it cost him, too
    k.play(V, 'nd_sore'); drip(Q, 3, V.x, -20, 9, 20, 20, 9); k.play(P, 'sink', 0.6, 2, 5); sfx('step', 0.4, 0.6); yield* go(S, 1.5, 0, leak);
  }
  function* fadeIn(S, dx) { for (var i = 4; i >= 0; i--) { S.kit.black(i / 5); if (dx !== undefined) follow(S, dx); yield 0.07; } }
})(globalThis.RIVAL = globalThis.RIVAL || {});
