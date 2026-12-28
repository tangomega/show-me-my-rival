// Dev-only: does his file say what he does? For many states of one Rival the numbers behind the lines (R.NightWatch.traits) are held against 3000 of his blows. node v2/tools/watch/traits.js
'use strict';
const fs = require('fs'), path = require('path'), src = path.resolve(__dirname, '../../src'); globalThis.window = globalThis;
require(path.join(src, 'read/read.rule.js')); require(path.join(src, 'watch/watch.rule.js')); for (const f of fs.readdirSync(path.join(src, 'night')).filter(f => f.endsWith('.rule.js')).sort()) require(path.join(src, 'night', f));
const R = globalThis.RIVAL, W = R.Watch, X = R.NightWatch, N = 3000; let bad = 0, n = 0;
for (let level = 1; level <= 6; level++) for (const eye of [0, 0.35, 1]) for (const wait of [0, 0.35, 1]) for (const com of [-1, 0, 1]) {
  const r = W.rnd(level * 97 + eye * 13 + wait * 7), m = W.night(level), q = { m, eye, wait, n: 9, night: 2, last: '', chain: false, quick: [1, 0.92, 0.84][com + 1], rate: 0.2, draw: r }, t = {}, c = { show: 0, change: 0, rush: 0, hit: 0, plain: 0 };
  X.traits({ watch: q, mind: { agg: 1, ada: 1, mem: 1, com, mor: 0, pain: 0 } }).forEach(l => { t[l.id] = l.x; });
  for (let i = 0; i < N; i++) { q.r = 99; const b = W.begin(q, 'SGF'[i % 3]); ['show', 'change', 'rush'].forEach(k => { if (b[k]) c[k]++; }); if (!b.show && !b.change && !b.rush && !b.hold) { c.plain++; c.hit += b.hit; } }
  for (const [k, id, tol] of [['show', 'deceit', 0.04], ['change', 'intent', 0.04], ['rush', 'impulse', 0.04]]) { n++; if (Math.abs(c[k] / N - t[id]) > tol) { bad++; console.log('night', level, 'eye', eye, 'wait', wait, id, 'says', t[id], 'does', (c[k] / N).toFixed(2)); } }
  if (c.plain) { n++; if (Math.abs(c.hit / c.plain - t.tempo) > 0.03) { bad++; console.log('night', level, 'tempo says', t.tempo, 'does', (c.hit / c.plain).toFixed(2)); } }
}
console.log(n + ' numbers held against his blows, ' + bad + ' wrong'); process.exit(bad ? 1 : 0);
