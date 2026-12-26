// SHOW ME MY RIVAL 2.0 - the Hunt, stage 5: how it is over. All of it is drawn by hand on a whole page (st.wild), as in scene7_huntend.js: ink, paper and one red.
//   R.HuntMoves.last(S, sc)      he runs, you walk; he is on his knees. The picture stays while you are asked (its floor lies above the panel)
//   R.HuntMoves.end.S            through the mask: there is nothing behind it. The swords want a back; the mask wants a face
//   R.HuntMoves.end.G            into the ground: he comes to pieces, and there is only one set of footprints
//   R.HuntMoves.end.F            into his hand: you go. After a while a line comes after you
//   R.HuntMoves.lost             in stage 5 your sword is put with the others
// The last picture of an end stays until the page changes (hunt_turn.js takes it down when another act is set).
(function (R) {
  'use strict';
  var M = R.HuntMoves, T = R.HuntTurn, E = R.Engine, PI = Math.PI, Q = R.Pal.R7, INK = Q.night[0], G1 = Q.steel[0], G2 = Q.stone[4], G3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var U = R.HuntEnd7.pen, clamp = U.clamp, mix = U.mix, noise = U.noise, box = U.box, disc = U.disc, bar = U.bar, sfx = M.sfx, sin = Math.sin, cos = Math.cos, abs = Math.abs, round = Math.round, floor = Math.floor;
  var st = null, H = 360, sh = 0, t7 = 0;
  function part(u, a, b) { return clamp((u - a) / (b - a), 0, 1); }
  function ease(u) { return u * u * (3 - 2 * u); }

  // sec seconds of the engine's clock. fn(0..1, dt)
  function* run(sec, fn) { var t = 0, last = E.time, dt; while (t < sec) { if (fn) fn(t / sec, dt || 0); yield 0.001; dt = Math.min(0.1, E.time - last); last = E.time; t += dt; t7 += dt; sh *= Math.pow(0.02, dt); if (sh < 0.4) sh = 0; } if (fn) fn(1, 0); }
  // from now on the page is this. shed: how many of his six are not in his back
  function paint(fn) {
    R.HuntSheets.shot(); st.wild7 = true; T.aux.stark = 0; st.wild = function (g, h) {
      H = h; R.Lens7.look.whole = 1; g.save(); g.imageSmoothingEnabled = false; box(g, INK, 0, 0, 180, h); if (sh) g.translate(round((noise(floor(t7 * 30)) - 0.5) * 2 * sh), round((noise(floor(t7 * 30) + 99) - 0.5) * 2 * sh));
      try { fn(g, h); } finally { g.restore(); } return true;
    };
  }
  function fig(g, a, x, y, z, col, flip) { var f = a.flip; if (flip !== undefined) a.flip = flip; g.save(); g.translate(round(x), round(y)); g.scale(z, z); R.Art.live7(g, a, 0, 0, st.clock, col === undefined || col === null ? 0 : 1, col); g.restore(); a.flip = f; }
  // a figure with a line round it, so that it stands on any ground
  function cut(g, a, x, y, z, line, flip, col) { fig(g, a, x + 1, y, z, line, flip); fig(g, a, x - 1, y, z, line, flip); fig(g, a, x, y + 1, z, line, flip); fig(g, a, x, y - 1, z, line, flip); fig(g, a, x, y, z, col, flip); }
  function his(n) { M.opts.shed = R.Art.shed8 = 6 - n; }
  // a line scratched by hand: it is not of one thickness and leaves some of it out. seed: which hand
  function scratch(g, c, x0, y0, x1, y1, th, seed) { var n = Math.max(1, Math.ceil(Math.max(abs(x1 - x0), abs(y1 - y0)))), i, w, u; for (i = 0; i <= n; i++) { u = i / n; w = noise(seed + floor(i / 5)); if (w < 0.1) continue; w = Math.max(1, round(th * (0.5 + w))); g.fillStyle = R.Pal.hex[c]; g.fillRect(round(x0 + (x1 - x0) * u - w / 2), round(y0 + (y1 - y0) * u - w / 2), w, w); } }
  // short strokes along the ground, going by. off: how far it has moved
  function ground(g, y, c, off, n, to) { R.HuntSheets.strip(g, c === G3 ? 'ground' : 'pitch', off, y + 2); for (var i = 0, x, v; i < n; i++) { v = noise(i + 40); x = ((noise(i + 7) * 260 - off * (1 + v)) % 260 + 260) % 260 - 50; box(g, c, x, y + 5 + v * v * (to || 90), 5 + v * 38, v > 0.6 ? 2 : 1); } }
  // the sun of this place, with a torn rim. gap: it is in two halves, that far apart
  function sun(g, c, x, y, r, gap) { if (!gap && R.HuntSheets.round(g, c, x, y, r)) return; for (var i = -r, w, s; i < r; i += 2) { w = Math.sqrt(r * r - i * i) + (noise(i + 200) - 0.5) * 5; if (!gap) box(g, c, x - w, y + i, w * 2, 2); else { s = (noise(floor(i / 6) + 90) - 0.5) * 14; box(g, c, x - w - gap, y + i + gap * 0.5, w + s, 2); box(g, c, x + s + gap, y + i - gap * 0.3, w - s, 2); } } }
  // breath, seen: three short strokes going away from a mouth. u 0..1
  function breath(g, c, x, y, u, z) { if (u <= 0 || u >= 1) return; for (var i = 0; i < 4; i++) box(g, c, x + (6 + u * (14 + i * 5)) * z, y + (i - 2) * 3 * z * (0.4 + u) - u * 4 * z, (5 - i) * (1 - u) * z + 1, z); }

  // ---------------------------------------------------------------- the mask, out of blocks. s: size of one; side: 0 whole, -1 or 1 only that half; a: turned
  function seam(j) { return round((noise(j + 60) - 0.5) * 5 + (j > 4 ? -2 : j < -6 ? 2 : 0)); }
  function skin(i, j) {
    var w = j < -8 ? Math.sqrt(1 - Math.pow((j + 8) / 7, 2)) * 11 : j < 3 ? 11 : 11 - (j - 3) * 0.56, k = abs(i); if (k > w) return 0;
    if (k >= 3 && k <= 8 && (j === -2 - (k > 5 ? 1 : 0) || j === -1 - (k > 5 ? 1 : 0) || j === -3 && k > 6)) return INK;
    if (j === 8 && k < 3 && i !== 1) return INK; if (i === 0 && j > 1 && j < 4) return G3;
    return k > w - 1.4 && i > 0 || noise(i * 13 + j * 7 + 300) > 0.95 ? G3 : WHITE;
  }
  function mask(g, x, y, s, side, a, crack, c) {
    var i, j, k, X = cos(a || 0), Y = sin(a || 0); for (j = -15; j < 15; j++) for (i = -11; i < 12; i++) { k = seam(j); if (side && (i < k ? -1 : 1) !== side) continue; c = skin(i, j); if (!c) continue; if (crack && (j + 15) < crack * 30 && i >= Math.min(k, seam(j - 1)) && i <= Math.max(k, seam(j - 1))) c = INK; g.fillStyle = R.Pal.hex[c]; g.fillRect(round(x + (i * X - j * Y) * s), round(y + (i * Y + j * X) * s), s + (a ? 2 : 0), s + (a ? 2 : 0)); }
  }
  // the hood round it. Strokes only; k 0..1: how much of it there still is
  function hood(g, x, y, s, k) { var i, a, r, q; for (i = 0; i < 110; i++) { if (noise(i + 11) > k) continue; a = PI * (0.86 + i / 110 * 1.28); r = (15 + noise(i) * 3) * s; q = r + (5 + noise(i + 5) * 9) * s; scratch(g, i % 7 === 3 ? RED : i % 3 ? G1 : G2, x + cos(a) * r * 0.86, y + sin(a) * r * 1.08, x + cos(a) * q, y + sin(a) * q + (abs(cos(a)) * 9) * s, 2, i * 9); } }

  // the brushes, for the swords that go in (hunt_turn3.js)
  T.page = { on: function (S) { st = S.st; sh = 0; }, run: run, paint: paint, fig: fig, cut: cut, his: his, scratch: scratch, ground: ground, sun: sun, mask: mask, part: part, ease: ease, shake: function (v) { sh = v; }, time: function () { return t7; } };

  // ================================================================ he is beaten
  function floorY() { return round(H * 0.5); }
  var pic = null;                                        // the picture of the last stand; the ends begin in it
  function stand(g) {
    var y = floorY(), o = pic, i, b = sin(t7 * 5.2); box(g, INK, -20, -20, 220, H + 40); sun(g, RED, 124, y - 52, 46, o.gap || 0); box(g, PAPER, 0, y, 180, 2); ground(g, y, G1, 0, 14, 60);
    scratch(g, RED, -4, y + 5, o.px - 14, y + 5, 2, 5); if (o.under) o.under(g, y);
    if (!o.noV) cut(g, st.r, o.vx, y, 2, PAPER, true); if (!o.noP) { cut(g, st.p, o.px, y + (o.pant ? round(b * 0.7) : 0), 2, PAPER, false); if (o.pant) breath(g, PAPER, o.px + 8, y - 44, (t7 * 0.83) % 1, 1); } if (o.over) o.over(g, y);
  }
  M.last = function* (S, sc) {
    var k = S.kit, P = S.P, V = S.V, off = 0, vx = 96, px = 2, i, step = 0, y; T.hook(S, sc); T.drag(P); T.drag(V); M.free(S); st = S.st; t7 = 0; sh = 0; S.over = true; P.y = V.y = 0; P.trail = V.trail = 0; k.halt(P); k.halt(V); st.cam.zf = 0; st.cam.hold = null; his(6); V.who = 'k8b'; P.white = V.white = P.hurt = V.hurt = 0; k.play(V, 'stagger', 0.5, 2, 3); k.play(P, 'walk'); sfx('hunt_silence', 1, 1);      // six in his back, his own hands empty; the seventh is in yours
    // he goes in jerks. You do not hurry
    paint(function (g) {
      y = floorY(); var i, x; box(g, PAPER, -20, -20, 220, H + 40); sun(g, INK, 96, y - 62, 48); for (i = 0; i < 7; i++) { x = ((i * 47 - off * 0.7) % 329 + 329) % 329 - 60; T.sword(g, x, y + 1 + (i % 3) * 7, PI / 2 + (noise(i) - 0.5) * 0.5, 30, WHITE, INK, INK, 2); } box(g, INK, 0, y, 180, 2); ground(g, y, G3, off, 16, 70);
      for (i = 0; i < 9; i++) { x = ((i * 23 - off) % 207 + 207) % 207 - 20; if (x < vx) box(g, RED, x, y + 4 + (i & 1) * 3, 7, 2); }
      scratch(g, INK, -4, y + 8, px - 14, y + 8, 3, 3 + floor(off / 5)); cut(g, V, vx, y, 2, WHITE, false); cut(g, P, px, y, 2, WHITE, false);
    });
    for (i = 0; i < 4; i++) { k.play(V, i & 1 ? 'walk' : 'stagger', 0.42, i & 1 ? 0 : 2, 3); sfx('step', i & 1 ? 1.2 : 0.6, 0.8); if (i & 1) sfx('hunt_breath', 0.55, 0.5); step = vx; yield* run(0.42, function (u, dt) { vx = step + 17 * ease(part(u, 0, 0.45)) - 7 * u; off += 50 * dt; px += 22 * dt; }); if (i & 1) sfx('step', 1, 0.5); }
    k.play(V, 'stagger', 0.3, 0, 3); step = vx; yield* run(0.24, function (u) { vx = step + 14 * u; px += 0.1; });
    pic = { vx: 136, px: 24 }; k.play(V, 'kneel', 0.3); sh = 8; sfx('land', 0.45, 1); sfx('final_blow', 0.5, 0.6); M.buzz([60, 40, 30]); paint(stand); k.play(P, 'walk'); sfx('hunt_heart', 1, 0.9, { rate: 0.6 });
    for (i = 0; i < 2; i++) { step = pic.px; yield* run(0.42, function (u) { pic.px = step + 18 * u; }); sfx('step', 0.6, 0.9); sh = 1.5; } k.play(P, 'idle', 0.5); pic.pant = true; sfx('draw', 0.5, 0.8); yield* run(0.7); sfx('hunt_breath', 1, 0.8, { left: 0.3 }); yield* run(0.5);
    k.halt(P); k.halt(V);
  };
  function begin(S, sc) { st = S.st; S.over = true; if (!pic) pic = { vx: 136, px: 60, pant: true }; pic = { vx: pic.vx, px: pic.px, pant: true }; sh = 0; T.hook(S, sc); S.V.who = 'k8b'; }

  // ================================================================ STRIKE: through the mask
  M.end.S = function* (S, sc) {
    var k = S.kit, P = S.P, V = S.V, tip = 0, fl = 0, crack = 0, open = 0, hole = 0, hd = 1, i, n = 0, up = [0, 0, 0, 0, 0, 0], jolt = 0, off = 0, sx, shut = 0, foot = 0, sz; begin(S, sc); his(6); sfx('hunt_silence', 1, 1);
    // very near. The point does not keep still
    paint(function (g) {
      var y = round(H * 0.42), x, i, a, r; box(g, fl ? RED : INK, -20, -20, 220, H + 40);
      if (hole > 0) { r = 24 + hole * hole * 260; for (i = 0; i < 70; i++) { a = i * 0.0898 + noise(i) * 0.05; scratch(g, i % 5 ? PAPER : RED, 102 + cos(a) * r * (0.8 + noise(i + 3) * 0.3), y + sin(a) * r * 1.15, 102 + cos(a) * (r + 40 + noise(i + 9) * 170), y + sin(a) * (r + 40 + noise(i + 9) * 170) * 1.15, 2 + noise(i + 1) * 3, i * 5); } }
      if (!fl && hd > 0) hood(g, 102, y, 5, hd);
      if (!open) mask(g, 102, y, 5, 0, 0, crack); else if (open < 1) { a = open * open; mask(g, 102 - open * 58, y - 14 * sin(open * 2.4) + a * 330, 5, -1, -open * 0.7); mask(g, 102 + open * 52, y - 10 * sin(open * 2.4) + a * 290, 5, 1, open * 0.9); }
      if (tip >= 0) { x = mix(43, 134, tip) + (tip ? 0 : round(sin(t7 * 23) * 1.4)); for (i = 0; i < 150; i += 2) { r = i < 26 ? 1 + floor(i / 4) : 7; if (tip && x - i > 98 && !fl) continue; box(g, fl ? INK : PAPER, x - i, y + 1 - r + i * 0.22, 2, r * 2); if (!fl) box(g, G2, x - i, y + 1 + r * 0.4 + i * 0.22, 2, r * 0.6); } }
    });
    yield* run(0.75); sfx('hunt_breath', 1, 0.7, { left: 0.3 }); yield* run(0.75); sfx('hunt_heart', 1, 1, { rate: 0.7 }); yield* run(0.25);
    fl = 1; tip = 1; sh = 14; sfx('final_blow', 0.6, 1); sfx('deathblow', 0.8, 0.9); M.buzz([90, 40, 60]); k.hold(0.24); yield* run(0.09); fl = 0; sfx('hunt_silence', 1, 1);
    yield* run(0.45, function (u) { crack = u; if (u > 0.3 && !sh) sh = 1; }); sfx('glass_storm', 0.7, 0.7); tip = -1; yield* run(0.85, function (u) { open = Math.max(0.01, u); });      // and nobody
    yield* run(0.7); sfx('mind', 0.35, 1); yield* run(0.95, function (u) { hole = u; hd = 1 - u * 1.4; });
    // where he knelt there are only swords. And they do not stay there
    P.mine7 = 0; k.play(P, 'stand', 0.1); paint(function (g) {
      var y = floorY(), i, u, x, a, m; box(g, jolt > 0.6 ? RED : INK, -20, -20, 220, H + 40); box(g, PAPER, 0, y, 180, 2); ground(g, y, G1, 0, 14, 60);
      for (i = 0; i < 9; i++) scratch(g, i & 1 ? DARK : G1, 118 + i * 3, y - 1 - (i % 3) * 2, 136 + i * 3, y + 2, 3, i * 7);      // what he had on
      for (i = 0; i < 6; i++) { u = up[i]; if (u >= 1) continue; x = 106 + i * 10; m = u * u; if (!u) T.sword(g, x, y + 4, PI / 2 + (i - 2.5) * 0.13 + (n > i - 2 && n ? sin(t7 * 60 + i) * 0.05 : 0), 26, PAPER, RED, INK, 2); else T.sword(g, mix(x, 54, m) + 20 * sin(u * PI), mix(y - 20, y - 36, m) - 74 * sin(u * PI), PI / 2 + u * (PI * 1.4), 26, PAPER, RED, INK, 2); }
      cut(g, P, 62 + jolt * 7, y, 2, jolt > 0.6 ? INK : PAPER, false);
    });
    yield* run(0.8); for (i = 0; i < 6; i++) {
      sfx('yank', 0.8 + i * 0.08, 0.8); yield* run(0.3 - i * 0.034, function (u) { up[i] = u; jolt *= 0.8; }); up[i] = 1; P.mine7 = n = i + 1; jolt = 1; sh = 3 + i; sfx('clank', 0.6 + i * 0.08, 1); sfx('hit', 0.6, 0.7); M.buzz([30]); k.play(P, i < 5 ? 'hit' : 'kneel', 0.2, i < 5 ? 1 : 0, i < 5 ? 2 : undefined); k.hold(0.03); yield* run(0.07, function (u) { jolt = 1 - u * 0.5; });
    }
    yield* run(0.4, function (u) { jolt = 0.5 * (1 - u); }); k.play(P, 'stand', 0.5); sfx('hunt_step', 0.8, 0.8); yield* run(0.55);
    // from the inside: two halves close before your eyes. Out there is somebody small, and he has your hood
    k.play(P, 'stand', 0.05); P.mine7 = 0; sx = 50; sz = 1;
    paint(function (g) {
      var i, j, y = round(H * 0.44), q = floor(H / 4) + 1, x, w, gap = (1 - shut) * 110, hy = y + 6; box(g, PAPER, -20, -20, 220, H + 40); sun(g, RED, 90, hy - 26, 34); box(g, INK, 0, hy, 180, 2); ground(g, hy, G3, 0, 22, 130); cut(g, P, sx, hy + 14, sz, WHITE, foot > 0);
      for (j = 0; j < q; j++) for (i = -1; i < 2; i += 2) {      // black, but for the slit
        w = j * 4 - y; x = abs(w + 2); box(g, INK, i < 0 ? -gap - 60 : 90 + gap, j * 4, i < 0 ? 150 : 150, 4 * (shut < 0.01 ? 0 : x < 27 ? 0 : 1)); if (x >= 27 || shut < 0.01) continue;
        x = (w + 27) * 0.9; if (i < 0) { box(g, INK, -gap - 60, j * 4, 60 + 12 + Math.max(0, 22 - x), 4); box(g, INK, 78 - gap - Math.max(0, x - 40), j * 4, 12 + Math.max(0, x - 40), 4); } else { box(g, INK, 90 + gap, j * 4, 12 + Math.max(0, x - 40), 4); box(g, INK, 168 + gap - Math.max(0, 22 - x), j * 4, 80, 4); }
      }
    });
    sfx('hunt_silence', 1, 1); yield* run(0.45); sfx('whoosh_s', 0.4, 1); yield* run(0.3, function (u) { shut = Math.max(0.02, u * u); }); shut = 1; sh = 9; sfx('land', 0.4, 1); sfx('clash_g', 0.4, 0.9); M.buzz([70]); yield* run(0.65);
    foot = 0; k.play(P, 'turnaway', 0.3, 0, 1); sfx('hunt_breath', 0.7, 0.8, { left: 0.8 }); yield* run(0.5); k.play(P, 'sprint'); yield* run(1.0, function (u) { sx = mix(50, 152, u * u); if (floor(u * 6) !== i) { i = floor(u * 6); sfx('step', 1.4, 0.4); } });
    // and it is his walk
    his(6); V.who = 'k8'; k.play(V, 'walk'); sx = 142; paint(function (g) {
      var y = round(H * 0.62), x = 60 + sin(t7 * 1.2) * 2; box(g, PAPER, -20, -20, 220, H + 40); sun(g, RED, 128, y - 92, 58); box(g, INK, -20, y, 220, H); ground(g, y, G1, off, 18, 110); scratch(g, RED, -4, y + 6, x - 12, y + 6, 5, 4 + floor(off / 5)); if (sx < 190) cut(g, P, sx, y, 1, WHITE, sin(t7 * 4) > 0.86); cut(g, V, x, y, 3, WHITE, false);
    });
    k.play(P, 'sprint'); for (i = 0; i < 5; i++) { yield* run(0.5, function (u, dt) { off += 52 * dt; sx += 17 * dt; }); sfx('hunt_step', 0.8, 1, { near: 3 }); if (i & 1) sfx('clash_s', 0.4, 0.2); sh = 4; }
  };

  // ================================================================ GUARD: into the ground
  M.end.G = function* (S, sc) {
    var k = S.kit, P = S.P, V = S.V, fl = 0, cr = 0, un = 0, drop = 0, i, j, k7, b = -1, s = 1, day = 0, n = 0, c; begin(S, sc); his(6); pic.pant = false; k.play(P, 'tell_S', 0.6, 0, 3); sfx('draw', 0.45, 1);
    // he looks up at it. It stays there; it stays there
    c = pic; c.noV = true; c.under = function (g, y) {
      var i, x, u, a; if (cr > 0) for (a = -1; a < 2; a += 2) { x = 94; u = 0; for (i = 0; i < 26 * cr; i++) { var X = x + a * (4 + noise(i + (a > 0 ? 9 : 70)) * 5), Y = u + (noise(i + (a > 0 ? 30 : 130)) - 0.35) * 8; scratch(g, i % 4 ? PAPER : RED, x, y + 2 + u, X, y + 2 + Y, 3, i); if (i % 3 === 1) scratch(g, G2, X, y + 2 + Y, X + a * 9, y + 12 + Y + noise(i) * 16, 2, i + 4); x = X; u = Y; } }
      if (un <= 0) cut(g, V, c.vx, y, 2, fl ? INK : PAPER, true);
      else if (un < 1) for (i = 0; i < 10; i++) {      // from the top down he is no longer there: strips of him go
        u = clamp(un * 2.1 - (i / 10) * 1.05, 0, 1); if (u >= 1) continue; g.save(); a = (noise(i + 5) - 0.3) * 120 * u * u; g.beginPath(); g.rect(0, round(y - 82 + i * 8.2 - (u > 0 ? 14 * u * u : 0)), 180, Math.max(1, round(9 * (1 - u)))); g.clip(); cut(g, V, c.vx + a, y - 14 * u * u, 2, PAPER, true); g.restore(); if (u > 0) scratch(g, i % 3 ? G2 : RED, c.vx + a - 10, y - 78 + i * 8 - u * 20, c.vx + a + 26 * u, y - 80 + i * 8 - u * 26, 2, i * 3);
      }
      if (un > 0.25) for (i = 0; i < 6; i++) { u = clamp((drop - i * 0.1) * 2.4, 0, 1); T.sword(g, c.vx - 26 + i * 11 + u * 3, y - 50 * (1 - u * u) + 4, PI / 2 + (i - 2.5) * 0.14 * u + (1 - u) * (i - 2.5) * 0.4, 24, PAPER, RED, INK, 2); }
      if (un > 0.3) { u = clamp(drop * 1.5, 0, 1); a = drop > 0.67 ? sin(Math.min(1.33, drop - 0.67) * 14) * 0.5 * Math.max(0, 1.4 - drop) : -u * 1.3; mask(g, c.vx - 14 - u * 8, y - 62 * (1 - u * u) - 1 + (u === 1 ? -4 : 0), 1, 0, u === 1 ? 1.4 + a : a, 0); }
    };
    c.over = function (g, y) { if (fl) { box(g, WHITE, 0, 0, 180, y); fig(g, V, c.vx, y, 2, INK, true); fig(g, P, c.px, y, 2, INK, false); T.sword(g, 94, y + 9, PI / 2, 27, RED, RED, INK, 2); } };
    yield* run(1.0); sfx('hunt_heart', 1, 1, { rate: 0.7 }); yield* run(0.75); sfx('hunt_silence', 1, 1); yield* run(0.3); k.play(P, 'kneel', 0.09); yield* run(0.09, function (u) { c.px = 60 + 17 * u; });
    fl = 1; cr = 0.01; sh = 13; sfx('final_blow', 0.5, 1); sfx('door_burst', 0.5, 1); sfx('clang', 0.4, 1); M.buzz([100]); k.hold(0.22); yield* run(0.09); fl = 0; yield* run(0.5, function (u) { cr = u; c.gap = 12 * ease(u); sh = Math.max(sh, 2); }); yield* run(0.45);
    sfx('gust', 0.6, 0.8); sfx('mind', 0.5, 0.6); i = 0; yield* run(1.7, function (u, dt) { un = Math.min(1, u * 1.15); if (un > 0.25) { drop += dt; if (drop > 0.42 + i * 0.1 && i < 6) { sfx('clank', 0.7 + i * 0.12, 0.8); i++; } } }); un = 1; yield* run(0.5, function (u, dt) { drop += dt; });
    // nobody pants but you
    paint(function (g) { var y = round(H * 0.72), q = b >= 0 && b < 1 ? sin(b * PI) : 0; box(g, day ? PAPER : INK, -20, -20, 220, H + 40); box(g, PAPER, 0, y, 180, 2); ground(g, y, G1, 0, 12, 60); cut(g, P, 74, y - round(q * 4), 4, PAPER, false); breath(g, PAPER, 100, y - 74, b, 3); });
    sfx('hunt_silence', 1, 1); for (i = 0; i < 2; i++) { sfx('hunt_breath', 1 - i * 0.12, 1 - i * 0.22, { left: 0.3 + i * 0.25 }); yield* run(0.62 + i * 0.16, function (u) { b = u * 1.1; }); } b = -1; yield* run(0.2);
    // from as high as birds are. One pair of feet has gone here, round and round. From up there it is his face, and you stand in its eye
    var FOOT = []; (function () { var a = 0.6, r = 5, i, x, y, c, q; for (i = 0; i < 9000 && r < 270; i++) { a += 5.2 / r; r += 5.2 / r * 0.92; x = cos(a) * r; y = sin(a) * r; if (x < -62 || x > 134 || abs(y) > 230) continue; q = 7.1; x += (noise(i) - 0.5) * 3; y += (noise(i + 7) - 0.5) * 3; j = round((y - 10) / q); k7 = abs(round((x - 38) / q)); c = j < -15 || j > 14 ? 0 : skin(round((x - 38) / q), j); if (c && k7 > 1 && k7 < 10 && j > -4 - (k7 > 5 ? 1 : 0) && j < 1 || c && k7 < 4 && j > 6 && j < 9) c = INK; k7 = j < 6 && abs(round((x - 38) / q) - seam(j)) < 1; if (c && c !== INK && !k7) continue; if (!c && r > 190 && noise(i + 3) < (r - 190) / 160) continue; if (!c && noise(i + 3) < 0.12) continue; FOOT.push([x, y, a, c && k7 && c !== INK ? RED : INK, i & 1 ? 1 : -1]); } })();
    paint(function (g) {
      var i, q, x, y, y0 = round(H * 0.44), x0 = mix(90, 52, day), z = Math.max(3, 2.2 * s), w; box(g, PAPER, -20, -20, 220, H + 40); for (i = 0; i < 26; i++) box(g, G3, x0 + (noise(i) - 0.5) * 300 * s, y0 + (noise(i + 50) - 0.5) * 500 * s, 12 * s + 3, 1);
      for (i = 0; i < FOOT.length; i++) { q = FOOT[i]; x = x0 + q[0] * s; y = y0 + q[1] * s; if (x < -8 || x > 188 || y < -8 || y > H + 8 || i > n) continue; w = q[4] * 1.4 * s; x += cos(q[2]) * w; y += sin(q[2]) * w; box(g, q[3], x - z / 2, y - z / 2, z + (abs(sin(q[2])) > 0.7 ? z * 0.6 : 0), z + (abs(sin(q[2])) > 0.7 ? 0 : z * 0.6)); if (s > 1.9) box(g, q[3], x - sin(q[2]) * z * 1.4, y + cos(q[2]) * z * 1.4, z * 0.8, z * 0.8); }
      cut(g, P, x0, y0 + 6, s > 3 ? 2 : 1, WHITE, false);
    });
    sfx('gust', 0.9, 0.4); s = 5; day = 0; n = 60; k.play(P, 'turnaway', 0.5, 0, 1); yield* run(0.55); yield* run(1.75, function (u) { var e = ease(u); s = 5 * Math.pow(0.2, e); day = e; n = 60 + 9000 * u * u; }); s = 1; n = 1e9; sfx('bell', 0.4, 0.5); yield* run(1.1);
  };

  // ================================================================ FEINT: into his hand
  M.end.F = function* (S, sc) {
    var k = S.kit, P = S.P, V = S.V, i, give = 0, took = false, off = 0, px, vx, line = -1, L = 0, j, tear = 0, go = false; begin(S, sc); his(6); pic.pant = false; vx = 136; px = 60; k.play(P, 'tell_S', 0.5, 0, 3); sfx('draw', 0.5, 1); yield* run(0.85); P.bare = true;
    // it comes down, and turns round in your hand
    k.play(P, 'offhand', 0.3, 0, 1); k.play(V, 'takehand', 0.3, 0, 0); vx = 122; px = 46; sfx('hunt_silence', 1, 1);
    paint(function (g) {
      var y = floorY(), x; box(g, INK, -20, -20, 220, H + 40); sun(g, RED, 124 + off * 0.3, y - 52, 46); box(g, PAPER, 0, y, 180, 2); ground(g, y, G1, -off, 14, 60);
      cut(g, V, vx + off, y, 2, PAPER, true); cut(g, P, px, y, 2, PAPER, off > 0 || go); if (!took) { x = mix(px + 30, vx - 20, give); T.sword(g, x - 34, y - 38 + round(sin(t7 * 19) * (give ? 0 : 0.8)), PI + 0.16, 27, PAPER, RED, INK, 2); }
    });
    sfx('whoosh_s', 0.5, 0.5); yield* run(0.55); sfx('hunt_heart', 1, 0.9, { rate: 0.5 }); k.play(V, 'takehand', 0.3, 0, 1); yield* run(0.5);
    // the two hands. His closes finger by finger; yours opens the same way
    var shutF = [0, 0, 0, 0, 0], pull = 0, mine = 0, SKIN = Q.wood[3], x0 = 0;
    // a finger bone: thick at one end, round at both, the light along its upper side
    function bone(g, c, x0, y0, r0, x1, y1, r1, li) { var l = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) || 1, a = (y1 - y0) / l, b = -(x1 - x0) / l; R.D.poly(g, [x0 + a * r0, y0 + b * r0, x1 + a * r1, y1 + b * r1, x1 - a * r1, y1 - b * r1, x0 - a * r0, y0 - b * r0], c); dot(g, c, x0, y0, r0); dot(g, c, x1, y1, r1); if (li) bar(g, li, x0 + a * (r0 - 1.5), y0 + b * (r0 - 1.5), x1 + a * (r1 - 1), y1 + b * (r1 - 1), 1); }
    function dot(g, c, x, y, r) { for (var q = -floor(r); q <= r; q++) { var w = Math.sqrt(Math.max(0, r * r - q * q)); box(g, c, x - w, y + q, w * 2, 1); } }
    paint(function (g) {
      var y = round(H * 0.44), i, a, u, X = pull * 34, kx, ky, tx, ty, L = [30, 35, 33, 25]; box(g, PAPER, -20, -20, 220, H + 40); y += round(sin(t7 * 23) * (took ? 0 : 0.8));
      // his: out of the lower corner, black, the wraps coming loose
      bone(g, INK, 214 + X, y + 150, 34, 152 + X, y + 62, 21); for (i = 0; i < 6; i++) scratch(g, i & 1 ? PAPER : RED, 140 + i * 10 + X, y + 84 + i * 13, 172 + i * 9 + X, y + 56 + i * 15, 4, i * 5); R.D.poly(g, [104 + X, y + 24, 122 + X, y + 12, 150 + X, y + 10, 168 + X, y + 26, 172 + X, y + 58, 152 + X, y + 80, 126 + X, y + 66, 106 + X, y + 44], INK);
      for (a = 0; a < 2; a++) {                                                            // the fingers stand open behind the hilt; each comes over it and lies down in front
        for (i = 0; i < 4; i++) { u = ease(shutF[i]); if ((u > 0.5) !== !!a) continue; kx = 107 + i * 15 + X; ky = y + [22, 14, 13, 19][i]; tx = kx - 6 + i * 2 + (i - 1.4) * 7 * (1 - u); ty = ky - mix(L[i], 27, u);
          bone(g, INK, kx, ky, 8, tx, ty, 7, a ? G2 : 0); bone(g, INK, tx, ty, 7, tx + mix((i - 1.4) * 8 - 5, -5, u), ty + mix(-L[i] * 0.8, 17 + i % 2 * 3, u), 5, 0); if (a) { bar(g, PAPER, kx + 7, ky - 2, tx + 7, ty + 4, 1); box(g, G3, tx - 4, ty - 5, 6, 2); } }
        if (!a) T.sword(g, -96 + X, y, PI, 52, G2, INK, INK, 5);                          // the hilt towards him
      }
      u = ease(shutF[4]); bone(g, INK, 160 + X, y + 40, 10, mix(182, 160, u) + X, mix(y + 4, y + 8, u), 8, 0); bone(g, INK, mix(182, 160, u) + X, mix(y + 4, y + 8, u), 8, mix(184, 130, u) + X, mix(y - 26, y + 6, u), 5.5, G2);
      // yours: small, brown, from above, the fingers still on the blade
      x0 = 30 - mine * 40; bone(g, SKIN, x0 - 62, y - 100, 20, x0 - 8, y - 30, 11); for (i = 0; i < 4; i++) scratch(g, i & 1 ? PAPER : INK, x0 - 46 + i * 9, y - 62 + i * 8, x0 - 26 + i * 8, y - 76 + i * 10, 3, i * 7); bone(g, SKIN, x0 - 8, y - 26, 10, x0 + 14, y - 18, 9);
      for (i = 0; i < 4; i++) { u = clamp(mine * 2.4 - i * 0.3, 0, 1); bone(g, SKIN, x0 - 7 + i * 9, y - 16, 5, x0 - 10 + i * 9 + u * 16, y + 8 - u * 14, 3.5, i ? INK : 0); }
    });
    k.play(V, 'takehand', 0.2, 1, 2); sfx('hunt_silence', 1, 1); yield* run(0.45); for (i = 0; i < 5; i++) { sfx('tick', 0.5 + i * 0.07, 0.8); if (i === 0) sfx('hunt_breath', 0.55, 0.7); yield* run(i === 4 ? 0.12 : 0.17, function (u) { shutF[i] = u; }); shutF[i] = 1; } sfx('guard_up', 0.4, 1); sh = 3; M.buzz([30]); yield* run(0.3);
    took = true; sfx('draw', 0.4, 0.9); yield* run(0.5, function (u) { mine = u; pull = ease(part(u, 0.3, 1)); }); yield* run(0.25);
    // you turn your back on him. He does not move
    give = 1; vx = 122; px = 46; k.play(V, 'kneel', 0.1); V.who = 'k8'; k.play(V, 'kneel', 0.1); paint(function (g) { var y = floorY(); box(g, INK, -20, -20, 220, H + 40); sun(g, RED, 124 + off * 0.3, y - 52, 46); box(g, PAPER, 0, y, 180, 2); ground(g, y, G1, -off, 14, 60); cut(g, V, vx + off, y, 2, PAPER, true); cut(g, P, px, y, 2, PAPER, true); });
    go = true; k.play(P, 'walk'); yield* run(1.05, function (u, dt) { off += (u > 0.2 ? 74 : 10) * dt; px += 14 * dt; if (floor(u * 3) !== j) { j = floor(u * 3); sfx('step', 1, 0.6); } });
    // a way. After a while a line comes after you
    off = 0; px = 96; L = 0; go = false; paint(function (g) {
      var y = round(H * 0.6), i, x; box(g, PAPER, -20, -20, 220, H + 40); sun(g, INK, 48, y - 96, 30); box(g, INK, 0, y, 180, 1); ground(g, y, G3, -off, 20, 120); for (i = 0; i < 12; i++) box(g, INK, px + 14 + i * 18 + off % 18, y + 9 + (i & 1) * 5, 7, 2);
      if (L > 0) { x = 184 - L; scratch(g, RED, x, y + 18, 184, y + 18, 5, 7 + floor(-off / 5) + 900); scratch(g, INK, x, y + 21, 184, y + 21, 2, 5); if (go) for (i = 0; i < 6; i++) box(g, i & 1 ? RED : INK, x - 2 + noise(floor(t7 * 14) + i) * 13, y + 15 - noise(floor(t7 * 14) + i + 9) * 14, 3, 2); }
      cut(g, P, px, y + 10, 2, WHITE, true);
    });
    sfx('gust', 0.8, 0.4); k.play(P, 'walk'); yield* run(0.7, function (u, dt) { off += 44 * dt; }); go = true; sfx('clash_s', 0.35, 0.3); yield* run(0.95, function (u, dt) { off += 44 * dt; L = 62 * u; if (floor(u * 3) !== j) { j = floor(u * 3); sfx('step', 1.1, 0.6); } });
    k.play(P, 'stand', 0.12); sfx('hunt_silence', 1, 1); yield* run(0.25, function () { L += 0.4; }); go = false; sfx('hunt_step', 0.7, 0.9, { near: 1 }); yield* run(0.5); k.play(P, 'turnaway', 0.3, 0, 1); yield* run(0.3);      // it stops too: one step late
    // he has got up. He stands where your back is
    k.play(P, 'stand', 0.1); k.play(V, 'stand', 0.1); paint(function (g) {
      var y = round(H * 0.8), i; box(g, PAPER, -20, -20, 220, H + 40); sun(g, RED, 96, H * 0.38, 84); for (i = 0; i < 20; i++) box(g, G3, noise(i) * 200 - 20, H * 0.08 + noise(i + 9) * H * 0.6, 10 + noise(i + 2) * 40, 1); box(g, INK, -20, y - 22, 220, H); box(g, WHITE, -20, y - 22, 220, 1); ground(g, y - 10, G2, 0, 18, 70); scratch(g, RED, 120, y + 6, 200, y + 6, 7, 5);
      cut(g, V, 112, y, 4, WHITE, true); cut(g, P, 38, y + 18, 2.3, WHITE, true); breath(g, PAPER, 20, y - 28, (t7 * 0.8) % 1, -1);
    });
    sh = 6; sfx('hunt_step', 0.5, 1, { near: 3 }); sfx('mind', 0.3, 0.8); yield* run(0.9); sfx('hunt_heart', 1, 1, { rate: 0.6 }); yield* run(0.9);
  };

  // ================================================================ you fall in stage 5: one more for his back
  var lost = M.lost;
  M.lost = function* (S, sc, b) {
    var k, P, V, n = 5, u7 = 0, off = 0, i, x = 98, skip = false, q; if (!sc.F || !sc.F.both) { yield* lost(S, sc, b); return; } if ((sc.o.again || 0) > 0) return;      // you know the rest: the picture of the last sword is enough, and it begins again
    S.st.wild = null; if (!R.HuntShow || !R.HuntShow.fell || !R.HuntShow.fell()) yield* lost(S, sc, b);      // his long last blow only if you have never seen one: this stage has an end of its own
    k = S.kit; P = S.P; V = S.V; st = S.st; sh = 0; T.hook(S, sc); his(5); M.free(S); k.halt(P); k.halt(V); P.y = V.y = 0; k.play(V, 'stand', 0.1); if (sc.taps) sc.taps = 0; function tap() { return skip || (skip = sc.tapped()); }
    function* go(sec, fn) { var t = 0; if (tap()) return; yield* run(sec, function (u, dt) { t += dt; if (fn && !skip) fn(u, dt); }); }
    paint(function (g) {
      var y = floorY() + 40; box(g, INK, -20, -20, 220, H + 40); sun(g, RED, 136, y - 84, 50); box(g, PAPER, 0, y, 180, 2); ground(g, y, G1, off, 16, 80); if (off) scratch(g, RED, -4, y + 6, x - 14, y + 6, 4, floor(off / 5)); if (!u7) T.sword(g, 24, y + 6, PI / 2 + 0.12, 24, G3, G2, INK, 3); else if (u7 < 1) T.sword(g, mix(24, x - 12, u7), y - 30 - 90 * sin(u7 * PI) * (1 - u7 * 0.3), PI / 2 + u7 * 5.4, 24, G3, G2, INK, 3); cut(g, V, x, y, 3, PAPER, false);
    });
    sfx('hunt_silence', 1, 1); yield* go(0.8); if (!tap()) sfx('yank', 0.8, 0.9); yield* go(0.34, function (u) { u7 = Math.max(0.01, u); }); u7 = 1; his(6); sh = 5; if (!tap()) { sfx('clank', 0.6, 1); M.buzz([40]); } yield* go(0.7); k.play(V, 'walk');
    for (i = 0; i < 3 && !tap(); i++) { yield* go(0.5, function (u, dt) { off += 50 * dt; x += 6 * dt; }); if (!skip) { sfx('hunt_step', 0.9, 1, { near: 3 - i }); sh = 3; } }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
