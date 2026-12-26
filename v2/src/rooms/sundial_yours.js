// SHOW ME MY RIVAL 2.0 - the Eclipse: the blows you win there, the three that meet, and the three last ones. Options and kit (R.DialKit): sundial_place.js. Flags and tools: _fort.js.
// Everything goes round, and everything is done with the stone, a shadow, or the light that comes past them. Each is played by day (black on white) and by night (bone on black).
//   By night he who is hit takes the ray: so he opens his arms a moment before your blow, and you know why.
// Shared with the deeds (sundial_deeds.js): R.Dial = D, brush tools for this page.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, WO = PR.wood, ID = 'sundial', B = R.DialKit = R.DialKit || {}, h = R.Grit.h, sfx = H.sfx, cl = H.cl;
  var S = null, k, o;
  function lend(s) { S = s; k = s.kit; o = s.o; }

  // ================================================================ poses (units: show/art/poses7.js)
  function mix(a, b) { var r = {}, q; for (q in a) r[q] = a[q]; for (q in b) r[q] = b[q]; return r; }
  function clip(n, dur, q, his, yours) { q.quiet = true; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // the flat of the blade before your face, turned a little to find the light
  clip('sy_mirror', [200, 260, 500], { loop: true, loopFrom: 1, fast: 0.08 }, null, [{ h: [-1, 9.6], n: [0, 18.4], b: 0.2, f: [6, 0], g: [-6, 0], a: [8, 12], s: 100, o: [6, 11], of: 1, r: -4 }, { h: [-2, 10], n: [-1, 19], b: 0.6, f: [6, 0], g: [-7, 0], a: [9.6, 19], s: 72, o: [10.4, 25], of: 1, fg: 1, r: 12 }, { h: [-2, 10], n: [-1, 19], b: 0.6, f: [6, 0], g: [-7, 0], a: [9.8, 19], s: 66, o: [10.8, 25], of: 1, fg: 1, r: 10 }]);
  // an arm across the slits of the mask, the other feels before him
  clip('sy_blind', [80, 160, 160], { loop: true, loopFrom: 1, fast: 0.06 }, [{ h: [-2, 14], n: [-5, 24.6], b: 1.4, f: [9, 0], g: [-7, 0], a: [-9, 18], s: 200, o: [8, 33], oe: 1, fg: 1, r: 20 }, { h: [-3, 13], n: [-8, 22.6], b: 1.8, f: [9, 1], g: [-8, 0], a: [-15, 21], s: 160, o: [6, 31], oe: 1, fg: 1, r: 26 }, { h: [-4, 13], n: [-9, 22.2], b: 1.8, f: [7, 0], g: [-9, 1.6], a: [-15, 25], s: 150, o: [6, 30.6], oe: 1, fg: 1, r: 30 }]);
  // on one edge of steel with both feet, sideways, arms out for the balance
  clip('sy_surf', [110, 110], { loop: true, fast: 0.05 }, null, [{ h: [-1, 6.6], n: [2.4, 14.6], b: -1, f: [8, 0], g: [-8, 0], k: [1, -1], a: [11, 19], s: 40, o: [-10.6, 15], oe: 1, fg: 1, r: -6 }, { h: [-1, 7.2], n: [1.6, 15.4], b: -0.7, f: [8, 0], g: [-8, 0], k: [1, -1], a: [11, 16.6], s: 26, o: [-10.6, 18.4], oe: 1, fg: 1, r: 0 }]);
  // the cloak is up over your head in both hands
  clip('sy_drape', [90, 300, 300], { loop: true, loopFrom: 1, fast: 0.05 }, null, [{ h: [-1, 9], n: [0, 17.6], f: [6, 0], g: [-6, 0], a: [8, 14], l: 0, in: 2, s: 205, o: [7, 12], of: 1, r: -8 }, { h: [0, 11.4], n: [0.6, 20.6], b: 0.4, f: [6, 0], g: [-7, 0], a: [9.4, 29], l: 0, in: 2, s: 205, o: [-8.6, 29.6], oe: 1, fg: 1, r: 14 }, { h: [0, 11.6], n: [0.4, 20.8], b: 0.5, f: [6, 0], g: [-7, 0], a: [9.6, 29.4], l: 0, in: 2, s: 205, o: [-8.8, 29.2], oe: 1, fg: 1, r: 17 }]);
  // the hem of an iron cloak in both hands, all of you behind it
  clip('sy_wrench', [80, 80, 240], { contact: 1, snap: [0.4, 0.2, 0], fast: 0.04 }, null, [{ h: [-6, 6], n: [-2, 14.6], b: -1, f: [5, 0], g: [-11, 0], a: [9, 13], l: 0, in: 2, s: 205, o: [8.6, 10], of: 1, r: -10 }, { h: [2, 6.6], n: [7, 14], b: -1, f: [10, 0], g: [-8, 0], a: [14, 19], l: 0, in: 2, s: 205, o: [13, 16], of: 1, r: 4 }, { h: [4, 8], n: [8, 16.6], b: -0.6, f: [11, 0], g: [-8, 0], a: [2, 23], l: 0, in: 2, s: 205, o: [15, 21], of: 1, r: 10 }]);
  // straight as a post, the blade straight up between both hands: a thing that throws a shadow
  clip('sy_post', [160, 700], { fast: 0.07 }, null, [{ h: [0, 10], n: [0.6, 19], f: [3, 0], g: [-4, 0], a: [6, 13], s: 74, o: [5, 11], of: 1, r: -6 }, { h: [0, 11.8], n: [0, 21], f: [2, 0], g: [-2, 0], a: [6.4, 18], s: 90, l: 27, o: [6, 15.4], of: 1, r: 0 }]);
  // he comes to it with open arms: it is the ray he wants
  clip('sy_gift', [120, 700], { fast: 0.06 }, [{ h: [0, 15], n: [-1, 26], b: 0.6, f: [6, 0], g: [-7, 0], a: [12, 20], s: 20, o: [-10, 20], r: 8 }, { h: [1, 15.6], n: [-2, 26.6], b: 1.4, f: [6, 0], g: [-7, 0], a: [17, 25], s: 30, e: 1, o: [-16, 25], oe: 1, r: 20 }], [{ h: [0, 10], n: [-0.6, 19], b: 0.6, f: [5, 0], g: [-6, 0], a: [10, 15], s: -20, o: [-8, 15], r: 8 }, { h: [0.6, 10.6], n: [-1.4, 19.4], b: 1.2, f: [5, 0], g: [-6, 0], a: [12, 19], s: -10, e: 1, o: [-11.4, 19], oe: 1, r: 18 }]);
  // nobody does anything. Only the head goes down, to look at the floor
  clip('sy_still', [700, 700], { loop: true, fast: 0.2 }, [mix(V7.stand[0], { r: -26 }), mix(V7.stand[1], { r: -28 })], [mix(P7.stand[0], { r: -26 }), mix(P7.stand[1], { r: -28 })]);
  // dizzy: the feet still go round, the hood goes the other way
  clip('sy_reel', [110, 110, 110, 110], { loop: true, fast: 0.08 }, [{ h: [2, 14], n: [6, 24], b: -1, f: [8, 0], g: [-5, 1], a: [14, 14], s: -30, o: [-9, 22], r: 14 }, { h: [0, 14.6], n: [1, 25.4], f: [-3, 0], g: [5, 2], a: [10, 12], s: -60, o: [-12, 17], r: -10 }, { h: [-2, 14], n: [-6, 24], b: 1, f: [-7, 1], g: [6, 0], a: [4, 13], s: -80, o: [-14, 24], r: -20 }, { h: [0, 14.6], n: [0, 25.4], f: [4, 2], g: [-4, 0], a: [12, 18], s: -20, o: [-10, 14], r: 6 }]);
  // pinned by the neck: his heels do not reach the ground
  clip('sy_pinned', [130, 130], { loop: true, fast: 0.05 }, [{ h: [0, 14], n: [0, 25], f: [5, 3], g: [-4, 1], a: [8, 30], l: 0, o: [-8, 30], oe: 1, e: 1, r: 14 }, { h: [0, 14], n: [0, 25], f: [2, 1], g: [-6, 4], a: [8.6, 31], l: 0, o: [-8.6, 29], oe: 1, e: 1, r: 20 }]);

  // ================================================================ brush tools. sx is a column of the picture: each stroke asks whether the page is dark where it lies
  function fill(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, w), M.max(0.5, q)); }
  var FY = 0;                                             // the floor's row of the layer that is drawn now. With sy the stone and the shade count as dark, too
  function dark(sx, sy) { if (sy !== undefined && B.page && R.Lens7.state) { var q = R.Lens7.state(), z = q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1; return B.page(90 + (sx - 90) * z, FY + (sy - FY) * z); } var w = o.sweep; return w.on ? ((w.dir < 0 ? 180 - sx : sx) < w.k * 180 ? w.to : o.dark) : o.dark; }
  function pen(sx, sy) { return dark(sx, sy) ? BO[5] : INK; }
  function page(sx, sy) { return dark(sx, sy) ? INK : BO[5]; }
  function spark(x, y, n, a, w, v) { k.spark(x, y, n, a, w, v, o.dark ? BO[5] : INK, o.dark ? BO[4] : PR.stone[1]); }
  function hoop(x, y, r, sy, t, th) { k.ring(x, y, r, sy, t, o.dark ? BO[5] : INK, th); }
  function line(a, b, c, d, th, t) { k.line(a, b, c, d, th, t, o.dark ? BO[4] : INK, o.dark ? BO[5] : INK); }
  // a dry stroke, torn, thick in its middle when q. c 0: whatever can be seen there
  function stroke(g, c, x0, y0, x1, y1, w, q, seed) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i, u, z, b = R.Grit.beat() % 3; for (i = 0; i <= n; i++) { u = i / n; if (h(i >> 1, seed || 1, b + 40) < 0.1) continue; z = M.max(1, w * (q ? M.sin(PI * (0.1 + 0.8 * u)) : 1) * (0.8 + 0.4 * h(i >> 2, seed || 1, b))); fill(g, c || pen(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u), x0 + (x1 - x0) * u - z / 2, y0 + (y1 - y0) * u - z / 2, z, z); } }
  // a filled shape with a torn edge
  function shape(g, c, p, rag, seed) {
    var n = p.length, i, j, y, lo = 1e9, hi = -1e9, xs, b = R.Grit.beat() % 3, a, z; for (i = 1; i < n; i += 2) { lo = M.min(lo, p[i]); hi = M.max(hi, p[i]); } lo = M.floor(M.max(-20, lo)); hi = M.min(600, hi); g.fillStyle = R.Pal.hex[c]; rag = rag || 0;
    for (y = lo; y < hi; y++) { xs = []; for (i = 0, j = n - 2; i < n; j = i, i += 2) if ((p[i + 1] > y + 0.5) !== (p[j + 1] > y + 0.5)) xs.push(p[i] + (y + 0.5 - p[i + 1]) / (p[j + 1] - p[i + 1]) * (p[j] - p[i])); xs.sort(function (u, v) { return u - v; }); for (i = 0; i + 1 < xs.length; i += 2) { a = M.round(xs[i] - rag * h(y >> 1, b, (seed || 0) + i)); z = M.round(xs[i + 1] + rag * h(y >> 1, b + 5, (seed || 0) + i)); if (z > a) g.fillRect(a, y, z - a, 1); } }
  }
  // his half ring by itself. a: where its back points; sy: how flat it lies
  function half(g, x, y, r, sy, a, c) { var n = M.ceil(r * 3.6), i, j, t, w, b = R.Grit.beat() % 3, C, Q; for (i = 0; i <= n; i++) { t = (i / n - 0.5) * PI; C = c || pen(x + M.cos(a + t) * r, y + M.sin(a + t) * r * sy); Q = C === INK ? BO[5] : INK; w = 1 + r * 0.34 * M.pow(M.max(0, M.cos(t)), 0.7); for (j = 0; j < w; j += 0.75) fill(g, j > w * 0.45 && j < w * 0.45 + 1 && h(i >> 1, 3, b) > 0.25 ? Q : C, x + M.cos(a + t) * (r - j), y + M.sin(a + t) * (r - j) * sy, 1, 1); } }
  // your cloak, thrown open. Its lining is the other side of the page: night by day, day by night. at(U, V) -> [x, y]; the hem hangs in long rags
  function cloth(g, at, nu, nv, sd) {
    var i, j, u, v, p, c, b = R.Grit.beat() % 3, N = o.dark ? BO[5] : INK, E = o.dark ? INK : BO[5], q, f, e; for (j = 0; j <= nu; j++) {
      u = j / nu; q = u * 6.3 + 0.3 * M.sin(u * 9); f = q - M.floor(q); if (sd === 9) f *= 0.42; e = 1 - [0.03, 0.13, 0.06, 0.2, 0, 0.1, 0.05][M.min(6, q | 0)] - (f < 0.1 || f > 0.94 ? 0.09 : 0) - 0.05 * h(j, 7, b);
      for (i = 0; i <= nv; i++) { v = i / nv; if (v > e) break; c = f < (sd === 9 ? 0.3 : 0.07 + 0.07 * v) && h(i >> 2, q | 0, sd || 1) > 0.2 ? WO[3] : f < 0.3 && h(i >> 1, j >> 1, b) > 0.5 ? WO[2] : f > 0.93 && h(i >> 2, j, b + 3) > 0.4 ? E : u < 0.02 || u > 0.98 || v < 0.03 ? WO[4] : h(i >> 1, j, b + 9) > 0.96 ? WO[2] : N; p = at(u, v); fill(g, c, p[0], p[1], 1.4, 1.4); }
    }
  }
  // a shadow that has got up: q is its actor, up how tall (below 0 it still lies). A rim, or it would be lost before the stone
  function loom(g, q, ox, fy, up) { var a = o.hour, l = o.low, x = q.x - ox, y = fy + q.y * M.min(1.5, M.abs(up)), i, e = o.dark ? BO[4] : BO[5]; if (!B.shade || M.abs(up) < 0.05) return; o.low = (M.abs(up) / 0.36 - 1.1) / 1.7; o.hour = up > 0 ? PI : 0; for (i = 0; i < 3; i++) B.shade(g, S, q, x + [-1.5, 1.5, 0][i], y - (i > 1 ? 1.5 : 0), e); B.shade(g, S, q, x, y, INK); o.hour = a; o.low = l; }
  function pt(a, i) { var s = G7.stateOf(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; }      // 11 the sword hand, 16 the other, 2 the neck
  function* over(sec, fn) { var E = R.Engine, t0 = E.time, u; for (;;) { u = M.min(1, (E.time - t0) / sec); fn(u); if (u >= 1) return; yield 0; } }

  // ================================================================ words of this room
  function near(z, x) { H.near(S, z, x); }
  function tw(q, n, v, s, e) { return R.Engine.tween(q, n, v, s, e); }
  function flip(sec, d) { if (B.flip) B.flip(S, sec, d); }
  function turn(da, sec) { if (B.round) B.round(S, da, sec); }
  function off(a) { k.halt(a); a.land = ''; a.airborne = false; a.sink = false; a.veil = false; a.deep = 0; a.y = 0; }
  function put(a, x, y) { k.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = a.y < 0; a.land = ''; }
  function thud(a, v) { off(a); k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(a.x - 7, -70, true); k.puff(a.x + 7, 70, true); k.hit.dust(a.x, 0, 0.5 + 0.7 * v); hoop(a.x, 0, 26 + 30 * v, 0.24, 0.26, 3); sfx('land', 0.9 - 0.35 * v); }
  function clang(x, y, v) { spark(x, y, 6 + v * 14 | 0, -PI / 2, 5, 200 + 90 * v); hoop(x, y, 10 + 16 * v, 1, 0.16, 3); k.hold(0.02 + 0.045 * v); k.shake(0.8 + 2 * v); k.punch(0.06 * v); }
  function grit(x, d) { spark(x, -1, 4, d > 0 ? -0.6 : PI + 0.6, 0.8, 190); }
  function state() { return R.Scenes.nfight && R.Scenes.nfight.F || {}; }
  function gift(L) { if (o.dark) { k.play(L, 'sy_gift', 0.12, 0, 1); return true; } return false; }      // by night he wants to be hit
  // f 0 the top of the stone, 1 its foot: that point of its edge on the side s ('p' left), in the world
  function rim(s, f) { var a = B.slit(S, s, 0), b = B.slit(S, s, 4), u = (f - 0.25) / 0.58; return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u }; }
  // they go round their middle for half a turn: he who stood left stands right. Nobody steps through anybody
  function* change(A, L, sec, na, nl) { var m = (A.x + L.x) / 2, ra = A.x - m, rl = L.x - m; if (na) k.play(A, na); if (nl) k.play(L, nl); k.halt(A); k.halt(L); yield* over(sec, function (u) { u = u * u * (3 - 2 * u); var c = M.cos(u * PI), s = M.sin(u * PI); A.x = A.px = m + ra * c; L.x = L.px = m + rl * c; A.y = A.deep = 11 * s; L.y = -7 * s; L.sink = L.y < -1; S.st.top = A === S.P ? 'p' : 'r'; if (u > 0.5) { A.flip = L.x < A.x; L.flip = A.x < L.x; } }); off(A); off(L); }
  // the fight is over with this blow, and it need not be he who struck that has won it: the fifth ray is the reason. Both look up at the stone
  function* fifth(A, L) {
    var w = state().over && state().over.winner, W, Z; if (!w) return false; W = w === 'p' ? S.P : S.V; Z = W === S.P ? S.V : S.P; off(W); if (Z.y < 0) off(Z); near(1, S.mid); W.flip = Z.x < W.x; Z.flip = !W.flip;
    if (W === L) { k.play(W, 'rise', 0.4); yield 0.34; k.play(W, 'sy_gift', 0.4, 0, 1); k.play(Z, 'land', 0.3); sfx('string', 0.5, 0.7); yield 0.5; k.play(Z, 'stagger', 0.6); k.go(Z, Z.x + (Z.flip ? 14 : -14), 0.5, k.eOut); yield 0.5; } else { k.play(W, 'stand'); if (Z.clip !== 'slam') k.play(Z, 'kneel', 0.4); yield 0.7; } return true;
  }
  function home(A, how) { var x = S.mid + (A === S.P ? -33 : 33), t = M.max(0.22, M.abs(x - A.x) / 150); if (M.abs(A.x - x) < 6) return 0; k.play(A, how || 'walk'); if (!how) A.haste = 1.8; k.go(A, x, t, k.eIO); return t; }
  function add(cell, id, who, flags, fn) { F.add(ID, cell, id, who, flags, function* (c, A, L, d, s) { lend(s); S.fx.back.push(function (g, ox, fy) { FY = fy; }); try { yield* fn(c, A, L, d); } finally { off(A); off(L); A.haste = L.haste = 1; A.free = L.free = false; if (o.sweep.on && !S.finish && !o.sweep.t && c.halfpage) o.sweep.on = 0; o.ring = 1; o.plate = 1; o.shade.p = o.shade.r = 1; if (B.shadow) { B.shadow(S, S.P, false); B.shadow(S, S.V, false); } } }); }

  // ================================================================ STRIKE against his FEINT

  // You run up the edge of the stone and drop off its top: one cut, as high as the page
  add('S', 'finrun', 'p', 'h', function* (c, A, L, d) {
    var s = d > 0 ? 'p' : 'r', a, n = 0, w = { k: 0, x: 0 }, top, x;
    S.fx.back.push(function (g, ox, fy) { if (w.k <= 0) return; var X = w.x - ox; stroke(g, 0, X + d * 9, fy - 330, X, fy - 2, 13 * w.k, 1, 4); stroke(g, page(X), X + d * 8, fy - 290, X, fy - 30, 2.5 * w.k, 1, 5); });
    near(1, S.mid + d * 6); k.play(L, 'tell_F', 0.2, 0, 3); k.play(A, 'sprint'); A.trail = 0.2; a = rim(s, 0.97); k.go(A, a.x - d * 10, 0.13, k.eLin); sfx('dash', 1.2, 0.7); yield 0.13;
    k.cut(L, 'feint', 0.16); k.play(A, 'wallrun'); A.free = true; A.airborne = true; A.sink = true;      // his feint is for somebody who comes along the floor
    yield* over(0.46, function (u) { var f = 0.97 - 0.64 * (0.3 * u + 0.7 * u * u), q = rim(s, f); k.halt(A); A.x = A.px = q.x - d * 10; A.y = q.y; if (u * 7 > n) { n++; sfx('step', 0.9 + n * 0.09, 0.8); sfx('stone', 1.3 + n * 0.1, 0.3); spark(q.x, q.y, 3, d > 0 ? PI : 0, 1.4, 90); } if (n === 4 && L.clip !== 'sy_still') { k.play(L, 'stand', 0.2); L.t = 0; } });
    top = A.y; k.play(A, 'leap', 0.1); A.trail = 0.3; x = L.x - d * 20; k.go(A, x, 0.26, k.eOut); k.lift(A, top - 5, 0.16, k.eOut); sfx('leap', 1.4); L.flip = d > 0; k.play(L, 'tell_G', 0.2, 0, 1); yield 0.18; k.pose(A, 'overback', 1); sfx('silence', 1, 0.7); yield 0.12; gift(L);
    k.cut(A, 'axe', 0.12); w.x = x + d * 13; k.lift(A, 0, 0.12, k.eIn); sfx('cut_big', 0.6); yield 0.05; tw(w, 'k', 1, 0.05, 'out'); yield 0.06; off(A); H.land(c, S, d); near(1.12, null); k.play(A, 'crouchland', 0.4, 1, 3); k.play(L, 'slam', 0.24, 0, 3); thud(A, 1); H.stone(S, x + d * 14, -2, 14, d); L.skid = 0.4; k.go(L, L.x + d * 16, 0.4, k.eOut); sfx('stone', 0.5); yield 0.1; tw(w, 'k', 0, 0.3, 'in'); yield 0.2; if (yield* fifth(A, L)) return;
    k.play(A, 'land', 0.24); k.play(L, 'rise', 0.3); yield 0.26; home(A); yield 0.2;
  });

  // You find the light with the flat of your blade and lay it across his mask. You come round behind it
  add('S', 'mirror', 'p', '', function* (c, A, L, d) {
    var w = { k: 0, on: 1, sw: 0 }, m = A.x, x;
    S.fx.back.push(function (g, ox, fy, t) {      // light by day is a white bar between two torn black edges; by night only light
      if (!(w.k > 0)) return; var a = pt(w.a || A, 11), n = pt(L, 2), x0 = (w.x === undefined ? a.x + d * 3 : w.x) - ox, y0 = fy + (w.y === undefined ? a.y - 9 : w.y), x1 = x0 + (n.x - ox - x0) * 2.6 * w.k, y1 = y0 + (fy + n.y - 5 + w.sw - y0) * 2.6 * w.k, q = 22 * w.k, r = o.dark ? 0 : 3; w.x = x0 + ox; w.y = y0 - fy;
      if (r) shape(g, INK, [x0, y0 - 2 - r, x1, y1 - q - r, x1, y1 + q + r, x0, y0 + 2 + r], 2.4, 3); shape(g, BO[5], [x0, y0 - 2, x1, y1 - q, x1, y1 + q, x0, y0 + 2], 1.4, 6); if (r) shape(g, INK, [x0 - d * 70, y0 - 175, x0 - d * 54, y0 - 178, x0 + 2, y0, x0 - 2, y0], 2, 8); shape(g, BO[5], [x0 - d * 67, y0 - 172, x0 - d * 57, y0 - 174, x0 + 1, y0, x0 - 1, y0], 1, 9); stroke(g, r ? BO[4] : BO[3], x0 + d * 8, y0 - 1, x1, y1 - q * 0.4, 1, 0, 12);
    });
    near(1.2); k.play(L, 'tell_F', 0.3, 0, 3); k.play(A, 'sy_mirror'); sfx('string', 1.6, 0.4); turn(-d * 0.3, 0.8); yield 0.2; k.cut(L, 'feint', 0.24); k.go(L, L.x - d * 14, 0.2, k.eIn); yield 0.14; tw(w, 'k', 1, 0.07, 'out'); sfx('lamp_on', 1.4, 0.8); sfx('glass_clink', 0.7, 0.8); sfx('clang', 1.8, 0.4); k.punch(0.1); yield 0.05;
    L.white = 14; k.play(L, 'sy_blind'); k.go(L, L.x + d * 11, 0.3, k.eOut); L.skid = 0.3; w.sw = -4; tw(w, 'sw', 5, 0.35, 'io'); yield 0.3;      // his arm goes up. He sees nothing
    tw(w, 'k', 0, 0.16, 'in'); k.play(A, 'sprint'); A.trail = 0.3; x = L.x; sfx('dash', 1.1); near(1.1, x); m = A.x; yield* over(0.26, function (u) { var a = PI * (1 - u); A.x = A.px = (m + x + d * 30) / 2 + d * M.cos(a) * (x + d * 30 - m) / 2 * d * d; A.y = A.deep = 15 * M.sin(a); A.flip = u > 0.8 ? d > 0 : d < 0; S.st.top = 'p'; }); off(A); A.flip = d > 0;
    k.play(A, 'tell_S', 0.08, 2, 3); L.flip = d > 0; k.play(L, 'sy_blind', 0, 1, 2); yield 0.1; if (gift(L)) yield 0.1; k.cut(A, 'slash2', 0.07); yield 0.07; k.arc(A, 1, 36, 1); H.land(c, S, -d); k.play(L, 'stagger', 0.4); k.go(L, L.x - d * 16, 0.3, k.eOut); L.skid = 0.3; yield 0.16; if (yield* fifth(A, L)) return; yield* change(A, L, 0.4, 'dash', 'stagger'); k.play(A, 'skid', 0.2); yield 0.12;
  });

  // He throws the ring. You are on it before it has left him: once round behind the stone, and into his back with both feet
  add('S', 'ridering', 'p', 'h', function* (c, A, L, d) {
    var q = { on: 0, x: 0, y: 0, a: 0 }, b = d > 0 ? 1 : -1, n = 0;
    function ring(g, ox, fy) { half(g, q.x - ox, fy + q.y, 22, 0.42, q.a); }
    S.fx.back.push(function (g, ox, fy) { if (q.on && !(A.veil && M.abs(q.x - o.fin.x) < 30)) { ring(g, ox, fy); if (q.t) for (var i = 0; i < 3; i++) stroke(g, 0, q.x - ox + q.t * (14 + i * 7), fy + q.y - 2 + i * 3, q.x - ox + q.t * (34 + i * 16), fy + q.y - 3 + i * 4, 3 - i * 0.6, 1, i + 30); } });
    near(1.05, S.mid); k.play(L, 'tell_F', 0.2, 0, 3); yield 0.16; k.cut(L, 'hurl', 0.16); yield 0.14; o.ring = 0; q.on = 1; q.x = L.x - d * 26; q.y = -14; sfx('ring_out', 0.6); sfx('whoosh_s', 0.7); k.play(A, 'leap', 0.08); sfx('leap', 1.3); k.hop(A, A.x + d * 2, 20, 0.2, -10); tw(q, 'x', A.x + d * 2, 0.16, 'lin'); tw(q, 'y', -9, 0.16); yield 0.17;
    k.halt(A); k.play(A, 'sy_surf'); A.free = true; sfx('clang', 1.3, 0.8); sfx('string', 0.8, 0.8); clang(A.x, -8, 0.25); k.play(L, 'stand', 0.2);
    B.orbit(S, A, -b * 0.77, -b * (2 * PI - 1.2), 0.98, [47, 62], function (u) { return u * (0.55 + 0.45 * u); }); turn(b * 1.1, 1); near(1, S.mid); yield* over(0.98, function (u) { var x0 = q.x, v; q.x = A.x; q.y = A.y - 1; A.flip = q.x < x0; q.t = q.x < x0 ? 1 : -1; A.y -= 8 * M.sin(PI * M.min(1, u * 1.02)) * 0; q.a += 0.5; if (u * 9 > n) { n++; sfx('string', 0.6 + n * 0.08, 0.4); sfx(n & 1 ? 'whoosh_f' : 'whoosh_s', 0.7 + n * 0.05, 0.35); } v = u > 0.36 && u < 0.62; if (v && L.clip !== 'sy_still') { k.play(L, 'sy_still'); L.flip = d < 0; } if (u > 0.72 && L.flip === d < 0 && L.clip === 'sy_still') { L.flip = d > 0; k.play(L, 'stand', 0.1); } });      // he looks for you on the wrong side of it
    off(A); A.flip = d > 0; k.play(A, 'leap', 0.05); if (gift(L)) L.flip = d < 0; q.on = 1; k.lift(A, -20, 0.08); k.go(A, L.x + d * 34, 0.08, k.eLin); yield 0.07; k.cut(A, 'kick', 0.05); k.go(A, L.x + d * 27, 0.05, k.eLin); tw(q, 'x', L.x - d * 90, 0.3, 'lin'); tw(q, 'y', -34, 0.3); yield 0.05;
    H.land(c, S, -d); q.on = 0; L.flip = d < 0; sfx('shove', 0.7); k.play(L, 'flung', 0.3, 0, 5); L.trail = 0.3; k.hop(L, L.x - d * 40, 26, 0.32); k.play(A, 'flip', 0.3, 1, 5); k.hop(A, A.x + d * 8, 22, 0.32); yield 0.32; off(A); off(L); thud(L, 0.6); k.play(L, 'crouchland', 0.3, 1, 3); k.play(A, 'land', 0.2); q.on = 0; clang(L.x - d * 12, -18, 0.3); o.ring = 1; if (yield* fifth(A, L)) return; yield* change(A, L, 0.42, 'sprint', 'skid'); yield 0.05;
  });

  // ================================================================ GUARD against his STRIKE: and the page turns over

  // You pull your cloak up before the sky, and it is night. (By night you pull it away, and it is day.) He has cut a piece of cloth
  add('G', 'cloaknight', 'p', 'h', function* (c, A, L, d) {
    var w = { k: 0, f: 0, x: A.x, y: -30, on: 1 }, x = A.x, c1;
    S.fx.front.push(function (g, ox, fy, t) {
      if (!(w.k > 0) || !w.on) return; var X = w.x - ox, K = w.k, e = w.f, W = 18 + 20 * K, Y = fy - 35 - 6 * K * (1 - e) + 30 * e, n = 46 + 40 * K;
      cloth(g, function (u, v) {      // held in two hands, filled from below: it stands up like a sail, higher than he can leap. Then it comes down over his blade
        var a = u - 0.5, r = v * (26 + 74 * K), up = K * (1 - 2 * e), x = X + a * (W + r * (0.95 - 0.35 * e)) + d * r * 0.42 * K * (1 - e), y = Y + 8 * M.cos(a * 3) * (e - 0.5) - r * 0.95 * up;
        return [x + 4 * M.sin(t * 13 - v * 7 + u * 4) * v, M.min(fy + 5 - 9 * M.cos(a * 3) * e * (1 - v), y + 3.4 * M.sin(t * 16 + u * 9 - v * 3) * v)]; }, n * 1.9 | 0, n * 1.3 | 0, 3);
    });
    near(1.1); k.play(L, 'leap', 0.12); L.trail = 0.3; sfx('leap', 0.6); k.hop(L, A.x + d * 46, 30, 0.4); k.play(A, 'sy_drape', 0.2, 0, 0); w.k = 0.12; yield 0.18; k.cut(L, 'strike', 0.24); k.play(A, 'sy_drape'); sfx('curtain', 0.7); sfx('whoosh_s', 0.5); tw(w, 'k', 1, 0.2, 'out'); yield 0.17;
    A.hidden = true; k.halt(A); put(A, L.x + d * 30, 0); A.flip = d > 0; yield 0.07; off(L); k.arc(L, 1, 40, 1); thud(L, 0.6); sfx('cut_big', 0.8); tw(w, 'f', 1, 0.36, 'io'); tw(w, 'x', L.x - d * 14, 0.36, 'io'); k.hold(0.05); yield 0.12;      // his blade goes in at the top and there is nobody in it
    sfx('silence', 1, 0.7); k.play(L, 'stand', 0.16); yield 0.12; A.hidden = false; k.play(A, 'tell_S', 0.1, 1, 3); S.st.top = 'p'; near(1.2, L.x + d * 4); if (gift(L)) L.flip = d < 0; yield 0.12; k.cut(A, 'pommel', 0.07); k.go(A, L.x + d * 27, 0.07, k.eIn); yield 0.07;
    flip(0.26, d); H.land(c, S, -d); near(1, S.mid); c1 = L.x; k.play(L, 'launch', 0.3); k.hop(L, L.x - d * 26, 16, 0.3); L.trail = 0.2; k.play(A, 'land', 0.2); yield 0.3; w.on = 0; off(L); k.play(L, 'crouchland', 0.24, 1, 2); L.skid = 0.2; if (yield* fifth(A, L)) return; k.puff(x, 0, true); yield* change(A, L, 0.42, 'dash', 'stagger'); yield 0.06;
  });

  // You slide under the iron of his cloak, take it by the hem, and turn him like a top. He spins until the page has gone round with him
  add('G', 'top', 'p', '', function* (c, A, L, d) {
    var w = { on: 0, a: 0, v: 0, tip: 0 }, x, n = 0;
    S.fx.front.push(function (g, ox, fy) {      // the plate that swings: wide, a line, wide. The scarf goes round it
      if (!w.on) return; var X = L.x - ox, q = M.cos(w.a), i; if (B.plate) B.plate(g, X, fy + L.y + 1, 62, 8 + 44 * M.abs(q), w.tip); for (i = 0; i < 5; i++) { q = w.a * 1 + i * 0.5; stroke(g, PR.cloth[i & 1 ? 3 : 4], X + M.cos(q) * 13, fy + L.y - 38 + M.sin(q) * 4 - w.tip * 0, X + M.cos(q + 0.5) * 15, fy + L.y - 38 + M.sin(q + 0.5) * 5, 3.5 - i * 0.5, 0, i); }
      for (i = 0; i < 4; i++) { q = w.a * 0.7 + i * 1.57; stroke(g, 0, X + M.cos(q) * 40, fy + 1 + M.sin(q) * 10, X + M.cos(q + 0.8) * 42, fy + 1 + M.sin(q + 0.8) * 11, 3, 1, i + 9); }
    });
    near(1.15); k.play(L, 'tell_S', 0.2, 0, 3); k.play(A, 'low', 0.2, 0, 1); yield 0.18; k.cut(L, 'strike', 0.2); k.go(L, L.x - d * 24, 0.2, k.eIn); yield 0.12; k.play(A, 'slide', 0.3); sfx('dash', 1.2); A.trail = 0.15; x = L.mx1; k.go(A, x - d * 20, 0.16, k.eOut); S.st.top = 'p'; for (; n < 3; n++) { grit(A.x + d * 9, -d); yield 0.05; }
    k.arc(L, 1, 42, 1); sfx('whoosh_s', 0.6); sfx('stone', 0.6, 0.7); yield 0.03; k.play(A, 'sy_wrench', 0.12, 0, 0); sfx('lock', 0.7); sfx('clank', 0.6); near(1.3, L.x); yield 0.16; if (gift(L)) yield 0.1; k.cut(A, 'sy_wrench', 0.06); yield 0.06;      // the hem, in both hands
    flip(0.26, d); H.land(c, S, d); sfx('ring_out', 0.5); sfx('yank', 0.6); w.on = 1; w.v = 34; o.plate = 0; k.play(L, 'whirl'); near(1, S.mid + d * 14); x = L.x; k.halt(L); k.go(A, A.x - d * 14, 0.3, k.eOut);
    yield* over(0.86, function (u) { L.x = L.px = x + d * (60 * M.sin(u * PI * 0.62) - 10 * u); L.y = L.deep = 10 * M.sin(u * PI * 1.6) * (1 - u); w.a += w.v * R.Engine.dt * (1 - 0.72 * u) || 0.4 * (1 - 0.7 * u); w.tip = u > 0.5 ? (u - 0.5) * 0.7 * M.sin(u * 24) : 0; if (u * 10 > n - 3) { n++; sfx('whoosh_f', 1.3 - n * 0.06, 0.4); if (n & 1) sfx('string', 0.9 - n * 0.04, 0.3); grit(L.x, M.cos(w.a)); } });
    w.on = 0; o.plate = 1; off(L); k.play(L, 'sy_reel'); k.go(L, L.x + d * 6, 0.3); near(1.15, null); k.play(A, 'land', 0.2); yield 0.34; k.play(L, 'slam', 0.24, 0, 3); L.flip = d > 0; yield 0.08; thud(L, 0.7); if (yield* fifth(A, L)) return; k.play(A, 'stand', 0.2); yield 0.2; k.play(L, 'rise', 0.3); home(A); yield 0.26;
  });

  // His ring comes for your neck. You take it on your blade, let it run round the steel like a hoop, and give it back: it nails him to the stone
  add('G', 'hoopback', 'p', '', function* (c, A, L, d) {
    var q = { on: 0, x: 0, y: 0, a: 0, r: 17, s: 1 }, n = 0, fx = o.fin.x + d * 6, u0;
    S.fx.front.push(function (g, ox, fy) { if (!q.on) return; if (q.on === 2) { var t = pt(A, 11); q.x = t.x + d * 3 + M.cos(q.a) * 11; q.y = t.y - 15 + M.sin(q.a) * 5; } half(g, q.x - ox, fy + q.y, q.r, q.s, q.a, q.on === 3 ? BO[5] : 0); });
    near(1.1); k.play(L, 'tell_S', 0.2, 0, 3); k.play(A, 'tell_G', 0.2, 0, 2); yield 0.18; k.cut(L, 'hurl', 0.14); k.go(L, fx + d * 16, 0.18); yield 0.14; o.ring = 0; q.on = 1; q.x = L.x - d * 26; q.y = -32; tw(q, 'x', A.x + d * 11, 0.16, 'lin'); tw(q, 'y', -30, 0.16); tw(q, 'a', -d * 5, 0.16); sfx('whoosh_s', 0.7); sfx('ring_out', 0.8); yield 0.14; k.play(A, 'sy_post', 0.06, 0, 1); yield 0.03;
    q.on = 2; q.s = 0.42; clang(A.x + d * 8, -34, 0.6); sfx('clang', 0.7); k.go(A, A.x - d * 8, 0.3, k.eOut); A.skid = 0.3; near(1.25, A.x + d * 20); k.play(L, 'stand', 0.3); yield* over(0.56, function (u) { q.a = -d * (5 + 26 * u - 6 * u * u); if (u * 6 > n) { n++; sfx('string', 0.7 + n * 0.13, 0.5); sfx('ring_out', 1 + n * 0.1, 0.3); spark(q.x, q.y, 3, -PI / 2, 5, 120); } });      // round, and round, and faster
    if (gift(L)) yield 0.06; k.cut(A, 'slash2', 0.09); near(1.05, S.mid); yield 0.08; q.on = 1; q.s = 1; q.a = d > 0 ? 0 : PI; q.x = A.x + d * 26; q.y = -34; u0 = L.x; tw(q, 'x', L.x, 0.08, 'lin'); tw(q, 'y', -30, 0.08); sfx('whoosh_f', 0.5); yield 0.07;
    q.on = 0; flip(0.24, d); H.land(c, S, d); k.play(L, 'sy_pinned'); put(L, fx, -20); L.y = -20; L.airborne = true; L.flip = d > 0; sfx('stone', 0.5); sfx('crack', 0.7); H.stone(S, fx, -48, 16, d); k.shake(5); q.on = 3; q.x = fx + d; q.y = -53; q.a = -PI / 2; q.r = 14; hoop(fx, -53, 34, 1, 0.24, 4); near(1.2, fx); k.play(A, 'land', 0.3);
    yield* over(0.62, function (u) { L.y = -20 + 1.6 * M.sin(u * 40) * (1 - u); }); if (state().over) { q.on = 0; } sfx('yank', 0.8); sfx('stone', 0.9); H.stone(S, fx, -44, 8, -d); q.on = 0; o.ring = 1; k.lift(L, 0, 0.13, k.eIn); yield 0.13; off(L); k.play(L, 'crouchland', 0.3, 1, 3); thud(L, 0.4); near(1.05, null); if (yield* fifth(A, L)) return; yield 0.16; k.play(L, 'skid', 0.3); k.go(L, S.mid + d * 33, 0.26, k.eOut); home(A); yield 0.26;
  });

  // ================================================================ FEINT against his GUARD

  // You walk behind the stone. On the right your cloak comes out, on the end of your sword. You come out on the left
  add('F', 'behindstone', 'p', 'h', function* (c, A, L, d) {
    var w = { k: 0, on: 1 }, b = d > 0 ? 1 : -1, s = d > 0 ? 'r' : 'p', n;
    S.fx.back.push(function (g, ox, fy, t) {
      if (!(w.k > 0) || !w.on) return; var e = rim(s, 0.8), X = e.x - ox + d * (30 * w.k - 14), Y = fy - 52 + (w.f || 0) * 50, xe = e.x - ox - d * 6; if (!w.f) stroke(g, 0, xe, Y + 8, X + d * 10, Y - 3, 2, 0, 3);
      g.save(); g.beginPath(); if (d > 0) g.rect(xe + 5, 0, 200, 700); else g.rect(-20, 0, xe + 15, 700); if (!w.f) g.clip(); cloth(g, function (u, v) { var z = (u - 0.5) * (8 + 20 * M.min(1, v * 2.4)); return [X + z + 3 * M.sin(t * 7 - v * 4) * v, Y - 7 + v * (43 - 34 * (w.f || 0)) + 3 * (u - 0.5) * (u - 0.5) * 9 * (1 - v)]; }, 40, 56, 9); g.restore();
    });
    near(1, S.mid); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_F', 0.12, 0, 2); yield 0.12; k.play(A, 'sprint'); A.trail = 0.1; sfx('dash', 0.9); B.orbit(S, A, -b * 0.77, -b * PI, 0.52, 47); A.flip = d > 0; turn(b * 0.5, 0.8); for (n = 0; n < 5; n++) { sfx('step', 1.2 - n * 0.1, 0.7 - n * 0.1); if (n === 2) A.flip = d < 0; yield 0.1; }
    A.hidden = true; k.play(L, 'guard', 0.2, 1, 2); L.flip = d > 0; sfx('silence', 1, 0.8); yield 0.24; k.play(L, 'tell_G', 0.16, 0, 1); tw(w, 'k', 1, 0.36, 'io'); sfx('curtain', 1.2, 0.6); yield 0.2; L.flip = d < 0; k.go(L, L.x - d * 8, 0.12); k.play(L, 'guard', 0.16, 0, 2); sfx('guard_up', 0.8); near(1.1, S.mid + d * 12); yield 0.3;      // there you are, he thinks
    A.hidden = false; k.play(A, 'stalk'); A.flip = d < 0; B.orbit(S, A, -b * PI, -b * 0.35, 0.56, 47, function (u) { return u; }); S.st.top = 'p'; yield 0.18; A.flip = d < 0; k.play(A, 'sprint'); sfx('step', 1.4, 0.3); yield 0.2; w.f = 0; tw(w, 'f', 1, 0.2, 'in'); sfx('curtain', 0.9, 0.5); yield 0.19; off(A); near(1.3, L.x - d * 12); A.flip = d < 0; A.y = 0; k.go(A, L.x - d * 40, 0.08); k.play(A, 'stand', 0.1); k.play(L, 'stand', 0.2); sfx('tick', 0.7); yield 0.26;      // a rag. And a breath on his neck
    L.flip = d > 0; k.play(L, 'tell_G', 0.1, 0, 0); gift(L); yield 0.08; k.cut(A, 'thrust', 0.08); k.go(A, L.x - d * 32, 0.08, k.eIn); yield 0.08; H.land(c, S, d); near(1.05); k.play(L, 'gutted', 0.3); k.go(L, L.x + d * 22, 0.3, k.eOut); L.skid = 0.3; w.on = 0; yield 0.24; if (yield* fifth(A, L)) return; k.play(L, 'land', 0.24); home(A, 'skid'); yield 0.22;
  });

  // You walk round him. He turns with you, his guard up, faster, and faster. You stop. He does not
  add('F', 'windup', 'p', '', function* (c, A, L, d) {
    var x = L.x, a = PI, n = 0, w = { a: 0, on: 0, v: 0 }, t = [], x0;
    S.fx.back.push(function (g, ox, fy) { var i; for (i = 1; i < t.length; i++) if (h(i, 3, R.Grit.beat() % 3) > 0.2) stroke(g, 0, t[i - 1][0] - ox, fy + 2 + t[i - 1][1], t[i][0] - ox, fy + 2 + t[i][1], 1 + 3 * i / t.length, 0, i); });      // the track you have worn round him
    S.fx.front.push(function (g, ox, fy) { if (w.on && B.plate) B.plate(g, L.x - ox, fy + 1, 60, 9 + 40 * M.abs(M.cos(w.a)), 0.06 * M.sin(w.a * 0.5)); });
    near(1.1, x); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'stalk'); x0 = d * (x - A.x); turn(d * 1.4, 1.6);
    yield* over(1.36, function (u) {
      var e = 0.2 * u + 0.8 * u * u * u, r = x0 + (50 - x0) * M.min(1, u * 3), z; a = PI + 4 * PI * e; A.x = A.px = x + d * r * M.cos(a); A.y = -M.sin(a) * 13; A.deep = A.y; A.sink = A.y < -1; S.st.top = A.y > 0 ? 'p' : 'r'; A.flip = x < A.x; L.flip = A.x < L.x; t.push([A.x, A.y]); if (t.length > 26) t.shift(); if (u > 0.4 && A.clip !== 'sprint') { k.play(A, 'sprint'); A.trail = 0.2; } if (u > 0.72 && !w.on) { w.on = 1; o.plate = 0; k.play(L, 'whirl'); } w.a = a * 1.2; z = M.floor(a / PI * 2); if (z > n) { n = z; sfx('step', 0.8 + u * 0.7, 0.6); sfx('whoosh_f', 0.6 + u * 0.8, 0.2 + 0.4 * u); if (u > 0.5) grit(L.x, M.cos(a) * d); } });
    off(A); A.flip = d < 0; k.go(A, x - d * 46, 0.1, k.eOut); k.play(A, 'skid', 0.16); A.skid = 0.16; yield 0.14; k.play(A, 'stand'); sfx('silence', 1, 0.5); near(1.25, x - d * 8); yield* over(0.5, function (u) { w.a += 0.55 * (1 - 0.6 * u); if (u > 0.9) L.flip = d > 0; });      // and he is still guarding himself against somebody who comes round
    w.on = 0; o.plate = 1; k.play(L, 'sy_reel'); sfx('string', 0.5, 0.5); yield 0.24; if (gift(L)) L.flip = d > 0; k.cut(A, 'bigboot', 0.12); k.go(A, x - d * 34, 0.12, k.eIn); yield 0.12; H.land(c, S, d); sfx('shove', 0.8); near(1); k.play(L, 'flung', 0.3, 0, 4); L.trail = 0.3; k.hop(L, L.x + d * 34, 20, 0.34); yield 0.34; off(L); k.play(L, 'slam', 0.2, 1, 4); thud(L, 0.6); if (yield* fifth(A, L)) return; k.play(A, 'land', 0.2); yield 0.14; k.play(L, 'rise', 0.3); home(A); yield 0.26;
  });

  // You stay. Your shadow goes. Halfway to him it gets up off the floor, taller than you, and he guards himself against it. Then you come
  add('F', 'sendshadow', 'p', '', function* (c, A, L, d) {
    var T, x = L.x, w = { up: -0.4, on: 0 }, n = 0; S.fx.back.push(function (g, ox, fy) { if (w.on) loom(g, T, ox, fy, w.up); });
    near(1.05); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'sy_still'); B.hand(S, 0, 0.24); yield 0.26; T = B.shadow(S, A, true); w.on = 1; o.shade.p = 0; T.flip = d < 0; k.play(T, 'walk'); T.haste = 1.7; k.go(T, x - d * 36, 0.66, k.eLin); sfx('lie', 0.7, 0.6); near(1.1, S.mid); for (; n < 3; n++) { sfx('hunt_step', 0.8 - n * 0.08, 0.7); if (n === 1) { tw(w, 'up', 1.5, 0.4, 'io'); sfx('water_rise', 0.6, 0.5); } yield 0.22; }
    k.play(T, 'tell_S', 0.26, 0, 3); k.play(L, 'tell_G', 0.2, 0, 1); k.go(L, x + d * 5, 0.2); L.flip = d > 0; sfx('charge', 1.3, 0.3); yield 0.3; k.cut(T, 'strike', 0.1); k.play(L, 'guard', 0.1, 1, 2); yield 0.1; sfx('whoosh_s', 0.5, 0.7); sfx('clash_g', 0.4, 0.3); k.play(L, 'deflect', 0.4, 0, 1); tw(w, 'up', -0.4, 0.2, 'in'); yield 0.1;      // it goes through him like cold air. That was all it was for
    S.st.top = 'p'; k.play(A, 'sprint'); A.trail = 0.4; sfx('dash', 1.1); k.hop(A, x - d * 22, 38, 0.28); yield 0.16; gift(L); k.cut(A, 'axe', 0.11); yield 0.12; off(A); w.on = 0; H.land(c, S, d); hoop(L.x, -30, 30, 1, 0.18, 3); near(1.05); k.play(L, 'stagger', 0.4); k.go(L, x + d * 18, 0.3, k.eOut); L.skid = 0.3; k.play(A, 'land', 0.24); yield 0.18; B.shadow(S, A, false); o.shade.p = 1; if (yield* fifth(A, L)) return; home(A, 'skid'); yield 0.24;
  });

  // ================================================================ the same from both. c.won says whose it is

  // Two half circles, one from each. They meet, and it is one ring. It turns between you, and whoever it lets go first
  add('SS', 'fullring', 'x', 'h', function* (c, A, L, d) {
    var m = (A.x + L.x) / 2, w = { k: 0, a: 0, r: 33, on: 1, s: 1.15 }, n = 0;
    S.fx.front.push(function (g, ox, fy) { if (!w.on || !(w.k > 0)) return; var i, j, e, a, q, X = m - ox, Y = fy - 36, C, N = 116, b = R.Grit.beat() % 3; for (e = o.dark ? 0 : 1; e >= 0; e--) for (j = 0; j < 2; j++) for (i = 0; i < N * w.k; i++) { a = w.a + j * PI + i / N * PI - PI / 2; q = (2 + 6 * M.sin(i / N * PI)) * w.s; if (i % 3 === 0) C = pen(X + M.cos(a) * w.r, Y + M.sin(a) * w.r); if (h(i >> 1, j, b) < 0.08) continue; if (e) { q += 2.4; fill(g, C === INK ? BO[5] : INK, X + M.cos(a) * (w.r - q / 2 + 1.2) - q / 2, Y + M.sin(a) * (w.r - q / 2 + 1.2) - q / 2, q, q); continue; } fill(g, C, X + M.cos(a) * (w.r - q / 2) - q / 2, Y + M.sin(a) * (w.r - q / 2) - q / 2, q, q); if (i % 3 && j) fill(g, C === INK ? BO[5] : INK, X + M.cos(a) * (w.r - q * 0.5), Y + M.sin(a) * (w.r - q * 0.5), 1, 1); } });
    near(1.1); k.play(A, 'tell_S', 0.2, 0, 3); k.play(L, 'tell_S', 0.2, 0, 3); yield 0.2; k.cut(A, 'spincut', 0.14); k.cut(L, 'spincut', 0.14); k.go(A, m - d * 30, 0.14, k.eIn); k.go(L, m + d * 30, 0.14, k.eIn); sfx('swing', 0.7); yield 0.07; tw(w, 'k', 1, 0.09, 'out'); yield 0.08; clang(m, -33, 1); sfx('big_bell', 1.1, 0.8); sfx('ring_out', 0.6); near(1.3, m); k.play(A, 'press'); k.play(L, 'press'); turn(d * 0.8, 1.1);
    yield* over(0.78, function (u) { w.a = -d * (3 * u + 13 * u * u * u); w.r = 33 + 2 * M.sin(u * 50) * u; if (u * 8 > n) { n++; sfx('string', 0.5 + n * 0.09, 0.4); spark(m + M.cos(w.a) * 33, -36 + M.sin(w.a) * 33, 4, w.a, 1, 160); k.shake(0.5 + u * 2); A.skid = L.skid = 0.1; } });
    if (!c.won) { tw(w, 'r', 90, 0.24, 'out'); tw(w, 's', 0.2, 0.24); sfx('ring_out', 0.9); k.play(A, 'skid', 0.3); k.play(L, 'skid', 0.3); k.go(A, m - d * 48, 0.3, k.eOut); k.go(L, m + d * 48, 0.3, k.eOut); c.fire(); yield 0.24; w.on = 0; yield 0.12; return; }
    k.play(A, 'slide', 0.2, 0, 2); near(1.1, m); m += 0; yield 0.05; w.a = d > 0 ? 0 : PI; gift(L); yield 0.06; k.cut(A, 'lariat', 0.07); sfx('whoosh_s', 0.6); n = m; yield* over(0.09, function (u) { m = n + d * 24 * u; }); H.land(c, S, d); near(1); tw(w, 's', 0.1, 0.3); k.play(L, 'flung', 0.34, 0, 5); L.trail = 0.3; k.hop(L, L.x + d * 26, 30, 0.38); yield* over(0.34, function (u) { m = n + d * (24 + 50 * u); w.a += d * 0.3; w.r = 33 + 12 * u; }); w.on = 0; off(L); k.play(L, 'crouchland', 0.3, 1, 3); thud(L, 0.5); if (yield* fifth(A, L)) return; k.play(A, 'land', 0.2); yield 0.12; home(A); home(L, 'skid'); yield 0.26;
  });

  // Nobody gives way, so neither does the page: half of it is day and half of it night, and the edge between them trembles where your blades touch
  add('GG', 'halfpage', 'x', 'h', function* (c, A, L, d) {
    var w = o.sweep, m = (A.x + L.x) / 2, was = o.dark, goes = c.won && (state().dark ? 1 : 0) !== (was ? 1 : 0), i, z;
    near(1.05, m); k.play(A, 'guard', 0.2, 0, 2); k.play(L, 'guard', 0.2, 0, 2); k.go(A, m - d * 24, 0.3, k.eIO); k.go(L, m + d * 24, 0.3, k.eIO); yield 0.28; k.play(A, 'press'); k.play(L, 'press'); clang(m, -28, 0.8); sfx('clash_g', 0.6); near(1, m); c.halfpage = 1;
    w.on = 1; w.dir = d; w.to = was ? 0 : 1; w.k = 0; tw(w, 'k', 0.5, 0.16, 'out'); sfx('eclipse', 0.8); sfx('big_bell', 0.6, 0.6); B.hand(S, o.hour + PI * d, 1.2); yield 0.2; for (i = 0; i < 8; i++) { z = [0.45, 0.57, 0.43, 0.6, 0.41, 0.52, 0.47, 0.5][i]; tw(w, 'k', z, 0.09, 'io'); z = (z - 0.5) * 60; k.go(A, m - d * (24 - z * 0.6), 0.09); k.go(L, m + d * (24 + z * 0.6), 0.09); A.skid = L.skid = 0.1; spark(m + d * z, -28, 4, -PI / 2, 5, 150); sfx(i & 1 ? 'stone' : 'string', 0.5 + i * 0.05, 0.5); k.shake(0.6 + i * 0.2); yield 0.095; }
    if (!c.won) { tw(w, 'k', 0, 0.24, 'in'); c.fire(); k.play(A, 'skid', 0.3); k.play(L, 'skid', 0.3); k.go(A, m - d * 42, 0.28, k.eOut); k.go(L, m + d * 42, 0.28, k.eOut); yield 0.26; w.on = 0; yield 0.06; return; }
    sfx('silence', 1, 0.5); k.play(A, 'heave', 0.2, 0, 1); yield 0.12;      // and then somebody shuts the book
    tw(w, 'k', goes ? 1 : 0, 0.15, 'in'); k.go(A, m - d * 8, 0.15, k.eIn); k.go(L, m + d * 30, 0.15, k.eIn); yield 0.15; if (goes) o.dark = w.to; w.on = 0; w.k = 0; H.land(c, S, d); sfx('curtain_fall', 0.6); sfx('big_bell', o.dark ? 0.45 : 0.9, 0.7); k.shake(5); turn(d * 0.6, 0.6); k.play(L, 'launch', 0.3); k.hop(L, L.x + d * 24, 14, 0.3); L.trail = 0.3; yield 0.3; off(L); k.play(L, 'skid', 0.3); L.skid = 0.3; if (yield* fifth(A, L)) return; k.play(A, 'land', 0.24); home(A); yield 0.24;
  });

  // You both stand quite still and look at the floor. There your shadows, grown longer than you are tall, have it out
  add('FF', 'shadowfight', 'x', '', function* (c, A, L, d) {
    var a, l, m = (A.x + L.x) / 2, i, one = [['slash2', 'parry'], ['spincut', 'parry'], ['thrust', 'sway'], ['kick', 'stagger']], w = { up: -0.4, on: 0, dn: 0 };
    S.fx.back.push(function (g, ox, fy) { if (!w.on) return; loom(g, l, ox, fy, w.up * (1 - w.dn)); loom(g, a, ox, fy, w.up); });
    near(1, m); k.play(A, 'sy_still'); k.play(L, 'sy_still'); B.hand(S, 0, 0.2); sfx('lie', 0.5, 0.6); yield 0.22; a = B.shadow(S, A, true); l = B.shadow(S, L, true); w.on = 1; o.shade.p = o.shade.r = 0; B.hand(S, PI, 0.4); tw(w, 'up', -1.5, 0.36, 'io'); sfx('water_rise', 0.5, 0.6); yield 0.3;
    k.play(a, 'tell_S', 0.12, 0, 3); k.play(l, 'tell_G', 0.12, 0, 2); yield 0.12; for (i = 0; i < 4; i++) { k.cut(i & 1 ? l : a, one[i][0], 0.11); k.go(a, m - d * (i & 1 ? 26 : 18), 0.11); k.go(l, m + d * (i & 1 ? 18 : 26), 0.11); yield 0.11; k.play(i & 1 ? a : l, one[i][1], 0.16, 0, 2); sfx(['clash_f', 'clash_s', 'whoosh_f', 'hit'][i], 0.45, 0.6); spark(m, 42, 7, PI / 2, 5, 130); k.shake(1); yield 0.13; }      // above them not a finger moves
    if (!c.won) { c.fire(); tw(w, 'up', -0.4, 0.26, 'in'); k.go(a, A.x, 0.24); k.go(l, L.x, 0.24); k.play(a, 'skid', 0.2); k.play(l, 'skid', 0.2); yield 0.26; k.play(A, 'land', 0.2); k.play(L, 'land', 0.2); yield 0.1; return; }
    k.play(a, 'overback', 0.14, 0, 1); k.play(l, 'stagger', 0.3); sfx('silence', 1, 0.4); yield 0.15; k.cut(a, 'axe', 0.07); k.go(a, l.x - d * 24, 0.07); yield 0.07; k.hold(0.06); sfx('cut_big', 0.5, 0.8); tw(w, 'dn', 1, 0.24, 'in'); gift(L); yield 0.1; H.land(c, S, d); sfx('string', 0.4); near(1.12, m); k.play(L, 'gutted', 0.4); k.go(L, L.x + d * 9, 0.3, k.eOut); yield 0.3;      // it is he up here who bleeds
    k.go(a, A.x, 0.2); k.play(a, 'stand'); tw(w, 'up', -0.4, 0.22, 'in'); yield 0.22; w.on = 0; o.shade.p = o.shade.r = 1; if (yield* fifth(A, L)) return; k.play(L, 'stagger', 0.3); k.play(A, 'stand', 0.2); yield 0.2;
  });

  // ================================================================ THE LAST BLOW. Three ways in; then the light behind the stone has it all (burn)
  function last(cell, id, fn) { [cell, cell + cell].forEach(function (q) { add(q, id, 'p', 'hz', function* (c, A, L, d) { S.st.top = 'p'; o.fin.auto = 0; yield* fn(c, A, L, d, q.length > 1); yield* burn(c, A, L, d); }); }); }
  // Nothing is left but white, and on it two black lines. One of them stands, one does not
  function* burn(c, A, L, d) {
    var w = { on: 1, k: 0, tip: 0, p: 1 }, ray = o.rays.p >= 5, xa = A.x, xl = L.x, q;
    S.fx.front.push(function (g, ox, fy) { if (!w.on) return; var X = xa - ox, Y = xl - ox, a = w.tip * d * 1.5, n = 62 * w.p; fill(g, BO[5], 0, 0, 180, 700); stroke(g, INK, X, fy - 44 * w.p, X + 0.5, fy, 3.4 - w.k * 1.6, 0, 1); stroke(g, INK, Y + M.sin(a) * n, fy - M.cos(a) * n, Y, fy, 4 - w.k * 2, 0, 2); if (ray) stroke(g, PR.stone[3], 90, fy - 230 * (1 - w.k), 90, fy - 230 * (1 - w.k) * 0.4, 1.4, 1, 3); });
    o.flash = 1; sfx('final_blow'); sfx('silence', 1, 1); sfx('glass_storm', 0.5, 0.5); k.shake(6); H.near(S, 1, S.mid); k.halt(A); k.halt(L); if (ray) { o.fin.side = 'p'; o.fin.crack = 1; } yield 0.2; tw(w, 'k', 1, 0.6); yield 0.42; tw(w, 'tip', 1, 0.44, 'in'); sfx('string', 0.35, 0.6); yield 0.46; sfx('land', 0.5, 0.7); yield 0.26;
    off(A); off(L); put(A, S.mid - 28 * d); put(L, S.mid + 36 * d); A.flip = d < 0; L.flip = d > 0; k.play(A, 'crouchland', 0.7, 2, 4); k.play(L, 'slam', 0.1, 4, 4); w.on = 0; o.flash = 0; sfx('eclipse', 1.4, 0.5); if (ray) { sfx('guard_break', 0.4); sfx('stone', 0.4); yield 0.24; tw(o.fin, 'down', 1, 0.72, function (u) { return u * u * u; }); yield 0.7; o.fin.down = 1; k.shake(8); k.kick(0, 8); sfx('door_burst', 0.5); sfx('stone', 0.35); hoop(S.mid - 50, 0, 90, 0.2, 0.4, 5); for (xa = 0; xa < 6; xa++) k.puff(S.mid - 30 - xa * 18, -30, true); H.stone(S, S.mid - 40, -4, 26, -1); yield 0.4; } else yield 0.5;
    q = S.settle; S.settle = function* () { S.settle = q; S.over = 'p'; };      // nobody goes back to his place after this
  }

  // Up the stone once more. But this time you do not drop on him: you cut the stone, from the top down, and what was behind it comes through
  last('S', 'fifthslit', function* (c, A, L, d, tie) {
    var s = 'p', a, n = 0, w = { k: 0, u: 0 }, q0 = null, q1;
    S.fx.front.push(function (g, ox, fy) { if (!(w.u > 0)) return; var p = rim(s, 0.06), q = rim(s, 0.06 + 0.9 * w.u), X = p.x + 16, i, x0 = X - ox, y0 = fy + p.y + 8, x1 = o.fin.x - 6 - ox, y1 = fy + (p.y + 8) * (1 - w.u) - 10 * w.u, e = 2 + 6 * w.u; x1 = x0 + (x1 - x0) * w.u; stroke(g, BO[5], x0, y0, x1, y1, e, 1, 3); if (w.k > 0) { q = L.x - ox; if (!o.dark) shape(g, INK, [x0 - 3, y0, x1 + 4, y1 + 5, q + 26 * w.k, fy + 3, q - 24 * w.k, fy + 3], 3, 4); shape(g, BO[5], [x0, y0, x1, y1, q + 21 * w.k, fy + 1, q - 19 * w.k, fy + 1], 2, 6); for (i = 0; i < 6; i++) stroke(g, BO[3], x0 + i, y0 + 10 + i * 14, q - 12 + i * 6, fy - 8, 1, 0, i); } });
    near(1, S.mid); if (d < 0) yield* change(A, L, 0.34, 'sprint', 'skid'); if (tie) { k.cut(A, 'strike', 0.12); k.cut(L, 'strike', 0.12); k.go(A, S.mid - 20, 0.12); k.go(L, S.mid + 20, 0.12); yield 0.12; clang(S.mid, -30, 0.9); yield 0.08; }
    k.play(L, 'tell_S', 0.24, 0, 3); a = rim(s, 0.97); k.play(A, 'sprint'); k.go(A, a.x - 10, 0.14); yield 0.14; k.cut(L, 'slash2', 0.12); k.go(L, S.mid + 22, 0.12); k.play(A, 'wallrun'); A.free = true; A.airborne = A.sink = true; A.trail = 0.3; yield* over(0.4, function (u) { var q = rim(s, 0.97 - 0.93 * u); A.x = A.px = q.x - 10; A.y = q.y; if (u * 7 > n) { n++; sfx('step', 0.9 + n * 0.1, 0.8); spark(q.x, q.y, 3, PI, 1.4, 90); } });
    k.play(L, 'stand', 0.2); L.flip = true; k.play(A, 'leap', 0.1); k.lift(A, A.y - 18, 0.18, k.eOut); k.go(A, A.x + 22, 0.2); sfx('leap', 1.5); yield 0.2; k.pose(A, 'overback', 1); sfx('silence', 1, 1); sfx('tick', 0.5); yield 0.24;
    k.cut(A, 'axe', 0.05); yield 0.04; q0 = A.y; sfx('cut_big', 0.5); sfx('crack', 0.4); q1 = A.x; yield* over(0.36, function (u) { u = u * u * 0.4 + u * 0.6; w.u = u; A.y = q0 * (1 - u); A.x = A.px = q1 + (o.fin.x - 14 - q1) * u; k.shake(1 + 3 * u); if ((u * 12 | 0) !== n) { n = u * 12 | 0; sfx('stone', 0.5 + u * 0.5, 0.6); spark(A.x + 8, A.y - 6, 5, -PI / 2, 2.4, 180); } }); off(A); k.play(A, 'crouchland', 0.3, 1, 2);      // through all of it
    k.play(L, 'sy_blind'); sfx('lamp_on', 0.5); tw(w, 'k', 1, 0.14, 'out'); sfx('end_merciful', 1, 0.4); yield 0.28; H.land(c, S, 1); k.play(L, 'sy_gift', 0.1, 0, 1); k.hold(0.08); yield 0.14;
  });

  // You stand still, your blade upright: you are the hand of the clock now. He runs into the hour that you show
  last('G', 'gnomon', function* (c, A, L, d, tie) {
    var w = { l: 0, a: 0 }, n, x;
    S.fx.back.push(function (g, ox, fy) { if (!(w.l > 0)) return; var X = A.x + d * 6 - ox, i, e; e = w.l * 150; shape(g, o.dark ? BO[5] : INK, [X - 3, fy + 1, X + d * e, fy + 2 + 30 * w.a, X + d * e, fy + 6 + 30 * w.a, X + 3, fy + 5], 1.4, 3); for (i = 0; i < 5; i++) stroke(g, o.dark ? BO[3] : PR.stone[3], X + d * (20 + i * 26), fy + 8, X + d * (24 + i * 26), fy + 16, 2, 0, i); });
    near(1.05); if (tie) { k.play(A, 'guard', 0.14, 0, 2); k.play(L, 'guard', 0.14, 0, 2); yield 0.24; } k.play(L, 'tell_S', 0.3, 0, 3); k.go(L, L.x + d * 34, 0.34, k.eOut); k.play(A, 'sy_post'); sfx('string', 0.7, 0.6); k.go(A, S.mid - d * 40, 0.3); yield 0.4; sfx('silence', 1, 0.7); near(1.1, S.mid);
    // the fin's own shadow comes round and stops where yours is
    B.hand(S, d * 1.45, 0.5); k.play(L, 'sprint'); L.trail = 0.3; sfx('dash', 0.6); x = L.x; k.go(L, A.x + d * 96, 0.42, k.eIn); for (n = 0; n < 4; n++) { sfx('tick', 0.6 + n * 0.1, 0.9); sfx('step', 0.6 + n * 0.08); grit(L.x, d); yield 0.105; }
    k.cut(L, 'spincut', 0.22); k.hop(L, A.x + d * 44, 24, 0.24); sfx('whoosh_s', 0.5); yield 0.12; k.ts(0.3); yield 0.03; k.ts(1); tw(w, 'l', 1, 0.09, 'out'); sfx('cut_big', 0.6); sfx('big_bell', 0.8); yield 0.08; clang(A.x + d * 14, -36, 1); H.land(c, S, d); L.y = -14; k.play(L, 'gutted', 0.3); tw(w, 'a', -0.4, 0.2); k.hold(0.1); line(L.x - d * 6, 2, L.x + d * 4, -70, 6, 0.24); yield 0.16;      // it is only the shadow of a blade. It is enough
  });

  // He throws his ring at you and you step out of its way. You look at the floor. He looks at the floor. It goes round behind the stone
  last('F', 'comesround', function* (c, A, L, d, tie) {
    var q = { on: 0, x: 0, y: 0, a: 0, r: 17, z: 1 }, n = 0, T, x, b = d > 0 ? 1 : -1;
    function ring(g, ox, fy) { half(g, q.x - ox, fy + q.y, q.r, 1, q.a); if (n > 1) stroke(g, 0, q.x - ox + (q.v || 0) * 14, fy + q.y - 8, q.x - ox + (q.v || 0) * 40, fy + q.y - 9, 3, 1, 5); }
    S.fx.back.push(function (g, ox, fy) { if (q.on && q.z < 0 && M.abs(q.x - o.fin.x) > 30) ring(g, ox, fy); }); S.fx.front.push(function (g, ox, fy) { if (q.on && q.z >= 0) ring(g, ox, fy); });
    near(1.05, S.mid); if (tie) { k.play(A, 'sy_still'); k.play(L, 'sy_still'); yield 0.24; } k.play(L, 'tell_S', 0.24, 0, 3); k.play(A, 'stand'); yield 0.22; k.cut(L, 'hurl', 0.16); yield 0.14; o.ring = 0; q.on = 1; q.x = L.x - d * 26; q.y = -24; sfx('whoosh_s', 0.6); sfx('ring_out', 0.6); k.play(A, 'sway', 0.4); k.go(A, A.x - d * 6, 0.2); tw(q, 'x', A.x - d * 40, 0.24, 'lin'); yield* over(0.24, function () { q.a -= d * 0.5; }); sfx('string', 0.6, 0.5);
    k.play(A, 'sy_still'); B.hand(S, d * 0.5, 0.3); o.shade.p = 1.7; T = B.shadow(S, A, true); k.play(T, 'stalk'); k.go(T, L.x - d * 42, 0.8, k.eLin); near(1, S.mid); x = A.x - d * 40; k.play(L, 'sy_still'); sfx('hunt_step', 0.8, 0.5); turn(b * 0.7, 1);      // your shadow is what he watches
    yield* over(0.94, function (u) { var a = PI * (0.05 + 1.95 * u) - PI / 2 * 0, z; a = u * PI; z = M.sin(a); n = 2; q.v = 1; q.x = x + (L.x + d * 62 - x) * (1 - M.cos(a)) / 2; q.z = u > 0.86 ? 1 : -1; q.r = 17 - 6 * z; q.y = -22 - 13 * z; q.v = -d; q.a -= d * 0.45; if (u > 0.5 && T.clip !== 'tell_S') { k.play(T, 'tell_S', 0.3, 0, 3); k.play(L, 'low', 0.3, 0, 0); } if ((u * 8 | 0) !== q.n) { q.n = u * 8 | 0; sfx('string', 0.5 + u * 0.7, 0.2 + 0.5 * u); } });
    A.flip = d < 0; k.play(A, 'stand', 0.2); L.flip = d < 0; k.play(L, 'stand', 0.1); sfx('tick', 0.5); sfx('silence', 1, 0.6); near(1.25, L.x); k.ts(0.4); x = q.x; yield* over(0.09, function (u) { q.x = x + (L.x + d * 6 - x) * u; q.y = -24; q.v = d; }); k.ts(1); B.shadow(S, A, false); H.land(c, S, -d); sfx('clang', 0.5); sfx('big_bell', 1.2, 0.7); hoop(L.x, -26, 40, 1, 0.24, 5); k.play(L, 'bentback', 0.1, 0, 1); k.hold(0.1); yield 0.14; q.on = 0;      // he hears it, and turns to it: it is his
  });

  mixin({ fill: fill, stroke: stroke, shape: shape, half: half, cloth: cloth, pt: pt, lend: lend }); function mixin(q) { var n, D = R.Dial = R.Dial || {}; for (n in q) D[n] = q[n]; }      // the deeds' file is read before this one
})(globalThis.RIVAL = globalThis.RIVAL || {});
