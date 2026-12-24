// SHOW ME MY RIVAL - what happens when he has you (hunt7.js). Not a hit: about fifteen seconds of it, and each of them goes another way.
//   0 UP     thirty uppercuts, higher and higher, until the earth is a ball; then an arm across the throat, and once around the earth (Frank's own)
//   1 DOWN   through the floor, and through the six under it. Whoever falls out of the bottom of this world comes in again at the top
//   2 OUT    towards you, the one who holds the phone, until there is glass in the way
// st.beat(n, c): c = { m: the move he won with, hit(): the health goes, d: which way he throws you }. Movement only. It ends with you on the ground, and him where he threw from.
// While st.wild is set the picture is drawn here, flat: a page, ink and one red. Bodies are the real ones, at any size (fig).
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, hex = R.Pal.hex, INK = Q.night[0], G1 = Q.stone[2], G2 = Q.stone[4], G3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mix(a, b, u) { return a + (b - a) * u; }
  function noise(i) { var x = M.sin(i * 127.1 + 11.7) * 43758.5453; return x - M.floor(x); }
  function box(g, c, x, y, w, h) { g.fillStyle = hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(h * 2) / 2)); }
  function disc(g, c, x, y, r, h) { var i, w, a = M.max(M.ceil(-r), M.floor(-y)), b = M.min(M.floor(r), M.ceil(h - y)); g.fillStyle = hex[c]; for (i = a; i <= b; i += 1) { w = M.sqrt(M.max(0, r * r - i * i)); g.fillRect(M.round(x - w), M.round(y + i), M.round(w * 2), 1); } }
  // a stroke of whole pixels, th wide
  function bar(g, c, x0, y0, x1, y1, th) { var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) / M.max(1, th * 0.5)), i, u; if (n > 600) n = 600; g.fillStyle = hex[c]; for (i = 0; i <= n; i++) { u = i / M.max(1, n); g.fillRect(M.round((mix(x0, x1, u) - th / 2) * 2) / 2, M.round((mix(y0, y1, u) - th / 2) * 2) / 2, th, th); } }

  function create(st) {
    var K = st.kit, P = st.p, V = st.r, cam = K.cam, sfx = K.sfx, sh = 0, pops = [], bits = [], H = 330, d = 1, clock = 0;

    // ---------------------------------------------------------------- the means
    function* run(sec, fn) { var t = 0; while (t < sec) { if (fn) fn(t / sec, 1 / 60); tick(1 / 60); yield 1 / 60; t += 1 / 60; } if (fn) fn(1, 0); }
    function tick(dt) {
      var i, b; clock += dt; sh *= M.max(0, 1 - 7 * dt); if (sh < 0.4) sh = 0;
      for (i = pops.length - 1; i >= 0; i--) if ((pops[i].t += dt) > pops[i].life) pops.splice(i, 1);
      for (i = bits.length - 1; i >= 0; i--) { b = bits[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.g * dt; if ((b.life -= dt) < 0) bits.splice(i, 1); }
    }
    function pop(x, y, r, c, ang) { pops.push({ x: x, y: y, r: r, c: c, ang: ang === undefined ? noise(clock * 60) * PI : ang, t: 0, life: 0.16 }); }
    function spill(x, y, n, c, dir, spd, g) { for (var i = 0, a, v; i < n && bits.length < 140; i++) { a = dir + (noise(clock * 91 + i) - 0.5) * 1.5; v = spd * (0.4 + noise(clock * 37 + i * 3) * 0.9); bits.push({ x: x, y: y, vx: M.cos(a) * v, vy: M.sin(a) * v, g: g === undefined ? 200 : g, c: c, s: 1 + (i % 3) * 0.5, life: 0.35 + noise(i + clock) * 0.4 }); } }
    function fx(g) {
      var i, k, b, u, r, a;
      for (i = 0; i < pops.length; i++) { b = pops[i]; u = b.t / b.life; r = b.r * (0.5 + 0.7 * u); for (k = 0; k < 8; k++) { a = b.ang + k * PI / 4; bar(g, k & 1 ? b.c : WHITE, b.x + M.cos(a) * r * u, b.y + M.sin(a) * r * u, b.x + M.cos(a) * r * (k & 1 ? 1 : 0.7), b.y + M.sin(a) * r * (k & 1 ? 1 : 0.7), M.max(0.5, b.r / 12 * (1 - u))); } }
      for (i = 0; i < bits.length; i++) { b = bits[i]; box(g, b.c, b.x, b.y, b.s, b.s); }
    }
    // a body at any size: feet at x, y. turn: in quarters of a circle or anything between. col: a flat shape
    function fig(g, a, x, y, z, col, turn, flip) {
      var f = a.flip; if (flip !== undefined) a.flip = flip; g.save(); g.imageSmoothingEnabled = false; g.translate(M.round(x * 2) / 2, M.round(y * 2) / 2); g.scale(z, z);
      if (turn) { g.translate(0, -24); g.rotate(turn); g.translate(0, 24); }
      R.Art.live7(g, a, 0, 0, st.clock, col === undefined || col === null ? 0 : 1, col); g.restore(); a.flip = f;
    }
    // the same with a line of the other colour round it, where it stands before something of its own
    function cut(g, a, x, y, z, col, line, turn, flip) { for (var i = 0; i < 4; i++) fig(g, a, x + (i === 0) - (i === 1), y + (i === 2) - (i === 3), z, line, turn, flip); fig(g, a, x, y, z, col, turn, flip); }
    function paint(fn) { st.wild = function (g, h) { H = h; g.save(); g.imageSmoothingEnabled = false; if (sh) g.translate(M.round((noise(clock * 71) - 0.5) * 2 * sh), M.round((noise(clock * 53 + 9) - 0.5) * 2 * sh)); fn(g, h); g.restore(); return true; }; }
    function big(g, t, x, y, c, s) { for (var i = 0; i < 4; i++) R.Font.draw(g, String(t), M.round(x) + (i === 0) * 2 - (i === 1) * 2, M.round(y) + (i === 2) * 2 - (i === 3) * 2, 1, { align: 'center', scale: s || 3 }); R.Font.draw(g, String(t), M.round(x), M.round(y), c, { align: 'center', scale: s || 3 }); }
    function gone() { st.wild = null; pops.length = bits.length = 0; sh = 0; }
    function sun(g, x, y, r, rim) { disc(g, rim, x, y, r + 2, H); disc(g, INK, x, y, r, H); }

    // How it begins, whichever it is: his blow, slow enough to be seen. This is the exchange you lost
    var BLOW = { S: ['strike', 40, 'hit'], G: ['pommel', 37, 'stagger'], F: ['slash2', 42, 'stagger'] };
    function* begin(c) {
      var b = BLOW[c.m] || BLOW.S, x;
      K.reset(); st.wild = function (g, h) { H = h; return false; }; st.top = 'r'; K.col(19); K.face(P); K.face(V); cam.fast = 9; d = V.x < P.x ? 1 : -1;      // d: away from him
      x = clamp(P.x, 40, 140); if (M.abs(x - P.x) > 2) K.go(P, x, 0.14, K.eIO);
      K.play(P, 'guard', 0.12, 0, 1); K.play(V, 'dash', 0.1); K.go(V, x - d * b[1], 0.15, K.eIn); V.trail = 0.2; sfx('dash', 0.8, 1); yield 0.15;
      cam.hold = x - d * 16; cam.zf = 1.5; K.cut(V, b[0], 0.08); yield 0.08;
      c.hit(); K.play(P, b[2], 0.3, 0, 1); P.white = 30; P.hurt = 0.2; K.blood(P.x, -26, 14, d > 0 ? -0.4 : PI + 0.4); K.spark(P.x, -26, 10, d > 0 ? 0 : PI, 1.6, 220, 23, 19); K.shake(5); K.hold(0.2); yield 0.2;
      if (c.say) c.say(); yield 0.24;
    }
    // and how it ends: you come down where you began, on the other side of him, and it is quiet. from: where you come from, 'side' or 'top'
    function* back(from) {
      var x = d > 0 ? 34 : 146, e = d > 0 ? 1 : -1, i;      // from the right you come in at the left: it is a round world
      gone(); K.reset(); cam.hold = 90; cam.zf = 1; cam.fast = 30; cam.foc = 90; V.x = V.px = x + e * 112; V.y = 0; V.hidden = false; K.play(V, 'stand'); V.flip = e > 0; P.hidden = false; st.top = 'p';
      if (from === 'top') {
        P.x = P.px = x; P.y = -230; P.flip = e < 0; K.play(P, 'undone'); K.lift(P, 0, 0.2, K.eIn); P.trail = 0.3; sfx('whoosh_f', 0.5, 1); yield 0.2; P.y = 0; K.play(P, 'slam', 0.6, 1, 4);
        for (i = 0; i < 2; i++) if (K.hit.slabs) K.hit.slabs(P.x, i ? 1 : -1, 1.6);
      } else {
        P.x = P.px = x - e * 90; P.y = -34; P.flip = e < 0; K.play(P, 'flung'); K.go(P, x - e * 26, 0.12, K.eLin); K.lift(P, 0, 0.12, K.eIn); P.trail = 0.4; yield 0.12; P.y = 0; K.play(P, 'slam', 0.7, 1, 4); K.go(P, x, 0.5, K.eOut); P.skid = 0.5; if (K.hit.gash) K.hit.gash(P.x, e, 60);
      }
      K.shake(8); K.kick(e * 6, 10, 0); K.hold(0.12); sfx('land', 0.4, 1); K.blood(P.x, -8, 12, -PI / 2); K.puff(P.x, 40, true); K.puff(P.x, -40, true); if (K.hit.dust) K.hit.dust(P.x, 0, 1.4); yield 0.75;
      cam.hold = null; cam.zf = 0; cam.fast = 6;
    }
    function* rises(dead) { if (dead) { yield 0.7; return; } K.play(P, 'getup7', 1.3); sfx('hunt_breath', 1, 1, { left: 0.1 }); yield 1.2; K.play(P, 'idle'); P.y = 0; }

    // ================================================================ 0: UP
    // The world, in its own units: the ground is the edge of a ball of RW. eye: where the camera is, z: how much of it a unit is on the screen
    var RW = 3000, TOWN = [], CLOUD = [], i0; for (i0 = 0; i0 < 26; i0++) TOWN.push([(i0 - 13) * 46 + noise(i0) * 30, 14 + noise(i0 + 40) * 24, 20 + noise(i0 + 80) * noise(i0 + 81) * 190]); for (i0 = 0; i0 < 34; i0++) CLOUD.push([(noise(i0 + 7) - 0.5) * 1500, 190 + i0 * i0 * 2.6, 60 + noise(i0 + 19) * 260]);
    function world(g, W) {
      var i, q, x, y, w, k, X = function (x) { return 90 + (x - W.x) * W.z; }, Y = function (y) { return W.cy - (y - W.y) * W.z; }, sp = clamp((W.y - 1300) / 2400, 0, 1), edge = sp * (H + 60) - 30;
      box(g, WHITE, 0, 0, 180, H);
      if (sp > 0) for (i = 0; i < 36; i++) { y = edge + (noise(i + 5) - 0.5) * 46 * (1 - sp * 0.4); if (y > 0) box(g, INK, i * 5, 0, 5, y); }      // the sky ends in a ragged edge, and above it there is nothing
      if (sp > 0.3) for (i = 0; i < 46; i++) { y = noise(i + 200) * H; if (y < edge - 30) box(g, i % 9 ? G2 : WHITE, noise(i + 100) * 180, y, i % 7 ? 0.5 : 1, i % 7 ? 0.5 : 1); }
      sun(g, 90 - W.x * 0.02, H * 0.34 + W.y * 0.012, 58 - sp * 14, sp > 0.45 ? RED : INK);
      for (i = 0; i < CLOUD.length; i++) { q = CLOUD[i]; y = Y(q[1]); if (y < -6 || y > H + 6) continue; x = X(q[0]); w = q[2] * W.z; k = M.max(0.5, 5 * M.min(1, W.z * 1.6)); box(g, i % 3 ? G3 : INK, x - w / 2, y, w, k); box(g, i % 3 ? G3 : INK, x - w * 0.3, y - k, w * 0.5, k); box(g, WHITE, x - w * 0.36, y + k, w * 0.8, M.max(0.5, k * 0.4)); }
      y = Y(0);
      if (y < H + 200 * W.z) {
        if (y < H) { disc(g, INK, X(0), y + RW * W.z, RW * W.z + 1, H); disc(g, sp > 0.45 ? PAPER : WHITE, X(0), y + RW * W.z, RW * W.z - 0.5, H); }
        for (i = 0; i < TOWN.length; i++) { q = TOWN[i]; x = X(q[0]); w = q[1] * W.z; if (x > 190 || x < -30) continue; box(g, i % 3 ? INK : G2, x, y - q[2] * W.z, w, q[2] * W.z + 1); if (W.z > 0.4) { box(g, WHITE, x + w * 0.3, y - q[2] * W.z + 6, 2, 5); box(g, WHITE, x + w * 0.6, y - q[2] * W.z + 18, 2, 5); } }
        if (y < H) for (i = 0; i < 60; i++) { w = noise(i + 300) * RW * 0.9; k = noise(i + 330) * PI; x = X(0) + M.cos(k) * w * W.z; q = y + RW * W.z + (noise(i + 360) - 0.7) * w * W.z; if (q > y + 3 && M.hypot(x - X(0), q - y - RW * W.z) < RW * W.z - 4) box(g, G3, x, q, 2 + 40 * W.z, 0.5); }
      }
    }
    var FALLS = ['launch', 'undone', 'bentback', 'flung', 'tumble'];
    function* up(c) {
      var W = { x: P.x, y: 40, z: 1, cy: 0, bz: 1 }, n = 0, y = 0, x = P.x, side = -d, vy = 0, gap, was = null, see = 0, px, py, sweep = 0, i, a;
      // the first three belong to the ground: he sets his foot between yours
      for (i = 0; i < 3; i++) {
        V.flip = d < 0; K.go(V, P.x - d * 24, 0.07); K.cut(V, 'uppercut', i ? 0.13 : 0.2); if (!i) { sfx('draw', 0.5, 1); if (K.hit.hush) K.hit.hush(0.2, 0.8); } yield i ? 0.13 : 0.2;
        n++; K.play(P, FALLS[i], 0.4); P.white = 20; K.lift(P, -[16, 34, 60][i], 0.16, K.eOut); if (i) K.lift(V, -[0, 14, 36][i], 0.14, K.eOut); K.hold([0.16, 0.12, 0.14][i]); K.shake(4 + i); K.kick(0, -8, 0); K.punch(0.16); sfx('hit', 1 - i * 0.1, 1); K.blood(P.x, -44 - i * 16, 10, -PI / 2); K.ring(P.x - d * 6, -42 - i * 18, 30 + i * 12, 1, 0.24, 23, 4); K.line(P.x - d * 12, 0, P.x + d * 4, -120, 4, 0.2, 23); yield 0.14;
      }
      // from here on there is no ground
      W.cy = H * 0.6; y = 60; W.y = y + 24; W.bz = 1; W.x = x; vy = 150; W.d = 0; W.num = 0;
      paint(function (g) {
        W.cy = H * 0.6; world(g, W); px = 90 + (x - W.x) * W.z; py = W.cy - (y - W.y) * W.z;
        var dark = W.y > 2600, ink = W.bz > 0.6 ? null : dark ? WHITE : INK, vx = px - side * 23 * W.bz, vyy = py + 24 * W.bz;
        if (sweep > 0) bar(g, RED, 90 + (W.lx - W.x) * W.z, M.min(H, W.cy - (W.ly - W.y) * W.z), px, py - 20 * W.bz, M.max(0.5, 3 * W.bz * sweep));
        if (was) fig(g, V, was[0], was[1], W.bz, dark ? G2 : G3, 0, was[2]);
        fig(g, V, vx, vyy, W.bz, ink, 0, side < 0); fig(g, P, px, py, W.bz, ink === null ? null : ink, W.turn || 0, side > 0); fx(g);
        big(g, n, 90 + W.num, 34, W.num ? 23 : RED, n > 9 ? 6 : 5);
      });
      while (n < 30) {
        gap = n < 8 ? 0.3 - n * 0.012 : M.max(0.085, 0.24 - n * 0.0062); W.lx = x; W.ly = y;
        K.cut(V, 'uppercut', M.min(0.07, gap * 0.5)); var x0 = x, y0 = y, z0 = W.z, rise = 26 * M.pow(1.128, n), z1 = M.max(0.03, M.pow(0.885, M.max(0, n - 4)));
        yield* run(M.min(0.07, gap * 0.5), function (u) { sweep = 0; W.num = 0; });
        n++; side = -side; W.turn = (noise(n) - 0.5) * 1.6; K.play(P, FALLS[n % 5], 0.3); P.white = 8; was = [px - side * 23 * W.bz, py + 24 * W.bz, side < 0]; W.num = 1;
        sh = 5 + n * 0.2; pop(px, py - 26 * W.bz, 26 + 26 * W.bz, n > 20 ? RED : INK); spill(px, py - 26 * W.bz, 7, RED, -PI / 2, 130, 300); sfx('hit', 0.75 + n * 0.022, 1); if (n % 5 === 0) sfx('land', 0.6 + n * 0.01, 0.9);
        if (n % 10 === 0) { K.hold(0.14); sh = 9; }
        yield* run(gap * 0.6, function (u, dt) { var e = K.eOut(u); sweep = 1 - u; y = y0 + rise * e; x = x0 + side * 9 * e / M.max(0.2, W.bz); W.z = z0 * M.pow(z1 / z0, e); W.bz = M.max(0.2, M.pow(W.z, 0.55)); W.y += (y + 24 / M.max(0.1, W.z) - W.y) * M.min(1, dt * 14); W.x += (x - W.x) * M.min(1, dt * 12); if (u > 0.3) was = null; });
      }
      // Nothing. You are as high as anybody has ever been
      sfx('hunt_silence', 1, 1); was = null; sweep = 0; K.play(P, 'float');
      yield* run(0.5, function (u) { W.num = 0; y += 6 * (1 - u); W.turn = 0.4 + u * 0.5; });
      var X = 220, px2 = 62, arm = false, flash = 0;
      K.play(P, 'float'); K.play(V, 'stand');
      paint(function (g) {                     // close: he is up here already
        box(g, flash ? WHITE : INK, 0, 0, 180, H); if (!flash) for (var i = 0; i < 40; i++) box(g, i % 8 ? G2 : WHITE, noise(i + 9) * 180, noise(i + 70) * H, 0.5, 0.5);
        if (!flash) { sun(g, d > 0 ? 40 : 140, H * 0.3, 40, RED); disc(g, PAPER, 90, H + 560, 640, H); }
        var y = H * 0.56, z = 1.5; cut(g, V, d > 0 ? X : 180 - X, y, z, flash ? INK : null, flash ? INK : PAPER, 0, d > 0); cut(g, P, d > 0 ? px2 : 180 - px2, y - 8 * (arm ? 1 : 0), z, flash ? RED : null, flash ? RED : PAPER, arm ? 0 : -0.9 * d - clock * 0.12 * d, d < 0); fx(g);
        if (arm) bar(g, flash ? INK : WHITE, d > 0 ? 180 : 0, y - 42, d > 0 ? X - 20 : 200 - X, y - 42, 5);
      });
      d = -d; K.cut(V, 'lariat', 0.9); X = 146; yield* run(0.75, function (u) { X = 152 - u * 6; });      // his arm is already out
      sfx('dash', 0.5, 1); yield* run(0.1, function (u) { X = mix(146, px2 + 40, K.eIn(u)); });
      arm = true; flash = 1; K.pose(V, 'lariat', 1); K.pose(P, 'bentback', 2); sh = 14; sfx('final_blow', 0.6, 1, { to: 'p' }); sfx('land', 0.35, 1); pop(d > 0 ? px2 + 10 : 170 - px2, H * 0.56 - 44, 90, RED); if (st.ts) K.ts(1); K.hold(0.34); yield* run(0.12); flash = 0; yield* run(0.16, function (u) { X = px2 + 40 - 14 * u; });
      yield* earth(); yield* back('side');
    }
    // Once around it. First from far away, then from as near as you are, then from far away again
    var ROOMS = [[30, 90, 0], [16, 130, 1], [44, 60, 2], [60, 50, 3], [34, 84, 4], [22, 110, 5]];
    function* earth() {
      var a = -PI / 2, path = [], marks = [], R0 = 60, cx = 90, cy = 0, s = d > 0 ? -1 : 1, q = 0, i, off = 0, hits = [], tilt = 0, near = false, next = 0;
      function globe(g) {
        var i, p, r; cy = H * 0.52; box(g, INK, 0, 0, 180, H); for (i = 0; i < 60; i++) box(g, i % 8 ? G2 : WHITE, noise(i + 9) * 180, noise(i + 70) * H, i % 11 ? 0.5 : 1, i % 11 ? 0.5 : 1); sun(g, 150, H * 0.16, 22, RED); disc(g, PAPER, cx, cy, R0, H); for (i = 0; i < 9; i++) box(g, G3, cx - 40 + noise(i) * 60, cy - 44 + i * 10, 8 + noise(i + 5) * 24, 1);
        for (i = 0; i < 6; i++) { p = i * PI / 3 + 0.4; bar(g, PAPER, cx + M.cos(p) * R0, cy + M.sin(p) * R0, cx + M.cos(p) * (R0 + 6), cy + M.sin(p) * (R0 + 6), 2); }
        for (i = 0; i < marks.length; i++) { p = marks[i]; r = M.min(11, p[1] * 40); bar(g, RED, cx + M.cos(p[0]) * (R0 - 2), cy + M.sin(p[0]) * (R0 - 2), cx + M.cos(p[0]) * (R0 + r), cy + M.sin(p[0]) * (R0 + r), 3); }
        for (i = 1; i < path.length; i++) bar(g, i > path.length - 5 ? WHITE : RED, path[i - 1][0], path[i - 1][1], path[i][0], path[i][1], i > path.length - 6 ? 3 : 1.5); fx(g);
      }
      function orbit(da, sec) { return run(sec, function (u, dt) { if (!dt) return; a += s * da * dt / sec; var b = M.abs(M.sin(a * 2.5)), r = R0 + 2 + b * 9; if (b < 0.12 && clock - q > 0.08) { q = clock; marks.push([a, 0]); sh = 5; sfx('land', 0.9, 0.7); spill(cx + M.cos(a) * R0, cy + M.sin(a) * R0, 6, PAPER, a, 60, 0); } for (var i = 0; i < marks.length; i++) marks[i][1] += dt; path.push([cx + M.cos(a) * r, cy + M.sin(a) * r]); if (path.length > 60) path.shift(); }); }
      paint(globe); sfx('whoosh_f', 0.4, 1); yield* orbit(PI * 1.1, 0.95);
      // near: the ground is a grindstone, and what you left standing in six rooms is in the way
      K.play(P, 'flung'); for (i = 0; i < 6; i++) hits.push({ x: 200 + i * 175, q: ROOMS[i], b: 0 });
      paint(function (g) {
        var gy = M.round(H * 0.6), i, k, o, x, w; box(g, WHITE, 0, 0, 180, H); sun(g, 90, H * 0.3, 52, INK);
        for (i = 0; i < 26; i++) { x = ((noise(i) * 400 - off * (1.2 + noise(i + 3))) % 400 + 400) % 400 - 100; box(g, i % 4 ? G3 : INK, s < 0 ? 180 - x - 70 : x, noise(i + 50) * H, 50 + noise(i + 8) * 60, i % 4 ? 1 : 2); }
        box(g, INK, 0, gy, 180, 3); box(g, PAPER, 0, gy + 3, 180, H - gy); for (i = 0; i < 12; i++) { x = ((noise(i + 60) * 300 - off * 2) % 300 + 300) % 300 - 60; box(g, G2, s < 0 ? 180 - x - 50 : x, gy + 10 + i * i * 1.2, 50, 1 + i / 5); }
        for (i = 0; i < 6; i++) { o = hits[i]; x = o.x - off; if (x > 230 || x < -120) continue; w = o.q[0]; if (s < 0) x = 180 - x - w; if (!o.b) house(g, o.q, x, gy); else for (k = 0; k < 14; k++) box(g, k % 4 ? INK : G2, x + (noise(k + i * 9) * w) + (noise(k) - 0.7) * o.b * 160 * (s < 0 ? -1 : 1) * -1, gy - noise(k + 30) * o.q[1] - o.b * 60 * noise(k + 4) + o.b * o.b * 190, 4 + noise(k + 2) * 14, 4 + noise(k + 6) * 16); }
        bar(g, RED, s > 0 ? 0 : 180, gy - 32, 90, gy - 26, 5); bar(g, WHITE, s > 0 ? 20 : 160, gy - 28, 90, gy - 24, 2); cut(g, P, 90, gy - 6 - M.abs(M.sin(off * 0.018)) * 22, 1.25, null, WHITE, off * 0.02 * s, s < 0); fx(g);
        big(g, 6 - next, 90, 34, next < 6 ? INK : RED, 5);
      });
      sfx('whoosh_s', 0.5, 1);
      yield* run(1.75, function (u, dt) { off += dt * 640; for (var i = 0; i < 6; i++) { if (hits[i].b) hits[i].b += dt; else if (hits[i].x - off < 100) { hits[i].b = dt || 0.01; next++; sh = 9; sfx(['glass_storm', 'clank', 'land', 'land', 'glass_storm', 'bell'][i], 0.7, 1); sfx('hit', 0.7 + i * 0.06, 1); K.hold(0.05); pop(90, H * 0.6 - 24, 60, RED); spill(90, H * 0.6 - 30, 14, INK, s > 0 ? 0 : PI, 260, 300); } } });
      paint(globe); sfx('whoosh_f', 0.7, 1); yield* orbit(PI * 1.3, 0.8);
    }
    // what stood in six rooms, as a child would cut it out of black paper: a nave, a tower, a kiln, a tent, a stage, a bare tree
    function house(g, q, x, y) {
      var w = q[0], h = q[1], k = q[2], i; if (k === 5) { bar(g, INK, x + w / 2, y, x + w / 2, y - h, 4); for (i = 0; i < 6; i++) bar(g, INK, x + w / 2, y - 30 - i * 12, x + w / 2 + (i & 1 ? 1 : -1) * (20 - i * 2), y - 46 - i * 12, 2); return; }
      if (k === 3) { for (i = 0; i < h; i += 2) box(g, i % 12 < 6 ? INK : G2, x + (h - i > w / 2 ? 0 : 0) + i * w / 2 / h, y - i - 2, w - i * w / h, 2); return; }
      box(g, INK, x, y - h, w, h); if (k === 0) { for (i = 0; i < w / 2; i += 2) box(g, INK, x + i, y - h - i * 1.4, w - i * 2, 3); disc(g, WHITE, x + w / 2, y - h + 14, 6, H); } if (k === 1) { box(g, INK, x - 3, y - h, w + 6, 5); disc(g, WHITE, x + w / 2, y - h + 18, 5, H); } if (k === 2) { box(g, RED, x + 14, y - 18, 16, 18); box(g, INK, x + 8, y - h - 30, 8, 30); } if (k === 4) { box(g, DARK, x + 4, y - h + 8, 10, h - 8); box(g, DARK, x + w - 14, y - h + 8, 10, h - 8); }
    }

    // ================================================================ 1: DOWN
    var FLOORS = [[Q.stone[1], Q.stone[4], Q.bone[2]], [Q.night[2], Q.night[4], Q.steel[4]], [Q.ember[1], Q.ember[2], Q.ember[4]], [Q.violet[1], Q.violet[3], Q.violet[4]], [Q.wood[1], Q.wood[3], Q.gold[4]], [Q.cloth[1], Q.cloth[3], Q.cloth[5]]], DEEP = 210;
    function* down(c) {
      var eye = 0, y = 0, fl = 0, turn = 0, broke = [], slam = 0, i, n = 0, fall = 0, vy = -60, light = 0, z = 1.5;
      K.play(V, 'catch', 0.3); K.go(V, P.x - d * 41, 0.08); yield 0.1; K.play(P, 'caught'); K.go(V, P.x - d * 30, 0.14); K.lift(P, -17, 0.14); sfx('clash_g', 0.5, 1); K.hold(0.1); if (K.hit.hush) K.hit.hush(0.5, 0.9); yield 0.55;
      for (i = 0; i < 5; i++) {                // left, right, left: as one beats a carpet
        K.play(V, 'hurl', 0.24); K.play(P, 'flung'); K.lift(P, -70, 0.1, K.eOut); K.go(P, V.x, 0.1); yield 0.1; K.go(P, V.x + d * (i & 1 ? -1 : 1) * 46, 0.09, K.eIn); K.lift(P, 0, 0.09, K.eIn); P.trail = 0.2; yield 0.09; P.y = 0; K.play(P, 'slam', 0.3, 1, 3); K.shake(6 + i); K.kick(0, 9, 0); K.hold(0.07); sfx('land', 0.8 - i * 0.08, 1); sfx('hit', 0.8, 0.8); if (K.hit.slabs) { K.hit.slabs(P.x, 1, 1 + i * 0.3); K.hit.slabs(P.x, -1, 1 + i * 0.3); } V.flip = P.x < V.x; yield i === 3 ? 0.3 : 0.13 - i * 0.015;
      }
      K.play(V, 'leap', 0.2, 1, 2); K.lift(V, -150, 0.24, K.eOut); K.go(V, P.x, 0.24); sfx('whoosh_f', 0.6, 1); yield 0.42; K.play(V, 'aerial', 0.1, 2, 3); K.lift(V, -10, 0.09, K.eIn); V.trail = 0.3; yield 0.09;
      sfx('final_blow', 0.7, 1); sfx('land', 0.4, 1); sfx('glass_storm', 0.5, 1); K.play(P, 'undone'); K.play(V, 'ride');
      function floorY(k) { return k * DEEP; }
      paint(function (g) {
        var k, q, y0, x, i, j, cy = H * 0.5, u;
        box(g, INK, 0, 0, 180, H);
        for (k = -1; k < 7; k++) {             // one room under the other, each in the colours it had. Their floors are as thin as paper
          y0 = cy + floorY(k) - eye; if (y0 - DEEP > H || y0 < -20 || k > 5 && k > 6) continue; q = FLOORS[clamp(k, 0, 5)];
          if (k < 0 || k === 6) { box(g, WHITE, 0, k < 0 ? 0 : y0 - DEEP + 8, 180, k < 0 ? M.max(0, y0) : DEEP * 3); if (k === 6) continue; }
          else { box(g, q[0], 0, y0 - DEEP, 180, DEEP); for (i = 0; i < 5; i++) { x = 8 + i * 38; box(g, q[1], x, y0 - DEEP + 30 + (k & 1 ? 0 : i % 2 * 24), k % 3 === 0 ? 10 : 20, k % 3 === 1 ? 36 : DEEP - 60); if (k % 3 !== 1) box(g, q[0], x + 3, y0 - DEEP + 40, 3, DEEP - 76); } box(g, q[2], 0, y0 - DEEP + 20, 180, 2); }
          u = broke[k + 1];
          if (u === undefined) box(g, k < 0 ? INK : q[2], 0, y0, 180, 8); else { j = 26 + M.min(20, u * 90); box(g, k < 0 ? INK : q[2], 0, y0, 90 - j, 8); box(g, k < 0 ? INK : q[2], 90 + j, y0, 90 - j, 8); for (i = 0; i < 12; i++) box(g, i % 3 ? q[2] : INK, 90 + (noise(i + k * 5) - 0.5) * (50 + u * 260), y0 + (noise(i + 9) - 0.6) * 150 * u + 320 * u * u, 4 + noise(i) * 10, 4 + noise(i + 3) * 7); }
        }
        k = cy + y - eye; bar(g, WHITE, 90 - 16, k - 200 * light, 90 - 16, k - 20, 1.5); bar(g, WHITE, 90 + 18, k - 160 * light, 90 + 18, k - 30, 1); bar(g, RED, 90, k - 240 * light, 90, k - 30, 2);
        cut(g, P, 90, k, z, null, INK, turn, d > 0); cut(g, V, 90 - d * 4, k + (vy + 20) * z * 0.66, z, null, INK, 0, d < 0); fx(g);
        if (fl) big(g, '-' + fl, 40, 34, 23, 5);
      });
      broke[0] = 0; sh = 12; K.hold(0.2); spill(90, H * 0.5, 20, INK, -PI / 2, 220, 400); yield* run(0.14);
      for (i = 0; i < 6; i++) {
        fall = 0.64 - i * 0.05; var y0 = y, m = i;
        K.play(V, i % 2 ? 'flurry' : 'ride');
        yield* run(fall, function (u, dt) { y = y0 + DEEP * (u * 0.5 + u * u * 0.5); light = u; eye += (y - 10 - eye) * M.min(1, dt * 12); for (var k = 0; k < broke.length; k++) broke[k] += dt; vy = m % 2 ? -46 : -40; turn = m % 2 ? M.sin(u * 12) * 0.12 : 0; if (m % 2 && M.floor(u * 5) !== n) { n = M.floor(u * 5); sfx('hit', 1 + n * 0.08, 0.9); pop(90 + (n & 1 ? 9 : -9), H * 0.5 + y - eye - 30, 26, RED); sh = 3; spill(90, H * 0.5 + y - eye - 24, 4, RED, -PI / 2, 120, 200); } });
        fl++; broke[i + 1] = 0; light = 0; K.play(P, 'slam', 0.2, 1, 2); K.play(V, 'land', 0.12); sh = 9 + i; sfx('land', 0.75 - i * 0.05, 1); sfx(['clank', 'glass_storm', 'land', 'bell', 'glass_storm', 'final_blow'][i], 0.7, 1); K.hold(0.07 + (i === 5 ? 0.14 : 0)); pop(90, H * 0.5 + y - eye, 80, 23, 0); spill(90, H * 0.5 + y - eye, 16, FLOORS[i][2], -PI / 2, 240, 420); yield* run(0.05); K.play(P, 'undone');
      }
      // Under the sixth there is no seventh. It is white, and you fall into it from above
      sfx('hunt_silence', 1, 1); K.play(P, 'float'); K.play(V, 'stand'); fl = 0; y0 = y;
      paint(function (g) { box(g, WHITE, 0, 0, 180, H); sun(g, 90, H * 0.44, 30 + light * 26, INK); fig(g, P, 90, H * 0.44 + 30 * (1 - light), 1.4 - light * 1.12, light > 0.4 ? WHITE : null, light * 2.4, d > 0); });
      light = 0; yield* run(1.25, function (u) { light = u; });
      yield* back('top');
    }

    // ================================================================ 2: OUT
    function* out(c) {
      var pz = 1, px = 90, py = 0, pt = 0, vz = 0.8, vx = 90, cracks = [], n = 0, w = 0, back0 = 0, slide = 0, smear = 0, i, dent = 0, pal = 0, over = 0;
      K.cut(V, 'kick', 0.12); K.go(V, P.x - d * 42, 0.1); yield 0.12; K.play(P, 'launch', 0.3); K.shake(5); K.hold(0.14); sfx('hit', 0.6, 1); K.blood(P.x, -24, 12, d > 0 ? 0 : PI); yield 0.1;
      px = 90; py = H * 0.6; K.play(P, 'flung'); K.play(V, 'stand');
      function hz() { return H * 0.62; }
      paint(function (g) {
        var i, k, q, a, r, x, y, gy = hz(), SX = 90, SYY = gy - 74;
        box(g, pal ? INK : WHITE, 0, 0, 180, H); disc(g, INK, SX, SYY, 50, H); if (dent) { disc(g, RED, SX, SYY, 50, H); disc(g, INK, SX, SYY, 47 - dent * 3, H); for (i = 0; i < 9; i++) { a = i * 0.7 + n; bar(g, WHITE, SX, SYY, SX + M.cos(a) * 44 * dent, SYY + M.sin(a) * 44 * dent, 1); } }
        box(g, INK, 0, gy, 180, 1); for (i = 0; i < 9; i++) { a = (i - 4) * 46; bar(g, G3, 90 + a * 0.16, gy + 2, 90 + a * 1.9, H, 1); }      // the ground runs to where the sun hangs
        if (vz < pz) fig(g, V, vx, mix(gy + 2, H * 0.5 + 66, clamp((vz - 0.2) / 2.6, 0, 1)), vz, vz < 0.5 ? (dent ? WHITE : G1) : null, 0, vx > px);
        if (smear) for (i = 0; i < 9; i++) box(g, i % 4 === 1 ? DARK : RED, px - 30 + i * 7, py - 108 + noise(i) * 22, 2 + noise(i + 4) * 5, smear * (0.6 + noise(i + 9) * 0.6));
        if (pz > 0) cut(g, P, px, py + slide, pz, over ? INK : null, pz > 0.6 ? WHITE : G1, pt, d < 0);
        if (vz >= pz) cut(g, V, vx, H * 0.5 + 70, vz, null, WHITE, 0, vx > 90);
        for (i = 0; i < cracks.length; i++) { q = cracks[i]; for (k = 0; k < q.a.length; k++) { a = q.a[k]; r = q.r * (0.6 + noise(k + i * 7) * 0.8); x = q.x + M.cos(a) * r * 0.5; y = q.y + M.sin(a) * r * 0.5; bar(g, INK, q.x, q.y, x, y, 2.5); bar(g, G2, q.x + 1, q.y + 1, x + 1, y + 1, 0.5); bar(g, INK, x, y, q.x + M.cos(a + 0.28) * r, q.y + M.sin(a + 0.28) * r, 1.5); if (k & 1) bar(g, INK, x, y, q.x + M.cos(a - 0.4) * r * 0.9, q.y + M.sin(a - 0.4) * r * 0.9, 1); } }
        fx(g);
      });
      function crack(x, y, r) { var l = [], i; for (i = 0; i < 7; i++) l.push(i * PI * 2 / 7 + noise(i + n * 11) * 0.7); cracks.push({ x: x, y: y, r: r, a: l }); }
      // towards the glass, and off it into the sun, and back: each time a little sooner
      for (i = 0; i < 4; i++) {
        var fly = [0.5, 0.26, 0.2, 0.15][i], z0 = pz, x0 = px, y1 = py, tx = 90 + (i & 1 ? 14 : -10), tur = pt, gyy = hz(); K.play(P, 'flung'); sfx('whoosh_f', 0.6 + i * 0.12, 1); dent = 0; smear = 0;
        yield* run(fly, function (u) { var e = K.eIn(u); pz = mix(z0, 2.9, e); px = mix(x0, tx, e); py = mix(y1, H * 0.5 + 62, e); pt = tur * (1 - u) + (1 - u) * 5 * (i & 1 ? -1 : 1); });
        n++; pt = 0; K.pose(P, i & 1 ? 'slamwall' : 'float', i & 1 ? 1 : 0); sh = 12 + i * 2; crack(tx, H * 0.5 + i * 12 - 14, 46 + i * 26); sfx('glass_storm', 1.2 - i * 0.18, 1); sfx('land', 0.6, 1); spill(tx, H * 0.5, 22, i < 2 ? WHITE : RED, -PI / 2, 200, 420); K.hold(0.16);
        if (!i) {                              // the first time he lets you slide down it. He is in no hurry
          vz = 0.34; vx = 90; K.play(V, 'stalk'); sfx('silence', 1, 1); var last = 0;
          yield* run(1.9, function (u) { slide = K.eIn(u) * 26; smear = slide * 1.2; vz = mix(0.34, 1.7, u * u); vx = mix(90, 46, u); if (M.floor(u * 5) > last) { last = M.floor(u * 5); sfx('hunt_step', 1, 1, { near: M.min(3, last) }); } });
        } else yield* run(0.1);
        K.play(V, 'catch', 0.16); vz = 2.6; vx = 26; yield* run(i ? 0.05 : 0.16); K.play(V, 'hurl', 0.24); sfx('whoosh_s', 0.5, 1); K.play(P, 'flung'); slide = 0; smear = 0;      // by the scruff
        var y2 = py, x2 = px; yield* run([0.42, 0.26, 0.2, 0.16][i], function (u) { var e = K.eOut(u); pz = mix(2.9, 0.2, e); px = mix(x2, 90, e); py = mix(y2, gyy - 68, e); pt = u * 9; over = u > 0.9; });
        dent = 1; over = 0; sh = 8; sfx('bell', 0.5 - i * 0.05, 1); sfx('hit', 0.6, 1); K.hold(0.1); pop(90, gyy - 74, 60, RED); vz = 0.8; vx = 70; pt = 0; yield* run([0.4, 0.16, 0.12, 0.3][i], function (u) { dent = 1 - u * 0.5; });
      }
      // the last time the glass does not hold
      z0 = pz; K.play(P, 'flung'); sfx('whoosh_f', 0.4, 1); vz = 0.3; yield* run(0.42, function (u) { var e = K.eIn(u); pz = mix(0.2, 3.4, e); px = 90; py = mix(gyy - 68, H * 0.5 + 76, e); pt = (1 - u) * 6; });
      crack(90, H * 0.45, 190); crack(50, H * 0.7, 130); sh = 18; sfx('final_blow', 0.5, 1); sfx('glass_storm', 0.5, 1); K.hold(0.3); yield* run(0.06); var SH = [], j; for (j = 0; j < 30; j++) SH.push([noise(j) * 180, noise(j + 40) * H, 14 + noise(j + 80) * 34, (noise(j + 5) - 0.5) * 160, -60 + noise(j + 6) * 120]);
      paint(function (g) { box(g, INK, 0, 0, 180, H); for (var i = 0, q, k; i < SH.length; i++) { q = SH[i]; for (k = 0; k < q[2]; k += 1) box(g, i % 5 ? WHITE : RED, q[0] + q[3] * w + k * 0.3, q[1] + q[4] * w + 420 * w * w + k, (q[2] - k) * 0.8, 1); } });
      yield* run(0.8, function (u) { w = u * 0.9; }); sfx('hunt_silence', 1, 1); yield* run(0.5); yield* back('top');
    }

    var LIST = [up, down, out];
    function* play(n, c) { yield* begin(c); yield* LIST[(n | 0) % LIST.length](c); yield* rises(c.dead); }
    return function (n, c) {                   // whatever happens in there, the picture is given back
      var it = play(n, c); return (function* () { try { yield* it; } finally { gone(); P.hidden = V.hidden = false; P.y = V.y = 0; K.ts(1); cam.hold = null; cam.zf = 0; cam.fast = 6; } })();
    };
  }
  R.Beat7 = { create: create, N: 3 };
})(globalThis.RIVAL = globalThis.RIVAL || {});
