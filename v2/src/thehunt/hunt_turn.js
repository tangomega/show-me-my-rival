// SHOW ME MY RIVAL 2.0 - the Hunt, stage 5, THE HUNT TURNS: how it begins, the exchanges (set h_turn), what they do between them, and the swords that go in. The ends are in hunt_turn2.js.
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
    var B = R.Rig7 && R.Rig7.BODY && R.Rig7.BODY.ash7, C, draw, live, n = 0, lag = 0; if (!B) return; C = R.Rig7.C; draw = B.draw; live = B.live;
    B.live = function (P, s, a) { n = a.mine7 || 0; if (live) live.call(this, P, s, a); if (a.bare) P[15] = 0.02; };      // bare: he has given his sword away
    B.draw = function (C2, K) {
      var i, q, a, dx, dy, x, y, r, m = clamp(K.cos * 1.7, -1, 1), sg = m < 0 ? -1 : 1, base = Math.atan2(K.U[1], K.U[0]);
      lag += (clamp((K.vx || 0) * 0.06, -16, 16) - lag) * 0.2;
      for (i = 0; i < n && i < 6; i++) {
        q = IN[i]; a = base + (q[0] + lag * (1 - i * 0.12)) * sg * PI / 180; dx = cos(a); dy = sin(a); r = q[1]; x = K.neck[0] - K.U[0] * q[2]; y = K.neck[1] - K.U[1] * q[2]; if (dy < -0.2) r = Math.max(5, Math.min(r, (y - 1.6) / -dy - 7));
        C.next(); C.line(x, y, x + dx * r, y + dy * r, WHITE, 2); x += dx * r; y += dy * r;
        C.next(); C.line(x + dx * 2, y + dy * 2, x + dx * 9, y + dy * 9, INK, 3); C.line(x - dy * 3.6, y + dx * 3.6, x + dy * 3.6, y - dx * 3.6, RED, 3);
      }
      draw.call(this, C2, K);
      for (i = 0; i < n && i < 6; i++) if (i !== 2 && i !== 5) { q = IN[i]; a = base + (q[0] * 0.7 + 150) * sg * PI / 180; dx = cos(a); dy = sin(a); x = K.neck[0] - K.U[0] * (q[2] + 1); y = K.neck[1] - K.U[1] * (q[2] + 1); C.next(); C.line(x + dx * 4.4, y + dy * 4.4, x + dx * 9.4, y + dy * 9.4, WHITE, 1); }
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

  // who has how many, as far as it has been shown. The place, his back and yours follow
  function count(sc) { var F = sc.F; return { p: F.mineAll - F.mine, r: F.all - F.swords }; }
  function show(S, sc, p, r) { S.P.mine7 = p; S.turn = { p: p, r: r }; M.opts.shed = 6 - r; M.opts.karma.time = 1 - Math.min(0.94, (p + r) / 13); A.held.length = Math.min(A.held.length, 3 - Math.min(3, p)); }
  function hook(S, sc) {
    var st = S.st, n, was; if (S.turned === sc.F) return; S.turned = sc.F; T.S = S;
    if (!st.turn7) { was = st.setAct; st.turn7 = true; st.setAct = function () { if (st.wild7) { st.wild = null; st.wild7 = false; } st.aux = null; delete st.p.mine7; st.p.bare = false; M.opts.karma.time = 1; return was.apply(st, arguments); }; }
    A.lines.length = A.air.length = A.put.length = A.cuts.length = 0; A.held = [{ x: 14, a: PI / 2 + 0.14 }, { x: -9, a: PI / 2 - 0.1 }, { x: 30, a: PI / 2 + 0.06 }]; st.aux = A; S.orb = null; n = count(sc); show(S, sc, n.p, n.r);
  }
  T.count = count; T.show = show; T.hook = hook;

  // ================================================================ between the blows
  // Even: they circle each other, step for step. Somebody is ahead: he walks upright and drags the blade, the other gives ground, limps, goes on a knee, and at last he turns and runs.
  function rest(S, dt) {
    var o = S.orb, P = S.P, V = S.V, k = S.kit, lead, u, a, b, x, y, m, st = S.st, d; if (!dt || S.held || S.over) return;
    if (!S.turned || S.turned !== R.Scenes.hfight.F) hook(S, R.Scenes.hfight);
    if (R.HuntChase && R.HuntChase.dread) R.HuntChase.dread(S, dt);                          // your time runs out (hunt_chase.js)
    S.pace = { a: P, t: 1e9 };                                                             // the stage's own pacing stands still
    if (!o) o = S.orb = { t: 0, n: 0, k: 'wait', T: 0.35 }; o.t += dt; lead = S.turn.r - S.turn.p; m = (P.x + V.x) / 2;
    if (o.t >= o.T) {
      o.n++; o.t = 0; if (S.lame) { S.lame = 0; } P.y = V.y = 0; o.m = m; o.s = V.x - P.x; o.dir = o.n & 1 ? 1 : -1;
      if (!lead || o.n % 4 === 0) { o.k = 'orbit'; o.T = 2.1; k.play(P, 'stalk'); k.play(V, 'stalk'); }
      else { a = lead > 0 ? P : V; b = a === P ? V : P; d = sgn(b.x - a.x); o.a = a; o.b = b; o.d = d; o.k = abs(lead) > 1 && o.n % 3 === 1 ? 'run' : 'press'; o.T = o.k === 'run' ? 1.9 : 1.7; a.flip = d < 0; k.play(a, 'walk'); o.far = Math.max(0, Math.min(26, d > 0 ? 116 - m : m - 64)); if (o.k === 'run') { b.flip = d < 0; k.play(b, 'sprint'); } else { b.flip = d > 0; k.play(b, 'stagger', 0.5, 2, 3); } }
    }
    if (o.k === 'orbit') {                                                                 // one goes by nearer to you, the other behind him; and back
      u = o.t / o.T; y = sin(u * 2 * PI) * o.dir; x = 94 - 46 * abs(sin(u * PI * 2)); m = o.m + (90 - o.m) * u; if (x < o.s) x = Math.max(x, o.s - 60 * o.t); if (u > 0.85) x = 88; x = (V.x - P.x) + clamp(x - (V.x - P.x), -120 * dt, 120 * dt);
      P.x = m - x / 2; V.x = m + x / 2; P.y = y * 7; V.y = -y * 7 > 0 ? -y * 7 : 0; if (P.y < 0) P.y = 0; st.top = y > 0 ? 'p' : 'r'; P.flip = false; V.flip = true;
      if ((o.foot = (o.foot || 0) + dt) > 0.5) { o.foot = 0; sfx('step', 0.8, 0.5); }
    } else if (o.k === 'press') {
      a = o.a; b = o.b; u = Math.min(1, o.t / 1.2); a.x += o.d * o.far / 1.2 * dt * (u < 1 ? 1 : 0); drag(a, u < 1 && o.far > 2);
      y = Math.floor(o.t / 0.4); if (y !== o.y) { o.y = y; if (y < 3) { k.go(b, b.x + o.d * (o.far / 3 + 1), 0.16, k.eOut); k.play(b, y & 1 ? 'walk' : 'stagger', 0.38, y & 1 ? 0 : 2, 3); sfx('step', y & 1 ? 1.2 : 0.7, 0.6); if (a === V) sfx('hunt_step', 1, 0.5); } else { k.play(a, 'stand', 0.2); k.play(b, abs(lead) > 1 ? 'kneel' : 'idle', 0.3); } }      // a limp: short, long
    } else if (o.k === 'run') {
      a = o.a; b = o.b; if (o.t < 0.42) b.x += o.d * 130 * dt; else if (!o.back) { o.back = true; b.flip = o.d > 0; k.play(b, 'skid', 0.4); b.skid = 0.3; sfx('hunt_breath', b === P ? 1 : 0.6, 0.6); }
      if (o.t > 0.95 && o.back !== 2) { o.back = 2; k.play(b, 'idle', 0.3); } if (o.t < 1.7) { a.x += o.d * 30 * dt; drag(a, true); } if (o.t + dt >= o.T) o.back = false;
      if (abs(b.x - a.x) > 118) b.x = a.x + o.d * 118; if (b.x > 170) b.x = 170; if (b.x < 10) b.x = 10; if ((b.x - a.x) * o.d < 60) a.x = b.x - o.d * 60;
    } else { /* wait */ }
  }
  R.Classic.sets[SET].rest = rest;

  // ================================================================ the vocabulary
  // how far apart their feet are when a clip of his (r) or yours (p) touches
  var AT = { p: { strike: 34, slash2: 34, thrust: 42, low: 30, pommel: 34, kick: 32, spincut: 32, aerial: 32, iaidraw: 36 }, r: { strike: 46, slash2: 46, thrust: 58, low: 44, pommel: 38, kick: 44, spincut: 44, aerial: 42, iaidraw: 48 } };
  function add(cell, id, who, flags, fn) {
    R.Classic.add(SET, cell, id, who, flags, function* (c, a, L, d, S) {
      var P = S.P, V = S.V, k = S.kit; drag(P); drag(V); S.orb = null; [P, V].forEach(function (f) { if (f.y > 0 || f.y < 0 && f.y > -7) { k.halt(f); f.y = 0; f.airborne = false; } f.back7 = 0; }); c.pow = clamp(c.pow, 0.8, 1.28); c.nopeak = true; c.at = function (f, clip) { return AT[f === P ? 'p' : 'r'][clip]; };
      try { yield* fn(c, a, L, d, S); } finally { P.free = V.free = P.sink = V.sink = P.hidden = V.hidden = false; P.trail = V.trail = 0; k.ts(1); if (S.st.wild7) { S.st.wild = null; S.st.wild7 = false; } }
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
  function* both(c, S, how, dist, h, dv, dp, z) { var k = S.kit; c.nopeak = true; c.pow = 1.28; stark(S, (S.P.x + S.V.x) / 2, z || 2, INK, WHITE, 0.06); sfx('final_blow', 0.9, 0.7); sfx('cut_big', 0.8, 0.8); M.buzz([50, 30, 50]); k.hold(0.17); yield 0.02; k.blow(c, how, dist, h, dv); knock(S, S.P, how, dist, h, dp === undefined ? -dv : dp); k.shake(6); k.punch(0.2); }
  // the held picture of a hit: a page in one colour, the two of them cut out of it, larger. x: the middle; pause: how long, by the clock on the wall
  function stark(S, x, z, bg, body, sec) {
    var st = S.st, P = S.P, V = S.V, m = st.cam; if (!st.wild7) A.zt = m.zt; st.wild7 = true; A.stark = sec; m.zt = 1; m.punch = 0;
    st.wild = function (g, h) {
      R.Lens7.look.whole = 1; var y = Math.round(h * 0.56), i, a, u, t = R.Engine.real || 0, j = Math.floor(t * 30) % 2; g.fillStyle = hex(bg); g.fillRect(0, 0, 180, h);
      for (i = 0; i < 22; i++) { a = i * 0.2856 + (i & 1) * 0.1; u = 46 + (i * 37 % 50); g.fillStyle = hex(body); for (var q = u; q < 230; q += 2) { var w = 1 + (q - u) * 0.03 | 0; g.fillRect(Math.round(90 + cos(a) * q), Math.round(y - 40 + sin(a) * q), w, w); } }
      var hi = (P.y + V.y) / 2; [V, P].forEach(function (f) { if (f.hidden) return; var c = f === P || bg !== INK ? WHITE : RED; g.save(); g.translate(Math.round(90 + (f.x - x) * z) + (j ? 1 : -1), y + Math.round((f.y - hi) * z)); g.scale(z, z); for (i = 0; i < 8; i++) R.Art.live7(g, f, [1, -1, 0, 0, 1, -1, 1, -1][i], [0, 0, 1, -1, 1, 1, -1, -1][i], st.clock, i ? 3 : 1, c); R.Art.live7(g, f, 0, 0, st.clock, 0); g.restore(); });
      return true;
    };
  }
  T.stark = stark;
  T.both = both; T.near = near; T.fly = fly;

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
    c.pow = 1.28; c.nopeak = true; stark(S, m, 2, RED, INK, 0.06); k.hold(0.2); yield 0.02; k.blow(c, 'launch', 1, 1, d); k.halt(V); V.land = ''; P.white = 30; k.blood(P.x, -110, 12, PI / 2); k.blood(V.x, -110, 12, PI / 2); sfx('final_blow', 0.8, 0.8); k.play(P, 'undone'); k.play(V, 'undone'); P.flip = d < 0; V.flip = d > 0; k.go(P, m - d * 13, 0.3, k.eIO); k.go(V, m + d * 13, 0.3, k.eIO); k.lift(P, -96, 0.1); k.lift(V, -96, 0.1); yield 0.1;
    P.trail = V.trail = 0.4; k.lift(P, 0, 0.32, k.eIn); k.lift(V, 0, 0.32, k.eIn); for (i = 0; i < 4; i++) { k.line(m - 24 + i * 16, P.y - 90, m - 24 + i * 16, P.y - 30, 1, 0.1); yield 0.08; }
    down(k, P); down(k, V); P.x = m - d * 16; V.x = m + d * 16; k.play(P, 'slam', 0, 1); k.play(V, 'slam', 0, 1); k.ring(m, 0, 90, 0.2, 0.4, INK, 5); k.scar(m - 46, 92, 1); k.shake(10); k.kick(0, 12); k.hold(0.1); sfx('slam', 0.45, 1); sfx('door_burst', 0.5, 0.7); for (i = -3; i < 4; i++) k.puff(m + i * 12, i * 50, true); k.burst('shard', m, -4, 16, -PI / 2, 2.4, 1.6); yield 0.5; k.go(P, m - d * 26, 0.3); k.go(V, m + d * 26, 0.3); yield 0.2;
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
  // Each is gone from where the other looks. Then they stand back to back, and both know it
  add('FF', 'backs', 'x', 'h', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2; k.play(P, 'feint', 0.24, 0, 2); k.play(V, 'feint', 0.24, 0, 2); k.go(P, m - d * 32, 0.2, k.eOut); k.go(V, m + d * 32, 0.2, k.eOut); yield 0.2; k.ghost(P, 0, 0.4); k.ghost(V, 0, 0.4); sfx('whoosh_f', 1.1, 1); k.play(P, 'dash', 0.1); k.play(V, 'dash', 0.1); P.trail = V.trail = 0.3; k.go(P, m + d * 11, 0.12, k.eIO); k.go(V, m - d * 11, 0.12, k.eIO); yield 0.12;
    k.play(P, 'stand', 0.1); k.play(V, 'stand', 0.1); P.flip = d < 0; V.flip = d > 0; near(S, 2, m); sfx('hunt_silence', 1, 1); sfx('hunt_heart', 1, 1, { rate: 0.6 }); yield 0.46;
    P.flip = d > 0; V.flip = d < 0; k.cut(P, 'thrust', 0.06); k.cut(V, 'thrust', 0.06); P.x = m + d * 17; V.x = m - d * 17; yield 0.06; k.line(m - 50, -20, m + 50, -20, 3, 0.2); k.line(m + 50, -28, m - 50, -28, 3, 0.2); near(S); yield* both(c, S, 'skid', 42, 0, -d, d); P.flip = d > 0; V.flip = d < 0; yield 0.44;
  });
  // Nobody is there. Only the cuts
  add('FF', 'nobody', 'x', 'h', function* (c, P, V, d, S) {
    var k = S.kit, m = (P.x + V.x) / 2, i, L = [[-56, -8, 44, -70], [54, -12, -48, -54], [-22, -100, 16, -2], [-66, -38, 66, -30], [34, -92, -38, -4], [-40, -96, 44, -10]], q; k.play(P, 'dash', 0.1); k.play(V, 'dash', 0.1); k.go(P, m - d * 24, 0.12, k.eIn); k.go(V, m + d * 24, 0.12, k.eIn); P.trail = V.trail = 0.14; yield 0.12; near(S, 1, m); P.trail = V.trail = 0; P.free = V.free = true; k.halt(P); k.halt(V); P.x = P.px = m - 420; V.x = V.px = m + 420; k.puff(m - 20, -60, true); k.puff(m + 20, 60, true); sfx('whoosh_f', 1.2, 1); sfx('hunt_silence', 1, 1); yield 0.2;
    for (i = 0; i < 6; i++) { q = L[i]; A.cuts.push({ x0: m + d * q[0], y0: q[1], x1: m + d * q[2], y1: q[3], t: 0, c: i & 1 ? RED : INK }); k.scar(m + q[2] * 0.6, 10, 1); k.puff(m + d * q[2], d * 30, false); sfx(i & 1 ? 'clash_s' : 'parry', 0.8 + i * 0.1, 0.8); k.shake(1.5); k.hold(0.02); yield 0.13 - i * 0.012; }
    yield 0.1; P.x = P.px = m - d * 20; V.x = V.px = m + d * 20; P.free = V.free = false; S.st.cam.foc = m; k.cut(P, 'slash2', 0); k.cut(V, 'slash2', 0); P.flip = d < 0; V.flip = d > 0; yield 0.017; yield* both(c, S, 'launch', 40, 30, d); yield 0.5;
  });

  // ================================================================ a sword goes in
  M.stab = function* (S, sc, who, b) {
    var k = S.kit, a = who === 'p' ? S.P : S.V, B = who === 'p' ? S.V : S.P, d = sgn(a.x - B.x), n, was, mine = who === 'p', left, x, z = mine ? 1 : 1; hook(S, sc); drag(a); drag(B); M.free(S); S.orb = null; n = count(sc); was = { p: n.p - (!mine && sc.last && sc.last.ev && sc.last.ev.indexOf('stab') >= 0 ? 1 : 0), r: n.r }; left = mine ? sc.F.mine : sc.F.swords;
    // the sword is in him from this picture on
    function inn(x0, y0, x1, y1) { show(S, sc, mine ? n.p : was.p, mine ? was.r : n.r); a.white = 50; a.hurt = 0.3; k.hold(left ? 0.17 : 0.3); stark(S, a.x - d * 8, 2, RED, INK, left ? 0.05 : 0.09); k.line(x0, y0, x1, y1, 5, 0.3); k.blood(a.x, a.y - 28, 16, -PI / 2); k.shake(6); k.punch(0.16); sfx('deathblow', 0.7 + left * 0.08, 0.9); sfx('hit', 0.7, 1); M.buzz(mine ? [70, 30, 40] : [40]); }
    a.flip = d > 0; B.flip = d < 0;
    if (b === 'S') {                                                                      // out of the ground, up, and down into him with the whole body behind it
      k.play(a, 'stagger', 0.7, 0, 3); k.play(B, 'crouchland', 0.16, 1, 2); sfx('yank', 0.9, 1); k.spark(B.x + d * 10, -2, 8, -PI / 2, 1.4, 160); k.puff(B.x + d * 10, 0, true); yield 0.17;
      k.play(B, 'sprint'); B.trail = 0.5; k.go(B, a.x - d * 44, 0.16, k.eIn); yield 0.15; k.play(B, 'leap', 0.08); k.go(B, a.x - d * 12, 0.26, k.eLin); k.lift(B, -58, 0.16, k.eOut); sfx('leap'); yield 0.13; k.play(B, 'air', 0.1, 0, 1); S.st.cam.zf = 1.25; S.st.cam.hold = a.x; yield 0.08;
      k.play(B, 'fall', 0.09); k.lift(B, mine ? -30 : -40, 0.08, k.eIn); yield 0.08; k.halt(B); k.play(a, 'kneel', 0.1); inn(a.x - d * 3, -110, a.x + d * 2, -10); k.play(B, 'ride', 0.2, 1, 1); k.scar(a.x - 16, 32, 1); k.puff(a.x - 8, -60, true); k.puff(a.x + 8, 60, true); yield 0.34;
      k.play(B, 'flip', 0.36); k.hop(B, a.x - d * 48, 16, 0.36); B.land = 'land'; k.play(a, 'hit', 0.2, 1, 2); yield 0.14; k.play(a, 'kneel', 0.3); yield 0.3;
    } else if (b === 'G') {                                                               // he is held. It is put into him slowly, from very near
      x = mine ? 43 : 30; k.play(B, 'walk', 0.3); k.go(B, a.x - d * (x + 18), 0.3, k.eLin); if (mine) sfx('hunt_step', 1, 1); else sfx('step', 0.6, 1); k.play(a, 'stagger', 0.5, 0, 2); yield 0.26; k.pair(B, a, 'catch', 'caught', x, 0); sfx('guard_up', 0.5, 1); yield 0.12; k.shake(2); S.st.cam.zf = 2; S.st.cam.hold = (a.x + B.x) / 2; if (mine) k.lift(a, -17, 0.16); k.go(B, a.x - d * (mine ? 30 : 27), 0.16, k.eOut); yield 0.3;
      sfx('draw', 0.5, 0.8); yield 0.12; inn(a.x - d * 26, a.y - 24, a.x + d * 40, a.y - 30); yield 0.16; k.go(a, a.x + d * 3, 0.3); sfx('yank', 0.5, 0.5); yield 0.26;
      S.st.cam.zf = 0; S.st.cam.hold = null; k.play(B, 'kick', 0.24, 1, 4); yield 0.08; k.lift(a, 0, 0.16, k.eIn); a.trail = 0.2; k.play(a, 'hit', 0.2, 1, 2); k.go(a, a.x + d * 34, 0.3, k.eOut); a.skid = 0.3; yield 0.24; k.play(a, 'kneel', 0.24); yield 0.26;
    } else {                                                                              // the hand is empty. Where is it
      k.play(B, 'hurl', 0.3, 0, 3); yield 0.17; sfx('whoosh_f', 0.6, 1); fly(B.x + d * 8, -40, a.x - d * 10, -330, 0.3, { spin: d * 24, a: 0 }); yield 0.14; k.play(B, 'stand', 0.2); S.st.cam.zf = 1.25; S.st.cam.hold = (a.x + B.x) / 2; k.play(a, 'turnaway', 0.3, 0, 1); sfx('hunt_silence', 1, 0.8); yield 0.42;
      fly(a.x - d * 4, -330, a.x - d * 2, -24, 0.17, { a: PI / 2 }); sfx('whoosh_s', 1.4, 0.9); yield 0.16; A.air.length = 0; inn(a.x - d * 4, -150, a.x, -14); k.play(a, 'kneel', 0.16); k.kick(0, 8); k.ring(a.x, 0, 34, 0.24, 0.24, INK, 4); yield 0.5;
    }
    show(S, sc, mine ? n.p : was.p, mine ? was.r : n.r); if (left) yield* M.done(S); else yield 0.3;
  };

  // ================================================================ the beginning: the line in the ground
  // He comes as he always came. You do not go. It is your blade that draws the line now; and he takes a step back
  M.enter.turn = function* (S, sc) {
    var k = S.kit, P = S.P, V = S.V, m = S.mid, c = S.st.cam, i, line, x; hook(S, sc); M.free(S); P.x = P.px = m - 104; V.x = V.px = m + 78; P.flip = false; V.flip = true; c.foc = c.hold = m + 40; k.play(P, 'stand'); k.play(V, 'stalk'); sfx('hunt_silence', 1, 1);
    for (i = 0; i < 2; i++) { k.go(V, V.x - 13, 0.5, k.eLin); yield 0.42; sfx('hunt_step', 1, 1); k.shake(1.5); yield 0.1; } k.play(V, 'stand', 0.2); yield 0.2;      // as always, two steps
    c.zf = 2; c.hold = c.foc = P.x + 16; line = [P.x + 6, P.x + 14]; A.lines.push(line); k.play(P, 'walk', 0.3); k.spark(P.x + 16, -1, 10, -PI / 2, 2, 130); sfx('draw', 0.45, 1); yield 0.3;
    k.play(P, 'walk'); k.go(P, m - 46, 1.45, k.eLin); for (i = 0; i < 22; i++) { x = P.x + 14; line[1] = x; c.hold = P.x + 18; if (i % 2) k.spark(x, -1, 3, PI + 0.5, 0.9, 120); if (i % 7 === 3) sfx('step', 0.7, 0.9); if (i % 5 === 0) sfx('clash_s', 0.4, 0.22); if (i === 12) { c.zf = 1; } yield 0.066; } line[1] = P.x + 14;
    k.play(P, 'stand', 0.2); sfx('hunt_heart', 1, 1, { rate: 0.7 }); yield 0.42; c.hold = V.x; c.zf = 1.5; yield 0.3;      // and he
    V.flip = true; k.play(V, 'walk', 0.5, 5, 3); k.go(V, V.x + 8, 0.42, k.eIO); sfx('step', 0.5, 1); yield 0.46; k.play(V, 'stand', 0.16); yield 0.24; k.play(V, 'walk', 0.4, 2, 0); k.go(V, m + 44, 0.36, k.eIO); sfx('step', 0.45, 1); k.puff(V.x + 6, 30, true); yield 0.4;
    c.zf = 0; c.hold = null; k.play(P, 'idle', 0.2); k.play(V, 'idle', 0.3); yield 0.3; yield* M.done(S);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
