// SHOW ME MY RIVAL 2.0 - the goal of the Ossuary. A wall of nine niches, three columns, one for each kind. A blow you land lays a bone in the lowest free niche of its kind's column.
//   Three of your own in a line, upright, level or slanting, win (F.over.by 'line'). A full column takes no more; a full wall falls and is empty again.
// F.wall: nine places, row by row from below, columns S G F: null | 'p' | 'r'. res.bone = { i, side }; res.ev gets 'bone', or 'full' when the column is full, 'fall' when the wall falls.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  var L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function free(F, k) { var c = KS.indexOf(k), y; for (y = 0; y < 3; y++) if (!F.wall[y * 3 + c]) return y * 3 + c; return -1; }
  function line(F, s) { return L.filter(function (l) { return l.every(function (i) { return F.wall[i] === s; }); })[0] || null; }
  function wins(F, s, k) { var i = free(F, k), y; if (i < 0) return false; F.wall[i] = s; y = !!line(F, s); F.wall[i] = null; return y; }
  R.NightRooms.add('bones', {
    low: free, line: line, wins: wins, fight: { hp: 20, hpMax: 20, hpR: 20, hpRMax: 20 },
    start: function (F) { F.wall = [null, null, null, null, null, null, null, null, null]; },
    weight: function (F, s, w) { return 2 + MI.extra(F, w); },
    landed: function (F, w, k, res) {
      var i = free(F, k); if (i < 0) { res.ev.push('full'); return; } F.wall[i] = w; res.bone = { i: i, side: w }; res.ev.push('bone');
      if (line(F, w)) F.over = { winner: w, by: 'line' }; else if (F.wall.every(function (c) { return c; })) { F.wall = F.wall.map(function () { return null; }); res.ev.push('fall'); }
    },
    ends: function (F, s, k) { return wins(F, s, k); },
    score: function (F) {
      var v = 0.7 * MI.health(F); L.forEach(function (l) { var p = 0, r = 0; l.forEach(function (i) { if (F.wall[i] === 'p') p++; else if (F.wall[i] === 'r') r++; }); if (!r) v += [0, 0.05, 0.26][p]; if (!p) v -= [0, 0.05, 0.26][r]; }); return v;
    },
    cards: function () { return [[['THE OSSUARY', 'EACH KIND HAS ITS COLUMN IN THE WALL. LAND A BLOW AND YOU LAY A BONE THERE, ON TOP OF THE LAST.', 'THREE OF YOURS IN A LINE WIN: UP, ACROSS OR SLANTING.', 'HE LAYS HIS OWN. A FULL WALL FALLS DOWN, AND IT STARTS AGAIN.']]]; },
    fact: function (F, k) { return N.ends(F, 'p', k) ? ['ENDS IT', true] : free(F, k) < 0 ? ['NO ROOM', false] : wins(F, 'r', k) ? ['BLOCKS', true] : ['ROW ' + (Math.floor(free(F, k) / 3) + 1), false]; },
    foot: function (F) { var q = KS.filter(function (k) { return wins(F, 'r', k); })[0]; return q ? 'HIS ' + WORD[q] + ' MAKES THREE' : 'A HIT NOW TAKES ' + N.weight(F, 'p'); },
    told: function (r, F, head) { return head + '. ' + lost(r) + (r.ev.indexOf('full') >= 0 ? '. THE COLUMN IS FULL' : r.ev.indexOf('fall') >= 0 ? '. THE WALL FALLS' : F.over && F.over.by === 'line' ? '. THREE IN A LINE' : ''); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
