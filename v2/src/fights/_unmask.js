// SHOW ME MY RIVAL 2.0 - R.Unmask: the one unmasking all four forms of fight 7 share. The mask comes off like a lid,
// he goes slack, and the bone-white thing built from this run's record (R.Under) stands up joint by joint, in the
// order of the six endings, one sound a joint (a kill snaps, a mercy creaks, a betrayal twists), the arms last.
// Then it throws the blow you opened the run with. Played: each joint stands on your tap (or after a moment).
// The first time it plays in full; after that (R.Save.data.seen.unmask) it is a cut of about two seconds.
//   yield* R.Unmask.play(sc, o)      inside a fight's intro or outro generator; returns the record it used
//   o (all optional): {
//     record,                  default: R.Under.record(the run's six endings)
//     x, youX,                 where he and you stand in the place (pixels from its left; default 126 and 40)
//     open: function* (sc, U)  the form's own opening second, instead of the lid lifting. U is the live state:
//                              U.mask = { x, y, on:true|false (false hides the stock mask so you can draw your own) },
//                              U.draw = function (g, U) of your own, drawn each frame over the scene while you run,
//                              U.slack = 0..1 (how far he has sunk). When your generator returns the mask must be off.
//     after: function* (sc, U) the form's own last beat, instead of the thrown opening blow
//     quick,                   true forces the short cut, false the full scene
//     keep,                    true: sc.cover stays on the last picture when it returns (clear sc.cover yourself)
//     pose: 'kneel'|'idle'     how he is found (a beaten Rival kneels; default idle)
//   }
// It covers the place with a black ground of its own, so it looks the same after any form's last stage.
(function (R) {
  'use strict';
  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'], END = { S: 'KILLED', G: 'SPARED', F: 'BETRAYED' };
  var SND = { S: ['guard_break', 1.3], G: ['seal', 0.5], F: ['clash_f', 0.6] }, WIND = { S: 'windS', G: 'windG', F: 'windF' }, HIT = { S: 'hitS', G: 'hitG', F: 'hitF' };
  function tk() { var n = R.Engine.time || 0, d = n - (tk.last === undefined ? n : tk.last); tk.last = n; return d > 0.1 || d <= 0 ? 1 / 60 : d; }      // seconds since the frame before, on any screen
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* silent */ } }
  // the mask alone, as a lid
  function mask(g, x, y, flat) { var D = R.D; D.poly(g, [x - 4, y - 5, x + 2, y - 5, x + 2, y + 2, x - 1, y + 6, x - 4, y + 2], flat || 10); if (!flat) D.rect(g, x - 3, y - 2, 2, 1, 1); }
  function endings() { var G = R.Game, run = G && G.run; return run && run.seven && run.seven.endings ? run.seven.endings : (run && run.endings && run.endings.length >= 6 ? run.endings.slice(0, 6) : ['S', 'F', 'S', 'S', 'F', 'S']); }

  function* play(sc, o) {
    o = o || {};
    var E = R.Engine, seen = R.Save.data.seen, quick = o.quick === undefined ? !!seen.unmask : !!o.quick, rec = o.record || R.Under.record(endings()), r = sc.rect, i;
    var U = { rec: rec, x: o.x || 126, youX: o.youX || 40, floorY: Math.round(r.h * 0.84), up: 0, lid: 0, slack: 0, pose: 'idle', label: null, draw: null, quick: quick, t: 0,
      mask: { x: 0, y: 0, on: true }, hudWas: sc.hud };
    U.mask.x = U.x - 8; U.mask.y = U.floorY - 46;
    sc.hud = false;
    sc.cover = function (g) {
      var D = R.D, fy = r.y + U.floorY, x = r.x + U.x;
      U.t = E.time || 0;
      D.rect(g, r.x, r.y, r.w, r.h, 1); D.rect(g, r.x, fy, r.w, 1, 4); D.rect(g, r.x, fy + 1, r.w, r.h - U.floorY - 1, 2);
      R.Fig.draw(g, { who: 'p', pose: 'idle', x: r.x + U.youX, y: fy, s: 1, t: 0, cols: { body: 11, inner: 12, blade: 23, dark: 1 } });
      if (U.up > 0) R.Under.draw(g, rec, { x: x, y: fy, flip: true, t: U.t, pose: U.pose, up: U.up, to: { x: r.x + U.youX + 6, y: fy - 30 } });
      if (U.slack < 1) R.Fig.draw(g, { who: 'r', pose: R.Fig.mix(o.pose || 'idle', 'down', U.slack), x: x, y: fy, s: 1, flip: true, t: 0, cols: { body: 1, inner: 2, mask: U.lid > 0 || !U.mask.on ? 1 : 10, scarf: 18, dark: 1 }, noBlade: true });
      else { D.poly(g, [x + 18, fy, x + 22, fy - 4, x + 34, fy - 3, x + 40, fy], 18); }                 // what is left of him: the cape, on the ground
      if (U.mask.on && U.lid > 0) mask(g, r.x + U.mask.x, r.y + U.mask.y, 0);
      if (U.draw) U.draw(g, U);
      if (U.label) { R.Font.draw(g, U.label[0], E.W >> 1, r.y + r.h + 8, 7, { align: 'center' }); R.Font.draw(g, U.label[1], E.W >> 1, r.y + r.h + 20, 10, { align: 'center', scale: 2 }); }
      if (!quick && U.lid >= 1 && U.up < 6) R.Font.draw(g, 'TAP', E.W >> 1, r.y + r.h + 46, 5, { align: 'center' });
    };
    yield quick ? 0.2 : 0.9;
    if (o.open) { yield* o.open(sc, U); U.lid = Math.max(U.lid, 0.01); }
    else {                                                            // the lid lifts off and is set down
      sfx('tick'); var y0 = U.mask.y;
      while (U.lid < 1) { yield 0; U.lid = Math.min(1, U.lid + tk() * (quick ? 5 : 1.2)); U.mask.y = y0 - Math.sin(U.lid * Math.PI) * 26 + U.lid * (U.floorY - 6 - y0); U.mask.x = U.x - 8 + U.lid * 44; U.slack = Math.max(0, U.lid * 2 - 1); }
    }
    U.lid = 1; U.slack = 1; sfx('guard_break', { vol: 0.6, pitch: 0.5 }); yield quick ? 0.1 : 0.5;
    for (i = 0; i < 6; i++) {
      var k = rec.endings[i], w = 0; sc.taps = 0;
      if (!quick) while (w < 1.6 && !sc.tapped()) { yield 0; w += tk(); }
      U.label = ['FIGHT ' + ROMAN[i], 'YOU ' + END[k]]; sfx(SND[k][0], { vol: 0.9, pitch: SND[k][1] + i * 0.05 }); E.shake(2, 0.1);
      var from = U.up; w = 0; while (w < 1) { yield 0; w += tk() * (quick ? 15 : 7); U.up = from + Math.min(1, w); }
      U.up = i + 1; if (quick) yield 0.06;
    }
    yield quick ? 0.1 : 0.7; U.label = null; U.up = 7; sfx('deathblow', { vol: 0.9, pitch: 0.6 }); E.shake(3, 0.2);       // the arms, last
    yield quick ? 0.2 : 0.8;
    if (o.after) yield* o.after(sc, U);
    else { U.pose = WIND[rec.open]; yield 0.45; U.pose = HIT[rec.open]; sfx('whoosh_s', { pitch: 0.6 }); yield quick ? 0.4 : 0.9; U.pose = 'idle'; }
    seen.unmask = true;
    if (!o.keep) { sc.cover = null; sc.hud = U.hudWas; }
    return rec;
  }
  R.Unmask = { play: play, mask: mask, endings: endings };
})(globalThis.RIVAL = globalThis.RIVAL || {});
