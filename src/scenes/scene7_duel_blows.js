// SHOW ME MY RIVAL - the exchanges of the champion's duel (scene7_duel.js).
(function (R) {
  'use strict';
  R.Duel7Blows = function (d) {
    var k = d.k, st = d.st;
    return {
      raise: function* () { yield 0.6; },
      tell: function* () { k.reset(); k.play(d.P, 'guard', 0.2, 0, 1); k.play(d.V, 'guard', 0.2, 0, 1); yield 0.2; },
      blow: function* (r, hit) { yield* st.exchange({ pm: r.pm, rm: r.rm, winner: r.winner, clash: r.clash, dmgP: r.winner === 'r' ? r.dmg : 0, dmgR: r.winner === 'p' ? r.dmg : 0, events: [] }, { pm: r.pm, rm: r.rm, hit: hit }); }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
