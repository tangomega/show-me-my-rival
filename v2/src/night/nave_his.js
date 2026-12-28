// SHOW ME MY RIVAL 2.0 - the Nave: how he comes in, and the blows he wins there. See v2/tools/night/FILM.md, beats/classic.js, src/scenes/_moves_a.js.
// A = him, L = you, d the way from him to you (as a rule to the left, towards the altar). One idea each; the sentence above a move says it.
// A blow in here is ground: every one of them ends with you at ground(), and the stone in between remembers it.
(function (R) {
  'use strict';
  var PI = Math.PI, Q = R.Pal.R7, INK = Q.night[0], RED = Q.cloth, BONE = Q.bone, GOLD = Q.gold, DOOR = 360;
  var S, k, st, cam, o, T = 0, tornI = 0;                              // what is on: the stage, its kit, the church's options, seconds since the move began
  function sfx(n, p, v) { k.sfx(n, p || 1, v === undefined ? 1 : v); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function hash(i, j) { return R.Grit ? R.Grit.h(i, j, 77) : 0.5; }
  function pier(x) { return Math.max(0, Math.min(4, Math.round((x - 30) / 72))); }
  function px(i) { return 30 + i * 72; }
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; T = 0; }

  function add(cell, id, flags, fn) {
    R.Classic.add('n_nave', cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); var tick = st.tick, passed = o.passed, X = [A, L];
      st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; A.drift = L.drift = 0; };      // where somebody stands, he stands
      cam.fast = 8; c.reach = /^(arches|runner|blind)$/.test(id); st.reach = { far: c.reach ? 26 : 7, was: [] };      // see F.REACH in src/rooms/_fort.js
      try { yield* fn(c, A, L, d); } finally {
        st.reach = null; st.tick = tick; st.front = st.behind = st.each = null; o.passed = passed; o.snuffed = false; o.flash = 0; cam.fast = 6;
        X.forEach(function (a) { a.sink = a.hidden = a.free = false; a.tint = 0; a.land = ''; if (a.y > -1) { a.y = 0; a.airborne = false; } });
      }
    });
  }
  // two things at a time: b leads, a runs beside it (a function that makes one). They wait in seconds of the world
  function* also(a, b) {
    var g = [a(), b], w = [0, 0], on = [true, true], i, r, t, E = R.Engine, last = E.time;
    while (on[0] || on[1]) { t = E.time - last; last = E.time; for (i = 0; i < 2; i++) if (on[i]) { w[i] -= t; while (on[i] && w[i] <= 0.004) { r = g[i].next(); if (r.done) on[i] = false; else w[i] += r.value > 0 ? r.value : 0.001; } } if (on[0] || on[1]) yield 0; }
  }

  // ---------------------------------------------------------------- shared words
  // where you end: the pair settles round the new middle, so the blow has to carry you that far. least: the way you go at least
  function ground(c, L, d, least) {
    var P = S.P, V = S.V, n = typeof c.o.push === 'number' ? c.o.push : d, a = Math.max(50, Math.min(330, (st.anchor === null ? (P.x + V.x) / 2 : st.anchor) + n * 34)), x = a + d * 34;
    if (d * (x - L.x) < (least || 30)) x = L.x + d * (least || 38); return Math.max(16, Math.min(345, x));
  }
  function stone(x, y, n, d) { st.fx.burst('shard', x, y, n, { dir: d > 0 ? -0.5 : PI + 0.5, spread: 1.5, speed: 1.5, colors: [Q.steel[1], Q.stone[4], BONE[3], INK] }); }
  function smash(i, lv, d) {
    if (lv < o.broken[i]) lv = o.broken[i]; o.smashD = d; o.broken[i] = lv; stone(px(i) + d * 6, -28, lv > 1 ? 26 : 12, d); k.puff(px(i) - 8, -70, true); k.puff(px(i) + 8, 70, true); k.hit.dust(px(i), 0, lv > 1 ? 1.2 : 0.7);
    sfx('guard_break', 0.5); sfx('stone', lv > 1 ? 0.55 : 0.8); if (lv > 1) sfx('door_burst', 1.3, 0.7); k.shake(lv > 1 ? 7 : 4); k.kick(d * 7, 3, d * 2);
  }
  function rip(a, b) { o.torn[tornI] = a; o.torn[tornI + 1] = b; tornI = (tornI + 2) % o.torn.length; }
  // a hit that is not yet the blow
  function tap(L, y, dir, big) { L.white = 30; L.hurt = 0.1; k.hold(big ? 0.075 : 0.045); k.kick(dir * (big ? 6 : 3), big ? 3 : 1); k.shake(big ? 3.6 : 1.8); k.spark(L.x - dir * 5, y, big ? 16 : 9, dir > 0 ? -0.4 : PI + 0.4, 1.5, 260, 23, 21); k.blood(L.x, y, big ? 7 : 3, dir > 0 ? -0.5 : PI + 0.5); k.sfx('hit', big ? 0.72 : 1.05, big ? 0.9 : 0.65, undefined, 'p'); }
  function crash(L, v) { L.sink = false; L.airborne = false; L.y = 0; k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(L.x - 7, -70, true); k.puff(L.x + 7, 70, true); k.hit.dust(L.x, 0, 0.5 + 0.7 * v); if (v > 0.7) k.hit.slabs(L.x, 1, v); sfx('land', 0.9 - 0.35 * v); }
  function off(L) { k.halt(L); L.land = ''; L.airborne = false; L.sink = false; if (L.y > -1) L.y = 0; }
  // carry the blow where the move wants it: the kit's own fall is taken back at once
  function strike(c, how, dir) { k.blow(c, how, 0, 0, dir); off(c.L); c.L.flip = dir > 0; }
  function fly(L, dir, x, h, sec, clip, land) { k.halt(L); L.flip = dir > 0; if (clip === 'flung') k.play(L, 'flung'); else k.play(L, clip || 'launch', sec * 0.8); k.hop(L, x, h, sec); L.trail = sec * 0.6; L.land = land || ''; }
  // off the back, over the head, on the feet
  function* kip(L, d, x) { off(L); L.flip = d > 0; k.play(L, 'flip', 0.32, 1, 5); sfx('whoosh_f', 1.3, 0.4); k.hop(L, x, 14, 0.32); L.land = 'land'; yield 0.35; }
  // on the feet all the way, the sword in the floor for a brake
  function* skate(L, d, x, t, low) {
    var n = Math.round(t / 0.05), i, x0 = L.x; off(L); L.flip = d > 0; if (low) k.play(L, 'crouchland', 0.1, 1, 2); else k.play(L, 'skid'); L.skid = t; L.trail = t * 0.4; k.go(L, x, t, k.eOut); sfx('clash_s', 0.7, 0.7);
    for (i = 0; i < n; i++) { k.spark(L.x - d * 12, -1, i < n * 0.6 ? 5 : 2, d > 0 ? PI + 0.55 : -0.55, 0.7, 230 - 130 * i / n); if (i % 3 === 0) { k.puff(L.x + d * 7, d * 50, false); k.scar(L.x - d * 12 - 6, 12, d); } yield 0.05; }
    rip(x0, L.x); k.play(L, 'land', 0.2); sfx('step', 1.2, 0.6);
  }
  function rest(A, d, x) { A.flip = d < 0; if (x === undefined) k.play(A, 'idle', 0.24); else { k.play(A, 'walk'); k.go(A, x, Math.max(0.2, Math.abs(x - A.x) / 90), k.eIO); } }
  // the eye: close goes in on x, open gives the picture back
  function close(z, x, fast) { cam.zf = z; cam.hold = x === undefined ? null : x; cam.fast = fast || 9; }
  function cutin(x) { cam.zf = 1.7; cam.zt = 2; cam.punch = 0.08; cam.hold = cam.foc = x; cam.look = 0; cam.fast = 9; S.P.free = S.V.free = true; }      // CUT: the picture is 90 wide about x, and the church comes with it
  function open(z, fast) { if (S.P.free || S.V.free) { S.P.free = S.V.free = false; cam.zt = 1.3; cam.foc = (S.P.x + S.V.x) / 2; } cam.zf = z || 0; cam.hold = null; cam.fast = fast || 7; }
  function quick(A, name, lead, from) { k.cut(A, name, lead); if (from) { A.t = A.pre * from; A.rate = A.pre * (1 - from) / (lead * 1000); } }

  // ---------------------------------------------------------------- drawn by hand: cloth, darkness, the runner
  function fill(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h); }
  function neck(a) { var q = R.Art.shoulder7(a.who, a.clip, k.frameOf(a)); return { x: a.x + (a.flip ? -1 : 1) * q.x, y: a.y + q.y + 1 }; }
  // a length of red cloth through the points p ([x, y, x, y ...] in the world), w wide: folds run along it, its hem is torn
  function cloth(g, ox, fy, p, w, t) {
    var i, n = 0, x0, y0, x1, y1, l, j, u, f, q; t = t || st.clock;
    for (i = 0; i + 3 < p.length; i += 2) {
      x0 = p[i]; y0 = p[i + 1]; x1 = p[i + 2]; y1 = p[i + 3]; l = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
      for (j = 0; j < l; j++, n++) { u = j / l; f = Math.sin(n * 0.17 - t * 9); q = w * (0.72 + 0.28 * f) + (hash(n >> 1, 3) - 0.5); fill(g, INK, x0 + (x1 - x0) * u - ox - q / 2 - 0.5, fy + y0 + (y1 - y0) * u - q / 2 - 0.5, q + 1, q + 1); }
    }
    for (i = 0, n = 0; i + 3 < p.length; i += 2) {
      x0 = p[i]; y0 = p[i + 1]; x1 = p[i + 2]; y1 = p[i + 3]; l = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
      for (j = 0; j < l; j++, n++) { u = j / l; f = Math.sin(n * 0.17 - t * 9); q = w * (0.72 + 0.28 * f) + (hash(n >> 1, 3) - 0.5); if (q < 1) q = 1; fill(g, f > 0.25 ? RED[4] : f > -0.6 ? RED[3] : RED[2], x0 + (x1 - x0) * u - ox - q / 2, fy + y0 + (y1 - y0) * u - q / 2, q, q); }
    }
  }
  // a scarf with a will of its own: n joints of len, the first held where hold() says. step it, then draw its points
  function Tail(n, len, hold) {
    var p = [], v = [], i, h = hold(); for (i = 0; i < n; i++) { p.push(h.x, h.y); v.push(0, 0); }
    return { p: p, wind: 0, n: n, step: function (dt) {
      var i, x, y, l, h = hold(); dt = Math.min(dt, 0.03); p[0] = h.x; p[1] = h.y;
      for (i = 1; i < n; i++) { v[i * 2] += (this.wind * (0.7 + 0.5 * Math.sin(st.clock * 7 + i * 0.8)) - v[i * 2] * 3) * dt; v[i * 2 + 1] += (190 + Math.sin(st.clock * 9 - i * 0.9) * Math.abs(this.wind) * 0.9 - v[i * 2 + 1] * 3) * dt; x = p[i * 2]; y = p[i * 2 + 1]; p[i * 2] += v[i * 2] * dt; p[i * 2 + 1] += v[i * 2 + 1] * dt;
        l = Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]) || 1; if (l > len) { p[i * 2] = p[i * 2 - 2] + (p[i * 2] - p[i * 2 - 2]) * len / l; p[i * 2 + 1] = p[i * 2 - 1] + (p[i * 2 + 1] - p[i * 2 - 1]) * len / l; }
        if (p[i * 2 + 1] > 1) p[i * 2 + 1] = 1; if (dt > 0) { v[i * 2] = (p[i * 2] - x) / dt; v[i * 2 + 1] = (p[i * 2 + 1] - y) / dt; } }
    } };
  }
  // the light goes: q.k 0 .. 1 how dark the place is behind the two of them
  function shade(q) { return function (g, ox, fy, h) { if (q.k > 0.01) { g.save(); g.globalAlpha = q.k; g.fillStyle = '#0c0f1c'; g.fillRect(0, 0, 180, h); g.restore(); fill(g, BONE[3], 0, fy, 180, 0.5); } if (q.more) q.more(g, ox, fy, h); }; }

  // ================================================================ S: his Strike beats your Feint
  // You come at him from everywhere. He does not move at all; then there is one line, and no light, and you learn that it has already happened.
  add('S', 'oneline', '', function* (c, A, L, d) {
    var to = ground(c, L, d, 60), q = { k: 0 }, x = A.x, i, y = -27; st.behind = shade(q);
    k.play(A, 'iaidraw', 0.5, 0, 1); close(1.35); sfx('lock', 1.4, 0.4);
    for (i = 0; i < 3; i++) { k.play(L, i === 1 ? 'dash' : 'sprint'); L.trail = 0.16; L.flip = i === 1 ? d < 0 === false : d > 0; L.flip = i === 1 ? d < 0 : d > 0; k.go(L, x + d * [66, 112, 74][i], [0.15, 0.17, 0.14][i], k.eIO); sfx('whoosh_f', 1 + i * 0.16, 0.6); k.puff(L.x, d * 40, true); yield [0.17, 0.19, 0.13][i]; }
    L.flip = d > 0; k.play(L, 'leap', 0.1); L.trail = 0.3; k.hop(L, x + d * 58, 26, 0.5); sfx('leap', 1.2, 0.6); close(1.5, x + d * 30); yield 0.13; k.play(L, 'thrust', 0.3, 0, 1); yield 0.15;
    A.t = 0; k.cut(A, 'iaidraw', 0.03); k.go(A, x + d * 9, 0.04, k.eLin); yield 0.035; k.halt(L); L.airborne = true; y = L.y - 18;
    q.k = 1; o.snuffed = true; sfx('screen_cut', 1); sfx('candle_out', 0.7); k.line(x - d * 80, y + 14, x + d * 150, y - 8, 5, 0.5, BONE[5], BONE[5]); L.white = 60; k.hold(0.09); k.pose(L, 'gutted', 1); cutin(x + d * 26); yield 0.05; yield* k.slowmo(0.12, 0.5);      // nothing. Then the bill
    open(1.05, 11); q.k = 0; o.snuffed = false; sfx('cut_big', 0.8); strike(c, 'launch', d); L.airborne = true; k.blood(L.x, y, 12, d > 0 ? -0.3 : PI + 0.3); fly(L, d, L.x + d * Math.max(24, Math.abs(to - L.x) * 0.55), 22, 0.3, 'flung'); yield 0.3;
    crash(L, 0.3); yield* also(function* () { yield 0.12; k.play(A, 'sheathe', 0.3); yield 0.26; rest(A, d); }, skate(L, d, to, 0.42, true));
  });

  // A rising cut takes you off the floor, he goes up after you off the stone, and what he sends you down with is his heel.
  add('S', 'arches', 'h', function* (c, A, L, d) {
    var to = ground(c, L, d, 70), x, m, i, wall;
    close(1.3); k.play(A, 'tell_F', 0.2, 0, 2); k.go(A, A.x - d * 5, 0.2, k.eIO); k.play(L, 'flip'); k.hop(L, A.x + d * 70, 18, 0.26); L.land = 'land'; yield 0.27; k.play(L, 'dash', 0.1); L.trail = 0.2; k.go(L, A.x + d * 52, 0.14, k.eIn); yield 0.08;
    k.cut(A, 'slash2', 0.08); k.go(A, L.mx1 - d * 42, 0.08, k.eIn); yield 0.08; off(L); tap(L, -20, d, true); sfx('cut_big', 1.2, 0.6); x = L.x; m = x + (to - x) * 0.5; i = pier(m); if (Math.abs(px(i) - m) > 30 || o.broken[i] > 1) wall = false; else { wall = true; m = px(i); }
    open(1); cam.fast = 10; k.play(L, 'flung'); L.airborne = true; L.sink = true; L.trail = 0.4; k.go(L, m - d * 6, 0.34, k.eOut); k.lift(L, -76, 0.34, k.eOut); sfx('whoosh_s', 1.5, 0.5); yield 0.1;
    k.play(A, 'leap', 0.1); sfx('leap', 0.8); k.puff(A.x, -d * 60, true); A.trail = 0.8; k.go(A, m - d * 30, 0.2, k.eOut); k.lift(A, -58, 0.2, k.eOut); yield 0.19;
    k.cut(A, 'uppercut', 0.07); k.lift(A, -76, 0.12, k.eOut); yield 0.07; k.play(L, 'launch', 0.3, 1, 3); tap(L, L.y - 18, d); k.go(L, m, 0.18, k.eOut); k.lift(L, -112, 0.2, k.eOut); yield 0.1;      // a fist, and higher
    if (wall) { k.play(A, 'wallrun'); k.go(A, m - d * 18, 0.06); k.lift(A, -106, 0.14, k.eLin); for (var n = 0; n < 2; n++) { yield 0.06; sfx('step', 1.3 + n * 0.2); stone(m - d * 4, A.y - 6, 4, -d); } if (!o.broken[i]) smash(i, 1, d); }
    k.play(L, 'undone', 0.4, 0, 2); k.play(A, 'flip', 0.24, 1, 4); k.go(A, m - d * 14, 0.2, k.eIO); k.lift(A, -138, 0.2, k.eOut); k.lift(L, -116, 0.2, k.eOut); sfx('whoosh_f', 0.7, 0.6); yield 0.14; sfx('silence', 1, 0.4); k.cut(A, 'axe', 0.1); A.trail = 0.3; yield* k.slowmo(0.3, 0.34);      // among the arches nothing weighs anything
    k.lift(A, -124, 0.05, k.eIn); yield 0.04; A.airborne = true; L.y = -104; k.ring(L.x, -116, 40, 1, 0.22, 23, 4); tap(L, L.y - 14, d, true); sfx('deathblow', 1.3, 0.7); k.halt(L); L.flip = d > 0; k.play(L, 'slam', 0.2, 0, 0); L.sink = true; L.airborne = true; L.trail = 0.3; k.go(L, to - d * 26, 0.15, k.eLin); k.lift(L, 0, 0.15, k.eIn); k.line(L.x, -110, to - d * 26, -6, 4, 0.2, 19, 23); sfx('whoosh_s', 0.5); yield 0.15;
    off(L); L.x = L.px = to - d * 26; strike(c, 'slam', d); k.play(L, 'slam', 0.05, 1, 1); crash(L, 1); k.spark(L.x, -4, 18, -PI / 2, 1.6, 330, 23, 21); yield 0.06;
    k.play(L, 'slam', 0.24, 2, 2); k.hop(L, to - d * 10, 20, 0.28); k.play(A, 'fall', 0.2); k.halt(A); k.go(A, to - d * 84, 0.3, k.eLin); k.lift(A, 0, 0.3, k.eIn); A.land = 'crouchland'; yield 0.29; crash(L, 0.3); k.play(L, 'slam', 0.1, 3, 3); yield 0.14; yield* also(function* () { yield 0.12; rest(A, d); }, kip(L, d, to));
  });

  // He kicks you flat and rides you down the aisle, standing on your chest, his sword trailing sparks.
  add('S', 'sled', 'h', function* (c, A, L, d) {
    var to = ground(c, L, d, 40), x, t, n, i, on = true, tip;
    close(1.3); k.play(A, 'sway', 0.24, 0, 1); k.go(A, Math.min(345, A.x - d * 34), 0.3, k.eIO); k.play(L, 'sprint'); L.trail = 0.3; k.go(L, A.x + d * 14, 0.26, k.eIO); sfx('dash', 1.1, 0.6); yield 0.24; k.play(L, 'thrust', 0.2, 0, 2); k.go(L, L.x - d * 6, 0.12); sfx('whoosh_f', 1.3, 0.5);
    k.cut(A, 'bigboot', 0.17); yield 0.17; open(1.1, 11); k.ring(L.x - d * 6, -24, 30, 1, 0.2, 23, 4); strike(c, 'launch', d); sfx('shove', 0.7); x = L.x;
    k.play(L, 'slam', 0.1, 0, 0); L.airborne = true; k.hop(L, x + d * 14, 9, 0.17); k.play(A, 'leap', 0.1); A.trail = 0.9; k.hop(A, x + d * 14, 34, 0.24, -9); yield 0.17; crash(L, 0.4); k.play(L, 'slam', 0.05, 3, 3); yield 0.06;
    k.halt(A); A.airborne = true; A.y = -9; k.play(A, 'land', 0.12, 0, 1); k.shake(5); k.kick(0, 6); L.hurt = 0.1; k.hold(0.06); sfx('land', 0.5); sfx('hit', 0.6, 0.6); yield 0.04;
    x = L.x; t = Math.max(0.5, Math.abs(to - x) / 190); k.hit.speed(t * 0.45, d); close(1.4, null, 12); cam.hold = null; sfx('dash', 0.6); st.each = function () { if (on) { A.x = A.px = L.x - d * 2; A.y = -9 + (Math.sin(T * 40) > 0.4 ? -1 : 0); A.airborne = true; } }; st.top = 'r';
    k.go(L, to, t, k.eIO); L.trail = t; L.skid = t; cam.fast = 12; k.play(A, 'tell_F', 0.3, 1, 3); n = Math.round(t / 0.045);
    for (i = 0; i < n; i++) { tip = A.x - d * 34; k.spark(tip, -1, 6, d > 0 ? PI + 0.7 : -0.7, 0.6, 270, 22, 20); k.spark(L.x + d * 16, -1, 4, d > 0 ? -0.5 : PI + 0.5, 0.7, 170, 23, 21); if (i % 2 === 0) k.puff(L.x + d * 16, d * 60, i % 4 === 0); if (i % 3 === 0) sfx(i % 2 ? 'clash_s' : 'step', 0.55 + i * 0.03, 0.5); yield t / n; }
    rip(x, to); on = false; st.each = null; k.halt(A); k.play(A, 'flip', 0.36, 1, 5); k.hop(A, to - d * 74, 30, 0.38); A.trail = 0.3; sfx('leap', 1.1, 0.7); L.hurt = 0.08; k.puff(L.x, 0, true); k.play(L, 'slam', 0.1, 4, 4); yield 0.4; sfx('land', 1, 0.6); rest(A, d); k.play(L, 'rise', 0.3); yield 0.26;
  });

  // The showpiece. You go over his head to have his back; his hand is already there. He runs the whole nave with you, and a pier does not stop him.
  add('S', 'procession', 'h', function* (c, A, L, d) {
    var to = ground(c, L, d, 0), q, x, i, j, X, t, n, on = false, hx = 24, hy = -16, crowns = o.passed, u;
    close(1.2); k.play(L, 'dash', 0.1); L.trail = 0.6; k.go(L, A.x + d * 46, 0.16, k.eIn); k.play(A, 'tell_G', 0.2, 0, 2); yield 0.16; k.play(L, 'flip', 0.4); sfx('leap', 1.1); k.puff(L.x, d * 60, true); k.hop(L, A.x - d * 42, 66, 0.44); L.land = 'land'; yield 0.24; k.play(L, 'aerial', 0.24, 0, 2); L.flip = d < 0; yield 0.12;
    A.flip = d > 0; k.cut(A, 'catch', 0.08); sfx('whoosh_f', 0.7); yield 0.08; off(L); L.airborne = true; L.flip = d < 0; k.play(L, 'caught'); x = A.x; L.x = L.px = x - d * 40; L.y = -8; L.hurt = 0.12; k.hold(0.1); k.shake(3); sfx('lock', 0.6); sfx('shove', 1.3, 0.8); cutin(x - d * 16);
    k.go(L, x - d * 28, 0.18, k.eIO); k.lift(L, -18, 0.18, k.eIO); yield 0.2; for (i = 0; i < 2; i++) { L.hurt = 0.05; sfx('step', 1.7, 0.3); yield 0.12; }      // his hand, your throat, and the mask that looks at you
    open(1.2, 12); k.play(A, 'hurl', 0.26, 0, 2); k.go(L, x + d * 4, 0.12, k.eIn); k.lift(L, -44, 0.12, k.eOut); sfx('whoosh_s', 0.6); yield 0.12; A.flip = d < 0; L.flip = d > 0; k.go(L, x + d * hx, 0.1, k.eOut); k.lift(L, hy, 0.1, k.eIn); yield 0.1;
    // which pier: one with ground behind it for you to fly over. If he stands too near it, he takes his run-up first, with you in his hand
    for (j = -1, i = 0; i < 5; i++) { u = d * (to - px(i)); if (o.broken[i] < 2 && u > 34 && u < 128 && d * (px(i) - x) > -30 && (j < 0 || Math.abs(u - 56) < Math.abs(d * (to - px(j)) - 56))) j = i; }
    X = j < 0 ? to - d * 34 : px(j); k.play(L, 'caught', 0.3, 3, 4); on = true; st.each = function () { if (!on) return; L.x = L.px = A.x + d * hx; L.y = hy + Math.sin(T * 34) * 1.4; L.airborne = true; }; st.top = 'r'; u = 104 - d * (X - x); if (u > 8) { k.play(A, 'stalk', 0.4, 3, 0); k.go(A, Math.min(345, x - d * u), Math.min(0.42, u / 130), k.eIO); for (i = 0; i < 3; i++) { sfx('step', 0.6, 0.8); yield A.md / 3; } }
    k.play(A, 'land', 0.1, 0, 0); yield 0.08; k.play(A, 'sprint'); cam.hold = null; open(1.12, 13); sfx('dash', 0.7); k.puff(A.x, -d * 90, true);
    n = Math.max(6, Math.round(Math.abs(X - d * (hx + 10) - A.x) / 11)); t = n * 0.034; x = A.x; A.trail = t; L.trail = t; k.go(A, X - d * (hx + 10), t, k.eIn);
    for (i = 0; i < n; i++) { u = Math.max(0, Math.ceil((A.x - 100) / 72)); if (d < 0 && u < o.passed) { o.passed = u; sfx('candle_out', 1.2, 0.8); sfx('gust', 1.4, 0.5); } if (i % 3 === 0) { sfx('step', 0.7 + i * 0.02, 0.9); k.puff(A.x - d * 8, -d * 60, true); } k.spark(L.x - d * 2, -1, 3, d > 0 ? PI + 0.6 : -0.6, 0.6, 190, 22, 20); yield t / n; }
    rip(x, A.x); on = false; k.halt(A); k.halt(L);
    if (j >= 0) {
      L.x = L.px = X - d * 11; k.play(L, 'slamwall', 0.4, 1, 2); A.x = A.px = X - d * 38; cutin(X - d * 6); tap(L, L.y - 20, d, true); smash(j, 1, d); k.play(A, 'press', 0.3, 0, 1); yield 0.2;
      k.lift(L, 0, 0.3, k.eIn); k.go(A, A.x - d * 22, 0.2, k.eIO); k.play(A, 'tell_F', 0.24, 0, 3); sfx('stone', 1.4, 0.5); stone(X, -50, 7, -d); k.puff(X, 0, true); yield 0.34;      // it is still standing. He takes a step back
      k.cut(A, 'lariat', 0.1); A.trail = 0.3; k.go(A, X - d * 46, 0.12, k.eIn); sfx('hunt_step', 0.8, 0.8); yield 0.1; L.airborne = false; L.y = 0; o.flash = 1; strike(c, 'launch', d); smash(j, 2, d); sfx('deathblow', 0.8, 0.8); sfx('thunder', 1.2, 0.5); k.ring(X, -26, 70, 1, 0.3, 23, 4); k.punch(0.12); open(1, 12); yield 0.03; o.flash = 0;
      k.go(A, X - d * 30, 0.3, k.eOut); fly(L, d, to - d * 20, 22, Math.max(0.26, Math.abs(to - X) / 230), 'flung');
      for (i = 0; i < 4; i++) { stone(L.x, L.y - 14, 5, d); yield L.yd / 4; }
    } else {                                                          // no stone left to break: the floor has to do
      strike(c, 'slam', d); k.play(L, 'slam', 0.05, 1, 1); crash(L, 1.2); sfx('deathblow', 0.8, 0.8); k.ring(L.x, 0, 60, 0.24, 0.3, 23, 4); k.play(A, 'axe', 0.24, 2, 3); yield 0.1; k.play(L, 'slam', 0.24, 2, 2); k.hop(L, to - d * 20, 16, 0.26); yield 0.27;
    }
    crash(L, 0.5); k.play(L, 'tumble', 0.3); k.go(L, to - d * 4, 0.3, k.eOut); L.skid = 0.3; k.play(A, 'walk'); k.go(A, to - d * 80, Math.min(0.9, Math.max(0.3, Math.abs(to - d * 80 - A.x) / 90)), k.eLin); A.flip = d * (to - d * 80 - A.x) < 0 ? d > 0 : d < 0; yield 0.34; for (i = o.passed; i <= crowns; i++) { o.passed = i; } sfx('ember', 1.2, 0.5); k.play(L, 'getup7', 0.5, 1, 4); yield 0.42; rest(A, d);
  });

  // ================================================================ G: his Guard beats your Strike
  // His scarf takes your sword arm. You go round him on it like a stone on a string: over his head, into the floor, and back over, into the floor.
  add('G', 'onthescarf', 'h', function* (c, A, L, d) {
    var to = ground(c, L, d, 0), q = { sag: 1, r: 0 }, x, y, i;
    function hand(a, f) { var s = neck(a); return [s.x + (a.flip ? -1 : 1) * (f || 9), s.y + 4]; }
    function grip(a) { var h = a.rig7 && a.rig7.hist; return h ? [a.x + (a.flip ? -h[0] : h[0]), a.y - h[1]] : hand(a, 7); }
    function rope(g, ox, fy) { if (!(q.r > 0)) return; var a = hand(A, 13), b = grip(L), p = [], n = 12, i, u; for (i = 0; i <= n; i++) { u = i / n * q.r; p.push(a[0] + (b[0] - a[0]) * u + Math.sin(u * 9 + T * 20) * 4 * q.sag * (1 - Math.abs(2 * u - 1) * 0.4), a[1] + (b[1] - a[1]) * u + Math.sin(u * PI) * 16 * q.sag + Math.cos(u * 13 + T * 23) * 3 * q.sag); } if (q.r >= 1) for (i = 0; i < 7; i++) p.push(b[0] + Math.cos(i * 1.3 + 1) * 5, b[1] + Math.sin(i * 1.3) * 4 + i * 0.6); cloth(g, ox, fy, p, 3.4); }
    close(1.35); k.play(A, 'guard', 0.2, 0, 1); k.cut(L, 'strike', 0.24); L.trail = 0.24; k.go(L, A.x + d * 44, 0.24, k.eIn); yield 0.24; k.tink(c, 13, 0.9, -30); k.play(L, 'stagger', 0.2, 0, 0); k.go(L, L.x + d * 16, 0.2); k.play(A, 'catch', 0.24, 0, 1); yield 0.06;
    st.front = rope; for (i = 1; i <= 5; i++) { q.r = i / 5; if (i === 1) sfx('whoosh_f', 1.5, 0.8); yield 0.024; } sfx('string', 0.7); sfx('yank', 1); L.hurt = 0.16; k.hold(0.05); q.sag = 0.15; k.play(L, 'lock', 0.2); k.shake(2); cutin((A.x + L.x) / 2); yield 0.1; k.go(L, L.x + d * 5, 0.12); yield 0.12; k.go(L, L.x - d * 3, 0.1); sfx('string', 1.1, 0.7); yield 0.1;      // you pull. That is what he wanted
    x = A.x; open(1.04, 9); k.play(A, 'hurl', 0.4, 0, 3); sfx('whoosh_s', 0.55); off(L); L.flip = d < 0; k.play(L, 'flung'); L.trail = 0.4; k.hop(L, x - d * 58, 74, 0.36); yield 0.15; A.flip = d > 0; yield 0.21; k.play(L, 'slam', 0.05, 1, 1); crash(L, 0.9); tap(L, -8, -d, true); k.scar(L.x - 14, 28, d); q.sag = 0.8; yield 0.1; k.play(L, 'slam', 0.2, 2, 2); k.hop(L, L.x - d * 6, 9, 0.18); yield 0.16;
    q.sag = 0.05; k.play(A, 'heave', 0.3, 0, 1); sfx('string', 0.55); k.go(L, L.x + d * 6, 0.12, k.eIn); yield 0.13; k.play(A, 'hurl', 0.36, 0, 3); sfx('whoosh_s', 0.42); k.play(L, 'flung'); L.trail = 0.5; k.halt(L); k.hop(L, to - d * 16, 92, 0.42); yield 0.17; A.flip = d < 0; yield 0.25;
    q.r = 0; strike(c, 'slam', d); k.play(L, 'slam', 0.05, 1, 1); crash(L, 1.2); sfx('door_burst', 0.7, 0.8); k.ring(L.x, 0, 60, 0.24, 0.3, 23, 4); k.play(A, 'land', 0.3); yield 0.08; k.play(L, 'slam', 0.24, 2, 3); k.hop(L, to - d * 8, 15, 0.24); yield 0.28; crash(L, 0.25); k.go(A, to - d * 78, 0.5, k.eIO); k.play(A, 'walk'); A.flip = d * (to - d * 78 - A.x) < 0 ? d > 0 : d < 0; yield 0.1; k.play(L, 'rise', 0.36); k.go(L, to, 0.3); yield 0.36; rest(A, d);
  });

  // You cut four times. He keeps walking, and brushes each of them aside; then he is inside your sword, and there is his knee, and his fist.
  add('G', 'walksthrough', 'l', function* (c, A, L, d) {
    var to = ground(c, L, d, 74), i, w, x; close(1.35, undefined, 10); k.play(A, 'walk'); k.go(A, A.x + d * 10, 0.22, k.eLin); w = [0.2, 0.13, 0.13, 0.26];
    for (i = 0; i < 4; i++) {
      x = A.x + d * (i ? 9 : 10); k.cut(L, ['strike', 'slash2', 'thrust', 'strike'][i], w[i]); L.trail = 0.1; k.go(L, x + d * [44, 43, 46, 40][i], w[i], k.eIn); if (i) k.go(A, x, w[i], k.eLin); if (i) k.play(A, 'walk', 0.3, i * 2 - 2, i * 2 - 1); yield w[i] - 0.03;
      k.pose(A, 'parry', i & 1 ? 2 : i ? 1 : 0); A.trail = 0.05; yield 0.03; k.tink(c, 7 + i * 3, i === 3 ? 0.9 : 0, [-38, -20, -28, -42][i]); sfx('parry', 1.25 - i * 0.12, 0.7); k.go(L, L.x + d * [7, 6, 9, 3][i], 0.08); sfx('step', 0.8, 0.8); yield i === 3 ? 0.03 : 0.05;
    }
    close(1.6, (A.x + L.x) / 2, 12); k.play(L, 'stagger', 0.2, 0, 1); k.play(A, 'dash', 0.08); k.go(A, L.x - d * 24, 0.1, k.eIn); yield 0.08; k.cut(A, 'knee', 0.09); yield 0.06; cutin(L.x - d * 8); yield 0.03; tap(L, -18, d, true); k.play(L, 'gutted', 0.2); L.y = 0; k.lift(L, -7, 0.08); k.go(L, L.x + d * 6, 0.1); yield 0.24;      // all of your air
    open(1.4, 12); off(L); L.y = 0; k.play(A, 'straight', 0.18, 0, 1); k.go(A, A.x - d * 6, 0.16, k.eIO); sfx('charge', 1.6, 0.4); yield 0.17; k.cut(A, 'straight', 0.05); A.trail = 0.15; k.go(A, L.x - d * 36, 0.05, k.eIn); yield 0.05; open(1.05, 12); k.ring(L.x, -28, 44, 1, 0.24, 23, 4); strike(c, 'skid', d); sfx('hunt_step', 1.2, 0.6); k.hold(0.05); k.go(A, A.x + d * 8, 0.2); i = to - L.x;
    fly(L, d, L.x + i * 0.5, 9, 0.2, 'launch'); yield 0.2; crash(L, 0.2); yield* also(function* () { yield 0.3; rest(A, d); }, skate(L, d, to, 0.46, true));
  });

  // He gives way, and your sword goes into the church instead of him. While you pull at it, his comes out through the stone.
  add('G', 'throughstone', 'h', function* (c, A, L, d) {
    var m = (A.x + L.x) / 2, i, j = -1, X, to, w; for (i = 0; i < 5; i++) if (o.broken[i] < 2 && Math.abs(px(i) - m) < 62 && (j < 0 || Math.abs(px(i) - m) < Math.abs(px(j) - m))) j = i; X = j < 0 ? m : px(j); to = ground(c, L, d, 0);
    close(1.3, X, 7); k.play(L, 'dash', 0.1); L.trail = 0.2; k.go(L, X + d * 40, 0.26, k.eIO); k.play(A, 'guard', 0.22, 0, 2); k.go(A, X - d * 6, 0.24, k.eIO); yield 0.24; k.cut(L, 'strike', 0.14); k.go(L, X + d * 24, 0.14, k.eIn); yield 0.06; k.play(A, 'sway', 0.14, 0, 1); A.trail = 0.2; k.go(A, X - d * 28, 0.12, k.eOut); sfx('whoosh_f', 1.2, 0.6); yield 0.08;
    if (j >= 0) smash(j, Math.max(1, o.broken[j]), -d); else { k.spark(X, -3, 14, -PI / 2, 2, 230); k.scar(X - 10, 20, d); sfx('stone', 1); k.shake(3); } sfx('clank', 0.7); k.hold(0.06); k.play(L, 'lock', 0.2); L.hurt = 0.1; cutin(X - d * 9); yield 0.14;
    for (i = 0; i < 2; i++) { k.go(L, L.x + d * 6, 0.09, k.eOut); sfx('clash_s', 1.3 + i * 0.2, 0.6); if (j >= 0) stone(X + d * 8, -26, 3, d); k.puff(L.x + d * 6, d * 40, false); yield 0.11; k.go(L, L.x - d * 6, 0.07); yield i ? 0.05 : 0.08; }      // it does not come out
    k.play(A, 'thrust', 0.3, 0, 0); k.go(A, X - d * 40, 0.2, k.eIO); sfx('charge', 1.2, 0.5); yield 0.22; k.cut(A, 'thrust', 0.06); A.trail = 0.16; w = Math.max(34, d * (L.x - X) + 18); k.go(A, L.x - d * 50, 0.06, k.eIn); yield 0.06;
    open(1.04, 12); if (j >= 0) smash(j, 2, d); k.line(A.x + d * 10, -25, L.x + d * 46, -26, 3, 0.2, 23, 19); strike(c, 'launch', d); sfx('cut_big', 1.3, 0.8); sfx('crack', 0.6); k.go(A, A.x + d * 14, 0.2, k.eOut); L.airborne = true; k.play(L, 'gutted', 0.2); w = Math.max(0.24, Math.abs(to - L.x) / 260); k.hop(L, to - d * 22, 12, w); L.trail = w; yield w;
    crash(L, 0.4); yield* also(function* () { k.play(A, 'land', 0.24); yield 0.24; rest(A, d); }, (function* () { k.play(L, 'crouchland', 0.14, 1, 2); L.skid = 0.2; k.go(L, to - d * 12, 0.16); yield 0.16; yield* kip(L, d, to); })());
  });

  // ================================================================ F: his Feint beats your Guard
  // The blow you are waiting for goes into the carpet. He takes hold of it and pulls the floor out from under you.
  add('F', 'runner', 'h', function* (c, A, L, d) {
    var to = ground(c, L, d, 60), w = { x: 0, h: 0 }, x0, i, n = 9;
    // the runner lifted in a wave: black, with its two bone hems
    function wave(g, ox, fy) {
      if (w.h < 1) return; var x, u, y, r, t, z;
      for (x = -40; x <= 40; x += 0.5) {
        u = x / (x * d > 0 ? 11 : 20); y = w.h * Math.exp(-u * u); if (y < 1.5) continue; r = w.x + x - ox + d * y * 0.22; t = fy + 9 - y; z = hash(Math.round(x * 2) + 90, 6);
        fill(g, INK, r, t - 0.5, 1.5, y + 20);
        fill(g, Q.steel[2], r, t + y * 0.3 + 3, 1.5, 1.5); if (z > 0.35) fill(g, Q.stone[4], r, t + y * 0.55 + 6, 1.5, 1); if (z > 0.6) fill(g, Q.steel[1], r, t + y * 0.75 + 9, 1.5, 1.5);      // its folds run along it
        fill(g, BONE[5], r, t - 1.5, 1.5, 2.5); fill(g, BONE[4], r, fy + 28 - y * 0.55, 1.5, 2.5);
      }
    }
    close(1.25); k.play(A, 'tell_S', 0.34, 0, 3); k.go(A, A.x + d * 6, 0.3, k.eIO); k.play(L, 'guard', 0.3, 0, 2); sfx('guard_up', 0.9, 0.6); yield 0.28; k.play(L, 'deflect', 0.4, 0, 0); yield 0.12;      // high, he says
    k.cut(A, 'strike', 0.08); yield 0.08; x0 = A.x + d * 34; k.spark(x0, -2, 16, -PI / 2, 2, 240, 23, 21); sfx('clank', 0.55); sfx('seal', 0.7, 0.8); k.shake(4); k.kick(0, 5); k.scar(x0 - 10, 20, d); k.hold(0.05); yield 0.12;
    k.play(A, 'heave', 0.34, 0, 0); k.go(A, A.x - d * 4, 0.1); yield 0.14; k.play(A, 'heave', 0.3, 1, 3); k.go(A, A.x - d * 22, 0.28, k.eOut); st.front = wave; sfx('curtain', 0.8); sfx('gust', 0.6, 0.8); w.x = x0 + d * 6; w.h = 10; x0 = L.x; open(1.15, 8);
    for (i = 1; i <= n; i++) { w.x += (x0 - w.x) * (i / n); w.h = 14 + 30 * i / n; k.puff(w.x, d * 40, i & 1); if (i === 5) { k.play(L, 'guard', 0.12, 2, 3); L.hurt = 0.05; } yield 0.032; }
    k.play(L, 'swept'); L.hurt = 0.06; tap(L, -8, -d); off(L); sfx('whoosh_s', 1.3, 0.7); L.flip = d > 0; k.play(L, 'undone', 0.3, 0, 2); L.trail = 0.3; k.hop(L, L.x + d * 4, 44, 0.62); L.airborne = true; rip(A.x, L.x); yield 0.05;
    for (i = 0; i < 5; i++) { w.x += d * 15; w.h *= 0.66; yield 0.024; } w.h = 0; k.play(A, 'sprint'); A.trail = 0.4; k.go(A, L.x - d * 42, 0.24, k.eIn); sfx('dash', 0.9); yield 0.11; sfx('silence', 1, 0.3); k.cut(A, 'punt', 0.12); yield 0.06; yield* k.slowmo(0.4, 0.15);
    k.halt(L); L.y = Math.min(L.y, -16); L.airborne = true; i = L.y; k.ring(L.x, i - 14, 44, 1, 0.24, 23, 4); k.blow(c, 'launch', 0, 0, d); k.halt(L); L.y = i; sfx('shove', 0.6); sfx('hunt_step', 1, 0.7); open(1, 12); L.flip = d > 0; k.play(L, 'launch', 0.3, 0, 2); L.airborne = true; L.land = ''; w.t = Math.max(0.26, Math.abs(to - L.x) / 260); L.trail = w.t; k.go(L, to - d * 20, w.t, k.eLin); k.lift(L, 0, w.t, k.eIn); yield w.t;
    crash(L, 0.6); k.play(L, 'tumble', 0.32); L.skid = 0.3; k.go(L, to, 0.34, k.eOut); k.play(A, 'land', 0.2); yield 0.2; rest(A, d, to - d * 78); yield 0.14; k.play(L, 'rise', 0.3); yield 0.3;
  });

  // He runs up a pier and kicks the candles down at you. You guard against the fire. He comes down behind it.
  add('F', 'crown', 'h', function* (c, A, L, d) {
    var to = ground(c, L, d, 40), m = L.x - d * 34, i, j = -1, X, fl = [], q; for (i = 0; i < 5; i++) if (o.broken[i] < 2 && d * (L.x - px(i)) > 4 && d * (px(i) - A.x) > -34 && (j < 0 || Math.abs(px(i) - m) < Math.abs(px(j) - m))) j = i; X = j < 0 ? m : px(j);
    // candles in the air: they burn as they turn, and go out on the floor
    function lights(g, ox, fy) { var i, q, u, b, e, n; for (i = 0; i < fl.length; i++) { q = fl[i]; u = T - q.t; if (u < 0) continue; b = q.x + q.vx * u; e = q.y + q.vy * u + 210 * u * u; if (e > -1) { if (!q.out) { q.out = u; q.fx = b; k.spark(b, -2, 3, -PI / 2, 2, 90, 22, 20); if (i % 3 === 0) sfx('candle_out', 1 + i * 0.05, 0.5); } b = q.fx; e = -1; } b -= ox; e += fy; if (q.out) { if (u - q.out < 0.7) fill(g, BONE[4], b - 2, e - 1, 5, 2); continue; } var s = Math.sin(u * 13 + i), z = Math.cos(u * 13 + i); for (n = 0; n < 4; n++) fill(g, n ? BONE[5] : BONE[3], b - s * n * 1.6, e - z * n * 1.6, 2.5, 2.5); for (n = 0; n < 7; n++) fill(g, n < 3 ? GOLD[5] : n < 5 ? GOLD[4] : Q.ember[3], b + s * (2 + n) - q.vx * 0.012 * n, e + z * 2 - n * 1.2 - 1, n < 4 ? 2.5 : 1.5, n < 4 ? 2.5 : 1.5); } }
    close(1.15); k.play(A, 'tell_F', 0.14, 1, 3); k.play(L, 'guard', 0.2, 0, 1); yield 0.12; k.play(A, 'sprint'); A.trail = 0.7; k.go(A, X - d * 19, Math.max(0.08, Math.abs(X - d * 19 - A.x) / 330), k.eLin); sfx('dash', 1.1); yield Math.max(0.08, A.md); open(1, 10);
    k.play(A, 'wallrun'); k.lift(A, -52, 0.2, k.eLin); sfx('leap', 0.9); for (i = 0; i < 3; i++) { sfx('step', 1 + i * 0.18, 0.9); if (j >= 0) stone(X - d * 6, A.y - 6, 4, -d); yield 0.066; }
    k.play(L, 'guard', 0.2, 1, 2); k.cut(A, 'kick', 0.09); k.lift(A, -58, 0.1); yield 0.09; k.hold(0.05); k.shake(3); sfx('clank', 1.1); sfx('glass_clink', 0.7); sfx('gust', 1.6, 0.6); k.spark(X, -66, 14, d > 0 ? 0.3 : PI - 0.3, 1.4, 240, 22, 21);
    for (i = 0; i < 18; i++) fl.push({ t: T + i * 0.012, x: X - d * 6 + rnd(-8, 8), y: -66 - rnd(0, 6), vx: d * rnd(30, 150), vy: -rnd(-20, 70), out: 0 }); st.front = lights;
    k.play(A, 'kickoff', 0.3, 2, 4); A.flip = d > 0; k.go(A, X - d * 26, 0.2, k.eOut); k.lift(A, -96, 0.24, k.eOut); sfx('whoosh_f', 0.8); yield 0.12; k.play(L, 'deflect', 0.2, 0, 0); k.arc(L, 1, 26, 0); sfx('clash_f', 1.2); L.hurt = 0.05; yield 0.12; k.cut(L, 'slash2', 0.1); k.go(L, L.x + d * 7, 0.2); A.flip = d < 0; k.play(A, 'flip', 0.24, 1, 4); k.lift(A, -108, 0.14); k.go(A, L.x - d * 20, 0.2, k.eIO); yield 0.12; k.arc(L, 1, 26, 0); sfx('clash_f', 1.4, 0.7); yield 0.08;      // you cut at candles
    k.cut(A, 'aerial', 0.16); sfx('silence', 1, 0.3); yield* k.slowmo(0.4, 0.14); k.go(A, L.x - d * 38, 0.11, k.eLin); k.lift(A, 0, 0.11, k.eLin); A.trail = 0.2; k.line(A.x, A.y - 20, L.x + d * 4, -8, 5, 0.2, 19, 23); yield 0.12; off(A); A.y = 0; k.play(L, 'stagger', 0.1, 0, 0);
    strike(c, 'slam', d); crash(L, 0.9); sfx('cut_big', 0.9); k.play(A, 'crouchland', 0.3, 1, 3); k.play(L, 'slam', 0.06, 1, 1); yield 0.07; k.play(L, 'slam', 0.28, 2, 2); k.hop(L, L.x + (to - L.x) * 0.6, 24, 0.32); L.trail = 0.3; yield 0.32; crash(L, 0.3); k.play(A, 'rise', 0.3); yield 0.04; yield* also(function* () { yield 0.2; rest(A, d); }, kip(L, d, to));
  });

  // He lays his scarf over your eyes, walks once around you while you cut at nothing, taps your shoulder, and boots you in the back.
  add('F', 'blind', '', function* (c, A, L, d) {
    var to = ground(c, L, d, 60), q = { r: 0, on: false, fall: 0 }, x, i;
    function eyes(a) { return [a.x + (a.flip ? -1 : 1) * (a.eyeX || 3), a.y - (a.eyeY || 28)]; }
    function veil(g, ox, fy) { var a, b, p = [], i, u; if (q.r > 0 && !q.on) { a = neck(A); b = eyes(L); for (i = 0; i <= 10; i++) { u = i / 10 * q.r; p.push(a.x + (b[0] - a.x) * u, a.y + (b[1] - a.y) * u - Math.sin(u * PI) * 12 + Math.sin(u * 11 + T * 22) * 3); } cloth(g, ox, fy, p, 3.6); } if (q.on) { b = eyes(L); u = L.flip ? 1 : -1; p = [b[0] - u * 2, b[1], b[0] + u * 7, b[1]]; for (i = 1; i < 8; i++) p.push(b[0] + u * (5 + i * 2.4), b[1] + i * i * 0.34 + Math.sin(T * 14 - i) * 1.8 * (i / 5)); cloth(g, ox, fy, p, 4); } }
    close(1.3); k.play(A, 'tell_S', 0.16, 0, 2); k.play(L, 'guard', 0.2, 0, 2); yield 0.18; k.play(A, 'dash', 0.1); k.go(A, L.x - d * 46, 0.13, k.eIn); yield 0.12; k.play(A, 'catch', 0.14, 0, 1); st.front = veil; sfx('whoosh_f', 1.4, 0.8); for (i = 1; i < 5; i++) { q.r = i / 4; yield 0.025; } q.on = true; sfx('curtain', 1.5, 0.7); k.hold(0.05); L.hurt = 0.1; k.play(L, 'stagger', 0.24, 0, 0); yield 0.12; cutin(L.x); yield 0.24; open(1.3, 9);
    x = L.x; k.play(A, 'walk'); st.top = 'r'; k.go(A, x + d * 34, 0.92, k.eLin); A.rate = 1;                              // he walks, in front of you, with all the time there is
    k.cut(L, 'strike', 0.2); k.go(L, x - d * 5, 0.2, k.eIn); yield 0.2; k.arc(L, 0, 27, 0); sfx('whoosh_s', 1.2, 0.8); sfx('step', 0.7, 0.8); yield 0.16; k.cut(L, 'slash2', 0.16); yield 0.16; k.arc(L, 1, 27, 0); sfx('whoosh_s', 1.4, 0.8); sfx('step', 0.75, 0.8); yield 0.2; k.play(L, 'guard', 0.2, 0, 2); yield 0.12; cutin(x + d * 8); yield 0.08;
    A.flip = d > 0; k.play(A, 'pommel', 0.3, 0, 2); yield 0.12; sfx('tick', 0.6, 1); sfx('bell_far', 1.5, 0.5); L.hurt = 0.05; k.play(L, 'land', 0.14); yield 0.2;      // a finger on the shoulder
    open(1.3, 14); L.flip = !L.flip; k.cut(L, 'spin', 0.16); A.trail = 0.3; k.play(A, 'dash', 0.1); k.go(A, x - d * 46, 0.17, k.eIO); sfx('whoosh_f', 0.8, 0.7); yield 0.16; k.arc(L, 1, 28, 1); A.flip = d < 0; k.cut(A, 'bigboot', 0.2); k.go(A, L.x - d * 40, 0.2, k.eIO); yield 0.08; close(1.45, L.x - d * 14, 10); yield 0.12;
    q.on = false; q.r = 0; st.front = null; open(1, 12); k.ring(L.x - d * 6, -20, 34, 1, 0.22, 23, 4); k.blow(c, 'launch', 0, 0, d); off(L); L.flip = d < 0; sfx('shove', 0.8); k.play(L, 'gutted', 0.2); k.burst('blood', L.x, -30, 4, -PI / 2, 2, 1); L.trail = 0.4; k.hop(L, L.x + (to - L.x) * 0.55, 13, 0.24); yield 0.24;      // on your face, not on your back
    crash(L, 0.4); k.play(L, 'tumble', 0.36, 2, 4); L.skid = 0.36; k.go(L, to, 0.36, k.eOut); for (i = 0; i < 5; i++) { k.spark(L.x + d * 10, -1, 4, d > 0 ? -0.5 : PI + 0.5, 0.8, 170, 22, 20); yield 0.06; } rip(x, to); rest(A, d); yield 0.14; k.play(L, 'rise', 0.3); L.flip = d > 0; yield 0.26;
  });

  // ================================================================ coming in
  // One of the stone people in the windows is not stone. The ring round its head turns red, and it is a scarf; the soot comes off him, and he steps down on you.
  // The blow puts out every candle in the church. In the dark he draws his sword along the floor, and the light comes back crown after crown, from the altar to him.
  R.NaveEnter = function* (s) {
    lend(s); var P = s.P, V = s.V, m = s.mid, tick = st.tick, q = { k: 0 }, had = o.passed, i, n, x, G = { x: 0, on: true, red: 0, open: 0, shell: 0, len: 1 }, tail = null, LEDGE = -60, PER = 92, bits = [];
    // the window that stands nearest to where he will come down (the wall moves at 0.3 of the floor: the eye is held while he is up there, so it stands)
    var eye = m + 4, cx = eye - 90, off0 = -((cx * 0.3 + 14) % PER + PER) % PER; G.x = m + 34; for (i = 0, n = 999; i < 5; i++) { x = cx + off0 + i * PER + PER / 2; if (Math.abs(x - m - 30) < n) { n = Math.abs(x - m - 30); G.x = x; } }
    function robe(g, ox, fy) {
      var X = G.x - ox, y, w, u, j, c = INK, r = 13, a, z;
      for (y = 0; y < 74; y++) { w = y < 46 ? 12.5 - y * 0.12 + (y < 7 ? 2 : 0) : y < 56 ? 9 - (y - 46) * 0.45 : Math.sqrt(Math.max(0, 1 - (y - 65) * (y - 65) / 60)) * 5; if (y < 56 && hash(y, R.Grit.beat() & 3) < 0.2) w -= 1; u = G.shell; if (u > 0 && hash(y >> 1, 11) < u) continue; if (w > 0) fill(g, c, X - w, fy + LEDGE - y, w * 2, 1); }
      for (j = 0; j < 90; j++) { u = j / 90; if (u < G.open) continue; a = -PI / 2 + u * PI * 2; z = G.red > u ? (hash(j >> 2, 4) > 0.4 ? RED[4] : RED[3]) : INK; fill(g, z, X + Math.cos(a) * r - 1, fy + LEDGE - 62 + Math.sin(a) * r - 1, G.red > u ? 2.5 : 2, G.red > u ? 2.5 : 2); }
      if (G.face > 0) { for (j = 0; j < 11 * G.face; j += 0.5) { w = j < 2 ? 5 + j : j < 6 ? 7 : 7 - (j - 6) * 0.8; fill(g, j > 9 ? BONE[4] : BONE[5], X - 2.5 - w / 2, fy + LEDGE - 71 + j, w, 0.5); } if (G.face > 0.7) { fill(g, INK, X - 5, fy + LEDGE - 66, 2, 1); fill(g, INK, X - 1.5, fy + LEDGE - 66, 2, 1); } }
    }
    st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; P.drift = V.drift = 0; if (tail) tail.step(dt * R.Engine.timeScale); };
    st.behind = shade(q); q.more = function (g, ox, fy) { if (G.on) robe(g, ox, fy); if (tail) cloth(g, ox, fy, tail.p.slice(0, Math.max(4, 2 * Math.round(tail.n * G.len))), 3.4); };
    try {
      P.free = V.free = true; P.flip = false; V.flip = true; o.passed = 4; o.snuffed = false; V.x = V.px = -500; V.y = LEDGE - 14; V.airborne = true; P.x = P.px = m - 96; k.play(P, 'walk'); k.go(P, m - 40, 1.4, k.eLin); cam.zf = 1; cam.zt = 1; cam.hold = cam.foc = eye; cam.look = 0;
      sfx('bell_far', 0.7, 0.6); for (i = 0; i < 4; i++) { yield 0.35; sfx('step', 0.85 + (i & 1) * 0.08, 0.7); } k.play(P, 'idle', 0.3); yield 0.25;
      // the ring turns red, comes open, and is a scarf
      sfx('eye_open', 0.7, 0.6); for (i = 1; i <= 12; i++) { G.red = i / 12; yield 0.03; } yield 0.12; sfx('curtain', 0.9, 0.7); sfx('string', 0.5, 0.6);
      tail = Tail(22, 4.4, function () { if (G.on) { var a = -PI / 2 + G.open * PI * 2; return { x: G.x + Math.cos(a) * 13 * (1 - G.open) + 4 * G.open, y: LEDGE - 62 + Math.sin(a) * 13 * (1 - G.open) + 8 * G.open }; } var h = neck(V); return { x: h.x + (V.flip ? 3 : -3), y: h.y - 1 }; }); tail.wind = -60;
      for (i = 1; i <= 14; i++) { G.open = i / 14; yield 0.028; } k.play(P, 'tell_G', 0.3, 0, 1); P.flip = false; yield 0.2; cutin(G.x); st.each = function () { cam.zt = 2; cam.punch = 0.13; };
      // stone does not look at you
      sfx('stone', 1.6, 0.4); for (i = 1; i <= 6; i++) { G.face = i / 6; yield 0.03; } sfx('mask_off', 0.6, 0.5); yield 0.5; sfx('crack', 0.7, 0.9); G.shell = 0.12; k.burst('ash', G.x, LEDGE - 40, 6, PI / 2, 2, 1); yield 0.2; sfx('crack', 0.5, 1); G.shell = 0.26; k.shake(1.5); yield 0.16;
      G.on = false; V.airborne = true; V.y = LEDGE; V.x = V.px = G.x; V.flip = true; k.play(V, 'overback', 0.3, 0, 2); V.white = 40; stone(G.x, LEDGE - 40, 20, -1); stone(G.x, LEDGE - 30, 20, 1); k.burst('ash', G.x, LEDGE - 34, 16, -PI / 2, 6, 1.6); sfx('guard_break', 0.7); sfx('draw', 0.7); k.shake(3); tail.wind = 190; yield 0.5;
      // down
      st.each = null; cam.punch = 0; cam.zt = 1.1; cam.foc = eye; k.play(P, 'guard', 0.2, 0, 2); k.play(V, 'leap', 0.12); sfx('leap', 0.7); x = P.x + 44; V.trail = 0.5; cam.hold = null; P.free = V.free = false; cam.zf = 1.1; cam.fast = 9; k.go(V, G.x + (x - G.x) * 0.4, 0.2, k.eOut); k.lift(V, LEDGE - 26, 0.2, k.eOut); yield 0.18; sfx('silence', 1, 0.4); k.cut(V, 'strike', 0.24); yield 0.08; k.go(V, x, 0.13, k.eIn); k.lift(V, 0, 0.13, k.eIn); sfx('whoosh_s', 0.5); yield 0.13;
      V.airborne = false; V.y = 0; k.halt(V); V.x = V.px = x; o.snuffed = true; q.k = 1; k.arc(V, 0, 36, 1); k.spark(P.x + 20, -30, 26, -PI / 2, 5, 320, 23, 21); k.ring(P.x + 20, -26, 90, 1, 0.4, 23, 5); k.ring(P.x + 20, 0, 90, 0.22, 0.4, 23, 5); sfx('clang', 0.55); sfx('big_bell', 0.6); sfx('gust', 0.5); k.hit.slabs(V.x, -1, 1.2); k.shake(8); k.kick(-8, 6, -3); k.hold(0.14); k.play(P, 'lock'); k.play(V, 'lock'); yield 0.05;
      k.play(P, 'skid'); P.skid = 0.5; k.go(P, m - 62, 0.5, k.eOut); for (i = 0; i < 6; i++) { k.spark(P.x + 6, -1, 5, -0.6, 0.7, 210, 22, 20); yield 0.06; } rip(m - 40, m - 62); k.play(P, 'land', 0.24);
      // no light in the church but what is white, and what is red
      tail.wind = 60; k.play(V, 'rise', 0.3); k.go(V, m + 14, 0.3, k.eIO); sfx('hunt_silence', 1, 0.5); yield 0.12; cutin(V.x - 14); yield 0.5; open(1.3, 9); P.free = V.free = true; cam.hold = eye + 12;
      k.play(V, 'tell_F', 0.3, 0, 3); yield 0.26; k.play(V, 'sprint', 0.3, 0, 2); V.flip = false; k.go(V, m + 62, 0.42, k.eIO); tail.wind = -120; sfx('clash_s', 0.45, 1); for (i = 0; i < 8; i++) { k.spark(V.x - 32, -1, 7, -0.5, 0.8, 230, 22, 20); yield 0.05; }
      V.flip = true; k.cut(V, 'slash2', 0.1); yield 0.1; k.arc(V, 1, 38, 1); sfx('clash', 0.7); k.spark(V.x - 40, -20, 24, -PI / 2, 1.4, 330, 22, 20); k.shake(3); cam.zf = 1; cam.fast = 7;
      o.passed = 0; o.snuffed = false; sfx('ember', 0.8); for (i = 0; i <= 4; i++) { o.passed = i; q.k = 0.82 * (1 - (i + 1) / 5); sfx('ember', 0.9 + i * 0.16, 0.9); if (i) sfx('bell', 0.75 + i * 0.12, 0.35); yield 0.13; }
      q.k = 0; tail.wind = 230; k.play(V, 'overback', 0.3); sfx('title_false', 1, 0); yield 0.75;
      k.play(V, 'idle', 0.3); sfx('clank', 0.7, 0.7); k.play(P, 'walk'); k.go(P, m - 38, 0.5, k.eLin); tail.wind = 90; k.play(V, 'walk'); k.go(V, m + 38, 0.6, k.eLin); for (i = 0; i < 12; i++) { G.len = 1 - i / 12; yield 0.04; } k.play(P, 'idle', 0.2); yield 0.12; k.play(V, 'idle', 0.24); yield 0.24;
    } finally {
      st.tick = tick; st.front = st.behind = st.each = null; cam.punch = 0; o.passed = had; o.snuffed = false; V.hidden = P.hidden = V.free = P.free = false; k.halt(P); k.halt(V); P.y = V.y = 0; P.airborne = V.airborne = false; P.land = V.land = ''; P.x = P.px = m - 38; V.x = V.px = m + 38; P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6;
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
