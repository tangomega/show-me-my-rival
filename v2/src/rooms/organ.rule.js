// SHOW ME MY RIVAL 2.0 - the goal of the Organ. A tune of four notes stands open on the desk, each note a kind of blow. Whoever lands the note that is next plays it. Whoever plays the LAST note wins (F.over.by 'tune').
//   One tune for both: to play the third is to hand him the last. Whoever played the newest note loses every tie until the next one is played (own tie): so a note costs something.
// F.tune = four kinds, never the same twice running; F.note: how many are played; F.keys: who played the newest one. res.ev gets 'note'.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  var LONG = 4;
  R.NightRooms.add('organ', {
    LONG: LONG, fight: { hp: 20, hpMax: 20, hpR: 20, hpRMax: 20 },
    start: function (F) { var g = R.Game && R.Game.rng, i, q; F.tune = []; F.note = 0; F.keys = null; for (i = 0; i < LONG; i++) { q = KS.filter(function (k) { return k !== F.tune[i - 1]; }); F.tune.push(q[Math.floor((g && g.next ? g.next() : Math.random()) * q.length)]); } },
    weight: function (F, s, w, k) { return (F.tune[F.note] === k ? 4 : 2) + MI.extra(F, w); },
    landed: function (F, w, k, res) { if (F.tune[F.note] !== k) return; F.note++; F.keys = w; res.ev.push('note'); if (F.note >= LONG) F.over = { winner: w, by: 'tune' }; },
    tie: function (F) { return F.keys ? other(F.keys) : (F.p.hp < F.r.hp ? 'p' : F.r.hp < F.p.hp ? 'r' : F.took === 'p' ? 'r' : 'p'); },
    ends: function (F, s, k) { return F.note === LONG - 1 && F.tune[F.note] === k; },
    score: function (F) { return 0.85 * MI.health(F); }, depth: 3,
    cards: function () { return [[['THE ORGAN', 'THE TUNE HAS 4 NOTES, AND EACH IS A KIND OF BLOW. LAND THE NEXT ONE AND YOU PLAY IT: IT HITS FOR 4. BUT THEN EVERY TIE IS HIS UNTIL THE NEXT NOTE.', 'WHOEVER PLAYS THE LAST NOTE WINS. IT IS ONE TUNE FOR YOU BOTH.']]]; },
    fact: function (F, k) { return N.ends(F, 'p', k) ? ['ENDS IT', true] : F.tune[F.note] === k ? ['NOTE ' + (F.note + 1), true] : ['HITS ' + N.weight(F, 'p', k), false]; },
    foot: function (F) { return 'NEXT ' + WORD[F.tune[F.note]] + (F.note < LONG - 1 ? ', THEN ' + WORD[F.tune[F.note + 1]] : ', THE LAST'); },
    told: function (r, F, head) { return head + '. ' + lost(r) + (r.ev.indexOf('note') >= 0 ? '. NOTE ' + F.note + ' OF ' + LONG : ''); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
