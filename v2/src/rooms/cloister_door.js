// SHOW ME MY RIVAL 2.0 - the Cloister on the map: three low round arches, and before them seven candles in a row, two of them out. 42 wide, 40 high.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'cloister', name: 'THE CLOISTER', lies: 'hall', want: 'MORE CANDLES OF SEVEN', hard: 4, likes: null, late: false, gifts: { coal: 0 }, window: function (p, L, D) {
      var i, x, m; p.rect(2, 2, 38, 38, 0); [8, 21, 34].forEach(function (c) { p.arch(c, 13, 6, 2, D, 7); });      // three low arches, half dark
      for (i = 0; i < 7; i++) { x = 5 + i * 5.3; m = i === 2 || i === 5; p.rect(x - 1.4, 23, 3, 13, 0); p.rect(x - 0.5, 24, 1, 12, m ? D : L); if (!m) p.poly([x - 2, 23, x, 15, x + 2, 23, x, 25], L); }      // seven candles before them, two have gone out
      p.rect(2, 36, 38, 1, D); p.rect(0, 0, 42, 2, -1);
    } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
