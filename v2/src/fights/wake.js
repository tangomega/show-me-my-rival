// SHOW ME MY RIVAL 2.0 - fight 4: the Wake: a burden one of the two carries. The place, the strip of facts and the moment it breaks open.
(function (R) {
  'use strict';
  var X = R.Rooms, NAME = X.NAME, strip = X.strip, evs = X.evs, sfx = X.sfx, breakOpen = X.breakOpen, half = X.half, fresh = X.fresh, tick = X.tick;
  var WK = {};
  // The coffin swung out of the grave: it leaves the hole on its strap, goes round once and comes down on him.
  function swing(g, r, u, D) {
    var cx = r.x + r.w / 2, fy = r.y + r.h * 0.72, i, a = 0.86 + Math.min(1, u / 0.82) * 5.47, len = 78, hit = u > 0.82;
    D.rect(g, r.x, r.y, r.w, r.h, 7); D.rect(g, r.x, fy, r.w, r.y + r.h - fy, 1);
    for (i = 0; i < 7; i++) { var mx = r.x + 8 + i * 27; D.rect(g, mx, fy - 34 - (u > 0.4 ? 3 : 0), 9, 34, 4); D.poly(g, [mx - 2, fy - 34, mx + 11, fy - 34, mx + 4, fy - 48 - (u > 0.4 ? 3 : 0)], 4); }      // the mourners look up
    D.rect(g, cx - 16, fy, 32, 40, 10); D.rect(g, cx - 13, fy, 26, 37, 1);                                                                      // the grave
    R.Rooms.hood(g, cx - 34, fy, 1.8); R.Rooms.him(g, cx + 44 + (hit ? (u - 0.82) * 220 : 0), fy - (hit ? Math.sin((u - 0.82) / 0.18 * Math.PI) * 30 : 0), 1.8);
    var px = cx - 30, py = fy - 20, ex = px + Math.cos(a) * len * (0.6 + Math.pow(Math.min(1, u / 0.82), 3) * 0.4), ey = py + Math.sin(a) * len * (0.6 + Math.pow(Math.min(1, u / 0.82), 3) * 0.4);
    D.line(g, px, py, ex, ey, 18, 2);                                                                                                           // the red strap
    D.poly(g, [ex - 9, ey - 16, ex + 9, ey - 16, ex + 12, ey + 6, ex + 6, ey + 18, ex - 6, ey + 18, ex - 12, ey + 6], 1); D.rect(g, ex - 1, ey - 8, 2, 16, 23); D.rect(g, ex - 5, ey - 2, 10, 2, 23);
    if (hit) for (i = 0; i < 6; i++) D.line(g, ex, ey, ex + Math.cos(i) * 26, ey + Math.sin(i * 1.7) * 22, 10, 1);
    R.Font.draw(g, 'THE COFFIN COMES OUT OF THE GRAVE', cx, r.y + r.h - 16, 10, { align: 'center' });
  }

  R.Fights.add({
    id: 'wake', name: 'THE WAKE', sentence: 'wake', row: 4, hpR: 16, sloppy: 0.1, cfg: { hpP: 18 }, depth: 3, music: 'wake', fallbackMusic: 'boss',
    enter: fresh(WK), update: tick(WK), moment: swing,
    look: {
      look: 'wake', form: 'wake',
      pal: { paper: '#d8d3c3', mid: '#8c897b', ink: '#15130f', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#e4b24e', edge: '#15130f' },
      back: function (d) {
        var i, h = WK.F && WK.F.room.holder === 'p' ? -1 : 1, x;
        if (WK.after) { R.Beats.after.wake.back(d); return; }                                       // after it: the grave stands open and they all bow
        d.fill('paper');
        for (i = 0; i < 8; i++) { x = -300 + i * 86 + (i * 37 % 20); d.box(x, 0, 16, 58 + (i * 53 % 24), 'mid', 0.5); d.tri(x - 4, 58 + (i * 53 % 24), x + 20, 58 + (i * 53 % 24), x + 8, 84 + (i * 53 % 24), 'mid', 0.5); }   // the mourners, far, in their horned cloths
        if (WK.broken) { d.box(-400, 96, 800, 5, 'ink', 0.5); for (i = 0; i < 12; i++) d.box(-380 + i * 66, 101, 2, WK.end === 'S' ? 60 : 24, WK.end === 'F' ? 'accent' : 'ink', 0.5); }  // the strap comes down over all of them
        for (i = 0; i < 6; i++) { d.box(-160 + i * 64, 0, 3, 14, 'ink', 0.9); d.box(-160 + i * 64, 14, 3, 4, 'accent', 0.9); }   // candles
        d.floor('ink');
        d.box(-26, -60, 52, 60, 'paper'); d.box(-22, -60, 44, 56, 'ink');                           // the open grave between them
        // the coffin stands behind whoever carries it, upright, a head taller than he is
        x = 0; d.poly([x - 14, 0, x + 14, 0, x + 18, 62, x + 8, 84, x - 8, 84, x - 18, 62], 'ink'); d.poly([x - 10, 4, x + 10, 4, x + 13, 60, x + 6, 78, x - 6, 78, x - 13, 60], 'mid'); d.box(x - 1, 30, 3, 34, 'accent'); d.box(x - 7, 52, 15, 3, 'accent');
      },
      // after it: whoever carries the coffin has it on his back, in every drawing
      under: function (d, w) { if (WK.after && WK.view) { var you = WK.view.room.holder === 'p'; R.Beats.after.wake.carried(d, you ? w.you : w.he, you ? 1 : -1, WK.end); } }
    },
    draw: function (g, sc) {
      var y = strip(g, sc), h = sc.view.room.holder;
      R.Font.draw(g, h === 'p' ? 'YOU CARRY THE COFFIN' : 'HE CARRIES THE COFFIN', 4, y, h === 'p' ? 23 : 18);
    },
    on: function* (sc, res) {
      var c = evs(res, 'coffin'); if (res.over) return;                // the last blow is the picture, nothing after it
      if (c && c.n >= 5) { sc.say(c.to === 'r' ? 'THE COFFIN SWINGS OUT OF THE GRAVE: ' + c.n : 'HE SWINGS THE COFFIN: ' + c.n, 1.3); sfx('deathblow'); R.Engine.shake(5, 0.4); yield 1; }
      else if (c) { sc.say(c.to === 'r' ? 'NOW HE CARRIES IT' : 'NOW YOU CARRY IT', 1); yield 0.7; }
      else if (res.won && !res.over) { sc.say((res.won === 'p' ? 'HE STILL CARRIES THE COFFIN' : 'YOU STILL CARRY THE COFFIN'), 1); yield 0.7; }
      // it swings out of the grave when YOU land it: at a blow of 4 or more, or once he has lost a third (waiting for half, some fights ended without it)
      if (!res.over && c && c.to === 'r' && (c.n >= 4 || sc.F.r.hp * 3 <= sc.F.r.max * 2) && breakOpen(WK, sc, 'THE STRAP COMES DOWN. THEY ALL LOOK UP')) yield* X.moment(WK, sc, 'wake', 2.6, swing);
    }
  });

  if (R.Seven && R.Seven.slip) R.Seven.slip('wake', { sentence: 'wake', fight: 'wake' });   // it comes back in fight 7, word for word
})(globalThis.RIVAL = globalThis.RIVAL || {});
