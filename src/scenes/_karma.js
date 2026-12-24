// SHOW ME MY RIVAL — how each character ends a fight (R.KarmaScene, KARMA.md). Three generators in the vocabulary of
// the stage (st.kit). They are written for whoever does it (A) and whoever it is done to (L), because in the seventh
// fight he does yours to you. The loser is on its knees when they begin, and down when they end.
(function (R) {
  'use strict';

  var PI = Math.PI, st, k, A, L, d, sfx, col, half, pace = 1;

  function lend(stage, a, l, c) { st = stage; k = st.kit; A = a; L = l; d = L.x < A.x ? -1 : 1; sfx = k.sfx; col = c; k.reset(); k.col(c); k.face(A); k.face(L); }
  function walk(a, to, n, sec) {                   // unhurried: a step, and a breath
    var x0 = a.x, i = 0;
    return (function* () {
      k.face(a, to);
      n *= 2; k.play(a, 'idle');
      while (i++ < n) { k.go(a, x0 + (to - x0) * i / n, sec * 0.42, k.eIO); yield sec * 0.36; sfx('step', i % 2 ? 0.8 : 0.72, 0.6); k.puff(a.x, 0, false); yield sec * 0.2; }
    })();
  }
  function* near(gap) { if (Math.abs(L.x - A.x) > gap + 8 || Math.abs(L.x - A.x) < gap - 14) { k.dashTo(A, L.x - d * gap, 0.2, k.eIO); yield 0.22; } k.face(A); k.face(L); }

  // RUTHLESS: it tries to get up three times. It is not allowed to. And you do not notice that it is over.
  function* S() {
    var i;
    k.cam.fast = 9; yield* near(30);
    k.play(L, 'rise', 0.24); yield 0.2; k.cut(A, 'thrust', 0.07); yield 0.07; sfx('hit', 0.6); L.white = 30; k.hold(0.07); k.shake(3); k.kick(d * 7, 2, d * 3); k.play(L, 'tumble', 0.24); k.go(L, L.x + d * 30, 0.26); L.skid = 0.3; k.puff(L.x, -d * 60, true); yield 0.3;
    yield* walk(A, L.x - d * 26, 2, 0.2);
    k.play(L, 'kneel', 0.16); yield 0.14; k.play(L, 'rise', 0.2); yield 0.12; k.cut(A, 'strike', 0.08); yield 0.08; k.arc(A, 0, 32, 1); k.blood(L.x, -22, 8, d > 0 ? 0 : PI); sfx('hit', 0.7); L.white = 40; L.hurt = 0.2; k.hold(0.1); k.shake(4); k.kick(d * 6, 5, d * 3); k.play(L, 'stagger', 0.2); yield 0.24; k.play(L, 'kneel', 0.12); yield 0.12; if (half) return;
    k.cam.zf = 1.9; k.cam.hold = L.x; yield 0.34;                                       // it looks up
    k.impact(1, 1, 10, 19); k.dark(0.6);
    for (i = 0; i < 7; i++) {                      // faster, and lower each time
      k.cut(A, i % 2 ? 'slash2' : 'strike', 0.05); yield 0.05; k.arc(A, i % 2, 26 + i, i > 3); k.line(L.x - d * 34, -44 + i * 5, L.x + d * 36, -8 - (i % 3) * 9, 3, 0.16, 23, 19);
      L.white = 24; k.shake(2 + i * 0.6); k.kick(i % 2 ? -4 : 4, 3, i % 2 ? -2 : 2); sfx('hit', 0.8 - i * 0.05); if (i % 2) k.blood(L.x, -18, 5, -PI / 2); yield Math.max(0.03, 0.13 - i * 0.02);
    }
    k.dark(0); k.play(L, 'death', 0.4, 2); k.hold(0.2); sfx('final_blow', 0.7); k.punch(0.4); yield 0.42;
    for (i = 0; i < 2; i++) { k.cut(A, 'strike', 0.1); yield 0.1; k.arc(A, 0, 24, 0); k.spark(L.x, -2, 6, -PI / 2, 2, 200, 22, 20); sfx('clank', 0.7, 0.8); k.shake(2); yield 0.24 + i * 0.2; }      // stone, by now
    k.play(A, 'idle'); k.cam.zf = 1.2; yield 0.5;
  }

  // MERCIFUL and DECEITFUL begin with the very same three breaths: the blade goes up, and comes down again beside it. It gets
  // to its feet and bows its head.
  function* spare() {
    k.cam.fast = 3; yield* near(40); k.play(A, 'idle'); k.play(L, 'kneel', 0.2); yield 0.3 * pace;
    k.cam.hold = (A.x + L.x) / 2; k.cam.zf = 1.45; k.dark(0.5);
    k.play(A, 'tell_S', 0.5, 0, 3); sfx('guard_up', 0.7); yield 1.0 * pace;                         // it does not lift its hands
    k.play(A, 'bow', 0.6, 0, 1); sfx('clank', 0.8, 0.5); k.dark(0.2); yield 0.7 * pace;
    yield* walk(A, A.x - d * 14, 1, 0.3); k.face(A); k.play(A, 'bow', 0.5, 0, 2); sfx('bow'); yield 0.7 * pace;
    k.play(L, 'rise', 0.7); sfx('step', 0.6); yield 0.85 * pace; k.play(L, 'idle'); yield 0.3 * pace; k.play(L, 'bow', 0.5, 0, 2); sfx('bow'); yield 0.6 * pace;
  }
  // The same, when it is he who does it to you, and it is over: the sword goes up, and down again beside you, and he goes. You stay
  function* leaves() {
    k.cam.fast = 4; yield* near(40); k.play(L, 'kneel', 0.2); k.cam.hold = (A.x + L.x) / 2; k.cam.zf = 1.5; k.dark(0.4); k.play(A, 'tell_S', 0.3, 0, 3); sfx('guard_up', 0.7); yield 0.5;
    k.play(A, 'bow', 0.3, 0, 1); sfx('clank', 0.8, 0.5); k.dark(0); k.play(L, 'death', 0.8, 2); yield 0.45; k.cam.zf = 1.15; k.cam.hold = L.x; yield* walk(A, A.x - d * 44, 3, 0.2); yield 0.1; k.face(A, L.x); yield 0.35;
  }
  // MERCIFUL: and that is all. It goes home past you, and turns round once.
  function* G() {
    yield* spare(); k.ring(L.x, -22, 40, 1, 0.8, 28, 1); k.dark(0); k.play(A, 'idle'); yield 0.4; if (half) return;
    k.play(L, 'idle'); k.cam.hold = A.x; k.cam.zf = 1.15; k.cam.fast = 2;
    yield* walk(L, A.x - d * 34, 3, 0.24);                                                    // close enough to do anything
    L.flip = d < 0 ? false : true; k.face(A, L.x); yield 0.35; k.face(L, A.x); k.play(L, 'bow', 0.3, 0, 1); yield 0.55; k.play(L, 'idle');
    yield* walk(L, A.x - d * 150, 4, 0.24); L.hidden = true; k.face(A, A.x + d * 20); yield 0.4;
  }
  // DECEITFUL: it believed you.
  function* F() {
    yield* spare(); yield 0.35; if (half) return;
    k.dark(0); k.cut(A, 'thrust', 0.05); sfx('hit', 0.4); yield 0.05; k.impact(1, 1, 30, 1); k.hold(0.3); L.white = 30; k.line(A.x, -24, L.x + d * 30, -24, 2, 0.5, 23, 30); yield 0.08;
    k.pose(L, 'hit', 1); k.go(L, A.x + d * 20, 0.4, k.eIO); k.go(A, A.x, 0.1); yield 0.9;                               // it leans on you
    k.play(A, 'guard', 0.6, 0, 2); yield 0.9;                                                 // you hold it, very gently
    k.play(L, 'kneel', 0.5); k.blood(L.x, -20, 4, PI / 2); sfx('step', 0.5); yield 0.6; k.play(L, 'death', 0.9, 2); sfx('step', 0.4); k.puff(L.x, 0, true); yield 0.8;
    k.play(A, 'idle'); yield 0.3; k.play(A, 'bow', 0.5, 0, 2); sfx('bow', 0.7); yield 0.8; k.play(A, 'idle'); yield 0.2;      // the same bow
  }

  var WAYS = { S: S, G: G, F: F, B: S }, COL = { S: 19, G: 28, F: 30, B: 10 };
  // a: who does it, l: who it is done to. open: only as far as the last blow, because the room strikes it (the challenge was met).
  // mood: what the endings before this one have made of you (R.Karma.mood): the same blow is done in another way (_karma_ways.js).
  function* finish(stage, blow, a, l, open, mood) {
    var id = mood && R.KarmaWays ? mood.id || R.KarmaWays.pick(blow, mood) : null;
    half = !!open; pace = a === stage.p ? 1 : 0.6; lend(stage, a, l, COL[blow]); st.top = a === st.p ? 'p' : 'r';
    if (id && !(blow === 'G' && (half || a !== stage.p))) yield* R.KarmaWays.make({ st: st, k: k, A: A, L: L, d: d, half: half, n: mood.n, walk: walk, near: near, spare: spare })[id]();
    else yield* (blow === 'G' && a !== stage.p && !half ? leaves : WAYS[blow])();
    k.dark(0); k.ts(1); k.cam.hold = null; k.cam.zf = 0; k.cam.fast = 6; A.free = L.free = false;
  }

  R.KarmaScene = { finish: finish, COL: COL };
})(globalThis.RIVAL = globalThis.RIVAL || {});
