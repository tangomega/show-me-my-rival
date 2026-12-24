// SHOW ME MY RIVAL - his last blow, when you lose (scene7_duel.js).
(function (R) {
  'use strict';
  R.Duel7Kill = function (d) { var k = d.k; return { kill: function* () { k.play(d.P, 'kneel', 0.3, 0, 1); yield 2; } }; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
