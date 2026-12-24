// SHOW ME MY RIVAL - balance of the seventh fight by its six endings (KARMA.md), for bots made for the pure routes.
//   node tools/sim_karma.js [--runs 600] [--ends SSSSSS,GGGGGG,FFFFFF,SGFSGF] [--skill good,plain,first] [--hp 24] [--no-boons] [--trace]
// Every run gets its six endings and drafts at every fire, then fights the seventh. The bots see only what the screen shows:
// the stance, the signs, their own word and what each move would do (R.Altar.forecast). good: weighs all of it; plain: weighs it,
// now and then a blunder; first: someone who has not understood the route's rule yet.
'use strict';
const path = require('path');
['core/rng', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/altar', 'game/karma', 'game/forge', 'game/press7', 'game/run'].forEach(f => require(path.join(__dirname, '..', 'src', f + '.js')));
const R = globalThis.RIVAL, C = R.Combat, A = R.Altar, K = R.Karma, RUN = R.Run, M = R.MOVES, LOSES = R.LOSES_TO;
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; }, flag = n => process.argv.indexOf('--' + n) >= 0;
// --set TRUST=0,8,9,10,12 --set RAGE=2: another number for one of R.Karma.TUNE's.
process.argv.forEach((x, i, l) => { if (l[i - 1] === '--set') { const [k, v] = x.split('='), o = k.indexOf('.') > 0 ? [K.TUNE[k.split('.')[0]], k.split('.')[1]] : [K.TUNE, k]; if (o[0][o[1]] === undefined) throw Error('no ' + k); o[0][o[1]] = v.indexOf(',') < 0 ? +v : v.split(',').map(Number); } });
const SAME = arg('same', null);          // --same S: the merciful bot always gives this word
const BLUNDER = { good: 0.02, plain: 0.12, first: 0.12 };

// A run that has won six fights with these endings, one card taken at every fire.
function arrive(ends, seed, hp) {
  const meta = RUN.defaultMeta(), rng = R.RNG.create(seed * 31 + 7), run = RUN.create(meta, { seed, now: 1 });
  RUN.UNLOCKS.forEach(u => { meta.unlocked[u.id] = true; });
  for (let n = 1; n <= 6; n++) {
    RUN.startDuel(run); run.duel.over = 'p'; run.duel.trial.way = rng.chance(0.4) ? R.Trials.byId[run.duel.trial.id].ways[0] : 'blood';
    run.seg.kill = ends[n - 1]; RUN.endDuel(run, meta, 'p', null);
    if (run.offer) { if (run.offer.doors) RUN.takeDoor(run, rng.pick(run.offer.doors)); let g = 0; while (run.offer && run.stage === 'bonfire' && g++ < 3) RUN.pick(run, flag('no-boons') ? null : rng.pick(run.offer.choices), meta); }
  }
  run.pHp = Math.min(run.pMaxHp, hp + rng.int(5) - 2);
  RUN.startDuel(run);
  return { run, meta, rng };
}
// What the screen lets you believe about his move: { S, G, F }.
function odds(d, tell, shown, mem, first) {
  const legal = C.legal(d, 'r'), p = { S: 0, G: 0, F: 0 }, s = A.soul(d);
  let h = !shown ? null : mem.h;
  if (s && s.k === 'F' && !first) {
    const T = K.TUNE, sh = T.SHOWS[d.altar.stage], dc = T.DECOY, on = k => s.signs.indexOf(k) >= 0;
    if (mem.set !== s.all.join()) { mem.set = s.all.join(); mem.past = []; }
    if (mem.exact) {                                                                  // everything the signs have said so far, weighed
      let lie = 0, truth = 0;
      for (const k of s.all) {
        let w = 1; mem.past.forEach(q => { const o = q.signs.indexOf(k) >= 0; w *= q.honest ? (o ? 0 : 1 / dc) : o ? sh / dc : (1 - sh) / (1 - dc); });
        const others = s.all.reduce((v, x) => x === k ? v : v * (on(x) ? dc / (1 - dc) : (1 - dc) / dc), 1);
        lie += w * others * (on(k) ? sh : 1 - sh); truth += w * (on(k) ? 0 : 1);
      }
      h = truth / (lie + truth);
    } else {                                                                          // the crossed-out ones aside: more signs, more of a lie
      const open = s.all.filter(k => s.out.indexOf(k) < 0), n = open.filter(on).length;
      h = open.length === 1 ? (n ? 0 : 0.8) : 0.75 - 0.6 * n / open.length;
    }
  }
  legal.forEach(m => { p[m] = h === null ? 1 / legal.length : legal.length === 1 ? 1 : m === tell ? h : (1 - h) / (legal.length - (legal.indexOf(tell) >= 0 ? 1 : 0)); });
  return p;
}
function value(d, f) { return (f.dead ? -60 : 0) + (f.over === 'p' ? 40 : 0) + f.r - f.p * (d.p.hp <= 8 ? 1.5 : 1.1); }
function choose(d, tell, p, rng, noisy) {
  const l = C.legal(d, 'p'); let best = l[0], top = -1e9;
  for (const m of l) { let v = rng.next() * noisy; M.forEach(r => { if (p[r] > 0) v += p[r] * value(d, A.forecast(d, tell, m, r)); }); if (v > top) { top = v; best = m; } }
  return best;
}
// The merciful route: a word first, then keep it, unless it would kill one of you.
function word(d, rng, first) {
  const s = A.soul(d), l = C.legal(d, 'p');
  if (SAME) return l.indexOf(SAME) >= 0 ? SAME : l[0];
  if (first) return rng.pick(l);
  let best = l[0], top = -1e9;
  for (const m of l) { const b = s.belief[m], f = A.forecast(d, null, m, LOSES[m]), g = A.forecast(d, null, m, m), v = b * (value(d, f) + 4) + (1 - b) * (value(d, g) + 2) + rng.next() * 0.5; if (v > top) { top = v; best = m; } }
  return best;
}
function keep(d, tell, w, rng, first) {
  const T = K.TUNE, l = C.legal(d, 'p'), f = {}, st = d.altar.stage; let r = tell;
  l.forEach(m => { f[m] = A.forecast(d, null, m, r); });
  const danger = m => f[m].dead || (f[m].over === 'p' && !(d.altar.trust + 2 >= d.altar.need) && f[m].r >= d.r.hp);
  if (first && rng.chance(0.25)) return rng.pick(l);
  if (!danger(w)) return w;
  const safe = l.filter(m => !danger(m) && !(f[m].r > 0)); if (safe.length) return safe[0];
  return l.filter(m => !danger(m))[0] || w;
}
function fight(ends, seed, skill, hp, out, trace) {
  const { run, meta, rng } = arrive(ends, seed, hp), brain = R.Brain.create({}), first = skill === 'first', mem = { h: 0.5, past: [], exact: skill === 'good' };
  brain.beginRun({ days: 0 }); let guard = 0, honest = 1, seen = 2, last = null;
  for (;;) {
    let d = run.duel, t = 0; const st = out.st[run.phase]; st.n++; st.hp += d.p.hp;
    while (!d.over && guard++ < 600) {
      C.beginTurn(d); if (d.over) break;
      const ctx = C.ctx(d), lp = C.legal(d, 'p'), cfg = RUN.cfg(run, d); let w = null;
      if (d.altar.soul === 'G') { w = word(d, rng, first); A.give(d, w); }
      const x = A.seal(d, brain, { ctx, payoff: C.payoff(d), legalR: C.legal(d, 'r'), legalP: lp, exploit: cfg.exploit, honestyBase: cfg.honesty, rng }), tell = x.shown ? x.tell : null;
      let pm;
      const kn = A.known(d), s7 = A.soul(d); mem.h = honest / seen;
      if (w) pm = keep(d, tell, w, rng, first);
      else { const p = odds(d, tell, x.shown, mem, first); if (s7 && s7.again && !first) { let n = 0; M.forEach(m => { p[m] *= m === s7.again ? K.TUNE.AGAIN + 0.12 : (1 - K.TUNE.AGAIN) / 2; n += p[m]; }); M.forEach(m => { p[m] /= n; }); } if (kn.n || kn.bow) { M.forEach(m => { if (kn.out.indexOf(m) < 0) p[m] = 0; }); if (kn.bow) M.forEach(m => { p[m] = m === tell ? 1 : 0; }); }
        if (d.altar.play) { const y = d.altar.play.seq[d.altar.play.i].blow; if (rng.chance(0.7)) M.forEach(m => { p[m] = m === y ? 1 : 0; }); }
        pm = choose(d, tell, p, rng, 1.5); }
      if (!w && rng.chance(BLUNDER[skill])) pm = last && lp.indexOf(last) >= 0 ? last : rng.pick(lp);          // a slip
      d.intel = { honest: x.honest, pred: x.pred, coin: false };
      const now = d.altar.liar && d.altar.liar.now; const r = C.resolve(d, pm, x.move); brain.observe(ctx, tell, pm, x.move, lp); RUN.record(run, meta, r, x); last = pm; t++;
      if (d.altar.soul === 'F') mem.past.push({ signs: now, honest: x.honest });
      if (x.shown) { honest = honest * 0.9 + (x.honest ? 1 : 0); seen = seen * 0.9 + 1; }
      if (r.finish) st.fin[r.finish] = (st.fin[r.finish] || 0) + 1;
      if (trace) console.log(run.phase, 't' + t, w ? 'word ' + w : '', 'tell', tell, 'he', x.move, 'you', pm, (r.winner || 'clash'), '-' + r.dmgP, '-' + r.dmgR, 'hp', d.p.hp, d.r.hp, 'poise', d.altar.poise.p, d.altar.poise.r, 'T' + d.tension, JSON.stringify(A.soul(d)), r.finish || '');
    }
    st.t += t; st.hist.push(t);
    if (d.over !== 'p') { out.died[run.phase]++; return; }
    if (d.altar.slain) out.slain++;
    if (run.phase >= 4) { out.won++; if (!run.broke7 && !d.altar.slain) out.pure++; out.left += d.p.hp; return; }
    const open = A.finishers(meta, d), so = d.altar.soul, m = A.finish(d, so === 'S' ? 'S' : open.G ? 'G' : 'S');
    RUN.endDuel(run, meta, 'p', null); RUN.nextPhase(run, { finish: m });
  }
}
function table(ends, skill, runs, hp) {
  const out = { won: 0, pure: 0, left: 0, slain: 0, died: [0, 0, 0, 0, 0], st: [0, 1, 2, 3, 4].map(() => ({ n: 0, t: 0, hp: 0, fin: {}, hist: [] })) };
  for (let i = 0; i < runs; i++) fight(ends, i + 1, skill, hp, out, false);
  const f = x => x.toFixed(1);
  console.log((ends + ' ' + skill).padEnd(14) + 'wins ' + String(Math.round(100 * out.won / runs)).padStart(3) + '%  hp left ' + f(out.left / Math.max(1, out.won)) + '  turns by stage ' + [1, 2, 3, 4].map(k => f(out.st[k].t / Math.max(1, out.st[k].n))).join(' ') + '  hp on entry ' + [1, 2, 3, 4].map(k => f(out.st[k].hp / Math.max(1, out.st[k].n))).join(' ') + '  died in ' + out.died.slice(1).join(' ') + (out.slain ? '  killed him ' + out.slain + ', won without ' + Math.round(100 * out.pure / runs) + '%' : ''));
  return out;
}
if (require.main === module) {
  const ends = arg('ends', 'SSSSSS,GGGGGG,FFFFFF,SGFSGF').split(','), skills = arg('skill', 'good,plain,first').split(','), runs = +arg('runs', 600), hp = +arg('hp', 24);
  if (flag('trace')) fight(ends[0], +arg('seed', 1), skills[0], hp, { won: 0, left: 0, slain: 0, died: [0, 0, 0, 0, 0], st: [0, 1, 2, 3, 4].map(() => ({ n: 0, t: 0, hp: 0, fin: {}, hist: [] })) }, true);
  else for (const e of ends) for (const s of skills) table(e, s, runs, hp);
}
module.exports = { arrive, fight, table };
