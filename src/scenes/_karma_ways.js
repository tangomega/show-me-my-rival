// SHOW ME MY RIVAL - the same three endings, done by somebody else each time (R.KarmaWays, KARMA.md). What you did at the end of the fights before
// this one (R.Karma.mood: the character you lean to, and how deep) decides HOW you do it now. _karma.js has the three plain ways and asks here first.
//   kill (S)   first: you hesitate. Ruthless: 1, 2 the plain way, 3, 4 'brutal', 5 'last'. Merciful: 'mercy', one cut, quickly. Deceitful: 'back', it had turned to go
//   spare (G)  first: the plain way. Merciful: 1, 2 'hand', 3 and more 'kin'. Ruthless: 'throat', the blade stops there. Deceitful: 'unsure', it does not believe you
//   fake (F)   first: the plain way. Deceitful: 1, 2 'charm', 3 and more 'cradle'. Ruthless: 'bored', the lie is hardly worth it. Merciful: 'regret'
// Each is written for A who does it and L on its knees. o: { st, k, A, L, d, half, walk, near, spare }. half: the room strikes the last blow, so it ends before that,
// with L still on its knees. Only the 33 clips that every body has: the rooms of fights 1 to 6 have no others.
(function (R) {
  'use strict';
  var PI = Math.PI;

  function make(o) {
    var k = o.k, A = o.A, L = o.L, d = o.d, half = o.half, cam = k.cam, walk = o.walk, near = o.near, deep = o.n, W = {};
    function sfx(n, p, v) { k.sfx(n, p, v); }
    function voice(n) { if (R.Audio && R.Audio.sfx) R.Audio.sfx(n, { deep: Math.max(0, Math.min(3, deep - 1)) }); }      // audio/fight.js; a name it does not know is silent
    function side(a) { return L.x < A.x ? -a : a; }
    // One hit that arrives: the stop, the light, the push. w: 0 to 3.
    function* hit(clip, lead, w, pitch) {
      k.cut(A, clip, lead); yield lead; k.arc(A, clip === 'slash2' ? 1 : 0, 26 + w * 4, w > 1); L.white = 24; L.hurt = 0.2; k.hold(0.04 + w * 0.04); k.shake(2 + w * 1.4); k.kick(d * (3 + w * 2), 2 + w, d * (1 + w)); sfx('hit', pitch || 0.8); k.blood(L.x, -22, 4 + w * 4, d > 0 ? 0 : PI);
    }
    function* wall(x, sec) { k.go(L, x, sec, k.eIn); yield sec; k.shake(5); k.kick(d * 8, 3, d * 4); k.puff(L.x, -d * 70, true); k.puff(L.x, d * 30, true); sfx('clank', 0.5); }

    // Fight 7, the last ruthless stage, lost with next to nothing between you (_altar.js): one stroke each, through one another. Then nobody falls, for a while.
    W.close = function* () {
      var x0 = A.x, x1 = L.x, m = (x0 + x1) / 2, i;
      cam.fast = 3; k.dark(0.7); k.go(A, m - d * 52, 0.7, k.eIO); k.go(L, m + d * 52, 0.7, k.eIO); k.play(A, 'idle'); k.play(L, 'idle'); cam.hold = m; cam.zf = 1.1; yield 0.8; k.face(A); k.face(L); k.play(A, 'tell_S', 0.8, 0, 3); k.play(L, 'tell_S', 0.8, 0, 3);
      for (i = 0; i < 3; i++) { sfx('tick', 0.5 + i * 0.1, 0.8); yield 0.42; } k.dark(1); yield 0.35;
      k.cut(A, 'iai', 0.02); k.cut(L, 'iai', 0.02); k.dashTo(A, m + d * 46, 0.07, k.eLin); k.dashTo(L, m - d * 46, 0.07, k.eLin); yield 0.04; k.silhouette(30); k.line(m - d * 80, -30, m + d * 80, -24, 5, 0.6, 19, 23); k.line(m + d * 80, -34, m - d * 80, -20, 5, 0.6, 23, 19); k.hold(0.34); sfx('final_blow', 1.1); k.shake(6); k.punch(0.5); yield 0.1;
      A.flip = d < 0; L.flip = d > 0; k.pose(A, 'iai', 2); k.pose(L, 'iai', 2); k.dark(0.6); yield 1.3;                              // back to back
      k.play(A, 'stagger', 0.5, 0, 4); k.blood(A.x, -24, 8, -PI / 2); sfx('hit', 0.6, 0.6); yield 0.5; k.play(A, 'kneel', 0.4); sfx('step', 0.6); k.puff(A.x, 0, false); cam.hold = A.x; cam.zf = 1.5; yield 1.2;      // it falls first
      cam.hold = L.x; k.play(L, 'sheathe', 0.7); yield 0.9; L.white = 16; k.blood(L.x, -24, 12, -PI / 2); sfx('final_blow', 0.6, 0.8); voice('end_ruthless'); k.play(L, 'kneel', 0.5); yield 0.7; k.play(L, 'death', 1, 1); k.dark(0.85); yield 1;
      cam.hold = m; cam.zf = 1; k.play(A, 'rise', 1.2); yield 1.3; k.face(A, L.x); k.play(A, 'bow', 0.7, 0, 2); sfx('bow', 0.6); yield 1; k.dark(0.4);
    };
    // ------------------------------------------------------------ the kill
    // Nobody has done this before. The sword goes up, shakes, comes down again. Then it is done, and you step back from it.
    W.first = function* () {
      var i, x;
      cam.fast = 4; yield* near(36); cam.zf = 1.5; cam.hold = (A.x + L.x) / 2; k.dark(0.35);
      k.play(A, 'tell_S', 0.5, 0, 3); sfx('guard_up', 0.7, 0.7); yield 0.65; x = A.x;
      for (i = 0; i < 7; i++) { k.go(A, x + (i & 1 ? 1 : -1), 0.03, k.eLin); if (!(i % 3)) sfx('tick', 0.7, 0.4); yield 0.06; }
      k.go(A, x, 0.03); k.play(A, 'idle'); sfx('clank', 0.9, 0.4); yield 0.5;                                      // no
      k.play(L, 'rise', 0.5, 0, 1); yield 0.45; if (half) { k.play(L, 'kneel', 0.15); k.dark(0); yield 0.15; return; }
      k.play(A, 'tell_S', 0.12, 2, 3); yield 0.16; k.dark(0); yield* hit('strike', 0.09, 2, 0.75); k.impact(1, 1, 10, 19); sfx('final_blow', 0.9); voice('end_ruthless'); k.play(L, 'death', 1, 2);
      yield 0.4; k.play(A, 'stagger', 0.5, 0, 4); k.go(A, A.x - d * 22, 0.45, k.eOut); sfx('step', 0.7); yield 0.6; k.play(A, 'kneel', 0.3); k.puff(A.x, 0, false); cam.hold = A.x; yield 0.9; k.play(A, 'rise', 0.5); yield 0.55; k.play(A, 'idle'); yield 0.2;
    };
    // The fourth or fifth. It is thrown, followed, thrown back. There is no pause in it anywhere, until there is nothing left to do.
    W.brutal = function* () {
      var i, x;
      cam.fast = 12; yield* near(26); k.play(L, 'rise', 0.14); yield 0.1;
      k.play(A, 'guard', 0.06, 0, 2); k.go(A, L.x - d * 12, 0.06, k.eIn); yield 0.07; L.white = 30; k.hold(0.08); k.shake(4); k.kick(d * 9, 3, d * 5); sfx('guard_break', 0.7); k.spark(L.x, -30, 10, d > 0 ? 0 : PI, 2, 260);      // the shoulder
      k.play(L, 'launch', 0.2); L.skid = 0.3; k.hop(L, L.x + d * 64, 22, 0.26); yield 0.12; k.dashTo(A, L.x + d * 34, 0.14, k.eIn); yield 0.15; k.play(L, 'tumble', 0.16); k.puff(L.x, d * 60, true); k.shake(3);
      yield* hit('slash2', 0.05, 2, 0.7); k.play(L, 'launch', 0.2); k.lift(L, -46, 0.16); yield 0.14; k.play(A, 'leap', 0.1); k.lift(A, -60, 0.13); k.go(A, L.x - d * 16, 0.13); A.trail = 0.3; yield 0.14;      // off the ground
      k.cut(A, 'strike', 0.05); yield 0.05; k.arc(A, 0, 36, 1); k.impact(1, 1, 10, 19); L.white = 30; k.hold(0.1); sfx('hit', 0.6); k.lift(L, 0, 0.07, k.eIn); k.lift(A, 0, 0.12, k.eIn); yield 0.08;
      k.play(L, 'tumble', 0.12); k.scar(L.x, 40, d); k.shake(6); k.kick(0, 9, 0); k.ring(L.x, 0, 60, 0.22, 0.35, 19, 5); for (i = -1; i < 2; i += 2) k.puff(L.x, i * 70, true); sfx('clank', 0.45); voice('end_ruthless'); yield 0.2; k.play(A, 'land', 0.1); yield 0.12;
      k.play(L, 'kneel', 0.12); yield 0.14; if (half) return;
      d = side(1); k.dark(0.75); cam.zf = 1.9; cam.hold = L.x; k.dashTo(A, L.x - d * 24, 0.08); yield 0.1; k.face(A); x = L.x;
      for (i = 0; i < 11; i++) {                 // both hands, and lower every time
        k.cut(A, i % 3 === 2 ? 'thrust' : i % 2 ? 'slash2' : 'strike', 0.04); yield 0.04; k.arc(A, i % 2, 24 + i, i > 4); k.line(x - d * 36, -48 + i * 4, x + d * 38, -6 - (i % 4) * 9, 3, 0.18, 23, 19);
        L.white = 20; k.go(L, x + (i & 1 ? 3 : -2) * d, 0.03); k.shake(3 + i * 0.4); k.kick(i % 2 ? -5 : 5, 3, i % 2 ? -3 : 3); sfx('hit', 0.85 - i * 0.04); if (!(i % 2)) k.blood(x, -20, 7, -PI / 2); yield i === 5 ? 0.3 : 0.035;      // one breath, in the middle
      }
      k.dark(0); k.play(L, 'death', 0.3, 2); k.impact(1, 1, 10, 19); k.hold(0.24); sfx('final_blow', 0.6); k.shake(6); k.punch(0.5); k.blood(x, -16, 20, -PI / 2); yield 0.5;
      k.go(A, x, 0.3, k.eIO); k.play(A, 'land', 0.3); yield 0.35; k.cut(A, 'thrust', 0.1); yield 0.1; k.spark(x, -2, 8, -PI / 2, 2, 200, 22, 20); sfx('clank', 0.6); k.shake(3); yield 0.45;      // a foot on it, and once more to be sure
      k.play(A, 'sheathe', 0.5); sfx('step', 0.5); cam.zf = 1.2; yield 0.6; k.play(A, 'idle'); yield 0.2;
    };
    // Six of six. You do not wait for it to look up. You do not even hurry.
    W.last = function* () {
      var i, x, q;
      cam.fast = 8; k.play(A, 'idle'); k.dark(0.85); yield 0.35; k.play(L, 'rise', 0.5); q = L.x; k.go(L, L.x + d * 16, 0.6, k.eLin); yield 0.3;                    // it tries to get away from you
      yield* walk(A, L.x - d * 22, 2, 0.24); d = side(1);
      k.play(A, 'guard', 0.12, 0, 2); k.face(A); yield 0.12; k.pose(L, 'hit', 1); L.flip = d > 0; k.go(L, A.x + d * 15, 0.1); k.lift(L, -14, 0.25); sfx('guard_break', 0.5); k.shake(2); cam.zf = 2; cam.hold = L.x; yield 0.7;      // by the throat, off the ground
      q = A.x + d * 78; k.play(A, 'dash', 0); k.go(A, q, 0.34, k.eIn); k.go(L, q + d * 15, 0.34, k.eIn); k.lift(L, -4, 0.1); cam.zf = 1.2; for (i = 0; i < 6; i++) { k.spark(L.x, -2, 5, d > 0 ? PI : 0, 1.2, 260, 22, 19); sfx('clank', 0.5 + i * 0.05, 0.4); k.shake(2 + i * 0.4); yield 0.056; }      // the whole length of the room, along the ground
      k.lift(L, 0, 0.03); k.play(L, 'tumble', 0.14); k.shake(7); k.kick(d * 12, 4, d * 6); k.impact(1, 1, 10, 19); k.puff(L.x, -d * 90, true); k.ring(L.x, -10, 70, 0.6, 0.35, 19, 5); L.white = 30; k.hold(0.12); sfx('guard_break', 0.5); voice('end_ruthless'); k.play(A, 'skid'); yield 0.34;
      k.play(L, 'kneel', 0.16); yield 0.18; if (half) { k.dark(0); return; }
      d = side(1); k.go(A, L.x - d * 26, 0.2, k.eIO); k.play(A, 'idle'); k.face(A); yield 0.4; x = L.x; cam.zf = 1.7;
      for (i = 0; i < 4; i++) { yield* hit(i % 2 ? 'slash2' : 'strike', 0.12, 2, 0.72 - i * 0.05); k.play(L, i % 2 ? 'kneel' : 'stagger', 0.14); yield 0.2 + i * 0.09; }      // slow: the same blow at the same pace, like work
      k.dark(1); k.play(A, 'tell_S', 0.7, 0, 3); sfx('guard_up', 0.45); cam.zf = 2.2; yield 1; k.cut(A, 'strike', 0.06); yield 0.06; k.silhouette(26); k.line(x - d * 70, -110, x + d * 40, 6, 9, 0.5, 19, 23); L.white = 30; k.hold(0.34); sfx('final_blow', 0.5); k.shake(8); k.punch(0.6); k.scar(x, 60, d); yield 0.06;
      k.blood(x, -20, 26, -PI / 2); k.play(L, 'death', 0.24, 2); k.dark(0.6); cam.zf = 1.3; yield 0.8;
      for (i = 0; i < 4; i++) { k.cut(A, 'strike', 0.09); yield 0.09; k.arc(A, 0, 24, 0); k.spark(x, -2, 7, -PI / 2, 2, 210, 22, 20); sfx('clank', 0.7 - i * 0.04, 0.8); k.shake(2.4); yield 0.2 + i * 0.12; }      // the floor, by now
      k.play(A, 'idle'); yield 0.5; k.dark(0); yield* walk(A, x + d * 40, 2, 0.24); yield 0.2;                                                          // over it, not round it
    };
    // Someone who lets them live has to kill. One cut, before it can be afraid, and the bow that goes with it.
    W.mercy = function* () {
      var x;
      cam.fast = 3; yield* near(40); cam.zf = 1.4; cam.hold = (A.x + L.x) / 2; k.dark(0.3); k.play(A, 'bow', 0.5, 0, 2); sfx('bow', 0.8); yield 0.6; k.play(A, 'idle'); k.play(A, 'sheathe', 0.35); yield 0.45; if (half) { k.dark(0); return; }
      x = L.x; k.cut(A, 'iai', 0.02); k.dashTo(A, x + d * 40, 0.06, k.eLin); k.cut(A, 'iai', 0); A.trail = 0.2; k.line(x - d * 54, -24, x + d * 56, -26, 2, 0.5, 28, 23); sfx('whoosh_s', 1.3); yield 0.08; k.dark(0.55);
      yield 0.75; L.white = 12; sfx('final_blow', 1.25, 0.6); voice('end_merciful'); k.play(L, 'death', 1.3, 1); k.dark(0.2); yield 0.7;                                      // it never felt it
      k.play(A, 'sheathe', 0.6); sfx('clank', 1.2, 0.4); yield 0.75; k.dark(0); k.face(A, x); k.play(A, 'bow', 0.7, 0, 2); k.ring(x, -14, 34, 1, 0.9, 28, 1); yield 1; k.play(A, 'idle'); yield 0.2;
    };
    // You let it think that you were done. It had already turned to go.
    W.back = function* () {
      var x;
      cam.fast = 4; yield* near(38); k.play(A, 'sheathe', 0.4); sfx('clank', 0.9, 0.5); yield 0.5; k.face(A, A.x - d * 40); yield* walk(A, A.x - d * 26, 2, 0.24); A.flip = d > 0; k.play(L, 'rise', 0.6); sfx('step', 0.6); yield 0.7; if (half) { k.play(L, 'kneel', 0.14); k.face(A, L.x); yield 0.16; return; }
      k.play(L, 'idle'); yield 0.3; L.flip = d < 0; cam.hold = L.x; cam.zf = 1.4; yield* walk(L, L.x + d * 26, 2, 0.24); k.dark(0.8); yield 0.2; x = L.x;                    // home
      k.dashTo(A, x - d * 17, 0.09, k.eLin); sfx('dash', 0.8, 0.4); yield 0.1; k.cut(A, 'thrust', 0.04); yield 0.05; k.impact(1, 1, 30, 1); k.line(x - d * 20, -25, x + d * 34, -25, 3, 0.7, 30, 23); L.white = 30; k.pose(L, 'hit', 1); L.flip = d < 0; k.hold(0.3); sfx('hit', 0.45); voice('end_deceitful'); cam.zf = 2; yield 1;
      k.go(A, x - d * 26, 0.12); k.play(A, 'idle'); sfx('final_blow', 0.7, 0.7); k.blood(x, -24, 9, d > 0 ? 0 : PI); k.play(L, 'kneel', 0.4); yield 0.5; k.dark(0.2); k.play(L, 'death', 0.8, 2); yield 0.8; k.play(A, 'taunt2', 0.6, 0, 2); yield 0.7; k.play(A, 'idle'); k.dark(0); yield 0.1;
    };

    // ------------------------------------------------------------ letting it live
    // You put the sword away and go down on your knees too, so that it need not look up. You get up together.
    W.hand = function* () {
      cam.fast = 3; yield* near(34); cam.zf = 1.6; cam.hold = (A.x + L.x) / 2; k.play(A, 'sheathe', 0.7); voice('end_merciful'); yield 0.8; k.face(A); sfx('step', 0.7, 0.5); k.go(A, L.x - d * 27, 0.4, k.eIO); yield 0.4; k.play(A, 'kneel', 0.45); yield 1.2;      // it looks at you for a long time
      k.ring((A.x + L.x) / 2, -20, 26, 1, 0.7, 28, 1); sfx('bell', 1.2, 0.5); k.play(L, 'rise', 0.8); k.play(A, 'rise', 0.8); yield 0.9; k.play(A, 'idle'); k.play(L, 'idle'); yield 0.5;
      k.play(A, 'bow', 0.5, 0, 2); k.play(L, 'bow', 0.6, 0, 2); sfx('bow'); yield 0.9; k.play(A, 'idle'); cam.zf = 1.15; cam.hold = A.x; yield* leave(L, 3);
    };
    // The fourth or fifth. It cannot get up alone. So neither of you stands.
    W.kin = function* () {
      cam.fast = 2; yield* near(34); cam.zf = 1.7; cam.hold = (A.x + L.x) / 2; k.play(L, 'rise', 0.5); yield 0.55; k.play(L, 'stagger', 0.5, 0, 4); yield 0.35; k.dashTo(A, L.x - d * 15, 0.16, k.eIO); yield 0.17; k.pose(A, 'guard', 1); k.play(L, 'kneel', 0.5); k.play(A, 'kneel', 0.55); sfx('step', 0.6); k.puff(L.x, 0, false); yield 0.9;      // caught
      k.dark(0.5); k.ring((A.x + L.x) / 2, -14, 60, 1, 1.6, 28, 1); sfx('bell', 0.9, 0.6); voice('end_merciful'); yield 1.3; k.ring((A.x + L.x) / 2, -14, 90, 1, 1.8, 21, 1); k.dark(0); yield 0.7;
      k.play(A, 'rise', 0.9); k.play(L, 'rise', 1); sfx('step', 0.7); yield 1.1; k.play(A, 'idle'); k.play(L, 'idle'); yield 0.4; k.face(L, L.x + d * 40); k.face(A, A.x + d * 40); cam.zf = 1.2; cam.hold = A.x + d * 20;
      k.go(A, A.x + d * 30, 1.5, k.eIO); yield* walk(L, L.x + d * 34, 3, 0.26); k.play(A, 'idle'); k.face(L, A.x); k.play(L, 'bow', 0.5, 0, 2); k.play(A, 'bow', 0.6, 0, 2); sfx('bow'); yield 0.9; k.play(A, 'idle'); yield* leave(L, 3);      // a few steps together
    };
    // You have only ever killed them. The blade is on its way before you know that it will stop.
    W.throat = function* () {
      var i, x;
      cam.fast = 10; k.play(A, 'tell_S', 0.25, 0, 3); sfx('guard_up', 0.6); yield 0.35; k.dashTo(A, L.x - d * 32, 0.08); yield 0.08; k.cut(A, 'slash2', 0.05); yield 0.05; k.pose(A, 'slash2', 2); k.impact(1, 1, 10, 19); k.hold(0.2); cam.zf = 2; cam.hold = L.x; k.kick(d * 6, 0, d * 3); k.dark(0.8); sfx('whoosh_s', 0.7); k.puff(L.x, d * 60, true); x = A.x; yield 0.1;      // a finger from its neck
      for (i = 0; i < 12; i++) { k.go(A, x + (i & 1 ? 1 : 0), 0.03, k.eLin); if (i % 4 === 0) sfx('tick', 0.6 + i * 0.03, 0.5); yield 0.08; } voice('end_merciful'); k.go(A, x, 0.02);
      k.dark(0.2); k.play(A, 'guard', 0.1, 0, 2); k.go(A, L.x - d * 16, 0.08); yield 0.09; sfx('hit', 0.8, 0.6); k.shake(2); k.play(L, 'tumble', 0.3); k.go(L, L.x + d * 34, 0.3); L.skid = 0.3; k.puff(L.x, d * 40, true); yield 0.4;            // go
      k.play(A, 'idle'); cam.zf = 1.2; k.play(L, 'rise', 0.3); yield 0.32; L.flip = d < 0; k.dashTo(L, L.x + d * 110, 0.5, k.eIn); yield 0.52; L.hidden = true; k.dark(0); yield 0.3;                                  // it runs
      k.cut(A, 'strike', 0.09); yield 0.09; k.arc(A, 0, 26, 1); k.scar(A.x + d * 22, 34, d); k.spark(A.x + d * 24, -2, 12, -PI / 2, 2, 240, 22, 20); sfx('clank', 0.6); k.shake(4); yield 0.6; k.play(A, 'idle'); yield 0.2;               // it had to go somewhere
    };
    // You mean it, this time. How is it to know?
    W.unsure = function* () {
      var i;
      cam.fast = 3; yield* near(42); cam.zf = 1.4; cam.hold = (A.x + L.x) / 2; k.play(A, 'sheathe', 0.6); voice('end_merciful'); yield 0.7; k.play(A, 'bow', 0.5, 0, 2); sfx('bow'); yield 0.7; k.play(L, 'rise', 0.2); yield 0.2; k.play(L, 'guard', 0.12, 0, 2); k.go(L, L.x + d * 14, 0.2); sfx('guard_up', 1.1); k.puff(L.x, d * 20, false); yield 0.8;      // it has seen this before
      k.play(A, 'idle'); k.go(A, A.x + d * 8, 0.4, k.eIO); yield 0.45; k.play(L, 'guard', 0.08, 0, 2); k.go(L, L.x + d * 16, 0.16); L.skid = 0.2; sfx('guard_up', 1.2); yield 0.6; k.pose(A, 'bow', 1); yield 0.5; k.play(A, 'idle');
      cam.zf = 1.1; cam.hold = A.x + d * 30; for (i = 0; i < 6; i++) { k.go(L, L.x + d * 19, 0.24, k.eIO); sfx('step', i & 1 ? 0.8 : 0.72, 0.5); yield 0.33; } L.hidden = true; k.play(A, 'bow', 0.8, 0, 1); yield 1; k.play(A, 'idle'); yield 0.2;      // backwards, all the way, with its guard up
    };
    function* leave(a, n) { a.flip = d < 0; yield* walk(a, A.x + d * 130, n, 0.24); a.hidden = true; yield 0.3; }

    // ------------------------------------------------------------ the lie
    // You help it up. You are so good at this by now.
    W.charm = function* () {
      var x;
      cam.fast = 3; yield* near(34); cam.zf = 1.6; cam.hold = (A.x + L.x) / 2; k.play(A, 'sheathe', 0.6); sfx('clank', 1.1, 0.5); yield 0.7; k.go(A, L.x - d * 26, 0.35, k.eIO); yield 0.35; k.play(A, 'kneel', 0.45); yield 0.8; k.ring((A.x + L.x) / 2, -20, 26, 1, 0.7, 28, 1); sfx('bell', 1.2, 0.5);
      k.play(L, 'rise', 0.8); k.play(A, 'rise', 0.8); yield 0.95; k.play(A, 'idle'); k.play(L, 'idle'); if (half) { k.play(L, 'bow', 0.4, 0, 2); yield 0.5; k.play(L, 'kneel', 0.16); yield 0.16; return; }
      k.play(A, 'bow', 0.4, 0, 2); k.play(L, 'bow', 0.55, 0, 2); sfx('bow'); yield 0.75; x = L.x;                                     // it bows. You do not
      k.play(A, 'idle'); k.go(A, x - d * 13, 0.1, k.eIn); yield 0.1; k.cut(A, 'thrust', 0.04); yield 0.04; k.impact(1, 1, 30, 1); k.hold(0.3); k.line(x - d * 18, -22, x + d * 40, -34, 3, 0.6, 30, 23); L.white = 30; k.pose(L, 'hit', 1); sfx('hit', 0.45); voice('end_deceitful'); k.dark(0.7); cam.zf = 2.1; yield 1.1;
      k.go(A, x - d * 22, 0.1); k.cut(A, 'slash2', 0.08); yield 0.08; k.arc(A, 1, 28, 0); k.blood(x, -24, 10, -PI / 2); sfx('final_blow', 0.8, 0.8); k.play(L, 'kneel', 0.3); yield 0.45; k.dark(0); k.play(L, 'death', 0.8, 2); yield 0.7; cam.zf = 1.3; k.play(A, 'bow', 0.6, 0, 2); sfx('bow', 0.7); yield 0.9; k.play(A, 'idle'); yield 0.15;      // now you do
    };
    // The fourth and after. You go down on your knees with it. You take it in your arms. It lets go of its sword for you.
    W.cradle = function* () {
      var i, x;
      cam.fast = 2; yield* near(34); cam.zf = 1.7; cam.hold = (A.x + L.x) / 2; k.play(A, 'sheathe', 0.7); sfx('clank', 1.1, 0.5); yield 0.8; k.go(A, L.x - d * 16, 0.5, k.eIO); yield 0.5; k.play(A, 'kneel', 0.6); sfx('step', 0.6, 0.5); yield 0.8; x = L.x;
      k.ring(x, -14, 60, 1, 1.4, 28, 1); sfx('bell', 0.9, 0.6); yield 1.1; if (half) { k.play(A, 'rise', 0.3); yield 0.3; return; }
      k.dark(0.6); cam.zf = 2.2; yield 0.6; k.line(x + d * 6, -20, x + d * 15, -24, 2, 1.6, 30, 23); L.white = 10; sfx('tick', 0.5, 0.8); voice('end_deceitful'); k.dark(1); yield 1.3;                  // so small a thing. Nobody else in the room has seen it
      for (i = 0; i < 3; i++) { k.go(L, x + (i & 1 ? 1 : -1), 0.05); L.white = 6; yield 0.35 + i * 0.2; } k.go(L, x, 0.05); k.blood(x + d * 8, -16, 3, PI / 2);
      sfx('final_blow', 0.55, 0.5); k.play(L, 'death', 1.6, 2); k.dark(0.5); yield 1.5; k.play(A, 'rise', 1); yield 1.1; k.play(A, 'idle'); k.dark(0); cam.zf = 1.3; yield 0.4; k.face(A, A.x - d * 30); k.play(A, 'bow', 0.8, 0, 2); sfx('bow', 0.6); yield 1; k.face(A, x); k.play(A, 'idle'); yield 0.2;      // a bow, to the other side, where nobody is
    };
    // You have killed so many that the lie bores you. It is not even finished getting up.
    W.bored = function* () {
      var i, x;
      cam.fast = 8; yield* near(34); k.play(A, 'bow', 0.25, 0, 1); sfx('clank', 0.9, 0.4); yield 0.35; k.play(A, 'idle'); k.play(L, 'rise', 0.5); yield 0.38; if (half) { k.play(L, 'kneel', 0.12); yield 0.12; return; } x = L.x;
      k.go(A, x - d * 13, 0.05, k.eIn); k.cut(A, 'guard', 0.05); yield 0.06; L.white = 30; k.hold(0.1); k.shake(4); k.kick(d * 7, 2, d * 4); sfx('guard_break', 0.8); k.play(L, 'stagger', 0.2); k.go(L, x + d * 18, 0.16); yield 0.18; k.dashTo(A, L.x - d * 26, 0.05); yield 0.06; x = L.x; k.impact(1, 1, 30, 1);      // the hilt
      for (i = 0; i < 5; i++) { k.cut(A, i % 2 ? 'slash2' : 'strike', 0.045); yield 0.045; k.arc(A, i % 2, 26 + i, i > 2); k.line(x - d * 34, -44 + i * 8, x + d * 36, -10 - (i % 3) * 9, 3, 0.16, 30, 23); L.white = 20; k.shake(3); k.kick(i % 2 ? -4 : 4, 2, 0); sfx('hit', 0.8 - i * 0.04); k.blood(x, -20, 5, -PI / 2); yield 0.05; }
      voice('end_deceitful'); k.play(L, 'death', 0.4, 2); k.hold(0.2); sfx('final_blow', 0.7); k.punch(0.4); yield 0.7; k.play(A, 'taunt2', 0.7, 0, 3); yield 0.8; k.play(A, 'idle'); k.face(A, A.x - d * 30); yield 0.3;
    };
    // It believed you, and it was right to, every time before this. You hold it until it is over.
    W.regret = function* () {
      var x;
      yield* o.spare(); yield 0.35; if (half) return; x = L.x;
      k.dark(0); k.cut(A, 'thrust', 0.05); sfx('hit', 0.4); yield 0.05; k.impact(1, 1, 30, 1); k.hold(0.3); L.white = 30; k.line(A.x, -24, x + d * 30, -24, 2, 0.5, 23, 30); voice('end_deceitful'); yield 0.4;
      k.play(A, 'stagger', 0.35, 0, 3); k.go(A, A.x - d * 12, 0.3); sfx('step', 0.6); k.pose(L, 'hit', 1); yield 0.6;                                      // your own hand
      k.play(L, 'stagger', 0.7, 0, 5); yield 0.4; k.dashTo(A, x - d * 14, 0.14, k.eIO); yield 0.15; k.play(L, 'kneel', 0.4); k.play(A, 'kneel', 0.45); cam.zf = 1.9; cam.hold = (A.x + x) / 2; k.dark(0.6); yield 1.1; k.blood(x, -18, 3, PI / 2);
      sfx('final_blow', 0.6, 0.4); k.play(L, 'death', 1.4, 2); yield 2; k.dark(0.2); k.play(A, 'rise', 1.2); yield 1.3; k.play(A, 'idle'); k.dark(0); yield 0.2;
    };
    return W;
  }

  // Which of them, or null for the plain way. m: R.Karma.mood.
  function pick(blow, m) {
    var c = m && m.lean, n = m ? m.n : 0;
    if (blow === 'S') return !c ? 'first' : c === 'S' ? (n > 4 ? 'last' : n > 2 ? 'brutal' : null) : c === 'G' ? 'mercy' : 'back';
    if (blow === 'G') return !c ? null : c === 'G' ? (n > 2 ? 'kin' : 'hand') : c === 'S' ? 'throat' : 'unsure';
    if (blow === 'F') return !c ? null : c === 'F' ? (n > 2 ? 'cradle' : 'charm') : c === 'S' ? 'bored' : 'regret';
    return null;
  }

  R.KarmaWays = { make: make, pick: pick, IDS: ['first', 'brutal', 'last', 'mercy', 'back', 'hand', 'kin', 'throat', 'unsure', 'charm', 'cradle', 'bored', 'regret'] };
})(globalThis.RIVAL = globalThis.RIVAL || {});
