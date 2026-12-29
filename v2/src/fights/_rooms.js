// SHOW ME MY RIVAL 2.0 - what the rooms of fights 1 to 6 share on the screen (R.Rooms). Rules and bot numbers: ROOMS2.md.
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
  function fresh(S) { return function (sc) { S.broken = false; S.after = false; S.t = 0; S.t0 = 0; S.end = lastEnding(); S.F = sc.F; loud(0.3); }; }
  function tick(S) { return function (sc, dt) { S.t += dt; S.F = sc.F; S.view = sc.view; }; }

  // A staged moment: `sec` seconds in which the bars and buttons are gone and draw(g, rect, u, D) paints the whole fight
  // band itself, u from 0 to 1. Flat shapes in palette numbers, whole pixels, nothing soft. A tap skips it after a third.
  function* scene(S, sc, sec, draw) {
    var t0 = S.t, hud = sc.hud;
    sc.hud = false; sc.line = null; sc.taps = 0;
    sc.cover = function (g) { var r = sc.rect, u = Math.min(1, (S.t - t0) / sec); R.D.rect(g, 0, 0, R.Engine.W, R.Engine.H, 1); draw(g, r, u, R.D); };
    yield function () { return S.t - t0 >= sec || (sc.taps > 0 && S.t - t0 > sec / 3); };
    sc.cover = null; sc.hud = hud; sc.taps = 0;
  }
  // The big moment of a room (beats/moment_*.js) played over the WHOLE screen, on a stage of its own with his body of this
  // room, in the fight's pixels. S.after is true from its loudest drawing on: the room's look then draws the changed place (R.Beats.after) and keeps it.
  // Without the move library it falls back to the flat drawing above.
  function* moment(S, sc, id, sec, old) {
    var B = R.Beats, st = sc.stage, hud = sc.hud, r = sc.rect, E = R.Engine, reel, full, i = 0;
    if (!(st && st.reel && B && B.moments && B.moments[id])) { yield* scene(S, sc, sec, old); return; }
    if (sc.sayT > 0) yield 0.9;                                                                 // the line that announces it is read first
    full = B.stage({ W: E.W, H: E.H, place: sc.def.look, form: sc.def.look.form });
    if (R.Karma && R.Karma.dress && R.Game && R.Game.run) R.Karma.dress(full, R.Game.run.endings);     // what the endings did to him shows here too
    reel = full.reel(B.moments[id]({ ending: S.end, W: E.W, H: E.H })); S.after = true;
    sc.cover = function (g) { full.draw(g, 0, 0); };
    sc.hud = false; sc.line = null; sc.sayT = 0; sc.taps = 0; loud(1);
    var t0 = S.t, seen = 0;
    function cue(n) {
      if (n === 'break') { sfx('guard_break', { vol: 1 }); sfx('deathblow', { vol: 0.8 }); R.Engine.shake(4, 0.4); }
      if (n === 'land') { sfx('deathblow', { vol: 1 }); sfx('hit', { vol: 1, pitch: 0.55 }); sfx('seal', { vol: 0.9 }); R.Engine.shake(7, 0.6); }
    }
    yield function () {
      full.update(S.t - t0 - seen); seen = S.t - t0;
      var t = seen; while (i < reel.cues.length && reel.cues[i].t <= t) cue(reel.cues[i++].name);
      return t >= reel.sec || (sc.taps > 0 && t > reel.sec / 3);
    };
    sc.cover = null; st.skip(); sc.hud = hud; sc.taps = 0; loud(0.8);
  }
  // def.see for a room with a goal of its own: who loses by the goal keeps his health on the bar, since it was not the hit
  // that put him down. The rule sets room.full (the winner) and room.hp (the loser's health at that moment).
  function keepHp(F) { if (!F.room.full) return F; var C = R.Rule.clone(F); C[R.Rule.other(F.room.full)].hp = F.room.hp; return C; }
  // two small flat fighters for staged moments: the hood (pale) and him (ink, white mask, red scarf)
  function hood(g, x, y, s) { var D = R.D; D.poly(g, [x - 3 * s, y, x + 3 * s, y, x + 2 * s, y - 9 * s, x, y - 13 * s, x - 2 * s, y - 9 * s], 10); }
  function him(g, x, y, s) { var D = R.D; D.poly(g, [x - 3 * s, y, x + 3 * s, y, x + 2 * s, y - 10 * s, x, y - 14 * s, x - 2 * s, y - 10 * s], 2); D.rect(g, x - s, y - 12 * s, 2 * s, 2 * s, 10); D.rect(g, x - 3 * s, y - 9 * s, 2 * s, 4 * s, 18); }
  R.Rooms = { scene: scene, keepHp: keepHp, moment: moment, hood: hood, him: him, NAME: NAME, lastEnding: lastEnding, strip: strip, evs: evs, sfx: sfx, loud: loud, breakOpen: breakOpen, half: half, fresh: fresh, tick: tick };
})(globalThis.RIVAL = globalThis.RIVAL || {});
