// SHOW ME MY RIVAL 2.0 - the end of the Draught: the last stone, his one hand on the ledge, and what you do with it. Coroutines on the stage S (_fort.js, F.on).
//   R.Draught.drop(c, S)   the end of every last blow (draught_yours.js): everything under him runs away and he stands on one stone in the air; wind and sound stop; he looks down, at you, and falls; the sword goes into the wall, one hand slaps on the ledge (seen from near), slides, holds; the wind comes back
//   kneel    he does not. You walk up and look over the edge
//   break    red.    four fingers, one by one, seen with your eyes. The wind takes him. The sword stays and hums
//   letup    gold.   you pull; both lie on their backs; he nails the gap shut and the snow falls straight down
//   betray   violet. the same hand, the same gold. Yours opens. He looks at it for as long as there is anything of him to see
// Q = S.dy: what is drawn besides the two bodies, for as long as this fight is on the stage. Q.eye: the picture through your eyes (pov), instead of everything else.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, WO = PR.wood, CL = PR.cloth, ST = R.Grit.stain, sfx = H.sfx, LEDGE = 57, h = R.Grit.h, G = R.Rig7, P7 = G.POSE.player, V7 = G.POSE.rival;
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 5; }
  function cut(S, z, x) { var c = S.st.cam; c.zf = z; c.zt = H.cl(1 + (z - 1) * 1.5, 1, 2); c.hold = c.foc = x; c.look = 0; c.punch = 0; c.fast = 5; }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }

  // ================================================================ poses
  // you at the ledge: one knee, one hand on the stone; the hand goes down; it holds; all your weight goes back; you sit
  clip('dy_crouch', [900, 900], { loop: true, fast: 0.14 }, null, [{ h: [-6, 4.6], n: [2, 11.4], b: -1.4, f: [2, 0], g: [-12, 0], k: [1, 1], a: [-7, 5], l: 0, in: 2, s: 205, o: [8.6, 1], of: 1, fg: 1, r: -34 }, { h: [-6, 4.6], n: [2.2, 11], b: -1.5, f: [2, 0], g: [-12, 0], a: [-7, 5], l: 0, in: 2, s: 205, o: [8.6, 1], of: 1, fg: 1, r: -38 }]);
  clip('dy_down', [200, 900], { fast: 0.12 }, null, [{ h: [-7, 4.4], n: [2, 10], b: -1.4, f: [1, 0], g: [-13, 0], a: [4, 1], l: 0, in: 2, s: 205, o: [12, 5], of: 1, fg: 1, r: -30 }, { h: [-7, 4], n: [4, 8.4], b: -1.2, f: [0, 0], g: [-13, 0], a: [5, 0.6], l: 0, in: 2, s: 205, o: [14, -1.6], of: 1, fg: 1, r: -40 }]);
  clip('dy_heave', [260, 260, 300], { fast: 0.1 }, null, [{ h: [-9, 5], n: [0, 11.4], b: -0.8, f: [4, 0], g: [-8, 0], a: [11, 2.6], l: 0, in: 2, s: 205, o: [12, 2], of: 1, r: -10 }, { h: [-11, 6], n: [-6, 14.4], b: 0.8, f: [4, 0], g: [-6, 0], a: [6, 8], l: 0, in: 2, s: 205, o: [7, 7], of: 1, r: 14 }, { h: [-14, 3], n: [-17, 11], b: 1, f: [1, 1], g: [-4, 0], a: [-2, 9], l: 0, in: 2, s: 205, o: [-1, 8], of: 1, r: 24 }]);
  clip('dy_flat', [1200, 1200], { loop: true, fast: 0.12 }, null, [{ h: [-2, 2.4], n: [-12, 2.6], b: -0.4, f: [9, 0], g: [6, 5.4], k: [1, 1], a: [-8, 0.8], l: 0, in: 1, s: 180, o: [-6, 5], r: 82 }, { h: [-2, 2.6], n: [-12, 3], b: -0.8, f: [9, 0], g: [6, 5.4], k: [1, 1], a: [-8, 0.8], l: 0, in: 1, s: 180, o: [-6, 5.8], r: 82 }]);
  clip('dy_sit', [1200, 1200], { loop: true, fast: 0.3 }, null, [{ h: [-3, 2.6], n: [-4, 11.4], b: -0.8, f: [8, 0], g: [4, 0], k: [1, 1], a: [-9, 1], l: 0, in: 2, s: 200, o: [4, 6], of: 1, r: 6 }, { h: [-3, 2.6], n: [-4, 11.1], b: -1, f: [8, 0], g: [4, 0], k: [1, 1], a: [-9, 1], l: 0, in: 2, s: 200, o: [4, 5.8], of: 1, r: 4 }]);
  // he looks at what is under him
  clip('dy_down1', [300, 700], { loop: true, fast: 0.12 }, [{ h: [-6.6, 12.4], n: [-6.4, 22.6], b: 0.8, f: [-1, 0.2], g: [-10, 2.8], a: [-10, 13], l: 0, s: -90, o: [3, 35.6], oe: 1, r: -34 }, { h: [-7, 12.4], n: [-6.8, 22.4], b: 1, f: [-4, 1.2], g: [-8, 0.6], a: [-11, 14], l: 0, s: -90, o: [3, 35.6], oe: 1, r: -42 }]);
  // you, standing over it with an open hand
  clip('dy_open', [1000, 1000], { loop: true, fast: 0.3 }, null, [{ h: [-2, 10], n: [1.6, 18.4], b: -0.6, f: [4, 0], g: [-6, 0], a: [-4, 9], l: 0, in: 2, s: 205, o: [10, 11], of: 1, fg: 1, r: -30 }, { h: [-2, 10], n: [1.6, 18.2], b: -0.7, f: [4, 0], g: [-6, 0], a: [-4, 9], l: 0, in: 2, s: 205, o: [10, 10.6], of: 1, fg: 1, r: -32 }]);
  // he comes over the edge on his chest; and he falls with his arm still up, his face to you
  clip('dy_over', [220, 260, 300], { fast: 0.12 }, [{ h: [2, 8], n: [6, 19], b: -1, f: [0, -8], g: [-4, -6], a: [13, 16], l: 0, o: [15, 17], of: 1, fg: 1, r: 14 }, { h: [-5, 5], n: [8, 10], b: -1, f: [-14, -5], g: [-12, -9], a: [16, 1], l: 0, o: [19, 2], of: 1, fg: 1, r: 8 }, { h: [-7, 5], n: [6, 9], b: -1.6, f: [-18, 0], g: [-14, 0], a: [10, 1], l: 0, o: [14, 1], of: 1, fg: 1, r: -26 }]);
  clip('dy_gone', [300, 300], { loop: true, fast: 0.14 }, [{ h: [0, 13], n: [-4, 23.6], b: 1.6, f: [9, 6], g: [2, 2], a: [-13, 26], e: 1, l: 0, o: [5, 36], oe: 1, fg: 1, r: 26 }, { h: [0, 13], n: [-4.6, 23.2], b: 1.8, f: [10, 7.6], g: [1, 1], a: [-13.6, 27.4], e: 1, l: 0, o: [4.4, 36], oe: 1, fg: 1, r: 28 }]);

  // without it: the sword stays where it is, in the wall
  function bare(n, from, dur, o) { clip(n, dur, o, V7[from].map(function (q) { var p = {}, k; for (k in q) p[k] = q[k]; p.l = 0; delete p.w; return p; })); }
  bare('dy_stand0', 'stand', V7.stand.map(function () { return 850; }), { loop: true, fast: 0.16 }); bare('dy_walk0', 'walk', V7.walk.map(function () { return 117; }), { loop: true, even: 1, feet: 1, fast: 0.14, go: [40, 0] });
  clip('dy_heave0', [160, 120, 160], { contact: 1, snap: [0.3, 0, 0], fast: 0.08 }, [{ h: [-3, 14], n: [-5, 25], b: 0.8, f: [4, 12], g: [-5, 0], a: [-9, 17], l: 0, o: [3, 20], r: -8 }, { h: [2, 13.4], n: [-3, 23.6], b: 1.6, f: [16, 7], g: [-5, 0], a: [-10, 16], l: 0, o: [2, 18], r: -10 }, { h: [1, 14], n: [1, 25], f: [9, 0], g: [-6, 0], a: [-8, 13], l: 0, o: [6, 14], r: -24 }]);
  clip('dy_rise0', [200, 240, 200], { fast: 0.12 }, [{ h: [-3, 4], n: [-9, 14], b: 0.6, f: [9, 0], g: [2, 0], k: [1, 1], a: [-10, 2], l: 0, o: [-4, 8], r: 20 }, { h: [-5, 6], n: [2, 15], b: -1.4, f: [5, 0], g: [-9, 0], a: [5, 7], l: 0, o: [8, 3], of: 1, r: -20 }, { h: [-1, 12], n: [2, 22], b: -1, f: [5, 0], g: [-6, 0], a: [5, 10], l: 0, o: [-5, 12], r: -14 }]);

  // ================================================================ what hangs on the stage
  function hang(S) {
    var st = S.st, Q = S.dy, D = R.Draught; if (!Q || Q.o !== S.o || Q.gone) Q = S.dy = { o: S.o, sword: 0, hum: 0, held: false, eye: null, want: null, rise: 0, fall: 0, fingers: 0, frame: 0, t: 0 };
    function mine() { return R.Scenes.nfight.stage === S && S.dy === Q; }
    if (!Q.f || st.front !== Q.f) { Q.f = st.front = function (g, ox, fy) { if (mine()) front(S, Q, g, ox, fy); }; }
    if (!Q.b || !Q.on) { Q.b = function (g, ox, fy) { if (mine()) blade(S, Q, g, ox, fy); }; }
    st.behind = Q.b; Q.on = true;
    st.each = function (dt) { if (mine()) each(S, Q, dt); }; return Q;
  }
  function each(S, Q, dt) {
    var V = S.V, o = S.o, H0 = R.Engine.H, w; Q.t += dt; Q.hum = M.max(0, Q.hum - dt * 0.5);
    soon(H0); if (Q.held) { S.kit.halt(V); V.airborne = false; V.y = LEDGE + (Q.slip || 0); V.x = o.rightT + 4; V.flip = true; }
    if (Q.want) { w = Q.want === 'choose' ? S.floor - 74 : H0 * 0.5; w = w - S.floor; Q.rise += (w - Q.rise) * M.min(1, dt * 5); S.st.rise = Q.rise; }      // the wall stands high in the picture: there is somebody under it
  }
  function blade(S, Q, g, ox, fy) { if (Q.frame > 0) timber(S.o.rightT - ox, fy, Q.frame, g); if (!Q.sword) return; var x = S.o.rightT - ox, a = 7 + (Q.hum > 0 ? M.sin(Q.t * 70) * 3.4 * Q.hum : 0); F.draughtSword(g, x - 22, fy + 64, a, 58, ST.k >= 1 ? ST.hue : 0); }
  function front(S, Q, g, ox, fy) {
    var i, x = S.o.rightT - ox, y, w; if (Q.fall > 0) for (i = 0; i < 70 * Q.fall; i++) { w = i % 5 ? 1.5 : 2.5; y = (h(i, 1, 211) * 460 + Q.t * (26 + 14 * h(i, 2, 211))) % 460 - 20; R.Draught.fill(g, BO[5], h(i, 3, 211) * 180, y, w, w); } if (Q.eye) { pov(S, Q.eye, g); return; }
    if (Q.want === 'choose') { w = R.Engine.H; y = M.floor(S.st.clock * 6) % 3; i = -((S.st.clock * 26) % 256); bones(g, i, w - 138, 'fog', y, w, 0); bones(g, i + 256, w - 138, 'fog', y, w, 0); }      // fog comes up out of the valley
    if (Q.held && Q.fingers > 0) for (i = 0; i < Q.fingers; i++) { R.Draught.fill(g, INK, x - 9 + i * 2.5, fy + (i % 3 ? 0 : 0.5), 3, 8); R.Draught.fill(g, BO[4], x - 8.5 + i * 2.5, fy + (i % 3 ? 0.5 : 1), 2, 6); }      // his fingers on the stone
  }
  // the frame he shuts the hole with: a beam falls out over the drop, a strut holds it, a post and a lintel stand up on it. u 0..1
  function timber(x, y, u, g) {
    var sh = R.Draught.shape, a = PI / 2 * (1 - M.min(1, u * 2)), b = -PI / 2 * M.max(0, M.min(1, u * 2 - 1)), c, s;
    function beam(X, Y, a, len, w, sd) { c = M.cos(a); s = M.sin(a); sh(g, INK, [X - s * -w / 2, Y - c * w / 2, X + c * len - s * -w / 2, Y + s * len - c * w / 2, X + c * len - s * w / 2, Y + s * len + c * w / 2, X - s * w / 2, Y + c * w / 2], 1.2, sd); for (var i = 4; i < len - 6; i += 9) if (h(i, sd, 81) > 0.3) R.Draught.seg(g, h(i, sd, 82) > 0.5 ? BO[4] : BO[2], X + c * i + s * w * 0.3, Y + s * i - c * w * 0.3, X + c * (i + 6) + s * w * 0.3, Y + s * (i + 6) - c * w * 0.3, 1); }
    beam(x - 12, y + 4, a, 104, 8, 1); if (u >= 0.5) { beam(x + 68, y + 8, PI - 0.76, 98, 6, 2); beam(x + 86, y + 2, b < 0 ? b - (1 + b / (PI / 2)) * 1.4 : -2.97, 118, 8, 3); if (u >= 1) { beam(x - 14, y - 112, 0, 108, 8, 4); beam(x - 10, y + 2, -PI / 2, 116, 7, 5); } }
  }
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }

  // ================================================================ a brush for the pictures seen from near: one buffer as large as the screen, painted anew for every picture. Everything in it is a torn edge and dry strokes that run along the thing
  //   limb(caps, m, o)   one or more bones [x0, y0, r0, x1, y1, r1] grown together by o.k: ink round them, light from the upper left. m: [ink, dark, middle, light, high]; o.dry: how much is rubbed off, o.lit more or less light
  //   rag(o)             cloth in the wind, row by row, in the colours of his own flag. dash(..)  one dry stroke
  var W = 180, K = R.Grit.kit, B32 = [], buf, img, cv, cg, BH = 0, bt = 0;
  R.Pal.rgb.forEach(function (q, i) { if (q) B32[i] = (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; });
  var SKIN = [INK, BO[2], BO[3], BO[4], BO[5]], BLACK = [INK, INK, INK, BO[0], BO[2]], BROWN = [WO[0], WO[1], WO[2], WO[3], WO[4]], TAN = [INK, WO[2], WO[4], WO[5], BO[4]], LINEN = [INK, BO[1], BO[2], BO[3], BO[4]];
  function sheet0(HH) { if (BH !== HH) { BH = HH; cv = document.createElement('canvas'); cv.width = W; cv.height = HH; cg = cv.getContext('2d'); img = cg.createImageData(W, HH); buf = new Uint32Array(img.data.buffer); } bt = R.Grit.beat() % 3 * 41; }
  function wet(HH) { sheet0(HH); buf.fill(0); }
  function lay(g) { cg.putImageData(img, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0); }
  function dot(x, y, c) { x |= 0; y |= 0; if (x >= 0 && x < W && y >= 0 && y < BH) buf[y * W + x] = B32[c]; }
  function along(a, c) { return K.st((a - c) >> 1, (a + c) >> 1); }      // noise in long strokes: a goes with them, c across
  function limb(q, m, o) {
    var n = q.length / 6, i, x, y, a = 999, b = 999, c = -999, d = -999, L = [], e, f, t, r, dx, dy, z, best, bi, bt0, nx, ny, sd = o.seed || 0, k = o.k || 0, sg, v, dry = o.dry === undefined ? 0.5 : o.dry, lit = o.lit || 0, w, xx, yy;
    for (i = 0; i < n; i++) { e = i * 6; r = M.max(q[e + 2], q[e + 5]) + 2; a = M.min(a, q[e] - r, q[e + 3] - r); c = M.max(c, q[e] + r, q[e + 3] + r); b = M.min(b, q[e + 1] - r, q[e + 4] - r); d = M.max(d, q[e + 1] + r, q[e + 4] + r); dx = q[e + 3] - q[e]; dy = q[e + 4] - q[e + 1]; L.push(dx, dy, dx * dx + dy * dy || 1, M.sqrt(dx * dx + dy * dy) || 1); }
    a = M.max(0, M.floor(a)); b = M.max(0, M.floor(b)); c = M.min(W - 1, M.ceil(c)); d = M.min(BH - 1, M.ceil(d));
    function far(x, y) { for (i = 0, best = 99; i < n; i++) { e = i * 6; f = i * 4; dx = x - q[e]; dy = y - q[e + 1]; t = (dx * L[f] + dy * L[f + 1]) / L[f + 2]; t = t < 0 ? 0 : t > 1 ? 1 : t; dx -= L[f] * t; dy -= L[f + 1] * t; z = M.sqrt(dx * dx + dy * dy) - q[e + 2] - (q[e + 5] - q[e + 2]) * t; if (z < best) best = z; } return best > 5.4 + k * 0.25; }
    for (yy = b; yy <= d; yy += 6) for (xx = a; xx <= c; xx += 6) if (!far(xx + 2.5, yy + 2.5)) for (y = yy; y < yy + 6 && y <= d; y++) for (x = xx; x < xx + 6 && x <= c; x++) {
      best = 99; for (i = 0; i < n; i++) { e = i * 6; f = i * 4; dx = x - q[e]; dy = y - q[e + 1]; t = (dx * L[f] + dy * L[f + 1]) / L[f + 2]; t = t < 0 ? 0 : t > 1 ? 1 : t; dx -= L[f] * t; dy -= L[f + 1] * t; r = q[e + 2] + (q[e + 5] - q[e + 2]) * t; z = M.sqrt(dx * dx + dy * dy) - r; if (z < best + k) { v = k ? M.max(0, k - M.abs(z - best)) / k : 0; if (z < best) { best = z; bi = i; bt0 = t; nx = dx / r; ny = dy / r; } best -= v * v * k * 0.25; } }
      if (best > 1.2) continue; f = bi * 4; sg = (nx * L[f + 1] - ny * L[f]) / L[f + 3]; z = best + (K.fl(x + bt, y + sd) - 0.5) * 1.7; if (z > 0) continue;
      t = bt0 * L[f + 3]; v = along(M.round(t * 1.5) + sd * 7 + bt, M.round(sg * 9) + sd * 3 + 64); w = -(nx * 0.62 + ny * 0.78);
      if (z > -1.7 && !(w > 0.25 && v > 0.9 - dry * 0.3)) { buf[y * W + x] = B32[m[0]]; continue; }
      w = w * 0.62 + (v - 0.5) * 0.9 * (0.5 + dry) + lit; buf[y * W + x] = B32[m[w > 0.52 ? 4 : w > 0.02 ? 3 : w > -0.36 ? 2 : w > -0.6 ? 1 : 0]];
    }
  }
  function dash(x0, y0, x1, y1, w, c, gap, sd) { var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0))) || 1, i, j, u, r; for (i = 0; i <= n; i++) { u = i / n; r = w * (1 - M.pow(M.abs(u * 2 - 1), 3) * 0.7); if (K.st(i + (sd || 0) * 17 + bt, (sd || 0) * 5) < (gap || 0)) continue; for (j = 0; j < r; j++) dot(M.round(x0 + (x1 - x0) * u + (M.abs(y1 - y0) > M.abs(x1 - x0) ? j - r / 2 : 0)), M.round(y0 + (y1 - y0) * u + (M.abs(y1 - y0) > M.abs(x1 - x0) ? 0 : j - r / 2)), c); } }
  function clothCol(U, V) { var k = U * 5.2, n = M.floor(k), f = k - n, e = [0.02, 0.24, 0.05, 0.34, 0.12, 0.26][n], s; if (V > 1 - e - (f < 0.14 || f > 0.88 ? 0.3 : 0) + 0.1 * M.sin(U * 40)) return -1; if (V > 0.6 && V < 0.74 && U > 0.3 && U < 0.36 || V > 0.44 && V < 0.53 && U > 0.68 && U < 0.74) return -1; s = along(M.round(V * 60) + bt, M.round(U * 46)); return s > 0.8 && V > 0.08 && f > 0.25 && f < 0.75 ? (s > 0.93 ? BO[3] : BO[2]) : s > 0.72 && V > 0.2 ? BO[0] : INK; }
  function redCol(U, V) { return V > 0.84 && M.abs(U - 0.5) < (V - 0.84) * 3 ? -1 : U > 0.72 || along(M.round(V * 40) + bt, M.round(U * 14)) < 0.2 ? CL[2] : U < 0.25 && along(M.round(V * 40), 9) > 0.5 ? CL[5] : CL[4]; }
  // o: x y where it is tied, a its way, len, w0 w1, t, amp, col, s, bend: how far the wind turns it on the way
  function rag(o) {
    var s = o.s || 1, L = o.len * s, n = M.ceil(L * 1.4), m = M.ceil(M.max(o.w0, o.w1) * s * 1.5), i, j, u, v, x = o.x, y = o.y, a, w, f, c, dx, dy; if (L < 2) return;
    for (i = 0; i <= n; i++) { v = i / n; a = o.a + (o.bend || 0) * v; dx = M.cos(a); dy = M.sin(a); if (i) { x += dx * L / n; y += dy * L / n; } f = (M.sin(o.t * 8.5 - v * 5.2 + (o.ph || 0)) + 0.4 * M.sin(o.t * 14 - v * 9)) * o.amp * s * v; w = (o.w0 + (o.w1 - o.w0) * M.pow(v, 0.7)) * s * (0.88 + 0.14 * M.sin(o.t * 7 - v * 6)); for (j = 0; j <= m; j++) { u = j / m; c = o.col(u, v); if (c < 0) continue; dot(x - dy * ((u - 0.5) * w + f), y + dx * ((u - 0.5) * w + f), c); } }
  }
  // A hand. x y the wrist, a its way, s its size, d 1 -1 on which side the thumb is; f: four fingers [angle, length, bend], th the thumb the same; m, seed. back: only the palm and what lies behind it; over: only the fingers
  function knuckle(q, i) { var c = M.cos(q.a), s = M.sin(q.a), l = [17, 19, 18.4, 15.4][i] * q.s, w = (1.5 - i) * 5.9 * q.s * q.d * (q.w || 1); return [q.x + c * l + s * w, q.y + s * l - c * w]; }
  function finger(q, i, F0) { var k = knuckle(q, i), a = q.a + F0[0] * q.d, l = [21, 25, 23, 18][i] * F0[1] * q.s, b = F0[2] * q.d, r = [3.9, 4.1, 3.9, 3.4][i] * q.s * (F0[3] || 1), x = k[0], y = k[1], c = [], j, X, Y; for (j = 0; j < 3; j++) { X = x + M.cos(a) * l * [0.42, 0.32, 0.26][j]; Y = y + M.sin(a) * l * [0.42, 0.32, 0.26][j]; c.push(x, y, r * [1.06, 1, 0.9][j], X, Y, r * [1.02, 0.92, 0.74][j]); x = X; y = Y; a += b; } limb(c, q.m, { seed: q.seed + i * 5, dry: q.dry }); if (q.s > 0.5) for (j = 1; j < 3; j++) { X = c[j * 6]; Y = c[j * 6 + 1]; a = M.atan2(c[j * 6 + 4] - Y, c[j * 6 + 3] - X); dash(X - M.sin(a) * r * 0.7, Y + M.cos(a) * r * 0.7, X + M.sin(a) * r * 0.5, Y - M.cos(a) * r * 0.5, 1, q.m[1], 0.1, i + j); } }
  function palm(q) {
    var a = knuckle(q, 0), b = knuckle(q, 3), c = M.cos(q.a), s = M.sin(q.a), e = q.s, t, x, y, r; if (q.th) { t = q.a + q.th[0] * q.d; x = q.x + c * 6 * e + s * 7 * e * q.d; y = q.y + s * 6 * e - c * 7 * e * q.d; r = 15 * q.th[1] * e; limb([x, y, 5 * e, x + M.cos(t) * r, y + M.sin(t) * r, 4.4 * e, x + M.cos(t) * r, y + M.sin(t) * r, 4.2 * e, x + M.cos(t) * r + M.cos(t + q.th[2] * q.d) * r * 0.8, y + M.sin(t) * r + M.sin(t + q.th[2] * q.d) * r * 0.8, 3 * e], q.m, { seed: q.seed + 31, k: 2 * e, dry: q.dry }); }
    limb([q.x, q.y, 6.6 * e, a[0] - c * 2 * e, a[1] - s * 2 * e, 5.6 * e, q.x, q.y, 6.6 * e, b[0] - c * 2 * e, b[1] - s * 2 * e, 5 * e, q.x + c * 9 * e, q.y + s * 9 * e, 8 * e, (a[0] + b[0]) / 2 - c * 3 * e, (a[1] + b[1]) / 2 - s * 3 * e, 7 * e], q.m, { seed: q.seed + 40, k: 4 * e, dry: q.dry });
    if (e > 0.5) for (t = 0; t < 4; t++) { a = knuckle(q, t); dash(q.x + (a[0] - q.x) * 0.45, q.y + (a[1] - q.y) * 0.45, a[0] - c * 4 * e, a[1] - s * 4 * e, 1, q.m[t & 1 ? 1 : 2], 0.35, t + 3); }      // sinews
  }
  function hand(q, over) { if (over !== 1) palm(q); if (over !== 0) for (var i = 3; i >= 0; i--) if (q.f[i] && q.f[i][1] > 0.05) finger(q, i, q.f[i]); }
  function lerpF(a, b, u) { return a.map(function (v, i) { return typeof v === 'number' ? v + (b[i] - v) * u : lerpF(v, b[i], u); }); }

  // ---------------------------------------------------------------- what is far off, and the stone: six drawings, made one at a time while there is nothing else to do (soon), in the tones of the deed
  var PIC = {};
  function teeth(n, st, amp, sd) { var a = [], x, i, c, d, y; for (x = 0; x < n; x++) { y = 99; for (i = -1; i < n / st + 1; i++) { c = (i + 0.2 + 0.6 * h(i, sd, 1)) * st; d = x - c; y = M.min(y, amp * (1 - (0.35 + 0.65 * h(i, sd, 2))) + (d < 0 ? -d * (1 + 0.4 * h(i, sd, 3)) : d * (0.6 + 0.4 * h(i, sd, 4)))); } a.push(y); } return a; }
  function air(x, y, v) { return along(M.round((x + v * 31) * 0.8 + y * 0.2), M.round((y - x * 0.25) * 0.55) + 40) * 0.6 + along(M.round(x * 0.5 + 60), M.round((y - x * 0.25) * 0.24)) * 0.4 + (K.fl(x + v * 40, y) - 0.5) * 0.08; }
  function stone(x, y, v) {                                          // as the wall itself: courses, open joints, trodden snow on its edge
    var CO = 25, c = M.floor((y + x * 0.07) / CO), yy = (y + x * 0.07) - c * CO, xx = K.md(x + c * 17 + 9 * h(c, 0, 12), 37), s = along(x * 2 + v * 31, M.round(y * 1.6 + x * 0.5) + v * 13), f = K.fl(x + v * 17, y), n = h(c, M.floor((x + c * 17 + 9 * h(c, 0, 12)) / 37), 13), e = 3 + 4 * K.big(x, 9, 9);
    if (y < e * 0.5) return f < 0.1 ? 4 : 6; if (y < e) return s > 0.35 ? 5 : 4; if (y < e + 5) return s > 0.7 ? 4 : 0; if (yy < 2) return s > 0.4 && f > 0.25 ? (y < 80 ? 4 : 3) : 0; if (xx < 2) return s > 0.66 ? 3 : 0; if (yy < 4 && s > 0.8) return 2; if (n > 0.6 && xx < 14 && s > 0.7) return 3; return s > 0.93 ? 2 : s > 0.88 ? 1 : 0;
  }
  function make(id, v, HH) {
    var T, q, r;
    if (id === 'stone') return K.sheet(200, M.ceil(HH * 0.42), function (x, y) { return stone(x, y, v); });
    if (id === 'corner') return K.sheet(130, HH, function (x, y) { r = 112 - (y < 14 ? K.fl(3, y) * 3 : 4 + y * 0.12 + 13 * h(M.floor(y / 25), 3, 41) + K.fl(5, y >> 1) * 4); if (x > r) return -1; if (x > r - 2 && y > 4) return K.st(y * 2, 9) > 0.45 ? 4 : 0; return stone(x + 40, y, v); });
    if (id === 'fog') return K.sheet(256, 150, function (x, y) { r = air(K.md(x, 256) < 40 ? x + 256 * (K.st(y * 3, 7) > x / 40 ? 1 : 0) : x, y, v); q = y / 150; return r > q * 1.5 - 0.12 ? -1 : r < 0.3 ? 3 : r > 0.62 ? 2 : K.st(x * 2, y * 2) > 0.8 ? 4 : 3; });
    q = id === 'down'; T = [teeth(200, 24, 22, 5), teeth(200, 33, 30, 7), teeth(200, 47, 34, 9)];
    return K.sheet(200, HH, function (x, y) {      // down: over the edge, the horizon high up and pale fog under it.  side: the sky, and the teeth at the bottom
      var i, b, d, e = air(x, y, v), s = along(x + y, y - x + v * 9), out = e < 0.2 ? 4 : e < 0.3 ? (q ? 5 : 4) : e > 0.58 ? 6 : 5;
      for (i = 0; i < 3; i++) { b = HH * (q ? [0.03, 0.07, 0.105] : [0.77, 0.83, 0.88])[i] + T[i][x]; d = y - b; if (d < 0) continue; r = q ? [20, 24, 26][i] : [40, 44, 200][i]; if (d > r + (K.fl(x >> 1, y) - 0.5) * 18 + (s - 0.5) * 14) continue; out = T[i][(x + 1) % 200] >= T[i][x] && d < 6 + 14 * K.fl(x, 3) && s > 0.35 ? 6 : s > 0.9 - d * 0.004 ? [5, 4, 2][i] : [4, 3, 0][i]; }
      return out;
    });
  }
  function pic(id, v, HH) { var k = id + v + ':' + HH; return PIC[k] || (PIC[k] = make(id, v, HH)); }
  function soon(HH) { if (R.Engine.frame % 2) return; var a = ['side', 'corner', 'down', 'stone'], i, v; for (i = 0; i < 4; i++) for (v = 0; v < 3; v++) if (!PIC[a[i] + v + ':' + HH]) { pic(a[i], v, HH); return; } }
  function bones(g, x, y, id, v, HH, hue) { g.drawImage(pic(id, v, HH).get(hue), M.round(x), M.round(y)); }

  // ---------------------------------------------------------------- he, from above: the flag, the shoulders, the red, the face. s: how near
  function him(X, Y, s, t, look, arm, gale) {
    var S = function (a) { return a.map(function (v, i) { return i % 3 === 2 ? v * s : i % 3 ? Y + v * s : X + v * s; }); }, sw = M.sin(t * 2.1) * 3;
    if (!arm) limb(S([-14, 14, 13, -6, 60, 13, 12, 12, 12, 8, 60, 13, -8, 56, 10, -14 + sw, 110, 7, 8, 56, 10, 16 + sw, 108, 7]), BLACK, { seed: 6, k: 6 * s, lit: 0.02 }); else limb(S([6, -26, 7, 15 + sw, -50, 4.6, 0, -26, 7, 3 + sw, -47, 4.4, 15 + sw, -50, 4, 20 + sw, -58, 3, 3 + sw, -47, 4, 4 + sw, -56, 3]), BLACK, { seed: 3, k: 2 * s, lit: -0.1 });      // his legs: a long way down
    rag({ x: X + 6 * s, y: Y - 8 * s, a: -0.42 - (gale || 0) * 0.1, bend: 0.5, len: 92, w0: 36, w1: 60, t: t, amp: 7, col: clothCol, s: s });
    limb(S(arm ? [-2, -4, 18, 5, -32, 11, -24, 4, 9.6, 22, -2, 10.4, -24, 4, 9.6, -29, 9, 6] : [-20, 8, 11, 22, 12, 10]), BLACK, { seed: 9, k: 6 * s, lit: 0.05 });
    rag({ x: X + 4 * s, y: Y + 8 * s, a: -0.12 - (gale || 0) * 0.1, bend: -0.35, len: 84, w0: 8, w1: 6.4, t: t, amp: 7, col: redCol, s: s, ph: 1.4 }); rag({ x: X + 6 * s, y: Y + 10 * s, a: 0.2, bend: -0.5, len: 46, w0: 7, w1: 5, t: t * 1.1, amp: 6, col: redCol, s: s, ph: 3.1 });
    limb(S([-10, 12, 5, 8, 14, 5]), [CL[1], CL[2], CL[3], CL[4], CL[4]], { seed: 5 });
    if (arm) { limb([X - 26 * s, Y + 7 * s, 9 * s, (X - 26 * s + arm[0]) / 2 - 4 * s, (Y + 5 * s + arm[1]) / 2, (7.4 * s + arm[2]) / 2 + 1, (X - 26 * s + arm[0]) / 2 - 4 * s, (Y + 5 * s + arm[1]) / 2, (7.4 * s + arm[2]) / 2 + 1, arm[0], arm[1], arm[2]], BLACK, { seed: 14, k: 3, lit: 0.06, dry: 0.7 }); if (arm[3]) limb([arm[0], arm[1], arm[2] + 1, arm[0] + (arm[3] - arm[0]) * 0.3, arm[1] + (arm[4] - arm[1]) * 0.3, arm[2] + 0.4], LINEN, { seed: 15, lit: -0.2 }); }
    face(X, Y, s, look || [0, 0]);
  }
  function face(X, Y, s, look) {
    var x, y, a, b, e, v, w, A = 14.6 * s, Bb = 19.5 * s, i; if (s < 0.16) { for (y = 0; y < M.max(2, 12 * s); y++) for (x = 0; x < M.max(1, 9 * s); x++) dot(X - 1 + x, Y - 1 + y, BO[5]); return; }
    for (y = M.floor(-Bb - 2); y <= Bb + 2; y++) for (x = M.floor(-A - 3); x <= A + 3; x++) {
      b = y / Bb; a = x / (A * (b > 0 ? 1 - 0.36 * b * b : 1 - 0.1 * b * b)); e = (M.sqrt(a * a + b * b) - 1) * A + (K.fl(x + 60 + bt, y + 60) - 0.5) * 1.5; if (e > (x > 0 ? 2.6 : 1.4)) continue;
      v = along(x * 2 + y + bt + 90, y * 2 - x + 70); if (e > (x < 0 && v > 0.55 ? 0.8 : -0.6)) { dot(X + x, Y + y, INK); continue; }
      w = -a * 0.55 - b * 0.35 + (v - 0.5) * 0.8; dot(X + x, Y + y, w > -0.12 ? BO[5] : w > -0.46 ? BO[4] : w > -0.72 ? BO[3] : BO[2]);
    }
    v = look[0] * 3 * s; w = look[1] * 3 * s; for (i = -1; i < 2; i += 2) { a = X + i * 6 * s + v; b = Y - 3 * s + w; dash(a - 3.8 * s, b - 0.6 * s * i, a + 3.8 * s, b + 0.4 * s * i, 3.6 * s, INK, 0, i + 5); dash(a, b, a, b + 3.4 * s, 2.6 * s, INK, 0, i + 6); if (s > 0.4) { dash(a - 4.4 * s, b - 4.6 * s, a + 3 * s, b - 5 * s, 1, BO[2], 0.3, i + 7); dash(a + 0.5 * s, b + 5 * s, a + 0.8 * s * i, b + 14 * s, 1, BO[1], 0.25, i + 8); } }
    if (s > 0.4) { dash(X + v * 0.7, Y + 0 * s, X - 1 * s + v * 0.7, Y + 8 * s, 1.4 * s, BO[3], 0.2, 2); dash(X - 3.4 * s + v * 0.6, Y + 12.4 * s, X + 3 * s + v * 0.6, Y + 12.2 * s, 1, BO[1], 0.1, 4); }
  }
  // your arm, out of the bottom of the picture: worn cloth, a wrist wrapped in linen. a: the way of the hand
  function sleeve(X, Y, a, HH, r) { var ex = X - M.cos(a) * 22, ey = Y - M.sin(a) * 22, bx = X + 46, by = HH + 26; r = r || 1; limb([ex + (bx - ex) * 0.02, ey + 2, 10.5 * r, bx, by, 25 * r], [INK, WO[1], WO[2], WO[3], WO[4]], { seed: 50, dry: 0.95, lit: -0.12 }); limb([X - M.cos(a) * 2, Y - M.sin(a) * 2, 6.8 * r, ex, ey, 8.6 * r], LINEN, { seed: 60, dry: 0.7, lit: 0.05 }); for (var i = 0; i < 4; i++) dash(X - M.cos(a) * (3 + i * 5) - 8 * r, Y - M.sin(a) * (3 + i * 5) + 1, X - M.cos(a) * (3 + i * 5) + 8 * r, Y - M.sin(a) * (3 + i * 5) - 3, 1, INK, 0.2, i); }
  function rips(g, m, HH, t, way) { var i, u, x, y, l; for (i = 0; i < 26; i++) { u = (h(i, 7, 201) + t * (0.7 + 0.7 * h(i, 8, 201))) % 1; l = 5 + 20 * h(i, 9, 201); x = -30 + u * 240; y = h(i, 10, 201) * HH + (way || -0.1) * x; K.fill(g, m[i % 3 ? 6 : 4], x, y, l, 1); if (i % 4 === 0) K.fill(g, m[6], x + 3, y + 1, l * 0.6, 1); } }

  // E: { s how large he is (1 near), x, y where his face is, look [x, y] where his eyes go, ledge 0 1, f [4] his fingers on it (1 holds, 0 off), mine { x, y, open 0..1 } or null, clasp 0..1, reach [x, y] his hand, hue }
  // E.near: the ledge from the side. his hand comes up over it: up 0..1 it comes, grip 0..1 it closes, slip how far it slid, gale 0..1
  var OPEN = [[-0.5, 1, -0.04], [-0.15, 1.04, 0.02], [0.18, 1, 0.05], [0.52, 0.94, 0.1]], GRIP = [[-0.12, 0.96, 0.16], [-0.04, 1, 0.08], [0.05, 0.98, 0.04], [0.16, 0.92, -0.06]], ROUND = [[-0.95, 0.86, -0.34], [-0.9, 0.95, -0.36], [-0.86, 0.95, -0.36], [-0.8, 0.86, -0.34]], PINCH = [[-0.1, 1.05, 0.06], [0.05, 0.62, 0.9], [0.12, 0.56, 1], [0.2, 0.5, 1.1]];
  function pov(S, E, g) {
    var HH = R.Engine.H, hue = E.hue || 0, m = ST.HUES[hue], v = M.floor(S.st.clock * 6) % 3, t = S.st.clock, still = S.o.still > 0.5, sx = M.sin(t * 1.3) * 1.6, sy = M.sin(t * 1.9) * 1.2, X = E.x + sx * 0.5, Y = E.y * HH + sy, s = E.s, L = 0.62 * HH, i, u, q, hx, hy, a, c, n;
    if (E.near) { nearby(S, E, g, HH, v, t, still); return; }
    bones(g, -10 + sx * 0.5, sy * 0.4 - 1, 'down', v, HH, hue); wet(HH);
    if (E.reach) { hx = E.reach[2] ? X + E.reach[2] * s : E.reach[0]; hy = E.reach[2] ? Y + E.reach[3] * s : E.reach[1] * HH; } else { hx = 66; hy = L - 26 + (E.pull || 0); }
    n = E.reach && E.reach[2] ? M.max(0.1, s * (E.hs || 1)) : 1; a = E.clasp !== undefined ? PI / 2 + 0.16 : E.reach ? PI / 2 + 0.3 : PI / 2 + 0.06;
    him(X, Y, s, still ? t * 0.35 : t, E.look, [hx - M.cos(a) * 9 * n, hy - M.sin(a) * 9 * n, 11 * n, hx, hy], S.o.gust);
    q = { x: hx, y: hy, a: a, s: E.reach ? n * 1.4 : 1.5, d: -1, m: SKIN, seed: 20, w: E.reach ? 1 : 1.06 };
    if (E.clasp !== undefined) { clasp(E, q, HH); lay(g); if (!still) rips(g, m, HH, t); return; }
    if (E.reach) { q.f = OPEN; q.th = [-1.0, 0.9, 0.3]; if (E.ledge) { lay(g); bones(g, -10 + sx, L + sy, 'stone', v, HH, hue); wet(HH); } hand(q); lay(g); }
    else {
      lay(g); bones(g, -10 + sx, L + sy, 'stone', v, HH, hue); wet(HH); q.y += sy; q.x += sx; for (i = 0, u = 0; i < 4; i++) u += E.f[i]; q.a += (4 - u) * 0.05; if (u < 1.2 && u > 0.05 && !still) q.x += M.sin(t * 47) * 0.7;
      for (i = 3; i >= 0; i--) if (E.f[i] <= 0.35) held(q, i, E.f[i]); if (u > 0.02) { q.th = [-1.15, 0.8, 0.5]; palm(q); } for (i = 3; i >= 0; i--) if (E.f[i] > 0.35) held(q, i, E.f[i]); lay(g);
    }
    if (E.mine) { wet(HH); yours(E.mine.x + sx, E.mine.y * HH + sy + 26, E.mine.open, HH); lay(g); }
    if (!still) rips(g, m, HH, t);
  }
  // one of the four, over the edge of the stone. u 1: it holds; 0.4: it stands up, straight at you; 0: it is gone
  function held(q, i, u) {
    if (u <= 0.03) return; var k = knuckle(q, i), x = k[0], y = k[1], w = M.min(1, (1 - u) / 0.6), z = u < 0.4 ? u / 0.4 : 1, r = 6.4 * (1 + 0.3 * w) * (0.6 + 0.4 * z), l = [31, 36, 34, 27][i], mx = x + (i - 1.5) * -1.2 + w * 3, my = y + l * 0.5 * (1 - w) - 3 * w, tx = x + (i - 1.5) * -2 + w * 7, ty = y + (l - (l + 24) * w) * z;
    limb([x, y, r * 1.02, mx, my, r, mx, my, r, tx, ty, r * (0.8 + 0.12 * w)], SKIN, { seed: 24 + i * 5, k: 1 }); if (w < 0.5) { dash(mx - 5, my, mx + 5, my - 1, 1.6, BO[2], 0, i); dash(mx - 4, my + 3, mx + 4, my + 2.6, 1, BO[3], 0.3, i); dash(tx - 2.4, ty + 1, tx + 2.4, ty + 0.6, 1, BO[2], 0.2, i + 3); } else dash(tx - 2, ty + 4, tx + 2, ty + 4, 1, BO[2], 0, i);
  }
  // your hand from below. open 0: finger and thumb, 1: all of them apart
  function yours(x, y, open, HH) { var a = -PI / 2 - 0.22; sleeve(x, y, a, HH, 1.3); hand({ x: x, y: y, a: a, s: 1.36, d: 1, m: TAN, seed: 70, f: lerpF(PINCH, OPEN, M.min(1, open)), th: lerpF([-0.42, 1.05, 0.62], [-0.95, 1.05, 0.3], M.min(1, open)) }); }
  // wrist in hand and hand round wrist; and yours opens. clasp 1 .. 0
  function clasp(E, q, HH) {
    var c = E.clasp, x = E.mine.x, y = E.mine.y * HH, a = -PI / 2 - 0.12, me = { x: x, y: y, a: a, s: 1.4, d: -1, m: TAN, seed: 70, f: lerpF(OPEN, ROUND, c), th: lerpF([-0.95, 1.05, 0.3], [-0.5, 0.9, -0.3], c) }; q.f = lerpF(OPEN, ROUND, M.max(0, c * 1.3 - 0.3)); q.th = lerpF([-1, 0.95, 0.2], [-0.5, 0.9, -0.3], c);
    sleeve(x, y, a, HH, 1.3); if (c > 0.5) { palm(me); palm(q); hand(q, 1); hand(me, 1); } else { hand(q); hand(me); }
  }
  // the third stone: out of nothing one hand, and it has the edge
  function nearby(S, E, g, HH, v, t, still) {
    var Tt = HH * 0.4, u = E.up, x = 121 + (1 - u) * 18 + (E.slip || 0) * 0.5, y = Tt + 42 + (1 - u) * 96 + (E.slip || 0), a = PI + 0.16 + (1 - u) * 0.8, w = E.gale || 0, X = 143 - w * 3 + (1 - u) * 8, Y = HH * 0.4 + 136 + (1 - u) * 70 + (E.slip || 0), q, i;
    bones(g, -10 - u * 2, -1, 'side', v, HH, E.hue || 0); wet(HH);
    him(X, Y, 1.2, still ? 0.4 : t, [-0.6, -0.9], null, w); if (w > 0) rag({ x: x + 4, y: y + 12, a: -0.2, bend: 0.3, len: 40 * w, w0: 10, w1: 14, t: t, amp: 5, col: clothCol });
    limb([X - 28, Y + 6, 12, x + 4, y + 54, 11.4, x + 4, y + 54, 11.4, x + 6, y + 9, 10], BLACK, { seed: 14, k: 3, lit: 0.08, dry: 0.7 }); limb([x + 6, y + 15, 11, x + 4, y + 6, 10.4], LINEN, { seed: 15, lit: -0.2 }); lay(g);
    bones(g, -8, Tt, 'corner', v, HH, E.hue || 0); wet(HH);
    q = { x: x, y: y, a: a, s: 1.7, d: 1, m: SKIN, seed: 20, w: 0.92, f: lerpF(OPEN, GRIP, E.grip), th: lerpF([-1.1, 1, 0.2], [-0.75, 0.9, 0.5], E.grip) }; hand(q);
    if (E.slip > 0.5) for (i = 0; i < 4; i++) dash(60 + i * 2, Tt + 3 + i * 9, 60 + i * 2 + E.slip * 1.4 + 4, Tt + 3 + i * 9, 2, BO[5], 0.2, i);      // four scratches
    lay(g); if (w > 0) rips(g, ST.HUES[E.hue || 0], HH, t * (1 + w), -0.12); if (E.hit > 0) for (i = 0; i < 26; i++) { a = h(i, 1, 220) * 2 * PI; w = (1 - E.hit) * (20 + 46 * h(i, 2, 220)); K.fill(g, i % 3 ? BO[5] : INK, 92 + M.cos(a) * w * 1.3, Tt + 2 - M.abs(M.sin(a)) * w, 1 + 4 * E.hit * h(i, 3, 220), 1 + 3 * E.hit * h(i, 4, 220)); }
  }
  R.Draught = R.Draught || {}; R.Draught.soon = function () { soon(R.Engine.H); }; R.Draught.rag = rag; R.Draught.brush = { wet: wet, lay: lay, limb: limb, dash: dash, dot: dot, along: along };
  // the hand leaves the stone (or yours) and goes with him: from now on its place is reckoned from his face
  function away(E, x, y) { var HH = R.Engine.H; E.hs = 1 / E.s; E.reach = [x, y, (x - E.x) / E.s, (y - E.y) * HH / E.s]; }

  // ================================================================ THE LAST STONE
  function mute() { R.Scenes.nfight.line = null; }                    // no words over this
  R.Draught.drop = function* (c, S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, end = o.rightT, n, Q, E, i, q, slab = null, set = S.settle;
    P.free = V.free = true; k.halt(V); V.haste = 1; H.ground(V, k); if (V.x < end - 14 || V.x > end - 3) k.go(V, end - 8, 0.1); V.flip = true; k.play(V, 'dy_straight', 0.3, 0, 0); c.pow = 1; c.fire(); if (o.rightT === end) o.rightT -= 22; o.edge = 'r'; o.windT = 1; o.stones = 0; S.go(o.rightT - 36); n = o.rightT;
    sfx('crack', 0.5); buzz([40]); cam(S, 1.15, end - 24, 9); k.shake(4); S.fx.hook = mute; yield 0.05;
    // what carried his stone runs out from under it, down and away. The stone itself stays where it is, in the air
    F.draught.state().fall.forEach(function (f, i) { if (f.x < n - 12 || f.y > 130) return; if (f.big) { slab = f; f.t = -99; return; } f.t = 0; f.vy = 340 + 80 * h(i, 1, 90); f.vx = 40 + 110 * h(i, 2, 90); });
    P.flip = false; S.st.top = 'r'; if (P.x > n - 36) { k.play(P, 'land', 0.4); k.go(P, n - 44, 0.3, k.eOut); } else if (P.x < n - 72) { k.play(P, 'walk'); k.go(P, n - 60, 0.5, k.eLin); } else k.play(P, 'stand');
    yield 0.2; tw(o, 'still', 1, 0.12); try { if (R.Audio.duck) R.Audio.duck(0, 2); } catch (e) { /* no music to hold */ } sfx('silence', 1, 1); k.lift(V, 2, 0.4, k.eIO); yield 0.24;      // nothing moves. He looks at what he stands on
    k.play(V, 'dy_straight', 0.3, 1, 1); sfx('tick', 0.5, 0.6); cam(S, 1.3, end - 24, 3); if (P.mt >= P.md) k.play(P, 'stand'); yield 0.36;                                                                              // and at you
    Q = hang(S); S.fx.back.push(function (g, ox, fy) { blade(S, Q, g, ox, fy); }); if (slab) { tw(slab, 'y', slab.y + 150, 0.3, 'in'); tw(slab, 'x', slab.x + 34, 0.3, 'in'); tw(slab, 'a', 1.6, 0.3, 'in'); tw(slab, 's', 0.5, 0.4, 'in'); }
    k.play(V, 'dy_gone', 0.2); V.trail = 0.3; k.halt(V); k.go(V, n + 9, 0.22); tw(V, 'y', LEDGE + 14, 0.24, 'in'); cam(S, 1, n - 6, 9); sfx('whoosh_s', 0.5); k.line(n + 12, -20, n + 12, 40, 3, 0.2); yield 0.24;
    Q.sword = 1; Q.hum = 1; sfx('clang', 0.42); sfx('stone', 0.6); k.line(n - 58, 70, n + 46, 56, 5, 0.2); k.spark(n - 4, 62, 22, 0.2, 1.8, 240, 23, 22); H.stone(S, n - 6, 62, 14, 1); k.shake(6); k.kick(2, 7); k.hold(0.07); yield 0.07; V.trail = 0; k.play(V, 'dr_ledge'); Q.held = true; Q.slip = 12; Q.fingers = 4; each(S, Q, 0);
    // the ledge, near: nothing. Then a hand
    E = Q.eye = { near: 1, up: 0, grip: 0, slip: 0, gale: 0, hit: 0 }; cut(S, 1, n); yield 0.1; tw(E, 'up', 1, 0.08, 'out'); yield 0.08; E.hit = 1; tw(E, 'hit', 0, 0.3, 'out'); tw(E, 'grip', 1, 0.06); sfx('hit', 0.6, 0.9); sfx('slam', 0.8, 0.6); k.shake(5); k.hold(0.05); buzz([50]); yield 0.26;
    tw(E, 'slip', 12, 0.16, 'io'); sfx('stone', 1.3, 0.7); sfx('string', 0.35, 0.7); k.shake(1.5); yield 0.32;                                      // it slides, and it holds
    tw(o, 'still', 0, 0.12); o.gust = 1.6; tw(E, 'gale', 1, 0.2, 'out'); sfx('gust', 0.5); sfx('thunder', 0.8, 0.5); k.shake(3); yield 0.46;      // and here it is again
    Q.eye = null; Q.slip = 6; tw(Q, 'slip', 0, 0.4, 'io'); cut(S, 1.2, n - 8); S.crumbsAt = n; R.Draught.crumbs(S, n, 1, 6); for (i = 0; i < 3; i++) { R.Draught.snow(S, n - 90, -10 - i * 24, 8, 0, 5); yield 0.07; }
    S.settle = function* () { S.settle = set; S.over = 'p'; hang(S); each(S, Q, 0); };
  };

  function start(S) { var k = S.kit, Q; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; k.halt(S.P); S.P.free = S.V.free = true; S.o.still = 0; Q = hang(S); Q.held = true; Q.fingers = 4; Q.sword = 1; S.P.y = 0; each(S, Q, 0); return Q; }
  function walk(S, a, x, sp, n) { var t = M.abs(x - a.x) / sp; S.kit.play(a, n || 'walk'); a.haste = sp / (a === S.P ? 40 : 50); a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function* steps(t, n, p, v) { for (var i = 0; i < n; i++) { sfx('step', p + (i & 1) * 0.06, v || 0.6); yield t / n; } }

  F.on('draught', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, x = S.o.rightT, Q = start(S), t; if (V.clip !== 'dr_ledge') k.play(V, 'dr_ledge'); Q.want = 'choose'; Q.rise = S.st.rise || 0; Q.w = 0; Q.n = 0; cam(S, 1.2, x - 14, 4); yield 0.05;
      t = walk(S, P, x - 15, M.max(46, M.abs(x - 15 - P.x) / 0.7)); yield* steps(t, M.max(2, M.round(t / 0.3)), 0.62); P.flip = false; k.play(P, 'dy_look'); R.Draught.crumbs(S, x, 1, 6); sfx('stone', 1.4, 0.4); cam(S, 1.55, x + 4, 3); yield 0.2; k.play(V, 'dr_ledge2', 0.5, 0, 0); k.play(V, 'dr_ledge2'); yield 0.15;
    },
    // he hangs there and it is not a picture: a finger goes, crumbs fall on his mask, he looks down once and back at your hand, the sword bends, the wind pulls
    wait: function (S, dt) {
      var Q = S.dy, V = S.V, k = S.kit, x = S.o.rightT, a = [0.5, 1.1, 1.7, 2.5, 3.2, 3.9]; if (!Q || !Q.held) return; Q.w = (Q.w || 0) + dt; if (Q.w < a[Q.n || 0]) return; Q.n = (Q.n || 0) + 1;
      if (Q.n === 1) { Q.fingers = 3; Q.slip = 5; tw(Q, 'slip', 2, 0.3, 'io'); sfx('stone', 1.5, 0.4); R.Draught.crumbs(S, x, 1, 6); }
      else if (Q.n === 2) { Q.fingers = 4; tw(Q, 'slip', 0, 0.2, 'io'); sfx('step', 1.4, 0.3); S.st.fx.burst('shard', V.x - 8, 14, 7, { dir: PI / 2, spread: 2, speed: 0.7, colors: [5, 6, 7, 8] }); V.white = 6; }
      else if (Q.n === 3) { k.play(V, 'dy_down1'); sfx('string', 0.4, 0.25); }
      else if (Q.n === 4) { k.play(V, 'dr_ledge2'); k.play(S.P, 'dy_crouch'); sfx('step', 0.7, 0.4); }
      else if (Q.n === 5) { Q.hum = 1; sfx('string', 0.34, 0.5); sfx('stone', 0.9, 0.3); Q.slip = 3; tw(Q, 'slip', 0, 0.6, 'io'); }
      else { S.o.gust = 0.9; sfx('gust', 0.8, 0.4); k.play(S.P, 'dy_look', 0.1, 1, 1); Q.w = -0.6; Q.n = 0; }
    },

    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, x = S.o.rightT, Q = start(S), E, i; Q.want = 'deed'; k.play(V, 'dr_ledge2'); k.play(P, 'dy_crouch'); k.go(P, x - 14, 0.2); cam(S, 1.5, x - 8, 5); sfx('step', 0.6, 0.6); yield 0.7;
      // with your eyes. The first two are quick. mine: finger and thumb are 26 left of it and 22 over it
      E = Q.eye = { s: 1.16, x: 112, y: 0.375, look: [-0.5, 0.7], ledge: 1, f: [1, 1, 1, 1], mine: { x: 138, y: 0.98, open: 0 }, hue: 0 }; cut(S, 1, x); tw(E.mine, 'y', 0.86, 0.4, 'out'); yield 0.5;
      for (i = 0; i < 2; i++) { tw(E.mine, 'x', 105 - i * 9, 0.22, 'out'); tw(E.mine, 'y', 0.745, 0.22, 'out'); yield 0.27; sfx('tick', 0.7 - i * 0.1); sfx('crack', 1.3 - i * 0.2, 0.5); k.shake(1.4); buzz([16]); E.hue = 1; if (!i) dye('break', x, 0, 0.1, 0.8); tw(E.f, 3 - i, 0, 0.34, 'in'); tw(E.mine, 'y', 0.63, 0.24, 'out'); tw(E.mine, 'x', 112 - i * 9, 0.24, 'out'); yield 0.32; sfx('stone', 1.2, 0.4); tw(E, 'x', E.x + 2, 0.1); tw(E, 'y', E.y - 0.012, 0.1, 'out'); tw(E, 's', 1.13 - i * 0.04, 0.1); E.pull = 1 + i; tw(E.mine, 'y', 0.8, 0.18); yield 0.14; }
      // from the side: two fingers, and the wind has the rest of him
      Q.eye = null; Q.fingers = 2; Q.slip = 6; cut(S, 1.3, x + 10); S.o.gust = 1; V.hurt = 0.1; k.play(V, 'dy_down1'); tw(ST, 'k', 0.24, 1, 'out'); sfx('string', 0.5, 0.6); Q.hum = 0.7; R.Draught.crumbs(S, x, 1, 8); yield 0.45; k.play(V, 'dr_ledge2'); tw(Q, 'slip', 8, 0.3); yield 0.4;
      Q.eye = E; cut(S, 1, x); E.look = [0, 0.1]; tw(E.mine, 'x', 87, 0.36, 'io'); yield 0.3; tw(E.mine, 'y', 0.745, 0.2); yield 0.22; sfx('crack', 0.9, 0.7); k.shake(2); buzz([24]); tw(E.f, 1, 0, 0.36, 'in'); tw(E.mine, 'y', 0.63, 0.3); tw(E.mine, 'x', 94, 0.3); yield 0.46; sfx('silence', 1, 1); S.o.still = 1;       // he looks at you now
      tw(E.mine, 'x', 80, 0.4, 'io'); tw(E.mine, 'y', 0.75, 0.4, 'io'); tw(E, 's', 1.2, 1.2, 'io'); yield 0.7; tw(E.f, 0, 0.5, 0.5, 'io'); tw(E.mine, 'y', 0.66, 0.5, 'io'); yield 0.56; tw(E.f, 0, 0, 0.12, 'in'); sfx('tick', 0.4); buzz([60]); yield 0.09;
      S.o.still = 0; S.o.gust = 1.8; sfx('gust', 0.5); sfx('whoosh_s', 0.45); away(E, 67, 0.55); tw(E, 's', 0.05, 0.95, 'in'); tw(E, 'x', 128, 0.95, 'in'); tw(E, 'y', 0.25, 0.95, 'in'); tw(E.mine, 'y', 0.8, 0.8, 'io'); tw(E.mine, 'open', 1, 0.4, 'out'); yield 0.92;      // the wind takes him
      Q.eye = null; Q.held = false; Q.fingers = 0; cut(S, 1, x + 4); V.x = V.px = x + 34; V.y = 40; k.play(V, 'dy_gone'); V.flip = true; k.halt(V); tw(V, 'x', x + 120, 1.1, 'in'); tw(V, 'y', 190, 1.1, 'in'); tw(ST, 'k', 1, 1.5, 'out'); k.play(P, 'dy_look'); Q.hum = 1; sfx('string', 0.3, 0.9); yield 0.7; V.hidden = true; yield 0.4; sfx('string', 0.3, 0.5); Q.hum = 1; k.play(P, 'dy_wait'); cam(S, 1.2, x - 4, 1.6); yield 0.8; Q.hum = 0.8; sfx('string', 0.3, 0.3); yield 0.4; ST.set('break', 1);
    },

    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, x = S.o.rightT, Q = start(S), E, i, o = S.o; E = yield* grip(S, Q);
      // all of you, backwards
      sfx('yank', 0.6); tw(E, 's', 1.7, 0.46, 'in'); tw(E, 'x', 104, 0.46, 'in'); tw(E, 'y', 0.44, 0.46, 'in'); tw(E.mine, 'y', 0.94, 0.46, 'in'); tw(E.reach, 1, 0.84, 0.46, 'in'); k.shake(2); yield 0.44;
      Q.eye = null; Q.held = false; Q.fingers = 0; cut(S, 1.35, x - 12); k.play(P, 'dy_heave', 0.7); k.go(P, x - 30, 0.7, k.eOut); P.skid = 0.4; V.x = V.px = x + 4; V.y = 34; k.play(V, 'dy_over', 0.8); k.lift(V, 6, 0.4, k.eOut); sfx('shove', 0.6); tw(ST, 'k', 0.3, 1, 'out'); yield 0.4; k.lift(V, 0, 0.2); k.go(V, x - 18, 0.4, k.eOut); sfx('land', 0.5); sfx('stone', 0.8, 0.5); k.puff(x - 14, -30, false); yield 0.4;
      // on your backs, the two of you
      k.play(P, 'dy_flat', 0.2); k.play(P, 'dy_flat'); P.flip = false; k.go(P, x - 58, 0.24); V.flip = true; k.play(V, 'dr_back'); V.flip = false; k.go(V, x - 24, 0.2); sfx('land', 0.7, 0.6); k.shake(1.6); cam(S, 1.3, x - 36, 4); yield 1.25; sfx('bell', 1.2, 0.3);
      // he gets up first. There is a hole in the wall: he kicks a beam out over the drop, stands a frame on it, and nails it shut plank by plank, further out each time
      k.play(V, 'dy_rise0', 0.5); yield 0.45; S.st.top = 'r'; i = walk(S, V, x - 18, 60, 'dy_walk0'); V.flip = false; yield i; cam(S, 1, x + 14, 4); k.play(P, 'dy_sit'); k.play(V, 'dy_heave0', 0.44); sfx('door_burst', 0.5, 0.5); sfx('yank', 0.5, 0.7); yield 0.14; tw(Q, 'frame', 0.5, 0.3, 'in'); yield 0.3; sfx('slam', 0.6); sfx('land', 0.5); k.shake(3); tw(Q, 'frame', 0.99, 0.34, 'in'); yield 0.34; Q.frame = 1; sfx('slam', 0.8, 0.7); k.shake(2);
      for (i = 1; i <= 5; i++) { k.play(V, 'dy_walk0'); V.haste = 1.4; k.go(V, x - 14 + i * 13, 0.14, k.eLin); tw(o, 'shut', i / 5, 0.18, 'out'); yield 0.15; V.haste = 1; k.play(V, 'dr_nail', 0, 0, 2); yield 0.13; sfx('clank', 0.7 + i * 0.05); sfx('hit', 0.9, 0.5); k.shake(1.6); k.spark(V.x + 14, -46, 6, -PI / 2, 2, 90, 23, 22); tw(ST, 'k', 0.3 + i * 0.14, 0.4, 'out'); yield 0.1; }
      o.windT = 0; o.wind = 0; tw(Q, 'fall', 1, 1.2, 'out'); sfx('land', 0.4, 0.6); yield 0.3; k.play(V, 'dy_stand0'); yield 0.2; V.flip = true; k.play(V, 'dy_walk0'); k.go(V, x + 8, 0.9, k.eLin); ST.set('letup', 1); sfx('bell', 0.9, 0.35); cam(S, 1.1, x - 8, 1.5); yield 0.9; k.play(V, 'dy_stand0'); yield 0.3;
    },

    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, x = S.o.rightT, Q = start(S), E; E = yield* grip(S, Q); sfx('bell', 1.1, 0.3); tw(E, 's', 1.2, 0.7, 'io'); tw(E, 'y', 0.345, 0.7, 'io'); yield 0.8;
      // one finger after the other? No. All of them at once, slowly
      S.o.still = 1; sfx('silence', 1, 1); E.look = [-0.7, 1]; yield 0.4; tw(E, 'clasp', 0, 0.55, 'io'); yield 0.3; sfx('lie', 0.6, 0.6); E.hue = 3; dye('betray', x + 2, 0, 0.1, 0.6); buzz([60]); k.punch(0.04); yield 0.5;
      away(E, 84, E.reach[1]); S.o.still = 0; S.o.gust = 1; sfx('whoosh_s', 0.4); sfx('gust', 0.45); tw(E, 's', 0.06, 1.7, 'in'); tw(E, 'x', 100, 1.7, 'in'); tw(E, 'y', 0.27, 1.7, 'in'); tw(E.mine, 'y', 0.8, 1.4, 'io'); yield 1.72;      // he never looks away from it
      Q.eye = null; Q.held = false; Q.fingers = 0; cut(S, 1.05, x + 2); k.play(P, 'dy_open'); P.x = P.px = x - 13; V.x = V.px = x + 20; V.y = 74; V.flip = true; k.play(V, 'dy_gone'); k.halt(V); tw(V, 'x', x + 46, 1.4, 'in'); tw(V, 'y', 210, 1.3, 'in'); tw(ST, 'k', 1, 1.6, 'out'); sfx('thunder', 0.6, 0.4); yield 1.2; V.hidden = true; cam(S, 1.35, x - 6, 1.6); Q.hum = 0.8; sfx('string', 0.35, 0.5); yield 1.1; k.play(P, 'dy_wait'); sfx('tick', 0.5, 0.5); yield 0.5; ST.set('betray', 1);
    }
  });
  // the same for the two that need one: your hand goes down, his comes up, and it holds
  function* grip(S, Q) {
    var k = S.kit, P = S.P, V = S.V, x = S.o.rightT, E; Q.want = 'deed'; k.play(V, 'dr_ledge2'); k.play(P, 'dy_crouch'); k.go(P, x - 13, 0.2); cam(S, 1.5, x - 6, 5); sfx('step', 0.6, 0.6); yield 0.45; k.play(P, 'dy_down'); yield 0.45;
    E = Q.eye = { s: 0.95, x: 112, y: 0.32, look: [-0.4, 0.9], clasp: 0, reach: [84, 0.44], mine: { x: 88, y: 1.08 }, hue: 0 }; cut(S, 1, x); tw(E.mine, 'y', 0.735, 0.4, 'out'); tw(E.reach, 1, 0.5, 0.5, 'out'); yield 0.46; tw(E.reach, 1, 0.56, 0.12, 'in'); tw(E.mine, 'y', 0.65, 0.12, 'in'); yield 0.1; tw(E, 'clasp', 1, 0.07); yield 0.05; sfx('lock', 0.7); sfx('hit', 1.2, 0.5); k.shake(2.4); buzz([30]); Q.fingers = 0; dye('letup', x + 2, 0, 0.1, 1); E.hue = 2; yield 0.5; return E;
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
