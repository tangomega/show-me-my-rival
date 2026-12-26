// SHOW ME MY RIVAL 2.0 - the Liar, rooms III WINDOWS and IV STRINGS (frame: liar_a.js).
// III  A black street. He is a hole cut in the night, and morning falls out of him on to you. In every window you stand again, a beat late.
// IV   Behind the scenery. He hangs on red strings; the others of him hang limp on a rail.
(function (R) {
  'use strict';
  var L = R.Liar7; if (!L) return;
  var M = Math, PI = M.PI, sin = M.sin, abs = M.abs, rnd = M.round, min = M.min, max = M.max, sqrt = M.sqrt, cos = M.cos, flr = M.floor, H = R.Fort.H, G = R.Grit, K = G.kit, P7 = R.Pal.R7, INK = P7.night[0], RED = P7.cloth, T = K.HUES[0], LIT = T[6], hex = R.Pal.hex, fill = K.fill, h = G.h, sfx = H.sfx, X0 = 90;
  function cl(v, a, b) { return H.cl(v, a === undefined ? 0 : a, b === undefined ? 1 : b); }
  function* tw(sec, f) { var E = R.Engine, t0 = E.time, u = 0; while (u < 1) { u = min(1, (E.time - t0) / sec); f(u); yield 0.001; } }
  function ln(g, c, x0, y0, x1, y1, w) { var dx = x1 - x0, dy = y1 - y0, n = max(1, M.ceil(max(abs(dx), abs(dy)))), i; g.fillStyle = hex[c]; for (i = 0; i <= n; i++) g.fillRect(rnd(x0 + dx * i / n - (w - 1) / 2), rnd(y0 + dy * i / n - (w - 1) / 2), w, w); }
  function poly(g, c, a) { g.beginPath(); for (var i = 0; i < a.length; i += 2) g.lineTo(rnd(a[i]), rnd(a[i + 1])); g.closePath(); if (c >= 0) { g.fillStyle = hex[c]; g.fill(); } }
  function thud(x, v) { shake(2 + 4 * v); kick(0, 5 * v); puff(x - 7, -70, true); puff(x + 7, 70, true); k.hit.dust(x, 0, 0.5 + 0.7 * v); if (v > 0.7) k.hit.slabs(x, 1, v); sfx('land', 0.9 - 0.35 * v); }
  function tap(a, y, dir, big) { a.white = 20; a.hurt = 0.08; hold(big ? 0.07 : 0.035); shake(big ? 3 : 1.4); kick(dir * (big ? 5 : 2), 1); spark(a.x, y, big ? 14 : 7, dir > 0 ? -0.4 : PI + 0.4, 1.6, 240, 23, 21); }
  // a move; what it did to the room (w) is undone when it ends
  function mv(n, cell, id, who, fl, fn) { L.add([n], cell, id, who, fl, function* (c, A, B, d, q) { use(q); try { yield* fn(c, A, B, d, (n === 3 ? w3 : w4)(S.o)); } finally { S.o.c3 = S.o.c4 = null; } }); }
  // the words of the stage that is on
  var S, k, pl, go, lift, hop, cut, pose, eIn, eOut, eIO, eLin, shake, puff, line, ring, halt, hold, kick, spark;
  function use(q) { S = q; k = S.kit; pl = k.play; go = k.go; lift = k.lift; hop = k.hop; cut = k.cut; pose = k.pose; eIn = k.eIn; eOut = k.eOut; eIO = k.eIO; eLin = k.eLin; shake = k.shake; puff = k.puff; line = k.line; ring = k.ring; halt = k.halt; hold = k.hold; kick = k.kick; spark = k.spark; }
  function front(f) { S.fx.front.push(f); }
  function behind(f) { S.fx.back.push(f); }
  function near(z, x) { H.near(S, z, x); }
  function loose(z) { H.loose(S, z); }
  function land(c, d) { H.land(c, S, d); }
  function ground(a) { H.ground(a, k); }
  function top(w) { S.st.top = w; }
  function snap(a, c, col) { return R.Art.snap7(a, c || null, col); }
  function pic(p, n, up) { p.g.drawImage(p.q[n][p.v].get(p.hue), -X0 - p.cx, p.fy - (up || 0)); }
  function now(v) { return R.Engine.time * v; }
  function hush() { sfx('silence', 1, 0.4); }
  function set(a, x) { a.x = a.px = x; }
  function ink(g, x, y, w, h) { fill(g, INK, x, y, w, h); }
  function bar(g, a, b, c, d, w) { ln(g, INK, a, b, c, d, w); }
  function up(a) { pl(a, 'rise', 0.24); }
  function twang(p, v) { sfx('string', p, v); }
  function put(g, cv, x, y, sx, sy) { if (!cv) return; g.save(); g.translate(rnd(x), rnd(y)); g.scale(sx, sy); R.Art.put7(g, cv, 0, 0); g.restore(); }

  // ================================================================ III WINDOWS
  // the windows: left, top; 20 by 27
  var WIN = [], DARK = [3, 8, 1, 12, 6, 10], EYE = { x: 121, y: -117, r: 28 };
  [[-82, 4], [-54, 7], [0, 0], [29, 3], [58, -1], [158, -7], [187, -4], [216, -8]].forEach(function (q, c) { for (var r = 0; r < 4; r++) if (h(c, r, 91) > 0.17 || r === 0) WIN.push([q[0] + (r & 1), -116 + q[1] - r * 42]); });
  WIN.sort(function (a, b) { return b[1] - a[1] + (abs(a[0] - 70) - abs(b[0] - 70)) * 0.35; });
  var L3 = L.room(3, {}), L4 = L.room(4, {});
  function w3(o) { return o.c3 || (o.c3 = { out: {}, hit: {}, blink: 0, night: 0, lit: 99, fall: {} }); }
  function roof(x) { return x < -12 ? -262 - abs(x + 50) * 0.3 : x < 90 ? -292 + (x < 20 ? 0 : (x - 20) * 0.5) : x < 151 ? -84 - (x > 117 && x < 127 ? 9 : 0) : -270 + (x - 150) * 0.2; }
  function closest(x, top) { var b = 0, i, d, m = 1e9; for (i = 0; i < WIN.length; i++) { d = abs(WIN[i][0] + 10 - x) + abs(WIN[i][1] - (top || -116)) * 0.5; if (d < m) { m = d; b = i; } } return b; }
  function nf(X, Y, v) { return K.fl(X + v * 40, Y); }
  function ns(X, Y, v) { return K.st(X + v * 17, Y + v * 29); }
  function nb(X, Y, v) { return K.st(rnd(X * 0.6) + v * 31, Y * 5 + v * 13); }
  function build3(K) {
    var q = { late: [], n: 0, w: 0 };
    q.wall = K.sheets(360, 310, function (X, Y, v) {
      var x = X - X0, y = Y - 310, f = nf(X, Y, v), s = ns(X, Y, v), top = roof(x) + (f - 0.5) * 5, u; if (y < top) return -1; if (y < top + 3) return s > 0.35 ? 3 : 1;
      if (abs(x + 12) < 1.5 || abs(x - 90) < 1.5 || abs(x - 151) < 1.5) return f > 0.3 ? 2 : 0; if (y > -86 && y < -82) return s > 0.5 ? 3 : 0; if (y > -82) return s > 0.93 ? 1 : 0;
      u = K.md(y + 86, 42); if (u > 38) return s > 0.7 ? 2 : 0; return s > 0.88 ? 2 : s > 0.8 ? 1 : 0; });
    q.lit = K.sheets(360, 86, function (X, Y, v) { var f = nf(X, Y, v), s = ns(X, Y, v), br = Y % 11 === 0 && f > 0.55; if (Y < 3) return 0; return br ? 3 : s > 0.88 ? 6 : s < 0.09 ? 3 : 5; });
    q.sky = K.sheets(180, 310, function (X, Y, v) { var s = K.st(X + v * 23, Y * 2 + v * 7); return s > 0.93 ? 1 : 0; });
    q.floor = K.sheets(360, 110, function (X, Y, v) { var s = nb(X, Y, v), f = K.fl(X + v * 9, Y); if (Y < 2) return s > 0.3 ? 3 : 0; return Y % (7 + (Y >> 4) * 3) === 0 ? (f > 0.5 ? 2 : 0) : s > 0.94 ? 2 : 0; });
    q.wet = K.sheets(360, 110, function (X, Y, v) { var s = nb(X, Y, v); return s > 0.26 + Y / 190 ? (Y < 46 ? 5 : 4) : Y < 24 ? 3 : -1; });
    q.pane = K.sheets(20, 27, function (X, Y, v) { var s = K.st(X + v * 17, Y + v * 11); return s > 0.86 ? 4 : s > 0.6 ? 6 : 5; });
    // your hood from in front: it looks at the button
    q.hood = K.sheet(18, 22, function (X, Y) { var x = abs(X - 8.5), w = Y < 11 ? sqrt(max(0, 1 - (Y - 11) * (Y - 11) / 121)) * 6.5 : Y < 14 ? 5.5 : 8.6; return x <= w ? 0 : -1; });
    return q;
  }
  function eye(p, w) {                                                    // it opens with every wound of his
    var g = p.g, m = p.m, r = EYE.r, x = EYE.x - p.cx, y0 = p.fy + EYE.y, s = p.o.S, op = cl(0.2 + 0.8 * (1 - s.hp.r) - w.blink * 1.2, 0, 1), i, a, l, v = p.v, px, py, t = p.t, k = K.md(t, 4.3); if (k < 0.16 && !w.blink) op *= 0.1;
    for (i = -r; i <= r; i++) { a = sqrt(r * r - i * i) + h(i, v, 41) * 2; fill(g, m[i < -r * 0.2 ? 2 : 1], x - a, y0 + i, a * 2, 1); if (h(i, v, 43) > 0.6) fill(g, m[3], x - a, y0 + i, a * 0.5, 1); }
    l = r * op; for (i = -flr(l); i <= l; i++) { a = l < 1 ? 0 : (r - 1) * sqrt(1 - abs(i) / (l + 0.5)) + h(i, v, 42) * 2; fill(g, m[6], x - a, y0 + i, a * 2, 1); }
    ln(g, m[4], x - r, y0 + 1, x + r, y0 + 1, 1);
    if (l > 5) { px = x + (s.pick ? { S: -10, G: 0, F: 10 }[s.pick] : cl(((w.look === undefined ? p.px : w.look) - EYE.x) * 0.16, -11, 11)); py = y0 + (s.pick ? 5 : 2); a = min(9, l * 0.62); for (i = -flr(a); i <= a; i++) { k = sqrt(a * a - i * i); if (abs(py + i - y0) < l) fill(g, m[0], px - k, py + i, k * 2, 1); } fill(g, m[6], px + 2, py - 4, 2, 2); }
  }
  function windows(p, w) {
    var g = p.g, m = p.m, q = p.q, s = p.o.S, i, W, x, y, c, u, pane = q.pane[p.v].get(p.hue), dx; for (i = 0; i < WIN.length; i++) {
      W = WIN[i]; x = W[0] - p.cx; y = p.fy + W[1]; if (x < -24 || x > 184 || y < -30) continue;
      fill(g, m[0], x - 2, y - 2, 24, 31); if (w.lit <= i || w.out[i] || DARK.indexOf(i) >= 0 && DARK.indexOf(i) < s.thrown) { fill(g, m[1], x, y, 20, 1); fill(g, m[2], x - 1, y + 28, 22, 1); continue; }
      if (w.hit[i] && s.t - w.hit[i] < 0.13) { fill(g, m[0], x, y, 20, 27); poly(g, p.m[6], [x + 1, y + 3, x + 19, y + 21, x + 19, y + 25, x + 1, y + 5]); continue; }
      g.drawImage(pane, rnd(x), rnd(y)); g.save(); g.beginPath(); g.rect(rnd(x), rnd(y), 20, 27); g.clip();
      if (s.pick) { g.drawImage(q.hood.get(0), rnd(x) + 1, rnd(y) + 6); dx = { S: -1, G: 0, F: 1 }[s.pick]; if (K.md(p.t + i * 0.7, 3) > 0.12) { fill(g, m[6], x + 7 + dx, y + 16, 2, 2); fill(g, m[6], x + 12 + dx, y + 16, 2, 2); } }
      else { c = q.late[(q.n + 8 - 1 - i % 5) % 8]; u = w.fall[i]; if (u) { u = cl((s.t - u) / 0.35); g.translate(rnd(x + 10), rnd(y + 28)); g.rotate((i & 1 ? 1 : -1) * u * u * 1.5); if (c) put(g, c, 0, 0, 0.64, 0.64); } else if (c) put(g, c, x + 10 + (i % 3 - 1) * 2, y + 28, 0.64, 0.64); }
      g.restore(); fill(g, m[0], x + 9, y, 1, 27); fill(g, m[0], x, y + 9, 20, 1); fill(g, m[4], x - 2, y + 28, 24, 1);
    }
  }
  L.room(3, {
    near: 74, far: 84, build: build3,
    // he is not there: white, with scraps of night on him; only the scarf is something
    ink: function (c, l, f, s, e, w) { if (w === 'cloth') return l > 0.3 ? null : f < 20 ? INK : LIT; if (w === 'bone') return l > 0.5 ? LIT : INK; if (w === 'steel') return l > 0.3 ? LIT : T[4]; if (e && f > 150) return T[4]; return f < 20 ? INK : l < 0.06 && s > 176 ? T[3] : s > 236 ? T[4] : LIT; },
    back: function (p) {
      var g = p.g, o = p.o, w = w3(o), s = o.S, V = w.V || L._v || { x: 125, px: 125, y: 0 }, Y = L._p || { x: 55 }, x, y, d, i, a, b, m = p.m, k; p.px = Y.x;
      if (w.night >= 1) { fill(g, m[0], 0, 0, 180, 700); return; }
      g.drawImage(p.q.sky[p.v].get(p.hue), 0, p.fy - 310); eye(p, w);
      if (s.hp.r < 0.62) { k = cl((0.62 - s.hp.r) / 0.5); a = []; b = []; for (i = 0; i <= 9; i++) { y = p.fy + EYE.y - 28 - i * 15 * k; x = EYE.x - p.cx + (h(i, 3, 44) - 0.5) * 24 + i * 2; d = (1 - i / 9) * (2 + 11 * k) + h(i, p.v, 45); a.push(x - d, y); b.unshift(x + d, y); } poly(g, m[6], a.concat(b)); }
      pic(p, 'wall', 310);
      if (!w.nolight && !w.gone) {                                         // his light, on the wall behind you
        d = Y.x < V.x ? -1 : 1; x = V.x - p.cx; y = p.fy + V.y - 24; b = p.v; w.k = w.open === undefined ? 1 : w.open; g.save(); i = V.y < -4 ? -V.y * 0.5 : -11; poly(g, -1, [x - d * 3, y - 15, x + d * 40, y - 24 - 14 * w.k, x + d * 74, y - 62 * w.k + h(1, b, 46) * 5, x + d * 250, y - 190 * w.k, x + d * 250, p.fy + 2, x + d * i, p.fy + 2]); g.clip(); pic(p, 'lit', 86); g.restore();
      }
      windows(p, w);
    },
    floor: function (p) {
      var g = p.g, w = w3(p.o), V = w.V || L._v || { x: 125, y: 0 }, Y = L._p || { x: 55, y: 0 }, m = p.m, d = Y.x < V.x ? -1 : 1, x = V.x - p.cx, i, W, a, y; fill(g, m[0], 0, p.fy, 180, 320); if (w.night >= 1) return;
      pic(p, 'floor'); for (i = 0; i < 8; i++) { W = WIN[i]; if (w.out[i] || w.lit <= i) continue; for (y = 0; y < 7; y++) { a = 14 * h(i * 9 + y, p.v, 47); fill(g, m[y & 1 ? 2 : 3], W[0] - p.cx + a * 0.6, p.fy + 14 + y * 9 + i % 3 * 3, 18 - a, 1); } }
      if (w.nolight || w.gone) return; g.save(); poly(g, -1, [x - d * 7, p.fy, x + d * 7, p.fy, x + d * 230, p.fy + 26, x + d * 230, p.fy + 110, x + d * 90, p.fy + 110, x - d * 9, p.fy + 8]); g.clip(); fill(g, m[3], 0, p.fy, 180, 2); pic(p, 'wet'); g.restore();
      a = Y.x - p.cx; if (abs(Y.x - V.x) > 12) poly(g, m[0], [a - d * 6, p.fy + 1, a + d * 7, p.fy + 1, a + d * 74, p.fy + 13, a + d * 96, p.fy + 26 + h(0, p.v, 48) * 3, a + d * 70, p.fy + 26, a, p.fy + 7]);
    },
    tick: function (S, dt) {
      var q = L3.q; L._v = S.V; L._p = S.P; if (!q || !S.P.rig7) return; q.w += dt; if (q.w > 0.1) { q.w = 0; q.late[q.n] = snap(S.P, q.late[q.n], INK); q.n = (q.n + 1) % 8; }
    }
  });

  // Night comes down like a blind. Windows go on, with you in them. Then a piece of the night falls over, and he is the hole.
  L3.enter = function* (Q) {
    use(Q); var P = S.P, V = S.V, bl = 0, w, cv, u = 0, i, on = false; near(1);
    front(function (g, ox, fy) { if (bl > 0) { ink(g, 0, 0, 180, bl); fill(g, T[4], 0, bl, 180, 2); ink(g, 0, bl + 2, 180, 4); fill(g, T[3], 86, bl + 6, 1, 9); fill(g, T[5], 85, bl + 15, 3, 3); } if (on && cv) { var c = cos(u * PI / 2); if (c > 0.03) { put(g, cv, V.x - ox, fy + (1 - c) * 9, 1 + u * 0.25, c); } else fill(g, T[1], V.x - ox - 24, fy + 7, 48, 3); } });
    pl(V, 'bow', 0.5); for (i = 1; i <= 5; i++) { yield* tw(0.07, function (v) { bl = (i - 1 + v) * 66; }); sfx('step', 0.4 + i * 0.05, 0.8); shake(1); yield i === 3 ? 0.16 : 0.05; }
    L.go(S, 3); w = w3(S.o); w.lit = 0; w.blink = 1; w.gone = 1; V.hidden = true; pl(V, 'stand'); set(P, 90 - S.set.near / 2); set(V, 90 + S.set.near / 2); P.flip = false; V.flip = true; pl(P, 'stalk'); yield 0.15; bl = 0;
    for (i = 0; i < 12; i++) { w.lit = i + 1; sfx('candle_out', 1.7 + i * 0.07, 0.35); yield i < 3 ? 0.13 : 0.045; } w.lit = 99; pl(P, 'idle', 0.2); yield 0.12; yield* tw(0.3, function (v) { w.blink = 1 - v; }); sfx('lock', 0.6, 0.5); yield 0.15;
    near(1.25); V.hidden = false; V.tint = INK; yield 0.05; cv = snap(V, null, INK); on = true; V.tint = 0; w.gone = 0; w.open = 0; sfx('cut_big', 1.5, 0.6); S.o.c3 = w;
    line(V.x - 14, -52, V.x + 14, -52, 2, 0.1, LIT, LIT); yield 0.22; yield* tw(0.55, function (v) { u = v * v * v; w.open = cl(u * 1.2); }); sfx('stone', 1.4, 0.7); puff(V.x - 10, -40, true); puff(V.x + 10, 40, true); shake(2); near(1.08); yield 0.12; on = false; pl(V, 'bow', 0.6); yield 0.7; pl(V, 'idle', 0.2); S.o.c3 = null; near(0); yield 0.1;
  };

  // lost: the night shuts over you like a lid, the windows drop you one by one, and he stands in your place.   won: you draw him shut like a curtain; an end of the scarf stays out, and you pull it
  L3.wrapped = function* (Q, res, api) {
    use(Q); var P = S.P, V = S.V, d = H.sgn(V.x - P.x), w = w3(S.o), u = 0, i, x, tail = 0;
    if (res.won === 'r') {
      near(1); cut(V, 'tell_F', 0.3); pl(P, 'guard', 0.3, 0, 1); yield 0.35; x = P.x;
      front(function (g, ox, fy) { if (u <= 0) return; var j, a, y = fy - 30; for (j = 0; j < 45; j++) { a = M.pow(abs(j / 22 - 1), 2) * 34; ink(g, j * 4, -10, 4, (y + 10) * u - a * (1 - u) + 10); fill(g, T[3], j * 4, (y + 10) * u - a * (1 - u), 4, 1); ink(g, j * 4, y + (320 - y) * (1 - u) + a * (1 - u), 4, 320); fill(g, T[3], j * 4, y + (320 - y) * (1 - u) + a * (1 - u) - 1, 4, 1); } });
      sfx('gust', 0.5); pl(P, 'sway', 0.5); yield* tw(0.55, function (v) { u = v * v * 0.93; }); yield 0.18; u = 1; sfx('screen_cut', 0.7); hold(0.05); yield 0.3;
      w.nolight = 1; w.gone = 1; V.hidden = true; P.tint = INK; w.blink = 1; near(1); u = 0; for (i = 0; i < 8; i++) { w.fall[i] = S.o.S.t; sfx('land', 1.5 - i * 0.1, 0.4); yield 0.055; } yield 0.26; for (i = 0; i < 8; i++) { w.out[i] = 1; yield 0.03; } hush(); yield 0.16;
      set(V, x + d * 4); set(P, x - d * 12); V.flip = d > 0; V.hidden = false; P.tint = 0; w.nolight = w.gone = 0; w.open = 1.3; top('r'); cut(V, 'bigboot', 0.03); yield 0.03; api.hit(); set(P, x - d * 26); tap(P, -22, -d, true); sfx('deathblow', 1.1, 0.8); ring(P.x, -22, 60, 1, 0.3, 23, 4); pl(P, 'flung'); hop(P, 90 - d * 66, 30, 0.34); yield 0.35; thud(P.x, 0.9); pl(P, 'slam', 0.3, 1, 4); w.out = {}; w.fall = {}; w.blink = 0; near(1.15, P.x + d * 40); yield 0.45;
      pl(V, 'bow', 0.4); yield 0.4; P.flip = d < 0; pl(P, 'getup7', 0.5, 1, 5); yield 0.5;
    } else {
      near(1.35); pl(V, 'tell_S', 0.3, 0, 2); pl(P, 'dash', 0.1); go(P, V.x - d * 25, 0.22, eIO); yield 0.26; pl(P, 'catch', 0.3, 0, 3); H.jump(S, 1.6, V.x - d * 6); sfx('whoosh_s', 0.8); x = V.x; u = 0; tail = 1;
      front(function (g, ox, fy) {
        if (!tail) return; var c = x - ox, j, e = 40 * (1 - u), a, b, s; for (s = -1; s < 2; s += 2) { a = c + s * (e + 1); b = c + s * 44; ink(g, min(a, b), fy - 66, abs(b - a), 66); for (j = 0; j < 6; j++) fill(g, T[j & 1 ? 1 : 2], a + (b - a) * (j + 0.5) / 6 + sin(j + u * 8), fy - 64 + j % 3 * 3, 1, 58); fill(g, T[4], a, fy - 66, 1, 66); }
        if (u > 0.75) { fill(g, LIT, c - e, fy - 60, max(1, e * 2), 60); for (j = 0; j < 22 * tail; j++) fill(g, RED[j % 5 ? 3 : 4], c - d * (2 + j), fy - 34 + j * 0.45 + sin(j * 0.5 - now(9)) * 2, 2, 4); }
      }); pl(P, 'heave', 0.5, 0, 2); yield* tw(0.34, function (v) { u = 0.62 * v; }); twang(0.8); yield 0.14; yield* tw(0.12, function (v) { u = 0.62 + 0.36 * v; }); V.hidden = true; w.gone = 1; shake(3); sfx('door_burst', 1.5, 0.6); yield 0.5;
      pl(P, 'claim', 0.2, 0, 1); go(P, x - d * 20, 0.12); yield 0.22; pl(P, 'hurl', 0.24); tail = 1.6; yield 0.1; tail = 0; w.gone = 0; V.hidden = false; set(V, x); loose(1); api.hit(); tap(V, -26, -d, true); sfx('cut_big', 0.8); sfx('yank', 0.8); pl(V, 'flung'); hop(V, x + d * 34, 58, 0.5); top('p');
      yield 0.5; thud(V.x, 1); pl(V, 'slam', 0.3, 1, 4); go(V, 90 + d * 66, 0.3); pl(P, 'idle', 0.2); yield 0.65; pl(V, 'getup7', 0.7, 1, 5); yield 0.7;
    }
    S.o.c3 = null;
  };
  
  function crash(a, v) { a.sink = false; ground(a); thud(a.x, v); pl(a, 'slam', 0.05, 1, 1); }
  function* back(a, x, sec) { go(a, x, sec, eOut); a.skid = sec; yield sec; }

  // You cut once. Then you cut in every window of the street, a beat late, and all of it reaches him.
  mv(3, 'S', 'c3_allofyou', 'p', '', function* (c, A, B, d, w) {
    var n = min(10, 5 + c.w), i, W, u, x0 = B.x; near(1.2); pl(B, 'tell_F', 0.2, 0, 3); go(B, B.x - d * 8, 0.2); pl(A, 'tell_S', 0.16); yield 0.18; cut(A, 'iaidraw', 0.09); go(A, B.x - d * 34, 0.09, eIn); yield 0.09;
    tap(B, -26, d); sfx('cut_big', 1.3, 0.6); pl(B, 'sway', 0.4); near(1); yield 0.42; pl(A, 'sheathe', 0.5); go(A, x0 - d * 58, 0.2, eIO); front(function (g, ox, fy) { for (var j in w.hit) { W = WIN[j]; u = (S.o.S.t - w.hit[j]) / 0.16; if (u < 1) poly(g, LIT, [W[0] + 10 + (B.x - W[0] - 10) * u - ox, fy + W[1] + 14 - (W[1] + 38) * u, B.x - ox - 5, fy - 32, B.x - ox + 9, fy - 14]); } }); hush();
    for (i = 0; i < n; i++) { W = WIN[i]; w.hit[i] = S.o.S.t; B.white = 8; B.flip = i & 1 ? d < 0 : d > 0; pose(B, i % 3 === 2 ? 'stagger' : 'hit', 1 + i % 2); go(B, x0 + d * i * 2 + (i & 1 ? 3 : -3), 0.04); spark(B.x, -20 - i % 3 * 6, 6, i, 2, 230, 23, 21); shake(1 + i * 0.3); sfx('swing', 1.5 - i * 0.05, 0.7); sfx('hit', 1.4 - i * 0.07, 0.5); yield max(0.035, 0.12 - i * 0.012); }
    w.blink = 1; yield 0.07; w.blink = 0; land(c, d); pl(B, 'flung'); hop(B, x0 + d * 22, 66, 0.52); yield 0.53; crash(B, 0.9); yield 0.1; pl(B, 'slam', 0.3, 2, 4); yield* back(B, B.x + d * 14, 0.25); up(B); yield 0.3;
  });

  // His blade goes past you into a lit window. In there stand two of you; they hold his arm, and the sash comes down.
  mv(3, 'G', 'c3_sash', 'p', 'h', function* (c, A, B, d, w) {
    var x = A.x - d * 15, on = 0, sash = 0, arm = 0, home = B.x, m, cv;
    behind(function (g, ox, fy) { if (!on) return; var a = x - d * 21 - ox - 22, y = fy - 66, i, b; ink(g, a - 4, y - 4, 52, 66); fill(g, LIT, a, y, 44 * on, 58); if (on < 1) return; g.save(); g.beginPath(); g.rect(rnd(a), y, 44, 58); g.clip(); for (i = 0; i < 2; i++) put(g, cv, a + 11 + i * 23, y + 56 + sin(now(9) + i), 1, 1); g.restore(); ink(g, a + 21, y, 2, 16 + sash * 24); ink(g, a - 1, y + 16 + sash * 24, 46, 5); fill(g, T[4], a - 5, y + 59, 54, 2); });
    front(function (g, ox, fy) { if (!arm) return; var i, a = x - d * 22 - ox; for (i = 0; i < 3; i++) bar(g, a + (i - 1) * 9, fy - 22 - i * 5, B.x - d * (6 - i * 5) - ox, fy + B.y - 27 - i * 4, 3); });
    near(1.25); pl(A, 'guard', 0.16, 0, 1); pl(B, 'tell_S', 0.18); yield 0.2; cut(B, 'strike', 0.12); go(B, A.x + d * 36, 0.12, eIn); yield 0.12; H.clang(S, A.x + d * 16, -28, 0.7); cv = snap(A, null, INK); pl(A, 'deflect', 0.4); on = 0.5; yield 0.04; on = 1; top('r');
    pl(B, 'thrust', 0.2, 1, 3); go(B, A.x + d * 9, 0.13, eIn); go(A, A.x + d * 44, 0.16, eIO); yield 0.14; arm = 1; sfx('lock', 0.8); twang(0.7, 0.6); B.hurt = 0.4; pl(B, 'lock', 0.3); near(1.4, x); A.flip = d > 0; pl(A, 'land', 0.2); yield 0.13; go(B, B.x + d * 4, 0.1); yield 0.13; go(B, B.x - d * 6, 0.08); sfx('yank', 1.1); yield 0.2;
    yield* tw(0.09, function (v) { sash = v; }); arm = 0; land(c, d); pose(B, 'gutted', 1); sfx('guard_break', 0.6); sfx('door_burst', 1.2, 0.7); H.stone(S, x, -26, 14, d); yield 0.2; near(1.05);
    pl(A, 'heave', 0.2, 0, 2); yield 0.08; on = 0; B.flip = d < 0; pl(B, 'flip', 0.42, 1, 4); m = home + d * 14; hop(B, m, 52, 0.42); A.flip = d < 0; sfx('whoosh_s', 0.7); go(A, 90 - d * 40, 0.4, eIO); yield 0.43; crash(B, 0.6); pl(B, 'tumble', 0.3, 2, 4); yield 0.35;
  });

  // The moon shuts its eye. Nothing is left but him, as high as a house, and you go into him as through a door.
  mv(3, 'F', 'c3_door', 'p', '', function* (c, A, B, d, w) {
    var x = B.x, z = 0, cv, i; near(1.2); pl(B, 'guard', 0.2, 0, 1); pl(A, 'tell_F', 0.2, 0, 3); go(A, A.x + d * 8, 0.2); yield 0.22; pl(A, 'feint', 0.16, 0, 2); w.look = B.x; yield 0.1; yield* tw(0.12, function (v) { w.blink = v; }); sfx('candle_out', 0.6); w.night = 1; A.tint = INK; top('p'); pose(B, 'stand', 0); B.flip = d > 0; H.jump(S, 1, x); yield 0.07; cv = snap(B, null, LIT); B.hidden = true; z = 1;
    behind(function (g, ox, fy) { if (!z) return; var i, q = 1 + z * 0.1; put(g, cv, x - ox, fy, z, z); for (i = 0; i < 26; i++) fill(g, RED[i % 5 ? 3 : 4], x - ox - 5 * z + i * z * 0.5, fy - 38 * z + sin(i * 0.4 - now(6)) * z + i * i * 0.02, z * 0.5 + 1, z * 2.4); });
    yield* tw(0.4, function (v) { z = 1 + 3 * (1 - (1 - v) * (1 - v)); }); sfx('gust', 0.6, 0.6); A.flip = d < 0; pl(A, 'walk'); go(A, x, 0.7, eLin); for (i = 0; i < 3; i++) { sfx('step', 0.9 - i * 0.1, 0.7); yield 0.23; } pl(A, 'stand'); yield 0.22; B.hidden = false; pl(B, 'sway', 0.3, 0, 1);
    z = 0; hush(); cut(A, 'uppercut', 0.1); yield 0.1; loose(1); w.night = 0; w.blink = 0; A.tint = 0; line(x - d * 10, 0, x + d * 16, -90, 7, 0.2, LIT, LIT); land(c, d); sfx('cut_big', 0.7); ring(x, -26, 60, 1, 0.26, 23, 4); pl(B, 'launch', 0.4); hop(B, x + d * 36, 40, 0.4); yield 0.4;
    crash(B, 0.7); pl(B, 'tumble', 0.3, 1, 4); pl(A, 'crouchland', 0.2, 1, 3); yield* back(B, B.x + d * 8, 0.24); pl(A, 'idle', 0.2); go(A, 90 - d * 20, 0.3, eIO); yield 0.24;
  });

  // He cuts the street, not you; the dark comes down it from window to window, and you run, and it is quicker.
  mv(3, 'S', 'c3_street', 'r', '', function* (c, A, B, d, w) {
    var l = WIN.map(function (q, i) { return i; }).filter(function (i) { return WIN[i][1] > -215; }).sort(function (a, b) { return (WIN[b][0] - WIN[a][0]) * -d; }), i, sl = 0, x0 = B.x, T0 = 0.055;
    behind(function (g, ox, fy) { if (sl) poly(g, LIT, [-10, fy - 101 - 14 * d, 190, fy - 101 + 14 * d, 190, fy - 101 + 14 * d + sl, -10, fy - 101 - 14 * d + sl]); });
    near(1.1); pl(B, 'tell_F', 0.2, 0, 3); pl(A, 'iaidraw', 0.4, 0, 1); yield 0.22; pl(B, 'flip', 0.3, 1, 5); hop(B, B.x + d * 14, 16, 0.3); yield 0.3; A.t = 0; cut(A, 'iaidraw', 0.05); go(A, A.x + d * 6, 0.05); yield 0.05; sfx('screen_cut', 0.9); sl = 7; w.look = B.x; hold(0.07); near(1); yield 0.07; sl = 3; yield 0.07; sl = 1; pl(A, 'sheathe', 0.7); yield 0.1; sl = 0;
    B.flip = d > 0; pl(B, 'sprint'); go(B, x0 + d * 30, l.length * T0, eLin); for (i = 0; i < l.length; i++) { w.fall[l[i]] = S.o.S.t; if (i > 1) w.out[l[i - 2]] = 1; if (WIN[l[i]][0] > -30 && WIN[l[i]][0] < 190) sfx('candle_out', 1.5 - i * 0.03, 0.6); yield T0; } for (i = 0; i < l.length; i++) w.out[l[i]] = 1;
    pl(B, 'skid', 0.2); w.nolight = 1; hush(); yield 0.22; w.nolight = 0; line(x0 - d * 90, -14, x0 + d * 90, -30, 6, 0.2, LIT, LIT); land(c, d); sfx('cut_big', 0.7); B.flip = d < 0; pose(B, 'gutted', 1); yield 0.3; pl(B, 'kneel', 0.3); thud(B.x, 0.3); w.out = {}; w.fall = {}; w.lit = 0; for (i = 0; i < 12; i++) { w.lit = i + 1; yield 0.03; } up(B); yield 0.2;
  });

  // You run your sword into the hole. It comes out of the window above you. Push, and it comes nearer.
  mv(3, 'G', 'c3_ownsword', 'r', '', function* (c, A, B, d, w) {
    var out = 0, i, W, x, y, on = true;
    function arm(g, ox, fy) { if (!on || !out) return; var a = x - ox, b = fy + y, e = fy - 54, l = (e - b) * out, tx = B.x - d * 2 - ox; bar(g, a, b, a + (tx - a) * out * 0.6, b + l * 0.6, 13); ln(g, P7.wood[4], a - 2, b, a - 2 + (tx - a) * out * 0.55, b + l * 0.55, 6); ln(g, P7.wood[3], a + 2, b, a + 2 + (tx - a) * out * 0.55, b + l * 0.55, 2); bar(g, a + (tx - a) * out * 0.6 - 7, b + l * 0.6, a + (tx - a) * out * 0.6 + 7, b + l * 0.6, 5); bar(g, a + (tx - a) * out * 0.6, b + l * 0.6, a + (tx - a) * out, b + l + 34 * out, 7); ln(g, LIT, a + (tx - a) * out * 0.6, b + l * 0.6 + 3, a + (tx - a) * out, b + l + 34 * out, 4); }
    near(1.3); pl(A, 'tell_G', 0.2, 0, 2); pl(B, 'tell_S', 0.18); yield 0.2; cut(B, 'thrust', 0.12); go(B, A.x + d * 30, 0.13, eIn); yield 0.13; pose(B, 'thrust', 3); top('p'); i = closest(B.x + d * 6); W = WIN[i]; x = W[0] + 10; y = W[1] + 24; w.look = B.x; front(arm); sfx('whoosh_f', 0.6); ring(A.x, -26, 16, 1, 0.3, 23, 2); pl(A, 'stand'); yield* tw(0.12, function (v) { out = 0.45 * v; }); sfx('step', 1.6, 0.6); yield 0.34;
    go(B, B.x + d * 7, 0.18, eIO); yield* tw(0.18, function (v) { out = 0.45 - 0.3 * v; }); yield 0.26;
    go(B, B.x - d * 9, 0.16, eIO); yield* tw(0.16, function (v) { out = 0.15 + 0.45 * v; }); yield 0.2; pl(A, 'bow', 0.4); yield 0.24;
    pl(B, 'thrust', 0.12, 2, 3); go(B, A.x + d * 24, 0.09, eIn); yield* tw(0.09, function (v) { out = 0.6 + 0.4 * v; }); land(c, d); sfx('cut_big', 0.8); pl(B, 'sinking', 0.1); shake(4); line(x, y, B.x, -20, 6, 0.16, LIT, LIT); yield 0.14; pl(B, 'kneel', 0.2); thud(B.x, 0.5); yield* tw(0.16, function (v) { out = 1 - v; }); on = false; w.out[i] = 1; sfx('door_burst', 1.8, 0.5);
    cut(A, 'kick', 0.12); yield 0.12; sfx('shove', 0.9); tap(B, -16, d); pl(B, 'tumble', 0.4); yield* back(B, 90 + d * 52, 0.36); up(B); yield 0.24;
  });

  // You guard yourself against an outline. The red has gone out of it; he is climbing out of a window over your head.
  mv(3, 'F', 'c3_outline', 'r', '', function* (c, A, B, d, w) {
    var cv, u = 0, x, i, W, on = true; near(1.15); pl(B, 'guard', 0.2, 0, 1); pl(A, 'tell_F', 0.2, 0, 3); go(A, A.x + d * 14, 0.24, eIO); yield 0.28; pose(A, 'taunt2', 1); yield 0.08; cv = snap(A, null, LIT); x = A.x; w.V = { x: x, y: 0 };
    front(function (g, ox, fy) { if (on && cv) { put(g, cv, x - ox + d * 9 * u, fy, 1, max(0.04, cos(u * PI / 2))); if (u < 0.1) { ink(g, x + d * 4 - ox, fy - 45, 2, 2); ink(g, x + d * 8 - ox, fy - 45, 2, 2); } } });
    i = closest(B.x - d * 6); W = WIN[i]; w.out[i] = 1; set(A, W[0] + 10); A.y = W[1] + 27; A.airborne = true; halt(A); A.flip = d < 0; pl(A, 'crouchland', 0.5, 2, 3); pose(A, 'crouchland', 2); near(1); twang(1.5, 0.4); yield 0.42;
    pl(B, 'pommel', 0.2, 1, 2); go(B, B.x - d * 5, 0.12); yield 0.14; sfx('step', 1.8, 0.5); yield* tw(0.3, function (v) { u = v * v; }); on = false; w.V = null; puff(x, d * 40, true); sfx('land', 1.7, 0.4); pl(B, 'stand'); yield 0.22;
    pl(A, 'leap', 0.1); top('r'); go(A, B.x - d * 15, 0.24, eLin); cut(A, 'axe', 0.22); lift(A, -20, 0.24, eIn); sfx('whoosh_s', 0.6); yield 0.2; pl(B, 'guard', 0.05, 0, 0); yield 0.04; land(c, d); sfx('deathblow', 1.2, 0.7); pl(B, 'slam', 0.06, 0, 1); thud(B.x, 1); pl(A, 'flip', 0.26, 1, 5); hop(A, A.x - d * 26, 14, 0.26); yield 0.1; pl(B, 'slam', 0.3, 2, 3); hop(B, B.x + d * 20, 12, 0.3); yield 0.3;
    pl(A, 'bow', 0.4); pl(B, 'slam', 0.1, 3, 4); yield 0.3; pl(B, 'getup7', 0.4, 2, 5); yield 0.36;
  });

  // ================================================================ IV STRINGS
  // c4: { cut {string: 1}, slack, you: 1 they are on you, cx, cy: the cross held elsewhere, up3: how far the street is hoisted }
  var SX = [-66, -34, -2, 30, 63, 97, 131, 164, 198, 232], RAIL = -137, Z = { x: 125, y: -124, a: 0, v: 0, J: null };
  function w4(o) { return o.c4 || (o.c4 = { cut: {}, slack: 0, you: 0 }); }
  function joints(a) {
var q = R.Rig7, f = q.posesOf(a.who, a.clip), s = a.flip ? -1 : 1, D = q.K; q.solve(f[min(S0.kit.frameOf(a), f.length - 1)], q.BODY[a.who]);
    return [[D.head[0], D.head[1] + 7], D.hand, D.handF, D.kn, D.knF].map(function (j) { return [a.x + s * j[0], a.y - j[1]]; });
  }
  var S0 = null;
  function strand(g, x0, y0, x1, y1, sl, c) { var n = max(2, M.ceil(abs(y1 - y0) + abs(x1 - x0))), i, u, x; g.fillStyle = hex[c]; for (i = 0; i <= n; i++) { u = i / n; x = x0 + (x1 - x0) * u + sin(u * PI) * sl * sin(u * 7 + now(3)); g.fillRect(rnd(x), rnd(y0 + (y1 - y0) * u + sin(u * PI) * abs(sl) * 0.5), 2, 1); } }
  function cross(g, x, y, a) { var c = cos(a), s = sin(a); ln(g, T[4], x - 17 * c, y - 17 * s - 1, x + 17 * c, y + 17 * s - 1, 3); bar(g, x - 17 * c, y - 17 * s + 1, x + 17 * c, y + 17 * s + 1, 3); bar(g, x - 5 * c - 4, y + 5, x + 4, y - 7, 3); }
  function strings(g, ox, fy, S) {      // the only red in here
    var w = w4(S.o), s = S.o.S, on = w.you > 0 ? S.P : S.V, J = Z.J, x = Z.x - ox, y = fy + Z.y, i, sl, t, OFF = [0, -14, 13, -7, 8]; if (w.none || !J) return;
    fill(g, RED[2], x - 4, fy - 420, 2, 420 + Z.y); fill(g, RED[2], x + 4, fy - 420, 2, 420 + Z.y);
    for (i = 0; i < 5; i++) { t = i && (w.cut[i] || !w.you && s.hits.r - S.o.h4 >= i); if (t) { strand(g, x + OFF[i], y, x + OFF[i] + sin(now(2) + i) * 5, y + 16 + i * 3, 3, RED[3]); continue; } if (on.hidden) continue; sl = s.pick && !S.busy ? 0 : (w.slack + (s.thrown * 0.8)) * (i & 1 ? 1 : -1) * (i ? 1 : 0.3); strand(g, x + OFF[i] * cos(Z.a), y + OFF[i] * sin(Z.a), J[i][0] - ox, fy + J[i][1], sl, RED[i % 2 ? 3 : 4]); }
    cross(g, x, y, Z.a);
  }
  
  function rack(g, ox, fy, o, t, m) {
    var i, x, s = o.S, w = w4(o), a, up; for (i = 0; i < SX.length; i++) { x = SX[i] - ox + sin(t * 0.8 + i * 1.7) * 1.4 + (w.jolt ? sin(t * 31 + i) * 3 : 0); if (x < -20 || x > 200 || w.gone === i) continue; up = s.pick || w.look || i * 7 % 10 < (s.hits.r - o.h4) * 3; a = fy + RAIL; ink(g, x, a, 1, 14); ink(g, x - 9, a + 10, 18, 2); fill(g, m[3], x - 9, a + 9, 18, 1); g.save(); g.translate(rnd(x), a + 7); if (i & 1) g.scale(-1, 1); g.drawImage(L4.q.doll[up ? 1 : 0][(flr(t * 6) + i) % 3].get(0), -15, 0); g.restore(); }
  }
  function sack(g, x, y) { poly(g, INK, [x - 3, y - 6, x + 3, y - 6, x + 11, y + 5, x + 13, y + 20, x + 8, y + 27, x - 9, y + 27, x - 13, y + 18, x - 10, y + 4]); fill(g, T[3], x - 10, y + 7, 2, 12); fill(g, T[4], x - 3, y + 3, 6, 1); fill(g, T[2], x - 5, y + 20, 8, 1); }
  function build4(K) {
    var q = {}; function seg(x, y, x0, y0, x1, y1) { var a = x1 - x0, b = y1 - y0, u = cl(((x - x0) * a + (y - y0) * b) / (a * a + b * b)); a = x - x0 - a * u; b = y - y0 - b * u; return sqrt(a * a + b * b); }
    // boards with light between them; before them the pale back of a painted flat
    q.wall = K.sheets(360, 330, function (X, Y, v) {
      var x = X - X0, y = Y - 330, f = nf(X, Y, v), s = ns(X, Y, v), u, b = flr(X / 17), e = f * 1.6, l = 13 - y * 0.05 + e, r = 165 + y * 0.03 - e, tp = -152 + (x - 90) * 0.05 + e, d;
      if (x > l && x < r && y > tp && y < -1) {
        d = min(x - l, r - x, y - tp); if (d < 5) return d < 1 ? 0 : s > 0.7 ? 2 : 0; if (abs(y + 74 - (x - 90) * 0.02) < 2.6 || abs(x - 91) < 2.2) return s > 0.62 ? 3 : 2;
        d = min(seg(x, y, 16, -4, 88, -72), seg(x, y, 162, -4, 94, -72)); if (d < 1.7) return s > 0.4 ? 3 : 4;
        if (y > -16 && x > 112 && x < 118 || y > -11 && x > 36 && x < 40) return 4; return s > 0.86 ? 6 : s < 0.1 ? 3 : s < 0.2 ? 4 : 5;
      }
      if (y < -190) { d = K.md(-y, 62); if (d < 9 && y < -200) return d > 7 ? (s > 0.4 ? 3 : 1) : s > 0.9 ? 1 : 0; }
      u = K.md(X, 17); if (u < 1 + (h(b, 1, 71) > 0.6 ? 2 : 0) && y > -214 + h(b, 3, 71) * 50 && y < -6) return s > 0.24 ? (y > -150 ? 5 : 4) : 1; if (u < 5 && y > -150) return s > 0.72 ? 3 : 0; return s > 0.9 ? 2 : s < 0.07 ? 1 : 0; });
    q.floor = K.sheets(360, 120, function (X, Y, v) {
      var x = X - 180, k = 1 + Y / 70, u = K.md(x / k + 200, 22), s = nb(X, Y, v), wx = abs(x / k + 1); if (Y < 2) return s > 0.3 ? 3 : 0; if (u < 1.2 / k) return 0;
      if (Y > 5 && Y < 40 && wx < 70 - Y * 0.5) return s > 0.32 ? 5 : s > 0.2 ? 3 : 1; return s > 0.9 ? 2 : s < 0.08 ? 1 : 0; });
    q.doll = [0, 1].map(function (up) { return K.sheets(30, 56, function (X, Y, v) {
      var x = X - 14.5, y = Y, f = K.fl(X + v * 13, Y), hx = up ? 1 : 4, hy = up ? 2 : 9, e = (x - hx) * (x - hx) / 18 + (y - hy - 6) * (y - hy - 6) / 38, w, a;
      if (e < 1) { if (up) { if (y === hy + 6 && (abs(x - hx - 1.5) < 1 || abs(x - hx + 2.5) < 1)) return 0; return e > 0.86 ? 0 : 6; } if (y > hy + 6 && y < hy + 8 && x > hx - 1 && x < hx + 3) return 0; return e > 0.86 ? 0 : 5; } if (e < 1.4) return 0;
      w = y < 6 ? -1 : y < 24 ? 8.4 - (y - 6) * 0.14 : -1; if (abs(x) < w + f) return x < -w + 2 && f > 0.4 ? 3 : 0;
      a = min(seg(x, y, -8, 8, -10.5, 24), seg(x, y, -10.5, 24, -9, 38), seg(x, y, 8, 8, 10, 25), seg(x, y, 10, 25, 11, 37)); if (a < 2 + f * 0.6) return 0; if (seg(x, y, -9, 39, -8.6, 42) < 1.3 || seg(x, y, 11, 38, 11.4, 41) < 1.3) return 3;
      a = min(seg(x, y, -3.6, 23, -4.4, 38), seg(x, y, -4.4, 38, -3, 51), seg(x, y, 3.6, 23, 4.8, 39), seg(x, y, 4.8, 39, 6, 50)); return a < 2.5 + f * 0.8 ? 0 : -1; }); });
    return q;
  }
  function room3at(p, dy) { var q = p.q, fy = p.fy, a = p.o.c3; p.q = L3.q; p.fy -= dy; p.g.save(); p.g.beginPath(); p.g.rect(0, 0, 180, p.fy); p.g.clip(); L3.back(p); p.g.restore(); p.q = q; ink(p.g, 0, p.fy, 180, 5); fill(p.g, T[4], 0, p.fy + 5, 180, 1); p.fy = fy; p.o.c3 = a; }
  L.room(4, {
    near: 72, far: 82, build: build4,
    ink: function (c, l, f, s, e, w, o) { if (o.c4 && o.c4.up3 < 70) return L3.ink(c, l, f, s, e, w); return w === 'cloth' ? (l > 0.7 ? T[4] : l > 0.5 ? (s > 96 ? T[3] : T[2]) : l > 0.3 && s > 150 ? T[2] : INK) : null; },
    back: function (p) {
      var g = p.g, o = p.o, w = w4(o), i, x, t = p.t, m = p.m, a = [96, 158, 172, 116, 176, 90]; pic(p, 'wall', 330);
      if (w.up3 === undefined || w.up3 > 40) { ink(g, 0, p.fy + RAIL - 2, 180, 3); fill(g, m[3], 0, p.fy + RAIL - 3, 180, 1); rack(g, p.cx, p.fy, o, t, m); }
      for (i = 0; i < 6; i++) { x = [-58, 4, 20, 172, 183, 246][i] - p.cx; ink(g, x, p.fy - 330, 1, 330 - a[i]); if (i !== 1 && i !== 4) sack(g, x, p.fy - a[i] + sin(t + i) * 1.5); }
      if (w.up3 !== undefined) room3at(p, w.up3); if (S0) strings(g, p.cx, p.fy, S0);
    },
    floor: function (p) { fill(p.g, p.m[0], 0, p.fy, 180, 320); pic(p, 'floor'); },
    front: function (p) { var g = p.g, i, x; for (i = 0; i < 2; i++) { x = [-34, 206][i] - p.cx; ink(g, x - 9, p.fy - 330, 18, 345); fill(g, T[2], x + (i ? -9 : 8), p.fy - 330, 1, 344); } },
    tick: function (S, dt) {
      var o = S.o, w = w4(o), s = o.S, a = w.you ? S.P : S.V, J, i, k = min(1, dt * (w.slack > 6 ? 9 : 26)), tx, ty, z = !S.busy && s.pick; dt = min(dt, 0.03); S0 = S; J = a.def && a.def.hd && joints(a); if (o.h4 === undefined) o.h4 = s.hits.r; if (J) { if (!Z.J || Z.on !== a) { Z.J = J; Z.on = a; } else for (i = 0; i < 5; i++) { Z.J[i][0] += (J[i][0] - Z.J[i][0]) * k; Z.J[i][1] += (J[i][1] - Z.J[i][1]) * k; } }
      tx = w.cx === undefined ? a.x - 1 : w.cx; ty = w.cy === undefined ? min(-78, -80 + a.y) - (z ? 5 : 0) + sin(s.t * 1.7) * 1.5 : w.cy; Z.v += ((tx - Z.x) * 90 - Z.v * 11) * dt; Z.x += Z.v * dt; Z.y += (ty - Z.y) * min(1, dt * 12); Z.a = cl(-Z.v * 0.004, -0.6, 0.6) + sin(s.t * 1.3) * 0.05 + ({ S: -0.2, F: 0.2 }[z] || 0);
    }
  });
  function heap(g, x, y) { poly(g, INK, [x - 19, y, x - 15, y - 7, x - 6, y - 8, x, y - 14, x + 8, y - 9, x + 16, y - 6, x + 21, y]); ln(g, T[3], x - 15, y - 8, x, y - 15, 1); ln(g, T[3], x, y - 15, x + 16, y - 7, 1); fill(g, T[6], x + 9, y - 6, 8, 6); ink(g, x + 8, y - 6, 1, 6); ink(g, x + 11, y - 3, 1, 1); }
  // the strings let go of him and take one from the rail
  function* next4(slot, x, sec, drop) {
    var V = S.V, w = w4(S.o); w.slack = 14; w.none = 0; V.hidden = true; set(V, SX[slot]); V.y = RAIL + 52; V.airborne = true; pl(V, 'undone', 0.6, 0, 1); Z.on = null; yield 0.02; Z.J = [0, 1, 2, 3, 4].map(function (i) { return [Z.x + (i - 2) * 9, Z.y + 26]; }); Z.on = V; twang(0.7); yield* tw(sec, function (v) { w.slack = 14 * (1 - v); w.cy = -78 - 74 * v; }); w.look = 1; sfx('lock', 1.2, 0.6); w.gone = slot; V.hidden = false; w.slack = 0; yield 0.12; if (drop) { w.cy = undefined; go(V, x, 0.34, eIO); lift(V, 0, 0.34, eIn); yield 0.34; ground(V); pl(V, 'crouchland', 0.3, 1, 3); sfx('land', 1); yield 0.2; }
  }

  // The street goes up on two ropes: it was a flat. He is dropped, and picked up again, the head last.
  L4.enter = function* (Q) {
    use(Q); var P = S.P, V = S.V, w, u; near(1); pl(P, 'idle'); pl(V, 'stand'); yield 0.25; S.o.c3 = null; L.go(S, 4); w = w4(S.o); w.up3 = 0; w.none = 1; sfx('yank', 0.7); shake(2);
    yield* tw(0.16, function (v) { w.up3 = 9 * v; }); twang(0.6); yield 0.3; sfx('whoosh_s', 0.45); pl(P, 'sway', 0.4); yield* tw(0.75, function (v) { u = v * v * (3 - 2 * v); w.up3 = 9 + 330 * u; }); w.up3 = undefined; w.jolt = 1; shake(2.5); sfx('land', 0.6, 0.6); yield 0.08; w.jolt = 0;
    pl(V, 'sink', 0.2, 0, 2); thud(V.x, 0.4); yield 0.35; w.none = 0; w.slack = 12; w.cy = -190; Z.y = -190; Z.x = V.x; yield 0.02; w.cy = undefined; yield* tw(0.3, function (v) { w.slack = 12 * (1 - v); }); sfx('lock', 1.4, 0.7);
    pl(V, 'dangle'); lift(V, -10, 0.1); twang(1); yield 0.2; lift(V, -4, 0.1); twang(1.3); yield 0.16; lift(V, 0, 0.12, eIn); pl(V, 'undone', 0.2, 0, 0); yield 0.14; ground(V); pl(V, 'stand'); w.look = 1; twang(1.7); shake(1); yield 0.3; pl(V, 'bow', 0.5); w.look = 0; yield 0.5; pl(V, 'idle', 0.2); S.o.c4 = null; near(0);
  };

  // lost: he drops in a heap, the red runs over to the rail, and another of him comes down on you.   won: you cut string after string; they fetch the next one
  L4.wrapped = function* (Q, res, api) {
    use(Q); var P = S.P, V = S.V, d = H.sgn(V.x - P.x), w = w4(S.o), hx = null, i, x;
    behind(function (g, ox, fy) { if (hx !== null) heap(g, hx - ox, fy); });
    if (res.won === 'r') {
      near(1.2); pl(V, 'tell_S', 0.24, 0, 2); pl(P, 'guard', 0.2, 0, 1); yield 0.36; w.slack = 14; pl(V, 'sink', 0.24, 0, 3); twang(0.5); yield 0.1; thud(V.x, 0.4); yield 0.2; hx = min(132, max(48, V.x)); pl(P, 'stand'); P.flip = d < 0; near(1, 90); i = d > 0 ? 3 : 7; if (abs(SX[i] - P.x) > 60) i = 4; yield* next4(i, P.x, 0.5); yield 0.16;
      top('r'); w.cy = undefined; w.look = 0; V.flip = d > 0; pl(V, 'aerial', 0.2, 0, 2); go(V, P.x + d * 22, 0.24, eIn); lift(V, -14, 0.24, eIn); sfx('whoosh_s', 0.6); yield 0.14; cut(V, 'bigboot', 0.09); yield 0.1; api.hit(); tap(P, -24, -d, true); sfx('deathblow', 1.1, 0.7); ring(P.x, -22, 50, 1, 0.26, 23, 4); pl(P, 'flung'); hop(P, 90 - d * 64, 34, 0.42); lift(V, 0, 0.16, eIn); yield 0.42; thud(P.x, 0.8); pl(P, 'slam', 0.3, 1, 4); ground(V); pl(V, 'stand'); yield 0.35;
      pl(V, 'bow', 0.5); yield 0.5; hx = null; puff(V.x + d * 20, d * 30, true); P.flip = d < 0; pl(P, 'getup7', 0.6, 1, 5); yield 0.6;
    } else {
      near(1.1); pl(V, 'tell_S', 0.24, 0, 2); pl(P, 'dash', 0.1); go(P, V.x - d * 34, 0.2, eIO); yield 0.22; x = V.x;
      for (i = 1; i < 5; i++) { P.flip = i & 1 ? d < 0 : d > 0; cut(P, i & 1 ? 'slash2' : 'spincut', 0.08); go(P, x + (i & 1 ? -d : d) * 25, 0.1, eLin); lift(P, -26 - i * 7, 0.09); yield 0.09; w.cut[[1, 2, 3, 4][i - 1]] = 1; line(x - 20, -62 - (i & 1) * 8, x + 20, -66 + (i & 1) * 8, 3, 0.1, LIT, LIT); twang(1.5 - i * 0.15); pose(V, ['sway', 'stagger', 'undone', 'dangle'][i - 1], 1); V.y = 0; w.slack = 3; shake(1.4); yield 0.08; }
      pl(P, 'flip', 0.2, 1, 4); lift(P, -84, 0.16); go(P, x - d * 14, 0.16); yield 0.24; hush(); cut(P, 'aerial', 0.08); yield 0.08; line(x - 34, -70, x + 34, -66, 6, 0.2, LIT, LIT); w.cut[0] = 1; w.none = 1; api.hit(); V.white = 20; hold(0.09); shake(4); sfx('cut_big', 0.8); twang(0.4); pl(V, 'sink', 0.2, 0, 3); lift(P, 0, 0.2, eIn); go(P, 90 - d * 36, 0.24); P.land = 'crouchland'; yield 0.14; thud(x, 0.8); k.blood(x, -8, 6, -PI / 2); yield 0.5;
      hx = x; V.hidden = true; w.cut = {}; Z.y = -190; w.cy = -170; near(1, 90); P.flip = d < 0; yield* next4(5, 90 + d * 36, 0.55, true); w.look = 0; pl(V, 'stand'); yield 0.25; hx = null; puff(x, 0, true);
    }
    S.o.c4 = null;
  };

  // You do not cut him, you cut the rope beside him. The sack comes down, and he goes up.
  mv(4, 'S', 'c4_weight', 'p', 'h', function* (c, A, B, d, w) {
    var sy = -150, x = B.x - d * 21, home = B.x, rope = 1, y0, bang; near(1.2);
    behind(function (g, ox, fy) { if (rope) { ink(g, x - ox, fy - 400, 2, rope > 0.5 ? 398 : 398 + sy); fill(g, T[4], x - ox + 2, fy - 400, 1, rope > 0.5 ? 396 : 396 + sy); } sack(g, x + d * -9 - ox, fy + sy - 27); if (rope > 0.5) ink(g, x - d * 9 - ox, fy - 400, 1, 373 + sy); });
    pl(B, 'tell_F', 0.24, 0, 3); go(B, B.x - d * 5, 0.2); pl(A, 'tell_S', 0.2); yield 0.26; cut(A, 'slash2', 0.09); go(A, x - d * 27, 0.09, eIn); yield 0.09; spark(x, -28, 10, -PI / 2, 3, 200, 23, 21); twang(1.4); line(x - 12, -34, x + 12, -22, 3, 0.1, LIT, LIT); rope = 0.4; pl(B, 'stand'); near(1); yield 0.3;
    A.flip = d < 0; pl(A, 'stand'); sfx('whoosh_s', 0.5); y0 = sy; w.slack = 0; pl(B, 'launch', 0.3); lift(B, -152, 0.26, eIn); sfx('yank', 0.7); w.look = 1; yield* tw(0.22, function (v) { sy = y0 * (1 - v * v); }); thud(x, 0.9); go(A, A.x - d * 14, 0.1); yield 0.05;
    shake(7); kick(0, -7); w.jolt = 1; sfx('door_burst', 0.7); H.stone(S, B.x, -196, 20, d); land(c, d); B.airborne = true; B.y = -152; pl(B, 'dangle'); rope = 0; yield 0.1; w.jolt = 0; yield 0.42;
    w.none = 1; twang(0.5); pl(B, 'undone', 0.3, 0, 2); go(B, home + d * 8, 0.34); lift(B, 0, 0.34, eIn); yield 0.34; crash(B, 1.2); w.none = 0; Z.y = -210; w.slack = 12; yield 0.12; pl(B, 'slam', 0.3, 2, 4); yield* tw(0.4, function (v) { w.slack = 12 * (1 - v); sy = -170 * v * v; }); w.look = 0; up(B); twang(1.3); yield 0.2;
  });

  // His arm is on a string. You take the string. Now he may greet you, and then hit himself.
  mv(4, 'G', 'c4_hisarm', 'p', '', function* (c, A, B, d, w) {
    var q = 0, i, hx, hy; front(function (g, ox, fy) { if (!q || !Z.J) return; hx = A.x + d * 9 - ox; hy = fy - 24 + (q > 1 ? 7 : 0); strand(g, hx, hy, Z.J[1][0] - ox, fy + Z.J[1][1], q > 1 ? 0 : 5, RED[4]); strand(g, hx, hy, hx - d * 5, hy + 15, 2, RED[3]); fill(g, RED[4], hx - 1, hy - 1, 3, 3); });
    near(1.25); pl(A, 'guard', 0.18, 0, 1); pl(B, 'tell_S', 0.2); yield 0.22; cut(B, 'strike', 0.12); go(B, A.x + d * 42, 0.12, eIn); yield 0.12; H.clang(S, A.x + d * 18, -30, 0.8); pl(A, 'catch', 0.2, 0, 2); yield 0.12; w.cut[1] = 1; q = 1; twang(1.2); pl(B, 'sway', 0.2, 0, 1); go(B, 90 + d * 26, 0.2); go(A, 90 - d * 34, 0.2); yield 0.34;
    function pull() { q = 2; pl(A, 'heave', 0.16, 0, 1); sfx('yank', 1.2, 0.7); } pull(); pl(B, 'lookhands7', 0.1, 2, 2); w.look = 1; yield 0.42; q = 1; yield 0.08;
    for (i = 0; i < 3; i++) { pull(); cut(B, 'pommel', 0.05); yield 0.05; tap(B, -38, i & 1 ? -d : d, i > 1); B.flip = i & 1 ? d < 0 : d > 0; pl(B, 'sway', 0.14, 0, 2); go(B, B.x + d * 5, 0.1); sfx('hit', 1.3 - i * 0.2, 0.8); yield 0.09 + (i === 1 ? 0.14 : 0); q = 1; yield 0.05; }
    near(1.05); q = 2; pl(A, 'hurl', 0.26, 0, 3); sfx('whoosh_s', 0.6); yield 0.08; land(c, d); pl(B, 'flip', 0.4, 1, 4); B.flip = d < 0; hop(B, 90 + d * 44, 46, 0.4); yield 0.24; q = 0; w.look = 0; yield 0.16; crash(B, 0.9); B.flip = d > 0; pl(B, 'slam', 0.3, 1, 3); yield 0.3; w.cut = {}; yield* tw(0.2, function (v) { w.slack = 9 * (1 - v); }); up(B); yield 0.2;
  });

  // You run round him three times with his own strings, and pull: he is a top.
  mv(4, 'F', 'c4_top', 'p', '', function* (c, A, B, d, w) {
    var n = 0, x = B.x, i, sp = 0; front(function (g, ox, fy) { var j, i, y, a = 13; for (j = 0; j < n * 3; j++) { y = fy + B.y - 11 - j * 3; for (i = -a; i <= a; i++) fill(g, RED[j % 3 ? 3 : 4], B.x + i - ox, y + 2 * sqrt(1 - i * i / a / a) + i * 0.09 * (j & 1 ? 1 : -1), 1, 1); } if (n && sp < 1) strand(g, B.x + d * -10 - ox, fy + B.y - 20, A.x + (A.flip ? -7 : 7) - ox, fy + A.y - 16, 0, RED[4]); });
    near(1.3); pl(B, 'guard', 0.2, 0, 1); pl(A, 'tell_F', 0.18, 0, 3); yield 0.2; pl(A, 'sprint'); go(A, x - d * 23, 0.2, eLin); yield 0.2; w.cut[3] = w.cut[4] = w.cut[2] = 1;
    for (i = 0; i < 3; i++) { top('p'); A.flip = d < 0; go(A, x + d * 23, 0.23 - i * 0.03, eLin); sfx('whoosh_f', 1 + i * 0.2, 0.6); yield 0.23 - i * 0.03; n = i + 0.5; top('r'); A.flip = d > 0; go(A, x - d * 23, 0.23 - i * 0.03, eLin); if (i === 1) B.flip = d < 0; pl(B, 'lock', 0.1); yield 0.23 - i * 0.03; n = i + 1; twang(1 + i * 0.2, 0.7); }
    B.flip = d > 0; go(A, x - d * 44, 0.14); A.flip = d < 0; pl(A, 'heave', 0.2, 0, 1); B.hurt = 0.3; sfx('lock', 0.8); yield 0.36; pl(A, 'hurl', 0.3, 0, 3); sfx('yank', 0.8); sfx('gust', 1.6, 0.6); sp = 1; near(1.05); land(c, d); B.free = false;
    go(B, x + d * 18, 0.62, eOut); for (i = 0; i < 12; i++) { B.flip = !B.flip; pose(B, ['spin', 'swept', 'spin'][i % 3], 1); n = 3 * (1 - i / 11); if (i % 2) ring(B.x, -22, 22, 0.3, 0.14, 23, 2); spark(B.x, -2, 3, i & 1 ? 0.3 : PI - 0.3, 0.8, 160, 21, 19); yield 0.035 + i * 0.003; }
    n = 0; B.flip = d > 0; pl(B, 'stagger', 0.4, 0, 3); go(B, B.x - d * 9, 0.2); yield 0.22; go(B, B.x + d * 7, 0.2); yield 0.2; pl(B, 'sink', 0.3, 0, 3); thud(B.x, 0.5); w.cut = {}; yield 0.3; up(B); yield 0.2;
  });

  // The strings take him off the floor and he swings: over you, back over you, and the third time you are standing up.
  mv(4, 'S', 'c4_pendulum', 'r', 'h', function* (c, A, B, d, w) {
    var cx = B.x, i, home = A.x, a; w.cx = 90; w.cy = -230; near(1, 90); function at(u) { set(A, 90 + sin(u) * 285); A.y = -8 - (1 - cos(u)) * 1100; A.airborne = true; }
    pl(B, 'tell_F', 0.2, 0, 3); pl(A, 'tell_G', 0.2, 0, 1); yield 0.2; sfx('yank', 0.9); a = M.asin((home - 90) / 285); pl(A, 'float'); yield* tw(0.24, function (v) { at(a - d * 0.17 * v); }); twang(0.6); yield 0.1; a -= d * 0.17; top('r');
    for (i = 0; i < 2; i++) { pl(A, i ? 'aerial' : 'kickoff', 0.3, i ? 0 : 3, i ? 2 : 4); A.flip = i ? d > 0 : d < 0; pl(B, i ? 'crouchland' : 'low', 0.2, 0, 1); if (!i) pl(B, 'slide', 0.3, 0, 2); sfx('whoosh_s', 0.6 + i * 0.1); B.sink = false; yield* tw(0.4, function (v) { at(a * cos(v * PI)); }); a = -a; twang(0.7 + i * 0.2, 0.6); yield 0.06; }
    up(B); yield 0.16; w.look = 1; pl(B, 'stand'); A.flip = d < 0; pl(A, 'bigboot', 0.2, 0, 2); sfx('whoosh_s', 0.45); i = M.asin(cl((B.x - d * 30 - 90) / 285, -1, 1)); yield* tw(0.24, function (v) { at(a + (i - a) * v * v); }); cut(A, 'bigboot', 0); land(c, d); ring(B.x, -24, 50, 1, 0.24, 23, 4); sfx('deathblow', 1.2, 0.7); pl(B, 'flung'); hop(B, cx + d * 34, 40, 0.36);
    pl(A, 'float'); yield* tw(0.22, function (v) { at(i + d * 0.14 * v); }); w.look = 0; yield 0.14; thud(B.x, 0.9); pl(B, 'slamwall', 0.4, 1, 4); a = i + d * 0.14; yield* tw(0.3, function (v) { at(a * (1 - v) + M.asin((home - 90) / 285) * v); }); w.cx = w.cy = undefined; lift(A, 0, 0.12, eIn); yield 0.12; ground(A); pl(A, 'land', 0.2); sfx('step', 0.8); yield 0.2;
  });

  // The strings are not on him any more. They are on you. He conducts.
  mv(4, 'G', 'c4_yourturn', 'r', 'h', function* (c, A, B, d, w) {
    var x, i, q; near(1.15); pl(A, 'guard', 0.18, 0, 1); pl(B, 'tell_S', 0.18); yield 0.2; cut(B, 'strike', 0.12); go(B, A.x + d * 42, 0.12, eIn); yield 0.12; H.clang(S, A.x + d * 18, -28, 0.6); w.slack = 10; pl(A, 'stand'); pl(B, 'land', 0.2); yield 0.22;
    if (B === S.P) w.you = 1; x = B.x; Z.on = null; yield 0.02; twang(1.5); yield* tw(0.16, function (v) { w.slack = 10 * (1 - v); }); B.hurt = 0.15; sfx('lock', 1.3); near(1); yield 0.2; pl(A, 'taunt2', 0.3, 0, 2);
    pl(B, 'dangle'); go(B, x + d * 20, 0.2); lift(B, -34, 0.16); sfx('yank', 1); yield 0.3; lift(B, 0, 0.12, eIn); yield 0.12; ground(B); pl(B, 'bow', 0.24); sfx('step', 0.8); yield 0.34;
    q = [[8, -52], [38, -30], [14, -78]]; for (i = 0; i < 3; i++) { pl(A, i & 1 ? 'tell_G' : 'tell_S', 0.12, 1, 2); B.flip = !B.flip; pl(B, ['star', 'float', 'dangle'][i], 0.2); go(B, x + d * q[i][0], 0.13, eIO); lift(B, q[i][1], 0.13); B.hurt = 0.05; twang(1 + i * 0.2); sfx('yank', 1.2 + i * 0.1, 0.5); yield 0.19; }
    pl(A, 'bow', 0.3); yield 0.22; B.flip = d > 0; pl(A, 'axe', 0.16, 0, 2); lift(B, 0, 0.12, eIn); go(B, x + d * 22, 0.12); pl(B, 'slam', 0.12, 0, 0); sfx('whoosh_s', 0.5); yield 0.12; ground(B); land(c, d); crash(B, 1.1); w.slack = 9; yield 0.1; lift(B, -22, 0.12); w.slack = 0; pl(B, 'dangle'); yield 0.2; w.none = 1; twang(0.5); lift(B, 0, 0.12, eIn); yield 0.12; ground(B); thud(B.x, 0.4); pl(B, 'sink', 0.3, 1, 3); w.you = 0; Z.on = null; Z.x = A.x; Z.y = -170; w.none = 0; pl(A, 'stand'); yield 0.36; up(B); yield 0.2;
  });

  // You guard, on one end of a loose board. He goes up, and comes down on the other. You hang on the rail among the others of him.
  mv(4, 'F', 'c4_seesaw', 'r', 'h', function* (c, A, B, d, w) {
    var a = 0, on = 1, sl = 150, m, i, home = A.x, x = B.x; near(1.1); pl(B, 'guard', 0.2, 0, 1); pl(A, 'tell_F', 0.2, 0, 3); m = B.x - d * 33; go(A, m - d * 33, 0.24, eIO);
    behind(function (g, ox, fy) { if (!on) return; var c0 = m - d * sl - ox, x0 = c0 - 40, x1 = c0 + 40, y = a * 11; poly(g, INK, [c0 - 7, fy + 3, c0, fy - 6, c0 + 7, fy + 3]); bar(g, x0, fy - 3 + y, x1, fy - 3 - y, 5); ln(g, T[5], x0, fy - 5 + y, x1, fy - 5 - y, 1); });
    a = -d * 0.35; sfx('stone', 0.8, 0.5); yield* tw(0.26, function (v) { sl = 150 * (1 - v) * (1 - v); }); pl(A, 'bow', 0.3); yield 0.36; pl(A, 'dangle'); lift(A, -250, 0.34, eIn); sfx('yank', 0.8); w.look = 1; yield 0.4; pl(B, 'guard', 0.3, 0, 2); near(1); yield 0.36; hush(); yield 0.12;
    A.flip = d < 0; pl(A, 'slam', 0.1, 0, 0); pl(A, 'crouchland', 0.2, 0, 0); lift(A, 0, 0.17, eIn); sfx('whoosh_s', 0.5); yield 0.17; ground(A); pl(A, 'crouchland', 0.4, 1, 3); a = d * 0.6; thud(A.x, 1); land(c, d); i = 0; SX.forEach(function (v, j) { if (abs(v - x - d * 4) < abs(SX[i] - x - d * 4)) i = j; });
    pl(B, 'launch', 0.3); go(B, SX[i], 0.26); lift(B, -100, 0.26, eOut); sfx('leap', 0.6); yield 0.26; w.jolt = 1; w.gone = i; behind(function (g, ox, fy) { if (w.gone === i) { ink(g, SX[i] - 9 - ox, fy + RAIL + 10, 18, 2); ink(g, SX[i] - ox, fy + RAIL, 1, 12); } }); pl(B, 'dangle'); sfx('clank', 0.8); sfx('lock', 0.9); yield 0.08; w.jolt = 0; A.flip = d < 0; pl(A, 'stand'); yield 0.62;
    on = 0; twang(0.6); w.gone = undefined; w.look = 0; pl(B, 'undone', 0.2, 0, 1); go(B, x + d * 12, 0.22); lift(B, 0, 0.22, eIn); yield 0.22; crash(B, 0.8); go(A, home, 0.4, eIO); pl(B, 'slam', 0.3, 1, 4); yield 0.3; pl(B, 'getup7', 0.4, 2, 5); yield 0.36;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
