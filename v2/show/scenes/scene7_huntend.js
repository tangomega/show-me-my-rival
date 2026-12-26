// SHOW ME MY RIVAL - the hunt's own pictures: how each stretch of it begins, and how it ends (concept: he is caught, and you are asked once more).
//   R.HuntLast7.create(st) -> { enter(stage) 2..5, caught(), last(m) S G F, own(g, a, x, y, z, line, n), clear(), on() }     Movement only; no dice of the game.
//   2 six killings, and he is nearer after each   3 your Strike goes on into the road   4 his sash, and your hand   5 he runs; and who stands up out of your footprints
// Drawn as in scene7_fall.js: a page, ink and one red. last(m) leaves its last picture on the stage until clear(), or until another act is set.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, hex = R.Pal.hex, INK = Q.night[0], G1 = Q.stone[2], G2 = Q.stone[4], G3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var U = R.HuntEnd7.pen, clamp = U.clamp, mix = U.mix, half = U.half, noise = U.noise, box = U.box, disc = U.disc, bar = U.bar;
  function part(u, a, b) { return clamp((u - a) / (b - a), 0, 1); }
  // a strip of cloth from here to there. sag: how far it hangs in the middle; wave: how it flutters
  function band(g, x0, y0, x1, y1, sag, th, wave, t) { var n = M.max(2, M.ceil(M.abs(x1 - x0))), i, u, y; for (i = 0; i <= n; i++) { u = i / n; y = mix(y0, y1, u) + 4 * sag * u * (1 - u) + (wave ? M.sin(u * 9 - t * 14) * wave * u : 0); box(g, RED, mix(x0, x1, u), y - th / 2, 1.5, th); box(g, DARK, mix(x0, x1, u), y + th / 2 - 0.5, 1.5, M.max(0.5, th * 0.3)); } }
  // a blade: from the hilt's end to the point, at an angle
  function blade(g, x, y, a, l, th, c, hilt) { var X = M.cos(a), Y = M.sin(a), q = l * 0.24; bar(g, hilt === undefined ? RED : hilt, x, y, x + X * q, y + Y * q, th); bar(g, c, x + X * q, y + Y * q, x + X * l, y + Y * l, th); bar(g, c, x + X * q - Y * th * 2.2, y + Y * q + X * th * 2.2, x + X * q + Y * th * 2.2, y + Y * q - X * th * 2.2, th); }
  function print(g, c, x, y, z, up) { if (up) { box(g, c, x - 1.5 * z, y - 4 * z, 3 * z, 3 * z); box(g, c, x - z, y, 2 * z, 1.5 * z); } else { box(g, c, x, y - z, 4 * z, 2 * z); box(g, c, x - 3 * z, y - z, 2 * z, 2 * z); } }

  function create(st) {
    var K = st.kit, P = st.p, V = st.r, cam = K.cam, sfx = K.sfx, H = 330, clock = 0, sh = 0, on = false, api = {}, S = null, O = null, setAct = st.setAct, laid = 0, who = 0;
    function* run(sec, fn) { var t = 0; while (t < sec) { if (fn) fn(t / sec, 1 / 60); clock += 1 / 60; sh *= 0.88; if (sh < 0.4) sh = 0; yield 1 / 60; t += 1 / 60; } if (fn) fn(1, 0); }
    function fig(g, a, x, y, z, col, turn, flip) {
      var f = a.flip; if (flip !== undefined) a.flip = flip; g.save(); g.translate(half(x), half(y)); g.scale(z, z); if (turn) { g.translate(0, -24); g.rotate(turn); g.translate(0, 24); }
      R.Art.live7(g, a, 0, 0, st.clock, col === undefined || col === null ? 0 : 1, col); g.restore(); a.flip = f;
    }
    function cut(g, a, x, y, z, col, line, turn, flip) { for (var i = 0; i < 4; i++) fig(g, a, x + ((i === 0) - (i === 1)) * 0.5, y + ((i === 2) - (i === 3)) * 0.5, z, line, turn, flip); fig(g, a, x, y, z, col, turn, flip); }
    function paint(fn) { on = true; st.wild = function (g, h) { H = h; g.save(); g.imageSmoothingEnabled = false; if (sh) g.translate(M.round((noise(clock * 71) - 0.5) * 2 * sh), M.round((noise(clock * 53 + 9) - 0.5) * 2 * sh)); fn(g, h); g.restore(); return true; }; }
    function crew() { if (O) return; S = K.actor(R.Art.body7('r1', 'rival'), 0, true); O = K.actor(P.who, 0, false); }      // the six dead share one body; and your own, the second time

    // Six blades on a back that is not his. n: how many are there already
    function fan(g, x, y, z, flip, n, c, line) {
      var d = flip ? 1 : -1, i, u, a, X, Y, x1, y1, l;
      for (i = 0; i < 6; i++) {
        u = clamp(n - i, 0, 1); if (!u) continue; a = -PI / 2 + d * (0.98 - i * 0.29); l = (34 + (i & 1) * 5) * z * u; X = M.cos(a); Y = M.sin(a); x1 = x + d * 2 * z; y1 = y - 21 * z;
        bar(g, line, x1, y1, x1 + X * l, y1 + Y * l, 2.4 * z + 1); bar(g, line, x1 + X * l * 0.72 - Y * 4.6 * z, y1 + Y * l * 0.72 + X * 4.6 * z, x1 + X * l * 0.72 + Y * 4.6 * z, y1 + Y * l * 0.72 - X * 4.6 * z, 1.6 * z + 1);
      }
      for (i = 0; i < 6; i++) {
        u = clamp(n - i, 0, 1); if (!u) continue; a = -PI / 2 + d * (0.98 - i * 0.29); l = (34 + (i & 1) * 5) * z * u; X = M.cos(a); Y = M.sin(a); x1 = x + d * 2 * z; y1 = y - 21 * z;
        bar(g, c, x1, y1, x1 + X * l, y1 + Y * l, 2.4 * z); bar(g, c, x1 + X * l * 0.72 - Y * 4.6 * z, y1 + Y * l * 0.72 + X * 4.6 * z, x1 + X * l * 0.72 + Y * 4.6 * z, y1 + Y * l * 0.72 - X * 4.6 * z, 1.6 * z);
      }
    }
    function own(g, a, x, y, z, line, n, flip, turn) { var f = flip === undefined ? a.flip : flip; fan(g, x, y, z, f, n === undefined ? 6 : n, INK, line); cut(g, a, x, y, z, INK, line, turn, f); }
    api.own = own;

    // ---------------------------------------------------------------- places
    function town(g, hy, c, s) { for (var i = 0, k, x; i < 30; i++) { k = (noise(i + 3) * 26 + (noise(i + 60) > 0.8 ? 26 : 0)) * (s || 1); x = i * 6.4 - 6; if (M.abs(x - 87) < 24) k *= 0.25; box(g, i % 3 ? c : G2, x, hy - k, 4 + noise(i + 20) * 7, k + 1); } }
    function hz() { return M.round(H * 0.29); }
    function at(z) { return hz() + z * H * 0.4; }
    function road(g, sun, off) {                // up a long road, to the sun
      var i, a, y, hy = hz(); box(g, WHITE, 0, 0, 180, H); disc(g, sun, 90, hy - 14, 50); town(g, hy, INK); box(g, PAPER, 0, hy, 180, H - hy); box(g, INK, 0, hy, 180, 1);
      for (i = 0; i < 2; i++) bar(g, G3, 90 + (i ? 3 : -3), hy + 2, 90 + (i ? 1 : -1) * 118, H, 1);
      for (i = 0; i < 26; i++) { a = (noise(i + 300) + (off || 0)) % 1; a *= a; y = hy + 5 + a * (H - hy); box(g, G3, noise(i + 330) * 190 - 10, y, 4 + 50 * a, a > 0.4 ? 1 : 0.5); }
    }
    function trail(g, n, z0, z1) { for (var i = 0, z; i < n; i++) { z = z0 * M.pow(z1 / z0, i / 13); print(g, INK, 90 + (i & 1 ? 6 : -6) * z + M.sin(i * 1.3) * 5 * z, at(z), z, true); } }
    function lie(g, i, x, y, z) { blade(g, x - 26 * z + (i % 3) * 5 * z, y + i * 4.5 * z, 0.05 * (i & 1 ? 1 : -1), 52 * z, 1.5 * z, WHITE); }

    // ================================================================ the ways in
    var IN = {};
    // 2: he counts them up to you
    IN[2] = function* () {
      var n = 0, cutt = 0, z = 0.55; K.play(V, 'stand', 0.05); K.pose(S, 'hit', 1); K.pose(O, 'slash2', 3);
      paint(function (g) {
        var y = H * 0.62, i, f = n & 1; box(g, cutt ? RED : PAPER, 0, 0, 180, H);
        if (cutt) { fig(g, O, f ? 54 : 126, y + 14, 1.8, INK, 0, !f); fig(g, S, f ? 122 : 58, y + 10, 1.8, WHITE, f ? 0.25 : -0.25, !!f); box(g, INK, 0, y + 14, 180, H); bar(g, WHITE, 0, y - 60 + (f ? 40 : -20), 180, y - 60 + (f ? -20 : 40), 5 * cutt + 1); }
        else { disc(g, INK, 90, H * 0.3 + 6, 44 + n * 6); box(g, INK, 0, y + 20 * z, 180, H); for (i = 0; i < n; i++) blade(g, 15 + i * 30, H * 0.84 - 40, PI / 2, 40, 2, WHITE); cut(g, V, 90, y + 20 * z, z, null, n > 1 ? WHITE : PAPER, 0, false); }
      });
      sfx('hunt_silence', 1, 1); yield* run(0.45);
      for (var i = 0, t; i < 6; i++) { cutt = 1; sfx('cut_big', 1.1 - i * 0.07, 0.9); sfx(['glass_storm', 'bell', 'clank', 'glass_storm', 'thunder', 'final_blow'][i], 0.7, 0.8); sh = 5 + i; K.hold(0.05); yield* run(0.15, function (u) { cutt = 1.01 - u; }); cutt = 0; n = i + 1; z = 0.55 + n * n * 0.052; sfx('hunt_step', 1, 1, { near: M.min(3, 1 + i * 0.5) }); t = 0.34 - i * 0.045; yield* run(t); }
      K.play(V, 'tell_G', 0.1); sfx('guard_up', 0.6, 1); yield* run(0.65);
    };
    // 3: the Strike goes on into the road
    IN[3] = function* () {
      var v = 40, crack = 0, drop = 0, far = 0, px = 112, EDGE = 134, hop = 0, i, flash = 0, off = 0; K.play(V, 'stalk', 0.05); K.play(P, 'guard', 0.1, 0, 1);
      function under(x) { return 20 + noise(M.floor(x / 9)) * 16 + noise(M.floor(x / 3) + 50) * 6; }      // the road hangs over nothing: how thick it is
      paint(function (g) {
        var y = M.round(H * 0.6), x, z = mix(1.7, 0.62, far), i, j, Y, w, a, X = function (q) { return mix(9, 26, far) + mix(q, q * 0.62, far) - off; }, th = mix(1, 0.62, far); y = mix(y, H * 0.5, far);
        box(g, flash ? INK : RED, 0, 0, 180, H); if (!flash) { disc(g, INK, mix(60, 90, far), H * 0.28, 46); for (i = 0; i < 9; i++) box(g, DARK, noise(i + 5) * 180, H * 0.66 + noise(i + 15) * H * 0.3, 3 + noise(i) * 12, 18 + noise(i + 3) * 30); }
        for (x = -60; x < 420; x += 2) {
          j = x >= EDGE + (noise(M.floor(x / 4) + 7) - 0.5) * 8 ? 1 + M.floor((x - EDGE) / 70) : 0; w = under(x) * th; Y = y;
          if (j) { a = M.max(0, drop - (j - 1) * 0.28); Y += a * 5 + 250 * a * a + (x - EDGE - j * 70) * (0.5 * a + a * a) * (j & 1 ? 0.6 : -0.5); }
          if (Y > H + 40) continue; box(g, flash ? WHITE : INK, X(x), Y, 2 * th + 0.5, w); box(g, flash ? INK : WHITE, X(x), Y, 2 * th + 0.5, 1);
        }
        if (crack > 0) for (i = 0; i < 22 * crack; i++) { x = mix(68, EDGE, i / 22); bar(g, flash ? INK : WHITE, X(x), y + 2 + noise(i) * 9 + i * 0.4, X(x + 4), y + 2 + noise(i + 1) * 9 + (i + 1) * 0.4, 1.5); } if (crack >= 1 && drop < 0.2) for (i = 0; i < 9; i++) box(g, flash ? INK : WHITE, X(EDGE) + (noise(i + 4) - 0.5) * 7, y + i * 4, 1.5, 4);
        if (drop > 0) for (i = 0; i < 24; i++) { a = drop; box(g, i % 3 ? INK : WHITE, X(EDGE) + (noise(i) - 0.4) * 120 * a, y + 8 - 90 * noise(i + 9) * a + 230 * a * a, 1.5 + noise(i + 2) * 5, 1.5 + noise(i + 3) * 5); }
        cut(g, V, X(v), y, z, flash ? WHITE : null, flash ? INK : WHITE, 0, false); cut(g, P, X(px), y - hop, z, flash ? WHITE : null, flash ? INK : WHITE, 0, true);
      });
      for (i = 0; i < 2; i++) { yield* run(0.3, function (u) { v = 28 + (i + u) * 14; }); sfx('hunt_step', 1, 1, { near: 2 + i }); sh = 2; }
      K.play(P, 'tell_S', 0.12, 0, 3); sfx('draw', 0.7, 1); yield* run(0.42); K.play(V, 'skid', 0.3); K.cut(P, 'strike', 0.09); yield* run(0.09, function (u) { v = 56 - 18 * u; });
      flash = 1; sh = 12; sfx('final_blow', 0.7, 1); sfx('land', 0.4, 1); K.hold(0.16); yield* run(0.07); flash = 0; K.play(V, 'stand', 0.1);
      sfx('glass_storm', 0.5, 0.8); yield* run(0.42, function (u) { crack = K.eIn(u); }); sfx('hunt_silence', 1, 1); K.play(P, 'turnaway', 0.1, 0, 1); yield* run(0.45);      // everything holds, one breath long
      sfx('land', 0.3, 1); sfx('door_burst', 0.45, 1); sh = 10; yield* run(0.75, function (u, dt) { drop += dt; hop = 7 * M.sin(PI * M.min(1, u * 3)); if (u > 0.3 && px > 104) { px -= 40 * dt; } sh = M.max(sh, 3 * (1 - u)); });
      K.play(P, 'stand', 0.2); sfx('gust', 0.7, 0.8); yield* run(0.7, function (u, dt) { drop += dt; far = K.eIO(u); });
      K.play(V, 'stalk', 0.1); for (i = 0; i < 2; i++) { yield* run(0.3, function (u) { v = 38 + (i + u) * 9; }); sfx('hunt_step', 0.9, 1, { near: 1 + i }); }
    };
    // 4: his sash
    IN[4] = function* () {
      var t = 0, wind = 0, close = 0, taut = 0, jerk = 0, fl = 0, i; if (R.Hands7) yield* R.Hands7.enter(st, { run: run, paint: paint, fig: fig, cut: cut, blade: blade, town: town, quake: function (n) { sh = n; } }); K.play(V, 'stand', 0.05);      // first his sword goes (scene7_hands.js) K.play(P, 'guard', 0.1, 0, 1);
      paint(function (g) {
        var y = M.round(H * 0.6), i, u, x, w, k, z = 1.7, hx = taut && jerk ? 133 : 124, hy = y - (taut && jerk ? 62 : 27) ;
        if (!close) {
          box(g, fl ? RED : WHITE, 0, 0, 180, H); disc(g, INK, 90, H * 0.29, 50); town(g, y, G3, 0.7); box(g, INK, 0, y, 180, H - y); for (i = 0; i < 10; i++) box(g, G1, noise(i) * 170, y + 8 + i * i, 10 + i * 7, 1);
          cut(g, V, 40, y, z, null, WHITE, 0, false); cut(g, P, 144, y, z, null, WHITE, 0, true);
          if (t > 0) { u = K.eOut(t); band(g, 48, y - 36, mix(48, hx, u), mix(y - 36, hy, u) - 34 * M.sin(u * PI), taut ? 1 - jerk + M.sin(clock * 50) * taut * 0.7 : 9 * (1 - u), taut ? 3 : 5, taut ? 0 : 9 * (1.2 - u), clock); if (t >= 1) for (i = 0; i < 3; i++) box(g, i & 1 ? DARK : RED, hx - 4, hy - 5 + i * 3.5, 9, 3); }
          return;
        }
        // close: the hand, the hilt, and what goes round them
        y = H * 0.47; box(g, close > 1 ? PAPER : INK, 0, 0, 180, H); disc(g, close > 1 ? INK : G1, 40, y - 20, 62);
        g.save(); g.translate(0, half(M.sin(clock * 40) * (wind >= 1 ? 1.5 : 0.4)));
        blade(g, 98, y + 96, -PI / 2, 300, 15, PAPER, INK); bar(g, WHITE, 98, y + 100, 98, y + 40, 15); for (i = 0; i < 5; i++) box(g, INK, 91, y + 50 + i * 11, 15, 4);
        box(g, WHITE, 108, y - 22, 80, 46); box(g, G1, 109, y - 21, 80, 44); box(g, INK, 109, y + 8, 80, 15); for (i = 0; i < 5; i++) box(g, INK, 122 + i * 13, y - 21, 3, 30 - i * 3);      // the arm
        for (i = 0; i < 4; i++) { box(g, WHITE, 70 + (i === 3 ? 5 : 0), y - 25 + i * 13, 50, 13); box(g, i & 1 ? G3 : PAPER, 71 + (i === 3 ? 5 : 0), y - 24 + i * 13, 48, 11.5); box(g, G2, 71 + (i === 3 ? 5 : 0), y - 16 + i * 13, 48, 3.5); }
        box(g, WHITE, 96, y - 32, 32, 13); box(g, PAPER, 97, y - 31, 30, 10); box(g, G2, 97, y - 23, 30, 3);
        for (i = 0; i < 6; i++) { u = clamp(wind * 6 - i, 0, 1); if (!u) continue; x = 74 + i * 18 - (i > 3 ? 54 : 0); w = i > 3 ? 9 : 0; k = i > 3 ? 14 : -20; bar(g, INK, x + w, y - 34, x + w + k * u, y - 34 + 68 * u, 11); bar(g, RED, x + w, y - 34, x + w + k * u, y - 34 + 68 * u, 8); bar(g, DARK, x + w + 3, y - 34, x + w + 3 + k * u, y - 34 + 68 * u, 1.5); }
        band(g, 0, y + mix(70, 6, wind), 74, y + mix(34, 10, wind), wind >= 1 ? 0 : 14 * (1 - wind), 12, wind >= 1 ? 0 : 5, clock); g.restore();
      });
      yield* run(0.2); K.play(V, 'hurl', 0.22); sfx('whoosh_f', 0.6, 1); yield* run(0.2); yield* run(0.36, function (u) { t = u; }); sfx('clank', 1.2, 0.7);
      close = 1; for (i = 0; i < 6; i++) { yield* run(0.15 - i * 0.012, function (u) { wind = (i + u) / 6; }); sfx('string', 0.6 + i * 0.1, 0.8); sh = 1 + i * 0.4; }
      yield* run(0.28); close = 2; sh = 9; sfx('clash_g', 0.45, 1); K.hold(0.14); yield* run(0.16);
      close = 0; taut = 1; K.play(V, 'catch', 0.05, 1, 2); fl = 1; jerk = 1; K.play(P, 'tell_S', 0.04, 0, 3); sfx('hit', 0.6, 0.8); yield* run(0.07); fl = 0; yield* run(0.25);
      K.play(P, 'guard', 0.3, 0, 1); yield* run(0.42, function (u) { jerk = u < 0.3 ? 1 : 0.02; }); K.play(P, 'tell_S', 0.04, 0, 3); jerk = 1; sh = 8; sfx('string', 0.4, 1); sfx('hunt_heart', 1, 1, { rate: 0.6 }); yield* run(0.5);      // you pull it down. It goes up
    };
    // 5: he runs. And out of your footprints
    IN[5] = function* () {
      var vz = 1.35, vx = 124, pz = 1.35, px = 52, n = 0, up = 0, bl = 0, i, foot = 0, pool = 0, look = false; K.play(V, 'stand', 0.05); K.play(P, 'stand', 0.05);
      paint(function (g) {
        var y = at(1.42), i, w; road(g, INK); trail(g, n, 1.36, 0.42);
        cut(g, V, vx, at(vz), vz, vz < 0.5 ? INK : null, WHITE, 0, look); cut(g, P, px, at(pz), pz, null, WHITE, 0, false);
        if (pool > 0) { for (i = -4; i < 5; i++) { w = 34 * pool * M.sqrt(1 - i * i / 25) * (0.8 + noise(i + 20) * 0.4); box(g, INK, 64 - w, y + i, w * 2, 1); } }
        if (up > 0) { g.save(); g.beginPath(); g.rect(0, 0, 180, y); g.clip(); own(g, O, 64, y + (1 - up) * 104, 2.1, WHITE, bl, false); g.restore(); }
      });
      sfx('hunt_silence', 1, 1); yield* run(0.75); K.play(V, 'turnaway', 0.35, 0, 3); sfx('whoosh_s', 0.4, 0.4); yield* run(0.5); K.play(V, 'sprint'); look = false;
      yield* run(1.05, function (u, dt) { vz = mix(1.35, 0.34, 1 - M.pow(1 - u, 1.7)); vx = mix(124, 92, u) + M.sin(u * 11) * 8 * vz; look = M.cos(u * 11) < 0; if ((foot += dt) > 0.15) { foot = 0; sfx('step', 0.7, 0.9 - u * 0.7); } if (u > 0.4 && P.clip !== 'sprint') K.play(P, 'sprint'); if (u > 0.4) { pz = mix(1.35, 0.95, part(u, 0.4, 1)); px = mix(52, 84, part(u, 0.4, 1)); } n = M.max(n, M.floor(part(u, 0.45, 1) * 5)); });
      K.play(O, 'stand', 0.05); yield* run(0.7, function (u, dt) { pz = mix(0.95, 0.45, K.eOut(u)); px = mix(84, 88, u); vz = 0.34 - u * 0.05; n = 5 + M.floor(u * 9); if ((foot += dt) > 0.14) { foot = 0; sfx('step', 1.1, 0.6 - u * 0.4); } });
      K.play(P, 'stand', 0.2); sfx('hunt_breath', 1, 0.8, { left: 0.3 }); yield* run(0.3, function (u) { pool = u; }); sfx('mind', 0.35, 0.8); yield* run(0.75, function (u) { up = K.eIO(u); });
      for (i = 0; i < 6; i++) { sfx('clank', 0.6 + i * 0.09, 0.6); yield* run(0.075, function (u) { bl = i + u; }); } sh = 4; K.play(O, 'stalk', 0.1); sfx('hunt_step', 1, 1, { near: 3 }); yield* run(0.55);
    };
    function* safe(gen, keep) {
      var ok = false; crew(); clock = 0; sh = 0; K.reset(); V.trail = P.trail = 0; P.white = V.white = 0; K.halt(P); K.halt(V); P.y = V.y = 0; R.Art.shed8 = 0;
      try { yield* gen; ok = keep; } finally { if (!ok) api.clear(); sh = 0; K.ts(1); K.halt(P); K.halt(V); P.hidden = V.hidden = false; P.y = V.y = 0; cam.hold = null; cam.zf = 0; if (!ok) { K.play(P, 'idle', 0.1); K.play(V, 'stand', 0.1); } }
    }
    api.enter = function* (stage) { if (IN[stage]) yield* safe(IN[stage](), false); };

    // ================================================================ the end
    // He on his knees, what he carried before him, you with the sword; and far behind you the one who has your face
    function knees(g, o) {
      var y = M.round(H * 0.56), i; box(g, INK, 0, 0, 180, H); disc(g, RED, 52, y - 46, 40); box(g, PAPER, 0, y, 180, 1);
      if (o.who) own(g, O, o.who, y, 1.5, PAPER, 6, true);
      cut(g, V, 46, y, 1.6, null, PAPER, 0, false); for (i = 0; i < laid; i++) lie(g, i, 82, y + 7, 1.05); cut(g, P, o.px, y, 1.6, null, PAPER, 0, o.flip !== false);
    }
    // 1. You have him. ~7 s; the picture stays for the question
    function* caught() {
      var off = 0, vx = 122, px = 34, grab = 0, foot = 0, o, i, pull = 0; K.play(V, 'sprint'); K.play(P, 'sprint'); laid = 0;
      paint(function (g) {
        var y = M.round(H * 0.6), i, x; box(g, WHITE, 0, 0, 180, H); disc(g, INK, 90, H * 0.29, 50);
        for (i = 0; i < 16; i++) { x = ((noise(i + 9) * 300 - off * (0.3 + (i % 3) * 0.2)) % 300 + 300) % 300 - 60; box(g, i % 3 ? G3 : INK, x, y - 20 - noise(i) * 60, 6 + noise(i + 3) * 16, 80); }
        box(g, INK, 0, y, 180, H - y); for (i = 0; i < 14; i++) { x = ((noise(i + 60) * 300 - off * (1 + i * 0.12)) % 300 + 300) % 300 - 60; box(g, G1, x, y + 6 + i * i * 0.7, 20 + i * 5, 1); }
        cut(g, V, vx, y, 1.5, null, WHITE, 0, false); if (grab) band(g, px + 17, y - 34, vx - 4, y - 28, pull ? 0 : 5, 5, pull ? 0 : 3, clock); cut(g, P, px, y, 1.5, null, WHITE, 0, false);
      });
      yield* run(1.15, function (u, dt) { off += 330 * dt; px = 30 + 44 * K.eIO(u); vx = 122 + M.sin(u * 8) * 5; if ((foot += dt) > 0.13) { foot = 0; sfx('step', 0.9 + noise(clock) * 0.4, 0.9); } if (u > 0.72) grab = 1; });
      K.play(P, 'catch', 0.2); pull = 1; sfx('string', 0.5, 1); sh = 4; K.hold(0.12); yield* run(0.16); K.play(V, 'stagger', 0.3); sfx('whoosh_s', 0.5, 1); yield* run(0.26, function (u) { vx = mix(124, 96, K.eIn(u)); off += (1 - u) * 5; });
      o = { px: 142, who: 0 }; K.play(V, 'kneel', 0.4); K.play(P, 'stand', 0.1); sh = 10; sfx('land', 0.4, 1); sfx('final_blow', 0.6, 0.8); K.hold(0.12); paint(function (g) { knees(g, o); }); yield* run(0.9);
      for (i = 0; i < 6; i++) { R.Art.shed8 = i + 1; laid = i + 1; sfx('clank', 0.95 - i * 0.07, 0.9); sh = 1.5; yield* run(i === 5 ? 0.9 : 0.5 - i * 0.03); }      // one by one, and he does not hurry
      K.play(O, 'stand', 0.05); sfx('hunt_step', 0.9, 0.9, { near: 1 }); yield* run(0.7, function (u) { who = o.who = mix(204, 152, K.eOut(u)); o.px = mix(142, 112, K.eIO(u)); });
    }
    var END = {};
    // STRIKE. You take them. (12.6 s)
    END.S = function* () {
      var up = [0, 0, 0, 0, 0, 0], fl = 0, i, n = 0, slump = 0, mask = 0, gone = 0, off = 0, sz = 0.62, sx = 90, mz = 1.7, o = {}, t = 0, foot = 0;
      K.play(P, 'tell_S', 0.3, 0, 3); sfx('draw', 0.5, 1); who = 0;
      paint(function (g) {
        var y = M.round(H * 0.56), i, u, x; box(g, fl ? RED : INK, 0, 0, 180, H); if (!fl) disc(g, RED, 52, y - 46, 40); box(g, PAPER, 0, y, 180, 1);
        if (slump < 1) { g.save(); g.beginPath(); g.rect(0, 0, 180, y); g.clip(); cut(g, V, 46, y + slump * 70, 1.6, fl ? INK : null, fl ? INK : PAPER, 0, false); g.restore(); }
        for (i = 0; i < 6; i++) { u = up[i]; if (u >= 1) continue; blade(g, mix(56 + i % 3 * 5, 116, u), y + 7 + i * 4.7 - u * (45 + i * 4.7) - 60 * M.sin(u * PI), u * -7, 54, 1.5, WHITE); }
        fan(g, 112, y, 1.6, true, n, fl ? INK : WHITE, INK); cut(g, P, 112, y, 1.6, fl ? INK : null, fl ? INK : PAPER, 0, true);
      });
      yield* run(0.8); K.cut(P, 'strike', 0.1); yield* run(0.1); fl = 1; sfx('cut_big', 0.6, 1); sfx('final_blow', 0.6, 1); sh = 12; K.hold(0.2); yield* run(0.1); fl = 0; K.play(P, 'stand', 0.4); sfx('hunt_silence', 1, 1); yield* run(0.9, function (u) { slump = K.eIn(u); });
      for (i = 0; i < 6; i++) { sfx('whoosh_f', 0.8 + i * 0.1, 0.5); yield* run(0.24 - i * 0.022, function (u) { up[i] = K.eIO(u); }); up[i] = 1; n = i + 1; sh = 3 + i; sfx('clank', 0.6 + i * 0.09, 1); }
      yield* run(0.45);
      // his face, and then it is yours
      paint(function (g) {
        var y = H * 0.44, w, i, m = 0; box(g, RED, 0, 0, 180, H); fan(g, 86, y + 98, 4.4, false, 6, INK, RED); cut(g, P, 86, y + 98, 4.4, null, INK, 0, false);
        m = mix(-205, -56, mask); w = 27; box(g, INK, 72 + 8, y - 25 + m, w + 4, 48); box(g, WHITE, 82, y - 23 + m, w, 36); box(g, WHITE, 85, y + 13 + m, w - 6, 5); box(g, WHITE, 88, y + 18 + m, w - 12, 3); box(g, INK, 86, y - 9 + m, 7, 4); box(g, INK, 98, y - 9 + m, 7, 4); box(g, INK, 95, y - 3 + m, 2, 7); for (i = 0; i < 5; i++) box(g, INK, 88 + i * 3.5, y + 9 + m, 1.5, 4);
      });
      yield* run(0.45); sfx('mind', 0.4, 1); yield* run(0.65, function (u) { mask = K.eIn(u); }); sh = 9; sfx('land', 0.5, 1); sfx('clash_g', 0.5, 0.8); yield* run(0.7);
      // the road; and far down it somebody small
      K.play(V, 'turnaway', 0.05); K.pose(V, 'turnaway', 3); R.Art.shed8 = 0; K.play(P, 'stand', 0.05); sfx('hunt_silence', 1, 1);
      paint(function (g) { road(g, INK, off); cut(g, P, sx, at(sz), sz * 1.9, null, WHITE, 0, M.cos(t * 9) < 0); cut(g, V, 90 + M.sin(off * 40) * 2, at(1.06), 1.5, null, WHITE, 0, false); });
      sx = 146; sz = 0.36; yield* run(0.9); K.play(P, 'turnaway', 0.2, 0, 1); sfx('hunt_breath', 0.9, 0.35, { left: 0.4 }); yield* run(0.5); K.play(P, 'sprint');
      yield* run(1.3, function (u, dt) { t += dt; sz = mix(0.36, 0.24, u); sx = mix(146, 132, u) + M.sin(t * 9) * 4; if ((foot += dt) > 0.15) { foot = 0; sfx('step', 1.5, 0.4 - u * 0.25); } });
      K.play(V, 'stand', 0.05); K.play(V, 'stalk', 0.05); for (i = 0; i < 4; i++) { yield* run(0.5, function (u, dt) { t += dt; off += dt * 0.09; sz = M.max(0.17, sz - dt * 0.03); sx = 130 + M.sin(t * 9) * 3; }); sfx('hunt_step', 0.8, 1, { near: 3 }); sh = 3; }
      K.pose(V, 'turnaway', 3); yield* run(0.5, function (u, dt) { t += dt; });
    };
    // GUARD. You lower it, and look round. (13 s)
    END.G = function* () {
      var ox = who || 152, px = 112, face = true, n = 6, lay = 0, day = 0, hi = 0, i, fall = [0, 0, 0, 0, 0, 0], vx = 46, small = 0; K.play(P, 'tell_S', 0.4, 0, 3); sfx('draw', 0.5, 1); K.play(O, 'stand', 0.1);
      paint(function (g) {
        var y = M.round(mix(H * 0.56, H * 0.54, small)), i, k, h, z = mix(1.6, 1, small), a = day ? INK : PAPER, X = mix(px, 74, small), dy;
        box(g, INK, 0, 0, 180, H); if (day) { h = H * 1.02 * day; for (i = 0; i < 30; i++) box(g, WHITE, i * 6, y - h * (0.8 + noise(i) * 0.3), 6, h * 2.2); } if (day < 0.5) disc(g, RED, vx + 6, y - 46, 40 * (1 - small)); else box(g, WHITE, 0, 0, 180, H);
        if (day >= 1) { for (i = 0; i < 9; i++) box(g, G3, noise(i + 40) * 160, y + 12 + i * 9, 14 + noise(i) * 40, 1); } box(g, a, 0, y, 180, 1);
        if (vx > -30) { cut(g, V, vx, y, 1.6, null, PAPER, 0, false); if (small < 0.02) for (i = 0; i < 6; i++) lie(g, i, 82 - (46 - vx), y + 7, 1.05); }
        if (lay < 1) { if (lay > 0) { h = 1 - lay; g.save(); g.translate(ox, y); g.transform(1, 0, lay * 0.9, h, 0, 0); g.translate(-ox, -y); own(g, O, ox, y, z, h < 0.3 ? INK : PAPER, n, true); g.restore(); } else own(g, O, ox, y, z, PAPER, n, true); }
        for (i = 0; i < 6; i++) if (fall[i] > 0 && fall[i] < 1) { k = fall[i]; blade(g, ox + 12 + i * 5 + k * 8, y - 50 + 48 * k * k, 1.2 + k * 2.4, 40 * (1 - k * 0.3), 1.6, G2, DARK); }
        if (lay > 0.3) { h = part(lay, 0.3, 1); for (i = 0; i < 40 * h; i++) { k = i / 40; dy = i * 0.5 * z; box(g, day > 0.5 ? INK : G2, X + 4 + i * 1.15 * z, y + 1 + dy, (k < 0.55 ? 13 : k < 0.62 ? 5 : 11 * M.sqrt(M.max(0, 1 - M.pow((k - 0.8) / 0.2, 2)))) * z, M.max(0.5, 0.5 * z)); } }      // a shadow, as anybody has one
        cut(g, P, X, y, z, null, a, 0, face);
      });
      yield* run(1.3); K.play(P, 'stand', 0.7); sfx('whoosh_s', 0.35, 0.3); yield* run(1.1); face = false; K.play(P, 'stand', 0.2); sfx('whoosh_s', 0.4, 0.3);
      for (i = 0; i < 2; i++) { K.play(O, 'stalk', 0.05); yield* run(0.42, function (u) { ox = 152 + 2 - (i + u) * 3; px = mix(112, 100, (i + u) / 2); }); sfx('hunt_step', 1, 1, { near: 3 }); sh = 4; }
      K.play(O, 'tell_S', 0.16, 0, 3); sfx('draw', 0.45, 1); sfx('hunt_heart', 1, 1, { rate: 0.8 }); yield* run(1.0);      // it lifts the sword. You do not
      sfx('hunt_silence', 1, 1); yield* run(1.25);
      K.play(O, 'stand', 0.5); yield* run(0.5); n = 0; for (i = 0; i < 6; i++) fall[i] = 0.001; sfx('string', 0.5, 0.4);
      yield* run(0.9, function (u) { for (var j = 0; j < 6; j++) fall[j] = clamp((u - j * 0.09) * 2, 0.001, 1); }); K.play(P, 'turnaway', 0.5, 0, 1);
      yield* run(1.1, function (u) { lay = K.eIO(u); vx = 46 - 100 * K.eIn(u); }); face = true; K.play(P, 'stand', 0.2); yield* run(0.5);
      sfx('bell', 0.9, 0.35); yield* run(1.0, function (u) { day = K.eIO(u); }); yield* run(1.3, function (u) { small = K.eIO(u); }); yield* run(0.7);
      K.play(P, 'walk', 0.1); paint(function (g) { END.day(g); }); yield* run(1.6);                                       // nobody hears anything
    };
    END.day = function (g) {                   // you walk, and your feet make no sound, and there is nobody's else
      var y = M.round(H * 0.54), i, x, s = clock * -12; box(g, WHITE, 0, 0, 180, H); bar(g, G3, 0, y - 1, 180, y - 1, 0.5);
      for (i = 0; i < 14; i++) { x = ((noise(i + 4) * 260 - s * (0.25 + i % 3 * 0.1)) % 260 + 260) % 260 - 50; box(g, G3, x, y - 5 - noise(i) * 14, 12 + noise(i + 8) * 26, 5 + noise(i) * 14); }
      box(g, INK, 0, y, 180, 1); for (i = 0; i < 12; i++) { x = ((noise(i + 40) * 260 - s) % 260 + 260) % 260 - 50; box(g, G3, x, y + 6 + i * 8, 14 + noise(i) * 40, 1); }
      for (i = 0; i < 40; i++) { x = i / 40; box(g, INK, 78 + i * 1.15, y + 1 + i * 0.5, x < 0.55 ? 13 : x < 0.62 ? 5 : 11 * M.sqrt(M.max(0, 1 - M.pow((x - 0.8) / 0.2, 2))), 0.5); }
      cut(g, P, 74, y, 1, null, WHITE, 0, true);
    };
    // FEINT. You raise it; and walk away. (13.5 s)
    END.F = function* () {
      var o = { px: 112, who: 0 }, w = 0, n = 0, ghost = 0, i, fl = 0, still = false, wait = 0, t0 = 0; K.play(P, 'tell_S', 0.5, 0, 3); sfx('draw', 0.5, 1);
      paint(function (g) { if (fl) { box(g, WHITE, 0, 0, 180, H); var y = M.round(H * 0.56); box(g, INK, 0, y, 180, 1); fig(g, V, 46, y, 1.6, INK, 0, false); fig(g, P, o.px, y, 1.6, INK, 0, true); blade(g, 84, y - 46, PI / 2, 58, 3, RED); } else { knees(g, o); if (o.stuck) blade(g, 84, M.round(H * 0.56) - 46, PI / 2, 50, 2, WHITE); } });
      yield* run(1.35); sfx('hunt_silence', 1, 1); yield* run(0.6); K.cut(P, 'strike', 0.09); yield* run(0.09, function (u) { o.px = 112 + 2 * u; }); fl = 1; sfx('final_blow', 0.8, 1); sfx('land', 0.5, 1); sh = 10; K.hold(0.2); yield* run(0.1); fl = 0; o.stuck = true; yield* run(0.75);      // beside him, into the ground; and there it stays
      K.play(P, 'turnaway', 0.4, 0, 1); yield* run(0.45); o.flip = false; K.play(P, 'walk', 0.1); for (i = 0; i < 3; i++) { sfx('step', 1, 0.7); yield* run(0.35, function (u) { o.px = 114 + (i + u) * 20; }); }
      // a white field, seen from as high as birds are; your steps, and one more
      paint(function (g) {
        var i, y0 = M.round(H * 0.45), X = function (i) { return 128 - (n - i) * 11 + w; }, k = n + 0; box(g, WHITE, 0, 0, 180, H); disc(g, RED, 150, H * 0.13, 15);
        for (i = 0; i < 18; i++) box(g, G3, ((noise(i) * 240 - (n * 11 - w)) % 240 + 240) % 240 - 30, noise(i + 30) * H, 8 + noise(i + 60) * 22, 1);
        for (i = M.max(0, k - 13); i <= k; i++) print(g, INK, X(i) - 4, y0 + (i & 1 ? 4 : -2), 1.4, false);
        for (i = M.max(0, k - 13); i < ghost; i++) print(g, RED, X(i) - 8, y0 + 16 + (i & 1 ? 6 : -1), 1.6, false);
        if (still && st.clock - t0 > 2.6) print(g, RED, X(ghost) - 8, y0 + 16 + (ghost & 1 ? 6 : -1), 1.6, false);
        cut(g, P, 128 + (still ? 4 : 0), y0 + 1, 1.35, null, WHITE, 0, still);
      });
      function* go(k, q) { K.play(P, 'walk', 0.1); for (var j = 0; j < k; j++) { yield* run(0.33, function (u) { w = 11 * (1 - u); if (!u) w = 11; }); w = 0; sfx('step', 1.05, 0.7); if (q) { yield* run(0.09); ghost = n; sfx('hunt_step', 1, 0.45, { near: 1, pan: -0.5 }); } n++; w = 11; } w = 0; K.play(P, 'stand', 0.15); }
      yield* go(6, false); yield* run(0.55); ghost = 1; sfx('hunt_step', 0.9, 0.9, { near: 1, pan: -0.7 });      // you have stopped
      K.play(P, 'turnaway', 0.2, 0, 1); yield* run(0.9); K.play(P, 'stand', 0.1); yield* go(5, true); yield* run(0.6);
      still = true; t0 = st.clock; K.play(P, 'stand', 0.1); for (i = ghost; i < n - 1; i++) { ghost = i + 1; sfx('hunt_step', 0.8, 1, { near: 3, pan: -0.4 }); sh = 3; yield* run(0.42); } sfx('hunt_silence', 1, 1); yield* run(1.0);
    };
    api.caught = function* () { yield* safe(caught(), true); };
    api.last = function* (m) { var l = laid; yield* safe(function* () { laid = l || 6; R.Art.shed8 = 6; K.play(V, 'kneel', 0.01); K.pose(V, 'kneel', 9); yield* END[m === 'G' || m === 'F' ? m : 'S'](); }(), true); };
    api.on = function () { return on; };
    api.clear = function () { if (!on) return; on = false; st.wild = null; R.Art.shed8 = 0; };
    st.setAct = function () { api.clear(); return setAct.apply(st, arguments); };
    return api;
  }
  R.HuntLast7 = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
