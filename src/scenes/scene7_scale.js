// SHOW ME MY RIVAL - what happens on the Scale (place 11, src/art/place7_11.js): the exchanges that only a beam on a needle can have, the way
// there and away from it, the fall of the one who weighs too much, and the killing blow, which is one step back.
//   st.opts.tipx = n   the scene holds the beam: its right end hangs n units low (up to 34). null: it hangs as the rule says (st.opts.tilt).
//   A scene looks the same whoever wins it, up to its last second. Nothing here lasts two seconds without something that moves. A tap ends it.
(function (R) {
  'use strict';
  var add = R.Scenes7.add, PI = Math.PI, st = null, L0 = -10, R0 = 190;
  function on() { st = R.Scale7; return st.kit; }
  function sgn(v) { return v < 0 ? -1 : 1; }
  function tip(v) { st.opts.tipx = v; }

  // ---------------------------------------------------------------- Strike over Feint: both leap for an end of it. The one who comes down second is thrown by the one who came down first
  add({ id: 'scale_drop', cell: 'S', acts: 'b', who: 'x', len: 3.9, tags: ['blow:S'], end: false, fn: function* (c, A, L, d) {
    var k = on(), cam = k.cam, i, a = 90 - d * 62, l = 90 + d * 62; cam.zf = 1; cam.hold = 90; cam.fast = 5;
    if (!c.brief) {
      k.play(A, 'leap', 0.1); k.play(L, 'leap', 0.1); A.trail = L.trail = 0.3; k.hop(A, a, 44, 0.42); k.hop(L, l, 44, 0.42); tip(0); k.sfx('whoosh_f', 0.8); yield 0.42;
      for (i = 0; i < 2; i++) {                // one end, the other end: each lands as the other one rises
        k.play(i ? L : A, 'land', 0.12); k.puff(i ? l : a, 0, true); k.sfx('step', 0.6); tip((i ? d : -d) * 16); st.tipBy((i ? d : -d) * 60); k.shake(2); k.play(i ? A : L, 'leap', 0.1); k.hop(i ? A : L, i ? a : l, 50, 0.44); yield 0.44;
      }
    } else { k.dashTo(A, a, 0.16); k.dashTo(L, l, 0.16); yield 0.2; }
    k.play(A, 'leap', 0.1); k.play(L, 'leap', 0.1); k.lift(A, -86, 0.3); k.lift(L, -86, 0.3); tip(0); k.sfx('whoosh_f', 0.5); yield 0.34; k.pose(A, 'tell_S', 3); k.play(L, 'air'); yield 0.16;      // both hang in the air over an empty beam
    k.cut(A, 'strike', 0.12); k.lift(A, 0, 0.12, k.eIn); k.lift(L, 0, 0.16, k.eIn); yield 0.12; k.play(A, 'land', 0.24); k.shake(6); k.kick(0, 9, 0); k.sfx('clank', 0.4); k.scar(a - 14, 28, d); tip(-d * 30); st.tipBy(-d * 240); yield 0.05;
    L.y = Math.min(L.y, -4); k.play(L, 'launch', 0.4); L.trail = 0.6; k.hop(L, a + d * 34, 78, 0.42); k.sfx('whoosh_f', 0.7); yield 0.34; k.cut(A, 'slash2', 0.07); yield 0.07; k.arc(A, 1, 36, 1); L.y = Math.min(-8, L.y); c.pow = Math.max(c.pow, 1.1); k.blow(c, 'launch', 58, 26, d); tip(null); yield* k.settle(c, 0.55);
  } });

  // ---------------------------------------------------------------- Strike over Feint, the short one: he runs uphill at you, and you let the hill go
  add({ id: 'scale_uphill', cell: 'S', acts: 'b', who: 'x', len: 2.4, tags: [], fn: function* (c, A, L, d) {
    var k = on(), cam = k.cam; cam.zf = 1; cam.hold = 90; k.play(A, 'tell_S', 0.18, 0, 3); k.play(L, 'tell_F', 0.18, 0, 3); k.go(A, 90 - d * 50, 0.24, k.eIO); k.go(L, 90 + d * 56, 0.24, k.eIO); tip(-d * 22); yield 0.34;
    k.cut(L, 'dash', 0.3); L.trail = 0.4; k.go(L, 90 - d * 6, 0.34, k.eIn); tip(d * 20); k.sfx('step', 0.7); yield 0.18; k.play(L, 'skid'); k.puff(L.x, 0, true); yield 0.16;
    k.cut(A, 'strike', 0.12); A.trail = 0.3; k.hop(A, L.x - d * 24, 24, 0.16); yield 0.14; k.lune(A, 0, 36, 1); k.blow(c, 'skid', 64, 0, d); tip(null); yield* k.settle(c, 0.4);      // and downhill he goes, the way he came
  } });

  // ---------------------------------------------------------------- Guard over Strike: every blow you take drives your end lower. Then you take one step to the side, and it comes up
  add({ id: 'scale_counterweight', cell: 'G', acts: 'b', who: 'x', len: 3.7, tags: ['blow:G'], end: false, fn: function* (c, A, L, d) {
    var k = on(), cam = k.cam, i, n = c.brief ? 1 : 3, C = ['strike', 'slash2', 'strike']; cam.zf = 1; cam.hold = 90; k.go(A, 90 - d * 44, 0.24, k.eIO); k.go(L, 90 - d * 2, 0.24, k.eIO); k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'tell_S', 0.2, 0, 3); yield 0.3;
    for (i = 0; i < n; i++) {
      k.cut(L, C[i], 0.13); L.trail = 0.16; k.go(L, A.x + d * 27, 0.13, k.eIn); yield 0.13; k.play(A, i & 1 ? 'parry' : 'guard', 0.1, 0, 1); k.tink(c, 10 + i * 4, 0.7 + i * 0.3, -34 + i * 5); k.play(A, 'land', 0.2); tip(-d * (10 + (3 - n + i) * 10)); st.tipBy(-d * 50); k.puff(A.x, 0, true);
      yield 0.14; if (i < n - 1) { k.go(L, L.x + d * 16, 0.14); k.play(L, 'tell_S', 0.16, 1, 3); yield 0.22; }
    }
    k.go(L, L.x + d * 12, 0.2); k.play(L, 'tell_S', 0.3, 0, 3); k.play(A, 'kneel', 0.2); cam.zf = 1.3; k.sfx('tick', 0.6); yield 0.42;      // the last one is to go through the wood
    k.cut(L, 'slam', 0.12); k.hop(L, A.x + d * 10, 26, 0.16); yield 0.1; k.play(A, 'dash', 0.06); k.go(A, A.x - d * 26, 0.08); yield 0.07; k.shake(5); k.sfx('clank', 0.5); k.scar(L.x - 14, 28, d); cam.zf = 1; yield 0.06;
    tip(d * 30); st.tipBy(d * 260); L.y = -4; k.play(L, 'launch', 0.3); k.lift(L, -40, 0.16); k.cut(A, 'thrust', 0.08); k.go(A, L.x - d * 25, 0.1, k.eIn); yield 0.12; c.pow = Math.max(c.pow, 1); k.blow(c, 'launch', 70, 30, d); tip(null); yield* k.settle(c, 0.55);
  } });
  add({ id: 'scale_stand', cell: 'G', acts: 'b', who: 'x', len: 2.2, tags: [], fn: function* (c, A, L, d) {      // you put your foot down where the needle is, and there it does not tip
    var k = on(), cam = k.cam; cam.zf = 1; cam.hold = 90; k.dashTo(A, 90, 0.16, k.eIO); k.go(L, 90 + d * 66, 0.2, k.eIO); tip(d * 14); yield 0.2; k.play(A, 'guard', 0.12, 0, 1); k.play(L, 'tell_S', 0.16, 0, 3); k.puff(90, 0, true); yield 0.22;
    k.cut(L, 'strike', 0.14); L.trail = 0.3; k.go(L, 90 + d * 27, 0.14, k.eIn); yield 0.14; k.play(A, 'parry', 0.12); k.tink(c, 18, 1.4); tip(-d * 4); k.play(L, 'stagger', 0.3, 0, 2); yield 0.2; tip(d * 24); st.tipBy(d * 80);
    k.cut(A, 'pommel', 0.08); yield 0.08; k.blow(c, 'skid', 76, 0, d); tip(null); yield* k.settle(c, 0.4);
  } });

  // ---------------------------------------------------------------- Feint over Guard: over the edge, along underneath, and up again behind him
  add({ id: 'scale_under', cell: 'F', acts: 'b', who: 'x', len: 3.6, tags: ['blow:F'], end: false, fn: function* (c, A, L, d) {
    var k = on(), cam = k.cam, i, x; cam.zf = 1; cam.hold = 90; k.go(L, 90 + d * 20, 0.24, k.eIO); k.play(L, 'guard', 0.2, 0, 1); k.go(A, 90 - d * 34, 0.24, k.eIO); k.play(A, 'tell_F', 0.2, 0, 3); yield 0.3;
    k.play(A, 'leap', 0.1); A.trail = 0.4; k.hop(A, 90 - d * 74, 30, 0.24); yield 0.24; k.play(A, 'fall'); A.sink = true; k.lift(A, 46, 0.18, k.eIn); k.sfx('whoosh_f', 0.6); yield 0.14; tip(d * 12); st.tipBy(d * 70); yield 0.08; A.hidden = true;
    for (i = c.brief ? 2 : 0; i < 4; i++) { x = 90 - d * (60 - i * 38); k.puff(x, 0, true); k.spark(x, 8, 4, PI / 2, 2, 120); k.sfx('step', 1.2 - i * 0.1, 0.6); st.tipBy((x < 90 ? -1 : 1) * 40); if (i === 2) L.flip = !L.flip; k.go(L, L.x + (i & 1 ? 2 : -2), 0.1); yield 0.24; }      // knocks from below. He turns after them
    L.flip = d < 0; tip(d * 26); yield 0.12; A.hidden = false; A.sink = true; A.x = A.px = Math.max(14, Math.min(166, L.x + d * 27)); A.y = 40; k.play(A, 'air'); A.flip = d > 0; A.trail = 0.3; k.lift(A, -26, 0.14); yield 0.14; A.sink = false; k.cut(A, 'aerial', 0.1); k.lift(A, 0, 0.1, k.eIn); yield 0.08;
    k.lune(A, 0, 36, 1); c.pow = Math.max(c.pow, 1); k.blow(c, 'launch', 60, 22, -d); tip(null); yield* k.settle(c, 0.55);
  } });
  add({ id: 'scale_letgo', cell: 'F', acts: 'b', who: 'x', len: 2.3, tags: [], fn: function* (c, A, L, d) {      // he leans against you, and against you he holds the balance. You are not there
    var k = on(), cam = k.cam; cam.zf = 1.2; cam.hold = 90; k.go(A, 90 - d * 14, 0.2, k.eIO); k.go(L, 90 + d * 14, 0.2, k.eIO); k.play(A, 'lock', 0.14); k.play(L, 'guard', 0.14, 0, 1); yield 0.2; k.tink(c, 8, 0.6); tip(-d * 5); yield 0.2; tip(d * 6); yield 0.2;
    k.vanish(A); k.sfx('whoosh_f', 1); tip(d * 28); st.tipBy(d * 120); k.play(L, 'stagger', 0.3); k.go(L, 90 + d * 34, 0.3, k.eIn); cam.zf = 1; yield 0.3; k.blink(A, L.x - d * 27); k.face(A); k.cut(A, 'thrust', 0.07); yield 0.07; k.line(A.x, -26, L.x + d * 60, -26, 3, 0.2); k.blow(c, 'skid', 40, 0, d); tip(null); yield* k.settle(c, 0.4);
  } });

  // ---------------------------------------------------------------- nobody wins
  add({ id: 'scale_seesaw', cell: 'SS', acts: 'b', who: 'x', len: 3.6, tags: [], fn: function* (c) {      // blade in blade over the needle, and the whole world goes up and down with them
    var k = on(), cam = k.cam, P = st.p, V = st.r, d = sgn(V.x - P.x), i, s, n = c.brief ? 1 : 3, m = 90; cam.zf = 1; cam.hold = 90; k.dashTo(P, 90 - d * 70, 0.16); k.dashTo(V, 90 + d * 70, 0.16); k.play(P, 'tell_S', 0.1, 0, 3); k.play(V, 'tell_S', 0.1, 0, 3); tip(0); yield 0.3;
    c.d = d; k.cut(P, 'dash', 0.2); k.cut(V, 'dash', 0.2); P.trail = V.trail = 0.3; k.go(P, 90 - d * 40, 0.18, k.eIn); k.go(V, 90 + d * 40, 0.18, k.eIn); yield 0.18; yield* k.meet(c, 0.12); k.tink(c, 20, 1.6); k.play(P, 'lock'); k.play(V, 'lock');
    for (i = 0; i < n; i++) { s = i & 1 ? -1 : 1; tip(s * (12 + i * 7)); st.tipBy(s * 70); m = 90 + s * (14 + i * 9); k.go(P, m - d * k.CLD / 2, 0.4, k.eIO); k.go(V, m + d * k.CLD / 2, 0.4, k.eIO); P.skid = V.skid = 0.4; k.sfx('clash_s', 0.7 + i * 0.15, 0.5); yield 0.22; k.tink(c, 6 + i * 3, 0.5); yield 0.22; }      // they slide to one end, to the other
    k.go(P, 90 - d * k.CLD / 2, 0.16, k.eIO); k.go(V, 90 + d * k.CLD / 2, 0.16, k.eIO); tip(0); yield 0.18; k.tink(c, 22, 1.8); k.shake(4); k.fire(c); k.play(P, 'launch', 0.3); k.play(V, 'launch', 0.3); k.hop(P, 90 - d * 60, 30, 0.34); k.hop(V, 90 + d * 60, 30, 0.34); P.land = V.land = 'land'; yield 0.36; st.tipBy(60); k.shake(2); tip(null); yield 0.3;
  } });
  add({ id: 'scale_still', cell: 'GG', acts: 'b', who: 'x', len: 3, tags: [], fn: function* (c) {      // two who wait. The only thing that moves is the stone, and it goes from one to the other and back
    var k = on(), cam = k.cam, P = st.p, V = st.r, d = sgn(V.x - P.x), n = c.brief ? 1 : 2, i; cam.zf = 1; cam.hold = 90; k.play(P, 'guard', 0.2, 0, 1); k.play(V, 'guard', 0.2, 0, 1); k.go(P, 90 - d * 56, 0.26, k.eIO); k.go(V, 90 + d * 56, 0.26, k.eIO); yield 0.3;
    for (i = 0; i < n; i++) { tip((i & 1 ? -1 : 1) * 26); k.go(P, P.x + d * 8, 0.2); k.go(V, V.x - d * 8, 0.2); k.sfx('step', 0.7, 0.6); yield 0.55; }
    tip(0); k.play(P, 'thrust', 0.1); k.play(V, 'thrust', 0.1); k.go(P, 90 - d * 22, 0.12, k.eIn); k.go(V, 90 + d * 22, 0.12, k.eIn); yield 0.12; k.tink(c, 16, 1.2); k.fire(c); k.play(P, 'guard', 0.1, 0, 1); k.play(V, 'guard', 0.1, 0, 1); k.skidBack(P, -d, 30, 0.34); k.skidBack(V, d, 30, 0.34); yield 0.36; tip(null); yield 0.3;
  } });
  add({ id: 'scale_nobody', cell: 'FF', acts: 'b', who: 'x', len: 3, tags: [], fn: function* (c) {      // nobody is on it, and still it tips, and tips back, as if somebody ran
    var k = on(), cam = k.cam, P = st.p, V = st.r, d = sgn(V.x - P.x), i, x, n = c.brief ? 1 : 2; cam.zf = 1; cam.hold = 90; k.play(P, 'tell_F', 0.14, 0, 3); k.play(V, 'tell_F', 0.14, 0, 3); yield 0.2; k.vanish(P); k.vanish(V); k.sfx('whoosh_f', 0.9); yield 0.1; st.empty = true;
    for (i = 0; i < n; i++) { x = 90 + (i & 1 ? 1 : -1) * (34 + i * 16); tip((i & 1 ? 1 : -1) * (14 + i * 9)); k.puff(x, 0, true); k.puff(180 - x, 0); k.spark(x, -30, 8, -PI / 2, 5, 200); k.sfx('clash_f', 1 + i * 0.1, 0.6); k.shake(1 + i); yield 0.3; }
    st.empty = false; tip(0); k.blink(P, 90 + d * 13); k.blink(V, 90 - d * 13); P.flip = d < 0; V.flip = d > 0; k.play(P, 'land', 0.2); k.play(V, 'land', 0.2); k.fire(c); k.sfx('clank', 0.8); yield 0.4;      // back to back, over the needle
    k.play(P, 'leap', 0.08); k.play(V, 'leap', 0.08); k.hop(P, 90 + d * 52, 22, 0.28); k.hop(V, 90 - d * 52, 22, 0.28); yield 0.3; k.face(P); k.face(V); tip(null); yield 0.2;
  } });

  // ================================================================ the fall. who: 'p' or 'r', the one who was the heavier three times. hurt(who, n): when somebody comes down again.
  // The end he stands on goes under; he slides, he drops into the water; and then the sky is the water, and he falls out of it onto the wood.
  // Slide11 is its first half. hang: the held moment of this place. The one who falls has caught the edge with one hand, and the picture stays like that until the player has said
  // whether the other one goes too (_pick7.js): you leap after him, or you drag him down with you. Drop11 is the second half
  R.Fell11 = function* (stage, who, hurt) { yield* R.Slide11(stage, who, false); yield* R.Drop11(stage, who, hurt, false); };
  R.Slide11 = function* (stage, who, hang) {
    st = stage; var k = st.kit, cam = k.cam, A = who === 'p' ? st.p : st.r, B = A === st.p ? st.r : st.p, e = A.x < B.x ? -1 : 1, end = e < 0 ? L0 : R0;
    k.reset(); cam.zf = 1; cam.hold = 90; cam.fast = 5; k.face(A); k.face(B); k.play(A, 'stagger', 0.3); k.play(B, 'idle'); st.opts.over11 = true; tip(e * (hang ? 22 : 34)); st.tipBy(e * 40); k.sfx('clank', 0.35); k.shake(3); yield 0.24;
    k.play(A, 'tumble', 0.4); A.skid = 0.6; k.go(A, hang ? 90 + e * 72 : end, 0.42, k.eIn); k.play(B, 'land', 0.2); k.go(B, 90 - e * 34, 0.3, k.eIO); k.sfx('whoosh_f', 0.5); yield 0.42;
    if (!hang) return; A.skid = 0; A.free = true; A.flip = e < 0 ? false : true; k.play(A, 'fall'); k.lift(A, 58, 0.16, k.eIn); yield 0.16; k.pose(A, 'climb', 1); k.lift(A, 52, 0.1); k.sfx('clank', 1.2, 0.5); k.shake(3); k.puff(A.x, 14, true); yield 0.14; k.play(B, 'idle'); st.opts.hang = e;      // under the wood, by one hand
  };
  R.Drop11 = function* (stage, who, hurt, both) {
    st = stage; var k = st.kit, cam = k.cam, A = who === 'p' ? st.p : st.r, B = A === st.p ? st.r : st.p, e = A.x < B.x ? -1 : 1, end = e < 0 ? L0 : R0, i;
    hurt = hurt || function () { }; st.opts.hang = 0; st.opts.over11 = true; tip(e * 34); cam.zf = 1;
    if (both && who === 'r') { k.play(B, 'dash', 0.1); B.trail = 0.5; k.go(B, A.x - e * 12, 0.26, k.eIn); yield 0.22; k.play(B, 'leap', 0.1); k.hop(B, end, 40, 0.24); yield 0.12; }
    else if (both) { k.cut(A, 'slash2', 0.1); k.shake(4); k.sfx('clank', 0.5); k.play(B, 'tumble', 0.4); B.skid = 0.6; yield 0.1; k.go(B, end, 0.36, k.eIn); yield 0.3; }
    st.empty = both;
    A.free = true; A.sink = true; k.play(A, 'fall'); k.lift(A, 96, 0.3, k.eIn); if (both) { B.free = B.sink = true; k.play(B, 'fall'); k.lift(B, 110, 0.36, k.eIn); } yield 0.28;
    A.hidden = true; k.sfx('splash', 0.7); k.ring(A.x, 70, 40, 0.2, 0.6, 28, 3); k.shake(2); if (both) { yield 0.1; B.hidden = true; k.ring(B.x, 70, 54, 0.2, 0.6, 28, 3); k.sfx('splash', 0.6); } tip(-e * 10); st.opts.over11 = false; yield 0.36; if (!both) k.play(B, 'idle'); tip(0); yield 0.2;      // a moment when only one weighs anything, or nobody
    down(A, 90 + e * 44, 0.34); yield 0.34; thud(A, e); hurt(who, 1); yield both ? 0.2 : 0.36;
    if (both) {
      i = who === 'r' ? 90 + e * 20 : 90 - e * 40; down(B, i, 0.3); if (who === 'r') k.play(B, 'aerial', 0.3); yield 0.3;
      if (who === 'r') { k.play(B, 'land', 0.2); k.play(A, 'slam', 0.3); A.white = 30; A.hurt = 0.2; k.impact(1, 1, 28, 19); k.hold(0.16); k.shake(6); k.sfx('hit', 0.7); k.blood(A.x, -8, 10, -PI / 2); hurt('r', 2); } else { thud(B, -e); hurt('r', 1); }
      yield 0.36; k.play(B, who === 'r' ? 'idle' : 'rise', 0.24);
    }
    st.empty = false; if (both && who === 'r') { B.trail = 0.3; k.hop(B, 90 - e * 30, 18, 0.26); } k.play(A, 'rise', 0.24); tip(null); yield 0.26; k.face(A); k.face(B); k.play(A, 'idle'); k.play(B, 'idle'); cam.hold = null; cam.zf = 0;
  };
  // your death there. You are the heavier for the last time, and this time nobody falls out of the sky. The beam finds its level, with one on it
  R.Dies7 = R.Dies7 || {};
  R.Dies7[11] = function* (stage) {
    st = stage; var k = st.kit, cam = k.cam, P = st.p, V = st.r, e = P.x < V.x ? -1 : 1, i; k.reset(); st.top = 'r'; cam.zf = 1; cam.hold = 90; cam.fast = 5; k.face(P); k.face(V); k.play(P, 'stagger'); k.go(P, 90 + e * 40, 0.3, k.eOut); k.go(V, 90 - e * 30, 0.3, k.eIO); yield 0.4; k.play(P, 'kneel', 0.3); k.sfx('step', 0.5); k.puff(P.x, 0, true); yield 0.5;
    tip(e * 14); k.sfx('clank', 0.35); yield 0.4; yield* R.Slide11(st, 'p', true); cam.zf = 1.15; k.play(V, 'idle'); k.go(V, V.x + e * 8, 0.3, k.eIO); yield 0.34;      // he comes one step nearer, and that is enough
    cam.zf = 1; P.sink = true; k.play(P, 'fall'); P.trail = 0.4; k.sfx('whoosh_f', 0.5); k.lift(P, 130, 0.46, k.eIn); yield 0.42; P.hidden = true; k.sfx('splash', 0.7); for (i = 0; i < 3; i++) k.ring(P.x, 70, 26 + i * 18, 0.2, 0.6 + i * 0.3, 28, 3 - i); k.shake(3); st.opts.hang = 0; st.opts.over11 = false; tip(-e * 12); yield 0.4;
    k.go(V, 90, 0.8, k.eIO); k.play(V, 'walk'); V.flip = e < 0; tip(0); yield 0.8; k.play(V, 'idle'); yield 0.2;
  };
  function down(A, x, dt) { var k = st.kit; A.hidden = A.free = A.sink = false; A.x = A.px = x; A.y = -210; k.play(A, 'fall'); A.trail = 0.6; k.lift(A, 0, dt, k.eIn); k.sfx('whoosh_f', 0.8); }
  function thud(A, e) { var k = st.kit; k.play(A, 'tumble', 0.3); A.white = 30; A.hurt = 0.2; k.hold(0.14); k.sfx('hit', 0.6); k.shake(5); k.kick(0, 8, 0); k.puff(A.x - 10, -90, true); k.puff(A.x + 10, 90, true); k.scar(A.x - 14, 28, e); st.tipBy(e * 200); }

  // ================================================================ the killing blow: none. You take one step back
  R.Kill11 = function* (stage) {
    st = stage; var k = st.kit, cam = k.cam, P = st.p, V = st.r, d = sgn(V.x - P.x), i, end = d < 0 ? L0 : R0;
    k.reset(); st.top = 'p'; cam.zf = 1; cam.hold = 90; cam.fast = 5; k.face(P); k.face(V); k.play(V, 'rise', 0.16); k.go(P, 90 - d * 20, 0.24, k.eIO); k.go(V, 90 + d * 34, 0.24, k.eIO); tip(0); yield 0.26; k.play(P, 'tell_S', 0.2, 0, 3); k.play(V, 'guard', 0.16, 0, 1); yield 0.42;
    k.play(P, 'idle', 0.2); k.sfx('tick', 0.5); yield 0.3;                    // you let the sword sink
    P.flip = d > 0; k.play(P, 'dash', 0.3, 0, 1); k.go(P, 90 - d * 32, 0.22, k.eIO); k.sfx('step', 0.6); k.puff(P.x, 0); tip(d * 8); yield 0.24; k.play(P, 'idle'); k.play(V, 'land', 0.2); yield 0.3;      // one step. It is enough: without you he is too heavy for the world
    st.opts.over11 = true; tip(d * 34); k.sfx('clank', 0.35); k.shake(4); k.play(V, 'stagger', 0.2); V.skid = 0.8; k.go(V, end, 0.42, k.eIn); yield 0.4; V.free = true; V.sink = true; k.play(V, 'fall'); k.lift(V, 110, 0.3, k.eIn); yield 0.28;
    V.hidden = true; k.impact(2, 1, 1, 1); k.silhouette(8); k.sfx('final_blow'); k.hold(0.2); k.ring(V.x, 70, 60, 0.2, 0.8, 28, 4); k.shake(5); yield 0.4; st.opts.over11 = false; tip(0); yield 0.3;
    V.hidden = V.sink = V.free = false; V.x = V.px = 90 + d * 40; V.y = -210; k.play(V, 'fall'); k.lift(V, 0, 0.3, k.eIn); yield 0.3; k.play(V, 'slam', 0.2); V.white = 30; V.hurt = 0.3; k.hold(0.16); k.shake(5); k.puff(V.x - 10, -90, true); k.puff(V.x + 10, 90, true); k.blood(V.x, -10, 14, -PI / 2); k.sfx('hit', 0.6); st.tipBy(d * 160); yield 0.3;
    k.face(P); k.play(V, 'kneel', 0.2); yield 0.24; tip(null); st.opts.tilt = 0; cam.hold = null; cam.zf = 0; cam.fast = 6;
  };

  // ================================================================ there, and away
  R.Way11 = {
    into: function* (stage) {                  // out of the sky, one after the other, each onto an end of it. He is the first, so it is you who is thrown
      st = stage; var k = st.kit, cam = k.cam, P = st.p, V = st.r; st.opts.tilt = 0; tip(0); cam.hold = cam.foc = 90; cam.zf = cam.zt = 1; P.x = P.px = 36; V.x = V.px = 144; P.flip = false; V.flip = true; P.hidden = V.hidden = false; P.y = -230; V.y = -230; k.play(P, 'fall'); k.play(V, 'fall'); k.black(0);
      k.sfx('whoosh_f', 0.5); k.lift(P, 0, 0.4, k.eIn); P.airborne = true; yield 0.4; k.play(P, 'land', 0.2); k.puff(P.x, 0, true); k.shake(2); k.sfx('step', 0.5); tip(-14); st.tipBy(-60); V.y = -200; k.lift(V, 0, 0.42, k.eIn); yield 0.42;
      k.play(V, 'land', 0.24); k.puff(V.x - 8, -90, true); k.puff(V.x + 8, 90, true); k.shake(5); k.kick(0, 8, 0); k.sfx('clank', 0.35); tip(30); st.tipBy(280); P.y = -2; k.play(P, 'launch', 0.4); k.hop(P, 60, 72, 0.5); P.land = 'tumble'; P.trail = 0.4; yield 0.34; tip(0); yield 0.2; k.play(P, 'rise', 0.24); st.tipBy(-50); yield 0.3; tip(null);
    },
    out: function* (stage) {                   // it goes over once and for all, and neither of them holds on
      st = stage; var k = st.kit, P = st.p, V = st.r, d = sgn(V.x - P.x); k.cam.zf = 1; k.cam.hold = 90; k.play(V, 'rise', 0.16); yield 0.18; k.play(V, 'leap', 0.1); k.hop(V, 90 + d * 78, 50, 0.34); yield 0.34; k.play(V, 'land', 0.2); k.shake(5); k.sfx('clank', 0.3); st.opts.over11 = true; tip(d * 34); st.tipBy(d * 200);
      k.play(P, 'tumble', 0.4); k.go(P, d < 0 ? L0 : R0, 0.46, k.eIn); yield 0.34; k.shake(2); k.puff(P.x, 0); yield 0.1; st.opts.over11 = false; k.black(0);
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
