// The house of the Toll (src/game/heave7.js): the rules, played through every way they can go, against a second, plain writing of them.
//   node tools/test_heave7.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
['core/rng', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/pages', 'game/altar', 'game/weigh7', 'game/lesson7', 'game/karma', 'game/forge', 'game/press7', 'game/red7', 'game/hunt7', 'game/lie7', 'game/knot7', 'game/echo7', 'game/heave7'].forEach(f => require(path.join(src, f + '.js')));
const R = globalThis.RIVAL, C = R.Combat, H = R.Heave7, T = H.TUNE, M = ['S', 'G', 'F'], AMT = { S: 1, G: 2, F: 3 };
let n = 0, bad = 0; function ok(v, m) { n++; if (!v && bad++ < 20) console.log('FAIL', m); }
const copy = o => JSON.parse(JSON.stringify(o));
function duelOf(act, hp, php) { const a = R.Altar.make({ act, seed: 5 }), d = C.newDuel({ n: 7, phase: 2, p: C.newFighter(28, php || 24, []), r: C.newFighter(hp || 14, hp || 14, []), altar: a }); d.turn = 3; a.owed = 0; return d; }
// ---------------------------------------------------------------- when it opens
{ const res = o => Object.assign({ winner: 'p', doubled: true, stagger: false, beat: null, dmgR: 4, dmgP: 0 }, o), d = duelOf(5, 14, 24);
  ok(H.can(d, res()), 'the bell has fallen on him'); ok(H.can(d, res({ winner: 'r' })), 'or on you'); ok(!H.can(d, res({ winner: null })), 'not on a clash'); ok(!H.can(d, res({ doubled: false })), 'not without the bell');
  ok(!H.can(d, res({ stagger: true })), 'not when you stagger'); ok(!H.can(duelOf(7, 14, 24), res()), 'nowhere else'); H.open(d, res()); ok(!H.can(d, res()), 'not twice at once'); d.altar.heave = null; ok(!H.can(d, res()), 'nor twice in a movement');
  const e = duelOf(5); e.over = 'p'; ok(!H.can(e, res()), 'not after the end'); }
// ---------------------------------------------------------------- every way it can go
let ends = 0, ways = {};
function walk(d, by, L) {                        // L: { p, r, carry, hp, php, n }, the plain writing
  const k = H.of(d); ok(k && k.p === L.p && k.r === L.r && k.n === L.n && k.carry === L.carry && k.big === L.big, 'state ' + JSON.stringify(k)); ok(R.Altar.sane(d.altar), 'sane while it is open'); ok(R.Altar.sane(copy(d).altar), 'and out of a save');
  const lp = H.legal(d, 'p'), lr = H.legal(d, 'r'), o = H.odds(d), left = 4 - L.n;
  ok(lp.length > 0 && lr.length > 0, 'there is always a push'); M.forEach(m => { ok((lp.indexOf(m) >= 0) === (L.p - AMT[m] >= left - 1), 'your breath lasts'); ok((lr.indexOf(m) >= 0) === (L.r - AMT[m] >= left - 1), 'so does his'); });
  ok(o.p === L.p && o.r === L.r && o.hit === Math.min(lp.length < 2 ? 6 : 9, (L.n === L.big ? 6 : 3) + L.carry) && o.hp === L.hp && o.php === L.php && o.left === left, 'what is shown');
  lp.forEach(pm => lr.forEach(rm => {
    const e = copy(d), r = H.play(e, pm, rm), q = Object.assign({}, L); let over = null;
    const go = (a, b, forced) => { const all = Math.min(9, (q.n === L.big ? 6 : 3) + q.carry); let w = forced && q.n < 3 ? Math.min(6, all) : all; if (forced && a < b) w = Math.min(w, q.php - 1);      // a pass you had no choice in does not kill you
      q.p -= a; q.r -= b; q.n++; if (a > b) q.hp = Math.max(0, q.hp - w); if (a < b) q.php = Math.max(0, q.php - w); q.carry = a === b ? all : 0; over = q.hp <= 0 ? 'p' : q.php <= 0 ? 'r' : null; return { w: a > b ? 'p' : a < b ? 'r' : null, n: a === b ? 0 : w }; };
    const one = go(AMT[pm], AMT[rm], lp.length < 2); ok(r.one.winner === one.w && r.one.n === one.n, 'the pass ' + pm + rm); let last = null;
    if (!over && q.n === 3) { last = go(q.p, q.r, true); ok(r.last && r.last.winner === last.w && r.last.n === last.n, 'the last pass'); if (!last.w) { const h = Math.floor(q.carry / 2); q.hp -= Math.min(h, q.hp - 1); q.php -= Math.min(h, q.php - 1); } }      // even at the very end: half of it for each, and nobody dies of it
    else ok(!r.last, 'no last pass yet');
    ok(e.over === over && r.over === over, 'who is left ' + e.over + ' ' + over); ok(over === 'p' || e.r.hp === q.hp, 'his health'); ok(over === 'r' || e.p.hp === q.php, 'your health'); ok(r.done === (!!over || q.n >= 4), 'done'); ok((e.altar.heave === null) === r.done, 'closed');
    if (r.done) { ends++; ways[over || 'x'] = (ways[over || 'x'] || 0) + 1; } else walk(e, by, q);
  }));
}
[['p', 14, 24], ['r', 14, 24], ['p', 7, 24], ['r', 14, 5], ['p', 3, 3]].forEach(([by, hp, php]) => { for (let big = 0; big < 4; big++) { const d = duelOf(5, hp, php); H.open(d, { winner: by }); d.altar.heave.big = big; walk(d, by, { big, p: by === 'p' ? 9 : 8, r: by === 'r' ? 9 : 8, carry: 0, hp, php, n: 0 }); } });
ok(ways.p > 20 && ways.r > 20 && ways.x > 100, 'every end is reached ' + JSON.stringify(ways));
// ---------------------------------------------------------------- his answer
{ const d = duelOf(5, 14, 24), brain = R.Brain.create(null), rng = R.RNG.create(7), c = { S: 0, G: 0, F: 0 }; H.open(d, { winner: 'p' }); let honest = 0; const N = 600, V = [];
  for (let i = 0; i < N; i++) { d.altar.heave.big = i & 1; const s = H.seal(d, brain, { ctx: C.ctx(d), exploit: 1, rng }); c[s.move]++; honest += s.move === s.tell; ok(H.legal(d, 'r').indexOf(s.move) >= 0 && H.legal(d, 'r').indexOf(s.tell) >= 0 && s.shown && s.beat === null, 'a push he can make'); }
  ok(Math.min(c.S, c.G, c.F) > N * 0.08, 'he does not always push the same ' + JSON.stringify(c)); ok(honest > N * 0.5 && honest < N * 0.7, 'what he shows is true six times in ten ' + honest / N);
  for (let big = 0; big < 2; big++) { d.altar.heave.big = big; const P = H.payoff(d), eq = R.Brain.equilibrium(P, M, M); V.push(eq.value.toFixed(1)); ok(eq.value < -1 && eq.value > -6, 'the breath more is worth something, not everything: ' + eq.value.toFixed(2)); M.forEach(m => ok(eq.p === undefined || eq.p[m] < 0.8, 'no push of yours is always right ' + big + m + eq.p[m])); }
  console.log('  what the breath more is worth, by the push that counts double: ' + V.join(', '));
  ok(H.key(d) === d.turn + 'h0', 'its name'); H.play(d, 'S', 'S'); ok(H.key(d) === d.turn + 'h1', 'and the next one');
}
// ---------------------------------------------------------------- what a save may hold
{ const d = duelOf(5, 14, 24); H.open(d, { winner: 'p' }); const a = d.altar, k = a.heave; ok(H.sane(a), 'fresh');
  [['p', 10], ['p', 3], ['r', 9], ['r', 2.5], ['n', 3], ['n', -1], ['carry', 2], ['carry', 12], ['big', 4], ['big', 0.5], ['by', 'x'], ['path', 'p']].forEach(([f, v]) => { const w = k[f]; k[f] = v; ok(!H.sane(a), 'refuses ' + f + ' ' + v); k[f] = w; }); ok(H.sane(a), 'and takes it again'); a.act = 7; ok(!H.sane(a), 'only in its place'); }
console.log((bad ? 'FAIL' : 'ok') + ' heave7: ' + n + ' checks, ' + bad + ' failures, ' + ends + ' endings ' + JSON.stringify(ways)); process.exit(bad ? 1 : 0);
