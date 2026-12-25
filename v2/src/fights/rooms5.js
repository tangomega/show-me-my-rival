// SHOW ME MY RIVAL 2.0 - fights 1, 2, 4, 5 and 6: the Nave, the Bell Tower, the Wake, the Feast and the Blood Moon.
// Each is a place in the one look (paper, a middle tone, ink, one accent), the room's own sentence (its .rule.js), a strip
// that shows the sentence's state as facts, and the moment the place breaks open. Rules and bot numbers: ROOMS2.md.
(function (R) {
  'use strict';
  var NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function lastEnding() { var run = R.Game && R.Game.run, e = run && run.endings; return e && e.length ? e[e.length - 1] : null; }
  function strip(g, sc, w) { var r = sc.rect; R.D.rect(g, 0, r.y, w || 118, 12, 1); return r.y + 2; }
  function evs(res, what) { for (var i = 0; i < res.ev.length; i++) if (res.ev[i].t === 'room' && res.ev[i].what === what) return res.ev[i]; return null; }
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* no sound is not a fault */ } }
  function loud(x) { try { if (R.Audio.intensity) R.Audio.intensity(x); } catch (e) { /* same */ } }
  // The place breaks open once, when he is at half his health or when the room's own moment comes, whichever is first.
  function breakOpen(S, sc, text) { if (S.broken) return false; S.broken = true; S.t0 = S.t; loud(0.8); sfx('guard_break', { vol: 0.9 }); R.Engine.shake(4, 0.5); sc.say(text, 2); return true; }
  function half(sc) { return sc.F.r.hp > 0 && sc.F.r.hp * 2 <= sc.F.r.max; }
  function fresh(S) { return function (sc) { S.broken = false; S.t = 0; S.t0 = 0; S.end = lastEnding(); S.F = sc.F; loud(0.3); }; }
  function tick(S) { return function (sc, dt) { S.t += dt; S.F = sc.F; }; }

  // ---------------------------------------------------------------- 1. the Nave: ground
  var NV = {};
  R.Fights.add({
    id: 'nave', name: 'THE NAVE', sentence: 'nave', row: 1, hpR: 18, sloppy: 0.6, depth: 3, music: 'nave', fallbackMusic: 'boss',
    room: { stones0: 2 }, enter: fresh(NV), update: tick(NV),
    look: {
      look: 'nave', form: 'nave',
      pal: { paper: '#cfd2d4', mid: '#8a9099', ink: '#14161b', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#ecc66c', edge: '#14161b' },
      back: function (d) {
        var i, st = NV.F && NV.F.room.stones ? NV.F.room.stones : { p: 2, r: 2 };
        d.fill('paper');
        for (i = 0; i < 7; i++) d.box(-330 + i * 110, 0, 26, 400, 'mid', 0.45);            // the pillars, far
        d.box(-400, 150, 800, 12, 'mid', 0.45);
        // his doors on the right, twice a man's height; they stand open once the place has broken
        d.box(150, 0, 86, 150, 'ink', 0.9); d.box(156, 0, 74, 142, NV.broken ? 'accent' : 'mid', 0.9);
        if (!NV.broken) d.box(191, 0, 4, 142, 'ink', 0.9); else d.tri(156, 0, 230, 0, 60, -40, 'accent', 0.9);
        d.box(-196, 0, 34, 62, 'ink', 0.9); d.box(-192, 0, 26, 56, 'mid', 0.9);              // your small door on the left
        d.floor('ink');
        for (i = -3; i <= 3; i++) d.box(i * 44 - 20, -7, 40, 4, (i < 0 ? -i <= st.p : i > 0 ? i <= st.r : true) ? 'mid' : 'ink');   // the stones still free behind each
      }
    },
    draw: function (g, sc) {
      var D = R.D, y = strip(g, sc), st = sc.view.room.stones, i, x = 4;
      if (!st) return;
      D.rect(g, x, y, 5, 8, 7); x += 8;                                                          // your door
      for (i = 0; i < 4; i++) { D.rect(g, x, y + 5, 7, 3, i < st.p ? 10 : 4); x += 9; }
      D.rect(g, x, y, 3, 8, 10); x += 6; D.rect(g, x, y, 3, 8, 18); x += 6;                       // you, him
      for (i = 0; i < 4; i++) { D.rect(g, x, y + 5, 7, 3, i < st.r ? 10 : 4); x += 9; }
      D.rect(g, x, y - 1, 8, 9, 23);                                                             // his doors
    },
    on: function* (sc, res) {
      var e = evs(res, 'step'), d = evs(res, 'door');
      if (d) { breakOpen(NV, sc, d.side === 'r' ? 'HE GOES OUT THROUGH HIS OWN DOORS' : 'HE WALKS YOU OUT OF THE SMALL DOOR'); sfx('deathblow'); yield 1.6; return; }
      if (e) {
        sc.say((e.side === 'r' ? 'HE STEPS BACK AND HOLDS SIX AGAIN. ' : 'YOU STEP BACK AND HOLD SIX AGAIN. ') + (e.left === 0 ? 'NO STONE LEFT' : e.left + ' LEFT'), 1.2); sfx('step'); yield 0.9;
        if (e.side === 'r' && e.left === 0 && breakOpen(NV, sc, 'HIS BACK IS ON THE DOORS. THEY GIVE')) yield 1.6;
      }
    }
  });

  // ---------------------------------------------------------------- 2. the Bell Tower: time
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

  // ---------------------------------------------------------------- 4. the Wake: a burden one of the two carries
  var WK = {};
  R.Fights.add({
    id: 'wake', name: 'THE WAKE', sentence: 'wake', row: 4, hpR: 22, sloppy: 0.1, depth: 3, music: 'wake', fallbackMusic: 'boss',
    enter: fresh(WK), update: tick(WK),
    look: {
      look: 'wake', form: 'wake',
      pal: { paper: '#d8d3c3', mid: '#8c897b', ink: '#15130f', blade: '#ffffff', mask: '#ffffff', red: '#c8141c', accent: '#e4b24e', edge: '#15130f' },
      back: function (d) {
        var i, h = WK.F && WK.F.room.holder === 'p' ? -1 : 1, x;
        d.fill('paper');
        for (i = 0; i < 8; i++) { x = -300 + i * 86 + (i * 37 % 20); d.box(x, 0, 16, 58 + (i * 53 % 24), 'mid', 0.5); d.tri(x - 4, 58 + (i * 53 % 24), x + 20, 58 + (i * 53 % 24), x + 8, 84 + (i * 53 % 24), 'mid', 0.5); }   // the mourners, far, in their horned cloths
        if (WK.broken) { d.box(-400, 96, 800, 5, 'ink', 0.5); for (i = 0; i < 12; i++) d.box(-380 + i * 66, 101, 2, WK.end === 'S' ? 60 : 24, WK.end === 'F' ? 'accent' : 'ink', 0.5); }  // the strap comes down over all of them
        for (i = 0; i < 6; i++) { d.box(-160 + i * 64, 0, 3, 14, 'ink', 0.9); d.box(-160 + i * 64, 14, 3, 4, 'accent', 0.9); }   // candles
        d.floor('ink');
        d.box(-26, -60, 52, 60, 'paper'); d.box(-22, -60, 44, 56, 'ink');                           // the open grave between them
        // the coffin stands behind whoever carries it, upright, a head taller than he is
        x = h * 96; d.poly([x - 14, 0, x + 14, 0, x + 18, 62, x + 8, 84, x - 8, 84, x - 18, 62], 'ink'); d.poly([x - 10, 4, x + 10, 4, x + 13, 60, x + 6, 78, x - 6, 78, x - 13, 60], 'mid'); d.box(x - 1, 30, 3, 34, 'accent'); d.box(x - 7, 52, 15, 3, 'accent');
      }
    },
    draw: function (g, sc) {
      var y = strip(g, sc), h = sc.view.room.holder;
      R.Font.draw(g, h === 'p' ? 'YOU CARRY THE COFFIN' : 'HE CARRIES THE COFFIN', 4, y, h === 'p' ? 23 : 18);
    },
    on: function* (sc, res) {
      var c = evs(res, 'coffin');
      if (c && c.n >= 5) { sc.say(c.to === 'r' ? 'THE COFFIN SWINGS OUT OF THE GRAVE: ' + c.n : 'HE SWINGS THE COFFIN: ' + c.n, 1.3); sfx('deathblow'); R.Engine.shake(5, 0.4); yield 1; }
      else if (c) { sc.say(c.to === 'r' ? 'NOW HE CARRIES IT' : 'NOW YOU CARRY IT', 1); yield 0.7; }
      else if (res.won && !res.over) { sc.say((res.won === 'p' ? 'A BARE HAND: 1. HE STILL CARRIES IT' : 'A BARE HAND: 1. YOU STILL CARRY IT'), 1); yield 0.7; }
      if (!res.over && ((c && c.n >= 5 && c.to === 'r') || half(sc)) && breakOpen(WK, sc, 'THE STRAP COMES DOWN. THEY ALL LOOK UP')) yield 1.6;
    }
  });

  // ---------------------------------------------------------------- 5. the Feast: what crosses the table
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

  // ---------------------------------------------------------------- 6. the Blood Moon: your own past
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

  // ---------------------------------------------------------------- fight 7: the rooms come back as slips, word for word
  // The Blood Moon never returns. Health is the stage's own; the Nave keeps its two stones.
  if (R.Seven && R.Seven.slip) {
    R.Seven.slip('nave', { sentence: 'nave', room: { stones0: 2 }, fight: 'nave' });
    R.Seven.slip('bell', { sentence: 'bell', fight: 'bell' });
    R.Seven.slip('wake', { sentence: 'wake', fight: 'wake' });
    R.Seven.slip('feast', { sentence: 'feast', fight: 'feast' });
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
