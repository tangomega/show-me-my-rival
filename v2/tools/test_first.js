// The slow beginning (v2/src/night/first.rule.js) on many seeds: nothing counts before it has been shown, and one thing at a time. node v2/tools/test_first.js [seeds]
'use strict';
const fs = require('fs'), path = require('path'), src = path.join(__dirname, '../src'); require(src + '/night/first.rule.js'); require(src + '/night/path.rule.js');
fs.readdirSync(src + '/rooms').filter(f => f.endsWith('_door.js')).forEach(f => require(path.join(src, 'rooms', f)));
const R = globalThis.RIVAL, A = R.Path, Q1 = R.First, L = Q1.L, n = +process.argv[2] || 2000; let bad = 0, all = 0; const ok = (c, s) => { all++; if (!c && bad++ < 20) console.log('WRONG: ' + s); };
const SHUT = ['ice', 'hoist', 'cloister', 'bones', 'sleeper', 'draught', 'organ', 'fever', 'oath', 'leak'], DD = ['break', 'letup', 'betray'], cp = o => JSON.parse(JSON.stringify(o));
for (const shut of [SHUT, SHUT.filter(r => r !== 'ice' && r !== 'oath')]) {
  A.shut = {}; shut.forEach(r => { A.shut[r] = true; }); const met = {};
  for (let s = 1; s <= n; s++) for (const night of [1, 2, 3]) {
    const g = A.rng(s * 31 + night), S = { slow: true, night, P: A.build(s * 7919 + night, night === 1) }, P = S.P, deeds = [], seen = []; let last = -1;
    while (A.doors(P).length) {
      const v = P.lvl = Q1.level(S), d = A.doors(P), k = d[g() < 0.5 ? 0 : 1], [a, b] = d.map(z => P.nodes[z]), o = A.offer(P, k); ok(v === L.ALL || v === last + 1 || last < 0 && v === (night - 1) * 6, 'one step at a time'); last = v;
      if (night === 1) {
        if (P.way.length === 0) ok(a.room === 'nave' && b.room === 'nave', 'it begins in the Nave'); else ok(a.room !== b.room, 'two rooms: ' + a.room); ok(!A.shut[a.room] && !A.shut[b.room], 'no shut room'); ok(P.way.length > 2 || ['oath', 'quarry', 'scales'].every(r => r !== a.room && r !== b.room), 'the hard ones come later');
        ok(!o.tw.length && !o.night && !o.trophy && !o.grows && !o.slip && o.d === 1, 'no danger yet'); ok(A.pull(cp(P), 'break') === null, 'the floor lies still'); met[P.nodes[k].room] = (met[P.nodes[k].room] || 0) + 1;
        if (g() < 0.3) { const q = cp(P); A.fall(q); ok(JSON.stringify(A.offer(q, k)) === JSON.stringify(o), 'a fall changes nothing'); }
      } else ok(o.tw.length || A.part(P.nodes[k].room) === P.nodes[k].d, 'danger is on');
      ok(!!o.mine === v >= L.THING && !!o.his === v >= L.HIS, 'things when they are told'); ok(o.bag.p.length === 0 || v >= L.THING, 'nothing in your hands before'); ok(o.bag.r.length === 0 || v >= L.HIS, 'nor in his'); if (o.mine && o.his) { ok(o.mine !== o.his, 'two different things ' + v + ' ' + a.room + ' ' + b.room); ok([a, b].every(z => !A.says(z.room, o.mine, 1)[1]), 'of use: ' + o.mine + ' in ' + a.room + ' ' + b.room); }
      if (v < L.STAYS) ok(!P.keep.p.length && !P.keep.r.length && !P.stay.length, 'nothing lasts yet'); if (v < L.ALL) ok(!o.slip && !o.trophy && !o.grows, 'no way past, no trophy yet'); if (v < L.FLOOR) ok(A.leans(P, 'break', k) === null, 'the floor lies still');
      A.won(P, k); const e = DD[g() * 3 | 0]; deeds.push(e); A.pull(P, e); seen.push(P.nodes[k].room);
    }
    ok(new Set(seen).size === 6, 'no room twice: ' + seen); ok(['hunt', 'duel', 'liar'].includes(Q1.who(deeds)), 'somebody waits');
  }
  console.log((23 - shut.length) + ' rooms open; first nights went through ' + Object.entries(met).sort((a, b) => b[1] - a[1]).map(q => q[0] + ' ' + Math.round(q[1] / n * 100) + '%').join(', '));
}
for (const l of Object.values(Q1.NEW).concat(Object.values(Q1.ROOM), Object.values(Q1.WATCH))) ok(l.length <= 3 && l.join(' ').split(' ').length <= 30, 'short enough: ' + l[0]);
ok(Q1.level({ night: 1, P: null }) === L.ALL, 'an old save has everything'); console.log(bad ? bad + ' of ' + all + ' wrong' : 'the slow beginning: all ' + all + ' right'); process.exit(bad ? 1 : 0);
