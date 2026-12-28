// SHOW ME MY RIVAL — tests for the six rooms (src/game/trials.js, ROOMS.md).
//   node tools/test_trials.js            exit 1 on failure
'use strict';
const path = require('path');
const src = path.join(__dirname, '..', 'src');
['core/rng', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/pages', 'game/altar', 'game/weigh7', 'game/lesson7', 'game/karma', 'game/forge', 'game/run'].forEach(f => require(path.join(src, f + '.js')));
const R = globalThis.RIVAL, C = R.Combat, T = R.Trials, M = R.MOVES;
let pass = 0, fail = 0;
function ok(c, msg) { if (c) pass++; else { fail++; console.log('  FAIL: ' + msg); } }
const copy = o => JSON.parse(JSON.stringify(o));

function duelIn(id, hp, set) {
  const h = T.hpOf(id, hp || 9), brain = R.Brain.create(null);
  const d = C.newDuel({ n: 3, p: C.newFighter(26, 26, []), r: C.newFighter(h, h, []), trial: T.make(id, h, brain) });
  if (set) Object.assign(d.trial, set);
  C.beginTurn(d);
  return { d, brain };
}
function q(d, rng, o) { return Object.assign({ ctx: C.ctx(d), payoff: C.payoff(d), legalR: C.legal(d, 'r'), legalP: C.legal(d, 'p'), exploit: 0.7, honestyBase: 0.7, rng }, o); }

console.log('--- the table');
ok(T.IDS.length === 9 && T.IDS.every(id => T.byId[id].name && T.byId[id].line && T.byId[id].turn && T.byId[id].ways.length === 2), 'nine rooms with a name, a line, a turn and two ways');
{
  const meta = R.Run.defaultMeta(), run = R.Run.create(meta, { seed: 4, now: 1 });
  for (let n = 1; n <= 6; n++) { run.duelN = n; const d = R.Run.startDuel(run); ok(d.trial.id === T.IDS[n - 1], 'duel ' + n + ' is the ' + T.IDS[n - 1]); }
  run.rooms = ['moon', 'wake', 'nope', 'leak', 'nave', 'vespers'];
  run.duelN = 1; ok(R.Run.startDuel(run).trial.id === 'moon', 'run.rooms decides the room');
  run.duelN = 3; ok(R.Run.startDuel(run).trial.id === 'leak', 'an unknown room falls back to the classic one');
  run.duelN = 7; ok(!R.Run.startDuel(run).trial, 'the seventh fight has no room');
  ok(T.make('nope', 5) === null && !T.sane({ id: 'nope' }) && !T.sane(null), 'an unknown room is refused');
}

console.log('--- the rules, one by one');
{
  let { d } = duelIn('nave', 30, { d: 30, d0: 30, max: 31 });
  const s1 = C.resolve(d, 'S', 'F'), s2 = C.resolve(d, 'S', 'F'), s3 = C.resolve(d, 'S', 'F'), s4 = C.resolve(d, 'S', 'F');
  ok([s1, s2, s3, s4].map(r => r.push).join() === '2,3,4,4' && s1.dmgR === 2 && s3.charge === 3, 'nave: Strikes in a row drive it two, three, four paces');
  ok(T.view(d).pillars === 1 && s3.events.some(e => e.t === 'pillar' && e.n === 1), 'nave: the first of three pillars is passed a quarter of the way');
  const g1 = C.resolve(d, 'F', 'G'); ok(g1.dmgR === 2 + 1 + T.CORNER.take && g1.push === 0 && d.trial.run === 0, 'nave: a passed pillar adds 1 to every hit, and a Feint ends the row');
  const at = d.trial.d; C.resolve(d, 'S', 'F'); C.resolve(d, 'S', 'S'); ok(d.trial.run === 1, 'nave: a clash keeps the row'); C.resolve(d, 'S', 'F');
  const t = d.tension, l1 = C.resolve(d, 'S', 'G'); ok(l1.dmgP === 2 + t + 2 && d.trial.d === at - 6 + 1 && d.trial.run === 0 && l1.push === -1, 'nave: a loss slips one pace back, and hurts 1 more for each Strike in the row');
  ({ d } = duelIn('nave', 30, { d: 4, d0: 20, max: 21, turned: true })); C.resolve(d, 'G', 'S'); ok(d.trial.d === 3, 'nave: with the doors open every win drives it');
  ({ d } = duelIn('nave', 30, { d: 2, d0: 20, max: 20, turned: true })); C.resolve(d, 'S', 'F');
  ok(d.over === 'p' && d.r.hp > 0 && d.trial.way === 'doors' && d.p.moves[d.p.moves.length - 1] === 'S', 'nave: out through the doors with health left, credited to the last move');
  ({ d } = duelIn('nave', 30, { d: 3, d0: 4, max: 5, run: 2 })); C.resolve(d, 'S', 'F'); ok(!d.over && d.trial.d === 1 && d.trial.turned, 'nave: the doors are shut until the room has turned');
  ({ d } = duelIn('nave', 30, { d: 12, d0: 20, max: 21, turned: true })); d.r.hp = 1; C.resolve(d, 'S', 'F'); ok(d.over === 'p' && d.trial.way === 'doors' && d.trial.d === 0, 'nave: once the doors are open a Strike that kills throws it out'); ({ d } = duelIn('nave', 30, { d: 12, d0: 20, max: 21, turned: true })); d.r.hp = 1; C.resolve(d, 'G', 'S'); ok(d.over === 'p' && d.trial.way === 'blood', 'nave: a Guard does not');
  ({ d } = duelIn('nave', 9)); T.lesson(d, true); d.r.hp = 3; C.resolve(d, 'S', 'F'); ok(!d.trial.turned, 'nave: no turning during the lesson'); T.lesson(d, false); C.resolve(d, 'S', 'F'); ok(d.trial.turned, 'nave: and right after it');
}
{
  let { d } = duelIn('vespers', 20);
  ok(!T.flurryDue(d), 'vespers: silence first'); C.resolve(d, 'S', 'S'); C.resolve(d, 'G', 'G'); ok(T.flurryDue(d), 'vespers: the bell on the third turn');
  d.p.status.guardBroken = 1; ok(C.legal(d, 'p').length === 3, 'vespers: the bell mends a guard');
  const T0 = d.tension, rs = T.flurry(d, ['S', 'G', 'F'], { flurry: ['F', 'S', 'G'] });
  ok(rs.length === 3 && rs.every(r => r.winner === 'p') && rs[0].dmgR === 3 + T0 - 1 && rs[1].dmgR === 1 && rs[2].dmgR === 3, 'vespers: each blow one lighter, the last of a sweep two heavier');
  ok(rs[0].prev === 'G' && rs[1].prev === 'S' && rs[2].prev === 'G', 'vespers: each blow knows the one before it');
  ok(d.trial.count === 0 && !T.flurryDue(d), 'vespers: the count starts again');
  ({ d } = duelIn('vespers', 3, { count: 2, turned: true })); d.r.hp = 2; const k = T.flurry(d, ['S', 'G', 'F'], { flurry: ['F', 'S', 'G'] });
  ok(d.over === 'p' && d.trial.way === 'bell' && k.length < 3 && d.p.moves.length === k.length, 'vespers: a flurry stops on the kill, and the last entry is the kill');
  { const e = duelIn('vespers', 20), rg = R.RNG.create(3); C.resolve(e.d, 'S', 'F'); ok(e.d.trial.ear === 1 && T.view(e.d).ear === 1, 'vespers: a quiet win'); C.resolve(e.d, 'S', 'G');
    let s = T.seal(e.d, e.brain, q(e.d, rg)); ok(s.flurry && s.tells[1] === s.flurry[1] && s.tells[0] && s.tells[2] === null, 'vespers: you hear its second blow and lose the third'); T.flurry(e.d, ['S', 'G', 'F'], s); ok(!e.d.trial.ear, 'vespers: once');
    let lies = 0; for (let i = 0; i < 40; i++) { const f = duelIn('vespers', 20, { count: 2, ear: 2 }); s = T.seal(f.d, f.brain, q(f.d, rg, { honestyBase: 0.35 })); if (s.tells[1] !== s.flurry[1]) lies += 100; if (s.tells[0] !== s.flurry[0]) lies++; } ok(lies > 0 && lies < 22, 'vespers: two quiet wins and the first is likely, never certain');
    const h = duelIn('vespers', 9, { count: 2 }).d; h.r.hp = 2; T.flurry(h, ['S', 'G', 'F'], { flurry: ['F', 'S', 'G'] }); ok(h.over === 'p' && h.trial.way === 'bell', 'vespers: killed on the bell before the turn, it stays dead'); }
  ({ d } = duelIn('vespers', 3)); C.resolve(d, 'S', 'F'); d.r.hp = Math.min(d.r.hp, 1); C.resolve(d, 'S', 'F'); ok(!d.over || d.trial.turned, 'no room ends before it has turned');
  ok(T.validOrder(['F', 'S', 'G']) && !T.validOrder(['F', 'F', 'G']) && !T.validOrder(null), 'vespers: an order uses each move once');
}
{
  let { d } = duelIn('draught', 30);
  C.resolve(d, 'G', 'S'); ok(d.trial.wind === 'p' && d.trial.pot === 1, 'draught: the winner takes the wind, and it grows'); C.resolve(d, 'S', 'S'); C.resolve(d, 'G', 'S'); ok(d.trial.pot === 3 && T.bigWind(d), 'draught: a clash and a Guard hold it');
  ok(T.urge(d) === 'G' && T.view(d).want === 'G', 'draught: facing a strong wind it wants to Guard');
  let r = C.resolve(d, 'F', 'G'); ok(d.trial.pot === 4 && T.urge(d) === 'F', 'draught: broken once, it wants to Feint');
  r = C.resolve(d, 'S', 'F'); ok(r.dmgR === 8 && r.events.some(e => e.t === 'overkill') && r.pot === 4 && d.trial.pot === 0 && d.trial.wind === 'p', 'draught: a Strike spends all of it');
  ({ d } = duelIn('draught', 30, { wind: 'p', pot: 5 })); r = C.resolve(d, 'S', 'G'); ok(r.dmgP === 2 && d.trial.wind === 'r' && d.trial.pot === 6 && T.urge(d) === 'S', 'draught: a loss hands it over whole'); r = C.resolve(d, 'F', 'S'); ok(r.dmgP === 8 && r.pot === 6, 'draught: and it can be spent on you');
  const e = duelIn('draught', 9, { wind: 'p', pot: 3, turned: true }).d; e.r.hp = 5; C.resolve(e, 'S', 'F'); ok(e.over === 'p' && e.trial.way === 'gust', 'draught: killed by a Strike that spent three');
  const u = new Set(); for (let i = 0; i < 9; i++) u.add(T.make('draught', 9, null, i).urge); ok(u.size === 3, 'draught: how greedy it is differs from fight to fight');
}
{
  const { d } = duelIn('wake', 9); d.r.counters.scar_S = 1; const same = d.r.counters;
  d.r.status.guardBroken = 0;
  for (let i = 0; i < 3; i++) { ok(!d.over && d.trial.ghost === i, 'wake: ghost ' + (i + 1)); d.r.hp = 1; C.resolve(d, 'S', 'F'); }
  ok(d.over === 'p' && d.r.counters === same && d.r.counters.scar_S === 1, 'wake: three ghosts, one set of counters');
  const b = duelIn('wake', 9).d; b.r.hp = 1; b.r.status.bleed = 2; b.begun = 0; C.beginTurn(b); ok(!b.over && b.trial.ghost === 1 && b.r.status.bleed === 0, 'wake: a bleed lays a ghost to rest and the next one rises whole');
  const c = duelIn('wake', 26).d; T.open(c, { habit: 'S' }); C.resolve(c, 'S', 'S'); ok(c.trial.trust === 1, 'wake: keep faith and it trusts you');
  T.open(c, { habit: 'S' }); C.resolve(c, 'S', 'S'); ok(c.trial.trust === 2, 'wake: and more each time');
  T.open(c, { habit: 'S' }); const ct = c.tension, r1 = C.resolve(c, 'G', 'S'); ok(r1.dmgR === Math.min(C.HIT_CAP || 8, 2 + ct + 6) && c.trial.trust === 0 && r1.trusted === 2 && c.trial.told === 2, 'wake: breaking faith deals 3 more for each trust, and it is remembered');
  T.open(c, { habit: 'S' }); C.resolve(c, 'S', 'S'); T.open(c, { habit: 'S' }); const cu = c.tension, r2 = C.resolve(c, 'S', 'G'); ok(c.trial.trust === 0 && r2.broke && r2.dmgP === 2 + cu + 2 + T.TUNE.wake.hurt, 'wake: it can break faith too, for 2 more, and that costs one trust'); c.p.status.guardBroken = 0;
  T.open(c, { habit: 'S' }); ok(C.resolve(c, 'G', 'F').doubted && T.oath({ trust: 1, told: 1, kept: 0 }).doubt > T.oath({ trust: 1, told: 2, kept: 0 }).doubt, 'wake: it doubts you, most of all where you broke faith before');
  const g = duelIn('wake', 20).d; T.open(g, { habit: 'S' }); const r3 = C.resolve(g, 'S', 'F'); ok(r3.winner === 'p' && r3.dmgR === 1 && g.trial.trust === 1, 'wake: a copy that wins cuts for 1 and earns trust');
  g.r.hp = 1; T.open(g, { habit: 'S' }); C.resolve(g, 'S', 'F'); ok(g.r.hp === 1 && g.trial.ghost === 0 && g.trial.trust === 2, 'wake: and never kills');
  c.p.status.guardBroken = 0; c.p.status.sealed.S = 2; c.p.moves.push('S'); c.trial.ghost = 2; ok(T.habit(c, null) === 'G', 'wake: it only gives a word that you can keep and break');
}
{
  let { d } = duelIn('moon', 60);
  C.resolve(d, 'S', 'S'); ok(d.trial.eyes === 0 && d.trial.bet === 'S', 'moon: it bets on your last move');
  C.resolve(d, 'S', 'S'); C.resolve(d, 'S', 'S'); ok(d.trial.eyes === 2, 'moon: a repeat opens an eye');
  C.resolve(d, 'G', 'G'); ok(d.trial.eyes === 2 && d.trial.bet === 'S', 'moon: a clash breaks nothing under two eyes');
  d.tension = 0; const r = C.resolve(d, 'F', 'G'); ok(d.trial.wary === 1, 'moon: once betrayed at two eyes it expects the break');
  ok(r.dmgR === 2 + T.TUNE.moon.pay[2] && d.trial.eyes <= 1, 'moon: a broken pattern hits harder and shuts the eyes');
  ({ d } = duelIn('moon', 60, { eyes: 2, bet: 'G', seen: true })); C.resolve(d, 'S', 'F'); d.trial.eyes = 2; d.trial.bet = 'G'; d.p.status.guardBroken = 1; d.begun = 0; C.beginTurn(d);
  ok(T.view(d).bet === null && T.view(d).pay === 0, 'moon: no bet on a move you cannot make'); C.resolve(d, 'S', 'F'); ok(d.trial.eyes === 2 && T.view(d).bet === 'S', 'moon: it waits, and bets on that move next');
  ({ d } = duelIn('moon', 9)); d.r.hp = 3; C.resolve(d, 'S', 'F'); ok(!d.trial.turned && d.r.hp === 1 && T.view(d).waits, 'moon: it stands until an eye has opened'); C.resolve(d, 'S', 'F'); ok(d.trial.turned && d.trial.eyes === 1, 'moon: then the sky turns');
  ({ d } = duelIn('moon', 9)); d.r.hp = 3; C.resolve(d, 'S', 'F'); C.resolve(d, 'G', 'S'); C.resolve(d, 'F', 'G'); ok(d.trial.turned, 'moon: it does not wait for ever');
  ({ d } = duelIn('moon', 9, { turned: true, eyes: 1, bet: 'S' })); const was = d.p.hp, its = d.r.hp; C.resolve(d, 'G', 'G'); ok(d.p.hp === was - 1 && d.r.hp === its - 1, 'moon: a clash under the eclipse burns both for 1');
  ({ d } = duelIn('moon', 9, { turned: true, eyes: 1, bet: 'S' })); d.p.hp = d.r.hp = 1; C.resolve(d, 'G', 'G'); ok(!d.over && d.p.hp === 1 && d.r.hp === 1, 'moon: that burn never kills');
}
{
  const { d } = duelIn('leak', 30); T.open(d, { truth: 'm' }); C.resolve(d, 'S', 'F'); ok(d.trial.last === 'm' && !d.trial.stirred && !('now' in d.trial), 'leak: who told the truth is remembered');
  T.open(d, { truth: 'b' }); C.resolve(d, 'S', 'S'); ok(d.trial.stirred && T.keepOf(d.trial, 0.9) === 0.5, 'leak: a clash stirs the water'); C.resolve(d, 'G', 'G');
  T.open(d, { truth: 'b', tell: 'S', mirror: 'G' }); C.resolve(d, 'F', 'S'); ok(d.trial.meek === -1, 'leak: it notices who dares'); d.tension = 2;
  const r = C.resolve(d, 'S', 'F'); ok(r.dmgR === 3 + 4 && T.view(d).tide === 0, 'leak: the next hit deals two more for each level of the tide, and the water drops');
}

{
  let { d } = duelIn('kiln', 60); ok(T.view(d).mine.S === 1, 'kiln: every move starts warm');
  C.resolve(d, 'S', 'S'); C.resolve(d, 'S', 'S'); ok(T.view(d).mine.S === 0 && T.view(d).mine.G === 3 && T.view(d).its.F === 3, 'kiln: used it goes cold, left alone it heats up, on both sides');
  d.tension = 0; let r = C.resolve(d, 'G', 'S'); ok(r.dmgR === 2 + 3 && r.heat === 3 && T.view(d).mine.G === 0, 'kiln: a white-hot move deals three more, once');
  ({ d } = duelIn('kiln', 9)); d.r.hp = 2; d.trial.p.G = 3; C.resolve(d, 'G', 'S'); ok(d.over === 'p' && d.trial.way === 'white', 'kiln: a white-hot kill needs no turn');
  ({ d } = duelIn('kiln', 9)); d.r.hp = 2; C.resolve(d, 'G', 'S'); ok(!d.over && d.trial.turned, 'kiln: a plain one does');
}
{
  let { d } = duelIn('feast', 60); C.resolve(d, 'G', 'S'); ok(d.trial.cup.r === 2, 'feast: a win fills the loser\'s cup'); C.resolve(d, 'S', 'S'); ok(d.trial.cup.p === 2 && d.trial.cup.r === 0, 'feast: a clash swaps the cups');
  C.resolve(d, 'G', 'S'); C.resolve(d, 'G', 'S'); ok(T.toastDue(d) && T.view(d).toast, 'feast: five between them call a toast'); d.tension = 0;
  const r = C.resolve(d, 'G', 'S'); ok(r.toast && r.drank === 4 && r.dmgR === 2 + 4 + T.CORNER.take && d.trial.cup.r === 0 && d.trial.cup.p === 2, 'feast: the loser of a toast drinks its own cup');
  ({ d } = duelIn('feast', 9, { cup: { p: 1, r: 5 } })); d.r.hp = 3; C.resolve(d, 'G', 'S'); ok(!d.over && d.trial.turned && d.trial.owed > 0, 'feast: the first act is never skipped, and the rest of the blow is owed'); d.trial.cup.r = 5; d.r.hp = 3; C.resolve(d, 'G', 'S'); ok(d.over === 'p' && d.trial.way === 'toast', 'feast: killed by its own cup');
}
{
  let { d } = duelIn('stage', 60); C.resolve(d, 'S', 'F'); C.resolve(d, 'S', 'F'); ok(d.trial.lamps.join('') === 'S', 'stage: a repeat lights nothing'); C.resolve(d, 'G', 'S'); C.resolve(d, 'S', 'G'); ok(d.trial.lamps.join('') === 'S', 'stage: a loss puts out the last lamp');
  C.resolve(d, 'G', 'S'); const r = C.resolve(d, 'F', 'G'); ok(r.act === 1 && d.trial.turned && !d.over && !d.trial.lamps.length, 'stage: three lamps end the first act');
  C.resolve(d, 'S', 'F'); C.resolve(d, 'G', 'S'); d.tension = 0; const l = C.resolve(d, 'F', 'S'); ok(l.dmgP === 3 + 2 + T.CORNER.hit, 'stage: under two lamps every hit is heavier, and it is cornered'); C.resolve(d, 'G', 'S'); C.resolve(d, 'F', 'G');
  ok(d.over === 'p' && d.trial.way === 'curtain' && d.r.hp > 0, 'stage: three more bring the curtain down');
}

{ // cornered: two wins running, one hidden turn, a harder hit until it lands or the blades clash
  let { d, brain } = duelIn('feast', 60); const rg = R.RNG.create(11), seal = () => T.seal(d, brain, q(d, rg));
  C.resolve(d, 'G', 'S'); ok(!T.view(d).cornered && seal().tell, 'cornered: not after one win'); C.resolve(d, 'G', 'S');
  ok(T.view(d).hides && seal().tell === null, 'cornered: after two it hides its stance'); d.tension = 0; const h = C.resolve(d, 'G', 'S');
  ok(h.dmgR >= 2 + T.CORNER.take - 1 && h.events.some(e => e.t === 'held'), 'cornered: beat it now and it costs it more: ' + h.dmgR); ok(T.view(d).cornered && !T.view(d).hides && seal().tell, 'cornered: then it stands again, still cornered');
  d.tension = 0; d.trial.cup = { p: 0, r: 0 }; const l = C.resolve(d, 'G', 'F'); ok(l.dmgP === 3 - 1 + T.CORNER.hit || l.dmgP === 2 - 1 + T.CORNER.hit, 'cornered: its hit is heavier'); ok(!T.view(d).cornered, 'cornered: and that ends it');
  C.resolve(d, 'G', 'S'); C.resolve(d, 'G', 'S'); C.resolve(d, 'G', 'G'); ok(!T.view(d).cornered, 'cornered: a clash ends it too');
  const c = duelIn('nave', 30).d; T.lesson(c, true); C.resolve(c, 'S', 'F'); T.lesson(c, false); C.resolve(c, 'S', 'F'); C.resolve(c, 'S', 'F'); ok(!T.view(c).cornered, 'cornered: never in the fight that teaches');
}
{ // a broken guard: Strike against Strike costs the other side
  const mk = side => { const d = duelIn('kiln', 30).d; d[side].status.guardBroken = 1; d.begun = 0; C.beginTurn(d); return d; };
  let d = mk('r'), p = d.p.hp, r = d.r.hp; ok(T.view(d).lunge, 'lunge: shown'); C.resolve(d, 'S', 'S'); ok(d.p.hp === p - T.LUNGE && d.r.hp === r, 'lunge: its guard is broken, you pay');
  { const e = mk('r'); ok(C.legal(e, 'r').length === 3, 'crack: it can still risk a broken guard'); const x = mk('r'); x.trial.raw = { p: false, r: false }; const a = C.resolve(e, 'F', 'G').dmgR, b = C.resolve(x, 'F', 'G').dmgR; ok(a === Math.min(8, b + T.CRACK), 'crack: a Feint that beats it deals more ' + a + ' ' + b);
    const w = duelIn('wake', 30).d; w.r.status.guardBroken = 1; ok(C.legal(w, 'r').join() === 'S,F', 'crack: not in the wake'); }
  d = mk('p'); p = d.p.hp; r = d.r.hp; C.resolve(d, 'S', 'S'); ok(d.p.hp === p && d.r.hp === r - T.LUNGE, 'lunge: yours is, it pays');
  d = mk('r'); d.p.hp = 1; C.resolve(d, 'S', 'S'); ok(d.p.hp === 1 && !d.over, 'lunge: never the last health');
}

console.log('--- the seal: legal, fair, saved, and never a move that cannot lose');
for (const id of T.IDS) {
  const rng = R.RNG.create(77), lost = {}, seen = { bad: 0, leak: 0, over: 0 };
  for (let g = 0; g < 700; g++) {
    const { d, brain } = duelIn(id, 9); let guard = 0;
    while (!d.over && guard++ < 80) {
      C.beginTurn(d); if (d.over) break;
      const before = JSON.stringify(d), Q = q(d, rng), view = JSON.stringify(T.view(d)), s = T.seal(d, brain, Q);
      if (JSON.stringify(d) !== before || JSON.stringify(T.view(d)) !== view) seen.leak++;
      const s2 = copy(s), d2 = copy(d);
      if (!s.flurry && Q.legalR.indexOf(s.move) < 0) seen.bad++;
      if (s.flurry && !T.validOrder(s.flurry)) seen.bad++;
      const v = T.view(d), key0 = v.turned + (s.mirror ? 'same' + (v.last === 'b') + v.stirred : '') + (v.eyes !== undefined ? 'e' + v.eyes : '') + (v.gust ? 'g' + v.want + v.wind : '') + (v.trust ? 't' + v.trust : '') + (Q.legalR.length < 3 ? 'x' : '') + (Q.legalP.length < 3 ? 'y' : '');
      T.open(d, s); T.open(d2, s2);
      if (s.flurry) {
        const o = rng.pick(T.ORDERS).split(''), a = T.flurry(d, o, s), b = T.flurry(d2, o, s2);
        if (JSON.stringify(a) !== JSON.stringify(b)) seen.leak++;
        continue;
      }
      const pm = rng.pick(Q.legalP), about = s.tell || v.bet || '-';
      const k = key0 + about + (s.mirror || '') + pm, L = lost[k] || (lost[k] = [0, 0]);
      const a = C.resolve(d, pm, s.move), b = C.resolve(d2, pm, s2.move);
      if (JSON.stringify(a) !== JSON.stringify(b) || JSON.stringify(d) !== JSON.stringify(d2)) seen.leak++;
      L[0]++; if (a.winner === 'r' || (id === 'leak' && a.clash)) L[1]++;                 // in the leak a clash costs a breath
      brain.observe(Q.ctx, s.tell, pm, s.move);
    }
    if (guard >= 80) seen.over++;
    if (d.over === 'p' && T.byId[id].ways.indexOf(d.trial.way) < 0) seen.bad++;
    if (!T.sane(copy(d.trial))) seen.bad++;
  }
  ok(!seen.bad, id + ': every seal is legal, every win has a way');
  ok(!seen.leak, id + ': sealing changes nothing public, and a reload replays the turn exactly');
  ok(!seen.over, id + ': every fight ends');
  const safe = Object.keys(lost).filter(k => lost[k][0] >= 60 && lost[k][1] === 0 && k.indexOf('x') < 0 && k.indexOf('y') < 0);
  ok(!safe.length, id + ': a move that never lost: ' + safe.join(' '));
}
{ // What the killing blow leaves behind does not follow to the next ghost.
  const { d } = duelIn('wake', 9); d.r.hp = 1; C.resolve(d, 'F', 'G'); ok(d.trial.ghost === 1 && d.r.status.guardBroken === 0, 'wake: a broken guard dies with its ghost');
}
{ // One you spared yields to three Guards, but never before its room has turned. Cornered, it often goes for what beats your last move.
  const d = duelIn('nave', 30).d; d.r.counters.yield = 3; for (let i = 0; i < 5; i++) { d.trial.d = d.trial.d0; C.resolve(d, 'G', 'S'); }
  ok(!d.over && !d.trial.turned && d.r.counters.yield === 1, 'yield: not before the room has turned'); d.trial.turned = true; const r = C.resolve(d, 'G', 'S'); ok(r.yielded && d.over === 'p' && d.trial.way === 'yield', 'yield: the last Guard is won after it');
  const rng = R.RNG.create(5); let n = 0; for (let i = 0; i < 600; i++) { const e = duelIn('nave', 30); e.d.p.moves = ['F', 'S']; e.d.trial.wins = T.CORNER.at; const s = T.seal(e.d, e.brain, q(e.d, rng)); ok(s.tell === null || i, 'cornered: no stance'); if (s.move === 'G') n++; }
  ok(n > 270 && n < 400, 'cornered: it often beats your last move ' + n);
}
{ // The heavy blow (ROOMS.md §1b).
  const A = T.ART, blow = (id, o, n, hp) => { const e = duelIn(id, hp || 30); e.d.n = n || 3; if (e.d.trial.count !== undefined) e.d.trial.count = 0; e.d.trial.rest = 9; e.d.trial.art = Object.assign({ locks: ['S'], open: [], left: 3, hit: 4 }, o); return e.d; };
  let { d } = duelIn('nave', 30), r, n = 0;
  while (!d.trial.art && n++ < 9) { C.resolve(d, 'S', 'S'); C.beginTurn(d); }
  ok(n === A.first && d.trial.art.locks.length === 1 && d.trial.art.locks[0] !== 'S' && d.trial.art.left === A.wind[0], 'blow: it gathers after two exchanges and asks for a move you did not use');
  d = blow('nave'); r = C.resolve(d, 'S', 'F'); ok(r.broken && !d.trial.art && d.trial.owed === A.stagger && d.trial.rest === A.rest - 1, 'blow: a win with the marked move breaks it, and your next hit is stronger');
  n = d.r.hp; d.trial.d = 9; r = C.resolve(d, 'G', 'S'); ok(r.dmgR >= 1 + A.stagger && !d.trial.owed, 'blow: by three, once');
  d = blow('nave'); r = C.resolve(d, 'G', 'S'); ok(!r.broken && d.trial.art.left === 2, 'blow: a win with another move does not');
  C.resolve(d, 'G', 'G'); ok(d.trial.art.left === 1, 'blow: a clash counts too');
  n = d.p.hp; r = C.resolve(d, 'G', 'G'); ok(r.fell === 4 && d.p.hp === n - 4 && !d.trial.art && d.trial.d === d.trial.max, 'blow: it falls for all it had, and the room follows');
  d = blow('feast', { locks: ['S', 'G'], hit: 7, left: 2 }); r = C.resolve(d, 'S', 'F'); ok(r.lock === 1 && T.view(d).art.hit === 4, 'blow: one of two locks takes half of it away');
  r = C.resolve(d, 'F', 'F'); ok(r.fell === 4, 'blow: and the half falls');
  d = blow('nave', { left: 1, hit: 9 }); d.p.hp = 2; r = C.resolve(d, 'G', 'S'); ok(!d.over && d.p.hp === 1 && r.fell === 1, 'blow: it never kills you in an exchange you won');
  d = blow('nave', { left: 1, hit: 9 }, 1); d.p.hp = 2; C.resolve(d, 'G', 'G'); ok(!d.over && d.p.hp === 1, 'blow: nor in the first fight');
  d = blow('nave', { left: 1, hit: 9 }); d.p.hp = 2; C.resolve(d, 'G', 'G'); ok(d.over === 'r', 'blow: later it can');
  d = blow('nave', { left: 3 }); d.r.hp = 3; C.resolve(d, 'F', 'G'); C.beginTurn(d); ok(d.trial.turned && !(d.trial.art && d.trial.art.locks.length === 1), 'blow: the turn of the room ends it');
  C.resolve(d, 'F', 'F'); C.beginTurn(d); ok(d.trial.art && d.trial.art.locks.length === 2 && d.trial.art.left === A.wind[1] && d.trial.art.hit === A.hit[2] + A.turned, 'blow: the next one is heavier and has two locks');
  d = blow('vespers', { locks: ['S', 'G'], left: 3 }); T.flurry(d, ['F', 'F', 'F'], { flurry: ['F', 'F', 'F'] }); ok(d.trial.art && d.trial.art.left === 2, 'blow: the bell counts as one exchange');
  const after = { vespers: t => t.count === T.TUNE.vespers.every - 1, draught: t => t.wind === 'r' && t.pot >= 3, wake: t => t.trust === 0, moon: t => t.eyes >= 2 && t.bet === 'G', kiln: t => t.r.S === T.TUNE.kiln.top && t.r.F === T.TUNE.kiln.top, feast: t => t.cup.p === 3, stage: t => !t.lamps.length };
  for (const id in after) { d = blow(id, { left: 1 }); C.resolve(d, 'G', 'G'); ok(!d.trial.art && after[id](d.trial), 'blow: what it leaves behind in ' + id + ' ' + JSON.stringify(d.trial)); }
  d = blow('leak', { left: 1 }); C.resolve(d, 'G', 'G'); ok(d.tension >= 2, 'blow: and the tide in the leak');
  d = blow('wake', { locks: ['F'] }, 3, 60); T.open(d, { habit: 'S' }); C.resolve(d, 'S', 'S'); ok(d.trial.art.left === 3 && d.trial.trust === 1, 'blow: your dead wait while you keep faith');
  T.open(d, { habit: 'S' }); r = C.resolve(d, 'G', 'S'); ok(r.broken, 'blow: and a betrayed trust fits any lock');
  d = blow('nave'); T.lesson(d, true); d.trial.art = undefined; C.beginTurn(d); ok(!d.trial.art, 'blow: not during the lesson');
  d = duelIn('nave', 30).d; delete d.trial.rest; for (let i = 0; i < 8; i++) { C.resolve(d, 'G', 'G'); C.beginTurn(d); } ok(!d.trial.art, 'blow: a fight saved before it existed goes on without it');
}
{ // One fixed rule must not solve a room (12 health, no boons).
  const L = R.LOSES_TO, SLOT = { leak: [7, 0.55, 0.82], wake: [9, 0.74, 0.65], moon: [7, 0.79, 0.55] };
  const rate = (id, f) => { const [hp, ex, ho] = SLOT[id], rng = R.RNG.create(9), brain = R.Brain.create(null); let w = 0; const N = 300;
    for (let g = 0; g < N; g++) { const h = T.hpOf(id, hp), d = C.newDuel({ n: 3, p: C.newFighter(12, 12, []), r: C.newFighter(h, h, []), trial: T.make(id, h, brain) }); let k = 0;
      while (!d.over && k++ < 60) { C.beginTurn(d); if (d.over) break; const lp = C.legal(d, 'p'), Q = q(d, rng, { exploit: ex, honestyBase: ho }), s = T.seal(d, brain, Q); let m = f(s, T.view(d)); if (lp.indexOf(m) < 0) m = rng.pick(lp); T.open(d, s); C.resolve(d, m, s.move); brain.observe(Q.ctx, s.tell, m, s.move); }
      if (d.over === 'p') w++; } return w / N; };
  const E = { nave: [6, 0.3, 0.95], vespers: [7, 0.45, 0.9], draught: [7, 0.62, 0.76] }; Object.assign(SLOT, E);
  const any = s => L[s.tell] || 'S', up = s => L[s.tell] === s.mirror ? s.mirror : s.tell, set = {
    nave: { 'always charge': (s, v) => v.run ? 'S' : any(s), 'charge once, bank': (s, v) => v.run ? 'G' : any(s), 'only Strike': () => 'S' },
    leak: { 'the move that cannot lose': up, 'the one that can': s => L[up(s)], 'who was true': (s, v) => v.stirred || !v.last ? L[s.tell] : (v.last === 'b') !== v.turned ? L[s.tell] : L[s.mirror], 'clash, then dare': (s, v) => v.tide ? L[up(s)] : up(s) },
    draught: { 'beat what it wants': (s, v) => v.want ? L[v.want] : any(s), 'spend at once': (s, v) => v.wind === 'p' ? 'S' : any(s), 'spend at three': (s, v) => v.wind === 'p' && v.pot >= 3 ? 'S' : any(s), 'never spend': (s, v) => v.gust && v.wind === 'p' ? 'F' : any(s) },
    wake: { 'always break': s => s.habit ? L[s.habit] : 'S', 'keep once, break': (s, v) => !s.habit ? 'S' : v.trust ? L[s.habit] : s.habit, 'keep twice, break': (s, v) => !s.habit ? 'S' : v.trust > 1 ? L[s.habit] : s.habit, 'only keep': s => s.habit || 'S', 'keep while wary': (s, v) => !s.habit ? 'S' : v.wary ? s.habit : L[s.habit] },
    moon: { 'three eyes, then break': (s, v) => v.eyes >= 3 ? L[L[v.bet]] : v.bet || 'S', 'two eyes, then break': (s, v) => v.eyes >= 2 ? L[L[v.bet]] : v.bet || 'S', 'three eyes, expect it': (s, v) => v.eyes >= 3 ? (v.wary ? L[v.bet] : L[L[v.bet]]) : v.bet || 'S' }
  }, got = {};
  for (const id in set) { let line = []; for (const n in set[id]) { const w = got[n] = rate(id, set[id][n]); line.push(n + ' ' + (100 * w).toFixed(0) + '%'); ok(w < (id === 'nave' ? 0.85 : 0.8), id + ': a fixed rule wins too much: ' + n + ' ' + w); } console.log('  ' + id + ': ' + line.join(', ')); }
  ok(got['keep once, break'] > got['always break'] + 0.04 && got['keep while wary'] > got['keep once, break'] + 0.15, 'wake: trust beats force, and minding what they told each other beats a recipe');
}
{
  const { d } = duelIn('leak', 9, {}), b = JSON.stringify(d); C.payoff(d); ok(JSON.stringify(d) === b, 'payoff leaves the room alone');
}
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
