// SHOW ME MY RIVAL - straight hands: the hunt's fourth stage, once he has thrown his sword away (body k8b). Movement and drawing only; no dice of the game.
//   beating 4  THROWN   over his head and across the world; he is there before you; a fist, and back through your own holes; a boot, and up; by the ankles, round and round
//                       through the town until there is no town; the moon; and down at his feet. R.Beat7.more[4], the same contract as the others (scene7_beat.js), and
//                       c.pin: true: it ends with you on your back and him over you, and nobody gets up (the pin goes on from there)
//   R.Hands7.enter(st) the way in: the sword goes over his shoulder, over the horizon    R.Hands7.bare(st, on) his sword is gone / is back
// To film: node tools/film_beat7.js 4 (SHORT=1, FLIP=1, VIDEO=file.mp4), node tools/film_hunt7.js enter4
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, INK = Q.night[0], G1 = Q.stone[2], G2 = Q.stone[4], G3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var PAGE = [[WHITE, INK, G3, PAPER], [INK, PAPER, G1, G2], [RED, INK, DARK, DARK], [PAPER, INK, G2, G3]];      // the page, what stands on it, what flies past, the ground
  function bare(st, on) { var V = st.r, c = V.clip; if (V.who !== (on ? 'k8' : 'k8b')) return; V.who = on ? 'k8b' : 'k8'; st.kit.play(V, c === 'idle' ? 'idle' : 'stand'); }

  R.Beat7 = R.Beat7 || {}; R.Beat7.more = R.Beat7.more || {};
  R.Beat7.more[4] = function (st, U) {
    var K = st.kit, P = st.p, V = st.r, sfx = K.sfx, box = U.box, bar = U.bar, disc = U.disc, noise = U.noise, mix = U.mix, clamp = U.clamp, HOLE = null, BIG = null;
    return function* (c) {
      var s = c.short, H = 330, gy = 200, pg = 0, z = 1.7, eye = 0, up = 0, vx = 0, vy = 0, vf = false, px = 40, py = 0, pt = 0, pf = true, town = [], lines = 0, over = 0, flash = 0, sky = 0, i, k, u0, x0, y0, th = 0, w = 0, swing = 0, disk = 0, dust = [], step = 0;
      function X(x) { return 90 + (x - eye) * z; }
      function Y(y) { return gy + (y + up) * z; }
      // a house in the world: x, which one, how it ended. holes: [x, y, his or yours]; b: how long ago its top went, and which way
      function put(x, q, k) { var o = { x: x, w: q[0], h: q[1], k: q[2], s: k || 1, holes: [], b: 0, d: 1 }; town.push(o); return o; }
      function hut(g, o) {
        var x = X(o.x), C = PAGE[pg], i, a, t = o.b, e, m = z * o.s, cutY = 46 / o.s; if (x > 260 && !t || x < -80 - o.w * m && !t) return;
        if (!t) { g.save(); g.translate(M.round(x), Y(0)); g.scale(m, m); U.house(g, [o.w, o.h, o.k], 0, 0); g.restore(); }
        else {
          box(g, C[1], x, Y(0) - 26 * z, o.w * m, 26 * z); for (i = 0; i < 5; i++) box(g, C[1], x + i * o.w * m / 5, Y(0) - (26 + noise(i + o.x) * 9) * z, o.w * m / 5, 10 * z);      // what stays is as high as his belt
          for (i = 0; i < 18; i++) { e = (4 + noise(i + o.x) * 13) * M.max(0.6, z * 0.8); a = noise(i + 9); box(g, i % 6 ? C[1] : RED, x + noise(i) * o.w * m + o.d * (120 + 420 * a) * z * t, Y(-28 - noise(i + 30) * (o.h * o.s - 28)) - 190 * a * t + 420 * t * t, e, e * (0.5 + noise(i + 5))); }
        }
        for (i = 0; i < o.holes.length; i++) { a = o.holes[i]; U.fig(g, a[2] ? BIG : HOLE, X(a[0]), Y(a[1]), z * (a[2] ? 1 : 1.15), C[0], a[2] ? 0 : a[3], !a[2]); if (a[4] < 0.5) for (k = 0; k < 9; k++) box(g, C[1], X(a[0]) + a[5] * (20 + 300 * noise(k + a[0])) * a[4], Y(a[1] - 20) + (noise(k + 4) - 0.6) * 130 * a[4] + 300 * a[4] * a[4], 3 + noise(k) * 8, 3 + noise(k + 6) * 7); }
      }
      function land(g) {
        var C = PAGE[pg], i, x, y = Y(0), a; box(g, C[0], 0, 0, 180, H); if (sky > 0) { for (i = 0; i < 45; i++) { x = i * 4; a = Y(-900) + (noise(i + 5) - 0.5) * 60; if (a > 0) box(g, INK, x, 0, 4, a); } }
        if (sky > 0) for (i = 0; i < 40; i++) { a = ((noise(i + 90) * H * 1.5 + up * 0.12) % (H * 1.5)); if (a < Y(-960)) box(g, i % 5 ? G2 : WHITE, noise(i + 30) * 180, a, 1, 1 + (i % 3)); }
        if (sky > 0) { a = H * 0.3 - (1260 - up) * 0.3; disc(g, PAPER, 146, a, 26, H); for (i = 0; i < 5; i++) disc(g, G3, 134 + noise(i + 4) * 26, a - 14 + noise(i + 21) * 28, 2 + noise(i) * 4, H); }      // you will see it again
        if (!(sky > 0 && up > 700)) U.sun(g, 118 - eye * 0.004, H * 0.27 + up * 0.03, 44, C[1] === INK ? INK : RED);
        for (i = 0; i < 9; i++) { x = ((i * 67 - eye * 0.22 * z) % 600 + 600) % 600 - 140; a = (20 + noise(i) * 34) * (0.6 + z * 0.3); if (y < H + a) for (k = 0; k < a; k += 2) box(g, C[2], x + k * 1.4, y - k, (a - k) * 2.8, 2); }
        if (lines) for (i = 0; i < 22; i++) { x = ((noise(i) * 460 - eye * z * (0.8 + noise(i + 3) * 0.6)) % 460 + 460) % 460 - 140; box(g, i % 5 ? C[2] : C[1], x, noise(i + 50) * H, 50 + noise(i + 8) * 90, i % 5 ? 1 : 2); }
        if (y < H) { box(g, C[3], 0, y, 180, H - y); box(g, C[1], 0, y, 180, 3); for (i = 0; i < 12; i++) { x = ((noise(i + 60) * 340 - eye * z * (1 + i * 0.05)) % 340 + 340) % 340 - 90; box(g, i % 3 ? C[2] : C[1], x, y + 9 + i * i * 1.1, 60, 1 + i / 4); } }
        for (i = 0; i < town.length; i++) hut(g, town[i]);
        for (i = 0; i < dust.length; i++) { a = dust[i]; if (a[1] < 0.5) for (k = 0; k < 6; k++) box(g, k & 1 ? C[2] : C[1], X(a[0] + (k - 2.5) * 8 * (1 + a[1] * 4)), Y(-noise(k + a[0]) * 60 * a[1]) - 2, (7 - k) * (1 - a[1]), (6 - k * 0.6) * (1 - a[1])); }
      }
      function him(g, q) { U.cut(g, V, X(vx), Y(vy), z, q ? INK : null, q ? INK : PAGE[pg][0] === INK ? PAPER : WHITE, 0, vf); }
      function you(g, q) { U.cut(g, P, X(px), Y(py), z, q ? INK : null, q ? INK : PAGE[pg][0] === INK ? PAPER : WHITE, M.round(pt / (PI / 12)) * PI / 12, pf); }
      // round and round: you, by the ankles, at the angle th: 0 to the right, PI / 2 towards us
      function wheel(g, q) {
        var cs = M.cos(th), sn = M.sin(th), a, r, i, n, big = 1 + 0.32 * sn, cx = X(vx) + cs * 50 * z, cy = Y(-34) + sn * 15 * z, C = PAGE[pg];
        function body() { g.save(); g.translate(M.round(cx), M.round(cy)); if (M.abs(cs) < 0.4) { g.scale(big * 1.1, big * 0.8); } else g.scale(big * clamp(M.abs(cs) * 1.1, 0.5, 1), big); U.cut(g, P, 0, 24 * z, z, q ? INK : null, q ? INK : C[0] === INK ? PAPER : WHITE, M.abs(cs) < 0.4 ? (sn > 0 ? PI : 0) : cs > 0 ? PI / 2 : -PI / 2, cs < 0); g.restore(); }
        function trail(front) {                 // where you have been: rings, held for a drawing each
          n = M.floor(6 + disk * 22); for (i = 1; i < n; i++) { a = th - i * 0.21; if (M.sin(a) >= 0 !== front) continue; for (r = 0; r < 3; r++) if (r < 1 + disk * 2.4) bar(g, r === 1 ? RED : r ? C[2] : C[1], X(vx) + M.cos(a) * (74 - r * 15) * z, Y(-34) + M.sin(a) * (25 - r * 5) * z, X(vx) + M.cos(a + 0.21) * (74 - r * 15) * z, Y(-34) + M.sin(a + 0.21) * (25 - r * 5) * z, M.max(0.5, (r === 1 ? 4 : 2.4) * z * (1 - i / n))); }
        }
        if (z < 0.5) {                          // far away it is only weather
          for (i = 0; i < 13; i++) { r = 9 + i * 3.4 + noise(i + M.floor(th * 1.3)) * 5; a = th * 1.7 + i; cy = Y(0) - 3 - i * 8.5; cx = X(vx) + M.sin(th * 0.5 + i * 0.5) * i * 0.8; box(g, WHITE, cx - r - 1, cy - 2, r * 2 + 2, 5); box(g, i % 3 === 1 ? RED : INK, cx - r, cy - 1, r * 2, i % 3 === 1 ? 4 : 2.5); box(g, WHITE, cx + M.cos(a) * r * 0.7 - 4, cy - 1, 8, 1.5); }
          U.cut(g, V, X(vx), Y(0), 0.5, null, WHITE, 0, vf); g.save(); g.translate(X(vx) + cs * 40, Y(-40)); U.cut(g, P, 0, 14, 0.6, null, WHITE, cs > 0 ? PI / 2 : -PI / 2, cs < 0); g.restore(); return;
        }
        if (swing) trail(false); if (sn < 0) body(); him(g, q); if (sn >= 0) body(); if (swing) trail(true);
      }
      function shot() {
        U.paint(function (g, h) {
          H = h; gy = M.round(H * 0.64); g.save(); if (U.dir() < 0) { g.translate(180, 0); g.scale(-1, 1); }
          var q = flash > 0; if (q) box(g, flash > 1 ? WHITE : RED, 0, 0, 180, H); else land(g);
          if (swing) wheel(g, q); else { if (over) { you(g, q); him(g, q); } else { him(g, q); you(g, q); } }
          U.fx(g); g.restore();
        });
      }
      function go(sec, fn) { return U.run(sec, function (u, dt) { var i, j; for (i = 0; i < town.length; i++) { if (town[i].b) town[i].b += dt; for (j = 0; j < town[i].holes.length; j++) town[i].holes[j][4] += dt; } for (i = 0; i < dust.length; i++) dust[i][1] += dt; if (fn) fn(u, dt); }); }
      function hits(x, y, r, n, p, col) { U.pop(X(x), Y(y), r, col || RED); U.spill(X(x), Y(y), n, pg === 2 ? WHITE : RED, vf ? PI : 0, 280, 260); U.quake(4 + r * 0.12); sfx('hit', p, 1); P.white = 0; }
      function feet() { if (U.now() - step > 0.1) { step = U.now(); dust.push([vx - 8, 0]); if (dust.length > 12) dust.shift(); sfx('step', 0.6, 0.8); } }
      function through(o, dir) { if (o.holes.length && !o.big && (vx - o.x - o.w / 2) * dir > 0 && dir < 0) { o.big = 1; K.pose(BIG, 'sprint', 2); o.holes.push([o.x + o.w * o.s / 2, 0, 1, 0, 0, dir]); sfx('door_burst', 0.7, 1); U.quake(6); } }
      if (!HOLE) { HOLE = K.actor(P.who, 0, false); BIG = K.actor('k8b', 0, false); } K.pose(HOLE, 'star', 0); K.pose(BIG, 'straight', 2);

      // ---- 0: his fist, on the stage as it stands. 1: over his head. He holds you there: he is choosing where to
      bare(st, true); U.hand(true); try { yield* U.begin(c); } finally { U.hand(false); }
      vx = 0; px = 30; py = -17; K.play(V, 'catch', 0.16, 0, 3); K.play(P, 'caught'); V.trail = P.trail = 0; shot(); sfx('clash_g', 0.4, 0.8); eye = 8; z = 1.75;
      yield* go(s ? 0.1 : 0.22); K.play(V, 'press', 0.26, 0, 2); K.play(P, 'dangle'); sfx('whoosh_s', 0.4, 1); over = 1;
      yield* go(s ? 0.14 : 0.24, function (u) { var e = K.eOut(u); px = mix(30, 14, e); py = mix(-17, -50, e) - 14 * M.sin(u * PI); pt = PI / 2 * e; });
      K.play(V, 'press', 1, 2, 3); sfx('land', 0.6, 0.8); U.quake(5); if (!s) { K.play(P, 'flung', 0.6); sfx('hunt_silence', 1, 1); yield* go(0.32, function (u) { pt = PI / 2 + M.sin(u * 26) * 0.14; z = 1.75 + 0.12 * u; }); }
      K.cut(V, 'heave', s ? 0.1 : 0.2); K.play(P, 'dangle'); yield* go(s ? 0.1 : 0.2, function (u) { px = mix(14, -16, K.eOut(u)); py = -50 + 6 * u; }); sfx('whoosh_f', 0.4, 1); sfx('dash', 0.5, 1); U.quake(9); yield* go(0.05, function (u) { px = mix(-16, 46, u); py = -46; pt = PI * 0.7; });

      // ---- 2: across the world, through whatever is in the way; and then steps, from behind
      lines = 1; K.play(P, 'star'); over = 0; x0 = 0; var L = s ? [330] : [330, 640, 930], hs = L.map(function (x, i) { return put(x, [[44, 130, 1], [66, 92, 0], [50, 118, 1]][i]); }), far = s ? 560 : 1330, n = 0;
      K.play(V, 'sprint'); vx = -40; shot();
      yield* go(s ? 0.34 : 1.08, function (u) {
        px = mix(46, far - 150, u); py = -46 - 8 * M.sin(u * PI); pt = 0.7 * PI + u * (s ? 4 : 12.6); z = mix(1.75, 1.12, K.eOut(M.min(1, u * 2.4))); eye = px + 22 - 20 * u;
        if (n < hs.length && px > hs[n].x + hs[n].w / 2) { hs[n].holes.push([hs[n].x + hs[n].w / 2, py, 0, M.round(pt / 0.26) * 0.26, 0, 1]); U.pop(X(px), Y(py - 24), 40, RED); U.quake(8); sfx(['glass_storm', 'land', 'door_burst'][n], 0.8 - n * 0.08, 1); n++; }
        vx = u < 0.36 ? px - 200 : mix(px - 120, px + 104, clamp((u - 0.36) / 0.64, 0, 1)); if (u > 0.36) feet();
      });
      // he is there. He has had time to turn round
      K.play(V, 'skid', 0.14); vf = false; x0 = vx; u0 = px; yield* go(s ? 0.08 : 0.17, function (u) { vx = mix(x0, far + 34, K.eOut(u)); px = mix(u0, far - 78, u); pt += 0.16; eye = mix(u0 + 2, far - 16, K.eOut(u)); z = 1.12; });
      vf = true; K.play(V, 'straight', 0.12, 0, 1); lines = 0; if (!s) { sfx('hunt_silence', 1, 0.8); u0 = px; yield* go(0.34, function (u) { px = mix(u0, far - 46, u); pt = mix(pt, 14.1, 0.1); eye = mix(far - 16, far - 4, u); z = 1.12 + 0.4 * u; }); }
      K.cut(V, 'straight', 0.05); yield* go(0.05, function (u) { px = mix(px, far - 12, u); }); pt = 0; pf = true; py = -14; px = far - 14; K.pose(P, 'gutted', 1); flash = 1; hits(far - 10, -38, 90, 22, 0.55); sfx('final_blow', 0.7, 1); sfx('land', 0.4, 1); K.hold(s ? 0.1 : 0.2); yield* go(0.06); flash = 0; K.play(P, 'gutted', 1, 1, 2);
      yield* go(s ? 0.05 : 0.16, function (u) { px = far - 14 - 5 * u; eye = far + 2; z = 1.55 + 0.15 * u; });

      // ---- 3: back, and through your own holes this time. He does not look for a hole
      lines = 1; K.play(V, 'sprint'); vf = true; dust.length = 0; sfx('whoosh_f', 0.5, 1); var to = s ? 330 : 90, BL = s ? [] : [['knee', 0.24, 'gutted', 26, 'land'], ['axe', 0.44, 'bentback', 30, 'clank'], ['straight', 0.62, 'flung', 42, 'land'], ['uppercut', 0.79, 'launch', 26, 'glass_storm']]; n = 0; u0 = far - 19; x0 = vx; k = 0;
      if (!s) hs.forEach(function (o) { o.holes[0][1] = -30; });
      yield* go(s ? 0.24 : 1.36, function (u, dt) {
        var q = BL[n], near = q ? q[1] : 9; px = mix(u0, to + 60, u); z = mix(1.7, 1.2, K.eOut(M.min(1, u * 5))); py = mix(-14, -30, M.min(1, u * 5)) - (u > 0.8 ? (u - 0.8) * 60 : 0); eye = px + 30; if (V.clip === 'sprint') feet(); hs.forEach(function (o) { through(o, -1); });
        var want = px + (s ? 60 : 46); vx = mix(x0, want, M.min(1, u * 7)); if (q && u > near - 0.055 && k === n) { k = n + 1; K.cut(V, q[0], 0.075); }
        if (q && u >= near) { vx = px + q[3]; K.play(P, q[2], 0.4); hits(px + 4, py - 24, 40 + n * 8, 10 + n * 3, 0.75 + n * 0.1); sfx(q[4], 0.8, 0.8); K.hold(0.055); n++; } else if (n && u < BL[n - 1][1] + 0.05) vx = px + BL[n - 1][3];
        else if (V.clip !== 'sprint' && u < near - 0.055) K.play(V, 'sprint'); pt = P.clip === 'flung' ? 0 : -0.3 - u * 0.4;
      });
      // and past you again
      K.play(V, 'sprint'); K.play(P, 'flung'); x0 = vx; u0 = px; y0 = py; pt = 0; yield* go(s ? 0.14 : 0.3, function (u) { vx = mix(x0, to - 90, K.eIn(u)); px = mix(u0, to + 14, u); py = y0; eye = mix(u0 + 30, to - 30, u); feet(); });
      vf = false; lines = 0; K.cut(V, 'punt', 0.2); u0 = px; yield* go(0.2, function (u) { vx = mix(to - 90, to - 46, K.eOut(u)); px = mix(u0, to - 14, u); py = mix(y0, -26, u); eye = mix(to - 30, to - 40, u); z = 1.2 + 0.3 * u; });
      flash = 2; K.pose(P, 'bentback', 2); hits(to - 14, -52, 90, 20, 0.6); sfx('land', 0.45, 1); sfx('clash_g', 0.4, 0.7); K.hold(s ? 0.08 : 0.17); yield* go(0.05); flash = 0; yield* go(0.06);

      // ---- 4: up. It takes a while. He does not look
      sky = 1; K.play(P, 'flung'); town.length = 0; dust.length = 0; pg = 3; sfx('whoosh_s', 0.7, 1); yield* go(s ? 0.2 : 0.55, function (u) { var e = K.eOut(u); py = mix(-26, -1250, e); up = M.max(0, -py - 90) * 1; z = mix(1.5, 1.05, M.min(1, u * 2)); eye = px; });
      if (!s) { K.play(P, 'float'); sfx('hunt_silence', 1, 1); yield* go(0.3, function (u) { py = -1250 - 10 * M.sin(u * PI); pt = -0.4 - u * 1.5; }); }
      sky = 0; up = 0; pg = 0; z = 1.15; vx = 0; px = 24; eye = 0; pt = PI; pf = true; K.play(P, 'dangle'); put(-150, [40, 110, 1]); put(120, [60, 84, 4]); py = -420; over = 0; if (!s) { K.play(V, 'fold'); yield* go(0.28); K.play(V, 'claim'); sfx('string', 0.6, 0.4); yield* go(0.14); } else K.pose(V, 'claim', 1);
      yield* go(0.13, function (u) { py = mix(-420, -22, K.eIn(u)); }); sfx('clash_g', 0.5, 1); sfx('land', 0.7, 1); U.quake(8); U.pop(X(px), Y(-70), 34, INK); K.hold(0.08); yield* go(s ? 0.06 : 0.22, function (u) { pt = PI + M.sin(u * 16) * 0.3 * (1 - u); z = 1.15 + 0.35 * u; });

      // ---- 5: round, and round, and he begins to walk
      town.length = 0; swing = 1; pt = 0; th = 0; var v = 5, tours = 0, kinds = [[44, 130, 1], [60, 84, 4], [50, 118, 1], [66, 92, 0], [40, 150, 1], [44, 80, 2]];
      function turn(sec, v1, walk, fn) { var v0 = v; return go(sec, function (u, dt) {
        var i, o, a = M.floor(th / PI); v = mix(v0, v1, u); th += v * dt; K.pose(V, 'whirl', ((M.round(th / (PI / 4)) % 8) + 8) % 8); vf = false; if (M.floor(th / PI) !== a) { tours++; sfx(tours & 1 ? 'whoosh_s' : 'whoosh_f', 0.45 + v * 0.018, 0.9); dust.push([vx + (tours & 1 ? 20 : -20), 0]); if (dust.length > 10) dust.shift(); }
        vx += walk * dt; if (fn) fn(u, dt); for (i = 0; i < town.length; i++) { o = town[i]; if (!o.b && M.abs(o.x + o.w * o.s / 2 - vx) < 76 + o.w * o.s * 0.3) { o.b = 0.01; o.d = i & 1 ? -0.5 : 1; U.quake(5 + 5 * M.min(1, z)); hits(o.x + o.w / 2, -34, 40 * M.max(0.5, z), 8, 0.6 + noise(i) * 0.5); sfx(['glass_storm', 'land', 'door_burst', 'stone'][i % 4], 0.6 + noise(i + 3) * 0.4, 0.9); if (z > 0.8) K.hold(0.03); } }
      }); }
      if (!s) { z = 1.5; yield* turn(0.9, 14, 0, function (u) { eye = 0; z = 1.5 - 0.1 * u; disk = u * 0.35; }); }
      // through the town
      town.length = 0; pg = 2; lines = 0; vx = 0; for (i = 0; i < (s ? 5 : 12); i++) put(120 + i * 74 + noise(i) * 20, kinds[i % 6], 1 + noise(i + 7) * 0.3); if (s) v = 16; disk = 0.4; z = 1.2; eye = 0;
      yield* turn(s ? 0.4 : 1.15, 22, s ? 760 : 700, function (u) { eye = vx + 26; disk = 0.4 + u * 0.4; });
      // from far away: the town, and what is left of it
      if (!s) { town.length = 0; dust.length = 0; pg = 0; z = 0.34; vx = -300; eye = 0; disk = 1; for (i = 0; i < 20; i++) put(-220 + i * 27 + noise(i + 2) * 8, kinds[(i * 5) % 6], 0.9 + noise(i + 11) * 1.1); yield* turn(1.05, 27, 520); town.forEach(function (o) { if (o.b) o.b = 9; }); }
      // there is no town any more. He turns
      pg = 1; z = 1.55; town.length = 0; dust.length = 0; vx = 0; eye = 0; disk = 1; yield* turn(s ? 0.16 : 0.5, 38, 0, function (u) { z = 1.55 + 0.25 * u; });

      // ---- 6: and lets go
      swing = 0; K.pose(V, 'heave', 1); vf = false; K.play(P, 'dangle'); px = 40; py = -20; pt = PI * 0.3; flash = 2; sfx('final_blow', 0.5, 1); sfx('whoosh_f', 0.3, 1); U.quake(14); K.hold(0.1); yield* go(0.05); flash = 0; yield* go(0.12, function (u) { px = 40 + 110 * u; py = -20 - 100 * u; });
      var t = 0, back = 0, hurt = 0, mx = 128, tilt = 0, near = 0;
      U.wipe(); U.paint(function (g, h) {
        var i, a, r, b, my, R0, q; H = h; b = M.round(H * 0.8); my = H * 0.24; g.save(); if (U.dir() < 0) { g.translate(180, 0); g.scale(-1, 1); } box(g, flash ? RED : INK, 0, 0, 180, H);
        if (!flash) for (i = 0; i < 50; i++) box(g, i % 8 ? G2 : WHITE, noise(i + 9) * 180, noise(i + 70) * H, i % 11 ? 0.5 : 1, i % 11 ? 0.5 : 1);
        if (near) { R0 = 112; disc(g, flash ? INK : PAPER, 182 + tilt * 24, H * 0.4, R0, H); if (!flash) for (i = 0; i < 9; i++) disc(g, G3, 128 + tilt * 24 + noise(i + 4) * 90, H * 0.4 - 80 + noise(i + 21) * 160, 3 + noise(i) * 9, H);
          if (!flash) for (i = 0; i < 9; i++) { a = PI + (i - 4) * 0.42; q = 40 * tilt; bar(g, INK, 76 + tilt * 24, H * 0.4, 76 + tilt * 24 - M.cos(a) * q * (0.7 + noise(i)), H * 0.4 + M.sin(a) * q, 2); } if (tilt) for (i = 0; i < 14; i++) { a = noise(i + 3); box(g, PAPER, 72 - a * 90 * tilt, H * 0.4 + (noise(i) - 0.5) * 200 * tilt, 3 + a * 8, 3 + noise(i + 5) * 6); }
          U.cut(g, P, 72 - back * 120, H * 0.4 + 36 + back * 120, 1.5, flash ? INK : null, flash ? INK : WHITE, back ? -back * 5 : PI / 2 - 0.2, true); g.restore(); return; }
        disc(g, PAPER, 90, b + 420, 420, H); box(g, INK, 0, H, 180, 1); disc(g, PAPER, mx + tilt * 12, my - tilt * 5, 20, H); if (hurt) { disc(g, INK, mx + tilt * 12 - 12, my - tilt * 5 + 6, 5, H); bar(g, INK, mx + tilt * 12 - 12, my + 6 - tilt * 5, mx + tilt * 12 + 6, my - 4 - tilt * 5, 1); }
        r = back ? 1 : t; bar(g, RED, 40, b, mix(40, mx - 18, r), mix(b, my + 8, r), 3); bar(g, WHITE, 40, b, mix(40, mx - 18, r), mix(b, my + 8, r), 1); if (back) { bar(g, RED, mx - 18, my + 8, mix(mx - 18, 40, back), mix(my + 8, b - 60 * M.sin(back * PI), back), 3); }
        r = back || t; bar(g, WHITE, mix(back ? mx - 18 : 40, back ? 40 : mx - 18, r) - 2, mix(back ? my + 8 : b, back ? b : my + 8, r), mix(back ? mx - 18 : 40, back ? 40 : mx - 18, r) + 2, mix(back ? my + 8 : b, back ? b : my + 8, r), 4); U.fig(g, V, 40, b + 4, 0.35, INK, 0, false); g.restore();
      });
      yield* U.run(s ? 0.2 : 0.42, function (u) { t = K.eOut(u); }); near = 1; K.pose(P, 'star', 0); flash = 1; U.quake(15); sfx('big_bell', 1.1, 1); sfx('land', 0.35, 1); sfx('stone', 0.5, 1); K.hold(s ? 0.1 : 0.2); yield* U.run(0.05); flash = 0; yield* U.run(s ? 0.1 : 0.34, function (u) { tilt = K.eOut(u); });
      if (!s) { K.play(P, 'flung'); yield* U.run(0.16, function (u) { back = u; }); } near = 0; hurt = 1; back = 0.01; sfx('whoosh_s', 0.5, 1); yield* U.run(s ? 0.16 : 0.34, function (u) { back = M.max(0.01, K.eIn(u)); });

      // ---- 7: a flat country, and he in the middle of it. He makes a little room
      var fall = 0, chip = 0, hole = 0; z = 1.7; vx = 104; K.play(V, 'fold'); K.play(P, 'undone'); U.wipe();
      U.paint(function (g, h) {
        var i, x, y; H = h; gy = M.round(H * 0.68); g.save(); if (U.dir() < 0) { g.translate(180, 0); g.scale(-1, 1); } box(g, WHITE, 0, 0, 180, H); disc(g, INK, 130, H * 0.22, 30, H); disc(g, WHITE, 116, H * 0.22 + 6, 7, H); bar(g, WHITE, 116, H * 0.22 + 6, 142, H * 0.22 - 10, 1.5); for (i = 0; i < 6; i++) box(g, INK, 104 - i * 5 - noise(i) * 5, H * 0.22 + 4 + noise(i + 3) * 18, 2 + noise(i) * 3, 2);      // it will never be round again
        box(g, INK, 0, gy, 180, 3); box(g, PAPER, 0, gy + 3, 180, H - gy); for (i = 0; i < 14; i++) box(g, i % 4 ? G3 : INK, noise(i + 60) * 200 - 20, gy + 10 + i * i * 0.6, 40, 1 + i / 6); for (i = 0; i < 9; i++) box(g, INK, i * 22 + noise(i) * 9, gy - 1 - noise(i + 4) * 3, 6 + noise(i + 5) * 8, 3);      // that was the town
        if (hole) { for (i = -34; i < 35; i += 2) { y = 8 * M.sqrt(1 - i * i / 1225); box(g, INK, 104 + i, gy, 2, y); } for (i = 0; i < 10; i++) { x = 104 + (i < 5 ? -1 : 1) * (22 + (i % 5) * 9 + noise(i) * 5); bar(g, INK, x, gy + 1, x + (i < 5 ? -1 : 1) * 5, gy - 9 - noise(i + 6) * 12 * (1 - (i % 5) / 6), 3); } }
        if (!hole && fall > 0) { bar(g, RED, 112, gy - 420 * (1 - fall) - 420, 104, gy - 420 * (1 - fall), 5); } U.cut(g, V, vx, gy, z, null, WHITE, 0, false); if (fall > 0) U.cut(g, P, 104, gy + (hole ? 4 : -420 * (1 - fall)), z, null, WHITE, 0, true);
        if (chip) { x = gy - 11 - 340 * (1 - chip); disc(g, INK, 158, x, 12, H); disc(g, PAPER, 158, x, 10, H); disc(g, G3, 155, x - 3, 3, H); } U.fx(g); g.restore();
      });
      sfx('hunt_silence', 1, 1); yield* U.run(s ? 0.12 : 0.42); if (!s) { K.play(V, 'stalk', 0.1); sfx('hunt_step', 0.8, 1, { near: 2 }); }
      yield* U.run(s ? 0.1 : 0.34, function (u) { vx = mix(104, 56, u); }); K.play(V, 'stand', 0.1); yield* U.run(0.16, function (u) { fall = K.eIn(u) + 0.001; }); fall = hole = 1; K.play(P, 'slam', 0.5, 1, 4); U.quake(15); sfx('final_blow', 0.45, 1); sfx('land', 0.35, 1); sfx('thunder', 0.6, 0.8); U.pop(104, gy - 6, 80, RED, 0); U.spill(104, gy, 24, INK, -PI / 2, 260, 480); K.hold(s ? 0.1 : 0.2);
      yield* U.run(s ? 0.3 : 0.4); if (!s) { yield* U.run(0.18, function (u) { chip = K.eIn(u) + 0.001; }); sfx('clank', 0.5, 0.9); sfx('land', 1.2, 0.5); U.quake(3); yield* U.run(0.34); }
      yield* U.back('drop', s, c.pin ? 34 : 0);
    };
  };

  // ================================================================ the way in. He is losing, and it is not going fast enough for him
  // pen: { run, paint, fig, cut, blade, town, quake } of scene7_huntend.js
  function* enter(st, U) {
    var K = st.kit, V = st.r, sfx = K.sfx, P7 = R.HuntEnd7.pen, box = P7.box, disc = P7.disc, bar = P7.bar, mix = P7.mix, noise = P7.noise, H = 330, z = 2.4, fly = -1, blink = 0, dent = 0, x = 66, i;
    bare(st, false); K.play(V, 'regard', 0.05); if (R.Audio) R.Audio.music(null, 0.3);
    U.paint(function (g, h) {
      var i, y, hy, u, sx, sy, l; H = h; hy = M.round(H * 0.5); y = M.round(H * 0.86); box(g, WHITE, 0, 0, 180, H); disc(g, INK, 132, hy - 34, 40); U.town(g, hy, INK, 0.6); box(g, PAPER, 0, hy, 180, H - hy); box(g, INK, 0, hy, 180, 1);
      for (i = 0; i < 24; i++) { u = noise(i + 300); u *= u; box(g, G3, noise(i + 330) * 190 - 10, hy + 5 + u * (H - hy), 4 + 60 * u, u > 0.4 ? 1.5 : 0.5); }
      function sword() { u = fly; sx = mix(52, 138, u); sy = mix(y - 72 * 2, hy, u) - 96 * M.sin(u * PI * 0.94) * (1 - u * 0.35); l = mix(104, 5, M.pow(u, 0.45)); if (u > 0.9 && sy > hy - 3) return; U.blade(g, sx, sy, -1.2 - M.floor(u * 34) * 0.62, l + 3, mix(6, 1.5, M.pow(u, 0.45)), sy < hy && M.hypot(sx - 132, sy - hy + 34) < 40 ? WHITE : INK, RED); U.blade(g, sx, sy, -1.2 - M.floor(u * 34) * 0.62, l, mix(3, 0.5, M.pow(u, 0.45)), WHITE, RED); }
      if (fly >= 0.3 && fly < 1) sword();
      if (blink) { for (i = 0; i < 8; i++) { u = i * PI / 4; l = (i & 1 ? 9 : 22) * blink; bar(g, i & 1 ? RED : WHITE, 138, hy - 2, 138 + M.cos(u) * l, hy - 2 + M.sin(u) * l * 0.8, 2); } }
      if (dent) { for (i = 0; i < 7; i++) box(g, i & 1 ? INK : RED, 138 - 6 + i * 2 + (i - 3) * dent * 5, hy - 2 - M.sin(M.min(1, dent) * PI) * (20 + noise(i) * 34), 3, 4); box(g, WHITE, 134, hy - 4, 9, 5); }      // there is a gap in the town now
      U.cut(g, V, x, y, z, null, WHITE, 0, false); if (fly >= 0 && fly < 0.3) sword();
    });
    // He looks at it. One side, the other
    sfx('hunt_silence', 1, 1); yield* U.run(0.85);
    K.cut(V, 'overback', 0.17); yield* U.run(0.17); bare(st, true); K.play(V, 'overback', 0.6, 1, 2); fly = 0; sfx('whoosh_s', 0.6, 1); yield* U.run(0.08, function (u) { fly = u * 0.06; });
    K.play(V, 'crack', 1.7, 0, 5); yield* U.run(0.78, function (u) { var k = M.floor(u * 6); fly = 0.06 + 0.94 * u; if (k !== i) { i = k; sfx('whoosh_f', 1.2 + k * 0.12, 0.7 - k * 0.1); } });
    // far away something is very bright for a moment. The sound takes its time
    fly = 1; blink = 1; yield* U.run(0.1); blink = 0; yield* U.run(0.42);
    sfx('stone', 0.4, 0.7); sfx('thunder', 0.5, 0.7); U.quake(3); yield* U.run(0.4, function (u) { dent = u; });
    K.play(V, 'squeeze', 0.5); if (R.Audio) R.Audio.music('hunt_drums', 0.05); for (i = 0; i < 2; i++) { yield* U.run(0.2, function (u) { z = 2.4 + i * 0.35 + 0.1 * u; }); sfx('land', 0.8 - i * 0.15, 1); sfx('stone', 1.2, 0.7); U.quake(5); }
    yield* U.run(0.3);
  }

  R.Hands7 = { bare: bare, enter: enter };
})(globalThis.RIVAL = globalThis.RIVAL || {});
