// SHOW ME MY RIVAL - checks for press on or break off (src/game/press7.js), on plain duels.   node tools/test_press7.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
for (const f of ['core/rng.js', 'ai/brain.js', 'game/boons.js', 'game/combat.js', 'game/trials.js', 'game/pages.js', 'game/altar.js', 'game/weigh7.js', 'game/lesson7.js', 'game/karma.js', 'game/forge.js', 'game/press7.js']) require(path.join(src, f));
const R = globalThis.RIVAL, C = R.Combat, H = R.Press7, T = H.TUNE;
let checks = 0, fails = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } };
const LOSES = { S: 'G', G: 'F', F: 'S' }, BEATS = { S: 'F', G: 'S', F: 'G' };
// owed: what the rule of the place still asks before he can fall (R.Altar.owes); by default nothing.
const duel = (hp, php, boons, owed) => { const a = R.Altar.make({ act: 2, law: 'one_lie' }); a.rest = 3; a.owed = owed || 0; return C.newDuel({ n: 7, phase: 2, p: C.newFighter(28, php || 28, boons || []), r: C.newFighter(hp || 14, hp || 14, []), altar: a }); };
const start = (hp, php, boons) => { const d = duel(hp, php, boons), r = C.resolve(d, 'S', 'F'); if (!H.can(d, r)) throw new Error('no press'); H.open(d, r); return d; };

{ // when
  const d = duel(), r = C.resolve(d, 'S', 'F'); ok(r.dmgR === 4 && H.can(d, r), 'a clean win in the Storm opens it');
  H.open(d, r); ok(d.r.hp === 14 && H.of(d).held === 4 && d.tally.lostR === 0, 'the blow is held, not dealt'); ok(!H.can(d, r), 'one at a time');
  H.out(d); ok(d.r.hp === 10 && !H.of(d) && d.tally.lostR === 4, 'break off: what was held falls'); ok(!H.can(d, C.resolve(d, 'S', 'F')), 'once in a movement');
}
{ const d = duel(); d.altar.owed = 2; ok(!H.can(d, C.resolve(d, 'S', 'F')), 'not before a string has been fought to its end'); }
{ const d = duel(); ok(!H.can(d, C.resolve(d, 'S', 'S')), 'not after a clash'); ok(!H.can(d, C.resolve(d, 'S', 'G')), 'not after a loss'); }
{ const d = duel(4); const r = C.resolve(d, 'S', 'F'); ok(d.over === 'p' && !H.can(d, r), 'never on a blow that ends him'); }
{ const d = duel(); d.altar.act = 5; d.altar.toll = 3; ok(!H.can(d, C.resolve(d, 'S', 'F')), 'only in the Storm'); }
{ // all the way
  const d = start(), won = [];
  for (let i = 0; i < 3; i++) { const o = H.play(d, 'G', 'S'); won.push(o.held); ok(o.winner === 'p' && o.done === (i === 2), 'link ' + i); }
  ok(won.join() === '8,13,19' && d.over === 'p' && !H.of(d), 'three links end a whole Storm (' + won + ')');
}
{ // clash
  const d = start(), k = H.key(d), b = JSON.stringify([d.p.hp, d.r.hp, H.of(d).held - T.SLIP]), o = H.play(d, 'F', 'F');
  ok(o.clash && !o.done && JSON.stringify([d.p.hp, d.r.hp, H.of(d).held]) === b && H.key(d) !== k, 'a clash costs a little of the hold, and he answers again');
  let n = 0; while (H.of(d) && n++ < 50) H.play(d, 'S', 'S');
  ok(n < 10 && !H.of(d) && d.r.hp === 14 && d.p.hp === 28 && !d.over, 'two who only copy each other let go in the end');
}
{ // turned round
  const d = start(); H.play(d, 'S', 'F'); const o = H.play(d, 'S', 'G');
  ok(o.winner === 'r' && o.done && d.r.hp === 14 - 4 && d.p.hp === 28 - T.HIT[1] && !H.of(d) && o.hit === T.HIT[1], 'he turns it: half falls, and you take the blow');
}
{ const d = start(14, 3), o = H.odds(d); ok(o.dead, 'the button knows it could kill'); H.play(d, 'S', 'G'); ok(d.over === 'r' && d.p.hp === 0, 'and it does'); }
{ const d = start(5, 3); H.play(d, 'S', 'F'); H.play(d, 'S', 'F'); H.play(d, 'S', 'G'); ok(d.over === 'p' && d.p.hp === 3, 'the half that falls ends him before he can answer'); }
{ // before the rule of the place has happened nothing ends him, and the button must not say it does
  const d = duel(5, 28, [], 3), r = C.resolve(d, 'S', 'F'); H.open(d, r); H.play(d, 'S', 'F'); const o = H.odds(d);
  ok(!o.ends && o.carry === 0, 'held back: the button promises no end'); const x = H.out(d); ok(!d.over && !x.over && x.carry === 0 && d.r.hp === 1, 'and he stands with 1');
}
{ // the rest falls on what comes next
  const d = start(6); H.play(d, 'S', 'F'); H.play(d, 'S', 'F'); const o = H.out(d);
  ok(o.over === 'p' && o.carry === 5 && H.carried(d.altar, 9) === 4 && H.carried(d.altar, 3) === 1 && H.carried({}, 9) === 0, 'carry');
}
{ // the last dare is for the next form: all that is left over goes there, and the button says how much
  const d = start(12); H.play(d, 'S', 'F'); H.play(d, 'S', 'F'); H.of(d).held = 15; const q = H.odds(d), o = H.play(d, 'S', 'F');
  ok(q.ends && q.carry === 3 && q.carryWin === T.CARRY_MAX && o.over === 'p' && o.fall.carry === q.carryWin && H.carried(d.altar, 11) === q.carryWin, 'the last link carries what its button said');
}
{ const d = start(); d.altar.poise.p = 5; const o = H.out(d); ok(o.shed === T.SHED && d.altar.poise.p === 5 - T.SHED, 'breaking off sheds strain'); }
{ // saves
  const d = start(); H.play(d, 'S', 'F'); const c = JSON.parse(JSON.stringify(d));
  ok(R.Altar.sane(c.altar) && H.play(c, 'S', 'F').held === 13, 'goes on after a reload');
  for (const bad of [{}, { n: 3, tries: 1, held: 2, path: 'SSSS' }, { n: 0, tries: 0, held: 3, path: 'X' }, { n: 1, tries: 0, held: 3, path: 'S' }]) { c.altar.press = bad; ok(!R.Altar.sane(c.altar), 'a broken one is refused ' + JSON.stringify(bad)); }
}
{ // his answers are sealed, legal and mixed
  const d = start(), brain = R.Brain.create(null), rng = R.RNG.create(7), n = { S: 0, G: 0, F: 0 }; let lies = 0;
  for (let i = 0; i < 600; i++) { const s = H.seal(d, brain, { ctx: C.ctx(d), exploit: 0.9, honestyBase: 0.45, rng }); n[s.move]++; if (!s.honest) lies++; ok(!!s.tell && !!s.pred, 'shows a stance'); }
  ok(Math.min(n.S, n.G, n.F) > 60, 'no answer is ruled out ' + JSON.stringify(n)); ok(lies > 100 && lies < 500, 'it lies, not always: ' + lies);
}
console.log(checks + ' checks, ' + fails + ' failed'); process.exit(fails ? 1 : 0);
