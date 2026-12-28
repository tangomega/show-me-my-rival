// SHOW ME MY RIVAL 2.0 - the Kiln's one sentence (pure):
// "A landed blow of 3 or more makes its kind hot for good. Land a hot kind again at 3 or more and you win."
// Grown out of the rule thread's TWICE RUNNING (/mnt/project-files/2.0-rules/GOALS.md). There, another kind cooled the
// iron: players found ordinary good play erased their plan and the rule decided nothing. Now every heat stays, so the
// danger only grows, for both. 3 is the number the button showed, tie bonus included. A lighter blow only hurts.
// Health stays: a fighter at 0 falls as everywhere. F.room = { hot:{p:{S,G,F: 0|1}, r}, full:null|'p'|'r', hp:n }.
(function (R) {
  'use strict';
  var HEAVY = 3, WORTH = [0, 0.15, 0.3, 0.4];
  function count(F, side) { var h = F.room.hot[side]; return h.S + h.G + h.F; }
  // Would kind k, thrown now, win at once if it lands? (it is hot for him and it is heavy)
  function ends(F, side, k) { return !!F.room.hot[side][k] && R.Rule.can(F, side, k) && R.Rule.weightOf(F, side, k) + F.pot >= HEAVY; }
  R.Rule.sentence('kiln', {
    text: 'A LANDED BLOW OF 3 OR MORE MAKES ITS KIND HOT FOR GOOD. LAND A HOT KIND AGAIN AT 3 OR MORE AND YOU WIN',
    noPage: true,                                      // his book writes no page here: the room itself asks for one kind twice
    heavy: HEAVY, ends: ends, count: count,
    setup: function (F) { F.room.hot = { p: { S: 0, G: 0, F: 0 }, r: { S: 0, G: 0, F: 0 } }; F.room.full = null; },
    after: function (F, res) {
      var w = res.won, l, k;
      if (!w || F.room.full || res[w].w + res.pot < HEAVY) return;
      k = res[w].k; l = R.Rule.other(w);
      if (F.room.hot[w][k]) { F.room.full = w; F.room.hp = F[l].hp; R.Rule.hurt(F, l, F[l].hp, res.ev, 'goal'); res.ev.push({ t: 'room', what: 'full', side: w, k: k }); return; }
      F.room.hot[w][k] = 1;
      res.ev.push({ t: 'room', what: 'hot', side: w, k: k, n: count(F, w) });
    },
    value: function (F, side) { return WORTH[count(F, side)] - WORTH[count(F, R.Rule.other(side))]; }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
