// SHOW ME MY RIVAL 2.0 - the Ossuary on the map: nine niches seen through a door, three of them with a white bone, slanting up; his lie in the dark
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'bones', name: 'THE OSSUARY', lies: 'deep', want: 'THREE BONES IN A LINE', hard: 3, likes: null, late: false, gifts: { coal: 0 }, window: function (p, L, D) {
    var r, c, x, y; p.rect(1, 1, 40, 39, 0);
    for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) {
      x = 3 + c * 12.5; y = 27 - r * 12; if (r === c) { p.rect(x, y, 11, 10, L); p.line(x + 2.5, y + 7.5, x + 8.5, y + 2.5, 0, 2.6); p.rect(x + 1, y + 6, 2, 2, 0); p.rect(x + 2, y + 8, 2, 1, 0); p.rect(x + 7, y + 1, 2, 1, 0); p.rect(x + 9, y + 2, 1, 2, 0); }
      else { p.rect(x, y, 11, 10, r === 1 && c === 0 || r === 0 && c === 2 ? 0 : D); if (r === 1 && c === 0 || r === 0 && c === 2) { p.line(x + 2, y + 2, x + 9, y + 8, D, 1.6); } else p.rect(x, y, 11, 3, 0); }
      p.rect(x - 1, y + 10, 13, 1, r === c ? L : D);
    }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
