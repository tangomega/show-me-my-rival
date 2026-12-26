// The Blood Moon: how he comes in (F.on enter), and what he does while you think (R.MoonLife). The words used here are explained in moon_place.js.
//   He stands high up on the face of the moon, a speck of your size. He lets himself fall across the whole disc and lands without a sound. He is you: your size, your stance, he raises
//   his sword when you raise yours. You lower it. He does not stop: he goes on rising out of the cloak, and his shadow with him.
//   While you think he does small wrong things: he stands a hand above the flowers, looks up at the moon as if it had said something, lays his head over too far, moves when you move.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7 || !R.Rig7.BODY.moon7) return;
  var F = R.Fort, H = F.H, MK = null, M = Math, L = R.MoonLife = { t: 2, n: 0, h: 0 };

  function* grow(S, a, b, sec) { var t = 0, u; while (t < sec) { yield 0.016; t += 0.016; u = M.min(1, t / sec); S.o.tall = R.MoonBody.tall = a + (b - a) * u * u * (3 - 2 * u); } }
  function* both(a, b) { var x = 0, y = 0, q; function next(g) { var r = g.next(); return r.done ? 1e9 : typeof r.value === 'number' ? r.value : 0.016; } while (x < 1e8 || y < 1e8) { if (x <= 0) x = next(a); if (y <= 0) y = next(b); q = 0.016; if (x > 1e8 && y > 1e8) return; yield q; x -= q; y -= q; } }

  F.on('moon', {
    enter: function* (S) {
      MK = R.MoonKit; var k = S.kit, P = S.P, V = S.V, m = S.mid, o = S.o, top = -556;
      o.tall = R.MoonBody.tall = -1; MK.jumpFar(S, 1, m); P.x = P.px = m - 136; P.flip = false; V.x = V.px = m + 30; V.y = top; V.flip = true; V.airborne = false; k.play(V, 'mn_mirror'); k.play(P, 'walk'); k.go(P, m - 52, 2.1, k.eLin); H.sfx('hunt_breath', 0.6, 0.35);
      yield 1.1; MK.gust(S, 2); H.sfx('gust', 0.6, 0.5); yield 0.6;
      // he lets go of the edge. Nothing holds him, nothing hurries him
      k.play(V, 'mn_float'); k.go(V, m + 58, 1.15, k.eIO); k.lift(V, top + 130, 0.6, k.eIn); V.airborne = false; H.sfx('silence', 1, 0.7); yield 0.55; P.md = 0; k.play(P, 'idle', 0.2);
      k.lift(V, -210, 0.62, k.eLin); V.airborne = false; yield* MK.far(S, 0, 0.6, m); k.play(V, 'fall'); k.go(V, m + 40, 0.17, k.eIn); k.lift(V, 0, 0.17, k.eIn); V.airborne = false; yield 0.17;
      k.halt(V); V.y = 0; k.play(V, 'mn_perch'); MK.touch(S, V.x, 1.9, 34); MK.gust(S, 1.4); k.kick(0, 3); H.sfx('step', 0.45, 0.5); H.sfx('gust', 1.3, 0.3); k.play(P, 'tell_G', 0.2); k.go(P, m - 60, 0.3, k.eOut); H.near(S, 1.5, m - 4); yield 0.55;
      // he is you
      k.play(P, 'idle', 0.2); k.play(V, 'mn_unfold', 0.55); k.go(V, m + 25, 0.5, k.eIO); k.go(P, m - 29, 0.5, k.eIO); yield 0.6; k.play(V, 'mn_mirror'); yield 0.4;
      k.play(P, 'tell_S', 0.34); k.play(V, 'tell_S', 0.34); H.sfx('draw', 1, 0.6); H.sfx('draw', 0.94, 0.4); yield 0.75; k.play(P, 'mn_mirror'); k.play(V, 'mn_mirror'); yield 0.42;
      // and then he is not
      H.sfx('string', 0.5, 0.8); H.sfx('crack', 0.5, 0.3); H.near(S, 1.35, m); k.play(V, 'mn_unfold', 1.25, 1, 3); yield* both(grow(S, -1, 0, 1.25), (function* () { yield 0.45; k.play(P, 'tell_G', 0.4); k.go(P, m - 42, 0.6, k.eOut); H.sfx('string', 0.42, 0.7); yield 0.5; MK.gust(S, 1.6); })());
      H.loose(S, 1.01); k.play(V, 'mn_tilt'); H.sfx('tick_low', 0.6, 0.6); yield 0.9; k.play(P, 'idle', 0.3); k.play(V, 'idle', 0.2); H.loose(S); yield 0.25;
    }
  });

  // ---------------------------------------------------------------- his idle life. It never moves him, so a blow can begin at any time
  L.ready = function (S) { MK = R.MoonKit; L.t = 1.6; L.n = 0; L.h = 0; S.set.rest = rest; };      // the place calls it when a fight is made
  function rest(S, dt) {
    var k = S.kit, V = S.V, B = R.MoonBody, q; if (S.over || !S.fort) return;
    if (L.h > 0) { L.h -= dt; B.hover = M.min(1, B.hover + dt * 1.1); if (L.h <= 0) MK.touch(S, V.x, 0.5, 2); } else B.hover += M.max(-dt * 9, M.min(dt, 0.45 - B.hover));      // up slowly, down at once; and never quite down
    if ((L.t -= dt) > 0 || S.pace && S.pace.a === V || V.clip !== 'idle') return;
    q = [0, 1, 0, 2, 0, 3][L.n++ % 6]; L.t = 2.4 + M.random() * 1.8;
    if (q === 0) L.h = 1.9; else if (q === 1) k.play(V, 'mn_look'); else if (q === 2) { k.play(V, 'mn_tilt'); H.sfx('tick_low', 0.5, 0.2); } else { MK.gust(S, 1.8); L.h = 1; }
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
