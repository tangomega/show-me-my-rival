// How the seventh fight of 2.0 is put together (src/game/plan7.js): all 729 orders of six endings.
//   node tools/test_plan7.js
'use strict';
const path = require('path');
require(path.join(__dirname, '..', 'src', 'game', 'plan7.js'));
const P = globalThis.RIVAL.Plan7, K = ['S', 'G', 'F'];
let n = 0, bad = 0; function ok(v, m) { n++; if (!v && bad++ < 20) console.log('FAIL', m); }
const all = []; (function go(e) { if (e.length === 6) { all.push(e); return; } K.forEach(k => go(e.concat(k))); })([]);
const forms = {}, slips = [0, 0, 0, 0], seen = new Set();
all.forEach(e => {
  const p = P.of(e), id = e.join(''), c = k => e.filter(x => x === k).length;
  ok(p && JSON.stringify(p) === JSON.stringify(P.of(e.slice())), id + ': a plan, and the same one twice');
  forms[p.form] = (forms[p.form] || 0) + 1; slips[p.slips]++; seen.add(p.form + ':' + p.stages.map(s => s.kind[0] + (s.place ? 'p' : '')).join(''));
  ok(p.stages.length === (p.pure ? 7 : 6) && p.stages.every((s, i) => s.n === i + 1), id + ': six stages, a seventh only for a pure run');
  ok(p.stages[5].kind === 'last' && p.stages[5].step === p.steps - (p.pure ? 1 : 0), id + ': the sixth stage is the form\'s, at its highest step');
  ok(p.slips <= P.TUNE.SLIPS && p.slips === p.stages.filter(s => s.kind === 'slip').length, id + ': never more slips than allowed');
  ok(p.stages.filter(s => s.kind !== 'slip').map(s => s.step).join() === Array.from({ length: p.steps }, (_, i) => i + 1).join(), id + ': the form\'s stages rise one step each');
  ok(p.stages.every(s => s.kind !== 'slip' || s.ending !== p.kind && s.place === s.room && !s.step), id + ': a slip is an ending of another kind, in its own room');
  ok(p.stages.every(s => s.kind !== 'form' || s.ending === p.kind || s.faded), id + ': a stage of the form is an ending of its kind, or one that faded');
  ok(p.stages.filter(s => s.faded).every(s => p.stages.filter(t => t.kind === 'slip').every(t => t.n > s.n)), id + ': only the oldest fade');
  ok((p.stages[5].place !== null) === (e[5] !== p.kind), id + ': a sixth ending of another kind is only a place');
  ok(c(p.kind) > 0 && (p.form === 'cruel' ? !c('G') && c('S') >= 2 && c('F') >= 2 : K.every(k => c(k) <= c(p.kind))), id + ': the form is what was done most');
  if (p.form !== 'cruel') ok(K.every(k => c(k) < c(p.kind) || e.lastIndexOf(k) <= e.lastIndexOf(p.kind)), id + ': tied, the later kind wins');
  ok(p.pure === (c(e[0]) === 6) && (!p.pure || p.slips === 0 && p.stages[6].kind === 'beyond'), id + ': pure');
});
ok(all.length === 729 && forms.hunt && forms.duel && forms.liar && forms.cruel, 'all four forms are reached');
ok(P.of(['S', 'S', 'S', 'S', 'G', 'S']).stages[4].kind === 'slip' && P.of(['S', 'S', 'S', 'S', 'G', 'S']).form === 'hunt', 'five kills and a mercy at the Feast: the hunt, and its fifth stage is the Feast');
ok(P.of(null) === null && P.of(['S']) === null && P.of(['S', 'S', 'S', 'S', 'S', 'B']) === null, 'anything else is no plan');
[[1, 30], [30, 30], [9, 30], [10, 30], [11, 28]].forEach(([hp, max]) => [1, 2, 5].forEach(d => {
  const a = P.again({ hp, max }, d);
  ok(a.hp >= hp && a.hp >= Math.ceil(max / P.TUNE.FLOOR) && a.hp <= max && a.lifted === (a.hp > hp) && a.pages === Math.min(d, P.TUNE.PAGES) && a.short === (d > 1), 'again ' + hp + '/' + max + ' x' + d);
}));
console.log(JSON.stringify({ forms, slips, shapes: seen.size }));
console.log(bad ? 'test_plan7: FAILED ' + bad : 'test_plan7: ALL PASS - ' + n + ' checks');
process.exit(bad ? 1 : 0);
