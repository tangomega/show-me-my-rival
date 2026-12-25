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
  function fresh(S) { return function (sc) { S.broken = false; S.t = 0; S.t0 = 0; S.end = lastEnding(); S.F = sc.F; loud(0.3); }; }
  function tick(S) { return function (sc, dt) { S.t += dt; S.F = sc.F; }; }

  R.Rooms = { NAME: NAME, lastEnding: lastEnding, strip: strip, evs: evs, sfx: sfx, loud: loud, breakOpen: breakOpen, half: half, fresh: fresh, tick: tick };
})(globalThis.RIVAL = globalThis.RIVAL || {});
