// SHOW ME MY RIVAL - checks for karma (src/game/karma.js, KARMA.md): what each ending makes of the seventh fight.
//   node tools/test_karma.js     exit 1 on failure
'use strict';
const path = require('path');
['core/rng', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/altar', 'game/karma', 'game/forge', 'game/press7', 'game/run'].forEach(f => require(path.join(__dirname, '..', 'src', f + '.js')));
const R = globalThis.RIVAL, C = R.Combat, A = R.Altar, K = R.Karma, RUN = R.Run, M = ['S', 'G', 'F'], ANSWER = { S: 'G', G: 'F', F: 'S' }, J = JSON.stringify;
let checks = 0, fails = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; if (fails < 40) console.log('FAIL ' + m); } }, eq = (a, b, m) => ok(J(a) === J(b), m + ': got ' + J(a) + ', want ' + J(b));
// 'SgfB..': one letter per fight, a small one with its challenge met
const scars = s => s.split('').map((c, i) => { const id = R.Trials.IDS[i]; return { n: i + 1, blow: c.toUpperCase(), room: id, way: R.Trials.byId[id].ways[c === c.toLowerCase() ? 0 : 1] }; });
function at7(s, k, seed) { const meta = RUN.defaultMeta(), run = RUN.create(meta, { seed: seed || 5, now: 1 }); run.scars = scars(s); run.kills = run.scars.map(c => c.blow); run.duelN = 7; RUN.startDuel(run); if (k > 1) { run.duel.over = 'p'; RUN.startPhase(run, k, { finish: 'S' }); } return run; }
const seal = (d, br, rng) => A.seal(d, br, { ctx: C.ctx(d), payoff: C.payoff(d), legalR: C.legal(d, 'r'), legalP: C.legal(d, 'p'), exploit: 0.8, honestyBase: 0.4, rng: rng });

console.log('== 1. which stages the endings call');
{
  const all = new Set(), W = 'SGFB';
  for (let n = 0; n < 4096; n++) {
    const s = [0, 1, 2, 3, 4, 5].map(i => W[(n >> (2 * i)) & 3]).join(''), f = K.form(scars(s)); all.add(f.join());
    ok(f[1] === K.STAGE[s[1]] && f[2] === (s[1] === s[4] ? K.TWICE : K.STAGE[s[4]]) && f[1] !== f[2], 'form of ' + s);
    // the promise: another ending of fight 5 alone always gives another third stage, and never touches the second
    for (const b of W) if (b !== s[4]) { const g = K.form(scars(s.slice(0, 4) + b + s[5])); ok(g[2] !== f[2] && g[1] === f[1], 'fight 5 alone changes stage 3: ' + s + ' / ' + b); }
  }
  eq(all.size, 16, 'sixteen middles');
  eq([K.stage(scars('S'), 2), K.stage(scars('SG'), 2), K.stage(scars('SG'), 3), K.form(scars('SGFSF'))], [null, 6, null, [1, 6, 7, 4]], 'nothing is said before its fight is won');
  eq([K.form(null), K.recital(scars('SGFSG')), K.cause([], 2)], [null, null, null], 'and nothing from nothing');
  eq(K.cause(scars('SGFSgB'), 3), { n: 5, blow: 'G', room: 'wake', met: true, twice: true }, 'the ending that called it');
  const run = at7('SGFSFB', 1); eq([run.form7, RUN.omen(run), RUN.cause7(run, 2).n, RUN.cause7(run, 3).n, RUN.cause7(run, 4)], [[1, 6, 7, 4], 7, 2, 5, null], 'on the run');
  run.form7 = [1, 2, 5, 4]; eq([RUN.cause7(run, 2), RUN.cause7(run, 3)], [null, null], 'a stage no ending called names none');
}
console.log('== 2. a challenge met makes its stage fiercer');
for (const [c, id] of [['s', 5], ['g', 6], ['f', 7], ['b', 2]]) {
  const plain = at7('S' + c.toUpperCase() + 'FS' + (c === 's' ? 'G' : 'S') + 'B', 2), met = at7('S' + c + 'FS' + (c === 's' ? 'G' : 'S') + 'B', 2), a = plain.duel.altar, b = met.duel.altar;
  eq([a.act, a.fierce, b.act, b.fierce], [id, false, id, true], 'stage ' + id);
  ok(A.sane(b) && RUN.cfg(met, met.duel).cards.indexOf('fierce_' + id) >= 0 && RUN.cfg(plain, plain.duel).cards.indexOf('fierce_' + id) < 0, 'and a card says so');
  eq(['TOLL_X', 'LATE', 'HEAVY', 'GRAB'].map(k => A.tuned(met.duel, k)), ['TOLL_X', 'LATE', 'HEAVY', 'GRAB'].map(k => K.TUNE[k]), 'its numbers');
  if (id === 6) eq([a.bet.stake, b.bet.stake], [1, K.TUNE.STAKE], 'the stake');
}
{ const t = at7('SGFSgB', 3); eq([t.duel.altar.act, t.duel.altar.fierce, t.duel.altar.grab], [3, true, K.TUNE.GRAB], 'the Thief too'); }
{ const meta = RUN.defaultMeta(), gain = way => { const run = RUN.create(meta, { seed: 3, now: 1 }); RUN.startDuel(run); run.duel.over = 'p'; run.duel.trial.way = way; run.seg.kill = 'S'; const was = run.pMaxHp; RUN.endDuel(run, meta, 'p', null); return run.pMaxHp - was; }; eq([gain('doors'), gain('blood')], [K.TUNE.GIFT, 0], 'and gives max HP at once'); }

console.log('== 3. the recital');
let turns = 0;
for (let n = 0; n < 240; n++) {
  const rng = R.RNG.create(900 + n), s = [0, 0, 0, 0, 0, 0].map(() => rng.pick('SGFBsgfb'.split(''))).join(''), run = at7(s, 4, n + 1), skill = n % 4, br = R.Brain.create({}); let d = run.duel;
  d.p.hp = d.p.maxHp = 60;
  eq(RUN.cfg(run, d).cards, ['recital'], 'one card'); const hp = d.r.hp, wheel = J(d.altar.wheel), owed = d.altar.owed; let right = 0;
  for (let i = 0; i < 6; i++) {
    d = run.duel = JSON.parse(J(d)); ok(A.sane(d.altar), 'a reload is fine');
    C.beginTurn(d); const p = A.play(d), c = s[i], b = c.toUpperCase(), legal = C.legal(d, 'r');
    eq([p.i, p.n, p.met, p.back, Object.keys(p).join()], [i, i + 1, c !== b, b === 'B', 'i,of,n,room,met,back'], 'what it says');
    ok(A.wheel(d) === null && !A.known(d).n && A.habitMove(d) === null && !A.tolls(d) && A.betOn(d) === null && A.mind(d, { pred: { S: 1, G: 0, F: 0 } }) === null, 'no other rule meanwhile');
    const x = seal(d, br, rng), set = b !== 'B' && legal.indexOf(b) >= 0;
    if (set) ok(x.move === b && x.shown === (c !== b) && x.tell === (x.shown ? b : x.tell), 'the blow of ending ' + (i + 1) + ' in ' + s); else ok(x.shown && x.honest && x.tell === x.move, 'where you turned your back, a true stance');
    const lp = C.legal(d, 'p'), want = ANSWER[x.move], pm = skill && lp.indexOf(want) >= 0 ? want : rng.pick(lp), r = C.resolve(d, pm, x.move); turns++;
    if (r.winner === 'p') { right++; eq(r.dmgR, K.TUNE.RIGHT, 'a right answer'); } eq(r.play, { n: i + 1, right: r.winner === 'p' }, 'res.play');
    const e = r.events.filter(q => q.t === 'played')[0]; ok(!!e === (i === 5), 'it ends after six'); if (e) eq([e.n, e.all], [right, right === 6], 'the count');
    ok(!d.over, 'nobody falls to it');
  }
  ok(d.altar.play === null && A.wheel(d) && J(d.altar.wheel) === wheel && d.altar.owed === owed && d.r.hp >= hp - 6 * K.TUNE.RIGHT - 2, 'then the fight begins as it would have');
  C.beginTurn(d); ok(RUN.tell(run, d, null).indexOf('open_mind') >= 0, 'and its own cards come');
}
{ const run = at7('SGFSFB', 4); run.scars.length = 0; RUN.startPhase(run, 4, { rebuild: true }); eq([run.duel.altar.play, RUN.cfg(run, run.duel).cards], [null, ['open_mind', 'returns']], 'without six endings the last stage is as before'); }
console.log('  ' + turns + ' turns');
console.log('test_karma: ' + (fails ? 'FAILED ' + fails + ' of ' : 'ALL PASS - ') + checks + ' checks'); process.exitCode = fails ? 1 : 0;
