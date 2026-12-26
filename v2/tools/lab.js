// Bots against the Rival's mind, on the real rule code. Usage:
//   node v2/tools/lab.js [sentence=kiln] [n=400] [depth=3] [skill=1] [hpP=30] [hpR=30] [any cfg or room number: ramp=2 gap=3]
// Bots: masher (any legal blow), strike (Strike while he can), greedy (one turn ahead: best worst case now),
//       planner (the same mind as the Rival, from the player's seat, depth 3).
'use strict';
const R = require('./load.js')();
const Rule = R.Rule, args = {};
process.argv.slice(2).forEach(a => { const i = a.indexOf('='); args[a.slice(0, i)] = a.slice(i + 1); });
const N = +(args.n || 400), depth = +(args.depth || 3), skill = args.skill === undefined ? 1 : +args.skill, sentence = args.sentence || null;
const cfg = {}, room = {};
for (const k in args) { if (k in R.Cfg && k !== 'hand') cfg[k] = isNaN(+args[k]) ? args[k] : +args[k]; else if (!['n', 'depth', 'skill', 'sentence', 'bots'].includes(k)) room[k] = +args[k]; }
const bots = {
  masher: (F, rng) => { const l = Rule.legal(F, 'p'); return l[rng.int(l.length)]; },
  strike: (F, rng) => { const l = Rule.legal(F, 'p'); return l.includes('S') ? 'S' : l[rng.int(l.length)]; },
  greedy: (F, rng) => R.Mind.choose(F, rng, { side: 'p', depth: 1 }).k,
  planner: (F, rng) => R.Mind.choose(F, rng, { side: 'p', depth: 3 }).k
};
const which = (args.bots || 'masher,strike,greedy,planner').split(',');
console.log((sentence || 'shared rule') + '  n=' + N + ' depth=' + depth + ' skill=' + skill + ' cfg=' + JSON.stringify(cfg) + ' room=' + JSON.stringify(room));
for (const name of which) {
  const rng = R.RNG.create(R.RNG.hash(name) ^ 99);
  let win = 0, turns = 0, even = 0, forced = 0, hpLeft = 0, extra = {}, fin = { S: 0, G: 0, F: 0 };
  for (let g = 0; g < N; g++) {
    const F = Rule.newFight({ sentence, cfg, room });
    while (!F.over && F.turn < 300) {
      const c = R.Mind.choose(F, rng, { depth, skill });
      if (Rule.legal(F, 'p').length === 1) forced++;
      const res = Rule.resolve(F, bots[name](F, rng), c.slot);
      if (!res.won) even++;
    }
    turns += F.turn; if (F.over && F.over.winner === 'p') { win++; hpLeft += F.p.hp; fin[F.over.finisher]++; }
    for (const k in F.room) if (typeof F.room[k] === 'number') extra[k] = (extra[k] || 0) + F.room[k];
  }
  let ex = ''; for (const k of ['caught', 'struck', 'bought']) if (k in extra) ex += '  ' + k + ' ' + (extra[k] / N).toFixed(1);
  console.log(name.padEnd(8) + ' wins ' + (100 * win / N).toFixed(0).padStart(3) + '%  turns ' + (turns / N).toFixed(1) + '  even ties ' + (100 * even / turns).toFixed(0) + '%  forced ' + (100 * forced / turns).toFixed(0) + '%  health left on a win ' + (win ? (hpLeft / win).toFixed(0) : '-') + '  finisher S/G/F ' + fin.S + '/' + fin.G + '/' + fin.F + ex);
}
