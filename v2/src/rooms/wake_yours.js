// SHOW ME MY RIVAL 2.0 - the Wake: the blows you land on him. The box is the weapon, so every blow has two forms:
//   with    it hangs on your back. It is taller than you: you are pulled along by it, you ride it, stand it up, let go of it. It hits him, so from then on he carries it
//   bare    he carries it. You have a sword and are small: into the dress, on to the box on his back, round it, under it. It stays with him
// S loaded (heavy), sled, bare: hem, lip.  G bite (heavy), shell, bare: maypole, shoulder.  F openhand (heavy), foot, bare: tock, skywards.  The last blow: S round (the signature), G bearer, F knocks.
// After a last blow he has the box again and stands: the kneeling (wake_deeds.js) begins there.
(function (R) {
  'use strict';
  if (!R.Fort || !R.WakeBox) return;
  var F = R.Fort, H = F.H, W = R.WakeBox, G = R.Grit, M = Math, PI = M.PI, Q = PI / 2, RED = R.Pal.R7.cloth[4], cl = H.cl, jump = H.jump, loose = H.loose, ground = H.ground, rad = H.rad;
  function E(o, k, v, t, e) { R.Engine.tween(o, k, v, t, e || 'out'); }
  function near(S, z, x) { H.near(S, z + 0.12, x); }                    // the pit is wide: the eye goes in a little further than elsewhere
  function land(c, S, d) { H.land(c, S, d); if (c.w >= 4 && !S.finish) W.burst(c.L.x, M.min(-14, c.L.y - 22), 0.1); if (!S.finish) W.bite(1.62, 0.24); return d; }
  function X(x) { return cl(x, 22, 338); }
  function tones() { var T = G.stain; return T.HUES[T.k > 0.6 ? T.hue : 0]; }
  function rc(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, w, h); }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 30 + 26 * v, 0.22, 0.32, 11, 4); k.puff(x - 12, -80, true); k.puff(x + 12, 80, true); k.shake(2 + 3 * v); k.kick(0, 4 + 4 * v); k.sfx('land', 0.75 - 0.2 * v, 1); if (v > 0.7) W.clods(x, -84, 4 + v * 5 | 0, 70); }
  // the box is moved by the move and stays loose when it is there
  function free(b, vx, vy, va) { b.mode = 'free'; b.job = null; b.still = 0; b.vx = vx || 0; b.vy = vy || 0; b.va = va || 0; }
  // the empty dress takes its shape again, a little too much of it first
  function* fill(S, t) { E(S.V, 'fill', 1.12, t * 0.6, 'out'); yield t * 0.6; E(S.V, 'fill', 1, t * 0.4, 'io'); yield t * 0.4; }
  // where his sleeve really ends: a pose may ask for more than his arm has
  function cuff(L) { var n = W.neck(L), h = W.hand(L), x = h[0] - n[0], y = h[1] - n[1] - 5, u = M.min(1, 23 / (M.hypot(x, y) || 1)); return [n[0] + x * u, n[1] + 5 + y * u]; }
  function back(S, A, x, h, t) { var k = S.kit; k.play(A, 'flip', t, 0, 5); k.hop(A, X(x), h, t); A.land = 'land'; k.sfx('leap', 1.1, 0.6); }

  function add(cell, id, flags, withBox, bare) {
    if (flags.indexOf('z') < 0) W.moves.push({ cell: cell, who: 'p', id: id, heavy: flags.indexOf('h') >= 0, forms: [withBox && 'you', bare && 'he'] }); withBox = withBox || bare;
    F.add('wake', cell, id, 'p', flags, function* (c, A, L, d, S) {
      var b = S.o.coffin, ok = false; if (!b.who) W.give('r'); L.fill = 1;
      try { yield* (b.who === 'p' ? withBox : bare)(c, A, L, d, S, S.kit, b); ok = true; } finally { W.open(0); W.hush = false; b.rider = null; b.front = false; L.lean = 0; if (!ok) L.fill = 1; else if (L.fill !== 1) E(L, 'fill', 1, 0.2, 'io'); if (b.who !== 'r' || b.mode !== 'back') W.give('r'); }
    });
  }

  // ================================================================ STRIKE against his FEINT
  // You and the box throw each other. It comes down on its foot, in front of you, and his lunge ends on wood. Over it goes you; over you comes the box
  add('S', 'loaded', 'h', function* (c, A, L, d, S, k, b) {
    var x = A.x;
    near(S, 1); k.play(A, 'heave', 0.2, 0, 1); k.play(L, 'tell_F', 0.14, 0, 3); k.sfx('string', 0.7); W.swing('p', { d: d, from: PI, to: Q, r: 34, sec: 0.2, up: 20, then: 'held' }); yield 0.13;
    k.cut(L, 'thrust', 0.13); k.go(L, x + d * 70, 0.15, k.eIn); L.trail = 0.1; yield 0.07; W.move(x + d * 30, -25, 0, 0.1, k.eIn); k.cut(A, 'axe', 0.1); k.sfx('whoosh_s', 0.7); yield 0.1;
    thud(S, x + d * 30, 0.6); H.clang(S, x + d * 44, -30, 0.5); k.sfx('stone', 0.7); k.sfx('guard_up', 0.6, 0.7); k.play(L, 'swept', 0.24); k.go(L, x + d * 98, 0.2, k.eOut); L.skid = 0.2; yield 0.06;
    k.play(A, 'leap', 0.08); A.trail = 0.3; k.hop(A, x + d * 60, 62, 0.34); k.sfx('leap', 0.8); k.sfx('step', 1.4); near(S, 1.05); yield 0.1; k.play(A, 'flip', 0.2, 2, 4); yield 0.08;      // your weight, and then its weight
    W.swing('p', { d: d, from: PI * 0.92, to: -0.08, r: 40, sec: 0.24, up: 16, front: true, then: 'held' }); k.sfx('string', 0.45); k.sfx('whoosh_s', 0.45); k.play(L, 'tell_G', 0.2, 0, 2); yield 0.16; k.cut(A, 'axe', 0.08); yield 0.08;
    ground(A, k); land(c, S, d); k.line(L.x - d * 6, -96, L.x + d * 2, -4, 9, 0.2); k.play(L, 'slam', 0, 1); L.fill = 0.9; E(L, 'fill', 0.12, 0.07, 'in'); k.sfx('door_burst', 0.8, 0.7); thud(S, L.x, 1.2); k.hold(0.08); yield 0.12;
    b.who = 'r'; free(b, d * 60, -90, d * 3); k.go(L, X(L.x + d * 16), 0.2); yield 0.2; back(S, A, L.x - d * 84, 20, 0.36); S.go(S.mid + d * 20); k.play(L, 'kneel', 0.2); yield* fill(S, 0.4); W.give('r'); yield 0.2;
  },
  // Under the thrown sleeve and in at the hem. There is nobody inside. The dress fights with itself, and you leave it by the sleeve
  function* (c, A, L, d, S, k, b) {
    var n, h, on = true, t = 0;
    near(S, 1.15); k.play(A, 'tell_S', 0.12, 0, 2); k.play(L, 'tell_F', 0.14, 0, 3); yield 0.12; k.cut(L, 'thrust', 0.12); k.go(L, A.x + d * 60, 0.14, k.eIn); k.sfx('whoosh_f', 0.8); yield 0.09;
    k.play(A, 'slide'); A.trail = 0.3; k.sfx('dash', 1.3); k.go(A, L.mx1 - d * 4, 0.15, k.eLin); yield 0.13; A.hidden = true; ground(A, k); k.sfx('curtain', 1.3); k.puff(L.x, 0, false);
    near(S, 1.6, L.x - d * 6); k.play(L, 'stagger', 0.44, 0, 2); S.fx.hook = function (dt) { t += dt; if (on) { L.fill = 1.08 + 0.09 * M.sin(t * 34); L.lean = 9 * M.sin(t * 21); } };
    for (n = 0; n < 3; n++) { yield 0.1; h = [-18, -38, -27][n]; k.line(L.x - 6 + n * 4, h + 4, L.x + (n & 1 ? -36 : 38), h - 8 + n * 5, 3, 0.13); k.burst('ash', L.x + (n & 1 ? -14 : 14), h, 5, n & 1 ? PI : 0, 1, 1.4); k.sfx(['cut_big', 'swing', 'cut_big'][n], 1.2 + n * 0.2, 0.7); k.sfx('curtain', 1 + n * 0.3, 0.5); k.shake(1.4); }      // the cloth is cut from inside
    yield 0.07; h = W.hand(L); on = false; L.lean = -14; A.x = A.px = h[0]; A.y = M.min(-14, h[1] + 12); A.hidden = false; A.flip = d < 0; k.cut(A, 'spincut', 0.05); A.trail = 0.3; k.hop(A, X(L.x - d * 74), 22, 0.34); A.land = 'crouchland'; yield 0.05;
    land(c, S, d); k.play(L, 'undone', 0.3); k.slash(h[0], h[1], 26, rad(d, 2.6), -d, 7, 0.8, 1); k.sfx('screen_cut', 1.2, 0.6); near(S, 1.05); E(L, 'fill', 0, 0.26, 'in'); E(L, 'lean', 0, 0.2); W.drag('r', 60); b.vx = d * 14; b.vy = -30; k.sfx('gust', 0.7); yield 0.32;       // and it falls in, with the box on top
    k.play(L, 'kneel', 0.2); k.hold(0.03); yield 0.34; k.sfx('gust', 1.4, 0.4); S.go(S.mid + d * 12); yield* fill(S, 0.42); W.give('r'); k.play(L, 'stagger', 0.3, 2, 4); yield 0.24;
  });

  // The box lies down, you jump on it, and it runs. He is lifted off his hem and comes down on the lid
  add('S', 'sled', '', function* (c, A, L, d, S, k, b) {
    var x = A.x, n = 0;
    near(S, 1.1); k.play(L, 'tell_F', 0.14, 0, 3); k.play(A, 'heave', 0.14, 0, 1); W.move(x + d * 22, -11, -d * Q, 0.13, k.eIn); yield 0.13; k.sfx('stone', 0.9); k.puff(x + d * 40, d * 40, true); k.play(A, 'leap', 0.06); k.go(A, x + d * 18, 0.08); k.lift(A, -24, 0.08); yield 0.08;
    W.ride('p', -d * 6); free(b, d * 430); k.cut(L, 'thrust', 0.12); k.go(L, L.x - d * 8, 0.12, k.eIn); k.play(A, 'slide', 0.3, 1, 2); k.sfx('dash', 0.7); k.sfx('stone', 0.6, 0.7);
    while (n++ < 40 && d * (L.x - b.x) > 36) { if (d * b.vx < 320) b.vx = d * 380; if (n % 3 === 0) { k.spark(b.x - d * 24, -1, 4, rad(d, 3.6), 0.7, 200, 23, 21); k.puff(b.x - d * 26, -d * 40, n % 2 === 0); } yield 0.016; }
    land(c, S, d); k.sfx('shove', 0.6); k.ring(L.x - d * 8, -8, 26, 1, 0.18, 23, 4); k.play(L, 'flung', 0.44, 0, 5); L.trail = 0.2; n = X(L.x + d * 26); k.hop(L, n, 44, 0.44); W.unride(); A.airborne = true; k.play(A, 'flip', 0.4, 0, 5); k.hop(A, X(n - d * 88), 34, 0.42); A.land = 'crouchland'; W.move(n + d * 4, -11, -d * Q, 0.3, k.eOut); yield 0.44;      // it has run on under him
    W.hush = true; L.y = -20; L.airborne = true; k.halt(L); k.play(L, 'slam', 0.2, 1, 3); L.fill = 0.6; k.sfx('door_burst', 1.2, 0.5); thud(S, L.x, 0.6); yield 0.2; k.hop(L, X(n - d * 6), 6, 0.16); k.play(L, 'crouchland', 0.2, 1, 3); W.hush = false; W.give('r'); yield* fill(S, 0.22);
  },
  // Up his sleeve and on to the box he carries. He is pressed together like a bellows, all his air goes out, and it throws you off again
  function* (c, A, L, d, S, k, b) {
    var on = false;
    near(S, 1.1); k.play(L, 'tell_F', 0.12, 0, 3); k.play(A, 'tell_S', 0.1, 0, 1); yield 0.1; k.cut(L, 'thrust', 0.12); k.go(L, A.x + d * 62, 0.14, k.eIn); yield 0.08; k.play(A, 'leap', 0.07); A.trail = 0.4; k.go(A, L.mx1 - d * 28, 0.1, k.eLin); k.lift(A, -26, 0.1, k.eOut); k.sfx('leap', 1.2); yield 0.1;
    k.sfx('step', 1.5); k.play(A, 'sprint'); k.go(A, L.x - d * 6, 0.09, k.eLin); k.lift(A, -48, 0.09, k.eLin); yield 0.09; k.sfx('step', 1.8); k.play(A, 'leap', 0.06); k.go(A, L.x + d * 9, 0.17, k.eLin); k.lift(A, -92, 0.1, k.eOut); yield 0.1; k.play(A, 'crouchland', 0.1, 0, 2); k.lift(A, W.top(b.x) - 2, 0.07, k.eIn); yield 0.07;
    land(c, S, d); L.flip = d > 0; k.play(L, 'crouchland', 0.2, 1, 2); on = true; S.fx.hook = function () { if (on) { A.x = A.px = b.x; A.y = M.min(-10, W.top(b.x) - 1); } }; k.halt(A); E(L, 'fill', 0.2, 0.09, 'in'); k.sfx('gust', 0.5); k.sfx('curtain', 0.6); k.puff(L.x - 14, -110, true); k.puff(L.x + 14, 110, true); k.puff(L.x - 8, -70, true); k.shake(3); k.kick(0, 8); k.hold(0.06); yield 0.24;
    on = false; k.sfx('gust', 1.3, 0.6); near(S, 1); E(L, 'fill', 1.15, 0.1, 'out'); back(S, A, L.x - d * 88, 46, 0.42); A.airborne = true; k.play(L, 'stagger', 0.36, 0, 4); L.lean = 0; yield 0.14; E(L, 'fill', 0.86, 0.12, 'io'); yield 0.12; E(L, 'fill', 1, 0.14, 'io'); yield 0.18;
  });

  // ================================================================ GUARD against his STRIKE
  // You stand the box up between you. It opens, and it shuts on his sleeve. He pulls, and pulls, and has it
  add('G', 'bite', 'h', function* (c, A, L, d, S, k, b) {
    var x = A.x + d * 26, n, bit = false;
    near(S, 1.15); k.play(L, 'tell_S', 0.18, 0, 3); k.play(A, 'heave', 0.12, 0, 1); W.move(x, -25, 0, 0.16, k.eIn); yield 0.15; k.sfx('stone', 0.8); k.play(A, 'press', 0.2, 1, 2); k.go(A, x - d * 20, 0.1); k.cut(L, 'strike', 0.14); k.go(L, x + d * 42, 0.14, k.eIn); L.trail = 0.1; yield 0.05; W.open(1, 0.07); k.sfx('back', 0.7); yield 0.09;
    S.fx.front.push(function (g, ox, fy) { if (!bit) return; var n = W.neck(L), h = W.at(d * 5, 9), i, u, m = tones(), y = n[1] + 5; for (i = 0; i <= 22; i++) { u = i / 22; rc(g, m[0], n[0] + (h[0] - n[0]) * u - ox - 3, fy + y + (h[1] - y) * u - 3, 6.5, 6.5); } for (i = 0; i < 4; i++) { u = 0.35 + i * 0.17; rc(g, m[5], n[0] + (h[0] - n[0]) * u - ox - 0.5, fy + y + (h[1] - y) * u - 3, 1.5, 6.5); } });
    k.play(L, 'catch', 0.1, 1, 1); bit = true; k.go(L, x + d * 34, 0.05); yield 0.05; W.open(0.12, 0.05); yield 0.05; k.sfx('door_burst', 1.5, 0.8); k.sfx('clank', 0.6); k.hold(0.08); k.shake(3); k.punch(0.14); near(S, 1.5); H.stone(S, x + d * 8, -28, 6, d); yield 0.16;      // it bites
    for (n = 0; n < 2; n++) { k.play(L, 'heave', 0.16, 1, 3); E(L, 'lean', 18 + n * 6, 0.1); k.go(L, x + d * (48 + n * 4), 0.1); k.sfx('yank', 0.8 + n * 0.2); k.sfx('string', 0.8 + n * 0.12, 0.5); W.move(x + d * (3 + n * 3), -26, d * (0.13 + n * 0.12), 0.1, k.eOut); A.skid = 0.1; k.go(A, A.x + d * 3, 0.1); yield 0.13; W.move(x, -25, 0, 0.09, k.eIn); E(L, 'lean', 0, 0.09, 'in'); k.go(L, x + d * 43, 0.09, k.eIn); yield 0.09; k.sfx('stone', 1 + n * 0.1, 0.6); k.puff(x, d * 20, false); }
    k.play(A, 'punt', 0.08, 1, 1); k.play(L, 'heave', 0.14, 1, 3); E(L, 'lean', 26, 0.14); k.sfx('yank', 0.6); near(S, 1.05); W.move(x + d * 6, -27, d * 0.42, 0.14, k.eOut); yield 0.1; k.cut(A, 'bigboot', 0.05); yield 0.05; k.sfx('shove', 1.1, 0.7); W.move(x + d * 34, -12, d * Q, 0.13, k.eIn); k.go(L, x + d * 46, 0.1); yield 0.1;      // the third time he has it
    land(c, S, d); k.play(L, 'slam', 0, 1); E(L, 'fill', 0.1, 0.05, 'in'); E(L, 'lean', 0, 0.1); thud(S, x + d * 40, 1.1); k.sfx('big_bell', 0.7, 0.5); k.hold(0.07); bit = false; W.open(0); yield 0.34; k.play(A, 'land', 0.3); S.go(S.mid + d * 18);
    for (n = 0; n < 2; n++) { E(L, 'fill', 0.4, 0.09); W.move(b.x, -17, d * (Q - 0.2), 0.09); yield 0.1; E(L, 'fill', 0.12, 0.08, 'in'); W.move(b.x, -11, d * Q, 0.08, k.eIn); yield 0.1; k.sfx('stone', 1.2, 0.4); }       // it lifts twice, like a lid on a pot
    W.give('r'); k.play(L, 'kneel', 0.2); yield* fill(S, 0.36); yield 0.1;
  },
  // His box comes down on you and your blade sends it back up. It goes all the way round him, and he has forgotten it
  function* (c, A, L, d, S, k, b) {
    near(S, 1); k.play(L, 'tell_S', 0.24, 0, 3); k.play(A, 'tell_G', 0.2, 0, 2); k.sfx('string', 0.6); W.swing('r', { d: -d, from: PI, to: 0.3, r: 44, sec: 0.34, up: 34, front: true, then: 'held' }); k.sfx('whoosh_s', 0.6); yield 0.2; k.cut(L, 'strike', 0.12); k.cut(A, 'uppercut', 0.12); k.go(A, L.x - d * 74, 0.12); yield 0.13;
    H.clang(S, A.x + d * 16, -44, 1); k.sfx('clash_g', 0.6); k.sfx('guard_break', 0.8, 0.6); k.puff(A.x - d * 6, -d * 60, true); k.hold(0.05); k.play(L, 'swept', 0.3); E(L, 'lean', -14, 0.2);
    W.swing('r', { d: -d, from: 0.42, to: PI * 1.02, r: 46, sec: 0.32, ease: k.eLin, up: 34, then: 'held' }); k.sfx('whoosh_s', 0.9); k.sfx('string', 0.9, 0.6); yield 0.2; k.play(L, 'tell_G', 0.12, 0, 1); k.play(A, 'land', 0.2, 0, 1); k.sfx('tick', 0.8); yield 0.12;      // all the way round
    W.move(L.x + d * 8, -24, d * 0.7, 0.07, k.eIn); yield 0.07; land(c, S, -d); L.flip = d > 0; k.ring(L.x + d * 8, -26, 32, 1, 0.2, 23, 4); k.sfx('shove', 0.5); k.play(L, 'flung', 0.3, 5, 2); E(L, 'lean', 26, 0.1); L.trail = 0.3; back(S, A, L.x - d * 112, 26, 0.36); k.hop(L, X(L.x - d * 28), 16, 0.28); free(b, -d * 60, -110, -d * 4); b.len = 34; yield 0.28;
    ground(L, k); k.play(L, 'crouchland', 0.2, 1, 2); E(L, 'fill', 0.36, 0.06, 'in'); E(L, 'lean', 0, 0.3); thud(S, L.x, 0.9); yield 0.16; k.play(L, 'crouchland', 0.4, 2, 4); yield* fill(S, 0.4); W.give('r'); S.go(S.mid + d * 14); yield 0.16;
  });

  // You turn your back. He hits the lid. Then you stand up, and the box is taller than you by exactly his chin
  add('G', 'shell', '', function* (c, A, L, d, S, k, b) {
    near(S, 1.25); k.play(L, 'tell_S', 0.14, 0, 3); A.flip = d > 0; k.play(A, 'crouchland', 0.16, 0, 2); k.sfx('string', 1); yield 0.13; k.cut(L, 'strike', 0.13); L.trail = 0.1; k.go(L, A.x + d * 48, 0.13, k.eIn); yield 0.13;
    H.clang(S, A.x + d * 22, -30, 0.8); k.sfx('toll', 0.8, 0.8); k.sfx('stone', 1.1, 0.6); k.play(A, 'sinking', 0.1); k.go(A, A.x - d * 6, 0.1); W.kick(-d * 90, 40, 0); k.play(L, 'swept', 0.12); E(L, 'lean', 8, 0.08); near(S, 1.35); yield 0.14;      // he bends over it, to look
    k.cut(A, 'uppercut', 0.08); W.move(L.x - d * 12, -38, d * 0.42, 0.08, k.eIn); k.sfx('whoosh_f', 0.7); yield 0.08; land(c, S, d); k.ring(L.x - d * 4, -58, 30, 1, 0.2, 23, 4); k.sfx('guard_break', 0.7, 0.8); k.kick(0, -9); near(S, 1.05); E(L, 'lean', -20, 0.08); k.play(L, 'launch', 0.4, 0, 3); L.trail = 0.2; k.hop(L, X(L.x + d * 34), 34, 0.4); b.who = 'r'; b.len = 34; free(b, d * 60, -190, d * 7); yield 0.4;
    ground(L, k); k.play(L, 'crouchland', 0.24, 1, 3); E(L, 'fill', 0.5, 0.06, 'in'); E(L, 'lean', 0, 0.2); thud(S, L.x, 0.6); A.flip = d < 0; k.play(A, 'land', 0.24); yield 0.14; W.give('r'); k.sfx('string', 0.5, 0.6); yield* fill(S, 0.3);
  },
  // He drives his box into the floor beside you like a post. A post is a thing to swing round
  function* (c, A, L, d, S, k, b) {
    var x = A.x + d * 8;
    near(S, 1.1); k.play(L, 'tell_S', 0.18, 0, 3); W.move(x + d * 14, -74, d * 0.3, 0.17, k.eOut); k.sfx('string', 0.7); yield 0.16; k.cut(L, 'strike', 0.1); k.go(L, x + d * 50, 0.1); k.play(A, 'sway', 0.1, 0, 1); k.go(A, x - d * 20, 0.1); W.move(x, -25, 0, 0.1, k.eIn); yield 0.1;
    thud(S, x, 0.7); k.sfx('stone', 0.6); k.hold(0.03); yield 0.03; k.play(A, 'leap', 0.06); k.lift(A, -20, 0.08); k.go(A, x - d * 10, 0.08); k.sfx('leap', 1.3); yield 0.07; b.front = false; k.cut(A, 'kick', 0.13); A.trail = 0.3; k.go(A, x + d * 22, 0.13, k.eIn); k.sfx('whoosh_f', 1.2); yield 0.13;      // one hand on its edge, both feet out
    land(c, S, d); k.ring(L.x - d * 8, -32, 24, 1, 0.18, 23, 4); k.sfx('shove', 1); k.play(L, 'twisted', 0.16); E(L, 'lean', -18, 0.1); k.go(L, X(L.x + d * 40), 0.4, k.eOut); L.skid = 0.4; W.move(x, -25, d * 0.12, 0.08); yield 0.09;
    b.front = true; k.play(A, 'whirl', 0.24); A.flip = d > 0; k.go(A, x - d * 16, 0.22, k.eIO); k.lift(A, 0, 0.22, k.eIn); yield 0.2; A.flip = d < 0; k.play(A, 'land', 0.2); b.front = false; k.play(L, 'stagger', 0.24, 1, 3); E(L, 'lean', 0, 0.2);        // round behind it, and you stand where you stood
    k.sfx('yank', 0.8); k.sfx('string', 0.5); W.give('r'); k.play(L, 'heave', 0.3, 1, 3); yield 0.3;
  });

  // ================================================================ FEINT against his GUARD
  // He holds: nobody holds like him. You both pull, lower and lower. Then you open your hand
  add('F', 'openhand', 'h', function* (c, A, L, d, S, k, b) {
    var x = (A.x + L.x) / 2 - d * 4, n, e;
    near(S, 1.2); k.play(L, 'guard', 0.16, 0, 2); k.play(A, 'tell_F', 0.12, 0, 3); W.move(x, -22, d * Q, 0.15); yield 0.14; b.who = null; k.sfx('string', 1); k.play(L, 'catch', 0.12, 0, 2);
    S.fx.front.push(function (g, ox, fy) { if (e === 9) return; var h = cuff(L), q = W.at(0, 25); W.rope(g, tones(), h[0], h[1], q[0], q[1], 0, ox, fy); }); k.go(A, x - d * 34, 0.1); k.go(L, x + d * 50, 0.12); yield 0.1; k.play(A, 'press', 0.2, 1, 1);
    for (n = 0; n < 3; n++) { e = n === 2 ? 0.2 : 0.15; k.play(L, 'heave', e, 0, 1); E(L, 'lean', -10 - n * 7, e * 0.7); k.go(L, x + d * (52 + n * 5), e); W.move(x + d * (n === 1 ? -5 : 4), -22 + n, d * (Q + (n & 1 ? 0.08 : -0.08)), e, k.eIO); k.go(A, x - d * (n === 1 ? 40 : 30), e, k.eIO); A.skid = e; k.play(A, 'press', e, n === 1 ? 0 : 1, 1); k.sfx('string', 0.8 - n * 0.14); k.sfx('yank', 0.9 + n * 0.1, 0.6); k.puff(A.x + d * 6, d * 30, false); yield e; }      // he lies back on nothing but the strap
    k.sfx('silence', 1, 0.8); k.pose(A, 'offhand', 3); k.hold(0.1); near(S, 1.35); yield 0.06;
    near(S, 1); n = X(L.x + d * 50); S.st.cam.hold = (A.x + n) / 2; k.play(L, 'flung', 0.3, 0, 5); E(L, 'lean', 0, 0.3); L.trail = 0.4; k.hop(L, n, 12, 0.24); W.move(n - d * 14, -30, d * (Q + 0.5), 0.27, k.eIn); k.sfx('whoosh_s', 0.7); k.sfx('gust', 1); yield 0.24; k.play(L, 'slam', 0, 1); ground(L, k); yield 0.03;
    land(c, S, d); L.x = L.px = n; k.play(L, 'slam', 0, 1); E(L, 'fill', 0.1, 0.06, 'in'); W.move(n - d * 2, -11, d * Q, 0.05, k.eIn); thud(S, n, 1.2); e = 9; k.sfx('door_burst', 0.6, 0.8); if (n > 318 || n < 42) { H.stone(S, n > 180 ? 346 : 14, -30, 12, -d); W.clods(n > 180 ? 344 : 16, -50, 14, 20); } yield 0.4;      // the box has followed
    S.go(S.mid + d * 26); S.st.cam.hold = null; k.play(A, 'walk'); k.go(A, n - d * 92, M.abs(n - d * 92 - A.x) / 90, k.eLin); k.sfx('string', 0.5, 0.5); W.give('r'); k.play(L, 'kneel', 0.24); yield* fill(S, 0.44); yield 0.1;
  },
  // His own strap over a root. You come down and he goes up. You are too light to keep him there, and you do not want to
  function* (c, A, L, d, S, k, b) {
    var o = S.o, r = { on: false, a: 0 }, x = L.x - d * 6, u, y = -80;
    if (x > 128 && x < 232) x = x < 180 ? 128 : 232; if (o.roof[0] && x > 30 && x < 88) x = x < 59 ? 26 : 92; if (o.roof[1] && x > 272 && x < 330) x = x < 301 ? 268 : 334;       // where there is earth above, there is a root
    near(S, 1.1); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_S', 0.1, 0, 2); k.go(A, L.x - d * 34, 0.14, k.eIn); yield 0.13; k.play(A, 'catch', 0.1, 0, 1); k.sfx('steal', 1); k.sfx('string', 1.2); yield 0.08; r.on = true;
    S.fx.back.push(function (g, ox, fy) { var m = tones(), i, q; for (i = -13; i <= 13; i++) { q = y + 3 - (i * i) / 34 * 1.6; rc(g, m[0], x - ox + i - 0.5, fy + q - 1.5, 2, 6); rc(g, m[i % 5 === 0 ? 3 : 5], x - ox + i, fy + q, 1, 3); } });
    S.fx.front.push(function (g, ox, fy) { if (!r.on) return; var m = tones(), n = W.neck(L), h = W.hand(A); if (r.a) { W.rope(g, m, n[0], n[1], x + d * 1.5, y, 0, ox, fy); W.rope(g, m, x - d * 1.5, y, h[0], h[1], 0, ox, fy); } else W.rope(g, m, n[0], n[1], h[0], h[1], 0, ox, fy); });
    k.play(A, 'leap', 0.08); A.trail = 0.4; k.sfx('leap', 0.9); k.go(A, x - d * 2, 0.17, k.eLin); k.lift(A, y - 14, 0.17, k.eOut); k.play(L, 'tell_G', 0.2, 0, 1); near(S, 1); yield 0.17; r.a = 1; k.play(A, 'dangle'); k.sfx('stone', 1.3, 0.5); W.clods(x, y, 5, 20);       // over the root
    k.go(A, x - d * 26, 0.26, k.eOut); k.lift(A, -8, 0.26, k.eIn); yield 0.08; k.play(L, 'caught', 0.2, 1, 3); k.go(L, x + d * 8, 0.24, k.eIO); k.lift(L, -24, 0.24, k.eIO); k.sfx('yank', 0.6); k.sfx('string', 0.4); yield 0.2;
    for (u = 0; u < 3; u++) { E(L, 'lean', u & 1 ? -9 : 9, 0.13, 'io'); k.lift(A, u & 1 ? -6 : -13, 0.13, k.eIO); k.lift(L, u & 1 ? -27 : -21, 0.13, k.eIO); k.sfx('string', 0.44 + u * 0.05, 0.5); W.clods(x, y, 2, 12); yield 0.13; }       // two buckets in a well
    k.pose(A, 'offhand', 3); ground(A, k); r.on = false; k.sfx('tick', 0.6); L.lean = 0; k.play(L, 'sinking', 0.1); k.lift(L, -28, 0.06); yield 0.06; k.lift(L, 0, 0.1, k.eIn); b.vy = -160; yield 0.1;
    land(c, S, d); ground(L, k); k.play(L, 'crouchland', 0.2, 1, 2); E(L, 'fill', 0.08, 0.07, 'in'); W.drag('r', 60); b.vy = 260; thud(S, L.x, 1.2); k.sfx('door_burst', 0.7, 0.7); k.hold(0.05); yield 0.14; back(S, A, L.x - d * 84, 14, 0.34); yield 0.3; S.go(S.mid + d * 14); k.play(L, 'kneel', 0.2); W.give('r'); yield* fill(S, 0.4);
  });

  // The foot of the box. He leans on it with all his weight against you: you take it away
  add('F', 'foot', '', function* (c, A, L, d, S, k, b) {
    var x = A.x + d * 28;
    near(S, 1.2); k.play(L, 'guard', 0.14, 0, 2); k.play(A, 'heave', 0.1, 0, 1); W.move(x, -25, 0, 0.13, k.eIn); yield 0.12; k.sfx('stone', 0.9, 0.7); k.play(A, 'press', 0.14, 1, 2); x = L.x - d * 26; W.move(x, -25, 0, 0.12, k.eOut); k.go(A, x - d * 18, 0.12, k.eOut); k.sfx('shove', 1.2); yield 0.12;
    H.clang(S, x + d * 10, -32, 0.4); k.sfx('guard_up', 0.7); k.play(L, 'press', 0.16, 1, 2); E(L, 'lean', 16, 0.16); W.move(x - d * 5, -26, -d * 0.2, 0.18, k.eIO); k.go(A, x - d * 26, 0.18); A.skid = 0.18; k.sfx('string', 1.2, 0.4); yield 0.18;      // he wins the pushing
    k.play(A, 'low', 0.05); k.cut(A, 'punt', 0.08); k.go(A, x - d * 16, 0.08); yield 0.08; k.sfx('hit', 1.4, 0.7); k.spark(x, -3, 8, rad(d, -0.5), 1.4, 200, 23, 22); W.move(x + d * 4, -11, -d * Q, 0.12, k.eIn); E(L, 'lean', 30, 0.1); k.play(L, 'flung', 0.14, 5, 4); k.hop(L, x + d * 14, 4, 0.13, -18); k.sfx('whoosh_f', 0.6); yield 0.05; back(S, A, x - d * 58, 18, 0.32); yield 0.08;
    land(c, S, -d); L.flip = d > 0; k.halt(L); L.y = -16; L.airborne = true; k.play(L, 'crouchland', 0.2, 1, 2); E(L, 'fill', 0.5, 0.06, 'in'); E(L, 'lean', 22, 0.06); k.sfx('toll', 0.6, 0.7); k.sfx('stone', 0.6); thud(S, x, 0.8); k.hold(0.05); yield 0.26;        // his mask on the lid
    k.play(L, 'skid', 0.3); k.hop(L, X(x + d * 36), 6, 0.26); E(L, 'lean', 0, 0.3); W.give('r'); k.sfx('string', 0.5, 0.6); yield 0.1; yield* fill(S, 0.32);
  },
  // Under the guard, round behind him, and a boot at the foot of the box he carries. He lies on it like a beetle, and you go home over his chest
  function* (c, A, L, d, S, k, b) {
    var x = L.x, n;
    near(S, 1.2); k.play(L, 'guard', 0.14, 0, 2); k.play(A, 'tell_F', 0.1, 0, 3); yield 0.09; k.play(A, 'slide'); A.trail = 0.3; k.sfx('dash', 1.3); S.st.top = 'p'; k.go(A, x + d * 34, 0.22, k.eLin); yield 0.14; L.fill = 1.06; k.sfx('curtain', 1.4, 0.5); yield 0.08; L.fill = 1;
    A.flip = d > 0; k.cut(A, 'kick', 0.07); k.go(A, x + d * 27, 0.07); yield 0.07; k.sfx('guard_break', 1.2, 0.7); k.spark(x + d * 10, -4, 8, rad(d, 3.6), 1.2, 180, 23, 22); W.strap('r', 40); W.move(x + d * 6, -11, d * Q, 0.17, k.eIn); L.flip = d > 0; k.play(L, 'undone', 0.2, 0, 1); k.hop(L, x + d * 4, 4, 0.17, -20);
    k.play(A, 'leap', 0.06); k.hop(A, x + d * 6, 40, 0.34, -44); k.sfx('leap', 1); yield 0.17; k.sfx('stone', 0.7); thud(S, x, 0.4); k.halt(L); L.y = -20; L.airborne = true; k.play(L, 'slam', 0.12, 1, 2); k.play(A, 'crouchland', 0.17, 0, 1); near(S, 1.1); yield 0.16;       // he lies on his own box
    A.y = -34; land(c, S, d); L.flip = d > 0; L.y = -20; L.airborne = true; k.play(L, 'undone', 0.2, 1, 3); E(L, 'fill', 0.4, 0.05, 'in'); k.sfx('gust', 0.8); k.kick(0, 7); k.shake(3); k.puff(x - 20, -90, true); k.puff(x + 20, 90, true); W.hush = true; W.move(x + d * 8, -11, d * (Q + 0.16), 0.06); yield 0.09;
    A.flip = d < 0; k.play(A, 'flip', 0.36, 0, 5); k.hop(A, X(x - d * 82), 30, 0.38); A.land = 'land'; k.sfx('leap', 1.3); for (n = 0; n < 3; n++) { W.move(x + d * 6, -12, d * (Q + (n & 1 ? 0.14 : -0.14)), 0.11, k.eIO); k.play(L, 'undone', 0.11, 1 + n % 3, 1 + n % 3); E(L, 'fill', n & 1 ? 0.5 : 0.8, 0.1); k.sfx('stone', 1.3 + n * 0.1, 0.35); yield 0.11; }       // his sleeves look for the floor
    W.hush = false; k.hop(L, X(x + d * 10), 10, 0.2); k.play(L, 'rise', 0.24); W.give('r'); yield* fill(S, 0.26);
  });
  // ================================================================ more of them for when he carries it, which is most of a won fight
  // Under his sleeve, and the strap is cut. The box comes down on his own hem. He wants to go on; the dress does not
  add('S', 'hem', '', null, function* (c, A, L, d, S, k, b) {
    var x;
    near(S, 1.15); k.play(L, 'tell_F', 0.13, 0, 3); k.play(A, 'tell_S', 0.11, 0, 2); yield 0.11; k.cut(L, 'thrust', 0.12); k.go(L, A.x + d * 62, 0.14, k.eIn); k.sfx('whoosh_f', 0.9); yield 0.08;
    k.play(A, 'slide'); A.trail = 0.3; x = L.mx1; k.sfx('dash', 1.4); E(A, 'x', x + d * 40, 0.24, 'lin'); k.cam.hold = x + d * 6; yield 0.15; k.slash(x + d * 10, -34, 22, rad(d, 2.4), -d, 6, 0.9, 0); k.sfx('screen_cut', 1.5, 0.5); k.sfx('string', 1.8, 0.8); b.who = null; W.move(x + d * 15, -12, d * Q, 0.15, k.eIn); yield 0.09; A.flip = d > 0; k.play(A, 'land', 0.2); yield 0.07;
    thud(S, x + d * 15, 0.7); k.sfx('stone', 0.6); k.play(L, 'heave', 0.3, 0, 2); yield 0.05; near(S, 1, x + d * 2); k.go(L, x - d * 9, 0.2, k.eOut); E(L, 'lean', 10, 0.18); k.sfx('curtain', 1.2, 0.7); k.puff(L.x, -d * 30, false); yield 0.2; k.sfx('string', 0.9, 0.5); k.go(L, x - d * 4, 0.07); E(L, 'lean', 4, 0.07); yield 0.09;      // he looks round: what is holding him
    k.play(A, 'leap', 0.08); k.hop(A, x + d * 4, 34, 0.24, -44); k.sfx('leap', 1.1); yield 0.13; k.cut(A, 'bigboot', 0.1); yield 0.1; H.land(c, S, -d); W.bite(1.62, 0.24); L.flip = d > 0; k.ring(x - d * 12, -40, 26, 1, 0.18, 23, 4); k.sfx('shove', 0.8); k.halt(A); A.y = -46; A.airborne = true; k.play(L, 'crouchland', 0.16, 1, 3); E(L, 'lean', 20, 0.08, 'in'); E(L, 'fill', 0.3, 0.12, 'in'); yield 0.1;
    thud(S, x - d * 24, 0.8); L.lean = 0; k.play(L, 'slam', 0.1, 1, 3); k.play(A, 'flip', 0.36, 0, 5); k.hop(A, X(x - d * 88), 30, 0.38); A.land = 'crouchland'; k.sfx('leap', 1.4, 0.6); yield 0.36;      // off his back, and home
    W.kick(d * 20, -70, -d * 1.4); b.mode = 'free'; k.go(L, X(x + d * 8), 0.24, k.eIO); k.sfx('yank', 0.9, 0.6); k.play(L, 'heave', 0.2, 0, 2); yield 0.1; W.give('r'); k.sfx('string', 0.6, 0.6); yield* fill(S, 0.28);
  });

  // One foot on his head and you are out of the grave, among the shoes of those who mourn. He looks for you down there. You come back, and the edge comes with you
  add('S', 'lip', '', null, function* (c, A, L, d, S, k, b) {
    var lx = 219, x, o = S.o;                                           // the tree stands on the other side
    near(S, 1.05); k.play(L, 'tell_F', 0.12, 0, 3); k.play(A, 'tell_S', 0.1, 0, 1); yield 0.1; k.cut(L, 'thrust', 0.12); k.go(L, A.x + d * 60, 0.13, k.eIn); yield 0.07; x = L.mx1; k.play(A, 'leap', 0.07); A.trail = 0.6; k.go(A, x - d * 5, 0.12, k.eLin); k.lift(A, -60, 0.12, k.eOut); k.sfx('leap', 1); yield 0.12;
    k.sfx('step', 1.6); k.shake(1.4); k.puff(x, 20, false, -60); E(L, 'fill', 0.78, 0.07); E(L, 'lean', 10, 0.08); near(S, 0.88); k.go(A, lx, 0.27, k.eLin); k.lift(A, W.TOP - 22, 0.2, k.eOut); k.play(A, 'flip', 0.26, 0, 5); k.sfx('whoosh_f', 1.2); yield 0.2; k.lift(A, W.TOP - 2, 0.07, k.eIn); yield 0.07;
    k.play(A, 'crouchland', 0.2, 1, 2); k.sfx('step', 0.9); W.clods(lx, W.TOP + 6, 5, 10); W.gasp(0.9); o.aside = lx; E(L, 'fill', 1, 0.2); E(L, 'lean', 0, 0.2); k.play(L, 'tell_G', 0.2, 0, 1); yield 0.13; L.flip = !L.flip; k.sfx('step', 0.5, 0.5); yield 0.15; L.flip = !L.flip; k.sfx('step', 0.46, 0.5); yield 0.1; o.look = null; k.play(L, 'wd_up', 0.12, 0, 0); k.sfx('tick', 0.8); yield 0.07;      // he hears a crumb fall
    k.play(A, 'leap', 0.05); A.trail = 0.4; k.go(A, x - d * 3, 0.23, k.eLin); k.lift(A, -50, 0.23, k.eIn); W.clods(lx, W.TOP + 8, 26, 30, 0, 120); o.aside = 0; k.sfx('guard_break', 0.7, 0.7); k.sfx('whoosh_s', 0.7); k.shake(2); yield 0.1; k.cut(A, 'axe', 0.13); W.drag('r', 60); W.kick(d * 70, -60, d * 3); yield 0.13;
    land(c, S, d); k.halt(L); k.play(L, 'crouchland', 0.14, 1, 3); E(L, 'fill', 0.12, 0.07, 'in'); k.line(lx, -96, x, -8, 7, 0.16); thud(S, x, 1); k.sfx('door_burst', 1.1, 0.6); ground(A, k); A.y = -6; k.play(A, 'land', 0.2, 0, 1); k.hold(0.04); yield 0.18;
    back(S, A, x - d * 84, 22, 0.36); W.clods(x, -110, 8, 40, 0, 60); yield 0.22; S.go(S.mid + d * 8); W.give('r'); yield* fill(S, 0.32); k.play(L, 'stagger', 0.2, 2, 4); yield 0.1;
  });

  // He lets the box fly round himself on its strap. Once over your head. Then you hold your blade upright: the strap winds up on it, shorter each time, until the box is home
  add('G', 'maypole', '', null, function* (c, A, L, d, S, k, b) {
    var q = { a: 0, r: 40, cx: 0, w: 0, on: true, pole: false }, x = A.x, y0 = -34;
    function pole() { return [A.x + d * 11, A.y - 34]; }
    S.fx.hook = function () { if (!q.on) return; var p = q.pole ? pole() : [L.x - d * 3, -38], X = p[0] + d * M.cos(q.a) * q.r, f = M.sin(q.a) < 0; b.mode = 'held'; b.job = null; b.vx = b.vy = 0; b.x = X; b.y = y0 + M.sin(q.a) * -5; b.a = d * M.cos(q.a) * (Q - 0.35); b.front = f; };
    S.fx.front.push(function (g, ox, fy) { if (!q.on) return; var m = tones(), h = cuff(L), p = pole(), e = W.at(0, 25), i; if (q.pole) { W.rope(g, m, h[0], h[1], p[0], p[1] + 6, 0, ox, fy); W.rope(g, m, p[0], p[1] + 2, e[0], e[1], 0, ox, fy); for (i = 0; i < q.w; i++) { rc(g, m[0], p[0] - ox - 3, fy + p[1] + i * 3 - 1, 7, 3); rc(g, m[5], p[0] - ox - 2.5, fy + p[1] + i * 3, 6, 1.5); } } else W.rope(g, m, h[0], h[1], e[0], e[1], 0, ox, fy); });
    near(S, 1.05); k.play(L, 'tell_S', 0.18, 0, 3); k.play(A, 'guard', 0.14, 0, 2); b.who = null; q.a = PI; k.sfx('string', 0.8); yield 0.05; k.go(L, x + d * 66, 0.3, k.eIO); E(q, 'r', 52, 0.3); E(q, 'a', PI * 2, 0.2, 'in'); yield 0.12; k.play(L, 'whirl'); k.play(A, 'low', 0.1, 0, 1); k.sfx('whoosh_s', 0.7); yield 0.09;
    A.y = 0; E(q, 'a', PI * 4 - 0.6, 0.34, 'lin'); yield 0.17; k.sfx('whoosh_s', 0.85); k.play(A, 'lock', 0.1); k.go(A, x + d * 6, 0.12); yield 0.17;      // now
    q.pole = true; q.r = 38; q.a = PI * 4 - 0.6; H.clang(S, x + d * 16, -36, 0.6); k.sfx('string', 1.2); k.play(L, 'caught', 0.3, 1, 3); W.gasp(0.3); yield 0.03;
    for (q.w = 1; q.w < 5; q.w += 2) { E(q, 'a', q.a + PI * 2, 0.19 - q.w * 0.02, 'lin'); E(q, 'r', 38 - q.w * 4, 0.2); k.go(L, x + d * (62 - q.w * 5), 0.16); k.sfx('whoosh_f', 0.9 + q.w * 0.14); k.sfx('string', 1.1 + q.w * 0.14, 0.7); k.puff(L.x + d * 8, -d * 30, false); yield 0.19 - q.w * 0.02; }
    k.play(A, 'press', 0.08, 1, 2); E(q, 'a', q.a + 0.6, 0.05, 'lin'); yield 0.05; q.on = false; b.front = true; land(c, S, d); k.ring(L.x - d * 10, -34, 30, 1, 0.18, 23, 4); k.sfx('shove', 0.6); k.sfx('toll', 0.9, 0.7); k.play(L, 'flung', 0.34, 0, 5); L.trail = 0.2; k.hop(L, X(L.x + d * 34), 20, 0.32); b.who = 'r'; b.len = 34; free(b, d * 130, -120, d * 6); k.play(A, 'spincut', 0.2, 2, 5); k.go(A, x, 0.2); yield 0.32;
    b.front = false; ground(L, k); k.play(L, 'crouchland', 0.2, 1, 3); E(L, 'fill', 0.5, 0.06, 'in'); thud(S, L.x, 0.5); yield 0.12; W.give('r'); S.go(S.mid + d * 8); yield* fill(S, 0.3);
  });

  // His blow goes over your back, and he goes after it, box and all. The box arrives first
  add('G', 'shoulder', '', null, function* (c, A, L, d, S, k, b) {
    var q = { u: 0, on: false }, x;
    S.fx.hook = function () { if (!q.on) return; var a = q.u * PI; L.x = L.px = x + d * M.cos(a) * 30; L.y = -M.sin(a) * 44; L.airborne = true; b.mode = 'held'; b.job = null; b.x = L.x + d * (13 * M.cos(a * 1.3)); b.y = L.y - 34 - 16 * M.sin(a); b.a = -d * a * 1.25; if (q.u > 0.82) { b.x = L.x - d * 2; b.y = M.max(b.y, -30); } };
    near(S, 1.2); k.play(L, 'tell_S', 0.16, 0, 3); k.play(A, 'tell_G', 0.14, 0, 2); yield 0.13; k.cut(L, 'strike', 0.12); k.go(L, A.x + d * 42, 0.13, k.eIn); L.trail = 0.1; k.sfx('whoosh_s', 0.8); yield 0.12;
    x = A.x + d * 12; k.play(A, 'catch', 0.08, 0, 1); k.go(A, x, 0.07); k.sfx('guard_up', 0.9); k.sfx('steal', 0.8, 0.7); k.hold(0.05); H.clang(S, x + d * 10, -30, 0.3); yield 0.08; A.flip = d > 0; k.play(A, 'heave', 0.12, 0, 1); k.sfx('string', 0.5); near(S, 1.4); yield 0.09;      // your back under his collar
    q.on = true; k.play(L, 'flung', 0.42, 0, 5); E(q, 'u', 0.5, 0.17, 'out'); k.sfx('yank', 0.6); k.sfx('curtain', 0.7, 0.8); S.st.top = 'r'; near(S, 1); yield 0.17; k.hold(0.03); W.gasp(0.5); k.cut(A, 'hurl', 0.1); E(q, 'u', 1, 0.13, 'in'); k.sfx('whoosh_s', 0.5); yield 0.13;
    q.on = false; H.land(c, S, -d); W.bite(1.5, 0.2); L.flip = d < 0; x = X(x - d * 32); L.x = L.px = x; W.move(x, -11, d * Q, 0.04, k.eIn); k.halt(L); L.y = -20; L.airborne = true; k.play(L, 'slam', 0.1, 1, 2); E(L, 'fill', 0.4, 0.06, 'in'); thud(S, x, 1.2); k.sfx('door_burst', 0.9, 0.8); k.sfx('stone', 0.5); H.stone(S, x, -4, 10, -d); k.line(x + d * 6, -92, x, -16, 7, 0.16); k.hold(0.05); yield 0.14; W.hush = true;
    for (q.i = 0; q.i < 2; q.i++) { W.move(x, -13, d * (Q + (q.i ? -0.1 : 0.1)), 0.08); yield 0.08; } W.hush = false; A.flip = d < 0; back(S, A, x - d * 60, 34, 0.36); yield 0.12; W.unride(); k.hop(L, X(x + d * 26), 10, 0.24); k.play(L, 'rise', 0.24); W.give('r'); k.sfx('string', 0.6, 0.6); yield* fill(S, 0.3);
  });

  // Three pebbles at the lid of his box. Is there somebody in it? He turns round to see. It turns with him, as it does when one carries it. Then his back is where his guard was
  add('F', 'tock', '', null, function* (c, A, L, d, S, k, b) {
    var st = [], n, T = 0;
    S.fx.hook = function (dt) { T += dt; };
    S.fx.front.push(function (g, ox, fy) { var m = tones(); st.forEach(function (p) { var u = (T - p.t) / 0.17, x, y; if (u < 0 || u > 2) return; if (u > 1) { x = p.x1 - d * (u - 1) * 16; y = p.y1 + (u - 1) * (u - 1) * 40; } else { x = p.x0 + (p.x1 - p.x0) * u; y = p.y0 + (p.y1 - p.y0) * u - M.sin(u * PI) * 24; } if (y > -1) return; rc(g, m[0], x - ox - 2, fy + y - 2, 4.5, 4.5); rc(g, m[4], x - ox - 1, fy + y - 1, 1.5, 1.5); }); });
    near(S, 1.2); k.play(L, 'guard', 0.14, 0, 2); k.play(A, 'tell_F', 0.1, 0, 2); yield 0.1;
    for (n = 0; n < 3; n++) { k.cut(A, 'hurl', 0.05); st.push({ t: T, x0: A.x + d * 10, y0: -26, x1: b.x - d * 4, y1: -48 }); k.sfx('whoosh_f', 1.7 + n * 0.1, 0.4); yield 0.15; k.sfx('stone', 1.5 - n * 0.1, 0.8); k.sfx('land', 1.7 - n * 0.1, 0.6); W.open(0.16, 0.03); W.kick(d * 50, -20, 0.6); if (n) E(L, 'lean', n === 1 ? -7 : 6, 0.1); yield 0.04; W.open(0, 0.06); }      // tock, tock, tock
    k.sfx('silence', 1, 0.5); L.flip = d > 0; k.play(L, 'wk_reach', 0.16, 0, 0); k.sfx('curtain', 1.2, 0.6); k.sfx('string', 0.7, 0.6); yield 0.17; L.flip = d < 0; k.puff(L.x, 40, false); yield 0.12; k.play(A, 'sprint'); A.trail = 0.3; k.go(A, L.x - d * 46, 0.12, k.eIn); k.sfx('dash', 1.2); L.flip = d > 0; k.play(L, 'wk_low', 0.14, 0, 0); yield 0.12;
    k.cut(A, 'kick', 0.09); k.go(A, L.x - d * 28, 0.09); k.lift(A, -16, 0.09); yield 0.09; land(c, S, d); L.flip = d > 0; k.ring(b.x - d * 4, -34, 28, 1, 0.18, 23, 4); k.sfx('shove', 0.6); k.sfx('guard_break', 1, 0.6); back(S, A, L.x - d * 80, 16, 0.32); n = X(L.x + d * 40); k.play(L, 'skid', 0.3); E(L, 'lean', 26, 0.1); k.go(L, n, 0.32, k.eOut); L.skid = 0.3; W.kick(d * 60, -20, d * 2); yield 0.24;      // the box he carries goes on
    k.play(L, 'crouchland', 0.14, 1, 3); E(L, 'fill', 0.24, 0.08, 'in'); E(L, 'lean', 10, 0.1); W.move(n + d * 6, -18, d * Q, 0.1, k.eIn); yield 0.1; thud(S, n + d * 10, 0.8); k.sfx('stone', 0.6); yield 0.18; W.move(n, -26, d * 0.7, 0.12); L.flip = d > 0; k.play(L, 'heave', 0.2, 0, 2); yield 0.1; L.lean = 0; W.give('r'); yield* fill(S, 0.28);
  });

  // You look up. He looks up. All of them look up, and the crows are going. And down comes his own box, over his head
  add('F', 'skywards', '', null, function* (c, A, L, d, S, k, b) {
    var x, n;
    near(S, 1.05); k.play(L, 'guard', 0.14, 0, 2); k.play(A, 'overback', 0.16, 0, 0); k.sfx('tick', 1); yield 0.2; W.gasp(1); yield 0.14; k.play(L, 'wd_up', 0.2, 0, 1); E(L, 'lean', -5, 0.2); k.sfx('silence', 1, 0.5); yield 0.3;      // well, what is there
    k.play(A, 'sprint'); A.trail = 0.3; k.go(A, L.x - d * 22, 0.13, k.eIn); k.sfx('dash', 1.3); yield 0.12; x = L.x; k.play(A, 'catch', 0.08, 0, 1); k.sfx('steal', 0.9); b.front = true; W.move(x + d * 4, -82, d * 2.2, 0.15, k.eOut); k.sfx('string', 1); yield 0.1; k.cut(A, 'heave', 0.08); W.move(x, -70, PI, 0.07, k.eLin); yield 0.06; W.move(x, -30, PI, 0.08, k.eIn); k.sfx('yank', 0.6); k.sfx('whoosh_s', 0.7); yield 0.08;
    land(c, S, d); k.halt(L); k.play(L, 'stand'); E(L, 'lean', 0, 0.05); E(L, 'fill', 0.7, 0.05); k.sfx('toll', 0.6); k.sfx('stone', 0.5); k.ring(x, -30, 34, 1, 0.2, 23, 4); k.kick(0, 7); k.puff(x - 12, -50, true); k.puff(x + 12, 50, true); yield 0.16; k.play(A, 'tell_S', 0.1, 0, 2); yield 0.1; k.cut(A, 'spincut', 0.07); yield 0.07; k.sfx('big_bell', 1.3, 0.6); H.clang(S, x - d * 11, -30, 0.7); W.move(x + d * 3, -30, PI + d * 0.16, 0.05); back(S, A, x - d * 84, 14, 0.34); yield 0.08;      // it rings with him in it
    S.fx.hook = function () { b.x = b.job ? b.x : L.x; }; for (n = 0; n < 3; n++) { k.go(L, X(L.x + d * (n === 1 ? -7 : 13)), 0.12, k.eIO); W.move(L.mx1, -31, PI + d * (n & 1 ? -0.16 : 0.16), 0.12); k.sfx('step', 0.6 + n * 0.06, 0.6); k.sfx('stone', 1.4, 0.3); yield 0.12; } S.fx.hook = null;      // two steps this way, one that way
    k.play(L, 'wk_up', 0.12); E(L, 'fill', 1.12, 0.1); W.move(L.x + d * 14, -62, PI + d * 1.6, 0.14, k.eOut); k.sfx('gust', 1.3, 0.6); yield 0.14; b.front = false; W.give('r'); E(L, 'fill', 1, 0.2, 'io'); S.go(S.mid + d * 8); yield 0.24;
  });
  // ================================================================ THE LAST BLOW
  // The box goes where the points say. Its head looks to your hand all the way, because that is where the strap ends. drive(dt) has to be called
  function flight(b, A, pts, sec, ease) {
    var t = 0, n; pts = [[b.x, b.y]].concat(pts); n = pts.length - 1; b.mode = 'held'; b.job = null;
    return function (dt) {
      t += dt; var u = M.min(1, t / sec), v = (ease ? ease(u) : u) * n, i = M.min(n - 1, M.floor(v)), f = v - i, p0 = pts[M.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[M.min(n, i + 2)], h = W.hand(A), a;
      function q(j) { return 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * f + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * f * f + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * f * f * f); }
      b.x = q(0); b.y = q(1); a = M.atan2(h[0] - b.x, b.y - h[1]); b.a += R.Rig7.C.near(0, (a - b.a) * 180 / PI) * PI / 180 * M.min(1, dt * 16); return u >= 1;
    };
  }
  // the floor that gave: k 0 .. 1. Broken edges, and black
  function pit(g, x, fy, k) {
    var m = tones(), i, y, v = M.floor(G.beat()) % 3, w = 42 * M.min(1, k * 1.5), q; if (k <= 0.01) return;
    for (i = -w; i <= w; i += 2) { q = 1 - (i * i) / (w * w); y = k * (34 * M.pow(q, 0.7) + (G.h(i + 90, 1, 71) - 0.5) * 9 * M.min(1, q * 3)); if (y < 1) y = 1; rc(g, m[0], x + i, fy - 1, 2, y + 4); rc(g, m[G.h(i + 90, v, 72) > 0.3 ? 4 : 2], x + i, fy + y + 1, 2, 1.5); if (G.h(i + 90, 2, 73) > 0.72) rc(g, m[2], x + i, fy + y * 0.4, 1, y * 0.4); }
    for (i = 0; i < 3; i++) { q = 14 * k + i * 7; rc(g, m[0], x - w - q, fy + i * 2, q, 1.5); rc(g, m[0], x + w, fy + i * 3, q + 5, 1.5); }
  }
  // dust: u 0 .. 1 how much of the picture it has taken, torn at its edge
  function dust(g, fy, u) {
    var m = tones(), v = G.beat() % 3, K = G.kit, x, y, n, on; if (u <= 0) return;
    if (u >= 1) rc(g, m[0], 0, 0, 180, fy + 200); else { g.fillStyle = R.Pal.hex[m[0]]; for (y = 0; y < fy + 150; y += 2) for (x = 0, n = -1; x <= 180; x += 3) { on = x < 180 && K.big(x + 300, y + 300, 46) * 0.6 + K.st((x >> 1) + v * 37 + 60, (y >> 1) + 60) * 0.55 < u * 1.2; if (on && n < 0) n = x; if (!on && n >= 0) { g.fillRect(n, y, x - n, 2); n = -1; } } }
    for (x = 0; x < 16; x++) if (G.h(x, v, 78) < u) rc(g, m[x % 4 ? 1 : 2], G.h(x, v, 79) * 176, G.h(x, v, 80) * (fy + 60), 3 + G.h(x, v, 81) * 12, 1.5);
  }

  // The box on its strap right round the grave: along the floor, up the wall and through the earth, past those who came to mourn, over the sky, and down on him.
  // The ground gives. There is dust, and in it one red line. Then the flat dress fills once more
  function* round(c, A, L, d, S, k, b) {
    var o = S.o, q = { pit: 0, fog: 0, red: 0 }, fly = null, follow = null, i0 = d > 0 ? 0 : 1, n, t, px, cm = k.cam, mine = b.who === 'p';
    function m(x) { return d > 0 ? x : 360 - x; }
    S.fx.hook = function (dt) { if (fly && fly(dt)) fly = null; if (follow !== null) cm.hold = follow === 'you' ? A.x + d * 26 : follow === 'box' ? b.x : follow; };
    S.fx.back.push(function (g, ox, fy) { pit(g, px - ox, fy, q.pit); });
    S.fx.front.push(function (g, ox, fy) {
      var i, x, y, h; dust(g, fy, q.fog); if (q.red <= 0) return; h = 78 * q.red;
      for (i = 0; i < h; i++) { x = L.x + M.sin(i * 0.085 + S.st.clock * 3) * (2 + i * 0.09) + d * i * 0.1; y = 3 - i; rc(g, RED, x - ox - 1.5, fy + y, i > h - 12 ? 1.5 : 3, 1); }
    });
    // 1 his sleeve goes by, and the strap is in your hand
    near(S, 1.15); k.play(L, 'tell_F', 0.14, 0, 3); yield 0.11; k.cut(L, 'thrust', 0.13); k.go(L, A.x + d * 62, 0.14, k.eIn); k.play(A, 'sway', 0.14, 0, 1); yield 0.13; k.play(A, 'catch', 0.12, 0, 2); k.sfx('steal', 0.9); k.sfx('string', 1); k.play(L, 'swept', 0.3); k.go(L, X(A.x + d * 92), 0.3); if (mine) W.swing('p', { d: d, from: PI * 0.9, to: 0.25, r: 40, sec: 0.26, front: true, then: 'held' }); else { b.who = 'p'; W.move(A.x + d * 48, -34, -d * Q, 0.24, k.eOut); } yield 0.26; b.front = false; b.len = 38; W.move(A.x + d * 50, -11, -d * Q, 0.07, k.eIn); yield 0.07; k.sfx('stone', 0.7); k.puff(b.x, d * 40, true); k.shake(2); b.mode = 'free';
    // 2 near: a man of your size, a box of its size, and a line between them
    jump(S, 1.7, (A.x + b.x) / 2); A.flip = d > 0; k.play(A, 'heave', 0.34, 0, 1); k.hit.hush(0.4, 0.5); k.sfx('string', 0.4, 1); yield 0.2; k.go(A, A.x - d * 7, 0.16); k.sfx('string', 0.5, 1); A.skid = 0.16; k.puff(A.x + d * 5, d * 30, false); yield 0.18;
    // 3 you run, and it comes
    jump(S, 1.04, A.x); follow = 'you'; k.play(A, 'sprint'); t = M.max(0.2, M.abs(A.x - m(20)) / 290); k.go(A, m(20), t, k.eIn); b.len = 30; k.sfx('dash', 0.8); k.play(L, 'veilwalk'); L.flip = d > 0; k.go(L, m(272), 1.7, k.eLin);
    for (n = 0; n * 0.07 < t; n++) { k.sfx('step', 1 + n * 0.08, 0.8); if (n & 1) k.sfx('stone', 0.8 + n * 0.05, 0.5); k.spark(b.x, -1, 5, rad(d, -0.5), 0.8, 210, 23, 21); k.puff(b.x, d * 40, true); yield M.min(0.07, t - n * 0.07); }
    // 4 up the wall, and it is faster than you
    k.halt(A); A.x = m(18); k.play(A, 'wallrun'); A.trail = 0.3; k.lift(A, -66, 0.34, k.eLin); follow = m(80); fly = flight(b, A, [[m(46), -14], [m(27), -36], [m(37), -78], [m(55), -120], [m(80), -162]], 0.44, k.eLin); k.sfx('whoosh_s', 0.5); for (n = 0; n < 4; n++) { k.sfx('step', 1.4 + n * 0.12, 0.8); H.stone(S, m(8), A.y, 3, d); yield 0.07; if (n === 2) { if (o.roof[i0] < 1) W.roof(i0); else { W.clods(m(58), -90, 20, 40); k.shake(5); k.sfx('guard_break', 0.5); } k.sfx('door_burst', 0.6); k.kick(-d * 4, -6); } }      // through the earth
    yield 0.14;
    // 5 the sky. Those who came for a quiet hour
    A.flip = d < 0; k.play(A, 'dangle'); A.trail = 0.2; k.go(A, m(192), 0.92, k.eLin); k.lift(A, -50, 0.92, k.eIO); fly = flight(b, A, [[m(116), -152], [m(160), -142], [m(204), -144], [m(250), -164], [m(276), -208]], 0.92, k.eLin); jump(S, 1, m(96)); cm.fast = 7; follow = 'box'; o.look = 180; k.sfx('gust', 0.5); k.sfx('whoosh_s', 0.38); k.ts(0.72);
    for (n = 0; n < 6; n++) { yield 0.13; o.look = b.x; if (n > 0 && n < 5) { o.mourn = M.min(o.mourn, 9 - n * 2); k.sfx('gust', 1.4 + n * 0.1, 0.4); k.burst('ash', b.x, W.TOP - 8, 6, -PI / 2, 2, 1.6); } if (n === 3) k.sfx('string', 0.6, 0.8); } k.ts(1); yield 0.12;
    // 6 near: he looks up, and there is no more light
    fly = null; k.halt(A); follow = null; k.halt(L); px = L.x; ground(A, k); A.x = A.px = px - d * 74; k.play(L, 'tell_G', 0.4, 0, 1); jump(S, 1.6, L.x - d * 4); E(L, 'lean', -10, 0.4, 'io'); E(o, 'shut', 1, 0.32); k.sfx('silence', 1, 1); yield 0.2; k.sfx('tick', 0.5); yield 0.3;
    // 7 far: it stands in the sky over him, and the line comes down to you
    b.mode = 'held'; b.job = null; b.x = px; b.y = -178; b.a = 0.1 * d; k.pose(A, 'heave', 0); jump(S, 1, px - d * 34); k.hit.hush(0.5, 0.3); k.sfx('string', 0.32, 1); W.move(px, -187, 0, 0.36, k.eOut); yield 0.42;
    // 8 down
    k.play(A, 'heave', 0.3, 1, 3); k.go(A, A.x - d * 10, 0.16); k.sfx('yank', 0.5); k.sfx('whoosh_s', 0.32); W.hush = true; W.move(px, -84, 0, 0.09, k.eLin); yield 0.08; if (o.roof[1 - i0] < 1 && M.abs(px - m(302)) < 40) W.roof(1 - i0); else W.clods(px, -90, 24, 40); W.move(px, -25, 0, 0.05, k.eLin); yield 0.05;
    land(c, S, d); L.x = L.px = px; k.halt(L); L.fill = 0.3; L.lean = 0; W.burst(px, -22, 0.16, true); k.sfx('final_blow'); k.sfx('big_bell', 0.4); k.hold(0.2); k.line(px - 3, -240, px + 3, -2, 12, 0.24); thud(S, px, 1.3); k.sfx('door_burst', 0.45); k.sfx('thunder', 0.7, 0.9); yield 0.02;
    E(q, 'pit', 1, 0.1); E(b, 'y', 6, 0.12, 'in'); b.mode = 'held'; b.job = null; E(b, 'a', d * 0.42, 0.14); L.fill = 0; L.hidden = true; H.stone(S, px - 20, -3, 16, -1); H.stone(S, px + 20, -3, 16, 1); k.shake(9); k.play(A, 'launch', 0.3, 0, 1); k.hop(A, px - d * 104, 12, 0.3); A.land = 'crouchland'; yield 0.1; E(q, 'fog', 1, 0.16); k.sfx('gust', 0.45); yield 0.24;
    // 9 dust, and one red line
    k.sfx('silence', 1, 1); o.shut = 0; o.mourn = M.min(o.mourn, 1); o.look = null; L.x = L.px = px - d * 30; L.flip = d > 0; k.play(L, 'crouchland', 0, 2, 2); jump(S, 1.12, px - d * 48); yield 0.28; E(q, 'red', 1, 0.6, 'io'); k.sfx('string', 0.6, 0.7); yield 0.86;
    // 10 what is left
    L.hidden = false; E(q, 'fog', 0, 0.55, 'in'); E(q, 'red', 0, 0.42, 'in'); k.sfx('gust', 1, 0.5); W.clods(px, -92, 10, 60); yield 0.62; k.sfx('tick', 0.6, 0.6); yield 0.36;
    // 11 and he fills once more. The earth runs back into the hole
    S.go(px - d * 72); k.sfx('gust', 0.6, 0.8); k.play(L, 'kneel', 0.3); E(L, 'fill', 0.44, 0.3, 'out'); yield 0.36; E(L, 'fill', 0.32, 0.16, 'io'); yield 0.16; W.clods(px, -90, 14, 50); E(q, 'pit', 0, 0.6, 'io'); W.hush = false; W.drag('r', 30); k.sfx('string', 0.45, 0.9); E(L, 'fill', 1.12, 0.34, 'out'); k.play(L, 'heave', 0.4, 0, 2); yield 0.3; W.give('r'); k.sfx('stone', 0.6, 0.6); E(L, 'fill', 1, 0.2, 'io'); yield 0.34;
  }
  add('S', 'round', 'hz', round, round);

  // He stands on the box and the box stands on you. The light goes, three times. Then you get up, under both of them
  function* bearer(c, A, L, d, S, k, b) {
    var o = S.o, x = A.x, q = { y: -34, on: false, a: 0 }, n, x2, j = 0;
    S.fx.hook = function () { if (!q.on) return; j = -j; b.mode = 'held'; b.job = null; b.x = A.x + j; b.y = q.y; b.a = d * Q + q.a; if (!L.airborne || L.y > q.y - 11) { L.x = L.px = A.x; L.y = q.y - 11; } };
    near(S, 1.1); k.play(L, 'tell_S', 0.16, 0, 3); k.play(A, 'tell_G', 0.2, 0, 2); if (b.who === 'p') W.move(x, -36, d * Q, 0.3); else W.move(x + d * 6, -88, d * Q, 0.26, k.eOut); k.sfx('string', 0.7); yield 0.14; k.play(L, 'leap', 0.1); L.trail = 0.3; k.sfx('leap', 0.5); k.hop(L, x, 62, 0.4, -45); near(S, 1); yield 0.14; if (b.who !== 'p') W.move(x, -34, d * Q, 0.2, k.eIn); k.play(A, 'sinking', 0.2, 0, 1); yield 0.22; k.cut(L, 'axe', 0.04); yield 0.04;
    b.who = null; q.on = true; L.airborne = false; k.halt(L); k.play(L, 'crouchland', 0.24, 1, 3); k.play(A, 'lock', 0.2); k.sfx('toll', 0.7); k.sfx('stone', 0.5); k.shake(4); k.puff(x - 12, -70, true); k.puff(x + 12, 70, true); k.hold(0.08); yield 0.26;
    o.look = x; near(S, 1.25);
    for (n = 0; n < 3; n++) {                    // he stamps. Each time there is less day
      k.play(L, 'leap', 0.1, 0, 1); L.airborne = true; k.lift(L, q.y - 11 - 12 - n * 4, 0.12, k.eOut); yield 0.13; k.play(L, 'crouchland', 0.2, 1, 3); k.lift(L, q.y - 11, 0.07, k.eIn); yield 0.07; L.airborne = false; E(q, 'y', -31 + n * 3.4, 0.06, 'in'); E(o, 'shut', [0.4, 0.75, 1][n], 0.2); E(L, 'fill', 0.78, 0.06); k.play(A, n < 2 ? 'sinking' : 'crouchland', 0.1, n < 2 ? n : 1, 2); k.sfx('toll', 0.62 - n * 0.09); k.sfx('land', 0.6 - n * 0.06); k.sfx('stone', 0.6 - n * 0.06, 0.7); k.shake(3 + n); k.kick(0, 5); k.scar(x - 14, 28, 1); k.puff(x - 14, -60, true); k.puff(x + 14, 60, true); W.clods(x, -88, 7 + n * 5, 80); k.hold(0.05 + n * 0.02); yield 0.07; E(L, 'fill', 1, 0.12); yield [0.1, 0.08, 0.12][n];
    }
    jump(S, 1.45, x); k.hit.hush(0.8, 0.4); k.sfx('silence', 1, 1); j = 0.4; yield 0.55;      // it is quiet, and you are still under there
    k.play(A, 'lock', 0.3); E(q, 'y', -34, 0.3, 'io'); k.sfx('string', 0.5, 0.8); k.play(L, 'stagger', 0.5, 1, 2); W.clods(x, -88, 3, 60); yield 0.34; k.sfx('string', 0.6, 0.9); k.play(A, 'overback', 0.4, 0, 1); E(q, 'y', -45, 0.5, 'io'); E(o, 'shut', 0, 0.7); near(S, 1); E(L, 'lean', -8, 0.4); k.sfx('gust', 0.8, 0.5); yield 0.5; j = 0; k.hold(0.06); k.sfx('big_bell', 0.8, 0.6); yield 0.24;
    for (n = 0; n < 3; n++) { k.pose(A, 'walk', n * 2); k.play(A, 'overback', 0.2, n & 1, 1); k.go(A, A.x + d * (6 + n * 4), 0.16, k.eIO); E(q, 'a', n & 1 ? -0.12 : 0.12, 0.16, 'io'); E(L, 'lean', n & 1 ? 9 : -9, 0.16, 'io'); E(q, 'y', n & 1 ? -45 : -42, 0.16, 'io'); yield 0.15 - n * 0.03; k.sfx('land', 0.8 + n * 0.1, 0.7); k.sfx('stone', 0.9 + n * 0.1, 0.5); k.shake(1.6); k.puff(A.x, 0, true); yield 0.05; }      // one who carries
    k.play(A, 'sprint'); k.go(A, A.x + d * 26, 0.14, k.eIn); yield 0.13; x2 = cl(A.x + d * 84, 44, 316); S.st.cam.hold = (A.x + x2) / 2 + d * 6; k.cut(A, 'hurl', 0.12); E(q, 'a', d * 0.3, 0.12); k.sfx('yank', 0.5); yield 0.11; q.on = false; L.lean = 0; k.sfx('whoosh_s', 0.45); k.play(L, 'flung', 0.34, 0, 5); L.trail = 0.4; k.hop(L, x2, 40, 0.34); W.move(x2 - d * 26, -78, d * (Q + 1.8), 0.22, k.eOut); near(S, 1, (A.x + x2) / 2 + d * 6); yield 0.23; W.move(x2, -11, d * (Q + PI), 0.11, k.eIn); yield 0.11;
    ground(L, k); land(c, S, d); L.x = L.px = x2; k.halt(L); k.play(L, 'slam', 0, 1); E(L, 'fill', 0.06, 0.05, 'in'); W.burst(x2, -18, 0.14, true); k.sfx('final_blow', 0.9); k.sfx('door_burst', 0.5); k.sfx('big_bell', 0.45); k.hold(0.18); thud(S, x2, 1.4); if (M.abs(x2 - 302) < 46) W.roof(1); if (M.abs(x2 - 58) < 46) W.roof(0); W.knock(-1); k.play(A, 'crouchland', 0.5, 2, 4); yield 0.7; k.play(A, 'land', 0.4);
    o.look = null; for (n = 0; n < 2; n++) { E(L, 'fill', 0.32, 0.12); W.move(x2, -15, b.a - d * 0.16, 0.12); yield 0.13; E(L, 'fill', 0.08, 0.1, 'in'); W.move(x2, -11, d * (Q + PI), 0.1, k.eIn); yield 0.24; k.sfx('stone', 1.2 - n * 0.2, 0.5); }
    S.go(x2 - d * 14); S.st.cam.hold = null; W.give('r'); k.play(L, 'kneel', 0.3); k.sfx('string', 0.5, 0.7); yield* fill(S, 0.6); yield 0.1;
  }
  add('G', 'bearer', 'hz', bearer, bearer);

  // You step into the box and pull it shut. He stands before it for a while. He knocks. He opens: nobody. So he goes in to look
  function* knocks(c, A, L, d, S, k, b) {
    var x = cl((A.x + L.x) / 2 - d * 4, 60, 300), n, e, tail = false, y;
    S.fx.front.push(function (g, ox, fy) { if (!tail) return; var i, p = W.at(d * 9, 4), s; for (i = 0; i < 17; i++) { s = M.sin(S.st.clock * 6 - i * 0.4) * i * 0.12; rc(g, RED, p[0] + d * i * 0.25 + s - ox, fy + p[1] + i, 4 - i * 0.1, 1); } });      // it is his, and it is caught in the lid
    near(S, 1.2); k.play(L, 'guard', 0.2, 0, 2); if (b.who !== 'p') { k.play(A, 'catch', 0.14, 0, 2); k.sfx('steal', 1); } else k.play(A, 'heave', 0.14, 0, 1); b.who = null; W.move(x, -25, 0, 0.24, k.eIO); k.go(L, X(x + d * 66), 0.3, k.eIO); k.sfx('string', 0.9); yield 0.24; k.sfx('stone', 0.7); k.puff(x, 0, true);
    k.go(A, x - d * 22, 0.14); k.play(A, 'walk'); W.open(1, 0.2); k.sfx('back', 0.6); yield 0.2; k.go(A, x, 0.22, k.eLin); k.lift(A, -3, 0.2); yield 0.24; k.play(A, 'stand'); A.flip = d < 0; yield 0.12; W.open(0, 0.16); k.sfx('back', 0.45); yield 0.12; A.hidden = true; ground(A, k); yield 0.05; k.sfx('lock', 0.7); k.sfx('land', 1.4, 0.5); k.shake(1); W.move(x, -25, 0.04, 0.05); yield 0.05; W.move(x, -25, 0, 0.05);
    jump(S, 1.35, x + d * 24); k.play(L, 'stand'); E(L, 'lean', -4, 0.2); k.sfx('silence', 1, 0.8); yield 0.34; k.sfx('tick', 0.8); E(L, 'lean', 8, 0.3, 'io'); yield 0.24; k.play(L, 'veilwalk'); k.go(L, x + d * 28, 0.62, k.eLin); k.sfx('step', 0.4, 0.4); yield 0.62; k.play(L, 'stand'); near(S, 1.5, x + d * 10);
    for (n = 0; n < 3; n++) { E(L, 'lean', 16, 0.08, 'in'); yield 0.08; k.sfx('stone', 1.5, 0.8); k.sfx('land', 1.7, 0.6); W.move(x - d, -25, 0, 0.03); k.shake(0.8); yield 0.04; W.move(x, -25, 0, 0.05); E(L, 'lean', 9, 0.14); yield n === 1 ? 0.2 : 0.14; }      // three knocks
    k.sfx('silence', 1, 1); yield 0.4; W.open(1, 0.34); k.sfx('back', 0.5); k.sfx('string', 1.4, 0.3); yield 0.42; k.sfx('tick', 0.6); E(L, 'lean', 22, 0.34, 'io'); k.go(L, x + d * 17, 0.34, k.eIO); k.play(L, 'bow', 0.4, 0, 1); yield 0.2;       // nobody. He puts his head in
    b.front = true; A.x = A.px = x; A.flip = d < 0; A.hidden = false; k.play(A, 'low', 0.1, 0, 0); k.go(A, x - d * 19, 0.12); yield 0.12; k.play(A, 'climb'); k.lift(A, -48, 0.24, k.eLin); near(S, 1.2, x + d * 6); k.sfx('step', 1.6, 0.4); yield 0.24; k.play(A, 'leap', 0.1); k.hop(A, x - d * 3, 16, 0.2, -52); yield 0.2; k.halt(A); A.y = -51; A.airborne = true; k.pose(A, 'crouchland', 3); b.front = false; k.sfx('tick', 1); yield 0.26;      // you sit up there and look on
    k.cut(A, 'bigboot', 0.08); k.go(A, x - d * 6, 0.08); yield 0.08; k.sfx('shove', 0.7); L.lean = 26; E(L, 'fill', 0.24, 0.1, 'in'); k.go(L, x + d * 2, 0.1, k.eIn); yield 0.08; b.front = true; W.open(0, 0.06); yield 0.06;
    land(c, S, -d); k.halt(L); L.x = L.px = x; L.hidden = true; L.lean = 0; tail = true; W.open(0); W.burst(x, -30, 0.14, true); k.sfx('final_blow', 1.1); k.sfx('door_burst', 0.8); k.sfx('lock', 0.5); k.hold(0.18); k.shake(5); b.front = false; k.play(A, 'crouchland', 0.2, 1, 2); k.halt(A); A.x = x - d * 2; A.y = -51; A.airborne = true; yield 0.3; k.play(A, 'w2_perch'); near(S, 1.55, x); k.sfx('silence', 1, 1); yield 0.24;
    for (n = 0; n < 3; n++) { k.sfx('stone', 1.1 - n * 0.12, 0.9); k.sfx('land', 1.2 - n * 0.16, 0.8); k.sfx('clank', 0.5, 0.4); k.shake(1.6 + n); e = n & 1 ? -1 : 1; W.open(0.16 + n * 0.05, 0.04); W.move(x + e * 3, -29 - n * 2, e * (0.1 + n * 0.05), 0.05, k.eOut); k.play(A, 'sway', 0.2, 0, 1); k.lift(A, -57 - n * 3, 0.06); W.gasp(0.3); k.burst('ash', x + e * 10, -30, 4, e > 0 ? 0 : PI, 1, 1.2); yield 0.06; W.open(0, 0.06); W.move(x, -25, 0, 0.08, k.eIn); k.lift(A, -51, 0.08, k.eIn); yield 0.08; k.puff(x, e * 40, true); k.play(A, 'w2_perch'); yield [0.14, 0.2, 0.3][n]; }      // three knocks. They are his
    near(S, 1.05); A.flip = d < 0; k.cut(A, 'kickoff', 0.1); yield 0.08; back(S, A, x - d * 60, 14, 0.4); W.move(x + d * 27, -11, d * Q, 0.32, k.eIn); k.sfx('string', 0.6); yield 0.32; thud(S, x + d * 36, 1); k.sfx('guard_break', 0.6); W.open(1, 0.12); tail = false; L.hidden = false; L.fill = 0; L.flip = d > 0; L.x = L.px = x + d * 30; k.play(L, 'crouchland', 0.2, 2, 3); k.go(L, X(x + d * 62), 0.34, k.eOut); k.sfx('gust', 0.8); yield 0.5; W.open(0, 0.2);
    S.go(x + d * 12); W.give('r'); k.play(L, 'kneel', 0.3); k.sfx('string', 0.5, 0.7); yield* fill(S, 0.6); yield 0.1;
  }
  add('F', 'knocks', 'hz', knocks, knocks);
})(globalThis.RIVAL = globalThis.RIVAL || {});
