// SHOW ME MY RIVAL 2.0 - the goal of the Leak. Before a blow you may CALL SAME: you say he will throw the kind you throw.
//   right: nobody is hurt, he sinks a third.   wrong: you sink a third, and the blows count as ever.   Who has sunk three times is gone (F.over.by 'water').
// F.sink = { p, r } 0..3, F.call: you have called for this turn. res.ev gets 'right' or 'wrong'; res.dmg is 0 after a right call.
// Bots (v2/tools/lab_rooms.js, 4000 fights a line, 20 health each): random 23 of 100, never calling but thinking one turn ahead 56, knowing his habits and calling 80 in only 5 exchanges.
(function (R) {
  'use strict';
  var N = R.Night, DEEP = 3, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  R.NightRooms.add('leak', {
    DEEP: DEEP, fight: { hp: 20, hpMax: 20, hpR: 20, hpRMax: 20 },
    start: function (F) { F.sink = { p: 0, r: 0 }; F.call = false; },
    landed: function (F, w, k, res) { var l = w === 'p' ? 'r' : 'p'; if (!F.call || res.p !== res.r) return; F[l].hp = res.was; res.dmg = 0; F.over = null; },
    after: function (F, res) {
      if (!F.call) return; F.call = false; if (res.p === res.r) { F.sink.r++; res.won = 'p'; res.ev.push('right'); } else { F.sink.p++; res.ev.push('wrong'); }
      if (!F.over && F.sink.r >= DEEP) F.over = { winner: 'p', by: 'water' }; else if (!F.over && F.sink.p >= DEEP) F.over = { winner: 'r', by: 'water' };
    },
    cards: function () { return [[['THE LEAK', 'CALL SAME, THEN THROW WHAT YOU THINK HE THROWS. IF YOU ARE RIGHT, HE SINKS.', 'IF YOU ARE WRONG, YOU SINK, AND HIS BLOW COUNTS.', 'WHOEVER SINKS THREE TIMES IS GONE.']]]; },
    options: function (F) { return [{ id: 'same', s: F.call ? 'SAME! NOW THROW HIS BLOW' : 'CALL SAME', on: F.call }]; },
    act: function (F, id) { if (id !== 'same') return false; F.call = !F.call; try { R.Audio.sfx('splash', { pitch: F.call ? 0.8 : 1.3, vol: 0.6 }); } catch (e) { /* silent */ } return true; },
    fact: function (F, k) { return F.call ? F.r.hand[k] > 0 ? ['SINKS HIM', true] : ['HE HAS NONE', false] : ['HITS ' + N.weight(F, 'p', k), false]; },
    same: function (F, k) { return F.call ? F.r.hand[k] > 0 ? ['IF HE DOES', false] : ['YOU SINK', false] : null; },
    told: function (r, F, head) {
      if (r.ev.indexOf('right') >= 0) return 'BOTH ' + WORD[r.p] + '. YOU SAID SO: HE SINKS';
      return head + '. ' + (r.won === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg + (r.ev.indexOf('wrong') >= 0 ? '. NOT THE SAME: YOU SINK' : '');
    },
    top: function (g, F, y, sc, U) {
      var S = R.Soot, i, x; R.NightRooms.row(g, F, y, sc, U);      // three marks each on the side of a pole; the water climbs from below
      for (i = 0; i < DEEP; i++) { x = 65 + i * 7; R.D.rect(g, x, y + 3, 5, 8, S.DEEP); if (i < F.sink.p) { R.D.rect(g, x, y + 3, 5, 8, S.BONE); R.D.rect(g, x, y + 3, 5, 1, S.INK); R.D.rect(g, x + 1, y + 5, 3, 1, S.INK); } x = 111 - i * 7; R.D.rect(g, x, y + 3, 5, 8, S.DEEP); if (i < F.sink.r) { R.D.rect(g, x, y + 3, 5, 8, S.BONE); R.D.rect(g, x, y + 3, 5, 1, S.INK); R.D.rect(g, x + 1, y + 5, 3, 1, S.INK); } }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
