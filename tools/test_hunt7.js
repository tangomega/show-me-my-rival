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
{ const s = H.start(1); ok(H.sane(s) && H.sane(null), 'a fresh one is sane'); [{ gap: 5 }, { gap: 1.5 }, { struck: -1 }, { step: 3 }, { stage: 6 }, { max: 1 }, { idle: 3 }, { own: 2 }, { stage: 5 }, { turned: 2 }, { no: 'X' }, { pin: 4 }, { held: 1 }, { pin: undefined }, { order: [0, 0, 1] }, { order: [1, 2, 3] }, { order: 'x' }].forEach(x => ok(!H.sane(Object.assign({}, s, x)), 'a broken one is not: ' + JSON.stringify(x))); }
{ const { run } = arrive(4, true); ok(H.ending(run) === null && H.ending(run, 'X') === null && H.ending(run, 'G') === 'G', 'the last blow is kept'); const r2 = JSON.parse(JSON.stringify(run)); r2.end7h = 'G'; RUN.repairRun(r2, RUN.defaultMeta()); ok(H.ending(r2) === 'G' && r2.hunt7 === true, 'and saved with the run'); ok(H.ending({}, 'S') === null, 'only in a hunt'); ok(RUN.phaseCount(run) === 5, 'five stages'); }
{ // the pin of stage 4: what is owed, the kick, a page closed in between, a death by the ground
  const lose = (hp, st) => { const { run, meta } = arrive(8, true); for (let i = 2; i <= (st || 4); i++) { run.duel.over = 'p'; RUN.startPhase(run, i); } const d = run.duel, h = H.of(d); d.p.boons = []; d.p.hp = hp; d.p.maxHp = Math.max(hp, 32); C.beginTurn(d); h.gap = 1; h.order = [2, 0, 1, 3]; const f = A.forecast(d, null, 'G', 'F'), r = C.resolve(d, 'G', 'F'); return { run, meta, d, h: H.of(d), f, r, c: has(r, 'caught') }; };
  let q = lose(20); ok(q.d.p.hp === 20 - T.BEATING[4] && q.h.pin === T.PIN && q.c.pin === T.PIN && q.c.beat === 4 && q.h.held === 1, 'the first part at once, the second is owed'); ok(q.f.p + q.f.bled === T.BEATING[4] + T.PIN && !q.f.dead, 'the button says the worst: ' + q.f.p + ' ' + q.f.bled);
  { const c = JSON.parse(JSON.stringify(q.run)); ok(RUN.repairRun(c, q.meta) !== null && H.sane(H.of(c.duel)), 'saved in between'); const ev = C.beginTurn(c.duel); ok(c.duel.p.hp === 20 - T.BEATING[4] - T.PIN && ev.some(e => e.t === 'dmg' && e.by === 'pin' && e.side === 'p' && e.n === T.PIN) && !H.of(c.duel).pin, 'closed in between: it is taken as the turn begins'); }
  ok(H.kick(q.d) && !H.kick(q.d) && q.h.pin === 0, 'one kick'); C.beginTurn(q.d); ok(q.d.p.hp === 20 - T.BEATING[4], 'and nothing more is taken');
  q = lose(3); ok(q.d.p.hp === 1 && !q.d.over && q.f.dead, 'the beating leaves 1, and the button shows the death'); { const ev = C.beginTurn(q.d); ok(q.d.over === 'r' && q.d.p.hp === 0 && ev.some(e => e.t === 'ko') && !H.kick(q.d), 'the ground ends it'); }
  q = lose(1); ok(q.d.p.hp === 1 && q.h.pin === T.PIN, 'with 1 left the count alone decides'); H.kick(q.d); C.beginTurn(q.d); ok(!q.d.over && q.d.p.hp === 1, 'and a kick saves you');
  q = lose(20, 3); ok(!q.c.pin && !q.h.pin && q.c.beat < T.BEATS, 'no pin anywhere else');
  for (const s of [4, 9]) { const { run } = arrive(s, true); for (let i = 1; i <= 5; i++) { if (i > 1) { run.duel.over = 'p'; RUN.startPhase(run, i); } const r = run.duel.r; ok(!r.boons.length && !Object.keys(r.counters).length && r.hp === T.BODY[i] && r.maxHp === r.hp && !r.status.fortify, 'he brings nothing but his health'); } }
}
{ // no road left, his sash, a shut card: there is always a button
  for (const m of M) { const d = { p: { status: { sealed: { S: 0, G: 0, F: 0 } } }, altar: { hunt: Object.assign(H.start(4), { idle: 2 }) } }; d.p.status.sealed[m] = 1; ok(H.forced(d) === (m !== 'S'), 'a shut Strike cannot be forced'); }
}
const like = {}, told = {}, truth = {}, firsts = {}, shut = [0, 0], beats = [], stages = [0, 0, 0, 0, 0, 0], hands = [0, 0], pulled = [0, 0], opened = [0, 0], own = [0, 0], roads = [], did = {}, BEATS = R.BEATS, BEATS_BY = R.LOSES_TO;
for (let seed = 1; seed <= 500; seed++) {
  const { run, meta, rng } = arrive(seed, true), brain = R.Brain.create({}); brain.beginRun({ days: 0 }); let guard = 0, order = [], bare = [];
  while (guard++ < 300) {
    const d = run.duel, h = H.of(d); if (!h) { ok(false, 'the hunt is there in every stage'); break; }
    if (seed % 2 && d.turn < 2) d.p.hp = d.p.maxHp = 99;      // half of them live long enough to see the last stages
    C.beginTurn(d); if (d.over) { ok(d.over === 'p' || d.altar.stage === 4, 'only the ground kills you between two exchanges'); if (d.over === 'r') break; }
    if (!d.over) {
      const cfg = RUN.cfg(run, d), lp = C.legal(d, 'p'), lr = C.legal(d, 'r'), x = A.seal(d, brain, { ctx: C.ctx(d), payoff: C.payoff(d), legalR: lr, legalP: lp, exploit: cfg.exploit, honestyBase: cfg.honesty, rng }), v = JSON.parse(JSON.stringify(A.soul(d).hunt)), near = v.near, gap = v.gap, hp = d.p.hp, hpR = d.r.hp;
      const chase = h.stage === 5, idle = h.idle, road = h.max, was = h.own, lim = T.PULLS[h.turned], sealedS = d.p.status.sealed.S > 0, slot = near || v.forced || v.open;
      ok(v.stage === d.altar.stage && v.chase === chase && (chase ? v.own === h.own && v.ownMax === T.OWN && was > 0 : v.own === null), 'the view says which stage it is'); ok(lp.length > 0, 'there is always a button');
      ok(v.forced === (h.stage === 4 && idle >= lim && !sealedS), 'only then has your hand to Strike'); ok(v.forced === (lp.length === 1) && (!v.forced || lp[0] === 'S'), 'and then nothing else is open: ' + lp); if (h.stage === 4) ok(v.left === Math.max(0, lim - idle), 'the count is right');
      ok(slot ? !x.shown : x.shown, 'a stance far away, none at your back');
      if (v.forced && lr.length === 3) { ok(v.likely === 'G' && v.often === T.GRIP && v.no === null, 'the screen says how often he Guards'); pulled[1]++; if (x.move === 'G') pulled[0]++; }
      else if (v.open) { ok(v.no === 'G' && x.move !== 'G' && v.likely === 'S', 'an open Guard cannot Guard'); opened[1]++; if (x.move === 'S') opened[0]++; }
      else if (near) { ok(!v.no || x.move !== v.no, 'the shadow never lies'); if (v.no) { ok(v.likely && v.likely !== v.no, 'what is likely is possible'); const z = h.stage + ' ' + v.often, q = like[z] || (like[z] = [0, 0, v.often]); q[1]++; if (x.move === v.likely) q[0]++; ok(v.often >= 0.5, 'the one named is not the rarer one'); }
        ok(lr.length === 3 && !!v.no, 'the shadow is always there'); const can = lp.filter(m => BEATS[m] !== v.no); shut[0]++; if (lp.length < 3) shut[1]++; ok(can.length === 2, 'two buttons can win at your back: ' + can + ' of ' + lp + ', not ' + v.no); ok(can.some(m => R.LOSES_TO[m] === v.no), 'and one of them cannot lose'); }
      if (x.shown && lr.length === 3) { const q = truth[(chase ? '5: ' : '') + gap] || (truth[(chase ? '5: ' : '') + gap] = [0, 0, v.truth]), z = told[x.tell] || (told[x.tell] = [0, 0]); q[1]++; z[1] += v.truth; if (x.tell === x.move) { q[0]++; z[0]++; } }
      ok(A.sane === undefined || H.sane(JSON.parse(JSON.stringify(h))), 'it can be saved');
      const pm = seed % 2 && lp.indexOf(BEATS_BY[x.move]) >= 0 && rng.chance(0.4) ? BEATS_BY[x.move] : rng.pick(lp), f = A.forecast(d, x.shown ? x.tell : null, pm, x.move), res = C.resolve(d, pm, x.move), caughtNow = chase ? res.winner !== 'p' && (res.winner === 'r' ? was <= 1 : was <= 1 && h.turned === 1) : near && (res.winner === 'r' || !res.winner && gap === 0), won = res.winner === 'p', c = has(res, 'caught'), to = won ? v.to[pm] : !chase && res.winner && pm === 'S' ? 0 : v.to.N, cut = res.events.reduce((a, e) => a + (e.t === 'dmg' && e.side === 'r' ? e.n : 0), 0);
      if (d.over !== 'p') ok(!!c === caughtNow, 'he has you when you lose at your back, or tie with no room, or your own figure reaches you, and only then'); if (c) { ok(v.beating === T.BEATING[h.stage] + (h.stage === 4 ? T.PIN : 0), 'and the screen had said so'); ok(chase ? c.by === 'own' : !c.by, 'and who it was'); if (chase) own[0]++; }
      ok((cut > 0) === (won && pm === 'S' && (!chase || near)), 'only a Strike hurts him, in the last stage only from close by: ' + pm + ' ' + res.winner + ' -' + cut); if (d.over === 'p') ok(res.winner === 'p' && pm === 'S', 'and only a Strike ends him'); if (res.winner !== 'p' || pm !== 'S') ok(d.r.hp >= hpR && !d.r.status.bleed, 'nothing else takes health from him'); ok(!cut || cut === T.HIT[near ? 1 : 0], 'and always by the same: ' + cut + ' of ' + hpR);
      if (!d.over && !c) { ok(H.of(d).gap === to, 'he stands where the button said: ' + H.of(d).gap + ' for ' + to); if (res.winner === 'p') ok(pm === 'S' ? to <= gap || chase && near : to >= gap, 'a Strike never gets you away, a Guard and a Feint do'); }
      if (!d.over) { const n = H.of(d), broke = h.stage === 3 && road > T.LEAST && pm === 'S' && (won || h.turned === 1 && res.winner === 'r'), e = has(res, 'road'), o = has(res, 'own'); did[h.stage] = 1; ok(!!e === broke && n.max === road - (broke ? 1 : 0) && (!e || e.max === n.max), 'a step of road breaks when the card says so'); if (h.stage === 3) roads[n.max] = 1; ok(n.idle === (pm === 'S' ? 0 : Math.min(2, idle + 1)), 'the turns without a Strike'); if (v.forced && !near) ok(!c, 'a forced Strike from away is no beating'); if (chase) { const q = c ? T.LATER : v.ownTo[won ? pm : res.winner ? 'N' : 'T']; ok(n.gap === v.to[won ? pm : 'N'] && (n.gap <= gap || near), 'what you have gained on him is yours'); ok(n.own === q && (!!o === (q !== was)) && (!o || o.from === was && o.to === q), 'your own figure stands where the screen said'); ok(!!n.open === (won && pm === 'F'), 'a won Feint opens him, for one turn'); } }
      if (c) { const cost = h.stage === 4 ? Math.min(T.BEATING[4], hp - 1) : T.BEATING[h.stage]; const up = res.events.reduce((a, e) => a + (e.t === 'heal' && e.side === 'p' ? e.n : 0), 0); ok(hp + up - d.p.hp === Math.min(hp + up, h.stage === 4 ? Math.min(T.BEATING[4], Math.max(hp - d.p.hp + up, cost)) : cost), 'a beating costs what the screen says: ' + (hp - d.p.hp)); ok(h.stage === 4 || f.p === Math.min(hp + up, cost) || f.p === cost, 'the button says it, too: ' + f.p); if (h.stage === 4 && !d.over) ok(c.pin === T.PIN && H.of(d).pin === T.PIN && f.p + f.bled >= Math.min(hp, T.BEATING[4] + T.PIN) - up, 'with what is owed'); else ok(!c.pin, 'nothing owed'); if (h.stage === 4 && rng.chance(0.6)) H.kick(d); if (h.stage === 4) { ok(c.beat >= T.BEATS && c.beat < T.BEATS + T.HANDS && c.beat !== bare[bare.length - 1], 'the bare hands take turns'); if (!bare.length) hands[c.beat - T.BEATS]++; bare.push(c.beat); } else { ok(c.beat >= 0 && c.beat < T.BEATS && order.slice(-(T.BEATS - 1)).every(o => o !== c.beat), 'no beating again before all were there'); if (!order.length) firsts[c.beat] = (firsts[c.beat] || 0) + 1; order.push(c.beat); } beats.push(1); if (!d.over && !chase) ok(H.of(d).gap === T.AFTER || h.stage === 3 && H.of(d).gap === H.of(d).max, 'he waits two steps from where you lie'); }
      else if (res.winner !== 'p') ok(d.p.hp >= hp && !d.p.status.bleed, 'far away a lost turn costs no health');
      if (!d.over) ok(H.sane(H.of(d)) && H.of(d).gap >= 0 && H.of(d).gap <= H.of(d).max, 'the distance stays on the road');
      brain.observe(C.ctx(d), null, pm, x.move, M);
    }
    if (d.over === 'r') break;
    if (d.over === 'p') { stages[d.altar.stage]++; ok(d.r.maxHp === T.BODY[d.altar.stage], 'his health by stage'); if (d.altar.stage === 5) break; const had = d.p.hp, rem = H.of(d).struck; RUN.endDuel(run, meta, 'p', null); RUN.nextPhase(run, { finish: A.finish(d, 'S') }); ok(run.duel.p.hp <= had + 4, 'nobody heals you between the stages: ' + had + ' ' + run.duel.p.hp); if (run.phase === 3) ok(H.of(run.duel).struck === rem, 'what he remembers goes on'); }
  }
  ok(guard < 300, 'it ends');
}
ok(hands[0] > 5 && hands[1] > 5, 'either can be the first with bare hands: ' + hands);
for (const g in truth) if (truth[g][1] > 150) ok(Math.abs(truth[g][0] / truth[g][1] - truth[g][2]) < 0.09, 'at ' + g + ' the stance is true as often as the screen says: ' + (truth[g][0] / truth[g][1]).toFixed(2) + ' for ' + truth[g][2]);
for (const g in told) ok(Math.abs(told[g][0] - told[g][1]) / told[g][1] < 0.12, 'no stance is truer than another: ' + g + ' ' + told[g]);
for (const g in like) if (like[g][1] > 150) ok(Math.abs(like[g][0] / like[g][1] - like[g][2]) < 0.09, 'the likely one comes as often as the screen says: ' + g + ' ' + like[g]);
ok(Object.keys(firsts).length === T.BEATS, 'any beating can be the first: ' + JSON.stringify(firsts)); ok(!shut[1], 'nothing he has shuts a button: ' + shut);
ok(Math.abs(pulled[0] / pulled[1] - T.GRIP) < 0.07 && pulled[1] > 100, 'on a forced turn he Guards as often as the screen says: ' + pulled); ok(Math.abs(opened[0] / opened[1] - T.OPEN) < 0.09 && opened[1] > 100, 'open: ' + opened); ok(own[0] > 50, 'your own figure had you: ' + own[0]); ok(roads[2] && roads[3], 'the road broke');
ok(beats.length > 200 && stages.slice(1).every(n => n > 10), 'enough happened: ' + beats.length + ' beatings, stages won ' + stages.slice(1));
console.log((fails ? 'test_hunt7: ' + fails + ' of ' + checks + ' FAILED' : 'test_hunt7: all ' + checks + ' checks passed') + '. Truth ' + JSON.stringify(truth)); process.exit(fails ? 1 : 0);
