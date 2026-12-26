// SHOW ME MY RIVAL 2.0 - the Oath Hall seen from outside, on the map: one great stone hand comes up between two broken pillars, two fingers raised, and before it, as small as a nail, the one who swears. 42 wide, 40 high.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'oath', name: 'THE OATH HALL', lies: 'hall', want: 'KEEP YOUR OWN WORD EXACTLY', hard: 5, likes: null, late: true, window: function (p, L, D) {
    p.arch(21, 40, 19, 17, L, 21); p.poly([2, 9, 6, 7, 6, 40, 2, 40], 0); p.poly([40, 14, 37, 17, 35, 15, 35, 40, 40, 40], 0);      // the pillars, the right one broken
    p.poly([13, 40, 14, 31, 11, 25, 12, 20, 29, 19, 30, 26, 27, 32, 28, 40], 0);                                                                // wrist and palm
    p.poly([13, 21, 10.6, 5, 12, 3, 14, 3.6, 17.4, 20], 0); p.poly([18, 20, 18.6, 1.4, 20.4, 0.4, 22, 1.6, 22, 20], 0);                         // two fingers up
    p.disc(24.6, 19.6, 2.4, 0); p.disc(28.4, 21.4, 2, 0); p.poly([10.4, 23, 13, 21, 22, 26, 21, 29.4, 12, 28], 0);                           // two folded, the thumb over them
    p.line(14, 24, 21, 27.4, D, 1); p.line(12.4, 6, 14.6, 18, D, 1); p.line(20, 4, 20, 17, D, 1); p.line(24, 21, 24, 26, D, 1); p.line(27.4, 23, 26.6, 27, D, 1); p.line(16, 32, 17, 37, D, 1);
    p.rect(2, 38, 38, 2, 0); p.rect(32, 33, 2, 5, 0); p.disc(33, 32, 1.2, 0);                                                                   // and somebody small
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
