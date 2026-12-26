// SHOW ME MY RIVAL 2.0 - the Quarry on the map: its row of v2/ROOMS3.md, and what is seen of it from outside: blocks that hang, and one who stands under them.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'quarry', name: 'THE QUARRY', lies: 'deep', want: 'BRING THE HEAP DOWN ON HIM', hard: 3, likes: 'G', late: false, gifts: { coal: 0 }, window: function (p, L, D) {
    p.rect(2, 2, 38, 38, L); p.rect(2, 2, 38, 22, 0);                // the hollow over him, and what is still held in it
    p.poly([3, 3, 14, 3, 13, 11, 4, 12], L); p.poly([16, 3, 27, 2, 28, 10, 17, 11], L); p.poly([30, 3, 39, 3, 39, 11, 31, 12], D);
    p.poly([6, 14, 18, 13, 19, 21, 7, 22], L); p.poly([22, 13, 35, 15, 33, 24, 21, 22], L); p.line(28, 2, 28, 14, D, 1);
    p.poly([2, 24, 2, 40, 7, 40, 7, 24], 0); p.rect(2, 37, 38, 3, 0); p.rect(14, 26, 13, 9, 0); p.rect(14, 34, 5, 4, 0); p.rect(22, 34, 5, 4, 0); p.rect(21, 28, 3, 4, 6); p.line(34, 24, 34, 37, D, 1);
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
