// The picture tears: T.tear(sc, X). Then the kneel: T.kneel(sc, X), and T.jump for films (o.at)
(function (R) {
  'use strict';
  var T = R.Trial, M = Math, H7 = R.Pal.R7, hex = R.Pal.hex, S7 = R.Soot, sfx = T.sfx, ease = T.ease, clamp = T.clamp, h1 = R.Grit.h;
  function rect(g, c, x, y, w, h) { g.fillStyle = hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(h))); }

  // ------------------------------------------------------------------ the whole screen is a sheet, and it rips where you hit it
  // cut(y): the column of the rip in row y. It runs from the top right to the lower left, through the blow
  function cut(q, y) { var b = y / 7 | 0, f = y / 7 - b; return q.x + (q.y - y) * 0.42 + ((h1(b, 3, 1) * (1 - f) + h1(b + 1, 3, 1) * f) - 0.5) * 17 + (h1(y, 5, 2) - 0.5) * 3; }
  // It is drawn at the size of the screen, under the buffer: what the buffer holds (the bars, the three blows) is taken out of it and put below the sheet
  var hud = null;
  T.over = function (g, sc) {
    var q = sc.tear, E = R.Engine, old = E.under, c; if (!q || q.t < q.rip || q.t > q.rip + 1.75) return; if (!hud || hud.height !== E.H) { hud = document.createElement('canvas'); hud.width = 180; hud.height = E.H; }
    c = hud.getContext('2d'); c.clearRect(0, 0, 180, E.H); c.drawImage(g.canvas, 0, 0, 180, E.H, 0, 0, 180, E.H); g.clearRect(0, 0, 180, E.H); E.under = function (x, X, Y, s) { if (old) old(x, X, Y, s); x.imageSmoothingEnabled = false; x.drawImage(hud, 0, 0, 180, E.H, X, Y, 180 * s, E.H * s); x.save(); x.beginPath(); x.rect(X, Y, 180 * s, E.H * s); x.clip(); sheet(x, X, Y, s, q); x.restore(); };
  };
  function sheet(g, OX, OY, z, q) {
    var y, c, a, u, v, t = q.t - q.rip, HH = R.Engine.H, w, X0, dx, dy, ro, s, yy, f, B5 = hex[H7.bone[5]], B4 = hex[H7.bone[4]];
    function box(col, x, y, w, h) { g.fillStyle = col; g.fillRect(OX + M.round(x * z), OY + M.round(y * z), M.max(1, M.ceil(w * z)), M.ceil(h * z)); }
    function strip(x0, x1, y, h, X, Y) { if (x1 > x0) g.drawImage(q.c, x0 * 2, y * 2, (x1 - x0) * 2, h * 2, OX + M.round(X * z), OY + M.round(Y * z), M.ceil((x1 - x0) * z), M.ceil((h + 0.6) * z)); }
    u = clamp(t / 0.3, 0, 1); a = clamp((t - 0.26) / 1.45, 0, 1); if (a >= 1) return;
    if (u < 1) {      // the rip runs up and down from your fist
      strip(0, 180, 0, HH, 0, 0); for (y = M.max(0, q.y - u * HH) | 0; y < M.min(HH, q.y + u * HH); y++) { w = 2 + 10 * u * (1 - M.abs(y - q.y) / HH) * (0.6 + 0.5 * h1(y / 4 | 0, 8, 1)); X0 = cut(q, y); box(hex[1], X0 - w / 2, y, w, 1); box(B5, X0 - w / 2 - 2, y, 2 + h1(y, 1, 9) * 2, 1); box(B4, X0 + w / 2, y, 2, 1); } return;
    }
    for (s = 0; s < 2; s++) {      // two hanging cloths, let go. The left one slides off first
      v = clamp(a * 1.25 - s * 0.16, 0, 1); dy = v * v * (HH + 70); ro = v * (s ? 0.24 : -0.24);
      for (y = 0; y < HH; y += 2) {
        yy = y + dy * (0.72 + 0.28 * y / HH) + M.sin(y * 0.02 + 1) * 8 * v; if (yy > HH) break; c = clamp(cut(q, y), 0, 180); f = M.sin(y * 0.045 - q.t * 9 + s * 2); dx = (s ? 1 : -1) * (5 + 34 * v) + ro * (HH - y) * 0.5 + f * 10 * M.min(1, v * 3);
        if (s) { strip(c, 180, y, 2, c + dx, yy); box(B5, c + dx - 2 - h1(y, 4, 4) * 2, yy, 3, 2.4); } else { strip(0, c, y, 2, dx, yy); box(B4, c + dx - 1, yy, 3 + h1(y, 4, 5) * 2, 2.4); }
        if (f > 0.35) { g.globalAlpha = 0.45 * M.min(1, v * 4) * (f - 0.35) / 0.65; box(hex[1], s ? c + dx : dx, yy, s ? 180 - c : c, 2.4); g.globalAlpha = 1; } else if (f < -0.6) { g.globalAlpha = 0.16 * M.min(1, v * 4); box(B5, s ? c + dx : dx, yy, s ? 180 - c : c, 2.4); g.globalAlpha = 1; }      // the light and the dark of a fold
      }
    }
  }

  // ------------------------------------------------------------------ what was there all the time: the hall, as large as it is, and you, hitting air
  function wide(q) {
    return function (g, h) {
      var I = T.ink, m = I ? I.m : [0, 1, 2, 3, 4, 5, 6], fy = M.round(h * 0.6), i, j, w, s, x, y; rect(g, m[1], 0, 0, 180, h);
      if (I) for (j = 0; j < 5; j++) for (i = -1; i < 3; i++) { w = I.q.wall[0].get(I.hue); g.drawImage(w, 38, 80, 77, 246, 6 + i * 60 + (j % 2) * 0, fy - (j + 1) * 106, 34, 106); g.drawImage(w, 160, 80, 40, 246, 40 + i * 60, fy - (j + 1) * 106, 26, 106); }
      for (y = 0; y < fy; y++) { w = 7 + 3 * h1(y / 9 | 0, 2, 2) * 0.5; rect(g, m[y % 23 < 2 ? 4 : 6], 97 - w / 2, y, w, 1); if (y % 3) rect(g, m[4], 97 - w / 2 - 2, y, 2, 1); }
      [[-6, 26], [168, 24], [28, 13], [142, 13]].forEach(function (a, i) { for (y = 0; y < fy; y += 3) rect(g, m[i < 2 ? 0 : 1], a[0] + h1(y, i, 1) * 1.5, y, a[1], 3); rect(g, m[i < 2 ? 1 : 2], a[0] + (a[0] < 90 ? a[1] - 2 : 0), 0, 2, fy); });
      rect(g, m[1], 0, fy, 180, h - fy); for (y = 0; y < h - fy; y++) { w = 8 + y * 0.55; rect(g, m[y % 4 ? 3 : 2], 97 - w + h1(y, 1, 1) * 5 - y * 0.12, fy + y, w * 2, 1); if (h1(y, 6, 1) > 0.5) rect(g, m[4], 97 - w * 0.5, fy + y, w * h1(y, 7, 1), 1); } [3, 9, 19, 35, 60, 98].forEach(function (a) { rect(g, m[0], 0, fy + a, 180, 1); });
      function body(a, x, y, z) { s = T.shot(a, q.clock); g.drawImage(s.c, 0, 0, 130, 96, M.round(x - 65 * z), M.round(y - 78 * z), M.round(130 * z), M.round(96 * z)); }
      y = fy + 24; q.six.forEach(function (a, i) { x = 90 + [-74, -56, -40, 44, 60, 76][i % 6]; g.globalAlpha = 0.5; body(a, x, fy + 6 + (i % 2) * 2, 0.5); g.globalAlpha = 1; });
      rect(g, m[0], q.x - 11, y, 22, 2); rect(g, m[0], q.x + q.d * -56 - 11, y + 1, 18, 2); body(q.V, q.x - q.d * 56, y + 2, 1); body(q.P, q.x, y + 1, 1); return true;
    };
  }
  T.tear = function* (sc, X) {
    var S = X.S, k = X.k, P = X.P, V = X.V, E = R.Engine, F = sc.F, d = X.dir(), q, i, a, c, W; T.set(sc, X); X.flat(P); X.flat(V);
    // the hit of the whole evening; and then no sound at all
    V.white = 60; k.pose(P, 'lt_both', 2); k.pose(V, 'lt_kneeled', 0); sfx('final_blow', 0.9, 1); sfx('h_face', 0.8, 1); sfx('h_slam', 0.8, 1); T.buzz([70]); T.scraps(S, V.x, -24, 16, d); k.shake(8); k.kick(d * 9, 5); k.punch(0.3); k.hold(0.1); if (E.real - sc.flash > 0.4) { sc.flash = E.real; k.impact(1, 1, 23, 18); } yield 0.05; k.halt(V); yield 0.02; X.music(null); sfx('h_hush', 1, 1); try { R.Audio.sfx('h_hush', { sec: 0.55 }); } catch (e) { /* silent */ }
    yield 0.6; c = E.snapshot(2); q = sc.tear = { c: c, t: 0, rip: 0.02, x: clamp(S.st.screenX(V) - d * 4, 50, 130), y: M.round(sc.stage.floor - 46) };
    // under the sheet everything is as it was
    W = { d: d, x: 90 + d * 24, clock: 1, six: [], P: k.actor('ash7', 0, d < 0), V: k.actor('r1', 0, d < 0) }; for (i = 0; i < T.left(); i++) { a = k.actor('r1', 0, i > 2); k.pose(a, i % 2 ? 'offer' : 'dw_hand', 2); T.pale(a, 1); W.six.push(a); }
    k.play(W.V, 'stand'); k.pose(W.V, 'stand', 0); k.play(W.P, 'lt_hook', 0.42); S.st.wild = wide(W); sc.view = { p: F.p, r: 1 }; sc.lag.r = 1; sc.sign = null; T.noBlades(); R.Art.bareYou7 = true;
    try {
      sfx('stg_tear', 0.8, 1); sfx('screen_cut', 0.8, 0.5); T.buzz([12, 20, 12, 20, 40]); k.play(W.P, 'lt_hook', 0.5); k.pose(W.P, 'lt_hook', 0); yield 0.3; sfx('curtain', 0.6, 0.9); T.scraps(S, V.x, -30, 10, d); yield 0.65;
      for (i = 0; i < 4; i++) { k.play(W.P, i % 2 ? 'lt_cross' : 'lt_hook', 0.4 + 0.06 * i); for (a = 0; a < 0.5 + 0.09 * i; a += 1 / 60) { k.step(W.P, 1 / 60); k.step(W.V, 1 / 60); W.clock += 1 / 60; yield 1 / 60; } sfx('whoosh_f', 0.85 - 0.08 * i, 0.55 - 0.1 * i); }
      k.play(W.P, 'lookhands7', 0.5); for (a = 0; a < 0.9; a += 1 / 60) { k.step(W.P, 1 / 60); W.clock += 1 / 60; yield 1 / 60; } if (!sc.told.tear) { sc.told.tear = 1; X.say('THE FLOOR IS WHOLE. YOU HIT NOTHING', 2.2); } yield 1.1; sc.view = { p: F.p, r: F.r }; yield 1.3;
    } finally { S.st.wild = null; sc.tear = null; }
    // his foot
    V.who = 'r1'; S.o.web.length = 0; S.o.lit = 0; X.flat(P); X.flat(V); P.x = P.px = 180 + d * 14; P.flip = d < 0; k.play(P, 'lookhands7', 0.1); k.pose(P, 'lookhands7', 3); V.x = V.px = P.x - d * 52; V.flip = d < 0; k.play(V, 'heave', 9); k.pose(V, 'heave', 0); X.look(1.45, 180 - d * 12, 40); S.st.cam.foc = 180 - d * 12; yield 0.12; T.foot(S, V.x + d * 8, 1.4, true); k.hold(0.12); X.music('liar', 0.85); yield 0.3;
    P.flip = d > 0; k.play(P, 'crouchland', 0.24); sfx('draw', 1, 0.8); yield 0.1; R.Art.bareYou7 = false; k.play(V, 'rk_watch'); X.still(); yield 0.26; F.row = 2; F.wait = 0.2; sc.great = false; return 'tear';
  };

  // ------------------------------------------------------------------ the end of it
  var KEYS = [['break', 'BREAK HIM', 'S'], ['letup', 'LET HIM UP', 'G'], ['betray', 'BETRAY', 'F']];
  function boxes() { var L = R.Watch.ui.layout(); return KEYS.map(function (q, i) { return { k: q[0], s: q[1], x: 2 + i * 59, y: L.cards, w: 58, h: L.cardH }; }); }
  T.choices = function (g, sc) { var L = R.Watch.ui.layout(); S7.slab(g, L.y, R.Engine.H - L.y, true); boxes().forEach(function (b, i) { S7.paper(g, b.x, b.y, b.w, b.h, 51 + i, { kind: 0 }); var w = b.s.split(' '); w.forEach(function (s, j) { R.Watch.ui.T(g, s, b.x + 29, b.y + b.h / 2 - 4 + (j - (w.length - 1) / 2) * 11, S7.INK, 'center'); }); }); };
  T.pick = function (x, y) { return R.Watch.ui.hit(x, y, boxes()); };
  T.kneel = function* (sc, X) {
    var S = X.S, k = X.k, P = X.P, V = X.V, F = sc.F, d, got = null, t; T.set(sc, X); d = X.dir(); X.music(null); X.flat(P); X.flat(V); X.face(); sc.view = { p: F.p, r: 0 }; V.who = 'r1b'; R.Art.bareYou7 = true; k.play(V, 'lt_knees', 0.3); T.foot(S, V.x, 0.6, true); sfx('kneel', 0.8, 0.9); yield 0.5; k.play(P, 'walk'); k.go(P, V.x - d * 27, 0.6, k.eIO); X.look(1.8, V.x - d * 12, 4); yield 0.7; k.play(P, 'idle', 0);
    X.say('HE IS THERE. HE WEIGHS SOMETHING', 9); T.lean = 0; for (t = 0; t < 0.8; t += 1 / 60) { T.lean = ease(t / 0.8); yield 1 / 60; } sc.choose = function (q) { got = q; }; X.music('nave', 0.4); yield function () { return !!got; }; sc.choose = null; sc.hud = false; sc.line = null;
    if (got === 'break') { X.music(null); try { yield* R.Brutal.run(S.st, { n: 14, by: 'p', slow: true }); } finally { S.st.wild = null; } k.play(P, 'idle', 0); k.play(V, 'slam', 0.1); yield 0.8; }
    else {
      k.play(P, 'offer', 0.5); yield 0.45; T.foot(S, P.x + d * 8, 1, got === 'letup'); if (got === 'betray') T.scraps(S, P.x + d * 8, -2, 4, d); yield 0.75; k.play(V, 'offer', 0.5); V.y = 0; k.go(V, P.x + d * 32, 0.5, k.eIO); yield 0.6; sfx('h_grip', 0.8, 0.8);
      if (got === 'letup') { k.play(V, 'stand', 0.5); k.play(P, 'stand', 0.5); T.foot(S, V.x, 0.7, true); yield 0.7; while (T.left()) { T.fall(); yield 0.28; } yield 1; }
      else { T.drop(S, P, 1); P.hidden = true; k.play(V, 'stagger', 0.5); yield 1; k.play(V, 'offer', 0.3); yield 0.7; V.map7 = null; for (t = 1; t < 5; t++) { T.pale(V, t / 4); sfx('cloth', 1 - t * 0.08, 0.5); yield 0.28; } T.more(S); sfx('curtain', 0.5, 0.7); yield 1.4; }
    }
    X.say({ break: 'HE DOES NOT ASK WHY', letup: 'YOUR FOOT BROKE THE FLOOR', betray: 'ONE MORE HOLDS OUT HIS HAND' }[got], 9); yield 2.2; sc.o.done({ won: true, F: F, deed: got });
  };

  T.jump = function* (sc, X) {
    var F = sc.F, a = sc.o.at; X.V.x = X.V.px = 208; X.P.x = X.P.px = 152; yield 0.3; F.n = 5; F.r = 18; F.great = 1; X.health(); T.set(sc, X);
    if (a === 'great') F.saw = yield* T.great(sc, X); else if (a === 'tear') { X.V.who = 'r1b'; R.Art.bareYou7 = true; X.P.x = X.V.x - 26; yield 0.2; X.k.cut(X.P, 'lt_both', 0.12); yield 0.12; F.saw = yield* T.tear(sc, X); } else if (a === 'seen') F.saw = yield* T.seen(sc, X); else if (a === 'kneel') { F.r = 0; F.over = 'p'; }
    if (a === 'great' && sc.o.only) { yield 0.8; sc.gone = true; sc.o.done({ won: true, F: F, only: true }); }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
