// Dev-only: is everything where it should be? Plays every blow of the fortress' fights in the real page and measures the two bodies in every picture.
//   node v2/tools/night/placed.js page=/tmp/x/night.html out=/tmp/x/placed [rooms=kiln,bell] [part=moves|ends|all]        and the Hunt: page=v2/hunt.html hunt=1 [rooms=road,city]
// Writes <out>/found.json and prints one line for each thing found:
//   slide   a foot that stands on the floor moves over it (units, clip)         float   nobody is in the air, and nothing of the body touches the floor (units, pictures)
//   sunk    pixels under the floor        pop    the hips are somewhere else in the next picture        miss   the picture of the hit, and the bodies (blade and all) do not touch (units between them)
//   merge   the smaller body lies inside the other for longer than a moment (percent, pictures)
// A thing found is a place to look at (script.js with the same blow and sheets: true), not yet a fault: rooms have tables, ropes, ice and water, and throws need a grip.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), A = {}; process.argv.slice(2).forEach(s => { const i = s.indexOf('='); A[s.slice(0, i)] = s.slice(i + 1); });
const out = A.out || '/tmp/placed', page = path.resolve(A.page || path.join(__dirname, '../../night.html')), LOSES = { S: 'F', F: 'G', G: 'S' }, OPEN = /^(skid|dash|hit|stagger|launch|tumble|slam|death|kneel|slide)/;
fs.mkdirSync(out, { recursive: true });
function list() {
  const f = path.join(out, 'list.js'); fs.writeFileSync(f, `const pw=require(${JSON.stringify(cp.execSync('npm root -g').toString().trim() + '/playwright')});(async()=>{const b=await pw.chromium.launch(),p=await b.newPage();await p.goto('file://'+process.argv[2]);await p.waitForTimeout(500);console.log(JSON.stringify(await p.evaluate(()=>{const o={};for(const n in RIVAL.Classic.sets)o[n]=(RIVAL.Classic.sets[n].moves||[]).map(m=>[m.cell,m.id,m.who,m.last]);if(RIVAL.Pale)o.pale=RIVAL.Pale.all.map(q=>[q.m.cell,q.m.id,q.m.who,q.m.last,q.forms]);return o;})));await b.close();})();`);
  return JSON.parse(cp.execFileSync('node', [f, page]).toString());
}
function blow(m) { const c = m[0], same = c.length > 1; return same ? c[0] + '>' + c[1] + ' ' + m[1] : m[2] === 'r' ? LOSES[c] + '>' + c + ' ' + m[1] : c + '>' + LOSES[c] + ' ' + m[1]; }
function judge(log, room) {
  const F = [], P = log.probe || []; let run = {};
  function say(kind, id, k, v, more) { F.push({ room, id, kind, k, v: Math.round(v * 10) / 10, more: more || '' }); }
  function end(key) { const r = run[key]; if (!r) return; delete run[key]; if (r.kind === 'slide' ? r.v > 7 : r.kind === 'float' ? r.n > 7 : r.kind === 'sunk' ? r.n > 5 : r.n > 22) say(r.kind, r.id, r.k, r.v, r.more + ' ' + r.n + 'x'); }
  function on(key, yes, q, id, v, more, sum) { let r = run[key]; if (!yes || r && (r.id !== id || r.more !== more)) { end(key); r = null; } if (!yes) return; if (!r) r = run[key] = { kind: q.kind, id, k: q.k, v: 0, n: 0, more }; r.n++; r.v = sum ? r.v + v : Math.max(r.v, v); }
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i]; if (b.k !== a.k + 1) { Object.keys(run).forEach(end); continue; }
    for (const w of ['p', 'r']) {
      const u = a[w], q = b[w]; if (!u || !q) { ['slide1', 'slide2', 'float', 'sunk'].forEach(n => end(w + n)); continue; }
      const still = !q.air && !u.air, name = w + ' ' + q.c;
      for (const f of [1, 2]) { const s = u['f' + f], t = q['f' + f], d = Math.abs(t[0] - s[0]), ground = still && !q.sk && !q.gl && u.f === q.f && u.c === q.c && Math.abs(t[1]) < 0.8 && Math.abs(s[1]) < 0.8 && !OPEN.test(q.c); on(w + 'slide' + f, ground && d > 0.45 && d < 12, { kind: 'slide', k: b.k }, b.id, d, name, true); }
      on(w + 'float', still && !q.sink && q.low !== undefined && q.low < -2.5, { kind: 'float', k: b.k }, b.id, -q.low, name);
      on(w + 'sunk', !q.sink && q.low > 3, { kind: 'sunk', k: b.k }, b.id, q.low, name);
      const o = i > 1 && P[i - 2].k === a.k - 1 && P[i - 2][w], n = P[i + 1] && P[i + 1].k === b.k + 1 && P[i + 1][w];      // a jump: this step is far longer than the one before and the one after
      if (o && n && b.t > 0.05 && a.t > 0.05) for (const g of [['', q => [q.x, q.y], 9], ['hips ', q => [q.h[0] - q.x, q.h[1] - q.y], 9]]) { const S = (m, l) => Math.hypot(g[1](m)[0] - g[1](l)[0], g[1](m)[1] - g[1](l)[1]), d = S(q, u); if (d > g[2] && d > 2.6 * S(u, o) + 2 && d > 2.6 * S(n, q) + 2) say('pop', b.id, b.k, d, g[0] + w + ' ' + u.c + '>' + q.c); }
    }
    if (b.hit && b.gap > 2 && b.img) fs.writeFileSync(path.join(out, 'miss_' + room + '_' + b.id.replace(/\W/g, '-') + '_' + b.k + '.jpg'), Buffer.from(b.img.split(',')[1], 'base64'));
    if (b.hit && b.gap > 2) say('miss', b.id, b.k, b.gap, 'on ' + b.hit + ' ' + (b.p ? b.p.c : '') + '/' + (b.r ? b.r.c : '') + (b.fx ? ' things ' + b.fx : ''));
    on('merge', b.ov > 45, { kind: 'merge', k: b.k }, b.id, b.ov || 0, '');
  }
  Object.keys(run).forEach(end); return F;
}
// the five stages of the Hunt, through film_thehunt.js
function hunt(L, jobs) {
  ['road', 'city', 'hands', 'dark', 'turn'].forEach((r, i) => { if (A.rooms && !A.rooms.split(',').includes(r)) return; const M = L['h_' + r]; for (let k = 0; k < M.length; k += 8) { const m = M.slice(k, k + 8); jobs.push([r, 'm' + k, { hunt: ['page=' + page, 'stage=' + (i + 1), 'quick=1', 'probe=1', 'every=99999', 'to=120', 'set={"hp":99,"swords":9}', 'play=' + m.map(q => blow(q).slice(0, 3).replace('>', '')).join(','), 'want=' + m.map(q => q[1]).join(',')] }]); } });
}
async function main() {
  const L = list(), want = A.rooms ? A.rooms.split(',') : A.hunt ? [] : Object.keys(L).filter(n => /^f_|^n_nave/.test(n) && L[n].length).map(n => n.slice(2)), jobs = [];
  if (A.hunt) hunt(L, jobs); else for (const r of want) {
    if (r === 'cruel') { for (let f = 1; f < 6; f++) { const M = (L.pale || []).filter(m => !m[3] && (m[4] === '*' ? f === 1 : m[4][0] === String(f))); if (M.length) jobs.push([r, 'f' + f, { page, room: r, form: f, hp: [60, 60], lab: true, view: '360x640', cap: 0, think: 24, probe: path.join(__dirname, 'placed_probe.js'), blows: M.map(blow), after: 1 }]); } continue; }      // five bodies, each with moves of its own
    const M = L['f_' + r] || L['n_' + r] || [], base = { page, room: r, hp: [60, 60], lab: true, view: '360x640', cap: 0, think: 24, probe: path.join(__dirname, 'placed_probe.js') }, n = M.filter(m => !m[3]), z = M.filter(m => m[3]);
    if (A.part !== 'ends') for (let i = 0; i < n.length; i += 14) jobs.push([r, 'm' + i, Object.assign({}, base, { blows: n.slice(i, i + 14).map(blow), after: 1 })]);
    if (A.part === 'ends' || A.part === 'all') z.forEach((m, i) => jobs.push([r, 'z' + i, Object.assign({}, base, { blows: [blow(m)], low: 0, deed: ['break', 'letup', 'betray'][i % 3], after: 14, text: 60 })]));
  }
  let all = [], next = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (next < jobs.length) {
    const [r, n, j] = jobs[next++], dir = path.join(out, r + '_' + n); j.out = dir; fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(dir + '/job.json', JSON.stringify(j));
    await new Promise(ok => cp.execFile('node', j.hunt ? [path.join(__dirname, '../film_thehunt.js'), 'out=' + dir + '/log.png'].concat(j.hunt) : [path.join(__dirname, 'script.js'), dir + '/job.json'], { maxBuffer: 1e8, timeout: 280000 }, (e, so, se) => { fs.writeFileSync(dir + '/said.txt', so + se + (e ? '\n' + e.message : '')); try { const l = JSON.parse(fs.readFileSync(dir + '/log.json', 'utf8')); all = all.concat(judge(l, r)); if (/ILLEGAL/.test(so) || !/(ok|none)\s*$/.test(so)) console.log('!! ' + r + ' ' + n + ' ' + (so.match(/ILLEGAL[^"]*/) || [''])[0] + so.slice(-300)); } catch (x) { console.log('!! ' + r + ' ' + n + ' ' + x.message); } ok(); }));
  } }));
  fs.writeFileSync(out + '/found.json', JSON.stringify(all)); const S = {}; all.forEach(f => { const k = [f.room, f.id, f.kind, f.more.replace(/ \d+x$/, '')].join(' | '); if (!S[k] || S[k].v < f.v) S[k] = f; });
  if (!A.quiet) Object.keys(S).sort().forEach(k => console.log(k + ' | ' + S[k].v + ' @' + S[k].k + ' ' + (S[k].more.match(/\d+x$/) || '')));
}
if (A.judge) { fs.readdirSync(out).forEach(d => { try { judge(JSON.parse(fs.readFileSync(path.join(out, d, 'log.json'), 'utf8')), d).forEach(f => console.log(f.room, f.id, f.kind, f.more, f.v, '@' + f.k)); } catch (e) { /* not a run */ } }); } else main();
