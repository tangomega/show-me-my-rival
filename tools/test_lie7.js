// SHOW ME MY RIVAL - checks for the one lie (src/game/lie7.js): every answer to every stance, both deaths, saving, and that no other fight has it.   node tools/test_lie7.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
for (const f of ['core/rng', 'core/save', 'text/strings', 'text/taunts', 'text/dossier', 'text/forge', 'text/karma', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/pages', 'game/altar', 'game/weigh7', 'game/lesson7', 'game/karma', 'game/forge', 'game/press7', 'game/red7', 'game/hunt7', 'game/lie7', 'game/knot7', 'game/echo7', 'game/heave7', 'game/shape7', 'game/things7', 'game/run']) require(path.join(src, f + '.js'));
const R = globalThis.RIVAL, C = R.Combat, A = R.Altar, H = R.Lie7, RUN = R.Run, M = ['S', 'G', 'F'];
const B = { S: 'G', G: 'F', F: 'S' }, LIE = { S: 'F', G: 'S', F: 'G' };      // written down here again: what beats a stance, and what it plays when that stance is the lie
let checks = 0, fails = 0; const seen = {};
const ok = (c, m) => { checks++; if (!c) { fails++; if (!seen[m]) { seen[m] = 1; console.log('FAIL ' + m); } } }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ': ' + JSON.stringify(a) + ' for ' + JSON.stringify(b)), ev = (r, t) => r.events.find(e => e.t === t), copy = o => JSON.parse(JSON.stringify(o));
const brain = R.Brain.create({}); brain.beginRun({ days: 0 });
function arrive(seed, blow, set) {
  const meta = RUN.defaultMeta(), rng = R.RNG.create(seed * 31 + 7), run = RUN.create(meta, { seed, now: 1 });
  RUN.UNLOCKS.forEach(u => { meta.unlocked[u.id] = true; });
  for (let n = 1; n <= 6; n++) {
    RUN.startDuel(run); run.duel.over = 'p'; run.duel.trial.way = R.Trials.byId[run.duel.trial.id].ways[(seed + n) % 2]; run.seg.kill = Array.isArray(blow) ? blow[n - 1] : blow; RUN.endDuel(run, meta, 'p', null);
    if (run.offer) { if (run.offer.doors) RUN.takeDoor(run, rng.pick(run.offer.doors)); let g = 0; while (run.offer && run.stage === 'bonfire' && g++ < 3) RUN.pick(run, rng.pick(run.offer.choices), meta); }
  }
  Object.assign(run, set || {}); RUN.startDuel(run); return { run, meta, rng };
}
function seal(run, rng) {
  const d = run.duel, cfg = RUN.cfg(run, d), pend = C.beginTurn(d); eq(pend, [], 'nothing happens between two turns');
  return A.seal(d, brain, { ctx: C.ctx(d), payoff: C.payoff(d), legalR: C.legal(d, 'r'), legalP: C.legal(d, 'p'), exploit: cfg.exploit, honestyBase: cfg.honesty, rng });
}
function play(run, meta, x, pm) {
  const d = run.duel, f = A.forecast(d, x.tell, pm, x.move);
  d.intel.honest = x.honest; d.intel.tell = x.tell; d.intel.pred = x.pred; const hp = [d.p.hp, d.r.hp], res = C.resolve(d, pm, x.move); RUN.record(run, meta, res, x);
  eq([f.p, f.r, f.over], [hp[0] - d.p.hp, hp[1] - d.r.hp, d.over], 'the forecast is what happens'); eq([hp[0] - d.p.hp, hp[1] - d.r.hp], [res.dmgP, res.dmgR], 'the result counts the same');
  ok(d.tension === 0 && !d.p.status.bleed && !d.r.status.bleed && !d.p.status.guardBroken && !d.r.status.guardBroken && d.altar.poise.p === 0 && d.altar.poise.r === 0, 'no tension, no wound, no broken guard, no bar'); ok(A.sane(d.altar), 'it can be stored');
  return res;
}
const answer = (tell, how) => how === 'believe' ? B[tell] : how === 'doubt' ? tell : M.find(m => m !== tell && m !== B[tell]);

// ---- nobody else has it
{
  for (const [b, set] of [['F', {}], ['S', { lie7: true }], ['G', { lie7: true }], ['S', { hunt7: true, lie7: true }], [['S', 'G', 'F', 'F', 'F', 'F'], { lie7: true }]]) {
    const { run } = arrive(3, b, set), d = run.duel; ok(!('lie' in d.altar), 'no lie fight: ' + b + JSON.stringify(set)); ok(RUN.phaseCount(run) > 1, 'and it has all its stages');
    const s = A.soul(d); ok(!s || !s.lie, 'and its screen shows none'); if (set.hunt7) ok(!!d.altar.hunt, 'the hunt is the hunt');
    const o = arrive(3, b, set.hunt7 ? { hunt7: true } : {}).run.duel; eq(d, o, 'the flag changes nothing there');
  }
  const { run } = arrive(3, 'F', {}); ok(!!run.duel.altar.liar && A.soul(run.duel).k === 'F' && run.duel.p.maxHp === run.pMaxHp, 'the deceitful route has its signs and your own health');
}
// ---- how it starts
const ats = {};
for (let s = 1; s <= 300; s++) {
  const { run } = arrive(s, 'F', { lie7: true }), d = run.duel, l = H.of(d); ats[l.at] = (ats[l.at] || 0) + 1;
  eq([d.p.hp, d.r.hp, d.p.boons, d.r.boons, d.p.status.fortify, d.r.status.fortify, d.pendingEvents], [30, 40, [], [], 0, 0, []], 'nothing from the fights before comes along');
  if (s > 8) continue;
  eq([d.p.hp, d.p.maxHp, d.r.hp, d.r.maxHp, d.p.boons, d.r.boons, d.tension, d.pendingEvents], [30, 30, 40, 40, [], [], 0, []], 'thirty against forty, and no cards');
  ok(!d.things && !d.mimic && RUN.phaseCount(run) === 1 && RUN.cfg(run, d).last && !RUN.cfg(run, d).cards.length, 'one stage, no things, no rule cards');
  eq(H.view(d), { step: 1, max: 10, cost: 4, kills: false, sure: false, b: 0, d: 0, let: 0, told: false, how: null, right: 0 }, 'what the screen may know'); eq(A.soul(d).lie, H.view(d), 'and the soul view has it');
  eq(arrive(s, 'F', { lie7: true }).run.duel, d, 'the same seed, the same fight');
}
eq(Object.keys(ats), ['5', '6', '7', '8', '9'], 'the lie comes after 5 to 9'); for (const k in ats) ok(ats[k] > 35, 'and after each of them about as often: ' + k + ' ' + ats[k]);
// ---- a true stance
for (const tell of M) for (const sure of [false, true]) for (const step of [1, 4, 10]) for (const how of ['believe', 'doubt', 'let']) {
  const { run, meta, rng } = arrive(5, 'F', { lie7: true }), d = run.duel, l = H.of(d); l.step = step; l.sure = sure; l.b = sure ? l.at : 0;      // even when it is due: certain is certain
  let x; do x = seal(run, rng); while (x.tell !== tell); ok(x.move === tell && x.honest && x.shown, 'a certain stance is true');
  const r = play(run, meta, x, answer(tell, how)), b0 = sure ? l.at : 0, empty = how === 'believe' && sure, n = [tell, how, sure, step].join(' ');
  const to = empty || how === 'let' ? step : how === 'believe' ? Math.min(10, step + 1) : Math.max(1, step - 1);
  eq([30 - d.p.hp, 40 - d.r.hp, l.step, l.b - b0, l.d, l.let, l.sure], [how === 'doubt' ? 2 : how === 'let' ? 4 : 0, how === 'believe' && !sure ? 3 : 0, to, how === 'believe' && !sure ? 1 : 0, +(how === 'doubt'), +(how === 'let'), how !== 'believe'], 'truth, ' + n);
  eq(ev(r, 'out'), { t: 'out', from: step, to, kind: empty ? 'empty' : how }, 'its event, ' + n); ok(!ev(r, 'lie') && !l.told && !d.over, 'the fight goes on'); eq(r.winner, how === 'believe' ? 'p' : how === 'let' ? 'r' : null, 'who won, ' + n);
}
// ---- the lie
for (const tell of M) for (const step of [1, 6, 7, 8, 10]) for (const how of ['believe', 'doubt', 'let']) {
  const { run, meta, rng } = arrive(6, 'F', { lie7: true }), d = run.duel, l = H.of(d); l.step = step; l.b = l.at; const v = H.view(d); ok(!('at' in v) && !('lie' in v) && !('doom' in v), 'the screen is not told');
  let x; do x = seal(run, rng); while (x.tell !== tell); eq([x.move, x.honest], [LIE[tell], false], 'the lie beats who believes it');
  const c = 4 * step, r = play(run, meta, x, answer(tell, how)), n = [tell, how, step].join(' '), dead = how === 'believe' && c >= 30; ok(v.kills === (c >= 30) && v.cost === c, 'the price on the screen');
  eq([d.p.hp, d.r.hp], [how === 'believe' ? Math.max(0, 30 - c) : 30, how === 'doubt' ? Math.max(1, 40 - c) : 40], 'the lie, ' + n);
  eq([l.told, l.how, d.over, l.caughtBy, l.right, l.d], [true, { believe: 'believed', doubt: 'caught', let: 'tied' }[how], dead ? 'r' : 'p', dead ? LIE[tell] : null, +(how === 'doubt'), +(how === 'doubt')], 'and what it leaves, ' + n);
  eq(ev(r, 'lie'), { t: 'lie', how: l.how, n: how === 'let' ? 0 : c }, 'its event, ' + n); ok(!ev(r, 'out'), 'and no step');
  RUN.endDuel(run, meta, d.over, null); eq(run.stage, dead ? 'dead' : 'won', 'and the run is over');
}
// ---- dead before the lie: by doubting, and by letting it come
for (const how of ['doubt', 'let']) {
  const { run, meta, rng } = arrive(9, 'F', { lie7: true }), d = run.duel; let n = 0, x;
  while (!d.over && n++ < 40) { x = seal(run, rng); ok(x.honest, 'nobody is lied to who never believed'); play(run, meta, x, answer(x.tell, how)); }
  const l = H.of(d); eq([d.over, d.p.hp, l.told, l.how, l.caughtBy, n], ['r', 0, false, null, x.move, how === 'doubt' ? 15 : 8], 'dead by ' + how); RUN.endDuel(run, meta, 'r', null); eq(run.stage, 'dead', 'the run is over');
}
// ---- whole random fights, stored and read back at every turn: exactly one lie, or none
const ends = {}; let long = 0;
for (let s = 1; s <= 400; s++) {
  let { run, meta, rng } = arrive(s, 'F', { lie7: true }), n = 0, lies = 0, b = 0, sure = false; const at = H.of(run.duel).at;
  while (!run.duel.over && n++ < 80) {
    if (s <= 60) { R.Save.init(null); R.Save.data.run = run; R.Save.data.meta = meta; R.Save.commit(); const was = copy(run.duel); R.Save.init(null); run = R.Save.data.run; meta = R.Save.data.meta; const o = RUN.repairRun(run, meta); ok(!o.restart && !o.redrawn, 'read back as it was'); eq(run.duel, was, 'nothing is lost by storing it'); ok(run.lie7 && RUN.phaseCount(run) === 1, 'and it is still that fight'); }
    const x = seal(run, rng); ok(x.honest === !(b >= at && !sure), 'the lie comes when it is due, and only then'); if (!x.honest) lies++;
    const how = ['believe', 'believe', 'doubt', 'let'][rng.int(s % 2 ? 3 : 4)]; play(run, meta, x, answer(x.tell, how)); if (how === 'believe') { if (!sure) b++; sure = false; } else sure = true;
  }
  const d = run.duel, l = H.of(d); ok(!!d.over, 'it ends'); ok(lies === (l.told ? 1 : 0), 'it lies exactly once, or it still owes you one'); long = Math.max(long, n); const k = d.over + ' ' + l.how; ends[k] = (ends[k] || 0) + 1;
}
ok(ends['p caught'] && ends['p believed'] && ends['r believed'] && ends['r null'], 'all of the ends were there');
// ---- damaged saves
{ const l = H.of(arrive(2, 'F', { lie7: true }).run.duel); for (const [k, v] of [['step', 0], ['step', 11], ['at', -1], ['at', 10], ['max', 9], ['b', 'x'], ['sure', 1], ['how', 'no'], ['how', 'caught'], ['caughtBy', 'X'], ['right', 2]]) ok(!H.sane(Object.assign(copy(l), { [k]: v })), 'not sane: ' + k + ' ' + v); ok(H.sane(copy(l)), 'sane');
  const { run, meta } = arrive(2, 'F', { lie7: true }); run.duel.altar.lie.step = 99; ok(RUN.repairRun(run, meta).restart, 'a broken one is fought again'); RUN.startDuel(run); ok(H.of(run.duel).step === 1, 'from the start'); }
// ---- the direct starts
{
  H.jump = { at: 0, step: 6 }; const { run, meta, rng } = arrive(4, 'F', { lie7: true }); H.jump = null; const x = seal(run, rng); ok(!x.honest && H.view(run.duel).cost === 24, 'jump: the lie at once'); play(run, meta, x, B[x.tell]); eq([run.duel.p.hp, run.duel.over], [6, 'p'], 'and with thirty you live');
  for (const k of M) for (const pm of M) { H.kill = k; const g = arrive(4, 'F', { lie7: true }); H.kill = null; const y = seal(g.run, g.rng); eq(y.move, k, 'kill: its move'); play(g.run, g.meta, y, pm); eq([g.run.duel.over, H.of(g.run.duel).caughtBy, H.of(g.run.duel).how], ['r', k, 'believed'], 'kill by ' + k + ', whatever you play'); }
  ok(!('doom' in H.of(arrive(4, 'F', { lie7: true }).run.duel)), 'and never in the game');
}
// ---- the words
{
  const T = R.Text.karma.oneLie; eq([T.end(true, 7, 1).big, T.end(true, 7, 1).small], [['IT LIED TO YOU ONCE.', 'YOU DOUBTED IT 7 TIMES.'], '6 OF THOSE WERE THE TRUTH.'], 'the last screen'); ok(typeof R.Text.karma.lie === 'string', 'the word of the merciful route is still there'); eq(T.end(false, 7, 0).big, ['IT NEVER LIED TO YOU.', 'YOU DOUBTED IT 7 TIMES.', 'IT STILL OWES YOU ONE.'], 'and the other'); eq(T.end(true, 2, 1).small, '1 OF THOSE WAS THE TRUTH.', 'one of two');
}
console.log((fails ? 'test_lie7: ' + fails + ' of ' + checks + ' FAILED' : 'test_lie7: all ' + checks + ' checks passed') + '. Ends ' + JSON.stringify(ends) + ', longest ' + long); process.exit(fails ? 1 : 0);
