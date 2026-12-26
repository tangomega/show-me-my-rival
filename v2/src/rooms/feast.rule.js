// SHOW ME MY RIVAL 2.0 - the goal of the Feast. Three dishes, one for each kind. A blow that lands for 3 or more takes the dish of its kind, out of the other's hands too. All three win (F.over.by 'dishes').
//   Hits are 1 higher in this room (2, 3, 4, 5, 6), so only the first blow of a hand is too light for a dish.
// F.dish = { S, G, F: null | 'p' | 'r' } (what S.o.dish draws). res.ev gets 'dish' when one changes hands, res.dish = { k, from: null | 'p' | 'r' }.
// Bots (v2/tools/lab_rooms.js, 4000 fights a line): random 29 of 100, always Guard 22, one turn ahead 66; 83 end by the dishes, 64 to 68 for one who plans two turns ahead (a lab of its own); 11 exchanges.
(function (R) {
  'use strict';
  var N = R.Night, KS = ['S', 'G', 'F'], NEED = 3, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function has(F, s) { return KS.filter(function (k) { return F.dish[k] === s; }).length; }
  function takes(F, s, k) { return F.dish[k] !== s && N.weight(F, s, k) >= NEED; }
  R.NightRooms.add('feast', {
    NEED: NEED, has: has, fight: { hp: 32, hpMax: 32, hpR: 32, hpRMax: 32 },
    start: function (F) { F.dish = { S: null, G: null, F: null }; },
    weight: function (F, s, w) { return w + 1; },
    landed: function (F, w, k, res) { if (F.dish[k] === w || res.dmg < NEED) return; res.dish = { k: k, from: F.dish[k] }; F.dish[k] = w; res.ev.push('dish'); if (has(F, w) === 3) F.over = { winner: w, by: 'dishes' }; },
    ends: function (F, s, k) { return takes(F, s, k) && has(F, s) === 2; },
    worth: function (F, s, k) { var h = N.weight(F, s, k) / 6 + 0.4; return takes(F, s, k) ? h + 0.9 + 0.5 * has(F, s) + (F.dish[k] ? 0.4 + 0.5 * has(F, other(s)) : 0) : h; },
    cards: function () { return [[['THE FEAST', 'A BLOW THAT HITS FOR 3 OR MORE TAKES THE DISH OF ITS KIND, EVEN FROM HIM. ALL THREE WIN.', 'HE EATS BY THE SAME RULE.']]]; },
    fact: function (F, k) { return N.ends(F, 'p', k) ? ['ENDS IT', true] : !takes(F, 'p', k) ? ['HITS ' + N.weight(F, 'p', k), false] : [F.dish[k] ? 'STEAL IT' : 'TAKE DISH', true]; },
    foot: function (F) { var w = N.weight(F, 'p'), q = has(F, 'r') === 2 ? KS.filter(function (k) { return F.dish[k] !== 'r'; })[0] : null; return q ? 'HITS TAKE ' + w + '. HE LACKS ONLY ' + WORD[q] : w < NEED ? 'HITS TAKE ' + w + '. TOO LIGHT FOR A DISH' : 'A HIT NOW TAKES ' + w; },
    told: function (r, F, head) { var d = r.dish, me = r.won === 'p'; return head + '. ' + (me ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg + (!d ? '' : '. ' + (me ? d.from ? 'YOU STEAL THE ' : 'YOU TAKE THE ' : d.from ? 'HE STEALS THE ' : 'HE TAKES THE ') + WORD[d.k] + ' DISH'); },
    top: function (g, F, y, sc, U) {
      var S = R.Soot, i, k; R.NightRooms.row(g, F, y, sc, U);
      for (i = 0; i < 3; i++) { k = KS[i]; S.sign(g, k, 64 + i * 8, y + 3, 7, F.dish[k] === 'p' ? S.WHITE : S.DEEP); S.sign(g, k, 94 + i * 8, y + 3, 7, F.dish[k] === 'r' ? S.HIS : S.DEEP); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
