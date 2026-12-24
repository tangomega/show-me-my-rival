// SHOW ME MY RIVAL — how two of the six rooms move: nave and moon (ROOMS.md §5). Not a scene. _trials.js calls these;
// the shared swordplay is R.Stage (_stage7.js). C is what the scene lends: the stage, its kit, both actors, the arena's options.
(function (R) {
  'use strict';

  var M = R.RoomMoves = R.RoomMoves || {};

  M.nave = function (C) {
    var st = C.st, k = C.k, P = C.P, V = C.V, o = C.o, want = C.want, S = C.S, E = C.E, sfx = C.sfx;
    return {
      // The entrance: about a second.
      enter: function* () {                     // it is standing down the aisle with its back to you
        P.x = P.px = 8; V.x = V.px = 118; V.flip = false; k.go(P, 42, 0.8, k.eIO); k.play(P, 'dash', 0.2, 0, 1);
        for (var i = 0; i < 3; i++) { yield 0.22; sfx('step', { pitch: 0.9 + i * 0.06 }); }
        k.play(P, 'idle'); yield 0.1; V.flip = true; k.play(V, 'bow', 0.4); yield 0.4;
      },
      // The turning point: the room itself changes.
      turning: function* () {
        sfx('door_burst'); st.cam.hold = C.DOOR - 70; st.cam.fast = 7; E.tween(o, 'turn', 1, 0.7); E.tween(o, 'doors', 1, 0.7); yield 0.9; st.cam.hold = null; st.cam.fast = 6;
      },
      // Killed the room's own way. d: the side the Rival stands on.
      sig: function* (d) {                    // thrown out through the doors
        k.go(P, V.x - 26, 0.16, k.eIn); k.play(P, 'dash', 0.1); k.play(V, 'stagger', 0.2); yield 0.17; k.cut(P, 'thrust', 0.07); yield 0.07; sfx('shove'); sfx('hit', { pitch: 0.7 }); E.hitStop(0.16); k.impact(1, 1, 10, 19); k.ring(V.x, -22, 40, 1, 0.3, 23, 5);
        V.free = true; V.airborne = true; k.play(V, 'launch', 0.4); V.trail = 1; st.cam.hold = C.DOOR - 76; st.cam.fast = 9; E.tween(V, 'y', -34, 0.24, 'out'); E.tween(V, 'x', C.DOOR + 6, 0.36, 'lin'); yield 0.36;
        sfx('door_burst'); sfx('ring_out'); E.flash(23, 0.2); k.shake(6); k.burst('shard', C.DOOR, -30, 20, 0, 2.4, 1.6); E.tween(o, 'end', 1, 0.9); E.tween(V, 'y', -6, 0.5, 'in'); E.tween(V, 'x', C.DOOR + 70, 0.5, 'out'); yield* k.slowmo(0.4, 0.5); yield 0.1; V.hidden = true;
        P.free = false; k.play(P, 'dash', 0.2); k.go(P, C.DOOR - 60, 0.5, k.eIO); yield 0.5;
      }
    };
  };

  M.moon = function (C) {
    var st = C.st, k = C.k, P = C.P, V = C.V, o = C.o, want = C.want, S = C.S, E = C.E, sfx = C.sfx;
    return {
      // The entrance: about a second.
      enter: function* () {                     // against the moon, and down
        V.x = V.px = 150; V.y = -86; k.play(V, 'air'); want.eyes = 3; k.silhouette(36); sfx('eye_open'); yield 0.34; sfx('eye_open', { pitch: 0.9 }); yield 0.2;
        V.trail = 0.4; k.go(V, 126, 0.24, k.eLin); k.lift(V, 0, 0.24, k.eIn); V.land = 'land'; yield 0.26; k.ring(V.x, 0, 70, 0.22, 0.4, 19, 4); k.shake(3); yield 0.2; want.eyes = C.view().eyes; sfx('eye_shut');
      },
      // The turning point: the room itself changes.
      turning: function* () {
        sfx('eclipse'); k.silhouette(50); E.tween(o, 'turn', 1, 0.8); want.eyes = Math.max(1, C.view().eyes); yield 0.85;
      },
      // Killed the room's own way. d: the side the Rival stands on.
      sig: function* (d) {                    // one cut, through it and through what is watching
        k.play(P, 'land', 0.12); yield 0.12; k.play(P, 'leap', 0.12); P.trail = 0.6; k.go(P, V.x - d * 30, 0.26); k.lift(P, -64, 0.26); st.cam.zf = 1; yield 0.24; k.silhouette(70); want.eyes = 3; o.eyes = 3; E.timeScale = 0.25; yield 0.12; E.timeScale = 1;
        k.cut(P, 'strike', 0.06); k.go(P, V.x + d * 40, 0.12, k.eIn); k.lift(P, 0, 0.12, k.eIn); yield 0.06; k.line(V.x - d * 90, -150, V.x + d * 50, 6, 8, 0.6, 19); sfx('final_blow'); E.hitStop(0.26); k.shake(6); V.white = 40; V.hurt = 0.3; yield 0.05;
        sfx('eye_shut'); sfx('eclipse', { pitch: 1.3 }); E.flash(19, 0.2); want.eyes = 0; E.tween(o, 'end', 1, 0.5); k.blood(V.x, -26, 18, -Math.PI / 2); yield* k.slowmo(0.3, 0.5); k.play(P, 'land', 0.2); yield 0.2;
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
