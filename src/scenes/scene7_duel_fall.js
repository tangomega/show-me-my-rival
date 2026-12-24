// SHOW ME MY RIVAL - each of them falls once (scene7_duel.js).
(function (R) {
  'use strict';
  R.Duel7Fall = function (d) {
    var k = d.k;
    return { down: function* (w) { k.play(w === 'p' ? d.P : d.V, 'kneel', 0.3, 0, 1); yield 1; }, give: function* (w) { k.play(w === 'p' ? d.P : d.V, 'rise', 0.7); yield 1; }, cut: function* (w, hit) { k.cut(w === 'p' ? d.V : d.P, 'strike', 0.1); yield 0.1; hit(); yield 1; } };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
