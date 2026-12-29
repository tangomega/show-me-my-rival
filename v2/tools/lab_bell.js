// The Bell Tower's own bots, on the real rule code and against the game's own Rival. Usage:
//   node v2/tools/lab_bell.js [n=300] [hpR=24] [skill=0.4] [delay=2] [flat=0] [bots=masher,planner,...] [trace=1]
// It counts what lab.js does not: how often a blow hangs, lands again or is stopped, and how often the one who hung it
// threw the blow that beats its answer in the exchange it came down (a "fork").
'use strict';
const R = require('./load.js')();
const Rule = R.Rule, args = {};
process.argv.slice(2).forEach(a => { const i = a.indexOf('='); args[a.slice(0, i)] = a.slice(i + 1); });
const N = +(args.n || 300), skill = args.skill === undefined ? 0.4 : +args.skill, hpR = +(args.hpR || 24), depth = +(args.depth || 3);
const room = {}; for (const k of ['delay']) if (args[k]) room[k] = +args[k];
const sentence = args.sentence === 'none' ? null : 'bell';
const LT = R.LOSES_TO, pick = (l, rng) => l[rng.int(l.length)];
const most = (F, l, rng) => { let b = [], n = -1; for (const k of l) { const c = Rule.left(F, 'p', k); if (c > n) { n = c; b = [k]; } else if (c === n) b.push(k); } return pick(b, rng); };
const due = F => F.room.bell && F.room.bell.due === F.turn + 1 ? F.room.bell : null;
// a blow nothing in his hand beats, else what beats the kind he holds most of
const safe = (F, l, rng) => { const s = l.filter(k => Rule.left(F, 'r', LT[k]) === 0); if (s.length) return pick(s, rng); let b = l[0], n = -1; for (const k of l) { const c = Rule.left(F, 'r', R.BEATS[k]); if (c > n) { n = c; b = k; } } return b; };
const bots = {
  masher: (F, rng) => pick(Rule.legal(F, 'p'), rng),
  strike: (F, rng) => { const l = Rule.legal(F, 'p'); return l.includes('S') ? 'S' : pick(l, rng); },
  greedy: (F, rng) => R.Mind.choose(F, rng, { side: 'p', depth: 1 }).k,
  two: (F, rng) => R.Mind.choose(F, rng, { side: 'p', depth: 2 }).k,
  planner: (F, rng) => R.Mind.choose(F, rng, { side: 'p', depth: 3 }).k,
  // the same planner on a copy of the fight without the room's sentence: what knowing the room is worth
  deaf: (F, rng) => { const C = Rule.clone(F); C.sentence = null; return R.Mind.choose(C, rng, { side: 'p', depth: 3 }).k; },
  // one-line recipes
  answer: (F, rng) => { const l = Rule.legal(F, 'p'), b = due(F); if (b && b.side === 'r' && l.includes(LT[b.k])) return LT[b.k]; return pick(l, rng); },
  fork: (F, rng) => { const l = Rule.legal(F, 'p'), b = due(F); if (b && b.side === 'r' && l.includes(LT[b.k])) return LT[b.k]; if (b && b.side === 'p' && l.includes(LT[LT[b.k]])) return LT[LT[b.k]]; return pick(l, rng); },
  forkmost: (F, rng) => { const l = Rule.legal(F, 'p'), b = due(F); if (b && b.side === 'r' && l.includes(LT[b.k])) return LT[b.k]; if (b && b.side === 'p' && l.includes(LT[LT[b.k]])) return LT[LT[b.k]]; return most(F, l, rng); },
  forksafe: (F, rng) => { const l = Rule.legal(F, 'p'), b = due(F); if (b && b.side === 'r' && l.includes(LT[b.k])) return LT[b.k]; if (b && b.side === 'p' && l.includes(LT[LT[b.k]])) return LT[LT[b.k]]; return safe(F, l, rng); },
  safe: (F, rng) => safe(F, Rule.legal(F, 'p'), rng),
  // never answers: what ignoring the bell costs a planner-less player who otherwise throws the safe blow
  hold: (F, rng) => { const l = Rule.legal(F, 'p'), b = F.room.bell; if (b && b.side === 'r' && b.due > F.turn + 1) { const keep = l.filter(k => k !== LT[b.k] || Rule.left(F, 'p', k) > 1); if (keep.length) return safe(F, keep, rng); } if (b && b.due === F.turn + 1 && b.side === 'r' && l.includes(LT[b.k])) return LT[b.k]; if (b && b.due === F.turn + 1 && b.side === 'p' && l.includes(LT[LT[b.k]])) return LT[LT[b.k]]; return safe(F, l, rng); }
};
const which = (args.bots || 'masher,strike,greedy,two,planner,deaf,answer,fork,forkmost,forksafe,safe,hold').split(',');
console.log('bell  n=' + N + ' hpR=' + hpR + ' skill=' + skill + ' depth=' + depth + ' room=' + JSON.stringify(room) + (sentence ? '' : ' (no sentence)'));
for (const name of which) {
  const rng = R.RNG.create(R.RNG.hash(name) ^ 99);
  let win = 0, turns = 0, forced = 0, even = 0, hpLeft = 0, st = { hp: 0, hr: 0, rp: 0, rr: 0, sp: 0, sr: 0, fork: 0, sure: 0, kill: 0, first: 0, firstN: 0, big: 0 };
  for (let g = 0; g < N; g++) {
    const F = Rule.newFight({ sentence, cfg: { hpR }, room });
    let firstRang = 0;
    while (!F.over && F.turn < 300) {
      const c = R.Mind.choose(F, rng, { depth, skill });
      if (Rule.legal(F, 'p').length === 1) forced++;
      const b = sentence ? due(F) : null, pk = bots[name](F, rng);
      if (b && b.side === 'p') { if (Rule.left(F, 'r', LT[b.k]) === 0) st.sure++; if (pk === LT[LT[b.k]]) st.fork++; }
      const res = Rule.resolve(F, pk, c.slot);
      if (!res.won) even++;
      if (args.trace) console.log('  ' + F.turn + ': you ' + res.p.k + ' he ' + res.r.k + ' -> ' + (res.won || '-') + ' ' + res.dmg + '  ' + res.ev.filter(e => e.t === 'room').map(e => e.what + ' ' + e.side + ' ' + e.k + ' ' + e.dmg).join(', ') + '   [' + F.p.hp + ' v ' + F.r.hp + ']');
      if (sentence && !firstRang && F.room.rang.p) { firstRang = F.turn; }
      if (F.over && F.over.winner === 'p' && F.over.by === 'room') st.kill++;
    }
    if (args.trace) console.log('  == ' + (F.over ? F.over.winner : '?'));
    turns += F.turn; if (F.over && F.over.winner === 'p') { win++; hpLeft += F.p.hp; }
    if (sentence) { const r = F.room; st.hp += r.hung.p; st.hr += r.hung.r; st.rp += r.rang.p; st.rr += r.rang.r; st.sp += r.turned.p; st.sr += r.turned.r; if (firstRang) { st.big++; st.first += firstRang; } }
  }
  const f = x => (x / N).toFixed(1);
  console.log(name.padEnd(9) + ' wins ' + (100 * win / N).toFixed(0).padStart(3) + '%  turns ' + (turns / N).toFixed(1) + '  even ' + (100 * even / turns).toFixed(0) + '%  forced ' + (100 * forced / turns).toFixed(0) + '%  health left ' + (win ? (hpLeft / win).toFixed(0) : '-') +
    (sentence ? '  | yours: hung ' + f(st.hp) + ' rang ' + f(st.rp) + ' turned on you ' + f(st.sp) + ' forks ' + f(st.fork) + ' sure ' + f(st.sure) + '  his: hung ' + f(st.hr) + ' rang ' + f(st.rr) + ' you turned ' + f(st.sr) + '  bell tears loose ' + (100 * st.big / N).toFixed(0) + '% at ' + (st.big ? (st.first / st.big).toFixed(1) : '-') + '  bell kills ' + (100 * st.kill / N).toFixed(0) + '%' : ''));
}
