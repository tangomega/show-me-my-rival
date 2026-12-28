// SHOW ME MY RIVAL - checks for the same second again (src/game/echo7.js), on plain duels.   node tools/test_echo7.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
for (const f of ['core/rng.js', 'ai/brain.js', 'game/boons.js', 'game/combat.js', 'game/trials.js', 'game/pages.js', 'game/altar.js', 'game/weigh7.js', 'game/lesson7.js', 'game/karma.js', 'game/forge.js', 'game/echo7.js']) require(path.join(src, f));
const R = globalThis.RIVAL, C = R.Combat, H = R.Echo7, T = H.TUNE, J = JSON.stringify, M = ['S', 'G', 'F'], BEATS = { S: 'F', G: 'S', F: 'G' };
let checks = 0, fails = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } };
const duel = (o = {}) => { const a = R.Altar.make({ act: o.act || 7, seed: 5 }), d = C.newDuel({ n: 7, phase: 2, p: C.newFighter(28, 24, []), r: C.newFighter(60, 60, []), altar: a }); d.turn = o.turn || T.LATE; a.owed = 0; return d; };
const start = (side, o) => { const d = duel(o), r = side === 'p' ? C.resolve(d, 'S', 'F') : C.resolve(d, 'F', 'S'); if (!H.can(d, r)) throw new Error('it does not open: ' + J(r)); H.open(d, r); return d; };

for (const act of [1, 2, 3, 5, 6]) { const d = duel({ act }); ok(!H.can(d, C.resolve(d, 'S', 'F')), 'only in the Late Mirror, not in ' + act); }
{ let d = duel(); ok(!H.can(d, C.resolve(d, 'G', 'G')), 'not after a clash'); d = start('p'); H.out(d); ok(!H.can(d, C.resolve(d, 'S', 'F')), 'once a movement'); }
for (const side of ['p', 'r']) {
  const d = duel(), hp = [d.p.hp, d.r.hp], r = side === 'p' ? C.resolve(d, 'S', 'F') : C.resolve(d, 'F', 'S'), n = side === 'p' ? r.dmgR : r.dmgP, late = side === 'p' ? r.dmgP : r.dmgR, k = H.open(d, r);
  ok((side === 'p' ? d.r.hp === hp[1] && k.val === n : d.p.hp === hp[0] && k.val === -n) && k.list === r.pm, 'the blow is on its way and has hit nobody: ' + J([k, late]));
  const o = H.out(d); ok(o.side === (side === 'p' ? 'r' : 'p') && o.n === n && !H.of(d), 'let it come: it hits whom it was meant for');
}
{ // what stands there
  const q = H.meet('SGF', 'S'); ok(q.add === T.ECHO && q.list === 'SG' && q.broke === 'F', 'against his Strike: the Guard hits, the Strike stands, the Feint breaks'); ok(J(H.meet('', 'S')) === J({ add: 0, list: '', broke: '', hits: 0 }), 'nobody there');
  const d = start('p'), v = H.of(d).val; let o = H.play(d, 'S', 'F'); ok(o.val === v + T.WIN[0] + T.ECHO && o.list === 'SS', 'your new Strike and the old one, both'); o = H.play(d, 'F', 'S'); ok(o.val === v + T.WIN[0] + T.ECHO - T.LOSE[1] && o.list === 'SS' && !o.broke, 'a move that is beaten does not stay'); o = H.play(d, 'G', 'G'); ok(o.done && o.broke === 'SS' && o.fall, 'the third time it arrives');
}
{ const d = start('p'); d.r.hp = H.of(d).val + T.WIN[0]; const o = H.play(d, 'S', 'F'); ok(o.done && d.over === 'p', 'as much as he has left: it arrives at once'); }
{ // letting it come and going on are close to each other for two who play it perfectly: that is what makes it a question
  let far = 0; for (const list of ['S', 'SG', 'SF', 'GG', '']) for (const val of [-6, -2, 1, 5]) for (const n of [0, 1, 2]) { const d = start('p'); Object.assign(d.altar.echo, { list: list.slice(0, n + 1), val, n, path: 'ccc'.slice(0, n) }); const e = R.Brain.equilibrium(H.payoff(d), M, M).value; if (Math.abs(e + val) > 2.5) far++; ok(isFinite(e), 'the table is whole'); } ok(far === 0, 'going on is neither a gift nor a trap: ' + far);
}
{ // no move that never loses
  for (const list of ['S', 'SG', 'SGF', 'FF']) { const d = start('p'); Object.assign(d.altar.echo, { list, val: 3, n: 2, path: 'cc' }); const p = H.payoff(d); ok(M.every(b => M.some(a => p[a][b] > -3)), 'every move can lose with ' + list); }
}
const rng = R.RNG.create(3);
for (let i = 0; i < 500; i++) { // the screen keeps its word, from anywhere, and a saved one goes on the same
  const d = start(rng.chance(0.5) ? 'p' : 'r'); d.r.hp = 5 + rng.int(20); d.p.hp = 3 + rng.int(20);
  while (H.of(d)) {
    const q = H.odds(d), k = JSON.parse(J(H.of(d))), c = JSON.parse(J(d)), hp = [d.p.hp, d.r.hp], key = H.key(d), pm = rng.chance(0.12) ? 'B' : rng.pick(M), rm = rng.pick(M);
    ok(R.Altar.sane(c.altar), 'it can be saved ' + J(k));
    if (pm === 'B') { const o = H.out(d); ok(o.n === q.out && o.side === (k.val > 0 ? 'r' : k.val < 0 ? 'p' : null) && (d.over === 'r') === q.outDead, 'let it come: ' + J([q, o])); continue; }
    const o = H.play(d, pm, rm), b = q.by[rm]; ok(o.val === k.val + b.add + (BEATS[pm] === rm ? q.win : BEATS[rm] === pm ? -q.lose : Math.sign(k.val) * T.TIE) && o.broke === b.broke, 'the columns are true ' + J([q, o])); ok(J(H.play(c, pm, rm)) === J(o) && J(c) === J(d), 'the same after a reload');
    if (o.done) ok(o.fall.side === (o.val > 0 ? 'r' : o.val < 0 ? 'p' : null) && o.fall.n === Math.abs(o.val), 'it arrives where it stands'); else ok(H.key(d) !== key && J([d.p.hp, d.r.hp]) === J(hp) && o.list.length <= o.n + 2, 'nobody is hurt before that');
  }
}
for (const bad of [{ list: 'X' }, { list: 'SSS' }, { n: 3 }, { val: 1.5 }, { val: 99 }, { by: 'x' }, { first: 'B' }, { path: 'p' }]) { const d = start('p'); Object.assign(d.altar.echo, bad); ok(!R.Altar.sane(d.altar), 'a broken save is refused: ' + J(bad)); }
console.log((fails ? 'FAIL ' : 'ok ') + 'echo7: ' + checks + ' checks, ' + fails + ' failures'); process.exit(fails ? 1 : 0);
