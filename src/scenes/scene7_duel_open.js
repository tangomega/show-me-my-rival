// SHOW ME MY RIVAL - how the champion comes (scene7_duel.js).
(function (R) {
  'use strict';
  R.Duel7Open = function (d) {
    var k = d.k, P = d.P, V = d.V;
    function put() { k.reset(); k.halt(P); k.halt(V); P.x = P.px = 54; V.x = V.px = 126; P.y = V.y = 0; P.hidden = V.hidden = false; k.play(P, 'stand'); k.play(V, 'stand'); k.face(P); k.face(V); d.cam.hold = null; d.cam.zf = 0; }
    return { stand: function* () { put(); yield 0.1; }, enter: function* () { put(); yield 2; } };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
