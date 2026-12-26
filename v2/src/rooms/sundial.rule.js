// SHOW ME MY RIVAL 2.0 - the goal of the Eclipse. While the sun is up, whoever LANDS the blow takes a ray. While it is dark, whoever is HIT takes it. A Guard that lands turns day into night or night into day, after its own ray is counted.
//   Five rays win (F.over.by 'rays'). A hit takes 2.
// F.dark: bool, F.rays = { p, r }. res.ray = { side, dark }; res.ev gets 'ray', and 'flip'.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  var NEED = 5;
  R.NightRooms.add('sundial', {
    NEED: NEED, fight: { hp: 20, hpMax: 20, hpR: 20, hpRMax: 20 },
    start: function (F) { F.dark = false; F.rays = { p: 0, r: 0 }; },
    weight: function (F, s, w) { return 2 + MI.extra(F, w); },
    landed: function (F, w, k, res) { var s = F.dark ? other(w) : w; res.ray = { side: s, dark: F.dark }; if (F.over) return; F.rays[s]++; res.ev.push('ray'); if (F.rays[s] >= NEED) { F.over = { winner: s, by: 'rays' }; return; } if (k === 'G') { F.dark = !F.dark; res.ev.push('flip'); } },
    ends: function (F, s) { return !F.dark && F.rays[s] === NEED - 1; },
    score: function (F) { var c = [0, 0.1, 0.22, 0.38, 0.6, 1]; return 0.4 * MI.health(F) + c[F.rays.p] - c[F.rays.r]; }, depth: 3,
    cards: function () { return [[['THE ECLIPSE', 'BY DAY, WHOEVER LANDS A BLOW TAKES A RAY OF THE SUN. BY NIGHT, WHOEVER IS HIT TAKES IT.', 'A GUARD THAT LANDS GIVES ITS RAY FIRST, THEN TURNS DAY INTO NIGHT, OR NIGHT INTO DAY.', 'FIVE RAYS WIN.']]]; },
    fact: function (F, k) { return F.dark ? F.rays.r === NEED - 1 ? ['HE WINS', true] : ['RAY: HIS', false] : N.ends(F, 'p', k) ? ['ENDS IT', true] : [k === 'G' ? 'RAY, NIGHT' : 'RAY: YOURS', true]; },
    foot: function (F) { return (F.dark ? 'NIGHT: BE HIT' : 'DAY: LAND IT') + '. YOU ' + F.rays.p + ', HE ' + F.rays.r; },
    told: function (r, F, head) { return head + '. ' + lost(r) + '. ' + (r.ray.side === 'p' ? 'THE RAY IS YOURS' : 'THE RAY IS HIS') + (r.ev.indexOf('flip') >= 0 ? F.dark ? '. NIGHT FALLS' : '. DAY BREAKS' : ''); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
