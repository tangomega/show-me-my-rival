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
  add({ id: 'thief_lights', cell: 'F', acts: '3', who: 'x', len: 7.6, tags: ['blow:F'], end: false, fn: function* (c, A, L, d) {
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
    for (i = c.brief ? 4 : 0; i < 6; i++) {
      t = 0.24 - i * 0.025; k.cut(L, ['strike', 'slash2', 'spin'][i % 3], t); L.trail = t; k.go(L, A.x + s * 32, t, k.eIn); yield t;
      A.flip = s < 0; k.play(A, i & 1 ? 'parry' : 'guard', 0.12, 0, 1); k.tink(c, 9 + i * 2, 0.7 + i * 0.12, H[i]); k.lune(L, i & 1, 26, 0); k.go(A, A.x - s * (4 + i), 0.1, k.eOut); if (i === 2 || i === 4) { jump(Math.min(1, k0 + 0.18 * i)); } yield 0.07; dim();
      if (i & 1) { k.ghost(L, 28, 0.24); s = -s; k.hop(L, A.x + s * 40, 34, 0.2); yield 0.2; k.face(L); } else { k.go(L, A.x + s * 44, 0.1); yield 0.1; }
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
    if (!c.brief) for (i = 0; i < 3; i++) { both(C[i], 0.4, 0, 3); out(46 - i * 6, 0.5); k.ring(P.x, 3, 30, 0.2, 0.9, 28, 2); k.ring(V.x, 3, 30, 0.2, 0.9, 28, 2); k.sfx('step', 1.2 - i * 0.1, 0.5); yield 0.72; }
    both('tell_S', 0.3, 1, 3); yield 0.4;
    k.cut(P, 'strike', 0.14); k.cut(V, 'strike', 0.14); out(-44, 0.24); yield 0.14; k.tink(c, 20, 1.4); k.silhouette(46); k.fire(c); yield 0.12;      // through each other
    jump(Math.min(1, k0 + 0.4)); yield 0.05; dim(); both('kneel', 0.3); yield 1.1; k.ring(m, 3, 150, 0.2, 1.6, 10, 3); k.sfx('bell_far', 1, 0.6); both('rise', 0.5); yield 0.6; k.face(P); k.face(V); k.apart(c, 4, 0.1); cam.zf = 0; cam.hold = null; yield 0.3;
    st.opts.k = k0;
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
