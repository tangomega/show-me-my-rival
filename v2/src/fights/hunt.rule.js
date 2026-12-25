// SHOW ME MY RIVAL 2.0 - the hunt's sentence, first stage "the steps" (pure):
//   "Only your Strikes hurt him. Every other win buys steps, and every step makes your Strike heavier."
// He walks at you down a road. F.room.gap is the steps between you (0..gapMax). A Guard or Feint of yours that wins
// does no damage and throws him back (the heavier the blow, the further). Every blow of his that lands hurts as
// always and brings him a step closer. At no steps he has you: a beating (F.room.caught), which hurts, tears the
// kind of blow you threw, and then he lets you run to gapStart again.
// The stage cannot kill you until its rule has been seen working once (one Strike landed and one step bought).
(function (R) {
  'use strict';
  var D = { gap: 3, gapStart: 3, gapMax: 5, beat: 6, heavy: 5, walk: 0, runup: 0 };
  R.Rule.sentence('hunt.steps', {
    text: 'ONLY YOUR STRIKES HURT HIM. EVERY OTHER WIN BUYS STEPS',
    // The words shown follow the numbers of the stage: see textOf.
    textOf: function (F) { var q = F.room; return 'ONLY YOUR STRIKES HURT HIM. A WON GUARD OR FEINT THROWS HIM BACK A STEP.' + (q.runup ? ' EACH STEP ADDS ' + q.runup + ' TO YOUR STRIKE.' : ''); },
    textOld: function (F) { var r = F.room; return 'ONLY YOUR STRIKES HURT HIM. EVERY OTHER WIN THROWS HIM BACK A STEP' + (r.runup ? ', AND EVERY STEP BETWEEN YOU MAKES YOUR STRIKE ' + r.runup + ' HEAVIER.' : '.') + (r.walk ? ' WHENEVER YOU DO NOT WIN, HE COMES A STEP CLOSER. AT NO STEPS HE HAS YOU.' : ' EVERY BLOW OF HIS BRINGS HIM A STEP CLOSER. AT NO STEPS HE HAS YOU.'); },
    defaults: D,
    setup: function (F) {
      var r = F.room, k;
      for (k in D) if (typeof r[k] !== 'number') r[k] = D[k];
      r.caught = 0; r.struck = 0; r.bought = 0;
    },
    weight: function (F, c) { return (F.room.runup && c.side === 'p' && c.k === 'S') ? c.w + F.room.runup * F.room.gap : c.w; },
    hit: function (F, res) {
      if (res.won === 'p' && res.p.k !== 'S') {
        res.steps = 1; res.dmg = 0; res.why = res.why === 'beats' ? 'steps' : res.why;
      }
    },
    after: function (F, res) {
      var r = F.room, Rule = R.Rule;
      if (res.won === 'p') {
        if (res.p.k === 'S') r.struck++;
        else { var to = Math.min(r.gapMax, r.gap + (res.steps || 1)); res.ev.push({ t: 'room', what: 'back', n: to - r.gap, gap: to }); r.gap = to; r.bought++; }
      } else if (res.won === 'r' || r.walk) {
        r.gap = Math.max(0, r.gap - 1);
        res.ev.push({ t: 'room', what: 'closer', n: 1, gap: r.gap });
        if (r.gap === 0 && F.p.hp > 0) {
          r.caught++;
          res.ev.push({ t: 'room', what: 'caught', n: r.caught, beat: r.beat });
          Rule.hurt(F, 'p', r.beat, res.ev, 'beating');
          Rule.tear(F, 'p', res.p.k, res.ev);
          r.gap = r.gapStart;
          res.ev.push({ t: 'room', what: 'run', gap: r.gap });
        }
      }
    },
    // Until the rule has been seen working once, the stage leaves you your last point.
    floor: function (F, c) { return (c.side === 'p' && (c.why === 'beating' || !(F.room.struck && F.room.bought))) ? 1 : 0; },
    // The road counts for the one looking ahead: steps are worth a little health.
    value: function (F, side) { var v = (F.room.gap - F.room.gapStart) * 0.04; return side === 'p' ? v : -v; }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
