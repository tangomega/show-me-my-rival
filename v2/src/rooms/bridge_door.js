// SHOW ME MY RIVAL 2.0 - the Rope Bridge on the map: two black cliffs, one sagging line between them, a hole in it, and the river far below.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'bridge', name: 'THE ROPE BRIDGE', lies: 'high', want: 'DO NOT BREAK THE LAST PLANK', hard: 4, likes: 'G', late: false, gifts: { bread: 0, coin: 0 }, window: function (p, L, D) {
    var i, x, y; p.rect(2, 2, 38, 38, L); p.poly([15, 40, 18, 27, 23, 25, 27, 40], D); p.line(21, 27, 20, 32, L, 1); p.line(20, 32, 22, 39, L, 1.6);
    p.poly([2, 2, 12, 2, 10, 7, 7, 11, 8, 16, 7, 21, 11, 26, 10, 31, 15, 36, 15, 40, 2, 40], 0); p.poly([40, 2, 32, 2, 34, 8, 35, 14, 34, 21, 32, 25, 33, 30, 28, 35, 27, 40, 40, 40], 0);
    function sag(x) { var u = (x - 21) / 14; return 21.5 - 4.5 * u * u; }
    for (x = 7; x < 35; x++) { p.rect(x, sag(x), 1, 1, 0); if (x % 2) p.rect(x, sag(x) - 7, 1, 1, 0); } for (i = 0; i < 8; i++) { x = 7.5 + i * 3.6; if (i === 4) continue; y = sag(x + 1.2); p.rect(x, y, 2.6, 2, 0); } p.rect(24, 28, 3, 1.4, 0); p.rect(7, 9, 1, 9, 0); p.rect(34, 9, 1, 9, 0);
    p.line(3, 13, 6, 12, D, 1); p.line(4, 29, 8, 27, D, 1); p.line(36, 18, 39, 19, D, 1);
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
