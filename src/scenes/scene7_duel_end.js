// SHOW ME MY RIVAL - your last blow, and what you make of it (scene7_duel.js).
(function (R) {
  'use strict';
  R.Duel7End = function (d) { var k = d.k; return { stop: function* () { k.play(d.P, 'tell_S', 0.3, 0, 3); yield 1; }, end: function* () { yield 1; }, alone: function* () { yield 1; } }; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
