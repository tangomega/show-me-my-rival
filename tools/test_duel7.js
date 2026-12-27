// SHOW ME MY RIVAL - checks for the champion's duel (src/game/duel7.js), over whole duels with bots.   node tools/test_duel7.js [duels]
'use strict';
require('../src/game/duel7.js');
const D = globalThis.RIVAL.Duel7, M = D.MOVES, N = +process.argv[2] || 600; let fails = 0, checks = 0, seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, ok = (c, t) => { checks++; if (!c) { fails++; if (fails < 9) console.log('FAIL ' + t); } };
const any = () => M[Math.floor(rnd() * 3)], beat = m => ({ S: 'G', G: 'F', F: 'S' })[m], order = () => { const o = M.slice(); for (let i = 2; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const even = d => { const e = D.even(M.indexOf(D.up(d, 'p')), M.indexOf(D.up(d, 'r'))), u = rnd(); return M[u < e[0] ? 0 : u < e[0] + e[1] ? 1 : 2]; };
const BOT = { random: () => any, raised: () => d => D.up(d, 'p'), beatsHis: () => d => beat(D.up(d, 'r')), strike: () => () => 'S', turns: () => { let i = 0; return d => i++ % 2 ? D.up(d, 'p') : beat(D.up(d, 'r')); }, balanced: () => even, half: () => { let y = 'S'; return d => (y = rnd() < 0.5 ? even(d) : rnd() < 0.5 ? D.up(d, 'p') : rnd() < 0.5 ? beat(D.up(d, 'r')) : y); }, hears: () => d => { if (D.speaks(d) && d.thinks) { const b = M.indexOf(D.up(d, 'r')), a = M.indexOf(D.up(d, 'p')), t = M.indexOf(d.thinks); let q = 0; for (let i = 1; i < 3; i++) if (D.pay(b, a, i, t) > D.pay(b, a, q, t)) q = i; return beat(M[q]); } return even(d); } };
const out = {};
for (const name of Object.keys(BOT)) for (const cuts of [false, true]) {
  let won = 0, ex = 0, tie = 0;
  for (let g = 0; g < N; g++) {
    const d = D.start(), f = BOT[name](); let n = 0;
    while (!d.over && n++ < 400) {
      if (!d.order) { D.raise(d, order(), rnd); ok(d.order.r.slice().sort().join('') === 'FGS', 'his order holds each blow once'); }
      D.seal(d, rnd); const a = D.up(d, 'p'), b = D.up(d, 'r'), hp = [d.hp.p, d.hp.r], s = d.sealed, r = D.play(d, f(d, d.sealed = s));
      ok(r.rm === s, 'he plays what he had settled'); ok(r.clash === (hp[0] === d.hp.p && hp[1] === d.hp.r), 'only a tie costs nothing'); ok(!r.tie || a !== b, 'the same raised blow twice is a tie');
      if (r.fell) { ok(d.hp[r.fell] === D.TUNE.HALF, 'a fall stops at half'); const c = D.answer(d, cuts ? 'S' : 'G'); ok(r.fell === 'r' ? c === cuts : c === (d.cut === true), 'he does what you did'); ok(d.hp.p > 0 && d.hp.r > 0, 'nobody dies on the ground'); }
      tie += r.clash;
    }
    ok(d.over && (d.hp.p === 0) !== (d.hp.r === 0), 'it ends, for one of them'); won += d.over === 'p'; ex += d.n;
  }
  out[name + (cuts ? ' cutting' : '')] = [Math.round(100 * won / N) + '%', Math.round(ex / N) + ' exchanges', Math.round(100 * tie / ex) + '% ties'].join(', ');
}
console.log(out); console.log(fails ? 'test_duel7: ' + fails + ' of ' + checks + ' FAILED' : 'test_duel7: all ' + checks + ' checks passed'); process.exit(fails ? 1 : 0);
