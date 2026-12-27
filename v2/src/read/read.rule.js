// SHOW ME MY RIVAL 2.0 - prototype "Know him": a fight won by reading the man, not by counting blows. Pure rule, no drawing, no clock (the scene owns time).
//   Nothing is counted and nothing is spent. He begins a blow; you answer once, with STRIKE, GUARD or FEINT, whenever you like. The sooner, the deeper:
//     'knew'  before he has moved            your blow cuts 5, a wrong one costs you 5
//     'saw'   while his body gives it away   3, a wrong one costs 4
//     'late'  the blade is already coming    you only turn it aside (0) and he comes a step closer; a wrong one costs 3, and so does no answer at all
//   The same blow as his: he is the stronger one. You lose 2, he comes a step closer. A blow that lands, his or yours, throws you apart again (near = 0).
//   He lies: his body shows one blow, another falls, always the one that beats the plain answer to what he showed. So the answer to a lie is the blow he shows.
//   WHO HE IS (R.Read.man, drawn from a seed; the same seed is the same man):
//     habit   what he begins after your cut, after his hit, after you turned him aside. Always so, until he notices
//     sign    the one thing his body does whenever he lies and never when he does not: 'look' | 'foot' | 'hand'. The other two mean nothing
//     wits 0..2      how soon he notices that you punish a habit (notice: the chance the first and the second time)
//     crooked 0..2   how often he lies once he has noticed (trap)          patience 0..2   how long he stands before he moves (the scene's business)
//   HIS MIND: he keeps what works and drops what does not. Cut him for a habit and sooner or later he notices (he shows it: ev 'notice'); from then on
//   he may make a trap of it, a lie, or trust that you expect one and do it straight. Beaten there once more he drops it and takes up something new in that place. Half dead he fights another way: every habit is new.
(function (R) {
  'use strict';
  var KS = ['S', 'G', 'F'], ANSWER = { S: 'G', G: 'F', F: 'S' }, SITS = ['cut', 'hit', 'aside'], SIGNS = ['look', 'foot', 'hand'];     // ANSWER[k]: what beats k
  var C = { hp: 16, hpR: 40, win: { knew: 5, saw: 3, late: 0 }, lose: { knew: 5, saw: 4, late: 3, none: 3 }, clash: 2, near: 3, lie: 0.35, decoy: 0.35 };
  function rnd(seed) { var a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pick(r, l) { return l[Math.floor(r() * l.length)]; }
  function other(r, k) { return pick(r, KS.filter(function (q) { return q !== k; })); }
  function habits(r, old) { var h = {}, i, q; do { for (i = 0; i < 3; i++) { q = SITS[i]; h[q] = { k: old ? other(r, old[q].k) : pick(r, KS), beaten: 0, wise: false }; } } while (h.cut.k === h.hit.k && h.hit.k === h.aside.k); return h; }
  // The man: what is the same every time you meet him
  function man(seed) { var r = rnd(seed), a = habits(r), b = habits(r, a), m = { seed: seed, sign: pick(r, SIGNS), first: {}, second: {} }; SITS.forEach(function (q) { m.first[q] = a[q].k; m.second[q] = b[q].k; }); m.wits = Math.floor(r() * 3); m.crooked = Math.floor(r() * 3); m.patience = Math.floor(r() * 3); m.notice = [[0.2, 0.6], [0.4, 1], [0.7, 1]][m.wits]; m.trap = [0.4, 0.6, 0.8][m.crooked]; return m; }
  function wear(set) { var h = {}; SITS.forEach(function (q) { h[q] = { k: set[q], beaten: 0, wise: false }; }); return h; }
  // draw: a function 0..1 for this fight only
  function start(m, draw) { return { man: m, p: C.hp, r: C.hpR, near: 0, sit: 'open', habit: wear(m.first), hurt: false, n: 0, now: null, over: null, draw: draw || Math.random }; }
  // His next blow: { show, real, lie, marks: [signs seen on him], sit }
  function begin(F) {
    var d = F.draw, h = F.habit[F.sit], k = h ? h.k : pick(d, KS), lie = h ? h.wise && d() < F.man.trap : F.sit !== 'open' && d() < C.lie, marks = [], o;
    if (lie) marks.push(F.man.sign); if (d() < C.decoy) { o = pick(d, SIGNS.filter(function (q) { return q !== F.man.sign; })); marks.push(o); }
    F.n++; return (F.now = { show: k, lie: lie, real: lie ? ANSWER[ANSWER[k]] : k, marks: marks, sit: F.sit });
  }
  // k: 'S' | 'G' | 'F' | null (no answer), when: 'knew' | 'saw' | 'late'
  function answer(F, k, when) {
    var b = F.now, h = F.habit[b.sit], ev = [], res = { k: k, when: when, show: b.show, real: b.real, lie: b.lie, marks: b.marks, sit: b.sit, won: null, dmg: 0, ev: ev };
    if (k && ANSWER[b.real] === k) {
      res.won = 'p'; res.dmg = C.win[when]; F.r -= res.dmg;
      if (when === 'late') { F.near = Math.min(C.near, F.near + 1); F.sit = 'aside'; ev.push('aside'); }
      else {
        F.near = 0; F.sit = 'cut';
        if (h && h.wise) { F.habit[b.sit] = { k: other(F.draw, h.k), beaten: 0, wise: false }; ev.push('drops'); }
        else if (h && F.draw() < F.man.notice[Math.min(1, h.beaten++)]) { h.wise = true; ev.push('notice'); }
      }
    } else if (k && k === b.real) { res.won = null; res.dmg = C.clash; F.p -= C.clash; F.near = Math.min(C.near, F.near + 1); F.sit = 'clash'; ev.push('clash'); }
    else { res.won = 'r'; res.dmg = k ? C.lose[when] : C.lose.none; F.p -= res.dmg; F.near = 0; F.sit = 'hit'; if (b.lie) ev.push('fooled'); }
    if (F.r <= 0) F.over = 'p'; else if (F.p <= 0) F.over = 'r';
    else if (!F.hurt && F.r <= C.hpR / 2) { F.hurt = true; F.habit = wear(F.man.second); ev.push('hurt'); }
    F.now = null; return res;
  }
  R.Read = { C: C, KS: KS, ANSWER: ANSWER, SITS: SITS, SIGNS: SIGNS, rnd: rnd, man: man, start: start, begin: begin, answer: answer };
})(globalThis.RIVAL = globalThis.RIVAL || {});
