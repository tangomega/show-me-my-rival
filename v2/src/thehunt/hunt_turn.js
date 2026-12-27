// SHOW ME MY RIVAL 2.0 - the Hunt, stage 5, THE HUNT TURNS: the exchanges (set h_turn), and what they do between them. The ends are in hunt_turn2.js, how a sword goes in in hunt_turn3.js, how it begins in hunt_turn4.js.
// The rule binds both, so the pictures do: nearly every phrase here can be won by either of the two. You have his moves now and he has yours.
//   S.P.mine7 (0..6)   how many swords stand in a body of yours. Drawn on the body itself (below), so they are there in every picture that shows it. His own fan is M.opts.shed (body7_8.js).
//   R.HuntTurn         what hunt_turn2.js needs of this file
// The place is its clock: every sword that has gone in turns the red hand a little further, and what it has passed is black (M.opts.karma.time).
(function (R) {
  'use strict';
  var M = R.HuntMoves, T = R.HuntTurn = {}, PI = Math.PI, SET = 'h_turn', INK = 1, Q = R.Pal.R7, WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var sfx = M.sfx, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  function sgn(v) { return v < 0 ? -1 : 1; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(c) { return R.Pal.hex[c]; }

  // ================================================================ swords in a body of yours: hilts out of the back, the points out in front
  // [degrees from the spine, backwards; how far out the guard stands; how far down the spine it went in]
  var IN = [[30, 17, 3], [64, 16, 5.4], [4, 18, 1.4], [90, 17, 8], [47, 20, 4], [17, 20, 2]];
  (function () {
    var B = R.Rig7 && R.Rig7.BODY && R.Rig7.BODY.ash7, C, draw, live, n = 0, lag = 0, quiet = false; if (!B) return; C = R.Rig7.C; draw = B.draw; live = B.live;
    T.mine = [];                                                                            // while you choose: where they stand (x forward, y up, from the feet), so that the place can lay them down behind you, thin; you yourself stay one clear shape
    B.live = function (P, s, a) { var c = R.Scenes.hfight; n = a.mine7 || 0; quiet = n > 1 && !!(c && c.picking) && !(c.stage && c.stage.busy); T.mine.length = 0; if (live) live.call(this, P, s, a); if (a.bare) P[15] = 0.02; };      // bare: he has given his sword away
    B.draw = function (C2, K) {
      var i, q, a, dx, dy, x, y, r, m = clamp(K.cos * 1.7, -1, 1), sg = m < 0 ? -1 : 1, base = Math.atan2(K.U[1], K.U[0]);
      lag += (clamp((K.vx || 0) * 0.06, -16, 16) - lag) * 0.2;
      for (i = 0; i < n && i < 6; i++) {
        q = IN[i]; a = base + (q[0] + lag * (1 - i * 0.12)) * sg * PI / 180; dx = cos(a); dy = sin(a); r = q[1]; x = K.neck[0] - K.U[0] * q[2]; y = K.neck[1] - K.U[1] * q[2]; if (dy < -0.2) r = Math.max(5, Math.min(r, (y - 1.6) / -dy - 7)); if (quiet) { T.mine.push([x, y, dx, dy, r]); continue; }
        C.next(); C.line(x, y, x + dx * r, y + dy * r, WHITE, 2); x += dx * r; y += dy * r;
        C.next(); C.line(x + dx * 2, y + dy * 2, x + dx * 9, y + dy * 9, INK, 3); C.line(x - dy * 3.6, y + dx * 3.6, x + dy * 3.6, y - dx * 3.6, RED, 3);
      }
      draw.call(this, C2, K);
      if (!quiet) for (i = 0; i < n && i < 6; i++) if (i !== 2 && i !== 5) { q = IN[i]; a = base + (q[0] * 0.7 + 150) * sg * PI / 180; dx = cos(a); dy = sin(a); x = K.neck[0] - K.U[0] * (q[2] + 1); y = K.neck[1] - K.U[1] * (q[2] + 1); C.next(); C.line(x + dx * 4.4, y + dy * 4.4, x + dx * 9.4, y + dy * 9.4, WHITE, 1); }
      n = 0;
    };
  })();

  // ================================================================ what lies and flies in this place: the line a dragged blade leaves, three swords more in the ground, thrown ones
  var A = T.aux = { lines: [], held: [], air: [], put: [], cuts: [] };
  // a sword, point at x, y, looking along a. Ink round it: it is on paper and on black
  T.sword = function (g, x, y, a, len, c, hilt, rim, z) {
    var dx = cos(a), dy = sin(a), i, p, w, n = Math.round(len), q = Math.round(len * 0.27), pass; z = z || 1; if (rim === undefined) rim = INK;
    for (pass = 0; pass < 2; pass++) for (i = 0; i <= n; i++) {
      p = pass ? 0 : 1; w = (i < 4 ? 1 : 2) * z; g.fillStyle = hex(!pass ? rim : i < n - q ? c : hilt); g.fillRect(Math.round(x - dx * i * z - w / 2) - p, Math.round(y - dy * i * z - w / 2) - p, w + p * 2, w + p * 2);
      if (i === n - q) for (w = -4; w <= 4; w++) g.fillRect(Math.round(x - dx * i * z - dy * w * z) - p, Math.round(y - dy * i * z + dx * w * z) - p, 2 * z + p * 2 - (z > 1 ? 0 : 1), 2 * z + p * 2 - (z > 1 ? 0 : 1));
    }
  };
  A.step = function (dt, rdt) {
    var i, b, u, S = T.S; for (i = A.cuts.length - 1; i >= 0; i--) if ((A.cuts[i].t += dt) > 0.42) A.cuts.splice(i, 1);
    if (A.stark > 0 && (A.stark -= rdt) <= 0 && S && S.st.wild7) { S.st.wild = null; S.st.wild7 = false; } for (i = A.air.length - 1; i >= 0; i--) { b = A.air[i]; b.t += dt; u = Math.min(1, b.t / b.T); b.x = b.x0 + (b.x1 - b.x0) * (b.e ? b.e(u) : u); b.y = b.y0 + (b.y1 - b.y0) * (b.e ? b.e(u) : u) - 4 * b.h * u * (1 - u); b.a = b.spin ? b.a + b.spin * dt : Math.atan2(b.y - b.py, b.x - b.px) || b.a; b.px = b.x; b.py = b.y; if (u >= 1) { A.air.splice(i, 1); if (b.stick) { A.put.push({ x: b.x1, a: b.stick === true ? PI / 2 - 0.2 : b.stick }); if (A.put.length > 5) A.put.shift(); } if (b.end) b.end(); } }
  };
  A.draw = function (g, layer, fy, ox) {
    var i, l, x, w, black = 0; if (layer === 0) {
      for (i = 0; i < A.lines.length; i++) { l = A.lines[i]; x = Math.round(Math.min(l[0], l[1]) - ox); w = Math.round(abs(l[1] - l[0])); g.fillStyle = hex(RED); g.fillRect(x, fy + 3, w, 1); g.fillStyle = hex(INK); g.fillRect(x, fy + 2, w, 1); for (black = 5; black < w; black += 13) g.fillRect(x + black, fy + 1, 2, 1); }
      for (i = 0; i < A.held.length; i++) T.sword(g, A.held[i].x - ox, fy + 3, A.held[i].a, 32, WHITE, INK, INK); for (i = 0; i < A.put.length; i++) T.sword(g, A.put[i].x - ox, fy + 3, A.put[i].a, 32, WHITE, INK, INK);
    } else if (layer === 2) {
      for (i = 0; i < A.cuts.length; i++) { l = A.cuts[i]; w = l.t / 0.42; g.fillStyle = hex(l.c); black = Math.ceil(Math.max(abs(l.x1 - l.x0), abs(l.y1 - l.y0))); for (var j = Math.round(black * Math.max(0, w * 1.6 - 0.6)); j <= black * Math.min(1, w * 6); j++) { x = j / black; var th = Math.max(1, Math.round(5 * sin(x * PI) * (1 - w * w))); g.fillRect(Math.round(l.x0 + (l.x1 - l.x0) * x - ox - th / 2), Math.round(fy + l.y0 + (l.y1 - l.y0) * x - th / 2), th, th); } }
      for (i = 0; i < A.air.length; i++) { l = A.air[i]; T.sword(g, l.x - ox, fy + l.y, l.a, 32, WHITE, RED, INK); }
    }
  };
  function fly(x0, y0, x1, y1, t, o) { var b = { x0: x0, y0: y0, x1: x1, y1: y1, x: x0, y: y0, px: x0, py: y0, t: 0, T: t, h: 0, a: Math.atan2(y1 - y0, x1 - x0), spin: 0 }, k; for (k in o) b[k] = o[k]; A.air.push(b); return b; }
  // a blade is dragged by a: its line grows behind it
  function drag(a, on) { var l = a.line7; if (!on) { a.line7 = null; return; } if (!l || abs(l[1] - a.x) > 30) { l = a.line7 = [a.x, a.x]; A.lines.push(l); if (A.lines.length > 14) A.lines.shift(); } if ((l[1] - l[0]) * (a.x - l[1]) < 0) { l = a.line7 = [a.x, a.x]; A.lines.push(l); if (A.lines.length > 14) A.lines.shift(); } l[1] = a.x; }
  T.drag = drag;

  // ================================================================ the place. It climbs with the swords (S.turn, the fuller of the two bodies): nothing moves; it cracks; at three the sun breaks; at four it comes
  // apart; at five everything there is moves. And the more swords there are in the two of them, the fewer stand round them
  var PL = R.HuntPlace, W = PL.pen, HOW = PL.how, NIGHT = W.INK, WHOLE = [[-2.55, -0.62], [-0.62, 0.35], [0.35, 1.3], [1.3, 2.35], [2.35, 3.2], [3.2, 3.73]], BRK = [0, 0, 0, 0], DIM = 0, WIND = 0;
  function wedge(g, c, x, y, r, a0, a1) { var q = [x, y], i, n = 5; for (i = 0; i <= n; i++) q.push(x + cos(a0 + (a1 - a0) * i / n) * r, y + sin(a0 + (a1 - a0) * i / n) * r); W.poly(g, c, q); }
  function clear(v, x, r) { return (v.st.p.hidden || abs(x - v.st.p.x + v.cx) > r) && (v.st.r.hidden || abs(x - v.st.r.x + v.cx) > r); }
  T.place = function (g, v) {
    var box = W.box, noise = W.noise, V = v.st.r, P = v.st.p, n = v.S && v.S.turn || { p: 0, r: 0 }, lv = Math.max(n.p, n.r), all = n.p + n.r, t, i, j, x, y, l, a, u, e, sx = 90 - v.cx * 0.06, sy = v.fy - 62, r = 68, hz = v.fy - 12, row, wild, d = V.x > P.x ? -1 : 1, X;
    // you choose: the sky goes dark behind the two of you, in two steps, and whatever flies in it stands still
    i = R.Scenes.hfight; i = i && i.picking && !(v.S && v.S.busy) && all > 0 ? 1 : 0; DIM = clamp(DIM + (i ? 1 : -1) * v.dt * 5, 0, 1); WIND += v.dt * (1 - DIM); t = WIND; var SKY = DIM > 0.2 ? W.PAPER : WHITE, EDGE = RED, CORE = RED, VEIN = DIM > 0.2 ? SKY : W.PAPER;
    for (i = 0; i < 4; i++) BRK[i] += ((lv >= [1, 3, 4, 5][i] ? 1 : 0) - BRK[i]) * Math.min(1, v.dt * 3.4); wild = BRK[3]; box(g, NIGHT, 0, 0, 180, v.fy + v.bot);
    if (lv) for (i = 0; i < 8 + lv * 5; i++) { x = ((noise(i) * 220 - t * (3 + lv * lv * 2.4 + i % 3 * 3)) % 220 + 220) % 220 - 20; box(g, W.G1, x, noise(i + 7) * (hz - 10), 6 + i % 5 * (4 + lv * 2), 1); }
    if (BRK[1] < 0.02) {
      W.disc(g, EDGE, sx, sy, r + 4, 4); W.disc(g, SKY, sx, sy, r, 9); for (i = 0; i < 12; i++) box(g, VEIN, sx - 50 + noise(i) * 60, sy - 50 + i * 9, 10 + noise(i + 5) * 30, 2);
      for (i = 0; i < Math.min(4, all); i++) { a = [-0.95, -2.2, -1.5, -0.25][i]; x = sx + cos(a) * (r + 4); y = sy + sin(a) * (r + 4); W.bar(g, NIGHT, x, y, sx + cos(a + 0.12) * r * 0.55, sy + sin(a + 0.12) * r * 0.55, 3); W.bar(g, NIGHT, sx + cos(a + 0.12) * r * 0.55, sy + sin(a + 0.12) * r * 0.55, sx + cos(a - 0.1) * r * 0.2, sy + sin(a - 0.1) * r * 0.2, 1); }      // the cracks come from above: down where the two of them stand it stays white
    } else {                                                                               // six pieces round a red heart
      e = BRK[1]; u = BRK[2]; W.disc(g, DIM > 0.2 ? Q.cloth[1] : DARK, sx, sy, 30 + 24 * u, 5); W.disc(g, CORE, sx, sy, 24 + 24 * u + sin(t * 5) * 3 * wild, 7);
      for (i = 0; i < 6; i++) { l = WHOLE[i]; a = (l[0] + l[1]) / 2; x = e * (5 + noise(i + 4) * 5) + u * (10 + noise(i + 2) * 10) + wild * (12 + 9 * sin(t * 1.7 + i * 2)); y = wild * 0.16 * sin(t * 1.1 + i * 1.7) + u * (noise(i) - 0.5) * 0.16; X = sx + cos(a) * x; j = sy + sin(a) * x * 0.9; wedge(g, EDGE, X, j, r + 4, l[0] + y, l[1] + y); wedge(g, SKY, X + cos(a) * 1.5, j + sin(a) * 1.5, r - 1, l[0] + y + 0.02, l[1] + y - 0.02); W.bar(g, VEIN, X + cos(a + y) * 24, j + sin(a + y) * 24, X + cos(a + 0.2 + y) * 52, j + sin(a + 0.2 + y) * 52, 2); }
      if (u > 0.1) for (i = 0; i < 14; i++) { a = noise(i) * 6.28 + t * wild * 0.5; x = r * (0.5 + noise(i + 9) * 0.9) + u * 16; W.box(g, i % 3 ? SKY : EDGE, sx + cos(a) * x, sy + sin(a) * x, 2 + i % 3, 2 + i % 2); }
    }
    box(g, NIGHT, 0, hz, 180, v.bot + 12); if (wild < 0.05) box(g, WHITE, 0, hz, 180, 1); else for (i = -4; i < 46; i++) { y = 4 * wild * sin(i * 0.35 - t * 6) - 2 * wild; box(g, NIGHT, i * 4, hz + y, 4, 9); box(g, WHITE, i * 4, hz + y, 4, 1); }
    for (row = 0; row < 4; row++) for (j = -1; j < [30, 20, 9, 6][row]; j++) {
      if (noise(j * 7 + row * 13) < all * 0.055) continue; l = [9, 16, 44, 64][row]; x = ((j * [7, 11, 26, 38][row] + noise(j + row * 40) * 9 - v.cx * [0.25, 0.5, 1.15, 1.4][row]) % 210 + 210) % 210 - 15; y = [hz + 2, hz + 7, v.fy + 48, v.fy + 92][row] + noise(j + row * 9) * 5;
      if (row === 2 && abs(x - 90) < 50 || row < 2 && all > 1 && !clear(v, x, 16 + all * 2)) continue; a = (noise(j * 5 + row * 7) - 0.5) * 0.6; if (wild > 0.02 && row < 3) { u = (t * (0.16 + noise(j + 3) * 0.2) + noise(j + row * 17)) % 1; y -= u * wild * (120 + 60 * row); a += u * wild * (noise(j + 8) - 0.5) * 9; if (y < 30) continue; }      // at five they leave the ground
      W.sword(g, x, y, l * (0.8 + noise(j * 3 + row) * 0.4), a, row > 1 ? 2 : 1, row === 0 ? W.G2 : row === 1 ? W.G3 : W.PAPER, row === 0 ? W.G2 : row === 1 ? W.G2 : W.G3, row > 0 ? NIGHT : null);
    }
    HOW.grooves(g, v, WHITE, W.G2); HOW.shadow(g, v, P, WHITE, 1.5 * d, all > 5 ? 0.7 : 1.1); HOW.shadow(g, v, V, W.G1, 0.8 * d, 0.4);
    HOW.SUN.x = sx + v.cx; HOW.SUN.y = sy - v.fy; HOW.SUN.r = r; HOW.ink(function (yy, q) { if (yy > -12) { q[0] = q[1] = 0; } else HOW.round(yy, q); }, true);
    if (T.mine.length && !P.hidden) for (e = P.flip ? -1 : 1, i = 0; i < T.mine.length; i++) {                                  // yours, while you choose
      l = T.mine[i]; x = P.x - v.cx + l[0] * e; y = v.fy + P.y - l[1]; a = l[2] * e; u = -l[3]; X = x + a * (l[4] + 7); j = y + u * (l[4] + 7); W.bar(g, NIGHT, x, y, X, j, 3); W.bar(g, W.G3, x, y, x + a * l[4], y + u * l[4], 1); W.bar(g, WHITE, x + a * (l[4] + 2), y + u * (l[4] + 2), X, j, 2); x += a * l[4]; y += u * l[4]; W.bar(g, RED, x - u * 3, y + a * 3, x + u * 3, y - a * 3, 1);
    }
    [V, P].forEach(function (f) { if (all > 2 && DIM < 0.4) { HOW.outline(g, { cx: v.cx - 1, fy: v.fy, st: v.st }, f, f === V ? RED : NIGHT, 8); HOW.outline(g, { cx: v.cx + 1, fy: v.fy - 1, st: v.st }, f, f === V ? RED : NIGHT, 8); } HOW.outline(g, v, f, WHITE); });      // with many swords in them: a second line, red round him, ink round you. While you choose only the one
  };
  PL.show.turn = T.place; T.calm = function () { DIM = 0; BRK[0] = BRK[1] = BRK[2] = BRK[3] = 0; };

  // who has how many, as far as it has been shown. The place, his back and yours follow
  function count(sc) { var F = sc.F; return { p: F.mineAll - F.mine, r: F.all - F.swords }; }
  function show(S, sc, p, r) { S.P.mine7 = p; S.turn = { p: p, r: r }; M.opts.shed = 6 - r; M.opts.karma.time = 1 - Math.min(0.94, (p + r) / 13); A.held.length = Math.min(A.held.length, 3 - Math.min(3, p)); }
  function hook(S, sc) {
    var st = S.st, n, was; if (S.turned === sc.F) return; S.turned = sc.F; T.S = S;
    if (!st.turn7) { was = st.setAct; st.turn7 = true; st.setAct = function () { if (st.wild7) { st.wild = null; st.wild7 = false; } st.aux = null; delete st.p.mine7; st.p.bare = false; M.opts.karma.time = 1; R.Art.rank8 = null; return was.apply(st, arguments); }; }
    A.lines.length = A.air.length = A.put.length = A.cuts.length = 0; T.calm(); A.held = [{ x: 14, a: PI / 2 + 0.14 }, { x: -9, a: PI / 2 - 0.1 }, { x: 30, a: PI / 2 + 0.06 }]; st.aux = A; S.orb = null; n = count(sc); show(S, sc, n.p, n.r); R.Art.rank8 = [0, 2, 4, 1, 5, 3];      // the ones that go in first stand away from his face, the one over his head comes last
  }
  T.count = count; T.show = show; T.hook = hook;

  // ================================================================ between the blows
  // Even: they circle each other, step for step. Somebody is ahead: he walks upright and drags the blade, the other gives ground, limps, and at last he turns and runs.
  // With two swords in him or more he stands and walks upright: his head stays clear of the hilts. Neither of them comes near the edge of the picture.
  function rest(S, dt) {
    var o = S.orb, P = S.P, V = S.V, k = S.kit, lead, u, a, b, x, y, m, st = S.st, d; if (!dt || S.held || S.over) return;
    if (!S.turned || S.turned !== R.Scenes.hfight.F) hook(S, R.Scenes.hfight); a = count(R.Scenes.hfight); if (a.p !== S.turn.p || a.r !== S.turn.r) show(S, R.Scenes.hfight, a.p, a.r);
    if (R.HuntChase && R.HuntChase.dread) R.HuntChase.dread(S, dt);                          // your time runs out (hunt_chase.js)
    S.pace = { a: P, t: 1e9 };                                                             // the stage's own pacing stands still
    if (!o) o = S.orb = { t: 0, n: 0, k: 'wait', T: 0.35 }; o.t += dt; lead = S.turn.r - S.turn.p; m = (P.x + V.x) / 2;
    if (o.t >= o.T) {
      o.n++; o.t = 0; if (S.lame) { S.lame = 0; } P.y = V.y = 0; o.m = m; o.s = V.x - P.x; o.dir = o.n & 1 ? 1 : -1;
      if (!lead || o.n % 4 === 0) { o.k = 'orbit'; o.T = 2.1; k.play(P, S.turn.p > 1 ? 'walk' : 'stalk'); k.play(V, S.turn.r > 1 ? 'walk' : 'stalk'); }
      else { a = lead > 0 ? P : V; b = a === P ? V : P; d = sgn(b.x - a.x); o.a = a; o.b = b; o.d = d; o.k = abs(lead) > 1 && o.n % 3 === 1 ? 'run' : 'press'; o.T = o.k === 'run' ? 1.9 : 1.7; a.flip = d < 0; k.play(a, 'walk'); o.far = Math.max(0, Math.min(22, d > 0 ? 128 - b.x : b.x - 52)); if (o.k === 'run') { b.flip = d < 0; k.play(b, 'sprint'); } else { b.flip = d > 0; k.play(b, 'crack', 0.4, 1, 3); } }
    }
    if (o.k === 'orbit') {                                                                 // one goes by nearer to you, the other behind him; and back
      u = o.t / o.T; y = sin(u * 2 * PI) * o.dir; x = 96 - 44 * abs(sin(u * PI * 2)); m = o.m + (90 - o.m) * u; if (x < o.s) x = Math.max(x, o.s - 60 * o.t); if (u > 0.85) x = 88; x = (V.x - P.x) + clamp(x - (V.x - P.x), -120 * dt, 120 * dt);
      P.x = m - x / 2; V.x = m + x / 2; P.y = y * 7; V.y = -y * 7 > 0 ? -y * 7 : 0; if (P.y < 0) P.y = 0; st.top = y > 0 ? 'p' : 'r'; P.flip = false; V.flip = true;
      if ((o.foot = (o.foot || 0) + dt) > 0.5) { o.foot = 0; sfx('step', 0.8, 0.5); }
    } else if (o.k === 'press') {
      a = o.a; b = o.b; u = Math.min(1, o.t / 1.2); a.x += o.d * o.far / 1.2 * dt * (u < 1 ? 1 : 0); drag(a, u < 1 && o.far > 2);
      y = Math.floor(o.t / 0.4); if (y !== o.y) { o.y = y; if (y < 3) { k.go(b, b.x + o.d * (o.far / 3 + 1), 0.16, k.eOut); k.play(b, y & 1 ? 'walk' : 'crack', 0.38, y & 1 ? 0 : 1, 3); sfx('step', y & 1 ? 1.2 : 0.7, 0.6); if (a === V) sfx('hunt_step', 1, 0.5); } else { k.play(a, 'stand', 0.2); k.play(b, 'stand', 0.3); } }      // a limp: short, long
    } else if (o.k === 'run') {
      a = o.a; b = o.b; if (o.t < 0.42) b.x += o.d * 130 * dt; else if (!o.back) { o.back = true; b.flip = o.d > 0; k.play(b, 'skid', 0.4); b.skid = 0.3; sfx('hunt_breath', b === P ? 1 : 0.6, 0.6); }
      if (o.t > 0.95 && o.back !== 2) { o.back = 2; k.play(b, 'stand', 0.3); } if (o.t < 1.7) { a.x += o.d * 30 * dt; drag(a, true); } if (o.t + dt >= o.T) o.back = false;
      if (abs(b.x - a.x) > 118) b.x = a.x + o.d * 118; if (b.x > 146) b.x = 146; if (b.x < 34) b.x = 34; if ((b.x - a.x) * o.d < 60) a.x = b.x - o.d * 60;
    } else if (!o.up) { o.up = true; if (S.turn.r > 1 && V.clip === 'idle') k.play(V, 'stand', 0.2); if (S.turn.p > 1 && P.clip === 'idle') k.play(P, 'stand', 0.2); }
    if (V.x > 132) V.x -= Math.min(V.x - 132, 60 * dt); if (P.x < 46) P.x += Math.min(46 - P.x, 60 * dt);
  }
  R.Classic.sets[SET].rest = rest;

  // ================================================================ the vocabulary
  // how far apart their feet are when a clip of his (r) or yours (p) touches
  var AT = { p: { strike: 34, slash2: 34, thrust: 42, low: 30, pommel: 34, kick: 32, spincut: 32, aerial: 32, iaidraw: 36 }, r: { strike: 46, slash2: 46, thrust: 58, low: 44, pommel: 38, kick: 44, spincut: 44, aerial: 42, iaidraw: 48 } };
  // (h, heavy, is only a note here: in this stage every blow is one, so none is rarer than the others)
  function add(cell, id, who, flags, fn) {
    R.Classic.add(SET, cell, id, who, flags.replace('h', ''), function* (c, a, L, d, S) {
      var e, P = S.P, V = S.V, k = S.kit; drag(P); drag(V); S.orb = null; [P, V].forEach(function (f) { if (f.y > 0 || f.y < 0 && f.y > -7) { k.halt(f); f.y = 0; f.airborne = false; } f.back7 = 0; }); c.pow = clamp(c.pow, 0.8, 1.28); c.nopeak = true; T.card = { SS: INK, GG: WHITE, FF: RED }[cell]; c.at = function (f, clip) { return AT[f === P ? 'p' : 'r'][clip]; };
      try { yield* fn(c, a, L, d, S); } finally { P.bare = V.bare = false; P.free = V.free = P.sink = V.sink = P.hidden = V.hidden = false; P.trail = V.trail = 0; k.ts(1); if (S.st.wild7) { S.st.wild = null; S.st.wild7 = false; } }
      e = R.Scenes.hfight.last; if (e && e.ev && (e.ev.indexOf('sword') >= 0 || e.ev.indexOf('stab') >= 0)) S.stay = true;      // a sword goes in: no walk back to the marks first
    });
  }
  T.add = add;
  function near(S, z, x) { var m = S.kit.cam; m.zf = z || 0; m.hold = x === undefined ? null : x; m.fast = z ? 9 : 6; }
  function face(a, b) { a.flip = b.x < a.x; }
  function rad(d, a) { return d > 0 ? a : PI - a; }
  function down(k, a) { k.halt(a); a.y = 0; a.airborne = false; a.land = ''; }
  // the second body of a double hit goes the same way as the first: thrown, turned white, bled
  function knock(S, a, how, dist, h, d) {
    var k = S.kit; k.halt(a); a.white = 30; a.hurt = 0.09; a.flip = d > 0; a.trail = 0.2; k.blood(a.x, a.y - 22, 9, d > 0 ? -0.35 : PI + 0.35);
    if (how === 'launch') { k.play(a, 'launch', 0.3); k.hop(a, a.x + d * dist, h || 26, 0.36); a.land = 'tumble'; } else { k.play(a, 'hit', 0.34, 1, 2); k.go(a, a.x + d * dist, 0.36, k.eOut); a.skid = 0.4; }
  }
  // both bodies are hit in one moment. dv: which way he goes; you go the other way
  function* both(c, S, how, dist, h, dv, dp, z) { var k = S.kit, a; c.nopeak = true; c.pow = 1.28; a = T.card || INK; stark(S, 'x', z || 2, a, a === INK ? 26 : -30, 0.06); sfx('final_blow', 0.9, 0.7); sfx('cut_big', 0.8, 0.8); M.buzz([50, 30, 50]); k.hold(0.17); yield 0.02; k.blow(c, how, dist, h, dv); knock(S, S.P, how, dist, h, dp === undefined ? -dv : dp); k.shake(6); k.punch(0.2); }
  // the held picture of a hit. Two colours: who is hit is light, who hits is black, there is empty space between them, and a blade across it. who: 'p' 'r' is hit, 'x' both.
  // bg RED: one page in red; else it is cut in two along a slanted line, each half in the other's colour. tilt: how slanted; sec: how long after the stop
  function stark(S, who, z, bg, tilt, sec) {
    var st = S.st, P = S.P, V = S.V, m = st.cam; if (!st.wild7) A.zt = m.zt; st.wild7 = true; A.stark = sec; m.zt = 1; m.punch = 0;
    st.wild = function (g, h) {
      R.Lens7.look.whole = 1; var y = Math.round(h * 0.56), i, q, w, a, u, d = sgn(V.x - P.x), D = clamp(abs(V.x - P.x) * z, 78, 100), hi = (P.y + V.y) / 2, j = Math.floor((R.Engine.real || 0) * 30) % 2 ? 1 : -1, light = who === 'r' ? V : P, dark = light === P ? V : P, e = light === P ? -d : d, n = P.mine7, sh = R.Art.shed8, X, Y;
      function at(f) { return [90 + (f === V ? d : -d) * D / 2 + j, y + clamp((f.y - hi) * z, -40, 40)]; }
      function side(x, yy) { return (x - 90 - tilt * (yy - y + 40) / 160) * e > 0; }                                          // is this the half of the light one
      var SH = R.HuntSheets, no = Math.floor(P.x + V.x) & 7; if (bg === RED) SH.burst(g, 90, y - 40, 1, no); else {      // two pages torn along one line, and the blow in both
        q = 90 + tilt * (40 - y) / 160; w = 90 + tilt * (h - y + 40) / 160; SH.page(g, e > 0 ? 'day' : 'pit'); g.save(); g.beginPath(); g.moveTo(181, 0); g.lineTo(q, 0); for (i = 0; i < 24; i++) { a = (i + 0.5) / 24; g.lineTo(q + (w - q) * a + (R.Grit.h(i, no, 5) - 0.5) * 11, a * h); } g.lineTo(w, h); g.lineTo(181, h); g.closePath(); g.clip(); SH.page(g, e > 0 ? 'pit' : 'day'); g.restore();
        SH.spark(g, 90, y - 40, 104, no);
      }
      for (i = 0; i < 22; i += 2) { a = i * 0.2856 + (i & 1) * 0.1; for (q = 84 + (i * 37 % 40); q < 230; q += 2) { w = 1 + (q - 60) * 0.02 | 0; X = 90 + cos(a) * q; Y = y - 40 + sin(a) * q; g.fillStyle = hex(bg === RED ? INK : side(X, Y) ? WHITE : INK); g.fillRect(Math.round(X), Math.round(Y), w, w); } }
      SH.strip(g, 'pitch', no * 40, y + 52);
      P.mine7 = 0; R.Art.shed8 = 6; P.t += 0.01; V.t += 0.01;                               // the swords in their backs are not in this picture: only the one that counts
      [dark, light].forEach(function (f) { var c = f === light ? WHITE : INK, o = f === light ? INK : WHITE; if (f.hidden) return; q = at(f); g.save(); g.translate(Math.round(q[0]), Math.round(q[1])); g.scale(z, z); for (i = 0; i < 8; i++) R.Art.live7(g, f, [1, -1, 0, 0, 1, -1, 1, -1][i], [0, 0, 1, -1, 1, 1, -1, -1][i], st.clock, i ? 3 : 1, o); R.Art.live7(g, f, 0, 0, st.clock, 1, c); g.restore(); });
      P.mine7 = n; R.Art.shed8 = sh; q = at(light); w = at(dark); q[1] -= (light === V ? 25 : 18) * z; w[1] -= (dark === V ? 27 : 19) * z; a = Math.atan2(q[1] - w[1], q[0] - w[0]); u = bg === RED ? WHITE : RED;
      if (who === 'x') { T.sword(g, q[0] + e * 15, q[1] - 9, a, (D + 8) / 2, u, u, INK, 2); T.sword(g, w[0] - e * 15, w[1] + 11, a + PI, (D + 8) / 2, u, u, INK, 2); } else T.sword(g, q[0] + e * 19, q[1] + 2, a, (D + 12) / 2, u, u, INK, 2);
      return true;
    };
  }
  T.stark = stark;
  T.both = both; T.near = near; T.fly = fly; T.sgn = sgn; T.down = down;

  // ================================================================ STRIKE beats Feint
  // The same step, the same step, the same sword over the head. One of the two does not mean it
  add('S', 'mirror', 'x', 'h', function* (c, A1, L, d, S) {
    var k = S.kit, m = (A1.x + L.x) / 2, i, w = c.at(A1, 'strike');
    for (i = 0; i < 2; i++) { k.play(A1, 'dash', 0.12); k.play(L, 'dash', 0.12); k.go(A1, m - d * (38 - i * 5), 0.13, k.eOut); k.go(L, m + d * (38 - i * 5), 0.13, k.eOut); sfx('step', 1 - i * 0.2, 1); yield 0.13; k.play(A1, i ? 'tell_S' : 'land', 0.12); k.play(L, i ? 'tell_S' : 'land', 0.12); if (!i) { k.go(A1, m - d * 46, 0.1); k.go(L, m + d * 46, 0.1); } yield 0.11; }
    near(S, 1.5, m); sfx('hunt_silence', 1, 0.6); yield 0.16; k.play(L, 'feint', 0.24, 0, 2); k.go(L, m + d * 30, 0.16, k.eIO); k.ghost(L, 0, 0.2); yield 0.09;
    k.cut(A1, 'strike', 0.1); A1.trail = 0.3; k.go(A1, m + d * (30 - w), 0.1, k.eIn); yield 0.1; k.line(A1.x + d * w * 0.8, -92, A1.x + d * w, -2, 5, 0.18); k.arc(A1, 0, 40, 1); near(S);
    k.blow(c, 'slam', 26, 0, d); k.scar(L.x - 16, 34, d); k.shake(5); yield 0.16; k.go(A1, A1.x + d * 9, 0.2, k.eOut); yield 0.34;
  });
  // They run at each other and go by. Nobody has moved, it seems. Then one of them has been cut for some time
  add('S', 'pass', 'x', '', function* (c, A1, L, d, S) {
    var k = S.kit, m = (A1.x + L.x) / 2, y;
    k.play(A1, 'dash', 0.1); k.play(L, 'dash', 0.1); k.go(A1, m - d * 56, 0.14, k.eOut); k.go(L, m + d * 56, 0.14, k.eOut); yield 0.14; k.puff(A1.x, -d * 60, true); k.puff(L.x, d * 60, true);
    k.play(A1, 'sprint'); k.play(L, 'sprint'); A1.trail = L.trail = 0.4; k.go(A1, m - d * 8, 0.14, k.eIn); k.go(L, m + d * 8, 0.14, k.eIn); sfx('dash'); yield 0.13;
    k.play(A1, 'iai'); k.play(L, 'feint', 0.16, 2, 4); k.go(A1, m + d * 58, 0.2, k.eOut); k.go(L, m - d * 58, 0.2, k.eOut); A1.trail = L.trail = 0.2; A1.skid = L.skid = 0.3; k.line(m - d * 66, -23, m + d * 70, -25, 4, 0.2); sfx('cut_big', 1.2, 0.8); k.hold(0.05); yield 0.2;
    k.play(L, 'land', 0.2); sfx('hunt_silence', 1, 0.8); near(S, 1.25, m); yield 0.34;                      // back to back, and quiet
    y = L.y; k.blow(c, 'break', 10, 0, -d); L.flip = d > 0; k.line(L.x + d * 20, y - 12, L.x - d * 26, y - 40, 4, 0.2, RED); k.blood(L.x, -26, 16, -PI / 2); yield 0.14; k.play(L, 'kneel', 0.22); near(S); yield 0.14; A1.flip = d > 0; k.play(A1, 'idle', 0.2); yield 0.1;
  });
  // The lie was only there to turn round and run. It is no use: the other one runs faster
  add('S', 'rundown', 'x', 'h', function* (c, A1, L, d, S) {
    var k = S.kit, w = c.at(A1, 'strike'), i, x;
    k.play(L, 'feint', 0.2, 0, 2); k.go(L, L.x - d * 8, 0.14, k.eIO); k.play(A1, 'tell_S', 0.16, 0, 1); yield 0.16; L.flip = d < 0; k.play(L, 'sprint'); L.trail = 0.6; k.go(L, L.x + d * 116, 0.52, k.eLin); k.puff(L.x, -d * 60, true); yield 0.1;
    k.play(A1, 'sprint'); A1.trail = 0.6; x = L.mx1; k.go(A1, x - d * (w + 26), 0.36, k.eIn); for (i = 0; i < 3; i++) { sfx('step', 0.6 + i * 0.2, 1); yield 0.11; }
    k.play(A1, 'leap', 0.06); k.lift(A1, -24, 0.1, k.eOut); k.go(A1, x - d * (w + 4), 0.12, k.eLin); yield 0.08; k.cut(A1, 'aerial', 0.1); yield 0.1;
    k.line(L.x - d * 26, -78, L.x + d * 10, -4, 5, 0.18); k.lift(A1, 0, 0.09, k.eIn); k.blow(c, 'skid', 34, 0, d); L.flip = d < 0; k.play(L, 'tumble', 0.4); L.skid = 0.6; k.scar(L.x, 40, d); A1.land = 'land'; yield 0.44;
  });
  // Up together, belly to belly. The one who lies up there comes down first
  add('S', 'spike', 'x', 'h', function* (c, A1, L, d, S) {
    var k = S.kit, m = (A1.x + L.x) / 2, w = c.at(A1, 'spincut'), i;
    k.play(A1, 'land', 0.12); k.play(L, 'land', 0.12); yield 0.12; k.play(A1, 'leap', 0.12); k.play(L, 'leap', 0.12); k.puff(A1.x, -d * 50, true); k.puff(L.x, d * 50, true); A1.trail = L.trail = 0.6; k.go(A1, m - d * 17, 0.3, k.eOut); k.go(L, m + d * 17, 0.3, k.eOut); k.lift(A1, -76, 0.32, k.eOut); k.lift(L, -70, 0.32, k.eOut); sfx('leap'); yield 0.22;
    k.play(L, 'flip', 0.3, 0, 4); k.go(L, m + d * 28, 0.26, k.eIO); k.play(A1, 'spin', 0.2); k.go(A1, m + d * (28 - w), 0.2, k.eIO); k.lift(A1, -88, 0.18, k.eOut); yield 0.12; k.ts(0.4); yield 0.05; k.ts(1);
    k.cut(A1, 'spincut', 0.09); yield 0.09; k.slash(A1.x + d * 12, A1.y - 16, 42, rad(d, 0.6), d, 11, 1, 1); k.line(L.x, L.y - 20, L.x + d * 6, 0, 6, 0.2); k.blow(c, 'launch', 1, 1, d); k.halt(L); L.land = ''; k.play(L, 'launch', 0.12); k.lift(L, 0, 0.11, k.eIn); yield 0.11;
    down(k, L); k.play(L, 'slam', 0, 1); k.ring(L.x, 0, 60, 0.22, 0.34, INK, 5); k.scar(L.x - 22, 44, 1); k.shake(8); k.kick(0, 10); k.hold(0.08); sfx('slam', 0.6, 1); for (i = -2; i < 3; i++) k.puff(L.x + i * 9, i * 60, true); k.burst('shard', L.x, -4, 10, -PI / 2, 2, 1.4); A1.trail = 0.3; k.play(A1, 'fall', 0.2); k.lift(A1, 0, 0.24, k.eIn); k.go(A1, L.x - d * 40, 0.24); yield 0.24; down(k, A1); k.play(A1, 'crouchland', 0.3); yield 0.34;
  });

  // ================================================================ GUARD beats Strike
  // Three blows, and at each one the other walks a step closer, upright. That was his walk
  add('G', 'walkin', 'x', '', function* (c, A1, L, d, S) {
    var k = S.kit, i, x = L.x - d * 6, w = c.at(L, 'strike'), y;
    for (i = 0; i < 3; i++) {
      k.cut(L, i === 1 ? 'slash2' : 'strike', 0.13 - i * 0.02); L.trail = 0.1; k.go(L, x + d * i * 12, 0.12, k.eIO); if (!i) k.go(A1, x - d * w, 0.13, k.eIn); else k.go(A1, x + d * (i * 12 - w + 2), 0.12, k.eIO); if (A1.clip !== 'parry') k.play(A1, 'guard', 0.12, 0, 1); yield 0.12;
      k.play(A1, i === 1 ? 'deflect' : 'parry', 0.14); y = i === 1 ? -22 : -36; k.spark((A1.x + L.x) / 2, y, 9, rad(d, -0.6), 1.6, 220); k.line(L.x - d * 6, y - 8, A1.x + d * 10, y + 4, 2, 0.09); k.hold(0.035); k.shake(1.4); sfx('parry', 0.8 + i * 0.12, 0.9); sfx('step', 0.6, 0.8); yield 0.08;
    }
    near(S, 1.5, A1.x + d * 20); k.play(L, 'stagger', 0.3, 0, 1); yield 0.1; k.cut(A1, 'pommel', 0.08); k.go(A1, L.x - d * c.at(A1, 'pommel'), 0.08, k.eIn); yield 0.08; k.blow(c, 'launch', 48, 18, d); k.ring(L.x - d * 6, -32, 24, 1, 0.16, WHITE, 4); near(S); yield 0.14; k.play(A1, 'stand', 0.3); yield 0.34;
  });
  // The wrist stops in the air. Then the whole of him follows it round, over a shoulder, and down behind
  add('G', 'wrist', 'x', 'h', function* (c, A1, L, d, S) {
    var k = S.kit, mine = A1 === S.P, D = 32, i, u, x0; k.cut(L, 'strike', 0.26); k.go(L, A1.x + d * (D + 10), 0.26, k.eIn); L.trail = 0.2; k.play(A1, 'tell_G', 0.2, 0, 1); yield 0.2;
    k.pair(A1, L, 'graspwrist', 'wristheld', D); sfx('guard_up', 0.6, 1); k.hold(0.09); k.shake(2); near(S, 1.5, A1.x + d * 16); yield 0.3;      // held. Both look at the hand
    sfx('whoosh_f', 0.5, 1); k.play(A1, 'hurl', 0.4, 0, 3); k.play(L, 'flung'); x0 = L.x; near(S); L.trail = 0.4;
    for (i = 0; i < 9; i++) { u = (i + 1) / 9; k.go(L, A1.x + d * (D * cos(u * PI) - 6 * u), 0.03, k.eLin); L.y = -(mine ? 34 : 46) * sin(u * PI); if (i === 4) A1.flip = d > 0; yield 0.028; }
    down(k, L); k.blow(c, 'slam', 8, 0, -d); down(k, L); k.play(L, 'slam', 0, 1); k.ring(L.x, 0, 56, 0.22, 0.32, INK, 5); k.shake(8); k.kick(0, 9); k.scar(L.x - 18, 38, -d); sfx('slam', 0.6, 1); k.burst('shard', L.x, -3, 8, -PI / 2, 2, 1.2); yield 0.2; k.play(A1, 'land', 0.3); k.go(A1, A1.x + d * 14, 0.3, k.eOut); yield 0.24;
  });
  // Stood in the ground, the blade does not give. What ran into it goes on without its feet, and gets a boot on the way
  add('G', 'stake', 'x', 'h', function* (c, A1, L, d, S) {
    var k = S.kit, x = A1.x; k.play(A1, 'tell_G', 0.3, 0, 3); k.play(L, 'dash', 0.1); k.go(L, L.x + d * 14, 0.12, k.eOut); yield 0.12; k.play(L, 'sprint'); L.trail = 0.5; k.go(L, x + d * 44, 0.2, k.eIn); sfx('dash', 0.8); yield 0.13; k.cut(L, 'low', 0.08); yield 0.08;
    sfx('clang', 0.5, 1); sfx('clash_g', 0.6, 0.8); k.spark(x + d * 13, -10, 16, -PI / 2, 2.4, 280); k.hold(0.08); k.shake(3); k.go(A1, x - d * 5, 0.2, k.eOut); k.play(L, 'flung'); k.hop(L, x - d * 34, 34, 0.32); L.trail = 0.3; yield 0.12;
    A1.flip = d > 0; k.play(A1, 'kick', 0.24, 0, 2); yield 0.14; k.ring(L.x, L.y - 18, 26, 1, 0.16, WHITE, 4); k.blow(c, 'launch', 64, 14, -d); L.flip = d < 0; k.line(A1.x, -20, L.x - d * 30, L.y - 20, 4, 0.14); yield 0.4;
  });
  // Under it, inside it: the arm comes down on a shoulder. Then one shove from the hip, and there is a street of dust
  add('G', 'inside', 'x', '', function* (c, A1, L, d, S) {
    var k = S.kit, i; k.cut(L, 'slash2', 0.22); k.go(L, A1.x + d * 46, 0.2, k.eIn); k.play(A1, 'guard', 0.18, 0, 1); yield 0.17; k.play(A1, 'land', 0.1); k.go(A1, L.x - d * 20, 0.08, k.eIn); k.slash(L.x - d * 10, -44, 34, rad(d, PI - 0.6), -d, 8, 0.8, 0); yield 0.07;
    k.tink(c, 10, 1, -30); k.play(A1, 'lock'); k.play(L, 'lock'); near(S, 1.5, (A1.x + L.x) / 2); for (i = 0; i < 3; i++) { k.go(A1, A1.x + d * 5, 0.07, k.eOut); k.go(L, L.x + d * 5, 0.07, k.eOut); sfx('step', 0.5, 0.8); k.shake(1); yield 0.08; }
    k.play(A1, 'uppercut', 0.22); yield 0.08; near(S); k.blow(c, 'skid', 74, 0, d); L.trail = 0.3; for (i = 0; i < 5; i++) { k.puff(L.x, d * 60, true); yield 0.05; } yield 0.2;
  });

  // ================================================================ FEINT beats Guard
  // The steps go on round him. Then they go the other way round
  add('F', 'round', 'x', '', function* (c, A1, L, d, S) {
    var k = S.kit, r = 46, t = 0, u, E = R.Engine, last = E.time, x = L.x, cut = false, dt; k.play(L, 'tell_G', 0.2, 0, 2); k.play(A1, 'sprint'); k.go(A1, x - d * r, 0.14, k.eOut); yield 0.14; k.halt(A1); A1.trail = 1.2; near(S, 1.25, x);
    last = E.time; while (t < 0.62) {                                                      // once round, in front and behind, and he turns with it, always a little late
      u = t / 0.62; u = u < 0.72 ? u / 0.72 * 1.3 : 1.3 - (u - 0.72) / 0.28 * 0.3; A1.x = x - d * r * cos(u * 2 * PI * 0.77); A1.y = Math.max(0, 5 * sin(u * 2 * PI * 0.77)); S.st.top = sin(u * 5) > 0 === (A1 === S.P) ? 'p' : 'r'; A1.flip = sin(u * 5) * d < 0; if (!cut && u > 0.55) { cut = true; L.flip = d < 0; k.play(L, 'guard', 0.14, 0, 1); sfx('guard_up', 0.9, 0.7); }
      yield 0.016; dt = E.time - last; last = E.time; t += dt || 0.016;
    }
    A1.y = 0; u = sgn(L.x - A1.x); if (abs(A1.x - L.x) < 30) A1.x = L.x - u * 32; A1.flip = u < 0; L.flip = u < 0; k.ghost(A1, 0, 0.3); k.cut(A1, 'slash2', 0.07); k.go(A1, L.x - u * c.at(A1, 'slash2'), 0.07); yield 0.07; k.arc(A1, 1, 38, 1); near(S); k.blow(c, 'skid', 40, 0, u); L.flip = u < 0; yield 0.4;
  });
  // One of the swords in the ground is thrown, high. A guard looks up at it. The other sword does not come from there
  add('F', 'thrown', 'x', 'h', function* (c, A1, L, d, S) {
    var k = S.kit, w = c.at(A1, 'low'), b; k.play(A1, 'crouchland', 0.14, 1, 2); sfx('yank', 1, 0.9); k.play(L, 'tell_G', 0.3, 0, 2); yield 0.14; k.play(A1, 'hurl', 0.24, 1, 3); yield 0.1; sfx('whoosh_f', 0.8, 1);
    b = fly(A1.x + d * 10, -34, L.x - d * 4, -44, 0.36, { h: 34, spin: d * 26, a: 0 }); yield 0.06; k.play(A1, 'sprint'); A1.trail = 0.3; k.go(A1, L.x - d * (w + 22), 0.2, k.eIn); yield 0.12; k.play(L, 'guard', 0.14, 0, 1); k.lift(L, 0, 0.01); yield 0.12;
    k.play(A1, 'slide', 0.3, 1, 3); k.go(A1, L.x - d * 6, 0.12, k.eLin); yield 0.06; sfx('clang', 1.2, 0.8); k.spark(L.x - d * 6, -44, 10, -PI / 2, 2.4, 240); fly(L.x - d * 4, -44, L.x + d * 34, 0, 0.5, { h: 40, spin: d * 20, a: 0, stick: true }); yield 0.05;
    k.slash(L.x, -6, 32, rad(d, 0), d, 7, 0.4, 1); k.play(L, 'swept', 0.12); L.white = 20; sfx('hit', 0.9, 0.7); k.go(A1, L.x + d * 26, 0.14, k.eOut); yield 0.12; A1.flip = d > 0; k.cut(A1, 'strike', 0.12); k.lift(L, -16, 0.1); k.play(L, 'launch', 0.2); yield 0.12;
    k.arc(A1, 0, 38, 1); k.blow(c, 'launch', 46, 12, -d); yield 0.42;
  });
  // A blow that stays up there. The guard waits for it. Waits. Goes down a finger's breadth
  add('F', 'wait', 'x', '', function* (c, A1, L, d, S) {
    var k = S.kit, w = c.at(A1, 'kick'), i, x = L.x; k.play(A1, 'dash', 0.1); k.go(A1, x - d * (w + 12), 0.14, k.eIn); A1.trail = 0.16; k.play(L, 'guard', 0.12, 0, 1); yield 0.13; k.play(A1, 'tell_S', 0.1, 1, 3); k.go(A1, x - d * (w + 6), 0.1, k.eOut); near(S, 2, x - d * w * 0.5); sfx('hunt_silence', 1, 0.7); yield 0.1;
    for (i = 0; i < 2; i++) { yield 0.13; k.go(L, L.x + d * 2, 0.05); k.shake(1); sfx('tick', 0.7 + i * 0.2, 0.7); k.ghost(A1, 0, 0.12, d * 90); }      // he flinches at nothing, twice
    yield 0.12; k.play(L, 'guard', 0.12, 1, 0); yield 0.07; k.cut(A1, 'kick', 0.07); k.go(A1, L.x - d * (w - 2), 0.07, k.eIn); yield 0.07; near(S); k.ring(L.x - d * 8, -24, 28, 1, 0.16, WHITE, 4); k.blow(c, 'launch', 58, 22, d); yield 0.16; k.play(A1, 'stand', 0.2); yield 0.3;
  });
  // It goes past him on the ground, and he hears it stop behind him
  add('F', 'behind', 'x', 'h', function* (c, A1, L, d, S) {
    var k = S.kit, w = c.at(A1, 'iaidraw'), x = L.x; k.play(L, 'tell_G', 0.2, 0, 2); k.play(A1, 'leap', 0.1); k.hop(A1, x - d * 44, 26, 0.24); A1.trail = 0.3; yield 0.2; k.play(L, 'guard', 0.1, 0, 1); k.ghost(A1, 0, 0.34, d * 40); yield 0.05;
    down(k, A1); k.play(A1, 'slide', 0.26, 0, 3); A1.trail = 0.3; k.go(A1, x + d * (w - 6), 0.2, k.eOut); sfx('whoosh_s', 0.8, 1); k.line(x - d * 36, -4, x + d * 36, -4, 3, 0.16); yield 0.22; A1.flip = d > 0; k.play(A1, 'land', 0.1); near(S, 1.5, x + d * 14); sfx('step', 0.6, 1); yield 0.17;
    L.flip = d < 0; k.play(L, 'turnaway', 0.1, 0, 1); yield 0.07; k.cut(A1, 'iaidraw', 0.07); yield 0.07; near(S); k.line(x + d * 30, -2, x - d * 22, -66, 6, 0.2); k.blow(c, 'launch', 40, 42, -d); L.trail = 0.4; k.punch(0.14); yield 0.42;
  });

  // ================================================================ the same from both: BOTH land. c.L is he, c.W you; d from you to him
  // Two lines, one point, one moment
  add('SS', 'one', 'x', 'h', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2; near(S, 1, m); k.play(P, 'dash', 0.1); k.play(V, 'dash', 0.1); k.go(P, m - d * 62, 0.16, k.eOut); k.go(V, m + d * 62, 0.16, k.eOut); yield 0.16; k.play(P, 'tell_S', 0.16, 1, 3); k.play(V, 'tell_S', 0.16, 1, 3); yield 0.18;
    k.puff(P.x, -d * 70, true); k.puff(V.x, d * 70, true); k.play(P, 'sprint'); k.play(V, 'sprint'); P.trail = V.trail = 0.5; k.go(P, m - d * 19, 0.17, k.eIn); k.go(V, m + d * 19, 0.17, k.eIn); sfx('dash', 0.7); yield 0.09; k.cut(P, 'strike', 0.08); k.cut(V, 'strike', 0.08); yield 0.08;
    k.line(m - 70, -74, m + 70, -2, 5, 0.22); k.line(m + 70, -74, m - 70, -2, 5, 0.22); yield* both(c, S, 'launch', 42, 40, d); k.ring(m, -28, 60, 1, 0.24, WHITE, 5); yield 0.5; k.scar(P.x, 24, -d); k.scar(V.x, 24, d); k.shake(4); yield 0.3;
  });
  // They cut each other out of the sky, and fall as one man
  add('SS', 'fall', 'x', 'h', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2, i; k.play(P, 'land', 0.1); k.play(V, 'land', 0.1); yield 0.1; k.play(P, 'leap', 0.1); k.play(V, 'leap', 0.1); P.trail = V.trail = 0.7; k.puff(P.x, -d * 50, true); k.puff(V.x, d * 50, true); k.go(P, m - d * 19, 0.3, k.eIO); k.go(V, m + d * 19, 0.3, k.eIO); k.lift(P, -90, 0.32, k.eOut); k.lift(V, -90, 0.32, k.eOut); sfx('leap'); yield 0.2;
    k.play(P, 'air', 0.1); k.play(V, 'air', 0.1); yield 0.08; k.cut(P, 'aerial', 0.08); k.cut(V, 'aerial', 0.08); yield 0.08; k.slash(m - d * 10, -104, 38, rad(d, 0.4), d, 10, 1, 1); k.slash(m + d * 10, -112, 38, rad(-d, 0.4), -d, 10, 1, 1);
    c.pow = 1.28; c.nopeak = true; stark(S, 'x', 2, RED, 0, 0.06); k.hold(0.2); yield 0.02; k.blow(c, 'launch', 1, 1, d); k.halt(V); V.land = ''; P.white = 30; k.blood(P.x, -110, 12, PI / 2); k.blood(V.x, -110, 12, PI / 2); sfx('final_blow', 0.8, 0.8); k.play(P, 'undone'); k.play(V, 'undone'); P.flip = d < 0; V.flip = d > 0; k.go(P, m - d * 13, 0.3, k.eIO); k.go(V, m + d * 13, 0.3, k.eIO); k.lift(P, -96, 0.1); k.lift(V, -96, 0.1); yield 0.1;
    P.trail = V.trail = 0.4; k.lift(P, 0, 0.32, k.eIn); k.lift(V, 0, 0.32, k.eIn); for (i = 0; i < 4; i++) { k.line(m - 24 + i * 16, P.y - 90, m - 24 + i * 16, P.y - 30, 1, 0.1); yield 0.08; }
    down(k, P); down(k, V); P.x = m - d * 16; V.x = m + d * 16; k.play(P, 'slam', 0, 1); k.play(V, 'slam', 0, 1); k.ring(m, 0, 90, 0.2, 0.4, INK, 5); k.scar(m - 46, 92, 1); k.shake(10); k.kick(0, 12); k.hold(0.1); sfx('slam', 0.45, 1); sfx('door_burst', 0.5, 0.7); for (i = -3; i < 4; i++) k.puff(m + i * 12, i * 50, true); k.burst('shard', m, -4, 16, -PI / 2, 2.4, 1.6); yield 0.5; k.go(P, m - d * 26, 0.3); k.go(V, m + d * 26, 0.3); yield 0.2;
  });
  // Both go for the feet, and there are no feet under either of them any more
  add('SS', 'feet', 'x', 'h', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2, i; k.play(P, 'tell_S', 0.16, 0, 2); k.play(V, 'tell_S', 0.16, 0, 2); k.go(P, m - d * 54, 0.16, k.eOut); k.go(V, m + d * 54, 0.16, k.eOut); yield 0.18; k.play(P, 'slide', 0.3, 0, 3); k.play(V, 'slide', 0.3, 0, 3); P.trail = V.trail = 0.5; k.go(P, m - d * 13, 0.2, k.eIn); k.go(V, m + d * 13, 0.2, k.eIn); sfx('whoosh_s', 0.7, 1); for (i = 0; i < 4; i++) { k.puff(P.x, -d * 40, true); k.puff(V.x, d * 40, true); yield 0.045; }
    k.cut(P, 'low', 0.02); k.cut(V, 'low', 0.02); yield 0.02; k.line(m - 70, -5, m + 70, -5, 5, 0.2); P.y = V.y = -6; yield* both(c, S, 'launch', 6, 44, d, -d); k.play(P, 'flung'); k.play(V, 'flung'); P.land = V.land = ''; k.hop(P, m + d * 34, 52, 0.5); k.hop(V, m - d * 34, 62, 0.5); P.trail = V.trail = 0.5;      // each over the other
    yield 0.5; down(k, P); down(k, V); k.play(P, 'slam', 0.3, 1, 4); k.play(V, 'slam', 0.3, 1, 4); k.scar(P.x - 14, 28, 1); k.scar(V.x - 18, 36, -1); k.shake(7); sfx('slam', 0.6, 1); k.puff(P.x, 50, true); k.puff(V.x, -50, true); yield 0.34;
  });
  // Shoulder to shoulder, round and round; twice the blades meet. The third time they do not
  add('SS', 'wheel', 'x', 'h', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2, i, a = 0, t, last, dt, q = 0; k.play(P, 'dash', 0.1); k.play(V, 'dash', 0.1); k.go(P, m - d * 24, 0.16, k.eIn); k.go(V, m + d * 24, 0.16, k.eIn); yield 0.16; k.halt(P); k.halt(V); k.play(P, 'whirl'); k.play(V, 'whirl'); P.trail = V.trail = 1.4; near(S, 1.4, m); t = 0; last = R.Engine.time;
    while (t < 0.86) { yield 0.016; dt = R.Engine.time - last || 0.016; last = R.Engine.time; t += dt; a += dt * (6 + t * 12); P.x = m - d * 24 * cos(a); V.x = m + d * 24 * cos(a); P.y = Math.max(0, 6 * sin(a)); V.y = Math.max(0, -6 * sin(a)); S.st.top = sin(a) > 0 ? 'p' : 'r'; if (Math.floor(t / 0.3) > q && q < 2) { q++; k.tink(c, 12, 0.7 + q * 0.3, -28 - q * 5); k.ring(m, -30, 24 + q * 10, 1, 0.14, INK, 4); k.shake(2.4); k.hold(0.03); } }
    P.y = V.y = 0; i = cos(a) < 0 ? -d : d; P.x = m - i * 24; V.x = m + i * 24; P.flip = i < 0; V.flip = i > 0; k.cut(P, 'spincut', 0.02); k.cut(V, 'slash2', 0.02); yield 0.02; near(S); k.slash(m, -26, 54, 0, 1, 12, 0.5, 1); k.slash(m, -30, 54, PI, 1, 12, 0.5, 1); yield* both(c, S, 'skid', 46, 0, i, -i); sfx('gust', 1, 0.6); yield 0.44;
  });
  // Neither gives a step. So it is the heads
  add('GG', 'heads', 'x', 'h', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2, i; k.play(P, 'guard', 0.14, 0, 1); k.play(V, 'guard', 0.14, 0, 1); k.go(P, m - d * 19, 0.2, k.eIn); k.go(V, m + d * 19, 0.2, k.eIn); P.trail = V.trail = 0.2; yield 0.19; k.tink(c, 14, 1.2, -28); k.play(P, 'lock'); k.play(V, 'lock'); near(S, 2, m); yield 0.05;
    for (i = 0; i < 3; i++) { k.go(P, P.x + d * (i & 1 ? 4 : -4), 0.1, k.eIO); k.go(V, V.x + d * (i & 1 ? 4 : -4), 0.1, k.eIO); k.spark(m, -30, 5, -PI / 2, 3, 160); k.shake(1.2); sfx('clash_s', 0.6 + i * 0.12, 0.5); yield 0.11; }
    k.go(P, m - d * 26, 0.12, k.eOut); k.go(V, m + d * 26, 0.12, k.eOut); k.play(P, 'pommel', 0.13, 0, 1); k.play(V, 'pommel', 0.13, 0, 1); yield 0.13; k.go(P, m - d * 15, 0.05, k.eIn); k.go(V, m + d * 15, 0.05, k.eIn); k.pose(P, 'pommel', 2); k.pose(V, 'pommel', 2); yield 0.05; k.ring(m, -34, 40, 1, 0.2, WHITE, 5); near(S); yield* both(c, S, 'skid', 44, 0, d); sfx('clang', 0.4, 1); yield 0.46;
  });
  // Two walls run into each other, and there are two boots behind them
  add('GG', 'walls', 'x', 'h', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2, i; for (i = 0; i < 2; i++) { k.play(P, 'guard', 0.1, 0, 1); k.play(V, 'guard', 0.1, 0, 1); k.go(P, m - d * (17 + i * 2), 0.14, k.eIn); k.go(V, m + d * (17 + i * 2), 0.14, k.eIn); P.trail = V.trail = 0.14; yield 0.14; k.tink(c, 12, 0.8 + i * 0.3, -26 - i * 6); k.ring(m, -28, 26 + i * 14, 1, 0.16, INK, 4); k.play(P, 'skid', 0.2); k.play(V, 'skid', 0.2); k.go(P, m - d * (36 + i * 8), 0.12, k.eOut); k.go(V, m + d * (36 + i * 8), 0.12, k.eOut); yield 0.12; }      // against each other, and again
    k.play(P, 'leap', 0.08); k.play(V, 'leap', 0.08); k.go(P, m - d * 21, 0.16, k.eIn); k.go(V, m + d * 21, 0.16, k.eIn); k.lift(P, -20, 0.12); k.lift(V, -10, 0.12); yield 0.08; k.play(P, 'kick', 0.1, 1, 2); k.play(V, 'kick', 0.1, 1, 2); yield 0.08;
    near(S, 1, m); k.line(m - 80, -30, m + 80, -30, 5, 0.2); yield* both(c, S, 'launch', 48, 14, d); for (i = 0; i < 5; i++) { k.puff(P.x, -d * 60, true); k.puff(V.x, d * 60, true); yield 0.07; } yield 0.26;
  });
  // Each has the other by the wrist. So they go round, and then both let go
  add('GG', 'round', 'x', 'h', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2, t = 0, a = 0, last, dt, n = 0; k.play(P, 'guard', 0.14, 0, 1); k.play(V, 'guard', 0.14, 0, 1); k.go(P, m - d * 18, 0.2, k.eIn); k.go(V, m + d * 18, 0.2, k.eIn); yield 0.2; k.play(P, 'graspwrist'); k.play(V, 'graspwrist'); sfx('guard_up', 0.6, 1); k.shake(2); near(S, 1.7, m); k.hold(0.06); yield 0.24;      // neither can go on, neither can go
    k.halt(P); k.halt(V); near(S, 1, m); P.trail = V.trail = 1; last = R.Engine.time; while (t < 0.72) { yield 0.016; dt = R.Engine.time - last || 0.016; last = R.Engine.time; t += dt; a += dt * (3 + t * 22); P.x = m - d * (19 + t * 24) * cos(a); V.x = m + d * (19 + t * 24) * cos(a); P.y = -Math.max(0, t - 0.3) * 30 + Math.max(0, 5 * sin(a)); V.y = -Math.max(0, t - 0.4) * 24 + Math.max(0, -5 * sin(a)); P.flip = P.x > V.x; V.flip = !P.flip; S.st.top = sin(a) > 0 ? 'p' : 'r'; if (a > n * PI) { n++; sfx('whoosh_f', 0.6 + n * 0.12, 0.8); k.puff(m, n & 1 ? 60 : -60, true); } }
    n = P.x > V.x ? 1 : -1; k.ring(m, -26, 44, 1, 0.2, WHITE, 5); yield* both(c, S, 'launch', 54, 26, -n, n, 1.6); P.flip = n > 0; V.flip = n < 0; yield 0.44;
  });
  // Two walls wait. Closer. Nobody wants to be the first; so it is both, from below
  add('GG', 'patience', 'x', '', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2, i; k.play(P, 'tell_G', 0.2, 0, 2); k.play(V, 'tell_G', 0.2, 0, 2); for (i = 0; i < 3; i++) { k.go(P, m - d * (44 - i * 12), 0.08, k.eOut); k.go(V, m + d * (44 - i * 12), 0.08, k.eOut); sfx('step', 0.6 + i * 0.1, 0.9); if (i === 1) near(S, 1.7, m); yield 0.17 - i * 0.02; } sfx('hunt_silence', 1, 0.8); k.spark(m, -34, 3, -PI / 2, 2, 60); sfx('tick', 1, 0.7); yield 0.3;
    k.play(P, 'uppercut', 0.12, 0, 2); k.play(V, 'uppercut', 0.12, 0, 2); yield 0.07; near(S); k.line(m - d * 8, 0, m - d * 10, -110, 6, 0.2); k.line(m + d * 8, 0, m + d * 10, -120, 6, 0.2); yield* both(c, S, 'launch', 16, 86, d, -d); k.play(P, 'flung'); k.play(V, 'flung'); P.land = V.land = 'crouchland'; yield 0.4; P.trail = V.trail = 0.3; yield 0.28;
  });
  // Each is gone from where the other looks. Then they stand back to back, and both know it
  add('FF', 'backs', 'x', 'h', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2; k.play(P, 'feint', 0.24, 0, 2); k.play(V, 'feint', 0.24, 0, 2); k.go(P, m - d * 32, 0.2, k.eOut); k.go(V, m + d * 32, 0.2, k.eOut); yield 0.2; k.ghost(P, 0, 0.4); k.ghost(V, 0, 0.4); sfx('whoosh_f', 1.1, 1); k.play(P, 'dash', 0.1); k.play(V, 'dash', 0.1); P.trail = V.trail = 0.3; k.go(P, m + d * 11, 0.12, k.eIO); k.go(V, m - d * 11, 0.12, k.eIO); yield 0.12;
    k.play(P, 'stand', 0.1); k.play(V, 'stand', 0.1); P.flip = d < 0; V.flip = d > 0; near(S, 2, m); sfx('hunt_silence', 1, 1); sfx('hunt_heart', 1, 1, { rate: 0.6 }); yield 0.46;
    P.flip = d > 0; V.flip = d < 0; k.cut(P, 'thrust', 0.06); k.cut(V, 'thrust', 0.06); P.x = m + d * 17; V.x = m - d * 17; yield 0.06; k.line(m - 50, -20, m + 50, -20, 3, 0.2); k.line(m + 50, -28, m - 50, -28, 3, 0.2); near(S); yield* both(c, S, 'skid', 42, 0, -d, d); P.flip = d > 0; V.flip = d < 0; yield 0.44;
  });
  // Nobody is there. Only the cuts
  add('FF', 'nobody', 'x', 'h', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2, i, f, e, L = [[-56, -8, 44, -70], [54, -12, -48, -54], [-22, -100, 16, -2], [-66, -38, 66, -30], [34, -92, -38, -4], [-40, -96, 44, -10]], q; k.play(P, 'dash', 0.1); k.play(V, 'dash', 0.1); k.go(P, m - d * 24, 0.12, k.eIn); k.go(V, m + d * 24, 0.12, k.eIn); P.trail = V.trail = 0.14; yield 0.12; near(S, 1, m); P.trail = V.trail = 0; P.free = V.free = true; k.halt(P); k.halt(V); P.x = P.px = m - 420; V.x = V.px = m + 420; k.puff(m - 20, -60, true); k.puff(m + 20, 60, true); sfx('whoosh_f', 1.2, 1); sfx('hunt_silence', 1, 1); yield 0.1;
    for (i = 0; i < 7; i++) {                                                             // one of the two is there for as long as his cut is: whole, black, and already in the next place
      q = L[i % 6]; f = i & 1 ? V : P; e = i & 1 ? P : V; e.x = e.px = m + 420; k.halt(f); f.flip = (q[2] < q[0]) !== (d < 0); k.pose(f, ['strike', 'spincut', 'thrust', 'aerial', 'slash2', 'iaidraw'][i % 6], i % 6 === 2 ? 1 : 2); f.x = f.px = m + d * (q[0] + q[2]) / 2; f.y = i % 6 === 0 || i % 6 === 2 ? 0 : (q[1] + q[3]) / 2 + 24; if (f.y > 0) f.y = 0;
      A.cuts.push({ x0: m + d * q[0], y0: q[1], x1: m + d * q[2], y1: q[3], t: 0, c: i & 1 ? RED : INK }); k.scar(m + q[2] * 0.6, 10, 1); k.puff(m + d * q[2], d * 30, false); sfx(i & 1 ? 'clash_s' : 'parry', 0.8 + i * 0.1, 0.8); k.shake(1.5); k.hold(0.045); yield 0.1 - i * 0.008;
    }
    P.y = V.y = 0; P.x = P.px = m - d * 20; V.x = V.px = m + d * 20; P.free = V.free = false; S.st.cam.foc = m; k.cut(P, 'slash2', 0); k.cut(V, 'slash2', 0); P.flip = d < 0; V.flip = d > 0; yield 0.017; yield* both(c, S, 'launch', 40, 30, d); yield 0.5;
  });

  // One goes over, one goes under. Neither looks round, and neither has to
  add('FF', 'over', 'x', 'h', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2, up = Math.random() < 0.5 ? P : V, un = up === P ? V : P, e = up === P ? d : -d; k.play(up, 'dash', 0.1); k.play(un, 'dash', 0.1); k.go(P, m - d * 34, 0.14, k.eOut); k.go(V, m + d * 34, 0.14, k.eOut); yield 0.14; k.play(up, 'flip', 0.36); k.hop(up, m + e * 30, 58, 0.38); k.play(un, 'slide', 0.36, 0, 3); k.go(un, m - e * 30, 0.32, k.eIO); P.trail = V.trail = 0.4; sfx('leap', 1.1, 0.8); sfx('whoosh_s', 0.9, 0.8); yield 0.2; k.ts(0.35); yield 0.05; k.ts(1); yield 0.13;
    down(k, up); k.play(up, 'crouchland', 0.1, 1, 2); k.play(un, 'land', 0.1); near(S, 1.4, m); sfx('hunt_silence', 1, 0.8); yield 0.2; k.go(up, m + e * 17, 0.06, k.eIn); k.go(un, m - e * 17, 0.06, k.eIn); up.flip = e < 0; un.flip = e > 0; k.play(up, 'thrust', 0.06, 0, 1); k.play(un, 'thrust', 0.06, 0, 1); yield 0.06; up.flip = e > 0; un.flip = e < 0; near(S); k.line(m - 60, -24, m + 60, -30, 4, 0.2); yield* both(c, S, 'skid', 40, 0, up === V ? e : -e, up === P ? e : -e); yield 0.42;
  });
  // Both hands are empty. Both look up. Each catches the wrong one, and it is as good
  add('FF', 'juggle', 'x', 'h', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2, i; k.play(P, 'hurl', 0.2, 1, 3); k.play(V, 'hurl', 0.2, 1, 3); k.go(P, m - d * 42, 0.2, k.eOut); k.go(V, m + d * 42, 0.2, k.eOut); yield 0.12; sfx('whoosh_f', 0.9, 1); P.bare = true; fly(P.x + d * 8, -36, m + d * 26, -40, 0.62, { h: 74, spin: d * 19, a: 0 }); fly(V.x - d * 8, -46, m - d * 26, -30, 0.62, { h: 88, spin: -d * 21, a: 0 }); yield 0.1; k.play(P, 'lookhands7', 0.2, 0, 2); k.play(V, 'lookhands7', 0.2, 0, 2); near(S, 1, m); yield 0.16;
    k.play(P, 'sprint'); k.play(V, 'sprint'); k.go(P, m - d * 26, 0.24, k.eIn); k.go(V, m + d * 26, 0.24, k.eIn); yield 0.12; k.play(P, 'leap', 0.1); k.play(V, 'leap', 0.1); k.lift(P, -14, 0.1); k.lift(V, -14, 0.1); yield 0.13; sfx('clang', 1.3, 0.8); A.air.length = 0; P.bare = false; k.cut(P, 'aerial', 0.07); k.cut(V, 'aerial', 0.07); P.trail = V.trail = 0.3; k.go(P, m - d * 17, 0.07); k.go(V, m + d * 17, 0.07); yield 0.07;
    for (i = -1; i < 2; i += 2) k.slash(m + i * 12, -34, 42, i > 0 ? 0.5 : PI - 0.5, i, 10, 1, 1); yield* both(c, S, 'launch', 44, 22, d); P.bare = false; yield 0.46;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
