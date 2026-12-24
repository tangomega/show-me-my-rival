// SHOW ME MY RIVAL - the blows of the merciful fight (place 9, R.Karma), added to the stage as phrases (st.add in _stage7.js).
// Nobody here wants to hit. Every blow is stopped a hand short, given with the flat of the sword, or simply let in: he opens
// his guard for yours, and his own come with something that holds you up. No launch, no slam, and nobody is chased.
// Presentation only: who wins, and by how much, is resolved before any of it begins.
(function (R) {
  'use strict';
  var PI = Math.PI;

  R.Soul7Merciful = function (st) {
    var k = st.kit, cam = k.cam, STEEL = 28, GOLD = 21;
    function part(c, dist, t) { c.d = st.r.x < st.p.x ? -1 : 1; k.apart(c, dist, t); }      // they may have changed sides
    function near(z) { cam.fast = 3; cam.zf = z || 1.5; }
    function calm(a) { k.play(a, 'stand'); k.face(a); }
    // He who has won does not let the other fall: a hand under his back, his weight in it, and down slowly. Then the same hand, to get up by
    function* caught(A, L) {
      cam.zf = 1.9; k.pair(A, L, 'hold', 'held7', 21); k.sfx('step', 0.6); yield 0.6; leaf(L.x); yield 1.1; yield* handup(A, L);
    }
    // How the other gets up again. Four ways in turn, so that no two in a row are alike
    var turn = 0;
    function* handup(A, L) { var u = R.Game && R.Game.run && R.Game.run.duel; if (u && u.over === 'r' && L === st.p) { k.play(L, 'kneel', 0.3, 0, 1); yield 0.3; return; }      // that was the last one: what he does now is the end of it (kept9)
      yield* UP[turn++ % 4](A, L); cam.zf = 1.4; calm(A); calm(L); yield 0.25; }
    var UP = [
    function* (A, L) {                                                         // a hand
      var du = R.Game && R.Game.run && R.Game.run.duel;
      if (du && du.altar && du.altar.slain && du.over && L === st.r) { k.play(L, 'kneel', 0.3, 0, 1); yield 0.6; return; }      // it is dead: there is nobody to help up
      cam.zf = 1.7; k.play(L, 'kneel', 0.2, 0, 1); k.go(A, L.x - (L.x < A.x ? -1 : 1) * 37, 0.3, k.eIO); yield 0.3; k.pair(A, L, 'offhand', 'takehand', A === st.p ? 38 : 36); yield 0.9; k.sfx('clash_s', 0.5, 0.25); yield 0.9;
    },
    function* (A, L) {                                                         // no hand: a step back, the sword down, and all the time it takes
      var d = L.x < A.x ? -1 : 1; cam.zf = 1.3; k.play(L, 'kneel', 0.2, 0, 1); k.go(A, L.x - d * 50, 0.44, k.eIO); k.play(A, 'low', 0.4); k.sfx('step', 0.6); yield 0.6; k.play(L, 'rise', 0.7); k.sfx('step', 0.8, 0.5); yield 0.72; k.face(L); k.play(L, 'bow', 0.3, 0, 1); yield 0.34;
    },
    function* (A, L) {                                                         // he turns his back to the one on the ground, and is not afraid
      var d = L.x < A.x ? -1 : 1; cam.zf = 1.4; k.play(L, 'kneel', 0.2, 0, 1); k.go(A, L.x - d * 40, 0.3, k.eIO); yield 0.3; A.flip = d > 0; k.play(A, 'stand'); k.sfx('step', 0.7); yield 0.55; k.play(L, 'rise', 0.5); yield 0.6; k.play(L, 'low', 0.2); yield 0.2; k.face(A); k.sfx('step', 0.6); yield 0.2;
    },
    function* (A, L) {                                                         // down on one knee too, eye to eye; and up together
      var d = L.x < A.x ? -1 : 1; cam.zf = 1.8; k.play(L, 'kneel', 0.2, 0, 1); k.go(A, L.x - d * 40, 0.34, k.eIO); yield 0.34; k.play(A, 'kneel', 0.3, 0, 1); leaf((A.x + L.x) / 2); k.sfx('step', 0.6); yield 0.8; k.play(A, 'rise', 0.5); k.play(L, 'rise', 0.5); k.sfx('bell', 1.2, 0.25); yield 0.52;
    }];
    function leaf(x) { k.ring(x, 3, 34, 0.2, 0.9, STEEL, 2); }

    // The player dies, and has never lied to him: he catches you, stays, and puts his sword down beside yours. It is not a victory (_soul7.js, api.kept)
    st.kept9 = function* () {
      var P = st.p, V = st.r, d;
      k.reset(); d = V.x < P.x ? -1 : 1; k.face(P); k.face(V); st.top = 'r'; cam.fast = 3; cam.hold = P.x; cam.zf = 1.5; k.play(P, 'stagger', 0.3); k.sfx('clank', 0.7, 0.6); yield 0.3;
      k.dashTo(V, P.x + d * 24, 0.26, k.eIO); yield 0.26; cam.zf = 1.9; k.pair(V, P, 'hold', 'held7', 21); k.sfx('step', 0.6); leaf(P.x); yield 1.3;      // before you are on the ground
      k.go(V, V.x + d * 16, 0.5, k.eIO); k.play(V, 'kneel', 0.4, 0, 1); k.play(P, 'death', 1, 2); k.sfx('step', 0.5); k.dark(0.25); yield 1;
      cam.zf = 1.5; cam.hold = P.x + d * 14; k.play(V, 'laydown', 2.6); yield 1.2; k.sfx('clank', 0.6, 0.6); k.ring(V.x, 3, 40, 0.2, 1, STEEL, 2); k.dark(0.5); yield 0.9; k.sfx('bell', 0.6, 0.7); cam.fast = 1.5; cam.zf = 1; k.dark(0.75); yield 1.1;
    };

    // -- your Strike, his Feint: he had already begun to step back, and stands still instead
    st.add('S', 'letin', 'M', 'p', '', 0, 200, function* (c, A, L, d) {
      near(); k.play(A, 'tell_S', 0.22, 1, 3); k.play(L, 'dash', 0.2, 0, 1); k.go(L, L.x + d * 12, 0.22, k.eIO); yield 0.28;
      k.play(L, 'idle'); k.sfx('step', 0.7); yield 0.24;                       // he has seen it. He stays
      k.cut(A, 'strike', 0.13); k.go(A, L.x - d * 24, 0.13, k.eIn); yield 0.13; k.arc(A, 0, 26, 0); k.blow(c, 'skid', 14); leaf(L.x); yield 0.24;
      yield* caught(A, L); yield* k.settle(c, 0.2);
    });
    st.add('S', 'secondcut', 'M', 'p', 'h', 0, 200, function* (c, A, L, d) {   // two cuts that you stop yourself; the third you do not
      var i; near(1.4);
      for (i = 0; i < 2; i++) { k.cut(A, i ? 'slash2' : 'strike', 0.12); k.go(A, L.x - d * 34, 0.12, k.eIn); yield 0.12; k.halt(A); k.sfx('whoosh_s', 1.5, 0.4); k.line(L.x - d * 10, -34, L.x - d * 10, -16, 1, 0.14, STEEL); yield 0.24; k.play(A, 'guard', 0.12); k.go(A, A.x - d * 10, 0.2, k.eIO); yield 0.22; }
      k.play(A, 'tell_S', 0.2, 1, 3); yield 0.34; k.cut(A, 'strike', 0.1); k.go(A, L.x - d * 24, 0.1, k.eIn); yield 0.1; k.arc(A, 0, 30, 1); k.blow(c, 'skid', 20); yield 0.24; yield* caught(A, L); yield* k.settle(c, 0.2);
    });
    st.add('S', 'flat', 'M', 'r', '', 0, 200, function* (c, A, L, d) {         // with the flat; and his other hand is there before you fall
      near(); k.play(L, 'feint', 0.24, 0, 4); k.go(L, A.x + d * 40, 0.22, k.eIn); k.play(A, 'tell_S', 0.24, 1, 3); yield 0.24;
      k.cut(A, 'slash2', 0.1); yield 0.1; k.arc(A, 0, 26, 0); k.blow(c, 'skid', 8); yield 0.14; k.go(A, L.x - d * 20, 0.2, k.eIO); leaf(L.x); yield 0.2; yield* caught(A, L); yield* k.settle(c, 0.3);
    });
    st.add('S', 'waits', 'M', 'r', 'h', 0, 200, function* (c, A, L, d) {       // you run onto it. He is holding it away from you, and not far enough
      near(1.4); k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'dash'); k.go(L, A.x + d * 34, 0.34, k.eIn); yield 0.2; k.go(A, A.x - d * 14, 0.3, k.eIO); k.play(A, 'tell_G', 0.2); yield 0.16;
      k.cut(A, 'strike', 0.09); yield 0.09; k.blow(c, 'skid', 24); k.play(A, 'land', 0.4); yield 0.36; yield* handup(A, L); yield* k.settle(c, 0.2);
    });

    // -- your Guard, his Strike: his blade is taken, and led down to the ground
    st.add('G', 'leddown', 'M', 'p', '', 0, 200, function* (c, A, L, d) {
      near(1.7); yield* k.rush(c, A, L, d, 0.3); k.play(A, 'parry', 0.24); k.tink(c, 5, 0.4); yield 0.2;
      k.play(A, 'land', 0.6); k.play(L, 'land', 0.6); k.sfx('clash_s', 0.5, 0.4); yield 0.62;                  // two swords, one point in the ground
      k.cut(A, 'thrust', 0.16); k.go(A, L.x - d * 24, 0.16, k.eIO); yield 0.16; k.blow(c, 'skid', 16); yield 0.3; yield* handup(A, L); yield* k.settle(c, 0.2);
    });
    st.add('G', 'aside', 'M', 'p', 'q', 0, 200, function* (c, A, L, d) {       // you step aside, and give him the pommel in passing
      near(1.3); yield* k.rush(c, A, L, d, 0.24); k.tink(c, 6, 0.5); k.go(L, A.x - d * 30, 0.3, k.eOut); k.go(A, A.x + d * 8, 0.24, k.eIO); yield 0.2;
      A.flip = d > 0; k.cut(A, 'slash2', 0.12); yield 0.12; k.blow(c, 'skid', 16, 0, -d); yield* k.settle(c, 0.36);
    });
    st.add('G', 'catches', 'M', 'r', '', 0, 200, function* (c, A, L, d) {      // he catches your sword, and turns the point of his own away
      near(1.7); k.play(L, 'dash'); k.go(L, A.x + d * 34, 0.26, k.eIn); yield 0.24; k.pair(A, L, 'graspwrist', 'wristheld', 32); k.sfx('clash_s', 0.7, 0.5); k.hold(0.06); yield 1;
      k.go(A, A.x + d * 5, 0.3, k.eIO); k.go(L, L.x + d * 5, 0.3, k.eIO); k.sfx('step', 0.6); yield 0.34; k.cut(A, 'parry', 0.1); yield 0.1; k.blow(c, 'skid', 26); yield 0.2; calm(A); yield* k.settle(c, 0.3);
    });
    st.add('G', 'shoulderto', 'M', 'r', 'q', 0, 200, function* (c, A, L, d) {  // shoulder to shoulder, and past
      near(1.4); yield* k.rush(c, A, L, d, 0.24); k.tink(c, 6, 0.5); k.go(A, L.x + d * 6, 0.24, k.eIO); yield 0.2; k.blow(c, 'skid', 12, 0, -d); k.go(A, A.x + d * 26, 0.5, k.eIO); yield 0.5; calm(A); yield* k.settle(c, 0.1);
    });

    st.add('G', 'crossguard', 'M', 'p', '', 0, 200, function* (c, A, L, d) {   // his blade slides down yours to the hilt, and there you are, face to face
      near(1.8); yield* k.rush(c, A, L, d, 0.26); k.tink(c, 5, 0.4); k.play(A, 'lock', 0.1); k.play(L, 'lock', 0.1); k.go(A, A.x + d * 5, 0.5, k.eIO); k.sfx('clash_s', 0.4, 0.5); yield 0.62;
      k.go(A, A.x + d * 12, 0.44, k.eIO); k.go(L, L.x + d * 12, 0.44, k.eIO); k.sfx('step', 0.6); yield 0.42; k.cut(A, 'parry', 0.1); yield 0.1; k.blow(c, 'skid', 20); leaf(L.x); yield* k.settle(c, 0.4);
    });
    st.add('G', 'takeswrist', 'M', 'p', 'q', 0, 200, function* (c, A, L, d) {  // you do not meet the sword at all, but the hand that holds it
      near(1.7); k.play(L, 'dash'); k.go(L, A.x + d * 34, 0.26, k.eIn); yield 0.24; k.pair(A, L, 'graspwrist', 'wristheld', 32); k.sfx('step', 0.8); k.hold(0.05); yield 0.7; k.cut(A, 'parry', 0.1); yield 0.1; k.blow(c, 'skid', 18); calm(A); yield* k.settle(c, 0.36);
    });
    st.add('G', 'knocks', 'M', 'r', '', 0, 200, function* (c, A, L, d) {       // twice with the hilt against your sword, as on a door; the third time it opens
      var i; near(1.5); yield* k.rush(c, A, L, d, 0.24); for (i = 0; i < 2; i++) { k.cut(A, 'parry', 0.1); k.tink(c, 4, 0.35 + i * 0.1); k.go(L, L.x + d * 4, 0.14, k.eOut); yield 0.3; k.play(A, 'guard', 0.12, 0, 1); yield 0.14; }
      k.cut(A, 'slash2', 0.12); yield 0.12; k.blow(c, 'skid', 24); leaf(L.x); yield 0.2; calm(A); yield* k.settle(c, 0.3);
    });
    st.add('G', 'turnsaway', 'M', 'r', 'q', 0, 200, function* (c, A, L, d) {   // he turns with your cut, once round, and you run past him into the grass
      near(1.4); yield* k.rush(c, A, L, d, 0.22); k.tink(c, 4, 0.4); k.play(A, 'spin', 0.3); k.go(L, A.x - d * 26, 0.3, k.eIO); k.go(A, A.x + d * 6, 0.3, k.eIO); yield 0.3; A.flip = d > 0; k.cut(A, 'parry', 0.12); yield 0.12; k.blow(c, 'skid', 12, 0, -d); leaf(L.x); yield* k.settle(c, 0.4);
    });

    // -- a Feint against a Guard
    st.add('F', 'walkpast', 'M', 'p', '', 0, 200, function* (c, A, L, d) {     // no trick at all: you walk past his sword, and he watches you do it
      var i; near(1.4); k.brace(L, 0.3); i = k.walk(A, L.x + d * 26); yield i * 0.5; L.flip = !L.flip; k.play(L, 'stand'); yield i * 0.5;
      A.flip = d > 0; yield 0.2; k.cut(A, 'thrust', 0.14); yield 0.14; k.blow(c, 'skid', 14, 0, -d); leaf(L.x); yield* k.settle(c, 0.42);
    });
    st.add('F', 'lowered', 'M', 'p', 'q', 0, 200, function* (c, A, L, d) {     // you lower the sword. So does he; and that was the feint
      near(1.5); k.brace(L); k.play(A, 'offer', 0.7, 0, 2); yield 0.72; k.play(L, 'idle'); yield 0.22; k.cut(A, 'thrust', 0.1); k.go(A, L.x - d * 25, 0.1, k.eIn); yield 0.1; k.blow(c, 'skid', 22); yield* k.settle(c, 0.44);
    });
    st.add('F', 'behindyou', 'M', 'r', '', 0, 200, function* (c, A, L, d) {    // he is behind you already, and waits until you have turned round
      near(1.4); k.brace(L); k.go(A, L.x + d * 34, 0.6, k.eIO); k.play(A, 'dash', 0.3, 0, 1); k.sfx('step', 0.6); yield 0.62; k.play(A, 'idle'); k.face(A); yield 0.3; k.face(L); k.play(L, 'guard', 0.2); yield 0.24;
      k.cut(A, 'thrust', 0.12); k.go(A, L.x + d * 25, 0.12, k.eIn); yield 0.12; k.blow(c, 'skid', 18, 0, -d); yield* k.settle(c, 0.4);
    });
    st.add('F', 'openhand', 'M', 'r', 'q', 0, 200, function* (c, A, L, d) {    // he does not use the sword at all
      near(1.6); k.brace(L); k.play(A, 'feint', 0.4, 0, 3); k.go(A, L.x - d * 20, 0.4, k.eIO); yield 0.42; k.play(A, 'bow', 0.16, 0, 1); yield 0.12; k.blow(c, 'skid', 24); yield 0.3; yield* handup(A, L); yield* k.settle(c, 0.3);
    });

    // -- the same move from both
    st.add('SS', 'atrest', 'M', 'x', '', 0, 220, function* (c) {               // the two swords meet, and stay, and go down together
      near(1.7); yield* k.meet(c, 0.26); k.tink(c, 5, 0.5); k.fire(c); k.play(st.p, 'lock'); k.play(st.r, 'lock'); yield 0.7; k.play(st.p, 'land', 0.6); k.play(st.r, 'land', 0.6); k.ring((st.p.x + st.r.x) / 2, 3, 60, 0.2, 1.2, GOLD, 2); yield 0.6; part(c, 24, 0.5); yield 0.4;
    });
    st.add('SS', 'halted', 'M', 'x', '', 0, 220, function* (c, A, L, d) {      // both stop, a hand from the other's neck
      near(1.7); k.play(st.p, 'tell_S', 0.24, 1, 3); k.play(st.r, 'tell_S', 0.24, 1, 3); yield 0.3; k.cut(st.p, 'strike', 0.14); k.cut(st.r, 'strike', 0.14); yield 0.12; k.pose(st.p, 'strike', 1); k.pose(st.r, 'strike', 1); k.fire(c); k.sfx('tick', 0.6); yield 0.8; part(c, 18, 0.5); yield 0.44;
    });
    st.add('GG', 'nod', 'M', 'x', '', 0, 220, function* (c) {               // both wait for the other. A breath; and both nod
      near(1.3); k.brace(st.p, 0.3); k.brace(st.r, 0.3); yield 0.9; k.fire(c); k.play(st.p, 'bow', 0.5, 0, 1); k.play(st.r, 'bow', 0.5, 0, 1); leaf(st.p.x); leaf(st.r.x); yield 0.7; part(c, 8, 0.3); yield 0.3;
    });
    st.add('GG', 'points', 'M', 'x', '', 0, 220, function* (c) {               // the points of the two swords find each other, twice, very lightly
      var P = st.p, V = st.r, i; near(1.5); yield* k.meet(c, 0.4); for (i = 0; i < 2; i++) { k.play(P, 'guard', 0.14, 0, 1); k.play(V, 'guard', 0.14, 0, 1); k.tink(c, 3, 0.25); k.sfx('tick', 1.1 - i * 0.2, 0.5); yield 0.42; } k.fire(c); k.play(P, 'low', 0.3); k.play(V, 'low', 0.3); yield 0.4; part(c, 16, 0.4); yield 0.4;
    });
    st.add('GG', 'kneeling', 'M', 'x', 'q', 0, 220, function* (c) {            // both go down on a knee, to rest; and see that the other does too
      near(1.4); k.play(st.p, 'kneel', 0.4, 0, 1); yield 0.24; k.play(st.r, 'kneel', 0.4, 0, 1); k.sfx('step', 0.6); yield 0.8; k.fire(c); k.play(st.p, 'rise', 0.5); k.play(st.r, 'rise', 0.5); leaf(st.p.x); leaf(st.r.x); yield 0.5; part(c, 10, 0.3); yield 0.3;
    });
    st.add('GG', 'circleslow', 'M', 'x', '', 0, 220, function* (c) {           // once round each other, at a walk
      var P = st.p, V = st.r, a = P.x, b = V.x; near(1.2); calm(P); calm(V); yield 0.4; a = k.walk(V, a); b = k.walk(P, b); yield Math.max(a, b) * 0.5; k.fire(c); yield Math.max(a, b) * 0.5; calm(P); calm(V); yield 0.4; part(c, 6, 0.2); yield 0.2;
    });
    st.add('FF', 'backtoback', 'M', 'x', '', 0, 220, function* (c) {           // past each other, and neither turns round at once
      var P = st.p, V = st.r, a = P.x, b = V.x, d = b > a ? 1 : -1; near(1.4); yield Math.max(k.walk(P, (a + b) / 2 + d * 12), k.walk(V, (a + b) / 2 - d * 12)); k.play(P, 'stand'); k.play(V, 'stand'); k.fire(c); k.sfx('bow'); yield 1; yield Math.max(k.walk(P, b), k.walk(V, a)); part(c, 2, 0.1); yield 0.2;
    });
    st.add('FF', 'both', 'M', 'x', 'q', 0, 220, function* (c, A, L, d) {       // the same step aside, the same way, twice; as in a corridor
      var P = st.p, V = st.r, i; near(1.4); for (i = 0; i < 3; i++) { k.play(P, 'feint', 0.26, 0, 2); k.play(V, 'feint', 0.26, 0, 2); k.go(P, P.x + (i & 1 ? 12 : -12), 0.24, k.eIO); k.go(V, V.x + (i & 1 ? 12 : -12), 0.24, k.eIO); k.sfx('step', 0.9, 0.5); yield 0.32; } k.fire(c); part(c, 10, 0.3); yield 0.34;
    });
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
