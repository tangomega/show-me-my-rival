// SHOW ME MY RIVAL 2.0 - the Hunt, stage 5: how it begins (he falls out of the picture before, onto the field of swords), and more ways for a sword to go in (list and rules: hunt_turn3.js).
(function (R) {
  'use strict';
  var M = R.HuntMoves, T = R.HuntTurn, G = T.page, B = T.brush, PI = Math.PI, Q = R.Pal.R7, INK = Q.night[0], G1 = Q.stone[2], G2 = Q.stone[4], G3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var U = R.HuntEnd7.pen, clamp = U.clamp, mix = U.mix, noise = U.noise, box = U.box, disc = U.disc, bar = U.bar, sfx = M.sfx, sin = Math.sin, cos = Math.cos, abs = Math.abs, round = Math.round, floor = Math.floor, max = Math.max;
  var run = G.run, ease = G.ease, part = G.part, scratch = G.scratch, sword = T.sword, add = T.add3, poly = B.poly, body = B.body, blood = B.blood, rays = B.rays, streaks = B.streaks, go = B.go, step = B.step, H = 360;

  // ================================================================ INTO BOTH
  // Back to back, three paces, and round. Both have thrown before they have looked
  add('x', 1, 2, '', 'paces', function* (X) {
    var P = X.P, V = X.V, k = X.k, px = 80, vx = 101, fl = 0, ph = 0, i, a, b; k.play(P, 'stand', 0.1); k.play(V, 'stand', 0.1); sfx('hunt_silence', 1, 1);
    X.page(function (g, h, f) {
      var y = round(h * 0.6), i; H = h; box(g, f ? RED : PAPER, -20, -20, 220, h + 40); if (f) rays(g, INK, 90, y - 44, 70, 24); else { G.sun(g, INK, 90, y - 64, 40); for (i = 0; i < 6; i++) box(g, G3, noise(i) * 170 - 10, y - 150 + i * 23, 30 + noise(i + 3) * 40, 1); } box(g, INK, 0, y, 180, 2); G.ground(g, y, G3, 0, 16, 100);
      for (i = 0; i < 7; i++) box(g, i === 3 ? RED : G2, 20 + i * 23, y + 5, 2, 5);      // the paces are marked
      body(g, V, vx, y, 2.1, { f: ph > 0, l: f ? WHITE : INK, c: f ? INK : undefined }); body(g, P, px, y, 2.1, { f: ph === 0, l: INK, c: f ? WHITE : undefined });
      if (ph === 1) { sword(g, mix(px + 24, vx - 4, fl), y - 62, 0.04, 28, WHITE, RED, INK, 2); sword(g, mix(vx - 24, px + 4, fl), y - 34, PI - 0.04, 28, WHITE, RED, INK, 2); }
    });
    yield* run(0.3); k.play(P, 'walk'); k.play(V, 'walk'); for (i = 0; i < 3; i++) { a = px; b = vx; sfx('step', 0.9 - i * 0.12, 1); step(0.4); G.shake(1 + i); yield* run(0.24 - i * 0.02, function (u) { u = ease(part(u, 0, 0.6)); px = a - 15 * u; vx = b + 15 * u; }); }
    ph = 1; fl = -0.4; k.play(P, 'hurl', 0.12, 2, 4); k.play(V, 'hurl', 0.12, 2, 4); P.bare = true; sfx('whoosh_f', 0.8, 1); sfx('whoosh_s', 1.1, 0.8); yield* run(0.05); fl = 0; i = 0; yield* run(0.17, function (u) { fl = u; if (u > 0.35 && !i) { i = 1; k.play(P, 'crack', 0.05, 0, 1); k.play(V, 'crack', 0.05, 0, 1); } }); fl = 1;
    X.inn(px, H * 0.6 - 40, PI); blood(vx, H * 0.6 - 60, 0, 20); yield* go(X, 0.24); ph = 2; k.play(P, 'crack', 0.3, 1, 3); k.play(V, 'crack', 0.3, 1, 3); yield* run(0.3, function (u) { px = mix(35, 28, u); vx = mix(146, 152, u); }); k.play(P, 'kneel', 0.2); k.play(V, 'kneel', 0.2); sfx('land', 0.6, 1); G.shake(4); yield* run(0.32);
  });
  // The largest sword of all stands between them. So they run up it, one on each side, and stab through it
  add('x', 3, 4, '', 'steel', function* (X) {
    var P = X.P, V = X.V, k = X.k, off = 0, u1 = 0, thr = 0, open = 0, ph = 0, i, j = 0; k.play(P, 'sprint'); k.play(V, 'sprint'); sfx('dash', 0.8, 1); sfx('gust', 0.7, 0.8);
    function steel(g, h, s, f) {                                                            // one half of it. s: which side
      var x = 90 + s * open * 34, y; g.save(); g.translate(x, h); g.rotate(s * open * 0.22); g.translate(-x, -h); poly(g, f ? INK : WHITE, [x, -60, x + s * 20, -60, x + s * 20, h + 80, x, h + 80]); box(g, f ? INK : G2, s > 0 ? x + 5 : x - 8, -60, 3, h + 140); box(g, f ? WHITE : INK, x + (s > 0 ? 20 : -22), -60, 2, h + 140);
      for (y = 0; y < 12; y++) { var q = ((y * 47 + off * 1.6) % 564 + 564) % 564 - 60; box(g, y % 4 ? G3 : RED, s > 0 ? x + 11 + noise(y) * 4 : x - 17 + noise(y) * 4, q, 3, 14 + noise(y + 3) * 16); } g.restore();
    }
    X.page(function (g, h, f) {
      var y = round(h * 0.5), z = 1.6, d = open * 40, i; H = h; box(g, f ? RED : INK, -20, -20, 220, h + 40); if (f) rays(g, INK, 90, y, 80, 26); else { disc(g, RED, 90, y - 30 + u1 * 40, 84); streaks(g, G1, 30, -off * 1.4, 1, 50); }
      steel(g, h, -1, f); steel(g, h, 1, f); if (thr && !open) for (i = 0; i < 9; i++) scratch(g, i % 3 ? INK : RED, 90, y + 4, 90 + (noise(i) - 0.5) * 30, y + (i - 4) * 26 * thr, 3, i * 5);
      body(g, V, 137 + d, y + 20 * z + 6 + d * 1.6, z, { f: 1, r: PI / 2 + open * 0.8, l: PAPER, c: f ? INK : undefined }); body(g, P, 45 - d, y + 20 * z + d * 1.6, z, { r: -PI / 2 - open * 0.8, l: f ? INK : PAPER, c: f ? WHITE : undefined });
      if (thr) { sword(g, mix(66, 146, thr) + d, y - 9 + d * 1.6, 0.04 + open * 0.5, 34, f ? WHITE : WHITE, RED, INK, 2); sword(g, mix(114, 34, thr) - d, y + 15 + d * 1.6, PI - 0.04 - open * 0.5, 34, WHITE, RED, INK, 2); }
    });
    yield* run(0.72, function (u, dt) { u1 = u; off += (260 + 420 * u) * dt; if (floor(u * 7) !== j) { j = floor(u * 7); sfx('step', 0.8 + j * 0.09, 0.9); G.shake(1.5); } }); sfx('hunt_silence', 1, 0.8); k.play(P, 'thrust', 0.2, 0, 0); k.play(V, 'thrust', 0.2, 0, 0); yield* run(0.2, function (u, dt) { off += 120 * (1 - u) * dt; }); k.play(P, 'thrust', 0.02, 1, 1); k.play(V, 'thrust', 0.02, 1, 1); yield* run(0.05, function (u) { thr = 0.4 + 0.6 * u; }); thr = 1;
    X.inn(34, H * 0.5, PI); blood(146, H * 0.5, 0, 26); sfx('clang', 0.4, 1); yield* go(X, 0.26); k.play(P, 'crack', 0.2, 1, 3); k.play(V, 'crack', 0.2, 1, 3); sfx('bell', 0.5, 0.8); yield* run(0.26, function (u) { G.shake(3); off = u * 3; }); sfx('door_burst', 0.4, 1); sfx('guard_break', 0.4, 1); G.shake(12); k.play(P, 'undone'); k.play(V, 'undone'); yield* run(0.5, function (u) { open = max(0.01, u * u * 1.5); });      // it opens down the middle, and each falls with his half
  });
  // Brow to brow, and a breath each. What the hands do is only seen when it is done
  add('x', 5, 6, '', 'brows', function* (X) {
    var P = X.P, V = X.V, k = X.k, near = 0, thr = 0, away = 0, i, t0 = G.time(), who = V.who; k.play(P, 'stand', 0.1); k.play(V, 'stand', 0.1); X.strip(true); sfx('hunt_silence', 1, 1); sfx('mind', 0.35, 0.8);
    X.page(function (g, h, f) {
      var y = round(h * 0.42), zp = 6.6, zv = 6, b = sin((G.time() - t0) * 7) * 1.3, i, q; H = h;
      if (f) { for (i = 0; i < h + 40; i += 2) { q = round(90 + (i - y) * 0.2); box(g, INK, -20, i - 20, q + 20, 2); box(g, WHITE, q, i - 20, 220 - q, 2); } rays(g, RED, 90, y + 10, 120, 18); body(g, V, 148, y + 80, 2.5, { f: 1, l: WHITE, c: INK }); body(g, P, 32, y + 80, 2.8, { l: INK, c: WHITE }); sword(g, 168, y + 4, 0.03, 40, RED, RED, INK, 3); sword(g, 12, y + 34, PI - 0.03, 40, RED, RED, INK, 3); return; }
      box(g, RED, -20, -20, 220, h + 40); disc(g, WHITE, 90, y + 4, 66); for (i = 0; i < 15; i++) box(g, DARK, noise(i) * 180 - 20, i * 27, 20 + noise(i + 5) * 60, 2);
      body(g, V, mix(250, 137, near) + away * 26, y + 47 * zv + b + away * away * 330, zv, { f: 1, l: INK }); body(g, P, mix(-70, 45, near) - away * 26, y + 31 * zp - b + away * away * 300, zp, { l: INK });
      if (near >= 1 && !thr) for (i = 0; i < 6; i++) box(g, i & 1 ? WHITE : RED, 92 + (noise(i) - 0.5) * 22, y - 30 - noise(i + 3) * 30, 3, 3);
    });
    yield* run(0.36, function (u) { near = u * u; }); near = 1; sfx('clang', 0.35, 1); sfx('hit', 0.45, 1); G.shake(9); k.hold(0.06); for (i = 0; i < 2; i++) { sfx('hunt_breath', i ? 0.55 : 1, 1, { left: i ? 0.7 : 0.3 }); yield* run(0.36); } sfx('draw', 0.35, 1); yield* run(0.3); sfx('whoosh_f', 0.4, 1);
    V.who = 'k8b'; P.bare = true; k.play(V, 'stand', 0.02); yield* run(0.02); thr = 1; X.inn(24, H * 0.42 + 26, PI); blood(158, H * 0.42 - 4, 0, 34); yield* go(X, 0.38); P.bare = false; sfx('hunt_heart', 1, 1, { rate: 0.5 }); yield* run(0.34); yield* run(0.45, function (u) { away = u; }); V.who = who; sfx('land', 0.5, 1);      // the faces again: nothing has changed in them. Then they go down
  });

  // ================================================================ INTO YOU
  // He throws you up, and then he holds his sword up. He does not look. You come down by yourself
  add('p', 5, 6, 'S', 'spire', function* (X) {
    var P = X.P, V = X.V, k = X.k, ph = 0, u1 = 0, off = 0, sl = 0, who = V.who; k.play(V, 'uppercut', 0.3, 0, 3); k.play(P, 'launch', 0.3, 0, 3); X.strip(true); sfx('hit', 0.5, 1); sfx('whoosh_f', 0.4, 1);
    X.page(function (g, h, f) {
      var i, gy = round(h * 0.84), z = 2.2, y, x = 90, r, e; H = h; box(g, f ? RED : ph === 1 ? PAPER : INK, -20, -20, 220, h + 40);
      if (ph === 0) { G.sun(g, RED, 118, gy - 70, 60, 8); box(g, PAPER, 0, gy, 180, 2); G.ground(g, gy, G1, 0, 14, 40); body(g, V, 66, gy, z, {}); bar(g, WHITE, 102, gy - 30, 104, gy - 60 - u1 * 300, 5); body(g, P, 104, gy - 20 - u1 * 330, z, { f: 1, r: -u1 * 2 }); return; }
      if (ph === 1) {                                                                      // up there. Far below: a point, and somebody under it
        G.sun(g, INK, 90, h * 0.42, 70); r = 10; poly(g, INK, [-20, h - 14, 90, h - 22, 200, h - 14, 200, h + 20, -20, h + 20]); for (i = 0; i < 24; i++) if (abs(i - 12) > 1) box(g, G2, i * 8 - 4, h - 26 + abs(i - 12) * 0.5, 1, 6); box(g, RED, 89, h - 46, 2, 14); body(g, V, 88, h - 21, 0.42, { l: null }); body(g, P, 90, h * 0.42 + 40 - 10 * sin(u1 * PI), 2, { r: -0.5 + u1 * 1.1, l: WHITE }); return;
      }
      if (f) rays(g, INK, 90, h * 0.36, 70, 30); else { e = ph === 2 ? u1 : 1; streaks(g, G1, 34, off, 1, 60 * (ph === 2 ? 1 : 0) + 4); G.sun(g, WHITE, 90, mix(h + 130, gy - 60, e * e), 86, 9); }
      e = ph === 2 ? mix(0.12, 1, u1 * u1) : 1; z *= e; y = mix(h + 30, gy, e); box(g, INK, 0, y, 180, h); box(g, f ? WHITE : PAPER, 0, y, 180, 2); if (!f) G.ground(g, y, G1, 0, 14, 40);
      for (i = 0; i < 12; i++) if (abs(i - 5.5) > 1) sword(g, 90 + (i - 5.5) * 17 * (0.4 + 0.6 * e), y + 4 + (i % 3) * 5, PI / 2 + (noise(i) - 0.5) * 0.4, 24, f ? INK : G3, f ? INK : G2, null, max(0.5, 1.6 * e));
      r = y - 45 * z; if (ph === 2) body(g, P, x, mix(h * 0.2, r - 62 * e + 20, u1 * u1), 2.1, { r: 0.6 + u1 * 0.9, l: PAPER }); sword(g, x + 2, r - 76 * e, -PI / 2, 34, WHITE, RED, INK, max(0.5, 3 * e)); if (ph === 3) { body(g, P, x, r - 34 + 42 + sl * 34, 2.1, { r: 1.5, l: f ? INK : PAPER, c: f ? WHITE : undefined }); sword(g, x + 2, r - 76, -PI / 2, 10, WHITE, WHITE, INK, 3); if (sl) for (i = 0; i < 4; i++) box(g, RED, x - 5 + i * 4, r - 40 + sl * 30, 2, (16 + noise(i) * 50) * sl); }      // the point comes out above you
      body(g, V, x - 14 * z, y, z, { l: f ? WHITE : PAPER, c: f ? INK : undefined });
    });
    yield* run(0.3, function (u) { u1 = u; }); ph = 1; k.play(P, 'float'); k.play(V, 'stand', 0.1); sfx('hunt_silence', 1, 1); yield* run(0.62, function (u) { u1 = u; }); ph = 2; k.play(P, 'undone'); V.who = 'k8b'; k.play(V, 'press', 0.2, 0, 0); sfx('whoosh_f', 0.35, 1); sfx('gust', 0.6, 1); yield* run(0.62, function (u, dt) { u1 = u; off += (400 + 1500 * u) * dt; }); u1 = 1; ph = 3; k.play(P, 'crack', 0.02, 1, 1);
    X.inn(90, H * 0.4, -PI / 2); M.buzz([120, 40, 80]); yield* go(X, 0.34); sfx('hunt_heart', 1, 1, { rate: 0.5 }); k.play(P, 'dangle', 0.3); yield* run(0.75, function (u) { sl = ease(u); }); V.who = who;      // down it, slowly, to him. He has not moved
  });

  // ================================================================ the beginning
  // What he was struck through was a picture. It hangs in the night over the field, and he comes out of it backwards. He falls; he lies among the swords; you come after him, and he takes a step back
  M.enter.turn = function* (S, sc) {
    var k = S.kit, P = S.P, V = S.V, m = S.mid, c = S.st.cam, ph = 0, u1 = 0, off = 0, i, line, d; T.hook(S, sc); M.free(S); G.on(S); G.shake(0); G.his(0); P.mine7 = 0; P.hidden = true; P.y = V.y = 0; k.play(V, 'launch', 0.3, 1, 3); P.flip = false; V.flip = true;
    function pane(g, x, y, w, h, hole, z, n) {                                                 // the picture: a sun, a road, all of it cracked, and a hole where he went
      var i, a, r, X, Y, q; box(g, WHITE, x - w / 2 - 3 * z, y - h / 2 - 3 * z, w + 6 * z, h + 6 * z); R.HuntSheets.patch(g, 'low', x - w / 2, y - h / 2, w, h, 30, 60); disc(g, INK, x, y - h * 0.08, w * 0.24); R.HuntSheets.patch(g, 'ruin', x - w / 2, y + h * 0.18 - 40 * z, w, 41 * z, 60, 20); R.HuntSheets.patch(g, 'pitch', x - w / 2, y + h * 0.18, w, h * 0.32, 30, 0); box(g, RED, x - w / 2, y + h * 0.18, w, max(1, z)); for (i = 0; i < 11; i++) { a = i * 0.571; r = w * 0.27; box(g, RED, x + cos(a) * r - z, y - h * 0.08 + sin(a) * r - z, 3 * z, 3 * z); }
      for (i = 0; i < (n || 13); i++) { a = i * 5 * 0.483 + noise(i) * 0.3; X = x; Y = y; for (q = 1; q < 5; q++) { r = q / 4 * (0.5 + noise(i + q) * 0.12); d = [clamp(x + cos(a + (noise(i * q) - 0.5) * 0.5) * w * r * 1.3, x - w / 2, x + w / 2), clamp(y + sin(a + (noise(i * q) - 0.5) * 0.5) * h * r * 1.1, y - h / 2, y + h / 2)]; bar(g, WHITE, X, Y, d[0], d[1], max(1, z)); X = d[0]; Y = d[1]; } }
      if (hole) { q = []; for (i = 0; i < 18; i++) { a = i / 18 * 2 * PI; r = hole * (i & 1 ? 1 : 0.62 + noise(i) * 0.2); q.push(x + cos(a) * r, y + sin(a) * r * 1.25); } poly(g, WHITE, q.map(function (v, j) { return v + (j & 1 ? v > y ? 2 : -2 : v > x ? 2 : -2) * z; })); poly(g, INK, q); }
    }
    function shards(g, x, y, u, n, z) { for (var i = 0, a, r, X, Y, s; i < n; i++) { a = noise(i) * 2 * PI; r = u * (60 + noise(i + 4) * 170); X = x + cos(a) * r; Y = y + sin(a) * r + u * u * 60; s = (4 + noise(i + 7) * 13) * z * (0.5 + u); a += u * 6 * (noise(i + 2) - 0.5); poly(g, i % 4 ? i % 3 ? WHITE : G3 : RED, [X + cos(a) * s, Y + sin(a) * s, X + cos(a + 2.2) * s * 0.8, Y + sin(a + 2.2) * s * 0.8, X + cos(a + 3.9) * s * 0.6, Y + sin(a + 3.9) * s * 0.6]); } }
    G.paint(function (g, h) {
      var y = round(h * 0.4), z, i, r, e; H = h; if (ph === 0) { pane(g, 90, y, 128 + u1 * 6, 210 + u1 * 10, 0, 1.4, 4 + round(u1 * 13)); disc(g, INK, 90, y, u1 * 9); return; }
      if (ph === 1) { e = k.eOut(u1); pane(g, 90, y, 134 - 30 * e, 220 - 50 * e, 10 + 46 * e, 1.4); shards(g, 90, y, u1, 34, 1.2); z = mix(0.6, 3.4, u1 * u1 * 0.4 + e * 0.6); body(g, V, 90 + 8 * e, y + 24 * z + 30 * u1 * u1, z, { r: mix(-0.6, 0.9, u1), l: WHITE }); return; }      // at you, back first
      e = u1 * u1; streaks(g, G1, 34, off, 1, 60); r = clamp(1 - u1 * 1.7, 0, 1); if (r) pane(g, 90, y - 190 * (1 - r) - 60, 90 * r + 14, 150 * r + 24, 40 * r + 6, max(0.5, r));      // down. The picture stays up there
      G.sun(g, WHITE, 90, mix(h + 150, h * 0.8, e), 84); box(g, INK, 0, mix(h + 90, h * 0.86, e), 180, h); for (i = 0; i < 26; i++) sword(g, i * 8 - 10, mix(h + 80, h * 0.9, e) + noise(i) * 24, PI / 2 + (noise(i + 5) - 0.5) * 0.4, 28, i % 2 ? PAPER : G3, i % 2 ? RED : G2, INK, 1.2 + e);
      for (i = 0; i < 16; i++) { r = noise(i + 3) * 190 - 5; z = ((noise(i) * 420 - off * 0.24 * (0.5 + noise(i + 8))) % 420 + 420) % 420 - 30; poly(g, i % 4 ? WHITE : RED, [r, z, r + 4 + noise(i) * 8, z + 3 * sin(off * 0.02 + i), r + 3, z + 7 + noise(i + 2) * 6]); }
      body(g, V, 92 + 6 * sin(u1 * 3), mix(y + 44, y + 74, u1), 2.5, { r: 0.9 + u1 * 0.5, l: PAPER });
    });
    sfx('hunt_silence', 1, 1); yield* run(0.24); sfx('glass_storm', 1.2, 0.5); yield* run(0.42, function (u) { u1 = Math.floor(u * 3) / 3; if (u > 0.3 && u < 0.36 || u > 0.63 && u < 0.7) G.shake(4); });
    ph = 1; u1 = 0; G.shake(13); sfx('glass_storm', 0.6, 1); sfx('door_burst', 0.5, 1); sfx('final_blow', 0.7, 0.7); M.buzz([60, 30, 50]); k.hold(0.07); yield* run(0.62, function (u) { u1 = u; });
    ph = 2; u1 = 0; k.play(V, 'undone'); sfx('gust', 0.5, 1); sfx('whoosh_f', 0.3, 1); yield* run(0.85, function (u, dt) { u1 = u; off += (500 + 900 * u) * dt; });
    // the field itself. He is a stroke, and then he is down
    S.st.wild = null; S.st.wild7 = false; V.x = V.px = m + 24; c.foc = c.hold = m; c.zf = 0; k.play(V, 'undone'); V.y = -230; k.lift(V, 0, 0.17, k.eIn); V.trail = 0.3; yield 0.15; k.line(V.x, -260, V.x, 0, 7, 0.3); yield 0.03;
    T.down(k, V); k.play(V, 'slam', 0, 1); k.ring(V.x, 0, 100, 0.2, 0.4, INK, 5); k.scar(V.x - 40, 80, 1); k.shake(11); k.kick(0, 14); k.hold(0.16); sfx('slam', 0.4, 1); sfx('door_burst', 0.35, 1); M.buzz([110]); for (i = -3; i < 4; i++) k.puff(V.x + i * 13, i * 55, true); k.burst('shard', V.x, -4, 18, -PI / 2, 2.4, 1.7);
    for (i = 0; i < 5; i++) { d = [-52, 50, -26, 30, -74][i]; T.fly(V.x + d * 0.5, -4, V.x + d, 0, 0.5 + i * 0.07, { h: 90 + i * 22, spin: (i & 1 ? 1 : -1) * (17 + i * 2), a: 1, stick: PI / 2 + (i - 2) * 0.12, end: function () { sfx('clank', 0.6 + noise(d) * 0.5, 0.7); k.shake(1.5); } }); }      // what stood there goes up, and comes down round him
    yield 0.12; k.play(V, 'slam', 0.2, 1, 4); yield 0.56;
    // and you come after him
    P.hidden = false; P.x = P.px = m - 46; P.y = -200; k.play(P, 'fall'); k.lift(P, 0, 0.24, k.eIn); P.trail = 0.2; yield 0.24; T.down(k, P); k.play(P, 'crouchland', 0.4); sfx('land', 1, 1); k.puff(P.x - 8, -50, true); k.puff(P.x + 8, 50, true); k.shake(3); yield 0.26;
    k.play(V, 'rise', 0.5); k.go(V, m + 34, 0.4, k.eOut); sfx('hunt_step', 0.6, 0.8); yield 0.44; k.play(P, 'stand', 0.2); line = [P.x + 6, P.x + 14]; T.aux.lines.push(line); sfx('draw', 0.45, 1); k.play(V, 'walk', 0.4, 5, 3); k.go(V, m + 46, 0.4, k.eIO); sfx('step', 0.5, 1); k.puff(V.x + 6, 30, true); yield 0.4;      // a step back: he never did that
    c.hold = null; k.play(P, 'idle', 0.2); k.play(V, 'idle', 0.3); yield 0.16; yield* M.done(S);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
