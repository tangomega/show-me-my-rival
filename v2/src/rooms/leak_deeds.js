// SHOW ME MY RIVAL 2.0 - the Leak: he is beaten, and you do one of three things. See _fort.js (R.Fort.on) and leak_place.js.
// The picture has turned over (S.o.over 1): what stands upright now is what used to be the reflection, in the light, and the black half hangs below. So here
//   a.glass (R.Leak.own) is the one you see upright, and the body itself is the dark one underneath. When the two do not agree, that is the point of the scene.
// The colour of a deed comes out of the spot where it is done: dye() starts it, spread() lets it go on.
// S.lk = { lev  where the waterline lies on the screen, 0..1 of its height (null: as high as the choice allows);  cl  a close view, or null }
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.stain || !R.Grit.kit) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, K = R.Grit.kit, ST = R.Grit.stain, s = H.sfx, G7 = R.Rig7, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, WO = PR.wood;
  function tw(o, k, v, t, e) { return R.Engine.tween(o, k, v, t, e); }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 3; }
  function dye(deed, x, y, k, t) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, t, 'out'); }
  function spread(k, t, e) { tw(ST, 'k', k, t, e || 'io'); }
  // the waterline goes where the scene wants it, and a close view lies over everything
  function rows(S) {
    if (S.lk) return S.lk; var q = S.lk = { lev: null, cl: null }, up = S.update, dr = S.draw;
    S.update = function (dt) { var c = R.Scenes.nfight, HH = R.Engine.H, v = q.lev !== null ? q.lev * HH : c.kneel && !c.kneelDown ? HH - R.NightUI.kneelH - 41 - 11 * (c.line ? R.NightUI.rows(c.line).length : 1) : 0.54 * HH, n = c.floors; if (c.stage === S && (S.over || S.kneeling)) { q.y = q.y === undefined ? n[1] : q.y + (v - q.y) * M.min(1, dt * 5); n[0] = n[1] = M.round(q.y); } up(dt); };
    S.draw = function (g) { dr(g); if (q.cl) close(g, q.cl, S); }; return q;
  }
  function lev(S, v, t) { var q = rows(S); if (q.lev === null) q.lev = (q.y || S.floor) / R.Engine.H; tw(q, 'lev', v, t || 0.5, 'io'); }
  function begin(S) { var k = S.kit, st = S.st; S.busy = true; st.anchor = null; st.near = 1; S.P.free = S.V.free = true; k.halt(S.P); k.halt(S.V); S.fx = { back: [], front: [], hook: null }; S.o.late = 0; S.lw = null; rows(S).cl = null;
    st.behind = function (g, ox, fy) { for (var i = 0; i < S.fx.back.length; i++) S.fx.back[i](g, ox, fy, st.clock); }; st.front = function (g, ox, fy) { for (var i = 0; i < S.fx.front.length; i++) S.fx.front[i](g, ox, fy, st.clock); }; return R.LeakW.open(S); }
  function wade(S, x) { var k = S.kit, P = S.P, t = M.abs(x - P.x) / 30; if (t < 0.05) return 0; k.play(P, 'walk'); P.haste = 0.75; P.flip = x < P.x; k.go(P, x, t, k.eLin); return t; }
  function* step(t, p) { for (var i = 0, n = M.max(1, M.round(t / 0.5)); i < n; i++) { s('plash', p + (i & 1) * 0.08, 0.45); yield t / n; } }
  function drop(x, v) { R.Leak.ring(x, v || 0.9); R.Leak.splash(x, 3, 0.5, 0); s('plash', 1.5, 0.7); }

  // ================================================================ bodies only for this. None of them holds a sword
  function clip(n, dur, o, his, yours) { o.quiet = true; G7.clip(n, dur, o); G7.POSE.rival[n] = his || G7.POSE.rival.stand.slice(0, 1); G7.POSE.player[n] = yours || G7.POSE.player.stand.slice(0, 1); }
  function V0(n, q) { var p = { h: [-0.4, 16.4], n: [0, 28.4], b: 0.2, f: [3, 0], g: [-3.4, 0], a: [2.6, 11.6], l: 0, o: [-3.4, 11.8], of: 1, r: 0 }, k; for (k in q) p[k] = q[k]; return p; }
  function P0(q) { var p = { h: [0, 11.2], n: [0.4, 20.4], f: [3, 0], g: [-3, 0], a: [2.8, 8.4], l: 0, o: [-3, 8.6], of: 1, r: 0 }, k; for (k in q) p[k] = q[k]; return p; }
  clip('lk_bare', [1100, 1200], { loop: true, fast: 0.2 }, [V0(0, { r: -2 }), V0(0, { r: 2, n: [0, 28.7] })], [P0({ r: -2 }), P0({ r: 3, n: [0.4, 20.7] })]);
  // he: the head goes down to the stone where the other one was, a foot is set on it, and then he looks at you
  clip('lk_sole', [500, 700, 260, 300, 700, 420, 1500], { fast: 0.14 }, [V0(0, { n: [2, 27.6], b: -0.8, r: -26 }), V0(0, { n: [3.6, 26.6], b: -1.4, r: -44 }), V0(0, { n: [2.6, 27.2], b: -1, f: [8, 5], r: -44 }), V0(0, { h: [1.6, 16], n: [4.4, 26.6], b: -1.2, f: [11, 0], g: [-4, 0], r: -46 }),
    V0(0, { h: [2, 16], n: [4.4, 26.4], b: -1.2, f: [11, 0], g: [-4, 0], r: -48 }), V0(0, { h: [6, 16.2], n: [7, 28], b: -0.4, f: [10, 0], g: [3, 2], a: [9, 11.6], o: [3, 11.8], r: -16 }), V0(0, { h: [6.6, 16.5], n: [6.8, 28.6], b: 0.2, f: [10, 0], g: [4, 0], a: [9.4, 11.8], o: [3.4, 12], r: -7 })]);
  // his arm to you out of the water; the same arm straight up, going down
  clip('lk_beg', [240, 700, 700], { loop: true, loopFrom: 1, fast: 0.12 }, [V0(0, { h: [-4, 7], n: [-1, 19], b: -1.4, f: [-10, 0], g: [-13, 0], a: [2, 7], o: [8, 14], fg: 1, r: -12 }), V0(0, { h: [-3, 7.4], n: [1.6, 20.4], b: -1, f: [-10, 0], g: [-13, 0], a: [2, 7], o: [20, 22], oe: 1, fg: 1, r: 14 }), V0(0, { h: [-3, 7.4], n: [2, 20], b: -1, f: [-10, 0], g: [-13, 0], a: [2, 7], o: [20.6, 21], oe: 1, fg: 1, r: 17 })]);
  clip('lk_sinks', [160, 340, 340], { loop: true, loopFrom: 1, fast: 0.1 }, [V0(0, { h: [-2, 9], n: [0, 21], b: -0.4, f: [-3, 0], g: [-6, 0], a: [5, 24], e: 1, o: [14, 31], oe: 1, fg: 1, r: 24 }), V0(0, { h: [0, 10], n: [-0.6, 22], b: 0.4, f: [2, 0], g: [-3, 0], a: [8, 26], e: 1, o: [6, 42], oe: 1, fg: 1, r: 34 }), V0(0, { h: [0, 10], n: [-1, 22], b: 0.6, f: [2, 0], g: [-3, 0], a: [7, 28], e: 1, o: [4.6, 42.6], oe: 1, fg: 1, r: 38 })]);
  // on your way, nothing in your hands; and your head goes up to him, who is taller
  clip('lk_go', G7.POSE.player.walk.map(function () { return 110; }), { loop: true, fast: 0.1 }, null, G7.POSE.player.walk.map(function (q) { var p = {}, k; for (k in q) if (q[k] !== undefined) p[k] = q[k]; p.l = 0; return p; }));
  clip('lk_up', [360, 1200, 1300], { loop: true, loopFrom: 1, fast: 0.16 }, null, [P0({}), P0({ n: [0, 20.6], r: 14 }), P0({ n: [0, 20.8], r: 17 })]);
  // your hand after it has let go: it stays there, open; then you look at it; then it goes home
  clip('lk_open', [500, 900, 900], { loop: true, loopFrom: 1, fast: 0.12 }, null, [P0({ n: [1.6, 20], o: [15.4, 15], oe: 1, r: -12 }), P0({ n: [1.4, 20], o: [15.6, 14.4], oe: 1, r: -26 }), P0({ n: [1.4, 19.8], o: [15.6, 14], oe: 1, r: -30 })]);

  // the two in the water, hand in hand, 31 apart: neither of them lets go
  clip('lk_held', [900, 900], { loop: true, fast: 0.2 }, [V0(0, { n: [1.2, 27.6], b: -0.4, o: [14.4, 14.6], oe: 1, fg: 1, r: -16 }), V0(0, { n: [1.2, 27.8], b: -0.4, o: [14.4, 14.9], oe: 1, fg: 1, r: -13 })], [P0({ n: [1, 20.2], o: [15.4, 21], oe: 1, fg: 1, r: 6 }), P0({ n: [1, 20.4], o: [15.4, 21.3], oe: 1, fg: 1, r: 9 })]);

  // ================================================================ THE CLOSE VIEW: two arms over the water, the white behind them, and what the water makes of them
  // Z = { you, him: arms or null; dn: what hangs below ({ you, him }, null: the same as above); hue, k, x, y a flood in the colour hue out of the spot x y }
  // an arm = { x, y the wrist (y above the water is minus), a which way it points, f [4] 1 a finger that holds .. 0 stretched out, th the thumb, w what they do when they open (radians) }
  var SH = null, CV = null, CG = null, TOP = 210;
  function sheets() {
    if (SH) return SH; var up = function (x, y, v) { var dx = x - 90, r = M.sqrt(dx * dx + y * y), q = K.st(x + v * 31, y + v * 17), f = K.fl(x + v * 11, y * 2 + v * 7), a; if (r < 101) return q < 0.05 ? 3 : q < 0.15 ? 4 : q < 0.34 ? 5 : 6; if (r < 120) { a = M.atan2(y, dx) * 7.6; return a - M.floor(a) < 0.08 || r < 103 || r > 118 ? 0 : q < 0.3 ? 2 : f > 0.8 ? 3 : 4; } a = (r - 120) / 110 + (q - 0.5) * 0.7; return a < 0 ? 4 : a < 0.3 ? 3 : a < 0.6 ? 2 : a < 0.9 ? 1 : 0; };
    SH = { up: K.sheets(180, TOP, up), dn: K.sheets(180, TOP, function (x, y, v) { var dx = x - 90, r = M.sqrt(dx * dx + y * y), q = K.st(x * 0.5 + v * 23, y * 2 + v * 9); return r < 101 ? q < 0.2 ? 1 : q > 0.86 ? 3 : 2 : r < 120 ? (q > 0.7 ? 2 : 0) : q > 0.84 ? 1 : 0; }),
      ink: K.sheets(180, 230, function (x, y, v) { var q = K.st(x + v * 37, y + v * 21), f = K.fl(x * 2 + v * 9, y + v * 5); return q < 0.13 ? 0 : f < 0.05 ? 0 : -1; }) }; return SH;
  }
  function seg(g, c, x0, y0, x1, y1, w, w1) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i, u, q; if (w1 === undefined) w1 = w; for (i = 0; i <= n; i++) { u = i / n; q = w + (w1 - w) * u; K.fill(g, c, x0 + (x1 - x0) * u - q / 2, y0 + (y1 - y0) * u - q / 2, q, q); } }
  function P2(A, u, v) { var c = M.cos(A.a), n = M.sin(A.a); return [A.x + c * u - n * v, A.y + n * u + c * v]; }
  function bar(g, c, A, u0, v0, u1, v1, w, w1) { var a = P2(A, u0, v0), b = P2(A, u1, v1); seg(g, c, a[0], a[1], b[0], b[1], w, w1); }
  // forearm, cuff and palm
  function limb(g, A, his) {
    var i, b = R.Grit.beat() % 3; bar(g, his ? BO[4] : INK, A, -150, 0, -8, 0, 46, 28); if (his) bar(g, INK, A, -150, 0, -7, 0, 42, 24.4); else { bar(g, WO[1], A, -150, 2, -9, 1, 41, 23); bar(g, WO[2], A, -150, -5, -10, -4, 26, 13); }
    for (i = 0; i < 9; i++) { var u = -20 - i * 9 - K.h(i, b, 5) * 6, v = (K.h(i, 1, 6) - 0.5) * 22; bar(g, his ? PR.steel[i % 3 ? 1 : 2] : WO[i % 3 ? 3 : 0], A, u - 10 - 12 * K.h(i, 2, 6), v * 1.3, u, v, 1.4); }      // folds, by brush
    bar(g, INK, A, -9, -13, -9, 13, 6); bar(g, his ? PR.steel[2] : BO[3], A, -10, -12, -10, 12, 3);                                     // the hem; you: a strip of cloth
    bar(g, INK, A, -5, 0, 17, 0, 23, 31); bar(g, his ? BO[4] : WO[4], A, -5, 0, 17, 0, 19, 27); bar(g, his ? BO[5] : WO[5], A, 0, -5, 15, -6, 8, 10); if (!his) for (i = 0; i < 2; i++) { bar(g, INK, A, -2 + i * 7, -11, 1 + i * 7, 12, 5); bar(g, BO[i ? 3 : 4], A, -2 + i * 7, -11, 1 + i * 7, 12, 3.4); }
  }
  var LEN = [25, 29, 27, 21];
  function fingers(g, A, his) {
    var c0 = his ? BO[4] : WO[4], c1 = his ? BO[5] : WO[5], c2 = his ? BO[2] : WO[2], i, j, f, q, l, r, m, t, an, sh = A.sh ? M.sin(R.Engine.real * 40) * A.sh : 0; an = [];
    q = { x: 0, y: 0, a: 0 }; l = 1 - A.th; r = P2(A, 4, A.s * 12); m = A.a + A.s * (0.25 + 0.8 * l); t = [r[0] + M.cos(m) * 20, r[1] + M.sin(m) * 20]; seg(g, INK, r[0], r[1], t[0], t[1], 12, 9.6); seg(g, c0, r[0], r[1], t[0], t[1], 8.6, 6.4);      // the thumb
    for (i = 0; i < 4; i++) { f = A.f[i]; r = P2(A, 19, (i - 1.5) * 8.2 * A.s * -1 * -1 + sh); m = A.a + (1 - f) * A.w[i]; l = LEN[i] * (0.6 - 0.04 * (1 - f)); q = [r[0] + M.cos(m) * l, r[1] + M.sin(m) * l]; m += f * -0.7 * A.s + (1 - f) * -0.12 * A.s; l = LEN[i] * (0.42 + 0.14 * (1 - f)); t = [q[0] + M.cos(m) * l, q[1] + M.sin(m) * l]; an.push([r, q, t]); }
    for (j = 0; j < 4; j++) { i = A.s > 0 ? j : 3 - j; q = an[i]; seg(g, INK, q[0][0], q[0][1], q[1][0], q[1][1], 11.4, 10.8); seg(g, INK, q[1][0], q[1][1], q[2][0], q[2][1], 10.8, 9); seg(g, c0, q[0][0], q[0][1], q[1][0], q[1][1], 8, 7.4); seg(g, c0, q[1][0], q[1][1], q[2][0], q[2][1], 7.4, 5.8); seg(g, c1, q[0][0] - 1, q[0][1] - 2, q[1][0] - 1, q[1][1] - 2, 2); K.fill(g, c2, q[1][0] - 2, q[1][1], 4, 1.4); }
  }
  function arms(Z) {                                                    // on a leaf of its own, so that the brush can go over it. The water lies at row 180
    if (!CV) { CV = document.createElement('canvas'); CV.width = 180; CV.height = 230; CG = CV.getContext('2d'); } var g = CG, a = Z.you, b = Z.him; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 180, 230); g.translate(0, 180);
    if (b) limb(g, b, true); if (a) limb(g, a, false); if (b) fingers(g, b, true); if (a) fingers(g, a, false);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.drawImage(sheets().ink[R.Grit.beat() % 3].get(0), 0, 0); return CV;
  }
  function close(g, Z, S) {
    var HH = R.Engine.H, wl = M.round(HH * 0.55), q = sheets(), v = M.floor(R.Engine.real * 6) % 3, t = R.Engine.real, i, y, x, h, c, m, dn = Z.dn || Z;
    function wall(hue) { var a = M.min(TOP, wl), b = M.min(TOP, HH - wl); m = K.HUES[hue]; K.fill(g, m[0], 0, 0, 180, HH); g.save(); g.translate(0, wl); g.scale(1, -1); g.drawImage(q.up[v].get(hue), 0, 0, 180, a, 0, 0, 180, a); g.restore(); g.drawImage(q.dn[v].get(hue), 0, 0, 180, b, 0, wl, 180, b); for (i = 0; i < 7; i++) { y = 7 + i * i * 3.1; x = K.md(K.h(i, 3, 7) * 240 + M.sin(t * 0.8 + i) * 16, 230) - 30; K.fill(g, m[i % 3 ? 3 : 5], x, wl + y, 14 + K.h(i, 4, 7) * 34, 1); } }
    wall(Z.hue0 || 0); if (Z.hue && Z.k > 0) { g.save(); K.torn(g, Z.x, wl + Z.y, Z.k * 330); g.clip(); wall(Z.hue); g.restore(); }
    c = arms(dn); for (y = 1; y < M.min(180, HH - wl); y += 2) { x = M.round(M.sin(y * 0.2 + t * 2.4) * (0.6 + y * 0.02)); g.drawImage(c, 0, 180 - y - 2, 180, 2, x, wl + y, 180, 2); }
    if (dn !== Z) c = arms(Z); g.drawImage(c, 0, 0, 180, 180, 0, wl - 180, 180, 180); m = K.HUES[Z.k > 0.3 ? Z.hue : Z.hue0 || 0];
    for (x = 0; x < 180; x += h) { h = 5 + K.h(x, v, 8) * 14; y = M.round(M.sin(x * 0.07 + t * 3) * 0.8); K.fill(g, INK, x, wl + y + 1, h + 1, 2); K.fill(g, K.h(x, v, 9) < 0.12 ? m[4] : m[6], x, wl + y - 1, h + 1, 2); }
    if (Z.at) for (i = 0; i < 3; i++) { h = 10 + i * 11 + (t * 14 % 11); K.fill(g, m[i ? 4 : 6], Z.at - h - 8, wl + 3 + i * 4, 11, 1); K.fill(g, m[i ? 4 : 6], Z.at + h - 3, wl + 3 + i * 4, 11, 1); }      // rings where an arm goes in
    for (i = 0; i < 3; i++) { h = (t * 1.3 + K.h(i, 5, 7)) % 1; x = Z.drip === undefined ? 84 + i * 13 : Z.drip + (i - 1) * 9; y = -50 + h * h * 60; if (y < 0 && !Z.dry) { K.fill(g, INK, x - 1, wl + y - 4, 3, 6); K.fill(g, m[6], x, wl + y - 3, 1, 4); } }
  }
  function shot(S, Z) { rows(S).cl = Z; if (S.st.cam.punch) S.st.cam.punch = 0; }
  function cut(S, z, x, v) { var c = S.st.cam, q = rows(S); q.cl = null; if (v !== undefined) { q.lev = v; q.y = v * R.Engine.H; } c.zf = z; c.hold = c.foc = x; c.look = 0; c.fast = 4; }
  function holdArms() {                                                 // hand in hand, over the line. e is not asked: a close view is always seen from your side, you on the left
    return { you: { x: 62, y: -72, a: 0.42, s: -1, f: [1, 1, 1, 1], th: 1, w: [0.25, -0.1, -0.5, -0.95] }, him: { x: 116, y: -50, a: PI + 0.38, s: 1, f: [1, 1, 1, 1], th: 1, w: [-0.3, -0.1, 0.12, 0.34] }, x: 92, y: -62, k: 0, hue: 0, at: 172 };
  }

  // ================================================================ to his chest in it. He does not look at you
  F.on('leak', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, e, t; begin(S); sheets(); ST.set('', 0); o.fill = o.fillT = 0; P.y = V.y = 0; if (o.over < 1) tw(o, 'over', 1, 0.4 * (1 - o.over), 'lin'); e = V.x >= P.x ? 1 : -1; V.flip = e > 0; P.flip = e < 0;
      k.play(V, 'kneel', 0.3); cam(S, 1.15, V.x - e * M.min(30, M.abs(V.x - P.x) / 2)); s('plash', 0.5, 0.7); yield 0.3; tw(o, 'sinkRT', 2.4, 0.5, 'io'); tw(o, 'sinkPT', 0.6, 0.5); s('water_rise', 0.6, 0.6); s('big_bell', 0.35, 0.6); yield 0.4; k.play(V, 'lk_deep'); s('silence', 1, 0.7);
      t = wade(S, V.x - e * 44); cam(S, 1.45, V.x - e * 22, 1.6); yield* step(t, 0.6); k.play(P, 'lk_bare'); P.flip = e < 0; o.dripX = V.x - e * 20; yield 0.5; s('plash', 1.5, 0.6);
    },
    wait: function (S, dt) { S.lt = (S.lt || 0) + dt; if (S.lt > 2.6) { S.lt = 0; drop(S.V.x + (S.V.flip ? -1 : 1) * 8, 0.6); } },

    // ================================================================ BREAK: red. You wait
    // His open hand comes to you, and nothing comes to meet it. You fold your arms. Three pulls: to the chest, to the chin, only the arm. Then the hand alone, and it closes
    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, e = V.x >= P.x ? 1 : -1, g, i, x = V.x, p, Z, D = [5, 13, 24]; begin(S); g = R.Leak.own(S, 'r'); P.flip = e < 0; k.play(P, 'lk_bare'); lev(S, 0.54, 0.4); cam(S, 1.5, x - e * 22, 3); o.bubX = x;
      k.play(g, 'lk_beg'); s('plash', 0.7, 0.8); R.Leak.splash(x, 8, 0.7, 0); R.Leak.ring(x, 1); yield 0.45;
      Z = { him: { x: 168, y: -34, a: PI + 0.3, s: 1, f: [0.8, 0.8, 0.8, 0.8], th: 0.6, w: [-0.42, -0.14, 0.14, 0.44], sh: 0.5 }, at: 176, drip: 120, k: 0 }; shot(S, Z); s('silence', 1, 0.7); tw(Z.him, 'x', 104, 0.34, 'out'); tw(Z.him, 'y', -58, 0.34, 'out'); for (i = 0; i < 4; i++) tw(Z.him.f, i, 0, 0.3, 'out'); tw(Z.him, 'th', 0, 0.3, 'out'); yield 0.36; tw(Z.him, 'x', 98, 0.8, 'io'); tw(Z.him, 'y', -61, 0.8, 'io'); yield 0.75;       // he asks
      cut(S, 1.5, x - e * 22); k.play(P, 'lk_fold'); s('tick', 0.5, 0.8); yield 0.6;                                             // no
      k.play(g, 'lk_sinks'); for (i = 0; i < 3; i++) { s('yank', 0.35, 0.5); s('water_rise', 0.55 - i * 0.06, 0.8); s('big_bell', 0.36 - i * 0.03, 0.6); k.lift(g, D[i] + 3, 0.14, k.eOut); R.Leak.ring(x, -1.8); R.Leak.splash(x, 10 - i * 2, 0.7, 0); o.bubK = 0.5 + i * 0.25; if (i === 0) dye('break', x, -4, 0.05, 0.6); else spread(0.05 + i * 0.05, 0.6); k.shake(1.4); yield 0.2; k.lift(g, D[i], 0.4, k.eIO); yield 0.52; }
      Z = { him: { x: 92, y: -16, a: -PI / 2 - 0.05, s: 1, f: [0, 0, 0, 0], th: 0, w: [-0.42, -0.14, 0.14, 0.4], sh: 0.7 }, at: 92, drip: 92, k: 0.14, hue: ST.DEED.break, x: 92, y: 0 }; shot(S, Z); s('silence', 1, 1); tw(Z, 'k', 0.3, 1.6, 'io'); yield 0.75;      // nothing but this
      for (i = 3; i >= 0; i--) { tw(Z.him.f, i, 1, 0.1, 'out'); if (i === 1) tw(Z.him, 'th', 1, 0.1); s('tick', 0.7 - (3 - i) * 0.08, 0.6); yield 0.13; } Z.him.sh = 0; tw(Z.him, 'y', 62, 0.6, 'in'); yield 0.5; s('plash', 0.5, 0.7); yield 0.16;
      g.hidden = true; ST.k = 0.16; cut(S, 1.5, x - e * 22, 0.54); R.Leak.ring(x, -1.4); o.bubK = 0.3; s('plash', 0.9, 0.4); yield 0.4; o.bubK = 0; s('plash', 0.6, 0.25); yield 0.4;      // fewer. none
      s('final_blow', 0.4, 0.6); s('big_bell', 0.28, 0.9); R.Leak.ring(x, 2); spread(1, 1.1, 'out'); cam(S, 1.1, x - e * 24, 1.6); yield 0.5; p = R.Leak.own(S, 'p'); k.play(p, 'lk_go'); p.haste = 0.6; p.flip = e > 0; k.go(p, P.x - e * 20, 1, k.eLin); yield* step(1, 0.55); k.play(p, 'lk_bare'); yield 0.1;      // you go. The one below stays with him
      ST.set('break', 1);
    },

    // ================================================================ LETUP: gold. You pull him out
    // Your hand, one pull, and the picture turns back with him. The water runs out of the tunnel. He sets his foot on the stone where the other one was, and looks at you
    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, e = V.x >= P.x ? 1 : -1, i, x = V.x, Z; begin(S); Z = yield* reach(S, e);
      yield 0.35; s('yank', 0.6, 0.6); tw(Z.you, 'y', -100, 0.3, 'in'); tw(Z.him, 'y', -76, 0.3, 'in'); tw(Z.you, 'x', 50, 0.3, 'in'); tw(Z.him, 'x', 110, 0.3, 'in'); yield 0.28;
      ST.k = 0.12; cut(S, 1.3, x - e * 20); s('whoosh_s', 0.4, 0.8); s('big_bell', 0.5, 0.8); s('water_rise', 0.7, 0.8); tw(o, 'over', 0, 0.8, 'lin'); tw(o, 'sinkRT', 0, 0.6, 'io'); tw(o, 'sinkPT', 0, 0.6, 'io'); k.play(P, 'lk_held'); k.play(V, 'lk_held'); spread(0.24, 0.8); yield 0.4; s('bell', 0.9, 0.6); s('splash', 0.6); R.Leak.splash(x, 34, 1.3, 0); R.Leak.ring(x, 2.4); yield 0.55;
      k.play(V, 'lk_bare'); k.play(P, 'lk_bare'); k.go(V, x + e * 8, 0.3); s('tide', 0.8, 1); s('tide', 0.5, 0.8); for (i = 0; i < 3; i++) R.Leak.ring(x + e * i * 30, -1.6); tw(o, 'dry', 1, 1.6, 'io'); spread(1, 1.6); Z = day(S); tw(Z, 'k', 1, 1.8, 'io'); cam(S, 1.05, x - e * 18, 2); for (i = 0; i < 4; i++) { s('plash', 0.6 + i * 0.14, 0.5 - i * 0.06); yield 0.36; }      // it runs away from under them
      s('silence', 1, 0.5); cam(S, 1.5, x - e * 15, 2.4); k.play(V, 'lk_sole'); yield 1.45; s('step', 0.6, 0.9); s('bell', 0.8, 0.4); yield 0.75; s('tick', 0.7, 0.4); yield 0.2; k.play(P, 'lk_up'); s('bell', 1.05, 0.5); yield 0.7; ST.set('letup', 1);      // stone. Then you
    },

    // ================================================================ BETRAY: violet. The same hand
    // It begins as mercy does. Then you open your fingers, one after the other. In the water the two hands still hold
    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, e = V.x >= P.x ? 1 : -1, i, x = V.x, p, g, Z, B; begin(S); Z = yield* reach(S, e); s('silence', 1, 1); yield 0.45;
      Z.dn = holdArms(); Z.hue0 = Z.hue; Z.k = 0; Z.hue = ST.DEED.betray; Z.x = 100; Z.y = -64; s('lie', 0.7, 0.6); tw(Z, 'k', 0.34, 1.3, 'io'); B = Z.you; for (i = 3; i >= 0; i--) { tw(B.f, i, 0, 0.09, 'out'); if (i === 2) tw(B, 'th', 0, 0.1); s('tick', 0.8 - (3 - i) * 0.1, 0.9); Z.him.sh = 0.3 * (4 - i); Z.him.y += 1.2; yield 0.15; }      // you open it
      yield 0.12; s('deathblow', 0.5, 0.5); s('yank', 0.5, 0.5); for (i = 0; i < 4; i++) tw(Z.him.f, i, 0, 0.2, 'out'); tw(Z.him, 'x', 152, 0.75, 'in'); tw(Z.him, 'y', 34, 0.75, 'in'); yield 0.62; s('splash', 0.45); s('big_bell', 0.34, 0.9); k.shake(3); tw(Z, 'k', 1.1, 0.7, 'in'); yield 0.75;      // he slides out of it. The one below does not
      p = R.Leak.own(S, 'p'); g = R.Leak.own(S, 'r'); g.hidden = true; k.play(P, 'lk_held'); k.play(V, 'lk_held'); P.x = P.px = x - e * 31; k.play(p, 'lk_open'); o.sinkPT = o.sinkRT = o.sinkP = o.sinkR = 0; ST.hue = ST.DEED.betray; ST.x = x - e * 16; ST.y = -20; ST.k = 0.5; spread(1, 1); o.bubX = x + e * 10; o.bubK = 0.5; cut(S, 1.2, x - e * 19, 0.5); R.Leak.ring(x, -2.6); yield 0.75;
      lev(S, 0.33, 1); tw(S.st, 'near', 1.36, 1, 'io'); o.bubK = 0.15; s('tide', 0.45, 0.6); yield 1.1; o.bubK = 0; s('string', 0.5, 0.4); yield 0.55;       // look down: they are still hand in hand
      p.flip = e > 0; k.play(p, 'lk_go'); p.haste = 0.6; k.go(p, P.x - e * 13, 0.8, k.eLin); yield* step(0.8, 0.55); k.play(p, 'lk_bare'); s('sheathe', 0.6, 0.3); yield 0.2; ST.set('betray', 1);      // and you go without yourself
    }
  });
  // the light that was under the water stands in the mouth of the tunnel now, behind the two of them. L.k 0..1
  function day(S) { var L = { k: 0 }; S.fx.back.push(function (g, ox, fy) { if (L.k <= 0) return; var x = M.round(90 - (ox - 90) * 0.22), v = M.floor(R.Engine.real * 6) % 3, h = ST.hue || 0; g.save(); g.beginPath(); g.rect(0, 0, 180, fy); g.clip(); g.beginPath(); for (var y = 0, r = 63 * L.k; y < r; y += 2) { var w = M.sqrt(r * r - y * y) + 2 * K.h(y >> 1, v, 95); g.rect(M.round(x - w), fy - y - 2, M.round(w * 2), 2); } g.clip(); g.translate(0, fy); g.scale(1, -1); g.drawImage(sheets().up[v].get(h), x - 90, 0); g.restore(); }); return L; }
  // your hand, and his in it
  function* reach(S, e) {
    var k = S.kit, P = S.P, V = S.V, t, Z; P.flip = e < 0; V.flip = e > 0; lev(S, 0.54, 0.4); cam(S, 1.5, V.x - e * 19, 3); t = wade(S, V.x - e * 38); if (t) yield* step(t, 0.6); k.halt(P); P.x = V.x - e * 38; P.haste = 1; P.flip = e < 0; S.st.top = 'p';
    k.play(P, 'offhand', 0.4, 0, 1); k.play(V, 'takehand', 0.5, 0, 1); s('plash', 0.6, 0.6); yield 0.42;
    Z = holdArms(); Z.you.x = 14; Z.you.y = -104; Z.him.x = 172; Z.him.y = 2; Z.you.f = [0.1, 0.1, 0.1, 0.1]; Z.him.f = [0, 0, 0, 0]; Z.you.th = Z.him.th = 0; shot(S, Z); tw(Z.you, 'x', 62, 0.5, 'io'); tw(Z.you, 'y', -72, 0.5, 'io'); tw(Z.him, 'x', 116, 0.5, 'io'); tw(Z.him, 'y', -50, 0.5, 'io'); yield 0.5;
    for (t = 0; t < 4; t++) { tw(Z.you.f, t, 1, 0.09, 'out'); tw(Z.him.f, t, 1, 0.09, 'out'); } tw(Z.you, 'th', 1, 0.09); tw(Z.him, 'th', 1, 0.09); s('land', 1.3, 0.5); s('bow', 0.8, 0.5); k.hold(0.05); yield 0.14; Z.hue = ST.DEED.letup; tw(Z, 'k', 0.3, 0.8, 'out'); s('bell', 1.1, 0.4); ST.hue = Z.hue; ST.x = V.x - e * 18; ST.y = -14; ST.k = 0.001; yield 0.45; return Z;
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
