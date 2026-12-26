// SHOW ME MY RIVAL 2.0 - the goal of the Kiln. A blow that hits for 3 or more makes its kind hot, for the rest of the fight; land a hot kind again and the other falls (F.over.by 'glow').
// The rule itself is in src/night/night.rule.js, since the first piece needs it too (F.p.glow, F.r.glow); here is only what the room by itself has to say.
(function (R) {
  'use strict';
  var WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  R.NightRooms.add('kiln', {
    fight: { hp: 20, hpMax: 20, hpR: 20, hpRMax: 20 },
    cards: function () { return [[['THE KILN', 'A HIT OF 3 OR MORE MAKES ITS KIND GLOW. LAND A GLOWING KIND AGAIN, AND THE OTHER FALLS.', 'BOTH THROW THE SAME: IT LANDS FOR THE ONE WHO HAS LOST MORE HEALTH.']]]; },
    ends: function (F, side, k) { return F[side].glow.indexOf(k) >= 0; },
    fact: function (F, k) { return F.p.glow.indexOf(k) >= 0 ? ['FELLS HIM', true] : ['HITS ' + R.Night.weight(F, 'p', k), false]; },
    told: function (r, F, head) {
      var w = r.won, k = WORD[w === 'p' ? r.p : r.r], his = w === 'p' ? 'YOUR ' : 'HIS '; if (r.ev.indexOf('white') >= 0) return his + 'GLOWING ' + k + ' LANDS';
      return head + '. ' + (w === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg + (r.ev.indexOf('glow') >= 0 ? '. ' + his + k + ' GLOWS' : '');
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
