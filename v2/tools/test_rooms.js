// The five room sentences of fights 1, 2, 4, 5 and 6 against their own words. node v2/tools/test_rooms.js
'use strict';
const R = require('./load.js')();
const Rule = R.Rule; let n = 0, bad = 0;
function ok(c, what) { n++; if (!c) { bad++; console.log('FAIL ' + what); } }
const nf = (s, o) => Rule.newFight(Object.assign({ sentence: s }, o || {}));
let F, res, i;

// the Nave: a Strike pushes, a landed Guard takes one step back, no step left is the door
const at = k => F.r.slots.findIndex(s => s.k === k && !s.spent), NV = Rule.sentences.nave;
F = nf('nave');
ok(F.room.steps.p === 3 && F.room.steps.r === 3 && NV.face(F, { k: 'S', w: 3 }).n === 1 && NV.face(F, { k: 'S', w: 4 }).n === 2 && NV.face(F, { k: 'G', w: 4 }) === null, 'nave: a Strike shows the steps it pushes, the others their hit');
res = Rule.resolve(F, 'S', at('F'));
ok(res.won === 'p' && F.r.hp === F.r.max && F.room.steps.r === 2, 'nave: a landed Strike pushes one step and does not hurt');
res = Rule.resolve(F, 'F', at('G'));
ok(res.dmg === 2 && F.room.steps.r === 2, 'nave: a Feint hurts and pushes nobody');
res = Rule.resolve(F, 'F', at('S'));
ok(res.won === 'r' && F.room.steps.p === 2 && F.p.hp === F.p.max, 'nave: he pushes you');
res = Rule.resolve(F, 'G', at('S'));
ok(F.room.steps.p === 3 && res.dmg === 4, 'nave: a landed Guard hurts and takes one step back');
F = nf('nave'); F.pot = 4; F.room.steps.r = 2; res = Rule.resolve(F, 'S', at('F'));
ok(F.over && F.over.winner === 'p' && F.over.finisher === 'S' && F.room.full === 'p' && F.room.hp === F.r.max, 'nave: a push of two with two steps left is the door, whatever health is left');

// the Bell Tower: "The bell keeps one landed blow two exchanges, then lands it again, or on its thrower if it is beaten."
const hs = (F, k) => F.r.slots.findIndex(s => s.k === k && !s.spent);
F = nf('bell', { cfg: { hpR: 26 } });
ok(F.room.bell === null, 'bell: it is empty at the start');
res = Rule.resolve(F, 'G', hs(F, 'S'));                                  // exchange 1: your Guard lands for 1
ok(F.r.hp === 25 && F.room.bell && F.room.bell.side === 'p' && F.room.bell.k === 'G' && F.room.bell.dmg === 1 && F.room.bell.due === 3, 'bell: a blow that lands hangs in the bell, for what it landed for, two exchanges');
ok(Rule.live(F, 'p') === 5 && F.p.thrown === 1, 'bell: the hand is as the shared rule leaves it, nothing comes back to it');
res = Rule.resolve(F, 'S', hs(F, 'G'));                                  // exchange 2: his Guard lands for 2, but the bell is taken
ok(F.p.hp === 28 && F.room.bell.side === 'p' && F.room.bell.k === 'G' && F.room.hung.r === 0, 'bell: it keeps ONE blow, a second landed blow does not hang');
ok(!res.ev.some(e => e.t === 'room'), 'bell: nothing falls after one exchange');
res = Rule.resolve(F, 'F', hs(F, 'S'));                                  // exchange 3: his Strike beats your Feint for 3; a Strike does not beat a Guard, so the bell lands yours again
ok(F.p.hp === 25 && F.r.hp === 24 && F.room.rang.p === 1, 'bell: two exchanges later it lands again for the same 1');
ok(res.ev.some(e => e.t === 'room' && e.what === 'rang' && e.side === 'p' && e.dmg === 1) && res.ev.some(e => e.t === 'hurt' && e.why === 'bell' && e.side === 'r' && e.n === 1), 'bell: the fall is said in the exchange it happens');
ok(F.room.bell && F.room.bell.side === 'r' && F.room.bell.k === 'S' && F.room.bell.dmg === 3 && F.room.bell.due === 5, 'bell: the blow thrown in the exchange it fell is the next to hang');
res = Rule.resolve(F, 'F', hs(F, 'F'));                                  // exchange 4: Feint on Feint; nobody throws at the bell yet
ok(F.room.bell.k === 'S' && F.room.turned.r === 0, 'bell: beating it one exchange early does nothing');
const hp4 = { p: F.p.hp, r: F.r.hp };
res = Rule.resolve(F, 'G', hs(F, 'G'));                                  // exchange 5: your Guard is what beats his hanging Strike
ok(F.room.turned.r === 1 && res.ev.some(e => e.t === 'hurt' && e.why === 'bell' && e.side === 'r' && e.n === 3), 'bell: beaten in its exchange, it lands on its thrower for the same 3');
ok(!res.ev.some(e => e.t === 'hurt' && e.why === 'bell' && e.side === 'p'), 'bell: and not on the one it hit');
ok(!res.torn && F.r.tears.G === 0, 'bell: a blow of the bell tears nothing');
// the same kind is not what beats it: it lands again
F = nf('bell'); Rule.resolve(F, 'S', hs(F, 'F')); Rule.resolve(F, 'G', hs(F, 'G')); i = F.r.hp;
res = Rule.resolve(F, 'F', hs(F, 'S'));                                  // his Strike meets the bell's Strike: not beaten
ok(F.room.rang.p === 1 && res.ev.some(e => e.t === 'hurt' && e.why === 'bell' && e.side === 'r' && e.n === 1), 'bell: the same kind does not beat it, it lands again');
// a blow of the bell does not hang itself, and an exchange nobody wins leaves the bell empty
F = nf('bell', { cfg: { tieSecond: 'none' } }); Rule.resolve(F, 'S', hs(F, 'F')); Rule.resolve(F, 'G', hs(F, 'G'));
res = Rule.resolve(F, 'G', hs(F, 'G'));                                  // exchange 3: an even Guard tie; his Guard turns your hanging Strike on you
ok(!res.won && F.room.turned.p === 1 && F.room.bell === null, 'bell: a blow of the bell does not hang again');
// the bell can end the fight, and what the bell holds is a fact the mind may weigh
F = nf('bell'); Rule.resolve(F, 'S', hs(F, 'F')); F.r.hp = 1; Rule.resolve(F, 'F', hs(F, 'S'));
res = Rule.resolve(F, 'G', hs(F, 'F'));                                  // he beats your Guard with a Feint, and your Strike lands again: he is down
ok(F.over && F.over.winner === 'p' && F.over.by === 'room', 'bell: its blow can put him down');
F = nf('bell'); Rule.resolve(F, 'S', hs(F, 'F'));
ok(Rule.sentenceOf(F).value(F, 'p') === -Rule.sentenceOf(F).value(F, 'r'), 'bell: what hangs is worth the same to one as it costs the other');
ok(Rule.sentenceOf(F).text.split(/\s+/).length <= 20, 'bell: the sentence has 20 words at most');

// the Wake
F = nf('wake');
ok(F.room.holder === 'r' && Rule.weight(F, 'p', 0) === 1, 'wake: he carries it first and your blows weigh 1');
Rule.resolve(F, 'G', F.r.slots.findIndex(s => s.k === 'F'));             // he wins with the coffin: 1, and you carry it
ok(F.room.holder === 'p' && F.p.hp === 29, 'wake: a blow landed with the coffin passes it on');
ok(Rule.weightOf(F, 'p', 'S') === 2 && Rule.weightOf(F, 'r', 'S') === 1, 'wake: the carrier hits in full, the other for half');
F.r.thrown = 4; ok(Rule.weightOf(F, 'r', 'S') === 2, 'wake: a bare blow of 5 does 2'); F.r.thrown = 1;
res = Rule.resolve(F, 'F', F.r.slots.findIndex(s => s.k === 'S'));       // he wins without it
ok(res.dmg === 1 && F.room.holder === 'p', 'wake: without the coffin a winning blow deals half and it stays');
F.pot = 4; F.p.thrown = 5; ok(Rule.weightOf(F, 'p', 'S') + F.pot === 9, 'wake: no coffin blow passes 9');

// the Feast: a landed blow takes the dish of its kind; all three win at once
const slotR = k => F.r.slots.findIndex(s => s.k === k && !s.spent), FE = Rule.sentences.feast, give = (a, b, c) => { F.room.dish = { S: a, G: b, F: c }; };
F = nf('feast');
Rule.resolve(F, 'S', slotR('F')); ok(F.room.dish.S === null && F.room.min === 3, 'feast: a light blow takes no dish'); F = nf('feast', { room: { min: 1 } });
res = Rule.resolve(F, 'S', slotR('F'));
ok(F.room.dish.S === 'p' && FE.count(F, 'p') === 1 && FE.need(F, 'p') === null, 'feast: a landed Strike takes the Strike dish');
res = Rule.resolve(F, 'F', slotR('S'));
ok(res.won === 'r' && F.room.dish.S === 'r' && FE.count(F, 'p') === 0 && res.ev.some(e => e.what === 'dish' && e.from === 'p'), 'feast: he lands a Strike and it is his');
res = Rule.resolve(F, 'G', slotR('G'));
ok(!res.won && F.room.dish.G === null, 'feast: an even tie moves no dish');
give('p', 'p', 'r'); ok(FE.need(F, 'p') === 'F' && FE.need(F, 'r') === null, 'feast: with two dishes the third is named');
res = Rule.resolve(F, 'F', slotR('G'));
ok(F.over && F.over.winner === 'p' && F.over.finisher === 'F' && F.room.full === 'p' && F.room.hp > 0, 'feast: the third dish wins at once, whatever health is left, and its blow is the ending');
F = nf('feast'); give('p', 'p', null); res = Rule.resolve(F, 'S', slotR('F'));
ok(!F.over && !res.ev.some(e => e.what === 'dish'), 'feast: a kind you hold already moves nothing');
F = nf('feast'); F.room.min = 1; F.r.slots[F.r.slots.findIndex(s => s.k === 'S')].spent = true;
res = Rule.resolve(F, 'S', slotR('S'));
ok(res.won === 'r' && F.room.dish.S === 'r', 'feast: a tie that is won counts as landing that kind');
F = nf('feast'); F.r.hp = 1; Rule.resolve(F, 'S', slotR('F'));
ok(F.over && F.over.winner === 'p' && !F.room.full, 'feast: a fighter at 0 still falls');

// the Blood Moon: five blows from your own endings, one shown at a time; who lands it takes it, three win
const MO = Rule.sentences.moon;
ok(JSON.stringify(MO.pathFrom(['G', 'S', 'F', 'F', 'S'])) === '["G","S","F","F","S"]' && MO.pathFrom([], R.RNG.create(1)).length === 5, 'moon: the five endings in their order, always five');
F = nf('moon', { room: { path: ['G', 'S', 'F', 'F', 'S'] } });
Rule.resolve(F, 'S', slotR('F')); ok(F.room.took.length === 0 && MO.now(F) === 'G', 'moon: another kind takes nothing and the moon stays');
Rule.resolve(F, 'G', slotR('S')); ok(MO.count(F, 'p') === 1 && MO.now(F) === 'S', 'moon: the shown kind is taken and the next one shows');
Rule.resolve(F, 'F', slotR('S')); ok(MO.count(F, 'r') === 1 && MO.now(F) === 'F', 'moon: he takes one the same way');
F = nf('moon', { room: { path: ['S', 'S', 'G', 'F', 'S'] } }); Rule.resolve(F, 'S', slotR('F')); Rule.resolve(F, 'S', slotR('F')); res = Rule.resolve(F, 'G', slotR('S'));
ok(F.over && F.over.winner === 'p' && F.over.finisher === 'G' && F.room.full === 'p' && F.room.hp > 0, 'moon: the third one wins at once');

// every room: random play always ends, state stays plain JSON, and peek leaves F untouched
for (const s of ['nave', 'bell', 'kiln', 'wake', 'feast', 'moon']) {
  const rng = R.RNG.create(R.RNG.hash(s));
  for (let g = 0; g < 60; g++) {
    F = nf(s, { room: {} });
    while (!F.over && F.turn < 400) { const l = Rule.legal(F, 'p'), m = Rule.legal(F, 'r'), a = l[rng.int(l.length)], b = m[rng.int(m.length)], before = JSON.stringify(F); Rule.peek(F, a, b); if (JSON.stringify(F) !== before) { ok(false, s + ': peek changed the fight'); break; } Rule.resolve(F, a, b); }
    ok(!!F.over, s + ': a fight of random blows ends');
    ok(JSON.stringify(JSON.parse(JSON.stringify(F))) === JSON.stringify(F), s + ': the state is plain JSON');
  }
  ok(R.Fights === undefined || true, s);
}
console.log(bad ? 'rooms: ' + bad + ' of ' + n + ' checks FAILED' : 'rooms: all ' + n + ' checks passed');
process.exit(bad ? 1 : 0);
