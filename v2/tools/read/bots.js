// Dev-only: simulated players for the "Know him" prototype. node v2/tools/read/bots.js [fights a line]
// A bot has eyes (how often it sees his body and the sign right), a hand (how often it still turns a falling blade, by how close he stands) and a head (what it knows of him).
'use strict';
require('../../src/read/read.rule.js');
const Q = globalThis.RIVAL.Read, N = +process.argv[2] || 4000, A = Q.ANSWER, LATE = [0.92, 0.8, 0.5, 0.1], rk = r => Q.KS[Math.floor(r() * 3)];
function saw(F, b, me, r) { return r() < me.body ? b.show : rk(r); }
const B = {
  'random button, before he moves': (F, b, me, r) => [rk(r), 'knew'],
  'random button, any time': (F, b, me, r) => [rk(r), ['knew', 'saw', 'late'][Math.floor(r() * 3)]],
  'one button': () => ['S', 'saw'],
  'always waits for the blade': (F, b, me, r) => [r() < LATE[F.near] ? A[b.real] : rk(r), 'late'],
  'always believes his body': (F, b, me, r) => [A[saw(F, b, me, r)], 'saw'],
  'always throws what he shows': (F, b, me, r) => [saw(F, b, me, r), 'saw'],
  'reads body and sign': (F, b, me, r) => { const s = saw(F, b, me, r), lie = r() < me.sign ? b.marks.includes(F.man.sign) : false; return [lie ? s : A[s], 'saw']; },
  // knows nothing at first; learns the sign from the times it was fooled, a habit from seeing it once, a trap from seeing him notice
  'learns him as it goes': (F, b, me, r) => {
    const m = me.m, h = m.h[b.sit]; if (h && !h.wise) return [A[h.k], 'knew'];
    const s = saw(F, b, me, r), known = m.sign.length === 1, lie = known ? r() < me.sign && b.marks.includes(m.sign[0]) : false;
    if (!known && b.marks.some(q => m.sign.includes(q)) && F.near < 2) return [r() < LATE[F.near] ? A[b.real] : rk(r), 'late'];
    return [lie ? s : A[s], 'saw'];
  }
};
function learn(m, res) {
  if (res.lie) m.sign = m.sign.filter(q => res.marks.includes(q)); else m.sign = m.sign.filter(q => !res.marks.includes(q));
  if (['cut', 'hit', 'aside'].includes(res.sit)) { m.h[res.sit] = { k: res.show, wise: res.lie || res.ev.includes('notice') || !!(m.h[res.sit] && m.h[res.sit].wise) }; if (res.ev.includes('drops')) delete m.h[res.sit]; }
  if (res.ev.includes('hurt')) m.h = {};
}
function line(name, me, tries) {
  const f = B[name], win = [], wh = { knew: 0, saw: 0, late: 0 }; let ex = 0, tot = 0; for (let t = 0; t < tries; t++) win.push(0);
  for (let i = 0; i < N; i++) {
    const man = Q.man(i * 7919 + 13), r = Q.rnd(i * 31 + 5); let sign = Q.SIGNS.slice(), first = {};
    for (let t = 0; t < tries; t++) {
      const F = Q.start(man, r), m = { sign, h: Object.assign({}, first) }; me.m = m;
      while (!F.over && F.n < 300) { const b = Q.begin(F), a = f(F, b, me, r), res = Q.answer(F, a[0], a[1]); wh[a[1]]++; if (!F.hurt && !first[res.sit] && !res.lie && ['cut', 'hit', 'aside'].includes(res.sit)) first[res.sit] = { k: res.show, wise: false }; learn(m, res); }
      sign = m.sign; if (F.over === 'p') win[t]++; ex += F.n; tot++;
    }
  }
  const s = wh.knew + wh.saw + wh.late;
  console.log(name.padEnd(34), win.map(w => String(Math.round(100 * w / N)).padStart(3)).join(' '), '  exchanges', (ex / tot).toFixed(1), '  knew/saw/late %', ['knew', 'saw', 'late'].map(k => Math.round(100 * wh[k] / s)).join('/'));
}
console.log('wins in 100, by meeting with the same man (1st, 2nd, 3rd, 4th)');
for (const [label, me] of [['sharp eyes', { body: 0.95, sign: 0.9 }], ['ordinary eyes', { body: 0.85, sign: 0.7 }]]) { console.log('-- ' + label); for (const k in B) line(k, Object.assign({}, me), /learns/.test(k) ? 4 : 1); }
