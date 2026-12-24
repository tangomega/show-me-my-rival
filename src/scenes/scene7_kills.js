// SHOW ME MY RIVAL - how each stage of a RUTHLESS seventh fight ends (R.Kill8). Every one of its places (place7_8.js, place7_8b.js) kills in a way
// that only it can: the shadow, the edge underfoot, the fall that has no end, the two blades. The last place has the last blow of all (_karma.js).
// R.Kill8(st, step): the stage that has just been won, 0 to 3. He is down when it begins, and on his knees when it ends; two to three seconds.
(function (R) {
  'use strict';
  var PI = Math.PI;
  R.Kill8 = function* (st, step) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, sfx = k.sfx, W = R.Art.way7, d, x;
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
        cam.zf = 1; cam.hold = 90; k.play(V, 'rise', 0.14); yield 0.12; k.play(P, 'leap', 0.12, 1, 2); k.lift(P, -34, 0.16); sfx('whoosh_f', 0.6); yield 0.17; k.lift(P, 0, 0.08, k.eIn); yield 0.08; k.play(P, 'land', 0.2); k.shake(5); k.kick(0, 9, d * 4); sfx('step', 0.35); k.play(V, 'guard', 0.08, 0, 1); yield 0.12;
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

    k.reset(); st.top = 'p'; k.face(P); k.face(V); side(); cam.fast = 8; k.col(19); W.step = step; W.u = 1;
    if (WAY[step]) yield* WAY[step](); else yield* st.finisher('S', 8, false);
    W.step = null; W.u = 1; P.hidden = V.hidden = P.sink = V.sink = false; P.y = V.y = 0; P.airborne = V.airborne = false; k.face(P); k.face(V); cam.hold = null; cam.zf = 0; cam.fast = 6;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
