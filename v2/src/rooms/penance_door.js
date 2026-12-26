// SHOW ME MY RIVAL 2.0 - the Penance on the map: somebody bent under a beam as wide as the window, a stone at each end, going up black steps.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({
    id: 'penance', name: 'THE PENANCE', lies: 'deep', want: 'BE HIT BY ALL THREE KINDS', hard: 4, likes: null, late: true,
    window: function (p, L, D) {
      p.rect(2, 2, 38, 38, L); p.poly([2, 40, 2, 37, 14, 37, 14, 34, 27, 34, 27, 31, 40, 31, 40, 40], 0);      // three black steps, going up
      p.rect(3, 8, 36, 3, 0); p.poly([15, 11, 22, 10, 25, 15, 23, 22, 27, 31, 23, 31, 19, 25, 16, 34, 12, 34, 15, 22], 0);      // the beam across his neck, as wide as the window; under it a bent back, one leg a step higher
      p.disc(26, 15, 3.6, 0); p.rect(26, 14, 3, 3, 6);                                                                          // the mask looks at the steps
      [[6, 19, 26], [35, 19, 24]].forEach(function (q) { p.line(q[0], 11, q[0], q[1], 0, 1); p.rect(q[0] - 3, q[1], 7, q[2] - q[1], 0); });      // a stone at each end
      p.rect(0, 0, 42, 2, -1);
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
