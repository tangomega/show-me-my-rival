// SHOW ME MY RIVAL - long scenes of the seventh fight that belong to the Toll (R.Scenes7, ART7.md). How a scene is written:
// src/scenes/scene7_places.js. The fact of this place: you stand inside a bell, and its clapper is a house that somebody lives in.
// So there are two forces here, and both are used by both of them alike:
//   toll(k, d, sec, pow)   the house swings to d in sec seconds and touches the bronze. It throws whoever stands
//   lawn(k)                the house hangs by its garden. Whoever is up there stands on the grass, and then the picture is his way up
// The house itself never takes a side. At each toll there is one more light in it.
(function (R) {
  'use strict';
  var PI = Math.PI, add = R.Scenes7.add, st = null, before = R.Places7;
  R.Places7 = function (stage) { if (before) before(stage); st = stage; };

  function sgn(x) { return x < 0 ? -1 : 1; }
  function light(x) { st.opts.k = Math.max(st.opts.k || 0, Math.min(1, x)); }
  function open(k) { k.bell.loud = 0; return st.opts.k || 0; }
  // the way the picture and the house were before. What was lit goes out behind the last blow
  function close(k, k0) { k.bell.loud = 1; k.tiltTo(0); st.opts.k = k0; st.each = null; }
  function* toll(k, d, sec, pow, lit) {
    k.bellTo(d, sec); yield sec;
    k.bell.fl = 1; if (lit !== undefined) light(lit); st.opts.flash = 1; k.toneRing(0.6 + pow * 0.4); k.shake(2 + pow * 2.5); k.kick(d * 3 * pow, 3 * pow); k.tiltTo(d * (3 + pow * 3)); k.sfx('toll', 1, 0.5 + pow * 0.3); k.hold(0.04 + pow * 0.05); yield 0.04; st.opts.flash = 0;
  }
  // thrown: off his feet, the way the sound goes
  function thrown(k, a, d, far, sec, h) { k.play(a, 'skid'); a.flip = d > 0; a.skid = sec; k.hop(a, a.x + d * far, h || 12, sec); a.land = 'land'; k.puff(a.x, -d * 60, true); }
  function boards(k, x, n) { k.burst('dust', x, -2, n, -PI / 2, 1.6, 2.4); k.puff(x - 8, -80, true); k.puff(x + 8, 80, true); }

  // Steel on steel while nothing is decided: whatever is drawn for it must not know who wins
  var EVEN = { W: null, L: null, o: { pm: 'S', rm: 'S' } };
  function even(c) { EVEN.W = st.p; EVEN.L = st.r; EVEN.pow = c.pow; return EVEN; }

  // ---------------------------------------------------------------- the garden
  var GRASS = -120;
  function over(k) { return k.bell.a * 14; }                        // how far the grass has swung aside
  // from the boards into the garden, while nothing can be seen; and back
  function lawn(k, A, L, d, on) {
    var q, i;
    for (i = 0; i < 2; i++) { q = i ? L : A; k.halt(q); q.over = on; q.airborne = false; q.trail = 0; q.free = on; q.y = on ? GRASS : 0; q.sx = i ? d * 27 : -d * 27; q.flip = i ? d > 0 : d < 0; if (on) q.x = q.px = 90 + q.sx; }
    st.flipY = on; k.wheel.mute = on; st.each = on ? function () { var j, w; for (j = 0; j < 2; j++) { w = j ? L : A; if (w.over) { w.y = GRASS + (w.up || 0); } } } : null;
  }
  function steel(k, c, n, big, x) { k.tink(even(c), n, big, GRASS + 27); k.ring(x === undefined ? (st.p.x + st.r.x) / 2 : x, GRASS + 27, 20 + 10 * big, 1, 0.18, 22, 3); }

  // ---------------------------------------------------------------- Strike over Feint: in front of the house
  add({ id: 'toll_lawn', cell: 'S', acts: '5', who: 'x', len: 7.3, tags: ['blow:S'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, m = 90, i, t, s, k0 = open(k), C = [['strike', 'strike'], ['slash2', 'spin'], ['spin', 'slash2'], ['strike', 'slash2']];
    cam.hold = m; cam.zf = 1; cam.fast = 4;
    if (!c.brief) {
      k.play(A, 'tell_S', 0.3, 0, 3); k.play(L, 'tell_S', 0.3, 0, 3); k.go(A, m - d * 40, 0.3, k.eIO); k.go(L, m + d * 40, 0.3, k.eIO); yield* toll(k, d, 0.45, 0.6);
      k.bellTo(0, 0.5); k.play(A, 'land', 0.12); k.play(L, 'land', 0.12); yield 0.14; k.play(A, 'leap', 0.14); k.play(L, 'leap', 0.14); boards(k, A.x, 6); boards(k, L.x, 6); A.trail = L.trail = 0.4;
      k.go(A, m - d * 24, 0.42); k.go(L, m + d * 24, 0.42); k.lift(A, -86, 0.42); k.lift(L, -86, 0.42); k.sfx('whoosh_f', 0.7); yield 0.3; k.play(A, 'flip', 0.2); k.play(L, 'flip', 0.2); yield 0.14;
    } else k.bellTo(0, 0.1);
    k.black(1); k.sfx('silence', 1); yield 0.13; k.bellTo(0, 0.01); lawn(k, A, L, d, true); k.play(A, 'crouchland'); k.play(L, 'crouchland'); light(k0 + 0.2); k.black(0); k.sfx('land', 0.7); k.shake(2); yield 0.85;      // they have landed. This is the ground now
    k.play(A, 'idle'); k.play(L, 'idle'); yield 0.45; s = d;
    for (i = c.brief ? 3 : 0; i < 4; i++) {
      t = 0.2 - i * 0.02; k.cut(A, C[i][0], t); k.cut(L, C[i][1], t); k.go(A, m - s * 25, t, k.eIn); k.go(L, m + s * 25, t, k.eIn); yield t; steel(k, c, 10 + i * 3, 0.9 + i * 0.15); if (i === 1) { light(k0 + 0.4); st.opts.flash = 1; } yield 0.06; st.opts.flash = 0;
      if (i === 1) { A.trail = L.trail = 0.2; k.go(A, m + s * 30, 0.18, k.eIO); k.go(L, m - s * 30, 0.18, k.eIO); yield 0.18; s = -s; A.flip = s < 0; L.flip = s > 0; yield 0.1; } else { k.play(A, 'skid'); k.play(L, 'skid'); k.go(A, m - s * 35, 0.2, k.eOut); k.go(L, m + s * 35, 0.2, k.eOut); yield 0.24 - i * 0.03; }
    }
    k.cut(A, 'strike', 0.13); k.cut(L, 'strike', 0.13); k.go(A, m - s * 25, 0.13, k.eIn); k.go(L, m + s * 25, 0.13, k.eIn); yield 0.13; steel(k, c, 18, 1.4); k.play(A, 'lock'); k.play(L, 'lock'); yield 0.3;
    for (i = 0; i < 3; i++) { t = (i & 1 ? -1 : 1) * s * 5; k.go(A, A.x + t, 0.16, k.eIO); k.go(L, L.x + t, 0.16, k.eIO); k.bellTo((i & 1 ? 1 : -1) * 0.25 * (i + 1), 0.2); yield 0.2; }      // their weight has set it swinging
    light(k0 + 0.6); k.bellTo(s, 0.26); yield 0.24; k.black(1); k.sfx('toll', 1, 0.8); yield 0.1; k.halt(A); k.halt(L);
    lawn(k, A, L, d, false); d = s; A.flip = d < 0; L.flip = d > 0; A.x = A.px = m - d * 26; L.x = L.px = m + d * 8; A.y = -104; L.y = -78; k.play(A, 'tell_S', 0.1, 2, 3); k.play(L, 'fall'); k.bell.fl = 1; k.black(0); k.toneRing(1); A.trail = L.trail = 0.4;      // and it throws them both back
    k.lift(L, 0, 0.3, k.eIn); k.lift(A, 0, 0.32, k.eIn); L.airborne = A.airborne = false; yield 0.2; k.cut(A, 'strike', 0.12); yield 0.12; A.y = L.y = 0; k.halt(A); k.halt(L); k.slash(A.x + d * 8, -30, 36, d > 0 ? 0.6 : PI - 0.6, d, 11, 1, 1);
    c.pow = Math.max(c.pow, 1.15); st.opts.k = k0; k.blow(c, 'slam', 40, 0, d); boards(k, L.x, 14); yield* k.settle(c, 0.6); close(k, k0);
  } });

  // ---------------------------------------------------------------- Strike over Feint: it throws them, and they use it
  add({ id: 'toll_thrown', cell: 'S', acts: '5', who: 'x', len: 7.2, tags: ['blow:S'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, m = 90, i, t, s = d, b = 1, k0 = open(k);
    cam.hold = m; cam.zf = 1; cam.fast = 4; k.play(A, 'tell_S', 0.3, 0, 3); k.play(L, 'tell_F', 0.3, 0, 3); k.go(A, m - d * 46, 0.35, k.eIO); k.go(L, m + d * 46, 0.35, k.eIO); k.bellTo(-b, 0.5); yield 0.55;
    for (i = c.brief ? 2 : 0; i < 3; i++) {                 // they meet under the house; it reaches the wall; it throws the two of them past each other
      t = 0.3 - i * 0.04; k.play(A, 'dash'); k.play(L, 'dash'); A.trail = L.trail = t; k.go(A, m - s * 21, t, k.eIn); k.go(L, m + s * 21, t, k.eIn); k.bellTo(b, t + 0.14); yield t - 0.1; k.cut(A, i === 1 ? 'spin' : 'strike', 0.1); k.cut(L, i === 1 ? 'slash2' : 'strike', 0.1); yield 0.1;
      k.tink(even(c), 12 + i * 3, 1 + i * 0.15, i === 1 ? -18 : -34); k.play(A, 'lock'); k.play(L, 'lock'); yield 0.1; yield* toll(k, b, 0.04, 0.6 + i * 0.3, k0 + 0.15 * (i + 1));
      k.play(A, 'flip', 0.42); k.play(L, 'flung'); A.trail = L.trail = 0.4; k.hop(A, m + s * 50, i & 1 ? 20 : 54, 0.44); k.hop(L, m - s * 50, i & 1 ? 54 : 20, 0.44); A.land = L.land = 'skid'; yield 0.45; A.skid = L.skid = 0.3; s = -s; A.flip = s < 0; L.flip = s > 0; k.go(A, m - s * 60, 0.22, k.eOut); k.go(L, m + s * 60, 0.22, k.eOut); b = -b; yield 0.34 - i * 0.06;
    }
    k.dark(0.35); k.play(A, 'tell_S', 0.3, 0, 3); k.play(L, 'tell_S', 0.3, 0, 3); k.bellTo(-s, 0.6); cam.fast = 1.6; cam.zf = 1.2; yield 0.75; k.dark(0); cam.fast = 8; cam.zf = 1;
    k.play(A, 'leap', 0.12); k.play(L, 'leap', 0.12); A.trail = L.trail = 0.4; k.go(A, m - s * 16, 0.3); k.go(L, m + s * 16, 0.3); k.lift(A, -52, 0.28); k.lift(L, -52, 0.28); k.bellTo(s, 0.4); yield 0.2; k.cut(A, 'slash2', 0.1); k.cut(L, 'slash2', 0.1); yield 0.1; k.tink(even(c), 18, 1.4); yield 0.04;
    yield* toll(k, s, 0.06, 1.2, k0 + 0.6); d = s; k.play(L, 'fall'); L.white = 30; k.go(L, L.x + d * 14, 0.2); k.lift(L, 0, 0.24, k.eIn); L.airborne = false; k.play(A, 'spin', 0.16); k.go(A, L.mx1 - d * 28, 0.24, k.eIO); k.lift(A, -30, 0.1); yield 0.12; k.cut(A, 'strike', 0.12); k.lift(A, 0, 0.12, k.eIn); A.airborne = false; yield 0.12;
    A.y = L.y = 0; k.halt(A); k.halt(L); k.lune(A, 0, 38, 1); c.pow = Math.max(c.pow, 1.15); st.opts.k = k0; k.blow(c, 'slam', 46, 0, d); boards(k, L.x, 14); yield* k.settle(c, 0.6); close(k, k0);
  } });

  // ---------------------------------------------------------------- Guard over Strike: he hits with the house behind him
  add({ id: 'toll_smith', cell: 'G', acts: '5', who: 'x', len: 8, tags: ['blow:G'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, x = 90, i, s = d, k0 = open(k);
    cam.hold = x; cam.zf = 1; cam.fast = 4; k.play(A, 'guard', 0.3, 0, 1); k.go(A, x, 0.35, k.eIO); k.play(L, 'tell_S', 0.3, 0, 3); k.go(L, x + d * 58, 0.35, k.eIO); k.bellTo(s, 0.5); yield 0.55;
    for (i = c.brief ? 2 : 0; i < 3; i++) {                 // up to the house, off its roof, and down with the toll
      k.play(L, 'leap', 0.12); L.trail = 0.6; boards(k, L.x, 5); k.go(L, x + s * 26, 0.24, k.eOut); k.lift(L, -58, 0.24); k.sfx('whoosh_f', 0.8 + i * 0.1); yield 0.24; k.pose(L, 'land', 1); L.y = -58; k.spark(L.x, -84, 6, PI / 2, 2, 140); k.sfx('step', 0.7); k.bellTo(s * 0.8, 0.06); yield 0.1;
      k.play(L, 'tell_S', 0.06, 2, 3); k.bellTo(-s, 0.26); k.go(L, x + s * 24, 0.16, k.eIn); k.lift(L, 0, 0.16, k.eIn); L.airborne = false; k.cut(L, i === 1 ? 'spin' : 'strike', 0.15); A.flip = s < 0; k.play(A, 'guard', 0.1, 0, 1); yield 0.16; L.y = 0; k.halt(L);
      k.play(A, i ? 'sinking' : 'parry', 0.2); k.tink(even(c), 16 + i * 4, 1.2 + i * 0.2, -36 + i * 5); k.scar(A.x - 14, 28, s); boards(k, A.x, 10 + i * 4); k.go(A, A.x - s * 7, 0.12, k.eOut); yield 0.06; yield* toll(k, -s, 0.05, 0.7 + i * 0.25, k0 + 0.15 * (i + 1));
      thrown(k, L, s, 30, 0.3, 18); k.go(A, x, 0.4, k.eIO); if (i < 2) { yield 0.28; k.play(L, 'dash'); k.hop(L, x - s * 58, 44, 0.36); L.trail = 0.3; yield 0.2; s = -s; k.play(A, 'guard', 0.2, 0, 1); A.flip = s < 0; yield 0.2; k.face(L); } else yield 0.34;
    }
    k.play(A, 'kneel', 0.3); k.dark(0.45); cam.fast = 1.6; cam.zf = 1.2; k.play(L, 'tell_S', 0.5, 0, 3); k.bellTo(s, 0.7); yield 0.95; k.dark(0); cam.fast = 8; cam.zf = 1;                                                           // he is on one knee. The house is all the way back
    k.play(L, 'leap', 0.12); L.trail = 0.6; k.go(L, x + s * 26, 0.22); k.lift(L, -66, 0.22); yield 0.22; k.bellTo(-s * 0.2, 0.2); k.go(L, x + s * 24, 0.15, k.eIn); k.lift(L, 0, 0.15, k.eIn); L.airborne = false; k.cut(L, 'strike', 0.14); k.play(A, 'guard', 0.1, 0, 1); A.flip = s < 0; yield 0.15; L.y = 0; k.halt(L);
    k.play(A, 'parry', 0.14); k.tink(even(c), 26, 1.9, -36); boards(k, x, 16); yield 0.12; k.play(L, 'stagger', 0.2, 0, 2); yield 0.1; k.cut(A, 'slash2', 0.08); yield 0.08; k.lune(A, 1, 36, 1); L.white = 30; k.sfx('hit', 1, 0.7); k.hold(0.06); k.play(L, 'launch', 0.2); L.trail = 0.4; k.lift(L, -60, 0.15); k.go(L, L.x + s * 12, 0.15); yield 0.14;      // up again, but not by his own will
    yield* toll(k, -s, 0.02, 1.3, k0 + 0.6); k.spark(L.x, -78, 16, PI / 2, 3, 240); k.play(L, 'slam', 0.2); k.lift(L, 0, 0.12, k.eIn); L.airborne = false; yield 0.11; L.y = 0; k.halt(L); c.pow = Math.max(c.pow, 1.15); st.opts.k = k0; k.blow(c, 'slam', 30, 0, s); boards(k, L.x, 14); yield* k.settle(c, 0.6); close(k, k0);
  } });

  // ---------------------------------------------------------------- Guard over Strike: he only moves when it tolls. One toll does not come
  add({ id: 'toll_missing', cell: 'G', acts: '5', who: 'x', len: 7.7, tags: ['blow:G'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, x = 90, i, b = d, s = d, k0 = open(k), H = [-34, -14, -30], C = ['strike', 'slash2', 'spin'];
    cam.hold = x; cam.zf = 1.05; cam.fast = 3; k.play(A, 'guard', 0.3, 0, 1); k.go(A, x, 0.35, k.eIO); k.play(L, 'idle'); k.go(L, x + d * 58, 0.35, k.eIO); k.bellTo(-b, 0.5); yield 0.55;
    for (i = c.brief ? 2 : 0; i < 3; i++) {                 // the whole swing he stands there like a thing. Then, in the sound, he is here
      k.pose(L, 'tell_S', 3); k.bellTo(b, 0.62 - i * 0.06); yield 0.5 - i * 0.06; k.play(L, 'dash'); L.trail = 0.14; k.go(L, x + s * 40, 0.12, k.eIn); k.cut(L, C[i], 0.12); A.flip = s < 0; k.play(A, i === 1 ? 'low' : 'guard', 0.08, 0, 1); yield 0.12;
      k.tink(even(c), 13 + i * 4, 1.1 + i * 0.2, H[i]); k.play(A, 'parry', 0.12); yield* toll(k, b, 0.01, 0.7 + i * 0.3, k0 + 0.12 * (i + 1)); k.go(A, x - s * 12, 0.16, k.eOut); A.skid = 0.2; L.trail = 0.3; k.play(L, 'dash'); k.hop(L, x - s * 58, i === 1 ? 40 : 10, 0.24); yield 0.26; k.halt(L); L.y = 0; L.airborne = false; s = -s; b = -b; L.flip = s > 0; k.pose(L, 'idle', 0); k.play(A, 'guard', 0.2, 0, 1); k.go(A, x, 0.2, k.eIO); yield 0.1; A.flip = s < 0; yield 0.14;
    }
    k.pose(L, 'tell_S', 3); k.play(A, 'guard', 0.2, 0, 1); k.dark(0.35); cam.fast = 1.4; cam.zf = 1.3; k.bellTo(b * 0.86, 0.55); yield 0.6; k.sfx('silence', 1); st.each = function () { k.bell.a = b * 0.86; k.bell.v = 0; };      // it stops, a hand's breadth from the wall
    yield 0.35; k.play(L, 'dash'); k.go(L, x + s * 44, 0.12, k.eIn); L.trail = 0.14; yield 0.12; k.play(L, 'tell_S', 0.1, 2, 3); L.skid = 0.2; k.go(L, x + s * 38, 0.3, k.eOut); light(k0 + 0.6); k.sfx('tick', 0.6); yield 0.75;                           // he has come out, and there was no sound to come out in
    k.dark(0); cam.fast = 9; k.cut(L, 'strike', 0.12); k.go(L, x + s * 32, 0.12, k.eIn); yield 0.12; k.play(A, 'parry', 0.12); k.tink(even(c), 24, 1.7, -36); yield 0.12; k.play(L, 'stagger', 0.24, 0, 2); k.go(L, L.x + s * 8, 0.12); yield 0.13;
    st.each = null; k.bell.fl = 1; k.bellTo(b, 0.05); k.cut(A, 'strike', 0.08); A.trail = 0.1; k.go(A, L.mx1 - s * 30, 0.08, k.eIn); yield 0.08; k.lune(A, 0, 38, 1); k.toneRing(1); k.sfx('toll', 1, 0.9); c.pow = Math.max(c.pow, 1.15); st.opts.k = k0; k.blow(c, 'launch', 58, 26, s); k.tiltTo(s * 6); cam.zf = 1; yield* k.settle(c, 0.6); close(k, k0);      // now
  } });

  // ---------------------------------------------------------------- Feint over Guard: he goes by with the house. And by. And the house goes by
  add({ id: 'toll_rider', cell: 'F', acts: '5', who: 'x', len: 6.5, tags: ['blow:F'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, x = 90, i, b = -d, k0 = open(k);
    cam.hold = x; cam.zf = 1; cam.fast = 4; k.play(L, 'guard', 0.3, 0, 1); k.go(L, x, 0.35, k.eIO); k.play(A, 'tell_F', 0.3, 0, 3); k.go(A, x - d * 48, 0.35, k.eIO); k.bellTo(b, 0.5); yield 0.55;
    k.play(A, 'leap', 0.12); A.trail = 0.4; boards(k, A.x, 5); k.go(A, x + b * 23, 0.26); k.lift(A, -46, 0.26); k.sfx('whoosh_f', 0.8); yield 0.26; k.halt(A); k.play(A, 'air'); A.free = true; A.airborne = false; k.spark(A.x, -84, 6, PI / 2, 2, 140); k.sfx('step', 1.2);
    st.each = function () { var w = k.bell.a; A.x = A.px = x + w * 23 * 1.5; A.y = -40 - (1 - Math.abs(w)) * 6; };      // he hangs from the ridge of the roof
    for (i = c.brief ? 2 : 0; i < 3; i++) {
      k.play(A, 'air'); A.flip = b > 0; k.bellTo(-b, 0.56 - i * 0.08); yield 0.26 - i * 0.04; L.flip = b > 0; if (i) { k.cut(A, 'slash2', 0.06); yield 0.06; k.play(L, 'parry', 0.12); k.tink(even(c), 10 + i * 4, 0.9 + i * 0.2, -46); } else k.play(L, 'sway', 0.2, 0, 1); yield 0.24 - i * 0.05; b = -b; L.flip = b < 0; k.play(L, 'guard', 0.12, 0, 1);
      yield* toll(k, b, 0.06, 0.6 + i * 0.2, k0 + 0.12 * (i + 1)); k.go(L, x - b * 9, 0.2, k.eOut); L.skid = 0.2; yield 0.24; k.go(L, x, 0.3, k.eIO);
    }
    k.dark(0.4); cam.fast = 1.6; cam.zf = 1.15; k.bellTo(-b, 0.9); yield 0.42; st.each = null; A.hidden = true; A.y = 0; k.vanish(A); L.flip = b > 0; k.play(L, 'guard', 0.2, 0, 1); yield 0.55;                    // it comes by once more, and nobody is on it
    light(k0 + 0.6); k.sfx('tick', 0.5); k.bellTo(b * 0.3, 1.1); yield 0.6; d = L.flip ? -1 : 1; A.hidden = false; A.x = A.px = x - d * 44; A.y = 0; A.flip = d < 0; k.pose(A, 'idle', 0); k.sfx('step', 1.1, 0.7); yield 0.5;      // the guard looks up. He stands behind it, on his own two feet
    k.dark(0); cam.fast = 9; A.free = false; k.cut(A, 'thrust', 0.09); A.trail = 0.12; k.go(A, x - d * 26, 0.09, k.eIn); yield 0.09; k.line(A.x, -24, x + d * 80, -25, 3, 0.22); c.pow = Math.max(c.pow, 1.1); st.opts.k = k0; k.blow(c, 'launch', 58, 22, d); k.bell.fl = 1; k.toneRing(1); k.tiltTo(d * 5); cam.zf = 1; yield* k.settle(c, 0.6); close(k, k0);
  } });

  // ---------------------------------------------------------------- Feint over Guard: a guard stands on the ground. The ground tips, and then there is none
  add({ id: 'toll_ground', cell: 'F', acts: '5', who: 'x', len: 6.1, tags: ['blow:F'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, x = 90, i, s = d, k0 = open(k), t;
    cam.hold = x; cam.zf = 1.05; cam.fast = 4; k.play(L, 'guard', 0.3, 0, 1); k.go(L, x, 0.35, k.eIO); k.play(A, 'tell_F', 0.3, 0, 3); k.go(A, x - d * 60, 0.35, k.eIO); k.bellTo(-s, 0.5); yield 0.55;
    for (i = c.brief ? 2 : 0; i < 3; i++) {                 // the boards tip; he lets himself slide the whole length of them, under the guard
      t = 0.46 - i * 0.05; k.tiltTo(s * 7); k.bellTo(s, t + 0.06); k.play(A, 'skid'); A.flip = s < 0; A.skid = t; A.trail = t; k.go(A, x + s * 62, t, k.eIn); L.flip = s > 0; k.play(L, 'guard', 0.1, 0, 1); k.go(L, x + s * 6, t); yield t * 0.62; k.cut(A, i === 1 ? 'low' : 'slash2', 0.06); yield 0.06;
      k.play(L, i === 1 ? 'low' : 'parry', 0.12); k.tink(even(c), 11 + i * 3, 1 + i * 0.15, -12); k.spark(x, -2, 8, -PI / 2, 1.4, 200); yield t * 0.38 - 0.02; yield* toll(k, s, 0.02, 0.6 + i * 0.25, k0 + 0.12 * (i + 1)); L.flip = s < 0; k.play(L, 'guard', 0.12, 0, 1); A.flip = s > 0; k.play(A, 'land', 0.16); k.go(L, x, 0.24, k.eIO); s = -s; yield 0.24 - i * 0.04;
    }
    k.play(A, 'tell_F', 0.3, 0, 3); k.play(L, 'guard', 0.3, 0, 1); k.dark(0.4); cam.fast = 1.6; cam.zf = 1.25; k.bellTo(-s, 0.6); k.tiltTo(0); yield 1.1; k.dark(0); cam.fast = 8; cam.zf = 1.05; k.bellTo(s, 0.3); yield 0.24;
    k.bell.fl = 1; light(k0 + 0.6); k.toneRing(1); k.sfx('toll', 1, 1); k.shake(6); k.kick(0, -7); k.hold(0.1); for (i = -2; i < 3; i++) boards(k, x + i * 34, 5);                                                     // the loudest one. It takes the floor away from under both
    k.play(L, 'launch', 0.4, 0, 2); k.lift(L, -30, 0.24); k.play(A, 'air'); k.lift(A, -24, 0.2); k.go(A, x - s * 48, 0.2); k.ts(0.5); yield 0.16; k.ts(1);
    L.free = true; A.trail = 0.3; k.play(A, 'spin', 0.14); k.go(A, x + s * 4, 0.14, k.eIn); k.lift(A, -4, 0.14); yield 0.14; d = s; A.flip = d < 0; k.cut(A, 'slash2', 0.08); k.go(A, L.x - d * 24, 0.08); yield 0.08; A.y = 0; k.halt(A); A.airborne = false; L.free = false; k.lune(A, 1, 40, 1);
    c.pow = Math.max(c.pow, 1.15); st.opts.k = k0; k.blow(c, 'launch', 54, 40, d); k.tiltTo(d * 6); cam.zf = 1; yield* k.settle(c, 0.65); close(k, k0);
  } });

  // ---------------------------------------------------------------- Strike against Strike: they strike when it strikes
  add({ id: 'toll_hours', cell: 'SS', acts: '5', who: 'x', len: 9.3, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, m = 90, b = 1, k0 = open(k);
    function far(x, t) { k.go(P, m - d * x, t, k.eIO); k.go(V, m + d * x, t, k.eIO); }
    function up() { k.play(P, 'tell_S', 0.12, 1, 3); k.play(V, 'tell_S', 0.12, 1, 3); }
    function meet(p, v, t, x) { k.cut(P, p, t); k.cut(V, v, t); P.trail = V.trail = 0.14; k.go(P, m - d * x, t, k.eIn); k.go(V, m + d * x, t, k.eIn); }
    function sound(i, pow) { k.bell.fl = 1; k.toneRing(0.5 + pow * 0.4); k.sfx('toll', 1 + i * 0.05, 0.4 + pow * 0.3); light(k0 + 0.1 * (i + 1)); k.tiltTo(b * (3 + pow * 3)); k.shake(1 + pow * 2); }
    function* both(i, t, p, v, y) { k.bellTo(b, t); yield t - 0.12; meet(p, v, 0.12, 21); yield 0.12; k.tink(even(c), 10 + i * 3, 0.8 + i * 0.14, y); sound(i, i * 0.2); yield 0.05; k.play(P, 'skid'); k.play(V, 'skid'); far(44, 0.14); yield 0.16; b = -b; up(); }
    cam.hold = m; cam.zf = 1.05; cam.fast = 4; k.play(P, 'tell_S', 0.3, 0, 3); k.play(V, 'tell_S', 0.3, 0, 3); far(40, 0.35); k.bellTo(-b, 0.5); yield 0.55;
    if (!c.brief) {
      yield* both(0, 0.52, 'strike', 'strike', -36); yield* both(1, 0.46, 'slash2', 'spin', -16);                    // one, and two: they strike when it strikes
      k.bellTo(b, 0.42); yield 0.26; k.play(P, 'dash'); k.play(V, 'dash'); P.trail = V.trail = 0.3; k.cut(P, 'low', 0.14); k.cut(V, 'spin', 0.14); k.go(P, m + d * 40, 0.24, k.eIO); k.go(V, m - d * 40, 0.24, k.eIO); k.sfx('whoosh_s', 0.9); yield 0.16;
      sound(2, 0.5); yield 0.1; P.flip = d > 0; V.flip = d < 0; k.play(P, 'skid'); k.play(V, 'skid'); k.puff(P.x, 0, d > 0); k.puff(V.x, 0, d < 0); yield 0.32; P.flip = !P.flip; V.flip = !V.flip; k.play(P, 'land', 0.2); k.play(V, 'land', 0.2); yield 0.3; d = -d; b = -b; up(); yield 0.16;      // three: only the house has struck. Both have hit nothing
      k.bellTo(b, 0.5); yield 0.14; meet('strike', 'strike', 0.12, 21); yield 0.12; k.tink(even(c), 18, 1.2, -34); k.play(P, 'lock'); k.play(V, 'lock'); cam.zf = 1.2; yield 0.24; sound(3, 0.9); k.hold(0.06); yield 0.05;                                                  // four finds them blade on blade, and goes through both of them
      for (var i = 0; i < 9; i++) { k.go(P, m - d * 21 + (i & 1 ? 1.5 : -1.5), 0.05); k.go(V, m + d * 21 + (i & 1 ? 1.5 : -1.5), 0.05); if (i % 3 === 0) k.spark(m, -34, 5, -PI / 2, 2.4, 120); yield 0.05; }
      cam.zf = 1.05; k.play(P, 'skid'); k.play(V, 'skid'); far(46, 0.2); yield 0.24; b = -b; up(); k.bellTo(b * 0.3, 0.5); yield 0.22;
      meet('slash2', 'strike', 0.1, 21); yield 0.1; k.tink(even(c), 16, 1.2, -22); far(26, 0.1); yield 0.14; k.pose(P, 'idle', 0); k.pose(V, 'idle', 0); k.sfx('silence', 1); k.bellTo(b * 0.8, 0.6); yield 0.6;                                                              // five: they could not wait. It takes its time
      k.bellTo(b, 0.05); yield 0.05; sound(4, 1.2); k.kick(0, -5); P.skid = V.skid = 0.3; k.play(P, 'skid'); k.play(V, 'skid'); far(48, 0.24); yield 0.34; b = -b; up();
    }
    yield* both(5, 0.3, 'spin', 'spin', -30);
    k.dark(0.5); cam.fast = 1.6; cam.zf = 1.3; k.bellTo(b, 0.7); far(54, 0.6); yield 0.65; k.dark(0); cam.fast = 9; cam.zf = 1; k.bellTo(-b, 0.24); k.play(P, 'dash'); k.play(V, 'dash'); P.trail = V.trail = 0.3; k.go(P, m - d * 21, 0.24, k.eIn); k.go(V, m + d * 21, 0.24, k.eIn); yield 0.12; k.cut(P, 'strike', 0.12); k.cut(V, 'strike', 0.12); yield 0.12;
    k.tink(even(c), 26, 1.8, -34); k.hit.peak('lock'); k.bell.fl = 1; k.toneRing(1); k.sfx('toll', 1, 1); st.opts.k = k0; k.fire(c); boards(k, m, 16); yield 0.1; k.play(P, 'launch', 0.3); k.play(V, 'launch', 0.3); k.hop(P, m - d * 56, 34, 0.42); k.hop(V, m + d * 56, 34, 0.42); P.land = V.land = 'crouchland'; k.tiltTo(-b * 6); yield 0.5; if (c.rup) k.apart(c, 14, 0.2); cam.hold = null; cam.zf = 0; yield 0.45; close(k, k0);
  } });

  // ---------------------------------------------------------------- Guard against Guard: they are in somebody's garden
  // Its windows by night (place7_5.js, house: the room is 20 to 7 left of the middle, the hall 9 to 20 right of it, both 6 to 17 up).
  // HOME.on: a lamp in one of the two, HOME.l and HOME.w: where it begins, how wide it is; HOME.x: how far somebody has come to it, 0 .. 1
  var HOME = { on: false, x: 0, l: 9, w: 11 }, SHADE = ['  ###  ', ' ##### ', ' ##### ', '  ###  ', ' ##### ', '#######', '#######', '#######', '#######'];
  function windows(g, ox, fy) {
    var x, y, a, X = Math.round(90 - ox * 0.27), Y = Math.round(fy + GRASS), Q = R.Pal.R7, C = R.Pal.hex;
    function b(x, y, w, h, c) { g.fillStyle = C[c]; g.fillRect(X + x, Y + y, w, h); }
    b(-20, 6, 13, 11, Q.steel[1]); b(9, 6, 11, 11, Q.steel[1]);
    if (!HOME.on) return; b(HOME.l, 6, HOME.w, 11, Q.gold[4]); b(HOME.l - 1, 0, HOME.w + 2, 2, Q.gold[4]); a = Math.round(HOME.w - HOME.x * (HOME.w + 7) / 2);                // and it falls on the grass
    if (HOME.x > 0) for (y = 0; y < 9; y++) for (x = 0; x < 7; x++) if (SHADE[y][x] === '#' && a + x >= 0 && a + x < HOME.w) b(HOME.l + a + x, 14 - y, 1, 1, Q.wood[1]);
  }
  add({ id: 'toll_home', cell: 'GG', acts: '5', who: 'x', len: 9.4, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, m = 90, i, t, k0 = open(k);
    function far(x, sec) { k.go(P, m - d * x, sec, k.eIO); k.go(V, m + d * x, sec, k.eIO); }
    function lamp(on) { HOME.on = on; k.dark(on ? 0 : 0.4); k.sfx('tick', on ? 0.7 : 0.5); }
    function still(a, f) { k.pose(a, 'bow', f); }
    cam.hold = m; cam.zf = 1; cam.fast = 4; k.play(P, 'guard', 0.3, 0, 1); k.play(V, 'guard', 0.3, 0, 1); far(26, 0.35); yield 0.4; k.tink(even(c), 8, 0.8, -34);
    if (!c.brief) { yield 0.1; k.bellTo(0, 0.4); k.play(P, 'leap', 0.12); k.play(V, 'leap', 0.12); P.trail = V.trail = 0.4; boards(k, P.x, 6); boards(k, V.x, 6); far(32, 0.3); k.lift(P, -92, 0.32); k.lift(V, -92, 0.32); k.sfx('whoosh_f', 0.7); yield 0.28; } else k.bellTo(0, 0.1);
    k.black(1); k.sfx('silence', 1); yield 0.14; k.bellTo(0, 0.01); lawn(k, P, V, d, true); t = st.each; st.each = function (dt) { t(dt); k.bell.a = k.bell.v = 0; }; st.behind = windows; HOME.on = false; HOME.x = 0; HOME.l = d > 0 ? -20 : 9; HOME.w = d > 0 ? 13 : 11; st.opts.k = 0.05; far(28, 0.01); k.dark(0.4); k.play(P, 'crouchland', 0.4); k.play(V, 'crouchland', 0.4); k.black(0); k.sfx('land', 0.7); k.shake(2); yield 0.55;      // it is night up here. Nobody is awake
    for (i = c.brief ? 2 : 0; i < 3; i++) {
      k.cut(i & 1 ? P : V, i === 2 ? 'spin' : 'strike', 0.16); k.play(i & 1 ? V : P, 'guard', 0.12, 0, 1); far(25, 0.16); yield 0.16; k.play(i & 1 ? V : P, 'parry', 0.12); steel(k, c, 9 + i * 3, 0.8 + i * 0.2); yield 0.08; if (i < 2) { far(33, 0.16); yield 0.2; }
    }
    k.play(P, 'lock'); k.play(V, 'lock'); yield 0.2; lamp(true); k.go(P, P.x - d * 3, 0.3, k.eOut); k.go(V, V.x + d * 3, 0.3, k.eOut); yield 0.4;                                          // somebody has put on a light
    k.play(P, 'sheathe', 0.3); k.play(V, 'sheathe', 0.3); yield 0.32;
    P.flip = d > 0; V.flip = d < 0; k.play(P, 'idle'); k.play(V, 'idle'); for (i = 1; i < 4; i++) { far(25 + i * 5, 0.14); k.sfx('step', 1.5, 0.25); yield 0.2; }                      // round the corner on their toes, one to each side, their backs to the wall
    still(P, 0); still(V, 0); yield 0.1; for (i = 0; i < 9; i++) { HOME.x = (i + 1) / 9; if (i % 4 === 0) k.sfx('step', 0.7, 0.3); if (i === 4) still(P, 1); if (i === 7) still(V, 1); yield 0.06; }      // each goes a little lower as it comes
    yield 0.2; V.flip = !V.flip; k.go(V, V.x - d * 4, 0.2, k.eOut); yield 0.26; P.flip = !P.flip; yield 0.16; V.flip = !V.flip; k.go(V, V.x + d * 4, 0.14, k.eIn); P.flip = !P.flip; yield 0.2;                                                                        // he has to look. No
    for (i = 8; i >= 0; i--) { HOME.x = i / 9; yield 0.045; } yield 0.12; lamp(false); still(P, 0); still(V, 0); yield 0.3;
    P.flip = d < 0; V.flip = d > 0; k.cut(P, 'slash2', 0.09); k.cut(V, 'slash2', 0.09); far(25, 0.09); yield 0.09; steel(k, c, 20, 1.6); k.hold(0.05); yield 0.1; k.play(P, 'lock'); k.play(V, 'lock'); yield 0.22;      // at once
    lamp(true); yield 0.35; k.bellTo(d, 0.3); yield 0.1; k.black(1); k.sfx('toll', 1, 0.9); yield 0.1; k.halt(P); k.halt(V); st.behind = null; lawn(k, P, V, d, false); st.opts.k = k0; P.x = P.px = m - d * 24; V.x = V.px = m + d * 24; P.y = V.y = -84; k.play(P, 'fall'); k.play(V, 'fall'); k.bell.fl = 1; k.black(0); k.toneRing(1);      // that was too loud. They are shown out
    P.trail = V.trail = 0.3; k.lift(P, 0, 0.26, k.eIn); k.lift(V, 0, 0.26, k.eIn); yield 0.26; P.y = V.y = 0; k.halt(P); k.halt(V); P.airborne = V.airborne = false; k.play(P, 'guard', 0.1, 1, 1); k.play(V, 'guard', 0.1, 1, 1); boards(k, m, 14); k.tink(even(c), 18, 1.5, -32); k.fire(c); yield 0.06; k.apart(c, 34, 0.4); k.tiltTo(-d * 5); cam.hold = null; cam.zf = 0; yield 0.5; close(k, k0);
  } });

  // ---------------------------------------------------------------- Guard against Guard: it moves them. They walk back
  add({ id: 'toll_stubborn', cell: 'GG', acts: '5', who: 'x', len: 8.2, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, m = 90, i, j, far, b = 1, k0 = open(k);
    function step(x, sec) { k.go(P, m - d * x, sec, k.eIO); k.go(V, m + d * x, sec, k.eIO); }
    cam.hold = m; cam.zf = 1.05; cam.fast = 3; k.play(P, 'guard', 0.3, 0, 1); k.play(V, 'guard', 0.3, 0, 1); step(18, 0.4); k.bellTo(-b, 0.6); yield 0.45; k.tink(even(c), 4, 0.4, -34); yield 0.2;
    for (i = c.brief ? 2 : 1; i < 3; i++) {
      yield* toll(k, b, 0.3, 0.6 + i * 0.35, k0 + 0.15 * (i + 1)); far = 20 + i * 11; k.play(P, 'skid'); k.play(V, 'skid'); P.flip = d < 0; V.flip = d > 0; P.skid = V.skid = 0.5; P.trail = V.trail = 0.2; step(18 + far, 0.34); k.scar(m - d * (18 + far) - 10, 20, -d); k.scar(m + d * (18 + far) - 10, 20, d); for (j = -1; j < 2; j++) boards(k, m + j * 40, 3 + i * 2); yield 0.42;
      k.play(P, 'guard', 0.3, 0, 1); k.play(V, 'guard', 0.3, 0, 1); b = -b; k.bellTo(b * 0.4, 0.7); for (j = 1; j < 4; j++) { step(18 + far * (1 - j / 3), 0.16); k.puff(P.x, 0, false); k.puff(V.x, 0, false); k.sfx('step', 0.6 + i * 0.1, 0.5); yield 0.2 - i * 0.02; } k.tink(even(c), 5 + i * 3, 0.5 + i * 0.25, -34); k.kick(0, 2); yield 0.12; b = -b; k.bellTo(-b, 0.2); yield 0.16; b = -b;      // and blade to blade again
      b = -b;
    }
    k.dark(0.45); cam.fast = 1.5; cam.zf = 1.4; k.play(P, 'lock'); k.play(V, 'lock'); k.bellTo(0, 0.8); yield 0.7; k.sfx('silence', 1); light(k0 + 0.6); yield 0.3;                                 // it gives up first: it hangs straight down, and somebody in there puts on another light
    k.dark(0); cam.fast = 9; cam.zf = 1; k.play(P, 'parry', 0.12); k.play(V, 'parry', 0.12); k.tink(even(c), 16, 1.4, -30); st.opts.k = k0; k.fire(c); yield 0.06; k.apart(c, 34, 0.44); cam.hold = null; cam.zf = 0; yield 0.5; close(k, k0);
  } });

  // ---------------------------------------------------------------- Feint against Feint: each has gone where the other would not look
  add({ id: 'toll_visitors', cell: 'FF', acts: '5', who: 'x', len: 6.8, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, m = 90, i, k0 = open(k);
    cam.hold = m; cam.zf = 1; cam.fast = 4; k.play(P, 'tell_F', 0.3, 0, 3); k.play(V, 'tell_F', 0.3, 0, 3); k.go(P, m - d * 46, 0.35, k.eIO); k.go(V, m + d * 46, 0.35, k.eIO); k.bellTo(d, 0.5); yield 0.55;
    if (!c.brief) { yield* toll(k, -d, 0.4, 0.8); k.play(P, 'leap', 0.12); k.play(V, 'leap', 0.12); P.trail = V.trail = 0.4; boards(k, P.x, 6); boards(k, V.x, 6); k.go(P, m - d * 30, 0.3); k.go(V, m + d * 30, 0.3); k.lift(P, -92, 0.32); k.lift(V, -92, 0.32); k.bellTo(0, 0.4); k.sfx('whoosh_f', 0.7); yield 0.28; }
    k.black(1); k.sfx('silence', 1); yield 0.14; k.bellTo(0, 0.01); lawn(k, P, V, d, true); P.flip = d > 0; V.flip = d < 0; k.play(P, 'crouchland'); k.play(V, 'crouchland'); light(k0 + 0.25); k.black(0); k.sfx('land', 0.7, 0.6); yield 0.95;      // both have landed in the garden, back to back, each sure of being alone
    k.play(P, 'tell_F', 0.3, 0, 3); k.play(V, 'tell_F', 0.3, 0, 3); k.go(P, m - d * 17, 0.6, k.eIO); k.go(V, m + d * 17, 0.6, k.eIO); yield 0.62; k.sfx('tick', 0.6); light(k0 + 0.45); st.opts.flash = 1; yield 0.05; st.opts.flash = 0; yield 0.42;                              // backwards, one step, and one more. A window lights
    P.flip = !P.flip; V.flip = !V.flip; k.play(P, 'idle'); k.play(V, 'idle'); yield 0.34;                                                                                                                     // oh
    for (i = c.brief ? 1 : 0; i < 3; i++) { k.cut(P, i & 1 ? 'slash2' : 'thrust', 0.1); k.cut(V, i & 1 ? 'thrust' : 'slash2', 0.1); k.go(P, m - d * 21, 0.1, k.eIn); k.go(V, m + d * 21, 0.1, k.eIn); yield 0.1; steel(k, c, 8 + i * 4, 0.8 + i * 0.25); yield 0.05; k.go(P, m - d * (29 + i * 2), 0.1, k.eOut); k.go(V, m + d * (29 + i * 2), 0.1, k.eOut); yield 0.12; }
    k.play(P, 'tell_F', 0.16, 0, 3); k.play(V, 'tell_F', 0.16, 0, 3); k.bellTo(-d, 0.42); yield 0.36; k.black(1); k.sfx('toll', 1, 0.8); yield 0.1; k.halt(P); k.halt(V); lawn(k, P, V, d, false); P.x = P.px = m - d * 20; V.x = V.px = m + d * 20; P.y = V.y = -80; k.play(P, 'fall'); k.play(V, 'fall'); k.bell.fl = 1; k.black(0); k.toneRing(1); light(k0 + 0.6);
    P.trail = V.trail = 0.3; k.lift(P, -20, 0.2, k.eIn); k.lift(V, -20, 0.2, k.eIn); k.cut(P, 'spin', 0.2); k.cut(V, 'spin', 0.2); yield 0.2; k.tink(even(c), 18, 1.5, -48); st.opts.k = k0; k.fire(c); yield 0.04; k.play(P, 'flip', 0.3); k.play(V, 'flip', 0.3); k.hop(P, m - d * 54, 14, 0.34); k.hop(V, m + d * 54, 14, 0.34); P.land = V.land = 'crouchland'; k.tiltTo(-d * 5); yield 0.42; if (c.rup) k.apart(c, 14, 0.2); cam.hold = null; cam.zf = 0; yield 0.5; close(k, k0);
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
