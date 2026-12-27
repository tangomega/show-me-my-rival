// SHOW ME MY RIVAL - how the one who lies to you exactly once kills you (rules: src/game/lie7.js). It is gentle about it, all the way.
//   S  THE WALK BACK   one cut, and nothing seems to have happened. It offers you its arm, and you go back to the table together
//   G  HELD            it folds up everything that you throw at it, and then you
//   F  THE HAND        you win, and it is on its knees with its hand out. You have done this six times
// yield* R.Lie7End.play(o, move, { lie, hurt }): o.st is the stage. hurt() is called once, where you fall. It leaves you hidden, and the picture black.
// The picture is drawn here (st.wild, as in scene7_beat.js), flat, with the real bodies. They can be turned round (a.yaw) and led by the hand (a.oh, a.ah).
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, hex = R.Pal.hex, N = Q.night, S = Q.steel, B = Q.bone, G = Q.gold, V = Q.violet, W = Q.wood, INK = N[0], WHITE = B[5];
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mix(a, b, u) { return a + (b - a) * u; }
  function noise(i) { var x = M.sin(i * 127.1 + 11.7) * 43758.5453; return x - M.floor(x); }
  function io(u) { return u * u * (3 - 2 * u); }
  function at(u, a, b) { return clamp((u - a) / (b - a), 0, 1); }
  function box(g, c, x, y, w, h) { g.fillStyle = hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(h * 2) / 2)); }
  function oval(g, c, x, y, rx, ry) { var i, w, s = 0.5; if (ry < 0.5 || rx < 0.5) return; g.fillStyle = hex[c]; for (i = -ry; i < ry; i += s) { w = rx * M.sqrt(M.max(0, 1 - i * i / ry / ry)); g.fillRect(M.round((x - w) * 2) / 2, M.round((y + i) * 2) / 2, M.round(w * 4) / 2, s); } }
  function bar(g, c, x0, y0, x1, y1, th) { var n = M.min(700, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) / M.max(0.5, th * 0.5))), i, u; g.fillStyle = hex[c]; for (i = 0; i <= n; i++) { u = i / M.max(1, n); g.fillRect(M.round((mix(x0, x1, u) - th / 2) * 2) / 2, M.round((mix(y0, y1, u) - th / 2) * 2) / 2, th, th); } }

  // the two bodies as they are, but they can be turned, and their hands can be led
  var made = {}, KEEP = new Float32Array(37), HELD = null;
  function who(id) {
    var A = R.Rig7 && R.Rig7.BODY[id], n = id + '_e', b, k; if (!A) return id; if (made[n]) return n; b = {}; for (k in A) b[k] = A[k]; b.mann = undefined;
    b.live = function (P, s, a) {
      if (A.live) A.live.apply(this, arguments); if (id !== 'k10') { for (var i = 0; i < 37; i++) KEEP[i] = P[i]; HELD = P; }
      P[23] += a.yaw || 0; P[24] += a.look || 0; P[20] += a.nod || 0;
      if (a.bare) { P[15] = 0; P[27] = 0; }
      if (a.hip) { P[14] = 214; P[15] = 1; P[25] = P[0] - 5.4; P[26] = P[1] + 1; P[27] = P[31] = 1; if (!a.ah) { P[11] = P[0] - 7; P[12] = P[1] + 2; P[13] = 1; } }
      if (a.oh) { P[16] = mix(P[16], a.oh[0], a.oh[2]); P[17] = mix(P[17], a.oh[1], a.oh[2]); P[18] = -1; P[19] = 1; P[29] = 1; }
      if (a.ah) { P[11] = mix(P[11], a.ah[0], a.ah[2]); P[12] = mix(P[12], a.ah[1], a.ah[2]); P[13] = -1; }
    };
    if (id !== 'k10') b.draw = function (C, K) { if (HELD) for (var i = 0; i < 37; i++) HELD[i] = KEEP[i]; HELD = null; A.draw.call(this, C, K); };
    R.Rig7.body(n, b); made[n] = 1; return n;
  }

  function direct(st, c) {
    var K = st.kit, sfx = K.sfx, H = 330, clock = 0, sh = 0, all = [], drops = [], rings = [], mirror = st.p.x > st.r.x, hurtDone = false, T = {};
    T.hurt = function () { if (hurtDone) return; hurtDone = true; if (c && c.hurt) c.hurt(); };
    // ---------------------------------------------------------------- the means
    function tick(dt) {
      var i, b; clock += dt; sh *= M.max(0, 1 - 7 * dt); if (sh < 0.3) sh = 0; for (i = 0; i < all.length; i++) K.step(all[i], dt);
      for (i = drops.length - 1; i >= 0; i--) { b = drops[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.g * dt; b.vx *= 1 - 1.5 * dt; if ((b.life -= dt) < 0) drops.splice(i, 1); }
      for (i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > rings[i].life) rings.splice(i, 1);
    }
    function* run(sec, fn) { var t = 0, d; while (t < sec) { d = M.min(st.skip ? 0.25 : 1 / 60, sec - t + 0.0001); if (fn) fn(M.min(1, t / sec), d); tick(d); yield d; t += d; } if (fn) fn(1, 0); }
    function mk(id, clip, o) { var a = K.actor(who(id), 0, false), k; a.wrong = 0; a.yaw = 0; for (k in o) a[k] = o[k]; K.play(a, clip); all.push(a); return a; }
    function you(clip, o) { return mk(st.p.who, clip, o); }
    function it(clip, o) { return mk(st.r.who, clip, o); }
    // where a body looks: 0 to the right, 90 away from us, 180 to the left, 270 to us
    function aim(a, w) { w = ((w % 360) + 540) % 360 - 180; if (M.abs(w) <= 90) { a.flip = false; a.yaw = w; } else { a.flip = true; a.yaw = w > 0 ? 180 - w : -180 - w; } }
    function fig(g, a, x, y, z, col, turn, sy) { g.save(); g.imageSmoothingEnabled = false; g.translate(M.round(x * 2) / 2, M.round(y * 2) / 2); g.scale(z, z * (sy || 1)); if (turn) { g.translate(0, -20); g.rotate(turn); g.translate(0, 20); } R.Art.live7(g, a, 0, 0, st.clock, col === undefined || col === null ? 0 : 1, col); g.restore(); }
    function rim(g, a, x, y, z, col, line, turn) { for (var i = 0; i < 4; i++) fig(g, a, x + (i === 0) - (i === 1), y + (i === 2) - (i === 3), z, line, turn); fig(g, a, x, y, z, col, turn); }
    function paint(fn) { st.wild = function (g, h) { H = h; g.save(); g.imageSmoothingEnabled = false; if (mirror) { g.translate(180, 0); g.scale(-1, 1); } if (sh) g.translate(M.round((noise(clock * 71) - 0.5) * 2 * sh), M.round((noise(clock * 53 + 9) - 0.5) * 2 * sh)); fn(g, h); g.restore(); return true; }; }
    function spill(x, y, n, col, dir, spd, gr, wide) { for (var i = 0, a, v; i < n && drops.length < 120; i++) { a = dir + (noise(clock * 91 + i) - 0.5) * (wide || 1.4); v = spd * (0.4 + noise(clock * 37 + i * 3) * 0.9); drops.push({ x: x, y: y, vx: M.cos(a) * v, vy: M.sin(a) * v, g: gr === undefined ? 200 : gr, c: col, s: 1 + (i % 3) * 0.5, life: 0.3 + noise(i + clock) * 0.5 }); } }
    function bits(g) { for (var i = 0, b; i < drops.length; i++) { b = drops[i]; box(g, b.c, b.x, b.y, b.s, b.s); } }

    // ---------------------------------------------------------------- the place, as far out as you are: a dark polished floor, lamps, one table
    // Seen from C: x, z, and how high the eye is. A thing at Z is drawn 100 / (Z - C.z) times as large as it is
    var C = { x: 0, z: 0, up: 62, hz: 0.42 };
    function sc(Z) { return 100 / M.max(1, Z - C.z); }
    function px(X, Z) { return 90 + (X - C.x) * sc(Z); }
    function py(Z) { return H * C.hz + C.up * sc(Z); }
    function ground(g, lit) {
      var hz = H * C.hz, i, k, y, n, s; box(g, INK, 0, 0, 180, H);
      if (lit !== 0) { for (i = 0; i < 26; i++) { k = M.floor(C.z / 44) + i; s = sc(k * 44); if (k * 44 - C.z < 24) continue; y = hz + C.up * s; if (y < H && s > 0.09) box(g, s > 0.5 ? N[2] : N[1], 0, y, 180, s > 1.4 ? 1 : 0.5); }
        for (i = -7; i <= 7; i++) { n = (i * 60 - ((C.x % 60) + 60) % 60); s = sc(C.z + 40); bar(g, N[1], 90 + n * 0.09, hz + C.up * 0.09, 90 + n * s, hz + C.up * s, 0.5); } }
    }
    function ring(X, Z, r, col, life) { rings.push({ X: X, Z: Z, r: r, c: col, t: 0, life: life || 0.7 }); }
    function ripples(g) { for (var i = 0, q, u, r, s, k, x, y; i < rings.length; i++) { q = rings[i]; s = sc(q.Z); if (q.Z - C.z < 20) continue; u = q.t / q.life; r = q.r * s * M.sqrt(u); x = px(q.X, q.Z); y = py(q.Z); g.fillStyle = hex[q.c]; for (k = 0; k < 40; k++) if (noise(k + i) > u * 0.8) g.fillRect(M.round((x + M.cos(k * PI / 20) * r) * 2) / 2, M.round((y + M.sin(k * PI / 20) * r * 0.3) * 2) / 2, M.max(0.5, s * 1.4 * (1 - u)), 0.5); } }
    // a lamp on a tall stand, its light on the floor
    function lamp(g, X, Z, on, tilt) {
      var s = sc(Z), x = px(X, Z), y = py(Z), f = M.floor(clock * 9 + X + Z) & 1; if (Z - C.z < 26 || x < -30 || x > 210 || s < 0.03) return;
      if (on) { oval(g, N[2], x, y, 26 * s, 6 * s); oval(g, N[3], x, y, 13 * s, 3 * s); }
      box(g, on ? G[1] : N[1], x - 0.8 * s, y - 66 * s, 1.6 * s, 66 * s); box(g, on ? G[2] : N[1], x - 5 * s, y - 1.5 * s, 10 * s, 1.5 * s); box(g, on ? G[3] : N[1], x - 6 * s, y - 67 * s, 12 * s, 1.5 * s);
      for (var i = -1; i < 2; i++) { box(g, on ? B[4] : N[2], x + i * 5 * s - s, y - 73 * s, 2 * s, 6 * s); if (on) box(g, G[4], x + (i * 5 - 0.9 + (tilt || 0) * 3) * s, y - (78 + (f ^ i & 1)) * s, 1.8 * s, (4 + (f ^ i & 1)) * s); }
    }
    // what hangs over it, one behind the other: six arms and a long stem
    function lustre(g, X, Z, on) {
      var s = sc(Z), x = px(X, Z), y = py(Z) - 158 * s, i, q, f = M.floor(clock * 7 + Z) & 1; if (Z - C.z < 34 || s < 0.05 || y < -40 * s) return;
      box(g, on ? G[1] : N[1], x - 0.5 * s, -10, s, y + 10); box(g, on ? G[2] : N[1], x - 24 * s, y + 6 * s, 48 * s, 1.5 * s); box(g, on ? G[2] : N[1], x - 13 * s, y + 10 * s, 26 * s, 1.5 * s); box(g, on ? G[3] : N[1], x - 2.5 * s, y - 2 * s, 5 * s, 17 * s); box(g, on ? G[2] : N[1], x - 1 * s, y + 15 * s, 2 * s, 5 * s);
      for (i = -2; i <= 2; i++) { q = x + i * 11.5 * s; box(g, on ? B[4] : N[2], q - s, y - (i ? 0 : 6) * s, 2 * s, 6 * s); if (on) box(g, G[4], q - 0.9 * s, y - ((i ? 5 : 11) + (f ^ i & 1)) * s, 1.8 * s, 4.5 * s); box(g, on ? S[4] : N[1], q - 0.5 * s, y + (i ? 8 : 20) * s, s, (3 + (i & 1)) * s); }
    }
    // the table that waits for you: a long white cloth, six who sit at it, seven chairs. o: { lit: how many candles, heads: how far they have looked up, seat: false when the seventh chair is drawn by the scene }
    function table(g, X, Z, o) {
      var s = sc(Z), x = px(X, Z), y = py(Z), i, k, q, h, L = o && o.lit !== undefined ? o.lit : 7, up = o && o.heads || 0, COL = [W[2], N[3], Q.ember[1], V[1], G[1], Q.cloth[1]]; if (s < 0.04) return;
      if (L > 0) { oval(g, N[1], x, y, 88 * s, 13 * s); oval(g, N[2], x, y, 72 * s, 9 * s); }
      for (i = 0; i < 6; i++) { k = i < 3 ? i : i + 1; q = x + (k - 3) * 19 * s; h = 45 + (up > i ? 3 : 0); if (L <= k) continue; box(g, G[0], q - 7 * s, y - 50 * s, 14 * s, 50 * s); box(g, G[1], q - 7 * s, y - 51 * s, 14 * s, 1.5 * s); box(g, COL[i], q - 6 * s, y - (h - 10) * s, 12 * s, 26 * s); box(g, COL[i], q - 4 * s, y - (h - 8) * s, 8 * s, 4 * s); oval(g, up > i ? B[4] : B[2], q, y - (h - 3) * s, 3.6 * s, 4.6 * s); box(g, COL[i], q - 4 * s, y - (h + 2) * s, 8 * s, (up > i ? 3 : 5) * s); if (up > i && s > 0.7) { box(g, INK, q - 2 * s, y - (h - 3) * s, 1 * s, 1 * s); box(g, INK, q + 1 * s, y - (h - 3) * s, 1 * s, 1 * s); } }
      box(g, L ? B[4] : N[1], x - 66 * s, y - 27 * s, 132 * s, 4 * s); box(g, L ? B[3] : N[1], x - 66 * s, y - 23 * s, 132 * s, 20 * s); for (i = 0; i < 11; i++) box(g, L ? B[2] : INK, x + (-62 + i * 12) * s, y - 22 * s, 1.5 * s, 18 * s); box(g, L ? V[2] : INK, x - 66 * s, y - 4 * s, 132 * s, 1 * s);
      for (i = 0; i < 7; i++) { q = x + (i - 3) * 19 * s + 9 * s * (i === 3 ? 0 : 1) * (i < 3 ? 1 : -1); box(g, B[5], q - s, y - 37 * s, 2 * s, 10 * s); if (L > i) box(g, G[4], q - 0.9 * s, y - (41 + (M.floor(clock * 8 + i * 3) & 1)) * s, 1.8 * s, 4.5 * s); }
      if (!o || o.seat !== false) chair(g, X, Z - 9, 1);
    }
    function chair(g, X, Z, lit) { var s = sc(Z), x = px(X, Z), y = py(Z), a = lit ? G[2] : N[2], b = lit ? V[1] : N[1]; box(g, a, x - 9 * s, y - 42 * s, 18 * s, 2 * s); box(g, a, x - 9 * s, y - 40 * s, 2 * s, 40 * s); box(g, a, x + 7 * s, y - 40 * s, 2 * s, 40 * s); box(g, b, x - 7 * s, y - 38 * s, 14 * s, 16 * s); box(g, a, x - 9 * s, y - 20 * s, 18 * s, 2 * s); box(g, lit ? G[3] : N[2], x - 9 * s, y - 43 * s, 18 * s, 1 * s); }
    // a body in it, and under it the one in the floor
    function body(g, a, X, Z, o) { var s = sc(Z), x = px(X, Z), y = py(Z) - (o && o.up || 0) * s; if (!o || o.floor !== false) fig(g, a, x, py(Z) + (o && o.up || 0) * s, s, o && o.dim || N[1], 0, -0.8); fig(g, a, x, y, s, o && o.col, 0); }

    // ================================================================ S: THE WALK BACK
    T.S = function* () {
      var me = you('guard'), he = it('stand', { hip: 1 }), mx = -21, hx = 21, line = 0, thin = 0, zp = 100, gap = 640, LZ = [], i, vol = 1, ph = [0, 0], fall = 0, cut = false, prints = [], dark = 0;
      for (i = 0; i < 16; i++) LZ.push(200 + i * 130);
      function lamps(g, from) { for (var i = LZ.length - 1; i >= 0; i--) if (LZ[i] > (from || -1e9)) { lamp(g, -76, LZ[i], i > dark - 1, 0); lamp(g, 76, LZ[i], i > dark - 1, 0); lustre(g, 0, LZ[i] + 65, i > dark - 1); } }
      aim(me, 0); aim(he, 180); C.z = 58; C.x = 0; C.up = 46;
      paint(function (g) {
        ground(g); table(g, 0, zp + gap); lamps(g, 0); ripples(g); body(g, me, mx, 100); body(g, he, hx, 100); bits(g);
        if (line) { i = py(100) - 30 * sc(100); bar(g, WHITE, -4, i + 7, 184, i - 9, line); if (thin) bar(g, S[4], 0, i + 11, 180, i - 5, 0.5); }
      });
      K.play(me, 'tell_S', 0.5, 0, 3); yield* run(0.8, function (u) { C.z = 56 + 4 * u; });
      // the cut: it is already over
      he.hip = 0; K.pose(he, 'iai', 2); hx = -52; aim(he, 180); line = 2; thin = 1; sfx('whoosh_s', 1.5, 0.8); yield* run(0.05); line = 1; yield* run(0.09, function (u) { line = u < 0.6 ? 1 : 0.5; thin = 0; }); line = 0;
      if (K.hit.hush) K.hit.hush(0.6, 0.9); hx = 21; aim(he, 180); K.play(he, 'sheathe7', 0.95); yield* run(0.95, function (u) { C.z = 60 + 2 * u; }); sfx('clank', 1.5, 0.35); he.hip = 1; K.play(he, 'stand');
      K.play(me, 'lookhands7', 1.1); yield* run(0.75);                              // you look down at yourself. Nothing
      K.play(he, 'walk'); yield* run(0.5, function (u) { hx = mix(21, 8, io(u)); C.z = 62 + 2 * u; }); K.play(he, 'stand'); K.play(me, 'stand'); sfx('step', 1.2, 0.3); he.oh = [19, 40, 0];
      yield* run(1.35, function (u, dt) { var k = at(u, 0, 0.18) * (1 - at(u, 0.88, 1)), w = M.max(0, M.sin((u - 0.16) * 26)); he.oh[2] = io(k); he.oh[0] = 21 + 3 * w; he.oh[1] = 32 - 7 * w; he.nod = 6 * k; me.look = 20 * k; if (dt && w > 0.9 && !cut) { cut = true; sfx('whoosh_f', 1.6, 0.25); spill(px(mx - 4, 100), py(100) - 34 * sc(100), 5, B[3], PI * 0.9, 26, 60); } if (w < 0.3) cut = false; });      // it dusts your shoulder
      // it turns, and offers you its arm. You go with it
      yield* run(0.8, function (u) { var e = io(u); aim(he, 180 - 90 * e); aim(me, 0); me.yaw = 140 * e; me.look = 46 * e; me.bare = u > 0.5 ? 1 : 0; C.up = mix(46, 58, e); C.z = mix(64, 50, e); hx = mix(7, 14, e); mx = mix(-21, -15, e); he.oh[0] = 15; he.oh[1] = 27; he.oh[2] = e; });
      me.bare = 1; me.oh = [13, 21, 0.9]; K.play(me, 'walk'); K.play(he, 'walk'); he.haste = 1.35; he.t = 180; sfx('bow', 1, 0.6);
      function feet(X1, X2, Z, both) {
        var a = M.floor(me.t / 350), b = M.floor((he.t + 20) / 350);
        if (b !== ph[1]) { ph[1] = b; ring(X2, Z, 16, S[2], 0.6); sfx('step', 1.25, 0.3); prints.push([X2 + (b & 1 ? 3 : -3), Z]); }
        if (a !== ph[0]) { ph[0] = a; if (both > 0.05) { ring(X1, Z, 20 * both, S[3], 0.6 * both + 0.1); sfx('step', 0.75, 0.9 * both); } }
      }
      paint(function (g) { ground(g); table(g, 0, zp + gap); lamps(g); ripples(g); body(g, he, hx, zp); body(g, me, mx, zp, { floor: vol > 0.35 }); });
      var z0 = 52;
      yield* run(5.7, function (u, dt) {
        var v = 62; zp += v * dt; z0 = mix(50, 60, io(u)); C.z = zp - z0; C.up = mix(58, 66, u); C.x = M.sin(u * 5) * 3;
        he.haste = u < 0.12 ? 1.35 : u < 0.2 ? 0.7 : 1; if (u > 0.2 && u < 0.24) he.t = me.t;                          // it changes step, to go with yours
        gap = u < 0.42 ? mix(640, 330, io(at(u, 0, 0.42))) : 330 + 40 * M.sin((u - 0.42) * 3);                               // and then it is no nearer
        me.haste = u > 0.48 ? 0.84 : 1; vol = 1 - at(u, 0.5, 0.82); me.yaw = 140; me.look = 46; me.nod = -4 * u; feet(mx, hx, zp, vol); dark = u > 0.6 ? M.floor(at(u, 0.6, 1) * 4) : 0;
      });
      // from the side. The lamps go by, the table does not
      var X = 0, v = 60, stop = 1, lamps2 = [], look = 0; for (i = 0; i < 14; i++) lamps2.push(120 + i * 74 + noise(i) * 20); aim(me, 0); me.look = 0; aim(he, 0); me.oh = [15, 22, 1]; he.oh = [-8, 26, 1]; C.up = 54; rings.length = 0; ph = [M.floor(me.t / 350), M.floor((he.t + 20) / 350)];
      paint(function (g) {
        var i; ground(g); table(g, C.x + 74, C.z + 150); for (i = 0; i < 14; i++) lamp(g, lamps2[i], C.z + 128, i < 9, clamp(-v / 160, -1, 0)); for (i = 0; i < 14; i += 2) lustre(g, lamps2[i], C.z + 96, i < 9); ripples(g); body(g, he, X + 13 + look * 16, 100); body(g, me, X - 15, 100, { floor: false }); for (i = 0; i < 14; i += 3) lamp(g, lamps2[i] * 1.2, C.z + 62, false);
      });
      C.z = 48; yield* run(2.7, function (u, dt) { v = mix(60, 190, u * u); X += v * dt; C.x = X; C.z = mix(48, 52, u); he.haste = me.haste = mix(1, 1.5, u); me.haste *= 0.8; feet(X - 15, X + 13, 100, 0); });      // only one of you can be heard
      K.play(me, 'stand'); sfx('hunt_silence', 1, 0.8); yield* run(0.5, function (u, dt) { v = mix(120, 0, K.eOut(u)); X += v * dt * 0.2; C.x = X - 10 * u; C.z = mix(52, 56, u); look = io(u); me.oh[2] = 1 - u; }); K.play(he, 'stand'); aim(he, 180); he.oh = [14, 24, 1];
      yield* run(1.1, function (u) { var e = io(at(u, 0, 0.6)); aim(me, e < 0.5 ? 90 * e * 2 * 0.9 : 180 - 90 * (1 - e) * 2 * 0.9); C.x = X - 10 - 5 * e; C.z = mix(56, 70, io(u)); });      // you look round
      // what stands there
      var far = you('guard'), s0 = 0.05, z = 0, slit = 0, fell = 0; K.pose(far, 'guard', 1); far.haste = 0; aim(far, 0); C.x = 0; C.up = 50; rings.length = 0; drops.length = 0;
      paint(function (g) {
        var i, q, on; ground(g, C.z > -330 ? 1 : 0); for (i = 15; i >= 0; i--) { q = 90 - i * 100; on = !(fell && fell > i * 0.07); lamp(g, -70, q, on && i % 2 === 0); lamp(g, 70, q, on && i % 2 === 0); if (i & 1) lustre(g, 0, q + 60, on); }
        for (i = 60; i > 0; i--) { q = sc(-i * 26); if (-i * 26 - C.z < 30 || q > 5) continue; box(g, S[2], px(i & 1 ? 9 : 15, -i * 26), py(-i * 26), 3.4 * q, M.max(0.5, 1.2 * q)); }      // one line of steps leads away from it, not two
        ripples(g); body(g, far, 0, 0, { dim: N[1] }); if (slit) { q = sc(0); i = py(0) - 30 * q; bar(g, WHITE, 90 - 16 * q, i + 3 * q, 90 + mix(-16, 18, slit) * q, i + mix(3, -3.4, slit) * q, 1); } bits(g);
      });
      C.z = -1600; yield* run(0.7, function (u) { C.z = -1600 + 60 * u; }); sfx('whoosh_f', 0.5, 0.6);
      yield* run(2, function (u) { var s = mix(M.log(100 / 1540), M.log(2.6), io(u)); C.z = -100 / M.exp(s); });
      yield* run(0.45); sfx('tick', 0.6, 0.9); yield* run(0.22, function (u) { slit = u; }); yield* run(0.38);
      slit = 0; far.haste = 1; far.white = 60; T.hurt(); sh = 7; sfx('final_blow', 0.7, 1, { to: 'p' }); K.play(far, 'death', 1.35); ring(0, 0, 120, S[4], 1.2); spill(90, py(0) - 60, 16, Q.cloth[4], -PI / 2, 110, 260, 2.4); K.hold(0.16);
      yield* run(2, function (u, dt) { fell += dt; if (u > 0.38 && !cut) { cut = true; sfx('land', 0.5, 1); sfx('clank', 0.7, 0.8); ring(6, 0, 90, S[3], 0.9); sh = 4; } C.z = mix(-38.5, -48, io(u)); });
      // and you are at the table. Of course you are
      var cz = 68, sit = 0, lit = 7, heads = 0, seat = 0; me.oh = null; me.haste = 1; he.haste = 1; K.play(me, 'walk'); K.play(he, 'stand'); mx = -92; hx = 27; aim(me, 20); aim(he, 180 - 40); he.oh = he.ah = null; C.x = 0; C.z = 14; C.up = 60; rings.length = 0; drops.length = 0;
      paint(function (g) { ground(g, lit > 0 ? 1 : 0); lustre(g, 0, 104, lit > 3); table(g, 0, 100, { lit: lit, heads: heads, seat: false }); if (sit > 0.5) body(g, me, mx, cz + 3, { floor: false, up: 23, col: lit ? null : N[1] }); chair(g, 0, cz, lit); if (sit <= 0.5) body(g, me, mx, 70, { floor: false }); body(g, he, hx, 72, { col: lit ? null : N[1] }); });
      cz = 88; he.oh = [16, 32, 0]; he.ah = [12, 32, 0]; yield* run(1.3, function (u, dt) { mx = mix(-92, -24, u); var e = io(at(u, 0.35, 0.8)); he.oh[2] = he.ah[2] = io(at(u, 0.1, 0.3)); cz = mix(88, 74, e); hx = mix(25, 31, e); if (dt && u > 0.35 && !seat) { seat = 1; sfx('clank', 0.55, 0.5); } });      // the seventh chair
      yield* run(0.55, function (u) { mx = mix(-24, 0, io(u)); me.yaw = 20 + 130 * io(u); me.look = 40 * u; }); K.play(me, 'kneel', 0.4); sit = 1; sfx('bow', 0.8, 0.6); yield* run(0.5, function (u) { cz = mix(74, 82, io(u)); });
      he.ah = null; K.play(he, 'host10', 0.9); he.oh = null; yield* run(1.15, function (u) { heads = u * 7; C.z = 14 + 3 * u; hx = 31 + 6 * io(u); });                          // they have been waiting
      for (i = 6; i >= 0; i--) { if (i === 3) continue; lit = i > 3 ? i : i + 0; if (i < 3) lit = i; sfx('candle_out', 1 - i * 0.04, 0.8); yield* run(i > 3 ? 0.22 : 0.16); }
      lit = 0; yield* run(0.9, function (u) { C.z = 17 + 6 * u; });
    };
    // ================================================================ G: HELD
    // Twenty blows. a: from where (0 its right, 90 behind it, 180 its left), y: how high off the ground, k: what you do, w: what it answers with
    var TWENTY = [[180, 0, 'thrust', 5], [0, 0, 'slash2', 1], [200, 0, 'thrust', 2], [330, 26, 'aerial', 3], [160, 0, 'slash2', 0], [20, 0, 'spincut', 1], [250, 0, 'strike', 2], [180, 30, 'strike', 3], [0, 0, 'slide', 4], [140, 0, 'thrust', 0], [350, 0, 'uppercut', 1], [190, 22, 'kick', 2], [40, 0, 'pommel', 0], [180, 0, 'kick', 4], [0, 28, 'aerial', 3], [215, 0, 'uppercut', 1], [330, 0, 'pommel', 2], [170, 18, 'kick', 0], [10, 0, 'uppercut', 1], [180, 0, 'pommel', 2]];
    var ANSWER = [[[21, 38], 'stand'], [[18, 30], 'sway'], [[23, 33], 'catch'], [[13, 54], 'stand'], [[17, 14], 'pommel'], [[25, 16], 'stand']];
    T.G = function* () {
      var me = you('guard'), he = it('stand', { hip: 1 }), face = 180, a = 180, rad = 34, y = 0, spin = 0, vs = 0, wind = 0, tall = 0, n = 0, i, sword = null, arcs = [], flash = 0, both = 0, wide = 74, hand = 0, in_ = 1, i2, out = 0, dim = 0, tw = 0;
      function pos(q, r) { return [M.cos(q * PI / 180) * r, M.sin(q * PI / 180) * r * 0.55]; }
      C.x = 0; C.z = -66; C.up = 52; C.hz = 0.46;
      // the cloth on the floor: a round one, ivory, in folds that lie wherever it has been turned to. w: how far it reaches
      function cloth(g, w) {
        var x = px(0, 0), y0 = py(0), s = sc(0), i, k, t, r = w * s, ry = r * 0.3; if (w < 1) return; oval(g, V[1], x, y0 + 2 * s, r + 1.5 * s, ry + 1.5 * s); oval(g, B[2], x, y0 + 0.8 * s, r, ry); oval(g, B[3], x, y0, r, ry);
        for (i = 0; i < 14; i++) for (k = 0; k < 64; k++) { t = k / 64; tw = i * PI / 7 + M.min(2.6, spin * 0.3) * (1 - t) + spin * 0.2; box(g, i & 1 ? B[4] : B[2], x + M.cos(tw) * r * (0.14 + t * 0.82), y0 + M.sin(tw) * ry * (0.14 + t * 0.82), (1 + t * 1.6) * (i & 1 ? 2 : 1), 0.5 + t * 0.7); }
      }
      // and what it becomes: it climbs up the two of them and goes round and round
      function wound(g, h) {
        var x = px(0, 0), y0 = py(-9), s = sc(0), j, w, k, c, q, H1 = h * s; if (h < 1) return; oval(g, B[2], x, y0 + s, 30 * s * M.min(1, h / 12), 6 * s * M.min(1, h / 12)); oval(g, B[4], x, y0, 29 * s * M.min(1, h / 12), 5.4 * s * M.min(1, h / 12));
        for (j = 0; j < H1; j += 1) { q = j / s; w = 17 + 1.4 * M.sin(q * 0.35 + spin * 0.7) + 13 * M.pow(M.max(0, 1 - q / 13), 2) - 2.6 * M.sin(clamp(q / 60, 0, 1) * PI); if (q > h - 12) w *= M.sqrt(M.max(0.02, 1 - M.pow((q - h + 12) / 12, 2))) * 0.96 + 0.04; box(g, B[4], x - w * s, y0 - j, w * 2 * s, 1);
          box(g, B[2], x - w * s, y0 - j, 2.4 * s, 1); box(g, B[3], x + w * 0.7 * s, y0 - j, w * 0.3 * s, 1);
          for (k = 0; k < 7; k++) { c = k * PI * 2 / 7 + spin + q * 0.085; if (M.cos(c) < 0.05) continue; box(g, k % 7 === 3 ? V[2] : k & 1 ? B[2] : B[5], x + M.sin(c) * (w - 1.5) * s, y0 - j, (0.8 + 1.8 * M.cos(c)) * s, 1); } }
      }
      function figs(g) {
        var p = pos(a, rad), q = pos(a + 180, both * 5), A = function () { if (in_ === 1 && tall < 63) body(g, me, p[0], p[1], { floor: tall < 4, up: y }); }, D = function () { if (in_ === 1 && tall < 63) body(g, he, q[0] + out, q[1], { floor: tall < 4 }); }; if (p[1] > q[1] - (both ? 2 : 0)) { A(); D(); } else { D(); A(); }
      }
      paint(function (g) {
        var i, q, s = sc(0), k; ground(g); for (i = 5; i > 0; i--) { q = i * 95; lamp(g, -80 - i * 8, q, i > dim); lamp(g, 80 + i * 8, q, i > dim); lustre(g, 0, q + 40, i > dim); } cloth(g, wide * (1 - wind) + 20 * wind * (tall > 1 ? 1 : 0)); if (!in_ && hand < 0) return;
        for (i = arcs.length - 1; i >= 0; i--) { q = arcs[i]; k = (clock - q.t) / 0.16; if (k > 1) { arcs.splice(i, 1); continue; } if (q.b < 0) sweep(g, q, k, s); }
        figs(g); for (i = 0; i < arcs.length; i++) if (arcs[i].b >= 0) sweep(g, arcs[i], (clock - arcs[i].t) / 0.16, s);
        wound(g, tall); if (sword) { q = sword; bar(g, S[4], q.x - M.cos(q.r) * 16, q.y - M.sin(q.r) * 16, q.x + M.cos(q.r) * 14, q.y + M.sin(q.r) * 14, 1.5); bar(g, G[2], q.x - M.cos(q.r) * 22, q.y - M.sin(q.r) * 22, q.x - M.cos(q.r) * 16, q.y - M.sin(q.r) * 16, 2); }
        bits(g); if (out && in_ === 2) body(g, he, out, hand, { floor: true });
      });
      function sweep(g, q, k, s) { var i, u, w; for (i = 0; i < 80; i++) { u = i / 80; if (u < k * 0.7) continue; w = q.f + (q.g - q.f) * u; box(g, u > 0.8 ? WHITE : S[4], q.x + M.cos(w) * q.r * s, q.y + M.sin(w) * q.r * 0.8 * s, M.max(0.5, 4 * M.sin(u * PI) * (1 - k * 0.6)) * s, 1.2 * s); } }
      aim(me, 0); aim(he, 180); he.oh = [20, 34, 0]; rad = 38; K.play(me, 'tell_S', 0.4, 0, 3);
      yield* run(0.55, function (u) { C.z = -66 + 8 * u; });
      while (n < 20) {
        var b = TWENTY[n], gap = n < 1 ? 0.55 : M.max(0.2, 0.66 - n * 0.026), a0 = a, a1 = b[0], r0 = rad, y0 = y, f0 = face, f1, W1 = ANSWER[b[3]], fists = n > 8, p, s1, cp;
        while (a1 - a0 > 180) a1 -= 360; while (a1 - a0 < -180) a1 += 360; f1 = a1; while (f1 - f0 > 180) f1 -= 360; while (f1 - f0 < -180) f1 += 360;
        K.play(me, b[1] ? 'air' : n % 3 === 1 ? 'dash' : 'sprint', 0.2); if (n) sfx('dash', 0.8 + n * 0.02, 0.5);
        yield* run(gap * 0.56, function (u, dt) { var e = io(u); a = mix(a0, a1, e); rad = mix(r0, n ? b[1] ? 26 : 25 : 55, e) + 24 * M.sin(u * PI); y = mix(y0, b[1], e) + (n % 2 ? 10 : 4) * M.sin(u * PI); aim(me, a + 180); face = mix(f0, f1, io(at(u, 0.2, 1))); aim(he, face); he.oh[2] = 1 - 0.7 * M.sin(u * PI); C.x += ((n ? M.cos(a * PI / 180) * 8 * at(n, 0, 6) : -20) - C.x) * M.min(1, dt * 7); });
        K.cut(me, b[2], 0.05); K.play(he, W1[1], W1[1] === 'stand' ? 0 : 0.3); yield* run(0.05); a = a1; face = f1; he.oh = [W1[0][0], W1[0][1], 1]; he.nod = b[3] === 3 ? 14 : -4;
        n++; p = pos(a, 14); s1 = sc(0); cp = [px(p[0], p[1]), py(p[1]) - (W1[0][1]) * s1]; sfx(fists ? 'hit' : n % 4 === 0 ? 'clash_s' : 'clang', 0.75 + noise(n) * 0.5, 1); if (n % 5 === 0) sfx('land', 0.7, 0.8); sfx('whoosh_f', 1.5, 0.3); sh = 3 + n * 0.12;
        if (n > 1) arcs.push({ x: cp[0], y: cp[1], r: 24, f: (a > 90 && a < 270 || a < -90 ? PI : 0) + (n & 1 ? -1.5 : 1.5), g: (a > 90 && a < 270 || a < -90 ? PI : 0) + (n & 1 ? 1.1 : -1.1), t: clock, b: p[1] }); spill(cp[0], cp[1], fists ? 3 : 7, fists ? B[4] : G[4], -PI / 2, 120, 260, 3);
        spin += 0.35; vs = 1; K.hold(n === 1 ? 0.2 : 0.03);
        if (n === 1) { if (K.hit.hush) K.hit.hush(0.5, 0.9); K.pose(me, 'thrust', R.Art.anim(me.who, 'thrust').contact); yield* run(0.85, function (u) { he.nod = -8 * u; rad = 55 - 1.5 * at(u, 0.15, 1) + (u > 0.25 && u < 0.8 ? 0.6 * M.sin(u * 70) : 0); if (u > 0.3 && !flash) { flash = 1; sfx('lock', 1.2, 0.5); } }); flash = 0; }                                   // in its open hand
        if (n === 9) { me.bare = 1; sword = { x: cp[0], y: cp[1], r: 0 }; sfx('parry', 0.8, 1); K.hold(0.08); var sx = cp[0], sy = cp[1]; i2 = clock; }      // that was your sword
        yield* run(gap * 0.38, function (u, dt) { rad += 26 * dt; spin += dt * 1.5; if (sword) fly(dt); });
        if (n > 13) rad = M.max(18, rad);
      }
      function fly(dt) { sword.x += 150 * dt; sword.y += (-190 + 420 * (clock - i2)) * dt; sword.r += 17 * dt; if (sword.y > H * 0.75 && !sword.down) { sword.down = 1; sfx('clank', 0.8, 0.5); } if (sword.y > H + 40 || sword.x > 220) sword = null; }
      // the last one goes nowhere. It has your hand, and your elbow, and your shoulder, and you
      aim(he, 180); a = 180; var z0 = C.z, x0 = C.x, r1 = rad; K.play(me, 'caught'); me.nod = 0; sfx('yank', 0.8, 0.6);
      for (i = 0; i < 4; i++) { he.oh = [[17, 34], [14, 30], [11, 34], [9, 32]][i].concat(1); if (i) he.ah = [[0, 0], [12, 24], [11, 25], [9, 24]][i].concat(1); K.play(me, ['caught', 'stagger', 'swept', 'stand'][i], 0.2); sfx('bow', 1.3 - i * 0.12, 0.8); sfx('lock', 0.9 - i * 0.1, 0.6); sh = 1.5; var rr = rad; yield* run(0.26, function (u) { rad = mix(rr, [22, 17, 13, 8][i], K.eOut(u)); y = y * (1 - u); C.x = mix(x0, 0, (i + u) / 4); C.z = mix(z0, -52, (i + u) / 4); me.nod = 5 * (i + u); he.nod = 4 * (i + u); }); }
      K.play(me, 'stand'); me.oh = [6, 17, 1]; me.ah = [4, 16, 1]; me.nod = 26; he.nod = 16; both = 1; if (K.hit.hush) K.hit.hush(0.8, 0.9); yield* run(0.7, function (u) { rad = 8; C.z = -52 + 4 * u; });
      // it holds you. Then the two of you begin to turn, and the cloth comes too
      var step = 0; yield* run(4.7, function (u, dt) {
        var v = u < 0.75 ? 60 + 330 * io(u / 0.75) : 390 * (1 - io((u - 0.75) / 0.25)); a += v * dt; aim(me, a + 180); aim(he, a); spin += v * dt * PI / 180; wind = io(at(u, 0.08, 0.5)); tall = 66 * io(at(u, 0.14, 0.74)); C.z = mix(-48, -60, u); dim = M.floor(u * 5);
        if (M.floor(a / 180) !== step) { step = M.floor(a / 180); sfx(step % 2 ? 'whoosh_f' : 'bow', 0.7 + u * 0.3, 0.5); }
      });
      in_ = 0; yield* run(0.7);                                    // it stands still
      // one of you comes out
      hand = 9; he.oh = he.ah = null; he.nod = 0; K.play(he, 'walk'); aim(he, 0); in_ = 2; me.hidden = true; out = 8; sfx('step', 1.2, 0.4);
      yield* run(0.85, function (u) { out = 8 + 27 * u; hand = mix(12, -4, u); if (u > 0.5 && !flash) { flash = 1; sfx('step', 1.1, 0.4); } }); K.play(he, 'stand'); yield* run(0.35, function (u) { aim(he, 180 * io(u)); if (u >= 1) aim(he, 180); });
      he.oh = [18, 60, 0]; for (i = 0; i < 3; i++) {
        var t0 = tall, t1 = [40, 17, 0][i]; yield* run(0.24, function (u) { he.oh[2] = i ? 1 : io(u); he.oh[0] = 18 + i * 3; he.oh[1] = mix(i ? t0 * 0.6 : 50, t0 * 0.9 + 4, io(u)); }); sfx('bow', 0.9 - i * 0.12, 1); if (i === 2) K.play(he, 'host10', 0.5);
        yield* run(0.55, function (u) { var e = io(u); tall = mix(t0, t1, e); he.oh[1] = M.max(4, tall * 0.9 + 2); wide = 74; wind = i < 2 ? 1 - 0.25 * (i + e) * 0.5 : mix(0.75, 0, e); spin += 0.01; });
        if (i === 2) { T.hurt(); sh = 2; sfx('final_blow', 0.55, 0.7, { to: 'p' }); }
      }
      he.oh = [22, 5, 1]; yield* run(1.3, function (u) { he.oh[0] = 20 + 9 * M.sin(u * 9); C.z = mix(-60, -52, io(u)); }); sfx('bow', 1, 0.5); he.oh = null; K.play(he, 'stand'); yield* run(0.5);      // one last fold
      sfx('candle_out', 0.8, 0.9); dim = 9; K.play(he, 'walk'); yield* run(0.8, function (u) { aim(he, 180 - 180 * io(at(u, 0, 0.5))); out += 0.35; });
    };
    // ================================================================ F: THE HAND
    // Above the floor it is as it was, below the floor it is the other way round; and it is the picture that turns. Colours: sky, what stands in it, the floor, the light
    var LAND = [[N[0], N[1], N[2], G[3]], [Q.stone[1], Q.stone[3], B[2], B[4]], [N[2], N[4], S[4], S[5]], [Q.ember[0], Q.ember[1], Q.ember[3], Q.ember[4]], [V[0], V[2], V[4], B[4]], [W[1], W[2], G[3], G[5]], [Q.cloth[0], Q.cloth[2], Q.cloth[4], Q.cloth[5]], [N[0], N[0], N[2], B[4]]];
    T.F = function* () {
      var me = you('stand'), he = it('kneel', { hip: 1 }), me2 = you('kneel', { bare: 1 }), he2 = it('stand', { hip: 1 }), up = { me: me, he: he, i: 0 }, down = { me: me2, he: he2, i: 1 }, rot = 0, m = 1, Z = 2, flat = 0, line = [], show = 1, dark = 0, k, fade = 0, i;
      // where they stand: X from the middle, the one who gives the hand on the left
      function rest(q, giver) { q.me.y1 = q.he.y1 = 0; q.me.turn = q.he.turn = 0; q.mx = giver === 'he' ? 15 : -15; q.hx = -q.mx; q.me.flip = q.mx > 0; q.he.flip = q.hx > 0; q.me.yaw = q.he.yaw = 0; q.me.nod = q.he.nod = 0; q.me.look = 0; q.me.haste = 1; q.me.hidden = false; }
      rest(up, 'me'); rest(down, 'he');
      function land(g, q) {
        var L = LAND[q.i], i, k, x, y; box(g, L[0], -330, -330, 660, 330);
        if (q.i === 0 || q.i === 7) { for (i = 0; i < 4; i++) { x = 42 + i * 34; if (q.i === 0) { shape(g, L[1], L[3], -x); shape(g, L[1], L[3], x); } } if (q.i === 7) { oval(g, N[1], 0, 0, 90, 9); } }
        else if (q.i === 1) { for (i = -4; i < 5; i++) { x = i * 46; box(g, L[1], x - 7, -190, 14, 190); box(g, L[1], x - 10, -8, 20, 8); for (y = 0; y < 23; y += 1) { box(g, L[1], x + 7, -190 - y + 0, 23 - M.sqrt(M.max(0, 529 - (22 - y) * (22 - y))), 1.5); box(g, L[1], x + 39 - 23 + M.sqrt(M.max(0, 529 - (22 - y) * (22 - y))), -190 - y, 23 - M.sqrt(M.max(0, 529 - (22 - y) * (22 - y))), 1.5); } } box(g, L[1], -330, -330, 660, 118); oval(g, L[3], 0, -128, 13, 17); }
        else if (q.i === 2) { oval(g, L[3], 44, -138, 17, 17); for (i = -5; i < 6; i++) { x = i * 34; y = 60 + noise(i + 9) * 90; box(g, L[1], x - 12, -y, 24, y); for (k = 0; k < 12; k++) box(g, L[1], x - 12 + k, -y - k * 2.2, 24 - k * 2, 2.4); } for (i = 0; i < 40; i++) { y = (noise(i) * 300 + clock * 260) % 300; box(g, L[2], (noise(i + 50) - 0.5) * 300 - y * 0.12, -300 + y, 0.5, 8); } }
        else if (q.i === 3) { for (i = -3; i < 4; i++) { x = i * 58; for (k = 0; k < 46; k++) box(g, L[1], x - 22 * M.sqrt(1 - (k / 46) * (k / 46)), -70 - k, 44 * M.sqrt(1 - (k / 46) * (k / 46)), 1.5); box(g, L[1], x - 22, -70, 44, 70); box(g, L[2], x - 9, -26, 18, 26); box(g, L[3], x - 5, -14 - (M.floor(clock * 8 + i) & 1) * 2, 10, 16); } }
        else if (q.i === 4) { for (i = -7; i < 8; i++) { x = i * 24; box(g, i & 1 ? L[1] : L[0], x - 12, -330, 24, 330); box(g, V[1], x - 12, -330, 3, 330); } for (i = -7; i < 8; i++) oval(g, L[1], i * 24, -206 , 16, 12); }
        else if (q.i === 5) { for (i = -3; i < 4; i++) { x = i * 50; bar(g, L[1], x, 0, x + noise(i + 3) * 8, -130, 5); for (k = 0; k < 7; k++) bar(g, L[1], x + 2, -44 - k * 13, x + (k & 1 ? 1 : -1) * (30 - k * 3), -70 - k * 15, 2); } for (i = 0; i < 26; i++) { y = (noise(i) * 220 + clock * 26) % 220; box(g, L[2], (noise(i + 50) - 0.5) * 260 + M.sin(clock * 2 + i) * 6, -220 + y, 2, 1.5); } }
        else { oval(g, L[2], 0, -84, 62, 62); for (i = -3; i < 4; i++) box(g, L[1], -330, -84 + i * 14 + 5, 660, 3 + i); }
        box(g, L[2], -330, -1, 660, 2);
      }
      function view(g, q) { g.save(); if (q.i % 7) g.scale(0.62, 0.42); else g.scale(1, 0.92); land(g, q); g.restore(); }
      function shape(g, c, f, x) { box(g, G[1], x - 0.8, -70, 1.6, 70); box(g, G[2], x - 6, -71, 12, 1.5); for (var i = -1; i < 2; i++) { box(g, B[4], x + i * 5 - 1, -77, 2, 6); if (!dark) box(g, f, x + i * 5 - 1, -82 - (M.floor(clock * 8 + i + x) & 1), 2, 5); } }
      function pair(g, q) {
        var L = LAND[q.i], c = flat && q === up ? L[0] : null, a = q.top === 'me' ? [q.he, q.hx, q.me, q.mx] : [q.me, q.mx, q.he, q.hx], i; if (c !== null) { box(g, L[3], -330, -330, 660, 330); }
        for (i = 0; i < 4; i += 2) if (!a[i].hidden) fig(g, a[i], a[i + 1], -1 - (a[i].y1 || 0), 1, c !== null && a[i] === q.he ? B[5] === L[3] ? INK : c : c, a[i].turn);
        if (q === up) for (i = line.length - 1; i >= 0; i--) { var l = line[i], u = (clock - l[6]) / l[7]; if (u > 1) { line.splice(i, 1); continue; } bar(g, c !== null ? Q.cloth[4] : l[5], mix(l[0], l[2], u * u), mix(l[1], l[3], u * u), l[2], l[3], l[4] * (1 - u * 0.7)); }
      }
      paint(function (g, h) {
        box(g, INK, 0, 0, 180, h); g.save(); g.translate(90, M.round(h * 0.52)); g.rotate(rot); g.scale(Z, Z); g.save(); g.scale(m, 1); if (fade < 2) { view(g, up); pair(g, up); } g.restore();
        if (up.i < 7) { g.save(); g.scale(m, -1); view(g, down); pair(g, down); g.restore(); } else { g.save(); g.scale(m, 1); box(g, INK, -330, 1, 660, 330); if (!fade) { fig(g, up.he, up.hx, 1, 1, N[1], 0, -0.9); } else if (fade === 1) fig(g, up.he, up.hx, 1, 1, N[1], 0, -0.9); g.restore(); }
        g.restore(); bits(g);
      });
      function screen(x, y) { return [90 + x * m * Z, H * 0.52 + y * Z]; }
      function cutl(a, b, c1, d, th, sec) { line.push([a, b, c1, d, th || 3, B[5], clock, sec || 0.22]); }
      function blood(x, y, n, dir) { var p = screen(x, y); spill(p[0], p[1], n, Q.cloth[4], m < 0 ? PI - dir : dir, 150, 330, 1.6); }
      // over it goes: what was under the floor is the world now
      function* over(sec, next) {
        var o; sfx('whoosh_f', 0.55 + 0.05 * up.i, 1); sfx('mind', 0.6 + up.i * 0.07, 0.7); yield* run(sec, function (u) { rot = PI * M.pow(u, 0.5) * io(u) * (m); Z = 2 - 0.35 * M.sin(u * PI); });
        rot = 0; Z = 2; o = up; up = down; down = o; m = -m; line.length = 0; drops.length = 0; sh = 4; sfx('land', 0.7 + up.i * 0.05, 0.7);
        down.i = next; rest(down, 'he'); down.me.bare = 1; down.me.oh = [15, 21, 1]; down.he.oh = [15, 25, 1]; down.he.hip = 1; down.he.ah = null; K.play(down.me, 'kneel'); K.play(down.he, 'stand'); if (next === 8) down.me.hidden = down.he.hidden = true;
      }
      function touch(q) { q.me.oh = [15, 21, 1]; q.he.oh = [15, 25, 1]; }
      // you have won, and it kneels before you with its hand out
      he.oh = [4, 14, 1]; me2.oh = [15, 21, 1]; he2.oh = [15, 25, 1]; K.pose(he, 'stagger', 1); K.play(me, 'tell_S', 0.3, 0, 3); up.mx = -34; Z = 2;
      yield* run(0.3); K.cut(me, 'slash2', 0.07); yield* run(0.07); up.mx = -22; cutl(-30, -50, 30, -8, 5, 0.24); sfx('hit', 0.7, 1); sh = 5; he.white = 30; K.hold(0.12); K.play(he, 'kneel', 0.45); yield* run(0.7, function (u) { up.mx = mix(-22, -24, u); }); sfx('step', 0.7, 0.5);
      K.play(me, 'stand'); yield* run(0.25); he.nod = -10; yield* run(0.6, function (u) { he.oh = [mix(4, 17, io(u)), mix(14, 23, io(u)), 1]; }); yield* run(0.2);
      K.play(me, 'walk'); me.oh = [6, 14, 0]; yield* run(0.75, function (u) { up.mx = mix(-24, -15, u); me.oh = [mix(6, 15, io(u)), mix(14, 24, io(u)), io(at(u, 0.3, 1))]; }); K.play(me, 'stand'); sfx('tick', 0.7, 0.9); yield* run(0.3);
      yield* over(0.75, 2);
      // Six times. It is your own ending, each time done to you. p: how fast. mx falls to the right, it stands on the left
      var FIN = [
        function* (p) { K.play(up.he, 'bow', 0.4 * p, 0, 2); K.play(up.me, 'bow', 0.4 * p, 0, 2); sfx('bow', 1, 0.8); yield* run(0.5 * p); up.he.hip = 0; K.cut(up.he, 'thrust', 0.06); yield* run(0.06); up.hx = -9; cutl(-10, -24, 74, -27, 4, 0.3); yield* struck(p, 'hit', 0, 14); },      // the bow, and the blade under it
        function* (p) { yield* run(0.3 * p, function (u) { up.hx = mix(-15, 5, io(u)); up.he.oh = [mix(15, 11, u), 27, 1]; up.he.ah = [9, 25, io(u)]; }); up.top = 'he'; yield* run(0.35 * p, function (u) { up.he.nod = 20 * u; up.me.nod = 14 * u; }); cutl(10, -20, 21, -24, 1.5, 0.35); yield* struck(p, 'stagger', 1, 5); yield* run(0.2 * p, function (u) { up.hx = mix(5, -8, u); }); },      // in its arms
        function* (p) { up.he.hip = 0; for (var i = 0; i < 6; i++) { K.cut(up.he, i % 3 === 2 ? 'thrust' : i % 2 ? 'slash2' : 'strike', 0.045); yield* run(0.05); cutl(-8, i % 2 ? -4 : -48, 44, i % 2 ? -46 : -8, 4, 0.16); up.me.white = 16; K.play(up.me, i % 2 ? 'hit' : 'stagger', 0.1); up.mx += 3; up.hx += 3; sfx('hit', 1 - i * 0.05, 1); sh = 5; blood(up.mx, -26, 5, i % 2 ? -1 : 0.2); yield* run(0.055 * p); } yield* struck(p, 'launch', 0, 12); },      // it is bored
        function* (p) { up.me.oh = null; K.play(up.me, 'walk'); up.me.flip = false; yield* run(0.42 * p, function (u) { up.mx = mix(15, 27, u); }); up.he.hip = 0; K.cut(up.he, 'dash', 0.03); yield* run(0.06, function (u) { up.hx = mix(-15, 12, u); }); K.cut(up.he, 'thrust', 0.03); yield* run(0.035); cutl(4, -26, 92, -26, 5, 0.3); yield* struck(p, 'bentback', 0, 12); },      // you had turned to go
        function* (p) { up.he.hip = 0; K.cut(up.he, 'uppercut', 0.05); yield* run(0.05); up.me.white = 20; sfx('hit', 0.9, 1); sh = 6; cutl(6, 0, 18, -90, 4, 0.2); K.play(up.me, 'launch', 0.2); yield* run(0.2 * p, function (u) { up.me.y1 = 52 * M.sin(u * PI / 2); up.me.turn = -1.4 * u; }); K.cut(up.he, 'slash2', 0.05); yield* run(0.13 * p, function (u) { up.me.y1 = 52 * (1 - u * u); up.me.turn = -1.4 - 1.7 * u; }); up.me.turn = 0; cutl(-10, -62, 40, 0, 6, 0.24); yield* struck(p, 'slam', 0, 16); },      // thrown up, and cut down
        function* (p) { up.he.hip = 0; K.pose(up.he, 'iai', 1); yield* run(0.1); up.hx = 38; K.pose(up.he, 'iai', 2); cutl(-120, -30, 130, -24, 7, 0.3); yield* struck(p, 'hit', 0, 18); }];      // through you
      function* struck(p, clip, soft, n) {
        up.me.oh = null; up.me.white = 40; K.play(up.me, clip, 0.3); sfx(soft ? 'hit' : 'final_blow', soft ? 0.5 : 0.8 + up.i * 0.07, soft ? 0.8 : 1, { to: 'p' }); flat = soft ? 0 : 1; sh = soft ? 1 : 7 + up.i; blood(up.mx, -26, n, 0); K.hold(soft ? 0.05 : 0.07 + 0.08 * p); yield* run(0.045); flat = 0; var x = up.mx; yield* run(0.2 * p + 0.04, function (u) { up.mx = x + 7 * K.eOut(u); });
        K.play(up.me, 'death', 0.5 * p + 0.1, 1); sfx('land', 0.8, 0.7);
      }
      var PACE = [1.15, 1.05, 0.72, 0.52, 0.42, 0.3];
      for (k = 0; k < 6; k++) {
        var p = PACE[k], who_ = up, j = k; touch(up); up.top = 'me';
        // it pulls you to your feet
        sfx('bow', 1.1 + k * 0.05, 0.6); K.play(up.me, 'rise', 0.45 * p); yield* run(0.5 * p, function (u) { up.me.oh = [15, mix(21, 24, u), 1]; up.he.oh = [mix(15, 13, M.sin(u * PI)), mix(25, 30, M.sin(u * PI)), 1]; up.hx = -15 - 3 * M.sin(u * PI); up.he.nod = 6; }); K.play(up.me, 'stand'); up.he.nod = 0; yield* run(0.16 * p);
        yield* FIN[k](p); yield* run(0.34 * p);
        up.he.ah = null; up.he.hip = 1; K.play(up.he, 'stand'); var hx0 = up.hx, mm = up.mx; up.he.oh = [15, 25, 0]; up.he.flip = up.hx > up.mx; yield* run(0.22 * p, function (u) { up.he.oh[2] = u; });      // and there is its hand again
        yield* over(M.max(0.24, 0.62 - k * 0.08), k < 5 ? k + 3 : 8);
      }
      // The seventh time. There is nothing under the floor any more
      touch(up); up.top = 'he'; if (K.hit.hush) K.hit.hush(1.2, 0.95); yield* run(0.6); K.play(up.me, 'rise', 1.1); sfx('bow', 0.8, 0.5);
      yield* run(1.2, function (u) { up.he.oh = [mix(15, 12, M.sin(u * PI)), mix(25, 31, M.sin(u * PI)), 1]; up.me.oh = [15, mix(21, 25, u), 1]; up.he.nod = 8 * M.sin(u * PI); }); K.play(up.me, 'stand'); yield* run(0.35);
      me = up.me; he = up.he; K.play(he, 'walk'); yield* run(0.45, function (u) { up.hx = mix(-15, -7, u); me.oh = [15, 25, 1 - u]; he.oh = [mix(15, 17, u), mix(25, 29, u), 1]; he.ah = [15, 28, u]; }); me.oh = null; K.play(he, 'stand'); sfx('step', 1.2, 0.3);
      for (i = 0; i < 2; i++) { yield* run(0.42, function (u) { var w = M.sin(u * PI); he.oh = [17 + 1.5 * w, 29 - 3 * w, 1]; he.ah = [15 - 1.5 * w, 28 - 3 * w, 1]; me.nod = -5 * w; he.nod = 10; if (u >= 1) sfx('whoosh_f', 1.6, 0.22); }); }      // your collar, straight
      yield* run(0.5, function (u) { he.oh = [17, mix(29, 33, io(u)), 1]; he.ah = [15, 28, 1 - u]; }); for (i = 0; i < 2; i++) yield* run(0.2, function (u) { he.oh = [18 + 3 * M.sin(u * PI), 33 - 7 * u, 1]; });      // a speck on your shoulder
      he.ah = null; he.nod = 0; K.play(he, 'walk'); yield* run(0.7, function (u) { up.hx = mix(-7, -24, u); he.oh = [18, 28, 1 - u]; }); K.play(he, 'stand'); he.oh = null; yield* run(0.55); K.play(he, 'host10', 0.9); sfx('bow', 0.8, 0.8); yield* run(1.1); K.play(he, 'stand', 0.4);
      // it does nothing. You do it by yourself
      yield* run(0.5); K.play(me, 'lookhands7', 1); yield* run(0.9); sfx('hunt_heart', 1, 0.8, { rate: 0 }); K.play(me, 'stagger', 0.9); yield* run(0.75, function (u) { up.mx = 15 + 3 * M.sin(u * 7); }); T.hurt(); sfx('final_blow', 0.6, 0.8, { to: 'p' }); K.play(me, 'death', 1.5); var x9 = up.mx; yield* run(0.75, function (u) { up.mx = x9 + 3 * u; }); sfx('land', 0.5, 1); sh = 3; fade = 1;
      he.oh = [15, 25, 0]; yield* run(1.3, function (u) { he.oh[2] = io(at(u, 0.3, 0.8)); Z = 2 + 0.15 * u; }); fade = 2; sfx('candle_out', 0.7, 1); yield* run(0.4);
    };
    T.end = function () { st.wild = null; st.p.hidden = true; };
    return T;
  }

  function* play(o, move, c) {
    var st = o.st || o, K = st.kit, T = direct(st, c), P = st.p, V = st.r;
    yield* st.quick((function* () {
      try { K.reset(); st.stance = null; yield* (T[move] || T.S)(); } finally { T.hurt(); T.end(); K.ts(1); K.black(1); K.cam.hold = null; K.cam.zf = 0; }
    })());
    P.hidden = true; V.hidden = false; K.black(1);
  }
  R.Lie7End = { play: play, who: who };
})(globalThis.RIVAL = globalThis.RIVAL || {});
