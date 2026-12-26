// SHOW ME MY RIVAL 2.0 - the goal of the Icehouse. You both stand on one round sheet of ice with black water about it. Whatever blow lands, whoever lands it, slides you both one step: a Strike, a Guard and a Feint each their own way,
//   three ways that cancel each other. If a blow slides you over the edge, the one who was hit goes in (F.over.by 'water'). Blows are not spent here.
// F.at = [x, y] on a board of six-sided fields, [0, 0] the middle, WAY[k] a step; the edge is at distance RIM. res.slid = { from, to, k }, res.ev gets 'slide'.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  var WAY = { S: [1, 0], G: [0, -1], F: [-1, 1] }, RIM = 3;
  function far(x, y) { return Math.max(Math.abs(x), Math.abs(y), Math.abs(x + y)); }
  function goes(F, k) { return far(F.at[0] + WAY[k][0], F.at[1] + WAY[k][1]); }
  R.NightRooms.add('ice', {
    WAY: WAY, RIM: RIM, far: far, goes: goes, free: true, fight: { hp: 18, hpMax: 18, hpR: 18, hpRMax: 18 },
    start: function (F) { F.at = [0, 0]; },
    weight: function (F, s, w) { return 2 + MI.extra(F, w); },
    landed: function (F, w, k, res) { var a = F.at; F.at = [a[0] + WAY[k][0], a[1] + WAY[k][1]]; res.slid = { from: a, to: F.at, k: k }; res.ev.push('slide'); if (far(F.at[0], F.at[1]) >= RIM) F.over = { winner: w, by: 'water' }; },
    after: function (F, res) { MI.free(F, res); },
    tie: function (F) { return F.took === 'p' ? 'r' : 'p'; },
    same: function (F, k) { var y = N.tie(F, k) === 'p'; return [goes(F, k) >= RIM ? y ? 'SAME: HE IN' : 'SAME: YOU IN' : y ? 'TIE: YOURS' : 'TIE: HIS', y]; },
    ends: function (F, s, k) { return goes(F, k) >= RIM; },
    score: function (F) { return 0.9 * MI.health(F); },
    cards: function () { return [[['THE ICEHOUSE', 'EVERY BLOW THAT LANDS SLIDES YOU BOTH ONE STEP. STRIKE, GUARD AND FEINT EACH SLIDE THEIR OWN WAY.', 'WHOEVER IS HIT OVER THE EDGE GOES INTO THE WATER.', 'BLOWS ARE NOT USED UP IN HERE.']]]; },
    fact: function (F, k) { return goes(F, k) >= RIM ? ['HE GOES IN', true] : [goes(F, k) === RIM - 1 ? 'TO THE RIM' : 'INWARD', false]; },
    foot: function (F) { var q = KS.filter(function (k) { return goes(F, k) >= RIM; }); return q.length ? 'OVER THE EDGE: ' + q.map(function (k) { return WORD[k]; }).join(' OR ') : 'NO BLOW GOES OVER FROM HERE'; },
    told: function (r, F, head) { return head + '. ' + (F.over && F.over.by === 'water' ? (r.won === 'p' ? 'HE GOES IN' : 'YOU GO IN') : lost(r) + '. YOU BOTH SLIDE'); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
