// SHOW ME MY RIVAL 2.0 - the Bell Tower's one sentence (pure):
// "Every blow that lands comes back to its thrower's hand two exchanges later."
// F.room = { ring:[{side, slot, due}] (blows hanging in the bell), again:{p,r} (returned blows that landed again) }.
// A blow that came back carries slot.bronze. If the whole hand came back first, the hanging blow is lost.
(function (R) {
  'use strict';
  R.Rule.sentence('bell', {
    text: 'EVERY BLOW THAT LANDS COMES BACK TO ITS HAND TWO EXCHANGES LATER',
    setup: function (F) { F.room.ring = []; F.room.again = { p: 0, r: 0 }; F.room.delay = F.room.delay || 2; },
    after: function (F, res) {
      var ring = F.room.ring, keep = [], i, e, s, side;
      if (res.won && res.dmg > 0) {
        s = F[res.won].slots[res[res.won].slot];
        if (s.bronze) { F.room.again[res.won]++; res.ev.push({ t: 'room', what: 'again', side: res.won, n: F.room.again[res.won] }); }
        ring.push({ side: res.won, slot: res[res.won].slot, due: F.turn + F.room.delay });
      }
      for (i = 0; i < 2; i++) { side = i ? 'r' : 'p'; s = F[side].slots[res[side].slot]; if (s.bronze && !(res.won === side && res.dmg > 0)) s.bronze = false; }
      for (i = 0; i < ring.length; i++) {
        e = ring[i];
        if (e.due > F.turn) { keep.push(e); continue; }
        s = F[e.side].slots[e.slot];
        if (s.spent) { s.spent = false; s.bronze = true; F[e.side].thrown = Math.max(0, F[e.side].thrown - 1); res.ev.push({ t: 'room', what: 'back', side: e.side, slot: e.slot, k: s.k }); }
      }
      // a hand that is empty now comes back whole: what still hangs for that side is lost
      for (i = 0; i < 2; i++) {
        side = i ? 'r' : 'p';
        if (R.Rule.live(F, side) === 0) { keep = keep.filter(function (x) { return x.side !== side; }); for (var j = 0; j < F[side].slots.length; j++) F[side].slots[j].bronze = false; }
      }
      F.room.ring = keep;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
