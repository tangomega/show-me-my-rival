// SHOW ME MY RIVAL 2.0 - the goal of the Stage: a play in three acts, and both of you want to end it. Whoever has landed a Strike, a Guard and a Feint brings the curtain down on the other (F.over.by 'curtain').
// F.acts = { p: [kinds you landed], r: [his] }. res.ev gets 'act' when a kind is new to the one who lands it; the painted set of that kind drops then (S sea, G city, F wood).
// Bots (v2/tools/lab_rooms.js, 4000 fights a line, 26 health each): random 36 of 100, always Guard 32, one turn ahead 64, knowing his habits 79; nearly all end by the curtain, after 6 to 8 exchanges.
(function (R) {
  'use strict';
  var N = R.Night, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  R.NightRooms.add('stage', {
    fight: { hp: 26, hpMax: 26, hpR: 26, hpRMax: 26 },
    start: function (F) { F.acts = { p: [], r: [] }; },
    landed: function (F, w, k, res) { var a = F.acts[w]; if (a.indexOf(k) >= 0) return; a.push(k); res.ev.push('act'); if (a.length === 3) F.over = { winner: w, by: 'curtain' }; },
    ends: function (F, s, k) { return F.acts[s].length === 2 && F.acts[s].indexOf(k) < 0; },
    worth: function (F, s, k) { return N.weight(F, s, k) / 4 + 0.4 + (F.acts[s].indexOf(k) < 0 ? 1 + F.acts[s].length * 0.5 : 0); },
    cards: function () { return [[['THE STAGE', 'LAND A STRIKE, A GUARD AND A FEINT. THE THIRD OF THEM BRINGS THE CURTAIN DOWN ON HIM.', 'HE WANTS THE SAME THREE FROM YOU.']]]; },
    fact: function (F, k) { var a = F.acts.p; return a.indexOf(k) >= 0 ? ['HITS ' + N.weight(F, 'p', k), false] : a.length === 2 ? ['ENDS IT', true] : ['ACT ' + (a.length + 1), true]; },
    foot: function (F) { var q = F.acts.r; return q.length === 2 ? 'HE LACKS ONLY A ' + WORD[KS.filter(function (k) { return q.indexOf(k) < 0; })[0]] : 'A HIT NOW TAKES ' + N.weight(F, 'p'); },
    told: function (r, F, head) { var w = r.won, k = WORD[w === 'p' ? r.p : r.r], n = F.acts[w].length; return head + '. ' + (w === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg + (r.ev.indexOf('act') < 0 ? '' : n === 3 ? '. CURTAIN' : '. ' + (w === 'p' ? 'YOUR ' : 'HIS ') + k + ' IS PLAYED'); },
    top: function (g, F, y, sc, U) {
      var S = R.Soot, i, k; R.NightRooms.row(g, F, y, sc, U);
      for (i = 0; i < 3; i++) { k = KS[i]; S.sign(g, k, 62 + i * 9, y + 3, 8, F.acts.p.indexOf(k) >= 0 ? S.WHITE : S.DEEP); S.sign(g, k, 93 + i * 9, y + 3, 8, F.acts.r.indexOf(k) >= 0 ? S.HIS : S.DEEP); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
