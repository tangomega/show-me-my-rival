// SHOW ME MY RIVAL 2.0 - the hunt's ladder (pure): the seven steps of the ruthless form of fight 7, handed to R.Seven.
// Loads after seven.rule.js (alphabetical) and replaces the one-step form registered there.
// One sentence in words on every step; the place changes: steps, steps, road, hands, road, road, hands.
// Numbers: node v2/tools/lab_hunt.js .
(function (R) {
  'use strict';
  if (!R.Seven || !R.Rule) return;
  // Every number a step does not name is the sentence's own default (hunt_road.rule.js BASE).
  function room(o) { return o; }
  R.Hunt = R.Hunt || {};
  R.Hunt.STEPS = [
    // Step 1 is hunt.walk, not the other thread's hunt.steps: hunt.steps can only make a Strike heavier the FURTHER
    // he is (runup), and with runup 0 and walk 1 a planner wins it 13 to 17 in 100, no better than random buttons.
    // teach: it cannot kill before the rule was seen working once. hunt1.js still passes its own room to hunt.steps.
    { sentence: 'hunt.walk',  fight: 'hunt1', hpR: 8,  room: room({ gap: 3, gapStart: 3, gapMax: 4, teach: 1 }) },
    { sentence: 'hunt.walk',  fight: 'hunt2', hpR: 8,  room: room({ gap: 3, gapStart: 3, gapMax: 4 }) },
    { sentence: 'hunt.road',  fight: 'hunt3', hpR: 9, room: room({ gap: 3, gapStart: 3, gapMax: 5, roadMin: 3 }) },
    { sentence: 'hunt.hands', fight: 'hunt4', hpR: 11, room: room({ gap: 3, gapStart: 3, gapMax: 3 }) },
    { sentence: 'hunt.road',  fight: 'hunt5', hpR: 10, room: room({ gap: 3, gapStart: 3, gapMax: 5, roadMin: 2 }) },
    { sentence: 'hunt.road',  fight: 'hunt6', hpR: 7, room: room({ gap: 3, gapStart: 3, gapMax: 5, roadMin: 2 }) },
    { sentence: 'hunt.hands', fight: 'hunt7', hpR: 9, room: room({ gap: 3, gapStart: 3, gapMax: 3 }) }
  ];
  R.Seven.form('hunt', { steps: R.Hunt.STEPS });
})(globalThis.RIVAL = globalThis.RIVAL || {});
