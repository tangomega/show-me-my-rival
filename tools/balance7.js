// SHOW ME MY RIVAL - win rates of the seventh fight on its own.
//
//   node tools/balance7.js [--n 300] [--chains 3] [--jobs 3] [--bots a,b] [--only own,form,wheel,lead,open] [--cache file] [--set k=v ...]
//
// Every bot first plays whole runs with tools/sim.js, and the state in which it reaches duel 7 (health, boons, the brain that
// has watched it) is kept. The seventh fight is then played --n times per chain from those arrivals: as the run made it
// ("own"), with each pair of middle movements, with each wheel, with each opening. So a rule is measured on the fight, not on
// who gets there, and a change of R.Altar.TUNE (--set T.x=...) is compared on the same arrivals (--cache keeps them).
// Same options, same numbers: nothing here is random. Read BALANCE.md 8c for the targets.
'use strict';
const fs = require('fs');
const sim = require('./sim.js');
const A = { n: 300, chains: 3, jobs: 3, bots: ['planner', 'reader', 'adaptive', 'mixer', 'uniform', 'habit'], only: ['own', 'form', 'wheel', 'lead'], cache: null, set: [] };
for (let i = 2; i < process.argv.length; i++) {
  const k = process.argv[i].replace(/^--/, ''), v = process.argv[++i];
  if (!(k in A) || v === undefined) { console.error('balance7: unknown or empty option ' + k); process.exit(2); }
  if (k === 'set') A.set.push(v); else A[k] = Array.isArray(A[k]) ? v.split(',') : typeof A[k] === 'number' ? +v : v;
}
const M = [2, 3, 5, 6, 7], PAIRS = [];
M.forEach(a => M.forEach(b => { if (a < b) PAIRS.push([a, b]); }));
const WHEELS = ['SSSSSS', 'GGGGGG', 'FFFFFF', 'BBBBBB', 'SGFSGF', 'SSSSGF', 'BBSSGF'], LEADS = ['S', 'G', 'F', 'even'];
const pct = (w, n) => n ? (100 * w / n).toFixed(1).padStart(6) : '     -';

async function main() {
  let from = A.cache && fs.existsSync(A.cache) ? JSON.parse(fs.readFileSync(A.cache, 'utf8')) : null;
  if (!from) {
    const jobs = [];
    for (const bot of A.bots) for (let c = 0; c < A.chains; c++) jobs.push({ bot, tag: bot, idx: jobs.length, seed: 7000 + c, runs: { uniform: 700, mixer: 600, habit: 500 }[bot] || 220, arrivals: 80, unlocks: 'all', boss: 'unmasked', noTiming: true });
    from = {};
    (await sim.runJobs(jobs, A.jobs, [])).forEach(r => { (from[r.tag] = from[r.tag] || []).push(r.arrivals); });
    if (A.cache) fs.writeFileSync(A.cache, JSON.stringify(from));
  }
  A.bots.forEach(b => { if (!from[b]) from[b] = from.adaptive; });                    // a bot of this fight only (cover) arrives as the adaptive one
  console.log('arrivals: ' + A.bots.map(b => b + ' ' + from[b].reduce((n, x) => n + x.length, 0)).join(', ') + (A.set.length ? '   set ' + A.set.join(' ') : ''));
  const rows = [];
  if (A.only.includes('own')) rows.push(['own', {}]);
  if (A.only.includes('form')) PAIRS.forEach((p, i) => rows.push(['form ' + p.join(','), { form: [1].concat(i % 2 ? p.slice().reverse() : p, 4) }]));
  if (A.only.includes('wheel')) WHEELS.forEach(w => rows.push(['wheel ' + w, { wheel: w.split('') }]));
  if (A.only.includes('lead')) LEADS.forEach(l => rows.push(['lead ' + l, { lead: l }]));
  if (A.only.includes('open')) [1, 8].forEach(o => rows.push(['open ' + o, { form: [o, 5, 6, 4] }]));       // the altar and the six from the same arrivals, the same fight after them
  const jobs = [];
  rows.forEach(([tag, o]) => A.bots.forEach(bot => { for (let c = 0; c < A.chains; c++) if (from[bot][c].length) jobs.push(Object.assign({ bot, tag: tag + '|' + bot, idx: jobs.length, seed: 9000 + c, runs: A.n, from: from[bot][c], unlocks: 'all', boss: 'unmasked', noTiming: true }, o)); }));
  const by = {};
  (await sim.runJobs(jobs, A.jobs, A.set)).forEach(r => { by[r.tag] = by[r.tag] ? sim.merge(by[r.tag], r.stats) : r.stats; });
  console.log('fight won %'.padEnd(16) + A.bots.map(b => b.padStart(9)).join(''));
  for (const [tag] of rows) console.log(tag.padEnd(16) + A.bots.map(b => { const s = by[tag + '|' + b]; return s ? '   ' + pct(s.wins, s.runs) : '        -'; }).join(''));
  if (A.only.includes('open')) for (const o of [1, 8]) {
    const c = f => A.bots.map(b => { const m = by['open ' + o + '|' + b]; return m && m.mvt[o] ? String(f(m.mvt[o], m)).padStart(9) : '        -'; }).join(''), t = 'opening ' + o + ': ', h = (x, p) => sim.quantile(x, p);
    console.log((t + 'won %').padEnd(28) + c(m => (100 * m.w / m.n).toFixed(1)));
    console.log((t + 'turns, mean').padEnd(28) + c(m => (m.t / m.n).toFixed(1)));
    console.log((t + 'turns of wins').padEnd(28) + c(m => [0.1, 0.5, 0.9].map(q => h(m.hist, q)).join('/')));
    console.log((t + '% of wins by posture').padEnd(28) + c(m => Math.round(100 * m.poise / m.w)));
    console.log((t + 'health lost').padEnd(28) + c(m => (m.dmgP / m.n).toFixed(1)));
    console.log((t + 'health of the next').padEnd(28) + c((m, s) => { const x = s.hp7[2], n = x.reduce((a, b) => a + b, 0); return n ? (x.reduce((a, b, i) => a + b * i, 0) / n).toFixed(1) : '-'; }));
  }
  if (A.only.includes('own')) {
    console.log('\nas the run made it: movement won %, mean turns (movement id: ' + A.bots.join(' / ') + ')');
    for (let id = 1; id <= 8; id++) console.log(('  ' + id).padEnd(16) + A.bots.map(b => { const m = by['own|' + b].mvt[id]; return m ? '   ' + pct(m.w, m.n) : '        -'; }).join('') + '   turns' + A.bots.map(b => { const m = by['own|' + b].mvt[id]; return m ? ' ' + (m.t / m.n).toFixed(1) : ' -'; }).join(''));
    const q = (h, p) => sim.quantile(h, p), cell = h => q(h, 0.1) + '/' + q(h, 0.5) + '/' + q(h, 0.9);
    console.log('\nexchanges of the movements won, p10/p50/p90');
    for (let id = 1; id <= 8; id++) console.log(('  ' + id).padEnd(16) + A.bots.map(b => { const m = by['own|' + b].mvt[id]; return (m ? cell(m.hist) : '-').padStart(9); }).join('') + (id === 5 ? '   the bell fell in ' + A.bots.map(b => { const m = by['own|' + b].mvt[id]; return m ? Math.round(100 * m.rang / m.n) : '-'; }).join(' ') + ' %' : ''));
    console.log('health as each movement starts, mean (p10/p50/p90)');
    for (let k = 1; k <= 4; k++) console.log(('  place ' + k).padEnd(12) + A.bots.map(b => { const h = by['own|' + b].hp7[k], n = h.reduce((s, x) => s + x, 0); return ((h.reduce((s, x, i) => s + x * i, 0) / n).toFixed(1) + ' (' + cell(h) + ')').padStart(17); }).join(''));
    console.log('ended by posture / rule held him, % of each movement (id 1..8): ' + ['adaptive', 'mixer'].filter(b => A.bots.includes(b)).map(b => b + ' ' + [1, 2, 3, 4, 5, 6, 7, 8].map(i => { const m = by['own|' + b].mvt[i]; return m ? Math.round(100 * m.poise / m.n) + '/' + Math.round(100 * m.held / m.n) : '-'; }).join(' ')).join(' | '));
    console.log('health one exchange took, %: ' + A.bots.map(b => { const h = by['own|' + b].hit7, n = h.reduce((s, x) => s + x, 0); return b + ' ' + h.map((x, i) => x ? i + ':' + (100 * x / n).toFixed(0) : '').filter(x => x).join(' '); }).join(' | '));
    console.log('ended by posture / rule held him / you staggered, per movement: ' + A.bots.map(b => { let n = 0, p = 0, h = 0, s = 0; const v = by['own|' + b].mvt; for (const i in v) { n += v[i].n; p += v[i].poise; h += v[i].held; s += v[i].stagger; } return b + ' ' + [p, h, s].map(x => (x / n).toFixed(2)).join(' '); }).join(' | '));
    console.log('habits per fight: seen, named, won: ' + A.bots.map(b => { const s = by['own|' + b], h = s.hab; return b + ' ' + [h.n, h.named, h.won].map(x => (x / s.runs).toFixed(1)).join(' '); }).join(' | '));
    console.log('turns, whole fight'.padEnd(20) + A.bots.map(b => { const h = by['own|' + b].fightHist; return b + ' ' + (h.reduce((s, x, i) => s + x * i, 0) / h.reduce((s, x) => s + x, 0)).toFixed(1); }).join(', '));
    console.log('drawn forms'.padEnd(20) + A.bots.map(b => { const f = by['own|' + b].form, n = {}; let t = 0; for (const k in f) { t += f[k].n; k.split(',').forEach(x => { n[x] = (n[x] || 0) + f[k].n; }); } return b + ' ' + M.map(x => x + ':' + Math.round(100 * (n[x] || 0) / t)).join(' '); }).join(' | '));
  }
}
main().catch(e => { console.error(e); process.exit(1); });
