// SHOW ME MY RIVAL - checks for what you took (src/game/things7.js), on plain duels.   node tools/test_things7.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
for (const f of ['core/rng.js', 'ai/brain.js', 'game/boons.js', 'game/combat.js', 'game/trials.js', 'game/pages.js', 'game/altar.js', 'game/weigh7.js', 'game/lesson7.js', 'game/karma.js', 'game/forge.js', 'game/things7.js']) require(path.join(src, f));
const R = globalThis.RIVAL, C = R.Combat, H = R.Things7, T = R.Trials;
let checks = 0, fails = 0;
H.ON = true;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } };
const duel = (p, r) => { const d = C.newDuel({ n: 7, phase: 1, p: C.newFighter(28, 28, []), r: C.newFighter(28, 28, []), altar: R.Altar.make({ act: 1, seed: 5 }) }); d.things = H.make({ p: p || [], r: r || [] }); return d; };
const J = JSON.stringify, bare = d => { const c = C.clone(d); delete c.things; return J(c); };
const play = (d, a, b) => { H.before(d); const r = C.resolve(d, a, b); H.after(d, r); return r; };
const seal = { move: 'S', tell: 'S', shown: true, honest: true };

ok(H.LIST.length === 9 && T.IDS.every(id => H.byRoom[id]), 'every room holds one thing');
const held = H.deal({ scars: T.IDS.map((id, i) => ({ room: id, way: T.byId[id].ways[i % 2] })) });
ok(held.p.length === 5 && held.r.length === 4 && held.p[0] === H.byRoom[T.IDS[0]].id, 'won its own way: yours; by force: his');
ok(H.deal({}).p.length === 0, 'no fights, no things');

const hit = (own, id, f) => { const d = duel(own === 'p' ? [id] : [], own === 'r' ? [id] : []); if (f) f(d); ok(!!H.spend(d, own, id, own === 'p' ? seal : null), own + ' uses ' + id); ok(H.spend(d, own, id, seal) === null, id + ' works once'); return d; };
const base = play(duel(), 'S', 'F').dmgR, taken = play(duel(), 'F', 'S').dmgP;
ok(play(hit('p', 'coal'), 'S', 'F').dmgR === base + H.byId.coal.n, 'coal: the next hit deals more');
{ const d = hit('p', 'coal'); play(d, 'S', 'S'); ok(d.p.status.focus === 3, 'coal: a clash does not cool it'); }
{ const d = hit('p', 'ghost'); ok(play(d, 'F', 'S').dmgP === 0 && d.p.status.fortify === 0, 'ghost: takes one blow, and only one'); }
{ const d = hit('p', 'bell'); ok(play(d, 'F', 'S').dmgP === taken + 4 && d.p.status.focus === 0 && d.r.status.focus === 0 && !d.things.bell, 'bell: whoever lands first takes it, and it has rung for both'); }
{ const d = hit('p', 'wind'); ok(d.altar.poise.r === 4, 'wind: his bar'); const e = hit('r', 'wind', x => { x.altar.poise.p = x.altar.max.p - 2; }); ok(e.altar.poise.p === e.altar.max.p - 1, 'wind: it strains, it never breaks'); }
{ const d = hit('p', 'door', x => { x.altar.poise.p = 5; x.p.status.guardBroken = 1; }); ok(d.altar.poise.p === 0 && !d.p.status.guardBroken, 'door: whole again'); ok(!H.able(duel(['door']), 'p', 'door', seal), 'door: not while nothing is wrong'); }
{ const d = duel(['reflection', 'eye']); ok(!H.able(d, 'p', 'eye', null) && !H.able(d, 'p', 'eye', { move: 'S', tell: null, shown: false }), 'eye: only when there is a stance'); ok(H.able(d, 'p', 'reflection', { move: 'S', shown: false }), 'glass: always'); const w = bare(d); H.spend(d, 'p', 'eye', seal); H.spend(d, 'p', 'reflection', seal); ok(bare(d) === w, 'eye and glass change nothing but what you know'); }
{ const d = duel([], ['reflection', 'eye']); H.spend(d, 'r', 'eye'); ok(d.things.hide && !H.able(d, 'r', 'reflection'), 'his eye: no stance'); play(d, 'S', 'S'); ok(!d.things.hide, 'for one turn'); }
{ const d = duel(['cup']); ok(!H.able(d, 'p', 'cup', seal), 'cup: empty at first'); const l = play(d, 'F', 'S').dmgP; H.spend(d, 'p', 'cup', seal); ok(l > 0 && d.p.hp === 28 - l + Math.min(5, l), 'cup: heals what the last hit took'); }
for (const s of ['p', 'r']) {
  const d = duel(s === 'p' ? ['curtain'] : [], s === 'r' ? ['curtain'] : []), was = bare(d);
  ok(!H.able(d, s, 'curtain', seal), 'curtain: nothing to undo yet');
  play(d, s === 'p' ? 'F' : 'S', s === 'p' ? 'S' : 'F'); ok(bare(d) !== was, 'a blow fell');
  ok(!!H.spend(d, s, 'curtain', seal) && bare(d) === was && !d.things.past, 'curtain: the last exchange never happened');
  ok(H.spend(d, s, 'curtain', seal) === null, 'curtain: once');
}
{ const d = duel(H.LIST.map(t => t.id)); d.altar.press = { held: 1 }; ok(H.LIST.every(t => !H.able(d, 'p', t.id, seal)), 'nothing works on a blow in the air'); play(duel(), 'S', 'F'); }
{ const d = duel([], ['coal', 'ghost', 'curtain']); d.turn = 1; ok(H.his(d, 'open') === null, 'he waits a turn'); d.turn = 2; ok(H.his(d, 'open') === 'coal', 'then the first'); H.spend(d, 'r', 'coal'); ok(H.his(d, 'open') === null, 'then he waits again'); d.things.since = H.TUNE.PACE; ok(H.his(d, 'open') === 'ghost', 'and the next');
  play(d, 'S', 'S'); d.things.hurt.r = 4; ok(H.his(d, 'hurt') === null, 'a small hit is no reason'); d.things.hurt.r = 6; ok(H.his(d, 'hurt') === 'curtain', 'a big one is'); }
{ const run = { scars: [{ room: T.IDS[0], way: T.byId[T.IDS[0]].ways[0] }, { room: T.IDS[1], way: 'x' }] }, a = duel(), b = duel(); H.begin(run, a, null); ok(a.things.p.length === 1 && a.things.r.length === 1, 'the fight begins with what was taken'); a.things.p = []; H.begin(run, b, a); ok(b.things.p.length === 0 && b.things.r.length === 1, 'the next stage goes on with what is left');
  const c = duel(); c.altar.soul = 'S'; delete c.things; ok(H.begin(run, c, null) === null && !c.things, 'a pure route has none'); ok(H.sane(b.things) && !H.sane({ p: ['x'], r: [] }) && !H.sane(null), 'sane'); }
{ const d = duel(['coal', 'eye'], ['bell']); play(d, 'S', 'G'); const c = JSON.parse(J(d)); ok(J(play(c, 'F', 'G')) === J(play(d, 'F', 'G')) && J(c) === J(d), 'plain JSON: a reload goes on the same'); }
console.log((fails ? fails + ' FAILED' : 'ALL PASS') + ' - ' + checks + ' checks');
process.exit(fails ? 1 : 0);
