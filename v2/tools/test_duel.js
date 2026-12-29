// The duel's sentence against its own text: node v2/tools/test_duel.js [fights=200]
'use strict';
const R = require('./load.js')();
const Rule = R.Rule, D = R.Duel;
let bad = 0, checks = 0;
function ok(c, msg) { checks++; if (!c) { bad++; if (bad < 20) console.log('FAIL ' + msg); } }
const N = +(process.argv[2] || 200);

// 1. a plain hit goes over, 2 heavier, and comes home when thrown
(function () {
  const F = Rule.newFight({ sentence: 'duel' });
  let res = Rule.resolve(F, 'S', 'F');                     // your Strike lands
  ok(res.won === 'p' && res.dmg === 1, 'first blow hits 1');
  ok(F.p.slots.length === 5 && F.r.slots.length === 7, 'the blow left your hand: 5 and 7');
  const h = D.held(F, 'r'); ok(h && h.k === 'S' && h.from === 'p' && !h.spent, 'he holds your Strike, live');
  ok(Rule.weight(F, 'r', Rule.slotOf(F, 'r', 'S')) === 2 + 2, 'it weighs his next own blow (2) plus 2');
  ok(Rule.slotOf(F, 'r', 'S') === 6, 'he throws the held one before his own Strikes');
  res = Rule.resolve(F, 'G', 'S');                         // he throws it into your Guard
  ok(res.won === 'p' && res.r.held, 'the held blow was thrown and lost');
  ok(F.r.slots.length === 7 && F.p.slots.length === 5 && D.held(F, 'r').k === 'G', 'it went home, and your Guard went over');
  ok(F.r.thrown === 1, 'a held blow does not count as one of his own thrown');
  ok(F.p.slots.filter(s => s.spent).length === 1 && F.p.slots.filter(s => s.k === 'S').length === 2, 'your Strike is home, spent until the next hand');
})();
// 2. the fall: the felling blow stops at half, the one standing pays, a cut ends the paying
(function () {
  const F = Rule.newFight({ sentence: 'duel', r: { hp: 16, max: 30 } });
  const res = Rule.resolve(F, 'S', 'F');
  ok(F.r.hp === 15 && F.room.down === 'r', 'he is down at half');
  const H = Rule.newFight({ sentence: 'duel', r: { hp: 16, max: 30 }, p: { hp: 30, max: 30 } }); H.pot = 6; Rule.resolve(H, 'S', 'F'); ok(H.r.hp === 9, 'the blow that fells hits in full');
  const K = Rule.newFight({ sentence: 'duel', r: { hp: 16, max: 30 } }); K.pot = 6; K.p.thrown = 5; K.r.thrown = 5; for (let q = 0; q < 2; q++) { K.p.slots[q + 2].spent = K.p.slots[q + 4].spent = true; } Rule.resolve(K, 'S', K.r.slots.findIndex(b => b.k === 'F')); ok(K.r.hp >= 1 && !K.over, 'and never kills');
  ok(res.ev.some(e => e.t === 'room' && e.what === 'fall' && e.side === 'r'), 'the fall is an event');
  const G = Rule.clone(F), t = D.thumb(F, true, []);
  ok(t.paid === 2 && F.p.hp === 28 && F.r.hp === 17, 'holding pays 2 of yours into him');
  const c = D.thumb(G, false, []);
  ok(c.cut === 4 && G.r.hp === 11 && G.p.hp === 30 && G.room.cuts.p === 1, 'the cut takes 4 and costs no health');
  ok(G.room.owed.r === 4 && Rule.weight(G, 'r', G.r.slots.findIndex(b => !b.spent && !b.from)) === Rule.weight(F, 'r', F.r.slots.findIndex(b => !b.spent && !b.from)) + 4, 'the cut is owed: his blows hit 4 harder until one lands');
  G.p.hp = 16; Rule.resolve(G, 'F', G.r.slots.findIndex(s => s.k === 'S' && !s.spent));
  ok(G.room.down === 'p', 'you are down'); const hp = G.p.hp; D.thumb(G, true, []);
  ok(G.p.hp === hp, 'after your cut he does not pay for you');
  ok(G.room.owed.r === 0, 'and the cut was repaid by the blow that landed');
  const T = Rule.newFight({ sentence: 'duel', cfg: { hpR: 22 } }); ok(Rule.tieWinner(T, 'S') === null, 'full bars of different length are even');
})();
// 3. whole fights by bots on every step: the twelve blows are never lost, hands stay legal
const rng = R.RNG.create(77);
for (let step = 0; step < D.STEPS.length; step++) for (let g = 0; g < N / D.STEPS.length; g++) {
  const F = Rule.newFight({ sentence: 'duel', room: D.STEPS[step].room, cfg: { hpR: 14 + 2 * step } });
  while (!F.over && F.turn < 300) {
    const lp = Rule.legal(F, 'p'), c = R.Mind.choose(F, rng, { depth: 1 });
    const res = Rule.resolve(F, lp[rng.int(lp.length)], c.slot);
    if (F.room.down && rng.next() < 0.3) D.thumb(F, false, res.ev);
    const all = F.p.slots.concat(F.r.slots), n = { S: 0, G: 0, F: 0 }; all.forEach(s => n[s.k]++);
    ok(all.length === 12 && n.S === 4 && n.G === 4 && n.F === 4, 'twelve blows, four of each');
    ok(F.p.slots.filter(s => s.from).length <= 1 && F.r.slots.filter(s => s.from).length <= 1, 'one held blow at most');
    ok(F.p.slots.length >= 5 && F.p.slots.length <= 7 && F.p.slots.length + F.r.slots.length === 12, 'hands of 5 to 7');
    ok(F.over || (D.ownLive(F, 'p') > 0 && D.ownLive(F, 'r') > 0), 'nobody stands without an own blow');
    ok(F.over || Rule.legal(F, 'p').length > 0, 'a button is always open');
    ok(res.dmg <= 9 + 2 + 6 + 3 + 4, 'no blow above the last one plus the held 2 and the tie bonus');
    ok(F.p.hp >= 0 && F.r.hp >= 0, 'health never under 0');
    for (const s of ['p', 'r']) for (let i = 0; i < F[s].slots.length; i++) if (!F[s].slots[i].spent) ok(Rule.weight(F, s, i) >= 1, 'weights are facts');
  }
  ok(F.over, 'a fight ends');
  ok(F.room.fell.p || F.room.fell.r || F.room.paid.p + F.room.paid.r > 0, 'someone fell at half');
}
console.log(bad ? bad + ' of ' + checks + ' checks FAILED' : 'all ' + checks + ' checks passed');
process.exit(bad ? 1 : 0);
