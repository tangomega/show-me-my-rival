// Fight 7 as a whole (v2/src/fights/_seven.rule.js): all 729 orders of six endings, and what a stage hands to the rule.
//   node v2/tools/test_seven.js
'use strict';
const R = require('./load.js')(), P = R.Seven, K = ['S', 'G', 'F'];
let n = 0, bad = 0; function ok(v, m) { n++; if (!v && bad++ < 20) console.log('FAIL', m); }
const all = []; (function go(e) { if (e.length === 6) { all.push(e); return; } K.forEach(k => go(e.concat(k))); })([]);
const forms = {}, slips = [0, 0, 0, 0], seen = new Set();
all.forEach(e => {
  const p = P.of(e), id = e.join(''), c = k => e.filter(x => x === k).length, few = P.form(p.form).count, end = p.stages[p.stages.length - 1];
  ok(p && JSON.stringify(p) === JSON.stringify(P.of(e.slice())), id + ': a plan, and the same one twice');
  forms[p.form] = (forms[p.form] || 0) + 1; slips[p.slips]++; seen.add(p.form + ':' + p.stages.map(s => s.kind[0] + (s.place ? 'p' : '')).join(''));
  ok((few ? p.stages.length >= few && p.stages.length <= 6 && (!p.pure || p.stages.length === few) : p.stages.length === (p.pure ? 7 : 6)) && p.stages.every((s, i) => s.n === i + 1), id + ': six stages, a seventh only for a pure run; a form with a count has its count and its rooms');
  ok(few ? end.kind === 'last' && end.step === few : p.stages[5].kind === 'last' && p.stages[5].step === p.steps - (p.pure ? 1 : 0), id + ': the last stage is the form\'s, at its highest step');
  ok(p.slips <= P.TUNE.SLIPS && p.slips === p.stages.filter(s => s.kind === 'slip').length, id + ': never more slips than allowed');
  { const st = p.stages.filter(s => s.kind !== 'slip').map(s => s.step); ok(few ? st[0] === 1 && st[st.length - 1] === few && st.every((v, i) => !i || v > st[i - 1]) : st.join() === Array.from({ length: p.steps }, (_, i) => i + 1).join(), id + ': the form\'s stages rise, from its first to its last'); }
  ok(p.stages.every(s => s.kind !== 'slip' || s.ending !== p.kind && s.place === s.room && !s.step), id + ': a slip is an ending of another kind, in its own room');
  ok(p.stages.every(s => s.kind !== 'form' || s.ending === p.kind || s.faded), id + ': a stage of the form is an ending of its kind, or one that faded');
  ok(p.stages.filter(s => s.faded).every(s => p.stages.filter(t => t.kind === 'slip').every(t => t.n > s.n)), id + ': only the oldest fade');
  ok((p.stages.find(s => s.kind === 'last').place !== null) === (e[5] !== p.kind), id + ': a sixth ending of another kind is only a place');
  ok(c(p.kind) > 0 && (p.form === 'cruel' ? !c('G') && c('S') >= 2 && c('F') >= 2 : K.every(k => c(k) <= c(p.kind))), id + ': the form is what was done most');
  if (p.form !== 'cruel') ok(K.every(k => c(k) < c(p.kind) || e.lastIndexOf(k) <= e.lastIndexOf(p.kind)), id + ': tied, the later kind wins');
  ok(p.pure === (c(e[0]) === 6) && (!p.pure || p.slips === 0 && (few || p.stages[6].kind === 'beyond')), id + ': pure');
  ok(K.every(k => p.echo[k] === c(k)), id + ': the echo counts the endings');
  // every stage can be started and played one exchange on the real rule
  p.stages.forEach(s => {
    const st = P.stage(p, s.n, { hp: 17, max: 30, marks: { S: 1, G: 0, F: 0 }, tears: { S: 0, G: 1, F: 0 } }), F = R.Rule.newFight(st.opts);
    ok(F.p.hp === 17 && F.p.max === 30 && F.p.marks.S === 1 && F.p.tears.G === 1 && F.r.hp > 0, id + ' stage ' + s.n + ': carries the player over');
    const last = s.kind === 'last' || s.kind === 'beyond';
    const duel = F.sentence === 'duel', echoOf = x => (x.hb === undefined ? x.bonus : x.hb);      // the duel opens with a blow held, so his hand is 5 or 7 there, and keeps the echo in hb
    ok(F.r.slots.every(x => x.from || echoOf(x) === (last && !P.form(p.form).echo ? Math.ceil(P.TUNE.ECHO * c(x.k)) : 0) || duel && x.bonus >= 0) && (duel || F.r.slots.map(x => x.k).join('') === 'SSGGFF'), id + ' stage ' + s.n + ': his hand is two of each, and only the last stages carry the endings');
    if (last) ok(st.echo.length && (p.form !== 'hunt' || st.opts.room.beat === P.form('hunt').steps[s.step - 1].room.beat + Math.ceil(P.TUNE.ECHO * c('S')) && F.room.beat === st.opts.room.beat), id + ' stage ' + s.n + ': the endings weigh, and are said');
    if (s.n === 1 || last) { const res = R.Rule.resolve(F, R.Rule.legal(F, 'p')[0], R.Rule.legal(F, 'r')[0]); ok(res && F.turn === 1, id + ' stage ' + s.n + ': plays'); }
  });
});
ok(all.length === 729 && forms.hunt && forms.duel && forms.liar && forms.cruel, 'all four forms are reached');
const ex = P.of(['S', 'S', 'S', 'S', 'G', 'S']);
ok(ex.stages[4].kind === 'slip' && ex.form === 'hunt' && ex.stages[5].step === 5, 'five kills and a mercy at the Feast: the hunt, its fifth stage is the Feast, its sixth the hunt\'s fifth step');
ok(P.of(null) === null && P.of(['S']) === null && P.of(['S', 'S', 'S', 'S', 'S', 'B']) === null, 'anything else is no plan');
const whole = P.form('hunt'); P.form('hunt', { steps: [whole.steps[0]] });      // the hunt has a ladder now (seven_hunt.rule.js): cut it to one step for this check
ok(P.stage(ex, 1).opts.sentence === whole.steps[0].sentence && !P.stage(ex, 1).missing && P.stage(ex, 2).missing && P.stage(ex, 2).opts.sentence === whole.steps[0].sentence, 'a step that is not built falls back to the highest one that is');
P.form('hunt', whole);
ok(P.stage(ex, 5).missing && P.stage(ex, 5).opts.sentence === null && P.stage(P.of(['S', 'S', 'G', 'S', 'S', 'S']), 3).opts.sentence === 'kiln', 'a slip uses the room\'s own sentence, or the shared rule alone until it is built');
[[1, 30], [30, 30], [9, 30], [10, 30], [11, 28]].forEach(([hp, max]) => [1, 2, 5].forEach(d => {
  const a = P.again({ hp, max, marks: {}, tears: { S: 1 } }, d);
  ok(a.carry.hp >= hp && a.carry.hp >= Math.ceil(max / P.TUNE.FLOOR) && a.carry.hp <= max && a.lifted === (a.carry.hp > hp) && a.pages === Math.min(d, P.TUNE.PAGES) && a.short === (d > 1) && a.carry.tears.S === 1, 'again ' + hp + '/' + max + ' x' + d);
}));
const Fr = R.Rule.newFight(P.stage(ex, 1, { hp: 28, max: 30 }).opts); Fr.p.hp = 27; ok(P.rest(Fr).hp === 30, 'the rest never goes above full'); Fr.p.hp = 5; ok(P.rest(Fr).hp === Math.min(30, 5 + P.TUNE.REST), 'the rest gives health back');
{ // falls are paid in later stages, never in the one you fell in (rule sheet v7)
  const pl = P.of(['G', 'G', 'G', 'F', 'G', 'G']), e0 = { hp: 30, max: 30 }, h = c => R.Rule.newFight(P.stage(pl, 2, c).opts).r.hp, base = h(e0);
  const a1 = P.again(e0, 1).carry, a2 = P.again(a1, 2).carry, F2 = R.Rule.newFight(P.stage(pl, 1, a2).opts);
  ok(R.Rule.newFight(P.stage(pl, 1, a2).opts).r.hp === R.Rule.newFight(P.stage(pl, 1, e0).opts).r.hp, 'a fall never makes the same stage harder');
  const c2 = P.rest(F2, a2); ok(c2.deaths === 2 && !c2.fell && h(c2) === base + 2 * P.TUNE.DEATH, 'two falls: 2 more health for him in every later stage');
  ok(h({ hp: 30, max: 30, deaths: 99 }) === base + P.TUNE.DEATHS * P.TUNE.DEATH && h({ hp: 30, max: 30, deaths: 99, before: 99 }) === base + (P.TUNE.DEATHS + P.TUNE.BEFORE) * P.TUNE.DEATH && P.rest(F2, { before: 2 }).before === 2, 'never more than the cap, and the run\'s own deaths count beside it');
  F2.p.tears = { S: 2, G: 1, F: 0 }; const t = P.rest(F2, a2).tears; ok(t.S + t.G + t.F === 3 - P.TUNE.MEND, 'a won stage mends one tear');
}
console.log(JSON.stringify({ forms, slips, shapes: seen.size }));
console.log(bad ? 'test_seven: FAILED ' + bad : 'test_seven: all ' + n + ' checks passed');
process.exit(bad ? 1 : 0);
