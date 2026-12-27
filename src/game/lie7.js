// SHOW ME MY RIVAL - the one lie: a deceitful seventh fight in which it deceives you exactly once, and says so first (KARMA.md). Pure rules: no screen, no clock, no dice but the caller's.
//
// Every stance it shows is what it plays, except one. So against a stance you can
//   believe it   play what beats it. It loses HIT, and leads you a step further out: the lie will cost STEP for every step
//   doubt it     play the same move. True: you lose DOUBT and go back a step. But the next stance is certainly true then, and a hit on that one counts for nothing
//   let it       play what it beats. True: you lose LET, and the next stance is certain as well
// The lie comes after `at` believed truths. It then plays what beats the answer of a believer: whoever believes loses, whoever doubts wins, whoever lets it ties. Then it has kept its word, and the fight is over.
// Nothing else of the deceitful route is in this fight, and nothing of the cards: R.Combat hands the whole exchange over (doResolve).
//
// State: duel.altar.lie = { at, step, max, b, d, let, right, sure, told, how, caughtBy }. Plain data, saved with the duel. Only a pure deceitful run with run.lie7 has it.
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], LOSES_TO = { S: 'G', G: 'F', F: 'S' };
  var T = { HP_P: 30, HP_R: 40, AT: [5, 9], MAX: 10, HIT: 3, DOUBT: 2, LET: 4, STEP: 4 };

  function of(duel) { return (duel && duel.altar && duel.altar.lie) || null; }
  function believe(tell) { return LOSES_TO[tell]; }                     // what beats the stance
  function lieOf(tell) { return LOSES_TO[LOSES_TO[tell]]; }             // what beats the one who believes it
  function kind(tell, pm) { return pm === tell ? 'doubt' : pm === believe(tell) ? 'believe' : 'let'; }
  function whole(v, lo, hi, d) { return typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : d; }

  // rng: the run's own. R.Lie7.jump and R.Lie7.kill are for looking at a late moment at once (tools/preview.js, the films); the game never sets them.
  function start(rng) {
    var at = T.AT[0] + rng.int(T.AT[1] - T.AT[0] + 1), j = R.Lie7.jump, k = R.Lie7.kill;
    var l = { at: j ? whole(j.at, 0, T.AT[1], at) : at, step: j ? whole(j.step, 1, T.MAX, 1) : 1, max: T.MAX, b: 0, d: 0, let: 0, right: 0, sure: false, told: false, how: null, caughtBy: null };
    if (MOVES.indexOf(k) >= 0) l.doom = k;
    return l;
  }
  // The two of them, without a card: { p, r }
  function fighters() { var j = R.Lie7.jump, n = j ? whole(j.hp, 1, T.HP_P, T.HP_P) : T.HP_P; return { p: R.Combat.newFighter(T.HP_P, n, []), r: R.Combat.newFighter(T.HP_R, T.HP_R, []) }; }

  // PUBLIC. What the screen may show. Never when the lie comes, nor whether this is it.
  function view(duel) {
    var l = of(duel), c; if (!l) return null;
    c = T.STEP * l.step;
    return { step: l.step, max: l.max, cost: c, kills: c >= duel.p.hp, sure: l.sure, b: l.b, d: l.d, let: l.let, told: l.told, how: l.how, right: l.right };
  }
  // Its stance and its move for this turn. q as for brain.commit.
  function seal(duel, brain, q) {
    var l = of(duel), c = {}, k, s, tell = l.doom ? LOSES_TO[l.doom] : MOVES[q.rng.int(3)], lie = !!l.doom || !l.told && l.b >= l.at && !l.sure;
    for (k in q) c[k] = q[k];
    c.noTell = false; c.force = { move: lie ? lieOf(tell) : tell, tell: tell };
    s = brain.commit(c); s.beat = null; s.shown = true; s.honest = !lie;
    return s;
  }
  // The whole exchange. The stance is duel.intel.tell; without one (R.Combat.payoff, before anything is shown) its move is what it shows.
  function after(duel, res) {
    var l = of(duel), tell = duel.intel && duel.intel.tell || res.rm, true_ = res.rm === tell, k, from = l.step, ev = res.events, cost = T.STEP * l.step;
    function cut(side, n, by) {
      n = Math.min(n, duel[side].hp); if (n <= 0) return;
      duel[side].hp -= n; duel.tally[side === 'p' ? 'lostP' : 'lostR'] += n; res[side === 'p' ? 'dmgP' : 'dmgR'] += n;
      ev.push({ t: 'dmg', side: side, n: n, by: by, move: side === 'p' ? res.rm : res.pm });
      if (duel[side].hp <= 0) { duel.over = side === 'p' ? 'r' : 'p'; ev.push({ t: 'ko', side: side }); }
    }
    if (l.doom) { tell = LOSES_TO[l.doom]; true_ = false; res.pm = believe(tell); }
    k = kind(tell, res.pm);
    if (!true_) res.rm = lieOf(tell);                                   // there is only one lie it could tell with this stance
    res.winner = res.pm === res.rm ? null : LOSES_TO[res.rm] === res.pm ? 'p' : 'r';
    res.clash = !res.winner; if (res.clash) ev.push({ t: 'clash', move: res.pm, tension: 0 });
    if (true_) {
      if (k === 'believe') {
        if (l.sure) { l.sure = false; k = 'empty'; }
        else { l.b++; l.step = Math.min(l.max, l.step + 1); cut('r', T.HIT, 'exchange'); }
      } else if (k === 'doubt') { l.d++; l.step = Math.max(1, l.step - 1); l.sure = true; cut('p', T.DOUBT, 'doubt'); }
      else { l.let++; l.sure = true; cut('p', T.LET, 'exchange'); }
      ev.push({ t: 'out', from: from, to: l.step, kind: k });
    } else {
      l.told = true; l.how = k === 'believe' ? 'believed' : k === 'doubt' ? 'caught' : 'tied'; l.sure = false;
      if (k === 'believe') cut('p', l.doom ? duel.p.hp : cost, 'lie');
      else if (k === 'doubt') { l.d++; l.right = 1; cut('r', Math.min(cost, duel.r.hp - 1), 'lie'); }
      else l.let++;
      ev.push({ t: 'lie', how: l.how, n: k === 'let' ? 0 : cost });
      if (!duel.over) { duel.over = 'p'; res.finish = 'lie'; }          // it has kept its word
    }
    if (duel.over === 'r') l.caughtBy = res.rm;
    duel.p.moves.push(res.pm); duel.r.moves.push(res.rm);
    duel.p.results.push(!res.winner ? 'C' : res.winner === 'p' ? 'W' : 'L'); duel.r.results.push(!res.winner ? 'C' : res.winner === 'r' ? 'W' : 'L');
    duel.tension = 0; res.poiseP = res.poiseR = 0; res.beat = null;
  }
  function count(n) { return typeof n === 'number' && n >= 0 && n === Math.floor(n); }
  function sane(l) {
    return l === undefined || l === null || !!(typeof l === 'object' && count(l.at) && l.at <= T.AT[1] && l.max === T.MAX && count(l.step) && l.step >= 1 && l.step <= l.max && count(l.b) && count(l.d) && count(l.let) && (l.right === 0 || l.right === 1) &&
      typeof l.sure === 'boolean' && typeof l.told === 'boolean' && [null, 'believed', 'caught', 'tied'].indexOf(l.how) >= 0 && l.told === !!l.how && (l.caughtBy === null || MOVES.indexOf(l.caughtBy) >= 0) && (l.doom === undefined || MOVES.indexOf(l.doom) >= 0));
  }

  R.Lie7 = { TUNE: T, jump: null, kill: null, of: of, start: start, fighters: fighters, view: view, seal: seal, after: after, sane: sane, kind: kind, believe: believe, lieOf: lieOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
