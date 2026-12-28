// Dev-only: what the Rival throws and how a fight flows, room by room, against a player of ordinary hands who knows the goal. node v2/tools/watch/rhythm.js [fights a room, 40] [rooms nave,kiln,..] [level 2]
// Share of strikes, guards, feints / guard after guard of 100 guards / wins of 100 / blows a fight, seconds a fight / share of blows that come at once upon the one before / seconds between two blows: the shortest tenth, the middle, the longest tenth
'use strict';
const fs = require('fs'), path = require('path'), S = path.join(__dirname, '../../src'), g = f => require(path.join(S, f)); globalThis.window = globalThis;
g('read/read.rule.js'); g('watch/watch.rule.js'); g('night/night.rule.js'); g('night/profile.rule.js'); g('rooms/_mind.rule.js');
const n = +process.argv[2] || 40, ids = (process.argv[3] || 'nave,kiln,scales,quarry,oath,bell,moon,ice').split(','), level = +process.argv[4] || 2;
ids.forEach(r => fs.existsSync(path.join(S, 'rooms', r + '.rule.js')) && g('rooms/' + r + '.rule.js')); g('night/night_watch.rule.js');
const R = globalThis.RIVAL, W = R.Watch, N = R.Night, X = R.NightWatch, A = W.ANSWER, gauss = r => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r()), pc = (a, b) => Math.round(100 * a / (b || 1));
for (const room of ids) {
  const c = { S: 0, G: 0, F: 0 }, gap = []; let gg = 0, won = 0, blows = 0, sec = 0, chain = 0;
  for (let i = 0; i < n; i++) {
    const r = W.rnd(i * 77 + 9), d = R.NightRooms.defs[room], o = X.options(room, Object.assign({ room, hp: 20, hpMax: 20, hpR: 20, hpRMax: 20 }, (d || {}).fight)); o.watch = { level, fresh: false }; o.mind = null; R.Game = { rng: { next: r } }; const F = N.start(o); let e = 0, last = '';
    while (!F.over && e++ < 150) {
      if (F.oath && !F.oath.p) d.swear(F, 3); const ch = F.watch.chain; N.seal(F, { next: r }); const b = F.now.w, w = X.wants[room], a = A[b.real]; let t = (r() < 0.5 && !b.change ? b.start + 0.2 * b.s : b.plant - 0.1) + Math.max(0.18, 0.4 + 0.07 * gauss(r)), k = r() < 0.12 ? 'SGF'[r() * 3 | 0] : a;
      if (w && k === a && !w(F, k).length) t = Math.max(t, b.swing + 0.1); if (t > b.hit) k = null; c[b.real]++; if (b.real === 'G' && last === 'G') gg++; last = b.real; if (ch) chain++; gap.push(b.rest); blows++; sec += b.rest + (k ? t : b.hit) + 1.2; X.answer(F, k, k ? t : b.hit, { next: r });
    }
    if (F.over && F.over.winner === 'p') won++;
  }
  gap.sort((a, b) => a - b); const q = u => gap[Math.floor(u * (gap.length - 1))].toFixed(2);
  console.log(room.padEnd(8), 'S G F', ['S', 'G', 'F'].map(k => String(pc(c[k], blows)).padStart(3)).join(' '), ' GG', String(pc(gg, c.G)).padStart(3), ' won', String(pc(won, n)).padStart(3), ' blows', (blows / n).toFixed(1).padStart(5), ' sec', (sec / n).toFixed(0).padStart(3), ' chain', String(pc(chain, blows)).padStart(3), ' gap', q(0.1), q(0.5), q(0.9));
}
