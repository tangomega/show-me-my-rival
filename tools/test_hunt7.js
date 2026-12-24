// SHOW ME MY RIVAL - checks for the hunt (src/game/hunt7.js), over whole random fights with random cards.   node tools/test_hunt7.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
for (const f of ['core/rng', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/altar', 'game/weigh7', 'game/lesson7', 'game/karma', 'game/forge', 'game/press7', 'game/red7', 'game/hunt7', 'game/knot7', 'game/echo7', 'game/heave7', 'game/shape7', 'game/things7', 'game/run']) require(path.join(src, f + '.js'));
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
const like = [0, 0], truth = {}, beats = [], stages = [0, 0, 0];
for (let seed = 1; seed <= 250; seed++) {
  const { run, meta, rng } = arrive(seed, true), brain = R.Brain.create({}); brain.beginRun({ days: 0 }); let guard = 0, order = [];
  while (guard++ < 300) {
    const d = run.duel, h = H.of(d); if (!h) { ok(false, 'the hunt is there in both stages'); break; }
    C.beginTurn(d); if (d.over) { ok(d.over === 'p', 'nothing kills you between two exchanges'); if (d.over === 'r') break; }
    if (!d.over) {
      const cfg = RUN.cfg(run, d), lp = C.legal(d, 'p'), lr = C.legal(d, 'r'), x = A.seal(d, brain, { ctx: C.ctx(d), payoff: C.payoff(d), legalR: lr, legalP: lp, exploit: cfg.exploit, honestyBase: cfg.honesty, rng }), v = A.soul(d).hunt, near = v.near, gap = v.gap, lock = v.lock, hp = d.p.hp, hpR = d.r.hp;
      ok(near ? !x.shown : x.shown, 'a stance far away, none at your back'); if (near) { const y = A.soul(d).hunt; ok(!y.no || x.move !== y.no, 'the shadow never lies'); if (y.no && y.likely && lr.length === 3) { ok(y.likely !== y.no, 'what is likely is possible'); like[1]++; if (x.move === y.likely) like[0]++; } }
      if (x.shown && lr.length === 3) { const q = truth[gap] || (truth[gap] = [0, 0]); q[1]++; if (x.tell === x.move) q[0]++; }
      ok(A.sane === undefined || H.sane(JSON.parse(JSON.stringify(h))), 'it can be saved');
      const pm = rng.pick(lp), f = A.forecast(d, x.shown ? x.tell : null, pm, x.move), res = C.resolve(d, pm, x.move), lost = res.winner === 'r' || !res.winner && gap === 0 && !!lock, c = has(res, 'caught');
      if (d.over !== 'p') ok(!!c === (lost && near), 'he has you when you lose at your back, or tie twice with no room, and only then');
      if (c) { const up = res.events.reduce((a, e) => a + (e.t === 'heal' && e.side === 'p' ? e.n : 0), 0); ok(hp + up - d.p.hp === Math.min(hp + up, T.BEATING[h.stage]), 'a beating costs what the screen says: ' + (hp - d.p.hp)); ok(f.p === Math.min(hp + up, T.BEATING[h.stage]) || f.p === T.BEATING[h.stage], 'the button says it, too: ' + f.p); ok(c.beat % 3 !== (order[order.length - 1] || {}).k && order.slice(-2).every(o => o.k !== c.beat % T.BEATS), 'no beating again before all three were there'); order.push({ k: c.beat % T.BEATS }); beats.push(1); if (!d.over) ok(H.of(d).gap === T.AFTER, 'he waits two steps from where you lie'); }
      else if (res.winner !== 'p') ok(d.p.hp >= hp && !d.p.status.bleed, 'far away a lost turn costs no health');
      if (res.winner === 'p' && hpR - d.r.hp > T.MOST[gap] + 3) ok(false, 'nobody hits hard from far away: ' + (hpR - d.r.hp) + ' at ' + gap);
      if (!d.over) ok(H.sane(H.of(d)) && H.of(d).gap >= 0 && H.of(d).gap <= H.of(d).max, 'the distance stays on the road');
      brain.observe(C.ctx(d), null, pm, x.move, M);
    }
    if (d.over === 'r') break;
    if (d.over === 'p') { stages[d.altar.stage]++; if (d.altar.stage === 2) break; RUN.endDuel(run, meta, 'p', null); RUN.nextPhase(run, { finish: A.finish(d, 'S') }); }
  }
  ok(guard < 300, 'it ends');
}
for (const g in truth) if (truth[g][1] > 150) ok(Math.abs(truth[g][0] / truth[g][1] - T.TRUE[g]) < 0.09, 'at ' + g + ' steps the stance is true as often as the screen says: ' + (truth[g][0] / truth[g][1]).toFixed(2) + ' for ' + T.TRUE[g]);
ok(like[1] > 300 && Math.abs(like[0] / like[1] - T.KNOWS) < 0.06, 'the likely one comes as often as the screen says: ' + like.join(' of '));
ok(beats.length > 200 && stages[1] > 20, 'enough happened: ' + beats.length + ' beatings, stages won ' + stages.slice(1));
console.log((fails ? 'test_hunt7: ' + fails + ' of ' + checks + ' FAILED' : 'test_hunt7: all ' + checks + ' checks passed') + '. Truth ' + JSON.stringify(truth)); process.exit(fails ? 1 : 0);
