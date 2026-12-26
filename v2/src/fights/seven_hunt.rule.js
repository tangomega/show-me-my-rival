// SHOW ME MY RIVAL 2.0 - the hunt's ladder (pure): the seven steps of the ruthless form of fight 7, handed to R.Seven.
// Loads after seven.rule.js (alphabetical) and replaces the one-step form registered there.
// Fifth pass (25 Dec): a different thing to do in each stage. The chase is the same everywhere (hunt_goal.rule.js); what
// must land is not. Numbers: node v2/tools/lab_hunt.js .
(function (R) {
  'use strict';
  if (!R.Seven || !R.Rule) return;
  // Every number a step does not name is the sentence's own default (hunt_road.rule.js BASE).
  function room(o) { return o; }
  R.Hunt = R.Hunt || {};
  //   1 the stair: your Strikes hurt him (the only stage with his health in it: it teaches the chase)
  //   2 three doors: land the kind on each            3 the road: pay him back what he beat you with, twice
  //   4 bare hands: only a win at 1 step counts, so let him come      5 the road again: a door, a debt, a lure, a step gone with each
  //   6 bare hands at one step: every win is a throw, every loss a beating           7 the hunt turns: he runs, you catch him twice
  // Everywhere: caught costs 18 and you run to the far end; a tap in time makes it 12. Nothing is torn.
  var C = { braced: 12, beat: 18 };
  function goal(plan, o) { var r = { plan: plan, braced: C.braced, beat: C.beat }, k; for (k in o) r[k] = o[k]; return r; }
  R.Hunt.STEPS = [
    { sentence: 'hunt.walk',  fight: 'hunt1', hpR: 7, room: room({ gap: 2, gapStart: 2, gapMax: 3, braced: 12, beat: 18, teach: 1 }) },
    { sentence: 'hunt.doors', fight: 'hunt2', hpR: 12, room: goal('GFS', { gapStart: 2, gapMax: 2 }) },
    { sentence: 'hunt.debt',  fight: 'hunt3', hpR: 12, room: goal('DD', { gapStart: 2, gapMax: 3, breaks: 1 }) },
    { sentence: 'hunt.lure',  fight: 'hunt4', hpR: 12, room: goal('LL', { gapStart: 2, gapMax: 2 }) },
    { sentence: 'hunt.mixed', fight: 'hunt5', hpR: 12, room: goal('GDL', { gapStart: 3, gapMax: 3, breaks: 1, roadMin: 1 }) },
    { sentence: 'hunt.face',  fight: 'hunt6', hpR: 12, room: goal('LLLL', { gapStart: 1, gapMax: 1, beat: 8, braced: 5 }) },
    { sentence: 'hunt.turn',  fight: 'hunt7', hpR: 12, room: goal('CC', { gapStart: 3, gapMax: 3, push: 2, window: 0.6, press: 0.55 }) }
  ];
  // In the hunt his blows do no damage, so the six endings weigh on the beating instead: every second kill makes it 1 dearer.
  R.Seven.form('hunt', { steps: R.Hunt.STEPS, echo: function (plan, out) {
    var n = Math.ceil(R.Seven.TUNE.ECHO * plan.echo.S), r = out.opts.room;
    if (typeof r.beat !== 'number' || typeof r.braced !== 'number' || !n) return [];
    r.beat += n; r.braced += n; return ['YOU KILLED HIM ' + (plan.echo.S === 1 ? 'ONCE' : plan.echo.S + ' TIMES') + '.', 'BEING CAUGHT COSTS ' + n + ' MORE.'];
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
