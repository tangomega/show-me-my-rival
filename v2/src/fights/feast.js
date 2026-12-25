// SHOW ME MY RIVAL 2.0 - fight 5: the Feast: what crosses the table. The place, the strip of facts and the moment it breaks open.
(function (R) {
  'use strict';
  var X = R.Rooms, NAME = X.NAME, strip = X.strip, evs = X.evs, sfx = X.sfx, breakOpen = X.breakOpen, half = X.half, fresh = X.fresh, tick = X.tick;
  var FS = {};
  R.Fights.add({
    id: 'feast', name: 'THE FEAST', sentence: 'feast', row: 5, hpR: 30, sloppy: 0.15, depth: 3, music: 'feast', fallbackMusic: 'boss',
    enter: fresh(FS),
    look: {
      look: 'feast', form: 'feast',
      pal: { paper: '#e7d3a6', mid: '#a9783b', ink: '#1b120c', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#f6f1e2', edge: '#1b120c' },
      back: function (d) {
        var i, tilt = FS.F ? (FS.F.room.tilt || 0) : 0, up = FS.stand || 0, k = up ? up * 150 : tilt * 5, a = FS.standSide === 'p' ? -1 : 1;
        d.fill('paper');
        for (i = 0; i < 9; i++) d.box(-340 + i * 85, 96 + (i % 2) * 8, 6, 300, 'mid', 0.4);          // the hall's hangings
        for (i = 0; i < 7; i++) { d.box(-270 + i * 90, 60, 3, 22, 'ink', 0.5); d.disc(-268 + i * 90, 88, 4, 'accent', 0.5); }
        if (FS.broken) for (i = 0; i < 10; i++) d.box(-300 + i * 64 + (i * 31 % 17), FS.end === 'S' ? 0 : 20 + (i * 47 % 50), 10, 10 + (i * 29 % 12), FS.end === 'F' ? 'accent' : 'mid', 0.7);   // what was on the table, thrown
        d.floor('ink');
        // the table: it leans to the fuller hand and stands on end when one of them is on his last blow against four or more
        if (up) d.poly([a * 20, 0, a * 44, 0, a * (44 - 20 * up), 40 + k, a * (20 - 20 * up), 40 + k], 'accent');
        else { d.poly([-150, 30 - k, 150, 30 + k, 150, 38 + k, -150, 38 - k], 'accent', 0.85); d.box(-140, 0, 6, 30 - k * 0.9, 'mid', 0.85); d.box(134, 0, 6, 30 + k * 0.9, 'mid', 0.85); d.poly([-150, 38 - k, 150, 38 + k, 150, 22 + k, -150, 22 - k], 'mid', 0.85); }
      }
    },
    update: function (sc, dt) { FS.t += dt; FS.F = sc.F; FS.stand = Math.max(0, (FS.stand || 0) - dt * 0.5); },
    draw: function (g, sc) {
      var y = strip(g, sc), F = sc.view, a = R.Rule.live(F, 'p'), b = R.Rule.live(F, 'r');
      R.Font.draw(g, 'YOU HOLD ' + a + ', HE ' + b, 4, y, 10);
    },
    on: function* (sc, res) {
      var e = evs(res, 'eat'), s = evs(res, 'stand');
      if (e && !res.over) { sc.say(e.side === 'p' ? 'YOU EAT HIS ' + NAME[e.k] : 'HE EATS YOUR ' + NAME[e.k], 1); sfx('seal', { vol: 0.5 }); yield 0.7; }
      if (res.over) return;
      if (s) { FS.stand = 1; FS.standSide = s.thin; sfx('deathblow'); R.Engine.shake(5, 0.5); breakOpen(FS, sc, ''); sc.say(s.thin === 'p' ? 'THE TABLE STANDS UP. YOUR LAST BLOW HITS FOR 9' : 'THE TABLE STANDS UP. HIS LAST BLOW HITS FOR 9', 1.8); yield 1.6; }
      else if (half(sc) && breakOpen(FS, sc, 'HE SWEEPS THE TABLE CLEAR')) yield 1.4;
    }
  });

  if (R.Seven && R.Seven.slip) R.Seven.slip('feast', { sentence: 'feast', fight: 'feast' });   // it comes back in fight 7, word for word
})(globalThis.RIVAL = globalThis.RIVAL || {});
