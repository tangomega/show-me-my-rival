// SHOW ME MY RIVAL - long scenes of the seventh fight that belong to the Still Water (R.Scenes7, ART7.md). How a scene is
// written: src/scenes/scene7_places.js. The fact of this place: the reflection keeps its own time. So the water is a second
// stage under the first one, with two actors of its own (P.glass, V.glass in _stage7.js), and every scene here turns on it.
//   late(k, a, sec)  the water shows a as he was sec seconds ago. g.rate = 0 stops it, 1 lets it go on: then it is later still
//   free(k, a)       the water shows somebody who is played like any other actor
//   low(n)           the shore goes down the picture's middle by n units, so that there is as much room under it as over it
//   home(k)          the blow has landed: the water is only water again, the shore goes back while
//                    they settle, and what had turned round is, behind the blow, looking away again
(function (R) {
  'use strict';
  var add = R.Scenes7.add, st = null, before = R.Places7;
  R.Places7 = function (stage) { if (before) before(stage); st = stage; };

  function jump(x) { st.opts.k = Math.max(st.opts.k || 0, x); st.opts.flash = 1; }
  function dim() { st.opts.flash = 0; }
  function sgn(x) { return x < 0 ? -1 : 1; }

  // Steel on steel while nothing is decided: whatever is drawn for it must not know who wins
  var EVEN = { W: null, L: null, o: { pm: 'S', rm: 'S' } };
  function even(c) { EVEN.W = st.p; EVEN.L = st.r; EVEN.pow = c.pow; return EVEN; }

  // ---------------------------------------------------------------- the water
  var WHAT = ['clip', 'anim', 'def', 'who', 't', 'f0', 'f1', 'seg', 'rate', 'pre', 'haste', 'x', 'y', 'px', 'vx', 'flip', 'hidden'], KEEP = 420;
  function copy(to, a) { for (var i = 0; i < WHAT.length; i++) to[WHAT[i]] = a[WHAT[i]]; return to; }
  function free(k, a, clip) {
    var g = k.actor(a.who, a.x, a.flip); g.free = true; g.alpha = 2.1; k.play(g, clip || 'idle'); g.x = g.px = a.x; g.run = function (q, dt) { k.step(q, dt); tide(dt); }; a.glass = g; return g;
  }
  function late(k, a, sec) {
    var g = free(k, a), tape = [], n = 0, now = 0;
    g.head = -sec; g.go = 1; copy(g, a);
    g.run = function (q, dt) {
      var i, r, best = null;
      tide(dt); now += dt; g.head += dt * g.go; r = tape[n % KEEP] || (tape[n % KEEP] = {}); copy(r, a); r.at = now; n++;
      for (i = 0; i < tape.length; i++) if (tape[i].at <= g.head && (!best || tape[i].at > best.at)) best = tape[i];
      if (best) copy(g, best);
    };
    g.now = function () { return now; };
    return g;
  }
  var shore = 0, want = 0;
  function tide(dt) { shore += (want - shore) * Math.min(1, dt * 4); st.rise = Math.round(shore); }
  function low(n) { want = -n; }
  function home(k, k0) { st.p.glass = null; late(k, st.r, 0); want = 0; st.opts.k = k0; st.opts.flash = 1; }
  function clear() { st.p.glass = st.r.glass = null; shore = want = st.rise = 0; }
  // steel under the water: small, low, and it moves the surface
  function below(k, x, n) { k.ring(x, 26, 10 + 6 * n, 0.7, 0.24, 28, 2); k.ring(x, 5, 40 + 30 * n, 0.2, 0.9, 10, 2); k.sfx('clash', 0.5, 0.35 + 0.15 * n); }
  function drop(k, x, big) { k.puff(x, 0, !!big); k.sfx(big ? 'splash' : 'step', big ? 0.8 : 1.3, 0.5); }
  function splash(k, x, n) { k.spark(x, 0, n, -Math.PI / 2, 0.9, 170 + n * 6, 28, 9); k.puff(x, 0, true); k.sfx('splash', 0.9, 0.7); }

  // ---------------------------------------------------------------- Strike over Feint: the water is half a beat behind. So is the wound
  add({ id: 'water_late', cell: 'S', acts: '4', who: 'x', len: 7.0, tags: ['blow:S'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, m = 90, k0 = st.opts.k || 0, i, t, w, hit, ga = late(k, A, 0.5), gl = late(k, L, 0.5), C = [['strike', 'strike'], ['slash2', 'spin'], ['spin', 'slash2']];
    low(26); cam.hold = m; cam.zf = 1; cam.fast = 3; k.play(A, 'idle'); k.play(L, 'idle'); k.go(A, m - d * 48, 0.4, k.eIO); k.go(L, m + d * 48, 0.4, k.eIO); yield c.brief ? 0.3 : 0.45;
    for (i = c.brief ? 3 : 2; i < 3; i++) {                 // above: steel. Then below: the same steel
      t = 0.2 - i * 0.03; k.cut(A, C[i][0], t); k.cut(L, C[i][1], t); A.trail = L.trail = t; k.go(A, m - d * 21, t, k.eIn); k.go(L, m + d * 21, t, k.eIn); yield t;
      k.tink(even(c), 12 + i * 3, 1 + i * 0.15, -34 + i * 9); k.lune(i & 1 ? A : L, i & 1, 26, 0); k.play(A, 'lock'); k.play(L, 'lock'); yield 0.12;
      k.skidBack(A, -d, 24 + i * 4, 0.3); k.skidBack(L, d, 24 + i * 4, 0.3); k.face(A); k.face(L); yield 0.38; below(k, m, i * 0.5); if (i === 1) { jump(Math.min(1, k0 + 0.2)); yield 0.04; dim(); } yield 0.3 - i * 0.08;
    }
    k.play(A, 'tell_S', 0.5, 0, 3); k.play(L, 'tell_S', 0.5, 0, 3); k.go(A, m - d * 60, 0.5, k.eIO); k.go(L, m + d * 60, 0.5, k.eIO); k.dark(0.4); yield 0.55;
    ga.go = gl.go = 0;                                      // the water stops, blades up
    w = ga.now(); k.cut(A, 'slash2', 0.12); k.cut(L, 'slash2', 0.12); A.trail = L.trail = 0.3; k.go(A, m + d * 40, 0.24, k.eIO); k.go(L, m - d * 40, 0.24, k.eIO); yield 0.12;
    hit = ga.now(); k.line(m - 150, -26, m + 150, -26, 4, 0.3, 28); k.silhouette(12); k.sfx('whoosh_s', 0.6); yield 0.14; A.skid = L.skid = 0.3; yield 0.2;
    k.play(A, 'land', 0.3); k.play(L, 'land', 0.3); cam.fast = 1.4; cam.zf = 1.08; yield 0.5;      // back to back. Nobody has been cut
    ga.head = gl.head = w - 0.05; ga.go = gl.go = 1; k.sfx('tick', 0.5); yield Math.max(0.05, hit - w + 0.05);                                                      // now the water goes on
    below(k, m, 1.6); k.line(m - 90, 24, m + 90, 24, 3, 0.26, 28); jump(Math.min(1, k0 + 0.5)); yield 0.3; dim();
    k.dark(0); cam.fast = 9; home(k, k0); c.pow = Math.max(c.pow, 1.1); k.blow(c, 'drop', 14, 0, -d); splash(k, L.x, 16); k.ring(L.x, 3, 90, 0.2, 1.2, 28, 3); yield 0.35; cam.zf = 1; yield* k.settle(c, 0.5);
    clear(); st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- Strike over Feint: the picture turns over, and the ones who stand are the ones in the water
  add({ id: 'water_over', cell: 'S', acts: '4', who: 'x', len: 6.6, tags: ['blow:S', 'body:mirror'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, m = 90, k0 = st.opts.k || 0, i, t, s = d, ga, gl;
    function turn(on) { st.flipY = on; shore = want = st.rise = on ? -34 : 0; A.tint = L.tint = on ? (R.Pal.R7 ? R.Pal.R7.night[0] : 1) : 0; if (on) { ga = late(k, A, 0); gl = late(k, L, 0); ga.alpha = gl.alpha = 2.4; } else { shore = -20; home(k, k0); } }
    cam.hold = m; cam.fast = 4; cam.zf = 1.2;
    if (!c.brief) {
      yield* k.meet({ d: st.r.x > st.p.x ? 1 : -1 }, 0.24); k.tink(even(c), 16, 1.2); k.play(A, 'lock'); k.play(L, 'lock'); cam.zf = 1.6; yield 0.1;
      for (i = 0; i < 2; i++) { t = (i & 1 ? -1 : 1) * d * (4 + i * 2); k.go(A, A.x + t, 0.2, k.eIO); k.go(L, L.x + t, 0.2, k.eIO); k.ring((A.x + L.x) / 2, 3, 26 + i * 12, 0.2, 0.7, 10, 2); yield 0.22; }
      k.tink(even(c), 14, 1); k.play(A, 'leap', 0.14); k.play(L, 'leap', 0.14); drop(k, A.x, 1); drop(k, L.x, 1); cam.zf = 1; k.go(A, m - d * 21, 0.34); k.go(L, m + d * 21, 0.34); k.lift(A, -58, 0.34); k.lift(L, -58, 0.34); yield 0.24;
      k.cut(A, 'strike', 0.1); k.cut(L, 'strike', 0.1); yield 0.1; k.tink(even(c), 18, 1.4);
    } else { k.go(A, m - d * 30, 0.2); k.go(L, m + d * 30, 0.2); yield 0.2; }
    k.black(1); k.sfx('silence', 1); yield 0.16; k.halt(A); k.halt(L); A.y = L.y = 0; A.airborne = L.airborne = false; turn(true); jump(Math.min(1, k0 + 0.4)); k.play(A, 'land', 0.4); k.play(L, 'land', 0.4); A.x = A.px = m - d * 44; L.x = L.px = m + d * 44; k.black(0); yield 0.06; dim(); yield 0.4;
    for (i = c.brief ? 2 : 1; i < 4; i++) {                // they fight on, up there, as if nothing had happened
      t = 0.26 - i * 0.035; k.cut(A, i & 1 ? 'spin' : 'slash2', t * 0.55); k.cut(L, i & 1 ? 'slash2' : 'strike', t * 0.55); A.trail = L.trail = t; k.go(A, m + s * 44, t, k.eIO); k.go(L, m - s * 44, t, k.eIO); if (i & 1) k.hop(i & 2 ? A : L, i & 2 ? m + s * 44 : m - s * 44, 34, t); yield t * 0.55;
      k.tink(even(c), 10 + i * 2, 0.9 + i * 0.1, i & 1 ? -40 : -26); yield t * 0.45; A.skid = L.skid = 0.16; k.face(A); k.face(L); s = -s; yield 0.26 - i * 0.04;
    }
    d = sgn(L.x - A.x); k.play(A, 'tell_S', 0.4, 0, 3); k.play(L, 'tell_S', 0.4, 0, 3); k.dark(0.3); yield 0.42; k.dark(0);
    k.cut(A, 'strike', 0.12); k.cut(L, 'strike', 0.12); k.go(A, m - d * 16, 0.12, k.eIn); k.go(L, m + d * 16, 0.12, k.eIn); yield 0.12;
    k.black(1); k.sfx('cut_big', 0.8); yield 0.12; turn(false); A.x = A.px = m - d * 20; k.halt(A); k.halt(L); L.x = L.px = m + d * 14; k.pose(A, 'strike', 3); k.play(L, 'fall'); L.y = -96; k.lift(L, 0, 0.26, k.eIn); L.airborne = false; k.black(0); yield 0.25;      // and one of them falls out of the sky
    L.y = 0; k.halt(L); c.pow = Math.max(c.pow, 1.15); k.blow(c, 'slam', 36, 0, d); splash(k, L.x, 22); k.ring(L.x, 3, 120, 0.2, 1.3, 28, 3); cam.zf = 1; yield* k.settle(c, 0.6); clear();
    st.opts.k = k0; dim();
  } });

  // ---------------------------------------------------------------- Guard over Strike: he is not there any more. In the water he is
  add({ id: 'water_reads', cell: 'G', acts: '4', who: 'x', len: 6.7, tags: ['blow:G'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, x = 90, i, s = d, g, k0 = st.opts.k || 0, H = [-34, -18, -30];
    cam.fast = 3; cam.hold = x; cam.zf = 1; k.go(A, x, 0.4, k.eIO); k.play(A, 'guard', 0.3, 0, 1); k.play(L, 'tell_S', 0.4, 0, 3); k.go(L, x + d * 56, 0.4, k.eIO); yield 0.46;
    g = free(k, L, 'tell_S'); low(28); k.pose(g, 'tell_S', 3); g.flip = L.flip; k.vanish(L); k.dark(0.35); yield 0.26;               // only the water still has him
    for (i = c.brief ? 3 : 1; i < 3; i++) {
      k.play(g, 'dash'); g.flip = s > 0; k.go(g, x - s * 50, 0.44 - i * 0.08, k.eIO); k.ring(g.x, 5, 20, 0.2, 0.6, 28, 2); yield 0.22 - i * 0.04; k.ring(g.x, 5, 20, 0.2, 0.6, 28, 2); k.sfx('step', 0.7, 0.4); yield 0.24 - i * 0.04;      // it walks through under the feet, to the other side
      s = -s; k.play(g, 'tell_S', 0.24, 0, 3); g.flip = s > 0; yield 0.2; A.flip = s < 0; k.play(A, 'guard', 0.14, 0, 1); yield 0.3 - i * 0.08;
      k.cut(g, 'strike', 0.1); k.go(g, x + s * 38, 0.1, k.eIn); yield 0.06; L.x = L.px = x + s * 74; L.flip = s > 0; L.hidden = false; L.free = true; k.cut(L, i === 1 ? 'slash2' : 'strike', 0.09); L.trail = 0.12; k.go(L, x + s * 40, 0.09, k.eIn); yield 0.09;
      k.play(A, 'parry', 0.12); k.tink(even(c), 12 + i * 3, 1 + i * 0.2, H[i]); k.go(A, x - s * 5, 0.08, k.eOut); if (i === 1) jump(Math.min(1, k0 + 0.35)); yield 0.08; dim(); k.vanish(L); k.go(A, x, 0.2, k.eIO); yield 0.16;
    }
    k.play(g, 'tell_S', 0.2, 0, 3); g.flip = s > 0; k.go(g, x + s * 44, 0.2); A.flip = s < 0; k.play(A, 'guard', 0.14, 0, 1); yield 0.34;      // it is in front of him. The blade is not
    L.x = L.px = x - s * 70; L.flip = s < 0; L.hidden = false; k.cut(L, 'slash2', 0.1); L.trail = 0.16; k.go(L, x + s * 34, 0.2, k.eIO); yield 0.1; k.play(A, 'stagger', 0.34); A.white = 30; k.go(A, x + s * 10, 0.2); k.lune(L, 1, 30, 1); k.kick(s * 4, 0); k.hold(0.08); k.sfx('hit', 1.2, 0.5); splash(k, x, 8); yield 0.16; k.vanish(L); yield 0.24;
    g.hidden = true; k.ring(x, 5, 130, 0.2, 1.4, 10, 2); k.play(A, 'kneel', 0.3); cam.fast = 1.5; cam.zf = 1.15; k.dark(0.55); yield 0.34;                              // now the water is empty too
    L.free = false; L.x = L.px = A.x + s * 34; L.y = -92; L.hidden = false; L.flip = s > 0; k.pose(L, 'air', 0); L.trail = 0.3; k.lift(L, 0, 0.24, k.eIn); k.cut(L, 'strike', 0.2); cam.fast = 9; yield 0.1; A.flip = s < 0; k.play(A, 'guard', 0.08, 0, 1); yield 0.1; k.dark(0);
    L.y = 0; k.halt(L); L.airborne = false; k.play(A, 'parry', 0.14); k.tink(even(c), 24, 1.8, -38); splash(k, x, 18); k.ring(x, 3, 110, 0.2, 1, 28, 3); yield 0.14; k.play(L, 'stagger', 0.3, 0, 2); k.go(L, L.x + s * 8, 0.16); yield 0.18;
    k.cut(A, 'thrust', 0.07); A.trail = 0.1; k.go(A, L.mx1 - s * 26, 0.08, k.eIn); yield 0.08; c.pow = Math.max(c.pow, 1.1); k.blow(c, 'skid', 62, 0, s); home(k, k0); cam.zf = 1; yield* k.settle(c, 0.6);
    clear(); st.opts.k = k0;
  } });

  // ---------------------------------------------------------------- Guard over Strike: this time the water is early
  add({ id: 'water_early', cell: 'G', acts: '4', who: 'x', len: 7.4, tags: ['blow:G'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, i, t, k0 = st.opts.k || 0, C = ['strike', 'slash2', 'thrust'], H = [-36, -16, -26], ga = free(k, A, 'guard'), gl = free(k, L);
    function under(q, x, sec, e) { k.go(q, x, sec, e || k.eIO); }
    cam.fast = 3; cam.hold = 90; cam.zf = 1; low(28); k.play(A, 'guard', 0.3, 0, 1); k.play(L, 'tell_G', 0.4, 0, 2); k.go(A, 90 - d * 22, 0.4, k.eIO); under(ga, 90 - d * 22, 0.4); k.go(L, 90 + d * 52, 0.4, k.eIO); under(gl, 90 + d * 52, 0.4); yield 0.45;
    for (i = c.brief ? 3 : 1; i < 3; i++) {                 // first it happens down there; then he does it
      k.cut(gl, C[i], 0.16); under(gl, 90 + d * 20, 0.16, k.eIn); yield 0.14; k.play(ga, 'parry', 0.12); below(k, 90, 0.5 + i * 0.4); yield 0.16; A.flip = d < 0; k.play(A, i & 1 ? 'low' : 'guard', 0.12, 0, 1); k.play(L, 'tell_S', 0.24, 0, 3); yield 0.26 - i * 0.04;
      t = 0.15 - i * 0.02; k.cut(L, C[i], t); L.trail = t; k.go(L, 90 + d * 20, t, k.eIn); yield t; k.play(A, 'parry', 0.12); k.tink(even(c), 12 + i * 3, 1 + i * 0.2, H[i]); k.lune(L, i & 1, 26, 0); yield 0.1;
      k.go(L, 90 + d * (50 - i * 4), 0.26, k.eOut); L.skid = 0.2; k.play(L, 'land', 0.2); under(gl, 90 + d * 50, 0.3); k.play(gl, 'idle'); k.play(ga, 'guard', 0.2, 0, 1); if (i === 1) { jump(Math.min(1, k0 + 0.3)); yield 0.05; dim(); } yield 0.32 - i * 0.05;
    }
    if (!c.brief) {                                         // then the water shows nothing, and he comes all the same
      k.play(gl, 'idle'); k.play(L, 'tell_S', 0.2, 0, 3); yield 0.28; k.cut(L, 'spin', 0.12); L.trail = 0.2; k.go(L, 90 + d * 14, 0.12, k.eIn); yield 0.12; k.tink(even(c), 18, 1.6, -30); k.play(A, 'stagger', 0.3, 0, 2); k.go(A, 90 - d * 44, 0.3, k.eOut); A.skid = 0.3; under(ga, 90 - d * 44, 0.4); k.go(L, 90 + d * 34, 0.4, k.eOut); splash(k, A.x, 8); yield 0.5;
    }
    k.play(A, 'kneel', 0.3); k.play(L, 'land', 0.3); k.dark(0.5); cam.fast = 1.6; cam.zf = 1.1; yield 0.35;
    ga.x = ga.px = A.x; gl.x = gl.px = L.x; ga.flip = A.flip; gl.flip = L.flip; k.cut(gl, 'strike', 0.2); under(gl, A.x + d * 26, 0.2, k.eIn); yield 0.2; k.play(ga, 'parry', 0.1); below(k, A.x + d * 20, 0.8); yield 0.14; k.cut(ga, 'slash2', 0.1); yield 0.1;
    k.play(gl, 'tumble'); under(gl, gl.x + d * 34, 0.4, k.eOut); below(k, gl.x, 1.6); jump(Math.min(1, k0 + 0.6)); yield 0.45; dim();      // it has shown them the end. They both saw it
    k.dark(0); cam.fast = 9; k.play(A, 'guard', 0.12, 0, 1); k.cut(L, 'strike', 0.16); L.trail = 0.2; k.go(L, A.x + d * 32, 0.16, k.eIn); yield 0.16; k.play(A, 'parry', 0.12); k.tink(even(c), 22, 1.6, -36); yield 0.12; k.play(L, 'stagger', 0.2, 0, 2); yield 0.06;
    k.cut(A, 'slash2', 0.08); yield 0.08; k.lune(A, 1, 36, 1); c.pow = Math.max(c.pow, 1.1); k.blow(c, 'launch', 50, 22, d); home(k, k0); cam.zf = 1; yield* k.settle(c, 0.6); clear();
    st.opts.k = k0; dim();
  } });

  // ---------------------------------------------------------------- Feint over Guard: he steps down into it, and is under your feet
  add({ id: 'water_under', cell: 'F', acts: '4', who: 'x', len: 6.6, tags: ['blow:F'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, x = 90, i, s = d, ga, gl, k0 = st.opts.k || 0;
    cam.fast = 3; cam.hold = x; cam.zf = 1; low(28); k.play(L, 'guard', 0.3, 0, 1); k.go(L, x, 0.4, k.eIO); k.play(A, 'tell_F', 0.3, 0, 3); k.go(A, x - d * 50, 0.4, k.eIO); yield 0.6;
    ga = free(k, A, 'tell_F'); gl = late(k, L, 0); ga.flip = A.flip; k.play(A, 'fall'); A.sink = true; k.lift(A, 64, 0.34, k.eIn); splash(k, A.x, 12); k.ring(A.x, 3, 50, 0.2, 0.9, 28, 2); yield 0.34; A.hidden = true; yield 0.25;      // gone without a wave. What was his reflection walks on
    for (i = c.brief ? 3 : 1; i < 3; i++) {
      k.play(ga, 'dash'); ga.flip = s < 0; k.go(ga, x + s * (i === 2 ? 4 : 44), 0.7 - i * 0.12, k.eIO); yield 0.3 - i * 0.05; k.ring(ga.x, 5, 24, 0.2, 0.6, 28, 2); k.sfx('step', 0.6, 0.4); yield 0.4 - i * 0.07;
      if (i === 2) break; k.play(ga, 'tell_F', 0.2, 0, 3); s = -s; ga.flip = s < 0; L.flip = s > 0; k.play(L, 'low', 0.12, 0, 1); k.go(L, x - s * 6, 0.12); yield 0.12;      // he cuts at the water. It closes
      splash(k, x - s * 34, 10); k.line(x - s * 12, -14, x - s * 44, 2, 3, 0.14); k.ring(x - s * 34, 3, 60, 0.2, 0.8, 28, 3); k.kick(-s * 3, 3); k.hold(0.05); ga.hidden = true; if (i) jump(Math.min(1, k0 + 0.35)); yield 0.2; dim(); ga.hidden = false; k.play(L, 'guard', 0.2, 0, 1); k.go(L, x, 0.2, k.eIO); yield 0.24;
    }
    ga.x = ga.px = x; ga.hidden = false; gl.hidden = true; gl.go = 0; gl.head = -9; ga.flip = L.flip; k.pose(ga, 'guard', 1); k.ring(x, 5, 90, 0.2, 1.2, 10, 2); k.sfx('tick', 0.5); cam.fast = 1.5; cam.zf = 1.1; k.dark(0.45); yield 0.4;      // it stands where his own should be, and guards when he guards
    for (i = 0; i < 2; i++) { L.flip = !L.flip; k.play(L, 'guard', 0.14, 0, 1); yield 0.1; ga.flip = L.flip; k.play(ga, 'guard', 0.14, 0, 1); yield 0.34 - i * 0.1; }
    d = L.flip ? -1 : 1; k.play(ga, 'tell_F', 0.3, 0, 3); jump(Math.min(1, k0 + 0.6)); yield 0.32; dim();                                      // it is the first to stop
    A.hidden = false; A.x = A.px = x - d * 27; A.flip = d < 0; A.y = 50; A.sink = true; ga.hidden = true; k.cut(A, 'slash2', 0.11); k.lift(A, 0, 0.1, k.eOut); A.trail = 0.2; k.dark(0); cam.fast = 9; splash(k, A.x, 22); yield 0.1; A.sink = false; A.y = 0; A.airborne = false; home(k, k0);
    k.lune(A, 1, 38, 1); c.pow = Math.max(c.pow, 1.1); k.blow(c, 'launch', 52, 26, d); k.ring(A.x, 3, 110, 0.2, 1.1, 28, 3); cam.zf = 1; yield* k.settle(c, 0.6); clear();
    st.opts.k = k0; dim();
  } });

  // ---------------------------------------------------------------- Feint over Guard: each one that comes breaks into water. Only one of them has a reflection
  add({ id: 'water_many', cell: 'F', acts: '4', who: 'x', len: 7.2, tags: ['blow:F', 'body:mirror'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, x = 90, i, s = -d, t, h, ga, k0 = st.opts.k || 0, C = ['strike', 'thrust', 'spin', 'slash2', 'strike'];
    cam.fast = 4; cam.hold = x; cam.zf = 1; k.play(L, 'guard', 0.3, 0, 1); k.go(L, x, 0.4, k.eIO); k.play(A, 'tell_F', 0.3, 0, 3); k.go(A, x - d * 56, 0.4, k.eIO); yield 0.5; k.vanish(A); A.free = true; yield 0.2;
    ga = free(k, A); ga.hidden = true; low(24);                     // they come without one
    for (i = c.brief ? 4 : 1; i < 5; i++) {
      s = i === 2 ? s : -s; t = 0.26 - i * 0.03; h = i === 2 || i === 4; A.hidden = false; A.airborne = false; A.y = h ? -70 : 0; A.x = A.px = x - s * (h ? 60 : 92); A.flip = s < 0; k.play(A, h ? 'air' : 'dash'); A.trail = t; k.go(A, x - s * 34, t, k.eIn); if (h) k.lift(A, 0, t, k.eIn); yield t * 0.35; L.flip = s > 0; k.play(L, 'guard', 0.08, 0, 1); k.cut(A, C[i], t * 0.6); yield t * 0.65;
      k.halt(A); A.y = 0; A.airborne = false; k.play(L, 'parry', 0.12); k.tink(even(c), 8, 0.9 + i * 0.12, h ? -38 : -24); k.go(L, x + s * 5, 0.08, k.eOut); yield 0.05; A.hidden = true; splash(k, A.x, 16); k.spark(A.x, -24, 18, s > 0 ? Math.PI : 0, 2.6, 150, 28, 9); k.ring(A.x, 3, 54, 0.2, 0.8, 28, 2); if (i === 3) jump(Math.min(1, k0 + 0.4)); yield 0.1; dim(); k.go(L, x, 0.14, k.eIO); yield 0.3 - i * 0.05;      // steel, and then only water
    }
    k.dark(0.45); cam.fast = 1.6; cam.zf = 1.1; k.play(L, 'guard', 0.2, 0, 1); yield 0.35;
    d = L.flip ? -1 : 1; ga.hidden = false; ga.flip = d > 0; ga.x = ga.px = x + d * 66; k.pose(ga, 'idle', 0); A.hidden = false; A.flip = d > 0; A.x = A.px = x + d * 66; A.y = 0; k.play(A, 'idle'); k.ring(A.x, 3, 40, 0.2, 0.9, 28, 2); k.sfx('step', 1, 0.6); yield 0.3;      // this one has. It takes its time
    k.play(A, 'tell_F', 0.6, 0, 3); k.play(ga, 'tell_F', 0.6, 0, 3); k.go(A, x + d * 46, 0.56, k.eIO); k.go(ga, x + d * 46, 0.56, k.eIO); k.play(L, 'guard', 0.5, 0, 1); k.go(L, x + d * 4, 0.56, k.eIO); yield 0.6;
    k.cut(A, 'thrust', 0.12); k.go(A, L.x + d * 26, 0.12, k.eIn); yield 0.12; jump(Math.min(1, k0 + 0.6)); k.tink(even(c), 10, 0.8); A.hidden = true; splash(k, A.x, 20); yield 0.07; dim(); k.play(ga, 'dash'); ga.flip = d > 0; k.go(ga, x - d * 28, 0.24, k.eIO); yield 0.24;                        // the body was the reflection. The reflection goes on
    A.hidden = false; A.free = false; A.x = A.px = L.x - d * 27; A.flip = d < 0; k.dark(0); cam.fast = 9; home(k, k0); k.cut(A, 'thrust', 0.06); A.trail = 0.1; splash(k, A.x, 12); yield 0.06; k.line(A.x, -24, L.x + d * 70, -25, 3, 0.24); c.pow = Math.max(c.pow, 1.1); k.blow(c, 'skid', 60, 0, d); cam.zf = 1; yield* k.settle(c, 0.6); clear();
    st.opts.k = k0; dim();
  } });

  // ---------------------------------------------------------------- Strike against Strike: up to the moon, twice
  add({ id: 'water_moon', cell: 'SS', acts: '4', who: 'x', len: 6.8, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, m = 90, i, s = d, h, t, k0 = st.opts.k || 0;
    cam.hold = m; cam.zf = 1; cam.fast = 3; k.go(P, m - d * 54, 0.4, k.eIO); k.go(V, m + d * 54, 0.4, k.eIO); k.play(P, 'tell_S', 0.4, 0, 3); k.play(V, 'tell_S', 0.4, 0, 3); yield 0.6;
    for (i = c.brief ? 2 : 1; i < 3; i++) {
      h = 46 + i * 20; t = 0.34 + i * 0.05; k.play(P, 'leap', 0.16); k.play(V, 'leap', 0.16); drop(k, P.x, 1); drop(k, V.x, 1); P.trail = V.trail = 0.3; k.go(P, m - s * 21, t); k.go(V, m + s * 21, t); k.lift(P, -h, t); k.lift(V, -h, t); yield t - 0.1; k.cut(P, i === 1 ? 'spin' : 'strike', 0.1); k.cut(V, i === 1 ? 'slash2' : 'strike', 0.1); yield 0.1;
      k.tink(even(c), 12 + i * 5, 1.1 + i * 0.25); if (i === 2) { k.silhouette(40); k.ring(m, -h - 26, 90, 1, 0.6, 23, 4); jump(Math.min(1, k0 + 0.45)); k.ts(0.35); yield 0.16; k.ts(1); dim(); } else yield 0.05;
      k.cut(P, 'slash2', 0.09); k.cut(V, 'slash2', 0.09); yield 0.09; k.tink(even(c), 9, 0.7); k.play(P, 'fall'); k.play(V, 'fall'); P.land = V.land = 'land'; k.go(P, m + s * 48, 0.34, k.eLin); k.go(V, m - s * 48, 0.34, k.eLin); k.lift(P, 0, 0.34, k.eIn); k.lift(V, 0, 0.34, k.eIn); yield 0.36;      // and down on the other's side
      s = -s; k.face(P); k.face(V); k.ring(P.x, 3, 70, 0.2, 1, 28, 2); k.ring(V.x, 3, 70, 0.2, 1, 28, 2); yield 0.34 - i * 0.06;
    }
    c.d = s; yield 0.16; k.dark(0.35); k.play(P, 'tell_S', 0.3, 0, 3); k.play(V, 'tell_S', 0.3, 0, 3); yield 0.36; k.dark(0); yield* k.meet(c, 0.14); k.tink(even(c), 24, 1.7); st.opts.k = k0; splash(k, m, 14); k.fire(c); yield 0.12; k.apart(c, 40, 0.44); cam.hold = null; yield 0.45;
    st.opts.k = k0; dim();
  } });

  // ---------------------------------------------------------------- Guard against Guard: neither of them moves. The water does not have the patience
  add({ id: 'water_patience', cell: 'GG', acts: '4', who: 'x', len: 5.8, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, m = 90, i, t, s = d, a, b, k0 = st.opts.k || 0, C = ['strike', 'slash2', 'spin', 'thrust'];
    cam.hold = m; cam.zf = 1; low(30); cam.fast = 2; k.play(P, 'guard', 0.3, 0, 1); k.play(V, 'guard', 0.3, 0, 1); k.go(P, m - d * 34, 0.4, k.eIO); k.go(V, m + d * 34, 0.35, k.eIO); yield 0.4; a = free(k, P, 'guard'); b = free(k, V, 'guard'); a.alpha = b.alpha = 2.2; k.dark(0.35); yield c.brief ? 0.1 : 0.2;
    k.play(a, 'idle'); k.play(b, 'idle'); a.flip = !a.flip; yield 0.1; b.flip = !b.flip; k.sfx('tick', 0.5); yield 0.2; a.flip = d < 0; b.flip = d > 0; yield 0.12;      // they look round, the two down there. And begin
    for (i = c.brief ? 3 : 1; i < 5; i++) {
      t = 0.24 - i * 0.025; k.cut(a, C[i % 4], t * 0.6); k.cut(b, C[(i + 1) % 4], t * 0.6); k.go(a, m - s * 20, t * 0.6, k.eIn); k.go(b, m + s * 20, t * 0.6, k.eIn); yield t * 0.6; below(k, m, 0.3 + i * 0.3); k.play(P, i & 1 ? 'parry' : 'guard', 0.1, 0, 1); k.play(V, i & 1 ? 'guard' : 'parry', 0.1, 0, 1); k.go(P, m - d * (35 + i * 2), 0.12, k.eOut); k.go(V, m + d * (35 + i * 2), 0.12, k.eOut); P.skid = V.skid = 0.1; if (i > 1) { splash(k, P.x, 5 + i * 3); splash(k, V.x, 5 + i * 3); k.shake(i - 1); }      // every blow down there arrives up here
      if (i === 2 || i === 4) jump(Math.min(1, k0 + i * 0.15)); yield 0.07; dim();
      if (i & 1) { k.go(a, m + s * 40, 0.16); k.go(b, m - s * 40, 0.16); s = -s; } else { k.go(a, m - s * 40, 0.16); k.go(b, m + s * 40, 0.16); } yield 0.14; a.flip = s < 0; b.flip = s > 0; yield 0.14;
    }
    k.play(a, 'tell_S', 0.3, 0, 3); k.play(b, 'tell_S', 0.3, 0, 3); cam.fast = 1.4; cam.zf = 1.1; yield 0.35; k.cut(a, 'strike', 0.1); k.cut(b, 'strike', 0.1); k.go(a, m - s * 18, 0.1, k.eIn); k.go(b, m + s * 18, 0.1, k.eIn); yield 0.1;
    k.dark(0); cam.fast = 9; below(k, m, 2); splash(k, m, 26); k.ring(m, 3, 150, 0.2, 1.3, 28, 4); k.line(m, 0, m, -70, 5, 0.18, 28); k.tink(even(c), 16, 1.6, -26); k.fire(c); home(k, k0); yield 0.08; dim(); k.apart(c, 12, 0.5); cam.zf = 0; cam.hold = null; yield 0.55; clear();      // and it comes up through the floor
    st.opts.k = k0; dim();
  } });

  // ---------------------------------------------------------------- Feint against Feint: both go under. Each comes up over the other's reflection
  add({ id: 'water_trade', cell: 'FF', acts: '4', who: 'x', len: 6.4, tags: ['body:mirror'], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, m = 90, i, a, b, k0 = st.opts.k || 0;
    function dive(sec) { [P, V].forEach(function (q) { k.play(q, 'fall'); q.sink = true; k.lift(q, 50, sec, k.eIn); splash(k, q.x, 12); }); }
    function rise(x, y) { P.x = P.px = x; V.x = V.px = y; [P, V].forEach(function (q) { q.hidden = false; q.sink = true; q.y = 50; k.face(q); k.play(q, 'rise', 0.3); k.lift(q, 0, 0.3, k.eOut); splash(k, q.x, 10); }); }
    function out() { P.sink = V.sink = false; P.y = V.y = 0; P.airborne = V.airborne = false; }
    cam.hold = m; cam.zf = 1; low(28); cam.fast = 3; k.play(P, 'tell_F', 0.3, 0, 3); k.play(V, 'tell_F', 0.3, 0, 3); k.go(P, m - d * 44, 0.4, k.eIO); k.go(V, m + d * 44, 0.4, k.eIO); yield 0.42; dive(0.3); yield 0.44;      // still there, under the floor's edge: two who are hidden at once would be drawn as fighting in the dark (hit7.js)
   
    a = free(k, V); b = free(k, P); P.glass = a; V.glass = b; a.x = a.px = m + d * 44; b.x = b.px = m - d * 44; a.alpha = b.alpha = 2; k.play(a, 'dash'); k.play(b, 'dash'); a.flip = d > 0; b.flip = d < 0;      // under there they go on: through each other, to the other's place
    k.go(a, m - d * 44, 0.7, k.eIO); k.go(b, m + d * 44, 0.7, k.eIO); yield 0.32; k.cut(a, 'slash2', 0.06); k.cut(b, 'slash2', 0.06); yield 0.05; below(k, m, 1.4); jump(Math.min(1, k0 + 0.6)); yield 0.4; dim();
    rise(m - d * 44, m + d * 44); yield 0.3; out(); a.x = a.px = P.x; b.x = b.px = V.x; k.play(a, 'idle'); k.play(b, 'idle'); a.flip = d < 0; b.flip = d > 0; k.play(P, 'idle'); k.play(V, 'idle'); cam.fast = 1.5; cam.zf = 1.1; k.dark(0.4); k.sfx('silence', 1); yield 0.45;                              // they stand where they stood. The water has them the wrong way round
    if (!c.brief) for (i = 0; i < 2; i++) { k.play(P, i ? 'tell_S' : 'tell_G', 0.24, 0, 3); k.play(b, i ? 'tell_S' : 'tell_G', 0.24, 0, 3); yield 0.2; k.play(V, i ? 'tell_G' : 'tell_S', 0.24, 0, 3); k.play(a, i ? 'tell_G' : 'tell_S', 0.24, 0, 3); k.sfx('step', 0.8, 0.4); yield 0.3; }      // one moves, and it is the other one's feet that do it
    k.play(P, 'tell_F', 0.2, 0, 3); k.play(V, 'tell_F', 0.2, 0, 3); k.play(a, 'tell_F', 0.2, 0, 3); k.play(b, 'tell_F', 0.2, 0, 3); yield 0.32; k.dark(0); cam.fast = 6; cam.zf = 1;
    [P, V, a, b].forEach(function (q) { k.cut(q, 'thrust', 0.12); }); P.trail = V.trail = 0.3; k.go(P, m + d * 46, 0.26, k.eIO); k.go(V, m - d * 46, 0.26, k.eIO); k.go(a, m + d * 46, 0.26, k.eIO); k.go(b, m - d * 46, 0.26, k.eIO); yield 0.13;
    k.tink(even(c), 20, 1.4); splash(k, m, 18); k.ring(m, 3, 130, 0.2, 1.2, 28, 3); k.fire(c); home(k, k0); yield 0.13; dim(); P.skid = V.skid = 0.3; yield 0.3; c.d = -d; k.face(P); k.face(V); if (c.rup) k.apart(c, 14, 0.2); else { k.play(P, 'land', 0.2); k.play(V, 'land', 0.2); } cam.zf = 0; cam.hold = null; yield 0.4; clear();
    st.opts.k = k0; dim();
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
