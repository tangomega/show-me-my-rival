// SHOW ME MY RIVAL 2.0 - fight 6: the Blood Moon: your own past. The place, the strip of facts and the moment it breaks open.
(function (R) {
  'use strict';
  var X = R.Rooms, NAME = X.NAME, strip = X.strip, evs = X.evs, sfx = X.sfx, breakOpen = X.breakOpen, half = X.half, fresh = X.fresh, tick = X.tick;
  var MN = {};
  R.Fights.add({
    id: 'moon', name: 'THE BLOOD MOON', sentence: 'moon', row: 6, hpR: 30, sloppy: 0.05, depth: 3, music: 'moon', fallbackMusic: 'boss',
    enter: fresh(MN), update: tick(MN),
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
      if ((half(sc) || (sc.F.p.hp <= 5 && sc.F.r.hp <= 5)) && breakOpen(MN, sc, 'THE MOON COMES DOWN TO LOOK')) yield 1.6;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
