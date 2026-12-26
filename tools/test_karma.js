// SHOW ME MY RIVAL - checks for karma (src/game/karma.js, KARMA.md): what each ending makes of the seventh fight.
//   node tools/test_karma.js     exit 1 on failure
'use strict';
const path = require('path');
['core/rng', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/pages', 'game/altar', 'game/weigh7', 'game/lesson7', 'game/karma', 'game/forge', 'game/press7', 'game/red7', 'game/hunt7', 'game/lie7', 'game/knot7', 'game/echo7', 'game/heave7', 'game/shape7', 'game/run'].forEach(f => require(path.join(__dirname, '..', 'src', f + '.js')));
const R = globalThis.RIVAL, C = R.Combat, A = R.Altar, K = R.Karma, RUN = R.Run, M = ['S', 'G', 'F'], ANSWER = { S: 'G', G: 'F', F: 'S' }, J = JSON.stringify;
let checks = 0, fails = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; if (fails < 40) console.log('FAIL ' + m); } }, eq = (a, b, m) => ok(J(a) === J(b), m + ': got ' + J(a) + ', want ' + J(b));
// 'SgfB..': one letter per fight, a small one with its challenge met
const scars = s => s.split('').map((c, i) => { const id = R.Trials.IDS[i]; return { n: i + 1, blow: c.toUpperCase(), room: id, way: R.Trials.byId[id].ways[c === c.toLowerCase() ? 0 : 1] }; });
function at7(s, k, seed) { const meta = RUN.defaultMeta(), run = RUN.create(meta, { seed: seed || 5, now: 1 }); run.scars = scars(s); run.kills = run.scars.map(c => c.blow); run.duelN = 7; RUN.startDuel(run); if (k > 1) { run.duel.over = 'p'; RUN.startPhase(run, k, { finish: 'S' }); } return run; }
const seal = (d, br, rng) => A.seal(d, br, { ctx: C.ctx(d), payoff: C.payoff(d), legalR: C.legal(d, 'r'), legalP: C.legal(d, 'p'), exploit: 0.8, honestyBase: 0.4, rng: rng });

console.log('== 1. every ending sets a piece of its own');
{
  const all = new Set(), sigs = {}, W = 'SGF';
  // all a seventh fight is made of, without the wheel (that is the endings themselves)
  const sig = run => { const d = run.duel, c = RUN.cfg(run, d), four = RUN.startPhase(Object.assign(at7(run.scars.map(x => x.blow).join(''), 3)), RUN.phaseCount(run), { rebuild: true }); return J([run.form7, run.lead7, d.altar.soul, four.altar.rule, c.honesty, d.p.boons, d.r.boons, d.p.counters, d.r.counters]); };
  for (let n = 0; n < 729; n++) {
    const s = [0, 1, 2, 3, 4, 5].map(i => W[Math.floor(n / Math.pow(3, i)) % 3]).join(''), f = K.form(scars(s)); all.add(f.join());
    const want = []; for (const b of s[1] + s[2] + s[4] + s[3]) want.push(K.placeOf(b, want));
    if (/^(.)\1{5}$/.test(s)) { eq(f, { S: [1, 5, 2, 3, 4], G: [1, 6, 2, 3, 4], F: [1, 7, 3, 2, 4] }[s[0]], 'a pure route has five stages of its own'); sigs[s] = sig(at7(s, 1)); continue; }
    eq(f, [s[0] === 'S' ? 8 : 1, want[2], want[3], want[1], want[0], 4], 'form of ' + s); eq(new Set(f).size, 6, 'no place twice');
    for (const b of W) if (b !== s[4]) { const g = K.form(scars(s.slice(0, 4) + b + s[5])); ok(g[1] !== f[1] && (K.pure(scars(s.slice(0, 4) + b + s[5])) || g[3] === f[3] && g[4] === f[4]), 'fight 5 changes stage 2, and leaves 4 and 5: ' + s + ' / ' + b); }
    sigs[s] = sig(at7(s, 1));
  }
  eq(all.size, 2 * new Set([...all].filter(f => f[0] === '1' && f.split(',').length === 6).map(f => f.slice(2))).size + 3, 'the same middles under two openings, and the three pure ones'); console.log('  ' + all.size + ' orders of the places');
  let same = 0; for (const s in sigs) for (let i = 0; i < 6; i++) for (const b of W) if (b !== s[i] && sigs[s.slice(0, i) + b + s.slice(i + 1)] === sigs[s]) { if (!same++) console.log('  the same fight: ' + s + ' with fight ' + (i + 1) + ' ended ' + b); }
  eq(same, 0, 'another ending in any one fight is another seventh fight'); eq(new Set(Object.values(sigs)).size, 729, 'and no two runs share one');
  eq([K.stage(scars('S'), 5), K.stage(scars('SG'), 5), K.stage(scars('SG'), 4), K.form(scars('SGFS')), K.form(scars('SGFSF')), K.stage(scars('SG'), 4, 5)], [null, 6, null, null, [8, 11, 3, 7, 6, 4], 6], 'nothing is said before its fight is won');
  eq([K.form(null), K.recital(scars('SGFSG')), K.cause([], 2)], [null, null, null], 'and nothing from nothing');
  eq(K.cause(scars('SGFSgB'), 2), { n: 5, blow: 'G', room: 'wake', met: true, betrayed: false, twice: true }, 'the ending that called it');
  const run = at7('SGFSFB', 1); eq([run.form7, RUN.omen(run), RUN.cause7(run, 2).n, RUN.cause7(run, 3).n, RUN.cause7(run, 4).n, RUN.cause7(run, 5).n, RUN.cause7(run, 6).n], [[8, 11, 3, 7, 6, 4], 11, 5, 4, 3, 2, 6], 'on the run');
  run.form7 = [8, 3, 7, 6, 4]; eq([2, 3, 4, 5].map(k => RUN.cause7(run, k).n), [5, 3, 2, 6], 'a stored fight of five stages keeps them, and their causes');
  run.form7 = [1, 2, 5, 4]; eq([RUN.cause7(run, 2), RUN.cause7(run, 3)], [null, null], 'a stage no ending called names none');
}
console.log('== 2. a challenge met makes its stage fiercer');
for (const [c, id] of [['s', 5], ['g', 6], ['f', 7]]) {
  const plain = at7('S' + c.toUpperCase() + 'FS' + (c === 's' ? 'G' : 'S') + 'B', 5), met = at7('S' + c + 'FS' + (c === 's' ? 'G' : 'S') + 'B', 5), a = plain.duel.altar, b = met.duel.altar;
  eq([a.act, a.fierce, b.act, b.fierce], [id, false, id, true], 'stage ' + id);
  ok(A.sane(b) && RUN.cfg(met, met.duel).cards.indexOf('fierce_' + id) >= 0 && RUN.cfg(plain, plain.duel).cards.indexOf('fierce_' + id) < 0, 'and a card says so');
  eq(['TOLL_X', 'LATE', 'HEAVY', 'GRAB'].map(k => A.tuned(met.duel, k)), ['TOLL_X', 'LATE', 'HEAVY', 'GRAB'].map(k => K.TUNE[k]), 'its numbers');
  if (id === 6) eq([a.bet.stake, b.bet.stake], [1, K.TUNE.STAKE], 'the stake');
}
{ const t = at7('SGSSsB', 2); eq([t.duel.altar.act, t.duel.altar.fierce, t.duel.altar.grab], [3, true, K.TUNE.GRAB], 'the Thief too'); }
{ const meta = RUN.defaultMeta(), gain = way => { const run = RUN.create(meta, { seed: 3, now: 1 }); RUN.startDuel(run); run.duel.over = 'p'; run.duel.trial.way = way; run.seg.kill = 'S'; const was = run.pMaxHp; RUN.endDuel(run, meta, 'p', null); return run.pMaxHp - was; }; eq([gain('doors'), gain('blood')], [K.TUNE.GIFT, 0], 'and gives max HP at once'); }

console.log('== 3. the recital');
let turns = 0;
for (let n = 0; n < 240; n++) {
  const rng = R.RNG.create(900 + n), s = [0, 0, 0, 0, 0, 0].map(() => rng.pick('SGFBsgfb'.split(''))).join(''), run = at7(s, 6, n + 1), skill = n % 4, br = R.Brain.create({}); let d = run.duel;
  d.p.hp = d.p.maxHp = 60;
  eq(RUN.cfg(run, d).cards, ['recital'], 'one card'); const hp = d.r.hp, wheel = J(d.altar.wheel), owed = d.altar.owed, five = s[4].toUpperCase(), order = five === 'G' ? [3, 4, 5] : five === 'F' ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5], mine = { p: { S: 0, G: 0, F: 0 }, r: { S: 0, G: 0, F: 0 } }; let right = 0, round = 0;
  eq(d.altar.play.grim, five === 'S', 'grim after a ruthless fifth');
  for (let i = 0; i < order.length; i++) {
    d = run.duel = JSON.parse(J(d)); ok(A.sane(d.altar), 'a reload is fine');
    C.beginTurn(d); const p = A.play(d), c = s[order[i]], b = p.turned ? R.LOSES_TO[R.LOSES_TO[c.toUpperCase()]] : c.toUpperCase(), legal = C.legal(d, 'r'); if (p.turned) round++;
    eq([p.i, p.of, p.n, p.met, p.back, p.grim, Object.keys(p).join()], [i, order.length, order[i] + 1, c !== c.toUpperCase(), b === 'B', five === 'S' ? i - right : 0, 'i,of,n,room,met,turned,back,grim'], 'what it says');
    ok(A.wheel(d) === null && !A.known(d).n && A.habitMove(d) === null && !A.tolls(d) && A.betOn(d) === null && A.mind(d, { pred: { S: 1, G: 0, F: 0 } }) === null, 'no other rule meanwhile');
    const x = seal(d, br, rng), set = b !== 'B' && legal.indexOf(b) >= 0;
    if (set) ok(x.move === b && x.shown === (c !== c.toUpperCase() && !d.altar.places), 'the blow of ending ' + (i + 1) + ' in ' + s); else ok(x.shown && x.honest && x.tell === x.move, 'where you turned your back, a true stance');
    const lp = C.legal(d, 'p'), want = ANSWER[x.move], pm = skill && lp.indexOf(want) >= 0 ? want : rng.pick(lp), r = C.resolve(d, pm, x.move); turns++;
    if (r.winner === 'p') ok(r.dmgR === (set && b === 'S' ? A.TUNE.BACK_S : K.TUNE.RIGHT) || d.r.hp * 3 <= d.r.maxHp + 3 && r.dmgR === 1, 'a right answer'); const fine = r.winner !== 'r' || b === 'B'; if (fine) right++; eq([r.play.n, r.play.right, r.play.blade], [order[i] + 1, fine, r.winner || undefined], 'res.play'); if (b !== 'B' && r.winner) mine[r.winner][b] += c !== c.toUpperCase() ? 2 : 1; eq(A.blades(d), mine, 'whose blade it is now');
    const e = r.events.filter(q => q.t === 'played')[0]; ok(!!e === (i === order.length - 1), 'it ends after the last'); if (e) eq(round, order.slice(1).some(o => s[o].toUpperCase() !== 'B') ? 1 : 0, 'one of them is turned round, the first time too'); if (e) eq([e.n, e.all], [right, right === order.length], 'the count');
    ok(!d.over, 'nobody falls to it');
  }
  ok(d.altar.play === null && A.wheel(d) && J(d.altar.wheel) === wheel && d.altar.owed === owed && d.r.hp * 3 >= d.r.maxHp - 6, 'then the fight begins as it would have');
  C.beginTurn(d); { const lean = K.trait(run.scars); eq(d.altar.trait, lean, 'the last stage is what most of the six were'); ok(RUN.tell(run, d, null).indexOf(lean ? 'lean_' + lean : 'open_mind') >= 0, 'and its own cards come'); }
}
{ // the last part: half his health gone and the returned rule seen, every place comes back, one an exchange; nothing but a landed blow ends it, and not before all are there
  const all = [2, 3, 5, 6, 7, 11, 12]; let ended = 0;
  for (let n = 0; n < 160; n++) {
    const rng = R.RNG.create(4000 + n), run = at7(['SGFSGF', 'GGGSGF', 'SSSGSS', 'FFGFFS'][n % 4], 6, n + 1), br = R.Brain.create({}); let d = run.duel, seen = 0, due = null, caught = 0;
    d.p.hp = d.p.maxHp = 300;
    for (let t = 0; t < 200 && !d.over; t++) {
      d = run.duel = JSON.parse(J(d)); ok(A.sane(d.altar), 'a reload is fine'); const ev = C.beginTurn(d), x = A.all(d);
      if (x && !seen++) { ok(d.r.hp * 2 <= d.r.maxHp && ev.some(e => e.t === 'all') && x.on.length === 1, 'it begins at half, with one'); due = d.altar.places.length - 1; ok(due >= 3 && d.altar.places.every(p => all.indexOf(p) >= 0), 'the places of this run'); }
      if (!x) ok(!d.altar.play || !seen, 'no going back');
      if (x) { eq(x.due, due, 'one more every turn'); ok(!d.altar.str && !d.altar.bet && !A.tolls(d) && !A.known(d).n && A.habitMove(d) === null && A.five(d.altar) === null, 'the other rules rest'); }
      const s = seal(d, br, rng), lp = C.legal(d, 'p'), pm = rng.next() < 0.5 && lp.indexOf(ANSWER[s.move]) >= 0 ? ANSWER[s.move] : rng.pick(lp), hp = d.r.hp, f = A.forecast(d, null, pm, s.move), res = C.resolve(d, pm, s.move);
      eq(f.over, d.over, 'the buttons know');
      if (!x) ok(hp * 3 <= d.r.maxHp + 2 ? hp - d.r.hp <= 3 : d.r.hp * 3 >= d.r.maxHp - 6, 'hardly under a third before ' + J([hp, d.r.hp, d.r.maxHp])); if (x && due) { ok(!d.over || caught, 'not before all are there, unless he was caught once'); due--; } if (res.events.some(e => e.t === 'brink')) { ok(!caught && (!x || d.r.hp === 1), 'once in the whole stage'); caught = 1; }
      if (d.over) { ended++; ok(d.over === 'p' && res.winner === 'p' && !res.finish && x && (!x.due || caught) && hp > 0, 'only a blow you landed ends it ' + J([d.over, res.winner, res.finish])); }
    }
    ok(d.over, 'it ends');
  }
  ok(ended > 150, 'the last part was played ' + ended);
}
{ const run = at7('SGFSFB', 6); run.scars.length = 0; RUN.startPhase(run, 6, { rebuild: true }); eq([run.duel.altar.play, RUN.cfg(run, run.duel).cards], [null, ['open_mind', 'returns']], 'without six endings the last stage is as before'); }
console.log('  ' + turns + ' turns');

{ const M = l => { const m = K.mood(l.split('').map(b => ({ blow: b }))); return String(m.lean) + m.n; };
    eq(M(''), 'null0', 'no past before the first ending'); eq(M('SSSSS'), 'S5', 'five kills'); eq(M('SGGS'), 'S2', 'a tie goes to the later one'); eq(M('SSG'), 'S2', 'most, not latest'); eq(M('BB'), 'null0', 'an unknown ending has no character'); }

console.log('== 4. the three pure routes');
{
  const T = K.TUNE, br = () => R.Brain.create({}), go = (k, st) => { const run = at7(k.repeat(6), 1); for (let q = 2; q <= st; q++) { run.duel.over = 'p'; RUN.startPhase(run, q, { finish: k }); } return run; };
  const turn = (d, pm, rm, honest, tell) => { C.beginTurn(d); if (honest !== undefined) d.intel = { honest: honest, tell: tell }; return C.resolve(d, pm, rm, { unchecked: true }); };
  for (const k of M) for (let st = 1; st <= 5; st++) {
    const run = go(k, st), a = run.duel.altar; eq([a.soul, a.stage, a.wheel, a.owed, a.habit, a.play, A.sane(a)], [k, st, null, 0, null, null, true], 'route ' + k + st); eq(RUN.cfg(run, run.duel).cards, K.CARDS[k][st], 'and its cards');
  }
  ok(M.every(k => at7(k.repeat(5) + (k === 'S' ? 'G' : 'S'), 1).duel.altar.soul === null), 'five of a kind are not a route');
  // ruthless: his row and yours
  { const d = go('S', 1).duel; d.p.hp = d.p.maxHp = d.r.hp = d.r.maxHp = 60; turn(d, 'S', 'G'); turn(d, 'S', 'G'); eq([d.altar.rage, d.altar.fury], [2, 0], 'his row grows'); d.p.hp = 40; turn(d, 'G', 'S'); eq([d.altar.rage, d.altar.fury, d.p.hp], [0, 1, 40], 'one hit of yours ends it'); d.p.status.guardBroken = 0; turn(d, 'G', 'S'); eq(d.p.hp, 40 + T.FEED, 'the second in a row feeds you'); }
  // merciful: words
  { const d = go('G', 1).duel, w = (m, pm, rm) => { d.p.status.fortify = 0; d.p.hp = d.p.maxHp = 60; d.r.hp = d.r.maxHp = 30; d.p.status.guardBroken = d.r.status.guardBroken = 0; d.p.status.sealed = { S: 0, G: 0, F: 0 }; C.beginTurn(d); ok(A.give(d, m) && !A.give(d, 'S'), 'a word is given once'); return C.resolve(d, pm, rm, { unchecked: true }); };
    let x, r = w('S', 'S', 'G'); eq(d.altar.trust, T.PAID, 'a word kept at a cost'); r = w('G', 'G', 'S'); eq(d.altar.trust, T.PAID + T.KEPT, 'a word kept'); ok(r.dmgR <= T.PROMISED, 'a promised blow is a light one'); eq(d.altar.word, null, 'the next turn asks again');
    x = d.altar.trust; r = w('S', 'F', 'S'); eq(d.altar.trust, Math.floor(x / 2), 'a broken word costs half the trust'); ok(r.events.some(e => e.t === 'broken_word') && d.p.hp <= 60 - T.BROKEN, 'costs health'); d.altar.trust = 3; r = w('F', 'G', 'G'); eq([d.altar.trust, r.events.some(e => e.t === 'spared')], [3, true], 'a lie that spares him is forgiven');
    d.altar.trust = d.altar.need - 1; r = w('G', 'G', 'G'); eq([d.over, r.finish, d.altar.slain], ['p', 'trust', false], 'full trust ends the stage'); }
  { const run = go('G', 1), d = run.duel; d.p.hp = 40; d.r.hp = 1; d.r.status.fortify = 0; d.r.counters.grudge_G = 0; C.beginTurn(d); A.give(d, 'S'); C.resolve(d, 'S', 'F', { unchecked: true }); eq([d.over, d.r.hp, d.altar.back], [null, 1, true], 'once a night a word kept stops short of its life'); C.beginTurn(d); A.give(d, 'S'); C.resolve(d, 'S', 'F', { unchecked: true }); eq([d.over, d.altar.slain], ['p', true], 'he can die of it'); d.p.hp = 9; RUN.startPhase(run, 2, { finish: 'S' }); eq([run.broke7, run.duel.altar.soul, run.duel.p.hp], [true, null, 9], 'then it is a fight like any other, and nothing heals you'); ok(run.duel.r.hp === run.duel.r.maxHp && run.duel.r.hp > d.r.maxHp && run.duel.r.hp > T.BETRAYED, 'what comes for you is whole: ' + run.duel.r.hp + ' of ' + run.duel.r.maxHp); }
  // deceitful: the sign never comes with the truth, and he dies twice
  { const rng = R.RNG.create(77); let lies = 0, shown = 0, bad = 0, n = 0;
    for (const st of [1, 2, 3]) { const d = go('F', st).duel, b = br(); if (st === 3) d.altar.stage = 2; eq(d.altar.liar.all.length, T.SIGNS[st], 'signs of stage ' + st); for (let i = 0; i < 400; i++) { d.altar.liar.now = null; d.turn = 2 + i; const x = seal(d, b, rng), it = d.altar.liar.now.indexOf(d.altar.liar.it) >= 0; n++; if (!x.honest) { lies++; if (it) shown++; } else if (it) bad++; } }
    eq(bad, 0, 'the true sign never comes with a true stance'); ok(lies / n > 0.45 && lies / n < 0.7 && shown / lies > 0.7, 'he lies ' + lies + ' of ' + n + ', signed ' + shown);
    const d = go('F', 2).duel; d.altar.feign = 1; d.altar.half = 1; d.p.hp = d.p.maxHp = 60; d.r.hp = 1; let r = turn(d, 'S', 'F', true, 'F'); eq([d.over, r.feigned, d.r.hp], [null, true, T.FEIGN], 'the first death is pretended'); d.r.hp = 1; d.r.status.guardBroken = 0; r = turn(d, 'G', 'S', true, 'S'); eq(d.over, 'p', 'the second is not'); }
  { const cost = (tell, pm, rm) => { const d = go('F', 1).duel; d.p.hp = d.p.maxHp = 40; turn(d, pm, rm, tell === rm, tell); return 40 - d.p.hp; }, x = T.CLASH_F[1]; eq([cost('S', 'S', 'S'), cost('S', 'F', 'F'), cost('S', 'G', 'G')], [x, x, x], 'no clash is free unless the signs prove the lie'); }
  // the fifth stages. Ruthless: one life for two
  { const d = go('S', T.SHARED).duel; d.p.hp = 10; d.r.hp = 10; d.p.maxHp = d.r.maxHp = 60; d.p.status.fortify = d.r.status.fortify = 0; let r = turn(d, 'S', 'F'); ok(r.dmgR > 0, 'a hit'); eq([d.p.hp, d.r.hp], [10 + r.dmgR, 10 - r.dmgR], 'what he loses is yours'); const a = d.p.hp, b = d.r.hp; r = turn(d, 'S', 'G'); eq([d.p.hp, d.r.hp], [a - r.dmgP, b + r.dmgP], 'and what you lose is his'); }
  // merciful: it bleeds, and a kept Guard binds it
  { const t = (pm, rm, word, hp) => { const d = go('G', T.BLEEDS).duel; d.p.hp = d.p.maxHp = 60; d.r.hp = hp; d.r.status.fortify = 0; C.beginTurn(d); A.give(d, word); C.resolve(d, pm, rm, { unchecked: true }); return [d.r.hp, d.over, d.altar.slain]; };
    eq(t('S', 'S', 'S', 5), [4, null, false], 'one health a turn'); eq(t('G', 'G', 'G', 3), [3 + T.BIND, null, false], 'a kept Guard binds the wound'); eq(t('G', 'F', 'G', 3)[0], 3 + T.BIND, 'also when it hurts you'); eq(t('S', 'S', 'S', 1), [0, 'p', true], 'and it can die of it'); }
  // deceitful: the stance is yours
  { const rng = R.RNG.create(5), n = { T: 0, L: 0, D: 0 }; for (let i = 0; i < 3000; i++) { const d = go('F', T.BLUFF).duel; C.beginTurn(d); ok(A.give(d, 'S'), 'a stance is shown'); const x = seal(d, br(), rng); ok(!x.shown, 'he shows none'); n[A.bluff('S', M.filter(m => R.LOSES_TO[m] === x.move)[0])]++; }
    M.forEach((m, i) => { const k = 'TLD'[i]; ok(Math.abs(n[k] / 3000 - T.GUESS[k]) < 0.04, 'he expects ' + k + ' as often as the bar says: ' + n[k]); });
    const d = go('F', T.BLUFF).duel; d.p.hp = d.p.maxHp = d.r.hp = d.r.maxHp = 60; C.beginTurn(d); A.give(d, 'S'); const r = C.resolve(d, 'F', 'G', { unchecked: true }); ok(r.bought && d.altar.guess.L > T.GUESS.L && d.altar.word === null, 'a lie believed hits harder, and he learns'); ok(Math.abs(d.altar.guess.T + d.altar.guess.L + d.altar.guess.D - 1) < 1e-9, 'the bars add up'); }
  // reload anywhere
  for (const k of M) { const d = go(k, 3).duel; eq(A.sane(JSON.parse(J(d.altar))), true, 'a reload of route ' + k); }
}
console.log('== 4b. fight 5 in every stage of fight 7, and what each room pays');
{
  const T = K.TUNE, set = (e, st) => { const run = at7(e, 1); for (let q = 2; q <= st; q++) { run.duel.over = 'p'; RUN.startPhase(run, q, { finish: 'S' }); } const d = run.duel; d.p.hp = d.p.maxHp = 60; d.r.hp = d.r.maxHp = 40; d.altar.owed = 0; d.altar.play = null; d.altar.left = null; d.p.status.fortify = 0; d.p.counters.keep_edge = 0; return { run, d }; };
  for (const k of M) for (let st = 1; st <= 5; st++) {
    const e = 'GSF' + 'S' + k + 'G', { run, d } = set(e, st); eq([d.altar.five, d.altar.turned, A.five(d.altar)], [k, false, null], 'stage ' + st + ' waits with ' + k);
    ok(!C.beginTurn(d).some(x => x.t === 'five'), 'not before half health'); C.resolve(d, 'S', 'S', { unchecked: true }); d.r.hp = 20; d.altar.str = null; d.over = null;
    ok(C.beginTurn(d).some(x => x.t === 'five' && x.k === k) && A.five(d.altar) === k, 'it turns at half health: ' + k + st); eq(A.sane(JSON.parse(J(d.altar))), true, 'and survives a reload');
    if (k === 'G') { const c = C.clone(d); const r = C.resolve(c, 'G', 'S', { unchecked: true }); eq([c.over, r.finish], ['p', 'trust'], 'a won Guard ends stage ' + st); const c2 = C.clone(d); C.resolve(c2, 'F', 'G', { unchecked: true }); eq(c2.over, null, 'another win does not'); }
    if (k === 'S') { const hit = t => { const c = C.clone(d); c.altar.turned = t; return C.resolve(c, 'F', 'S', { unchecked: true }).dmgP; }; eq(hit(true) - hit(false), T.FURY5, 'every hit of his is deeper'); }
    if (k === 'F') { let n = 0, two = 0, bad = 0; const cfg = RUN.cfg(run, d), br = R.Brain.create({}); br.beginRun({ days: 0 });
      for (let q = 1; q <= 60; q++) { const c = C.clone(d), x = A.seal(c, br, { ctx: C.ctx(c), payoff: C.payoff(c), legalR: C.legal(c, 'r'), legalP: C.legal(c, 'p'), exploit: cfg.exploit, honestyBase: cfg.honesty, rng: R.RNG.create(q) }); if (!x.shown) continue; n++; if (x.two) { two++; if (x.two === x.tell || (x.move !== x.two && x.move !== x.tell) || x.honest !== (x.move === x.tell)) bad++; } }
      eq([two, bad], [n, 0], 'two stances, exactly one true, stage ' + st); }
  }
  ok(M.every(k => A.five(at7(k.repeat(6), 1).duel.altar) === null && at7(k.repeat(6), 1).duel.altar.five === null), 'a pure route has its own rules only');
  const F = R.Forge, KIN = ['card', 'heal', 'deny', 'edge', 'weak', 'block'];
  for (const id of R.Trials.IDS) { ok(F.PAY[id] && M.every(m => KIN.includes(F.PAY[id][m])) && new Set(M.map(m => F.PAY[id][m])).size === 3, id + ' pays in three coins'); }
  for (const way of [0, 1]) for (const id of R.Trials.IDS) for (const m of M) { const run = RUN.create(RUN.defaultMeta(), { seed: 5, now: 1 }); run.scars = [{ n: 1, room: id, blow: m, way: R.Trials.byId[id].ways[way] }]; run.duelN = 2; const d = RUN.startDuel(run), k = F.PAY[id][m], x = way ? 1 : 2, base = RUN.cfg(run, { n: 2, phase: 1 }).rivalHp;
    eq([d.r.maxHp - d.r.hp, d.p.status.fortify, d.p.counters.keep_edge | 0], [k === 'weak' ? F.WEAK * x : k === 'deny' && x === 2 ? F.WEAK : 0, k === 'block' ? F.BLOCK * x : 0, k === 'edge' ? F.EDGE * x : 0], id + ' ' + m + ' in the next fight'); }
}
console.log('== 5. the map of where a run landed');
{
  eq([K.spot(scars('SGFSGF')), K.spot(scars('SGFSG')), K.spot(scars('SGFSGB'))], [{ S: 2, G: 2, F: 2 }, null, null], 'its place'); eq([K.spotOf('S6G0F0'), K.spotOf('S6G1F0'), K.SPOTS], [{ S: 6, G: 0, F: 0 }, null, 28], 'keys');
  const meta = RUN.defaultMeta(), run = (s, won, kill, broke) => { const x = RUN.create(meta, { seed: 4, now: 1 }); x.scars = scars(s); x.duelN = 7; x.seg = { kill: kill }; if (broke) x.broke7 = true; return { x: x, r: R.Forge.finish(x, meta, won) }; };
  let r = run('SSSSSS', true, 'S').r.land; eq([r.first, r.key, r.won, r.broke, r.path.join('')], [true, 'S6G0F0', true, false, 'SSSSSS'], 'a corner'); eq(RUN.create(meta, { seed: 4, now: 1 }).stain7, K.TUNE.STAIN, 'its hands are remembered'); eq(R.Forge.after(meta), 'S', 'and named in the next run');
  r = run('GGGGGG', true, 'G', true).r.land; eq([r.broke, meta.forge.map.S0G6F0], [true, { n: 1, won: 0 }], 'a mercy that killed is seen, not won'); r = run('GGGGGG', true, 'F').r.land; eq(r.broke, true, 'nor one that ends with a lie'); r = run('GGGGGG', true, 'G').r.land; eq([r.first, meta.forge.map.S0G6F0, R.Forge.stained(meta)], [false, { n: 3, won: 1 }, false], 'a real one washes them');
  r = run('GGGGFG', false, null).r.land; eq([r.odd.n, r.odd.of, r.won], [5, 'G', false], 'one fight off the edge'); eq(run('SGFSGB', false, null).r.land, null, 'an old run with a fight that bled out has no place'); meta.forge.map.junk = 1; R.Forge.repair(meta); eq(Object.keys(meta.forge.map).sort(), ['S0G5F1', 'S0G6F0', 'S6G0F0'], 'repaired');
}
// Every stage of a pure route turns once, and only once: at half of his health, of the trust, or when one of you has a third of the shared life.
{
  const T = K.TUNE, A = R.Altar, go = (k, st) => { const run = at7(k.repeat(6), 1); for (let q = 2; q <= st; q++) { run.duel.over = 'p'; RUN.startPhase(run, q, { finish: k }); } return run; };
  const at = (soul, k, f) => { const d = go(soul, k).duel; C.beginTurn(d); d.p.hp = 15; d.altar.quick = 0; f(d); d.p.moves = ['S']; d.p.results = ['W']; d.turn++; const e = C.beginTurn(d).filter(x => x.t === 'half'); return [d, e.length]; };
  for (const soul of ['S', 'F', 'G']) for (const k of [1, 2, 3, 4, 5]) {
    const low = d => { if (soul === 'G') d.altar.trust = Math.ceil(d.altar.need / 2); else d.r.hp = d.altar.stage === T.SHARED ? 3 : Math.floor(d.r.maxHp / 3) - 1; }, [d, n] = at(soul, k, low);
    eq([n, d.altar.half, (d.turn++, C.beginTurn(d)).filter(x => x.t === 'half').length], [1, 1, 0], soul + k + ' turns once');
    ok(R.Altar.sane(JSON.parse(JSON.stringify(d.altar))), soul + k + ' is sane after its turn');
    eq(at(soul, k, () => 0)[1], 0, soul + k + ' does not turn at once');
  }
  const half = (soul, k) => at(soul, k, d => { if (soul === 'G') d.altar.trust = Math.ceil(d.altar.need / 2); else d.r.hp = d.altar.stage === T.SHARED ? 3 : Math.floor(d.r.maxHp / 3) - 1; })[0];
  { const d = go('S', 3).duel; eq([A.soul(d).fast, !!A.soul(d).wont], [false, true], 'S3 begins with a stance and with the habit'); eq([A.soul(half('S', 3)).fast, !!A.soul(half('S', 3)).wont], [true, true], 'and ends without the stance, but not without the habit');
    const rng = R.RNG.create(5), br = R.Brain.create({}); br.beginRun({ days: 0 });
    for (const st of [1, 2, 3, 4, 5]) { let n = 0; for (let i = 0; i < 1500; i++) { const q = go('S', st).duel; q.p.moves = ['S']; q.r.moves = ['F']; q.p.results = ['L']; q.turn += 2; if (A.seal(q, br, { ctx: C.ctx(q), payoff: C.payoff(q), legalR: C.legal(q, 'r'), legalP: C.legal(q, 'p'), exploit: 0.8, honestyBase: 0.3, rng }).honest) n++; } ok(Math.abs(n / 1500 - T.HONEST_S) < 0.05, 'S' + st + ': its stance is true as often as the line says, got ' + n / 1500); } }
  eq([A.soul(half('S', 1)).hunts, A.soul(half('S', 1)).again], [true, null], 'S1: it plays what beats your last move, and which that is you have to know'); eq((x => { x.altar.part = 0; return A.soul(x).parts; })(half('S', 5)), ['hunt', 'row'], 'S5: two rules at a time after the turn'); { const d = half('S', 3); d.r.status.guardBroken = 0; d.p.moves = ['S']; d.r.moves = ['F']; d.p.results = ['L']; d.turn++; C.beginTurn(d); const s = A.soul(d), w = d.altar.wont; eq([s.wont.now, s.again], [['S', 'G', 'F', 'S'], null], 'S3: four habits, and it is not said which'); const b = R.Brain.create({}), rng = R.RNG.create(9); let n = 0; for (let i = 0; i < 800; i++) if (seal(d, b, rng).move === s.wont.now[w]) n++; ok(n / 800 > T.WONT - 0.04 && n / 800 < 0.95, 'S3: it follows the one it has: ' + n); C.resolve(d, 'S', 'S', { unchecked: true }); eq([A.soul(d).wont.n, A.soul(d).wont.hit], [1, [1, 0, 0, 1]], 'S3: and they are counted'); }
  { const d = go('S', 5).duel, l = []; for (let i = 0; i < 9; i++) { d.p.hp = d.r.hp = 60; C.beginTurn(d); l.push(A.soul(d).parts[0][0] + A.pull(d.altar, d)); d.p.moves.push('S'); d.r.moves.push('S'); d.turn++; } eq(l.join(' '), 'h0 h0 h0 r0 r0 w0 w0 p' + T.PULL_5 + ' p' + (T.PULL_5 + 1), 'S5: one rule after the other'); }
  { const d = go('F', 3).duel, b = R.Brain.create({}), rng = R.RNG.create(4); let bad = 0; for (let i = 0; i < 60; i++) { d.p.hp = 60; d.r.hp = d.r.maxHp = 60; d.over = null; let n = 0; for (let q = 0; q < 3; q++) { C.beginTurn(d); const x = seal(d, b, rng); if (x.honest !== (x.move === x.tell)) bad++; if (x.honest) n++; d.intel = { honest: x.honest, tell: x.tell }; d.r.hp = 60; d.p.hp = 60; C.resolve(d, x.move, x.move); } if (n !== 1) bad++; } eq(bad, 0, 'F3: exactly one of three stances is true'); }
  { for (const h of [0, 1]) { const d = go('F', 5).duel, b = R.Brain.create({}), rng = R.RNG.create(6), of = {}; d.altar.half = h; let bad = 0, none = 0; M.forEach(m => { of[d.altar.liar.code[m]] = m; }); for (let i = 0; i < 400; i++) { const x = seal(d, b, rng), l = d.altar.liar.now; if (!l.length) none++; else if ((of[l[0]] === x.move) !== !h) bad++; } eq(bad, 0, 'F5: a sign says what it ' + (h ? 'does not play' : 'plays')); ok(Math.abs(none / 400 - 1 + T.CODE) < 0.07, 'F5: and now and then there is none: ' + none); } }
  { const d = go('F', 2).duel, b = R.Brain.create({}), rng = R.RNG.create(8); let bad = 0; for (let i = 0; i < 200; i++) { d.altar.half = i & 1; d.turn = 9; d.p.moves = ['G']; d.p.results = [i & 2 ? 'W' : 'L']; const x = seal(d, b, rng); if (i & 1 ? x.honest !== !(i & 2) : x.tell !== 'G') bad++; if (x.honest !== (x.move === x.tell)) bad++; } eq(bad, 0, 'F2: your last move, and then a lie after a won turn and the truth after a lost one'); }
  { const d = go('S', 5).duel; d.altar.half = 1; d.r.hp = 30; d.p.hp = 20; d.altar.poise.r = d.altar.max.r - 1; C.beginTurn(d); const f = A.forecast(d, null, 'S', 'F'), r = C.resolve(d, 'S', 'F'); eq([d.over, r.cracked, d.altar.poise.r, f.crack, f.r], [null, T.BREAK_5, 0, true, 30 - d.r.hp], 'S5: a full posture bar is a heavy blow, not the end'); }
  { let near = 0; for (let s = 1; s < 60; s++) { const l = [1, 2, 3, 4, 5].filter(k => R.Altar.make({ act: 2, soul: 'F', stage: k, seed: s }).feign); if (l.length !== 2 || l[0] === 4 || l[1] !== 5) near++; } eq(near, 0, 'F: two false deaths, never in stages next to each other'); }
  { const d = go('S', 1).duel; d.p.hp = 9; d.r.hp = 1; d.altar.half = 1; d.altar.ties = 1; C.beginTurn(d); C.resolve(d, 'S', 'S'); eq([d.p.hp, d.r.hp], [9, 1], 'a second tie costs both the same'); } eq(A.soul(half('S', 5)).fast, true, 'S5: no stance');
  { const d = half('G', 2); d.p.hp = 10; d.altar.tempt = T.TEMPT; d.turn++; C.beginTurn(d); d.altar.word = 'S'; const hp = d.p.hp, r = C.resolve(d, 'G', 'G'); eq([d.p.hp - hp, d.altar.tempt, d.altar.true9, r.healP], [T.TEMPT, 0, false, T.TEMPT], 'G2: one lie heals'); }
  { const d = go('G', 1).duel; eq(d.altar.true9, true, 'nothing broken yet'); d.altar.word = 'S'; C.resolve(d, 'S', 'S'); eq(d.altar.true9, true, 'a kept word'); d.altar.word = 'S'; C.resolve(d, 'G', 'G'); eq(d.altar.true9, false, 'a broken one'); }
  { const d = go('F', 1).duel; d.p.hp = 1; d.intel = { honest: false, tell: 'S', pred: null, coin: false }; let r = C.resolve(d, 'S', 'G'); eq([d.over, d.p.hp, r.events.some(e => e.t === 'toyed')], [null, 1, true], 'F: the first lie that would kill does not'); d.intel = { honest: false, tell: 'S', pred: null, coin: false }; C.resolve(d, 'S', 'G'); eq(d.over, 'r', 'the second does'); }
  { const d = go('F', 1).duel; C.strike(d, 'r', 1, 'x'); d.r.hp = d.r.maxHp; d.altar.fin = null; for (let i = 0; i < 40 && !d.altar.half && !d.over; i++) { d.p.hp = 30; d.intel = { honest: true, tell: 'F', pred: null, coin: false }; C.beginTurn(d); C.resolve(d, 'S', 'F'); } eq([d.over, d.altar.half], [null, 1], 'no hit and no posture ends a stage before its turn'); }
}
console.log('test_karma: ' + (fails ? 'FAILED ' + fails + ' of ' : 'ALL PASS - ') + checks + ' checks'); process.exitCode = fails ? 1 : 0;
