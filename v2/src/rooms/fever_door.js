// SHOW ME MY RIVAL 2.0 - the Fever Ward as it is seen from outside, on the map: sheets on a line, a slit of light between them, and under the hems two bare feet and the foot of a crutch.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'fever', name: 'THE FEVER WARD', lies: 'deep', want: 'LEAVE WITH LESS THAN HE HAS', hard: 5, likes: null, late: true, gifts: { coal: 0 }, window: function (p, L, D) {
    p.rect(2, 3, 38, 37, 0); p.rect(2, 31, 38, 7, D); p.rect(20, 3, 3, 33, L); p.poly([20, 34, 23, 34, 31, 40, 9, 40], L); p.line(2, 6, 40, 5, D, 1);
    p.poly([3, 7, 13, 6, 14, 30, 11, 32, 8, 30, 3, 33], L); p.poly([12, 6, 19, 6, 18, 28, 16, 27, 13, 29], D); p.poly([24, 5, 30, 5, 31, 28, 25, 26], D); p.poly([28, 5, 39, 5, 39, 31, 34, 29, 29, 32], L);
    p.line(6, 10, 7, 29, 0, 1); p.line(10, 9, 11, 28, 0, 1); p.line(32, 8, 32, 27, 0, 1); p.line(36, 9, 35, 26, 0, 1); p.line(14, 7, 14, 28, 0, 1); p.line(28, 7, 28, 30, 0, 1);
    p.rect(31, 31, 2, 6, 0); p.rect(29, 36, 4, 1.6, 0); p.rect(36, 30, 2, 7, 0); p.rect(33.4, 36, 4, 1.6, 0); p.line(27, 28, 25, 37, 0, 1.4); p.rect(2, 38, 7, 2, 0); p.rect(32, 38, 8, 2, 0);
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
