// SHOW ME MY RIVAL 2.0 - the goal of the Fever Ward. Ten exchanges, then the doors are unlocked, and the one with LESS health may leave: he has won (F.over.by 'door'). But whoever has none left is dead before that.
//   So you want to be hit, as hard as you can bear, and not once too often. As much health: the one who was hit last leaves. Hits take 1, 2, 3, 4, 5 as ever.
// F.bell 10..0: exchanges to go.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  var LONG = 10;
  R.NightRooms.add('fever', {
    LONG: LONG, fight: { hp: 16, hpMax: 16, hpR: 16, hpRMax: 16 },
    start: function (F) { F.bell = LONG; },
    tie: function (F) { return F.p.hp < F.r.hp ? 'p' : F.r.hp < F.p.hp ? 'r' : F.took === 'p' ? 'r' : 'p'; },
    after: function (F, res) { F.bell--; if (!F.over && F.bell <= 0) F.over = { winner: F.p.hp < F.r.hp ? 'p' : F.r.hp < F.p.hp ? 'r' : other(res.won), by: 'door' }; },
    score: function (F) { var d = F.r.hp - F.p.hp, m = Math.max(1, N.weight(F, 'p')); function risk(s) { return F[s].hp <= m ? -0.25 : 0; } return d / (Math.abs(d) + 4 + F.bell) + risk('p') - risk('r'); }, depth: 3,
    cards: function () { return [[['THE FEVER WARD', 'AFTER 10 EXCHANGES THE DOOR OPENS, AND WHOEVER HAS LESS HEALTH MAY LEAVE. THAT ONE WINS.', 'WHOEVER HAS NONE LEFT IS DEAD. SO GO LOW, BUT NOT TOO LOW. HITS GROW WITH EACH BLOW OF A HAND.']]]; },
    fact: function (F, k) { return N.weight(F, 'p', k) >= F.r.hp ? ['KILLS HIM', true] : ['HITS ' + N.weight(F, 'p', k), false]; },
    foot: function (F) { return F.bell + ' TO GO. ' + (N.weight(F, 'r') >= F.p.hp ? 'HIS NEXT HIT KILLS' : F.p.hp < F.r.hp ? 'YOU WOULD LEAVE' : F.r.hp < F.p.hp ? 'HE WOULD LEAVE' : 'AS LOW AS HE IS'); },
    told: function (r, F, head) { return head + '. ' + lost(r) + (F.over && F.over.by === 'door' ? '. THE DOOR OPENS' : ''); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
