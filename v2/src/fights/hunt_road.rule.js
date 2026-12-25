// SHOW ME MY RIVAL 2.0 - the hunt's two later places (pure): THE ROAD YOU BREAK ('hunt.road') and BARE HANDS
// ('hunt.hands'). The sentence in words is the form's, unchanged: "Only your Strikes hurt him. Every other win buys
// steps." The place makes it harder, and says so once in a second line (`sub`).
//   F.room.gap is the steps between you (0..gapMax). Second tuning, lab of 25 Dec (node v2/tools/lab_hunt.js).
//   The whole rule of a place is `lines` (at most 8 lines of 28 letters, each always true), its name is `name`:
//   push:  your Guard or Feint that wins pushes him back `push` step (no damage). Only your Strikes hurt him.
//   close: every blow of his that wins brings him `close` step closer and does no damage: only the beating hurts you.
//          So no lost blow is free (the old free Guard is gone) and his three kinds are worth the same to him.
//   dbl, dblAt: your Strike hits `dbl` times its weight at `dblAt` steps or nearer. It is in the weight on the button.
//   fresh: when one kind is left in your hand the hand comes back at once: no blow of yours is ever forced.
//   At no steps he has you: a beating of `braced` (this is what can kill). Until the tap says otherwise it is `beat`
//          (never your last point), the kind you threw is torn and he stands over you at `land` step.
//   road:  each Strike of yours that lands breaks `breaks` step of road for good: gapMax falls, never below roadMin.
//   hands: the sash is gapMax (2) steps long from the first moment and a beating ends in a pin (pin: 1).
//   Third tuning (25 Dec): caught costs `beat` and you run to the far end (land 9 = gapMax), a tap in time makes it
//          `braced`; nothing is torn unless room.tear; same blow at an equal count: nobody wins (room.tie 1);
//          room.window is the share of the usual tap window the screen should give (1, bare hands at step 7: 0.6).
//   teach: 1 = the stage cannot kill you before one Strike has landed and one step was bought (off by default).
//   chipS, closeS, safe: tried in the lab and left off; kept so the lab can show why.
// The one timed tap of a beating is R.Hunt.press(F, ok): see below. Until it is called F.room.pend holds the beating.
(function (R) {
  'use strict';
  var TEXT = 'ONLY YOUR STRIKES HURT HIM. EVERY OTHER WIN BUYS STEPS';
  // The numbers every line of `lines` is written from. A step of the ladder may change them; the lines follow.
  var BASE = { gap: 3, gapStart: 3, gapMax: 4, push: 1, close: 1, closeS: 0, chipS: 0, dbl: 2, dblAt: 1, beat: 18, braced: 12, land: 9, fresh: 1, tie: 1, tear: 0, window: 1,
    safe: 0, breaks: 0, roadMin: 2, pin: 0, press: 0.7, teach: 0, fear: 1 };
  var NAMES = { steps: 'THE STEPS', road: 'THE ROAD YOU BREAK', hands: 'BARE HANDS' };
  function defaults(over) { var d = {}, k; for (k in BASE) d[k] = BASE[k]; for (k in over) d[k] = over[k]; return d; }
  function kindsLeft(F, side) { var n = 0; for (var i = 0; i < 3; i++) if (R.Rule.left(F, side, R.MOVES[i]) > 0) n++; return n; }

  // The whole rule of a place, from its numbers `r` (a room or the defaults). Every line is always true.
  function linesOf(kind, r) {
    var st = function (n) { return n + ' STEP' + (n > 1 ? 'S' : ''); }, far = r.land >= r.gapMax;
    var L = ['ONLY YOUR STRIKES HURT HIM', 'AT ' + st(r.dblAt) + ' THEY HIT ' + (r.dbl === 2 ? 'DOUBLE' : 'X' + r.dbl),
      r.gapMax > 1 ? 'OTHER WINS PUSH HIM ' + st(r.push) : 'OTHER WINS ONLY HOLD HIM OFF', 'HIS WINS BRING HIM ' + r.close + ' CLOSER'];
    if (r.chipS) L.push('HIS STRIKE ALSO HURTS YOU');
    L.push(far ? 'CAUGHT AT 0: LOSE ' + r.beat + (r.gapMax > 1 ? ' AND RUN' : '') : 'CAUGHT AT 0: ' + r.beat + ', HE IS AT ' + r.land);
    if (r.braced < r.beat) L.push('TAP IN TIME: LOSE ONLY ' + r.braced);
    else if (!far) L.push('TAP IN TIME AND YOU RUN');
    if (r.fresh) L.push(r.fresh > 1 ? 'ONE KIND LEFT: A NEW HAND' : 'AT 1 KIND YOU GET ALL 6 BACK');
    L.push(kind === 'road' ? 'EACH HIT BREAKS ' + st(r.breaks) + ' OFF' : kind !== 'hands' && r.gapStart === 1 && r.gapMax > 1 ? 'STAIR OF ' + r.gapMax + '. HE STARTS AT 1' : (kind === 'hands' ? 'THE SASH IS ' : 'THE STAIR IS ') + st(r.gapMax) + ' LONG');
    return L;
  }

  function make(kind, over) {
    var D = defaults(over);
    return {
      text: TEXT, kind: kind, name: NAMES[kind], lines: linesOf(kind, D), sub: linesOf(kind, D).pop(), defaults: D,
      linesFor: function (F) { return linesOf(kind, F && F.room && typeof F.room.push === 'number' ? { gapStart: F.room.gapStart, push: F.room.push, close: F.room.close, chipS: F.room.chipS, dbl: F.room.dbl, dblAt: F.room.dblAt, braced: F.room.braced, beat: F.room.beat, land: F.room.land, fresh: F.room.fresh, breaks: F.room.breaks, gapMax: F.room.road } : D); },
      setup: function (F) {
        var r = F.room, k;
        for (k in D) if (typeof r[k] !== 'number') r[k] = D[k];
        if (r.roadMin > r.gapMax) r.roadMin = r.gapMax;
        if (r.gapStart > r.gapMax) r.gapStart = r.gapMax;
        if (r.gap > r.gapMax) r.gap = r.gapMax;
        r.road = r.gapMax; r.caught = 0; r.struck = 0; r.bought = 0; r.broken = 0; r.pend = null;
      },
      // Only your Strike's weight matters here, and at `dblAt` steps or nearer it is `dbl` times itself.
      weight: function (F, c) {
        var r = F.room;
        return (c.side === 'p' && c.k === 'S' && r.gap <= r.dblAt) ? c.w * r.dbl : c.w;
      },
      hit: function (F, res) {
        var r = F.room;
        if (res.won === 'p' && res.p.k !== 'S') { res.steps = r.push; res.dmg = 0; res.why = res.why === 'beats' ? 'steps' : res.why; }
        else if (res.won === 'r') res.dmg = res.r.k === 'S' ? Math.ceil(res.dmg * r.chipS) : 0;      // only the beating hurts you
      },
      after: function (F, res) {
        var r = F.room, Rule = R.Rule, to, g0 = r.gap, one = res.kinds1;
        r.pend = null;                                  // a tap that was not made is a tap that was missed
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
            to = Math.min(r.gapMax, r.gap + r.push);
            res.ev.push({ t: 'room', what: 'back', n: to - r.gap, gap: to });
            if (r.pin && r.gap + r.push > r.gapMax) res.ev.push({ t: 'room', what: 'pull', gap: to });   // the sash goes taut
            r.gap = to; r.bought++;
          }
        } else if (res.won === 'r') {
          r.gap = Math.max(0, r.gap - r.close - (res.r.k === 'S' ? r.closeS : 0));
          if (r.safe && one && r.gap < 1) r.gap = Math.min(1, g0);
          if (g0 !== r.gap) res.ev.push({ t: 'room', what: 'closer', n: g0 - r.gap, gap: r.gap });
          if (r.gap === 0) {
            // He has you. The beating braced is `braced`; it is all that can kill. Until the tap says otherwise it
            // is the whole `beat` (never the last point), the blow you threw is torn and he stands over you at `land`.
            var all = F.p.hp > r.braced ? Math.min(r.beat, F.p.hp - 1) : r.braced;
            r.caught++;
            res.ev.push({ t: 'room', what: 'caught', n: r.caught, beat: r.beat, braced: r.braced, pin: !!r.pin, k: res.p.k });
            Rule.hurt(F, 'p', all, res.ev, 'beating');
            if (F.p.hp > 0) {
              if (r.tear) Rule.tear(F, 'p', res.p.k, res.ev);
              r.gap = Math.min(r.land, r.gapMax);
              r.pend = { k: res.p.k, beat: r.beat, back: all - r.braced, n: r.caught, pin: !!r.pin };
            } else r.gap = Math.min(r.land, r.gapMax);
            res.ev.push({ t: 'room', what: r.pin ? 'pull' : 'run', gap: r.gap });
          }
        }
        // One kind left in your hand: it comes back now, so no blow of yours is ever forced (fresh 2: his too).
        if (r.fresh && Rule.live(F, 'p') > 0 && kindsLeft(F, 'p') === 1) { Rule.refill(F, 'p'); res.ev.push({ t: 'refill', side: 'p' }); }
        if (r.fresh > 1 && Rule.live(F, 'r') > 0 && kindsLeft(F, 'r') === 1) { Rule.refill(F, 'r'); res.ev.push({ t: 'refill', side: 'r' }); }
      },
      // Same blow, same count of that kind left: nobody wins and nobody moves (tie 1). The shared rule's first
      // tie-breaker (fewer of that kind left) stands. tie 3 (lab): it goes to the one who lost the last exchange.
      tie: function (F, c) {
        var r = F.room;
        if (!r.tie || R.Rule.left(F, 'p', c.k) !== R.Rule.left(F, 'r', c.k)) return undefined;
        if (r.tie === 2) return undefined;
        if (r.tie === 3 && F.last && F.last.won) return F.last.won === 'p' ? 'r' : 'p';
        return 'even';
      },
      before: function (F, res) { res.kinds1 = kindsLeft(F, 'p') === 1; },
      // The core's LET GO (rule sheet 7) is off in the hunt, for both: you never stand with one blow left (your last
      // kind is a new hand, above), and his last blow is thrown as it is, as the stage's card and its tuning have it.
      // room.letgo 1 gives it back (lab).
      letgo: function (F) { return F.room.letgo ? undefined : false; },
      floor: function (F, c) { return (F.room.teach && c.side === 'p' && !(F.room.struck && F.room.bought)) ? 1 : 0; },
      // For the one looking ahead: how near a beating is (half of one at 1 step, a quarter at 2, ...) and what is torn.
      value: function (F, side) {
        var r = F.room, t = F.p.tears, v = -0.8 * (r.beat / F.p.max) * Math.pow(0.5, r.gap) * r.fear - 0.02 * (t.S + t.G + t.F);
        return side === 'p' ? v : -v;
      }
    };
  }

  R.Rule.sentence('hunt.walk', make('steps', {}));
  R.Rule.sentence('hunt.road', make('road', { gapMax: 5, breaks: 1, roadMin: 2 }));
  R.Rule.sentence('hunt.hands', make('hands', { gap: 2, gapStart: 2, gapMax: 2, pin: 1 }));

  // The one timed tap inside a beating (the brace on the road, the bridge out of the pin). Pure: the screen says
  // whether the tap was in time. In time: the beating is only `braced` (the rest comes back), the blow that was torn
  // is mended and you land far from him (F.room.gap = gapMax; the result says `gap`). Missed, or never called before
  // the next exchange: nothing changes, he stands over you. A beating that killed has no tap.
  // `info` is only for a sentence that keeps no F.room.pend (hunt.steps): { k: the kind torn, beat }.
  // -> null (nothing to tap) or { ok, k, mended:bool, healed:n, gap:n }
  function press(F, ok, info) {
    var r = F.room, p = r.pend || info || null, out;
    if (!p || F.over || F.p.hp <= 0) return null;
    r.pend = null;
    out = { ok: !!ok, k: p.k, mended: false, healed: 0, gap: r.gap };
    if (ok) {
      out.mended = R.Rule.mend(F, 'p', p.k) === p.k;
      var back = typeof p.back === 'number' ? p.back : typeof r.back === 'number' ? r.back : Math.floor((p.beat || 0) / 2);
      out.healed = R.Rule.heal(F, 'p', Math.min(back, p.beat || back), null);
      if (typeof r.gapMax === 'number' && typeof r.land === 'number') out.gap = r.gap = r.gapMax;   // braced: you land far from him
    }
    return out;
  }
  R.Hunt = R.Hunt || {};
  R.Hunt.press = press; R.Hunt.TEXT = TEXT; R.Hunt.SUB = R.Rule.sentences['hunt.walk'].sub; R.Hunt.lines = function (F) { var s = R.Rule.sentenceOf(F); return s && s.linesFor ? s.linesFor(F) : null; }; R.Hunt.kinds = { 'hunt.steps': 'steps', 'hunt.walk': 'steps', 'hunt.road': 'road', 'hunt.hands': 'hands', 'hunt.doors': 'steps', 'hunt.debt': 'road', 'hunt.grip': 'hands', 'hunt.lure': 'hands', 'hunt.mixed': 'road', 'hunt.face': 'hands', 'hunt.turn': 'turn' };
})(globalThis.RIVAL = globalThis.RIVAL || {});
