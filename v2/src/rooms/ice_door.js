// SHOW ME MY RIVAL 2.0 - the Icehouse as the map shows it: one white floe with sharp corners at a slant in black water, a small figure on its low corner, the open tongs over it.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'ice', name: 'THE ICEHOUSE', lies: 'deep', want: 'SLIDE HIM OFF THE ICE', hard: 3, likes: null, late: false, gifts: { whet: 0, stud: 0, veil: 0 }, window: function (p, L, D) {
    p.rect(2, 2, 38, 38, 0); p.line(21, 2, 21, 6, D, 1); p.line(21, 6, 15, 11, D, 1.4); p.line(15, 11, 19, 16, D, 1.4); p.line(21, 6, 27, 11, D, 1.4); p.line(27, 11, 23, 16, D, 1.4);
    p.poly([4, 19, 14, 14, 20, 18, 30, 17, 39, 29, 30, 34, 22, 31, 13, 32, 8, 26], L); p.poly([8, 26, 13, 32, 22, 31, 30, 34, 39, 29, 38, 33, 30, 38, 22, 35, 13, 36, 8, 30], D); p.line(16, 15, 24, 31, 0, 1); p.line(24, 24, 30, 33, 0, 1);
    p.poly([27, 21, 32, 20, 36, 21, 31, 23, 32, 28, 29, 28, 29, 24], 0); p.disc(27, 20, 1.6, 0); p.line(26, 28, 35, 28, 0, 1); p.line(3, 37, 9, 36, D, 1); p.line(3, 24, 6, 23, D, 1);
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
