// SHOW ME MY RIVAL 2.0 - the Nave's one sentence (pure):
// "The loser steps back one stone and gets his whole hand back. No stone left behind him: out the door."
// F.room = { stones:{p,r} (free stones behind each), out:null|'p'|'r' }. Model: fights-1-to-6-2.0/nave/.
(function (R) {
  'use strict';
  R.Rule.sentence('nave', {
    text: 'THE LOSER STEPS BACK A STONE AND HOLDS SIX AGAIN. NO STONE: THE DOOR',
    setup: function (F) { var n = F.room.stones0 || 3; F.room.stones = { p: n, r: n }; F.room.out = null; },
    // An even tie goes to the one with fewer stones behind him (his back nearer his door), not to the one with less health.
    tie: function (F, o) {
      var a = R.Rule.left(F, 'p', o.k), b = R.Rule.left(F, 'r', o.k), st = F.room.stones;
      if (a !== b) return a < b ? 'p' : 'r';
      if (st.p !== st.r) return st.p < st.r ? 'p' : 'r';
      return 'even';
    },
    after: function (F, res) {
      if (!res.won || F.room.out) return;
      var l = R.Rule.other(res.won), st = F.room.stones;
      if (F[l].hp <= 0) return;
      if (st[l] <= 0) { F.room.out = l; F[l].hp = 0; res.ev.push({ t: 'room', what: 'door', side: l }); return; }
      st[l]--; st[res.won]++; R.Rule.refill(F, l);
      res.ev.push({ t: 'room', what: 'step', side: l, left: st[l] });
    },
    value: function (F, side) { var st = F.room.stones; return 0.06 * (st[side] - st[R.Rule.other(side)]); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
