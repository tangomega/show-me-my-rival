// The recorder on the real core: fights played with R.Rule and R.Mind send the events of v2/INTERFACES.md over
// R.Bus, and the record must hold them. Then the hood replays that record against a bot in the Rival's seat.
// Run: node v2/tools/test_record_bus.js   (no dependencies; exits 1 on any failure)
'use strict';
const path = require('path');
const R = require('./load.js')();
for (const f of ['record.js', 'replay.js', 'wire.js']) { const p = path.join(__dirname, '..', 'src', 'record', f); delete require.cache[require.resolve(p)]; require(p); }
const Rule = R.Rule;
let checks = 0, fails = 0;
function check(c, name) { checks++; if (!c) { fails++; console.log('FAIL ' + name); } }

const store = { m: {}, getItem(k) { return k in this.m ? this.m[k] : null; }, setItem(k, v) { this.m[k] = String(v); }, removeItem(k) { delete this.m[k]; } };
R.RecordWire.boot(store);
const rng = R.RNG.create(7);
const lefts = (F, s) => ['S', 'G', 'F'].map(k => Rule.left(F, s, k));

// One fight as the scene will send it. chooseP and chooseR return a kind. Returns what p threw, rise by rise.
function playFight(ctx, opts, chooseP, chooseR, extra) {
  const thrown = [];
  let rise = 0, F;
  for (;;) {
    F = Rule.newFight(opts);
    R.Bus.emit('fight.start', Object.assign({ rise, F }, ctx, extra));
    const mine = [];
    while (!F.over && F.turn < 300) {
      const pk = chooseP(F), rk = chooseR(F);
      const before = { p: { k: pk, slot: Rule.slotOf(F, 'p', pk), pos: F.p.thrown, left: lefts(F, 'p') }, r: { k: rk, slot: Rule.slotOf(F, 'r', rk), pos: F.r.thrown, left: lefts(F, 'r') } };
      const res = Rule.resolve(F, pk, rk);
      mine.push(pk);
      R.Bus.emit('exchange', Object.assign({ rise, turn: res.turn, p: before.p, r: before.r, win: res.won, dmg: res.dmg,
        tie: pk !== rk ? 0 : res.won ? 1 : 2, hp: { p: F.p.hp, r: F.r.hp }, ms: 250 * (1 + (res.turn % 5)), res, F }, ctx, extra));
    }
    thrown.push(mine);
    const won = F.over && F.over.winner === 'p';
    R.Bus.emit('fight.end', Object.assign({ winner: F.over ? F.over.winner : null, finisher: F.over ? F.over.finisher : null,
      ending: won ? { blow: F.over.finisher, cost: 0 } : null, turns: F.turn }, ctx, extra));
    if (won || !F.over || rise >= 8) return { thrown, F, rise };
    rise++;
  }
}
const masher = side => F => { const l = Rule.legal(F, side); return l[rng.int(l.length)]; };
const mind = (side, depth, skill) => F => R.Mind.choose(F, rng, { side, depth, skill }).k;

// ---- a run of two rooms, the Rival strong enough that the hood has to get up at least once somewhere
R.Bus.emit('run.start', { run: 1, rules: R.RULES_VERSION, t: 0 });
const a = playFight({ run: 1, fight: 1, room: 'kiln', form: null, stage: 0 }, { sentence: 'kiln', cfg: { hpR: 22 } }, masher('p'), mind('r', 2, 0.9));
R.Bus.emit('fire', { run: 1, after: 1, healed: 4, mended: null });
const b = playFight({ run: 1, fight: 2, room: 'nave', form: null, stage: 0 }, { cfg: { hpR: 14 } }, mind('p', 2, 1), mind('r', 2, 0.4));
R.Bus.emit('run.end', { run: 1, won: true, endings: [] });

const D = R.Record.data;
check(D && D.v === 1, 'a record exists');
check(D.sum.runs === 1 && D.runs.length === 1 && D.runs[0].done === 1, 'one finished run');
check(D.runs[0].rules === String(R.RULES_VERSION), 'the rules version is kept');
const fk = D.runs[0].f[0], fn = D.runs[0].f[1];
check(fk.room === 'kiln' && fn.room === 'nave', 'both rooms are in the run');
check(fk.rises.length === a.thrown.length, 'the Kiln has one entry for each time the hood stood up (' + a.thrown.length + ')');
for (let i = 0; i < a.thrown.length; i++) check(fk.rises[i].m.replace(/[a-z]/g, '') === a.thrown[i].join(''), 'Kiln rise ' + i + ' holds every blow in order');
check(fk.rises[fk.rises.length - 1].down === 'r', 'the last rise ends with the Rival down');
if (a.thrown.length > 1) check(fk.rises[0].down === 'p', 'an earlier rise ends with the hood down');
check(D.first.kiln.m.replace(/[a-z]/g, '') === [].concat.apply([], a.thrown).join(''), 'first time in the Kiln is the whole stay');
check(D.first.nave.m.replace(/[a-z]/g, '') === [].concat.apply([], b.thrown).join(''), 'first time in the Nave is the whole stay');
check(D.first.kiln.end === { S: 'kill', G: 'spare', F: 'betray' }[a.F.over.finisher], 'the blow that put him down is the ending');
check(D.sum.end.kill + D.sum.end.spare + D.sum.end.betray === 2, 'two endings counted');
const blows = [].concat.apply([], a.thrown.concat(b.thrown)).length;
check(D.sum.blows.S + D.sum.blows.G + D.sum.blows.F === blows, 'every blow of the hood is counted (' + blows + ')');
check(D.runs[0].fires[0] === 'h', 'the fire is kept');
check(fk.rises[0].ms.length === fk.rises[0].m.length / 2, 'a thinking time for every exchange');
check(store.m[R.Record.KEY] === JSON.stringify(JSON.parse(store.m[R.Record.KEY])), 'storage holds plain JSON');

// ---- a second run only meets the Kiln again: first stays, latest changes
R.Bus.emit('run.start', { run: 2, rules: R.RULES_VERSION, t: 0 });
const c = playFight({ run: 2, fight: 1, room: 'kiln', form: null, stage: 0 }, { sentence: 'kiln', cfg: { hpR: 22 } }, mind('p', 3, 1), mind('r', 2, 0.4));
const firstKiln = R.Record.data.first.kiln.m;
check(firstKiln.replace(/[a-z]/g, '') === [].concat.apply([], a.thrown).join(''), 'a later visit does not touch the first time');

// ---- the ending's seat: a person (here a bot) drives r, the hood is a replay, and nothing of it is recorded
const before = store.m[R.Record.KEY];
function sitting(room, rise) {
  const hood = R.Replay.replayFor(R.Record.data, room, rise, { rules: String(R.RULES_VERSION), hand: F => R.Replay.mayThrow(F, 'p') });
  const out = playFight({ run: 3, fight: 1, room, form: 'seat', stage: 1 }, { cfg: { hpP: 14, hpR: 24 } }, F => hood.choose(F).k, mind('r', 3, 1), { seat: 'r' });
  return { hood, out };
}
const s0 = sitting('kiln', 0), s1 = sitting('kiln', 1);
check(s0.hood.pick.fallback === null && s0.hood.pick.from === 'first', 'rise 0 throws the first time in the room');
check(s1.hood.pick.fallback === null && s1.hood.pick.run === 2, 'rise 1 throws the latest time in the room');
const list0 = firstKiln.replace(/[a-z]/g, ''), got0 = s0.out.thrown[0].join('');
let same = 0; while (same < got0.length && same < list0.length && got0[same] === list0[same]) same++;
check(same >= Math.min(6, got0.length), 'the hood opens with the blows of the record (' + same + ' of ' + got0.length + ' in order)');
check(s0.out.thrown[0].every(k => 'SGF'.includes(k)), 'every replayed blow was legal');
check(store.m[R.Record.KEY] === before, 'a sitting in the Rival\'s seat leaves the record untouched');
check(R.Replay.replayFor(R.Record.data, 'feast', 0, {}).pick.fallback === 'earliest-any-room', 'a room never visited falls back and says so');

console.log('record of 2 runs: ' + store.m[R.Record.KEY].length + ' bytes');
console.log(checks + ' checks, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
