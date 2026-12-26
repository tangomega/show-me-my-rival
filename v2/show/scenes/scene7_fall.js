// SHOW ME MY RIVAL - how the hunter ends it, when the blow that has you is a Strike: NOTHING LEFT STANDING. About 26 seconds.
// You run, up a long road, past the six you killed; none of them lifts a hand, as none of them did then. He does not run. He draws the six blades one after
// another, and each cut goes through the picture itself: what is below it falls out of the world, and behind the world there is nothing. He leaves every blade
// standing where it cut. The sixth takes the sun. Then the six lie down and are one line.
//   R.HuntEnd7.create(st) -> { fall(c), clear(), on() }      c: { m, hit(), say(), short: the blow, the last of it and what stays, about 5 seconds }, as for a beating (scene7_beat.js); for m 'G' and 'F' see scene7_fall2.js. Movement only; no dice of the game.
// The last picture stays on the stage until clear(), or until the stage is given another act: the death screen lies over it.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, hex = R.Pal.hex, INK = Q.night[0], G1 = Q.steel[0], G2 = Q.stone[4], G3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mix(a, b, u) { return a + (b - a) * u; }
  function half(x) { return M.round(x * 2) / 2; }
  function noise(i) { var x = M.sin(i * 127.1 + 11.7) * 43758.5453; return x - M.floor(x); }
  function box(g, c, x, y, w, h) { if (w <= 0 || h <= 0 || w > 179 && R.HuntSheets && R.HuntSheets.box(g, c, x, y, w, h)) return; g.fillStyle = hex[c]; g.fillRect(half(x), half(y), M.max(0.5, half(w)), M.max(0.5, half(h))); }
  function disc(g, c, x, y, r) { if (r > 12 && R.HuntSheets && R.HuntSheets.round(g, c, x, y, r)) return; g.fillStyle = hex[c]; for (var i = M.ceil(-r), w; i <= r; i++) { w = M.sqrt(M.max(0, r * r - i * i)); g.fillRect(M.round(x - w), M.round(y + i), M.round(w * 2), 1); } }
  function bar(g, c, x0, y0, x1, y1, th) { var n = M.min(700, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) / M.max(0.5, th * 0.5))), i, u; g.fillStyle = hex[c]; for (i = 0; i <= n; i++) { u = i / M.max(1, n); g.fillRect(half(mix(x0, x1, u) - th / 2), half(mix(y0, y1, u) - th / 2), th, th); } }
  var CV = [null, null], now = 0;               // the world, painted once for every cut and then only cut up: as it is, and as it was

  // The six on the road: how near (z), on which side, how he stands there, how the cut through him leans, and how he is cut down
  var WAY = [[1.24, 42, 'stand', -0.2, 'strike'], [0.98, -46, 'turnaway', 0.26, 'slash2'], [0.74, 52, 'kneel', -0.34, 'strike'], [0.55, -58, 'stand', 0.3, 'slash2'], [0.4, 66, 'turnaway', -0.16, 'strike'], [0.3, 0, 'stand', 0.1, 'iaidraw']];
  // and behind each the room he died in, out of black paper: a nave, a tower, a kiln, a tent, a stage, a bare tree
  function house(g, k, x, y, z) {
    var w = [46, 24, 44, 60, 50, 20][k] * z, h = [104, 160, 80, 90, 104, 90][k] * z, i; x -= w / 2;
    if (k === 5) { bar(g, INK, x + w / 2, y, x + w / 2, y - h, 1.5); for (i = 0; i < 5; i++) bar(g, INK, x + w / 2, y - h * (0.4 + i * 0.12), x + w / 2 + (i & 1 ? 1 : -1) * (9 - i), y - h * (0.55 + i * 0.12), 0.5); return; }
    if (k === 3) { for (i = 0; i < h; i++) box(g, i % 8 < 4 ? INK : G2, x + i * w / 2 / h, y - i - 1, w - i * w / h, 1); return; }
    box(g, INK, x, y - h, w, h);
    if (k === 0) { for (i = 0; i < w / 2; i++) box(g, INK, x + i, y - h - i * 1.5, w - i * 2, 2); disc(g, WHITE, x + w / 2, y - h + 12 * z, 7 * z); box(g, WHITE, x + w / 2 - 1, y - h + 30 * z, 2, 34 * z); }
    if (k === 1) { box(g, INK, x - 3, y - h, w + 6, 4); disc(g, WHITE, x + w / 2, y - h + 18 * z, 6 * z); box(g, INK, x + w / 2 - 0.5, y - h - 10, 1, 10); }
    if (k === 2) { box(g, INK, x + 6 * z, y - h - 30 * z, 9 * z, 30 * z); box(g, RED, x + w * 0.4, y - 20 * z, 16 * z, 20 * z); }
    if (k === 4) { box(g, INK, x - 4 * z, y - h, w + 8 * z, 6 * z); box(g, WHITE, x + 10 * z, y - h + 14 * z, w - 20 * z, 40 * z); box(g, DARK, x + 10 * z, y - h + 14 * z, 7 * z, 40 * z); box(g, DARK, x + w - 17 * z, y - h + 14 * z, 7 * z, 40 * z); }
  }

  function create(st) {
    var K = st.kit, P = st.p, V = st.r, cam = K.cam, sfx = K.sfx, H = 330, clock = 0, sh = 0, on = false, api = {}, S = null, other = null, setAct = st.setAct;

    function* run(sec, fn) { var t = 0; while (t < sec) { if (fn) fn(t / sec, 1 / 60); clock += 1 / 60; sh *= 0.88; if (sh < 0.4) sh = 0; yield 1 / 60; t += 1 / 60; } if (fn) fn(1, 0); }
    function fig(g, a, x, y, z, col, turn, flip) {
      var f = a.flip; if (flip !== undefined) a.flip = flip; g.save(); g.translate(half(x), half(y)); g.scale(z, z); if (turn) { g.translate(0, -24); g.rotate(turn); g.translate(0, 24); }
      R.Art.live7(g, a, 0, 0, st.clock, col === undefined || col === null ? 0 : 1, col); g.restore(); a.flip = f;
    }
    function cut(g, a, x, y, z, col, line, turn, flip) { for (var i = 0; i < 4; i++) fig(g, a, x + ((i === 0) - (i === 1)) * 0.5, y + ((i === 2) - (i === 3)) * 0.5, z, line, turn, flip); fig(g, a, x, y, z, col, turn, flip); }
    function paint(fn) { if (R.HuntSheets) R.HuntSheets.shot(); st.wild = function (g, h) { H = h; g.save(); g.imageSmoothingEnabled = false; if (sh) g.translate(M.round((noise(clock * 71) - 0.5) * 2 * sh), M.round((noise(clock * 53 + 9) - 0.5) * 2 * sh)); fn(g, h); g.restore(); return true; }; }

    // ---------------------------------------------------------------- the road
    function hz() { return M.round(H * 0.29); }
    function at(z) { return hz() + z * H * 0.42; }                      // how low in the picture somebody stands who is so near
    function edge(k, x) { var q = WAY[k]; return at(q[0]) - (q[2] === 'kneel' ? 17 : 27) * q[0] + q[3] * (x - 90 - q[1] * q[0]); }      // the cut through him, from one side of the picture to the other
    function world(from) {                                               // everything that is still there, on a page of its own
      var g, i, k, q, x, y, z, a, hy = hz(), cv;
      if (typeof document === 'undefined') return;
      now ^= 1; cv = CV[now]; if (!cv) cv = CV[now] = document.createElement('canvas'); if (cv.width !== 360 || cv.height !== H * 2) { cv.width = 360; cv.height = H * 2; }
      g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
      box(g, WHITE, 0, 0, 180, H); disc(g, INK, 90, hy - 14, 50);
      for (i = 0; i < 30; i++) { if (i * 7 % 6 < from) continue; k = noise(i + 3) * 26 + (noise(i + 60) > 0.8 ? 26 : 0); x = i * 6.4 - 6; if (M.abs(x - 87) < 24) k *= 0.25; box(g, i % 3 ? INK : G2, x, hy - k, 4 + noise(i + 20) * 7, k + 1); }
      if (R.HuntSheets) { R.HuntSheets.strip(g, 'pitch', 0, hy); R.HuntSheets.road(g, hy, H, 40, 128); } else box(g, PAPER, 0, hy, 180, H - hy); box(g, INK, 0, hy, 180, 1);
      for (i = 0; i < 2; i++) bar(g, G3, 90 + (i ? 3 : -3), hy + 2, 90 + (i ? 1 : -1) * 118, H, 1);        // the road
      for (i = 0; i < 26; i++) { a = noise(i + 300); a *= a; y = hy + 5 + a * (H - hy); x = noise(i + 330) * 190 - 10; box(g, G3, x, y, 4 + 50 * a, a > 0.4 ? 1 : 0.5); }
      for (k = 5; k >= from; k--) {                                       // the far ones first
        q = WAY[k]; z = q[0]; x = 90 + q[1] * z; y = at(z); house(g, k, k === 5 ? 118 : x + (q[1] > 0 ? 34 : -34) * z, y - 3 * z, z * (k === 5 ? 1.2 : 1)); box(g, INK, x - 13 * z, y, 26 * z, 1);
        S.x = S.px = 0; S.y = 0; K.pose(S, q[2], q[2] === 'turnaway' ? 3 : 1); cut(g, S, x, y, z, null, WHITE, 0, q[1] <= 0);
      }
    }

    // how many of his six are not in his back after n of these cuts: some you have pulled out already
    function left(n) { var o = R.HuntMoves && R.HuntMoves.opts, b = o ? o.shed || 0 : 0; return M.min(6, M.round(b + (6 - b) * n / 6)); }
    var falls = [], n = 0, ux = 0, line = null, blades = [], him = null, you = null, red = 0, flash = 0;
    // the picture as it is: what is above the last cut stands, and what was under it is on its way down
    function shards(g) {
      var x, k, f, a, b, j, t, dx, dy, s = 4, c, cv = CV[now]; if (!cv) return;
      for (x = 0; x < 180; x += s) {
        b = n > 6 ? 0 : n ? clamp(half(edge(n - 1, x + 2)), 0, H) : H; if (b > 0) g.drawImage(cv, x * 2, 0, s * 2, b * 2, x + ux, 0, s, b);
      }
      for (x = 0; x < 180; x += s) {      // the falling ones after all that stands: they lie over it
        for (k = 0; k < falls.length; k++) {
          f = falls[k]; if (f.t > 1.7) continue; c = CV[f.cv]; a = f.top ? 0 : f.k < 6 ? clamp(half(edge(f.k, x + 2)), 0, H) : 0; if (f.top) { if (M.abs(x + 2 - f.x) > f.w) continue; b = clamp(half(edge(f.k, x + 2)), 0, H); a = M.max(0, b - f.h); } else b = f.k === 6 ? clamp(half(edge(5, x + 2)), 0, H) : f.k ? clamp(half(edge(f.k - 1, x + 2)), 0, H) : H; if (b <= a) continue;
          j = M.floor((x + f.k * 9) / 28); t = M.max(0, f.t - f.wait - noise(j + f.k * 7) * 0.22); dx = (n > 6 && f.k > 4 ? x < 90 ? -15 : 15 : f.dx) * K.eOut(M.min(1, f.t / 0.22)) + (noise(j + 40 + f.k) - 0.5) * 60 * t; dy = f.dy * K.eOut(M.min(1, f.t / 0.22)) + 620 * t * t;
          if (a + dy < H) g.drawImage(c, x * 2, a * 2, s * 2, (b - a) * 2, half(x + dx), half(a + dy), s, b - a);
        }
      }
    }
    function sword(g, x, y, z, u) { var l = 46 * z * u; box(g, WHITE, x - M.max(0.5, z), y - l, M.max(1, 2 * z), l); box(g, WHITE, x - 5 * z, y - l - 1.5 * z, 10 * z, M.max(1, 2 * z)); box(g, RED, x - M.max(0.5, z), y - l - 11 * z, M.max(1, 2 * z), 10 * z); }
    var eyeK = 0;      // how near the eye is to the last two of you (0 to 1)
    function road(g) {
      var i, b, k = 1 + 1.5 * eyeK; box(g, flash ? RED : INK, 0, 0, 180, H); if (eyeK > 0) { g.translate(M.round(90 - 74 * k), M.round(H * mix(0, 0.62, eyeK) - (at(0.33) * k) * eyeK)); g.scale(k, k); } if (n > 6 && falls[falls.length - 1].t < 0.75) box(g, RED, 74, 0, 32, edge(5, 90)); if (!flash) shards(g); else if (n < 6) fig(g, S, 90 + WAY[n][1] * WAY[n][0], at(WAY[n][0]), WAY[n][0], WHITE, 0, WAY[n][1] <= 0);
      for (i = 0; i < blades.length; i++) { b = blades[i]; if (b.t > 0) sword(g, b.x, b.y, b.z, K.eOut(M.min(1, b.t * 5))); }
      if (you && !(him && him.z < you.z)) man(g);
      if (him) cut(g, V, him.x, him.y, him.z, flash ? INK : null, flash ? INK : n ? PAPER : WHITE, 0, him.f);
      if (you && him && him.z < you.z) man(g);
      if (line) { b = line; i = b.w; if (i > 0) { if (!flash) bar(g, RED, 0, edge(b.k, 0) + 2, 180, edge(b.k, 180) + 2, i + 1); bar(g, WHITE, 0, edge(b.k, 0), 180, edge(b.k, 180), i); if (b.k === 5) { if (!flash) box(g, RED, 90 + i / 2, 0, 1.5, H); box(g, WHITE, 90 - i / 2, 0, i, H); } /* the last one is two: it goes through the sun as well */ } }
      if (red > 0) eye(g);
    }
    function man(g) { cut(g, P, you.x, you.y, you.z, you.z < 0.5 ? INK : null, WHITE, 0, you.f); }
    // close: his face, and a hilt that comes up out of his back. A slit of red across the picture
    var lift = 0, look = 0;
    function eye(g) {
      var h = 96 * red, y = M.round(H * 0.56), z = 3.4, x, b; if (h < 1) return; g.save(); g.beginPath(); g.rect(0, M.round(y - h / 2), 180, M.round(h)); g.clip(); box(g, RED, 0, y - 60, 180, 120);
      disc(g, INK, 150, y, 40); cut(g, V, 100 + look * 9, y + 192, z, null, PAPER, 0, false);
      if (lift > 0) { x = 34 + lift * 26; b = y + 70 - lift * 128; bar(g, INK, x - 34, b + 150, x, b, 13); bar(g, WHITE, x - 34, b + 150, x, b, 7); bar(g, G3, x - 32, b + 150, x + 2, b, 1.5); bar(g, INK, x - 13, b - 4, x + 13, b + 4, 9); bar(g, WHITE, x - 11, b - 3, x + 11, b + 3, 4); }
      g.restore(); box(g, INK, 0, y - h / 2 - 2, 180, 2); box(g, INK, 0, y + h / 2, 180, 2);
    }
    function age(dt) { for (var i = 0; i < falls.length; i++) falls[i].t += dt; for (i = 0; i < blades.length; i++) blades[i].t += dt; }

    // where you run, from the blow to the foot of the sun: u 0..1
    function flee(u) { var z = mix(1.34, 0.3, 1 - M.pow(1 - u, 1.5)), s = M.sin(u * 15 + 0.4); you.f = M.cos(u * 15 + 0.4) < 0; you.z = z; you.x = 90 + s * 13 * z; you.y = at(z); }
    var gone = 0, foot = 0;
    function runs(dt, v) { gone = M.min(1, gone + dt * v); flee(gone); foot += dt; if (foot > 0.16) { foot = 0; sfx('step', 1.15 + noise(clock) * 0.2, 0.75 * (1 - gone * 0.75)); } }
    function* stride(k, sec) {                 // he goes to where the last one stood
      var a = [him.x, him.z], q = WAY[k], s = 0; K.play(V, 'stalk', 0.05); him.f = q[1] > 0;
      yield* run(sec, function (u, dt) { age(dt); runs(dt, 0.1); him.z = mix(a[1], q[0] * 1.12, u); him.x = mix(a[0], 90 + q[1] * 0.62 * q[0], u); him.y = at(him.z); if (M.floor(u * 2) >= s && u < 1) { s++; sfx('hunt_step', 1, 1, { near: M.max(1, 3 - k * 0.4), pan: 0 }); } });
    }
    // one cut: he, the line through all there is, a moment in which nobody has noticed, and then it slides
    function* sever(k, lead, still, after) {
      var q = WAY[k]; him.f = q[1] < 0; K.cut(V, q[4], lead); R.Art.shed8 = left(k + 1); yield* run(lead, function (u, dt) { age(dt); runs(dt, 0.03); });
      K.pose(S, q[2], q[2] === 'turnaway' ? 3 : 1); flash = 1; line = { k: k, w: 6 }; blades.push({ x: 90 + q[1] * q[0], y: at(q[0]), z: q[0], t: -still - 0.15 }); sh = 3; sfx('screen_cut', 1.12 - k * 0.07, 1); sfx('cut_big', 0.9 - k * 0.04, 0.8); K.hold(still > 0.2 ? 0.14 : 0.07); yield* run(0.04); flash = 0;
      yield* run(still, function (u, dt) { age(dt); runs(dt, 0.02); line.w = 5 - 4 * K.eOut(u); });
      var was = now; world(k + 1); falls.push({ k: k, cv: was, top: 1, x: 90 + (q[1] + (q[1] > 0 ? 28 : -28)) * q[0], w: 40 * q[0], h: 175 * q[0], t: 0, dx: q[3] < 0 ? 9 : -9, dy: -3, wait: after > 1 ? 0.6 : 0.2 }); falls.push({ k: k, cv: was, t: 0, dx: q[3] < 0 ? -13 : 13, dy: 7, wait: after > 1 ? 0.42 : 0.12 }); ux += q[3] < 0 ? 5 : -5; n = k + 1; line = null; sh = 8 + k; sfx('land', 0.6 - k * 0.04, 1); sfx(['glass_storm', 'bell', 'clank', 'glass_storm', 'thunder', 'final_blow'][k], 0.62, 1); K.hold(0.05);
      yield* run(after, function (u, dt) { age(dt); runs(dt, 0.035); });
    }

    // the move you lost to, on the stage as it stands
    function* caught(c, clip, D, hurt) {
      var x, d = V.x < P.x ? 1 : -1;
      K.reset(); st.wild = function (g, h) { H = h; return false; }; st.top = 'r'; K.col(19); K.face(P); K.face(V); cam.fast = 9; x = clamp(P.x, 40, 140);
      K.play(P, 'guard', 0.12, 0, 1); K.play(V, 'dash', 0.1); K.go(P, x, 0.12, K.eIO); K.go(V, x - d * D, 0.15, K.eIn); V.trail = 0.2; sfx('dash', 0.8, 1); yield 0.15;
      cam.hold = x - d * 16; cam.zf = 1.5; K.cut(V, clip, 0.08); yield 0.08; c.hit(); K.play(P, hurt, 0.3, 0, 1); P.white = 30; K.blood(P.x, -26, 14, d > 0 ? -0.4 : PI + 0.4); K.spark(P.x, -26, 10, d > 0 ? 0 : PI, 1.6, 220, 23, 19); K.shake(6); K.hold(0.24); yield 0.24; if (c.say) c.say(); yield 0.1;
      K.play(P, 'flung'); P.flip = d > 0; P.trail = 0.3; K.hop(P, P.x + d * 48, 30, 0.34); sfx('whoosh_f', 0.7, 0.8); cam.hold = x + d * 6; K.spark(x, -26, 8, d > 0 ? -0.4 : PI + 0.4, 0.8, 260, 23, 19); yield 0.34;      // and you leave his blade
      V.trail = P.trail = 0; P.white = 0; K.halt(P); K.halt(V); P.y = V.y = 0;
    }

    function* play(c) {
      var i, u0, w = 0, x, x1, part = 0, turn = 0;
      yield* caught(c, 'strike', 40, 'hit');

      // 1. You run. It is quiet, and he lets you
      n = 0; ux = 0; falls = []; blades = []; line = null; red = lift = look = flash = eyeK = 0; gone = foot = 0; clock = 0; R.Art.shed8 = left(0); V.trail = P.trail = 0; P.white = 0; K.halt(P); K.halt(V); P.y = V.y = 0;
      him = { x: 34, z: 1.6, y: at(1.6), f: false }; you = { x: 0, y: 0, z: 1, f: false }; flee(0); if (!c.short) world(0); paint(road); sfx('hunt_silence', 1, 1); u0 = 0;
      if (!c.short) { K.play(V, 'stand', 0.05); K.play(P, 'crouchland', 0.6, 2, 4); yield* run(0.8); sfx('hunt_breath', 1, 1, { left: 0.2 }); K.play(P, 'sprint'); }
      if (c.short) {                                                     // seen before: the last cut only. The five are down, and he is behind you
        for (i = 0; i < 5; i++) blades.push({ x: 90 + WAY[i][1] * WAY[i][0], y: at(WAY[i][0]), z: WAY[i][0], t: 1 }); n = 5; world(5); R.Art.shed8 = left(5); him.x = 90 + WAY[4][1] * 0.4; him.z = 0.44; him.y = at(0.44); him.f = true;
      } else {
      yield* run(2.8, function (u, dt) { runs(dt, 0.17); if (u > 0.55 && !u0) { u0 = 1; sfx('hunt_breath', 1, 0.7, { left: 0.4 }); } });
      // 2. The first blade
      sfx('draw', 0.6, 1); yield* run(0.14, function (u, dt) { red = u; runs(dt, 0.05); }); yield* run(1.15, function (u) { lift = u < 0.35 ? 0 : K.eIO((u - 0.35) / 0.65); look = u; }); yield* run(0.1, function (u) { red = 1 - u; }); red = 0;
      yield* sever(0, 0.4, 0.65, 1.25);
      // 3. In no hurry
      yield* stride(0, 0.75); yield* sever(1, 0.26, 0.35, 0.6);
      // 4. and then as fast as they fell
      yield* stride(1, 0.26); yield* sever(2, 0.12, 0.1, 0.2); yield* stride(2, 0.2); yield* sever(3, 0.1, 0.08, 0.16); yield* stride(3, 0.18); yield* sever(4, 0.1, 0.08, 0.5);
      }
      // 5. There is a strip of world left, and the sun. You stand before the last of them. He does not lift a hand either
      gone = 1; flee(1); you.x = 74; you.f = false; K.play(P, 'stand', 0.2); K.play(V, 'stand', 0.1);
      if (c.short) { eyeK = 1; yield* run(0.2); } else yield* run(0.5, function (u, dt) { age(dt); eyeK = K.eIO(u); }); sfx('hunt_heart', 1, 0.8, { rate: 0.2 }); K.play(V, 'stalk', 0.05); x = him.x; x1 = him.z; i = 0;
      yield* run(c.short ? 0.5 : 1.0, function (u, dt) { age(dt); him.z = mix(x1, 0.36, u); him.y = at(him.z); him.x = mix(x, 50, u); if (u > i * 0.45 && i < 3) { i++; sfx('hunt_step', 0.9, 1, { near: 2 }); } });
      you.f = true; K.cut(V, 'iaidraw', c.short ? 0.25 : 0.5); sfx('draw', 0.45, 1); R.Art.shed8 = 6; yield* run(c.short ? 0.25 : 0.5, function (u, dt) { age(dt); });
      K.pose(S, 'stand', 1); flash = 1; line = { k: 5, w: 7 }; sfx('screen_cut', 0.6, 1); sfx('final_blow', 0.7, 1); K.hold(0.3); blades.push({ x: 90, y: at(0.3), z: 0.3, t: -1 }); yield* run(0.05); flash = 0; sh = 5; yield* run(c.short ? 0.3 : 0.7, function (u, dt) { age(dt); line.w = 5 - 4.5 * K.eOut(u); });
      line = null; falls.push({ k: 5, cv: now, t: 0, dx: 12, dy: 6, wait: 0.2 }); falls.push({ k: 6, cv: now, t: 0, dx: -12, dy: 0, wait: 0.35 }); n = 7; sh = 14; sfx('glass_storm', 0.45, 1); sfx('land', 0.35, 1); sfx('bell', 0.4, 0.8);
      yield* run(0.95, function (u, dt) { age(dt); if (u > 0.45) him = null; }); you = null;      // the world goes, and he with it. You are what is left standing in the picture

      // 6. You, near, and round you what he used. They lie down, one upon the other, and the line they make goes through you
      K.play(P, 'stand', 0.1); var Z = 3, cy = M.round(H * 0.5), fy = cy + 42, rise = 0;
      function edge7(g, c) { box(g, c, 0, cy, 180, 2); }
      paint(function (g) {
        var k, a, X, r, l; box(g, INK, 0, 0, 180, H); for (k = 0; k < 6; k++) { r = K.eIO(clamp(w * 1.7 - k * 0.14, 0, 1)); if (r > 0.98) edge7(g, WHITE); }
        cut(g, P, 90, fy, Z, null, PAPER, 0, turn > 0);
        for (k = 0; k < 6; k++) { r = K.eIO(clamp(w * 1.7 - k * 0.14, 0, 1)); a = -PI / 2 * (1 - r) * (k & 1 ? 1 : -1); X = mix(k < 3 ? 8 + k * 20 : 132 + (k - 3) * 20, 90, r); l = mix(74 + noise(k) * 22, 100, r); if (rise > k * 0.12 && (r > 0 || k < 6)) bar(g, r > 0.98 ? WHITE : PAPER, X - M.cos(a) * l, cy - M.sin(a) * l, X + M.cos(a) * l, cy + M.sin(a) * l, mix(3.5, 2, r)); }
      });
      if (c.short) rise = 1; else for (i = 0; i < 6; i++) { yield* run(0.1, function () { rise = i * 0.12 + 0.13; }); sfx('clank', 0.7 + i * 0.08, 0.5); }
      sfx('hunt_breath', 1, 1, { left: 0 }); yield* run(c.short ? 0.12 : 0.25); turn = 1; yield* run(c.short ? 0.15 : 0.35); sfx('whoosh_s', 0.4, 0.8); yield* run(c.short ? 0.3 : 0.5, function (u) { w = u; });
      // One line, and you in it. No sound at all
      sfx('hunt_silence', 1, 1); yield* run(c.short ? 0.2 : 0.5);
      // 7. Then you are what the world was: the upper half slides, and then all of it
      paint(function (g) {
        var k, o, a, n7 = 13, h7 = 12; box(g, INK, 0, 0, 180, H); box(g, WHITE, 0, cy, 180, 2);
        for (k = 0; k < n7; k++) { a = fy - 156 + k * h7; o = (a < cy ? -1 : 1) * 14 * K.eOut(M.min(1, part * 4)) + (noise(k + 3) - 0.5) * 420 * M.pow(M.max(0, part - 0.5), 2) * 3; g.save(); g.beginPath(); g.rect(0, a, 180, h7 * (1 - clamp((part - 0.7) * 1.4, 0, 1))); g.clip(); cut(g, P, 90 + o, fy, Z, part < 0.06 ? WHITE : null, part < 0.06 ? WHITE : PAPER, 0, true); g.restore(); }
      });
      sfx('string', 0.5, 0.5); sfx('cut_big', 0.8, 0.8); sh = 5; yield* run(c.short ? 0.6 : 0.95, function (u) { part = u * 0.92 + 0.001; });
      // 8. What stays: he, from behind, with one sword on his back. It is yours
      K.play(V, 'turnaway', 0.05); K.pose(V, 'turnaway', 3); sfx('hunt_step', 0.8, 1, { near: 2 });
      paint(function (g) { var y = M.round(H * 0.7), q = 1.65; box(g, INK, 0, 0, 180, H); box(g, WHITE, 0, y, 180, 2); cut(g, V, 90, y, 1.6 * q, null, PAPER, 0, false); bar(g, INK, 90 - 11 * q, y - 40 * q, 90 + 10 * q, y - 90 * q, 11); bar(g, WHITE, 90 - 10 * q, y - 41 * q, 90 + 7 * q, y - 78 * q, 5); bar(g, WHITE, 90, y - 81 * q, 90 + 14 * q, y - 75 * q, 3); bar(g, RED, 90 + 8 * q, y - 81 * q, 90 + 13 * q, y - 92 * q, 5); });
      yield* run(c.short ? 1 : 1.9);
    }

    api.on = function () { return on; };
    api.clear = function () { if (!on) return; on = false; st.wild = null; R.Art.shed8 = left(0); };
    api.fall = function* (c) { if (!S) { S = K.actor(R.Art.body7('r1', 'rival'), 0, true); S.hidden = false; }      // the six dead share one body
                      // broken off, the picture is given back; played out, the last one stays
      var ok = false; on = true;
      if (!other && R.HuntEnd7.more) other = R.HuntEnd7.more(st, { run: run, fig: fig, cut: cut, paint: paint, caught: caught, quake: function (n) { sh = n; } }); sh = clock = 0; R.Art.shed8 = left(0);
      try { yield* (other && other[c.m] || play)(c); ok = true; } finally {
        if (!ok) api.clear(); sh = 0; him = you = line = null; K.ts(1); K.halt(P); K.halt(V); P.hidden = V.hidden = false; P.y = V.y = 0; P.white = 0; K.pose(P, 'slam', 4); cam.hold = null; cam.zf = 0; cam.fast = 6;
      }
    };
    st.setAct = function () { api.clear(); return setAct.apply(st, arguments); };
    return api;
  }
  R.HuntEnd7 = { create: create, pen: { clamp: clamp, mix: mix, half: half, noise: noise, box: box, disc: disc, bar: bar } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
