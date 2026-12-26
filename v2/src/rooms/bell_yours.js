// SHOW ME MY RIVAL 2.0 - the Bell Tower: what YOU land on him. He has only his swing and his rope; you have the boards, a rope of your own, and the bell.
//   S loose, clapper (h)    G maypole, bowstring (h)    F push, ride (h)    the last ones: S fall (the signature), G brake, F soles
//   The camera that looks up the tower: S.st.rise = n moves the whole picture n pixels down. rise(S, n, sec); add() sets it back.
(function (R) {
  'use strict';
  if (!R.Fort) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, B = R.BellKit = R.BellKit || {}, FALL = null;
  function tw(o, n, v, t, e) { R.Engine.tween(o, n, v, t, e || 'io'); }
  function set(o, n, v) { tw(o, n, v, 0.001); o[n] = v; }             // at once, and whatever still moved it is stopped
  function rise(S, n, sec) { if (sec) tw(S.st, 'rise', n, sec); else set(S.st, 'rise', n); }
  function put(a, x, y) { a.x = a.px = x; a.y = y; a.mt = a.md = 0; a.yt = a.yd = 0; a.airborne = false; a.land = ''; }
  // through the air to (x, y); nothing happens by itself when he is there
  function fly(k, a, x, y, t, ex, ey) { k.go(a, x, t, ex || k.eLin); a.mx1 = x; k.lift(a, y, t, ey || ex || k.eLin); a.airborne = false; }
  // the same, but the place does not smear behind him (hit7.js would, for anything far and quick): for the moments you must see
  function soft(a, x, y, t, ex, ey) { a.md = a.yd = 0; a.airborne = false; if (x !== null) tw(a, 'x', x, t, ex || 'lin'); if (y !== null) tw(a, 'y', y, t, ey || ex || 'lin'); }
  function flat(k, a) { k.halt(a); a.y = 0; a.airborne = false; a.land = ''; }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 26 + 26 * v, 0.22, 0.3, 11, 4); k.scar(x - 14, 28, 1); k.puff(x - 12, -80, true); k.puff(x + 12, 80, true); k.shake(2 + 3 * v); k.kick(0, 3 + 4 * v); H.sfx('land', 0.6, 1); }
  // after a last blow he stays where he fell: the stage is asked not to stand them both up again, once (night_fight.js calls no fight of a room the last one)
  function lies(S, c) { var s0 = S.settle; c.quick = true; S.over = 'p'; S.settle = function* () { S.settle = s0; }; }
  function add(cell, id, flags, fn) {
    F.add('bell', cell, id, 'p', flags, function* (c, A, L, d, S) {
      var o = S.o, x = o.yours.x, z = flags.indexOf('z') >= 0; S.st.top = 'p'; S.fx.back.push(function (g, ox, fy) { if (!S.noropes) B.ropes(S, g, ox, fy); }); S.noropes = false;
      try { yield* fn(c, A, L, 1, S, S.kit, o); if (!c.done) c.fire(); if (z || S.finish && o.rope.cut) lies(S, c); } finally { S.st.empty = false;
        A.over = L.over = false; if (S.st.rise) rise(S, 0, 0); S.st.echo = null; o.yours.on = 0; o.yours.gone = 0; o.yours.x = x; o.yours.h = 16; o.over = 0; o.dim = 0; o.bell.still = 0; o.rope.end = null; if (!z && o.rope.x !== B.home(S)) tw(o.rope, 'x', B.home(S), 0.4); if (A.y < 0) S.kit.lift(A, 0, 0.12);
      }
    });
  }

  // his arms pulled long between the rope and the boards (his blades are drawn by the move); you on your back, knees at your chin, and both feet up
  R.Rig7.clip('by_taut', [200, 200], { quiet: true, fast: 0.05 }); R.Ringer.set('by_taut', [{ h: [0, 59], n: [0.4, 40], a: [6.5, 11.6], l: 0, o: [-6.5, 11.6], u: [0, 1], r: 196, g: [-6, 70] }, { h: [0.6, 59.6], n: [-0.6, 40.6], a: [6.5, 11.6], l: 0, o: [-6.5, 11.6], u: [0, 1], r: 166, g: [-3, 64] }]);
  R.Rig7.clip('by_under', [120, 90, 260], { quiet: true, fast: 0.05 }); R.Rig7.POSE.player.by_under = [{ h: [-2, 5], n: [-9, 9], b: 1, f: [7, 1], g: [4, 0], a: [-14, 2], o: [-6, 1], l: 0, s: 180, r: 20 }, { h: [0, 3.4], n: [-9, 3.4], b: 1, f: [1, 12], g: [3, 10], k: [1, 1], a: [-15, 1.6], o: [-5, 1], l: 0, s: 180, r: 60 }, { h: [0, 5], n: [-8.6, 3], b: 0, f: [5, 15.6], g: [2, 16], a: [-15, 1.6], o: [-5, 1], l: 0, s: 180, r: 50 }];
  var X0 = 176;

  // ================================================================ STRIKE against his FEINT

  // He swings by you, empty, and back. You cut the rope over his foot, and he is still in the air when your boot comes
  add('S', 'loose', '', function* (c, A, L, d, S, k, o) {
    var x0 = A.x, q; H.near(S, 1.15); k.play(L, 'tell_F', 0.1, 0, 2); k.play(A, 'tell_S', 0.12, 0, 2); yield 0.1; H.sfx('swing', 0.7, 0.8); k.play(L, 'feint', 0.24, 1, 3); soft(L, x0 - 20, null, 0.25, 'in'); yield 0.1; k.play(A, 'low', 0.16, 1, 2); k.line(x0 + 30, -30, x0 - 30, -26, 2, 0.12); yield 0.15;
    L.flip = false; k.play(L, 'bl_swing'); soft(L, x0 + 60, null, 0.34, 'io'); H.sfx('swing', 0.9, 0.6); k.play(A, 'leap', 0.09); A.trail = 0.3; yield 0.08; fly(k, A, x0 + 26, -52, 0.14, k.eOut); H.sfx('leap', 1.1); yield 0.09;
    k.cut(A, 'slash2', 0.07); yield 0.075; q = L.ank || [L.x, 84]; o.rope.cut = 1; L.stiff = true; L.flip = true; k.slash(q[0] - 4, -q[1] - 4, 24, -0.5, -1, 7, 0.8, 1); k.spark(q[0], -q[1] - 2, 9, -PI / 2, 2.4, 170, 23, 22); H.sfx('string', 1.4, 1); H.sfx('cut_big', 1.3, 0.6); k.hold(0.05);
    k.play(L, 'launch', 0.26, 0, 3); soft(L, x0 + 66, -8, 0.15, 'lin', 'in'); k.play(A, 'air', 0.06, 0, 0); yield 0.07; k.cut(A, 'kick', 0.09); fly(k, A, x0 + 34, -12, 0.09, k.eIn); yield 0.09;
    H.land(c, S, d); k.ring(L.x - 8, -36, 26, 1, 0.18, 23, 4); H.sfx('shove', 1.1); k.play(L, 'launch', 0.24, 1, 3); L.trail = 0.3; fly(k, L, 228, -10, 0.16, k.eLin); H.near(S, 1.02); k.play(A, 'flip', 0.3, 1, 5); k.hop(A, x0 + 12, 12, 0.3); A.land = 'crouchland'; yield 0.17;
    H.stone(S, 252, -40, 12, -1); H.sfx('stone', 0.8, 0.9); k.shake(4); k.kick(5, 0); k.hold(0.04); k.play(L, 'bl_drop', 0.42); L.next = 'bl_lie'; L.nextT = 0.42; fly(k, L, 218, 0, 0.2, k.eOut, k.eIn); yield 0.2; thud(S, 218, 0.6); yield 0.34;      // the wall, then the boards. He is not made for boards
  });

  // Your cut from below sends him feet first up into the bell. Now he is the clapper
  add('S', 'clapper', 'h', function* (c, A, L, d, S, k, o) {
    var q = S.fx, w = { off: 0 }, n, m, dn = 0; H.near(S, 1.1); k.play(L, 'tell_F', 0.12, 0, 3); k.play(A, 'low', 0.14, 0, 1); yield 0.12; k.cut(L, 'thrust', 0.12); k.go(L, 200, 0.12, k.eIn); yield 0.08; k.play(A, 'slide'); k.go(A, 172, 0.12, k.eLin); A.skid = 0.2; H.sfx('dash', 1.3); yield 0.08; k.line(L.x - 20, -31, L.x - 66, -31, 2, 0.12);
    k.cut(A, 'slash2', 0.08); yield 0.08; H.near(S, 1, B.X); H.land(c, S, d); k.slash(L.x - 6, -34, 36, -0.9, -1, 9, 1, 1); H.sfx('cut_big', 0.8, 0.8); k.play(L, 'launch', 0.22, 0, 2); L.trail = 0.4; tw(o.rope, 'x', B.X, 0.2, 'out'); o.over = 1; m = B.mouth(S); fly(k, L, m.x, m.y + 50, 0.2, k.eOut); rise(S, 24, 0.3); yield 0.2;
    function clap(v) { k.play(L, v > 0 ? 'hit' : 'stagger', 0.3, 0, 2); L.flip = v > 0; tw(w, 'off', v * 15, 0.07, 'in'); }
    q.hook = function () { var z = B.mouth(S), u = B.at(S, w.off, -12); put(L, u[0], z.y + 50); };       // only his head, his arms and the red end hang out of it
    B.toll(S, 0.7); k.shake(3); clap(-1); yield 0.12;
    for (n = 0; n < 3; n++) {                    // left, right, left: each blow on the rim, and he beats against the bronze from inside
      dn = n === 1 ? -1 : 1; k.play(A, 'leap', 0.08); yield 0.05; m = B.lip(S, -dn); A.flip = dn < 0; A.trail = 0.3; soft(A, m[0] - dn * (n === 1 ? 10 : 18), m[1] + 18, 0.14, 'out'); H.sfx('leap', 1 + n * 0.1, 0.6); yield 0.1; k.cut(A, n === 1 ? 'spincut' : n ? 'punt' : 'strike', 0.07); yield 0.075;
      m = B.lip(S, -dn); H.clang(S, m[0], m[1] - 6, 0.5 + n * 0.25, PI / 2 + dn * 1.2); B.toll(S, [0.6, 0.9, 1.3][n]); B.kick(S, dn * (0.7 + n * 0.35), true); clap(dn); L.white = 20; k.blood(L.x, L.y - 28, 3, PI / 2); H.sfx(['clang', 'clash_g', 'big_bell'][n], [1.2, 0.8, 0.7][n], 0.8); k.hold(0.03 + n * 0.03); k.play(A, 'flip', 0.24, 1, 4); soft(A, n === 0 ? 224 : n === 1 ? 130 : 134, 0, 0.18, 'lin', 'in'); yield 0.13; clap(-dn); yield 0.07;
    }
    A.flip = false; k.play(A, 'crouchland', 0.4, 1, 4); yield 0.16; q.hook = null; o.over = 0; o.rope.slack = 1; rise(S, 0, 0.2); H.sfx('string', 0.5, 0.8); k.play(L, 'slam', 0.18, 0, 0); L.flip = true; soft(L, 206, 0, 0.17, 'lin', 'in'); tw(o.rope, 'x', 210, 0.2); yield 0.17; k.play(L, 'slam', 0.5, 1, 4); thud(S, L.x, 0.9); yield 0.42; o.rope.slack = 0.3; k.play(L, 'rise', 0.3); H.sfx('yank', 0.6, 0.6); yield 0.14;      // out he comes, with too much rope
  });

  // ================================================================ GUARD against his STRIKE

  // Your blade turns him, and his rope catches in yours: round it he goes, shorter each time, until he is tied up before your pommel
  add('G', 'maypole', '', function* (c, A, L, d, S, k, o) {
    var q = S.fx, x0 = A.x, w = { r: 62, a: 0, y: 0, on: false }, px = 143, n = 0; if (A.x > 146) x0 = 146; o.yours.x = px; o.yours.h = 4; H.near(S, 1.12); k.play(A, 'tell_G', 0.12, 0, 2); k.play(L, 'tell_S', 0.12, 1, 3); B.swing(S, L.x + 10, 0.1, null); yield 0.12; k.cut(L, 'strike', 0.13); soft(L, x0 + 42, null, 0.13, 'in'); H.sfx('swing', 0.8, 0.9); yield 0.13;
    k.play(A, 'parry', 0.2, 0, 1); H.clang(S, x0 + 20, -30, 0.55, -2.4); H.sfx('clash_s', 0.9, 0.9); k.play(A, 'dash'); k.go(A, px + 44, 0.22, k.eOut); yield 0.03; A.flip = true; H.near(S, 1.05, x0 + 6);
    w.r = x0 + 42 - px; w.on = true; k.play(L, 'tumble'); tw(w, 'r', 6, 0.66, 'in'); tw(w, 'y', -14, 0.66, 'in'); tw(o.rope, 'x', px, 0.5, 'out'); tw(w, 'a', PI * 5, 0.66, 'in');
    q.hook = function () { if (!w.on) return; var h = M.floor(w.a / PI); L.x = L.px = px + M.cos(w.a) * w.r; L.y = w.y; L.flip = M.sin(w.a) > 0; S.st.top = M.sin(w.a) > 0 ? 'p' : 'r'; if (h !== n) { n = h; H.sfx('string', 0.8 + n * 0.16, 0.8); H.sfx('swing', 0.8 + n * 0.12, 0.5); } };
    q.front.push(function (g, ox, fy) { var m = R.Grit.stain.ramp(), i, y; for (i = 0; i < n * 2; i++) { y = fy + L.y - 80 + i * 3.4; H.rect(g, m[0], L.x - ox - 4, y - 1, 9, 3); H.rect(g, m[5], L.x - ox - (i & 1 ? 1 : 4), y + (i & 1 ? 1 : 0), 5, 1); } });      // the turns of the cord about his legs
    yield 0.4; k.play(A, 'tell_S', 0.2, 0, 2); yield 0.2; S.st.top = 'p'; k.play(L, 'guard', 0.1, 1, 1); L.flip = false; k.cut(A, 'pommel', 0.08); k.go(A, px + 34, 0.08, k.eIn); yield 0.08;
    w.on = false; H.land(c, S, -1); L.flip = false; k.play(L, 'hit', 0.2, 0, 1); L.y = -14; k.halt(L); H.sfx('hit', 1.3, 0.7); H.sfx('tick', 0.5, 0.8); k.ring(px + 6, -40, 22, 1, 0.16, 23, 3); k.hold(0.06); yield 0.16;
    n = 0; H.sfx('string', 0.6, 0.9); tw(o.rope, 'x', B.home(S), 0.55, 'out'); k.play(L, 'spin', 0.3); soft(L, 228, 0, 0.46, 'out'); k.play(A, 'low', 0.3, 1, 2); H.near(S, 1.05); yield 0.14; H.sfx('swing', 1.1, 0.6); k.play(L, 'spin', 0.34); yield 0.16; H.sfx('swing', 0.8, 0.5); A.flip = false; k.play(L, 'tumble', 0.4); yield 0.24;      // and all of it goes back again
  });

  // THE BOWSTRING. Your parry drives both his blades into the boards. His rope pulls from above, his hands will not let go below: he is a string, and you let him fly
  add('G', 'bowstring', 'h', function* (c, A, L, d, S, k, o) {
    var q = S.fx, x = 208, n, j = 0, w = { on: false, y: 0 }; H.near(S, 1.15, X0); k.play(A, 'tell_G', 0.16, 0, 3); k.play(L, 'tell_S', 0.16, 0, 3); soft(L, L.x + 8, -20, 0.2, 'out'); k.go(A, x - 40, 0.2, k.eOut); H.sfx('string', 0.6, 0.6); yield 0.2;
    k.cut(L, 'strike', 0.12); soft(L, x, 0, 0.12, 'in'); L.trail = 0.2; H.sfx('swing', 0.6, 0.9); yield 0.11; k.play(A, 'parry', 0.16, 0, 1); H.clang(S, x - 18, -26, 0.6, -0.8); H.sfx('clash_f', 0.8, 0.9); yield 0.03;
    k.halt(L); L.x = L.px = x; k.play(L, 'by_taut', 0.01, 0, 0); w.on = true; L.haste = 1; H.sfx('stone', 1.4, 0.9); H.sfx('hit', 0.5, 0.8); H.stone(S, x - 7, -2, 7, -1); H.stone(S, x + 6, -2, 7, 1); k.shake(3); k.hold(0.07);
    q.front.push(function (g, ox, fy) { if (!w.on) return; var m = R.Grit.stain.ramp(), i, X1, n1; for (i = -1; i < 2; i += 2) { X1 = L.x - i * 6.5 - ox; n1 = 12 - L.y; H.rect(g, m[0], X1 - 2, fy - n1, 5, n1); H.rect(g, m[6], X1 - 1, fy - n1 + 3, 2, n1 - 3); H.rect(g, m[4], X1 + 1, fy - n1 + 4, 1, n1 - 4); H.rect(g, m[3], X1 - 3, fy - n1 + 2, 6, 1); H.rect(g, m[0], X1 - 5, fy - 1, 11, 2); } });
    q.hook = function () { if (!w.on) return; j = -j || 1; L.x = x + j * o.rope.hum * 0.5; L.y = w.y; L.airborne = false; };
    H.jump(S, 1.45, x - 18); tw(w, 'y', -7, 0.5, 'out'); B.kick(S, -0.7, true); k.play(A, 'guard', 0.2, 2, 3); for (n = 0; n < 4; n++) { o.rope.hum = 0.5 + n * 0.5; H.sfx('string', 0.5 + n * 0.22, 0.4 + n * 0.12); if (n) { k.play(L, 'by_taut', 0.12, n & 1, n & 1); H.stone(S, x + (n & 1 ? 6 : -7), -1, 2, n & 1 ? 1 : -1); } if (n === 2) k.play(A, 'low', 0.2, 0, 1); yield 0.13; }      // he pulls, and it only gets tighter
    H.sfx('silence', 1, 0.5); yield 0.1; H.jump(S, 1, B.X); k.cut(A, 'slash2', 0.07); k.go(A, x - 30, 0.07, k.eIn); yield 0.075;
    H.land(c, S, d); w.on = false; q.hook = null; k.slash(x - 6, -34, 34, -0.9, -1, 9, 1, 1); H.sfx('cut_big', 0.9, 0.9); H.sfx('string', 0.3, 1); H.stone(S, x, -2, 14, 1); k.hold(0.06); k.play(L, 'launch', 0.16, 0, 1); L.trail = 0.5; L.white = 20; soft(L, 210, -102, 0.12, 'lin'); k.line(209, -20, 209, -150, 5, 0.2); yield 0.12;
    k.play(L, 'bl_curl', 0.3, 1, 2); B.toll(S, 1.2); B.kick(S, 0.8, true); H.sfx('guard_break', 0.6, 1); H.sfx('crack', 0.7, 0.9); H.stone(S, 208, -186, 18, -1); H.stone(S, 212, -184, 14, 1); k.shake(6); k.kick(0, -7); k.hold(0.1); o.rope.slack = 1; soft(L, 211, -94, 0.18, 'lin'); k.play(A, 'low', 0.3, 0, 1); yield 0.2;      // feet first, against the beam
    k.play(L, 'fall'); soft(L, 216, 0, 0.24, 'lin', 'in'); H.sfx('whoosh_s', 0.7, 0.8); yield 0.24; o.rope.slack = 0; o.rope.hum = 1; H.sfx('yank', 0.5, 1); k.shake(3); k.puff(216, 60, true); k.play(L, 'stagger', 0.3, 0, 2); soft(L, 220, -26, 0.16, 'out'); k.play(A, 'land', 0.24); yield 0.17; k.play(L, 'spin', 0.5); soft(L, B.home(S), 0, 0.3, 'io', 'in'); H.sfx('string', 0.45, 0.6); yield 0.36;      // and down again, as far as the rope goes
  });

  // ================================================================ FEINT against his GUARD

  // He guards. You do not cut him, you push him, as one pushes a child on a swing. When he comes back you lie on your back under him, and he goes on over you
  add('F', 'push', '', function* (c, A, L, d, S, k) {
    var x0 = L.x; H.near(S, 1.15); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_S', 0.12, 0, 3); k.go(A, x0 - 50, 0.14); yield 0.15; k.play(L, 'tell_G', 0.2, 1, 3); k.play(A, 'pushaside', 0.18, 0, 2); k.go(A, x0 - 27, 0.1, k.eOut); H.sfx('step', 1.2, 0.8); yield 0.11;
    H.sfx('shove', 1.4, 0.5); k.puff(A.x, -30, false); k.play(L, 'lock', 0.4); fly(k, L, 232, -14, 0.3, k.eOut); H.near(S, 1, B.X); yield 0.14; k.play(A, 'by_under', 0.14, 0, 1); k.go(A, x0 - 36, 0.16); H.sfx('stone', 1.6, 0.3); H.near(S, 1.22, x0 - 22); yield 0.17; H.sfx('string', 0.5, 0.5);      // out he goes behind his crossed blades, and guards nothing
    k.play(L, 'bl_swing'); L.flip = false; soft(L, x0 - 26, -9, 0.26, 'in', 'lin'); H.sfx('swing', 0.6, 0.8); yield 0.2; k.play(A, 'by_under', 0.06, 1, 2); yield 0.06;
    H.land(c, S, -1); H.near(S, 1, B.X); H.sfx('shove', 0.7, 0.9); H.sfx('stone', 1.2, 0.8); k.ring(A.x + 5, -24, 28, 1, 0.18, 23, 4); k.hold(0.06); k.play(L, 'launch', 0.3, 0, 3); L.flip = false; L.trail = 0.3; soft(L, 137, -50, 0.22, 'lin', 'out'); yield 0.22;
    H.stone(S, 104, -72, 12, 1); H.sfx('stone', 0.7, 0.9); k.shake(4); k.kick(-5, 0); k.hold(0.04); k.play(L, 'stagger', 0.2, 0, 2); yield 0.08; k.play(L, 'tumble', 0.5); soft(L, 222, 0, 0.46, 'io', 'in'); H.sfx('swing', 0.5, 0.8); yield 0.2; A.flip = false; k.play(A, 'rise', 0.3); yield 0.2; H.sfx('string', 0.45, 0.5); yield 0.1;      // the wall behind you, and the whole way home
  });

  // You go up, stand on the rim, and ride the bell away from him and back
  add('F', 'ride', 'h', function* (c, A, L, d, S, k, o) {
    var q = S.fx, on = true, x0 = L.x; H.near(S, 1.05); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_S', 0.12, 0, 3); k.go(A, 158, 0.12); yield 0.14; k.play(L, 'tell_G', 0.3, 0, 3); o.yours.x = 122; k.play(A, 'leap', 0.1); A.flip = true; H.sfx('leap', 1); fly(k, A, 126, -40, 0.14, k.eOut); H.near(S, 1, B.X); rise(S, 40, 0.4); yield 0.14;
    o.yours.on = 1; k.play(A, 'climb'); H.sfx('string', 1, 0.7); k.lift(A, -84, 0.14, k.eLin); A.airborne = false; yield 0.14; o.yours.on = 0; A.flip = false; k.play(A, 'crouchland', 0.2, 1, 3); q.hook = function () { if (on) { var p = B.lip(S, -1); put(A, p[0] + 5, p[1] - 5); } };      // you stand on the rim
    B.kick(S, -0.62 - o.bell.v); H.sfx('step', 1.4, 0.8); k.shake(1.5); k.play(L, 'guard', 0.5, 2, 3); yield 0.3; k.play(A, 'stand'); H.sfx('gust', 0.6, 0.6); yield 0.14; L.flip = false; k.play(L, 'tell_G', 0.2, 0, 2); H.sfx('tick', 0.8, 0.7); yield 0.2; o.bell.v += 0.5; H.sfx('clank', 0.6, 0.6); H.sfx('whoosh_s', 0.5, 0.9); k.play(A, 'low', 0.2, 0, 1); L.flip = true; k.play(L, 'guard', 0.3, 0, 2); yield 0.32;      // he listens for you in the wrong places
    A.trail = 0.5; k.play(A, 'kickoff', 0.1, 2, 4); yield 0.06; on = false; q.hook = null; k.cut(A, 'kick', 0.15); soft(A, x0 - 31, -22, 0.15, 'lin', 'in'); H.sfx('whoosh_f', 0.8, 1); rise(S, 0, 0.3); yield 0.15;
    H.land(c, S, d); H.sfx('stone', 0.8, 1); k.ring(L.x - 8, -40, 36, 1, 0.2, 23, 5); k.hold(0.08); k.play(L, 'launch', 0.4, 0, 3); L.trail = 0.4; fly(k, L, 224, -46, 0.2, k.eOut); k.play(A, 'flip', 0.36, 1, 5); k.hop(A, 168, 26, 0.38); A.land = 'crouchland'; yield 0.2;
    if (o.wall > 0.5) { H.sfx('gust', 1, 0.8); fly(k, L, 240, -54, 0.24, k.eOut); yield 0.3; } else { H.stone(S, 254, -80, 18, -1); H.sfx('door_burst', 1.1, 0.7); k.shake(5); k.kick(6, 0); yield 0.1; }      // against the wall, or out over the town
    k.play(L, 'bl_swing'); soft(L, 204, 0, 0.4, 'io', 'in'); H.sfx('swing', 0.6, 0.7); yield 0.4; k.play(L, 'skid', 0.3); k.spark(L.x, -2, 8, PI, 0.8, 160, 23, 21); H.sfx('clash_s', 0.6, 0.4); k.go(L, 228, 0.4, k.eIO); yield 0.34;
  });

  // ================================================================ THE LAST ONES

  // the shaft as you fall through it: all strokes upright. 180 by 240, runs round
  function shaft() {
    var K = R.Grit.kit, h = R.Grit.h, LEN = [30, 40, 60, 80, 120]; if (FALL) return FALL;
    FALL = K.sheets(180, 240, function (x, y, v) {
      var w = x >> 1, L = LEN[M.floor(h(w, v, 5) * 4.99)], n = 240 / L, s = M.floor(K.md(y + h(w, v, 6) * 240, 240) / L), t = h(w * 7 + s % n, v, 8), a = M.abs(x - 90), e = 60 + (h(x, s, 9) - 0.5) * 16, z = K.st(x + v * 9, y >> 2);
      if (a > 84) return a < 86 ? (t > 0.4 ? 4 : 0) : t > 0.86 ? 1 : 0; if (a < e) return t > 0.42 ? 5 : t > 0.24 ? 6 : t > 0.12 ? 4 : t > 0.05 ? 3 : 2; if (a < e + 9) return t > 0.5 ? 3 : t > 0.2 ? 2 : 0; return t > 0.86 ? 2 : t > 0.7 ? 1 : z > 0.93 ? 2 : 0;
    }); return FALL;
  }
  B.shaft = shaft;
  // a storey that comes up from below. y: where it is; 112 = the bell's mouth, and there it breaks
  function storey(g, ox, fy, y, seed) {
    var m = R.Grit.stain.ramp(), h = R.Grit.h, x, q, u, yy; for (x = 88; x < 274; x += 4) {
      u = M.abs(x - 180); q = 52 + h(x, seed, 3) * 9; if (y < 108 && u < q) continue; yy = fy + y + (y < 108 ? M.max(0, 1 - (u - 50) / 40) * M.min(26, (112 - y) * 0.2) : 0);
      H.rect(g, m[0], x - ox, yy - 1, 4, 15 + h(x, seed, 4) * 6); H.rect(g, m[h(x, seed, 5) > 0.2 ? 6 : 4], x - ox, yy, 4, 2); if (h(x, seed, 6) > 0.4) H.rect(g, m[3], x - ox, yy + 6, 3, 1); if ((x >> 2) % 6 === 0) H.rect(g, m[2], x - ox, yy + 3, 1, 12);
    }
  }

  // THE SIGNATURE. You strike the wheel of the chain, not him. The bell goes down the tower with both of you on it
  add('S', 'fall', 'z', function* (c, A, L, d, S, k, o) {
    var q = S.fx, K = R.Grit.kit, w = { on: false, v: 620, y: 0, fl: [], n: 0 }, X = B.X, i; shaft();
    function top() { return -(o.high + 112); }
    function boom(v) { var j; w.n++; k.shake(3 + v * 3); k.kick(0, -4 - v * 3); H.sfx('guard_break', 0.5 + w.n * 0.07, 0.8); H.sfx('big_bell', 1.35 - w.n * 0.1, 0.5 + v * 0.3); o.bell.v += (w.n & 1 ? 1 : -1) * (0.5 + v * 0.4); for (j = -1; j < 2; j += 2) { H.stone(S, X + j * 44, 108, 12, j); S.st.fx.burst('shard', X + j * 40, 100, 10, { dir: -PI / 2, spread: 1.2, speed: 3, colors: [5, 6, 7, 8] }); } }
    function deck(x) { var b = o.bell.a, u = x - X - M.sin(b) * 104; return 104 * M.cos(b) - 104 - 9 / M.cos(b) - (u + 104 * M.sin(b)) * M.tan(b) + 9; }      // the top of the beam under x, as it tilts
    function run(dt) { var j, f; if (!w.on) return; o.bell.a = H.cl(o.bell.a, -0.2, 0.2); if (w.stand) A.y = deck(A.x); w.y += w.v * dt; for (j = w.fl.length - 1; j >= 0; j--) { f = w.fl[j]; f.y -= w.v * dt; if (!f.b && f.y <= 112) { f.b = true; boom(0.6); } if (f.y < -260) w.fl.splice(j, 1); } }
    S.st.echo = { update: function () { /* nothing */ }, draw: function (g, ox, fy) { if (!w.on) return; var t = S.st.clock, cv = FALL[M.floor(t * 6) % 3].get(0), y = -M.round(K.md(w.y, 240)), x = M.round(90 - ox); for (; y < 480; y += 240) g.drawImage(cv, x, y); w.fl.forEach(function (f) { storey(g, ox, fy, f.y, f.s); }); B.ropes(S, g, ox, fy); } };      // on the bodies' own sheet, so that it comes nearer with them
    // 1. he goes by, empty. You are already on your rope
    H.near(S, 1.05); k.play(L, 'tell_F', 0.14, 0, 3); k.play(A, 'tell_S', 0.14, 0, 2); yield 0.14; k.play(L, 'feint', 0.26, 1, 3); soft(L, A.x - 8, null, 0.26, 'in'); H.sfx('swing', 0.7, 0.9); o.yours.x = A.x + 6; k.play(A, 'leap', 0.08); H.sfx('leap', 1, 0.8); yield 0.05; fly(k, A, A.x, -46, 0.14, k.eOut); yield 0.13;
    // 2. up. The eye goes with you. He turns in his swing and comes after you, hand over hand
    H.near(S, 1, X); B.climb(S, A, 150, 0.5); rise(S, 120, 0.6); B.still(S, 0.5); L.flip = true; k.play(L, 'bl_swing'); soft(L, 226, null, 0.4, 'io'); for (i = 0; i < 4; i++) { H.sfx('string', 0.9 + i * 0.1, 0.5); if (i === 1) { k.play(L, 'bl_climb'); k.lift(L, -92, 0.6, k.eIO); L.airborne = false; } yield 0.12; }
    o.yours.on = 0; k.play(A, 'flip', 0.24, 1, 5); H.sfx('leap', 1.2, 0.7); k.hop(A, X - 26, 14, 0.24, top()); yield 0.24; put(A, X - 26, top()); H.sfx('step', 0.8, 1); k.play(A, 'tell_S', 0.24, 0, 3); yield 0.2;
    // 3. the picture: you on the beam, he under you on his rope. Not a sound
    H.sfx('silence', 1, 1); k.pose(A, 'tell_S', 3); k.pose(L, 'leap', 1); k.halt(L); k.silhouette(20); k.hold(0.3); yield 0.06;
    k.cut(A, 'strike', 0.07); yield 0.075; k.arc(A, 0, 40, 1); H.clang(S, X, top() - 14, 1.2, -PI / 2); H.sfx('clank', 0.5, 1); H.sfx('crack', 0.5, 1); k.hold(0.12); k.shake(5); yield 0.06; o.over = 1; tw(o, 'high', 20, 0.2, 'in'); k.play(L, 'launch', 0.2, 0, 1); H.sfx('whoosh_s', 0.4, 1); q.hook = function () { put(A, X - 20, top()); }; yield 0.17;
    // 4. it runs. CUT: the shaft rushes up; from here y = 0 is the beam you stand on
    q.hook = run; w.on = true; set(o, 'high', -112); o.bell.still = 0; o.bell.a = -0.1; o.bell.v = 0.5; o.bell.amp = 0.2; o.yours.gone = 1; o.rope.x = 226; rise(S, -64, 0); H.jump(S, 1, X); put(A, X - 26, 0); w.stand = true; k.play(A, 'crouchland', 0.5, 1, 2); put(L, 226, -46); k.play(L, 'fall'); H.sfx('gust', 0.5, 1); H.sfx('thunder', 0.7, 0.5); [0.42, 0.98, 1.55, 2.3, 2.62, 2.94].forEach(function (t, j) { w.fl.push({ y: 112 + t * w.v, s: j * 13 + 5, b: false }); }); yield 0.4; k.play(A, 'land', 0.2); k.play(L, 'stagger', 0.3, 0, 2); k.lift(L, -42, 0.1); L.airborne = false; yield 0.16;
    // 5. near: on a falling beam he still wants his blow
    H.jump(S, 1.42, X - 6); k.play(L, 'tell_S', 0.12, 1, 3); fly(k, L, 226, -6, 0.16, k.eIn); yield 0.14; k.cut(L, 'strike', 0.1); k.go(L, 205, 0.1, k.eIn); yield 0.1; k.play(A, 'parry', 0.14, 0, 1); H.clang(S, 182, -30, 0.6, -2); H.sfx('clash_s', 0.9, 1); k.go(A, X - 38, 0.12); yield 0.12;
    k.cut(L, 'slash2', 0.1); k.go(L, 194, 0.1, k.eIn); yield 0.1; k.play(A, 'deflect', 0.2, 0, 1); H.clang(S, 170, -38, 0.7, -2); H.sfx('clash_g', 1.1, 1); k.go(A, X - 46, 0.12); yield 0.1;
    // 6. far: a floor breaks, and nothing holds either of you
    w.stand = false; H.jump(S, 1, X); fly(k, L, 214, -62, 0.3, k.eOut); k.play(L, 'tumble', 0.5); k.play(A, 'air', 0.3); fly(k, A, X - 40, -58, 0.3, k.eOut); yield 0.3; k.play(A, 'flip', 0.3, 1, 4); fly(k, A, 196, -122, 0.34, k.eLin, k.eOut); k.play(L, 'bl_curl', 0.5, 0, 2); fly(k, L, 220, -40, 0.3, k.eIO); yield 0.32;
    // 7. held: he folds up to see you. You are over him, where nobody has ever been
    k.pose(A, 'overback', 1); H.sfx('silence', 1, 0.8); k.ts(0.16); yield 0.055; k.ts(1);
    k.cut(A, 'axe', 0.07); fly(k, A, 190, -84, 0.07, k.eIn); yield 0.07; k.line(196, -150, 214, -40, 9, 0.24); H.land(c, S, d); k.arc(A, 0, 44, 1); o.rope.cut = 1; L.stiff = true; H.sfx('string', 0.5, 1); k.play(L, 'launch', 0.3, 0, 3); k.halt(L); L.y = -40; L.trail = 0.6; fly(k, L, 240, 10, 0.12, k.eOut); k.hold(0.14); yield 0.14;
    // 8. the bell is quicker than he is: he stays behind in the air. You are alone with it
    fly(k, L, 236, -250, 0.6, k.eIn); k.play(L, 'bl_curl', 0.6, 0, 1); k.play(A, 'fall'); fly(k, A, X - 6, 0, 0.26, k.eIO); yield 0.26; w.stand = true; k.play(A, 'crouchland', 0.4, 1, 3); H.sfx('step', 0.7, 0.8); rise(S, -30, 0.3); w.v = 860; yield 0.5; L.hidden = true;
    // 9. CUT: the bottom of the tower. Nobody has been here for a long time
    w.on = false; q.hook = null; S.st.empty = true; A.hidden = true; set(o, 'up', -1); o.over = 1; set(o, 'high', 330); B.still(S, 0.01); o.bell.amp = 0; o.dim = 0.35; rise(S, 0, 0); H.jump(S, 1, X); H.sfx('silence', 1, 1); yield 0.5; q.hook = function () { put(A, X - 6, top()); }; A.hidden = false; k.play(A, 'crouchland', 0.4, 1, 2); tw(o, 'high', 0, 0.2, 'in'); H.sfx('whoosh_s', 0.4, 1); yield 0.2;
    // 10. it lands. The note
    tw(o, 'dim', 0, 0.1); B.toll(S, 1.3); H.sfx('big_bell', 0.45, 1); H.sfx('door_burst', 0.5, 1); k.shake(9); k.kick(0, 12); for (i = -1; i < 2; i += 2) { H.stone(S, X + i * 46, -4, 22, i); k.puff(X + i * 50, i * 120, true); k.puff(X + i * 62, i * 80, true); } k.ring(X, 0, 110, 0.2, 0.5, 23, 6); o.crack = 1; k.hold(0.18); yield 0.12; B.toll(S, 1.1); yield 0.45; o.toll = 0.12; o.tollv = 0.7; k.play(A, 'stand'); yield 0.55;
    // 11. and he: a beat later, and quite small
    L.hidden = false; L.flip = true; put(L, 246, -330); k.play(L, 'fall'); soft(L, 246, 0, 0.3); H.sfx('whoosh_f', 0.7, 0.4); yield 0.3; flat(k, L); k.play(L, 'bl_drop', 0.5, 1, 4); L.next = 'bl_lie'; L.nextT = 0.5; thud(S, 246, 0.7); H.sfx('stone', 0.7, 0.9); yield 0.7;
    // 12. the chain pulls tight again and takes the bell off the floor
    q.hook = null; k.play(A, 'flip', 0.34, 1, 5); soft(A, 128, 0, 0.4, 'lin', 'in'); H.sfx('leap', 0.9, 0.6); yield 0.4; k.play(A, 'crouchland', 0.4, 1, 4); H.sfx('land', 1, 0.7); H.sfx('clank', 0.5, 0.8); B.lower(S, 84, 0.9); o.bell.amp = 0.12; B.free(S); k.play(L, 'bl_crawl'); L.flip = true; k.go(L, 222, 0.9, k.eLin); yield 0.9; o.over = 0;
  });

  // He comes from the roof. You catch both his wrists and kick out the brake: the boards go down with you, and he is tied to the roof
  add('G', 'brake', 'z', function* (c, A, L, d, S, k, o) {
    var q = S.fx, x0, n, up = o.up, j = 0.5, high = o.high; H.near(S, 1); k.play(A, 'tell_G', 0.3, 0, 2); k.play(L, 'bl_climb'); fly(k, L, 214, -170, 0.55, k.eIO); rise(S, 100, 0.55); tw(o.rope, 'x', 170, 0.6); k.play(A, 'dash', 0.2); soft(A, 120, null, 0.3, 'out'); for (n = 0; n < 4; n++) { H.sfx('string', 0.6 + n * 0.1, 0.5); yield 0.14; }
    k.play(A, 'tell_G', 0.2, 1, 3); k.play(L, 'bl_curl', 0.3, 0, 1); H.sfx('silence', 1, 0.8); yield 0.3; x0 = A.x = 120; rise(S, 0, 0.22); k.play(L, 'fall'); L.trail = 0.5; fly(k, L, x0 + 34, -22, 0.2, k.eIn); H.sfx('whoosh_s', 0.7, 1); yield 0.12; k.play(A, 'graspwrist', 0.1, 0, 1); yield 0.08;      // all the way from the light, like a plumb line
    k.halt(L); k.play(A, 'graspwrist', 0.3, 1, 3); k.play(L, 'lock'); L.haste = 0; k.ring(x0, 0, 60, 0.22, 0.4, 23, 5); k.puff(x0 - 10, -90, true); k.puff(x0 + 10, 90, true); H.sfx('shove', 0.6, 1); H.sfx('stone', 0.8, 0.8); o.tilt = 4; tw(o, 'tilt', 0, 0.3, 'out'); k.shake(5); k.kick(0, 8); k.hold(0.13); yield 0.04;
    H.jump(S, 1.36, x0 + 16); q.hook = function () { j = -j; L.x += j; }; H.sfx('hunt_breath', 0.7, 0.6); o.rope.hum = 1; yield 0.42; q.hook = null;      // he pulls. You do not let go
    H.jump(S, 1.1, x0 + 24); H.sfx('step', 0.6, 1); H.sfx('clank', 1.2, 1); k.shake(2); yield 0.12; H.sfx('clank', 0.5, 1); H.sfx('gust', 0.7, 0.9); tw(o, 'up', up - 3.4, 0.8, 'in'); tw(o, 'high', 270, 0.5, 'in'); k.play(L, 'fall'); L.haste = 1; fly(k, L, x0 + 32, -30, 0.5, k.eIO); k.play(A, 'graspwrist', 0.4, 3, 4); A.haste = 0.6;
    for (n = 0; n < 9; n++) { o.rope.hum = 1 + n * 0.4; H.sfx('string', 0.6 + n * 0.13, 0.3 + n * 0.05); k.shake(1 + n * 0.3); k.lift(A, -n * 0.9, 0.05); A.airborne = false; if (n === 4) H.near(S, 1.3); k.puff(x0 + (n & 1 ? 60 : -40), 0, false); yield 0.055; }      // his rope hums, higher and higher
    H.sfx('silence', 1, 1); k.hold(0.16); yield 0.03; H.land(c, S, d); k.halt(L); L.y = -30; o.rope.cut = 1; L.stiff = true; H.sfx('string', 0.35, 1); k.spark(L.x, -112, 16, PI / 2, 2.4, 240, 23, 22); H.near(S, 1, B.X); k.play(A, 'hurl', 0.2, 1, 3); k.lift(A, 0, 0.08); k.play(L, 'launch', 0.2, 0, 2); fly(k, L, x0 + 76, -52, 0.18, k.eOut); yield 0.18;
    k.play(L, 'bl_drop', 0.6); L.next = 'bl_lie'; L.nextT = 0.6; fly(k, L, 222, 0, 0.16, k.eLin, k.eIn); yield 0.16; thud(S, 226, 1.2); H.sfx('door_burst', 0.6, 0.9); H.sfx('big_bell', 0.6, 0.5); o.tilt = -7; tw(o, 'tilt', 0, 0.5, 'out'); k.shake(7); H.stone(S, 264, -4, 14, -1); H.stone(S, 96, -4, 14, 1); k.hold(0.1); yield 0.5;      // the boards stop. He has come down with them
    k.play(A, 'stand'); B.lower(S, high, 1); yield 0.9;
  });

  // The light goes. He guards every sound: left, right, behind. When it is back, you are standing on the soles of his feet
  add('F', 'soles', 'z', function* (c, A, L, d, S, k, o) {
    var i, x; H.near(S, 1.2); k.play(L, 'guard', 0.24, 0, 2); k.play(A, 'tell_S', 0.16, 0, 3); k.go(A, L.x - 54, 0.16); yield 0.2; H.sfx('candle_out', 0.6, 1); tw(o, 'dim', 1, 0.3, 'in'); B.kick(S, 0.9 - o.bell.v); k.play(A, 'low', 0.2, 0, 1); o.yours.gone = 1; k.go(L, 216, 0.4, B.eSwing); tw(o.rope, 'x', 216, 0.4); yield 0.32; A.hidden = true;
    H.jump(S, 1.5, 204); k.play(L, 'guard', 0.3, 1, 3); yield 0.26;
    for (i = 0; i < 3; i++) { x = [172, 240, 178][i]; H.sfx(['step', 'tick', 'clank'][i], [0.7, 0.8, 1.4][i], 1); k.spark(x, [-2, -30, -4][i], 7, -PI / 2, 2, 90, 23, 22); yield 0.1; L.flip = i !== 1; k.play(L, 'tell_G', 0.14, 0, 3); H.sfx('clash_f', 1.3 + i * 0.1, 0.25); yield 0.28 - i * 0.04; }
    k.play(L, 'guard', 0.3, 2, 3); H.sfx('silence', 1, 1); yield 0.34;
    A.hidden = false; A.flip = false; put(A, L.x, L.y - 85); k.play(A, 'stand'); B.still(S, 0.01); set(o.bell, 'a', -0.42); H.jump(S, 1.15, 200); rise(S, 34, 0); tw(o, 'dim', 0, 0.1); H.sfx('eye_open', 0.6, 1); k.hold(0.1); yield 0.6;      // the picture: he hangs there guarding, and on him, upright, you
    H.sfx('string', 0.4, 0.5); k.play(L, 'bl_curl', 0.4, 0, 2); yield 0.62; H.sfx('hunt_breath', 0.8, 0.5); yield 0.2;      // he folds up, and there you are
    k.play(A, 'leap', 0.1); H.sfx('leap', 0.8, 0.8); k.lift(A, -108, 0.13, k.eOut); A.airborne = false; yield 0.15; k.cut(A, 'ride', 0.07); k.lift(A, -76, 0.07, k.eIn); A.airborne = false; yield 0.07;
    H.land(c, S, d); L.y = 0; H.sfx('string', 0.35, 1); H.sfx('yank', 0.5, 1); o.rope.cut = 1; L.stiff = true; k.spark(L.x, -94, 16, PI / 2, 5, 220, 23, 22); k.hold(0.12); k.play(L, 'slam', 0.12, 0, 1); rise(S, 0, 0.16); H.near(S, 1, B.X); B.free(S); soft(A, L.x - 2, -34, 0.12, 'in'); yield 0.12;      // the rope of one does not hold two
    thud(S, L.x, 1.4); H.sfx('stone', 0.5, 1); H.sfx('guard_break', 0.5, 0.9); k.shake(7); o.tilt = 6; tw(o, 'tilt', 0, 0.5, 'out'); H.stone(S, L.x - 20, -3, 14, -1); H.stone(S, L.x + 20, -3, 14, 1); k.play(L, 'bl_drop', 0.5, 1, 4); L.next = 'bl_lie'; L.nextT = 0.5; tw(A, 'y', -14, 0.12, 'in'); B.toll(S, 0.5); k.hold(0.06); yield 0.5;
    A.y = -14; k.play(A, 'flip', 0.36, 0, 5); k.hop(A, 126, 26, 0.42); A.land = 'crouchland'; H.sfx('leap', 1, 0.6); yield 0.8; k.play(A, 'stand'); yield 0.3;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
