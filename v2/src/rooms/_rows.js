// SHOW ME MY RIVAL 2.0 - the upper row of a room with a goal: both healths, short, and between them what the room counts.
//   R.NightRooms.row(g, F, y, sc, U)   draws the healths; free for the goal: x 64..85 yours, 86..96 shared, 97..118 his, from y to y + 13
(function (R) {
  'use strict';
  R.NightRooms.row = function (g, F, y, sc, U) {
    var S = R.Soot, M = Math; S.head(g, 'p', 9, y + 9); U.bar(g, 17, y + 3, 30, F.p.hp, F.p.max, sc.lag.p, S.WHITE, S.DUST); U.T(g, String(M.max(0, F.p.hp)), 50, y + 4, S.WHITE);
    S.stroke(g, 163, y, 17, 12, 0, 3, 2, false); S.head(g, 'r', 171, y + 10); U.bar(g, 133, y + 3, 30, F.r.hp, F.r.max, sc.lag.r, S.ASH, S.DUST, true); U.T(g, String(M.max(0, F.r.hp)), 131, y + 4, S.ASH, 'right');
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
