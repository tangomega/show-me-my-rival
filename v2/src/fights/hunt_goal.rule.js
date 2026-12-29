// SHOW ME MY RIVAL 2.0 - the hunt's goals (pure): stages in which he cannot be hurt and it matters WHICH blow lands.
// Why: over three rounds every test player won every stage of the hunt the same way (count his blows, throw the one
// that cannot lose), whatever its numbers were. Six more players tried these goals as text (25 Dec): being made to
// want a certain kind changed how they played, a clock or another number did not. Labs: node v2/tools/lab_hunt.js .
//   The chase is the hunt's own and the same everywhere: his wins bring him `close` nearer, your other wins push him
//   `push` back, at no steps he has you: the beating, `beat`, or `braced` with the tap in time. Only the goal changes.
//   F.room.plan is the stage's goals in order, one letter each:
//     S G F  a DOOR: land that kind.
//     T      the GRIP: land a kind, later land the same kind again. Another kind landed between takes its place;
//            blows you lose do not count against it.
//     D      the DEBT: first he must beat you once; land the kind he beat you with. Beat you again: the newer one.
//     L      the LURE: any win counts, but only while he stands 1 step away. Further off it only pushes him.
//     C      the CATCH, the hunt turned round (a stage of C's only): he runs. Your wins bring you 1 closer and at 0 you have
//            him (event 'yours', the beating is his); his wins get him 1 further, but the kind you landed LAST, landed by him,
//            turns him on you: the beating is yours. So you choose which kind to land last. lastK: that kind.
//   Each goal met throws him to the far end; the last one wins the stage (F.over by 'room', finisher: that blow).
//   breaks: on the road each goal met breaks that many steps off, never below roadMin.
//   both:   1 = he, too, gets a new hand when one kind is left in his. Off: in the lab nothing is left to plan then (a
//           three-ahead planner wins no more than random buttons: 14 and 14, 18 and 18 of 100), so the counting stays.
// Nothing here is random: a stage's doors are shown from the first moment.
(function (R) {
  'use strict';
  var KN = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, WHAT = { S: 'DOOR', G: 'DOOR', F: 'DOOR', T: 'KNOT', D: 'DEBT', L: 'LURE', C: 'CATCH' };
  var BASE = { plan: 'GFS', gap: 2, gapStart: 2, gapMax: 2, push: 1, close: 1, beat: 18, braced: 12, both: 0, breaks: 0, roadMin: 2, pin: 0, window: 1, press: 0.7, fear: 1, tear: 0 };
  function kindsLeft(F, side) { var n = 0; for (var i = 0; i < 3; i++) if (R.Rule.left(F, side, R.MOVES[i]) > 0) n++; return n; }
  function st(n) { return n + ' STEP' + (n === 1 ? '' : 'S'); }
  function same(p) { for (var i = 1; i < p.length; i++) if (WHAT[p[i]] !== WHAT[p[0]]) return false; return true; }
  // The stage's rule in at most 8 lines of 28 letters, each always true.
  function linesOf(r) {
    var p = r.plan, L = [], i, n = p.length, one = same(p), w = WHAT[p[0]];
    if (w === 'CATCH') return ['HE RUNS. CATCH HIM ' + (n > 1 ? n + ' TIMES' : 'ONCE'), 'YOUR WINS BRING YOU 1 CLOSER', 'HIS WINS: ' + r.push + ' FURTHER, MAX ' + r.gapMax, 'BUT IF HE LANDS THE KIND', 'YOU LANDED LAST, HE TURNS:',
      'THAT IS -' + r.beat + ', WITH A TAP -' + r.braced, 'AT 1 KIND YOU GET ALL 6 BACK'];
    if (one && w === 'LURE') { if (r.gapMax === 1) return ['HE IS AT 1 STEP AND STAYS', 'THROW HIM ' + n + ' TIMES:', 'YOUR EVERY WIN IS A THROW', 'HIS EVERY WIN CATCHES YOU:', 'THAT IS -' + r.beat + ', WITH A TAP -' + r.braced, 'AT 1 KIND YOU GET ALL 6 BACK'];
      L.push('LAND ' + n + ' BLOWS, ANY KIND, BUT', 'ONLY WHILE HE IS AT 1 STEP'); }
    else if (one && w === 'DOOR') L.push(n + (n > 1 ? ' DOORS' : ' DOOR') + '. LAND THE KIND', n > 1 ? 'ON EACH: ' + p.split('').map(function (k) { return KN[k]; }).join(' ') : 'ON IT: ' + KN[p]);
    else if (one && w === 'KNOT') L.push(n + ' KNOT' + (n > 1 ? 'S' : '') + '. FOR EACH, LAND ONE', 'KIND, THEN THE SAME AGAIN');
    else if (one) L.push('PAY HIM BACK ' + (n > 1 ? n + ' TIMES' : 'ONCE') + ': LAND', 'THE KIND THAT BEAT YOU LAST', 'SO HE MUST BEAT YOU FIRST');
    else for (i = 0; i < n; i++) L.push((i + 1) + ' ' + WHAT[p[i]] + ': ' + (p[i] === 'T' ? 'LAND ONE KIND TWICE' : p[i] === 'D' ? 'LAND WHAT BEAT YOU' : p[i] === 'L' ? 'WIN AT 1 STEP' : 'LAND A ' + KN[p[i]]));
    L.push('OTHER WINS PUSH HIM ' + st(r.push), 'HIS WINS BRING HIM ' + r.close + ' CLOSER', 'CAUGHT AT 0: -' + r.beat + ', TAP -' + r.braced);
    L.push(r.both ? 'AT 1 KIND: BOTH GET 6 BACK' : 'AT 1 KIND YOU GET ALL 6 BACK');
    if (r.breaks && L.length < 8) L.push((one && w === 'DEBT' ? 'EACH DEBT PAID' : 'EACH ONE DONE') + ': ROAD -' + r.breaks);
    return L;
  }
  // Which kind meets the goal now, or null (a grip nothing has landed for, a debt he has not made yet).
  function want(F) { var r = F.room, g = r.plan[r.done]; return !g ? null : g === 'T' ? r.lastK || null : g === 'D' ? r.owed || null : g === 'L' ? (r.gap === 1 ? '*' : null) : g === 'C' ? (r.gap === 1 ? '*' : null) : g; }
  // One short line for the screen: what to do now.
  function now(F) {
    var r = F.room, g = r.plan[r.done], w = want(F), n = r.plan.length;
    if (!g) return 'DONE';
    if (g === 'C') return r.lastK ? 'HIS ' + KN[r.lastK] + ' TURNS HIM' : 'CATCH ' + (r.done + 1) + ' OF ' + n;
    return (r.gapMax === 1 && r.road === 1 ? 'THROW ' + (r.done + 1) + ' OF ' + n : same(r.plan) ? WHAT[g] + ' ' + (r.done + 1) + ' OF ' + n : (r.done + 1) + ' OF ' + n + ', ' + WHAT[g]) + ': ' + (g === 'T' ? (w ? KN[w] + ' AGAIN' : 'LAND ANY') : g === 'D' ? (w ? KN[w] : 'NOT HIT YET') : g === 'L' ? (w ? 'ANY WIN' : 'LET HIM COME') : KN[g]);
  }
  function make(kind, name, over) {
    var D = {}, k; for (k in BASE) D[k] = BASE[k]; for (k in over) D[k] = over[k];
    return {
      text: 'HE CANNOT BE HURT. IT MATTERS WHICH BLOW LANDS', kind: kind, name: name, goal: true, lines: linesOf(D), sub: linesOf(D)[0], defaults: D,
      linesFor: function (F) { return linesOf(F && F.room && typeof F.room.plan === 'string' ? F.room : D); }, want: want, now: now, what: WHAT,
      setup: function (F) {
        var r = F.room, k;
        for (k in D) if (typeof r[k] !== typeof D[k]) r[k] = D[k];
        if (r.roadMin > r.gapMax) r.roadMin = r.gapMax;
        if (r.gapStart > r.gapMax) r.gapStart = r.gapMax;
        r.gap = r.gapStart; r.road = r.gapMax; r.done = 0; r.lastK = ''; r.owed = ''; r.caught = 0; r.broken = 0; r.land = 9; r.pend = null;
        F.cfg.tieStep = 0; F.cfg.tearAt = 0;                    // no blow hurts here, so there is nothing for a tie to add to
      },
      weight: function () { return 0; },                        // what a blow does is on the button in words (hunt.stages.js)
      hit: function (F, res) { res.dmg = 0; if (res.won === 'p') res.why = (want(F) === '*' || res.p.k === want(F)) ? 'goal' : 'steps'; },
      after: function (F, res) {
        var r = F.room, Rule = R.Rule, w = want(F), k = res.p.k, g = r.plan[r.done], to;
        r.pend = null;
        if (res.won === 'p' && (w === '*' || k === w)) {
          r.done++; r.lastK = ''; r.owed = '';
          if (g === 'C' || g === 'L' && r.road === 1) res.ev.push({ t: 'room', what: 'yours', n: r.done, of: r.plan.length, k: k });
          res.ev.push({ t: 'room', what: 'goal', goal: WHAT[g], n: r.done, of: r.plan.length, k: k });
          if (r.breaks && r.gapMax > r.roadMin && r.done < r.plan.length) {
            r.gapMax = Math.max(r.roadMin, r.gapMax - r.breaks); r.broken = r.road - r.gapMax; if (r.gapStart > r.gapMax) r.gapStart = r.gapMax;
            res.ev.push({ t: 'room', what: 'break', gapMax: r.gapMax, gap: Math.min(r.gap, r.gapMax), n: r.broken });
          }
          to = r.gapMax; if (to !== r.gap) res.ev.push({ t: 'room', what: 'back', n: to - r.gap, gap: to });
          r.gap = to;
          if (r.done >= r.plan.length) F.over = { winner: 'p', finisher: k, turn: F.turn, by: 'room' };
        } else if (g === 'C' && res.won === 'p') {
          r.lastK = k; r.gap--;
          res.ev.push({ t: 'room', what: 'near', n: 1, gap: r.gap }, { t: 'room', what: 'mark', k: k });
        } else if (g === 'C' && res.won === 'r' && res.r.k !== r.lastK) {
          to = Math.min(r.gapMax, r.gap + r.push);
          res.ev.push({ t: 'room', what: 'away', n: to - r.gap, gap: to }); r.gap = to;
        } else if (res.won === 'p') {
          if (g === 'T') { r.lastK = k; res.ev.push({ t: 'room', what: 'mark', k: k }); }
          to = Math.min(r.gapMax, r.gap + r.push);
          res.ev.push({ t: 'room', what: 'back', n: to - r.gap, gap: to });
          if (r.pin && r.gap + r.push > r.gapMax) res.ev.push({ t: 'room', what: 'pull', gap: to });
          r.gap = to;
        } else if (res.won === 'r') {
          if (g === 'D' && r.owed !== res.r.k) { r.owed = res.r.k; res.ev.push({ t: 'room', what: 'owed', k: r.owed }); }
          if (g === 'C') { r.lastK = ''; r.gap = 0; res.ev.push({ t: 'room', what: 'turns', k: res.r.k }); }
          else { to = r.gap; r.gap = Math.max(0, r.gap - r.close); res.ev.push({ t: 'room', what: 'closer', n: to - r.gap, gap: r.gap }); }
          if (r.gap === 0) {                                    // the beating, exactly as in hunt_road.rule.js
            var all = F.p.hp > r.braced ? Math.min(r.beat, F.p.hp - 1) : r.braced;
            r.caught++;
            res.ev.push({ t: 'room', what: 'caught', n: r.caught, beat: r.beat, braced: r.braced, pin: !!r.pin, k: k });
            Rule.hurt(F, 'p', all, res.ev, 'beating');
            r.gap = r.gapMax;
            if (F.p.hp > 0) r.pend = { k: k, beat: r.beat, back: all - r.braced, n: r.caught, pin: !!r.pin };
            res.ev.push({ t: 'room', what: r.pin ? 'pull' : 'run', gap: r.gap });
          }
        }
        if (F.over) return;
        if (Rule.live(F, 'p') > 0 && kindsLeft(F, 'p') === 1) { Rule.refill(F, 'p'); res.ev.push({ t: 'refill', side: 'p' }); }
        if (r.both && Rule.live(F, 'r') > 0 && kindsLeft(F, 'r') === 1) { Rule.refill(F, 'r'); res.ev.push({ t: 'refill', side: 'r' }); }
      },
      letgo: function () { return false; },
      // For the one looking ahead. 0.8: his health never moves, so yours is weighed against a full bar.
      value: function (F, side) {
        var r = F.room, g = r.plan[r.done], n = r.plan.length, v = 0.6 * r.done / n, hurt = 0.8 * (r.beat / F.p.max) * r.fear;
        if (g === 'C') v += 0.6 / n * 0.8 * (r.gapMax - r.gap) / r.gapMax - (r.lastK && R.Rule.left(F, 'r', r.lastK) ? 0.33 * hurt : 0);
        else v += (g !== 'S' && g !== 'G' && g !== 'F' && want(F) ? 0.06 : 0) - hurt * Math.pow(0.5, r.gap);
        return side === 'p' ? v : -v;
      }
    };
  }
  R.Rule.sentence('hunt.doors', make('steps', 'THREE DOORS', {}));
  R.Rule.sentence('hunt.debt', make('road', 'PAY HIM BACK', { plan: 'DD', gapMax: 3, breaks: 1 }));
  R.Rule.sentence('hunt.grip', make('hands', 'BREAK HIS GRIP', { plan: 'TT', pin: 1 }));
  // Later steps of the same places, each under its own name.
  R.Rule.sentence('hunt.lure', make('hands', 'PULL HIM IN', { plan: 'LL', pin: 1 }));
  R.Rule.sentence('hunt.mixed', make('road', 'NO WAY BACK', { plan: 'GDL', gapMax: 3, breaks: 1 }));
  R.Rule.sentence('hunt.face', make('hands', 'FOUR THROWS', { plan: 'LLLL', gapMax: 1, pin: 1, beat: 8, braced: 5 }));
  R.Rule.sentence('hunt.turn', make('turn', 'THE HUNT TURNS', { plan: 'CC', gapMax: 3 }));
  R.Hunt = R.Hunt || {}; R.Hunt.want = want; R.Hunt.now = now;
})(globalThis.RIVAL = globalThis.RIVAL || {});
