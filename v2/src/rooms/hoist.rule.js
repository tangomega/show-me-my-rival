// SHOW ME MY RIVAL 2.0 - the goal of the Hoist. Each of you stands on a platform that hangs by a rope of five strands. A landed Strike cuts two strands of the other's rope, a landed Guard cuts one of his and binds one of your own, a landed Feint swaps the platforms, ropes and all.
//   Whose last strand goes, falls (F.over.by 'rope'). Hits take 1.
// F.rope = { p, r } 5..0. res.ev gets 'cut', 'bind' or 'swap'.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  var FULL = 5;
  R.NightRooms.add('hoist', {
    FULL: FULL, fight: { hp: 16, hpMax: 16, hpR: 16, hpRMax: 16 },
    start: function (F) { F.rope = { p: FULL, r: FULL }; },
    weight: function (F, s, w) { return 1 + MI.extra(F, w); },
    landed: function (F, w, k, res) {
      var l = other(w), t; if (k === 'S') { F.rope[l] = Math.max(0, F.rope[l] - 2); res.ev.push('cut'); } else if (k === 'G') { F.rope[l]--; F.rope[w] = Math.min(FULL, F.rope[w] + 1); res.ev.push('bind'); } else { t = F.rope.p; F.rope.p = F.rope.r; F.rope.r = t; res.ev.push('swap'); }
      if (F.rope[l] <= 0) F.over = { winner: w, by: 'rope' };
    },
    ends: function (F, s, k) { return k === 'S' && F.rope[other(s)] <= 2 || k === 'G' && F.rope[other(s)] <= 1; },
    score: function (F) { var c = [-1, -0.5, -0.25, 0, 0.15, 0.25]; return 0.35 * MI.health(F) + 0.9 * (c[F.rope.p] - c[F.rope.r]); }, depth: 3,
    cards: function () { return [[['THE HOIST', 'YOU EACH HANG BY A ROPE OF 5 STRANDS. WHEN THE LAST ONE GOES, YOU FALL.', 'STRIKE CUTS 2 OF HIS. GUARD CUTS 1 AND BINDS 1 OF YOURS. FEINT SWAPS THE ROPES.']]]; },
    fact: function (F, k) { return N.ends(F, 'p', k) ? ['HE FALLS', true] : k === 'S' ? ['CUTS 2', false] : k === 'G' ? ['CUT 1, +1', false] : [F.rope.p === F.rope.r ? 'NO USE' : 'SWAP ' + F.rope.p + '-' + F.rope.r, F.rope.p < F.rope.r]; },
    foot: function (F) { return F.rope.p <= 2 ? 'ONE MORE STRIKE AND YOU FALL' : 'YOUR ROPE ' + F.rope.p + ', HIS ' + F.rope.r; },
    told: function (r, F, head) { return head + '. ' + (F.over && F.over.by !== 'rope' ? (r.won === 'p' ? 'HE IS SPENT, AND HIS ROPE GOES' : 'YOU ARE SPENT. YOUR ROPE HOLDS') : !F.over && r.ev.indexOf('swap') >= 0 ? 'THE ROPES CHANGE SIDES. YOURS ' + F.rope.p + ', HIS ' + F.rope.r : F.over && F.over.by === 'rope' ? 'THE LAST STRAND GOES' : 'YOUR ROPE ' + F.rope.p + ', HIS ' + F.rope.r); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
