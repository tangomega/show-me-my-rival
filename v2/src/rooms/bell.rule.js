// SHOW ME MY RIVAL 2.0 - the goal of the Bell Tower. A blow that lands hangs on the bell for the next two exchanges and then tolls for the one who landed it,
//   unless the other lands the kind that beats it before that (in either of the two): then the bell is silent. Three tolls win (F.over.by 'toll').
//   One blow hangs at a time. In the exchange in which the bell gets free, by a toll or by silence, the blow landed there is the next to hang. A toll takes no health.
// F.keep = null | { k, side, left: 2 | 1 } (what S.o.keep draws), F.tolls = { p, r } 0..3.
// res.ev gets 'toll' or 'hush', then 'hang'; res.toll = { k, side, n } the blow that tolled, res.hush = { k, side } the blow that was silenced.
// The third toll can come in an exchange that the other one landed: F.over.winner is then not res.won.
// Bots (v2/tools/lab_rooms.js, 4000 fights a line): random 25 of 100, always Guard 21, one turn ahead 81; 86 to 95 of 100 end by the third toll, after 9 to 12 exchanges.
(function (R) {
  'use strict';
  var N = R.Night, NEED = 3, WAIT = 2, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function toll(F, b, res) { F.keep = null; F.tolls[b.side]++; res.toll = { k: b.k, side: b.side, n: F.tolls[b.side] }; res.ev.push('toll'); if (F.tolls[b.side] >= NEED) F.over = { winner: b.side, by: 'toll' }; }
  R.NightRooms.add('bell', {
    NEED: NEED, WAIT: WAIT, fight: { hp: 24, hpMax: 24, hpR: 24, hpRMax: 24 },
    start: function (F) { F.keep = null; F.tolls = { p: 0, r: 0 }; },
    after: function (F, res) {
      var b = F.keep, k = res.won === 'p' ? res.p : res.r; if (F.over) return;
      if (!res.won) { if (b && --b.left <= 0) toll(F, b, res); return; }      // turned aside (night_watch.rule.js): nobody hangs a blow, but the one that hangs swings on
      if (b) {
        if (res.won !== b.side && k === N.ANS[b.k]) { F.keep = null; res.hush = { k: b.k, side: b.side }; res.ev.push('hush'); }
        else if (--b.left <= 0) { toll(F, b, res); if (F.over) return; }
      }
      if (!F.keep) { F.keep = { k: k, side: res.won, left: WAIT }; res.ev.push('hang'); }
    },
    ends: function (F, s, k) { var b = F.keep; return !!b && b.side === s && b.left === 1 && F.tolls[s] === NEED - 1; },
    worth: function (F, s, k) {                                    // to stop his blow is worth more the more he has tolled and the less it still has to hang
      var b = F.keep, h = N.weight(F, s, k) / 6 + 0.4, o = other(s); if (!b) return h + 0.7 + 0.3 * F.tolls[s];
      if (b.side === s) return h + (b.left === 1 ? 0.7 : 0.3);
      if (k === N.ANS[b.k]) return h + (b.left === 1 ? 2.1 : 1.7) + 0.6 * F.tolls[o];
      return b.left > 1 ? h : F.tolls[o] === NEED - 1 ? 0.1 : h + 0.5;      // the last one is worth nothing: the third toll falls all the same
    },
    cards: function () { return [[['THE BELL TOWER', 'A BLOW YOU LAND HANGS ON THE BELL FOR TWO TURNS, THEN IT TOLLS, UNLESS HE LANDS WHAT BEATS IT FIRST.', 'THREE TOLLS WIN. HIS BLOWS HANG THERE TOO, BUT ONLY ONE AT A TIME.']]]; },
    fact: function (F, k) {
      var b = F.keep; if (N.ends(F, 'p', k)) return ['ENDS IT', true]; if (b && b.side === 'r' && k === N.ANS[b.k]) return ['SILENCE', true];
      if (b && b.side === 'p' && b.left === 1) return ['IT TOLLS', true]; if (b && b.left === 1 && F.tolls.r === NEED - 1) return ['TOO LATE', false];
      return !b || b.left === 1 ? ['HANGS', false] : ['HITS ' + N.weight(F, 'p', k), false];
    },
    foot: function (F) { var b = F.keep, s = 'HITS ' + N.weight(F, 'p') + '. '; return !b ? s + 'THE BELL IS FREE' : b.side === 'p' ? s + 'HIS ' + WORD[N.ANS[b.k]] + ' STOPS IT' : s + 'YOUR ' + WORD[N.ANS[b.k]] + ' STOPS IT'; },
    told: function (r, F, head) {
      var s = head + '. ' + (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg, t = r.toll;
      if (t) return s + '. ' + (t.side === 'p' ? 'YOUR ' : 'HIS ') + WORD[t.k] + ' TOLLS: ' + t.n + ' OF ' + NEED;
      if (r.hush) return s + '. ' + (r.hush.side === 'p' ? 'YOUR ' : 'HIS ') + WORD[r.hush.k] + ' IS SILENCED';
      return r.ev.indexOf('hang') >= 0 ? s + '. ' + (r.won === 'p' ? 'YOURS' : 'HIS') + ' HANGS ON THE BELL' : s;
    },
    top: function (g, F, y, sc, U) {
      var S = R.Soot, i, b = F.keep, c; R.NightRooms.row(g, F, y, sc, U);      // tolls on each side; between them the blow that hangs, and a stroke under it for each turn it still has to hang
      for (i = 0; i < NEED; i++) { R.D.rect(g, 63 + i * 6, y + 3, 4, 8, i < F.tolls.p ? S.WHITE : S.DEEP); R.D.rect(g, 114 - i * 6, y + 3, 4, 8, i < F.tolls.r ? S.HIS : S.DEEP); }
      if (b) { c = b.side === 'p' ? S.WHITE : S.HIS; S.sign(g, b.k, 85, y, 10, c); for (i = 0; i < WAIT; i++) R.D.rect(g, 85 + i * 6, y + 12, 4, 2, i < b.left ? c : S.DEEP); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
