// SHOW ME MY RIVAL 2.0 - the goal of the Penance. Whoever has been HIT by a Strike, a Guard and a Feint, one of each, and still stands, has done his penance and wins (F.over.by 'penance'). Health still ends it, for the one who falls.
//   So you want to be hit, by the right kind, while the hits are light. If both throw the same, it lands on the one who has borne less (as much: the common rule).
// F.borne = { p: [kinds], r: [kinds] }. res.ev gets 'borne'.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  R.NightRooms.add('penance', {
    fight: { hp: 20, hpMax: 20, hpR: 20, hpRMax: 20 },
    start: function (F) { F.borne = { p: [], r: [] }; },
    tie: function (F) { var a = F.borne.p.length, b = F.borne.r.length; if (a !== b) return a < b ? 'r' : 'p'; a = F.p.hp; b = F.r.hp; return a < b ? 'p' : b < a ? 'r' : F.took === 'p' ? 'r' : 'p'; },
    landed: function (F, w, k, res) { var l = other(w), q = F.borne[l]; if (F.over || q.indexOf(k) >= 0) return; q.push(k); res.ev.push('borne'); if (q.length === 3) F.over = { winner: l, by: 'penance' }; },
    score: function (F) { var c = [0, 0.2, 0.52, 1]; return 0.55 * MI.health(F) + c[F.borne.p.length] - c[F.borne.r.length]; },
    cards: function () { return [[['THE PENANCE', 'WHOEVER HAS BEEN HIT BY A STRIKE, A GUARD AND A FEINT, AND STILL STANDS, WINS.', 'SO LET HIM HIT YOU, ONCE WITH EACH, WHILE HITS ARE LIGHT. HE WANTS THE SAME FROM YOU.', 'TO GET HIS STRIKE, THROW A FEINT. FOR HIS GUARD, A STRIKE. FOR HIS FEINT, A GUARD.']]]; },
    fact: function (F, k) { return N.weight(F, 'p', k) >= F.r.hp ? ['ENDS IT', true] : F.borne.r.indexOf(k) >= 0 ? ['HITS ' + N.weight(F, 'p', k), false] : F.borne.r.length === 2 ? ['HE WINS', true] : ['HELPS HIM', false]; },
    foot: function (F) { var q = KS.filter(function (k) { return F.borne.p.indexOf(k) < 0; }); return q.length === 3 ? 'A HIT NOW TAKES ' + N.weight(F, 'p') : 'YOU NEED HIS ' + q.map(function (k) { return WORD[k]; }).join(', '); },
    told: function (r, F, head) { var l = other(r.won); return head + '. ' + lost(r) + (r.ev.indexOf('borne') >= 0 ? '. ' + (l === 'p' ? 'YOU HAVE' : 'HE HAS') + ' BORNE ' + F.borne[l].length + ' OF 3' : ''); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
