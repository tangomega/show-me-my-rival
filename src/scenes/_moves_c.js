// SHOW ME MY RIVAL — how two of the six rooms move: draught and wake (ROOMS.md §5). Not a scene. _trials.js calls these;
// the shared swordplay is R.Stage (_stage7.js). C is what the scene lends: the stage, its kit, both actors, the arena's options.
(function (R) {
  'use strict';

  var M = R.RoomMoves = R.RoomMoves || {};

  M.draught = function (C) {
    var st = C.st, k = C.k, P = C.P, V = C.V, o = C.o, want = C.want, S = C.S, E = C.E, sfx = C.sfx;
    return {
      // The entrance: about a second.
      enter: function* () {                  // the wind brings it in
        want.gust = 1; sfx('gust'); V.free = true; V.x = V.px = 232; V.y = -30; k.play(V, 'air'); V.trail = 0.8; k.go(V, 124, 0.5, k.eOut); k.lift(V, 0, 0.5, k.eIn); V.land = 'land';
        yield 0.2; k.skidBack(P, -1, 16, 0.4); yield 0.32; V.free = false; k.shake(2); yield 0.25; want.gust = 0; k.play(P, 'idle');
      },
      // The turning point: the room itself changes.
      turning: function* () {
        want.gust = 1; sfx('gust', { pitch: 0.8 }); sfx('door_burst', { pitch: 0.7 }); E.tween(o, 'turn', 1, 0.6); k.skidBack(P, -1, 16, 0.5); k.skidBack(V, 1, 16, 0.5); k.burst('shard', 90, -80, 20, 0, 2, 1.6); yield 0.7; want.gust = 0;
      },
      // Killed the room's own way. d: the side the Rival stands on.
      sig: function* (d) {                 // the third gust has hands
        want.gust = 1; sfx('gust', { pitch: 0.8 }); k.cut(P, 'strike', 0.08); yield 0.08; k.arc(P, 0, 36, 1); sfx('final_blow'); E.hitStop(0.2); k.impact(1, 1, 10, 19);
        V.free = true; k.play(V, 'launch', 0.4); V.trail = 1.2; E.tween(V, 'x', V.x + d * 60, 0.3, 'out'); E.tween(V, 'y', -40, 0.3, 'out'); yield 0.26; k.play(V, 'air'); yield* k.slowmo(0.2, 0.5);
        E.tween(V, 'x', V.x + d * 260, 0.6, 'in'); E.tween(V, 'y', -120, 0.6, 'in'); k.burst('ash', V.x, -40, 20, d > 0 ? 0 : Math.PI, 0.8, 2.4); E.tween(o, 'end', 1, 0.6); yield 0.6; V.hidden = true; want.gust = 0; want.wind = 0; yield 0.2;
      }
    };
  };

  M.wake = function (C) {
    var st = C.st, k = C.k, P = C.P, V = C.V, o = C.o, want = C.want, S = C.S, E = C.E, sfx = C.sfx;
    return {
      // The entrance: about a second.
      enter: function* () {                     // the first one stands up
        k.play(V, 'kneel', 0.01); V.t = 9999; k.dark(0.6); yield 0.5; sfx('step', { pitch: 0.6 }); k.dark(0); k.play(V, 'rise', 0.5); k.burst('ash', V.x, -20, 10, -Math.PI / 2, 2); yield 0.55;
      },
      // Ghost n (1 or 2) takes the place of the one before it.
      handover: function* (n) {
        sfx('ghost_rest'); k.play(V, 'bow', 0.3); yield 0.2;
        for (var i = 0; i < 4; i++) { V.alpha = 1 - (i + 1) * 0.25; k.burst('ash', V.x, -20, 5, -Math.PI / 2, 2); yield 0.07; }
        V.hidden = true; o.laid = n; V.free = true;
        if (n === 2) { k.dark(0.6); if (R.Audio) R.Audio.sfx('big_bell', { pitch: 0.7, vol: 0.6 }); E.tween(o, 'turn', 1, 0.8); }
        yield 0.12;
        var d = P.x > 90 ? -1 : 1; V.x = V.px = P.x + d * 74; V.y = 0; V.alpha = 1; V.hidden = false; V.free = false; k.play(V, 'rise', 0.3); k.face(V); k.face(P);
        if (n === 2) { V.flip = P.flip; yield 0.3; k.face(V); k.dark(0); }
      },
      // Killed the room's own way. d: the side the Rival stands on.
      sig: function* (d) {                    // it does its habit one last time, slowly, and you let it
        var m = S.shownR || 'S'; k.go(P, V.x - d * 46, 0.2); k.dark(0.6); k.play(V, 'tell_' + m, 0.5); yield 0.5; k.play(P, 'bow', 0.5); sfx('ghost_rest'); yield 0.45; k.play(V, 'bow', 0.4); yield 0.35; k.play(V, 'kneel', 0.3); o.laid = 3; E.tween(o, 'end', 1, 0.6);
        for (var i = 0; i < 5; i++) { V.alpha = 1 - (i + 1) * 0.2; k.burst('ash', V.x, -18, 5, -Math.PI / 2, 1.6); yield 0.09; } V.hidden = true; k.dark(0); yield 0.15;
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
