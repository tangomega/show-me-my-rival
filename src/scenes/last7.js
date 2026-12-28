// SHOW ME MY RIVAL - the way to the last blow of the seventh fight. The player has chosen how it ends; before it does, the two of
// them go once more through every place of this fight.
// Then the still water, and st.end (_stage7.js) as it always was.
//   st.last(kind, form): kind S one long exchange of blows; G nobody is hit, and they come nearer in each; F they trade sides.
// Presentation only, and skipped by a tap like every long sequence (st.quick).
(function (R) {
  'use strict';

  // the places in order, as they were fought. Never the water: that is where it goes.
  function places(form) {
    var seen = (form || []).filter(function (a) { return a >= 1 && a <= 7 && a !== 4 || a === 11 || a === 12; }), i, rest = [];
    if (!seen.length) for (i = 1; i <= 7; i++) if (i !== 4) rest.push(i);      // an old save that does not know them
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
      k.black(1); k.sfx('tick', 0.5); yield 0.4; there(4, home); put(P, 90 - d * 60); put(V, 90 + d * 60); k.face(P); k.face(V); k.play(P, 'idle'); k.play(V, 'idle'); cam.zf = 1; k.black(0); yield 0.3;                // and not a sound
    }

    // Nobody is hit. They fight all the way through it, and every blow stops, or is let go of; and each place leaves them nearer to each other.
    var CALM = [
      function* (A, Q, a, g) {                     // he comes in for the kill, and it stops a hand's breadth away. The other turns it aside, like a door
        var e = Q.x < A.x ? -1 : 1;
        k.play(A, 'dash', 0.1); A.trail = 0.3; k.go(A, Q.x - e * 52, 0.16, k.eIn); yield 0.15; there(a); k.cut(A, 'strike', 0.09); k.go(A, Q.x - e * 40, 0.09, k.eIn); k.play(Q, 'guard', 0.1, 0, 1); k.sfx('whoosh_s', 0.7); yield 0.1;
        k.ring(Q.x - e * 12, -28, 26, 1, 0.3, 28, 2); k.go(Q, Q.x + e * 5, 0.24, k.eOut); cam.zf += 0.2; yield 0.24; cam.zf -= 0.2;
        k.cut(Q, 'parry', 0.12); k.sfx('clash_g', 1.3, 0.5); k.spark(Q.x - e * 16, -30, 5, -Math.PI / 2, 1.6, 130, 28, 23); k.play(A, 'spin', 0.24); k.hop(A, 90 - e * g, 12, 0.26, 0); k.go(Q, 90 + e * g, 0.26, k.eIO); yield 0.28;
      },
      function* (A, Q, a, g) {                     // both run, and go past each other, shoulder to shoulder, the edges turned away
        var e = Q.x < A.x ? -1 : 1;
        k.play(A, 'sprint'); k.play(Q, 'dash', 0.12); A.trail = Q.trail = 0.35; k.go(A, 90 + e * g, 0.4, k.eIO); k.go(Q, 90 - e * g, 0.4, k.eIO); yield 0.2; there(a); k.play(A, 'dash', 0.1); k.sfx('whoosh_f', 0.9); k.line(90 - e * 40, -30, 90 + e * 40, -30, 1, 0.24, 28); k.go(A, 90 + e * g, 0.22, k.eOut); k.go(Q, 90 - e * g, 0.22, k.eOut); yield 0.22;
        A.skid = Q.skid = 0.2; k.puff(A.x, 0, true); k.puff(Q.x, 0, true); k.face(P); k.face(V); k.play(A, 'land', 0.16); k.play(Q, 'guard', 0.12, 0, 1); yield 0.2;
      },
      function* (A, Q, a, g) {                     // blade against blade. One pushes, the other gives; and then they both let go
        var e = Q.x < A.x ? -1 : 1, m = (A.x + Q.x) / 2;
        k.play(A, 'leap', 0.1); k.play(Q, 'dash', 0.1); A.trail = 0.2; k.hop(A, m - e * 15, 30, 0.2, 0); k.go(Q, m + e * 15, 0.2, k.eIn); yield 0.2; k.tink({ clash: true, W: P, L: V, o: {} }, 8, 0.7); there(a); k.play(A, 'lock'); k.play(Q, 'lock'); k.go(A, m - e * 15 + e * 14, 0.22, k.eIO); k.go(Q, m + e * 15 + e * 14, 0.22, k.eIO); yield 0.22; k.go(A, m - e * 15, 0.18, k.eIO); k.go(Q, m + e * 15, 0.18, k.eIO); k.shake(1); yield 0.2;
        k.sfx('draw', 1.2, 0.5); k.play(A, 'spin', 0.24); k.play(Q, 'spin', 0.24); k.hop(A, 90 - e * g, 16, 0.28, 0); k.hop(Q, 90 + e * g, 10, 0.28, 0); yield 0.3;
      },
      function* (A, Q, a, g) {                     // over his head. They stand back to back, and both turn round, and both blades stop
        var e = Q.x < A.x ? -1 : 1, q = Q.x;
        k.play(A, 'leap', 0.12); A.trail = 0.5; k.hop(A, q + e * 22, 66, 0.44, 0); k.sfx('whoosh_f', 1.1); yield 0.2; there(a); k.play(Q, 'low', 0.14, 0, 1); yield 0.24; k.play(A, 'crouchland', 0.14, 1, 2); A.flip = e < 0; k.puff(A.x, 0, true); k.play(Q, 'guard', 0.1, 0, 1); yield 0.16;
        k.face(P); k.face(V); k.cut(A, 'slash2', 0.08); k.cut(Q, 'strike', 0.08); k.go(A, 90 + e * 22, 0.08); k.go(Q, 90 - e * 22, 0.08); k.lune(A, 1, 26, 0); yield 0.09; k.ring(90, -28, 34, 1, 0.3, 28, 3); k.sfx('tick', 0.8); cam.zf += 0.2; yield 0.24; cam.zf -= 0.2;
        k.play(A, 'land', 0.2); k.play(Q, 'land', 0.2); k.go(A, 90 + e * g, 0.2, k.eOut); k.go(Q, 90 - e * g, 0.2, k.eOut); yield 0.2;
      }
    ];
    function* steps(L, home) {                     // nobody is hit
      var d = V.x < P.x ? -1 : 1, i, n = L.length, g, A, e;
      cam.fast = 4; cam.hold = 90; cam.zf = 1; k.go(P, 90 - d * 60, 0.34, k.eIO); k.go(V, 90 + d * 60, 0.34, k.eIO); k.play(P, 'guard', 0.2, 0, 1); k.play(V, 'guard', 0.2, 0, 1); yield 0.4;
      for (i = 0; i < n; i++) {
        A = i & 1 ? V : P; g = 58 - (i + 1) * 30 / n; cam.zf = 1 + i * 0.05;
        if (L[i].long) yield* CALM[i % 4](A, A === P ? V : P, L[i].act, g);
        else {                                     // one this run never came to: half a movement each
          e = V.x < P.x ? -1 : 1; k.play(P, 'dash', 0.1); k.play(V, 'dash', 0.1); P.trail = V.trail = 0.25; k.go(P, 90 + e * g, 0.3, k.eIO); k.go(V, 90 - e * g, 0.3, k.eIO); if (i & 1) k.hop(A, 90 + (A === P ? e : -e) * g, 34, 0.3, 0); yield 0.15; there(L[i].act); k.sfx('whoosh_f', 0.8 + (i & 3) * 0.1, 0.6);
          k.play(P, i & 1 ? 'spin' : 'dash', 0.14); k.play(V, i & 1 ? 'dash' : 'spin', 0.14); k.go(P, 90 + e * g, 0.15, k.eOut); k.go(V, 90 - e * g, 0.15, k.eOut); k.lift(P, 0, 0.15, k.eIn); k.lift(V, 0, 0.15, k.eIn); yield 0.17; k.face(P); k.face(V);
        }
      }
      k.black(1); k.sfx('tick', 0.5); yield 0.3; there(4, home); put(P, 90 - d * 26); put(V, 90 + d * 26); k.face(P); k.face(V); k.play(P, 'low', 0.01); k.play(V, 'idle'); cam.zf = 1.25; k.black(0); yield 0.7;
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

    // ---------------------------------------------------------------- the mask comes off (TAKE THE MASK), as large as the screen
    // What is under it is nobody: a dark head with six eyes, each the colour of a blow you ended a fight with. They open one by one, and it is ash.
    // st.unmask: { on, t, blows }; st.drawUnmask(g): over everything, by whoever draws the stage (_altar.js). The sound comes first in every step.
    var um = st.unmask = { on: false, t: 0, blows: null }, HEX = R.Pal.hex;
    function ez(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
    function eIn(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u; }
    function eOut(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return 1 - (1 - u) * (1 - u); }
    function box(g, c, x, y, w, h) { g.fillStyle = HEX[c]; g.fillRect(Math.round(x), Math.round(y), w, h); }
    function half(y, rx, ry, chin) { var u = y / ry; return Math.round(rx * Math.sqrt(Math.max(0, 1 - u * u)) * (y > 0 ? 1 - chin * u * u : 1)); }
    st.drawUnmask = function (g) {
      var t = um.t, W = 180, H = R.Engine.H, cx = 90, cy = Math.round(H * 0.42), y, w, s, i, m, my, hy, u, e, h, B = um.blows || 'SGFSGF', cut;
      box(g, 1, 0, 0, W, H);
      if (t >= 5.9) { box(g, 10, 0, 0, W, H); return; }      // it is on: the world, through two cuts
      // what was under it
      if (t >= 2.2 && t < 5.3) {
        cut = t < 4.65 ? -199 : -82 + Math.round(eIn((t - 4.65) / 0.6) * 170);      // above this row it is ash already
        for (y = -82; y <= 82; y++) {
          w = half(y, 60, 82, 0.3); if (w <= 0) continue;
          if (y < cut) { if ((y * 7 + Math.floor(t * 30) * 3) % 5 === 0) box(g, y & 1 ? 9 : 13, cx - w + ((y * 37 + Math.floor(t * 30) * 11) % (2 * w)), cy + y - Math.round((cut - y) * 0.6), 1, 1); continue; }
          box(g, 4, cx - w - 1, cy + y, 2 * w + 2, 1); box(g, 2, cx - w, cy + y, 2 * w, 1); box(g, 3, cx - w, cy + y, Math.max(1, w >> 2), 1);
        }
        for (i = 0; i < 6; i++) {
          u = (t - 3 - i * 0.22) / 0.14; if (u <= 0) continue; h = Math.min(8, Math.max(1, Math.round(u * 8))); m = R.Pal.move[B.charAt(i)] || R.Pal.move.S;
          y = -34 + (i >> 1) * 28; if (y < cut) continue; e = cx + (i & 1 ? 10 : -42);
          box(g, m[0], e - 1, cy + y - (h >> 1) - 1, 34, h + 2); box(g, t >= 4.5 && t < 4.65 ? 23 : m[1], e, cy + y - (h >> 1), 32, h);
          if (h > 5 && t < 4.5) box(g, 1, e + 13 + Math.round(Math.sin(t * 5 + i) * 4), cy + y - 2, 5, 5);      // and they look
        }
      }
      // the mask
      my = t < 0.9 ? cy + Math.round((1 - eOut(t / 0.9)) * H * 0.7) : t < 2.2 ? cy + (Math.floor(t * 2.4) & 1) : t < 5.3 ? cy - Math.round(eIn((t - 2.2) / 0.8) * H * 0.95) : cy - Math.round((1 - eOut((t - 5.3) / 0.55)) * H * 0.95);
      if (my > -110 && my < H + 110) {
        for (y = -94; y <= 94; y++) {
          w = half(y, 72, 94, 0.28); if (w <= 0) continue; s = Math.max(2, Math.round(w * 0.2));
          box(g, 10, cx - w, my + y, 2 * w, 1); box(g, 9, cx + w - s, my + y, s, 1); box(g, 8, cx + w - Math.max(1, s >> 2), my + y, Math.max(1, s >> 2), 1); if (w > 6) box(g, 23, cx - w + 2, my + y, 2, 1);
        }
        box(g, 1, cx - 46, my - 15, 34, 5); box(g, 1, cx + 12, my - 15, 34, 5); box(g, 8, cx - 46, my - 10, 34, 1); box(g, 8, cx + 12, my - 10, 34, 1);      // two narrow cuts for eyes
        box(g, 9, cx + 1, my - 2, 2, 30); box(g, 9, cx - 4, my + 28, 8, 1); box(g, 9, cx - 11, my + 54, 22, 1); box(g, 8, cx - 7, my + 55, 14, 1);
        for (i = 0; i < 19; i++) box(g, 21, cx - 26 + (i >> 1) + (i & 1), my - 90 + i * 4, 1, 4);                                                  // the one hairline of gold, crown to lid
        if (t > 1.7) { e = Math.min(34, Math.round((t - 1.7) / 0.45 * 34)); for (i = 0; i < e; i++) { box(g, 21, cx - 16 + ((i * 5) % 7 > 3 ? 1 : 0) + (i >> 3), my - 10 + i * 3, 1, 3); if (t > 2.05) box(g, 1, cx - 15 + ((i * 5) % 7 > 3 ? 1 : 0) + (i >> 3), my - 10 + i * 3, 2, 3); } }      // it gives, along the gold
      }
      // your hands, one to each side of it
      if (t > 0.9) {
        u = ez((t - 0.9) / 0.5); hy = my + 14 + Math.round((1 - u) * H * 0.5);
        for (i = 0; i < 2; i++) {
          e = cx + (i ? 64 : -84);      // a wide sleeve from below, a hand, four fingers on the porcelain
          box(g, 3, e - 4 + (i ? 0 : -6), hy + 26, 34, 76); box(g, 5, e - 4 + (i ? 0 : 27), hy + 26, 1, 76); box(g, 4, e - 4 + (i ? 0 : -6), hy + 26, 34, 3); for (s = 0; s < 34; s += 2) { box(g, 3, e - 4 + (i ? 0 : -6) + s, hy + 102, 1, 3); box(g, 1, e - 3 + (i ? 0 : -6) + s, hy + 98, 1, 4); }      // the arm comes out of the dark
          box(g, 9, e, hy, 20, 26); box(g, 7, e + (i ? 17 : 0), hy, 3, 26);
          for (s = 0; s < 4; s++) { box(g, 9, e + (i ? -8 : 20), hy + 1 + s * 6, 8, 4); box(g, 7, e + (i ? -8 : 20), hy + 5 + s * 6, 8, 1); }
        }
      }
    };
    st.unmasking = function* () {
      var EV = [[0, 'silence', 1, 1], [0.1, 'mind', 0.45, 0.8], [0.9, 'step', 0.5, 0.5], [1.5, 'mask_off', 0.8, 1], [2.1, 'whoosh_f', 0.45, 0.7], [4.42, 'phase2', 0.7, 1], [4.62, 'whoosh_f', 0.35, 0.8], [5.2, 'guard_up', 0.6, 0.8], [5.82, 'mask_off', 1.2, 1]], n = 0, i;
      for (i = 0; i < 6; i++) EV.push([2.94 + i * 0.22, 'tick', 0.6 + i * 0.1, 0.9]); EV.sort(function (a, b) { return a[0] - b[0]; });
      um.on = true; um.t = 0;
      while (um.t < 6.04) { while (n < EV.length && EV[n][0] <= um.t) { k.sfx(EV[n][1], EV[n][2], EV[n][3]); if (EV[n][1] === 'phase2') k.shake(4); n++; } yield 1 / 30; um.t += 1 / 30; }
      um.on = false;
    };

    st.last7 = function (kind, form) {
      var w = places(form), L = w.seen.map(function (a) { return { act: a, long: true }; }).concat(w.rest.map(function (a) { return { act: a }; })), home = { k: st.opts.k || 0 };
      return st.quick((kind === 'S' ? blows : kind === 'G' ? steps : sides)(L, home));
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
