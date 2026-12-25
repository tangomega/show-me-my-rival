// Whole seventh fights on the real rule code: bots against the Rival's mind, stage after stage, with getting up.
//   node v2/tools/lab_seven.js [endings=SSSSGS,GGGGGG] [n=40] [bots=masher,planner] [rest=6] [echo=1] [floor=3] [hpr=18,20,22,24,26,30,30] [only=6 (one stage, fresh, no carry)]
'use strict';
const R = require('./load.js')(), Rule = R.Rule, P = R.Seven, args = {};
process.argv.slice(2).forEach(a => { const i = a.indexOf('='); args[a.slice(0, i)] = a.slice(i + 1); });
const N = +(args.n || 40), list = (args.endings || 'SSSSSS,SSSSGS,GFGGSG,SFSFFS,SGFSGF').split(',');
if (args.rest) P.TUNE.REST = +args.rest; if (args.echo) P.TUNE.ECHO = +args.echo; if (args.mend) P.TUNE.MEND = +args.mend; if (args.floor) P.TUNE.FLOOR = +args.floor; if (args.hpr) P.TUNE.HPR = args.hpr.split(',').map(Number);
const bots = {
  masher: (F, rng) => { const l = Rule.legal(F, 'p'); return l[rng.int(l.length)]; },
  planner: (F, rng) => R.Mind.choose(F, rng, { side: 'p', depth: 3 }).k,
  deep: (F, rng) => R.Mind.choose(F, rng, { side: 'p', depth: 4 }).k
};
let PLAN = null;      // the bot in the player's seat sees only what the form lets a player see
function play(st, bot, rng) { const F = Rule.newFight(st.opts); while (!F.over && F.turn < 300) { const c = P.choose(PLAN, F, rng, { depth: st.depth, skill: 1 - st.sloppy }); Rule.resolve(F, bot(P.view(PLAN, F), rng), c.slot); } return F; }
console.log('his health ' + P.TUNE.HPR.join(' ') + '  rest ' + P.TUNE.REST + '  mend ' + P.TUNE.MEND + '  echo ' + P.TUNE.ECHO + '  floor 1/' + P.TUNE.FLOOR + '  n ' + N);
for (const es of list) {
  const plan = PLAN = P.of(es.split('')); if (!plan) { console.log(es + ': not six endings'); continue; }
  console.log(es + '  ' + plan.form + '  ' + plan.stages.map(s => s.kind === 'slip' ? s.room : plan.form + s.step).join(' '));
  for (const name of (args.bots || 'masher,planner').split(',')) {
    const rng = R.RNG.create(R.RNG.hash(name + es) ^ 7), S = plan.stages.length;
    if (args.only) { let w = 0, t = 0; for (let g = 0; g < N; g++) { const F = play(P.stage(plan, +args.only, null, P.begin(plan, rng)), bots[name], rng); w += F.over && F.over.winner === 'p' ? 1 : 0; t += F.turn; } console.log('  ' + name.padEnd(8) + ' stage ' + args.only + ' alone: wins ' + (100 * w / N).toFixed(0) + '%  turns ' + (t / N).toFixed(1)); continue; }
    let turns = 0, falls = 0, clean = 0, most = 0; const per = Array(S).fill(0), hpIn = Array(S).fill(0);
    for (let g = 0; g < N; g++) {
      let carry = { hp: R.Cfg.hpP, max: R.Cfg.hpP }, f = 0; const state = P.begin(plan, rng);
      for (let s = 1; s <= S; s++) {
        let entry = carry, here = 0; hpIn[s - 1] += entry.hp;
        for (;;) { const F = play(P.stage(plan, s, entry, state), bots[name], rng); turns += F.turn; P.after(plan, state, F);
          if (F.over && F.over.winner === 'p') { carry = P.rest(F, entry); break; }
          here++; f++; per[s - 1]++; if (here > 60) break; entry = P.again(entry, here).carry; }
      }
      falls += f; if (!f) clean++; most = Math.max(most, f);
    }
    console.log('  ' + name.padEnd(8) + ' exchanges ' + (turns / N).toFixed(0) + '  falls ' + (falls / N).toFixed(1) + ' (most ' + most + ')  no fall ' + (100 * clean / N).toFixed(0) + '%  falls by stage ' + per.map(x => (x / N).toFixed(1)).join(' ') + '  health entering ' + hpIn.map(x => (x / N).toFixed(0)).join(' '));
  }
}
