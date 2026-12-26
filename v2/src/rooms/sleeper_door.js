// SHOW ME MY RIVAL 2.0 - the Sleeper on the map: a hill with quills before its own breath, and two who are very small on it.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'sleeper', name: 'THE SLEEPER', lies: 'deep', want: 'LET HIM MAKE THE NOISE', hard: 3, likes: 'G', late: false, gifts: { coal: 0 }, window: function (p, L, D) {
    var i, x; p.rect(2, 2, 38, 38, 0); p.poly([2, 9, 9, 5, 18, 7, 26, 3, 40, 6, 40, 36, 2, 36], L); p.poly([2, 33, 7, 27, 14, 23, 22, 22, 30, 23, 36, 27, 40, 32, 40, 40, 2, 40], 0);
    for (i = 0; i < 3; i++) { x = 6 + i * 6; p.line(x, 27 - i * 2, x - 1, 13 - i, 0, 1.6); } for (i = 0; i < 5; i++) p.line(12 + i * 4, 26, 3 + i * 9, 39, D, 1.2);
    p.rect(25, 16, 3, 7, 0); p.disc(26.5, 15, 1.9, 0); p.rect(33, 17, 3, 9, 0); p.disc(34.5, 16, 1.9, 0); p.line(35, 20, 39, 22, 0, 1.2);
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
