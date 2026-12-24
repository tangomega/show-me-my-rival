// SHOW ME MY RIVAL - checks for the Forge (src/game/forge.js): scars, what they make of the Rival, the road.
//
//   node tools/test_forge.js
//
// Pure modules only. Prints one FAIL line per failure and a last summary line; exits 1 on any failure. Writes nothing.
'use strict';
const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, '..', 'src');
for (const f of ['core/rng.js', 'ai/brain.js', 'game/boons.js', 'game/combat.js', 'game/trials.js', 'game/altar.js', 'game/forge.js', 'game/run.js']) require(path.join(src, f));
const R = globalThis.RIVAL, C = R.Combat, B = R.Boons, F = R.Forge, RUN = R.Run;
const MOVES = ['S', 'G', 'F'], BEATS = { S: 'F', G: 'S', F: 'G' }, LOSES_TO = R.LOSES_TO || { S: 'G', G: 'F', F: 'S' };
const J = JSON.stringify, rt = o => JSON.parse(J(o));

let checks = 0, fails = 0;
function ok(cond, name) { checks++; if (!cond) { fails++; console.log('FAIL ' + name); } return !!cond; }
function eq(a, b, name) { const x = J(a), y = J(b); return ok(x === y, name + ' (got ' + x + ', want ' + y + ')'); }
function section(t) { console.log('== ' + t); }

// ------------------------------------------------------------------ helpers
function newRun(o, meta) { return RUN.create(meta || RUN.defaultMeta(), Object.assign({ seed: 7, now: 1000 }, o)); }
const sealed = (tell, pred) => ({ move: 'S', tell: tell, honest: true, pred: pred || { S: 0.34, G: 0.33, F: 0.33 } });
// Wins fight n with the blow b ('B': it bleeds to death), on a run whose duelN is n. `pre` is called on the duel first.
function winFight(run, meta, b, pre) {
  const d = RUN.startDuel(run);
  d.trial = null;                                        // the rooms' own rules are tested elsewhere
  if (pre) pre(d);
  d.r.boons = []; d.p.boons = [];
  C.beginTurn(d);
  if (b === 'B') {
    d.r.hp = 5;
    RUN.record(run, meta, C.resolve(d, 'S', 'S'), sealed('S'));
    d.r.hp = 1; d.r.status.bleed = 2;
    C.beginTurn(d);
  } else {
    d.r.hp = 1;
    RUN.record(run, meta, C.resolve(d, b, BEATS[b]), sealed('S'));
  }
  if (d.over !== 'p') throw new Error('scripted fight not won: ' + d.over);
  return RUN.endDuel(run, meta, 'p', null);
}
function winSix(run, meta, blows) {
  for (let n = 1; n <= 6; n++) { const off = winFight(run, meta, blows[n - 1]); RUN.pick(run, off.choices[0], meta); }
  return run;
}
function scarOf(n, blow, won, x) {
  won = won || {};
  return Object.assign({ n: n, room: F.ROAD[n - 1], way: null, blow: blow, lean: 'S', how: 'plain', won: { S: won.S | 0, G: won.G | 0, F: won.F | 0 },
    used: { S: 2, G: 2, F: 2 }, turns: 7, lost: 3, told: 7, trust: 3, read: 0 }, x);
}
const runOf = (blows, won, x) => ({ seed: 1, scars: blows.split('').map((b, i) => scarOf(i + 1, b, won, x)), carry: null, pairs: {} });
const fighterPair = (scars, tension) => {                       // a duel whose Rival holds the scars { S: n, ... }
  const r = C.newFighter(60, 60, []), blows = [];
  for (const k in scars) for (let i = 0; i < scars[k]; i++) blows.push(scarOf(blows.length + 1, k));
  F.arm(r, { scars: blows, carry: null });
  const d = C.newDuel({ n: 3, phase: 1, p: C.newFighter(60, 60, []), r: r });
  d.tension = tension || 0;
  return d;
};

// ------------------------------------------------------------------ 1. scars
section('1. a scar per won fight: the blow, the notes, the room');
for (const b of ['S', 'G', 'F', 'B']) {
  const meta = RUN.defaultMeta(), run = newRun(null, meta);
  winFight(run, meta, b);
  eq(run.scars.map(s => [s.n, s.blow, s.room, s.way]), [[1, b, 'nave', null]], 'blow ' + b + ' leaves its scar');
  RUN.endDuel(run, meta, 'p', null);
  eq(run.scars.length, 1, 'closing fight 1 twice leaves one scar (' + b + ')');
}
{
  const meta = RUN.defaultMeta(), run = newRun(null, meta), d = RUN.startDuel(run);
  d.over = 'r'; d.p.hp = 0; RUN.endDuel(run, meta, 'r', null);
  eq(run.scars, [], 'a lost fight leaves no scar');
  const r7 = newRun({ boss: 'unmasked' }, meta); r7.duelN = 7;
  const d7 = RUN.startDuel(r7); d7.over = 'p'; RUN.endDuel(r7, meta, 'p', null);
  eq(r7.scars, [], 'the seventh fight leaves no scar');
}
{   // the counts of a scripted fight
  const meta = RUN.defaultMeta(), run = newRun(null, meta), d = RUN.startDuel(run);
  d.trial = null; d.r.hp = d.r.maxHp = 40;
  const play = (pm, rm, s) => { C.beginTurn(d); RUN.record(run, meta, C.resolve(d, pm, rm), s); };
  play('G', 'S', sealed('S'));                                     // answers the stance shown, wins
  play('G', 'F', sealed('S', { S: 0.1, G: 0.8, F: 0.1 }));         // answers it again, and was read
  play('S', 'S', sealed('G'));                                     // a clash, does not answer it
  play('F', 'G', null);                                            // nothing sealed: not told, no trust
  play('S', 'G', sealed('F', { S: 0.6, G: 0.2, F: 0.2 }));         // answers it; 0.6 is not more than 0.6
  const s = run.seg;
  eq([s.n, s.turns, s.told, s.trust, s.read], [1, 5, 4, 3, 1], 'note(): turns, told, trust, read');
  eq([s.used, s.won], [{ S: 2, G: 2, F: 1 }, { S: 0, G: 1, F: 1 }], 'note(): moves used and exchanges won');
  eq(run.pairs, { GG: 1, GS: 1, SF: 1, FS: 1 }, 'run.pairs counts two-move habits');
  F.note(run, null); F.note(run, { pm: 'X' });
  eq(run.seg.turns, 5, 'note() ignores what is not an exchange');
  d.r.hp = 1; d.tension = 0; play('F', 'G', sealed('G'));
  RUN.endDuel(run, meta, 'p', null);
  const c = run.scars[0];
  eq([c.blow, c.turns, c.told, c.trust, c.read, c.won, c.used, c.lost], ['F', 6, 5, 4, 1, { S: 0, G: 1, F: 2 }, { S: 2, G: 2, F: 2 }, d.tally.lostP], 'the scar carries the notes');
  RUN.pick(run, run.offer.choices[0], meta); RUN.startDuel(run);
  eq([run.seg.n, run.seg.turns, run.seg.kill], [2, 0, null], 'the notes start over with the next fight');
}
{   // room and way
  const meta = RUN.defaultMeta(), run = newRun(null, meta);
  winFight(run, meta, 'S', d => { d.trial = { id: 'moon', way: 'blind', turned: true, eyes: 0, bet: null, wary: 0 }; });
  eq([run.scars[0].room, run.scars[0].way], ['moon', 'blind'], 'room and way come from duel.trial');
  eq(F.of(run).ways, { moon: 'blind' }, 'of().ways maps room to way');
}

// ------------------------------------------------------------------ 2. the charges
section('2. scars on the Rival: charges, 1 off once per scar per fight');
{
  const run = runOf('SSGBF', null), f = C.newFighter(9, 9, ['resonance']); run.carry = 'S';
  F.arm(f, run); F.arm(f, run);
  eq(f.boons, ['resonance', 'scar_S', 'scar_G', 'scar_F', 'scar_B'], 'arm() adds each scar id once');
  eq(f.counters, { scar_S: 3, scar_G: 1, scar_F: 1, scar_B: 1 }, 'arm() sets one charge per scar, the carried one included');
  for (const b of F.BLOWS) ok(B.byId['scar_' + b] && !B.list.some(x => x.id === 'scar_' + b), 'scar_' + b + ' is in byId, not in the draft list');
}
for (const m of MOVES) {
  const hit = (d, pm) => { C.beginTurn(d); d.tension = 0; d.r.status.guardBroken = 0; const before = d.r.hp; C.resolve(d, pm, BEATS[pm], { unchecked: true }); return before - d.r.hp; };
  const bare = hit(fighterPair({}), m), d = fighterPair({ [m]: 2 });
  eq([hit(d, m), hit(d, m), hit(d, m), hit(d, m)], [bare - 1, bare - 1, bare, bare], 'two ' + m + ' scars take 1 off exactly twice');
  eq(d.r.counters['scar_' + m], 0, 'and no charge is left');
  const e = fighterPair({ [m]: 1 });
  for (const o of MOVES) if (o !== m) eq(hit(e, o), hit(fighterPair({}), o), 'a ' + m + ' scar does nothing against ' + o);
  eq(e.r.counters['scar_' + m], 1, 'and keeps its charge');
  const l = fighterPair({ [m]: 1 }); C.beginTurn(l); C.resolve(l, BEATS[m], m);
  eq(l.r.counters['scar_' + m], 1, 'an exchange the Rival wins with ' + m + ' keeps the charge');
  // payoff(): priced, never spent
  const p = fighterPair({ S: 1, G: 1, F: 1, B: 1 }); p.r.status.bleed = 0; C.beginTurn(p);
  const was = J(p), pay = C.payoff(p), again = C.payoff(p), base = C.payoff((() => { const q = fighterPair({}); C.beginTurn(q); return q; })());
  ok(J(p) === was, 'payoff() leaves the duel and its charges as they were');
  eq(pay, again, 'payoff() twice gives the same table');
  ok(Math.abs(pay[BEATS[m]][m] - base[BEATS[m]][m] - 1) < 1e-9, 'payoff() prices the ' + m + ' scar at 1');
}
{
  const bled = n => { const d = fighterPair({ B: n }); d.r.status.bleed = 5; const hp = d.r.hp; for (let t = 0; t < 8; t++) { C.beginTurn(d); C.resolve(d, 'S', 'S'); d.tension = 0; } return hp - d.r.hp; };
  eq([bled(0), bled(1), bled(2)], [5, 4, 3], 'each Blood Scar closes one turn of bleeding');
}
{   // the charges of a fight: full again in the next one; the seventh fight reads the record itself (SEVENTH.md)
  const meta = RUN.defaultMeta(), run = newRun({}, meta);
  winFight(run, meta, 'S'); RUN.pick(run, run.offer.choices[0], meta);
  winFight(run, meta, 'S', d => { eq(d.r.counters.scar_S, 1, 'fight 2 is armed with the first scar'); d.r.counters.scar_S = 0; });
  RUN.pick(run, run.offer.choices[0], meta);
  eq(RUN.startDuel(run).r.counters.scar_S, 2, 'fight 3 with both, spent or not');
  winSix(newRun({}, meta), meta, 'SSSGGF'.split(''));
  run.scars = 'SSSGGF'.split('').map((b, i) => scarOf(i + 1, b)); run.duelN = 7;
  ok(!RUN.startDuel(run).r.boons.some(id => /^scar_/.test(id)), 'the seventh fight is not armed with scar charges');
}

// ------------------------------------------------------------------ 3. what it becomes
section('3. of(): deterministic, plain JSON, every body and temper reachable');
{
  const seen = {}, tempers = {}, rng = R.RNG.create(99);
  let badSum = 0, unstable = 0, notJson = 0, badKey = 0;
  for (let i = 0; i < 4000; i++) {
    const run = { seed: i, scars: [], carry: rng.chance(0.3) ? rng.pick(F.BLOWS) : null, pairs: { SS: rng.int(4), FG: rng.int(4) } };
    const lean = rng.pick(['S', 'G', 'F', null]);
    for (let n = 1; n <= rng.int(7); n++) {
      const w = { S: rng.int(4), G: rng.int(4), F: rng.int(4) }; if (lean) w[lean] += 4;
      run.scars.push(scarOf(n, rng.chance(0.1) ? 'B' : lean && rng.chance(0.7) ? lean : rng.pick(MOVES), w, { turns: 2 + rng.int(12), lost: rng.int(9), told: 5, trust: rng.int(6), read: rng.int(3), how: rng.pick(['clean', 'plain']) }));
    }
    const before = J(run), a = F.of(run), b = F.of(rt(run));
    if (J(a) !== J(b) || J(run) !== before) unstable++;
    if (J(rt(a)) !== J(a) || /NaN|undefined/.test(J(a))) notJson++;
    if (Math.abs(a.weight.S + a.weight.G + a.weight.F - 1) > 0.011) badSum++;      // each share is rounded to 0.01
    if (F.BODIES.indexOf(a.body) < 0 || F.TEMPERS.indexOf(a.temper) < 0 || a.key !== a.body + '.' + a.temper) badKey++;
    tempers[a.temper] = 1;
  }
  eq([unstable, notJson, badSum, badKey], [0, 0, 0, 0], 'of() over 4000 runs: unstable, not JSON, shares off 1, unknown body / temper');
  eq(Object.keys(tempers).sort(), F.TEMPERS.slice().sort(), 'every temper is reached');
  const built = { S: runOf('SSSSSS', { S: 3 }), G: runOf('GGGGGG', { G: 3 }), F: runOf('FFFFFF', { F: 3 }), even: runOf('SGFSGF', { S: 1, G: 1, F: 1 }), B: runOf('BBBSGF', { S: 1 }) };
  for (const a of MOVES) for (const b of MOVES) if (a !== b) built[a + b] = runOf(b + a + a + b + b + a, { [a]: 5, [b]: 4 });
  for (const k in built) { eq(F.of(built[k]).body, k, 'a run built to become ' + k); seen[F.of(built[k]).body] = 1; }
  eq(Object.keys(seen).sort(), F.BODIES.slice().sort(), 'every body is reached');
  eq([F.of(built.S).shape, F.of(built.SG).shape, F.of(built.even).shape], ['pure', 'split', 'even'], 'shapes');
  eq([F.of(built.S).done, F.of(runOf('SSS')).done], [true, false], 'done only with six scars');
  const none = F.of({}); eq([none.done, none.counts, none.pairs], [false, { S: 0, G: 0, F: 0, B: 0 }, []], 'of() on an empty run');
  eq(F.of({ scars: [], carry: 'G' }).lead, 'G', 'the carried scar leans it');
  eq(F.of({ pairs: { SG: 2, GG: 5, FS: 1, FF: 3, SS: 0, GF: 'x' } }).pairs, [{ a: 'G', b: 'G', n: 5 }, { a: 'F', b: 'F', n: 3 }, { a: 'S', b: 'G', n: 2 }], 'pairs: the top three, most used first');
}

// ------------------------------------------------------------------ 4. between runs
section('4. finish(): made, first, the carried scar');
{
  const meta = RUN.defaultMeta();
  const end = (blows, last) => {                                  // six won fights, then the seventh won by `last` or lost (null)
    const run = newRun({ seed: 11, boss: 'unmasked' }, meta);
    const carried = run.carry;
    winSix(run, meta, blows.split(''));
    const d = RUN.startDuel(run);
    if (last) {
      while (run.phase < RUN.phaseCount(run)) { run.duel.over = 'p'; RUN.endDuel(run, meta, 'p', null); RUN.nextPhase(run); }
      const e = run.duel; e.altar.owed = 0; e.p.boons = []; e.r.boons = []; C.beginTurn(e);
      if (last === 'B') { e.r.hp = 9; RUN.record(run, meta, C.resolve(e, 'S', 'S'), null); e.r.hp = 1; e.r.status.bleed = 1; C.beginTurn(e); }
      else { e.r.hp = 1; RUN.record(run, meta, C.resolve(e, last, BEATS[last]), null); }
      if (e.over !== 'p') throw new Error('seventh fight not won');
      RUN.endDuel(run, meta, 'p', null);
    } else { d.over = 'r'; d.p.hp = 0; RUN.endDuel(run, meta, 'r', null); }
    return { run: run, carried: carried, fin: RUN.finish(run, meta, 2000) };
  };
  const a = end('SSSSSS', 'F'), key = F.of(a.run).key;
  eq([a.carried, a.fin.made, a.fin.firstWin], [null, { key: key, first: true }, true], 'the first Rival made');
  ok(!('light' in a.fin), 'finish() earns no light');
  eq([meta.forge.carry, meta.forge.made[key].n, meta.forge.made[key].won], ['F', 1, 1], 'a won run carries its last blow and is counted');
  eq(RUN.finish(a.run, meta, 3000).made, a.fin.made, 'finish() twice gives the same');
  eq([meta.forge.made[key].n, meta.memory.wins], [1, 1], 'and counts once');
  const b = end('SSSSSS', null);
  eq([b.carried, F.counts(b.run).F, F.counts(b.run).S], ['F', 1, 6], 'the next run starts with that scar');
  eq(b.fin.firstWin, false, 'a loss is no first win');
  eq([meta.forge.carry, meta.forge.last.won, meta.forge.last.scars.join('')], [null, false, 'SSSSSS'], 'a loss clears the carried scar and is the last Rival');
  const c = end('SSSSSS', 'B');
  eq([c.carried, meta.forge.carry, c.fin.made.first], [null, 'B', false], 'it bled out in the seventh: a blood scar is carried; the same Rival is not first again');
  eq([meta.forge.made[key].n, meta.forge.made[key].won], [F.of(b.run).key === key ? 3 : 2, 2], 'met and beaten counts');
  const early = newRun(null, meta); eq(early.carry, 'B', 'carried into the next run');
  RUN.startDuel(early).over = 'r'; RUN.endDuel(early, meta, 'r', null);
  eq([RUN.finish(early, meta, 4000).made, meta.forge.carry], [null, null], 'a run that dies early makes no Rival and clears the scar');
  eq(newRun({ carry: 'G' }, meta).carry, 'G', 'create() takes a carry');
  eq(F.repair({ forge: { last: 7, carry: 'x', made: { a: 7, b: { n: 'x' } } } }), { last: null, carry: null, made: { b: { n: 1, won: 0, run: 0 } }, wait: null, ways: {} }, 'repair() of a garbage forge');
  eq(J(F.repair({ forge: rt(meta.forge) })), J(meta.forge), 'repair() leaves a good one alone');
}

// ------------------------------------------------------------------ 5. saves
section('5. JSON round trip mid-fight, and saves of older builds');
// Plays a run to its end with random legal moves. opts.trip: run and meta go through JSON after every call.
function playOut(run, meta, seed, opts) {
  const rng = R.RNG.create(seed), log = [], S = { run: run, meta: meta };
  const trip = () => { if (opts && opts.trip) { S.run = rt(S.run); S.meta = rt(S.meta); } };
  for (let g = 0; g < 4000 && (S.run.stage === 'duel' || S.run.stage === 'bonfire'); g++) {
    if (S.run.stage === 'bonfire') { const ch = S.run.offer.choices; RUN.pick(S.run, ch[rng.int(ch.length)], S.meta); trip(); continue; }
    if (!S.run.duel) { RUN.startDuel(S.run); trip(); }
    let d = S.run.duel;
    if (!d.over) {
      if (opts && opts.easy) { d.p.hp = d.p.maxHp; d.r.hp = Math.min(d.r.hp, 3); if (d.altar) d.altar.owed = 0; }        // no seal here, so no string would ever pay it
      log.push(C.beginTurn(d)); trip(); d = S.run.duel;
      if (!d.over) {
        const lp = C.legal(d, 'p'), lr = C.legal(d, 'r'), res = C.resolve(d, rng.pick(lp), rng.pick(lr));
        log.push(res, RUN.record(S.run, S.meta, res, sealed(rng.pick(lr)))); trip(); d = S.run.duel;
      }
    }
    if (d.over) { const last = S.run.duelN === 7 && S.run.phase >= RUN.phaseCount(S.run); RUN.endDuel(S.run, S.meta, d.over, null); if (d.over === 'p' && S.run.duelN === 7 && !last) RUN.nextPhase(S.run); trip(); }
  }
  S.fin = RUN.finish(S.run, S.meta, 9e12);
  S.log = log;
  return S;
}
{
  let same = 0, altar = 0; const N = 40;
  for (let i = 0; i < N; i++) {
    const mk = () => { const meta = RUN.defaultMeta(); meta.forge.carry = i % 2 ? 'G' : null; return [newRun({ seed: 500 + i }, meta), meta, 900 + i]; };
    const easy = i % 4 !== 0, a = playOut(...mk(), { easy: easy }), b = playOut(...mk(), { easy: easy, trip: true });
    if (J([a.run, a.meta, a.log, a.fin]) === J([b.run, b.meta, b.log, b.fin])) same++;
    if (a.fin.made) altar++;
  }
  eq(same, N, 'runs saved and loaded after every call are identical');
  ok(altar > 0 && altar < N, 'some of them reach the altar (' + altar + ' of ' + N + ')');
}
{
  const dir = path.join(__dirname, 'fixtures'), files = fs.readdirSync(dir).filter(f => /\.json$/.test(f)).sort();
  let staked = 0;
  ok(files.length >= 33, 'all golden saves are here (' + files.length + ')');
  for (const file of files) {
    const raw = JSON.parse(JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')).store['rival.save.v1']), was = rt(raw), run = raw.run;
    try {
      const meta = RUN.repairMeta(raw.meta), out = RUN.repairRun(run, meta);
      if (was.run.stake > 0) staked++;
      eq(meta.vigil, was.meta.vigil, file + ': candle progress survives');
      eq(meta.memory, was.meta.memory, file + ': the memory survives');
      const wb = was.meta.bosses;                          // four faces once: one fight now, and what was earned stays on record
      if (wb) eq([meta.bosses.wins, meta.bosses.max, Math.max(meta.bosses.max, meta.bosses.hi || 0)], [wb.wins, 1, Math.max(wb.max, wb.hi || 0)], file + ': wins over the old faces and the faces earned survive');
      eq(meta.forge, F.defaults(), file + ': gets an empty forge');
      const other = was.run.boss !== undefined && RUN.bossIndex(was.run.boss) < 0;
      ok(!('stake' in run) && out.redrawn === other && !out.restart, file + ': the stake is dropped and the run goes on');
      eq([run.stage, run.duelN, run.phase, run.pHp, run.pending, run.duel, run.offer, run.boss], [was.run.stage, was.run.duelN, was.run.phase, was.run.pHp, was.run.pending, was.run.duel, was.run.offer, other ? 'unmasked' : was.run.boss], file + ': resumes where it was');
      eq([run.scars, run.carry], [[], null], file + ': starts without scars');
      const S = playOut(run, meta, 77, { easy: true });
      ok(S.run.stage === 'won' || S.run.stage === 'dead', file + ': plays to its end (' + S.run.stage + ')');
      eq(S.meta.vigil, was.meta.vigil, file + ': candle progress survives the end of the run');
      if (S.run.stage === 'won') eq(S.run.scars.map(s => s.n), [1, 2, 3, 4, 5, 6].filter(n => n >= was.run.duelN && !(n === was.run.duelN && was.run.stage === 'bonfire')), file + ': a scar for each fight won since');
      eq(S.fin.made === null, S.run.scars.length < 6 || S.run.duelN < 7, file + ': made only with six scars at the altar');
    } catch (e) { ok(false, file + ': threw ' + (e && e.stack || e)); }
  }
  ok(staked > 0, 'some golden saves hold a stake (' + staked + ')');
}

// ------------------------------------------------------------------ 6. the road
section('6. the road and its doors');
{
  const had = Object.prototype.hasOwnProperty.call(R, 'Trials'), real = R.Trials;
  const ORDER = ['nave', 'vespers', 'leak', 'draught', 'wake', 'moon'], ALL = real.IDS;
  try {
    delete R.Trials;
    const vet = () => { const m = RUN.defaultMeta(); m.seenTutorial = true; m.memory.runs = 5; return m; };
    const m0 = vet(), r0 = newRun(null, m0);
    eq([r0.rooms, winFight(r0, m0, 'S').doors], [F.ROAD, null], 'without R.Trials every run walks the same road and has no doors');
    R.Trials = real;
    const m1 = RUN.defaultMeta(), r1 = newRun(null, m1);
    eq([r1.rooms, r1.freeRoad], [ALL, false], 'the first run walks the fixed order');
    let firstDoors = 0; for (let n = 1; n <= 6; n++) { const off = winFight(r1, m1, 'S'); if (off.doors !== null) firstDoors++; RUN.pick(r1, off.choices[0], m1); }
    eq([firstDoors, r1.scars.map(s => s.room)], [0, ORDER], 'and has no doors');
    const orders = {}, starts = {}; let badRoad = 0, badDoors = 0, badVisit = 0, refused = 0, unstable = 0;
    for (let i = 0; i < 300; i++) {
      const m = vet(), run = newRun({ seed: i * 7919 + 1 }, m), rng = R.RNG.create(i + 1);
      if (run.rooms.slice().sort().join() !== ALL.slice().sort().join()) badRoad++;
      if (J(newRun({ seed: i * 7919 + 1 }, vet()).rooms) !== J(run.rooms)) unstable++;
      orders[run.rooms.join()] = 1; starts[run.rooms[0]] = 1;
      const visited = [];
      for (let n = 1; n <= 6; n++) {
        const off = winFight(run, m, 'S'), here = F.roomAt(run, n);
        visited.push(here);
        const left = ALL.filter(x => visited.indexOf(x) < 0), doors = off.doors;
        if (n <= 5 ? !(doors && doors.length === 2 && doors[0] !== doors[1] && doors.every(x => left.indexOf(x) >= 0)) : doors !== null) { badDoors++; RUN.pick(run, off.choices[0], m); continue; }
        if (doors && RUN.pick(run, off.choices[0], m, here) !== false) refused++;        // a room already visited is no door
        const take = doors ? rng.pick([doors[0], doors[1], null]) : null;
        if (!RUN.pick(run, off.choices[0], m, take || undefined)) badDoors++;
        if (n < 6 && doors && F.roomAt(run, n + 1) !== (take || doors[0])) badDoors++;
      }
      if (visited.some((x, i) => ALL.indexOf(x) < 0 || visited.indexOf(x) !== i) || visited.length !== 6 || J(run.scars.map(s => s.room)) !== J(visited)) badVisit++;
    }
    eq([badRoad, unstable, badDoors, refused, badVisit], [0, 0, 0, 0, 0], '300 later runs: road not a permutation, not from the seed, bad doors, a visited room taken, a room visited twice');
    ok(Object.keys(orders).length > 100 && Object.keys(starts).length === ALL.length, 'the roads differ (' + Object.keys(orders).length + ' orders)');
  } finally { if (had) R.Trials = real; else delete R.Trials; }
}

console.log('== 7. a new blow, a door, the last Rival');
{
  const F = R.Forge, sc = (b, i) => ({ n: i + 1, room: 'nave', blow: b, way: null, how: 'plain', lean: b, used: { S: 0, G: 0, F: 0 }, won: { S: 0, G: 0, F: 0 }, turns: 5, told: 0, trust: 0, lies: 0, read: 0, lost: 0 });
  const mk = (s, carry) => ({ scars: s.split('').map(sc), carry: carry || null, duelN: s.length });
  ok(!F.fresh(mk('S')) && F.fresh(mk('S', 'G')) && !F.fresh(mk('S', 'S')) && F.fresh(mk('SG')) && !F.fresh(mk('SGG')) && F.fresh(mk('SGB')), 'fresh: another blow than the one before');
  ok(F.stale(mk('')) === null && F.stale(mk('', 'F')) === 'F' && F.stale(mk('SG', 'F')) === 'G', 'stale: the blow that earns nothing');
  const a = F.ahead(mk('SSGG'));
  ok(new Set([a.S, a.G, a.F]).size > 1, 'another fight can lead to different Rivals: ' + JSON.stringify(a));
  let swapped = 0, extra = 0, met = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const meta = R.Run.repairMeta({}); meta.seenTutorial = true; meta.memory.runs = 5;
    meta.forge.last = { key: F.of({ scars: 'SGFSGF'.split('').map(sc) }).key, won: true, run: 5, done: true, scars: ['S', 'G', 'F', 'S', 'G', 'F'], carry: null };
    const run = R.Run.create(meta, { seed, now: 1e12 }); let last = null;
    ok(run.ghost && run.ghost.scars.length === 6, 'the last Rival is stamped on the run');
    for (let n = 1; n <= 6; n++) {
      const d = R.Run.startDuel(run), kill = 'SGF'[(seed * n) % 3];
      if (F.ghostOf(run)) { met++; ok(n === F.GHOST && ['S', 'G', 'F'].every(m => d.r.counters['scar_' + m] === 2), 'fight 4 is fought with its six wounds: ' + JSON.stringify(d.r.counters)); }
      d.over = 'p'; run.seg.kill = kill; R.Run.endDuel(run, meta, 'p', null);
      const o = run.offer, want = kill === last ? null : { S: 'card', G: d.p.hp + R.Run.HEAL >= d.p.maxHp ? 'vigor' : 'heal', F: 'deny' }[kill]; last = kill;
      ok(o.gift === want, 'the gift follows the blow: ' + o.gift + ' / ' + want); if (want) extra++;
      ok(o.choices.length === (want === 'card' ? 4 : 3), 'one card more: ' + o.choices.length);
      ok((o.rivalPick === null) === (want === 'deny') && !(want === 'deny' && o.other), 'it takes nothing after a Feint');
      if (o.doors && want === 'deny') { const k = seed & 1, room = o.doors[k]; ok(R.Run.takeDoor(run, room) && run.rooms[n] === room && run.offer.rivalPick === null && run.rBoons.length < n, 'a door without a boon'); }
      if (o.doors) {
        const other = o.other.id, first = o.rivalPick, saved = JSON.parse(JSON.stringify(run)), k = seed & 1, room = o.doors[k];
        ok(other !== first && o.choices.indexOf(other) < 0 && run.rBoons.indexOf(other) < 0, 'two different boons, neither on a card');
        ok(!R.Run.takeDoor(run, 'nowhere') && run.offer.doors, 'an unknown room is refused');
        ok(R.Run.takeDoor(run, room) && run.offer.doors === null && run.offer.rivalPick === (k ? other : first), 'the door decides what it takes');
        ok(run.rBoons.indexOf(k ? other : first) >= 0 && run.rBoons.indexOf(k ? first : other) < 0 && run.rooms[n] === room, 'its list and the road follow'); swapped += k;
        ok(!R.Run.takeDoor(run, room), 'only once');
        ok(R.Run.takeDoor(saved, room) && JSON.stringify(saved) === JSON.stringify(run), 'the same after a reload');
      }
      ok(R.Run.pick(run, o.choices[0], meta), 'a card is taken');
    }
  }
  ok(swapped > 20 && extra > 40 && met === 40, 'covered: ' + [swapped, extra, met]);
}

console.log('== 8. how it fights, and how a fight ends');
{
  const F = R.Forge, C = R.Combat;
  const run = R.Run.create(R.Run.repairMeta({}), { seed: 4, now: 1e12 }), meta = R.Run.repairMeta({});
  const seen = {};
  for (let n = 1; n <= 6; n++) {
    const d = R.Run.startDuel(run), t = F.manner(run), mine = d.r.boons.filter(b => /^manner_/.test(b));
    ok(n < 3 ? t === null && !mine.length : mine.length === 1 && mine[0] === 'manner_' + t, 'one manner from fight 3 on: ' + n + ' ' + mine);
    seen[t] = 1;
    ok(!F.endWith(run, 'S'), 'no finishing blow while the fight goes on');
    d.over = 'p'; run.seg.turns = 5; run.seg.kill = n === 2 ? null : 'S';
    ok(F.endWith(run, 'B') === (n === 2), 'letting it bleed is a choice only when it bled out');
    ok(F.endWith(run, 'F') && F.endWith(run, 'G') && run.seg.kill === 'G' && !F.endWith(run, 'X'), 'the last choice counts');
    R.Run.endDuel(run, meta, 'p', null);
    ok(run.scars[n - 1].blow === 'G' && !F.endWith(run, 'S'), 'the scar is the chosen blow, for good');
    R.Run.pick(run, run.offer.choices[0], meta);
  }
  R.Run.startDuel(run); ok(F.manner(run) === null && !run.duel.r.boons.some(b => /^manner_/.test(b)), 'none in the seventh');
  // what each manner does to one exchange
  const hit = (id, pm, rm, set) => {
    const d = C.newDuel({ n: 3, phase: 1, p: C.newFighter(26, 26, []), r: C.newFighter(20, 20, ['manner_' + id]) });
    C.beginTurn(d); if (set) set(d); const r = C.resolve(d, pm, rm); return [r.dmgR, r.dmgP, d.tension];
  };
  const tell = (t, honest) => d => { d.intel.tell = t; d.intel.honest = honest; };
  eq([hit('trust', 'G', 'S', tell('S', true)), hit('trust', 'S', 'F', tell('S', false)), hit('trust', 'G', 'F', tell('S', false)), hit('trust', 'S', 'F')], [[1, 0, 0], [4, 0, 0], [0, 3, 0], [3, 0, 0]], 'smiling');
  const after = l => d => { d.r.counters.manner_read = 2; d.p.moves.push(l); d.r.moves.push('S'); d.p.results.push('L'); d.r.results.push('W'); };       // knows: S, then G
  eq([hit('read', 'G', 'F', after('S')), hit('read', 'S', 'F', after('S')), hit('read', 'S', 'F', after('F')), hit('read', 'G', 'S', after('S'))], [[0, 3, 0], [4, 0, 0], [3, 0, 0], [2, 0, 0]], 'knowing');
  eq([hit('blood', 'S', 'F'), hit('blood', 'F', 'S')], [[4, 0, 0], [0, 4, 0]], 'hungry');
  const last = x => d => { d.p.results.push(x); d.r.results.push(x === 'W' ? 'L' : 'C'); };
  eq([hit('haste', 'S', 'F', last('W')), hit('haste', 'S', 'F', last('C')), hit('haste', 'S', 'F')], [[1, 0, 0], [4, 0, 0], [3, 0, 0]], 'restless');
  eq([hit('clean', 'S', 'S'), hit('clean', 'S', 'S', d => { d.p.hp = 1; })], [[0, 1, 2], [0, 0, 2]], 'immaculate');
  eq([hit('cold', 'F', 'S', tell('S', true)), hit('cold', 'F', 'S', tell('G', false))], [[0, 4, 0], [0, 3, 0]], 'patient');
}

// ------------------------------------------------------------------ 9. the preview, the closed page, new rooms, one cut a hit
section('9. the finishing blow keeps its word');
{
  const meta = R.Run.repairMeta({}); meta.seenTutorial = true; meta.memory.runs = 5;
  let wrong = 0, dirty = 0, held = 0, n = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const run = R.Run.create(meta, { seed, now: 1e12 }), rng = R.RNG.create(seed);
    for (let f = 1; f <= 6; f++) {
      const d = R.Run.startDuel(run), u = { S: 1 + rng.int(5), G: rng.int(5), F: rng.int(5) };
      ok(!F.waits(run), 'a fight in progress waits for nothing');
      d.over = 'p'; Object.assign(run.seg, { kill: 'S', turns: u.S + u.G + u.F, used: u, won: { S: 1, G: u.G >> 1, F: u.F >> 1 }, told: 5, trust: rng.int(6) });
      if (!F.waits(run) || !F.waits(JSON.parse(JSON.stringify(run)))) held++;
      const was = JSON.stringify(run), blow = 'SGF'[rng.int(3)], key = F.wouldBe(run, blow);
      if (JSON.stringify(run) !== was) dirty++;
      F.endWith(run, blow);
      if (F.waits(JSON.parse(JSON.stringify(run)))) held++;
      R.Run.endDuel(run, meta, 'p', null); n++;
      if (F.of(run).key !== key) wrong++;
      const left = run.offer.choices.slice(1);
      R.Run.pick(run, run.offer.choices[0], meta);
      ok(left.every(id => run.passed[id] === f), 'the cards left lying are remembered');
    }
  }
  eq([wrong, dirty, held], [0, 0, 0], n + ' fights: the Rival named on the button is the one it becomes; looking changes nothing; a closed page asks again, once');
  // rooms never seen come first and spread out
  const seen = {}; F.ROAD.forEach(r => { seen[r] = 1; });
  const unseen = R.Trials.IDS.filter(r => !seen[r]);
  for (let s = 1; s <= 50; s++) {
    const road = F.road(R.RNG.create(s), false, seen);
    ok(F.saneRoad(road) && road.length === R.Trials.IDS.length && unseen.every(r => road.indexOf(r) < 6 && road.indexOf(r) % 2 === 0), 'every new room is on the road: ' + road);
  }
  // the one that ended the last run comes back too
  const m2 = R.Run.repairMeta({}); m2.memory.runs = 2;
  m2.forge.last = { key: 'SG.blood', won: false, run: 2, done: false, scars: ['S', 'G'], carry: null };
  eq(F.ghostFrom(m2), { key: 'SG.blood', scars: ['S', 'G'], won: false }, 'a Rival with two scars that ended the run');
  m2.forge.last.scars = []; eq(F.ghostFrom(m2), null, 'nobody without a scar');
  // a hit is cut once, and never with three pips
  const cut = (T, boons, set) => {
    const d = C.newDuel({ n: 3, phase: 1, p: C.newFighter(26, 26, []), r: C.newFighter(20, 20, boons) });
    C.beginTurn(d); d.r.counters.scar_S = 1; d.tension = T; d.p.results.push('W'); d.r.results.push('L'); if (set) set(d);
    return [C.resolve(d, 'S', 'F').dmgR, d.r.counters.scar_S];
  };
  eq([cut(0, ['scar_S']), cut(0, ['scar_S', 'manner_haste']), cut(0, ['manner_haste', 'scar_S']), cut(3, ['scar_S', 'manner_haste'])], [[2, 0], [2, 0], [1, 1], [6, 1]], 'scar and manner do not add up');
  const h = C.newDuel({ n: 3, phase: 1, p: C.newFighter(26, 10, []), r: C.newFighter(20, 20, ['manner_blood']) }); C.beginTurn(h); C.resolve(h, 'S', 'F'); eq(h.p.hp, 11, 'hungry: a win feeds you');
  // two stances: which one a trusting player goes by
  const leak = (last, turned, stirred) => R.Trials.believed({ trial: { id: 'leak', last, turned, stirred } }, { tell: 'S', mirror: 'G' });
  eq([leak(null, false, false), leak('b', false, false), leak('m', false, false), leak('b', true, false), leak('b', false, true)], [null, 'S', 'G', 'G', null], 'the leak');
}

// ---------------------------------------------------------------- 10
console.log('== 10. the slip: a sign that comes with a lie');
{
  const run = R.Run.create(R.Run.repairMeta({ memory: { runs: 5 }, seenTutorial: true }), { seed: 11, now: 1 });
  const s = F.slips(run), d = { n: 3, phase: 1 }, seal = (h, o) => Object.assign({ tell: 'S', move: h ? 'S' : 'G', honest: h }, o);
  const count = (h, o, duel) => { const c = {}; for (let t = 1; t <= 4000; t++) { const k = F.slip(run, duel || d, t, seal(h, o)); c[k] = (c[k] || 0) + 1; } return c; };
  const lie = count(false), truth = count(true);
  ok(s.a !== s.b && F.SIGNS.indexOf(s.a) >= 0 && F.SIGNS.indexOf(s.b) >= 0, 'two different signs');
  ok(!truth[s.a] && Math.abs(lie[s.a] / 4000 - F.SLIP.LIE) < 0.04, 'the first comes only with a lie, about as often as SLIP.LIE: ' + lie[s.a]);
  ok(Math.abs(truth[s.b] / 4000 - F.SLIP.IDLE) < 0.04 && lie[s.b] > 300, 'the second comes with anything');
  eq([{ mirror: 'F' }, { flurry: ['S'] }, { shown: false }, { beat: 1 }, { tell: null }].map(o => Object.keys(count(false, o)).join()), ['null', 'null', 'null', 'null', 'null'], 'no sign where there is no single plain claim');
  eq(F.slip(run, d, 5, seal(false)), F.slip(run, d, 5, seal(false, { move: 'F' })), 'it never tells which move the lie hides');
  [[{ n: 3, phase: 1 }, F.SLIP.LIE, 0], [{ n: 5, phase: 1 }, F.SLIP.LIE, F.SLIP.BLUFF], [{ n: 7, phase: 1, altar: { act: 1 } }, F.SLIP.LIE7, F.SLIP.BLUFF7], [{ n: 7, phase: 4, altar: { act: 4 } }, F.SLIP.LAST, F.SLIP.FAKE]].forEach(function (c) {
    const o = F.slipOdds(c[0]), l = (count(false, {}, c[0])[s.a] || 0) / 4000, h = (count(true, {}, c[0])[s.a] || 0) / 4000;
    ok(o.lie === c[1] && o.truth === c[2] && Math.abs(l - c[1]) < 0.04 && Math.abs(h - c[2]) < 0.04, 'fight ' + c[0].n + ', phase ' + c[0].phase + ': with a lie ' + l + ', with a truth ' + h);
  });
  eq(F.slip(Object.assign({}, run, { freeRoad: false }), { n: 1, phase: 1 }, 1, seal(false)), null, 'none during the first lesson');
  let t = 1; while (F.slip(run, d, t, seal(false)) !== s.a) t++;
  eq(F.noteSlip(run, d, t, seal(false)), { sign: s.a, lie: true, lies: 1, n: 1 }, 'a sign is counted');
  run.slip = { a: 'eye', b: 'eye', n: 5 }; const f = F.slips(run); ok(f.a !== f.b && f.n[f.a][1] === 0, 'a broken record is made again');
  const next = R.Run.create(R.Run.repairMeta({ memory: { runs: 6 }, seenTutorial: true }), { seed: 11, now: 1 }); ok(F.slips(next).a !== s.a, 'the next run gives itself away differently');
}

console.log('test_forge: ' + (fails ? 'FAILED ' + fails + ' of ' + checks : 'ALL PASS - ' + checks) + ' checks');
process.exitCode = fails ? 1 : 0;
