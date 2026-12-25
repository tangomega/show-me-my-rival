// Unit tests of the shared rule against the rule sheet (2.0-rules/RULES.md v1). Usage: node v2/tools/test_rule.js
'use strict';
const R = require('./load.js')();
const Rule = R.Rule;
let fails = 0, n = 0;
function eq(a, b, msg) { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { fails++; console.log('FAIL ' + msg + ': got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b)); } }

// 4. DAMAGE: 1,2,3,4,5 then 9 by position in the hand; the hand comes back when empty.
(function () {
  const F = Rule.newFight({ cfg: { hpP: 99, hpR: 99, tearAt: 0 } });
  const mine = ['S', 'S', 'G', 'G', 'F', 'F'], his = ['F', 'F', 'S', 'S', 'G', 'G'], got = [];
  for (let i = 0; i < 6; i++) { eq(Rule.weight(F, 'p', Rule.slotOf(F, 'p', mine[i])), [1, 2, 3, 4, 5, 9][i], 'weight shown at position ' + (i + 1)); got.push(Rule.resolve(F, mine[i], his[i]).dmg); }
  eq(got, [1, 2, 3, 4, 5, 9], 'damage by position');
  eq(F.r.hp, 99 - 24, 'six wins deal 24');
  eq([Rule.live(F, 'p'), Rule.live(F, 'r'), F.p.thrown], [6, 6, 0], 'both hands come back');
  eq(Rule.resolve(F, 'G', 'S').dmg, 1, 'a new hand starts at 1');
})();
// 3. SPENT: a thrown blow is gone, lost or won.
(function () {
  const F = Rule.newFight({});
  Rule.resolve(F, 'S', 'G'); Rule.resolve(F, 'S', 'G');
  eq(Rule.legal(F, 'p'), ['G', 'F'], 'no Strike left'); eq(Rule.legal(F, 'r'), ['S', 'F'], 'no Guard left');
  eq(F.p.hp, 30 - 1 - 2, 'his two Guards hit 1 and 2');
  let threw = false; try { Rule.resolve(F, 'S', 'S'); } catch (e) { threw = true; } eq(threw, true, 'a spent blow cannot be thrown');
})();
// 5. TIES: fewer of that kind left wins; then less health; then even: +2 on the next hit, up to 6.
(function () {
  let F = Rule.newFight({});
  let r = Rule.resolve(F, 'S', 'S'); eq([r.won, r.why, F.pot], [null, 'even', 2], 'even tie adds 2');
  r = Rule.resolve(F, 'G', 'F'); eq([r.won, r.dmg, r.pot, F.pot], ['r', 4, 2, 0], 'next hit carries the bonus (2 + 2) and uses it up');
  r = Rule.resolve(F, 'S', 'S'); eq([r.won, r.why, r.dmg], [null, 'even', 0], 'even count: nobody is hurt (rule sheet 8)');
  F = Rule.newFight({}); Rule.resolve(F, 'S', 'G');           // he has 2 Strikes, I have 1; health 29 v 30
  r = Rule.resolve(F, 'S', 'S'); eq([r.won, r.why], ['p', 'fewer'], 'fewer left of that kind takes the tie');
  eq(Rule.tieWinner(F, 'G'), 'r', 'he has one Guard, I have two');
  F = Rule.newFight({ cfg: { hpP: 99, hpR: 99, tearAt: 0 } });
  Rule.resolve(F, 'S', 'S'); Rule.resolve(F, 'G', 'G'); Rule.resolve(F, 'F', 'F'); Rule.resolve(F, 'S', 'S');
  eq(F.pot, 6, 'the bonus stops at 6');
  r = Rule.resolve(F, 'G', 'F'); eq(r.dmg, 5 + 6, 'fifth blow 5 plus 6');
})();
// Marks: +2 on both blows of a kind, the hand stays two of each.
(function () {
  const F = Rule.newFight({ p: { marks: { S: 1 } } });
  eq([Rule.weight(F, 'p', 0), Rule.weight(F, 'p', 1), Rule.weight(F, 'p', 2)], [2, 2, 1], 'marked Strikes');
  eq(F.p.slots.map(s => s.k).join(''), 'SSGGFF', 'hand unchanged');
})();
// The end: the blow that puts him down is named.
(function () {
  const F = Rule.newFight({ cfg: { hpR: 1 } });
  const r = Rule.resolve(F, 'G', 'S'); eq([r.over.winner, r.over.finisher], ['p', 'G'], 'finisher');
  eq(Rule.resolve(F, 'S', 'F'), null, 'nothing after the end');
})();
// Torn blows (sheet v2): a hit of 9 or more weakens the kind the loser threw by 1, never below 1; nothing leaves the hand.
(function () {
  const F = Rule.newFight({ cfg: { tearAt: 4, hpP: 99, hpR: 99 } });
  Rule.resolve(F, 'S', 'S'); Rule.resolve(F, 'S', 'S'); Rule.resolve(F, 'G', 'G');   // bonus 6
  const r = Rule.resolve(F, 'F', 'G'); eq([r.dmg, r.torn, F.r.tears.G, Rule.live(F, 'r')], [10, { side: 'r', k: 'G' }, 1, 2], 'a heavy hit tears the kind he threw');
  F.cfg.tearAt = 0; Rule.resolve(F, 'G', 'F'); Rule.resolve(F, 'F', 'F');
  eq([Rule.live(F, 'r'), Rule.live(F, 'p')], [6, 6], 'a torn blow stays in the hand');
  eq([Rule.weight(F, 'r', 2), Rule.weight(F, 'r', 0)], [1, 1], 'never below 1');
  Rule.resolve(F, 'S', 'S'); eq([Rule.weight(F, 'r', 2), Rule.weight(F, 'r', 1)], [1, 2], 'torn Guard hits 1 less');
  eq(Rule.mend(F, 'r'), 'G', 'mended'); eq(Rule.weight(F, 'r', 2), 2, 'whole again');
})();
// Kiln: two heavy blows of one kind in a row.
(function () {
  const F = Rule.newFight({ sentence: 'kiln', cfg: { hpP: 99, hpR: 99, tearAt: 0 } });
  Rule.resolve(F, 'S', 'F'); Rule.resolve(F, 'S', 'F'); eq(F.room.hot, { p: null, r: null }, 'kiln: 1 and 2 are light, no iron is hot');
  Rule.resolve(F, 'G', 'S'); eq([F.room.hot.p, F.over], ['G', null], 'kiln: a Guard of 3 is hot');
  Rule.resolve(F, 'G', 'S'); eq([F.over && F.over.winner, F.over && F.over.finisher, F.room.full, F.room.hp > 0], ['p', 'G', 'p', true], 'kiln: the second heavy Guard wins at once');
})();
// Hunt, the steps.
(function () {
  const F = Rule.newFight({ sentence: 'hunt.steps', cfg: { hpP: 30, hpR: 30 } });
  let r = Rule.resolve(F, 'G', 'S'); eq([r.dmg, F.r.hp, F.room.gap], [0, 30, 4], 'a won Guard hurts nobody and buys a step');
  r = Rule.resolve(F, 'S', 'F'); eq([r.dmg, F.r.hp], [2, 28], 'a Strike hurts');
  r = Rule.resolve(F, 'S', 'G'); eq([F.room.gap, F.p.hp], [3, 27], 'his hit brings him closer');
  const B = Rule.newFight({ sentence: 'hunt.steps', room: { gap: 1 } });
  r = Rule.resolve(B, 'F', 'S'); eq([B.room.caught, B.room.gap, B.p.tears.F, B.p.hp], [1, 3, 1, 30 - 1 - 6], 'caught at no steps: a beating and a torn blow');
  const C = Rule.newFight({ sentence: 'hunt.steps', cfg: { hpP: 2 } });
  Rule.resolve(C, 'S', 'G'); Rule.resolve(C, 'S', 'G'); eq(C.p.hp, 1, 'cannot die before the rule was seen');
})();
// The mind always throws a legal blow, plays any state, and peek leaves F alone.
(function () {
  const rng = R.RNG.create(7);
  for (const sentence of [null, 'kiln', 'hunt.steps']) for (let g = 0; g < 30; g++) {
    const F = Rule.newFight({ sentence }); let t = 0;
    while (!F.over && t++ < 200) {
      const before = JSON.stringify(F), c = R.Mind.choose(F, rng, { depth: 2 });
      if (JSON.stringify(F) !== before) { eq(1, 0, 'mind changed the fight'); break; }
      const mine = Rule.legal(F, 'p'); Rule.resolve(F, mine[rng.int(mine.length)], c.slot);
    }
    eq(!!F.over, true, 'fight ends (' + sentence + ')');
  }
})();
// LET GO (rule sheet 13): with two blows or one left, a kind no longer held may be thrown from a fresh hand, for 3 health.
(function () {
  const start = (keep, hp, cfg) => { const F = Rule.newFight({ cfg: Object.assign({ hpP: 30, hpR: 30 }, cfg) }); F.p.slots.forEach((s, i) => { s.spent = keep.indexOf(i) < 0; }); F.p.thrown = 6 - keep.length; if (hp) F.p.hp = hp; return F; };
  const lets = F => R.MOVES.filter(k => Rule.lets(F, 'p', k)).join('');
  eq(lets(start([0, 1, 2])), '', 'three blows left: nobody lets go');
  eq(lets(start([0, 1])), 'GF', 'two Strikes left: Guard or Feint');
  eq(lets(start([0, 2])), 'F', 'a Strike and a Guard left: only the kind he does not hold');
  eq(lets(start([5])), 'SG', 'one Feint left: Strike or Guard');
  eq(lets(start([0, 1], 0, { letAt: 1 })), '', 'letAt 1: only with the last blow');
  eq(lets(start([5], 0, { letGo: false })), '', 'letGo false: never');
  let F = start([0, 1]); eq(Rule.weightOf(F, 'p', 'G'), 1, 'it weighs as a first blow');
  let r = Rule.resolve(F, 'G', 'S'); eq([r.won, r.dmg, F.p.hp, F.r.hp, F.p.thrown, Rule.live(F, 'p')], ['p', 1, 27, 29, 1, 5], 'won: 1 to him, 3 paid, a fresh hand less one');
  F = start([5]); r = Rule.resolve(F, 'S', 'G'); eq([r.won, F.p.hp], ['r', 26], 'lost: 3 paid and the blow taken');
  F = start([5], 2); eq([lets(F), Rule.letPrice(F, 'p')], ['SG', 1], 'at 2 health it is allowed and costs 1');
  Rule.resolve(F, 'S', 'F'); eq(F.p.hp, 1, 'the price never kills');
  F = start([5], 1); eq([lets(F), Rule.letPrice(F, 'p')], ['SG', 0], 'at 1 health it is free');
  // the tie a button shows is the tie that is played, also when somebody lets go
  { const g = R.RNG.create(31); let bad = 0, seen = 0; for (let q = 0; q < 400; q++) { const T = Rule.newFight({}); for (let t = 0; t < 14 && !T.over; t++) { for (const k of R.MOVES) if (Rule.can(T, 'p', k) && Rule.can(T, 'r', k)) { const w = Rule.tieShown(T, k), x = Rule.peek(T, k, k); if (x.let.p || x.let.r) seen++; if (x.won !== w) bad++; } const l = Rule.legal(T, 'p'), m = Rule.legal(T, 'r'); Rule.resolve(T, l[g.int(l.length)], m[g.int(m.length)]); } } eq([bad, seen > 100], [0, true], 'the shown tie is the played tie'); }
  Rule.sentence('t.hold', { letgo: (G, c) => c.k === 'S' ? false : undefined });
  F = start([0, 2]); F.sentence = 't.hold'; eq(lets(F), '', 'a form holds one of the two blows: he may not drop it');
  F = start([2, 4]); F.sentence = 't.hold'; eq(lets(F), 'S', 'without that blow he may');
})();
console.log(fails ? fails + ' of ' + n + ' checks FAILED' : 'rule: all ' + n + ' checks passed');
process.exit(fails ? 1 : 0);
