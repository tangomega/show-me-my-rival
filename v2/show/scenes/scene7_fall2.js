// SHOW ME MY RIVAL - how the hunter ends it (scene7_fall.js), when the move that has you is a Guard or a Feint. About 25 seconds each.
//   G THE OPEN HAND    your body goes on striking by itself. He holds up one hand, and walks. Thirty blows, a world long, until there is no more world
//   F YOU GOT AWAY     he misses, he loses you, and there is a morning, and a fire. Nothing happens for as long as it can be borne
// R.HuntEnd7.more(st, A) -> { G(c), F(c) }     A: the means of scene7_fall.js (run, fig, cut, paint, quake). Movement only; no dice of the game.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, hex = R.Pal.hex, INK = Q.night[0], G0 = Q.stone[1], G1 = Q.steel[0], G2 = Q.stone[4], G3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var T7 = R.HuntEnd7.pen, clamp = T7.clamp, mix = T7.mix, half = T7.half, noise = T7.noise, box = T7.box, disc = T7.disc, bar = T7.bar;

  // ---------------------------------------------------------------- a few postures nobody else needs
  if (!R.Rig7) return;                          // no bodies, no picture: the tests that only listen
  var G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player;
  function but(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  var OPEN = { o: [18, 17], of: 1, oe: 1, fg: 1, a: [-5, 13], s: 205, l: 0, in: 2, y: 34, t: -30, r: 0 };      // one arm out, the hand open, the sword where it hangs
  G.clip('palm7', [1200, 1100], { loop: true, quiet: true, fast: 0.1 }); V7.palm7 = [but(V7.stand[0], OPEN), but(V7.stand[1], OPEN)]; P7.palm7 = P7.stand.slice(0, 2);
  G.clip('palmwalk7', [167, 166, 167, 167, 166, 167], { loop: true, even: 1, feet: 1, quiet: true, fast: 0.14, go: [30, 0] }); V7.palmwalk7 = V7.walk.map(function (p) { return but(p, OPEN); }); P7.palmwalk7 = P7.walk;
  // the sword shorter from drawing to drawing, then the arms down
  G.clip('spent7', [200, 200, 200, 200, 200, 600], { quiet: true, fast: 0.06 }); V7.spent7 = [0, 1, 2, 3, 0, 1].map(function (i) { return V7.stand[i]; });
  P7.spent7 = [25, 18, 11.5, 5, 1.5, 1.5].map(function (l, i) { return i < 5 ? { h: [-1.4 - i * 0.2, 9], n: [1.8 - i * 0.5, 17.4 + i * 0.2], b: -0.4 + i * 0.2, f: [6, 0], g: [-6, 0], a: [9 - i * 0.7, 13.5], o: [7.6 - i * 0.7, 12.4], of: 1, s: 20, l: l, r: 4 + i * 2 } : but(P7.stand[0], { h: [-1, 10], n: [-1.6, 19], b: 0.8, a: [-3, 9], s: 260, l: 1.5, o: [2, 9], r: 14 }); });
  // on the ground, before a fire: twice a breath, then the hands
  G.clip('ember7', [1500, 1400, 900, 900], { loop: true, quiet: true, fast: 0.3 }); 
  P7.ember7 = [0, 1, 2, 3].map(function (i) { return { h: [-3, 2.6], n: [-1.6 + (i > 1 ? 0.8 : 0), 11 + (i === 1 ? 0.6 : 0)], b: -1.4, f: [8, 0], g: [5.6, 0], k: [1, 1], a: i > 1 ? [8.4, 9.4] : [5, 7.4], o: i > 1 ? [11, 8 + (i - 2)] : [7, 7], of: 1, fg: i > 1 ? 1 : 0, s: 205, l: 0, in: 2, r: i > 1 ? -20 : -6 }; });
  V7.ember7 = P7.ember7.map(function (p) { var r = but(p, {}), k; for (k in r) if (r[k].length && k !== 'k') r[k] = [r[k][0] * 1.25, r[k][1] * 1.3]; return r; });

  function more(st, A) {
    var K = st.kit, P = st.p, V = st.r, sfx = K.sfx, run = A.run, fig = A.fig, cut = A.cut, paint = A.paint, quake = A.quake, T = 0;
    function* go(sec, fn) { yield* run(sec, function (u, dt) { T += dt; if (fn) fn(u, dt); }); }

    // a slit across the picture, h high round y
    function slit(g, y, h, fn) { if (h < 1) return; g.save(); g.beginPath(); g.rect(0, y - h / 2, 180, h); g.clip(); box(g, RED, 0, y - 60, 180, 120); fn(); g.restore(); box(g, INK, 0, y - h / 2 - 2, 180, 2); box(g, INK, 0, y + h / 2, 180, 2); }

    // ================================================================ G: THE OPEN HAND
    // His hand, seen from the front, s high from the wrist to the tip. fold: how far all but one finger are closed
    function hand(g, x, y, s, col, line, fold) {
      var k, i, c, w, F = [[-0.2, 0.36, -0.27, 0.86], [-0.06, 0.4, -0.08, 1], [0.08, 0.4, 0.11, 0.95], [0.2, 0.34, 0.28, 0.78], [-0.2, 0.16, -0.47, 0.44]], q, u;
      for (k = 0; k < 2; k++) {
        c = k ? col : line; w = k ? 0 : s > 50 ? 3 : 1; if (s > 50) bar(g, c, x, y + s * 0.6, x, y, s * 0.34 + w); bar(g, c, x - s * 0.05, y - s * 0.1, x - s * 0.05, y - s * 0.32, s * 0.36 + w); bar(g, c, x + s * 0.06, y - s * 0.1, x + s * 0.06, y - s * 0.32, s * 0.36 + w);
        for (i = 0; i < 5; i++) { q = F[i]; u = i ? 1 - fold * (i > 3 ? 0.5 : 0.86) : 1; bar(g, c, x + q[0] * s, y - q[1] * s, x + mix(q[0], q[2], u) * s, y - mix(q[1], q[3], u) * s, s * 0.115 + w); }
      }
      if (s > 50) bar(g, line, x - s * 0.16, y - s * 0.34, x + s * 0.14, y - s * 0.38, 1); for (i = 0; i < 4 && s > 50; i++) { q = F[i]; bar(g, line, x + (q[0] - 0.05) * s, y - (q[1] + 0.03) * s, x + (q[0] + 0.05) * s, y - (q[1] + 0.03) * s, 1); }
    }
    // each: the clip, where on his blade the hand is (out, up), and how the whole body is turned round it
    var BLOW = [['strike', 40, 14], ['slash2', 34, 32], ['strike', 40, 14, 0.35], ['iaidraw', 38, 32], ['thrust', 44, 17], ['spincut', 40, 17, 0.3], ['aerial', 32, 5, 0.1], ['slash2', 34, 32, 0.5], ['spincut', 40, 17, 0.9], ['aerial', 32, 5, 0.7], ['thrust', 44, 17, 0.55], ['strike', 40, 14, 1.1]];
    var S = {};        // the picture: where he stands, how big, how far the world has gone by
    function hx() { return S.x - 26 * S.z; }
    function hy() { return S.gy - 28 * S.z; }
    function country(g, H) {
      var i, x, h, k, n, y = S.gy, e = S.ux - 1560, dark = S.red;
      box(g, dark ? RED : WHITE, 0, 0, 180, H); disc(g, INK, S.sx, S.sy, S.sr);
      if (!dark) for (i = M.floor(-S.ux * 0.8 / 13) - 1; i < M.floor((180 - S.ux * 0.8) / 13) + 1; i++) {      // all that he walks you past: a city, a wood, mountains, a sea, and then nothing more
        x = i * 13 + S.ux * 0.8; n = noise(i + 900); k = i > -20 ? 0 : i > -42 ? 1 : i > -86 ? 2 : 4; if (x < e) continue;
        if (k === 0) { h = 22 + n * 60; box(g, i % 3 ? G2 : G3, x, y - h, 9 + n * 6, h); box(g, WHITE, x + 3, y - h + 5, 2, 3); box(g, WHITE, x + 3, y - h + 14, 2, 3); }
        else if (k === 1) { h = 34 + n * 50; box(g, G2, x, y - h, 2, h); bar(g, G2, x, y - h * 0.5, x + 7, y - h * 0.72, 1); bar(g, G2, x, y - h * 0.66, x - 6, y - h * 0.88, 1); }
        else if (k === 2) { if (i % 4 === 0) for (h = 0; h < 50 + n * 34; h += 2) box(g, h < 20 ? G2 : G3, x - 44 + h * 0.62, y - h - 2, 88 - h * 1.24, 2); }
      }
      if (e > -10) box(g, INK, 0, 0, e, H);
      box(g, dark ? INK : PAPER, M.max(0, e), y, 180, H - y); box(g, INK, M.max(0, e), y, 180, 1);
      for (i = 0; i < 26; i++) { n = noise(i + 300); h = n * n; k = 1 + h * 2.4; x = (noise(i + 330) * 400 + S.ux * k) % 400 - 100; if (x > e) box(g, dark ? RED : i % 4 ? G3 : G2, x, y + 5 + h * (H - y), 6 + 60 * h, h > 0.4 ? 1.5 : 0.5); }
      if (S.dug > 0) for (i = 0; i < 2; i++) box(g, dark ? WHITE : INK, S.px - 6 + i * 5, y + 3 + i * 3, 190, 1.5);      // what your heels have written
    }
    function scars(g, col, x, y, r0) { for (var i = 0, a, r; i < S.cuts.length; i++) { a = S.cuts[i]; r = r0 + noise(i + 70) * 16; bar(g, i % 5 === 4 ? RED : col, x + M.cos(a) * r, y + M.sin(a) * r, x + M.cos(a) * 300, y + M.sin(a) * 300, i % 5 === 4 ? 1.5 : 1); } }
    function post(g, H) { for (var i = 0, x, h, n; i < 5; i++) { n = M.floor((S.ux * 2.6 + i * 170) / 850); x = (S.ux * 2.6 + i * 170) % 850 - 90; h = 40 + noise(i + n * 5) * 70; if (S.ux > 1400) return; box(g, INK, x, H - h, 9, h); box(g, INK, x - 11, H - h, 31, 6); box(g, INK, x + 2, H - h - 24, 5, 24); box(g, INK, x, H - h - 28, 9, 5); } }
    function star(g, x, y, r) { for (var k = 0, a; k < 8; k++) { a = k * PI / 4 + 0.3; bar(g, k & 1 ? WHITE : RED, x + M.cos(a) * r * 0.45, y + M.sin(a) * r * 0.45, x + M.cos(a) * r, y + M.sin(a) * r, k & 1 ? 3 : 2); } }
    function you(g, back, col) { var b = S.b, t = b[3] || 0, dx = b[1] + back, dy = 24 - b[2], X, Y; X = dx * M.cos(t) - dy * M.sin(t); Y = dx * M.sin(t) + dy * M.cos(t) - 24; X = hx() - S.z * X; Y = M.min(S.gy, hy() - S.z * Y); if (col === undefined) { S.px = X; cut(g, P, X, Y, S.z, null, WHITE, t, false); } else fig(g, P, X, Y, S.z, col, t, false); }
    function palm(g, x, y, z) { hand(g, x + 1, y + 6 * z, 15 * z, INK, PAPER, 0); }
    function field(g, H) {
      country(g, H); g.save(); g.beginPath(); g.rect(0, 0, 180, S.gy); g.clip(); scars(g, S.red ? WHITE : INK, hx(), hy(), S.sr + 5); g.restore();
      if (S.ghost > 0 && !S.red) { you(g, S.back + 26, G3); you(g, S.back + 13, G2); }
      cut(g, V, S.x, S.gy, S.z, S.red ? INK : null, S.red ? WHITE : PAPER, 0, true); palm(g, hx(), hy(), S.z); you(g, S.back, S.red ? WHITE : undefined);
      if (S.star > 0) star(g, hx(), hy(), 13 * S.z * S.star); if (S.dug > 0) post(g, H);
      slit(g, 62, 74 * S.slit, function () { disc(g, INK, 34, 62, 34); cut(g, V, 96, 252, 3.4, null, PAPER, 0, true); });
    }
    // One blow: lead to the touch, rest after it. The hand is where it was
    function* blow(n, lead, rest, push) {
      var hit = false, u0 = S.back; S.b = BLOW[n % BLOW.length]; K.cut(P, S.b[0], lead);
      yield* go(lead, function (u, dt) { S.back = u0 * (1 - M.pow(u, 3)); S.ghost = lead < 0.2 || u > 0.6 ? 1 : 0; S.ux += S.v * dt; S.star = 0; });
      S.back = 0; S.star = 1.5; S.ghost = 0; S.cuts.push(noise(n * 3 + 1) * PI * 2); quake(3 + n * 0.28); sfx('clash_g', 1.05 - (n % 6) * 0.05, 0.9); if (n % 3 === 0) sfx('stone', 0.7, 0.8); if (n > 14 && n % 4 === 0) sfx('land', 0.6, 0.8);
      K.hold(n < 3 ? 0.14 : n % 6 === 5 ? 0.1 : 0.03); u0 = S.ux;
      yield* go(rest, function (u, dt) { var e = K.eOut(u); S.star = u < 0.4 ? 1.5 - u : 0; S.back = 18 * e; S.ux = u0 + push * e; if (u > 0.1 && !hit) { hit = true; if (n > 2) S.dug = 1; } });
    }
    function* step(sec) { S.foot = (S.foot || 0) + sec; if (S.foot > 0.5) { S.foot = 0; sfx('hunt_step', 0.95, 0.9, { near: 2 }); } yield* go(0); }

    function* openHand(c) {
      var up = 0, blade = 0, down = 0, i, u0, fold = 0, near = 0, shot = 0, rot = 0, fallen = [], y = 0, w = 0, tip = 0;
      yield* A.caught(c, 'pommel', 37, 'stagger'); T = 0; S = { x: 140, z: 1.35, gy: 204, sx: 90, sy: 162, sr: 40, ux: 0, v: 0, cuts: [], b: BLOW[0], back: 14, px: 0, star: 0, ghost: 0, dug: 0, slit: 0, red: 0 };
      if (!c.short) {
      // 1. He has let you go. Your sword comes up, and it is not you who lifts it
      K.play(V, 'stand'); K.play(P, 'kneel', 0.05); paint(function (g, H) { S.gy = M.round(H * 0.65); S.sx = hx(); S.sy = hy(); field(g, H); }); sfx('hunt_silence', 1, 1);
      yield* go(0.6); sfx('hunt_breath', 1, 1, { left: 0.2 }); K.play(P, 'tell_S', 0.5); yield* go(0.45); K.play(V, 'palm7', 0.4); yield* go(0.4);
      yield* blow(0, 0.24, 0.62, 0); yield* go(0.25); K.play(P, 'tell_S', 0.12); yield* go(0.2); yield* blow(1, 0.2, 0.4, 0); yield* blow(2, 0.18, 0.4, 0);
      // 2. He takes a step
      K.play(V, 'palmwalk7'); S.v = 60; u0 = 0; sfx('hunt_step', 0.9, 1, { near: 3 });
      for (i = 3; i < 9; i++) { yield* step(0.28); yield* blow(i, 0.15 - i * 0.004, 0.2, 26 + i * 2); }
      // 3. Faster than you ever were; his face, which looks at something else
      S.v = 150;
      for (i = 9; i < 16; i++) { yield* step(0.22); if (i === 10) sfx('eye_open', 0.7, 0.8); if (i > 9 && i < 15) S.slit = i === 10 ? 0.5 : 1; else S.slit = 0; yield* blow(i, 0.09, 0.12, 30); }
      // 4. The hand, as you see it
      shot = 1; K.play(P, 'flurry'); paint(function (g, H) {
        var k, a, x, y, q, z = 1.15; box(g, w > 3 ? INK : RED, 0, 0, 180, H); for (k = 0; k < 40; k++) { a = k * PI / 20 + 0.07; bar(g, DARK, 90 + M.cos(a) * (96 + noise(k + M.floor(T * 12)) * 50), H * 0.5 + M.sin(a) * (96 + noise(k + M.floor(T * 12)) * 50), 90 + M.cos(a) * 260, H * 0.5 + M.sin(a) * 260, 2); }
        for (k = 0; k < w; k++) { a = [-2.6, -0.5, 2.8, 0.35, -1.9, -1.2][k]; bar(g, WHITE, 90 + M.cos(a) * 260, H * 0.5 + M.sin(a) * 260, 90 + M.cos(a) * 34, H * 0.5 + M.sin(a) * 34, 2); }
        hand(g, 90, H * 0.5 + 42 + (S.star > 0 ? 1 : 0), 96, INK, WHITE, 0);
        if (w) { k = w - 1; a = [-2.6, -0.5, 2.8, 0.35, -1.9, -1.2][k]; q = mix(92, 64, S.star > 0 ? 1 : 0); x = 90 + M.cos(a) * q; y = H * 0.5 + M.sin(a) * q; if (S.star > 0) star(g, 90 + M.cos(a) * 40, H * 0.5 + M.sin(a) * 40, 34); cut(g, P, x, y + 20, z, null, WHITE, 0, M.cos(a) > 0); }
      });
      for (i = 16; i < 22; i++) { w = i - 15; K.cut(P, i & 1 ? 'strike' : 'slash2', 0.06); S.star = 0; yield* go(0.09); S.star = 1; S.cuts.push(noise(i * 3 + 1) * PI * 2); quake(9); sfx('clash_g', 1.2 - w * 0.08, 1); sfx('stone', 0.6, 0.8); K.hold(i === 21 ? 0.12 : 0.04); yield* go(0.12, function (u) { if (u > 0.3) S.star = 0.5; }); }
      paint(function (g, H) { S.gy = M.round(H * 0.65); S.sx = hx(); S.sy = hy(); field(g, H); }); S.star = 0; S.back = 18; S.slit = 0; S.v = 240;
      for (i = 22; i < 29; i++) { yield* step(0.2); yield* blow(i, 0.07, 0.1, 40); S.z = 1.35 + (i - 21) * 0.03; S.x = 140 + (i - 21); }
      // 5. The thirtieth, with a sword as long as the sky
      S.v = 20; K.play(V, 'palm7', 0.2); S.b = ['aerial', 32, 5, 0.1]; K.play(P, 'tell_S', 0.3); S.back = 40; sfx('draw', 0.4, 1);
      paint(function (g, H) {
        var X = 24, Y = S.gy - 34 * up, a = mix(-PI / 2 - 0.1, M.atan2(hy() - Y + 40, hx() - X - 8), down), L = down < 1 ? 30 + 330 * blade : M.hypot(hy() - Y + 40, hx() - X - 8) + 3; S.gy = M.round(H * 0.65); S.sx = hx(); S.sy = hy(); country(g, H);
        g.save(); g.beginPath(); g.rect(0, 0, 180, S.gy); g.clip(); scars(g, S.red ? WHITE : INK, hx(), hy(), S.sr + 5); g.restore();
        if (tip) { for (var k = 0, q; k < 45; k++) { q = hx() + k * 2; box(g, INK, q, hy() - 6 - k * 3.4 * tip, 2, k * 2.2 * tip); box(g, INK, q, S.gy + 8 + k * 0.5, 2, k * 2.4 * tip); } }
        cut(g, V, S.x, S.gy, S.z, S.red ? INK : null, S.red ? WHITE : PAPER, 0, true); palm(g, hx(), hy(), S.z); cut(g, P, X, Y, S.z, S.red ? WHITE : null, S.red ? INK : WHITE, 0, false);
        if (blade > 0) { bar(g, INK, X + 8, Y - 40, X + 8 + M.cos(a) * L, Y - 40 + M.sin(a) * L, 13); bar(g, WHITE, X + 8, Y - 40, X + 8 + M.cos(a) * L, Y - 40 + M.sin(a) * L, 9); bar(g, G3, X + 8, Y - 38, X + 8 + M.cos(a) * L, Y - 38 + M.sin(a) * L, 1.5); }
        if (S.star > 0) star(g, hx(), hy(), 40);
      });
      yield* go(0.6, function (u) { up = K.eOut(u); blade = K.eIO(u); }); K.pose(P, 'aerial', 1); yield* go(0.4); sfx('whoosh_s', 0.4, 1); K.cut(P, 'aerial', 0.09); yield* go(0.1, function (u) { down = u * u; });
      S.red = 1; S.star = 1; S.cuts.push(-2.4); sfx('final_blow', 0.6, 1); sfx('land', 0.35, 1); sfx('stone', 0.5, 1); K.hold(0.3); yield* go(0.05); down = 1; S.red = 0; S.star = 0; quake(18); sfx('gust', 0.6, 1); yield* go(0.35, function (u) { tip = K.eOut(u); }); sfx('hunt_silence', 1, 1); yield* go(0.6);
      } else { S.z = 1.35; for (i = 0; i < 30; i++) S.cuts.push(noise(i * 3 + 1) * PI * 2); }      // seen before: it begins with your sword breaking in his hand
      // 6. Behind you there is no more world. He goes through the sword as through a door
      var L = [25, 18, 11.5, 5, 1.5], D = [36, 29.5, 23, 16.5, 11], k = 0, d = D[0], cx = 30, lean = 0, ink = 0; K.pose(P, 'spent7', 0); K.play(V, 'palm7', 0.1);
      paint(function (g, H) {
        var z = 2.2, gy = M.round(H * 0.62), e = cx - 9 * z, X = cx + (d + 26) * z, Y = gy - 28 * z, i, q; box(g, INK, 0, 0, 180, H); box(g, WHITE, e, 0, 180, gy); S.gy = gy; g.save(); g.beginPath(); g.rect(M.max(0, e), 0, 180, gy); g.clip(); disc(g, INK, X - 26 * z, Y, 44); scars(g, INK, X - 26 * z, Y, 50); g.restore();
        box(g, PAPER, e, gy, 180, H - gy); box(g, INK, e, gy, 180, 1); for (i = 0; i < 2; i++) box(g, INK, e, gy + 4 + i * 4, 190, 2); for (i = 0; i < 9; i++) box(g, PAPER, e - 2 - noise(i) * 7, gy + 3 + i * 15, 9, 7 + noise(i + 5) * 8);
        cut(g, V, X, gy, z, null, PAPER, 0, true);
        g.save(); if (lean) { g.translate(e + 6, gy); g.rotate(-lean); g.translate(-e - 6, -gy); } cut(g, P, cx, gy, z, null, WHITE, 0, false); g.restore(); palm(g, X - 26 * z, Y, z);
        for (i = 0; i < fallen.length; i++) { q = fallen[i]; bar(g, INK, q.x, q.y, q.x + M.cos(q.a) * 14, q.y + M.sin(q.a) * 14, 6); bar(g, WHITE, q.x, q.y, q.x + M.cos(q.a) * 14, q.y + M.sin(q.a) * 14, 3); }
        slit(g, 78, 100 * ink, function () { hand(g, 90, 104, 82, INK, WHITE, fold); });
      });
      function drop(dt) { for (var i = 0, q; i < fallen.length; i++) { q = fallen[i]; if (q.y > q.f) continue; q.v += 500 * dt; q.y += q.v * dt; q.x += q.w * dt; q.a += q.r * dt; if (q.y > q.f) { sfx('clank', 1.1 + i * 0.12, 0.45); q.a = 0.1; } } }
      if (c.short) { k = 2; d = D[2]; K.pose(P, 'spent7', 2); } yield* go(c.short ? 0.12 : 0.3);
      for (k = c.short ? 3 : 1; k < 5; k++) { u0 = [d, cx]; K.play(V, 'palmwalk7'); yield* go(0.2, function (u, dt) { d = mix(u0[0], mix(u0[0], D[k], 0.5), u); drop(dt); }); K.pose(P, 'spent7', k); fallen.push({ x: cx + (d + 2) * 2.2, y: S.gy - 62, a: -0.3, v: -60, w: 14 * (k % 2 ? -1 : 1), r: 7, f: S.gy + 10 + k * 9 }); sfx('crack', 1.2 - k * 0.1, 1); sfx('hunt_step', 0.9, 1, { near: 3 }); quake(4); yield* go(0.26, function (u, dt) { d = mix(mix(u0[0], D[k], 0.5), D[k], u); cx = u0[1] + 7 * K.eOut(u); drop(dt); }); }
      // The hand lies on your chest. It weighs nothing
      K.play(V, 'palm7', 0.3); K.play(P, 'spent7', 0.4, 5, 5); u0 = d; yield* go(0.35, function (u, dt) { d = mix(u0, 5.5, K.eIO(u)); drop(dt); }); sfx('hunt_silence', 1, 1); yield* go(c.short ? 0.2 : 0.5, drop0);
      function drop0(u, dt) { drop(dt); }
      if (!c.short) { yield* go(0.1, function (u) { ink = u; }); yield* go(0.25); sfx('tick', 0.6, 0.7); yield* go(0.35, function (u) { fold = K.eIO(u); }); yield* go(0.3); yield* go(0.08, function (u) { ink = 1 - u; }); } ink = 0; sfx('tick', 0.4, 1);
      yield* go(c.short ? 0.45 : 0.85, function (u) { lean = 1.5 * u * u * u; }); K.play(P, 'undone');
      // 7. You leave his hand. The eye falls with you, near: your body, and the edge of the world going up beside it
      K.play(V, 'palm7', 0.1); K.play(P, 'flung'); var CX = 66;
      paint(function (g, H) {
        var top = H * 0.46 - y, i, a, q, z = mix(2.3, 1.7, w); box(g, INK, 0, 0, 180, H);
        if (top > -170) { box(g, WHITE, 112, top - H, 80, H); disc(g, INK, 176, top - 60, 40); g.save(); g.beginPath(); g.rect(-20, -20, 220, top + 20); g.clip(); cut(g, V, 150, top, 2, null, PAPER, 0, true); g.restore(); if (top > -10) palm(g, 150 - 26 * 2, top - 28 * 2, 2); }
        for (i = 0; i < 260; i++) { q = top + i * 8; if (q > H || q < -8) continue; a = 116 + noise(i + 40) * 13 + 12 * M.sin(i * 0.17); box(g, i ? PAPER : WHITE, a, q, 180, 8); if (i % 4 === 3) box(g, G3, a + 14 + noise(i) * 30, q + 3, 40, 2); if (i % 7 === 2) box(g, G2, a + 5, q, 11, 3); if (i % 5 === 1) box(g, INK, a - 1, q + 2, 5, 2); }
        for (i = 0; i < 9; i++) { q = ((noise(i + 3) * 520 - T * 900) % 520 + 520) % 520 - 80; box(g, i % 3 ? G1 : G3, noise(i + 11) * 104, q, i % 3 ? 1 : 2, 30 + noise(i) * 60); }      // the air
        for (i = 0; i < 3; i++) { q = H * 0.5 + (i - 1) * 78 + M.sin(T * 3 + i * 5) * 7; a = T * (4 + i) + i * 2; bar(g, G3, 20 + i * 38 - M.cos(a) * 7, q - M.sin(a) * 7, 20 + i * 38 + M.cos(a) * 7, q + M.sin(a) * 7, 2.5); }      // and your sword, in pieces
        cut(g, P, CX + 34 * (1 - near), H * mix(0.42, 0.55, near), z, null, WHITE, -0.5 - T * 2.4, false);
      });
      T = 0; sfx('gust', 0.4, 0.5); yield* go(c.short ? 1.15 : 2.1, function (u) { near = K.eOut(M.min(1, u * 2.4)); y = (c.short ? 700 : 1500) * M.pow(u, 1.6); w = clamp((u - 0.4) / 0.6, 0, 1); });
      // 8. What stays: the hand, still open, and thirty scars in the sky that all missed it
      K.pose(V, 'palm7', 0); K.play(V, 'palm7'); sfx('hunt_step', 0.8, 0.8, { near: 2 });
      paint(function (g, H) { var gy = M.round(H * 0.6), z = 2, X = 134, i; box(g, INK, 0, 0, 180, H); g.save(); g.beginPath(); g.rect(0, 0, 180, gy); g.clip(); scars(g, G3, X - 26 * z, gy - 28 * z, 30); g.restore(); disc(g, WHITE, X - 25 * z, gy - 28 * z, 25); box(g, INK, 0, gy, 180, H); box(g, PAPER, X - 14, gy, 90, 1.5); for (i = 0; i < 12; i++) box(g, i % 3 ? G1 : G2, X - 14 + noise(i) * 10, gy + 6 + i * i * 1.1, 60 - i * 3, 1); cut(g, V, X, gy, z, null, PAPER, 0, true); palm(g, X - 26 * z, gy - 28 * z, z); });
      yield* go(c.short ? 1 : 1.6);
    }

    // ================================================================ F: YOU GOT AWAY
    var SKY = [INK, G0, G1, G2, G3, PAPER, WHITE];
    function dawn(g, hz, s) { var i, y, SH = R.HuntSheets; if (SH) { y = M.round(hz * (1.25 - s * 1.6)); SH.page(g, s < 0.22 ? 'pit' : 'dusk'); if (y < hz) { g.save(); g.beginPath(); g.moveTo(0, hz); for (i = 0; i <= 20; i++) g.lineTo(i * 9, M.max(0, y + noise(i + 7) * 26 - i * 2)); g.lineTo(180, hz); g.closePath(); g.clip(); SH.page(g, 'low'); g.restore(); } return; } box(g, INK, 0, 0, 180, hz); for (i = 1; i < 7; i++) { y = hz - (s * 9 - i) * 44 / (1 + i * 0.12); if (y < hz) box(g, SKY[i], 0, M.max(0, M.round(y)), 180, hz - M.max(0, M.round(y))); } }      // the night goes up in strips
    function flame(g, x, y, s) { var i, h, f = M.floor(T * 9); for (i = -5; i <= 5; i++) { h = (1 - M.abs(i) / 6.5) * (9 + 11 * noise(i * 3 + f)) * s; box(g, RED, x + i * s, y - h, s + 0.5, h); if (M.abs(i) < 3) box(g, WHITE, x + i * s, y - h * 0.36, s + 0.5, h * 0.36); } bar(g, INK, x - 9 * s, y + 1, x + 8 * s, y - 2, 2.5); bar(g, INK, x - 8 * s, y - 2, x + 9 * s, y + 1, 2.5); for (i = 0; i < 4; i++) { h = (T * 0.45 + i * 0.27) % 1; box(g, RED, x + M.sin(i * 9 + T * 2) * 6, y - 16 * s - h * 46, 1, 1); } }
    function sash(g, x, y, l) { for (var i = 0, w; i < l; i++) { w = M.sin(i * 0.075 - T * 5) * i * 0.13; box(g, M.cos(i * 0.075 - T * 5) > 0.3 ? DARK : RED, x + i, y - 6 - i * 0.34 + w, 1, 10 - i / l * 4); } }
    // a tree, and what is left of it when it has let its branches go
    function tree(g, x, y, h, k, u) {
      var i, q, s, l; if (u < 1) for (i = 0; i < 6; i++) { s = i & 1 ? 1 : -1; q = h * (0.42 + i * 0.1); l = (13 - i) * h / 100; bar(g, INK, x, y - q + u * u * h * (0.6 + noise(i + k)), x + s * l, y - q - l * 0.8 + u * u * h * (0.6 + noise(i + k)), 1); }
      box(g, INK, x - 2, y - h, 4, h); if (u > 0) { box(g, WHITE, x - 1, y - h * 0.8 * M.min(1, u * 1.2), 2, h * 0.8 * M.min(1, u * 1.2)); box(g, INK, x - 9 * u, y - h * 0.82, 18 * u, 4); if (u > 0.6) { box(g, WHITE, x - 7, y - h * 0.82 + 1, 14, 2); box(g, INK, x - 3, y - h - 2, 6, 4); } }
    }
    var TREES = [[14, 0, 118], [44, -7, 92], [78, -11, 82], [112, -11, 86], [146, -7, 96], [170, 0, 124]];

    function* gotAway(c) {
      function runs(dt, v) { ux += v * dt; foot += dt; if (foot > 0.17 && y < 1) { foot = 0; sfx('step', 1.1 + noise(T) * 0.2, 0.7); } }
      var s = 0, ux = 0, i, zz, x = 60, vx = 150, y = 0, vz = 1, gap = 0, foot = 0, wood = 0, H1 = 330;
      yield* A.caught(c, 'slash2', 42, 'stagger');
      if (!c.short) {
      // 1. And then the next one goes over you, and he with it
      paint(function (g, H) { var gy = M.round(H * 0.62), i; H1 = H; box(g, INK, 0, 0, 180, H); disc(g, WHITE, 90, gy - 92, 46); for (i = 0; i < 24; i++) box(g, G1, i * 8, gy - 8 - noise(i + 8) * 34, 9, 44); if (R.HuntSheets) R.HuntSheets.strip(g, 'pitch', 0, gy); else box(g, G0, 0, gy, 180, H - gy); box(g, PAPER, 0, gy, 180, 1); for (i = 0; i < 16; i++) box(g, G1, noise(i + 5) * 190 - 10, gy + 6 + noise(i + 25) * 110, 30, 1); if (vz) bar(g, WHITE, vx - 60, gy - 20 - 40 * vz, vx + 26, gy - 26 + 20 * vz, 3 * vz); cut(g, V, vx, gy, 1.6, null, PAPER, 0, true); cut(g, P, x, gy, 1.6, null, PAPER, 0, foot > 0); });
      vz = 0; K.play(V, 'stalk'); K.play(P, 'crouchland', 0.5, 2, 4); yield* go(0.35); K.play(V, 'dash', 0.2); sfx('dash', 0.7, 1); yield* go(0.2, function (u) { vx = mix(150, 112, u * u); });
      K.cut(V, 'strike', 0.1); K.play(P, 'slide', 0.42, 0, 4); yield* go(0.1, function (u) { x = mix(60, 72, u); vx = mix(112, 96, u); }); sfx('swing', 0.6, 1); sfx('whoosh_f', 0.6, 1); K.hold(0.12); yield* go(0.32, function (u) { vz = 1 - u; x = mix(72, 126, K.eOut(u)); vx = mix(96, 60, u); }); vz = 0;
      K.play(V, 'stagger', 0.3); sfx('step', 0.6, 1); yield* go(0.3, function (u) { vx = mix(60, 40, u); }); K.play(V, 'crouchland', 0.5); sfx('land', 0.6, 0.8); foot = 1; K.play(P, 'stand', 0.2); yield* go(0.5, function (u) { vx = mix(40, 28, K.eOut(u)); }); sfx('hunt_breath', 1, 1, { left: 0.3 });
      yield* go(0.3); foot = 0; K.play(P, 'sprint'); K.play(V, 'turnaway', 0.5); yield* go(0.45, function (u) { x = 126 + 90 * u * u; });
      // 2. You run, and it works. He is on the hill, he looks the wrong way, he is a stroke, he is gone
      zz = 1.35; x = 90; T = 0; foot = 0;
      paint(function (g, H) {
        var hz = M.round(H * 0.6), i, X, h, n, G = 1040; dawn(g, hz, s); h = 58 - ux * 0.03; disc(g, s > 0.6 ? G2 : WHITE, h + 6, hz - 62, 30);
        for (i = 0; i < 31; i++) { n = noise((i + M.floor(ux * 0.12 / 6)) + 50); h = 16 + 26 * M.abs(M.sin((i + M.floor(ux * 0.12 / 6)) * 0.21)) + n * 5; box(g, s > 0.62 ? G3 : s > 0.3 ? G2 : G1, i * 6 - ux * 0.12 % 6, hz - h, 6.5, h); }
        h = 58 - ux * 0.03; if (vz > 0.12) { X = h + 6; for (i = 0; i < 34; i++) box(g, INK, X - 46 + i * 1.2, hz - i, 92 - i * 2.4, 1); fig(g, V, X, hz - 33, vz, INK, 0, M.floor(T * 0.9) % 2 === 0); disc(g, WHITE, X, hz - 33 - 47 * vz, 2.4 * vz); }
        box(g, s > 0.45 ? PAPER : G1, 0, hz, 180, H - hz); box(g, INK, 0, hz, 180, 1);
        for (i = 0; i < 9; i++) { X = (i * 47 - ux * 0.62 + 4230) % 423 - 60; if (wood > i / 9 && X < 200) { h = 120 + noise(i) * 80; box(g, s > 0.6 ? G2 : INK, X, hz - h, 3, h + 3); for (n = 0; n < 4; n++) bar(g, s > 0.6 ? G2 : INK, X + 1, hz - h * (0.4 + n * 0.14), X + (n & 1 ? 13 : -11), hz - h * (0.5 + n * 0.14), 1); } }
        for (i = 0; i < 22; i++) { n = noise(i + 60); h = n * n; X = (noise(i + 90) * 380 - ux * (0.9 + h) + 7600) % 380 - 80; box(g, s > 0.6 ? G3 : INK, X, hz + 26 + h * (H - hz - 26), 8 + 50 * h, 1); }
        X = 90 + (G - ux); if (X < 260 && X > -90) { box(g, INK, X - 34, hz + 1, 68, H - hz); for (i = 0; i < 9; i++) { box(g, INK, X - 38 - noise(i) * 5, hz + 6 + i * 14, 12, 7); box(g, INK, X + 26 + noise(i) * 9, hz + 10 + i * 14, 9, 7); } }
        cut(g, P, x, hz + 13 - y, zz, null, s > 0.6 ? WHITE : PAPER, 0, false);
        for (i = 0; i < 3; i++) { X = (i * 260 - ux * 2.3 + 7800) % 780 - 90; if (wood > 0.5 && s < 0.85) { box(g, INK, X, 0, 15 + i * 5, H); bar(g, INK, X + 8, 70 + i * 30, X + 70, 20 + i * 20, 5); } }
      });
      vz = 0.9; yield* go(1.7, function (u, dt) { runs(dt, 330); vz = mix(0.9, 0.55, u); s = u * 0.14; wood = u * 0.6; }); sfx('hunt_breath', 1, 0.8, { left: 0.4 });
      i = ux; yield* go(1.1, function (u, dt) { runs(dt, 330); vz = mix(0.55, 0.3, u); s = 0.14 + u * 0.16; wood = 0.6 + u; });
      K.play(P, 'leap', 0.3); sfx('leap', 0.8, 1); foot = -9; yield* go(0.56, function (u, dt) { runs(dt, 250); y = 46 * M.sin(PI * u); vz = 0.26; s = 0.3 + u * 0.06; }); y = 0; foot = 0; K.play(P, 'land', 0.16); sfx('land', 0.8, 0.6); yield* go(0.14, function (u, dt) { ux += 150 * dt; }); K.play(P, 'sprint');
      yield* go(1.5, function (u, dt) { runs(dt, mix(300, 200, u)); vz = mix(0.26, 0.1, u); s = 0.36 + u * 0.36; }); vz = 0; K.play(P, 'walk', 0.2); sfx('hunt_breath', 1, 0.6, { left: 0.7 });
      yield* go(0.8, function (u, dt) { ux += 54 * dt; foot += dt; if (foot > 0.36) { foot = 0; sfx('step', 1, 0.4); } s = 0.72 + u * 0.28; });

      }
      // 3. A clearing. Somebody has left a fire
      var px = -14, fire = 1, fall = 0, tail = 0, dark = 0, rise = 0, pan = 0, who = 0, lo = 0, bird = -1, Z = 1.35, FX = 112;
      function shade(g, gy) {        // your shadow, away from the fire
        var a = dark < 1 ? P : V, u = K.eIO(rise), z = Z * mix(1, 1.18, u) * (dark < 1 ? 1 : 0.82 + u * 0.18), f = V.flip; if (fire <= 0 || px < 40) return;
        g.save(); g.translate(half(px - 5 - 22 * u), half(gy + 1)); g.transform(1, 0, mix(1.05, 0, u), mix(-0.42, 1, u), 0, 0); if (u >= 1) cut(g, V, 0, 0, z, null, WHITE, 0, false); else fig(g, a, 0, 0, z, INK, 0, false); g.restore(); V.flip = f;
      }
      function glade(g, H) {
        var gy = M.round(H * 0.64), i, t, q; box(g, WHITE, 0, 0, 180, gy); disc(g, G3, 90, gy - 58 - lo * 10, 40); for (i = 0; i < 24; i++) box(g, G3, i * 8, gy - 16 - noise(i + 8) * 12, 8.5, 30); box(g, PAPER, 0, gy - 12, 180, H); box(g, G3, 0, gy - 12, 180, 0.5);
        for (i = 0; i < 18; i++) box(g, G3, noise(i + 5) * 190 - 10, gy + 4 + noise(i + 25) * 104, 6 + noise(i) * 26, 1);
        if (bird >= 0 && bird < 1) for (i = 0; i < 3; i++) { q = 190 - bird * 230 + i * 15; t = 60 + i * 9 - bird * 14; bar(g, INK, q, t, q - 5, t - 2 - (M.floor(T * 5 + i) & 1) * 3, 1); bar(g, INK, q, t, q + 5, t - 2 - (M.floor(T * 5 + i) & 1) * 3, 1); }
        for (i = 0; i < 6; i++) { t = TREES[i]; tree(g, t[0], gy + t[1], t[2], i, clamp(fall * 6 - [2, 4, 0, 5, 1, 3][i], 0, 1)); }
        shade(g, gy); if (tail > 0) sash(g, FX, gy - 8, tail); flame(g, FX, gy + 3, 1.6); cut(g, P, px, gy, Z, null, WHITE, 0, false);
        t = M.round(H * 0.33); slit(g, t, 112 * pan, function () { cut(g, who ? V : P, who ? 76 : 74, t + (who ? 56 : 50), who ? 3 : 4.2, null, WHITE, 0, false); });
      }
      T = 0; if (c.short) { px = 74; lo = 0.8; tail = 84; fall = 1; dark = 1; K.pose(P, 'ember7', 0); K.pose(V, 'ember7', 0); paint(glade); sfx('ember', 1, 0.6); yield* go(0.55); } else {
      K.play(P, 'walk'); paint(glade); foot = 0; yield* go(1.55, function (u, dt) { px = mix(-14, 74, u); lo = u * 0.2; foot += dt; if (foot > 0.36) { foot = 0; sfx('step', 1, 0.35); } });
      K.play(P, 'stand', 0.2); yield* go(0.35); K.play(P, 'ember7', 1.4, 0, 1); sfx('bow', 0.8, 0.5); yield* go(0.6); sfx('ember', 1, 0.6);
      // 4. Nothing. It goes on
      K.play(P, 'ember7', 40, 0, 1); K.pose(P, 'ember7', 0); sfx('hunt_breath', 1, 0.55, { left: 0.9 }); bird = 0; yield* go(2.3, function (u) { bird = u; lo = 0.2 + u * 0.3; }); sfx('hunt_breath', 0.9, 0.35, { left: 1 }); yield* go(1.3, function (u) { lo = 0.5 + u * 0.3; if (u > 0.5 && P.f0 === 0) K.pose(P, 'ember7', 1); });
      // 5. The fire has a hem. The trees let go of what they do not need
      sfx('string', 0.5, 0.35); yield* go(1.3, function (u) { tail = 84 * K.eIO(u); });
      foot = 0; yield* go(1.5, function (u) { fall = u; if (u * 6 > foot && foot < 6) { foot++; sfx('tick', 0.9 - foot * 0.07, 0.9); } });
      dark = 1; K.pose(V, 'ember7', 0); sfx('tick_low', 0.6, 0.8); yield* go(0.95);
      K.play(P, 'ember7', 1.2, 2, 3); K.pose(V, 'ember7', 2); yield* go(0.1, function (u) { pan = u; }); sfx('hunt_heart', 1, 0.7, { rate: 0.2 }); yield* go(0.65); who = 1; sfx('mask_off', 0.6, 0.6); yield* go(0.35); who = 0; yield* go(0.35); yield* go(0.1, function (u) { pan = 1 - u; }); pan = 0;
      }
      // You sit. Your shadow does not
      K.pose(P, 'ember7', 0); K.play(V, 'stand', 0.6); sfx('hunt_silence', 1, 1); yield* go(c.short ? 0.6 : 1.35, function (u) { rise = u * 0.999; }); rise = 1; sfx('hunt_step', 0.9, 1, { near: 3 }); yield* go(c.short ? 0.3 : 0.6); K.cut(V, 'tell_S', 0.1); K.play(V, 'tell_S', 0.25); yield* go(0.3);
      // it comes down. For as long as it lasts there are the two of you, and one line through the fire
      K.pose(V, 'strike', 1); K.pose(P, 'kneel', 1); pan = 0; paint(function (g, H) {
        var gy = M.round(H * 0.68), i, a; box(g, RED, 0, 0, 180, H); for (i = 0; i < 18; i++) { a = i * PI / 9 + noise(i) * 0.2; bar(g, i % 3 ? DARK : INK, 118 + M.cos(a) * 88, gy - 40 + M.sin(a) * 88, 118 + M.cos(a) * 300, gy - 40 + M.sin(a) * 300, 3 + i % 3 * 2); }
        box(g, INK, 0, gy, 180, H); cut(g, V, 66 + 6 * pan, gy, 2, INK, WHITE, 0, false); cut(g, P, 126 + 5 * pan, gy, 2.2, WHITE, INK, 0.16 * pan, false); bar(g, WHITE, -10, gy + 34 - 30 * pan, 190, gy - 78 - 30 * pan, 6 * (1 - pan) + 1);
      }); sfx('final_blow', 0.6, 1); sfx('cut_big', 0.6, 1); quake(9); K.hold(0.16); yield* go(0.05); K.pose(V, 'strike', 2); yield* go(0.4, function (u) { pan = u; });

      // 6. What stays: the place. Two came. They came together, all the way
      sfx('ember', 0.7, 0.5); T = 0; K.play(V, 'turnaway', 0.05); K.pose(V, 'turnaway', 3); paint(function (g, H) {
        var hz = M.round(H * 0.27), fy = H * 0.45, i, u, z, a, b; box(g, WHITE, 0, 0, 180, hz); disc(g, INK, 90, hz, 34); box(g, PAPER, 0, hz, 180, H - hz); box(g, INK, 0, hz, 180, 1);
        for (i = 0; i < 20; i++) { a = noise(i + 25); box(g, G3, noise(i + 5) * 190 - 10, hz + 8 + a * a * (H - hz), 6 + a * 34, 1); }
        for (i = 0; i < 13; i++) { u = i / 12.6; u = 1 - M.pow(1 - u, 1.7); z = mix(1.5, 0.52, u); b = mix(H + 4, fy + 14, u); a = mix(40, 78, u); print(g, a + (i & 1 ? 5 : -5) * z, b, z * 0.8, 1); a = mix(92, 92, u); print(g, a + (i & 1 ? 9 : -9) * z * 0.8, b + 9 * z, z * 1.5, 1); }
        for (i = 0; i < 11; i++) { u = i / 11; z = mix(0.6, 0.12, u); print(g, mix(116, 158, u) + (i & 1 ? 6 : -6) * z, mix(fy - 2, hz + 5, K.eOut(u)), z * 1.5, 1); }
        for (i = 0; i < 9; i++) box(g, INK, 98 + M.cos(i * 0.7) * 16 - 3, fy + M.sin(i * 0.7) * 5, 6, 3.5); box(g, RED, 95, fy - 1, 3, 1); box(g, RED, 100, fy, 2, 1); for (i = 0; i < 2; i++) bar(g, i ? WHITE : INK, 128, fy + 6, 132, fy - 34, i ? 2 : 5); bar(g, INK, 123, fy - 25, 140, fy - 23, 3); print(g, 132, fy + 9, 0.3); cut(g, V, 157, hz + 20, 0.95, null, PAPER, 0, false); for (i = 0; i < 46; i++) box(g, G2, 98 + M.sin(i * 0.16 - T * 1.4) * i * 0.13, fy - 4 - i, 1, 1);
      });
      yield* go(c.short ? 1.1 : 1.9);
    }
    function print(g, x, y, z) { box(g, INK, x - 2.5 * z, y - 8 * z, 5 * z, 6 * z); box(g, INK, x - 1.8 * z, y - 9.5 * z, 3.6 * z, 2 * z); box(g, INK, x - 2 * z, y - 0.8 * z, 4 * z, 3 * z); }
    return { G: openHand, F: gotAway };
  }
  R.HuntEnd7.more = more;
})(globalThis.RIVAL = globalThis.RIVAL || {});
