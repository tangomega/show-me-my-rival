// SHOW ME MY RIVAL 2.0 - the Icehouse: how he comes over the black water, the blows he wins, and the two ways you lose. See v2/LOOK.md, ice_place.js for the options.
// A = him, L = you, d the way from him to you (-1: you have the left end). e = the way this kind slides you both (R.IceRoom.OUT): Strike right, Guard left and away, Feint left and towards us.
// He skates, you do not. Nobody takes a step. Every blow ends in out(): both of them glide one field the way of its kind.
(function (R) {
  'use strict';
  var PI = Math.PI, M = Math, F = R.Fort, H = F.H, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q = R.Pal.R7, INK = Q.night[0], RED = Q.cloth, WOOD = Q.wood, MT = R.Grit.stain.HUES[0], ID = 'ice';
  if (!F) return;
  var I = null;                                                                   // R.IceRoom: ice_place.js comes after this file
  var S, k, st, cam, o, T = 0, FX = null;
  var sfx = H.sfx, near = function (z, x) { H.near(S, z, x); }, jump = function (z, x) { H.jump(S, z, x); }, loose = function (z) { H.loose(S, z); }, cl = H.cl;
  function lend(s) { I = R.IceRoom; S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; T = 0; FX = { tr: [], sp: [], cr: [], im: [] }; }

  // ================================================================ bodies (units and letters: show/art/poses7.js)
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  function mix(a, b) { var r = {}, n; for (n in a) r[n] = a[n]; for (n in b) r[n] = b[n]; return r; }
  // --- he: lying forward on one edge, the other leg far behind
  clip('ih_skate', [240, 200, 240, 200], { loop: true, fast: 0.12, quiet: false }, [
    { h: [-2, 11], n: [10.4, 16], b: -0.5, f: [5, 0], g: [-20, 7], a: [-12, 15], s: 186, o: [15, 8], of: 1, fg: 1, r: 6 }, { h: [-1, 9.6], n: [11, 14.4], b: -0.8, f: [5, 0], g: [-10, 3], a: [-12, 13], s: 184, o: [8, 7], of: 1, fg: 1, r: 8 },
    { h: [-2, 11], n: [10.4, 16], b: -0.5, g: [5, 0], f: [-20, 7], a: [-10, 17], s: 190, o: [-4, 15], fg: 1, r: 6 }, { h: [-1, 9.6], n: [11, 14.4], b: -0.8, g: [5, 0], f: [-10, 3], a: [-11, 14], s: 186, o: [4, 9], fg: 1, r: 8 }]);
  // a deep edge, one hand on the ice
  clip('ih_carve', [200, 200], { loop: true, fast: 0.14, quiet: false }, [{ h: [-4, 8], n: [7.4, 10.6], b: -0.8, f: [3, 0], g: [-22, 3], a: [-9, 19], s: 164, o: [15, 0.6], of: 1, fg: 1, r: 12 }, { h: [-4, 7.4], n: [7.6, 9.8], b: -1, f: [3, 0], g: [-22, 2], a: [-10, 18], s: 168, o: [15, 0.6], of: 1, fg: 1, r: 14 }]);
  // on one heel, sitting on it, the other leg straight out ahead
  clip('ih_low', [180, 180], { loop: true, fast: 0.1, quiet: false }, [{ h: [-6, 5.6], n: [1, 14], b: -1, f: [15, 2], g: [-3, 0], a: [-15, 10], s: 176, o: [11, 9], of: 1, r: 0 }, { h: [-6, 5.2], n: [1.4, 13.4], b: -1.2, f: [15, 1.6], g: [-3, 0], a: [-15, 9], s: 178, o: [11, 8], of: 1, r: -2 }]);
  // bent back over nothing while the skates go on
  clip('ih_lean', [120, 300, 300], { loop: true, loopFrom: 1, fast: 0.1, snap: [0.3, 0, 0], quiet: false }, [{ h: [0, 13], n: [-4, 23], b: 1, f: [9, 0], g: [-8, 0], a: [-12, 18], s: 190, o: [-7, 24], r: 14 }, { h: [3, 8.6], n: [-8.6, 9.6], b: 1.6, f: [14, 0], g: [-6, 0], a: [-19, 7], s: 184, o: [-14, 15], oe: 1, r: 66 }, { h: [3, 8.2], n: [-8.8, 9], b: 1.8, f: [14, 0], g: [-6, 0], a: [-19, 6.4], s: 184, o: [-14, 14.4], oe: 1, r: 70 }]);
  // both blades across: he sits back against his own speed
  clip('ih_brake', [70, 260, 260], { loop: true, loopFrom: 1, fast: 0.07, snap: [0.4, 0, 0], quiet: false }, [{ h: [-3, 11], n: [0, 22], b: 0, f: [9, 0], g: [1, 0], a: [-12, 24], s: 150, o: [9, 20], of: 1, r: 0 }, { h: [-9, 9], n: [-12, 19.6], b: 0.6, f: [9, 0], g: [3, 0], a: [-20, 25], s: 146, o: [0, 22], of: 1, r: 14 }, { h: [-9, 9.4], n: [-11.6, 20], b: 0.6, f: [9, 0], g: [3, 0], a: [-20, 25.6], s: 148, o: [0, 22], of: 1, r: 12 }]);
  // the top: flat from the lifted boot to the point of the sword, turning
  function camel(y) { return { h: [0, 14], n: [9.6, 18], b: -0.4, f: [1, 0], g: [-19, 16], a: [18, 21], s: 2, o: [-3, 23], fg: 1, r: 0, y: y }; }
  clip('ih_top', [60, 60, 60, 60], { loop: true, fast: 0.05, quiet: false }, [camel(0), camel(90), camel(180), camel(270)], [0, 90, 180, 270].map(function (y) { return { h: [0, 9], n: [y > 180 ? -2.4 : 1.6, 17], b: 0.6, f: [3, 0], g: [-6, 3], a: [y > 90 && y < 200 ? -10 : 11, 15], s: y > 90 && y < 200 ? 186 : -4, o: [y > 90 && y < 200 ? 10 : -10, 17], y: y, r: 10 }; }));
  // in the air: a nail that turns
  function nail(y) { return { h: [0, 17], n: [0, 28.4], b: 0, f: [1.4, 1], g: [-1.4, 2.4], a: [4, 25], s: 82, e: 1, o: [-3, 25], r: 0, y: y }; }
  clip('ih_axel', [45, 45, 45, 45], { loop: true, fast: 0.04, quiet: false }, [nail(0), nail(90), nail(180), nail(270)]);
  // down on one long edge, open like a wing
  clip('ih_wing', [90, 400, 400], { loop: true, loopFrom: 1, fast: 0.1, quiet: false }, [{ h: [-1, 8.4], n: [5, 17.6], b: -0.8, f: [2, 0], g: [-15, 4], a: [-13, 17], s: 176, o: [13, 19], of: 1, r: 0 }, { h: [-1, 12.6], n: [5.4, 22.4], b: -0.4, f: [2, 0], g: [-20, 9], a: [-14, 24], s: 170, o: [16, 25], of: 1, r: 2 }, { h: [-1, 12.2], n: [5.6, 22], b: -0.4, f: [2, 0], g: [-20, 8.6], a: [-14, 23.6], s: 170, o: [16, 24.6], of: 1, r: 2 }]);
  // he holds you by one hand and is the middle of the circle
  function pivot(y) { return { h: [-6, 8], n: [-9, 18.4], b: 0.8, f: [6, 0], g: [-10, 0], a: [-16, 13], s: 196, o: [7, 13], of: 1, r: 6, y: y }; }
  clip('ih_pivot', [200, 200], { loop: true, fast: 0.08, quiet: false }, [pivot(0), pivot(-18)]);
  // one hand behind him in your hood
  clip('ih_tow', [220, 220], { loop: true, fast: 0.1, quiet: false }, [{ h: [-1, 10.4], n: [9.6, 17], b: -0.6, f: [9, 0], g: [-13, 1], a: [12, 12], s: -10, o: [-9, 8], oe: 1, r: 4 }, { h: [0, 9.6], n: [10.6, 15.8], b: -0.8, f: [9, 0], g: [-15, 2], a: [12, 11], s: -10, o: [-9, 7.4], oe: 1, r: 4 }]);
  // the sword goes into the ice; one straight finger; the sole that waits
  clip('ih_plant', [90, 500], { contact: 1, fast: 0.05, snap: [0.4, 0], quiet: false }, [{ h: [-1, 15], n: [1, 26.4], b: 0.4, f: [7, 0], g: [-9, 0], a: [6, 38], s: 270, e: 1, o: [4, 36], of: 1, r: -4 }, { h: [0, 9.6], n: [5, 19.4], b: -1.2, f: [8, 0], g: [-11, 0], a: [13, 21], s: 270, o: [12, 18], of: 1, r: -8 }]);
  clip('ih_finger', [260, 80, 700], { contact: 1, fast: 0.07, snap: [0.5, 0, 0], quiet: false }, [{ h: [-1, 15.4], n: [-1, 26.6], b: 0.4, f: [5, 0], g: [-6, 0], a: [-10, 16], s: 206, o: [8, 26], of: 1, r: 2 }, { h: [1, 15], n: [4, 25.6], b: -0.4, f: [6, 0], g: [-8, 0.6], a: [-10, 16], s: 208, o: [19, 23.6], of: 1, r: -6 }, { h: [1, 15], n: [3.6, 25.8], b: -0.4, f: [6, 0], g: [-8, 0], a: [-10, 16], s: 208, o: [17, 24], of: 1, r: -6 }]);
  clip('ih_sole', [160, 400], { loop: true, loopFrom: 1, fast: 0.07, quiet: false }, [{ h: [-2, 15], n: [-5, 25.6], b: 0.6, f: [9, 9], g: [-1, 0], a: [-14, 15], s: 200, o: [-9, 17], r: 4 }, { h: [-2, 15.4], n: [-9, 25], b: 0.8, f: [18, 21], g: [-1, 0], a: [-17, 14], s: 196, o: [-13, 17], r: 10 }]);
  clip('ih_stamp', [150, 60, 300], { contact: 1, fast: 0.05, snap: [0.4, 0, 0], quiet: false }, [{ h: [-1, 16], n: [-1.6, 27], b: 0.4, f: [7, 11], g: [-2, 0], a: [-10, 16], s: 206, o: [6, 21], of: 1, r: 0 }, { h: [0, 13], n: [2, 23.6], b: -0.6, f: [9, 0], g: [-4, 0], a: [-11, 15], s: 204, o: [8, 14], of: 1, r: -8 }, { h: [0, 13.6], n: [1.6, 24.4], b: -0.4, f: [9, 0], g: [-4, 0], a: [-11, 15], s: 204, o: [7, 15], of: 1, r: -8 }]);
  // upright, on both edges, hands behind him: this is how he looks at things
  clip('ih_calm', [800, 800], { loop: true, fast: 0.14 }, [{ h: [0, 16.4], n: [1, 27.6], b: 0, f: [4, 0], g: [-3, 0], a: [-7, 15], s: 214, o: [-5, 15], r: -8 }, { h: [0, 16.2], n: [1.2, 27.3], b: 0, f: [4, 0], g: [-3, 0], a: [-7, 14.8], s: 214, o: [-5, 15], r: -12 }]);
  clip('ih_knock', [140, 80, 120, 80, 200], { fast: 0.06, quiet: false }, [23, 26, 23, 26, 23].map(function (y, i) { return { h: [0, 15.6], n: [3, 26], b: -0.4, f: [6, 0], g: [-6, 0], a: [-9, 15], s: 208, o: [i & 1 ? 17 : 13, y], of: 1, r: -14 }; }));
  // --- you: no skates
  clip('ih_belly', [140, 140], { loop: true, fast: 0.06, quiet: false }, null, [{ h: [-6, 3.4], n: [3.4, 5], b: -0.6, f: [-17, 1], g: [-15, 4], a: [13, 2], s: 8, o: [11, 6], of: 1, r: 14 }, { h: [-6, 3.4], n: [3.4, 5.6], b: -0.8, f: [-16, 4], g: [-17, 1], a: [13, 3.4], s: 4, o: [12, 3], of: 1, r: 20 }]);
  clip('ih_back', [130, 130], { loop: true, fast: 0.06, quiet: false }, null, [{ h: [1, 3], n: [-8.6, 5], b: 0.4, f: [12, 10], g: [10, 14], a: [-13, 12], s: 150, o: [-5, 15], r: 26 }, { h: [1, 3], n: [-8.6, 5.6], b: 0.6, f: [10, 14], g: [13, 9], a: [-12, 14], s: 140, o: [-8, 14], r: 22 }]);
  // feet that go everywhere, and arms that go round
  clip('ih_scrab', [75, 75, 75, 75], { loop: true, fast: 0.05, quiet: false }, null, [
    { h: [-3, 7.4], n: [3, 14.4], b: -0.8, f: [9, 0], g: [-10, 2], a: [-11, 17], s: 160, o: [11, 19], of: 1, r: -4 }, { h: [-2, 7.8], n: [-2, 16], b: 0.8, f: [4, 3], g: [-3, 0], a: [-7, 23], s: 110, o: [8, 11], of: 1, r: 6 },
    { h: [-3, 7.2], n: [2, 14.6], b: -0.6, f: [-9, 0], g: [9, 2], a: [9, 20], s: 60, o: [-10, 16], r: -4 }, { h: [-1, 7.8], n: [-3, 15.6], b: 1, f: [-2, 3], g: [5, 0], a: [2, 25], s: 84, o: [-9, 9], r: 10 }]);
  clip('ih_splits', [260, 200, 200], { loop: true, loopFrom: 1, fast: 0.08, quiet: false }, null, [{ h: [0, 8], n: [1, 16.4], b: 0, f: [6, 0], g: [-6, 0], a: [-10, 15], s: 160, o: [10, 14], of: 1, r: -10 }, { h: [0, 7], n: [0.8, 16.4], b: 0.2, f: [17, 0], g: [-17, 0], a: [-12, 22], s: 140, o: [12, 21], of: 1, r: -6 }, { h: [0, 6.4], n: [-0.8, 15.8], b: 0.4, f: [17, 0], g: [-17, 0], a: [-11, 24], s: 126, o: [12, 19], of: 1, r: 2 }]);
  // by one hand, flat over the ice, the head a finger above it
  clip('ih_flat', [160, 160], { loop: true, fast: 0.06, quiet: false }, null, [{ h: [-6, 6.4], n: [3, 4.6], b: 0.8, f: [-18, 6], g: [-16, 9.4], a: [-6, 13], s: 170, o: [13, 9], of: 1, r: 50 }, { h: [-6, 6.8], n: [3, 4.8], b: 1, f: [-17.6, 8.6], g: [-17, 6], a: [-7, 12], s: 176, o: [13, 9], of: 1, r: 56 }]);
  // the edge under the ribs, ten fingers, and the legs in the water already
  clip('ih_claw', [200, 170, 200, 170], { loop: true, fast: 0.08, quiet: false }, null, [
    { h: [-9, -1], n: [0, 4], b: -0.6, f: [-15, -10], g: [-11, -11], a: [13, 1], l: 0, o: [8, 1], of: 1, r: 22 }, { h: [-9, -1.4], n: [-0.6, 3.6], b: -0.8, f: [-13, -11], g: [-14, -9], a: [8, 1], l: 0, o: [13, 2], of: 1, r: 14 },
    { h: [-9, -1], n: [0, 4], b: -0.6, f: [-11, -11], g: [-15, -10], a: [8, 2.4], l: 0, o: [13, 1], of: 1, r: 24 }, { h: [-9, -1.4], n: [-0.6, 3.6], b: -0.8, f: [-14, -9], g: [-13, -11], a: [13, 2.4], l: 0, o: [8, 1], of: 1, r: 14 }]);
  clip('ih_still', [900, 900], { loop: true, fast: 0.2 }, null, [{ h: [2, 3], n: [-8.6, 3], b: 0, f: [14, 0], g: [10, 5], a: [-10, 1], l: 0, o: [-14, 5], r: 80 }, { h: [2, 3], n: [-8.6, 3.4], b: 0, f: [14, 0], g: [10, 5], a: [-10, 1], l: 0, o: [-14, 5], r: 80 }]);

  // ================================================================ drawn by hand: cut ice, thrown ice
  function fill(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, w, h); }
  function rn(i, j) { return R.Grit.h(i, j, 41); }
  function dots(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.hypot(x1 - x0, y1 - y0))), i; for (i = 0; i <= n; i++) fill(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w); }
  // what a skate leaves: p = [x, y, ...]. ink on the white, and one light edge beside it. w at its middle
  function groove(g, ox, fy, p, w, tone) {
    var i, n = p.length, u; for (i = 0; i + 3 < n; i += 2) { if (M.abs(p[i + 2] - p[i]) > 40) continue; u = M.min(1, i / 16, (n - i) / 10 + 0.4); dots(g, tone === undefined ? MT[1] : tone, p[i] - ox, fy + p[i + 1] + 1, p[i + 2] - ox, fy + p[i + 3] + 1, M.max(1, w * u)); }
    if (tone === undefined) for (i = 0; i + 3 < n; i += 6) fill(g, MT[6], p[i] - ox, fy + p[i + 1] + 1 + w, 2, 1);
  }
  // ice thrown up by a blade: from x, y towards d, h high
  function spray(x, y, d, h, life) { FX.sp.push({ x: x, y: y || 0, d: d, h: h, t: T, l: life || 0.5, s: M.random() * 90 | 0 }); }
  function drawSpray(g, ox, fy) {
    var q, i, j, u, a, n, r, x, y, w, px, py, b;
    for (j = 0; j < FX.sp.length; j++) {
      q = FX.sp[j]; u = (T - q.t) / q.l; if (u >= 1 || u < 0) continue; n = 12 + q.h * 0.5 | 0;
      for (i = 0; i < n; i++) {
        a = 0.1 + 1.2 * M.pow((i + rn(i, q.s)) / n, 1.3); r = q.h * (0.4 + 0.8 * rn(i, q.s + 7)) * (1 - M.pow(1 - M.min(1, u * 1.5), 3)); x = q.x + q.d * M.cos(a) * r * 1.3; y = q.y - M.sin(a) * r + u * u * q.h * 0.9; if (y > q.y + 4) y = q.y + 4;
        // a splinter: long while it flies, a crumb when it falls; black on the side away from the light, so that white is seen on white
        w = (4 + 10 * rn(i, q.s + 3)) * (1 - u) * M.min(1, r / 9); px = q.d * M.cos(a) * w; py = -M.sin(a) * w + u * w; b = i % 4 ? 1.5 : 2.5; if (u > 0.75 && i & 1) continue;
        dots(g, INK, x - px - ox + 1, fy + y - py + 1.5, x - ox + 1, fy + y + 1.5, b); dots(g, MT[i % 5 ? 6 : 4], x - px - ox, fy + y - py, x - ox, fy + y, b);
      }
    }
  }
  // a break that runs from one point to another while q.k goes 0 .. 1
  function crack(g, ox, fy, q) { var n = 9, i, u, x = q.x0, y = q.y0, a, b; for (i = 1; i <= n * q.k; i++) { u = i / n; a = q.x0 + (q.x1 - q.x0) * u; b = q.y0 + (q.y1 - q.y0) * u + (i < n ? (rn(i, q.s || 1) - 0.5) * 5 : 0); dots(g, INK, x - ox, fy + y, a - ox, fy + b, q.w || 2); if (i % 3 === 0) dots(g, INK, a - ox, fy + b, a - ox + 7, fy + b + (rn(i, 5) - 0.5) * 16, 1); x = a; y = b; } }
  // a skate that draws while it runs: call the answer to stop it
  function trace(a, w) { var q = { a: a, p: [], w: w || 1.5, on: true }; FX.tr.push(q); return q; }
  function tick(dt) { T += dt * R.Engine.timeScale; FX.tr.forEach(function (q) { var n = q.p.length, a = q.a; if (!q.on || a.hidden) return; if (a.y < -4) return; if (!n || M.hypot(a.x - q.p[n - 2], a.y - q.p[n - 1]) > 2.5) q.p.push(a.x, a.y); if (n > 500) q.p.splice(0, 2); }); }
  function drift() { var a = R.IceRoom.state(), q = FX.at || (FX.at = [a.u, a.v]); return q[1] - a.v + 0.2 * (q[0] - a.u); }      // rows the floe has gone since the move began: what is cut into it goes with it
  function under(g, ox, fy) { fy += drift(); FX.tr.forEach(function (q) { groove(g, ox, fy, q.p, q.w); }); FX.cr.forEach(function (q) { crack(g, ox, fy, q); }); }

  // the mark of a hit: black strokes thrown out of one point, bone inside, so that it is seen on the white as well
  var BONE = MT[6], rnd = rn, dash = dots;
  function star(g, x, y, d, t, sd) { var i, a, l, r, w, u = t / 0.2, q; for (i = 0; i < 9; i++) { q = rnd(i, sd); a = (i - 4) * (0.16 + 0.09 * q) + (i & 1 ? 0.12 : -0.1); r = 3 + (10 + 34 * q) * u; l = (i & 1 ? 12 : 22 + 26 * q) * M.min(1, t / 0.035) * (1 - u) * (1 - 0.13 * M.abs(i - 4)); if (l < 3) continue; for (w = 0; w < l; w += 2) { q = 4.5 * (1 - w / l) * (1 - u * 0.7) + 0.6; dash(g, INK, x + d * M.cos(a) * (r + w), y + M.sin(a) * (r + w), x + d * M.cos(a) * (r + w + 1), y + M.sin(a) * (r + w + 1), q); if (q > 2.6) dash(g, BONE, x + d * M.cos(a) * (r + w), y + M.sin(a) * (r + w), x + d * M.cos(a) * (r + w + 1), y + M.sin(a) * (r + w + 1), q - 2.2); } } }
  function drawStars(g, ox, fy) { FX.im.forEach(function (q) { var u = T - q.t; if (u >= 0 && u < 0.2) star(g, q.x - ox, fy + q.y, q.d, u, q.s); }); }

  // ================================================================ words that several moves use
  function add(cell, id, flags, fn) {
    F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); var tk = st.tick; st.tick = function (dt) { if (tk) tk(dt); tick(dt); A.drift = L.drift = 0; };
      S.fx.back.push(under); S.fx.front.push(drawSpray); S.fx.front.push(drawStars); trace(A, 1.5);
      try { yield* fn(c, A, L, d, H.sgn(R.IceRoom.OUT(cell)[0])); } finally { st.tick = tk; A.airborne = L.airborne = false; A.land = L.land = ''; A.y = L.y = 0; o.splashX = null; o.splashY = 0; }
    });
  }
  function off(a) { k.halt(a); a.land = ''; a.airborne = false; a.sink = false; a.y = 0; }
  function put(a, x, y) { k.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = a.y < 0; a.land = ''; }
  function scrape(p, v) { sfx('whoosh_s', p || 1, (v || 0.6) * 0.8); sfx('clash_s', (p || 1) * 0.42, (v || 0.6) * 0.6); }      // steel along ice
  function chip(x, y, n, d) { st.fx.burst('shard', x, y, n, { dir: d > 0 ? -0.6 : PI + 0.6, spread: 1.5, speed: 1.4, colors: [INK, MT[5], MT[6], MT[4]] }); }
  function thud(a, v) { off(a); k.shake(2 + 4 * v); k.kick(0, 5 * v); chip(a.x, -2, 5 + v * 10 | 0, 1); chip(a.x, -2, 5 + v * 10 | 0, -1); sfx('land', 1.1 - 0.3 * v); sfx('stone', 1.6 - 0.5 * v, 0.6); if (v > 1) { sfx('crack', 0.7); if (o.cracks.length < 9) o.cracks.push(a.x); } }
  function tap(L, y, dir) { FX.im.push({ x: L.x - dir * 4, y: L.y + y, d: dir, t: T, s: T * 97 | 0 }); L.white = 30; L.hurt = 0.1; k.hold(0.045); k.kick(dir * 4, 1); k.shake(2.2); k.spark(L.x, y, 10, dir > 0 ? -0.4 : PI + 0.4, 1.5, 260, 23, 21); sfx('hit', 1, 0.7); }
  // once or more round cx: he is before you while y is over 0, behind you while it is under
  function* round(A, cx, rx, a0, a1, t, ry, fn, both) {
    var n = M.max(4, M.round(t / 0.03)), i, u, a, x; for (i = 1; i <= n; i++) { u = i / n; a = a0 + (a1 - a0) * u; a -= 0.34 * M.sin(2 * a); x = (typeof cx === 'function' ? cx() : cx) + M.cos(a) * (typeof rx === 'function' ? rx(u) : rx); if (!both) A.flip = x < A.x; A.x = A.px = x; A.y = M.sin(a) * (ry || 11); A.airborne = false; st.top = (A.y > 0) === (A === S.P) ? 'p' : 'r'; if (fn) fn(u, i); yield t / n; }
  }
  function ang(d) { return d > 0 ? PI : 0; }                                                    // where he stands on the circle about you when you are d of him
  // the blow, and the ice goes with it
  function hit(c, d) { var L = c.L; H.land(c, S, d); FX.im.push({ x: L.x - d * 5, y: L.y - 20, d: d, t: T, s: 5 }); k.hold(0.09); k.punch(0.12); k.shake(4.5); sfx('hit', 0.6, 0.9); I.slide(S); }
  function drowned(c) { var f = R.Scenes.nfight && R.Scenes.nfight.F; return !!(c.fatal && f && f.over && f.over.by === 'water'); }
  // both glide one field on. how: { a: his clip, l: yours, t, up: how you get on your feet }
  function* out(c, A, L, d, e, how) {
    var t = how.t || 0.55, ax = S.mid - d * 33, lx = S.mid + d * 33, i, n = 6, w = drowned(c), pass = (ax - A.x) * (lx - L.x) < 0;
    if (w) { lx = I.rim(o, e) - e * 6; ax = lx - e * 74; }
    if (pass) st.top = 'r'; loose(0); near(w ? 1.05 : 1.28, w ? (ax + lx) / 2 : S.mid); cam.fast = 7;
    if (how.a) k.play(A, how.a); A.flip = how.af === undefined ? d < 0 : how.af; k.go(A, ax, t * 1.1, k.eOut);
    if (how.l) k.play(L, how.l); if (how.lf !== undefined) L.flip = how.lf; k.go(L, lx, t, k.eOut); L.skid = t; scrape(0.9, 0.7);
    for (i = 0; i < n; i++) { if (i < 4) spray(L.x + e * 8, 1, e, 13 - i * 2, 0.3); if (i === 3) scrape(1.2, 0.4); yield t / n; }
    if (w) { k.play(L, 'ih_belly'); L.flip = e > 0; A.flip = d < 0; k.play(A, 'ih_brake'); spray(A.x + e * 9, 0, e, 26); yield 0.2; return; }
    L.flip = d > 0; A.flip = d < 0; if (c.fatal) { k.play(L, 'ih_back'); k.play(A, 'ih_calm'); yield 0.3; return; }
    k.play(A, how.end || 'ih_brake', how.end ? 0 : 0.2, 0, 1); spray(A.x + (A.flip ? -9 : 9), 0, A.flip ? -1 : 1, 15); sfx('gust', 1.6, 0.4);
    if (how.up === 'scrab') { k.play(L, 'ih_scrab'); for (i = 0; i < 3; i++) { sfx('step', 1.4 + i * 0.1, 0.6); k.puff(L.x - 6 + i * 6, 40, false); yield 0.1; } k.play(L, 'land', 0.12); yield 0.1; }
    else if (how.up === 'whirl') { for (i = 0; i < 4; i++) { L.flip = !L.flip; sfx('whoosh_f', 1.2 - i * 0.15, 0.4); spray(L.x, 1, i & 1 ? 1 : -1, 9, 0.25); yield 0.05 + i * 0.016; } L.flip = d > 0; k.play(L, 'crouchland', 0.14, 2, 4); yield 0.12; }      // on your back, round and round, and up out of it
    else if (how.up === 'crawl') { k.play(L, 'ih_claw'); for (i = 0; i < 2; i++) { k.go(L, L.x + d * 4, 0.1); scrape(1.7, 0.3); yield 0.1; } k.play(L, 'land', 0.14); yield 0.12; }
    else if (how.up === 'spin') { k.play(L, 'ih_top'); yield 0.24; k.play(L, 'crouchland', 0.16, 2, 4); yield 0.14; }
    else if (how.up === 'blade') { k.play(L, 'deflect', 0.26, 2, 4); k.spark(L.x + d * 12, -1, 9, d > 0 ? -0.5 : PI + 0.5, 0.8, 200, 23, 21); yield 0.26; }
    else { k.play(L, 'rise', 0.26); yield 0.26; }
  }

  // ================================================================ S: his Strike beats your Feint, and you both go right
  // He makes a top of himself. It wanders into you, and every cut turns you as well, until there are two tops; then one of them stops.
  add('S', 'ih_twotops', '', function* (c, A, L, d, e) {
    var i, a0 = ang(d), far = M.abs(L.x - A.x), a1 = e === d ? a0 + PI * 2 : a0 + PI * (d < 0 ? 1 : -1), x;
    near(1.25); k.play(A, 'ih_skate'); k.go(A, A.x - d * 6, 0.2, k.eIO); k.play(L, 'tell_F', 0.24, 0, 3); scrape(0.8); yield 0.2;
    A.flip = d < 0; k.play(A, 'ih_top'); for (i = 0; i < 3; i++) { sfx('whoosh_f', 0.7 + i * 0.2, 0.6); spray(A.x, 1, i & 1 ? 1 : -1, 14, 0.35); yield 0.09; }
    k.play(L, 'dash', 0.1); k.go(L, L.x - d * 8, 0.14); k.cut(L, 'feint', 0.3);
    x = L.x; L.trail = 0.6; A.trail = 0.6; far = M.abs(L.x - A.x);
    yield* round(A, function () { return L.x; }, function (u) { return far + (52 - far) * M.min(1, u * 2.4); }, a0, a1, 0.72, 19, function (u, n) {
      if (n % 5 === 0) { sfx('whoosh_f', 1 + u * 0.7, 0.7); spray(A.x, A.y, n & 1 ? 1 : -1, 12, 0.3); }
      if (n === 8 || n === 14 || n === 20) { tap(L, -10 - n * 0.6, H.sgn(L.x - A.x)); sfx('clang', 1 + n * 0.02, 0.5); if (n === 8) k.play(L, 'ih_top'); }
      A.flip = false;
    });
    A.y = 0; A.trail = L.trail = 0; x = L.x - e * 48; sfx('silence', 1, 0.3); A.flip = e < 0; k.cut(A, 'slash2', 0.09); k.go(A, x, 0.09, k.eIn); near(1.1); yield 0.09;
    k.arc(A, 0, 42, 1); hit(c, e); sfx('cut_big', 1.2, 0.8); spray(A.x + e * 10, 1, e, 34); k.play(L, 'ih_top'); L.airborne = false;
    yield* out(c, A, L, d, e, { a: 'ih_wing', l: 'ih_top', t: 0.62, up: 'spin' });
  });

  // He goes round behind you, takes you by the hood without slowing down, and tows you over the ice on your belly. Then he stops. You do not.
  add('S', 'ih_tow', '', function* (c, A, L, d, e) {
    var a0 = ang(d), i, on = true, x0, w = M.abs(L.x - A.x);
    near(1.15); k.play(L, 'tell_F', 0.3, 0, 3); k.play(A, 'ih_skate'); A.trail = 0.7; sfx('dash', 1.2, 0.6); scrape(1);
    if (e !== d) yield* round(A, L.x, function (u) { return w + (52 - w) * u; }, a0, a0 + PI * 0.98 * d * -1, 0.42, 15, function (u, n) { if (n === 4) { k.play(A, 'ih_carve'); L.flip = !L.flip; } if (n % 3 === 0) spray(A.x, A.y, H.sgn(A.x - L.x), 12, 0.3); });
    A.y = 0; A.flip = e < 0; L.flip = e < 0; k.play(A, 'ih_tow'); k.go(A, L.x + e * 10, 0.12, k.eIn); yield 0.12; st.top = 'r'; sfx('yank', 0.9); near(1.5, L.x); cam.fast = 14; L.hurt = 0.15; tap(L, -18, e); k.play(L, 'ih_belly'); chip(L.x, -2, 10, -e);
    S.fx.hook = function () { if (on) { L.x = L.px = A.x - e * 31; L.y = M.sin(T * 30) > 0.6 ? -1.5 : 0; } }; o.spin = 0.9;
    k.go(A, S.mid + e * 58, 0.56, k.eIn); A.trail = L.trail = 0.6; for (i = 0; i < 7; i++) { if (i < 5) cam.hold = (A.x + L.x) / 2; if (i === 4) { near(1.1, S.mid + e * 10); cam.fast = 8; } spray(L.x + e * 12, 1, -e, 13 + i, 0.32); sfx(i & 1 ? 'step' : 'stone', 1.6 + i * 0.06, 0.6); k.shake(1 + i * 0.2); scrape(0.8 + i * 0.05, 0.4); yield 0.08; }
    on = false; off(A); A.flip = e < 0; k.play(A, 'ih_brake', 0.12, 0, 1); k.go(A, A.x + e * 12, 0.12); spray(A.x + e * 14, 0, e, 44, 0.6); sfx('gust', 1.3); sfx('clash_s', 0.5, 0.9); k.shake(3); k.go(L, L.x + e * 7, 0.13, k.eLin); yield 0.07;
    A.flip = e > 0; k.play(A, 'ih_stamp', 0.12, 0, 1); yield 0.08; k.ring(L.x + e * 12, -8, 34, 1, 0.22, 23, 4); hit(c, -e); sfx('shove', 0.7); thud(L, 0.4); k.play(L, 'ih_back');
    L.flip = e < 0; yield* out(c, A, L, d, e, { a: 'ih_low', l: 'ih_back', t: 0.6, up: 'scrab' });
  });

  // One, two, three turns in the air. He comes down on the far end of the floe, and it tips like a plate: you slide down to him.
  add('S', 'ih_plate', 'h', function* (c, A, L, d, e) {
    function tipped(x) { var a = I.state(); return (0.2 + a.tilt * 0.17) * (x - 180 - a.u); }
    var X = S.mid + e * M.max(38, M.min(84, M.abs(I.rim(o, e) - S.mid) - 22)), i, n, u, x0, w = { k: 0, b: 1, l: false }, slope = 0;
    near(1.15); k.play(A, 'ih_skate'); A.trail = 0.3; scrape(1); k.go(A, S.mid - d * 60, 0.26, k.eIO); k.play(L, 'tell_F', 0.26, 0, 3); yield 0.24; A.flip = d < 0; k.play(A, 'ih_low'); k.play(L, 'dash', 0.1); k.go(L, L.x - d * 16, 0.2); yield 0.14;
    loose(1); cam.fast = 5; sfx('leap', 0.7); spray(A.x, 0, -e, 34); k.play(A, 'ih_axel'); A.trail = 0.9; x0 = A.x; n = 24; sfx('whoosh_s', 1.2, 0.5);
    for (i = 1; i <= n; i++) { u = i / n; A.x = A.px = x0 + (X - x0) * u; A.y = -96 * 4 * u * (1 - u) + tipped(X) * u; A.airborne = true; if (i % 7 === 1) sfx('whoosh_f', 0.9 + i * 0.03, 0.6); if (i === 6) k.play(L, 'ih_scrab'); if (i === 12) { sfx('silence', 1, 0.3); k.play(L, 'guard', 0.2, 0, 1); } yield i > 9 && i < 15 ? 0.036 : 0.026; }
    off(A); A.x = A.px = X; k.play(A, 'ih_wing'); A.flip = e > 0; thud(A, 1.2); sfx('door_burst', 0.8, 0.7); chip(X, -2, 10, 1); chip(X, -2, 10, -1); o.splash = 0.35; o.splashX = I.rim(o, e) + e * 14; o.splashY = tipped(X) + 6; A.y = tipped(X); w.k = 1; k.kick(0, 9, e * 5); L.flip = e < 0;
    // the plate tips
    k.play(L, 'ih_scrab'); k.go(L, L.x - e * 3, 0.1); S.fx.hook = function (dt) { if (w.k) { slope = M.min(1, slope + dt * 9); o.tip = e * 3.4 * slope; } if (w.k || w.b > 0) { if (!w.k) { w.b = M.max(0, w.b - dt * 2.5); o.tip *= 0.8; } A.y = tipped(A.x) * w.b; if (w.l && w.k) L.y = tipped(L.x); } }; L.airborne = true; k.lift(L, -10, 0.1); yield 0.1; k.lift(L, tipped(L.x), 0.1, k.eIn); yield 0.1; off(L); L.y = tipped(L.x); w.l = true; k.play(L, 'ih_belly'); L.flip = e < 0; tap(L, -4, e);
    k.play(A, 'overback', 0.3, 0, 2); u = X - e * 42; sfx('dash', 0.7); k.go(L, u, 0.42, k.eIn); L.trail = 0.4; near(1.1); for (i = 0; i < 5; i++) { spray(L.x - e * 8, 1, -e, 12, 0.3); scrape(0.7 + i * 0.12, 0.6); if (i === 3) { k.cut(A, 'uppercut', 0.13); } yield 0.082; }
    yield 0.03; k.arc(A, 1, 44, 1); w.k = 0; hit(c, -e); sfx('deathblow', 1.1, 0.8); spray(L.x, 0, -e, 40); k.shake(6); k.play(L, 'flung'); L.trail = 0.4;
    u = S.mid + d * 33; k.hop(L, L.x + (u - L.x) * 0.6, 40, 0.42); L.sink = true; k.play(A, 'ih_wing'); k.go(A, S.mid - d * 33, 0.8, k.eOut); yield 0.42; thud(L, 0.6); k.play(L, 'slam', 0.14, 1, 2); yield 0.08;
    yield* out(c, A, L, d, e, { a: 'ih_wing', l: 'ih_back', t: 0.4, up: 'blade' });
  });

  // ================================================================ G: his Guard beats your Strike, and you both go left and away
  // The death spiral. He takes your sword hand, sits down on his heel, and you go round him flat over the ice, your hood a finger above it. Then he opens his hand.
  add('G', 'ih_spiral', 'h', function* (c, A, L, d, e) {
    var a0 = d > 0 ? 0 : PI, i, n = 40, u, th, r, t0;
    near(1.25); k.play(A, 'ih_low'); k.go(A, A.x + d * 4, 0.24, k.eIO); k.cut(L, 'strike', 0.28); L.trail = 0.3; k.go(L, A.x + d * 40, 0.26, k.eIn); sfx('dash', 1, 0.6); yield 0.2; k.play(A, 'sway', 0.14, 0, 1); yield 0.08; sfx('whoosh_s', 1.1, 0.6);
    k.play(A, 'ih_pivot'); sfx('lock', 0.8); sfx('yank', 0.8, 0.8); L.hurt = 0.12; k.hold(0.06); chip(L.x, -2, 8, d); yield 0.07; k.play(L, 'ih_flat'); trace(L, 1.2); near(1.45, A.x + d * 12); t0 = A.x;
    for (i = 1; i <= n; i++) {
      u = i / n; th = a0 + PI * 6 * M.pow(u, 1.25); th -= 0.3 * M.sin(2 * th); r = 42 + 6 * u; if (i === 14) { near(1.2, S.mid); cam.fast = 4; } L.x = L.px = A.x + M.cos(th) * r; L.y = M.sin(th) * 17; if (i === 2 || i === 20) o.spin = 0.8; L.airborne = false; L.flip = M.cos(th) > 0; A.flip = M.cos(th) < 0; st.top = M.sin(th) > 0 ? 'p' : 'r'; A.x = A.px = t0 + (S.mid - t0) * M.min(1, u * 1.8);
      if (i % 4 === 0) spray(L.x - (M.sin(th) > 0 ? 1 : -1) * 14, L.y, M.sin(th) > 0 ? 1 : -1, 9 + 16 * u, 0.32); if (i % 7 === 1) { sfx('whoosh_s', 0.7 + u * 0.7, 0.7); scrape(0.8 + u, 0.5); k.shake(1 + u * 2); } if (i === 26) near(1); yield 0.045 - 0.02 * u;
    }
    L.y = 0; L.x = L.px = A.x + d * 44; L.flip = d < 0; A.flip = d < 0; st.top = 'r'; hit(c, d); sfx('shove', 0.6); sfx('gust', 0.9); spray(L.x, 0, d, 40, 0.6); k.ring(A.x + d * 24, -14, 50, 1, 0.24, 23, 4); k.play(A, 'ih_top');
    k.play(L, 'ih_back'); L.flip = d > 0; L.trail = 0.4; yield* out(c, A, L, d, e, { a: 'ih_top', l: 'ih_back', lf: d > 0, t: 0.7, up: 'whirl', end: 'ih_calm' });
  });

  // His sword stands in the ice, and yours stops at it. The crack runs on between your feet, and opens. You do the splits over black water; he needs one finger.
  add('G', 'ih_splits', '', function* (c, A, L, d, e) {
    var q = { x0: 0, y0: 3, x1: 0, y1: 3, k: 0, w: 2, s: 6 }, gap = 0, gx, i;
    S.fx.back.push(function (g, ox, fy) {                                        // the gap: from behind you to before you, ragged, black
      if (gap <= 0) return; var y, w, a, b = M.round(I.back(o, gx)) + 1, f = M.round(I.front(o, gx)), x, z, l, r; fy += drift();
      for (y = b; y < f + 14; y++) {                                              // through the whole floe, wide at our side, narrow at the far one; both walls of it are as thick as the ice
        w = gap * (0.42 + 0.58 * cl((y - b) / (f - b), 0, 1)) + 3 * gap / 24; x = gx + y * 0.16; l = x - w / 2 + (rn(y >> 3, 8) - 0.5) * 3 - ox; r = x + w / 2 + (rn(y >> 3, 18) - 0.5) * 3 - ox; fill(g, INK, l, fy + y, r - l, 1); if (y >= f) continue;
        z = M.min(w * 0.24, 6); if (z > 1) { a = MT[1 + (rn(y >> 3, 19) * 3 | 0)]; fill(g, a, l + 1, fy + y, z, 1); a = MT[2 + (rn(y >> 3, 20) * 3 | 0)]; fill(g, a, r - z - 1, fy + y, z, 1); } fill(g, INK, l - 1, fy + y, 1, 1); if (w > 9 && y % 7 === 0) fill(g, MT[2], x - w * 0.12 + M.sin(T * 5 + y) * 2 - ox, fy + y, w * 0.24, 1);
      }
    });
    near(1.3); k.play(A, 'ih_plant', 0.3, 0, 0); k.play(L, 'dash', 0.1); L.trail = 0.3; k.go(L, A.x + d * 56, 0.2, k.eIO); yield 0.14; k.cut(L, 'strike', 0.18); yield 0.06; k.cut(A, 'ih_plant', 0.06); yield 0.06; sfx('stone', 0.7); sfx('clank', 0.6); chip(A.x + d * 18, -1, 12, d); k.shake(3); yield 0.06;
    H.clang(S, A.x + d * 24, -22, 0.9); q.x0 = A.x + d * 19; q.x1 = gx = L.x; FX.cr.push(q); L.hurt = 0.08; sfx('silence', 1, 0.3); for (i = 1; i <= 8; i++) { q.k = i / 8; if (i % 3 === 1) sfx('crack', 1.1 + i * 0.05, 0.6); yield 0.026; }
    k.play(L, 'stand'); yield 0.16; near(1.35, (A.x + L.x) / 2); sfx('crack', 0.6); sfx('water_rise', 1.2, 0.6); k.play(L, 'ih_splits'); L.y = 0; for (i = 1; i <= 12; i++) { gap = 25 * (1 - M.pow(1 - i / 12, 2)); if (i % 4 === 0) { sfx('stone', 1 + i * 0.03, 0.5); k.shake(1.2); } yield 0.03; }
    k.play(A, 'ih_finger', 0.3, 0, 0); k.go(A, L.x - d * 44, 0.36, k.eIO); scrape(0.8, 0.4); yield 0.4; sfx('silence', 1, 0.5); yield 0.1; k.cut(A, 'ih_finger', 0.08); k.go(A, L.x - d * 32, 0.08, k.eIn); yield 0.08;
    hit(c, d); sfx('plash', 1); L.airborne = true; k.play(L, 'launch', 0.24, 0, 2); k.hop(L, L.x + d * 26, 15, 0.26);
    yield 0.13; for (i = 1; i <= 4; i++) { gap = 25 * (1 - i / 4); yield 0.03; } gap = 0; sfx('door_burst', 1.3, 0.6); k.shake(5); spray(gx, 3, 1, 26); spray(gx, 3, -1, 26); yield 0.03; thud(L, 0.5); k.play(L, 'ih_back');      // and shut
    yield* out(c, A, L, d, e, { a: 'ih_skate', l: 'ih_back', t: 0.5, up: 'crawl' });
  });

  // You swing with all you have. He lies back under it. And on ice nothing stops a swing: you go round and round by yourself, and he waits with one sole held up.
  add('G', 'ih_ownswing', 'l', function* (c, A, L, d, e) {
    var i, x;
    near(1.3); k.play(A, 'guard', 0.18, 0, 1); k.play(L, 'dash', 0.1); k.go(L, A.x + d * 48, 0.18, k.eIO); L.trail = 0.3; yield 0.12; k.cut(L, 'strike', 0.18); yield 0.06; k.play(A, 'ih_lean'); k.go(A, A.x - d * 14, 0.3, k.eOut); scrape(0.9); yield 0.12;
    k.arc(L, 0, 34, 1); sfx('whoosh_s', 0.8); x = A.x + d * 74; k.play(L, 'ih_top'); trace(L, 1); k.go(L, x, 0.86, k.eOut); near(1.15);
    for (i = 0; i < 8; i++) { if (i < 7) sfx('whoosh_f', 1.5 - i * 0.12, 0.6); L.haste = 1.15 - i * 0.09; k.arc(L, i & 1, 26, 1); if (i & 1) spray(L.x, 1, i & 2 ? 1 : -1, 10, 0.3); if (i === 3) { k.play(A, 'ih_wing'); k.go(A, x - d * 47, 0.42, k.eIO); } if (i === 6) { k.play(A, 'ih_sole'); sfx('clank', 1.6, 0.5); } yield 0.1; }
    near(1.45, x - d * 20); L.flip = d < 0; k.halt(L); k.play(L, 'ih_scrab', 0.2, 0, 1); k.go(L, x - d * 9, 0.18, k.eIn); yield 0.18; sfx('silence', 1, 0.2); yield 0.03;      // there it is
    k.ring(L.x - d * 6, -20, 36, 1, 0.22, 23, 4); hit(c, d); sfx('shove', 0.8); sfx('hunt_step', 1.3, 0.6); chip(L.x, -18, 10, d); k.play(L, 'ih_back'); L.flip = d > 0; k.hop(L, L.x + d * 14, 8, 0.16); L.airborne = true; yield 0.16; thud(L, 0.3);
    yield* out(c, A, L, d, e, { a: 'ih_low', l: 'ih_belly', lf: d < 0, t: 0.55 });
  });

  // ================================================================ F: his Feint beats your Guard, and you both go left and towards us
  // He never touches you. Three straight cuts round your guard, and you stand on a wedge. He puts his heel on its point: the thick end comes up under you and throws you off like a coin off a thumb.
  add('F', 'ih_wedge', 'h', function* (c, A, L, d, e) {
    var x = L.x, PT = [[-46, 1], [25, -23], [31, 19]], q = { cut: 0, a: 0, on: false }, i, j, n, u, p, r, y;
    function at(k3) { return PT[k3 % 3]; }
    S.fx.back.push(function (g, ox, fy) {
      var j, m, z = [], b, w; fy += drift(); x = L0 - 0;
      if (!q.on) { for (j = 0; j < 3; j++) { w = cl(q.cut - j, 0, 1); if (w > 0) { m = at(j); b = at(j + 1); crack(g, ox, fy, { x0: x + d * m[0], y0: m[1] + 2, x1: x + d * (m[0] + (b[0] - m[0]) * w), y1: m[1] + 2 + (b[1] - m[1]) * w, k: 1, w: 2.5, s: j + 3 }); } } return; }
      function T3(v, h) { return [x + d * (v[0] * M.cos(q.a) + 6 * M.sin(q.a)) - ox, fy + 2 + v[1] - (v[0] + 34) * M.sin(q.a) + (h || 0)]; }
      function face(t, c0, s0) { g.fillStyle = R.Pal.hex[c0]; g.beginPath(); for (var a = 0; a < 3; a++) for (var o0 = 0; o0 < 5; o0++) { var v = t[a], w0 = t[(a + 1) % 3], f = o0 / 5; g.lineTo(M.round(v[0] + (w0[0] - v[0]) * f + (o0 ? (rn(a * 5 + o0, s0) - 0.5) * 4 : 0)), M.round(v[1] + (w0[1] - v[1]) * f + (o0 ? (rn(a * 5 + o0, s0 + 1) - 0.5) * 3 : 0))); } g.closePath(); g.fill(); }
      face(PT.map(function (v) { return [x + d * v[0] * 1.08 - ox, fy + 2 + v[1] * 1.12]; }), INK, 3); for (j = 0; j < 4; j++) fill(g, MT[2], x + d * (j * 9 - 16) - ox + M.sin(T * 8 + j) * 2, fy - 6 + j * 4, 8, 1);      // the water where it lay
      z = PT.map(function (v) { return T3(v); }); face(PT.map(function (v) { return T3(v, 11); }), INK, 5); b = T3(PT[1], 0); m = T3(PT[2], 0);
      for (j = 0; j < 22; j++) { w = j / 22; r = [b[0] + (m[0] - b[0]) * w, b[1] + (m[1] - b[1]) * w]; fill(g, MT[1 + (rn(j >> 1, 9) * 3 | 0)], r[0] - 2, r[1], 4, 10 + 6 * M.sin(q.a)); if (j % 5 === 0) fill(g, INK, r[0], r[1], 1, 12); }
      p = T3(PT[0], 0); for (j = 0; j < 26; j++) { w = j / 26; r = [p[0] + (m[0] - p[0]) * w, p[1] + (m[1] - p[1]) * w]; fill(g, MT[1 + (rn(j >> 1, 11) * 3 | 0)], r[0] - 2, r[1], 4, 3 + 9 * w); }      // its thick side
      face(z.map(function (v) { return [v[0], v[1] + 1]; }), INK, 7); face(z, MT[6], 7); for (j = 0; j < 5; j++) { r = T3([-22 + j * 10, -6 + rn(j, 12) * 13]); w = T3([-12 + j * 10, -5 + rn(j, 12) * 13]); dots(g, MT[4], r[0], r[1], w[0], w[1], 1); }
    });
    var L0 = x; near(1.2, x); k.play(L, 'guard', 0.3, 0, 2); sfx('guard_up', 1, 0.6); k.play(A, 'ih_skate'); k.go(A, x - d * 50, 0.2, k.eIn); scrape(1); yield 0.2; A.trail = 0.9;
    for (j = 0; j < 3; j++) {                                                     // three straight lines, and a hard corner at the end of each
      p = at(j); r = at(j + 1); n = j === 1 ? 6 : 8; k.play(A, 'ih_skate'); A.flip = d * (r[0] - p[0]) < 0; st.top = (p[1] + r[1]) / 2 > -2 ? 'r' : 'p'; sfx('whoosh_s', 0.8 + j * 0.2, 0.7); sfx('clash_s', 0.45 + j * 0.08, 0.6);
      for (i = 1; i <= n; i++) { u = i / n; q.cut = j + u; y = 1.16; A.x = A.px = x + d * (p[0] + (r[0] - p[0]) * u) * y + (j === 1 ? d * 14 : 0) * M.sin(u * PI); A.y = (p[1] + (r[1] - p[1]) * u) * 1.1; if (i % 3 === 0) spray(A.x, A.y, A.flip ? 1 : -1, 12, 0.26); if (i === n >> 1) L.flip = A.x < L.x; yield 0.026; }
      k.play(A, j === 2 ? 'ih_brake' : 'ih_carve', 0.09); spray(A.x, A.y, A.flip ? -1 : 1, 26, 0.35); sfx('gust', 1.5 + j * 0.1, 0.5); k.shake(1.6); yield 0.07;
    }
    off(A); A.flip = d < 0; L.flip = d > 0; k.play(A, 'ih_calm'); k.play(L, 'stand'); sfx('silence', 1, 0.6); near(1.4, x - d * 14); yield 0.3;      // he looks at your feet
    k.cut(A, 'ih_stamp', 0.12); yield 0.12; near(1.1); q.on = true; q.cut = 3; sfx('clank', 0.6); sfx('crack', 0.5); k.shake(5); k.kick(0, 8); k.play(L, 'ih_scrab'); L.airborne = true; n = 5; spray(x - d * 40, 4, -d, 34);
    for (i = 1; i <= n; i++) { u = i / n; q.a = 0.62 * u * u; L.x = L.px = x + d * 7 * u; L.y = -30 * M.sin(q.a) - 4 * u; yield 0.026; }
    hit(c, d); sfx('door_burst', 0.9, 0.8); sfx('splash', 0.9); o.splash = 0.35; o.splashX = x + d * 30; k.play(L, 'flung'); L.trail = 0.4; L.sink = true; y = S.mid + d * 26; k.hop(L, y, 66, 0.56); L.flip = d > 0;
    for (i = 1; i <= 7; i++) { u = i / 7; q.a = 0.62 + 0.3 * M.sin(u * PI * 0.5); yield 0.03; } for (i = 1; i <= 6; i++) { q.a = 0.92 * (1 - M.pow(i / 6, 2)); yield 0.026; }
    q.on = false; sfx('stone', 0.6); chip(x + d * 28, 4, 10, d); k.shake(2); k.play(A, 'ih_low'); k.go(A, S.mid - d * 40, 0.4, k.eOut); yield 0.2; thud(L, 0.9); k.play(L, 'slam', 0.12, 1, 2); yield 0.09;
    yield* out(c, A, L, d, e, { a: 'ih_wing', l: 'ih_belly', lf: d < 0, t: 0.42, up: 'crawl' });
  });

  // He comes at your guard as fast as he can and stops a hand before it. The ice he throws up does not stop. He knocks at what is left of you; then he pushes it over.
  add('F', 'ih_snowman', '', function* (c, A, L, d, e) {
    var snow = 0, fall = 0, i, a0 = ang(d);
    S.fx.front.unshift(function (g, ox, fy) {
      if (snow <= 0) return; var j, w, hh = 43 * snow, x = L.x - ox, b, y, l, z;      // a heap with shoulders and a head: torn at its rim, grey on the side away from him
      for (b = 1; b >= 0; b--) for (j = -2; j < hh; j++) {
        w = j < 25 ? 17 * M.sqrt(M.max(0, 1 - M.pow((j - 5) / 22, 2))) : 0; if (j < 5) w = 17 + (5 - j) * 0.8; if (j > 19) w = M.max(w, 10.5 * M.sqrt(M.max(0, 1 - M.pow((j - 31.5) / 12, 2)))); if (!w) continue; w += (rn(j >> 2, 3) - 0.5) * 4 + (rn(j, 9 + R.Grit.beat() % 3) - 0.5) * 1.4; y = fy + 2 - j; z = (rn(j >> 2, 13) - 0.5) * 2;
        if (b) { fill(g, INK, x + z - w - 2, y - 2, w * 2 + 4, 3); continue; } fill(g, MT[6], x + z - w, y, w * 2, 1); l = w * (0.35 + 0.5 * rn(j >> 1, 5)); fill(g, MT[rn(j, 6) > 0.4 ? 4 : 5], d < 0 ? x + z - w : x + z + w - l, y, l, 1); if (rn(j, 7) > 0.8) fill(g, MT[3], x + z + (rn(j, 8) - 0.5) * w * 1.6, y, 4, 1);
      }
      if (snow > 0.9) { l = M.sin(T * 7) > 0.85 ? 1 : 2.5; fill(g, INK, x - d * 5 - 5, fy - 32, 10, l + 1.5); fill(g, MT[6], x - d * (6 + M.sin(T * 3) * 2) - 1, fy - 31.5, 1.5, l); dots(g, INK, x + d * 13, fy - 20, x + d * 26, fy - 46, 3.5); dots(g, MT[6], x + d * 13, fy - 20, x + d * 26, fy - 46, 1.5); }      // a slit, one eye in it, and the sword that still stands in your hand
    });
    near(1.05); k.play(L, 'guard', 0.3, 0, 2); sfx('guard_up', 0.9, 0.6); k.play(A, 'ih_skate'); k.go(A, S.mid - d * 78, 0.3, k.eIO); A.flip = d > 0; scrape(0.8); yield 0.3; A.flip = d < 0; k.play(A, 'ih_carve'); spray(A.x, 0, -d, 20); yield 0.06; k.play(A, 'ih_skate'); A.trail = 0.5; sfx('dash', 0.7); k.go(A, L.x - d * 42, 0.24, k.eIn); near(1.25); yield 0.2;
    k.play(A, 'ih_brake', 0.1, 0, 1); yield 0.05; sfx('gust', 0.9); sfx('clash_s', 0.4); sfx('tide', 1.6, 0.6); k.shake(4); for (i = 0; i < 4; i++) { spray(A.x + d * (12 + i * 5), 0, d, 60 - i * 6, 0.7); yield 0.04; } for (i = 1; i <= 8; i++) { snow = i / 8; yield 0.03; }
    sfx('silence', 1, 0.7); k.play(A, 'ih_calm'); yield 0.24; near(1.4, L.x - d * 14); k.play(A, 'ih_knock'); k.go(A, L.x - d * 43, 0.2, k.eIO); for (i = 0; i < 2; i++) { yield 0.2; sfx('glass_clink', 0.8 + i * 0.1, 0.8); sfx('clank', 1.9, 0.3); chip(L.x - d * 10, -28, 3, -d); } yield 0.16;
    k.play(A, 'ih_sole', 0.2, 0, 1); yield 0.18; near(1); snow = 0; hit(c, d); sfx('glass_storm', 1.3, 0.5); sfx('shove', 0.7); for (i = 0; i < 3; i++) { spray(L.x - d * 4, -i * 10, d, 40, 0.6); chip(L.x, -8 - i * 9, 8, d); } spray(L.x, 0, -d, 26);
    k.play(L, 'ih_back'); L.flip = d > 0; k.hop(L, L.x + d * 16, 10, 0.18); L.airborne = true; yield 0.18; thud(L, 0.4);
    yield* out(c, A, L, d, e, { a: 'ih_low', l: 'ih_back', t: 0.55, up: 'blade' });
  });

  // ================================================================ coming in, and going home
  // he, far out on the black water: a mask, a red thread, a grey stroke for a body. z: his size, dir where he goes
  function far(g, x, y, z, dir, t) {
    var i, h = 30 * z; for (i = 0; i < h; i += 0.5) { var u = i / h, bx = u < 0.42 ? (u / 0.42 - 1) * 4 * z : (u - 0.42) * 26 * z; fill(g, MT[u < 0.42 ? 2 : 3], x + dir * bx - (u > 0.42 ? 2.4 : 1.3) * z, y - i * 0.72, M.max(1, (u > 0.42 ? 4.8 : 2.4) * z), 1); }
    dots(g, MT[2], x - dir * 2 * z, y - 9 * z, x - dir * 18 * z, y - 5 * z, M.max(1, 1.8 * z)); for (i = 0; i < 20 * z; i += 0.5) fill(g, RED[(i | 0) % 5 ? 4 : 3], x + dir * (12 * z - i), y - 20 * z + M.sin(t * 9 - i / z * 0.4) * 2 * z * (i / 20 / z), M.max(1, 2.2 * z), M.max(1, 1.8 * z));
    fill(g, INK, x + dir * 16 * z - 3.6 * z, y - 26.5 * z, 7.2 * z, 8 * z); fill(g, MT[6], x + dir * 17 * z - 2.4 * z, y - 25.4 * z, M.max(1.5, 5 * z), M.max(1.5, 6 * z));
  }
  // The black water freezes just where he sets his skate. One white line comes out of the dark, in long curves, and he is at the front end of it. It goes once round you and stops.
  function* enter(s) {
    lend(s); var P = s.P, V = s.V, tk = st.tick, b0 = st.behind, f0 = st.front, q = { p: [], w: [], on: false, x: 0, y: 0, z: 0, d: 1 }, i, n, u, x, X = s.mid, tr;
    st.tick = function (dt) { if (tk) tk(dt); tick(dt); P.drift = V.drift = 0; };
    st.behind = function (g, ox, fy, h) { var j; if (b0) b0(g, ox, fy, h); for (j = 0; j + 1 < q.p.length; j++) dots(g, MT[j % 9 ? 5 : 3], q.p[j][0] - ox, fy + q.p[j][1], q.p[j + 1][0] - ox, fy + q.p[j + 1][1], M.max(1, q.p[j][2] * 1.8)); if (q.f) for (j = 0; j + 3 < q.f.length; j += 2) dots(g, MT[6], q.f[j] - ox, fy + q.f[j + 1] + 2, q.f[j + 2] - ox, fy + q.f[j + 3] + 2, 2); if (q.on) far(g, q.x - ox, fy + q.y, q.z, q.d, T); under(g, ox, fy); };
    st.front = function (g, ox, fy, h) { drawSpray(g, ox, fy); if (f0) f0(g, ox, fy, h); };
    try {
      P.free = V.free = true; V.hidden = true; put(P, X - 62, 0); P.flip = false; jump(1.3, X - 40); k.play(P, 'walk'); k.go(P, X - 46, 0.5, k.eLin); sfx('bell_far', 0.6, 0.4); sfx('step', 1.5, 0.6); yield 0.5; k.play(P, 'ih_scrab'); k.go(P, X - 28, 0.5, k.eOut); scrape(1.3, 0.5); sfx('step', 1.7, 0.6); yield 0.5; k.play(P, 'crouchland', 0.2, 2, 3); sfx('stone', 1.8, 0.4); yield 0.3;      // one step was enough
      near(1, X); cam.fast = 3; k.play(P, 'stand'); P.flip = false; q.on = true; n = 46; sfx('string', 0.5, 0.5);
      for (i = 0; i <= n; i++) {                                                   // along the foot of the far wall, behind the floe, and out of the picture
        u = i / n; q.d = -1; q.x = X + 84 - 200 * u * (0.55 + 0.45 * u); q.y = -70 + 13 * u + M.sin(u * 9) * 3 * (0.4 + u); q.z = 0.2 + 0.34 * u; q.p.push([q.x, q.y, 0.35 + u * 0.7]);
        if (i % 11 === 0) { sfx('whoosh_s', 0.6 + u * 0.4, 0.2 + u * 0.4); sfx('clash_s', 0.3 + u * 0.1, 0.12 + 0.3 * u); } if (i === 26) { P.flip = true; k.play(P, 'guard', 0.3, 0, 1); } yield 0.032;
      }
      q.on = false; sfx('silence', 1, 0.4); yield 0.3;
      // and between us and the ice, near enough to touch
      q.f = []; V.hidden = false; st.top = 'r'; put(V, X - 128, 80); V.flip = false; k.play(V, 'ih_skate'); V.trail = 0.8; k.go(V, X + 124, 0.72, k.eLin); st.each = function () { if (q.f && V.y > 40) q.f.push(V.x, V.y); }; sfx('dash', 0.6); for (i = 0; i < 9; i++) { spray(V.x - 6, 82, -1, 24, 0.35); scrape(0.6 + i * 0.05, 0.9); k.shake(1.5); if (i === 4) P.flip = false; yield 0.08; }
      st.each = null; tr = trace(V, 1.8); put(V, X + 116, 34); V.flip = true; k.play(V, 'ih_axel'); V.trail = 0.6; sfx('leap', 0.8); x = X + 66; k.hop(V, x, 58, 0.42); V.airborne = true; yield 0.42; off(V); k.play(V, 'ih_wing'); thud(V, 0.7); o.splash = 0.4; o.splashX = I.rim(o, 1); sfx('plash', 0.8); k.play(P, 'ih_scrab'); k.go(P, X - 24, 0.2); yield 0.12;
      near(1.15, X - 6); k.play(V, 'ih_skate'); V.trail = 1; u = P.x; k.go(V, u + 58, 0.14, k.eLin); yield 0.14; k.play(V, 'ih_carve'); yield* round(V, u, function (w) { return 58 - 8 * w; }, 0, PI * 2, 1.05, 17, function (w, j) { if (j % 4 === 0) spray(V.x, V.y, H.sgn(V.x - u), 14, 0.3); if (j % 9 === 0) scrape(0.8 + w * 0.4, 0.6); if (j % 8 === 0) P.flip = V.x < P.x; });
      off(V); P.flip = false; V.flip = false; k.play(V, 'ih_brake', 0.1, 0, 1); k.go(V, X + 34, 0.16, k.eOut); spray(X + 16, 0, -1, 50, 0.7); sfx('gust', 1.1); sfx('clash_s', 0.4); k.shake(3); st.top = 'r'; yield 0.1; k.play(P, 'ih_back'); P.flip = true; P.flip = false; k.go(P, X - 40, 0.4, k.eOut); sfx('land', 1.2, 0.6); yield 0.45;
      V.flip = true; k.play(V, 'ih_calm'); near(1.35, X); yield 0.6; k.play(P, 'ih_scrab'); yield 0.3; k.play(P, 'guard', 0.24, 0, 1); k.go(P, X - 33, 0.2); k.play(V, 'draw7', 0.5); sfx('draw', 0.7); yield 0.5;
    } finally {
      st.tick = tk; st.each = null; st.behind = b0 || null; st.front = f0 || null; P.hidden = V.hidden = P.free = V.free = false; put(P, s.mid - 33, 0); put(V, s.mid + 33, 0); P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6; o.splashX = null;
    }
  }

  function surf(x) { var a = I.state(); return (0.2 + a.tilt * 0.13) * (x - 180 - a.u); }
  function gone(s) { return R.Scenes.nfight && R.Scenes.nfight.stage !== s; }
  function* lost(s) {
    lend(s); var P = s.P, V = s.V, tk = st.tick, b0 = st.behind, f0 = st.front, fight = R.Scenes.nfight, water = !!(fight && fight.F && fight.F.over && fight.F.over.by === 'water'), W = { back: null, front: null, k: 0 };
    st.tick = function (dt) { if (tk) tk(dt); tick(dt); P.drift = V.drift = 0; if (W.ride) { W.k = M.min(1, W.k + dt * 4); V.y = surf(V.x) * W.k; if (!W.go) P.y = surf(P.x) * W.k; } };
    st.behind = function (g, ox, fy, h) { if (b0) b0(g, ox, fy, h); under(g, ox, fy); if (W.back) W.back(g, ox, fy); }; st.front = function (g, ox, fy, h) { if (gone(s)) { st.front = f0 || null; return; } if (W.front) W.front(g, ox, fy); drawSpray(g, ox, fy); if (f0) f0(g, ox, fy, h); };
    if (R.Art.hit7) R.Art.hit7.clear(); P.free = V.free = true; k.halt(P); k.halt(V); P.y = V.y = 0; P.hidden = V.hidden = false; st.top = 'r'; if (fight) fight.line = null; trace(V, 1.8);
    yield* (water ? drown : adrift)(s, P, V, W); st.tick = tk;
  }
  // Ten fingers, and ten lines in the ice. Then the floe tips back, lighter. The water freezes shut over you; he tries it with one skate, and goes home across it.
  function* drown(s, P, V, W) {
    var hy = 0, F9 = R.Scenes.nfight.F, e = F9.over.k ? H.sgn(I.OUT(F9.over.k)[0]) : P.x > 180 ? 1 : -1, rx = I.rim(o, e), i, j, u, n, nails = [], q = { ice: 0, on: false, x: 0, y: 0, z: 1, p: [] }, hx = rx + e * 13;
    W.back = function (g, ox, fy) {
      nails.forEach(function (p) { for (var h = 0; h < 4; h++) dots(g, INK, p[0] + (rn(h, p[2] | 0) - 0.5) * 7 - ox, fy + p[2] + h * 2.4 - 4, p[1] - ox, fy + p[2] + h * 2.4 - 4 + e * (p[1] - p[0]) * 0.2, 1); });
      if (q.ice > 0) for (var a = 0; a < 17; a++) { var r = (12 + 22 * rn(a, 2)) * M.min(1, q.ice * (0.7 + rn(a, 6))), an = a / 17 * PI * 2, x1 = hx + M.cos(an) * r, y1 = 8 + M.sin(an) * r * 0.42; dots(g, MT[a % 3 ? 4 : 6], hx - ox, fy + 8, x1 - ox, fy + y1, 1); if (q.ice > 0.5) { dots(g, MT[3], hx + (x1 - hx) * 0.6 - ox, fy + 8 + (y1 - 8) * 0.6, hx + M.cos(an + 0.5) * r * 0.8 - ox, fy + 8 + M.sin(an + 0.5) * r * 0.36, 1); } }
      for (var b = 0; b + 1 < q.p.length; b++) dots(g, MT[b % 9 ? 6 : 4], q.p[b][0] - ox, fy + q.p[b][1], q.p[b + 1][0] - ox, fy + q.p[b + 1][1], M.max(1, q.p[b][2] * 1.8)); if (q.on) far(g, q.x - ox, fy + q.y, q.z, q.d, T);
    };
    if (M.abs(P.x - (rx - e * 6)) > 14) { k.play(P, 'ih_belly'); P.flip = e > 0; u = M.max(0.4, M.abs(rx - P.x) / 170); k.go(P, rx - e * 6, u, k.eIn); near(1.1); scrape(0.7); k.play(V, 'ih_skate'); V.flip = e < 0; k.go(V, rx - e * 78, u, k.eIO); for (i = 0; i < 4; i++) { spray(P.x + e * 10, 0, e, 12, 0.3); yield u / 4; } }
    // the legs go over first
    o.edge = null; o.next = null; W.ride = true;
    P.flip = e > 0; near(1.4, rx - e * 24); k.play(V, 'ih_calm'); V.flip = e < 0; k.go(V, rx - e * 58, 0.6, k.eOut); st.each = function () { o.tip = e * 0.5; }; k.play(P, 'ih_claw'); k.go(P, rx + e * 2, 0.2); sfx('plash', 0.9); spray(rx + e * 8, surf(rx) + 6, e, 18); yield 0.24;
    for (j = 0; j < 3; j++) { sfx('yank', 1.4 + j * 0.1, 0.4); k.go(P, P.x - e * (13 - j * 4), 0.18, k.eOut); yield 0.24; n = [P.x - e * 17, P.x - e * 17, j * 3]; n[2] += surf(P.x) - 2; nails.push(n); u = P.x; scrape(1.7 - j * 0.2, 0.6); k.go(P, u + e * (15 + j * 2), 0.42, k.eIn); for (i = 0; i < 7; i++) { n[1] = P.x - e * 17; yield 0.06; } }
    sfx('silence', 1, 1); yield 0.14; W.go = true; k.lift(P, 44, 0.34, k.eIn); k.go(P, P.x + e * 9, 0.3); n[1] += e * 8; yield 0.26; P.hidden = true; o.splash = 1; o.splashX = hx; o.splashY = 8; sfx('splash', 0.55); sfx('tide', 0.8, 0.6); near(1.12, rx - e * 14); cam.fast = 4;
    st.each = null; o.tip = -e * 1.6; k.play(V, 'ih_brake', 0.4, 0, 1); k.go(V, V.x - e * 9, 0.4); sfx('stone', 0.5); yield 0.5; o.tip = -e * 0.4; k.play(V, 'ih_calm'); k.go(V, V.x + e * 9, 0.5, k.eIO); yield 0.5; sfx('hunt_heart', 0.6, 0.5); yield 0.55;
    for (i = 1; i <= 26; i++) { q.ice = i / 26; if (i % 5 === 1) sfx('crack', 1.7 + i * 0.02, 0.35); if (i % 7 === 2) sfx('glass_clink', 1.4 + i * 0.03, 0.4); yield 0.036; }
    k.play(V, 'ih_skate', 0.3, 0, 1); k.go(V, rx - e * 12, 0.7, k.eIO); yield 0.7; k.play(V, 'ih_stamp', 0.4, 0, 1); yield 0.36; sfx('clank', 1.5, 0.7); sfx('glass_clink', 0.7, 0.7); yield 0.34;      // it holds
    near(1, rx - e * 10); cam.fast = 2; k.play(V, 'ih_skate'); k.go(V, hx + e * 6, 0.24, k.eIn); scrape(0.8); yield 0.22;
    if (F9.over.k === 'F') {                                                      // on our side of the floe: he comes by before it, large, and leaves the picture
      u = V.x; hy = V.y; n = 40; W.ride = false; V.airborne = false; V.trail = 1.4; for (i = 0; i <= n; i++) { j = i / n; q.x = u + e * (M.sin(M.min(1, j * 2) * PI) * 16 - 260 * M.pow(j, 1.6)); V.flip = i > 0 ? q.x < V.x : V.flip; V.x = V.px = q.x; V.y = hy + 74 * M.pow(j, 0.7); q.p.push([V.x, V.y + 1, 1 + j * 0.3]); if (i % 5 === 1) spray(V.x, V.y, V.flip ? 1 : -1, 12, 0.3); if (i % 10 === 0) scrape(1 - j * 0.3, 0.6); if (i === 9) k.play(V, 'ih_carve'); if (i === 20) k.play(V, 'ih_skate'); yield 0.036; }
      V.hidden = true; sfx('bell_far', 0.5, 0.4); yield 1.6; return;
    }
    V.hidden = true; q.on = true; q.d = e; u = V.x; n = 70; j = V.y; hy = j;
    for (i = 0; i <= n; i++) { j = i / n; q.w = q.x; q.x = u + e * (M.sin(M.min(1, j * 1.25) * PI) * 46 - 175 * M.pow(M.max(0, j - 0.36), 1.25)); q.d = i && q.x < q.w ? -1 : i ? 1 : e; q.y = hy - (hy + 66) * (1 - M.pow(1 - j, 2.3)); q.z = 0.95 * (1 - j) * (1 - j) + 0.12; q.p.push([q.x, q.y, 1.2 * (1 - j) + 0.2]); if (i % 14 === 0) { sfx('whoosh_s', 1 - j * 0.4, 0.6 * (1 - j) + 0.05); sfx('clash_s', 0.45 - j * 0.15, 0.4 * (1 - j) + 0.04); } yield 0.036; }
    q.on = false; sfx('bell_far', 0.5, 0.4); yield 1.2;
  }
  // You lie still in the middle. He draws one line round you, slowly, like a man who cuts a piece out of a cloth, and gives it a push with his foot.
  function* adrift(s, P, V, W) {
    var x = P.x, y = 0, z = 1, e = P.x < V.x ? -1 : 1, q = { a: 0, on: false }, i, n, u, RX = 40, RY = 15, G = { x: 0, y: 0 };
    var C6 = [[-1.02, 0.1], [-0.62, -0.92], [0.16, -1.08], [0.98, -0.5], [0.86, 0.52], [0.1, 1.06], [-0.7, 0.72]];      // seven sharp corners, like everything here
    function shape(j) { var u = (j % 21) / 3, i = M.floor(u), a = C6[i], b = C6[(i + 1) % 7], f = u - i; return [RX * (a[0] + (b[0] - a[0]) * f + (f ? (rn(j % 21, 31) - 0.5) * 0.12 : 0)), RY * (a[1] + (b[1] - a[1]) * f + (f ? (rn(j % 21, 33) - 0.5) * 0.16 : 0))]; }
    function slab(g, c, cx, cy, zz, dy) { g.fillStyle = R.Pal.hex[c]; g.beginPath(); for (var j = 0; j < 21; j++) { var p = shape(j); g.lineTo(M.round(cx + p[0] * zz), M.round(cy + (p[1] + dy) * zz)); } g.closePath(); g.fill(); }
    // you as you lie there, small: the hood, one arm over the edge, the sword beside you
    function lies(g, X, Y, z) { function b(c, x0, y0, x1, y1, w) { dots(g, c, X + x0 * z, Y + y0 * z, X + x1 * z, Y + y1 * z, M.max(1, w * z)); } b(INK, -17, -4, 21, -2, 11); b(INK, -14, 0, -26, 9, 6); b(WOOD[3], -12, -4, 4, -3, 7); b(WOOD[2], 4, -3, 13, -5, 5); b(WOOD[1], 13, -5, 20, -1, 4); b(WOOD[1], 3, 0, 18, 3, 4); b(WOOD[2], -12, -1, -23, 5, 4); b(WOOD[2], -23, 5, -25, 11, 3); b(WOOD[3], -18, -6, -13, -5, 9); b(MT[6], -21, -4, -20, -2, 3); b(INK, -8, 9, 17, 7, 4); b(MT[5], -8, 8, 16, 6, 1.6); }
    W.back = function (g, ox, fy) {
      var j, p, r, X, Y; if (!q.on) { for (j = 0; j < 21 * q.a; j++) { p = shape(j); r = shape(j + 1); dots(g, INK, x + p[0] - ox, fy + 2 + p[1], x + r[0] - ox, fy + 2 + r[1], 2); } return; }
      X = G.x - ox; Y = fy + 2 + G.y; slab(g, INK, x - ox, fy + 2, 1.06, 0); slab(g, INK, X, Y, z, 10); slab(g, MT[2], X, Y, z, 8); for (j = 3; j < 18; j += 2) { p = shape(j); if (p[1] > 0) dots(g, MT[j % 4 === 1 ? 3 : 1], X + p[0] * z, Y + p[1] * z + 2 * z, X + p[0] * z, Y + (p[1] + 8) * z, M.max(1, 3 * z)); } slab(g, INK, X, Y, z, 1.6); slab(g, MT[z > 0.5 ? 6 : 5], X, Y, z, 0);
      for (j = 0; j < 5; j++) dots(g, MT[4], X + (rn(j, 41) - 0.7) * 40 * z, Y + (rn(j, 42) - 0.5) * 18 * z, X + (rn(j, 41) - 0.4) * 40 * z, Y + (rn(j, 42) - 0.4) * 18 * z, 1); if (P.hidden) lies(g, X, Y - 1, M.max(0.34, z));
    };
    // nothing stops you: slower and slower, to the far rim, and there it is over
    var at = o.at.slice(), X0 = I.X(at), dx; k.play(P, 'ih_back'); P.flip = e > 0; k.play(V, 'ih_calm'); V.flip = V.x > x; near(1.2, (P.x + V.x) / 2 - 10); n = 40; sfx('gust', 1.4, 0.4); o.edge = null; u = P.x; i = V.x;
    for (var j = 1; j <= n; j++) { dx = 1 - M.pow(1 - j / n, 2); o.at = [at[0] + (0.3 - at[0]) * dx, at[1] + (-2.5 - at[1]) * dx]; P.x = P.px = u + I.X(o.at) - X0; V.x = V.px = i + (I.X(o.at) - X0) * dx; cam.hold = (P.x + V.x) / 2 - 10; if (j % 8 === 1) { spray(P.x - 14, 0, -1, 14 - j / 4, 0.35); scrape(1 - dx * 0.4, 0.6 * (1 - dx) + 0.1); } if (j === 24) k.play(P, 'ih_still'); yield 0.034; }
    x = P.x; FX.at = null; near(1.25, x + 8); yield 0.5; if (s.fort) sfx('hunt_heart', 0.7, 0.5); yield 0.4;
    u = V.x > x ? 0 : PI; k.play(V, 'ih_wing'); k.go(V, x + M.cos(u) * (RX + 8), 0.5, k.eIO); scrape(0.7, 0.5); yield 0.5;
    if (u) { yield* round(V, x, RX + 8, u, PI * 2, 0.8, RY + 4); } V.y = 0; k.play(V, 'ih_carve'); yield* round(V, x, RX + 8, 0, PI * 2, 2.5, RY + 4, function (w, j) { q.a = w; if (j % 6 === 0) spray(V.x, V.y, H.sgn(V.x - x), 9, 0.3); if (j % 16 === 0) scrape(0.7 + w * 0.3, 0.55); });
    q.a = 1; off(V); V.x = V.px = x + RX + 10; V.flip = true; st.top = 'r'; k.play(V, 'ih_calm'); sfx('silence', 1, 0.8); yield 0.5; near(1.5, x + 16); k.play(V, 'ih_sole', 0.4, 0, 0); yield 0.44; k.play(V, 'ih_stamp', 0.16, 0, 1); yield 0.14;
    sfx('crack', 0.5); sfx('door_burst', 0.6, 0.6); sfx('water_rise', 0.7, 0.6); k.shake(4); o.tip = 0.6; q.on = true; G.x = x; n = 100; near(1.35, x - 4); cam.fast = 2; k.play(V, 'ih_calm');
    for (i = 0; i <= n; i++) { u = i / n; G.x = x - 46 * u * (2 - u) + 34 * u * u; G.y = -50 * M.pow(u, 0.85) + M.sin(T * 1.8) * 1.5 * (1 - u); z = 1 / (1 + 2.2 * M.pow(u, 1.4)); if (i === 38) { near(1, x - 22); cam.fast = 20; } if (u < 0.38) { P.x = P.px = G.x; P.y = G.y; } else P.hidden = true; if (i % 24 === 6) sfx('plash', 0.7 - u * 0.2, 0.4 * (1 - u) + 0.05); if (i === 62) { V.flip = false; k.play(V, 'ih_wing'); k.go(V, V.x + 120, 1.7, k.eIn); scrape(0.7, 0.5); } yield 0.04; }
    sfx('bell_far', 0.45, 0.4); yield 0.8;
  }
  F.on(ID, { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
