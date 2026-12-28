// Dev-only: simulated players in the Hunt that is read from his body (src/thehunt/hunt_watch.rule.js). node v2/tools/watch/hunt_bots.js [fights a line, 1000] [new numbers for X.STAGES, '{"4":{"road":20}}']
// Nobody here knows what the screen does not show, and nobody is quicker than people are: his lean can be seen after 0.16 of a pace unit, a second later (0.08) when it grows out of the blow before; from there a choice of three takes 0.45 to 0.6 seconds, never under 0.3.
//   In the dark there is only his foot. Everybody reads wrong now and then, oftener the quicker he goes and in the middle of a rush; who waits longer reads better, but not perfectly.
// Prints wins of 100 tries of each stage by itself (as in the game: a fall repeats only its stage), in brackets blows a try and beatings a try. Last line: his pace at the first and at the last blow
'use strict';
globalThis.RIVAL = {}; const path = require('path'), S = path.resolve(__dirname, '../../src'); require(S + '/watch/watch.rule.js'); require(S + '/thehunt/hunt_watch.rule.js');
const W = RIVAL.Watch, X = RIVAL.HuntWatch, N = +process.argv[2] || 1000, set = JSON.parse(process.argv[3] || '{}'); for (const i in set) Object.assign(X.STAGES[i], set[i]);
function gauss(d) { return Math.sqrt(-2 * Math.log(1 - d())) * Math.cos(6.283 * d()); }
const flow = b => b.i > 0 || b.rest === 0, lean = (b, dark) => dark ? b.plant : b.start + (flow(b) ? 0.24 : 0.16) * b.s;                      // when there is something to see
function reads(b, d, miss, dark) { return d() < miss * (dark ? 1.3 : 1) * (flow(b) ? 1.2 : 1) / (b.s * b.s) ? W.KS[d() * 3 | 0] : W.ANSWER[b.real]; }      // the chance of a wrong look goes with the square of the hurry
const late = (react, sd, d) => Math.max(0.3, react + sd * gauss(d));
const hands = (react, sd, miss) => (b, d, dark) => [reads(b, d, miss, dark), lean(b, dark) + late(react, sd, d)];
const BOTS = {
  'one button': b => ['G', 0.5 * b.s], 'random, at the foot': (b, d) => [W.KS[d() * 3 | 0], b.plant + 0.1],
  'slow hands': hands(0.62, 0.13, 0.12), 'ordinary hands': hands(0.54, 0.11, 0.08), 'good hands': hands(0.46, 0.09, 0.05),
  'waits for the foot': (b, d, dark) => { const q = hands(0.54, 0.11, 0.06)(b, d, dark); return [q[0], Math.max(q[1], b.plant + late(0.34, 0.08, d))]; },      // he has made up his mind, and lets go when the foot is down
  'waits for the sword': (b, d, dark) => [reads(b, d, 0.04, dark), (dark ? b.plant + 0.15 * b.s : b.sword + 0.15 * b.s) + late(0.54, 0.1, d)]          // it has to be half up before it says anything. In the dark there is no sword to see: he waits as long for it as in the light
};
for (const name in BOTS) {
  const out = X.STAGES.map((s, i) => { let won = 0, blows = 0, caught = 0; for (let n = 0; n < N; n++) { const d = W.rnd(n * 7919 + i * 31 + 5), F = X.start(i); while (!F.over && F.turn < 400) { if (!F.now) X.rush(F, d); const b = X.blow(F, d), q = BOTS[name](b, d, s.dark), r = q[1] >= b.hit ? X.answer(F, b, null, b.hit) : X.answer(F, b, q[0], q[1]); if (r.ev.includes('caught')) caught++; } if (F.over && F.over.winner === 'p') won++; blows += F.turn; } return (100 * won / N).toFixed(0).padStart(4) + ' (' + (blows / N).toFixed(0) + ', ' + (caught / N).toFixed(1) + ')'; });
  console.log(name.padEnd(22), out.map(q => q.padEnd(14)).join(''));
}
console.log('pace'.padEnd(22), X.STAGES.map(s => ' ' + (s.turn ? s.pace.toFixed(2) + '-' + s.floor.toFixed(2) : s.pace.toFixed(2) + '-' + (s.pace - s.per * (s.swords - 1)).toFixed(2))).map(q => q.padEnd(14)).join(''));
