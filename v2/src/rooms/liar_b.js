// SHOW ME MY RIVAL 2.0 - the Liar, rooms I and II (frame: liar_a.js, staging: LIAR_STAGING.md).
//   I   MORNING  a low huge sun, a bone-white plain. Every shadow falls towards you, only his stands up towards the sun, wears the red scarf and aims a small gun at you.
//   II  CLOTH    that morning was painted on a cloth, and the cloth hangs crooked in the dark. He is on it, twice as large as the grey one before it, and the red is his.
// For others:  S.o.shade 0..1 (nothing = 1): how far the red has left his body for the shadow; S.o.aim 0..1 (nothing: it aims while you think): how far the shadow's arm with the gun is up.
//   R.Liar7.shadow = { a: the shadow's own body, w: how it lies (own: it no longer does what he does), gun(): where its gun is in the world, [x, y] }
(function (R) {
  'use strict';
  var L = R.Liar7; if (!L || !R.Rig7) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Grit, Q = R.Pal.R7, RED = Q.cloth, INK = Q.night[0], T7 = R.Rig7, V7 = T7.POSE.rival, P7 = T7.POSE.player, cl = H.cl, rect = H.rect, sfx = H.sfx;
  var KIND = [], LV = []; (function () { var k, i; for (k in Q) for (i = 0; i < Q[k].length; i++) { KIND[Q[k][i]] = k; LV[Q[k][i]] = i / (Q[k].length - 1); } })();
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'out'); }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function lerp(a, b, k) { return a + (b - a) * k; }

  // ================ poses only these rooms need
  function clip(n, dur, o, his, yours) { o.quiet = true; T7.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  var ST = V7.stand[0], YS = P7.stand[0];
  clip('lb_aim', [1000, 10], { fast: 0.1 }, [mix(ST, { a: [4, 11], l: 0, o: [-4, 15] }), mix(ST, { h: [-1, 16], n: [0.6, 27], f: [6, 0], g: [-7, 0], a: [21, 25.4], l: 0, o: [-5, 15.4], of: 0 })]);
  clip('lb_hand', [300, 900], { fast: 0.16 }, [mix(ST, { a: [6, 13], l: 0, r: -6 }), mix(ST, { h: [0, 15.4], n: [4.6, 25.4], b: -0.8, f: [8, 0], g: [-7, 0], a: [22, 18], l: 0, o: [-5, 15], r: -16 })],
    [mix(YS, { o: [6, 13], r: -4 }), mix(YS, { h: [0, 11], n: [3.4, 19.6], o: [17, 15], of: 1, r: 4 })]);
  clip('lb_up', [240, 700, 700], { loop: true, loopFrom: 1, fast: 0.14 }, null, [mix(YS, { a: [6, 20], l: 0, o: [4, 20] }), mix(YS, { a: [7, 31], l: 0, o: [-6, 31], of: 0 }), mix(YS, { a: [7.6, 30], l: 0, o: [-6.6, 30], of: 0 })]);
  clip('lb_lean', [260, 900, 900], { loop: true, loopFrom: 1, fast: 0.12 }, [mix(ST, { n: [3, 26] }), mix(ST, { h: [-3, 14.6], n: [8.6, 22], b: -2, f: [6, 0], g: [-8, 0], a: [13, 14], s: -30, o: [10, 16], of: 1, r: -26 }), mix(ST, { h: [-3, 14.4], n: [9, 21.4], b: -2.2, f: [6, 0], g: [-8, 0], a: [13, 13.4], s: -34, o: [10, 15.4], of: 1, r: -30 })]);

  // ================ a body that is not a body: a shadow, a painting. Built like the others, laid down at D pixels a unit
  function Ghost(who, D, skin) { return { who: who, D: D, skin: skin, a: null, S: null, cv: null, g: null, hand: [0, 0], head: [0, 40], neck: [0, 30], n: 0 }; }
  function wake(S, b, from) { words(S.kit); if (b.S !== S || !b.a) { b.S = S; b.a = S.kit.actor(b.who, from.x, from.flip); S.kit.play(b.a, 'idle'); } return b.a; }
  function copy(a, b) { a.def = b.def; a.clip = b.clip; a.anim = b.anim; a.t = b.t; a.f0 = b.f0; a.f1 = b.f1; a.seg = b.seg; a.pre = b.pre; a.rate = b.rate; a.flip = b.flip; a.haste = b.haste; a.next = ''; }
  function step(S, a, dt) {
    a.t += dt * 1000 * (a.pre > 0 && a.t < a.pre ? a.rate : a.haste); if (a.next && (a.nextT -= dt) <= 0.001) S.kit.play(a, a.next);
    if (a.md > 0 && a.mt < a.md) { a.mt = M.min(a.md, a.mt + dt); a.x = a.mx0 + (a.mx1 - a.mx0) * a.me(a.mt / a.md); }
  }
  function photo(b, clock) {                                              // b.cv: 304 x 240, between the feet at 152, 216
    var E = R.Engine, f = E.frame, sk = T7.skin, st = R.Lens7.state, c = b.cv, D = b.D, g; if (!c) { c = b.cv = document.createElement('canvas'); c.width = 304; c.height = 240; b.g = c.getContext('2d'); } g = b.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 304, 240); g.setTransform(D, 0, 0, D, 0, 0); g.imageSmoothingEnabled = false;
    try { E.frame = -9 - (b.n++ & 1); R.Lens7.state = function () { return { sw: 180 / D }; }; T7.skin = function (s, B, K) { b.hand = [K.hand[0], K.hand[1]]; b.head = [K.head[0], K.head[1]]; b.neck = [K.neck[0], K.neck[1] - 0.5]; b.skin(s, B, K, b); }; R.Art.live7(g, b.a, 152 / D, 216 / D, clock, 0, 0); } finally { E.frame = f; R.Lens7.state = st; T7.skin = sk; }
    return c;
  }
  // every pixel anew: f(ramp, lightness, flake, stroke, x, y up, edge) -> colour or 0
  function paint(s, K, f) {
    var b = s.box(), W = s.W, D = s.d(), I = s.ix, x, y, o, q, c, e, N = 128, ax = M.round(s.X0 + K.hip[0] * D) - N * 4, ay = M.round(s.Y0 - K.hip[1] * D) - N * 4, bt = G.beat() % 3, out = paint.o || (paint.o = new Uint8Array(W * s.H)), x0 = M.max(2, b[0]), x1 = M.min(W - 3, b[2]), y0 = M.max(2, b[1]), y1 = M.min(s.H - 3, b[3]);
    for (y = y0; y <= y1; y++) for (x = x0, o = y * W + x0; x <= x1; x++, o++) { c = I[o]; if (!c) { out[o] = 0; continue; } q = ((y - ay + bt * 41) & 127) * N + ((x - ax + bt * 29) & 127); e = !I[o - 1] || !I[o + 1] || !I[o - W] || !I[o + W]; out[o] = f(KIND[c] || 'night', LV[c] || 0, G.flake[q], G.stroke[q], x, s.Y0 - y, e); }
    for (y = y0; y <= y1; y++) for (x = x0, o = y * W + x0; x <= x1; x++, o++) I[o] = out[o];
  }
  function dot(s, x, y, w, h, c) { var D = s.d(), X = M.round(s.X0 + x * D), Y = M.round(s.Y0 - y * D), i, j; w = M.max(1, M.round(w * D)); h = M.max(1, M.round(h * D)); for (j = 0; j < h; j++) for (i = 0; i < w; i++) if (X + i > 0 && X + i < s.W - 1 && Y + j > 0 && Y + j < s.H - 1) s.ix[(Y + j) * s.W + X + i] = c; s.grow(X, Y, X + w, Y + h); }
  function wide(S) { var c = S.kit.cam; words(S.kit); S.P.free = S.V.free = true; c.hold = 90; c.zf = 1; c.fast = 8; }                                    // painted things keep their size when the eye goes in: so it stays out
  function hurt(S, a, d, n, y) { var k = S.kit; a.white = 30; a.hurt = 0.1; k.hold(0.09); k.shake(3); k.kick(d * 6, 1); k.blood(a.x, y === undefined ? a.y - 24 : y, n || 8, d > 0 ? -0.4 : PI + 0.4); k.spark(a.x, a.y - 24, 12, d > 0 ? -0.3 : PI + 0.3, 1.5, 270, 23, 21); sfx('hit', 0.8); }
  function crash(S, a, v) { var k = S.kit; a.y = 0; a.airborne = false; a.land = ''; k.shake(2 + 3 * v); k.kick(0, 4 * v); k.puff(a.x - 7, -70, true); k.puff(a.x + 7, 70, true); k.hit.dust(a.x, 0, 0.6 + 0.6 * v); sfx('land', 0.95 - 0.3 * v); }

  // ================ I. MORNING
  var HOR = -86, SX = 112, SR = 60, A = null;                              // A: how the light and the shadows lie now
  function plain() { return { own: false, k: 1, dx: 0, dy: 0, sun: 0, sunx: 0, you: 0, youOwn: false, lean: 0.8, ylean: -0.4, ink: [] }; }
  function red(o) { return o.shade === undefined || o.shade === null ? 1 : cl(o.shade, 0, 1); }
  var SH = Ghost('r1', 1.32, function (s, B, K, b) {
    var k = red(b.o), h = (b.o.aim === undefined || b.o.aim > 0.03 || !b.S.busy), x = K.hand[0], y = K.hand[1], up = A && A.own ? 0 : 1;
    paint(s, K, function (w, l, f, t, X, Y, e) { if (e && f < 46) return 0; if (w === 'cloth' && l > 0.7 && f < k * 256) return f > 30 ? RED[4] : RED[3]; if (w === 'cloth' && l > 0.5 && t > 214 && k > 0.9) return RED[2]; return t > 226 ? Q.steel[1] : INK; });
    if (h && up) { dot(s, x - 1.4, y + 3.4, 10, 2.4, INK); dot(s, x - 1.2, y + 1.4, 2.6, 5, INK); dot(s, x + 2.2, y + 1, 1, 1.8, INK); dot(s, x + 7.4, y + 4.4, 1.2, 1.2, INK); }
  });
  var YO = Ghost('ash7', 1.2, function (s, B, K, b) { paint(s, K, function (w, l, f, t, X, Y, e) { return e && f < 60 ? 0 : b.lit || A && A.you > 0.4 ? (t > 170 ? Q.wood[4] : t > 90 ? Q.wood[2] : t < 14 ? 0 : INK) : t > 210 ? Q.steel[1] : t < 14 ? 0 : INK; }); });
  L.shadow = { w: null, a: null, gun: function () { return spot(SH, SH.hand[0] + 7, SH.hand[1] + 1.6); } };
  // how a shadow lies: k 0 as it must (towards us, away from the sun), 1 it stands up on the plain. -> the matrix, from the feet
  function lie(k, x, side, lean) { var away = cl((x - SX - (A ? A.sunx : 0)) / 70, -1.2, 1.2); k = cl(k, 0, 1.2); return [lerp(-away * 0.9, lean * side, k) + M.sin(cl(k, 0, 1) * PI) * 0.8 * side, lerp(-0.46, 1, k)]; }
  function side(S) { return S && S.V.x < S.P.x ? -1 : 1; }
  function spot(b, x, y) { var q = b.m || [0, 1, 0, 0], a = b.a, X = (a && a.flip ? -1 : 1) * x * b.D, Y = -y * b.D; return [q[2] + X + q[0] * Y, q[3] + q[1] * Y]; }      // from its own body into the world
  function lay(p, b, k, x, y, sd, lean) { var m = lie(k, x, sd, lean), g = p.g; if (M.abs(m[1]) < 0.03) m[1] = 0.03; b.m = [m[0], m[1], x, y]; g.save(); g.imageSmoothingEnabled = false; g.setTransform(g.getTransform().multiply(new DOMMatrix([1, 0, m[0], m[1], M.round(x - p.cx), p.fy + M.round(y)]))); g.drawImage(b.cv, -152, -216); g.restore(); }
  function mask(g, x, y, s, look, m) {                                     // a white face, eight by ten, that looks down to one of the three buttons
    var i, w; for (i = -5; i <= 5; i++) { w = M.sqrt(1 - i * i / 32) * 4 * s * (i > 1 ? 0.86 : 1); rect(g, INK, x - w - 1, y + i * s, w * 2 + 2, s); } for (i = -5; i <= 5; i++) { w = M.sqrt(1 - i * i / 32) * 4 * s * (i > 1 ? 0.86 : 1); rect(g, m[6], x - w, y + i * s, w * 2, s); }
    rect(g, INK, x - 3 * s + look, y - s + 1, 2 * s, 1); rect(g, INK, x + 1 * s + look, y - s + 1, 2 * s, 1); rect(g, INK, x - s + look, y + 3 * s, 2 * s, 1);
  }
  function stroke(g, c, x0, y0, x1, y1, w0, w1, seed) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i, u, w, b = G.beat() % 3, st = M.abs(y1 - y0) > M.abs(x1 - x0); for (i = 0; i <= n; i++) { u = i / n; w = lerp(w0, w1, u) * (0.8 + 0.4 * G.h(i >> 2, b, seed || 3)); if (w < 0.5) continue; if (st) rect(g, c, x0 + (x1 - x0) * u - w / 2, y0 + (y1 - y0) * u, w, 1); else rect(g, c, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - w / 2, 1, w); } }

  // the red, streaming from (x, y) along d = [dx, dy]
  function scarf(g, x, y, d, w, t) { var n = M.round(M.sqrt(d[0] * d[0] + d[1] * d[1]) * 1.1), i, u, f, q, X, Y, j; for (j = 0; j < 2; j++) for (i = 0; i <= n; i++) { u = i / n; f = M.sin(u * 7 - t * 8); X = x + d[0] * u; Y = y + d[1] * u + M.sin(u * 5.5 - t * 6.5) * 6 * u; q = w * (0.62 + 0.5 * u) * (0.86 + 0.14 * f); if (u > 0.86 && !j) continue; if (u > 0.8 && (i & 1) && j) { q *= 0.5; } rect(g, j ? (f > 0.3 ? RED[4] : f > -0.62 ? RED[3] : RED[2]) : INK, X - (j ? 0 : 1), Y - q / 2 - (j ? 0 : 1), j ? 1 : 2, q + (j ? 0 : 2)); } }
  var POSTS = [[-38, -58, 46], [7, -63, 40], [31, -77, 19], [170, -73, 26], [214, -62, 40], [54, -82, 10]];
  L.room(1, {
    ink: function (c, l, f, s, e, w, o) { if (w !== 'cloth' || f >= red(o) * 256) return null; return l > 0.7 ? (s > 80 ? Q.stone[4] : Q.steel[2]) : l > 0.5 ? (s > 130 ? Q.steel[2] : INK) : INK; },
    build: function (K) {
      return {
        posts: K.sheets(320, 120, function (x, y, v) { var X = x - 70, Y = y - 120 - 40, i, q, w; for (i = 0; i < POSTS.length; i++) { q = POSTS[i]; w = 0.7 + q[2] / 26; if (M.abs(X - q[0] - (Y - q[1]) * 0.07 * (i & 1 ? 1 : -1)) < w + (K.fl(x + v * 9, y) - 0.5) && Y <= q[1] && Y > q[1] - q[2]) return 0; } return -1; }),
        sky: K.sheets(320, 190, function (x, y, v) { var X = x - 70, Y = y - 190, s = K.st(M.round(x * 0.5) + v * 17, y * 3 + v * 29), f = K.fl(x + v * 40, y), b = K.big(x * 0.35, y + 40, 13), r = M.sqrt((X - SX) * (X - SX) + Y * Y); if (r < 82 && s > 0.62) return 3; if (b > 0.6 + r / 900 && s > 0.35) return r < 120 ? 3 : 2; return s > 0.9 ? 2 : s > 0.55 || f < 0.1 ? 1 : 0; }),
        sun: K.sheets(150, 150, function (x, y, v) { var X = x - 75, Y = y - 75, r = M.sqrt(X * X + Y * Y) + (K.fl(x + v * 30, y) - 0.5) * 5; return r < SR ? (K.st(x + v * 19, y) > 0.93 ? 5 : 6) : r < SR + 8 && K.st(x + v * 19, y) > 0.5 ? 4 : -1; }),
        land: K.sheets(320, 260, function (x, y, v) {
          var X = x - 70, Y = y + HOR, s = K.st(M.round(x * 0.45) + v * 31, y * 4 + v * 13), f = K.fl(x + v * 9, y), i, q, dx, dy, u, w, far = y / 86, e = K.big(x, v * 9, 14) * 14;
          if (y < 5 + (K.big(x, 3, 22) - 0.5) * 7) return y < 1 ? -1 : s > 0.7 ? 3 : 0;
          for (i = 0; i < POSTS.length; i++) { q = POSTS[i]; w = 0.6 + q[2] / 24; dx = (q[0] - SX) * 0.9; dy = (q[1] - HOR + 6) * 1.5; u = (Y - q[1]) / dy; if (u >= 0 && u < 1 && M.abs(X - q[0] - dx * u) < w * (1 + u * 1.6) && f > u * 0.7) return u < 0.6 ? 1 : 2; }
          if (Y > 27 + e) return Y > 42 + e ? (s > 0.95 ? 2 : s < 0.1 ? 1 : 0) : s > 0.5 ? 3 : 0;
          u = M.abs(X - SX) - 20 - y * 0.35; if (u < 0 && s > 0.3) return 6; if (s > 0.95 - far * 0.04) return 2; return s > 0.86 ? 3 : s > 0.6 || f < 0.1 ? 4 : 5;
        })
      };
    },
    back: function (p) { morning(p, p.q); },
    tick: function (S, dt) {
      var o = S.o, s = o.S, V = S.V, P = S.P, late = 1 - M.min(s.hp.r, s.hp.p * 0.4 + 0.6), a, y, k; if (!A || A.S !== S) { A = plain(); A.S = S; } SH.o = o; a = wake(S, SH, V); L.shadow.a = a; L.shadow.w = A; y = wake(S, YO, P);
      if (A.own) step(S, a, dt); else {
        a.x = V.x; if (S.busy && o.aim === undefined || red(o) < 0.05) copy(a, V); else { if (a.clip !== 'lb_aim') S.kit.play(a, 'lb_aim'); a.flip = V.flip; k = o.aim === undefined ? 1 : o.aim; a.t += (k * 1000 * (0.985 + 0.015 * M.sin(s.t * 1.7)) - a.t) * M.min(1, dt * (o.aim === undefined ? 6 : 30)); }
      }
      if (A.youOwn) step(S, y, dt); else if (!S.busy && s.hp.p < 0.42) { y.x = P.x; y.flip = P.flip; if (y.clip !== 'lb_up') S.kit.play(y, 'lb_up'); step(S, y, dt); A.you += (1 - A.you) * M.min(1, dt * 4); } else { y.x = P.x; copy(y, P); if (!S.busy) A.you *= 1 - M.min(1, dt * 5); }
      if (!S.busy) { A.loose = 18 * cl((late - 0.25) / 0.7, 0, 1); if (s.hit && s.t - s.hit.t < 0.5) A.dx = (s.hit.who === 'p' ? -8 : 10) * side(S) * (1 - (s.t - s.hit.t) * 2); else A.dx *= 0.8; }
      A.low = (A.low || 0) + (70 * (1 - s.hp.r) - (A.low || 0)) * M.min(1, dt * 2);
    }
  });
  function morning(p, q) {
    var g = p.g, a = A || plain(), h = p.hue, v = p.v, S = a.S, x, y, m, o = p.o, s = o.S, sd = side(S), i, w;
    g.drawImage(q.sky[v].get(h), -70 - p.cx, p.fy + HOR - 188); x = M.round(SX + a.sunx - p.cx); y = p.fy + HOR + 8 + M.round((a.low || 0) * 0.8 + a.sun); g.drawImage(q.sun[v].get(h), x - 75, y - 75); g.drawImage(q.land[v].get(h), -70 - p.cx, p.fy + HOR); g.drawImage(q.posts[v].get(h), -70 - p.cx, p.fy - 160);
    if (!S || !SH.a || !YO.a) return;
    for (i = 0; i < a.ink.length; i++) a.ink[i](p);
    photo(YO, S.st.clock); function yours() { lay(p, YO, a.you, YO.a.x - 4 * a.you * sd, YO.a.y * (a.you > 0.5 ? 1 : -0.4), sd, a.ylean); }
    if (a.you < 0.5) yours();
    photo(SH, S.st.clock); x = SH.a.x + a.dx - (a.loose || 0) * sd * (red(o) > 0.5 ? 1 : 0); y = a.dy + SH.a.y * (red(o) > 0.5 ? 1 : -0.4);
    lay(p, SH, red(o) * a.k, x, y, sd, a.lean);
    if (red(o) > 0.3) { m = spot(SH, SH.neck[0], SH.neck[1]); scarf(g, m[0] - p.cx, p.fy + m[1], [(SH.a.flip ? 38 : -38), -15 * cl(red(o) * a.k, 0.1, 1)], 6 * red(o) * lerp(0.5, 1, a.k), s.t); } if (a.you >= 0.5) yours();
    w = !s.busy && s.pick ? { S: -2, G: 0, F: 2 }[s.pick] : null; if (s.pick && S && !S.busy) { m = spot(SH, SH.head[0] + 1, SH.head[1] + 1); mask(g, m[0] - p.cx + (w || 0), p.fy + m[1], 1.25, w || 0, p.m); }
  }
  L.room(1, { enter: function* (S) {                                       // The sun comes up, the shadows fall as they must. Then his gets up, takes the red and the gun.
    var k = S.kit, o = S.o; if (o.room !== 1) L.go(S, 1); wide(S); A = plain(); A.S = S; A.sun = 90; o.shade = 0; o.aim = 0;
    try { k.play(S.P, 'stand'); k.play(S.V, 'stand'); tw(A, 'sun', 0, 1, 'out'); sfx('gust', 0.7, 0.6); yield 0.9; k.play(S.V, 'bow', 0.6); yield 0.45; sfx('whoosh_f', 0.5, 0.7); tw(o, 'shade', 1, 0.5, 'io'); yield 0.62; tw(o, 'aim', 1, 0.22); yield 0.12; sfx('tick', 0.6); k.play(S.V, 'stand', 0.3); yield 0.7; }
    finally { o.shade = o.aim = undefined; A = plain(); A.S = S; }
  } });
  // ---------------------------------------------------------------- the blows of the morning. SH.a is his shadow, YO.a is yours; both are moved here like bodies
  function add(cell, id, who, fn) {
    L.add([1], cell, id, who, '', function* (c, W, Z, d, S) {
      var a = SH.a; wide(S); A.S = S; if (!a) { H.land(c, S, d); yield 0.5; return; }
      try { yield* fn(c, W, Z, d, S, S.kit, a, YO.a); } finally { var q = A; A = plain(); A.S = S; A.low = q.low; A.loose = q.loose; if (q.sunx) { A.sunx = q.sunx; tw(A, 'sunx', 0, 0.4, 'io'); } if (q.k < 0.9) { A.k = q.k; tw(A, 'k', 1, 0.35, 'out'); } }
    });
  }
  function up(S, x, lean) { A.youOwn = true; YO.a.flip = S.P.flip; tw(A, 'you', 1, 0.2, 'out'); if (lean !== undefined) tw(A, 'ylean', lean, 0.2); if (x !== undefined) S.kit.go(YO.a, x, 0.24, S.kit.eOut); }
  function rise(S, a, d, x, h, t) { a.flip = d > 0; S.kit.play(a, 'flip', t); S.kit.hop(a, x, h || 18, t); a.land = 'land'; }

  // He bows to you, very low. His shadow does not bow: its cut runs along the ground and comes up through you.
  add('S', 'bowcut', 'r', function* (c, W, Z, d, S, k, a) {
    var q = { k: 0 }; A.own = true; k.play(W, 'bow', 0.5); k.play(a, 'tell_S', 0.34); sfx('step', 0.7, 0.5); tw(A, 'lean', 0.5, 0.3); yield 0.44; k.cut(a, 'strike', 0.09); k.go(a, W.x + d * 14, 0.1, k.eIn);
    A.ink.push(function (p) { if (q.k <= 0) return; var x0 = W.x + d * 26 - p.cx, x1 = lerp(x0, Z.mx - p.cx + d * 16, cl(q.k, 0, 1)); stroke(p.g, INK, x0, p.fy - 26, x1, p.fy - 3, 3, 12 * (q.k > 1 ? 2.2 - q.k : 1), 5); }); Z.mx = Z.x; yield 0.06; sfx('whoosh_s', 0.6); tw(q, 'k', 1, 0.08, 'lin'); yield 0.09;
    k.line(Z.x + d * 8, 4, Z.x - d * 12, -76, 7, 0.24, INK, INK); k.line(Z.x + d * 6, 2, Z.x - d * 11, -72, 3, 0.18, 23, 23); H.land(c, S, d); sfx('cut_big', 0.8); k.play(Z, 'flung'); k.hop(Z, Z.x + d * 16, 58, 0.62); Z.trail = 0.5; yield 0.2; tw(q, 'k', 2.2, 0.5, 'lin'); k.play(a, 'stand', 0.3); yield 0.42;
    crash(S, Z, 0.8); k.play(Z, 'slam', 0.3, 1, 4); tw(A, 'lean', 0.8, 0.3); yield 0.32; k.play(W, 'stand', 0.4); yield 0.34; k.play(Z, 'getup7', 0.5, 2, 6); yield 0.4;
  });

  // Your shadow is faster than you and runs ahead. His has been waiting for it, and what it does to yours happens to you.
  add('G', 'ahead', 'r', function* (c, W, Z, d, S, k, a, y) {
    var zx = Z.x; A.own = true; k.play(a, 'guard', 0.3, 0, 2); k.play(W, 'stand'); k.go(W, W.x - d * 10, 0.3); k.play(Z, 'tell_S', 0.24); tw(A, 'lean', 0.12, 0.25); k.go(a, W.x + d * 12, 0.25); yield 0.2;
    up(S, zx - d * 32, 0); k.play(y, 'sprint'); k.play(Z, 'dash'); k.go(Z, zx + d * 8, 0.2, k.eIn); sfx('dash', 1.2, 0.7); yield 0.16; k.cut(Z, 'strike', 0.1); k.cut(y, 'strike', 0.1); yield 0.1;
    k.halt(Z); k.halt(y); k.hold(0.12); sfx('clash_s', 0.6); k.spark(Z.x - d * 40, -28, 16, -PI / 2, 5, 240, 23, 22); k.shake(3); yield 0.26;       // steel, and nothing there
    k.cut(a, 'kick', 0.12); k.go(a, a.x + d * 10, 0.12, k.eIn); sfx('whoosh_f', 0.6, 0.7); yield 0.12; H.land(c, S, d); k.play(y, 'gutted', 0.1); k.play(Z, 'gutted', 0.1); k.go(y, zx - d * 6, 0.4, k.eOut); k.go(Z, zx + d * 26, 0.42, k.eOut); Z.skid = 0.4; yield 0.4;
    k.play(Z, 'sink', 0.4, 0, 3); k.play(y, 'sink', 0.4, 0, 3); k.play(a, 'stand', 0.3); k.play(W, 'bow', 0.5); yield 0.5; tw(A, 'you', 0, 0.3); tw(A, 'lean', 0.8, 0.3); yield 0.3;
  });

  // You guard to the front. He snaps his fingers, the sun runs over to the other side, and his shadow stands up behind you.
  add('F', 'othersun', 'r', function* (c, W, Z, d, S, k, a) {
    A.own = true; k.play(Z, 'guard', 0.3, 0, 2); k.play(W, 'lb_hand', 0.3); yield 0.42; sfx('tick', 0.5); k.shake(1.5); yield 0.08; tw(A, 'sunx', d * 78, 0.42, 'io'); tw(A, 'k', 0.06, 0.18, 'in'); sfx('gust', 0.6); yield 0.18; k.go(a, Z.x + d * 26, 0.2, k.eLin); yield 0.2;
    a.flip = d > 0; tw(A, 'lean', 0, 0.01); tw(A, 'k', 1, 0.2, 'out'); k.play(a, 'tell_S', 0.24); yield 0.36; k.play(Z, 'turnaway', 0.2, 0, 1); k.cut(a, 'straight', 0.09); k.go(a, a.x - d * 8, 0.09, k.eIn); yield 0.09;
    H.land(c, S, -d); k.play(Z, 'flung'); k.hop(Z, W.x + d * 28, 24, 0.34); sfx('shove', 0.7); yield 0.34; crash(S, Z, 0.6); k.play(Z, 'slam', 0.24, 1, 4); k.play(a, 'stand', 0.3); yield 0.34;      // and lie at his feet
    k.play(W, 'pushaside', 0.36, 0, 2); yield 0.3; tw(A, 'k', 0.06, 0.2, 'in'); yield 0.2; rise(S, Z, d, 90 + d * 42, 16, 0.36); tw(A, 'sunx', 0, 0.4, 'io'); yield 0.4;
  });

  // You cut the shadow off his heels. Without it he weighs nothing and drifts up; you nail it to the ground, and he comes down.
  add('S', 'heels', 'p', function* (c, W, Z, d, S, k, a) {
    var zx = Z.x, q = { k: 0 }; k.play(Z, 'tell_F', 0.24); k.play(W, 'dash'); yield 0.14; k.play(W, 'slide', 0.4); W.trail = 0.4; k.go(W, zx - d * 24, 0.3, k.eOut); sfx('dash', 0.9); yield 0.2; k.line(zx - d * 34, -2, zx + d * 26, -4, 5, 0.2, INK, 23); sfx('cut_big', 1.3, 0.8); k.spark(zx, -2, 14, -PI / 2, 2.4, 230, 23, 21); k.hold(0.06);
    A.own = true; k.play(a, 'float'); k.go(a, zx - d * 22, 0.7, k.eOut); tw(A, 'dy', -14, 0.7); k.play(Z, 'float'); Z.sink = false; k.lift(Z, -44, 0.9, k.eOut); k.go(Z, zx + d * 4, 0.9, k.eIO); sfx('silence', 1, 0.4); yield 0.34; k.play(W, 'crouchland', 0.3, 1, 3); yield 0.36;
    k.play(W, 'leap', 0.12); k.hop(W, zx - d * 52, 24, 0.3); tw(A, 'dy', 0, 0.2); tw(A, 'k', 0.45, 0.28, 'in'); yield 0.2; k.cut(W, 'axe', 0.1); yield 0.1; k.halt(W); W.y = 0; W.airborne = false; k.play(W, 'strike', 0.1, 3, 4); k.play(a, 'slam', 0.1, 1, 1); sfx('stone', 0.7); k.spark(W.x + d * 16, -2, 12, -PI / 2, 2, 260, 23, 21); k.shake(2.4);
    k.play(Z, 'undone', 0.1); k.lift(Z, 0, 0.09, k.eIn); yield 0.09; H.land(c, S, d); crash(S, Z, 1); k.play(Z, 'slam', 0.3, 1, 4); k.go(Z, Z.x + d * 6, 0.2); yield 0.5; k.play(W, 'stand', 0.24); tw(A, 'k', 1, 0.3); k.play(Z, 'kneel', 0.3); yield 0.34;
  });

  // He leaps at you out of the sun. You turn your blade, the sun comes off it, straight into the mask, and burns his shadow down to his feet.
  add('G', 'blade', 'p', function* (c, W, Z, d, S, k, a) {
    var q = { k: 0 }, zx = Z.x; k.play(W, 'guard', 0.3, 0, 2); k.play(Z, 'tell_S', 0.24); yield 0.26; k.play(Z, 'leap', 0.12); k.hop(Z, W.x + d * 46, 34, 0.5); Z.trail = 0.3; sfx('leap', 0.8); yield 0.24; k.play(Z, 'tell_S', 0.2, 2, 4);
    A.ink.push(function (p) { if (q.k <= 0) return; if (q.k > 0.4) { rect(p.g, p.m[1], 0, p.fy + HOR + 5, 180, 400); for (var i = 0; i < 40; i++) rect(p.g, p.m[i % 3 ? 0 : 2], G.h(i, p.v, 4) * 200 - 30, p.fy + HOR + 8 + G.h(i, 2, 4) * 170, 20 + G.h(i, 3, 4) * 50, 1 + (i & 1)); } var g = p.g, w = q.k, x = W.x + d * 12 - p.cx, y = p.fy - 34, sx = SX - p.cx; stroke(g, p.m[6], sx, p.fy + HOR - 20, x, y, 26 * w, 4 * w, 7); stroke(g, INK, sx - 16 * w, p.fy + HOR - 6, x - 3, y, 1.4, 1.4, 8); });
    S.fx.back.push(function (g, ox, fy) { if (q.k <= 0) return; var x = W.x + d * 12 - ox, y = fy - 34, x1 = zx + d * 60 - ox, y1 = fy - 66; stroke(g, Q.bone[5], x, y, x1, y1, 3 * q.k, 34 * q.k, 9); });
    k.halt(Z); Z.airborne = true; q.k = 1; sfx('guard_up', 1.5); sfx('bell', 1.7, 0.5); k.shake(4); k.hold(0.1); tw(A, 'k', 0.08, 0.12, 'out'); A.own = true; yield 0.12; H.land(c, S, d); Z.airborne = true; k.play(Z, 'flung'); k.hop(Z, zx + d * 16, 16, 0.4); yield 0.16; tw(q, 'k', 0, 0.26, 'in'); yield 0.24;
    crash(S, Z, 0.5); k.play(Z, 'crouchland', 0.5, 1, 3); Z.flip = d > 0; k.go(Z, zx + d * 20, 0.3, k.eOut); k.play(W, 'stand', 0.3); yield 0.5; a.x = Z.x; copy(a, Z); tw(A, 'k', 1, 0.5, 'io'); yield 0.36;
  });

  // You leave your shadow standing before him with its sword up. He guards himself well, against the wrong one.
  add('F', 'decoy', 'p', function* (c, W, Z, d, S, k, a, y) {
    var wx = W.x, zx = Z.x; k.play(Z, 'guard', 0.3, 0, 2); k.play(W, 'tell_S', 0.22); copy(y, W); y.x = wx; up(S, undefined, 0); yield 0.24; k.play(y, 'tell_S', 0.1, 3, 5); k.play(W, 'dash'); W.trail = 0.3; k.go(W, wx - d * 60, 0.16, k.eIn); sfx('dash', 1.5, 0.4); yield 0.16; W.hidden = true;
    k.play(y, 'sprint'); k.go(y, zx - d * 44, 0.24, k.eLin); sfx('step', 1.2, 0.5); yield 0.22; k.cut(y, 'strike', 0.1); yield 0.1; k.play(Z, 'parry', 0.2); sfx('whoosh_s', 1.4, 0.5); k.go(y, zx + d * 2, 0.4, k.eOut); yield 0.28; k.play(Z, 'guard', 0.1, 2, 2); yield 0.14;      // it goes through him. Nothing
    W.hidden = false; W.x = W.px = zx + d * 58; W.flip = d > 0; k.play(W, 'leap'); W.y = -26; k.hop(W, zx + d * 38, 8, 0.14); W.trail = 0.2; sfx('whoosh_f', 0.8); k.cut(W, 'slash2', 0.12); yield 0.12; H.land(c, S, -d); sfx('cut_big', 1); k.play(Z, 'twisted', 0.2); k.go(Z, zx - d * 22, 0.3, k.eOut); tw(A, 'you', 0, 0.3); yield 0.34;
    k.play(Z, 'kneel', 0.3); W.y = 0; W.airborne = false; yield 0.24; W.flip = d > 0; k.play(W, 'flip', 0.42); k.hop(W, wx, 44, 0.44); W.land = 'crouchland'; yield 0.46; W.flip = d < 0;
  });

  // The wrapped blow. Lost: his shadow offers yours its hand, and yours is so polite as to take it. Won: you do not look at him at all, you go for what lies on the ground.
  L.room(1, { wrapped: function* (S, res, api) {
    var k = S.kit, P = S.P, V = S.V, d = side(S), a = SH.a, y = YO.a, i; wide(S); A.S = S; A.own = true; S.st.top = res.won;
    try {
      k.play(V, 'stand'); k.play(P, 'stand'); yield 0.3;
      if (res.won === 'r') {
        k.play(a, 'lb_hand', 0.4, 0, 1); tw(A, 'lean', 0.1, 0.4); k.go(a, V.x - d * 28, 0.4); up(S, P.x + d * 12, 0); k.play(y, 'stand'); k.play(P, 'walk'); k.go(P, P.x - d * 20, 0.4, k.eLin); yield 0.42; k.play(P, 'stand', 0.2); yield 0.16; k.play(y, 'lb_hand', 0.4, 0, 1); k.play(P, 'lb_hand', 0.4, 0, 1); k.go(y, a.x - d * 50, 0.4, k.eIO); yield 0.46;
        for (i = 0; i < 2; i++) { sfx('step', 1.5, 0.3); A.dy = -2; P.y = -1; yield 0.09; A.dy = 1; P.y = 0; yield 0.11; } yield 0.2;
        k.play(a, 'catch', 0.16, 0, 1); k.play(y, 'caught', 0.16, 0, 1); yield 0.15; api.hit(); hurt(S, P, -d, 0); k.blood(P.x, -34, 3, -PI / 2); k.play(P, 'caught'); k.play(a, 'catch', 0.4, 2, 4); k.play(y, 'caught'); y.y = 0; k.lift(P, -26, 0.4, k.eOut); tw(y, 'y', -22, 0.4); sfx('string', 0.5); yield 0.8;      // you hang from nothing. He has not lifted a finger
        k.play(V, 'bow', 0.6); k.play(a, 'hurl', 0.3, 0, 3); yield 0.24; tw(y, 'y', 0, 0.3); k.play(y, 'flung'); k.go(y, P.x - d * 20, 0.3); k.play(P, 'flung'); k.hop(P, P.x - d * 8, 14, 0.34); sfx('whoosh_s', 0.6); yield 0.34; crash(S, P, 0.7); k.play(P, 'slam', 0.3, 1, 4); tw(A, 'you', 0, 0.2); tw(A, 'lean', 0.8, 0.3); yield 0.62;
      } else {
        k.play(a, 'tell_S', 0.4); k.play(P, 'tell_S', 0.3, 0, 3); yield 0.44; k.play(P, 'leap', 0.1); k.hop(P, V.x - d * 46, 46, 0.42); P.trail = 0.4; sfx('leap', 0.9); yield 0.26; k.cut(P, 'axe', 0.15); yield 0.16; P.y = 0; P.airborne = false; k.play(P, 'crouchland', 0.1, 1, 1);
        api.hit(); A.k = 0.55; k.play(a, 'gutted', 0.1); hurt(S, V, d, 12); k.play(V, 'gutted', 0.12); sfx('cut_big', 0.6); k.spark(P.x + d * 10, -3, 16, -PI / 2, 2, 280, 23, 21); k.line(P.x + d * 8, -40, P.x + d * 14, 2, 4, 0.3, 23, INK); yield 0.5;      // two steps from you, and nobody near him
        tw(A, 'k', 0.16, 0.5, 'in'); k.play(a, 'slam', 0.4, 0, 4); yield 0.3; k.play(V, 'death', 0.7); sfx('land', 0.6); yield 0.9; k.play(P, 'stand', 0.3); yield 0.4; k.play(P, 'flip', 0.4); k.hop(P, 90 - d * 42, 18, 0.42); P.land = 'land'; k.play(V, 'rise', 0.5); a.x = V.x; tw(A, 'k', 1, 0.4); yield 0.5;
      }
    } finally { i = A; A = plain(); A.S = S; A.low = i.low; A.loose = i.loose; if (i.k < 0.95) { A.k = i.k; tw(A, 'k', 1, 0.3); } }
  } });
  // ================ II. THE CLOTH
  // B: how the cloth hangs. l, r how far its two upper corners have come down; bulge: the wind (or somebody) in it; wipe: how much of him has run off it; open: 0 it is still the whole world
  var B = null, W2 = 152, TOP = -212, CX = 90, DROP = [[-3, 19], [2, 34], [30, 6], [10, 54]];
  function hung() { return { own: false, l: -3, r: 19, bulge: 0, wipe: 0, open: 1, x: 90, dx: 0, out: 0, ink: [], tie: 0 }; }
  var PG = Ghost('r1', 2, function (s, Bd, K) {
    var m = B || hung(), top = 130 * (1 - m.wipe), th = 22 + 26 * m.wipe, o = m.out;
    paint(s, K, function (w, l, f, t, X, Y, e) {
      if (Y > top - f * 0.12 || (e && f < 110 * (1 - o) && w !== 'bone')) return 0; if (e && w === 'bone') return INK; if (w === 'bone' && l > 0.4) return f < 16 ? INK : Q.bone[5]; if (w === 'cloth' && l > 0.7) return f > 40 ? RED[4] : RED[3]; if (w === 'cloth' && l > 0.5) return t > 150 ? RED[2] : INK;
      if (w === 'steel') return l > 0.45 ? Q.bone[5] : INK; if (t < th * (1 - o)) return 0; return t > 214 ? Q.steel[2] : t > 200 ? Q.steel[1] : INK;
    });
  });
  function edge(m, x) { return TOP + lerp(m.l, m.r, cl((x - CX) / W2 + 0.5, 0, 1)); }                          // the upper edge of the cloth over x
  function wave(m, x, t) { var u = (x - CX) / W2 * 2; return M.sin(t * 1.7 + u * 2.6) * 2.2 + M.sin(t * 2.9 + u * 5) * 0.9 + m.bulge * M.cos(cl(u, -1, 1) * PI / 2); }
  function strips(p, m, cv, x0, w, y, h, sway) { var g = p.g, i, x; for (i = 0; i < w; i += 3) { x = x0 + i; g.drawImage(cv, i, 0, 3, h, M.round(x + sway - p.cx), M.round(p.fy + y + edge(m, x) - TOP + wave(m, x, p.t)), 3, h); } }
  function sway(m, t) { return M.sin(t * 0.85) * 2.4 + m.dx; }
  L.room(2, {
    ink: L.rooms[1].ink,
    build: function (K) {
      sheetsOf(1);
      return {
        dark: K.sheets(320, 330, function (x, y, v) { var s = K.st(x + v * 17, y + v * 29), f = K.fl(x + v * 40, y), b = K.big(x, y, 34); return s > 0.93 && b > 0.45 ? 2 : s > 0.7 && b > 0.5 && f > 0.4 ? 1 : 0; }),
        cloth: K.sheets(W2, 218, function (x, y, v) {
          var X = x + CX - W2 / 2, Y = y + TOP, s = K.st(M.round(x * 0.6) + v * 23, y * 2 + v * 11), t = K.st(y + 60, x + v * 9), f = K.fl(x + v * 31, y), e = M.min(x, W2 - 1 - x) - K.big(3, y, 7) * 4 - f * 2, r = M.sqrt((X - 136) * (X - 136) + (Y - HOR) * (Y - HOR)) + (K.big(x, y, 9) - 0.5) * 5, z = Y - HOR + (K.big(x, 5, 17) - 0.5) * 6;
          if (e < 0 || y < f * 2) return -1; if (y > 210 - K.big(x, 8, 9) * 9 - f * 3) return -1; if (e < 1.6 || y < 4) return 0; if (y < 9) return s > 0.4 ? 4 : 2; if (e < 6 && f < 0.5) return 3;
          if (z < 0) { if (r < 36) return s > 0.9 ? 5 : 6; if (r < 40) return s > 0.25 ? 0 : 5; if (r < 46 && s > 0.4) return 5; return s > 0.8 ? 5 : s > 0.36 ? 4 : s > 0.14 ? 3 : 2; }
          if (z < 3) return s > 0.25 ? 0 : 3; if (z < 34 && G.h(x >> 1, 4, 6) > 0.86 && z < G.h(x >> 1, 5, 6) * 34) return 2;      // the horizon has run
          return t > 0.95 ? 3 : s > 0.86 ? 4 : s < 0.06 ? 4 : z > 60 && s > 0.7 ? 4 : 5;
        }),
        floor: K.sheets(320, 170, function (x, y, v) { var s = K.st(M.round(x * 0.5) + v * 31, y * 5 + v * 13), f = K.fl(x + v * 9, y), u = M.abs(x - 160) / 90; if (y < 2) return s > 0.3 ? 4 : 0; if (y % 13 === 11) return 0; if (y < 12 && s > 0.45 + u * 0.4) return 4; return s > 0.86 + y / 700 ? (y < 40 ? 3 : 2) : s < 0.12 ? 1 : 0; })
      };
    },
    back: function (p) {
      var m = B || hung(), g = p.g, q = p.q, h = p.hue, v = p.v, S = m.S, sw, i, x, y, a, s = p.o.S, n;
      if (m.open < 1) {                                                    // the morning still fills the picture; its edges are coming in
        morning(p, sheetsOf(1)); if (m.open > 0) { for (y = -300; y < 160; y += 2) { n = G.h(y, v, 3) * 3; x = CX - W2 / 2 - 14 * (1 - m.open) + n; rect(g, p.m[0], 0, p.fy + y, x - p.cx, 2); x = CX + W2 / 2 + 14 * (1 - m.open) - n; rect(g, p.m[0], x - p.cx, p.fy + y, 200, 2); } for (x = -20; x < 200; x += 3) { y = lerp(-300, edge(m, x), m.open); rect(g, p.m[0], x - p.cx, 0, 3, p.fy + y); } g.drawImage(q.floor[v].get(h), -70 - p.cx, p.fy + 60 * (1 - m.open)); ropes(p, m, s); } return;
      }
      g.drawImage(q.dark[v].get(h), -70 - p.cx, p.fy - 270); sw = sway(m, p.t); strips(p, m, q.cloth[v].get(h), CX - W2 / 2, W2, TOP, 218, sw);
      if (S && PG.a) {
        for (i = 0; i < m.ink.length; i++) m.ink[i](p, sw); a = PG.a; if (S.busy || !PG.cv || R.Engine.frame & 1) photo(PG, S.st.clock); y = edge(m, m.x) - TOP + wave(m, m.x, p.t); PG.m = [0, 1, m.x + sw, y - 9];
        for (i = 40; i < 264; i += 3) { x = m.x - 152 + i; if (x < CX - W2 / 2 + 3 && m.out < 0.5 || x > CX + W2 / 2 - 3 && m.out < 0.5) continue; g.drawImage(PG.cv, i, 0, 3, 240, M.round(x + sw - p.cx), M.round(p.fy - 9 - 216 + y + wave(m, x, p.t) * 0.6), 3, 240); }
        n = spot(PG, PG.neck[0], PG.neck[1] + 1); scarf(g, n[0] - p.cx, p.fy + M.min(n[1], -9), [(a.flip ? 1 : -1) * 58, -20 + m.bulge * 0.5], 10, p.t * 0.8);
      }
      ropes(p, m, s); g.drawImage(q.floor[v].get(h), -70 - p.cx, p.fy);
    },
    tick: function (S, dt) {
      var s = S.o.S, n = M.min(3, M.ceil((s.hits.p + s.hits.r) / 3)), a, w, x, u; if (!B || B.S !== S) { B = hung(); B.S = S; } a = wake(S, PG, S.V); SH.o = S.o;
      u = s.hit ? s.t - s.hit.t : 9; if (!B.own) { w = u < 1.6 ? M.sin(u * 8) * 7 * (1 - u / 1.6) : 0; B.l += (DROP[n][0] + w - B.l) * M.min(1, dt * 7); B.r += (DROP[n][1] - w - B.r) * M.min(1, dt * 7); }
      B.tie = n; if (B.own || S.busy) { if (B.own) step(S, a, dt); else copy(a, S.V); a.x = 0; B.out *= 1 - M.min(1, dt * 6); return; }
      a.flip = S.V.flip; x = 90; u = s.pick ? 1 : 0; if (u) { x += { S: -20, G: 0, F: 20 }[s.pick]; if (a.clip !== 'lb_lean') S.kit.play(a, 'lb_lean'); } else if (a.clip !== 'stand') S.kit.play(a, 'stand'); B.x += (x - B.x) * M.min(1, dt * 7); B.out += (u - B.out) * M.min(1, dt * 14); step(S, a, dt); a.x = 0;
    }
  });
  function sheetsOf(n) { var d = L.rooms[n]; return d.q || (d.q = d.build(G.kit)); }
  function ropes(p, m, s) {                                                // a crooked beam with the cloth on it, four ropes, and those that have let go
    var g = p.g, i, x, y, sw = sway(m, p.t), t = p.t, k = m.tie, j = [2, 0, 3]; for (i = 0; i < 4; i++) {
      x = CX - 66 + i * 44; y = p.fy + edge(m, x) - 3; if (j.indexOf(i) >= 0 && j.indexOf(i) < k) { stroke(g, p.m[3], x + 8 - p.cx, -4, x + 8 - p.cx + M.sin(t * 2 + i) * 9, y - 34, 2, 1, i); continue; } stroke(g, p.m[3], x + (i - 1.5) * 6 - p.cx, -4, x + sw - p.cx, y, 2.4, 2.4, i); }
    for (i = -88; i < 88; i += 2) { x = CX + i + sw; y = p.fy + edge(m, CX + i) + m.bulge * M.cos(i / 88 * PI / 2) + (G.h(i, p.v, 6) - 0.5) * 1.4; rect(g, p.m[0], x - p.cx, y - 5, 2, 8); if (G.h(i >> 2, p.v, 2) > 0.3) rect(g, p.m[G.h(i >> 1, p.v, 9) > 0.6 ? 4 : 3], x - p.cx, y - 4, 2, 2); }
    if (k < 2) stroke(g, p.m[2], CX + 78 + sw - p.cx, p.fy - 8, 196 - p.cx, p.fy + 6, 2, 2, 8); stroke(g, p.m[2], CX - 78 + sw - p.cx, p.fy - 14, -12 - p.cx, p.fy + 6, 2, 2, 9);
  }

  // ---------------------------------------------------------------- the blows of the cloth. a: the painted one, he moves on his cloth by himself
  function add2(cell, id, who, gx, fn) { L.add([2], cell, id, who, '', function* (c, W, Z, d, S) { wide(S); B.own = true; if (PG.a.clip !== 'stand') S.kit.play(PG.a, 'stand'); tw(B, 'x', 90 - gx * side(S), 0.25); try { yield* fn(c, W, Z, d, S, S.kit, PG.a); } finally { calm(S); } }); }
  function calm(S) { var q = B; B = hung(); ['l', 'r', 'x', 'bulge', 'wipe', 'out'].forEach(function (n) { B[n] = q[n]; }); B.S = S; tw(B, 'bulge', 0, 0.3); tw(B, 'wipe', 0, 0.4); if (A) A.you = 0; YO.lit = 0; }
  function snap(l, r, t) { tw(B, 'l', l, t, 'in'); tw(B, 'r', r, t, 'in'); sfx('string', 0.6); sfx('curtain', 0.8); }

  // The grey one lifts a hand. The painted one swings, and what comes off the cloth is a stroke of the brush as wide as you.
  add2('S', 'brush', 'r', 0, function* (c, W, Z, d, S, k, a) {
    var q = { k: 0, f: 0 }; k.play(W, 'lb_hand', 0.4); k.play(a, 'tell_S', 0.3); tw(B, 'out', 1, 0.3); sfx('curtain', 0.7, 0.6); yield 0.5; k.cut(a, 'strike', 0.12); sfx('whoosh_s', 0.45);
    S.fx.front.push(function (g, ox, fy) { var i, j, u, x, y; for (i = 0; i < 90 * q.k; i++) { u = i / 90; x = 90 - d * 74 * M.cos(u * 2.9) - ox; y = fy - 150 + 158 * M.sin(u * 1.75) + q.f * (20 + G.h(i, 1, 2) * 60); for (j = -5; j < 6; j++) if (G.h(i >> 3, j, 4) > 0.12 + q.f) rect(g, j === -5 ? Q.bone[5] : G.h(j, 2, 4) > 0.8 ? Q.steel[1] : INK, x, y + j * 2.4 * M.sin(0.4 + u * 2.4), 3, 3); } }); tw(q, 'k', 1, 0.17, 'lin'); yield 0.15;
    H.land(c, S, d); k.play(Z, 'flung'); k.hop(Z, Z.x + d * 24, 30, 0.4); k.shake(4); tw(B, 'bulge', -16, 0.12); yield 0.2; tw(B, 'bulge', 0, 0.5, 'back'); tw(q, 'f', 1, 0.7, 'in'); yield 0.2; crash(S, Z, 0.9); k.play(Z, 'slam', 0.3, 1, 4); k.play(a, 'stand', 0.4); yield 0.5; k.play(W, 'idle', 0.3); rise(S, Z, d, 90 + d * 38, 10, 0.36); yield 0.36;
  });

  // You run him against the cloth. It gives like a sail, further and further, and then it gives you back.
  add2('G', 'sail', 'r', 26, function* (c, W, Z, d, S, k, a) {
    var x = Z.x, q = { k: 0 }; k.play(W, 'guard', 0.2, 0, 2); k.play(a, 'guard', 0.2, 0, 2); k.play(Z, 'dash'); k.go(Z, W.x + d * 34, 0.2, k.eIn); yield 0.12; k.cut(Z, 'thrust', 0.1); yield 0.1; sfx('shove', 0.6); B.out = 1; k.go(W, W.x - d * 12, 0.5); k.go(Z, Z.x - d * 14, 0.5, k.eOut);
    B.ink.push(function (p, sw) { for (var i = 0; i < 9; i++) if (q.k > 0.05) stroke(p.g, p.m[i & 1 ? 0 : 3], CX - 74 + i * 18 + sw - p.cx, p.fy + TOP + 30, lerp(CX - 74 + i * 18, W.x, q.k) - p.cx, p.fy - 30, 1, 3.4 * q.k, i); }); tw(q, 'k', 1, 0.5); tw(B, 'bulge', 40, 0.5); yield 0.56; sfx('silence', 1, 0.3); yield 0.1;
    tw(B, 'bulge', -34, 0.09, 'out'); tw(q, 'k', 0, 0.1); k.cut(a, 'straight', 0.05); sfx('gust', 1.5); yield 0.06; H.land(c, S, d); k.play(Z, 'undone'); k.hop(Z, x + d * 6, 96, 0.8); Z.trail = 0.5; sfx('whoosh_s', 0.6); yield 0.16; tw(B, 'bulge', 0, 0.6, 'back'); k.play(W, 'stand', 0.3); yield 0.62; Z.y = 0; Z.airborne = false; k.play(Z, 'crouchland', 0.5, 1, 4); k.shake(4); k.puff(Z.x, 60, true); sfx('land', 0.7); yield 0.5;
  });

  // Guard as you like: he has a rope untied, the picture tips, and you slide down it onto his fist. Then it tips the other way.
  add2('F', 'tip', 'r', 30, function* (c, W, Z, d, S, k, a) {
    var x = Z.x; k.play(Z, 'guard', 0.2, 0, 2); k.play(W, 'lb_hand', 0.3); k.play(a, 'lb_hand', 0.3); yield 0.42; snap(d > 0 ? 70 : -40, d > 0 ? -40 : 70, 0.2); k.cam.roll = -d * 5; yield 0.16; k.shake(3); k.play(Z, 'skid'); Z.flip = d > 0; Z.skid = 0.5; k.go(Z, W.x + d * 30, 0.46, k.eIn); sfx('stone', 1.3, 0.6); yield 0.36;
    k.cut(W, 'straight', 0.1); yield 0.1; H.land(c, S, d); k.play(Z, 'gutted', 0.12); W.next = ''; yield 0.24; snap(d > 0 ? -44 : 80, d > 0 ? 80 : -44, 0.18); k.cam.roll = d * 5; yield 0.14; k.play(Z, 'tumble', 0.5); k.go(Z, x + d * 26, 0.44, k.eIO); k.play(a, 'bow', 0.5); sfx('land', 1.1); yield 0.46; k.play(Z, 'crouchland', 0.4, 2, 4); k.play(W, 'stand', 0.3); yield 0.36;
  });

  // You do not cut him, you cut what holds the picture up. The beam comes down on the grey one, with everything that hangs on it.
  add2('S', 'beam', 'p', 0, function* (c, W, Z, d, S, k, a) {
    var x = Z.x, wx = W.x; k.play(Z, 'tell_F', 0.3); k.play(W, 'leap', 0.12); k.hop(W, 90 - d * 4, 86, 0.6); W.trail = 0.4; sfx('leap', 1); yield 0.22; k.cut(W, 'uppercut', 0.1); yield 0.1; k.line(90 - d * 20, -130, 90 + d * 66, -190, 5, 0.2, INK, 23); sfx('cut_big', 1.3); k.hold(0.06); k.play(Z, 'stand', 0.1); yield 0.14;      // he looks up
    snap(d > 0 ? 6 : 158, d > 0 ? 158 : 6, 0.2); k.play(a, 'undone'); yield 0.19; H.land(c, S, d); k.play(Z, 'slam', 0.12, 1, 1); crash(S, Z, 1.2); sfx('door_burst', 0.7); H.stone(S, x, -40, 14, d); W.land = 'crouchland'; tw(B, 'bulge', 14, 0.1); yield 0.6; k.play(W, 'stand', 0.2); k.go(W, wx, 0.3); k.play(Z, 'slam', 0.2, 3, 4); yield 0.2; sfx('yank', 0.7); tw(B, 'l', 4, 0.4, 'back'); tw(B, 'r', 24, 0.4, 'back'); k.play(a, 'stand', 0.4); yield 0.36;
  });

  // His arm comes out of the paint. You catch it and pull, and all the paint comes with it: he runs off the cloth into your hands.
  add2('G', 'pull', 'p', 0, function* (c, W, Z, d, S, k, a) {
    var q = { k: 0, e: 0 }, x = Z.x; k.play(W, 'guard', 0.2, 0, 2); k.play(Z, 'tell_S', 0.2); k.play(a, 'tell_S', 0.24); tw(B, 'out', 1, 0.2); yield 0.34; k.cut(a, 'thrust', 0.12); k.play(Z, 'thrust', 0.2, 0, 2); yield 0.06;
    S.fx.front.push(function (g, ox, fy) { if (q.k <= 0) return; var h = spot(PG, PG.hand[0], PG.hand[1]), x1 = W.x + d * 12 - ox, i; for (i = -1; i < 3; i++) stroke(g, i < 0 ? Q.bone[5] : INK, lerp(h[0] - ox, x1, q.e), lerp(fy + h[1], fy - 30, q.e) + i * 2, lerp(h[0] - ox, x1, q.k), lerp(fy + h[1], fy - 30, q.k) + i * 2, 4 * (1 - q.e), 3 * (1 - q.e), i + 4); }); tw(q, 'k', 1, 0.08, 'lin'); yield 0.08; sfx('clash_g', 0.8); k.shake(3); k.hold(0.08); k.play(W, 'overback', 0.3, 0, 0); yield 0.22;
    k.play(W, 'heave', 0.3, 0, 3); k.go(W, W.x - d * 10, 0.3); tw(B, 'wipe', 0.94, 0.36, 'in'); sfx('splash', 0.7); k.play(Z, 'skid'); Z.flip = d < 0; k.go(Z, W.x + d * 26, 0.34, k.eIn); yield 0.26; tw(q, 'e', 1, 0.3); k.cut(W, 'pommel', 0.1); yield 0.1; H.land(c, S, d); k.play(Z, 'hit', 0.2, 1, 2); k.burst('ash', Z.x, -30, 14, 0, 3, 1.4); k.go(Z, x + d * 8, 0.5, k.eOut); Z.skid = 0.4; yield 0.24; q.k = 0; yield 0.2; k.play(Z, 'kneel', 0.3); a.t = 0; k.play(a, 'stand'); yield 0.3;
  });

  // You go behind the picture. He sees you pass as a shadow in the cloth, and guards the wrong end of it; you come through beside him, sword first.
  add2('F', 'through', 'p', 24, function* (c, W, Z, d, S, k, a) {
    var x = W.x, q = { k: 0 }, y = wake(S, YO, W); k.play(Z, 'guard', 0.2, 0, 2); k.play(a, 'guard', 0.2, 0, 2); k.play(W, 'dash'); k.go(W, x - d * 50, 0.18, k.eIn); sfx('dash', 1.3); yield 0.18; W.hidden = true; y.flip = d < 0; k.play(y, 'sprint'); y.x = 90 - d * 70; k.go(y, 90 + d * 66, 0.62, k.eLin); if (A) A.you = 0;
    B.ink.push(function (p) { if (y.mt < y.md) { step(S, y, 1 / 60); photo(YO, S.st.clock); p.g.drawImage(YO.cv, M.round(y.x - p.cx) - 152, p.fy - 232); } if (q.k > 0) { stroke(p.g, p.m[0], q.x - 7 - p.cx, p.fy - 78, q.x + 7 - p.cx, p.fy - 4, 17 * q.k, 9 * q.k, 5); stroke(p.g, p.m[6], q.x - 13 * q.k - p.cx, p.fy - 78, q.x + 2 - p.cx, p.fy - 4, 3, 1, 6); } }); sfx('curtain', 1.3, 0.6); yield 0.3; Z.flip = !Z.flip; yield 0.32;
    q.x = Z.x + d * 22; q.k = 1; W.hidden = false; W.flip = d > 0; W.x = W.px = q.x; W.y = -10; k.cut(W, 'thrust', 0.05); k.lift(W, 0, 0.12); sfx('screen_cut', 1.2); tw(B, 'bulge', 12, 0.08); yield 0.05; H.land(c, S, -d); k.play(Z, 'gutted', 0.14); k.go(Z, Z.x - d * 24, 0.3, k.eOut); yield 0.34; tw(q, 'k', 0, 0.6, 'in'); k.play(Z, 'sink', 0.4, 0, 3); yield 0.24; W.flip = d < 0; k.play(W, 'sprint'); k.hop(W, x, 30, 0.42); W.land = 'land'; yield 0.42;
  });

  // The way in: you are still in the morning when a rope gives. The edges of the world come in, and it was a cloth.
  // The wrapped blow. Lost: he knocks you into the picture; the painted one pats your head, and it shakes you out. Won: you take the red by its end and pull the whole picture down on him.
  L.room(2, {
    enter: function* (S) {
      var k = S.kit; wide(S); if (!A || A.S !== S) { L.go(S, 1); yield 0.05; } L.go(S, 2); B = hung(); B.S = S; B.own = true; B.open = 0; B.wipe = 1; B.l = B.r = -8; k.play(S.P, 'stand'); k.play(S.V, 'stand'); yield 0.45; sfx('string', 0.5); k.shake(3); k.play(S.V, 'lb_hand', 0.4); yield 0.35; tw(B, 'open', 0.96, 0.6, 'io'); sfx('curtain', 0.6); yield 0.6;
      sfx('string', 0.8); snap(-3, 40, 0.16); yield 0.16; B.open = 1; k.shake(5); sfx('door_burst', 0.8, 0.7); k.play(S.P, 'tell_G', 0.2); tw(B, 'r', 19, 0.5, 'back'); yield 0.4; tw(B, 'wipe', 0, 0.7, 'lin'); sfx('ember', 0.6); k.play(PG.a, 'stand'); yield 0.8; k.play(S.V, 'bow', 0.5); k.play(PG.a, 'bow', 0.5); yield 0.5; calm(S);
    },
    wrapped: function* (S, res, api) {
      var k = S.kit, P = S.P, V = S.V, d = side(S), a = PG.a, y = wake(S, YO, P), x = P.x, q = { k: 0 }, i; wide(S); B.own = true; tw(B, 'x', 90, 0.2); S.st.top = res.won;
      if (res.won === 'r') {
        k.play(V, 'lb_hand', 0.4); k.play(a, 'stand', 0.2); k.play(P, 'stand'); yield 0.6; k.play(V, 'dash'); k.go(V, P.x + d * 34, 0.14, k.eIn); yield 0.12; k.cut(V, 'uppercut', 0.08); yield 0.08; api.hit(); hurt(S, P, -d, 9); k.play(P, 'flung'); k.hop(P, 90 - d * 44, 34, 0.34, -46); sfx('whoosh_f', 0.6); yield 0.32;
        P.hidden = true; B.ink.push(function (p, sw) { photo(YO, S.st.clock); p.g.drawImage(YO.cv, M.round(90 - d * 44 + sw - p.cx) - 152, M.round(p.fy - 224 + q.k)); }); YO.lit = 1; tw(B, 'x', 90 + d * 14, 0.4); y.flip = d > 0; k.play(y, 'slamwall', 0.4, 1, 4); tw(B, 'bulge', 18, 0.1); sfx('splash', 0.6); k.shake(4); yield 0.35; k.play(y, 'stand'); tw(B, 'bulge', 0, 0.3); k.play(V, 'walk'); k.go(V, 90 + d * 38, 0.5, k.eLin); yield 0.4;
        k.play(V, 'stand', 0.3); B.out = 1; k.play(a, 'lb_lean', 0.3, 0, 1); yield 0.4; for (i = 0; i < 2; i++) { q.k = 3; sfx('step', 1.4, 0.4); yield 0.1; q.k = 0; yield 0.14; } k.play(a, 'stand', 0.3); yield 0.16; tw(B, 'bulge', -30, 0.1); sfx('gust', 1.2); yield 0.08; B.ink.length = 0; P.hidden = false; P.x = 90 - d * 44; P.y = -40; k.play(P, 'flung'); k.hop(P, x - d * 6, 16, 0.34); yield 0.34; crash(S, P, 0.8); k.play(P, 'slam', 0.3, 1, 4); yield 0.5;
      } else {
        k.play(V, 'lb_hand', 0.4); k.play(a, 'tell_S', 0.4); yield 0.5; k.play(P, 'leap', 0.1); k.hop(P, 90 + d * 26, 30, 0.3, -84); P.trail = 0.3; sfx('leap', 1); yield 0.3; k.play(P, 'climb'); k.play(a, 'caught', 0.3, 0, 2); sfx('yank', 0.8); B.r += 22; k.shake(2); yield 0.34; k.play(V, 'tell_G', 0.2); B.l += 30; sfx('string', 0.6); k.shake(3); yield 0.3;
        snap(236, 250, 0.3); k.play(a, 'undone'); k.lift(P, 0, 0.28, k.eIn); P.land = 'crouchland'; k.go(P, 90 - d * 24, 0.28); yield 0.24; api.hit(); hurt(S, V, d, 0); k.play(V, 'slam', 0.1, 1, 1); crash(S, V, 1.3); sfx('door_burst', 0.6);
        S.fx.front.push(function (g, ox, fy) { var i, u, y; for (i = -50; i <= 50; i++) { u = 1 - i * i / 2500; y = q.k * M.sqrt(u) * (13 + G.kit.big(i + 60, 1, 13) * 26); rect(g, INK, V.x + i - ox, fy - y - 1, 1, y + 3); rect(g, Q.bone[M.abs(i) > 44 ? 3 : 4], V.x + i - ox, fy - y, 1, y); } if (q.k) for (i = 0; i < 7; i++) stroke(g, i & 1 ? INK : Q.bone[i % 3 ? 2 : 5], V.x - 10 + i * 3 - ox, fy - 21 + (i & 1) * 4, V.x - 44 + i * 14 - ox, fy, 1, i & 1 ? 1.6 : 4, i); }); q.k = 1; yield 0.9;
        k.play(P, 'stand', 0.3); k.go(P, x, 0.4, k.eIO); q.k = 0.8; yield 0.12; q.k = 1; yield 0.4; sfx('yank', 0.6); k.play(a, 'stand'); tw(B, 'l', 0, 0.4); tw(B, 'r', 22, 0.4); q.k = 0; k.play(V, 'slam', 0.3, 3, 4); yield 0.4;
      }
      calm(S); P.hidden = false;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
