// SHOW ME MY RIVAL - what happens on the Page (place 12, src/art/place7_12.js): the exchanges of two who are drawn on a sheet of squared paper.
// Whatever is drawn here holds, and whatever is rubbed out is gone. The pencil is as tall as the picture; nobody sees who holds it.
//   R.Art.page12 (PG) is the pencil's work over the bodies: PG.blank rubbed patches, PG.lines strokes, PG.fill coloured shapes, PG.pen the pencil, PG.slit a cut through the sheet.
//   Its units are the world's, with y upwards from the floor. Every scene takes its own lines away again. A scene looks the same whoever wins it, up to its last second. A tap ends it.
(function (R) {
  'use strict';
  var add = R.Scenes7.add, PG = R.Art.page12 || { under: [], blank: [], lines: [], fill: [], pen: null, slit: null, clear: function () { }, work: function () { } }, PI = Math.PI, st = null, INK = R.Pal.R7.night[4], RED = R.Pal.R7.cloth[3], RED2 = R.Pal.R7.cloth[2];
  function on() { st = R.Page7; PG.clear(); return st.kit; }
  function sgn(v) { return v < 0 ? -1 : 1; }
  function ease(u) { return u * u * (3 - 2 * u); }
  function jag(i) { return ((i * 7919) % 11 + 11) % 11 / 11; }
  function tall(B) { return B === st.r ? 62 : 46; }
  // the pencil draws a line through the points, dt seconds in all; the line stays in PG.lines
  function* draw(pts, dt, w, c) {
    var L = { q: [pts[0], pts[1]], w: w || 2, c: c }, n = pts.length / 2 - 1, len = [], all = 0, i, t = 0, at = 0, u, f; PG.lines.push(L); PG.work(); for (i = 0; i < n; i++) { len[i] = Math.hypot(pts[i * 2 + 2] - pts[i * 2], pts[i * 2 + 3] - pts[i * 2 + 1]) || 1; all += len[i]; }
    while (t < dt) { yield 0.016; t += 0.016; u = Math.min(1, t / dt) * all; L.q = [pts[0], pts[1]]; for (i = 0; i < n && u > 0; i++) { f = Math.min(1, u / len[i]); L.q.push(pts[i * 2] + (pts[i * 2 + 2] - pts[i * 2]) * f, pts[i * 2 + 1] + (pts[i * 2 + 3] - pts[i * 2 + 1]) * f); u -= len[i]; } at = L.q.length; PG.pen = { x: L.q[at - 2], y: L.q[at - 1], up: false }; }
    return L;
  }
  // a patch of the sheet rubbed white, from y0 up to y1, in strokes to and fro. rub() lets it grow; bare() is the finished patch
  function bare(x, w, y0, y1) { var i, a = [], h = 7; for (i = 0; y0 + i * h < y1; i++) a.push({ x: Math.round(x - w / 2 + jag(i) * 7 - 3), w: Math.round(w + jag(i + 5) * 8 - 4), y0: y0 + i * h, y1: Math.min(y1, y0 + (i + 1) * h) }); return a; }
  function* rub(x, w, y0, y1, dt, then, on) {
    var a = bare(x, w, y0, y1), n = a.length, t = 0, i = 0, k = st.kit, s; PG.work();
    while (t < dt) { yield 0.016; t += 0.016; while (i < n && i < t / dt * n) { s = a[i]; (on || PG.blank).push(s); if (i % 2 === 0) { k.sfx('step', 1.3, 0.3); k.spark(s.x + (i & 2 ? s.w : 0), -s.y0 - 4, 2, -PI / 2, 2, 60); } if (then) then(s.y1); i++; } s = a[Math.max(0, i - 1)]; PG.pen = { x: x + Math.sin(t * 46) * w * 0.4, y: s.y0 + 3, up: true }; }
    return a;
  }
  // the patch closes again from the floor up: what stands behind it is drawn anew
  function* fillIn(a, dt) { var n = a.length, t = 0, i = 0, p; PG.work(); while (t < dt) { yield 0.016; t += 0.016; while (i < n && i < t / dt * n) { p = PG.blank.indexOf(a[i]); if (p >= 0) PG.blank.splice(p, 1); PG.pen = { x: a[i].x + (i & 1 ? a[i].w : 0), y: a[i].y1, up: false }; i++; } } }
  // the outline that is left of somebody: a head, a cloak, a blade
  function shape(x, f, big) { var h = big ? 62 : 44, r = big ? 9 : 7, q = [], i; for (i = 0; i <= 10; i++) q.push(x + Math.cos(i * PI / 5) * r, h - r + Math.sin(i * PI / 5) * r); return [{ q: q, w: 1, c: INK }, { q: [x - 3, h - r * 2, x - 13, 3, x + 13, 3, x + 3, h - r * 2], w: 1, c: INK }, { q: [x + f * 7, h * 0.5, x + f * 34, h * 0.28], w: 2, c: INK }]; }
  function put(L) { L.forEach(function (l) { PG.lines.push(l); }); return L; }
  function take(L) { [].concat(L).forEach(function (l) { var i = PG.lines.indexOf(l); if (i >= 0) PG.lines.splice(i, 1); }); }
  function lift() { if (PG.pen) PG.pen.off = true; }                 // it goes up and away by itself
  function bye() { PG.clear(); }

  // ---------------------------------------------------------------- Strike over Feint: three cuts that draw a shape round him. Then the shape is coloured in
  add({ id: 'page_shape', cell: 'S', acts: 'c', who: 'x', len: 3.6, tags: ['blow:S'], end: false, fn: function* (c, A, L, d) {
    var k = on(), cam = k.cam, x, T, i, sh; cam.zf = 1; cam.hold = 90; k.go(A, 90 - d * 46, 0.22, k.eIO); k.go(L, 90 + d * 26, 0.22, k.eIO); k.play(A, 'tell_S', 0.16, 0, 3); k.play(L, 'tell_F', 0.16, 0, 3); yield 0.3; x = L.x;
    T = [[x - 34, 8, x + 34, 14], [x + 36, 4, x + 2, 92], [x - 2, 94, x - 36, 2]];
    for (i = c.brief ? 2 : 0; i < 3; i++) {      // he slips away from every cut, and every cut stays where it was made
      k.cut(A, i & 1 ? 'slash2' : 'slash1', 0.1); A.trail = 0.3; k.dashTo(A, x + (i & 1 ? 40 : -40), 0.14); k.sfx('whoosh_f', 1 + i * 0.1); k.play(L, i & 1 ? 'air' : 'leap', 0.1); k.hop(L, x + (i & 1 ? 4 : -4), 20 + i * 4, 0.3); PG.lines.push({ q: T[i], w: 3, c: INK }); PG.work(); k.shake(1); yield 0.3; k.face(A); yield 0.08;
    }
    if (c.brief) { PG.lines.push({ q: T[0], w: 3, c: INK }, { q: T[1], w: 3, c: INK }); }
    k.play(L, 'stagger', 0.3); cam.zf = 1.2; k.sfx('tick', 0.6); yield 0.3;      // it is closed. He is in it
    k.dashTo(A, x - d * 44, 0.12); k.face(A); k.cut(A, 'tell_S', 0.1, 1, 3); yield 0.16; k.cut(A, 'strike', 0.08); k.go(A, x - d * 26, 0.08, k.eIn); yield 0.07; sh = { q: [x - 34, 6, x + 34, 10, x, 94], c: RED, d: RED2 }; PG.fill.push(sh); L.white = 20; k.sfx('hit', 0.6); yield 0.16; cam.zf = 1; bye(); c.pow = Math.max(c.pow, 1.1); k.blow(c, 'launch', 60, 24, d); yield* k.settle(c, 0.5);
  } });
  add({ id: 'page_line', cell: 'S', acts: 'c', who: 'x', len: 2.2, tags: [], fn: function* (c, A, L, d) {      // the pencil has begun a line, and you finish it, through him
    var k = on(), cam = k.cam, l, x; cam.zf = 1; cam.hold = 90; k.go(A, 90 - d * 56, 0.2, k.eIO); k.go(L, 90 + d * 26, 0.2, k.eIO); k.play(A, 'tell_S', 0.16, 0, 3); k.play(L, 'tell_F', 0.16, 0, 3); yield 0.2; x = L.x;
    l = yield* draw([90 - d * 80, 6, 90 - d * 44, 30, x - d * 30, 30], 0.3, 2, INK); lift(); k.play(L, 'dash', 0.1); k.go(L, x - d * 6, 0.12); k.cut(A, 'dash', 0.1); A.trail = 0.6; k.go(A, x + d * 40, 0.16, k.eIn); l.q = [90 - d * 80, 6, 90 - d * 44, 30, x + d * 70, 30]; l.w = 3; l.c = RED; yield 0.14; k.play(A, 'skid', 0.2); A.skid = 0.4; yield 0.1; take(l); bye(); k.blow(c, 'skid', 40, 0, d); yield* k.settle(c, 0.4);
  } });

  // ---------------------------------------------------------------- Guard over Strike: a frame is drawn round you, and in it you are a picture. He hacks at it. You push it over, on him
  add({ id: 'page_frame', cell: 'G', acts: 'c', who: 'x', len: 3.7, tags: ['blow:G'], end: false, fn: function* (c, A, L, d) {
    var k = on(), cam = k.cam, x, F, i, u, n = c.brief ? 1 : 3, C = ['strike', 'slash2', 'strike'], w = 21, h = 74; cam.zf = 1; cam.hold = 90; k.go(A, 90 - d * 30, 0.2, k.eIO); k.go(L, 90 + d * 40, 0.2, k.eIO); k.play(A, 'guard', 0.16, 0, 1); k.play(L, 'tell_S', 0.16, 0, 3); yield 0.2; x = 90 - d * 30;
    F = yield* draw([x - d * w, 0, x - d * w, h, x + d * w, h, x + d * w, 0], c.brief ? 0.16 : 0.36, 4, INK); lift(); A.x = x;
    for (i = 0; i < n; i++) { k.cut(L, C[i], 0.12); L.trail = 0.16; k.go(L, x + d * (w + 24), 0.12, k.eIn); yield 0.12; k.shake(2 + i); k.sfx('clank', 0.9 + i * 0.2); k.spark(x + d * w, -30 - i * 8, 8, 0, 3, 160); F.q = [x - d * w, 0, x - d * (w + i), h, x + d * (w - 2 - i), h - i, x + d * w, 0]; yield 0.1; if (i < n - 1) { k.go(L, L.x + d * 14, 0.12); k.play(L, 'tell_S', 0.12, 1, 3); yield 0.18; } }
    k.play(L, 'tell_S', 0.3, 0, 3); k.go(L, x + d * (w + 34), 0.16); yield 0.24; k.cut(L, 'slam', 0.12); k.go(L, x + d * (w + 24), 0.12, k.eIn); yield 0.05; k.cut(A, 'pommel', 0.1); yield 0.07;
    for (u = 0; u < 1; u += 0.13) { i = u * u * 1.35; var cs = Math.cos(i), sn = Math.sin(i), px = x + d * w, P = function (a, b) { return [px + d * (a * cs + b * sn), Math.max(0, b * cs - a * sn)]; }; F.q = [].concat(P(-2 * w, 0), P(-2 * w, h), P(0, h), P(0, 0), P(-2 * w, 0)); yield 0.016; }      // it falls the way he stands
    k.kick(0, 8, 0); k.shake(5); k.puff(x + d * 60, 0, true); k.puff(x + d * 30, 0, true); k.sfx('clank', 0.4); c.pow = Math.max(c.pow, 1); k.blow(c, 'slam', 52, 14, d); yield 0.1; bye(); yield* k.settle(c, 0.5);
  } });
  add({ id: 'page_wall', cell: 'G', acts: 'c', who: 'x', len: 2.1, tags: [], fn: function* (c, A, L, d) {      // one line between you, drawn just in time
    var k = on(), cam = k.cam, w; cam.zf = 1; cam.hold = 90; k.go(A, 90 - d * 24, 0.18, k.eIO); k.go(L, 90 + d * 64, 0.18, k.eIO); k.play(A, 'guard', 0.14, 0, 1); k.play(L, 'tell_S', 0.16, 0, 3); yield 0.26; k.cut(L, 'dash', 0.16); L.trail = 0.4; k.go(L, 90 + d * 26, 0.2, k.eIn); w = yield* draw([90 + d * 2, 0, 90 + d * 2, 80], 0.16, 4, INK); lift();
    k.play(L, 'stagger', 0.3); L.white = 8; k.shake(4); k.sfx('clank', 0.6); w.q = [90 + d * 2, 0, 90 - d * 1, 40, 90 + d * 2, 80]; k.spark(90, -36, 12, 0, 4, 200); yield 0.16; w.q = [90 + d * 2, 0, 90 + d * 2, 80]; yield 0.1; k.cut(A, 'thrust', 0.08); k.go(A, 90 - d * 12, 0.08); yield 0.07; bye(); k.blow(c, 'skid', 62, 0, d); yield* k.settle(c, 0.4);
  } });

  // ---------------------------------------------------------------- Feint over Guard: you are rubbed out. What he guards himself against is an outline
  add({ id: 'page_rubbed', cell: 'F', acts: 'c', who: 'x', len: 3.6, tags: ['blow:F'], end: false, fn: function* (c, A, L, d) {
    var k = on(), cam = k.cam, x, O, a, b, big = A === st.r, n = tall(A) + 8; cam.zf = 1; cam.hold = 90; k.go(A, 90 - d * 34, 0.2, k.eIO); k.go(L, 90 + d * 12, 0.2, k.eIO); k.play(A, 'tell_F', 0.16, 0, 3); k.play(L, 'guard', 0.16, 0, 1); yield 0.24; x = A.x;
    a = yield* rub(x, 42, 0, n, c.brief ? 0.22 : 0.5); A.hidden = true; lift(); O = put(shape(x, d, big)); yield 0.16;
    k.play(L, 'thrust', 0.12); k.go(L, x + d * 24, 0.12, k.eIn); yield 0.14; O[1].q = O[1].q.map(function (v, i) { return i & 1 ? v : v - d * 3; }); k.sfx('tick', 1); k.spark(x, -26, 5, PI, 3, 90); yield 0.24; k.play(L, 'guard', 0.12, 0, 1);      // paper
    b = bare(Math.max(16, Math.min(164, L.x + d * 27)) + d * 6, 30, 0, n); b.forEach(function (s) { PG.blank.push(s); }); A.x = A.px = Math.max(14, Math.min(166, L.x + d * 27)); A.y = 0; A.flip = d > 0; A.hidden = false; k.play(A, 'tell_F', 0.1, 1, 3); yield* fillIn(b, c.brief ? 0.16 : 0.32); lift();      // drawn again, behind him
    take(O); a.forEach(function (s) { var i = PG.blank.indexOf(s); if (i >= 0) PG.blank.splice(i, 1); }); k.cut(A, 'thrust', 0.08); yield 0.07; bye(); k.line(A.x, -28, L.x - d * 60, -28, 3, 0.2); c.pow = Math.max(c.pow, 1); k.blow(c, 'launch', 50, 18, -d); yield* k.settle(c, 0.5);
  } });
  add({ id: 'page_flat', cell: 'F', acts: 'c', who: 'x', len: 2.2, tags: [], fn: function* (c, A, L, d) {      // you are only a line, and a line goes under a guard
    var k = on(), cam = k.cam, x, y, l; cam.zf = 1; cam.hold = 90; k.go(A, 90 - d * 40, 0.18, k.eIO); k.go(L, 90 + d * 8, 0.18, k.eIO); k.play(A, 'tell_F', 0.14, 0, 3); k.play(L, 'guard', 0.14, 0, 1); yield 0.24; x = A.x; y = L.x + d * 27;
    A.hidden = true; k.puff(x, 0); k.sfx('whoosh_f', 1.2); l = yield* draw([x, 30, x + d * 6, 2, L.x, 1, y - d * 4, 2, y, 34], 0.34, 2, INK); PG.pen = null; A.x = A.px = y; A.flip = d > 0; A.hidden = false; k.cut(A, 'slash2', 0.07); take(l); yield 0.06; bye(); k.lune(A, 0, 34, 1); k.blow(c, 'skid', 46, 0, -d); yield* k.settle(c, 0.4);
  } });

  // ---------------------------------------------------------------- nobody wins
  add({ id: 'page_slit', cell: 'SS', acts: 'c', who: 'x', len: 3, tags: [], fn: function* (c) {      // two cuts in one place, and the sheet is through
    var k = on(), cam = k.cam, P = st.p, V = st.r, d = sgn(V.x - P.x), u; c.d = d; cam.zf = 1; cam.hold = 90; k.go(P, 90 - d * 50, 0.2, k.eIO); k.go(V, 90 + d * 50, 0.2, k.eIO); k.play(P, 'tell_S', 0.14, 0, 3); k.play(V, 'tell_S', 0.14, 0, 3); yield 0.3; yield* k.meet(c, 0.14); k.tink(c, 22, 1.8); k.play(P, 'lock'); k.play(V, 'lock'); yield 0.3;
    k.shake(5); k.sfx('whoosh_f', 0.4); k.fire(c); PG.slit = { x: 90, w: 2 }; PG.work(); k.play(P, 'launch', 0.3); k.play(V, 'launch', 0.3); k.hop(P, 90 - d * 56, 20, 0.34); k.hop(V, 90 + d * 56, 20, 0.34); P.land = V.land = 'land'; for (u = 0; u < 0.34; u += 0.016) { PG.slit.w = 2 + Math.round(ease(u / 0.34) * 16); yield 0.016; }
    if (!c.brief) { k.play(P, 'idle'); k.play(V, 'idle'); yield 0.5; }      // there is nothing behind it. Both have a look
    for (u = 0; u < 0.24; u += 0.016) { PG.slit.w = 18 - Math.round(ease(u / 0.24) * 17); yield 0.016; } bye(); k.sfx('tick', 0.7); k.shake(2); yield 0.16;
  } });
  add({ id: 'page_between', cell: 'GG', acts: 'c', who: 'x', len: 2.9, tags: [], fn: function* (c) {      // each waits for the other, so the pencil puts a wall between them, and both lean on it
    var k = on(), cam = k.cam, P = st.p, V = st.r, d = sgn(V.x - P.x), w, i, m; cam.zf = 1; cam.hold = 90; k.play(P, 'guard', 0.2, 0, 1); k.play(V, 'guard', 0.2, 0, 1); k.go(P, 90 - d * 34, 0.24, k.eIO); k.go(V, 90 + d * 34, 0.24, k.eIO); yield 0.26; w = yield* draw([90, 0, 90, 90], 0.24, 4, INK); lift();
    k.play(P, 'lock', 0.12); k.play(V, 'lock', 0.12); k.go(P, 90 - d * 17, 0.14); k.go(V, 90 + d * 17, 0.14); yield 0.16; k.sfx('clank', 0.7); k.shake(2);
    for (i = 0; i < (c.brief ? 1 : 3); i++) { m = (i & 1 ? -1 : 1) * (4 + i * 2); w.q = [90, 0, 90 + m, 45, 90, 90]; k.go(P, 90 + m - d * 17, 0.12); k.go(V, 90 + m + d * 17, 0.12); k.sfx('step', 0.8); yield 0.24; }
    k.fire(c); k.sfx('clash_g', 1); take(w); k.spark(90, -20, 8, 0, 6, 160); k.spark(90, -60, 8, PI, 6, 160); k.shake(4); bye(); k.play(P, 'stagger', 0.3); k.play(V, 'stagger', 0.3); k.skidBack(P, -d, 34, 0.34); k.skidBack(V, d, 34, 0.34); yield 0.4;      // it breaks like the lead of a pencil
  } });
  add({ id: 'page_empty', cell: 'FF', acts: 'c', who: 'x', len: 3, tags: [], fn: function* (c) {      // both are gone, and so is everything else. Then the two are drawn again, each in the other's place
    var k = on(), cam = k.cam, P = st.p, V = st.r, d = sgn(V.x - P.x), all, n = c.brief ? 0.3 : 0.6, O, x = 90 - d * 44, y = 90 + d * 44; cam.zf = 1; cam.hold = 90; k.play(P, 'tell_F', 0.14, 0, 3); k.play(V, 'tell_F', 0.14, 0, 3); yield 0.2;
    all = yield* rub(90, 260, -40, 200, n, function (v) { if (v > 60) P.hidden = V.hidden = true; }); PG.pen = null; yield 0.14; O = put(shape(y, -d, false)); PG.pen = { x: y, y: 40, up: false }; k.sfx('tick', 1.2); yield 0.2; O = O.concat(put(shape(x, d, true))); PG.pen = { x: x, y: 58, up: false }; k.sfx('tick', 1); yield 0.24;
    P.x = P.px = y; V.x = V.px = x; P.flip = d > 0; V.flip = d < 0; P.hidden = V.hidden = false; k.play(P, 'idle'); k.play(V, 'idle'); take(O); k.fire(c); yield* fillIn(all, 0.34); bye(); k.shake(2); yield 0.2;
  } });

  // ================================================================ the held moment: your move is finished, all three strokes of it, and the pencil waits over it.
  // Held12 ends there, and the player says what becomes of them (_pick7.js). Done12(all): all of it is used, and the three strokes go through him; or one goes through him, and the
  // other two close a wound of yours. The exchange is played after this
  R.Held12 = function* (stage, pm) {
    st = stage; var k = st.kit, cam = k.cam, P = st.p, V = st.r, d = sgn(V.x - P.x), i, x; PG.clear(); k.reset(); cam.zf = 1; cam.hold = 90; cam.fast = 5; k.face(P); k.face(V);
    k.go(P, 90 - d * 24, 0.18, k.eIO); k.go(V, 90 + d * 26, 0.18, k.eIO); k.play(P, 'tell_' + pm, 0.16, 0, 3); k.play(V, 'stagger', 0.2, 0, 2); yield 0.2; x = 90 + d * 26;
    for (i = 0; i < 3; i++) { yield* draw([x - d * 30, 66 - i * 18, x + d * 26, 46 - i * 18], 0.1, 2, INK); k.sfx('tick', 1 + i * 0.15); }
    PG.pen = { x: x + d * 30, y: 40, up: false, hover: true };
  };
  R.Done12 = function* (stage, all) {
    st = stage; var k = st.kit, cam = k.cam, i; if (PG.pen) PG.pen.hover = false;
    var P = st.p, V = st.r, d = sgn(V.x - P.x), u, l, q = PG.lines.map(function (o) { return o.q.slice(); });
    if (all) { for (i = 0; i < PG.lines.length; i++) { PG.lines[i].w = 4; PG.lines[i].c = RED; k.sfx('whoosh_f', 1 + i * 0.12); k.shake(2 + i); yield 0.07; } if (PG.pen) PG.pen.up = true; yield 0.08; }
    else {                                     // the first of them cuts. The other two come over to you, and close what is open
      if (PG.lines[0]) { PG.lines[0].w = 4; PG.lines[0].c = RED; } k.sfx('whoosh_f', 1); lift();
      for (u = 0; u < 1; u += 0.07) { for (i = 1; i < q.length; i++) { l = [P.x - d * 9, 30 - i * 8, P.x + d * 9, 25 - i * 8]; PG.lines[i].q = q[i].map(function (v, j) { return v + ((l[j] === undefined ? l[j - 2] : l[j]) - v) * ease(u); }); } yield 0.016; }
      P.white = 14; k.ring(P.x, -24, 34, 1, 0.3, 28, 3); k.sfx('mind', 1.3); k.spark(P.x, -22, 8, -PI / 2, 5, 70); PG.lines.length = 1; yield 0.16;
    }
    bye(); cam.hold = null; cam.zf = 0;
  };

  // ================================================================ the killing blow: the pencil is turned round. The smile goes last
  R.Kill12 = function* (stage) {
    st = stage; var k = st.kit, cam = k.cam, P = st.p, V = st.r, d = sgn(V.x - P.x), x = 90 + d * 34, a, s, i; PG.clear(); k.reset(); st.top = 'p'; cam.zf = 1; cam.hold = 90; cam.fast = 5; k.face(P); k.face(V); k.play(V, 'rise', 0.14); k.go(P, 90 - d * 28, 0.22, k.eIO); k.go(V, x, 0.22, k.eIO); yield 0.24; k.play(V, 'tell_S', 0.2, 0, 3); k.play(P, 'guard', 0.14, 0, 1); yield 0.24;
    PG.pen = { x: x + d * 4, y: 150, up: false }; yield 0.1; PG.pen.up = true; k.sfx('clank', 0.8); k.shake(2); yield 0.24;      // it is turned round, over his head
    k.play(V, 'stagger', 0.4); a = yield* rub(x, 52, 0, 46, 0.62); cam.zf = 1.2; s = { q: [x - 9, 56, x - 5, 51, x + 5, 51, x + 9, 56], w: 2, c: RED }; a = a.concat(yield* rub(x, 48, 46, 84, 0.3)); V.hidden = true; PG.lines.push(s); PG.pen = null; yield 0.44;
    k.impact(2, 1, 1, 1); k.silhouette(6); k.sfx('final_blow'); k.hold(0.16); PG.pen = { x: x, y: 50, up: true }; yield 0.06; take(s); k.shake(4); yield 0.3; PG.pen = null; cam.zf = 1; yield 0.16;
    V.x = V.px = x; k.play(V, 'kneel', 0.2); V.hidden = false; k.face(V); yield* fillIn(a, 0.4); PG.clear(); k.play(P, 'idle', 0.2); k.puff(x, 0); yield 0.24; cam.hold = null; cam.zf = 0; cam.fast = 6;      // and drawn once more, on his knees
  };

  // ================================================================ your death: you were only drawn. From the feet up, and the hand on the sword last. He looks at what is left, and it is nothing
  R.Dies7 = R.Dies7 || {};
  R.Dies7[12] = function* (stage) {
    st = stage; var k = st.kit, cam = k.cam, P = st.p, V = st.r, d = sgn(V.x - P.x), x = 90 - d * 24, s, i; PG.clear(); k.reset(); st.top = 'r'; cam.zf = 1; cam.hold = 90; cam.fast = 5; k.face(P); k.face(V); k.play(P, 'stagger'); k.go(P, x, 0.3, k.eOut); k.go(V, 90 + d * 38, 0.3, k.eIO); yield 0.36; k.play(P, 'kneel', 0.3); k.sfx('step', 0.5); yield 0.4;
    PG.pen = { x: x, y: 130, up: false }; k.sfx('tick', 0.8); yield 0.3; PG.pen.up = true; k.sfx('clank', 0.8); k.shake(2); k.play(V, 'idle'); yield 0.36;
    cam.zf = 1.2; yield* rub(x, 50, 0, 16, 0.5); PG.pen.y = 40; yield 0.24; k.play(P, 'stagger', 0.5); s = { q: [x + d * 6, 22, x + d * 22, 10], w: 2, c: INK }; yield* rub(x, 52, 16, 56, 0.7); P.hidden = true; PG.lines.push(s); PG.pen = null; yield 0.7;      // a line is left: it was the sword
    PG.pen = { x: x + d * 14, y: 16, up: true }; k.sfx('step', 1.3, 0.4); yield 0.12; take(s); k.silhouette(5); k.sfx('final_blow', 1.2, 0.5); k.shake(3); yield 0.3; PG.pen = null; cam.zf = 1; PG.blank.forEach(function (o) { PG.under.push(o); }); PG.blank.length = 0; yield 0.4;      // the bare paper lies behind him now
    k.play(V, 'walk'); k.go(V, x + d * 26, 0.7, k.eIO); yield 0.7; k.play(V, 'idle'); yield 0.6;
  };

  // ================================================================ there, and away
  R.Way12 = {
    into: function* (stage) {                  // a white sheet. A line for the ground, then you, then him; and the summer's day comes in from below
      st = stage; var k = st.kit, cam = k.cam, P = st.p, V = st.r, all = bare(90, 260, -40, 200), O, g; PG.clear(); PG.under.length = 0; all.forEach(function (s) { PG.blank.push(s); }); cam.hold = cam.foc = 90; cam.zf = cam.zt = 1; P.x = P.px = 46; V.x = V.px = 134; P.y = V.y = 0; P.flip = false; V.flip = true; P.hidden = V.hidden = true; k.black(0); yield 0.12;
      g = yield* draw([-4, 0, 184, 0], 0.3, 2, INK); O = put(shape(46, 1, false)); PG.pen = { x: 46, y: 40, up: false }; k.sfx('tick', 1.2); yield 0.24; O = O.concat(put(shape(134, -1, true))); PG.pen = { x: 134, y: 58, up: false }; k.sfx('tick', 1); yield 0.28; P.hidden = V.hidden = false; k.play(P, 'idle'); k.play(V, 'idle'); take(O); take(g); yield* fillIn(all, 0.5); lift(); k.shake(2); yield 0.3; PG.clear();
    },
    out: function* (stage) {                   // the summer's day is rubbed out, and the two of you are left on an empty sheet
      st = stage; var k = st.kit, P = st.p, V = st.r; PG.clear(); k.cam.zf = 1; k.cam.hold = 90; k.play(V, 'rise', 0.16); yield 0.16; yield* rub(90, 260, -40, 200, 0.6, null, PG.under); PG.pen = null; yield 0.3;
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
