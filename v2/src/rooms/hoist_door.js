// SHOW ME MY RIVAL 2.0 - the Hoist seen from outside: one great spoked wheel, and two planks under it that do not hang level.
(function (R) {
  'use strict';
  if (!R.Path || !R.Path.room) return;
  R.Path.room({ id: 'hoist', name: 'THE HOIST', lies: 'high', want: 'CUT HIS ROPE FIRST', hard: 4, likes: 'S', late: false, gifts: { bread: 0, coal: 0 }, window: function (p, L, D) {
    var i, a, M = Math; p.rect(2, 2, 38, 38, L); p.disc(21, 4, 16, 0); p.disc(21, 4, 13, L); p.disc(21, 4, 3, 0);
    for (i = 0; i < 6; i++) { a = 0.24 + i * M.PI / 6; p.line(21, 4, 21 + M.cos(a) * 14, 4 + M.sin(a) * 14, 0, 1.4); } for (i = 0; i < 12; i++) { a = 0.13 + i * M.PI / 12; p.rect(20 + M.cos(a) * 17, 3 + M.sin(a) * 17, 2, 2, 0); }
    [[12, 31, 5], [30, 35, 2]].forEach(function (q, k) { p.line(q[0], 5, q[0], 20, 0, 1.4); for (i = 0; i < q[2]; i++) p.line(q[0], 19, q[0] - 6 + i * 3, 24, 0, 0.8); p.line(q[0], 19, q[0] - 7, q[1], 0, 1); p.line(q[0], 19, q[0] + 7, q[1] + k * 2, 0, 1); p.poly([q[0] - 8, q[1], q[0] + 8, q[1] + k * 2, q[0] + 8, q[1] + 3 + k * 2, q[0] - 8, q[1] + 3], 0); });
    p.rect(2, 2, 2, 38, 0); p.rect(38, 2, 2, 38, 0); p.rect(0, 0, 42, 2, -1);
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
