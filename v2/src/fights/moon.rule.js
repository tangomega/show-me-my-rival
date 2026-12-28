// SHOW ME MY RIVAL 2.0 - the Blood Moon's one sentence (pure):
// "The moon shows the five blows that ended your fights, one at a time. Land the one it shows and take it. Three win."
// It stays on a blow until one of the two lands that kind. A tie that is won counts as landing. Health stays: a fighter
// at 0 falls as everywhere. Until 25 December the rule was "your last hand is his path, on it he hits double": five of
// five players read it backwards, and three more found the doubled blow hardly ever came.
// F.room = { path:[five kinds, from the run's endings], took:[who took each: 'p'|'r'], full:null|'p'|'r', hp:n }.
(function (R) {
  'use strict';
  var NEED = 3, WORTH = [0, 0.12, 0.3, 1];
  function count(F, side) { var n = 0, t = F.room.took; for (var i = 0; i < t.length; i++) if (t[i] === side) n++; return n; }
  function now(F) { return F.room.full ? null : F.room.path[F.room.took.length] || null; }
  R.Rule.sentence('moon', {
    text: 'FIVE BLOWS ENDED YOUR FIVE FIGHTS. LAND THE ONE THE MOON SHOWS AND IT IS YOURS. THREE OF THEM WIN',
    need: NEED, count: count, now: now,
    // The five endings of the run in their order; what is missing (a fight opened alone) is drawn by rng.
    pathFrom: function (endings, rng) { var p = (endings || []).slice(-5), KS = R.MOVES; while (p.length < 5) p.push(KS[rng ? rng.int(3) : p.length % 3]); return p; },
    setup: function (F) { if (!F.room.path) F.room.path = ['S', 'G', 'F', 'S', 'G']; F.room.took = []; F.room.full = null; },
    after: function (F, res) {
      var w = res.won, k = now(F), l;
      if (!w || !k || res[w].k !== k) return;
      F.room.took.push(w);
      res.ev.push({ t: 'room', what: 'piece', side: w, k: k, n: count(F, w), next: F.room.path[F.room.took.length] || null });
      if (count(F, w) === NEED) { l = R.Rule.other(w); F.room.full = w; F.room.hp = F[l].hp; R.Rule.hurt(F, l, F[l].hp, res.ev, 'goal'); res.ev.push({ t: 'room', what: 'full', side: w, k: k }); }
    },
    value: function (F, side) { return WORTH[count(F, side)] - WORTH[count(F, R.Rule.other(side))]; }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
