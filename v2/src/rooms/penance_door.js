// SHOW ME MY RIVAL 2.0 - the Penance on the map: one pale stair from low left to high right, and on it somebody bent under a beam with three stones.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({
    id: 'penance', name: 'THE PENANCE', lies: 'deep', want: 'BE HIT BY ALL THREE KINDS', hard: 4, likes: null, late: true,
    window: function (p, L, D) {
      var i, x, y; p.rect(2, 2, 38, 38, 0);
      for (i = 0; i < 6; i++) { x = 2 + i * 6.4; y = 40 - i * 2; p.rect(x, 18 - i * 3, 6.4, 4, D); p.rect(x, 21 - i * 3, 6.4, y - 21 + i * 3, L); if (i) p.rect(x, 24 - i * 3, 1, y - 22 + i * 3, 0); }      // the stair: broad treads, thin risers
      p.line(9, 2, 9, 9, D, 1); p.line(20, 2, 20, 5, D, 1);                                                             // chains with nothing on them
      p.poly([18, 18, 24, 14, 28, 16, 27, 22, 29, 32, 26, 32, 23, 24, 19, 34, 16, 34, 20, 23], 0); p.rect(15, 18, 5, 5, 0); p.rect(15, 19, 3, 3, 6);      // a bent back, two legs, a mask that looks at the steps
      p.rect(6, 13, 32, 3, 0);                                                                                          // the beam, level
      [[8, 24], [36, 23]].forEach(function (s) { p.rect(s[0], 15, 1, s[1] - 15, 0); p.rect(s[0] - 2, s[1], 5, 5, 0); });
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
