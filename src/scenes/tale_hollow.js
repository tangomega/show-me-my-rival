// SHOW ME MY RIVAL - tale: THE HOLLOW, an idea for the seventh fight of a run that used all three endings evenly (R.Tale, _tale.js).
// One rule, for both: a blow you throw is gone until all of yours are thrown. The last one left hits hardest.
// He is a tower clock without a face. What he still has stands behind its door, in the colour of its button; what he has thrown stays outside, grey. The last one left comes down, as tall as the tower.
// Two chapters: LAST adds 4 to the last blow; then only the last blow cuts at all. The end is the same rule: you give two blows away.
//   parts: intro, final, end_S, end_G, end_F, kill_S, kill_G, kill_F
(function (R) {
  'use strict';
  if (!R.Tale) return;
  var HP = [20, 18], LAST = 4, CLOSE = 7, BASE = { S: 3, G: 2, F: 2 }, ALL = 'SGF', SIX = 'SGFGSF', FO = { flip: false, alpha: 1 };      // SIX: how this run's six ended, in order. CLOSE: from here on only the last one cuts
  function hex(i) { return R.Pal.hex[i]; }
  function box(g, c, x, y, w, h) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (w > 0 && h > 0) { g.fillStyle = hex(c); g.fillRect(x, y, w, h); } }
  function sm(t, a, b) { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); }
  function mix(a, b, u) { return a + (b - a) * u; }
  function col(m) { return R.Tale.COL[m]; }

  // a filled shape in whole pixels: q = [x, y, ...] in units of s, feet at (x, y). d = -1 looks left
  function poly(g, c, x, y, s, q, d) {
    var n = q.length / 2, i, j, k, lo = 1e9, hi = -1e9, a, b, xs, yy, x0, y0, x1, y1; g.fillStyle = hex(c); d = d || 1;
    for (i = 0; i < n; i++) { a = y + q[i * 2 + 1] * s; if (a < lo) lo = a; if (a > hi) hi = a; }
    for (yy = Math.floor(lo); yy < hi; yy++) {
      xs = []; for (i = 0; i < n; i++) { j = (i + 1) % n; y0 = y + q[i * 2 + 1] * s; y1 = y + q[j * 2 + 1] * s; k = yy + 0.5; if ((y0 <= k) === (y1 <= k)) continue; x0 = x + q[i * 2] * s * d; x1 = x + q[j * 2] * s * d; xs.push(x0 + (x1 - x0) * (k - y0) / (y1 - y0)); }
      xs.sort(function (p, r) { return p - r; }); for (i = 0; i + 1 < xs.length; i += 2) { a = Math.round(xs[i]); b = Math.round(xs[i + 1]); g.fillRect(a, yy, Math.max(1, b - a), 1); }
    }
  }
  // the three men: one height (1 = from foot to hood), one outline each, so that they are told apart without their colours
  var MAN = {
    S: [[-0.2, 0, -0.13, -0.72, 0.13, -0.76, 0.24, 0], [-0.1, -0.74, -0.09, -0.95, 0.02, -1.01, 0.12, -0.92, 0.11, -0.74], [0.06, -0.7, 0.2, -1.06, 0.28, -1.03, 0.16, -0.62], [0.2, -1.08, -0.42, -1.3, -0.43, -1.24, 0.24, -1.01]],
    G: [[-0.24, 0, -0.17, -0.7, 0.13, -0.7, 0.26, 0], [-0.12, -0.68, -0.13, -0.88, -0.02, -0.95, 0.1, -0.88, 0.1, -0.68], [-0.12, -0.6, -0.36, -0.5, -0.35, -0.42, -0.1, -0.46], [-0.31, -0.32, -0.45, -1.16, -0.38, -1.17, -0.24, -0.33], [-0.44, -0.5, -0.43, -0.56, -0.2, -0.6, -0.2, -0.54]],
    F: [[-0.3, 0, -0.2, -0.56, 0.06, -0.62, 0.22, 0], [-0.26, -0.55, -0.3, -0.74, -0.18, -0.84, -0.05, -0.77, -0.04, -0.56], [0.0, -0.52, 0.28, -0.38, 0.25, -0.3, -0.02, -0.4], [0.22, -0.4, 0.68, -0.08, 0.64, -0.02, 0.2, -0.32]]
  };
  function one(g, m, x, y, h, c, d) { var q = MAN[m], i; for (i = 0; i < q.length; i++) poly(g, c === undefined ? col(m) : c, x, y, h, q[i], d); }
  // the clock. s = its size, feet at (x, y), open 0..1 = its door, men = 'SGF' what he still has, grow 0..1 = the last one comes down, d = -1: they look right.
  // many = six on the ledge instead, dead = it has stopped, hit 0..1 = a stroke of the bell
  var LEDGE = 0.42;
  function clock(g, x, y, s, open, men, grow, t, many, d, dead, hit) {
    var i, k, a, n = men ? men.length : 0, w = 0.27 * open, sw = dead ? 0 : Math.sin(t * 2.6) * 0.075, out = !many && n && n < 3 ? less(less(ALL, men[0]), men[1] || '') : '', R0 = 0.135 * s, cy = y - s * 0.97, cx = x, yy;
    poly(g, 1, x, y, s, [-0.37, 0.012, -0.345, -1.11, -0.41, -1.11, 0, -1.37, 0.41, -1.11, 0.345, -1.11, 0.37, 0.012]);
    poly(g, 5, x, y, s, [-0.355, 0, -0.33, -1.1, 0.33, -1.1, 0.355, 0]); poly(g, 2, x, y, s, [0.2, 0, 0.19, -1.1, 0.33, -1.1, 0.355, 0]); poly(g, 8, x, y, s, [-0.355, 0, -0.33, -1.1, -0.295, -1.1, -0.315, 0]);
    poly(g, 6, x, y, s, [-0.38, -1.12, 0, -1.35, 0, -1.12]); poly(g, 2, x, y, s, [0, -1.35, 0.38, -1.12, 0, -1.12]);
    for (yy = -Math.ceil(R0); yy <= R0; yy++) { a = Math.sqrt(Math.max(0, R0 * R0 - yy * yy)); box(g, hit > 0.4 ? 23 : 8, cx - a, cy + yy, a * 2, 1); k = R0 * 0.66; if (Math.abs(yy) < k) { a = Math.sqrt(k * k - yy * yy); box(g, 1, cx - a, cy + yy, a * 2, 1); } }                     // where a face should be there is a hole
    for (i = 0; i < 12; i++) box(g, 1, cx + Math.sin(i * Math.PI / 6) * R0 * 0.83 - 0.5, cy - Math.cos(i * Math.PI / 6) * R0 * 0.83 - 0.5, 1, 1);
    poly(g, 1, x, y, s, [-0.085, -0.02, -0.085, -0.36, 0.085, -0.36, 0.085, -0.02]); poly(g, 8, x, y, s, [-0.008, -0.36, 0.008, -0.36, sw + 0.008, -0.13, sw - 0.008, -0.13]); poly(g, dead ? 6 : 9, x, y, s, [sw - 0.035, -0.12, sw, -0.155, sw + 0.035, -0.12, sw, -0.075]);
    poly(g, 1, x, y, s, [-0.28, -LEDGE, -0.28, -0.8, 0.28, -0.8, 0.28, -LEDGE]);
    for (i = -1; i < 2; i += 2) if (w < 0.268) poly(g, i < 0 ? 6 : 5, x, y, s, [i * w, -LEDGE, i * w, -0.79, i * 0.275, -0.79, i * 0.275, -LEDGE]);
    if (open < 0.05) poly(g, 1, x, y, s, [-0.004, -LEDGE, -0.004, -0.79, 0.004, -0.79, 0.004, -LEDGE]);
    poly(g, 1, x, y, s, [-0.53, -LEDGE + 0.035, -0.53, -LEDGE - 0.008, 0.53, -LEDGE - 0.008, 0.53, -LEDGE + 0.035]); poly(g, 8, x, y, s, [-0.52, -LEDGE + 0.012, -0.52, -LEDGE, 0.52, -LEDGE, 0.52, -LEDGE + 0.012]);
    if (many) { for (i = 0; i < many.length; i++) { k = many.length > 1 ? i / (many.length - 1) - 0.5 : 0; one(g, many[i], x + k * s * 0.9, y - s * LEDGE, s * 0.24, dead ? 7 : undefined, d); } return; }
    for (i = 0; i < out.length; i++) one(g, out[i], x + (i ? 1 : -1) * s * 0.43, y - s * LEDGE, s * 0.25, 7, i ? 1 : -1);
    if (w < 0.1) return;
    for (i = 0; i < n; i++) { k = n === 1 ? 0 : n === 2 ? (i - 0.5) * 1.2 : i - 1; one(g, men[i], x + k * s * 0.18, y - s * LEDGE * (n === 1 ? 1 - grow : 1), s * (n === 1 ? mix(0.27, 0.74, grow) : 0.27), undefined, d); }
  }
  function ground(g, H, y, sun) { box(g, 9, 0, 0, 180, H); box(g, 10, 0, y, 180, H - y); box(g, 8, 0, y, 180, 1); for (var i = 0; i < 16; i++) box(g, 9, (i * 67) % 190 - 10, y + 6 + (i * i * 5) % Math.max(20, H - y), 12 + (i * 7) % 26, 1); if (sun) box(g, 8, 0, y - 3, 180, 1); }
  function you(g, x, y, clip, f, t, d) { var a = R.Art.anim('ash7', clip); if (!a) return; FO.flip = d === -1; R.Art.fighter(g, 'ash7', clip, f !== undefined && f !== null ? Math.min(f, a.n - 1) : R.Art.frameAt(a, a.total ? (t * 1000) % a.total : 0), Math.round(x), Math.round(y), FO); }

  // ---------------------------------------------------------------- the place: a bare plain, and the clock behind whoever comes out of it
  // It keeps its place in the picture, whatever the camera does: what he has left must always be seen. Stand in front of it, and it goes to your other side.
  function plain(D) {
    return function (g, t, cam, o) {
      var M = D.mem, f = o.floorY, g1 = M.at ? sm(D.clock, M.at, M.at + 0.7) : 0, st = D.st, px = D.P.x, a = st.screenX({ x: px }), z = 1, x, s, y = f - 8, to, i, lo = px - 30, dt = Math.min(0.1, Math.max(0, t - (M.t0 || t))), b;
      M.t0 = t; b = st.screenX({ x: lo }); if (b <= 9) { lo = px + 30; b = st.screenX({ x: lo }); } if (Math.abs(b - a) > 8) z = Math.max(0.9, Math.min(1.9, (b - a) / (lo - px)));
      if (D.V.hidden) M.side = a > 100 ? -1 : a < 80 ? 1 : M.side || 1; to = 90 + 32 * (M.side || 1); M.sx = M.sx === undefined ? to : M.sx + Math.max(-150 * dt, Math.min(150 * dt, to - M.sx));
      x = px + (M.sx - a) / z - (cam.x || 0); s = (108 + 12 * (M.near || 0)) / z; ground(g, f + 200, f - 26); i = 0.75 + 1.4 * (M.near || 0); poly(g, 8, x, y, s, [-0.36, 0, 0.36, 0, 0.3 + i, 0.16 + i * 0.08, i - 0.35, 0.16 + i * 0.08]); /* its shadow is the hour: short at first, long at the end */ clock(g, x, y, s, M.open === undefined ? 1 : M.open, M.his, g1, t, null, M.side || 1);
    };
  }
  function set(D) { var M = D.mem; D.st.setArena({ style: 1, o: {}, bounds: [-20, 200], opts: { pwho: 'ash7', who: 'k9', souls: 20, k: 0 }, back: plain(D) }); D.st.setWheel(null); M.mine = M.his = ALL; M.at = 0; M.sets = 0; M.near = 0; D.V.hidden = true; }
  function* show(D, f) { var t0 = D.clock; D.line(null); D.wide(true); D.under = function (g, H) { f(g, H, D.clock - t0); }; yield 0.05; }
  function* watch(D, f, sec, cues) { var i, t = 0; yield* show(D, f); for (i = 0; i < cues.length; i++) { yield* D.wait(cues[i][0] - t); t = cues[i][0]; D.sfx(cues[i][1], cues[i][2]); } yield* D.wait(sec - t); }

  // ---------------------------------------------------------------- his mind: he counts the set to its end and mixes as he must; no blow of his is ever read from yours
  var memo = {};
  function less(a, m) { return a.replace(m, ''); }
  function worth(a, b, m, r, fin) {
    var last = a.length === 1, w = m === r ? 0 : R.Tale.BEATS[m] === r ? 1 : -1, v = fin ? (last ? w * 20 : 0) : w * ((w > 0 ? BASE[m] : BASE[r]) + (last ? LAST : 0)); return v + (last ? 0 : value(less(a, m), less(b, r), fin).v);
  }
  function value(a, b, fin) {
    var k = a + '|' + b + (fin ? '!' : ''), i, j, t, A, x, y, sx, sy, bi, bj, q; if (memo[k]) return memo[k]; A = a.split('').map(function (m) { return b.split('').map(function (r) { return worth(a, b, m, r, fin); }); });
    x = a.split('').map(function () { return 0; }); y = b.split('').map(function () { return 0; }); sx = x.slice(); sy = y.slice(); bi = bj = 0;
    for (t = 0; t < 1500; t++) { x[bi]++; y[bj]++; for (i = 0; i < a.length; i++) sx[i] += A[i][bj]; for (j = 0; j < b.length; j++) sy[j] += A[bi][j]; bi = sx.indexOf(Math.max.apply(null, sx)); bj = sy.indexOf(Math.min.apply(null, sy)); }
    q = y.map(function (n) { return n / 1500; }); return memo[k] = { v: (Math.max.apply(null, sx) + Math.min.apply(null, sy)) / 3000, q: q };
  }
  function his(D) { var M = D.mem, q = value(M.mine, M.his, M.fin).q, u = Math.random(), i; for (i = 0; i < q.length - 1 && (u -= q[i]) > 0; i++) { /* drawn by weight */ } return M.his[i]; }

  // ---------------------------------------------------------------- his last blow on you
  // Strike, 23 s: they come out one after another, in the order you met them, and each does to you what you did to him
  function killS(g, H, t) {
    var y = Math.round(H * 0.62), i, u, m, x, left = SIX.slice(Math.min(6, Math.floor(t / 3.1) + 1)), hits = 0; ground(g, H, y - 26); for (i = 0; i < 6; i++) if (t > i * 3.1 + 1.9 && SIX[i] !== 'G') hits++;
    poly(g, 8, 122, y - 8, 112, [-0.36, 0, 0.36, 0, 1.4, 0.2, 0.6, 0.2]); clock(g, 122, y - 8, 112, t > 19 ? 1 - sm(t, 19, 20.6) : 1, '', 0, t, left || null, 1, false, t < 18.6 ? 1 - (t % 3.1) * 2 : 0);
    if (hits > 3) you(g, 52, y + 6, 'tumble', 2, t); else if (hits > 1) you(g, 52, y + 6, 'low', 1, t); else you(g, 52, y + 6, 'idle', null, t);
    i = Math.floor(t / 3.1); u = t / 3.1 - i; m = SIX[i]; if (!m) return; x = u < 0.42 ? mix(126, 80, sm(u, 0, 0.4)) : m === 'S' ? (u < 0.6 ? mix(80, 26, sm(u, 0.56, 0.6)) : mix(26, -40, sm(u, 0.66, 1))) : m === 'G' ? mix(80, -40, sm(u, 0.62, 1)) : u < 0.7 ? 76 : mix(76, -40, sm(u, 0.74, 1));
    one(g, m === 'G' && u > 0.5 ? 'F' : m, x, y + 8 + (m === 'G' ? 5 : 0), 47, col(m)); if (m === 'S' && u > 0.56 && u < 0.62 || m === 'F' && u > 0.6 && u < 0.66) { box(g, 23, 0, y - 24, 180, 3); box(g, col(m), 0, y - 21, 180, 1); }
  }
  // Guard, 22 s: nobody hits you. There is room for one more: it lifts you to its door, shuts it, and at the next hour seven come out
  function killG(g, H, t) {
    var y = Math.round(H * 0.62), go = sm(t, 1.6, 4), up = sm(t, 4.4, 7.4), out = sm(t, 10, 14), s = mix(mix(112, 150, go), 104, out), x = mix(122, 90, go), fy = mix(y - 8, y + 2, go), op = t < 8 ? 1 : t < 16 ? 1 - sm(t, 8, 9.4) : sm(t, 16, 17), px = mix(52, x, up), py = mix(y + 6, fy - s * LEDGE, up), i, u;
    ground(g, H, y - 26); poly(g, 8, x, fy, s, [-0.36, 0, 0.36, 0, 1.4, 0.2, 0.6, 0.2]); clock(g, x, fy, s, op, '', 0, t, null, 1, false, t > 15.4 ? 1 - (t - 15.4) % 0.8 * 1.6 : 0);
    if (t < 9.4) { g.save(); if (t > 8) { g.beginPath(); g.rect(x - 0.27 * s * op, 0, 0.54 * s * op, H); g.clip(); } if (up > 0 && up < 1) box(g, 1, px - 13, py, 26, 3); you(g, px, py, 'low', 1, t); g.restore(); }
    if (t > 16) for (i = 0; i < 7; i++) { u = sm(t, 16.4 + i * 0.35, 17.2 + i * 0.35); if (u > 0) one(g, i === 6 ? 'G' : SIX[i], x + mix(0, i === 6 ? 0 : (i < 3 ? i - 3 : i - 2) * 0.155, u) * s, fy - s * LEDGE, s * 0.25, i === 6 ? 23 : 7); }
  }
  // Feint, 26 s: it strikes six and falls silent. You turn away. Then it strikes seven
  function killF(g, H, t) {
    var y = Math.round(H * 0.62), n = Math.min(6, Math.floor((t - 0.4) / 1.2) + 1), hit = t < 7.6 ? 1 - ((t - 0.4) % 1.2) * 1.6 : 0, far = sm(t, 11, 19.6), s = mix(112, 46, far), x = mix(122, 146, far), fy = mix(y - 8, y - 21, far), px = mix(52, 74, far), b = t > 21 ? sm(t, 21, 21.25) : 0, end = sm(t, 23, 24.2);
    ground(g, H, y - 26); poly(g, 8, x, fy, s, [-0.36, 0, 0.36, 0, 1.4, 0.2, 0.6, 0.2]); clock(g, x, fy, s, t < 9.4 ? 1 : 1 - sm(t, 9.4, 10.6), '', 0, t, t < 9.4 && n > 0 ? SIX.slice(0, n) : null, 1, false, t > 21 && t < 21.7 ? 1 : hit);
    if (t < 21.35) { if (b) poly(g, 5, px, y + 8, 100, [0.9 - b * 0.6, -0.02, 0.9, -0.12, -0.9, 0.14, -0.9, 0.05]); you(g, px, y + 6, t < 9 ? 'low' : t < 11 || t > 19.6 ? 'idle' : 'walk', t < 9 ? 0 : null, t, t < 10.2 ? 1 : -1); } else you(g, px - sm(t, 21.35, 21.9) * 26, y + 6, 'tumble', 2, t, -1);
    if (t > 21) one(g, 'F', px + mix(70, 34, b) + end * 90, y + 10, 104); if (t > 21.25 && t < 21.45) { box(g, 23, 0, y - 26, 180, 4); box(g, col('F'), 0, y - 22, 180, 2); }
  }
  var KILL = {
    S: function* (D) { yield* watch(D, killS, 23, [[0.2, 'gust'], [1.8, 'cut_big'], [4.9, 'step'], [8.2, 'cut_big'], [11.2, 'step'], [14.2, 'cut_big'], [17.4, 'final_blow'], [18.4, 'silence'], [20.8, 'bell_far']]); yield* D.end('EACH IN HIS TURN', 'He did to you what you did to him, six times. Twice that was nothing.', 19); },
    G: function* (D) { yield* watch(D, killG, 21.5, [[0.2, 'silence'], [2.2, 'step'], [4.4, 'gust'], [7.4, 'step'], [9.2, 'land'], [15.4, 'bell_far'], [16.2, 'bell_far'], [17, 'bell_far'], [17.8, 'bell_far'], [18.6, 'bell_far'], [19.4, 'bell_far'], [20.2, 'bell_far']]); yield* D.end('ROOM FOR ONE MORE', 'Nobody hit you. Now seven come out on the hour.', 28); },
    F: function* (D) { yield* watch(D, killF, 25.5, [[0.4, 'bell_far'], [1.6, 'bell_far'], [2.8, 'bell_far'], [4, 'bell_far'], [5.2, 'bell_far'], [6.4, 'bell_far'], [8.6, 'silence'], [10.4, 'land'], [11.4, 'step'], [12.6, 'step'], [13.8, 'step'], [15, 'step'], [16.2, 'step'], [17.4, 'step'], [18.6, 'step'], [21, 'bell_far'], [21.3, 'final_blow'], [23, 'silence']]); yield* D.end('THE SEVENTH STROKE', 'It had struck six. You had turned away.', 30); }
  };

  // ---------------------------------------------------------------- your ending: you give two blows away, and the third is who you are
  // Before it his mask comes off. Under it is the same hole as in the tower, and it ticks. The mask was the missing face: its back is the dial, and the blow you kept is its hand
  function oval(g, c, x, y, rx, ry) { for (var i = -Math.ceil(ry), a; i <= ry; i++) { a = Math.sqrt(Math.max(0, 1 - i * i / (ry * ry))) * rx; if (a > 0.4) box(g, c, x - a, y + i, a * 2, 1); } }
  function hand(g, c, x, y, turn, len, w) { for (var i = 0; i <= len; i++) box(g, c, x + Math.sin(turn * Math.PI * 2) * i - w / 2, y - Math.cos(turn * Math.PI * 2) * i - w / 2, w, w); }
  function hands(g, m, x, y, l, w, t) { if (m === 'S') { hand(g, 19, x, y, 0.12, l, w); hand(g, 19, x, y, 0.62, l * 0.4, w); } else if (m === 'G') { hand(g, 28, x, y, 0.08 + t * 0.02, l, w); hand(g, 28, x, y, 0.33 + t * 0.002, l * 0.62, w); } else { hand(g, 30, x, y, -t * 0.7, l, w); hand(g, 30, x, y, -t * 0.12, l * 0.62, w); } }
  function dial(g, x, y, s, m, t) { var cy = y - s * 0.97, q = s * 0.09; oval(g, 10, x, cy, q, q); hands(g, m, x, cy, q * 0.85, 1, t); }
  function bare(m) {
    return function (g, H, t) {
      var y = Math.round(H * 0.44), off = sm(t, 1.1, 2.3), k = Math.cos(Math.PI * sm(t, 1.5, 2.5)), x = 90 - off * 46, my = y + Math.sin(off * 3.14) * -8 + off * 34, rx = Math.max(1.5, 25 * Math.abs(k)), i, b = Math.sin(t * 6.3) > 0 ? 1 : -1; box(g, 9, 0, 0, 180, H);
      poly(g, 1, 90, y, 100, [-0.98, 2.4, -0.86, 0.72, -0.44, 0.42, -0.47, -0.1, -0.3, -0.5, 0, -0.66, 0.3, -0.5, 0.47, -0.1, 0.44, 0.42, 0.86, 0.72, 0.98, 2.4]); poly(g, 5, 90, y, 100, [-0.94, 2.4, -0.82, 0.75, -0.41, 0.45, -0.44, -0.1, -0.28, -0.47, 0, -0.62, 0, 2.4]); poly(g, 2, 90, y, 100, [0.94, 2.4, 0.82, 0.75, 0.41, 0.45, 0.44, -0.1, 0.28, -0.47, 0, -0.62, 0, 2.4]);
      oval(g, 8, 90, y, 30, 40); oval(g, 1, 90, y, 27, 37); hand(g, 6, 90, y - 20, 0.5 + 0.05 * b, 36, 1); oval(g, 9, 90 - b * 11, y + 15, 3, 3);                            // the hole, and what ticks in it
      oval(g, 6, x + 1, my + 1, rx + 1, 35); oval(g, 10, x, my, rx, 34);
      if (k > 0.1) { box(g, 1, x - 14 * k, my - 5, 9 * k, 3); box(g, 1, x + 5 * k, my - 5, 9 * k, 3); box(g, 8, x - 0.5, my + 2, 1, 9); }
      else if (k < -0.1) { for (i = 0; i < 12; i++) box(g, 1, x + Math.sin(i * Math.PI / 6) * rx * 0.84 - 1, my - Math.cos(i * Math.PI / 6) * 29 - 1, 2, 2); if (t > 2.7) hands(g, m, x, my, 24 * Math.min(1, (t - 2.7) * 4), 2, t - 2.7); }
    };
  }
  function* unmask(D, m) { yield* watch(D, bare(m), 5, [[0.1, 'silence'], [1.1, 'whoosh_g'], [2.4, 'land'], [2.8, m === 'S' ? 'cut_big' : m === 'G' ? 'parry' : 'whoosh_f'], [3.6, 'bell_far']]); }
  function endS(g, H, t) {      // you cut the weights, and it stops for good
    var y = Math.round(H * 0.62), f = t < 1.3 ? 0 : Math.min(1, (t - 1.3) * 2.2), i, wy; ground(g, H, y - 26); poly(g, 8, 122, y - 8, 112, [-0.36, 0, 0.36, 0, 1.4, 0.2, 0.6, 0.2]); clock(g, 122, y - 8, 112, 1, '', 0, t, SIX, 1, t > 1.3);
    for (i = 0; i < 2; i++) { wy = mix(y - 34 - i * 6, y + 6, f * f); if (!f) box(g, 1, 84 + i * 76, y - 54, 1, wy - y + 54); else box(g, 1, 84 + i * 76, y - 54, 1, 8); box(g, 1, 80 + i * 76, wy, 9, 14); box(g, 16, 81 + i * 76, wy + 1, 7, 12); }
    dial(g, 122, y - 8, 112, 'S', 0);
    you(g, 52, y + 6, t < 1.5 ? 'low' : 'idle', t < 1.5 ? 0 : null, t); if (t > 1.2 && t < 1.5) for (i = 0; i < 180; i++) box(g, 23, i, y - 62 + i * 0.14, 1, 4);
  }
  function endG(g, H, t) {      // you hold the door; the two of him that you spared go home, and arrive as one
    var y = Math.round(H * 0.62), a = 118 - sm(t, 2, 5) * 86, b = 118 - sm(t, 5.4, 9) * 86, on = sm(t, 9.6, 12.4) * 70; ground(g, H, y - 26, true); clock(g, 122, y - 8, 112, 1, '', 0, t, t < 2 ? SIX : t < 5.4 ? 'SFGSF' : 'SFSF', 1); dial(g, 122, y - 8, 112, 'G', t);
    if (t > 5.4 && t < 9) one(g, 'G', b, y + 10, 46, 28); if (t > 2) one(g, 'G', a - on, y + 10, 46, t > 9 ? 23 : 28); you(g, 62, y + 30, 'idle', null, t);
  }
  function endF(g, H, t) {      // you turn it back: they go in again, last one first, and you walk backwards out of it. Then it is the first evening again
    var y = Math.round(H * 0.62), n = 6 - Math.max(0, Math.min(6, Math.floor((t - 1.2) / 0.8))), far = sm(t, 6, 9.4), s = mix(112, 20, far), o = sm(t, 10.4, 12.6);
    ground(g, H, y - 26, t > 10); if (t < 10) { clock(g, mix(122, 150, far), mix(y - 8, y - 24, far), s, t < 6 ? 1 : 0, '', 0, -t * 3, n && t < 6 ? SIX.slice(0, n) : null, 1, false, t > 1.2 && t < 6 ? 1 - ((t - 1.2) % 0.8) * 2 : 0); dial(g, mix(122, 150, far), mix(y - 8, y - 24, far), s, 'F', t); you(g, 52 - sm(t, 4, 9.4) * 90, y + 6, t < 4 ? 'idle' : 'walk', null, t < 4 ? t : 40 - t); }
    if (o > 0) { one(g, 'S', 128, y + 8, 46); you(g, -20 + o * 72, y + 6, t < 12.6 ? 'walk' : 'idle', null, t); }
  }
  var END = {
    S: function* (D) { yield* watch(D, endS, 7.5, [[1.2, 'final_blow'], [1.75, 'land'], [2.2, 'silence']]); yield* D.end('ONLY THE BLADE WAS LEFT', 'You cut the weights. It will never be later than this.', 19); },
    G: function* (D) { yield* watch(D, endG, 12.8, [[0.2, 'silence'], [2, 'step'], [3.4, 'step'], [6, 'step'], [7.4, 'step'], [10, 'bell_far']]); yield* D.end('ONE WALKS HOME', 'Twice you let him live. Both of him go home as one.', 28); },
    F: function* (D) { yield* watch(D, endF, 14.5, [[1.2, 'bell_far'], [2, 'bell_far'], [2.8, 'bell_far'], [3.6, 'bell_far'], [4.4, 'bell_far'], [5.2, 'bell_far'], [6.2, 'land'], [9.4, 'silence'], [10.8, 'step'], [11.6, 'step'], [12.4, 'step']]); yield* D.end('IT WAS STILL EARLY', 'You turned it back. In your next run he has already met you.', 30); }
  };
  function* last(D) {
    var a, b, left; D.V.hidden = true; D.mem.his = ALL; D.mem.at = 0; D.mem.near = 1; D.line(null); D.sfx('silence'); yield 0.8; yield* D.say('THE CLOCK HAS STOPPED. IT ASKS WHICH OF THEM WAS YOU.', 10, 3.2);
    a = yield* D.ask({ line: 'GIVE ONE BLOW AWAY. FOR GOOD.', col: 23 }); left = less(ALL, a); D.sfx('snuff'); D.mem.his = left; yield 0.5; b = yield* D.ask({ line: 'AND ANOTHER.', col: 23, only: left }); left = less(left, b); D.mem.his = left; D.mem.at = D.clock; D.sfx('snuff');
    yield* D.say('THEN THIS IS WHAT IS LEFT OF YOU: ' + R.Tale.WORD[left] + '.', col(left), 2.6); yield* unmask(D, left); yield* END[left](D);
  }

  // ---------------------------------------------------------------- the fight
  function* intro(D) {
    set(D); D.mem.his = ''; D.mem.open = 0; D.line(null); yield 0.6; yield* D.say('YOU ENDED HIM SIX TIMES. THE SIX OF HIM CAN\'T AGREE.', 10, 2.8); D.sfx('gust'); for (var i = 1; i <= 12; i++) { D.mem.open = i / 12; yield 0.04; } D.mem.his = 'S'; D.sfx('cut_big'); yield 0.5; D.mem.his = 'SG'; D.sfx('parry'); yield 0.5; D.mem.his = ALL; D.sfx('whoosh_f'); yield 0.5;
    yield* D.say('ONE WAS KILLED, ONE WAS SPARED, ONE WAS LIED TO. ALL OF THEM ARE HIM.', 10, 3.8);
  }
  function* fight(D) {
    var M = D.mem, m, r, w, lastOne, p, q, n = 0, line; yield* intro(D); yield* fightOn(D);
    function* fightOn() {
      for (;;) {
        lastOne = M.mine.length === 1; r = his(D);
        if (lastOne) { M.at = D.clock; D.sfx('hunt_heart'); D.line(M.fin ? 'ONE LEFT EACH.' : 'ONE LEFT EACH. IT STRIKES THE HOUR, FOR ' + LAST + ' MORE.', 23); yield 1.3; m = M.mine; }
        else {
          line = n === 0 ? 'A BLOW YOU THROW IS GONE UNTIL ALL THREE ARE.' : n === 1 ? 'HIS TOO. LOOK WHO IS STILL INSIDE.' : M.mine.length === 3 ? (M.fin ? 'NOW ONLY THE LAST ONE CUTS.' : 'ALL THREE ARE BACK, YOURS AND HIS.') : 'WHICH ONE WILL YOU BE LEFT WITH?';
          m = yield* D.ask({ line: line, col: n < 2 ? 23 : 10, only: M.mine, near: M.fin });
        }
        D.line(null); n++; w = m === r ? null : R.Tale.BEATS[m] === r ? 'p' : 'r'; q = w === 'p' ? BASE[m] : w === 'r' ? BASE[r] : 0; if (q && lastOne) q += LAST; if (M.fin) q = q && lastOne ? 20 : 0; if (D.hp.p <= 3 && !lastOne && w === 'r') q = Math.min(q, D.hp.p - 1);
        M.mine = less(M.mine, m); M.his = less(M.his, r); M.at = 0; D.V.hidden = false; p = w === 'r' ? q : 0; q = w === 'p' ? q : 0;
        yield* D.blow(m, r, { p: p, r: q, fatal: D.hp.p <= p && p > 0 || D.hp.r <= q && q > 0 });
        D.V.hidden = true; if (D.hp.p <= 0) { yield 0.5; yield* KILL[r](D); return; } if (D.hp.r <= 0) { yield 0.5; yield* last(D); return; }
        if (!M.mine) {
          M.mine = M.his = ALL; D.sfx('gust'); yield 0.35;
          if (!M.fin && (D.hp.r <= CLOSE || D.hp.p <= CLOSE || ++M.sets >= 3)) { M.fin = true; for (p = 1; p <= 10; p++) { M.near = p / 10; yield 0.05; } D.sfx('bell_far'); yield* D.say('THE CLOCK COMES CLOSER. FROM NOW ON ONLY THE LAST BLOW CUTS. ONE CUT IS ENOUGH.', 19, 4.4); }
        }
      }
    }
  }
  function part(f) { return function* (D) { set(D); yield* f(D); }; }
  R.Tale.add('hollow', {
    act: 4, name: 'THE RIVAL', what: 'IDEA', music: null, hp: HP, script: fight,
    parts: { intro: intro, final: part(last), mask: part(function* (D) { yield* unmask(D, 'S'); yield* unmask(D, 'G'); yield* unmask(D, 'F'); }), kill_S: part(KILL.S), kill_G: part(KILL.G), kill_F: part(KILL.F), end_S: part(END.S), end_G: part(END.G), end_F: part(END.F) }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
