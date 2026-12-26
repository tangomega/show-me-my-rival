// SHOW ME MY RIVAL 2.0 - the Eclipse on the map: a white window, the black fin in it, and its shadow that comes out over the sill.
(function (R) {
  'use strict'; if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'sundial', name: 'THE ECLIPSE', lies: 'high', want: 'FIVE RAYS, BY DAY AND NIGHT', hard: 4, likes: 'G', late: false, gifts: { coal: 0 },
    window: function (p, L, D) {
      p.rect(2, 2, 38, 38, L); p.poly([22, 2, 40, 2, 40, 40, 31, 40], 0); p.poly([24, 3, 35, 30, 12, 30], 0); p.line(24, 3, 35, 30, L, 1);                        // half of it is night: the edge goes up through the stone
      p.poly([20, 10, 28, 15, 19, 14], L); p.poly([17, 16, 26, 22, 16, 20], L); p.poly([14, 22, 25, 29, 13, 27], L); p.poly([30, 19, 25, 23, 31, 22], D);
      p.poly([13, 30, 34, 30, 8, 40, 2, 40], 0); p.line(2, 33, 12, 31, D, 1); p.line(36, 31, 40, 33, D, 1); p.line(28, 34, 34, 40, D, 1); p.line(20, 35, 19, 40, L, 1);
    } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
