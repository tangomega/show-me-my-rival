// The Hunt's rule (v2/src/thehunt/hunt.rule.js), checked sentence by sentence, and every text that has a fixed place, measured. node v2/tools/test_thehunt.js
'use strict';
const path = require('path'), src = path.resolve(__dirname, '../src'), old = path.resolve(__dirname, '../../src');
for (const f of [old + '/core/rng.js', old + '/art/palette.js', old + '/art/pix.js', old + '/art/font.js', src + '/thehunt/hunt.rule.js', src + '/thehunt/hunt_stages.js']) require(f);
const R = globalThis.RIVAL, N = R.Hunt; let bad = 0, n = 0;
const ok = (c, s) => { n++; if (!c) { bad++; console.log('WRONG: ' + s); } };
const at = (i, o) => Object.assign(N.start(Object.assign({ habits: [] }, R.HuntStages[i].rule), R.RNG.create(5)), o || {});
const turn = (F, a, b) => { F.now = { k: b, by: 'mind', habit: null }; return N.resolve(F, a, R.RNG.create(9)); };
let F = at(0), r = turn(F, 'S', 'G');
ok(r.won === 'r' && r.dmg === 2 && F.hp === 9 && F.open.join() === 'G', 'his first hit takes 2 and opens its kind');
r = turn(F, 'G', 'S'); ok(r.won === 'p' && r.ev.includes('sword') && F.swords === 1 && !F.open.length, 'an open kind pulls a sword and closes');
F = at(0, { up: 3 }); r = turn(F, 'S', 'F'); ok(r.ev.includes('dull') && r.back === 3 && N.weight(F) === 1 && F.swords === 2, 'a closed kind stops him: his next hit takes 1'); F.hp = 5; turn(F, 'S', 'F'); ok(F.hp === 6, 'and if it takes 1 already, 1 health back');
F = at(0); ok(turn(F, 'S', 'S').won === 'r', 'a closed tie is his'); F = at(0, { open: ['S'] }); ok(turn(F, 'S', 'S').won === 'p', 'an open tie is yours');
F = at(1, { open: ['S'], t: 3 }); F.now = { k: 'S' }; r = N.run(F, R.RNG.create(1)); ok(!r.dmg && !F.open.length && F.t === 0 && F.up === 1 && N.count(F.p.hand) === 6 && F.road === 1, 'running: no damage, all closed, new hands');
F = at(2, { open: ['S'] }); r = turn(F, 'S', 'F'); ok(F.held === 'S' && F.swords === 2 && !N.mayRun(F, 'p'), 'bare hands: thrown, not pulled'); r = turn(F, 'G', 'S'); ok(F.swords === 1 && !F.held, 'bare hands: the next one pulls');
F = at(2, { open: ['G'], held: 'S' }); r = turn(F, 'G', 'S'); ok(F.swords === 1 && F.held === 'G', 'a red blow on a man who is down keeps him down'); r = turn(F, 'S', 'G'); ok(!F.held && r.ev.includes('loose') && N.isOpen(F, 'G'), 'his hit sets him free, and the kind that threw him stays red');
for (let s = 1; s < 60; s++) { F = N.start(Object.assign({}, R.HuntStages[3].rule), R.RNG.create(s)); const h = N.seen(F); ok(N.count(F.r.hand) === 6 && h.q === 2 && h.S >= 0 && h.G >= 0 && h.F >= 0 && N.KS.every(k => F.r.hand[k] > 0 && F.r.hand[k] < 4), 'the dark: six blows, two unseen (seed ' + s + ')'); }
F = at(3, { open: ['S'] }); turn(F, 'S', 'G'); ok(F.open.join() === 'G', 'the dark: only the last kind is open');
F = at(4); r = turn(F, 'S', 'S'); ok(r.won === 'x' && F.swords === 5 && F.mine === 5 && F.open.length === 3 && F.his.length === 3, 'the turn: a red tie puts one in each, and arms both again');
F = at(4); turn(F, 'S', 'F'); ok(F.swords === 5 && F.mine === 6 && F.open.join('') === 'GF' && F.his.length === 3, 'the turn: a red blow puts a sword in and is spent'); turn(F, 'S', 'F'); ok(F.swords === 5 && F.mine === 6, 'the turn: a spent blow puts none in');
F = at(4, { swords: 1, mine: 1 }); turn(F, 'S', 'S'); ok(F.over && F.over.winner === 'r' && F.over.both, 'both fall: he gets up');
F = at(1, { open: ['S'] }); turn(F, 'G', 'S'); turn(F, 'S', 'G'); F.t = 0; ok(!N.knows(F), 'seen once is not known'); F.you.open = ['G', 2]; ok(N.knows(F) && N.knows(F).k === 'G', 'twice the same on new hands: he knows'); let c = 0; for (let s = 0; s < 400; s++) { N.seal(F, R.RNG.create(s)); if (F.now.k === 'F') c++; } ok(c > 170, 'and brings the answer more often than chance ' + c);
F = at(1, { t: 1, up: 1 }); N.wait(F); ok(N.weight(F) === 3, 'waiting makes his hit heavier'); turn(F, 'S', 'G'); ok(F.hp === 10 && F.late === 0, 'once'); F = at(4, { his: [] }); N.wait(F); ok(F.his.length === 1, 'the turn: waiting arms him');
// Whole stages with random hands: they end, and nothing goes below zero
for (let s = 1; s <= 60; s++) for (let i = 0; i < 4; i++) { const g = R.RNG.create(s * 9 + i); F = N.start(Object.assign({ habits: N.habits(g) }, R.HuntStages[i].rule), g); let t = 0; while (!F.over && t++ < 600) { N.seal(F, g); ok(F.r.hand[F.now.k] > 0, 'he throws what he holds'); const k = N.kinds(F.p.hand), c = Math.floor(g.next() * (k.length + (N.mayRun(F, 'p') ? 0.3 : 0))); if (c >= k.length) N.run(F, g); else N.resolve(F, k[c], g); ok(F.hp >= 0 && F.swords >= 0 && F.road >= 0 && N.seen(F).S >= 0 && N.seen(F).G >= 0 && N.seen(F).F >= 0, 'counts stay whole'); } ok(!!F.over, 'stage ' + (i + 1) + ' ends'); }
const w = R.Font.width;
for (const t of ['SWORD OUT', 'OUT + DOWN', 'NO CHANCE', 'SWORD IN', 'HE FALLS', 'HURTS HIM', 'TIE: YOURS', 'TIE: DEATH', 'STOPS HIM', 'ARMS HIM', 'ARMS HIM']) ok(w(t) <= 55, 'fits a card: ' + t + ' ' + w(t));
for (const t of ['RUN (2): NEW HANDS', 'RUN (2), LOSE RED', 'NOWHERE TO RUN']) ok(w(t) <= 104, 'fits RUN: ' + t + ' ' + w(t)); for (const t of ['HIT KILLS', 'HIS HIT: 9']) ok(w(t) <= 64, 'fits the corner: ' + t + ' ' + w(t));
for (const t of ['HIS STRIKE AND GUARD ARE RED', 'EVERY BLOW OF HIS IS RED', 'AFTER HITTING YOU HE STRIKES', 'AFTER HITTING HIM YOU STRIKE', 'HE HAS SEEN IT 12 TIMES', 'BUT HE NOTICED. MAYBE A TRAP']) ok(w(t) <= 176, 'fits a line: ' + t + ' ' + w(t));
console.log(bad ? bad + ' of ' + n + ' wrong' : 'the Hunt: all ' + n + ' right'); process.exit(bad ? 1 : 0);
