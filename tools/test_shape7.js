// The shapes of the Thief (src/game/shape7.js): the rules, played through every way they can go, against a second, plain writing of them.
//   node tools/test_shape7.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
['core/rng', 'ai/brain', 'game/boons', 'game/combat', 'game/trials', 'game/pages', 'game/altar', 'game/weigh7', 'game/lesson7', 'game/karma', 'game/forge', 'game/press7', 'game/red7', 'game/hunt7', 'game/lie7', 'game/knot7', 'game/echo7', 'game/heave7', 'game/shape7'].forEach(f => require(path.join(src, f + '.js')));
const R = globalThis.RIVAL, C = R.Combat, H = R.Shape7, T = H.TUNE, M = ['S', 'G', 'F'], WORTH = { S: 2, G: 3, F: 5 };
let n = 0, bad = 0; function ok(v, m) { n++; if (!v && bad++ < 20) console.log('FAIL', m); }
const copy = o => JSON.parse(JSON.stringify(o));
function duelOf(act, hp, php) { const a = R.Altar.make({ act, seed: 5 }), d = C.newDuel({ n: 7, phase: 2, p: C.newFighter(28, php || 24, []), r: C.newFighter(hp || 11, hp || 11, []), altar: a }); d.turn = 3; a.owed = 0; return d; }
// ---------------------------------------------------------------- when it opens
{ const res = o => Object.assign({ winner: 'p', stagger: false, beat: null, events: [{ t: 'dmg' }, { t: 'return', move: 'S' }] }, o), d = duelOf(3);
  ok(H.can(d, res()), 'a win has torn it back'); ok(H.can(d, res({ winner: null })), 'or a clash'); ok(!H.can(d, res({ events: [] })), 'not while he holds it'); ok(!H.can(d, res({ stagger: true })), 'not when you stagger'); ok(!H.can(duelOf(5), res()), 'nowhere else');
  H.open(d); ok(!H.can(d, res()), 'not twice at once'); d.altar.shape = null; ok(!H.can(d, res()), 'nor twice in a movement'); const e = duelOf(3); e.over = 'p'; ok(!H.can(e, res()), 'not after the end'); }
// ---------------------------------------------------------------- every way it can go
let ends = 0; const ways = {};
function walk(d, L) {                            // L: { half, n, gone, at, hp, php }, the plain writing
  const k = H.of(d), o = H.odds(d), can = M.filter(m => m !== L.gone), P = H.payoff(d);
  ok(k && k.half === L.half && k.n === L.n && k.gone === L.gone && k.at === L.at, 'state ' + JSON.stringify(k)); ok(R.Altar.sane(copy(d).altar), 'sane, and out of a save');
  ok(o.hides === (L.half ? 'p' : 'r') && o.can.join('') === can.join('') && H.legal(d, 'p').join('') === can.join('') && o.hp === L.hp && o.php === L.php && o.last === (L.n === 1), 'what is shown'); ok(o.at === (L.half ? L.at : ''), 'where he stood is not');
  ok(H.key(d) === d.turn + 'w' + (L.half * 2 + L.n), 'its name');
  can.forEach(pm => can.forEach(rm => {
    const e = copy(d), r = H.play(e, pm, rm), q = Object.assign({}, L), at = L.half ? pm : rm, cut = L.half ? rm : pm, me = L.half ? 'php' : 'hp', he = L.half ? 'hp' : 'php'; let done = false;
    ok(r.place === at && r.cut === cut && r.step === (L.at !== '' && L.at !== at), 'who stood where');
    if (at === cut) { q[me] -= WORTH[at]; done = true; ok(r.found && !r.came && r.n === WORTH[at], 'found'); } else if (L.n) { q[he] -= WORTH[at]; done = true; ok(r.came && r.n === WORTH[at], 'came out'); } else ok(!r.side && !r.n && !r.done, 'paper');
    const over = q.hp <= 0 ? 'p' : q.php <= 0 ? 'r' : null; ok(e.over === over && r.over === over && r.done === done, 'who is left'); ok(e.r.hp === Math.max(0, q.hp) || over === 'p', 'his health'); ok(e.p.hp === Math.max(0, q.php) || over === 'r', 'yours');
    if (over !== 'r') ok(!e.fell, 'nothing killed you'); else ok(e.fell === 'shape', 'what killed you');
    if (over || done && L.half) { ok(e.altar.shape === null, 'closed'); ends++; ways[over || 'x'] = (ways[over || 'x'] || 0) + 1; return; }
    if (done) Object.assign(q, { half: 1, n: 0, gone: '', at: '' }); else Object.assign(q, { n: 1, gone: cut, at }); walk(e, q);
  }));
  // what he plays by: his own table, against nobody who knows better
  can.forEach(r => can.forEach(p => { const same = r === p, his = !L.half; if (same) ok(his ? P[r][p] < 0 : P[r][p] > 0, 'to be found is bad for whoever hides'); else if (L.n) ok(his ? P[r][p] > 0 : P[r][p] < 0, 'and not to be found is good'); }));
}
[[11, 24], [3, 24], [11, 3], [2, 2], [5, 5]].forEach(([hp, php]) => { const d = duelOf(3, hp, php); H.open(d); walk(d, { half: 0, n: 0, gone: '', at: '', hp, php }); });
ok(ways.p > 20 && ways.r > 20 && ways.x > 100, 'every end is reached ' + JSON.stringify(ways));
// ---------------------------------------------------------------- his answer
{ const d = duelOf(3), brain = R.Brain.create(null), rng = R.RNG.create(7), N = 600; H.open(d);
  [0, 1].forEach(half => { Object.assign(H.of(d), { half, n: 0, gone: '', at: '', path: half ? 'S/' : '' }); const c = { S: 0, G: 0, F: 0 }; let honest = 0; for (let i = 0; i < N; i++) { const s = H.seal(d, brain, { ctx: C.ctx(d), exploit: 1, rng }); c[s.move]++; honest += s.move === s.tell; ok(s.shown && s.beat === null && !s.step, 'an answer'); }
    ok(Math.min(c.S, c.G, c.F) > N * 0.08, 'he goes everywhere ' + JSON.stringify(c)); ok(honest > N * 0.42 && honest < N * 0.58, 'what he shows is true every second time ' + honest / N); });
  Object.assign(H.of(d), { half: 0, n: 1, gone: 'G', at: 'S', path: 'G' }); let steps = 0; for (let i = 0; i < N; i++) { const s = H.seal(d, brain, { ctx: C.ctx(d), exploit: 1, rng }); ok(s.move !== 'G' && s.tell !== 'G', 'that place is gone'); ok(s.step === (s.move !== 'S'), 'a step is a step'); steps += s.step; } ok(steps > N * 0.2 && steps < N * 0.8, 'he stays, and he goes ' + steps);
  const k = H.of(d); [['half', 2], ['n', 2], ['gone', 'S'], ['at', 'G'], ['at', ''], ['path', 'S'], ['path', 'x']].forEach(([f, v]) => { const w = k[f]; k[f] = v; ok(!H.sane(d.altar), 'refuses ' + f + ' ' + v); k[f] = w; }); ok(H.sane(d.altar), 'and takes it again'); d.altar.act = 5; ok(!H.sane(d.altar), 'only in its place'); }
console.log((bad ? 'FAIL' : 'ok') + ' shape7: ' + n + ' checks, ' + bad + ' failures, ' + ends + ' endings ' + JSON.stringify(ways)); process.exit(bad ? 1 : 0);
