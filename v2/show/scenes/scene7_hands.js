// SHOW ME MY RIVAL - straight hands: the hunt's fourth stage, once he has thrown his sword away (body k8b). Movement and drawing only; no dice of the game.
//   beating 4  THROWN   across a country, and he is there before you; back through your own holes; past the moon; by the ankles, round and round, until the earth goes
//                       round with it; the moon; and down at his feet. The camera goes from his fist to the whole earth. R.Beat7.more[4], the same contract as the others (scene7_beat.js), and
//                       c.pin: true: it ends with you on your back and him over you, and nobody gets up (the pin goes on from there)
//   R.Hands7.enter(st) the way in: the sword goes over his shoulder, over the horizon    R.Hands7.bare(st, on) his sword is gone / is back
// To film: node tools/film_beat7.js 4 (SHORT=1, FLIP=1, VIDEO=file.mp4), node tools/film_hunt7.js enter4
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, INK = Q.night[0], G1 = Q.steel[0], G2 = Q.stone[4], G3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var PAGE = [[WHITE, INK, G3, PAPER], [INK, PAPER, G1, G2], [RED, INK, DARK, DARK], [PAPER, INK, G2, G3]];      // the page, what stands on it, what flies past, the ground
  function bare(st, on) { var V = st.r, c = V.clip; if (V.who !== (on ? 'k8' : 'k8b')) return; V.who = on ? 'k8b' : 'k8'; st.kit.play(V, c === 'idle' ? 'idle' : 'stand'); }

  R.Beat7 = R.Beat7 || {}; R.Beat7.more = R.Beat7.more || {};
  R.Beat7.more[4] = function (st, U) {
    var K = st.kit, P = st.p, V = st.r, sfx = K.sfx, box = U.box, bar = U.bar, disc = U.disc, noise = U.noise, mix = U.mix, clamp = U.clamp, HOLE = null, SH = R.HuntSheets || null, RW = 24000, LANDS = [], TOWN = [], i, j, k, a, r;
    // the world is a ball, and he stands on top of it. One picture for every size: from his belt (z 1.7) to the whole of it (z 0.003)
    for (j = 0; j < 8; j++) { LANDS.push([]); for (i = 0; i < 34; i++) { a = i * PI / 17; r = (j ? 2300 + noise(j * 7) * 4600 : 6300) * (0.84 + 0.13 * M.sin(a * 3 + j) + 0.16 * noise(i + j * 40)); LANDS[j].push([(j ? M.cos(j * 0.92) * (13500 + j % 3 * 3600) : 4300) + M.cos(a) * r, (j ? M.sin(j * 0.92) * (13500 + j % 3 * 3600) : 300) + M.sin(a) * r]); k = LANDS[j][i]; a = M.min(1, RW * 0.965 / M.hypot(k[0], k[1])); k[0] *= a; k[1] *= a; } }
    var KIND = [[44, 130, 1], [60, 84, 4], [50, 118, 1], [66, 92, 0], [40, 150, 1], [44, 80, 2]];
    for (i = 0; i < 150; i++) { r = 170 * M.exp(noise(i + 3) * 3.9); a = noise(i + 77) * 2 * PI; if (r < 1500 && M.sin(a) > -0.05) a = -a; TOWN.push([M.cos(a) * r * (a > 1.6 && a < 4.7 ? 0.35 : 1), M.sin(a) * r * 0.8 - (r < 1500 ? 30 : 0), KIND[i % 6], 0.8 + noise(i + 9) * 0.5, r / 2600]); }
    TOWN = TOWN.filter(function (o) { return o[0] > -1300 && M.abs(o[1]) < 3600; }).sort(function (p, q) { return p[1] - q[1]; });

    return function* (c) {
      var s = c.short, sw = !!(st.opts && st.opts.swap), H = 330, z = 1.7, ox = 90, oy = 0.64, pit = 0.05, sn = 0, cs = 1, rot = 0, sunAt = [104, 0.36, 58, RED], vx = 0, vy = 0, vf = false, px = 40, py = 0, pt = 0, pf = true, town = [], over = 0, lines = 0, swing = 0, th = 0, v = 5, thread = null, ring = 0, arms = 0, step = 0, sky = 0, i, k, u0, x0, n;
      // a place on the ball: x, d towards us, h above the ground. at[2]: is it on this side of it
      function at(x, d, h) {
        var q, e, y; if (rot) { q = x * M.cos(rot) - d * M.sin(rot); d = x * M.sin(rot) + d * M.cos(rot); x = q; }
        e = M.sqrt(M.max(0, RW * RW - x * x - d * d)); y = oy * H + ((RW - e) * cs + d * sn - (h || 0) * cs) * z; q = d * cs + e * sn > 0; if (!q) y = oy * H + (RW * cs - M.sqrt(M.max(0, RW * RW - x * x))) * z; return [ox + x * z, y, q];
      }
      function poly(g, col, p, paint) {      // paint: { n: which sheet, x, y }
        if (paint) SH.fill(g, paint.n, paint.x, paint.y); var y, i, q, w, x, a = H, b = 0; for (i = 0; i < p.length; i++) { a = M.min(a, p[i][1]); b = M.max(b, p[i][1]); }
        for (y = M.max(0, M.floor(a)); y < M.min(H, b); y++) { x = []; for (i = 0; i < p.length; i++) { q = p[i]; w = p[(i + 1) % p.length]; if (q[1] <= y !== w[1] <= y) x.push(q[0] + (y - q[1]) / (w[1] - q[1]) * (w[0] - q[0])); } x.sort(function (a, b) { return a - b; }); for (i = 0; i + 1 < x.length; i += 2) { q = clamp(x[i], -1, 181); w = clamp(x[i + 1], -1, 181); if (w > q) { if (paint) g.fillRect(M.round(q), y, M.max(1, M.round(w - q)), 1); else box(g, col, q, y, w - q, 1); } } }
      }
      function round(x, r, h) { for (var l = [], i = 0; i < 40; i++) l.push(at(x + M.cos(i * PI / 20) * r, M.sin(i * PI / 20) * r, h)); return l; }
      function trace(g, col, l, w) { for (var i = 1; i < l.length; i++) if (l[i][2] && l[i - 1][2]) bar(g, col, l[i - 1][0], l[i - 1][1], l[i][0], l[i][1], w); }
      function build() { town = TOWN.map(function (o) { return { x: o[0], d: o[1], q: o[2], s: o[3], far: o[4], b: 0 }; }); }
      function hut(g, o) {
        var p = at(o.x, o.d), m = (o.near ? z : M.min(z, 0.34)) * (o.s + (o.far || 0) * clamp(0.12 / z - 1, 0, 1)), w = o.q[0] * m, h = o.q[1] * m, i, a, e, t = o.b; if (!p[2] || p[0] < -80 - w || p[0] > 260 || p[1] < -20 || p[1] - h > H + 20) return;
        if (!t) { if (o.near && !o.hole && SH) { box(g, INK, p[0], p[1] - h, w, h); box(g, G1, p[0] + w * 0.6, p[1] - h, w * 0.4, h); box(g, G3, p[0], p[1] - h, 2, h); box(g, G2, p[0], p[1] - h, w, 1.5); for (i = 0; i < 40; i++) { e = p[1] - h + 8 + M.floor(i / 5) * 15; if (e > p[1] - 8) break; if (noise(i + o.x) > 0.42) box(g, noise(i * 3 + o.x) > 0.94 ? RED : PAPER, p[0] + w * (0.1 + 0.18 * (i % 5)), e, 4, 7); } for (i = 0; i < 9; i++) box(g, Q.steel[1], p[0] + w * noise(i + o.x), p[1] - h * noise(i + 4), w * 0.12, 1); }
          else if (o.near && !o.hole) { box(g, G2, p[0], p[1] - h, w, h); for (i = 0; i < 6; i++) box(g, WHITE, p[0] + w * (0.2 + 0.4 * (i & 1)), p[1] - h + 9 + (i >> 1) * 22, 5, 9); } else if (m > 0.2) { g.save(); g.translate(M.round(p[0]), M.round(p[1])); g.scale(m, m); U.house(g, o.q, 0, 0); g.restore(); } else { w = M.max(1.5, w); h = M.max(2, h * M.max(0.6, cs)); box(g, INK, p[0], p[1] - h, w, h); if (h > 5) box(g, o.q[2] === 2 ? RED : G2, p[0] + w * 0.6, p[1] - h, w * 0.4, h); } }
        else { box(g, INK, p[0], p[1] - h * 0.14, w, h * 0.14); if (t < 0.7) for (i = 0; i < (m > 0.2 ? 14 : 4); i++) { a = noise(i + o.x); e = M.max(1, (4 + a * 14) * m); if (SH && m > 0.2) { SH.chunk(g, i, p[0] + noise(i) * w + (a - 0.4) * 340 * M.max(z, 0.12) * t, p[1] - noise(i + 3) * h - 190 * a * t + 420 * t * t, i % 4 === 0); if (i % 5 === 0) SH.puff(g, i, p[0] + noise(i) * w, p[1] - 10 - 40 * t * a, 8 + 20 * t, i % 3); continue; } box(g, i % 5 ? INK : RED, p[0] + noise(i) * w + (a - 0.4) * 340 * M.max(z, 0.12) * t, p[1] - noise(i + 3) * h - 190 * a * t + 420 * t * t, e, e * 0.7); } }
        if (o.hole && !t) U.fig(g, HOLE, p[0] + w / 2, p[1] - 24 * z, z * 1.2, WHITE, 0.4, true);
      }
      function world(g) {
        var i, k, a, b, p, q, R0 = RW * z, far = clamp(M.log(0.05 / z) / 1.5, 0, 1), top = oy * H + (RW * cs - RW) * z;
        if (SH && far >= 1) SH.page(g, 'space'); else box(g, WHITE, 0, 0, 180, H); if (far < 1) disc(g, SH ? RED : sunAt[3], sunAt[0], H * sunAt[1], sunAt[2], H);
        if (SH && far < 1) { if (lines) SH.tile(g, 'streak', -ox * 1.3, 0); if (z > 0.12) { SH.strip(g, 'far', -ox * 0.25, top + 4); SH.strip(g, z > 0.5 ? 'ruin' : 'town', -ox * 0.5 + 90, top + 3); } }
        if (far > 0 && SH) { if (far < 1) { g.save(); g.beginPath(); for (i = 0; i < 60; i++) { a = far * H + (noise(i + 5) - 0.5) * 40; if (a > 0) g.rect(i * 3, -20, 3, a + 20); } g.clip(); SH.page(g, 'space'); g.restore(); } }
        else if (far > 0) { for (i = 0; i < 45; i++) { a = far >= 1 ? H : far * H + (noise(i + 5) - 0.5) * 50; if (a > 0) box(g, INK, i * 4, 0, 4, a); } for (i = 0; i < 60; i++) { a = noise(i + 70) * H; if (a < far * H - 30) box(g, i % 8 ? G2 : WHITE, noise(i + 9) * 180, a, 1, 1); } }
        if (sky && SH) SH.orb(g, 'moon', 140, H * 0.2, 25); else if (sky) { disc(g, PAPER, 140, H * 0.2, 25, H); for (i = 0; i < 5; i++) disc(g, G3, 128 + noise(i + 4) * 24, H * 0.2 - 14 + noise(i + 21) * 28, 2 + noise(i) * 4, H); }
        if (SH && z > 0.5 && top > H * 0.42) SH.strip(g, 'ground', -ox, top); else if (SH) { SH.fill(g, z > 0.12 ? 'land' : 'sea', ox, oy * H); if (R0 > 700) for (i = 0; i < 180; i += 2) { a = (i - ox) / z; if (M.abs(a) < RW) { b = M.round(oy * H + (RW * cs - M.sqrt(RW * RW - a * a)) * z); g.fillRect(i, b, 2, H - b + 12); } } else { b = R0 + 1.5; q = oy * H + RW * cs * z; disc(g, G2, ox, q, b, H); SH.fill(g, 'sea', ox, oy * H); for (i = -M.floor(R0); i <= R0; i++) { a = M.sqrt(R0 * R0 - i * i); g.fillRect(M.round(ox - a), M.round(q + i), M.round(2 * a), 1); } } }
        else if (R0 > 700) { for (i = 0; i < 180; i += 2) { a = (i - ox) / z; if (M.abs(a) < RW) { b = oy * H + (RW * cs - M.sqrt(RW * RW - a * a)) * z; box(g, z > 0.05 ? PAPER : G1, i, b, 2, H - b); } } } else { disc(g, WHITE, ox, oy * H + RW * cs * z, R0 + 1.5, H); disc(g, G1, ox, oy * H + RW * cs * z, R0, H); }
        if (z < 0.05) for (i = 0; i < 26; i++) { p = at((noise(i + 5) - 0.5) * RW * 1.3, (noise(i + 15) - 0.5) * RW * 1.3); if (p[2]) box(g, G2, p[0], p[1], 5, 1); }
        if (z < 0.12) for (i = z < 0.02 ? 7 : 0; i >= 0; i--) { p = LANDS[i].map(function (q) { return at(q[0], q[1]); }); poly(g, PAPER, p, SH ? { n: 'land', x: ox + i * 40, y: oy * H + i * 90 } : null); if (z > 0.004) { p.push(p[0]); trace(g, INK, p, SH ? 2 : 1); } }
        if (z > 0.12) for (i = 0; i < 180; i += 2) { a = (i - ox) / z; box(g, INK, i, oy * H + (RW * cs - M.sqrt(RW * RW - a * a)) * z, 2, z > 0.5 ? 2.5 : 1); }
        if (!SH) for (i = 0; i < 90; i++) { a = noise(i + 40) * 2 * PI; b = 40 * M.exp(noise(i + 60) * 4.7); p = at(M.cos(a) * b + 200, M.sin(a) * b); if (p[2] && b * z > 12) box(g, i % 4 ? G3 : G2, p[0], p[1], M.max(1, b * z * 0.22), M.max(1, b * z * 0.012)); }
        if (z < 0.6 && z > 0.005) { p = []; q = []; for (i = 0; i < 20; i++) { p.push(at(-1400 + i * 620, 160 + M.sin(i * 0.9) * 420)); q.push(at(2700 + M.sin(i * 0.8) * 700, -5200 + i * 580)); } trace(g, G2, p, M.max(1, 30 * z)); trace(g, INK, q, M.max(1.5, 110 * z)); }      // a road, a river
        if (z < 0.3 && z > 0.006) for (i = 0; i < 9; i++) { p = at(5200 + i * 420 + noise(i) * 300, -3300 + noise(i + 6) * 1500); a = (700 + noise(i + 2) * 700) * z * 1.2; if (p[2]) for (k = 0; k < a; k++) { box(g, INK, p[0] - k * 0.8, p[1] - a + k, k * 1.6, 1); box(g, k < a * 0.35 ? WHITE : G2, p[0], p[1] - a + k, k * 0.8, 1); } }
        if (swing && z < 0.4) poly(g, G3, round(0, swing * 0.96), SH ? { n: 'sea', x: ox + 30, y: oy * H + 70 } : null);      // mown
        if (lines && !SH) for (i = 0; i < 18; i++) { a = ((noise(i) * 460 + ox * (0.8 + noise(i + 3) * 0.6)) % 460 + 460) % 460 - 140; box(g, i % 5 ? G3 : INK, a, noise(i + 50) * H * 0.62, 50 + noise(i + 8) * 90, i % 5 ? 1 : 2); }
      }
      function man(g, A, x, d, h, turn, flip) {
        var p = at(x, d, h), m = M.max(z, 0.34); if (z < 0.035) { box(g, WHITE, p[0] - 5, p[1] - 9, 10, 11); box(g, A === P ? RED : INK, p[0] - 3.5, p[1] - 7.5, 7, 8); return; }
        U.cut(g, A, p[0], p[1], m, null, WHITE, turn, flip);
      }
      function him(g) {
        man(g, V, vx, 0, -vy, 0, vf); if (!arms) return;      // his two arms, on this side of the hilts
        for (var i = 0, a, p; i < 4; i++) { a = i & 1 ? 7 : -7; p = X(vx); bar(g, i < 2 ? WHITE : INK, p + a * z, oy * H - 36 * z, p + a * 1.3 * z, oy * H + (py - 16) * z, (i < 2 ? 6.4 : 4.2) * z); }
      }
      function X(x) { return ox + x * z; }
      function you(g) { man(g, P, px, 0, -py, M.round(pt / (PI / 12)) * PI / 12, pf); }
      // round and round, by the ankles: th 0 is to the right, PI / 2 towards us. You lie flat on the air
      function wheel(g) {
        var c0 = M.cos(th), s0 = M.sin(th), i, j, l, n = M.floor(8 + 18 * clamp(v / 20, 0, 1)), w = [1, 0.82, 0.6], e = swing, p, q, m = M.max(z, 0.34), t = M.max(1, 0.3 / sn);
        function trail(front) { for (j = 2; j >= 0; j--) for (i = 1; i < n; i++) { if (M.sin(th - i * 0.21) >= 0 !== front) continue; l = [at(M.cos(th - i * 0.21) * e * w[j], M.sin(th - i * 0.21) * t * e * w[j], 34), at(M.cos(th - i * 0.21 + 0.22) * e * w[j], M.sin(th - i * 0.21 + 0.22) * t * e * w[j], 34)]; trace(g, j === 1 ? INK : j ? WHITE : RED, l, M.max(1, M.round(6 * (1 - i / n)))); } }
        function body() {
          p = at(0, 0, 34); q = at(c0 * e * 0.8, s0 * t * e * 0.8, 34); if (z < 0.5) { bar(g, INK, p[0], p[1], q[0], q[1], 4); bar(g, WHITE, p[0], p[1], q[0], q[1], 2); }
          if (z < 0.035) { box(g, WHITE, q[0] - 4, q[1] - 4, 8, 8); box(g, RED, q[0] - 3, q[1] - 3, 6, 6); return; }
          g.save(); g.translate(M.round(q[0]), M.round(q[1])); g.scale(M.max(0.6, M.abs(c0)), 1 + 0.25 * s0); U.cut(g, P, 0, 24 * m, m, null, WHITE, c0 > 0 ? PI / 2 : -PI / 2, c0 < 0); g.restore();
        }
        trail(false); if (s0 < 0) body(); him(g); if (s0 >= 0) body(); trail(true);
      }
      function shot() { U.paint(function (g, h) {
        var i, l, q; H = h; sn = M.sin(pit); cs = M.cos(pit); g.save(); if (U.dir() < 0) { g.translate(180, 0); g.scale(-1, 1); } world(g); for (i = 0; i < town.length; i++) hut(g, town[i]);
        if (ring) { l = round(ring[0], ring[1]); l.push(l[0]); trace(g, INK, l, 7); trace(g, WHITE, l, 5); trace(g, RED, l, 2); q = round(ring[0], ring[1] * 0.7); q.push(q[0]); trace(g, INK, q, 2); }
        if (thread) { l = thread(); trace(g, INK, l, 4); trace(g, RED, l, 2.5); }
        if (swing) wheel(g); else if (over) { you(g); him(g); } else { him(g); you(g); } U.fx(g); g.restore();
      }); }
      function card(fn) { U.wipe(); U.paint(function (g, h) { H = h; g.save(); if (U.dir() < 0) { g.translate(180, 0); g.scale(-1, 1); } fn(g); U.fx(g); g.restore(); }); }      // the shots that are nearer than a body
      function go(sec, fn) { return U.run(sec, function (u, dt) { for (var i = 0; i < town.length; i++) if (town[i].b) town[i].b += dt; if (fn) fn(u, dt); }); }
      function breaks(o, p) { if (o.b) return; o.b = 0.01; if (p) { U.quake(6); sfx(['glass_storm', 'land', 'door_burst', 'stone'][n++ & 3], p, 0.9); } }
      function star(x, y, r) { U.pop(x, y, r, RED); U.spill(x, y, 14, RED, -PI / 2, 240, 260); }
      if (!HOLE) HOLE = K.actor(P.who, 0, false); K.pose(HOLE, 'star', 0); n = 0; build();

      // ---- BODY. His fist, on the stage as it stands; and over his head
      bare(st, true); U.hand(true); try { yield* U.begin(c); } finally { U.hand(false); }
      px = 30; py = -17; K.play(V, 'catch', 0.16, 0, 3); K.play(P, 'caught'); V.trail = P.trail = 0; P.white = 0; ox = 76; town = town.filter(function (o) { return o.x * o.x + o.d * o.d > 90000; }); shot(); sfx('clash_g', 0.4, 0.8);
      yield* go(s ? 0.08 : 0.14); K.play(V, 'press', 0.26, 0, 2); K.play(P, 'dangle'); sfx('whoosh_s', 0.4, 1);
      yield* go(s ? 0.12 : 0.2, function (u) { var e = K.eOut(u); px = mix(30, 6, e); py = mix(-17, -44, e) - 14 * M.sin(u * PI); pt = PI / 2 * e; });
      K.play(V, 'press', 1, 2, 3); arms = 1; sfx('land', 0.6, 0.8); U.quake(5); if (!s) { K.play(P, 'flung', 0.6); yield* go(0.24, function (u) { pt = PI / 2 + M.sin(u * 26) * 0.14; px = 6 - 10 * u; z = 1.7 + 0.12 * u; }); }
      arms = 0; K.cut(V, 'heave', 0.1); K.play(P, 'dangle'); sfx('whoosh_f', 0.4, 1); sfx('dash', 0.5, 1); U.quake(9); yield* go(0.07, function (u) { px = mix(-4, 40, u); py = -46; pt = PI * 0.7; });

      // ---- BODY to COAST, in one pull. You are a red line across a country; the black dot under it is faster
      var A = 70, end = 10400; K.play(P, 'star'); u0 = 0; x0 = 0;
      thread = function () { for (var l = [], i = 0; i < 25; i++) l.push(at(px * i / 24, 0, 40 + A / z * M.sin(i / 24 * 2.5) * M.min(1, 0.3 / z))); return l; };
      yield* go(s ? 0.75 : 1.75, function (u, dt) {
        var o, i, q; z = 1.8 * M.pow(0.0118 / 1.8, K.eIO(u)); pit = mix(0.05, 0.72, clamp(u * 1.5 - 0.35, 0, 1)); ox = mix(76, 18, u); oy = mix(0.64, 0.6, u); px = (mix(150, 144, u) - ox) / z; if (u < 0.15) px = mix(40, px, u / 0.15); py = -40 - A / z * 0.6 * M.min(1, 0.3 / z); pt += dt * 16;
        q = clamp((u - 0.18) / 0.7, 0, 1); vx = (px * q * 1.06); vf = false; if (q && V.clip !== 'sprint') K.play(V, 'sprint'); if (u - x0 > 0.08) { x0 = u; sfx('step', 0.6 + u * 0.8, 0.9 - u * 0.5); }
        for (i = 0; i < town.length; i++) { o = town[i]; if (!o.b && M.abs(o.d) < 40 + o.x * 0.08 && o.x > 0 && o.x < px) breaks(o, u < 0.7 && !(i % 3) ? 0.7 + u * 0.3 : 0); }
      });

      // ---- HIS FIST, as large as the page
      var fist = 0; sfx('hunt_silence', 1, 0.6); card(function (g) {
        var m = mix(0.7, 2.2, fist), i, a, y = H * 0.5, q; box(g, RED, 0, 0, 180, H); for (i = 0; i < 26; i++) { q = i * 0.2417; bar(g, i & 1 ? INK : DARK, 90 + M.cos(q) * 260, y + M.sin(q) * 260, 90 + M.cos(q) * (150 - 30 * noise(i)), y + M.sin(q) * (150 - 30 * noise(i + 5)), 5); }
        function b(c, x, t, w, h) { box(g, c, 90 + x * m, y + t * m, w * m, h * m); }
        b(WHITE, -46, 20, 92, 60); b(INK, -43, 20, 86, 60); for (i = 0; i < 3; i++) b(i & 1 ? DARK : RED, -43, 56 + i * 8, 86, 7);
        for (i = 0; i < 4; i++) { q = [6, -2, 0, 9][i]; a = -58 + i * 29; b(WHITE, a + 3, -58 + q, 24, 88); b(WHITE, a, -52 + q, 30, 78); b(INK, a + 5, -55 + q, 20, 36); b(INK, a + 3, -50 + q, 24, 31); b(G2, a + 7, -50 + q, 13, 5); b(G1, a + 3, -15 + q, 24, 38); b(INK, a + 3, 8 + q, 24, 15); }
        bar(g, WHITE, 90 - 50 * m, y + 34 * m, 90 + 16 * m, y + 22 * m, 25 * m); bar(g, INK, 90 - 50 * m, y + 34 * m, 90 + 16 * m, y + 22 * m, 19 * m); b(G2, 4, 14, 16, 8);
      });
      yield* go(s ? 0.14 : 0.3, function (u) { fist = u * u; });

      // ---- COAST. That is what it looks like from here
      U.wipe(); z = 0.0118; pit = 0.72; vx = px + 500; build(); shot(); K.hold(s ? 0.08 : 0.14); star(144, H * 0.6 - 26, 46); U.quake(17); sfx('final_blow', 0.6, 1); sfx('land', 0.4, 1); sfx('thunder', 0.5, 1); ring = [px, 1]; x0 = px;
      yield* go(s ? 0.4 : 0.85, function (u) { ring[1] = 14500 * K.eOut(u); px = x0 * (1 - 0.8 * K.eIn(u)); town.forEach(function (o) { if (M.hypot(o.x - x0, o.d) < ring[1]) breaks(o, 0); }); vx = x0 + 500 - (x0 + 500) * K.eIn(M.max(0, u * 1.3 - 0.3)); z = 0.0118 - 0.001 * u; }); ring = 0; thread = null;

      if (!s && !sw) {      // sw (2.0): you do it to him. The way there is shorter, so that the end of it is seen
        // ---- STREET. Back through your own holes. He is never in the picture until he hits you
        town = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { return { x: 1500 - i * 150, d: i % 3 === 1 ? 0 : -400, q: KIND[i % 6], s: i % 3 === 1 ? 1.15 : 1.5 + noise(i), b: 0, near: 1, hole: i % 3 === 1 }; }).sort(function (a, b) { return a.d - b.d; });
        var BL = [[0.2, 'knee', 'gutted', 1, 0], [0.47, 'axe', 'bentback', 0.25, -1], [0.75, 'uppercut', 'launch', -1, 0]]; k = 0; z = 0.78; pit = 0.06; oy = 0.68; sunAt = [38, 0.16, 26, INK]; lines = 1; K.play(P, 'flung'); K.play(V, 'sprint'); over = 1; U.wipe(); vx = 9999; shot(); sfx('whoosh_f', 0.5, 1); var eye = 1500, qx = 0;
        yield* go(1.45, function (u, dt) {
          var q = BL[k], t, l; px = 1620 - 1500 * u - 60 * M.sin(u * 9); py = -26 - 34 * M.abs(M.sin(u * 7)); eye += (px - 80 - eye) * M.min(1, dt * 9); ox = 90 - eye * z; pf = true; pt = -0.2 - (k & 1) * 0.5;
          if (q) { t = q[0] - u; if (t < 0.075) { if (qx !== k + 1) { qx = k + 1; K.cut(V, q[1], 0.1); } l = M.max(0, t) / 0.075; vx = px + (q[3] < 0 ? -1 : 1) * 20 + q[3] * 230 * l; vy = q[4] * (18 + 330 * l); vf = q[3] > 0; } if (t <= 0) { k++; K.play(P, q[2], 0.4); U.spill(X(px), oy * H - 40, 16, RED, q[4] ? PI / 2 : PI, 300, 240); U.quake(9 + k * 2); sfx('hit', 0.9 - k * 0.12, 1); sfx(['land', 'clank', 'stone'][k - 1], 0.6, 1); K.hold(0.07); } }
          l = BL[k - 1]; if (l && u > l[0] + 0.03 && u < l[0] + 0.16) { vx -= (l[3] < 0 ? -1 : 1) * 1500 * dt; vy = M.min(0, vy + 900 * dt); }
          town.forEach(function (o) { if (o.d === 0 && px < o.x + 30) { if (!o.b) U.spill(X(o.x), oy * H - 60, 14, INK, PI, 320, 300); breaks(o, 0.8); } });
        });
        lines = 0; vy = 0;

        // ---- YOUR EYE, and what is in it
        var sole = 0; card(function (g) {
          var x, q, m = mix(0.16, 1.4, sole), y = H * 0.48; box(g, INK, 0, 0, 180, H); for (x = -84; x < 84; x += 2) { q = 1 - x * x / 7056; box(g, WHITE, 90 + x, y - 46 * M.sqrt(q), 2, 78 * q + 12 * M.sqrt(q)); box(g, G2, 90 + x, y - 58 * M.sqrt(q) - 8, 2, 4); }
          disc(g, RED, 90, y - 6, 40, H); disc(g, INK, 90, y - 6, 32, H); function b(c, a, t, w, h) { box(g, c, 90 + a * m, y - 6 + t * m, w * m, h * m); }
          for (x = 0; x < 12; x++) b(G2, -17 - M.sin(x / 11 * PI) * 9, -66 + x * 7, 34 + M.sin(x / 11 * PI) * 18, 7.6); b(G2, -19, 26, 38, 36); for (x = 0; x < 6; x++) b(INK, -19, -56 + x * 13, 38, 5); for (x = 0; x < 3; x++) b(INK, -14, 32 + x * 10, 28, 4);
        });
        sfx('hunt_silence', 1, 0.5); yield* go(0.36, function (u) { sole = u * u; });

        // ---- THE CURVE OF THE EARTH. One red line goes up from it
        U.wipe(); build(); sky = 1; z = 0.0062; pit = 0.34; ox = 52; oy = 0.74; vx = 0; px = 0; py = 0; over = 0; k = 0;
        thread = function () { return [at(0, 0, 0), [mix(52, 104, k), mix(oy * H, -20, k), true]]; }; x0 = V; shot(); star(52, H * 0.74 - 6, 60); ring = [0, 1]; U.quake(16); sfx('land', 0.4, 1); sfx('clash_g', 0.35, 1); sfx('whoosh_s', 0.6, 1); K.hold(0.1);
        yield* go(0.55, function (u) { k = K.eOut(u); ring[1] = 9000 * k; px = 52 * k / z; py = -(oy * H + 20) * k / z / cs; z = 0.0062 - 0.0016 * u; }); thread = null; ring = 0; sky = 0;

        // ---- THE MOON goes by, and you go by the moon
        var by = 0; K.play(P, 'float'); card(function (g) {
          var i, x = 40 - by * 26, y = H * 0.86 + by * 40; if (SH) { SH.page(g, 'space'); SH.orb(g, 'earth', 146, H * 0.18, 13); SH.orb(g, 'moon', x, y, 150); } else box(g, INK, 0, 0, 180, H); if (!SH) for (i = 0; i < 60; i++) box(g, i % 8 ? G2 : WHITE, noise(i + 9) * 180, noise(i + 70) * H, 1, 1);
          if (!SH) { disc(g, WHITE, 146, H * 0.18, 12, H); disc(g, G1, 146, H * 0.18, 11, H); disc(g, PAPER, 143, H * 0.18 - 2, 5, H); disc(g, PAPER, x, y, 150, H); for (i = 0; i < 12; i++) disc(g, i % 3 ? G3 : G2, x - 90 + noise(i + 4) * 190, y - 110 + noise(i + 21) * 190, 4 + noise(i) * 15, H); }
          U.fig(g, P, 62 + by * 48 + 9, H * 0.4 - by * 34 + 74, 0.62, G3, -0.6 - by * 2, true); U.cut(g, P, 62 + by * 48, H * 0.4 - by * 34, 0.62, null, WHITE, -0.6 - by * 2, true);
        });
        sfx('hunt_silence', 1, 1); yield* go(0.55, function (u) { by = u; });
      }

      // ---- HIS HAND. Your ankles, out of the sky
      var grip = 0, drop = 0; card(function (g) {
        var i, y = H * 0.56, q, f = drop * drop, l; box(g, WHITE, 0, 0, 180, H); disc(g, RED, 84, H * 0.46, 74, H);
        function limb(c, a, b, d, e, w) { bar(g, WHITE, a, b, d, e, w + 4); bar(g, c, a, b, d, e, w); }
        for (i = 0; i < 2; i++) { q = -190 + f * 190; l = 80 + i * 17; if (drop) { limb(G1, l + 2, y - 230 + q, l, y - 20 + q, 15); limb(INK, l, y - 26 + q, l - 3, y + 6 + q, 16); limb(INK, l - 3, y + 6 + q, l - 15, y + 8 + q, 12); } }
        limb(INK, 96, H + 30, 90, y + 70, 48); for (i = 0; i < 4; i++) box(g, i & 1 ? DARK : RED, 66, y + 88 + i * 9, 52, 8); limb(INK, 90, y + 66, 90, y + 38, 60);
        for (i = 0; i < 4; i++) { q = 62 + i * 18; l = 1 - grip; limb(INK, q, y + 26, q + (i - 1.5) * 9 * l + grip * 4, y - 22 * l + 4, 14); limb(INK, q + (i - 1.5) * 9 * l + grip * 4, y - 22 * l + 4, q + (i - 1.5) * 16 * l - grip * 3, y - 58 * l + 22 * grip, 12); } limb(INK, 60, y + 50, mix(26, 58, grip), y + mix(10, 26, grip), 15); limb(INK, mix(26, 58, grip), y + mix(10, 26, grip), mix(16, 98, grip), y + mix(-16, 28, grip), 13);
      });
      yield* go(s ? 0.04 : 0.12); yield* go(s ? 0.08 : 0.15, function (u) { drop = u + 0.001; }); grip = 1; U.quake(12); sfx('clash_g', 0.5, 1); sfx('land', 0.7, 1); K.hold(0.06); yield* go(s ? 0.05 : 0.14);

      // ---- BODY to PLANET, in one pull. Round and round; and what he mows is a garden, a town, a country
      U.wipe(); build(); town = town.filter(function (o) { return o.x * o.x + o.d * o.d > 8100; }); K.play(P, 'dangle'); vx = vy = 0; vf = false; ox = 90; th = 2.6; v = 9; rot = 0; sunAt = [44, 0.13, 30, INK]; swing = 60; n = 0; var tours = 0; z = 1.5; pit = 0.06; oy = 0.62; shot();
      yield* go(s ? 1.15 : sw ? 2.1 : 3.5, function (u, dt) {
        var q = M.floor(th / PI), e = clamp((u - 0.12) / 0.8, 0, 1), m = 0; v = mix(9, 27, u); th += v * dt; if (dt) K.pose(V, 'whirl', ((M.round(th / (PI / 4)) % 8) + 8) % 8);
        e = e * e * (3 - 2 * e) * 0.6 + e * 0.4; z = 1.5 * M.pow(0.0029 / 1.5, e); pit = mix(0.06, PI / 2, clamp(e * 1.25, 0, 1)); oy = mix(0.62, 0.5, e); swing = mix(58, 46, e) / z * (z > 0.8 ? mix(1.45, 1, clamp((1.5 - z) / 0.7, 0, 1)) : 1);
        town.forEach(function (o, i) { if (!o.b && M.hypot(o.x, o.d) < swing * 0.94) { breaks(o, m++ || i % 3 ? 0 : 0.6 + noise(i) * 0.5); U.quake(4 + 5 * u); } });
        if (M.floor(th / PI) !== q) { tours++; sfx(tours & 1 ? 'whoosh_s' : 'whoosh_f', 0.4 + u * 0.5, 0.9); if (!(tours % 4)) sfx('hit', 0.5 + u * 0.3, 0.7); }
        if (u > 0.72) { rot += dt * 9 * M.pow((u - 0.72) / 0.28, 2); if (!x0.on && u > 0.8) { x0 = { on: 1 }; sfx('thunder', 0.4, 1); } }      // and then the earth goes with it
      });
      var ok = yield* U.brace(c);
      // and lets go
      k = 0; thread = function () { return [at(0, 0), [mix(90, 200, k), mix(oy * H, -30, k), true]]; }; swing = 0; px = 0; pt = 0; U.quake(15); sfx('final_blow', 0.5, 1); sfx('whoosh_f', 0.3, 1); u0 = rot; yield* go(s ? 0.12 : 0.26, function (u, dt) { k = K.eOut(u); px = 1e5; rot = u0; });
      thread = null; rot = 0;

      // ---- THE MOON, as near as you will ever be. The one drawing of the scene
      var flash = 1, tilt = 0, back = 0, gap = ok ? 0 : 1; K.pose(P, 'star', 0); if (ok) { flash = 0; K.pose(P, 'crouchland', 1); } card(function (g) {
        var i, a, q, x = 186 + tilt * 20, y = H * 0.4; if (SH && flash) SH.burst(g, x - 104, y, 1, 0); else if (SH) SH.page(g, 'space'); else box(g, flash ? RED : INK, 0, 0, 180, H); if (!flash && !SH) for (i = 0; i < 50; i++) box(g, i % 8 ? G2 : WHITE, noise(i + 9) * 180, noise(i + 70) * H, 1, 1);
        if (SH && !flash) SH.orb(g, 'moon', x, y, 112); else { if (SH) disc(g, WHITE, x, y, 115, H); disc(g, flash ? INK : PAPER, x, y, 112, H); } if (!flash) { if (!SH) for (i = 0; i < 9; i++) disc(g, G3, x - 58 + noise(i + 4) * 90, y - 80 + noise(i + 21) * 160, 3 + noise(i) * 9, H); disc(g, G1, x - 104, y, 22 * tilt, H); for (i = 0; i < 11; i++) { a = (i - 5) * 0.27; q = 88 * tilt; bar(g, INK, x - 108, y, x - 108 + M.cos(a) * q * (0.6 + noise(i)), y + M.sin(a) * q, 3); } for (i = 0; i < 18; i++) { a = noise(i + 3); if (SH) { SH.chunk(g, i, x - 114 - a * 96 * tilt, y + (noise(i) - 0.5) * 240 * tilt, i % 3); if (i % 4 === 0) SH.puff(g, i, x - 108 - a * 40 * tilt, y + (noise(i) - 0.5) * 130 * tilt, 6 + 24 * tilt, 1 + i % 2); continue; } box(g, i % 3 ? PAPER : G3, x - 114 - a * 96 * tilt, y + (noise(i) - 0.5) * 240 * tilt, 4 + a * 10, 4 + noise(i + 5) * 8); } }
        U.cut(g, P, x - (ok ? 136 : 114) - gap * 26, y + 36, 1.6, flash ? WHITE : null, flash ? INK : WHITE, ok ? -PI / 2 : PI / 2 - 0.2, true);
      });
      if (ok) { yield* U.ring(74, H * 0.4 + 12, 1); yield* U.back('drop', s, 0, 1); return; }      // braced: feet first
      yield* go(0.07); gap = 0; U.quake(16); sfx('big_bell', 1.1, 1); sfx('land', 0.35, 1); sfx('stone', 0.5, 1); K.hold(s ? 0.1 : 0.22); yield* go(0.05); flash = 0; yield* go(s ? 0.12 : 0.34, function (u) { tilt = K.eOut(u); });

      // ---- MOON AND EARTH, from behind the moon. It is a long way down
      card(function (g) {
        var i, x, y, q; if (SH) { SH.page(g, 'space'); SH.sun(g, 150, H * 0.52, 14, 'red'); SH.orb(g, 'earth', 60, H * 0.7, 43); } else { box(g, INK, 0, 0, 180, H); for (i = 0; i < 60; i++) box(g, i % 8 ? G2 : WHITE, noise(i + 29) * 180, noise(i + 90) * H, 1, 1); disc(g, WHITE, 60, H * 0.7, 45, H); disc(g, G1, 60, H * 0.7, 43, H); for (i = 0; i < 6; i++) disc(g, PAPER, 36 + noise(i + 2) * 48, H * 0.7 - 24 + noise(i + 8) * 48, 4 + noise(i + 5) * 9, H); }
        if (SH) SH.orb(g, 'moon', 152, H * 0.14, 34); else disc(g, PAPER, 152, H * 0.14, 34, H); disc(g, INK, 128, H * 0.14 + 16, 9, H); for (i = 0; i < 5; i++) bar(g, INK, 128, H * 0.14 + 16, 128 + 26 * M.cos(i * 0.5 - 1.4), H * 0.14 + 16 + 26 * M.sin(i * 0.5 - 1.4), 1.5); for (i = 0; i < 9; i++) box(g, PAPER, 104 + noise(i) * 24, H * 0.14 + 20 + noise(i + 3) * 40, 3, 3);
        q = back; x = mix(124, 68, q); y = mix(H * 0.2, H * 0.6, q); bar(g, RED, 124, H * 0.2, x, y, 4); box(g, WHITE, x - 3.5, y - 3.5, 7, 7); box(g, INK, x - 2, y - 2, 4, 4); if (q >= 1) disc(g, RED, 68, H * 0.6, 8, H);
      });
      sfx('whoosh_s', 0.5, 1); yield* go(s ? 0.18 : 0.42, function (u) { back = K.eIn(u); }); U.quake(5); yield* go(0.05);

      // ---- BODY. A flat country, and he in the middle of it. He makes a little room
      var gy = 0, x, y, fall = 0, chip = 0, hole = 0, boom = 0; z = 1.7; vx = 104; K.play(V, 'fold'); K.play(P, 'undone'); U.wipe();
      U.paint(function (g, h) {
        var i, x, y; H = h; gy = M.round(H * 0.68); g.save(); if (U.dir() < 0) { g.translate(180, 0); g.scale(-1, 1); } box(g, boom ? RED : WHITE, 0, 0, 180, H); if (SH && !boom) { SH.strip(g, 'far', 80, gy + 3); SH.strip(g, 'ruin', 20, gy + 2); } disc(g, SH && !boom ? RED : INK, 130, H * 0.22, 30, H); disc(g, WHITE, 116, H * 0.22 + 6, 7, H); bar(g, WHITE, 116, H * 0.22 + 6, 142, H * 0.22 - 10, 1.5); for (i = 0; i < 6; i++) box(g, INK, 104 - i * 5 - noise(i) * 5, H * 0.22 + 4 + noise(i + 3) * 18, 2 + noise(i) * 3, 2);      // it will never be round again
        box(g, INK, 0, gy, 180, 3); box(g, PAPER, 0, gy + 3, 180, H - gy); if (!SH) for (i = 0; i < 14; i++) box(g, i % 4 ? G3 : INK, noise(i + 60) * 200 - 20, gy + 10 + i * i * 0.6, 40, 1 + i / 6); for (i = 0; i < 9; i++) box(g, INK, i * 22 + noise(i) * 9, gy - 1 - noise(i + 4) * 3, 6 + noise(i + 5) * 8, 3);      // that was the town
        if (hole) { for (i = -34; i < 35; i += 2) { y = 8 * M.sqrt(1 - i * i / 1225); box(g, INK, 104 + i, gy, 2, y); } for (i = 0; i < 10; i++) { x = 104 + (i < 5 ? -1 : 1) * (22 + (i % 5) * 9 + noise(i) * 5); bar(g, INK, x, gy + 1, x + (i < 5 ? -1 : 1) * 5, gy - 9 - noise(i + 6) * 12 * (1 - (i % 5) / 6), 3); } }
        if (!hole && fall > 0) { bar(g, RED, 112, gy - 420 * (1 - fall) - 420, 104, gy - 420 * (1 - fall), 5); } U.cut(g, V, vx, gy, z, boom ? INK : null, WHITE, 0, false); if (fall > 0) U.cut(g, P, sw ? 96 : 108, gy + (hole ? 4 : -420 * (1 - fall)), z, boom ? WHITE : null, boom ? INK : WHITE, 0, true);
        if (chip) { x = gy - 11 - 340 * (1 - chip); disc(g, INK, 158, x, 12, H); disc(g, PAPER, 158, x, 10, H); disc(g, G3, 155, x - 3, 3, H); } U.fx(g); g.restore();
      });
      sfx('hunt_silence', 1, 1); yield* U.run(s ? 0.12 : 0.42); if (!s) { K.play(V, 'stalk', 0.1); sfx('hunt_step', 0.8, 1, { near: 2 }); }
      yield* U.run(s ? 0.1 : 0.34, function (u) { vx = mix(104, sw ? 36 : 44, u); }); K.play(V, 'stand', 0.1); yield* U.run(0.16, function (u) { fall = K.eIn(u) + 0.001; }); fall = hole = 1; K.play(P, 'slam', 0.5, 1, 4); U.quake(15); sfx('final_blow', 0.45, 1); sfx('land', 0.35, 1); sfx('thunder', 0.6, 0.8); U.pop(104, gy - 6, SH ? 44 : 80, RED, 0); U.spill(104, gy, 24, INK, -PI / 2, 260, 480); boom = 1; K.hold(s ? 0.1 : 0.2); yield* U.run(0.04); boom = 0;
      yield* U.run(s ? 0.3 : 0.4); if (!s) { yield* U.run(0.18, function (u) { chip = K.eIn(u) + 0.001; }); sfx('clank', 0.5, 0.9); sfx('land', 1.2, 0.5); U.quake(3); yield* U.run(0.34); }
      if (sw) { c.pin = 1; return; }      // he lies there; nobody has to see him get up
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
    K.play(V, 'squeeze', 0.5); if (R.Audio) R.Audio.music('hunt4', 0.05); for (i = 0; i < 2; i++) { yield* U.run(0.2, function (u) { z = 2.4 + i * 0.35 + 0.1 * u; }); sfx('land', 0.8 - i * 0.15, 1); sfx('stone', 1.2, 0.7); U.quake(5); }
    yield* U.run(0.3);
  }

  R.Hands7 = { bare: bare, enter: enter };
})(globalThis.RIVAL = globalThis.RIVAL || {});
