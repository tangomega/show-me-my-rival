// SHOW ME MY RIVAL 2.0 - the goal of the Quarry. Loose stone hangs over you both. A landed Strike adds 3 stones to the heap and a landed Feint 2, and they hurt for 2. A landed Guard brings the whole heap down on the other: it hurts for the heap and 1 more.
//   One heap for both. There is no second way to win; when the heap gives the last blow it is F.over.by 'heap'.
// F.heap. res.fell: stones that came down; res.ev gets 'stone' or 'slide'.
(function (R) {
  'use strict';
  var N = R.Night, MI = R.NightMind, KS = ['S', 'G', 'F'], WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  function lost(r) { return (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg; }
  var ADD = { S: 3, F: 2, G: 0 };
  R.NightRooms.add('quarry', {
    ADD: ADD, fight: { hp: 20, hpMax: 20, hpR: 20, hpRMax: 20 },
    start: function (F) { F.heap = 0; },
    weight: function (F, s, w, k) { return (k === 'G' ? 1 + F.heap : 2) + MI.extra(F, w); },
    landed: function (F, w, k, res) { if (k === 'G') { res.fell = F.heap; if (F.heap) res.ev.push('slide'); if (F.over && F.heap) F.over.by = 'heap'; F.heap = 0; } else { F.heap = Math.min(12, F.heap + ADD[k]); res.ev.push('stone'); } },
    score: function (F) { return 1.1 * MI.health(F) + 0.015 * F.heap * (F.p.hand.G + F.r.hand.S * 0 - F.r.hand.G); },
    cards: function () { return [[['THE QUARRY', 'A STRIKE THAT LANDS LOOSENS 3 STONES OVERHEAD, A FEINT 2.', 'A GUARD THAT LANDS BRINGS THEM ALL DOWN ON THE OTHER. ONE HEAP FOR YOU BOTH.']]]; },
    fact: function (F, k) { return N.ends(F, 'p', k) ? ['ENDS IT', true] : k === 'G' ? ['HITS ' + N.weight(F, 'p', 'G'), F.heap >= 3] : [(R.NightWatch && R.NightWatch.on ? 'HEAP +' : '2, HEAP +') + ADD[k], false]; },
    foot: function (F) { return F.heap ? 'HIS GUARD WOULD HIT YOU FOR ' + N.weight(F, 'r', 'G') : 'NOTHING HANGS OVER YOU YET'; },
    told: function (r, F, head) { return head + '. ' + lost(r) + (r.fell ? '. THE HEAP COMES DOWN' : r.ev.indexOf('stone') >= 0 ? '. ' + F.heap + ' STONES HANG' : ''); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
