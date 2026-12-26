// SHOW ME MY RIVAL 2.0 - the goal of the Draught. A length of broken wall with a drop at either end, and a wind that leans on one of you: F.edge 'p' or 'r' has his heels over the drop (his own end of the wall).
//   A Strike or a Feint that lands on the one at the edge breaks a stone (res.ev 'stone'). The wall has three to give, whoever stands there; with the third he falls (F.over.by 'fall').
//   A landed Guard, whosever, turns the wind: the other one stands at the edge now (res.ev 'turn').
// So with him at the edge your own Guard is the win you must not take. You start at the edge.
// Bots (v2/tools/lab_rooms.js, 4000 fights a line, 26 health each): random 26 of 100, always Guard 15, one turn ahead 72, knowing his habits 78; nearly all end by the fall, after 7 to 9 exchanges.
(function (R) {
  'use strict';
  var N = R.Night, STONES = 3;
  R.NightRooms.add('draught', {
    STONES: STONES, fight: { hp: 26, hpMax: 26, hpR: 26, hpRMax: 26 },
    start: function (F) { F.edge = 'p'; F.stones = STONES; },
    landed: function (F, w, k, res) {
      var l = w === 'p' ? 'r' : 'p'; if (k === 'G') { if (F.over) return; F.edge = F.edge === 'p' ? 'r' : 'p'; res.ev.push('turn'); }
      else if (F.edge === l) { F.stones--; res.ev.push('stone'); if (F.stones <= 0) F.over = { winner: w, by: 'fall' }; }
    },
    ends: function (F, s, k) { return k !== 'G' && F.edge !== s && F.stones <= 1; },
    worth: function (F, s, k) { var h = N.weight(F, s, k) / 4 + 0.4, d = STONES - F.stones; return k === 'G' ? h + (F.edge === s ? 1 : -1) * (0.8 + d * 0.8) : h + (F.edge !== s ? 0.8 + d * 0.8 : 0); },
    cards: function () { return [[['THE DRAUGHT', 'A STRIKE OR A FEINT ON THE ONE AT THE EDGE BREAKS A STONE. WITH THE THIRD STONE HE FALLS.', 'A GUARD THAT LANDS TURNS THE WIND: THEN THE OTHER ONE STANDS AT THE EDGE.', 'YOU START AT THE EDGE.']]]; },
    fact: function (F, k) { return k === 'G' ? F.edge === 'p' ? ['HIM: EDGE', true] : ['YOU: EDGE', false] : F.edge === 'r' ? F.stones <= 1 ? ['HE FALLS', true] : ['STONE, ' + N.weight(F, 'p', k), true] : ['HITS ' + N.weight(F, 'p', k), false]; },
    foot: function (F) { return F.edge === 'p' ? F.stones <= 1 ? 'LAST STONE, AND YOU STAND ON IT' : 'YOU ARE AT THE EDGE. GUARD TURNS IT' : 'HE IS AT THE EDGE. GUARD SAVES HIM'; },
    told: function (r, F, head) {
      var s = head + '. ' + (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; if (r.ev.indexOf('turn') >= 0) return s + '. THE WIND TURNS: ' + (F.edge === 'p' ? 'YOU ARE' : 'HE IS') + ' AT THE EDGE';
      return r.ev.indexOf('stone') < 0 ? s : s + (F.stones <= 0 ? '. THE LAST STONE GOES' : '. A STONE BREAKS');
    },
    top: function (g, F, y, sc, U) {
      var S = R.Soot, i, u = (R.Engine.real * 4 | 0) & 1; R.NightRooms.row(g, F, y, sc, U);
      for (i = 0; i < STONES; i++) { R.D.rect(g, 80 + i * 7, y + 6, 6, 5, i < F.stones ? S.ASH : S.DEEP); if (i < F.stones) R.D.rect(g, 80 + i * 7, y + 6, 6, 1, S.WHITE); }      // the wall between you; a pointer to the one who stands at its end
      if (F.edge === 'p') R.D.poly(g, [74 - u, y + 5, 68 - u, y + 8.5, 74 - u, y + 12], S.WHITE); else R.D.poly(g, [106 + u, y + 5, 112 + u, y + 8.5, 106 + u, y + 12], S.HIS);
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
