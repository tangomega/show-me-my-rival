// SHOW ME MY RIVAL 2.0 - fight 2: the Bell Tower: time. The place, the bell's one strip and the moment it tears loose.
(function (R) {
  'use strict';
  var X = R.Rooms, NAME = X.NAME, strip = X.strip, evs = X.evs, sfx = X.sfx, breakOpen = X.breakOpen, half = X.half, fresh = X.fresh, tick = X.tick;
  var BT = {};
  // The bell tears loose: it hangs, the rope parts, and then it is the floor, with the tower going past.
  function tearLoose(g, r, u, D) {
    var cx = r.x + r.w / 2, i, top = r.y, h = r.h, drop = u < 0.3 ? 0 : (u - 0.3) / 0.7, by = top + h * (0.3 + 0.3 * Math.min(1, drop * 3)), sw = u < 0.3 ? Math.sin(u * 40) * 6 * (1 - u / 0.3) : 0;
    D.rect(g, r.x, top, r.w, h, 4);
    for (i = 0; i < 10; i++) { var y = top + ((i * 53 + (drop > 0 ? -drop * 900 : 0)) % h + h) % h; D.rect(g, r.x + 2, y, 16, 9, 2); D.rect(g, r.x + r.w - 18, y + 20, 16, 9, 2); }   // the tower's stones, going up past them
    if (u < 0.3) D.rect(g, cx - 1 + sw / 2, top, 3, by - top - 40, 7); else { D.rect(g, cx - 1, top, 3, 18, 7); D.line(g, cx, top + 18, cx + 9, top + 30, 7, 1); }             // the rope, then its end
    D.poly(g, [cx - 26 + sw, by - 40, cx + 26 + sw, by - 40, cx + 44 + sw, by + 34, cx - 44 + sw, by + 34], 23); D.rect(g, cx - 48 + sw, by + 30, 96, 8, 23);
    R.Rooms.hood(g, cx - 22 + sw, by - 40, 1.6); R.Rooms.him(g, cx + 22 + sw, by - 40, 1.6);
    if (drop > 0) for (i = 0; i < 7; i++) D.rect(g, cx - 60 + i * 20, by + 44 + ((i * 37 + drop * 300) % 60), 1, 14, 10);                                             // air
    R.Font.draw(g, u < 0.3 ? 'ONE BLOW HAS RUNG TWICE' : 'THE BELL TEARS LOOSE', cx, top + h - 16, 10, { align: 'center' });
  }

  R.Fights.add({
    id: 'bell', name: 'THE BELL TOWER', sentence: 'bell', row: 2, hpR: 24, sloppy: 0.5, bookY: 25, depth: 3, music: 'bell', fallbackMusic: 'boss',
    enter: fresh(BT), update: tick(BT), moment: tearLoose,
    look: {
      look: 'bell', form: 'bell',
      pal: { paper: '#bcc6d6', mid: '#5f6b8c', ink: '#10131e', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#d7a544', edge: '#10131e' },
      back: function (d) {
        var i, f = BT.broken ? (BT.t - BT.t0) : 0, hb = BT.F && BT.F.room && BT.F.room.bell, sw = Math.sin(BT.t * 1.3) * (hb ? (hb.due <= BT.F.turn + 1 ? 16 : 11) : 5);   // it swings wider while a blow hangs, widest when it is about to fall
        if (BT.after) { R.Beats.after.bell.back(d); return; }                                       // after the fall: the foot of the tower, the bell is the floor
        d.fill('paper');
        if (!BT.broken || (R.Beats && R.Beats.moments && R.Beats.moments.bell)) {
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
      },
      over: function (d) { if (BT.after) R.Beats.after.bell.over(d); }
    },
    // The one thing this room adds to the screen: what hangs in the bell, whose it is, what it lands for and when it falls.
    // In the exchange it falls a second row says which blow turns it, and on whom.
    // the same strip in words, for a player who cannot see the picture (tools/player.js prints it)
    says: function (F) {
      var b = F.room.bell; if (!b) return ['BELL: EMPTY'];
      var now = b.due <= F.turn + 1, mine = b.side === 'p', ans = NAME[R.LOSES_TO[b.k]];
      return ['BELL: ' + NAME[b.k] + ', ' + (mine ? 'YOURS ' : 'HIS ') + b.dmg + ', ' + (now ? 'NOW' : 'NEXT TURN')].concat(now ? [mine ? 'HIS ' + ans + ' TURNS IT ON YOU' : 'YOUR ' + ans + ' TURNS IT ON HIM'] : []);
    },
    draw: function (g, sc) {
      var D = R.D, F = sc.view, b = F.room.bell, y = strip(g, sc, 140), x = 4, now, mine, ans;
      R.Font.draw(g, 'BELL', x, y, 7); x += 24;
      if (!b) { R.Font.draw(g, 'EMPTY', x, y, 5); return; }
      now = b.due <= F.turn + 1; mine = b.side === 'p'; ans = NAME[R.LOSES_TO[b.k]];
      D.icon(g, b.k, x, y, mine ? 23 : 18); x += 10;
      R.Font.draw(g, (mine ? 'YOURS ' : 'HIS ') + b.dmg, x, y, mine ? 23 : 18);
      R.Font.draw(g, now ? 'NOW' : 'NEXT TURN', 137, y, now && (BT.t * 3 | 0) % 2 ? 23 : 10, { align: 'right' });
      if (now && sc.picking && !sc.cardLines) {
        D.rect(g, 0, sc.rect.y + 12, 152, 11, 1);
        R.Font.draw(g, mine ? 'HIS ' + ans + ' TURNS IT ON YOU' : 'YOUR ' + ans + ' TURNS IT ON HIM', 4, sc.rect.y + 13, 10);
      }
    },
    on: function* (sc, res) {
      var fall = evs(res, 'rang') || evs(res, 'turned'), hung = evs(res, 'hung'), F = sc.F, v, who, i, n = 0, tore = false;
      if (fall) {
        // the bars and the strip go back to the moment before the bell fell, so that its blow is seen to land
        who = fall.what === 'rang' ? (fall.side === 'p' ? 'r' : 'p') : fall.side;
        for (i = 0; i < res.ev.length; i++) if (res.ev[i].t === 'hurt' && res.ev[i].why === 'bell') n += res.ev[i].n;
        v = R.Rule.clone(sc.def.view ? sc.def.view(F) : F); v[who].hp += n; v.room.bell = { side: fall.side, k: fall.k, dmg: fall.dmg, due: F.turn };
        sc.view = v; sc.lag[who] = v[who].hp;
        yield 0.25;
        if (fall.what === 'rang') sc.say('THE BELL LANDS ' + (fall.side === 'p' ? 'YOUR ' : 'HIS ') + NAME[fall.k] + ' AGAIN: ' + (who === 'p' ? 'YOU TAKE ' : 'HE TAKES ') + n, 2);
        else sc.say((who === 'p' ? 'HIS ' : 'YOUR ') + NAME[fall.by] + ' BEATS THE BELL\'S ' + NAME[fall.k] + ': ' + (who === 'p' ? 'YOU TAKE ' : 'HE TAKES ') + n, 2);
        sfx('seal', { vol: 0.9 }); sfx(fall.what === 'rang' ? 'hit' : 'clang', { vol: 1, pitch: 0.7 }); R.Engine.shake(2 + Math.min(4, n >> 1), 0.3);
        v[who].hp -= n; v.room.bell = null;
        yield 1.5;
        if (who === 'r' && !res.over) {   /* the first time the bell lands on HIM: your blow again, or his own turned by you */ tore = breakOpen(BT, sc, 'ONE BLOW HAS RUNG TWICE. THE BELL TEARS LOOSE'); if (tore) { sfx('deathblow'); yield* X.moment(BT, sc, 'bell', 3.2, tearLoose); } }
      }
      sc.view = sc.def.view ? sc.def.view(F) : F;
      if (res.over) return;
      if (hung) { sc.say((hung.side === 'p' ? 'YOUR ' : 'HIS ') + NAME[hung.k] + ' HANGS IN THE BELL: ' + hung.dmg, 1.2); sfx('seal', { vol: 0.5 }); yield 1.1; }
      if (!tore && half(sc)) { if (breakOpen(BT, sc, 'THE ROPE GIVES. THE BELL TEARS LOOSE')) { sfx('deathblow'); yield* X.moment(BT, sc, 'bell', 3.2, tearLoose); } }
    }
  });

  if (R.Seven && R.Seven.slip) R.Seven.slip('bell', { sentence: 'bell', fight: 'bell' });   // it comes back in fight 7, word for word
})(globalThis.RIVAL = globalThis.RIVAL || {});
