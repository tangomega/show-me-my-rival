// SHOW ME MY RIVAL 2.0 - fight 1: the Nave: ground. The place, the strip of facts and the moment it breaks open.
(function (R) {
  'use strict';
  var X = R.Rooms, NAME = X.NAME, strip = X.strip, evs = X.evs, sfx = X.sfx, breakOpen = X.breakOpen, half = X.half, fresh = X.fresh, tick = X.tick;
  var NV = {};
  R.Fights.add({
    id: 'nave', name: 'THE NAVE', sentence: 'nave', row: 1, hpR: 18, sloppy: 0.6, depth: 3, music: 'nave', fallbackMusic: 'boss',
    room: { stones0: 2 }, enter: fresh(NV), update: tick(NV),
    look: {
      look: 'nave', form: 'nave',
      pal: { paper: '#cfd2d4', mid: '#8a9099', ink: '#14161b', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#ecc66c', edge: '#14161b' },
      back: function (d) {
        var i, st = NV.F && NV.F.room.stones ? NV.F.room.stones : { p: 2, r: 2 };
        d.fill('paper');
        for (i = 0; i < 7; i++) d.box(-330 + i * 110, 0, 26, 400, 'mid', 0.45);            // the pillars, far
        d.box(-400, 150, 800, 12, 'mid', 0.45);
        // his doors on the right, twice a man's height; they stand open once the place has broken
        d.box(150, 0, 86, 150, 'ink', 0.9); d.box(156, 0, 74, 142, NV.broken ? 'accent' : 'mid', 0.9);
        if (!NV.broken) d.box(191, 0, 4, 142, 'ink', 0.9); else d.tri(156, 0, 230, 0, 60, -40, 'accent', 0.9);
        d.box(-196, 0, 34, 62, 'ink', 0.9); d.box(-192, 0, 26, 56, 'mid', 0.9);              // your small door on the left
        d.floor('ink');
        for (i = -3; i <= 3; i++) d.box(i * 44 - 20, -7, 40, 4, (i < 0 ? -i <= st.p : i > 0 ? i <= st.r : true) ? 'mid' : 'ink');   // the stones still free behind each
      }
    },
    draw: function (g, sc) {
      var D = R.D, y = strip(g, sc), st = sc.view.room.stones, i, x = 4;
      if (!st) return;
      D.rect(g, x, y, 5, 8, 7); x += 8;                                                          // your door
      for (i = 0; i < 4; i++) { D.rect(g, x, y + 5, 7, 3, i < st.p ? 10 : 4); x += 9; }
      D.rect(g, x, y, 3, 8, 10); x += 6; D.rect(g, x, y, 3, 8, 18); x += 6;                       // you, him
      for (i = 0; i < 4; i++) { D.rect(g, x, y + 5, 7, 3, i < st.r ? 10 : 4); x += 9; }
      D.rect(g, x, y - 1, 8, 9, 23);                                                             // his doors
    },
    on: function* (sc, res) {
      var e = evs(res, 'step'), d = evs(res, 'door');
      if (d) { breakOpen(NV, sc, d.side === 'r' ? 'HE GOES OUT THROUGH HIS OWN DOORS' : 'HE WALKS YOU OUT OF THE SMALL DOOR'); sfx('deathblow'); yield 1.6; return; }
      if (e) {
        sc.say((e.side === 'r' ? 'HE STEPS BACK AND HOLDS SIX AGAIN. ' : 'YOU STEP BACK AND HOLD SIX AGAIN. ') + (e.left === 0 ? 'NO STONE LEFT' : e.left + ' LEFT'), 1.2); sfx('step'); yield 0.9;
        if (e.side === 'r' && e.left === 0 && breakOpen(NV, sc, 'HIS BACK IS ON THE DOORS. THEY GIVE')) yield 1.6;
      }
    }
  });

  if (R.Seven && R.Seven.slip) R.Seven.slip('nave', { sentence: 'nave', room: { stones0: 2 }, fight: 'nave' });   // it comes back in fight 7, word for word
})(globalThis.RIVAL = globalThis.RIVAL || {});
