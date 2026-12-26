// SHOW ME MY RIVAL 2.0 - the Hoist seen from outside: half of one great spoked wheel, a plank on its rope, and beside it a cut rope with somebody falling from it.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'hoist', name: 'THE HOIST', lies: 'high', want: 'CUT HIS ROPE FIRST', hard: 4, likes: 'S', late: false, gifts: { bread: 0, coal: 0 }, window: function (p, L, D) {
    var i, a, M = Math; p.rect(2, 2, 38, 38, L); p.disc(21, 0, 19, 0); p.disc(21, 0, 14.5, L); p.disc(21, 0, 4.5, 0);                  // half a wheel, cut off by the frame, as wide as the window
    for (i = 0; i < 5; i++) { a = 0.32 + i * 0.63; p.line(21, 0, 21 + M.cos(a) * 16, M.sin(a) * 16, 0, 2.4); }
    p.line(31, 12, 31, 26, 0, 1.6); p.line(31, 25, 25, 33, 0, 1.2); p.line(31, 25, 37, 33, 0, 1.2); p.rect(23, 33, 16, 3, 0);              // one plank on its rope
    p.line(11, 14, 11, 21, 0, 1.6); p.line(11, 21, 8, 24, 0, 0.8); p.line(11, 21, 14, 25, 0, 0.8); p.line(11, 21, 11, 25, 0, 0.8);        // the other rope is cut
    p.line(12, 36, 15, 31, 0, 2.6); p.line(15, 31, 19, 28, 0, 1.4); p.line(12, 36, 7, 34, 0, 1.4); p.line(12, 35, 9, 39, 0, 1.4); p.disc(16.5, 32, 1.8, 0);      // and who stood there falls
    p.rect(0, 0, 42, 2, -1);
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
