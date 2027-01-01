// Tests of the Building and of whole visits: the map holds together, and simulated walkers meet him about as often as intended.
// Run: node building/tools/test_walk.js
const B = require('./load.js');
const assert = require('assert');
let n = 0; const ok = (c, msg) => { n++; assert.ok(c, msg); };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const world = new B.World(B.Map), P = world.P;

// 1. The map: 22 places inside, the roof and the outside; one entrance; everything joined.
const inside = Object.keys(P).filter(k => k !== B.OUT && k !== B.ROOF);
ok(inside.length === 22, '22 places inside');
ok(world.doors[B.OUT].length === 1 && world.doors[B.OUT][0].to === '0,0', 'one entrance, into Existence');
const seen = new Set([B.OUT]), q = [B.OUT];
while (q.length) world.doors[q.pop()].forEach(d => { if (!seen.has(d.to)) { seen.add(d.to); q.push(d.to); } });
ok(seen.size === Object.keys(P).length, 'every place can be reached');
// 2. The roof: one unlit way up from Love, and it leads nowhere.
ok(world.doors[B.ROOF].length === 1 && world.doors[B.ROOF][0].to === '11,4' && world.doors[B.ROOF][0].dark, 'the roof has one way, back down to Love');
ok(world.doors['11,4'].filter(d => d.to === B.ROOF)[0].dark, 'the way up to the roof is unlit');
// 3. Hidden ways show only from their far side until you have used them.
{ const j = new B.Journey(world, new B.Record(), B.rng(1));
  j.arrive('0,0', B.OUT); ok(!j.doors().some(d => d.to === '2,-1'), 'Existence shows no way to Nothing');
  j.arrive('2,-1', '1,0'); const up = j.doors().filter(d => d.to === '0,0')[0]; ok(up, 'Nothing shows the way up into Existence');
  j.go(up, 'free'); j.arrive('0,0', '2,-1'); ok(j.doors().some(d => d.to === '2,-1'), 'once used, it stays open');
  ok(world.doors['6,0'].some(d => d.to === '11,2' && d.hid) && world.doors['2,0'].some(d => d.to === '11,4' && d.hid), 'three hidden ways in all'); }
// 4. Doors in one place never sit on top of each other.
for (const k in world.doors) { const xs = world.doors[k].map(d => d.x).sort((a, b) => a - b); for (let i = 1; i < xs.length; i++) ok(xs[i] - xs[i - 1] >= 200, 'doors apart in ' + P[k].n); }

// 5. Walkers. Each prefers directions in its own way; meetings are fought by a player with one favourite blow.
const WALKERS = {
  'goes forward': { F: 6, U: 1, D: 1, B: 0.3 }, 'climbs': { F: 2, U: 6, D: 0.5, B: 0.5 }, 'falls': { F: 2, U: 0.5, D: 6, B: 0.5 },
  'no preference': { F: 1, U: 1, D: 1, B: 1 }, 'turns back': { F: 2, U: 1, D: 1, B: 4 }
};
function visit(pref, seed, doorsToTake) {
  const r = B.rng(seed), rec = new B.Record(), j = new B.Journey(world, rec, r);
  let from = B.OUT, first = 0, taken = 0, kinds = { free: 0, with: 0, crossed: 0, carried: 0 };
  j.arrive(B.OUT); let res = j.take(world.doors[B.OUT][0]); j.arrive('0,0', B.OUT);
  while (taken < doorsToTake) {
    const ds = j.doors().filter(d => d.to !== B.OUT); let tot = 0; ds.forEach(d => tot += pref[d.dir] || 0.01);
    let x = r() * tot, d = ds[0]; for (const c of ds) { x -= pref[c.dir] || 0.01; if (x <= 0) { d = c; break; } }
    const here = j.at; res = j.take(d); taken++;
    if (res.kind === 'meet') {
      if (!first) first = taken;
      const m = res.meeting;
      while (!m.over) { if (m.mode === 'HIS') { const b = m.hisBlow(), tau = pick(r, B.MOMENTS); m.his(tau, r() < 0.85 ? B.BEAT[b] : b, b); } else m.yours(r() < 0.6 ? 'S' : pick(r, ['G', 'F'])); }
      if (j.settle(res) === 'down') { j.leaveDown(d, false); kinds.crossed++; j.arrive(d.to, here); }
      else { kinds.carried++; j.arrive(res.his.to, here); }
    } else { kinds[res.kind]++; j.arrive(d.to, here); }
    ok(P[j.at], 'the walker is somewhere');
  }
  return { first, meets: j.meets, kinds };
}
console.log('walkers, 200 visits of 120 doors each: door of the first meeting, meetings per visit');
for (const name in WALKERS) {
  let f = 0, fn = 0, m = 0;
  for (let i = 0; i < 200; i++) { const v = visit(WALKERS[name], 77 + i * 131, 120); if (v.first) { f += v.first; fn++; } m += v.meets; }
  const first = f / Math.max(1, fn), meets = m / 200;
  console.log('  ' + name.padEnd(16), first.toFixed(1).padStart(5), meets.toFixed(1).padStart(6));
  ok(first >= 5 && first <= 40, name + ': he does not come before the walker has shown a way');
  ok(meets >= 1.5 && meets <= 20, name + ': he comes sometimes, not always');
}
console.log('walk: ' + n + ' checks passed');
