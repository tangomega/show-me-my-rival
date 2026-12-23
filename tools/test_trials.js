// SHOW ME MY RIVAL — tests for the six rooms (src/game/trials.js, ROOMS.md).
//   node tools/test_trials.js            exit 1 on failure
'use strict';
const path = require('path');
const src = path.join(__dirname, '..', 'src');
['core/rng', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/altar', 'game/forge', 'game/run'].forEach(f => require(path.join(src, f + '.js')));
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
ok(T.IDS.length === 6 && T.IDS.every(id => T.byId[id].name && T.byId[id].line && T.byId[id].turn && T.byId[id].ways.length === 2), 'six rooms with a name, a line, a turn and two ways');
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
  let { d } = duelIn('nave', 9); const d0 = d.trial.d;
  const s1 = C.resolve(d, 'S', 'F'); ok(d.trial.d === d0 - 2 && s1.dmgR === 2, 'nave: Strike drives it two paces and cuts less');
  const at = d.trial.d, g1 = C.resolve(d, 'G', 'S'); ok(d.trial.d === at && g1.dmgR === 3, 'nave: Guard cuts deeper and wins no ground');
  ({ d } = duelIn('nave', 30, { d: 4, d0: 20, max: 4, turned: true })); C.resolve(d, 'G', 'S'); ok(d.trial.d === 3, 'nave: with the doors open every win drives it');
  ({ d } = duelIn('nave', 30, { d: 3, d0: 20, max: 4 })); let b1 = C.resolve(d, 'F', 'S'); ok(b1.dmgP === 3 && d.trial.d === 4, 'nave: a loss gives a pace back'); b1 = C.resolve(d, 'F', 'S'); ok(b1.dmgP === 4 && d.trial.d === 4, 'nave: with stone at your back it hurts more');
  ({ d } = duelIn('nave', 30, { d: 2, d0: 20, max: 20 })); C.resolve(d, 'S', 'F');
  ok(d.over === 'p' && d.r.hp > 0 && d.trial.way === 'doors' && d.p.moves[d.p.moves.length - 1] === 'S', 'nave: out through the doors with health left, credited to the last move');
  ({ d } = duelIn('nave', 30, { d: 2, d0: 20, max: 2 })); C.resolve(d, 'F', 'S'); ok(d.trial.d === 2, 'nave: a pillar you passed is not given back');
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
  { const e = duelIn('vespers', 20), rg = R.RNG.create(3); C.resolve(e.d, 'S', 'F'); ok(e.d.trial.ear && T.view(e.d).ear, 'vespers: a quiet win'); C.resolve(e.d, 'S', 'G');
    const s = T.seal(e.d, e.brain, q(e.d, rg)); ok(s.flurry && s.tells[1] === s.flurry[1] && s.heard, 'vespers: lets you hear its second blow'); T.flurry(e.d, ['S', 'G', 'F'], s); ok(!e.d.trial.ear, 'vespers: once'); }
  ({ d } = duelIn('vespers', 3)); C.resolve(d, 'S', 'F'); d.r.hp = Math.min(d.r.hp, 1); C.resolve(d, 'S', 'F'); ok(!d.over || d.trial.turned, 'no room ends before it has turned');
  ok(T.validOrder(['F', 'S', 'G']) && !T.validOrder(['F', 'F', 'G']) && !T.validOrder(null), 'vespers: an order uses each move once');
}
{
  const { d } = duelIn('draught', 20);
  C.resolve(d, 'S', 'F'); ok(d.trial.wind === 'p', 'draught: the winner takes the wind'); C.resolve(d, 'S', 'S'); ok(d.trial.wind === 'p' && T.gustDue(d), 'draught: a clash keeps it');
  const t = d.tension, r = C.resolve(d, 'G', 'S'); ok(r.dmgR === 2 + t + 2, 'draught: the holder hits twice as hard on the gust');
  const e = duelIn('draught', 20, { count: 2, wind: 'p' }).d, r2 = C.resolve(e, 'S', 'G'); ok(r2.dmgP === 2 && e.trial.wind === 'r', 'draught: the other side does not');
}
{
  const { d } = duelIn('wake', 9); d.r.counters.scar_S = 1; const same = d.r.counters;
  d.r.status.guardBroken = 0;
  for (let i = 0; i < 3; i++) { ok(!d.over && d.trial.ghost === i, 'wake: ghost ' + (i + 1)); d.r.hp = 1; C.resolve(d, 'S', 'F'); }
  ok(d.over === 'p' && d.r.counters === same && d.r.counters.scar_S === 1, 'wake: three ghosts, one set of counters');
  const b = duelIn('wake', 9).d; b.r.hp = 1; b.r.status.bleed = 2; b.begun = 0; C.beginTurn(b); ok(!b.over && b.trial.ghost === 1 && b.r.status.bleed === 0, 'wake: a bleed lays a ghost to rest and the next one rises whole');
}
{
  const { d } = duelIn('moon', 30);
  C.resolve(d, 'S', 'S'); ok(d.trial.eyes === 0 && d.trial.bet === 'S', 'moon: it bets on your last move');
  C.resolve(d, 'S', 'S'); C.resolve(d, 'S', 'S'); ok(d.trial.eyes === 2, 'moon: a repeat opens an eye');
  const t = d.tension, r = C.resolve(d, 'F', 'G'); ok(d.trial.wary === 1, 'moon: once betrayed at two eyes it expects the break');
  ok(r.dmgR === Math.min(8, 2 + t + T.TUNE.moon.pay[2]) && d.trial.eyes <= 1, 'moon: a broken pattern hits harder and shuts the eyes');
}
{
  const { d } = duelIn('leak', 30); T.open(d, { truth: 'm' }); C.resolve(d, 'S', 'F'); ok(d.trial.last === 'm' && !d.trial.stirred && !('now' in d.trial), 'leak: who told the truth is remembered');
  T.open(d, { truth: 'b' }); C.resolve(d, 'S', 'S'); ok(d.trial.stirred && T.keepOf(d.trial, 0.9) === 0.5, 'leak: a clash stirs the water');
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
      const v = T.view(d), key0 = v.turned + (s.mirror ? 'same' + (v.last === 'b') + v.stirred : '') + (v.eyes !== undefined ? 'e' + v.eyes : '') + (v.gust ? 'g' : '') + (v.sore ? 's' : '') + (Q.legalR.length < 3 ? 'x' : '') + (Q.legalP.length < 3 ? 'y' : '');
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
  T.open(d, { habit: 'S' }); C.resolve(d, 'G', 'S'); ok(d.trial.sore === 1 || d.trial.ghost > 1, 'wake: a punished ghost flinches');
}
{ // One fixed rule must not solve a room (12 health, no boons).
  const L = R.LOSES_TO, SLOT = { leak: [7, 0.55, 0.82], wake: [7, 0.74, 0.65], moon: [7, 0.79, 0.55] };
  const rate = (id, f) => { const [hp, ex, ho] = SLOT[id], rng = R.RNG.create(9), brain = R.Brain.create(null); let w = 0; const N = 300;
    for (let g = 0; g < N; g++) { const h = T.hpOf(id, hp), d = C.newDuel({ n: 3, p: C.newFighter(12, 12, []), r: C.newFighter(h, h, []), trial: T.make(id, h, brain) }); let k = 0;
      while (!d.over && k++ < 60) { C.beginTurn(d); if (d.over) break; const lp = C.legal(d, 'p'), Q = q(d, rng, { exploit: ex, honestyBase: ho }), s = T.seal(d, brain, Q); let m = f(s, T.view(d)); if (lp.indexOf(m) < 0) m = rng.pick(lp); T.open(d, s); C.resolve(d, m, s.move); brain.observe(Q.ctx, s.tell, m, s.move); }
      if (d.over === 'p') w++; } return w / N; };
  const safe = rate('leak', s => L[s.tell] === s.mirror ? s.mirror : L[s.mirror] === s.tell ? s.tell : 'S'), label = rate('wake', s => s.habit ? L[s.habit] : 'S'), aware = rate('wake', (s, v) => !s.habit ? 'S' : v.sore && v.ghost === 0 ? s.habit : L[s.habit]);
  const script = rate('moon', (s, v) => v.eyes >= 3 ? L[L[v.bet]] : v.bet || 'S');
  console.log('  leak: always the move that cannot lose to either ' + (100 * safe).toFixed(0) + '%; wake: always beat the label ' + (100 * label).toFixed(0) + '%, also mind the flinch ' + (100 * aware).toFixed(0) + '%; moon: three eyes, then break ' + (100 * script).toFixed(0) + '%');
  ok(safe < 0.8, 'leak: no safe script'); ok(label < 0.7 && aware > label + 0.05, 'wake: reading the flinch beats reading the label'); ok(script < 0.7, 'moon: no fixed script');
}
{
  const { d } = duelIn('leak', 9, {}), b = JSON.stringify(d); C.payoff(d); ok(JSON.stringify(d) === b, 'payoff leaves the room alone');
}
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
