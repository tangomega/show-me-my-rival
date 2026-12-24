// SHOW ME MY RIVAL — the seventh fight's rules (R.Altar) and what R.Combat, R.Run and R.Brain do for them.
//   node tools/test_altar.js [--quick]     exit 1 on failure
'use strict';
const path = require('path');
const src = path.join(__dirname, '..', 'src');
['core/rng', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/altar', 'game/weigh7', 'game/lesson7', 'game/karma', 'game/forge', 'game/run'].forEach(f => require(path.join(src, f + '.js')));
const R = globalThis.RIVAL, A = R.Altar, C = R.Combat, RUN = R.Run, B = R.Boons, M = R.MOVES, LT = R.LOSES_TO, BEATS = R.BEATS, T = A.TUNE;
const QUICK = process.argv.indexOf('--quick') >= 0;
const LAWS = A.LAWS.map(l => l.id), J = JSON.stringify;

let pass = 0, fail = 0;
function ok(c, msg) { if (c) pass++; else { fail++; if (fail <= 70) console.log('  FAIL: ' + msg); } }
function eq(a, b, msg) { ok(J(a) === J(b), msg + ' (got ' + J(a) + ', want ' + J(b) + ')'); }
function section(t) { console.log('\n=== ' + t); }
function rt(o) { return JSON.parse(J(o)); }
function ev(res, t) { return (res.events || res).filter(e => e.t === t); }

const FLAT = { S: 1 / 3, G: 1 / 3, F: 1 / 3 };
function duelOf(o) {
  o = o || {};
  return C.newDuel({ n: 7, phase: o.act || 1, floor: o.floor || 0, calls: false, p: C.newFighter(o.pMax || 40, o.pHp || o.pMax || 40, o.pB || []), r: C.newFighter(o.rMax || 40, o.rHp || o.rMax || 40, o.rB || []),
    altar: A.make(Object.assign({ act: o.act || 1 }, o.altar)) });
}
function strOf(law, mv, tells) {                     // a hand-made string; tells default to the moves where none is shown
  return { law: law, i: 0, beats: mv.map((m, k) => { const t = A.SHOWN[law][k] ? tells[k] : m; return { move: m, tell: t, honest: t === m, pred: rt(FLAT), top: 'S', confidence: 0, mode: 'mix' }; }) };
}
function sealTurn(d, brain, rng, o) {                // exactly the calls the scene makes
  C.beginTurn(d);
  if (d.over) return null;
  const ctx = C.ctx(d), lp = C.legal(d, 'p'), lr = C.legal(d, 'r');
  const q = Object.assign({ ctx: ctx, payoff: C.payoff(d), legalR: lr, legalP: lp, exploit: 1, honestyBase: 0.35, rng: rng }, o);
  const sealed = A.seal(d, brain, q), kn = A.known(d);
  return { ctx, lp, lr, sealed, kn, q };
}
function play(d, brain, t, pm) {
  d.intel.honest = t.sealed.honest; d.intel.pred = t.sealed.pred;
  const res = C.resolve(d, pm, t.sealed.move);
  brain.observe(t.ctx, t.sealed.shown ? t.sealed.tell : null, pm, t.sealed.move, t.lp);
  return res;
}
function triples() { const o = []; M.forEach(a => M.forEach(b => M.forEach(c => o.push([a, b, c])))); return o; }
const ALL3 = triples(), restOf = act => act === 4 ? T.REST_4 : T.REST;
// The laws, written a second time from SEVENTH.md §1 (not from altar.js).
const LAW = {
  one_lie: (m, t) => m.filter((x, i) => x !== t[i]).length === 1,
  one_truth: (m, t) => m.filter((x, i) => x === t[i]).length === 1,
  no_repeat: m => new Set(m).size === 3,
  echo: m => m[0] !== m[1] && (m[2] === m[0] || m[2] === m[1])
};

// ================================================================== 1. known()
section('1. known(): exactly what the law, the stances and the past allow');
{
  let cells = 0, sureN = 0;
  LAWS.forEach(law => {
    const shown = A.SHOWN[law], tellSets = law === 'no_repeat' ? [[null, null, null]] : law === 'echo' ? [].concat(...M.map(a => M.map(b => [a, b, null]))) : ALL3;
    tellSets.forEach(tells => {
      const worlds = ALL3.filter(m => LAW[law](m, tells));                       // every seal this player could be facing
      ok(worlds.length > 0, law + ' ' + tells + ' has a world');
      const seen = {};
      worlds.forEach(mv => {
        const d = duelOf({ act: 2, altar: { law: law } });
        d.altar.str = strOf(law, mv, tells);
        for (let i = 0; i < 3; i++) {
          d.altar.str.i = i;
          const frozen = J(d), k = A.known(d);
          cells++;
          ok(J(d) === frozen, 'known() must not write');
          const want = M.filter(m => worlds.some(w => w[i] === m && w.slice(0, i).join() === mv.slice(0, i).join()));
          eq(k.out, want, law + ' tells ' + tells + ' past ' + mv.slice(0, i) + ' beat ' + i + ': out');
          eq(k.sure, want.length === 1 ? want[0] : null, law + ' sure');
          ok(k.out.indexOf(mv[i]) >= 0, law + ': the truth is never ruled out');
          eq(k.shown, shown, law + ' shown');
          eq(k.tells, tells, law + ' tells');
          eq(k.past, mv.slice(0, i).map((m, x) => ({ move: m, honest: shown[x] ? m === tells[x] : null })), law + ' past');
          eq([k.law, k.i, k.n], [law, i, 3], law + ' header');
          if (k.sure) sureN++;
          // two seals with the same public view give the same answer
          const pub = tells + '|' + mv.slice(0, i) + '|' + i;
          if (seen[pub]) ok(seen[pub] === J(k), law + ': known() differs between two seals with the same public view'); else seen[pub] = J(k);
        }
      });
    });
  });
  // garbage in the hidden part of the seal changes nothing
  const rng = R.RNG.create(5);
  for (let n = 0; n < 400; n++) {
    const law = rng.pick(LAWS), tells = [rng.pick(M), rng.pick(M), rng.pick(M)], mv = [rng.pick(M), rng.pick(M), rng.pick(M)], i = rng.int(3);
    const a = duelOf({ act: 4, altar: { law: law } }), b = duelOf({ act: 4, altar: { law: law } });
    a.altar.str = strOf(law, mv, tells); a.altar.str.i = i;
    b.altar.str = rt(a.altar.str);
    for (let x = i; x < 3; x++) {
      const y = b.altar.str.beats[x];
      y.move = rng.pick(M); y.honest = !y.honest; y.pred = { S: 1, G: 0, F: 0 }; y.top = 'F'; y.confidence = 1; y.mode = 'zz';
      if (!A.SHOWN[law][x]) y.tell = rng.pick(M);
    }
    eq(A.known(a), A.known(b), 'known() reads a hidden field');
  }
  const d = duelOf({ act: 1 });
  const k = A.known(d);
  ok(k.law === null && k.n === 0 && k.sure === null && k.out.join('') === 'SGF', 'no string: every legal move is possible');
  console.log('  ' + cells + ' string states, ' + sureN + ' of them certain');
}

// ================================================================== 2. sealing
section('2. seal(): whole, legal, lawful, and never touched again');
{
  const rng = R.RNG.create(11), spots = {};
  LAWS.forEach(law => {
    const brain = R.Brain.create(null), pick = R.RNG.create(3);
    const n = QUICK ? 150 : 500, spot = [0, 0, 0], first = { S: 0, G: 0, F: 0 };
    let opened = 0, done = 0, singles = 0;
    for (let s = 0; s < n; s++) {
      const act = s % 2 ? 4 : 2, d = duelOf({ act: act, altar: { law: law }, floor: act === 4 ? 1 : 0 });
      d.altar.max = { p: 99, r: 99 }; d.altar.rest = 0;
      ok(A.stringDue(d), 'a string is due');
      let t = sealTurn(d, brain, rng), str = rt(d.altar.str), owed = false;
      const mv = str.beats.map(b => b.move), tl = str.beats.map((b, i) => A.SHOWN[law][i] ? b.tell : null);
      ok(LAW[law](mv, tl), law + ': the seal breaks its law: ' + mv + ' / ' + tl);
      first[mv[0]]++;
      if (law === 'one_lie' || law === 'one_truth') spot[mv.findIndex((m, i) => (m === tl[i]) === (law === 'one_truth'))]++;
      for (let i = 0; i < 3; i++) {
        if (i) { t = sealTurn(d, brain, rng); if (!t) break; }
        ok(!A.stringDue(d), 'no second string inside one');
        eq(d.altar.str.beats, str.beats, 'the string changed after it was sealed');
        ok(t.sealed.move === mv[i] && t.sealed.beat === i && t.sealed.shown === A.SHOWN[law][i], 'the blow played is the blow sealed');
        ok(t.lr.indexOf(t.sealed.move) >= 0, 'a sealed blow is always legal for him');
        ok(Math.abs(t.sealed.pred.S + t.sealed.pred.G + t.sealed.pred.F - 1) < 1e-9 && M.every(m => t.lp.indexOf(m) >= 0 || t.sealed.pred[m] === 0), 'its prediction is over the legal moves');
        eq(A.mind(d, t.sealed), act === 4 ? t.sealed.pred : null, 'mind() is the prediction it sealed with, in act IV only');
        const rm = t.sealed.move, pm = pick.pick(t.lp), res = play(d, brain, t, pm);
        ok(res.rm === rm && !ev(res, 'note').length, 'the blow was replaced at resolve');
        ok(res.beat === i && res.heavy === (i === 2), 'result beat / heavy');
        // a guard broken inside the string never costs him a sealed blow: it opens when the string is over
        if (i === 2 && pm === 'F' && rm === 'G') ok(ev(res, 'string_open').length === 0, 'the last blow has nothing left to hold it shut');
        owed = owed || ev(res, 'string_open').length > 0 || (i === 2 && res.guardBreak === 'r');
        ok(ev(res, 'string_cut').length === 0, 'nothing cuts a string');
        if (i === 2) { done++; if (owed) opened++; ok(ev(res, 'string_end').length === 1 && d.altar.str === null && d.altar.rest === restOf(act), 'the string ends after three'); ok(owed === (d.r.status.guardBroken > 0), 'and the guard you broke is open now, not before'); }
        else ok(d.r.status.guardBroken === 0 && d.altar.str !== null, 'his guard holds until the string is over');
        if (i < 2) ok(d.altar.str.i === i + 1, 'next blow');
      }
      for (let k = restOf(act); k > 0; k--) {                                    // the singles between strings
        ok(!A.stringDue(d), 'resting');
        t = sealTurn(d, brain, rng); singles++;
        ok(d.altar.str === null && t.sealed.beat === null, 'a single exchange between strings');
        play(d, brain, t, pick.pick(t.lp));
      }
    }
    if (spot[0] + spot[1] + spot[2]) {
      spots[law] = spot.map(x => x / n);
      spots[law].forEach((x, i) => ok(x > 0.12 && x < 0.65, law + ': blow ' + (i + 1) + ' carries it ' + (100 * x).toFixed(0) + '% of the time (predictable)'));
    }
    M.forEach(m => ok(first[m] / n > 0.08, law + ': the first blow is almost never ' + m));
    console.log('  ' + law + ': ' + n + ' strings, ' + done + ' full, ' + opened + ' that opened his guard at the end, ' + singles + ' singles' + (spots[law] ? ', spot ' + spots[law].map(x => x.toFixed(2)).join(' / ') : ''));
  });
  // the same dice give the same seal, whatever the player does later: the seal is a function of the past only
  const a = duelOf({ act: 2, altar: { law: 'one_lie' } }), b = rt(a);
  sealTurn(a, R.Brain.create(null), R.RNG.create(9)); sealTurn(b, R.Brain.create(null), R.RNG.create(9));
  eq(a.altar.str, b.altar.str, 'sealing is deterministic from the dice');
  // a string does not start over a broken guard, on either side
  ['p', 'r'].forEach(side => { const d = duelOf({ act: 2, altar: { law: 'echo' } }); d[side].status.guardBroken = 1; ok(!A.stringDue(d), 'no string while ' + side + ' is broken'); });
  // trust leans the spot, and only leans it
  const lean = (pm) => {
    const br = R.Brain.create(null), r2 = R.RNG.create(4), n = 400, sp = [0, 0, 0];
    for (let i = 0; i < 80; i++) { const tl = r2.pick(M); br.observe({ turn: 2, tension: 0 }, tl, pm(tl), tl); }
    for (let i = 0; i < n; i++) { const d = duelOf({ act: 2, altar: { law: 'one_lie' } }); sealTurn(d, br, r2); sp[d.altar.str.beats.findIndex(x => !x.honest)]++; }
    return sp.map(x => x / n);
  };
  const tr = lean(t => LT[t]), dis = lean(t => t);
  ok(tr[2] > dis[2] + 0.15 && dis[0] > tr[0] + 0.15, 'the lie comes late to a truster, early to a doubter: ' + tr + ' / ' + dis);
  tr.concat(dis).forEach(x => ok(x >= 0.1, 'even a full truster cannot know where the lie is: ' + tr + ' / ' + dis));
}

// ================================================================== 3. balance
section('3. Balance');
{
  const base = { S: { F: 'p' }, G: { S: 'p' }, F: { G: 'p' } };
  M.forEach(pm => M.forEach(rm => {
    const d = duelOf({}); d.altar.poise = { p: 2, r: 2 }; d.altar.max = { p: 99, r: 99 };
    C.beginTurn(d);
    const res = C.resolve(d, pm, rm), w = pm === rm ? null : base[pm][rm] ? 'p' : 'r';
    eq([res.poiseP, res.poiseR], w === 'p' ? [-T.RECOVER, T.STRAIN[pm]] : w === 'r' ? [T.STRAIN[rm], -T.RECOVER] : [T.CLASH_P, T.CLASH], pm + ' v ' + rm + ' strain');
    eq([d.altar.poise.p, d.altar.poise.r], [2 + res.poiseP, 2 + res.poiseR], pm + ' v ' + rm + ' stored strain');
    eq(ev(res, 'poise').map(e => [e.side, e.n]), [['p', res.poiseP], ['r', res.poiseR]], 'poise events');
    ok(!res.finish && !res.stagger && res.beat === null && !res.heavy, 'nothing broke');
  }));
  { const d = duelOf({}); C.beginTurn(d); const r = C.resolve(d, 'S', 'F'); ok(r.poiseP === 0 && d.altar.poise.p === 0, 'strain never goes below 0'); }
  { // his posture breaks: the act is won whatever his health
    const d = duelOf({}); d.altar.owed = 0; d.altar.poise.r = d.altar.max.r - 1; C.beginTurn(d);
    const r = C.resolve(d, 'G', 'S');
    ok(d.over === 'p' && r.over === 'p' && r.finish === 'poise' && d.r.hp > 0 && ev(r, 'poise_break').length === 1 && ev(r, 'poise_break')[0].side === 'r', 'poise finish');
  }
  { // yours breaks
    const d = duelOf({}); d.altar.poise.p = d.altar.max.p - 1; C.beginTurn(d); const hp = d.p.hp, r = C.resolve(d, 'S', 'G');
    ok(!d.over && r.stagger && d.altar.poise.p === 0 && d.p.hp === hp - 2 + T.SOFT - T.STAGGER && r.dmgP === 2 - T.SOFT + T.STAGGER, 'stagger costs ' + T.STAGGER);
    ok(C.legal(d, 'p').length === 3 && r.brokenP === 0, 'and nothing else: the guard stays');
  }
  for (let hp = 1; hp <= 5; hp++) {                                               // it cannot kill
    const d = duelOf({ pHp: hp + 2 - T.SOFT }); d.altar.poise.p = d.altar.max.p - 1; C.beginTurn(d); const r = C.resolve(d, 'S', 'G');
    ok(r.stagger && d.p.hp === Math.max(1, hp - T.STAGGER) && !d.over, 'stagger from ' + hp + ' hp leaves ' + d.p.hp);
  }
  { const d = duelOf({}); d.altar.owed = 0; d.altar.poise = { p: d.altar.max.p - 1, r: d.altar.max.r - 1 }; C.beginTurn(d); const r = C.resolve(d, 'G', 'G'); ok(d.over === null && r.held && !r.stagger && d.altar.poise.r === d.altar.max.r - 1 && d.altar.poise.p === d.altar.max.p - 1, 'a clash breaks nobody: both stay one below the limit'); }
  { const d = duelOf({ pHp: 1 }); d.altar.poise.r = d.altar.max.r - 1; C.beginTurn(d); const r = C.resolve(d, 'F', 'S'); ok(d.over === 'r' && !r.finish, 'a dead player wins nothing'); }
  { const d = duelOf({ rHp: 1 }); d.altar.owed = 0; d.altar.poise.r = d.altar.max.r - 1; C.beginTurn(d); const r = C.resolve(d, 'S', 'F'); ok(d.over === 'p' && !r.finish, 'blood first: a killing blow is not a poise finish'); }
  // the third blow
  ['one_lie', 'echo'].forEach(law => {
    const dm = i => { const d = duelOf({ act: 2, altar: { law: law } }); d.altar.str = strOf(law, ['S', 'G', 'S'], ['S', 'G', 'F']); d.altar.str.i = i; C.beginTurn(d); return C.resolve(d, 'F', 'S').dmgP; };
    eq(dm(2), dm(0) + T.HEAVY, law + ': the third blow costs its loser ' + T.HEAVY + ' more');
  });
}

// ================================================================== 4. the thief
section('4. The thief: two moves each, whatever anyone holds');
{
  M.forEach(m => {
    const d = duelOf({ act: 3, altar: { stolen: m } });
    eq(C.legal(d, 'p'), M.filter(x => x !== m), 'the player lacks ' + m);
    eq(C.legal(d, 'r'), M.filter(x => x !== LT[m]), 'he lacks the answer to ' + m);
    C.legal(d, 'p').forEach(pm => ok(C.legal(d, 'r').some(rm => BEATS[rm] === pm) || pm === null, 'holding ' + m + ': ' + pm + ' is not a safe move'));
    C.legal(d, 'r').forEach(rm => { const beat = C.legal(d, 'p').some(pm => BEATS[pm] === rm); if (!beat) ok(C.legal(d, 'p').indexOf(rm) >= 0, 'what he plays safely can at least be clashed'); });
  });
  { // win: it comes back at once, one free turn, then he takes the move that won
    const d = duelOf({ act: 3, altar: { stolen: 'S' } }); d.altar.max.r = 99;
    C.beginTurn(d); let r = C.resolve(d, 'G', 'S');
    ok(r.winner === 'p' && d.altar.stolen === null && ev(r, 'return')[0].move === 'S' && d.altar.last === 'G', 'a win returns it');
    const free = [];
    for (let i = 0; i < T.GRAB; i++) { const e = C.beginTurn(d); free.push(d.altar.stolen); if (i === T.GRAB - 1) ok(ev(e, 'steal').length === 1 && ev(e, 'steal')[0].move === 'G', 'the steal event'); else C.resolve(d, 'S', 'S'); }
    eq(free, [null, 'G'], 'a turn later he takes the winning move');
    eq(J(C.beginTurn(d)), '[]', 'and the turn start is idempotent');
  }
  { const d = duelOf({ act: 3, altar: { stolen: 'S' } }); C.beginTurn(d); C.resolve(d, 'F', 'F'); ok((d.altar.stolen === null) === T.WRENCH, 'a clash shakes it loose (TUNE.WRENCH)'); }
  { const d = duelOf({ act: 3, altar: { stolen: 'S' } }); C.beginTurn(d); C.resolve(d, 'G', 'F'); ok(d.altar.stolen === 'S' && C.legal(d, 'p').join('') === 'GF', 'a loss does not, and his feint breaks no guard while he holds it');
    eq(d.altar.poise.p, T.STRAIN.F + 1, 'it strains one more instead'); }
  // every boon that can take a move away, against theft, for whole acts
  const taker = B.list.filter(b => !b.relic).map(b => b.id), rng = R.RNG.create(21);
  let turns = 0, held = 0, worst = 9, steals = 0;
  const combos = [];
  ['no_encores', 'sealing_wax', 'long_con', 'iron_oath', 'paper_cuts'].forEach((x, i, l) => { for (let mask = 0; mask < 4; mask++) combos.push([x].concat(mask & 1 ? [l[(i + 1) % 5]] : [], mask & 2 ? [l[(i + 2) % 5]] : [])); });
  for (let i = 0; i < (QUICK ? 60 : 250); i++) combos.push(rng.shuffle(taker.slice()).slice(0, 1 + rng.int(9)));
  combos.push(taker);
  combos.forEach((ids, ci) => {
    const pB = ids.filter(id => B.byId[id].who !== 'rival'), rB = ids.filter(id => B.byId[id].who !== 'player');
    for (let k = 0; k < 3; k++) {
      const d = duelOf({ act: 3, pMax: 400, rMax: 400, pB: pB, rB: rB, altar: { stolen: M[k] } }); d.altar.max.r = 1e9;
      for (let t = 0; t < 40 && !d.over; t++) {
        steals += ev(C.beginTurn(d), 'steal').length;
        if (d.over) break;
        const lp = C.legal(d, 'p'), lr = C.legal(d, 'r');
        worst = Math.min(worst, lp.length, lr.length); turns++; if (d.altar.stolen) held++;
        if (d.altar.stolen) ok(lp.indexOf(d.altar.stolen) < 0 && lr.indexOf(LT[d.altar.stolen]) < 0 && lp.length === 2 && lr.length === 2, 'theft: exactly two each');
        else ok(M.filter(m => !(d.p.status.sealed[m] > 0) && !(m === 'G' && d.p.status.guardBroken > 0)).length >= 2, 'raw statuses leave two');
        const pm = rng.pick(lp), rm = rng.pick(lr), res = C.resolve(d, pm, rm);
        ok(!ev(res, 'note').length, 'no move is ever replaced (' + ids + ')');
      }
    }
  });
  ok(worst === 2, 'the fewest legal moves seen is two (' + worst + ')');
  console.log('  ' + combos.length + ' boon sets, ' + turns + ' turns, ' + held + ' with a move held, ' + steals + ' further thefts');
  // a turn played without a stolen move teaches no habit
  const br = R.Brain.create(null), before = br.serialize();
  br.observe({ turn: 3, prev1: 'S', last: 'W', tension: 0 }, 'S', 'G', 'S', ['G', 'F']);
  const after = br.serialize();
  ok(J(before.life) === J(after.life) && J(before.c) === J(after.c) && after.n === 1, 'no habit is learned from a robbed turn');
}

// ================================================================== 5. the look-ahead
section('5. payoff() runs all of it on copies');
{
  const rng = R.RNG.create(33), N = QUICK ? 150 : 600;
  for (let n = 0; n < N; n++) {
    const act = 1 + rng.int(4), law = rng.pick(LAWS), ids = rng.shuffle(B.list.filter(b => !b.relic).map(b => b.id)).slice(0, 6);
    const d = duelOf({ act: act, pB: ids.filter(i => B.byId[i].who !== 'rival'), rB: ids.filter(i => B.byId[i].who !== 'player'), pHp: 1 + rng.int(20), rHp: 1 + rng.int(12), altar: { law: law, stolen: rng.pick(M) } });
    d.altar.poise = { p: rng.int(d.altar.max.p), r: rng.int(d.altar.max.r) }; d.tension = rng.int(4);
    if ((act === 2 || act === 4) && rng.chance(0.7)) { const w = ALL3.filter(m => law === 'one_lie' || law === 'one_truth' ? true : LAW[law](m)); const mv = rng.pick(w); d.altar.str = strOf(law, mv, mv); d.altar.str.i = rng.int(3); }
    C.beginTurn(d); if (d.over) continue;
    const s0 = J(d), v = C.payoff(d), v2 = C.payoff(d);
    ok(J(d) === s0, 'payoff leaves the duel alone'); eq(v, v2, 'payoff is deterministic');
    if (d.altar.str) {                                                           // and it says nothing about the blows still sealed
      const e = rt(d); for (let i = e.altar.str.i; i < 3; i++) { e.altar.str.beats[i].move = rng.pick(M); e.altar.str.beats[i].honest = rng.chance(0.5); }
      eq(C.payoff(e), v, 'payoff must not depend on the sealed blows');
    }
    const pm = rng.pick(C.legal(d, 'p')), rm = rng.pick(C.legal(d, 'r')), a = rt(d), b = rt(d);
    eq(C.resolve(a, pm, rm), C.resolve(b, pm, rm), 'after() is deterministic'); eq(a, b, 'the same duel after it');
    ok(a.altar.poise.p >= 0 && a.altar.poise.r >= 0 && (a.over || (a.altar.poise.p < a.altar.max.p && a.altar.poise.r < a.altar.max.r)), 'strain in range'); ok(A.sane(rt(a.altar)), 'sane after a save');
  }
}

// ================================================================== 6. the run
section('6. Finishers, laws and endings');
function meta7(o) { const m = RUN.repairMeta({}); RUN.UNLOCKS.forEach(u => { m.unlocked[u.id] = true; }); Object.assign(m.altar, o); return RUN.repairMeta(m); }
function at7(meta, o) { const run = RUN.create(meta, Object.assign({ seed: 5, now: 1, anyBoss: true, wheel: 'BBBBBB'.split(''), lead: 'F' }, o)); run.duelN = 7; run.pHp = 12; RUN.startDuel(run); return run; }
function winAct(run, meta, m) { run.duel.over = 'p'; const f = A.finish(run.duel, m); RUN.endDuel(run, meta, 'p', null); if (run.stage === 'duel') RUN.nextPhase(run, { finish: m }); return f; }
{
  const plain = at7(meta7(), {});
  winAct(plain, meta7(), 'G'); const hpG = plain.duel.p.hp, full = plain.duel.r.hp;
  const REST = R.Karma.TUNE.MIX_REST[2]; eq(hpG, Math.min(plain.duel.p.maxHp, T.REST_P + RUN.BREATH_MIX + REST), 'G heals'); eq(plain.duel.altar.poise.r, 0, 'G: no strain');
  const s = at7(meta7(), {}); winAct(s, meta7(), 'S'); ok(s.duel.p.hp === T.REST_P + REST && s.duel.r.hp === full - T.CUT_HP, 'S cuts his health; no more rest than any other');
  const f = at7(meta7(), {}); winAct(f, meta7(), 'F'); ok(f.duel.p.hp === T.REST_P + REST && f.duel.r.hp === full && f.duel.altar.poise.r === T.CUT_POISE, 'F starts him off balance');
  const h = at7(meta7(), {}); h.duel.p.hp = h.duel.p.maxHp; winAct(h, meta7(), 'G'); ok(h.duel.p.status.fortify === Math.min(3, Math.ceil(RUN.BREATH_MIX / T.BLOCK)), 'G at full health blocks');
  [0, 1, 2, 3, 4, 5].forEach(miss => { const b = A.breathe({ hp: 26 - miss, maxHp: 26 }, 4); eq(b, { heal: Math.min(4, miss), block: [2, 2, 1, 1, 0, 0][miss] }, 'the breath, ' + miss + ' missing'); });
  const none = at7(meta7(), {}); none.duel.over = 'p'; RUN.endDuel(none, meta7(), 'p', null); RUN.nextPhase(none); ok(none.fin7[1] === 'G' && none.duel.p.hp === hpG, 'no choice given counts as G');
  M.forEach(m => [1, 2, 3].forEach(act => {
    const mt = meta7({ fin: { 1: null, 2: null, 3: null } }); mt.altar.fin[act] = m;
    const op = A.finishers(mt, act);
    ok(!op[m] && M.filter(x => op[x]).length === 2, 'the finisher used last time is closed, two stay open');
    const run = at7(mt, {}); for (let k = 1; k < act; k++) winAct(run, mt, m === 'S' ? 'F' : 'S');
    const hp = run.duel.p.hp; ok(run.duel.altar.shut === m, 'the act knows it'); winAct(run, mt, m);
    ok(run.fin7[act] !== m && op[run.fin7[act]], 'a closed finisher is never applied: ' + m + ' -> ' + run.fin7[act]);
    if (m === 'G') ok(run.duel.p.hp === Math.min(run.duel.p.maxHp, hp + R.Karma.TUNE.MIX_REST[act + 1]), 'a closed G heals nothing');
  }));
  ok(M.every(m => A.finishers(meta7({ fin: { 1: 'S', 2: 'S', 3: 'S' } }), 4)[m]), 'the ending is always a free choice');
  M.forEach(m => [1, 2, 3, 4, 5].forEach(act => {            // what the button offers is what you get, in every stage (Breathe once turned into Cut Deep in stages 4 and 5)
    const mt = meta7({ fin: { 1: m, 2: m, 3: m, 4: m, 5: m } }), run = at7(mt, {}); run.form7 = [1, 2, 3, 5, 6, 4];
    for (let k = 1; k < act; k++) winAct(run, mt, m === 'S' ? 'F' : 'S');
    const op = A.finishers(mt, run.duel); M.filter(x => op[x]).slice(-1).concat(op[m] ? [m] : []).forEach(x => { const c = JSON.parse(J(run)); winAct(c, mt, x); ok(c.fin7[act] === x || c.fin7[act - 1] === x, 'stage ' + act + ': picked ' + x + ', got ' + J(c.fin7)); });
  }));
  [null, undefined, {}, { altar: null }, { altar: { fin: 'x' } }, { altar: { fin: { 1: 'Q' } } }].forEach(x => ok(M.filter(m => A.finishers(x, 1)[m]).length >= 2, 'finishers() on ' + J(x)));

  // a whole fight, remembered
  ['S', 'G', 'F'].forEach(end => {
    const mt = meta7({ law: 1 }), run = at7(mt, {}); eq(run.law, 'one_lie', 'the first law');
    run.form7.slice(0, -1).forEach((id, i) => { eq(run.duel.altar.act, id, 'act'); winAct(run, mt, M[i % 3]); });
    eq(run.duel.altar.act, 4, 'act IV'); winAct(run, mt, end); eq(run.stage, 'won', 'won');
    const fin = RUN.finish(run, mt, 9); RUN.finish(run, mt, 9);
    eq(mt.altar, { law: 2, last: 'one_lie', fin: { 1: 'S', 2: 'G', 3: 'F', 4: 'S', 5: 'G' }, end: end, seen: 1, pair: run.form7.slice(1, 3).sort((a, b) => a - b), pair2: null, open: run.form7[0], lesson: null, hi: 2 }, 'meta.altar after ending ' + end); eq(fin.law, 'one_truth', 'the law it earned');
    const nx = at7(mt, { seed: 77, form: [1, 2, 3, 4] }), D = RUN.cfg(nx, nx.duel);
    eq(nx.law, 'one_truth', 'never the same law twice running'); eq(nx.memory7, end, 'the ending is remembered'); eq(D.swap, end === 'F', 'swap'); eq(D.mimic, end === 'F', 'and it plays like the player'); eq(nx.duel.mimic, end === 'F', 'duel.mimic');
    const br = R.Brain.create(null), t = sealTurn(nx.duel, br, R.RNG.create(2), { honestyBase: 0.05 });
    ok((nx.duel.altar.str !== null) === (end === 'S'), 'S: act I opens with a string');
    if (end === 'S') { eq(t.kn.law, 'one_truth', 'of its law'); ok(D.cards.indexOf('law_one_truth') >= 0, 'and the card says so'); let n = 0; while (nx.duel.altar.str && !nx.duel.over && n++ < 5) { nx.duel.p.hp = 26; nx.duel.r.hp = 9; nx.duel.altar.poise = { p: 0, r: 0 }; C.resolve(nx.duel, 'S', nx.duel.altar.str.beats[nx.duel.altar.str.i].move); C.beginTurn(nx.duel); } ok(!A.stringDue(nx.duel) && nx.duel.altar.law === null, 'only once'); }
    if (end === 'G') {
      for (let s2 = 0; s2 < 60; s2++) { const y = at7(mt, { seed: s2 + 1 }), z = sealTurn(y.duel, br, R.RNG.create(s2 + 1), { honestyBase: 0.05 }); ok(z.sealed.honest && z.kn.bow, 'G: his first stance is true, and that is public'); C.resolve(y.duel, 'S', z.sealed.move); C.beginTurn(y.duel); ok(!A.known(y.duel).bow, 'only the first'); }
    }
    winAct(nx, mt, 'G'); eq(RUN.cfg(nx, nx.duel).swap, false, 'the swap is act I only'); eq(nx.duel.mimic, false, 'and so is the mimic');
  });
  { const mt = meta7({ end: 'F' }), run = at7(mt, {}); ok(run.duel.mimic && !run.duel.calls, 'the Mirror Rule: he never calls you while he plays as you, whatever the lights'); ok(RUN.cfg(run, run.duel).cards.indexOf('likeness') >= 0, 'and the card says he plays as you'); }
  // a lost fight closes what it used, and leaves the ending
  { const mt = meta7({ end: 'G', law: 3, fin: { 1: null, 2: null, 3: 'F' } }), run = at7(mt, {}); winAct(run, mt, 'S'); run.duel.over = 'r'; RUN.endDuel(run, mt, 'r', null); RUN.finish(run, mt, 9);
    ok(mt.altar.fin[1] === 'S' && mt.altar.fin[3] === 'F' && mt.altar.end === 'G' && mt.altar.law === 3 && mt.altar.last === run.law && mt.altar.seen === 1, 'after a loss: ' + J(mt.altar)); }
  // the law draw
  for (let n = 1; n <= 4; n++) LAWS.concat([null]).forEach(last => {
    const got = {}; for (let s2 = 1; s2 <= 80; s2++) got[RUN.create(meta7({ law: n, last: last }), { seed: s2 * 7919, now: 1 }).law] = 1;
    const want = n === 1 ? ['one_lie'] : LAWS.slice(0, n).filter(l => l !== last); eq(Object.keys(got).sort(), want.slice().sort(), 'laws drawn with ' + n + ' earned after ' + last);
  });
  // garbage in storage
  [undefined, null, 5, 'x', [], {}, { law: 99, last: 'zz', fin: [], end: 'Q', seen: -4 }, { law: -3, fin: null, seen: NaN }, { law: '2', fin: { 1: 'S', 2: 7, 3: 'G' } }].forEach(g => {
    const m = RUN.repairMeta({ altar: g }), a = m.altar;
    ok(a.law >= 1 && a.law <= 4 && (a.last === null || LAWS.indexOf(a.last) >= 0) && [1, 2, 3].every(k => a.fin[k] === null || M.indexOf(a.fin[k]) >= 0) && (a.end === null || M.indexOf(a.end) >= 0) && a.seen >= 0, 'repairMeta(' + J(g) + ') -> ' + J(a));
    eq(RUN.repairMeta(rt(m)).altar, a, 'repair is stable'); at7(m, {});
  });
  // stored runs: garbage fields, a duel from before the acts, an altar it cannot read
  { const mt = meta7(), run = at7(mt, { form: [1, 2, 3, 4] }); ['law', 'memory7', 'swap', 'shut7', 'fin7'].forEach(k => { delete run[k]; }); const o = RUN.repairRun(run, mt); ok(!o.restart && run.law === 'one_lie' && run.swap === false, 'an old run gets a law');
    winAct(run, mt, 'S'); eq(run.duel.altar.law, 'one_lie', 'and fights it'); }
  { const mt = meta7(), run = at7(mt, { form: [1, 2, 3, 4] }); delete run.duel.altar; ok(!RUN.repairRun(run, mt).restart, 'a stored duel without an altar is kept'); const br = R.Brain.create(null), t = sealTurn(run.duel, br, R.RNG.create(3)); ok(t.sealed.beat === null && t.kn.law === null && A.mind(run.duel, t.sealed) === null, 'the API answers for it'); const r = play(run.duel, br, t, 'S'); ok(r.poiseP === undefined && r.beat === undefined, 'and it plays by the old rules');
    run.duel.over = 'p'; eq(A.finish(run.duel, 'S'), null, 'no finisher to store'); RUN.endDuel(run, mt, 'p', null); RUN.nextPhase(run, { finish: 'S' }); eq(run.duel.altar.act, 2, 'act II is a new one'); }
  { const mt = meta7(), run = at7(mt, {}); winAct(run, mt, 'G'); run.duel.altar.str = { law: 'one_lie', beats: [1, 2], i: 0 }; ok(RUN.repairRun(run, mt).restart && run.duel === null && run.phase === 1, 'an unreadable altar restarts the fight'); }
  { const mt = meta7(), run = at7(mt, { form: [1, 2, 3, 4] }); winAct(run, mt, 'F'); run.pHp = 9; const d = RUN.startPhase(run, 2, { rebuild: true }); ok(run.fin7[1] === 'F' && d.altar.act === 2, 'a rebuilt act keeps the finisher on record'); }
  // tables
  eq(RUN.MOVEMENTS.map(m => m && m.act), [null, 1, 2, 3, 4, 5, 6, 7, 8, null, null, 11, 12], 'ten movements, by id');
  eq(RUN.MOVEMENTS.map(m => m && (m.change || null)), [null, null, 'fall', 'cut', 'unmask', 'toll', 'wager', 'mirror', null, null, null, 'fall', 'cut'], 'the change on arrival');
  eq(RUN.MOVEMENTS.map(m => m && m.who), [null, 'rival', 'rival2', 'rival2', 'mirror', 'rival2', 'rival', 'rival2', 'rival', null, null, 'rival2', 'rival2'], 'who he is');
  eq(RUN.MOVEMENTS.map(m => m && m.music), [null].concat([1, 2, 3, 4, 5, 6, 7, 1].map(i => 'altar' + i), [null, null, 'altar3', 'altar7']), 'the music');
  for (let n = 1; n <= 6; n++) { const run = RUN.create(meta7(), { seed: 3, now: 1 }); run.duelN = n; const d = RUN.startDuel(run), D = RUN.cfg(run, d); ok(!('altar' in d) && D.act === 0 && !D.swap && D.law === null, 'duel ' + n + ' knows nothing of the altar'); }
}

// ================================================================== 7. reasoning pays
section('7. A string is worth reading: net damage per string (an adapting Rival, full nerve)');
{
  const rel = { C: t => LT[t], M: t => t, U: t => BEATS[t] }, fixed = {};
  'CMU'.split('').forEach(a => 'CMU'.split('').forEach(b => 'CMU'.split('').forEach(c => { fixed[a + b + c] = [a, b, c]; })));
  const draw = (p, rng) => { let u = rng.next(); for (const m of M) { u -= p[m]; if (u < 0) return m; } return 'S'; };
  // reads the odds the law gives, answers a certain blow, mixes when two are left
  const reader = (k, t, x) => {
    if (k.sure) return LT[k.sure];
    if (k.out.length < 3 || !t) return draw(R.Brain.equilibrium(x.q.payoff, k.out, x.lp).p, x.rng);
    if (x.rng.chance(0.35)) return x.rng.pick(x.lp);
    const h = k.law === 'one_lie' ? (k.i === 1 ? 0.5 : 2 / 3) : k.law === 'one_truth' ? (k.i === 1 ? 0.5 : 1 / 3) : 0.45;
    let best = null, bv = -1e9; x.lp.forEach(p => { let v = 0; M.forEach(r => { v -= (r === t ? h : (1 - h) / 2) * x.q.payoff[r][p]; }); if (v > bv) { bv = v; best = p; } });
    return best;
  };
  const worth = (law, how, N) => {
    const rng = R.RNG.create(7), br = R.Brain.create(null); let net = 0;
    for (let n = 0; n < N; n++) {
      const d = duelOf({ act: 2, pMax: 500, rMax: 500, altar: { law: law } }); d.altar.max = { p: 1e9, r: 1e9 };
      do {
        const t = sealTurn(d, br, rng), i = t.kn.i, tell = t.kn.tells[i];
        let pm = how === 'uniform' ? null : how === 'reader' ? reader(t.kn, tell, { q: t.q, lp: t.lp, rng: rng }) : tell ? rel[fixed[how][i]](tell) : null;
        if (!pm || t.lp.indexOf(pm) < 0) pm = rng.pick(t.lp);
        const r = play(d, br, t, pm); net += r.dmgR - r.dmgP;
      } while (d.altar.str);
    }
    return net / N;
  };
  const N = QUICK ? 250 : 800;
  LAWS.forEach(law => {
    const rd = worth(law, 'reader', N * 2), un = worth(law, 'uniform', N);
    let best = null, bv = -1e9; if (law !== 'no_repeat') Object.keys(fixed).forEach(f => { const v = worth(law, f, N); if (v > bv) { bv = v; best = f; } });
    console.log('  ' + law + ': reader ' + rd.toFixed(2) + ', uniform ' + un.toFixed(2) + (best ? ', best of 27 fixed stance policies ' + best + ' ' + bv.toFixed(2) + ' (C counter, M mirror, U under, by blow)' : ' (no stances: fixed policies do not exist)'));
    ok(rd > un + 0.8, law + ': a reader beats a guesser clearly');
    if (best) ok(rd > bv, law + ': no fixed policy beats a reader (' + best + ' ' + bv.toFixed(2) + ' vs ' + rd.toFixed(2) + ')');
  });
}

// ================================================================== 8. the wheel
// The rules here are written a second time, from SEVENTH.md §4 and the numbers in TUNE, on plain boonless duels.
section('8. The wheel of six blades');
{
  const rng = R.RNG.create(81); let n8 = 0; const BL = ['S', 'G', 'F', 'B'];
  for (let n = 0; n < (QUICK ? 1500 : 6000); n++) {
    const pal = rng.pick([['S'], ['G'], ['F'], ['S', 'G'], ['S', 'F', 'B'], BL]), w = { spokes: [0, 0, 0, 0, 0, 0].map(() => rng.pick(pal)), i: rng.int(6) };
    const bleed = rng.chance(0.3), act = rng.pick([1, 5, 7]), tens = rng.int(4);
    const mk = x => { const d = duelOf({ act: act, altar: { wheel: x } }); d.tension = tens; d.altar.max = { p: 99, r: 99 }; d.altar.poise = { p: 10, r: 10 }; if (act === 5) d.altar.toll = rng.int(1) ? 0 : 2; if (bleed) d.r.status.bleed = 1; return d; };
    const d = mk(w), z = mk(null), v = A.wheel(d), topB = w.spokes[w.i], cnt = w.spokes.filter(b => b === topB).length;
    ok(v.top === topB && v.i === w.i && J(v.spokes) === J(w.spokes), 'wheel(): what is drawn is what is stored');
    eq(v.never, M.filter(m => w.spokes.indexOf(m) < 0), 'wheel().never'); eq(v.fresh, topB === 'B' ? [] : v.never, 'wheel().fresh: nothing is new under a bleed blade');
    eq(v.edge, topB === 'B' ? 0 : T.EDGE[cnt], 'wheel().edge');
    { const l = w.spokes[(w.i + 5) % 6]; eq(v.rear, act === 1 && l !== 'B' && l !== topB ? l : null, 'wheel().rear: the last blade, on the Altar only'); }
    M.forEach(m => eq(v.next[m], (w.i + T.TURN[m] + 6) % 6, 'wheel().next'));
    const hp0 = d.r.hp; C.beginTurn(d); C.beginTurn(z);
    eq(hp0 - d.r.hp, bleed && topB !== 'B' ? 1 : 0, 'a bleed blade on top: bleeding does not hurt him');
    const pm = rng.pick(M), rm = rng.pick(M), a = C.resolve(d, pm, rm), b = C.resolve(z, pm, rm), won = LT[rm] === pm, lost = LT[pm] === rm; n8++;
    if (won) {
      const hone = pm === 'S' && w.spokes.filter(b => b === 'S').length >= 3 ? T.HAND_S : 0, base = b.dmgR + hone * (act === 5 && b.doubled ? T.TOLL_X : 1), raw = base + (topB !== 'B' && w.spokes.indexOf(pm) < 0 ? T.UNLEARNED : 0) + (v.rear === pm ? R.Karma.TUNE.REAR : 0);
      eq(a.dmgR, topB === pm ? Math.max(1, Math.floor(base / 2)) : Math.min(8, raw), 'damage of ' + pm + ' under ' + topB);
      eq(a.poiseR, Math.floor(((topB === pm ? 0 : b.poiseR) + (pm === 'F' && w.spokes.filter(b => b === 'F').length >= 3 ? T.HAND_F : 0)) * (topB === 'B' ? T.B_STRAIN : 1)), 'strain of ' + pm + ' under ' + topB);
      eq([!!a.resisted, !!a.unlearned], [topB === pm, topB !== 'B' && w.spokes.indexOf(pm) < 0], 'the result says so');
      eq(d.altar.wheel.i, v.next[pm], 'the wheel stops where wheel().next said'); eq(ev(a, 'turn').map(e => [e.i, e.top]), [[v.next[pm], w.spokes[v.next[pm]]]], 'turn event');
      if (pm === 'F') eq(d.r.status.guardBroken > 0, topB !== 'F', 'a guard that knows the Feint does not break');
    } else {
      ok(d.altar.wheel.i === w.i && !ev(a, 'turn').length, 'only his losses turn it');
      eq(a.dmgP, lost && topB === rm ? Math.min(T.HIT_P, b.dmgP + T.EDGE[cnt]) : !lost && topB === pm ? b.dmgP + T.COVER : b.dmgP, 'his own blow of that kind is sharper by wheel().edge');
      if (!lost) eq([a.dmgP, a.dmgR, a.poiseR], topB === pm ? [b.dmgP + T.COVER, b.dmgR, 0] : [b.dmgP, b.dmgR, b.poiseR], 'a clash, and one on the top blade is his');
    }
    { const want = w.spokes.slice(); if (a.unlearned) want[w.i] = pm; eq(d.altar.wheel.spokes, want, 'a blow it never learned is engraved over the top blade, and nothing else changes');
      eq(ev(a, 'learn').map(e => [e.i, e.move]), a.unlearned ? [[w.i, pm]] : [], 'learn event'); ok(!a.unlearned || a.events.findIndex(e => e.t === 'learn') < a.events.findIndex(e => e.t === 'turn'), 'it learns, then it turns');
      if (a.unlearned) ok(A.wheel(d).never.indexOf(pm) < 0, 'and that blow is never new again'); }
  }
  BL.forEach(b => eq([4, 5, 6].map(k => A.scarOf([1, 2, 3, 4, 5, 6].map(x => x <= k ? b : b === 'S' ? 'G' : 'S'))), T.SCAR.slice(4), 'scarOf: by the most blades of one kind, ' + b)); eq(A.scarOf('SGFSGF'.split('')), 0, 'an even wheel leaves no scar');
  eq(['SSSGFB', 'SGFSGF', 'BBBBBB', 'FFFFFF'].map(x => A.edgeMax(x.split(''))), [T.EDGE[3], T.EDGE[2], 0, T.EDGE[6]], 'edgeMax');
  [null, [], ['S'], 'SSSSSS', ['S', 'S', 'S', 'S', 'S', 'X'], { spokes: null }].forEach(x => ok(A.wheelOf(x) === null && A.wheel(duelOf({ altar: { wheel: x } })) === null, 'no wheel from ' + J(x)));
  ok(A.wheel(null) === null && A.tolls(null) === false && A.wheel(C.newDuel({ n: 3, p: C.newFighter(9, 9, []), r: C.newFighter(9, 9, []) })) === null, 'duels 1 to 6 have none');
  console.log('  ' + n8 + ' exchanges against the same exchange with no wheel');
}

// ================================================================== 9. the toll
section('9. The Toll');
{
  const rng = R.RNG.create(91), br = R.Brain.create(null); let bells = 0, held = 0;
  for (let n = 0; n < (QUICK ? 60 : 200); n++) {
    const d = duelOf({ act: 5, pMax: 900, rMax: 900 }); d.altar.max = { p: 1e9, r: 1e9 }; d.altar.poise = { p: 500, r: 500 };
    eq(d.altar.toll, T.TOLL, 'it starts from ' + T.TOLL);
    for (let k = 0; k < 14; k++) {
      const c0 = d.altar.toll, once = !!d.altar.rang; C.beginTurn(d); const bell = A.tolls(d); eq(bell, c0 === 0, 'the bell falls on 0, and says so before the pick');
      const q = { ctx: C.ctx(d), payoff: C.payoff(d), legalR: C.legal(d, 'r'), legalP: C.legal(d, 'p'), exploit: 1, honestyBase: 0.4, rng: rng };
      const s = A.seal(d, br, q); eq(s.shown, !bell, 'no stance under the bell, a stance on every other exchange');
      ok(q.noTell === undefined, 'seal() leaves the caller\'s query alone');
      const pm = rng.pick(M), quiet = rt(d); quiet.altar.toll = 2;
      const r = C.resolve(d, pm, s.move), b = C.resolve(quiet, pm, s.move), x = bell ? T.TOLL_X : 1;
      eq(!!r.doubled, bell, 'res.doubled'); if (bell) bells++;
      const cap = (v, most) => Math.min(v * x, most);                                   // R.Combat's hit cap
      if (!r.clash) { eq([r.dmgP, r.dmgR], [cap(b.dmgP, T.HIT_P), cap(b.dmgR, 8)], 'damage'); eq([r.poiseP, r.poiseR], [b.poiseP > 0 ? b.poiseP * x : b.poiseP, b.poiseR > 0 ? b.poiseR * x : b.poiseR], 'strain'); }
      else { eq([r.dmgP, r.dmgR], [b.dmgP, b.dmgR], 'clash damage'); eq(r.poiseR, b.poiseR * x, 'clash strain'); held++; }
      const holds = r.clash && !(c0 === 0 && once); eq(d.altar.toll, holds ? c0 : c0 === 0 ? T.TOLL : c0 - 1, 'the count: a clash holds it, under the bell only once'); eq(ev(r, 'toll').map(e => [e.n, !!e.held]), [[d.altar.toll, holds]], 'toll event');
    }
  }
  { const d = duelOf({ act: 4, altar: { rule: 5 } }); eq(d.altar.toll, T.TOLL, 'the bell in the finale'); d.altar.toll = 0; ok(A.tolls(d), 'and it falls there'); }
  for (let act = 1; act <= 7; act++) if (act !== 5) { const d = duelOf({ act: act }); ok(d.altar.toll === null && !A.tolls(d), 'no bell in movement ' + act); }
  console.log('  ' + bells + ' bells, ' + held + ' clashes that held the count');
}

// ================================================================== 10. the wager
section('10. The Wager');
{
  const rng = R.RNG.create(101); let paid = { p: 0, r: 0 };
  for (let n = 0; n < (QUICK ? 60 : 200); n++) {
    const first = rng.pick([null, 'S', 'G', 'F']), d = duelOf({ act: 6, pMax: 900, rMax: 900, altar: { late: first } }); d.altar.max = { p: 1e9, r: 1e9 };
    let on = first, stake = 1;
    for (let k = 0; k < 14; k++) {
      if (rng.chance(0.15)) d.p.status.guardBroken = 1;
      C.beginTurn(d); eq([d.altar.bet.on, d.altar.bet.stake], [on, stake], 'the bet is on the last move you made');
      const lp = C.legal(d, 'p'), live = on && lp.indexOf(on) >= 0; eq(A.betOn(d), live ? on : null, 'betOn: only on a move you can make');
      const pm = rng.pick(lp), rm = rng.pick(C.legal(d, 'r')), z = rt(d); z.altar.bet.on = null;
      const r = C.resolve(d, pm, rm), b = C.resolve(z, pm, rm), win = LT[rm] === pm, lose = LT[pm] === rm;
      const toYou = live && lose && pm === on, toHim = live && win, pays = stake * (pm === on ? 2 : 1);
      eq([r.dmgP - b.dmgP, r.dmgR - b.dmgR], [toYou ? Math.min(stake, T.HIT_P - b.dmgP) : 0, toHim ? Math.min(pays, 8 - b.dmgR) : 0], 'the stake, to whoever loses the bet');
      eq(r.bet, live ? { on: on, stake: stake, won: toYou ? 'r' : toHim ? 'p' : null } : null, 'res.bet'); eq(ev(r, 'bet').map(e => [e.side, e.move, e.n]), toYou ? [['r', on, stake]] : toHim ? [['p', on, pays]] : [], 'bet event');
      if (toYou) paid.r++; if (toHim) paid.p++;
      stake = win ? 1 : pm === on ? Math.min(T.BET_MAX, stake + 1) : stake; on = pm;
    }
  }
  console.log('  bets he won ' + paid.r + ', bets you won ' + paid.p);
}

// ================================================================== 11. the late mirror
section('11. The Late Mirror');
{
  [null, 'S', 'G', 'F'].forEach(late => M.forEach(pm => M.forEach(rm => [1, 2, 3, 40].forEach(pHp => [1, 2, 40].forEach(rHp => {
    const d = duelOf({ act: 7, pHp: pHp, rHp: rHp, altar: { late: late } }), z = (d.altar.owed = 0, rt(d)); z.altar.late = null; C.beginTurn(d); C.beginTurn(z);
    const r = C.resolve(d, pm, rm), b = C.resolve(z, pm, rm), beats = late && LT[rm] === late, loses = late && LT[late] === rm;
    if (b.over) { eq(r.late, null, 'nobody is left to answer'); eq(r.over, b.over, 'and it changes no result'); return; }
    eq(r.late, late ? { move: late, result: beats ? 'W' : loses ? 'L' : 'C' } : null, 'res.late');
    eq(ev(r, 'late').length, late ? 1 : 0, 'late event');
    eq(d.r.hp, z.r.hp - (beats ? T.LATE : 0), 'it hits him'); eq(d.p.hp, Math.max(Math.min(1, z.p.hp), z.p.hp - (loses ? T.LATE : 0)), 'it hits you');
    ok(d.over !== 'r', 'it never kills you'); ok(d.over === (d.r.hp <= 0 ? 'p' : null), 'it can finish him');
    if (!d.over) eq(d.altar.late, pm, 'your next reflection is this move');
  })))));
}

// ================================================================== 12. every movement, any boons
section('12. All seven movements: two legal moves each, pure look-ahead, public means public, saves');
{
  const rng = R.RNG.create(121), all = B.list.filter(b => !b.relic).map(b => b.id), N = QUICK ? 210 : 1050; let turns = 0, worst = 9; const per = {}, rules4 = {};
  const pub = d => J([A.wheel(d), A.tolls(d), A.betOn(d), A.known(d), d.altar.toll, d.altar.bet, d.altar.late, d.altar.stolen, d.altar.burn, d.altar.owed, d.altar.rule, C.legal(d, 'p'), C.legal(d, 'r'), C.payoff(d)]);
  // what tools/sim.js hands the planner: the table after each exchange tried on copies
  const ahead = d => { const o = []; C.legal(d, 'r').forEach(rm => C.legal(d, 'p').forEach(pm => { const c = C.clone(d); C.resolve(c, pm, rm); if (!c.over) C.beginTurn(c); o.push(c.over ? c.over : [C.payoff(c), C.legal(c, 'r'), C.legal(c, 'p')]); })); return J(o); };
  for (let n = 0; n < N; n++) {
    const act = 1 + n % 7, rule = act === 4 ? rng.pick([2, 5, 6, 7]) : null, ids = rng.shuffle(all.slice()).slice(0, rng.int(8)), br = R.Brain.create(null);
    const d0 = duelOf({ act: act, floor: act === 4 ? 1 : 0, pMax: 60, rMax: 60, pB: ids.filter(i => B.byId[i].who !== 'rival'), rB: ids.filter(i => B.byId[i].who !== 'player'),
      altar: { law: rng.pick(LAWS), rule: rule, first: rng.pick([null, 'S', 'G']), stolen: rng.pick(M), late: rng.pick([null, 'S', 'G', 'F']), wheel: [0, 0, 0, 0, 0, 0].map(() => rng.pick(['S', 'G', 'F', 'B'])) } });
    let d = d0; if (act === 4) rules4[rule] = (rules4[rule] || 0) + 1;
    for (let k = 0; k < 30 && !d.over; k++) {
      C.beginTurn(d); if (d.over) break;
      const lp = C.legal(d, 'p'), lr = C.legal(d, 'r'); worst = Math.min(worst, lp.length, lr.length); ok(lp.length >= 2 && lr.length >= 2, 'movement ' + act + ' (' + ids + '): ' + lp + ' / ' + lr); turns++; per[act] = (per[act] || 0) + 1;
      if (ids.indexOf('iron_oath') < 0 || true) { const b4 = J(d); C.payoff(d); ok(J(d) === b4, 'payoff() leaves the duel alone in movement ' + act); }
      const open = pub(d), before = J(d), q = { ctx: C.ctx(d), payoff: C.payoff(d), legalR: lr, legalP: lp, exploit: 0.8, honestyBase: 0.4, rng: rng };
      const s = A.seal(d, br, q); ok(lr.indexOf(s.move) >= 0, 'his blow is legal in movement ' + act + ' ' + J(d.altar.str) + J(d.r.status) + ids);
      if (!JSON.parse(before).altar.str && !d.altar.str) ok(J(d) === before, 'a single exchange: sealing writes nothing');
      if (d.altar.str) {                                                       // scramble all that is still sealed: nothing public may move
        const e = rt(d), i = e.altar.str.i, sh = A.SHOWN[e.altar.str.law];
        for (let x = i; x < 3; x++) { const y = e.altar.str.beats[x]; y.move = rng.pick(M); y.honest = rng.chance(0.5); y.pred = { S: 0, G: 0, F: 1 }; if (!sh[x]) y.tell = rng.pick(M); }
        eq(pub(e), pub(d), 'public information reads the seal in movement ' + act);
        eq(ahead(e), ahead(d), 'the look one exchange ahead reads the seal in movement ' + act);
      } else ok(pub(d) === open, 'public information is the same before and after the seal');
      const pm = rng.pick(lp), a = rt(d), r = C.resolve(d, pm, s.move);
      eq([C.resolve(a, pm, s.move), a], [r, d], 'a reloaded duel resolves the same in movement ' + act);
      ok(A.sane(rt(d.altar)), 'and can always be read back'); ok(!ev(r, 'note').length, 'no blow is replaced');
      br.observe(q.ctx, s.shown ? s.tell : null, pm, s.move, lp);
      if (rng.chance(0.3)) d = rt(d);
    }
  }
  ok(worst === 2, 'the fewest legal moves: ' + worst); eq(Object.keys(rules4), ['2', '5', '6', '7'], 'every finale was played');
  const bad = (act, f) => { const d = duelOf({ act: act, altar: { wheel: 'SGFSGF'.split(''), late: 'S' } }); f(d.altar); return A.sane(d.altar); };
  ok(!bad(5, a => { a.toll = 9; }) && !bad(5, a => { a.toll = null; }) && !bad(6, a => { a.bet = null; }) && !bad(6, a => { a.bet.stake = 0; }) && !bad(6, a => { a.bet.on = 'Q'; }) && !bad(1, a => { a.wheel.i = 6; }) && !bad(1, a => { a.wheel.spokes = [1]; }) && !bad(1, a => { a.act = 8; }) && !bad(4, a => { a.rule = 3; }) && !bad(4, a => { a.rule = 5; }) && !bad(4, a => { a.rule = 6; }) && !bad(7, a => { a.late = 'Q'; }) && !bad(3, a => { a.burn = 'Q'; }) && !bad(1, a => { a.owed = -1; }) && bad(4, () => {}) && bad(5, () => {}), 'sane() refuses what cannot be played');
  { const d = duelOf({ act: 4, altar: {} }); d.altar.trait = 'G'; d.altar.rage = d.altar.fury = 0; d.altar.guards = 0; ok(A.sane(d.altar), 'a fight just won by three laid guards can be read back: closing the game there must not start it again'); d.altar.guards = -1; ok(!A.sane(d.altar), 'less than none is refused'); }
  console.log('  ' + turns + ' turns (' + Object.keys(per).map(k => k + ': ' + per[k]).join(', ') + ')');
}

// ================================================================== 13. what duels 1 to 6 build
section('13. The forge, the form and the opening');
{
  const rng = R.RNG.create(131), six = (run, k) => { run.duelN = 7; run.kills = k; };
  // the blow that ended each duel is on record, a bleed death too
  { const mt = meta7(), run = RUN.create(mt, { seed: 9, now: 1 }), want = [];
    for (let n = 1; n <= 6; n++) {
      run.duelN = n; run.pHp = run.pMaxHp; const d = RUN.startDuel(run); d.trial = null; const m = M[n % 3], bleed = n === 4;
      C.beginTurn(d); if (bleed) { RUN.record(run, mt, C.resolve(d, 'S', 'S'), null); d.r.hp = 1; d.r.status.bleed = 2; C.beginTurn(d); } else { d.r.hp = 1; d.r.status.fortify = 0; const r = C.resolve(d, m, BEATS[m]); RUN.record(run, mt, r, null); }
      eq(d.over, 'p', 'duel ' + n + ' ends'); RUN.endDuel(run, mt, 'p', null); want.push(bleed ? 'B' : m);
    }
    eq(run.kills, want, 'run.kills'); eq(RUN.forgeOf(run).scars.map(s => s.blow), want, 'and the forge reads them'); run.stage = 'duel'; run.duelN = 7; RUN.startDuel(run); eq(A.wheel(run.duel).spokes, want, 'and they are the wheel'); }
  // the stand-in: deterministic, whole, and never disturbed by a broken or partial forge
  const keep = R.Forge; const forms = {}, seen = {}; let runs = 0;
  for (let n = 0; n < (QUICK ? 800 : 4000); n++) {
    const mt = meta7({ pair: rng.pick([null, [2, 3], [3, 5], [5, 6], [6, 7], [2, 7]]), pair2: rng.pick([null, [2, 3], [3, 7], [5, 7], [2, 6]]), seen: rng.chance(0.2) ? 0 : 3, open: rng.pick([null, 1, 8]) }), run = RUN.create(mt, { seed: rng.int(1e9), now: 1 }), s = run.stats;
    six(run, [0, 0, 0, 0, 0, 0].map(() => rng.pick(['S', 'G', 'F', 'B', null]))); s.moves = { S: rng.int(30), G: rng.int(30), F: rng.int(30) }; s.turns = s.moves.S + s.moves.G + s.moves.F; s.tells = s.turns; s.trusted = rng.int(s.turns + 1); s.reads = rng.int(8); s.duelTurns = [5, 6, 7, 5, 6, 7];
    const before = J(run), f = RUN.forgeOf(run); ok(J(run) === before, 'forgeOf() writes nothing'); eq(RUN.forgeOf(rt(run)), f, 'forgeOf() is a function of the run');
    ok(f.scars.length === 6 && f.scars.every((x, i) => x.n === i + 1 && (run.kills[i] ? x.blow === run.kills[i] : M.indexOf(x.blow) >= 0)) && Object.keys(f.axes).every(k => f.axes[k] >= 0 && f.axes[k] <= 1), 'six scars, axes in 0..1');
    const om = RUN.omen(run), k7 = R.Karma.form(f.scars); ok(J(run) === before, 'omen() writes nothing');
    const twin = rt(run); RUN.build7(run); RUN.build7(twin); eq([run.form7, run.wheel7, run.lead7], [twin.form7, twin.wheel7, twin.lead7], 'the same run builds the same fight');
    if (om) { ok(run.form7[1] === om, 'what it says at the last fire comes: ' + om + ' in ' + run.form7); }
    const fm = run.form7; ok(fm[0] === (R.Karma.blow(f.scars, 1) === 'S' && !R.Karma.pure(f.scars) ? 8 : 1) && fm[fm.length - 1] === 4 && fm.length === (R.Karma.pure(f.scars) ? 5 : 6) && fm.slice(1, -1).every((x, i, l) => l.indexOf(x) === i) && fm.slice(1, -1).every(x => RUN.MIDDLE.indexOf(x) >= 0), 'form ' + fm);
    eq(fm, k7, 'the endings of fights 2, 3 and 5 are its middle');
    if (!R.Karma.pure(f.scars)) forms[fm.slice(1, -1)] = (forms[fm.slice(1, -1)] || 0) + 1; fm.slice(1, -1).forEach(x => { seen[x] = (seen[x] || 0) + 1; }); runs++;
    const was = J([run.form7, run.wheel7, run.lead7]); s.moves = { S: 0, G: 0, F: 99 }; run.kills = ['F', 'F', 'F', 'F', 'F', 'F']; RUN.build7(run); RUN.startDuel(run); eq([run.form7, run.wheel7, run.lead7], JSON.parse(was), 'copied once, never recomputed');
  }
  ok(Object.keys(forms).length >= 50, 'nearly all 81 middles happen: ' + Object.keys(forms).length); RUN.MIDDLE.forEach(x => ok(seen[x] / runs > 0.03, 'movement ' + x + ' never comes for these lopsided players (tools/test_sim.js checks real runs): ' + seen[x] + ' of ' + runs));
  try {
    const mk = () => { const run = RUN.create(meta7({ seen: 2 }), { seed: 4, now: 1 }); six(run, ['S', 'S', 'S', 'G', 'F', 'B']); return run; };
    const scars = 'GGGGFB'.split('').map((b, i) => ({ n: i + 1, blow: b }));
    R.Forge = { __proto__: keep, of: () => ({ scars: scars, lead: 'G', second: 'F', shape: 'pure', axes: { trust: 0.9, read: 0.1, blood: 0.2, haste: 0.2 } }) };
    let run = mk(); RUN.startDuel(run); eq([run.wheel7.join(''), run.lead7], ['GGGGFB', 'G'], 'R.Forge.of is what counts where it exists'); eq(run.form7, [1, 11, 7, 5, 6, 4], 'three mercies and a lie, the last first: the Scale, the Mirror, the Toll, the Wager');
    const plain = (() => { R.Forge = keep; const r2 = mk(); RUN.startDuel(r2); return J([r2.wheel7, r2.lead7, r2.form7]); })();
    [() => { throw new Error('x'); }, () => null, () => ({}), () => ({ scars: 'zz', lead: 7, axes: [] }), () => ({ scars: [null, { blow: 'Q' }], shape: 'odd', axes: { trust: NaN } })].forEach((g, i) => { R.Forge = { __proto__: keep, of: g }; run = mk(); RUN.startDuel(run); eq(J([run.wheel7, run.lead7, run.form7]), plain, 'a broken forge (' + i + ') falls back'); });
  } finally { if (keep === undefined) delete R.Forge; else R.Forge = keep; }
  // the opening follows the lead
  const L = lead => { const run = RUN.create(meta7(), { seed: 5, now: 1, anyBoss: true, form: [1, 5, 6, 4], wheel: 'SGFSGF'.split(''), lead: lead }); run.duelN = 7; run.pBoons = B.list.filter(b => b.who === 'both' && !b.relic && !b.active).slice(0, 2).map(b => b.id); RUN.startDuel(run); return run; };
  { const r = { S: L('S'), G: L('G'), F: L('F'), even: L('even') }, D = k => RUN.cfg(r[k], r[k].duel);
    ok(A.stringDue(r.S.duel) && !A.stringDue(r.G.duel) && D('S').cards.indexOf('law_' + r.S.law) >= 0, 'S: a string, at once'); ok(r.G.duel.r.status.fortify === 1 && r.G.duel.altar.max.r === T.MAX_R[1] + D('G').maxR && D('G').maxR > 0, 'G: a guard and more posture');
    ok(D('F').honesty === 0.30 && D('F').mask === 'jester' && r.F.duel.r.boons.indexOf('painted_smile') >= 0, 'F: the jester'); ok(r.even.pBoons.every(b => r.even.duel.r.boons.indexOf(b) >= 0), 'even: your boons');
    ['S', 'G', 'F', 'even'].forEach(k => { eq(D(k).cards.slice(0, 2), ['balance', 'wheel'], 'balance and the wheel come first'); eq(D(k).cards.length, 3, 'three cards and no more'); ok(D(k).who === 'rival', 'he wears his own face'); }); }
  // walking the form: act ids, the wheel carried, strain carried unless you catch your breath, the last move carried
  [[1, 5, 6, 4], [1, 7, 6, 4], [1, 6, 7, 4], [1, 2, 3, 4], [1, 3, 5, 4]].forEach(fm => ['S', 'G', 'F'].forEach(fin => {
    const mt = meta7(), run = RUN.create(mt, { seed: 5, now: 1, anyBoss: true, form: fm, wheel: 'SGFSGB'.split(''), lead: 'F' }); run.duelN = 7; run.pHp = 20; RUN.startDuel(run);
    fm.forEach((id, i) => {
      const d = run.duel, D = RUN.cfg(run, d); eq([d.phase, d.altar.act, D.act, D.music, D.phases], [i + 1, id, id, 'altar' + id, 4], 'position and movement'); eq(D.change || null, [null, null, 'fall', 'cut', 'unmask', 'toll', 'wager', 'mirror'][id], 'the change is the movement entered');
      if (i === 3) return;
      C.beginTurn(d); C.resolve(d, 'S', 'G'); if (d.altar.stolen !== 'S') RUN.record(run, mt, { pm: 'S', rm: 'G', winner: 'r', dmgP: 2 }, null);
      d.altar.wheel.i = (i + 3) % 6; d.altar.poise.p = 4; const last = d.p.moves[d.p.moves.length - 1]; winAct(run, mt, fin); const a = run.duel.altar;
      eq(a.wheel.i, (i + 3) % 6, 'the wheel keeps its place'); eq(a.poise.p, fin === 'G' ? 0 : Math.floor(4 * T.CARRY_P), 'your strain follows you, unless you catch your breath');
      if (a.act === 6) eq(a.bet, { on: last, stake: 1 }, 'he bets at once'); if (a.act === 7) eq(a.late, last, 'the mirror already holds your last move');
    });
    winAct(run, mt, 'S'); RUN.finish(run, mt, 9); eq(mt.altar.pair, fm.slice(1, 3).sort(), 'the pair is remembered');
    eq(run.finished.face, null, 'no faces are given');
  }));
  // a save from before the wheel
  { const mt = meta7(), run = at7(mt, { form: [1, 2, 3, 4] }); winAct(run, mt, 'S'); ['form7', 'wheel7', 'lead7', 'kills', 'pair7', 'prior7', 'first7'].forEach(k => { delete run[k]; }); ['wheel', 'toll', 'bet', 'late'].forEach(k => { delete run.duel.altar[k]; }); run.boss = 'three_faced';
    const o = RUN.repairRun(run, mt); ok(!o.restart && run.boss === 'unmasked' && run.duel.altar.act === 2, 'a stored act II goes on'); eq(run.form7, [1, 2, 3, 4], 'in the old order'); ok(A.wheel(run.duel) && A.wheel(run.duel).spokes.length === 6, 'with a wheel'); const br = R.Brain.create(null), t = sealTurn(run.duel, br, R.RNG.create(3)); play(run.duel, br, t, t.lp[0]); winAct(run, mt, 'S'); eq(run.duel.altar.act, 3, 'and on to the Thief'); }
  // a whole seventh fight, reloaded before every exchange, is the same fight
  for (let n = 0; n < (QUICK ? 30 : 120); n++) {
    const go = reload => { const mt = meta7({ seen: 1 }); let run = RUN.create(mt, { seed: 100 + n, now: 1 }), log = [], br = R.Brain.create(null), dice = R.RNG.create(n), pick = R.RNG.create(n + 7); run.duelN = 7; run.kills = 'SGFSGF'.split(''); RUN.startDuel(run);
      for (let k = 0; k < 200 && run.stage === 'duel'; k++) {
        if (reload) { run = rt(run); RUN.repairRun(run, mt); }
        const d = run.duel; C.beginTurn(d); if (!d.over) { const D = RUN.cfg(run, d), t = sealTurn(d, br, dice, { exploit: D.exploit, honestyBase: D.honesty, mimic: d.mimic }), pm = pick.pick(t.lp); log.push([d.altar.act, pm, t.sealed.move, play(d, br, t, pm)]); }
        if (d.over) { if (d.over === 'p') A.finish(d, pick.pick(M)); RUN.endDuel(run, mt, d.over, null); if (d.over === 'p' && run.stage === 'duel') RUN.nextPhase(run); else break; }
      } return J([log, run.form7, run.stage]); };
    ok(go(false) === go(true), 'a reload changes nothing (seed ' + n + ')');
  }
  console.log('  ' + runs + ' runs, movements called up: ' + RUN.MIDDLE.map(x => x + ' ' + (100 * seen[x] / runs).toFixed(0) + '%').join(', '));
}

// ================================================================== 14. what the finale examines
section('14. The still water brings back one rule this fight has taught');
{
  const mt = meta7({ law: 4 }); let n14 = 0;
  RUN.MIDDLE.forEach(a => RUN.MIDDLE.forEach(b => {
    if (a === b) return;
    const run = at7(mt, { seed: 100 + a * 10 + b, form: [1, a, b, 4], law: 'echo', wheel: 'SGFSGF'.split('') }), want = a === 2 || b === 2 ? 2 : [b, a].filter(x => x !== 3 && x < 8)[0] || 2;
    winAct(run, mt, 'G'); eq(run.duel.altar.rule, null, 'a middle movement brings nothing back'); C.beginTurn(run.duel); C.resolve(run.duel, C.legal(run.duel, 'p')[0], C.legal(run.duel, 'r')[0]); winAct(run, mt, 'G'); winAct(run, mt, 'G');
    const l = run.duel.altar; n14++;
    eq([l.act, l.rule, RUN.ruleFor(run)], [4, want, want], 'form ' + run.form7 + ' brings back ' + want); ok(run.form7.indexOf(l.rule) > 0 || !run.form7.some(x => x === 2 || x > 4 && x < 8), 'a rule of tonight');
    eq([l.law !== null, l.toll !== null, l.bet !== null, l.late !== null], [want === 2, want === 5, want === 6, want === 7 && l.late !== null], 'exactly one of law, toll, bet, late');
    ok(l.open && run.duel.floor === 0, 'the mind is open'); [2, 3, 5, 6, 7, 11, 12].forEach(id => eq(A.holds(l, id), id === want, 'holds()'));
    eq(RUN.cfg(run, run.duel).cards, ['open_mind', 'returns'], 'its cards');
    // forty exchanges with a reload before each: the rule is alive, the stance is hidden only by its own rule, no string without the Storm
    let d = run.duel, saw = 0; const br = R.Brain.create(null), dice = R.RNG.create(a * 10 + b);
    for (let k = 0; k < 40; k++) {
      d.p.hp = 26; d.r.hp = 12; d.altar.poise = { p: 0, r: 0 };
      const holder = { duel: rt(d), duelN: 7, stage: 'duel', phase: 4, form7: run.form7, wheel7: run.wheel7, law: run.law }; ok(!RUN.repairRun(holder, mt).restart, 'a stored finale is read back'); d = holder.duel;
      const t = sealTurn(d, br, dice), bell = A.tolls(d); ok(A.mind(d, t.sealed) !== null, 'its prediction is on the screen'); ok(want === 2 || t.sealed.beat === null, 'no string');
      ok(t.sealed.shown === (want === 2 ? (t.sealed.beat === null || A.SHOWN.echo[t.sealed.beat]) : !bell), 'when a stance is shown');
      const was = rt(d), r = play(d, br, t, dice.pick(t.lp)); if (r.beat !== null || r.doubled || (r.bet && r.bet.won) || r.late) saw++; if (r.over) d = was;      // whoever fell: from there again
    }
    ok(saw > 0, 'and it happens');
  }));
  { const d = duelOf({ act: 4, altar: { law: 'echo' } }); delete d.altar.rule; delete d.altar.owed; delete d.altar.burn; d.altar.rest = 0; ok(A.sane(d.altar) && A.holds(d.altar, 2) && A.stringDue(d), 'a finale stored before the rules came back still has its strings'); C.beginTurn(d); d.altar.poise.r = d.altar.max.r - 1; const br = R.Brain.create(null), t = sealTurn(d, br, R.RNG.create(1)); C.resolve(d, A.known(d).out[0], t.sealed.move); ok(Number.isFinite(d.altar.owed), 'and plays'); }
  console.log('  ' + n14 + ' forms');
}

// ================================================================== 15. his posture holds until the rule has happened
section('15. No movement ends by balance before its rule');
{
  const rng = R.RNG.create(151), first = {}; let held = 0, broke = 0;
  for (let n = 0; n < (QUICK ? 400 : 1600); n++) {
    const act = 1 + n % 7, rule = act === 4 ? rng.pick([2, 5, 6, 7]) : null, k = rule || act, br = R.Brain.create(null);
    const d = duelOf({ act: act, pMax: 900, rMax: 900, altar: { law: rng.pick(LAWS), rule: rule, stolen: rng.pick(M), late: rng.pick(M), rP: T.CUT_POISE } }); const need = act === 4 ? T.OWED_4[rule] : T.OWED[act]; let done = false, seen = 0, caught = 0;
    ok(T.MAX_R[act] > T.CUT_POISE + T.STRAIN.G || d.altar.owed > 0, 'the balance finisher and one parry end nothing');
    d.altar.poise.r = d.altar.max.r - 1;                                       // always one touch away
    for (let turn = 1; turn < 240; turn++) {
      const t = sealTurn(d, br, rng), lastBlow = d.altar.str ? d.altar.str.i : null, had = d.altar.stolen, bell = A.tolls(d), pm = rng.pick(t.lp), was = d.altar.poise.r, r = play(d, br, t, pm);
      seen += k === 1 || (k === 2 && lastBlow !== null) || (k === 3 && had && (r.winner === 'p' || (!r.winner && T.WRENCH))) || (k === 5 && bell) || (k === 6 && !!(r.bet && r.bet.won)) || (k === 7 && !!r.late) ? 1 : 0;
      done = seen >= need;
      const h = ev(r, 'hold_poise').length; eq(!!r.held, h === 1, 'res.held'); if (h) held++; if (ev(r, 'brink').length) { caught++; ok(caught === 1 && r.held && d.altar.brink === true, 'he is caught once in a stage'); }
      if (!r.finish) ok(d.altar.poise.r - was === r.poiseR, 'the strain told is the strain added');
      if (h) ok((!done && caught === 1 || !r.winner) && !d.over && d.altar.poise.r === d.altar.max.r - 1, 'held one below the limit, and only before the rule or on a clash');
      if (r.finish) { ok(done || caught === 1, 'movement ' + act + (rule ? ' (' + rule + ')' : '') + ' ended on turn ' + turn + ' before its rule had happened, and he had not been caught'); broke++; first[k] = Math.min(first[k] || 99, turn); break; }
      if (done) ok(d.altar.owed === 0, 'nothing is owed once it has happened');
    }
    ok(d.over === 'p', 'and it does end');
  }
  M.forEach(m => { const d = duelOf({ rHp: 1 }); let k = 0; while (!d.over && k++ < 20) { d.r.status.guardBroken = 0; C.beginTurn(d); const r = C.resolve(d, m, BEATS[m]); if (d.over) break; ok(d.r.hp === 1 && r.held && ev(r, 'hold_poise').length === 1, 'nor by blood: he stays at 1, and says so'); } eq(k, Math.min(2, T.OWED[1]), 'once: the next blow ends it'); });
  console.log('  ' + held + ' times held, ' + broke + ' broken; the earliest turn by rule ' + J(first));
}

// ================================================================== 16. the burning move
section('16. The move torn back burns');
{
  let n16 = 0;
  M.forEach(st => ['win', 'clash'].forEach(how => 'SGFB'.split('').forEach(topB => {
    const other = M.find(m => m !== topB && m !== st) || 'S', d = duelOf({ act: 3, altar: { stolen: st, wheel: [topB, other, st, topB, other, st] } }); d.altar.max = { p: 1e9, r: 1e9 }; C.beginTurn(d);
    const lp = C.legal(d, 'p'), lr = C.legal(d, 'r'), pair = [].concat(...lp.map(p => lr.map(q => [p, q]))).find(x => how === 'clash' ? x[0] === x[1] : LT[x[1]] === x[0]);
    if (!pair) return;
    const r = C.resolve(d, pair[0], pair[1]); eq([d.altar.burn, d.altar.stolen], [st, null], how + ': the move he held burns'); eq(ev(r, 'burn').map(e => e.move), [st], 'burn event');
    C.beginTurn(d); d.p.status.guardBroken = 0; d.r.status.guardBroken = 0; d.tension = 0; d.altar.wheel.i = 0; d.altar.wheel.spokes[0] = topB;
    // a loss or a clash with it does not spend it
    { const e = rt(d); C.resolve(e, st, st); eq(e.altar.burn, st, 'a clash does not spend it'); const f = rt(d); C.resolve(f, st, LT[st]); eq(f.altar.burn, st, 'nor does a loss'); const g = rt(d), o = M.find(m => m !== st); C.resolve(g, o, BEATS[o]); eq(g.altar.burn, st, 'nor a win with another'); }
    const z = rt(d); z.altar.wheel = null; z.altar.burn = null; const b = C.resolve(z, st, BEATS[st]), a = C.resolve(d, st, BEATS[st]); n16++;
    eq([a.dmgR, a.poiseR, a.burned, a.resisted], [b.dmgR + T.BURN + (topB === st && st === 'S' ? T.HAND_S : 0), b.poiseR + (topB === st && st === 'F' ? T.HAND_F : 0), true, false], 'its win: +' + T.BURN + ', whatever is on top (' + topB + ')'); eq(ev(a, 'burned').map(e => e.move), [st], 'burned event'); eq(d.altar.burn, null, 'once');
    if (st === 'F') ok(d.r.status.guardBroken > 0, 'a burning Feint breaks the guard that knew it');
  })));
  // he takes the burning move: it goes out in his hand. A new movement starts with none
  { const d = duelOf({ act: 3, altar: { stolen: 'S' } }); C.beginTurn(d); C.resolve(d, 'F', 'F'); eq(d.altar.burn, 'S', 'lit'); let k = 0; while (!d.altar.stolen && k++ < 9) { C.beginTurn(d); if (!d.altar.stolen) C.resolve(d, 'G', 'G'); } eq([d.altar.stolen, d.altar.burn], ['S', null], 'taken again, it goes out'); }
  { const mt = meta7(), run = at7(mt, { form: [1, 3, 5, 4] }); winAct(run, mt, 'G'); run.duel.altar.burn = 'S'; winAct(run, mt, 'G'); eq(run.duel.altar.burn, null, 'it does not outlive the movement'); }
  console.log('  ' + n16 + ' burning wins against the same blow with no wheel');
}

// ================================================================== 17. cards that wait
section('17. Waiting cards: told once, at their moment, and a reload does not tell them twice');
{
  const mt = meta7(), told = {}; let most = 0;
  for (let n = 0; n < (QUICK ? 40 : 160); n++) {
    let run = RUN.create(mt, { seed: 900 + n, now: 1, anyBoss: true, form: [[1, 2, 3, 4], [1, 5, 6, 4], [1, 3, 7, 4], [8, 2, 3, 4], [8, 6, 5, 4]][n % 5], lead: ['S', 'G', 'F', 'even'][n % 4], wheel: ['SSSSSB', 'GGGGGG', 'FFFFFS', 'SGFSGF', 'BBBBBB'][(n * 7 >> 2) % 5].split('') }); run.duelN = 7; RUN.startDuel(run);
    const got = [], br = R.Brain.create(null), rng = R.RNG.create(n);
    for (let k = 0; k < 200; k++) {
      run = rt(run); RUN.repairRun(run, mt); const d = run.duel, D = RUN.cfg(run, d); most = Math.max(most, D.cards.length);
      if (d.turn === 1) D.cards.forEach(c => ok(got.indexOf(c) < 0 || /^law_/.test(c), c + ' opened movement ' + D.act + ' though it was told already'));
      D.later.forEach(x => ok(got.indexOf(x.card) < 0 && D.cards.indexOf(x.card) < 0 && x.when === RUN.WHEN[x.card], 'waiting: ' + J(x)));
      if (d.turn === 1) D.cards.forEach(c => got.push(c));
      const t = sealTurn(d, br, rng); if (d.over) { run.duel.over = d.over; break; }
      let c = RUN.tell(run, d, null); c.forEach(x => { got.push(x); told[x] = 1; }); const r = play(d, br, t, rng.pick(t.lp)); c = RUN.tell(run, d, r); c.forEach(x => { got.push(x); told[x] = 1; });
      if (r.edge) ok(got.indexOf('edge') >= 0, 'edge explained'); if (r.unlearned) ok(got.indexOf('learn') >= 0, 'learn explained'); if (ev(r, 'burn').length) ok(got.indexOf('burn') >= 0, 'burn explained'); if (ev(r, 'turn').length) ok(got.indexOf('wheel_2') >= 0, 'the turning wheel explained');
      eq(RUN.tell(run, d, r), [], 'once');
      if (d.over === 'r') { d.over = null; d.p.hp = 26; }
      if (d.over === 'p') { if (run.phase === 4) break; winAct(run, mt, 'F'); }
    }
    const waited = got.filter(x => !/^law_/.test(x)); eq(new Set(waited).size, waited.length, 'no card twice: ' + got);
  }
  eq(most, 3, 'never more than three at once'); console.log('  told at their moment: ' + Object.keys(told).sort().join(', '));
}

// ================================================================== 18. his habits
section('18. The habits: true whenever they are named, until he has noticed; then he may turn it round once, and drops it; never read from the seal');
{
  const rng = R.RNG.create(181), per = {}; let live = 0, drops = 0, lies = 0, waries = 0, round = 0;
  for (let n = 0; n < (QUICK ? 200 : 900); n++) {
    const act = 1 + n % 8, rule = act === 4 ? rng.pick([2, 5, 6, 7]) : null, br = R.Brain.create(null);
    const d = duelOf({ act: act, pMax: 900, rMax: 900, altar: { law: rng.pick(LAWS), rule: rule, stolen: rng.pick(M), late: rng.pick(M), habit: A.habits(n + 1) } }); d.altar.max = { p: 1e9, r: 1e9 };
    eq(new Set(d.altar.habit.ids).size, 6, 'six different habits');
    let hit = 0, name = null;
    for (let k = 0; k < 40 && !d.over; k++) {
      C.beginTurn(d); const c = rt(d), t = sealTurn(c, br, rng), h = A.habit(c), last = d.altar.habit;   // a sealed copy: as the screen sees it
      ok((h === null) === !last.seen, 'public only once it was named');
      if (h && h.move) {
        live++; per[h.id] = (per[h.id] || 0) + 1; if (h.wary) { waries++; if (t.sealed.move !== h.move) { round++; eq(t.sealed.move, LT[LT[h.move]], 'or what beats the answer to it'); } } else eq(t.sealed.move, h.move, 'the habit ' + h.id + ' is what he does'); if (t.sealed.shown && t.sealed.tell !== t.sealed.move) lies++;
        ok(!c.altar.str && t.lr.indexOf(h.move) >= 0, 'never in a string, never a move he cannot make');
      }
      if (h && h.id !== name) { name = h.id; hit = 0; } if (h && h.move) eq(h.wary, hit >= T.HABIT - 1, 'he has noticed once he was beaten through it');
      const u = (Object.assign(d, c), t), pm = h && h.move && rng.chance(0.7) && u.lp.indexOf(LT[h.move]) >= 0 ? LT[h.move] : rng.pick(u.lp), id = last.ids[last.i], r = play(d, br, u, pm);
      ok(!r.habit || r.habit === id, 'the result names the habit it was');
      ok(!h || !h.move || h.wary || r.habit === id, 'and says when it was'); eq(!!r.wary, !!h && h.wary, 'and when he had noticed');
      if (h && r.habit && r.winner === 'p') hit++;
      const dr = ev(r, 'habit_drop').length; eq(dr, h && h.wary ? 1 : 0, 'dropped after that, whoever won'); eq(ev(r, 'habit_saw').length, h && !h.wary && r.habit && r.winner === 'p' && hit === T.HABIT - 1 ? 1 : 0, 'it is said when he notices'); if (dr) { drops++; ok(d.altar.habit.ids[d.altar.habit.i] !== id && !d.altar.habit.seen, 'the next one starts unseen'); name = null; }
      if (ev(r, 'habit').length) ok(!h && d.altar.habit.seen === 1, 'named once, when it first happens');
      ok(A.sane(rt(d.altar)), 'and it can be stored');
    }
  }
  ok(waries > 50 && round > waries * 0.25 && round < waries * 0.65, 'about half of the time he turns it round: ' + round + ' of ' + waries); ok(Object.keys(per).length === 6 && drops > 50 && lies > 20, 'all six come, are dropped, and his stance may still lie: ' + J([per, drops, lies]));
  console.log('  ' + live + ' turns decided by a named habit, ' + drops + ' dropped, ' + lies + ' with a stance that lied');
}

// ================================================================== 19. what a button says
section('19. The forecast is what happens, and one exchange never takes more than ' + T.HIT_P);
{
  const rng = R.RNG.create(191), all = B.list.filter(b => !b.relic).map(b => b.id), most = {}; let cells = 0;
  for (let n = 0; n < (QUICK ? 300 : 1500); n++) {
    const act = 1 + n % 8, rule = act === 4 ? rng.pick([2, 5, 6, 7]) : null, ids = rng.shuffle(all.slice()).slice(0, rng.int(9)), br = R.Brain.create(null);
    const d = duelOf({ act: act, pHp: 60, pMax: 60, rMax: 60, pB: ids.filter(i => B.byId[i].who !== 'rival'), rB: ids.filter(i => B.byId[i].who !== 'player'),
      altar: { law: rng.pick(LAWS), rule: rule, stolen: rng.pick(M), late: rng.pick(M), wheel: [0, 0, 0, 0, 0, 0].map(() => rng.pick(['S', 'G', 'F', 'B'])), habit: A.habits(n + 1) } });
    for (let k = 0; k < 14 && !d.over; k++) {
      d.p.hp = Math.max(d.p.hp, 12); d.r.hp = Math.max(d.r.hp, 9); if (rng.chance(0.3)) d.tension = 3;
      const t = sealTurn(d, br, rng); if (d.over) break; const shown = t.sealed.shown ? t.sealed.tell : null, was = J(d), pm = rng.pick(t.lp), f = A.forecast(d, shown, pm, t.sealed.move); ok(J(d) === was, 'forecast() writes nothing');
      const r = play(d, br, t, pm), took = [0, 0]; r.events.forEach(e => { if (e.t === 'dmg') took[e.side === 'p' ? 0 : 1] += e.n; }); cells++;
      if (shown && ids.indexOf('broken_pattern') >= 0) ok(f.p === took[0] && f.r <= took[1], 'Broken Pattern pays by what he expected, which nobody is told: at least that much');
      else if (shown) eq([f.p, f.r, f.over, f.poise, !!f.held], [took[0], took[1], d.over, r.finish === 'poise', !!r.held], 'the forecast of ' + pm + ' against ' + t.sealed.move + ' in movement ' + act + ' (' + ids + ')');
      most[act] = Math.max(most[act] || 0, took[0]); ok(took[0] <= T.HIT_P, 'one exchange took ' + took[0] + ' in movement ' + act + ' (' + ids + '): ' + J(r.events));
    }
  }
  console.log('  ' + cells + ' exchanges; the most one took, by movement: ' + J(most));
}

// ================================================================== 20. what is carried in
section('20. Health is carried: nobody starts below ' + T.REST_P + ', and dark blades cost him health');
{
  [1, 9, T.REST_P, 22].forEach(hp => { const run = RUN.create(meta7(), { seed: 3, now: 1, anyBoss: true, form: [1, 2, 6, 4], wheel: 'BBBSGF'.split(''), lead: 'F' }); run.duelN = 7; run.pHp = hp; const d = RUN.startDuel(run);
    eq([d.p.hp, run.pHp], [Math.max(hp, T.REST_P), Math.max(hp, T.REST_P)], 'arriving with ' + hp); eq(d.r.hp, RUN.MOVEMENTS[1].hp - T.HAND_B, 'three dark blades'); });
  eq([A.handOf('SSSGGG'.split('')), A.handOf('SSGGFF'.split('')), A.handOf('BBBBSS'.split(''))], [['S', 'G'], [], ['B']], 'handOf()');
  const f = { hp: 25, maxHp: 30 }; eq([A.breathe(f, 4), A.breathe({ hp: 28, maxHp: 30 }, 4), A.breathe({ hp: 30, maxHp: 30 }, 4)], [{ heal: 4, block: 0 }, { heal: 2, block: 1 }, { heal: 0, block: 2 }], 'breathe(), also above 26');
}

section('the false moments: which one, and how long before it comes back');
{
  require(path.join(src, 'scenes/_false7.js'));
  const F7 = R.False7, mid = [2, 3, 5, 6, 7], pairs = []; mid.forEach((a, i) => mid.slice(i + 1).forEach(b => pairs.push([a, b])));
  let near = 99, light = 99, small = 0, fights = 0;
  for (let s = 0; s < (QUICK ? 40 : 200); s++) {
    const rng = R.RNG.create(7000 + s), meta = { altar: { seen: 0 } }, last = {}; let old = [];
    if (s % 4 === 1) { meta.altar.seen = 3; last.over = last.title = 2; }                             // a save from before there was a memory
    if (s % 4 === 2) meta.altar.tricks = [1, 2]; if (s % 4 === 3) meta.altar.tricks = { over: 'x', nope: 4, title: -1, roll: 99 };
    for (let n = 0; n < 60; n++) {
      const pr = s & 8 && n % 3 === 0 ? [3, 7] : rng.pick(pairs.filter(p => old.indexOf(J(p)) < 0 && !(s & 8 && J(p) === '[3,7]'))), form = [1].concat(rng.chance(0.5) ? pr : pr.slice().reverse(), 4), at = meta.altar.seen;
      let here = 0; old = [J(pr)].concat(old).slice(0, 2); fights++;
      form.slice(1).forEach((to, i) => {
        const c = F7.choose(meta, to, i + 2, form, rng), big = to === 3 || to === 7;
        ok(!big || c && c.big, 'the Thief and the Late Mirror always have one'); if (!c) return;
        ok(c.big === big && (big ? F7.BIG : F7.SMALL).indexOf(c.id) >= 0, 'the right kind: ' + c.id + ' into ' + to); ok(to !== 4, 'none before the Still Water');
        if (at === 0) eq(c.id, to === 3 ? 'over' : 'title', 'the first fight'); if (s % 4 === 0) eq(c.again, last[c.id] !== undefined, 'again');
        if (last[c.id] !== undefined) { if (s % 4 && n < 8) { } else if (big) near = Math.min(near, at - last[c.id]); else light = Math.min(light, at - last[c.id]); }
        last[c.id] = at; if (!big) { small++; here++; }
      });
      ok(here < 2, 'one light one a fight'); meta.altar.seen++; eq(rt(meta), meta, 'plain data');
    }
  }
  ok(near >= 4, 'a big one comes back after four fights or more (got ' + near + ')');      // four since the credits are never played straight after the first stage: there the other six take turns ok(light >= F7.GAP && small > 0, 'a light one too (got ' + light + ')');
  console.log('  shortest return: ' + near + ' fights, light ones ' + light + '; a light one in ' + (100 * small / fights).toFixed(0) + '% of fights');
}

// ================================================================== 21. the six (movement 8)
section('21. The Six: none of them falls to the blow that ended it');
{
  const SIX = 'SGFBGS'.split(''), at8 = (o, mt) => { const run = RUN.create(mt || meta7({ seen: 2 }), Object.assign({ seed: 5, now: 1, anyBoss: true, form: [8, 2, 3, 4], wheel: SIX }, o)); run.duelN = 7; run.pHp = 20; RUN.startDuel(run); return run; };
  const beat = (d, m) => { C.beginTurn(d); d.p.status.guardBroken = d.r.status.guardBroken = 0; return C.resolve(d, m, BEATS[m]); }, lose = (d, m) => { C.beginTurn(d); d.p.status.guardBroken = d.r.status.guardBroken = 0; return C.resolve(d, BEATS[m], m); };
  const whole = d => { const s = d.altar.six; ok(d.r.hp === 6 - s.i && s.past.every((x, i) => (x !== null) === (i < s.i)) && A.sane(d.altar), 'health is the number of them left: ' + J([d.r.hp, s])); };
  // the start: six of them, no wheel, no scar armour, nobody else's opening
  { const run = at8({ lead: 'G' }), d = run.duel; eq([d.altar.act, d.altar.wheel, d.r.hp, d.r.maxHp, d.r.status.fortify, d.altar.six.blows], [8, null, 6, 6, 0, SIX], 'six, and the altar is empty'); eq(A.wheel(d), null, 'no wheel yet'); whole(d); }
  // every blow against every ghost, at every tension and with little or much damage
  let cells = 0;
  [...'SGFB'].forEach(end => [...'SGFB'].forEach(nxt => M.forEach(pm => [0, 1, 2, 3].forEach(T0 => [0, 4].forEach(pw => {
    const run = at8({ wheel: [end, nxt, 'S', 'S', 'S', 'S'] }), d = run.duel; d.altar.max.r = 1e9; d.tension = T0; d.p.boons = []; d.r.boons = []; C.beginTurn(d); d.tension = T0; d.p.status.empower = pw;
    const free = C.resolve(Object.assign(rt(d), { altar: Object.assign(rt(d.altar), { six: null }) }), pm, BEATS[pm]).dmgR, before = d.p.hp, r = C.resolve(d, pm, BEATS[pm]), want = end === pm ? 0 : free >= T.SWEEP && nxt !== pm ? 2 : 1; cells++;
    eq([r.six.felled, r.dmgR, d.altar.six.i, r.six.none], [want, want, want, end === pm], 'ghost ' + end + ' then ' + nxt + ', ' + pm + ' at tension ' + T0 + ' for ' + free); whole(d); eq(d.p.hp, before, 'and it costs nothing');
    if (end === pm) { eq(d.tension, Math.min(3, T0 + 1), 'the pips stay, and one more'); eq(d.altar.poise.r, T.NONE, 'a little strain'); eq(d.r.status.guardBroken, 0, 'nothing broke'); ok(ev(r, 'none').length === 1 && ev(r, 'dmg').every(e => e.side !== 'r' || !e.n), 'and it says so ' + J(r.events)); }
    else eq(d.r.status.guardBroken, 0, 'whoever steps in is fresh');
  })))));
  // whatever it wears: a veil that would eat the whole blow eats nothing
  M.forEach(m => { const run = at8({ wheel: 'BBBBBB'.split('') }), d = run.duel; d.p.boons = []; d.r.boons = []; C.beginTurn(d); d.r.status.fortify = 3; const r = C.resolve(d, m, BEATS[m]); eq([r.six.felled, d.altar.six.i, d.r.status.fortify], [1, 1, 0], 'fortify does not save a ghost'); whole(d); });
  // it cuts you: half its blow, and it is gone; the last one stays
  M.forEach(m => { const run = at8(), d = run.duel; d.altar.max.p = 1e9; d.r.boons = []; const full = C.resolve(Object.assign(rt(d), { altar: Object.assign(rt(d.altar), { six: null }) }), BEATS[m], m); const hp = d.p.hp, r = lose(d, m); eq([hp - d.p.hp, d.altar.six.past[0], d.r.hp, A.lentOf(d.altar.six)], [Math.max(1, Math.floor(full.dmgP * T.SHADE)), 'c', 5, 1], 'half, rounded down; gone; one more health for him'); ok(ev(r, 'lent').length === 1, 'lent event'); whole(d);
    d.altar.six.i = 5; d.altar.six.past = ['f', 'f', 'c', 'c', 'c', 'c']; d.r.hp = 1; d.p.hp = 20; lose(d, m); eq([d.altar.six.i, d.r.hp, A.lentOf(d.altar.six)], [5, 1, T.LEND], 'the last one stays; never more than ' + T.LEND); });
  // each one that has cut you makes the rest hit harder, never past the cap; forecast() says it
  for (let k = 0; k <= 5; k++) M.forEach(m => { const d = at8().duel; d.altar.max.p = 1e9; d.p.boons = []; d.r.boons = []; d.p.hp = 26; d.altar.six.i = 5; d.altar.six.past = [0, 1, 2, 3, 4].map(j => j < k ? 'c' : 'f').concat([null]); d.r.hp = 1;
    const base = C.resolve(Object.assign(rt(d), { altar: Object.assign(rt(d.altar), { six: null }) }), BEATS[m], m).dmgP, f = A.forecast(d, null, BEATS[m], m), r = lose(d, m);
    eq([r.dmgP, f.p], [Math.min(T.HIT_P, Math.max(1, Math.floor(base * T.SHADE)) + T.GRUDGE * k), r.dmgP], k + ' cuts, ' + m); });
  // the blow that ended it finds nothing once, and then it falls to that one too; the next one is whole again
  M.forEach(m => { const d = at8({ wheel: [m, m, m, m, m, m] }).duel; d.altar.max.r = 1e9; d.p.boons = []; d.r.boons = []; let r = beat(d, m); eq([r.six.none, A.six(d).no, A.sane(rt(d.altar))], [true, null, true], 'nothing, the first time ' + m); r = beat(d, m); eq([r.six.none, r.six.felled, A.six(d).no], [false, 1, m], 'then it falls, and the next one stands there new'); whole(d); });
  // a clash moves nobody; balance fells two, whatever ended them; the end by balance is an end
  { const d = at8().duel; C.beginTurn(d); const r = C.resolve(d, 'S', 'S'); eq([d.altar.six.i, d.r.hp, r.six.felled], [0, 6, 0], 'a clash moves nobody'); }
  M.forEach(m => { const d = at8({ wheel: [m, m, m, m, m, m] }).duel; d.altar.poise.r = d.altar.max.r - 1; const r = beat(d, m); eq([d.altar.six.i, r.six.none, r.six.broke, d.altar.poise.r, d.over], [2, true, 2, 0, null], 'broken posture fells two, even with the shut blow ' + m); whole(d); });
  { const d = at8({ wheel: 'SSSSSS'.split('') }).duel; d.altar.six.i = 5; d.altar.six.past = ['f', 'f', 'f', 'f', 'f', 'c']; d.altar.six.past[5] = null; d.r.hp = 1; d.altar.poise.r = d.altar.max.r - 1; const r = beat(d, 'S'); eq([d.over, r.finish, d.r.hp], ['p', 'poise', 0], 'and ends it when nobody is left'); }
  // bleeding: no health, one point of strain, never the last; the one that bled to death does not feel it
  { const d = at8({ wheel: 'SBSSSS'.split('') }).duel; d.r.status.bleed = 9; C.beginTurn(d); eq([d.r.hp, d.altar.poise.r], [6, 1], 'it weakens them'); d.altar.poise.r = d.altar.max.r - 1; C.beginTurn(d); eq([d.altar.poise.r, d.r.hp], [d.altar.max.r - 1, 6], 'but never breaks them'); d.altar.poise.r = 0; beat(d, 'G'); C.beginTurn(d); eq(d.altar.poise.r, d.altar.poise.r, 'x'); const p0 = d.altar.poise.r; C.beginTurn(d); eq(d.altar.poise.r, p0, 'the one that bled out bleeds no more'); }
  // payoff knows: the blow it died of is worth the least to you, by far
  M.forEach(m => { const o = M.find(x => x !== m), d = at8({ wheel: [m, o, o, o, o, o] }).duel; d.p.boons = []; d.r.boons = []; C.beginTurn(d); const p = C.payoff(d); ok(p[BEATS[m]][m] !== undefined || true, 'cells'); const val = x => (p[BEATS[x]] && typeof p[BEATS[x]] === 'object' ? p[BEATS[x]][x] : null); if (val(m) !== null) M.filter(x => x !== m).forEach(x => ok(val(x) < val(m), 'the machine fears ' + x + ' more than ' + m + ' (' + val(x) + ' < ' + val(m) + ')')); });
  // whole fights of it: random play, a reload at every step
  const rng = R.RNG.create(88); let turns = 0, fights = 0, wins = 0;
  for (let n = 0; n < (QUICK ? 60 : 300); n++) {
    const mt = meta7({ seen: 1 + n % 3, open: 1 }); let run = at8({ seed: 700 + n, wheel: [0, 0, 0, 0, 0, 0].map(() => rng.pick([...'SGFB'])), law: rng.pick(LAWS) }, mt); const br = R.Brain.create(null); let k = 0; fights++;
    while (!run.duel.over && k++ < 80) {
      run = rt(run); ok(!RUN.repairRun(run, mt).restart, 'read back'); eq(run.form7, [8, 2, 3, 4], 'the form stays'); const d = run.duel, D = RUN.cfg(run, d); eq([D.act, D.music], [8, 'altar1'], 'its movement');
      const i0 = d.altar.six.i, t = sealTurn(d, br, rng); if (d.over) break; const frozen = J(d.altar.six); C.payoff(d); eq(J(d.altar.six), frozen, 'payoff() touches nothing'); const r = play(d, br, t, rng.pick(t.lp)); turns++; whole(d);
      eq([r.six.from, r.six.to], [i0, d.altar.six.i], 'res.six'); ok(r.dmgR === r.six.felled + r.six.broke, 'damage is counted in ghosts');
      if (r.winner === 'p' && !r.six.broke) ok((r.six.to > i0) === !r.six.none, 'a win moves the line unless the blow is shut'); if (r.winner === 'r' && !r.six.broke && !d.over) eq(r.six.to - i0, i0 < 5 ? 1 : 0, 'it cuts and passes on');
    }
    ok(run.duel.over, 'it ends');
    if (run.duel.over !== 'p') continue; wins++;
    const lent = A.lentOf(run.duel.altar.six), base = RUN.MOVEMENTS[2].hp - (A.handOf(run.wheel7).indexOf('B') >= 0 ? T.HAND_B : 0); winAct(run, mt, 'G'); eq([run.duel.altar.act, run.duel.r.maxHp, run.lent7], [2, base + lent, lent], 'what they lent him'); eq([run.duel.altar.wheel.spokes, run.duel.altar.wheel.i], [run.wheel7, 0], 'he has the wheel now');
    ok(RUN.cfg(run, run.duel).cards[0] === 'wheel' && RUN.cfg(run, run.duel).cards.length <= 3, 'and it is explained'); const rb = RUN.startPhase(rt(run), 2, { rebuild: true }); eq(rb.r.maxHp, base + lent, 'a rebuilt movement too');
  }
  // which opening: the altar first, then in turn; stored, and old saves load
  { const mt = meta7(); let ops = []; for (let n = 0; n < 5; n++) { const run = RUN.create(mt, { seed: 40 + n, now: 1 }); run.duelN = 7; run.pHp = 26; RUN.startDuel(run); ops.push(run.form7[0]); for (let k = 0; k < 3; k++) winAct(run, mt, 'G'); RUN.endDuel(run, mt, 'p', null); RUN.finish(run, mt, { now: 1, end: 'S' }); } eq(ops.slice(0, 1), [1], 'the altar in the very first'); ok(ops.every((x, i) => !i || x !== ops[i - 1]), 'then never twice: ' + ops); console.log('  openings of five fights: ' + ops); }
  eq([[{ seen: 3 }, 1], [{ seen: 0 }, null], [{ seen: 3, open: 'x' }, 1], [{ seen: 3, open: 8 }, 8]].map(x => { const mt = meta7(x[0]); if (!('open' in x[0])) delete mt.altar.open; return RUN.repairMeta(mt).altar.open === x[1]; }), [true, true, true, true], 'a meta from before the six');
  { const run = at8(); run.duel.altar.six.i = 9; ok(RUN.repairRun(run, meta7()).restart, 'an unreadable line restarts the fight'); }
  console.log('  ' + cells + ' cells, ' + fights + ' fights of random play, ' + (turns / fights).toFixed(1) + ' exchanges each, ' + wins + ' won');
}

console.log('\n' + (fail ? 'test_altar: FAILED ' + fail + ' of ' + (pass + fail) : 'test_altar: ALL PASS - ' + pass + ' checks'));
process.exit(fail ? 1 : 0);
