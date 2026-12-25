// SHOW ME MY RIVAL 2.0 - fight 5: the Feast: three dishes between them. The place, the strip of facts and the moment it breaks open.
(function (R) {
  'use strict';
  var X = R.Rooms, NAME = X.NAME, strip = X.strip, evs = X.evs, sfx = X.sfx, breakOpen = X.breakOpen, half = X.half, fresh = X.fresh, tick = X.tick;
  var FS = {}, KS = ['S', 'G', 'F'], NONE = { S: null, G: null, F: null };
  function dishes() { return (FS.F && FS.F.room.dish) || NONE; }
  R.Fights.add({
    id: 'feast', name: 'THE FEAST', sentence: 'feast', row: 5, hpR: 26, sloppy: 0.15, cfg: { hpP: 26 }, bookY: 20, depth: 3, music: 'feast', fallbackMusic: 'boss',
    enter: fresh(FS),
    look: {
      look: 'feast', form: 'feast',
      pal: { paper: '#e7d3a6', mid: '#a9783b', ink: '#1b120c', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#f6f1e2', edge: '#1b120c' },
      back: function (d) {
        var i, A = dishes(), tilt = 0, up = FS.stand || 0, k = up ? up * 150 : tilt * 5, a = FS.standSide === 'p' ? -1 : 1;
        for (i = 0; i < 3; i++) tilt += A[KS[i]] === 'p' ? 1.5 : A[KS[i]] === 'r' ? -1.5 : 0;
        if (!up) k = tilt * 5;
        d.fill('paper');
        for (i = 0; i < 9; i++) d.box(-340 + i * 85, 96 + (i % 2) * 8, 6, 300, 'mid', 0.4);          // the hall's hangings
        for (i = 0; i < 7; i++) { d.box(-270 + i * 90, 60, 3, 22, 'ink', 0.5); d.disc(-268 + i * 90, 88, 4, 'accent', 0.5); }
        if (FS.broken) for (i = 0; i < 10; i++) d.box(-300 + i * 64 + (i * 31 % 17), FS.end === 'S' ? 0 : 20 + (i * 47 % 50), 10, 10 + (i * 29 % 12), FS.end === 'F' ? 'accent' : 'mid', 0.7);   // what was on the table, thrown
        d.floor('ink');
        // the table: it leans to the one who holds more and stands on end when one of them is a single dish short.
        // The three dishes stand in the middle until a kind lands, then on the side of the one who holds them, in his colour
        if (up) d.poly([a * 20, 0, a * 44, 0, a * (44 - 20 * up), 40 + k, a * (20 - 20 * up), 40 + k], 'accent');
        else { d.poly([-150, 30 - k, 150, 30 + k, 150, 38 + k, -150, 38 - k], 'accent', 0.85); d.box(-140, 0, 6, 30 - k * 0.9, 'mid', 0.85); d.box(134, 0, 6, 30 + k * 0.9, 'mid', 0.85); d.poly([-150, 38 - k, 150, 38 + k, 150, 22 + k, -150, 22 - k], 'mid', 0.85);
          for (i = 0; i < 3; i++) { var o = A[KS[i]], x = (o === 'p' ? -112 : o === 'r' ? 112 : 0) + (i - 1) * 30, y = 38 + k * x / 150; d.box(x - 13, y, 26, 3, 'blade', 0.8); d.poly([x - 11, y + 3, x + 11, y + 3, x + 8, y + 12, x, y + 17, x - 8, y + 12], o === 'p' ? 'blade' : o === 'r' ? 'red' : 'mid', 0.8); } }
      }
    },
    update: function (sc, dt) { FS.t += dt; FS.F = sc.F; FS.stand = Math.max(0, (FS.stand || 0) - dt * 0.5); },
    // The one who loses by the goal keeps his health on the bar: it is the third dish that puts him down, not the hit
    see: function (F) { if (!F.room.full) return F; var C = R.Rule.clone(F); C[R.Rule.other(F.room.full)].hp = F.room.hp; return C; },
    // three dishes, one for each kind: white yours, red his, empty nobody's. The one that would win it blinks
    draw: function (g, sc) {
      var r = sc.rect, F = sc.view, d = F.room.dish, S = R.Rule.sentences.feast, D = R.D, i, x, k, o, y = r.y, on = (FS.t % 0.8) < 0.5, np = S.need(F, 'p'), nr = S.need(F, 'r');
      D.rect(g, 0, y, R.Engine.W, 19, 1);
      R.Font.draw(g, 'YOURS ' + S.count(F, 'p'), 4, y + 6, 10); R.Font.draw(g, 'HIS ' + S.count(F, 'r'), R.Engine.W - 4, y + 6, 18, { align: 'right' });
      for (i = 0; i < 3; i++) {
        k = KS[i]; o = d[k]; x = 54 + i * 25;
        D.rect(g, x, y + 1, 22, 17, (np === k || nr === k) && on ? 23 : 7); D.rect(g, x + 1, y + 2, 20, 15, o === 'p' ? 10 : o === 'r' ? 18 : 1);
        D.icon(g, k, x + 7, y + 5, o === 'p' ? 1 : 10);
      }
    },
    on: function* (sc, res) {
      var e = evs(res, 'dish'), f = evs(res, 'full'), n, me;
      if (f) { FS.stand = 1; FS.standSide = f.side === 'p' ? 'r' : 'p'; sfx('deathblow'); R.Engine.shake(6, 0.6); sc.say(f.side === 'p' ? 'YOU HOLD ALL THREE DISHES. HE FALLS' : 'HE HOLDS ALL THREE DISHES. YOU FALL', 2); yield 1.8; return; }
      if (res.over) return;
      if (e) {
        n = R.Rule.sentences.feast.need(sc.F, e.side); me = e.side === 'p'; sfx('seal', { vol: 0.5 });
        if (n && !FS.broken) { FS.stand = 1; FS.standSide = e.side; breakOpen(FS, sc, ''); }
        sc.say((me ? (e.from ? 'YOU TAKE HIS ' : 'YOU TAKE THE ') : (e.from ? 'HE TAKES YOUR ' : 'HE TAKES THE ')) + NAME[e.k] + (n ? (me ? '. YOU LACK ONLY THE ' : '. HE LACKS ONLY THE ') + NAME[n] : ''), 1.6); yield n ? 1.5 : 0.9;
      }
    }
  });

  if (R.Seven && R.Seven.slip) R.Seven.slip('feast', { sentence: 'feast', fight: 'feast' });   // it comes back in fight 7, word for word
})(globalThis.RIVAL = globalThis.RIVAL || {});
