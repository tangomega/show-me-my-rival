// SHOW ME MY RIVAL - checks for what you took (src/game/things7.js), on plain duels.   node tools/test_things7.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
for (const f of ['core/rng.js', 'ai/brain.js', 'game/boons.js', 'game/combat.js', 'game/trials.js', 'game/altar.js', 'game/karma.js', 'game/forge.js', 'game/things7.js']) require(path.join(src, f));
const R = globalThis.RIVAL, C = R.Combat, H = R.Things7, T = R.Trials;
let checks = 0, fails = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } };
const duel = (p, r) => { const d = C.newDuel({ n: 3, p: C.newFighter(28, 28, []), r: C.newFighter(28, 28, []) }); H.begin(d, { p: p || [], r: r || [] }); return d; };
const J = JSON.stringify, bare = d => { const c = C.clone(d); delete c.things; return J(c); };

ok(H.LIST.length === 9 && T.IDS.every(id => H.byRoom[id]), 'every room holds one thing');
const held = H.deal({ scars: T.IDS.map((id, i) => ({ room: id, way: T.byId[id].ways[i % 2] })) });
ok(held.p.length === 5 && held.r.length === 4 && held.p[0] === H.byRoom[T.IDS[0]].id, 'won its own way: yours; by force: his');
ok(H.deal({}).p.length === 0, 'no fights, no things');

const hit = (own, id) => { const d = duel(own === 'p' ? [id] : [], own === 'r' ? [id] : []); H.spend(d, own, id); return d; };
const base = H.resolve(duel(), 'S', 'F').dmgR;
ok(H.resolve(hit('p', 'coal'), 'S', 'F').dmgR === base + H.byId.coal.n, 'coal: the next hit deals more');
{ const d = hit('p', 'coal'); H.resolve(d, 'S', 'S'); ok(d.p.status.focus === 3, 'coal: a clash does not cool it'); }
{ const d = hit('p', 'ghost'), r = H.resolve(d, 'F', 'S'); ok(r.dmgP === 0 && H.resolve(d, 'F', 'S').dmgP > 0, 'ghost: takes one blow, and only one'); }
{ const d = hit('p', 'bell'), r = H.resolve(d, 'F', 'S'), b = H.resolve(duel(), 'F', 'S').dmgP; ok(r.dmgP === b + 4 && d.p.status.focus === 0 && d.r.status.focus === 0, 'bell: whoever lands first takes it, and it has rung'); }
{ const d = hit('p', 'wind'); ok(d.tension === 3 && !H.able(d, 'p', 'wind'), 'wind: all three pips'); }
{ const d = hit('p', 'reflection'); ok(H.resolve(d, 'F', 'S', 'G').winner === 'p' && d.things.twice === null, 'reflection: the better of two moves, once'); }
{ const d = hit('r', 'reflection'); ok(H.resolve(d, 'S', 'F', null, 'G').winner === 'r', 'reflection: his too'); }
{ const d = duel(['door']), t = d.turn; H.spend(d, 'p', 'door'); ok(d.turn === t + 1 && d.p.hp === 28, 'door: the exchange does not happen'); }
{ const d = duel(['cup']); ok(!H.able(d, 'p', 'cup'), 'cup: empty at first'); const l = H.resolve(d, 'F', 'S').dmgP; H.spend(d, 'p', 'cup'); ok(d.p.status.focus === Math.min(5, l), 'cup: gives back what it took'); }
for (const s of ['p', 'r']) {
  const d = duel(s === 'p' ? ['curtain'] : [], s === 'r' ? ['curtain'] : []), was = bare(d);
  ok(!H.able(d, s, 'curtain'), 'curtain: nothing to take back yet');
  d.r.hp = d.p.hp = 2; const low = bare(d); H.resolve(d, s === 'p' ? 'F' : 'S', s === 'p' ? 'S' : 'F'); ok(d.over, 'dead');
  ok(H.spend(d, s, 'curtain') && bare(d) === low && was !== low && !d.over, 'curtain: the last exchange never happened, not even a death');
  ok(H.spend(d, s, 'curtain') === null, 'curtain: once');
}
{ const d = duel([], ['coal', 'ghost', 'curtain']); ok(H.his(d, 'open') === null, 'he waits a turn'); d.turn = 2; ok(H.his(d, 'open') === 'coal', 'then the first'); H.spend(d, 'r', 'coal'); ok(H.his(d, 'open') === null, 'and not two at once');
  d.things.hurt.r = 4; ok(H.his(d, 'hurt') === null, 'a small hit is no reason'); d.things.hurt.r = 6; d.things.past = C.clone(d); ok(H.his(d, 'hurt') === 'curtain', 'a big one is'); }
{ const d = duel(['coal', 'eye'], ['bell']); H.resolve(d, 'S', 'G'); const c = JSON.parse(J(d)); ok(J(H.resolve(c, 'F', 'G')) === J(H.resolve(d, 'F', 'G')) && J(c) === J(d), 'plain JSON: a reload goes on the same'); }
console.log((fails ? fails + ' FAILED' : 'ALL PASS') + ' - ' + checks + ' checks');
process.exit(fails ? 1 : 0);
