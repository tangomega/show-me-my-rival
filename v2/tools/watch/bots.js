// Dev-only: simulated players for "Watch him". node v2/tools/watch/bots.js [fights a line]
// A bot sees his hips or sword once they are far enough in one blow, takes its time to answer, and sometimes sees wrong. It knows nothing the screen does not show.
'use strict';
require('../../src/watch/watch.rule.js');
const W = globalThis.RIVAL.Watch, N = +process.argv[2] || 2000, A = W.ANSWER;
const top = w => 'SGF'.split('').reduce((a, k) => w[k] > w[a] ? k : a, 'S');
function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r()); }
// first moment after t0 when channel c shows something clearly
function seen(b, c, t0, need) { for (let t = t0; t < b.hit; t += 1 / 60) { const w = W.at(b, t)[c], k = top(w); if (w[k] * (c === 'hip' ? b.amp : 1) > need) return [t, k]; } return [b.hit, null]; }
const B = {
  'random, any time': (b, me, r) => ['SGF'[r() * 3 | 0], r() * b.hit],
  'one button at once': b => ['S', 0.1],
  'believes his sword': (b, me, r) => { const [t, k] = seen(b, 'sword', 0, 0.45); return [k, t]; },
  'waits for the last of his sword': (b, me, r) => { const k = b.real; return [k, b.show ? b.turn + 0.13 * b.s : b.swing - 0.05]; },
  'goes with his first hip move': (b, me, r) => { const [t, k] = seen(b, 'hip', 0, 0.45); return [k, t]; },
  'hips, a moment after they move': (b, me, r) => { const t = Math.min(b.plant, 0.3 * b.s); return [top(W.at(b, t).hip), t]; },
  'hips, once his foot has landed': (b, me, r) => [top(W.at(b, b.plant).hip), b.plant - 0.12]
};
function line(name, me, night) {
  const cnt = { hips: 0, foot: 0, blow: 0, first: 0 }; let win = 0, ex = 0, left = 0, eye = 0;
  for (let i = 0; i < N; i++) { const r = W.rnd(i * 77 + 9), F = W.start(night, r); while (!F.over && F.n < 200) { const b = W.begin(F); let [k, t] = B[name](b, me, r); if (r() < me.err) k = 'SGF'[r() * 3 | 0]; t += /random|one/.test(name) ? 0 : Math.max(0.18, me.lag + me.sd * gauss(r)); const a = /random|one/.test(name) ? k : A[k], res = t > b.hit ? W.answer(F, null, b.hit) : W.answer(F, a, t); cnt[res.when]++; } if (F.over === 'p') { win++; left += F.p; } ex += F.n; eye += F.eye; }
  const s = Object.values(cnt).reduce((a, b) => a + b); return [Math.round(100 * win / N), (ex / N).toFixed(0), Object.values(cnt).slice(0, 3).map(v => Math.round(100 * v / s)).join('/')].join(' ');
}
for (const [label, me] of [['quick hands', { lag: 0.32, sd: 0.05, err: 0.05 }], ['ordinary hands', { lag: 0.45, sd: 0.08, err: 0.1 }]]) { console.log('-- ' + label + ': wins of 100, exchanges, answers at hips/foot/blow, by night'); for (const k in B) console.log(k.padEnd(34) + [1, 2, 3, 4, 5, 6].map(n => line(k, me, n).padEnd(17)).join('')); }
