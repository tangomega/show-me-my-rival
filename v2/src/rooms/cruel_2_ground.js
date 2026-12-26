// SHOW ME MY RIVAL 2.0 - the Cruel, form 1 (six doors, too still) and form 2 (no legs, the white ground). See cruel_FIGHT.md. d: the way from the winner to the loser.
(function (R) {
  'use strict';
  if (!R.Pale) return;
  var H = R.Fort.H, O = R.Art.pale7, PI = Math.PI;
  // its Strike, form 1: the arm goes up so slowly that you look at it, and the doors behind go out one by one until only its hand is lit. Then the hand is on the floor, and you were between
  R.Pale.add('1', 'S', 'lamps', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, o = S.o, i, x = L.x; k.play(L, 'tell_G', 0.2); k.play(A, 'tell_S', 0.3); H.near(S, 1.14, S.mid + 6); H.sfx('stone', 0.4, 0.5);
    for (i = 0; i < 6; i++) { yield i < 3 ? 0.17 : 0.1; o.lit[[5, 0, 4, 1, 3, 2][i]] = 0; H.sfx('step', 0.5 - i * 0.04, 0.8); }
    yield 0.42;                                                                            // black, and nothing in it but the ring and the hand
    k.go(A, x - d * 58, 0.1, k.eIn); k.cut(A, 'strike', 0.09); H.sfx('whoosh_h', 0.6); yield 0.09;
    for (i = 0; i < 6; i++) o.lit[i] = 1; H.land(c, S, d); k.halt(L); L.x = x + d * 8; k.play(L, 'slam'); o.scars.push([x - 20, 16], [x - 6, 24]); H.stone(S, x, -2, 16, d); k.shake(6); k.kick(0, 8); H.sfx('guard_break', 0.5); H.sfx('land', 0.5);
    k.hold(0.1); yield 0.55; k.play(A, 'c_glide', 0.3); yield 0.3;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
