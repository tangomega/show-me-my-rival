// SHOW ME MY RIVAL 2.0 - the goal of the Sleeper. Something huge sleeps in the hall. Every blow that is THROWN makes noise, landed or not: a Strike 2, a Feint 1, a Guard none.
//   When the noise reaches TWELVE it wakes, and it rolls over on the louder of the two in that exchange; if both were as loud, on the one who was hit (F.over.by 'wake').
// F.noise 0..12. res.loud = { p, r } the noise each made; res.ev gets 'wake'. F.over.winner can be the one who did not land.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  var LOUD = { S: 2, F: 1, G: 0 }, WAKE = 12;
  function left(F) { return WAKE - F.noise; }
  R.NightRooms.add('sleeper', {
    LOUD: LOUD, WAKE: WAKE, fight: { hp: 14, hpMax: 14, hpR: 14, hpRMax: 14 },
    start: function (F) { F.noise = 0; },
    weight: function (F, s, w) { return 2 + MI.extra(F, w); },
    after: function (F, res) {
      var a = LOUD[res.p], b = LOUD[res.r]; res.loud = { p: a, r: b }; F.noise = Math.min(WAKE, F.noise + a + b); if (F.over || F.noise < WAKE) return;
      res.ev.push('wake'); F.over = { winner: a > b ? 'r' : b > a ? 'p' : res.won, by: 'wake' };
    },
    score: function (F) { return 0.8 * MI.health(F) + (left(F) < 5 ? 0.12 * (F.p.hand.G - F.r.hand.G) - 0.08 * (F.p.hand.S - F.r.hand.S) : 0); }, depth: 3,
    cards: function () { return [[['THE SLEEPER', 'DO NOT WAKE IT. EVERY BLOW THROWN MAKES NOISE: STRIKE 2, FEINT 1, GUARD NONE. HIS COUNT TOO.', 'AT 12 IT WAKES, AND IT ROLLS OVER ON WHOEVER WAS LOUDER JUST THEN. THAT ONE HAS LOST. AS LOUD: WHOEVER WAS HIT.']]]; },
    fact: function (F, k) { return LOUD[k] >= left(F) ? ['WAKES IT', false] : k === 'G' ? ['SILENT', true] : ['NOISE ' + LOUD[k], false]; },
    same: function (F, k) { if (!(F.r.hand[k] > 0) || 2 * LOUD[k] < left(F)) return null; var w = N.tie(F, k) === 'p'; return [w ? 'TIE: WINS' : 'TIE: LOST', w]; },      // as loud as he is: it wakes, and takes whoever was hit
    foot: function (F) { return left(F) + ' MORE WAKES IT. HITS TAKE ' + N.weight(F, 'p'); },
    told: function (r, F, head) { return head + '. ' + (F.over && F.over.by === 'wake' ? 'IT WAKES. ' + (F.over.winner === 'p' ? 'HE' : 'YOU') + (r.loud.p === r.loud.r ? F.over.winner === 'p' ? ' WAS HIT' : ' WERE HIT' : F.over.winner === 'p' ? ' WAS LOUDER' : ' WERE LOUDER') : lost(r) + (F.over && F.noise >= WAKE ? '. IT STIRS' : '. NOISE ' + F.noise + ' OF ' + WAKE)); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
