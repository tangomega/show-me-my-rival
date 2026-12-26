// SHOW ME MY RIVAL 2.0 - the Cloister seen from outside, on the map: two low round arches on a short double column, a few strokes of rain, and before them the row of candle stands, three of them burning. 42 wide, 40 high.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'cloister', name: 'THE CLOISTER', lies: 'hall', want: 'MORE CANDLES OF SEVEN', hard: 4, likes: null, late: false, window: function (p, L, D) {
    var i, x; p.rect(1, 3, 40, 37, 0); [10.5, 31.5].forEach(function (c) { p.disc(c, 17, 9.6, D); p.disc(c, 17, 8.4, 0); p.disc(c, 17, 7.6, L); p.rect(c - 7.6, 17, 15, 13, L); });      // two arches, each with a ring of stones
    [[7, 12], [13, 16], [27, 14], [35, 11]].forEach(function (q) { p.line(q[0] + 2, q[1], q[0], q[1] + 6, D, 1); });      // rain
    p.rect(17, 17, 8, 2, 0); p.rect(18, 19, 2, 11, 0); p.rect(20.6, 19, 1, 10, D); p.rect(22, 19, 2, 11, 0); p.rect(1, 30, 40, 10, 0); p.rect(3, 30, 36, 1, L);      // the double column, the sill
    for (i = 0; i < 7; i++) { x = 3 + i * 6; p.rect(x, 26, 1, 12, 0); p.rect(x - 1, 26, 3, 1, 0); if (i === 1 || i === 3 || i === 4) { p.rect(x - 1, 20, 3, 6, 0); p.rect(x, 19, 1, 6, L > 1 ? 6 : 2); p.rect(x - 1, 34, 3, 1, D); p.rect(x, 37, 2, 1, D); } }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
