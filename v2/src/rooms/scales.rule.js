// SHOW ME MY RIVAL 2.0 - the goal of the Weigh House. Each of you stands in a pan of one great balance. A blow you land puts its weight in your pan: a Strike 3, a Guard 2, a Feint 1.
//   Exactly SEVEN wins (F.over.by 'seven'). More than seven, and your pan tips and is empty again.
// F.pan = { p, r }. res.ev gets 'weight', 'tip' when it was too much.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  var HEAVY = { S: 3, G: 2, F: 1 }, FULL = 7;
  function lacks(F, s) { return FULL - F.pan[s]; }
  R.NightRooms.add('scales', {
    HEAVY: HEAVY, FULL: FULL, fight: { hp: 18, hpMax: 18, hpR: 18, hpRMax: 18 },
    start: function (F) { F.pan = { p: 0, r: 0 }; },
    weight: function (F, s, w, k) { return F.watch && k && HEAVY[k] > lacks(F, s) ? 0 : 2 + MI.extra(F, w); },      // read from his body, what tips the pan does no harm
    landed: function (F, w, k, res) { F.pan[w] += HEAVY[k]; res.ev.push('weight'); if (F.pan[w] === FULL) F.over = { winner: w, by: 'seven' }; else if (F.pan[w] > FULL) { F.pan[w] = 0; res.ev.push('tip'); } },
    ends: function (F, s, k) { return lacks(F, s) === HEAVY[k]; },
    score: function (F) { function g(s) { var l = lacks(F, s), k = { 3: 'S', 2: 'G', 1: 'F' }[l]; return k ? 0.22 + 0.06 * F[s].hand[k] : l < 6 ? 0.12 : l < 7 ? 0.05 : 0; } return 0.75 * MI.health(F) + g('p') - g('r'); },
    cards: function () { return [[['THE WEIGH HOUSE', 'A BLOW YOU LAND WEIGHS IN YOUR PAN: STRIKE 3, GUARD 2, FEINT 1.', 'EXACTLY 7 WINS. MORE THAN 7, AND YOUR PAN TIPS OUT.', 'HE FILLS HIS OWN.']]]; },
    fact: function (F, k) { var l = lacks(F, 'p') - HEAVY[k]; return l === 0 || N.weight(F, 'p', k) >= F.r.hp ? ['ENDS IT', true] : l < 0 ? ['TOO MUCH', false] : ['MAKES ' + (F.pan.p + HEAVY[k]), false]; },
    foot: function (F) { var q = KS.filter(function (k) { return HEAVY[k] === lacks(F, 'r'); })[0]; return q ? 'HE LACKS ONLY A ' + WORD[q] : 'YOU ' + F.pan.p + ', HE ' + F.pan.r + ', OF ' + FULL; },
    told: function (r, F, head) { return head + '. ' + lost(r) + '. ' + (r.ev.indexOf('tip') >= 0 ? (r.won === 'p' ? 'YOUR PAN TIPS OUT' : 'HIS PAN TIPS OUT') : (r.won === 'p' ? 'YOUR PAN: ' : 'HIS PAN: ') + F.pan[r.won]); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
