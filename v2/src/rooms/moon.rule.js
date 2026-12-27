// SHOW ME MY RIVAL 2.0 - the goal of the Blood Moon. The moon shows a kind of blow. Who lands that kind, or beats it with the kind that beats it, cuts a piece out of the moon; three pieces win (F.over.by 'moon').
//   After every exchange it shows another kind, never the same twice, and the panel names the next one. If both throw the same, the one with fewer pieces lands it (as many: the common rule, less health).
//   Why "or beats it": with only the first half, always throwing what the moon shows won 72 to 90 of 100 fights, now it wins 23. So it is a stake for both: throw the shown kind, and one of you gets the piece.
// F.moon: the kind it shows (S.o.sign), F.next: the one after it, F.cut = [{ k: the kind it showed, side }] the pieces, oldest first (S.o.cut). res.ev gets 'piece', res.piece = { k, side, n }.
// The draws come from a small generator inside the state (F.seed, taken from the game's rng at the start), so a kept fight goes on with the same moon.
// Bots (v2/tools/lab_rooms.js, 4000 fights a line): random 27 of 100, always Guard 27, one turn ahead 60; 78 to 97 end by the moon, after 8 to 10 exchanges.
(function (R) {
  'use strict';
  var N = R.Night, KS = ['S', 'G', 'F'], NEED = 3, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function has(F, s) { return F.cut.filter(function (c) { return c.side === s; }).length; }
  function draw(F, not) {                                          // another kind, and if there is one, one that somebody still holds
    var q = KS.filter(function (k) { return k !== not; }), h = q.filter(function (k) { return F.p.hand[k] + F.r.hand[k] > 0; }); if (h.length) q = h;
    F.seed = (Math.imul(F.seed, 1664525) + 1013904223) >>> 0; return q[Math.floor(F.seed / 4294967296 * q.length)];
  }
  R.NightRooms.add('moon', {
    NEED: NEED, has: has, fight: { hp: 24, hpMax: 24, hpR: 24, hpRMax: 24 },
    start: function (F) { var g = R.Game && R.Game.rng; F.seed = Math.floor((g && g.next ? g.next() : Math.random()) * 4294967296) >>> 0; F.cut = []; F.moon = draw(F, null); F.next = draw(F, F.moon); },
    landed: function (F, w, k, res) {
      if (k !== F.moon && (w === 'p' ? res.r : res.p) !== F.moon) return;
      F.cut.push({ k: F.moon, side: w }); res.piece = { k: F.moon, side: w, n: has(F, w) }; res.ev.push('piece'); if (res.piece.n >= NEED) F.over = { winner: w, by: 'moon' };
    },
    after: function (F) { if (F.over) return; F.moon = F.next; F.next = draw(F, F.moon); },
    tie: function (F) { var a = has(F, 'p'), b = has(F, 'r'); if (a === b) { a = R.Night.left(F, 'p'); b = R.Night.left(F, 'r'); } return a < b ? 'p' : b < a ? 'r' : F.took === 'p' ? 'r' : 'p'; },
    ends: function (F, s, k) { return k === F.moon && has(F, s) === NEED - 1; },
    worth: function (F, s, k) { return N.weight(F, s, k) / 6 + 0.4 + (k === F.moon || k === N.ANS[F.moon] && F[other(s)].hand[F.moon] > 0 ? 1.1 + 0.4 * has(F, s) : 0); },
    cards: function () { return [[['THE BLOOD MOON', 'THE MOON SHOWS ONE BLOW. LAND THAT BLOW, OR BEAT HIM WHEN HE THROWS IT: A PIECE OF THE MOON IS YOURS.', 'HE CAN DO THE SAME. THREE PIECES WIN.', 'BOTH THROW THE SAME: IT LANDS FOR THE ONE WITH FEWER PIECES.', 'NO HEALTH LEFT ENDS IT TOO.']]]; },
    fact: function (F, k) { return N.ends(F, 'p', k) ? ['ENDS IT', true] : k === F.moon ? ['A PIECE', true] : k === N.ANS[F.moon] && F.r.hand[F.moon] > 0 ? ['BEATS IT', false] : ['HITS ' + N.weight(F, 'p', k), false]; },
    foot: function (F) { return 'THE MOON NOW: ' + WORD[F.moon] + ', THEN ' + WORD[F.next]; },
    told: function (r, F, head) {
      var q = r.piece, me = r.won === 'p'; if (r.p === r.r) head = 'BOTH ' + WORD[r.p] + ', ' + (me ? 'YOURS' : 'HIS') + ' LANDS';
      return head + '. ' + (me ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg + (!q ? '' : '. ' + (me ? 'YOU CUT' : 'HE CUTS') + ' PIECE ' + q.n + ' OF ' + NEED);
    },
    top: function (g, F, y, sc, U) {
      var S = R.Soot, i, a = has(F, 'p'), b = has(F, 'r'); R.NightRooms.row(g, F, y, sc, U);      // pieces on each side, the shown kind between them
      for (i = 0; i < NEED; i++) { R.D.poly(g, [65 + i * 6, y + 3, 70 + i * 6, y + 7, 65 + i * 6, y + 11], i < a ? S.WHITE : S.DEEP); R.D.poly(g, [115 - i * 6, y + 3, 110 - i * 6, y + 7, 115 - i * 6, y + 11], i < b ? S.HIS : S.DEEP); }
      S.sign(g, F.moon, 84, y + 1, 12, S.BONE);
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
