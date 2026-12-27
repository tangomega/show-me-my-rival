// SHOW ME MY RIVAL - checks for the strings of the Wager (src/game/knot7.js), on plain duels.   node tools/test_knot7.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
for (const f of ['core/rng.js', 'ai/brain.js', 'game/boons.js', 'game/combat.js', 'game/trials.js', 'game/pages.js', 'game/altar.js', 'game/weigh7.js', 'game/lesson7.js', 'game/karma.js', 'game/forge.js', 'game/knot7.js']) require(path.join(src, f));
const R = globalThis.RIVAL, C = R.Combat, H = R.Knot7, T = H.TUNE, J = JSON.stringify, M = ['S', 'G', 'F'];
let checks = 0, fails = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } };
const duel = (o = {}) => { const a = R.Altar.make({ act: o.act || 6, seed: 5 }), d = C.newDuel({ n: 7, phase: 2, p: C.newFighter(28, 24, []), r: C.newFighter(60, 60, []), altar: a }); d.turn = o.turn || T.LATE; a.owed = 0; return d; };
const start = (side, o) => { const d = duel(o), r = side === 'p' ? C.resolve(d, 'S', 'F') : C.resolve(d, 'F', 'S'); if (!H.can(d, r)) throw new Error('no strings: ' + J(r)); H.open(d, r); return d; };
const without = (s, m) => s.replace(m, '');

{ // when
  let d = duel({ turn: 1 }); ok(!H.can(d, C.resolve(d, 'S', 'F')), 'not early without a bet');
  d = duel({ turn: 1 }); let r = C.resolve(d, 'S', 'F'); r.bet = { won: true }; ok(H.can(d, r), 'a settled bet opens it'); r.bet = { won: false }; ok(!H.can(d, r), 'a lost bet does not');
  d = duel(); ok(!H.can(d, C.resolve(d, 'G', 'G')), 'not after a clash');
  for (const act of [1, 2, 5, 7]) { d = duel({ act }); ok(!H.can(d, C.resolve(d, 'S', 'F')), 'only in the Wager, not in ' + act); }
  d = start('p'); H.out(d); ok(!H.can(d, C.resolve(d, 'S', 'F')), 'once a movement');
}
for (const side of ['p', 'r']) { // the blow is taken back, and hangs there
  const d = duel(), hp = [d.p.hp, d.r.hp], r = side === 'p' ? C.resolve(d, 'S', 'F') : C.resolve(d, 'F', 'S'), n = side === 'p' ? r.dmgR : r.dmgP, k = H.open(d, r);
  ok(J([d.p.hp, d.r.hp]) === J(hp) && k.pot === n && k.lead === (side === 'p' ? 1 : -1), 'nobody has lost anything yet');
  ok(k.p.length === 4 && k.r.length === 4 && M.every(m => k.p.indexOf(m) >= 0 && k.r.indexOf(m) >= 0), 'four strings: one of each, and one more');
  const o = H.out(d); ok(o.side === (side === 'p' ? 'r' : 'p') && o.n === n && !!o.gave === (side === 'r'), 'letting go at once: the blow falls where it was meant to');
}
{ // nobody wins by copying: the strings are the same, and it stays with the one who hit first
  const d = start('p'); d.altar.knot.p = d.altar.knot.r = 'FGSS'; let o, n = 0; while (H.of(d)) { o = H.play(d, H.legal(d, 'p')[0], H.legal(d, 'r')[0]); n++; } ok(n <= T.LINKS && o.done && o.fall.side === 'r' && o.fall.n > 0, 'clash upon clash, and it falls on the one who was hit first');
}
{ // even at the end: both fall
  const d = start('p'), hp = [d.p.hp, d.r.hp]; Object.assign(d.altar.knot, { p: 'GS', r: 'SF', lead: 0, n: 2, path: 'rc' }); const o = H.play(d, 'S', 'S'); ok(o.done && o.last.winner === 'r' && o.fall.side === 'p', 'G against F: he wins the last one'); ok(d.p.hp < hp[0], 'and you fall');
  const e = start('p'), h2 = [e.p.hp, e.r.hp]; Object.assign(e.altar.knot, { p: 'GS', r: 'GS', lead: 0, n: 2, path: 'rc' }); const q = H.play(e, 'S', 'S'); { const half = Math.ceil(q.pot / 2); ok(q.done && !q.last.winner && q.fall.side === 'x' && q.fall.n === half && q.fall.both && J([e.p.hp, e.r.hp]) === J(h2.map(x => x - half)), 'even: both fall, with half each'); }
  const f = start('p'); f.r.hp = 2; const fh = f.p.hp; Object.assign(f.altar.knot, { p: 'GS', r: 'GS', lead: 0, n: 2, path: 'rc' }); const z = H.play(f, 'S', 'S'); ok(f.over === 'p' && !z.fall.both && f.p.hp === fh, 'and when it kills him he was down first');
}
{ // the fourth string is a habit
  const d = duel(); d.p.moves.push('G', 'G', 'S'); d.r.moves.push('S', 'F'); H.open(d, C.resolve(d, 'S', 'F')); ok(H.of(d).p === 'FGSS' || H.of(d).p === 'FGGS', 'what you have played most'); ok(H.of(d).r === 'FFGS', 'and he');
}
{ // no move that never loses, wherever there is still a choice of three; and what letting go is worth is never beaten by every string at once
  const d = start('r'), p = H.payoff(d); ok(M.every(m => M.some(r => H.of(d).r.indexOf(r) >= 0 && r !== m && { S: 'G', G: 'F', F: 'S' }[m] === r)), 'every string of yours can be answered'); ok(M.every(a => M.every(b => isFinite(p[a][b]))), 'the table is whole');
}
const rng = R.RNG.create(3);
for (let i = 0; i < 500; i++) { // the screen keeps its word, from anywhere, and a saved one goes on the same
  const d = start(rng.chance(0.5) ? 'p' : 'r'); d.r.hp = 4 + rng.int(24); d.p.hp = 4 + rng.int(20);
  while (H.of(d)) {
    const q = H.odds(d), k = JSON.parse(J(H.of(d))), c = JSON.parse(J(d)), hp = [d.p.hp, d.r.hp], key = H.key(d), pm = rng.chance(0.12) ? 'B' : rng.pick(H.legal(d, 'p')), rm = rng.pick(H.legal(d, 'r'));
    ok(R.Altar.sane(c.altar) && k.p.length === 4 - k.n && k.r.length === 4 - k.n, 'it can be saved ' + J(k)); ok(q.left === T.LINKS - k.n && M.every(m => q.n[m] === k.p.split(m).length - 1), 'the buttons count the strings');
    if (pm === 'B') { const o = H.out(d); ok(!H.of(d) && o.n === q.out && (k.lead > 0 ? o.side === 'r' && (d.over === 'p') === q.kills : k.lead < 0 ? o.side === 'p' && (d.over === 'r') === q.outDead : !o.side && J([d.p.hp, d.r.hp]) === J(hp)), 'let go: ' + J([q, o])); continue; }
    const o = H.play(d, pm, rm); ok(o.pot === q.next && o.lead === (o.winner === 'p' ? 1 : o.winner === 'r' ? -1 : k.lead), 'exchange ' + J(o)); ok(J(H.play(c, pm, rm)) === J(o) && J(c) === J(d), 'the same after a reload');
    if (q.end) ok(o.fall.side === (q.end[pm][rm] > 0 ? 'r' : q.end[pm][rm] < 0 ? 'p' : 'x'), 'the last choice ends as the panel said: ' + J([q, o])); else ok(q.left > 1, 'the last choice says how it ends');
    if (o.done && !o.last) ok(o.fall.side === (o.lead > 0 ? 'r' : o.lead < 0 ? 'p' : 'x') && o.fall.n === (o.lead ? o.pot : Math.ceil(o.pot / 2)) && (() => { const p = without(k.p, pm), r = without(k.r, rm), ends = (a, b, l) => a ? [...a].reduce((v, x) => v.concat(...[...b].map(y => ends(without(a, x), without(b, y), x === y ? l : { S: 'F', G: 'S', F: 'G' }[x] === y ? 1 : -1))), []) : [Math.sign(l)]; return new Set(ends(p, r, o.lead)).size === 1; })(), 'it falls early only when no string left can change it: ' + J([k, o]));
    else if (o.done) { ok(o.last.pm === without(k.p, pm) && o.last.rm === without(k.r, rm), 'the last strings play themselves'); ok(o.fall.side === (o.last.lead > 0 ? 'r' : o.last.lead < 0 ? 'p' : 'x') && o.fall.n === (o.last.lead ? o.pot : Math.ceil(o.pot / 2)), 'and it falls on the one behind'); }
    else ok(H.key(d) !== key && H.of(d).p === without(k.p, pm) && J([d.p.hp, d.r.hp]) === J(hp), 'what you play snaps, and nobody is hurt yet');
  }
}
{ // his seal: only from his own strings, and never seen in what the screen may show
  const brain = R.Brain.create({}); let lies = 0, n = 0;
  for (let i = 0; i < 300; i++) { const d = start(i & 1 ? 'p' : 'r'); while (H.of(d)) { const s = H.seal(d, brain, { ctx: C.ctx(d), exploit: 0.3, rng }); ok(H.of(d).r.indexOf(s.move) >= 0 && H.of(d).r.indexOf(s.tell) >= 0 && s.shown, 'a move he has, and a stance he could mean: ' + J([H.of(d).r, s.move, s.tell])); n++; if (s.move !== s.tell) lies++; H.play(d, rng.pick(H.legal(d, 'p')), s.move); } }
  ok(lies > n * 0.2 && lies < n * 0.7, 'he lies about as often as it says: ' + lies + ' of ' + n);
}
for (const bad of [{ p: 'SS' }, { r: 'XSGF' }, { n: 3 }, { pot: 0 }, { pot: 1.5 }, { lead: 9 }, { by: 'x' }, { first: 'B' }, { path: 'p' }]) { const d = start('p'); Object.assign(d.altar.knot, bad); ok(!R.Altar.sane(d.altar), 'a broken save is refused: ' + J(bad)); }
console.log((fails ? 'FAIL ' : 'ok ') + 'knot7: ' + checks + ' checks, ' + fails + ' failures'); process.exit(fails ? 1 : 0);
