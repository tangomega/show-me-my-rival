// SHOW ME MY RIVAL - the end of a mixed seventh fight, before you choose how it ends (R.Sixfold7). He is down, and gets up once more. Then the six blows
// that ended your six fights strike again, in their order and each in its own way, faster every time; the last one stands still in the middle of it.
// R.Sixfold7(st, blows): blows 'S' | 'G' | 'F' | 'B', as the run has them. About eight seconds; a tap skips it (st.quick).
(function (R) {
  'use strict';
  var PI = Math.PI, C = { S: 19, G: 28, F: 30, B: 9 };
  R.Sixfold7 = function* (st, blows) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, sfx = k.sfx, n = blows.length, i, b, d, t, y;
    function hurt(stop) { V.white = 16; V.hurt = 0.3; k.hold(stop); sfx('hit', 0.7 + i * 0.09); k.shake(2 + i * 0.6); }
    function on(x) { return Math.max(44, Math.min(136, x)); }      // nobody leaves the picture
    d = V.x < P.x ? -1 : 1; cam.hold = 90; cam.zf = 1.15; cam.fast = 3;
    k.go(P, 90 - d * 46, 0.5, k.eIO); k.go(V, 90 + d * 40, 0.5, k.eIO); k.play(V, 'kneel', 0.3); k.play(P, 'guard', 0.3, 0, 1); yield 0.7;
    k.play(V, 'rise', 0.7); sfx('guard_up', 0.5); k.ring(V.x, -28, 70, 1, 0.6, 23, 3); yield 0.9; k.play(V, 'tell_S', 0.4, 0, 3); k.dark(0.7); sfx('draw', 0.7); yield 0.5;
    for (i = 0; i < n - 1; i++) {
      b = blows[i]; t = Math.max(0.09, 0.2 - i * 0.026); d = V.x < P.x ? -1 : 1; k.face(P); k.face(V);
      if (b === 'G') {                           // he comes, and is turned aside
        k.play(P, 'guard', 0.08, 0, 1); k.cut(V, 'strike', t); k.go(V, on(P.x + d * 16), t, k.eIn); yield t; k.play(P, 'parry', 0.1); k.tink({ clash: true, W: P, L: V, o: {} }, 14, 0.9 + i * 0.1); k.ring(P.x + d * 10, -28, 50, 1, 0.3, C.G, 4); hurt(0.08);
        k.play(V, 'swept', 0.2); k.go(V, on(P.x - d * 44), t * 1.4, k.eOut); k.lift(V, -22, t * 0.7); yield t * 0.8; k.lift(V, 0, t * 0.7, k.eIn); yield t * 0.8;
      } else if (b === 'F') {                    // you were never there: through him, from behind
        k.play(P, 'dash', 0.06); k.go(P, on(V.x - d * 22), t, k.eIn); P.trail = 0.3; yield t; P.x = P.px = on(P.x); k.vanish(P); k.halt(V); V.x = V.px = on(V.x); k.play(V, 'tell_S', t, 0, 3); yield t * 0.8; k.blink(P, on(V.x + d * 24)); k.face(P); k.cut(P, 'thrust', 0.06); yield 0.06; k.line(V.x - d * 40, -30, V.x + d * 40, -30, 4, 0.35, C.F, 23); hurt(0.09); k.play(V, 'hit', 0.2); yield t;
      } else {                                   // straight through
        y = i & 1 ? -40 : 0; k.play(P, y ? 'leap' : 'dash', 0.06); P.trail = 0.4; if (y) k.lift(P, y, t * 0.7); k.go(P, on(V.x + d * 40), t * 1.5, k.eIn); yield t * 0.7; k.cut(P, i & 1 ? 'slash2' : 'strike', t * 0.6); if (y) k.lift(P, 0, t, k.eIn); yield t * 0.6;
        k.arc(P, i & 1, 34, 1); k.line(V.x - d * 48, y ? -70 : -14, V.x + d * 48, y ? -4 : -46, 5, 0.4, C[b], 23); k.blood(V.x, -28, 8, -PI / 2); hurt(0.09); k.play(V, i & 1 ? 'twisted' : 'hit', 0.2); yield t * 0.6;
      }
      P.y = V.y = 0; P.airborne = V.airborne = false; P.hidden = false; if (i === 2) k.dark(0.85);
    }
    // the sixth. Everything stops first
    b = blows[n - 1]; d = V.x < P.x ? -1 : 1; k.face(P); k.face(V); k.go(P, 90 - d * 62, 0.3, k.eOut); k.go(V, 90 + d * 20, 0.3, k.eIO); k.play(V, 'stagger', 0.3, 0, 2); k.play(P, 'tell_S', 0.3, 0, 3); cam.zf = 1.4; sfx('tick', 0.5); yield 0.9;
    k.play(P, b === 'G' ? 'guard' : b === 'F' ? 'tell_F' : 'iai', 0.3, 0, 1); sfx('draw', 0.5); yield 0.5; cam.fast = 6; cam.zf = 0.95;
    k.play(P, 'dash', 0.05); P.trail = 0.6; k.go(P, V.x + d * 58, 0.1, k.eIn); yield 0.09; k.cut(P, b === 'F' ? 'thrust' : 'slash2', 0.05); k.impact(2, 1, 1, 1); k.silhouette(20); sfx('final_blow'); k.hold(0.34); yield 0.05;
    k.line(-20, b === 'G' ? -60 : -28, 200, b === 'G' ? 4 : -28, 7, 0.9, C[b], 23); k.shake(6); k.kick(d * 7, 0, d * 4); P.x = P.px = V.x + d * 58; k.play(P, 'sheathe', 0.5, 0, 2); V.white = 20; yield 0.5;
    for (i = 0; i < n; i++) { k.line(V.x - 34, -52 + i * 9 - 8, V.x + 34, -52 + i * 9 + 8, 3, 0.5, C[blows[i]], 23); k.blood(V.x, -44 + i * 7, 5, i & 1 ? 0 : PI); sfx('hit', 0.8 + i * 0.08, 0.6); V.hurt = 0.1; yield 0.07; }      // and all six are felt at once
    k.shake(5); k.play(V, 'kneel', 0.3); k.puff(V.x, 0, true); k.dark(0); cam.zf = 0; k.face(P); yield 0.7; cam.hold = null; cam.fast = 6;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
