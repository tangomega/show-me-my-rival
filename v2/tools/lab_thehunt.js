// Bots on the whole Hunt (v2/src/thehunt/hunt.rule.js). node v2/tools/lab_thehunt.js [fights] ['{"swords":2,...}' ...]
//   random; safe: only counts, throws what cannot lose, else what beats most of what he holds; eager: throws an open kind whenever he can;
//   ahead: looks at this turn and one more; smart: plays each choice out 60 times against his own mind and takes the best.
'use strict';
require('../src/thehunt/hunt.rule.js');
const N = globalThis.RIVAL.Hunt, rnd = Math.random, n = +process.argv[2] || 1500;
if (process.env.VAL) { N.brain(); for (const [m, s, o, h] of [[3, 4, [], []], [3, 3, [], []], [3, 3, N.KS, N.KS], [3, 4, N.KS, N.KS], [3, 3, [], N.KS], [2, 3, N.KS, N.KS], [3, 4, N.KS, []]]) { const F = N.start({ both: m, swords: s, open: o, his: h }); console.log(m, s, o.join('') || '-', h.join('') || '-', (1 - N.deep(F).v).toFixed(2)); } process.exit(); }
const any = a => a[Math.floor(rnd() * a.length)];
const see = F => { const h = N.seen(F), o = {}; for (const k of N.KS) o[k] = h[k] + h.q / 3; return o; };
// what he will throw, as somebody who thinks one turn ahead would guess it: his mix, and the habit once the file on him shows it
const odds = F => { const G = N.clone(F); if (G.hid) { G.r.hand = N.seen(F); delete G.r.hand.q; for (const k of N.KS) if (G.r.hand[k] < 1) G.r.hand[k] = 0.5; } const m = N.mix(G), o = {}, h = N.habitNow(F), kn = h && LEARN && N.known(F).some(q => q.sit === h[0]); m.ks.forEach((k, i) => { o[k] = (m.w[i] + 0.25 / m.ks.length) / 1.25; }); if (kn) { for (const k in o) o[k] *= 0.45; o[h[1]] = (o[h[1]] || 0) + (F.shy === h[0] ? 0 : 0.55); if (F.shy === h[0]) { const t = N.ANS[N.ANS[h[1]]]; if (F.r.hand[t]) o[t] = (o[t] || 0) + 0.5; } } return o; };
let LEARN = false;
const score = (F, a, o) => { let v = 0; for (const b in o) v += o[b] * N.value(F, a, b); return v; };
const top = (l, f) => { let b = null, bv = -1e9; for (const x of l) { const v = f(x) + rnd() * 0.01; if (v > bv) { bv = v; b = x; } } return [b, bv]; };
const lose = (F, a) => { const h = see(F); let l = 0, s = 0; for (const b of N.KS) { s += h[b]; if (h[b] > 0 && N.winner(F, a, b) === 'r') l += h[b]; } return l / s; };
const bots = {
  random: F => N.mayRun(F, 'p') && rnd() < 0.2 ? 'run' : any(N.kinds(F.p.hand)),
  safe: F => { const ks = N.kinds(F.p.hand), z = top(ks, a => -lose(F, a) + (N.isOpen(F, a) ? 0.02 : 0)); return N.mayRun(F, 'p') && z[1] < -0.45 ? 'run' : z[0]; },
  recipe: F => { if (F.t === 0 && !F.held) return 'G'; const o = N.kinds(F.p.hand).filter(k => N.isOpen(F, k)); return top(o.length ? o : N.kinds(F.p.hand), a => -lose(F, a))[0]; },
  // plays what beats his answer to your red blow, and the red one once he has none of those left
  bait: F => { const o = N.kinds(F.p.hand).filter(k => N.isOpen(F, k)); if (!o.length) return F.t === 0 ? any(N.kinds(F.p.hand)) : bots.safe(F); for (const k of o) if (lose(F, k) === 0) return k; const c = o.map(k => N.ANS[N.ANS[k]]).filter(k => F.p.hand[k] > 0); return c.length ? any(c) : top(o, a => -lose(F, a))[0]; },
  eager: F => { const o = N.kinds(F.p.hand).filter(k => N.isOpen(F, k)); return o.length ? any(o) : bots.random(F); },
  ahead: F => { const o = odds(F), z = top(N.kinds(F.p.hand), a => score(F, a, o)); return N.mayRun(F, 'p') && z[1] < -0.35 ? 'run' : z[0]; },
  learner: F => { LEARN = true; const a = bots.ahead(F); LEARN = false; return a; },
  norun: F => top(N.kinds(F.p.hand), a => score(F, a, odds(F)))[0],
  smart: F => { const l = N.kinds(F.p.hand).slice(); if (N.mayRun(F, 'p')) l.push('run'); return top(l, a => { let v = 0; for (let i = 0; i < 60; i++) { const G = N.clone(F); if (G.hid) { const s = N.seen(G), q = s.q; delete s.q; G.r.hand = s; G.hid = []; for (let j = 0; j < q; j++) { const k = any(N.KS); G.hid.push(k); G.r.hand[k]++; } } N.seal(G, rnd); act(G, a); v += play(G, 'ahead') ? 1 : 0; } return v; })[0]; }
};
function act(F, a) { if (a === 'run') return N.run(F, rnd); return N.resolve(F, a, rnd); }
function play(F, bot, st) { let i = 0; while (!F.over && i++ < 150) { const a = (F.now || 1) && bots[bot](F); if (st) { const ks = N.kinds(F.p.hand), sf = ks.filter(k => lose(F, k) === 0); st.turns++; if (sf.length) { st.sure++; if (a !== 'run' && lose(F, a) > 0) st.refused++; if (sf.some(k => N.isOpen(F, k))) st.gift++; } if (ks.every(k => lose(F, k) >= 1)) st.lost++; if (a === 'run') st.runs++; } N.seal(F, rnd); act(F, a); } return !!F.over && F.over.winner === 'p'; }
const sets = process.argv.slice(3).map(s => JSON.parse(s));
if (!sets.length) sets.push({ swords: 2 }, { swords: 2, road: 3 }, { swords: 2, grip: true }, { swords: 2, dark: true, road: 2 }, { swords: 3, both: 3 });
for (const o of sets) { console.log(JSON.stringify(o)); for (const b of (process.env.BOTS || 'random,safe,eager,norun,ahead,learner,smart').split(',')) { const m = b === 'smart' ? Math.min(n, 200) : n, st = { turns: 0, sure: 0, refused: 0, gift: 0, lost: 0, runs: 0 }; let w = 0; for (let i = 0; i < m; i++) w += play(N.start(Object.assign({ habits: N.habits(rnd), seen: process.env.KNOWN ? null : {} }, o), rnd), b, st) ? 1 : 0;
  const pc = x => (100 * x / st.turns).toFixed(0).padStart(3); console.log('  ' + b.padEnd(7) + ' wins ' + (100 * w / m).toFixed(0).padStart(3) + '  turns ' + (st.turns / m).toFixed(1).padStart(5) + '  sure ' + pc(st.sure) + '%, refused ' + (100 * st.refused / Math.max(1, st.sure)).toFixed(0) + '%, sure and hurts ' + pc(st.gift) + '%, lost whatever ' + pc(st.lost) + '%  runs ' + (st.runs / m).toFixed(1)); } }
