// SHOW ME MY RIVAL - the hunt, when he has thrown his sword away: two things he does with his hands. He is quite serious about both.
//   R.Beat7.more[5]  SUPLEX, about 15 seconds (short: 5): from behind, over his head, through the ground, past what sleeps in the middle of the earth, out of the sky on the other
//                    side, where he stands with his arms open; and back the same way. Then he climbs a steeple, stands there too long, and comes down with the elbow first.
//                    Called as every beating: st.beat(5, c). With c.pin it ends on the stage with you on your back and him over you, and nobody gets up: THE PIN takes over from there.
//   R.Pin7.create(st).play(c) -> true (you are out) | false      c: { asked(): a new tap has come in, kick(): once, when the press counts, dead: three ends the fight, breath: how long the breath is, line: false for no line of rules }
//                    ONE 0.9 s, TWO 0.7 s, and from the moment it stands a held breath of c.breath (0.75) s, THREE. One press, and only in that breath. By the clock of the engine, at any frame rate.
//                    Never inside st.quick: a tap is the answer here, not a wish to skip. R.Pin7.taps(S) makes an asked() out of a scene's S.tapped (the keyboard sets it, too).
// Pictures as in scene7_beat.js: a page, ink and one red. They are drawn as if he came from the left; otherwise the page is turned round.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, hex = R.Pal.hex, INK = Q.night[0], G1 = Q.steel[0], G2 = Q.stone[4], G3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2], BODY = 'k8b';
  var U = R.HuntEnd7 && R.HuntEnd7.pen; if (!U || !R.Beat7) return;      // the brushes of scene7_fall.js
  function SH() { return R.HuntSheets || null; }
  function dust(g, i, x, y, r) { if (SH()) SH().puff(g, i, x, y, r, i % 3); else disc(g, i % 3 ? i % 3 > 1 ? G3 : PAPER : G2, x, y, r); }
  var clamp = U.clamp, mix = U.mix, half = U.half, noise = U.noise, box = U.box, bar = U.bar, disc = U.disc;

  // ---------------------------------------------------------------- the means both have
  function means(st) {
    var K = st.kit, A = { H: 330, d: 1, clock: 0, sh: 0, flash: 0 }, pops = [], bits = [];
    function tick(dt) {
      var i, b; A.clock += dt; A.sh *= M.max(0, 1 - 7 * dt); if (A.sh < 0.4) A.sh = 0; A.flash = M.max(0, A.flash - dt);
      for (i = pops.length - 1; i >= 0; i--) if ((pops[i].t += dt) > 0.18) pops.splice(i, 1);
      for (i = bits.length - 1; i >= 0; i--) { b = bits[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.g * dt; if ((b.life -= dt) < 0) bits.splice(i, 1); }
    }
    A.run = function* (sec, fn) { var t = 0, dt = 1 / 60; while (t < sec) { if (fn) fn(t / sec, dt); tick(dt); yield dt; t += dt; } if (fn) fn(1, 0); };
    A.pop = function (x, y, r, c) { pops.push({ x: x, y: y, r: r, c: c, ang: noise(A.clock * 60) * PI, t: 0 }); };
    A.spill = function (x, y, n, c, dir, spd, g) { for (var i = 0, a, v; i < n && bits.length < 150; i++) { a = dir + (noise(A.clock * 91 + i) - 0.5) * 1.7; v = spd * (0.4 + noise(A.clock * 37 + i * 3) * 0.9); bits.push({ x: x, y: y, vx: M.cos(a) * v, vy: M.sin(a) * v, g: g === undefined ? 300 : g, c: c, s: 1 + i % 4, life: 0.4 + noise(i + A.clock) * 0.5 }); } };
    A.fx = function (g) {
      var i, k, b, u, r, a;
      for (i = 0; i < pops.length; i++) { b = pops[i]; u = b.t / 0.18; r = b.r * (0.5 + 0.7 * u); if (SH() && A.spikes) { A.spikes(g, b, u, r * 0.7); continue; } for (k = 0; k < 8; k++) { a = b.ang + k * PI / 4; bar(g, k & 1 ? b.c : WHITE, b.x + M.cos(a) * r * u, b.y + M.sin(a) * r * u, b.x + M.cos(a) * r * (k & 1 ? 1 : 0.7), b.y + M.sin(a) * r * (k & 1 ? 1 : 0.7), M.max(0.5, M.round(b.r / 12 * (1 - u)))); } }
      for (i = 0; i < bits.length; i++) { b = bits[i]; if (SH() && b.s > 3 && b.c === INK) SH().chunk(g, i, b.x, b.y); else box(g, b.c, b.x, b.y, b.s, b.s); }
    };
    A.tick = tick; A.wipe = function () { pops.length = bits.length = 0; };
    // a body by its middle, at any size, turned about it. With a line of the other colour round it
    A.man = function (g, a, x, y, z, turn, flip, line, col) {
      var p = a === st.p ? 15 : 24, f = a.flip, i; a.flip = !!flip;
      if (SH() && line !== undefined && line !== INK && col !== WHITE) for (i = -1; i < 2; i += 2) { g.save(); g.translate(half(x + 2 * i), half(y + 1.5 * i)); if (turn) g.rotate(turn); g.scale(z, z); R.Art.live7(g, a, 0, p, st.clock, 1, INK); g.restore(); }      // ink outside the line: two bodies stay two
      for (i = line === undefined ? 4 : 0; i < 5; i++) { g.save(); g.translate(half(x + (i === 0) - (i === 1)), half(y + (i === 2) - (i === 3))); if (turn) g.rotate(turn); g.scale(z, z); R.Art.live7(g, a, 0, p, st.clock, i < 4 || col !== undefined && col !== null ? 1 : 0, i < 4 ? line : col); g.restore(); }
      a.flip = f;
    };
    // over: what is not turned round with the page (letters)
    A.paint = function (fn, over) {
      if (R.HuntSheets) R.HuntSheets.shot();
      st.wild = function (g, h) {
        var q = A.sh; A.H = h; g.save(); g.imageSmoothingEnabled = false; if (q) g.translate(M.round((noise(A.clock * 71) - 0.5) * 2 * q), M.round((noise(A.clock * 53 + 9) - 0.5) * 2 * q));
        if (A.d < 0) { g.save(); g.translate(180, 0); g.scale(-1, 1); fn(g, h); g.restore(); } else fn(g, h); if (over) over(g, h); g.restore(); return true;
      };
    };
    A.hit = function (sh, hold, a, pa, b, pb) { A.sh = sh; if (a) K.sfx(a, pa, 1); if (b) K.sfx(b, pb, 1); if (hold) K.hold(hold); if (R.Engine.buzz) R.Engine.buzz(sh > 11 ? [60, 30, 90] : 30); };
    // where they are when the page is taken away: you on your back, he at your feet, looking down
    A.stage = function (px, vx, clip) {
      var P = st.p, V = st.r, s = A.d; st.wild = null; A.wipe(); A.sh = 0; K.reset(); K.halt(P); K.halt(V); P.y = V.y = 0; P.white = V.white = P.hurt = V.hurt = P.trail = V.trail = 0; P.hidden = V.hidden = false;
      P.x = P.px = 90 + s * px; V.x = V.px = 90 + s * vx; P.flip = s < 0; V.flip = V.x > P.x; K.pose(P, clip || 'slam', 4); K.play(V, 'stand', 0.05); st.top = 'r';
    };
    return A;
  }
  // the town with its steeple, on this side of the world or on the other (inv), where all is black that is white here
  function town(g, H, gy, inv, open, mid) {      // mid: where the hole is
    var a = inv ? WHITE : INK, b = inv ? INK : WHITE, i, x, w, h; mid = mid || 90; box(g, b, 0, 0, 180, H); if (SH()) { if (!inv) SH().tile(g, 'smoke', 20, 70); disc(g, RED, 62, gy - 104, inv ? 44 : 36); SH().strip(g, 'far', inv ? 200 : 40, gy + 3); } else disc(g, inv ? RED : INK, 62, gy - 104, 44);
    for (i = 0; i < 15; i++) { x = i * 13 - 6; w = 9 + noise(i + 4) * 9; h = 8 + noise(i + 30) * 30; box(g, i % 3 ? a : G2, x, gy - h, w, h); if (i % 3 && h > 14) box(g, b, x + 4, gy - h + 5, 2, 4); }
    for (i = 0; i < 74; i++) box(g, a, 152 - i / 9, gy - 178 + i, M.max(1, i / 4.5), 1); box(g, a, 144, gy - 104, 17, 104); box(g, b, 150, gy - 92, 5, 12); box(g, b, 151, gy - 56, 2, 8); box(g, a, 150, gy - 184, 5, 1); box(g, a, 152, gy - 188, 1, 12);
    box(g, inv ? G1 : PAPER, 0, gy, 180, H - gy); box(g, a, 0, gy, 180, 3); if (!SH()) for (i = 0; i < 16; i++) box(g, inv ? INK : G3, noise(i + 60) * 200 - 30, gy + 10 + i * i * 0.6, 20 + i * 3, i > 9 ? 2 : 1);
    if (open > 0) for (i = -1; i < 2; i += 2) for (x = 0; x < 9; x++) { w = 6 + noise(x + i) * 12; h = open * (28 - x * 2.6); bar(g, a, mid + i * (13 + x * 6) * open, gy + 2, mid + i * (20 + x * 9) * open, gy + 2 - h, w * 0.6); }      // slabs stand up round the hole
    if (open > 0) box(g, a, mid - 16 * open, gy, 32 * open, H - gy);
  }

  // ================================================================ SUPLEX
  var LAY = [230, 230, 260, 230, 260, 640, 260, 230, 260, 230, 230], KIND = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0], TOP = [0], n0; for (n0 = 0; n0 < 11; n0++) TOP.push(TOP[n0] + LAY[n0]);
  function layer(g, k, y, h, s, open, look) {      // one storey of the earth, from y down, h high. s: which one, for its stones
    var i, a, b, r, x; if (SH() && k < 5) { SH().fill(g, ['soil', 'land', 'soil', 'sea', 'cellar5'][k], s * 13, y, [0, 0, 0, 0, 1][k]); g.fillRect(-12, M.round(y), 204, M.ceil(h + 1)); if (k === 1 || k === 2) { SH().fill(g, 'veil', s * 13, y); g.fillRect(-12, M.round(y), 204, M.ceil(h + 1)); } } else if (!SH()) box(g, [PAPER, G2, G1, INK, RED, INK][k], 0, y, 180, h + 1);
    if (k === 0) { for (i = 0; i < 15; i++) bar(g, INK, noise(i + s) * 180, y + noise(i + 9) * h * 0.4, noise(i + s) * 180 + (noise(i + 5) - 0.5) * 60, y + noise(i + 9) * h * 0.4 + 60, i % 3 + 1); for (i = 0; i < 4; i++) { a = 8 + i * 45; b = y + h * (0.42 + noise(i + s) * 0.35); box(g, INK, a, b, 36, 13); box(g, WHITE, a + 3, b + 3, 30, 7); disc(g, INK, a + 8, b + 6, 2.5); box(g, INK, a + 11, b + 6, 18, 1.5); } }      // roots, and who lies between them
    if (k === 1) for (i = 0; i < 7; i++) for (a = -1; a < 4; a++) box(g, (i + a) % 3 ? INK : G1, a * 58 + (i & 1) * 29 + 1.5, y + i * h / 7 + 1.5, 55, h / 7 - 3);
    if (k === 2) {                               // a spine right across, ribs, and shells that were a sea
      for (i = 0; i < 13; i++) { a = i * 15 - 4; b = y + h * 0.3 + M.sin(i * 0.4) * 16; box(g, WHITE, a, b, 11, 12); box(g, WHITE, a + 4, b - 8, 3, 8); if (i > 1 && i < 11) for (x = 0; x < 14; x++) box(g, WHITE, a + 4 - M.sin(x / 13 * PI) * 9, b + 12 + x * 7, 4 - x * 0.18, 7); }
      for (i = 0; i < 2; i++) for (r = 22; r > 2; r -= 4) disc(g, r % 8 === 6 ? PAPER : INK, i ? 150 - r * 0.3 : 26 + r * 0.3, y + h * (i ? 0.12 : 0.84), r);
    }
    if (k === 3) { for (i = 0; i < 34; i++) { a = noise(i + s) * 210 - 40; b = y + 8 + i * h / 34; box(g, i % 5 ? G2 : WHITE, a, b, 20 + noise(i + 7) * 60, i % 5 ? 1 : 2); } for (i = 0; i < 5; i++) { a = 20 + noise(i + 3) * 140; b = y + h * (0.2 + i * 0.15); for (r = 0; r < 12; r++) box(g, WHITE, a + r, b - M.sin(r / 11 * PI) * 4, 1, M.sin(r / 11 * PI) * 8 + 1); bar(g, WHITE, a + 11, b, a + 17, b - 4, 2); bar(g, WHITE, a + 11, b, a + 17, b + 4, 2); box(g, INK, a + 3, b - 1, 1, 1); } }
    if (k === 4) { for (i = 0; i < 16; i++) { a = noise(i + s) * 180; b = y + noise(i + 40) * h; r = 5 + noise(i + 8) * 19; disc(g, INK, a, b, r); disc(g, i % 3 ? DARK : WHITE, a - r * 0.2, b - r * 0.2, r * 0.45); } box(g, WHITE, 0, y, 180, 3); }
    if (k === 5) sleeper(g, y + h * 0.5, open, look);
  }
  // the lid of one eye. How large the rest is, nobody has seen
  function sleeper(g, cy, open, look) {
    var x, k, q, lo, up, y, w; for (x = -90; x < 90; x += 1) {
      q = 1 - x * x / 6900; if (q < 0) q = 0; lo = 24 * q; up = mix(lo, -36 * M.sqrt(q), open);
      for (k = 1; k < 17; k++) { w = k < 3 ? 3 : k < 7 ? 2 : 1; if (noise(M.floor((x + k * 31) / 9) + k * 17) > (k < 3 ? 0.04 : 0.2)) box(g, k < 4 ? WHITE : G2, x + 90, cy + mix(lo, -36 * M.sqrt(q), 0.55 + open * 0.45) - k * 11 - k * k * 0.32, 1, w); if (noise(M.floor((x + k * 23) / 11) + k * 13) > 0.24) box(g, k < 3 ? WHITE : G2, x + 90, cy + lo + 9 + k * 12 + k * k * 0.2, 1, w * 0.5 + 0.5); }
      if (!q) continue; if (open > 0.03) { box(g, RED, x + 90, cy + up, 1, lo - up); y = M.abs(x - look); if (y < 26) box(g, y < 7 ? INK : y < 23 ? WHITE : INK, x + 90, cy + up, 1, lo - up); }
      box(g, WHITE, x + 90, cy + up - 2, 1, 4); box(g, WHITE, x + 90, cy + lo - 1, 1, open > 0.03 ? 2 : 4);
      if (x % 9 === 0) bar(g, WHITE, x + 90, cy + (open > 0.03 ? up : lo), x + 90 + x * 0.16, cy + (open > 0.03 ? up - 14 : lo + 16), 2);
    }
  }

  function suplex(st, B7) {
    var K = st.kit, P = st.p, V = st.r, sfx = K.sfx, A = means(st), run = A.run, man = A.man; A.spikes = B7.spikes;
    return function* (c, d) {
      var who = V.who; if (who === 'k8') V.who = BODY; try { yield* play(c, d); } finally { V.who = who; K.play(V, 'stand', 0.01); }
    };
    function* play(c, d) {
      var s = c.short, sw = !!(st.opts && st.opts.swap), z = 2.1, gy = 0, inv = false, vx = 66, vf = false, th = 0, up = 0, open = 0, path = [], page = 0, px, py, in_ = 0, i, eye = 0, lid = 0, look = 0, turn = 0, vy = 0, still = 0, u0;
      A.d = d; P.white = 0; K.halt(P); K.halt(V); P.y = V.y = 0;
      // he has you from behind; or he has you over his head; or you are in the floor. All of it one picture: th is how far over you are, in half circles
      function ring() { var f = vf ? -1 : 1, r = mix(17, sw ? 32 : 38, clamp(th - 0.5, 0, 0.55) / 0.55), a = th * PI; px = vx + f * M.cos(a) * r * z; py = gy - (mix(15, 25, up) + M.sin(a) * 27) * z + in_ * 60; }
      function ground(g, h) {
        var i, q = A.flash > 0, f = vf ? -1 : 1; gy = M.round(h * 0.66); ring(); if (q) { box(g, RED, 0, 0, 180, h); box(g, INK, 0, gy, 180, 3); } else town(g, h, gy, inv, open, px);
        if (th > 0.05 && !in_) { path.push([px, py]); if (path.length > 12) path.shift(); for (i = 1; i < path.length; i++) { bar(g, RED, path[i - 1][0], path[i - 1][1], path[i][0], path[i][1], M.round(i * 1.3)); bar(g, inv ? INK : WHITE, path[i - 1][0], path[i - 1][1] - i * 0.6, path[i][0], path[i][1] - i * 0.6, 1); } }
        function you() { g.save(); if (in_ > 0) { g.beginPath(); g.rect(0, 0, 180, gy + 2); g.clip(); } man(g, P, px, py, z, -f * th * PI, vf, q ? INK : WHITE, q ? WHITE : null); g.restore(); }      // the blow: he who falls is white, he who throws is ink
        if (th < 0.6) you(); g.save(); g.beginPath(); g.rect(0, 0, 180, gy + 2); g.clip(); man(g, V, vx, gy - 24 * z, z, 0, vf, WHITE, q ? INK : null); g.restore(); if (th >= 0.6) you(); if (!q) A.fx(g);      // the hilts go into the ground like nails. On the way down you are before him, legs and all
      }
      // over: sec to go over; then the ground gives
      function* over(sec, hang, pitch) {
        path = []; K.pose(V, 'w2_bridge', 0); sfx('whoosh_s', pitch, 1);
        yield* run(sec * 0.5, function (u) { th = 0.52 * K.eOut(u); up = 1; if (u > 0.55) K.pose(V, 'w2_bridge', 1); });
        if (hang) { K.play(P, 'float'); yield* run(hang, function (u) { th = 0.52 + 0.05 * u; }); }
        K.play(P, 'w2_spike', 0.3); K.play(V, 'w2_bridge', sec * 0.4, 1, 2); yield* run(sec * 0.35, function (u) { th = 0.57 + 0.33 * K.eIn(u); }); yield* run(0.07); yield* run(0.04, function (u) { th = 0.9 + 0.17 * u; });      // his head stands a hand above the ground, and you see that it does
        K.pose(V, 'w2_bridge', 2); A.flash = 0.07; A.pop(px, gy, 100, WHITE); A.hit(16, s ? 0.12 : 0.24, 'final_blow', 0.65 * pitch + 0.2, 'land', 0.4); yield* run(0.07);
        A.spill(px, gy, 34, inv ? WHITE : INK, -PI / 2, 330, 560); sfx('glass_storm', 0.5, 1); K.play(V, 'w2_bridge', 0.5, 2, 3);
        yield* run(s ? 0.1 : 0.2, function (u) { in_ = u; open = K.eOut(u); });
      }
      // 1. He is not in front of you any more
      P.trail = V.trail = 0; K.pose(V, 'w2_hold', 0); K.play(P, 'hit', 0.2); A.paint(ground); up = 0; sfx('dash', 1.2, 0.7); yield* run(s ? 0.08 : 0.24, function (u) { vx = mix(-30, 66, K.eOut(u)); });
      K.play(P, 'w2_held'); A.hit(6, 0.12, 'clash_g', 0.45); A.pop(100, gy - 40, 40, RED); K.play(V, 'w2_hold', 0.5, 1, 1); if (!s) { sfx('hunt_breath', 1, 1, { left: 0.1 }); yield* run(0.34, function (u) { vx = 66 + M.round(M.sin(u * 30)); }); sfx('hunt_silence', 1, 1); }
      K.play(V, 'w2_hold', s ? 0.12 : 0.4, 1, 2); yield* run(s ? 0.1 : 0.34, function (u) { up = K.eIO(u); z = mix(2.1, 1.75, u); vx = mix(66, 100, u); });
      yield* over(s ? 0.26 : 0.34, s ? 0.05 : 0.2, 0.7);

      // 2. Down through all of it. y: how deep, seen: which storey you are in
      var y = 0, seen = 0, dir = 1, w = 0;
      function earth(g, h) {
        var i, k, t = h * 0.42, q; for (i = 0; i < 11; i++) { k = TOP[i] - y + t; if (k < h && k + LAY[i] > 0) layer(g, KIND[i], k, LAY[i], i * 7, lid, look); }
        k = TOP[11] - y + t; if (k < h) box(g, INK, 0, k, 180, h - k); k = -y + t; if (k > 0) { if (SH()) { g.save(); g.beginPath(); g.rect(-12, -12, 204, k + 12); g.clip(); SH().page(g, 'day'); SH().strip(g, 'far', 0, k + 2); SH().strip(g, 'ruin', 60, k + 2); g.restore(); } else box(g, WHITE, 0, 0, 180, k); }
        if (w > 0.2) for (i = 0; i < 7; i++) { k = i * 7 - 21; q = dir * (90 + noise(i + M.floor(A.clock * 20)) * 130) * w; bar(g, i & 1 ? WHITE : RED, 90 + k + look * 0.3, t, 90 + k * 0.7, t - q, i === 3 ? 4 : 2); }
        man(g, P, 90 + look * 0.3, t, w > 0.2 ? 1.5 : 0.8, turn, false, w > 0.2 ? INK : WHITE); A.fx(g);
      }
      function* dig(to, sec, ease) { var a = y, l; yield* run(sec, function (u, dt) { y = mix(a, to, ease ? ease(u) : u); turn += dt * 17 * dir; for (l = 0; l < 11 && TOP[l + 1] < y; l++); if (l !== seen) { seen = l; A.sh = 9; sfx(['land', 'stone', 'clank', 'splash', 'glass_storm', 'land'][KIND[l]], 0.6 + noise(l) * 0.3, 1); A.pop(90, A.H * 0.42, 70, KIND[l] === 4 ? INK : RED); A.spill(90, A.H * 0.42, 14, KIND[l] & 1 ? WHITE : INK, -dir * PI / 2, 300, 200); } }); }
      A.wipe(); K.play(P, 'flung'); w = 1; in_ = 0; seen = 0; A.paint(earth); yield* dig(TOP[5], s ? 0.36 : 0.9);
      // the middle: nothing is loud here, and nothing should be
      sfx('hunt_silence', 1, 1); K.play(P, 'float'); w = 0; look = 0; turn = 2.6; A.wipe(); u0 = 0;
      yield* run(s ? 0.32 : sw ? 0.85 : 1.25, function (u, dt) { y = TOP[5] + LAY[5] * mix(0.36, 0.56, u); turn += dt * 0.6; look = 20 * u; lid = u < 0.45 ? 0 : K.eOut(clamp((u - 0.45) / 0.18, 0, 1)); if (u > 0.45 && !u0) { u0 = 1; sfx('hunt_heart', 0.4, 1, { rate: 0 }); A.sh = 4; } });
      w = 1; look = lid = 0; K.play(P, 'flung'); sfx('whoosh_f', 0.4, 1); yield* dig(TOP[11], s ? 0.24 : 0.5, K.eIn);

      // 3. The other side. He is there. He has been there for a while
      var fall = 0, fz = 1.15; inv = true; A.wipe(); lid = 0; vf = true; K.play(V, 'w2_open', 0.4, 0, 2); K.play(P, 'flung');
      A.paint(function (g, h) {
        var i, k; gy = M.round(h * 0.78); town(g, h, gy, true, 0); for (i = 0; i < 11; i++) { k = 40 - M.abs(i - 5) * 6 + noise(i) * 8; box(g, RED, 57 + i * 6, 0, 6, k * M.min(1, fall * 9)); box(g, WHITE, 57 + i * 6, 0, 6, (k - 5) * M.min(1, fall * 9)); }      // where you come through
        if (fall) { k = mix(-30, gy - 52 * fz, fall); bar(g, WHITE, 90, k - 150, 90, k, 7); bar(g, RED, 90, k - 150, 90, k, 3); man(g, P, 90, k, fz, A.clock * 17, false, WHITE); }
        man(g, V, 90, gy - 24 * fz, fz, 0, true, WHITE); A.fx(g);
      });
      yield* run(s ? 0.16 : 0.62); sfx('screen_cut', 0.6, 1); A.sh = 7; A.spill(90, 20, 16, WHITE, PI / 2, 200, 300); yield* run(s ? 0.14 : 0.24, function (u) { fall = 0.02 + 0.98 * K.eIn(u); });
      z = 1.75; vx = 80; th = 0; up = 1; open = 0; in_ = 0; A.paint(ground); K.play(P, 'w2_held'); K.pose(V, 'w2_hold', 2); A.hit(9, 0.12, 'clash_g', 0.4, 'hit', 0.7); A.pop(70, gy - 40, 60, RED); yield* run(s ? 0.05 : 0.2);
      yield* over(s ? 0.22 : 0.26, 0, 0.9);
      if (!s) { dir = -1; y = TOP[11]; seen = 10; w = 1; lid = 1; look = 0; A.wipe(); A.paint(earth); K.play(P, 'flung'); yield* dig(0, 0.55); }      // and back. It is awake now

      // 4. Out of the first hole like a cork
      inv = false; lid = 0; A.wipe(); K.play(P, 'flung'); fall = 0;
      if (!s) {
        A.paint(function (g, h) { gy = M.round(h * 0.78); town(g, h, gy, false, 1); var k = gy - 14 - M.sin(fall * PI) * 200, x = mix(90, 44, fall); bar(g, RED, 90, gy, x, k, 4 * (1 - fall)); man(g, P, x, k + (fall >= 1 ? 13 : 0), 1.15, fall >= 1 ? 0 : -A.clock * 15, false, WHITE); A.fx(g); });
        A.hit(12, 0.05, 'door_burst', 0.5, 'land', 0.6); A.spill(90, gy, 30, INK, -PI / 2, 360, 500); yield* run(0.54, function (u) { fall = u * 0.999; }); fall = 1; K.play(P, 'slam', 0.4, 1, 4); A.hit(8, 0.08, 'land', 0.5); A.spill(44, gy, 14, G2, -PI / 2, 160, 400); yield* run(0.22);
      }

      // 5. The highest steeple. e: how high he is, TIP: how high it is
      var TIP = 1500, e = 0, moon = 60, hop = 0, crow = -1, arms = 0, x0 = 0, tz = 1;
      function wide(h) { return h < 300 ? 58 : h < 330 ? 70 : M.max(3, 50 * (1 - (h - 330) / (TIP - 330))); }
      function bird(g, x, y, f) {                // it looks to the left
        for (var c = 0, k, i; c < 2; c++) { i = c ? INK : WHITE; k = c ? 0 : 1; box(g, i, x - 5 - k, y - 8 - k, 10 + 2 * k, 6 + 2 * k); box(g, i, x - 9 - k, y - 12 - k, 6 + 2 * k, 5 + 2 * k); bar(g, i, x + 4, y - 6, x + 11, y - 2, 3 + 2 * k); if (f) { bar(g, i, x, y - 6, x + 10, y - 6 - 14 * f, 4 + 2 * k); bar(g, i, x, y - 6, x - 8, y - 6 - 15 * f, 4 + 2 * k); } }
        box(g, RED, x - 12, y - 10, 3, 1.5); box(g, INK, x - 2, y - 2, 1, 2); box(g, INK, x + 2, y - 2, 1, 2);
      }
      function steeple(g, h) {
        var i, k, b, sky, w, X = 104, top = arms ? h * 0.62 : h * 0.55, Y = function (q) { return top + (eye - q); };
        sky = Y(860); if (SH()) { if (sky < h + 40) SH().page(g, 'high'); if (sky < h + 40) SH().tile(g, 'smoke', 50, -eye * 0.4); if (sky > -40) { g.save(); g.beginPath(); for (i = 0; i < 60; i++) g.rect(i * 3, -20, 3, sky + 20 + (noise(i + 5) - 0.5) * 50); g.clip(); SH().page(g, 'space'); g.restore(); } } else box(g, WHITE, 0, 0, 180, h); if (sky > -40 && !SH()) for (i = 0; i < 36; i++) box(g, INK, i * 5, 0, 5, sky + (noise(i + 5) - 0.5) * 60);
        for (i = 0; i < 40; i++) { k = Y(900 + noise(i + 3) * 1100); if (k > 0 && k < sky - 40 && !SH()) box(g, i % 7 ? G2 : WHITE, noise(i + 80) * 180, k, 1, 1); }
        b = Y(TIP + 62); if (b < h + 70 && SH()) SH().orb(g, 'moon', X, b, moon); else if (b < h + 70) { disc(g, WHITE, X, b, moon); for (i = 0; i < 7; i++) disc(g, G3, X + (noise(i + 2) - 0.5) * 82, b + (noise(i + 12) - 0.5) * 82, 3 + noise(i + 21) * 7); }
        for (i = 0; i < 9; i++) { k = Y(200 + i * 105); if (k > -10 && k < h + 10 && SH()) SH().puff(g, i, noise(i + 31) * 200 - 10, k, 34, i > 5 ? 1 : i % 3); else if (k > -10 && k < h + 10) { b = noise(i + 31) * 150 - 40; box(g, i > 5 ? G2 : G3, b, k, 90, 5); box(g, i > 5 ? G2 : G3, b + 20, k - 5, 44, 5); } }
        for (i = M.max(0, M.floor(eye - h)); i < TIP && i < eye + h; i += 2) { w = wide(i); k = i > 780; box(g, k ? PAPER : INK, X - w / 2 - 1.5, Y(i) - 2, w + 3, 2); box(g, INK, X - w / 2, Y(i) - 2, w, 2); if (SH()) { box(g, G1, X + w * 0.18, Y(i) - 2, w * 0.32, 2); if (noise(i * 0.5) > 0.86) box(g, G2, X - w * 0.4 + w * 0.6 * noise(i + 3), Y(i) - 1, w * 0.2, 1); if (!k) box(g, G3, X - w / 2, Y(i) - 2, 1.5, 2); } }
        for (i = 0; i < 24; i++) { k = Y(26 + i * 56); if (k > -20 && k < h + 20 && i !== 5) { w = wide(26 + i * 56); if (w > 14) { box(g, WHITE, X - w * 0.12, k - 14, w * 0.24, 14); if (i % 3 === 0) box(g, RED, X - w * 0.12, k - 14, w * 0.24, 14); } } }
        k = Y(306); if (k > -60 && k < h + 60) { box(g, WHITE, X - 20, k - 2, 40, 44); for (i = 0; i < 26; i++) box(g, RED, X - 5 - i * i / 52, k + 6 + i, 10 + i * i / 26, 1); disc(g, INK, X, k + 34, 3); }      // the bell
        k = Y(0); if (k < h) { if (SH()) SH().strip(g, 'town', 60, k + 2); box(g, PAPER, 0, k, 180, h - k); box(g, INK, 0, k, 180, 3); for (i = 0; i < 5; i++) { b = 12 + noise(i) * 20; box(g, i % 3 ? INK : G2, i * 15 - 6, k - b, 13, b); } man(g, P, 40, k + 12, 1, 0, false, WHITE); }
        if (hop > 0) bar(g, RED, X, Y(TIP), X - hop * 14, Y(TIP) - hop * 60, 3);
        if (arms) { disc(g, INK, X, Y(TIP) + 1, 3); man(g, V, X - hop * 14, Y(TIP) - 24 * tz - hop * 70, tz, 0, true, hop > 0.1 ? WHITE : undefined); }
        else man(g, V, X - wide(e) / 2 - 11, Y(e) - 24, 1, 0, false, e > 780 ? null : WHITE);
        if (crow >= 0) { k = M.min(1, crow); if (hop) bird(g, X + 23 * tz + hop * 34, Y(TIP) - 47 * tz - hop * 26, M.sin(A.clock * 40)); else bird(g, mix(200, X + 23 * tz, k), Y(TIP) - 46 * tz - (1 - k) * 60, k < 1 ? M.sin(A.clock * 34) : 0); }
        A.fx(g);
      }
      A.wipe(); K.pose(P, 'slam', 4);
      if (!s) {
        K.play(V, 'climb'); A.paint(steeple); eye = 60; u0 = 0; e = 6; yield* run(0.16, function (u) { e = 6 + 20 * u; }); 
        yield* run(sw ? 0.8 : 1.2, function (u) { e = 26 + (TIP - 26) * M.pow(u, 1.9); eye = M.max(60, e + 20); if (M.floor(u * 11) > u0) { u0 = M.floor(u * 11); sfx('step', 0.8 + u * 0.6, 0.8); if (u0 === 5) sfx('big_bell', 0.9, 0.8); } });
      }
      // He stands there
      arms = 1; eye = TIP; e = TIP; tz = 1.25; K.pose(V, 'w2_perch', 0); A.paint(steeple); sfx('gust', 0.7, 0.8);
      if (!s) yield* run(sw ? 0.8 : 1.25, function (u) { crow = u < 0.22 ? -1 : (u - 0.22) / 0.26; if (u > 0.6 && !hop && u0 !== 99) { u0 = 99; sfx('step', 1.8, 0.4); } }); else yield* run(0.34);
      K.play(V, 'w2_elbow', 0.4, 0, 1); sfx('dash', 0.5, 1); yield* run(s ? 0.16 : 0.3, function (u) { hop = 0.01 + K.eOut(u); }); if (!s) yield* run(0.22, function (u) { hop = 1.01 + u * 0.06; });

      // 6. and comes down
      var f = 0, near = 0; K.play(V, 'w2_elbow', 0.2, 2, 2); sfx('whoosh_f', 0.35, 1);
      A.paint(function (g, h) {
        var i, x, k = f * 1.5, c = f > 0.52; box(g, c ? WHITE : INK, 0, 0, 180, h); if (SH()) { if (!c) SH().page(g, 'space'); else SH().tile(g, 'smoke', 0, A.clock * 900); SH().tile(g, 'rain', 0, A.clock * 2600); } if (!c) disc(g, WHITE, 118, 84 - f * 60, 40 - f * 46);
        if (f > 0.4 && f < 0.64) for (i = 0; i < 36; i++) box(g, INK, i * 5, 0, 5, h * (0.64 - f) * 4.4 + noise(i) * 60);
        if (!SH()) for (i = 0; i < 26; i++) { x = noise(i + 11) * 180; k = ((noise(i + 3) * 700 - A.clock * 2600) % 700 + 700) % 700 - 200; box(g, i % 4 ? c ? G3 : G2 : c ? INK : WHITE, x, k, i % 4 ? 1 : 2, 70 + noise(i) * 110); }
        x = 92; k = h * 0.46; for (i = 0; i < 6; i++) bar(g, i & 1 ? WHITE : RED, x - 24 + i * 12, k, x - 14 + i * 12, -10, i & 1 ? 2 : 6); man(g, V, x, k, 2.3, -0.85 + M.sin(A.clock * 50) * 0.02, true, c ? WHITE : PAPER);
        for (i = 0; i < 2; i++) { x = i ? 12 : 17; bar(g, i ? INK : WHITE, 66, k - 22, 60, k + 36, x); bar(g, i ? INK : WHITE, 60, k + 36, 40, k - 2, x); } bar(g, G1, 64, k - 18, 60, k + 28, 4); bar(g, G2, 49, k + 14, 41, k - 1, 12); A.fx(g);      // the elbow, before all the rest of him
      });
      yield* run(s ? 0.26 : 0.62, function (u) { f = u; A.sh = 2 + u * 4; });
      var gd = 0; function see(g, h) { if (SH()) SH().burst(g, 90, h * 0.45, 0, M.floor(A.clock * 12) % 3); else box(g, WHITE, 0, 0, 180, h); var i, a, r; for (i = 0; i < 30; i++) { a = i * PI / 15; r = 60 + noise(i + M.floor(A.clock * 24)) * 60 - near * 30; bar(g, i % 5 ? INK : RED, 90 + M.cos(a) * r, h * 0.45 + M.sin(a) * r, 90 + M.cos(a) * 260, h * 0.45 + M.sin(a) * 260, 1 + i % 3); } man(g, V, 90, h * 0.45 + near * 30, 0.18 + near * 4.2, near * 0.5, true, WHITE, near < 0.92 ? INK : RED); if (gd) man(g, P, 90, h * 0.86, 2.6, 0, false, WHITE); }
      if (!s) { K.play(P, 'slam', 0.1, 4, 4); A.paint(see); yield* run(0.325, function (u) { near = M.pow(u * 0.325 / 0.36, 3); }); }      // what you see of it. In two parts that are one: the hold-on is between them
      if (yield* B7.brace(c)) { gd = 1; if (s) { near = 0.7; A.paint(see); } yield* B7.ring(90, A.H * 0.5); A.wipe(); yield* B7.back('drop', s, 0, 1); return; }
      if (!s) yield* run(0.03, function (u) { near = M.pow(M.min(1, (1 / 3 + u * 0.03) / 0.36), 3); });
      // the whole earth notices
      var t = 0, gap = 1; function land() { gap = 0; A.flash = 0.06; K.pose(V, 'w2_elbow', 3); K.play(P, 'slam', 0.3, 1, 3); A.hit(18, s ? 0.14 : 0.36, 'final_blow', 0.45, 'land', 0.3); sfx('thunder', 0.5, 1); } K.pose(P, 'slam', 4); K.pose(V, 'w2_elbow', 2); A.sh = 0;
      A.paint(function (g, h) {
        var i, a, r, cy = h * 0.6 + 26 * M.sin(M.min(1, t * 2.6) * PI) * (1 - t); if (gap || A.flash > 0) { if (SH()) SH().burst(g, 82, h * 0.6 + 4, 1, 1); else box(g, RED, 0, 0, 180, h); box(g, INK, 0, h * 0.6 + 26, 180, 3); A.man(g, P, 76, h * 0.6, 2, 0, false, INK, WHITE); A.man(g, V, 100, h * 0.6 - (gap ? 78 : 44), 2, 0, true, WHITE, INK); return; }
        if (SH()) { SH().page(g, 'space'); SH().orb(g, 'moon', 146 + t * 10, 60 - 34 * M.sin(M.min(1, t * 2) * PI), 13); SH().orb(g, 'earth', 90, cy, 62); } else { box(g, INK, 0, 0, 180, h); for (i = 0; i < 50; i++) box(g, i % 8 ? G2 : WHITE, noise(i + 9) * 180, noise(i + 70) * h, 1, 1); disc(g, WHITE, 146 + t * 10, 60 - 34 * M.sin(M.min(1, t * 2) * PI), 13); disc(g, PAPER, 90, cy, 62); for (i = 0; i < 10; i++) box(g, G3, 46 + noise(i) * 60, cy - 40 + i * 9, 10 + noise(i + 5) * 26, 2); }
        if (SH()) for (i = 0; i < 9; i++) SH().puff(g, i, 90 + (i - 4) * 7 * (0.6 + t), cy - 62 - (4 - M.abs(i - 4)) * 7 * (0.5 + t), 10 + 14 * noise(i), i % 3); else { disc(g, INK, 90, cy - 66, 19); disc(g, RED, 90, cy - 66, 15); } for (i = 0; i < 15; i++) { a = -PI / 2 + (i - 7) * 0.13; r = 62 + (40 + noise(i) * 70) * K.eOut(M.min(1, t * 1.6)); bar(g, i & 1 ? RED : WHITE, 90 + M.cos(a) * mix(50, r, t * 0.8), cy + M.sin(a) * mix(50, r, t * 0.8), 90 + M.cos(a) * r, cy + M.sin(a) * r, 3); }
        for (i = -1; i < 2; i += 2) for (a = 0; a < 7; a++) { r = -PI / 2 + i * M.min(PI, t * 3.6 - a * 0.07); if (t * 3.6 > a * 0.07) bar(g, RED, 90 + M.cos(r) * 60, cy + M.sin(r) * 60, 90 + M.cos(r) * (74 - a * 2), cy + M.sin(r) * (74 - a * 2), 3); }      // it runs round, and meets itself
      });
      yield* run(0.07); land(); yield* run(0.06); yield* run(s ? 0.26 : 0.62, function (u) { t = u; });

      // 7. The dust. The steeple thinks about it
      t = 0; A.wipe(); K.pose(P, 'slam', 4); K.pose(V, 'w2_elbow', 3); K.kick(0, 0, 0); var tip = 0, ris = 0;
      A.paint(function (g, h) {
        var i, x, y, r, q; gy = M.round(h * 0.6); box(g, WHITE, 0, 0, 180, h); if (SH()) { SH().tile(g, 'smoke', 60, 120); disc(g, RED, 60, gy - 96, 40); SH().strip(g, 'far', 0, gy + 4); SH().strip(g, 'ruin', 130, gy + 2); } else disc(g, INK, 60, gy - 96, 44);
        g.save(); g.translate(158, gy); g.rotate(tip); for (i = 0; i < 90; i++) box(g, INK, -i / 9, -190 + i, M.max(1, i / 4.5), 1); box(g, INK, -10, -100, 20, 110); box(g, WHITE, -3, -86, 6, 14); g.restore();
        for (x = 0; x < 180; x += 2) { q = (x - 90) / 62; y = gy + (M.abs(q) < 1 ? 58 * (1 - q * q) : -M.max(0, 1.5 - M.abs(q)) * 34 * (0.6 + noise(x >> 3) * 0.7)); box(g, INK, x, y, 2, h - y); box(g, x % 6 ? PAPER : G3, x, y, 2, M.abs(q) < 1 ? 5 : 2); if (M.abs(q) < 1) box(g, G1, x, y + 13 + noise(x >> 2) * 4, 2, 2); }
        for (i = 0; i < 9; i++) bar(g, WHITE, 90 + (i - 4) * 9, gy + 64, 90 + (i - 4) * 19 + noise(i) * 9, gy + 84 + noise(i + 5) * 50, 1.5);
        man(g, P, 82, gy + 41, 1.35, 0, false, WHITE); if (ris) man(g, V, mix(94, 116, ris), gy + mix(24, 18, ris), 1.35, 0, true, WHITE); else man(g, V, 94, gy + 24, 1.35, 0, true, WHITE);
        for (i = 0; i < 30; i++) { r = (8 + noise(i) * 20) * (1 - t * (0.9 + noise(i + 6) * 0.5)); if (r > 1) dust(g, i, 90 + (noise(i + 40) - 0.5) * (150 + 60 * t), gy + 30 - noise(i + 50) * 110 * (0.5 + t), r); }
        for (i = 0; i < 26; i++) { y = noise(i + 7) * 200 - 260 + t * 700 * (0.6 + noise(i)); if (y < gy) { if (SH()) SH().chunk(g, i, noise(i + 90) * 180, y, i % 4 === 0); else box(g, INK, noise(i + 90) * 180, y, 2 + i % 5, 2 + i % 4); } } A.fx(g);
      });
      A.sh = 6; sfx('stone', 0.5, 0.8); yield* run(s ? 0.2 : 0.5, function (u) { t = u * 0.62; });
      K.play(V, 'stand', 0.3); yield* run(s ? 0.2 : 0.3, function (u) { ris = 0.01 + 0.99 * K.eIO(u); t = 0.62 + 0.38 * u; });
      if (!s) { yield* run(0.3, function (u) { tip = 1.5 * u * u * u; }); A.hit(7, 0, 'land', 0.45, 'bell', 0.4); A.spill(170, gy, 20, G2, -PI * 0.6, 200, 400); yield* run(0.3); }
      A.stage(-8, 18); K.cam.hold = 90; K.cam.foc = 90; K.cam.zf = 1.5; sfx('hunt_step', 1, 1, { near: 3 }); yield s ? 0.1 : 0.4; if (sw) c.pin = 1;      // he does not get up while you look
    }
  }

  // ================================================================ THE PIN
  // letters as slabs of the ground: strokes in a square of 1 by 1, y down
  var ABC = { O: [0, 0, 1, 0, 1, 1, 0, 1, 0, 0], N: [0, 1, 0, 0, 1, 1, 1, 0], E: [1, 0, 0, 0, 0, 1, 1, 1, null, 0, 0.5, 0.8, 0.5], T: [0, 0, 1, 0, null, 0.5, 0, 0.5, 1], W: [0, 0, 0.2, 1, 0.5, 0.4, 0.8, 1, 1, 0], H: [0, 0, 0, 1, null, 1, 0, 1, 1, null, 0, 0.5, 1, 0.5], R: [0, 1, 0, 0, 1, 0, 1, 0.5, 0, 0.5, null, 0.45, 0.5, 1, 1] };
  function slab(g, t, gy, h, up, c, line, burst) {      // up: 0 under the ground, 1 all of it out. It stands on stilts, so that the word is over the two bodies and not behind them
    var sit = clamp(gy - h - 6, 0, 60);
    var n = t.length, w = 166 / n, th = n > 4 ? 9 : 14, i, j, k, q, x, y, a, dx = 0, dy = 0; if (up <= 0) return; g.save(); g.beginPath(); g.rect(-20, -40, 220, gy + 40); g.clip();
    if (!burst) for (i = 0; i < n * 2; i++) { a = 7 + (i >> 1) * w + (i & 1 ? w - 14 : 5); y = gy - (h + sit) * up + h - 6; box(g, line, a - 2.5, y, 7, sit + 8); box(g, c, a - 1, y, 4, sit + 8); }
    for (k = 0; k < 3; k++) for (i = 0; i < n; i++) {      // its side, its edge, its face
      q = ABC[t[i]]; x = 7 + i * w + th / 2 + 2; y = gy - (h + sit) * up + th / 2 + noise(i + n) * 5; a = w - th - 7; if (burst) { dx = (i - (n - 1) / 2) * 260 * burst; dy = -260 * burst + 500 * burst * burst; }
      for (j = 0; j + 3 < q.length; j += 2) { if (q[j] === null) { j--; continue; } if (q[j + 2] === null) { j++; continue; } bar(g, k ? k > 1 ? c : line : G2, x + q[j] * a + dx + (k ? 0 : 4), y + q[j + 1] * (h - th) + dy + (k ? 0 : 4), x + q[j + 2] * a + dx + (k ? 0 : 4), y + q[j + 3] * (h - th) + dy + (k ? 0 : 4), k === 1 ? th + 3 : th); }
      if (k === 2) for (j = 0; j < 5; j++) box(g, line, x - th / 2 + noise(j + i * 5) * w * 0.3, y + noise(j + i * 7) * h, 5, 1);
    }
    g.restore();
  }
  function pin(st) {
    var K = st.kit, P = st.p, V = st.r, sfx = K.sfx, E = R.Engine, A = means(st);
    function* count(c) {
      var W = [['ONE', 0], ['TWO', 0], ['THREE', 0]], z = 1.8, gy = 0, night = 0, spent = false, out = false, first = c.line !== false, vy = -60, fly = 0, burst = 0, T = 0, hush = false, jolt = 0, red = 0, who = V.who, twitch = 9, say = '', left = 1, fair = !!c.fair, mute = !!c.over;      // 2.0: fair, a tap counts from the first frame TWO is seen, and a bar runs out; over, nobody is asked
      if (who === 'k8') V.who = BODY; A.d = P.flip ? -1 : 1; K.halt(P); K.halt(V); P.y = V.y = 0;
      function letters(g, h) { var i; for (i = 0; i < 3; i++) slab(g, W[i][0], gy, i > 1 ? 146 : 128, W[i][1], i > 1 ? RED : night || (c.hollow && i === 1) ? WHITE : INK, i > 1 ? WHITE : night || (c.hollow && i === 1) ? INK : WHITE, i === 1 ? burst : 0); }      // c.hollow (2.0): TWO is an outline while it rises and filled, on black, from the frame in which a tap counts
      A.paint(function (g, h) {
        var i, k, x; gy = M.round(h * 0.6); box(g, red > 0 ? RED : night ? INK : WHITE, 0, 0, 180, h);
        if (!night) for (i = 0; i < 7; i++) box(g, G3, noise(i) * 160 - 20, 24 + i * 17, 40 + noise(i + 5) * 60, 1);
        g.save(); if (A.d < 0) { g.translate(180, 0); g.scale(-1, 1); } letters(g, h); g.restore();      // the page may be turned round; a word may not
        box(g, night ? G1 : PAPER, 0, gy, 180, h - gy); box(g, night ? WHITE : INK, 0, gy, 180, 3); for (i = 0; i < 14; i++) { x = noise(i + 60) * 200 - 30; box(g, night ? INK : G3, x, gy + 12 + i * i * 0.7, 24 + i * 3, 1 + (i > 8)); }
        for (i = 0; i < 9; i++) { k = (i - 4) * 20; bar(g, INK, 90 + k, gy + 2, 90 + k * 1.25 + noise(i) * 8, gy + 9 + jolt * 14 * noise(i + 3), 1.5); }
        if (red) A.fx(g); x = jolt ? -M.round(jolt * 5) : 0; A.man(g, P, 86, gy - 13 * z + 11 + x, z, 0, false, night ? INK : WHITE);
        if (!fly) A.man(g, V, 86 - 2 * z, gy - 24 * z + 11 + x * 1.5 + vy, z, 0, true, WHITE); else if (fly < 1) A.man(g, V, 82 + fly * 150, gy - 62 - M.sin(fly * 2) * 190, z, fly * 9, true, WHITE);
        if (twitch < 0.5) { g.save(); g.beginPath(); g.rect(0, 0, 70, h); g.clip(); A.man(g, P, 86, gy - 13 * z + 11 + x, z, 0, false, night ? INK : WHITE); g.restore(); }      // your hand, past his shoulder
        if (!red) A.fx(g);
      }, function (g, h) {
        var y = gy + 38, c = night ? WHITE : INK, o = { align: 'center' }, i; if (night && !spent && !out && !fly && !mute) { R.Beat7.tap(g, y, 'TAP NOW'); if (fair) { box(g, INK, 29, y + 13, 122, 6); box(g, WHITE, 30, y + 14, M.round(120 * left), 4); } y += 24; } else if (first && !mute && T > 0.12 && !fly && !W[2][1]) { R.Font.draw(g, 'WAIT FOR TWO. THEN TAP ONCE,', 90, y, c, o); R.Font.draw(g, 'BEFORE THREE', 90, y + 11, c, o); y += 24; }      // the moment itself is said every time
        if (say) R.Font.draw(g, say, 90, y, night ? WHITE : RED, o); else if (T > 0.12 && !fly && !W[2][1] && !mute) { box(g, c, 85, y, 10, 9); box(g, night ? G1 : PAPER, 86, y + 1, 8, 7); box(g, RED, 87, y + 2, 6, 5); }      // the one you have
      });
      // the press. It is heard in every frame, and it is heard once
      function hear(open) {
        var a = c.asked && c.asked(); if (T < 0.4 || !a || spent || out) return; if (open) { out = true; return; }
        spent = true; say = 'TOO SOON'; twitch = 0; K.play(P, 'w2_hand', 0.5); sfx('step', 1.5, 0.7); if (E.buzz) E.buzz(12);
      }
      function* wait(sec, open, fn) {
        var t = 0, a, dt; while (t < sec && !out) { a = E.time; yield 0; dt = clamp(E.time - a, 0, 0.1); t += dt; T += dt; A.tick(dt); jolt = M.max(0, jolt - dt * 5); red = M.max(0, red - dt); if ((twitch += dt) > 0.5 && P.clip === 'w2_hand') K.play(P, 'w2_pinned'); hear(open); if (fn) fn(M.min(1, t / sec)); }
      }
      function thud(k) { jolt = 1; A.sh = 5 + k * 4; sfx('hunt_step', 0.8, 1, { near: 3 }); sfx('land', 0.6 - k * 0.1, 1); sfx('stone', 0.5, 0.7); A.spill(30, gy, 9, INK, -PI / 2, 170, 420); A.spill(150, gy, 9, INK, -PI / 2, 170, 420); if (E.buzz) E.buzz(40); }
      // a word comes up in three pushes, and the last of them stops with the beat
      function lift(i, u) { var k = M.min(2, M.floor(u * 3)), v = u * 3 - k; W[i][1] = u >= 1 ? 1 : ([0, 0.38, 0.72][k] + [0.38, 0.34, 0.28][k] * K.eOut(M.min(1, v * 2.4))); if (k !== lift.k && u < 1) { lift.k = k; A.sh = 3; jolt = 0.5; sfx('stone', 0.6 + k * 0.1, 0.8); A.spill(40 + k * 50, gy, 6, INK, -PI / 2, 130, 420); } }
      try {
        K.play(P, 'w2_pinned'); K.pose(V, 'w2_pin', 0); yield* wait(0.14, false, function (u) { vy = -70 * (1 - u * u); }); vy = 0; K.play(V, 'w2_pin', 0.2, 1, 1); thud(1); K.hold(0.1); yield* wait(0.3, false); K.play(V, 'w2_pin', 0.8, 2, 3);
        lift.k = -1; yield* wait(0.9, false, function (u) { lift(0, u); }); thud(0);
        lift.k = -1; yield* wait(0.72, false, function (u) { W[0][1] = M.max(0, 1 - u * 5); if (!fair) lift(1, u * 0.8); }); W[0][1] = 0; W[1][1] = 1; thud(1);      // fair (2.0): no part of TWO is seen before a tap counts
        night = 1; if (c.stand) c.stand(); sfx('hunt_silence', 1, 1); yield* wait(c.breath || 0.75, true, function (u) { left = 1 - u; });      // now: from the frame in which it stands
        if (out) {
          if (c.kick) c.kick(); night = 0; red = 0.07; say = ''; K.pose(P, 'w2_kick', 1); K.pose(V, 'flung', 1); fly = 0.01; A.pop(90, gy - 30, 110, INK); A.hit(16, 0.26, 'final_blow', 1, 'glass_storm', 0.7); A.spill(90, gy - 20, 40, RED, -PI / 2, 380, 500);
          out = false; spent = true; yield* wait(0.08, false); K.play(V, 'flung'); yield* wait(0.6, false, function (u) { if (u > 0.3 && P.clip === 'w2_kick') K.pose(P, 'w2_kick', u > 0.6 ? 3 : 2); fly = 0.01 + u; burst = u; }); out = true;
          A.stage(-46, 56, 'crouchland'); K.play(P, 'w2_kick', 0.4, 3, 3); V.y = -70; K.play(V, 'flung'); K.lift(V, 0, 0.16, K.eIn); yield 0.16; V.y = 0; K.play(V, 'crouchland', 0.5); K.shake(7); K.puff(V.x, 40 * A.d, true); sfx('land', 0.5, 1); yield 0.5; K.play(P, 'idle', 0.15); K.play(V, 'stand', 0.2); yield 0.15;
        } else {
          night = 0; W[1][1] = 0; red = 0.07; W[2][1] = 0.05; spent = true; say = ''; sfx('final_blow', 0.6, 1); A.sh = 14; yield* wait(0.1, false, function (u) { W[2][1] = 0.05 + 0.95 * u; }); thud(2); K.hold(0.16); sfx('big_bell', 0.8, 1); yield* wait(c.dead ? 1.1 : 0.7, false); 
          if (c.dead) { sfx('big_bell', 0.6, 0.8); A.stage(-8, 18); K.cam.hold = 90; K.cam.zf = 1.5; yield 0.3; }
          else { A.stage(-46, 56); yield 0.3; }
        }
      } finally { st.wild = null; A.wipe(); V.who = who; if (V.clip) K.play(V, 'stand', 0.05); P.hidden = V.hidden = false; K.halt(P); K.halt(V); P.y = V.y = 0; if (!c.dead) { K.cam.hold = null; K.cam.zf = 0; } }
      return out;
    }
    return { play: count };
  }
  R.Beat7.more[5] = function (st, U) { var it = suplex(st, U); return function* (c) { if (R.Hands7) R.Hands7.bare(st, true); U.hand(true); try { yield* U.begin(c); } finally { U.hand(false); } yield* it(c, U.dir()); }; };      // it begins with the blow that has you, as all of them do: with his fist
  R.Pin7 = { create: pin, taps: function (S) { return function () { var a = !!S.tapped; S.tapped = false; return a; }; } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
