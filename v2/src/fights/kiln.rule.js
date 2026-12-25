// SHOW ME MY RIVAL 2.0 - the Kiln's one sentence (pure):
// "Two heavy blows of one kind, landed one after the other, and the other falls. Heavy is 3 or more."
// The goal TWICE RUNNING of the rule thread (/mnt/project-files/2.0-rules/GOALS.md): strike the same iron twice while
// it is hot. Heavy means the number the button showed, tie bonus included. A light blow hurts, but it neither heats an
// iron nor cools one; what the other lands in between changes nothing. A heavy blow of another kind changes the iron.
// Health stays: a fighter at 0 falls as everywhere. F.room = { hot:{p,r: null|kind}, full:null|'p'|'r', hp:n }.
(function (R) {
  'use strict';
  var HEAVY = 3;
  // Would kind k, thrown now, win at once if it lands? (it is his hot iron and it is heavy)
  function ends(F, side, k) { return F.room.hot[side] === k && R.Rule.can(F, side, k) && R.Rule.weightOf(F, side, k) + F.pot >= HEAVY; }
  R.Rule.sentence('kiln', {
    text: 'A LANDED BLOW OF 3 OR MORE MAKES ITS KIND HOT. LAND THE HOT KIND AGAIN AT 3 OR MORE AND YOU WIN',
    noPage: true,                                      // his book writes no page here: the room itself asks for one kind twice
    heavy: HEAVY, ends: ends,
    setup: function (F) { F.room.hot = { p: null, r: null }; F.room.full = null; },
    after: function (F, res) {
      var w = res.won, l, k;
      if (!w || F.room.full || res[w].w + res.pot < HEAVY) return;
      k = res[w].k; l = R.Rule.other(w);
      if (F.room.hot[w] === k) { F.room.full = w; F.room.hp = F[l].hp; R.Rule.hurt(F, l, F[l].hp, res.ev, 'goal'); res.ev.push({ t: 'room', what: 'full', side: w, k: k }); return; }
      res.ev.push({ t: 'room', what: 'hot', side: w, k: k, from: F.room.hot[w] });
      F.room.hot[w] = k;
    },
    value: function (F, side) { var h = F.room.hot, o = R.Rule.other(side); return (h[side] ? 0.15 : 0) - (h[o] ? 0.15 : 0); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
