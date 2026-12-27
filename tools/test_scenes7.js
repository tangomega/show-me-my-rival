// SHOW ME MY RIVAL - checks for the choice of fight scenes in the seventh fight (src/game/scenes7.js).
//   node tools/test_scenes7.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
for (const f of ['core/rng.js', 'game/lesson7.js', 'game/karma.js', 'game/forge.js', 'game/scenes7.js']) require(path.join(src, f));
const R = globalThis.RIVAL, Z = R.Scenes7;
let checks = 0, fails = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log('FAIL ' + m); } }

ok(Z.wrong({ id: 'a', cell: 'S', acts: '1', who: 'x', len: 5, cut: 0, from: 'open', to: 'lock', tags: ['blow:S'] }) === null, 'a sound scene is taken');
[{ cell: 'X' }, { acts: '9' }, { acts: '' }, { who: 'q' }, { cell: 'SS', who: 'p' }, { len: 0 }, { len: 40 }, { cut: 9 }, { from: 'sky' }, { tags: ['blow'] }].forEach((d) =>
  ok(Z.wrong(Object.assign({ id: 'a', cell: 'S', acts: '1', who: 'x', len: 5, cut: 0, from: 'open', to: 'open', tags: [] }, d)), 'refused: ' + JSON.stringify(d)));

// A made-up library, as full as the plan wants the real one: per movement and cell, three lengths, some of them called.
const rng = R.RNG.create(7), LEN = [5, 11, 18];
for (const act of '1234567') for (const cell of Z.CELLS) for (let i = 0; i < 6; i++) {
  const id = act + cell + i, tags = i === 3 ? ['blow:' + cell[0]] : i === 4 ? ['room:feast'] : [];
  Z.add({ id, cell, acts: act, len: LEN[i % 3], from: i === 5 ? 'lock' : 'open', to: i % 2 ? 'open' : 'lock', tags });
}
let twice = false; try { Z.add({ id: '1S0', cell: 'S', len: 5 }); } catch (e) { twice = true; }
ok(twice, 'one id, one scene');
ok(Z.get('1S0').cut === 0 && Z.get('1S2').cut === 13, 'a known scene starts in its last five seconds');

function fight(run, meta, n) {
  const out = []; let pose = 'open';
  for (const act of [1, 2, 3, 4]) for (let i = 0; i < n; i++) {
    const cell = Z.CELLS[rng.int(6)], end = i === n - 1;
    const q = Z.pick(run, meta, { act, cell, side: cell.length > 1 ? 'x' : rng.chance(0.5) ? 'p' : 'r', pose, earned: rng.chance(0.2), end, rng });
    ok(q && q.scene.cell === cell && q.scene.acts.indexOf('' + act) >= 0, 'a scene of this cell and movement');
    ok(q.reset === (q.scene.from !== pose) && (!q.reset || q.scene.from === 'open'), 'starts where they stand, or from the open pose');
    pose = q.scene.to; Z.done(meta, q.scene.id); out.push(Object.assign({ act, end, i }, q));
    if (rng.chance(0.1)) run.scenes7 = JSON.parse(JSON.stringify(run.scenes7));       // a reload
  }
  return out;
}
const runOf = () => ({ scars: ['S', 'S', 'S', 'G', 'F', 'F'].map((b) => ({ blow: b })), rooms: ['feast', 'nave', 'kiln', 'leak', 'moon', 'wake', 'stage'], pBoons: ['open_vein'] });
const share = { short: 0, mid: 0, long: 0 }; let total = 0, secs = 0, rep = 0, pairs = 0, echo = 0, acts = 0, first = 0, later = 0, N = 300, laterN = 0;
for (let k = 0; k < N; k++) {
  const meta = {};
  for (let j = 0; j < 4; j++) {
    const run = runOf(), f = fight(run, meta, 9), ids = f.map((q) => q.scene.id);
    rep += ids.length - new Set(ids).size; total += ids.length;
    for (let i = 0; i < f.length; i++) {
      share[Z.size(f[i].scene)]++; secs += f[i].scene.len;
      if (i && !f[i].end && Z.size(f[i].scene) === 'long' && Z.size(f[i - 1].scene) === 'long') pairs++;
    }
    for (const act of [1, 2, 3, 4]) { acts++; if (f.some((q) => q.act === act && Z.called(q.scene, Z.calls(run)))) echo++; }
    const s = f.reduce((a, q) => a + q.scene.len - q.from, 0);
    if (j === 0) { first += s; ok(f.every((q) => q.whole), 'the first fight is played whole'); } else if (j === 3) { later += s; laterN++; }
  }
}
const p = (x) => Math.round(100 * x / total) + '%';
console.log('lengths: short ' + p(share.short) + ', mid ' + p(share.mid) + ', long ' + p(share.long) + '; ' + (secs / total).toFixed(1) + ' s each');
console.log('again in one fight: ' + p(rep) + '; two long in a row before an end: ' + pairs + '; movements with a scene the run calls: ' + Math.round(100 * echo / acts) + '%');
console.log('scenes of a first fight: ' + (first / N / 60).toFixed(1) + ' min; of the fourth: ' + (later / laterN / 60).toFixed(1) + ' min');
ok(rep / total < 0.01, 'a scene does not come twice in a fight while another fits');
ok(pairs / total < 0.001, 'two long ones in a row before an end only when nothing else is left');
ok(share.short / total > 0.2 && share.long / total > 0.18 && share.long / total < 0.4, 'the lengths alternate');
ok(echo / acts > 0.85, 'nearly every movement shows something of the run');
ok(later / laterN < first / N * 0.8, 'a fight whose scenes are known is quicker');

const run = runOf(), meta = { altar: { allScenes: true } }; Z.done(meta, '1S0');
ok(Z.whole(meta, '1S0') === true, 'the setting shows every scene whole');
run.scenes7 = { used: 'x' }; ok(Array.isArray(Z.stateOf(run).used), 'a broken save is mended');
ok(Z.pick(runOf(), {}, { act: 9, cell: 'S', side: 'p', rng }) === null, 'nothing staged: null');
console.log((fails ? fails + ' FAILED' : 'ALL PASS') + ' - ' + checks + ' checks');
process.exit(fails ? 1 : 0);
