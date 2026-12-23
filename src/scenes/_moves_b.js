// SHOW ME MY RIVAL — how two of the six rooms move: vespers and leak (ROOMS.md §5). Not a scene. _trials.js calls these;
// the shared swordplay is R.Stage (_stage7.js). C is what the scene lends: the stage, its kit, both actors, the arena's options.
(function (R) {
  'use strict';

  var M = R.RoomMoves = R.RoomMoves || {};

  M.vespers = function (C) {
    var st = C.st, k = C.k, P = C.P, V = C.V, o = C.o, want = C.want, S = C.S, E = C.E, sfx = C.sfx;
    return {
      // The entrance: about a second.
      enter: function* () {                  // down from the bell
        V.y = -170; V.airborne = true; k.play(V, 'fall'); yield 0.3; sfx('big_bell', { pitch: 1 }); E.tween(o, 'ring', 1, 0.2); o.flash = 1;
        V.trail = 0.5; k.lift(V, 0, 0.26, k.eIn); V.land = 'land'; yield 0.27; o.flash = 0; k.ring(V.x, 0, 90, 0.22, 0.5, 23, 5); k.shake(4); k.kick(0, 6); E.tween(o, 'ring', 0, 1.6); yield 0.4;
      },
      // The turning point: the room itself changes.
      turning: function* () {
        E.tween(o, 'turn', 1, 0.8); for (var i = 0; i < 3; i++) { sfx('big_bell', { pitch: 1 + i * 0.1 }); o.ring = 0; E.tween(o, 'ring', 1, 0.2); o.flash = 1; k.shake(3); yield 0.12; o.flash = 0; yield 0.12; } E.tween(o, 'ring', 0, 1.5);
      },
      // Killed the room's own way. d: the side the Rival stands on.
      sig: function* (d) {                 // up into the bell
        k.cut(P, 'slash2', 0.08); yield 0.08; k.arc(P, 1, 32, 1); k.play(V, 'launch', 0.3); V.trail = 0.8; k.lift(V, -96, 0.2); st.cam.zf = 1; sfx('hit', { pitch: 1.2 }); yield 0.2;
        sfx('big_bell', { pitch: 0.8 }); sfx('final_blow'); o.ring = 0; E.tween(o, 'ring', 1, 0.12); o.flash = 1; E.tween(o, 'end', 1, 0.6); k.impact(1, 23, 1, 1); E.hitStop(0.26); k.shake(6); k.ring(V.x, -110, 150, 1, 0.9, 23, 6); k.ring(V.x, -110, 80, 1, 0.6, 21, 4); yield 0.05; o.flash = 0;
        yield* k.slowmo(0.25, 0.5); k.play(V, 'fall'); k.lift(V, 0, 0.26, k.eIn); V.land = 'tumble'; yield 0.28; k.shake(3); sfx('big_bell', { pitch: 1.1, vol: 0.5 }); k.scar(V.x - 16, 32, d); yield 0.35;
      }
    };
  };

  M.leak = function (C) {
    var st = C.st, k = C.k, P = C.P, V = C.V, o = C.o, want = C.want, S = C.S, E = C.E, sfx = C.sfx;
    return {
      // The entrance: about a second.
      enter: function* () {                     // the reflection is there before the body is
        V.tint = 1; V.mclip = 'idle'; k.ring(V.x, 3, 40, 0.2, 0.9, 28, 2); sfx('plash'); yield 0.45;
        V.tint = 2; k.ring(V.x, 3, 26, 0.2, 0.7, 28, 2); sfx('plash', { pitch: 0.8 }); yield 0.35; V.tint = 0; V.mclip = null; yield 0.15;
      },
      // The turning point: the room itself changes.
      turning: function* () {
        sfx('water_rise'); k.black(1); o.turn = 1; yield 0.16; st.flipY = true; k.black(0); k.kick(0, 12); sfx('plash', { pitch: 0.5 }); E.flash(28, 0.15); k.ring(90, 3, 120, 0.2, 1, 28, 3); yield 0.5;
      },
      // Killed the room's own way. d: the side the Rival stands on.
      sig: function* (d) {                    // the reflection falls first. Then the rest of it understands
        k.dashTo(P, V.x + d * 40, 0.16); k.play(V, 'idle'); V.white = 0; yield 0.18; k.play(P, 'land', 0.2); sfx('whoosh_s', { pitch: 0.6 }); k.line(V.x - d * 50, -24, V.x + d * 50, -24, 3, 0.4, 28); E.hitStop(0.12); yield 0.3;
        V.mclip = 'death'; V.t = 0; sfx('plash', { pitch: 0.6 }); k.ring(V.x, 3, 60, 0.2, 1, 28, 2); E.tween(o, 'end', 1, 0.8); yield 0.75; sfx('step', { pitch: 0.5 }); yield 0.2;
        sfx('final_blow'); V.white = 40; k.shake(3); k.play(V, 'death'); V.mclip = null; k.ring(V.x, 3, 110, 0.2, 1.1, 10, 3); yield 0.45;
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
