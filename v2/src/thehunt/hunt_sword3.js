// SHOW ME MY RIVAL 2.0 - the Hunt with swords in hand, what came later (means: hunt_sword.js, the first half of your blows: hunt_sword2.js):
//   T.shrug   a blow of yours lands and does nothing to him. Ten answers, none twice on a stage; about a second; every time he is nearer to you afterwards
//   T.PULL    a second way for each of the three pulls; T.pull chooses   T.LAST  how the last sword of a stage comes out, three ways; T.lastOne chooses   T.close  the hand on the hilt, near
//   and one more phrase for every cell in which a sword can be won
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, INK = Q.night[0], G1 = Q.steel[0], G2 = Q.stone[4], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var U = R.HuntEnd7.pen, clamp = U.clamp, mix = U.mix, noise = U.noise, box = U.box, bar = U.bar, disc = U.disc;
  var T = R.HuntSword, H = T.kit, add = T.add, eye = H.eye, run = H.run, mark = H.mark, star = H.star, broken = H.broken, page = H.page, man = H.man, bold = H.bold, scratch = H.scratch, step = H.step, fly = H.fly, blot = H.blot, lands = T.lands, both = T.both, B = T.pk;

  // ---------------------------------------------------------------- which one now: not one that this stage has seen, then the one seen longest ago
  var SEEN = {}, tick = 0;
  function saw(S, id) { var u = S.saw || (S.saw = {}); u[id] = (u[id] || 0) + 1; SEEN[id] = ++tick; }
  // S.want: names that are to be played, for looking at one of them (a tool sets it)
  function choose(S, ids, cost) { var u = S.saw || {}, b = null, bw = 1e9, i, w; for (i = 0; i < ids.length; i++) { if (S.want && S.want.indexOf(ids[i]) >= 0) { b = ids[i]; break; } w = (u[ids[i]] || 0) * 1e6 + (SEEN[ids[i]] || 0) * 10 + (cost ? cost(ids[i]) : 0) + M.random(); if (w < bw) { bw = w; b = ids[i]; } } saw(S, b); return b; }
  T.seen = saw;

  // ================================================================ NOTHING HAPPENS TO HIM
  var SHR = {};
  T.shrug = function* (c, A, L, S, x, y) {
    var k = S.kit, f = A.x <= L.x ? 1 : -1, id = choose(S, Object.keys(SHR));      // f: 1, you are on his left
    c.fire(); k.halt(L); k.halt(A); A.trail = 0; L.y = 0; L.airborne = false; if (A.y < 0) { k.lift(A, 0, 0.1, k.eIn); A.land = ''; } S.st.top = 'p'; L.flip = f > 0; T.knock(S, x, y); k.hold(0.12); press(S);
    var r = R.Scenes.hfight && R.Scenes.hfight.last, n = r && r.back > 0 ? r.back : 0; if (n) yield* STOP[choose(S, Object.keys(STOP))](S, k, A, L, f, n);
    yield* SHR[id](S, k, A, L, f, x, y);
  };
  // The blow has STOPPED him (res.back > 0): his next one was already up, and it comes to nothing; n red marks, the steps he had wound up, fall off it (H.marks, hunt_hands4.js).
  // His step breaks off, he goes back a little, and he is angrier for it. Then comes one of the ten answers. No pain
  function drop(S, k, V, f, n, x, y) { V.flip = f > 0; k.halt(V); mark(S, 1.05, function (g, X, Y, u, t) { R.HuntHands.marks(g, X, Y, n, x, y, f, t); }); k.sfx('guard_break', 1.3, 0.8); k.shake(3); }
  function rage(k) { k.sfx('hunt_breath', 0.6, 1, { near: 3 }); k.sfx('stone', 0.6, 0.8); }
  var STOP = {
    // the blade is over his shoulder; it goes past everything into the ground, and he has to tear it out again
    'stop:blade': function* (S, k, P, V, f, n) {
      k.pose(V, 'overback', 1); drop(S, k, V, f, n, V.x + f * 8, -66); eye(S, 1.5, V.x - f * 10, 14); yield 0.1; k.play(V, 'land', 0.1, 0, 1); k.go(V, V.x + f * 12, 0.12, k.eOut); k.sfx('whoosh_s', 0.7, 0.9); yield 0.1; broken(S, V.x - f * 26, 26, 16); star(S, V.x - f * 26, -3, 20); k.shake(5); k.sfx('clang', 0.5, 1); k.sfx('land', 0.6, 1); back(S, k, P, f, 14, 0.2); yield 0.22;
      k.play(V, 'sinking', 0.16, 0, 1); k.shake(2); yield 0.1; k.play(V, 'rise', 0.14, 2, 3); rage(k); broken(S, V.x - f * 26, 18, 24); k.sfx('draw', 0.6, 1); k.go(V, V.x - f * 10, 0.14, k.eOut); yield 0.16;
    },
    // his foot was in the air. It goes back down behind him, and the other after it
    'stop:step': function* (S, k, P, V, f, n) {
      var i; k.pose(V, 'knee', 0); drop(S, k, V, f, n, V.x - f * 14, -50); eye(S, 1.5, V.x, 14); yield 0.09; for (i = 0; i < 2; i++) { k.play(V, 'stagger', 0.13, i, i + 1); k.go(V, V.x + f * 12, 0.12, k.eOut); yield 0.12; step(S, V, 1); k.puff(V.x + f * 8, f * 60, true); broken(S, V.x + f * 8, 14, 9); } back(S, k, P, f, 10, 0.16);
      k.play(V, 'crouchland', 0.12, 3, 4); rage(k); yield 0.18; k.play(V, 'sprint'); k.go(V, V.x - f * 20, 0.14, k.eIn); V.trail = 0.2; k.sfx('dash', 0.6, 1); yield 0.14; step(S, V, 1);
    },
    // your blow sits on his arm, and the arm takes him round with it. He finishes the turn, since he is turning
    'stop:round': function* (S, k, P, V, f, n) {
      k.pose(V, 'tell_S', 2); drop(S, k, V, f, n, V.x + f * 4, -68); eye(S, 1.5, V.x, 14); yield 0.09; k.play(V, 'turnaway', 0.1, 0, 3); V.flip = f < 0; k.go(V, V.x + f * 16, 0.18, k.eOut); V.skid = 0.18; k.sfx('whoosh_s', 0.6, 1); back(S, k, P, f, 18, 0.2); yield 0.2; k.sfx('hunt_silence', 1, 0.8); yield 0.1;
      V.flip = f > 0; k.play(V, 'spin', 0.2); k.sfx('whoosh_s', 0.5, 1); rage(k); k.line(V.x - f * 6, -20, V.x - f * 62, -14, 3, 0.16, 23); yield 0.12; broken(S, V.x - f * 34, 22, 12); k.shake(4); step(S, V, 1); yield 0.1;
    }
  };
  // The way back after it: he does not go back. You do. (Once; the next turn begins from there.)
  function press(S) {
    var old = S.settle; S.settle = function* () {
      S.settle = old; var k = S.kit, P = S.P, V = S.V, n = 58, lo = S.mid - 66, hi = S.mid + 4, far = P.x > V.x - 12, a = clamp(far ? V.x - n : M.min(P.x, V.x - n), lo, hi), b = a + n; k.halt(P); k.halt(V); P.y = V.y = 0;
      if (far) { k.play(P, 'slide', 0.32, 0, 4); P.flip = true; P.trail = 0.2; k.sfx('dash', 1.1, 0.7); } else { k.play(P, 'skid'); P.flip = P.x < a - 4; } k.go(P, a, 0.28, k.eOut); P.skid = 0.28;
      k.play(V, 'stalk'); V.flip = true; k.go(V, b, 0.3, k.eLin); step(S, V, 1); yield 0.3; P.flip = false; k.play(P, 'idle', 0.14); k.play(V, 'idle', 0.18);
    };
  }
  // so far apart, and it is he who comes
  function reach(S, k, P, V, f, gap, sec) { if ((V.x - P.x) * f > gap) k.go(V, P.x + f * gap, sec, k.eOut); else k.go(P, V.x - f * gap, sec, k.eOut); }
  function back(S, k, P, f, far, sec, clip) { k.halt(P); P.y = 0; k.play(P, clip || 'skid'); P.flip = f < 0; k.go(P, P.x - f * far, sec, k.eOut); P.skid = sec; }

  // Your sword breaks on him. There are others in the ground, thousands: he lets you have one
  SHR.breaks = function* (S, k, P, V, f, x, y) {
    var s = S.n * 17, on = true, gx, at = S.st.clock; S.empty = true; k.sfx('guard_break', 1.2, 1); k.sfx('clang', 1.3, 1); star(S, x, y, 34); k.shake(4); k.play(P, 'pushed', 0.16, 1, 3); eye(S, 2, x - f * 12, 14);
    mark(S, 1.1, function (g, X, Y, u, t) { var i, a, px, py, l, c1, s1; for (i = 0; i < 9; i++) { a = (noise(s + i) - 0.5) * 2.6 - PI / 2; l = 4 + noise(s + i * 3) * 6; px = x + M.cos(a) * (70 + 90 * noise(i + s)) * t - f * 26 * t; py = M.min(-1, y + M.sin(a) * 120 * noise(i * 5 + s) * t + 250 * t * t); a += py > -2 ? 0 : t * (9 + i * 3) * (i & 1 ? 1 : -1); c1 = M.cos(a) * l; s1 = M.sin(a) * l * (py > -2 ? 0.2 : 1); bar(g, INK, X(px - c1), Y(py - s1), X(px + c1), Y(py + s1), 5); bar(g, WHITE, X(px - c1 * 0.9), Y(py - s1 * 0.9), X(px + c1 * 0.9), Y(py + s1 * 0.9), 2.5); } });
    yield 0.24; k.play(V, 'stalk'); k.go(V, P.x + f * 24, 0.24, k.eLin); step(S, V, 1); gx = P.x - f * 40; mark(S, 2, function (g, X, Y) { if (on) H.sword(g, X(gx - f * 5), Y(-32), PI / 2 - f * 0.18, 0.25); }); yield 0.14;
    eye(S, 1.5, P.x - f * 10, 9); k.play(P, 'flip', 0.24, 1, 5); P.trail = 0.2; k.hop(P, gx + f * 10, 13, 0.24); P.land = 'low'; yield 0.25; on = false; S.empty = false; k.sfx('draw', 1, 1); star(S, gx, -4, 12); k.puff(gx, -f * 20, true); k.cut(P, 'low', 0.04); yield 0.14;
  };
  // Two fingers. Then he bends down to see what is at the other end of it
  SHR.fingers = function* (S, k, P, V, f) {
    var W; reach(S, k, P, V, f, 50, 0.06); k.cut(V, 'catch', 0.06); P.flip = f < 0; k.pose(P, 'press', 2); k.sfx('clank', 1.2, 0.9); yield 0.1; k.halt(P); k.halt(V); star(S, V.x - f * 22, -36, 12); k.sfx('hunt_silence', 1, 0.8); yield 0.08;
    W = page(S, { x: -f * 6, y: -38, z: 2.1, at: 0.5, p: { a: P, x: -f * 27, y: 0, f: f < 0 }, v: { a: V, x: f * 24, y: 0, t: 0, f: f > 0 } }); k.pose(V, 'catch', 2); k.sfx('hunt_breath', 0.7, 1, { near: 3 });
    yield* run(0.44, function (u) { var e = k.eIO(M.min(1, u * 1.25)); W.v.t = -f * 0.62 * e; W.v.x = f * (24 - 14 * e); W.v.y = -7 * e; W.z = 2.1 + 1.1 * e; W.x = -f * 6 - f * 5 * e; W.y = -38 - 2 * e; if (u > 0.3) W.p.y = 0; if (u > 0.35 && P.clip !== 'sway') { k.play(P, 'sway', 0.2, 1, 2); k.sfx('crack', 0.9, 0.7); } W.p.x = -f * (27 + 5 * e); });
    S.st.wild = null; V.x = V.px = P.x + f * 40; k.cut(V, 'pushaside', 0.05); yield 0.05; k.sfx('whoosh_f', 0.8, 0.8); k.play(P, 'flung'); P.flip = f > 0; P.flip = f < 0; k.hop(P, P.x - f * 26, 9, 0.22); P.land = 'land'; yield 0.22;
  };
  // He does not turn round. He bends over backwards until his face hangs before yours, the wrong way up, and so he comes
  SHR.backwards = function* (S, k, P, V, f) {
    var i; V.flip = f < 0; k.play(V, 'stand', 0.05); reach(S, k, P, V, f, 44, 0.08); eye(S, 2, V.x - f * 18, 12); k.sfx('hunt_silence', 1, 0.8); yield 0.14; k.play(V, 'bentback', 0.16, 0, 1); k.sfx('crack', 0.6, 1); yield 0.1; k.sfx('crack', 0.8, 1); k.shake(1.5); k.play(P, 'sway', 0.2, 1, 2); yield 0.13;
    for (i = 0; i < 4; i++) { k.pose(V, 'bentback', i & 1 ? 3 : 1); V.x = V.px = V.x - f * 8; k.sfx('hunt_step', 1.2 + i * 0.1, 0.9, { near: 3 }); k.puff(V.x, f * 14, false); if (i === 1) back(S, k, P, f, 22, 0.26); yield 0.08; }
    V.flip = f > 0; k.play(V, 'rise', 0.14, 2, 3); yield 0.05;
  };
  // He takes the blow and goes on walking. You are on the end of it
  SHR.walks = function* (S, k, P, V, f) {
    var i, g0, s; k.play(V, 'stalk'); k.play(P, 'lock'); P.flip = f < 0; g0 = f * clamp(M.abs(P.x - V.x), 26, 34); eye(S, 1.5, V.x - f * 30, 7); k.go(V, V.x - f * 54, 0.6, k.eLin); S.st.top = 'p'; s = V.x;
    for (i = 0; i < 10; i++) { if (i % 4 === 0) { step(S, V, 1); k.shake(2); } P.x = P.px = P.x + (V.x - g0 - P.x) * (i ? 1 : 0.5); if (i & 1) { k.spark(P.x - f * 7, -1, 5, f > 0 ? PI + 0.5 : -0.5, 0.7, 170); k.puff(P.x - f * 6, -f * 30, true); k.scar(P.x - 5, 10, f); } if (i % 3 === 0) k.sfx('clash_s', 0.5 + i * 0.04, 0.5); yield 0.055; }
    k.play(P, 'pushed', 0.16, 2, 3);
  };
  // his face, as large as the picture, and your blade across his neck. It turns to you
  SHR.stare = function* (S, k, P, V, f) {
    var st = S.st, t = 0, dir = -f, s = S.n * 7; k.sfx('hunt_breath', 0.7, 1, { near: 2 }); k.play(V, 'stand', 0.05); yield 0.08;
    st.wild = function (g, h) {
      var cy = M.round(h * 0.5), z = 6 + 1.6 * t, i, a, y0 = cy + 50 * z, late = t > 0.35; g.save(); g.imageSmoothingEnabled = false; R.HuntSheets.page(g, 'low'); R.HuntSheets.tile(g, 'smoke', s * 9 + t * 40, 0); for (i = 0; i < 26; i += 3) { a = noise(s + i) * h; scratch(g, i % 6 ? G1 : DARK, -5, a, 185, a + (noise(s + i * 3) - 0.5) * 40, 1 + (i % 3), s + i); }
      man(g, S, V, 90 + (late ? -dir * 14 : dir * 26), y0, z, 0, late ? dir < 0 : dir > 0, WHITE, null);      // first he looks away from you
      i = cy + 62 + (late ? 2 : 0); a = dir > 0 ? 185 : -5; bar(g, INK, a, i + 30, 90 - dir * 10, i, 22); bar(g, WHITE, a, i + 30, 90 - dir * 10, i, 15); bar(g, G2, a, i + 36, 90 - dir * 10, i + 5, 4); g.restore(); return true;
    };
    yield* run(0.5, function (u) { if (t <= 0.35 && u > 0.35) k.sfx('crack', 1.1, 0.5); t = u; }); st.wild = null; V.x = V.px = P.x + f * 30; eye(S, 1.5, V.x - f * 20, 14); back(S, k, P, f, 32, 0.24); yield 0.2;
  };
  // He was bent. Now he stands up. He goes on standing up
  SHR.tall = function* (S, k, P, V, f) {
    var W, n = 0; k.play(V, 'stand', 0.05); k.pose(P, 'lock', 1); P.flip = f < 0; W = page(S, { x: 0, y: -28, z: 1.7, at: 0.6, p: { a: P, x: -f * 20, y: 0, f: f < 0 }, v: { a: V, x: f * 12, y: 0, z: 0.85, f: f > 0 } }); k.sfx('hunt_silence', 1, 0.7);
    yield* run(0.72, function (u) { var j = M.min(2, M.floor(u * 3.3)), e = M.min(1, (u * 3.3 - j) * 3), z = 0.85 + (j + e) * 0.62; W.v.z = z; W.v.x = f * (12 + 13 * (z - 0.85)); W.x = f * 11 * (z - 0.85); W.y = -28 - 10 * (z - 0.85); W.z = 1.7 - 0.12 * (z - 0.85); if (j + 1 > n) { n = j + 1; k.sfx('crack', 0.8 - j * 0.16, 1); k.sfx('hunt_step', 0.8 - j * 0.1, 1, { near: 1 + j }); W.sh = 2 + j * 2; if (j === 1) k.play(P, 'sway', 0.24, 1, 2); } });
    S.st.wild = null; V.x = V.px = P.x + f * 30; H.cutTo(S, 1.5, V.x - f * 22); back(S, k, P, f, 28, 0.24); yield 0.18;
  };
  // His foot on your blade. You pull at it. He waits, bent over you, until you have understood
  SHR.foot = function* (S, k, P, V, f) {
    var i; reach(S, k, P, V, f, 34, 0.08); k.play(P, 'low', 0.08, 1, 1); P.flip = f < 0; k.play(V, 'knee', 0.1, 0, 1); yield 0.1; k.play(V, 'land', 0.12, 0, 1); broken(S, V.x - f * 14, 20, 10); k.shake(4); k.kick(0, 4); k.sfx('land', 0.6, 1); k.sfx('clang', 0.6, 0.9); eye(S, 2, (P.x + V.x) / 2, 13); S.st.top = 'p'; yield 0.1; k.play(V, 'sinking', 0.34, 0, 2);
    for (i = 0; i < 3; i++) { P.hurt = 0.05; k.go(P, P.x - f * 4, 0.05); k.spark(P.x + f * 16, -2, 4, -PI / 2, 1.6, 120); k.sfx('clash_s', 0.7 + i * 0.12, 0.5); yield 0.06; k.go(P, P.x + f * 4, 0.05); yield 0.06; }
    k.play(V, 'stalk'); k.sfx('whoosh_s', 1.2, 0.7); eye(S, 1.5, V.x - f * 26, 9); k.play(P, 'undone', 0.2, 0, 2); P.flip = f < 0; k.hop(P, P.x - f * 30, 10, 0.22); P.land = 'land'; yield 0.22;
  };
  // It goes in. He looks at it, and walks up along it, to you
  SHR.skewer = function* (S, k, P, V, f) {
    var on = true, g, i; S.st.top = 'r'; reach(S, k, P, V, f, 42, 0.05); k.pose(P, 'thrust', 2); P.flip = f < 0; k.play(V, 'stand', 0.05); yield 0.06; k.halt(P);
    mark(S, 2, function (g, X, Y) { if (!on) return; var o = clamp(47 - (V.x - P.x) * f, 0, 40), a = V.x + f * 7, y = P.y - 25; if (o < 2) return; bar(g, INK, X(a), Y(y), X(a + f * (o + 2)), Y(y), 6); bar(g, WHITE, X(a), Y(y), X(a + f * o), Y(y), 3); }); eye(S, 2, V.x - f * 14, 12); k.sfx('hunt_silence', 1, 0.8); yield 0.12; k.play(V, 'stalk');
    for (i = 0; i < 3; i++) { k.go(V, V.x - f * 9, 0.13, k.eOut); k.sfx('hunt_step', 1, 1, { near: 3 }); k.sfx('clash_s', 0.4 + i * 0.05, 0.7); k.shake(1.2); P.hurt = 0.05; yield 0.15; } k.play(V, 'stand', 0.05); k.sfx('hunt_breath', 0.6, 1, { near: 3 }); yield 0.1;
    on = false; k.sfx('yank', 1, 0.8); S.st.top = 'p'; eye(S, 1.5, V.x - f * 24, 9); back(S, k, P, f, 32, 0.24, 'pushed'); yield 0.16;
  };
  // By the hood, and put away
  SHR.hood = function* (S, k, P, V, f) {
    var to; reach(S, k, P, V, f, 24, 0.08); k.cut(V, 'catch', 0.08); yield 0.1; k.sfx('clank', 0.6, 0.8); eye(S, 2, V.x - f * 8, 13); k.play(P, 'dangle'); k.go(P, V.x - f * 18, 0.08); k.lift(P, -22, 0.16, k.eIO); yield 0.3;      // you hang there, and he considers it
    V.flip = true; k.play(V, 'hurl', 0.2, 1, 4); yield 0.06; k.sfx('whoosh_f', 0.7, 0.9); eye(S, 1.5, V.x - 26, 9); k.halt(P); to = V.x - 60; k.play(P, 'flung'); P.flip = false; P.trail = 0.3; k.hop(P, to, f > 0 ? 6 : 34, f > 0 ? 0.24 : 0.32); P.land = 'crouchland'; yield f > 0 ? 0.25 : 0.33;
  };
  // He gives it back to you. It stops a hair from your neck. The ground behind you did not have that luck
  SHR.mercy = function* (S, k, P, V, f) {
    var i; reach(S, k, P, V, f, 40, 0.08); P.flip = f < 0; k.cut(V, 'strike', 0.1); k.sfx('whoosh_s', 0.5, 1); yield 0.1; k.play(P, 'sway', 0.1, 1, 1); S.st.top = 'p'; k.hold(0.16); k.sfx('silence', 1, 0.8); eye(S, 1.5, P.x - f * 6, 9); yield 0.03;
    k.line(P.x - f * 8, -30, P.x - f * 120, -4, 4, 0.2, 23); k.sfx('cut_big', 0.5, 0.8); for (i = 0; i < 3; i++) { broken(S, P.x - f * (30 + i * 26), 16, 18 + i * 9); k.shake(3 + i); k.sfx('stone', 0.7 - i * 0.1, 1); yield 0.07; } k.sfx('hunt_heart', 1, 1); yield 0.14;
    k.play(V, 'regard', 0.24, 1, 2); back(S, k, P, f, 20, 0.26); yield 0.2;
  };

  // ================================================================ THE HAND ON THE HILT: near, you in front, nothing of him over it. The sword goes from where it is to `to`
  T.close = function* (S, q, to, sec) {
    var st = S.st, k = S.kit, P = S.P, V = S.V, a = q.o, s = S.n * 7, z = 2.9, b = H.look().b, line = b === INK ? WHITE : b === RED ? WHITE : INK, t = 0, n = 0; q.shake = 0; yield 0.017;
    st.wild = function (g, h) {
      var l = 13 + 39 * q.o, hx = V.x + q.rx + q.ux * l, hy = V.y + q.ry + q.uy * l, px = hx + (q.ux < 0 ? -1 : 1) * (M.abs(q.ux) > 0.5 ? 17 : 12), mx = (V.x + q.rx + px) / 2, my = (V.y + q.ry + hy) / 2 - 2, j = (M.floor(st.clock * 40) & 1 ? 1 : -1) * (1 - t) * 1.2, X = function (x) { return 90 + (x - mx) * z + j; }, Y = function (y) { return h * 0.5 + (y - my) * z; }, i, v;
      g.save(); g.imageSmoothingEnabled = false; box(g, b, 0, 0, 180, h); for (i = 0; i < 18; i++) { v = noise(s + i) * h; scratch(g, i % 5 ? (b === PAPER ? Q.bone[3] : b === RED ? DARK : G1) : line, -5, v, 185, v + (noise(s + i * 3) - 0.5) * 60, 1 + i % 3, s + i); } if (Y(0) < h) { box(g, b === PAPER ? INK : b === RED ? INK : G1, 0, Y(0), 180, h); }
      bold(g, S, V, X(V.x), Y(V.y), z, b === PAPER ? RED : WHITE, null); bold(g, S, P, X(px), Y(P.y), z, b === PAPER ? RED : WHITE, null);
      var L = function (u, v) { return [X(hx - q.ux * u + q.uy * v), Y(hy - q.uy * u - q.ux * v)]; }, ln = function (c, a, b, w) { bar(g, c, a[0], a[1], b[0], b[1], w * z); }, sh = [X(px - (px - hx) * 0.45), Y(P.y - 25)];
      ln(INK, L(12, 0), L(l + 1, 0), 7); ln(WHITE, L(12, 0), L(l, 0), 4.4); ln(RED, L(mix(l, 13, 0.75), 1), L(l, 1), 1.6); ln(INK, L(12, -7), L(12, 7), 5); ln(WHITE, L(12, -6), L(12, 6), 2.6); ln(INK, L(-1, 0), L(12, 0), 4.6); ln(PAPER, L(0, 0), L(11, 0), 2.4);      // white steel, whatever stands behind it
      for (i = 0; i < 2; i++) { v = L(2 + i * 5, 0); bar(g, line, sh[0], sh[1], v[0], v[1], 5.6 * z); bar(g, INK, sh[0], sh[1], v[0], v[1], 4.2 * z); } for (i = 0; i < 2; i++) { v = L(2 + i * 5, 0); box(g, INK, v[0] - 8, v[1] - 9, 16, 17); box(g, i ? PAPER : WHITE, v[0] - 5, v[1] - 6, 11, 11); box(g, INK, v[0] - 5, v[1] - 1, 11, 1); }      // your arms, your fists
      g.restore(); return true;
    };
    k.sfx('clash_s', 0.4, 0.9); yield* run(sec, function (u) { t = u; q.o = mix(a, to, u * u * (3 - 2 * u)); if (M.floor(u * 5) > n) { n = M.floor(u * 5); k.sfx('tick', 0.5 + to * 0.4, 0.8); R.HuntMoves.buzz(8); } }); st.wild = null; V.hurt = 0.14; k.shake(3); k.sfx('guard_break', 0.6 + to * 0.4, 0.8); k.blood(V.x + q.rx, V.y + q.ry, 8, M.atan2(q.uy, q.ux));
  };

  // ================================================================ three more ways to pull
  var P2 = {
    // S: over him, by the hilt. He gets rid of you as a horse does: straight up. At the top of it you let go of everything but the sword
    S: function* (S, sc, left) {
      var k = S.kit, P = S.P, V = S.V, q; k.play(V, 'crouchland', 0.2, 1, 3); V.flip = true; eye(S, 1.5, V.x, 9); if (P.x < V.x) { k.play(P, 'sprint'); P.flip = false; P.trail = 0.3; if (V.x - P.x > 40) { k.go(P, V.x - 34, 0.14, k.eIn); yield 0.14; } k.play(P, 'flip', 0.26, 1, 5); k.sfx('leap', 1.2, 0.9); S.st.top = 'p'; k.hop(P, V.x + 26, 46, 0.28); P.land = 'land'; yield 0.29; }
      P.flip = true; q = B.grip(S, sc, { rx: 8, ry: -30, ux: 0.78, uy: -0.62, ox: 7, oy: 30 }); q.hold = true; P.airborne = true; k.halt(P); k.play(P, 'catch', 0.1, 1, 2); k.sfx('clang', 0.7, 0.9); k.hold(0.06); yield* T.close(S, q, 0.2, 0.4); eye(S, 1.5, V.x + 4, 9);
      k.play(V, 'leap', 0.12, 0, 1); k.shake(2); yield 0.14; k.play(V, 'air'); k.play(P, 'dangle'); V.trail = 0.5; broken(S, V.x, 40, 24); k.puff(V.x - 10, -80, true); k.puff(V.x + 10, 80, true); k.sfx('leap', 0.5, 1); k.sfx('door_burst', 0.7, 0.7); k.shake(6); eye(S, 1, V.x, 8); k.lift(V, -150, 0.34, k.eOut); yield 0.2; k.play(P, 'press', 0.14, 0, 0); q.oy = 24;
      yield* B.heave(S, q, 0.62, 0.16, 1); k.ts(0.35); yield 0.03; k.ts(1); yield* B.tear(S, sc, q, left, 1); k.play(V, 'undone', 0.3, 0, 2); k.lift(V, 0, 0.22, k.eIn); if (!left) { yield 0.2; k.halt(V); V.y = 0; k.play(V, 'crouchland', 0.1, 1, 1); broken(S, V.x, 40, 20); k.shake(6); return; }
      k.play(P, 'flip', 0.44, 1, 5); P.flip = false; P.trail = 0.3; k.hop(P, V.x - 54, 26, 0.46); P.land = 'land'; yield 0.21; k.halt(V); V.y = 0; V.airborne = false; V.flip = true; B.lies(S); k.shake(9); broken(S, V.x, 60, 30); eye(S, 1.5, V.x - 24, 7); yield 0.26;
    },
    // G: you hang from the end of it with all you weigh, and he bends, and bends. His face comes down to you the wrong way up. Then he stands up again
    G: function* (S, sc, left) {
      var k = S.kit, P = S.P, V = S.V, q; eye(S, 1.5, V.x - 16, 9); k.play(V, 'rise', 0.3, 0, 3); V.flip = false; S.st.top = 'p'; if (P.x > V.x - 20) { k.play(P, 'slide', 0.24, 1, 3); P.flip = true; k.go(P, V.x - 44, 0.22, k.eIO); yield 0.24; } else { k.play(P, 'dash'); P.trail = 0.2; k.go(P, V.x - 44, 0.14, k.eIn); k.sfx('dash'); yield 0.16; } P.flip = false;
      k.play(P, 'leap', 0.08, 1, 2); k.hop(P, V.x - 26, 12, 0.14, -16); k.sfx('leap', 1.2, 0.8); yield 0.14; q = B.grip(S, sc, { rx: -7, ry: -37, ux: -0.8, uy: -0.6, ox: -5, oy: 36 }); q.hold = true; P.airborne = true; k.halt(P); k.play(P, 'dangle'); k.sfx('clang', 0.7, 1); k.hold(0.06); k.shake(3); yield* T.close(S, q, 0.14, 0.36); eye(S, 2, V.x - 14, 12);
      k.play(V, 'bentback', 0.3, 0, 2); k.sfx('crack', 0.5, 1); yield* run(0.3, function (u) { var e = k.eIn(u); q.ry = mix(-37, -20, e); q.rx = mix(-7, -14, e); q.uy = mix(-0.6, 0.12, e); q.ux = -M.sqrt(1 - q.uy * q.uy); q.oy = mix(36, 24, e); }); broken(S, P.x, 16, 7); k.shake(3); k.sfx('land', 0.8, 0.8); k.play(P, 'graspwrist', 0.1, 1, 2); k.sfx('hunt_breath', 0.7, 1, { near: 3 }); yield 0.24;      // face to face
      yield* B.heave(S, q, 0.4, 0.18, -1); k.play(V, 'rise', 0.16, 1, 3); k.play(P, 'undone', 0.3, 0, 1); k.sfx('whoosh_f', 0.8, 1); eye(S, 1.5, V.x - 14, 10); yield* run(0.16, function (u) { q.ry = mix(-20, -38, u); q.rx = mix(-14, -6, u); q.uy = mix(0.12, -0.92, u); q.ux = -M.sqrt(1 - q.uy * q.uy); q.oy = mix(24, 6, u); }); k.shake(2); yield 0.07;      // up you go
      k.play(P, 'bigboot', 0.12, 1, 2); k.play(V, 'bentback', 0.2, 0, 1); k.sfx('whoosh_f', 0.6, 1); yield* run(0.18, function (u) { var e = u * u; q.ry = mix(-38, -20, e); q.rx = mix(-6, -14, e); q.uy = mix(-0.92, 0.05, e); q.ux = -M.sqrt(1 - q.uy * q.uy); q.oy = mix(6, 22, e); q.o = mix(0.4, 0.72, e); });
      yield* B.tear(S, sc, q, left, -1); P.airborne = false; P.y = 0; k.play(P, 'slide', 0.4, 1, 3); P.flip = false; k.go(P, V.x - 66, 0.36, k.eOut); P.skid = 0.36; k.puff(P.x, -60, true); if (!left) return; k.play(V, 'rise', 0.12, 2, 3); eye(S, 1.5, V.x - 24, 8); yield 0.14; B.falls(S, 1, 10); yield 0.24; B.lies(S); yield 0.1;
    },
    // F: he turns to where you were. You are behind him again. When he has stopped looking, it comes out by itself, inch by inch, and nobody makes a sound
    F: function* (S, sc, left) {
      var k = S.kit, P = S.P, V = S.V, q, i, s = P.x < V.x ? -1 : 1; k.play(V, 'rise', 0.24, 0, 3); V.flip = s < 0; eye(S, 1.5, V.x, 9); yield 0.16;
      for (i = 0; i < 3; i++) { k.hole(P, blot(), 0.16); k.sfx('whoosh_f', 1.2 + i * 0.15, 0.7); S.st.top = 'p'; s = -s; k.play(P, 'dash', 0.1); P.x = P.px = V.x - s * 16; P.flip = s < 0; P.trail = 0.1; k.go(P, V.x + s * 30, 0.07, k.eOut); yield 0.08; k.play(P, 'crouchland', 0.1, 2, 3); P.flip = s > 0; yield 0.1 - i * 0.02; if (i < 2) { k.play(V, i ? 'slash2' : 'stand', 0.14, 1, 3); V.flip = s < 0; step(S, V, 1); k.sfx('whoosh_s', 0.8, 0.7); yield 0.1 - i * 0.03; } }
      k.play(V, 'stand', 0.05); V.flip = s > 0; k.sfx('hunt_silence', 1, 1); q = B.grip(S, sc, { rx: s * 5, ry: -29, ux: s * 0.99, uy: -0.1, ox: s * 11, oy: 34 }); yield 0.16; q.hold = true; k.play(P, 'graspwrist', 0.1, 1, 2); P.flip = s > 0; k.sfx('tick', 0.5, 1); eye(S, 2, V.x + s * 12, 12); yield 0.12; yield* T.close(S, q, 0.55, 0.85); k.play(V, 'sway', 0.12, 0, 1); V.flip = s < 0; q.rx = 0; k.sfx('crack', 0.7, 1); yield 0.1;      // now he has heard it
      yield* B.tear(S, sc, q, left, -s); P.airborne = false; P.y = 0; if (!left) return; k.play(P, 'flip', 0.4, 1, 5); P.trail = 0.3; if (s > 0) { P.flip = true; k.hop(P, V.x - 50, 52, 0.42); } else { P.flip = false; k.hop(P, V.x - 50, 14, 0.36); } P.land = 'land'; k.play(V, 'spin', 0.2); eye(S, 1.5, V.x - 22, 8); yield 0.24; V.flip = true; k.play(V, 'slam', 0.3, 1, 4); B.lies(S); yield 0.2;
    }
  };
  // The kind you have won with has two ways of its own; if this stage has seen both, one of another kind is better than the same again
  T.pull = function (S, b) { var id = choose(S, ['pull:S1', 'pull:S2', 'pull:G1', 'pull:G2', 'pull:F1', 'pull:F2'], function (i) { return (i.charAt(5) === b ? 0 : 1e5) + (i.charAt(6) === '2' ? 2 : 0); }); return (id.charAt(6) === '2' ? P2 : T.PULL)[id.charAt(5)]; };

  // ================================================================ the last sword of a stage
  // It has no end. You run with the hilt, and there is still blade in him; the town goes by, and there is still blade in him
  T.LAST.long = function* (S) {
    var k = S.kit, P = S.P, V = S.V, t = 0, tip = 0, W, red = blot(), s = S.n * 3; k.play(V, 'bentback', 0.3, 0, 2); k.play(P, 'sprint'); S.empty = true; k.sfx('hunt_silence', 1, 1);
    W = page(S, { x: -14, y: -34, z: 1.7, at: 0.56, p: { a: P, x: -46, y: 0, f: true, hide: true }, v: { a: V, x: 0, y: 0, f: false }, over: function (g, X, Y, z) {
      var i, x0 = mix(-12, W.p.x - 44, tip), y0 = mix(-26, -21, tip), hx = W.p.x + 8, hy = -21, a = M.atan2(y0 - hy, x0 - hx), u, x; bar(g, WHITE, X(x0), Y(y0), X(hx + 13), Y(hy), M.max(3, 7 * z)); bar(g, INK, X(x0), Y(y0), X(hx + 13), Y(hy), M.max(2, 5 * z)); bar(g, WHITE, X(x0), Y(y0), X(hx + 13), Y(hy), M.max(1, 2.4 * z)); if (tip < 0.5) bar(g, red, X(x0), Y(y0), X(mix(x0, hx, 0.75)), Y(mix(y0, hy, 0.75)), M.max(1, 1.6 * z));
      for (i = 0; i < 40; i++) { u = i / 40; if (u > t * 1.2) break; x = -12 - u * (-W.p.x); x = -12 + (W.p.x + 20) * u; box(g, red, X(x), Y(M.min(-1, -24 + 260 * M.pow((t * 1.1 + noise(s + i)) % 0.4, 2))), 2 * z + 1, (4 + 8 * noise(i + s)) * z); box(g, red, X(x) - 3, Y(2 + noise(i) * 6), (6 + 9 * noise(i * 3)) * z, M.max(1, 2 * z)); }
      man(g, S, P, X(W.p.x), Y(0), z, 0, true, W.b === INK || H.look().b === INK || H.look().s === INK ? WHITE : INK, null); bar(g, WHITE, X(hx + 12), Y(hy - 6), X(hx + 12), Y(hy + 6), 4 * z); bar(g, INK, X(hx + 12), Y(hy - 5), X(hx + 12), Y(hy + 5), 2.4 * z);
    } });
    W.sh = 8; k.sfx('thunder', 0.7, 0.9); k.sfx('yank', 0.5, 1); var n = 0; yield* run(1.05, function (u) { t = u; var e = M.pow(u, 1.35), a = k.eOut(M.min(1, u * 4)), o = u < 0.66 ? 0 : k.eOut((u - 0.66) / 0.34); W.p.x = -46 - 164 * e; W.x = mix(mix(-14, W.p.x + 34, a), W.p.x * 0.5, o); W.z = mix(1.7, 0.66, o);      // first only you and steel; then all of it
      if (M.floor(u * 9) > n) { n = M.floor(u * 9); k.sfx('step', 1.4 + u * 0.5, 0.8); k.sfx('clash_s', 0.4 + 0.6 * u, 0.6); W.sh = 2 + 3 * u; } });
    W.sh = 12; k.sfx('final_blow', 0.7, 0.8); k.sfx('draw', 0.4, 1); k.play(V, 'undone', 0.3, 1, 2); k.hold(0.12); k.play(P, 'slide', 0.3, 1, 3); yield* run(0.22, function (u) { tip = k.eOut(u); W.p.x -= 0.6; W.z = 0.66 + 0.06 * u; });      // there is its end
    S.empty = false; yield* B.stands(S);
  };
  // You go up with it, and there is only one thing up there to cut
  T.LAST.sun = function* (S) {
    var k = S.kit, P = S.P, V = S.V, t = 0, cut = -1, W, C = H.look(), red = blot(), s = S.n * 5, SY = -300, r = 84; k.play(V, 'bentback', 0.3, 0, 2); k.play(P, 'spin', 0.3); k.sfx('hunt_silence', 1, 1);
    W = page(S, { x: 0, y: -40, z: 1.6, at: 0.56, nosun: true, p: { a: P, x: -14, y: -60, t: 0, f: false }, v: { a: V, x: 0, y: 0, f: true }, more: function (g, X, Y, z) {
      var i, j, o = cut < 0 ? 0 : 50 * k.eOut(M.min(1, cut * 2)), dr = cut < 0 ? 0 : 150 * M.max(0, cut - 0.25) * M.max(0, cut - 0.25), a = -0.42, ca = M.cos(a), sa = M.sin(a);
      if (cut < 0) { disc(g, RED, X(10), Y(SY), r * z + 5); disc(g, C.s, X(10), Y(SY), r * z); } else for (j = 0; j < 2; j++) { var q = j ? 1 : -1, cx = X(10 + ca * o * q * 0.5 - sa * q * o * 0.24), cy = Y(SY + sa * o * q * 0.5 + ca * q * o * 0.24 + dr * (j ? 1.6 : 0.5)), R0 = r * z, L = 260; g.save(); g.beginPath(); g.moveTo(cx - ca * L, cy - sa * L); g.lineTo(cx + ca * L, cy + sa * L); g.lineTo(cx + ca * L - sa * L * q, cy + sa * L + ca * L * q); g.lineTo(cx - ca * L - sa * L * q, cy - sa * L + ca * L * q); g.closePath(); g.clip(); disc(g, RED, cx, cy, R0 + 5); disc(g, C.s, cx, cy, R0); g.restore(); if (cut >= 0) bar(g, red, cx - ca * R0, cy - sa * R0, cx + ca * R0, cy + sa * R0, 4); }
      if (cut >= 0) for (i = 0; i < 46; i++) { var u = cut * 1.5 - noise(s + i) * 0.5, x = 10 + (noise(s + i * 3) - 0.5) * 2 * r, y = SY - (x - 10) * 0.42 + 420 * u * u; if (u > 0) bar(g, red, X(x), Y(M.min(0, y)), X(x), Y(M.min(0, y + 14 + 50 * u)), (1 + noise(i) * 3) * z); }
      bar(g, red, X(4), Y(-34), X(4 + 3 * (1 - t)), Y(M.max(-34 - 420 * t, -190)), M.max(0.5, 9 * z * (1 - t)));
    }, over: function (g, X, Y, z) { if (cut >= 0 && cut < 0.12) { bar(g, WHITE, X(-190), Y(SY + 86), X(200), Y(SY - 82), 9 * (1 - cut * 8)); } } });
    W.sh = 9; k.sfx('thunder', 0.7, 0.8); k.sfx('whoosh_f', 0.7, 1); yield* run(0.46, function (u) { t = u; var e = k.eOut(u); W.p.x = mix(-14, -50, u); W.p.y = mix(-60, SY - 10, e); W.p.t = -u * 12; W.y = mix(-40, SY + 40, e); W.z = 1.6 - 0.65 * e; }); W.p.t = 0; k.play(P, 'tell_S', 0.12, 1, 3); yield* run(0.12); k.cut(P, 'spincut', 0.06); yield* run(0.06);
    cut = 0; W.sh = 12; k.hold(0.16); k.sfx('cut_big', 0.4, 1); k.sfx('final_blow', 0.6, 1); W.p.x = 54; W.p.y = SY - 26; W.p.f = false; k.play(P, 'iai', 0.5, 1, 2); yield* run(0.34, function (u) { cut = u * 0.34; }); k.play(P, 'flip', 0.4, 1, 5);
    yield* run(0.5, function (u) { cut = 0.34 + u * 0.5; W.p.x = mix(54, -40, u); W.p.y = mix(SY - 26, 0, u * u); W.y = mix(SY + 40, -50, k.eIO(u)); W.z = 0.95 + 0.35 * u; }); W.p.y = 0; k.play(P, 'crouchland', 0.2, 1, 2); k.sfx('land', 0.5, 1); W.sh = 8; yield* run(0.16, function (u) { cut = 0.84 + u * 0.16; }); yield* B.stands(S);
  };
  T.lastOne = function (S) { return T.LAST[choose(S, ['last:tree', 'last:long', 'last:sun'], function (i) { return i === 'last:tree' ? 0 : 1; }).slice(5)]; };

  // ================================================================ S: your Strike beats his Feint. He is gone, but the red thing he wears is not gone yet
  add('S', 'y_reel', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, x = L.x, on = true, at, hx, y0 = -14; eye(S, 1.5, x - d * 16, 7); k.play(L, 'tell_F', 0.18, 0, 3); k.play(A, 'dash', 0.1); A.trail = 0.2; k.go(A, x - d * 38, 0.18, k.eIn); yield 0.15; k.cut(A, 'strike', 0.1); yield 0.04; k.play(L, 'flip', 0.24, 1, 5); L.trail = 0.3; k.hop(L, x + d * 38, 18, 0.26); k.sfx('whoosh_f', 1.1, 0.8); yield 0.08; k.lune(A, 1, 40, 1); k.sfx('whoosh_s', 0.8, 1); yield 0.1;
    k.play(A, 'catch', 0.1, 1, 2); k.go(A, x - d * 26, 0.08); at = S.st.clock; hx = A.x + d * 16; mark(S, 2, function (g, X, Y) { if (!on) return; var i, j, px, py, qx, qy, a = A.x + d * 15, b = L.x - d * 3, t = S.st.clock - at, sl = 14 * M.exp(-t * 9); for (j = 0; j < 2; j++) for (i = 0; i <= 10; i++) { qx = mix(a, b, i / 10); qy = mix(-29, L.y - 26, i / 10) + M.sin(i * 1.1 + t * 30) * sl * M.sin(i / 10 * PI); if (i) { bar(g, j ? RED : H.look().b === INK ? WHITE : INK, X(px), Y(py), X(qx), Y(qy), j ? 4.5 : 7); } px = qx; py = qy; } });
    k.sfx('string', 0.6, 1); yield 0.1; L.flip = d > 0; k.play(L, 'stand', 0.05); k.sfx('hunt_silence', 1, 0.6); eye(S, 1.5, x, 9); yield 0.16;      // both ends of it are held
    k.play(A, 'hurl', 0.24, 1, 4); k.sfx('whoosh_f', 0.7, 1); k.shake(2); L.flip = d < 0; k.play(L, 'bentback', 0.2, 0, 2); L.trail = 0.3; k.go(L, A.x + d * 30, 0.2, k.eIn); k.lift(L, y0, 0.1); yield 0.12; k.cut(A, 'slash2', 0.09); k.lift(L, 0, 0.08, k.eIn); yield 0.09; on = false; L.y = 0; L.airborne = false; k.lune(A, 1, 44, 1);
    yield* lands(c, A, L, S, { how: 'fly', x: L.x - d * 3, y: -28, dir: d });
  });
  // ================================================================ G: your Guard beats his Strike. You turn the flat of it, and the light that comes down on his blade goes into his eyes
  add('G', 'y_glare', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, x = A.x, on = 1, i; eye(S, 1.5, x + d * 22, 7); k.play(A, 'tell_G', 0.18, 0, 3); k.play(L, 'dash', 0.1); k.go(L, x + d * 54, 0.16, k.eIn); yield 0.13; k.play(L, 'tell_S', 0.16, 1, 3); yield 0.15; k.cut(L, 'strike', 0.11); k.go(L, x + d * 42, 0.11, k.eIn); k.sfx('whoosh_s', 0.6, 1); yield 0.11;
    k.tink(c, 16, 1, -34); star(S, x + d * 18, -34, 30); k.pose(A, 'press', 3); k.go(A, x - d * 4, 0.08); k.shake(4); yield 0.09; k.sfx('mind', 1.4, 0.8); k.sfx('silence', 1, 0.5);
    mark(S, 0.42, function (g, X, Y, u) { var a = X(A.x + d * 24), b = Y(-37), i, w = u < 0.15 ? u / 0.15 : 1 - M.max(0, u - 0.7) / 0.3, y; for (i = -2; i <= 2; i++) { y = Y(-44) + i * 56 * w; bar(g, INK, a, b, a + d * 190, y, 7 * w + 1); bar(g, WHITE, a, b, a + d * 190, y, 4 * w + 1); } for (i = 0; i < 8; i++) { y = i * PI / 4 + u; bar(g, WHITE, a, b, a + M.cos(y) * 17 * w, b + M.sin(y) * 17 * w, 3); } });
    k.play(L, 'hit', 0.12, 1, 1); L.white = 90; eye(S, 1.5, x + d * 26, 9); yield 0.12; k.play(L, 'twisted', 0.16, 1, 2); k.go(L, L.x + d * 9, 0.16, k.eOut); yield 0.18; L.flip = d < 0; k.cut(L, 'slash2', 0.09); k.sfx('whoosh_s', 0.6, 1); yield 0.09; k.lune(L, 1, 44, 1); yield 0.07;      // he cuts at where he thinks you are
    k.play(A, 'dash', 0.06); A.trail = 0.2; k.go(A, L.x - d * 30, 0.1, k.eIn); yield 0.07; k.cut(A, 'spincut', 0.1); yield 0.1; L.flip = d > 0; yield* lands(c, A, L, S, { how: 'spin', x: L.x - d * 3, y: -40, dir: d });
  });
  // ================================================================ F: your Feint beats his Guard. You put it away. You turn your back on him and go. That is the feint
  add('F', 'y_leaves', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, x = L.x, x0; k.play(L, 'tell_G', 0.2, 0, 3); k.play(A, 'dash', 0.1); k.go(A, x - d * 44, 0.14, k.eIn); eye(S, 1.5, x - d * 26, 7); yield 0.18; k.play(A, 'stand', 0.05); k.sfx('sheathe', 1, 1); A.flip = d > 0; k.sfx('hunt_silence', 1, 1); yield 0.14; k.play(A, 'walk'); k.go(A, x - d * 86, 0.52, k.eLin); k.sfx('step', 1, 0.7); yield 0.16;
    k.play(L, 'stalk'); k.go(L, x - d * 38, 0.4, k.eIn); k.sfx('hunt_step', 1, 0.9, { near: 2 }); yield 0.2; k.sfx('step', 1, 0.7); eye(S, 2, x - d * 62, 7); yield 0.16; k.play(L, 'tell_S', 0.2, 0, 2); k.sfx('hunt_breath', 0.9, 1, { near: 3 }); k.play(A, 'stand', 0.05); yield 0.14;      // his shadow is over you
    x0 = A.x; k.play(A, 'low', 0.05, 0, 0); A.flip = d < 0; k.cut(A, 'thrust', 0.06); k.go(A, L.x - d * 27, 0.06, k.eIn); k.sfx('draw', 1.3, 1); yield 0.06; k.line(x0 - d * 20, -24, L.x + d * 46, -28, 4, 0.16, 23); yield* lands(c, A, L, S, { how: 'fly', x: L.x - d * 2, y: -28, dir: d });
  });
  // ================================================================ ties
  // Up, both, and then down, round each other, as two cats fall. One of them is on top when the ground comes
  add('SS', 't_fall', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, x = S.mid, lap = 0, y, C1 = ['slash2', 'aerial', 'spincut', 'strike']; eye(S, 1, x, 8); k.play(A, 'dash', 0.1); k.play(L, 'dash', 0.1); A.trail = L.trail = 0.3; k.go(A, x - d * 30, 0.15, k.eIn); k.go(L, x + d * 30, 0.15, k.eIn); yield 0.14; [A, L].forEach(function (q) { k.play(q, 'leap', 0.1, 0, 2); k.lift(q, -150, 0.3, k.eOut); broken(S, q.x, 18, 10); q.trail = 0.5; }); k.sfx('leap', 0.8, 1); k.go(A, x - d * 20, 0.3); k.go(L, x + d * 20, 0.3); yield 0.2; k.cut(A, 'strike', 0.1); k.cut(L, 'strike', 0.1); yield 0.1;
    k.tink(c, 18, 1, -178); star(S, x, -176, 40); k.ts(0.4); yield 0.03; k.ts(1); k.halt(A); k.halt(L); A.airborne = L.airborne = true;
    yield* run(0.8, function (u) { var a = u * u * 3.5 * PI, r = 20 + 6 * M.sin(a) * M.sin(a), sg; y = -150 + 122 * M.pow(u, 1.7); k.halt(A); k.halt(L); A.airborne = L.airborne = true; A.x = A.px = x - d * M.cos(a) * r; L.x = L.px = x + d * M.cos(a) * r; A.y = M.min(0, y + M.sin(a) * 24); L.y = M.min(0, y - M.sin(a) * 24); A.flip = A.x > L.x; L.flip = !A.flip; if (M.floor(a / PI * 2 + 0.5) > lap) { lap = M.floor(a / PI * 2 + 0.5); sg = C1[lap % 4]; k.cut(A, sg, 0.02); k.cut(L, C1[(lap + 1) % 4], 0.02); k.sfx('clash_s', 0.7 + lap * 0.07, 0.9); star(S, x, y - 26, 15 + lap * 3); k.spark(x, y - 26, 8, -PI / 2, 3, 190); k.shake(1 + lap * 0.4); k.hold(0.03); } });
    A.y = -46; L.y = -4; A.flip = d < 0; L.flip = d > 0; if (!c.won) { k.lift(A, 0, 0.08, k.eIn); k.lift(L, 0, 0.05, k.eIn); yield 0.09; A.y = L.y = 0; A.airborne = L.airborne = false; A.x = A.px = x - d * 17; L.x = L.px = x + d * 17; yield* both(c, A, L, d, S); return; }
    k.halt(L); L.y = 0; L.airborne = false; k.play(L, 'crouchland', 0.1, 1, 1); broken(S, L.x, 40, 18); k.shake(5); k.sfx('land', 0.5, 1); L.x = L.px = x + d * 10; k.cut(A, 'axe', 0.09); k.go(A, x - d * 20, 0.09); k.lift(A, -12, 0.09, k.eIn); yield 0.09; yield* lands(c, A, L, S, { how: 'fly', x: L.x - d * 2, y: L === S.V ? -40 : -30, dir: d });
  });
  // Neither gives a step, so the ground does: it breaks out under both and stands on one stone, like a pair of scales
  add('GG', 't_scales', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, x = S.mid, th = 0, b = 0, last = 0, on = true, w = 52; eye(S, 1.5, x, 7); k.play(A, 'tell_G', 0.2, 0, 3); k.play(L, 'tell_G', 0.2, 0, 3); k.go(A, x - d * 24, 0.24, k.eIn); k.go(L, x + d * 24, 0.24, k.eIn); yield 0.24; k.tink(c, 20, 1.2, -30); star(S, x, -30, 40); k.play(A, 'lock'); k.play(L, 'lock'); broken(S, x, 60, 26); k.shake(7); k.sfx('door_burst', 0.7, 1); yield 0.08;
    mark(S, 3, function (g, X, Y) { if (!on) return; var i, y = function (q) { return Y(-b + M.tan(th) * q); }; for (i = 0; i < 9; i++) bar(g, INK, X(x - (9 - i) * 1.6), Y(3 - b * i / 9), X(x + (9 - i) * 1.6), Y(3 - b * i / 9), 3); bar(g, INK, X(x - w), y(-w) + 6, X(x + w), y(w) + 6, 12); bar(g, G1, X(x - w + 5), y(-w) + 9, X(x + w - 5), y(w) + 9, 3); bar(g, WHITE, X(x - w), y(-w), X(x + w), y(w), 2); for (i = -3; i < 4; i++) bar(g, i & 1 ? WHITE : G2, X(x + i * 15), y(i * 15) + 2, X(x + i * 15 + 3), y(i * 15) + 8, 1); });
    yield* run(1.05, function (u) { var a = u * u * 9.42 + 0.0001, s, da = d; b = 24 * M.min(1, u * 7); th = 0.42 * M.sin(a) * M.min(1, u * 3) * da; k.halt(A); k.halt(L); A.airborne = L.airborne = true; A.x = A.px = x - d * 26; L.x = L.px = x + d * 26; A.y = M.min(0, -b - M.tan(th) * d * 26); L.y = M.min(0, -b + M.tan(th) * d * 26); A.flip = d < 0; L.flip = d > 0; s = M.floor(a / PI + 0.5); if (s > last) { last = s; k.sfx('stone', 0.8 - s * 0.1, 1); k.sfx('land', 0.6, 0.9); k.shake(3 + s); k.kick(0, 4); k.puff(x + (s & 1 ? 1 : -1) * w, (s & 1 ? 1 : -1) * 50, true); k.play(s & 1 ? A : L, 'sway', 0.2, 1, 1); k.play(s & 1 ? L : A, 'press', 0.16, 0, 0); } });
    A.y = -36; L.y = -12; k.play(A, 'slide', 0.16, 0, 2); k.play(L, 'sway', 0.14, 1, 2); th = 0.25 * d; k.sfx('dash', 1, 1); if (!c.won) { k.lift(A, 0, 0.1); k.lift(L, 0, 0.1); on = false; broken(S, x, 60, 24); k.go(A, x - d * 17, 0.1); k.go(L, x + d * 17, 0.1); yield 0.1; A.y = L.y = 0; A.airborne = L.airborne = false; yield* both(c, A, L, d, S); return; }
    k.go(A, x - d * 2, 0.12, k.eIn); k.lift(A, -20, 0.12, k.eIn); A.trail = 0.2; yield 0.06; k.cut(A, 'pommel', 0.08); yield 0.08; on = false; broken(S, x, 70, 30); k.shake(6); k.sfx('door_burst', 0.8, 0.8); k.halt(A); k.halt(L); A.y = L.y = 0; A.airborne = L.airborne = false; yield* lands(c, A, L, S, { how: 'fly', x: L.x - d * 3, y: L === S.V ? -40 : -30, dir: d });
  });
  // Somebody puts the light out. Only when steel meets steel can you see, and every time you are both somewhere else
  add('FF', 't_out', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, st = S.st, x = S.mid, i, lit = 0, F = [['strike', 3, 'guard', 1, -21, 0, 21, 0], ['aerial', 3, 'uppercut', 2, 14, -58, -14, 0], ['slide', 2, 'axe', 2, -18, 0, 17, -44], ['spincut', 3, 'slash2', 2, 22, 0, -22, 0]], q = F[0], s = S.n * 9; k.play(A, 'tell_F', 0.16, 0, 3); k.play(L, 'tell_F', 0.16, 0, 3); eye(S, 1.5, x, 8); yield 0.16;
    k.sfx('hunt_silence', 1, 1); k.sfx('silence', 1, 0.8); st.wild = function (g, h) {
      var y = M.round(h * 0.6), j, a, z = 1.8, X = function (u) { return 90 + (u - x) * z; }; g.save(); g.imageSmoothingEnabled = false; box(g, INK, 0, 0, 180, h); if (!lit) { for (j = 0; j < 3; j++) { a = noise(s + j + i * 5); box(g, j ? G1 : RED, 40 + a * 100, y - 40 + noise(s + j * 3 + i) * 50, 12, 1); } bold(g, S, S.V, X(S.V.x), y + S.V.y * z, z, RED, INK); bold(g, S, S.P, X(S.P.x), y + S.P.y * z, z, G2, INK); g.restore(); return true; }      // in the dark a red thread is his, a grey one yours
      R.HuntSheets.spark(g, 90, y - 60, 150, i); R.HuntSheets.strip(g, 'pitch', i * 60, y); for (j = 0; j < 22; j += 2) { a = j * PI / 11 + noise(s + j + i); scratch(g, j % 4 ? G2 : RED, 90 + M.cos(a) * 34, y - 60 + M.sin(a) * 34, 90 + M.cos(a) * (70 + 90 * noise(j + i * 7)), y - 60 + M.sin(a) * (70 + 120 * noise(j + i * 7)), 1 + j % 3, s + j); }
      bold(g, S, S.V, X(S.V.x), y + S.V.y * z, z, WHITE, null); bold(g, S, S.P, X(S.P.x), y + S.P.y * z, z, WHITE, RED); for (j = 0; j < 7; j++) { a = j * 0.9 + noise(s + j); bar(g, WHITE, 90, y - 60, 90 + M.cos(a) * 26, y - 60 + M.sin(a) * 26, 3); } g.restore(); return true;
    };
    yield 0.16; for (i = 0; i < 4; i++) { q = F[i]; k.halt(A); k.halt(L); A.airborne = L.airborne = true; k.pose(A, q[0], q[1]); k.pose(L, q[2], q[3]); A.x = A.px = x + d * q[4]; A.y = q[5]; L.x = L.px = x + d * q[6]; L.y = q[7]; A.flip = A.x > L.x; L.flip = !A.flip; lit = 1; k.sfx('clash_s', 0.8 + i * 0.12, 1); k.sfx('clang', 1.1, 0.6); k.shake(3); yield 0.12; lit = 0; k.sfx('whoosh_s', 0.9 + i * 0.1, 0.6); yield 0.09 - i * 0.012; }
    i = 4; yield 0.14; k.sfx('hunt_breath', 1, 1, { left: 0.3 }); yield 0.08; A.y = L.y = 0; A.airborne = L.airborne = false; L.x = L.px = x + d * 14; A.x = A.px = x - d * 16; A.flip = d < 0;
    if (!c.won) { L.flip = d > 0; st.wild = null; k.cut(A, 'strike', 0.06); k.cut(L, 'strike', 0.06); yield 0.06; yield* both(c, A, L, d, S); return; }
    L.flip = d < 0; k.play(L, 'guard', 0.2, 1, 2); k.play(A, 'tell_S', 0.12, 2, 3); st.wild = null; H.cutTo(S, 2, x); S.st.top = A === S.P ? 'p' : 'r'; k.sfx('mind', 1, 0.7); yield 0.16; k.cut(A, 'strike', 0.08); yield 0.05; L.flip = d > 0; yield 0.03; yield* lands(c, A, L, S, { how: 'fly', x: L.x - d * 2, y: L === S.V ? -34 : -24, dir: d });      // the light is on again, and he looks the wrong way
  });

  ['h_road', 'h_city', 'h_dark'].forEach(function (n) { T.addTo(n); });
})(globalThis.RIVAL = globalThis.RIVAL || {});
