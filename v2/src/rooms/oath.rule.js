// SHOW ME MY RIVAL 2.0 - the goal of the Oath Hall. With every new hand each of you swears how many blows he will land in it: one, two or three. A blow does no harm by itself, it is only counted.
//   When the hand is over (one of you has only one kind left): who landed exactly what he swore keeps his word, and the other loses 2 for each blow of it; who did not loses 2 himself (F.over.by 'word').
//   Before you have sworn, no blow can be thrown (the three buttons under the cards). His oath is made before yours and shown after it.
// F.oath = { p: 0..3, r } (0: not yet), F.count = { p, r }, F.vow: his, sealed. res.ev gets 'count', and at the end of a hand 'kept:p', 'broke:p', 'kept:r', 'broke:r'; res.word = { p, r } health lost.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  var COST = 2;
  function vow(F) { F.seed = (Math.imul(F.seed, 1664525) + 1013904223) >>> 0; var u = F.seed / 4294967296; if (F.watch) return u < 0.3 ? 1 : u < 0.75 ? 2 : 3; return u < 0.34 ? 1 : u < 0.78 ? 2 : 3; }
  function swear(F, n) { F.oath.p = n; F.oath.r = F.vow; }
  R.NightRooms.add('oath', {
    COST: COST, swear: swear, fight: { hp: 12, hpMax: 12, hpR: 12, hpRMax: 12 },
    start: function (F) { var g = R.Game && R.Game.rng; F.seed = Math.floor((g && g.next ? g.next() : Math.random()) * 4294967296) >>> 0; F.oath = { p: 0, r: 0 }; F.count = { p: 0, r: 0 }; F.vow = vow(F); },
    weight: function (F, s, w) { return MI.extra(F, w); },
    after: function (F, res) {
      if (res.won) { F.count[res.won]++; res.ev.push('count'); } if (F.over || res.ev.indexOf('hand') < 0) return; var l = { p: 0, r: 0 };
      // F.watch, read from his body: he need not hold back, he keeps his word with as many blows or more
      ['p', 'r'].forEach(function (s) { if (F.count[s] === F.oath[s] || F.watch && s === 'r' && F.count.r > F.oath.r) { l[other(s)] += COST * F.oath[s]; res.ev.push('kept:' + s); } else { l[s] += COST; res.ev.push('broke:' + s); } });
      res.word = l; res.was2 = { oath: F.oath, count: F.count }; F.p.hp = Math.max(0, F.p.hp - l.p); F.r.hp = Math.max(0, F.r.hp - l.r);
      if (F.p.hp <= 0 || F.r.hp <= 0) F.over = { winner: F.r.hp > 0 ? 'r' : F.p.hp > 0 ? 'p' : res.won || 'r', by: 'word' };
      F.oath = { p: 0, r: 0 }; F.count = { p: 0, r: 0 }; if (F.sim) F.oath = { p: 2, r: 2 }; else F.vow = vow(F);
    },
    score: function (F) { function g(s) { var n = F.oath[s], c = F.count[s], w = COST * n / F[other(s)].max; if (!F.fresh && c > n) return -COST / F[s].max * 0.9; return w * (c === n ? 0.55 : c === n - 1 ? 0.45 : 0.25); } return 0.95 * MI.health(F) + g('p') - g('r'); }, depth: 3,
    guess: function (F) { var q = JSON.parse(JSON.stringify(F)); if (!q.oath.p) q.oath = { p: 2, r: q.vow }; return q; },
    cards: function () { return [[['THE OATH HALL', 'SWEAR HOW MANY BLOWS YOU WILL LAND WITH THIS HAND: 1, 2 OR 3.', 'LAND EXACTLY THAT MANY: HE LOSES 2 FOR EACH. MORE OR FEWER: YOU LOSE 2.', 'HE SWEARS TOO, AND HIS WORD HURTS YOU THE SAME WAY. BLOWS DO NO HARM IN HERE.']]]; },
    options: function (F) { return F.oath.p ? [] : [1, 2, 3].map(function (n) { return { id: 'vow' + n, s: 'SWEAR ' + n }; }); },
    act: function (F, id) { if (F.oath.p) return false; if (id.slice(0, 3) === 'vow') { swear(F, +id.slice(3)); try { R.Audio.sfx('seal'); } catch (e) { /* silent */ } return true; } return KS.indexOf(id) >= 0; },
    fact: function (F, k) { return !F.oath.p ? ['SWEAR', false] : F.count.p > F.oath.p ? ['BROKEN', false] : F.count.p === F.oath.p ? ['BREAKS IT', false] : ['MAKES ' + (F.count.p + 1), F.count.p + 1 === F.oath.p]; },
    foot: function (F) { return 'YOU ' + F.count.p + ' OF ' + F.oath.p + '. HE ' + F.count.r + ' OF ' + F.oath.r; },
    told: function (r, F, head) {
      if (!r.word) return head + '. ' + (r.won === 'p' ? 'YOU HAVE ' : 'HE HAS ') + F.count[r.won] + ' OF ' + F.oath[r.won]; var a = r.ev.indexOf('kept:p') >= 0, b = r.ev.indexOf('kept:r') >= 0;
      return (a ? 'YOU KEPT YOUR WORD' : 'YOU BROKE YOUR WORD') + '. ' + (b ? 'HE KEPT HIS' : 'HE BROKE HIS') + '. YOU LOSE ' + r.word.p + ', HE ' + r.word.r;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
