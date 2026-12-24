// SHOW ME MY RIVAL - the end of the merciful way (place 9): the hand is taken. A phrase for _soul7.js, not a scene.
//   yield* R.Meet9(k, st, 'he')    you are on one knee (offer), he stands without a mask (bare): he comes and pulls you up
//   yield* R.Meet9(k, st, 'you')   he sits back on his heels (laydown, the last drawing), you stand: you go and pull him up
// k = st.kit. Both stay in the held end, hand in hand, for as long as nobody plays them anything else. The drawings are in body7_9.js, the field looks on in place7_9.js
(function (R) {
  'use strict';
  R.Meet9 = function* (k, st, who) {
    var P = st.p, V = st.r, d = V.x < P.x ? -1 : 1, c = k.cam, n, w, g;
    function touch() { c.zf = c.zt = 1.5; k.sfx('step', 0.5, 0.6); k.sfx('bell', 0.9, 0.5); }      // the eye does not glide: it is there
    function both(a, b, x) { P.x9 = P.x; V.x9 = V.x; k.play(P, a); k.play(V, b); st.top = 'r'; c.hold = P.x + d * x; }
    // the way to x in steps of about l units, sec each; feet: where they stand now and then, and how high they go (tread in body7_9.js)
    function way(a, x, l, sec, feet) { n = Math.max(1, Math.round(Math.abs(x - a.x) / l)); w = sec * n + 0.35; g = a; a.way9 = [a.x, x, n].concat(feet); k.play(a, 'come9', w); k.go(a, x, w, k.eIO); }
    function* steps() { for (var i = 0; i < n; i++) { yield w * (i ? 0.7 / n : 0.3 + 0.1 / n); k.sfx('step', i & 1 ? 0.62 : 0.66, 0.6); } yield w * (0.6 / n); g.x = g.px = g.way9[1]; k.halt(g); }
    k.halt(P); k.halt(V); k.face(P); k.face(V); st.top = 'r'; c.fast = 3;
    if (who === 'you') {
      way(P, V.x - d * 37, 15, 0.34, [-1, 5, 1.4, -6.6, 2.6]); c.hold = V.x - d * 23; yield* steps();
      both('raise9', 'raised9', 14); yield 0.97; touch(); yield 0.4; k.sfx('yank', 0.6, 0.3); yield 0.45; k.sfx('clank', 0.7, 0.4); yield 0.06; k.sfx('step', 0.56, 0.7); yield 0.24;
      k.go(V, V.x - d * 9, 0.7, k.eIO); yield 0.3; k.sfx('step', 0.6, 0.6); yield 0.3; k.sfx('step', 1.1, 0.5); yield 0.36; k.sfx('step', 0.56, 0.6); yield 0.2; return;
    }
    k.play(V, 'doubt9'); yield 1.02;
    way(V, P.x + d * 40, 25, 0.45, [4.3, -3.7, 3, -9, 4.4]); c.hold = P.x + d * 20; yield* steps();
    both('taken9', 'given9', 20); yield 0.19; touch(); yield 0.6; k.sfx('yank', 0.6, 0.3); yield 0.2; k.go(P, P.x + d * 13, 0.8, k.eIO); k.sfx('step', 0.56, 0.6); yield 0.58; k.sfx('step', 0.9, 0.7); yield 0.6; k.sfx('step', 0.56, 0.5); yield 0.2;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
