// SHOW ME MY RIVAL - checks for the row of the ruthless (src/game/red7.js), on plain duels.   node tools/test_red7.js
'use strict';
const path = require('path'), src = path.join(__dirname, '..', 'src');
for (const f of ['core/rng.js', 'ai/brain.js', 'game/boons.js', 'game/combat.js', 'game/trials.js', 'game/pages.js', 'game/altar.js', 'game/weigh7.js', 'game/lesson7.js', 'game/karma.js', 'game/forge.js', 'game/press7.js', 'game/red7.js', 'game/hunt7.js', 'game/lie7.js']) require(path.join(src, f));
const R = globalThis.RIVAL, C = R.Combat, H = R.Red7, T = H.TUNE, K = R.Karma.TUNE;
let checks = 0, fails = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } }, J = JSON.stringify;
const duel = (o = {}) => { const a = R.Altar.make({ act: o.act || 2, soul: o.soul || 'S', stage: o.stage || 3, seed: 5 }); a.half = o.half === undefined ? 1 : o.half; if (o.fury !== undefined) a.fury = o.fury; if (o.rage !== undefined) a.rage = o.rage; return C.newDuel({ n: 7, phase: o.stage || 3, p: C.newFighter(28, 24, []), r: C.newFighter(60, 60, []), altar: a }); };
const start = (side, o = {}) => { const d = duel(Object.assign(side === 'p' ? { fury: 1 } : { rage: 1 }, o)), r = side === 'p' ? C.resolve(d, 'S', 'F') : C.resolve(d, 'F', 'S'); if (!H.can(d, r)) throw new Error('no row: ' + J(r.events)); H.open(d, r); d.p.hp = o.php || 24; d.r.hp = o.hp || 16; return d; };
const WIN = ['S', 'F'], LOSE = ['F', 'S'], TIE = ['G', 'G'];

for (const stage of [1, 2, 3, 4, 5]) for (const w of ['p', 'r']) for (const n of [0, 1, 2]) {      // when
  const d = Object.assign(duel({ stage, half: 0, [w === 'p' ? 'fury' : 'rage']: n })), part = d.altar.part = stage === 5 ? 1 : 0, r = w === 'p' ? C.resolve(d, 'S', 'F') : C.resolve(d, 'F', 'S');
  ok(H.can(d, r) === (stage > 1 && stage !== K.SHARED && (n > K.HEAT[stage] || part === 1)), 'stage ' + stage + ', ' + w + ' hits with a row of ' + n);
}
for (const n of [0, 1]) { const d = duel({ stage: 2, half: n, fury: 0 }), r = C.resolve(d, 'S', 'F'); r.dmgR = Math.max(r.dmgR, H.TUNE.LEAST); ok(H.can(d, r) === !!n, 'from the turn of stage 2 on every hit may hang: ' + n); }
{ const d = duel({ half: 0, fury: 1 }), r = C.resolve(d, 'S', 'F'); d.r.maxHp = 60; H.open(d, r); H.of(d).pot = 70; H.out(d); ok(!d.over && d.r.hp >= 20, 'nothing that falls on him ends a stage before its turn'); }
for (const soul of ['G', 'F']) { const d = duel({ soul }); ok(!H.can(d, C.resolve(d, 'S', 'F')), 'only on the ruthless route'); }
{ const d = duel({ fury: 2 }); ok(!H.can(d, C.resolve(d, 'G', 'G')), 'not after a clash'); }
{ const d = duel({ fury: 2 }); d.r.hp = 3; const r = C.resolve(d, 'S', 'F'); ok(d.over === 'p' && !H.can(d, r), 'never on a hit that ends him'); }
{ // what hit you before a row says nothing about what comes after it
  const d = duel({ stage: 2, rage: 1 }); d.r.moves.push('F'); const r = C.resolve(d, 'F', 'S'); d.p.results.push('L'); d.r.moves.push('S');
  ok(R.Altar.again(d) === 'S', 'the blow that hit you may come again'); H.open(d, r); H.out(d); ok(R.Altar.again(d) === null, 'not after a row'); d.p.results.push('L'); ok(R.Altar.again(d) === 'S', 'and again after the next one');
}
{ // opened by you
  const d = duel({ fury: 1 }), r = C.resolve(d, 'S', 'F'), n = r.dmgR, hp = d.p.hp; H.open(d, r); const p = H.of(d);
  ok(d.r.hp === 60 && d.tally.lostR === 0 && p.pot === n && p.side === 'p' && p.from === 'S', 'the hit hangs over him and has not fallen');
  const o = H.out(d); ok(o.side === 'r' && o.n === n && d.r.hp === 60 - n && d.tally.lostR === n && d.p.hp === hp && !H.of(d) && !o.gave, 'let it fall: he takes all of it');
  ok(d.altar.fury >= 2, 'and your row goes on'); d.altar.fury = 2; ok(H.can(d, C.resolve(d, 'S', 'F')), 'it may hang a second time'); d.altar.reds = H.TUNE.MANY; ok(!H.can(d, C.resolve(d, 'S', 'F')), 'twice in a stage at the most');
}
{ // opened by him
  const d = duel({ rage: 1 }), r = C.resolve(d, 'F', 'S'), n = r.dmgP; H.open(d, r); const p = H.of(d);
  ok(d.p.hp === 24 && d.tally.lostP === 0 && p.side === 'r' && p.pot === n + T.HIS, 'his hangs over you, and is heavier');
  const q = H.odds(d), o = H.out(d); ok(o.gave && o.side === 'p' && o.n === Math.ceil(p.pot / 2) && o.n === q.out && d.p.hp === 24 - o.n && d.altar.rage === K.HEAT[3], 'give way: half of it, and his row is broken');
}
{ // no breath is lost for a hit that hangs, only when it falls on you
  const d = duel({ rage: 1 }); d.altar.breath = 0; const r = C.resolve(d, 'F', 'S'), g = r.events.filter(e => e.by === 'breath')[0]; ok(!!g, 'no breath left costs health'); H.open(d, r); ok(d.p.hp === 24 && !r.events.some(e => e.by === 'breath'), 'but not while it hangs');
}
{ // it changes hands, and grows every time
  const d = start('p', { hp: 60 }), a = H.of(d).pot; let o = H.play(d, ...LOSE); ok(o.winner === 'r' && o.side === 'r' && o.was === 'p' && o.pot === a + T.GROW[0] && !o.done, 'he takes it');
  const hp = d.p.hp; o = H.play(d, ...WIN); ok(o.side === 'p' && o.pot === a + T.GROW[0] + T.GROW[1] && d.p.hp === hp + T.FEED && o.heal === T.FEED, 'you take it back, and are fed');
  o = H.play(d, ...TIE); ok(o.clash && o.side === 'p' && o.pot === a + T.GROW[0] + T.GROW[1] + T.TIE && !o.done, 'a clash: heavier, and it stays');
  const n = o.pot + T.GROW[3]; o = H.play(d, ...LOSE); ok(o.done && o.fall.side === 'p' && o.fall.n === n && d.p.hp === hp + T.FEED - n && !H.of(d), 'after the last exchange all of it falls on whoever is under it');
}
{ const d = start('p', { hp: 60 }); let n = 0; while (H.of(d) && n++ < 50) H.play(d, 'S', 'S'); ok(n === T.LINKS && !d.over, 'two who only copy each other come to an end'); }
{ const d = start('p', { hp: 7 }), q = H.odds(d), o = H.play(d, ...WIN); ok(q.kills && o.done && o.over === 'p' && d.r.hp === 0, 'more than he has left: it falls at once'); }
{ const d = start('p', { hp: 6 }), q = H.odds(d), o = H.play(d, ...TIE); ok(!q.tieKills === !(o.over === 'p'), 'the same for a clash'); }
{ const d = start('r', { php: 6 }); H.play(d, ...LOSE); const q = H.odds(d); ok(q.dead && !d.over, 'more than you have left: it still hangs, and you may still take it back'); ok(H.play(d, ...WIN).side === 'p', 'and you do'); }
{ const d = start('r', { php: 3 }), q = H.odds(d); ok(q.outDead === (q.out >= 3), 'the button knows when half of it kills'); H.out(d); ok((d.over === 'r') === q.outDead, 'and it does'); }
{ // the buttons keep their word, from anywhere
  const rng = R.RNG.create(3), M = ['S', 'G', 'F'];
  for (let i = 0; i < 400; i++) {
    const d = start(rng.chance(0.5) ? 'p' : 'r', { hp: 8 + rng.int(20), php: 5 + rng.int(20), stage: 3 });
    while (H.of(d)) {
      const q = H.odds(d), c = JSON.parse(J(d)), pm = rng.chance(0.15) ? 'B' : rng.pick(M), side = H.of(d).side, hp = [d.p.hp, d.r.hp], k = H.key(d); ok(R.Altar.sane(c.altar), 'it can be saved ' + J(c.altar.red));
      if (pm === 'B') { const o = H.out(d); ok(o.n === q.out && (o.side === 'p' ? (d.over === 'r') === q.outDead : d.r.hp === hp[1] - q.out), 'out: ' + J(q)); }
      else {
        const o = H.play(d, pm, rng.pick(M)); ok(o.pot === (o.clash ? q.tie : o.winner === 'p' ? q.win : q.lose) && o.side === (o.winner || side), 'exchange: ' + J([q, o])); if (o.winner === 'p') ok((d.over === 'p') === q.kills && o.heal === q.feed, 'KILLS IT is true ' + J(q)); if (o.clash) ok((d.over === 'p') === (q.tieKills || q.last && side === 'p' && q.tie >= q.hp), 'a clash that kills ' + J(q));
        if (q.last) ok(o.done, 'the last one is the last'); ok(!H.of(d) || H.key(d) !== k, 'every answer has a name of its own'); ok(J(H.play(c, o.pm, o.rm)) === J(o) && J(c) === J(d), 'the same after a reload');
      }
    }
  }
}
{ // broken saves
  const d = start('p'), c = JSON.parse(J(d));
  for (const bad of [{}, { side: 'x', pot: 3, n: 0, path: '', from: 'S' }, { side: 'p', pot: 0, n: 0, path: '', from: 'S' }, { side: 'p', pot: 3, n: 4, path: 'pppp', from: 'S' }, { side: 'p', pot: 3, n: 1, path: '', from: 'S' }, { side: 'p', pot: 3, n: 1, path: 'z', from: 'S' }, { side: 'p', pot: 2.5, n: 0, path: '', from: 'S' }, { side: 'p', pot: 3, n: 0, path: '', from: 'B' }]) { c.altar.red = bad; ok(!R.Altar.sane(c.altar), 'a broken one is refused ' + J(bad)); }
}
for (const side of ['p', 'r']) { // his answers are sealed, legal and mixed
  const d = start(side), brain = R.Brain.create(null), rng = R.RNG.create(7), n = { S: 0, G: 0, F: 0 }; let lies = 0;
  for (let i = 0; i < 600; i++) { const s = H.seal(d, brain, { ctx: C.ctx(d), exploit: 0.9, honestyBase: 0.45, rng }); n[s.move]++; if (!s.honest) lies++; ok(!!s.tell && s.shown, 'shows a stance'); }
  ok(Math.min(n.S, n.G, n.F) > 60, 'no answer is ruled out ' + J(n)); ok(lies > 100 && lies < 500, 'it lies, not always: ' + lies);
}
console.log(checks + ' checks, ' + fails + ' failed'); process.exit(fails ? 1 : 0);
