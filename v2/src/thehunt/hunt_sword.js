// SHOW ME MY RIVAL 2.0 - the Hunt with swords in hand: the means, and everything HE does to you. What you do to him, the ties and the pulling of the swords: hunt_sword2.js.
//   R.HuntSword.add(cell, id, who, flags, fn)   as R.Classic.add, but for every set that asks for the sword
//   R.HuntSword.addTo(set, rename)              gives a set all of them. rename(m): your own flags (or null: leave this one out). h_road, h_city and h_dark have them already
// fn* (c, A, L, d, S): A wins, L loses, d the way from A to L. Everything a phrase borrows (page, hooks, hidden bodies, the eye) is given back by wrap(), however it ends.
// Meant for a stage without walls, the ground at 0, he about 55 high and you about 40.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, Q = R.Pal.R7, hex = R.Pal.hex, INK = Q.night[0], G1 = Q.steel[0], G2 = Q.stone[4], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var U = R.HuntEnd7.pen, clamp = U.clamp, mix = U.mix, noise = U.noise, box = U.box, bar = U.bar, disc = U.disc, half = U.half;
  var LIST = [], T = R.HuntSword = { list: LIST };

  // ---------------------------------------------------------------- the frame round every phrase
  function clean(S) {
    var st = S.st, k = S.kit, i, a; st.wild = null; st.front = null; st.each = null; S.marks = null; S.see = null;
    for (i = 0; i < 2; i++) { a = i ? S.V : S.P; a.hidden = a.sink = a.free = false; a.tint = 0; a.trail = 0; if (a.land === 'x') a.land = ''; }
    if (S.V.who === 'k8b' && S.set.who === 'k8') { S.V.who = 'k8'; k.play(S.V, 'idle'); }
    k.ts(1); st.cam.hold = null; st.cam.zf = 0; st.cam.fast = 6; S.slip = 0; S.empty = S.set.name === 'h_hands';
  }
  function wrap(fn) { return function* (c, A, L, d, S) { S.n = (S.n || 0) + 1; S.w = c.w || 0; c.pow = M.min(c.pow, 1.2); S.st.top = A === S.P ? 'p' : 'r'; try { S.P.free = S.V.free = true; S.st.each = function () { inside(S); }; yield* fn(c, A, L, d, S); } finally { clean(S); } }; }
  T.add = function (cell, id, who, flags, fn) { LIST.push({ cell: cell, id: id, who: who, flags: flags, fn: wrap(fn) }); };
  T.addTo = function (set, rename) { LIST.forEach(function (m) { var f = rename ? rename(m) : m.flags; if (f !== null && f !== undefined) R.Classic.add(set, m.cell, m.id, m.who, f, m.fn); }); };
  T.clean = clean;

  // ---------------------------------------------------------------- the eye
  // z: 1 the whole width, 1.5, or 2: half of it (between these the picture would jump). x: what it looks at (left out: between the two)
  function eye(S, z, x, fast) { var m = S.st.cam; m.zf = z < 1.25 ? 1 : z < 1.75 ? 1.5 : 2; m.hold = x === undefined ? (S.P.x + S.V.x) / 2 : x; m.fast = fast || 8; S.see = [m.zf, m.hold]; }
  function cutTo(S, z, x) { eye(S, z, x); var m = S.st.cam; m.zt = z; m.foc = m.hold; m.punch = 0; }
  // both of them stay in the picture, whatever a phrase has asked for: the eye goes back, or to the middle, before one of them leaves it
  function inside(S) {
    var m = S.st.cam, P = S.P, V = S.V, z, half0, lo, hi; if (S.st.wild || P.hidden || V.hidden || !S.see || m.hold === null || m.hold === undefined) return;
    lo = M.min(P.x - 16, V.x - 27); hi = M.max(P.x + 16, V.x + 27); z = S.see[0]; m.hold = S.see[1]; if (z > 1.5 && hi - lo > (m.zf < z ? 84 : 92)) z = 1.5; if (z > 1 && hi - lo > (m.zf < z ? 112 : 122)) z = 1; m.zf = z;
    half0 = 90 / z; if (lo < m.hold - half0) m.hold = hi - lo > half0 * 2 ? (lo + hi) / 2 : lo + half0; else if (hi > m.hold + half0) m.hold = hi - lo > half0 * 2 ? (lo + hi) / 2 : hi - half0;
  }
  // sec seconds in steps of a sixtieth; fn(u, dt)
  function* run(sec, fn) { var t = 0, n = 1 / 60; while (t < sec - 0.001) { if (fn) fn(t / sec, n); yield n; t += n; } if (fn) fn(1, 0); }
  // b beside a: b is a list of [seconds, function]
  function* beside(a, b) { var t = 0, i = 0, r, w = 0, E = R.Engine, last = E.time, on = true; while (on || i < b.length) { while (i < b.length && t >= b[i][0]) b[i++][1](); while (on && w <= 0.004) { r = a.next(); if (r.done) on = false; else w += r.value > 0 ? r.value : 0.001; } if (!on && i >= b.length) return; yield 0; w -= E.time - last; t += E.time - last; last = E.time; } }

  // ---------------------------------------------------------------- marks: what is drawn over the two of them, in ink. fn(g, X, Y, u, t)
  function mark(S, life, fn, id) {
    if (!S.marks) { S.marks = []; S.st.front = function (g, ox, fy) { var i, q, u, now = S.st.clock, l = S.marks || [], X = function (x) { return x - ox; }, Y = function (y) { return fy + y; }; for (i = l.length - 1; i >= 0; i--) if (now - l[i].at > l[i].life || now < l[i].at) l.splice(i, 1); for (i = 0; i < l.length; i++) { q = l[i]; u = (now - q.at) / q.life; q.fn(g, X, Y, u, now - q.at); } }; }
    var m = { at: S.st.clock, life: life, fn: fn, id: id }; S.marks.push(m); return m;
  }
  // a line that a knife has scratched: it breaks twice, and it is thicker in the middle
  function scratch(g, c, x0, y0, x1, y1, th, s) { var i, u, v, a = x0, b = y0, x, y, dx = x1 - x0, dy = y1 - y0, l = M.hypot(dx, dy) || 1, j; for (i = 1; i < 5; i++) { u = i / 4; j = i < 4 ? (noise(s + i * 7) - 0.5) * l * 0.09 : 0; x = x0 + dx * u - dy / l * j; y = y0 + dy * u + dx / l * j; v = th * (i === 1 || i === 4 ? 0.5 : 1); bar(g, c, a, b, x, y, M.max(0.5, v)); a = x; b = y; } }
  // where steel, or a fist, has gone in: a torn star, three drawings
  function star(S, x, y, r, dir, red) {
    if (r > 13 && R.HuntPlace && R.HuntPlace.strike) R.HuntPlace.strike();      // the dark: what touches gives light
    var s = M.floor(S.st.clock * 60) % 977; mark(S, 0.2, function (g, X, Y, u) {
      var f = M.floor(u * 4), i, a, a0, r0, r1; if (f > 3) f = 3;
      for (i = 0; i < 13; i++) { a = i * PI * 2 / 13 + (noise(s + i) - 0.5) * 0.5; a0 = dir === undefined ? 1 : 0.55 + 0.75 * M.max(0, M.cos(a - dir)); r0 = r * [0.05, 0.3, 0.6, 0.85][f]; r1 = r * a0 * [0.75, 1.05, 1.15, 1.2][f] * (0.55 + noise(s + i * 3) * 0.6); if (r1 <= r0) continue;
        scratch(g, INK, X(x + M.cos(a) * r0), Y(y + M.sin(a) * r0), X(x + M.cos(a) * r1), Y(y + M.sin(a) * r1), [5, 4, 3, 2][f], s + i); scratch(g, red && i % 3 === 0 ? RED : WHITE, X(x + M.cos(a) * r0), Y(y + M.sin(a) * r0), X(x + M.cos(a) * r1), Y(y + M.sin(a) * r1), [3, 2, 1, 0.5][f], s + i); }
    });
  }
  // the ground is broken: slabs stand up along the floor and lie down again, cracks run out and stay
  function broken(S, x, w, up) {
    var s = M.floor(M.abs(x) * 3 + S.st.clock * 10) % 500; mark(S, 1.5, function (g, X, Y, u, t) {
      var i, a, o = M.min(1, t * 9), h, j = t < 0.08 ? t / 0.08 : M.max(0, 1 - (t - 0.08) * 1.7), px, py, k; if (u > 0.8 && M.floor(t * 30) & 1) return;
      for (i = -3; i <= 3; i++) { a = i / 3 * w * o; px = X(x); py = Y(2); for (k = 1; k < 4; k++) { h = X(x + a * k / 3 + (noise(s + i * 5 + k) - 0.5) * 9); var y = Y(2 + (3 + noise(s + i + k * 9) * 5) * k * (i & 1 ? 0.6 : 1.4)); bar(g, INK, px, py, h, y, 3 - k * 0.7); px = h; py = y; } }
      for (i = 0; i < 8; i++) { a = (i / 7 * 2 - 1) * w * 0.8 * o; h = (up || 18) * (1 - M.abs(i / 7 * 2 - 1) * 0.7) * j * (0.6 + noise(s + i) * 0.7); if (h < 1) continue; k = (a < 0 ? -1 : 1) * h * 0.55; bar(g, INK, X(x + a), Y(4), X(x + a + k), Y(3 - h), 7 - M.abs(i - 3.5)); bar(g, WHITE, X(x + a) + (a < 0 ? 2 : -2), Y(3), X(x + a + k) + (a < 0 ? 2 : -2), Y(3 - h), 1); }
    });
  }
  // a sword by itself: hx, hy the end of the grip, a the way from there to the point. gone: how much of the blade (0 to 1, from the point) is not to be seen: it is in him
  function sword(g, x, y, a, gone, red) {
    var c = M.cos(a), s = M.sin(a), l = 14 + 38 * (1 - (gone || 0)), P = function (u, v) { return [x + c * u - s * v, y + s * u + c * v]; }, p, q; p = P(12, -5); q = P(12, 5);
    bar(g, WHITE, x, y, x + c * 12, y + s * 12, 4.5); bar(g, WHITE, p[0], p[1], q[0], q[1], 4.5); bar(g, INK, x + c * 14, y + s * 14, x + c * l, y + s * l, 4); bar(g, INK, x, y, x + c * 12, y + s * 12, 2.5); bar(g, INK, p[0], p[1], q[0], q[1], 2.5); bar(g, WHITE, x + c * 14, y + s * 14, x + c * l, y + s * l, 2);
    if (red) bar(g, RED, x + c * mix(l, 14, red), y + s * mix(l, 14, red), x + c * l, y + s * l, 2);
  }

  // ---------------------------------------------------------------- the page: the same world, drawn flat and seen by an eye that may go as far as it likes
  // the one colour that still shows on this stage's page: red, or white where the page itself is red
  function blot() { return look().b === RED ? WHITE : RED; }
  // colours of the stage you are on: what lies behind, the sun, the ground, its line
  function look() { var k = R.HuntMoves.opts.karma.step; return k === 1 ? { b: INK, s: PAPER, g: G1, l: WHITE } : k === 2 || k === 3 ? { b: RED, s: INK, g: INK, l: WHITE } : { b: PAPER, s: INK, g: PAPER, l: INK }; }
  // W: { x, y, z } the eye; p, v: { x, y, t (turn), a (the actor), f (flip), hide }, more(g, X, Y): between ground and bodies, over: on top of all
  function page(S, W) {
    var st = S.st, C = look(); W.H = W.H || 330; W.sh = 0;
    R.HuntSheets.shot(); st.wild = function (g, h) {
      var X = function (x) { return 90 + (x - W.x) * W.z; }, Y = function (y) { return h * (W.at || 0.62) + (y - W.y) * W.z; }, i, x, y, w, n, col, q, b = W.b === undefined ? C.b : W.b; W.H = h; if (W.sh > 0.3) W.sh *= 0.9; else W.sh = 0;
      g.save(); g.imageSmoothingEnabled = false; if (W.sh) g.translate(M.round((noise(st.clock * 71) - 0.5) * 2 * W.sh), M.round((noise(st.clock * 53) - 0.5) * 2 * W.sh)); box(g, b, -20, -20, 220, h + 40);
      n = 60 * M.sqrt(W.z); y = Y(0) - 68 * W.z * 0.8 - 14; if (!W.nosun) disc(g, RED, 90 - W.x * 0.03, y, n + 5); if (!W.nosun) disc(g, C.s, 90 - W.x * 0.03, y, n);
      for (i = 0; i < 14; i++) { w = 260 + noise(i + 4) * 240; x = ((noise(i) * 1600 - W.x * 0.35) % 1600 + 1600) % 1600 - 800; n = (20 + noise(i + 30) * noise(i + 31) * 210) * W.z; x = 90 + x * W.z * 0.7; w = (10 + noise(i + 50) * 22) * W.z; if (x < -40 || x > 220) continue; box(g, b === INK ? G1 : i % 3 ? INK : G2, x, Y(0) - n, w, n); }      // a town that is only edges
      y = Y(0); if (y < h + 20) { box(g, C.g, -20, y, 220, h - y + 40); box(g, C.l, -20, y, 220, M.max(1, 2 * W.z)); for (i = 0; i < 26; i++) { x = ((noise(i + 60) * 700 - W.x) % 700 + 700) % 700 - 350; n = noise(i + 90); w = Y(8 + n * n * 150); if (w < h) box(g, i % 4 ? G2 : C.l, X(W.x + x), w, (8 + 30 * n) * W.z, M.max(0.5, 1.5 * W.z)); } }
      if (W.more) W.more(g, X, Y, W.z);
      for (i = 0; i < 2; i++) { q = i ? W.v : W.p; if (!q || q.hide) continue; man(g, S, q.a, X(q.x), Y(q.y), W.z * (q.z || 1), q.t || 0, q.f, b === INK || C.s === INK ? WHITE : INK, null); }
      if (W.over) W.over(g, X, Y, W.z); g.restore(); return true;
    };
    return W;
  }
  // a body by its feet; turned about its middle
  function man(g, S, a, x, y, z, turn, flip, line, col) {
    var f = a.flip, m = a === S.P ? 17 : 25, i, o; if (flip !== undefined) a.flip = flip;
    for (i = line === null ? 4 : 0; i < 5; i++) { g.save(); g.translate(half(x + (i === 0) - (i === 1)), half(y + (i === 2) - (i === 3))); g.scale(z, z); if (turn) { g.translate(0, -m); g.rotate(turn); g.translate(0, m); } o = i < 4 ? line : col; R.Art.live7(g, a, 0, 0, S.st.clock, o === null || o === undefined ? 0 : 1, o === null || o === undefined ? undefined : o); g.restore(); }
    a.flip = f;
  }
  // THE STAMP (his small hits, under 3, do without it): for as long as time stands there are two bodies on an empty page, and the wound. x, y where; W wins. z how near, at most:
  // both are always whole in it, from the swords on his back to the soles, and never one shape. more(g, X, Y, z): what else belongs to it (the sword that comes out). It is taken away by itself
  function stamp(S, W, x, y, sec, z, dir, more) {
    var k = S.kit; if (S.w < 3 && W === S.V) { k.hold(M.max(0.12, sec)); return; }
    var st = S.st, n = S.n % 3, P = S.P, V = S.V, s = (S.n * 37) % 500, on = true, back = st.wild, at = st.clock, C = look(), bg = C.b === RED ? (n ? INK : WHITE) : n === 1 ? INK : RED, cl = bg === INK ? PAPER : INK, line = bg === WHITE ? INK : WHITE, px = P.x, vx = V.x, q, far;
    q = M.abs(vx - px); far = 30 - 0.4 * M.min(40, M.abs(V.y - P.y)); if (q < far) { q = (far - q) / 2 * (vx === px ? (V.flip ? 1 : -1) : vx > px ? 1 : -1); px -= q; vx += q; }      // a hand's breadth of air between them
    st.wild = function (g, h) {
      if (st.clock - at > 0.034 || !on) { on = false; st.wild = back; return back ? back(g, h) : false; }
      var x0 = M.min(px - 24, vx - 40), x1 = M.max(px + 24, vx + 40), y0 = M.min(P.y - 46, V.y - 66), y1 = M.max(P.y, V.y) + 8, zz = M.min(z || 2.2, 180 / (x1 - x0), (h - 120) / (y1 - y0)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, cx, cy, i, a, r0, r1, X = function (q) { return 90 + (q - mx) * zz; }, Y = function (q) { return h * 0.52 + (q - my) * zz; }; cx = X(x); cy = Y(y);
      g.save(); g.imageSmoothingEnabled = false; if (bg === INK) { R.HuntSheets.page(g, 'pit', 0); R.HuntSheets.spark(g, cx, cy, 150, s); } else R.HuntSheets.burst(g, cx, cy, bg === RED ? 1 : 0, s); if (Y(0) < h) R.HuntSheets.strip(g, bg === WHITE ? 'ground' : 'pitch', s, Y(0));      // the blast is torn, and there is a ground under it
      for (i = 0; i < 34; i += 3) { a = i * PI / 17 + (noise(s + i) - 0.5) * 0.16; r0 = 40 + noise(s + i * 3) * 60; r1 = r0 + 40 + noise(s + i * 5) * 190; if (dir !== undefined) r0 *= 1.25 - 0.4 * M.cos(a - dir); scratch(g, i % 5 === 0 ? line : cl, cx + M.cos(a) * r0, cy + M.sin(a) * r0, cx + M.cos(a) * r1, cy + M.sin(a) * r1, i % 4 ? 2 : 5, s + i); }
      var one = function (a) { bold(g, S, a, X(a === P ? px : vx), Y(a.y), zz, line, a === W ? null : bg === RED ? INK : RED); };      // who wins it is himself, who loses it is a hole
      one(V); one(P);      // the smaller one is never covered
      for (i = 0; i < 7; i++) { a = i * PI * 2 / 7 + noise(s + i); r1 = 10 + noise(s + 70 + i) * 20; bar(g, i & 1 ? bg : line, cx, cy, cx + M.cos(a) * r1, cy + M.sin(a) * r1, i & 1 ? 2 : 3); }
      if (more) more(g, X, Y, zz); g.restore(); return true;
    };
    k.hold(M.max(0.12, sec));
  }

  // a body with an edge as thick as a finger: it stands out from everything, also from the other one
  function bold(g, S, a, x, y, z, line, col) { for (var j = 0; j < 8; j++) man(g, S, a, x + [2, -2, 0, 0, 1.5, -1.5, 1.5, -1.5][j], y + [0, 0, 2, -2, 1.5, 1.5, -1.5, -1.5][j], z, 0, a.flip, null, line); man(g, S, a, x, y, z, 0, a.flip, null, col); }

  // ---------------------------------------------------------------- small words
  function step(S, A, v) { var k = S.kit; k.sfx('hunt_step', 0.9, v || 0.8, { near: 1.4 }); k.shake(1.4); k.puff(A.x, A.flip ? 30 : -30, true); }
  // a hit that is not yet the blow
  function tap(S, L, x, y, dir, big) { var k = S.kit; L.white = 24; L.hurt = 0.1; k.hold(big ? 0.12 : 0.06); k.kick(dir * (big ? 5 : 3), 1); k.shake(big ? 4 : 2); star(S, x, y, big ? 30 : 18, dir > 0 ? 0 : PI); k.sfx('hit', big ? 0.7 : 0.95, big ? 1 : 0.75, undefined, L === S.P ? 'p' : 'r'); }
  function down(S, L, v) { var k = S.kit; k.halt(L); L.y = 0; L.sink = false; L.airborne = false; L.land = ''; k.shake(3 + 4 * v); k.kick(0, 3 + 5 * v); k.puff(L.x - 8, -70, true); k.puff(L.x + 8, 70, true); k.sfx('land', 0.7 - 0.2 * v, 1); }
  // the way back on to your feet: over the shoulder, or on one hand
  function* kip(S, L, dir, dist) { var k = S.kit; k.halt(L); L.y = 0; k.play(L, 'flip', 0.3, 1, 5); k.hop(L, L.x + dir * (dist || 18), 12, 0.3); L.land = 'land'; k.sfx('whoosh_f', 1.3, 0.4); yield 0.33; }
  function* onHand(S, L, dir, slip) { var k = S.kit; k.halt(L); L.y = 0; L.airborne = false; L.land = ''; L.flip = dir > 0; k.play(L, 'crouchland', 0.3, 1, 3); L.skid = 0.3; k.go(L, L.x + dir * (slip || 26), 0.3, k.eOut); k.spark(L.x - dir * 10, -1, 9, dir > 0 ? PI + 0.6 : -0.6, 0.8, 190); k.puff(L.x, dir * 50, true); k.shake(2.5); k.sfx('land', 0.9); yield 0.3; }
  function fly(S, L, dir, dist, h, sec, clip, land) { var k = S.kit; k.halt(L); L.flip = dir > 0; k.play(L, clip || 'flung'); L.trail = sec; k.hop(L, L.x + dir * dist, h, sec); L.land = land || ''; }
  T.kit = { eye: eye, cutTo: cutTo, run: run, beside: beside, mark: mark, scratch: scratch, star: star, broken: broken, sword: sword, page: page, man: man, bold: bold, inside: inside, stamp: stamp, look: look, blot: blot, step: step, tap: tap, down: down, kip: kip, onHand: onHand, fly: fly };
  var add = T.add;

  // ================================================================ S: his Strike beats your Feint
  // You show him left and right. He does not look: he walks, and it comes down where you are
  add('S', 'h_walks', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, x; eye(S, 1.45, A.x + d * 46, 5); k.play(A, 'stalk'); k.go(A, A.x + d * 34, 0.62, k.eLin); step(S, A);
    k.play(L, 'dash', 0.1); L.trail = 0.2; k.go(L, A.x + d * 62, 0.14, k.eIn); yield 0.13; k.play(L, 'thrust', 0.16, 0, 2); k.sfx('whoosh_s', 1.3, 0.6); yield 0.13;      // out to his eyes, and back again
    k.play(L, 'flip', 0.26); k.hop(L, L.x + d * 26, 15, 0.26); L.land = 'land'; yield 0.09; step(S, A, 1); yield 0.18; k.play(L, 'feint', 0.24, 1, 3); k.cut(A, 'strike', 0.2); A.rate *= 0.9; x = L.x; k.go(A, x - d * 36, 0.2, k.eIn); k.sfx('whoosh_s', 0.5, 1); eye(S, 1.7, x - d * 16, 12); yield 0.2;
    stamp(S, A, x, -20, 0.1, 2.3, PI / 2); k.blow(c, 'slam', 0, 0, d); k.halt(L); L.y = 0; L.land = ''; L.airborne = false; k.play(L, 'slam', 0.08, 1, 1); star(S, x, -8, 44, PI / 2, true); broken(S, x, 34, 15); k.shake(6); yield 0.06;
    eye(S, 1.5, (A.x + L.x) / 2 + d * 14, 7); k.play(L, 'undone', 0.3, 1, 2); k.hop(L, x + d * 44, 26, 0.34); k.go(A, A.x + d * 12, 0.3, k.eIO); yield 0.34; down(S, L, 0.3); yield* kip(S, L, d, 22);
  });

  // You roll past him, and he is not where you roll to: one turn on his heel, and the cut is waiting for you at the height of your ribs
  add('S', 'h_reap', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, x = A.x; eye(S, 1.35, x + d * 30, 6); k.play(A, 'low', 0.3, 0, 0); k.cut(L, 'feint', 0.26); k.go(L, x + d * 46, 0.26, k.eIn); L.trail = 0.2; yield 0.24;
    k.play(L, 'slide', 0.4, 0, 3); k.go(L, x + d * 6, 0.2, k.eLin); S.st.top = 'r'; yield 0.08; k.play(A, 'whirl', 0.22, 0, 7); k.sfx('whoosh_s', 0.7, 1); k.go(A, x - d * 8, 0.2, k.eOut); yield 0.12;
    k.play(L, 'leap', 0.12); k.hop(L, x + d * 24, 16, 0.24); L.flip = d < 0; yield 0.1; A.flip = d < 0; k.cut(A, 'slash2', 0.07); yield 0.07;
    k.slash(A.x + d * 8, -26, 46, d > 0 ? 0 : PI, -d, 12, 0.5, 1); stamp(S, A, L.x, -26, 0.1, 2, d > 0 ? 0 : PI); k.blow(c, 'launch', 0, 0, d); star(S, L.x, -26, 38, d > 0 ? 0 : PI, true); fly(S, L, d, 46, 30, 0.32, 'launch'); eye(S, 1.5, (A.x + L.x) / 2 + d * 14, 7); k.go(A, A.x + d * 14, 0.34, k.eOut); A.skid = 0.3; yield 0.32;
    down(S, L, 0.35); k.play(L, 'tumble', 0.26, 1, 4); k.go(L, L.x + d * 22, 0.26, k.eOut); L.skid = 0.3; step(S, A); k.play(A, 'stalk'); k.go(A, A.x + d * 16, 0.5, k.eLin); yield 0.3; k.play(L, 'rise', 0.2); yield 0.18;
  });

  // He is gone. Then there is a shadow round your feet, and it runs as fast as you do
  add('S', 'h_sky', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x = L.x, on = true, r = 4, w; if (d < 0 ? x < 40 : x > 140) x += 0; eye(S, 1.3, x - d * 20, 6);
    k.cut(L, 'feint', 0.22); k.go(L, x - d * 10, 0.2, k.eIn); k.play(A, 'leap', 0.14, 0, 0); yield 0.13; k.play(A, 'air'); A.trail = 0.3; k.lift(A, -190, 0.2, k.eOut); k.go(A, A.x + d * 20, 0.2); broken(S, A.x, 26, 13); k.sfx('leap', 0.6, 1); k.sfx('door_burst', 0.7, 0.6); k.shake(4); yield 0.18;
    A.hidden = true; k.halt(A); A.y = 0; A.airborne = false; k.sfx('hunt_silence', 1, 1); w = L.x; mark(S, 2, function (g, X, Y) { if (!on) return; var q = M.round(r), j; for (j = -M.ceil(q * 0.22); j <= q * 0.22; j++) { var b = q * M.sqrt(M.max(0, 1 - j * j / (q * q * 0.05 + 0.1))); box(g, INK, X(w) - b, Y(3) + j, b * 2, 1); box(g, RED, X(w) - b - 2, Y(3) + j, 2, 1); box(g, RED, X(w) + b, Y(3) + j, 2, 1); } });
    k.play(L, 'sway', 0.3, 2, 2); k.sfx('hunt_heart', 1, 1, { rate: 0.2 }); eye(S, 1.7, L.x, 6); yield* run(0.24, function (u) { r = 4 + 5 * u; });      // you look up
    k.play(L, 'sprint'); L.flip = d < 0; k.go(L, L.x + d * 40, 0.42, k.eLin); eye(S, 1.3, L.x + d * 16, 5); yield* run(0.42, function (u) { w += (L.x + d * 3 - w) * 0.16; r = 9 + 22 * u * u; });
    A.hidden = false; A.flip = d < 0; A.x = A.px = L.x - d * 26; A.y = -170; k.cut(A, 'strike', 0.1); k.lift(A, 0, 0.1, k.eIn); A.trail = 0.2; k.play(L, 'crouchland', 0.1, 1, 1); k.sfx('whoosh_f', 0.4, 1); yield 0.1;
    on = false; A.y = 0; A.airborne = false; stamp(S, A, L.x, -14, 0.16, 1.9, PI / 2); k.blow(c, 'slam', 0, 0, d); k.halt(L); L.y = 0; L.land = ''; L.airborne = false; k.play(L, 'slam', 0.08, 1, 1); broken(S, L.x - d * 6, 78, 40); star(S, L.x, -8, 56, PI / 2, true); k.ring(L.x, 0, 90, 0.2, 0.4, 23, 5); k.shake(9); k.kick(0, 10); k.sfx('door_burst', 0.6, 1); k.sfx('land', 0.4, 1); yield 0.05;
    k.play(L, 'undone', 0.4, 1, 2); k.halt(L); k.lift(L, -44, 0.2, k.eOut); eye(S, 1.2, L.x + d * 10, 8); yield 0.17; k.cut(A, 'slash2', 0.09); k.go(A, L.x - d * 28, 0.09, k.eIn); yield 0.09;      // what the ground throws up, he cuts
    tap(S, L, L.x, L.y - 18, d, true); k.blood(L.x, L.y - 18, 12, d > 0 ? -0.3 : PI + 0.3); k.lune(A, 1, 40, 1); fly(S, L, d, 44, 12, 0.26, 'flung'); L.my1 = 0; yield 0.26; yield* onHand(S, L, d, 24); step(S, A);
  });

  // One blow, and you are out of the picture. The picture comes after you. So does he
  add('S', 'h_furrow', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x0 = L.x, W, u0 = 0, dust = [], w, n = 0, TOW = [150, 330, 520], hitN = 0, i;
    eye(S, 1.4, x0 - d * 24, 6); k.cut(L, 'feint', 0.4); k.go(L, x0 - d * 18, 0.36, k.eIO); k.play(A, 'tell_S', 0.24, 0, 2); k.go(A, A.x - d * 8, 0.24, k.eIO); yield 0.26; k.sfx('dash', 0.6, 1); k.play(A, 'dash', 0.1); A.trail = 0.2; k.go(A, L.x - d * 36, 0.13, k.eIn); yield 0.06; k.cut(A, 'strike', 0.09); yield 0.08;
    x0 = L.x; stamp(S, A, x0, -20, 0.2, 2.6, d > 0 ? 0.4 : PI - 0.4); k.blow(c, 'launch', 0, 0, d); k.halt(L); k.halt(A); k.sfx('cut_big', 0.6, 1); k.sfx('door_burst', 0.5, 0.8); yield 0.045; L.y = 0; L.airborne = false; L.land = '';
    W = page(S, { x: 0, y: -10, z: 1.3, p: { a: L, x: 0, y: -14, t: 0, f: d > 0 }, v: { a: A, x: -36, y: 0, f: d < 0 }, more: function (g, X, Y, z) {
      var i, a, b, h, q; for (i = 0; i < W.px * 1; i += 14) { h = (6 + noise(i) * 17) * clamp((W.px - i) / 60, 0, 1); a = X(d * (i - 6)); bar(g, INK, a, Y(3), a - d * h * 0.5 * z, Y(3 - h), 6 * z); bar(g, WHITE, a + 1, Y(2), a - d * h * 0.5 * z + 1, Y(4 - h), 1); } if (W.px > 0) { a = X(0); b = X(d * W.px); box(g, RED, M.min(a, b), Y(1), M.abs(b - a), 3 * z); }
      for (i = 0; i < 3; i++) { a = TOW[i]; q = W.px - a; b = 34; h = 190 - i * 30; if (q < 0) { box(g, INK, X(d * a) - b / 2 * z, Y(-h), b * z, h * z); box(g, WHITE, X(d * a) - b / 2 * z, Y(-h), 1, h * z); for (n = 0; n < 12; n++) if (n % 5) box(g, WHITE, X(d * a - 9 + (n & 1) * 14), Y(-h + 12 + (n >> 1) * 24), 4 * z, 9 * z); }
        else for (n = 0; n < 12; n++) { var t = W.t - (W.hit[i] || 0), px = d * a + d * (40 + noise(n + i * 20) * 190) * t + (n & 1 ? 9 : -9), py = -(n >> 1) * h / 6 - 14 - (noise(n + i) * 120) * t + 260 * t * t; if (py > -4) py = -4; g.save(); g.translate(half(X(px)), half(Y(py))); g.rotate((noise(n + 5) - 0.5) * 9 * (py > -5 ? 0.6 : t)); box(g, INK, -9 * z, -15 * z, 18 * z, 30 * z); box(g, WHITE, -9 * z, -15 * z, 1, 30 * z); box(g, WHITE, 0, -5 * z, 4 * z, 9 * z); g.restore(); } }
    }, over: function (g, X, Y, z) { var i, a; if (W.cut > 0) { a = X(-d * 6); bar(g, RED, a, Y(-22) + 2, X(W.p.x - d * 6), Y(W.p.y - 20) + 2, 2 + 7 * W.cut); bar(g, WHITE, a, Y(-22), X(W.p.x - d * 6), Y(W.p.y - 20), 1 + 4 * W.cut); } for (i = 0; i < 9; i++) { a = noise(i + M.floor(W.t * 20) * 9); scratch(g, i % 3 ? INK : WHITE, a * 220 - 20, Y(-20 - noise(i + 7) * 150), a * 220 - 20 - d * (30 + 60 * W.sp), Y(-20 - noise(i + 7) * 150), 1 + W.sp, i); } } });
    // You leave his blade: he stands in the end of his cut, you are on your way out of it, and the first tower is still whole
    W.px = 0; W.t = 0; W.hit = []; W.sp = 0.5; W.sh = 7; k.play(L, 'launch', 0.4); k.pose(A, 'strike', 3); A.flip = d < 0; k.sfx('whoosh_s', 0.5, 1); W.cut = 1;
    yield* run(0.36, function (u, dt) { var e = u * (1.3 - 0.3 * u); W.t += dt; W.px = 84 * e; W.cut = 1 - u; W.p.x = d * (8 + 76 * e); W.p.y = -14 - 24 * M.sin(u * 2.4); W.p.t = d * u * 1.2; W.v.x = -d * 24; W.x = d * (6 + 52 * e); W.y = -22 + 12 * u; W.z = 2 - 0.62 * k.eIO(u); });
    u0 = W.z; k.play(L, 'flung'); k.play(A, 'sprint'); k.sfx('whoosh_f', 0.5, 1); W.y = -10; W.sp = 1;
    yield* run(1.0, function (u, dt) {
      var e = 1 - M.pow(1 - u, 2.2), i; W.t += dt; W.px = 84 + e * 556; W.sp = 1 - u; W.p.x = d * W.px; W.p.y = -M.abs(M.sin(u * 9)) * 26 * (1 - u); W.p.t = d * (1.2 + u * 12); W.x = d * (W.px - mix(26, 66, M.min(1, u * 3))); W.z = u0 - (u0 - 0.8) * k.eOut(M.min(1, u * 3)) + 0.3 * M.max(0, u - 0.6); W.v.x = d * mix(-24, 590, M.pow(u, 1.25)); W.v.y = 0;
      for (i = 0; i < 3; i++) if (!W.hit[i] && W.px > TOW[i]) { W.hit[i] = W.t; W.sh = 9; if (!i) k.hold(0.09); k.sfx('door_burst', 0.8 - i * 0.12, 1); k.sfx('land', 0.6, 0.8); }
      if (M.floor(u * 7) > n) { n = M.floor(u * 7); k.sfx('hunt_step', 1, 0.8, { near: 1 + u }); }
    });
    k.play(A, 'air'); k.play(L, 'slam', 0.1, 3, 4); W.p.t = 0; W.p.y = 0; u0 = W.v.x; k.sfx('whoosh_f', 0.6, 0.8); yield* run(0.2, function (u, dt) { W.t += dt; W.v.x = mix(u0, W.p.x - d * 22, u); W.v.y = -92 * M.sin(PI * M.min(1, u * 0.62 + 0.1)); W.z += 0.012; W.x += (W.p.x - W.x) * 0.2; }); k.cut(A, 'axe', 0.08); yield* run(0.08, function (u, dt) { W.v.y = -78 * (1 - u); W.t += dt; });      // and there he is
    S.st.wild = null; L.x = L.px = 90 + d * 26; A.x = A.px = 90 - d * 4; A.y = 0; L.y = 0; A.airborne = L.airborne = false; A.flip = d < 0; L.flip = d > 0; k.pose(L, 'slam', 1); cutTo(S, 1.5, 90 + d * 14); S.n++; stamp(S, A, L.x, -8, 0.14, 2.2, PI / 2); tap(S, L, L.x, -8, d, true); broken(S, L.x, 60, 26); k.shake(8); k.kick(0, 8); k.blood(L.x, -10, 12, -PI / 2); k.sfx('land', 0.4, 1); yield 0.12;
    eye(S, 1.2, 90 + d * 20, 7); k.play(L, 'slam', 0.3, 2, 4); k.go(L, L.x + d * 26, 0.3, k.eOut); L.skid = 0.3; k.play(A, 'regard', 0.3, 0, 0); yield 0.34; k.play(L, 'rise', 0.3); yield 0.26;
  });

  // ================================================================ G: his Guard beats your Strike
  // Three cuts with all you have. He takes a step towards you with every one of them. Then he shows you the other end of the sword
  add('G', 'h_unmoved', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, i, x, C1 = ['strike', 'slash2', 'spincut'], C2 = ['guard', 'clash', 'guard'], Y1 = [-34, -24, -38]; eye(S, 1.5, A.x + d * 34, 7); k.play(A, 'tell_G', 0.2, 0, 2);
    for (i = 0; i < 3; i++) { x = A.x + d * 42; k.cut(L, C1[i], i ? 0.12 : 0.22); L.trail = 0.15; k.go(L, x, i ? 0.12 : 0.22, k.eIn); if (i === 2) k.lift(L, -14, 0.1); yield i ? 0.12 : 0.22; k.tink(c, 10 + i * 5, 0.5 + i * 0.3, Y1[i]); star(S, A.x + d * 22, Y1[i], 20 + i * 8, d > 0 ? 0 : PI); k.play(A, C2[i], 0.1, 1, 2); if (i === 2) k.lift(L, 0, 0.1, k.eIn); k.go(L, L.x + d * (12 + i * 4), 0.11, k.eOut); L.skid = 0.1; k.go(A, A.x + d * 12, 0.11, k.eIO); step(S, A, 0.6); eye(S, 1.5 + i * 0.1, A.x + d * 38, 7); yield 0.1; }
    k.play(L, 'clash', 0.14, 0, 1); k.cut(A, 'pommel', 0.13); k.go(A, L.x - d * 26, 0.12, k.eIn); yield 0.13; stamp(S, A, L.x, -32, 0.12, 2.5, d > 0 ? -0.2 : PI + 0.2); k.blow(c, 'break', 0, 0, d); star(S, L.x - d * 4, -33, 34, d > 0 ? 0 : PI, true); k.play(L, 'bentback', 0.12, 1, 1); k.go(L, L.x + d * 26, 0.24, k.eOut); eye(S, 1.25, L.x, 7); yield 0.2;
    k.play(L, 'slam', 0.3, 1, 4); k.go(L, L.x + d * 16, 0.26, k.eOut); L.skid = 0.3; down(S, L, 0.4); k.go(L, L.x + d * 14, 0.24, k.eOut); k.play(A, 'stalk'); k.go(A, A.x + d * 10, 0.4, k.eLin); yield 0.3; yield* kip(S, L, d, 16);
  });

  // He takes the sword out of the air, with you on it. Then he uses you: this side, that side, and away
  add('G', 'h_rag', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x, i, s, e; eye(S, 1.4, A.x + d * 30, 6); k.play(A, 'guard', 0.24, 0, 0); k.play(L, 'dash', 0.1); L.trail = 0.3; k.go(L, A.x + d * 58, 0.16, k.eIn); yield 0.13; k.cut(L, 'strike', 0.13); k.go(L, A.x + d * 36, 0.13, k.eIn); yield 0.05; k.cut(A, 'catch', 0.07); yield 0.08;
    k.tink(c, 16, 1, -32); star(S, A.x + d * 20, -32, 30); k.play(L, 'caught'); k.sfx('clank', 0.5, 1); eye(S, 1.9, A.x + d * 16, 12); k.go(L, A.x + d * 24, 0.1); k.lift(L, -14, 0.24, k.eIO); yield 0.3;      // his hand is round it. It does not come out
    x = A.x; eye(S, 1.25, x, 9); L.trail = 0; s = d;
    for (i = 0; i < 2; i++) { A.flip = s < 0; k.play(A, 'heave', i ? 0.26 : 0.32, 0, 2); k.sfx('whoosh_f', 0.6 + i * 0.1, 1); k.play(L, 'undone', 0.3, 0, 1); L.airborne = true; L.flip = s > 0; k.halt(L); L.trail = 0.3;
      yield* run(i ? 0.2 : 0.26, function (u) { e = u * u; var a = e * PI, r = 34 + 24 * M.sin(a); L.x = L.px = x + s * M.cos(a) * r * 1.05; L.y = -14 - M.sin(a) * 60 + 14 * e; if (u > 0.5) A.flip = s > 0; });
      s = -s; k.halt(L); L.y = 0; L.x = L.px = x + s * 36; k.play(L, 'slam', 0.1, 1, 1); L.flip = s > 0; if (!i) { S.n++; stamp(S, A, L.x, -10, 0.14, 2.1, PI / 2); k.blow(c, 'slam', 0, 0, s); k.halt(L); L.x = L.px = x + s * 36; L.y = 0; L.land = ''; L.airborne = false; k.play(L, 'slam', 0.1, 1, 1); } else tap(S, L, L.x, -10, s, true); broken(S, L.x, 44, 22 + i * 10); k.shake(6 + i * 3); k.kick(0, 8); k.sfx('slam', 0.6 - i * 0.1, 1); k.sfx('door_burst', 0.7, 0.7); k.blood(L.x, -8, 8, -PI / 2); yield 0.13; }
    A.flip = d < 0; k.play(A, 'whirl', 0.3, 0, 7); k.sfx('whoosh_s', 0.5, 1); L.airborne = true; k.play(L, 'flung'); eye(S, 1.1, x + d * 10, 7); yield* run(0.3, function (u) { var a = u * u * PI * 2; L.x = L.px = x + d * M.cos(a) * 38; L.y = -26 * M.min(1, u * 3); S.st.top = M.sin(a) < 0 ? 'p' : 'r'; L.flip = M.cos(a) > 0; });      // once round
    k.play(A, 'hurl', 0.2, 3, 4); fly(S, L, d, 62, 14, 0.24, 'flung'); eye(S, 1.1, L.x + d * 34, 9); yield 0.24; down(S, L, 0.6); k.play(L, 'tumble', 0.24, 0, 4); k.go(L, L.x + d * 20, 0.26, k.eOut); L.skid = 0.3; yield 0.26; yield* kip(S, L, d, 10);
  });

  // Your blade on his, and he goes on walking. The ground runs out behind you before his breath does
  add('G', 'h_plough', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, i, x; eye(S, 1.4, A.x + d * 40, 6); k.play(L, 'leap', 0.12); L.trail = 0.3; k.hop(L, A.x + d * 38, 34, 0.32); k.play(A, 'tell_G', 0.26, 0, 3); yield 0.16; k.cut(L, 'aerial', 0.14); yield 0.16; L.y = 0; L.airborne = false; L.land = '';
    k.tink(c, 18, 1.1, -34); star(S, A.x + d * 21, -34, 32, d > 0 ? 0 : PI); broken(S, A.x - d * 6, 22, 9); k.play(A, 'clash', 0.1, 1, 1); k.play(L, 'lock'); L.x = L.px = A.x + d * 36; eye(S, 1.8, A.x + d * 18, 9); yield 0.16;
    k.play(A, 'sprint'); k.play(L, 'skid'); L.flip = d > 0; L.skid = 0.5; k.go(A, A.x + d * 60, 0.42, k.eIn); k.go(L, L.x + d * 60, 0.42, k.eIn); L.flip = d > 0; k.sfx('clash_s', 0.6, 1); eye(S, 1.5, A.x + d * 80, 5);
    for (i = 0; i < 7; i++) { x = L.x; k.spark(x + d * 6, -1, 6, d > 0 ? PI + 0.5 : -0.5, 0.7, 210); k.spark(A.x + d * 20, -30, 5, d > 0 ? PI + 0.6 : -0.6, 1.6, 190); k.scar(x - 5, 12, d); k.puff(x, d * 30, i & 1); if (i & 1) k.sfx('hunt_step', 1.1, 0.7, { near: 1.5 }); yield 0.06; }
    k.cut(A, 'bigboot', 0.1); yield 0.1; stamp(S, A, L.x, -24, 0.13, 2.2, d > 0 ? 0 : PI); k.blow(c, 'launch', 0, 0, d); star(S, L.x, -24, 40, d > 0 ? 0 : PI, true); k.go(A, A.x + d * 4, 0.1); k.halt(L); L.y = 0; fly(S, L, d, 40, 22, 0.28, 'gutted'); eye(S, 1.5, (A.x + L.x) / 2 + d * 14, 7); yield 0.28; down(S, L, 0.5); k.play(L, 'tumble', 0.3, 1, 4); k.go(L, L.x + d * 18, 0.28, k.eOut); L.skid = 0.28; yield 0.3; k.play(L, 'rise', 0.24); yield 0.2;
  });

  // ================================================================ F: his Feint beats your Guard
  // You guard against him. It is not him: it is what he left standing there. He has you by the hood
  add('F', 'h_husk', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, x = L.x, u0; eye(S, 1.45, (A.x + x) / 2, 6); k.play(A, 'tell_S', 0.2, 0, 2); k.go(A, x - d * 52, 0.22, k.eIn); k.sfx('whoosh_s', 0.6, 0.9); k.play(L, 'tell_G', 0.2, 0, 3); yield 0.2; k.cut(A, 'strike', 0.12); yield 0.07;
    k.hole(A, blot(), 0.42); A.hidden = true; k.sfx('silence', 1, 0.5); yield 0.1; k.play(L, 'guard', 0.14, 1, 2); yield 0.12;      // it stands over you with its sword up and does not come down
    A.x = A.px = x + d * 34; A.flip = d > 0; A.hidden = false; k.halt(A); k.play(A, 'stand'); S.st.top = 'r'; k.sfx('hunt_breath', 0.8, 1, { near: 2 }); eye(S, 2, x + d * 10, 14); yield 0.16; L.flip = d > 0 ? false : true; L.flip = !L.flip; k.play(L, 'sway', 0.1, 0, 0); k.cut(A, 'catch', 0.07); yield 0.08;
    tap(S, L, L.x + d * 5, -34, -d); k.play(L, 'caught'); k.go(L, A.x - d * 20, 0.06); k.lift(L, -10, 0.12); yield 0.14; k.play(A, 'heave', 0.3, 0, 2); k.sfx('whoosh_f', 0.6, 1); eye(S, 1.3, A.x + d * 10, 9); k.play(L, 'undone', 0.3, 0, 1); L.airborne = true; L.trail = 0.3; u0 = A.x; k.halt(L);
    yield* run(0.24, function (u) { var a = PI - u * u * PI, r = 30 + 20 * M.sin(a); L.x = L.px = u0 + d * M.cos(a) * r; L.y = -12 - M.sin(a) * 58; if (u > 0.5) A.flip = d < 0; }); k.halt(L);
    L.y = 0; L.x = L.px = A.x + d * 34; L.airborne = false; k.play(L, 'slam', 0.08, 1, 1); stamp(S, A, L.x, -9, 0.13, 2.2, PI / 2); k.blow(c, 'slam', 0, 0, d); k.halt(L); L.y = 0; L.land = ''; L.airborne = false; L.x = L.px = A.x + d * 34; k.play(L, 'slam', 0.08, 1, 1); broken(S, L.x, 46, 20); star(S, L.x, -8, 40, PI / 2, true); k.shake(7); k.kick(0, 7); k.sfx('slam', 0.6, 1); yield 0.07;
    k.play(L, 'undone', 0.26, 1, 2); k.hop(L, L.x + d * 26, 17, 0.28); eye(S, 1.5, (A.x + L.x) / 2 + d * 14, 7); yield 0.28; yield* onHand(S, L, d, 16);
  });

  // High. No: the knee. And up you go, and he is there already
  add('F', 'h_knee', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, x = L.x, y; eye(S, 1.5, x - d * 24, 7); k.play(A, 'tell_S', 0.24, 0, 3); k.go(A, x - d * 50, 0.24, k.eIO); k.play(L, 'tell_G', 0.2, 0, 3); k.sfx('whoosh_s', 0.7, 0.8); yield 0.27;
    k.cut(A, 'knee', 0.1); k.go(A, x - d * 20, 0.1, k.eIn); yield 0.1; k.play(L, 'gutted', 0.14, 0, 2); tap(S, L, x, -20, d, true); k.lift(L, -8, 0.06); yield 0.15;
    k.cut(A, 'uppercut', 0.12); yield 0.12; S.n++; tap(S, L, x, -34, d, true); k.kick(0, -9); k.line(x, -4, x + d * 3, -130, 4, 0.2, 23); k.play(L, 'undone', 0.5); L.trail = 0.4; k.halt(L); k.lift(L, -128, 0.34, k.eOut); k.go(L, x + d * 14, 0.4, k.eLin); k.sfx('whoosh_f', 0.7, 1); eye(S, 1.05, x, 8); yield 0.1;
    k.play(A, 'leap', 0.06); broken(S, A.x, 26, 12); A.trail = 0.4; yield 0.05; k.play(A, 'air'); k.lift(A, -166, 0.22, k.eOut); k.go(A, x - d * 12, 0.22, k.eLin); yield 0.2; k.play(A, 'axe', 0.3, 0, 1); k.sfx('silence', 1, 0.4); eye(S, 1.6, x + d * 4, 9); k.ts(0.3); yield 0.045; k.ts(1);      // he waits for you up there
    k.cut(A, 'axe', 0.08); yield 0.08; y = L.y; stamp(S, A, L.x, y - 18, 0.2, 2.2, PI / 2); k.blow(c, 'launch', 0, 0, d); k.halt(L); k.play(L, 'slam', 0.2, 0, 0); L.land = ''; star(S, L.x, y - 18, 50, PI / 2, true); L.trail = 0.3; k.lift(L, 0, 0.12, k.eIn); k.line(L.x, y, L.x, 0, 6, 0.2, 23); eye(S, 1.1, L.x, 14); k.lift(A, 0, 0.32, k.eIn); yield 0.12;
    down(S, L, 1); k.play(L, 'slam', 0.1, 1, 1); broken(S, L.x, 70, 40); star(S, L.x, -4, 50, -PI / 2, true); k.ring(L.x, 0, 90, 0.2, 0.4, 23, 5); k.hold(0.1); k.shake(9); k.sfx('door_burst', 0.6, 1); yield 0.1; k.play(L, 'undone', 0.2, 1, 2); k.hop(L, L.x + d * 26, 18, 0.28); yield 0.12; A.y = 0; A.airborne = false; k.play(A, 'crouchland', 0.3, 1, 3); step(S, A, 1); yield 0.18; down(S, L, 0.2); k.play(L, 'slam', 0.16, 3, 4); yield 0.14; yield* kip(S, L, d, 12);
  });

  // He throws his sword away, up, and you look after it. That was the feint
  add('F', 'h_juggle', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, x = L.x, t = 0, on = true, sx, T1 = 0.92, at; eye(S, 1.35, (A.x + x) / 2, 6); k.play(L, 'tell_G', 0.24, 0, 3); k.play(A, 'dash', 0.14); k.go(A, x - d * 56, 0.2, k.eIO); yield 0.17; k.cut(A, 'uppercut', 0.08); yield 0.08;
    A.who = 'k8b'; k.play(A, 'uppercut', 0.1, 2, 3); sx = A.x + d * 14; at = S.st.clock; k.sfx('whoosh_s', 1.1, 1); k.sfx('draw', 1.2, 0.6); mark(S, 2, function (g, X, Y) { if (!on) return; var q = clamp((S.st.clock - at) / T1, 0, 1), h = -40 - 118 * 4 * q * (1 - q); sword(g, X(mix(sx, A.x + d * 10, q)), Y(h), -PI / 2 + q * 15 * d, 0); });
    k.play(L, 'guard', 0.3, 1, 1); L.str = 0; eye(S, 1.1, (A.x + x) / 2, 7); yield 0.2; k.play(L, 'sway', 0.4, 2, 2); eye(S, 1.6, x - d * 20, 9); yield 0.06;
    k.cut(A, 'straight', 0.1); k.go(A, x - d * 30, 0.1, k.eIn); yield 0.1; k.play(L, 'gutted', 0.12, 0, 2); tap(S, L, x, -20, d, true); k.go(L, x + d * 5, 0.1); yield 0.13; k.cut(A, 'lariat', 0.11); k.go(A, L.x - d * 24, 0.1, k.eIn); yield 0.11; k.play(L, 'twisted', 0.1, 0, 2); tap(S, L, L.x, -32, d, true); k.go(L, L.x + d * 6, 0.1); yield 0.14;
    k.play(A, 'press', 0.14, 1, 2); k.play(L, 'stagger', 0.2, 2, 3); yield M.max(0.02, T1 - (S.st.clock - at)); on = false; A.who = 'k8'; k.sfx('clank', 1, 0.8); k.cut(A, 'strike', 0.12); k.go(A, L.x - d * 34, 0.12, k.eIn); yield 0.12;      // and there it is again
    stamp(S, A, L.x, -22, 0.14, 2.3, d > 0 ? 0.5 : PI - 0.5); k.blow(c, 'launch', 0, 0, d); star(S, L.x, -22, 42, d > 0 ? 0.4 : PI - 0.4, true); fly(S, L, d, 48, 20, 0.3, 'launch'); eye(S, 1.5, (A.x + L.x) / 2 + d * 14, 7); yield 0.3; down(S, L, 0.5); k.play(L, 'tumble', 0.26, 1, 4); k.go(L, L.x + d * 16, 0.26, k.eOut); L.skid = 0.26; yield 0.26; k.play(L, 'rise', 0.26); k.play(A, 'regard', 0.3, 0, 0); yield 0.2;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
