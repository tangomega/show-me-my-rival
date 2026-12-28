// SHOW ME MY RIVAL 2.0 - prototype "Know him": a fight won by reading the man, not by counting blows. Pure rule, no drawing, no clock (the scene owns time).
//   Nothing is counted and nothing is spent. He begins a blow; you answer once, with STRIKE, GUARD or FEINT, whenever you like:
//     'knew'  before he has moved            your blow cuts 5 and throws him back (near = 0); a wrong one costs you 5
//     'saw'   while his body gives it away   it cuts 2 and he comes a step closer (near + 1, once he is hurt + 2); a wrong one costs 4
//     'late'  the blade is already coming    you only turn it aside (0), a step closer; a wrong one costs 3, and so does no answer at all
//   CLOSE (near = 3) his body is too near to be seen: there is no 'saw'. He has no room to lie either, he does what he always does. Know it, or wait for the blade and turn it aside for 2 of your health: he stays.
//   So watching buys knowledge and pays with distance. Only knowing him buys the distance back.
//   The same blow as his: he is the stronger one. You lose 2, he comes a step closer. When he hits you, you fly: near = 0.
//   He lies: his body shows one blow, another falls, always the one that beats the plain answer to what he showed. So the answer to a lie is the blow he shows.
//   WHO HE IS (R.Read.man, drawn from a seed; the same seed is the same man):
//     habit   what he begins after your STRIKE, after your GUARD, after your FEINT (whatever came of it), and after he has hit you. Always so, until he notices
//     sign    the one thing his body does whenever he lies and never when he does not: 'look' | 'foot' | 'hand'. The other two mean nothing
//     wits 0..2      how soon he notices that you knew (notice: the chance the first and the second time)
//     crooked 0..2   how often he lies once he has noticed (trap)          patience 0..2   how long he stands before he moves (the scene's business)
//     manner  what he does that no other does, told before the fight: '' nothing | 'hungry' a blow by sight brings him two steps from the start | 'crooked' he lies from the start, noticed or not
//             'relentless' when he hits you he does not let you fly: he stays close | 'proud' he never lies, and a habit you knew once he never shows again
//   HIS MIND: he keeps what works and drops what does not. Know a habit and sooner or later he notices (he shows it: ev 'notice'); from then on, with room, he may make a trap of it.
//   Beaten there once more he drops it and takes up something new in that place (ev 'drops'). Half dead he fights another way: every habit is new, he crowds you, and he may lie at any time (all but the proud one).
(function (R) {
  'use strict';
  var KS = ['S', 'G', 'F'], ANSWER = { S: 'G', G: 'F', F: 'S' }, SITS = ['S', 'G', 'F', 'hit'], SIGNS = ['look', 'foot', 'hand'], MANNERS = ['hungry', 'crooked', 'relentless', 'proud'];     // ANSWER[k]: what beats k
  var C = { hp: 12, hpR: 40, win: { knew: 5, saw: 2, late: 0 }, lose: { knew: 5, saw: 4, late: 3, none: 3 }, clash: 2, graze: 2, near: 3, wild: 0.3, crowd: [1, 2], lie: 0.35, decoy: 0.35 };
  function rnd(seed) { var a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pick(r, l) { return l[Math.floor(r() * l.length)]; }
  function other(r, k) { return pick(r, KS.filter(function (q) { return q !== k; })); }
  // the same button never beats him twice running (his blow after yours is never the one yours beats), and never one blow everywhere
  function dull(h) { var n = 0; KS.forEach(function (q) { if (ANSWER[h[q]] === q) n++; }); return n > 0 || (h.S === h.G && h.G === h.F); }
  function habits(r, old) { var h; do { h = {}; SITS.forEach(function (q) { h[q] = old ? other(r, old[q]) : pick(r, KS); }); } while (dull(h)); return h; }
  // The man: what is the same every time you meet him
  function man(seed, manner) { var r = rnd(seed), a = habits(r), b = habits(r, a), m = { seed: seed, sign: pick(r, SIGNS), first: a, second: b, manner: manner || '' }; m.wits = Math.floor(r() * 3); m.crooked = Math.floor(r() * 3); m.patience = Math.floor(r() * 3); m.notice = [[0.2, 0.6], [0.4, 1], [0.7, 1]][m.wits]; m.trap = [0.4, 0.6, 0.8][m.crooked]; return m; }
  function wear(set) { var h = {}; SITS.forEach(function (q) { h[q] = { k: set[q], beaten: 0, wise: false }; }); return h; }
  // draw: a function 0..1 for this fight only
  function start(m, draw) { return { man: m, p: C.hp, r: C.hpR, near: 0, sit: 'open', habit: wear(m.first), hurt: false, n: 0, now: null, over: null, draw: draw || Math.random }; }
  // His next blow: { show, real, lie, marks: [signs seen on him], sit }
  function begin(F) {
    var d = F.draw, h = F.habit[F.sit], close = F.near >= C.near, k = h ? h.k : pick(d, KS), m = F.man.manner, lie = !close && !!h && m !== 'proud' && d() < (h.wise ? F.man.trap : F.hurt || m === 'crooked' ? C.wild : 0), marks = [], o;
    if (lie) marks.push(F.man.sign); if (d() < C.decoy) { o = pick(d, SIGNS.filter(function (q) { return q !== F.man.sign; })); marks.push(o); }
    F.n++; return (F.now = { show: k, lie: lie, real: lie ? ANSWER[ANSWER[k]] : k, marks: marks, sit: F.sit, close: close });
  }
  // what he takes up in place of a dropped habit
  function fresh(F, sit, k) { return pick(F.draw, KS.filter(function (q) { return q !== k && ANSWER[q] !== sit; })); }
  function step(F, n) { F.near = Math.min(C.near, F.near + n); }
  // k: 'S' | 'G' | 'F' | null (no answer), when: 'knew' | 'saw' | 'late'
  function answer(F, k, when) {
    var b = F.now, h = F.habit[b.sit], ev = [], res = { k: k, when: when, show: b.show, real: b.real, lie: b.lie, marks: b.marks, sit: b.sit, close: b.close, won: null, dmg: 0, ev: ev };
    if (b.close && when === 'saw') throw new Error('up close there is nothing to see');
    if (k && ANSWER[b.real] === k) {
      res.won = 'p'; res.dmg = C.win[when]; F.r -= res.dmg; F.sit = k;
      if (when === 'late') { ev.push('aside'); if (b.close) { F.p -= C.graze; ev.push('graze'); } step(F, 1); }
      else if (when === 'saw') step(F, C.crowd[F.hurt || F.man.manner === 'hungry' ? 1 : 0]);
      else {
        F.near = 0;
        if (h && (h.wise || F.man.manner === 'proud')) { F.habit[b.sit] = { k: fresh(F, b.sit, h.k), beaten: 0, wise: false }; ev.push('drops'); }
        else if (h && F.draw() < F.man.notice[Math.min(1, h.beaten++)]) { h.wise = true; ev.push('notice'); }
      }
    } else if (k && k === b.real) { res.won = null; res.dmg = C.clash; F.p -= C.clash; F.sit = k; step(F, 1); ev.push('clash'); }
    else { res.won = 'r'; res.dmg = k ? C.lose[when] : C.lose.none; F.p -= res.dmg; F.near = F.man.manner === 'relentless' ? C.near : 0; F.sit = 'hit'; if (b.lie) ev.push('fooled'); }
    if (F.r <= 0) F.over = 'p'; else if (F.p <= 0) F.over = 'r';
    else if (!F.hurt && F.r <= C.hpR / 2) { F.hurt = true; F.habit = wear(F.man.second); ev.push('hurt'); }
    F.now = null; return res;
  }
  R.Read = { C: C, KS: KS, ANSWER: ANSWER, SITS: SITS, SIGNS: SIGNS, MANNERS: MANNERS, rnd: rnd, man: man, start: start, begin: begin, answer: answer };
})(globalThis.RIVAL = globalThis.RIVAL || {});
