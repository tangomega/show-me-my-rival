// SHOW ME MY RIVAL — the picture of room stage (ROOMS.md section 3).
(function (R) {
  'use strict';
  var P = R.Pal.hex;
  function bg(g, t, cam, o) { g.fillStyle = P[3]; g.fillRect(0, o.top, 180, o.floorY - o.top); g.fillStyle = P[5]; g.fillRect(0, o.floorY, 180, o.bottom - o.floorY); }
  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.stage = { bg: bg, fg: function () {} };
})(globalThis.RIVAL = globalThis.RIVAL || {});
