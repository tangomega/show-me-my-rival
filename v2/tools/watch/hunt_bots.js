// Dev-only: simulated players in the Hunt that is read from his body (src/thehunt/hunt_watch.rule.js). node v2/tools/watch/hunt_bots.js [fights a line, 1000]
// hands: he sees the lean after `see` seconds of it, needs `react` (spread `sd`) to press, and reads it wrong now and then, oftener the quicker it goes. Prints wins of 100, blows, beatings a try
'use strict';
globalThis.RIVAL = {}; const path = require('path'), S = path.resolve(__dirname, '../../src'); require(S + '/watch/watch.rule.js'); require(S + '/thehunt/hunt_watch.rule.js');
const W = RIVAL.Watch, X = RIVAL.HuntWatch, N = +process.argv[2] || 1000;
const BOTS = {
  'one button': b => ['G', 0.5 * b.s], 'random, at the foot': (b, d) => [W.KS[d() * 3 | 0], b.plant + 0.1],
  'slow hands': hands(0.62, 0.14, 0.14), 'ordinary hands': hands(0.48, 0.11, 0.09), 'good hands': hands(0.38, 0.08, 0.05), 'waits for the foot': (b, d) => { const q = hands(0.48, 0.11, 0.05)(b, d); return [q[0], Math.max(q[1], b.plant + 0.12 + 0.1 * d())]; }, 'waits for the sword': (b, d) => [W.ANSWER[b.real], b.sword + 0.45 + 0.15 * d()]
};
function gauss(d) { return Math.sqrt(-2 * Math.log(1 - d())) * Math.cos(6.283 * d()); }
function hands(react, sd, miss) { return (b, d, dark) => { const see = dark ? b.plant : b.start + 0.16 * b.s, flow = b.i > 0, t = see + Math.max(0.2, react + (flow ? 0.06 : 0) + sd * gauss(d)); return [d() < miss * (dark ? 1.4 : 1) * (flow ? 1.3 : 1) / (b.s * b.s) ? W.KS[d() * 3 | 0] : W.ANSWER[b.real], t]; }; }
for (const name in BOTS) {
  const out = X.STAGES.map((s, i) => { let won = 0, blows = 0, caught = 0; for (let n = 0; n < N; n++) { const d = W.rnd(n * 7919 + i * 31 + 5), F = X.start(i); while (!F.over && F.turn < 400) { if (!F.now) X.rush(F, d); const b = X.blow(F, d), q = BOTS[name](b, d, s.dark), r = q[1] >= b.hit ? X.answer(F, b, null, b.hit) : X.answer(F, b, q[0], q[1]); if (r.ev.includes('caught')) caught++; } if (F.over && F.over.winner === 'p') won++; blows += F.turn; } return (100 * won / N).toFixed(0).padStart(4) + ' (' + (blows / N).toFixed(0) + ', ' + (caught / N).toFixed(1) + ')'; });
  console.log(name.padEnd(22), out.join('  '));
}
