// SHOW ME MY RIVAL - tests for the pages (R.Pages, DOSSIER.md): what the Rival writes down, the turn it uses it, your lie, the fire.
//   node tools/test_pages.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
['core/rng', 'text/strings', 'text/taunts', 'text/dossier', 'text/forge', 'text/karma', 'text/things7', 'text/trials', 'text/pages', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/pages', 'game/altar', 'game/weigh7', 'game/lesson7', 'game/karma', 'game/forge', 'game/run'].forEach(f => require(path.join(src, f + '.js')));
const R = globalThis.RIVAL, P = R.Pages, C = R.Combat, RUN = R.Run, M = R.MOVES;
let n = 0, bad = 0;
function ok(c, t) { n++; if (!c) { bad++; console.log('FAIL ' + t); } }
function meta() { return RUN.repairMeta({}); }
function page(t, m, ink) { return { t: t, m: m, ink: ink, from: 1, seen: 3, of: 4, end: null, at: 0 }; }
function fight(room, live, duelN) {
  const mt = meta(); mt.memory.runs = 3; mt.seenTutorial = true;
  const run = RUN.create(mt, { seed: 7 });
  run.duelN = duelN || 2; run.rooms[run.duelN - 1] = room; run.stage = 'duel'; run.duel = null;
  RUN.startDuel(run, null); P.of(run).live = live; C.beginTurn(run.duel);
  return { run: run, meta: mt, d: run.duel };
}
const lies = M.map(m => ({ m: m, a: R.LOSES_TO[m], b: R.LOSES_TO[R.LOSES_TO[m]] }));

// the turn, the bonus and the four ways out
lies.forEach(function (x) {
  [1, 2, 3].forEach(function (ink) {
    [[x.b, x.a, 'lie'], [x.m, x.a, 'fed'], [x.a, x.b, ink > 1 ? 'doubt' : 'wrong']].forEach(function (c) {
      const f = fight('nave', [page('open', x.m, ink)]), q = P.turn(f.run, f.d);
      ok(q && q.a === x.a && q.b === x.b && q.ink === ink, 'the page of the first turn opens');
      f.d.intel = { called: null, honest: null, tell: null, pred: null, coin: false };
      const res = C.resolve(f.d, c[0], c[1]), ev = res.events.filter(e => e.t === 'ink')[0], b = P.of(f.run);
      ok((ev ? ev.n : 0) === (c[2] === 'lie' || c[2] === 'fed' ? ink : 0), 'ink bonus ' + c + ' ' + ink);
      const s = RUN.record(f.run, f.meta, res, null).page;
      ok(s && s.how === c[2], 'outcome ' + c + ' got ' + (s && s.how));
      ok(c[2] === 'fed' ? b.live[0].ink === Math.min(3, ink + 1) : c[2] === 'doubt' ? b.live[0].ink === ink - 1 : !b.live.length && b.shut[0].end === c[2], 'the book after ' + c[2]);
      ok(f.d.page === null, 'closed after the turn'); ok(f.meta.book.lies === (c[2] === 'lie' ? 1 : 0), 'lies counted');
    });
  });
});
// the odds of the seal
[1, 2, 3].forEach(function (ink) {
  const f = fight('nave', [page('open', 'S', ink)]), rng = R.RNG.create(5); let k = 0;
  P.turn(f.run, f.d);
  for (let i = 0; i < 6000; i++) { const s = P.seal(f.d, { move: M[i % 3], tell: 'S', honest: i % 2 === 0 }, rng); if (s.move === 'G') k++; ok((s.tell === s.move) === (i % 2 === 0), 'the stance is as true as it was'); }
  ok(Math.abs(k / 6000 - P.TUNE.ODDS[ink]) < 0.02, 'odds by ink ' + ink + ': ' + k / 6000);
  const o = P.odds(f.d); ok(Math.abs(o.S + o.G + o.F - 1) < 1e-9, 'the odds add up');
});
// where the book stays shut
['leak', 'wake'].forEach(r => { const f = fight(r, [page('open', 'S', 3)]); ok(!P.turn(f.run, f.d), 'shut in ' + r); });
{ const f = fight('nave', [page('open', 'S', 3)]); f.d.trial.art = { locks: ['S'], open: [], left: 1, hit: 3 }; ok(!P.turn(f.run, f.d), 'shut as the heavy blow falls'); f.d.trial.art.left = 2; ok(!!P.turn(f.run, f.d), 'open before that'); f.d.trial.lesson = true; ok(!P.turn(f.run, f.d), 'shut in the lesson'); }
{ const f = fight('nave', [page('hurt', 'S', 1), page('tie', 'G', 2)]); ok(!P.turn(f.run, f.d), 'not about the first turn'); f.d.p.moves.push('S'); f.d.p.results.push('C'); ok(P.turn(f.run, f.d).t === 'tie', 'after a clash'); }
// the table and the fire
{ const f = fight('nave', []), b = P.of(f.run); b.n.hurt = { S: 0, G: 5, F: 0 }; b.n.S = { S: 0, G: 1, F: 3 }; b.live = [page('open', 'S', 2)];
  const l = P.table(f.run, 2, R.RNG.create(1)); ok(l.length === 3 && l[0].t === 'open', 'kept pages first'); ok(l.some(p => p.t === 'hurt' && p.m === 'G' && p.ink === 2), 'a sure habit has two drops');
  ok(P.table(f.run, 6, R.RNG.create(1)) === null, 'nothing before the seventh'); ok(P.table(f.run, 1, R.RNG.create(1), true) === null, 'nothing at the very first fire');
  f.run.stage = 'bonfire'; f.run.offer = { pages: l }; f.run = JSON.parse(JSON.stringify(f.run));
  const p = P.burn(f.run, f.meta, 1); ok(p && p.end === 'burnt' && P.of(f.run).live.length === 2 && f.run.offer.pages === null, 'one burns, two stay, also after a reload'); ok(P.burn(f.run, f.meta, 0) === null, 'only one'); ok(f.meta.book.burnt === 1, 'counted');
  P.finish(f.run, f.meta); ok(f.meta.book.carry && f.meta.book.carry.ink === 2, 'the best page goes into the next run');
  f.meta.memory.runs = 3; f.meta.seenTutorial = true;
  const r2 = RUN.create(f.meta, { seed: 8 }); ok(P.of(r2).live.length === 1 && f.meta.book.carry === null, 'and is there'); }
// broken saves
[null, 5, [], { live: 3 }, { live: [{ t: 'x' }], n: 4 }, { live: [page('open', 'S', 99)], shut: [1] }].forEach(function (b) { const r = { book: b }; ok(P.of(r).live.every(p => p.ink <= 3), 'repairs ' + JSON.stringify(b)); });
[null, [], [page('open', 'S', 1)], [1, 2], 'x'].forEach(function (l) { ok(P.saneTable(l) === null, 'a broken table is none'); });
// the words: every entry names its move, fits its card and has no holes
const T = R.Text.pages, seen = {};
['N', 'S', 'G', 'F'].forEach(k => P.IDS.forEach(function (t) { const l = T.LINES[k][t]; ok(l && l.length > 1, k + t); l.forEach(function (x) { ok(x.indexOf('{m}') >= 0 && x.length < 62, 'entry: ' + x); ok(!seen[x], 'twice: ' + x); seen[x] = 1; }); M.forEach(function (m) { const x = T.line({ t: t, m: m, from: 2 }, k); ok(x.indexOf(T.name(m)) >= 0 && x.indexOf('{') < 0, 'filled: ' + x); }); }));
console.log((bad ? 'FAILED ' + bad + ' of ' : 'ok ') + n + ' checks'); process.exit(bad ? 1 : 0);
