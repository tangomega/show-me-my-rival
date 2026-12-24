// SHOW ME MY RIVAL - the way to the last blow of the seventh fight. The player has chosen how it ends; before it does, the two of
// them go once more through every place there is: first those of this fight, then, in glimpses, the ones this run never came to.
// Then the still water, and st.end (_stage7.js) as it always was.
//   st.last(kind, form): kind S one long exchange of blows; G nobody strikes, and they come a step nearer in each; F they trade sides.
// Presentation only, and skipped by a tap like every long sequence (st.quick).
(function (R) {
  'use strict';

  // the places in order: fought, then never seen. Never the water: that is where it goes.
  function places(form) {
    var seen = (form || []).filter(function (a) { return a >= 1 && a <= 7 && a !== 4; }), i, rest = [];
    for (i = 1; i <= 7; i++) if (i !== 4 && seen.indexOf(i) < 0) rest.push(i);
    return { seen: seen, rest: rest };
  }

  R.Last7 = function (st) {
    var k = st.kit, cam = k.cam, P = st.p, V = st.r;
    function put(a, x, y) { k.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = false; a.land = ''; a.free = false; a.hidden = false; }
    // another place, the same movement: their bodies keep what they were doing
    function there(a, back) {
      var o = st.opts, p = [P.clip, P.t, P.x, P.y, P.flip, V.x, V.y, V.flip], c = V.clip;
      st.setAct(a, o); st.opts.k = back ? back.k : 0.35; st.busy = true;
      P.x = P.px = p[2]; P.y = p[3]; P.flip = p[4]; V.x = V.px = p[5]; V.y = p[6]; V.flip = p[7]; k.play(P, p[0], 0.2); k.play(V, c, 0.2);
    }

    function* blows(L, home) {
      var d = V.x < P.x ? -1 : 1, i, s = d, a, n = L.length, C = ['strike', 'slash2', 'spin', 'thrust', 'aerial', 'slash2'], y, t;
      cam.fast = 3; cam.hold = 90; cam.zf = 1.1; k.go(P, 90 - d * 56, 0.5, k.eIO); k.go(V, 90 + d * 56, 0.5, k.eIO); yield 0.6;
      k.play(P, 'tell_S', 0.5, 0, 3); k.play(V, 'tell_S', 0.5, 0, 3); k.dark(0.5); yield 0.7; k.dark(0); cam.fast = 5;
      for (i = 0; i < n; i++) {
        a = L[i]; t = a.long ? 0.17 : 0.1; y = i % 3 === 1 ? -46 : i % 3 === 2 && a.long ? -20 : 0;
        // to each other
        k.play(P, y ? 'leap' : 'dash', 0.1); k.play(V, y ? 'leap' : 'dash', 0.1); P.trail = V.trail = 0.3; k.go(P, 90 - s * 13, t, k.eIn); k.go(V, 90 + s * 13, t, k.eIn); if (y || P.y) { k.lift(P, y, t); k.lift(V, y, t); }
        k.cut(P, C[i % 6], t); k.cut(V, C[(i + 2) % 6], t); yield t;
        k.tink({ clash: true, W: P, L: V, o: {} }, 14, 1 + i * 0.12, y - 28); k.lune(P, i & 1, 32, 1); k.lune(V, !(i & 1), 32, 0); st.opts.flash = 1; yield 0.05; st.opts.flash = 0;
        there(a.act); k.sfx('whoosh_f', 0.8 + i * 0.08);                            // the blades have not parted yet, and it is somewhere else
        if (a.long) {                              // a place of this fight: three more in it, up or along the ground
          yield 0.16; k.go(P, 90 + s * 40, 0.24, k.eOut); k.go(V, 90 - s * 40, 0.24, k.eOut); s = -s; k.lift(P, 0, 0.24, k.eIn); k.lift(V, 0, 0.24, k.eIn); yield 0.26; k.face(P); k.face(V); P.skid = V.skid = 0.2; k.puff(P.x, 0, true); k.puff(V.x, 0, true); cam.zf = 1.25;
          if (i % 3) {                             // no two places are fought in alike
            t = i % 3 === 1 ? [3, 0] : [1, 4]; for (y = 0; y < 2; y++) { var A = y ? V : P, Q = y ? P : V; yield* k.beat[t[y]](A, Q, Q.x < A.x ? -1 : 1); P.y = V.y = 0; P.airborne = V.airborne = false; P.land = V.land = ''; k.face(P); k.face(V); k.tink({ clash: true, W: P, L: V, o: {} }, 10, 0.8 + y * 0.3); yield 0.06; }
            s = V.x < P.x ? -1 : 1; k.go(P, 90 - s * 34, 0.2, k.eOut); k.go(V, 90 + s * 34, 0.2, k.eOut); k.play(P, 'guard', 0.1, 0, 1); k.play(V, 'guard', 0.1, 0, 1); cam.zf = 1.05; yield 0.24; continue;
          }
          k.cut(P, C[(i + 1) % 6], 0.11); k.cut(V, C[(i + 4) % 6], 0.11); k.go(P, 90 - s * 12, 0.11, k.eIn); k.go(V, 90 + s * 12, 0.11, k.eIn); yield 0.11; k.tink({ clash: true, W: P, L: V, o: {} }, 10, 0.8); yield 0.1;
          k.play(P, 'lock'); k.play(V, 'lock'); k.go(P, P.x + s * 16, 0.34, k.eIO); k.go(V, V.x + s * 16, 0.34, k.eIO); k.shake(1.5); yield 0.42; k.tink({ clash: true, W: P, L: V, o: {} }, 12, 1);
          k.go(P, 90 - s * 34, 0.2, k.eOut); k.go(V, 90 + s * 34, 0.2, k.eOut); k.play(P, 'guard', 0.1, 0, 1); k.play(V, 'guard', 0.1, 0, 1); cam.zf = 1.05; yield 0.3;
        } else { k.go(P, 90 + s * 34, 0.14, k.eOut); k.go(V, 90 - s * 34, 0.14, k.eOut); s = -s; yield 0.3; k.face(P); k.face(V); }      // one this run never came to
      }
      k.black(1); k.sfx('tick', 0.5); yield 0.4; there(4, home); put(P, 90 - d * 60); put(V, 90 + d * 60); k.face(P); k.face(V); k.play(P, 'idle'); k.play(V, 'idle'); cam.zf = 1; k.black(0); yield 0.7;                // and not a sound
    }

    function* steps(L, home) {                     // nobody strikes
      var d = V.x < P.x ? -1 : 1, i, n = L.length, g;
      cam.fast = 1.4; cam.hold = 90; cam.zf = 0.95; k.go(P, 90 - d * 70, 0.8, k.eIO); k.go(V, 90 + d * 70, 0.8, k.eIO); k.play(P, 'guard', 0.3, 0, 1); k.play(V, 'guard', 0.3, 0, 1); yield 1;
      for (i = 0; i < n; i++) {
        g = 66 - (i + 1) * 40 / n; k.black(1); yield 0.14; there(L[i].act); put(P, 90 - d * (g + 6)); put(V, 90 + d * (g + 6)); k.face(P); k.face(V); k.play(P, i > n / 2 ? 'low' : 'guard', 0.01, 1, 1); k.play(V, i > n / 2 ? 'low' : 'guard', 0.01, 1, 1); k.black(0); cam.zf = 0.95 + i * 0.09;
        yield L[i].long ? 0.5 : 0.24; k.go(P, 90 - d * g, 0.4, k.eIO); k.go(V, 90 + d * g, 0.4, k.eIO); k.sfx('step', 0.9 - i * 0.05); yield L[i].long ? 1 : 0.55;
      }
      k.black(1); yield 0.4; there(4, home); put(P, 90 - d * 26); put(V, 90 + d * 26); k.face(P); k.face(V); k.play(P, 'low', 0.01); k.play(V, 'idle'); k.black(0); yield 0.9;
    }

    function* sides(L, home) {                     // through each other; and it matters less every time who stood where
      var d = V.x < P.x ? -1 : 1, i, n = L.length, s = d;
      cam.fast = 3; cam.hold = 90; cam.zf = 1.05; k.go(P, 90 - d * 46, 0.5, k.eIO); k.go(V, 90 + d * 46, 0.5, k.eIO); k.play(P, 'tell_F', 0.3, 0, 3); k.play(V, 'tell_F', 0.3, 0, 3); yield 0.9;
      for (i = 0; i < n; i++) {
        k.play(P, 'dash', 0.1); k.play(V, 'dash', 0.1); P.trail = V.trail = 0.4; k.go(P, 90 + s * 46, 0.3, k.eIO); k.go(V, 90 - s * 46, 0.3, k.eIO); yield 0.15; k.silhouette(L[i].long ? 14 : 8); there(L[i].act); k.play(P, 'dash', 0.1); k.play(V, 'dash', 0.1); k.go(P, 90 + s * 46, 0.2, k.eOut); k.go(V, 90 - s * 46, 0.2, k.eOut); k.sfx('whoosh_f', 1.1 - i * 0.08); yield 0.22;
        s = -s; k.face(P); k.face(V); k.play(P, ['tell_S', 'guard', 'tell_F'][i % 3], 0.2, 0, 2); k.play(V, ['tell_S', 'guard', 'tell_F'][i % 3], 0.2, 0, 2); yield L[i].long ? 1.05 : 0.4;      // the same stance, the two of them
      }
      k.black(1); yield 0.45; there(4, home); put(P, 90 - d * 40); put(V, 90 + d * 40); k.face(P); k.face(V); k.play(P, 'idle'); k.play(V, 'idle'); k.black(0); yield 0.9;
    }

    st.last7 = function (kind, form) {
      var w = places(form), L = w.seen.map(function (a) { return { act: a, long: true }; }).concat(w.rest.map(function (a) { return { act: a }; })), home = { k: st.opts.k || 0 };
      return st.quick((kind === 'S' ? blows : kind === 'G' ? steps : sides)(L, home));
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
