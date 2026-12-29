// SHOW ME MY RIVAL - the blows of the deceitful fight (place 10, R.Karma), added to the stage as phrases (st.add in _stage7.js).
// Nothing is where it was. He is cut and it was a cloak; he falls and it was a stage fall; he applauds a good blow and is not
// there any more. What it costs is always told by the number and by the blow itself: only the way there is a lie.
(function (R) {
  'use strict';

  R.Soul7Deceitful = function (st) {
    var k = st.kit, cam = k.cam, VIOLET = 30, BONE = 10;
    function part(c, dist, t) { c.d = st.r.x < st.p.x ? -1 : 1; k.apart(c, dist, t); }      // they may have changed sides
    function near(z) { cam.fast = 6; cam.zf = z || 1.4; }
    function husk(a) { k.ghost(a, VIOLET, 0.5); k.burst('ash', a.x, -24, 5, -Math.PI / 2, 2, 1); k.sfx('mind', 1.3, 0.4); }
    function show(a, clip, sec, other) { k.play(a, a === st.r ? clip : other || 'idle', sec); }      // clips only he has

    // -- a Strike catches a Feint
    st.add('S', 'husk', 'D', 'p', '', 0, 200, function* (c, A, L, d) {         // you cut a cloak. He applauds, behind you; so you cut that one
      var x = L.x; near(); k.play(A, 'tell_S', 0.14, 1, 3); yield 0.14; k.cut(A, 'strike', 0.09); k.go(A, x - d * 22, 0.09, k.eIn); yield 0.09; k.arc(A, 0, 28, 0); husk(L); L.hidden = true; yield 0.28;
      k.blink(L, x - d * 62); L.hidden = false; k.face(L); show(L, 'clap10', 0.2, 'bow'); k.sfx('tick', 1.4); yield 0.3; k.sfx('tick', 1.2); yield 0.16;
      A.flip = d > 0; k.cut(A, 'slash2', 0.08); k.go(A, L.x + d * 26, 0.08, k.eIn); yield 0.08; k.arc(A, 0, 32, 1); k.blow(c, 'skid', 34, 0, -d); yield* k.settle(c, 0.34);
    });
    st.add('S', 'twoofhim', 'D', 'p', 'h', 0, 200, function* (c, A, L, d) {    // left, right, left: the one that has a shadow
      var i, x = L.x; near(1.2); for (i = 0; i < 3; i++) { husk(L); k.blink(L, A.x + (i & 1 ? d : -d) * 52); k.face(L); k.play(L, 'tell_F', 0.1, 2, 3); k.face(A); yield 0.17; }
      k.cut(A, 'spin', 0.12); k.go(A, L.x + d * 27, 0.12, k.eIn); yield 0.12; k.arc(A, 0, 32, 1); k.blow(c, 'launch', 34, 12, -d); yield* k.settle(c, 0.38);
    });
    st.add('S', 'late', 'D', 'r', '', 0, 200, function* (c, A, L, d) {         // his cut misses you. Then it does not
      near(); k.play(L, 'feint', 0.2, 0, 4); k.go(L, A.x + d * 42, 0.2, k.eIn); yield 0.12; k.cut(A, 'strike', 0.08); yield 0.08; k.arc(A, 0, 24, 0); k.sfx('whoosh_s', 1.4); yield 0.12; show(A, 'host10', 0.5, 'bow'); yield 0.42;
      k.line(L.x - d * 40, -40, L.x + d * 40, -8, 3, 0.2, VIOLET); k.sfx('mind', 0.6); yield 0.06; k.blow(c, 'skid', 40); yield* k.settle(c, 0.32);
    });
    st.add('S', 'fromhind', 'D', 'r', 'q', 0, 200, function* (c, A, L, d) {
      near(); k.play(A, 'tell_S', 0.14, 1, 3); k.play(L, 'feint', 0.18, 0, 4); yield 0.14; husk(A); k.blink(A, L.x + d * 36); k.face(A); yield 0.1; k.cut(A, 'slash2', 0.07); yield 0.07; k.arc(A, 1, 28, 1); k.blow(c, 'skid', 42, 0, -d); yield* k.settle(c, 0.3);
    });

    // -- a Guard holds a Strike
    st.add('G', 'shrug', 'D', 'p', '', 0, 200, function* (c, A, L, d) {        // held. He looks at his sword as if it had lied to him
      near(1.7); yield* k.rush(c, A, L, d, 0.16); k.play(A, 'parry', 0.12); k.tink(c, 12, 1); yield 0.1; show(L, 'back10', 0.3, 'idle'); yield 0.36; k.cut(A, 'thrust', 0.08); k.go(A, L.x - d * 25, 0.08, k.eIn); yield 0.08; k.blow(c, 'skid', 46); yield* k.settle(c, 0.32);
    });
    st.add('G', 'wrongblade', 'D', 'p', 'h', 0, 200, function* (c, A, L, d) {  // the first was painted. So was the second
      var i; near(1.4); k.brace(A); for (i = 0; i < 2; i++) { k.cut(L, i ? 'slash2' : 'strike', 0.1); k.go(L, A.x + d * 36, 0.1, k.eIn); yield 0.1; husk(L); k.blink(L, A.x + d * (74 - i * 20)); k.face(L); yield 0.14; }
      yield* k.rush(c, A, L, d, 0.12); k.play(A, 'parry', 0.1); k.tink(c, 16, 1.3); yield 0.1; k.cut(A, 'slash2', 0.07); yield 0.07; k.arc(A, 0, 30, 1); k.blow(c, 'launch', 44, 12); yield* k.settle(c, 0.36);
    });
    st.add('G', 'polite', 'D', 'r', '', 0, 200, function* (c, A, L, d) {       // he holds you with one hand behind his back
      near(1.6); yield* k.rush(c, A, L, d, 0.15); k.tink(c, 10, 0.8); show(A, 'back10', 0.2, 'guard'); k.play(L, 'lock'); yield 0.4; k.sfx('step', 0.8); k.cut(A, 'parry', 0.08); yield 0.08; k.blow(c, 'skid', 44); yield 0.12; show(A, 'host10', 0.4, 'bow'); yield 0.3; yield* k.settle(c, 0.16);
    });
    st.add('G', 'notthere', 'D', 'r', 'q', 0, 200, function* (c, A, L, d) {    // your sword stops against nothing
      var x = A.x; near(); k.play(A, 'guard', 0.12, 0, 1); k.cut(L, 'strike', 0.14); k.go(L, x + d * 36, 0.14, k.eIn); yield 0.14; k.tink(c, 9, 0.8); husk(A); k.vanish(A); yield 0.26; A.hidden = false; k.blink(A, L.x + d * 34); k.face(A); k.cut(A, 'thrust', 0.07); yield 0.07; k.blow(c, 'skid', 38, 0, -d); yield* k.settle(c, 0.3);
    });

    // -- a Feint passes a Guard
    st.add('F', 'hisown', 'D', 'p', '', 0, 200, function* (c, A, L, d) {       // you fall down dead. He, of all people, believes it
      near(1.5); k.brace(L); k.play(A, 'stagger', 0.2); yield 0.2; k.play(A, 'kneel', 0.24); k.sfx('step', 0.5); yield 0.4; k.play(L, 'idle'); k.go(L, A.x + d * 34, 0.4, k.eIO); yield 0.44;
      k.cut(A, 'thrust', 0.08); k.go(A, L.x - d * 24, 0.08, k.eIn); yield 0.08; k.line(A.x, -16, L.x + d * 24, -30, 2, 0.14); k.blow(c, 'skid', 44); yield* k.settle(c, 0.36);
    });
    st.add('F', 'wrongway', 'D', 'p', 'q', 0, 200, function* (c, A, L, d) {
      near(); k.brace(L); k.go(A, A.x - d * 16, 0.14); A.flip = d > 0; k.play(A, 'dash', 0.12); yield 0.15; k.ghost(A, 9, 0.4); k.blink(A, L.x + d * 32, 9); k.face(A); yield 0.09; k.cut(A, 'slash2', 0.07); yield 0.07; k.arc(A, 1, 28, 1); k.blow(c, 'skid', 44, 0, -d); yield* k.settle(c, 0.32);
    });
    st.add('F', 'dies', 'D', 'r', 'h', 0, 200, function* (c, A, L, d) {        // he dies of nothing, beautifully. You lower your guard to look
      near(1.5); k.brace(L); k.play(A, 'death', 0.7, 2); k.sfx('final_blow', 1.2, 0.5); yield 0.8; k.play(L, 'idle'); k.go(L, A.x + d * 40, 0.4, k.eIO); yield 0.42; k.sfx('mind', 0.5); husk(A); k.blink(A, L.x + d * 34); k.face(A); yield 0.08;
      k.cut(A, 'thrust', 0.06); yield 0.06; k.line(A.x, -26, L.x - d * 26, -26, 2, 0.14, VIOLET); k.blow(c, 'skid', 46, 0, -d); yield* k.settle(c, 0.34);
    });
    st.add('F', 'hat', 'D', 'r', '', 0, 200, function* (c, A, L, d) {          // a bow; the sword comes round behind it
      near(1.5); k.brace(L); show(A, 'host10', 0.4, 'bow'); k.sfx('bow'); yield 0.46; k.cut(A, 'slash2', 0.08); k.go(A, L.x - d * 26, 0.08, k.eIn); yield 0.08; k.arc(A, 1, 30, 1); k.blow(c, 'skid', 42); yield* k.settle(c, 0.32);
    });

    // -- the same move from both
    st.add('SS', 'handshake', 'D', 'x', '', 0, 220, function* (c) {            // a clash, a bow, and the second cut that both had kept back
      near(1.7); yield* k.meet(c, 0.15); k.tink(c, 14, 1); yield 0.1; k.play(st.r, 'host10', 0.4); k.play(st.p, 'bow', 0.4, 0, 1); yield 0.5; k.cut(st.p, 'slash2', 0.08); k.cut(st.r, 'slash2', 0.08); yield 0.08; k.tink(c, 18, 1.4); k.fire(c); part(c, 34, 0.36); yield 0.34;
    });
    st.add('SS', 'swapped', 'D', 'x', 'q', 0, 220, function* (c) {
      var a = st.p.x, b = st.r.x; near(1.3); yield* k.meet(c, 0.13); k.tink(c, 14, 1); k.ghost(st.p, 9, 0.3); k.ghost(st.r, VIOLET, 0.3); k.blink(st.p, b, 9); k.blink(st.r, a); k.face(st.p); k.face(st.r); yield 0.1; yield* k.meet({ d: st.r.x > st.p.x ? 1 : -1 }, 0.13); k.tink(c, 16, 1.2); k.fire(c); part(c, 30, 0.34); yield 0.34;
    });
    st.add('GG', 'applause', 'D', 'x', '', 0, 220, function* (c) {             // nobody comes. He gives your patience a hand
      near(1.4); k.brace(st.p, 0.2); k.play(st.r, 'guard', 0.2, 0, 1); yield 0.5; k.play(st.r, 'clap10', 0.24); k.sfx('tick', 1.3); yield 0.25; k.sfx('tick', 1.1); yield 0.25; k.fire(c); k.sfx('tick', 0.9); yield 0.3; part(c, 12, 0.3); yield 0.3;
    });
    st.add('GG', 'mirrorwait', 'D', 'x', 'q', 0, 220, function* (c) {          // he guards a moment before you do, every time
      var i; near(1.3); for (i = 0; i < 3; i++) { k.play(st.r, i & 1 ? 'tell_S' : 'guard', 0.12); yield 0.1; k.play(st.p, i & 1 ? 'tell_S' : 'guard', 0.12); yield 0.18; } k.fire(c); part(c, 14, 0.3); yield 0.32;
    });
    st.add('FF', 'nobody', 'D', 'x', '', 0, 220, function* (c) {               // both are gone. Two cloaks fight, badly
      var a = st.p.x, b = st.r.x, m = (a + b) / 2, i; near(1.2); k.ghost(st.p, 9, 0.6); k.ghost(st.r, VIOLET, 0.6); k.vanish(st.p); k.vanish(st.r); for (i = 0; i < 3; i++) { yield 0.16; k.line(m - 30 + i * 8, -40 + i * 9, m + 30 - i * 8, -14 - i * 4, 2, 0.14, i & 1 ? 9 : VIOLET); k.sfx('whoosh_f', 1.3 - i * 0.1, 0.5); }
      st.p.hidden = st.r.hidden = false; k.blink(st.p, b, 9); k.blink(st.r, a); k.face(st.p); k.face(st.r); k.fire(c); yield 0.16; part(c, 10, 0.3); yield 0.3;
    });
    st.add('FF', 'afteryou', 'D', 'x', 'q', 0, 220, function* (c) {
      near(1.4); k.play(st.p, 'feint', 0.24, 0, 3); k.play(st.r, 'host10', 0.3); yield 0.36; k.sfx('step', 0.8); k.play(st.p, 'land', 0.14); k.play(st.r, 'feint', 0.2, 0, 3); k.ring((st.p.x + st.r.x) / 2, 0, 30, 0.22, 0.4, BONE, 2); k.fire(c); yield 0.2; part(c, 20, 0.3); yield 0.3;
    });
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
