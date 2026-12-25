// SHOW ME MY RIVAL 2.0 - fight 5: the Feast: three dishes each. The place, the strip of facts and the moment it breaks open.
(function (R) {
  'use strict';
  var X = R.Rooms, NAME = X.NAME, strip = X.strip, evs = X.evs, sfx = X.sfx, breakOpen = X.breakOpen, half = X.half, fresh = X.fresh, tick = X.tick;
  var FS = {}, KS = ['S', 'G', 'F'], NO = { p: { S: 0, G: 0, F: 0 }, r: { S: 0, G: 0, F: 0 } };
  function ate() { return (FS.F && FS.F.room.ate) || NO; }

  R.Fights.add({
    id: 'feast', name: 'THE FEAST', sentence: 'feast', row: 5, hpR: 20, sloppy: 0.15, cfg: { hpP: 20 }, depth: 3, music: 'feast', fallbackMusic: 'boss',
    enter: fresh(FS),
    look: {
      look: 'feast', form: 'feast',
      pal: { paper: '#e7d3a6', mid: '#a9783b', ink: '#1b120c', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#f6f1e2', edge: '#1b120c' },
      back: function (d) {
        var i, A = ate(), tilt = (A.p.S + A.p.G + A.p.F - A.r.S - A.r.G - A.r.F) * 1.5, up = FS.stand || 0, k = up ? up * 150 : tilt * 5, a = FS.standSide === 'p' ? -1 : 1;
        d.fill('paper');
        for (i = 0; i < 9; i++) d.box(-340 + i * 85, 96 + (i % 2) * 8, 6, 300, 'mid', 0.4);          // the hall's hangings
        for (i = 0; i < 7; i++) { d.box(-270 + i * 90, 60, 3, 22, 'ink', 0.5); d.disc(-268 + i * 90, 88, 4, 'accent', 0.5); }
        if (FS.broken) for (i = 0; i < 10; i++) d.box(-300 + i * 64 + (i * 31 % 17), FS.end === 'S' ? 0 : 20 + (i * 47 % 50), 10, 10 + (i * 29 % 12), FS.end === 'F' ? 'accent' : 'mid', 0.7);   // what was on the table, thrown
        d.floor('ink');
        // the table: it leans to the one who has eaten more and stands on end when one of them is a single dish short.
        // Three dishes each: covered (a dome) until that kind has landed, then an empty plate
        if (up) d.poly([a * 20, 0, a * 44, 0, a * (44 - 20 * up), 40 + k, a * (20 - 20 * up), 40 + k], 'accent');
        else { d.poly([-150, 30 - k, 150, 30 + k, 150, 38 + k, -150, 38 - k], 'accent', 0.85); d.box(-140, 0, 6, 30 - k * 0.9, 'mid', 0.85); d.box(134, 0, 6, 30 + k * 0.9, 'mid', 0.85); d.poly([-150, 38 - k, 150, 38 + k, 150, 22 + k, -150, 22 - k], 'mid', 0.85);
          for (i = 0; i < 6; i++) { var who = i < 3 ? 'p' : 'r', x = i < 3 ? -132 + i * 34 : 64 + (i - 3) * 34, y = 38 + k * x / 150; d.box(x - 13, y, 26, 3, 'blade', 0.8); if (!A[who][KS[i % 3]]) d.poly([x - 11, y + 3, x + 11, y + 3, x + 8, y + 12, x, y + 16, x - 8, y + 12], who === 'p' ? 'blade' : 'red', 0.8); } }
      }
    },
    update: function (sc, dt) { FS.t += dt; FS.F = sc.F; FS.stand = Math.max(0, (FS.stand || 0) - dt * 0.5); },
    // three marks for each: the kinds landed so far. The one still missing blinks when it is the last
    draw: function (g, sc) {
      var y = strip(g, sc, 152), F = sc.view, a = F.room.ate, S = R.Rule.sentences.feast, D = R.D, side, i, x, k, c, need, on = (FS.t % 0.8) < 0.5;
      for (side = 0; side < 2; side++) {
        var w = side ? 'r' : 'p'; x = side ? 82 : 4; need = S.need(F, w);
        x += R.Font.draw(g, side ? 'HE' : 'YOU', x, y, side ? 18 : 10) || (side ? 12 : 18); x = side ? 98 : 26;
        for (i = 0; i < 3; i++) { k = KS[i]; c = a[w][k]; if (c) { D.rect(g, x - 2, y - 2, 13, 12, side ? 18 : 10); D.icon(g, k, x, y, 1); } else D.icon(g, k, x, y, need === k && on ? 23 : 4); x += 17; }
      }
    },
    on: function* (sc, res) {
      var e = evs(res, 'eat'), f = evs(res, 'full'), n;
      if (f) { FS.stand = 1; FS.standSide = f.side === 'p' ? 'r' : 'p'; sfx('deathblow'); R.Engine.shake(6, 0.6); sc.say(f.side === 'p' ? 'YOU LANDED ALL THREE KINDS. HE FALLS' : 'HE LANDED ALL THREE KINDS. YOU FALL', 2); yield 1.8; return; }
      if (res.over) return;
      if (e) {
        n = R.Rule.sentences.feast.need(sc.F, e.side); sfx('seal', { vol: 0.5 });
        if (n) {
          if (!FS.broken) { FS.stand = 1; FS.standSide = e.side; breakOpen(FS, sc, ''); }
          sc.say(e.side === 'p' ? 'LAND A ' + NAME[n] + ' NOW AND YOU WIN' : 'HE NEEDS ONLY A ' + NAME[n] + '. DO NOT LET IT LAND', 1.8); yield 1.6;
        } else { sc.say((e.side === 'p' ? 'YOU LANDED A ' : 'HE LANDED A ') + NAME[e.k] + '. TWO KINDS TO GO', 1); yield 0.8; }
      }
    }
  });

  if (R.Seven && R.Seven.slip) R.Seven.slip('feast', { sentence: 'feast', fight: 'feast' });   // it comes back in fight 7, word for word
})(globalThis.RIVAL = globalThis.RIVAL || {});
