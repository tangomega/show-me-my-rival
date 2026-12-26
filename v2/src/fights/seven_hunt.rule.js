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
  // Lab of 25 Dec, third tuning (the rule is hunt_road.rule.js `lines`). One visible difference a step, each a number
  // of the same sentence and each in a line of `lines`:
  //   1 the stair is 4 long (to learn)      2 the stair is 3 long and he starts at 2      3 each hit breaks 1 step off
  //   4 bare hands, the sash is 2 long      5 each hit breaks 2 steps off, down to 1      6 his wins bring him 2 closer
  //   7 bare hands, the sash is 1 long: every exchange he wins is a beating, and the pin's window is shorter
  //     (room.window 0.6 of the usual time, for the screen; the lab taps in time 55 of 100 there).
  // Everywhere: caught costs 18 and you run to the far end; a tap in time makes it 12. Nothing is torn.
  // Same blow at an equal count: nobody wins, nobody moves (room.tie 1).
  R.Hunt.STEPS = [
        { sentence: 'hunt.walk',  fight: 'hunt1', hpR: 12, room: room({ gap: 2, gapStart: 2, gapMax: 3, braced: 12, beat: 18, teach: 1 }) },
        { sentence: 'hunt.walk',  fight: 'hunt2', hpR: 13, room: room({ gap: 1, gapStart: 1, gapMax: 3, braced: 12, beat: 18 }) },
        { sentence: 'hunt.road',  fight: 'hunt3', hpR: 12, room: room({ gap: 2, gapStart: 1, gapMax: 4, roadMin: 2, breaks: 1, braced: 12, beat: 18 }) },
    { sentence: 'hunt.hands', fight: 'hunt4', hpR: 12, room: room({ gap: 2, gapStart: 2, gapMax: 2, braced: 12, beat: 18 }) },
    { sentence: 'hunt.road',  fight: 'hunt5', hpR: 10, room: room({ gap: 3, gapStart: 3, gapMax: 5, roadMin: 1, breaks: 2, braced: 12, beat: 18 }) },
    { sentence: 'hunt.road',  fight: 'hunt6', hpR: 8,  room: room({ gap: 3, gapStart: 3, gapMax: 4, roadMin: 2, breaks: 1, close: 2, braced: 12, beat: 18 }) },
    { sentence: 'hunt.hands', fight: 'hunt7', hpR: 8,  room: room({ gap: 1, gapStart: 1, gapMax: 1, braced: 12, beat: 18, window: 0.6, press: 0.55 }) }
  ];
  // In the hunt his blows do no damage, so the six endings weigh on the beating instead: every second kill makes it 1 dearer.
  R.Seven.form('hunt', { steps: R.Hunt.STEPS, echo: function (plan, out) {
    var n = Math.ceil(R.Seven.TUNE.ECHO * plan.echo.S), r = out.opts.room;
    if (typeof r.beat !== 'number' || typeof r.braced !== 'number' || !n) return [];
    r.beat += n; r.braced += n; return ['YOU KILLED HIM ' + (plan.echo.S === 1 ? 'ONCE' : plan.echo.S + ' TIMES') + '.', 'BEING CAUGHT COSTS ' + n + ' MORE.'];
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
