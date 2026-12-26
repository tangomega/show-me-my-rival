// SHOW ME MY RIVAL 2.0 - the Weigh House on the map: the dial, and the balance before it, one pan full and low, the other empty and high.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'scales', name: 'THE WEIGH HOUSE', lies: 'hall', want: 'EXACTLY SEVEN', hard: 4, likes: null, late: null, window: function (p, L, D) {
    p.rect(1, 1, 40, 39, 0); p.disc(21, 21, 19.5, L); p.disc(21, 21, 18, D); p.disc(21, 21, 14.5, L);
    p.line(21, 24, 14, 14, 0, 2); p.disc(21, 24, 2.4, 0); p.poly([3, 14, 20, 7, 23, 6, 39, 3, 39, 5.5, 23, 11, 20, 11.5, 3, 17], 0); p.rect(20, 0, 3, 8, 0);      // the pointer, the beam
    p.rect(1, 22, 15, 14, L); p.line(8, 14, 3, 29, 0, 1.2); p.line(8, 14, 14, 29, 0, 1.2); p.rect(2, 29, 14, 2, 0); p.poly([5, 29, 6, 23, 11, 23, 12, 29], 0); p.rect(8, 20, 2, 3, 0);      // yours is down, a weight in it
    p.rect(28, 9, 12, 14, L); p.line(35, 5, 29, 16, 0, 1.2); p.line(35, 5, 40, 16, 0, 1.2); p.rect(27, 16, 14, 2, 0); p.rect(1, 37, 40, 3, 0);
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
