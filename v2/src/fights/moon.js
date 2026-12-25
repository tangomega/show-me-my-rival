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
    id: 'moon', name: 'THE BLOOD MOON', sentence: 'moon', row: 6, hpR: 26, sloppy: 0, cfg: { hpP: 24 }, bookY: 20, depth: 3, music: 'moon', fallbackMusic: 'boss',
    roomFor: function (run, rng) { return { path: R.Rule.sentences.moon.pathFrom(run && run.endings, rng) }; }, see: X.keepHp,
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
    // the five moons: white yours, red his, the one it shows now blinks, the ones to come are grey
    draw: function (g, sc) {
      var F = sc.view, D = R.D, S = R.Rule.sentences.moon, rm = F.room, i, x, o, y = sc.rect.y, W = R.Engine.W, on = (MN.t % 0.8) < 0.5, cur;
      D.rect(g, 0, y, W, 19, 1);
      R.Font.draw(g, 'YOU ' + S.count(F, 'p'), 4, y + 6, 10); R.Font.draw(g, 'HE ' + S.count(F, 'r'), W - 4, y + 6, 18, { align: 'right' });
      for (i = 0; i < 5; i++) {
        o = rm.took[i]; x = 36 + i * 22; cur = i === rm.took.length && !rm.full;
        D.rect(g, x, y + 1, 20, 17, cur ? (on ? 23 : 10) : 4); D.rect(g, x + 1, y + 2, 18, 15, o === 'p' ? 10 : o === 'r' ? 18 : 1);
        D.icon(g, rm.path[i], x + 6, y + 5, o === 'p' ? 1 : o === 'r' || cur ? 10 : 7);
      }
    },
    // the rule shown once instead of explained: a moon with a sign, that blow lands, the moon is taken
    ready: function* (sc) {
      var seen = R.Save && R.Save.data && R.Save.data.seen, k = sc.F.room.path[0];
      if (!seen || seen.moonshow) return; seen.moonshow = true;
      yield* X.scene(MN, sc, 5.2, function (g, r, u, D) {
        var cx = r.x + r.w / 2, fy = r.y + r.h * 0.74, land = u > 0.42, t = Math.max(0, Math.min(1, (u - 0.5) / 0.2)), i, mx, my;
        D.rect(g, r.x, r.y, r.w, r.h, 1); D.rect(g, r.x, fy, r.w, r.y + r.h - fy, 2);
        for (i = 4; i >= 0; i--) { mx = r.x + 26 + i * 32; my = r.y + 34; if (i === 0) { mx = mx + (cx - 40 - mx) * t; my = my + (fy - 66 - my) * t; } D.disc(g, mx, my, i ? 12 : 15, i ? 4 : t > 0 ? 10 : 18); D.icon(g, sc.F.room.path[i], Math.round(mx) - 4, Math.round(my) - 4, i ? 7 : t > 0 ? 1 : 10); }
        X.hood(g, cx - 34 + (land ? 12 : 0), fy, 2.6); X.him(g, cx + 38 + (land ? 10 : 0), fy, 2.8);
        if (land && u < 0.55) for (i = 0; i < 6; i++) D.line(g, cx + 24, fy - 20, cx + 24 + Math.cos(i * 1.05) * 24, fy - 20 + Math.sin(i * 1.05) * 24, 10, 2);
        if (land) D.icon(g, k, cx - 10, fy - 30, 10, 2);
        R.Font.draw(g, u < 0.42 ? 'THE MOON SHOWS A ' + NAME[k] : u < 0.72 ? 'YOU LAND A ' + NAME[k] : 'THAT MOON IS YOURS. TAKE THREE', cx, r.y + r.h - 24, 10, { align: 'center' });
        if (u >= 0.72) R.Font.draw(g, 'HE WANTS THREE TOO', cx, r.y + r.h - 12, 18, { align: 'center' });
      });
    },
    on: function* (sc, res) {
      var e = evs(res, 'piece'), f = evs(res, 'full'), me;
      if (f) { sfx('deathblow'); R.Engine.shake(6, 0.6); sc.say(f.side === 'p' ? 'THREE MOONS ARE YOURS. HE FALLS' : 'THREE MOONS ARE HIS. YOU FALL', 2); yield 1.8; return; }
      if (res.over) return;
      if (e) { me = e.side === 'p'; sfx('seal', { vol: 0.6 }); sc.say((me ? 'YOU TAKE THIS MOON' : 'HE TAKES THIS MOON') + (e.n === 2 ? (me ? '. ONE MORE AND YOU WIN' : '. ONE MORE AND YOU LOSE') : '') + '. NEXT: ' + NAME[e.next], 1.8); yield 1.5; }
      if ((half(sc) || (sc.F.p.hp <= 5 && sc.F.r.hp <= 5)) && breakOpen(MN, sc, 'THE MOON COMES DOWN TO LOOK')) { sfx('deathblow'); yield* X.moment(MN, sc, 'moon', 3.4, cross); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
