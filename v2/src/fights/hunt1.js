// SHOW ME MY RIVAL 2.0 - the ruthless fight 7, first stage: the steps. He walks at you down a road under a black
// sun. The further he is thrown back, the smaller he stands on the road. When no step is left he has you: the
// beating, which is played, not watched: one press at the top of it kicks him off and takes back half of it.
(function (R) {
  'use strict';
  var KICK = 3;
  function far(gap) { return Math.max(0.34, 1 - gap * 0.125); }
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* silent */ } }

  function* beating(sc, ev) {
    var E = R.Engine, F = sc.F, n = ev.n, first = !R.Save.data.seen.beat, hits = first ? 30 : 14, B = { t: 0, count: 0, h: 0, vh: 0, phase: 'grab', kick: null, ring: 0, flash: 0, x: 0, done: false };
    sc.hud = false; sc.cover = function (g) { sc.beatPhase = B.phase; drawBeating(g, sc, B); };
    try { if (R.Audio.pummel) R.Audio.pummel(true); } catch (e) { /* silent */ }
    sfx('guard_break'); E.shake(4, 0.3); yield 0.55;
    B.phase = 'up';
    for (var i = 1; i <= hits; i++) {
      B.count = i; B.vh = 34 + i * 3; B.flash = 0.05;
      sfx('hit', { vol: 0.6 + i / hits * 0.5, pitch: 0.8 + i / hits * 0.7 }); E.shake(2 + Math.round(i / hits * 3), 0.08);
      if (E.buzz) E.buzz([8]);
      yield Math.max(0.055, 0.30 - i * (first ? 0.011 : 0.022));
      if (!first && sc.tapped()) break;                      // a beating you have seen may be cut short
    }
    // the top of it: one press kicks him off
    B.phase = 'top'; B.ring = 1; sc.taps = 0;
    var win = 1.1, t = 0;
    sfx('seal');
    while (t < win && B.kick === null) { yield 0; t += 1 / 60; B.ring = 1 - t / win; if (t > 0.12 && sc.tapped()) B.kick = true; }
    if (B.kick === null) B.kick = false;
    if (B.kick) {
      B.phase = 'kick'; B.flash = 0.12; sfx('clang', { vol: 1 }); sfx('whoosh_s'); E.shake(4, 0.25);
      R.Rule.heal(F, 'p', KICK, null);
      yield 0.9;
    } else {
      B.phase = 'line'; sfx('whoosh_s', { pitch: 0.6 }); yield 0.38;
      B.phase = 'hit'; B.flash = 0.16; sfx('deathblow', { vol: 1.2 }); sfx('hit', { vol: 1.3, pitch: 0.45 }); E.hitStop(0.22); E.shake(7, 0.5);
      if (E.buzz) E.buzz([90]);
      yield 0.3;
      B.phase = 'orbit'; yield 1.5;
      B.phase = 'crash'; B.flash = 0.1; sfx('hit', { vol: 1.1, pitch: 0.6 }); E.shake(6, 0.4); yield 0.6;
    }
    R.Save.data.seen.beat = true;
    try { if (R.Audio.pummel) R.Audio.pummel(false); } catch (e) { /* silent */ }
    sc.cover = null; sc.hud = true;
    sc.view = F; sc.lag.p = F.p.hp;
    sc.say(B.kick ? 'YOU KICKED HIM OFF: ' + (F.room.beat - KICK) + '. YOUR ' + R.NAME[ev.k] + ' IS TORN' : 'HE HAD YOU: ' + F.room.beat + '. YOUR ' + R.NAME[ev.k] + ' IS TORN');
    if (sc.stage.setFar) sc.stage.setFar(far(F.room.gap));
    yield 0.8;
  }

  // The real thing (v2/src/fights/hunt.beat.js, R.HuntShow): the first game's beatings, in order UP, DOWN, OUT, SKYLINE by
  // how often he has caught you in this fight, so never the same twice in a row; the short version of one seen before;
  // and its hold-on, TAP NOW before the biggest blow, which takes back what the kick of the stand-in took back.
  function real() { return !!(R.HuntShow && R.HuntShow.ready && R.HuntShow.ready()); }
  function* beatingReal(sc, ev) {
    var F = sc.F, n = (Math.max(1, F.room.caught | 0) - 1) % 4, out = null;
    if (n === sc.beatLast) n = (n + 1) % 4;
    sc.beatLast = n;
    try { out = yield* R.HuntShow.beat(sc, n, { short: R.HuntShow.seen(n), brace: true, window: 0.6 }); }
    catch (e) { if (typeof console !== 'undefined') console.error('the hunt, beating ' + n + ': ' + (e && e.stack || e)); }
    // The line states what happened, from the state: a sentence that keeps the beating open (F.room.pend) is answered
    // through R.Hunt.press, which may mend the blow; this stage's own hunt.steps gives back KICK and mends nothing.
    var hp0 = F.p.hp + (ev.beat || 0), pr = null;
    if (F.room.pend && R.Hunt && R.Hunt.press) { try { pr = R.Hunt.press(F, !!(out && out.braced)); } catch (e2) { pr = null; } }
    else if (out && out.braced) R.Rule.heal(F, 'p', KICK, null);
    R.Save.data.seen.beat = true;
    sc.view = F; sc.lag.p = F.p.hp;
    sc.say((out && out.braced ? 'YOU HELD ON' : 'HE HAD YOU') + '. HEALTH -' + Math.max(0, hp0 - F.p.hp) + '\nYOUR ' + R.NAME[ev.k] + (F.p.tears[ev.k] > 0 ? ' IS TORN' : ' IS WHOLE'));
    if (sc.stage.setFar) sc.stage.setFar(far(F.room.gap));
    yield 0.8;
  }

  function drawBeating(g, sc, B) {
    var E = R.Engine, D = R.D, W = E.W, H = E.H, t = E.time, i;
    if (B.vh > 0) { B.h += B.vh * 0.016 * 6; B.vh *= 0.86; }
    var h = B.h, sky = h < 500 ? 12 : h < 1400 ? 7 : 1, ink = sky === 1 ? 10 : 1;
    D.rect(g, 0, 0, W, H, sky);
    if (B.flash > 0) { B.flash -= 0.016; D.rect(g, 0, 0, W, H, 23); }
    // the ground falls away, then the round of the earth
    if (h < 500) { D.rect(g, 0, H - 60 + h * 0.5, W, H, 1); D.disc(g, 132, 70 + h * 0.2, 26, 1); }
    else D.disc(g, W / 2, H + 520 - Math.min(380, (h - 500) * 0.3), 560, sky === 1 ? 5 : 1);
    if (sky === 1) for (i = 0; i < 24; i++) D.rect(g, (i * 53) % W, ((i * 97 + Math.floor(h * 0.4)) % H), 1, 1, 10);
    for (i = 0; i < 7; i++) { var ly = ((i * 61 + h * 2.2) % (H + 40)) - 20; D.rect(g, (i * 37) % W, ly, 1, 16, ink); }    // speed
    if (B.phase === 'grab') { R.Fig.draw(g, { who: 'r', pose: 'hitF', x: 112, y: H - 62, s: 2.4, flip: true, t: t, cols: { body: 1, blade: 23, mask: 10, scarf: 18 }, noBlade: true }); R.Fig.draw(g, { who: 'p', pose: 'recoil', x: 70, y: H - 100, s: 1.4, cols: { body: 3, dark: 1 }, noBlade: true }); return; }
    var cy = Math.round(H * 0.42);
    if (B.count > 0 && (B.phase === 'up' || B.phase === 'top')) R.Font.draw(g, String(B.count), W >> 1, cy - 96, sky === 1 ? 4 : 13, { align: 'center', scale: 9 });
    if (B.phase === 'up' || B.phase === 'top') {
      var bob = Math.round(B.vh * 0.25);
      R.Fig.draw(g, { who: 'p', pose: 'fly', x: W / 2 - 4, y: cy - bob, s: 1.2, cols: { body: sky === 1 ? 11 : 3, dark: 1 }, noBlade: true });
      R.Fig.draw(g, { who: 'r', pose: B.vh > 18 ? 'hitF' : 'windF', x: W / 2 + 22, y: cy + 46 - (B.vh > 18 ? 12 : 0), s: 1.5, flip: true, t: t, cols: { body: sky === 1 ? 5 : 1, mask: 10, scarf: 18, blade: 23 }, noBlade: true });
    }
    if (B.phase === 'top') {
      var rr = Math.round(14 + B.ring * 46);
      D.disc(g, W / 2, cy - 22, rr + 2, 23); D.disc(g, W / 2, cy - 22, rr, sky);
      R.Fig.draw(g, { who: 'p', pose: 'fly', x: W / 2 - 4, y: cy, s: 1.2, cols: { body: sky === 1 ? 11 : 3, dark: 1 }, noBlade: true });
      D.rect(g, 0, H - 64, W, 30, 1); R.Font.draw(g, 'TAP: KICK HIM OFF', W >> 1, H - 56, 23, { align: 'center', scale: 1 });
      D.rect(g, 20, H - 42, Math.round(140 * B.ring), 3, 23);
    }
    if (B.phase === 'kick') { R.Fig.draw(g, { who: 'p', pose: 'hitS', x: W / 2 - 14, y: cy, s: 1.3, cols: { body: sky === 1 ? 11 : 3, dark: 1 }, noBlade: true }); R.Fig.draw(g, { who: 'r', pose: 'fly', x: W / 2 + 40 + (E.time % 1) * 30, y: cy + 30 + (E.time % 1) * 60, s: 1.3, flip: true, t: t, cols: { body: sky === 1 ? 5 : 1, mask: 10, scarf: 18 }, noBlade: true }); }
    if (B.phase === 'line') { B.x += 14; R.Fig.draw(g, { who: 'p', pose: 'fly', x: W / 2 - 4, y: cy, s: 1.2, cols: { body: sky === 1 ? 11 : 3, dark: 1 }, noBlade: true }); D.rect(g, 0, cy - 30, W, 3, 18); R.Fig.draw(g, { who: 'r', pose: 'hitS', x: W + 30 - B.x, y: cy + 10, s: 2.2, flip: true, t: t, cols: { body: sky === 1 ? 5 : 1, mask: 10, scarf: 18 }, noBlade: true }); }
    if (B.phase === 'hit') { D.rect(g, 0, 0, W, H, 1); D.poly(g, [0, cy - 4, W, cy - 40, W, cy - 12, 0, cy + 30], 23); D.poly(g, [0, cy + 36, W, cy - 2, W, cy + 6, 0, cy + 44], 18); }
    if (B.phase === 'orbit') {      // across the earth: a small white streak round a black world
      D.rect(g, 0, 0, W, H, 1); D.disc(g, W / 2, H / 2 - 10, 56, 5); D.disc(g, W / 2 - 6, H / 2 - 16, 50, 4);
      var a = (E.time * 4.6) % 6.283, ox = W / 2 + Math.cos(a) * 72, oy = H / 2 - 10 + Math.sin(a) * 30;
      for (i = 0; i < 9; i++) { var a2 = a - i * 0.09; D.rect(g, W / 2 + Math.cos(a2) * 72, H / 2 - 10 + Math.sin(a2) * 30, 2, 2, i < 3 ? 23 : 8); }
      D.rect(g, ox - 1, oy - 1, 3, 3, 23);
    }
    if (B.phase === 'crash') { D.rect(g, 0, 0, W, H, 12); D.rect(g, 0, H - 90, W, 90, 1); D.poly(g, [60, H - 90, 74, H - 150, 82, H - 90], 1); D.poly(g, [84, H - 90, 100, H - 170, 110, H - 90], 1); R.Fig.draw(g, { who: 'p', pose: 'down', x: 88, y: H - 88, s: 1.2, cols: { body: 3, dark: 1 }, noBlade: true }); }
  }

  R.Fights.add({
    id: 'hunt1', name: 'THE HUNT', form: 'hunt', stage: 1, sentence: 'hunt.steps', row: 7, hpR: 18, sloppy: 0, depth: 3, music: 'hunt1', fallbackMusic: 'boss2',
    room: { walk: 1, runup: 2 },
    look: 'steps',
    place: {
      bg: [12, 13, 1], accent: 18, floor: 0.82,
      you: { body: 3, inner: 4, blade: 23, dark: 1 },
      he: { body: 1, inner: 2, blade: 23, mask: 10, scarf: 18, dark: 1, spent: 6 },
      back: function (g, x, y, W, H) {
        var D = R.D, fy = y + Math.round(H * 0.82), hy = y + Math.round(H * 0.52);
        D.disc(g, x + 128, y + Math.round(H * 0.26), 30, 1);                                // the black sun
        D.rect(g, x, hy, W, fy - hy, 13);                                                    // the plain
        D.poly(g, [x + 96, hy, x + 122, hy, x + W + 40, fy, x - 30, fy], 1);                 // the road, running at you
      }
    },
    enter: function (sc) { if (sc.stage.setFar) sc.stage.setFar(far(sc.F.room.gap)); try { if (R.Audio.prowl) R.Audio.prowl(Math.max(0, 3 - sc.F.room.gap)); } catch (e) { /* silent */ } },
    draw: function (g, sc) {        // the steps between you, counted: a fact, not a hint
      var D = R.D, r = sc.rect, F = sc.F, n = F.room.gapMax, gap = sc.gapShown === undefined ? F.room.gap : sc.gapShown, i, y = r.y + 6;
      if (!sc.hud) return;
      D.rect(g, 0, r.y, 180, 14, 1);
      for (i = 0; i < n; i++) D.rect(g, 6 + i * 9, y, 7, 4, i < gap ? 23 : 4);
      R.Font.draw(g, gap + (gap === 1 ? ' STEP' : ' STEPS') + (F.room.runup ? ': STRIKE +' + gap * F.room.runup : ''), 6 + n * 9 + 3, y - 2, 10);
    },
    on: function* (sc, res) {
      var i, ev, F = sc.F;
      if (res.won === 'p' && res.dmg > 0) { try { if (R.Audio.stagger) R.Audio.stagger(); } catch (e) { /* silent */ } }
      for (i = 0; i < res.ev.length; i++) {
        ev = res.ev[i];
        if (ev.t === 'room' && (ev.what === 'back' || ev.what === 'closer')) { sc.gapShown = ev.gap; if (sc.stage.setFar) sc.stage.setFar(far(ev.gap)); sfx('step'); yield 0.25; }
        if (ev.t === 'room' && ev.what === 'caught') { var tr = null; for (var j = i; j < res.ev.length; j++) if (res.ev[j].t === 'tear') tr = res.ev[j]; if (real() && !F.over) { var bh = 0; for (j = 0; j < res.ev.length; j++) if (res.ev[j].t === 'hurt' && res.ev[j].side === 'p' && res.ev[j].why === 'beating') bh += res.ev[j].n; yield* beatingReal(sc, { n: ev.n, k: tr ? tr.k : res.p.k, beat: bh }); } else if (!real()) yield* beating(sc, { n: ev.n, k: tr ? tr.k : res.p.k }); }
      }
      if (res.won !== 'p' && !R.Save.data.seen.walk && !F.over) {
        R.Save.data.seen.walk = true;
        sc.cardLines = ['HE WALKS', 'WHENEVER YOU DO NOT WIN, HE COMES A STEP CLOSER. AT NO STEPS HE HAS YOU.']; sc.cardOpt = { head: true, tap: true };
        yield 0.25; sc.taps = 0; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null;
      }
      sc.gapShown = undefined;
      if (sc.stage.setFar) sc.stage.setFar(far(F.room.gap));
      try { if (R.Audio.prowl) R.Audio.prowl(Math.max(0, 3 - F.room.gap)); } catch (e) { /* silent */ }
    },
    // he ends it: his finishing blow for the blow he won with (a beating that would have killed you is this instead, as in the first game)
    lost: function* (sc, over) { if (real()) { try { yield* R.HuntShow.fall(sc, over.finisher); } catch (e) { if (typeof console !== 'undefined') console.error('the hunt, his last blow: ' + (e && e.stack || e)); } } },
    bookY: 16, ends: false, tremble: 0.3
  });
  // Alone (?fight=hunt1) the first stage is the same one the chain plays: the ladder's first step (hunt.stages.js).
  if (R.HuntStages && R.HuntStages.first && R.HuntStages.first.id === 'hunt1') R.Fights.add(R.HuntStages.first);
})(globalThis.RIVAL = globalThis.RIVAL || {});
