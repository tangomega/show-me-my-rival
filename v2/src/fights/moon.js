// SHOW ME MY RIVAL 2.0 - fight 6: the Blood Moon: your own past. The place, the strip of facts and the moment it breaks open.
(function (R) {
  'use strict';
  var X = R.Rooms, NAME = X.NAME, strip = X.strip, evs = X.evs, sfx = X.sfx, breakOpen = X.breakOpen, half = X.half, fresh = X.fresh, tick = X.tick;
  var MN = {};
  // Two specks cross in front of the moon, and one shadow lands.
  function cross(g, r, u, D) {
    var cx = r.x + r.w / 2, cy = r.y + r.h * 0.42, fy = r.y + r.h * 0.86, R0 = r.w * 0.44, i;
    D.rect(g, r.x, r.y, r.w, r.h, 1); D.disc(g, cx, cy, R0, 18);
    D.rect(g, cx - R0 * 0.5, cy - R0 * 0.25, R0 * 0.3, 3, 1); D.rect(g, cx + R0 * 0.2, cy - R0 * 0.25, R0 * 0.3, 3, 1);                           // it looks
    D.rect(g, r.x, fy, r.w, r.y + r.h - fy, 2);
    for (i = 0; i < 9; i++) D.poly(g, [r.x + i * 22, fy, r.x + i * 22 + 8, fy, r.x + i * 22 + 4 + (i * 7 % 5), fy - 14 - (i * 13 % 16)], 2);
    var a = Math.min(1, u / 0.7), ax = r.x + 14 + (r.w - 28) * a, bx = r.x + r.w - 14 - (r.w - 28) * a, y = fy - Math.sin(a * Math.PI) * (fy - cy + 10);
    if (u < 0.7) { R.Rooms.hood(g, ax, y, 1); R.Rooms.him(g, bx, y, 1); if (Math.abs(a - 0.5) < 0.06) D.line(g, cx - 40, cy + 14, cx + 40, cy - 14, 10, 2); }
    else { R.Rooms.hood(g, r.x + r.w - 14, fy, 1); R.Rooms.him(g, r.x + 14, fy, 1); D.poly(g, [r.x + 14, fy, r.x + 14 + (u - 0.7) * 300, fy + 3, r.x + 14, fy + 4], 1); }   // one shadow, growing
    R.Font.draw(g, u < 0.7 ? 'THE MOON COMES DOWN TO LOOK' : 'ONE SHADOW LANDS', cx, r.y + r.h - 12, 10, { align: 'center' });
  }

  R.Fights.add({
    id: 'moon', name: 'THE BLOOD MOON', sentence: 'moon', row: 6, hpR: 34, sloppy: 0, depth: 3, music: 'moon', fallbackMusic: 'boss',
    enter: fresh(MN), update: tick(MN), moment: cross,
    look: {
      look: 'moon', form: 'moon',
      pal: { paper: '#e2c8b6', mid: '#a4655b', ink: '#160c0f', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#b3312b', edge: '#160c0f' },
      back: function (d) {
        var i, low = MN.F && MN.F.p.hp <= 5 && MN.F.r.hp <= 5, r = MN.broken ? 150 : 96;
        d.fill(low ? 'accent' : 'paper');
        d.disc(0, 150, r, low ? 'paper' : 'accent', 0.25);                                          // the moon, behind both; it comes nearer when the place breaks
        if (MN.broken) { d.box(-r * 0.5, 150 + r * 0.2, r * 0.3, 5, 'ink', 0.25); d.box(r * 0.2, 150 + r * 0.2, r * 0.3, 5, 'ink', 0.25); if (MN.end === 'S') d.box(-2, 150, 4, r * 0.7, 'ink', 0.25); if (MN.end === 'F') d.box(-r * 0.4, 150 - r * 0.4, r * 0.8, 3, 'ink', 0.25); }
        for (i = 0; i < 12; i++) d.tri(-330 + i * 60, 0, -300 + i * 60, 0, -315 + i * 60 + (i * 37 % 9), 30 + (i * 53 % 50), 'mid', 0.6);   // the reeds
        d.floor('ink');
      }
    },
    draw: function (g, sc) {
      var D = R.D, y = strip(g, sc), rm = sc.view.room, i, x = 4;
      if (!rm.path) { R.Font.draw(g, 'NO PATH YET: ' + (rm.cur ? rm.cur.length : 0) + ' OF 6', x, y, 7); return; }
      R.Font.draw(g, 'PATH', x, y, 7); x += 24;
      for (i = 0; i < rm.path.length; i++) { var now = i === rm.cur.length; if (now) D.rect(g, x - 2, y - 2, 11, 11, 18); D.icon(g, rm.path[i], x, y, now ? 10 : i < rm.cur.length ? 4 : 7); x += 13; }
    },
    on: function* (sc, res) {
      var p = evs(res, 'path'), on = evs(res, 'on'), off = evs(res, 'off'), rep = evs(res, 'repeat');
      if (on) { sc.say('HE WALKED YOUR PATH: DOUBLE', 1); yield 0.7; } else if (off) { sc.say('HE LEFT THE PATH: 1', 1); yield 0.6; }
      if (rep) { sc.say('YOUR OWN REPEAT CANNOT KILL. HE STANDS AT 1', 1.6); yield 1.3; }
      if (res.over) return;
      if (p) { sc.say('THE HAND YOU JUST THREW IS HIS PATH NOW', 1.4); sfx('seal', { vol: 0.6 }); yield 1.1; }
      if ((half(sc) || (sc.F.p.hp <= 5 && sc.F.r.hp <= 5)) && breakOpen(MN, sc, 'THE MOON COMES DOWN TO LOOK')) { sfx('deathblow'); yield* X.scene(MN, sc, 3.4, cross); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
