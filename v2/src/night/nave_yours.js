// SHOW ME MY RIVAL 2.0 - the Nave: what you win there, the blows that meet, and the three that put him out of his own gate. See classic.js (R.Classic.add).
// He is long and proud and fights standing up. You are small, and the church is on your side: pews, piers, chains, the runner, his scarf, his shadow.
// A blow in here is ground: every move carries him to dest() and leaves the two of them near where the next one starts.
(function (R) {
  'use strict';
  var PI = Math.PI, P7 = R.Pal.R7, INK = P7.night[0], DOOR = 360, BONE = 23;
  function sgn(v) { return v < 0 ? -1 : 1; }
  function rad(d, a) { return d > 0 ? a : PI - a; }                    // an angle seen from the one who looks along d
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function px(i) { return 30 + i * 72; }
  function pier(x) { return cl(Math.round((x - 30) / 72), 0, 4); }
  function R1(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); }

  // Things a move draws itself: S.nave.back / .front are lists of f(g, ox, fy, t). What is on the lists is gone when the move is over
  function add(cell, id, who, flags, fn) {
    R.Classic.add('n_nave', cell, id, who, flags, function* (c, A, L, d, S) {
      var st = S.st, k = S.kit, P = S.P, V = S.V, q = S.nave = { back: [], front: [], hook: null }, b0 = st.behind, f0 = st.front, e0 = st.each, ok = false;
      c.W = A; c.L = L; c.d = d; st.reach = { far: 7, was: [] }; c.pow = Math.min(c.pow, 1.18); c.nopeak = true; k.col(c.won === 'r' ? 19 : BONE); st.top = A === P ? 'p' : 'r';
      st.behind = function (g, ox, fy) { for (var i = 0; i < q.back.length; i++) q.back[i](g, ox, fy, st.clock); }; st.front = function (g, ox, fy) { for (var i = 0; i < q.front.length; i++) q.front[i](g, ox, fy, st.clock); };
      st.each = function (dt) { if (q.hook) q.hook(dt); };
      try { yield* fn(c, A, L, d, S); ok = true; } finally {
        st.reach = null; st.behind = b0 || null; st.front = f0 || null; st.each = e0 || null; q.back.length = q.front.length = 0; q.hook = null; P.free = V.free = false; P.hidden = V.hidden = false; P.sink = V.sink = false; P.trail = V.trail = 0; P.tint = V.tint = 0; k.ts(1); k.dark(0); k.black(0); if (P.y > 0) P.y = 0; if (V.y > 0) V.y = 0;
        if (!S.finish || !ok) { k.cam.hold = null; k.cam.zf = 0; k.cam.fast = 6; }
      }
    });
  }
  // Where he has to be when it is over: the pair settles around the new ground (night_fight.js, blow)
  function dest(c, S, L, d) { var n = typeof c.o.push === 'number' ? Math.abs(c.o.push) : 1, a = S.st.anchor === null ? (S.P.x + S.V.x) / 2 : S.st.anchor, x = cl(a + d * n * 34, 50, 330) + d * 38; if (d * (x - L.x) < 34) x = L.x + d * Math.max(34, n * 34); return cl(x, 4, 338); }
  function near(S, z, x) { var m = S.kit.cam; m.zf = z; m.hold = x === undefined ? null : x; m.fast = 9; }
  // CUT: the camera is there at once
  function jump(S, z, x) { var m = S.kit.cam; S.P.free = S.V.free = true; m.zf = z; m.zt = cl(1 + (z - 1) * 1.5, 1, 2); m.hold = m.foc = x; m.look = 0; m.fast = 9; }
  function loose(S, z) { var m = S.kit.cam; S.P.free = S.V.free = false; m.hold = null; m.zf = z || 0; m.fast = 9; }
  function floorOf(a, k) { k.halt(a); a.y = 0; a.airborne = false; a.land = ''; }
  function stone(S, x, y, n, d) { S.st.fx.burst('shard', x, y, n, { dir: d > 0 ? -0.5 : PI + 0.5, spread: 1.6, speed: 1.6, colors: [5, 6, 7, 8] }); }
  function smash(S, i, lv, d) { var k = S.kit, o = S.o; o.smashD = d; o.broken[i] = Math.min(2, Math.max(lv, o.broken[i])); stone(S, px(i) + d * 6, -30, lv > 1 ? 26 : 12, d); k.sfx('guard_break', 0.55); k.sfx('stone', lv > 1 ? 0.6 : 0.9, 0.9); k.shake(lv > 1 ? 5 : 3); }
  function rip(S, a, b) { var t = S.o.torn, i; if (Math.abs(a - b) < 6) return; for (i = 0; i < t.length && t[i]; i += 2); if (i >= t.length) { for (i = 0; i < t.length - 2; i++) t[i] = t[i + 2]; i = t.length - 2; } t[i] = a; t[i + 1] = b; }
  // steel on steel, where they touch
  function clang(S, x, y, v, up) { var k = S.kit; if (v > 0.35) R.Art.fx7.clash(x, y, Math.min(1.3, v), sgn(S.V.x - S.P.x), false, BONE, S.st); k.spark(x, y, 5 + v * 12 | 0, up === undefined ? -PI / 2 : up, up === undefined ? 5 : 1.6, 200 + 90 * v, 23, 22); if (v > 0.7) k.ring(x, y, 10 + 16 * v, 1, 0.16, 23, 3); k.hold(0.02 + 0.045 * v); k.shake(0.8 + 2 * v); k.punch(0.06 * v); }
  // The blow that counts. It takes over from the stage's own fall, so that he falls in another way each time
  function land(c, S, d) { var k = S.kit, L = c.L; k.blow(c, 'skid', 2, 0, d); k.halt(L); L.land = ''; L.getup = false; L.skid = 0; if (!c.won || c.won === 'p') k.hit.lamp(L.x, L.y - 26, c.pow); return d; }
  // on his heels, on his back, on his knees: down the runner, and the runner gives
  function* drag(S, a, to, t, ease, low) { var k = S.kit, x0 = a.x, n = Math.max(3, Math.round(t / 0.05)), d = sgn(to - x0), i; k.go(a, to, t, ease || k.eOut); a.skid = t; for (i = 0; i < n; i++) { k.spark(a.x - d * 4, -1, 3, d > 0 ? PI + 0.6 : -0.6, 0.7, 190, 23, 21); if (i % 2 === 0) { k.puff(a.x, d * 40, !low); k.sfx('step', 0.6 + i * 0.03, 0.35); } yield t / n; } rip(S, x0, a.x); }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 34 + 30 * v, 0.22, 0.32, 11, 4); k.scar(x - 14, 28, 1); k.puff(x - 12, -80, true); k.puff(x + 12, 80, true); k.shake(2 + 3 * v); k.kick(0, 4 + 4 * v); k.sfx('land', 0.6, 1); k.hit.slabs(x, 1, v); }
  // up to him again at a run, slower than what makes the place smear (hit7.js: 300 a second)
  function come(S, A, x) { var t = Math.max(0.2, Math.abs(x - A.x) / 285); A.trail = 0; A.land = ''; S.kit.play(A, 'sprint'); S.kit.go(A, x, t, S.kit.eLin); }
  // a line that hangs between two points; slack 0 is tight
  function rope(g, x0, y0, x1, y1, slack, w, col, t) { var n = Math.max(6, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 2)), i, u, s; for (i = 0; i <= n; i++) { u = i / n; s = Math.sin(u * PI); R1(g, col[(i >> 2) % col.length], x0 + (x1 - x0) * u - w / 2, y0 + (y1 - y0) * u + s * slack + Math.sin(u * 9 - t * 30) * s * Math.min(3, 0.6 + slack * 0.12) - w / 2, w + 1, w); } }
  var RED = [P7.cloth[4], P7.cloth[3], P7.cloth[4], P7.cloth[2]], IRON = [P7.bone[3], INK];
  // the wheel of candles that hangs in the dark over the nave. half: 0 the far rim, 1 the near one; a: its tilt
  function wheel(g, x, y, r, a, half, t, lit) {
    var i, u, w, z, X, Y, n, s = Math.sin(a), c = Math.cos(a); for (i = 0; i < 48; i++) { u = i / 48 * PI * 2; z = Math.sin(u); if ((z > 0 ? 1 : 0) !== half) continue; w = Math.cos(u) * r; X = x + w * c; Y = y + z * r * 0.24 + w * s; R1(g, INK, X - 2, Y - 2, 4, 5); R1(g, z > 0 ? P7.bone[4] : P7.steel[1], X - 1, Y - 1, 3, 2);
      if (i % 6 === 0) { R1(g, P7.bone[4], X - 1, Y - 7, 2, 5); if (lit) { n = 4 + Math.floor(R.Grit.h(i, Math.floor(t * 12), 3) * 5); R1(g, P7.gold[5], X - 1, Y - 7 - n, 2, n); R1(g, P7.gold[3], X - 2, Y - 9, 4, 2); } } }
  }
  // a wave that runs through the runner, at x, h high. The cloth lifts off the stone: bone hem over ink
  function wave(g, ox, fy, x, w, h) { var i, y, v; for (i = -w; i <= w; i += 2) { v = Math.cos(i / w * PI / 2); y = h * v * v; R1(g, INK, x - ox + i, fy + 9 - y, 2, y + 20); R1(g, P7.bone[5], x - ox + i, fy + 7 - y, 2, 3); if (v > 0.2) R1(g, P7.steel[1], x - ox + i, fy + 11 - y, 2, 2); if ((i >> 1) % 5 === 0) R1(g, P7.steel[2], x - ox + i, fy + 13 - y, 1, y * 0.6 + 4); R1(g, P7.bone[3], x - ox + i, fy + 27 - y * 0.4, 2, 2); } }

  // ================================================================ STRIKE against his FEINT

  // Out over his point and on to the pews before the picture; along their backs beside him while he cuts at your feet; and back in from above
  add('S', 'pewrun', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x0 = A.x, to = dest(c, S, L, d), n, s, h = 34, run;
    near(S, 1.15); k.play(A, 'tell_S', 0.12, 0, 3); k.play(L, 'tell_F', 0.14, 0, 2); yield 0.14; k.cut(L, 'thrust', 0.14); k.go(L, A.x + d * 40, 0.16, k.eIn); yield 0.08;
    k.play(A, 'leap', 0.09); A.trail = 0.4; k.sfx('leap', 1.2); k.hop(A, x0 + d * 10, 34, 0.26, h); yield 0.1; k.line(L.x - d * 20, -25, x0 - d * 26, -25, 3, 0.16); k.sfx('whoosh_f', 0.7); yield 0.16;      // he runs his point into the place where you were
    A.airborne = false; k.sfx('step', 1.5); k.play(A, 'sprint'); k.puff(A.x, 0, false, h); near(S, 1.05); run = (to - d * 34 - L.x);
    for (n = 0; n < 3; n++) {                    // he goes backwards and mows; you hop
      s = run * (n === 2 ? 0.2 : 0.3); k.cut(L, n & 1 ? 'slash2' : 'strike', 0.13); L.flip = d > 0; k.go(L, L.x + s, 0.19, k.eIO); L.skid = 0.2; k.go(A, L.x + s - d * 48, 0.19, k.eLin); yield 0.1; k.play(A, 'air', 0.1, 0, 1); k.lift(A, h - 20, 0.07, k.eOut); yield 0.04;
      k.slash(A.x + d * 4, h - 4, 27, rad(d, PI), -d, 6, 0.4, 0); k.burst('shard', A.x, h, 9, -PI / 2, 1.8, 1.5); k.sfx('swing', 0.8 + n * 0.14, 0.9); k.sfx('guard_break', 1.5 + n * 0.15, 0.6); k.shake(1.6); yield 0.05; k.lift(A, h, 0.06, k.eIn); k.play(A, 'sprint'); yield 0.05; k.sfx('step', 1.4 + n * 0.12);
    }
    k.play(A, 'leap', 0.1); A.trail = 0.6; k.sfx('leap', 0.8); k.lift(A, -66, 0.26, k.eOut); k.go(A, L.x - d * 26, 0.3, k.eLin); k.play(L, 'skid', 0.3); yield 0.14; k.play(A, 'flip', 0.16, 2, 4); yield 0.13;      // up out of the foreground, over his head
    k.play(L, 'tell_G', 0.1, 0, 1); k.pose(A, 'tell_S', 3); k.ts(0.3); yield 0.03; k.ts(1);
    k.cut(A, 'strike', 0.08); k.go(A, L.x - d * 27, 0.08, k.eIn); k.lift(A, 0, 0.08, k.eIn); yield 0.08; floorOf(A, k); k.line(A.x + d * 12, -112, A.x + d * 30, -3, 7, 0.2); k.arc(A, 0, 38, 1);
    land(c, S, d); thud(S, L.x, 0.9); k.play(L, 'slam', 0, 1); L.skid = 0.4; k.play(A, 'crouchland', 0.3, 1, 3); yield 0.1; near(S, 1.1); yield* drag(S, L, to, 0.34); k.play(L, 'tumble', 0.34, 2, 4); come(S, A, to - d * 70); yield 0.3;
  });

  // Up the pier, and the chain that is made fast there is cut. A wheel of candles comes down out of the dark, round him. Then your boot
  add('S', 'crown', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, q = S.nave, to = dest(c, S, L, d), i, x, up, w, u, n;
    i = pier(A.x); if (d * (px(i) - A.x) > 24) i = cl(i - d, 0, 4); x = px(i); up = S.o.broken[i] < 2; w = { x: 0, y: -330, a: 0, cut: false, lit: true, on: true, vy: 0 };
    near(S, 1.1); k.play(L, 'tell_F', 0.14, 0, 3); k.play(A, 'sway', 0.16, 0, 1); k.go(A, x - d * 12, 0.2, k.eOut); yield 0.17; k.cut(L, 'thrust', 0.12); k.go(L, Math.max(d * (x + d * 50), d * (L.x - d * 6)) * d, 0.16, k.eIn); w.x = L.mx1; yield 0.05;
    q.back.push(function (g, ox, fy) { if (!w.cut) rope(g, x - ox, fy - 70, w.x - ox, fy - 300, 0, 1, IRON, 0); });       // the chain goes from the pier up into the roof
    A.flip = d < 0; k.play(A, up ? 'wallrun' : 'leap'); A.trail = 0.6; k.lift(A, -66, 0.26, up ? k.eLin : k.eOut); near(S, 1); for (n = 0; n < 4; n++) { k.sfx('step', 1.2 + n * 0.15); if (up) stone(S, x, A.y, 3, -d); yield 0.065; }
    k.cut(A, 'spin', 0.07); yield 0.07; k.slash(A.x + d * 8, A.y - 20, 26, rad(d, -0.6), d, 6, 1, 1); k.spark(x + d * 4, -92, 14, -PI / 2, 3, 220, 23, 22); w.cut = true; k.sfx('clank', 1.3); k.sfx('string', 0.6); k.hold(0.05); k.play(A, 'air', 0.3); k.lift(A, -72, 0.16);
    q.back.push(function (g, ox, fy, t) { if (w.on) wheel(g, w.x - ox, fy + w.y, 25, w.a, 0, t, w.lit); }); q.front.push(function (g, ox, fy, t) { if (w.on) { wheel(g, w.x - ox, fy + w.y, 25, w.a, 1, t, w.lit); if (w.y < -60) rope(g, w.x - ox, fy + w.y - 6, w.x - ox + 6, fy + w.y - 70, 0, 1, IRON, 0); } });
    k.play(L, 'tell_G', 0.24, 0, 2); k.sfx('whoosh_s', 0.5); k.hit.hush(0.3, 0.4); u = 0; while (u < 0.3) { yield 0.02; u += 0.02; w.x = L.x; w.y = -330 + 306 * (u / 0.3) * (u / 0.3); }      // he looks up
    w.y = -24; L.white = 25; k.play(L, 'sinking', 0.16); k.sfx('clang', 0.45); k.sfx('door_burst', 0.8, 0.8); k.hold(0.1); thud(S, L.x, 0.8); k.burst('ember', L.x, -30, 26, -PI / 2, 3, 2.4); k.hit.lamp(L.x, -30, 1);
    k.play(A, 'air', 0.1, 0, 1); yield 0.12; q.hook = function () { w.x = L.x; w.y = L.y - 24; };
    k.play(A, 'kickoff', 0.1, 1, 3); if (up && !S.o.broken[i]) smash(S, i, 1, d); else k.sfx('step', 0.8); near(S, 1.15); yield 0.08; k.cut(A, 'kick', 0.13); A.trail = 0.3; k.go(A, L.x - d * 30, 0.13, k.eIn); k.lift(A, -12, 0.13, k.eIn); k.sfx('whoosh_f', 0.8); yield 0.13;
    land(c, S, d); w.a = d * 0.25; k.play(L, 'launch', 0.4, 0, 2); k.hop(L, L.x + d * 6, 6, 0.1); near(S, 1.05); k.play(A, 'flip', 0.34, 1, 5); k.hop(A, A.x - d * 10, 14, 0.32); A.land = 'land'; yield 0.1; k.halt(L); L.y = 0; L.airborne = false; k.play(L, 'stagger', 0.3, 0, 2);
    for (n = 0; n < 5; n++) k.burst('ember', L.x, -26, 4, rad(d, -2.4), 1, 1.8); yield* drag(S, L, to, 0.36, k.eOut); w.on = false; q.hook = null; k.burst('shard', L.x, -22, 20, -PI / 2, 5, 2); k.burst('ember', L.x, -22, 16, -PI / 2, 4, 2); k.sfx('clank', 0.7); k.sfx('glass_storm', 1.3, 0.4); k.shake(3); k.play(L, 'kneel', 0.2); come(S, A, to - d * 72); yield 0.32;
  });

  // Under his sword along the runner, a heel under his ribs, and three more on the way up. The last one sends him down like a nail
  add('S', 'undertow', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, to = dest(c, S, L, d), x0, n, x, y;
    near(S, 1.25); k.play(A, 'tell_S', 0.12, 0, 2); k.play(L, 'tell_F', 0.16, 0, 3); k.go(L, L.x - d * 4, 0.16); yield 0.14; k.play(A, 'sprint'); A.trail = 0.2; k.go(A, L.x - d * 50, 0.1, k.eIn); yield 0.08; x0 = L.x; k.cut(L, 'thrust', 0.1); k.go(L, x0 - d * 12, 0.12, k.eIn); yield 0.04;
    k.play(A, 'slide'); A.skid = 0.3; k.sfx('dash', 1.3); k.go(A, x0 - d * 24, 0.16, k.eLin); yield 0.06; k.line(L.x - d * 24, -26, L.x - d * 78, -26, 3, 0.18); k.sfx('whoosh_f', 1.3); for (n = 0; n < 3; n++) { k.spark(A.x + d * 8, -1, 4, rad(d, 3.7), 0.6, 190, 23, 21); yield 0.035; }      // the point passes over your hood
    rip(S, x0 - d * 60, x0 - d * 20); k.cut(A, 'punt', 0.06); k.go(A, L.x - d * 15, 0.06); yield 0.06; k.ring(L.x, -24, 30, 1, 0.2, 23, 4); k.sfx('hit', 1.3); k.sfx('shove', 1.1); L.white = 30; k.hold(0.08); k.kick(0, -8); k.shake(3); k.puff(L.x - 6, -60, true); k.puff(L.x + 6, 60, true);
    k.play(L, 'launch', 0.3, 0, 3); L.trail = 0.3; near(S, 1); k.hop(L, L.x + d * 6, 0.1, 0.2, -52); L.ye = k.eOut; yield 0.07; k.play(A, 'leap', 0.08); k.lift(A, -46, 0.14, k.eOut); A.trail = 0.7; yield 0.12;
    x = L.mx1; for (n = 0; n < 3; n++) {           // around him, higher each time
      y = -58 - n * 15; k.cut(A, ['slash2', 'spincut', 'aerial'][n], 0.075); A.flip = n === 1 ? d > 0 : d < 0; k.go(A, x + (n === 1 ? d * 30 : -d * 30), 0.075, k.eLin); k.lift(A, y + 4, 0.075, k.eLin); yield 0.075; k.slash((A.x + x) / 2, y - 18, 30, n === 1 ? PI * 0.9 : -0.5 + n * 0.5, n === 1 ? -1 : 1, 8, 0.9, 1); x += d * 9; L.white = 25; k.play(L, n & 1 ? 'hit' : 'flung', 0.2, n, n + 1); k.go(L, x, 0.1); k.lift(L, y - 10, 0.1, k.eOut); k.sfx('hit', 1.2 + n * 0.15, 0.8); k.sfx('swing', 1 + n * 0.2, 0.7); k.hold(0.03 + n * 0.015); k.blood(x, y - 24, 4, n * 2); yield 0.045;
    }
    A.flip = d < 0; k.play(A, 'flip', 0.2, 2, 4); k.lift(A, -112, 0.14, k.eOut); k.go(A, x - d * 20, 0.14); k.play(L, 'undone', 0.3, 0, 1); yield 0.12; k.pose(A, 'tell_S', 3); k.ts(0.25); yield 0.035; k.ts(1);      // the top
    k.cut(A, 'aerial', 0.07); k.go(A, x - d * 14, 0.07); k.lift(A, -92, 0.07); yield 0.07; k.slash(A.x + d * 8, A.y - 16, 40, rad(d, 0.8), d, 11, 1, 1); land(c, S, d); k.play(L, 'flung', 0.13, 2, 4); L.trail = 0.3; k.go(L, to - d * 26, 0.13, k.eIn); k.lift(L, 0, 0.13, k.eIn); k.line(L.x, L.y - 30, to - d * 26, -4, 6, 0.24); k.sfx('whoosh_s', 0.6); yield 0.13;
    floorOf(L, k); thud(S, L.x, 1.2); k.sfx('slam', 0.6); k.hold(0.06); k.play(L, 'slam', 0, 1); k.play(A, 'fall'); k.lift(A, 0, 0.26, k.eIn); k.go(A, to - d * 84, 0.26); A.land = 'crouchland'; near(S, 1.1); yield 0.08; yield* drag(S, L, to, 0.26, null, true); k.play(L, 'tumble', 0.28, 2, 4); yield 0.22;
  });

  // ================================================================ GUARD against his STRIKE

  // It is meant to split you. Your hand is round his wrist, and it stops. Everything stops. And then he learns that he can be lifted
  add('G', 'wrist', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, q = S.nave, to = dest(c, S, L, d), x0 = A.x, j = 0.4, n;
    near(S, 1.05); k.play(A, 'tell_G', 0.3, 0, 2); k.play(L, 'leap', 0.12); L.trail = 0.4; k.sfx('leap', 0.6); k.hop(L, x0 + d * 32, 40, 0.38); yield 0.2; k.cut(L, 'strike', 0.18); k.sfx('swing', 0.6); yield 0.12; k.play(A, 'graspwrist', 0.1, 0, 1); yield 0.05;
    floorOf(L, k); L.x = L.px = x0 + d * 32; k.play(L, 'wristheld', 0.2, 1, 3); k.play(A, 'graspwrist', 0.2, 1, 3); k.ring(x0, 0, 60, 0.22, 0.4, 23, 5); k.puff(x0 - 10, -90, true); k.puff(x0 + 10, 90, true); k.scar(x0 - 14, 28, 1); k.sfx('shove', 0.6); k.sfx('stone', 0.6); k.shake(5); k.kick(0, 8); k.hit.slabs(x0, -d, 0.7); k.hold(0.14); yield 0.02;
    jump(S, 1.65, x0 + d * 15); k.dark(0.4); k.sfx('silence', 1, 0.6); q.hook = function () { j = -j; L.x += j; }; yield 0.2; k.play(A, 'graspwrist', 0.3, 3, 4); k.go(A, x0 + d * 3, 0.24, k.eIO); k.go(L, x0 + d * 34, 0.24, k.eIO); k.sfx('tick', 0.5); yield 0.26;      // he leans on it. It does not move
    q.hook = null; k.dark(0); loose(S, 1.3); k.cut(A, 'knee', 0.07); yield 0.07; L.white = 20; k.play(L, 'hit', 0.1, 1, 1); k.sfx('hit', 0.8, 0.8); k.ring(L.x - d * 6, -22, 18, 1, 0.14, 23, 3); k.hold(0.06); k.shake(2); yield 0.07;
    k.cut(A, 'hurl', 0.2); S.st.top = 'p'; k.play(L, 'caught', 0.1, 2, 3); k.go(L, A.x - d * 12, 0.11, k.eIO); k.lift(L, -22, 0.11); yield 0.11; L.flip = d < 0; k.sfx('whoosh_s', 0.7); k.go(L, A.x + d * 24, 0.09, k.eIn); k.lift(L, -40, 0.09); yield 0.09;
    land(c, S, d); near(S, 1); L.trail = 0.5; k.play(L, 'flung'); k.hop(L, to - d * 12, 34, 0.42); k.hit.speed(0.14, d); yield 0.42; floorOf(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 1); k.hold(0.04); near(S, 1.05); come(S, A, to - d * 74); yield* drag(S, L, to, 0.24, null, true); k.play(L, 'tumble', 0.26, 2, 4); yield 0.2;
  });

  // One, two, and inside the third: your shoulder, then both your boots on his chest. He goes down the aisle on his heels
  add('G', 'boots', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, to = dest(c, S, L, d), n, x;
    near(S, 1.25); k.play(A, 'tell_G', 0.12, 0, 2); k.play(L, 'tell_S', 0.12, 1, 3); yield 0.1;
    for (n = 0; n < 2; n++) { k.cut(L, n ? 'slash2' : 'strike', 0.1); k.go(L, A.x + d * 42, 0.1, k.eIn); L.trail = 0.12; yield 0.1; k.play(A, n ? 'parry' : 'deflect', 0.14, 0, 1); k.arc(L, n, 32, 0); clang(S, A.x + d * 18, -30 - n * 8, 0.45 + n * 0.2, rad(d, 2.5)); k.sfx(n ? 'clash_g' : 'parry', 0.8 + n * 0.25); k.go(A, A.x - d * 9, 0.1, k.eOut); A.skid = 0.12; yield 0.09 - n * 0.03; }
    k.play(L, 'tell_S', 0.12, 0, 3); k.go(L, A.x + d * 48, 0.12); yield 0.1; k.cut(L, 'strike', 0.14); k.play(A, 'dash'); k.go(A, L.x - d * 13, 0.09, k.eIn); A.trail = 0.15; yield 0.09;      // the third needs room. There is none
    k.sfx('shove', 1.2); k.ring(L.x - d * 6, -20, 22, 1, 0.16, 23, 3); L.white = 20; k.play(L, 'gutted', 0.2); k.play(A, 'lariat', 0.14, 1, 2); k.go(L, L.x + d * 14, 0.14); k.go(A, A.x + d * 6, 0.14); k.hold(0.06); k.shake(2.4); k.puff(A.x - d * 8, -d * 60, true); yield 0.14;
    k.play(A, 'leap', 0.07); k.lift(A, -14, 0.08); yield 0.08; k.cut(A, 'spincut', 0.001); k.cut(A, 'kick', 0.07); x = L.x; k.go(A, x - d * 26, 0.07, k.eIn); k.lift(A, -12, 0.07); k.sfx('whoosh_f', 1.1); yield 0.07;
    land(c, S, d); k.ring(L.x - d * 8, -30, 32, 1, 0.2, 23, 4); k.sfx('door_burst', 1.4, 0.5); k.play(A, 'flip', 0.4, 1, 5); k.hop(A, A.x - d * 14, 26, 0.38); A.land = 'crouchland'; near(S, 1.05); k.play(L, 'hit', 0.12, 1, 1); k.go(L, L.x + d * 8, 0.08); yield 0.08; k.play(L, 'skid'); L.flip = d > 0; yield* drag(S, L, to, 0.44); k.play(L, 'kneel', 0.16); come(S, A, to - d * 74); yield 0.26;
  });

  // He drives you to a pier and cuts through where you were. The stone keeps his sword. You go up the stone, over him, and down
  add('G', 'stuck', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, to = dest(c, S, L, d), i = pier(A.x - d * 16), x, whole, n, y;
    if (d * (A.x - px(i)) < -6) i = cl(i - d, 0, 4); x = px(i); if (d * (A.x - x) < -30) x = A.x - d * 14; whole = Math.abs(x - px(i)) < 1 && S.o.broken[i] < 2;
    near(S, 1.2); k.cut(L, 'thrust', 0.12); k.play(A, 'tell_G', 0.1, 0, 2); k.go(L, A.x + d * 44, 0.12, k.eIn); yield 0.12; k.play(A, 'parry', 0.14); clang(S, A.x + d * 20, -26, 0.4); k.sfx('clash_f', 1.1); k.play(A, 'skid'); k.go(A, x + d * 10, 0.2, k.eOut); A.skid = 0.2; k.play(L, 'dash'); k.go(L, x + d * 54, 0.22, k.eIO); yield 0.18;
    k.play(L, 'tell_S', 0.12, 0, 3); k.play(A, 'stagger', 0.12, 0, 1); yield 0.12; k.cut(L, 'strike', 0.12); k.go(L, x + d * 46, 0.12, k.eIn); L.trail = 0.1; k.sfx('swing', 0.7); yield 0.05; k.play(A, 'low', 0.1, 0, 0); k.go(A, x + d * 14, 0.08); yield 0.07;
    k.arc(L, 0, 40, 1); L.haste = 0.01; if (whole) smash(S, i, 1, -d); else { k.scar(x, 26, -d); stone(S, x + d * 8, -4, 12, d); k.sfx('stone', 0.8); k.shake(3); } k.sfx('clang', 0.6); k.hold(0.09); yield 0.12;                      // it is in, and it stays in
    for (n = 0; n < 2; n++) { k.go(L, L.x + d * 4, 0.05); L.hurt = 0.05; k.sfx('yank', 1 + n * 0.2, 0.7); stone(S, x + d * 8, -30, 3, d); yield 0.07; k.go(L, L.x - d * 4, 0.04); yield 0.04; }
    k.play(A, 'leap', 0.07); A.trail = 0.7; k.lift(A, -26, 0.09, k.eOut); k.go(A, L.x - d * 30, 0.09); k.sfx('step', 1.5); yield 0.09; k.spark(A.x, -26, 6, -PI / 2, 2, 130, 23, 22); k.play(A, 'sprint'); k.lift(A, -48, 0.11, k.eLin); k.go(A, L.x - d * 6, 0.11, k.eLin); near(S, 1.05); yield 0.06; k.sfx('step', 1.7); yield 0.05;      // along his own blade
    L.hurt = 0.1; k.sfx('step', 1); k.play(A, 'leap', 0.08); k.play(L, 'sinking', 0.2); k.lift(A, -86, 0.16, k.eOut); k.go(A, L.x - d * 22, 0.2, k.eIO); yield 0.08; k.play(A, 'flip', 0.12, 3, 1); yield 0.1; k.pose(A, 'overback', 1); L.haste = 1; k.play(L, 'stagger', 0.4, 0, 2); k.go(L, L.x + d * 6, 0.16); yield 0.07;
    k.cut(A, 'axe', 0.09); k.lift(A, -8, 0.09, k.eIn); k.go(A, L.x - d * 26, 0.09, k.eIn); yield 0.09; floorOf(A, k); k.line(A.x + d * 10, -98, A.x + d * 28, -8, 6, 0.18); land(c, S, d); thud(S, L.x, 0.8); L.flip = d > 0; k.play(L, 'launch', 0.24, 2, 4); k.hop(L, L.x + d * 24, 12, 0.22); near(S, 1.1); yield 0.22; floorOf(L, k); k.play(L, 'tumble', 0.36, 0, 4); yield* drag(S, L, to, 0.34); come(S, A, to - d * 74); yield 0.24;
  });

  // ================================================================ FEINT against his GUARD

  // He guards the cut. You wanted the scarf. You run, it comes tight, and he leaves the ground backwards
  add('F', 'scarf', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, q = S.nave, to = dest(c, S, L, d), x0 = L.x, r = { sl: 16, on: false }, n, far = Math.min(344, to + d * 6);
    near(S, 1.25); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_S', 0.14, 0, 3); k.go(A, x0 - d * 54, 0.14); yield 0.16; k.play(A, 'slide'); A.trail = 0.3; k.sfx('dash', 1.2); k.go(A, x0 + d * 16, 0.2, k.eLin); yield 0.13; k.play(L, 'parry', 0.2, 0, 1); yield 0.07;      // under his elbow
    k.play(A, 'catch', 0.12, 0, 2); A.flip = d > 0; k.lift(A, -9, 0.08); yield 0.08; k.sfx('string', 1.2); k.sfx('steal', 1); r.on = true; S.st.top = 'p';
    q.front.push(function (g, ox, fy, t) { if (!r.on) return; var s = A.flip ? -1 : 1, hx = A.x + s * (A.clip === 'catch' ? 20 : -6), hy = A.y - (A.clip === 'catch' ? 31 : 26); rope(g, hx - ox, fy + hy, L.x - ox + (L.clip === 'slam' ? -d * 14 : 0), fy + L.y - (L.clip === 'slam' ? 8 : L.clip === 'undone' ? 22 : 37), r.sl, 3, RED, t); });
    k.hold(0.05); yield 0.06; A.flip = d < 0; k.lift(A, 0, 0.06, k.eIn); k.play(A, 'sprint'); near(S, 1.1); k.go(A, x0 + d * 52, 0.17, k.eIn); L.flip = d > 0; k.play(L, 'tell_G', 0.2, 1, 3); R.Engine.tween(r, 'sl', 0, 0.16, 'in'); yield 0.17;
    k.play(A, 'heave', 0.12, 0, 1); k.sfx('yank', 0.7); k.sfx('string', 0.5); k.spark(L.x, -37, 6, 0, 6, 120, 19, 18); k.play(L, 'bentback', 0.12, 0, 1); k.go(L, L.x + d * 5, 0.1); k.hold(0.09); k.punch(0.2); yield 0.12;                // tight
    k.play(A, 'heave', 0.3, 1, 3); k.go(A, Math.min(far, to + d * 14) , 0.24, k.eOut); land(c, S, d); L.flip = d > 0; k.play(L, 'undone'); L.trail = 0.4; k.hop(L, L.x + d * (to - x0) * d * 0.55, 30, 0.3); k.hit.speed(0.1, d); yield 0.3; floorOf(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.9); k.hold(0.05); yield 0.05;
    k.play(A, 'sprint'); k.go(A, to + d * 26, 0.28, k.eLin); near(S, 1.15); yield* drag(S, L, to - d * 4, 0.3, k.eIO, true); r.sl = 6; r.on = false; k.play(A, 'land', 0.12); A.flip = d > 0;      // and lets go
    k.play(L, 'tumble', 0.3, 2, 4); k.play(A, 'leap', 0.1); A.trail = 0.3; k.sfx('leap', 1.1); k.hop(A, to - d * 62, 52, 0.38); A.land = 'land'; yield 0.1; k.play(A, 'flip', 0.24, 1, 5); yield 0.3;
  });

  // Your cut is in the air, and so is his guard. Your hands are on the carpet
  add('F', 'carpet', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, q = S.nave, to = dest(c, S, L, d), x0 = L.x, w = { x: 0, h: 0, r: 0 }, n;
    near(S, 1.2); k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'leap', 0.1); k.hop(A, x0 - d * 60, 34, 0.32); A.trail = 0.3; k.sfx('leap', 1.1); yield 0.12; k.play(A, 'tell_S', 0.12, 1, 3); k.play(L, 'tell_G', 0.18, 0, 3); yield 0.2; floorOf(A, k);      // everything about you says: from above
    k.play(A, 'crouchland', 0.12, 1, 2); k.sfx('land', 1.2); k.puff(A.x, 0, true); yield 0.13; k.sfx('string', 0.8); w.x = A.x + d * 14;
    q.front.push(function (g, ox, fy) { if (w.h > 0.5) wave(g, ox, fy, w.x, w.r, w.h); });
    k.play(A, 'heave', 0.2, 0, 1); k.go(A, A.x - d * 12, 0.16, k.eOut); k.sfx('gust', 0.7); w.r = 34; R.Engine.tween(w, 'h', 24, 0.08, 'out'); R.Engine.tween(w, 'x', x0, 0.24, 'in'); k.hold(0.03); for (n = 0; n < 4; n++) { k.puff(w.x, d * 30, true); yield 0.06; }      // a wave in cloth
    w.r = 44; w.h = 32; k.play(L, 'swept', 0.06); k.sfx('whoosh_s', 0.8); k.sfx('yank', 0.7); yield 0.03; k.play(L, 'undone', 0.34); L.trail = 0.3; k.hop(L, x0 - d * 4, 34, 0.34); R.Engine.tween(w, 'x', x0 + d * 60, 0.2, 'lin'); R.Engine.tween(w, 'h', 0, 0.22, 'in'); near(S, 1.1); k.shake(2); yield 0.12;      // both his boots are higher than his mask
    k.play(A, 'sprint'); A.trail = 0.3; k.go(A, x0 - d * 40, 0.12, k.eIn); yield 0.12; k.ts(0.35); yield 0.03; k.ts(1); k.cut(A, 'punt', 0.07); k.go(A, L.x - d * 22, 0.07, k.eIn); yield 0.07;
    k.halt(L); land(c, S, d); k.ring(L.x - d * 4, L.y - 20, 30, 1, 0.2, 23, 4); k.sfx('shove', 0.9); k.play(L, 'flung', 0.24, 3, 5); L.trail = 0.3; k.hop(L, L.x + d * 30, 10, 0.2); yield 0.2; floorOf(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.6); near(S, 1.05); k.play(A, 'land', 0.16); yield 0.03; yield* drag(S, L, to, 0.36, null, true); k.play(L, 'tumble', 0.28, 2, 4); come(S, A, to - d * 74); yield 0.26;
  });

  // You go over his guard and do not come down: only his shadow is there, and it is the wrong shape. Then it gets up
  add('F', 'shadow', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, q = S.nave, to = dest(c, S, L, d), x0 = L.x, w = { a: 0, x: 0, h: 0 }, i;
    near(S, 1.25); k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'tell_F', 0.1, 1, 3); yield 0.1; k.play(A, 'leap', 0.1); A.trail = 0.4; k.sfx('leap', 1.3); k.hop(A, x0 + d * 6, 58, 0.36); k.play(L, 'tell_G', 0.3, 0, 3); yield 0.18; k.pose(A, 'fall', 0); yield 0.16;
    A.hidden = true; k.halt(A); A.y = 0; A.airborne = false; w.x = x0 + d * 10; k.sfx('whoosh_f', 0.5); k.sfx('splash', 0.6, 0.5); k.burst('ash', x0 + d * 8, -4, 14, -PI / 2, 2, 1.4); k.ring(x0 + d * 6, 2, 30, 0.2, 0.3, 11, 3);
    // the shadow: a hood and a blade, lying over the flags and up the wall of light
    function wide(y) { return y < 0 ? 19 : y < 0.6 ? 19 - y * 14 : y >= 1 ? 0 : 10.6 * Math.pow(1 - Math.pow((y - 0.6) / 0.4, 2.4), 0.55); }
    q.back.push(function (g, ox, fy, t) {
      var u = w.a, x = w.x - ox, h = w.h, m, y, b, bt = Math.floor(t * 8), sx = x - d * 25 * u; if (u <= 0) return;
      for (m = 0; m < 2; m++) { for (y = 0; y < h; y++) { b = wide((m ? y : y - 2) / h) * (0.6 + 0.7 * u) + (m ? 0 : 1.6) + (R.Grit.h(y >> 1, bt, 61) - 0.5) * 2; R1(g, m ? INK : P7.bone[4], x - b, fy - y - (m ? 0 : 1), b * 2, 1); } if (m) R1(g, P7.bone[4], sx, fy - h * 1.05, 1, h * 0.75); }
      if (h > 60) { R1(g, P7.bone[5], x + d * 2 - 4, fy - h * 0.8, 3, 1); R1(g, P7.bone[5], x + d * 2 + 2, fy - h * 0.8, 3, 1); }
    });
    q.front.push(function (g, ox, fy) { if (w.a > 0) for (var n = 0; n < 7; n++) R1(g, INK, w.x - ox - (26 - n * 3) * w.a, fy + n, (52 - n * 6) * w.a, 1); });
    jump(S, 1.35, x0); k.hit.hush(0.5, 0.4); w.h = 10; R.Engine.tween(w, 'a', 1, 0.2, 'out'); k.play(L, 'guard', 0.2, 2, 3); yield 0.2; L.flip = d < 0; k.play(L, 'guard', 0.2, 0, 1); k.sfx('tick', 0.9); yield 0.14; R.Engine.tween(w, 'h', 104, 0.34, 'io'); R.Engine.tween(w, 'x', x0 - d * 12, 0.34, 'io'); k.sfx('ghost_rest', 0.6); yield 0.2; L.flip = d > 0; k.play(L, 'tell_G', 0.2, 0, 1); k.sfx('tick', 0.7); yield 0.22;      // it is behind him. It is before him. It is taller than he is
    A.x = A.px = x0 - d * 25; A.flip = d < 0; A.hidden = false; A.y = 0; k.cut(A, 'slash2', 0.09); loose(S, 1); A.trail = 0.2; k.lift(A, -16, 0.1); w.a = 0; k.burst('ash', A.x, -10, 16, -PI / 2, 2, 2); k.sfx('swing', 0.7); yield 0.09;
    k.line(A.x + d * 16, 0, A.x + d * 26, -96, 7, 0.2); k.arc(A, 1, 40, 1); land(c, S, d); near(S, 1); k.play(L, 'launch', 0.46, 0, 4); L.trail = 0.3; k.hop(L, to - d * 8, 58, 0.5); k.kick(0, -7); k.hop(A, A.x + d * 8, 16, 0.3); A.land = 'land'; yield 0.5; floorOf(L, k); k.play(L, 'crouchland', 0.2, 1, 2); thud(S, L.x, 0.6); k.go(L, to, 0.24, k.eOut); L.skid = 0.24; come(S, A, to - d * 74); yield 0.24;
  });

  // ================================================================ the same from both
  // c.won says who lands it. A tie that nobody wins is let go of (c.fire) and they part
  function nobody(c, S) { var k = S.kit; if (!c.done) c.fire(); k.apart(c, 30, 0.34); }

  // Fourteen blows at growing speed, and the whole storm goes down the nave
  add('SS', 'storm', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, m = (A.x + L.x) / 2, to = dest(c, S, L, d), e = to - d * 74, s = (e - m), n, t, x = m, a = ['strike', 'slash2', 'thrust', 'strike', 'spin', 'slash2'], b = ['slash2', 'strike', 'parry', 'spin', 'slash2', 'strike'], y, w, g;
    near(S, 1.1); k.play(A, 'tell_S', 0.18, 0, 3); k.play(L, 'tell_S', 0.18, 0, 3); k.go(A, m - d * 48, 0.18, k.eOut); k.go(L, m + d * 48, 0.18, k.eOut); yield 0.2; k.sfx('draw', 1.2, 0.6);
    A.trail = L.trail = 0.1;
    for (n = 0; n < 6; n++) {                    // the first six can be counted
      t = 0.15 - n * 0.013; w = n === 3 ? 26 : 20; k.cut(A, a[n], t); k.cut(L, b[n], t); x += s * 0.07 * (n % 3 === 1 ? -0.4 : 1.2); if (n === 3) { k.lift(A, -20, t, k.eOut); } k.go(A, x - d * w, t, k.eIn); k.go(L, x + d * w, t, k.eIn); yield t; y = [-26, -42, -20, -46, -30, -14][n]; k.arc(A, n & 1, 28, 0); k.arc(L, !(n & 1), 32, 0); clang(S, x, y + (n === 3 ? -8 : 0), 0.4 + n * 0.06); k.sfx(['parry', 'clash_s', 'clash_f', 'clang', 'clash_g', 'clank'][n], 0.8 + n * 0.08); k.kick(n & 1 ? 3 : -3, 0); if (n === 3) k.lift(A, 0, 0.08, k.eIn);
      k.go(A, x - d * (w + 5), 0.05); k.go(L, x + d * (w + 5), 0.05); yield n === 3 ? 0.12 : 0.045;
    }
    floorOf(A, k); k.play(A, 'flurry'); k.play(L, 'flurry'); L.t = 264; g = (e - x); near(S, 1.35); k.go(A, e - d * 21, 0.62, k.eIO); k.go(L, e + d * 21, 0.62, k.eIO); A.skid = L.skid = 0.6;      // the rest cannot
    for (n = 0; n < 9; n++) { x = (A.x + L.x) / 2; y = -14 - (n * 17 % 36); k.spark(x, y, 7, n * 2.4, 2, 240, 23, 22); k.line(x - 12, y + 6 - (n * 7 % 12), x + 12, y - 6 + (n * 5 % 12), 2, 0.09); if (n % 2 === 0) R.Art.fx7.clash(x, y, 0.5 + n * 0.05, d, false, BONE, S.st); k.sfx(n & 1 ? 'clash_s' : 'parry', 1 + n * 0.09, 0.7); k.shake(1 + n * 0.25); k.puff(x, -d * 50, false); yield 0.066 - n * 0.002; }
    rip(S, m, e); x = (A.x + L.x) / 2; k.play(A, 'lock'); k.play(L, 'lock'); clang(S, x, -32, 1.3); k.sfx('clang', 0.5); jump(S, 1.6, x); if (!c.won) { yield 0.2; loose(S); nobody(c, S); yield 0.4; return; } yield 0.16;
    loose(S, 1.15); k.play(L, 'swept', 0.12); k.play(A, 'parry', 0.08); k.go(L, L.x + d * 6, 0.1); k.sfx('guard_break', 1.1); yield 0.1; k.cut(A, 'spin', 0.1); k.go(A, L.x - d * (A === S.P ? 28 : 38), 0.1, k.eIn); A.trail = 0.2; yield 0.1;
    k.slash(A.x + d * 8, -24, 36, rad(d, 0), d, 10, 0.5, 1); land(c, S, d); k.play(L, 'launch', 0.3); L.trail = 0.3; near(S, 1.05); k.hop(L, to - d * 14, 24, 0.32); yield 0.32; floorOf(L, k); k.play(L, 'tumble', 0.3); k.go(L, to, 0.3, k.eOut); L.skid = 0.3; k.play(A, 'land', 0.24); yield 0.3;
  });

  // Point against point and nobody breathes. A drop of wax falls. Then one cut each, and only one of them was the later one
  add('GG', 'wax', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, q = S.nave, m = (A.x + L.x) / 2, to = dest(c, S, L, d), w = { y: -96, on: false }, n, r = A === S.P ? 30 : 40;
    near(S, 1.2, m); k.play(A, 'stalk'); k.play(L, 'stalk'); k.go(A, m - d * 33, 0.42, k.eIO); k.go(L, m + d * 33, 0.42, k.eIO); k.sfx('step', 0.7, 0.6); yield 0.2; k.sfx('step', 0.6, 0.6); yield 0.22;
    k.play(A, 'lock', 0.3); k.play(L, 'lock', 0.3); k.go(A, m - d * 22, 0.14, k.eOut); k.go(L, m + d * 22, 0.14, k.eOut); yield 0.12; k.spark(m, -36, 3, -PI / 2, 2, 60, 23, 22); k.sfx('bell', 1.9, 0.5); jump(S, 1.6, m); k.dark(0.5); k.sfx('silence', 1, 0.7); k.hit.hush(0.9, 0.5); yield 0.4;
    q.front.push(function (g, ox, fy) { if (w.on) { R1(g, P7.bone[5], m - ox - 1, fy + w.y, 2, 5); R1(g, P7.gold[5], m - ox - 1, fy + w.y + 4, 3, 3); } }); w.on = true; R.Engine.tween(w, 'y', -46, 0.34, 'in'); yield 0.34; w.on = false; k.sfx('tick', 1.8, 0.9); k.spark(m, -42, 5, -PI / 2, 3, 70, 25, 23); yield 0.16;      // it falls on the crossed steel
    k.dark(0); k.cut(A, 'slash2', 0.06); k.cut(L, 'strike', 0.09); k.go(A, m - d * 14, 0.06, k.eIn); k.sfx('swing', 1.3); yield 0.06; loose(S, 1);
    k.line(m - d * 70, -6, m + d * 90, -58, 6, 0.3); k.sfx('screen_cut'); k.silhouette(14); k.hold(0.12); if (!c.won) { clang(S, m, -34, 1.2); nobody(c, S); yield 0.5; return; }
    k.go(A, L.x - d * r, 0.03); yield 0.03; land(c, S, d); k.play(L, 'twisted', 0.16); k.kick(d * 5, -3); k.go(L, L.x + d * 12, 0.16, k.eOut); yield 0.3; k.sfx('sheathe', 1, 0.5); k.play(A, 'land', 0.3); near(S, 1.1); k.play(L, 'crouchland', 0.2, 1, 2); L.flip = d > 0; yield* drag(S, L, to, 0.4); k.play(L, 'kneel', 0.1); yield 0.1;
  });

  // Two liars change places, and change places again; both cuts cut a cloak. The third is thrown by the one who had not turned round yet
  add('FF', 'cloaks', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, m = (A.x + L.x) / 2, to = dest(c, S, L, d), n, s, r = A === S.P ? 32 : 46;
    near(S, 1.1, m); k.play(A, 'tell_F', 0.16, 0, 3); k.play(L, 'tell_F', 0.16, 0, 3); k.go(A, m - d * 40, 0.16, k.eIO); k.go(L, m + d * 40, 0.16, k.eIO); yield 0.18;
    for (n = 0; n < 2; n++) { s = n ? -d : d; A.trail = L.trail = 0.3; if (n) { k.play(A, 'leap', 0.08); k.hop(A, m + s * 44, 44, 0.31); k.play(L, 'slide'); } else { k.play(A, 'slide'); k.play(L, 'leap', 0.08); k.hop(L, m - s * 44, 46, 0.31); } if (n) k.go(L, m - s * 44, 0.31, k.eLin); else k.go(A, m + s * 44, 0.31, k.eLin); k.sfx('whoosh_f', 0.8 + n * 0.4); k.sfx('leap', 0.8 + n * 0.3, 0.6); yield 0.12;
      k.ghost(A, 13, 0.4); k.ghost(L, 20, 0.4); k.play(n ? A : L, 'flip', 0.14, 2, 4); k.slash(m, -30, 30, n ? 0.4 : PI - 0.4, n ? 1 : -1, 7, 0.7, 1); k.burst('ash', m, -26, 12, -PI / 2, 5, 1.6); k.spark(m, -26, 8, -PI / 2, 5, 180, 23, 22); k.sfx('clash_f', 1 + n * 0.2, 0.8); k.kick(n ? 3 : -3, 0); yield 0.2; floorOf(A, k); floorOf(L, k); A.flip = A.x > m; L.flip = L.x > m; k.play(A, 'land', 0.08, 0, 1); k.play(L, 'land', 0.08, 0, 1); A.skid = L.skid = 0.12; k.sfx('land', 1.1, 0.5); yield 0.09; }
    if (!c.won) { k.cut(A, 'thrust', 0.09); k.cut(L, 'thrust', 0.09); k.go(A, m - d * 26, 0.09, k.eIn); k.go(L, m + d * 26, 0.09, k.eIn); yield 0.09; clang(S, m, -24, 1); nobody(c, S); yield 0.4; return; }
    k.play(L, 'tell_F', 0.2, 0, 1); L.flip = d < 0; k.cam.zf = 1.45; k.sfx('tick', 0.8); yield 0.1; k.play(A, 'iaidraw', 0.12, 0, 1); yield 0.1; k.cut(A, 'thrust', 0.07); k.go(A, L.x - d * r, 0.07, k.eIn); A.trail = 0.14; near(S, 1.1); yield 0.07;      // he is still looking at the cloak
    k.line(A.x, -22, L.x + d * 50, -25, 5, 0.22); land(c, S, d); L.flip = d < 0; k.play(L, 'twisted', 0.2); k.go(L, L.x + d * 16, 0.18); yield 0.18; L.flip = d > 0; k.play(L, 'stagger', 0.4, 1, 4); k.play(A, 'flip', 0.36, 1, 5); k.sfx('leap', 1.2, 0.6); k.hop(A, to - d * 76, 20, 0.36); A.land = 'land'; yield* drag(S, L, to, 0.36); yield 0.14;
  });

  // ================================================================ THE LAST BLOW: out of his own gate
  // Where he comes to lie, and nobody walks him back in: what comes next is the kneeling (night_sets.js, nave_deeds.js)
  function outside(S, x) { var k = S.kit, o = S.settle; S.V.x = S.V.px = x; S.mid = x - 38; S.settle = function* () { S.settle = o; k.cam.hold = DOOR - 50; k.cam.zf = 1.1; }; }
  // The bar breaks. Everything outside comes in
  function burstOpen(S, t) {
    var k = S.kit, E = R.Engine, i, o = S.o; E.tween(o, 'doors', 1, t || 0.22, 'out'); E.tween(o, 'turn', 1, 0.5, 'io'); k.sfx('door_burst', 0.7); k.sfx('door_burst', 1.2, 0.7); k.sfx('gust', 0.6); k.sfx('big_bell', 0.7, 0.8); k.shake(7); k.kick(6, 0, 2);
    k.ring(DOOR, -40, 130, 1, 0.6, 23, 6); for (i = 0; i < 4; i++) k.puff(DOOR - 30 + i * 16, -50, true); stone(S, DOOR - 20, -60, 18, -1); stone(S, DOOR + 10, -30, 18, 1); k.burst('ash', DOOR - 10, -40, 26, PI, 1.6, 2.6); if (E.flash) E.flash(23, 0.08); k.hit.gust(-1, 1.4);
  }
  function setClosed(S) { S.o.doors = 0; S.o.turn = 0; }

  // The length of the church. Every pier goes by with a cut in it, then he stands with his back on the shut gate; then you come, all the way from the altar
  add('S', 'length', 'p', 'hz', function* (c, A, L, d, S) {
    var k = S.kit, q = S.nave, E = R.Engine, n, s, wall = DOOR - 22;
    d = 1; near(S, 1.1); setClosed(S); k.cut(L, 'thrust', 0.16); k.go(L, A.x + 46, 0.16, k.eIn); yield 0.12; k.play(A, 'low', 0.08, 0, 1); yield 0.06; k.cut(A, 'slash2', 0.07); k.go(A, L.x - 30, 0.07, k.eIn); yield 0.07; k.arc(A, 1, 34, 1); k.play(L, 'stagger', 0.16, 0, 1); L.white = 20; clang(S, L.x - 8, -34, 0.6); k.sfx('hit', 1.2);      // his lie, turned up into his face
    s = (wall - 34 - L.x) / 3; for (n = 0; n < 3; n++) { k.cut(A, ['strike', 'spin', 'slash2'][n], 0.1 - n * 0.012); A.trail = 0.2; k.go(L, L.x + s, 0.12, k.eOut); L.skid = 0.2; k.go(A, L.mx1 - 32, 0.1, k.eIn); yield 0.1 - n * 0.012; k.arc(A, n !== 0, 32 + n * 2, 1); clang(S, L.x - 12, -22 - n * 9, 0.5 + n * 0.15); k.play(L, ['parry', 'hit', 'stagger'][n], 0.14, 0, 1); k.sfx(['clash_s', 'clang', 'guard_break'][n], 0.9 + n * 0.1); k.blood(L.x, -24, 3, 0); yield 0.06; }
    k.cut(A, 'kick', 0.09); k.go(A, L.x - 28, 0.09); yield 0.09; k.sfx('shove', 0.8); k.ring(L.x - 6, -24, 24, 1, 0.16, 23, 3); k.play(L, 'launch', 0.12, 0, 1); k.hop(L, wall - 2, 8, 0.12); yield 0.12; floorOf(L, k); L.x = L.px = wall; L.flip = true; k.play(L, 'slamwall', 0.4, 1, 2); L.white = 20; k.sfx('door_burst', 0.5, 0.9); k.sfx('stone', 0.6); k.shake(6); k.kick(7, 0); k.hold(0.1); E.tween(S.o, 'doors', 0.035, 0.05); for (n = 0; n < 3; n++) k.puff(wall + 6, -30, true, -n * 24);      // the gate holds. A thread of day stands in it
    k.play(A, 'flip', 0.36, 1, 5); k.hop(A, wall - 96, 22, 0.36); A.land = 'land'; yield 0.3; near(S, 1.05); k.play(L, 'slamwall', 0.4, 2, 3); yield 0.16; jump(S, 1.6, wall - 6); k.play(L, 'getup7', 0.5, 3, 5); k.sfx('step', 0.5); yield 0.26;       // he lifts his sword once more
    A.x = A.px = 60; A.y = 0; A.airborne = false; A.land = ''; A.flip = false; jump(S, 1.5, 66); k.play(A, 'sheathe', 0.16, 0, 3); k.hit.hush(0.4, 0.4); k.sfx('silence', 1, 0.5); yield 0.3;                                 // CUT: the other end of the church. You
    k.play(A, 'sprint'); A.trail = 1; k.go(A, wall - 74, 0.62, k.eIn); k.cam.fast = 16; k.cam.zf = 1.1; k.sfx('dash', 0.8); for (n = 0; n < 9; n++) { k.cam.hold = A.x + 26; k.sfx('step', 1 + n * 0.09, 0.8); k.puff(A.x, -60, true); if (n > 3) S.o.passed = Math.max(0, 8 - n); if (n > 4) k.sfx('gust', 1 + n * 0.1, 0.4); if (n === 2) k.hit.speed(0.26, 1); yield 0.068; }      // the candles go out behind you
    k.play(L, 'tell_G', 0.2, 0, 2); k.play(A, 'leap', 0.08); k.sfx('leap', 0.7); k.go(A, wall - 34, 0.2, k.eLin); k.lift(A, -50, 0.2, k.eOut); jump(S, 1.05, wall - 40); yield 0.14; k.pose(A, 'tell_S', 3); yield 0.05;
    k.halt(A); E.tween(S.o, 'doors', 0.06, 0.1); k.silhouette(24); k.sfx('silence', 1, 0.8); k.hold(0.34); k.cam.zf = 1.2; yield 0.05;       // the picture: you in the air, he with his back on the light
    k.cut(A, 'strike', 0.07); k.go(A, wall - 27, 0.07, k.eIn); k.lift(A, -4, 0.07, k.eIn); yield 0.07; floorOf(A, k); k.line(wall - 34, -120, wall + 4, -2, 9, 0.3); k.arc(A, 0, 44, 1); c.pow = 1.18; land(c, S, 1); k.sfx('final_blow'); k.hold(0.2); burstOpen(S); jump(S, 1, DOOR - 46); k.play(L, 'launch', 0.3); L.trail = 0.4; k.hop(L, DOOR + 8, 26, 0.4); yield 0.4;
    floorOf(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.9); k.play(A, 'crouchland', 0.5, 2, 4); yield 0.5; k.play(L, 'tumble', 0.5, 2, 4); k.play(A, 'land', 0.4); yield 0.4; outside(S, DOOR + 8);
  });

  // Everything he has, from the roof. You take it on one knee, and hold it. And then there is a hand on his chest
  add('G', 'palm', 'p', 'hz', function* (c, A, L, d, S) {
    var k = S.kit, q = S.nave, E = R.Engine, n, x, j = 0.5;
    d = 1; near(S, 1); setClosed(S); x = Math.max(A.x, 226); k.play(A, 'tell_G', 0.3, 0, 2); if (Math.abs(x - A.x) > 4) k.go(A, x, 0.3, k.eIO); k.play(L, 'leap', 0.14); L.trail = 0.7; k.sfx('leap', 0.5); k.hop(L, x + 42, 96, 0.62); yield 0.16; k.play(L, 'air', 0.2, 0, 1); k.sfx('gust', 0.8); yield 0.2; k.cut(L, 'strike', 0.24); k.sfx('swing', 0.5); yield 0.18; k.play(A, 'guard', 0.08, 0, 2); yield 0.08;
    floorOf(L, k); L.x = L.px = x + 42; k.play(A, 'deflect', 0.4, 1, 2); k.play(L, 'lock'); L.haste = 0; clang(S, x + 18, -34, 1.3); k.sfx('clang', 0.45); k.sfx('door_burst', 0.6, 0.6); k.ring(x, 0, 110, 0.22, 0.5, 23, 6); k.hit.slabs(x, -1, 1.1); k.scar(x - 24, 48, 1); k.shake(7); k.kick(0, 10); S.o.snuffed = true; k.hold(0.14); yield 0.05;      // the wind of it puts out every candle in the church
    jump(S, 1.6, x + 20); k.dark(0.5); q.hook = function () { j = -j; A.x += j * 0.6; L.x -= j; }; A.skid = 0.4; k.go(A, x - 12, 0.4, k.eIO); k.go(L, x + 30, 0.4, k.eIO); for (n = 0; n < 5; n++) { k.cam.hold = x + 20 - n * 2; k.spark(A.x + 16, -36, 6, -PI / 2, 2.6, 170, 23, 22); k.spark(A.x - 8, -1, 3, PI + 0.5, 0.6, 130, 23, 21); k.sfx('clash_s', 0.5 + n * 0.04, 0.4); k.shake(1.4); yield 0.09; }
    k.play(A, 'lock', 0.3); k.go(A, x - 6, 0.34, k.eIO); k.go(L, x + 38, 0.34, k.eIO); k.sfx('clash_g', 0.7); for (n = 0; n < 3; n++) { k.spark(A.x + 18, -40, 6, -0.6, 1.4, 210, 23, 22); yield 0.11; } q.hook = null;      // and you get up under it
    k.play(A, 'parry', 0.1, 1, 2); L.haste = 1; k.play(L, 'swept', 0.12); k.sfx('guard_break', 1.2); clang(S, x + 20, -46, 0.7); yield 0.12; x = L.x; k.play(A, 'offhand', 0.14, 0, 2); k.go(A, x - 22, 0.14, k.eOut); yield 0.15;
    k.sfx('silence', 1, 1); k.sfx('tick', 0.5); k.pose(A, 'pushaside', 1); k.pose(L, 'swept', 1); k.dark(0.9); k.silhouette(22); jump(S, 1.7, x - 8); yield 0.5;       // the picture: an open hand
    k.sfx('big_bell', 0.5); k.dark(0); k.pose(A, 'pushaside', 2); k.go(A, x - 14, 0.03); land(c, S, 1); k.sfx('shove', 0.5); k.sfx('thunder', 1.2, 0.8); k.ring(x - 2, -30, 80, 1, 0.36, 23, 7); k.ring(x + 10, -30, 46, 1, 0.26, 23, 4); k.hold(0.16); loose(S); S.P.free = S.V.free = true; k.cam.hold = x + 10; k.cam.zf = 1; k.cam.fast = 14;
    k.play(L, 'hit', 0.1, 1, 1); L.trail = 0.7; k.go(L, DOOR - 20, 0.24, k.eIn); L.skid = 0.3; k.hit.speed(0.2, 1); for (n = 0; n < 5; n++) { k.cam.hold = L.x - 10; k.spark(L.x - 6, -1, 6, PI + 0.5, 0.7, 260, 23, 21); k.puff(L.x, 60, true); yield 0.048; } rip(S, x, DOOR - 30);
    k.hold(0.08); burstOpen(S, 0.14); L.flip = true; k.play(L, 'flung', 0.34, 1, 4); k.hop(L, DOOR + 10, 22, 0.36); k.cam.hold = DOOR - 62; k.pose(A, 'pushaside', 3); yield 0.36; floorOf(L, k); k.play(L, 'crouchland', 0.4, 1, 3); k.go(L, DOOR + 8, 0.2); thud(S, L.x, 0.8); k.sfx('gust', 0.5); yield 0.5; k.play(A, 'stand'); yield 0.45; S.o.passed = 0; S.o.snuffed = false; outside(S, DOOR + 8);
  });

  // He guards the dark. Behind him you have already opened the door. You stand in the day with the end of his scarf in your hand
  add('F', 'daylight', 'p', 'hz', function* (c, A, L, d, S) {
    var k = S.kit, q = S.nave, E = R.Engine, r = { on: false, sl: 14 }, n, x0, gx = DOOR - 26;
    d = 1; near(S, 1.15); setClosed(S); k.play(L, 'guard', 0.26, 0, 2); k.play(A, 'tell_S', 0.16, 0, 3); x0 = Math.min(L.x, 286); k.go(L, x0, 0.2, k.eIO); k.go(A, x0 - 52, 0.18, k.eOut); yield 0.2; k.play(A, 'leap', 0.09); k.sfx('leap', 1.2); A.trail = 0.6; k.hop(A, x0 - 4, 26, 0.18, -52); k.play(L, 'tell_G', 0.18, 0, 3); yield 0.18;
    A.airborne = false; k.play(A, 'crouchland', 0.08, 1, 2); k.play(L, 'land', 0.14, 0, 1); k.sfx('step', 0.9); r.on = true; k.sfx('string', 1.1); k.hold(0.05); yield 0.07;           // a foot on his shoulder, a hand in his scarf
    q.front.push(function (g, ox, fy, t) { if (!r.on) return; var s = A.flip ? -1 : 1, h = A.clip === 'catch' ? 21 : A.clip === 'heave' ? 12 : -4; rope(g, A.x + s * h - ox, fy + A.y - (h > 0 ? 34 : 24), L.x - ox, fy + L.y - (L.clip === 'flung' ? 30 : 38), r.sl, 3, RED, t); });
    near(S, 1); k.play(A, 'leap', 0.08); k.hop(A, gx - 6, 44, 0.36); yield 0.1; k.play(A, 'flip', 0.24, 1, 5); k.sfx('whoosh_f', 0.8); yield 0.26; floorOf(A, k); k.play(A, 'land', 0.12); k.sfx('land', 1.2, 0.6); k.dark(0.5); jump(S, 1.45, x0 + 6); L.flip = true; k.play(L, 'guard', 0.3, 2, 3); k.sfx('tick', 0.8); yield 0.3; k.play(L, 'tell_G', 0.2, 1, 3); k.sfx('tick', 0.6); yield 0.2;      // he guards. There is nobody
    k.dark(0); jump(S, 1, DOOR - 62); A.flip = false; k.cut(A, 'bigboot', 0.12); yield 0.12; burstOpen(S, 0.2); k.hold(0.1); S.P.tint = 1; yield 0.3; k.play(A, 'catch', 0.2, 1, 3); A.flip = true; r.sl = 6; yield 0.14; L.flip = false; k.play(L, 'stagger', 0.3, 0, 1); k.go(L, L.x - 4, 0.2); k.sfx('silence', 1, 0.6); yield 0.16; k.sfx('eye_open', 0.7, 0.6); k.hit.lamp(L.x, -30, 1);
    k.cam.zf = 1.15; R.Engine.tween(r, 'sl', 0, 0.3, 'in'); yield 0.36;                                     // the picture: a small black shape in a door of light, a red line, and he
    A.tint = 0; k.play(A, 'heave', 0.16, 0, 0); k.sfx('yank', 0.6); k.sfx('string', 0.4); k.play(L, 'caught', 0.1, 0, 1); k.punch(0.2); k.hold(0.05); yield 0.1; k.play(L, 'launch', 0.3, 0, 2); L.flip = true; k.cam.zf = 1; k.go(L, A.x - 26, 0.14, k.eIn); k.lift(L, -14, 0.14); L.trail = 0.6; yield 0.13;
    A.flip = false; k.cut(A, 'hurl', 0.1); S.st.top = 'p'; k.play(L, 'flung'); k.go(L, A.x + 6, 0.1, k.eLin); k.lift(L, -58, 0.1, k.eOut); k.sfx('whoosh_s', 0.6); yield 0.1; c.pow = 1.18; land(c, S, 1); k.sfx('final_blow', 1.1); r.on = false; k.hold(0.16); L.trail = 0.5; k.hop(L, DOOR + 36, 10, 0.3); k.cam.hold = DOOR - 24; yield 0.3;      // over your shoulder and out
    floorOf(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 1.1); k.sfx('slam', 0.6); yield 0.45; k.play(A, 'land', 0.3); k.play(L, 'tumble', 0.5, 2, 4); k.go(L, DOOR + 16, 0.5, k.eIO); k.play(A, 'walk'); A.flip = false; k.go(A, DOOR - 46, 0.45, k.eLin); yield 0.5; k.play(A, 'stand'); outside(S, DOOR + 16);
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
