// SHOW ME MY RIVAL 2.0 - the Hunt, stage 5: how a sword goes in. R.HuntMoves.stab(S, sc, who, kind): who 'r' into him, 'p' into you, 'x' one into each of you in one scene.
// Every sword is its own scene, and they climb. add(who, from, to, kind, id, fn): fn plays when it is the from-th to to-th sword of that body (for x: of the fuller one):
// small 1 to 2, middle 3 to 4, great 5 to 6. kind is the blow it likes best ('' any; '!' best as the very last). The one shown least in this whole hunt comes next, of those the one seen longest ago (R.HuntGame.state().films, 't:' + id:
// saved, so a retry goes on where the last try stopped), and one that has been seen plays only its last second, from just before the blade goes in. More scenes: hunt_turn4.js. Short at first on the stage; later on a page of its own (T.page).
// fn* (X): X.S X.k X.P X.V, X.n which sword it is, X.inn(x, y, a): from this moment it is in (a: which way the blood goes), X.B who stabs, X.a who is stabbed.
(function (R) {
  'use strict';
  var M = R.HuntMoves, T = R.HuntTurn, G = T.page, PI = Math.PI, Q = R.Pal.R7, INK = Q.night[0], G1 = Q.stone[2], G2 = Q.stone[4], G3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var U = R.HuntEnd7.pen, clamp = U.clamp, mix = U.mix, noise = U.noise, box = U.box, disc = U.disc, bar = U.bar, sfx = M.sfx, sin = Math.sin, cos = Math.cos, abs = Math.abs, round = Math.round, floor = Math.floor, run = G.run, part = G.part, ease = G.ease, scratch = G.scratch, sword = T.sword;
  var LIST = [], H = 360, fl = 0, spray = [], TH = null;
  function add(who, lo, hi, k, id, fn) { LIST.push({ who: who, lo: lo, hi: hi, k: k, id: id, fn: fn }); }
  T.stabs = LIST; T.add3 = add;

  // ================================================================ brushes
  function poly(g, c, q) { var i; g.fillStyle = R.Pal.hex[c]; g.beginPath(); g.moveTo(round(q[0]), round(q[1])); for (i = 2; i < q.length; i += 2) g.lineTo(round(q[i]), round(q[i + 1])); g.closePath(); g.fill(); }
  // a body at x, y (its feet), z times as large; o: { r turned, about its middle; l the line round it; c all in one colour; f looks left }
  function body(g, a, x, y, z, o) {
    var l = o.l === undefined ? PAPER : o.l, r = o.r || 0, m = 20, i, w = z > 3 ? 2 : 1; if (r) { g.save(); g.translate(round(x), round(y - m * z)); g.rotate(r); x = 0; y = m * z; }
    if (l !== null) for (i = 0; i < 4; i++) G.fig(g, a, x + [w, -w, 0, 0][i], y + [0, 0, w, -w][i], z, l, !!o.f); G.fig(g, a, x, y, z, o.c, !!o.f); if (r) g.restore();
  }
  function blood(x, y, a, n) { for (var i = 0; i < (n || 26); i++) { var b = a + (noise(i + x) - 0.5) * 1.3, v = 60 + 220 * noise(i * 3 + y); spray.push({ x: x, y: y, u: cos(b) * v, v: sin(b) * v, t: 0, s: 2 + noise(i + 9) * 4, c: i % 5 ? RED : DARK }); } }
  // a page of this scene. fn(g, h, fl): fl while the picture of the hit stands
  function page(fn) {
    spray.length = 0; fl = 0; G.paint(function (g, h) {
      var i, q, t = R.Engine.time, d = TH === null ? 0 : clamp(t - TH, 0, 0.05); TH = t; H = h; fn(g, h, fl);
      for (i = spray.length - 1; i >= 0; i--) { q = spray[i]; q.t += d; if (q.t > 0.9) { spray.splice(i, 1); continue; } q.x += q.u * d; q.y += q.v * d; q.v += 420 * d; q.u *= 1 - d; box(g, q.c, q.x, q.y, q.s * (1 - q.t * 0.7), q.s * (1 - q.t * 0.7)); }
    });
  }
  // long scratches out of one point: the picture of a hit
  function rays(g, c, x, y, r, n) { for (var i = 0, a, q, w; i < n; i++) { a = (i + noise(i * 3) * 1.5) / n * 2 * PI; q = r * (0.7 + noise(i + 5) * 1.6); w = 0.008 + noise(i + 11) * noise(i + 2) * 0.13; poly(g, c, [x + cos(a) * q, y + sin(a) * q, x + cos(a - w) * 420, y + sin(a - w) * 420, x + cos(a + w) * 420, y + sin(a + w) * 420]); } }
  function streaks(g, c, n, off, a, len) { for (var i = 0, x, y, v; i < n; i++) { v = 0.6 + noise(i + 3); if (a) { x = noise(i + 20) * 190 - 5; y = ((noise(i) * 460 - off * v) % 460 + 460) % 460 - 50; box(g, c, x, y, v > 1.3 ? 2 : 1, len * v); } else { y = noise(i + 20) * H; x = ((noise(i) * 280 - off * v) % 280 + 280) % 280 - 50; box(g, c, x, y, len * v, v > 1.3 ? 2 : 1); } } }
  // the picture stands still: sec by the clock on the wall
  function stop(X, sec) { fl = 1; X.k.hold(sec || 0.2); }
  function* go(X, sec) { stop(X, sec); yield* run(0.05); fl = 0; }
  function step(v) { sfx('hunt_step', 0.8, v === undefined ? 1 : v); }

  // ================================================================ which one, and what is the same in all of them
  function memory() { var q = R.HuntGame && R.HuntGame.state && R.HuntGame.state(); q = q || T; if (!q.films) q.films = {}; if (!q.tails) q.tails = {}; if (!q.when) q.when = { n: 0 }; return q; }
  T.memory = memory;
  function choose(who, n, k) {
    var f = memory().films, t = memory().when, best = null, bw = -1e9; LIST.forEach(function (q) { var w; if (q.who !== who || (n < q.lo || n > q.hi) && T.only !== q.id) return; w = Math.random() * 0.8 - (f['t:' + q.id] || 0) * 100 + (q.k === k ? 3 : q.k === '!' ? n > 5 && !t[q.id] ? 5 : 0 : q.k ? 0 : 1.5) - (t[q.id] || 0) / (t.n + 1) * 20; if (T.only === q.id) w = 1e6; if (w > bw) { bw = w; best = q; } });
    if (!best) LIST.forEach(function (q) { if (q.who === who) best = q; }); t[best.id] = ++t.n; return best;
  }
  // plays scene q. seen: how often it has been on the screen. tails[id]: how long it is, and when the blade goes in, measured the first time
  var TAIL = 1;
  function* play(X, q, seen) {
    var E = R.Engine, l = memory().tails, t0 = E.time, z = l[q.id], it, skip, left; X.tin = 0; if (!seen || !z) { yield* q.fn(X); l[q.id] = [E.time - t0, (X.tin || E.time) - t0]; return; }
    it = q.fn(X); skip = Math.max(0, Math.min(z[0] - TAIL, z[1] - 0.12)); left = z[0] - skip; if (skip > 0.05 && ahead(X, it, skip)) return; X.S.st.pace = Math.max(1, left / TAIL); X.k.ts(1); yield* it;
  }
  // the scene runs on by sec in no time, unheard and unseen. -> true if that was all of it
  function ahead(X, it, sec) {
    var E = R.Engine, au = R.Audio, old = [au.sfx, E.hitStop, E.buzz, E.shake], n = 0, r, w, none = function () { /* not now */ }; au.sfx = E.hitStop = E.buzz = E.shake = none;
    try { while (n < sec) { r = it.next(); if (r.done) return true; w = typeof r.value === 'number' ? Math.max(1 / 60, r.value) : 1 / 60; n += w; while (w > 1e-4) { r = Math.min(w, 1 / 60); E.time += r; X.S.st.update(r); w -= r; } } } finally { au.sfx = old[0]; E.hitStop = old[1]; E.buzz = old[2]; E.shake = old[3]; } return false;
  }
  function up(X, a, clip) { if (a.down || /tumble|slam|launch|flung|undone|kneel|death/.test(a.clip)) { X.k.play(a, 'rise', 0.2, 1, 3); return true; } if (clip) X.k.play(a, clip, 0.2); return false; }
  // back on the stage, at the marks: no walking, the cut has done it. The one who was hit is lower
  function back(S, who) {
    var k = S.kit, P = S.P, V = S.V, c = S.st.cam; S.st.wild = null; S.st.wild7 = false; [P, V].forEach(function (f) { k.halt(f); f.y = 0; f.airborne = false; f.land = ''; f.hidden = false; f.trail = 0; f.down = false; f.bare = false; }); P.x = P.px = 48; V.x = V.px = 128; P.flip = false; V.flip = true; S.mid = 90; c.zf = 0; c.hold = null; c.foc = 90; c.punch = 0.1; T.aux.held.length = 0;
    k.play(P, who === 'r' ? 'stand' : 'stagger', 0.5, who === 'r' ? 0 : 2, 3); k.play(V, who === 'p' ? 'stand' : 'stagger', 0.5, who === 'p' ? 0 : 2, 3); if (who !== 'r') k.go(P, 44, 0.3, k.eOut); if (who !== 'p') k.go(V, 132, 0.3, k.eOut);
  }
  // the last one was the last for both: both lie there. He gets up
  function* fallen(X) {
    var P = X.P, V = X.V, k = X.k, dy = 0; k.play(P, 'slam', 0.1, 3, 4); k.play(V, 'kneel', 0.1); X.page(function (g, h) { var y = round(h * 0.62); G.sun(g, RED, 118, y - 78, 70, 26); box(g, PAPER, 0, y, 180, 2); G.ground(g, y, G1, 0, 16, 90); body(g, P, 50, y, 2.1, {}); body(g, V, 128, y - dy, 2.1, { f: 1 }); });
    sfx('hunt_silence', 1, 1); yield* run(0.4); k.play(V, 'rise', 0.45); sfx('hunt_step', 0.6, 1); G.shake(4); yield* run(0.5); k.play(V, 'stand', 0.2); yield* run(0.25);
  }
  M.stab = function* (S, sc, who, b) {
    var k = S.kit, P = S.P, V = S.V, F = sc.F, n, was, q, X, last, m, seen; T.hook(S, sc); T.drag(P); T.drag(V); M.free(S); S.orb = null; k.ts(1); n = T.count(sc); was = { p: n.p - (who === 'r' ? 0 : 1), r: n.r - (who === 'p' ? 0 : 1) }; last = !!F.over;
    X = { S: S, sc: sc, k: k, P: P, V: V, n: who === 'r' ? n.r : who === 'p' ? n.p : Math.max(n.r, n.p), p: n.p, r: n.r, a: who === 'p' ? P : V, B: who === 'p' ? V : P, both: !!(F.over && F.over.both), over: F.over, paged: false };
    function shown(q) { T.show(S, sc, q.p, q.r); if (X.nude) { P.mine7 = 0; M.opts.shed = 6; } R.Art.shed8 = M.opts.shed; }      // X.nude: no swords in their backs for as long as they spin
    X.shown = shown; X.was = was; X.now = n; X.strip = function (on) { X.nude = on; shown(X.tin ? n : was); };
    X.inn = function (x, y, a, big) { if (!X.tin) X.tin = R.Engine.time; shown(n); G.shake(8 + X.n); k.shake(4 + X.n * 0.8); if (X.paged) blood(x, y, a === undefined ? -PI / 2 : a, 18 + X.n * 5); sfx('deathblow', 0.95 - X.n * 0.07, 0.9); sfx('hit', 0.7, 1); if (X.n > 2) sfx('final_blow', 1 - X.n * 0.08, 0.6); if (X.n > 4) sfx('door_burst', 0.5, 0.7); M.buzz([30 + X.n * 12, 30, 40]); };
    X.page = function (fn) { X.paged = true; k.halt(P); k.halt(V); P.y = V.y = 0; P.trail = V.trail = 0; P.white = V.white = P.hurt = V.hurt = 0; P.down = V.down = false; page(fn); };
    G.on(S); G.shake(0); shown(was); q = choose(who, X.n, b); S.stab7 = q.id; seen = memory().films['t:' + q.id] || 0; memory().films['t:' + q.id] = seen + 1;
    try { yield* play(X, q, seen); if (X.both) yield* fallen(X); } finally { X.nude = false; S.st.pace = 0; if (V.who === 'k8b') V.who = 'k8'; shown(n); k.ts(1); T.aux.air.length = 0; T.aux.held.length = 0; P.bare = V.bare = false; S.st.cam.zf = 0; S.st.cam.hold = null; }
    if (last) { if (!X.paged) yield 0.3; return; }                                          // the picture stays; what comes next begins in its own
    if (X.paged) { back(S, who); yield 0.3; yield* M.done(S, false); return; }
    m = V.x - P.x; [P, V].forEach(function (f) { if (f.down || f.clip === 'kneel' || f.clip === 'tumble' || f.clip === 'slam') k.play(f, 'rise', 0.34); }); if (m < 56 || m > 124 || P.x < 24 || V.x > 156) yield* M.done(S); else { yield 0.2; yield* M.done(S, false); }
  };

  // on the stage: the hit. bg: the held picture has this colour; no two scenes that can follow each other share one. Without: only the stop
  function hitS(X, x0, y0, x1, y1, bg) { var a = X.a, k = X.k; X.inn(0, 0); a.white = 50; a.hurt = 0.3; k.hold(0.16); if (bg) T.stark(X.S, a === X.P ? 'p' : 'r', 2, bg, X.n & 1 ? 24 : -34, 0.05); k.line(x0, y0, x1, y1, 5, 0.3); k.blood(a.x, a.y - 28, 16, -PI / 2); k.punch(0.16); }
  function face(X) { var d = T.sgn(X.a.x - X.B.x); X.a.flip = d > 0; X.B.flip = d < 0; return d; }

  // ================================================================ INTO HIM. Small: short, on the stage
  // Out of the ground, up, and down into him with the whole body behind it
  add('r', 1, 2, 'S', 'drop', function* (X) {
    var k = X.k, a = X.a, B = X.B, c = X.S.st.cam, d = face(X); up(X, a, 'stagger'); k.play(B, 'crouchland', 0.12, 1, 2); sfx('yank', 0.9, 1); k.spark(B.x + d * 10, -2, 8, -PI / 2, 1.4, 160); k.puff(B.x + d * 10, 0, true); yield 0.12;
    k.play(B, 'leap', 0.08); B.trail = 0.5; k.go(B, a.x - d * 12, 0.28, k.eLin); k.lift(B, -62, 0.17, k.eOut); sfx('leap'); yield 0.15; k.play(B, 'air', 0.1, 0, 1); c.zf = 1.25; c.hold = a.x; yield 0.07; k.play(B, 'fall', 0.08); k.lift(B, -40, 0.07, k.eIn); yield 0.07;
    k.halt(B); k.play(a, 'kneel', 0.1); hitS(X, a.x - d * 3, -110, a.x + d * 2, -10, RED); k.play(B, 'ride', 0.2, 1, 1); k.scar(a.x - 16, 32, 1); k.puff(a.x - 8, -60, true); k.puff(a.x + 8, 60, true); yield 0.24; k.play(B, 'flip', 0.34); k.hop(B, a.x - d * 74, 18, 0.34); B.land = 'land'; yield 0.36;
  });
  // From very near, slowly. Then a boot, to get the hand free again
  add('r', 1, 2, 'G', 'slow', function* (X) {
    var k = X.k, a = X.a, B = X.B, c = X.S.st.cam, d = face(X); up(X, a, 'stagger'); k.play(B, 'dash', 0.12); k.go(B, a.x - d * 34, 0.16, k.eIn); yield 0.16; k.pair(B, a, 'catch', 'caught', 30, 0); sfx('guard_up', 0.5, 1); c.zf = 2; c.hold = a.x - d * 14; k.shake(2); yield 0.2; k.go(B, a.x - d * 27, 0.14, k.eOut); sfx('draw', 0.5, 0.8); yield 0.2;
    hitS(X, a.x - d * 26, -24, a.x + d * 40, -30); yield 0.2; sfx('yank', 0.5, 0.5); c.zf = 0; c.hold = null; k.play(B, 'kick', 0.2, 1, 4); yield 0.08; a.trail = 0.2; k.play(a, 'hit', 0.2, 1, 2); k.go(a, a.x + d * 46, 0.3, k.eOut); a.skid = 0.3; yield 0.34;
  });
  // The hand is empty. Where is it
  add('r', 1, 2, 'F', 'sky', function* (X) {
    var k = X.k, a = X.a, B = X.B, c = X.S.st.cam, d = face(X), A = T.aux; up(X, a); k.play(B, 'hurl', 0.22, 0, 3); yield 0.13; sfx('whoosh_f', 0.6, 1); T.fly(B.x + d * 8, -40, a.x - d * 10, -330, 0.26, { spin: d * 24, a: 0 }); yield 0.12; k.play(B, 'stand', 0.2); c.zf = 1.25; c.hold = (a.x + B.x) / 2; k.play(a, 'turnaway', 0.24, 0, 1); sfx('hunt_silence', 1, 0.8); yield 0.34;
    T.fly(a.x - d * 4, -330, a.x - d * 2, -24, 0.15, { a: PI / 2 }); sfx('whoosh_s', 1.4, 0.9); yield 0.14; A.air.length = 0; hitS(X, a.x - d * 4, -150, a.x, -14, WHITE); k.play(a, 'kneel', 0.14); k.kick(0, 8); k.ring(a.x, 0, 34, 0.24, 0.24, INK, 4); yield 0.4;
  });
  // You run, and you do not stop at him. It is only that your hand is empty on the other side
  add('r', 1, 2, 'S', 'through', function* (X) {
    var k = X.k, a = X.a, B = X.B, c = X.S.st.cam, d = face(X), x = a.x; up(X, a, 'guard'); k.play(B, 'land', 0.14); k.go(B, B.x - d * 16, 0.16, k.eOut); sfx('yank', 1.1, 0.9); yield 0.16; k.play(B, 'sprint'); B.trail = 0.6; k.go(B, x - d * 24, 0.16, k.eIn); sfx('dash'); yield 0.15; k.cut(B, 'thrust', 0.03); yield 0.03;
    hitS(X, x - d * 90, -26, x + d * 90, -24, INK); k.play(B, 'slide', 0.3, 2, 4); k.go(B, x + d * 58, 0.24, k.eOut); B.skid = 0.4; k.play(a, 'crack', 0.3, 1, 2); k.go(a, x + d * 6, 0.3, k.eOut); yield 0.3; c.zf = 1.6; c.hold = x + d * 20; k.play(B, 'stand', 0.2); sfx('hunt_silence', 1, 0.6); yield 0.26;      // back to back
    k.play(a, 'kneel', 0.16); sfx('land', 0.6, 0.8); k.shake(2); yield 0.26;
  });
  // One stands in the ground already. He only has to be put on it
  add('r', 1, 2, 'G', 'grave', function* (X) {
    var k = X.k, a = X.a, B = X.B, c = X.S.st.cam, d = face(X), A = T.aux, x; if (a.x + d * 50 > 168 || a.x + d * 50 < 12) d = -d, k.play(B, 'slide', 0.16, 0, 3), k.go(B, a.x - d * 34, 0.16), B.trail = 0.3; x = a.x + d * 44; A.held.push({ x: x, a: PI / 2 + PI }); up(X, a, 'stagger'); yield 0.17; a.flip = d > 0; B.flip = d < 0;
    k.play(B, 'dash', 0.08); k.go(B, a.x - d * 26, 0.1, k.eIn); yield 0.09; k.play(B, 'uppercut', 0.2, 0, 2); sfx('hit', 0.6, 1); k.ring(a.x, -34, 26, 1, 0.14, WHITE, 4); k.play(a, 'undone', 0.4, 0, 2); k.hop(a, x, 40, 0.44); a.trail = 0.3; yield 0.12; c.zf = 1.5; c.hold = x; yield 0.32;
    T.down(k, a); a.y = 0; k.play(a, 'slam', 0.1, 0, 1); A.held.pop(); hitS(X, x, 4, x, -90, RED); k.kick(0, -9); k.lift(a, -12, 0.08); yield 0.12; k.lift(a, 0, 0.12, k.eIn); yield 0.14; k.play(a, 'slam', 0.2, 2, 4); k.play(B, 'stand', 0.2); yield 0.24;
  });
  // He catches it out of the air. He is quick. You are a boot
  add('r', 1, 2, 'F', 'nail', function* (X) {
    var k = X.k, a = X.a, B = X.B, c = X.S.st.cam, d = face(X), A = T.aux, h; up(X, a, 'stand'); if (abs(a.x - B.x) < 66) { k.play(B, 'flip', 0.24); k.hop(B, a.x - d * 74, 14, 0.24); yield 0.24; } k.play(B, 'hurl', 0.2, 1, 3); yield 0.12; sfx('whoosh_f', 1, 1); T.fly(B.x + d * 14, -32, a.x - d * 26, -29, 0.12, { a: d > 0 ? 0 : PI }); yield 0.11;
    k.play(a, 'graspwrist', 0.06, 1, 2); A.air.length = 0; h = { x0: 0 }; T.fly(a.x - d * 14, -29, a.x - d * 13, -29, 9, { a: d > 0 ? 0 : PI }); sfx('clang', 1, 1); k.shake(3); c.zf = 1.8; c.hold = a.x - d * 14; k.hold(0.06); yield 0.36;      // held, a hand's breadth from his chest
    k.play(B, 'sprint'); B.trail = 0.4; k.go(B, a.x - d * 46, 0.12, k.eIn); yield 0.1; k.cut(B, 'kick', 0.07); k.go(B, a.x - d * 32, 0.07); yield 0.07; A.air.length = 0; hitS(X, a.x - d * 60, -29, a.x + d * 60, -29); k.play(a, 'hit', 0.2, 1, 2); k.go(a, a.x + d * 24, 0.24, k.eOut); a.skid = 0.3; c.zf = 0; c.hold = null; yield 0.42;
  });

  // ================================================================ middle: on their own page
  // Up into the sun, and out of it on the other side
  add('r', 3, 4, 'S', 'sun', function* (X) {
    var P = X.P, V = X.V, k = X.k, u1 = 0, u2 = 0, u3 = 0, ph = 0, X0 = 90, Y0; k.play(P, 'air', 0.2); k.play(V, 'air', 0.2); sfx('leap', 0.8, 1); sfx('whoosh_f', 0.5, 1);
    X.page(function (g, h, f) {
      var i, a, b, m, r = 78, e, x, y; Y0 = round(h * 0.42); box(g, ph === 2 ? RED : INK, -20, -20, 220, h + 40);
      if (ph < 2) { streaks(g, G1, 26, -(u1 + u2 * 0.1) * 900, 1, 40); disc(g, RED, X0, Y0, r + 4); disc(g, WHITE, X0, Y0, r); }
      if (f) { box(g, RED, -20, -20, 220, h + 40); rays(g, INK, X0, Y0, 60, 26); }
      if (ph === 0) { e = k.eOut(u1); body(g, V, mix(190, 114, e), mix(h + 60, Y0 + 52, e), 1.5, { f: 1, c: f ? WHITE : INK, l: f ? INK : RED }); body(g, P, mix(-30, 50, e), mix(h + 90, Y0 - 14 + 14 * u2, e), 1.5, { c: INK, l: f ? WHITE : null, r: u2 * 0.7 }); if (f) sword(g, 112, Y0 + 12, 0.42, 32, WHITE, INK, INK, 2); else sword(g, mix(-10, 104, e), mix(h + 60, Y0 + 10 + 20 * u2, e), 0.7 + u2 * 0.4, 30, INK, RED, null, 1); }
      if (ph === 1) {                                                                      // into it, away from you
        a = u3 * u3; m = mix(1.5, 0.35, a); for (i = 0; i < 13; i++) { b = i * 0.483 + 0.2; e = clamp(u3 * 1.5 - 0.2, 0, 1); scratch(g, INK, X0 + 5 * cos(b), Y0 + 5 * sin(b), X0 + cos(b) * r * e, Y0 + sin(b) * r * e, 3, i * 7); }
        if (u3 < 0.8) { body(g, V, X0 + 6, Y0 + 22 * m, m, { f: 1, c: INK, l: RED, r: u3 * 3 }); body(g, P, X0 - 6, Y0 + 4 * m, m, { c: INK, l: null, r: u3 * 3 }); }
      }
      if (ph === 2) {                                                                      // and out of it, at you
        e = k.eOut(u3); for (i = 0; i < 13; i++) { b = i * 0.483 + 0.44; a = b + e * (noise(i) - 0.5) * 2.4; m = e * (90 + noise(i + 4) * 150); x = X0 + cos(b) * m; y = Y0 + sin(b) * m; poly(g, WHITE, [x, y, x + cos(a - 0.24) * r * (1 + e), y + sin(a - 0.24) * r * (1 + e), x + cos(a + 0.24) * r * (1 + e), y + sin(a + 0.24) * r * (1 + e)]); }
        rays(g, INK, X0, Y0, 40 + e * 150, 22); m = mix(0.4, 2.7, e) + u3 * 0.5; m *= 0.86; body(g, V, X0 + 15 * m * e, Y0 + 42 * m, m, { f: 1, l: WHITE, r: 0.5 - u3 * 0.3 }); body(g, P, X0 - 18 * m * e, Y0 + 10 * m, m, { l: WHITE, r: 0.45 - u3 * 0.2 }); sword(g, X0 + 18 * m, Y0 + 15 * m, 0.72, 27, WHITE, RED, INK, max(1, round(m)));
      }
    });
    yield* run(0.42, function (u) { u1 = u; }); u1 = 1; k.play(P, 'fall', 0.2); k.play(V, 'w2_open', 0.3); sfx('hunt_silence', 1, 0.8); yield* run(0.34, function (u) { u2 = u; }); X.inn(X0 + 10, Y0, -0.4); yield* go(X, 0.2);
    ph = 1; k.play(V, 'undone'); k.play(P, 'ride', 0.1, 1, 1); sfx('whoosh_f', 0.4, 1); yield* run(0.36, function (u) { u3 = u; }); ph = 2; u3 = 0; X.strip(true); k.play(V, 'crack', 0.1, 1, 2); k.play(P, 'ride', 0.1, 0, 1); P.bare = true; G.shake(14); k.hold(0.1); sfx('glass_storm', 0.6, 1); sfx('door_burst', 0.6, 1); yield* run(0.62, function (u) { u3 = u; });
  });
  // Over the whole graveyard. At the end of it stands the largest
  add('r', 3, 4, 'G', 'plough', function* (X) {
    var P = X.P, V = X.V, k = X.k, off = 0, z = 2.4, v = 0, end = 1000, u1 = 0, dead = false; k.play(P, 'thrust', 0.1, 1, 1); k.play(V, 'fold', 0.2, 0, 1); sfx('dash', 0.5, 1);
    X.page(function (g, h, f) {
      var y = round(h * 0.62), i, x, t, w, e, X0 = 82; box(g, f ? WHITE : INK, -20, -20, 220, h + 40); if (!f) { disc(g, WHITE, 112 - off * 0.05, y - 70, 40 + 14 * z); streaks(g, G1, 22, off * 1.3, 0, 20 + v * 40); } else rays(g, INK, X0 + 30, y - 30 * z, 50, 22);
      box(g, PAPER, 0, y, 180, 1); G.ground(g, y, G1, off * z, 16, 90);
      for (w = 0; w < 2; w++) for (i = 0; i < 46; i++) {      // what stands in the way flies
        x = (i * 23 + w * 11 - off) * z * (w ? 1 : 0.8) + X0 + 16 * z; if (i * 23 + w * 11 > end - 60 && w) continue; t = (off - (i * 23 + w * 11)) / 300; if (t < 0 || !w) { if (x < -20 || x > 210) continue; sword(g, x, y + w * 5, PI / 2 + (noise(i + w * 50) - 0.5) * 0.4, 28, w ? PAPER : G2, w ? RED : G2, INK, max(0.6, z * (w ? 1 : 0.6))); }
        else if (t < 1) { e = noise(i * 3 + 8 + w); x = 20 * t + (300 + e * 260) * t - 560 * t * t; if (x > 0) sword(g, X0 + (14 + e * 50) * z - t * 260 * (0.3 + e), y - x, i + t * 17, 28, PAPER, RED, INK, max(0.6, z)); }
      }
      x = (end - off) * z + X0 + 13 * z; if (x < 330) { sword(g, x, y + 22 * z, PI / 2 + (dead ? 0.12 * u1 : 0), 82, WHITE, f ? INK : PAPER, INK, z * 1.5); }      // the largest
      scratch(g, RED, -10, y + 4, X0 - 10 * z, y + 4, 2 + z, floor(off / 9)); for (i = 0; i < 12; i++) if (!dead) box(g, i % 3 ? PAPER : RED, X0 + 10 * z - noise(i + floor(off / 14)) * 60, y - noise(i + 7 + floor(off / 14)) * 22 * z, 3, 2);
      body(g, V, X0, y + (dead ? 0 : -2), z, { f: 1, r: dead ? 0 : 0.2 }); body(g, P, X0 - 27 * z, y, z, { r: 0 }); if (!dead) sword(g, X0 + 3 * z, y - 21 * z, 0, 30, PAPER, RED, INK, max(1, round(z)));
    });
    yield* run(0.2, function (u, dt) { v = u; off += 200 * dt; }); yield* run(1.15, function (u, dt) { v = 1; off = mix(20, end - 8, u * u * (1.5 - 0.5 * u)); z = u < 0.4 ? mix(2.2, 1.1, ease(u / 0.4)) : mix(1.1, 2.4, ease((u - 0.4) / 0.6)); if (floor(u * 9) !== u1) { u1 = floor(u * 9); sfx('clang', 0.7 + u1 * 0.07, 0.5); G.shake(3); } });
    u1 = 0; off = end - 7; dead = true; X.inn(110, H * 0.62 - 60, -2.4); yield* go(X, 0.24); k.play(V, 'crack', 0.2, 1, 3); k.play(P, 'kick', 0.3, 2, 4); sfx('bell', 0.4, 0.8); yield* run(0.6, function (u) { u1 = sin(u * 20) * (1 - u); });
  });
  function max(a, b) { return a > b ? a : b; }
  // His sash is a road. He feels every step on it
  add('r', 3, 4, 'F', 'sash', function* (X) {
    var P = X.P, V = X.V, k = X.k, s = 0, wave = 4, jump = 0, look = 0, t0 = G.time(); k.play(P, 'sprint'); k.play(V, 'stand'); sfx('cloth', 1, 1); sfx('dash');
    function at(q, h) { var w = wave * sin(q * 9 - (G.time() - t0) * 11) * (1 - q * 0.75); return [mix(-26, 128, q) + 22 * sin(q * 3.1), mix(h * 0.97, h * 0.5, Math.pow(q, 0.8)) + w, mix(40, 5, Math.pow(q, 0.7))]; }
    X.page(function (g, h, f) {
      var i, q, p, z; box(g, f ? INK : PAPER, -20, -20, 220, h + 40); if (f) rays(g, WHITE, 136, h * 0.36, 46, 24); else { disc(g, INK, 128, h * 0.4, 46); streaks(g, G3, 30, (G.time() - t0) * 500, 0, 26); }
      body(g, V, 138, h * 0.57, 2.1, { f: look, l: f ? WHITE : PAPER });
      for (i = 0; i < 150; i++) { q = i / 150; p = at(1 - q, h); box(g, i % 9 < 2 ? DARK : RED, p[0] - 2, p[1], 4 + p[2] * 0.12, p[2]); box(g, INK, p[0] - 2, p[1] - 1, 4, 1); box(g, INK, p[0] - 2, p[1] + p[2], 4, 1); if (noise(i + 4) > 0.8) box(g, INK, p[0], p[1] + p[2] * noise(i), 3, 2); }
      p = at(min(s, 0.93), h); z = mix(3.2, 1.9, s); body(g, P, p[0] + jump * 4, p[1] + 5 - 74 * sin(min(1, jump) * PI * 0.72), z, { l: f ? RED : WHITE, r: jump * 0.5 }); if (jump) sword(g, p[0] + 30 - jump * 8, p[1] - 74 * sin(jump * PI * 0.72) - 14 + 20 * jump, 1.1, 30, WHITE, RED, INK, 2);
    });
    function min(a, b) { return a < b ? a : b; }
    yield* run(0.95, function (u) { var q = floor(u * 6); s = u * 0.72; if (q !== look) { if (q % 1 === 0) sfx('step', 0.9 + q * 0.1, 0.9); look = q; } wave = 4 + 5 * u; }); look = 1; k.play(V, 'tell_F', 0.2, 0, 2); sfx('hunt_breath', 0.6, 0.8);      // he looks round
    k.play(P, 'leap', 0.12); wave = 22; sfx('cloth', 0.6, 1); yield* run(0.4, function (u) { s = 0.72 + 0.22 * u; jump = u; }); jump = 1; k.play(P, 'ride', 0.06, 1, 1); k.play(V, 'crack', 0.1, 1, 1); X.inn(134, H * 0.36, -0.8); yield* go(X, 0.22); wave = 14; k.play(V, 'kneel', 0.3); yield* run(0.44, function (u) { wave = 14 * (1 - u); });
  });

  // ================================================================ great
  // The ground stands up. He holds on to a sword; you do not
  add('r', 3, 6, 'S', 'tip', function* (X) {
    var P = X.P, V = X.V, k = X.k, A = 0, vx = 38, px = -44, ph = 0, t0 = G.time(), u1 = 0; k.play(P, 'stalk'); k.play(V, 'stalk'); sfx('hunt_silence', 1, 1); sfx('gust', 0.4, 0.8);
    X.page(function (g, h, f) {
      var i, x, t = G.time() - t0, z = 1.8, y; box(g, f ? RED : INK, -20, -20, 220, h + 40); if (f) rays(g, WHITE, 90, h * 0.5 + vx * z - 20, 40, 26); disc(g, f ? INK : WHITE, 90 + sin(A) * 60, h * 0.44 - cos(A) * 40, 54);
      if (ph) streaks(g, G1, 30, -t * 900 * sin(A), 1, 50);
      g.save(); g.translate(90 - 34 * sin(A), h * 0.56 - 30 * sin(A)); g.rotate(A); box(g, INK, -400, 0, 800, 300); box(g, PAPER, -400, 0, 800, 2); G.ground(g, 0, G2, 0, 16, 90); for (i = 0; i < 26; i++) scratch(g, G1, (i - 13) * 22, 8 + noise(i) * 70, (i - 13) * 22 + 14, 14 + noise(i + 4) * 90, 2, i);
      for (i = 0; i < 24; i++) { x = (i - 12) * 21 + noise(i) * 9; if (abs(x - 66) < 12) continue; y = max(0, u1 - noise(i + 30) * 0.5); sword(g, x + y * y * 900, 4 - y * 60 * (0.5 + noise(i)), PI / 2 + (noise(i + 6) - 0.5) * 0.5 + y * 6 * (noise(i + 9) - 0.4), 24, PAPER, i % 3 ? G3 : RED, INK, 1.5); }
      sword(g, 66 * z / 1.5, 8, PI / 2 + 0.2, 30, WHITE, RED, INK, 2);
      body(g, V, vx * z, -1, z, { f: 1, r: ph > 0 ? 0.5 * A : 0 }); body(g, P, px * z, -1, z, {}); if (ph === 2) sword(g, (px + 24) * z, -22 * z, 0.2, 30, WHITE, RED, INK, 2); g.restore();
    });
    yield* run(0.45, function (u) { A = sin(u * 26) * 0.03 * u; if (sin(u * 26) > 0.9) G.shake(4); }); sfx('door_burst', 0.35, 1); step(1); ph = 1; k.play(V, 'skid', 0.3); k.play(P, 'skid', 0.3);
    yield* run(0.8, function (u) { A = 1.4 * u * u * (3 - 2 * u); u1 = u * 0.9; vx = mix(38, 54, u * u); px = mix(-44, -60, u); }); u1 = 1; k.play(V, 'caught', 0.2); sfx('clang', 0.6, 1); G.shake(6); yield* run(0.34, function (u) { u1 = 1 + u; vx = 54 + sin(u * 9) * 2; });
    ph = 2; k.play(P, 'sprint'); sfx('dash', 0.8, 1); step(0.6); yield* run(0.5, function (u) { u1 = 1.4 + u; px = mix(-60, 27, u * u); }); k.play(P, 'thrust', 0.02, 1, 1); X.inn(90, H * 0.5 + 70, 1.2); yield* go(X, 0.26);      // down the ground as down a wall
    sfx('door_burst', 0.3, 1); yield* run(0.42, function (u) { A = 1.4 * (1 - u * u); vx = mix(54, 26, u); px = mix(27, -4, u); ph = 1; }); A = 0; G.shake(13); sfx('land', 0.35, 1); sfx('slam', 0.4, 1); k.play(V, 'slam', 0.2, 1, 4); yield* run(0.4);
  });
  // Two on one blade over nothing. He holds it by its point
  add('r', 5, 6, 'F', 'hang', function* (X) {
    var P = X.P, V = X.V, k = X.k, bend = 0, px = 40, py = 0, vx = 134, ph = 0, t0 = G.time(), u3 = 0; k.play(P, 'dangle', 0.2); k.play(V, 'onstring'); sfx('clang', 0.4, 1); sfx('gust', 0.5, 0.8);
    X.page(function (g, h, f) {
      var i, y = round(h * 0.4), t = G.time() - t0, x, q; box(g, f ? RED : INK, -20, -20, 220, h + 40); disc(g, WHITE, 110, y + 150, 62); if (!f) for (i = 0; i < 9; i++) box(g, i % 3 ? G3 : INK, 60 + noise(i) * 60, y + 100 + noise(i + 4) * 100, 12 + noise(i + 7) * 40, 1 + i % 2); streaks(g, f ? INK : G1, 30, t * 220, 1, 30); if (f) rays(g, INK, 134, y + 20, 50, 26);
      poly(g, G1, [-20, -20, 22, -20, 14, y - 40, 24, y + 10, 10, y + 90, 18, h + 30, -20, h + 30]); for (i = 0; i < 14; i++) scratch(g, i % 3 ? G2 : PAPER, 2, i * 30, 16 + noise(i) * 6, i * 30 + 16, 2, i * 3);      // the wall it is stuck in
      function by(x) { q = clamp((x - 10) / 150, 0, 1); return y + bend * q * q; } for (i = 8; i < 168; i++) { x = i; q = i > 156 ? (168 - i) / 12 : 1; box(g, INK, x, by(x) - 6 * q - 1, 1, 12 * q + 2); box(g, WHITE, x, by(x) - 5 * q, 1, 10 * q); box(g, G2, x, by(x) + 1, 1, 4 * q); }
      if (ph < 3) body(g, V, vx, by(vx) + 92, 2, { f: 1, r: sin(t * 3) * 0.12 }); else body(g, V, vx + u3 * 10, by(vx) - 14 - 84 * sin(u3 * 2.2), 2, { f: 1, r: -u3 * 5 });
      if (ph === 0) body(g, P, px, by(px) + 66, 2, { r: sin(t * 3 + 1) * 0.16 }); else if (ph === 3) body(g, P, px - u3 * 40, by(px) - 6 - 70 * sin(u3 * 2.2), 2, { r: u3 * 3 }); else body(g, P, px, by(px) - 4 - py, 2, { r: ph === 2 ? 0.25 : 0 }); if (ph === 1) sword(g, px + 40, by(px) - 26, 0.5, 26, PAPER, RED, INK, 2);
    });
    yield* run(0.6, function (u) { bend = 30 * ease(u) + sin(u * 20) * 3; }); sfx('leap', 1, 0.8); k.play(P, 'climb', 0.3); yield* run(0.26, function (u) { py = -60 * (1 - u); ph = 1; }); py = 0; k.play(P, 'walk'); sfx('land', 1.2, 0.6);
    yield* run(0.86, function (u) { px = mix(40, 96, u); bend = 30 + 16 * u + sin(u * 26) * 2; if (floor(u * 3) !== u3) { u3 = floor(u * 3); sfx('step', 0.8, 0.9); sfx('clash_s', 0.5, 0.25); } }); k.play(P, 'crouchland', 0.2, 1, 3); sfx('hunt_silence', 1, 1); yield* run(0.42, function () { bend = 46; });      // you look at each other
    ph = 2; k.play(P, 'low', 0.04, 1, 1); px = 100; X.inn(134, H * 0.4 + 50, 1.5); bend = 58; yield* go(X, 0.26); yield* run(0.24, function (u) { bend = 58 + 12 * u; }); ph = 3; k.play(V, 'flung'); k.play(P, 'flip', 0.5); sfx('whoosh_f', 0.4, 1); sfx('bell', 0.7, 0.8); G.shake(9); yield* run(0.5, function (u) { u3 = u; bend = 60 * cos(u * 30) * (1 - u); });      // it springs back, and there is nobody on it
  });
  // He pulls one out of himself, to use it. So you know where it goes
  add('r', 5, 6, 'G', 'own', function* (X) {
    var P = X.P, V = X.V, k = X.k, px = 40, vx = 128, z = 3, ph = 0, pull = 0, sl = [], u1 = 0; k.play(V, 'kneel', 0.3); k.play(P, 'guard', 0.2, 0, 1); sfx('hunt_silence', 1, 1);
    X.page(function (g, h, f) {
      var y = round(h * 0.66), i, s; box(g, f ? RED : INK, -20, -20, 220, h + 40); if (f) rays(g, INK, vx, y - 80, 60, 26); else G.sun(g, ph > 1 ? RED : WHITE, 96, y - 100, 72, X.n > 3 ? 7 : 0); box(g, PAPER, 0, y, 180, 2); G.ground(g, y, G1, 0, 14, 90);
      if (ph === 0) { s = 1 - pull; sword(g, vx - 2 + 12 * s, y - 92 - 60 * pull, PI / 2 + 0.35, 28, WHITE, RED, INK, 3); for (i = 0; i < 6 * pull; i++) box(g, RED, vx - 4 + noise(i) * 14, y - 92 + noise(i + 3) * 40, 3, 6); }
      if (ph < 3) body(g, P, px, y, z, {}); body(g, V, vx, y, z, { f: ph < 5 }); if (ph > 2) body(g, P, px, y, z, { f: 1 });
      if (ph === 1 || ph === 2) sword(g, vx - 60 + (ph === 1 ? 24 : 0), y - (ph === 1 ? 150 : 30), ph === 1 ? -2 : 2.7, 28, WHITE, RED, INK, 3); if (ph === 3) sword(g, vx + 22, y - 128 + sin(G.time() * 40) * 2, -1.2, 28, WHITE, RED, INK, 3);
      for (i = 0; i < sl.length; i++) { s = sl[i]; s[4] -= 0.03; if (s[4] > 0) bar(g, s[5], s[0], y + s[1], mix(s[0], s[2], 1), y + mix(s[1], s[3], 1), max(1, round(12 * s[4]))); }
    });
    k.play(V, 'takehand', 0.5, 0, 1); yield* run(0.85, function (u) { var j = floor(u * 3); pull = (j + ease(part(u * 3 - j, 0.4, 1))) / 3; if (j !== u1) { u1 = j; sfx('yank', 0.5 + j * 0.15, 0.9); G.shake(3); } }); sfx('draw', 0.4, 1); X.shown({ p: X.was.p, r: X.was.r - 1 }); u1 = 0; ph = 1; k.play(V, 'heave', 0.2, 0, 0); blood(vx, H * 0.66 - 100, -PI / 2, 18); step(1); yield* run(0.42);      // five again: no, four. The other one is in his hand
    ph = 2; k.cut(V, 'strike', 0.1); yield* run(0.1, function (u) { vx = 128 - 22 * u; }); sl.push([150, -190, 40, 4, 1, WHITE]); sfx('cut_big', 0.8, 1); sfx('parry', 0.7, 1); G.shake(8); k.play(P, 'deflect', 0.2); yield* run(0.24, function (u) { px = 40 - 8 * u; });
    k.cut(V, 'slash2', 0.12); yield* run(0.12); sl.push([176, -34, 0, -60, 1, RED]); sfx('cut_big', 0.6, 1); k.play(P, 'slide', 0.3, 1, 3); yield* run(0.3, function (u) { px = mix(32, 156, ease(u)); }); sfx('whoosh_s', 0.8, 1);      // under both of them, and behind him
    ph = 3; k.play(P, 'graspwrist', 0.12); k.play(V, 'wristheld', 0.2); sfx('guard_up', 0.5, 1); G.shake(5); vx = 92; px = 152; sfx('hunt_heart', 1, 1, { rate: 0.6 }); yield* run(0.7, function (u) { vx = 92 + sin(u * 44) * 1.6 + 6 * u; px = 152 + 2 * u; }); ph = 4; k.play(P, 'press', 0.06, 1, 2); k.play(V, 'crack', 0.06, 1, 1);
    X.inn(vx, H * 0.66 - 80, 3.4); yield* go(X, 0.28); ph = 5; k.play(V, 'kneel', 0.3); k.play(P, 'kick', 0.24, 1, 3); sfx('hit', 0.5, 1); yield* run(0.5, function (u) { vx = mix(98, 56, k.eOut(u)); }); 
  });

  // ================================================================ every sword there is
  add('r', 5, 6, '!', 'field', function* (X) {
    var P = X.P, V = X.V, k = X.k, lift = 0, turn = 0, rush = 0, ph = 0, t0 = G.time(), px = 38, N = 72, z = 2, j = -1; k.play(P, 'regard', 0.4, 0, 2); k.play(V, 'stagger', 0.6, 2, 3); sfx('hunt_silence', 1, 1);
    X.page(function (g, h, f) {
      var y = round(h * 0.68), i, a, r, x, w, q, x0, cx = 128, cy = y - 44, t = G.time() - t0, l; box(g, f ? WHITE : INK, -20, -20, 220, h + 40);
      if (!f) { l = 60 + 60 * lift; G.sun(g, RED, 100, y - 60 - 20 * lift, l, 4 + 26 * lift); if (rush) rays(g, G1, cx, cy, 200 - rush * 150, 30); } else rays(g, RED, cx, cy, 40, 34);
      box(g, f ? INK : PAPER, 0, y, 180, 2); G.ground(g, y, f ? G3 : G1, 0, 16, 90);
      for (w = 0; w < 2; w++) {
        if (w) { body(g, V, cx, y, z, { f: 1, l: f ? RED : PAPER, c: f ? INK : undefined }); body(g, P, px, y, z, { l: f ? RED : PAPER, c: f ? INK : undefined }); if (ph < 2) sword(g, px + 14, y - 96, -PI / 2, 24, WHITE, RED, INK, 2); }
        for (i = 0; i < N; i++) {                                                          // out of the ground, into a wheel round him, every point at him
          if ((i & 1) !== w) continue; x0 = (i * 37 % 200) - 10; q = clamp(lift * 1.9 - noise(i) * 0.9, 0, 1); q = ease(q); a = i / N * 2 * PI + turn * (w ? 1 : -0.7); r = (112 + noise(i + 6) * 90) * (1 - rush * (0.5 + noise(i + 2) * 0.32)); x = mix(x0, cx + cos(a) * r, q); r = mix(y + 4 + noise(i + 40) * 60, cy + sin(a) * r * 1.15, q); if (x < -30 || x > 210) continue;
          sword(g, x, r, mix(PI / 2 + (noise(i + 9) - 0.5) * 0.4 + (lift ? sin(t * 40 + i) * 0.05 * (1 - q) : 0), Math.atan2(cy - r, cx - x), q), 24, f ? INK : w ? WHITE : G3, f ? RED : w ? RED : G2, f ? null : INK, w ? 1.6 : 1);
        }
      }
    });
    yield* run(0.55); sfx('gust', 0.4, 1); sfx('mind', 0.4, 0.8); yield* run(1.15, function (u, dt) { lift = u; turn += dt * 0.7 * u; if (floor(u * 6) !== j) { j = floor(u * 6); sfx('yank', 0.6 + j * 0.1, 0.8); sfx('clank', 0.6 + j * 0.1, 0.5); G.shake(2 + j); } }); k.play(V, 'w2_open', 0.4); sfx('hunt_silence', 1, 1); yield* run(0.5, function (u, dt) { turn += dt * 0.5; });      // he opens his arms
    ph = 2; k.play(P, 'sprint'); sfx('dash', 0.6, 1); sfx('whoosh_f', 0.4, 1); yield* run(0.3, function (u, dt) { px = mix(38, 92, u * u); rush = u * u; turn += dt; }); k.play(P, 'thrust', 0.02, 1, 1); k.play(V, 'crack', 0.02, 1, 1); rush = 1; X.inn(128, H * 0.68 - 50, -0.5); M.buzz([120, 40, 80]); yield* go(X, 0.4); sfx('glass_storm', 0.5, 1); k.play(V, 'stagger', 0.4, 2, 3);
    yield* run(0.6, function (u) { rush = 1 - ease(u) * 0.6; lift = 1; if (floor(u * 4) !== j) { j = floor(u * 4); sfx('clank', 0.5 + j * 0.1, 0.8); } }); 
  });

  // ================================================================ INTO YOU. He does it otherwise
  // Thrown from where he stands. It takes you with it
  add('p', 1, 2, 'S', 'spear', function* (X) {
    var k = X.k, a = X.a, B = X.B, c = X.S.st.cam, d = face(X), A = T.aux; up(X, a, 'guard'); if (abs(a.x - B.x) < 70) { k.play(B, 'flip', 0.22); k.hop(B, a.x - d * 84, 12, 0.22); yield 0.22; } k.play(B, 'heave', 0.3, 0, 0); sfx('yank', 0.6, 1); c.zf = 1.3; c.hold = B.x + d * 20; yield 0.26; k.play(B, 'hurl', 0.14, 2, 4); sfx('whoosh_f', 0.5, 1); c.hold = a.x; T.fly(B.x + d * 20, -44, a.x - d * 4, -18, 0.09, { a: d > 0 ? 0.3 : PI - 0.3 }); yield 0.08; A.air.length = 0;
    hitS(X, B.x, -50, a.x + d * 10, -16, WHITE); k.play(a, 'launch', 0.2); k.go(a, a.x + d * 32, 0.14, k.eOut); k.lift(a, -10, 0.1); yield 0.14; k.play(a, 'slamwall', 0.4, 1, 4); k.lift(a, 0, 0.1, k.eIn); k.ring(a.x, 0, 30, 0.24, 0.2, INK, 4); sfx('land', 0.6, 1); step(); yield 0.4;
  });
  // Lifted by the throat, and slowly
  add('p', 1, 2, 'G', 'throat', function* (X) {
    var k = X.k, a = X.a, B = X.B, c = X.S.st.cam, d = face(X); up(X, a, 'stagger'); k.play(B, 'walk', 0.3); k.go(B, a.x - d * 50, 0.2, k.eLin); step(); yield 0.2; k.pair(B, a, 'catch', 'caught', 43, 0); sfx('guard_up', 0.5, 1); yield 0.1; k.shake(2); c.zf = 2; c.hold = (a.x + B.x) / 2; k.lift(a, -17, 0.16); k.go(B, a.x - d * 30, 0.16, k.eOut); yield 0.32; sfx('draw', 0.5, 0.8); yield 0.1;
    hitS(X, a.x - d * 26, -41, a.x + d * 40, -47); yield 0.26; c.zf = 0; c.hold = null; k.play(B, 'hurl', 0.2, 2, 4); k.play(a, 'flung'); k.hop(a, a.x + d * 44, 12, 0.24); a.land = 'tumble'; yield 0.4;
  });
  // Your own shadow has more swords in it than you have
  add('p', 1, 2, 'F', 'shadow', function* (X) {
    var P = X.P, V = X.V, k = X.k, ph = 0, u1 = 0, up_ = 0; k.play(P, 'idle'); sfx('hunt_silence', 1, 1);
    X.page(function (g, h, f) {
      var y = round(h * 0.46), i, x = 62, L; box(g, f ? RED : PAPER, -20, -20, 220, h + 40); if (!f) G.sun(g, INK, 46, y - 74, 26); else rays(g, INK, x, y - 30, 50, 24); box(g, INK, 0, y - 8, 180, 1); G.ground(g, y, f ? INK : G3, 0, 16, 130);
      g.save(); g.translate(x, y); L = mix(1.5, 2.6, u1); g.transform(1, 0, -0.42, -1, 0, 0); if (ph === 0) G.fig(g, P, 0, 0, 2.4, INK, false); else G.fig(g, V, 0, 0, L, INK, true); g.restore();      // it lies in front of you. It is not yours
      if (up_) for (i = 0; i < 5; i++) scratch(g, INK, x + 6 + i * 3, y + 40, mix(x + 6 + i * 3, x + 2, up_), mix(y + 40, y - 20, up_), 5, i * 4); if (up_) sword(g, mix(x + 20, x - 3, up_), mix(y + 50, y - 66, up_), -1.75, 32, WHITE, INK, INK, 2);
      body(g, P, x, y - (f ? 8 : 0), 2.4, { l: WHITE, f: ph === 2 });
    });
    yield* run(0.42); ph = 1; k.play(V, 'stand', 0.1); sfx('mind', 0.4, 0.8); yield* run(0.36, function (u) { u1 = u; }); k.play(V, 'tell_S', 0.2, 0, 3); k.play(P, 'turnaway', 0.2, 0, 1); ph = 2; yield* run(0.3); sfx('whoosh_s', 0.5, 1); yield* run(0.09, function (u) { up_ = u; }); k.play(P, 'bentback', 0.02, 1, 1); X.inn(60, H * 0.46 - 50, -PI / 2); yield* go(X, 0.2); k.play(P, 'kneel', 0.2); yield* run(0.34, function (u) { up_ = 1 - u * 0.5; });
  });
  // You run. A hand comes into the picture
  add('p', 3, 4, 'S', 'haul', function* (X) {
    var P = X.P, V = X.V, k = X.k, off = 0, hx = -120, shut = 0, px = 84, ph = 0, j = 0, dy = 0; k.play(P, 'sprint'); sfx('dash'); sfx('hunt_breath', 1, 1);
    X.page(function (g, h, f) {
      var y = round(h * 0.6), i, x, s, q; box(g, f ? RED : PAPER, -20, -20, 220, h + 40); if (f) rays(g, WHITE, 60, y - 60, 60, 24);
      if (ph < 2) { G.sun(g, INK, 140, y - 90, 30); streaks(g, G3, 24, off * 2, 0, 30); box(g, INK, 0, y, 180, 1); G.ground(g, y, G3, off, 18, 110); for (i = 0; i < 6; i++) { x = ((i * 44 - off * 1.2) % 264 + 264) % 264 - 40; sword(g, x, y + 20 + (i % 3) * 22, PI / 2 + (noise(i) - 0.5) * 0.5, 30, WHITE, INK, INK, 2); } body(g, P, px, y, 2.2, { l: WHITE }); }
      else { box(g, INK, 0, y + 34, 180, 2); G.ground(g, y + 34, G3, 0, 18, 110); body(g, V, 122, y + 34, 3.2, { f: 1, l: f ? WHITE : PAPER }); body(g, P, 44, y + 4 + dy * 0.34, 2.6, { l: f ? INK : PAPER, r: -0.2 }); if (f) sword(g, 30, y - 40, PI, 36, WHITE, INK, INK, 3); }
      if (ph < 2) {                                                                        // four fingers and a thumb, as long as you are
        x = hx; s = y - 46; poly(g, INK, [x - 160, s - 46, x + 10, s - 34, x + 30, s - 8, x + 26, s + 34, x - 6, s + 48, x - 160, s + 80]); for (i = 0; i < 5; i++) scratch(g, RED, x - 90 + i * 9, s - 42 + i, x - 104 + i * 9, s + 62, 5, i * 5);      // the wraps round it
        for (i = 0; i < 4; i++) { q = s - 30 + i * 19; bar(g, INK, x + 18, q, x + 52, q - 6 + i * 2, 15); bar(g, INK, x + 52, q - 6 + i * 2, x + 52 + 24 * (1 - shut * 1.3), q + 4 + shut * 12, 12); bar(g, G2, x + 22, q - 5, x + 50, q - 11 + i * 2, 2); box(g, WHITE, x + 48, q - 12 + i * 2, 5, 3); } bar(g, INK, x, s + 40, x + 44, s + 58 - shut * 20, 15);
      }
    });
    yield* run(0.62, function (u, dt) { off += 260 * dt; hx = mix(-120, 8, u * u); if (floor(u * 4) !== j) { j = floor(u * 4); sfx('step', 1.3, 0.8); step(0.5 + u * 0.5); } }); sfx('hunt_silence', 1, 1); yield* run(0.2, function (u, dt) { off += 260 * dt; hx = 8 + 10 * u; }); yield* run(0.07, function (u) { shut = u; }); shut = 1; k.play(P, 'caught', 0.2, 1, 3); G.shake(9); sfx('guard_up', 0.4, 1); sfx('hit', 0.6, 0.8); k.hold(0.08); yield* run(0.1); 
    sfx('whoosh_f', 0.5, 1); yield* run(0.16, function (u) { hx = 18 - 180 * u * u; px = 84 - 180 * u * u; }); ph = 2; k.play(P, 'caught', 0.3, 3, 4); k.play(V, 'thrust', 0.24, 0, 0); yield* run(0.22); k.play(V, 'thrust', 0.02, 1, 1); X.inn(50, H * 0.6 - 60, PI); yield* go(X, 0.22); yield* run(0.36, function (u) { dy = 90 * u * u; });
  });
  // Up to the sun with you, and a nail
  add('p', 3, 4, 'G', 'nailed', function* (X) {
    var P = X.P, V = X.V, k = X.k, u1 = 0, n = 0, slide = 0, ph = 0; k.play(P, 'flung'); k.play(V, 'hurl', 0.24, 2, 4); sfx('whoosh_f', 0.4, 1); sfx('hit', 0.5, 1);
    X.page(function (g, h, f) {
      var cx = 90, cy = round(h * 0.38), r = 74, i, a, x, y, e; box(g, f ? RED : INK, -20, -20, 220, h + 40); streaks(g, G1, 26, -u1 * 300, 1, 30); disc(g, f ? INK : RED, cx, cy, r + 4); disc(g, WHITE, cx, cy, r);
      if (n >= 1) for (i = 0; i < 11; i++) { a = i * 0.571 + 0.3; e = clamp(0.4 + slide * 1.4, 0, 1) * r * (0.7 + noise(i) * 0.4); x = cx + cos(a) * e * 0.5 + (noise(i + 3) - 0.5) * 16; y = cy + sin(a) * e * 0.5; scratch(g, INK, cx, cy, x, y, 4, i); scratch(g, INK, x, y, cx + cos(a) * e, cy + sin(a) * e, 2, i + 40); }
      box(g, INK, 0, h * 0.86, 180, h); box(g, PAPER, 0, h * 0.86, 180, 1); if (ph < 2) body(g, V, 40, h * 0.86, 1.5, { r: 0 });
      e = k.eOut(min(1, u1)); body(g, P, mix(60, cx, e), mix(h * 0.8, cy + 50 + slide * 14, e), mix(1.2, 2.4, e), { l: u1 < 1 ? PAPER : RED, r: u1 < 1 ? u1 * 13 : 0, c: u1 < 1 ? undefined : INK });
      if (n > 0) { e = n * n; sword(g, mix(20, cx + 1, e), mix(h * 0.9, cy + 2 + slide * 8, e), mix(-1.0, -0.86, e), 40, WHITE, RED, INK, mix(8, 3, e)); }
      if (slide) for (i = 0; i < 5; i++) box(g, RED, cx - 10 + i * 5, cy + 6, 2, (20 + noise(i) * 70) * slide);
    });
    function min(a, b) { return a < b ? a : b; }
    yield* run(0.46, function (u) { u1 = u; }); u1 = 1; k.play(P, 'dangle', 0.2); G.shake(7); sfx('slam', 0.7, 1); sfx('bell', 0.5, 0.8); yield* run(0.34); sfx('yank', 0.5, 1); step(); k.play(V, 'heave', 0.1, 0, 0); yield* run(0.22); k.play(V, 'hurl', 0.14, 2, 4); sfx('whoosh_f', 0.4, 1); yield* run(0.16, function (u) { n = u; }); n = 1;
    X.inn(90, H * 0.38, -PI / 2); yield* go(X, 0.26); sfx('glass_storm', 0.5, 0.8); k.play(P, 'crack', 0.3, 1, 4); yield* run(0.75, function (u) { slide = u; });
  });
  // It rains. You find a way through. He is what comes last
  add('p', 3, 4, 'F', 'rain', function* (X) {
    var P = X.P, V = X.V, k = X.k, t = 0, px = 90, N = 30, hit = [], vy = -200, ph = 0, WAY = [90, 60, 112, 74, 104], j = -1; for (var i = 0; i < N; i++) hit.push(0.24 + i * 0.058); k.play(P, 'guard', 0.2, 0, 1); sfx('gust', 0.5, 0.8);
    X.page(function (g, h, f) {
      var y = round(h * 0.66), i, x, q, w; box(g, f ? RED : INK, -20, -20, 220, h + 40); if (f) rays(g, WHITE, px, y - 40, 50, 26); else { G.sun(g, WHITE, 90, y - 120, 60, 6); streaks(g, G1, 20, -t * 700, 1, 60); } box(g, PAPER, 0, y, 180, 2); G.ground(g, y, G1, 0, 14, 90);
      for (w = 0; w < 2; w++) { for (i = 0; i < N; i++) { if ((i % 3 === 0) === !w) continue; x = noise(i * 5 + 2) * 190 - 5; if (abs(x - WAY[clamp(floor((hit[i] - 0.1) / 0.4), 0, 4)]) < 19) x += x < 90 ? -26 : 26; q = (t - hit[i]) / 0.16; if (q < -1) continue; if (q < 0) { sword(g, x - q * 20, y + (w ? 14 : 2) + q * 330, PI / 2 + 0.06, 32, WHITE, RED, null, 2); box(g, G2, x - q * 20 + 6, y + q * 330 - 200, 1, 130); } else sword(g, x, y + (w ? 16 : 4), PI / 2 + (noise(i) - 0.5) * 0.24 + (q < 2 ? sin(q * 14) * 0.12 * (2 - q) : 0), 32, w ? WHITE : G3, w ? RED : G2, INK, 2); } if (!w) body(g, P, px, y, 2.2, {}); }
      if (vy > -200) { body(g, V, px + 6, y - 60 + vy, 2.2, { f: 1, l: f ? WHITE : RED }); sword(g, px + 1, y - 26 + (f || ph ? 0 : vy), PI / 2, 34, WHITE, RED, INK, 2); }
    });
    yield* run(2.0, function (u, dt) { var q = floor(u * 5), a; t += dt; if (q > j && q < 5) { j = q; k.play(P, ['guard', 'dash', 'slide', 'flip', 'dash'][q], 0.3); P.flip = WAY[q] < px; sfx('dash', 1 + q * 0.1, 0.7); } a = WAY[clamp(j, 0, 4)]; px += (a - px) * clamp(dt * 11, 0, 1); q = floor((t - 0.24) / 0.11); if (q !== N) { N = N; if (q !== ph && t > 0.24) { ph = q; sfx('clank', 0.7 + noise(q) * 0.5, 0.6); G.shake(2); } } });      // left, right, under, over
    ph = 0; sfx('hunt_silence', 1, 1); k.play(P, 'stand', 0.2); yield* run(0.34); k.play(V, 'ride', 0.1, 1, 1); k.play(P, 'bentback', 0.2, 0, 1); sfx('whoosh_s', 0.4, 1); yield* run(0.13, function (u) { vy = -199 * (1 - u); }); vy = 0; ph = 1; k.play(P, 'kneel', 0.02, 1, 1); X.inn(px, H * 0.66 - 50, -PI / 2); yield* go(X, 0.26); yield* run(0.4);
  });
  // He is as tall as he always was. It is you
  add('p', 5, 6, '', 'tower', function* (X) {
    var P = X.P, V = X.V, k = X.k, z = 2, sy = -160, ph = 0, push = 0, hd = 53, j = 0, open = 0; k.play(V, 'stand', 0.4); k.play(P, 'idle'); sfx('hunt_silence', 1, 1); sfx('mind', 0.3, 1);
    X.page(function (g, h, f) {
      var y = round(h * 0.72), i, w, x = 58, b; box(g, f ? WHITE : RED, -20, -20, 220, h + 40); if (!f) { G.sun(g, WHITE, 90, y - 130, 88, 8); } else rays(g, RED, x, y - 30, 40, 34); body(g, V, 124 + z * 2.4, max(y + 6 * z, h * 0.17 + hd * z), z, { f: 1, l: f ? RED : INK, c: f ? INK : undefined }); box(g, INK, 0, y, 180, h); box(g, f ? RED : PAPER, 0, y, 180, 2); G.ground(g, y, G1, 0, 14, 80);
      if (open) for (i = 0; i < 9; i++) { w = (i - 4) * 0.5; scratch(g, i & 1 ? PAPER : RED, x, y + 2, x + sin(w) * 130 * open, y + 6 + cos(w) * 90 * open, 4, i * 5); }
      b = y + sy; w = 11; if (ph) { poly(g, INK, [x - w - 2, -30, x + w + 2, -30, x + w + 2, b - 30, x, b + 4, x - w - 2, b - 30]); poly(g, f ? RED : WHITE, [x - w, -30, x + w, -30, x + w, b - 30, x, b, x - w, b - 30]); poly(g, G2, [x + 2, -30, x + w, -30, x + w, b - 30, x + 2, b - 4]); }      // a point as wide as you
      body(g, P, x, y + push, 1.9, { l: f ? INK : WHITE, c: f ? WHITE : undefined });
    });
    yield* run(1.0, function (u) { var q = floor(u * 4); z = 2 + (q + ease(part(u * 4 - q, 0, 0.5))) * 1.1; if (q !== j) { j = q; step(1); sfx('land', 0.4, 1); G.shake(5 + q); } }); z = 6.4; hd = 46; k.play(V, 'press', 0.3, 0, 0); k.play(P, 'turnaway', 0.2, 0, 1); sfx('draw', 0.3, 1); yield* run(0.42);
    ph = 1; k.play(P, 'press', 0.16, 0, 2); sfx('whoosh_f', 0.3, 1); yield* run(0.2, function (u) { sy = mix(-300, -56, u * u); }); sfx('clang', 0.3, 1); G.shake(12); k.hold(0.1); k.play(V, 'press', 0.3, 0, 1); hd = 50; sfx('hunt_heart', 1, 1, { rate: 0.5 });      // you hold it. For a while
    yield* run(1.05, function (u) { sy = -56 + 30 * u * u + sin(u * 60) * 1.5; push = 5 * u; open = u * 0.4; if (u > 0.55 && ph === 1) { ph = 2; k.play(P, 'crouchland', 0.3, 1, 2); sfx('guard_break', 0.5, 1); } }); sy = 6; X.inn(58, H * 0.72 - 20, -PI / 2); yield* go(X, 0.34); open = 1; k.play(P, 'slam', 0.1, 2, 4); sfx('door_burst', 0.3, 1); yield* run(0.55, function (u) { open = 1 + u; });
  });
  // All points look at you
  add('p', 5, 6, '!', 'circle', function* (X) {
    var P = X.P, V = X.V, k = X.k, r = 150, t0 = G.time(), i, ph = 0, N = 40, j; k.play(P, 'guard', 0.3, 0, 1); sfx('hunt_silence', 1, 1);
    X.page(function (g, h, f) {
      var cx = 90, cy = round(h * 0.5), i, a, q; box(g, f ? RED : ph === 2 ? INK : PAPER, -20, -20, 220, h + 40);
      if (ph === 2) { G.sun(g, RED, 118, cy - 40, 60, 10); box(g, PAPER, 0, cy + 60, 180, 2); G.ground(g, cy + 60, G1, 0, 14, 70); body(g, V, 146, cy + 60, 3, { f: 1 }); body(g, P, 62, cy + 60, 3, {}); return; }
      if (!f) for (i = 0; i < 18; i++) scratch(g, G3, cx + cos(i) * 70, cy + sin(i) * 90, cx + cos(i + 0.3) * 80, cy + sin(i + 0.3) * 100, 2, i); if (f) rays(g, INK, cx, cy, 40, 40);
      for (q = 0; q < 2; q++) for (i = 0; i < N; i++) { a = i / N * 2 * PI + q * 0.08 + (q ? 0.15 : -0.1) * (150 - r) / 50; sword(g, cx + cos(a) * (r + q * 34), cy + sin(a) * (r + q * 34) * 1.12, a + PI + sin(G.time() * 30 + i) * 0.015, 34, q ? G2 : i % 7 ? INK : RED, q ? G2 : INK, f ? null : WHITE, q ? 1.4 : 2); }
      body(g, P, cx, cy + 26, 2.2, { l: WHITE, c: f ? INK : undefined });
    });
    for (i = 0; i < 4; i++) { j = r; P.flip = !!(i & 1); if (i) k.play(P, 'guard', 0.16, 0, 1); step(1); sfx('clash_s', 0.5 + i * 0.1, 0.8); G.shake(3 + i); yield* run(0.13, function (u) { r = j - 27 * ease(u); }); yield* run(0.24 - i * 0.03); } sfx('hunt_silence', 1, 1); k.play(P, 'stand', 0.2); yield* run(0.4);      // there is no more to do. You stand up straight
    yield* run(0.06, function (u) { r = 42 - 30 * u; }); k.play(P, 'crack', 0.02, 1, 1); X.inn(90, H * 0.5, -PI / 2); M.buzz([140, 40, 90]); yield* go(X, 0.42); ph = 2; P.flip = false; k.play(P, 'stagger', 0.5, 2, 3); k.play(V, 'stand', 0.3); yield* run(0.7); k.play(P, 'kneel', 0.4); sfx('land', 0.5, 0.9); yield* run(0.5);
  });

  // ================================================================ INTO BOTH, in one scene
  // They go by. Each has what the other had in his hand
  add('x', 1, 2, '', 'trade', function* (X) {
    var k = X.k, P = X.P, V = X.V, c = X.S.st.cam, d = T.sgn(V.x - P.x), m = clamp((P.x + V.x) / 2, 70, 110), a = up(X, P, 'land'), b = up(X, V, 'land'); P.flip = d < 0; V.flip = d > 0; yield a || b ? 0.2 : 0.12; k.play(P, 'sprint'); k.play(V, 'sprint'); P.trail = V.trail = 0.5; k.go(P, m - d * 16, 0.17, k.eIn); k.go(V, m + d * 16, 0.17, k.eIn); sfx('dash'); yield 0.17;
    k.play(P, 'thrust', 0.02, 1, 1); k.play(V, 'thrust', 0.02, 1, 1); X.inn(0, 0); k.halt(P); k.halt(V); P.x = m - d * 25; V.x = m + d * 25; c.zf = 1.6; c.hold = m; k.line(m - 90, -28, m + 90, -24, 6, 0.24); k.hold(0.2); yield 0.02; P.white = V.white = 50; k.play(P, 'skid', 0.3); k.play(V, 'skid', 0.3); k.go(P, m + d * 40, 0.24, k.eOut); k.go(V, m - d * 40, 0.24, k.eOut); P.skid = V.skid = 0.3; k.blood(P.x, -26, 12, -PI / 2); k.blood(V.x, -34, 12, -PI / 2); yield 0.26;
    k.play(P, 'stand', 0.1); k.play(V, 'stand', 0.1); c.zf = 1.25; c.hold = m; sfx('hunt_silence', 1, 0.8); yield 0.3; k.play(P, 'crack', 0.2, 0, 2); k.play(V, 'crack', 0.2, 0, 2); sfx('hunt_breath', 0.8, 0.8); yield 0.34;      // both look down
  });
  // Two pictures, one hand
  add('x', 1, 2, '', 'mirror', function* (X) {
    var P = X.P, V = X.V, k = X.k, u1 = 0, gap = 0, sw = 0; k.play(P, 'land', 0.3); k.play(V, 'land', 0.3); sfx('hunt_silence', 1, 1);
    X.page(function (g, h, f) {
      var m = round(h * 0.5), w; for (w = 0; w < 2; w++) {
        g.save(); g.beginPath(); g.rect(-20, w ? m + gap : -20, 220, w ? h : m + 20 - gap); g.clip(); if (w) { g.translate(180, h); g.rotate(PI); } var y = m - gap - 14, A = w ? V : P, B = w ? P : V, bg = !!w !== !!sw ? PAPER : INK, li = bg === INK ? PAPER : WHITE; box(g, f ? RED : bg, -20, -20, 220, h); if (f) rays(g, bg, 96, y - 50, 40, 20); else G.sun(g, bg === INK ? WHITE : INK, 104, y - 70, 42);
        box(g, bg === INK ? PAPER : INK, 0, y, 180, 1); body(g, B, 130, y, 2.2, { f: 1, l: li }); body(g, A, mix(30, 82, u1), y, 2.2, { l: li }); if (u1) sword(g, mix(66, 124, u1), y - 50, 0.05, 28, WHITE, RED, INK, 2); g.restore();
      }
      box(g, RED, 0, m - gap, 180, gap * 2 + 2); 
    });
    yield* run(0.42, function (u) { gap = 3 * u; }); k.play(P, 'sprint'); k.play(V, 'sprint'); sfx('dash', 0.8, 1); yield* run(0.24, function (u) { u1 = u * u; }); u1 = 1; k.play(P, 'thrust', 0.02, 1, 1); k.play(V, 'thrust', 0.02, 1, 1); X.inn(110, H * 0.25, 0); blood(70, H * 0.72, PI, 20); yield* go(X, 0.24); sw = 1; k.play(P, 'crack', 0.1, 1, 2); k.play(V, 'crack', 0.1, 1, 2); sfx('clang', 0.4, 0.8); yield* run(0.55, function (u) { gap = 3 + 22 * u * u; });
  });
  // One blade is long enough for two
  add('x', 3, 4, '', 'spit', function* (X) {
    var P = X.P, V = X.V, k = X.k, u1 = 0, sag = 0, ph = 0, t0 = G.time(), dr = 0; k.play(P, 'air', 0.2); k.play(V, 'air', 0.2); sfx('leap', 0.8, 1);
    X.page(function (g, h, f) {
      var y = round(h * 0.42), i, q, t = G.time() - t0, s = ph ? sin(t * 5) * 0.1 : 0, x; box(g, f ? RED : INK, -20, -20, 220, h + 40); if (!f) G.sun(g, WHITE, 90, y + 30, 82, X.n > 2 ? 8 : 0); else rays(g, INK, 90, y, 60, 28);
      for (i = -1; i < 2; i += 2) sword(g, 90 + i * 84, h * 0.86, PI / 2 + i * 0.03, 92, G2, G2, INK, 3); box(g, INK, 0, h * 0.82, 180, h); box(g, PAPER, 0, h * 0.82, 180, 1); G.ground(g, h * 0.82, G1, 0, 12, 50);
      function by(x) { q = (x - 8) / 164; return y + sag * 4 * q * (1 - q); }
      if (ph) for (i = 4; i < 176; i++) { if (dr && abs(i - 90) < 4 + dr * 30) continue; q = i > 160 ? (176 - i) / 16 : 1; box(g, INK, i, by(i) - 4 * q - 1, 1, 8 * q + 2); box(g, WHITE, i, by(i) - 3 * q, 1, 6 * q); } if (ph) { sword(g, 10, by(8), PI, 9, WHITE, RED, INK, 4); }
      q = ph ? 1 : k.eOut(u1); x = mix(-20, 58, q); body(g, P, x, mix(h * 0.8, by(58) + 42, q) + dr * dr * 170, 2.1, { r: s + (ph ? 0.15 : 0), l: PAPER }); body(g, V, mix(200, 104, q), mix(h * 0.8, by(104) + 56, q) + dr * dr * 150, 2.1, { f: 1, r: -s - (ph ? 0.15 : 0), l: PAPER });
      if (ph && !dr) for (i = 48; i < 110; i++) if (i < 60 || i > 98) { box(g, INK, i, by(i) - 4, 1, 8); box(g, WHITE, i, by(i) - 3, 1, 6); }      // it goes in here and comes out there
    });
    yield* run(0.32, function (u) { u1 = u; }); ph = 1; sfx('whoosh_s', 0.6, 1); X.inn(92, H * 0.42, -PI / 2); yield* go(X, 0.26); k.play(P, 'caught', 0.3, 3, 4); k.play(V, 'float'); sfx('clang', 0.4, 1); yield* run(1.0, function (u) { sag = 20 * ease(min(1, u * 2)) + sin(u * 30) * 3 * (1 - u) + 14 * u; if (u > 0.3 && u1 !== 2) { u1 = 2; sfx('hunt_breath', 0.8, 1); } if (u > 0.7 && u1 !== 3 && u1 === 2) { u1 = 3; sfx('hunt_breath', 0.6, 0.8); } });      // they swing a little
    u1 = 1; sfx('guard_break', 0.5, 1); sfx('clang', 0.8, 1); G.shake(9); k.play(P, 'fall', 0.2); k.play(V, 'undone'); yield* run(0.4, function (u) { dr = u; });
  });
  function min(a, b) { return a < b ? a : b; }
  // On their knees, each pulls the other nearer by what is stuck in him
  add('x', 3, 4, '', 'oars', function* (X) {
    var P = X.P, V = X.V, k = X.k, g0 = 52, i, tilt = 0, u0; k.play(P, 'kneel', 0.3); k.play(V, 'kneel', 0.3); sfx('hunt_silence', 1, 1);
    X.page(function (g, h, f) {
      var y = round(h * 0.68), z = 2.4, c = 86 + tilt, q, a, j; box(g, f ? INK : PAPER, -20, -20, 220, h + 40); if (f) rays(g, RED, c, y - 40, 46, 26); else { G.sun(g, INK, 90, y - 76, 60, 5); streaks(g, G3, 16, G.time() * 60, 0, 30); } box(g, INK, 0, y, 180, 2); G.ground(g, y, G3, 0, 16, 90);
      body(g, V, c + g0, y, z, { f: 1, l: WHITE }); body(g, P, c - g0, y, z, { l: WHITE });
      for (j = -1; j < 2; j += 2) { q = c + j * (g0 - 20); a = y - (j > 0 ? 44 : 53); sword(g, q + j * 12, a + j * 3, j > 0 ? 0.08 : PI - 0.08, 30, WHITE, RED, INK, 2); }      // each has the other's hilt
    });
    for (i = 0; i < 3; i++) { u0 = g0; sfx('hunt_breath', i & 1 ? 0.55 : 1, 1); yield* run(0.2); sfx('yank', 0.5 + i * 0.1, 1); (i & 1 ? k.play(P, 'crack', 0.3, 0, 2) : k.play(V, 'crack', 0.3, 0, 2)); G.shake(4 + i * 2); blood(i & 1 ? 60 : 120, H * 0.68 - 60, i & 1 ? PI : 0, 8); yield* run(0.24, function (u) { g0 = u0 - 6 * k.eOut(u); tilt = (i & 1 ? 9 : -9) * sin(u * PI); }); yield* run(0.12); (i & 1 ? k.play(P, 'kneel', 0.2) : k.play(V, 'kneel', 0.2)); }      // he, you, he
    sfx('hunt_heart', 1, 1, { rate: 0.6 }); yield* run(0.44); k.play(P, 'press', 0.02, 0, 0); k.play(V, 'thrust', 0.02, 0, 0); g0 = 27; X.inn(104, H * 0.68 - 44, 0); blood(66, H * 0.68 - 44, PI, 24); yield* go(X, 0.3); k.play(P, 'hit', 0.3, 1, 2); k.play(V, 'hit', 0.3, 1, 2); yield* run(0.45, function (u) { g0 = mix(27, 58, k.eOut(u)); });
  });
  // They fall for miles, and use the time. Nothing in their backs while they turn: two bodies, two blades, and air between them
  add('x', 5, 6, '', 'miles', function* (X) {
    var P = X.P, V = X.V, k = X.k, t = 0, a = 0, gr = 0, z = 1.9, ph = 0, u1 = 0, gap = 62, out = 0, i; k.play(P, 'float'); k.play(V, 'float'); X.strip(true); sfx('gust', 0.7, 1); sfx('whoosh_f', 0.3, 1);
    X.page(function (g, h, f) {
      var cx = 90, cy = round(h * 0.42), i, x, y, r, e, c; box(g, f ? RED : ph === 2 ? PAPER : INK, -20, -20, 220, h + 40); if (f) rays(g, INK, cx, cy, 96, 26);
      if (ph < 2) {
        r = 12 + gr * gr * 230; if (!f) { disc(g, RED, cx, h * 1.02 + r * 0.3, r * 1.3 + 8); disc(g, PAPER, cx, h * 1.02 + r * 0.3, r * 1.3); for (i = 0; i < 26; i++) box(g, i % 4 ? G2 : INK, cx + cos(i * 2.4) * r * noise(i), h * 1.02 + r * 0.3 - r * 1.1 * noise(i + 5), 1 + r * 0.03, 2 + r * 0.1); streaks(g, G2, 34, t * 1500, 1, 70); }      // the plain and what stands on it
        c = cos(a) * gap; e = sin(a) * gap; body(g, V, cx + c, cy + e + 22 * z, z, { f: c > 0, r: a * 0.5 - 0.2, l: f ? WHITE : PAPER, c: f ? INK : undefined }); body(g, P, cx - c, cy - e + 18 * z, z, { f: c < 0, r: a * 0.5 + 0.2, l: f ? INK : PAPER, c: f ? WHITE : undefined });
        if (out) for (i = -1; i < 2; i += 2) { x = i * (gap * out + 4); y = i * 6; sword(g, cx + cos(a) * x - sin(a) * y, cy + sin(a) * x + cos(a) * y, a + (i > 0 ? 0 : PI), (gap * out + gap - 12) / 2, WHITE, f ? WHITE : RED, INK, 2); }      // each blade reaches the other
      } else {                                                                             // from far: one stroke, and a crown of swords round it. Then who lies there
        y = round(h * (ph === 2 ? 0.7 : 0.62)); e = k.eOut(u1); if (ph === 3) { G.sun(g, RED, 90, y - 60, 60, 12); box(g, PAPER, 0, y, 180, 2); G.ground(g, y, G1, 0, 16, 90); for (i = 0; i < 9; i++) { x = clamp(u1 * 2.4 - noise(i) * 1.2, 0, 1); sword(g, 14 + i * 19, y + 4 + (i % 3) * 8 - (1 - x * x) * (150 + noise(i + 3) * 120), PI / 2 + (noise(i + 6) - 0.5) * 0.7 + (1 - x) * 5, 24, i % 3 ? WHITE : G3, i % 3 ? RED : G2, INK, 1.6); } body(g, V, 136, y + 2, 2, { f: 1 }); body(g, P, 44, y + 2, 2, {}); return; }
        box(g, INK, 0, y, 180, h); for (i = 0; i < 26; i++) { x = 90 + (i - 12.5) * 8 * (0.5 + e * 1.4); sword(g, x, y - (60 + noise(i) * 130) * sin(min(1, u1 * 0.6) * PI * 0.8) * (1 - abs(i - 12.5) / 18), PI / 2 + (i - 12.5) * 0.1 * e + u1 * 5 * (noise(i) - 0.5), 22, WHITE, i % 3 ? INK : RED, INK, 1.5); }
        for (i = 0; i < 15; i++) { x = (i - 7) / 7; poly(g, i & 1 ? INK : G2, [90 + x * 26, y, 90 + x * (50 + 50 * e), y - (90 - abs(x) * 60) * e * (0.7 + noise(i) * 0.6), 90 + x * 26 + 14, y]); } if (u1 < 0.4) for (i = -1; i < 2; i += 2) box(g, RED, 90 + i * 16 - 4, -20, 8, y + 20); G.ground(g, y, G1, 0, 16, 90);
      }
    });
    yield* run(0.62, function (u, dt) { t += dt; a = -0.7 + u * 0.7; gap = mix(62, 40, ease(u)); gr = u * 0.35; }); k.play(P, 'thrust', 0.2, 0, 0); k.play(V, 'thrust', 0.2, 0, 0); sfx('hunt_breath', 0.7, 1); yield* run(0.24, function (u, dt) { t += dt; a = 0.12 * u; out = Math.max(0.01, 0.5 * u); gap = mix(40, 46, u); }); k.play(P, 'thrust', 0.02, 1, 1); k.play(V, 'thrust', 0.02, 1, 1); gap = 40; out = 1; X.inn(50, H * 0.42, PI); blood(130, H * 0.42, 0, 26); yield* go(X, 0.28); k.play(P, 'undone', 0.3); k.play(V, 'undone', 0.3);
    yield* run(0.62, function (u, dt) { t += dt * 1.5; a = 0.12 + u * u * 3.6; gr = 0.35 + 0.65 * u * u; z = 1.9 - 0.7 * u * u; gap = 40 - 6 * u; }); ph = 2; G.shake(16); k.hold(0.1); sfx('door_burst', 0.25, 1); sfx('slam', 0.35, 1); sfx('glass_storm', 0.5, 1); M.buzz([140]); yield* run(0.34, function (u) { u1 = u; });
    ph = 3; u1 = 0; X.strip(false); k.play(P, 'slam', 0.1, 3, 4); k.play(V, 'slam', 0.1, 3, 4); G.shake(5); i = -1; yield* run(0.56, function (u) { u1 = u; if (floor(u * 5) !== i) { i = floor(u * 5); sfx('clank', 0.6 + i * 0.12, 0.7); } });
  });
  // The last one, and it was the last for both, or it was not
  add('x', 5, 6, '!', 'still', function* (X) {
    var P = X.P, V = X.V, k = X.k, ph = 0, sl = 0, u1 = 0, w = X.over && X.over.winner === 'p' ? P : V, z = 2.1; k.play(P, 'iai', 0.3, 0, 0); k.play(V, 'iai', 0.3, 0, 0); k.play(P, 'tell_F', 0.3, 0, 2); k.play(V, 'tell_F', 0.3, 0, 2); sfx('hunt_silence', 1, 1);
    X.page(function (g, h, f) {
      var y = round(h * 0.62), i, bg = f ? RED : ph ? PAPER : INK, c = ph ? INK : PAPER; box(g, bg, -20, -20, 220, h + 40); if (f) { poly(g, WHITE, [-20, y - 70, 200, y - 34, 200, y - 26, -20, y - 60]); poly(g, INK, [-20, y - 26, 200, y - 72, 200, y - 64, -20, y - 20]); } else G.sun(g, ph ? RED : WHITE, 90, y - 78, 70, ph ? 26 : 5);
      box(g, c, 0, y, 180, 2); G.ground(g, y, ph ? G3 : G1, 0, 16, 90); body(g, V, ph ? 44 - sl * 6 : 142, y, z, { f: 1, l: ph ? WHITE : PAPER }); body(g, P, ph ? 134 + sl * 6 : 38, y, z, { l: ph ? WHITE : PAPER });
      if (ph) for (i = 0; i < 26; i++) box(g, i % 3 ? INK : RED, noise(i) * 190 - u1 * 14 * (1 + noise(i)), y - 160 * noise(i + 5) + u1 * 60 * noise(i + 2), 2, 2);
    });
    yield* run(0.7); sfx('hunt_heart', 1, 1, { rate: 0.5 }); yield* run(0.5); sfx('cut_big', 0.4, 1); sfx('final_blow', 0.4, 1); X.inn(60, H * 0.62 - 60, PI); blood(120, H * 0.62 - 60, 0, 40); yield* go(X, 0.45); ph = 1; k.play(P, 'iai', 0.02, 0, 0); k.play(V, 'thrust', 0.02, 1, 1); k.play(P, 'thrust', 0.02, 1, 1); sfx('hunt_silence', 1, 1);
    yield* run(0.85, function (u) { sl = u; u1 = u; }); if (X.both || !X.over || w === V) { k.play(P, 'kneel', 0.24); sfx('land', 0.7, 0.8); } if (X.both || !X.over || w === P) { k.play(V, 'kneel', 0.24); sfx('land', 0.45, 1); G.shake(4); } yield* run(0.45, function (u) { u1 = 1 + u * 0.4; });
  });
  T.brush = { poly: poly, body: body, blood: blood, rays: rays, streaks: streaks, go: go, step: step };      // for hunt_turn4.js
})(globalThis.RIVAL = globalThis.RIVAL || {});
