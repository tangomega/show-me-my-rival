// SHOW ME MY RIVAL — music and sounds of the Kiln, the Feast and the Stage. Load after audio/rooms.js.
(function (R) {
  'use strict';
  var K = R.Audio && R.Audio._kit;
  if (!K) return;
  var CUES = K.CUES;
  CUES.room_kiln = CUES.room_nave; CUES.room_feast = CUES.room_vespers; CUES.room_stage = CUES.room_wake;
})(globalThis.RIVAL = globalThis.RIVAL || {});
