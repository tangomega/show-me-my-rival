// Whole fights 7 against the Cruel by a planner, once for each way of answering "He can carry that".
//   node v2/tools/lab_cruel.js [endings=SFSSFS] [n=30] [depth=3] [habits=1,2,3,4] [hp=14,14,16,16,18] [heavy=4,4,4,5,5] [bare=3]
// habit: 1 never hands a wound over, 2 hands over when it would leave 12 or less, 3 always, 4 only the wound that would end you
'use strict';
const R = require('./load.js')(), Rule = R.Rule, S = R.Seven, args = {};
process.argv.slice(2).forEach(a => { const i = a.indexOf('='); args[a.slice(0, i)] = a.slice(i + 1); });
const N = +(args.n || 30), depth = +(args.depth || 3), NAME = { 1: 'never', 2: 'when low', 3: 'always', 4: 'only to live' };
let seed = 11; const rng = { next() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, float() { return this.next(); }, int(n) { return Math.floor(this.next() * n); } };
const R0 = R.Rng ? new R.Rng(11) : rng;
if (args.hp || args.heavy || args.bare) { const st = S.form('cruel').steps, hp = (args.hp || '').split(',').map(Number), hv = (args.heavy || '').split(',').map(Number); st.forEach((x, i) => { if (args.hp) x.hpR = hp[Math.min(i, hp.length - 1)]; if (args.heavy) x.room.heavy = hv[Math.min(i, hv.length - 1)]; if (args.bare) x.room.bare = +args.bare; }); }
const plan = S.of((args.endings || 'SFSSFS').split(''));
console.log(plan.endings.join('') + '  ' + plan.stages.map(s => s.kind === 'slip' ? s.room : 'cruel' + s.step).join(' ') + '   n ' + N);
for (const h of (args.habits || '1,2,3,4').split(',').map(Number)) {
  R.Cruel.habit = h; let falls = 0, turns = 0, given = 0, back = 0, left = 0; const wins = plan.stages.map(() => [0, 0]);
  for (let g = 0; g < N; g++) {
    const state = S.begin(plan, R0); let carry = { hp: R.Cfg.hpP, max: R.Cfg.hpP };
    for (let s = 1; s <= plan.stages.length; s++) {
      for (let tries = 0; tries < 60; tries++) {
        const st = S.stage(plan, s, carry, state), F = Rule.newFight(st.opts);
        while (!F.over && F.turn < 300) { const c = S.choose(plan, F, R0, { depth: st.depth, skill: 1 - st.sloppy }), p = R.Mind.choose(F, R0, { side: 'p', depth: depth, skill: 1 }); Rule.resolve(F, p.k, c.slot); }
        turns += F.turn; S.after(plan, state, F); wins[s - 1][1]++;
        if (F.over && F.over.winner === 'p') { wins[s - 1][0]++; carry = S.rest(F); break; }
        falls++;
      }
    }
    given += state.given; back += state.back; left += state.turns.reduce((a, b) => a + b, 0);
  }
  console.log('  ' + NAME[h].padEnd(13) + ' falls ' + (falls / N).toFixed(1).padStart(4) + '  exchanges ' + String(Math.round(turns / N)).padStart(3) + '  handed over ' + (given / N).toFixed(1) + '  came back ' + (back / N).toFixed(1) + '  turns he has at the end ' + (left / N).toFixed(1) + '  stage won % ' + wins.map(w => Math.round(100 * w[0] / w[1])).join(' '));
}
