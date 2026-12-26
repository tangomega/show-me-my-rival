// SHOW ME MY RIVAL 2.0 - the Auction on the map: the best of the lots on its chain, before the bank of paddles.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'auction', name: 'THE AUCTION', lies: 'hall', want: 'MORE GOOD LOTS THAN HE HAS', hard: 3, likes: null, late: false, gifts: { bread: 0, coal: 0 }, window: function (p, L, D) {
    p.rect(2, 4, 38, 36, 0); p.disc(21, 40, 19, L, 32); p.line(21, 4, 21, 13, D, 1.4); p.poly([11, 13, 16, 18, 21, 10, 26, 18, 31, 13, 29, 25, 13, 25], 0); p.rect(14, 22, 14, 1, L);
    [[8, 32], [21, 30], [34, 32]].forEach(function (q) { p.line(q[0], q[1], q[0], 40, 0, 2); p.disc(q[0], q[1], 4.6, 0); p.disc(q[0], q[1], 3.2, L > 1 ? 6 : L); }); p.rect(2, 39, 38, 1, 0);
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
