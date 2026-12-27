// SHOW ME MY RIVAL 2.0 - the goal of the Auction. Nine lots come up one after the other, and everybody sees which come next. Whoever lands the blow must take the lot: some are worth 1 to 4, some are cursed and cost 1 to 3.
//   After the ninth lot, or as soon as nobody can catch up, whoever has more wins (as much: the one with more health; F.over.by 'lots'). A hit takes 1.
// F.lots = nine numbers, F.lot 0..8 the one that is up, F.purse = { p, r }. res.lot = { n, side }; res.ev gets 'lot' or 'curse'.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  R.NightRooms.add('auction', {
    fight: { hp: 14, hpMax: 14, hpR: 14, hpRMax: 14 },
    start: function (F) { var g = R.Game && R.Game.rng, i, j, t, q = [1, 2, 2, 3, 3, 4, -1, -2, -3]; for (i = 8; i > 0; i--) { j = Math.floor((g && g.next ? g.next() : Math.random()) * (i + 1)); t = q[i]; q[i] = q[j]; q[j] = t; } if (q[8] < 0) { t = q[8]; q[8] = q[4]; q[4] = t; } F.lots = q; F.lot = 0; F.purse = { p: 0, r: 0 }; },
    weight: function (F, s, w) { return 1 + MI.extra(F, w); },
    coin: function (F) { return F.lots[F.lot] > 0; },      // nobody's coin buys a curse
    landed: function (F, w, k, res) { var n = F.lots[F.lot]; F.purse[w] += n; res.lot = { n: n, side: w }; res.ev.push(n < 0 ? 'curse' : 'lot'); F.lot++; if (!F.over && (F.lot >= F.lots.length || Math.abs(F.purse.p - F.purse.r) > F.lots.slice(F.lot).reduce(function (a, b) { return a + Math.abs(b); }, 0))) F.over = { winner: F.purse.p > F.purse.r ? 'p' : F.purse.r > F.purse.p ? 'r' : F.p.hp >= F.r.hp ? 'p' : 'r', by: 'lots' }; },
    score: function (F) { var l = 0, i; for (i = F.lot; i < F.lots.length; i++) l += Math.abs(F.lots[i]); var d = F.purse.p - F.purse.r; return 0.15 * MI.health(F) + d / (Math.abs(d) + 1.5 + l * 0.45); }, depth: 3,
    cards: function () { return [[['THE AUCTION', 'NINE LOTS, ONE EACH TURN. WHOEVER LANDS THE BLOW MUST TAKE THE LOT, GOOD OR CURSED.', 'YOU SEE THE NEXT ONES COMING. WHOEVER HOLDS MORE AT THE END WINS.']]]; },
    fact: function (F, k) { var n = F.lots[F.lot]; return n < 0 ? ['COSTS ' + -n, false] : ['WORTH ' + n, n >= 3]; },
    foot: function (F) { return 'NOW ' + (F.lots[F.lot] > 0 ? '+' : '') + F.lots[F.lot] + ', THEN ' + (F.lots.slice(F.lot + 1, F.lot + 5).map(function (n) { return n > 0 ? '+' + n : n; }).join(' ') || 'NOTHING. THE LAST'); },
    told: function (r, F, head) { var q = r.lot, me = q.side === 'p'; return head + '. ' + (me ? 'YOU GET ' : 'HE GETS ') + (q.n < 0 ? 'THE CURSE, ' : 'THE LOT, +') + q.n + '. YOU ' + F.purse.p + ', HE ' + F.purse.r + (F.over && F.over.by === 'lots' && F.lot < F.lots.length ? '. THE REST CANNOT CHANGE IT' : ''); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
