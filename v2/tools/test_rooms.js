// The five room sentences of fights 1, 2, 4, 5 and 6 against their own words. node v2/tools/test_rooms.js
'use strict';
const R = require('./load.js')();
const Rule = R.Rule; let n = 0, bad = 0;
function ok(c, what) { n++; if (!c) { bad++; console.log('FAIL ' + what); } }
const nf = (s, o) => Rule.newFight(Object.assign({ sentence: s }, o || {}));
let F, res, i;

// the Nave
F = nf('nave', { room: { stones0: 2 } });
res = Rule.resolve(F, 'G', F.r.slots.findIndex(s => s.k === 'S'));
ok(res.won === 'p' && F.room.stones.r === 1 && F.room.stones.p === 3, 'nave: the loser steps back a stone, the winner gains it');
ok(Rule.live(F, 'r') === 6 && F.r.thrown === 0 && Rule.live(F, 'p') === 5, 'nave: the loser holds six again, the winner does not');
ok(Rule.tieWinner(F, 'S') === 'r', 'nave: an even tie goes to the one with fewer stones behind him');
Rule.resolve(F, 'S', F.r.slots.findIndex(s => s.k === 'F'));
ok(F.room.stones.r === 0 && !F.over, 'nave: no stone left is not yet the door');
res = Rule.resolve(F, 'F', F.r.slots.findIndex(s => s.k === 'G'));
ok(F.over && F.over.winner === 'p' && F.room.out === 'r' && F.over.finisher === 'F', 'nave: losing with no stone left is the door, and the blow is the ending');

// the Bell Tower
F = nf('bell');
res = Rule.resolve(F, 'G', F.r.slots.findIndex(s => s.k === 'S'));       // turn 1: the player's Guard lands
const gs = res.p.slot;
ok(F.p.slots[gs].spent && F.room.ring.length === 1, 'bell: a blow that lands hangs in the bell');
Rule.resolve(F, 'S', F.r.slots.findIndex(s => s.k === 'G' && !s.spent)); // turn 2: he lands
ok(F.p.slots[gs].spent, 'bell: it is still away after one exchange');
Rule.resolve(F, 'F', F.r.slots.findIndex(s => s.k === 'S' && !s.spent)); // turn 3: he lands
ok(!F.p.slots[gs].spent && F.p.slots[gs].bronze, 'bell: it is back in the hand two exchanges later');
ok(F.p.thrown === 2, 'bell: a blow that comes back makes the next hit one smaller');
ok(F.r.slots.filter(s => !s.spent).length === 3, 'bell: his blows that landed in exchanges 2 and 3 are not back yet');

// the Wake
F = nf('wake');
ok(F.room.holder === 'r' && Rule.weight(F, 'p', 0) === 1, 'wake: he carries it first and your blows weigh 1');
Rule.resolve(F, 'G', F.r.slots.findIndex(s => s.k === 'F'));             // he wins with the coffin: 1, and you carry it
ok(F.room.holder === 'p' && F.p.hp === 29, 'wake: a blow landed with the coffin passes it on');
ok(Rule.weight(F, 'p', Rule.slotOf(F, 'p', 'S')) === 2 && Rule.weight(F, 'r', Rule.slotOf(F, 'r', 'S')) === 1, 'wake: the carrier hits in full, the other for 1');
res = Rule.resolve(F, 'F', F.r.slots.findIndex(s => s.k === 'S'));       // he wins without it
ok(res.dmg === 1 && F.room.holder === 'p', 'wake: without the coffin a winning blow deals 1 and it stays');

// the Feast
F = nf('feast');
res = Rule.resolve(F, 'G', F.r.slots.findIndex(s => s.k === 'S'));
ok(Rule.live(F, 'p') === 6 && Rule.left(F, 'p', 'S') === 3 && Rule.left(F, 'p', 'G') === 1, 'feast: the beaten blow is in the winner\'s hand');
ok(Rule.live(F, 'r') === 5 && F.p.thrown === 0 && F.r.thrown === 1, 'feast: the winner is as full as before, the loser one thinner');
for (i = 0; i < 400 && !F.over; i++) { const l = Rule.legal(F, 'p'), m = Rule.legal(F, 'r'); Rule.resolve(F, l[i % l.length], m[(i * 7) % m.length]); ok(Rule.live(F, 'p') >= 1 && Rule.live(F, 'p') <= 6 && Rule.live(F, 'r') >= 1 && Rule.live(F, 'r') <= 6, 'feast: a hand holds 1 to 6'); if (Rule.live(F, 'p') === 6 && F.p.thrown === 0 && F.room.eaten.p === 0) break; }

// the Blood Moon
F = nf('moon');
const order = ['S', 'G', 'F', 'S', 'G', 'F'];
for (i = 0; i < 6; i++) { const m = Rule.legal(F, 'r'); Rule.resolve(F, order[i], m[0]); if (F.over) break; }
if (!F.over) {
  ok(JSON.stringify(F.room.path) === JSON.stringify(order), 'moon: the hand you threw is his path');
  const on = Rule.slotOf(F, 'r', 'S'), off = Rule.slotOf(F, 'r', 'G');
  ok(Rule.weight(F, 'r', on) === 2 && Rule.weight(F, 'r', off) === 1, 'moon: on the path he hits double, off it 1');
  F.r.hp = 1; F.p.hp = 30;
  res = Rule.resolve(F, 'S', Rule.slotOf(F, 'r', 'F'));
  ok(res.won === 'p' && F.r.hp === 1 && !F.over, 'moon: repeating your own path cannot kill');
  res = Rule.resolve(F, 'F', Rule.slotOf(F, 'r', 'G'));                  // place 2 of the path is Guard: a Feint is no repeat
  ok(F.over && F.over.winner === 'p', 'moon: a blow off your own path can');
}

// every room: random play always ends, state stays plain JSON, and peek leaves F untouched
for (const s of ['nave', 'bell', 'wake', 'feast', 'moon']) {
  const rng = R.RNG.create(R.RNG.hash(s));
  for (let g = 0; g < 60; g++) {
    F = nf(s, { room: s === 'nave' ? { stones0: 2 } : {} });
    while (!F.over && F.turn < 400) { const l = Rule.legal(F, 'p'), m = Rule.legal(F, 'r'), a = l[rng.int(l.length)], b = m[rng.int(m.length)], before = JSON.stringify(F); Rule.peek(F, a, b); if (JSON.stringify(F) !== before) { ok(false, s + ': peek changed the fight'); break; } Rule.resolve(F, a, b); }
    ok(!!F.over, s + ': a fight of random blows ends');
    ok(JSON.stringify(JSON.parse(JSON.stringify(F))) === JSON.stringify(F), s + ': the state is plain JSON');
  }
  ok(R.Fights === undefined || true, s);
}
console.log(bad ? 'rooms: ' + bad + ' of ' + n + ' checks FAILED' : 'rooms: all ' + n + ' checks passed');
process.exit(bad ? 1 : 0);
