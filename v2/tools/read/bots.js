// Dev-only: simulated players for the "Know him" prototype. node v2/tools/read/bots.js [fights a line]
// A bot has eyes (body, sign: how often it sees them right), a hand (how often it still turns a falling blade, by how close he stands) and a memory (how often it recalls a habit it has seen).
'use strict';
require('../../src/read/read.rule.js');
const Q = globalThis.RIVAL.Read, C = Q.C, N = +process.argv[2] || 4000, A = Q.ANSWER, LATE = [0.92, 0.85, 0.75, 0.65], rk = r => Q.KS[Math.floor(r() * 3)];
const saw = (b, me, r) => r() < me.body ? b.show : rk(r), late = (F, b, r) => [r() < LATE[F.near] ? A[b.real] : rk(r), 'late'];
// by sight: the plain answer, or the blow he shows if the bot knows his sign (or suspects one it cannot rule out yet: then it waits for the blade while there is room)
function sight(F, b, me, r) { const s = saw(b, me, r), g = me.m.sign, lie = g.length === 1 && b.marks.includes(g[0]) && r() < me.sign, h = me.m.h[b.sit]; if (g.length > 1 && (h && h.wise || F.hurt || F.man.manner === 'crooked') && b.marks.some(q => g.includes(q)) && F.near < 2) return late(F, b, r); return [lie ? s : A[s], 'saw']; }
function recall(me, b, r) { const h = me.m.h[b.sit]; return h && r() < me.mem ? h : null; }
const B = {
  'random button, before he moves': (F, b, me, r) => [rk(r), 'knew'],
  'one button': (F, b) => ['S', b.close ? 'knew' : 'saw'],
  'always waits for the blade': (F, b, me, r) => late(F, b, r),
  'watches, guesses up close': (F, b, me, r) => b.close ? [rk(r), 'knew'] : sight(F, b, me, r),
  'watches, waits for the blade close': (F, b, me, r) => b.close ? late(F, b, r) : sight(F, b, me, r),
  'watches, uses memory only up close': (F, b, me, r) => { if (!b.close) return sight(F, b, me, r); const h = recall(me, b, r); return h ? [A[h.k], 'knew'] : late(F, b, r); },
  'goes early on any habit it recalls': (F, b, me, r) => { const h = recall(me, b, r); return h ? [A[h.k], 'knew'] : b.close ? late(F, b, r) : sight(F, b, me, r); },
  'goes early, wary once he noticed': (F, b, me, r) => { const h = recall(me, b, r); return h && (b.close || !h.wise) ? [A[h.k], 'knew'] : b.close ? late(F, b, r) : sight(F, b, me, r); }
};
function learn(m, res) {
  m.sign = m.sign.filter(q => res.marks.includes(q) === res.lie || (!res.lie && !res.marks.includes(q)));
  if (Q.SITS.includes(res.sit)) { const o = m.h[res.sit]; m.h[res.sit] = { k: res.show, wise: res.ev.includes('notice') || !!(o && o.wise) }; if (res.ev.includes('drops')) delete m.h[res.sit]; }
  if (res.ev.includes('hurt')) m.h = {};
}
function line(name, me, tries) {
  const win = Array(tries).fill(0), wh = { knew: 0, saw: 0, late: 0 }; let ex = 0, tot = 0, left = 0, wins = 0;
  for (let i = 0; i < N; i++) {
    const man = Q.man(i * 7919 + 13, me.manner), r = Q.rnd(i * 31 + 5); let sign = Q.SIGNS.slice();
    for (let t = 0; t < tries; t++) {
      const F = Q.start(man, r), m = me.m = { sign, h: {} };
      while (!F.over && F.n < 300) { const b = Q.begin(F), a = B[name](F, b, me, r), res = Q.answer(F, a[0], a[1]); wh[a[1]]++; learn(m, res); }
      sign = m.sign; if (F.over === 'p') { win[t]++; wins++; left += F.p; } ex += F.n; tot++;
    }
  }
  const s = wh.knew + wh.saw + wh.late; console.log(name.padEnd(36), win.map(w => String(Math.round(100 * w / N)).padStart(3)).join(' '), ' exchanges', (ex / tot).toFixed(1), ' left', wins ? (left / wins).toFixed(1) : '-', ' knew/saw/late %', ['knew', 'saw', 'late'].map(k => Math.round(100 * wh[k] / s)).join('/'));
}
console.log('wins in 100, 1st and 2nd meeting with the same man (the 2nd time it knows his sign). Eyes, hand and memory of an ordinary player');
for (const manner of ['', ...Q.MANNERS]) { console.log('-- ' + (manner || 'plain')); for (const k in B) line(k, { body: 0.9, sign: 0.75, mem: 0.75, manner }, 2); }
