// SHOW ME MY RIVAL 2.0 - the Feast's one sentence (pure):
// "Three dishes, one for each kind. Land a blow of 3 or more and its dish is yours. Hold all three and you win."
// 3 is the number the button showed, tie bonus included; a lighter blow hurts and takes nothing (room.min).
// A dish changes hands each time the other lands that kind. Health stays: a fighter at 0 falls as everywhere. A tie
// that is won counts as landing that kind. The goal grew out of the rule thread's THREE KINDS (each collects his own
// three: /mnt/project-files/2.0-rules/one-way-to-win/RESULTS.md, 7 and 8), where nobody came back from behind.
// F.room = { dish:{S,G,F: null|'p'|'r'}, full:null|'p'|'r', hp:n (health of the one who lost by the goal) }.
(function (R) {
  'use strict';
  function count(F, side) { var d = F.room.dish; return (d.S === side ? 1 : 0) + (d.G === side ? 1 : 0) + (d.F === side ? 1 : 0); }
  // The one kind a fighter still needs, or null if he needs more than one (or none).
  function need(F, side) { var d = F.room.dish; if (count(F, side) !== 2) return null; return d.S !== side ? 'S' : d.G !== side ? 'G' : 'F'; }
  var WORTH = [0, 0.08, 0.3, 1];
  R.Rule.sentence('feast', {
    text: 'LAND A BLOW OF 3 OR MORE AND TAKE THE DISH OF ITS KIND, ALSO FROM HIM. HOLD ALL THREE AND YOU WIN',
    count: count, need: need,
    setup: function (F) { F.room.dish = { S: null, G: null, F: null }; F.room.full = null; if (F.room.min === undefined) F.room.min = 3; },
    after: function (F, res) {
      var w = res.won, d = F.room.dish, k, l, from;
      if (!w || F.room.full) return;
      k = res[w].k; l = R.Rule.other(w); from = d[k];
      if (from === w || res[w].w + res.pot < F.room.min) return;
      d[k] = w;
      res.ev.push({ t: 'room', what: 'dish', side: w, k: k, from: from, n: count(F, w) });
      if (count(F, w) === 3) { F.room.full = w; F.room.hp = F[l].hp; R.Rule.hurt(F, l, F[l].hp, res.ev, 'goal'); res.ev.push({ t: 'room', what: 'full', side: w }); }
    },
    value: function (F, side) { return WORTH[count(F, side)] - WORTH[count(F, R.Rule.other(side))]; }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
