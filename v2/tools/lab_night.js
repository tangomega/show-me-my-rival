// Bots on the first piece of the fortress (v2/src/night/night.rule.js). node v2/tools/lab_night.js [fights]
//   random: any blow. strike: Strike whenever he can. greedy: looks one turn ahead at what each hand can do.
//   reader: greedy, but trusts the habit that is on now. A bot's win rate says how a rule leans, not how a person does.
'use strict';
require('../src/night/night.rule.js');
const N = globalThis.RIVAL.Night, n = +process.argv[2] || 3000, rnd = Math.random;
const pickW = (F, belief) => { let best = null, bv = -1e9; for (const a of N.kinds(F.p.hand)) { let v = 0, s = 0; for (const b of N.kinds(F.r.hand)) { const w = belief(b); s += w; v += w * N.value(F, a, b, false); } v = v / s + rnd() * 0.2; if (v > bv) { bv = v; best = a; } } return [best, bv]; };
const guess = (F, b) => { let v = 0; const ps = N.kinds(F.p.hand); for (const a of ps) v -= N.value(F, a, b, false) / ps.length; return Math.exp(1.1 * v); };
const bots = {
  random: F => { const k = N.kinds(F.p.hand); return [k[Math.floor(rnd() * k.length)], 0]; },
  strike: F => F.p.hand.S ? ['S', 0] : bots.random(F),
  guard: F => F.p.hand.G ? ['G', 0] : bots.random(F),
  greedy: F => pickW(F, b => guess(F, b)),
  learner: F => { const h = N.habitNow(F), kn = N.known(F).some(q => h && q.sit === h[0] && q.k === h[2]); return kn ? bots.reader(F) : bots.greedy(F); },      // knows only what your file on him would say
  wary: F => { const h = N.habitNow(F), s = h && F.shy === h[0] + h[2], t = h && N.ANS[N.ANS[h[1]]]; return pickW(F, b => !h ? guess(F, b) : s ? (b === t ? 0.5 : 0) + 0.5 * guess(F, b) / 3 : (b === h[1] ? F.hold : 0) + (1 - F.hold) * guess(F, b) / 3); },      // knows that he is warned
  reader: F => { const h = N.habitNow(F); return pickW(F, b => h ? (b === h[1] ? F.hold : 0) + (1 - F.hold) * guess(F, b) / 3 : guess(F, b)); }
};
function fight(bot, o) {
  const F = N.start(Object.assign({ habits: N.draw(rnd, o.two ? 2 : 3) }, o)); let steps = 0, bets = 0, hy = 0, hb = 0, dull = 0;
  while (!F.over && steps++ < 200) {
    const s = N.seal(F, rnd); let [a, v] = bots[bot](F), bet = false;
    if (bot !== 'random' && bot !== 'strike' && bot !== 'guard') {
      if (s.bet) { hb++; if (v < -0.9 && N.mayYield(F, 'p')) { N.yieldStep(F, 'p'); continue; } bet = true; }
      else if (N.mayBet(F, 'p') && v > 0.5) { bets++; if (N.heYields(F, rnd)) { hy++; N.yieldStep(F, 'r'); continue; } bet = true; }
    } else if (s.bet) { hb++; bet = true; }
    const r = N.resolve(F, a, bet); if (r.ev.includes('dull')) dull++;
  }
  return { win: F.over && F.over.winner === 'p', by: F.over && F.over.by, turns: F.turn, hp: F.p.hp, bets, hy, hb };
}
const only = process.argv[3];
const rooms = {
  'nave, first night': { room: 'nave', steps: { p: 4, r: 3 } },
  'gate 3:5, your habits, the bet': { room: 'nave', steps: { p: 3, r: 5 }, bet: true, hold: 0.75 },
  'kiln 20:20': { room: 'kiln', hp: 20, hpR: 20, hold: 0.75 },
  'hunt, three swords': { room: 'hunt', hp: 12, hpMax: 12, swords: 3 }
};
for (const r in rooms) { console.log(r); for (const b in bots) { let w = 0, t = 0, bt = 0, hy = 0, hb = 0, by = {}; for (let i = 0; i < n; i++) { const q = fight(b, rooms[r]); w += q.win ? 1 : 0; t += q.turns; bt += q.bets; hy += q.hy; hb += q.hb; by[q.by] = (by[q.by] || 0) + 1; }
  console.log('  ' + b.padEnd(8) + ' wins ' + (100 * w / n).toFixed(0).padStart(3) + '  exchanges ' + (t / n).toFixed(1).padStart(5) + (r[0] === 'g' ? '  bets ' + (bt / n).toFixed(2) + ' refused ' + (hy / n).toFixed(2) + ' his ' + (hb / n).toFixed(2) : '') + (r[0] === 'k' ? '  by glow ' + Math.round(100 * (by.glow || 0) / n) : '')); } }
