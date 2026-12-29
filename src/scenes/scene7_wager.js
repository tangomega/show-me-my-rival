// SHOW ME MY RIVAL - long scenes of the seventh fight that belong to the Wager (R.Scenes7, ART7.md). How a scene is written:
// src/scenes/scene7_places.js. The fact of this place: the hand that holds your strings has strings, and it goes all the way up.
// So here the two of them have the whole height, and every scene does something with it: they are hung in it, they run up it, they fall
// through it. What holds the one holds the other: in a long scene both hang alike.
//   tie(a, x, y)     the strings of a end at x, y (y undefined: up out of the picture); null: nobody holds him
//   hands(x, y)      the three hands come over that place, and as high as y; twitch() they pull, the highest first
//   ROPE.push({ x, a, y0 })   a string that hangs at x from the height y0 to the boards. Whoever holds it (a, or null) pulls it towards him
//   H.at, H.down, H.shut      the hand so many storeys up comes down by so much; one of its fingers closes (place7_6.js, again)
//   follow(on)       the eye goes up with whoever is lowest, and comes down with him
// The short way of a scene is seen in a low window: it stays near the boards.
(function (R) {
  'use strict';
  var PI = Math.PI, add = R.Scenes7.add, st = null, before = R.Places7;
  R.Places7 = function (stage) { if (before) before(stage); st = stage; };

  // Steel on steel while nothing is decided: whatever is drawn for it must not know who wins
  var EVEN = { W: null, L: null, o: { pm: 'S', rm: 'S' } };
  function even(c) { EVEN.W = st.p; EVEN.L = st.r; EVEN.pow = c.pow; return EVEN; }

  // ---------------------------------------------------------------- the strings
  var H = { x: 90, y: 0, tug: 0, at: 0, down: 0, shut: false }, TIE = [], ROPE = [], DOLL = [], up = false, floor0 = 0, step = null;
  function begin(k) {
    TIE.length = ROPE.length = DOLL.length = 0; up = false; step = null; H.x = 90; H.y = 0; H.tug = H.at = H.down = 0; H.shut = false; st.opts.hands = H;
    st.p.loose = st.r.loose = true; st.p.free = st.r.free = true; st.behind = draw; floor0 = st.rise || 0;
    st.each = function (dt) {
      var i, n;
      if (H.tug > 0) H.tug = Math.max(0, H.tug - dt); if (step) step(dt); for (i = 0; i < DOLL.length; i++) k.step(DOLL[i], dt);
      if (up) { n = Math.max(0, -Math.max(st.p.y, st.r.y) - 96); st.rise += (n - st.rise) * Math.min(1, dt * 9); if (n === 0 && st.rise < 1) st.rise = 0; }
    };
    return st.opts.k || 0;
  }
  function end(k0) { up = false; step = null; TIE.length = ROPE.length = DOLL.length = 0; st.rise = floor0; st.each = st.behind = null; st.opts.hands = null; st.p.loose = st.r.loose = false; st.p.free = st.r.free = false; st.opts.k = k0; }
  function tie(a, x, y) { var i; for (i = 0; i < TIE.length; i++) if (TIE[i].a === a) { TIE.splice(i, 1); break; } if (x !== null) TIE.push({ a: a, x: x, y: y }); }
  function twitch() { H.tug = 0.12; }
  function thread(g, x0, y0, x1, y1) {                              // a line of single fine pixels
    var n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2)), i;
    for (i = 0; i <= n; i++) g.fillRect(Math.round((x0 + (x1 - x0) * i / n) * 2) / 2, Math.round((y0 + (y1 - y0) * i / n) * 2) / 2, 0.5, 0.5);
  }
  var AT = [-6, -24, 0, -37, 7, -28];                               // hand, crown, hand
  function draw(g, ox, fy) {
    var i, j, q, a, x, y, d;
    g.fillStyle = R.Pal.hex[R.Pal.R7 ? R.Pal.R7.bone[4] : 25];
    for (i = 0; i < TIE.length; i++) {
      q = TIE[i]; a = q.a; if (a.hidden) continue; d = a.over ? -1 : 1;
      for (j = 0; j < 3; j++) { x = a.x + AT[j * 2]; y = a.y + d * AT[j * 2 + 1]; if (q.y === undefined) thread(g, x - ox, fy + y, x - ox + (q.x - a.x) * 0.5, -2); else thread(g, x - ox, fy + y, q.x - ox + (j - 1) * 4, Math.max(-2, fy + q.y)); }
    }
    for (i = 0; i < ROPE.length; i++) {
      q = ROPE[i]; a = q.a; y = Math.max(-2, fy + q.y0);
      if (a && !a.hidden) { d = (a.flip ? -1 : 1) * (a === st.p ? 8.5 : 10.5); x = a.x + d - ox; j = a === st.p ? 45 : 71; bend(g, q.x - ox, y, x, fy + a.y - j); bend(g, x, fy + a.y - j, x, fy + a.y - 6); bend(g, x, fy + a.y - 6, q.x - ox, fy + 2); } else bend(g, q.x - ox, y, q.x - ox, fy + 2);
    }
    for (i = 0; i < DOLL.length; i++) st.kit.drawActor(g, DOLL[i], fy, false);
  }
  function bend(g, x0, y0, x1, y1) { if (y1 > y0) { thread(g, x0, y0, x1, y1); thread(g, x0 + 0.5, y0, x1 + 0.5, y1); } }
  function snip(k, a) { var x = a.x, y = a.y - 40; tie(a, null); k.spark(x, y, 7, PI / 2, 2.6, 130); k.line(x - 20, y - 8, x + 20, y - 2, 3, 0.16); k.sfx('whoosh_s', 1.4); }
  function light(x) { st.opts.k = Math.max(st.opts.k || 0, Math.min(1, x)); }
  function put(k, a, x, y) { k.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = false; a.land = ''; }
  function yank(k, a, y, sec) { k.play(a, 'launch', 0.3, 0, 1); k.lift(a, y, sec); a.trail = 0.2; k.sfx('yank', 1, 1); }
  function dust(k, x, n) { k.burst('dust', x, -2, n, -PI / 2, 1.6, 2.4); k.puff(x - 8, -80, true); k.puff(x + 8, 80, true); }
  function steel(k, c, n, big, x, y) { k.tink(even(c), n, big, y); k.ring(x, y, 18 + 10 * big, 1, 0.18, 22, 3); }

  // ---------------------------------------------------------------- Strike over Feint: hung up, and swung at each other, higher each time
  add({ id: 'wager_swing', cell: 'S', acts: '6', who: 'x', len: 6.8, tags: ['blow:S'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, m = 90, k0 = begin(k), hi = c.brief ? 0.4 : 1, i, n = c.brief ? 1 : 4, s = d, base = 0, amp = 0, u = 0, t, C = [['strike', 'slash2'], ['slash2', 'strike'], ['spin', 'slash2'], ['strike', 'strike']];
    cam.hold = m; cam.zf = 1; cam.fast = 4; k.play(A, 'tell_S', 0.24, 0, 3); k.play(L, 'tell_S', 0.24, 0, 3); k.go(A, m - d * 21, 0.24, k.eIn); k.go(L, m + d * 21, 0.24, k.eIn); yield 0.24; steel(k, c, 14, 1, m, -32); k.play(A, 'lock'); k.play(L, 'lock'); yield 0.3;
    tie(A, m, -330 * hi - 60); tie(L, m, -330 * hi - 60); H.y = -70; twitch(); up = !c.brief; yield 0.12;                             // the highest hand moves first
    yank(k, A, -96 * hi, 0.3); yank(k, L, -96 * hi, 0.3); k.go(A, m - d * 54, 0.34); k.go(L, m + d * 54, 0.34); light(k0 + 0.35); k.kick(0, -4); yield 0.34; k.halt(A); k.halt(L);
    base = -96 * hi; amp = 54; u = 0;
    step = function () { var x = Math.cos(u * PI) * amp, y = base + Math.sin(u * PI) * 26 * hi; A.x = A.px = m - s * x; L.x = L.px = m + s * x; A.y = y - 7; L.y = y + 7; };
    for (i = 0; i < n; i++) {                               // through the bottom of the swing, past each other, up the other side
      t = 0.62 - i * 0.07; k.play(A, 'air'); k.play(L, 'air'); A.trail = L.trail = t; k.sfx('whoosh_f', 0.7 + i * 0.12);
      while (u < 0.37) { u += 1 / 60 / t; yield 1 / 60; }
      k.cut(A, C[i][0], 0.09); k.cut(L, C[i][1], 0.09); while (u < 0.5) { u += 1 / 60 / t; yield 1 / 60; }
      steel(k, c, 12 + i * 3, 1 + i * 0.15, m, base - 6); k.hold(0.05); twitch(); while (u < 0.9) { u += 1 / 60 / t; base -= 62 * hi / 60 / t / 0.4; yield 1 / 60; }
      H.y = base * 0.7; s = -s; u = 0; A.flip = s < 0; L.flip = s > 0; k.play(A, 'tell_S', 0.12, 1, 3); k.play(L, 'tell_S', 0.12, 1, 3); yield 0.1; if (i === 1) light(k0 + 0.6);
    }
    step = null; k.dark(0.35); cam.fast = 1.6; k.sfx('silence', 1); k.go(A, m - s * 24, 0.5, k.eIO); k.go(L, m + s * 24, 0.5, k.eIO); yield 0.55; k.dark(0); cam.fast = 8;                    // they hang there, face to face, and neither looks at the other. They look up
    k.cut(A, 'slash2', 0.12); k.cut(L, 'slash2', 0.12); yield 0.12; snip(k, A); snip(k, L); k.hold(0.08); k.play(A, 'air'); k.play(L, 'air'); yield 0.22;            // each cuts the other loose
    t = c.brief ? 0.12 : 0.24; base = A.y; for (i = c.brief ? 2 : 0; i < 3; i++) {                                                             // and all the way down
      A.trail = L.trail = 0.3; k.lift(A, base * (0.68 - i * 0.29), t, i ? k.eLin : k.eIn); k.lift(L, base * (0.68 - i * 0.29), t, i ? k.eLin : k.eIn); k.cut(A, i & 1 ? 'spin' : 'slash2', t); k.cut(L, i & 1 ? 'slash2' : 'spin', t); yield t; steel(k, c, 12, 1 + i * 0.2, m, A.y - 26); A.flip = s < 0; L.flip = s > 0;
    }
    H.y = 0; d = s; k.play(L, 'fall'); L.white = 30; k.lift(L, 0, 0.13, k.eIn); k.lift(A, -34, 0.1); k.go(A, L.x - d * 26, 0.12); yield 0.1; k.cut(A, 'strike', 0.1); k.lift(A, 0, 0.1, k.eIn); yield 0.1; put(k, A, A.x); put(k, L, L.x); up = false; st.rise = floor0; k.lune(A, 0, 38, 1);
    c.pow = Math.max(c.pow, 1.15); end(k0); k.blow(c, 'slam', 42, 0, d); dust(k, L.x, 14); yield* k.settle(c, 0.6);
  } });

  // ---------------------------------------------------------------- Strike over Feint: up the strings. There is a hand, and above it that hand
  add({ id: 'wager_climb', cell: 'S', acts: '6', who: 'x', len: 8.5, tags: ['blow:S'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, m = 90, k0 = begin(k), i, n = c.brief ? 1 : 4, s = d, t, top = c.brief ? -84 : -540, y = -30, h, RA = { x: m - d * 15, a: null, y0: top }, RL = { x: m + d * 15, a: null, y0: top }, q;
    function hold(w, o, x, r) { r.a = w; w.x = w.px = x; w.flip = o > 0; k.play(w, 'climb'); }
    ROPE.push(RA, RL); cam.hold = m; cam.zf = 1; cam.fast = 4; H.x = m; k.play(A, 'sprint'); k.play(L, 'sprint'); k.go(A, m - d * 26, 0.3, k.eIn); k.go(L, m + d * 26, 0.3, k.eIn); A.trail = L.trail = 0.3; yield 0.26; k.play(A, 'leap', 0.1); k.play(L, 'leap', 0.1); dust(k, A.x, 5); dust(k, L.x, 5); up = !c.brief; light(k0 + 0.5);
    k.lift(A, y, 0.14); k.lift(L, y, 0.14); k.sfx('whoosh_f', 0.8); yield 0.14;
    for (i = 0; i < n; i++) {                               // each on a string of his own, hand over hand. On every other storey they change strings
      hold(A, -s, m - s * 25, RA); hold(L, s, m + s * 25, RL); A.trail = L.trail = 0; h = (top - y) / (n - i); t = c.brief ? 0.3 : 0.6 - i * 0.05; y += h; k.lift(A, y + (i & 1 ? 0 : 5), t, k.eLin); k.lift(L, y + (i & 1 ? 5 : 0), t, k.eLin);
      for (q = 0; q < 2; q++) { k.sfx('step', 1.1 + i * 0.1 + q * 0.2, 0.7); yield t / 2; }
      if (i & 1) {                                          // let go, past each other with the blades, and hold on again over there
        RA.a = RL.a = null; k.play(A, 'leap', 0.08); k.play(L, 'leap', 0.08); A.trail = L.trail = 0.3; y -= 16; k.lift(A, y - 8, 0.2, k.eOut); k.lift(L, y + 8, 0.2, k.eOut); k.go(A, m - s * 17, 0.14, k.eIn); k.go(L, m + s * 17, 0.14, k.eIn); k.sfx('whoosh_f', 0.9); yield 0.05; k.cut(A, 'spincut', 0.1); k.cut(L, 'slash2', 0.1); yield 0.1;
        steel(k, c, 12 + i * 2, 1 + i * 0.12, m, y - 26); twitch(); k.go(A, m + s * 25, 0.16, k.eOut); k.go(L, m - s * 25, 0.16, k.eOut); yield 0.15; s = -s; q = RA.x; RA.x = RL.x; RL.x = q; k.sfx('step', 0.8, 1);
      } else {                                              // one hand stays on the string, the other has the sword. The strings bend to each other
        k.cut(A, 'ropecut', 0.16); k.cut(L, 'ropecut', 0.16); yield 0.06; k.go(A, m - s * 20, 0.1, k.eIn); k.go(L, m + s * 20, 0.1, k.eIn); yield 0.1; steel(k, c, 11 + i * 2, 0.9 + i * 0.14, m, y - 28); twitch(); k.go(A, m - s * 32, 0.2, k.eOut); k.go(L, m + s * 32, 0.2, k.eOut); yield 0.22; k.go(A, m - s * 25, 0.12, k.eIO); k.go(L, m + s * 25, 0.12, k.eIO); yield 0.08;
      }
    }
    RA.a = RL.a = null; A.flip = s < 0; L.flip = s > 0; k.play(A, 'flip', 0.3); k.play(L, 'flip', 0.3); k.lift(A, top - 22, 0.16); k.lift(L, top - 22, 0.16); k.go(A, m - s * 24, 0.3); k.go(L, m + s * 24, 0.3); yield 0.16; k.lift(A, top, 0.14, k.eIn); k.lift(L, top, 0.14, k.eIn); yield 0.14; k.play(A, 'crouchland', 0.3); k.play(L, 'crouchland', 0.3); k.sfx('land', 0.8); k.shake(2); yield 0.4;
    if (!c.brief) {                                         // they stand on the last hand. The next one is already on its way to them
      k.play(A, 'tell_S', 0.2, 0, 3); k.play(L, 'tell_S', 0.2, 0, 3); cam.fast = 1.4; k.dark(0.25); k.sfx('silence', 1); H.at = 3; for (i = 0; i <= 42; i++) { H.down = 112 * k.eIO(i / 42); yield 1 / 60; } yield 0.12; k.dark(0); cam.fast = 9;
    } else { k.play(A, 'tell_S', 0.14, 0, 3); k.play(L, 'tell_S', 0.14, 0, 3); yield 0.16; }
    k.cut(A, 'strike', 0.1); k.cut(L, 'strike', 0.1); k.go(A, m - s * 20, 0.1, k.eIn); k.go(L, m + s * 20, 0.1, k.eIn); yield 0.1; steel(k, c, 22, 1.6, m, top - 32); k.play(A, 'lock'); k.play(L, 'lock'); yield 0.24;
    if (!c.brief) { H.shut = true; H.down = 122; st.opts.flash = 1; k.hold(0.09); k.shake(6); k.kick(0, 9); k.sfx('land', 0.4, 1); A.white = L.white = 30; for (i = -1; i < 2; i++) k.puff(m + i * 14, top - 40, i & 1); yield 0.03; st.opts.flash = 0; }                    // one finger closes. That is all it needs
    k.play(A, c.brief ? 'air' : 'flung'); k.play(L, c.brief ? 'air' : 'flung'); A.trail = L.trail = 0.6; t = c.brief ? 0.16 : 0.7; k.lift(A, -46, t, k.eIn); k.lift(L, -40, t, k.eIn); k.go(A, m - s * 34, t * 0.4, k.eOut); k.go(L, m + s * 34, t * 0.4, k.eOut); k.sfx('whoosh_f', 0.5); H.y = 0;
    yield t * 0.42; H.at = H.down = 0; H.shut = false; k.play(A, 'aerial', t * 0.5, 0, 2); k.play(L, 'fall'); k.go(A, m - s * 16, t * 0.56, k.eIO); k.go(L, m + s * 16, t * 0.56, k.eIO); if (!c.brief) for (i = 0; i < 4; i++) k.puff(m + (i & 1 ? 44 : -44), top * (0.7 - i * 0.16), true); yield t * 0.4; k.cut(A, 'slash2', t * 0.18); k.cut(L, 'spin', t * 0.18); yield t * 0.18;
    d = s; steel(k, c, 14, 1.3, m, -66); L.white = 30; k.play(L, 'fall'); k.lift(L, 0, 0.13, k.eIn); k.play(A, 'tell_S', 0.06, 2, 3); k.go(A, L.x - d * 27, 0.16); yield 0.08; k.cut(A, 'strike', 0.1); k.lift(A, 0, 0.1, k.eIn); yield 0.1; put(k, A, A.x); put(k, L, L.x); k.lune(A, 0, 38, 1);
    c.pow = Math.max(c.pow, 1.2); end(k0); k.blow(c, 'slam', 44, 0, d); dust(k, L.x, 16); yield* k.settle(c, 0.6);
  } });

  // ---------------------------------------------------------------- Guard over Strike: do not watch the man. Watch the hand
  add({ id: 'wager_reads', cell: 'G', acts: '6', who: 'x', len: 8, tags: ['blow:G'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, x = 90, k0 = begin(k), i, s = d, hi = c.brief ? 0.6 : 1, Y = [-34, -52, -18], C = ['strike', 'slash2', 'spin'];
    cam.hold = x; cam.zf = 1; cam.fast = 4; k.play(A, 'guard', 0.3, 0, 1); k.go(A, x, 0.35, k.eIO); k.play(L, 'idle'); k.go(L, x + d * 56, 0.35, k.eIO); tie(L, x + d * 56); H.x = x + d * 40; yield 0.4;
    for (i = c.brief ? 2 : 0; i < 3; i++) {                 // the hand twitches; his strings go tight; and only then does he know it himself
      H.y = -14; twitch(); k.sfx('tick', 0.8 + i * 0.1); yield 0.14; A.flip = s < 0; k.play(A, i === 2 ? 'low' : 'guard', 0.1, 0, 1); yield 0.1;
      yank(k, L, -(54 + i * 46) * hi, 0.16); L.flip = s > 0; k.go(L, x + s * 50, 0.16); yield 0.16; k.play(L, 'tell_S', 0.08, 2, 3); yield 0.1; k.cut(L, C[i], 0.15); L.trail = 0.2; k.go(L, x + s * 23, 0.15, k.eIn); k.lift(L, 0, 0.15, k.eIn); yield 0.15; put(k, L, L.x);
      k.play(A, 'parry', 0.12); steel(k, c, 14 + i * 4, 1.1 + i * 0.2, x + s * 12, Y[i]); dust(k, x, 4 + i * 2); k.go(A, x - s * 9, 0.14, k.eOut); if (i === 1) light(k0 + 0.35); yield 0.12;
      s = -s; tie(L, x + s * 56); H.x = x + s * 40; H.y = 0; k.play(L, 'flip', 0.4); L.trail = 0.3; k.hop(L, x + s * 58, (64 + i * 20) * hi, 0.42); k.go(A, x, 0.3, k.eIO); yield 0.42; put(k, L, x + s * 58); L.flip = s > 0; k.play(L, 'crouchland', 0.16); yield 0.14;      // and is carried over to the other side
    }
    k.play(L, 'tell_S', 0.2, 0, 2); A.flip = s < 0; k.play(A, 'guard', 0.2, 0, 1); k.dark(0.3); cam.fast = 1.5; cam.zf = 1.15; yield c.brief ? 0.16 : 0.4; H.y = -14; twitch(); k.sfx('tick', 0.6); yield 0.14; k.play(A, 'low', 0.1, 0, 1); yield c.brief ? 0.25 : 0.45;             // it twitches. The guard goes down for it, and nothing comes
    k.cut(L, 'spin', 0.12); yield 0.1; snip(k, L); H.y = 0; light(k0 + 0.6); yield 0.3; k.dark(0); cam.zf = 1; cam.fast = 9;                                                                               // he has cut them. Now there is nothing to read
    k.play(L, 'dash'); L.trail = 0.3; k.go(L, x + s * 40, 0.12, k.eIn); yield 0.1; k.cut(L, 'strike', 0.1); k.go(L, x + s * 23, 0.1, k.eIn); yield 0.09; k.play(A, 'stagger', 0.2, 0, 1); k.go(A, x - s * 12, 0.14); steel(k, c, 20, 1.6, x + s * 6, -30); k.go(L, x + s * 14, 0.14); yield 0.16; k.play(A, 'kneel', 0.2); k.cut(L, 'slash2', 0.14); yield 0.12;
    k.play(A, 'parry', 0.1); steel(k, c, 24, 1.8, x, -24); k.play(L, 'stagger', 0.24, 0, 2); k.go(L, x + s * 22, 0.12); yield 0.13; k.cut(A, 'strike', 0.09); A.trail = 0.1; k.go(A, L.mx1 - s * 30, 0.09, k.eIn); yield 0.09; k.lune(A, 0, 38, 1);
    c.pow = Math.max(c.pow, 1.15); end(k0); k.blow(c, 'launch', 58, 30, s); yield* k.settle(c, 0.6);
  } });

  // ---------------------------------------------------------------- Guard over Strike: he comes on a string as long as the sky
  add({ id: 'wager_pendulum', cell: 'G', acts: '6', who: 'x', len: 6.1, tags: ['blow:G'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, x = 90, k0 = begin(k), i, n = c.brief ? 1 : 3, s = d, u = 0, amp = 66, t, r, hi = c.brief ? 0.4 : 1, TOP = -250 * hi, C = ['slash2', 'strike', 'spin'];
    cam.hold = x; cam.zf = 1; cam.fast = 4; k.play(A, 'guard', 0.3, 0, 1); k.go(A, x, 0.3, k.eIO); k.play(L, 'leap', 0.12); k.go(L, x + d * amp, 0.4); yield 0.06; tie(L, x, TOP); H.x = x; H.y = -30; twitch(); L.trail = 0.4; k.lift(L, -96 * hi, 0.34); k.sfx('yank', 1, 1); yield 0.36; k.halt(L);
    step = function () { var q = Math.cos(u * PI); L.x = L.px = x + s * amp * q; L.y = -(6 + (amp * 1.25 - 6) * q * q) * hi; };
    for (i = 0; i < n; i++) {                               // three times through the whole width of the place, and each time the guard is in the way
      t = 0.8 - i * 0.1; L.flip = s > 0; k.play(L, 'air'); L.trail = t; k.sfx('whoosh_f', 0.6 + i * 0.1); A.flip = s < 0; k.play(A, i & 1 ? 'low' : 'guard', 0.12, 0, 1); while (u < 0.34) { u += 1 / 60 / t; yield 1 / 60; }
      k.cut(L, C[i], 0.09); while (u < 0.44) { u += 1 / 60 / t; yield 1 / 60; } k.play(A, 'parry', 0.12); steel(k, c, 14 + i * 5, 1.1 + i * 0.25, x + s * 8, i & 1 ? -20 : -34); k.hold(0.04); dust(k, x, 6 + i * 3); k.go(A, x - s * (12 + i * 4), 0.16, k.eOut); A.skid = 0.2; if (i === 1) light(k0 + 0.4);
      while (u < 1) { u += 1 / 60 / t; yield 1 / 60; } s = -s; u = 0; k.play(L, 'tell_S', 0.12, 0, 3); k.go(A, x, 0.2, k.eIO); amp += 4; yield 0.12;
    }
    A.flip = s < 0; k.play(A, 'kneel', 0.2); k.dark(0.35); cam.fast = 1.5; cam.zf = 1.1; H.y = -60; twitch(); yield 0.55; k.dark(0); cam.zf = 1; cam.fast = 9; light(k0 + 0.6);                               // on one knee; up there he is drawn back further than before
    t = 0.5; k.play(L, 'air'); L.trail = t; while (u < 0.36) { u += 1 / 60 / t; yield 1 / 60; } k.cut(L, 'strike', 0.1); while (u < 0.45) { u += 1 / 60 / t; yield 1 / 60; }
    k.play(A, 'low', 0.08, 0, 1); steel(k, c, 16, 1.4, x, -46); step = null; k.sfx('yank', 0.8, 1); k.lune(A, 1, 30, 0);             // the blade goes over him. And the string is round the other blade
    r = 46; for (i = c.brief ? 3 : 0; i < 5; i++) { s = -s; k.play(L, i & 1 ? 'spin' : 'flung', 0.2); L.trail = 0.2; tie(L, x, -44); t = 0.2 - i * 0.022; k.go(L, x + s * (r - i * 5), t, k.eIO); k.lift(L, -46 + i * 9, t); st.top = L === st.p ? (i & 1 ? 'p' : 'r') : (i & 1 ? 'r' : 'p'); A.flip = s < 0; k.sfx('whoosh_f', 0.9 + i * 0.12); yield t; if (i === 2) { k.tink(even(c), 8, 0.8, -40); twitch(); } }      // shorter, and shorter
    d = s; tie(L, null); H.y = 0; k.play(L, 'slam', 0.16); k.lift(L, 0, 0.1, k.eIn); k.cut(A, 'slash2', 0.1); A.flip = d < 0; k.go(A, L.x - d * 28, 0.1); yield 0.1; put(k, L, L.x); put(k, A, A.x); k.lune(A, 1, 38, 1);
    c.pow = Math.max(c.pow, 1.15); end(k0); k.blow(c, 'slam', 34, 0, d); dust(k, L.x, 14); yield* k.settle(c, 0.6);
  } });

  // ---------------------------------------------------------------- Feint over Guard: he falls in a heap. A guard is no good against a heap
  add({ id: 'wager_heap', cell: 'F', acts: '6', who: 'x', len: 7.3, tags: ['blow:F'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, x = 90, k0 = begin(k), i, g, n = c.brief ? 1 : 3, X = x - d * 38, C = ['slash2', 'thrust', 'spin'];
    cam.hold = x; cam.zf = 1; cam.fast = 4; k.play(L, 'guard', 0.3, 0, 1); k.go(L, x + d * 6, 0.35, k.eIO); k.play(A, 'tell_F', 0.3, 0, 3); k.go(A, X, 0.35, k.eIO); tie(A, X); tie(L, x + d * 6); H.x = X; yield 0.5;
    k.cut(A, 'spin', 0.12); yield 0.1; snip(k, A); k.play(A, 'undone', 0.3); k.lift(A, -8, 0.1); yield 0.18; k.black(1); yield 0.07; g = k.actor(A.who, X, d < 0); g.free = true; k.play(g, 'fall'); g.y = -6; DOLL.push(g); k.lift(g, 0, 0.14, k.eIn); A.hidden = true; k.vanish(A); light(k0 + 0.35); k.black(0); k.play(g, 'kneel', 0.2); k.sfx('land', 0.6); dust(k, X, 6); yield c.brief ? 0.2 : 0.5;      // that is all he was
    k.play(L, 'low', 0.2, 0, 1); k.go(L, x + d * 2, 0.3, k.eIO); yield c.brief ? 0.12 : 0.34;
    for (i = 0; i < n; i++) {                               // one string takes him by the middle of the back
      tie(g, X); H.y = -18; twitch(); yield 0.1; k.play(g, 'launch', 0.24, 0, 2); k.lift(g, -34 - i * 12, 0.14); k.sfx('yank', 1, 1); yield 0.2; k.cut(g, C[i], 0.11); k.go(g, x - d * 23, 0.12, k.eIn); k.lift(g, i === 1 ? -26 : -4, 0.12, k.eIn); g.trail = 0.2; yield 0.12;
      k.play(L, i === 1 ? 'low' : 'parry', 0.12); steel(k, c, 12 + i * 3, 1 + i * 0.15, x - d * 8, -28 - (i === 1 ? 18 : 0)); k.go(L, x + d * (5 + i * 3), 0.12, k.eOut); yield 0.1; k.play(g, 'flung'); k.hop(g, X - d * 6 * i, 20, 0.24); yield 0.24; tie(g, null); H.y = 0; k.play(g, 'kneel', 0.16); k.puff(g.x, 0, true); k.sfx('land', 0.8, 0.6); k.play(L, 'guard', 0.14, 0, 1); yield 0.24 - i * 0.04;
    }
    k.dark(0.4); cam.fast = 1.5; cam.zf = 1.15; k.go(L, x, 0.4, k.eIO); k.sfx('step', 0.8, 0.6); yield 0.42; light(k0 + 0.6);                            // it does not get up again. The guard steps nearer
    A.x = A.px = x + d * 34; A.flip = d > 0; A.over = true; A.hidden = false; k.play(A, 'idle'); A.y = c.brief ? -120 : -190; tie(A, x + d * 34); H.x = x + d * 34; k.lift(A, -84, c.brief ? 0.3 : 0.5, k.eIO); yield c.brief ? 0.32 : 0.6; k.sfx('tick', 0.6); L.flip = d < 0; k.play(L, 'idle'); yield 0.3;      // somebody has come down behind it, head first, quite slowly
    k.dark(0); cam.zf = 1; cam.fast = 9; snip(k, A); A.over = false; k.play(A, 'flip', 0.12); k.lift(A, 0, 0.14, k.eIn); H.y = 0; yield 0.12; put(k, A, A.x); d = -d; A.flip = d < 0; k.cut(A, 'thrust', 0.08); A.trail = 0.1; k.go(A, x - d * 26, 0.08, k.eIn); yield 0.08; k.line(A.x, -24, x + d * 70, -25, 3, 0.2); k.puff(g.x, 0, true);
    c.pow = Math.max(c.pow, 1.1); end(k0); k.blow(c, 'launch', 54, 20, d); yield* k.settle(c, 0.6);
  } });

  // ---------------------------------------------------------------- Feint over Guard: a guard is held by strings too
  add({ id: 'wager_plucked', cell: 'F', acts: '6', who: 'x', len: 6.5, tags: ['blow:F'], fn: function* (c, A, L, d) {
    var k = st.kit, cam = k.cam, x = 90, k0 = begin(k), i, n = c.brief ? 1 : 4, s = -d, hi = c.brief ? -88 : -132, C = ['aerial', 'slash2', 'thrust', 'spin'];
    cam.hold = x; cam.zf = 1; cam.fast = 4; k.play(L, 'guard', 0.3, 0, 1); k.go(L, x, 0.3, k.eIO); tie(L, x); H.x = x; k.play(A, 'tell_F', 0.24, 0, 3); k.go(A, x - d * 48, 0.3, k.eIO); yield 0.36;
    k.play(A, 'leap', 0.12); A.trail = 0.4; dust(k, A.x, 5); k.lift(A, hi, 0.34); k.go(A, x - d * 16, 0.34); k.sfx('whoosh_f', 0.8); yield 0.34; k.play(A, 'air'); light(k0 + 0.35);            // up, to where the strings of the other are
    for (i = 0; i < n; i++) {                               // he plucks one: the guard goes that way. He comes down the other way
      s = -s; k.go(A, x + s * 14, 0.12, k.eIO); k.cut(A, 'slash2', 0.12); yield 0.12; k.line(x + s * 5, hi - 60, x + s * 5, -40, 1, 0.12); k.sfx('tick', 1 + i * 0.12); twitch(); L.flip = s < 0; k.play(L, 'launch', 0.16, 0, 0); k.lift(L, -12, 0.08); k.go(L, x + s * 8, 0.1); yield 0.12; k.lift(L, 0, 0.08, k.eIn); k.play(L, i & 1 ? 'low' : 'guard', 0.1, 0, 1);
      k.play(A, 'air'); A.trail = 0.4; k.go(A, x - s * 36, 0.16, k.eIO); k.lift(A, -30, 0.18, k.eIn); yield 0.12; A.flip = s < 0; k.cut(A, C[i], 0.09); yield 0.07; L.flip = s > 0; k.play(L, 'parry', 0.12); k.go(A, x - s * 25, 0.05); steel(k, c, 11 + i * 3, 0.9 + i * 0.2, x - s * 10, -40); k.go(L, x + s * 5, 0.12, k.eOut); yield 0.1;      // it gets there all the same, just
      k.play(A, 'flip', 0.24); k.lift(A, hi, 0.24); k.go(A, x - s * 14, 0.24); k.go(L, x, 0.2, k.eIO); yield 0.24;
    }
    k.dark(0.35); cam.fast = 1.6; cam.zf = 1.1; s = -s; k.cut(A, 'spin', 0.2); yield 0.18; k.line(x - 10, -120, x + 10, -48, 1, 0.3); k.line(x + 10, -120, x - 10, -48, 1, 0.3); H.y = -20; twitch(); k.sfx('yank', 0.8, 1); k.play(L, 'launch', 0.4, 0, 1); k.lift(L, -14, 0.2); L.flip = s < 0; light(k0 + 0.6); yield 0.3;      // and now two at once
    k.lift(A, 0, 0.44, k.eIO); k.go(A, x - s * 44, 0.44, k.eIO); k.play(A, 'air'); yield 0.44; put(k, A, A.x); A.flip = s < 0; k.play(A, 'idle'); k.sfx('step', 1.1, 0.7); yield 0.45;                                                               // it hangs there with its back to him. He has all the time there is
    d = s; k.dark(0); cam.zf = 1; cam.fast = 9; tie(L, null); H.y = 0; k.lift(L, 0, 0.09, k.eIn); k.cut(A, 'thrust', 0.09); A.trail = 0.12; k.go(A, x - d * 26, 0.09, k.eIn); yield 0.09; put(k, L, L.x); k.line(A.x, -24, x + d * 76, -25, 3, 0.2);
    c.pow = Math.max(c.pow, 1.1); end(k0); k.blow(c, 'launch', 56, 24, d); yield* k.settle(c, 0.6);
  } });

  // ---------------------------------------------------------------- Strike against Strike: one string, over a finger. When he goes up, you come down
  add({ id: 'wager_scales', cell: 'SS', acts: '6', who: 'x', len: 7, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, m = 90, k0 = begin(k), i, n = c.brief ? 3 : 7, hi = c.brief ? -78 : -176, a, b, t, pul = c.brief ? -150 : -262, C = ['strike', 'slash2', 'spin', 'aerial'];
    cam.hold = m; cam.zf = 1; cam.fast = 4; k.play(P, 'tell_S', 0.24, 0, 3); k.play(V, 'tell_S', 0.24, 0, 3); k.go(P, m - d * 22, 0.26, k.eIn); k.go(V, m + d * 22, 0.26, k.eIn); yield 0.26; steel(k, c, 12, 1, m, -32); yield 0.08;
    tie(P, m, pul); tie(V, m, pul); H.x = m; H.y = -40; twitch(); light(k0 + 0.35); yield 0.12; yank(k, P, hi, 0.4); k.go(P, m - d * 20, 0.3); k.go(V, m + d * 20, 0.3); k.play(V, 'low', 0.2, 0, 1); yield 0.42;
    a = V; b = P;                                           // a is down, b is up
    for (i = 0; i < n; i++) {
      t = 0.5 - i * 0.04; k.play(a, 'leap', 0.1); a.trail = b.trail = t; dust(k, a.x, 4); k.sfx('yank', 0.8 + i * 0.07, 0.8); k.lift(a, hi, t, k.eIO); k.lift(b, 0, t, k.eIO); k.play(b, 'tell_S', 0.1, 2, 3); yield t * 0.5 - 0.08;
      k.cut(a, C[i % 4], 0.09); k.cut(b, C[(i + 1) % 4], 0.09); yield 0.09; k.hold(0.03); steel(k, c, 10 + i * 2, 0.9 + i * 0.1, m, hi / 2 - 26); if (i === 3) light(k0 + 0.6); yield t * 0.5 - 0.02; k.sfx('land', 0.9, 0.5); k.play(b, 'land', 0.08); a = i & 1 ? V : P; b = i & 1 ? P : V; a.airborne = false;
    }
    k.play(P, 'air'); k.play(V, 'air'); k.lift(P, hi / 2, 0.4, k.eIO); k.lift(V, hi / 2, 0.4, k.eIO); k.dark(0.35); cam.fast = 1.6; yield 0.4; k.play(P, 'lock'); k.play(V, 'lock'); k.sfx('silence', 1); k.tink(even(c), 6, 0.5, hi / 2 - 30); yield 0.6; k.dark(0); cam.fast = 9;      // they weigh the same
    k.cut(P, 'spin', 0.12); k.cut(V, 'spin', 0.12); yield 0.12; snip(k, P); tie(V, null); k.hold(0.05); H.y = 0; k.lift(P, -20, c.brief ? 0.12 : 0.24, k.eIn); k.lift(V, -20, c.brief ? 0.12 : 0.24, k.eIn); P.trail = V.trail = 0.3; k.cut(P, 'strike', 0.2); k.cut(V, 'strike', 0.2); yield c.brief ? 0.12 : 0.24;
    steel(k, c, 26, 1.8, m, -44); k.hit.peak('lock'); k.fire(c); yield 0.06; k.play(P, 'launch', 0.3); k.play(V, 'launch', 0.3); k.hop(P, m - d * 54, 20, 0.36); k.hop(V, m + d * 54, 20, 0.36); P.land = V.land = 'crouchland'; dust(k, m, 12); yield 0.42; end(k0); if (c.rup) k.apart(c, 12, 0.2); cam.hold = null; cam.zf = 0; yield 0.45;
  } });

  // ---------------------------------------------------------------- Guard against Guard: they walk round each other, and it winds them up
  add({ id: 'wager_wound', cell: 'GG', acts: '6', who: 'x', len: 6.2, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, m = 90, k0 = begin(k), i, u = 0, v = 0, r = 30, hi = c.brief ? 0.45 : 1, h = 0, turns = c.brief ? 2 : 5, last = 0, half;
    cam.hold = m; cam.zf = 1.05; cam.fast = 3; k.play(P, 'guard', 0.3, 0, 1); k.play(V, 'guard', 0.3, 0, 1); k.go(P, m - d * r, 0.35, k.eIO); k.go(V, m + d * r, 0.35, k.eIO); tie(P, m, -210 * hi - 40); tie(V, m, -210 * hi - 40); H.x = m; yield 0.45;
    step = function () { var q = Math.cos(u * PI), z = Math.sin(u * PI); P.x = P.px = m - d * r * q; V.x = V.px = m + d * r * q; P.y = V.y = -h; P.flip = P.x > V.x; V.flip = !P.flip; st.top = z > 0 ? 'p' : 'r'; };
    v = 1.2; while (u < turns) {                                                    // round; and every time round there is less string
      u += v / 60; v += 0.022; h = Math.max(0, u - 0.8) * 34 * hi; r = 30 - Math.min(9, u * 2.4); half = Math.floor(u + 0.5); if (half !== last) { last = half; k.sfx('step', 0.8 + u * 0.1, 0.6); k.tink(even(c), 4 + half * 2, 0.4 + half * 0.12, -30 - h); twitch(); H.y = -h * 0.8; if (half === 2) light(k0 + 0.35); k.play(P, half & 1 ? 'low' : 'guard', 0.12, 0, 1); k.play(V, half & 1 ? 'low' : 'guard', 0.12, 0, 1); } yield 1 / 60;
    }
    u = turns; k.play(P, 'lock'); k.play(V, 'lock'); k.dark(0.4); cam.fast = 1.6; cam.zf = 1.15; k.sfx('silence', 1); for (i = 0; i < 42; i++) { u = turns + Math.sin(i * 0.4) * 0.03; yield 1 / 60; }                       // wound as tight as it goes
    k.dark(0); cam.zf = 1; cam.fast = 8; light(k0 + 0.6); v = 1; last = turns; k.play(P, 'parry', 0.12); k.play(V, 'parry', 0.12);
    while (u > 0) {                                         // and back again, all of it, at once
      v += 0.22; u = Math.max(0, u - v / 60); h = Math.max(0, u - 0.4) * 34 * hi; half = Math.floor(u + 0.5); if (half !== last) { last = half; P.trail = V.trail = 0.2; k.play(P, 'spin', 0.2); k.play(V, 'spin', 0.2); k.sfx('whoosh_f', 0.8 + v * 0.03); steel(k, c, 12, 1.1, m, -30 - h); H.y = -h; } yield 1 / 60;
    }
    step = null; put(k, P, m - d * 20); put(k, V, m + d * 20); tie(P, null); tie(V, null); H.y = 0; k.face(P); k.face(V); k.play(P, 'parry', 0.12); k.play(V, 'parry', 0.12); steel(k, c, 22, 1.6, m, -30); dust(k, m, 10); k.fire(c); yield 0.06; k.apart(c, 42, 0.5); yield 0.1; end(k0); cam.hold = null; cam.zf = 0; yield 0.55;
  } });

  // ---------------------------------------------------------------- Feint against Feint: two are fighting. Two are watching
  add({ id: 'wager_gallery', cell: 'FF', acts: '6', who: 'x', len: 6.4, tags: [], fn: function* (c) {
    var k = st.kit, P = st.p, V = st.r, cam = k.cam, d = V.x < P.x ? -1 : 1, m = 90, k0 = begin(k), i, n = c.brief ? 1 : 4, a, b, hi = c.brief ? -92 : -168, t, s = d, C = ['slash2', 'spin', 'thrust', 'slash2'];
    cam.hold = m; cam.zf = 1; cam.fast = 4; k.play(P, 'tell_F', 0.24, 0, 3); k.play(V, 'tell_F', 0.24, 0, 3); k.go(P, m - d * 40, 0.3, k.eIO); k.go(V, m + d * 40, 0.3, k.eIO); yield 0.36;
    k.black(1); yield 0.07; a = k.actor(P.who, m - d * 40, d < 0); b = k.actor(V.who, m + d * 40, d > 0); a.free = b.free = b.loose = true; k.play(a, 'air'); k.play(b, 'air'); a.y = b.y = -8; DOLL.push(a, b); tie(a, m - d * 14, hi - 20); tie(b, m + d * 14, hi - 20);
    put(k, P, m - d * 15, hi); put(k, V, m + d * 15, hi); P.flip = d > 0; V.flip = d < 0; k.play(P, 'low', 0.1, 0, 1); k.play(V, 'low', 0.1, 0, 1); H.x = m; H.y = hi * 0.5; light(k0 + 0.45); k.black(0); yield 0.3;      // up there, back to back, each with a hand full of strings
    for (i = 0; i < n; i++) {                               // the two on the boards are thrown at each other
      t = 0.24; k.cut(P, 'slash2', 0.2); k.cut(V, 'slash2', 0.2); k.play(a, 'dash'); k.play(b, 'dash'); k.sfx('yank', 0.9 + i * 0.1, 0.8); a.trail = b.trail = t; k.go(a, m - s * 21, t, k.eIn); k.go(b, m + s * 21, t, k.eIn); k.lift(a, i & 1 ? -44 : -4, t); k.lift(b, i & 1 ? -44 : -4, t); yield t - 0.1; k.cut(a, C[i], 0.1); k.cut(b, C[(i + 1) % 4], 0.1); yield 0.1; steel(k, c, 12 + i * 2, 1 + i * 0.12, m, a.y - 28);
      k.play(a, 'flung'); k.play(b, 'flung'); k.hop(a, m + s * 38, 26, 0.3); k.hop(b, m - s * 38, 30, 0.3); s = -s; yield 0.32; a.flip = s < 0; b.flip = s > 0; k.play(a, 'land', 0.14); k.play(b, 'land', 0.14); k.puff(a.x, 0); k.puff(b.x, 0); yield 0.1;
    }
    k.play(P, 'idle'); k.play(V, 'idle'); k.dark(0.25); k.sfx('tick', 0.6); yield 0.4; P.flip = !P.flip; V.flip = !V.flip; k.sfx('silence', 1); yield 0.42; k.dark(0);                                  // whose is the other one
    tie(a, null); tie(b, null); k.play(a, 'kneel', 0.16); k.play(b, 'kneel', 0.16); k.sfx('land', 0.6); dust(k, a.x, 6); dust(k, b.x, 6); cam.fast = 8; k.cut(P, 'thrust', 0.1); k.cut(V, 'thrust', 0.1); yield 0.1; steel(k, c, 14, 1.1, m, hi - 26); yield 0.08;      // both let go of everything
    t = c.brief ? 0.16 : 0.32; P.trail = V.trail = t; H.y = 0; k.lift(P, -14, t, k.eIn); k.lift(V, -14, t, k.eIn); k.go(P, m - d * 20, t); k.go(V, m + d * 20, t); k.cut(P, 'spin', t); k.cut(V, 'spin', t); yield t; k.black(1); DOLL.length = 0; yield 0.03; k.black(0); steel(k, c, 24, 1.7, m, -40); k.fire(c); dust(k, m, 12); yield 0.05;
    k.play(P, 'flip', 0.3); k.play(V, 'flip', 0.3); k.hop(P, m - d * 54, 16, 0.34); k.hop(V, m + d * 54, 16, 0.34); P.land = V.land = 'crouchland'; yield 0.4; end(k0); if (c.rup) k.apart(c, 14, 0.2); cam.hold = null; cam.zf = 0; yield 0.5;
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
