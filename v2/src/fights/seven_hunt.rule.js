// SHOW ME MY RIVAL 2.0 - the hunt's ladder (pure): the seven steps of the ruthless form of fight 7, handed to R.Seven.
// Loads after seven.rule.js (alphabetical) and replaces the one-step form registered there.
// One sentence in words on every step; the place changes: steps, steps, road, hands, road, road, hands.
// Numbers: node v2/tools/lab_hunt.js . Step 1 is the other thread's hunt.steps; its numbers here are placeholders.
(function (R) {
  'use strict';
  if (!R.Seven || !R.Rule) return;
  var C = { chip: 0.5, beat: 8, back: 4 };
  function room(o) { var r = {}, k; for (k in C) r[k] = C[k]; for (k in o) r[k] = o[k]; return r; }
  R.Hunt = R.Hunt || {};
  R.Hunt.STEPS = [
    { sentence: 'hunt.steps', fight: 'hunt1', hpR: 18, room: { walk: 1, runup: 2 } },
    { sentence: 'hunt.walk',  fight: 'hunt2', room: room({ gap: 4, gapStart: 4, gapMax: 5, near: 3 }) },
    { sentence: 'hunt.road',  fight: 'hunt3', room: room({ gap: 4, gapStart: 4, gapMax: 5, near: 3, roadMin: 2 }) },
    { sentence: 'hunt.hands', fight: 'hunt4', room: room({ gap: 2, gapStart: 2, gapMax: 2, far: 3, near: 4, strikeOnly: 1 }) },
    { sentence: 'hunt.road',  fight: 'hunt5', room: room({ gap: 4, gapStart: 4, gapMax: 5, near: 4, roadMin: 2 }) },
    { sentence: 'hunt.road',  fight: 'hunt6', room: room({ gap: 3, gapStart: 3, gapMax: 5, near: 4, roadMin: 1 }) },
    { sentence: 'hunt.hands', fight: 'hunt7', room: room({ gap: 2, gapStart: 2, gapMax: 2, far: 3, near: 5, strikeOnly: 1 }) }
  ];
  R.Seven.form('hunt', { steps: R.Hunt.STEPS });
})(globalThis.RIVAL = globalThis.RIVAL || {});
