// What one pick at the fire is worth in the next fight, on the real rule code of every room. Usage:
//   node v2/tools/lab_fire.js rooms=bell,kiln [n=600] [depth=2: how far HE looks, for speed] [look=3] [bots=random,counter,planner] [last=2] [first=2] [hp=3] [let=1] [tie=1] [up=2] [down=1] [only=none,lean]
// Bots: random (any legal blow), counter (the kind that beats or ties best against what he has left), planner (three ahead).
'use strict';
const fs = require('fs'), path = require('path'), R = require('./load.js')();
const Rule = R.Rule, Book = R.Book, args = {};
process.argv.slice(2).forEach(a => { const i = a.indexOf('='); args[a.slice(0, i)] = a.slice(i + 1); });
const N = +(args.n || 600), num = (k, d) => args[k] === undefined ? d : +args[k];
const UP = num('up', 2), DN = num('down', 1), LAST = num('last', 2), FIRST = num('first', 2), HP = num('hp', 3);
function def(id) {
  if (id === 'plain') return { sentence: null, hpR: 30, sloppy: 0, cfg: {}, depth: 3 };
  const s = fs.readFileSync(path.join(__dirname, '../src/fights', id + '.js'), 'utf8'), g = (re, d) => { const m = re.exec(s); return m ? +m[1] : d; };
  const hpP = g(/cfg: \{[^}]*hpP: ([\d.]+)/, 30), hpR = g(/ hpR: ([\d.]+)/, 30);
  return { sentence: id, hpR, sloppy: g(/ sloppy: ([\d.]+)/, 0), cfg: { hpP }, depth: g(/ depth: (\d+)/, 3) };
}
const lean = (F, u, d) => { for (const s of F.p.slots) { if (s.k === u) s.bonus += UP; if (s.k === d) s.bonus -= DN; } };
const picks = { none: F => {}, last: F => { F.p.edge = { last: LAST }; }, first: F => { F.p.edge = { first: FIRST }; }, free: F => { F.p.edge = { let: num('let', 1) }; },
  tie: F => { F.p.edge = { tie: num('tie', 1) }; }, read: F => { F.readHim = true; },
  rest: F => { F.p.hp += HP; F.p.max += HP; }, torn: F => { F.p.tears.S = 1; }, page: F => { Book.open(F, ['S']); } };
for (const u of 'SGF') for (const d of 'SGF') if (u !== d) picks['lean' + u + d] = F => lean(F, u, d);
const LT = R.LOSES_TO;
const bots = {
  random: (F, rng) => { const l = Rule.legal(F, 'p').filter(k => Rule.left(F, 'p', k) > 0); return l[rng.int(l.length)]; },
  counter: (F, rng) => {
    let b = [], best = -1e9;
    for (const k of Rule.legal(F, 'p')) {
      const t = Rule.left(F, 'r', k) ? Rule.tieWinner(F, k) : null, mine = Rule.weight(F, 'p', Rule.slotOf(F, 'p', k)), lets = Rule.lets(F, 'p', k) ? Rule.letPrice(F, 'p') : 0;
      const v = Rule.left(F, 'r', R.BEATS[k]) * mine - Rule.left(F, 'r', LT[k]) * mine + (t === 'p' ? 1 : t === 'r' ? -1 : 0) * Rule.left(F, 'r', k) * mine - lets * 2;
      if (v > best + 1e-9) { best = v; b = [k]; } else if (Math.abs(v - best) <= 1e-9) b.push(k);
    }
    return b[rng.int(b.length)];
  },
  planner: (F, rng) => R.Mind.choose(F, rng, { side: 'p', depth: num('look', 3), open: 0 }).k
};
const list = args.only ? args.only.split(',') : Object.keys(picks);
for (const id of (args.rooms || 'plain').split(',')) for (const b of (args.bots || 'random,counter,planner').split(',')) {
  const D = def(id), out = [];
  for (const p of list) {
    const rng = R.RNG.create(R.RNG.hash(id + b) ^ 77); let win = 0, turns = 0;
    for (let g = 0; g < N; g++) {
      const F = Rule.newFight({ sentence: D.sentence, cfg: Object.assign({}, D.cfg, { hpR: D.hpR }) });
      if (p !== 'page') Book.open(F, []);
      picks[p](F);
      while (!F.over && F.turn < 200) { const c = R.Mind.choose(F, rng, { depth: num('depth', D.depth), skill: 1 - D.sloppy }); let pk = bots[b](F, rng); if (F.readHim && F.r.thrown === 0 && Rule.can(F, 'p', LT[c.k])) pk = LT[c.k]; Rule.resolve(F, pk, c.k && !Rule.left(F, 'r', c.k) ? c.k : c.slot); }
      turns += F.turn; if (F.over && F.over.winner === 'p') win++;
    }
    out.push(p + ' ' + (100 * win / N).toFixed(1) + (p === 'none' ? ' (' + (turns / N).toFixed(0) + ' turns)' : ''));
  }
  console.log(id.padEnd(6) + b.padEnd(9) + out.join('  '));
}
