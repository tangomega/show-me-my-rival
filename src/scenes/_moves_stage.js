// SHOW ME MY RIVAL — how the Rival moves in room stage.
(function (R) {
  'use strict';
  var M = R.RoomMoves = R.RoomMoves || {};
  M.stage = function (C) {
    return { enter: function* () { yield 0.3; }, turning: function* () { yield 0.3; }, sig: function* (d) { yield 0.3; } };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
