// SHOW ME MY RIVAL - checks for the champion's duel (src/game/duel7.js), over whole duels with bots.   node tools/test_duel7.js [duels]
'use strict';
require('../src/game/duel7.js');
const D = globalThis.RIVAL.Duel7, M = D.MOVES, N = +process.argv[2] || 200; let fails = 0, checks = 0, seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, ok = (c, t) => { checks++; if (!c) { fails++; if (fails < 9) console.log('FAIL ' + t); } };
const any = () => M[Math.floor(rnd() * 3)], beat = m => ({ S: 'G', G: 'F', F: 'S' })[m], mine = d => D.carries(d, 'p'), his = d => D.carries(d, 'r');
const even = d => { const e = D.even(d), u = rnd(); return M[u < e[0] ? 0 : u < e[0] + e[1] ? 1 : 2]; };
const habit = (d, y) => rnd() < 0.3 && mine(d) ? mine(d).m : rnd() < 0.4 && his(d) ? beat(his(d).m) : rnd() < 0.3 ? y : any();
const BOT = { random: () => any, carried: () => d => mine(d) ? mine(d).m : any(), beatsHis: () => d => his(d) ? beat(his(d).m) : any(), strike: () => () => 'S', habits: () => { let y = 'S'; return d => (y = habit(d, y)); }, balanced: () => even, half: () => { let y = 'S'; return d => (y = rnd() < 0.5 ? even(d) : habit(d, y)); } };
// what can come up: from empty hands, by any two blows he may play. No button may be safe, and both never carry the same one
{ const seen = new Set(['0,0']), todo = [[0, 0]]; let oaths = 0;
  while (todo.length) { const [a, b] = todo.pop(), d = { held: { p: a, r: b } }, no = M.indexOf(D.oath(d)); if (no >= 0) oaths++; ok(!a || !b || mine(d).m !== his(d).m, 'both carry the same'); ok(!b || no >= 0 === his(d).n >= 8, 'an oath with every 8 and 10, and only then');
    for (let x = 0; x < 3; x++) { ok(D.look(d, M[x]).lose > 0, 'a button that cannot lose: ' + [a, b, x]); for (let y = 0; y < 3; y++) { if (y === no) continue; const o = D.meet(a, b, x, y), k = o.a + ',' + o.b; if (!seen.has(k)) { seen.add(k); todo.push([o.a, o.b]); } } } }
  console.log(seen.size + ' situations, ' + oaths + ' with an oath'); }
const out = {};
for (const name of Object.keys(BOT)) for (const cuts of [false, true]) {
  let won = 0, ex = 0, tie = 0, oath = 0, most = 0;
  for (let g = 0; g < N; g++) {
    const d = D.start(), f = BOT[name](); let n = 0;
    while (!d.over && n++ < 400) {
      const s = D.seal(d, rnd), no = D.oath(d), hp = [d.hp.p, d.hp.r], m = f(d), see = D.look(d, m), r = D.play(d, m); if (no) oath++;
      ok(s !== no, 'he keeps his oath'); ok(r.rm === s, 'he plays what he had settled'); ok(r.clash === (hp[0] === d.hp.p && hp[1] === d.hp.r), 'only a tie costs nothing');
      ok(r.clash || (r.winner === 'p' ? see.win : see.lose) >= r.dmg, 'the button told the truth');
      if (r.fell) { ok(d.hp[r.fell] === D.TUNE.HALF, 'a fall stops at half'); const owed = d.owes, c = D.answer(d, cuts ? 'S' : 'G'); ok(r.fell === 'r' ? c === cuts : c === owed, 'he cuts only when he owes it'); ok(d.hp.p > 0 && d.hp.r > 0, 'nobody dies on the ground'); }
      if (r.step === 3) most++; tie += r.clash;
    }
    ok(d.over && (d.hp.p === 0) !== (d.hp.r === 0), 'it ends, for one of them'); won += d.over === 'p'; ex += d.n;
  }
  out[name + (cuts ? ' cutting' : '')] = [Math.round(100 * won / N) + '%', Math.round(ex / N) + ' exchanges', Math.round(100 * tie / ex) + '% ties', (oath / N).toFixed(1) + ' oaths', (most / N).toFixed(2) + ' tens'].join(', ');
}
console.log(out); console.log(fails ? 'test_duel7: ' + fails + ' of ' + checks + ' FAILED' : 'test_duel7: all ' + checks + ' checks passed'); process.exit(fails ? 1 : 0);
