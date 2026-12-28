// SHOW ME MY RIVAL 2.0 - BREAK HIM, room by room: what this room is, used against him. No scene here could happen in another room: its machine, its rule or its danger does the hurting, and you are the one who works it.
//   R.Brutal.scenes[id] = (K) -> a scene, new each time:
//     draw(g, h, s)     the whole picture                 at [x, share of h]  where it hurts            pace [first, last]  seconds from one blow to the next
//     open  seconds     s.o goes 0 .. 1 before the first blow: you take hold of the thing                hit(s, w)  sounds and what flies, in the moment of a blow (the room's own sounds come by themselves)
//     end   seconds     s.e goes 0 .. 1 after the last blow: the room finishes it                        fin(s, u, dt)  called meanwhile    ends [[share, sound, pitch, loud], ...]
//   s: { a -1 drawn back .. 1 it hits, i blows so far, n of how many, k = i / n, j 1 .. 0 what the last one still shakes, f a flash now, big, side 1 | -1 by turns, o, e, t the clock,
//        fine: you have let him go before tonight, so it is one clean movement of the machine and you hardly move; mad 0..1: how often you have done this tonight }
//   K: the brushes below. K.man(g, who, x, y, size, pose) a whole body: x, y his hip on the picture, size 1 = 100 high. pose, all of it optional:
//        d 1 | -1 where he looks, lean degrees forward, r turned as a whole (radians), nod degrees, A, B [x, y] where the near and the far hand are, L, F [x, y] the feet, all on the picture; coat how far the skirt blows back, br 0..3 how broken the mask is, sword degrees, wind for the scarf
//      K.face(g, who, x, y, size, pose) him from the front: A, B hands, tilt, br, body false: only the head
//        mark in s: what flies at the hit (MARK). K.by who hits, K.on who is hit: in a room always you and him
//   R.Brutal.room(st, id, { n, slow, by })   function*: the whole break. Called by R.Brutal.deed (hunt_brutal.js)
// The scenes: hunt_ways_breaks2.js and 3 (the rooms), 4 (the Hunt)
(function (R) {
  'use strict';
  if (!R.Brutal) return;
  var B = R.Brutal, A = B.art, M = Math, PI = M.PI, T = B.tone, hex = R.Pal.hex, Q = R.Pal.R7, noise = A.noise, clamp = A.clamp, mix = A.mix, out = A.out;
  var INK = T.INK, G1 = T.G1, G2 = T.G2, G3 = T.G3, PAPER = T.PAPER, WHITE = T.WHITE, RED = T.RED, DARK = T.DARK, WOOD = Q.wood[3], WOOD2 = Q.wood[4], WOOD3 = Q.wood[5], GOLD = Q.gold[4];

  // ---------------------------------------------------------------- brushes: filled paths, so that nothing shows a seam when it is turned
  function box(g, c, x, y, w, h) { g.fillStyle = hex[c]; g.fillRect(M.round(x), M.round(y), M.round(w), M.round(h)); }
  function path(g, l) { g.beginPath(); for (var i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); }
  function poly(g, c, l) { g.fillStyle = hex[c]; path(g, l); g.fill(); }
  function line(g, c, x0, y0, x1, y1, w) { g.strokeStyle = hex[c]; g.lineWidth = w || 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  function run(g, c, l, w) { g.strokeStyle = hex[c]; g.lineWidth = w || 2; g.lineJoin = 'round'; path(g, l); g.stroke(); }
  function ell(g, c, x, y, a, b, w, r) { g.beginPath(); g.ellipse(x, y, M.max(0.1, a), M.max(0.1, b), r || 0, 0, PI * 2); if (w) { g.strokeStyle = hex[c]; g.lineWidth = w; g.stroke(); } else { g.fillStyle = hex[c]; g.fill(); } }
  function at(g, x, y, a, fn, k, l) { g.save(); g.translate(x, y); if (a) g.rotate(a); if (k) g.scale(k, l || k); fn(); g.restore(); }
  // a solid thing: its fill, a line of the other tone round it
  function solid(g, c, l, rim, w) { path(g, l); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = hex[rim === undefined ? INK : rim]; g.lineWidth = w || 5; g.stroke(); g.fillStyle = hex[c]; g.fill(); }
  function rough(l, k, id) { return l.map(function (v, i) { return v + (noise(i * 7 + id) - 0.5) * k; }); }
  // boards: x, y, w, h, how thick one is; grain and nails
  function boards(g, x, y, w, h, d, up, id) {
    var i, j, q, n = M.ceil((up ? w : h) / d); box(g, WOOD, x, y, w, h); for (i = 0; i <= n; i++) { q = i * d; if (up) { box(g, INK, x + q, y, 2, h); for (j = 0; j < 4; j++) box(g, j % 2 ? INK : WOOD2, x + q + 4 + noise(i * 5 + j + id) * (d - 7), y + noise(i * 3 + j * 7 + id) * h * 0.8, 1, h * (0.08 + 0.18 * noise(i + j))); } else { box(g, INK, x, y + q, w, 2); for (j = 0; j < 4; j++) box(g, j % 2 ? INK : WOOD2, x + noise(i * 5 + j + id) * w * 0.8, y + q + 4 + noise(i * 3 + j * 7 + id) * (d - 7), w * (0.08 + 0.18 * noise(i + j)), 1); } }
  }
  // stones in courses
  function stones(g, x, y, w, h, d, c, seam, id) { var i, j, q; box(g, c, x, y, w, h); for (i = 0; i * d < h; i++) { box(g, seam, x, y + i * d, w, 2); for (j = 0; j * d * 1.9 < w + d; j++) { q = x + (j + (i % 2) * 0.5) * d * 1.9 + noise(i * 7 + j + id) * 5; if (q > x && q < x + w) box(g, seam, q, y + i * d, 2, d); if (noise(i * 3 + j * 11 + id) > 0.6) box(g, seam, q + 6, y + i * d + 5 + noise(j) * 6, 9, 1.5); } } }
  function smoke(g, c, x, y, r, n, id) { for (var i = 0; i < n; i++) ell(g, c, x + (noise(i * 3 + id) - 0.5) * r * 2, y + (noise(i * 5 + id) - 0.5) * r * 1.5, r * (0.25 + 0.4 * noise(i + id)), r * (0.2 + 0.35 * noise(i + id))); }

  // ---------------------------------------------------------------- bodies
  var S = R.HuntSheets, X = null, U = null, V = 0, s = null;
  // two joints: where the elbow or the knee is. b: to which side it bends
  function bend(x0, y0, x1, y1, a, c, b) { var dx = x1 - x0, dy = y1 - y0, d = M.sqrt(dx * dx + dy * dy) || 1, q = clamp((a * a - c * c + d * d) / (2 * d), -a, a), e = M.sqrt(M.max(0, a * a - q * q)) * b; if (d > a + c) { q = d * a / (a + c); e = 0; } return [x0 + dx / d * q - dy / d * e, y0 + dy / d * q + dx / d * e]; }
  // cloth from joint to joint, frayed. pass 0 the line round it, 1 the cloth with its folds. l: x, y, half width, ...
  function cloth(g, who, l, pass, far, id) {
    var p = who === 'p', c = p ? WOOD : INK, i, j, n, a, sn, cs, r, u, L, e = pass ? 0 : 2.4; g.fillStyle = hex[pass ? c : p ? INK : PAPER];
    for (i = 0; i + 3 < l.length; i += 3) { a = M.atan2(l[i + 4] - l[i + 1], l[i + 3] - l[i]); sn = M.sin(a); cs = M.cos(a); g.beginPath(); for (n = 0; n < 12; n++) { u = n < 6 ? n / 5 : (11 - n) / 5; r = (mix(l[i + 2], l[i + 5], u) + e + (noise(i * 13 + n * 5 + V + id) - 0.5) * 1.7) * (n < 6 ? 1 : -1); g.lineTo(mix(l[i], l[i + 3], u) - sn * r, mix(l[i + 1], l[i + 4], u) + cs * r); } g.fill(); g.beginPath(); g.arc(l[i], l[i + 1], l[i + 2] + e, 0, 6.3); g.arc(l[i + 3], l[i + 4], l[i + 5] + e, 0, 6.3); g.fill(); }
    if (!pass) return;
    for (i = 0; i + 3 < l.length; i += 3) { a = M.atan2(l[i + 4] - l[i + 1], l[i + 3] - l[i]); sn = M.sin(a); cs = M.cos(a); if (cs < 0) { sn = -sn; cs = -cs; } L = M.sqrt((l[i + 3] - l[i]) * (l[i + 3] - l[i]) + (l[i + 4] - l[i + 1]) * (l[i + 4] - l[i + 1]));
      for (n = 1; n * 4 < L; n++) { u = n * 4 / L; r = mix(l[i + 2], l[i + 5], u); j = noise(i * 17 + n * 3 + V + id); line(g, p ? far || n % 3 === 0 ? INK : Q.wood[2] : G1, mix(l[i], l[i + 3], u) - sn * r * (0.1 + 0.4 * j), mix(l[i + 1], l[i + 4], u) + cs * r * (0.1 + 0.4 * j), mix(l[i], l[i + 3], u) - sn * r - cs * 3, mix(l[i + 1], l[i + 4], u) + cs * r - sn * 3, 1.2); if (!far && n % 2) line(g, p ? WOOD3 : G2, mix(l[i], l[i + 3], u) + sn * r * 0.85, mix(l[i + 1], l[i + 4], u) - cs * r * 0.85, mix(l[i], l[i + 3], u) + sn * r * 0.4 + cs * 3, mix(l[i + 1], l[i + 4], u) - cs * r * 0.4 + sn * 3, 1.3); } }
  }
  function strip(g, x, y, l, w, wind, id) { var i, u, y1, p0 = [], p1 = [], t = s.t; for (i = 0; i <= 14; i++) { u = i / 14; y1 = y + M.sin(u * 5 - t * 8 + id) * 6 * u + u * u * l * 0.35 * (wind > 0 ? 1 : 1); p0.push(x + wind * u * l, y1 - w * (0.5 + 0.2 * u) - noise(i + V) * 1.5); p1.unshift(x + wind * u * l, y1 + w * (0.5 - 0.15 * u) + noise(i + 9 + V) * 1.5); } p0 = p0.concat(p1); solid(g, RED, p0, INK, 3); run(g, DARK, [x, y + 1, x + wind * l * 0.3, y + 2 + M.sin(1.5 - t * 8 + id) * 2, x + wind * l * 0.6, y + l * 0.12 + M.sin(3 - t * 8 + id) * 4], 1.5); }
  function broken(g, l, br) { if (br > 0) run(g, INK, [l[0], l[1], l[2], l[3], l[4], l[5]], 1.4); if (br > 1) run(g, INK, [l[2], l[3], l[6], l[7]], 1.3); if (br > 2) run(g, INK, [l[4], l[5], l[8], l[9]], 1.5); }
  function br() { return s.k * s.n < 3 && s.n > 5 ? 0 : s.i < 1 ? 0 : s.k < 0.4 ? 1 : s.k < 0.8 ? 2 : 3; }

  // no arm is longer than an arm
  function near(o, t, L) { var dx = t[0] - o[0], dy = t[1] - o[1], q = M.sqrt(dx * dx + dy * dy) || 1; q = q > L ? L / q : 1; return [o[0] + dx * q, o[1] + dy * q]; }
  function man(g, who, x, y, z, p) {
    var me = who === 'p', d = p.d || 1, r = p.r || 0, le = (p.lean || 0), nod = p.nod || 0, c, sn, cs, pass, sh, nk, hd, a, b, l, f, e, k, q, w, rim = me ? INK : PAPER, fill = me ? WOOD : INK, mad = me ? s.mad * (s.j > 0.05 ? 1 : 0.4) : 0;
    if (me && s.fine) { le *= 0.3; nod *= 0.3; } if (mad) { x += (noise(M.floor(s.t * 24)) - 0.5) * 3 * mad; y += (noise(M.floor(s.t * 24) + 5) - 0.5) * 2 * mad; le += 8 * mad; }
    cs = M.cos(r); sn = M.sin(r); function loc(t) { var X = (t[0] - x) / z, Y = (t[1] - y) / z, u = X * cs + Y * sn, v = -X * sn + Y * cs; return [u * d, v]; }
    le *= PI / 180; nod = le * 0.7 + nod * PI / 180; nk = [M.sin(le) * 31, -M.cos(le) * 31]; sh = [nk[0] * 0.86, nk[1] * 0.86 + 1]; hd = [nk[0] + M.sin(nod) * 9, nk[1] - M.cos(nod) * 9];
    a = p.A ? near(sh, loc(p.A), 39) : [sh[0] + 4, sh[1] + 33]; b = p.B ? near(sh, loc(p.B), 39) : [sh[0] + 9, sh[1] + 32]; K.hand = [x + z * (a[0] * d * cs - a[1] * sn), y + z * (a[0] * d * sn + a[1] * cs)]; l = p.L ? loc(p.L) : [-3, 47]; f = p.F ? loc(p.F) : [8, 47]; w = p.coat || 0;
    g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(z * d, z); if (z * d < 0) g.lineJoin = 'round';
    var ea = bend(sh[0], sh[1], a[0], a[1], 18, 17, 1), eb = bend(sh[0] + 3, sh[1], b[0], b[1], 18, 17, 1), el = bend(-2, 0, l[0], l[1], 25, 24, -1), ef = bend(2, 0, f[0], f[1], 25, 24, -1);
    var FA = [sh[0] + 3, sh[1], 5.5, eb[0], eb[1], 4.6, b[0], b[1], 3.2], FL = [2, 0, 7, ef[0], ef[1], 5.6, f[0], f[1], 4], NL = [-2, 0, 7.4, el[0], el[1], 6, l[0], l[1], 4.2], NA = [sh[0], sh[1], 6.4, ea[0], ea[1], 5.2, a[0], a[1], 3.4], BO = [0, 0, 8.5, nk[0] * 0.55, nk[1] * 0.55, 9.6, nk[0] * 0.92, nk[1] * 0.92, 8.4];
    function boot(q, k, n) { var u = M.atan2(q[7] - k[1], q[6] - k[0]) - PI / 2; at(g, q[6], q[7], clamp(u, -1.5, 1.5), function () { var o = [-4.5, -3, 4, -3, 10, 2, 10, 5, -5, 5]; if (n) { poly(g, me ? INK : INK, o); line(g, me ? WOOD2 : G2, -4, 4.4, 9, 4.4, 1.2); } else { run(g, rim, o.concat(o.slice(0, 2)), 4); } }); }
    function hand(q, k, n) { ell(g, n ? me ? INK : INK : rim, q[6], q[7], n ? 3.6 : 5.4, n ? 3.6 : 5.4); if (n) line(g, me ? WOOD3 : G3, q[6] - 2, q[7] - 1.5, q[6] + 2, q[7] - 2, 1); }
    function skirt(n) { var o = [-8, -7, 8, -7, 10 - w * 0.3, 8, 12 - w * 0.5 + noise(V) * 2, 25 - M.abs(w) * 0.25, 5 - w * 0.6, 21, 1 - w * 0.7, 29 - M.abs(w) * 0.3, -6 - w * 0.9, 23 - M.abs(w) * 0.2, -13 - w, 30 - M.abs(w) * 0.5 + noise(V + 3) * 3, -10 - w * 0.4, 8]; if (n) { poly(g, fill, o); for (var i = 0; i < 5; i++) line(g, me ? i % 2 ? INK : WOOD3 : i % 2 ? G1 : G2, -6 + i * 3.3, -2, -11 - w * 0.7 + i * 5, 20, 1.2); } else run(g, rim, o.concat(o.slice(0, 2)), 4.6); }
    function head(n) {
      at(g, hd[0], hd[1], nod, function () {
        var o = [-10, 5, -11.5, -3, -8, -10, 0, -12.5, 7, -10.5, 10, -4, 9, 6, 4, 11, -5, 11]; if (!n) { run(g, rim, o.concat(o.slice(0, 2)), 4.8); return; } poly(g, fill, o); line(g, me ? WOOD3 : G2, -9, -5, -1, -11, 1.5); line(g, me ? INK : G1, -8, 3, -3, 9, 1.4);
        if (me) { poly(g, INK, [2, -7, 9, -5, 9.5, 5, 5, 9, 1, 3]); line(g, WOOD3, 2, -8, 9, -5.5, 1.4); if (s.mad > 0.3 && !s.fine) box(g, WHITE, 5, -2, 2.4, 1.6); }
        else { o = [3, -10.5, 10, -8.5, 12, -1, 9.5, 8, 5.5, 11.5, 3, 5]; run(g, INK, o.concat(o.slice(0, 2)), 2.4); poly(g, WHITE, o); broken(g, [7, -9.5, 6.5, -3, 9, 1, 11, -3, 6.5, 8], br()); }
      });
    }
    if (!me && p.scarf !== false) strip(g, nk[0] * 0.95, nk[1] * 0.95, 34, 6, (p.wind === undefined ? -1 : p.wind), 3);
    for (pass = 0; pass < 2; pass++) { cloth(g, who, FA, pass, true, 1); hand(FA, eb, pass); cloth(g, who, FL, pass, true, 2); boot(FL, ef, pass); }
    for (pass = 0; pass < 2; pass++) { cloth(g, who, NL, pass, false, 3); boot(NL, el, pass); skirt(pass); cloth(g, who, BO, pass, false, 4); }
    if (!me) { line(g, RED, nk[0] * 0.95 - 7, nk[1] * 0.95 + 1, nk[0] * 0.95 + 7, nk[1] * 0.95 + 2, 5); } for (pass = 0; pass < 2; pass++) head(pass);
    if (p.tool) at(g, a[0], a[1], (p.ta || 0) * PI / 180, p.tool);
    if (p.sword !== undefined) at(g, a[0], a[1], p.sword * PI / 180, function () { poly(g, INK, [-9, -3, 46, -3.4, 52, 1, 46, 3.4, -9, 3]); poly(g, WHITE, [3, -1.4, 45, -1.8, 49, 0.6, 45, 1.4, 3, 1.4]); line(g, INK, 2, -5, 2, 5, 3); });
    for (pass = 0; pass < 2; pass++) { cloth(g, who, NA, pass, false, 5); hand(NA, ea, pass); }
    g.restore();
  }
  // from the front. size 1: the mask is 40 high
  function face(g, who, x, y, z, p) {
    p = p || {}; var me = who === 'p', rim = me ? INK : PAPER, fill = me ? WOOD : INK, pass, i, e, sq = p.sq || 0, ti = (p.tilt || 0) * PI / 180;
    function loc(t) { return [(t[0] - x) / z, (t[1] - y) / z]; }
    g.save(); g.translate(x, y); g.scale(z * (1 - sq * 0.3), z * (1 + sq * 0.1));
    if (p.body !== false) { if (!me) strip(g, 14, 26, 60, 9, p.wind || 1, 1); for (pass = 0; pass < 2; pass++) { cloth(g, who, [0, 46, 23, 0, 82, 21, 0, 120, 26], pass, false, 7); cloth(g, who, [-22, 42, 13, 22, 42, 13], pass, false, 8); if (p.legs) { cloth(g, who, [-9, 116, 14, -14, 160, 12, -14, 200, 9], pass, false, 9); cloth(g, who, [9, 116, 14, 14, 160, 12, 14, 200, 9], pass, false, 10); } } }
    for (pass = 0; pass < 2; pass++) at(g, 0, 0, ti, function () { var o = [-25, 8, -27, -10, -18, -28, 0, -34, 18, -28, 27, -10, 25, 8, 16, 26, 0, 31, -16, 26]; if (!pass) run(g, rim, o.concat(o.slice(0, 2)), 5); else { poly(g, fill, o); for (i = 0; i < 5; i++) line(g, me ? WOOD3 : G2, -20 + i * 4, -14 - i * 3, -13 + i * 4, -22 - i * 2, 1.5); if (me) poly(g, INK, [-16, 10, -17, -9, 0, -20, 17, -9, 16, 10, 0, 24]); } });
    if (me) { if (s.mad > 0.3 && !s.fine) { box(g, WHITE, -8, -3, 5, 2.4); box(g, WHITE, 4, -3, 5, 2.4); } } else mask(g, 0, 2, 44, ti, p.col === undefined ? WHITE : p.col, p.br === undefined ? br() : p.br);
    if (p.body !== false) for (i = 0; i < 2; i++) { e = i ? p.B : p.A; if (!e) continue; e = loc(e); var q = i ? 1 : -1, k = bend(q * 27, 44, e[0], e[1], 34, 32, -q * (p.up ? -1 : 1)); for (pass = 0; pass < 2; pass++) cloth(g, who, [q * 27, 44, 12, k[0], k[1], 9.5, e[0], e[1], 6.5], pass, false, 11 + i); fingers(g, who, e[0], e[1], p.grip || 0, q, 1); }
    g.restore();
  }
  function mask(g, x, y, h, a, c, n) { at(g, x, y, a, function () { var o = R.Mask.points(0, 0, h, 0, 0), i, j, q, l; run(g, INK, o.concat(o.slice(0, 2)), h * 0.12); poly(g, c, o); poly(g, c === WHITE ? PAPER : c, [o[2], o[3], o[4], o[5], o[6], o[7], o[8], o[9], h * 0.12, 0]); for (i = 0; i < n; i++) { q = R.Mask.cracks[i]; l = []; for (j = 0; j < q.length; j++) l.push(q[j][0] * h / 2, -q[j][1] * h / 2); run(g, INK, l, h * 0.055); } }); }
  // a hand that holds on to an edge above it: a fist with four fingers over it. n: how many are still there
  function fingers(g, who, x, y, a, q, z, n) { at(g, x, y, a, function () { var i, me = who === 'p'; ell(g, me ? INK : PAPER, 0, 0, 9.5, 8.5); ell(g, me ? WOOD2 : INK, 0, 0, 7.4, 6.4); for (i = 0; i < (n === undefined ? 4 : n); i++) { line(g, me ? INK : PAPER, -7 + i * 4.7, 2, -7 + i * 4.7, -9, 5.4); line(g, me ? WOOD2 : INK, -7 + i * 4.7, 2, -7 + i * 4.7, -8, 3.2); } }, z || 1); }
  function seen(g, h, n, x, y) { if (s.f && s.big) S.burst(g, x === undefined ? 90 : x, y === undefined ? h * 0.45 : y, s.side > 0 ? 1 : 0, s.i % 3); else S.page(g, n || 'noon'); }
  // What flies when it hits says what has been hit: stone, wood, iron, water, a bell, air. The middle stays free, so that you see him
  function flash(g, x, y, r) {
    if (!s.f) return; r = (r || 90) * (s.big ? 1 : 0.68); var i, a, q, l, m = s.mark, n = s.i * 13;
    if (m === 'ring') { for (i = 0; i < 4; i++) { q = r * (0.5 + 0.27 * i); ell(g, INK, x, y, q, q * 0.94, 9 - i); ell(g, i % 2 ? GOLD : WHITE, x, y, q, q * 0.94, 5 - i); } return; }
    if (m === 'water') { for (i = 0; i < 15; i++) { a = -PI * (0.06 + 0.88 * (i + noise(n + i) * 0.7) / 15); l = r * (0.55 + 0.75 * noise(n + i * 3)); q = 3 + 4 * noise(n + i * 5); solid(g, WHITE, [x + M.cos(a) * r * 0.3 - q, y + 4, x + M.cos(a) * l, y + M.sin(a) * l * 1.25, x + M.cos(a) * r * 0.3 + q, y + 4], INK, 3); ell(g, WHITE, x + M.cos(a) * l * 1.12, y + M.sin(a) * l * 1.4, q * 0.6, q * 0.8); } ell(g, WHITE, x, y + 5, r * 0.62, r * 0.13, 4); ell(g, G3, x, y + 7, r * 0.92, r * 0.2, 2.5); return; }
    if (m === 'air') { for (i = 0; i < 12; i++) { a = i / 12 * PI * 2 + noise(n + i); q = r * (0.35 + 0.6 * noise(n + i * 3)); g.strokeStyle = hex[INK]; g.lineWidth = 6; g.beginPath(); g.arc(x, y, q, a, a + 1.1); g.stroke(); g.strokeStyle = hex[WHITE]; g.lineWidth = 3; g.beginPath(); g.arc(x, y, q, a, a + 1); g.stroke(); } return; }
    if (m === 'iron') { for (i = 0; i < 30; i++) { a = i / 30 * PI * 2 + noise(n + i) * 0.3; q = r * (0.3 + 0.2 * noise(n + i * 7)); l = q + r * (0.2 + 0.8 * noise(n + i * 3)); line(g, INK, x + M.cos(a) * q, y + M.sin(a) * q, x + M.cos(a) * l, y + M.sin(a) * l, 5); line(g, i % 3 ? GOLD : WHITE, x + M.cos(a) * q, y + M.sin(a) * q, x + M.cos(a) * l, y + M.sin(a) * l, i % 3 ? 2 : 3); } return; }
    if (m === 'wood') { for (i = 0; i < 13; i++) { a = i / 13 * PI * 2 + noise(n + i) * 0.5; q = r * (0.3 + 0.25 * noise(n + i * 5)); l = q + r * (0.35 + 0.55 * noise(n + i * 3)); at(g, x, y, a, function () { solid(g, i % 3 ? WOOD3 : WOOD, [q, -4, q + 6, -1, l - 5, -3, l, 2, l - 9, 4, q + 3, 5], INK, 3); }); } return; }
    for (i = 0; i < 12; i++) { a = i / 12 * PI * 2 + noise(n + i) * 0.5; q = r * (0.36 + 0.6 * noise(n + i * 5)); l = 4 + 8 * noise(n + i * 3); line(g, WHITE, x + M.cos(a) * r * 0.3, y + M.sin(a) * r * 0.3, x + M.cos(a) * q * 0.85, y + M.sin(a) * q * 0.85, 2.5); at(g, x + M.cos(a) * q, y + M.sin(a) * q, a * 3, function () { solid(g, i % 3 ? WHITE : G3, [-l, -l * 0.5, l * 0.2, -l, l, -l * 0.1, l * 0.4, l * 0.9, -l * 0.7, l * 0.7], INK, 3); }); }
  }
  var MARK = { nave: 'wood', kiln: 'iron', bell: 'ring', wake: 'wood', feast: 'stone', moon: 'stone', leak: 'water', stage: 'wood', draught: 'air', ice: 'water', organ: 'ring', scales: 'iron', auction: 'wood', quarry: 'stone', hoist: 'wood', penance: 'stone', oath: 'stone', cloister: 'stone', sleeper: 'air', fever: 'wood', bones: 'stone', bridge: 'stone', outer: 'iron', sundial: 'stone', h_road: 'iron', h_city: 'stone', h_hands: 'iron', h_dark: 'stone' };
  // a long break is not one picture: every few blows the eye has jumped somewhere else. [closer, turned, up or down]
  var EYES = [[1, 0, 0], [1.3, 0.05, 0], [1.1, -0.07, 0.02], [1.55, 0.03, 0], [1, 0.05, 0], [1.38, -0.06, -0.02]];
  function chain(g, x0, y0, x1, y1, w) { var d = M.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), n = M.max(1, M.round(d / (w * 1.7))), i, a = M.atan2(y1 - y0, x1 - x0); for (i = 0; i <= n; i++) { ell(g, INK, mix(x0, x1, i / n), mix(y0, y1, i / n), w * 1.15, i % 2 ? w * 0.4 : w * 0.8, 0, a); ell(g, i % 2 ? G2 : G3, mix(x0, x1, i / n), mix(y0, y1, i / n), w * 0.8, i % 2 ? w * 0.2 : w * 0.45, i % 2 ? 0 : 1.5, a); } }
  function rope(g, l, w) { run(g, INK, l, w + 3); run(g, WOOD3, l, w); }
  // what has been hit breaks from there: nine lines that fork, k 0..1 how far. fl: how flat it lies
  function cracks(g, x, y, k, c, w, z, fl) { var i, j, a, q, l, r; if (!(k > 0)) return; fl = fl || 0.9; for (i = 0; i < 9; i++) { a = (i + noise(i + 2) * 0.8) / 9 * PI * 2; r = 3; l = [x + M.cos(a) * r * z, y + M.sin(a) * r * z * fl]; for (j = 0; j < 4; j++) { a += (noise(i * 7 + j) - 0.5) * 0.9; r += (7 + 9 * noise(i * 3 + j)) * k * z; l.push(x + M.cos(a) * r, y + M.sin(a) * r * fl); } run(g, c, l, w); if (i % 2 && k > 0.4) { q = a + 0.7; run(g, c, [l[4], l[5], l[4] + M.cos(q) * 13 * k * z, l[5] + M.sin(q) * 13 * k * z * fl], w * 0.7); } } }
  function up() { return clamp((1 - s.a) / 2, 0, 1); }      // 1 drawn back, 0 it hits
  var K = B.breakKit = { box: box, path: path, poly: poly, line: line, run: run, ell: ell, at: at, solid: solid, rough: rough, boards: boards, stones: stones, smoke: smoke, man: man, face: face, fingers: fingers, seen: seen, flash: flash, chain: chain, rope: rope, cracks: cracks, strip: strip, mask: mask, up: up, bend: bend, cloth: cloth, br: br,
    INK: INK, G1: G1, G2: G2, G3: G3, PAPER: PAPER, WHITE: WHITE, RED: RED, DARK: DARK, WOOD: WOOD, WOOD2: WOOD2, WOOD3: WOOD3, GOLD: GOLD };
  K.still = function (t) { s = { a: 0, i: 0, n: 1, k: 0, j: 0, f: 0, big: false, side: 1, o: 1, e: 0, t: t, fine: false, mad: 0 }; V = R.Soot.beat(); };      // whole bodies outside of a break (hunt_ways.js)
  B.scenes = B.scenes || {};

  // ---------------------------------------------------------------- how a break goes
  var UNEVEN = [1, 0.74, 1.24, 0.7, 0.86, 1.4, 0.66, 0.95, 0.72, 1.3, 0.8];
  // no two machines have the same beat. rise: slowly, then faster and faster; even: a machine, it does not wait for you; three: three at once and a long look; else: two heavy ones, a run, a breath, the last one
  var BEAT = { nave: 'rise', kiln: 'even', bell: 'rise', wake: 'three', moon: 'three', leak: 'long', stage: 'even', draught: 'rise', organ: 'three', scales: 'rise', quarry: 'three', oath: 'even', sleeper: 'rise', fever: 'even', bridge: 'long', outer: 'three', sundial: 'even', cloister: 'three', bones: 'rise', h_road: 'three', h_city: 'rise', h_hands: 'rise', h_dark: 'long' };
  function beat(id, i, n, p, slow) { var b = BEAT[id]; if (slow || !b || n < 4 || i === n - 1) return gap(i, n, p, slow); if (b === 'rise') return M.max(p[1], p[0] * M.pow(p[1] / p[0], i / (n - 2))); if (b === 'even') return mix(p[0], p[1], 0.6); if (b === 'long') return i % 2 ? p[0] * 0.55 : p[0]; return i % 3 === 0 ? p[0] * 1.15 : p[1] * 1.15; }
  // the time from one blow to the next. The first two are heavy, then you cannot stop, and before the last one you take a breath
  function gap(i, n, p, slow) { var u = n > 3 ? (i - 2) / M.max(1, n - 4) : 0, v; if (slow) return i ? 0.95 : 0.8; if (i === n - 1) return n > 1 ? 0.75 : 0.9; if (i < 2 || n < 4) return p[0]; v = mix(mix(p[0], p[1], 0.45), p[1], M.min(1, u * 1.8)); return M.max(p[1] * 0.8, v * UNEVEN[i % 11]); }
  B.room = function* (st, id, o) {
    var D, n = o.n, i, sec, wind, down, rest, w, last, a0, big, E, x, y, P = st.beat.pen, k0; K.by = o.by || 'p'; K.on = K.by === 'p' ? 'r' : 'p'; X = B.make(st, { by: K.by, skin: o.skin }); U = X.kit.U; K.U = U; K.X = X; K.sfx = X.kit.sfx; K.H = 360;
    s = K.s = { a: -0.3, i: 0, n: n, k: 0, j: 0, f: 0, big: false, side: 1, o: 0, e: 0, t: 0, fine: n === 1, mad: clamp((n - 3) / 17, 0, 1), slow: !!o.slow, w: 0, mark: MARK[id], cam: 0 }; D = B.scenes[id](K, s); X.step = 0.92 / n; K.shake = function (v) { U.quake(v); };
    function* go(t, fn) { yield* U.run(t, function (u, dt) { s.t = X.t; V = R.Soot.beat(); s.j *= M.max(0, 1 - 6.5 * (dt || 0)); if (s.j < 0.02) s.j = 0; if (D.tick) D.tick(s, dt || 0); if (fn) fn(u, dt || 0); }); }
    function eye(g, h) { var b = null, q; if (s.bang > 0) { b = D.last ? [D.last[0], D.last[1] * h] : D.spot ? D.spot(s, h) : [D.at[0], D.at[1] * h]; } var c = D.eye ? D.eye(s, h) : null, z = (c ? c[0] : 1.03) + 0.05 * s.j * (s.big ? 1.6 : 1) + 0.05 * s.k, ex = c && c[1] !== undefined ? c[1] : D.at[0], ey = (c && c[2] !== undefined ? c[2] : D.at[1]) * h; K.H = X.H = h; if (!c && !s.e && !D.still) { c = EYES[s.cam]; z *= c[0]; if (s.cam) { ex = s.ex; ey = s.ey * h; q = c[1]; c = [0, 0, 0, q]; q = clamp(mix(ex, 90, 0.85), 190 - (190 - ex) * z, (ex + 10) * z - 10); } else { q = c[1]; c = [0, 0, 0, q]; q = ex; } } g.save(); g.translate(q === undefined ? ex : q, ey); g.rotate((c && c[3] || 0) + s.side * 0.022 * s.j * (D.still ? 0 : 1)); g.scale(z, z); g.translate(-ex, -ey); D.draw(g, h, s); if (b) { s.f = 1; s.big = true; flash(g, b[0], b[1], 150); s.f = 0; s.bang--; } U.fx(g); g.restore(); if (D.over) D.over(g, h, s); }
    try {
      U.wipe(); U.paint(eye); K.sfx(D.first || 'h_grip', 0.7, 1); if (D.open) yield* go(s.fine ? D.open * 1.3 : D.open, function (u) { s.o = u; s.a = -0.3 - 0.3 * u; }); s.o = 1;
      for (i = 0; i < n; i++) {
        last = i === n - 1; sec = beat(id, i, n, D.pace, o.slow); if (last && n > 7 && BEAT[id] !== 'even') { yield* go(0.3, function (u) { s.a = mix(s.a, -0.5, u * 0.3); }); K.sfx('h_breath', 0.7, 1.2, { left: 0 }); }
        s.side = -s.side; big = last || i < 1 || sec > 0.5; down = M.max(0.034, M.min(D.down || 0.07, sec * 0.4)); wind = (sec - down) * (sec > 0.4 ? 0.72 : 0.55); rest = sec - down - wind; a0 = s.a; w = big ? last ? 1 : 0.85 : clamp(0.35 + sec * 1.2, 0.4, 0.75); k0 = -M.min(1, sec / 0.22);
        if (sec > 0.35 && !s.fine) X.growl(last ? 1 : 0.6, 1, wind); if (D.wind) D.wind(s, sec); yield* go(wind, function (u) { s.a = mix(a0, k0, out(u)); }); if (last) yield* go(0.12, function () { s.a = -1; });
        if (sec > 0.2) K.sfx('whoosh_f', 0.6, 0.6); yield* go(down, function (u) { s.a = mix(k0, 1, u * u); }); s.a = 1; s.i = i + 1; s.k = s.i / n; s.j = 1; s.f = 1; s.big = big; s.w = w; if (n > 7 && i > 2 && !last) { if (i % 3 === 0) s.cam = 1 + (s.cam + 1 + i % 2) % 5; s.ex = x[0]; s.ey = x[1] / K.H; } else s.cam = 0; x = D.spot ? D.spot(s, K.H) : [D.at[0], D.at[1] * K.H]; X.land(w, big, 'room');
        U.pop(x[0], x[1], big ? 34 : 14 + 14 * w, RED); U.spill(x[0], x[1], big ? 16 : 6, D.dust === undefined ? INK : D.dust, D.dir === undefined ? -PI / 2 : D.dir, 200 + 170 * w); U.spill(x[0], x[1], big ? 10 : 3, WHITE, -PI / 2, 230 + 120 * w); if (D.hit) D.hit(s, w);
        yield* go(0.017); st.kit.hold(big ? last ? 0.17 : 0.13 : sec > 0.25 ? 0.07 : 0.03); yield* go(0.017); s.f = 0; if (D.long && big) yield* go(D.long); yield* go(M.max(0.01, rest - 0.03), function (u) { s.a = 1 - (D.back === undefined ? 0.35 : D.back) * M.max(0, (u - 0.45) / 0.55); });      // it stays where it has hit for a moment: that is what you see
      }
      yield* go(s.fine ? 0.6 : 0.2, function () { }); a0 = 0; E = D.ends || []; if (X.kit.SK && X.kit.SK.end && !D.mute) { x = D.spot ? D.spot(s, K.H) : [D.at[0], D.at[1] * K.H]; X.kit.SK.end(X.sync(st.g, K.H, x[1]), x[0], x[1], s.i); }
      yield* go(D.end || 0.8, function (u, dt) { s.e = u; while (a0 < E.length && u >= E[a0][0]) { x = E[a0++]; if (x[1] === '!') { s.j = 1; if (x[2] > 12) s.bang = 5; U.quake(x[2]); st.kit.hold(0.12); try { R.Engine.buzz([50, 20, 50]); } catch (e) { /* no motor */ } } else K.sfx(x[1], x[2], x[3] === undefined ? 1 : x[3]); } if (D.fin) D.fin(s, u, dt); });
      yield* go(s.fine ? 0.7 : 0.4); B.last = s.i;
    } finally { P.gone(); }
  };
  B.hasRoom = function (id) { return !!B.scenes[id]; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
