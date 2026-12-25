// SHOW ME MY RIVAL 2.0 - fight 2: the Bell Tower: time. The place, the strip of facts and the moment it breaks open.
(function (R) {
  'use strict';
  var X = R.Rooms, NAME = X.NAME, strip = X.strip, evs = X.evs, sfx = X.sfx, breakOpen = X.breakOpen, half = X.half, fresh = X.fresh, tick = X.tick;
  var BT = {};
  R.Fights.add({
    id: 'bell', name: 'THE BELL TOWER', sentence: 'bell', row: 2, hpR: 28, sloppy: 0.6, depth: 3, music: 'bell', fallbackMusic: 'boss',
    enter: fresh(BT), update: tick(BT),
    look: {
      look: 'bell', form: 'bell',
      pal: { paper: '#bcc6d6', mid: '#5f6b8c', ink: '#10131e', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#d7a544', edge: '#10131e' },
      back: function (d) {
        var i, f = BT.broken ? (BT.t - BT.t0) : 0, sw = Math.sin(BT.t * 1.3) * 8;
        d.fill('paper');
        if (!BT.broken) {
          d.box(-300, 170, 600, 16, 'ink', 0.5); d.box(-150, 0, 14, 400, 'mid', 0.5); d.box(136, 0, 14, 400, 'mid', 0.5);
          d.box(-4 + sw * 0.3, 150, 8, 30, 'ink', 0.6);                                           // the bell, hanging, twice his height
          d.poly([-34 + sw, 150, 34 + sw, 150, 50 + sw, 70, -50 + sw, 70], 'accent', 0.6); d.box(-54 + sw, 62, 108, 10, 'accent', 0.6);
          d.box(-3 + sw * 1.6, 44, 6, 22, 'ink', 0.6);
          for (i = 0; i < 5; i++) d.box(-120 + i * 60 + (i % 2) * 7, 0, 2, 400, 'ink', 0.8);        // the ropes
          d.floor('ink');
        } else {
          // the bell is the floor now and the tower goes past: down the shaft (kill), out over the town (mercy), into water (betrayal)
          var v = BT.end === 'G' ? 0 : 1, sp = f * 260;
          if (v) for (i = 0; i < 9; i++) { d.box(-170, ((i * 70 + sp) % 630) - 120, 30, 26, 'mid', 0.7); d.box(140, ((i * 70 + 35 + sp) % 630) - 120, 30, 26, 'mid', 0.7); }
          else for (i = 0; i < 9; i++) d.box(((i * 90 - sp * 0.6) % 810 + 810) % 810 - 400, 4 + (i * 37 % 30), 50, 22 + (i * 53 % 40), 'mid', 0.5);
          if (BT.end === 'F') for (i = 0; i < 6; i++) d.box(-400, -30 + i * 22 + Math.sin(BT.t * 2 + i) * 3, 800, 3, 'mid', 0.9);
          d.poly([-150, 0, 150, 0, 110, -400, -110, -400], 'accent'); d.box(-160, -6, 320, 8, 'accent');
        }
      }
    },
    draw: function (g, sc) {
      var D = R.D, y = strip(g, sc), ring = sc.view.room.ring || [], i, x = 4, F = sc.view;
      R.Font.draw(g, 'BELL', x, y, 7); x += 26;
      for (i = 0; i < ring.length; i++) { var e = ring[i], k = F[e.side].slots[e.slot].k; D.icon(g, k, x, y, e.side === 'p' ? 10 : 18); R.Font.draw(g, String(Math.max(1, e.due - F.turn + 1)), x + 8, y, 23); x += 16; }
    },
    on: function* (sc, res) {
      var a = evs(res, 'again'), b = evs(res, 'back');
      if (b && !res.over) { sc.say((b.side === 'p' ? 'YOUR ' : 'HIS ') + NAME[b.k] + ' COMES BACK', 1); sfx('seal', { vol: 0.6 }); yield 0.8; }
      if (res.over) return;
      if ((a && a.side === 'p') || half(sc)) { if (breakOpen(BT, sc, a && a.side === 'p' ? 'ONE BLOW HAS RUNG TWICE. THE BELL TEARS LOOSE' : 'THE ROPE GIVES. THE BELL TEARS LOOSE')) { sfx('deathblow'); yield 1.8; } }
    }
  });

  if (R.Seven && R.Seven.slip) R.Seven.slip('bell', { sentence: 'bell', fight: 'bell' });   // it comes back in fight 7, word for word
})(globalThis.RIVAL = globalThis.RIVAL || {});
