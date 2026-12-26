// SHOW ME MY RIVAL 2.0 - the Hunt with swords in hand, the other half (hunt_sword.js has the means): what YOU do to him, the ties, and R.HuntMoves.pull.
// A blow you win means one of two things, and the rule has already said which (told()): it HURTS (its kind was open: he is thrown, and pull() follows at once, without a walk back), or it is DULL:
// it lands, and nothing happens to him. Then one of his shrugs. A blow in the last stage is neither: it lands, and stab() or nothing follows.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, INK = Q.night[0], G1 = Q.stone[2], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var U = R.HuntEnd7.pen, clamp = U.clamp, mix = U.mix, noise = U.noise, box = U.box, bar = U.bar;
  var T = R.HuntSword, H = T.kit, add = T.add, eye = H.eye, run = H.run, mark = H.mark, star = H.star, broken = H.broken, stamp = H.stamp, page = H.page, man = H.man, scratch = H.scratch, step = H.step, tap = H.tap, down = H.down, kip = H.kip, onHand = H.onHand, fly = H.fly, blot = H.blot;

  function told() { var r = R.Scenes.hfight && R.Scenes.hfight.last, e = r && r.ev || []; return e.indexOf('sword') >= 0 && !R.Scenes.hfight.F.both ? 'hurt' : e.indexOf('dull') >= 0 ? 'dull' : 'lands'; }
  // he stays where the blow has thrown him: the walk back between two turns is left out this once, because pull() comes now
  function stay(S) { var old = S.settle; S.settle = function* () { S.settle = old; }; }

  // ---------------------------------------------------------------- it lands. o: how 'fly' 'fall' 'spin'; x, y the wound; dir which way he goes; shrug: 0 to 4, if this phrase wants one of its own
  function* lands(c, A, L, S, o) {
    var k = S.kit, w = c.won === 'p' ? told() : 'his', dir = o.dir, x = o.x === undefined ? L.x : o.x, y = o.y === undefined ? -34 : o.y, i;
    if (w === 'dull') { yield* shrug(c, A, L, S, o, x, y, dir); return; }
    if (w === 'hurt') {
      A.trail = 0; c.pow = 0.9; stamp(S, A, x, y, 0.22, 2.3, dir > 0 ? 0 : PI); k.blow(c, 'skid', 0, 0, dir); k.halt(L); k.halt(A); star(S, x, y, 58, dir > 0 ? 0 : PI, true); k.blood(x, y, 16, dir > 0 ? -0.4 : PI + 0.4); k.shake(8); k.sfx('cut_big', 0.8, 1); yield 0.05; stay(S);
      eye(S, o.z || 1.5, (A.x + L.x) / 2 + dir * 20, 9); L.y = 0;
      if (A.y < -4) { k.play(A, 'flip', 0.24, 1, 5); k.hop(A, A.x - dir * 34, 14, 0.24); A.land = 'land'; }      // off him, if you were on him
      if (o.how === 'fall') { k.play(L, 'kneel', 0.16); k.go(L, L.x + dir * 16, 0.24, k.eOut); L.skid = 0.3; k.sfx('slam', 0.8, 0.9); broken(S, L.x + dir * 10, 24, 10); yield 0.26; k.shake(3); }
      else if (o.how === 'spin') { k.play(L, 'spin', 0.24); k.go(L, L.x + dir * 34, 0.36, k.eOut); L.skid = 0.4; yield 0.24; k.play(L, 'crouchland', 0.2, 1, 2); L.flip = dir < 0; yield 0.14; }
      else { fly(S, L, dir, 46, 20, 0.28, 'launch'); yield 0.28; down(S, L, 0.7); broken(S, L.x, 30, 13); k.play(L, 'slam', 0.24, 1, 4); k.go(L, L.x + dir * 20, 0.24, k.eOut); L.skid = 0.24; yield 0.22; }
      return;
    }
    // his own win in a tie, or a blow of the last stage: thrown, but nothing is torn
    stamp(S, A, x, y, 0.13, 2.3, dir > 0 ? 0 : PI); k.blow(c, 'launch', 0, 0, dir); star(S, x, y, 40, dir > 0 ? 0 : PI, true); fly(S, L, dir, 44, 20, 0.28, L === S.P ? 'flung' : 'launch'); eye(S, o.z || 1.5, (A.x + L.x) / 2 + dir * 16, 7); yield 0.28;
    down(S, L, 0.5); if (L === S.P) yield* onHand(S, L, dir, 20); else { k.play(L, 'tumble', 0.24, 1, 4); k.go(L, L.x + dir * 14, 0.24, k.eOut); yield 0.24; k.play(L, 'rise', 0.3); yield 0.3; }
  }
  // What the knock leaves: a small black ring of splinters that falls down. Nothing red
  function knock(S, x, y) { var k = S.kit, s = S.n * 13; mark(S, 0.5, function (g, X, Y, u, t) { var i, a; for (i = 0; i < 9; i++) { a = i * 0.7 + noise(s + i); box(g, i % 3 ? INK : WHITE, X(x + M.cos(a) * (6 + 50 * t)), Y(y + M.sin(a) * 6 - 40 * t * noise(s + i) + 210 * t * t), 3, 2); } }); k.sfx('stone', 0.5, 1); k.sfx('clang', 0.42, 0.9); k.shake(1.5); }
  function* shrug(c, A, L, S, o, x, y, dir) {
    var k = S.kit, d = -dir, i, g0, n = o.shrug, face = A.x < L.x ? 1 : -1; if (n === undefined) { n = S.shr = ((S.shr === undefined ? 4 : S.shr) + 1) % 5; if (n === S.shrWas) n = S.shr = (n + 1) % 5; } S.shrWas = n;
    c.fire(); k.halt(L); k.halt(A); A.trail = 0; L.y = 0; L.airborne = false; knock(S, x, y); S.st.top = 'p';
    if (n === 0) {                               // the head goes over, stays over, and comes back with one crack
      k.play(L, 'hit', 0.1, 1, 1); k.hold(0.12); eye(S, 2, x - face * 6, 14); k.sfx('hunt_silence', 1, 0.7); yield 0.3; L.flip = L.x > A.x; k.play(L, 'stand'); k.sfx('crack', 0.7, 1); k.hold(0.09); k.shake(1.2); yield 0.24;
      k.play(A, 'flip', 0.3, 1, 5); k.hop(A, L.x - face * 66, 18, 0.32); A.land = 'land'; eye(S, 1.5, L.x - face * 30); yield 0.34;
    } else if (n === 5) {                        // he puts his fingers to it, and looks at them. Then at you
      yield 0.16; k.play(L, 'hit', 0.1, 1, 1); k.sfx('hunt_silence', 1, 0.6); yield 0.2; L.flip = L.x > A.x; k.play(L, 'regard', 0.16, 0, 1); k.sfx('crack', 0.8, 0.8); yield 0.34; k.play(L, 'stalk'); step(S, L, 1); k.go(L, L.x - face * 14, 0.4, k.eLin); k.play(A, 'land', 0.2); A.flip = L.x < A.x; yield 0.3;
    } else if (n === 1) {                        // the back of a hand, as one moves a branch out of the way
      k.play(L, 'stand'); k.hold(0.14); eye(S, 2, x - face * 4, 14); yield 0.3; L.flip = L.x > A.x; k.cut(L, 'pushaside', 0.13); yield 0.13; k.sfx('clank', 0.7, 0.9); k.sfx('whoosh_s', 0.8, 0.7); star(S, (A.x + L.x) / 2, y, 14); k.play(A, 'pushed', 0.2, 0, 3); A.flip = L.x < A.x; k.go(A, A.x - face * 36, 0.32, k.eOut); A.skid = 0.4; eye(S, 1.5, L.x - face * 30); yield 0.36;
    } else if (n === 2) {                        // he walks on. The blade is still at his neck, and you are on the end of it
      L.flip = L.x > A.x; k.play(L, 'stand'); k.hold(0.14); eye(S, 1.5, x - face * 16, 9); yield 0.26; k.play(L, 'stalk'); k.play(A, 'lock'); A.flip = L.x < A.x; g0 = A.x - L.x; k.go(L, L.x - face * 38, 0.66, k.eLin);
      for (i = 0; i < 11; i++) { if (i % 5 === 0) step(S, L, 1); A.x = A.px = L.x + g0; if (i & 1) { k.spark(A.x - face * 7, -1, 4, face > 0 ? -0.5 : PI + 0.5, 0.7, 150); k.puff(A.x - face * 6, -face * 20, false); k.scar(A.x - 5, 10, face); } if (i % 3 === 0) k.sfx('clash_s', 0.5 + i * 0.03, 0.4); yield 0.06; }
      k.play(A, 'flip', 0.28, 1, 5); k.hop(A, A.x - face * 26, 14, 0.28); A.land = 'land'; yield 0.3;
    } else if (n === 3) {                        // by the hood, and put away behind him, or before him, wherever you do not belong
      k.play(L, 'stand'); k.hold(0.14); eye(S, 1.5, L.x, 10); yield 0.28; L.flip = L.x > A.x; k.cut(L, 'catch', 0.08); yield 0.1; k.sfx('clank', 0.6, 0.8); k.play(A, 'dangle'); k.go(A, L.x - face * 17, 0.08); k.lift(A, -17, 0.2, k.eIO); yield 0.28;      // you hang there, and he considers it
      i = L.x < A.x ? -1 : 1; k.play(L, 'hurl', 0.24, 0, 4); yield 0.1; L.flip = L.x > S.mid - 200; k.sfx('whoosh_f', 0.7, 0.9); k.halt(A); g0 = L.x - 66; k.play(A, 'flung'); A.flip = false; A.trail = 0.3; k.hop(A, g0, A.x > L.x ? 44 : 18, A.x > L.x ? 0.4 : 0.3); A.land = 'land'; S.st.top = 'p'; yield A.x > L.x ? 0.42 : 0.32;
    } else {                                     // nothing. Not even that. The hilts rattle once
      k.play(L, 'stand'); k.hold(0.16); eye(S, 2, x - face * 6, 14); yield 0.16; yield* stare(S, A, L, 0.44); A.hurt = 0.1; for (i = 0; i < 3; i++) { k.sfx('tick', 0.5 + i * 0.1, 0.8); k.go(A, A.x - face * 5, 0.05); yield 0.05; } k.play(A, 'skid'); A.flip = L.x < A.x; k.go(A, A.x - face * 36, 0.26, k.eOut); A.skid = 0.3; eye(S, 1.5, L.x - face * 30); yield 0.3;
    }
    if (A.x > L.x) yield* over(S, A, L);
  }
  // you are on his far side: he does not turn his back on you, he takes the ground away. You go through under his arm
  function* over(S, A, L) { var k = S.kit, x = L.x - 58; k.play(A, 'slide', 0.4, 0, 4); A.flip = true; A.trail = 0.3; k.go(A, x, 0.36, k.eIO); A.skid = 0.3; k.sfx('dash', 1.1, 0.7); yield 0.1; L.flip = true; k.cut(L, 'low', 0.1); k.sfx('whoosh_s', 0.7, 0.6); yield 0.28; }
  // his face, as large as the picture, and your blade across his neck. It turns to you
  function* stare(S, A, L, sec) {
    var st = S.st, C = H.look(), t = 0, dir = A.x < L.x ? -1 : 1, s = S.n * 7; S.kit.sfx('hunt_breath', 0.7, 1, { near: 2 });
    st.wild = function (g, h) {
      var cy = M.round(h * 0.5), z = 7, i, a, y0 = cy + 50 * z, late = t > 0.35; g.save(); g.imageSmoothingEnabled = false; box(g, INK, 0, 0, 180, h); for (i = 0; i < 26; i++) { a = noise(s + i) * h; scratch(g, i % 6 ? G1 : DARK, -5, a, 185, a + (noise(s + i * 3) - 0.5) * 40, 1 + (i % 3), s + i); }
      L.flip = late ? dir < 0 : dir > 0; man(g, S, L, 90 + (late ? -dir * 14 : dir * 26), y0, z, 0, L.flip, WHITE, null);      // first he looks away from you
      i = cy + 62 + (late ? 2 : 0); a = dir > 0 ? 185 : -5; bar(g, INK, a, i + 30, 90 - dir * 10, i, 22); bar(g, WHITE, a, i + 30, 90 - dir * 10, i, 15); bar(g, Q.stone[4], a, i + 36, 90 - dir * 10, i + 5, 4); g.restore(); return true;
    };
    yield* run(sec, function (u) { if (t <= 0.35 && u > 0.35) S.kit.sfx('crack', 1.1, 0.5); t = u; }); st.wild = null; L.flip = L.x > A.x;
  }

  // ================================================================ S: your Strike beats his Feint
  // His point is where you were. You are under it, and through between his feet, and up
  add('S', 'y_under', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, x = L.x; eye(S, 1.5, x - d * 26, 7); k.play(L, 'tell_F', 0.2, 0, 3); k.go(L, x - d * 6, 0.3, k.eIO); k.play(A, 'dash', 0.1); A.trail = 0.3; k.go(A, x - d * 60, 0.2, k.eIn); yield 0.2; k.cut(L, 'feint', 0.12); yield 0.05;
    k.play(A, 'slide', 0.34, 0, 2); k.go(A, x + d * 26, 0.24, k.eLin); S.st.top = 'r'; k.sfx('dash', 1, 1); yield 0.08; star(S, x - d * 34, -24, 12); for (var i = 0; i < 3; i++) { k.spark(A.x, -1, 5, d > 0 ? PI + 0.5 : -0.5, 0.7, 180); yield 0.055; }
    A.flip = d > 0; k.play(A, 'low', 0.1, 0, 0); A.skid = 0.2; k.go(A, x + d * 32, 0.1); yield 0.09; S.st.top = 'p'; k.cut(A, 'slash2', 0.09); k.go(A, x + d * 24, 0.09, k.eIn); k.sfx('whoosh_s', 1.1, 1); yield 0.09; k.lune(A, 1, 40, 1);
    yield* lands(c, A, L, S, { how: 'fall', x: x + d * 6, y: -30, dir: -d, shrug: S.shrWas === 3 ? 0 : 3 });
  });

  // He holds it out to you, straight and long. It is a stair
  add('S', 'y_stair', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x = L.x, on = false; eye(S, 1.5, x - d * 26, 7); k.play(A, 'sway', 0.2, 0, 1); k.go(A, x - d * 72, 0.2, k.eOut); k.play(L, 'tell_F', 0.18, 0, 3); yield 0.2; k.cut(L, 'thrust', 0.1); k.go(L, x - d * 8, 0.1, k.eIn); x -= d * 8; yield 0.06;
    k.play(A, 'leap', 0.1, 1, 2); k.sfx('leap', 1, 1); A.trail = 0.3; k.hop(A, x - d * 34, 14, 0.16, -22); yield 0.16; A.airborne = true; k.play(L, 'thrust', 0.6, 2, 2); k.play(A, 'sprint'); k.sfx('step', 1.6, 1); k.kick(0, 2); star(S, x - d * 32, -22, 14); k.go(A, x - d * 12, 0.13, k.eLin); k.lift(A, -34, 0.13, k.eLin); yield 0.13;      // three steps on his steel, the last on his mask
    k.play(A, 'kickoff', 0.16, 0, 2); k.play(L, 'hit', 0.2, 1, 1); k.sfx('hit', 1.2, 0.6); k.kick(0, 3); eye(S, 1, x, 9); k.lift(A, -112, 0.26, k.eOut); k.go(A, x + d * 2, 0.26, k.eLin); yield 0.2; k.play(A, 'flip', 0.2, 1, 4); yield 0.12; k.play(L, 'sway', 0.2, 2, 2); k.play(A, 'air'); k.ts(0.3); yield 0.03; k.ts(1);
    k.cut(A, 'strike', 0.12); k.lift(A, -12, 0.12, k.eIn); k.go(A, x - d * 26, 0.12, k.eIn); A.trail = 0.2; k.sfx('whoosh_f', 0.8, 1); yield 0.11; k.line(x - d * 8, -130, x - d * 6, -40, 5, 0.18, 23); yield 0.01; A.y = 0; k.halt(A); A.airborne = false; eye(S, 1.5, x - d * 10, 14);
    yield* lands(c, A, L, S, { how: 'fly', x: x - d * 4, y: -42, dir: d });
  });

  // Past him before he has finished lying, and past him again. You stand back to back. Now one of you will find out
  add('S', 'y_twolines', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, x = L.x, w; eye(S, 1.5, x - d * 20, 7); k.play(L, 'tell_F', 0.18, 0, 3); k.play(A, 'sheathe', 0.16, 0, 1); k.go(A, A.x + d * 8, 0.18); yield 0.2; k.cut(L, 'feint', 0.12); yield 0.06; k.play(A, 'dash'); k.sfx('dash', 1, 1); A.trail = 0.2; S.st.top = 'r'; k.go(A, x + d * 48, 0.13, k.eLin); k.line(x - d * 60, -20, x + d * 50, -18, 2, 0.14, 23); yield 0.14;
    A.flip = d > 0; k.play(A, 'land', 0.12, 0, 1); A.skid = 0.16; k.go(A, x + d * 56, 0.12); yield 0.13; k.cut(A, 'iai', 0); S.st.top = 'p'; A.trail = 0.2; k.sfx('cut_big', 1.2, 1); k.go(A, x - d * 46, 0.1, k.eLin); yield 0.05; w = L.white = 20; k.hold(0.05);
    mark(S, 0.75, function (g, X, Y, u) { if (u < 0.12 || u > 0.8 && M.floor(u * 60) & 1) { bar(g, WHITE, X(x - d * 90), Y(-26), X(x + d * 80), Y(-33), 2); return; } bar(g, RED, X(x - d * 14), Y(-29), X(x + d * 15), Y(-31), 2); }); yield 0.05; k.play(A, 'iai', 0.5, 2, 2); A.skid = 0.2; k.go(A, x - d * 54, 0.2, k.eOut); k.play(L, 'stand'); L.flip = d < 0; L.flip = d > 0; k.sfx('hunt_silence', 1, 1); eye(S, 1.5, x - d * 28, 6); yield 0.34;      // nothing moves
    k.sfx('sheathe', 1.2, 0.8); yield 0.08; yield* lands(c, A, L, S, { how: 'fall', x: x, y: -30, dir: d, shrug: 5 });
  });

  // ================================================================ G: your Guard beats his Strike
  // It comes down like a house. You hold it, on one knee, in a hole of your own size, and then you let it go past
  add('G', 'y_hole', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, x, i; eye(S, 1.5, (A.x + L.x) / 2, 7); k.play(L, 'dash', 0.1); k.go(L, A.x + d * 50, 0.24, k.eIO); k.play(A, 'tell_G', 0.2, 0, 3); yield 0.16; k.play(L, 'tell_S', 0.2, 1, 3); yield 0.18; k.cut(L, 'strike', 0.12); k.go(L, A.x + d * 38, 0.12, k.eIn); k.sfx('whoosh_s', 0.5, 1); yield 0.12;
    x = A.x; k.tink(c, 20, 1.3, -30); star(S, x + d * 12, -31, 40); broken(S, x, 44, 20); k.play(A, 'press', 0.1, 0, 0); k.play(L, 'lock'); k.shake(6); k.kick(0, 6); k.sfx('door_burst', 0.8, 0.8); eye(S, 2, x + d * 16, 12); yield 0.1; for (i = 0; i < 4; i++) { A.hurt = 0.05; k.go(L, L.x - d * 1.5, 0.05); k.spark(x + d * 14, -32, 4, -PI / 2, 2.4, 130); k.sfx('clash_s', 0.5 + i * 0.08, 0.6); k.shake(1.5); yield 0.07; }
    k.play(A, 'deflect', 0.12, 0, 1); k.sfx('clash_g', 1.2, 1); k.play(L, 'strike', 0.1, 4, 4); k.go(L, x + d * 24, 0.12, k.eIn); for (i = 0; i < 3; i++) k.spark(x + d * (16 - i * 8), -26 + i * 9, 7, d > 0 ? PI + 0.4 : -0.4, 1, 220); eye(S, 1.5, x, 9); yield 0.1; broken(S, x - d * 14, 20, 12); k.shake(3); k.sfx('stone', 0.8, 1);      // it is in the ground, and he is over you
    k.play(A, 'spin', 0.14, 0, 1); yield 0.12; k.cut(A, 'slash2', 0.07); yield 0.07; k.lune(A, 1, 42, 1); yield* lands(c, A, L, S, { how: 'spin', x: L.x - d * 3, y: -38, dir: d });
  });

  // One, two. The third one you do not stop: you throw it back over his head
  add('G', 'y_three', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, i, C1 = ['slash2', 'strike', 'spincut'], C2 = ['parry', 'deflect', 'parry'], Y1 = [-26, -34, -22], x; eye(S, 1.5, A.x + d * 24, 7); k.play(A, 'tell_G', 0.14, 0, 2); k.play(L, 'dash', 0.1); k.go(L, A.x + d * 46, 0.16, k.eIn); yield 0.14;
    for (i = 0; i < 3; i++) { k.cut(L, C1[i], i === 1 ? 0.13 : 0.16); x = A.x; k.go(L, x + d * 38, 0.14, k.eIn); yield i === 1 ? 0.13 : 0.16; k.cut(A, C2[i], 0); k.tink(c, 9 + i * 7, 0.5 + i * 0.35, Y1[i]); star(S, (x + L.x) / 2, Y1[i], 18 + i * 9); if (i < 2) { k.go(A, x - d * 15, 0.12, k.eOut); A.skid = 0.14; eye(S, 1.5, x + d * 8, 7); yield 0.07; } }
    k.play(L, 'swept', 0.1); k.go(L, L.x + d * 8, 0.12); k.sfx('guard_break', 1, 0.8); yield 0.09; k.cut(A, 'thrust', 0.09); k.go(A, L.x - d * 27, 0.09, k.eIn); A.trail = 0.1; yield 0.09; k.line(A.x, -24, L.x + d * 40, -27, 3, 0.14, 23); yield* lands(c, A, L, S, { how: 'fly', x: L.x - d * 2, y: -28, dir: d });
  });

  // He falls on you out of the sun. You are the only thing between him and the ground, and it holds
  add('G', 'y_anvil', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x = A.x, i; eye(S, 1, x + d * 24, 7); k.play(A, 'tell_G', 0.2, 0, 3); k.play(L, 'leap', 0.12); yield 0.1; k.play(L, 'air'); L.trail = 0.4; broken(S, L.x, 24, 10); k.sfx('leap', 0.6, 1); k.go(L, x + d * 20, 0.4, k.eLin); k.lift(L, -128, 0.32, k.eOut); yield 0.3; k.play(A, 'press', 0.16, 0, 2); yield 0.06; k.cut(L, 'strike', 0.1); k.go(L, x + d * 10, 0.1, k.eIn); k.lift(L, -40, 0.1, k.eIn); k.sfx('whoosh_f', 0.5, 1); yield 0.1; k.halt(L);
    k.tink(c, 24, 1.4, -44); star(S, x + d * 4, -44, 60, PI / 2); k.ring(x, 0, 100, 0.2, 0.45, 23, 5); broken(S, x, 80, 34); k.play(A, 'crouchland', 0.1, 1, 1); k.pose(A, 'press', 0); k.play(L, 'airlock', 0.1, 1, 1); L.airborne = true; k.shake(8); k.kick(0, 9); k.hold(0.14); k.sfx('door_burst', 0.6, 1); eye(S, 2, x + d * 6, 14);
    for (i = 0; i < 5; i++) { A.hurt = 0.05; k.lift(L, -40 + (i & 1) * 1.5, 0.05); k.spark(x + d * 4, -43, 5, -PI / 2, 3, 150); k.shake(2); if (i & 1) k.sfx('clash_s', 0.45 + i * 0.05, 0.7); yield 0.065; }      // he stands on your sword with all he is
    k.play(A, 'press', 0.08, 1, 2); k.sfx('clash_g', 0.9, 1); eye(S, 1, x + d * 10, 9); k.play(L, 'undone', 0.3, 0, 1); k.lift(L, -82, 0.2, k.eOut); k.go(L, x + d * 30, 0.3, k.eLin); L.trail = 0.2; yield 0.12; k.play(A, 'leap', 0.06, 1, 2); A.trail = 0.3; k.sfx('leap', 1, 1); k.lift(A, -52, 0.14, k.eOut); k.go(A, x + d * 6, 0.14); yield 0.07; k.cut(A, 'spincut', 0.09); yield 0.09;
    k.halt(L); L.y = 0; k.halt(A); i = A.y; if (told() === 'dull') { k.halt(A); L.y = -60; k.lift(L, 0, 0.12, k.eIn); k.lift(A, 0, 0.14, k.eIn); knock(S, L.x, -70); k.sfx('clang', 0.6, 1); k.play(L, 'crouchland', 0.2, 1, 1); yield 0.14; A.y = 0; A.airborne = L.airborne = false; L.y = 0; step(S, L, 1); k.cut(A, 'slash2', 0.1); k.go(A, L.x - d * 28, 0.1, k.eIn); yield 0.1; }
    else { L.y = i - 8; k.kick(d * 6, 0); k.lift(L, 0, 0.12, k.eIn); k.lift(A, 0, 0.2, k.eIn); star(S, L.x, L.y - 24, 44, undefined, true); k.play(L, 'flung'); yield 0.12; L.y = 0; L.airborne = false; A.land = ''; }
    yield* lands(c, A, L, S, { how: 'fly', x: L.x - d * 3, y: -34, dir: d }); A.y = M.min(0, A.y);
  });

  // ================================================================ F: your Feint beats his Guard
  // High, and he looks high. It was never going to be high
  add('F', 'y_hem', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, x = L.x; eye(S, 1.5, x - d * 26, 7); k.play(A, 'dash', 0.1); A.trail = 0.2; k.go(A, x - d * 46, 0.16, k.eIn); yield 0.13; k.play(A, 'leap', 0.1); k.hop(A, x - d * 38, 10, 0.2); k.play(A, 'tell_S', 0.18, 0, 3); k.play(L, 'tell_G', 0.14, 0, 3); yield 0.2;
    A.y = 0; k.play(A, 'low', 0.08, 0, 0); k.go(A, x - d * 32, 0.08); yield 0.08; k.cut(A, 'low', 0.04); A.trail = 0.2; S.st.top = 'p'; k.go(A, x + d * 30, 0.15, k.eOut); k.slash(x - d * 2, -9, 34, d > 0 ? 0 : PI, d, 8, 0.4, 1); yield 0.05; tap(S, L, x, -9, d, false); k.play(L, 'kneel', 0.12); k.sfx('cut_big', 1.2, 0.8); yield 0.14;      // behind the knee
    A.flip = d > 0; k.play(A, 'land', 0.1, 0, 0); A.skid = 0.1; yield 0.09; k.cut(A, 'spin', 0.12); k.go(A, x + d * 22, 0.12, k.eIn); yield 0.12; k.slash(x, -26, 40, d > 0 ? PI : 0, -d, 11, 0.4, 1); yield* lands(c, A, L, S, { how: 'fly', x: x + d * 3, y: -30, dir: -d, shrug: S.shrWas === 3 ? 1 : 3 });
  });

  // He cuts you in two. It was not you. He cuts you in two again. You are sitting on his shoulders
  add('F', 'y_husks', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x = L.x, i, n; eye(S, 1.5, x - d * 20, 7); k.play(L, 'tell_G', 0.2, 0, 3); k.play(A, 'dash', 0.1); A.trail = 0.2; k.go(A, x - d * 44, 0.16, k.eIn); yield 0.14; k.cut(A, 'strike', 0.12); yield 0.06; k.hole(A, blot(), 0.3); k.sfx('whoosh_f', 1.2, 0.7); A.hidden = true; yield 0.08;
    n = A.x; k.cut(L, 'slash2', 0.08); yield 0.08; split(S, n, d); k.lune(L, 1, 46, 1); k.sfx('cut_big', 1, 1); yield 0.1; A.x = A.px = x + d * 42; A.flip = d > 0; k.pose(A, 'strike', 2); k.hole(A, blot(), 0.26); n = A.x; k.sfx('whoosh_f', 1.4, 0.7); yield 0.07; L.flip = d < 0; k.cut(L, 'spin', 0.09); yield 0.09; split(S, n, -d); k.sfx('cut_big', 0.9, 1); eye(S, 1, x, 9); yield 0.07;
    A.hidden = false; A.x = A.px = x + d * 2; A.y = -130; A.flip = d < 0; k.play(A, 'ride', 0.1, 0, 0); k.lift(A, -46, 0.13, k.eIn); A.airborne = true; A.trail = 0.2; k.sfx('whoosh_f', 0.8, 1); yield 0.13; k.halt(A); k.play(A, 'ride', 0.2, 1, 1); k.play(L, 'crouchland', 0.1, 1, 1); k.shake(4); k.kick(0, 5); k.sfx('land', 0.7, 1); broken(S, x, 26, 10); eye(S, 2, x, 14); A.y = -34; yield 0.12;      // and he looks up
    k.play(A, 'press', 0.12, 1, 2); k.lift(A, -38, 0.1); yield 0.14; k.play(A, 'ride', 0.05, 1, 1); k.lift(A, -32, 0.05, k.eIn); yield 0.05; k.line(x, -110, x, -34, 5, 0.15, 23); eye(S, 1.5, x, 9);
    if (told() === 'dull') { c.fire(); knock(S, x, -40); k.hold(0.14); yield 0.3; k.play(L, 'stand'); L.flip = d > 0; k.lift(A, -44, 0.12); k.sfx('crack', 0.8, 1); yield 0.26; k.cut(L, 'catch', 0.07); yield 0.08; k.play(A, 'flung'); A.flip = d < 0; k.halt(A); A.trail = 0.3; k.sfx('whoosh_f', 0.7, 1); k.hop(A, x - d * 58, 20, 0.36); A.land = 'land'; k.play(L, 'hurl', 0.2, 3, 4); yield 0.4; return; }      // he gets up with you on him, and takes you off
    yield* lands(c, A, L, S, { how: 'fall', x: x, y: -36, dir: d });
  });
  // what he has cut in two: the upper half slides off the lower one
  function split(S, x, d) { mark(S, 0.34, function (g, X, Y, u, t) { var o = 60 * t, i; for (i = 0; i < 38; i += 2) { var hi = i > 19 + (i & 3), w = (i > 28 ? 5 : i > 8 ? 8 : 10) * (1 - u * 0.6); box(g, blot(), X(x - w + (hi ? d * -o : 0)), Y(-i + (hi ? o * 0.5 : 0)), w * 2, 2 * (1 - u) + 0.5); } bar(g, WHITE, X(x - 20), Y(-14), X(x + 20), Y(-26), 2 * (1 - u)); }); }

  // You have nothing left but the ground. You kick it in his face
  add('F', 'y_dust', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, x = L.x, s = S.n * 5; eye(S, 1.5, x - d * 28, 7); k.play(L, 'tell_G', 0.2, 0, 3); k.play(A, 'dash', 0.1); k.go(A, x - d * 52, 0.18, k.eIn); yield 0.17; k.cut(A, 'punt', 0.11); yield 0.11; k.sfx('stone', 1.2, 1); k.sfx('whoosh_f', 1, 0.8); k.shake(2);
    mark(S, 0.7, function (g, X, Y, u, t) { var i, a, q, v; for (i = 0; i < 34; i++) { v = 70 + noise(s + i) * 190; a = -0.2 - noise(s + i * 3) * 0.75; q = 1 - M.exp(-5 * t); box(g, i % 4 ? INK : WHITE, X(x - d * 40 + d * M.cos(a) * v * q * 0.5), Y(-4 + M.sin(a) * v * q * 0.5 + 60 * t * t), 2 + noise(i + 3) * 5 * (1 - u), 1 + noise(i + 9) * 4 * (1 - u)); } }); yield 0.07;
    k.play(L, 'hit', 0.12, 1, 1); k.go(L, x + d * 5, 0.1); yield 0.1; k.cut(L, 'slash2', 0.1); k.play(A, 'low', 0.1, 0, 0); k.go(A, x - d * 40, 0.1); yield 0.1; k.lune(L, 1, 46, 1); k.sfx('whoosh_s', 0.6, 1); yield 0.08; k.cut(L, 'spin', 0.11); k.play(A, 'slide', 0.3, 1, 2); k.go(A, x - d * 24, 0.16); yield 0.11; k.slash(L.x, -34, 44, d > 0 ? PI : 0, d, 10, 0.4, 1); k.sfx('whoosh_s', 0.7, 1); yield 0.07;      // blind, twice, and both times where your head would be
    L.flip = d > 0; k.cut(A, 'uppercut', 0.09); k.go(A, L.x - d * 20, 0.09, k.eIn); yield 0.09; k.line(L.x - d * 8, -8, L.x + d * 4, -76, 4, 0.16, 23); yield* lands(c, A, L, S, { how: 'fly', x: L.x, y: -40, dir: d });
  });

  // ================================================================ the same from both. One of them wins it all the same (c.won). In the last stage (nobody) it hits both
  function* both(c, A, L, d, S) {
    var k = S.kit, x = (A.x + L.x) / 2; stamp(S, A, x, -28, 0.14, 1.8); c.fire(); star(S, x, -28, 56, undefined, true); k.blood(A.x, -26, 8, d > 0 ? PI + 0.4 : -0.4); k.blood(L.x, -26, 8, d > 0 ? -0.4 : PI + 0.4); k.shake(7); k.sfx('hit', 0.7, 1); k.sfx('clang', 0.6, 1); A.white = L.white = 30;
    eye(S, 1, x, 9); [[A, -d], [L, d]].forEach(function (q) { k.halt(q[0]); q[0].y = 0; q[0].flip = q[1] > 0; k.play(q[0], 'skid'); k.go(q[0], q[0].x + q[1] * 34, 0.4, k.eOut); q[0].skid = 0.5; }); yield 0.45; k.play(A, 'crouchland', 0.2, 2, 4); k.play(L, 'crouchland', 0.2, 2, 4); yield 0.2;
  }
  // blade on blade on blade, a step to the left, a step to the right, and one of the two is a hand's breadth late
  add('SS', 't_storm', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, i, x = S.mid, a = ['strike', 'slash2', 'spincut', 'strike', 'slash2', 'spin'], b = ['slash2', 'strike', 'slash2', 'spin', 'strike', 'slash2'], y = [-30, -22, -40, -26, -34, -28], t; eye(S, 1.5, x, 7); k.play(A, 'dash', 0.1); k.play(L, 'dash', 0.1); A.trail = L.trail = 0.2; k.go(A, x - d * 19, 0.16, k.eIn); k.go(L, x + d * 19, 0.16, k.eIn); yield 0.08;
    for (i = 0; i < 6; i++) { t = 0.13 - i * 0.012; k.cut(A, a[i], t); k.cut(L, b[i], t); if (i) { x += (i & 1 ? 9 : -14) * d; k.go(A, x - d * 19, t, k.eIO); k.go(L, x + d * 19, t, k.eIO); } yield t; k.tink(c, 9 + i * 3, 0.35 + i * 0.12, y[i]); star(S, x, y[i], 16 + i * 6); k.puff(A.x, -d * 40, i & 1); if (i === 3) eye(S, 2, x, 10); yield 0.03; }
    if (!c.won) { yield* both(c, A, L, d, S); return; } k.play(L, 'swept', 0.1); k.go(L, L.x + d * 4, 0.1); k.sfx('guard_break', 1.1, 0.8); yield 0.08; k.cut(A, 'strike', 0.08); k.go(A, L.x - d * 32, 0.08, k.eIn); yield 0.08; yield* lands(c, A, L, S, { how: 'fly', x: L.x - d * 2, y: L === S.V ? -36 : -24, dir: d });
  });
  // One line each, through each other. Nobody has moved since. Then one knee gives
  add('SS', 't_cross', 'x', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x = S.mid, t = 0, xa, xl, st = S.st, C = H.look(), bg = C.b === RED ? INK : RED; eye(S, 1, x, 7); k.play(A, 'sheathe', 0.3, 0, 2); k.play(L, 'sheathe', 0.3, 0, 2); k.go(A, x - d * 56, 0.3, k.eIO); k.go(L, x + d * 56, 0.3, k.eIO); k.sfx('hunt_silence', 1, 1); yield 0.36;
    k.play(A, 'iai'); k.play(L, 'iai'); k.sfx('dash', 1, 1); k.sfx('cut_big', 1, 1); A.trail = L.trail = 0.3; k.go(A, x - d * 8, 0.06, k.eIn); k.go(L, x + d * 8, 0.06, k.eIn); yield 0.055;
    st.wild = function (g, h) { var cy = M.round(h * 0.56), i; g.save(); g.imageSmoothingEnabled = false; box(g, bg, 0, 0, 180, h); box(g, INK, 0, cy, 180, h); if (bg === INK) box(g, RED, 0, cy, 180, 2); for (i = 0; i < 20; i++) scratch(g, i % 4 ? DARK : WHITE, -10, cy - 6 - i * 9 + noise(i) * 9, 190, cy - 6 - i * 9 + noise(i + 3) * 16, 1 + (i & 1) * 2, i); man(g, S, A, 90 - d * mix(52, -46, t), cy, 2, 0, d < 0, null, INK); man(g, S, L, 90 + d * mix(52, -46, t), cy, 2, 0, d > 0, bg, WHITE); bar(g, WHITE, 0, cy - 56, 180, cy - 48, 3 * (1 - t) + 1); bar(g, WHITE, 0, cy - 40, 180, cy - 60, 3 * (1 - t) + 1); g.restore(); return true; };
    k.hold(0.12); k.sfx('clash_s', 1.2, 1); yield* run(0.2, function (u) { t = u < 0.5 ? u * 0.2 : 0.1 + (u - 0.5) * 1.8; }); st.wild = null; xa = x + d * 34; xl = x - d * 34; A.x = A.px = xa; L.x = L.px = xl; k.halt(A); k.halt(L); A.flip = d < 0; L.flip = d > 0; k.play(A, 'iai', 0.6, 2, 2); k.play(L, 'iai', 0.6, 2, 2); k.go(A, xa + d * 7, 0.4, k.eOut); k.go(L, xl - d * 7, 0.4, k.eOut); A.skid = L.skid = 0.3; eye(S, 1, x); yield 0.5;
    if (!c.won) { A.flip = !A.flip; L.flip = !L.flip; yield* back(S, A, L, d, x); yield* both(c, A, L, d, S); return; }
    k.sfx('string', 0.8, 0.7); if (c.won === 'p' && told() === 'dull') { c.fire(); knock(S, L.x, -32); k.play(L, 'stand'); yield 0.2; L.flip = !L.flip; A.flip = !A.flip; k.sfx('crack', 0.8, 1); k.play(A, 'land', 0.2); yield 0.24; }      // he looks round, to see who that was
    else { yield* lands(c, A, L, S, { how: 'fall', x: L.x, y: L === S.V ? -30 : -20, dir: -d, z: 1 }); if (c.won === 'p' && told() === 'hurt') { A.flip = d > 0; return; } }
    yield* back(S, A, L, d, x);
  });
  // each to his own side again, past each other, never with their backs turned
  function* back(S, A, L, d, x) { var k = S.kit; k.play(A, 'dash'); k.play(L, 'stalk'); A.flip = d > 0; L.flip = d < 0; A.trail = 0.2; S.st.top = 'p'; k.go(A, x - d * 36, 0.32, k.eIO); k.go(L, x + d * 36, 0.32, k.eIO); k.sfx('dash', 1, 0.7); yield 0.2; if (A === S.P) k.play(A, 'slide', 0.16, 2, 4); else k.play(L, 'slide', 0.16, 2, 4); yield 0.13; A.flip = d < 0; L.flip = d > 0; }

  // Two walls. Shoulder against shoulder, until one of them remembers that he has a head
  add('GG', 't_walls', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, x = S.mid, i; eye(S, 1.5, x, 7); k.play(A, 'tell_G', 0.24, 0, 3); k.play(L, 'tell_G', 0.24, 0, 3); k.go(A, x - d * 34, 0.3, k.eIO); k.go(L, x + d * 34, 0.3, k.eIO); yield 0.4; k.sfx('hunt_heart', 1, 0.7, { rate: 0.2 }); k.play(A, 'dash'); k.play(L, 'dash'); A.trail = L.trail = 0.1; k.go(A, x - d * 15, 0.09, k.eIn); k.go(L, x + d * 15, 0.09, k.eIn); yield 0.09;
    k.play(A, 'lock'); k.play(L, 'lock'); k.tink(c, 20, 1.2, -30); star(S, x, -30, 44); k.ring(x, 0, 70, 0.2, 0.35, 23, 4); broken(S, x, 40, 14); k.shake(6); k.sfx('land', 0.6, 1); eye(S, 2, x, 12); yield 0.08;
    for (i = 0; i < 6; i++) { x += [4, -7, 9, -4, 5, 8][i] * d; k.go(A, x - d * 14, 0.09, k.eIO); k.go(L, x + d * 14, 0.09, k.eIO); k.spark(x, -31, 5, -PI / 2, 2.6, 160); k.puff(A.x - d * 8, -d * 30, false); k.puff(L.x + d * 8, d * 30, false); k.shake(1.4); k.sfx('clash_s', 0.5 + i * 0.05, 0.5); A.hurt = L.hurt = 0.05; yield 0.095; }
    if (!c.won) { yield* both(c, A, L, d, S); return; } k.cut(A, 'pommel', 0.11); yield 0.11; yield* lands(c, A, L, S, { how: 'fly', x: L.x - d * 3, y: L === S.V ? -44 : -34, dir: d });
  });
  // Locked, and round: he is where you were, you are where he was, the ground under you is a wheel. It throws one of you off
  add('GG', 't_wheel', 'x', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x = S.mid, a = 0, lap = 0; eye(S, 1.5, x, 7); k.play(A, 'tell_G', 0.16, 0, 3); k.play(L, 'tell_G', 0.16, 0, 3); k.go(A, x - d * 20, 0.2, k.eIn); k.go(L, x + d * 20, 0.2, k.eIn); yield 0.2; k.play(A, 'lock'); k.play(L, 'lock'); k.tink(c, 14, 0.9, -30); star(S, x, -30, 30); k.sfx('clash_g', 1, 1); yield 0.1; eye(S, 2, x, 8);
    yield* run(0.95, function (u) { a = u * u * PI * 5; var q = M.cos(a), r = 17 + 12 * u; k.halt(A); k.halt(L); A.x = A.px = x - d * q * r; L.x = L.px = x + d * q * r; A.flip = A.x > L.x; L.flip = !A.flip; S.st.top = (M.sin(a) > 0) === (A === S.P) ? 'p' : 'r'; if (M.floor(a / PI) > lap) { lap = M.floor(a / PI); k.sfx('whoosh_s', 0.5 + lap * 0.12, 0.6 + lap * 0.08); k.spark(x, -30, 8, -PI / 2, 3, 180); k.puff(x - 24, -60, true); k.puff(x + 24, 60, true); k.shake(1 + lap * 0.6); if (lap === 3) eye(S, 1.5, x, 9); } });
    A.x = A.px = x - d * 18; L.x = L.px = x + d * 18; A.flip = d < 0; L.flip = d > 0; if (!c.won) { yield* both(c, A, L, d, S); return; } k.play(L, 'pushed', 0.1, 2, 3); k.go(L, x + d * 26, 0.08); yield 0.08; k.cut(A, 'bigboot', 0.1); k.go(A, x - d * 2, 0.1, k.eIn); yield 0.1; yield* lands(c, A, L, S, { how: 'fly', x: L.x - d * 2, y: L === S.V ? -30 : -22, dir: d });
  });

  // Two lies walk into each other and burst. The two who told them are somewhere else, and only one knows where
  add('FF', 't_nobody', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, x = S.mid; eye(S, 1.5, x, 7); k.play(A, 'dash', 0.1); k.play(L, 'dash', 0.1); k.go(A, x - d * 24, 0.2, k.eIn); k.go(L, x + d * 24, 0.2, k.eIn); yield 0.12; k.cut(A, 'feint', 0.09); k.cut(L, 'strike', 0.09); yield 0.08; k.hole(A, blot(), 0.34); k.hole(L, blot(), 0.34); A.hidden = L.hidden = true; k.sfx('silence', 1, 0.5); yield 0.2;
    star(S, x, -26, 34, undefined, true); split(S, x - d * 22, -d); split(S, x + d * 22, d); k.sfx('cut_big', 1.3, 0.8); k.burst('ash', x, -20, 12, -PI / 2, 5, 1.4); yield 0.24; k.sfx('hunt_breath', 1, 0.8, { left: 0.3 }); yield 0.1;      // nobody
    L.x = L.px = x + d * 14; L.y = 0; L.flip = d > 0; L.hidden = false; k.play(L, 'sway', 0.2, 0, 1); k.sfx('step', 1, 0.7); yield 0.2; L.flip = d < 0; k.play(L, 'guard', 0.2, 0, 1); yield 0.14;      // not there. Not there either
    if (!c.won) { A.x = A.px = x - d * 14; A.hidden = false; A.flip = d < 0; L.flip = d > 0; k.cut(A, 'strike', 0.08); k.cut(L, 'strike', 0.08); yield 0.08; yield* both(c, A, L, d, S); return; }
    A.hidden = false; A.x = A.px = L.x - d * 34; A.flip = d < 0; A.y = 0; S.st.top = A === S.P ? 'p' : 'r'; k.play(A, 'tell_S', 0.12, 1, 3); k.sfx('draw', 0.8, 1); eye(S, 2, x, 12); yield 0.13; k.cut(A, 'strike', 0.08); yield 0.03; L.flip = d > 0; yield 0.05; yield* lands(c, A, L, S, { how: 'fly', x: L.x - d * 2, y: L === S.V ? -34 : -24, dir: d });
  });
  // left. No. Right. No. You lie at each other faster than anyone can look, and then one of the lies is a fist
  add('FF', 't_mirror', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, x = S.mid, i, F = ['tell_S', 'tell_G', 'tell_F', 'low', 'tell_S'], t; eye(S, 1.5, x, 7);
    for (i = 0; i < 5; i++) { t = 0.17 - i * 0.02; k.play(A, F[i], t, 0, i === 3 ? 1 : 3); k.play(L, F[i], t, 0, i === 3 ? 1 : 3); x += (i & 1 ? -16 : 11) * d; k.go(A, x - d * (34 - i * 2.4), t, k.eOut); k.go(L, x + d * (34 - i * 2.4), t, k.eOut); A.trail = L.trail = t; k.sfx('whoosh_s', 0.9 + i * 0.1, 0.6); k.puff(A.x, d * 30, false); k.puff(L.x, d * 30, false); yield t + 0.02; }
    k.sfx('hunt_silence', 1, 0.7); eye(S, 2, x, 12); k.play(A, 'stand'); k.play(L, 'stand'); yield 0.16; if (!c.won) { k.cut(A, 'straight', 0.09); k.cut(L, 'straight', 0.09); k.go(A, x - d * 14, 0.09); k.go(L, x + d * 14, 0.09); yield 0.09; yield* both(c, A, L, d, S); return; }
    k.cut(L, 'straight', 0.12); k.go(L, L.x - d * 7, 0.12, k.eIn); yield 0.05; k.play(A, 'low', 0.1, 0, 0); k.go(A, L.x - d * 24, 0.08); yield 0.08; k.line(L.x, -32, L.x - d * 50, -33, 3, 0.12, 23); k.sfx('whoosh_f', 1.1, 0.8); yield 0.05; k.cut(A, 'uppercut', 0.08); k.go(A, L.x - d * 18, 0.08, k.eIn); yield 0.08; yield* lands(c, A, L, S, { how: 'fly', x: L.x, y: L === S.V ? -44 : -32, dir: d });
  });

  // ================================================================ R.HuntMoves.pull: the sword comes out. It is the last thing in the world that wants to
  // o: how far it is out, 0 to 1; rx, ry: where it goes in, from his feet; ux, uy: the way it points out of him. You hold the end of it
  function grip(S, sc, q) {
    var P = S.P, V = S.V; q.o = 0; q.on = true; q.free = 0; q.shake = 0; q.ox = q.ox || 0; q.oy = q.oy || 0;
    mark(S, 9, function (g, X, Y, u, t) { if (!q.on) return; var j = q.shake ? (M.floor(t * 40) & 1 ? 1 : -1) * q.shake : 0, l = 13 + 39 * q.o, x = V.x + q.rx + q.ux * l + j * q.uy, y = V.y + q.ry + q.uy * l - j * q.ux; H.sword(g, X(x), Y(y), M.atan2(-q.uy, -q.ux), 1 - q.o, q.o * 0.9); });
    S.st.each = function () { if (!q.hold) return; var l = 13 + 39 * q.o; P.x = P.px = V.x + q.rx + q.ux * l + q.ox; P.y = M.min(0, V.y + q.ry + q.uy * l + q.oy); };
    return q;
  }
  // one heave: it gives a little, and takes half of it back
  function* heave(S, q, to, sec, dir) { var k = S.kit, V = S.V, a = q.o, b; q.shake = 1; k.sfx('clash_s', 0.35 + to * 0.4, 0.8); yield* run(sec, function (u) { q.o = mix(a, to, k.eIn(u)); }); b = q.o; q.shake = 0; V.hurt = 0.14; V.white = 20; k.sfx('guard_break', 0.5 + to * 0.5, 0.8); k.sfx('clang', 0.4 + to * 0.3, 0.6); k.shake(3 + to * 4); k.kick((dir || 0) * 4, 2); k.blood(V.x + q.rx, V.y + q.ry, 5 + to * 10 | 0, M.atan2(q.uy, q.ux)); star(S, V.x + q.rx, V.y + q.ry, 14 + to * 22, M.atan2(q.uy, q.ux), true); yield* run(0.09, function (u) { q.o = mix(b, b - (b - a) * 0.35, u); }); R.HuntMoves.buzz(18); }
  // what comes out behind it: thrown drops, long as strokes. n of them for sec
  function gout(S, x, y, ux, uy, n, sec, pow) {
    var s = S.st.clock * 100 | 0, c = blot(); mark(S, sec + 0.8, function (g, X, Y, u, t) { var i, b, v, vx, vy, w, px, py, qx, qy; for (i = 0; i < n; i++) { b = t - i / n * sec; if (b < 0) continue; v = (120 + noise(s + i) * 170) * (pow || 1) * (1 - 0.4 * i / n); vx = ux * v + (noise(s + i * 3) - 0.5) * 90; vy = uy * v - 40; w = M.max(0, b - 0.045); px = x + vx * b; py = y + vy * b + 260 * b * b; qx = x + vx * w; qy = y + vy * w + 260 * w * w; if (py > 2) { if (b < 1.2) box(g, c, X(px) - 2, Y(3 + noise(i) * 5), 5, 1); continue; } bar(g, c, X(qx), Y(qy), X(px), Y(py), 1.5 + noise(s + i * 7) * 3.5 * (1 - i / n * 0.5)); } });
  }
  // and out. dir: the way it flies. It goes up out of the picture and comes down where the place puts it (sc.shed); the last one of a stage stays in your hand
  function* tear(S, sc, q, left, dir) {
    var k = S.kit, P = S.P, V = S.V, x = V.x + q.rx, y = V.y + q.ry, at, hx, hy, a0; yield* run(0.07, function (u) { q.o = mix(q.o, 1, u); }); q.hold = false; S.n++; hx = x + q.ux * 52; hy = y + q.uy * 52; a0 = M.atan2(-q.uy, -q.ux);
    k.sfx('yank', 0.8, 1); k.sfx('draw', 0.5, 1); k.sfx('deathblow', left ? 0.8 : 0.6, 1); R.HuntMoves.buzz(left ? [50] : [60, 30, 120]); S.w = 9; V.white = 40; V.hurt = 0.2; stamp(S, P, x, y, left ? 0.2 : 0.32, 2.4, M.atan2(q.uy, q.ux)); k.shake(9); k.kick(dir * 6, 4); star(S, x, y, 60, M.atan2(q.uy, q.ux), true); k.line(x, y, x + q.ux * 130, y + q.uy * 130, 5, 0.18, 23); yield 0.045; gout(S, x, y, q.ux, q.uy, left ? 26 : 44, left ? 0.35 : 0.6, left ? 1 : 1.25);
    q.on = false; if (!left) return; at = S.st.clock; mark(S, 0.6, function (g, X, Y, u) { var t = S.st.clock - at; H.sword(g, X(hx + dir * 46 * t), Y(hy - 420 * t + 160 * t * t), a0 + dir * t * 17, 0, 0.9); }); k.sfx('whoosh_f', 1.3, 0.8);
  }
  // the ground under him when he goes down on his face
  function falls(S, dir, dist) { var k = S.kit, V = S.V; k.halt(V); fly(S, V, dir, dist, 12, 0.24, 'launch'); }
  function lies(S) { var k = S.kit, V = S.V; down(S, V, 0.8); k.play(V, 'slam', 0.3, 2, 4); V.down = true; broken(S, V.x, 34, 14); k.sfx('slam', 0.6, 1); }
  // The last sword of a stage. The eye goes back and back, and what comes out of him goes up like a tree; you come down with it in your hands
  function* lastOne(S, sc) {
    var k = S.kit, P = S.P, V = S.V, t = 0, s = S.n * 11, W, i, C = H.look(), red = blot(), hand = 1; k.play(V, 'bentback', 0.3, 0, 2); k.play(P, 'flip', 0.5, 1, 5); k.sfx('hunt_silence', 1, 1);
    W = page(S, { x: 0, y: -34, z: 1.7, at: 0.56, p: { a: P, x: -14, y: -60, t: 0, f: false, hide: true }, v: { a: V, x: 0, y: 0, f: true }, more: function (g, X, Y, z) {
      var i, n = 11, a, r, j, px, py, x, y, up = k.eOut(clamp(t * 1.5, 0, 1)), w; for (i = 0; i < n; i++) { a = -PI / 2 + (i / (n - 1) - 0.5) * 1.7; r = (150 + 130 * noise(s + i)) * up; px = 6; py = -34; for (j = 1; j < 8; j++) { w = j / 7; x = 6 + M.cos(a) * r * w + (noise(s + i * 9 + j) - 0.5) * 26 * w; y = -34 + M.sin(a) * r * w + 40 * w * w * t + (noise(s + i * 5 + j) - 0.5) * 14; bar(g, red, X(px), Y(py), X(x), Y(y), M.max(0.5, (15 - j * 1.7) * z * (1 - 0.45 * t) * (0.6 + noise(i + s) * 0.6))); px = x; py = y; } for (j = 0; j < 4; j++) { w = t * 1.4 - j * 0.12; if (w > 0) box(g, red, X(px + M.cos(a) * 60 * w), Y(M.min(-1, py + 210 * w * w - 40 * w)), (3 + noise(i + j) * 4) * z, (6 + noise(i * 3 + j) * 9) * z); } }
    }, over: function (g, X, Y, z) { if (t < 0.02) return; var y = W.p.y, x = W.p.x; man(g, S, P, X(x), Y(y), z, 0, false, C.b === INK || C.s === INK ? WHITE : INK, null); H.sword(g, X(x + 8), Y(y - 26 - 6 * hand), -PI / 2 + (1 - M.min(1, t * 1.25)) * 9, 0, 0.8); } });
    W.sh = 10; k.sfx('thunder', 0.7, 0.9); yield* run(1.15, function (u, dt) { t = u; W.z = 1.7 - 0.95 * k.eOut(u); W.y = -34 - 40 * u; W.p.x = -14 - 46 * M.min(1, u * 1.35); var q = M.min(1, u * 1.35); W.p.y = -60 * (1 - q) - 120 * M.sin(q * PI) * 0.9; if (q === 1 && hand === 1) { hand = 0; W.p.y = 0; W.sh = 6; k.play(P, 'crouchland', 0.3, 1, 2); k.sfx('land', 0.6, 1); } if (hand === 0) W.p.y = 0; });
    S.st.wild = null; V.flip = true; V.y = P.y = 0; P.x = P.px = clamp(V.x - 56, -60, 200); P.flip = false; k.play(V, 'kneel', 0.2); k.play(P, 'stand', 0.2); H.cutTo(S, 1.5, (P.x + V.x) / 2); W.at0 = P.x + 15; i = S.st.clock; S.stands = mark(S, 3.5, function (g, X, Y) { var q = M.min(1, (S.st.clock - i) / 0.34); H.sword(g, X(W.at0), Y(-62 + 10 * (1 - q) + (q === 1 ? 10 : 0)), PI / 2, 0, 0.8); });
    yield 0.34; k.shake(3); k.sfx('stone', 0.9, 1); k.sfx('clang', 0.6, 0.9); broken(S, P.x + 15, 16, 7); step(S, V, 1); k.play(V, 'crouchland', 0.4, 2, 3); yield 0.55;      // it stands in the ground between you
  }
  var PULL = {
    // S: up on his back, a foot on each shoulder. He gets up with you on it
    S: function* (S, sc, left) {
      var k = S.kit, P = S.P, V = S.V, q, i; k.play(V, 'crouchland', 0.2, 1, 3); V.flip = true; eye(S, 1.5, V.x - 10, 9); k.play(P, 'sprint'); P.flip = P.x > V.x; P.trail = 0.3; if (M.abs(P.x - V.x) > 46) { k.go(P, V.x + (P.x > V.x ? 38 : -38), 0.2, k.eIn); k.sfx('dash'); yield 0.18; }
      k.play(P, 'leap', 0.08, 1, 2); k.sfx('leap', 1.2, 0.8); S.st.top = 'p'; k.hop(P, V.x + 6, 18, 0.2, -30); yield 0.2; P.flip = true; q = grip(S, sc, { rx: 5, ry: -24, ux: 0.16, uy: -0.987, ox: 0, oy: 24 }); q.hold = true; P.airborne = true; k.halt(P); k.play(P, 'ride', 0.1, 1, 1); k.shake(3); k.sfx('clang', 0.6, 0.8); V.hurt = 0.1; eye(S, 2, V.x, 12); yield 0.16;
      k.play(P, 'press', 0.2, 0, 1); yield* heave(S, q, 0.16, 0.2); k.play(V, 'rise', 0.22, 1, 2); q.ry = -36; k.go(V, V.x - 16, 0.24, k.eIO); step(S, V, 1); yield 0.12; k.play(P, 'heave', 0.24, 0, 1); yield* heave(S, q, 0.36, 0.22, -1);      // he is up
      k.play(V, 'sway', 0.24, 0, 2); k.go(V, V.x + 26, 0.28, k.eIO); step(S, V, 1); P.hurt = 0.1; k.play(P, 'dangle'); yield 0.2; k.play(V, 'hit', 0.2, 1, 1); q.ry = -30; k.play(P, 'press', 0.16, 0, 2); k.play(V, 'crouchland', 0.2, 0, 1); q.ry = -26; yield* heave(S, q, 0.62, 0.26, 1); q.shake = 1.5; yield 0.08;
      yield* tear(S, sc, q, left, -1); if (!left) return; P.airborne = true; k.play(P, 'undone', 0.2, 0, 1); P.flip = false; P.trail = 0.3; k.hop(P, V.x - 54, 46, 0.46); P.land = 'land'; V.flip = true; k.play(V, 'slam', 0.4, 1, 4); lies(S); eye(S, 1.5, V.x - 24, 7); yield 0.46;
    },
    // G: your foot against his spine. He does not stop for that: he walks, and you are what he drags
    G: function* (S, sc, left) {
      var k = S.kit, P = S.P, V = S.V, q, i; eye(S, 1.5, V.x - 14, 9); k.play(V, 'rise', 0.4, 0, 3); V.flip = false; S.st.top = 'p';
      if (P.x > V.x - 20) { k.play(P, 'slide', 0.24, 1, 3); P.flip = true; k.go(P, V.x - 40, 0.22, k.eIO); P.skid = 0.2; yield 0.24; } else { k.play(P, 'dash'); P.trail = 0.2; k.go(P, V.x - 40, 0.16, k.eIn); k.sfx('dash'); yield 0.18; } P.flip = false;
      q = grip(S, sc, { rx: -7, ry: -33, ux: -0.93, uy: -0.36, ox: -9, oy: 40 }); k.play(P, 'catch', 0.1, 0, 1); k.go(P, V.x - 34, 0.08); yield 0.09; q.hold = true; k.sfx('clang', 0.7, 0.9); V.hurt = 0.1; k.play(P, 'graspwrist', 0.12, 1, 2); eye(S, 2, V.x - 8, 12); yield* heave(S, q, 0.12, 0.16, -1);
      k.play(V, 'stalk'); k.play(P, 'skid'); k.go(V, V.x + 44, 0.6, k.eLin); eye(S, 1.5, V.x + 10, 5); for (i = 0; i < 10; i++) { if (i % 6 === 0) step(S, V, 1); k.spark(P.x + 8, -1, 4, -0.5, 0.8, 170); k.puff(P.x + 8, -26, i & 1); k.scar(P.x - 4, 10, 1); q.o += 0.008; if (i % 4 === 0) k.sfx('clash_s', 0.5 + i * 0.03, 0.5); yield 0.055; }      // your heels draw two lines in the ground
      k.halt(V); k.play(V, 'sway', 0.2, 0, 1); k.play(P, 'bigboot', 0.12, 1, 2); q.oy = 28; q.ox = -7; k.sfx('hit', 0.8, 0.9); tap(S, V, V.x - 8, -26, 1); eye(S, 2, V.x - 14, 12); yield 0.08; yield* heave(S, q, 0.38, 0.24, -1); k.play(V, 'stagger', 0.2, 0, 1); yield 0.06; yield* heave(S, q, 0.66, 0.26, -1); q.shake = 1.5; k.play(V, 'hit', 0.1, 1, 1); yield 0.12;
      yield* tear(S, sc, q, left, -1); if (!left) return; P.airborne = false; fly(S, P, -1, 14, 20, 0.34, 'flung', 'land'); P.flip = false; falls(S, 1, 14); eye(S, 1.5, (P.x + V.x) / 2, 7); yield 0.24; lies(S); yield 0.12;
    },
    // F: past him, and it with you. It does not want to come, so you run round him until it does
    F: function* (S, sc, left) {
      var k = S.kit, P = S.P, V = S.V, q, a = 0, x, lap = 0, from = P.x < V.x ? -1 : 1; k.play(V, 'kneel', 0.2); V.flip = from < 0; eye(S, 1.5, V.x, 9); S.st.top = 'p'; k.play(P, 'sprint'); P.flip = from > 0; P.trail = 0.3; k.sfx('dash', 1.1, 1); k.go(P, V.x - from * 12, M.min(0.26, M.abs(P.x - V.x) / 260 + 0.06), k.eIn); yield M.min(0.26, M.abs(P.x - V.x) / 260 + 0.06);
      q = grip(S, sc, { rx: -from * 6, ry: -26, ux: -from * 0.95, uy: -0.3, ox: -from * 5, oy: 34 }); q.hold = true; k.halt(P); k.play(P, 'wristheld', 0.1, 0, 1); k.sfx('clang', 0.6, 1); k.hold(0.07); eye(S, 2, V.x - from * 12, 14); k.play(V, 'crouchland', 0.2, 0, 1); yield* heave(S, q, 0.14, 0.12, -from); yield 0.06;      // it stops you as a wall would
      k.play(P, 'hurl', 0.24, 0, 2); k.go(V, V.x - from * 12, 0.26, k.eIO); yield* heave(S, q, 0.3, 0.24, -from); eye(S, 1.5, V.x, 8); k.play(V, 'whirl'); k.play(P, 'sprint'); x = V.x; q.oy = 40; k.halt(V);
      yield* run(0.8, function (u) { a = u * u * PI * 5; var c = M.cos(a) * -from; q.rx = c * 6; q.ux = c * 0.96; q.uy = -0.28; q.ox = c * 5; q.o = 0.24 + 0.4 * u; q.shake = u; V.flip = c > 0; P.flip = M.sin(a) * -from > 0; S.st.top = M.sin(a) >= 0 ? 'p' : 'r'; if (M.floor(a / PI) > lap) { lap = M.floor(a / PI); k.sfx('whoosh_f', 0.6 + lap * 0.14, 0.8); k.sfx('clash_s', 0.4 + lap * 0.08, 0.6); k.puff(x - 34, -70, true); k.puff(x + 34, 70, true); k.shake(1.5 + lap); k.blood(V.x + q.rx, V.y - 26, 4, c > 0 ? 0 : PI); } });      // round, and round, and he with you
      q.ux = -0.96; q.rx = -6; q.ox = -5; P.flip = true; V.flip = false; S.st.top = 'p'; yield* tear(S, sc, q, left, -1); if (!left) return; P.y = 0; P.airborne = false; k.play(P, 'skid'); P.flip = false; P.skid = 0.5; P.trail = 0.2; k.go(P, V.x - 50, 0.4, k.eOut); k.play(V, 'spin', 0.2); k.go(V, V.x + 20, 0.34, k.eOut); eye(S, 1.5, x - 16, 7); yield 0.2; V.flip = true; k.play(V, 'slam', 0.3, 1, 4); lies(S); yield 0.22;
    }
  };
  R.HuntMoves.pull = function* (S, sc, b, left) {
    var k = S.kit, P = S.P, V = S.V; R.HuntMoves.free(S); T.clean(S); S.busy = true; P.free = V.free = true; k.halt(P); k.halt(V); P.y = V.y = 0; P.airborne = V.airborne = false; P.land = V.land = ''; S.held = false; S.n = (S.n || 0) + 1; S.w = 9;
    try {
      yield* (PULL[b] || PULL.S)(S, sc, left);
      if (left) { yield 0.06; sc.shed(); k.sfx('clang', 0.8, 0.8); k.shake(2); P.y = 0; P.airborne = false; k.play(P, 'crouchland', 0.2, 2, 3); yield 0.16; k.play(V, 'getup7', 0.4, 0, 4); V.down = false; yield 0.34; }      // he is on his hands. Then he is not
      else { sc.shed(); yield* lastOne(S, sc); }
    } finally { b = left ? null : S.stands; T.clean(S); S.stands = null; if (b) mark(S, b.life, b.fn).at = b.at; k.halt(P); k.halt(V); P.y = V.y = 0; P.airborne = V.airborne = false; P.land = V.land = ''; }
    yield* R.HuntMoves.done(S, left ? undefined : false);
  };

  ['h_road', 'h_city', 'h_dark'].forEach(function (n) { T.addTo(n); });
})(globalThis.RIVAL = globalThis.RIVAL || {});
