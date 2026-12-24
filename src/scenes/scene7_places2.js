// SHOW ME MY RIVAL - more long scenes of the seventh fight, one place each (see scene7_places.js for the rules they keep).
(function (R) {
  'use strict';
  var add = R.Scenes7.add, st = null, PI = Math.PI, before = R.Places7;
  R.Places7 = function (stage) { st = stage; before(stage); };

  function jump(x) { st.opts.k = Math.max(st.opts.k || 0, Math.min(1, x)); st.opts.flash = 1; }
  function dim() { st.opts.flash = 0; }
  function way() { return st.r.x < st.p.x ? -1 : 1; }
  function both(n, a, b, e) { st.kit.play(st.p, n, a, b, e); st.kit.play(st.r, n, a, b, e); }
  function pose(n, f) { st.kit.pose(st.p, n, f); st.kit.pose(st.r, n, f); }
  function face() { st.kit.face(st.p); st.kit.face(st.r); }
  function put(a, x, y) { st.kit.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = false; a.land = ''; }
  function land() { put(st.p, st.p.x); put(st.r, st.r.x); }
  // a shape of a, somewhere else, doing something else: he himself is not touched
  function shade(a, clip, f, x, flip, life, col) {
    var c = a.clip, t = a.t, x0 = a.x, y0 = a.y, fl = a.flip, q = {}, i;
    for (i in a) q[i] = a[i];
    st.kit.pose(a, clip, f); a.x = x; a.y = 0; a.flip = flip; st.kit.hole(a, col, life);
    for (i in q) a[i] = q[i]; a.clip = c; a.t = t; a.x = x0; a.y = y0; a.flip = fl;
  }

  // ---------------------------------------------------------------- the Altar, Strike over Feint: one of them just walks. Nothing touches him
  add({ id: 'altar_walk', cell: 'S', acts: '1', who: 'x', len: 9.6, tags: ['blow:S'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, k0 = st.opts.k || 0, i, n = c.brief ? 1 : 3, C = ['thrust', 'slash2', 'strike', 'thrust'], Y = [-30, -34, -18, -38];
    cam.fast = 2; cam.zf = 0.9; cam.hold = 90; k.vanish(L); yield 0.3; k.blink(L, 90 + d * 40); k.face(L); k.play(L, 'tell_F', 0.3, 0, 3); if (n > 1) k.go(A, 90 - d * 58, 0.4, k.eIO); yield 0.45;
    k.play(A, 'stand'); k.face(A); yield 0.15;
    for (i = 0; i < n; i++) {                  // a step; a blade past his cheek, his ear, his knee; a step
      k.sfx('step', 0.8 - i * 0.05, 0.9); yield k.walk(A, L.x - d * (74 - (i + 4 - n) * 8)); k.play(A, 'stand'); k.sfx('step', 0.75 - i * 0.05, 0.7);
      k.cut(L, C[i], 0.09); k.go(L, L.x - d * 5, 0.09); if (i < 3) k.play(A, i === 1 ? 'dash' : 'sway', 0.22, 0, i === 1 ? 1 : undefined); yield 0.09; k.line(L.x - d * 12, Y[i], A.x - d * 24, Y[i] - 2, 2, 0.2); k.lune(L, i & 1, 30, 0); k.sfx('whoosh_s', 1.3 - i * 0.1); jump(k0 + 0.2 * (i + 1)); yield 0.06; dim(); yield 0.2; k.play(A, 'stand');
      k.play(L, 'guard', 0.14, 0, 1); k.go(L, L.x + d * (7 + i * 3), 0.26, k.eOut); L.skid = 0.2; cam.zf = 0.95 + i * 0.16; yield 0.22 + i * 0.06;
    }
    cam.zf = 1.8; k.dark(0.45); k.sfx('step', 0.5); yield k.walk(A, L.x - d * 42); k.play(L, 'guard', 0.1, 0, 1); yield 0.25; k.pair(A, L, 'pushaside', 'pushed', A === st.p ? 42 : 40); k.sfx('step', 0.4); yield 0.85;      // as near as one can be: and he puts the sword aside with his bare hand
    k.dark(0); k.cut(A, 'strike', 0.08); yield 0.08; k.lune(A, 0, 42, 1); c.pow = Math.max(c.pow, 1.2); k.blow(c, 'launch', 90, 26, d); cam.zf = 0.9; cam.hold = null; yield* k.settle(c, 0.8);
    st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Altar, Strike against Strike: up the rose window, blow for blow, and the whole way down
  add({ id: 'altar_window', cell: 'SS', acts: '1', who: 'x', len: 8.6, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = way(), k0 = st.opts.k || 0, i, s = d, n = 5, i0 = c.brief ? 3 : 0, Y = [-24, -44, -60, -72, -80], C = ['aerial', 'slash2', 'spin', 'aerial', 'strike'], t;
    cam.fast = 5; cam.zf = 0.9; cam.hold = 90; both('tell_S', 0.3, 0, 3); k.go(P, 90 - d * 40, 0.3, k.eIO); k.go(V, 90 + d * 40, 0.3, k.eIO); yield 0.6; k.puff(P.x, 0, true); k.puff(V.x, 0, true); k.sfx('dash');
    for (i = i0; i < n; i++) {                 // each blow throws them apart and higher; there is nothing up there to stand on
      t = 0.2 - (i === 4 ? -0.1 : i * 0.01); both('leap', 0.12); k.go(P, 90 - s * 13, t, k.eIn); k.go(V, 90 + s * 13, t, k.eIn); k.lift(P, Y[i], t, k.eOut); k.lift(V, Y[i] - (i & 1 ? 8 : -4), t, k.eOut); k.cut(P, C[i], t); k.cut(V, C[(i + 2) % 5], t); P.trail = V.trail = 0.2; yield t;
      face(); k.tink(c, 10 + i * 3, 0.6 + i * 0.2, Y[i] - 26); k.lune(P, i & 1, 28, i === 4 ? 1 : 0); k.lune(V, !(i & 1), 28, 0); jump(k0 + 0.2 * (i + 1)); yield 0.05; dim();
      if (i < 4) { s = i & 1 ? -s : s; k.go(P, 90 - s * 34, 0.16, k.eOut); k.go(V, 90 + s * 34, 0.16, k.eOut); k.lift(P, Y[i] - 8, 0.16); k.lift(V, Y[i] - 8, 0.16); yield 0.2; }
    }
    pose('lock', 1); k.go(P, 90 - s * 10, 0.2); k.go(V, 90 + s * 10, 0.2); cam.zf = 1.2; k.lift(P, -82, 0.4); k.lift(V, -82, 0.4); yield 0.85;      // up here nothing falls. For a breath
    k.fire(c); k.tink(c, 22, 1.8, -108); cam.zf = 1; both('fall', 0.3); k.go(P, 90 - s * 34, 0.5, k.eOut); k.go(V, 90 + s * 34, 0.5, k.eOut); yield 0.25;
    k.lift(P, 0, 0.32, k.eIn); k.lift(V, 0, 0.36, k.eIn); yield 0.32; land(); both('crouchland', 0.3); k.puff(P.x, 0, true); k.puff(V.x, 0, true); k.ring(P.x, 0, 40, 0.24, 0.3, 11, 4); k.ring(V.x, 0, 40, 0.24, 0.3, 11, 4); k.shake(4); k.sfx('land', 0.8); face(); yield 0.7;
    both('rise', 0.4); cam.hold = null; yield 0.45; st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Altar, Feint against Feint: an empty hall, and the dust of four feet
  add({ id: 'altar_dust', cell: 'FF', acts: '1', who: 'x', len: 7.4, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = way(), k0 = st.opts.k || 0, i, n = c.brief ? 4 : 12, a, b;
    cam.fast = 3; cam.zf = 0.85; cam.hold = 90; both('tell_F', 0.3, 0, 3); yield 0.5; st.empty = true; k.vanish(P); k.vanish(V); yield 0.6;
    for (i = 0; i < n; i++) {                  // steps, nearer to each other, and faster; nobody to see but the hall that sees them
      a = 90 - d * Math.cos(i * 0.9) * (62 - i * 4.4); b = 180 - a; k.puff(a, -40, i > 8); k.puff(b, 40, i > 8); k.sfx('step', 0.8 + i * 0.05, 0.7); if (i % 3 === 2) { jump(k0 + 0.08 * i); k.line(a, -30, b, -26, 1, 0.12); k.sfx('clash_s', 1 + i * 0.03, 0.6); } yield 0.05; dim(); yield Math.max(0.1, 0.34 - i * 0.025);
    }
    cam.zf = 1.7; yield 0.6; st.empty = false; k.blink(P, 90 - d * 7); k.blink(V, 90 + d * 7); P.flip = d > 0; V.flip = d < 0; k.pose(P, 'low', 0); k.pose(V, 'low', 0); jump(1); k.sfx('mind', 0.7, 0.7); yield 0.07; dim(); yield 0.95;      // back to back
    k.cut(P, 'spin', 0.1); k.cut(V, 'spin', 0.1); yield 0.1; face(); k.tink(c, 20, 1.6); k.fire(c); k.apart(c, 36, 0.4); cam.zf = 0.95; cam.hold = null; yield 0.7; st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Thief, Guard against Guard: nobody takes a step. Every time the light comes back there is less room
  add({ trick: 'dark', id: 'thief_nearer', cell: 'GG', acts: '3', who: 'x', len: 5.2, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = way(), k0 = st.opts.k || 0, i, G = [48, 37, 28, 20, 13], i0 = c.brief ? 3 : 0, C = ['parry', 'tell_G', 'deflect', 'low', 'lock'];      // no two lights show the same guard
    cam.fast = 2.4; cam.zf = 0.95; cam.hold = 90; k.go(P, 90 - d * 60, 0.4, k.eIO); k.go(V, 90 + d * 60, 0.4, k.eIO); both('guard', 0.2, 0, 1); yield 0.42;
    for (i = i0; i < 5; i++) {
      k.black(1); k.sfx('tick', 0.9 - i * 0.1); yield 0.2; put(P, 90 - d * (G[i] + 5)); put(V, 90 + d * (G[i] + 5)); face(); k.play(P, C[i], 0.4, 0, 2); k.play(V, C[(i + (i < 4 ? 1 + (i & 1) : 0)) % 5], 0.4, 0, 2); k.go(P, 90 - d * G[i], 0.4, k.eOut); k.go(V, 90 + d * G[i], 0.4, k.eOut); cam.zf = 1 + i * 0.2; jump(k0 + 0.2 * (i + 1)); k.black(0); yield 0.05; dim(); yield 0.42 - i * 0.03;
    }
    k.go(P, 90 - d * 7 + d * 9, 0.26, k.eIO); k.go(V, 90 + d * 7 + d * 9, 0.26, k.eIO); k.shake(1); yield 0.3; k.go(P, 90 - d * 6, 0.2, k.eIO); k.go(V, 90 + d * 6, 0.2, k.eIO); yield 0.24;                             // forehead to forehead
    k.black(1); yield 0.16; k.black(0); k.tink(c, 20, 1.7); k.fire(c); both('stagger', 0.3); k.apart(c, 40, 0.4); cam.zf = 1; cam.hold = null; yield 0.7; st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Thief, Feint against Feint: in every dark they take each other's place, and each other's stance
  add({ trick: 'dark', id: 'thief_trade', cell: 'FF', acts: '3', who: 'x', len: 7.4, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = way(), k0 = st.opts.k || 0, i, s = d, n = c.brief ? 1 : 4, C = ['tell_S', 'tell_G', 'low', 'tell_F'], last = st.opts.last;
    cam.fast = 4; cam.zf = 1.1; cam.hold = 90; both('tell_F', 0.3, 0, 3); yield 0.7;
    for (i = 0; i < n; i++) {
      k.black(1); k.sfx('whoosh_f', 1.1 - i * 0.1, 0.7); yield 0.24; s = -s; put(P, 90 - s * (42 - i * 7)); put(V, 90 + s * (42 - i * 7)); face(); k.pose(P, C[i], 2); k.pose(V, C[(i + 1) % 4], 2); st.opts.last = 'SGFS'.charAt(i); jump(k0 + 0.2 * (i + 1)); k.black(0); yield 0.05; dim(); yield 0.7 - i * 0.12;
    }
    k.black(1); yield 0.75; put(P, 90 - s * 5); put(V, 90 + s * 5); P.flip = s > 0; V.flip = s < 0; k.pose(P, 'thrust', 2); k.pose(V, 'thrust', 2); cam.zf = 1.7; k.black(0); k.sfx('whoosh_s', 0.9); yield 1;      // both have stabbed the empty place where the other had been
    k.fire(c); k.tink(c, 14, 1.2); face(); k.apart(c, 38, 0.4); cam.zf = 1; cam.hold = null; yield 0.7; st.opts.k = k0; st.opts.last = last;
  } });

  // ---------------------------------------------------------------- the Late Mirror, Strike against Strike: the blades meet, and make no sound. Then the sound
  add({ id: 'mirror_sound', cell: 'SS', acts: '7', who: 'x', len: 4, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = way(), k0 = st.opts.k || 0, i, s = d, n = c.brief ? 1 : 3, W = [0.4, 0.55, 0];
    cam.fast = 4; cam.zf = 1; cam.hold = 90; k.go(P, 90 - d * 46, 0.3, k.eIO); k.go(V, 90 + d * 46, 0.3, k.eIO); both('tell_S', 0.3, 0, 3); yield 0.36;
    for (i = 3 - n; i < 3; i++) {
      if (i === 2) { cam.zf = 1.5; k.play(P, 'tell_S', 0.2, 0, 3); k.play(V, 'tell_S', 0.2, 0, 3); yield 0.24; k.line(78, -28, 102, -28, 3, 0.14); k.ring(90, -28, 30, 1, 0.24, 28, 3); k.sfx('clash', 1); k.shake(4); jump(1); yield 0.06; dim(); yield 0.32; }      // the third time the clash is there first
      k.cut(P, i & 1 ? 'slash2' : 'strike', 0.12); k.cut(V, i & 1 ? 'strike' : 'spin', 0.12); P.trail = V.trail = 0.16; k.go(P, 90 - s * 13, 0.12, k.eIn); k.go(V, 90 + s * 13, 0.12, k.eIn); yield 0.14;
      if (i === 2) { k.fire(c); k.silhouette(26); yield 0.4; break; }
      yield 0.06; k.go(P, 90 + s * 40, 0.2, k.eOut); k.go(V, 90 - s * 40, 0.2, k.eOut); s = -s; yield 0.2; face(); both('guard', 0.2, 0, 1); yield W[i] - 0.2;
      k.line(78, -28, 102, -28, 3, 0.14); k.ring(90, -28, 24 + i * 6, 1, 0.24, 28, 3); k.sfx('clash', 0.9 - i * 0.1); k.shake(2 + i); jump(k0 + 0.3 * (i + 1)); yield 0.06; dim(); yield 0.2;
    }
    both('stagger', 0.3); k.apart(c, 34, 0.36); cam.zf = 0.95; cam.hold = null; yield 0.4; st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Late Mirror, Guard against Guard: they have both put the sword down. The fight goes on without them
  add({ id: 'mirror_without', cell: 'GG', acts: '7', who: 'x', len: 6, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = way(), k0 = st.opts.k || 0, i, n = c.brief ? 3 : 6;
    cam.fast = 1.8; cam.zf = 0.92; cam.hold = 90; k.go(P, 90 - d * 56, 0.3, k.eIO); k.go(V, 90 + d * 56, 0.3, k.eIO); both('guard', 0.2, 0, 1); yield 0.3;
    // they turn it down. And the fight goes on without them: out of each of them steps the one who would have. They walk round it, each to where the other stood
    var T = st.echo, a = T.cast(P.who, P.x, P.flip), b = T.cast(V.who, V.x, V.flip), m = 90, t, u, w, z;
    function near(q, o, clip, sec) { k.cut(q, clip, sec); k.go(q, o.x - (o.x < q.x ? -1 : 1) * (q === a ? 32 : 43), sec, k.eIn); }
    function touch(p) { a.flip = b.x < a.x; b.flip = a.x < b.x; k.tink({ clash: p > 1, W: P, L: V, o: {} }, 6 + p * 5, p, (a.y + b.y) / 2 - 27); k.ring((a.x + b.x) / 2, (a.y + b.y) / 2 - 27, 10 + 9 * p, 1, 0.16, 28, 3); }
    k.pane(P.x, 0.5); k.pane(V.x, 0.5); k.play(a, 'sprint'); k.play(b, 'dash'); k.go(a, m - d * 24, 0.26, k.eLin); k.go(b, m + d * 24, 0.26, k.eLin); a.trail = b.trail = 0.3; k.sfx('step', 0.6); k.walk(P, 90 + d * 56); k.walk(V, 90 - d * 56); yield 0.18; k.cut(a, 'slash2', 0.06); k.cut(b, 'strike', 0.06); yield 0.06; touch(0.8); yield 0.12;
    for (i = 9 - n; i < 9; i++) {              // high and low, over and under, all the way across the room and back, past two people who are going for a walk
      u = i & 1 ? b : a; w = u === a ? b : a; z = w.x < u.x ? -1 : 1; t = 0.3 - i * 0.012;
      if (i % 3 === 0) { k.play(u, 'leap', 0.1); u.trail = 0.3; k.hop(u, Math.max(40, Math.min(140, w.x + z * 34)), 58, t, 0); k.play(w, 'slide', 0.18); k.go(w, w.x - z * 12, 0.18, k.eLin); yield t * 0.45; k.cut(u, 'aerial', 0.05); k.cut(w, u === a ? 'strike' : 'spincut', 0.05); yield 0.05; touch(0.7); yield Math.max(0.02, t * 0.55 - 0.03); }
      else if (i % 3 === 1) { near(u, w, 'thrust', 0.08); yield 0.08; k.play(w, 'deflect', 0.12); touch(0.5); yield 0.09; near(w, u, 'kick', 0.07); yield 0.07; k.play(u, 'guard', 0.1, 0, 1); touch(0.6); k.go(u, Math.max(40, Math.min(140, u.x - z * 26)), 0.14); yield 0.12; }
      else { k.play(u, 'spin', 0.14); u.trail = 0.2; k.go(u, Math.max(40, Math.min(140, w.x + z * 36)), 0.14, k.eLin); yield 0.1; near(u, w, 'spincut', 0.06); k.cut(w, 'slash2', 0.06); yield 0.07; touch(0.9); yield 0.1; }
    }
    k.play(a, 'lock', 0.08); k.play(b, 'lock', 0.08); k.go(a, m - d * 21, 0.1); k.go(b, m + d * 21, 0.1); yield 0.1; touch(1.4); jump(1); k.sfx('tick', 0.5); yield 0.07; dim(); yield 0.12; a.flip = !a.flip; b.flip = !b.flip; k.pose(a, 'strike', 2); k.pose(b, 'strike', 2); k.sfx('tick', 0.4); yield 0.24; k.halt(P); k.halt(V); d = P.x < V.x ? 1 : -1; if (d > 0 !== a.x < b.x) { t = a; a = b; b = t; } both('dash', 0.2); P.trail = V.trail = 0.2; k.go(P, a.x, 0.2, k.eIn); k.go(V, b.x, 0.2, k.eIn); k.sfx('dash', 0.8); yield 0.2; T.dismiss(); k.pose(P, 'strike', 2); k.pose(V, 'strike', 2); k.face(P); k.face(V); k.ring(90, -27, 40, 1, 0.3, 28, 3); yield 0.22;      // they have stopped. They are looking this way
    both('guard', 0.12, 0, 1); k.go(P, 90 - d * 11, 0.14, k.eIn); k.go(V, 90 + d * 11, 0.14, k.eIn); yield 0.14; k.tink(c, 20, 1.6); k.fire(c); k.apart(c, 36, 0.4); cam.zf = 0.95; cam.hold = null; yield 0.7; st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Late Mirror, Guard over Strike: three cuts into nothing. They are only late
  add({ id: 'mirror_return', cell: 'G', acts: '7', who: 'x', len: 9.4, tags: ['blow:G'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, k0 = st.opts.k || 0, i, x, C = ['strike', 'slash2', 'spin'];
    cam.fast = 3; cam.zf = 1; cam.hold = 90; k.vanish(A); yield 0.3; k.blink(A, 90 - d * 32); k.face(A); k.play(A, 'idle'); k.go(L, 90 + d * 34, 0.3, k.eIO); k.play(L, 'tell_S', 0.3, 0, 3); yield 0.45;
    if (!c.brief) for (i = 0; i < 3; i++) {    // he cuts, he cuts, he cuts: and there is no mark, no sound, nobody hurt
      x = 90 + d * (26 - i * 6); k.cut(L, C[i], 0.12); L.trail = 0.16; k.go(L, x, 0.12, k.eIn); yield 0.12; k.lune(L, i & 1, 32, 0); k.play(A, 'guard', 0.12, 0, 1); k.go(A, A.x - d * 2, 0.16); yield 0.28 + i * 0.06; if (i < 2) { k.play(L, 'tell_S', 0.16, 1, 3); yield 0.18; }
    }
    k.play(L, 'land', 0.3); k.sfx('step', 0.7); cam.zf = 1.05; cam.hold = 90; x = Math.max(0.6, k.walk(A, A.x - d * 20)); yield x / 2; L.flip = !L.flip; yield x / 4; L.flip = !L.flip; yield x / 4; k.halt(A); k.play(A, 'stand', 0.1);      // one of them has turned his back and walks away. The other looks for the wound
    for (i = 0; i < 2; i++) {                  // and now they arrive
      shade(L, C[i], 2, L.x - d * (30 - i * 60), i ? d > 0 : d < 0, 0.5, 28); k.sfx('whoosh_s', 1.2 - i * 0.2); yield 0.1; k.line(L.x - 14, i ? -14 : -42, L.x + 14, i ? -38 : -12, 3, 0.2); k.play(L, i ? 'parry' : 'guard', 0.08, 0, 1); L.flip = i ? d < 0 : d > 0; k.tink(c, 12, 1 + i * 0.3); jump(k0 + 0.4 * (i + 1)); k.go(L, L.x + (i ? -d : d) * 7, 0.12); yield 0.06; dim(); yield 0.4;
    }
    k.face(L); k.play(L, 'stagger', 0.3, 0, 1); k.play(A, 'sheathe7', 0.6); k.dark(0.4); yield 0.66; k.sfx('tick', 0.5); k.dark(0);      // the sword is home; and so is the cut
    shade(L, 'spin', 2, L.x - d * 20, d < 0, 0.6, 28); c.pow = Math.max(c.pow, 1.15); k.line(L.x - d * 34, -40, L.x + d * 34, -12, 4, 0.26); k.blow(c, 'launch', 60, 26, d); cam.zf = 0.95; cam.hold = null; yield* k.settle(c, 0.5); k.face(A); k.play(A, 'draw7', 0.3); yield 0.3;
    st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Thief, Feint over Guard: he is cut out of the picture. The hole stays, and there is another one behind you
  add({ id: 'thief_holes', cell: 'F', acts: '3', who: 'x', len: 7.8, tags: ['blow:F'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, k0 = st.opts.k || 0, i, x = L.x, H = [-46, 40, -24], C = ['tell_S', 'guard', 'tell_F'];
    cam.fast = 3; cam.zf = 1.1; cam.hold = x; k.play(L, 'guard', 0.2, 0, 1); k.go(A, x - d * 46, 0.3, k.eIO); k.play(A, 'tell_S', 0.3, 0, 3); yield 0.7;
    for (i = c.brief ? 2 : 0; i < 3; i++) {    // stepping out of one hole, into the next; each keeps his shape a while
      shade(A, C[i], 2, x + d * H[i], i === 1 ? d > 0 : d < 0, 1.5, 10); k.halt(A); A.hidden = true; k.sfx('mind', 1 - i * 0.12, 0.7); jump(k0 + 0.2 * (i + 1)); yield 0.06; dim(); L.flip = i === 1 ? d < 0 : d > 0; yield 0.2;
      k.cut(L, i & 1 ? 'slash2' : 'strike', 0.1); L.trail = 0.14; k.go(L, x + d * (H[i] + (H[i] < 0 ? 18 : -18)), 0.1, k.eIn); yield 0.1; k.lune(L, i & 1, 32, 1); k.burst('shard', x + d * H[i], -26, 7, L.flip ? PI : 0, 1.5, 1.1); k.sfx('whoosh_s', 1.1 - i * 0.1); yield 0.26; k.go(L, x, 0.2, k.eIO); k.play(L, 'guard', 0.14, 0, 1); yield 0.24;
    }
    cam.zf = 1.6; L.flip = d > 0; yield 0.36; d = L.flip ? -1 : 1;                                                // he looks the way the last one came from
    shade(A, 'thrust', 0, L.x - d * 26, d < 0, 0.5, 10); yield 0.24; A.hidden = false; put(A, L.x - d * 25); A.flip = d < 0; k.cut(A, 'thrust', 0.05); yield 0.05; k.line(A.x, -26, L.x + d * 70, -27, 3, 0.24); c.pow = Math.max(c.pow, 1.1); k.blow(c, 'skid', 60, 0, d); cam.zf = 1; cam.hold = null; yield* k.settle(c, 0.6);
    st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Thief, Strike over Feint: up the light, and down along it
  add({ id: 'thief_stairs', cell: 'S', acts: '3', who: 'x', len: 7.2, tags: ['blow:S'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, k0 = st.opts.k || 0, i, n = c.brief ? 7 : 0, C = ['slash2', 'strike', 'thrust'], H = 150;
    function step(i) { return { x: 118 + (H - 90) / 2 + i * 11 + 5, y: -36 - i * 11 }; }      // the painted stair, where this camera sees it
    function to(a, i, sec) { var q = step(i); k.play(a, 'dash', sec); k.hop(a, q.x, 5, sec, q.y); }
    cam.fast = 3; cam.zf = 1; cam.hold = H; k.play(L, 'dash', 0.5); k.go(L, step(0).x - 14, 0.5, k.eIO); k.play(A, 'dash', 0.5); k.go(A, step(0).x - 62, 0.5, k.eIO); L.flip = A.flip = false; L.trail = A.trail = 0.3; yield 0.5;
    if (n) { put(L, step(n).x, step(n).y); put(A, step(n - 3).x, step(n - 3).y); k.face(A); k.face(L); }
    for (i = n; i < 10; i++) {                 // up the stairs of the house, three steps apart, and past where they end
      to(L, i, 0.15); L.flip = false; if (i > 2) to(A, i - 3, 0.15); else k.go(A, step(0).x - 48 + i * 14, 0.15, k.eLin); A.flip = false; k.sfx('step', 0.9 + i * 0.05, 0.8); yield 0.16;
      if (i % 3 === 2 && i < 9) {              // he turns on the step above, and it rings
        k.face(L); k.cut(L, C[(i / 3) | 0], 0.07); k.cut(A, 'slash2', 0.07); k.hop(A, step(i - 2).x + 3, 4, 0.07, step(i - 2).y); yield 0.07; k.tink(c, 9 + i, 0.6 + i * 0.1, step(i).y - 20); jump(k0 + 0.1 * i); yield 0.06; dim(); k.play(L, 'guard', 0.1, 0, 1); yield 0.16;
      }
    }
    k.play(L, 'idle'); k.play(A, 'idle'); k.face(A); L.flip = false; cam.zf = 1.2; yield 0.35; k.black(1); k.sfx('tick', 0.5); st.opts.nostair = 1; yield 0.16; k.black(0); yield 0.06;      // the light goes out. The stairs with it
    cam.hold = (A.x + L.x) / 2; k.face(L); yield 0.34; k.play(L, 'bow', 0.3, 0, 1); yield 0.42;                                       // he looks down, which is a mistake
    d = 1; k.cut(A, 'aerial', 0.1); k.go(A, L.x - 10, 0.12, k.eIn); k.lift(A, L.y - 6, 0.12, k.eOut); yield 0.12; k.lune(A, 0, 34, 1); k.pose(L, 'fall', 0); k.sfx('whoosh_f', 0.7); cam.hold = null; cam.fast = 9; k.lift(A, 0, 0.3, k.eIn); k.lift(L, 0, 0.28, k.eIn); k.go(A, L.x - 14, 0.28); A.trail = L.trail = 0.3; yield 0.28;
    put(L, L.x); put(A, L.x - 14); k.lune(A, 0, 44, 1); c.pow = Math.max(c.pow, 1.2); k.blow(c, 'slam', 34, 0, d); k.play(A, 'crouchland', 0.24); yield* k.settle(c, 0.7);
    st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Thief, Feint against Feint: the light goes out, and somebody has mistaken the two of them
  add({ trick: 'dark', id: 'thief_hands', cell: 'FF', acts: '3', who: 'x', len: 8.2, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = way(), k0 = st.opts.k || 0, i, n = c.brief ? 1 : 3, C = ['strike', 'slash2', 'thrust'], a = [P.who, P.mask], b = [V.who, V.mask];
    function be(q, w) { q.who = w[0]; q.mask = w[1]; k.play(q, 'idle'); }
    function off(sec) { k.black(1); k.sfx('tick', 0.5); return sec; }
    cam.fast = 6; cam.zf = 1.2; cam.hold = 90; yield* k.meet({ d: d }, 0.2, 'feint'); k.tink(c, 10, 1); k.apart(c, 20, 0.2); yield 0.26;
    for (i = 3 - n; i < 2; i++) {              // dark, a sound, light: they stand somewhere else, and the blow is over
      yield off(0.1); d = -d; put(P, 90 - d * (18 + i * 10)); put(V, 90 + d * (18 + i * 10)); face(); k.pose(P, C[i], 2); k.pose(V, C[i + 1], 2); k.sfx('clash_s', 0.8 + i * 0.2); yield 0.16; k.black(0); k.tink(c, 14, 1 + i * 0.2); jump(k0 + 0.25 * (i + 1)); yield 0.06; dim(); k.go(P, P.x - d * 12, 0.2, k.eOut); k.go(V, V.x + d * 12, 0.2, k.eOut); yield 0.36;
    }
    st.lent = function () { be(P, a); be(V, b); };
    yield off(0.12); put(P, 90 - d * 34); put(V, 90 + d * 34); face(); be(V, a); yield 0.3; k.black(0); jump(0.75); yield 0.06; dim();
    cam.zf = 1.5; cam.fast = 2; k.sfx('mind', 0.6, 0.5); k.play(P, 'tell_S', 0.24, 0, 2); yield 0.14; k.play(V, 'tell_S', 0.24, 0, 2); yield 0.5;      // the light is on again, and there are two of you
    k.play(P, 'lookhands7'); yield 0.12; k.play(V, 'lookhands7'); k.sfx('tick', 0.4); yield 1.3;                                               // both look down at their hands
    yield off(0.1); be(P, b); be(V, b); k.play(P, 'lookhands7', 0.1, 2, 4); k.play(V, 'lookhands7', 0.1, 2, 4); yield 0.24; k.black(0); jump(1); yield 0.06; dim(); k.sfx('mind', 0.45, 0.6); yield 1.1;      // and two of him
    yield off(0.1); be(P, a); st.lent = null; k.play(P, 'tell_F', 0.1, 0, 3); k.play(V, 'tell_S', 0.1, 0, 3); yield 0.24; k.black(0); k.sfx('mind', 1.2, 0.4); yield 0.4;      // it is put right. One hopes
    cam.zf = 1; cam.fast = 8; k.cut(P, 'strike', 0.12); k.cut(V, 'feint', 0.12); k.go(P, 90 - d * 20, 0.12, k.eIn); k.go(V, 90 + d * 20, 0.12, k.eIn); yield 0.12; k.tink(c, 20, 1.6); k.fire(c); k.apart(c, 34, 0.4); cam.hold = null; yield 0.6;
    st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Thief, Guard over Strike: he takes the blow out of your hands, before you have struck it
  add({ id: 'thief_borrowed', cell: 'G', acts: '3', who: 'x', len: 7.2, tags: ['blow:G'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, k0 = st.opts.k || 0, i, n = c.brief ? 1 : 3, C = ['strike', 'slash2', 'spin'];
    cam.fast = 4; cam.zf = 1.2; k.apart(c, 10, 0.2); k.play(L, 'tell_S', 0.3, 0, 3); k.play(A, 'guard', 0.2, 0, 1); yield 0.6;
    for (i = 3 - n; i < 3; i++) {              // he raises his arm: the other one's falls. The cut is spent, and it was not his
      k.cut(L, C[i], 0.2); k.go(L, A.x + d * 34, 0.2, k.eIn); yield 0.09; shade(L, C[i], 1, L.x, L.flip, 0.5, 10); k.play(L, 'stagger', 0.2, 0, 1); k.halt(L); k.cut(A, C[i], 0.09); k.sfx('yank', 1.2 - i * 0.14); jump(k0 + 0.25 * (i + 1)); yield 0.05; dim(); yield 0.05;
      k.lune(A, i & 1, 30, 1); k.line(A.x + d * 8, -20 - i * 8, L.x - d * 4, -30 + i * 6, 2, 0.16); k.go(L, L.x + d * 18, 0.22, k.eOut); L.skid = 0.22; k.play(L, 'guard', 0.12, 0, 1); k.sfx('clash_s', 1 - i * 0.1); k.shake(1.5); yield 0.3; k.play(A, 'guard', 0.12, 0, 1); k.go(A, A.x + d * 10, 0.2, k.eIO); if (i < 2) { k.play(L, 'tell_S', 0.24, 1, 3); yield 0.3; }
    }
    cam.zf = 1.7; k.play(L, 'low', 0.3); yield 0.45; k.play(L, 'tell_S', 0.3, 0, 3); yield 0.4;                  // once more, with everything there is
    k.cut(L, 'strike', 0.09); k.go(L, A.x + d * 20, 0.09, k.eIn); yield 0.09; k.play(A, 'catch', 0.08, 0, 1); k.tink(c, 18, 1.6); k.hold(0.12); yield 0.26; k.cut(A, 'spincut', 0.1); yield 0.1; k.lune(A, 0, 40, 1); c.pow = Math.max(c.pow, 1.1); k.blow(c, 'launch', 70, 24, d); cam.zf = 1; cam.hold = null; yield* k.settle(c, 0.7);
    st.opts.k = k0;
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
