// SHOW ME MY RIVAL - long scenes of the seventh fight that belong to one place each (R.Scenes7, ART7.md). One exchange, already
// resolved, told in six to nine seconds. Up to the last two seconds a scene looks the same whoever wins it. A tap cuts it short.
//   fn(c, A, L, d) as a phrase in _stage7.js: A wins, L loses, d is the way from A to L; in a clash A and L are only the two of them.
//   c.brief: the player has seen it before, so it starts near its end.
//   st.opts.k is the fact of the place: it goes up inside the scene, always behind the drawing of a blow, and comes back at the end.
(function (R) {
  'use strict';
  var add = R.Scenes7.add;
  // The scenes are registered before there is a stage: they take the one that is playing from here.
  var st = null;
  R.Places7 = function (stage) { st = stage; };

  function jump(x) { st.opts.k = Math.max(st.opts.k || 0, x); st.opts.flash = 1; }
  function dim() { st.opts.flash = 0; }
  function mid() { return (st.p.x + st.r.x) / 2; }
  function sgn(x) { return x < 0 ? -1 : 1; }

  // ---------------------------------------------------------------- the Altar, Strike over Feint: down the aisle and back, and they all look round
  add({ id: 'altar_aisle', cell: 'S', acts: '1', who: 'x', len: 8.2, tags: ['blow:S'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, k0 = st.opts.k || 0, i, m, a, b, s = d;
    cam.fast = 4; cam.zf = 0.9; cam.hold = 90;
    if (!c.brief) {
      k.play(A, 'leap', 0.14); k.play(L, 'leap', 0.14); k.hop(A, 90 - d * 62, 16, 0.3); k.hop(L, 90 + d * 62, 16, 0.3); k.puff(A.x, 0, true); k.puff(L.x, 0, true); A.land = L.land = 'land'; yield 0.62;
      for (i = 0; i < 3; i++) {                // three times through each other, faster each time
        a = 90 + s * 62; b = 90 - s * 62; k.play(A, 'dash', 0.1); k.play(L, 'dash', 0.1); k.face(A); k.face(L); A.trail = L.trail = 0.3;
        m = 0.46 - i * 0.1; k.go(A, a, m, k.eLin); k.go(L, b, m, k.eLin); if (i === 1) { k.hop(A, a, 46, m); k.hop(L, b, 30, m); } k.cut(A, i & 1 ? 'spin' : 'slash2', m / 2); k.cut(L, i & 1 ? 'spin' : 'strike', m / 2); yield m / 2;
        jump(Math.min(1, k0 + 0.25 * (i + 1))); k.tink(c, 12 + i * 4, 1 + i * 0.2, i === 1 ? -64 : undefined); k.shake(2 + i); yield m / 2; dim();
        s = -s; A.skid = L.skid = 0.2; k.face(A); k.face(L); yield 0.24 - i * 0.05;
      }
      d = sgn(L.x - A.x);
    }
    cam.zf = 1.5; cam.fast = 3; yield* k.meet({ d: st.r.x > st.p.x ? 1 : -1 }, 0.16); k.tink(c, 18, 1.4); k.play(A, 'lock'); k.play(L, 'lock'); jump(1); yield 0.06; dim();
    for (i = 0; i < 5; i++) { m = (i & 1 ? -1 : 1) * (5 + i * 2); k.go(A, A.x + m, 0.12, k.eIO); k.go(L, L.x + m, 0.12, k.eIO); if (i & 1) k.sfx('clash_s', 0.6 + i * 0.1, 0.5); yield 0.15; }
    d = sgn(L.x - A.x);
    k.vanish(L); k.play(A, 'tell_S', 0.4, 0, 3); k.dark(0.55); k.sfx('tick', 0.5); yield 0.95;      // gone. He, or you, shuts the eyes and listens
    k.blink(L, A.x - d * 44); k.face(L); k.play(L, 'feint', 0.3, 1, 4); k.go(L, A.x - d * 30, 0.2, k.eIO); yield 0.17;
    A.flip = d > 0; k.cut(A, 'strike', 0.06); yield 0.06; k.dark(0); k.lune(A, 0, 38, 1); c.pow = Math.max(c.pow, 1.1); k.blow(c, 'slam', 52, 0, -d); cam.zf = 1; yield* k.settle(c, 0.7);
    st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Thief, Feint over Guard: the light goes four times
  add({ trick: 'dark', id: 'thief_lights', cell: 'F', acts: '3', who: 'x', len: 7.6, tags: ['blow:F'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, x = L.x, i, n = c.brief ? 1 : 4, S = [1, -1, 1, -1], C = ['tell_S', 'tell_G', 'strike', 'tell_F'], k0 = st.opts.k || 0, last = st.opts.last;
    cam.fast = 4; cam.zf = 1.3; cam.hold = x; k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'tell_F', 0.3, 0, 3); yield 0.5;
    for (i = 0; i < n; i++) {                  // each time he stands somewhere else, one step nearer, and the guard turns to where he was
      k.black(1); k.sfx('tick', 0.9 - i * 0.12); yield 0.22; k.halt(A); A.x = A.px = x + S[i] * d * (66 - i * 11); A.y = 0; k.face(A); k.pose(A, C[i], i === 2 ? 0 : 2); st.opts.last = 'SGFS'.charAt(i); jump(Math.min(1, k0 + 0.2 * (i + 1))); k.black(0); yield 0.05; dim();
      yield 0.3; k.face(L); k.play(L, 'guard', 0.12, 0, 1); k.sfx('guard_up', 1 - i * 0.08, 0.5); yield 0.34 - i * 0.04;
    }
    k.black(1); yield 0.5; k.halt(A); d = L.flip ? -1 : 1;                                       // the longest dark. Then nobody is there
    A.hidden = true; k.black(0); cam.zf = 1.7; yield 0.6; L.flip = !L.flip; k.sfx('step', 1.2, 0.5); yield 0.4;
    A.hidden = false; A.x = A.px = x + d * 25; A.flip = d > 0; k.pose(A, 'thrust', 0); yield 0.05; k.cut(A, 'thrust', 0.04); yield 0.04;
    k.line(A.x, -26, x - d * 90, -27, 3, 0.24); c.pow = Math.max(c.pow, 1); k.blow(c, 'skid', 60, 0, -d); cam.zf = 1; yield* k.settle(c, 0.6);
    st.opts.k = k0; st.opts.last = last;
  } });

  // ---------------------------------------------------------------- the Late Mirror, Guard over Strike: seven cuts, and the last one takes its time
  add({ id: 'mirror_seven', cell: 'G', acts: '7', who: 'x', len: 7, tags: ['blow:G'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, i, t, k0 = st.opts.k || 0, s = d, H = [-30, -18, -40, -22, -34, -14];
    cam.fast = 6; cam.zf = 1.4; k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'tell_S', 0.3, 0, 3); yield 0.4;
    for (i = c.brief ? 3 : 0; i < 3; i++) {
      t = 0.24 - i * 0.025; k.cut(L, ['strike', 'slash2', 'spin'][i % 3], t); L.trail = t; k.go(L, A.x + s * 32, t, k.eIn); yield t;
      A.flip = s < 0; k.play(A, i & 1 ? 'parry' : 'guard', 0.12, 0, 1); k.tink(c, 9 + i * 2, 0.7 + i * 0.12, H[i]); k.lune(L, i & 1, 26, 0); k.go(A, A.x - s * (4 + i), 0.1, k.eOut); if (i === 2 || i === 4) { jump(Math.min(1, k0 + 0.18 * i)); } yield 0.07; dim();
      if (i & 1) { k.ghost(L, 28, 0.24); s = -s; k.hop(L, A.x + s * 40, 34, 0.2); yield 0.2; k.face(L); } else { k.go(L, A.x + s * 44, 0.1); yield 0.1; }
    }
    k.go(L, A.x + s * 58, 0.2, k.eOut); k.face(L); A.flip = s < 0; k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'idle'); k.dark(0.3); cam.zf = 1.2; yield 0.34;
    if (st.echo) {
      var T = st.echo, a = T.cast(A.who, A.x, A.flip), b = T.cast(L.who, L.x, L.flip), H2 = [-34, -18, -26], u;
      k.pane(A.x, 0.7); k.pane(L.x, 0.7); k.play(a, 'guard', 0.1, 0, 1);
      for (i = 0; i < 3; i++) {
        u = i & 1 ? -s : s; k.cut(b, ['slash2', 'strike', 'spin'][i], 0.12); b.trail = 0.16; k.go(b, a.x + u * 30, 0.14, k.eIn); yield 0.14; a.flip = u < 0; b.flip = u > 0; k.play(a, i & 1 ? 'parry' : 'guard', 0.12, 0, 1); k.ring((a.x + b.x) / 2, H2[i], 24, 1, 0.2, 28, 3); k.go(a, a.x - u * 4, 0.1, k.eOut); yield 0.2;
        k.tink(c, 10 + i * 4, 0.7 + i * 0.2, H2[i]); k.play(A, 'guard', 0.12, 0, 1); k.go(A, A.x - s * 6, 0.12, k.eOut); A.skid = 0.12; k.shake(1 + i); jump(Math.min(1, k0 + 0.2 * (i + 2))); yield 0.06; dim(); k.hop(b, a.x - u * 40, 24, 0.18); yield 0.2;      // nobody touched him, and there it is
      }
      T.dismiss(); k.play(A, 'land', 0.24);
    }
    k.go(L, A.x + s * 70, 0.3, k.eOut); k.face(L); L.skid = 0.2; yield 0.3; k.play(L, 'tell_S', 0.8, 0, 3); k.dark(0.4); cam.zf = 1.7; cam.fast = 2; yield 0.95;      // both know how this one comes
    k.cut(L, 'strike', 0.34); k.go(L, A.x + s * 30, 0.34, k.eIn); yield 0.34; k.dark(0); A.flip = s < 0; k.play(A, 'parry', 0.16); k.tink(c, 22, 1.8); k.hold(0.14); yield 0.12; k.play(L, 'stagger', 0.3, 0, 2); yield 0.2;
    k.cut(A, 'slash2', 0.08); k.go(A, L.x - s * 24, 0.08, k.eIn); yield 0.08; k.lune(A, 0, 36, 1); c.pow = Math.max(c.pow, 1.1); k.blow(c, 'launch', 62, 26, s); cam.zf = 1; yield* k.settle(c, 0.7);
    st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Still Water, Strike against Strike: one movement, two bodies
  add({ id: 'water_one', cell: 'SS', acts: '4', who: 'x', len: 7.4, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, m = 90, i, k0 = st.opts.k || 0, C = ['tell_G', 'tell_F', 'tell_S'];
    function both(n, a, b, e) { k.play(P, n, a, b, e); k.play(V, n, a, b, e); }
    function out(x, t) { k.go(P, m - d * x, t, k.eIO); k.go(V, m + d * x, t, k.eIO); }
    cam.fast = 1.6; cam.zf = 1; cam.hold = m; both('idle'); out(52, 0.6); yield 0.7;
    if (!c.brief) for (i = 0; i < 3; i++) { if (i < 2) both(C[i], 0.4, 0, 3); else { k.play(P, C[i], 0.4, 0, 3); k.sfx('tick', 0.6); yield 0.12; k.play(V, C[i], 0.26, 0, 3); } out(46 - i * 6, 0.5); k.ring(P.x, 3, 30, 0.2, 0.9, 28, 2); k.ring(V.x, 3, 30, 0.2, 0.9, 28, 2); k.sfx('step', 1.2 - i * 0.1, 0.5); yield [0.62, 0.42, 0.55][i]; }
    both('tell_S', 0.3, 1, 3); yield 0.34;
    k.cut(P, 'strike', 0.14); k.cut(V, 'strike', 0.14); out(-44, 0.24); yield 0.14; k.tink(c, 20, 1.4); k.silhouette(46); k.fire(c); yield 0.12;      // through each other
    jump(Math.min(1, k0 + 0.4)); yield 0.05; dim(); both('kneel', 0.3); yield 0.7; k.ring(m, 3, 150, 0.2, 1.6, 10, 3); k.sfx('bell_far', 1, 0.6); both('rise', 0.5); yield 0.6; k.face(P); k.face(V); k.apart(c, 4, 0.1); cam.zf = 0; cam.hold = null; yield 0.3;
    st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Altar, Guard over Strike: the whole length of the hall, one step back for each blow. Then no more steps
  add({ id: 'altar_giveground', cell: 'G', acts: '1', who: 'x', len: 7.6, tags: ['blow:G'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, k0 = st.opts.k || 0, n = c.brief ? 2 : 7, i, t, C = ['strike', 'slash2', 'thrust', 'spin', 'slash2', 'strike', 'spin'], H = [-30, -22, -26, -38, -16, -34, -28];
    cam.fast = 5; cam.zf = 1.2;
    if (!c.brief) { k.vanish(A); yield 0.3; k.blink(A, 90 - d * 40); k.face(A); k.play(A, 'guard', 0.14, 0, 1); k.play(L, 'tell_S', 0.3, 0, 3); k.go(L, 90 + d * 8, 0.3, k.eIO); yield 0.5; }
    for (i = 0; i < n; i++) {                  // no two beats alike: quick, quick, held, quick, quick, quick, held
      t = i === 2 || i === 6 ? 0.2 : 0.11; if (i === 2 || i === 6) { k.play(L, 'tell_S', 0.24, 1, 3); yield 0.34; }
      k.cut(L, C[i], t); L.trail = 0.14; k.go(L, A.x + d * 27, t, k.eIn); yield t;
      k.play(A, i & 1 ? 'parry' : 'guard', 0.1, 0, 1); k.tink(c, 8 + i * 2, i === 2 || i === 6 ? 1.2 : 0.4, H[i]); k.lune(L, i & 1, 26, i === 6 ? 1 : 0); k.go(A, A.x - d * (i === 6 ? 12 : 15), 0.16, k.eOut); A.skid = 0.16; k.puff(A.x, -d * 60); if (i === 2 || i === 5) jump(Math.min(1, k0 + 0.16 * i)); yield 0.06; dim(); yield 0.12;
    }
    cam.zf = 1.7; cam.fast = 3; k.play(L, 'tell_S', 0.4, 0, 3); k.dark(0.35); k.sfx('step', 0.6); k.play(A, 'idle'); yield 0.8;      // the blade goes down. Nothing between them any more
    k.cut(L, 'strike', 0.12); k.go(L, A.x + d * 20, 0.12, k.eIn); yield 0.12; k.dark(0); k.play(A, 'catch', 0.1, 0, 1); k.hold(0.16); k.tink(c, 20, 1.6); yield 0.3;
    k.go(A, A.x + d * 9, 0.34, k.eIO); k.go(L, L.x + d * 9, 0.34, k.eIO); k.shake(1.5); yield 0.4;
    k.cut(A, 'pommel', 0.08); yield 0.08; c.pow = Math.max(c.pow, 1.1); k.blow(c, 'launch', 84, 20, d); cam.zf = 0.9; yield* k.settle(c, 0.7);
    st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Altar, Feint over Guard: one of them kneels, and the whole hall looks at the other one
  add({ id: 'altar_kneel', cell: 'F', acts: '1', who: 'x', len: 7.8, tags: ['blow:F'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, k0 = st.opts.k || 0, i;
    cam.fast = 2; cam.zf = 1; cam.hold = 90; k.play(A, 'land', 0.3); k.play(L, 'guard', 0.2, 0, 1); k.go(A, 90 - d * 34, 0.4, k.eIO); k.go(L, 90 + d * 34, 0.4, k.eIO); yield 0.45; k.face(A); k.face(L);
    if (!c.brief) {
      k.play(A, 'idle'); k.sfx('step', 0.8); yield 0.5; k.play(A, 'kneel', 0.7); k.sfx('sheathe', 0.8, 0.6); k.ring(A.x, 2, 30, 0.2, 0.8, 11, 2); yield 1.2;
      for (i = 0; i < 3; i++) { jump(Math.min(1, k0 + 0.34 * (i + 1))); k.sfx('tick', 0.8 - i * 0.14); yield 0.06; dim(); k.go(L, L.x + d * 3, 0.2); yield 0.46 - i * 0.08; }      // row by row they turn round
    } else { k.play(A, 'kneel', 0.2); jump(1); yield 0.3; dim(); }
    A.free = true; cam.hold = L.x - d * 8; cam.zf = 1.6; cam.fast = 2.4; yield 0.7; L.flip = !L.flip; k.play(L, 'guard', 0.3, 0, 1); k.sfx('step', 1.1, 0.5); yield 0.75;      // who is behind him?
    A.hidden = true; k.go(A, L.x - d * 26, 0.01); yield 0.02; k.halt(A); A.x = A.px = L.x - d * 26; k.face(L); cam.zf = 1.4; yield 0.32;      // nobody kneels there now
    A.hidden = false; A.free = false; A.y = -58; A.flip = d < 0; k.pose(A, 'aerial', 2); k.go(A, L.x - d * 15, 0.15); k.lift(A, 0, 0.15, k.eIn); k.cut(A, 'aerial', 0.15); A.trail = 0.2; yield 0.15; k.lune(A, 0, 40, 1); c.pow = Math.max(c.pow, 1.1); k.blow(c, 'slam', 40, 0, d); A.y = 0; k.play(A, 'crouchland', 0.2); cam.zf = 0.95; yield* k.settle(c, 0.7);
    st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Altar, Guard against Guard: two who wait. The hall waits longer
  add({ id: 'altar_wait', cell: 'GG', acts: '1', who: 'x', len: 7.2, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, k0 = st.opts.k || 0, i, x, n = c.brief ? 1 : 3;
    function both(n_, a, b, e) { k.play(P, n_, a, b, e); k.play(V, n_, a, b, e); }
    function gap(g, t) { k.go(P, 90 - d * g, t, k.eIO); k.go(V, 90 + d * g, t, k.eIO); }
    cam.fast = 2; cam.zf = 0.95; cam.hold = 90; both('guard', 0.2, 0, 1); gap(40, 0.4); yield 0.5;
    for (i = 0; i < n; i++) {                  // one step each, a touch of steel to ask, and one more row looks up
      x = i & 1 ? V : P; gap(38 - (i + 1) * 5, 0.2); k.sfx('step', 0.9 - i * 0.12, 0.7); k.puff(P.x, 0); k.puff(V.x, 0); yield 0.22; k.cut(x, i & 1 ? 'slash2' : 'thrust', 0.1); k.play(x === P ? V : P, 'parry', 0.12); yield 0.1; k.tink(c, 5 + i * 3, 0.4 + i * 0.2, -30 - i * 4); jump(Math.min(1, k0 + (i + 1) / 3)); cam.zf = 1.05 + i * 0.2; yield 0.06; dim(); both('guard', 0.12, 0, 1); yield 0.42 - i * 0.12;
    }
    gap(40, 0.24); both('tell_S', 0.24, 0, 3); k.dark(0.5); yield 0.6; k.dark(0); both('guard', 0.05, 1, 1);
    gap(9, 0.09); yield 0.09; k.tink(c, 22, 1.8); k.shake(4); k.fire(c); jump(1); yield 0.07; dim(); st.opts.k = k0; both('stagger', 0.3); k.apart(c, 34, 0.4); cam.hold = null; cam.zf = 0.95; yield 0.7; both('guard', 0.2, 0, 1); yield 0.3;
  } });

  // ---------------------------------------------------------------- the Thief, Strike over Feint: three lines in the dark. The light comes back, and both of them stand
  add({ trick: 'dark', id: 'thief_three', cell: 'S', acts: '3', who: 'x', len: 7.6, tags: ['blow:S'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, i, n = c.brief ? 1 : 3, m = (A.x + L.x) / 2, Q = [[-60, -46, 60, -8], [58, -52, -50, -14], [-70, -26, 72, -26]];
    st.inDark = true;
    cam.fast = 3; cam.zf = 1.3; cam.hold = m; k.play(A, 'tell_S', 0.3, 0, 3); k.play(L, 'tell_F', 0.3, 0, 3); yield 0.7;
    for (i = 3 - n; i < 3; i++) {              // black, one line of light, and for the length of a blink where they were when it was drawn
      k.black(1); k.sfx('tick', 0.8 - i * 0.1); yield 0.3 + i * 0.12;
      k.line(m + Q[i][0], Q[i][1], m + Q[i][2], Q[i][3], 4, 0.5); k.sfx('clash_s', 1.1 - i * 0.1, 0.9); k.shake(2 + i); yield 0.34;
      k.halt(A); k.halt(L); A.y = i === 1 ? -34 : 0; L.y = i === 0 ? -26 : 0; A.x = A.px = m + (i & 1 ? 1 : -1) * d * 20; L.x = L.px = m - (i & 1 ? 1 : -1) * d * 20; k.face(A); k.face(L); k.pose(A, i === 1 ? 'aerial' : 'slash2', 2); k.pose(L, i === 0 ? 'aerial' : 'thrust', 1);
      k.black(0); yield 0.1;
    }
    k.black(1); yield 0.6; st.inDark = false; k.halt(A); k.halt(L); A.y = L.y = 0; A.airborne = L.airborne = false; A.x = A.px = m + d * 34; L.x = L.px = m - d * 34; A.flip = d < 0; L.flip = d > 0; k.pose(A, 'strike', 4); k.pose(L, 'thrust', 3); k.black(0); cam.zf = 1.1; yield 1.1;      // back to back. Not a sound
    k.play(A, 'sheathe', 0.7); k.sfx('sheathe', 0.9); yield 0.75; c.pow = Math.max(c.pow, 1.1); k.line(L.x - 16, -40, L.x + 16, -8, 3, 0.24); k.blow(c, 'launch', 34, 16, -d); cam.zf = 1; yield* k.settle(c, 0.7);
  } });

  // ---------------------------------------------------------------- the Thief, Guard over Strike: he cuts down everyone in the room who is not there
  add({ trick: 'dark', id: 'thief_nobody', cell: 'G', acts: '3', who: 'x', len: 7.4, tags: ['blow:G'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, k0 = st.opts.k || 0, m = A.x, i, x, n = c.brief ? 1 : 4, S = [1, -1, 1, -1], D = [44, 52, 28, 38];
    cam.fast = 4; cam.zf = 1.15; cam.hold = m; k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'tell_S', 0.3, 0, 3); yield 0.6; k.black(1); yield 0.35;
    A.hidden = true; k.black(0);
    for (i = 0; i < n; i++) {                  // in each new light a shape stands there, and in each it is only a shape
      x = m + S[i] * d * D[i]; A.x = A.px = x; k.pose(A, ['guard', 'tell_S', 'bow', 'guard'][i], 1); A.flip = S[i] * d > 0; k.ghost(A, i & 1 ? 28 : 30, 0.7); L.flip = x < L.x; k.play(L, 'tell_S', 0.16, 1, 3); yield 0.24 - i * 0.03;
      k.cut(L, ['strike', 'slash2', 'thrust', 'spin'][i], 0.12); L.trail = 0.14; k.go(L, x - (x < L.x ? -1 : 1) * 14, 0.12, k.eIn); yield 0.12; k.lune(L, i & 1, 30, i === 3 ? 1 : 0); k.burst('ash', x, -24, 8, L.flip ? Math.PI : 0, 1.6, 1.2); k.sfx('whoosh_s', 1.2 - i * 0.1); jump(Math.min(1, k0 + 0.2 * (i + 1))); yield 0.06; dim(); yield 0.2;
    }
    k.play(L, 'stagger', 0.3, 0, 1); k.sfx('step', 0.7); cam.zf = 1.6; cam.hold = L.x; yield 0.8; d = L.flip ? 1 : -1;      // alone. Then the breath on his neck
    A.x = A.px = L.x + d * 21; A.flip = d > 0; A.hidden = false; k.play(A, 'idle'); k.sfx('mind', 0.7, 0.6); yield 0.6;
    L.flip = !L.flip; k.cut(L, 'slash2', 0.09); yield 0.09; k.play(A, 'catch', 0.08, 0, 1); k.tink(c, 18, 1.5); k.hold(0.14); yield 0.34;
    k.cut(A, 'pommel', 0.08); yield 0.08; c.pow = Math.max(c.pow, 1); k.blow(c, 'skid', 66, 0, -d); cam.zf = 1; cam.hold = null; yield* k.settle(c, 0.6);
    st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Thief, Strike against Strike: only where the blades meet is there any room at all
  add({ trick: 'dark', id: 'thief_sparks', cell: 'SS', acts: '3', who: 'x', len: 7, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, m = (P.x + V.x) / 2, i, s = d, x = m, n = c.brief ? 3 : 9, X = [0, 46, -30, 58, -52, 20, -14, 34, 0], Y = [0, 0, -30, -8, -46, -60, -22, 0, 0], C = ['strike', 'slash2', 'aerial', 'thrust', 'aerial', 'spin', 'aerial', 'slash2', 'strike'];
    cam.fast = 6; cam.zf = 1.1; k.play(P, 'tell_S', 0.3, 0, 3); k.play(V, 'tell_S', 0.3, 0, 3); yield 0.6;
    for (i = 9 - n; i < 9; i++) {
      k.black(1); yield [0.34, 0.3, 0.24, 0.3, 0.19, 0.16, 0.13, 0.11, 0.55][i]; s = -s; x = m + X[i] * d; cam.hold = x; k.halt(P); k.halt(V);
      P.x = P.px = x - s * 13; V.x = V.px = x + s * 13; P.y = V.y = Y[i]; k.face(P); k.face(V); k.pose(P, C[i], 2); k.pose(V, C[(i + 1) % 9], 2); k.black(0); k.tink(c, 10 + i, 0.7 + i * 0.09, Y[i] - 28); yield i < 4 ? 0.17 : 0.12;
    }
    P.y = V.y = 0; P.airborne = V.airborne = false; cam.zf = 1.6; k.play(P, 'lock'); k.play(V, 'lock'); k.shake(3); k.fire(c); yield 0.9; k.tink(c, 20, 1.6); k.apart(c, 34, 0.4); cam.zf = 1; cam.hold = null; yield 0.5;
  } });

  // ---------------------------------------------------------------- the Late Mirror, Strike over Feint: it shows how it ends. Then it shows how it ends
  add({ id: 'mirror_endings', cell: 'S', acts: '7', who: 'x', len: 8.4, tags: ['blow:S'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, a = P.x, b = V.x, k0 = st.opts.k || 0, i, W, F, s, e = b < a ? -1 : 1;
    function home() { k.halt(P); k.halt(V); P.x = P.px = a; V.x = V.px = b; P.y = V.y = 0; P.airborne = V.airborne = false; P.trail = V.trail = 0; k.face(P); k.face(V); k.pose(P, 'tell_S', 2); k.pose(V, 'tell_S', 2); }
    cam.fast = 3; cam.zf = 1.1; cam.hold = 90; k.play(P, 'tell_S', 0.4, 0, 2); k.play(V, 'tell_S', 0.4, 0, 2); yield 0.8;
    if (!c.brief) for (i = 0; i < 2; i++) {    // first you fall, then he does. Neither has happened
      W = i ? P : V; F = i ? V : P; s = i ? e : -e;
      k.cut(W, i ? 'slash2' : 'strike', 0.1); k.go(W, F.x - s * 22, 0.1, k.eIn); yield 0.1; k.lune(W, i, 36, 1); jump(Math.min(1, k0 + 0.4 + i * 0.4)); k.play(F, 'launch', 0.3); F.flip = s > 0; k.hop(F, F.x + s * 36, 20, 0.4); F.land = 'fall'; k.shake(3); k.sfx('hit', 0.7, 0.7); yield 0.07; dim(); yield 0.75;
      k.black(1); k.sfx('tick', 0.6); yield 0.12; home(); st.opts.k = k0; k.black(0); yield 0.62;       // the same two, the same breath
    }
    cam.zf = 1.6; cam.fast = 2; k.dark(0.4); k.play(P, 'tell_S', 0.5, 2, 3); k.play(V, 'tell_S', 0.5, 2, 3); yield 0.9; k.dark(0);
    k.cut(P, 'strike', 0.1); k.cut(V, 'strike', 0.1); k.go(P, 90 + e * 30, 0.16, k.eIn); k.go(V, 90 - e * 30, 0.16, k.eIn); yield 0.09; k.tink(c, 16, 1.2); yield 0.08; k.play(P, 'kneel', 0.2); k.play(V, 'kneel', 0.2); cam.zf = 1; yield 0.95;      // and now it really is over, for one of them
    d = L.x < A.x ? -1 : 1; k.line(L.x - 18, -36, L.x + 18, -14, 3, 0.26); c.pow = Math.max(c.pow, 1.1); k.blow(c, 'launch', 44, 18, d); k.play(A, 'rise', 0.5); yield* k.settle(c, 0.7);
    st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Late Mirror, Feint over Guard: one goes out of the picture; the reflection has not heard of it
  add({ id: 'mirror_walkout', cell: 'F', acts: '7', who: 'x', len: 7.6, tags: ['blow:F'], end: false, fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, k0 = st.opts.k || 0, i, x = L.x;
    cam.fast = 2.4; cam.zf = 1.1; cam.hold = 90; k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'idle'); yield 0.6;
    if (!c.brief) {
      i = k.walk(A, 90 - d * 116); for (x = 0; x < 5; x++) { k.sfx('step', 1 - x * 0.07, 0.6 - x * 0.1); yield i / 5; }      // he simply walks away
      A.hidden = true; yield 0.7;
    } else A.hidden = true;
    for (i = 0; i < 3; i++) { jump(Math.min(1, k0 + 0.25 * (i + 1))); L.flip = !L.flip; k.play(L, 'guard', 0.12, 0, 1); k.sfx('guard_up', 1.1 - i * 0.12, 0.5); k.go(L, L.x + (i & 1 ? 1 : -1) * d * 5, 0.2); yield 0.05; dim(); yield 0.42 - i * 0.07; }      // now it walks past in the glass, late, and he turns with it
    cam.hold = L.x; cam.zf = 1.7; k.play(L, 'guard', 0.1, 1, 1); yield 0.62; d = L.flip ? -1 : 1;
    k.burst('shard', L.x - d * 30, -26, 14, d > 0 ? 0 : Math.PI, 1.6, 1.2); k.sfx('guard_break', 1.2); A.hidden = false; k.halt(A); A.x = A.px = L.x - d * 52; A.y = 0; A.flip = d < 0; k.cut(A, 'thrust', 0.09); A.trail = 0.16; k.go(A, L.x - d * 24, 0.09, k.eIn); yield 0.09;
    k.line(A.x, -26, L.x + d * 80, -27, 3, 0.22); c.pow = Math.max(c.pow, 1.1); k.blow(c, 'launch', 64, 20, d); cam.zf = 1; cam.hold = null; yield* k.settle(c, 0.7);
    st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- the Late Mirror, Feint against Feint: each steps out of the way of someone who is not there yet
  add({ id: 'mirror_early', cell: 'FF', acts: '7', who: 'x', len: 6.8, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, k0 = st.opts.k || 0, i, n = c.brief ? 1 : 3, C = ['spin', 'bow', 'leap'];
    cam.fast = 3; cam.zf = 0.95; cam.hold = 90; k.go(P, 90 - d * 44, 0.4, k.eIO); k.go(V, 90 + d * 44, 0.4, k.eIO); k.play(P, 'tell_F', 0.3, 0, 3); k.play(V, 'tell_F', 0.3, 0, 3); yield 0.7;
    for (i = 0; i < n; i++) {                  // they dodge; and only then the thrusts that they dodged
      k.play(P, C[i], 0.24); k.play(V, C[(i + 1) % 3], 0.24); if (i === 2) k.hop(P, P.x, 26, 0.34); if (i === 1) k.hop(V, V.x, 26, 0.34); k.sfx('whoosh_f', 1.2 - i * 0.1); yield 0.42;
      jump(Math.min(1, k0 + 0.3 * (i + 1))); k.line(90 + d * 60, -26 + i * 4, 90 - d * 70, -26 + i * 4, 2, 0.2); k.sfx('whoosh_s', 1.4); yield 0.08; dim(); yield 0.1; k.line(90 - d * 60, -34 + i * 5, 90 + d * 70, -34 + i * 5, 2, 0.2); yield 0.34;
    }
    k.vanish(P); k.vanish(V); yield 0.85; k.blink(P, 90 + d * 13); k.blink(V, 90 - d * 13); k.face(P); k.face(V); k.pose(P, 'thrust', 0); k.pose(V, 'thrust', 0); yield 0.1; k.cut(P, 'thrust', 0.06); k.cut(V, 'thrust', 0.06); yield 0.06; k.tink(c, 18, 1.5); k.fire(c); cam.zf = 1.6; yield 0.75;      // each at the other's throat, on the other's side
    k.apart(c, 30, 0.4); cam.zf = 0.95; cam.hold = null; yield 0.5; st.opts.k = k0;
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
