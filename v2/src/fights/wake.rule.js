// SHOW ME MY RIVAL 2.0 - the Wake's one sentence (pure):
// "Without the coffin a winning blow deals only 1; land a blow with the coffin and he carries it."
// F.room = { holder:'p'|'r', swings:{p,r} (coffin blows of 5 or more that landed on that side) }. He carries it first.
(function (R) {
  'use strict';
  R.Rule.sentence('wake', {
    text: 'WITHOUT THE COFFIN A BLOW DEALS 1. LAND IT AND HE CARRIES IT',
    setup: function (F) { F.room.holder = F.room.holder || 'r'; F.room.swings = { p: 0, r: 0 }; },
    weight: function (F, o) { return F.room.holder === o.side ? o.w : (F.room.bare || 1); },
    hit: function (F, res) {
      if (res.won !== F.room.holder) return;            // a bare hand: its weight is already 1 (the weight hook), so the button was true
      var l = R.Rule.other(res.won);
      if (res.dmg >= 5) F.room.swings[l]++;
      F.room.holder = l;
      res.ev.push({ t: 'room', what: 'coffin', to: l, n: res.dmg });
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
