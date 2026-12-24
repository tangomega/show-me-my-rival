// SHOW ME MY RIVAL - the ways between the five places of a pure fight (place7_8b.js, place7_9b.js, place7_10b.js). Nothing is cut away from: the two
// fight their way over, and the place changes under their feet. R.Pure7(st, act, from, to, opts): from and to are 0 to 4; about three seconds each, and a tap
// ends it (st.quick). R.Art.way7 says which place is drawn meanwhile (step) and how far it has come (u, 0 to 1).
(function (R) {
  'use strict';
  var PI = Math.PI;
  R.Pure7 = function* (st, act, from, to, opts) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, sfx = k.sfx, W = R.Art.way7 || {};
    // sec: how long; u goes from a to b
    // on: [[when, what], ..] happens on the way
    function* way(sec, a, b, on) { var t = 0, n = 0; for (; t < sec; t += 1 / 60) { W.u = a + (b - a) * k.eIO(t / sec); if (on && n < on.length && t >= on[n][0]) on[n++][1](); yield 1 / 60; } W.u = b; }
    function place(n, u) { W.step = n; W.u = u; }
    function at(px, vx, y) { P.x = P.px = px; V.x = V.px = vx; P.y = V.y = y || 0; P.vx = V.vx = 0; k.face(P); k.face(V); }
    // the two blades meet, on the ground or over it
    function* meet(one, two, hard) {
      var d = P.x < V.x ? 1 : -1, x = (P.x + V.x) / 2, y = (P.y + V.y) / 2 - 28;
      k.face(P); k.face(V); k.cut(P, one, 0.07); k.cut(V, two, 0.07); yield 0.07; k.arc(P, 0, 30, 1); k.arc(V, 1, 30, 1); k.spark(x, y, 14, -PI / 2, 5, 220); k.ring(x, y, 34 + hard * 14, 1, 0.24, 23, 2); k.shake(1.5 + hard * 1.5); k.punch(0.12 + hard * 0.1); sfx('parry', 0.9 + 0.1 * hard, 0.8); k.hold(0.05 + 0.03 * hard); P.trail = V.trail = 0.3; yield 0.05;
      return d;
    }
    function* land() { P.land = V.land = 'land'; k.lift(P, 0, 0.16, k.eIn); k.lift(V, 0, 0.16, k.eIn); yield 0.17; k.shake(3); k.kick(0, 5, 3); sfx('step', 0.5); k.puff(P.x, 0, false); k.puff(V.x, 0, false); }

    var ROAD = { 8: [
      function* () {                           // RUTHLESS, onto the blade. He is up before he is down; and the sword that hung there comes for both of you
        k.play(V, 'rise', 0.14); yield 0.14; at(P.x, V.x); k.dashTo(V, P.x + (V.x > P.x ? 22 : -22), 0.1, k.eIn); yield 0.1; yield* meet('slash2', 'strike', 1); sfx('whoosh_f', 0.4); k.shake(4);
        k.play(P, 'launch', 0.2); k.play(V, 'leap', 0.12, 1, 2); P.trail = V.trail = 0.6; k.lift(P, -72, 0.22); k.lift(V, -80, 0.22); yield 0.2;
        k.impact(1, 1, 10, 19); place(1, 0); st.setAct(act, opts); at(66, 112, -76); cam.hold = 90; cam.zf = 1; yield* meet('slash2', 'slash2', 1); sfx('final_blow', 1.4, 0.5); yield* way(0.26, 0, 1); yield* meet('strike', 'slash2', 0); yield* land();
        cam.hold = null; cam.zf = 0; k.dashTo(V, 176, 0.34, k.eLin); k.dashTo(P, 144, 0.36, k.eLin); P.trail = V.trail = 0.4; yield 0.34; yield* meet('strike', 'strike', 1); k.skidBack(P, -1, 34, 0.3); k.skidBack(V, 1, 24, 0.3); yield 0.3;
      },
      function* () {                           // off it: he cuts through what you both stand on
        k.play(V, 'rise', 0.12); yield 0.12; k.play(V, 'leap', 0.1, 1, 2); k.lift(V, -58, 0.18); yield 0.2; k.cut(V, 'strike', 0.08); k.lift(V, 0, 0.09, k.eIn); yield 0.09; k.line(-60, 6, 300, -6, 6, 0.4, 23, 19); k.shake(7); k.hold(0.1); sfx('crack', 0.5); sfx('final_blow', 1.2, 0.6); yield 0.08;
        place(2, 0); st.setAct(act, opts); at(48, 132, -40); k.play(P, 'fall'); k.play(V, 'fall'); cam.hold = 90; cam.zf = 1; yield 0.16;
        var i, y = [-64, -34, -58], q = [['slash2', 'strike'], ['strike', 'slash2'], ['slash2', 'slash2']];
        for (i = 0; i < 3; i++) { P.trail = V.trail = 0.5; k.go(P, i & 1 ? 104 : 74, 0.15, k.eIn); k.go(V, i & 1 ? 74 : 104, 0.15, k.eIn); k.lift(P, y[i], 0.15); k.lift(V, y[i] - 6, 0.15); k.play(V, 'spin', 0.15); sfx('whoosh_f', 0.8 + i * 0.15, 0.6); yield 0.15; yield* meet(q[i][0], q[i][1], i === 2 ? 1 : 0); k.play(P, 'fall'); k.play(V, 'fall'); k.go(P, i & 1 ? 128 : 48, 0.16); k.go(V, i & 1 ? 48 : 128, 0.16); yield 0.14; }
        yield* way(0.18, 0, 1); yield* land(); cam.hold = null; cam.zf = 0; yield 0.12;
      },
      function* () {                           // down between two walls that are blades, off one and off the other, and they come in
        k.play(V, 'rise', 0.12); yield 0.12; k.cut(V, 'strike', 0.08); yield 0.08; k.shake(6); sfx('crack', 0.5); P.sink = V.sink = true; k.play(P, 'fall'); k.play(V, 'fall'); k.lift(P, 40, 0.2, k.eIn); k.lift(V, 40, 0.2, k.eIn); yield 0.2; P.sink = V.sink = false;
        place(3, 0); st.setAct(act, opts); at(20, 160, -86); cam.hold = 90; cam.zf = 1; sfx('final_blow', 1.5, 0.5);
        var i, y = [-70, -52, -34], q = [['slash2', 'strike'], ['strike', 'slash2'], ['slash2', 'slash2']];
        for (i = 0; i < 3; i++) {
          P.trail = V.trail = 0.6; k.play(P, 'leap', 0.12, 1, 2); k.play(V, 'spin', 0.13); k.lift(P, y[i], 0.13); k.lift(V, y[i], 0.13); k.go(P, i & 1 ? 102 : 78, 0.13, k.eIn); k.go(V, i & 1 ? 78 : 102, 0.13, k.eIn); yield 0.13; yield* meet(q[i][0], q[i][1], i === 2 ? 1 : 0);
          k.go(P, i & 1 ? 30 : 150, 0.13); k.go(V, i & 1 ? 150 : 30, 0.13); k.play(P, 'dash', 0.12); k.play(V, 'dash', 0.12); yield* way(0.13, i / 3, (i + 1) / 3); k.shake(3.5); sfx('clank', 0.6 + i * 0.15, 0.7);
        }
        yield* land(); cam.hold = null; cam.zf = 0; yield 0.12;
      },
      function* () {                           // and one step across the last piece of ground: past each other, and there is nothing left
        k.play(V, 'rise', 0.12); yield 0.12; at(P.x < V.x ? 44 : 136, P.x < V.x ? 136 : 44); cam.hold = 90; cam.zf = 1; k.play(P, 'tell_S', 0.16, 0, 3); k.play(V, 'tell_S', 0.16, 0, 3); sfx('guard_up', 0.7); yield* way(0.3, 1, 2);
        var a = P.x, b = V.x; k.cut(P, 'slash2', 0.05); k.cut(V, 'slash2', 0.05); P.trail = V.trail = 0.5; k.go(P, b, 0.13, k.eOut); k.go(V, a, 0.13, k.eOut); yield 0.06; k.line(-60, -26, 240, -26, 4, 0.5, 23, 19); sfx('whoosh_s', 0.6); k.silhouette(16); place(4, 0); st.setAct(act, opts); P.x = P.px = b; V.x = V.px = a; P.flip = b < a; V.flip = a < b; k.hold(0.16); yield 0.3;
        k.face(P); k.face(V); k.play(P, 'idle'); k.play(V, 'idle'); sfx('tick', 0.5); yield 0.26; W.u = 1; sfx('clank', 0.5); cam.hold = null; cam.zf = 0;
      }],
    10: [
      function* () {                           // DECEITFUL. He bows, and the room does as well: what was above you is under you, and you both fall there
        k.play(V, 'rise', 0.3); yield 0.3; k.play(V, 'bow', 0.5, 0, 2); sfx('bow'); yield 0.42; cam.hold = 90; cam.zf = 1; sfx('mind', 0.4); k.shake(2); st.flipY = true; P.airborne = V.airborne = true; yield 0.14;
        k.play(P, 'fall'); k.play(V, 'fall'); P.trail = V.trail = 0.6; k.go(P, 74, 0.34, k.eLin); k.go(V, 106, 0.34, k.eLin); k.lift(P, -44, 0.34, k.eIn); k.lift(V, -50, 0.34, k.eIn); sfx('whoosh_f', 0.5); yield 0.32; yield* meet('slash2', 'slash2', 1); k.lift(P, -96, 0.16, k.eIn); k.lift(V, -98, 0.16, k.eIn); yield 0.15;
        st.flipY = false; place(1, 1); st.setAct(act, opts); at(62, 118, -34); k.play(P, 'fall'); k.play(V, 'fall'); yield* land(); sfx('glass_storm', 1.6, 0.4); k.skidBack(P, -1, 14, 0.3); yield 0.34; k.play(V, 'bow', 0.3, 0, 2); yield 0.24;
      },
      function* () {                           // through the door, and through the door, and through the door
        var i, q = [['strike', 'slash2'], ['slash2', 'strike'], ['slash2', 'slash2']];
        k.play(V, 'rise', 0.2); yield 0.2; k.dashTo(V, 104, 0.12, k.eIn); k.dashTo(P, 76, 0.14, k.eIn); yield 0.14; place(2, 1); st.setAct(act, opts); at(76, 104); cam.hold = 90; cam.zf = 1; sfx('crack', 0.8, 0.5);
        for (i = 0; i < 3; i++) { st.opts.blows = (st.opts.blows || 0) + 1; yield* meet(q[i][0], q[i][1], i === 2 ? 1 : 0); k.go(P, i & 1 ? 76 : 104, 0.2, k.eIO); k.go(V, i & 1 ? 104 : 76, 0.2, k.eIO); k.play(V, 'spin', 0.2); k.play(P, 'dash', 0.2); sfx('whoosh_f', 0.7 + i * 0.2, 0.6); yield* way(0.24, 1, 0); W.u = 1; sfx('step', 0.6 + i * 0.1); k.shake(1.5); }
        k.face(P); k.face(V); k.skidBack(P, P.flip ? 1 : -1, 26, 0.3); k.skidBack(V, V.flip ? 1 : -1, 26, 0.3); cam.hold = null; cam.zf = 0; yield 0.32;
      },
      function* () {                           // out of the last door, into a wall like all the others; and somebody lifts it
        k.play(V, 'rise', 0.2); yield 0.2; k.dashTo(V, 108, 0.12, k.eIn); k.dashTo(P, 72, 0.14, k.eIn); yield 0.14; place(3, 0); st.setAct(act, opts); at(72, 108); cam.hold = 90; cam.zf = 1; sfx('crack', 0.8, 0.5); yield* meet('slash2', 'strike', 0);
        k.skidBack(P, -1, 16, 0.3); k.skidBack(V, 1, 16, 0.3); sfx('mind', 0.4); k.shake(2); yield* way(0.8, 0, 1, [[0.5, function () { k.play(P, 'guard', 0.1, 0, 1); }]]);
        var i; for (i = 0; i < 2; i++) { st.opts.blows = (st.opts.blows || 0) + 1; sfx('final_blow', 0.5, 0.6); k.shake(5); k.kick(0, 5, 3); k.lift(P, -10, 0.1); k.lift(V, -10, 0.1); yield 0.12; k.lift(P, 0, 0.1, k.eIn); k.lift(V, 0, 0.1, k.eIn); k.dashTo(V, i ? 104 : 100, 0.12, k.eIn); k.dashTo(P, i ? 76 : 80, 0.12, k.eIn); yield 0.13; yield* meet(i ? 'slash2' : 'strike', 'slash2', i); }      // they strike, and the ground jumps; then it is your turn
        k.skidBack(P, -1, 24, 0.3); k.skidBack(V, 1, 24, 0.3); cam.hold = null; cam.zf = 0; yield 0.3;
      },
      function* () {                           // the room goes down into the floor with everything in it, and leaves the two of them out
        k.play(V, 'rise', 0.24); yield 0.24; at(P.x < V.x ? 58 : 122, P.x < V.x ? 122 : 58); cam.hold = 90; cam.zf = 1; place(4, 0.02); st.setAct(act, opts); k.play(V, 'clap10', 0.5); sfx('clank', 1.3, 0.5); yield 0.3;
        sfx('final_blow', 0.6, 0.5); k.shake(3); var side = V.x > P.x ? 1 : -1;
        function parry(A, D, one, back) { return function () { k.cut(A, one, 0.06); k.play(D, 'guard', 0.08, 0, 1); k.spark((P.x + V.x) / 2, -28, 14, -PI / 2, 5, 220); sfx('parry'); k.shake(2); k.skidBack(D, D.flip ? 1 : -1, back, 0.3); }; }
        yield* way(1.05, 0.02, 1, [[0.12, function () { k.dashTo(V, P.x + side * 26, 0.14, k.eIn); }], [0.3, parry(V, P, 'slash2', 14)], [0.62, parry(P, V, 'strike', 20)]]);
        k.shake(4); sfx('step', 0.35); cam.hold = null; cam.zf = 0; yield 0.2;
      }],
    9: [
      function* () {                           // MERCIFUL. Nobody hurries. He draws one line through the grass, and what is under it falls away
        cam.fast = 2; cam.hold = 90; cam.zf = 1.1; k.play(V, 'idle'); yield 0.3; k.play(V, 'tell_F', 0.5, 0, 3); yield 0.5; k.cut(V, 'slash2', 0.2); sfx('whoosh_s', 0.6, 0.5); yield 0.2; k.line(-120, 8, 320, 8, 2, 0.9, 28);
        place(1, 0); st.setAct(act, opts); cam.hold = 90; cam.zf = 1; k.play(P, 'guard', 0.3, 0, 1); sfx('bell', 0.7, 0.6); yield* way(1.1, 0, 1); k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; yield 0.3;
      },
      function* () {                           // one step too far; and there is another ground, a long way down
        var d = P.x < V.x ? 1 : -1; cam.fast = 2; cam.hold = 90; cam.zf = 1; k.dashTo(V, V.x - d * 26, 0.3, k.eIO); yield 0.3; k.cut(V, 'slash2', 0.16); k.play(P, 'guard', 0.12, 0, 1); yield 0.16; k.spark((P.x + V.x) / 2, -28, 5, -PI / 2, 3, 160); sfx('bell', 1, 0.6); yield 0.14;
        P.sink = V.sink = true; k.play(P, 'fall'); k.play(V, 'fall'); k.lift(P, 66, 0.4, k.eIn); k.lift(V, 66, 0.42, k.eIn); yield 0.4; P.sink = V.sink = false;
        place(2, 0); st.setAct(act, opts); at(60, 120, -112); k.play(P, 'fall'); k.play(V, 'fall'); cam.hold = 90; cam.zf = 1; k.lift(P, 0, 1.15, k.eIO); k.lift(V, 0, 1.25, k.eIO); P.land = V.land = 'land'; yield* way(1.25, 0, 1); k.ring(P.x, 2, 30, 0.2, 0.8, 28, 1); k.ring(V.x, 2, 30, 0.2, 0.8, 28, 1); sfx('splash', 0.7, 0.4); cam.hold = null; cam.zf = 0; yield 0.25;
      },
      function* () {                           // you raise the sword, and lower it. What stands behind you does not
        cam.fast = 2; cam.hold = 90; cam.zf = 1; at(P.x < V.x ? 58 : 122, P.x < V.x ? 122 : 58); k.play(P, 'tell_S', 0.5, 0, 3); sfx('bell', 0.8, 0.6); yield 0.5; place(3, 0); st.setAct(act, opts); cam.hold = 90; cam.zf = 1; sfx('mind', 0.4, 0.6); k.play(P, 'tell_S', 0.02, 0, 3);
        yield* way(1.3, 0.12, 1, [[0.7, function () { k.play(P, 'idle', 0.3); k.play(V, 'guard', 0.3, 0, 1); }]]); sfx('bell', 0.5, 0.6); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; yield 0.4;
      },
      function* () {                           // the ring comes down over the two of you and closes
        cam.fast = 2; cam.hold = 90; cam.zf = 1; at(P.x < V.x ? 62 : 118, P.x < V.x ? 118 : 62); k.play(V, 'idle'); yield 0.2; place(4, 0); st.setAct(act, opts); cam.hold = 90; cam.zf = 1; sfx('bell', 0.6, 0.6); k.play(P, 'walk'); k.play(V, 'walk'); k.go(P, 180 - P.x, 1.2, k.eIO); k.go(V, 180 - V.x, 1.2, k.eIO); yield* way(1.2, 0, 1);
        k.play(P, 'idle'); k.play(V, 'idle'); k.face(P); k.face(V); sfx('bell', 0.9, 0.5); cam.hold = null; cam.zf = 0; yield 0.3;
      }] };

    k.reset(); st.busy = true; place(from, 1); P.hidden = V.hidden = false; cam.fast = 6;
    if (to === from + 1 && ROAD[act][from]) yield* ROAD[act][from](); else { st.setAct(act, opts); at(50, 130); yield 0.25; }
    place(null, 1); st.flipY = false; P.airborne = V.airborne = false; P.sink = V.sink = false; P.y = V.y = 0; k.play(P, 'idle'); k.play(V, 'idle'); k.face(P); k.face(V); cam.hold = null; cam.zf = 0; cam.fast = 6; st.busy = false;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
