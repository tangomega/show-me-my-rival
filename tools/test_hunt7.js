// SHOW ME MY RIVAL - checks for the hunt (src/game/hunt7.js), over whole random fights with random cards.   node tools/test_hunt7.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
for (const f of ['core/rng', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/pages', 'game/altar', 'game/weigh7', 'game/lesson7', 'game/karma', 'game/forge', 'game/press7', 'game/red7', 'game/hunt7', 'game/lie7', 'game/knot7', 'game/echo7', 'game/heave7', 'game/shape7', 'game/things7', 'game/run']) require(path.join(src, f + '.js'));
const R = globalThis.RIVAL, C = R.Combat, A = R.Altar, H = R.Hunt7, T = H.TUNE, RUN = R.Run, M = ['S', 'G', 'F'];
let checks = 0, fails = 0; const seen = {};
const ok = (c, m) => { checks++; if (!c) { fails++; if (!seen[m]) { seen[m] = 1; console.log('FAIL ' + m); } } }, has = (r, t, by) => r.events.find(e => e.t === t && (!by || e.by === by));
function arrive(seed, hunt) {
  const meta = RUN.defaultMeta(), rng = R.RNG.create(seed * 31 + 7), run = RUN.create(meta, { seed, now: 1 });
  RUN.UNLOCKS.forEach(u => { meta.unlocked[u.id] = true; });
  for (let n = 1; n <= 6; n++) {
    RUN.startDuel(run); run.duel.over = 'p'; run.duel.trial.way = 'blood'; run.seg.kill = 'S'; RUN.endDuel(run, meta, 'p', null);
    if (run.offer) { if (run.offer.doors) RUN.takeDoor(run, rng.pick(run.offer.doors)); let g = 0; while (run.offer && run.stage === 'bonfire' && g++ < 3) RUN.pick(run, rng.pick(run.offer.choices), meta); }
  }
  if (hunt) run.hunt7 = true; RUN.startDuel(run); return { run, meta, rng };
}
{ const { run } = arrive(3, false); ok(!run.duel.altar.hunt && !!run.duel.altar.soul, 'the ruthless fight of the game has no hunt'); ok(!A.soul(run.duel).hunt, 'and its screen shows none'); }
{ const s = { stage: 1, gap: 2, max: 4, step: 1, no: null, struck: 0, caught: 0, order: null }; ok(H.sane(s) && H.sane(null), 'a fresh one is sane'); [{ gap: 5 }, { gap: 1.5 }, { struck: -1 }, { step: 3 }, { no: 'X' }, { order: [0, 0, 1] }, { order: [1, 2, 3] }, { order: 'x' }].forEach(x => ok(!H.sane(Object.assign({}, s, x)), 'a broken one is not: ' + JSON.stringify(x))); }
const like = {}, told = {}, truth = {}, firsts = {}, shut = [0, 0], beats = [], stages = [0, 0, 0], BEATS = R.BEATS;
for (let seed = 1; seed <= 250; seed++) {
  const { run, meta, rng } = arrive(seed, true), brain = R.Brain.create({}); brain.beginRun({ days: 0 }); let guard = 0, order = [];
  while (guard++ < 300) {
    const d = run.duel, h = H.of(d); if (!h) { ok(false, 'the hunt is there in both stages'); break; }
    C.beginTurn(d); if (d.over) { ok(d.over === 'p', 'nothing kills you between two exchanges'); if (d.over === 'r') break; }
    if (!d.over) {
      const cfg = RUN.cfg(run, d), lp = C.legal(d, 'p'), lr = C.legal(d, 'r'), x = A.seal(d, brain, { ctx: C.ctx(d), payoff: C.payoff(d), legalR: lr, legalP: lp, exploit: cfg.exploit, honestyBase: cfg.honesty, rng }), v = A.soul(d).hunt, near = v.near, gap = v.gap, hp = d.p.hp, hpR = d.r.hp;
      ok(near ? !x.shown : x.shown, 'a stance far away, none at your back'); if (near) { const y = A.soul(d).hunt; ok(!y.no || x.move !== y.no, 'the shadow never lies'); if (y.no) { ok(y.likely && y.likely !== y.no, 'what is likely is possible'); const q = like[h.stage + ' ' + y.often] || (like[h.stage + ' ' + y.often] = [0, 0, y.often]); q[1]++; if (x.move === y.likely) q[0]++; ok(y.often >= 0.5, 'the one named is not the rarer one'); }
        ok(lr.length === 3 && !!y.no, 'the shadow is always there'); const can = lp.filter(m => BEATS[m] !== y.no); shut[0]++; if (lp.length < 3) shut[1]++; ok(can.length === 2, 'two buttons can win at your back: ' + can + ' of ' + lp + ', not ' + y.no); ok(can.some(m => R.LOSES_TO[m] === y.no), 'and one of them cannot lose'); }
      if (x.shown && lr.length === 3) { const q = truth[gap] || (truth[gap] = [0, 0]), z = told[x.tell] || (told[x.tell] = [0, 0]); q[1]++; z[1] += v.truth; if (x.tell === x.move) { q[0]++; z[0]++; } }
      ok(A.sane === undefined || H.sane(JSON.parse(JSON.stringify(h))), 'it can be saved');
      const pm = rng.pick(lp), f = A.forecast(d, x.shown ? x.tell : null, pm, x.move), res = C.resolve(d, pm, x.move), lost = res.winner === 'r' || !res.winner && gap === 0, c = has(res, 'caught'), to = res.winner === 'p' ? v.to[pm] : res.winner && pm === 'S' ? 0 : v.to.N, cut = res.events.reduce((a, e) => a + (e.t === 'dmg' && e.side === 'r' ? e.n : 0), 0);
      if (d.over !== 'p') ok(!!c === (lost && near), 'he has you when you lose at your back, or tie with no room, and only then');
      ok((cut > 0) === (res.winner === 'p' && pm === 'S') || res.winner === 'p' && pm === 'S', 'only a Strike hurts him: ' + pm + ' ' + res.winner + ' -' + cut); if (d.over === 'p') ok(res.winner === 'p' && pm === 'S', 'and only a Strike ends him'); if (res.winner !== 'p' || pm !== 'S') ok(d.r.hp >= hpR && !d.r.status.bleed, 'nothing else takes health from him'); ok(cut <= T.MOST[near ? 1 : 0], 'nor more than it may');
      if (!d.over && !c) { ok(H.of(d).gap === to, 'he stands where the button said: ' + H.of(d).gap + ' for ' + to); if (res.winner === 'p') ok(pm === 'S' ? to <= gap : to >= gap, 'a Strike never gets you away, a Guard and a Feint do'); }
      if (c) { const up = res.events.reduce((a, e) => a + (e.t === 'heal' && e.side === 'p' ? e.n : 0), 0); ok(hp + up - d.p.hp === Math.min(hp + up, T.BEATING[h.stage]), 'a beating costs what the screen says: ' + (hp - d.p.hp)); ok(f.p === Math.min(hp + up, T.BEATING[h.stage]) || f.p === T.BEATING[h.stage], 'the button says it, too: ' + f.p); ok(c.beat >= 0 && c.beat < T.BEATS && order.slice(-(T.BEATS - 1)).every(o => o !== c.beat), 'no beating again before all were there'); if (!order.length) firsts[c.beat] = (firsts[c.beat] || 0) + 1; order.push(c.beat); beats.push(1); if (!d.over) ok(H.of(d).gap === T.AFTER, 'he waits two steps from where you lie'); }
      else if (res.winner !== 'p') ok(d.p.hp >= hp && !d.p.status.bleed, 'far away a lost turn costs no health');
      if (!d.over) ok(H.sane(H.of(d)) && H.of(d).gap >= 0 && H.of(d).gap <= H.of(d).max, 'the distance stays on the road');
      brain.observe(C.ctx(d), null, pm, x.move, M);
    }
    if (d.over === 'r') break;
    if (d.over === 'p') { stages[d.altar.stage]++; if (d.altar.stage === 2) break; RUN.endDuel(run, meta, 'p', null); RUN.nextPhase(run, { finish: A.finish(d, 'S') }); }
  }
  ok(guard < 300, 'it ends');
}
for (const g in truth) if (truth[g][1] > 150) ok(Math.abs(truth[g][0] / truth[g][1] - T.TRUE[g]) < 0.09, 'at ' + g + ' steps the stance is true as often as the screen says: ' + (truth[g][0] / truth[g][1]).toFixed(2) + ' for ' + T.TRUE[g]);
for (const g in told) ok(Math.abs(told[g][0] - told[g][1]) / told[g][1] < 0.12, 'no stance is truer than another: ' + g + ' ' + told[g]);
for (const g in like) if (like[g][1] > 150) ok(Math.abs(like[g][0] / like[g][1] - like[g][2]) < 0.09, 'the likely one comes as often as the screen says: ' + g + ' ' + like[g]);
ok(Object.keys(firsts).length === T.BEATS, 'any beating can be the first: ' + JSON.stringify(firsts)); ok(shut[1] > 50, 'moves were shut at your back, too: ' + shut);
ok(beats.length > 200 && stages[1] > 10, 'enough happened: ' + beats.length + ' beatings, stages won ' + stages.slice(1));
console.log((fails ? 'test_hunt7: ' + fails + ' of ' + checks + ' FAILED' : 'test_hunt7: all ' + checks + ' checks passed') + '. Truth ' + JSON.stringify(truth)); process.exit(fails ? 1 : 0);
