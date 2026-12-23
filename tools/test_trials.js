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
  C.resolve(d, 'S', 'F'); ok(d.trial.d === d0 - 2, 'nave: Strike drives it two paces');
  const at = d.trial.d; C.resolve(d, 'G', 'S'); ok(d.trial.d === at - 1 || d.trial.turned, 'nave: Guard one pace');
  ({ d } = duelIn('nave', 30, { d: 2, d0: 20, max: 20 })); C.resolve(d, 'S', 'F');
  ok(d.over === 'p' && d.r.hp > 0 && d.trial.way === 'doors' && d.p.moves[d.p.moves.length - 1] === 'S', 'nave: out through the doors with health left, credited to the last move');
  ({ d } = duelIn('nave', 30, { d: 2, d0: 20, max: 2 })); C.resolve(d, 'F', 'S'); ok(d.trial.d === 2, 'nave: a pillar you passed is not given back');
}
{
  let { d } = duelIn('vespers', 20);
  ok(!T.flurryDue(d), 'vespers: silence first'); C.resolve(d, 'S', 'S'); C.resolve(d, 'G', 'G'); ok(T.flurryDue(d), 'vespers: the bell on the third turn');
  d.p.status.guardBroken = 1; ok(C.legal(d, 'p').length === 3, 'vespers: the bell mends a guard');
  const T0 = d.tension, rs = T.flurry(d, ['S', 'G', 'F'], { flurry: ['F', 'S', 'G'] });
  ok(rs.length === 3 && rs.every(r => r.winner === 'p') && rs[0].dmgR === 3 + T0 - 1, 'vespers: a sweep, each blow one lighter');
  ok(d.trial.count === 0 && !T.flurryDue(d), 'vespers: the count starts again');
  ({ d } = duelIn('vespers', 3, { count: 2 })); const k = T.flurry(d, ['S', 'G', 'F'], { flurry: ['F', 'S', 'G'] });
  ok(d.over === 'p' && d.trial.way === 'bell' && k.length < 3 && d.p.moves.length === k.length, 'vespers: a flurry stops on the kill, and the last entry is the kill');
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
  for (let i = 0; i < 3; i++) { ok(!d.over && d.trial.ghost === i, 'wake: ghost ' + (i + 1)); d.r.hp = 1; C.resolve(d, 'S', 'F'); }
  ok(d.over === 'p' && d.r.counters === same && d.r.counters.scar_S === 1, 'wake: three ghosts, one set of counters');
  const b = duelIn('wake', 9).d; b.r.hp = 1; b.r.status.bleed = 2; b.begun = 0; C.beginTurn(b); ok(!b.over && b.trial.ghost === 1 && b.r.status.bleed === 0, 'wake: a bleed lays a ghost to rest and the next one rises whole');
}
{
  const { d } = duelIn('moon', 30);
  C.resolve(d, 'S', 'S'); ok(d.trial.eyes === 0 && d.trial.bet === 'S', 'moon: it bets on your last move');
  C.resolve(d, 'S', 'S'); C.resolve(d, 'S', 'S'); ok(d.trial.eyes === 2, 'moon: a repeat opens an eye');
  const t = d.tension, r = C.resolve(d, 'F', 'G'); ok(r.dmgR === Math.min(8, 2 + t + T.TUNE.moon.pay[2]) && d.trial.eyes <= 1, 'moon: a broken pattern hits harder and shuts the eyes');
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
      const v = T.view(d), key0 = v.turned + (s.mirror ? 'same' + (v.last === 'b') + v.stirred : '') + (v.eyes !== undefined ? 'e' + v.eyes : '') + (v.gust ? 'g' : '') + (Q.legalR.length < 3 ? 'x' : '') + (Q.legalP.length < 3 ? 'y' : '');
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
      L[0]++; if (a.winner === 'r') L[1]++;
      brain.observe(Q.ctx, s.tell, pm, s.move);
    }
    if (guard >= 80) seen.over++;
    if (d.over === 'p' && T.byId[id].ways.indexOf(d.trial.way) < 0) seen.bad++;
    if (!T.sane(copy(d.trial))) seen.bad++;
  }
  ok(!seen.bad, id + ': every seal is legal, every win has a way');
  ok(!seen.leak, id + ': sealing changes nothing public, and a reload replays the turn exactly');
  ok(!seen.over, id + ': every fight ends');
  const safe = Object.keys(lost).filter(k => lost[k][0] >= 60 && lost[k][1] === 0 && k.indexOf('x') < 0);
  ok(!safe.length, id + ': a move that never lost: ' + safe.join(' '));
}
{
  const { d } = duelIn('leak', 9, {}), b = JSON.stringify(d); C.payoff(d); ok(JSON.stringify(d) === b, 'payoff leaves the room alone');
}
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
