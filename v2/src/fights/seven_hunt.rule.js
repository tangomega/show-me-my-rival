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
  //   2 three doors: land the kind on each      3 the road: pay him back what he beat you with, twice
  //   4 bare hands: the same kind twice, two knots      5 the road: doors and debts by turns
  //   6 the road, three debts, a step gone with each      7 bare hands: a door, a knot, a debt
  // Everywhere: caught costs 18 and you run to the far end; a tap in time makes it 12. Nothing is torn.
  var C = { braced: 12, beat: 18 };
  function goal(plan, o) { var r = { plan: plan, braced: C.braced, beat: C.beat }, k; for (k in o) r[k] = o[k]; return r; }
  R.Hunt.STEPS = [
    { sentence: 'hunt.walk',  fight: 'hunt1', hpR: 12, room: room({ gap: 2, gapStart: 2, gapMax: 3, braced: 12, beat: 18, teach: 1 }) },
    { sentence: 'hunt.doors', fight: 'hunt2', hpR: 12, room: goal('GFS', { gapStart: 2, gapMax: 2 }) },
    { sentence: 'hunt.debt',  fight: 'hunt3', hpR: 12, room: goal('DD', { gapStart: 2, gapMax: 3, breaks: 1 }) },
    { sentence: 'hunt.grip',  fight: 'hunt4', hpR: 12, room: goal('TT', { gapStart: 2, gapMax: 2 }) },
    { sentence: 'hunt.mixed', fight: 'hunt5', hpR: 12, room: goal('GDFD', { gapStart: 2, gapMax: 2 }) },
    { sentence: 'hunt.debt2', fight: 'hunt6', hpR: 12, room: goal('DDD', { gapStart: 3, gapMax: 3, breaks: 1 }) },
    { sentence: 'hunt.all',   fight: 'hunt7', hpR: 12, room: goal('GTD', { gapStart: 2, gapMax: 2, window: 0.6, press: 0.55 }) }
  ];
  // In the hunt his blows do no damage, so the six endings weigh on the beating instead: every second kill makes it 1 dearer.
  R.Seven.form('hunt', { steps: R.Hunt.STEPS, echo: function (plan, out) {
    var n = Math.ceil(R.Seven.TUNE.ECHO * plan.echo.S), r = out.opts.room;
    if (typeof r.beat !== 'number' || typeof r.braced !== 'number' || !n) return [];
    r.beat += n; r.braced += n; return ['YOU KILLED HIM ' + (plan.echo.S === 1 ? 'ONCE' : plan.echo.S + ' TIMES') + '.', 'BEING CAUGHT COSTS ' + n + ' MORE.'];
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
