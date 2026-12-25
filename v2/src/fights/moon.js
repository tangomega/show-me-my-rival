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
    id: 'moon', name: 'THE BLOOD MOON', sentence: 'moon', row: 6, hpR: 24, sloppy: 0, cfg: { hpP: 22 }, bookY: 20, depth: 3, music: 'moon', fallbackMusic: 'boss',
    enter: fresh(MN), update: tick(MN), moment: cross,
    look: {
      look: 'moon', form: 'moon',
      pal: { paper: '#e2c8b6', mid: '#a4655b', ink: '#160c0f', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#b3312b', edge: '#160c0f' },
      back: function (d, cam) {
        if (MN.after) { R.Beats.after.moon.back(d, cam, MN.end); return; }                          // after the crossing: the moon stays cut in two
        var i, low = MN.F && MN.F.p.hp <= 5 && MN.F.r.hp <= 5, r = MN.broken ? 150 : 96;
        d.fill(low ? 'accent' : 'paper');
        d.disc(0, 150, r, low ? 'paper' : 'accent', 0.25);                                          // the moon, behind both; it comes nearer when the place breaks
        if (MN.broken && MN.end === 'S') d.box(-2, 150, 4, r * 0.7, 'ink', 0.25);
        for (i = 0; i < 12; i++) d.tri(-330 + i * 60, 0, -300 + i * 60, 0, -315 + i * 60 + (i * 37 % 9), 30 + (i * 53 % 50), 'mid', 0.6);   // the reeds
        d.floor('ink');
      }
    },
    // your last hand in the order you threw it. The place he stands at now is his red one, with what it means beside it
    draw: function (g, sc) {
      var D = R.D, rm = sc.view.room, i, x = 4, y = sc.rect.y, W = R.Engine.W, k = R.Rule.sentences.moon.pathNow(sc.view), p = rm.path || rm.cur;
      D.rect(g, 0, y, W, 19, 1);
      R.Font.draw(g, rm.path ? 'YOUR LAST HAND' : 'HE WATCHES YOUR HAND', 4, y + 1, 7);
      for (i = 0; i < 6; i++) { var now = rm.path && i === rm.cur.length; if (now) D.rect(g, x - 2, y + 9, 12, 10, 18); if (p[i]) D.icon(g, p[i], x, y + 10, now ? 10 : rm.path && i < rm.cur.length ? 4 : rm.path ? 7 : 10); else D.rect(g, x + 2, y + 14, 4, 1, 4); x += 14; }
      if (k) { R.Font.draw(g, 'HIS ' + NAME[k], W - 4, y + 1, 18, { align: 'right' }); R.Font.draw(g, 'HITS DOUBLE', W - 4, y + 10, 18, { align: 'right' }); }
    },
    on: function* (sc, res) {
      var p = evs(res, 'path'), on = evs(res, 'on'), off = evs(res, 'off');
      if (on) { sc.say('HE COPIED YOUR ' + NAME[res.r.k] + ': DOUBLE', 1); yield 0.7; } else if (off) { sc.say('NOT WHAT YOU THREW HERE LAST TIME: HE HITS FOR 1', 1.2); yield 0.8; }
      if (res.over) return;
      if (p) { sc.say('NOW HE WILL COPY THE HAND YOU JUST THREW', 1.4); sfx('seal', { vol: 0.6 }); yield 1.1; }
      if ((half(sc) || (sc.F.p.hp <= 5 && sc.F.r.hp <= 5)) && breakOpen(MN, sc, 'THE MOON COMES DOWN TO LOOK')) { sfx('deathblow'); yield* X.moment(MN, sc, 'moon', 3.4, cross); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
