// SHOW ME MY RIVAL - the turn of a stage in a pure seventh fight: at its half the rule changes, and the place with it (R.Art.turn7). R.Turn7(st, kind, step):
// what the two of them do meanwhile, another thing in each of the fifteen places. Three to four seconds; a tap ends it (st.quick), and they stand where they stood.
// Nobody is hurt in any of these, and nothing in them says what he plays next.
(function (R) {
  'use strict';
  var PI = Math.PI;
  R.Turn7 = function* (st, kind, step) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, sfx = k.sfx, d = V.x < P.x ? -1 : 1, px = P.x, vx = V.x, mid = (px + vx) / 2;
    function* clash(one, two, y) { k.face(P); k.face(V); k.cut(P, one, 0.07); k.cut(V, two, 0.07); yield 0.07; k.arc(P, 0, 30, 1); k.arc(V, 1, 30, 1); k.spark((P.x + V.x) / 2, (y || 0) - 28, 14, -PI / 2, 5, 220); sfx('parry'); k.shake(2.5); k.hold(0.05); yield 0.05; }
    function* walk(a, x, sec) { k.play(a, 'walk'); a.flip = x < a.x; k.go(a, x, sec, k.eLin); for (var t = 0; t < sec; t += 0.35) { sfx('step', 0.7, 0.5); yield Math.min(0.35, sec - t); } k.play(a, 'stand'); }
    function home(sec) { k.dashTo(P, px, sec, k.eIO); k.dashTo(V, vx, sec, k.eIO); }

    var ACT = { S: [
      function* () {                           // the cloud comes down. He throws one of the six, and you strike it out of the air
        k.play(V, 'hurl', 0.4); yield 0.34; k.line(V.x - d * 10, -34, P.x + d * 18, -28, 3, 0.16, 19, 23); sfx('whoosh_s', 0.7); yield 0.1; k.play(P, 'parry', 0.12); k.spark(P.x + d * 14, -30, 18, -PI / 2, 4, 260); sfx('parry', 0.8); k.shake(3); k.skidBack(P, -d, 16, 0.3); yield 0.3; k.scar(P.x - d * 40, 26, -d); sfx('clank', 0.6); yield 0.3;
        k.play(V, 'tell_S', 0.24, 0, 3); yield 0.3; k.dashTo(V, P.x + d * 28, 0.16, k.eIn); k.play(P, 'guard', 0.12, 0, 1); yield 0.16; yield* clash('parry', 'strike'); k.play(P, 'lock', 0.1); k.play(V, 'lock', 0.1); yield 0.6; k.shake(2); home(0.3); yield 0.36;
      },
      function* () {                           // it snows on the blade. He runs its length with his sword in the edge, and you go over him
        k.play(V, 'sprint'); V.trail = 0.6; k.go(V, px - d * 60, 0.5, k.eLin); for (var i = 0; i < 4; i++) { k.spark(V.x, -1, 9, d > 0 ? -0.4 : PI + 0.4, 1.4, 220); sfx('clank', 1 + i * 0.12, 0.4); if (i === 1) { k.play(P, 'flip', 0.4); k.hop(P, px + d * 26, 54, 0.42); P.land = 'land'; } yield 0.125; }
        k.play(V, 'skid', 0.2); V.flip = !V.flip; k.shake(3); yield 0.3; k.face(P); k.face(V); yield 0.24; k.dashTo(V, P.x - d * 24, 0.12, k.eIn); yield 0.12; yield* clash('slash2', 'slash2'); yield 0.12; k.play(V, 'leap', 0.12, 1, 2); V.trail = 0.5; k.hop(V, vx, 62, 0.44); V.land = 'land'; sfx('whoosh_f', 0.7); yield 0.46; k.face(V); k.shake(2); k.dashTo(P, px, 0.3, k.eIO); k.face(P); yield 0.4;
      },
      function* () {                           // what fell now rises, and for a moment it takes the two of you along
        k.play(P, 'float'); k.play(V, 'float'); sfx('whoosh_f', 0.4); k.lift(P, -46, 0.8, k.eIO); k.lift(V, -62, 0.8, k.eIO); yield 0.82; k.go(P, mid - d * 15, 0.2, k.eIn); k.go(V, mid + d * 15, 0.2, k.eIn); yield 0.2; yield* clash('slash2', 'strike', -54); k.play(P, 'float'); k.play(V, 'float'); k.go(P, px, 0.5); k.go(V, vx, 0.5); k.lift(P, -70, 0.5); k.lift(V, -40, 0.5); yield 0.56;
        k.go(P, mid - d * 15, 0.16, k.eIn); k.go(V, mid + d * 15, 0.16, k.eIn); k.lift(P, -52, 0.16); k.lift(V, -50, 0.16); yield 0.16; yield* clash('strike', 'slash2', -50); k.play(P, 'fall'); k.play(V, 'fall'); k.go(P, px, 0.3); k.go(V, vx, 0.3); k.lift(P, 0, 0.3, k.eIn); k.lift(V, 0, 0.3, k.eIn); P.land = V.land = 'land'; yield 0.32; k.shake(4); sfx('step', 0.4); yield 0.3;
      },
      function* () {                           // the blades lean over. He goes up one of them and comes down with all he has
        k.play(V, 'wallrun'); V.trail = 0.6; k.go(V, vx + d * 14, 0.36, k.eLin); k.lift(V, -96, 0.36, k.eLin); sfx('clank', 1.2, 0.5); yield 0.38; k.play(V, 'kickoff', 0.3); k.shake(3); sfx('clank', 0.6); yield 0.16; k.play(V, 'tell_S', 0.12, 0, 3); k.play(P, 'guard', 0.14, 0, 1); k.go(V, px + d * 26, 0.24, k.eIn); k.lift(V, 0, 0.24, k.eIn); yield 0.22;
        yield* clash('parry', 'strike'); k.shake(6); k.kick(0, 8, 0); k.ring(P.x, 0, 80, 0.22, 0.5, 23, 4); k.play(P, 'land', 0.3); yield 0.5; k.play(P, 'kick', 0.3); yield 0.16; k.play(V, 'skid', 0.3); k.go(V, vx, 0.36); sfx('hit', 0.7, 0.4); yield 0.6; k.play(V, 'tell_S', 0.24, 0, 3); yield 0.36; k.play(V, 'idle', 0.2); yield 0.2;
      },
      function* () {                           // the page is turned over, black for white: one cut each, through the other, and neither falls
        k.play(P, 'tell_S', 0.3, 0, 3); k.play(V, 'tell_S', 0.3, 0, 3); sfx('guard_up', 0.6); yield 0.62; k.cut(P, 'slash2', 0.05); k.cut(V, 'slash2', 0.05); P.trail = V.trail = 0.5; k.go(P, vx, 0.12); k.go(V, px, 0.12); k.line(-60, -26, 240, -26, 3, 0.4, 19, 23); sfx('whoosh_s', 0.6); yield 0.14; k.silhouette(20); k.hold(0.2); yield 0.75;
        k.face(P); k.face(V); yield 0.3; k.cut(P, 'strike', 0.05); k.cut(V, 'strike', 0.05); P.trail = V.trail = 0.5; k.go(P, px, 0.12); k.go(V, vx, 0.12); k.line(-60, -40, 240, -12, 3, 0.4, 19, 23); sfx('whoosh_s', 0.7); yield 0.5; k.face(P); k.face(V); yield 0.3;
      }],
    G: [
      function* () {                           // the grass lets its seeds go. He walks once round you to look at them
        yield 0.3; k.play(V, 'stand'); yield 0.3; yield* walk(V, px - d * 30, 1.3); yield 0.2; k.play(P, 'stand'); P.flip = d > 0; yield 0.5; yield* walk(V, vx, 1.2); k.face(P); k.face(V);
      },
      function* () {                           // the roots are in flower, on the other side. You both go down on a knee and look over the edge
        yield* walk(V, mid + d * 17, 0.6); k.face(V); k.play(V, 'kneel', 0.4, 0, 1); sfx('step', 0.6); yield 0.4; k.go(P, mid - d * 17, 0.4, k.eIO); yield 0.4; k.play(P, 'kneel', 0.4, 0, 1); cam.zf = 1.25; cam.hold = mid; yield 1; k.play(P, 'rise', 0.4); k.play(V, 'rise', 0.5); cam.zf = 0; yield 0.5; k.go(P, px, 0.4, k.eIO); k.go(V, vx, 0.4, k.eIO); yield 0.42;
      },
      function* () {                           // something grows here, too. He draws his sword through it, slowly, and not one blade is cut
        k.play(V, 'low', 0.3); yield 0.4; k.cut(V, 'slash2', 0.5); k.arc(V, 0, 30, 0); sfx('whoosh_s', 0.5, 0.4); yield 0.7; k.play(P, 'low', 0.3); yield 0.4; k.cut(P, 'slash2', 0.5); k.arc(P, 0, 26, 0); sfx('whoosh_s', 0.6, 0.4); yield 0.7; k.play(V, 'bow', 0.4, 0, 1); yield 0.4; k.play(P, 'bow', 0.4, 0, 1); yield 0.6;
      },
      function* () {                           // the wound opens. He goes down, and your hand is there; behind you the shadow has a ring round its head
        k.play(V, 'stagger', 0.3); k.blood(V.x, -22, 7, PI / 2); sfx('hit', 0.5, 0.5); yield 0.3; k.play(V, 'kneel', 0.3); cam.zf = 1.35; cam.hold = V.x - d * 10; yield 0.5; k.go(P, V.x - d * 38, 0.5, k.eIO); yield 0.55; k.pair(P, V, 'offhand', 'takehand', 38); sfx('bell', 0.6, 0.4); yield 1.5; k.play(V, 'stand'); cam.zf = 0; k.go(P, px, 0.4, k.eIO); k.go(V, vx, 0.4, k.eIO); yield 0.45;
      },
      function* () {                           // the stars come out. You stand back to back and look up, as if there were nothing else to do tonight
        var s = Math.max(Math.abs(vx - px) / 100, 0.5); k.play(P, 'walk'); k.play(V, 'walk'); k.go(P, mid - d * 9, s, k.eIO); k.go(V, mid + d * 9, s, k.eIO); yield s; k.play(P, 'stand'); k.play(V, 'stand'); P.flip = d > 0; V.flip = d < 0; sfx('bell', 1.2, 0.4); cam.zf = 1.15; cam.hold = mid; yield 1.5; cam.zf = 0; yield* walk(P, px, 0.5); k.face(P); k.dashTo(V, vx, 0.3, k.eIO); k.face(V); yield 0.32;
      }],
    F: [
      function* () {                           // he claps, and it is evening. He claps again, and there are more of him than there should be
        k.play(V, 'clap10', 0.2); sfx('tick', 0.8); yield 0.4; sfx('tick', 0.6); yield 0.4; for (var i = 0; i < 4; i++) { k.ghost(V, 30, 0.7); k.blink(V, px + (i & 1 ? -d : d) * (62 - i * 6), 30); k.face(V); k.play(V, i & 1 ? 'host10' : 'back10', 0.3); k.face(P); sfx('mind', 1.4 - i * 0.2, 0.5); yield 0.42; } k.ghost(V, 30, 0.6); k.blink(V, vx, 30); k.face(V); k.face(P); k.play(V, 'host10', 0.4); yield 0.5;
      },
      function* () {                           // the gold falls up, and so does he. He bows to you from there, and comes down behind you
        k.play(V, 'host10', 0.3); yield 0.3; k.play(V, 'float'); k.lift(V, -84, 0.9, k.eIO); k.go(V, mid, 0.9, k.eIO); sfx('mind', 0.7); yield 1; k.play(V, 'host10', 0.4); sfx('bow'); yield 0.7; k.play(V, 'fall'); V.trail = 0.5; k.go(V, px - d * 36, 0.26, k.eLin); k.lift(V, 0, 0.26, k.eIn); V.land = 'land'; yield 0.28; k.shake(3); sfx('step', 0.5); k.face(P); k.play(P, 'guard', 0.1, 0, 1); yield 0.4; k.face(V); k.ghost(V, 30, 0.5); k.blink(V, vx, 30); k.face(V); k.face(P); yield 0.4;
      },
      function* () {                           // out by one door, in by the other: he runs the same way all the time, and passes you three times
        var i; cam.hold = 90; cam.zf = 1; for (i = 0; i < 3; i++) { k.play(V, 'sprint'); V.trail = 0.5; V.flip = false; V.x = V.px = i ? -24 : V.x; k.go(V, 204, i ? 0.5 : 0.3, k.eLin); yield i ? 0.2 : 0.12; k.play(P, 'guard', 0.08, 0, 1); k.spark(P.x + 6, -28, 8, -PI / 2, 4, 180); sfx('parry', 0.9 + i * 0.2, 0.6); P.flip = i & 1 ? true : false; yield i ? 0.3 : 0.18; V.hidden = true; sfx('crack', 0.8, 0.4); yield 0.24; V.hidden = false; }
        V.x = V.px = d > 0 ? 204 : -24; k.play(V, 'stalk'); V.flip = d > 0; k.go(V, vx, 0.6, k.eOut); k.face(P); yield 0.62;
      },
      function* () {                           // somebody has picked the toy up and shakes it
        var i, x; cam.hold = 90; cam.zf = 1; for (i = 0; i < 4; i++) { x = i & 1 ? -14 : 14; k.shake(6); k.kick(x * 0.7, 6, x * 0.3); sfx('final_blow', 0.5, 0.4); k.play(P, i & 1 ? 'stagger' : 'launch', 0.3); k.play(V, i & 1 ? 'launch' : 'stagger', 0.3); k.hop(P, px + x, 26 - i * 4, 0.42); k.hop(V, vx + x, 20 + i * 4, 0.42); yield 0.46; k.puff(P.x, 0, false); k.puff(V.x, 0, false); }
        k.play(P, 'kneel', 0.1); k.play(V, 'kneel', 0.1); yield 0.3; k.play(P, 'rise', 0.3); k.play(V, 'rise', 0.3); yield 0.3; k.play(V, 'host10', 0.3); home(0.3); yield 0.36;
      },
      function* () {                           // he goes to the door and sees to it that there is light. Then he comes back, and is a gentleman about it
        cam.hold = 90; cam.zf = 1.1; yield* walk(V, 90 + d * 20, 0.7); k.play(V, 'back10', 0.3); sfx('clank', 1.2, 0.5); yield 0.6; k.face(V); k.play(V, 'host10', 0.5); sfx('bow'); yield 0.9; k.play(P, 'guard', 0.2, 0, 1); yield 0.3; cam.zf = 0; yield* walk(V, vx, 0.6); k.face(V);
      }] };

    cam.fast = 5; k.face(P); k.face(V);
    try { yield* ACT[kind][step](); } finally {      // also when a tap has ended it
      k.halt(P); k.halt(V); P.x = P.px = px; V.x = V.px = vx; P.y = V.y = 0; P.airborne = V.airborne = false; P.hidden = V.hidden = P.sink = V.sink = false; P.land = V.land = ''; P.trail = V.trail = 0; k.face(P); k.face(V); k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6;
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
