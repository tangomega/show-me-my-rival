// Dev-only: simulated players in the Liar that is read from his body (src/liarwatch/liar_watch.rule.js). node v2/tools/liar/bots.js [tries a line, 2000] [new numbers, '{"4":{"pace":1.5}}']
// Prints wins of 100 tries of each room by itself (a fall repeats only its room), in brackets blows a try. Nobody here knows what the screen does not show; hands and misreadings as in tools/watch/hunt_bots.js.
'use strict';
globalThis.RIVAL = {}; const path = require('path'), S = path.resolve(__dirname, '../../src'); require(S + '/watch/watch.rule.js'); require(S + '/liarwatch/liar_watch.rule.js');
const W = RIVAL.Watch, X = RIVAL.LiarWatch, N = +process.argv[2] || 2000, set = JSON.parse(process.argv[3] || '{}'); for (const i in set) Object.assign(X.STAGES[i], set[i]);
const P = X.PARTS, gauss = d => Math.sqrt(-2 * Math.log(1 - d())) * Math.cos(6.283 * d()), other = (d, a) => { const l = P.filter(q => q !== a); return l[d() * l.length | 0]; };
// what a player may think the true part is. glimpse: how often he sees where it slides to; track: how often he keeps the count; eye: how often he follows one slide or one swap
function where(F, b, m, d, q) {
  const red = X.STAGES[F.i].red, last = F.seen.filter(z => z.true).pop();
  if (red === 'slides') { if (b.turns) return d() < 0.5 ? b.true : 'hip'; if (b.red === 'open') return b.true; let lost = false; for (let i = 1; i < b.path.length; i++) if (d() > q.eye) lost = true; return lost ? P[d() * 3 | 0] : b.true; }
  if (red === 'cards' || red === 'pulled') return b.true; if (red === 'jumps') return b.jump && d() > q.track ? b.jump.from : b.true;
  if (red === 'hidden') { if (!last) return P[d() * 3 | 0]; if (b.moved) return d() < q.glimpse ? b.true : other(d, last.true); return last.true; }
  if (!last) return P[d() * 3 | 0]; return d() < q.track ? b.true : P[d() * 3 | 0];
}
// q: { react, sd, miss, glimpse, track, still: how often he sees the gun }
const player = q => (F, b, d) => {
  if (b.gun) return d() < q.still ? [null, 9] : [W.KS[d() * 3 | 0], b.at[b.order[1]] + 0.6]; const p = where(F, b, 0, d, q), miss = q.miss / (b.s * b.s); let say = d() < miss ? W.KS[d() * 3 | 0] : b.say[p];
  let see = b.at[p] + 0.6 * X.T.form * b.s; if (b.jump && p === b.true) see = Math.max(see, b.jump.t + 0.1); if (b.cards) { see = Math.max(see, b.cards.end - 0.2); if (b.cards.swaps.some(() => d() > q.eye)) say = W.KS[d() * 3 | 0]; } return [W.ANSWER[say], see + Math.max(0.3, q.react + q.sd * gauss(d) + (b.red === 'pulled' ? 0.08 : 0))];
};
const always = p => (F, b, d) => [W.ANSWER[b.say[p]], b.at[p] + 0.18 * b.s + Math.max(0.3, 0.54 + 0.11 * gauss(d))];
const BOTS = { 'one button': () => ['G', 1], 'random': (F, b, d) => [W.KS[d() * 3 | 0], 1.2], 'always the hips': always('hip'), 'always the foot': always('foot'), 'always the sword': always('sword'),
  'slow hands': player({ react: 0.64, sd: 0.14, miss: 0.14, glimpse: 0.4, track: 0.7, eye: 0.88, still: 0.6 }), 'ordinary hands': player({ react: 0.55, sd: 0.11, miss: 0.1, glimpse: 0.6, track: 0.82, eye: 0.93, still: 0.8 }), 'good hands': player({ react: 0.47, sd: 0.09, miss: 0.06, glimpse: 0.8, track: 0.93, eye: 0.97, still: 0.93 }) };
const YOURS = { 'slow hands': [0.64, 0.14, 0.14], 'ordinary hands': [0.55, 0.11, 0.1], 'good hands': [0.47, 0.09, 0.06] };
// Room VII, one try. how: 'same' shows one lie for ever and throws what beats the answer to it, without looking; 'random'; 'hips' lies at random and believes his hips; else he lies with what is not known yet and reads what is red, hands [react, sd, miss]
function liar(F, d, how) {
  const any = () => W.KS[d() * 3 | 0], free = no => { const l = W.KS.filter(k => k !== no && !(F.lies || {})[k]), m = W.KS.filter(k => k !== no); return l.length ? l[d() * l.length | 0] : m[d() * m.length | 0]; };
  let k = how === 'same' ? 'S' : typeof how === 'string' ? any() : free(null); if (X.two(F)) { const a = how === 'same' ? 'G' : any(); if (typeof how === 'string') { if (a === k) k = W.ANSWER[k]; } }
  const q = X.show(F, k, d), h = typeof how === 'string' ? YOURS['ordinary hands'] : how; F.now = null; if (how === 'random') return X.throw(F, q, any(), 1);
  const see = typeof how === 'string' ? q.hips : q.at, t = see + 0.1 * q.s + Math.max(0.3, h[0] + h[1] * gauss(d)); let he = how === 'same' ? W.ANSWER[k] : how === 'hips' ? q.say.hip : q.he; if (d() < h[2] / q.s / q.s * (q.faith || typeof how === 'string' ? 1 : 1.5)) he = any();
  const z = W.ANSWER[he]; return X.throw(F, q, t >= q.fall || z === q.show ? null : z, t);
}
const HOW = { 'one button': 'same', 'random': 'random', 'always the hips': 'hips', 'always the foot': 'hips', 'always the sword': 'hips' };
for (const name in BOTS) {
  const out = X.STAGES.map((s, i) => { let won = 0, blows = 0; for (let n = 0; n < N; n++) { const d = W.rnd(n * 7919 + i * 31 + 5), F = X.start(i); while (!F.over && F.turn < 300) { const b = X.begin(F, d);
    if (b.yours) { liar(F, d, HOW[name] || YOURS[name]); continue; }
    const q = BOTS[name](F, b, d); X.answer(F, b, q[1] >= b.hit ? null : q[0], q[1]); } won += F.over && F.over.winner === 'p' ? 1 : 0; blows += F.turn; } return ' ' + (100 * won / N).toFixed(0) + ' (' + (blows / N).toFixed(0) + ')'; });
  console.log(name.padEnd(18), out.map(q => q.padEnd(10)).join(''));
}
