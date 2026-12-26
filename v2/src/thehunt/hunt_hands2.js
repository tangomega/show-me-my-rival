// SHOW ME MY RIVAL 2.0 - the Hunt, stage 3, BARE HANDS: the standing exchanges. The means and everything on the ground: hunt_hands.js (T is explained there).
// Strike: fists, an arm across the throat, both feet. Guard: he takes hold of you, or you of him. Feint: round the back, under the legs, into the belly.
// He is twice your size and does not hurry back to his place. What you do to him he feels only if that kind is open (T.land decides).
(function (R) {
  'use strict';
  var PI = Math.PI, H = R.HuntHands, add = H.add;
  function rag(P, k) { P.y = 0; k.halt(P); P.airborne = false; }

  // ================================================================ STRIKE, his
  add('S', 'lariat', 'r', 'h', function* (c, A, L, d, S, T) {                    // a whole run behind one arm. You go round it like a flag round its pole
    var k = T.k, m; k.play(L, 'tell_F', 0.2, 0, 2); k.go(L, L.x + d * 6, 0.2); k.play(A, 'stalk'); k.go(A, A.x - d * 14, 0.2, k.eIO); T.cam(1, (A.x + L.x) / 2); yield 0.2; k.sfx('hunt_breath', 1, 0.6, { left: 0.1 });
    k.play(A, 'sprint'); A.trail = 0.6; k.sfx('dash', 0.6, 1); k.go(A, L.x - d * 18, 0.26, k.eIn); k.play(L, 'dash', 0.2, 0, 1); k.go(L, L.x - d * 12, 0.24, k.eIn); yield 0.12; T.step(A, 2); T.cam(1.5, L.x - d * 10, 12); yield 0.08; k.cut(A, 'lariat', 0.05); yield 0.06;
    T.top(A); T.tap(L, d, 1.2, 28); k.ring(L.x, -30, 40, 1, 0.24, 19, 4); k.sfx('final_blow', 0.9, 0.5); m = L.x; L.flip = d > 0; k.play(L, 'launch', 0.5, 1, 3); T.cam(1.25, L.x + d * 24, 9); k.go(A, A.x + d * 86, 0.5, k.eOut); L.trail = 0.4;
    yield* T.over(0.46, function (u) { L.x = L.px = m + d * 26 * u; L.y = -20 - 26 * Math.sin(u * PI) + 12 * u; L.turn = -d * PI * 2 * 1.25 * u; }); L.turn = 0; rag(L, k); L.flip = d > 0; T.hurt(c, 'slam', 14, 0, d); k.play(L, 'slam', 0.5, 1, 4); T.floor(L.x, 1.2); k.play(A, 'skid', 0.3); T.step(A, 3); yield 0.2; A.flip = d > 0; k.play(A, 'stand', 0.2); yield 0.34;
  });
  add('S', 'three', 'r', '', function* (c, A, L, d, S, T) {                      // left, right, left, and you are not allowed to fall; and then you are
    var k = T.k, i, CL = ['straight', 'pommel', 'straight', 'uppercut']; T.dash(A, L.x - d * 42, 0.18, 'sprint'); k.play(L, 'tell_F', 0.2, 0, 2); yield 0.14; T.cam(1.5, L.x - d * 6);
    for (i = 0; i < 4; i++) { k.cut(A, CL[i], 0.1 - i * 0.008); k.go(A, L.x - d * (i === 3 ? 26 : i === 1 ? 32 : 40), 0.09, k.eIn); yield 0.1 - i * 0.008; L.flip = d > 0; k.play(L, i === 0 ? 'gutted' : i === 1 ? 'bentback' : 'hit', 0.2, 0, i === 1 ? 1 : 2); T.tap(L, d, 0.4 + i * 0.22, i === 0 ? 16 : 26); k.go(L, L.x + d * 7, 0.08, k.eOut); yield 0.04 + (i === 2 ? 0.05 : 0); }
    k.play(L, 'launch', 0.4, 0, 3); k.lift(L, -46, 0.22); k.go(L, L.x + d * 8, 0.4, k.eLin); T.cam(1.25, L.x + d * 10); k.play(A, 'bigboot', 0.2, 0, 1); yield 0.24; k.lift(L, -24, 0.12, k.eIn); yield 0.08; k.cut(A, 'bigboot', 0.05); k.go(A, L.x - d * 34, 0.05); yield 0.05;
    T.cam(1, L.x + d * 26, 10); k.play(L, 'gutted', 0.2); T.hurt(c, 'launch', 78, 10, d, 1.1); k.play(L, 'flung'); L.land = 'slam'; yield 0.4; T.floor(L.x, 0.7); yield 0.2;
  });
  add('S', 'dropkick', 'r', '', function* (c, A, L, d, S, T) {                   // he lies down in the air, and both his feet arrive. You go over the ground as a flat stone goes over water
    var k = T.k, x, i; k.play(L, 'dash', 0.12); k.go(L, L.x + d * 14, 0.16); k.play(A, 'sprint'); k.go(A, L.x - d * 58, 0.2, k.eLin); k.sfx('dash', 0.7, 1); T.cam(1.25, L.x - d * 10); yield 0.2; L.flip = d > 0; k.play(L, 'land', 0.16, 0, 1); k.play(A, 'leap', 0.08); k.sfx('leap', 0.7, 1); A.trail = 0.4;
    x = A.x; yield* T.over(0.17, function (u) { if (u > 0.4 && A.clip !== 'bigboot') k.play(A, 'bigboot', 0.08, 1, 2); A.x = A.px = x + (L.x - d * 40 - x) * u; A.y = -16 * Math.sin(Math.min(1, u * 1.4) * PI / 2); A.turn = d * 0.42 * u; });
    T.top(A); k.ring(L.x - d * 6, -26, 44, 1, 0.24, 23, 4); T.hurt(c, 'skid', 20, 0, d, 1.15); T.cam(1, L.x + d * 40, 7); k.play(L, 'flung'); x = L.x; k.halt(L); k.hop(A, A.x - d * 4, 6, 0.24); A.tv = -d * 1.6; L.trail = 0.7;
    for (i = 0; i < 3; i++) { k.hop(L, L.x + d * (52 - i * 16), 22 - i * 8, 0.2 - i * 0.03); L.land = ''; yield 0.1; if (!i) { A.tv = A.turn = 0; rag(A, k); k.play(A, 'crouchland', 0.5, 1, 4); T.step(A, 4); } yield 0.1 - i * 0.03; L.y = 0; T.tap(L, d, 0.3, 4); k.puff(L.x, d * 70, true); k.scar(L.x - 10, 22, d); }
    k.play(L, 'slam', 0.3, 2, 4); k.go(L, L.x + d * 14, 0.24, k.eOut); L.skid = 0.24; k.play(A, 'rise', 0.3, 2, 3); yield 0.34;
  });

  // ================================================================ GUARD, his. Your fist is a thing he can hold
  add('G', 'fist', 'r', '', function* (c, A, L, d, S, T) {                       // it stops in his palm; he closes it; you are thrown over his head by your own arm
    var k = T.k, i, x; k.play(A, 'claim', 0.2, 0, 1); T.dash(L, A.x + d * 32, 0.2, 'sprint'); yield 0.12; k.cut(L, 'straight', 0.09); yield 0.09; k.play(A, 'catch', 0.1, 1, 1); T.top(A); k.hold(0.1); k.shake(3); k.ring(A.x + d * 22, -24, 30, 1, 0.22, 23, 4); k.sfx('clash_g', 0.7, 1); T.cam(1.5, A.x + d * 14); yield 0.14;
    k.play(L, 'wristheld', 0.16, 1, 2); k.play(A, 'graspwrist', 0.2, 1, 2); for (i = 0; i < 3; i++) { k.shake(1.5 + i); L.hurt = 0.1; k.pose(L, 'stagger', 2 + i); k.sfx('stone', 1.7 - i * 0.25, 0.8); yield 0.1; }
    x = A.x; k.play(A, 'hurl', 0.3, 0, 3); k.play(L, 'flung'); L.trail = 0.4; k.sfx('whoosh_s', 0.6, 1); T.cam(1.25, A.x - d * 14, 10); yield* T.over(0.26, function (u) { var a = PI * Math.pow(u, 1.3); L.x = L.px = x + d * Math.cos(a) * 34; L.y = -8 - Math.sin(a) * 56; L.turn = -d * 2.2 * u; }); L.turn = 0; rag(L, k); L.flip = d < 0; A.flip = d > 0;
    T.hurt(c, 'slam', 10, 0, -d); k.play(L, 'slam', 0.5, 1, 4); T.floor(L.x, 1.1); yield 0.42;
  });
  add('G', 'collar', 'r', '', function* (c, A, L, d, S, T) {                     // you hit him in the chest. He lets you. Then your head is under his arm, and he takes a run
    var k = T.k, i, x; k.play(A, 'stand', 0.2); T.dash(L, A.x + d * 24, 0.18, 'sprint'); yield 0.14; for (i = 0; i < 2; i++) { k.cut(L, i ? 'pommel' : 'straight', 0.07); yield 0.07; k.spark(A.x + d * 8, -28, 5, -PI / 2, 4, 130, 28, 9); k.sfx('land', 1.6, 0.6); k.hold(0.03); yield 0.05; }
    T.cam(1.5, A.x + d * 8); k.play(A, 'w2_open', 0.1, 0, 1); yield 0.1; k.play(A, 'w2_hold', 0.12, 0, 1); T.top(A); L.flip = d < 0; k.play(L, 'gutted', 0.16, 0, 2); k.go(L, A.x + d * 12, 0.08); k.hold(0.06); k.sfx('clash_g', 0.6, 0.9); k.shake(3); yield 0.2;
    k.play(A, 'sprint'); k.play(L, 'gutted', 1, 2, 2); x = A.x; k.sfx('dash', 0.6, 1); T.cam(1.25, x + d * 40, 6); T.hook = function () { L.x = L.px = A.x + d * 15; L.y = -6 - 3 * Math.abs(Math.sin((A.x - x) * 0.14)); }; k.go(A, x + d * 50, 0.26, k.eIn); yield 0.13; T.step(A, 2); yield 0.12;
    k.play(A, 'leap', 0.08, 1, 2); k.hop(A, x + d * 78, 26, 0.26); T.hook = function () { L.x = L.px = A.x + d * 17; L.y = A.y - 8; L.turn = d * 1.1 * Math.min(1, (A.x - x - d * 50) * d / 28); }; k.sfx('whoosh_f', 0.6, 1); yield 0.2; k.play(A, 'w2_elbow', 0.1, 2, 3); yield 0.06; T.hook = null; L.turn = 0; rag(L, k); rag(A, k); T.hurt(c, 'slam', 6, 0, d); k.play(L, 'slam', 0.5, 1, 4); k.play(A, 'w2_elbow', 0.2, 3, 3); T.floor(L.x, 1.1); yield 0.2; k.play(A, 'rise', 0.3, 1, 3); yield 0.26;
  });
  add('G', 'press', 'r', 'h', function* (c, A, L, d, S, T) {                     // out of the air, over his head, two steps for the sun to see it; and the ground
    var k = T.k, x; k.play(L, 'sprint'); k.go(L, A.x + d * 60, 0.14, k.eIn); yield 0.12; k.play(L, 'leap', 0.1); k.hop(L, A.x + d * 16, 40, 0.3); L.trail = 0.3; k.sfx('leap'); k.play(A, 'stand', 0.1); yield 0.16; k.play(L, 'straight', 0.2, 1, 2); k.play(A, 'press', 0.16, 0, 1); yield 0.08; T.top(A); k.hold(0.08); k.sfx('clash_g', 0.6, 1); k.shake(4); T.cam(1.5, A.x);
    k.halt(L); L.airborne = false; k.play(L, 'dangle'); k.play(A, 'press', 0.2, 1, 2); x = L.y; yield* T.over(0.16, function (u) { u = k.eOut(u); L.x = L.px = A.x + d * 16 * (1 - u); L.y = x + (-47 - x) * u; L.turn = d * PI / 2 * u; }); k.play(A, 'press', 1, 2, 3); k.sfx('stone', 0.8, 0.6);
    T.hook = function () { L.x = L.px = A.x; L.y = -47 - Math.abs(Math.sin(R.Engine.time * 13)) * 2; }; for (x = 0; x < 2; x++) { k.go(A, A.x + d * 9, 0.16, k.eIO); yield 0.17; T.step(A, 3 + x); } k.sfx('hunt_silence', 1, 1); yield 0.14; T.hook = null; k.cut(A, 'heave', 0.1); T.cam(1.25, A.x + d * 20, 10); k.sfx('whoosh_s', 0.5, 1); x = A.x;
    yield* T.over(0.13, function (u) { L.x = L.px = x + d * 34 * u; L.y = -47 + 47 * u * u; L.turn = d * (PI / 2 + 1.5 * u); }); L.turn = 0; rag(L, k); L.flip = d > 0; T.hurt(c, 'slam', 8, 0, d, 1.1); k.play(L, 'slam', 0.5, 1, 4); T.floor(L.x, 1.4); yield 0.3; k.play(A, 'axe', 0.1, 0, 1); k.play(A, 'stand', 0.2); yield 0.24;
  });

  // ================================================================ FEINT, his. You stand behind your arms, and he is not in front of them
  add('F', 'shoulder', 'r', '', function* (c, A, L, d, S, T) {                   // a tap on the shoulder. You should not have looked
    var k = T.k; k.brace(L, 0.14); T.cam(1.25, L.x); k.play(A, 'sprint'); k.go(A, L.x - d * 44, 0.16, k.eIn); yield 0.15; k.play(A, 'tell_S', 0.1, 0, 2); k.sfx('whoosh_s', 1.3, 0.6); yield 0.12; k.play(A, 'slide', 0.2, 1, 3); A.trail = 0.3; k.go(A, L.x + d * 36, 0.18, k.eIO); k.sfx('whoosh_f', 0.8, 1); T.top(L); yield 0.2;
    A.flip = d > 0; k.play(A, 'stand', 0.05); k.sfx('hunt_silence', 1, 1); T.cam(1.5, L.x + d * 10); yield 0.2; k.play(A, 'claim', 0.16); k.sfx('tick', 0.7, 0.9); yield 0.16; L.flip = d < 0; k.play(L, 'stand', 0.1); yield 0.1; T.top(A); k.cut(A, 'straight', 0.06); k.go(A, L.x + d * 32, 0.06); yield 0.06;
    T.cam(1, L.x - d * 30, 9); T.hurt(c, 'launch', 80, 22, -d, 1.1); k.play(L, 'flung'); yield 0.4;
  });
  add('F', 'sweep', 'r', '', function* (c, A, L, d, S, T) {                      // the big fist is for your eyes. The foot is for yours; and on the way down there is the other foot
    var k = T.k, x; k.brace(L, 0.14); T.dash(A, L.x - d * 40, 0.18, 'sprint'); yield 0.16; k.play(A, 'axe', 0.16, 0, 1); T.cam(1.5, L.x - d * 8); k.sfx('whoosh_s', 1.2, 0.5); yield 0.18; k.play(A, 'slide', 0.16, 1, 2); k.go(A, L.x - d * 24, 0.08); yield 0.08; T.top(A); k.slash(L.x - d * 6, -4, 30, d > 0 ? 0 : PI, d, 8, 0.5, 1); T.tap(L, -d, 0.7, 4);
    x = L.x; L.flip = d > 0; k.play(L, 'star'); k.lift(L, -14, 0.14); yield* T.over(0.15, function (u) { L.turn = d * PI / 2 * u; }); k.play(A, 'punt', 0.12, 0, 1); k.go(A, x - d * 20, 0.1); yield 0.08; k.cut(A, 'punt', 0.05); yield 0.05; T.cam(1, x, 12); k.slash(x - d * 4, -26, 34, -PI / 2, d, 9, 1, 1); T.tap(L, d, 1.1, 10); k.sfx('whoosh_s', 0.8, 1); L.tv = d * 15; L.trail = 0.5; k.lift(L, -104, 0.32); k.go(L, x + d * 26, 0.7, k.eLin); yield 0.36;
    k.play(A, 'fold', 0.1, 0, 0); k.lift(L, 0, 0.24, k.eIn); yield 0.24; L.tv = 0; L.turn = 0; rag(L, k); L.flip = d > 0; T.hurt(c, 'slam', 10, 0, d); k.play(L, 'slam', 0.5, 1, 4); T.floor(L.x, 1.1); yield 0.36;
  });
  add('F', 'rag', 'r', 'h', function* (c, A, L, d, S, T) {                       // by one ankle: here, and there, and here
    var k = T.k, i, x, s; k.brace(L, 0.14); k.play(A, 'sprint'); k.go(A, L.x - d * 50, 0.16, k.eIn); yield 0.14; k.play(A, 'slide', 0.2, 1, 3); k.go(A, L.x - d * 20, 0.12, k.eOut); k.sfx('whoosh_f', 0.8, 1); yield 0.12; T.top(A); T.tap(L, d, 0.4, 6); k.sfx('clash_g', 0.8, 0.9); L.flip = d > 0; k.play(L, 'undone', 0.1, 0, 1); T.cam(1.25, L.x - d * 20); yield 0.12;
    x = A.x; k.go(A, x, 0.01); for (i = 0; i < 4; i++) {
      s = i & 1 ? -1 : 1; k.play(A, i === 3 ? 'heave' : i & 1 ? 'hurl' : 'heave', 0.2, 0, 2); A.flip = d * s < 0; k.play(L, 'dangle'); k.sfx(i & 1 ? 'whoosh_f' : 'whoosh_s', 0.7 - i * 0.05, 1); L.trail = 0.2;
      yield* T.over(0.17 - i * 0.012 + (i === 3 ? 0.07 : 0), function (u) { var a; u = Math.pow(u, 1.5); a = PI * u; L.x = L.px = x - d * s * Math.cos(a) * 36; L.y = 8 - Math.sin(a) * 58 * (i === 3 ? 1.3 : 1); L.turn = d * s * (-PI / 2 + a); L.flip = d * s > 0; }); T.floor(L.x, 0.5 + i * 0.2); if (i < 3) { L.y = 0; T.tap(L, d * s, 0.5 + i * 0.2, 6); yield 0.03; }
    }
    L.turn = 0; rag(L, k); L.flip = d * s > 0; T.hurt(c, 'slam', 34, 0, d * s, 1.1); k.play(L, 'slam', 0.6, 1, 4); T.floor(L.x, 1.2); yield 0.24; k.play(A, 'stand', 0.2); yield 0.2;
  });

  // ================================================================ STRIKE, yours
  add('S', 'leapfist', 'p', '', function* (c, A, L, d, S, T) {                   // ten steps of run, and all of you behind one fist
    var k = T.k; k.play(L, 'tell_F', 0.3, 0, 2); T.cam(1.25, (A.x + L.x) / 2 + d * 10); k.play(A, 'dash', 0.1, 0, 0); k.go(A, A.x - d * 12, 0.1); yield 0.1; k.play(A, 'sprint'); A.trail = 0.5; k.go(A, L.x - d * 56, 0.2, k.eIn); k.sfx('dash', 1.2, 1); yield 0.18; k.play(A, 'leap', 0.1); k.sfx('leap'); k.hop(A, L.x - d * 22, 34, 0.28); yield 0.12; k.play(A, 'straight', 0.12, 0, 1); T.cam(1.5, L.x - d * 8, 12); yield 0.08; k.play(A, 'straight', 0.2, 2, 3); yield 0.04;
    T.top(A); k.halt(A); A.y = -20; k.ring(L.x - d * 6, -42, 28, 1, 0.2, 23, 3); yield* T.land(c, d, 42);
    if (A.y < 0 && !(A.yt < A.yd)) k.lift(A, 0, 0.14, k.eIn); yield 0.12;
  });
  add('S', 'ribs', 'p', '', function* (c, A, L, d, S, T) {                       // in under his arms, where he is as thin as you are: six, and one from the floor
    var k = T.k, i, t = 0.075; k.play(L, 'tell_F', 0.3, 0, 3); T.dash(A, L.x - d * 22, 0.18, 'sprint'); yield 0.16; T.cam(1.5, L.x - d * 8); T.top(A);
    for (i = 0; i < 6; i++) { k.play(A, i & 1 ? 'straight' : 'pommel', t * 1.4, 1, 2); yield t; k.spark(L.x - d * 8, -22 - i * 2, 6, d > 0 ? PI : 0, 2, 190, 23, 21); k.sfx('hit', 1.15 - i * 0.05, 0.5, undefined, 'r'); L.hurt = 0.06; k.hold(0.018); k.shake(1 + i * 0.3); k.go(A, A.x + d * 1.5, 0.03); if (i % 3 === 2) { k.go(L, L.x + d * 4, 0.08); T.step(L, 1); } t *= 0.93; }
    k.play(A, 'uppercut', 0.12, 0, 1); yield 0.12; k.play(A, 'uppercut', 0.3, 2, 3); k.hop(A, A.x + d * 2, 20, 0.3); yield 0.03; k.slash(L.x - d * 10, -34, 26, -PI / 2, d, 8, 1, 1); yield* T.land(c, d, 44); yield 0.06;
  });
  add('S', 'twofeet', 'p', 'h', function* (c, A, L, d, S, T) {                   // you have learned it from him
    var k = T.k, x; k.play(L, 'stalk'); k.go(L, L.x - d * 10, 0.3, k.eLin); k.play(A, 'sprint'); k.go(A, L.x - d * 64, 0.18, k.eIn); T.cam(1.25, L.x - d * 16); yield 0.18; k.play(A, 'leap', 0.08); k.sfx('leap', 1.1, 1); A.trail = 0.4; x = A.x;
    yield* T.over(0.17, function (u) { if (u > 0.4 && A.clip !== 'bigboot') k.play(A, 'bigboot', 0.07, 1, 2); A.x = A.px = x + (L.x - d * 27 - x) * u; A.y = -22 * Math.sin(Math.min(1, u * 1.5) * PI / 2); A.turn = d * 0.35 * u; }); T.top(A); k.halt(L); k.ring(L.x - d * 6, -34, 30, 1, 0.2, 23, 3); A.turn = d * 0.35; k.sfx('hit', 0.7, 1, undefined, 'r'); k.hold(0.05); A.turn = 0; k.play(A, 'flip'); yield* T.land(c, d, 34); yield 0.08;
  });

  // ================================================================ GUARD, yours
  add('G', 'under', 'p', '', function* (c, A, L, d, S, T) {                      // the arm that would have taken your head off goes over it, and you stand up inside it, elbow first
    var k = T.k; k.play(L, 'sprint'); k.go(L, A.x + d * 40, 0.24, k.eIn); L.trail = 0.3; k.sfx('dash', 0.7, 1); k.play(A, 'tell_G', 0.2, 0, 2); T.cam(1.5, A.x + d * 18); yield 0.2; k.cut(L, 'lariat', 0.07); k.play(A, 'low', 0.08, 0, 1); yield 0.07; k.go(L, A.x + d * 22, 0.08); k.line(A.x + d * 26, -34, A.x - d * 26, -32, 4, 0.12, 19); k.sfx('whoosh_s', 0.7, 1); k.play(A, 'crouchland', 0.1, 2, 3); yield 0.1;
    T.top(A); k.play(A, 'knee', 0.12, 0, 1); k.go(A, L.x - d * 16, 0.06, k.eIn); yield 0.07; T.tap(L, d, 0.6, 24); k.play(L, 'gutted', 0.12, 0, 1); yield 0.08; k.play(A, 'pommel', 0.2, 1, 2); yield 0.08; yield* T.land(c, d, 38); yield 0.06;
  });
  add('G', 'boot', 'p', '', function* (c, A, L, d, S, T) {                       // the boot meant for your face, on your two forearms: you slide, you stop, you lift it
    var k = T.k, i; k.play(L, 'stalk'); k.go(L, A.x + d * 48, 0.22, k.eIn); k.play(A, 'guard', 0.16, 0, 1); T.cam(1.5, A.x + d * 16); yield 0.2; k.cut(L, 'bigboot', 0.1); k.go(L, A.x + d * 38, 0.1, k.eIn); yield 0.1; k.play(A, 'catch', 0.12, 1, 2); k.hold(0.1); k.shake(4); k.sfx('clash_g', 0.8, 1); k.ring(A.x + d * 10, -26, 32, 1, 0.22, 23, 4); k.play(L, 'bigboot', 1, 2, 3);
    A.skid = 0.4; k.go(A, A.x - d * 26, 0.26, k.eOut); k.go(L, L.x - d * 26, 0.26, k.eOut); for (i = 0; i < 3; i++) { k.puff(A.x - d * 6, -d * 50, true); yield 0.08; } k.play(A, 'press', 0.16, 0, 2); T.top(A); k.sfx('stone', 1, 0.6); yield 0.12; k.play(L, 'stagger', 0.2, 0, 1); k.go(L, L.x + d * 8, 0.1); k.play(A, 'palm7', 0.1, 0, 0); k.go(A, L.x - d * 18, 0.1, k.eIn); yield 0.1; k.play(A, 'straight', 0.2, 2, 3); yield 0.02; yield* T.land(c, d, 30); yield 0.06;
  });
  add('G', 'climb', 'p', 'h', function* (c, A, L, d, S, T) {                     // you take the arm he throws at you, and walk up it, and have his head
    var k = T.k, i; k.play(L, 'dash'); k.go(L, A.x + d * 46, 0.2, k.eIn); k.play(A, 'tell_G', 0.2, 0, 2); T.cam(1.5, A.x + d * 24); yield 0.18; k.cut(L, 'straight', 0.09); yield 0.09; k.play(A, 'catch', 0.1, 1, 1); k.hold(0.07); k.sfx('clash_g', 1, 0.9); k.ring(A.x + d * 10, -26, 22, 1, 0.18, 23, 3); k.shake(2); yield 0.1; k.play(L, 'straight', 1, 2, 3);
    k.play(A, 'leap', 0.1, 1, 2); T.top(A); k.sfx('leap', 1.2, 1); k.hop(A, L.x - d * 12, 14, 0.2, -40); yield 0.21; k.halt(A); A.y = -42; A.flip = d > 0; k.go(A, L.x + d * 2, 0.08); k.lift(A, -46, 0.08); k.play(A, 'w2_hold', 0.2, 0, 1); k.play(L, 'bentback', 0.24, 0, 1); k.sfx('clash_g', 0.8, 0.8); yield 0.14;
    for (i = 0; i < 2; i++) { k.go(L, L.x + (i ? -d : d) * 7, 0.12, k.eIO); k.go(A, A.x + (i ? -d : d) * 7, 0.12, k.eIO); T.step(L, 2); k.sfx('stone', 1.3, 0.5); yield 0.13; } A.flip = d < 0; k.play(A, 'axe', 0.12, 0, 1); yield 0.1; k.play(A, 'axe', 0.2, 2, 3); k.play(A, 'air'); k.hop(A, L.x - d * 26, 8, 0.24); yield* T.land(c, d, 48); yield 0.1;
  });

  // ================================================================ FEINT, yours
  add('F', 'legs', 'p', '', function* (c, A, L, d, S, T) {                       // between his feet, and then he has a knee less
    var k = T.k; k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'sprint'); A.trail = 0.6; k.go(A, L.x - d * 40, 0.2, k.eIn); k.sfx('dash', 1.2, 1); T.cam(1.5, L.x); yield 0.18; k.play(A, 'slide', 0.26, 1, 3); k.go(A, L.x + d * 24, 0.22, k.eLin); T.top(L); k.sfx('whoosh_f', 1.1, 1); k.puff(A.x, -d * 60, true); yield 0.1; k.play(L, 'axe', 0.1, 0, 2); yield 0.1; T.floor(L.x - d * 22, 0.4); yield 0.05;
    A.flip = d > 0; T.top(A); k.play(A, 'kick', 0.14, 1, 2); yield 0.1; k.slash(L.x + d * 8, -10, 20, d > 0 ? PI : 0, 1, 6, 0.7, 1); yield* T.land(c, -d, 12); yield 0.08;
  });
  add('F', 'belly', 'p', '', function* (c, A, L, d, S, T) {                      // you look at his face so hard that he covers it
    var k = T.k; T.dash(A, L.x - d * 34, 0.18, 'sprint'); k.play(L, 'guard', 0.24, 0, 1); T.cam(1.5, L.x - d * 10); yield 0.18; k.play(A, 'overback', 0.16, 0, 1); k.sfx('whoosh_s', 1.4, 0.6); yield 0.2; k.play(L, 'parry', 0.2, 0, 0); yield 0.06; k.play(A, 'low', 0.08, 0, 1); k.go(A, L.x - d * 22, 0.1, k.eIO); k.sfx('whoosh_f', 1.3, 0.7); yield 0.1;
    T.top(A); k.play(A, 'straight', 0.2, 1, 3); k.go(A, L.x - d * 17, 0.06, k.eIn); yield 0.07; T.tap(L, d, 0.8, 20); k.play(L, 'gutted', 0.14, 0, 2); yield 0.1; k.play(A, 'uppercut', 0.2, 0, 3); yield 0.09; yield* T.land(c, d, 42); yield 0.06;
  });
  add('F', 'over', 'p', 'h', function* (c, A, L, d, S, T) {                      // a hand on his head, a turn above it, both heels between the hilts
    var k = T.k, x; k.play(L, 'guard', 0.24, 0, 1); T.dash(A, L.x - d * 44, 0.18, 'sprint'); T.cam(1.25, L.x); yield 0.18; k.play(A, 'leap', 0.08); k.sfx('leap', 1.1, 1); T.top(A); A.trail = 0.6; x = A.x; k.play(A, 'flip', 0.4); yield* T.over(0.36, function (u) { A.x = A.px = x + (L.x + d * 26 - x) * u; A.y = -78 * Math.sin(Math.min(1, u * 1.08) * PI * 0.86); if (u > 0.4 && L.clip === 'guard') { k.play(L, 'catch', 0.14, 0, 1); k.sfx('whoosh_s', 0.8, 0.8); } });
    A.flip = d > 0; k.play(A, 'bigboot', 0.06, 1, 2); x = A.x; T.cam(1.5, L.x); yield 0.05; A.turn = d * 0.5; T.tap(L, -d, 0.5, 34); yield* T.land(c, -d, 34); A.turn = 0; if (A.y < 0 && !(A.yt < A.yd)) { k.play(A, 'flip', 0.2, 2, 5); k.hop(A, A.x + d * 16, 8, 0.2); } yield 0.14;
  });

  // ================================================================ THE SAME FROM BOTH. One of the two has it (c.won). who ends it, as a small word
  function* won(c, A, L, d, S, T, clip, y, how, dist, h) { var k = T.k; T.top(A); if (A === S.P) { k.cut(A, clip, 0.08); k.go(A, L.x - d * 20, 0.08, k.eIn); yield 0.08; yield* T.land(c, d, y); } else { k.cut(A, clip, 0.09); k.go(A, L.x - d * 34, 0.09, k.eIn); yield 0.09; T.cam(1, L.x + d * 24, 9); T.hurt(c, how, dist, h, d); yield 0.42; } }
  add('SS', 'knuckles', 'x', '', function* (c, A, L, d, S, T) {                  // fist on fist. Something in one of them gives
    var k = T.k, m = (A.x + L.x) / 2; T.cam(1.25, m); k.play(A, 'sprint'); k.play(L, 'sprint'); k.go(S.P, m - (S.P.x < m ? 1 : -1) * 26, 0.2, k.eIn); k.go(S.V, m + (S.P.x < m ? 1 : -1) * 34, 0.2, k.eIn); k.sfx('dash', 0.8, 1); yield 0.12; k.cut(A, 'straight', 0.09); k.cut(L, 'straight', 0.09); yield 0.09;
    k.hold(0.16); k.shake(6); k.punch(0.14); k.ring(m, -28, 60, 1, 0.3, 23, 4); k.ring(m, 0, 70, 0.2, 0.4, 19, 4); k.spark(m, -28, 22, -PI / 2, 6.2, 300, 23, 21); k.sfx('hit', 0.6, 1); k.sfx('land', 0.4, 1); T.cam(1.5, m); k.play(A, 'straight', 1, 2, 3); k.play(L, 'straight', 1, 2, 3); yield 0.16;
    for (var i = 0; i < 3; i++) { A.str = L.str = 0.08; k.shake(1.5 + i); k.spark(m, -28, 4, -PI / 2, 4, 140, 23, 21); k.sfx('stone', 1.5 - i * 0.2, 0.5); yield 0.09; } k.play(L, 'stagger', 0.2, 0, 1); k.go(L, L.x + d * 7, 0.1); k.sfx('guard_break', 0.8, 0.6); yield 0.09; k.play(A, 'pommel', 0.1, 0, 1); yield 0.04; yield* won(c, A, L, d, S, T, 'pommel', 36, 'launch', 60, 26);
  });
  add('SS', 'trade', 'x', '', function* (c, A, L, d, S, T) {                     // nobody defends. Yours, his, yours, his; and one of you has one more
    var k = T.k, m = (A.x + L.x) / 2, i, X, Y, q; k.go(A, m - d * 19, 0.16, k.eIn); k.go(L, m + d * 19, 0.16, k.eIn); k.play(A, 'dash', 0.1); k.play(L, 'dash', 0.1); T.cam(1.5, m); yield 0.16; S.P.trail = S.V.trail = 0;
    for (i = 0; i < 4; i++) { X = i & 1 ? A : L; Y = X === A ? L : A; q = X === A ? 1 : -1; T.top(X); k.cut(X, i < 2 ? 'straight' : 'pommel', 0.08); yield 0.08; k.play(Y, 'hit', 0.16, 0, 2); T.tap(Y, d * q, 0.35 + i * 0.12, Y === S.V ? 40 : 22); k.go(Y, Y.x + d * q * 4, 0.05); yield 0.06; }
    k.play(A, 'hit', 0.1, 0, 0); k.play(L, 'uppercut', 0.18, 0, 1); yield 0.05; k.play(A, 'uppercut', 0.1, 0, 1); yield 0.04; yield* won(c, A, L, d, S, T, 'uppercut', 44, 'launch', 52, 46);
  });
  // How a Guard against a Guard ends: one of them takes the other's two hands apart, and what is between them then is a face. how: 'm_butt' the forehead, 'm_ram' the shoulder
  function* inside(c, A, L, d, S, T, how) {
    var k = T.k, V = S.V, mine = A === S.P, y = L === V ? 40 : 24; T.top(A); k.play(A, 'press', 0.09, 0, 1); k.play(L, 'bentback', 0.12, 0, 0); k.sfx('clash_g', 1.1, 1); k.spark((A.x + L.x) / 2, -34, 12, -PI / 2, 3, 240, 23, 21); k.ring((A.x + L.x) / 2, -34, 22, 1, 0.16, 23, 3); k.go(L, L.x + d * 8, 0.1); L.flip = d > 0; yield 0.12;      // the parry: up go the hands
    k.play(L, 'star', 0.4, 0, 0); k.play(A, how, 0.12, 0, 0); k.go(A, A.x - d * 6, 0.12, k.eOut); T.cam(1.5, L.x - d * 24, 12); k.sfx('whoosh_s', 0.7, 0.9); yield 0.15;                                                                                          // he leans back for it. You see it coming
    k.play(A, how, 0.3, 1, 1); k.go(A, L.x - d * (mine ? 17 : 33), 0.05, k.eIn); yield 0.05; k.play(L, how === 'm_butt' ? 'bentback' : 'gutted', 0.3, 0, 1); T.tap(L, d, 1.3, y); k.sfx('stone', 0.6, 1); k.sfx('final_blow', 1.1, 0.5);
    if (mine) { yield 0.04; yield* T.land(c, d, y); return; }
    if (how === 'm_butt') yield* T.big('butt', d); k.hold(0.1); yield 0.03; T.cam(1, L.x + d * 34, 9); k.play(A, how, 0.4, 2, 2); T.hurt(c, how === 'm_butt' ? 'launch' : 'skid', how === 'm_butt' ? 82 : 60, 30, d, 1.15); k.play(L, 'flung'); L.trail = 0.5; if (how === 'm_ram') { k.halt(L); k.hop(L, L.x + d * 84, 12, 0.36); } L.land = 'slam'; yield 0.4; rag(L, k); if (L.clip !== 'slam') k.play(L, 'slam', 0.3, 1, 4); T.floor(L.x, 0.8); k.go(L, L.x + d * 10, 0.2, k.eOut);
    k.play(A, 'stand', 0.2); T.step(A, 3); yield 0.3;
  }
  add('GG', 'lockup', 'x', '', function* (c, A, L, d, S, T) {                    // hands in hands, and who goes back
    var k = T.k, m = (A.x + L.x) / 2, i, q; k.play(A, 'stalk'); k.play(L, 'stalk'); k.go(A, m - d * 19, 0.26, k.eIO); k.go(L, m + d * 19, 0.26, k.eIO); T.cam(1.5, m); yield 0.26; S.P.flip = S.P.x > S.V.x; S.V.flip = !S.P.flip; k.play(A, 'catch', 0.14, 0, 1); k.play(L, 'catch', 0.14, 0, 1); yield 0.08; k.hold(0.06); k.shake(3); k.sfx('clash_g', 0.6, 1); k.ring(m, -28, 24, 1, 0.2, 23, 3); k.play(A, 'lock'); k.play(L, 'lock');
    for (i = 0; i < 4; i++) { q = (i & 1 ? 1 : -1) * (4 + i * 3); k.go(A, A.x + d * q, 0.12, k.eIO); k.go(L, L.x + d * q, 0.12, k.eIO); A.skid = L.skid = 0.1; k.puff(q * d > 0 ? Math.max(S.P.x, S.V.x) : Math.min(S.P.x, S.V.x), d * q * 6, false); k.shake(1 + i * 0.4); k.sfx('stone', 1.3 - i * 0.12, 0.5); yield 0.12; }
    yield* inside(c, A, L, d, S, T, 'm_butt');
  });
  add('GG', 'wait', 'x', '', function* (c, A, L, d, S, T) {                      // both wait for the other. Once round each other, closer and closer, until there is no more room to wait in
    var k = T.k, m = (A.x + L.x) / 2, th = 0, P = S.P, V = S.V, s = P.x < V.x ? -1 : 1; k.play(P, 'stalk'); k.play(V, 'stalk'); T.cam(1.25, m); k.sfx('hunt_breath', 0.9, 0.6, { left: 0.1 });
    yield* T.over(0.62, function (u) { var r = 42 - 22 * u, c0; th = PI * 2 * u * u * (3 - 2 * u); c0 = Math.cos(th); P.x = P.px = m + s * c0 * r; V.x = V.px = m - s * c0 * r; P.flip = P.x > V.x; V.flip = !P.flip; P.thin = V.thin = Math.max(0.55, Math.abs(c0)); T.top(Math.sin(th) > 0 ? P : V); P.y = Math.sin(th) * 4; V.y = -Math.sin(th) * 4; }); P.y = V.y = 0; P.thin = V.thin = 0; k.sfx('hunt_silence', 1, 1); T.cam(1.5, m);
    k.play(A, 'claim', 0.1, 0, 0); k.play(L, 'stand', 0.1); yield 0.2; k.play(L, 'pommel', 0.14, 0, 1); yield 0.09; yield* inside(c, A, L, d, S, T, 'm_ram');
  });
  add('FF', 'swap', 'x', '', function* (c, A, L, d, S, T) {                      // each goes where the other was not looking. Twice; and one of you stops first
    var k = T.k, m = (A.x + L.x) / 2, i, P = S.P, V = S.V, s = P.x < V.x ? 1 : -1; T.cam(1.25, m); P.trail = V.trail = 0.7;
    for (i = 0; i < 2; i++) { k.play(P, i ? 'slide' : 'flip', 0.24); k.play(V, i ? 'leap' : 'slide', 0.24); if (i) k.hop(V, m - s * 30, 34, 0.24); else k.go(V, m - s * 32, 0.24, k.eIO); if (i) k.go(P, m + s * 32, 0.24, k.eIO); else k.hop(P, m + s * 30, 42, 0.24); k.sfx(i ? 'whoosh_s' : 'whoosh_f', 1 - i * 0.2, 1); yield 0.24; P.y = V.y = 0; s = -s; P.flip = P.x > V.x; V.flip = !P.flip; k.play(P, 'land', 0.08, 0, 1); k.play(V, 'land', 0.08, 0, 1); k.sfx('step', 0.9, 0.8); yield 0.07; }
    d = L.x > A.x ? 1 : -1; k.play(L, 'turnaway', 0.16, 0, 1); T.cam(1.5, L.x - d * 12); T.dash(A, L.x - d * 40, 0.12); yield 0.14; yield* won(c, A, L, d, S, T, 'kick', 24, 'launch', 72, 14);
  });
  add('FF', 'low', 'x', '', function* (c, A, L, d, S, T) {                       // two sweeps, two jumps; and the one who is still in the air is the one who pays
    var k = T.k, m = (A.x + L.x) / 2, i; k.play(A, 'dash', 0.1); k.play(L, 'dash', 0.1); k.go(A, m - d * 20, 0.16, k.eIn); k.go(L, m + d * 20, 0.16, k.eIn); T.cam(1.5, m); yield 0.16;
    for (i = 0; i < 2; i++) { var X = i ? A : L, Y = i ? L : A, q = i ? d : -d; T.top(X); k.play(X, 'slide', 0.2, 1, 2); k.play(Y, 'leap', 0.1, 1, 2); k.hop(Y, Y.x, i ? 40 : 22, i ? 0.34 : 0.2); k.slash(Y.x - q * 6, -4, 26, q > 0 ? 0 : PI, q, 6, 0.5, 1); k.sfx('whoosh_f', 0.9 + i * 0.2, 1); k.sfx('leap', 1.2, 0.7); yield 0.2; }
    k.play(A, 'uppercut', 0.1, 0, 1); yield 0.03; yield* won(c, A, L, d, S, T, 'punt', L === S.V ? 14 : 20, 'launch', 44, 58);
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
