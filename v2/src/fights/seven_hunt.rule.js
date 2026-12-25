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
  // Lab of 25 Dec, second tuning (the rule in hunt_road.rule.js `lines`): only a beating hurts you, every win of his
  // is one step, no blow of yours is ever forced. Steps and road: two beatings end the stage (15 of 30, tap or not;
  // the tap decides the tear and where you land). Bare hands: the sash is 2 steps, a braced pin is 10.
  R.Hunt.STEPS = [
    { sentence: 'hunt.walk',  fight: 'hunt1', hpR: 9,  room: room({ gap: 3, gapStart: 3, gapMax: 4, braced: 15, beat: 15, teach: 1 }) },
    { sentence: 'hunt.walk',  fight: 'hunt2', hpR: 7,  room: room({ gap: 3, gapStart: 3, gapMax: 4, braced: 15, beat: 15 }) },
    { sentence: 'hunt.road',  fight: 'hunt3', hpR: 6,  room: room({ gap: 3, gapStart: 3, gapMax: 4, roadMin: 2, braced: 15, beat: 15 }) },
    { sentence: 'hunt.hands', fight: 'hunt4', hpR: 7,  room: room({ gap: 2, gapStart: 2, gapMax: 2, braced: 10, beat: 15 }) },
    { sentence: 'hunt.road',  fight: 'hunt5', hpR: 8,  room: room({ gap: 3, gapStart: 3, gapMax: 5, roadMin: 1, braced: 15, beat: 15 }) },
    { sentence: 'hunt.road',  fight: 'hunt6', hpR: 7,  room: room({ gap: 2, gapStart: 2, gapMax: 5, roadMin: 2, braced: 15, beat: 15 }) },
    { sentence: 'hunt.hands', fight: 'hunt7', hpR: 9,  room: room({ gap: 2, gapStart: 2, gapMax: 2, braced: 10, beat: 15 }) }
  ];
  R.Seven.form('hunt', { steps: R.Hunt.STEPS });
})(globalThis.RIVAL = globalThis.RIVAL || {});
