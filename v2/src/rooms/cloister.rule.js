// SHOW ME MY RIVAL 2.0 - the goal of the Cloister. A walk with seven candle stands in a row. A landed Strike sets your candle at the left end of the row, a landed Feint at the right end; every one of his that then stands between two of yours burns for you.
//   A landed Guard turns the candle that was set or turned last to your side. When seven stand, or after a Guard with seven, whoever has more wins (F.over.by 'candles').
// F.row = 'prrp' from left to right, F.lit: place of the last one set. res.set = { i, side, turned: [places] }; res.ev gets 'candle' or 'turn'.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  var LONG = 7;
  function lay(F, s, k) {      // the row after it, without changing F
    var q = F.row, i, j, o = other(s), t = [], a; if (k === 'G') { if (!q.length) return { row: s, i: 0, t: t, set: true }; i = Math.min(F.lit, q.length - 1); if (q[i] !== s) t.push(i); a = q.split(''); a[i] = s; return { row: a.join(''), i: i, t: t }; }
    if (k === 'S') { q = s + q; i = 0; j = q.indexOf(s, 1); if (j > 0) for (a = 1; a < j; a++) t.push(a); } else { q = q + s; i = q.length - 1; j = q.lastIndexOf(s, i - 1); if (j >= 0) for (a = j + 1; a < i; a++) t.push(a); }
    a = q.split(''); t.forEach(function (x) { a[x] = s; }); return { row: a.join(''), i: i, t: t, set: true };
  }
  function many(q, s) { return q.split('').filter(function (c) { return c === s; }).length; }
  R.NightRooms.add('cloister', {
    LONG: LONG, lay: lay, many: many, fight: { hp: 18, hpMax: 18, hpR: 18, hpRMax: 18 },
    start: function (F) { F.row = ''; F.lit = 0; },
    weight: function (F, s, w) { return 2 + MI.extra(F, w); },
    landed: function (F, w, k, res) { var q = lay(F, w, k), a, b; F.row = q.row; F.lit = q.i; res.set = { i: q.i, side: w, turned: q.t }; res.ev.push(q.set ? 'candle' : 'turn'); if (!F.over && F.row.length >= LONG) { a = many(F.row, 'p'); b = many(F.row, 'r'); F.over = { winner: a > b ? 'p' : 'r', by: 'candles' }; } },
    ends: function (F, s, k) { var q = lay(F, s, k).row; return q.length >= LONG && many(q, s) > many(q, other(s)); },
    score: function (F) { var n = F.row.length, d = many(F.row, 'p') - many(F.row, 'r'), e = 0; if (n) e = (F.row[0] === 'p' ? 0.1 : -0.1) + (F.row[n - 1] === 'p' ? 0.1 : -0.1); return 0.5 * MI.health(F) + d * (0.06 + 0.02 * n) + e; }, depth: 3,
    cards: function () { return [[['THE CLOISTER', 'A STRIKE SETS YOUR CANDLE AT THE LEFT END OF THE ROW, A FEINT AT THE RIGHT. HIS BETWEEN TWO OF YOURS BECOME YOURS.', 'A GUARD TURNS THE LAST CANDLE SET INTO YOURS.', 'WHEN SEVEN BURN, WHOEVER HAS MORE WINS.']]]; },
    fact: function (F, k) { var q = lay(F, 'p', k), g = many(q.row, 'p') - many(F.row, 'p'); return N.ends(F, 'p', k) ? ['ENDS IT', true] : g ? ['+' + g, g > 1] : ['NO GAIN', false]; },
    same: function (F, k) { if (!(F.r.hand[k] > 0)) return null; var w = N.tie(F, k), q = lay(F, w, k), g = many(q.row, w) - many(F.row, w); return N.ends(F, w, k) ? [w === 'p' ? 'TIE: WINS' : 'TIE: LOST', w === 'p'] : ['TIE: ' + (w === 'p' ? 'YOU' : 'HE') + ' +' + g, w === 'p']; },      // the same blow from both can turn half the row: how much, and for whom
    foot: function (F) { return 'YOURS ' + many(F.row, 'p') + ', HIS ' + many(F.row, 'r') + ', OF ' + LONG; },
    told: function (r, F, head) { return head + '. ' + lost(r) + '. ' + (r.set.turned.length ? (r.won === 'p' ? 'YOU TURN ' : 'HE TURNS ') + r.set.turned.length : r.ev.indexOf('candle') < 0 ? 'NO CANDLE TURNS' : r.won === 'p' ? 'YOUR CANDLE BURNS' : 'HIS CANDLE BURNS'); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
