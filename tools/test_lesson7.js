// What it kept of the last seventh fight (src/game/lesson7.js): what is seen, what is stored, and what it does to one exchange.
//   node tools/test_lesson7.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
['core/rng', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/pages', 'game/altar', 'game/weigh7', 'game/lesson7', 'game/karma', 'game/forge', 'game/press7', 'game/red7', 'game/hunt7', 'game/lie7', 'game/knot7', 'game/echo7', 'game/heave7', 'game/shape7', 'game/run'].forEach(f => require(path.join(src, f + '.js')));
const R = globalThis.RIVAL, C = R.Combat, H = R.Lesson7, T = H.TUNE, M = ['S', 'G', 'F'], BEATS = { S: 'F', G: 'S', F: 'G' }, LOSES = { S: 'G', G: 'F', F: 'S' };
let n = 0, bad = 0; function ok(v, m) { n++; if (!v && bad++ < 20) console.log('FAIL', m); }
const copy = o => JSON.parse(JSON.stringify(o));
function duelOf(id, last, tell, o) {
  const a = R.Altar.make(Object.assign({ act: 7, seed: 5, lesson: H.fresh(id) }, o)), d = C.newDuel({ n: 7, phase: 2, p: C.newFighter(28, 20, []), r: C.newFighter(30, 30, []), altar: a });
  d.turn = 4; if (last) { d.p.moves.push('S'); d.r.moves.push(last); d.p.results.push('C'); d.r.results.push('C'); } d.intel.tell = tell || null; return d;
}
// ---------------------------------------------------------------- one exchange, against a plain writing of the rule
H.IDS.forEach(id => [null].concat(M).forEach(last => [null].concat(M).forEach(tell => {
  const m = id[0] === 't' ? tell && { b: LOSES, c: { S: 'S', G: 'G', F: 'F' }, l: BEATS }[id[1]][tell] : last === id[0] ? id[1] : null, d0 = duelOf(id, last, tell), bare = duelOf(null, last, tell);
  ok((H.waits(d0) || null) === (m || null), id + ' after ' + last + ' shown ' + tell); ok(R.Altar.sane(copy(d0).altar), 'sane');
  M.forEach(pm => M.forEach(rm => {
    const d = copy(d0), e = copy(bare), r = C.resolve(d, pm, rm), q = C.resolve(e, pm, rm), won = BEATS[pm] === rm;
    if (m && pm === m && won) {
      ok(r.known && r.dmgR === 0 && r.dmgP === T.RIPOSTE && !(r.poiseR > 0) && d.r.hp === 30 && d.p.hp === 20 - T.RIPOSTE, id + ': it wins nothing ' + pm + rm); ok(d.altar.lesson.left === T.LEFT, 'and it is as sure as before');
      ok(r.events.some(x => x.t === 'lesson' && x.move === pm), 'and says so');
    } else {
      ok(!r.known && r.dmgR === q.dmgR && r.dmgP === q.dmgP && r.poiseP === q.poiseP && r.poiseR === q.poiseR, id + ': nothing else changes ' + pm + rm);
      ok(d.altar.lesson.left === T.LEFT - (m && pm !== m ? 1 : 0), 'it is less sure after anything else, won or not');
    }
    const low = copy(d0); low.p.hp = 1; const z = C.resolve(low, pm, rm); if (z.known) ok(low.p.hp === 1 && !low.over, 'it never kills');
  }));
})));
{ const d = duelOf('GS', 'G'); d.altar.lesson.left = 1; const r = C.resolve(d, 'F', 'G'); ok(d.altar.lesson.left === 0 && r.events.some(e => e.t === 'lesson_drop'), 'forgotten'); d.r.moves.push('G'); ok(H.waits(d) === null, 'and over'); ok(R.Altar.sane(d.altar), 'still sane'); }
{ const d = duelOf('GS', 'G', null, { soul: 'S' }); ok(!d.altar.lesson && H.waits(d) === null, 'not on a pure route'); const p = C.payoff(duelOf('GS', 'G')), q = C.payoff(duelOf(null, 'G')); ok(p.F.S > q.F.S, 'its own table knows'); }
// ---------------------------------------------------------------- what is seen of you
const seenOf = f => { const s = {}, rng = R.RNG.create(9); let last = null; for (let i = 0; i < 24; i++) { const rm = M[rng.int(3)], tell = rng.chance(0.6) ? rm : M[rng.int(3)], pm = f(last, tell, i, rng); H.note(s, { pm, winner: pm === rm ? null : BEATS[pm] === rm ? 'p' : 'r' }, last, tell); last = rm; } return s; };
ok(H.learn(seenOf((l, t) => LOSES[t])) === 'tb', 'always beats the stance'); ok(H.learn(seenOf((l, t) => t)) === 'tc', 'always copies it'); ok(H.learn(seenOf((l, t) => BEATS[t])) === 'tl', 'always the third way');
ok(H.learn(seenOf((l, t, i, r) => l === 'G' ? 'S' : M[r.int(3)])) === 'GS', 'after its guard you strike');
{ const at = {}; ok(H.learn(seenOf((l, t) => M[(at[l] = (at[l] || 0) + 1) % 3])) === H.NONE, 'a player without a habit leaves nothing'); } ok(H.learn({}) === null && H.learn(null) === null, 'too little to see');
[undefined, 'x', 3, {}].forEach(v => { ok(H.kept(v) === null && H.fresh(v) === null && H.lessonOr(v) === null, 'refuses ' + v); }); ok(H.kept('-') === '-' && H.fresh('-') === null, 'nothing kept');
// ---------------------------------------------------------------- from one run to the next
{ const meta = R.Run.defaultMeta();
  ok(R.Run.create(meta, { seed: 3, now: 1e12 }).lesson7 === null, 'a first run has nothing against you'); meta.altar.lesson = 'FG'; const r = R.Run.create(meta, { seed: 3, now: 1e12 }); ok(r.lesson7 === 'FG', 'the next run has it'); ok(JSON.stringify(r.lean7) === '{}', 'and starts to look again'); meta.altar.lesson = 'zz'; ok(R.Run.create(meta, { seed: 3, now: 1e12 }).lesson7 === null, 'garbage is nothing'); }
console.log((bad ? 'FAIL' : 'ok') + ' lesson7: ' + n + ' checks, ' + bad + ' failures'); process.exit(bad ? 1 : 0);
