// The Hunt's rule (v2/src/thehunt/hunt.rule.js), checked sentence by sentence, and every text that has a fixed place, measured. node v2/tools/test_thehunt.js
'use strict';
const path = require('path'), src = path.resolve(__dirname, '../src'), old = path.resolve(__dirname, '../../src');
for (const f of [old + '/core/rng.js', old + '/art/palette.js', old + '/art/pix.js', old + '/art/font.js', src + '/thehunt/hunt.rule.js', src + '/thehunt/hunt_stages.js']) require(f);
const R = globalThis.RIVAL, N = R.Hunt; let bad = 0, n = 0;
const ok = (c, s) => { n++; if (!c) { bad++; console.log('WRONG: ' + s); } };
const at = (i, o) => Object.assign(N.start(Object.assign({ habits: [] }, R.HuntStages[i].rule), R.RNG.create(5)), o || {});
const turn = (F, a, b) => { F.now = { k: b, by: 'mind', habit: null }; return N.resolve(F, a, R.RNG.create(9)); };
let F = at(0), r = turn(F, 'S', 'G');
ok(r.won === 'r' && r.dmg === 1 && F.hp === 9 && F.open.join() === 'G', 'his first hit takes 1 and opens its kind');
r = turn(F, 'G', 'S'); ok(r.won === 'p' && r.ev.includes('sword') && F.swords === 1 && !F.open.length, 'an open kind pulls a sword and closes');
F = at(0, { hp: 5 }); r = turn(F, 'S', 'F'); ok(r.ev.includes('dull') && F.hp === 6 && F.swords === 2, 'a closed kind gives 1 health back');
F = at(0); ok(turn(F, 'S', 'S').won === 'r', 'a closed tie is his'); F = at(0, { open: ['S'] }); ok(turn(F, 'S', 'S').won === 'p', 'an open tie is yours');
F = at(1, { open: ['S'], t: 3 }); F.now = { k: 'S' }; r = N.run(F, R.RNG.create(1)); ok(!r.dmg && !F.open.length && F.t === 0 && N.count(F.p.hand) === 6 && F.road === 1, 'running: no damage, all closed, new hands');
F = at(2, { open: ['S'] }); r = turn(F, 'S', 'F'); ok(F.held === 'S' && F.swords === 2 && !N.mayRun(F, 'p'), 'bare hands: thrown, not pulled'); r = turn(F, 'G', 'S'); ok(F.swords === 1 && !F.held, 'bare hands: the next one pulls');
F = at(2, { open: ['G'], held: 'S' }); r = turn(F, 'G', 'S'); ok(F.swords === 1 && F.held === 'G', 'a red blow on a man who is down keeps him down'); r = turn(F, 'S', 'G'); ok(!F.held && r.ev.includes('loose'), 'his hit sets him free');
for (let s = 1; s < 60; s++) { F = N.start(Object.assign({}, R.HuntStages[3].rule), R.RNG.create(s)); const h = N.seen(F); ok(N.count(F.r.hand) === 6 && h.q === 2 && h.S >= 0 && h.G >= 0 && h.F >= 0 && N.KS.every(k => F.r.hand[k] > 0 && F.r.hand[k] < 4), 'the dark: six blows, two unseen (seed ' + s + ')'); }
F = at(3, { open: ['S'] }); turn(F, 'S', 'G'); ok(F.open.join() === 'G', 'the dark: only the last kind is open');
F = at(4); r = turn(F, 'S', 'S'); ok(r.won === 'x' && F.open.join() === 'S' && F.his.join() === 'S' && F.swords === 4 && F.mine === 4, 'the turn: a tie arms both'); r = turn(F, 'S', 'F'); ok(F.swords === 3 && F.his.join() === 'S' && !F.open.length, 'the turn: an armed blow puts a sword in');
F = at(4, { open: ['S'], his: ['S'], swords: 1, mine: 1 }); turn(F, 'S', 'S'); ok(!F.over && F.swords === 1 && F.mine === 1, 'the last sword needs a clean hit');
// Whole stages with random hands: they end, and nothing goes below zero
for (let s = 1; s <= 60; s++) for (let i = 0; i < 4; i++) { const g = R.RNG.create(s * 9 + i); F = N.start(Object.assign({ habits: N.habits(g) }, R.HuntStages[i].rule), g); let t = 0; while (!F.over && t++ < 600) { N.seal(F, g); ok(F.r.hand[F.now.k] > 0, 'he throws what he holds'); const k = N.kinds(F.p.hand), c = Math.floor(g.next() * (k.length + (N.mayRun(F, 'p') ? 0.3 : 0))); if (c >= k.length) N.run(F, g); else N.resolve(F, k[c], g); ok(F.hp >= 0 && F.swords >= 0 && F.road >= 0 && N.seen(F).S >= 0 && N.seen(F).G >= 0 && N.seen(F).F >= 0, 'counts stay whole'); } ok(!!F.over, 'stage ' + (i + 1) + ' ends'); }
const w = R.Font.width;
for (const t of ['SWORD OUT', 'SWORD IN', 'THROWS HIM', 'HURTS HIM', '+1 HEALTH', 'TIE: YOURS', 'ARMS HIM']) ok(w(t) <= 55, 'fits a card: ' + t + ' ' + w(t));
for (const t of ['RUN (2): LOSE THE RED, NEW HANDS', 'HIS STRIKE AND GUARD ARE ARMED', 'EVERY BLOW OF HIS IS ARMED', 'HIS NEW HAND: STRIKE 10 OF 12', 'ONCE HE IS HIT: STRIKE 10 OF 12', 'HE NOTICED. MAYBE A TRAP']) ok(w(t) <= 176, 'fits a line: ' + t + ' ' + w(t));
console.log(bad ? bad + ' of ' + n + ' wrong' : 'the Hunt: all ' + n + ' right'); process.exit(bad ? 1 : 0);
