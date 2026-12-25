// SHOW ME MY RIVAL 2.0 - the Feast's one sentence (pure):
// "What you beat, you eat: every beaten blow crosses the table into the winner's hand."
// The winner's own thrown blow is replaced in its slot by the blow he beat, so he holds as many as before and hits as
// softly as before. The loser is one thinner. A hand comes back as 2, 2, 2 only when its owner holds nothing.
// F.room = { stood:n (times one fighter was on his last blow against four or more), eaten:{p,r} }.
(function (R) {
  'use strict';
  R.Rule.sentence('feast', {
    text: 'WHAT YOU BEAT, YOU EAT: A BEATEN BLOW JOINS THE WINNER\'S HAND',
    setup: function (F) { F.room.stood = 0; F.room.eaten = { p: 0, r: 0 }; F.room.tilt = 0; },
    after: function (F, res) {
      var i, side, f;
      if (res.won) {
        var w = res.won, l = R.Rule.other(w), s = F[w].slots[res[w].slot];
        s.k = res[l].k; s.spent = false; s.bonus = 0; s.ate = true;
        F[w].thrown = Math.max(0, F[w].thrown - 1);
        F.room.eaten[w]++;
        res.ev.push({ t: 'room', what: 'eat', side: w, slot: res[w].slot, k: s.k });
      }
      for (i = 0; i < 2; i++) {
        side = i ? 'r' : 'p'; f = F[side];
        if (R.Rule.live(F, side) === 0) for (var j = 0; j < f.slots.length; j++) { f.slots[j].k = F.cfg.hand[j]; f.slots[j].ate = false; }
      }
      var a = R.Rule.live(F, 'p') || 6, b = R.Rule.live(F, 'r') || 6;
      F.room.tilt = a - b;                                  // above 0: the table leans to the player's fuller hand
      if ((a === 1 && b >= 4) || (b === 1 && a >= 4)) { F.room.stood++; res.ev.push({ t: 'room', what: 'stand', thin: a === 1 ? 'p' : 'r' }); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
