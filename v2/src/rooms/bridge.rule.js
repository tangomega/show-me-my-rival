// SHOW ME MY RIVAL 2.0 - the goal of the Bridge. Twelve planks hang between you. A blow that lands breaks planks and takes as much health: a Strike 3, a Feint 2, a Guard 1.
//   Whoever breaks the LAST plank falls with it (F.over.by 'fall', the winner is the one who was hit). So near the end both want to be hit.
// F.planks 12..0. res.broke; res.ev gets 'plank', and 'gone' with the last one.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  var CUT = { S: 3, F: 2, G: 1 }, LONG = 12;
  R.NightRooms.add('bridge', {
    CUT: CUT, LONG: LONG, fight: { hp: 13, hpMax: 13, hpR: 13, hpRMax: 13 },
    start: function (F) { F.planks = LONG; },
    weight: function (F, s, w, k) { return (CUT[k] || 1) + MI.extra(F, w); },
    landed: function (F, w, k, res) { res.broke = Math.min(F.planks, CUT[k]); F.planks -= res.broke; res.ev.push('plank'); if (F.planks <= 0) { res.ev.push('gone'); F.over = { winner: other(w), by: 'fall' }; } },
    score: function (F) { return 0.9 * MI.health(F); }, depth: 3,
    cards: function () { return [[['THE BRIDGE', 'A BLOW THAT LANDS BREAKS PLANKS, AND HURTS AS MUCH: STRIKE 3, FEINT 2, GUARD 1.', 'WHOEVER BREAKS THE LAST PLANK FALLS WITH IT.', 'SO AT THE END, LET HIM HIT YOU.']]]; },
    fact: function (F, k) { return F.planks <= CUT[k] ? ['YOU FALL', true] : ['BREAKS ' + CUT[k], false]; },
    foot: function (F) { return F.planks + (F.planks === 1 ? ' PLANK LEFT' : ' PLANKS LEFT') + (F.planks <= 3 ? '. DO NOT LAND' : ''); },
    told: function (r, F, head) { return head + '. ' + (F.over && F.over.by === 'fall' ? (r.won === 'p' ? 'YOU BREAK THE LAST PLANK' : 'HE BREAKS THE LAST PLANK') : lost(r) + (F.over ? '' : '. ' + F.planks + (F.planks === 1 ? ' PLANK LEFT' : ' PLANKS LEFT'))); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
