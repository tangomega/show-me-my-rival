// The Duel read from his body, played by bots: node v2/tools/watch/duel_bots.js [fights]
// react: seconds from the moment something is there to the press (sd: how much it varies); miss: how often the eyes are wrong; wait: 'hips' answers at once, 'foot' waits for his foot
'use strict';
const path = require('path'), src = path.resolve(__dirname, '../../src'); globalThis.RIVAL = {};
require(path.join(src, 'watch/watch.rule.js')); require(path.join(src, 'duelwatch/duelw_a.rule.js'));
const R = globalThis.RIVAL, W = R.Watch, X = R.DuelWatch, N = +process.argv[2] || 1500, KS = W.KS;
const BOTS = { sharp: { react: 0.38, sd: 0.05, miss: 0.03 }, practised: { react: 0.46, sd: 0.07, miss: 0.08 }, ordinary: { react: 0.54, sd: 0.1, miss: 0.18 }, slow: { react: 0.68, sd: 0.12, miss: 0.2 }, 'waits for the foot': { react: 0.3, sd: 0.06, miss: 0.08, foot: 1 }, 'always guard': { fix: 'G', react: 0.2, sd: 0.02 }, 'any button': { any: 1, react: 0.2, sd: 0.1 }, 'beats the card': { card: 1, react: 0.1, sd: 0.02 } };
function gauss(d) { return Math.sqrt(-2 * Math.log(1 - d())) * Math.cos(6.283 * d()); }
function choose(B, real, F, d) { if (B.fix) return B.fix; if (B.any) return KS[Math.floor(d() * 3)]; if (B.card) return F.read.k ? W.ANSWER[W.ANSWER[F.read.k]] : KS[Math.floor(d() * 3)]; let k = W.ANSWER[real]; if (d() < B.miss) k = KS.filter(q => q !== k)[Math.floor(d() * 2)]; return k; }
function fight(i, B, d) {
  const F = X.start(i, {}); let sec = 0, n = 0; const log = { hips: 0, foot: 0, blow: 0, none: 0 };
  while (!F.over && n++ < 400) {
    const P = X.pass(F, d); let r;
    do {
      const seen = B.foot ? null : 0.2;                                       // his hips have to be a little on the way before anybody can see them
      let q = null, t; if (P.kind === 'yours' || P.kind === 'either') { q = X.stance(F, d, P.kind === 'either' ? X.HOURS[i].rest[0] + 3.6 * d() : 0); }
      const can = q ? q.l.filter((s, j) => s.d + X.C.move > B.react + X.C.reach + 0.12 || B.fix || B.any || B.card) : [];
      if (q && can.length && (P.kind === 'yours' || d() < 0.5)) { const s = can[Math.floor(d() * Math.min(2, can.length))]; t = s.t + 0.12 + Math.max(0.17, B.react + B.sd * gauss(d)); r = X.throw(F, q, choose(B, s.k, F, d), t); sec += t + 4; }
      else if (P.kind === 'yours') { sec += q.end; break; }
      else { const b = X.blow(F, d); t = (B.foot ? b.plant : seen * b.s) + Math.max(0.12, B.react + B.sd * gauss(d)); r = X.answer(F, b, t < b.hit ? choose(B, b.real, F, d) : null, t); log[r.when]++; sec += b.rest + Math.min(t, b.hit) + (r.left ? 0.5 : 4.5); }
      if (F.open) X.mercy(F, false);
    } while (r.left && !F.over && r.won === 'p');
  }
  return { won: F.over && F.over.winner === 'p', sec, n, log };
}
for (const name in BOTS) { const out = []; for (let i = 0; i < 4; i++) { let w = 0, s = 0, l = [0, 0, 0, 0]; for (let j = 0; j < N; j++) { const r = fight(i, BOTS[name], W.rnd(j * 7919 + i)); w += r.won; s += r.sec; ['hips', 'foot', 'blow', 'none'].forEach((k, q) => { l[q] += r.log[k]; }); } const all = l.reduce((a, b) => a + b) || 1; out.push(String(Math.round(w / N * 100)).padStart(3) + '% ' + String(Math.round(s / N)).padStart(3) + 's ' + l.map(v => Math.round(v / all * 100)).join('/').padEnd(12)); } console.log(name.padEnd(20) + out.join('  ')); }
