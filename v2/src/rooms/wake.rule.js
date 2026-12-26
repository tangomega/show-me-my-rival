// SHOW ME MY RIVAL 2.0 - the goal of the Wake. One coffin: who carries it hits in full, the other one's blows do half. Who is hit with the coffin carries it from then on. He starts.
//   There is no second way to win: the coffin is the only thing that hits hard enough. A blow that ends the fight with it is F.over.by 'coffin', one with bare hands stays 'hp'.
// F.coffin = 'p' | 'r': on whose back it is (what S.o.coffin.who draws). res.box: who carried it when the blow fell; res.ev gets 'coffin' when it changes backs.
// Bots (v2/tools/lab_rooms.js, 4000 fights a line): random 39 of 100, always Guard 32, one turn ahead 55, two turns ahead 76 to 80 (a lab of its own); the coffin gives the last blow in 68. One turn ahead nobody needs to think of the coffin; two turns ahead it pays.
(function (R) {
  'use strict';
  var N = R.Night;
  function other(s) { return s === 'p' ? 'r' : 'p'; }
  R.NightRooms.add('wake', {
    fight: { hp: 28, hpMax: 28, hpR: 28, hpRMax: 28 },
    start: function (F) { F.coffin = 'r'; },
    weight: function (F, s, w) { var c = s === 'p' && F.coalOn ? 4 : 0; return F.coffin === s ? (w - c) * 2 + c : w; },      // in full: 2, 4, 6, 8, 10; half of it: 1, 2, 3, 4, 5. The coal stays 4
    landed: function (F, w, k, res) { res.box = F.coffin; if (F.coffin !== w) return; F.coffin = other(w); res.ev.push('coffin'); if (F.over) F.over.by = 'coffin'; },
    worth: function (F, s, k) { return N.weight(F, s, k) / 4 + 0.4 - (F.coffin === s ? 0.5 : 0); },
    cards: function () { return [[['THE WAKE', 'WHO CARRIES THE COFFIN HITS IN FULL, THE OTHER DOES HALF, AND WHO IS HIT WITH IT CARRIES IT NEXT.', 'HE CARRIES IT FIRST. NO HEALTH LEFT, AND YOU LIE IN IT.']]]; },
    fact: function (F, k) { return N.ends(F, 'p', k) ? ['ENDS IT', true] : ['HITS ' + N.weight(F, 'p', k), F.coffin === 'p']; },
    foot: function (F) { return (F.coffin === 'p' ? 'YOU CARRY IT' : 'HE CARRIES IT') + '. HIS HITS TAKE ' + N.weight(F, 'r'); },
    told: function (r, F, head) { return head + '. ' + (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg + (r.ev.indexOf('coffin') < 0 ? '' : r.won === 'p' ? '. THE COFFIN IS HIS NOW' : '. THE COFFIN IS YOURS NOW'); },
    top: function (g, F, y, sc, U) {
      var S = R.Soot, me = F.coffin === 'p', x = me ? 72 : 108, c = me ? S.WHITE : S.HIS; R.NightRooms.row(g, F, y, sc, U);      // the box stands on the side of the one who carries it
      R.D.poly(g, [x - 3, y, x + 3, y, x + 5, y + 4, x + 3, y + 13, x - 3, y + 13, x - 5, y + 4], c); R.D.rect(g, x - 1, y + 2, 2, 8, S.INK); R.D.rect(g, x - 3, y + 4, 6, 2, S.INK);
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
