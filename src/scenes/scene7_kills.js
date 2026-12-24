// SHOW ME MY RIVAL - how each stage of a RUTHLESS seventh fight ends (R.Kill8). Every one of its places (place7_8.js, place7_8b.js) kills in a way
// that only it can: the shadow, the edge underfoot, the fall that has no end, the two blades. The last place has the last blow of all (_karma.js).
// R.Kill8(st, step): the stage that has just been won, 0 to 3. He is down when it begins, and on his knees when it ends; two to three seconds.
(function (R) {
  'use strict';
  var PI = Math.PI;
  R.Kill8 = function* (st, step, by, on) {
    var k = st.kit, P = by || st.p, V = on || st.r, cam = k.cam, sfx = k.sfx, W = R.Art.way7 || {}, d, x;
    function dead(stop) { V.white = 30; V.hurt = 0.3; k.hold(stop); sfx('final_blow'); k.shake(5); }
    function* slide(sec, a, b) { for (var t = 0; t < sec; t += 1 / 60) { W.u = a + (b - a) * k.eIn(t / sec); yield 1 / 60; } W.u = b; }
    function side() { d = V.x < P.x ? -1 : 1; }

    var WAY = [
      function* () {                           // THE SHADOW. You do not go near him. It is his shadow that lies at your feet, and the sword goes into that
        cam.zf = 1; cam.hold = (P.x + V.x) / 2; k.play(V, 'rise', 0.16); if (Math.abs(V.x - P.x) < 64) k.go(P, V.x - d * 70, 0.18, k.eIO); yield 0.2;
        k.play(V, 'tell_S', 0.24, 0, 3); k.play(P, 'tell_S', 0.18, 0, 3); sfx('guard_up', 0.6); yield 0.3;
        x = P.x + d * 14; k.cut(P, 'strike', 0.07); yield 0.07; k.play(P, 'land', 0.1); k.spark(x, 0, 10, -PI / 2, 3, 200); k.kick(0, 6, 0); sfx('clank', 0.5); k.shake(3); yield 0.12;
        for (var i = 0; i < 5; i++) { k.line(x + (V.x - x) * i / 5, 3, x + (V.x - x) * (i + 1) / 5, 3, 4, 0.5, 19, 19); sfx('tick', 0.6 + i * 0.12, 0.5); yield 0.04; } yield 0.04;          // it runs along the ground, up to his feet, and through him
        k.line(V.x - d * 4, 6, V.x + d * 16, -170, 9, 0.6, 19, 23); k.pose(V, 'hit', 1); dead(0.26); k.lift(V, -9, 0.1); yield 0.12;
        k.blood(V.x, -26, 16, -PI / 2); k.lift(V, 0, 0.12, k.eIn); yield 0.14; k.play(V, 'stagger', 0.2); yield 0.26; k.play(V, 'kneel', 0.16); k.puff(V.x, 0, true); k.play(P, 'rise', 0.2); yield 0.2;
      },
      function* () {                           // THE EDGE. They have been standing on a sword all along. You put your foot down, and it is drawn
        cam.zf = 1; cam.hold = 90; k.play(V, 'rise', 0.14); k.go(V, Math.max(46, Math.min(134, V.x)), 0.14, k.eIO); k.go(P, Math.max(30, Math.min(150, P.x)) === P.x && Math.abs(P.x - Math.max(46, Math.min(134, V.x))) > 30 ? P.x : Math.max(46, Math.min(134, V.x)) - d * 44, 0.14, k.eIO); yield 0.14; k.play(P, 'leap', 0.12, 1, 2); k.lift(P, -34, 0.16); sfx('whoosh_f', 0.6); yield 0.17; k.lift(P, 0, 0.08, k.eIn); yield 0.08; k.play(P, 'land', 0.2); k.shake(5); k.kick(0, 9, d * 4); sfx('step', 0.35); k.play(V, 'guard', 0.08, 0, 1); yield 0.12;
        sfx('whoosh_s', 0.5); k.lift(P, -70, 0.2); k.play(P, 'air'); k.lift(V, -12, 0.12); yield* slide(0.16, 1, 0.45); k.line(-80, 0, 260, 0, 5, 0.4, 19, 23); k.line(-80, -8, 260, -8, 2, 0.3, 28, 23); k.pose(V, 'launch', 0); dead(0.24);      // the whole length of it goes by under him
        k.lift(V, -62, 0.24); k.play(V, 'launch', 0.3); k.blood(V.x, -10, 16, -PI / 2); yield* slide(0.14, 0.45, 0); yield 0.12; sfx('clank', 0.5, 0.8);
        yield* slide(0.16, 0, 1); k.shake(4); sfx('clank', 0.8); k.lift(V, 0, 0.2, k.eIn); k.lift(P, 0, 0.16, k.eIn); yield 0.16; k.play(P, 'land', 0.2); yield 0.05; k.play(V, 'tumble', 0.2); k.puff(V.x, 0, true); k.kick(0, 5, 0); yield 0.24; k.play(V, 'kneel', 0.14); yield 0.16;
      },
      function* () {                           // THE FALL. You push him off. This place has no bottom: what falls out of it below comes in again above, and you hold the sword up
        cam.zf = 1; cam.hold = 90; if (Math.abs(P.x - 90) > 24) { k.dashTo(P, 90 - d * 14, 0.14, k.eIn); k.dashTo(V, 90 + d * 14, 0.14, k.eIn); yield 0.15; }
        k.play(V, 'rise', 0.1); yield 0.1; k.cut(P, 'thrust', 0.07); yield 0.07; sfx('hit', 0.7); V.white = 20; k.shake(3); k.play(V, 'launch', 0.3); k.go(V, P.x + d * 78, 0.3, k.eOut); k.lift(V, -20, 0.16); yield 0.18; V.sink = true; k.play(V, 'fall'); k.lift(V, 200, 0.34, k.eIn); sfx('whoosh_f', 0.5); yield 0.36;
        k.go(P, 90, 0.16, k.eIO); k.play(P, 'guard', 0.14, 0, 1); yield 0.2; sfx('tick', 0.5); k.play(P, 'tell_S', 0.12, 0, 3); yield 0.2;      // you do not look down. You wait
        V.sink = false; V.x = V.px = P.x + d * 14; V.y = -240; k.play(V, 'fall'); V.trail = 0.4; k.lift(V, -34, 0.26, k.eIn); yield 0.2; k.cut(P, 'slash2', 0.06); yield 0.06; k.arc(P, 1, 34, 1); k.line(P.x - d * 50, 12, P.x + d * 62, -96, 7, 0.5, 23, 19); k.impact(2, 1, 1, 1); k.silhouette(14); dead(0.28); k.blood(V.x, -40, 18, -PI / 2);
        k.go(V, P.x + d * 50, 0.24, k.eOut); k.lift(V, 0, 0.24, k.eIn); k.play(V, 'launch', 0.24); yield 0.25; k.play(V, 'tumble', 0.2); k.puff(V.x, 0, true); k.kick(0, 6, d * 3); yield 0.24; k.play(V, 'kneel', 0.14); yield 0.16;
      },
      function* () {                           // THE SHEARS. You hold him where he is. They close; and only one of you is still between them
        cam.zf = 1; cam.hold = 90; k.dashTo(P, 90 - d * 18, 0.14, k.eIn); k.dashTo(V, 90 + d * 18, 0.14, k.eIn); yield 0.15; k.play(P, 'lock', 0.1); k.play(V, 'lock', 0.1); k.spark(90, -30, 10, -PI / 2, 4, 200); sfx('clash_s', 0.6); k.shake(2); yield 0.1;
        sfx('yank', 0.5); yield* slide(0.4, 1, 1.6); k.shake(3); sfx('clank', 0.6); yield 0.12; k.vanish(P); k.pose(V, 'stagger', 1); V.x = V.px = 90; yield 0.12; yield* slide(0.07, 1.6, 2);
        k.line(90, 10, 90, -240, 5, 0.5, 23, 19); k.impact(2, 1, 1, 1); k.silhouette(12); dead(0.32); sfx('clank', 0.4); k.kick(0, 4, 0); yield 0.16; k.blood(90, -30, 20, -PI / 2); yield 0.14;
        k.play(V, 'kneel', 0.1); yield* slide(0.34, 2, 1); k.blink(P, 90 - d * 44); k.play(P, 'land', 0.2); k.face(P); k.puff(V.x, 0, true); yield 0.24;
      }];

    k.reset(); st.top = P === st.p ? 'p' : 'r'; k.face(P); k.face(V); side(); cam.fast = 8; k.col(19); W.step = step; W.u = 1;
    if (WAY[step]) yield* WAY[step](); else yield* st.finisher('S', 8, false);
    W.step = null; W.u = 1; P.hidden = V.hidden = P.sink = V.sink = false; P.y = V.y = 0; P.airborne = V.airborne = false; k.face(P); k.face(V); cam.hold = null; cam.zf = 0; cam.fast = 6;
  };

  // And how each stage of a DECEITFUL one ends (place7_10.js, place7_10b.js). You never win one of these with the blow he sees coming: it is the floor
  // that strikes, the room that turns over, a door that he went through himself, and one who is as high as a tower. R.Kill10(st, step), 0 to 3.
  R.Kill10 = function* (st, step, by, on) {
    var k = st.kit, P = by || st.p, V = on || st.r, cam = k.cam, sfx = k.sfx, W = R.Art.way7 || {}, d, i;
    function dead(stop) { V.white = 30; V.hurt = 0.3; k.hold(stop); sfx('final_blow'); k.shake(5); }
    function below(p, r, at) { W.below = P === st.p ? { p: p, r: r, at: at || 0 } : { p: r, r: p, at: at || 0 }; }      // the one who strikes, and the one who is struck

    var WAY = [
      function* () {                           // THE FLOOR STRIKES. You bow to him, and mean it, up here. The one of you below does not bow
        cam.zf = 1; cam.hold = (P.x + V.x) / 2; k.play(V, 'rise', 0.2); if (Math.abs(V.x - P.x) > 56 || Math.abs(V.x - P.x) < 40) k.go(P, V.x - d * 46, 0.24, k.eIO); yield 0.26;
        k.play(P, 'bow', 0.3, 0, 1); sfx('bow'); yield 0.4; k.play(V, 'bow', 0.3, 0, 1); yield 0.5;
        below('tell_S', ''); sfx('mind', 0.6); yield 0.34; below('slash2', ''); sfx('whoosh_s', 0.5); yield 0.14; below('slash2', 'launch', W.below.at);
        k.line(V.x - d * 26, 34, V.x + d * 16, -70, 6, 0.4, 28, 23); k.pose(V, 'hit', 1); dead(0.3); k.lift(V, -26, 0.14); k.play(V, 'launch', 0.3); k.blood(V.x, -12, 16, -PI / 2); yield 0.2;      // it comes up through the boards
        k.go(V, V.x + d * 18, 0.2); k.lift(V, 0, 0.18, k.eIn); yield 0.2; k.puff(V.x, 0, true); k.play(V, 'kneel', 0.14); W.below = null; yield 0.2; k.play(P, 'rise', 0.3); yield 0.4;      // and only now do you stand up again
      },
      function* () {                           // THE ROOM TURNS BACK. This is the ceiling. You hold on to the lamp, and he falls all the way down, to the guests
        cam.zf = 1; cam.hold = 90; k.play(V, 'rise', 0.14); k.dashTo(P, 90 - d * 18, 0.16, k.eIO); k.dashTo(V, 90 + d * 28, 0.16, k.eIO); yield 0.2; k.cut(P, 'thrust', 0.08); yield 0.08; k.play(P, 'land', 0.1); k.spark(P.x + d * 8, 0, 10, -PI / 2, 3, 200); sfx('clank', 0.5); k.shake(3); yield 0.3;      // the sword goes into the ground, and you hold on to it
        k.play(V, 'stand'); yield 0.2; sfx('mind', 0.4); k.impact(2, 1, 1, 1); st.flipY = true; k.kick(0, -8, 0); k.pose(V, 'flinch', 1); yield 0.34;
        k.play(V, 'flung', 0.5); V.trail = 0.5; k.lift(V, -118, 0.46, k.eIn); sfx('whoosh_f', 0.4); yield 0.46; k.line(V.x - 50, -122, V.x + 50, -122, 5, 0.4, 28, 23); k.pose(V, 'slam', 1); dead(0.3); k.blood(V.x, -104, 16, PI / 2); for (i = 0; i < 4; i++) k.spark(V.x - 30 + i * 20, -112, 6, PI / 2, 3, 200); yield 0.5;
        sfx('mind', 0.8); k.impact(2, 1, 1, 1); st.flipY = false; k.play(V, 'fall'); k.lift(V, 0, 0.3, k.eIn); yield 0.3; k.shake(4); k.puff(V.x, 0, true); k.play(V, 'tumble', 0.2); k.play(P, 'rise', 0.2); yield 0.24; k.play(V, 'kneel', 0.14); yield 0.2;
      },
      function* () {                           // THE NEXT DOOR. You leave by one while he runs at you. He comes out of another, and that is where you have been waiting
        var e = d > 0 ? 206 : -26, x; cam.zf = 1; cam.hold = 90; k.play(V, 'rise', 0.14); yield 0.16; k.play(V, 'tell_S', 0.2, 0, 3); k.play(P, 'taunt', 0.3); yield 0.3; k.play(V, 'sprint'); V.trail = 0.6; k.go(V, 180 - e, 0.5, k.eLin); sfx('whoosh_s', 0.7);
        yield Math.min(0.4, Math.max(0.05, 0.5 * (Math.abs(V.x - P.x) - 26) / Math.abs(V.x - 180 + e))); k.vanish(P); yield 0.42; V.hidden = true; sfx('crack', 0.8, 0.5); yield 0.3;
        x = 90 + d * 34; k.blink(P, x); P.flip = d < 0; k.play(P, 'tell_S', 0.14, 0, 3); sfx('tick', 0.6); yield 0.42;                                          // your back to where he went, your face to where he comes from
        V.hidden = false; V.x = V.px = e; V.flip = d > 0; k.play(V, 'sprint'); V.trail = 0.6; k.go(V, x + d * 20, 0.14, k.eLin); sfx('crack', 1.1, 0.5); yield 0.1; k.cut(P, 'thrust', 0.05); yield 0.05; k.halt(V); k.pose(V, 'hit', 1);
        k.line(x - d * 30, -26, x + d * 120, -26, 6, 0.4, 28, 23); k.impact(2, 1, 1, 1); k.silhouette(12); dead(0.3); k.blood(V.x, -26, 18, d > 0 ? 0 : PI); yield 0.3; k.play(P, 'rise', 0.2); k.dashTo(P, x - d * 26, 0.2, k.eOut); k.play(V, 'stagger', 0.2); yield 0.24; k.play(V, 'kneel', 0.16); yield 0.26;
      },
      function* () {                           // THE TOWER. You lift your sword against nobody. High over the house, somebody does the same, and brings it down
        cam.zf = 1; cam.hold = 90; k.play(V, 'rise', 0.16); if (Math.abs(V.x - P.x) < 56) k.dashTo(P, V.x - d * 60, 0.2, k.eIO); yield 0.24; k.play(P, 'tell_S', 0.3, 0, 3); W.shown = P === st.p ? 'S' : 1; sfx('mind', 0.4); k.shake(2); yield 0.5;
        k.play(V, 'turnaway', 0.24); sfx('step', 0.6); yield 0.5; k.cut(P, 'slash2', 0.09); W.shown = P === st.p ? null : 2; yield 0.06;      // he looks round, too late
        k.line(V.x - d * 14, -250, V.x, 0, 22, 0.42, 9, 23); k.line(V.x - d * 14, -250, V.x, 0, 8, 0.36, 28, 23); k.impact(2, 1, 1, 1); k.pose(V, 'slam', 1); dead(0.34); k.shake(9); k.kick(0, 14, 0); k.scar(V.x, 50, d);
        for (i = 0; i < 4; i++) k.puff(V.x - 24 + i * 16, 0, true); k.hop(P, P.x - d * 6, 22, 0.3); P.land = 'land'; k.blood(V.x, -14, 18, -PI / 2); yield 0.7; k.play(V, 'kneel', 0.2); k.play(P, 'rise', 0.2); yield 0.4;
      }];

    k.reset(); st.top = P === st.p ? 'p' : 'r'; k.face(P); k.face(V); d = V.x < P.x ? -1 : 1; cam.fast = 8; k.col(28); W.step = step; W.u = 1;
    try { if (WAY[step]) yield* WAY[step](); else yield* st.finisher('F', 10, false); } finally {
      W.step = null; W.u = 1; W.below = W.shown = null; st.flipY = false; P.hidden = V.hidden = false; P.y = V.y = 0; P.airborne = V.airborne = false; P.trail = V.trail = 0; P.x = P.px = Math.max(20, Math.min(160, P.x)); V.x = V.px = Math.max(20, Math.min(160, V.x)); k.face(P); k.face(V); cam.hold = null; cam.zf = 0; cam.fast = 6;
    }
  };

  // And how YOU fall in a ruthless or a deceitful one, from the second time on (_altar.js, room.outro): never the same way twice running, and two to three
  // seconds, not nine. R.Fall7(st, kind, step, n): n counts your deaths. Every third is the place's own, with him where you stood.
  R.Fall7 = function* (st, kind, step, n) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, sfx = k.sfx, d;
    k.reset(); k.face(P); k.face(V); d = V.x < P.x ? -1 : 1; st.top = 'r'; cam.fast = 8; k.col(19); n = n % 3;
    if (n === 1 && step > 3) n = 2;            // the last place has no killing blow of its own but the last one
    if (n === 1) yield* (kind === 'S' ? R.Kill8 : R.Kill10)(st, step, V, P);
    else if (n === 2) {                        // he goes through you, and does not look round
      k.play(V, 'tell_S', 0.2, 0, 3); k.play(P, 'guard', 0.14, 0, 1); yield 0.34; k.cut(V, 'slash2', 0.05); V.trail = 0.5; k.go(V, Math.max(20, Math.min(160, P.x - d * 46)), 0.1); k.line(P.x + d * 70, -34, P.x - d * 80, -22, 5, 0.4, 23, 19); sfx('whoosh_s', 0.5); yield 0.1;
      k.play(P, 'stand'); yield 0.55; k.impact(2, 1, 1, 1); P.white = 30; k.hold(0.24); sfx('final_blow'); k.shake(5); k.blood(P.x, -28, 18, -PI / 2); k.play(P, 'kneel', 0.24); k.puff(P.x, 0, true); yield 0.5;      // and only then you notice
    } else {                                   // he knocks the sword out of your hands, waits until you have seen it fall, and sets his own on your shoulder
      k.dashTo(V, P.x + d * 30, 0.14, k.eIn); k.play(V, 'tell_S', 0.12, 0, 3); k.play(P, 'guard', 0.1, 0, 1); yield 0.16; k.cut(V, 'strike', 0.06); yield 0.06; k.arc(V, 1, 32, 1); k.spark(P.x + d * 8, -34, 18, -PI / 2, 4, 260); sfx('parry', 0.6); k.shake(4); k.play(P, 'stagger', 0.3); k.skidBack(P, -d, 12, 0.26); yield 0.42;
      k.play(P, 'kneel', 0.2); sfx('clank', 0.7); k.go(V, P.x + d * 28, 0.3, k.eIO); yield 0.5; k.cut(V, 'slash2', 0.07); yield 0.07; k.line(P.x + d * 34, -58, P.x - d * 26, 0, 6, 0.4, 23, 19); k.impact(2, 1, 1, 1); k.silhouette(12); P.white = 30; k.hold(0.26); sfx('final_blow'); k.shake(5); k.blood(P.x, -24, 18, -PI / 2); yield 0.26;
    }
    st.top = 'r'; k.play(P, 'death'); k.play(V, 'idle', 0.2); cam.hold = null; cam.zf = 0; cam.fast = 6; yield 0.6;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
