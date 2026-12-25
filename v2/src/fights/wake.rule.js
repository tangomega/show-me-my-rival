// SHOW ME MY RIVAL 2.0 - the Wake's one sentence (pure):
// "Without the coffin a blow deals half. Land a blow with it and the other one carries it." No coffin blow passes 9.
// F.room = { holder:'p'|'r', swings:{p,r} (coffin blows of 5 or more that landed on that side) }. He carries it first.
(function (R) {
  'use strict';
  R.Rule.sentence('wake', {
    text: 'WITHOUT THE COFFIN A BLOW DEALS HALF. WHO IS HIT WITH THE COFFIN CARRIES IT NEXT',
    setup: function (F) { F.room.holder = F.room.holder || 'r'; F.room.swings = { p: 0, r: 0 }; },
    // bare: half, never below 1; with it: in full, but never past 9 with the tie bonus (one hit of 15 once ended a whole fight)
    weight: function (F, o) { return F.room.holder === o.side ? Math.min(o.w, Math.max(1, 9 - F.pot)) : Math.max(1, Math.floor(o.w / 2)); },
    hit: function (F, res) {
      if (res.won !== F.room.holder) return;            // a bare hand: its weight is already halved (the weight hook), so the button was true
      var l = R.Rule.other(res.won);
      if (res.dmg >= 5) F.room.swings[l]++;
      F.room.holder = l;
      res.ev.push({ t: 'room', what: 'coffin', to: l, n: res.dmg });
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
