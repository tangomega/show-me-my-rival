// SHOW ME MY RIVAL 2.0 - the hunt's two later places (pure): THE ROAD YOU BREAK ('hunt.road') and BARE HANDS
// ('hunt.hands'). The sentence in words is the form's, unchanged: "Only your Strikes hurt him. Every other win buys
// steps." The place makes it harder, and says so once in a second line (`sub`).
//   F.room.gap is the steps between you (0..gapMax). Numbers from the lab of 25 Dec (node v2/tools/lab_hunt.js):
//   byW:   steps go by the blow's weight: your Guard or Feint that wins buys its weight in steps (no damage), his
//          Strike that lands brings him its weight in steps. (byW 0: 1 step, 2 for a blow of `heavy` or more.)
//   strikeOnly: only his Strike brings him closer. His Guard and Feint, when they win, hurt `chip` of their weight
//          (0: they only waste your blow); his Strike hurts `chipS` of its weight (half). The beating is what kills.
//   lunge: a Strike of yours that his Guard stops lets him in `lunge` steps (2).
//   near, far, fade: your Strike is `near` heavier for every step he is nearer than `far` and, with fade, as much
//          lighter for every step further (never under 1). It is in the weight on the button. One direction on
//          every step of the form: the nearer he is, the harder you hit.
//   At no steps he has you: a beating of `beat`, a tear on the kind you threw, and you start again at gapStart.
//   road:  each Strike of yours that lands breaks `breaks` step of road for good: gapMax falls, never below roadMin.
//   hands: the sash is gapMax steps long from the first moment and a beating ends in a pin (pin: 1).
//   teach: 1 = the stage cannot kill you before one Strike has landed and one step was bought (off by default).
//   walk, catchS, rush, reach: tried in the lab and left off (see the report); kept so the lab can show why.
// The one timed press of a beating is R.Hunt.press(F, ok): see below. Until it is called F.room.pend holds the beating.
(function (R) {
  'use strict';
  var TEXT = 'ONLY YOUR STRIKES HURT HIM. EVERY OTHER WIN BUYS STEPS';
  // The form's second line, true on every place (26 Dec lab): steps go by weight, both ways; a Strike of yours that
  // his Guard stops lets him in `lunge` steps; your Strike is `near` heavier a step nearer than `far`, lighter further.
  var SUB = 'BLOWS MOVE THEIR WEIGHT IN STEPS. HIS GUARD LETS HIM IN 2';
  var BASE = { gap: 3, gapStart: 3, gapMax: 4, far: 3, near: 2, fade: 1, beat: 12, heavy: 5, walk: 0, strikeOnly: 1, chip: 0, chipS: 0.5,
    byW: 1, lunge: 2, breaks: 0, roadMin: 2, pin: 0, back: 3, press: 0.7, teach: 0, catchS: 0, rush: 0, reach: 0 };
  function defaults(over) { var d = {}, k; for (k in BASE) d[k] = BASE[k]; for (k in over) d[k] = over[k]; return d; }

  function make(kind, sub, over) {
    var D = defaults(over);
    return {
      text: TEXT, kind: kind, sub: sub, defaults: D,
      setup: function (F) {
        var r = F.room, k;
        for (k in D) if (typeof r[k] !== 'number') r[k] = D[k];
        if (r.roadMin > r.gapMax) r.roadMin = r.gapMax;
        if (r.gapStart > r.gapMax) r.gapStart = r.gapMax;
        if (r.gap > r.gapMax) r.gap = r.gapMax;
        r.road = r.gapMax; r.caught = 0; r.struck = 0; r.bought = 0; r.broken = 0; r.pend = null;
      },
      weight: function (F, c) {
        var r = F.room;
        if (c.side !== 'p' || c.k !== 'S') return c.w;
        if (r.reach && r.gap > r.reach) return 1;
        if (!r.near) return c.w;
        return Math.max(1, c.w + r.near * (r.fade ? r.far - r.gap : Math.max(0, r.far - r.gap)));
      },
      hit: function (F, res) {
        var r = F.room;
        if (res.won === 'p' && res.p.k !== 'S') {
          res.steps = r.byW ? Math.max(1, Math.ceil(res.dmg * r.byW)) : res.dmg >= r.heavy ? 2 : 1; res.dmg = 0; res.why = res.why === 'beats' ? 'steps' : res.why;
        } else if (res.won === 'r' && res.r.k !== 'S' && r.chip < 1) {
          res.dmg = Math.ceil(res.dmg * r.chip);
        } else if (res.won === 'r' && res.r.k === 'S') {
          res.hisW = res.dmg; if (r.chipS < 1) res.dmg = Math.ceil(res.dmg * r.chipS);
        }
      },
      after: function (F, res) {
        var r = F.room, Rule = R.Rule, to;
        r.pend = null;                                  // a press that was not made is a press that was missed
        if (res.won === 'p') {
          if (res.p.k === 'S') {
            r.struck++;
            if (r.breaks && r.gapMax > r.roadMin) {
              r.gapMax = Math.max(r.roadMin, r.gapMax - r.breaks); r.broken = r.road - r.gapMax;
              if (r.gapStart > r.gapMax) r.gapStart = r.gapMax;
              if (r.gap > r.gapMax) r.gap = r.gapMax;
              res.ev.push({ t: 'room', what: 'break', gapMax: r.gapMax, gap: r.gap, n: r.broken });
            }
          } else {
            to = Math.min(r.gapMax, r.gap + (res.steps || 1));
            res.ev.push({ t: 'room', what: 'back', n: to - r.gap, gap: to });
            if (r.pin && r.gap + (res.steps || 1) > r.gapMax) res.ev.push({ t: 'room', what: 'pull', gap: to });   // the sash goes taut
            r.gap = to; r.bought++;
          }
        } else if ((res.won === 'r' && (!r.strikeOnly || res.r.k === 'S' || (r.lunge && res.p.k === 'S'))) || r.walk) {
          var hisS = res.won === 'r' && res.r.k === 'S', n = 1, g0 = r.gap;
          if (hisS && r.rush) n += r.rush;
          if (hisS && r.byW) n = Math.max(1, Math.ceil((res.hisW || 1) * r.byW));
          if (r.lunge && res.won === 'r' && res.p.k === 'S') n = r.strikeOnly ? r.lunge : n + r.lunge;
          r.gap = Math.max((r.catchS && !hisS) ? Math.min(1, g0) : 0, r.gap - n);
          if (g0 !== r.gap) res.ev.push({ t: 'room', what: 'closer', n: g0 - r.gap, gap: r.gap });
          if (r.gap === 0 && F.p.hp > 0) {
            r.caught++;
            res.ev.push({ t: 'room', what: 'caught', n: r.caught, beat: r.beat, pin: !!r.pin, k: res.p.k });
            Rule.hurt(F, 'p', r.beat, res.ev, 'beating');
            Rule.tear(F, 'p', res.p.k, res.ev);
            r.gap = r.gapStart;
            res.ev.push({ t: 'room', what: r.pin ? 'pull' : 'run', gap: r.gap });
            if (F.p.hp > 0) r.pend = { k: res.p.k, beat: r.beat, n: r.caught, pin: !!r.pin };
          }
        }
      },
      floor: function (F, c) { return (F.room.teach && c.side === 'p' && !(F.room.struck && F.room.bought)) ? 1 : 0; },
      // For the one looking ahead: how near a beating is (half of one at 1 step, a quarter at 2, ...) and what is torn.
      value: function (F, side) {
        var r = F.room, t = F.p.tears, v = -0.8 * (r.beat / F.p.max) * Math.pow(0.5, r.gap) * (r.fear === undefined ? 1 : r.fear) - 0.02 * (t.S + t.G + t.F);
        return side === 'p' ? v : -v;
      }
    };
  }

  // 'hunt.walk' is THE STEPS on this file's numbers (near, chip, the look-ahead's fear of a beating): no road breaks.
  R.Rule.sentence('hunt.walk', make('steps', SUB, {}));
  R.Rule.sentence('hunt.road', make('road', 'EACH STRIKE YOU LAND BREAKS A STEP OF ROAD', { gapMax: 5, breaks: 1, roadMin: 3 }));
  R.Rule.sentence('hunt.hands', make('hands', 'THE SASH HOLDS YOU AT 3 STEPS. A BEATING ENDS IN A PIN', { gap: 3, gapStart: 3, gapMax: 3, pin: 1 }));

  // The one timed press inside a beating (the brace on the road, the bridge out of the pin). Pure: the screen says
  // whether the press was in time. In time: the blow that was torn is mended again and `back` of the beating's health
  // returns. Missed, or never called before the next exchange: nothing. A beating that killed has no press.
  // `info` is only for a sentence that keeps no F.room.pend (hunt.steps): { k: the kind torn, beat }.
  // -> null (nothing to press) or { ok, k, mended:bool, healed:n }
  function press(F, ok, info) {
    var r = F.room, p = r.pend || info || null, out;
    if (!p || F.over || F.p.hp <= 0) return null;
    r.pend = null;
    out = { ok: !!ok, k: p.k, mended: false, healed: 0 };
    if (ok) {
      out.mended = R.Rule.mend(F, 'p', p.k) === p.k;
      var back = typeof r.back === 'number' ? r.back : Math.floor((p.beat || 0) / 2);
      out.healed = R.Rule.heal(F, 'p', Math.min(back, p.beat || back), null);
    }
    return out;
  }
  R.Hunt = R.Hunt || {};
  R.Hunt.press = press; R.Hunt.TEXT = TEXT; R.Hunt.SUB = SUB; R.Hunt.kinds = { 'hunt.steps': 'steps', 'hunt.walk': 'steps', 'hunt.road': 'road', 'hunt.hands': 'hands' };
})(globalThis.RIVAL = globalThis.RIVAL || {});
