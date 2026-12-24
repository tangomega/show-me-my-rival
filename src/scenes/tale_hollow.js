// SHOW ME MY RIVAL - tale: THE HOLLOW, an idea for the seventh fight of a run that used all three endings evenly (R.Tale, _tale.js).
// One rule, for both: a blow you throw is gone until all of yours are thrown. The last one left hits hardest.
// He is a coat with nobody in it. What he still has stands inside, in the colour of its button; the last one left grows until it fills the coat.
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
  // the coat. s = its height, open 0..1, men = 'SGF' what stands in it, grow 0..1 = the last one fills it, d = -1: they look right
  var HEM = [0.42, 0, 0.3, 0.025, 0.2, -0.005, 0.08, 0.02, -0.06, 0, -0.2, 0.025, -0.3, 0, -0.42, 0.02];
  function coat(g, x, y, s, open, men, grow, t, many, d) {
    var w = 0.05 + 0.25 * open, i, k, b = Math.sin(t * 1.3) * 0.008, n = men ? men.length : 0, h, sw = Math.sin(t * 0.9) * 0.012, T = [-0.3, -0.8 - b, -0.2, -0.9 - b, -0.19, -1.06 - b, 0.19, -1.06 - b, 0.2, -0.9 - b, 0.3, -0.8 - b], j;
    function in_(c, q, o) { var r = [], m; for (m = 0; m < q.length; m += 2) r.push(q[m] + (o ? (q[m] < 0 ? -o : o) : 0), q[m + 1] - (o || 0)); poly(g, c, x, y, s, r); }
    for (j = 0; j < 2; j++) for (i = -1; i < 2; i += 2) {                                                                                 // two sleeves, and no hand in either
      k = i * sw; poly(g, j ? (i < 0 ? 5 : 2) : 1, x, y, s, j ? [i * 0.24, -0.83 - b, i * 0.33, -0.79 - b, i * 0.55 + k, -0.33, i * 0.42 + k, -0.29] : [i * 0.22, -0.85 - b, i * 0.34, -0.81 - b, i * 0.572 + k, -0.325, i * 0.41 + k, -0.27]);
      if (j) poly(g, 1, x, y, s, [i * 0.53 + k, -0.345, i * 0.545 + k, -0.33, i * 0.425 + k, -0.295, i * 0.43 + k, -0.32]);
    }
    in_(1, HEM.concat(T), 0.014); in_(5, HEM.concat(T)); poly(g, 2, x, y, s, [0.42, 0, 0.3, 0.025, 0.2, 0, 0.16, -0.7, 0.12, -1.06 - b, 0.19, -1.06 - b, 0.2, -0.9 - b, 0.3, -0.8 - b]);
    for (i = 0; i < 2; i++) poly(g, 2, x, y, s, [-0.36 + i * 0.07, 0, -0.345 + i * 0.07, 0, -0.27 + i * 0.03, -0.55, -0.275 + i * 0.03, -0.55]);
    poly(g, 1, x, y, s, [-w - 0.03 * open, 0, -w, -0.5, -0.12, -0.86 - b, -0.13, -1.03 - b, 0.13, -1.03 - b, 0.12, -0.86 - b, w, -0.5, w + 0.03 * open, 0]);          // and inside there is nothing
    for (i = -1; i < 2; i += 2) poly(g, i < 0 ? 8 : 6, x, y, s, [i * 0.13, -1.04 - b, i * 0.2, -0.9 - b, i * (w + 0.06), -0.56, i * (w + 0.005), -0.5, i * 0.125, -0.86 - b]);          // the lapels
    if (many) { for (i = 0; i < many.length; i++) { k = many.length > 1 ? i / (many.length - 1) - 0.5 : 0; one(g, many[i], x + k * s * 0.42 * open, y - s * (i % 2 ? 0.14 : 0.03), s * 0.24); } return; }
    for (i = 0; i < n; i++) { k = n === 1 ? 0 : n === 2 ? (i - 0.5) * 1.1 : i - 1; h = n === 1 ? mix(0.3, 0.68, grow) : 0.3; one(g, men[i], x + k * s * 0.155, y - s * (n === 3 && i === 1 ? 0.55 : n === 1 ? 0.3 - 0.27 * grow : 0.3) + (n === 1 ? Math.sin(t * 3) * 0.6 : 0), s * h, undefined, d); }
  }
  function ground(g, H, y, sun) { box(g, 9, 0, 0, 180, H); box(g, 10, 0, y, 180, H - y); box(g, 8, 0, y, 180, 1); for (var i = 0; i < 16; i++) box(g, 9, (i * 67) % 190 - 10, y + 6 + (i * i * 5) % Math.max(20, H - y), 12 + (i * 7) % 26, 1); if (sun) box(g, 8, 0, y - 3, 180, 1); }
  function you(g, x, y, clip, f, t, d) { var a = R.Art.anim('ash7', clip); if (!a) return; FO.flip = d === -1; R.Art.fighter(g, 'ash7', clip, f !== undefined && f !== null ? Math.min(f, a.n - 1) : R.Art.frameAt(a, a.total ? (t * 1000) % a.total : 0), Math.round(x), Math.round(y), FO); }

  // ---------------------------------------------------------------- the place: a bare plain, and the coat behind whoever comes out of it
  // It keeps its place in the picture, whatever the camera does: what he has left must always be seen. Stand in front of it, and it goes to your other side.
  function plain(D) {
    return function (g, t, cam, o) {
      var M = D.mem, f = o.floorY, g1 = M.at ? sm(D.clock, M.at, M.at + 0.7) : 0, st = D.st, px = D.P.x, a = st.screenX({ x: px }), z = 1, x, s, y = f - 8, to, i, lo = px - 30, dt = Math.min(0.1, Math.max(0, t - (M.t0 || t))), b;
      M.t0 = t; b = st.screenX({ x: lo }); if (b <= 9) { lo = px + 30; b = st.screenX({ x: lo }); } if (Math.abs(b - a) > 8) z = Math.max(0.9, Math.min(1.9, (b - a) / (lo - px)));
      if (D.V.hidden) M.side = a > 100 ? -1 : a < 80 ? 1 : M.side || 1; to = 90 + 32 * (M.side || 1); M.sx = M.sx === undefined ? to : M.sx + Math.max(-150 * dt, Math.min(150 * dt, to - M.sx));
      x = px + (M.sx - a) / z - (cam.x || 0); s = (118 + 14 * (M.near || 0)) / z; ground(g, f + 200, f - 26); poly(g, 8, x, y, s, [-0.42, 0, 0.42, 0, 1.4, 0.22, 0.5, 0.22]); coat(g, x, y, s, M.open === undefined ? 1 : M.open, M.his, g1, t, null, M.side || 1);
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
    poly(g, 8, 136, y - 8, 128, [-0.45, 0, 0.45, 0, 1.4, 0.2, 0.4, 0.2]); coat(g, 136, y - 8, 128, t > 19 ? mix(1, 0.2, sm(t, 19, 21)) : 1, '', 0, t, left || null);
    if (hits > 3) you(g, 52, y + 6, 'tumble', 2, t); else if (hits > 1) you(g, 52, y + 6, 'low', 1, t); else you(g, 52, y + 6, 'idle', null, t);
    i = Math.floor(t / 3.1); u = t / 3.1 - i; m = SIX[i]; if (!m) return; x = u < 0.42 ? mix(126, 80, sm(u, 0, 0.4)) : m === 'S' ? (u < 0.6 ? mix(80, 26, sm(u, 0.56, 0.6)) : mix(26, -40, sm(u, 0.66, 1))) : m === 'G' ? mix(80, -40, sm(u, 0.62, 1)) : u < 0.7 ? 76 : mix(76, -40, sm(u, 0.74, 1));
    one(g, m === 'G' && u > 0.5 ? 'F' : m, x, y + 8 + (m === 'G' ? 5 : 0), 47, col(m)); if (m === 'S' && u > 0.56 && u < 0.62 || m === 'F' && u > 0.6 && u < 0.66) { box(g, 23, 0, y - 24, 180, 3); box(g, col(m), 0, y - 21, 180, 1); }
  }
  // Guard, 22 s: nobody hits you. There is room for one more
  function killG(g, H, t) {
    var y = Math.round(H * 0.62), go = sm(t, 2.4, 6.4), out = sm(t, 10, 20), s = mix(mix(128, 150, go), 40, out), x = mix(mix(138, 62, go), 112, out), fy = mix(y + mix(-8, 8, go), y - 22, out), op = t < 6.6 ? 1 : t < 7.6 ? 1 - sm(t, 6.6, 7.4) : t < 14 ? 0 : sm(t, 14, 16);
    ground(g, H, y - 26); poly(g, 8, x, fy, s, [-0.45, 0, 0.45, 0, 1.4, 0.2, 0.4, 0.2]); if (t > 7) fy -= Math.abs(Math.sin(t * 3.2)) * 2 * (t < 20 ? 1 : 0);
    coat(g, x, fy, s, op, '', 0, t); if (t < 7.6) you(g, 58, y + 6, 'low', 1, t); if (t < 7.6 && t > 6.6) { g.save(); g.beginPath(); g.rect(0, 0, Math.max(0, x - 30 * op), H); g.rect(x + 30 * op, 0, 180, H); g.clip(); coat(g, x, fy, s, op, '', 0, t); g.restore(); }
    if (t >= 14) { coat(g, x, fy, s, op, '', 0, t); for (var i = 0; i < 7; i++) box(g, i === 3 ? 23 : col(SIX[i > 3 ? i - 1 : i]), x - 10 * op + i * 3 * op + 0.5, fy - 9 - (i % 2) * 5 - (i === 3 ? 4 : 0), 2, i === 3 ? 9 : 7); }
  }
  // Feint, 26 s: he helps you up, and into the coat. Then your three blows walk out of you, and it turns out who was wearing it
  function killF(g, H, t) {
    var y = Math.round(H * 0.62), on = sm(t, 1.6, 5.4), w = sm(t, 7, 21), fall = sm(t, 21.6, 23.2), x = mix(mix(136, 50, on), 116, w), s = mix(128, 58, on), step = t > 7 && t < 21 ? Math.abs(Math.sin(t * 3.4)) * 2 : 0, i, m, u, T0 = [9.5, 13, 16.5], q;
    ground(g, H, y - 26); if (t < 5.4) you(g, 50, y + 6, t < 3 ? 'low' : 'idle', t < 3 ? 1 : null, t);
    for (i = 0; i < 3; i++) { u = t - T0[i]; if (u < 0) continue; m = 'SGF'[i]; q = mix(50, 116, sm(T0[i], 7, 21)); if (m === 'S') one(g, m, q + u * 26, y + 6, 44, col(m), -1); else if (m === 'G') one(g, m, q, y + 6 - Math.min(10, u * 6), Math.max(30, 44 - u * 4), col(m)); else one(g, m, q - u * 24, y + 8, 44, col(m)); }
    if (fall < 1) { poly(g, 8, x, y + 6, s, [-0.45, 0, 0.45, 0, 1.2, 0.16, 0.4, 0.16]); g.save(); g.translate(0, 0); g.beginPath(); g.rect(0, 0, 180, y + 8); g.clip(); coat(g, x, y + 7 - step + fall * s * 0.86, s, t < 5.4 ? 1 : 0.25 + fall * 0.5, '', 0, t); g.restore(); if (t >= 5.4 && t < 9.5 + 7) box(g, 10, x - 3, y + 7 - step - s * 0.9 + fall * 50, 5, 3); }
    if (fall > 0.6) { poly(g, 5, 116, y + 8, 40, [-0.62, 0, -0.4, -0.14, -0.1, -0.2, 0.2, -0.13, 0.6, 0]); poly(g, 2, 116, y + 8, 40, [0, 0, 0.1, -0.12, 0.3, -0.11, 0.6, 0]); }
  }
  var KILL = {
    S: function* (D) { yield* watch(D, killS, 23, [[0.2, 'gust'], [1.8, 'cut_big'], [4.9, 'step'], [8.2, 'cut_big'], [11.2, 'step'], [14.2, 'cut_big'], [17.4, 'final_blow'], [18.4, 'silence'], [20.8, 'bell_far']]); yield* D.end('EACH IN HIS TURN', 'They did to you what you did to them. Two of them did nothing.', 19); },
    G: function* (D) { yield* watch(D, killG, 21.5, [[0.2, 'silence'], [2.6, 'step'], [4, 'step'], [5.4, 'step'], [7, 'land'], [10.4, 'step'], [12, 'step'], [13.6, 'step'], [15.2, 'step'], [16.8, 'step'], [18.4, 'bell_far']]); yield* D.end('ROOM FOR ONE MORE', 'Nobody hit you. Now there are seven in it.', 28); },
    F: function* (D) { yield* watch(D, killF, 25.5, [[0.2, 'silence'], [2, 'step'], [5.2, 'land'], [7.4, 'step'], [9.5, 'whoosh_s'], [13, 'whoosh_g'], [16.5, 'whoosh_f'], [19, 'step'], [21.6, 'gust'], [23, 'bell_far']]); yield* D.end('NOBODY WAS IN IT', 'He only helped you into the coat.', 30); }
  };

  // ---------------------------------------------------------------- your ending: you give two blows away, and the third is who you are
  function endS(g, H, t) {      // one cut through the coat
    var y = Math.round(H * 0.62), d = sm(t, 1.5, 4.2) * 70, i; ground(g, H, y - 26);
    if (t < 1.2) { coat(g, 122, y - 8, 128, 1, ALL, 0, t); you(g, 52, y + 6, 'low', 0, t); } else {
      for (i = 0; i < 2; i++) { g.save(); g.beginPath(); if (i) { g.moveTo(0, y - 100); g.lineTo(180, y - 30); g.lineTo(180, H); g.lineTo(0, H); } else { g.translate(-d * 0.5, d); g.moveTo(0, y - 100); g.lineTo(180, y - 30); g.lineTo(180, -200); g.lineTo(0, -200); } g.clip(); if (i || d < 69) coat(g, 122, y - 8 + (i ? d * 1.4 : 0), 128, 1, t < 2.4 ? ALL : '', 0, 0); g.restore(); }
      box(g, 10, 0, y + 2, 180, H); you(g, 52, y + 6, 'idle', null, t); if (t < 1.5) for (i = 0; i < 180; i++) box(g, 23, i, y - 101 + i * 0.39, 1, 4);
    }
  }
  function endG(g, H, t) {      // you hold it open; whom you spared goes home
    var y = Math.round(H * 0.62), i, u; ground(g, H, y - 26, true); coat(g, 122, y - 8, 128, 1, '', 0, t, t < 2 ? SIX : t < 6 ? 'SFGSF' : 'SFSF'); for (i = 0; i < 2; i++) { u = t - 2 - i * 4; if (u > 0) one(g, 'G', 118 - u * 17, y + 10 + (i ? 3 : 0), 46, 28); } you(g, 58, y + 26, 'idle', null, t);
  }
  function endF(g, H, t) {      // you step inside
    var y = Math.round(H * 0.62), i = sm(t, 0.6, 3.4), shut = 1 - sm(t, 4, 5.2), s = mix(128, 60, sm(t, 6, 9)), x = mix(122, 70, sm(t, 6, 9)), o = sm(t, 9.6, 12); ground(g, H, y - 26); coat(g, x, y - 8 + sm(t, 6, 9) * 14, s, shut, '', 0, t); if (t < 5) { g.save(); if (shut < 1) { g.beginPath(); g.rect(x - 34 * shut, 0, 68 * shut, H); g.clip(); } you(g, mix(52, 122, i), y + mix(6, -10, i), t < 3.4 ? 'walk' : 'idle', null, t); g.restore(); }
    if (o > 0) you(g, 200 - o * 62, y + 6, t < 12 ? 'walk' : 'idle', null, t, -1);
  }
  var END = {
    S: function* (D) { yield* watch(D, endS, 7.5, [[1.2, 'final_blow'], [2, 'silence'], [4, 'land'], [6, 'bell_far']]); yield* D.end('ONLY THE BLADE WAS LEFT', 'You kept the one that needs nobody.', 19); },
    G: function* (D) { yield* watch(D, endG, 12, [[0.2, 'silence'], [2, 'step'], [3.4, 'step'], [6, 'step'], [7.4, 'step'], [10, 'bell_far']]); yield* D.end('TWO WALK HOME', 'The ones you spared. The others have nowhere to go.', 28); },
    F: function* (D) { yield* watch(D, endF, 14, [[0.8, 'step'], [2.2, 'step'], [4.4, 'land'], [6.4, 'step'], [8, 'step'], [10, 'step'], [11.4, 'step'], [12.6, 'bell_far']]); yield* D.end('SOMEBODY MUST WEAR IT', 'In your next run the first Rival meets a coat.', 30); }
  };
  function* last(D) {
    var a, b, left; D.V.hidden = true; D.mem.his = ALL; D.mem.at = 0; D.mem.near = 1; D.line(null); D.sfx('silence'); yield 0.8; yield* D.say('THE COAT IS OPEN. IT ASKS WHICH OF THEM WAS YOU.', 10, 3.2);
    a = yield* D.ask({ line: 'GIVE ONE BLOW AWAY. FOR GOOD.', col: 23 }); left = less(ALL, a); D.sfx('snuff'); D.mem.his = left; yield 0.5; b = yield* D.ask({ line: 'AND ANOTHER.', col: 23, only: left }); left = less(left, b); D.mem.his = left; D.mem.at = D.clock; D.sfx('snuff');
    yield* D.say('THEN THIS IS WHAT IS LEFT OF YOU: ' + R.Tale.WORD[left] + '.', col(left), 2.6); yield* END[left](D);
  }

  // ---------------------------------------------------------------- the fight
  function* intro(D) {
    set(D); D.mem.his = ''; D.mem.open = 0; D.line(null); yield 0.6; yield* D.say('SIX MEN CAN\'T AGREE WHO BEAT THEM.', 10, 2.8); D.sfx('gust'); for (var i = 1; i <= 12; i++) { D.mem.open = i / 12; yield 0.04; } D.mem.his = 'S'; D.sfx('cut_big'); yield 0.5; D.mem.his = 'SG'; D.sfx('parry'); yield 0.5; D.mem.his = ALL; D.sfx('whoosh_f'); yield 0.5;
    yield* D.say('ONE WAS KILLED, ONE WAS SPARED, ONE WAS LIED TO. ALL OF THEM ARE IN THERE.', 10, 3.8);
  }
  function* fight(D) {
    var M = D.mem, m, r, w, lastOne, p, q, n = 0, line; yield* intro(D); yield* fightOn(D);
    function* fightOn() {
      for (;;) {
        lastOne = M.mine.length === 1; r = his(D);
        if (lastOne) { M.at = D.clock; D.sfx('hunt_heart'); D.line(M.fin ? 'ONE LEFT EACH.' : 'ONE LEFT EACH. IT HITS FOR ' + LAST + ' MORE.', 23); yield 1.3; m = M.mine; }
        else {
          line = n === 0 ? 'A BLOW YOU THROW IS GONE UNTIL ALL THREE ARE.' : n === 1 ? 'HIS TOO. LOOK WHAT HE HAS LEFT.' : M.mine.length === 3 ? (M.fin ? 'NOW ONLY THE LAST ONE CUTS.' : 'ALL THREE ARE BACK, YOURS AND HIS.') : 'WHICH ONE WILL YOU BE LEFT WITH?';
          m = yield* D.ask({ line: line, col: n < 2 ? 23 : 10, only: M.mine, near: M.fin });
        }
        D.line(null); n++; w = m === r ? null : R.Tale.BEATS[m] === r ? 'p' : 'r'; q = w === 'p' ? BASE[m] : w === 'r' ? BASE[r] : 0; if (q && lastOne) q += LAST; if (M.fin) q = q && lastOne ? 20 : 0; if (D.hp.p <= 3 && !lastOne && w === 'r') q = Math.min(q, D.hp.p - 1);
        M.mine = less(M.mine, m); M.his = less(M.his, r); M.at = 0; D.V.hidden = false; p = w === 'r' ? q : 0; q = w === 'p' ? q : 0;
        yield* D.blow(m, r, { p: p, r: q, fatal: D.hp.p <= p && p > 0 || D.hp.r <= q && q > 0 });
        D.V.hidden = true; if (D.hp.p <= 0) { yield 0.5; yield* KILL[r](D); return; } if (D.hp.r <= 0) { yield 0.5; yield* last(D); return; }
        if (!M.mine) {
          M.mine = M.his = ALL; D.sfx('gust'); yield 0.35;
          if (!M.fin && (D.hp.r <= CLOSE || D.hp.p <= CLOSE || ++M.sets >= 3)) { M.fin = true; for (p = 1; p <= 10; p++) { M.near = p / 10; yield 0.05; } D.sfx('bell_far'); yield* D.say('THE COAT COMES CLOSER. FROM NOW ON ONLY THE LAST BLOW CUTS. ONE CUT IS ENOUGH.', 19, 4.4); }
        }
      }
    }
  }
  function part(f) { return function* (D) { set(D); yield* f(D); }; }
  R.Tale.add('hollow', {
    act: 4, name: 'THE LAST ONE LEFT', what: 'IDEA', music: null, hp: HP, script: fight,
    parts: { intro: intro, final: part(last), kill_S: part(KILL.S), kill_G: part(KILL.G), kill_F: part(KILL.F), end_S: part(END.S), end_G: part(END.G), end_F: part(END.F) }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
