// SHOW ME MY RIVAL 2.0 - the Feast's one sentence (pure):
// "Three dishes: land a Strike, a Guard and a Feint. The first to all three wins at once."
// Health stays: a fighter at 0 falls as everywhere. A tie that is won counts as landing that kind.
// F.room = { ate:{p:{S,G,F}, r:{S,G,F}} (1 = landed), full:null|'p'|'r' }.
// The goal was tested by the rule thread with three text players: /mnt/project-files/2.0-rules/one-way-to-win/RESULTS.md (sections 7 and 8).
(function (R) {
  'use strict';
  function count(F, side) { var a = F.room.ate[side]; return a.S + a.G + a.F; }
  // The one kind a fighter still needs, or null if he needs more than one (or none).
  function need(F, side) { var a = F.room.ate[side]; if (count(F, side) !== 2) return null; return !a.S ? 'S' : !a.G ? 'G' : 'F'; }
  var WORTH = [0, 0.08, 0.3, 1];
  R.Rule.sentence('feast', {
    text: 'LAND A STRIKE, A GUARD AND A FEINT. THE FIRST TO ALL THREE WINS',
    count: count, need: need,
    setup: function (F) { F.room.ate = { p: { S: 0, G: 0, F: 0 }, r: { S: 0, G: 0, F: 0 } }; F.room.full = null; },
    after: function (F, res) {
      var w = res.won, l;
      if (!w || F.room.full) return;
      l = R.Rule.other(w);
      if (F.room.ate[w][res[w].k]) return;
      F.room.ate[w][res[w].k] = 1;
      res.ev.push({ t: 'room', what: 'eat', side: w, k: res[w].k, n: count(F, w) });
      if (count(F, w) === 3) { F.room.full = w; F[l].hp = 0; res.ev.push({ t: 'room', what: 'full', side: w }); }
    },
    value: function (F, side) { return WORTH[count(F, side)] - WORTH[count(F, R.Rule.other(side))]; }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
