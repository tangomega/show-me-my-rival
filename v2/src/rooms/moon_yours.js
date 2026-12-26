// The Blood Moon: the blows YOU land on him. He weighs nothing, you do; so every blow is a way to use his body, his scarf, his shadow or his moon against that.
//   S shinup (up his leg), millstone (h, you hold him and fall)   G springboard (he throws you himself), shadowpin (h, your sword through his shadow)
//   F petals (the flowers in his mask), carousel (h, round him on his scarf)
//   last blows: S twospecks (one cut, and the moon goes in two), G giveback (you throw him against the moon), F untied (you cut him loose from his shadow, and he falls upwards)
// The words used here are explained in moon_place.js. In the far view (S.o.far) only MK.flash, MK.streak and what is drawn with MK.at is right.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7 || !R.Rig7.BODY.moon7) return;
  var F = R.Fort, H = F.H, G = R.Rig7, M = Math, PI = M.PI, P7 = R.Pal.R7, INK = P7.night[0], BONE = P7.bone[5], RED = [P7.cloth[4], P7.cloth[3], P7.cloth[4], P7.cloth[2]], MK = null, LO = null;

  // ---------------------------------------------------------------- clips of your own
  function clip(n, dur, o, list) { o.quiet = true; G.clip(n, dur, o); G.POSE.player[n] = list; }
  clip('my_hang', [200, 200], { loop: true, fast: 0.12 }, [                        // both hands over your head, all of you hangs from them
    { h: [-3, 12], n: [1, 20], b: 0.6, f: [-6, 2], g: [-11, 5], a: [7, 31], s: 100, u: [1], r: 18 },
    { h: [-1, 11.6], n: [1, 20], b: 0.3, f: [1, 1], g: [-8, 2], a: [7, 31], s: 100, u: [1], r: 14 }]);
  clip('my_stomp', [90, 260], { fast: 0.04 }, [                                     // knees up, then both heels
    { h: [-3, 13], n: [0, 22], b: -1, f: [5, 9], g: [2, 8], a: [-9, 20], s: 200, o: [8, 25], fg: 1, r: -14 },
    { h: [-2, 11.5], n: [-4, 20], b: 0.6, f: [2, 0], g: [-1, 0], a: [-14, 22], s: 190, o: [9, 27], fg: 1, r: -18 }]);
  clip('my_plant', [70, 90, 400], { contact: 1, snap: [0.5, 0.6, 0], fast: 0.03 }, [  // the sword goes straight down before you, with everything you have on top of it
    { h: [0, 12], n: [1, 21], b: 0.4, f: [5, 0], g: [-5, 0], a: [8, 27], s: -90, u: [1], r: 10 },
    { h: [-3, 7], n: [4, 13.6], b: -2, f: [5, 0], g: [-8, 0], a: [10, 12], s: -90, u: [1], r: -16 },
    { h: [-3.6, 6.6], n: [3.6, 13], b: -2, f: [5, 0], g: [-8, 0], a: [10, 11.4], s: -90, u: [1], r: 16 }]);

  // ---------------------------------------------------------------- small tools
  function tall() { return M.max(-1, R.MoonBody.tall); }
  function up(k) { if (LO && LO === MK.S.P) return k * 0.55; var t = tall(); return k * (t < 0 ? 1 + t * 0.42 : 1 + t * 0.27); }        // a height on the body that is hit: knee 20, shoulder 46, hood 62. He can do your blows too (moon_his.js, again): then that body is yours
  function* over(sec, f) { var t = 0; while (t < sec) { yield 0.016; t += 0.016; f(M.min(1, t / sec)); } }
  function sq(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(h))); }
  function thread(g, a, b, w, col, slack, t) {                                      // from a to b, both [column, row]
    var n = M.max(4, M.ceil(M.max(M.abs(b[0] - a[0]), M.abs(b[1] - a[1])))), i, u, s; for (i = 0; i <= n; i++) { u = i / n; s = M.sin(u * PI); sq(g, col[(i >> 2) % col.length], a[0] + (b[0] - a[0]) * u + M.sin(u * 11 - t * 24) * s * M.min(3, slack * 0.2), a[1] + (b[1] - a[1]) * u + s * slack, w, w); }
  }
  function rope(S, q) {                                                             // his scarf in your hands. q: { on, sl: slack, hx, hy: your hand }
    S.fx.front.push(function (g, ox, fy, t) { if (!q.on) return; var P = S.P, V = S.V, s = P.flip ? -1 : 1, far = (S.o.far || 0) > 0.4, a = MK.at(P.x + s * q.hx, P.y - q.hy), b = MK.at(V.x + (q.nx || 0), V.y - up(q.ny || 47)); if (!far) thread(g, [a[0] - 1, a[1] + 1], [b[0] - 1, b[1] + 1], 4, [INK], q.sl, t); thread(g, a, b, far ? 1 : 3, RED, q.sl * (far ? 0.4 : 1), t); });
  }
  function sign(S, k) { if (S.o.sign === k) MK.slice(S, 'p', k); }                    // whoever lands the shown kind cuts it out of the moon
  function begin(S, L) { MK = R.MoonKit; LO = L; return S.kit; }
  function bare(S) { S.o.hush = 1; }                                                 // the scar goes: a last blow needs the whole moon
  function still(S, a) { S.kit.halt(a); a.airborne = false; a.land = ''; }
  function thump(S, x, v) { var k = S.kit; k.ring(x, 0, 30 + 34 * v, 0.2, 0.3, 11, 4); k.shake(2 + 3 * v); k.kick(0, 3 + 5 * v); MK.touch(S, x, 0.9 + v, 8 + M.round(20 * v)); }
  // he has no weight: thrown, he drifts, his feet just over the flowers, and is down at once
  function* drift(S, L, x, sec, h0, clipName) { var k = S.kit; k.play(L, clipName || 'undone', sec); k.go(L, x, sec, k.eOut); k.lift(L, -h0, sec * 0.45, k.eOut); L.airborne = false; yield sec * 0.45; k.lift(L, -h0 * 0.8, sec * 0.4, k.eLin); L.airborne = false; yield sec * 0.4; k.lift(L, 0, sec * 0.15, k.eIn); L.airborne = false; yield sec * 0.15; still(S, L); L.y = 0; MK.touch(S, L.x, 0.8, 5); }
  // the cloak with nobody in it. a: how far it leans, k 0..1 how far it has sunk together
  function husk(g, c, t, a, k) {
    var j, n = M.round(34 * (1 - k * 0.8)), w, x, e, X = c[0], Y = c[1];
    for (j = 0; j < n; j++) { e = j / n; w = 6 + e * (11 + k * 12) + M.sin(t * 7 + j * 0.5) * 1.6 * e; x = X + a * e * 14 + M.sin(t * 5 + e * 4) * 3 * e; if (e > 0.86 && j % 2) w *= 0.6; sq(g, INK, x - w, Y + 6 + j, w * 2, 1); if (j % 3) { sq(g, P7.stone[4], x - w * 0.55 + (j % 5 > 2 ? 1 : 0), Y + 6 + j, 1, 1); sq(g, P7.stone[3], x + w * 0.3, Y + 6 + j, j % 4 ? 2 : 1, 1); } }
    for (j = 0; j < 22; j++) sq(g, RED[j % 4], X + 5 + j * 1.1, Y + 6 - (1 - k) * j * 1.15 + M.sin(t * 9 - j * 0.6) * (1 + j * 0.12), 3, 2);      // his scarf comes after it
    if (k > 0.7) return; for (j = -7; j < 7; j++) { w = M.sqrt(49 - j * j) + 1; sq(g, INK, X - w, Y + j, w * 2, 1); } sq(g, P7.stone[4], X - 6, Y - 5, 5, 1); sq(g, P7.stone[4], X - 7, Y - 3, 2, 3);
    for (j = -4; j < 6; j++) { w = j > 2 ? 7 - (j - 2) : 7; sq(g, BONE, X - 4, Y + j, w, 1); } sq(g, INK, X - 3, Y, 2, 1); sq(g, INK, X + 1, Y, 2, 1);
  }

  // ================================================================ STRIKE against his FEINT

  // His long lie goes past you, and leaves a long leg standing there. Up it, over the knee and the arm, and down on the hood
  F.add('moon', 'S', 'shinup', 'p', '', function* (c, A, L, d, S) {
    var k = begin(S, L), top;
    H.near(S, 1.2); k.play(A, 'tell_S', 0.1, 0, 2); k.play(L, 'tell_F', 0.12, 0, 3); yield 0.1; k.cut(L, 'thrust', 0.13); k.go(L, A.x + d * 52, 0.14, k.eIn); yield 0.05; k.play(A, 'low', 0.08, 0, 1); yield 0.08;
    k.line(L.x - d * 18, -30, L.x - d * 86, -26, 3, 0.16); k.sfx('whoosh_f', 1.2); k.play(A, 'sprint'); k.go(A, L.x - d * 29, 0.09, k.eIn); yield 0.08;
    k.play(A, 'wallrun'); k.sfx('step', 1.2); k.lift(A, -up(22), 0.09, k.eLin); A.airborne = false; L.white = 8; k.play(L, 'caught', 0.3, 2, 3); k.kick(0, 1); yield 0.09; k.sfx('step', 1.45); k.go(A, L.x - d * 27, 0.08); k.lift(A, -up(40), 0.08, k.eLin); A.airborne = false; yield 0.08;      // the knee, the arm
    k.sfx('step', 1.7); k.play(A, 'leap', 0.07); top = -up(62) - 26; k.lift(A, top, 0.13, k.eOut); A.airborne = false; k.go(A, L.x - d * 26, 0.13); k.play(L, 'mn_look', 0.3, 0, 1); H.near(S, 1.05); yield 0.1; k.pose(A, 'tell_S', 3); yield 0.05;                                          // he looks up at you, for once
    k.cut(A, 'aerial', 0.07); k.go(A, L.x - d * 29, 0.07, k.eIn); k.lift(A, -up(44), 0.07, k.eIn); A.airborne = false; yield 0.07; k.slash(L.x - d * 6, -up(46), 36, H.rad(d, 0.7), d, 9, 1, 1); H.land(c, S, d); sign(S, 'S'); k.play(L, 'sinking', 0.16);
    k.play(A, 'kickoff', 0.12, 1, 3); yield 0.05; k.sfx('shove', 1.2, 0.7); k.play(A, 'flip', 0.36, 1, 5); k.hop(A, L.x - d * 58, 18, 0.34); A.land = 'crouchland'; k.play(L, 'crouchland', 0.3, 0, 2); thump(S, L.x, 0.3); yield 0.34; MK.touch(S, A.x, 1); k.sfx('land', 0.9, 0.6);
    k.play(L, 'mn_unfold', 0.4, 1, 3); k.go(L, L.x + d * 18, 0.4, k.eIO); yield 0.36;                                     // folded up by your weight, he has to put himself together again
  });

  // He floats up out of your cut. You go after him, and past him; and then there is somebody who has weight, holding on to him
  F.add('moon', 'S', 'millstone', 'p', 'h', function* (c, A, L, d, S) {
    var k = begin(S, L), x, m;
    H.near(S, 1.1); k.play(A, 'tell_S', 0.12, 0, 3); k.play(L, 'tell_F', 0.12, 0, 2); yield 0.12; k.cut(A, 'strike', 0.07); k.go(A, L.x - d * 30, 0.08, k.eIn); MK.touch(S, L.x, 0.8, 6); k.play(L, 'leap', 0.08); k.lift(L, -250, 0.62, k.eOut); L.airborne = false; k.go(L, L.x + d * 10, 0.7, k.eLin); yield 0.08;
    MK.mow(S, L.x - d * 18, L.x + d * 26, d); k.sfx('swing', 0.8); k.arc(A, 0, 34, 1); k.play(L, 'mn_float'); yield 0.12; k.play(A, 'crouchland', 0.14, 0, 1); yield 0.13;                                              // your cut only finds the flowers
    m = L.x; k.play(A, 'leap', 0.1); k.sfx('leap', 0.6); thump(S, A.x, 0.35); k.go(A, m + d * 2, 0.5, k.eLin); k.lift(A, -400, 0.5, k.eOut); A.airborne = false; k.lift(L, -330, 0.5, k.eOut); L.airborne = false; S.st.top = 'p'; yield* MK.far(S, 1, 0.3, m); yield 0.12; k.play(A, 'flip', 0.14, 2, 4); yield 0.08;
    k.sfx('silence', 1, 0.5); still(S, A); still(S, L); L.y = -300; A.y = -386; A.x = L.x - d * 4; MK.close(S, m, -330, 1.1); k.play(L, 'mn_look', 0.3, 0, 1); k.play(A, 'my_stomp', 0.12, 0, 1); yield 0.1; k.lift(A, -300 - up(46), 0.07, k.eIn); A.airborne = false; yield 0.07; MK.flash(S, L.x, -300 - up(50), 18); k.sfx('yank', 0.8); k.kick(0, 4); k.hold(0.05); k.play(L, 'undone', 0.3, 0, 2); k.play(A, 'ride', 0.2, 1, 3); L.flip = d > 0; k.lift(A, -324, 0.12, k.eIn); A.airborne = false; yield 0.24; MK.jumpFar(S, 1, m);
    S.fx.hook = function () { A.x = L.x - d * 3; A.y = L.y - 24; }; k.sfx('whoosh_s', 0.5); k.go(L, m + d * 14, 0.42, k.eLin); k.lift(L, -10, 0.42, k.eIn); L.airborne = false; yield 0.12; yield* MK.far(S, 0, 0.22, m); H.near(S, 1); yield 0.07;                                     // the whole height of the disc
    S.fx.hook = null; x = L.x; L.y = 0; still(S, L); still(S, A); H.land(c, S, d); sign(S, 'S'); k.play(L, 'slam', 0.3, 0, 1); A.y = -20; A.x = x - d * 4; k.play(A, 'crouchland', 0.2, 0, 1); MK.tear(S, x, 20); thump(S, x, 1.2); k.sfx('slam', 0.6); k.sfx('stone', 0.6, 0.9); H.stone(S, x, -4, 14, -d); k.hold(0.08); yield 0.2;
    k.play(A, 'flip', 0.34, 1, 5); k.hop(A, x - d * 56, 20, 0.34); A.land = 'land'; k.sfx('leap', 1.2, 0.5); yield 0.16; k.play(L, 'tumble', 0.44, 1, 4); k.go(L, x + d * 22, 0.4, k.eOut); yield 0.42;
  });

  // ================================================================ GUARD against his STRIKE

  // He mows low over the hill. You stand on the flat of it. So he throws you off, and that is the height you did not have
  F.add('moon', 'G', 'springboard', 'p', '', function* (c, A, L, d, S) {
    var k = begin(S, L), x, b;
    H.near(S, 1.15); k.play(A, 'tell_G', 0.12, 0, 2); k.play(L, 'tell_S', 0.12, 0, 3); k.go(L, A.x + d * 76, 0.14, k.eIO); yield 0.12; k.cut(L, 'slash2', 0.15); k.go(L, A.x + d * 64, 0.15, k.eIn); yield 0.05; k.play(A, 'leap', 0.06); x = L.mx1 - d * 47; k.go(A, x, 0.1); k.lift(A, -20, 0.08, k.eOut); A.airborne = false; yield 0.09;
    k.play(A, 'mn_perch', 0.1); k.lift(A, -13, 0.03, k.eIn); A.airborne = false; MK.mow(S, x - d * 24, x + d * 12, -d); k.spark(x, -12, 12, -PI / 2, 2.4, 200, 23, 22); k.sfx('clash_g', 0.8); k.play(L, 'low', 0.2, 0, 1); k.hold(0.07); k.kick(0, 4); k.shake(2.4);
    b = { on: true }; S.fx.back.push(function (g) { if (!b.on) return; var p = MK.at(x + d * 34, -24), q = MK.at(x - d * 12, -12); thread(g, p, q, 3, [INK], 0, 0); thread(g, [p[0], p[1] - 1], [q[0], q[1] - 1], 1, [BONE], 0, 0); }); yield 0.14;                                           // you stand on his sword
    k.play(L, 'uppercut', 0.16, 0, 2); k.sfx('swing', 0.6); k.lift(A, -34, 0.08, k.eIn); A.airborne = false; yield 0.07; b.on = false; k.play(A, 'flip', 0.22, 0, 3); k.go(A, L.x - d * 6, 0.26, k.eLin); k.lift(A, -up(62) - 56, 0.24, k.eOut); A.airborne = false; k.sfx('leap', 0.8); H.near(S, 1); MK.gust(S, d * -1.2); yield 0.24;
    k.pose(A, 'my_stomp', 0); k.play(L, 'mn_look', 0.2, 1, 1); k.ts(0.35); yield 0.03; k.ts(1); k.play(A, 'my_stomp', 0.08, 1, 1); k.lift(A, -up(56), 0.08, k.eIn); A.airborne = false; k.sfx('whoosh_s', 0.9); yield 0.08;
    k.line(A.x, -up(62) - 62, A.x, -up(60), 5, 0.18); H.land(c, S, d); sign(S, 'G'); k.ring(L.x, -up(58), 24, 0.5, 0.16, 23, 3); k.play(L, 'crouchland', 0.24, 0, 1); k.lift(A, -30, 0.1, k.eIn); A.airborne = false; k.sfx('slam', 1.1, 0.7); yield 0.09; thump(S, L.x, 0.6); k.play(A, 'flip', 0.36, 1, 5); k.hop(A, L.x - d * 62, 34, 0.36); A.land = 'land';
    k.play(L, 'kneel', 0.24); yield 0.36; MK.touch(S, A.x, 0.8); k.play(L, 'mn_perch', 0.2); k.go(L, L.x + d * 14, 0.24); yield 0.24;
  });

  // He hangs over you, all blade. You do not look up. You drive your sword into the thing he left on the ground
  F.add('moon', 'G', 'shadowpin', 'p', 'h', function* (c, A, L, d, S) {
    var k = begin(S, L), q = S.fx, x0 = H.cl(A.x, 70, 290), pin = x0 + d * 13, w = { on: false, k: 0 }, a;
    H.near(S, 1); k.play(A, 'tell_G', 0.2, 0, 2); k.go(A, x0, 0.2); k.play(L, 'leap', 0.1); MK.touch(S, L.x, 0.9, 8); k.sfx('leap', 0.5, 0.6); k.go(L, pin + d * 5, 0.46, k.eOut); k.lift(L, -168, 0.44, k.eOut); L.airborne = false; yield 0.14; k.play(L, 'mn_float'); yield 0.3; k.pose(L, 'tell_S', 3); k.sfx('draw', 0.7); yield 0.16;
    k.cut(L, 'aerial', 0.3); k.lift(L, -60, 0.15, k.eIn); L.airborne = false; k.sfx('whoosh_s', 0.7); k.play(A, 'my_plant', 0.16, 0, 1); yield 0.13;
    q.front.push(function (g, ox, fy, t) { if (!w.on) return; var i, b = MK.at(pin, 1), p; for (i = -1; i < 2; i++) { p = MK.at(L.x + i * 9, L.y - (L.y < -8 ? 1 : 6)); thread(g, p, b, i ? 1 : 2, [INK], w.k ? i * 5 : 0, t); } });
    w.on = true; S.o.ties = false; still(S, L); L.y = -60; k.play(A, 'my_plant', 0.3, 1, 2); k.spark(pin, -2, 10, -PI / 2, 1.4, 190, 23, 22); k.sfx('string', 0.5); k.sfx('stone', 1.2, 0.8); k.hold(0.1); k.shake(3); k.pose(L, 'aerial', 1); L.white = 10; yield 0.03;              // and he stops, a hand above your hood
    H.near(S, 1.4, pin); k.sfx('silence', 1, 0.5); a = L.x; q.hook = function (dt) { w.k = -w.k * 0.9 || 1; L.x = a + w.k; }; w.k = 2; yield 0.2; k.sfx('tick_low', 0.7); k.play(L, 'lookhands7', 0.3, 0, 2); yield 0.26;
    q.hook = null; w.k = 0; H.near(S, 1.05); k.play(A, 'heave', 0.16, 0, 2); k.sfx('yank', 0.6); k.play(L, 'flung', 0.2, 0, 4); yield* over(0.17, function (u) { var r = PI / 2 * (1 - u * u); L.x = pin + d * (5 + 58 * M.cos(r)); L.y = -60 * M.sin(r); });                                 // round, at the end of his own threads
    L.y = 0; H.land(c, S, d); sign(S, 'G'); k.play(L, 'slam', 0.3, 0, 1); k.sfx('slam', 0.7); thump(S, L.x, 1.1); MK.tear(S, L.x, 15); H.stone(S, L.x, -4, 10, d); k.hold(0.06); yield 0.24;
    k.play(A, 'land', 0.3); w.on = false; k.sfx('string', 1.4, 0.6); S.o.ties = true; k.spark(pin, -4, 6, H.rad(d, -0.8), 1, 120, 9, 8); k.go(A, L.x - d * 66, 0.3, k.eIO); k.play(L, 'getup7', 0.4, 2, 6); yield 0.4;
  });

  // ================================================================ FEINT against his GUARD

  // You cut, he guards. But the cut was for the flowers. He holds off a snowstorm, and you come out of it where he is not looking
  F.add('moon', 'F', 'petals', 'p', '', function* (c, A, L, d, S) {
    var k = begin(S, L), q = S.fx, w = { t: 0, x: A.x + d * 20, y: -8, r: 6, lag: 26, on: true }, x0 = A.x, x1 = L.x;
    H.near(S, 1.2); k.play(L, 'guard', 0.16, 0, 2); k.play(A, 'tell_S', 0.12, 0, 3); k.go(A, x0 + d * 8, 0.12); yield 0.13; k.cut(A, 'slash2', 0.08); yield 0.07; MK.mow(S, x0 + d * 8, x1 - d * 16, d); k.sfx('swing', 1.2); k.sfx('gust', 1.5, 0.7); k.arc(A, 0, 34, 0);
    q.front.push(function (g, ox, fy, t) {                          // sixty heads of flowers, each with a black edge: they have to be seen before the moon too
      if (!w.on) return; for (var i = 0; i < 46; i++) { var u = i * 2.399 + t * (5 + i % 5), r = w.r * M.sqrt((i + 1) / 46) * (0.8 + 0.3 * M.sin(t * 9 + i)), p = MK.at(w.x + M.cos(u) * r * 1.25 - d * w.lag * (i % 7) / 7, w.y + M.sin(u) * r), n = i % 3 ? 3 : 4; if (w.t > 0.42 && i % 9 < (w.t - 0.42) * 24) continue; sq(g, INK, p[0] - 1, p[1] + 1, n + 1, n - 1); sq(g, P7.bone[5], p[0], p[1], n, n - 1); sq(g, P7.bone[5], p[0] + 1, p[1] - 1, n - 2, n + 1); if (n > 3) sq(g, P7.stone[4], p[0] + 1, p[1] + 1, 2, 1); }
    });
    q.hook = function (dt) { w.t += dt; var u = M.min(1, w.t / 0.2); w.x = x0 + d * 20 + (L.x - x0 - d * 20) * u; w.y = -8 - (up(56) - 8) * M.sin(u * PI / 2); w.r = 8 + 13 * u; w.lag = 26 * (1 - u); if (w.t > 0.9) w.on = false; };
    yield 0.14; k.play(A, 'slide'); k.go(A, x1 + d * 46, 0.22, k.eLin); k.sfx('dash', 1.3, 0.7); k.play(L, 'parry', 0.16, 0, 2); yield 0.09; k.play(L, 'swept', 0.2); L.white = 8; k.sfx('whoosh_f', 1.6, 0.6); yield 0.13;                  // under it all, between his long legs
    still(S, A); A.flip = d > 0; k.play(A, 'iaidraw', 0.1, 0, 1); k.play(L, 'guard', 0.2, 1, 2); k.sfx('tick', 1.2); yield 0.12; k.cut(A, 'spincut', 0.07); k.go(A, L.x + d * 36, 0.07, k.eIn); yield 0.07;
    S.st.top = A === S.P ? 'p' : 'r'; k.slash(L.x + d * 6, -30, 34, H.rad(-d, 0), -d, 8, 0.6, 1); H.land(c, S, -d); sign(S, 'F'); L.flip = d > 0; k.play(L, 'twisted', 0.2); k.go(L, L.x - d * 6, 0.16); MK.scatter(S, L.x, -30, 24, H.rad(-d, -0.3), 200); yield 0.12;
    k.play(A, 'leap', 0.07); k.go(A, L.x, 0.13, k.eLin); k.lift(A, -up(62), 0.13, k.eOut); A.airborne = false; k.sfx('step', 1.3); yield 0.13; k.play(A, 'my_stomp', 0.1, 1, 1); k.play(L, 'crouchland', 0.2, 0, 1); k.sfx('shove', 1.4, 0.6); yield 0.06;                              // back over him, one boot on the hood
    k.play(A, 'flip', 0.3, 1, 5); A.flip = d > 0; k.hop(A, L.x - d * 58, 14, 0.3); A.land = 'land'; yield 0.1; yield* drift(S, L, x1 + d * 20, 0.46, 9, 'stagger'); A.flip = d < 0;
  });

  // Your hand closes on the end of his scarf. He jumps, to be rid of you. You go round him, and the scarf goes round him too
  F.add('moon', 'F', 'carousel', 'p', 'h', function* (c, A, L, d, S) {
    var k = begin(S, L), q = S.fx, r = { on: false, sl: 10, hx: 7, hy: 32 }, w = { n: 0 }, x0, cx, cy = -150, n = 0;
    H.near(S, 1.2); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_S', 0.12, 0, 3); k.go(A, L.x - d * 46, 0.12); yield 0.14; k.play(A, 'slide'); k.sfx('dash', 1.1); k.go(A, L.x + d * 22, 0.18, k.eLin); yield 0.1; k.play(L, 'parry', 0.16, 0, 1); yield 0.08; k.play(A, 'catch', 0.1, 0, 2); r.hx = 14; r.hy = 26; r.on = true; k.sfx('steal', 1); k.hold(0.04); yield 0.09;
    rope(S, r); x0 = L.x; cx = H.cl(x0, 80, 280); k.play(L, 'leap', 0.1); k.sfx('leap', 0.55, 0.7); MK.touch(S, x0, 1, 10); k.lift(L, cy, 0.42, k.eOut); L.airborne = false; k.go(L, cx, 0.42); yield 0.1; k.play(L, 'mn_float'); r.hx = 7; r.hy = 31; k.play(A, 'my_hang'); r.sl = 0; k.sfx('string', 0.9); H.near(S, 1);                          // he takes you with him
    yield* over(0.32, function (u) { A.x += (L.x + d * 30 * (1 - u * 0.5) - A.x) * 0.3; A.y += (L.y + 26 + 10 * u - A.y) * 0.3; });
    q.front.push(function (g) { var i, p; if (!w.n) return; for (i = 0; i < w.n; i++) { p = MK.at(L.x, L.y - up(L.clip === 'kneel' ? 15 : L.clip === 'tumble' ? 8 : 40 - i * 7) + i * (L.clip === 'kneel' || L.clip === 'tumble' ? 4 : 0)); for (var j = -6; j <= 6; j++) { var e = M.round(j * (i & 1 ? -0.3 : 0.3) + (1 - j * j / 36) * 1.6); sq(g, INK, p[0] + j, p[1] + e - 1, 1, 5); sq(g, j > 2 ? P7.cloth[2] : RED[i & 1], p[0] + j, p[1] + e, 1, 3); } } });
    still(S, L); yield* over(0.86, function (u) {                                     // twice round him: out over your own weight, up, over the top
      var a = u * u * (3 - 2 * u) * PI * 4 * 0.96 + 0.3, R0 = 54 - 9 * u, v = M.floor(a / PI); A.x = L.x + d * M.sin(a) * R0; A.y = L.y - up(47) + 31 + M.cos(a) * R0 * 0.9; A.flip = d * M.cos(a) < 0; S.st.top = M.cos(a) > -0.2 ? 'p' : 'r'; if (v > n) { n = v; w.n = M.min(3, n); k.sfx('whoosh_f', 0.7 + n * 0.16, 0.8); k.play(L, n & 1 ? 'caught' : 'twisted', 0.3); L.flip = n % 2 === (d > 0 ? 0 : 1); k.kick(d * (n & 1 ? 3 : -3), 0); }
    });
    r.on = false; S.st.top = 'p'; A.flip = d < 0; L.flip = d > 0; k.cut(A, 'kick', 0.09); k.go(A, L.x - d * 37, 0.09, k.eIn); k.lift(A, L.y - 14, 0.09, k.eIn); A.airborne = false; k.sfx('string', 1.6, 0.7); yield 0.09;                                                                             // you let go of it with both boots
    H.land(c, S, d); L.y = cy; sign(S, 'F'); k.ring(L.x - d * 6, cy - 30, 30, 1, 0.18, 23, 4); k.play(A, 'flip', 0.4, 0, 5); k.hop(A, cx - d * 60, 8, 0.44); A.land = 'crouchland'; k.play(L, 'dangle', 0.4); k.go(L, cx + d * 18, 0.34, k.eLin); k.lift(L, 0, 0.34, k.eIn); L.airborne = false; k.sfx('whoosh_s', 0.6); yield 0.34;
    still(S, L); L.y = 0; k.play(L, 'tumble', 0.2, 0, 1); k.sfx('land', 0.6); thump(S, L.x, 0.8); yield 0.24; k.play(L, 'kneel', 0.16); MK.touch(S, A.x, 0.8, 4); yield 0.24; w.n = 0; k.sfx('yank', 1.3, 0.6); k.burst('ash', L.x, -24, 10, -PI / 2, 5, 1.6); k.play(L, 'mn_unfold', 0.36, 1, 3); yield 0.32;            // bound; he has to tear himself out of his own scarf
  });

  // ================================================================ THE LAST BLOW

  // THE GREAT ONE. Each pushes off the blade of the other, higher and higher, until there are two specks and no sound
  F.on('moon', { before: function (S) { if (!S.finish) return; var o = S.settle; S.settle = function* () { S.settle = o; var k = S.kit, P = S.P, V = S.V; if (V.clip !== 'kneel') { k.play(V, V.clip === 'mn_perch' ? 'mn_perch' : 'crouchland', 0.3, 1, 2); yield 0.16; k.play(V, 'mn_perch'); } P.flip = V.x < P.x; k.play(P, 'idle', 0.2); if (M.abs(V.x - P.x) < 36) k.go(P, V.x - (V.x < P.x ? -40 : 40), 0.25, k.eIO); yield 0.3; }; } });
  F.add('moon', 'S', 'twospecks', 'p', 'hz', function* (c, A, L, d, S) {
    var k = begin(S, L), q = S.fx, m = H.cl((A.x + L.x) / 2, 120, 240), i, s, y, h = { on: false, x: 0, y: 0, a: 0, k: 0 }, sh = { r: 0, cut: false };
    d = 1; A.flip = false; L.flip = true;
    q.front.push(function (g, ox, fy, t) {
      var p, j, w, n, e; if (sh.cut) { sq(g, INK, 0, 0, 180, R.Engine.H); return; }          // between two cameras: one black drawing
      if (sh.r > 0) { p = MK.at(m - 16, 26); for (e = 0; e < 2; e++) for (j = -9; j <= 9; j++) { w = sh.r * M.sqrt(1 - j * j / 90) * (0.9 + 0.2 * R.Grit.h(j + 9, M.floor(t * 6) % 3, 12)); n = p[1] + j * sh.r * 0.036; if (e) sq(g, INK, p[0] - w, n, w * 2, 2); else { if (j % 3) { sq(g, P7.bone[3], p[0] - w - 3, n, 4, 1); sq(g, P7.steel[2], p[0] + w, n, 4, 1); } if (j === -9 || j === 9) for (w = -sh.r * 0.8; w < sh.r * 0.8; w += 3) if (R.Grit.h(w | 0, j + 9, 13) > 0.5) sq(g, R.Grit.h(w | 0, j + 9, 14) > 0.6 ? BONE : P7.steel[2], p[0] + w, n + (j < 0 ? 1 : -1) * w * w / sh.r * 0.3, 2 + R.Grit.h(w | 0, 2, 15) * 4, 1); } } }
      if (h.on) husk(g, MK.at(h.x, h.y), t, h.a, h.k);
    });
    // 1. close: your boots. The flowers bend before you jump
    bare(S); H.jump(S, 1.6, A.x + 14); k.play(A, 'crouchland', 0.4, 0, 1); k.play(L, 'tell_F', 0.4, 0, 3); k.sfx('silence', 1, 0.3); MK.gust(S, -2.4); k.sfx('gust', 0.7, 0.6); yield 0.32;
    // 2. both go up, blade against blade, and each time from the blade of the other
    H.near(S, 1, m); k.sfx('leap', 0.6); thump(S, A.x, 0.4); yield* MK.meet(S, 120, 0.26, 62);
    for (i = 0; i < 3; i++) {
      y = -130 - i * 72; s = i & 1 ? -1 : 1; k.cut(A, ['strike', 'slash2', 'spincut'][i], 0.08); k.cut(L, ['slash2', 'strike', 'aerial'][i], 0.08); k.go(A, m - s * 25, 0.08, k.eIn); k.go(L, m + s * 25, 0.08, k.eIn); yield 0.08;
      H.clang(S, m, y - 26, 0.7 + i * 0.15); k.sfx(['clash_s', 'clang', 'clash_f'][i], 0.8 + i * 0.16); S.st.top = i & 1 ? 'r' : 'p'; yield 0.05; k.play(A, 'kickoff', 0.12, 1, 3); k.play(L, 'mn_float');
      k.go(A, m + s * 46, 0.24, k.eLin); k.go(L, m - s * 46, 0.24, k.eLin); k.lift(A, y - 72, 0.26, k.eIO); k.lift(L, y - 78, 0.26, k.eIO); A.airborne = L.airborne = false; yield 0.1; k.play(A, 'air'); A.flip = s > 0; L.flip = s < 0; yield 0.15;
    }
    // 3. as far as the camera goes. Quieter each time
    MK.jumpFar(S, 1, m); k.sfx('gust', 0.5, 0.5);
    for (i = 0; i < 2; i++) {
      y = -390 - i * 50; s = i & 1 ? 1 : -1; k.cut(A, i & 1 ? 'slash2' : 'strike', 0.1); k.cut(L, 'strike', 0.1); k.go(A, m - s * 20, 0.1, k.eIn); k.go(L, m + s * 20, 0.1, k.eIn); yield 0.1; MK.flash(S, m, y - 26, 24); k.sfx('clash_s', 1.4 + i * 0.3, 0.4 - i * 0.22); yield 0.05;
      k.go(A, m + s * (60 + i * 14), 0.26, k.eOut); k.go(L, m - s * (60 + i * 14), 0.26, k.eOut); k.lift(A, y - 44, 0.26, k.eOut); k.lift(L, y - 48, 0.26, k.eOut); A.airborne = L.airborne = false; k.play(A, 'air'); k.play(L, 'mn_float'); A.flip = s > 0; L.flip = s < 0; yield 0.2;
    }
    // 4. two specks. Nothing sounds
    k.sfx('silence', 1, 1.4); k.go(A, m - 74, 0.5, k.eIO); k.go(L, m + 74, 0.5, k.eIO); A.flip = false; L.flip = true; yield 0.6;
    // 5. near: his cloak falls past you, empty. You do not look at it
    y = A.y; still(S, L); still(S, A); A.y = y; L.y = 0; A.x = m - 22; sh.cut = true; MK.close(S, m, y, 1.1); L.hidden = true; k.play(A, 'iaidraw', 0.9, 0, 1); yield 0.03; sh.cut = false; h.on = true; yield* over(0.6, function (u) { h.y = y - 120 + 235 * u; h.x = A.x + 38 + 8 * M.sin(u * 6); h.a = M.cos(u * 6) * 0.6; }); h.on = false;
    // 6. and there he is, in all his length. One cut, near
    L.hidden = false; L.x = m + 58; L.y = y - 84; MK.close(S, m, y - 26, 1.1); k.cut(L, 'aerial', 0.3); k.go(L, m + 42, 0.17, k.eIn); k.lift(L, y - 8, 0.17, k.eIn); L.airborne = false; k.sfx('whoosh_s', 0.7, 0.6); yield 0.13; S.st.top = 'p'; k.cut(A, 'slash2', 0.07); k.go(A, m - 14, 0.06, k.eIn); yield 0.05;
    S.o.whole = true; c.fire(); MK.streak(S, m - 120, y + 26, m + 120, y - 72, 'p', 9); k.sfx('screen_cut', 0.8); L.white = 60; k.hold(0.16); k.play(L, 'gutted', 0.3); k.go(A, m + 96, 0.14, k.eOut); yield 0.15;
    // far: it does not stop at him
    MK.jumpFar(S, 1, m); A.x = m + 74; A.y = y - 44; L.x = m - 20; L.y = y; k.halt(L); k.play(L, 'star', 0.4); sign(S, 'S'); yield* MK.line(S, -24, -34, 0.2, 0); k.hold(0.1); yield 0.1;
    k.sfx('big_bell', 0.5, 0.9); k.sfx('stone', 0.4, 0.8); k.play(A, 'fall'); k.play(L, 'undone'); k.lift(A, y + 190, 0.72, k.eIn); k.lift(L, y + 150, 0.72, k.eIn); A.airborne = L.airborne = false; yield* over(0.72, function (u) { S.o.line.gap = M.round(24 * u * u * (3 - 2 * u)); });                       // the halves slide
    // 7. the hill, and the two halves behind it. You come down through the picture, your shadow comes to meet you
    L.gone = true; still(S, A); still(S, L); A.x = m - 16; L.y = 0; S.o.far = 0; sh.cut = true; yield 0.03; sh.cut = false; S.st.empty = false; H.jump(S, 1, m - 6); A.hidden = A.gone = false; A.flip = false; A.y = -215; k.play(A, 'fall'); k.sfx('whoosh_s', 0.5, 0.7); k.lift(A, 0, 0.3, k.eIn); A.airborne = false; yield* over(0.28, function (u) { sh.r = 5 + 26 * u; });
    // 8. boots. The moon feels it
    still(S, A); A.y = 0; sh.r = 0; k.play(A, 'crouchland', 0.7, 0, 1); k.sfx('slam', 0.6); k.sfx('land', 0.5); thump(S, A.x, 1.3); MK.jolt(S, A.x, -4, 1.4, 0); MK.mow(S, A.x - 26, A.x + 26, 1); k.hold(0.1); yield 0.42;
    // 9. whose? Yours
    H.near(S, 1.2, m + 8); k.play(A, 'land', 0.4, 1, 2); k.sfx('sheathe', 0.8, 0.5); yield 0.4; S.o.tall = R.MoonBody.tall = -1;
    // 10. the cloak comes down after you, and there is somebody in it again. He is as small as you
    h.on = true; h.k = 0; yield* over(0.62, function (u) { h.y = -170 + 142 * u; h.x = m + 40 + 13 * M.sin(u * 7); h.a = M.cos(u * 7) * 0.9; }); yield* over(0.14, function (u) { h.k = u; h.y = -28 + 13 * u; h.a = 0; }); MK.touch(S, h.x, 0.7, 5); k.sfx('curtain_fall', 1.3, 0.5); yield 0.12;
    L.x = L.px = h.x; L.y = 0; L.gone = L.hidden = false; L.flip = true; h.on = false; k.play(L, 'mn_perch', 0.3); k.sfx('hunt_breath', 1, 0.5); yield 0.4; S.o.tall = -1;
  });

  // He comes from the rim, with the whole sky behind him. You hold it. Then he gets it back
  F.add('moon', 'G', 'giveback', 'p', 'hz', function* (c, A, L, d, S) {
    var k = begin(S, L), q = S.fx, m = H.cl(A.x, 130, 210), j = 0.6, z = bare(S), w = { on: false, s: 0.24, x: 0, y: 0, u: 0 }, cr = [], i, p, hx, hy; d = 1; A.flip = false; L.flip = true;
    H.near(S, 1); k.play(A, 'tell_G', 0.4, 0, 2); k.go(A, m, 0.3); k.play(L, 'leap', 0.1); MK.touch(S, L.x, 1, 10); k.sfx('leap', 0.45); k.go(L, m + 70, 0.7, k.eOut); k.lift(L, -590, 0.72, k.eOut); L.airborne = false; yield 0.12; k.play(L, 'mn_float'); yield* MK.far(S, 1, 0.42, m); yield 0.1;
    k.play(L, 'mn_perch', 0.2); k.sfx('silence', 1, 0.7); still(S, L); yield 0.4; MK.close(S, m + 8, 0, 1.7); L.hidden = true; k.play(A, 'tell_G', 0.3, 1, 3); k.sfx('hunt_breath', 1, 0.4); yield 0.36; L.hidden = false; MK.jumpFar(S, 1, m); k.cut(L, 'aerial', 0.5);      // how small he is up there; how small you are down here
    L.flip = true; k.sfx('whoosh_s', 0.4); k.go(L, m + 34, 0.42, k.eIn); k.lift(L, -34, 0.42, k.eIn); L.airborne = false; yield 0.16; k.play(A, 'guard', 0.12, 0, 2); yield* MK.far(S, 0, 0.24, m);
    still(S, L); L.y = -26; L.x = m + 30; k.pose(L, 'aerial', 3); k.play(A, 'deflect', 0.4, 1, 2); H.clang(S, m + 10, -36, 1.3); k.sfx('clang', 0.45); k.sfx('thunder', 0.8, 0.8); MK.tear(S, m, 24); thump(S, m, 1.4); MK.mow(S, m - 60, m + 60, 1); k.hold(0.12); A.sink = true; k.lift(A, 7, 0.1); A.airborne = false; yield 0.08;                       // up to the knees in the hill
    H.near(S, 1.35, m + 10); k.dark(0.3); q.hook = function () { j = -j; A.x = m + j; L.x = m + 30 - j; }; k.lift(A, 11, 0.6, k.eIO); A.airborne = false; for (i = 0; i < 6; i++) { k.spark(m + 14, -34, 5, -PI / 2, 2.4, 170, 23, 22); H.stone(S, m + (i & 1 ? 14 : -14), -2, 2, i & 1 ? 1 : -1); k.sfx('clash_s', 0.5 + i * 0.05, 0.4); k.shake(1.5); yield 0.1; }
    k.sfx('silence', 1, 0.6); k.dark(0); yield 0.12; q.hook = null; k.cut(A, 'heave', 0.12); k.lift(A, 0, 0.12, k.eIn); A.airborne = false; yield 0.1; A.sink = false; S.o.whole = true; H.land(c, S, d); L.y = -34; k.sfx('door_burst', 0.6); k.sfx('shove', 0.5); k.ring(m + 20, -44, 60, 1, 0.3, 23, 6); H.stone(S, m, -6, 16, 1); H.near(S, 1); k.play(L, 'launch', 0.3, 0, 3); k.lift(L, -230, 0.3, k.eOut); L.airborne = false; k.go(L, m + 24, 0.3); yield 0.16;
    // the moon is hit
    A.y = 0; still(S, A); k.play(A, 'heave', 0.6, 2, 3); L.gone = false; yield* MK.far(S, 1, 0.16, m); L.gone = true; p = MK.at(L.x, L.y); hx = 98; hy = MK.at(m, 0)[1] - 92; w.on = true;
    for (i = 0; i < 7; i++) cr.push([[-2.5, -1.5, -0.55, 0.3, 1.2, 1.9, 2.5][i], [30, 46, 24, 58, 26, 40, 20][i]]);
    q.front.push(function (g, ox, fy, t) { var n, e, u, X, Y; if (w.u > 0) {                                                       // a new hole in it, a wall round the hole, and the breaks that run out of the wall
        for (n = 0; n < cr.length; n++) { X = hx + M.cos(cr[n][0]) * 9; Y = hy + M.sin(cr[n][0]) * 8; for (u = 0; u < cr[n][1] * w.u; u++) { e = cr[n][0] + (R.Grit.h(n, u / 5 | 0, 5) - 0.5) * 2; X += M.cos(e); Y += M.sin(e); if ((X - 90) * (X - 90) + (Y - hy - 23) * (Y - hy - 23) > 6000) break; sq(g, INK, X, Y, u < cr[n][1] * 0.4 ? 2 : 1, 1); if (u % 3) sq(g, BONE, X - 1, Y + 1, 1, 1); } }
        for (n = -8; n <= 8; n++) { u = M.sqrt(81 - n * n) * 1.15; e = R.Grit.h(n + 9, 3, 8) * 2; sq(g, BONE, hx - u - e - 1, hy + n, u * 2 + e * 2 + 2, 1); } for (n = -6; n <= 6; n++) { u = M.sqrt(49 - n * n) * 1.15; e = R.Grit.h(n + 9, 4, 8) * 1.6; sq(g, P7.steel[1], hx - u, hy + n, u * 2, 1); sq(g, INK, hx - u - e * 0.5, hy + n, u * 1.5, 1); }
      } if (w.on) MK.speck(g, L, w.x, w.y, w.s); });
    L.flip = false; k.play(L, 'flung', 0.3); yield* over(0.3, function (u) { w.x = p[0] + (hx - p[0]) * u; w.y = p[1] + (hy + 3 - p[1]) * (1 - (1 - u) * (1 - u)); w.s = 0.24 - 0.08 * u; }); k.play(L, 'star', 0.2); w.u = 1; S.o.line = { a: 11, off: hy - (MK.at(m, 0)[1] - 69) - 2, k: 0.2, gap: 0 }; k.sfx('big_bell', 0.45); k.sfx('stone', 0.4); k.sfx('door_burst', 0.4, 0.8); S.o.size = 0.93; k.hold(0.12);
    sign(S, 'G'); yield* over(0.24, function (u) { S.o.line.k = 0.2 + 0.36 * u; }); S.o.size = 1; yield 0.42; k.sfx('silence', 1, 0.5); k.play(L, 'dangle', 0.4); yield* over(0.7, function (u) { w.y = hy + 3 + 62 * u * u; w.s = 0.16 + 0.06 * u; });                                                                        // stuck for a moment; then he slides down the face of it
    w.on = false; w.u = 0; S.o.far = 0; H.jump(S, 1, m + 26); A.flip = false; L.gone = L.hidden = false; L.flip = true; L.x = m + 58; L.y = -190; k.play(L, 'undone'); k.lift(L, 0, 0.26, k.eIn); L.airborne = false; k.play(A, 'land', 0.4); k.sfx('whoosh_s', 0.8); yield 0.26; still(S, L); L.y = 0; k.play(L, 'slam', 0.3, 0, 1); k.sfx('slam', 0.6); thump(S, L.x, 1.1); MK.tear(S, L.x, 14); yield* over(0.12, function (u) { S.o.line.k = 0.56 + 0.44 * u; }); S.o.line.k = 1; k.sfx('stone', 0.5); k.sfx('big_bell', 0.6, 0.6); MK.jolt(S, L.x, -40, 0.9, 0); yield* over(0.45, function (u) { S.o.line.gap = M.round(18 * (1 - M.pow(1 - u, 3))); });      // he is down, and up there the crack runs through H.near(S, 1.1, m + 26); k.play(L, 'tumble', 0.5, 2, 4); yield 0.5;
  });

  // You do not cut him. You cut what holds him to the ground
  F.add('moon', 'F', 'untied', 'p', 'hz', function* (c, A, L, d, S) {
    var k = begin(S, L), q = S.fx, r = { on: false, sl: 12, hx: 12, hy: 28 }, m, w = { on: true, u: 0 }; bare(S); d = 1; A.flip = false; L.flip = true;
    m = H.cl(L.x, 170, 230); H.near(S, 1.2); k.play(L, 'guard', 0.3, 0, 2); k.go(L, m, 0.2, k.eIO); k.play(A, 'tell_S', 0.2, 0, 3); k.go(A, m - 56, 0.2, k.eIO); yield 0.24; k.play(A, 'slide'); k.go(A, m - 24, 0.14, k.eLin); k.sfx('dash', 1.2); k.play(L, 'parry', 0.2, 0, 1); yield 0.12; k.cut(A, 'spincut', 0.08); yield 0.07;
    q.back.push(function (g, ox, fy, t) { var i, b, u; if (w.u >= 1) return; for (i = 0; i < 5; i++) { b = MK.at(m - 12 + i * 6, 2); for (u = 0; u < 13 * (1 - w.u); u++) sq(g, INK, b[0] + M.sin(u * 0.5 + t * 20 + i) * (1 + w.u * 5), b[1] - u, 1, 1); } });                                                         // the ends of the threads
    MK.mow(S, m - 32, m + 30, 1); S.o.ties = false; k.slash(m - 4, -5, 34, 0, 1, 7, 0.3, 1); k.sfx('string', 1.5); k.sfx('string', 1.9, 0.7); k.sfx('swing', 0.8); k.hold(0.08); k.play(L, 'guard', 0.4, 2, 1); yield 0.18; k.sfx('string', 0.7, 0.6); k.sfx('silence', 1, 0.6); H.near(S, 1.45, m - 6);
    k.play(L, 'sinking', 0.4, 0, 0); R.Engine.tween(w, 'u', 1, 0.7); yield 0.34; k.play(L, 'lookhands7', 0.9); k.lift(L, -14, 0.8, k.eIO); L.airborne = false; k.play(A, 'land', 0.4); k.sfx('hunt_breath', 0.8, 0.6); yield 0.6;                                                                                               // nothing hurts. He looks down: there is a hand of air under his boots
    H.near(S, 1.05, m); k.play(L, 'my_hang'); k.sfx('gust', 0.6); k.lift(L, -120, 0.7, k.eIn); L.airborne = false; k.go(L, m + 8, 0.7); MK.gust(S, 1); yield 0.24; rope(S, r); k.play(A, 'catch', 0.2, 0, 3); r.on = true; r.sl = 14; k.sfx('steal', 0.8); yield 0.4;
    k.play(L, 'undone'); R.Engine.tween(r, 'sl', 5, 0.8); k.lift(L, -470, 1.15, k.eOut); L.airborne = false; k.go(L, m + 60, 1.2, k.eIO); S.o.farX = m; yield* MK.far(S, 1, 0.7, m); k.sfx('silence', 1, 1.2); k.play(L, 'star', 0.4); yield 0.3; MK.close(S, L.x, L.y, 1.1); k.play(L, 'lookhands7', 0.5); k.sfx('hunt_breath', 1.1, 0.4); yield 0.5; MK.jumpFar(S, 1, m); k.play(L, 'mn_float'); r.sl = 9; k.go(L, m + 34, 0.7, k.eIO); k.lift(L, -480, 0.5, k.eIO); L.airborne = false; yield 0.4;      // a kite
    r.sl = 0; k.play(A, 'heave', 0.3, 0, 2); k.sfx('string', 0.4); MK.flash(S, m + 14, -20, 9); yield 0.12; k.sfx('yank', 0.5); A.flip = false; k.play(L, 'bentback', 0.3, 0, 2); k.sfx('whoosh_s', 0.5); k.go(L, m + 34, 0.46, k.eLin); k.lift(L, 0, 0.46, k.eIn); L.airborne = false; yield 0.16; yield* MK.far(S, 0, 0.24, m); H.near(S, 1, m); yield 0.06;
    still(S, L); L.y = 0; H.land(c, S, d); sign(S, 'F'); r.ny = 14; k.play(L, 'slam', 0.3, 0, 1); k.sfx('slam', 0.5); k.sfx('stone', 0.5, 0.9); MK.tear(S, L.x, 20); thump(S, L.x, 1.4); H.stone(S, L.x, -4, 16, 1); k.hold(0.12); yield 0.5;
    H.near(S, 1.2, m + 8); r.sl = 7; k.play(L, 'mn_float'); r.ny = 40; k.lift(L, -20, 0.5, k.eIO); L.airborne = false; k.sfx('hunt_breath', 1, 0.5); yield 0.42; k.play(A, 'my_plant', 0.14, 0, 1); yield 0.07; k.play(A, 'my_plant', 0.5, 1, 2); r.hx = 13; r.hy = 2; r.sl = 2; k.sfx('stone', 1.2, 0.8); k.sfx('yank', 1); k.shake(2); k.lift(L, 0, 0.12, k.eIn); L.airborne = false; yield 0.12; still(S, L); L.y = 0; k.play(L, 'kneel', 0.2); r.ny = 24; MK.touch(S, L.x, 0.9, 6); k.sfx('land', 0.8); yield 0.5; r.on = false;      // he wants to go up again. You do not let him
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
