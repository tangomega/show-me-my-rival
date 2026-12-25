// Bots on the real rule code with the book in, fight by fight on the ladder of the rule sheet. Usage:
//   node v2/tools/lab_book.js [n=200] [fights=1,3,6,7] [bots=masher,planner] [depth=3] [held=S,G] [marks=2,0,0] [book=0]
// Prints wins with the book, pages written and turned in a fight, and how often his heavier blow landed.
'use strict';
const R = require('./load.js')();
const Rule = R.Rule, Book = R.Book, args = {};
process.argv.slice(2).forEach(a => { const i = a.indexOf('='); args[a.slice(0, i)] = a.slice(i + 1); });
const N = +(args.n || 200), depth = +(args.depth || 3), fights = (args.fights || '1,3,6,7').split(',').map(Number), on = args.book !== '0';
const held = args.held ? args.held.split(',') : [], mk = (args.marks || '0,0,0').split(',').map(Number);
const bots = {
  masher: (F, rng) => { const l = Rule.legal(F, 'p'); return l[rng.int(l.length)]; },
  planner: (F, rng) => R.Mind.choose(F, rng, { side: 'p', depth: depth }).k
};
console.log('book ' + (on ? 'in' : 'out') + ', n=' + N + ', depth=' + depth + (held.length ? ', he holds ' + held : '') + (args.marks ? ', marks ' + mk : ''));
for (const f of fights) for (const name of (args.bots || 'masher,planner').split(',')) {
  const rng = R.RNG.create(R.RNG.hash(name) ^ (f * 7919)), L = R.Ladder[f];
  let win = 0, turns = 0, wrote = 0, turned = 0, heavy = 0, some = 0;
  for (let g = 0; g < N; g++) {
    const F = Rule.newFight({ cfg: { hpR: L.hpR }, p: { marks: { S: mk[0], G: mk[1], F: mk[2] } } });
    if (on) Book.open(F, held);
    let w = 0;
    while (!F.over && F.turn < 300) {
      const c = R.Mind.choose(F, rng, { depth, skill: 1 - L.sloppy });
      const pk = R.BEATS[c.k], hot = on && F.book.pages[pk] && F.book.pages[pk].st === 'open';
      const res = Rule.resolve(F, bots[name](F, rng), c.slot);
      if (hot && res.won === 'r') heavy++;
      for (const e of res.ev) if (e.t === 'book') { if (e.what === 'write') w++; if (e.what === 'turn') turned++; }
    }
    wrote += w; if (w) some++; turns += F.turn; if (F.over && F.over.winner === 'p') win++;
  }
  console.log('fight ' + f + ' (his health ' + L.hpR + ', sloppy ' + L.sloppy + ') ' + name.padEnd(8) + ' wins ' + (100 * win / N).toFixed(0).padStart(3) + '%  turns ' + (turns / N).toFixed(1) +
    '  pages written ' + (wrote / N).toFixed(2) + ' (in ' + (100 * some / N).toFixed(0) + '% of fights)  turned ' + (turned / N).toFixed(2) + '  his heavier blow landed ' + (heavy / N).toFixed(2));
}
