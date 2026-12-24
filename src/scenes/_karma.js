// SHOW ME MY RIVAL — how each character ends a fight (R.KarmaScene, KARMA.md). Four generators in the vocabulary of
// the stage (st.kit). They are written for whoever does it (A) and whoever it is done to (L), because in the seventh
// fight he does yours to you. The loser is on its knees when they begin, and down when they end.
(function (R) {
  'use strict';

  var PI = Math.PI, st, k, A, L, d, sfx, col, half;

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

  // HONORABLE: room, a bow, and one blow each. Yours arrives.
  function* G() {
    var m;
    k.cam.fast = 4; k.play(A, 'idle'); yield 0.2; yield* walk(A, L.x - d * 84, 2, 0.34); k.face(A);
    k.play(A, 'bow', 0.5, 0, 2); sfx('bow'); yield 0.6; k.play(A, 'idle'); yield 0.16;
    k.play(L, 'rise', 0.5); sfx('step', 0.6); yield 0.6; k.play(L, 'idle'); yield 0.2; k.play(L, 'bow', 0.4, 0, 2); yield 0.55;
    k.play(A, 'tell_S', 0.4, 0, 3); k.play(L, 'tell_S', 0.4, 0, 3); sfx('guard_up', 0.8); m = (A.x + L.x) / 2; k.cam.hold = m; k.cam.zf = 1.35; k.dark(0.35); yield 0.9; if (half) return;             // nobody breathes
    k.cam.fast = 13; k.cut(A, 'slash2', 0.09); k.cut(L, 'strike', 0.09); A.trail = L.trail = 0.3; k.go(A, m + d * 46, 0.13, k.eDash); k.go(L, m - d * 46, 0.13, k.eDash); sfx('whoosh_s', 0.7); yield 0.08;
    k.dark(0); k.impact(1, 1, 10, 28); k.line(m - 150, -24, m + 150, -24, 4, 0.6, 23, 28); k.hold(0.24); sfx('final_blow', 1.1); k.shake(3); yield 0.06;
    A.flip = d < 0; L.flip = d > 0; k.play(A, 'land', 0.3); k.play(L, 'land', 0.3); A.skid = L.skid = 0.3; k.cam.fast = 3; k.cam.zf = 1; yield 0.4; k.play(A, 'idle'); k.play(L, 'idle'); yield 0.7;      // back to back. Which of them?
    L.white = 20; k.ring(L.x, -22, 34, 1, 0.5, 28, 2); sfx('clank', 1.6, 0.5); k.play(L, 'kneel', 0.5); yield 0.7; k.play(L, 'death', 0.6, 2); sfx('step', 0.5); k.puff(L.x, 0, true); yield 0.6;
    A.flip = d > 0; yield 0.3; k.play(A, 'bow', 0.6, 0, 2); sfx('bow'); yield 0.8;
  }

  // DISTURBING: you do it to yourself, and it is the one that dies of it. Then you get up.
  function* F() {
    var i, y = -24;
    k.cam.fast = 3; yield* near(70); k.dark(0.55); k.play(A, 'idle'); k.play(L, 'kneel', 0.2); yield 0.4;
    k.cam.hold = (A.x + L.x) / 2; k.cam.zf = 1.3;
    for (i = 0; i < 3; i++) {                      // it finds that it does what you do
      k.play(A, i === 1 ? 'guard' : 'tell_F', 0.3, 0, 2); yield 0.12; k.play(L, i === 1 ? 'guard' : 'tell_F', 0.3, 0, 2); sfx('mind', 0.8 - i * 0.12, 0.7); k.line(A.x, y, L.x, y, 1, 0.3, 30, 29); yield 0.36 - i * 0.06;
    }
    k.play(A, 'idle'); k.play(L, 'idle'); yield 0.45; if (half) return;
    k.play(A, 'tell_S', 0.4, 0, 3); yield 0.55; k.play(A, 'kneel', 0.06); yield 0.06; k.kick(0, 8, 0); k.spark(A.x + d * 8, -2, 8, -PI / 2, 2, 160, 22, 20);                  // the blade goes in where you stand
    sfx('clank', 0.5); sfx('hit', 0.45); k.hold(0.2); k.punch(0.3); yield 0.04; L.white = 40; k.ring(L.x, y, 60, 1, 0.7, 30, 3); k.impact(2, 1, 1, 1); k.burst('ash', L.x, y, 10, -PI / 2, 2, 0.8); k.pose(L, 'hit', 1); sfx('eye_shut', 0.7); yield 0.7;
    k.play(L, 'kneel', 0.5); yield 0.7; k.play(A, 'death', 0.8, 2); k.play(L, 'death', 0.8, 2); sfx('step', 0.4); yield 0.7; k.dark(0.8); yield 0.9;                          // nobody is standing
    sfx('mind', 0.45); k.cam.hold = A.x; k.cam.zf = 1.8; yield 0.5; k.play(A, 'rise', 0.6); yield 0.7; k.dark(0); k.play(A, 'idle'); A.flip = d < 0; yield 0.5;
    k.ghost(L, 30, 0.8, 0); yield 0.3;
  }

  // NEUTRAL: you turn your back. It could. It does not.
  function* B() {
    var to = A.x - d * 56;
    k.cam.fast = 3; k.play(A, 'idle'); yield 0.45; A.flip = d > 0; sfx('step', 0.8); yield 0.4;
    yield* walk(A, A.x - d * 26, 2, 0.4);
    k.play(L, 'rise', 0.5); sfx('step', 0.6); yield 0.5; k.play(L, 'tell_S', 0.4, 0, 3); sfx('guard_up', 0.6); k.cam.zf = 1.4; yield 0.5;
    k.play(L, 'dash', 0.3, 0, 1); k.go(L, L.x - d * 22, 0.4, k.eIO); yield 0.36; k.play(L, 'tell_S', 0.1, 2, 3); yield 0.7; if (half) return;                                          // right behind you
    yield* walk(A, to, 2, 0.42);                   // you do not even look
    k.play(L, 'idle'); sfx('clank', 0.8, 0.6); k.spark(L.x + d * 8, -2, 4, -PI / 2, 1.4, 90, 9, 7); yield 0.6; k.play(L, 'kneel', 0.6); yield 0.8; k.play(L, 'death', 0.8, 2); k.puff(L.x, 0, false); sfx('step', 0.4, 0.6); yield 0.9;
  }

  var WAYS = { S: S, G: G, F: F, B: B }, COL = { S: 19, G: 28, F: 30, B: 10 };
  // a: who does it, l: who it is done to. open: only as far as the last blow, because the room strikes it (the challenge was met).
  function* finish(stage, blow, a, l, open) {
    half = !!open; lend(stage, a, l, COL[blow]); st.top = a === st.p ? 'p' : 'r';
    yield* WAYS[blow]();
    k.dark(0); k.ts(1); k.cam.hold = null; k.cam.zf = 0; k.cam.fast = 6; A.free = L.free = false;
  }

  R.KarmaScene = { finish: finish, COL: COL };
})(globalThis.RIVAL = globalThis.RIVAL || {});
