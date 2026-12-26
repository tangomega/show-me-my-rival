// SHOW ME MY RIVAL 2.0 - fight or flight: how each place of the Hunt begins, how he prowls while you choose, how you run, and what brings him off his feet at the end of a stage.
//   R.HuntMoves.enter.road / .city / .dark     the fear begins
//   R.HuntMoves.run(S, sc, res)                one of six chases (city: tower, walls, ledge; dark: sparks, strobe, edge), and in each his blow res.k hits air in its own way:
//                                              S he comes down from above and splits the ground | G he comes through whatever is between you | F he is not where you look
//                                              It ends in another corner of the place (R.HuntPlace.part). sc.o.chase or R.HuntChase.next = 'tower' forces one (for films).
//   R.HuntMoves.won(S, sc, i)                  what breaks his balance, stages 0 to 3
//   every h_ set gets rest(S, dt): he walks, turns, cracks his neck, comes one step too near; the longer you wait, the nearer he is
// The chases are pictures of their own (st.wild): a small world with a camera that runs along, painted with the brushes of hunt_places.js. All time is the engine's.
// The page takes the files by their names, so this one is there before hunt_places.js: it waits for its brushes and starts when that file calls R.HuntChase.start().
(function (R) {
  'use strict';
  R.HuntChase = { next: null, last: [], start: start };
  function start() {
  var M = Math, PI = M.PI, HM = R.HuntMoves, PL = R.HuntPlace, U = PL.pen, C = R.HuntChase;
  var INK = U.INK, SH, G1 = R.Pal.R7.steel[0], G2 = R.Pal.R7.stone[4], G3 = R.Pal.R7.bone[3], PAPER = U.PAPER, WHITE = U.WHITE, RED = U.RED, DARK = U.DARK, bar = U.bar, poly = U.poly, noise = U.noise, mix = U.mix, clamp = U.clamp, sfx = HM.sfx;
  // whole pages, grounds and suns come from the painted sheets (hunt_sheets.js)
  function box(g, c, x, y, w, h) { if (w > 179 && SH.box(g, c, x, y, w, h)) return; U.box(g, c, x, y, w, h); }
  function disc(g, c, x, y, r) { if (r > 12 && SH.round(g, c, x, y, r)) return; U.disc(g, c, x, y, r); }
  function eIn(u) { return u * u; } function eOut(u) { u = 1 - u; return 1 - u * u * u; } function eIO(u) { return u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); }
  function part(u, a, b) { return clamp((u - a) / (b - a), 0, 1); }

  // ================================================================ a picture that runs: q.x q.y q.z the eye, q.p and q.v the two of them ({ x, y, f: looks left, hide, turn, c: one colour }), bits and cuts in the air
  function film(S) {
    SH = R.HuntSheets; var st = S.st, k = S.kit, E = R.Engine, q = { S: S, k: k, st: st, x: 0, y: 0, z: 1.2, low: 0.62, sh: 0, t: 0, fl: 0, lamp: 0, H: 360, bits: [], cuts: [], p: { x: 0, y: 0, f: true }, v: { x: 60, y: 0, f: true }, foot: 0, step: 0 };
    q.X = function (x) { return 90 + (x - q.x) * q.z; }; q.Y = function (y) { return q.H * q.low + (y - q.y) * q.z; };
    q.show = function (fn) { SH.shot(); st.wild = function (g, h) { q.H = h; g.save(); g.imageSmoothingEnabled = false; if (q.sh > 0.4) g.translate(M.round((noise(q.t * 71) - 0.5) * 2 * q.sh), M.round((noise(q.t * 53 + 9) - 0.5) * 2 * q.sh)); try { fn(g, h); } finally { g.restore(); } return true; }; };
    q.run = function* (sec, fn) {
      var t = 0, t0, d; while (t < sec) {
        if (fn) fn(M.min(1, t / sec), d || 0); t0 = E.time; yield 0; d = M.max(0, E.time - t0); t += d; q.t += d; q.sh *= M.pow(0.0006, d); q.fl -= d; q.lamp = M.max(0, q.lamp - d * 3.4);
        q.bits = q.bits.filter(function (b) { b.t += d; b.x += b.vx * d; b.vy += 620 * d; b.y += b.vy * d; return b.t < b.l; }); q.cuts = q.cuts.filter(function (b) { b.t += d; return b.t < b.l; });
      } if (fn) fn(1, 0);
    };
    q.chips = function (n, x, y, vx, vy, w, l) { for (var i = 0; i < n; i++) q.bits.push({ t: 0, l: (l || 0.7) * (0.5 + M.random()), x: x + (M.random() - 0.5) * (w || 20), y: y - M.random() * (w || 20) * 0.6, vx: vx * (0.3 + M.random()) + (M.random() - 0.5) * 90, vy: vy * (0.3 + M.random()), s: 1 + M.random() * 6, h: 1 + M.random() * 4, c: [INK, INK, G2, PAPER][M.floor(M.random() * 4)] }); };
    q.slash = function (x0, y0, x1, y1, w, l) { q.cuts.push({ t: 0, l: l || 0.22, a: x0, b: y0, c: x1, d: y1, w: w || 5 }); };
    q.air = function (g) {
      var i, b, u, w; for (i = 0; i < q.bits.length; i++) { b = q.bits[i]; box(g, q.dark && b.c === INK ? G2 : b.c, q.X(b.x), q.Y(b.y), b.s * M.max(0.8, q.z * 0.8), b.h); }
      for (i = 0; i < q.cuts.length; i++) { b = q.cuts[i]; u = b.t / b.l; w = b.w * (1 - u); u = M.max(0, u * 1.5 - 0.5); wedge(g, RED, q.X(mix(b.a, b.c, u)), q.Y(mix(b.b, b.d, u)) + 1, q.X(b.c), q.Y(b.d) + 1, w + 2); wedge(g, WHITE, q.X(mix(b.a, b.c, u)), q.Y(mix(b.b, b.d, u)), q.X(b.c), q.Y(b.d), w); }
    };
    // a body. line: the thread round it; c: one colour
    q.fig = function (g, a, x, y, z, flip, line, c, turn) {
      var f = a.flip, i, n = line === undefined || line === null ? 0 : 4; a.flip = !!flip;
      for (i = 0; i <= n; i++) { if (i === 0 && !n) i = 0; g.save(); g.translate(M.round(x * 2) / 2 + (i < n ? [1, -1, 0, 0][i] : 0), M.round(y * 2) / 2 + (i < n ? [0, 0, 1, -1][i] : 0)); g.scale(z, z); if (turn) { g.translate(0, -24); g.rotate(turn); g.translate(0, 24); } R.Art.live7(g, a, 0, 0, st.clock, i < n ? 1 : c === undefined || c === null ? 0 : 1, i < n ? line : c); g.restore(); }
      a.flip = f;
    };
    q.two = function (g, line, lv) { var v = q.v, p = q.p; if (!v.hide) q.fig(g, S.V, q.X(v.x), q.Y(v.y), q.z * (v.z || 1), v.f, lv === undefined ? line : lv, v.c, v.turn); if (!p.hide) q.fig(g, S.P, q.X(p.x), q.Y(p.y), q.z * (p.z || 1), p.f, line, p.c, p.turn); };
    // two rhythms of feet: yours quick and light, his slower, and louder as he gains
    q.feet = function (d, both) { var n; q.foot += d; q.step += d; if (q.foot > 0.15) { q.foot = 0; sfx('step', 1.15 + noise(q.t) * 0.2, 0.55); if (!q.dark) q.chips(1, q.p.x + 8, q.p.y, 60, -60, 4, 0.3); } if (both !== false && q.step > 0.2) { q.step = 0; n = clamp(1 - (M.abs(q.v.x - q.p.x) - 30) / 90, 0, 1); sfx('step', 0.55, 0.5 + 0.5 * n); q.sh = M.max(q.sh, 1 + n * 1.6); } };
    q.hit = function (n, stop) { q.sh = M.max(q.sh, n); q.fl = 0.06; q.lamp = 1.55; k.hold(stop); };
    q.end = function () { st.wild = null; S.st.near = 1; S.V.map7 = null; S.V.dark9 = undefined; };
    return q;
  }
  function wedge(g, c, x0, y0, x1, y1, w) { var a = M.atan2(y1 - y0, x1 - x0), s = M.sin(a) * w / 2, o = M.cos(a) * w / 2, mx = mix(x0, x1, 0.6), my = mix(y0, y1, 0.6); poly(g, c, [x0, y0, mx - s, my + o, x1, y1, mx + s, my - o]); }
  // Every picture gives the stage back, whatever happens in it
  function* reel(S, body) { var q = film(S); HM.free(S); S.P.trail = S.V.trail = 0; S.P.white = S.V.white = 0; S.P.y = S.V.y = 0; try { yield* body(q, S.kit, S.P, S.V); } finally { q.end(); S.kit.ts(1); } }

  // ---------------------------------------------------------------- the city that runs past
  function back(g, q) {
    if (q.fl > 0) { box(g, RED, 0, 0, 180, q.H); return; }
var y = q.H * q.low - q.y * 0.6; SH.page(g, 'noon'); SH.tile(g, 'mist', q.t * 60 + q.x * 0.05, 0); disc(g, RED, 126, q.H * q.low - 60, 21, 5);
    SH.strip(g, 'far', q.x * 0.1, y + 30 * q.z); SH.strip(g, 'town', q.x * 0.28, y + 60 * q.z); U.box(g, INK, 0, y + 60 * q.z - 1, 180, q.H);
    var i, x; for (i = 0; i < 9; i++) { x = ((noise(i + 7) * 300 + -q.x * 1.8 * (0.6 + i % 3 * 0.3)) % 300 + 300) % 300 - 60; box(g, i % 3 ? G3 : INK, x, noise(i + 21) * q.H * q.low, 24 + i % 4 * 14, 1); }      // the air itself
  }
  // roofs: [x left, x right, y, seed]
  function roofs(g, q, l) { var i, r, a, b, y; for (i = 0; i < l.length; i++) { r = l[i]; a = M.max(-4, q.X(r[0])); b = M.min(184, q.X(r[1])); y = q.Y(r[2]); if (b <= a || y > q.H) continue; g.save(); g.beginPath(); g.rect(a, y - 40, b - a, q.H); g.clip(); U.roof(g, M.round(q.X(r[0])), M.round(q.X(r[1])), M.round(y), q.H - y + 4, r[3], WHITE); g.restore(); } }
  function chimney(g, q, x, y, w, h) { x = q.X(x); y = q.Y(y); w *= q.z; h *= q.z; box(g, WHITE, x - 1, y - h - 1, w + 2, h + 1); box(g, INK, x, y - h, w, h + 2); box(g, WHITE, x - 3, y - h - 4, w + 6, 5); box(g, INK, x - 2, y - h - 3, w + 4, 4); for (var i = 5; i < h; i += 5) box(g, G1, x + 2 + i % 3 * 3, y - h + i, w * 0.4, 1); }
  // things right before the eye: they are there and gone
  function near(g, q, gap, seed) { var i, x, a = M.floor((q.x * 2.2 - 200) / gap); for (i = a; i < a + 6; i++) { x = 90 + (i * gap - q.x * 2.2); if (noise(i + seed) > 0.45) continue; box(g, INK, x, 0, 10 + noise(i) * 10, q.H); box(g, G1, x + 2, 0, 1, q.H); } }
  function dust(g, q, x, y, r, u) { var i, a; if (u >= 1) return; for (i = 0; i < 22; i++) { a = noise(i + 3) * r * 2 - r; box(g, i % 3 ? G3 : PAPER, q.X(x + a * (0.6 + u * 0.6)) - 9, q.Y(y - noise(i + 8) * r * 0.9 * (0.4 + u) * (1 - M.abs(a) / r / 1.3)), 18 + noise(i) * 20 * (1 - u), (3 + noise(i + 5) * 6) * (1 - u)); } }

  // ================================================================ his blow that hits air. You stand at q.p, looking right. o.dark: only what it lights is seen
  var MISS = {
    // STRIKE: from above. You are gone, and the ground is in two
    S: function* (q, k, P, V, o) {
      var x = q.p.x, y = q.p.y, v = q.v, p = q.p; v.hide = false; v.c = null; v.f = true; v.x = x + 46; v.y = y - 150; k.play(V, 'air'); sfx('whoosh_s', 0.5, 1); p.f = false;
      yield* q.run(0.14, function (u) { v.y = y - 150 + 92 * u; v.x = x + 46 - 14 * u; }); k.cut(V, 'strike', 0.07); k.play(P, 'flip', 0.4);
      yield* q.run(0.07, function (u) { v.y = y - 58 * (1 - eIn(u)); v.x = x + 32 - 8 * u; p.x = x - 14 * u; p.y = y - 10 * u; });
      v.y = y; o.split = x; q.slash(x + 26, y - 78, x - 14, y + 60, 9, 0.3); q.chips(22, x, y, -40, -260, 26); q.hit(11, 0.1); sfx('cut_big', 0.6, 1); sfx('land', 0.4, 1); HM.buzz([30]);
      yield* q.run(0.34, function (u) { p.x = x - 14 - 62 * eOut(u); q.x += (p.x + 38 - q.x) * 0.16; p.y = y - 10 * (1 - u) - 30 * M.sin(u * PI); }); p.y = y;
    },
    // GUARD: through everything, the hilt before him. You go under him
    G: function* (q, k, P, V, o) {
      var x = q.p.x, y = q.p.y, v = q.v, p = q.p; v.hide = false; v.c = null; v.f = true; v.y = y; v.x = x + 128; k.play(V, 'dash', 0.1); sfx('dash', 0.5, 1); p.f = false; k.play(P, 'slide', 0.5);
      if (o.burst) o.burst(); yield* q.run(0.1, function (u) { v.x = x + 128 - 50 * u; p.x = x + 8 * u; }); k.cut(V, 'pommel', 0.09);
      yield* q.run(0.12, function (u) { v.x = x + 78 - 84 * u; p.x = x + 8 + 40 * u; q.x += (x + 16 - q.x) * 0.2; }); o.wall = x - 34; q.chips(26, x - 34, y - 26, -190, -120, 40); q.hit(12, 0.1); sfx('door_burst', 0.6, 1); sfx('land', 0.45, 1); HM.buzz([30]);
      yield* q.run(0.34, function (u) { v.x = x - 6 - 30 * eOut(u); p.x = x + 48 + 34 * eOut(u); });
    },
    // FEINT: what you look at is not him. The point comes from behind
    F: function* (q, k, P, V, o) {
      var x = q.p.x, y = q.p.y, v = q.v, p = q.p; v.hide = false; v.y = y; v.x = x + 58; v.f = true; k.play(V, 'tell_F', 0.16, 0, 3); p.f = false; k.play(P, 'guard', 0.16, 0, 1); sfx('mind', 0.6, 0.6);
      yield* q.run(0.24, function () { v.c = q.t * 30 % 2 < 1 ? G3 : null; }); v.c = null; v.hide = true; q.chips(5, x + 58, y - 24, 0, -90, 26, 0.4); sfx('hunt_silence', 1, 0.8); yield* q.run(0.12);
      v.hide = false; v.f = false; v.x = x - 74; k.cut(V, 'thrust', 0.09); k.play(P, 'leap', 0.12); sfx('whoosh_f', 0.6, 1);
      yield* q.run(0.09, function (u) { v.x = x - 74 + 34 * u; p.y = y - 40 * eOut(u); }); q.slash(x - 60, y - 25, x + 110, y - 25, 7, 0.28); q.hit(8, 0.1); sfx('cut_big', 1.1, 1); HM.buzz([20]);
      yield* q.run(0.32, function (u) { p.y = y - 40 - 10 * M.sin(u * PI) + 50 * eIn(u) * 0.8; p.x = x + 58 * u; }); p.y = y;
    }
  };

  // ================================================================ THE CITY
  var RUN = { city: {}, dark: {} };
  // over the roofs; he cuts through a tower, and it comes down on the way you run
  RUN.city.tower = function* (q, k, P, V, c) {
    var L = [[-190, 260, 0, 3], [-560, -258, 16, 5], [-1300, -556, 6, 9]], p = q.p, v = q.v, o = {}, fall = -1, dst = 1, crash = 0, tx = -470;
    p.x = 6; v.x = 84; q.x = 26; q.y = -16; k.play(P, 'sprint'); k.play(V, 'sprint');
    q.show(function (g) {
      var u = fall < 0 ? 0 : fall, s = q.z; back(g, q); chimney(g, q, 70, 0, 12, 22); chimney(g, q, -96, 0, 16, 14); chimney(g, q, -340, 16, 11, 26);
      g.save(); g.translate(q.X(tx), q.Y(70)); g.scale(s, s); U.felled(g, 301, 66, 330, 1, 0, 0, 0.42, u, -1); g.restore();
      roofs(g, q, L); if (o.split !== undefined) { bar(g, q.fl > 0 ? WHITE : PAPER, q.X(o.split), q.Y(6), q.X(o.split - 12), q.H, 3); }
      if (crash) { rubble(g, q, tx - 90, 10, 80); } q.two(g, WHITE); q.air(g); dust(g, q, tx - 60, 8, 120, dst); if (q.z > 1.05 && !crash) near(g, q, 210, 3);
    });
    sfx('dash', 1, 1);
    yield* q.run(0.95, function (u, d) {
      p.x -= 300 * d; v.x = p.x + mix(78, 46, u); jump(p, -186, -262, 0, 16, 26); jump(v, -186, -262, 0, 16, 54); q.feet(d, v.y >= 0); q.x += (p.x + 16 - q.x) * M.min(1, d * 9); q.y += (p.y * 0.5 - 16 - q.y) * M.min(1, d * 6); q.z = mix(1.35, 1.15, u);
      if (v.y === 16 && !o.l) { o.l = 1; q.sh = 6; q.chips(12, v.x, 16, 60, -160, 24); sfx('land', 0.5, 1); }
    });
    // wide: how small you are, how high the thing is that he cuts
    k.play(V, 'tell_S', 0.16, 0, 3); yield* q.run(0.26, function (u, d) { p.x -= 292 * d; v.x -= 215 * d; q.x += (p.x - 12 - q.x) * M.min(1, d * 11); q.z = mix(1.15, 0.6, eIO(u)); q.y = mix(-12, -70, eIO(u)); q.feet(d); });
    k.cut(V, 'slash2', 0.07); yield* q.run(0.07, function (u, d) { p.x -= 292 * d; v.x -= 200 * d; }); q.slash(tx + 190, -190, tx - 110, -60, 9, 0.4); q.hit(7, 0.12); sfx('cut_big', 0.5, 1); fall = 0.01;
    yield* q.run(0.34, function (u, d) { p.x -= 250 * d; fall = 0.02 + 0.2 * u; q.x += (p.x + 6 - q.x) * M.min(1, d * 7); if (u > 0.4 && !o.s) { o.s = 1; sfx('hunt_silence', 1, 0.7); } q.feet(d, false); });
    k.play(P, 'slide', 0.5); sfx('gust', 0.6, 1); yield* q.run(0.3, function (u, d) { p.x -= mix(330, 200, u) * d; fall = 0.22 + 0.78 * eIn(u); v.x -= 60 * d; q.x += (p.x + 20 - q.x) * M.min(1, d * 7); q.y = mix(-70, -34, u); });
    crash = 1; v.hide = true; dst = 0; q.chips(40, tx - 60, 4, -60, -330, 120, 1); q.sh = 14; k.hold(0.09); sfx('door_burst', 0.4, 1); sfx('thunder', 0.7, 1); sfx('land', 0.3, 1); HM.buzz([60]);
    p.f = false; k.play(P, 'skid', 0.3); yield* q.run(0.5, function (u, d) { p.x -= 90 * (1 - u) * d; dst = u * 0.6; q.z = mix(0.6, 1.25, eIO(u)); q.x += (p.x + 26 - q.x) * M.min(1, d * 8); q.y = mix(-34, -20, u); if (u > 0.5 && P.clip !== 'stand') k.play(P, 'stand', 0.2); });      // it lies between you. Nothing moves
    o.burst = function () { q.chips(30, tx - 100, -10, -200, -200, 60, 0.9); crash = 1; sfx('door_burst', 0.8, 1); }; yield* MISS[c](q, k, P, V, o);
  };
  function jump(a, x0, x1, y0, y1, h) { var u; if (a.x > x0) { a.y = y0; return; } if (a.x < x1) { a.y = y1; return; } u = (a.x - x0) / (x1 - x0); a.y = mix(y0, y1, u) - h * 4 * u * (1 - u); }
  function rubble(g, q, x, y, w) { var i, a; for (i = 0; i < 26; i++) { a = noise(i + 3); poly(g, i % 4 === 0 ? G2 : INK, [q.X(x + (a - 0.5) * w * 2), q.Y(y + 4), q.X(x + (a - 0.5) * w * 2 + 6), q.Y(y - noise(i + 6) * 30 * (1 - M.abs(a - 0.5) * 1.6)), q.X(x + (a - 0.5) * w * 2 + 17), q.Y(y - noise(i + 9) * 22 * (1 - M.abs(a - 0.5) * 1.6)), q.X(x + (a - 0.5) * w * 2 + 22), q.Y(y + 4)]); } }

  // through the rooms; the doors are high enough for you
  RUN.city.walls = function* (q, k, P, V, c) {
    var p = q.p, v = q.v, o = {}, W = 104, broken = {}, n, gate = -624, shut = 0, open = 0, bulge = 0; p.x = 0; v.x = 96; q.x = 20; q.z = 1.3; q.y = -22; k.play(P, 'sprint'); k.play(V, 'sprint');
    q.show(function (g) {
      var i, a, b, x, j, n0, t0, y0 = q.Y(-74), y1 = q.Y(0), f = q.fl > 0; box(g, f ? RED : G3, 0, 0, 180, q.H); a = M.floor((q.x - 90) / W); 
      for (n0 = 1; n0 < 4; n0++) {                                             // the storeys over it
        t0 = q.Y(-92 * n0 - 74); if (f) continue; box(g, G1, 0, t0, 180, 74 * q.z);
        for (i = a * 2 - 2; i < a * 2 + 8; i++) { x = q.X(i * W / 2 + 14); box(g, noise(i + n0 * 31) > 0.7 ? PAPER : G3, x, t0 + 16 * q.z, 24 * q.z, 34 * q.z); box(g, G2, x + 11 * q.z, t0 + 16 * q.z, 2, 34 * q.z); box(g, G1, x + 30 * q.z, t0 + noise(i + n0) * 50, 8, 1); }
        for (i = a - 1; i < a + 4; i++) box(g, INK, q.X(i * W + n0 * 31), t0, 8 * q.z, 74 * q.z); box(g, WHITE, 0, t0 + 74 * q.z, 180, 1);
      }
      if (!f) for (i = a * 2 - 2; i < a * 2 + 8; i++) { x = q.X(i * W / 2 + 14); x -= (q.X(0) - 90) * 0.0; box(g, PAPER, x, q.Y(-58), 24 * q.z, 34 * q.z); box(g, G2, x + 11 * q.z, q.Y(-58), 2, 34 * q.z); box(g, G2, x, q.Y(-42), 24 * q.z, 2); if (noise(i + 4) > 0.5) { box(g, G2, x + 40, q.Y(-14), 18 * q.z, 14 * q.z); box(g, INK, x + 42, q.Y(-16), 14 * q.z, 2); } for (j = 0; j < 4; j++) box(g, G2, x + noise(i + j) * 40, q.Y(-70 + j * 17), 6 + j * 3, 1); }
      box(g, INK, 0, q.Y(-91), 180, y0 - q.Y(-91)); box(g, WHITE, 0, y0, 180, 1); for (i = 0; i < 8; i++) box(g, G1, ((i * 41 - q.x * q.z) % 300 + 300) % 300 - 60, y0 - 9, 26, 3); U.roof(g, 0, 180, M.round(y1), q.H, 0, WHITE); for (i = 0; i < 7; i++) box(g, G2, ((i * 41 - q.x * q.z) % 280 + 280) % 280 - 50, y1 + 5 + i % 3 * 5, 26, 1);
      for (i = a - 1; i < a + 4; i++) { x = q.X(i * W); if (i * W <= gate + 60 && i * W >= gate - 60) continue; b = 9 * q.z; if (!broken[i]) { box(g, WHITE, x - 1, y0, b + 2, q.Y(-33) - y0); box(g, INK, x, y0, b, q.Y(-33) - y0); } else { poly(g, INK, [x, y0, x + b, y0, x + b + 5, y0 + 12, x + b - 2, y0 + 20, x + 3, y0 + 10, x - 4, y0 + 17]); poly(g, INK, [x - 12, y1, x - 5, y1 - 9, x + 3, y1 - 4, x + 9, y1 - 12, x + 20, y1]); } }
      if (shut > 0) { x = q.X(gate); j = (y1 - y0) * shut; if (!open) { b = bulge * 9; box(g, WHITE, x - 1 - b, y0, 11 + b, j); box(g, INK, x - b, y0, 9 + b, j); for (i = 4; i < j; i += 7) box(g, G2, x - b, y0 + i, 9 + b, 1); } else { poly(g, INK, [x, y0, x + 9, y0, x + 9, y0 + 20, x, y0 + 34]); poly(g, INK, [x - 6, y1, x + 2, y1 - 20, x + 11, y1 - 32, x + 9, y1]); } }
      if (o.split !== undefined) bar(g, PAPER, q.X(o.split), y1, q.X(o.split - 10), q.H, 3); if (o.wall !== undefined) for (i = 0; i < 8; i++) bar(g, INK, q.X(o.wall), q.Y(-26), q.X(o.wall) + M.cos(i * 0.8) * 34, q.Y(-26) + M.sin(i * 0.8) * 30, 1);
      q.two(g, WHITE); q.air(g);
    });
    sfx('dash', 1, 1);
    yield* q.run(1.62, function (u, d) {
      p.x -= 330 * d; v.x = p.x + mix(98, 44, u); q.feet(d, true); q.x += ((p.x + v.x) / 2 - 12 - q.x) * M.min(1, d * 14); n = M.floor(v.x / W) + 1; q.z = mix(1.1, 1.35, u);
      if (n * W < 90 && !broken[n] && n * W > gate + 60) { broken[n] = true; q.chips(18, n * W, -20, -170, -130, 50); q.sh = 6 + u * 6; k.hold(0.03); sfx('door_burst', 0.95 - u * 0.35, 0.8 + u * 0.2); HM.buzz([15]); }
      shut = part(u, 0.72, 1) * 0.72;
    });
    k.play(P, 'slide', 0.46); sfx('string', 0.4, 0.7); yield* q.run(0.24, function (u, d) { p.x -= 300 * d; v.x -= 280 * d; shut = 0.72 + 0.28 * eIn(part(u, 0.45, 1)); q.x += (p.x + 16 - q.x) * M.min(1, d * 12); });
    shut = 1; v.hide = true; sfx('clang', 0.4, 1); sfx('land', 0.5, 1); q.sh = 8; q.chips(8, gate, 0, 0, -120, 12, 0.4); k.hold(0.05); p.f = false; k.play(P, 'skid', 0.2); o.x = p.x;
    yield* q.run(0.4, function (u) { p.x = o.x - 40 * eOut(u); q.x += (p.x + 30 - q.x) * 0.16; });                                           // it is shut. You hear him stand there
    if (c === 'G') { for (n = 0; n < 2; n++) { bulge = n + 1; q.sh = 6; sfx('land', 0.6 - n * 0.1, 1); q.chips(5, gate, -40, -60, -40, 20, 0.4); yield* q.run(0.15); } }
    else { sfx('hunt_breath', 0.8, 0.8, { left: 0.4 }); yield* q.run(0.22); }
    o.burst = function () { open = 1; q.chips(30, gate, -10, -240, -170, 50, 0.9); q.sh = 9; sfx('door_burst', 0.5, 1); }; if (c === 'S') { open = 1; q.slash(gate + 20, -84, gate - 12, 4, 7, 0.3); sfx('cut_big', 0.8, 0.8); q.chips(12, gate, -20, -60, -90, 40); }
    yield* MISS[c](q, k, P, V, o);
  };

  // under the edge of a roof, and he walks above you
  RUN.city.ledge = function* (q, k, P, V, c) {
    var p = q.p, v = q.v, o = {}, eye = 0, scr = 0, hole = 0, i, x, win = 0; p.x = 40; v.x = 120; q.x = 30; q.z = 1.3; q.y = -10; k.play(P, 'sprint'); k.play(V, 'sprint');
    q.show(function (g) {
      var y = q.Y(0), i, X, f = q.fl > 0, w; back(g, q); X = q.X(-300); w = q.X(230) - X; box(g, WHITE, X, y, w, 1); box(g, INK, X, y + 1, w, 9); box(g, G1, X, y + 3, w, 1);
      box(g, INK, X + 8, y + 9, w, q.H); for (i = -6; i < 6; i++) { box(g, i === 0 && win ? (f ? WHITE : PAPER) : i % 4 === 2 ? G2 : G1, q.X(i * 38 - 12), q.Y(20), 17 * q.z, 25 * q.z); box(g, INK, q.X(i * 38 - 4), q.Y(20), 1, 25 * q.z); box(g, i % 3 ? G1 : G2, q.X(i * 38 - 12), q.Y(68), 17 * q.z, 25 * q.z); }
      box(g, WHITE, q.X(-150), q.Y(52), 230 * q.z, 1); box(g, G2, q.X(-150), q.Y(52) + 1, 230 * q.z, 2);                                               // the ledge
      if (!v.hide && v.in) { g.save(); g.beginPath(); g.rect(q.X(-12), q.Y(20), 17 * q.z, 25 * q.z); g.clip(); q.fig(g, V, q.X(-7), q.Y(83), q.z * 0.95, v.f, null); g.restore(); }
      if (!v.hide && !v.in) q.fig(g, V, q.X(v.x), q.Y(v.y), q.z, v.f, WHITE, v.c); if (o.split !== undefined) { bar(g, WHITE, q.X(o.split + 22), q.Y(0), q.X(o.split - 14), q.H, 4); }
      if (hole) { poly(g, f ? WHITE : PAPER, [q.X(-24), q.Y(14), q.X(-6), q.Y(6), q.X(16), q.Y(12), q.X(24), q.Y(28), q.X(12), q.Y(50), q.X(-18), q.Y(52), q.X(-28), q.Y(32)]); }
      if (hole && !v.hide) q.fig(g, V, q.X(v.x), q.Y(v.y), q.z, v.f, WHITE); if (!p.hide) q.fig(g, P, q.X(p.x), q.Y(p.y), q.z, p.f, G3, null, p.turn); q.air(g);
      if (scr) { X = v.x + (v.f ? 26 : -26); if (noise(M.floor(q.t * 30)) > 0.3) { box(g, WHITE, q.X(X), y - 2, 3, 2); box(g, RED, q.X(X) + noise(q.t) * 8, y - 5, 2, 1); } }
    });
    sfx('dash', 1, 1); yield* q.run(0.34, function (u, d) { p.x -= 200 * d; v.x -= 150 * d; q.feet(d); }); k.play(P, 'slide', 0.3); x = p.x;
    yield* q.run(0.24, function (u) { p.x = mix(x, 15, u); p.y = -8 * M.sin(u * PI) + 52 * eIn(u); q.y = mix(-10, 22, u); v.x -= 0.6; q.x = mix(30, 0, eIO(u)); }); p.x = 15; p.y = 52; k.play(P, 'backwall'); q.sh = 2; sfx('step', 0.8, 0.8); q.chips(4, 0, 52, 0, -40, 14, 0.4);
    // he does not run any more. He knows
    v.x = 96; k.play(V, 'walk'); scr = 1; sfx('hunt_silence', 1, 0.8); i = 0;
    yield* q.run(1.15, function (u, d) { v.x = 96 - 96 * u; q.z = mix(1.3, 1.75, eIO(u)); q.y = mix(22, 24, u); if (u > (i + 0.5) / 4) { i++; sfx('hunt_step', 1, 1, { near: M.min(3, i) }); q.sh = 2 + i * 0.7; q.chips(3 + i, v.x, 8, 0, 30, 30, 0.8); } if (noise(M.floor(q.t * 14)) > 0.6) q.chips(1, v.x + 26, 4, 0, 10, 3, 0.6); });
    scr = 0; k.play(V, 'crack', 0.7, 0, 4); sfx('hunt_heart', 1, 1); yield* q.run(0.42);                                                               // over your head. He listens
    k.play(V, 'walk'); scr = 1; yield* q.run(0.3, function (u) { v.x = -44 * u; }); scr = 0; v.hide = true;
    if (c === 'F') { sfx('hunt_breath', 1, 0.8, { left: 0.3 }); yield* q.run(0.18); win = 1; v.hide = false; v.in = true; v.f = false; k.play(V, 'stand', 0.05); sfx('mind', 0.4, 1); yield* q.run(0.26); k.cut(V, 'thrust', 0.07); yield* q.run(0.07); q.slash(-10, 34, 80, 30, 6, 0.3); sfx('glass_storm', 1.1, 0.9); }
    else if (c === 'G') { sfx('hunt_breath', 1, 0.8, { left: 0.3 }); yield* q.run(0.22); hole = 1; v.hide = false; v.x = 4; v.y = 52; v.f = false; k.play(V, 'pommel', 0.3, 2, 3); sfx('door_burst', 0.5, 1); }
    else { sfx('hunt_breath', 1, 0.8, { left: 0.3 }); yield* q.run(0.14); v.hide = false; v.x = 30; v.y = 0; v.f = true; k.cut(V, 'strike', 0.08); yield* q.run(0.08); o.split = 0; q.slash(26, -40, -22, 90, 9, 0.3); sfx('cut_big', 0.6, 1); }
    q.chips(26, 0, 34, 60, -120, 40, 0.9); q.hit(11, 0.12); HM.buzz([40]); k.play(P, 'launch', 0.5); x = p.x;
    yield* q.run(0.42, function (u, d) { p.x = x + (c === 'G' ? 46 : -30) * u; p.y = 52 - 16 * M.sin(u * PI * 0.8) + 150 * eIn(u); q.y = 24 + 70 * eIn(u); q.z = mix(1.75, 1.2, u); p.turn = -u * 1.2; });      // and you let go
  };

  // ================================================================ THE DARK. Nothing is seen but his edges; every blow lights it once
  function night(q, V) { q.dark = true; V.map7 = U.DIM; }
  function gloom(g, q, more) {
    var i, x, lit = q.lamp > 0.55, y = q.Y(0); q.S.V.map7 = lit ? null : PL.mass; box(g, lit ? PAPER : INK, 0, 0, 180, q.H); U.halo(g, lit ? INK : RED, 90 - q.x * 0.02, q.H * q.low - 74, 58, 1, function (a) { return noise(M.floor(a * 80)) > 0.9; });
    if (lit) { for (i = 0; i < 5; i++) U.one(g, G3, ((i * 47 - q.x * 0.4) % 235 + 235) % 235 - 25, y, 0.8 + i % 3 * 0.12, i & 1); box(g, INK, 0, y, 180, q.H); }
    else for (i = 0; i < 16; i++) { x = ((i * 37 + noise(i) * 20 - q.x * q.z) % 230 + 230) % 230 - 30; box(g, i % 4 ? G1 : G2, x, y + 1 + i % 5 * 5, 6 + i % 3 * 8, 1); } if (more) more(g, lit);
  }
  function duo(g, q) { var lit = q.lamp > 0.55; q.two(g, lit ? WHITE : G2, lit ? WHITE : RED); }
  function sparks(q, x, y, n) { for (var i = 0; i < n; i++) q.bits.push({ t: 0, l: 0.12 + M.random() * 0.22, x: x, y: y, vx: 40 + M.random() * 160, vy: -M.random() * 170, s: 2, h: 1, c: M.random() < 0.5 ? WHITE : RED }); }
  // his blade strikes sparks behind you. Then it does not
  RUN.dark.sparks = function* (q, k, P, V, c) {
    var p = q.p, v = q.v, o = {}, tr = [], n = 0; night(q, V); p.x = 0; v.x = 92; q.x = 26; q.z = 1.35; q.y = -20; k.play(P, 'sprint'); k.play(V, 'sprint');
    q.show(function (g) { gloom(g, q); for (var i = 0; i < tr.length; i++) if (q.t - tr[i][1] < 0.6) box(g, q.t - tr[i][1] < 0.2 ? RED : DARK, q.X(tr[i][0]), q.Y(1), 5 * q.z, 1); if (o.split !== undefined) bar(g, WHITE, q.X(o.split), q.Y(0), q.X(o.split - 12), q.H, 2); duo(g, q); q.air(g); });
    sfx('dash', 1, 1); yield* q.run(1.15, function (u, d) { p.x -= 285 * d; v.x = p.x + mix(92, 40, u); q.feet(d); q.x += ((p.x + v.x) / 2 - 10 - q.x) * M.min(1, d * 14); sparks(q, v.x + 30, 0, n++ % 2 ? 2 : 1); if (n % 8 === 0) sfx('tick', 0.5 + M.random() * 0.2, 0.6); tr.push([v.x + 30, q.t]); if (tr.length > 60) tr.shift(); q.z = mix(1.3, 1.6, u); });
    v.hide = true; sfx('hunt_silence', 1, 1); yield* q.run(0.42, function (u, d) { p.x -= 285 * (1 - u * 0.4) * d; q.feet(d, false); q.x += (p.x + 4 - q.x) * M.min(1, d * 14); });                 // no step, no spark
    k.play(P, 'skid', 0.2); p.f = false; yield* q.run(0.22, function (u, d) { p.x -= 90 * (1 - u) * d; }); k.play(P, 'stand', 0.2); sfx('hunt_breath', 1, 0.9, { left: 0.4 }); yield* q.run(0.42, function (u, d) { q.z = mix(1.6, 2.1, u); q.x += (p.x - 12 - q.x) * M.min(1, d * 8); });
    v.hide = false; v.x = p.x - 27; v.f = false; k.play(V, 'stand', 0.05); sfx('hunt_step', 0.8, 1, { near: 3 }); yield* q.run(0.3);                                                                 // beside you
    p.f = true; k.play(P, 'hit', 0.2, 0, 0); yield* q.run(0.1); q.z = 1.35; v.hide = true; yield* MISS[c](q, k, P, V, o);
  };
  // towards us; the place is lit for an instant, five times. He is nearer in each
  RUN.dark.strobe = function* (q, k, P, V, c) {
    var on = 0, n = 0, z = 0.4, o = {}, i, t, side = 1, p = q.p, v = q.v; night(q, V); k.play(P, 'sprint'); k.play(V, 'stand', 0.05); q.dark = true;
    q.show(function (g, h) {
      var hy = h * 0.42, i, y, x; V.map7 = on ? null : U.DIM; box(g, on ? PAPER : INK, 0, 0, 180, h); if (on) { SH.strip(g, 'town', n * 47, hy + 4); SH.strip(g, 'pitch', n * 60, hy); road(g, hy, h); }
      for (i = 0; i < 14; i++) { t = (noise(i) + q.t * 1.7) % 1; t *= t; y = hy + t * (h - hy); x = 90 + (noise(i + 5) - 0.5) * 60 * (1 + t * 6); box(g, G1, x, y, 4 + t * 40, 1 + t * 2); }                        // the ground comes past
      if (n && n < 6) { x = 90 + [0, 16, -20, 14, -6, 0][n]; y = hy + 8 + z * 62; if (on) q.fig(g, V, x, y, z, n & 1, n > 2 ? WHITE : null, n < 3 ? INK : null); }
      x = 90 + M.sin(q.t * 9) * 5; q.fig(g, P, x, h * 0.9 + M.abs(M.sin(q.t * 19)) * -6, 2.3, M.sin(q.t * 9.5) > 0, on ? WHITE : G2);
    });
    sfx('dash', 1, 1); yield* q.run(0.25, function (u, d) { q.feet(d, false); });
    for (i = 0; i < 5; i++) { n = i + 1; z = [0.42, 0.7, 1.15, 1.8, 2.9][i]; on = 1; k.play(V, ['stand', 'stand', 'crack', 'stand', 'catch'][i], 0.05); sfx('hunt_step', 1, 1, { near: M.min(3, i) }); sfx('tick', 0.5, 0.7); q.sh = 1 + i; yield* q.run(0.09 + i * 0.012); on = 0; yield* q.run(0.27 - i * 0.035, function (u, d) { q.feet(d, false); }); }
    n = 6; on = 1; sfx('hunt_silence', 1, 1); yield* q.run(0.17); on = 0; k.play(P, 'stand', 0.1); yield* q.run(0.22);                                                                                  // lit once more: nobody
    q.dark = true; p.x = 0; p.y = 0; p.f = false; q.x = 0; q.y = -20; q.z = 1.4; v.hide = true; k.play(P, 'guard', 0.1, 0, 1); q.show(function (g) { gloom(g, q); if (o.split !== undefined) bar(g, WHITE, q.X(o.split), q.Y(0), q.X(o.split - 12), q.H, 2); duo(g, q); q.air(g); }); yield* q.run(0.12); yield* MISS[c](q, k, P, V, o);
  };
  // flat on the ground. His blade goes by before your face, and he is in it
  RUN.dark.edge = function* (q, k, P, V, c) {
    var p = q.p, v = q.v, o = {}, bx = 240, stop = 0, up = 0, face = 0, turn = 0; night(q, V); p.x = 30; v.x = 120; q.x = 30; q.z = 1.3; q.y = -20; k.play(P, 'sprint'); k.play(V, 'sprint');
    function scene(g) { gloom(g, q); if (o.split !== undefined) bar(g, WHITE, q.X(o.split), q.Y(0), q.X(o.split - 12), q.H, 2); duo(g, q); q.air(g); }
    q.show(scene); sfx('dash', 1, 1); yield* q.run(0.5, function (u, d) { p.x -= 285 * d; v.x = p.x + mix(90, 70, u); q.feet(d); q.x += (p.x + 26 - q.x) * M.min(1, d * 14); }); v.hide = true; k.play(P, 'crouchland', 0.2, 0, 2); yield* q.run(0.24, function (u, d) { p.x -= 160 * (1 - u) * d; q.z = mix(1.3, 1.9, u); q.x += (p.x - q.x) * M.min(1, d * 9); });
    // close: you at the back, small and still; the steel in front, as high as the picture
    k.pose(P, 'crouchland', 2); k.play(V, 'stand', 0.05); sfx('hunt_silence', 1, 0.7);
    q.show(function (g, h) {
      var y = h * 0.7, x = bx, i, w = 110, l = up * h; box(g, INK, 0, 0, 180, h); U.halo(g, RED, 90, h * 0.36, 58, 1, function (a) { return noise(M.floor(a * 80)) > 0.9; }); for (i = 0; i < 9; i++) box(g, G1, 20 + noise(i) * 140, h * 0.6 + i * 5, 14 + i * 5, 1);
      q.fig(g, P, 78, h * 0.63, 2, false, G2); 
      // the blade, from its point on the ground up and away to the right
      poly(g, G2, [x - 3, y + 2 - l, x + 250, y - h * 1.02 - l, x + 250 + w * 1.6, y - h * 0.9 - l, x + 15, y + 4 - l]); poly(g, PAPER, [x, y - l, x + 246, y - h - l, x + 250 + w, y - h * 0.96 - l, x + 13, y - 1 - l]); poly(g, WHITE, [x, y - l, x + 246, y - h - l, x + 254, y - h - l, x + 5, y - 1 - l]); for (i = 0; i < 9; i++) bar(g, G3, x + 40 + i * 24, y - 26 - i * 28 - l, x + 50 + i * 24, y - 38 - i * 28 - l, 1);
      if (face > 0) { g.save(); g.beginPath(); g.moveTo(x + 5, y - 1 - l); g.lineTo(x + 254, y - h - l); g.lineTo(x + 250 + w, y - h * 0.96 - l); g.lineTo(x + 13, y - 1 - l); g.closePath(); g.clip(); box(g, INK, x + 200 - 166 * face, 0, 260, h); q.fig(g, V, x + 126 - 46 * face, y + 64 - 60 * (1 - face) - l, 2.8, true, null); g.restore(); }
      if (!stop && noise(M.floor(q.t * 30)) > 0.2) for (i = 0; i < 6; i++) box(g, i % 2 ? RED : WHITE, x + 4 + noise(i + q.t * 9) * 46, y - noise(i + q.t * 13) * 26, 3, 1); box(g, DARK, x + 4, y + 4, 200, 1); box(g, RED, x + 4, y + 3, 60, 1);
    });
    yield* q.run(0.85, function (u, d) { bx = mix(200, 66, u); q.step += d; if (q.step > 0.4) { q.step = 0; sfx('hunt_step', 0.9, 1, { near: 3 }); q.sh = 3; } if (noise(M.floor(q.t * 12)) > 0.5) sfx('tick', 0.45, 0.4); });
    stop = 1; sfx('hunt_heart', 1, 1); yield* q.run(0.2); yield* q.run(0.42, function (u) { face = eIO(u); }); sfx('hunt_breath', 0.7, 1, { left: 0.2 }); yield* q.run(0.16); yield* q.run(0.12, function (u) { up = eIn(u); }); sfx('whoosh_s', 0.5, 1);
    q.show(scene); q.z = 1.4; q.y = -20; q.x = p.x; k.play(P, 'guard', 0.08, 0, 1); yield* q.run(0.06); yield* MISS[c](q, k, P, V, o);
  };

  // ================================================================ RUN
  HM.run = function* (S, sc, res) {
    var k = S.kit, P = S.P, V = S.V, id = PL.id === 'dark' ? 'dark' : 'city', l = Object.keys(RUN[id]), n = C.next && RUN[id][C.next] ? C.next : null, i, c = res.k || 'S', left;
    if (!n) { left = l.filter(function (a) { return C.last.indexOf(a) < 0; }); if (!left.length) { C.last = C.last.filter(function (a) { return l.indexOf(a) < 0; }); left = l; } n = left[M.floor(M.random() * left.length)]; } C.next = null; C.last.push(n); if (C.last.length > 4) C.last.shift();
    yield* reel(S, function* (q, k, P, V) { yield* RUN[id][n](q, k, P, V, c); });
    // another corner. You are there first; you always are
    PL.part++; PL.grooves.length = 0; i = PL.part % 3; HM.place(S); HM.free(S); P.x = P.px = S.mid + 24; V.x = V.px = S.mid + 42; V.hidden = true; S.st.cam.foc = S.mid; P.flip = false; k.play(P, 'skid', 0.3); k.go(P, S.mid - 42, 0.36, k.eOut); k.puff(P.x, -60, true); sfx('land', 0.9, 0.7); yield 0.24;
    if (i === 0) { V.hidden = false; V.x = V.px = S.mid + 58; V.y = -170; V.airborne = true; k.play(V, 'fall'); k.go(V, S.mid + 42, 0.17, k.eLin); k.lift(V, 0, 0.17, k.eIn); V.land = 'land'; yield 0.18; ground(S, V.x); yield 0.22; }
    else if (i === 1) { V.hidden = false; V.x = V.px = S.mid + 110; k.play(V, 'sprint'); k.go(V, S.mid + 42, 0.24, k.eOut); sfx('step', 0.5, 1); yield 0.24; k.play(V, 'land', 0.2); k.shake(3); yield 0.16; }
    else { k.play(P, 'stand', 0.1); yield 0.16; V.hidden = false; k.play(V, 'stand', 0.05); sfx('hunt_step', 0.8, 1, { near: 3 }); k.shake(2); yield 0.26; }                                                        // he is simply there
    k.play(P, 'idle', 0.16); k.play(V, 'idle', 0.2); yield* HM.done(S, false);
  };
  function ground(S, x) { var k = S.kit; k.shake(6); k.ring(x, 0, 64, 0.22, 0.35, 23, 4); k.scar(x - 16, 30, 1); k.puff(x - 12, -100, true); k.puff(x + 12, 100, true); k.spark(x, -2, 10, -PI / 2, 2.4, 200, 23, 18); sfx('land', 0.5, 1); }

  // ================================================================ HOW IT BEGINS
  // The first of all pictures. He walks. Every time you blink he is nearer. Then you blink once more
  // the road itself: bone, torn at both edges, from the black sun down to you
  function edge(i, s) { var n = i / 5, k = M.floor(n); return mix(noise(k + s), noise(k + s + 1), n - k) * 34 + noise(i + s * 3) * 5; }
  function road(g, hy, h) { var i, y, a, w, l = [], r = []; for (i = 0; i <= 40; i++) { a = i / 40; y = hy + a * (h - hy); w = 26 + a * 96; l.push(90 - w - edge(i, 11) * (0.3 + a), y); r.push(y, 90 + w + edge(i, 71) * (0.3 + a)); } poly(g, PAPER, l.concat(r.reverse())); box(g, WHITE, 0, hy, 180, 1); }
  HM.enter.road = function* (S) {
    yield* reel(S, function* (q, k, P, V) {
      var z = 0.13, lid = 1, gone = 0, sh = 0, i, Z = [0.13, 0.24, 0.46, 0.95, 2.1], shut = 0; k.play(V, 'stalk', 0.05); k.play(V, 'walk'); k.play(P, 'turnaway', 0.01, 3, 3); k.pose(P, 'turnaway', 3);
      q.show(function (g, h) {
        var hy = M.round(h * 0.4), i, a, y, x, X, Y; SH.page(g, 'day'); g.save(); g.beginPath(); g.rect(0, 0, 180, hy); g.clip(); SH.tile(g, 'smoke', 60 - q.t * 7, 30); g.restore();
        disc(g, RED, 90, hy - 16, 49, 4); disc(g, INK, 90, hy - 16, 45, 9); SH.strip(g, 'pitch', 20, hy); road(g, hy, h);
        for (i = 0; i < 2; i++) bar(g, G3, 90 + (i ? 3 : -3), hy + 2, 90 + (i ? 1 : -1) * 130, h, 1); for (i = 0; i < 30; i++) { a = noise(i + 300); a *= a; y = hy + 5 + a * (h - hy); box(g, i % 4 ? G3 : G2, noise(i + 330) * 200 - 10, y, 4 + 50 * a, a > 0.4 ? 2 : 1); }
        if (!gone) { X = 90 + M.sin(q.t * 2) * z; Y = hy + 1 + z * (h - hy) * 0.33; g.save(); g.beginPath(); g.rect(0, Y, 180, h); g.clip(); g.translate(X, Y); g.transform(1, 0, 0.12, -2.6, 0, 0); g.scale(z, z); R.Art.live7(g, V, 0, 0, q.st.clock, 1, INK); g.restore(); q.fig(g, V, X, Y, z, true, z > 0.3 ? WHITE : null, z < 0.3 ? INK : null); }      // before him his shadow, long before he is there
        if (gone && sh > 0) { g.save(); g.translate(86, h * 1.02); g.transform(1, 0, 0.1, 1.5 * sh, 0, 0); g.scale(3.4, 3.4); R.Art.live7(g, V, 0, 0, q.st.clock, 1, INK); g.restore(); }                                                                             // it falls on the road from behind you
        q.fig(g, P, 62, h * 0.93, 2.6, false, WHITE);
        if (shut > 0) { a = h * 0.5 * shut; box(g, INK, 0, 0, 180, a); box(g, INK, 0, h - a, 180, a + 1); if (shut > 0.8) { U.halo(g, DARK, 90, hy - 16, 47, 2); if (!gone) { X = 90; Y = hy + 1 + z * (h - hy) * 0.33; q.fig(g, V, X, Y, z, true, null, RED); } for (i = 0; i < 9; i++) box(g, i % 3 ? G1 : DARK, 20 + noise(i + 60) * 130, h * 0.2 + noise(i + 70) * h * 0.6, 10 + noise(i) * 24, 1); } /* what stays behind closed lids */ for (i = 0; i < 18; i++) if (shut < 1) { box(g, INK, i * 10, a, 6, noise(i) * 9); box(g, INK, i * 10 + 3, h - a - noise(i + 5) * 6, 6, 8); } }
      });
      shut = 1; sfx('gust', 0.5, 0.7); yield* q.run(0.3); yield* q.run(0.3, function (u) { shut = 1 - eIO(u); }); yield* q.run(0.75);
      for (i = 1; i < 5; i++) { yield* q.run(0.07, function (u) { shut = u; }); z = Z[i]; sfx('hunt_step', 1, 0.6 + i * 0.1, { near: M.min(3, i - 1) }); yield* q.run(0.07); yield* q.run(0.1, function (u) { shut = 1 - u; }); q.sh = i > 2 ? 3 : 0; if (i > 2) sfx('hunt_heart', 1, 0.8); yield* q.run(i === 4 ? 0.34 : 0.5 - i * 0.05, function (u) { z = Z[i] * (1 + 0.07 * u); }); }
      yield* q.run(0.06, function (u) { shut = u; }); gone = 1; sfx('hunt_silence', 1, 1); yield* q.run(0.1); yield* q.run(0.12, function (u) { shut = 1 - u; }); yield* q.run(0.55);                                                                                    // the road is empty
      k.play(V, 'tell_S', 0.6, 0, 3); sfx('hunt_breath', 0.8, 1, { left: 0.3 }); yield* q.run(0.62, function (u) { sh = eOut(u); });
    });
    // from the side: his sword is already on its way
    var k = S.kit, P = S.P, V = S.V, c = S.st.cam, m = S.mid; HM.free(S); P.x = P.px = m + 2; V.x = V.px = m + 36; P.flip = true; V.flip = true; c.foc = m; c.hold = m + 10; c.zf = 1.5; k.pose(V, 'strike', 2); k.play(P, 'turnaway', 0.1, 0, 0); k.cut(V, 'strike', 0.1); yield 0.06; P.flip = false; k.play(P, 'skid', 0.3); k.go(P, m - 42, 0.34, k.eOut); yield 0.05;
    ground(S, m + 6); k.line(m + 30, -76, m - 4, 4, 6, 0.24, 23, 18); sfx('cut_big', 0.6, 1); k.hold(0.1); HM.buzz([40]); c.hold = null; c.zf = 0; yield 0.5; k.go(V, m + 42, 0.3, k.eIO); k.play(V, 'stand', 0.3); yield 0.3; k.play(V, 'crack', 0.7, 0, 4); yield 0.5; k.play(P, 'idle', 0.2); yield* HM.done(S, false);
  };
  // Windows. They go out, one after another, and they come your way
  HM.enter.city = function* (S) {
    yield* reel(S, function* (q, k, P, V) {
      var off = 0, i, wall = 0, face = 0, look = -40, lit = 24, p = q.p, v = q.v, N = 24, burst = 0; p.x = 128; p.f = true; q.x = 60; q.z = 1; q.y = 0; k.play(P, 'sprint'); k.play(V, 'stand', 0.05); v.hide = true;
      function win(i) { return [150 - (i % 6) * 23, -148 + M.floor(i / 6) * 34]; }
      q.show(function (g, h) {
        var i, w, X, Y, y = q.Y(0), a = q.X(-3), f = q.fl > 0; q.y = look; y = q.Y(0); back(g, q); g.save(); g.beginPath(); g.rect(a, 0, q.X(172) - a, y); g.clip(); SH.page(g, 'pit'); g.restore(); box(g, WHITE, a - 1, 0, 1, y); for (i = 0; i < 60; i++) box(g, G1, a + 3 + noise(i) * 160 * q.z, noise(i + 80) * y, 4 + noise(i + 2) * 9, 1);
        for (i = -6; i < N; i++) { w = win(i < 0 ? i + 6 : i); X = q.X(w[0] - 8); Y = q.Y(w[1] - (i < 0 ? 34 : 0)); box(g, G1, X - 1, Y - 1, 13 * q.z + 2, 19 * q.z + 2); box(g, i >= off ? (f ? WHITE : PAPER) : INK, X, Y, 13 * q.z, 19 * q.z); if (i === N - 1 && wall) { g.save(); g.beginPath(); g.rect(X, Y, 13 * q.z, 19 * q.z); g.clip(); q.fig(g, V, X + (7 - 1.5 * face) * q.z, Y + (54 + 9.7 * face) * q.z, q.z * (0.9 + 0.12 * face), true, null); g.restore(); if (face > 0.5) { box(g, RED, X - 2, Y - 3, 13 * q.z + 4, 2); box(g, RED, X - 2, Y + 19 * q.z + 1, 13 * q.z + 4, 2); } } else box(g, INK, X + 6 * q.z, Y, 1, 19 * q.z); if (i !== N - 1 || !wall) box(g, INK, X, Y + 8 * q.z, 13 * q.z, 1); }
        U.roof(g, 0, 180, M.round(y), h - y, 40, WHITE); if (burst) { w = win(N - 1); X = q.X(w[0]); Y = q.Y(-20); if (f) SH.spark(g, X, Y - 8, 90, 1); poly(g, f ? RED : G3, [X - 22, Y - 34, X - 4, Y - 44, X + 16, Y - 32, X + 26, Y - 8, X + 14, Y + 20, X - 20, Y + 21, X - 30, Y - 4]); } q.two(g, WHITE); q.air(g);
      });
      yield* q.run(0.55, function (u, d) { p.x = mix(150, 30, u); q.x = mix(96, 74, u); q.feet(d, false); }); k.play(P, 'skid', 0.2); p.f = false; yield* q.run(0.2, function (u) { p.x = 30 - 14 * eOut(u); }); k.play(P, 'stand', 0.2); sfx('hunt_breath', 1, 0.9, { left: 0.4 }); yield* q.run(0.45);      // out of breath. Nobody behind you
      sfx('hunt_silence', 1, 0.8); for (i = 0; i < 4; i++) { off = [2, 5, 9, 12][i]; sfx('hunt_step', 1, 0.7, { near: 0 }); sfx('tick', 0.5, 0.8); yield* q.run(0.34 - i * 0.05); }
      yield* q.run(0.95, function (u) { var n = 12 + M.floor(u * 11.99); if (n !== off && n < N) { off = n; sfx('tick', 0.5 + n * 0.03, 0.9); if (n % 3 === 0) { sfx('hunt_step', 1, 1, { near: 2 }); q.sh = 2; } } q.z = mix(1, 1.5, eIn(u)); q.x = mix(74, 28, eIO(u)); });
      wall = 1; sfx('mind', 0.4, 1); sfx('hunt_heart', 1, 1); i = win(N - 1); yield* q.run(0.3); sfx('hunt_step', 0.7, 1, { near: 3 }); lit = q.y; yield* q.run(0.16, function (u) { q.z = mix(1.5, 5.6, eIO(u)); q.x = mix(28, i[0] - 1, eIO(u)); q.low = mix(0.62, 0.5, u); look = mix(-40, i[1] + 10, eIO(u)); face = u; }); q.sh = 3; sfx('hunt_heart', 1, 1); yield* q.run(0.5, function (u) { q.z = 5.6 + 0.5 * u; }); look = -40; q.low = 0.62; q.z = 1.62; face = 0; q.x = 28;                                                     // the last one is still lit, and he is in it
      off = N; yield* q.run(0.2); burst = 1; wall = 0; v.hide = false; v.x = 38; v.y = 0; v.f = true; k.play(V, 'pommel', 0.4, 2, 3); q.chips(34, 34, -20, -230, -190, 44, 0.9); q.hit(13, 0.12); sfx('door_burst', 0.5, 1); sfx('glass_storm', 0.6, 0.9); HM.buzz([50]); k.play(P, 'flip', 0.42); i = p.x;
      yield* q.run(0.4, function (u) { p.x = i - 70 * eOut(u); p.y = -34 * M.sin(u * PI); v.x = 38 - 22 * eOut(u); q.x = mix(28, 0, u); q.z = mix(1.62, 1.25, u); });
    });
    var k = S.kit, P = S.P, V = S.V, m = S.mid; HM.free(S); P.x = P.px = m - 20; V.x = V.px = m + 96; k.play(P, 'skid', 0.3); k.go(P, m - 42, 0.3, k.eOut); k.play(V, 'walk'); k.go(V, m + 42, 0.95, k.eLin); sfx('hunt_step', 1, 1, { near: 2 }); yield 0.45; k.play(P, 'idle', 0.2); sfx('hunt_step', 1, 1, { near: 3 }); yield 0.5; k.play(V, 'idle', 0.2); yield* HM.done(S, false);
  };
  // He puts the light out
  HM.enter.dark = function* (S) {
    yield* reel(S, function* (q, k, P, V) {
      var state = 0, u0 = 0, bx = 0, i, hx = [0, 0, 0, 0, 0, 0], big = 0, x = 0; k.play(V, 'stand', 0.05); k.pose(P, 'turnaway', 3); q.dark = true;
      q.show(function (g, h) {
        var hy = M.round(h * 0.6), i, r = 60; V.map7 = state === 0 ? null : U.DIM; box(g, state === 0 ? PAPER : INK, 0, 0, 180, h);
        if (state === 0) { SH.tile(g, 'smoke', 20 - q.t * 6, 0); disc(g, RED, 90, hy - 78, r + 3, 4); disc(g, WHITE, 90, hy - 78, r, 9); SH.strip(g, 'ruin', 90, hy + 3); box(g, INK, 0, hy, 180, h); if (u0 > 0) wedge(g, INK, 90 + 74, hy - 78 - 74, mix(164, 16, u0), mix(hy - 152, hy - 4, u0), 9); q.fig(g, V, 90, hy, 1, true, WHITE); q.fig(g, P, 90, h * 0.96, 2.2, false, WHITE); return; }
        U.halo(g, RED, 90, hy - 78, r, 1, function (a) { return a > u0 || noise(M.floor(a * 90)) > 0.93; });
        if (state === 2) { for (i = 0; i < 6; i++) box(g, i % 2 ? RED : WHITE, bx + noise(i + q.t * 9) * 20, hy + 60 - noise(i + q.t * 13) * 14, 3, 1); box(g, DARK, bx, hy + 62, 210 - bx, 1); }
        if (state < 3) q.fig(g, P, 90, h * 0.96, 2.2, false, G2); if (state === 3) { V.map7 = U.DIM; q.fig(g, V, 112 - 8 * big, h * 0.96 + 118, 5, true, null); q.fig(g, P, 40, h * 0.96, 2.2, big > 0.5, G2); }
      });
      sfx('hunt_silence', 1, 0.8); yield* q.run(0.7); k.play(V, 'tell_S', 0.4, 0, 3); sfx('draw', 0.5, 1); yield* q.run(0.55); k.cut(V, 'strike', 0.08); yield* q.run(0.08); sfx('cut_big', 0.5, 1); yield* q.run(0.1, function (u) { u0 = u; }); k.hold(0.14); q.sh = 6; yield* q.run(0.06);
      state = 1; u0 = 0; k.play(P, 'guard', 0.2, 0, 1); sfx('door_burst', 0.3, 0.9); yield* q.run(0.4); yield* q.run(0.55, function (u) { u0 = u; }); u0 = 1; sfx('hunt_breath', 1, 0.9, { left: 0.3 }); yield* q.run(0.25);      // what is left of the sun
      state = 2; i = 0; yield* q.run(0.95, function (u) { bx = mix(196, -30, u); if (u * 5 > i) { i++; sfx('hunt_step', 1, 1, { near: M.min(3, i - 1) }); sfx('tick', 0.45, 0.6); q.sh = 2; } });                                     // something is drawn past you, from right to left
      state = 1; sfx('hunt_heart', 1, 1); yield* q.run(0.4); state = 3; k.play(V, 'stand', 0.05); k.play(P, 'stand', 0.05); sfx('mind', 0.35, 1); yield* q.run(0.62, function (u) { big = u; });
    });
    var k = S.kit, P = S.P, V = S.V, m = S.mid; HM.free(S); P.x = P.px = m - 4; V.x = V.px = m + 30; P.flip = false; k.pose(V, 'slash2', 1); k.cut(V, 'slash2', 0.07); yield 0.07; k.play(P, 'flip', 0.4); k.go(P, m - 42, 0.36, k.eOut); PL.light(1, m + 6); k.arc(V, 1, 40, 1); k.hold(0.08); k.shake(5); yield 0.42; k.play(P, 'idle', 0.15); k.go(V, m + 42, 0.3, k.eIO); k.play(V, 'walk'); yield 0.32; k.play(V, 'idle', 0.2); yield* HM.done(S, false);
  };

  // ================================================================ WHILE YOU CHOOSE. One small act after another; W.t is how long you have waited in this turn
  // Your time runs out (sc.clockLeft 1 to 0, then late() in hunt_fight.js, three times): first he prowls, then he only comes. Nothing here outlives the moment you choose:
  // the picture of the scare looks for itself whether you have, and the place gives the rest back (hunt_places.js, S.busy).
  var W = { pace: null, t: 0, n: 0, left: 0, act: '', gait: 0 }, A = { late: 0, heart: 0, turn: -1, body: null };
  function clock() { var s = R.Scenes.hfight, F = s && s.F, l = F ? F.late || 0 : 0, c = s && s.clockLeft !== undefined ? clamp(1 - s.clockLeft, 0, 1) : l > 2 ? 0.8 : 0; return { s: s, F: F, late: l, c: c, u: clamp([0, 0.3, 0.45, 0.6][l] + (1 - [0, 0.3, 0.45, 0.6][l]) * c * M.sqrt(c), 0, 1) }; }
  // -> { late, c, u }. The picture's part of it: it closes in, the edges darken, the wind drops, his blade draws a line to your feet, your heart; and the scare at each late().
  // u: how bad it is, 0 to 1 (left out: from the clock). It moves nobody. After a scare q.near is true once: put him nearer now, nobody sees it.
  C.dread = function (S, dt, u) {
    var q = clock(), sc = q.s; if (u !== undefined) q.u = u; if (!sc) return q; if (sc.over !== over) sc.over = over;
    if (!sc.picking || sc.cardLines) { q.u = q.c = 0; }
    PL.dread += clamp(q.u - PL.dread, -dt * 3, dt * 1.5); PL.reach += clamp((q.c < 0.25 && q.late < 3 ? 0 : clamp((q.c - 0.25) / 0.7, 0, 1)) - PL.reach, -dt * 4, dt * 1.2);
    S.st.near = 1 + 0.1 * clamp((q.t || 0), 0, 1) + (S.orb ? 0.12 : 0.7) * PL.dread;      // last stage: they circle, and the eye would jump with them
    if (q.u > 0.25 && (A.heart -= dt) <= 0) { A.heart = mix(1.25, 0.42, q.u); PL.beat = (PL.beat || 0) + 1; sfx('hunt_heart', 1, 0.3 + 0.6 * q.u); }
    if (A.turn !== q.F) { A.turn = q.F; A.late = q.late; } if (q.late < A.late) A.late = q.late; if (q.late > A.late) { A.late = q.late; scare(S, q.late); q.near = true; } return q;
  };
  function over(g, sc) { var L = R.HuntUI.layout(); if (!sc.picking) PL.dread = PL.reach = 0; if (sc.cover) return; PL.front(g, L.top + L.topH, sc.hud ? M.min(R.Engine.H, L.y + (sc.slide || 0)) : R.Engine.H); }
  // He is suddenly there. A picture of its own for four tenths of a second, over the place only; three different ones
  function scare(S, n) {
    var st = S.st, k = S.kit, sc = R.Scenes.hfight, t = 0, l = R.Engine.time, bare = S.set.name === 'h_hands', w = bare ? 'k8b' : 'k8', q = A.body && A.body.w === w ? A.body : null, L = R.HuntUI.layout();
    if (!q) q = A.body = { w: w, v: k.actor(w, 0, true), p: k.actor(S.P.who, 0, false) }; n = (n - 1) % 3; k.pose(q.v, 'stand', 0); k.pose(q.p, n === 2 ? 'guard' : 'hit', n === 2 ? 1 : 0);
    sfx(bare ? 'whoosh_s' : 'whoosh_f', 0.45, 1); sfx('mind', 0.35, 1); sfx('hunt_silence', 1, 1); if (!bare) sfx('cut_big', 1.5, 0.7); HM.buzz([60]);
    function fig(g, a, x, y, z, line, c, turn, flip) { var i; a.flip = flip; for (i = 0; i < 5; i++) { g.save(); g.translate(M.round(x + [2, -2, 0, 0, 0][i]), M.round(y + [0, 0, 2, -2, 0][i])); g.scale(z, z); if (turn) { g.translate(0, -24); g.rotate(turn); g.translate(0, 24); } R.Art.live7(g, a, 0, 0, st.clock, i < 4 ? 1 : c === null ? 0 : 1, i < 4 ? line : c); g.restore(); } }
    st.wild = function (g) {
      var e = R.Engine.time, u, top = L.top + L.topH, h = L.y - top, i, y, x; t += M.max(0, e - l); l = e; if (t > 0.42 || S.busy || !sc.picking || sc.choice !== null) { st.wild = null; return false; } u = eOut(clamp(t / 0.12, 0, 1)); g.imageSmoothingEnabled = false;
      if (n === 0) {                                                       // from behind: his mask at your cheek, his steel past your ear
        box(g, INK, 0, 0, 180, 400); for (i = 0; i < 12; i++) box(g, i % 4 ? G1 : RED, noise(i) * 200 - 30, top + noise(i + 5) * h, 40 + noise(i + 2) * 60, 1 + i % 2); y = top + h * 0.6;
        fig(g, q.v, 132 - 12 * u, y + 226, 5, RED, null, 0, true); fig(g, q.p, 56 - 6 * u, y + 128, 4.2, WHITE, null, 0, false);
        if (!bare) { wedge(g, RED, 190, y - 25, -30 * u, y + 3, 15); wedge(g, WHITE, 190, y - 27, -30 * u, y - 1, 9); } else for (i = 0; i < 5; i++) wedge(g, i & 1 ? RED : WHITE, 190, y - 40 + i * 12, 60 - 60 * u, y - 24 + i * 10, 3);
      } else if (n === 1) {                                                // his face is all there is; you are the small thing before it
        box(g, RED, 0, 0, 180, 400); for (i = 0; i < 20; i++) { x = i * PI / 10 + 0.1; wedge(g, i % 3 ? DARK : INK, 90 + M.cos(x) * 230, top + h * 0.45 + M.sin(x) * 230, 90 + M.cos(x) * 62, top + h * 0.45 + M.sin(x) * 62, 9); }
        x = mix(5, 9, u); fig(g, q.v, 90, top + h * 0.4 + 53.6 * x, x, WHITE, null, 0, true); fig(g, q.p, 40, top + h + 2, 1.6, INK, WHITE, 0, false); if (!bare) { wedge(g, INK, 160, top - 10, 58, top + h + 26, 13); wedge(g, WHITE, 158, top - 10, 56, top + h + 24, 8); }
      } else {                                                             // from above, head down, mask to mask
        box(g, PAPER, 0, 0, 180, 400); disc(g, RED, 90, top + h * 0.5, 74, 5); for (i = 0; i < 16; i++) box(g, i % 4 ? G3 : INK, i * 12 - 4, top, 1 + i % 2, noise(i) * h * 0.7);
        fig(g, q.v, 124, top + h * 0.42 - 44 + 22 * u, 4, WHITE, null, PI, false); fig(g, q.p, 50, top + h * 0.55 + 132, 4, WHITE, null, 0, false); if (!bare) { wedge(g, INK, 88, top - 10, 78, top + h * 0.98, 10); wedge(g, WHITE, 86, top - 10, 77, top + h * 0.96, 6); }
      } return true;
    };
  }
  function rest(S, dt) {
    var k = S.kit, P = S.P, V = S.V, m = S.mid, near, x, tip, d = 1, bare = S.set.name === 'h_hands', q, gap, a, L; if (S.busy || S.held || S.over || V.down) return;
    if (S.pace !== W.pace || !S.pace) { W.pace = S.pace = { a: V, t: 1e9 }; W.t = 0; W.n = 0; W.left = 0.25; W.act = ''; }
    W.t += dt; W.left -= dt; q = C.dread(S, dt); L = q.late; near = q.s && q.s.clock > 0 || L ? mix([92, 72, 63, 56][L], [70, 62, 55, 52][L], q.c) : 62 + 30 * M.exp(-W.t / 9);                 // how near he has come
    if (V.clip === 'walk' && V.mt < V.md) {
      if (!bare) { tip = V.x + (V.flip ? 25 : -25); if (W.tip !== undefined && M.abs(tip - W.tip) < 6) PL.groove(W.tip, tip); W.tip = tip; if ((W.sp = (W.sp || 0) + dt) > 0.13) { W.sp = 0; k.spark(tip, 0, 1, V.flip ? -0.5 : PI + 0.5, 1, 70, 23, 18); } }
      if ((W.gait += dt) > 0.35) { W.gait = 0; sfx('hunt_step', 1, 0.35 + 0.5 * q.u, { near: q.u > 0.6 ? 3 : q.u > 0.25 ? 2 : 1 }); }
    } else W.tip = undefined;
    if (q.near) {                                                                                         // he stands before you when you can see again, and you go back
      V.flip = true; V.x = V.px = P.x + near + 3; k.halt(V); k.play(V, bare ? 'catch' : 'tell_S', 0.3, 0, 2); P.flip = false; k.play(P, 'stagger', 0.4, 1, 3); k.go(P, M.max(m - 64, P.x - 14), 0.4, k.eOut); W.left = 0.55; W.act = 'late'; W.n++; return;
    }
    if (V.mt >= V.md && V.clip === 'walk') { V.flip = d > 0; k.play(V, W.act === 'in' ? 'idle' : 'stand', 0.16); }
    if (P.mt >= P.md && P.clip !== 'idle' && W.left < 0.2) { P.flip = false; k.play(P, 'idle', 0.16); }
    gap = V.x - P.x;
    if (q.c > 0.82 && W.act !== 'raise') { W.act = 'raise'; W.left = 9; k.halt(V); V.flip = true; k.play(V, bare ? 'catch' : 'tell_S', 1, 0, 3); if (P.x > m - 60) { P.flip = false; k.play(P, 'walk'); k.go(P, P.x - 6, 0.9, k.eLin); } sfx('draw', 0.45, 0.8); return; }      // it is over your head
    if (q.c < 0.5 && W.act === 'raise') W.left = 0; if (W.left > 0) return; W.n++;
    a = gap > near + 5 ? 'in' : q.c > 0.4 ? 'step' : ['crack', 'out', 'lunge', 'low'][(W.n + (W.t * 3 | 0)) % 4]; if (a === W.act && a !== 'in' && a !== 'step') a = 'out'; if (a === 'lunge' && W.t < 2.5) a = 'crack'; if (L && a === 'out') a = 'low'; W.act = a;
    if (a === 'in') { x = P.x + near; W.left = walk(S, x) + (q.c > 0.4 ? 0.05 : 0.35 + M.random() * 0.4); }
    else if (a === 'step') { P.flip = false; if (P.x > m - 62) { k.play(P, 'walk'); k.go(P, M.max(m - 64, P.x - 7), 0.3, k.eLin); } W.left = walk(S, M.max(P.x - 7 + near, V.x - 9)) + 0.18; }      // he has stopped prowling: one step, and you give one
    else if (a === 'out') { x = M.min(m + 74, V.x + 20 + M.random() * 12); W.left = walk(S, x) + 0.12; }     // he goes past the edge of your eye, and turns
    else if (a === 'crack') { V.flip = d > 0; k.play(V, 'crack', 0.9, 0, 4); W.left = 1; sfx('tick', 0.4, 0.5); }
    else if (a === 'low') { V.flip = d > 0; k.play(V, bare ? 'catch' : 'tell_G', 0.5, 0, 2); W.left = 0.8; }
    else {                                                                                               // one step too near; you jump, he does nothing
      V.flip = d > 0; k.play(V, 'dash', 0.3, 0, 1); k.go(V, M.max(P.x + 48, V.x - 15), 0.09, k.eOut); sfx('land', 0.7, 0.6); k.shake(1.5); k.puff(V.x, 30, false); x = M.max(m - 66, P.x - 13); P.flip = false; k.play(P, 'skid', 0.2); k.go(P, x, 0.22, k.eOut); W.left = 0.75;
    }
    if (a !== 'lunge' && a !== 'step' && !L && P.x < m - 50 && W.n % 2) { k.play(P, 'walk', 0); P.flip = false; k.go(P, m - 42, 0.3, k.eIO); }
  }
  function walk(S, x) { var V = S.V, t = M.abs(x - V.x) / 42; S.kit.play(V, 'walk'); V.flip = x < V.x; S.kit.go(V, x, t, S.kit.eLin); return t; }
  ['h_road', 'h_city', 'h_hands', 'h_dark', 'h_turn'].forEach(function (n) { var s = R.Classic.sets[n]; if (s && !s.rest) s.rest = rest; });

  // ================================================================ YOU GIVE ONE OF HIS BEATINGS (R.HuntShow.beat, swap). st: the old stage, st.r is you, st.p is he
  // Before it: your eyes, your hand, and the words. After it: the last blow, as large as the page, and he lies where you lay
  // The words stand there once, before the first of them. The later ones begin with your blow, each in its own way
  var BLOWS = [null,
    // the city: you are in the picture before he has turned round. The point of your sword, and he gives way round it
    function* (st, B, K, V, P) {
      var x = 0, hit = 0, H = 360, i, a; K.pose(P, 'stand', 0); K.pose(V, 'thrust', 1); sfx('dash', 0.8, 1);
      B.paint(function (g, h) {
        H = h; var gy = M.round(h * 0.72); box(g, hit ? RED : PAPER, 0, 0, 180, h); for (i = 0; i < 9; i++) if (!hit) box(g, i & 1 ? G2 : G3, i * 22 - 8, gy - 50 - noise(i + 3) * 120, 15, 190); box(g, INK, 0, gy, 180, h);
        for (i = 0; i < 13; i++) { a = noise(i + 4) * h * 0.62; wedge(g, hit ? i % 3 ? INK : WHITE : INK, -20, a, mix(-10, 210, x) - noise(i) * 60, a + 4, 2 + i % 3); }
        B.cut(g, P, 118 + 14 * hit, gy - 8 * hit, 2.2, null, WHITE, 0.1 * hit, true); B.cut(g, V, mix(-60, 44, x), gy - 22 * (1 - hit * 0.3), 2.5, null, WHITE, 0, false); if (hit) { U.burst(g, INK, 116, gy - 62, 19, 5); U.burst(g, WHITE, 116, gy - 62, 15, 5); }
      });
      yield* B.run(0.12, function (u) { x = eIn(u); }); K.pose(V, 'thrust', 2); hit = 0.4; B.quake(12); sfx('final_blow', 0.7, 1); sfx('crack', 0.7, 1); HM.buzz([60]); K.pose(P, 'launch', 0); K.hold(0.12); yield* B.run(0.26, function (u) { hit = 0.4 + 0.6 * eOut(u); });
    },
    // bare hands: he looks for you before him. You come out of the sun
    function* (st, B, K, V, P) {
      var y = 0, hit = 0, i; K.pose(P, 'regard', 0); K.pose(V, 'aerial', 1); sfx('whoosh_f', 0.45, 1);
      B.paint(function (g, h) {
        var gy = M.round(h * 0.76), Y = mix(-40, gy - 84, y); box(g, hit ? WHITE : PAPER, 0, 0, 180, h); disc(g, RED, 90, h * 0.2, 64, 4); for (i = 0; i < 9; i++) if (y > 0.1) wedge(g, i & 1 ? WHITE : INK, 60 + i * 9, -10, 66 + i * 8, Y - 40 - noise(i) * 50, 3); box(g, INK, 0, gy, 180, h);
        g.save(); g.translate(98, gy); g.scale(1 + 0.12 * hit, 1 - 0.16 * hit); B.cut(g, P, 0, 0, 2.3, hit ? RED : null, INK, 0, true); g.restore(); B.cut(g, V, 84, Y + 8 * hit, 2.5, null, WHITE, 0.35, false); if (hit) { U.burst(g, INK, 95, gy - 92, 30, 8); U.burst(g, WHITE, 95, gy - 92, 24, 8); for (i = 0; i < 12; i++) bar(g, INK, 98 + (i - 5.5) * 8, gy, 98 + (i - 5.5) * 24, gy - 5 - noise(i) * 26 * hit, 3); }
      });
      yield* B.run(0.1); yield* B.run(0.17, function (u) { y = eIn(u); }); K.pose(V, 'aerial', 3); K.pose(P, 'kneel', 1); hit = 0.4; B.quake(14); sfx('final_blow', 0.55, 1); sfx('land', 0.4, 1); HM.buzz([60]); K.hold(0.12); yield* B.run(0.26, function (u) { hit = 0.4 + 0.6 * eOut(u); });
    },
    // the dark: one line of light. It opens, and it is your blow that has opened it
    function* (st, B, K, V, P) {
      var o = 0, x = 0, hit = 0, i; K.pose(P, 'stand', 0); K.pose(V, 'tell_S', 2); sfx('draw', 0.6, 1);
      B.paint(function (g, h) {
        var c = M.round(h * 0.5), t = hit ? h : 3 + 150 * o, gy = c + 62; box(g, INK, 0, 0, 180, h); g.save(); g.beginPath(); g.rect(-20, c - t / 2, 220, t); g.clip(); box(g, hit ? RED : PAPER, 0, 0, 180, h); box(g, hit ? INK : G3, 0, gy, 180, h);
        if (hit) for (i = 0; i < 16; i++) { var a = i * PI / 8 + 0.1; wedge(g, i % 3 ? DARK : WHITE, 104 + M.cos(a) * 280, c - 14 + M.sin(a) * 280, 104 + M.cos(a) * 60, c - 14 + M.sin(a) * 60, 9); }
        B.cut(g, P, 126 + 8 * hit, gy, 2.1, hit ? WHITE : null, hit ? INK : WHITE, 0.2 * hit, true); B.cut(g, V, mix(36, 58, x), gy, 2.4, null, WHITE, 0, false); g.restore(); if (!hit && o > 0) { box(g, RED, 0, c - t / 2 - 2, 180, 2); box(g, RED, 0, c + t / 2, 180, 2); } if (hit) { wedge(g, INK, 84, c - 110, 122, c + 56, 11); wedge(g, WHITE, 84, c - 112, 122, c + 54, 6); }
      });
      yield* B.run(0.2, function (u) { o = eOut(u); }); K.pose(V, 'strike', 1); yield* B.run(0.07, function (u) { x = u; }); K.pose(V, 'strike', 2); K.pose(P, 'bentback', 1); hit = 0.4; B.quake(13); sfx('cut_big', 0.6, 1); sfx('final_blow', 0.7, 1); HM.buzz([60]); K.hold(0.12); yield* B.run(0.26, function (u) { hit = 0.4 + 0.6 * eOut(u); });
    }];
  C.mine = function* (st, n) {
    SH = R.HuntSheets; var B = st.beat.pen, K = st.kit, H = 360, V = st.r, P = st.p, w = 0, x = 0, bare = R.Art.bareYou7, sc = R.Scenes.hfight, at = sc && sc.o ? sc.o.i : 0; K.reset(); if (BLOWS[at]) { yield* BLOWS[at](st, B, K, V, P); B.gone(); return; } sfx('hunt_silence', 1, 1);
    function rays(g, c, c2, cx, cy, r0) { for (var i = 0; i < 26; i++) { var q = i * PI / 13 + noise(i + n) * 0.16; wedge(g, i % 3 ? c : c2, cx + M.cos(q) * 300, cy + M.sin(q) * 300, cx + M.cos(q) * (r0 + noise(i) * 34), cy + M.sin(q) * (r0 + noise(i) * 34), 7 + i % 4 * 2); } }
    K.pose(V, 'guard', 1); K.pose(P, 'stagger', 1);
    B.paint(function (g, h) {                                               // the hood lifts. It fills the page, as his mask did
      var i, s = [1, -1, 1, -1, 1, -1][n]; H = h; box(g, INK, 0, 0, 180, H); disc(g, RED, 90 + s * 30, H * 0.4, 66, 4); for (i = 0; i < 14; i++) box(g, i % 4 ? G1 : DARK, noise(i) * 220 - 40, noise(i + 5) * H, 40, 2);
      B.cut(g, V, 90 - s * (14 + 4 * w), H * 0.42 + 272 - 34 * w, 7, null, WHITE, 0, s < 0); box(g, INK, 0, H * 0.72, 180, H); box(g, RED, 0, H * 0.72, 180, 3); R.Font.draw(g, 'YOUR TURN', 90, M.round(H * 0.72) + 24, 23, { align: 'center', scale: 3 });
    });
    sfx('hunt_heart', 0.8, 1); sfx('draw', 0.7, 1); yield* B.run(0.62, function (u) { w = eOut(u); });
    K.pose(V, ['uppercut', 'aerial', 'kick', bare ? 'uppercut' : 'strike', 'uppercut', 'kick'][n], n === 1 ? 2 : 0); sfx('whoosh_f', 0.5, 1);
    B.paint(function (g) {                                                 // now it is he who looks small
      box(g, RED, 0, 0, 180, H); rays(g, DARK, INK, 128, H * 0.4, 50); B.cut(g, P, 138 + 5 * x, H * 0.5, 1.5, INK, WHITE, 0.12 * x, true); B.cut(g, V, 58 + 16 * x, H * 0.62 + 80, 4.2 + 0.3 * x, null, WHITE, 0, false);
    });
    yield* B.run(0.4, function (u) { x = u * u; }); B.gone();
  };
  var ENDS = [['uppercut', 2, 'launch', 1, 62, 0.74, 100, 0.6], ['aerial', 3, 'undone', 1, 88, 0.42, 92, 0.76], ['kick', 2, 'launch', 1, 56, 0.68, 102, 0.63], ['strike', 2, 'bentback', 2, 58, 0.62, 108, 0.72], ['uppercut', 2, 'flung', 1, 58, 0.74, 106, 0.62], ['kick', 2, 'bentback', 2, 50, 0.67, 108, 0.65]];
  // the page behind the last contact: every stage has its own. w: 0..1, the time it stands
  var lasts = [
    function (g, x, y, w) { SH.page(g, 'day'); disc(g, RED, x, y - 10, 84 + 5 * w, 4); disc(g, INK, x, y - 10, 79 + 5 * w, 9); SH.strip(g, 'ground', 40, y + 116); SH.spark(g, x + 8, y, 62, 1); },      // the black sun of the road
    function (g, x, y, w) { SH.page(g, 'low'); SH.strip(g, 'far', 20, y + 150); SH.strip(g, 'pitch', 0, y + 126); SH.strip(g, 'town', 90 + 10 * w, y + 130); for (var i = 0; i < 26; i++) { var a = noise(i + 5) * PI * 2, r = 60 + noise(i + 40) * 90 + 34 * w; SH.chunk(g, i, x + M.cos(a) * r, y + M.sin(a) * r, i % 3 === 0); } SH.spark(g, x + 8, y, 84, 2); },      // the city comes apart
    function (g, x, y, w) { SH.page(g, 'high'); disc(g, RED, x, y - 6, 96 + 5 * w, 5); SH.strip(g, 'ruin', 30, y + 122); SH.strip(g, 'pitch', 0, y + 120); SH.spark(g, x + 8, y, 58, 0); },      // the red sun, as large as it gets
    function (g, x, y, w) { SH.page(g, 'pit'); SH.spark(g, x + 8, y, 190, 2); U.halo(g, RED, x, y, 88 + 4 * w, 2); for (var i = 0; i < 5; i++) wedge(g, INK, x + M.cos(i * 1.3 + 0.4) * 300, y + M.sin(i * 1.3 + 0.4) * 300, x + M.cos(i * 1.3 + 0.4) * 50, y + M.sin(i * 1.3 + 0.4) * 50, 13); }      // the one light there is
  ];
  C.last7 = function* (st, n) {
    SH = R.HuntSheets; var B = st.beat.pen, K = st.kit, H = 360, V = st.r, P = st.p, e = ENDS[n] || ENDS[0], w = 0, neg = 0, cx = (e[4] + e[6]) / 2, sc = R.Scenes.hfight, at = clamp(sc && sc.o ? sc.o.i : 0, 0, 3); K.reset(); V.hidden = P.hidden = false; K.pose(V, e[0], e[1]); K.pose(P, e[2], e[3]);
    B.paint(function (g, h) {
      var i, q, z = 2.6 + 0.12 * w, cy; H = h; cy = H * (e[5] + e[7]) / 2 - 40; if (!neg) SH.burst(g, cx, cy, 0, n); else lasts[at](g, cx, cy, w);
      B.cut(g, P, e[6] + 6 + 5 * w, H * e[7], z, neg ? null : RED, neg ? WHITE : INK, 0.12 * w, true); B.cut(g, V, e[4] - 4, H * e[5], z, neg ? null : INK, WHITE, 0, false); U.burst(g, INK, cx + 8, cy, 21, 3); U.burst(g, WHITE, cx + 8, cy, 17, 3);
    });
    B.quake(14); sfx('final_blow', 0.5, 1); sfx('land', 0.35, 1); sfx('thunder', 0.5, 1); HM.buzz([80]); yield* B.run(0.07); neg = 1; yield* B.run(0.8, function (u) { w = eOut(u); });
    // the place again. This time he is the one who comes down in it
    var m = st.marks, c = st.cam, i; B.gone(); K.reset(); c.foc = m.mid; c.zf = 1.25; c.fast = 30; m.land(); P.x = P.px = m.p - 6; P.y = -240; P.flip = true; V.x = V.px = m.r; V.y = 0; V.flip = false; K.play(V, 'stand'); K.play(P, 'undone'); K.lift(P, 0, 0.18, K.eIn); P.trail = 0.4; sfx('whoosh_f', 0.5, 1); yield 0.18; P.y = 0; K.play(P, 'slam', 0.6, 1, 4); ground({ kit: K }, P.x); K.shake(9); K.hold(0.12); if (K.hit.slabs) { K.hit.slabs(P.x, 1, 1.6); K.hit.slabs(P.x, -1, 1.6); } yield 0.75; c.zf = 0; c.fast = 6;
  };

  // ================================================================ WON. What takes his balance; the film in which you beat him follows at once
  HM.won = function* (S, sc, i) {
    var k = S.kit, P = S.P, V = S.V, c = S.st.cam, d = HM.free(S), x = P.x; P.flip = d < 0; V.flip = d > 0; c.fast = 9;
    if (i === 0) {                                                                                       // he lunges; you stand on his sword, and run up it
      k.cut(V, 'strike', 0.16); k.go(V, P.x + d * 40, 0.16, k.eIn); sfx('dash', 0.5, 1); yield 0.1; k.play(P, 'leap', 0.1); k.lift(P, -20, 0.1); yield 0.07; ground(S, P.x + d * 8); k.play(V, 'land', 0.1); k.go(P, V.x - d * 26, 0.12, k.eIO); k.lift(P, -10, 0.12); k.play(P, 'crouchland', 0.14, 0, 1); yield 0.14; sfx('clang', 0.5, 1); c.zf = 1.7; c.hold = V.x - d * 12; k.play(V, 'kneel', 0.3); k.shake(3); yield 0.28;      // it will not come out of the ground
      k.play(P, 'sprint'); k.lift(P, -34, 0.16); k.go(P, V.x - d * 16, 0.16, k.eIn); yield 0.12; k.cut(P, 'kick', 0.06); yield 0.06; crack(S, d, 'stagger'); k.play(P, 'flip', 0.4); k.hop(P, V.x - d * 60, 26, 0.4); yield 0.5;
    } else if (i === 1) {                                                                                // he comes down on you, and the roof has had enough
      k.play(V, 'leap', 0.12); k.lift(V, -150, 0.26); k.go(V, P.x + d * 14, 0.34, k.eLin); sfx('whoosh_s', 0.5, 1); yield 0.24;
      yield* reel(S, function* (q, k, P, V) {                                                             // from near. First he is far too large, then he stands in the roof up to his belt, and you look down at him
        var p = q.p, v = q.v, hole = 0, sink = 0, x; p.x = -14; p.f = false; v.x = 12; v.y = -170; v.f = true; q.x = 6; q.z = 1.5; q.y = -34; q.low = 0.66; k.play(P, 'guard', 0.1, 0, 1); k.play(V, 'fall');
        q.show(function (g, h) {
          var y = q.Y(0), i, X; back(g, q); U.roof(g, 0, 180, M.round(y), h, 40, WHITE);
          if (!v.hide) { g.save(); g.beginPath(); g.rect(-20, -20, 220, hole && !v.out ? y + 24 : h + 40); g.clip(); if (hole) poly(g, q.fl > 0 ? RED : DARK, [q.X(-24), y, q.X(46), y, q.X(38), y + 20, q.X(24), y + 26, q.X(-6), y + 24, q.X(-17), y + 15]); q.fig(g, V, q.X(v.x), q.Y(v.y + sink), q.z, v.f, WHITE, v.c, v.turn); g.restore(); }
          if (hole) for (i = 0; i < 13; i++) { X = q.X(-26 + i * 6 + noise(i) * 4); poly(g, i % 3 ? INK : G1, [X - 8, y + 6 + noise(i + 2) * 22, X - 3, y - 4 - noise(i + 5) * 11 * (M.abs(i - 6) > 2 ? 1 : 0.2), X + 5, y + 2, X + 9, y + 12 + noise(i + 7) * 22]); if (i % 2) bar(g, WHITE, X - 3, y - 4 - noise(i + 5) * 11 * (M.abs(i - 6) > 2 ? 1 : 0.2), X + 5, y + 2, 1); }
          if (!p.hide) q.fig(g, P, q.X(p.x), q.Y(p.y), q.z, p.f, WHITE, null, p.turn); q.air(g);
        });
        k.play(P, 'flip', 0.36); x = p.x; yield* q.run(0.15, function (u) { v.y = -170 * (1 - eIn(u)); p.x = x - 40 * eOut(u); p.y = -16 * M.sin(u * PI / 2); });
        hole = 1; q.chips(34, 12, 0, 0, -260, 60, 0.9); q.hit(13, 0.1); sfx('door_burst', 0.5, 1); sfx('land', 0.35, 1); HM.buzz([50]); PL.extra++; k.play(V, 'stagger', 0.4, 0, 1); x = p.x;
        yield* q.run(0.22, function (u) { sink = 31 * eOut(u); p.x = x - 18 * u; p.y = -16 * (1 - u); }); p.y = 0; k.play(V, 'crack', 1.1, 0, 4); sfx('stone', 0.5, 1);
        yield* q.run(0.34, function (u) { v.x = 12 + M.sin(u * 26) * 1.5; if (u > 0.5 && !v.o) { v.o = 1; q.sh = 3; sfx('land', 0.7, 0.7); q.chips(5, 12, 0, 0, -70, 60, 0.4); } });                                            // it holds him
        k.play(P, 'walk'); x = p.x; yield* q.run(0.5, function (u, dt) { p.x = mix(x, -21, u); q.z = mix(1.5, 2, eIO(u)); q.y = mix(-34, -27, u); q.x = mix(6, -2, u); q.feet(dt * 0.6, false); }); k.play(P, 'stand', 0.1); sfx('hunt_silence', 1, 1); yield* q.run(0.3);
        k.cut(P, 'kick', 0.07); yield* q.run(0.07); q.slash(-16, -4, 26, -30, 7, 0.24); q.hit(12, 0.18); q.chips(20, 12, -10, 90, -200, 40, 0.8); sfx('final_blow', 0.8, 1); sfx('crack', 0.7, 1); HM.buzz([60]); k.play(V, 'launch', 0.5); v.out = 1; PL.extra++;
        yield* q.run(0.42, function (u) { v.x = 12 + 78 * u; v.y = -74 * M.sin(u * PI * 0.62); sink = 31 * (1 - eOut(M.min(1, u * 3))); v.turn = u * 1.7; q.z = mix(2, 1.5, u); });
      });
      P.x = P.px = S.mid - 42; V.x = V.px = S.mid + 42; P.flip = false; V.flip = true;
    } else if (i === 2) {                                                                                // he runs at you with both hands; you go between his legs, and there are the swords
      k.play(V, 'sprint'); k.go(V, P.x + d * 34, 0.2, k.eIn); sfx('dash', 0.5, 1); yield 0.18; k.play(V, 'catch', 0.2, 0, 1); P.trail = 0.3; k.play(P, 'slide', 0.4); k.go(P, V.x + d * 34, 0.3, k.eOut); k.go(V, x - d * 14, 0.26, k.eOut); sfx('whoosh_f', 0.6, 1); yield 0.26; P.flip = d > 0; k.play(V, 'stagger', 0.3, 0, 2); k.shake(3); sfx('clank', 0.6, 1); yield 0.16;
      c.zf = 1.5; k.play(P, 'dash'); k.go(P, V.x + d * 26, 0.14, k.eIn); yield 0.1; k.cut(P, 'kick', 0.05); yield 0.05; crack(S, -d, 'slam'); k.go(V, V.x - d * 30, 0.4, k.eOut); yield 0.55;
    } else {                                                                                             // you stop looking for him. You listen
      V.hidden = true; k.play(P, 'bow', 0.3, 0, 1); sfx('hunt_silence', 1, 1); c.hold = P.x; c.zf = 1.6; yield 0.55; c.hold = P.x - d * 22; V.hidden = false; V.x = V.px = P.x - d * 42; V.flip = d < 0; k.play(V, 'tell_S', 0.2, 0, 3); sfx('hunt_step', 0.8, 0.8, { near: 3 }); yield 0.26; P.flip = d > 0; c.hold = P.x - d * 34;  k.cut(P, 'thrust', 0.05); yield 0.05; k.line(P.x, -18, P.x - d * 90, -18, 4, 0.2, 23, 18); PL.light(1, V.x); PL.extra++; crack(S, -d, 'stagger'); k.go(V, V.x - d * 22, 0.4, k.eOut); yield 0.55;
    }
  };
  function crack(S, d, clip) { var k = S.kit, V = S.V; PL.extra++; V.white = 40; V.hurt = 0.2; k.impact(1, 1, 10, 18); k.hold(0.16); k.punch(0.3); k.shake(7); k.blood(V.x, V.y - 44, 14, d > 0 ? -0.5 : PI + 0.5); k.spark(V.x - d * 6, V.y - 44, 14, -PI / 2, 3, 240, 23, 18); sfx('final_blow', 0.8, 0.9); sfx('crack', 0.7, 1); HM.buzz([50]); if (clip) k.play(V, clip, clip === 'slam' ? 0.3 : 0.5); }
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
