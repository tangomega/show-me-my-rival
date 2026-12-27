// SHOW ME MY RIVAL 2.0 - before the fortress: what YOU land on the gatekeeper. The first blows anybody sees, so each says what its kind is.
//   S onecut, swing (h)     one big cut, and nothing held back       G answer, stuck (h)     his blade is caught and goes back
//   F halfway, toss (h)     shows one thing, stops, is elsewhere     SS joust   GG lean   FF twins     the last ones: S portrait, G portcullis, F fire
// The grille hangs lower or higher in each lesson (R.OuterKit.low): above its points there are always bars, up to 118 high.
(function (R) {
  'use strict';
  if (!R.Fort || !R.OuterKit) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, B = R.OuterKit, BONE = 23, P7 = R.Pal.R7, INK = P7.night[0], E = P7.ember, sfx = H.sfx;
  function tw(o, n, v, t, e) { R.Engine.tween(o, n, v, t, e || 'io'); }
  function later(t, f) { R.Engine.after(t, f); }

  function add(cell, id, who, flags, fn) {
    F.add('outer', cell, id, who, flags, function* (c, A, L, d, S) {
      var o = S.o, z = flags.indexOf('z') >= 0, up = o.lift;
      try { yield* fn(c, A, L, d, S, S.kit, o); if (!c.done) c.fire(); if (z) lies(S, c); }
      finally { R.Art.bareYou7 = false; if (o.lift !== up) o.lift = up; if (o.lean) tw(o, 'lean', 0, 0.3); o.inside = 0; }
    });
  }
  // after a last blow he stays where he fell: the stage is asked, once, not to walk them apart
  function lies(S, c) { var s0 = S.settle; c.quick = true; S.over = 'p'; S.go(170); S.settle = function* () { S.settle = s0; }; }

  // ---------------------------------------------------------------- small words
  function flat(a, k) { k.halt(a); a.y = 0; a.airborne = false; a.land = ''; }
  // a blade along the bars from x0 to x1 at height y, in t seconds: each bar has its note. Where no bar hangs the air stays silent
  function bars(S, x0, x1, y, t, v) {
    var k = S.kit, n = 0, i, s = x1 > x0 ? 1 : -1; if (y > B.low(S.o)) return;
    for (i = 0; i < 7; i++) (function (x) { if ((x - x0) * s < 0 || (x1 - x) * s < 0) return; var j = n++; later(t * M.abs(x - x0) / M.max(1, M.abs(x1 - x0)), function () { k.spark(x, y, 9, s > 0 ? -0.7 : PI + 0.7, 1.5, 230, 23, 22); k.line(x - 4, y - 5, x + 4, y + 5, 2, 0.1); sfx('clank', 0.8 + j * 0.13, 0.7 * (v || 1)); }); })(137 + (s > 0 ? i : 6 - i) * 15);
    if (n) rattle(S, 0.7);
  }
  function rattle(S, v, lean) { var o = S.o; o.shake = M.max(o.shake, v); tw(o, 'shake', 0, 0.55); if (lean) { tw(o, 'lean', lean, 0.06, 'out'); later(0.07, function () { tw(o, 'lean', -lean * 0.5, 0.16); }); later(0.25, function () { tw(o, 'lean', 0, 0.2); }); } }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 34 + 30 * v, 0.22, 0.32, 11, 4); k.scar(x - 14, 28, 1); k.puff(x - 12, -80, true); k.puff(x + 12, 80, true); k.shake(2 + 3 * v); k.kick(0, 4 + 4 * v); sfx('land', 0.6); k.hit.slabs(x, 1, v); }
  function* drag(S, a, to, t, low) { var k = S.kit, n = M.max(3, M.round(t / 0.05)), d = H.sgn(to - a.x), i; k.go(a, to, t, k.eOut); a.skid = t; for (i = 0; i < n; i++) { k.spark(a.x - d * 4, -1, 3, d > 0 ? PI + 0.6 : -0.6, 0.7, 190, 23, 21); if (i % 2 === 0) { k.puff(a.x, d * 40, !low); sfx('step', 0.6 + i * 0.03, 0.35); } yield t / n; } }
  // where the loser comes to rest: well away from the winner, and still beside the gate
  function dest(S, d) { return H.cl(S.mid, 172, 188) + d * 56; }
  function reach(S, A) { return A === S.P ? 28 : 38; }
  // a sword by itself: x, y its middle, a the way it points
  function sword(g, x, y, a) { var c = M.cos(a), s = M.sin(a), i, w, m; for (m = 0; m < 2; m++) for (i = -13; i <= 17; i++) { w = i < -7 ? 2 : i < -4 ? 5 : 2; if (!m) { H.rect(g, INK, x + c * i - w / 2 - 1, y + s * i - w / 2 - 1, w + 2, w + 2); } else H.rect(g, i < -7 ? P7.steel[1] : i < -4 ? P7.bone[3] : P7.bone[5], x + c * i - (i > -8 && i < -3 ? 1.5 : 1), y + s * i - (i > -8 && i < -3 ? 1.5 : 1), i > -8 && i < -3 ? 3 : 2, i > -8 && i < -3 ? 3 : 2); } }

  // ================================================================ STRIKE against his FEINT

  // He is still busy with his trick. You are not: one step, and one cut from as high as you can reach
  add('S', 'onecut', 'p', '', function* (c, A, L, d, S, k, o) {
    var to = dest(S, d), x = L.x;
    H.near(S, 1.15); k.cut(L, 'feint', 0.62); k.play(A, 'tell_S', 0.24, 0, 2); k.go(A, A.x - d * 6, 0.2, k.eOut); sfx('draw', 0.9, 0.6); yield 0.3;       // his blade goes high, and means nothing
    k.play(A, 'dash'); A.trail = 0.2; k.go(A, x - d * 54, 0.13, k.eIn); sfx('dash', 1); k.go(L, x - d * 3, 0.1); yield 0.12;
    k.pose(A, 'tell_S', 2); k.lift(A, -20, 0.12, k.eOut); k.go(A, x - d * 42, 0.12, k.eLin); yield 0.11; k.ts(0.25); yield 0.045; k.ts(1);        // the picture: the sword over your head
    k.cut(A, 'strike', 0.08); bars(S, A.x - d * 10, x + d * 10, -66, 0.08); k.go(A, x - d * 35, 0.08, k.eIn); k.lift(A, 0, 0.08, k.eIn); yield 0.08; flat(A, k);
    k.line(A.x + d * 12, -98, A.x + d * 38, -2, 8, 0.24); k.arc(A, 0, 42, 1); H.land(c, S, d); thud(S, x - d * 8, 0.7); sfx('cut_big', 0.8, 0.8); k.play(L, 'hit', 0.12, 0, 1); k.go(L, x + d * 6, 0.08); yield 0.07; k.play(L, 'launch', 0.2, 0, 2); L.trail = 0.3; H.near(S, 1.05); k.hop(L, to - d * 14, 12, 0.22); yield 0.22; flat(L, k); k.play(L, 'skid'); L.flip = d > 0; yield* drag(S, L, to, 0.2); k.play(L, 'stagger', 0.36, 1, 5); k.play(A, 'land', 0.34); yield 0.32;
  });

  // He runs his point into the place where you were. You hang on the grille over him, swing once, and come down
  add('S', 'swing', 'p', 'h', function* (c, A, L, d, S, k, o) {
    var to = dest(S, d), x0 = L.x, g = { x: 0, y: -92, r: 44, a: 0, on: false };
    H.near(S, 1); k.play(L, 'tell_F', 0.16, 0, 2); k.play(A, 'leap', 0.1); yield 0.08; g.x = H.cl(A.x + d * 24, 152, 208); A.trail = 0.4; sfx('leap', 1.1); k.go(A, g.x - d * 27, 0.17, k.eLin); k.lift(A, -57, 0.17, k.eOut); yield 0.08; k.cut(L, 'thrust', 0.1); k.go(L, x0 - d * 22, 0.12, k.eIn); yield 0.1;
    k.line(L.x - d * 20, -25, L.x - d * 74, -25, 3, 0.16); sfx('whoosh_f', 0.9); g.a = d * 0.66; g.on = true; k.play(A, 'dangle'); sfx('clang', 0.7, 0.8); rattle(S, 1, d * 0.5); k.spark(g.x, g.y, 7, PI / 2, 2, 120, 23, 22);
    S.fx.hook = function () { if (!g.on) return; A.x = A.px = g.x - M.sin(g.a) * g.r; A.y = g.y + M.cos(g.a) * g.r + 8; }; A.airborne = true; tw(g, 'a', -d * 1.25, 0.34, 'io'); k.play(L, 'guard', 0.2, 1, 0); yield 0.18; sfx('whoosh_s', 0.9); L.flip = d > 0; yield 0.15;      // round, over his mask, and he looks up
    g.on = false; rattle(S, 0.8, -d * 0.5); sfx('clank', 0.6, 0.8); k.play(A, 'flip', 0.2, 1, 4); k.lift(A, -94, 0.16, k.eOut); k.go(A, L.x - d * 20, 0.24, k.eIO); yield 0.18; k.pose(A, 'overback', 2); k.play(L, 'tell_G', 0.1, 0, 1); k.ts(0.25); yield 0.045; k.ts(1);
    k.cut(A, 'strike', 0.09); k.go(A, L.x - d * 27, 0.09, k.eIn); k.lift(A, 0, 0.09, k.eIn); A.trail = 0.3; yield 0.09; flat(A, k); k.line(A.x + d * 4, -124, A.x + d * 30, -3, 8, 0.24); k.arc(A, 0, 42, 1);
    H.land(c, S, d); thud(S, L.x, 1.1); sfx('slam', 0.7); k.play(L, 'slam', 0, 1); k.play(A, 'crouchland', 0.3, 1, 3); yield 0.09; k.play(L, 'launch', 0.2, 1, 2); k.hop(L, to - d * 12, 18, 0.26); yield 0.26; flat(L, k); k.play(L, 'tumble', 0.36, 1, 5); yield* drag(S, L, to, 0.3, true); k.play(A, 'land', 0.2); yield 0.12;
  });

  // ================================================================ GUARD against his STRIKE

  // All he has, from above. It stops on your blade; the stones under you break and you do not. Then he gets it back
  add('G', 'answer', 'p', '', function* (c, A, L, d, S, k, o) {
    var to = dest(S, d), x = A.x, j = 0.5, n;
    H.near(S, 1.1); k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'tell_S', 0.2, 0, 2); yield 0.2; k.play(L, 'leap', 0.1); L.trail = 0.3; sfx('leap', 0.7); k.go(L, x + d * 42, 0.3, k.eLin); k.lift(L, -30, 0.18, k.eOut); yield 0.18; k.cut(L, 'strike', 0.12); k.lift(L, 0, 0.12, k.eIn); yield 0.12; flat(L, k);
    k.play(A, 'deflect', 0.4, 0, 1); k.play(L, 'lock'); L.x = L.px = x + d * 42; H.clang(S, x + d * 21, -36, 1.2); k.ring(x, 0, 74, 0.22, 0.4, 23, 5); sfx('clang', 0.6); sfx('stone', 0.7, 0.8); H.stone(S, x, -2, 12, -d); k.hit.slabs(x, -d, 0.9); k.scar(x - 18, 36, 1); k.shake(5); k.kick(0, 7); rattle(S, 1); k.hold(0.1);
    H.near(S, 1.5, x + d * 20); S.fx.hook = function () { j = -j; L.x += j; }; for (n = 0; n < 4; n++) { k.spark(x + d * 21, -36, 5, -PI / 2, 2.4, 160, 23, 22); sfx('clash_s', 0.6 + n * 0.06, 0.3); yield 0.085; } S.fx.hook = null;       // held
    k.play(A, 'parry', 0.12, 1, 3); k.go(A, x + d * 7, 0.08, k.eOut); H.near(S, 1.05); H.clang(S, x + d * 22, -44, 1); H.land(c, S, d); k.arc(A, 1, 40, 1); sfx('guard_break', 1.1); k.ring(x + d * 24, -38, 40, 1, 0.24, 23, 5); k.play(L, 'swept', 0.1); L.trail = 0.3; k.hop(L, to - d * 12, 20, 0.28); yield 0.12;      // and thrown back
    bars(S, L.x - d * 6, L.x + d * 34, -72, 0.14); k.play(L, 'launch', 0.18, 0, 1); yield 0.17; flat(L, k); k.play(L, 'skid'); L.flip = d > 0; yield* drag(S, L, to, 0.24); k.play(L, 'kneel', 0.24, 0, 2); k.play(A, 'guard', 0.24, 2, 0); yield 0.3;
  });

  // You turn his cut upwards, into his own gate. The bars keep the sword; he keeps hold of it, and hangs there. And you have a shoulder
  add('G', 'stuck', 'p', 'h', function* (c, A, L, d, S, k, o) {
    var to = dest(S, d), x = A.x, hx, n;
    H.near(S, 1.05); k.play(A, 'guard', 0.16, 0, 1); k.play(L, 'leap', 0.12); L.trail = 0.4; sfx('leap', 0.6); hx = H.cl(x + d * 40, 150, 210); k.go(L, hx, 0.26, k.eLin); k.lift(L, -34, 0.2, k.eOut); yield 0.18; k.cut(L, 'strike', 0.1); yield 0.09;
    k.play(A, 'parry', 0.16, 1, 3); k.go(A, hx - d * 34, 0.1); k.arc(A, 1, 40, 1); H.clang(S, hx - d * 16, -46, 0.9, -PI / 2); sfx('parry', 0.8); yield 0.05; k.halt(L); L.y = -34; L.airborne = true; k.pose(L, 'tell_S', 1);        // up with it
    L.x = L.px = hx; k.spark(hx, -88, 18, PI / 2, 2.4, 240, 23, 22); k.ring(hx, -88, 26, 1, 0.2, 23, 4); sfx('clang', 0.45); sfx('guard_break', 0.8, 0.7); rattle(S, 1, d * 0.5); k.shake(4); k.hold(0.08); yield 0.12;
    for (n = 0; n < 2; n++) { k.lift(L, -40, 0.06); L.hurt = 0.06; L.x = hx + (n ? -3 : 3) * d; rattle(S, 1, (n ? -d : d) * 0.3); sfx('yank', 1 + n * 0.2, 0.8); H.stone(S, hx, -100, 3, d); yield 0.1; k.lift(L, -33, 0.06); yield 0.09; }      // it does not come out
    k.play(A, 'tell_G', 0.12, 0, 1); k.go(A, hx - d * 46, 0.12, k.eOut); yield 0.13; k.cut(A, 'lariat', 0.11); A.trail = 0.3; k.go(A, hx - d * 15, 0.11, k.eIn); k.lift(A, -20, 0.11, k.eOut); sfx('dash', 0.8); yield 0.11;
    H.land(c, S, d); sfx('shove', 0.7); sfx('clang', 0.8); k.ring(hx, -44, 40, 1, 0.24, 23, 5); rattle(S, 1, d * 0.7); L.x = L.px = hx; k.play(L, 'launch', 0.3, 0, 2); L.trail = 0.4; k.hop(L, to - d * 14, 8, 0.32); k.lift(A, 0, 0.16, k.eIn); k.hold(0.05); yield 0.17; flat(A, k); k.play(A, 'land', 0.3); yield 0.15;
    flat(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.9); yield 0.06; k.play(L, 'tumble', 0.28, 2, 5); yield* drag(S, L, to, 0.22, true); yield 0.08;
  });

  // ================================================================ FEINT against his GUARD

  // The cut from above, as in the book. It stops a hand over his blade, and stays there, a shape of nothing. You are at his feet
  add('F', 'halfway', 'p', '', function* (c, A, L, d, S, k, o) {
    var to = dest(S, d), x = L.x;
    H.near(S, 1.2); k.play(L, 'guard', 0.3, 0, 1); k.play(A, 'tell_S', 0.18, 0, 2); k.go(A, x - d * 52, 0.18, k.eIO); yield 0.18; k.play(A, 'leap', 0.08); sfx('leap', 1); k.go(A, x - d * 38, 0.16, k.eLin); k.lift(A, -24, 0.16, k.eOut); yield 0.09; k.pose(A, 'tell_S', 2); k.play(L, 'tell_G', 0.12, 0, 2); yield 0.08;
    k.pose(A, 'overback', 1); k.halt(A); A.y = -24; H.near(S, 1.45, x - d * 18); sfx('silence', 1, 0.5); sfx('tick', 0.8); yield 0.24;                                  // it does not fall
    k.hole(A, INK, 0.5); flat(A, k); A.x = A.px = x - d * 38; k.play(A, 'slide', 0.16, 1, 2); k.go(A, x - d * 24, 0.12, k.eOut); sfx('dash', 1.4); k.puff(A.x, -d * 60, true); yield 0.13;
    k.cut(A, 'slash2', 0.09); yield 0.09; H.near(S, 1); k.line(A.x + d * 6, 0, A.x + d * 30, -86, 8, 0.24); k.arc(A, 1, 42, 1); H.land(c, S, d); sfx('cut_big', 1.1, 0.8); k.kick(0, -7); k.lift(A, -14, 0.12); k.play(L, 'launch', 0.44, 0, 3); L.trail = 0.3; k.hop(L, to - d * 10, 46, 0.44); yield 0.14; k.lift(A, 0, 0.14, k.eIn); yield 0.14; flat(A, k); k.play(A, 'land', 0.26); k.go(A, x - d * 44, 0.26, k.eOut); A.skid = 0.2; yield 0.16;
    flat(L, k); k.play(L, 'crouchland', 0.24, 1, 2); thud(S, L.x, 0.6); yield* drag(S, L, to, 0.22); k.play(L, 'stagger', 0.3, 2, 5); yield 0.16;
  });

  // You throw your sword away, straight up. He guards against it, as anybody would. Your knee was not in the air
  add('F', 'toss', 'p', 'h', function* (c, A, L, d, S, k, o) {
    var to = dest(S, d), x = L.x, w = { on: false, x: 0, y: 0, a: 0, va: 0 }, top = -100;
    H.near(S, 1); k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'uppercut', 0.18, 0, 1); k.go(A, x - d * 50, 0.18, k.eIO); yield 0.18; k.play(A, 'uppercut', 0.12, 1, 3); yield 0.04; R.Art.bareYou7 = true; w.on = true; w.x = A.x + d * 8; w.y = -44; w.a = -PI / 2; w.va = d * 22; sfx('whoosh_f', 1.2);
    S.fx.front.push(function (g, ox, fy) { if (w.on) sword(g, w.x - ox, fy + w.y, w.a); }); S.fx.hook = function (dt) { w.a += w.va * dt; };
    tw(w, 'y', top, 0.2, 'out'); tw(w, 'x', x - d * 22, 0.2, 'lin'); yield 0.12; k.play(L, 'tell_G', 0.12, 0, 2); yield 0.08; k.spark(w.x, top, 14, PI / 2, 2.4, 200, 23, 22); sfx('clang', 1.2); rattle(S, 0.9, d * 0.3); w.va = d * 9; tw(w, 'y', top - 6, 0.2, 'out');        // it rings against the bars. His mask follows it
    k.play(L, 'overback', 0.1, 0, 1); k.play(A, 'low', 0.08, 0, 0); H.near(S, 1.15); sfx('tick', 0.8); yield 0.2; k.play(A, 'dash'); A.trail = 0.3; k.go(A, x - d * 40, 0.1, k.eIn); yield 0.08; k.cut(A, 'bigboot', 0.09); k.go(A, x - d * 31, 0.09, k.eIn); yield 0.09;
    H.land(c, S, d); k.ring(x - d * 6, -30, 40, 1, 0.24, 23, 5); sfx('shove', 0.7); sfx('door_burst', 1.4, 0.5); k.shake(4); k.play(L, 'flung', 0.3, 0, 3); L.trail = 0.4; k.hop(L, to - d * 16, 18, 0.28); H.near(S, 1.05); tw(w, 'x', A.x + d * 11, 0.4, 'lin'); tw(w, 'y', -46, 0.4, 'in'); w.va = d * 17; yield 0.28;
    flat(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.8); k.play(A, 'catch', 0.12, 0, 1); yield 0.1; w.on = false; R.Art.bareYou7 = false; S.fx.hook = null; k.play(A, 'uppercut', 0.12, 2, 3); sfx('clank', 1.5, 0.7); sfx('draw', 1.4, 0.8); k.spark(A.x + d * 10, -48, 7, -PI / 2, 3, 120, 23, 22);       // and there it is again
    k.play(L, 'tumble', 0.36, 2, 5); yield* drag(S, L, to, 0.24, true); k.play(A, 'land', 0.2); yield 0.16;
  });

  // ================================================================ the same from both. A wins, whoever that is
  function nobody(c, S) { if (!c.done) c.fire(); S.kit.apart(c, 30, 0.34); }

  // They ride at each other twice. The first time steel meets steel and the bars sing; the second time only one of them cuts
  add('SS', 'joust', 'x', '', function* (c, A, L, d, S, k, o) {
    var m = 180, r = reach(S, A), to, n;
    H.near(S, 1); k.play(A, 'tell_S', 0.16, 0, 2); k.play(L, 'tell_S', 0.16, 0, 2); k.go(A, m - d * 58, 0.16, k.eOut); k.go(L, m + d * 58, 0.16, k.eOut); yield 0.2;
    k.play(A, 'sprint'); k.play(L, 'sprint'); A.trail = L.trail = 0.2; sfx('dash', 0.9); k.go(A, m - d * 22, 0.13, k.eIn); k.go(L, m + d * 22, 0.13, k.eIn); yield 0.05; k.cut(A, 'strike', 0.08); k.cut(L, 'strike', 0.08); yield 0.08; H.clang(S, m, -38, 1.3); sfx('clash_s', 0.8); k.ring(m, -38, 60, 1, 0.24, 23, 5); rattle(S, 1); bars(S, m, m + 48, -72, 0.16); bars(S, m, m - 48, -72, 0.16); yield 0.06;
    if (!c.won) { nobody(c, S); yield 0.4; return; }
    k.play(A, 'spin', 0.2); k.play(L, 'spin', 0.2); k.go(A, m + d * 56, 0.2, k.eOut); k.go(L, m - d * 56, 0.2, k.eOut); yield 0.2;       // past each other
    A.flip = d > 0; L.flip = d < 0; k.play(A, 'land', 0.12, 0, 1); k.play(L, 'land', 0.12, 0, 1); A.skid = L.skid = 0.14; sfx('step', 0.7); yield 0.14; k.play(A, 'iaidraw', 0.16, 0, 1); k.play(L, 'tell_S', 0.16, 0, 2); sfx('silence', 1, 0.5); yield 0.2;
    k.play(L, 'dash'); A.trail = L.trail = 0.3; k.go(A, m - d * 40, 0.14, k.eIn); k.go(L, m + d * 14, 0.15, k.eIn); yield 0.05; k.cut(L, 'strike', 0.07); k.cut(A, 'slash2', 0.05); yield 0.05; k.line(m - d * 80, -14, m + d * 80, -44, 7, 0.28); sfx('screen_cut', 1); yield 0.06; A.x = A.px = m - d * 38; flat(A, k); H.land(c, S, d); k.hold(0.08); k.play(L, 'twisted', 0.24);      // through, and one of them knows it already
    to = dest(S, d); k.go(L, m + d * 26, 0.2, k.eOut); yield 0.2; k.play(A, 'land', 0.3); k.play(L, 'kneel', 0.3, 0, 2); sfx('step', 0.5); yield* drag(S, L, to, 0.3); A.flip = d < 0; yield 0.12;
  });

  // Neither will begin. So they lean on each other, blade on blade, until one of them has no more ground to stand on
  add('GG', 'lean', 'x', '', function* (c, A, L, d, S, k, o) {
    var m = (A.x + L.x) / 2, to, n, j = 0.5, e;
    H.near(S, 1.1, m); k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'guard', 0.2, 0, 1); k.go(A, m - d * 36, 0.26, k.eIO); k.go(L, m + d * 36, 0.26, k.eIO); sfx('step', 0.6); yield 0.28; k.play(A, 'lock', 0.2); k.play(L, 'lock', 0.2); k.go(A, m - d * 21, 0.09, k.eIn); k.go(L, m + d * 21, 0.09, k.eIn); yield 0.09; H.clang(S, m, -36, 0.9); sfx('clash_g', 0.7); H.near(S, 1.5, m);
    S.fx.hook = function () { j = -j; A.x += j * 0.6; L.x += j; }; e = m; A.skid = L.skid = 0.7;
    for (n = 0; n < 7; n++) { e += d * (c.won ? [-4, -3, 0, 2, 5, 7, 9][n] : 0); k.go(A, e - d * 21, 0.09, k.eLin); k.go(L, e + d * 21, 0.09, k.eLin); S.kit.cam.hold = e; k.spark(e, -36, 5, -PI / 2, 2.6, 170, 23, 22); k.spark(L.x + d * 6, -1, 3, H.rad(d, 0.4), 0.6, 120, 23, 21); sfx('clash_s', 0.5 + n * 0.05, 0.35); if (n === 4 && c.won) k.play(L, 'sinking', 0.26); k.shake(0.8 + n * 0.2); yield 0.09; }       // first the one, then the other
    S.fx.hook = null; if (!c.won) { H.loose(S); H.clang(S, m, -36, 1); nobody(c, S); yield 0.4; return; }
    k.cut(A, 'pommel', 0.08); k.go(A, L.x - d * (reach(S, A) - 8), 0.08, k.eIn); yield 0.08; H.loose(S, 1); H.land(c, S, d); sfx('shove', 0.7); sfx('guard_break', 0.9); k.ring(L.x - d * 8, -30, 34, 1, 0.2, 23, 5); rattle(S, 0.8); to = dest(S, d);
    k.play(L, 'launch', 0.22, 0, 1); k.hop(L, L.x + d * 24, 9, 0.2); yield 0.2; flat(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.6); k.play(A, 'land', 0.3); yield* drag(S, L, d * (to - L.x) > 6 ? to : L.x + d * 8, 0.24, true); k.play(L, 'getup7', 0.4, 0, 3); yield 0.2;
  });

  // The same lie from both, in step: high, and stop. Low, and stop. They look at each other. Then one of them means it
  add('FF', 'twins', 'x', '', function* (c, A, L, d, S, k, o) {
    var m = (A.x + L.x) / 2, r = reach(S, A), to, both = [A, L];
    function two(n, t, a, b) { both.forEach(function (q) { k.play(q, n, t, a, b); }); }
    H.near(S, 1.2, m); two('tell_S', 0.14, 0, 2); k.go(A, m - d * 34, 0.16, k.eIO); k.go(L, m + d * 34, 0.16, k.eIO); yield 0.16; two('overback', 0.06, 1, 1); sfx('swing', 1.2); k.shake(1); sfx('tick', 0.9); yield 0.22;
    two('low', 0.08, 0, 0); sfx('swing', 0.9); k.go(A, m - d * 30, 0.08); k.go(L, m + d * 30, 0.08); yield 0.09; two('tell_F', 0.06, 2, 2); sfx('tick', 0.7); yield 0.22;
    two('stand', 0.3); k.go(A, m - d * 36, 0.14); k.go(L, m + d * 36, 0.14); H.near(S, 1.4, m); sfx('silence', 1, 0.4); yield 0.24;        // well?
    if (!c.won) { k.cut(A, 'thrust', 0.09); k.cut(L, 'thrust', 0.09); k.go(A, m - d * 24, 0.09, k.eIn); k.go(L, m + d * 24, 0.09, k.eIn); yield 0.09; H.clang(S, m, -26, 1); H.loose(S); nobody(c, S); yield 0.4; return; }
    k.play(L, 'tell_S', 0.16, 0, 2); k.play(A, 'slide', 0.16, 1, 2); A.trail = 0.2; k.go(A, L.x - d * (r + 6), 0.11, k.eOut); sfx('dash', 1.3); k.puff(A.x, -d * 60, true); yield 0.11; k.play(L, 'swept', 0.05); k.lift(L, -10, 0.06); sfx('hit', 1.3, 0.6); yield 0.06;       // his feet, while his sword is still going up
    k.play(L, 'undone', 0.2, 0, 1); k.lift(L, -26, 0.1, k.eOut); H.loose(S, 1.05); k.cut(A, 'slash2', 0.12); yield 0.12; H.land(c, S, d); k.arc(A, 1, 40, 1); sfx('cut_big', 1.1, 0.8); to = dest(S, d); k.play(L, 'flung', 0.3); L.trail = 0.3; k.hop(L, d * (to - L.x) > 24 ? to - d * 8 : L.x + d * 18, 18, 0.28); yield 0.28;
    flat(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.7); k.play(A, 'land', 0.3); yield 0.08; k.play(L, 'tumble', 0.36, 2, 5); yield* drag(S, L, d * (to - L.x) > 2 ? to : L.x + d * 6, 0.26, true); yield 0.12;
  });

  // ================================================================ THE LAST BLOW: against his own gate. It ends with him at the threshold, x 190, and you at 150

  // One cut, from the road into the light. He goes up into the grille, back first, and hangs there like his own portrait. Then the gate lets go of him
  add('S', 'portrait', 'p', 'hz', function* (c, A, L, d, S, k, o) {
    var n, hy = -46; d = 1;
    H.near(S, 1.15); k.cut(L, 'feint', 0.3); k.go(L, A.x + 44, 0.24, k.eIn); yield 0.2; k.play(A, 'sway', 0.14, 0, 1); k.go(A, A.x - 12, 0.12, k.eOut); yield 0.14; k.cut(A, 'slash2', 0.09); k.go(A, L.x - 30, 0.09, k.eIn); yield 0.09; H.clang(S, L.x - 10, -34, 0.8); k.arc(A, 1, 36, 1); L.white = 20; k.play(L, 'stagger', 0.3, 0, 1); k.go(L, 206, 0.24, k.eOut); L.skid = 0.24; yield 0.16;
    k.play(A, 'flip', 0.32, 1, 5); k.hop(A, 116, 18, 0.32); sfx('leap', 1); H.near(S, 1); yield 0.32; flat(A, k); k.play(A, 'iaidraw', 0.3, 0, 1); k.play(L, 'getup7', 0.4, 3, 5); L.flip = true; k.hit.hush(0.4, 0.4); sfx('silence', 1, 0.6); yield 0.36;       // room for one more
    k.play(A, 'sprint'); A.trail = 0.6; sfx('dash', 0.8); k.go(A, 172, 0.17, k.eIn); k.play(L, 'tell_G', 0.16, 0, 1); yield 0.17; k.pose(A, 'overback', 1); k.lift(A, -18, 0.05); yield 0.05; k.halt(A); k.silhouette(18); k.hold(0.24); yield 0.03;                    // the picture
    k.cut(A, 'strike', 0.07); k.go(A, 178, 0.07); k.lift(A, 0, 0.07, k.eIn); yield 0.07; flat(A, k); k.line(150, -128, 212, -2, 10, 0.3); k.arc(A, 0, 46, 1); c.pow = 1.18; H.land(c, S, 1); sfx('final_blow'); k.hold(0.14); L.trail = 0.6; H.near(S, 1, 180);
    k.play(L, 'flung'); k.go(L, 190, 0.16, k.eLin); k.lift(L, hy, 0.16, k.eOut); yield 0.16; k.halt(L); L.y = hy; L.airborne = true; L.flip = true; k.pose(L, 'slamwall', 1); later(0.3, function () { if (L.y < -20 && L.clip === 'slamwall') k.play(L, 'star'); }); L.white = 25; sfx('door_burst', 0.6); sfx('big_bell', 0.6, 0.9); sfx('clang', 0.4); k.shake(8); k.kick(0, -9); k.ring(190, hy - 26, 90, 1, 0.4, 23, 6); rattle(S, 1, 0.8);
    for (n = 0; n < 7; n++) k.spark(137 + n * 15, B.low(o) - 6, 8, PI / 2, 2, 210, 23, 22); H.stone(S, 170, -118, 14, 1); H.stone(S, 200, -118, 14, -1); k.hold(0.12); yield 0.14; k.play(A, 'land', 0.3, 1, 3); k.go(A, 148, 0.34, k.eIO); yield 0.28; rattle(S, 0.6, -0.3); sfx('clank', 0.6); yield 0.2;       // he hangs in his gate
    k.play(L, 'dangle', 0.2); yield 0.14; k.play(L, 'sinking', 0.2); k.lift(L, 0, 0.2, k.eIn); yield 0.2; flat(L, k); thud(S, 190, 0.8); k.play(L, 'crouchland', 0.3, 1, 2); H.near(S, 1.15, 172); A.flip = false; yield 0.3; k.play(L, 'getup7', 0.7, 0, 3); k.play(A, 'stand'); yield 0.4;
  });

  // His last cut goes past your blade and through his own chain. The gate comes down on the gatekeeper. You hold it up
  add('G', 'portcullis', 'p', 'hz', function* (c, A, L, d, S, k, o) {
    var up = o.lift, n, w = { on: false, y: 0, x: 238 }; d = 1;
    H.near(S, 1); k.play(A, 'tell_G', 0.2, 0, 1); k.go(A, 158, 0.24, k.eIO); k.play(L, 'tell_S', 0.24, 0, 2); k.go(L, 216, 0.24, k.eIO); yield 0.26; k.play(L, 'leap', 0.1); L.trail = 0.6; sfx('leap', 0.5); k.go(L, 196, 0.3, k.eLin); k.lift(L, -52, 0.22, k.eOut); yield 0.2; k.cut(L, 'strike', 0.14); k.lift(L, 0, 0.12, k.eIn); yield 0.12; flat(L, k); L.x = L.px = 198;
    k.play(A, 'deflect', 0.3, 0, 1); H.clang(S, 178, -36, 1.3); sfx('clang', 0.5); k.ring(158, 0, 90, 0.22, 0.4, 23, 6); k.hit.slabs(158, -1, 1.1); k.scar(136, 46, 1); k.shake(6); k.kick(0, 8); rattle(S, 1); k.hold(0.12); yield 0.16;
    k.play(A, 'parry', 0.16, 1, 3); k.arc(A, 1, 42, 1); H.clang(S, 182, -46, 0.8); L.flip = false; k.cut(L, 'slash2', 0.1); k.go(L, 204, 0.1); yield 0.1; k.slash(214, -52, 34, -0.6, 1, 9, 1, 1); k.spark(238, -70, 20, -PI / 2, 5, 260, 23, 22); sfx('clank', 1.4); sfx('string', 0.5); k.hold(0.08); o.chain = 0; w.on = true;        // you turn it aside. It has to go somewhere
    S.fx.back.push(function (g, ox, fy) { if (!w.on) return; for (var i = 0; i < 11; i++) { H.rect(g, INK, w.x - ox - 1 + M.sin(i * 1.3 + w.y * 0.1) * w.y * 0.05, fy - 70 + i * 6 + w.y, 4, 5); H.rect(g, P7.bone[i & 1 ? 3 : 4], w.x - ox + M.sin(i * 1.3 + w.y * 0.1) * w.y * 0.05, fy - 69 + i * 6 + w.y, 2, 3); } }); tw(w, 'y', 66, 0.3, 'in');
    S.fx.hook = function () { if (o.inside) k.cam.punch = 0; };      // the bars before him lie on the wall behind only while the camera is at 1
    o.shake = 1; tw(o, 'lean', 0.6, 0.3); k.play(A, 'land', 0.2, 0, 1); k.go(A, 146, 0.2); k.play(L, 'stand'); k.go(L, 197, 0.2); sfx('stone', 0.5); yield 0.3; L.flip = true; k.pose(L, 'overback', 1); sfx('silence', 1, 0.8); H.near(S, 1, 180); k.hit.hush(0.4, 0.4); yield 0.3; w.on = false;     // he looks up
    o.inside = 1; tw(o, 'lift', 0.26, 0.12, 'in'); tw(o, 'lean', 0, 0.12); sfx('whoosh_s', 0.5); yield 0.12; c.pow = 1.18; H.land(c, S, 1); sfx('final_blow'); sfx('door_burst', 0.5); sfx('big_bell', 0.5, 0.9); o.shake = 1; tw(o, 'shake', 0, 0.6); k.play(L, 'sinking', 0.14); L.flip = true; k.shake(9); k.kick(0, 12); k.ring(190, -30, 110, 1, 0.4, 23, 7); for (n = 0; n < 7; n++) k.spark(137 + n * 15, -32, 7, -PI / 2, 2.4, 220, 23, 22); k.hold(0.16); yield 0.1;
    k.play(L, 'kneel', 0.2, 1, 3); tw(o, 'lift', 0.2, 0.5); for (n = 0; n < 4; n++) { rattle(S, 0.8); sfx('stone', 0.6 + n * 0.05, 0.5); H.stone(S, 150 + n * 20, -112, 4, 1); k.shake(2); yield 0.13; }                 // it is still coming
    k.play(A, 'dash'); A.trail = 0.2; k.go(A, 148, 0.1, k.eIn); yield 0.1; k.play(A, 'guard', 0.1, 0, 1); H.clang(S, 162, -30, 1); sfx('clash_g', 0.6); k.hold(0.08); yield 0.2; k.play(A, 'overback', 0.3, 0, 1); tw(o, 'lift', up, 0.55, 'io'); o.shake = 0.8; for (n = 0; n < 5; n++) { sfx('clank', 0.6 + n * 0.08, 0.6); k.spark(158, B.low(o) - 2, 4, PI / 2, 2, 130, 23, 22); yield 0.11; }      // your guard, under his gate
    tw(o, 'shake', 0, 0.2); o.inside = 0; sfx('clang', 0.7); k.play(L, 'getup7', 0.8, 0, 3); k.go(L, 196, 0.5, k.eIO); k.play(A, 'land', 0.4); k.go(A, 144, 0.4, k.eIO); yield 0.4; k.play(A, 'stand'); yield 0.2;
  });

  // Your sword in the fire bowl, and all the fire at him. He guards. The fire parts on his blade; and there you are, where it did not burn
  add('F', 'fire', 'p', 'hz', function* (c, A, L, d, S, k, o) {
    var f = { on: false, x: 0, w: 0, part: 0, k: 1 }, n; d = 1;
    H.near(S, 1); k.play(L, 'guard', 0.3, 0, 1); k.go(L, 208, 0.3, k.eIO); k.play(A, 'flip', 0.3, 1, 5); k.hop(A, 116, 20, 0.3); sfx('leap', 1.1); yield 0.3; flat(A, k); A.flip = true; k.cut(A, 'slash2', 0.12); yield 0.12; k.burst('ember', 98, -62, 26, -0.4, 1.8, 2.4); sfx('ember', 0.7); sfx('gust', 1.2, 0.8); k.arc(A, 1, 36, 1); k.hold(0.04);
    // one tongue: w wide at its foot, h high, the tip torn and left behind
    function tongue(g, x, y, w, h, n, t, col, lean) { var q, u, v, b = M.floor(t * 15); for (q = 0; q < h; q += 2) { u = q / h; v = w * M.pow(1 - u, 0.75) * (0.55 + 0.75 * R.Grit.h(q >> 2, b + n, 7)); if (v < 0.8 || u > 0.55 && R.Grit.h(q, b, n) > 0.8) continue; H.rect(g, col, x + M.sin(q * 0.15 - t * 15 + n * 1.9) * (1 + u * 5) - lean * u * u - v / 2, y - q - 2, v, 2); } }
    S.fx.front.push(function (g, ox, fy, t) {                                    // high at the head and low behind; on his blade it breaks, goes up and over him
      if (!f.on || f.k < 0.03) return; var i, j, x, v, h, hx = L.x - 15, u, b = M.floor(t * 15); if (f.part && f.k > 0.5) for (i = 0; i < 9; i++) { u = i / 9; h = R.Grit.h(i, b, 3); tongue(g, hx + 2 + u * 58 - ox, fy - 52 - M.sin(u * 2.6) * 24 + h * 5, 9 * (1 - u) + 3, (15 - u * 8) * f.k, i + 40, t, E[u < 0.3 ? 4 : u < 0.65 ? 3 : 2], 10); }
      for (j = 0; j < 3; j++) for (i = 0; i < 17; i++) { x = f.x - i * 6.5 - (i % 3) * 2; if (x < 94) break; v = i < 2 ? 0.75 + i * 0.2 : 1 - (i - 2) / 19; h = (44 + 34 * R.Grit.h(i, M.floor(t * 9), 5)) * v * f.k; if (f.part && x > hx) h *= 0.2; tongue(g, x - ox, fy + 1 + (i % 2) * 2, 15 - j * 4, h * (1 - j * 0.3), i, t, E[2 + j], 9); }
    });
    A.flip = false; k.cut(A, 'spin', 0.12); yield 0.1; f.on = true; f.x = 128; tw(f, 'x', 198, 0.2, 'in'); sfx('door_burst', 1.2, 0.6); sfx('gust', 0.6); k.slash(A.x + 12, -26, 40, 0, 1, 10, 0.6, 1); k.play(L, 'tell_G', 0.18, 0, 2); yield 0.2; f.part = 1; k.play(L, 'deflect', 0.2, 0, 0); k.go(L, 214, 0.4, k.eOut); L.skid = 0.4; H.near(S, 1.2, 186); k.shake(3); k.burst('ember', 200, -40, 24, 0.2, 2.6, 2.4); k.hit.lamp(200, -30, 1); sfx('ember', 0.5);
    A.hidden = true; yield 0.42; sfx('silence', 1, 0.6); sfx('tick', 0.7); k.play(L, 'guard', 0.2, 1, 0); tw(f, 'k', 0.35, 0.3); yield 0.26;                                   // he has stopped it. All of it
    A.hidden = false; A.x = A.px = 178; A.y = 0; k.pose(A, 'slide', 1); k.go(A, 188, 0.1, k.eOut); A.trail = 0.3; sfx('dash', 1.4); k.burst('ember', 176, -8, 16, 0, 2, 2); yield 0.09; k.ts(0.25); yield 0.04; k.ts(1);
    k.cut(A, 'slash2', 0.08); yield 0.08; tw(f, 'k', 0, 0.2); k.line(190, 0, 222, -118, 9, 0.3); k.arc(A, 1, 46, 1); c.pow = 1.18; H.land(c, S, 1); sfx('final_blow', 1.1); k.hold(0.16); k.kick(0, -9); H.near(S, 1, 180); L.trail = 0.6; k.play(L, 'launch', 0.4, 0, 3); k.go(L, 200, 0.24, k.eLin); k.lift(L, -58, 0.24, k.eOut); k.lift(A, -20, 0.14); yield 0.16; k.lift(A, 0, 0.16, k.eIn); yield 0.08;
    f.on = false; sfx('clang', 0.45); sfx('big_bell', 0.7, 0.8); rattle(S, 1, 0.7); k.shake(6); k.ring(200, -84, 60, 1, 0.3, 23, 5); H.stone(S, 200, -116, 14, 1); k.play(L, 'flung', 0.3, 2, 5); k.hold(0.08); yield 0.08; flat(A, k); k.play(A, 'flip', 0.36, 1, 5); k.hop(A, 150, 18, 0.36); k.go(L, 192, 0.24, k.eLin); k.lift(L, 0, 0.24, k.eIn); yield 0.24;       // the bars throw him down again
    flat(L, k); k.play(L, 'slam', 0, 1); thud(S, 192, 1); sfx('slam', 0.6); yield 0.14; flat(A, k); k.play(A, 'land', 0.3); A.flip = false; H.near(S, 1.15, 172); yield 0.3; L.flip = true; k.play(L, 'tumble', 0.5, 2, 5); k.go(L, 190, 0.3); yield 0.36; k.play(A, 'stand'); yield 0.1;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
