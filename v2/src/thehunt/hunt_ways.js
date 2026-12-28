// SHOW ME MY RIVAL 2.0 - the other ways to hurt somebody up close (R.Brutal, hunt_brutal.js): fist, boot, knee, brow, blade, the wall, and over: what lies about in the room, down on him who lies there.
// Two uses:
//   in a beating     B.run(st, { way: 'ram' }): the room's own way is the beating (B.scene shares out the blows, OF says which room has which). 'fist' keeps the pavement's beating and only takes fists into it
//   in every fight   B.cut(S, sc, o)   function*: the close picture of an ordinary hit, 0.3 to 1.2 seconds, in the moment it lands. The world of the fight stands still meanwhile (st.still)
//        o: { by: 'p' | 'r' who hits, k: 'S' | 'G' | 'F' with what, heavy: 0..1 }
//        The first of a fight on each side, and the one that ends it, may be a whole series; the others are one or two, or it would be in the way of the fight.
//   B.fury(sc)       0..1  how much hatred there is tonight: your deeds of tonight, and always 1 in the Hunt. At 0 only every other hit is seen close, and it is one blow. At 1 he, or you, cannot stop.
// The way is drawn with the one who hits on the left; when he does it, the picture is turned round.
(function (R) {
  'use strict';
  if (!R.Brutal) return;
  var B = R.Brutal, A = B.art, M = Math, PI = M.PI, T = B.tone, hex = R.Pal.hex, Q = R.Pal.R7, noise = A.noise, clamp = A.clamp, mix = A.mix, out = A.out, INK = T.INK, G1 = T.G1, G2 = T.G2, G3 = T.G3, PAPER = T.PAPER, WHITE = T.WHITE, RED = T.RED, DARK = T.DARK, WOOD = Q.wood[3], WOOD2 = Q.wood[4], WOOD3 = Q.wood[5], GOLD = Q.gold[4];
  function box(g, c, x, y, w, h) { g.fillStyle = hex[c]; g.fillRect(M.round(x), M.round(y), M.round(w), M.round(h)); }
  function poly(g, c, l) { g.fillStyle = hex[c]; g.beginPath(); for (var i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.fill(); }
  function edge(g, c, l, w) { g.strokeStyle = hex[c]; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); for (var i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); g.closePath(); g.stroke(); }
  function ell(g, c, x, y, a, b) { g.fillStyle = hex[c]; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, PI * 2); g.fill(); }
  function solid(g, c, l) { edge(g, INK, l, 5); poly(g, c, l); }

  // What lies about in the room, in a hand at 0, 0; what hits is to the right of it
  var THINGS = {
    hammer: function (g) { solid(g, WOOD, [-46, 30, -40, 36, 14, -8, 8, -14]); solid(g, G1, [-6, -40, 26, -52, 52, 12, 20, 26]); poly(g, G3, [26, -50, 32, -48, 56, 10, 50, 12]); },
    gavel: function (g) { solid(g, WOOD, [-46, 26, -42, 32, 12, -4, 8, -10]); solid(g, WOOD2, [-2, -30, 22, -40, 46, 8, 22, 20]); poly(g, INK, [5, -18, 29, -28, 31, -23, 7, -13]); poly(g, INK, [15, 3, 39, -7, 41, -2, 17, 8]); },
    stick: function (g) { solid(g, G3, [-50, 26, -46, 32, 20, -14, 16, -20]); solid(g, G2, [6, -28, 24, -40, 42, -8, 24, 4]); poly(g, WHITE, [24, -36, 28, -38, 42, -10, 38, -8]); solid(g, PAPER, [30, -34, 48, -44, 52, -36, 36, -24]); },
    pipe: function (g) { solid(g, G3, [-60, 34, -52, 46, 40, -16, 30, -30]); poly(g, WHITE, [-56, 32, -53, 36, 36, -24, 32, -28]); poly(g, INK, [4, -6, 18, -14, 22, -8, 10, 2]); },
    weight: function (g) { solid(g, G1, [-10, -34, 34, -34, 44, 26, -20, 26]); poly(g, G3, [28, -30, 32, -30, 40, 20, 35, 20]); solid(g, G2, [0, -46, 22, -46, 22, -36, 0, -36]); },
    bone: function (g) { solid(g, WHITE, [-50, 22, -44, 32, 24, -12, 18, -22]); ell(g, INK, 24, -28, 13, 13); ell(g, INK, 34, -14, 13, 13); ell(g, WHITE, 24, -28, 10, 10); ell(g, WHITE, 34, -14, 10, 10); },
    pick: function (g) { solid(g, WOOD, [-46, 34, -40, 40, 18, -12, 12, -18]); solid(g, G1, [-14, -46, 20, -30, 54, 12, 40, 6, 12, -14, -12, -36]); poly(g, WHITE, [40, 0, 54, 12, 42, 5]); },
    lamp: function (g) { solid(g, G1, [-14, -30, 18, -40, 34, -26, 38, 12, 22, 24, -10, 18]); poly(g, GOLD, [24, -30, 34, -24, 38, 10, 28, 16]); poly(g, WHITE, [29, -20, 34, -18, 36, 4, 31, 8]); },
    chain: function (g) { for (var i = 0; i < 5; i++) { ell(g, INK, -8 + i * 9, -14 + i * 7, 11, 8); ell(g, i % 2 ? G3 : G2, -8 + i * 9, -14 + i * 7, 8, 5); ell(g, INK, -8 + i * 9, -14 + i * 7, 4, 2); } } };
  // room: [its way in the beating, the thing in his hand, the thing in yours]
  var OF = { nave: ['boot', null, null], kiln: ['over', 'hammer', 'hammer'], bell: ['ram', null, null], wake: ['over', 'stick', 'stick'], feast: ['fist', 'stick', 'stick'], moon: ['fist', null, null], leak: ['knee', null, null], stage: ['over', 'lamp', 'lamp'], draught: ['boot', null, null], ice: ['boot', null, null], organ: ['fist', 'pipe', 'pipe'], scales: ['over', 'weight', 'weight'], auction: ['over', 'gavel', 'gavel'], quarry: ['over', 'pick', 'pick'],
    hoist: ['ram', null, null], penance: ['boot', null, null], oath: ['fist', null, null], cloister: ['ram', null, null], sleeper: ['knee', null, null], fever: ['fist', null, null], bones: ['over', 'bone', 'bone'], bridge: ['boot', null, null], outer: ['ram', null, null], sundial: ['knee', null, null] };
  function id(S) { return (S.name || '').replace(/^[fn]_/, ''); }
  B.way = function (S) { return OF[id(S)] || null; };

  // ---------------------------------------------------------------- the pictures (made with everything that make() knows)
  B.ways = function (st, X, U, TT, o) {
    var K = X.kit, S = K.S, SK = K.SK, by = K.by, on = K.on, limb = K.limb, turn = K.turn, shiver = K.shiver, arm = 0, snap = 0, back = 0, thing = o.thing && THINGS[o.thing] || null, last = 0, split = 0, half = 0, near = 0, jolt = 0, quick = false, cutK = 0, white = 0;
    var mine = by === 'p' ? WOOD : INK, rim = by === 'p' ? INK : PAPER, his = on === 'p' ? WOOD : INK, hrim = on === 'p' ? INK : PAPER;
    var over = 0, slide = 0;
    function two(g, m) { K.sleeve(g, m === WOOD ? 'p' : 'r', [].slice.call(arguments, 3)); }
    function page(g, h, y) { var f = TT.f; K.now = X.sync(g, h, y); if (TT.f > 0 && TT.big) { S.burst(g, 100, h * 0.42, 1, X.hits % 3); return; } S.page(g, SK && SK.sky || 'noon'); if (SK && SK.back) SK.back(TT, g, y, X.hits); return f; }
    function flip(g, fn) { g.save(); if (by === 'r') { g.translate(180, 0); g.scale(-1, 1); } fn(); g.restore(); }
    function brk() { return X.hits < 4 ? 0 : X.hits < 10 ? 1 : X.hits < 20 ? 2 : 3; }
    function pic(s, b) { return A.own(s, b).get(0); }
    // him who is hit, upright, from the side, facing left. s: how far his head is thrown back
    function victim(g, h, x, y, s, k) {
      var hx = x + 26 * M.max(0, s), hy = y - 10 * M.max(0, s), c = pic(A.head(on, 0.1, on === 'p' ? 0 : brk(), K.v3()), on), i;
      two(g, his, hrim, hx + 12, hy + 30, 21, x + 34, y + 92, 34); bulk(g, on, x + 6 + 8 * s, y + 88, h, 0.16 * s, 1); two(g, his, hrim, x + 22, y + 116, 19, x + 2 - 34 * s, y + 168 - 26 * s, 14, x - 26 - 40 * s, y + 158 - 70 * s, 9); ell(g, his, x - 28 - 40 * s, y + 157 - 71 * s, 10, 9);
      if (on === 'r') scarfOf(g, hx + 26, hy + 48, s); turn(g, hx + shiver(3) * 3, hy + shiver(4) * 3, PI / 2 + 0.85 * s, k || 1.22, k || 1.22, function () { g.drawImage(c, -64, -64); });
    }
    function scarfOf(g, x, y, s) { K.scarf(g, x - 8, y, X.t * (1 + 2 * M.abs(s)), 110); }
    // shoulders and back, painted; its shoulder at x, y. d: 1 he looks to the left, -1 to the right
    function bulk(g, who, x, y, h, a, d) { box(g, who === 'p' ? WOOD : INK, d > 0 ? x + 34 : -60, y + 150, d > 0 ? 200 : x + 26, h); turn(g, x, y, a, d * 1.12, 1.12, function () { g.drawImage(pic(A.mass(who, K.v3()), who), -44, -46); }); }
    // him who hits: only his head and the shoulder behind it, and all of it comes along
    function striker(g, h, x, y, a) {
      var c = pic(A.above(by, 0, K.v3()), by); bulk(g, by, x + 6, y + 58, h, a * 0.6, -1); if (by === 'r') { g.save(); g.translate(x - 34, y + 40); g.scale(-1, 1); K.scarf(g, 0, 0, X.t * 2, 90); g.restore(); } turn(g, x + shiver(7) * 3, y + shiver(8) * 3, a, -1.18, 1.18, function () { g.drawImage(c, -38, -40); });
    }
    // FIST. From far behind his shoulder, through the face, and further
    function fist(g, h) {
      var y = M.round(h * 0.4), u = arm; page(g, h, M.round(h * 0.8)); if (SK && !(TT.f > 0 && TT.big)) { g.save(); g.translate(0, 0); SK.under(TT, g, M.round(h * 0.84), X.hits); g.restore(); } else if (!SK) { S.strip(g, 'ground', 90, M.round(h * 0.84)); box(g, INK, -14, h * 0.84, 208, h * 0.2 + 14); }
      flip(g, function () {
        if (TT.f > 0) S.spark(g, 96, y + 4, 104, X.hits % 3); victim(g, h, 118, y, snap); striker(g, h, mix(-10, 26, u), y - 46 + 16 * u, 0.24 * u - 0.12);
        var fx = u < 0 ? mix(8, -34, -u) : mix(8, (thing ? 50 : 82) + 16 * back, u), fy = u < 0 ? mix(y + 34, y - 40, -u) : mix(y + 34, y + 6, u), sx = mix(-34, 6, M.max(0, u)), sy = y + 62, ex = (sx + fx) / 2 - 16 * (1 - M.abs(u)), ey = (sy + fy) / 2 + 34 * (1 - M.max(0, u)), i;
        two(g, mine, rim, sx, sy, 26, ex, ey, 19, fx - 10, fy, 13); turn(g, fx, fy, thing ? mix(-1.1, 0.35, clamp(u, 0, 1)) : 0, 1.25, 1.25, function () { if (thing) thing(g); var q = A.own(A.hand(by, 1, K.v3()), 'r').get(0); if (!thing) { edge(g, rim, [-20, -17, 8, -21, 22, -10, 21, 13, 4, 21, -20, 16], 5); poly(g, mine, [-20, -17, 8, -21, 22, -10, 21, 13, 4, 21, -20, 16]); for (var j = 0; j < 4; j++) { U.bar(g, by === 'p' ? INK : G2, 9, -13 + j * 8, 21 - j, -10 + j * 7, 2); } if (X.hits) for (j = 0; j < M.min(12, X.hits * 2); j++) box(g, j % 3 ? DARK : RED, 2 + noise(j) * 18, -16 + noise(j + 5) * 32, 4, 2); } else { g.scale(-0.62, 0.62); g.drawImage(q, -40, -32); } });
        if (last && u > 0.2) for (i = 0; i < 11; i++) U.bar(g, i % 3 ? INK : WHITE, -14, fy - 34 + i * 7, fx - 20 - 14 * noise(i), fy - 24 + i * 5, 3); U.fx(g);
      }); K.breaths(g, INK);
    }
    // BOOT. He lies there already
    function boot(g, h) {
      var y = M.round(h * 0.66), x = 60, u = arm, by0 = mix(-150, 0, M.max(0, u)) + (u < 0 ? 0 : 0), fy = y - 30 + by0, i, c; page(g, h, y);
      flip(g, function () {
        if (SK) SK.under(TT, g, y, X.hits); else { box(g, INK, -30, y, 260, h); S.strip(g, 'ground', 90, y - 2); K.S && 0; TT.cracks(g, x, y + 11, TT.k, 0.42, G2, 3, 1.5); } K.splats(g); if (TT.f > 0) S.spark(g, x, y - 8, 96, X.hits % 3);
        // the back, the arm that still tries to get under him
        two(g, his, hrim, 88, y - 14, 15, 200, y - 24 - 6 * snap, 26); limb(g, on === 'p' ? WOOD3 : G1, 96, y - 26, 2, 190, y - 44, 3); two(g, his, hrim, 104, y - 8, 9, 66 - 30 * snap, y + 20, 7); c = pic(A.head(on, 0.12 + 0.5 * M.max(0, snap), on === 'p' ? 0 : brk(), K.v3()), on); turn(g, x + 4, y - 19 - 30 * M.max(0, snap), 0, 1 + 0.16 * white, 1 - 0.24 * white, function () { g.drawImage(c, -64, -60 + 12 * white); });
        // the leg, as long as the picture is high; the coat flies up behind it
        two(g, mine, rim, 176, -30 + by0 * 0.2, 46, 112 + 20 * (1 - u), mix(-40, y - 150, M.max(0, u)), 30, x + 16, fy - 16, 17); for (i = 0; i < 4; i++) U.bar(g, by === 'p' ? WOOD3 : G2, x + 6 + i, fy - 40 + i * 8, x + 28 + i, fy - 44 + i * 8, 2.4);
        c = [x + 34, fy - 26, x + 38, fy + 2, x - 30, fy + 4, x - 40, fy - 4, x - 34, fy - 14, x - 2, fy - 28]; edge(g, rim, c, 6); poly(g, INK, c); poly(g, by === 'p' ? WOOD2 : G2, [x - 36, fy - 6, x + 36, fy - 6, x + 38, fy + 2, x - 30, fy + 4]); for (i = 0; i < 7; i++) box(g, INK, x - 30 + i * 10, fy - 3, 3, 7);
        if (last && u > 0.1 && u < 1) for (i = 0; i < 9; i++) U.bar(g, i % 3 ? INK : WHITE, x - 36 + i * 9, fy - 200, x - 36 + i * 9, fy - 40 - 30 * noise(i), 3); U.fx(g);
      });
    }
    // OVER. He lies on it, you stand over him, and what lies about in the room comes down from as high as the picture goes
    function down(g, h) {
      var y = M.round(h * 0.66), x = 60, u = arm, p = M.max(0, u), i, c, sx = 134 - 14 * p, sy = y - 112 - 4 * p, a = u < 0 ? mix(-0.5, -1.05, -u) : mix(-0.5, 1.35, u), fx = sx + 8 - 88 * M.sin(a + 0.35) * (0.35 + 0.65 * p), fy = sy - 84 * M.cos(a) + (u > 0 ? 6 * u : 0), ex, ey; page(g, h, y); if (u > 0.9) { fx = 88; fy = y - 58; } ex = (sx + fx) / 2 + 26 - 8 * p; ey = (sy + fy) / 2 - 12 + 20 * p;
      flip(g, function () {
        if (SK) SK.under(TT, g, y, X.hits); else { box(g, INK, -30, y, 260, h); S.strip(g, 'ground', 90, y - 2); TT.cracks(g, x, y + 11, TT.k, 0.42, G2, 3, 1.5); } K.splats(g); if (TT.f > 0) S.spark(g, x, y - 8, 96, X.hits % 3);
        two(g, his, hrim, 88, y - 14, 15, 206, y - 22 - 6 * snap, 26); two(g, his, hrim, 108, y - 8, 9, 72 - 26 * snap, y + 20, 7, 56 - 30 * snap, y + 24, 5);
        bulk(g, by, sx + 34, sy + 26, h, -0.28 * p + 0.14 * M.max(0, -u), 1); if (by === 'r') scarfOf(g, sx + 16, sy + 18, 1); c = pic(A.above(by, 0, K.v3()), by); turn(g, sx + 4 - 22 * p + shiver(7) * 3, sy - 26 + 14 * p + shiver(8) * 3, -0.34 * p + 0.2 * M.max(0, -u), 1.18, 1.18, function () { g.drawImage(c, -38, -40); });
        c = pic(A.head(on, 0.1 + 0.3 * M.max(0, snap), on === 'p' ? 0 : brk(), K.v3()), on); turn(g, x + 4, y - 19 - 18 * M.max(0, snap), 0, 1 + 0.18 * white, 1 - 0.28 * white, function () { g.drawImage(c, -64, -60 + 12 * white); });
        c = A.own(A.hand(by, 1, K.v3()), 'r').get(0); two(g, mine, rim, sx + 34, sy + 40, 20, 140, y - 66, 14, 108, y - 34, 9); turn(g, 102, y - 34, 0.1, 0.95, 0.95, function () { g.drawImage(c, -40, -30); });
        two(g, mine, rim, sx + 16, sy + 12, 23, ex, ey, 17, fx + 6, fy, 11); turn(g, fx, fy, mix(1.0, -1.0, (u + 1) / 2) * (thing ? 1 : 0.5), -1.3, 1.3, function () { if (thing) thing(g); g.scale(-0.66, 0.66); g.drawImage(c, -40, -32); });
        if (last && u > 0.1 && u < 1) for (i = 0; i < 9; i++) U.bar(g, i % 3 ? INK : WHITE, fx + 10 + i * 7, fy - 150 + i * 9, fx - 20 + i * 7, fy - 30 - 20 * noise(i), 3); U.fx(g);
      }); K.breaths(g, INK);
    }
    // KNEE. Both hands behind his head, and the knee comes up to meet it
    function knee(g, h) {
      var y = M.round(h * 0.44), u = arm, i, c, hx = 92, hy = y + 26 * M.max(0, u) - 46 * M.max(0, snap), kx = 84, ky = mix(h * 0.92, hy + 34, M.max(0, u)), yh = hy, ya = y; hy += slide * h; y += slide * h; page(g, h, M.round(h * 0.84)); if (SK && !(TT.f > 0 && TT.big)) SK.under(TT, g, M.round(h * 0.84), X.hits); else if (!SK) box(g, INK, -14, h * 0.84, 208, h);
      flip(g, function () {
        if (TT.f > 0) S.spark(g, kx + 8, ky - 14, 104, X.hits % 3); two(g, his, hrim, hx + 26, hy + 4, 22, 160, y + 12, 34); bulk(g, on, 136, y + 18, h, 0.12, 1); if (on === 'r') scarfOf(g, 126, y + 2, snap);
        y = ya; striker(g, h, mix(24, 34, u), y - 74 - 8 * u, 0.5); c = pic(A.head(on, 0.15 + 0.85 * M.max(0, snap), on === 'p' ? 0 : brk(), K.v3()), on);
        two(g, mine, rim, -26, h * 0.86, 44, kx, ky, 25, kx - 20 + 10 * u, h + 50, 19); for (i = 0; i < 4; i++) U.bar(g, i % 2 ? by === 'p' ? WOOD3 : G3 : by === 'p' ? INK : G1, kx - 16 + i * 7, ky - 19 + i * 3, kx - 4 + i * 8, ky - 4 + i * 5, 3); turn(g, hx, hy, 0, 1.2, 1.2, function () { g.drawImage(c, -64, -64); }); hy = yh;
        for (i = 0; i < 2; i++) { two(g, mine, rim, 0, y - 20, 18, 44 + i * 24, hy - 66 + i * 12, 14, hx + 14 + i * 14, hy - 26, 9); turn(g, hx + 18 + i * 16, hy - 26 + i * 6, -0.2, -0.9, 0.9, function () { g.drawImage(A.own(A.hand(by, 1, K.v3()), 'r').get(0), -40, -28); }); } U.fx(g);
      }); K.breaths(g, INK);
    }
    // THE WALL. What the others are beaten down on stands upright here, and his face goes into it from the side
    function ram(g, h) {
      var y = M.round(h * 0.4), u = arm, x = u < 0 ? mix(96, 116, -u) : mix(96, 58, u), c, i, y0 = y; page(g, h, h + 40);
      flip(g, function () {
        g.save(); g.scale(-1, 1); g.translate(-180, 0); g.translate(32, y - 62); g.rotate(PI / 2); if (SK) SK.under(TT, g, 0, X.hits); else { box(g, INK, -200, 0, 700, 90); TT.cracks(g, 58, 11, TT.k, 0.42, G2, 3, 1.5); } if (TT.f > 0) S.spark(g, 62, -6, 100, X.hits % 3); g.restore();
        y += slide * h * 0.7; g.save(); g.scale(-1, 1); g.translate(-180, 0); if (on === 'r') scarfOf(g, x + 30, y + 58, 1); two(g, his, hrim, x + 10, y + 30, 21, x + 34, y + 84, 32); bulk(g, on, x + 14, y + 92, h, -0.16 * M.max(0, u), 1); c = pic(A.head(on, 0.08, on === 'p' ? 0 : brk(), K.v3()), on);
        turn(g, x + shiver(3) * 3, y, PI / 2 + 0.3 * M.max(0, -u), 1.22, 1.22 * (1 - 0.2 * white), function () { g.drawImage(c, -64, -64 + 20 * white); });
        y = y0; if (slide > 0) x += 30 * slide; c = pic(A.above(by, 0, K.v3()), by); bulk(g, by, x + 62, y - 6, h, -0.12 * u, 1); turn(g, x + 50 + shiver(5) * 3, y - 52, -0.2 * u, 1.18, 1.18, function () { g.drawImage(c, -38, -40); }); two(g, mine, rim, x + 84, y + 26, 21, x + 66, y + 50, 16, x + 38, y + 6, 10);
        c = A.own(A.hand(by, 1, K.v3()), 'r').get(0); turn(g, x + 30, y - 2, 0.9, 1.1, 1.1, function () { g.drawImage(c, -40, -30); }); if (last && u > 0.1 && u < 1) for (i = 0; i < 9; i++) U.bar(g, i % 3 ? INK : WHITE, x + 60, y - 50 + i * 11, x + 190, y - 50 + i * 11, 3); U.fx(g); g.restore();
      }); K.breaths(g, INK);
    }
    // BROW. Nothing in his hands: he throws his own face into yours
    function brow(g, h) {
      var y = M.round(h * 0.42), u = arm; page(g, h, M.round(h * 0.86)); if (!(TT.f > 0 && TT.big)) K.focus(g, INK, 92, y, 120, 15, 0.03);
      flip(g, function () { var c = pic(A.head(by, 0.05, 0, K.v3()), by), x = mix(-8, 62, u) + (u < 0 ? 26 * u : 0), yy = y - 4 - 26 * M.max(0, -u); if (TT.f > 0) S.spark(g, 92, y, 120, X.hits % 3); victim(g, h, 128, y + 6, snap, 1.35); two(g, mine, rim, x - 22, yy + 34, 26, x - 44, yy + 100, 40); bulk(g, by, x - 16, yy + 92, h, 0.1 * u, -1); if (by === 'r') scarfOf(g, x - 60, yy + 54, 1); turn(g, x, yy, -PI / 2 + (u > 0 ? 0.6 * u : 0.5 * u), -1.4, 1.4, function () { g.drawImage(c, -64, -64); }); two(g, mine, rim, x - 30, yy + 112, 24, 104, y + 78, 15); turn(g, 108, y + 74, 0.2, -1.2, 1.2, function () { g.drawImage(A.own(A.hand(by, 1, K.v3()), 'r').get(0), -40, -32); }); U.fx(g); }); K.breaths(g, INK);
    }
    // BLADE. One line, and the picture itself comes apart along it
    function blade(g, h) {
      var y = M.round(h * 0.42), s = last, a = s * 0.62, c = M.cos(a), d = M.sin(a), i, n = K.v3(), L = 260, w = 15 * (1 - cutK) + 3;
      function body(dx) { g.save(); g.translate(c * dx, d * dx); if (split > 0) { S.page(g, X.hits % 2 ? 'pit' : 'noon'); if (X.hits % 2) { g.fillStyle = hex[RED]; g.fillRect(-60, -60, 320, h + 120); } } else page(g, h, M.round(h * 0.86)); flip(g, function () { victim(g, h, 104, y - 8, snap, 1.5); }); g.restore(); }
      if (split <= 0) { body(0); flip(g, function () { striker(g, h, -14 + 20 * arm, y - 40, 0.1); }); U.fx(g); return; }
      for (i = 0; i < 2; i++) { g.save(); g.beginPath(); g.moveTo(90 - c * L, y - d * L); g.lineTo(90 + c * L, y + d * L); g.lineTo(90 + c * L - d * (i ? -500 : 500), y + d * L + c * (i ? -500 : 500)); g.lineTo(90 - c * L - d * (i ? -500 : 500), y - d * L + c * (i ? -500 : 500)); g.clip(); body((i ? -1 : 1) * split * 15); g.restore(); }
      i = L * M.min(1, half); poly(g, INK, [90 - c * L, y - d * L, 90 - d * (w + 4), y + c * (w + 4), 90 - c * L + c * 2 * i, y - d * L + d * 2 * i, 90 + d * (w + 4), y - c * (w + 4)]); poly(g, WHITE, [90 - c * L, y - d * L, 90 - d * w, y + c * w, 90 - c * L + c * 2 * i, y - d * L + d * 2 * i, 90 + d * w, y - c * w]);
      if (cutK > 0) for (i = 0; i < 26; i++) { n = (noise(i + X.hits * 7) - 0.5) * 2; L = 16 + 70 * noise(i * 3) * out(cutK); poly(g, i % 3 ? RED : DARK, [90 + c * n * 80 - d * 2, y + d * n * 80 + c * 2, 90 + c * n * 80 + d * L * (i % 2 ? 1 : -0.6) + c * 16, y + d * n * 80 - c * L * (i % 2 ? 1 : -0.6) + 26 * cutK * cutK, 90 + c * (n * 80 + 6), y + d * (n * 80 + 6)]); } U.fx(g);
    }
    // the eye goes closer with every blow, and is thrown aside by it
    function eye(fn, ex, ey) { return function (g, h) { var q = by === 'r' ? 180 - ex : ex, z = 1.04 + 0.05 * M.min(5, near) + 0.1 * jolt; g.translate(q, h * ey); g.rotate((near % 2 ? -1 : 1) * (0.02 * M.min(3, near) + 0.05 * jolt)); g.scale(z, z); g.translate(-q, -h * ey); fn(g, h); }; }
    X.pic.fist = eye(fist, 92, 0.42); X.pic.boot = eye(boot, 62, 0.62); X.pic.over = eye(down, 62, 0.62); X.pic.knee = eye(knee, 90, 0.46); X.pic.brow = eye(brow, 92, 0.42); X.pic.blade = blade; X.pic.ram = eye(ram, 140, 0.4);

    // ONE of them. sec from one to the next, w how heavy
    X.strike = function* (kind, sec, w) {
      var b = w > 0.8, up = near || !quick ? sec * 0.42 : 0, dn = near || !quick ? M.min(0.05, sec * 0.3) : 0.034, rest = M.max(0.02, sec - up - dn), a0 = arm, s0 = snap, x, y, low = kind === 'boot' || kind === 'over', big = low ? -1 : 1; last = 0; slide = 0; X.dark();
      X.show(kind);
      if (kind === 'blade') { split = 0; half = 0; cutK = 0; last = X.hits % 2 ? -1 : 1; if (sec > 0.3 && !quick) yield* U.run(0.07, function (u, dt) { arm = u; snap = -0.15 * u; X.calm(dt); }); K0.sfx('whoosh_s', 0.7, 1); split = 0.15; yield* U.run(0.034, function (u) { half = u; }); half = 1; X.land(w, b, 'fist'); K0.sfx('cut_big', 0.8 + 0.2 * noise(X.hits), 1); st.kit.hold(b ? 0.12 : 0.06); yield* U.run(0.017); X.dark(); yield* U.run(M.max(0.1, sec - 0.12), function (u) { split = 0.15 + 0.85 * out(u); cutK = 0.02 + 0.98 * u; snap = 0.5 * out(M.min(1, u * 2)); }); return; }
      if (up > 0.12) { X.growl(b ? 0.9 : 0.5, 0.9, up - 0.04); } yield* U.run(up, function (u, dt) { X.calm(dt); arm = mix(a0, -1, out(u)); snap = mix(s0, low ? 0.3 : -0.08, u); white = 0; X.angry(sec > 0.3 ? u * 0.8 : 0.2); });
      X.angry(0); last = 1; K0.sfx('whoosh_f', 0.65, 0.7); yield* U.run(dn, function (u) { arm = u * u; }); arm = 1; snap = low ? 0 : 0.35; white = 1; X.land(w, b, kind === 'over' ? 'boot' : kind); near++; jolt = 0.4 + 0.6 * w; if (thing && (kind === 'fist' || kind === 'over')) K0.sfx(o.thing === 'bone' ? 'h_crack' : o.thing === 'gavel' || o.thing === 'stick' ? 'slam' : 'clank', 0.55, 0.9);
      x = low ? 58 : kind === 'ram' ? 36 : 92; y = low ? X.H * 0.66 - 8 : X.H * 0.42; U.pop(x, y, 40 + 50 * w, RED); U.spill(x + 6, y, b ? 22 : 9, RED, big < 0 ? -PI / 2 : -0.3, 230 + 150 * w); U.spill(x + 6, y - 14, b ? 14 : 6, on === 'r' ? WHITE : INK, big < 0 ? -PI * 0.6 : -0.7, 280 + 130 * w); if (low) U.spill(x, y, b ? 16 : 7, INK, -PI / 2, 260);
      yield* U.run(0.017); st.kit.hold(b ? 0.15 : sec > 0.25 ? 0.08 : 0.03); yield* U.run(0.017); X.dark(); if (sec > 0.16) yield* U.run(0.017);
      yield* U.run(rest, function (u, dt) { X.calm(dt); jolt *= 0.86; back = out(u); snap = low ? 0.1 * M.sin(PI * u) : 0.35 + 0.65 * out(M.min(1, u * 2)); white = 1 - u; if (low) arm = 1 - 0.1 * u; }); back = 0;
    };
    // the LAST one: all of him goes into it, what they are on gives way, and he lets go
    X.finish = function* (kind) {
      yield* X.strike(kind, 0.85, 1); st.kit.hold(0.12); if (X.ruin) yield* X.ruin(0.3); var low = kind === 'boot' || kind === 'over', a0 = arm; K0.sfx('h_breath', 0.7, 1.3, { left: 0 });
      if (!low) K0.sfx('h_drag', 0.8, 0.8, { sec: 0.4 }); yield* U.run(0.6, function (u, dt) { X.calm(dt); if (low) arm = a0 - 0.12 * M.max(0, u - 0.4); else { arm = a0 - 0.2 * u; slide = u * u; } }); K0.sfx('h_land', 0.7, 0.8); yield* U.run(0.12);
    };
    X.wait = function* (sec) { K0.sfx('h_breath', 0.75, 1.2, { left: 0 }); X.growl(0.5, 0.8); yield* U.run(sec, function (u, dt) { X.calm(dt); arm += (-0.55 - arm) * 0.08; X.angry(0.2 + 0.6 * u); }); X.angry(0); };
    var K0 = { sfx: st.kit.sfx };
    X.at = function (now) { quick = !!now; near = 0; arm = -0.4; snap = 0; };
  };

  // The beating of a room whose way is not the pavement. Every step: [way, how many, seconds from one to the next: at first, at last]
  B.scene = function (w, n, slow) {
    var alt = { ram: 'knee', boot: 'near', over: 'near', knee: 'brow' }[w], l;
    if (slow) { l = [[w, 1, 0.9, 0.9], ['wait', 0.55]]; if (n > 3) l.push([w, M.min(3, n - 2), 0.6, 0.7]); if (n > 6) l.push(['wait', 0.4], [w, n - 5, 0.55, 0.4]); else if (n > 5) l.push([w, n - 5, 0.55, 0.5]); if (n > 1) l.push(['wait', 0.6], ['last', 1]); return n > 3 ? l : [[w, n - 1, 0.8, 0.8], ['wait', 0.55], ['last', 1]]; }
    if (n < 4) return n > 1 ? [[w, n - 1, 0.5, 0.42], ['last', 1]] : [['last', 1]];
    if (n < 8) return [[w, 2, 0.5, 0.42], [w, n - 3, 0.2, 0.15], ['wait', 0.25], ['last', 1]];
    if (n < 20) return [[w, 2, 0.5, 0.42], [w, 3, 0.21, 0.15], [alt, 2, 0.46, 0.42], [w, n - 8, 0.2, 0.13], ['wait', 0.25], ['last', 1]];
    return [[w, 2, 0.5, 0.42], [w, 5, 0.21, 0.14], [alt, 3, 0.46, 0.32], [w, M.floor((n - 14) * 0.6), 0.2, 0.11], ['hate', 0.5], [alt, 1, 0.55, 0.55], [w, M.ceil((n - 14) * 0.4), 0.17, 0.1], ['wait', 0.4], [w, 2, 0.5, 0.55], ['last', 1]];
  };

  // ---------------------------------------------------------------- in every fight
  B.fury = function (sc) { var p = B.past(), F = sc && sc.F; if (F && (!F.room || F.room === 'hunt')) return 1; return clamp((p.break + 0.8 * p.betray - 0.8 * p.letup) / 4, 0, 1); };
  var WAYS = { S: ['blade'], G: ['fist', 'brow', 'fist', 'knee'], F: ['knee', 'boot', 'brow'] }, seen = 0, soft = 0;
  // where there are more than two: what goes over into what. The last one is the heaviest
  var MORE = { blade: [['blade', 'blade', 'boot'], ['blade', 'fist', 'fist', 'brow'], ['blade', 'knee', 'boot']], over: [['over', 'over', 'over']], ram: [['ram', 'ram', 'knee']], fist: [['fist', 'fist', 'fist', 'fist', 'brow'], ['fist', 'fist', 'knee'], ['brow', 'fist', 'fist']], brow: [['brow', 'brow', 'fist'], ['fist', 'fist', 'brow']], knee: [['knee', 'knee', 'fist', 'boot'], ['knee', 'fist', 'knee']], boot: [['knee', 'boot', 'boot'], ['fist', 'boot', 'boot', 'boot']] };
  // which picture, how many blows, how far apart: [[kind, sec, w], ...]
  B.score = function (o, f, n) {
    var l = [], w = WAYS[o.k] || WAYS.G, a = w[n % w.length], h = o.heavy > 0.7, c = !o.full ? f > 0.4 ? 2 : 1 : 1 + M.floor(f * (h ? 3.6 : 2.6) + 0.001), i, q;
    if (c > 2) { q = MORE[a] || MORE.fist; q = q[n % q.length]; }
    for (i = 0; i < c - 1; i++) l.push([q ? q[i % q.length] : a, i ? 0.2 - 0.015 * i : 0.26, 0.45 + 0.1 * i]); l.push([q ? q[q.length - 1] : a, c > 1 ? 0.38 : 0.36, h || c > 1 ? 0.95 : 0.7]); return l;
  };
  B.cut = function* (S, sc, o) {
    var st = S.st, f, l, X, i, q, own, was; if (!st || !st.beat || !st.beat.pen || st.wild || !R.HuntSheets || S.name === 'f_cruel') return; f = B.fury(sc); if (!f && (o.heavy || 0) < 0.7 && soft++ % 2) return;      // a quiet night: not every one of them
    own = OF[id(S)]; q = sc.closeUps || (sc.closeUps = {}); o.full = !q[o.by] || !!(sc.F && sc.F.over); q[o.by] = 1; l = B.score(o, f, seen++); X = B.make(st, { by: o.by, skin: B.rooms && B.rooms[id(S)] ? B.rooms[id(S)]() : null, thing: o.by === 'r' && id(S) === 'kiln' ? 'hammer' : null }); X.step = 0.55 / l.length; was = st.still; st.still = true; X.at(true);
    try { for (i = 0; i < l.length; i++) yield* X.strike(l[i][0], l[i][1], l[i][2]); } finally { st.still = was; st.beat.pen.gone(); }
  };
  // Runs a choreography, and puts a close picture into it in the moment in which its blow has landed. sc.near: what to show, set by whoever knows that it landed
  B.weave = function* (S, sc, it) { var r, q; sc.near = null; try { for (;;) { r = it.next(); q = sc.near; sc.near = null; if (q) yield* B.cut(S, sc, q); if (r.done) return r.value; yield r.value; } } finally { sc.near = null; if (it.return) it.return(); } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
