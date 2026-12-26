// SHOW ME MY RIVAL 2.0 - the end of the Draught: the last stone, his one hand on the ledge, and what you do with it. Coroutines on the stage S (_fort.js, F.on).
//   R.Draught.drop(c, S)   the end of every last blow (draught_yours.js): wind and sound stop, he looks down, at you, and falls; the sword goes into the wall and one hand has the ledge; the wind comes back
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
  // you, standing over it with an open hand
  clip('dy_open', [1000, 1000], { loop: true, fast: 0.3 }, null, [{ h: [-2, 10], n: [1.6, 18.4], b: -0.6, f: [4, 0], g: [-6, 0], a: [-4, 9], l: 0, in: 2, s: 205, o: [10, 11], of: 1, fg: 1, r: -30 }, { h: [-2, 10], n: [1.6, 18.2], b: -0.7, f: [4, 0], g: [-6, 0], a: [-4, 9], l: 0, in: 2, s: 205, o: [10, 10.6], of: 1, fg: 1, r: -32 }]);
  // he comes over the edge on his chest; and he falls with his arm still up, his face to you
  clip('dy_over', [220, 260, 300], { fast: 0.12 }, [{ h: [2, 8], n: [6, 19], b: -1, f: [0, -8], g: [-4, -6], a: [13, 16], l: 0, o: [15, 17], of: 1, fg: 1, r: 14 }, { h: [-5, 5], n: [8, 10], b: -1, f: [-14, -5], g: [-12, -9], a: [16, 1], l: 0, o: [19, 2], of: 1, fg: 1, r: 8 }, { h: [-7, 5], n: [6, 9], b: -1.6, f: [-18, 0], g: [-14, 0], a: [10, 1], l: 0, o: [14, 1], of: 1, fg: 1, r: -26 }]);
  clip('dy_gone', [300, 300], { loop: true, fast: 0.14 }, [{ h: [0, 13], n: [-4, 23.6], b: 1.6, f: [9, 6], g: [2, 2], a: [-13, 26], e: 1, l: 0, o: [5, 36], oe: 1, fg: 1, r: 26 }, { h: [0, 13], n: [-4.6, 23.2], b: 1.8, f: [10, 7.6], g: [1, 1], a: [-13.6, 27.4], e: 1, l: 0, o: [4.4, 36], oe: 1, fg: 1, r: 28 }]);

  // without it: the sword stays where it is, in the wall
  function bare(n, from, dur, o) { clip(n, dur, o, V7[from].map(function (q) { var p = {}, k; for (k in q) p[k] = q[k]; p.l = 0; delete p.w; return p; })); }
  bare('dy_stand0', 'stand', V7.stand.map(function () { return 850; }), { loop: true, fast: 0.16 }); bare('dy_walk0', 'walk', V7.walk.map(function () { return 117; }), { loop: true, even: 1, feet: 1, fast: 0.14, go: [40, 0] });
  clip('dy_rise0', [200, 240, 200], { fast: 0.12 }, [{ h: [-3, 4], n: [-9, 14], b: 0.6, f: [9, 0], g: [2, 0], k: [1, 1], a: [-10, 2], l: 0, o: [-4, 8], r: 20 }, { h: [-5, 6], n: [2, 15], b: -1.4, f: [5, 0], g: [-9, 0], a: [5, 7], l: 0, o: [8, 3], of: 1, r: -20 }, { h: [-1, 12], n: [2, 22], b: -1, f: [5, 0], g: [-6, 0], a: [5, 10], l: 0, o: [-5, 12], r: -14 }]);

  // ================================================================ what hangs on the stage
  function hang(S) {
    var st = S.st, Q = S.dy, D = R.Draught; if (!Q || Q.o !== S.o || Q.gone) Q = S.dy = { o: S.o, sword: 0, hum: 0, held: false, eye: null, want: null, rise: 0, fall: 0, fingers: 0, t: 0 };
    function mine() { return R.Scenes.nfight.stage === S && S.dy === Q; }
    if (!Q.f || st.front !== Q.f) { Q.f = st.front = function (g, ox, fy) { if (mine()) front(S, Q, g, ox, fy); }; }
    if (!Q.b || !Q.on) { Q.b = function (g, ox, fy) { if (mine()) blade(S, Q, g, ox, fy); }; }
    st.behind = Q.b; Q.on = true;
    st.each = function (dt) { if (mine()) each(S, Q, dt); }; return Q;
  }
  function each(S, Q, dt) {
    var V = S.V, o = S.o, H0 = R.Engine.H, w; Q.t += dt; Q.hum = M.max(0, Q.hum - dt * 0.5);
    if (Q.held) { S.kit.halt(V); V.airborne = false; V.y = LEDGE + (Q.slip || 0); V.x = o.rightT + 4; V.flip = true; }
    if (Q.want) { w = Q.want === 'choose' ? S.floor - 74 : H0 * 0.5; w = w - S.floor; Q.rise += (w - Q.rise) * M.min(1, dt * 5); S.st.rise = Q.rise; }      // the wall stands high in the picture: there is somebody under it
  }
  function blade(S, Q, g, ox, fy) { if (!Q.sword) return; var x = S.o.rightT - ox, a = 7 + (Q.hum > 0 ? M.sin(Q.t * 70) * 3.4 * Q.hum : 0); F.draughtSword(g, x - 22, fy + 64, a, 58, ST.k >= 1 ? ST.hue : 0); }
  function front(S, Q, g, ox, fy) {
    var i, x = S.o.rightT - ox, y, w; if (Q.fall > 0) for (i = 0; i < 70 * Q.fall; i++) { w = i % 5 ? 1.5 : 2.5; y = (h(i, 1, 211) * 460 + Q.t * (26 + 14 * h(i, 2, 211))) % 460 - 20; R.Draught.fill(g, BO[5], h(i, 3, 211) * 180, y, w, w); } if (Q.eye) { pov(S, Q.eye, g); return; }
    if (Q.held && Q.fingers > 0) for (i = 0; i < Q.fingers; i++) { R.Draught.fill(g, INK, x - 9 + i * 2.5, fy + (i % 3 ? 0 : 0.5), 3, 8); R.Draught.fill(g, BO[4], x - 8.5 + i * 2.5, fy + (i % 3 ? 0.5 : 1), 2, 6); }      // his fingers on the stone
  }
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }

  // ================================================================ through your eyes: over the edge, down
  // E: { s how large he is (1 near), x, y where his face is, look [x, y] where his eyes go, ledge 0 1, f [4] his fingers on it (1 holds, 0 off), mine { x, y, open 0..1, pinch } or null, clasp 0..1, reach [x, y] his hand, hue }
  function pov(S, E, g) {
    var D = R.Draught, m = ST.HUES[E.hue || 0], HH = R.Engine.H, b = R.Grit.beat(), i, a, r, q, x, y, s = E.s, X = E.x, Y = E.y * HH, L = 0.62 * HH, u, w, vx = 98, vy = 0.27 * HH, t = S.st.clock, hx, hy, c, z;
    D.fill(g, m[5], 0, 0, 180, HH);
    for (i = 0; i < 40; i++) { a = h(i, 1, 201) * 2 * PI; r = 26 + 170 * h(i, 2, 201); q = r + 14 + 50 * h(i, 3, 201); D.seg(g, m[i % 4 ? 4 : i % 8 ? 6 : 3], vx + M.cos(a) * r, vy + M.sin(a) * r * 1.3, vx + M.cos(a + 0.04) * q, vy + M.sin(a + 0.04) * q * 1.3, 1, 2 + 4 * h(i, 4, 201)); }      // the air between you and the ground
    for (i = 0; i < 9; i++) { a = i / 9 * 2 * PI + 0.3; r = 13 + 11 * h(i, 5, 201); x = vx + M.cos(a) * r; y = vy + M.sin(a) * r * 0.9; w = 6 + 7 * h(i, 6, 201); D.shape(g, m[i % 3 ? 0 : 2], [x - w, y + w * 0.7, x - 1, y - w, x + 2, y - w * 0.6, x + w, y + w * 0.6, x + 1, y + w * 0.2], 1, i); D.seg(g, m[6], x - 1, y - w, x - w * 0.4, y, 1); }      // the teeth, small
    u = (t * 1.6) % 1; for (i = 0; i < 26; i++) { a = h(i, 7, 201) * 2 * PI; r = ((h(i, 8, 201) + t * (S.o.still > 0.5 ? 0 : 1.3)) % 1); q = 20 + r * r * 230; D.fill(g, m[6], vx + M.cos(a) * q, vy + M.sin(a) * q * 1.3, 1 + r * 3, 1 + r * 3); }
    // him: the flag under him, shoulders, the red, the face
    function P(p) { return p.map(function (v, k) { return k & 1 ? Y + v * s : X + v * s; }); }
    c = M.sin(t * 5) * 4; D.shape(g, INK, P([-20, 6, -30, 24, -24, 40, -10, 30, 4, 46 + c, 14, 32, 30, 50 - c, 34, 30, 62 + c, 34, 44, 16, 78, 4 + c, 46, -4, 70 - c, -26, 34, -20, 40, -46 + c, 16, -26, 2, -34, -10, -20, -26, -16]), 3 * s, 3);
    if (s > 0.2) for (i = 0; i < 5; i++) D.seg(g, m[3], X + (12 + i * 3) * s, Y + (12 - i * 9) * s, X + (40 + 5 * i) * s, Y + (22 - i * 13) * s + c * 0.4, 1);
    for (i = 0; i < 9; i++) { a = i / 9; D.seg(g, CL[i % 4 ? 4 : 3], X + (4 + i * 8) * s, Y + (14 - i * 3 + M.sin(t * 9 - i * 0.8) * (1 + i * 0.7)) * s, X + (13 + i * 8) * s, Y + (11 - i * 3 + M.sin(t * 9 - 0.8 - i * 0.8) * (1 + i * 0.7)) * s, M.max(1, (8 - i * 0.4) * s)); }
    hx = E.reach ? E.reach[0] : 66; hy = E.reach ? E.reach[1] * HH : L - 2; if (E.reach && E.reach[2]) { hx = X + E.reach[2] * s; hy = Y + E.reach[3] * s; }
    w = M.max(1.4, 15 * s); z = E.reach ? M.max(1.6, (E.reach[2] ? 17 * s : 23)) : 36; D.seg(g, BO[4], X - 13 * s, Y + 8 * s, hx - 1.4, hy, w + 1.6, z + 2); D.seg(g, INK, X - 12 * s, Y + 9 * s, hx, hy, w, z); D.seg(g, BO[2], X - 15 * s, Y + 14 * s, hx - z * 0.3, hy - 8 * s, 1, 1.6);      // the arm comes up at you
    face(D, g, X, Y, s, E.look || [0, 0]);
    if (E.ledge) {
      D.shape(g, INK, [0, L, 24, L + 2, 60, L - 1, 110, L + 2, 150, L - 2, 180, L + 1, 180, HH, 0, HH], 0, 2); for (i = 0; i < 36; i++) { x = h(i, 1, 202) * 180; D.fill(g, h(i, 2, 202) > 0.3 ? BO[4] : BO[3], x, L - 1 + h(i, b, 203) * 2, 6 + 14 * h(i, 3, 202), 2); D.fill(g, i % 5 ? PR.steel[1] : PR.steel[2], h(i, 4, 202) * 180, L + 12 + h(i, 5, 202) * HH * 0.34, 5 + 22 * h(i, 6, 202), 1 + (i & 1)); }
      for (i = 0; i < 4; i++) finger(D, g, 42 + i * 15 + (i === 0 || i === 3 ? 0 : 0), L, E.f[i], i, t);
    }
    if (E.clasp !== undefined) hands(D, g, hx, hy, E, HH);
    if (E.mine && E.clasp === undefined) mine(D, g, E.mine.x, E.mine.y * HH, E.mine.open, HH);
  }
  function face(D, g, X, Y, s, look) {
    var i, o = [], q = [], a, v, w; if (s < 0.16) { D.fill(g, BO[5], X - 1, Y - 1, M.max(1, 9 * s), M.max(1, 11 * s)); return; }
    for (i = 0; i < 20; i++) { a = i / 20 * 2 * PI; v = M.sin(a); w = M.cos(a) * (v > 0 ? 1 - 0.34 * v * v : 1); o.push(X + w * 15.5 * s, Y + v * 19.5 * s); q.push(X + w * 13.6 * s, Y + v * 17.4 * s); } D.shape(g, INK, o, 0, 4); D.shape(g, BO[4], q, 0.5, 5); D.shape(g, BO[5], q.map(function (v, i) { return i & 1 ? Y + (v - Y) * 0.8 - 2.4 * s : X + (v - X) * 0.72 + 2 * s; }), 0, 6);
    v = look[0] * 3 * s; w = look[1] * 3 * s; for (i = -1; i < 2; i += 2) { D.fill(g, INK, X + i * 6.4 * s - 3.6 * s + v, Y - 3 * s + w, 7 * s, M.max(1, 2.6 * s)); D.fill(g, INK, X + i * 6.4 * s - 1 * s + v, Y - 0.6 * s + w, 2.4 * s, 2.4 * s); D.fill(g, BO[2], X + i * 6.4 * s - 0.6 * s + v, Y + 2.4 * s + w, M.max(1, 1.2 * s), 7 * s); } D.fill(g, BO[2], X - 1 + v * 0.7, Y + 2 * s, M.max(1, 1.6 * s), 5 * s);
  }
  // one of the four, over the edge of the stone. u 1: it holds; 0: it is off, and stands in the air
  function finger(D, g, x, L, u, i, t) {
    var len = [25, 30, 28, 21][i], y0 = L - 13, y1 = L + len * u - 16 * (1 - u), k = 1 - u, w = 11, lean = k * (4 + i * 2), p, sh = u < 1 && u > 0.05 ? M.sin(t * 60) * 0.8 : 0; if (u <= 0.02) return;
    x += sh; p = [x - w / 2, y0, x + w / 2, y0, x + w / 2 + lean, y1 - 4, x + w / 2 - 2 + lean, y1, x - w / 2 + 2 + lean, y1, x - w / 2 + lean, y1 - 4]; D.shape(g, INK, p.map(function (v, j) { return j & 1 ? v + (v > y0 ? 2 : -1) : v + (v > x + lean * 0.5 ? 1.8 : -1.8); }), 0, 1); D.shape(g, BO[4], p, 0.4, 2); D.fill(g, BO[5], x - 2, y0 + 1, 4, M.max(1, (y1 - y0) * 0.5)); if (u > 0.4) { D.fill(g, BO[2], x - 4, L + 1, 8, 1); D.fill(g, BO[2], x - 4, L + len * 0.5 * u, 8, 1); D.fill(g, BO[2], x + 3.5, y0 + 3, 1, y1 - y0 - 7); }
  }
  // your hand, from below, in its sleeve. open 0 two fingers that take hold of something, 1 all five apart
  function mine(D, g, x, y, open, HH) {
    var i, a, l, X = x + 13, Y = y + 26; sleeve(D, g, X, Y, HH); for (i = 0; i < 5; i++) { a = -PI / 2 - 0.25 + (i - 2) * (0.1 + 0.34 * open) + (open < 0.5 && i > 1 ? 0.5 : 0); l = [17, 24, 26, 23, 17][i] * (open < 0.5 && i > 1 ? 0.45 : 1); D.seg(g, INK, X + (i - 2) * 3, Y - 4, X + (i - 2) * 3 + M.cos(a) * l, Y - 4 + M.sin(a) * l, 9, 7.4); }
    D.shape(g, INK, [X - 13, Y - 8, X + 11, Y - 9, X + 13, Y + 8, X - 12, Y + 10], 1, 3); for (i = 0; i < 5; i++) { a = -PI / 2 - 0.25 + (i - 2) * (0.1 + 0.34 * open) + (open < 0.5 && i > 1 ? 0.5 : 0); l = [16, 23, 25, 22, 16][i] * (open < 0.5 && i > 1 ? 0.45 : 1); D.seg(g, WO[4], X + (i - 2) * 3, Y - 4, X + (i - 2) * 3 + M.cos(a) * l, Y - 4 + M.sin(a) * l, 6, 4.4); D.seg(g, WO[5], X + (i - 2) * 3 - 1.6, Y - 6, X + (i - 2) * 3 - 1.6 + M.cos(a) * l * 0.7, Y - 6 + M.sin(a) * l * 0.7, 1); }
    D.shape(g, WO[3], [X - 11, Y - 6, X + 9, Y - 7, X + 11, Y + 8, X - 10, Y + 9], 1, 4); wraps(D, g, X, Y + 3);
  }
  function sleeve(D, g, X, Y, HH) { D.seg(g, INK, X, Y, X + 34, HH + 20, 27, 74); D.seg(g, WO[2], X, Y + 2, X + 34, HH + 20, 23, 68); for (var i = 0; i < 9; i++) D.seg(g, WO[i & 1 ? 1 : 3], X - 8 + i * 3, Y + 14 + (i * 7 % 11), X + 4 + i * 7, HH + 10, 1, 3); }
  function wraps(D, g, X, Y) { for (var i = 0; i < 3; i++) D.seg(g, i & 1 ? BO[2] : BO[3], X - 11, Y + i * 5, X + 11, Y - 2 + i * 5, 3); }
  // two hands, and yours opens. clasp 1 closed .. 0 open
  function hands(D, g, hx, hy, E, HH) {
    var i, a, c = E.clasp, X = E.mine.x, Y = E.mine.y * HH, k = E.reach[2] ? E.s : 1, l;
    if (c < 0.6) mine(D, g, X - 13, Y - 26, 1 - c, HH); else sleeve(D, g, X, Y, HH);
    // his: a palm and four pale fingers. They lie over your wrist, or they are where your wrist was
    for (i = 0; i < 5; i++) { a = PI / 2 + 0.1 - (i - 2) * (c > 0.6 ? 0.16 : 0.3); l = (i === 0 ? 17 : 25) * k; D.seg(g, INK, hx + (i - 2) * 6 * k, hy + 6 * k, hx + (i - 2) * 6 * k + M.cos(a) * l, hy + 6 * k + M.sin(a) * l, 10.6 * k, 9 * k); }
    for (i = 0; i < 5; i++) { a = PI / 2 + 0.1 - (i - 2) * (c > 0.6 ? 0.16 : 0.3); l = (i === 0 ? 17 : 25) * k; D.seg(g, BO[4], hx + (i - 2) * 6 * k, hy + 6 * k, hx + (i - 2) * 6 * k + M.cos(a) * l, hy + 6 * k + M.sin(a) * l, M.max(1, 7.4 * k), M.max(1, 6 * k)); if (k > 0.5) D.seg(g, BO[5], hx + (i - 2) * 6 * k - 1.6, hy + 8 * k, hx + (i - 2) * 6 * k - 1.6 + M.cos(a) * l * 0.6, hy + 8 * k + M.sin(a) * l * 0.6, 1.4); }
    D.shape(g, INK, [hx - 18 * k, hy - 6 * k, hx + 17 * k, hy - 7 * k, hx + 18 * k, hy + 11 * k, hx - 17 * k, hy + 12 * k], 1, 6); D.shape(g, BO[4], [hx - 16 * k, hy - 4 * k, hx + 15 * k, hy - 5 * k, hx + 16 * k, hy + 9 * k, hx - 15 * k, hy + 10 * k], 1, 7); if (k > 0.5) D.fill(g, BO[2], hx - 13, hy + 9, 26, 1);
    if (c >= 0.6) for (i = 0; i < 4; i++) { D.seg(g, INK, X - 17 + i * 1.4, Y - 5 - i * 8, X + 8 - i, Y - 15 - i * 8, 8.4); D.seg(g, WO[i & 1 ? 4 : 3], X - 16 + i * 1.4, Y - 5 - i * 8, X + 7 - i, Y - 15 - i * 8, 5.6); D.seg(g, WO[5], X - 13 + i * 1.4, Y - 8 - i * 8, X + 1 - i, Y - 14 - i * 8, 1); }
    if (c >= 0.6) wraps(D, g, X + 3, Y + 10);
  }

  // ================================================================ THE LAST STONE
  R.Draught = R.Draught || {}; R.Draught.drop = function* (c, S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, end = o.rightT, n, Q, i, set = S.settle;
    P.free = V.free = true; k.halt(V); V.haste = 1; H.ground(V, k); if (V.x < end - 14 || V.x > end - 3) k.go(V, end - 8, 0.1); V.flip = true; k.play(V, 'dy_straight', 0.3, 0, 0); c.pow = 1; c.fire(); if (o.rightT === end) o.rightT -= 22; o.edge = 'r'; o.windT = 1; o.stones = 0; S.go(o.rightT - 36); n = o.rightT;
    sfx('crack', 0.5); buzz([40]); cam(S, 1.2, end - 30, 9); k.shake(3); yield 0.14; tw(o, 'still', 1, 0.1); try { if (R.Audio.duck) R.Audio.duck(0, 2); } catch (e) { /* no music to hold */ } sfx('silence', 1, 1); k.lift(V, 3, 0.5, k.eIO); P.flip = false; S.st.top = 'r'; if (P.x > n - 34) { k.play(P, 'land', 0.4); k.go(P, n - 42, 0.34, k.eOut); } else if (P.x < n - 72) { k.play(P, 'walk'); k.go(P, n - 60, 0.6, k.eLin); } else k.play(P, 'stand'); yield 0.62; k.play(P, 'stand');      // nothing moves. He looks at what he stands on
    k.play(V, 'dy_straight', 0.3, 1, 1); sfx('tick', 0.5, 0.6); cam(S, 1.35, end - 28, 3); yield 0.72;                                                                              // and at you
    Q = hang(S); S.fx.back.push(function (g, ox, fy) { blade(S, Q, g, ox, fy); }); k.play(V, 'dy_gone', 0.2); k.halt(V); k.go(V, n + 8, 0.36); tw(V, 'y', LEDGE + 12, 0.42, 'in'); cam(S, 1.1, n - 6, 9); sfx('whoosh_s', 0.5); yield 0.42;
    Q.sword = 1; Q.hum = 1; sfx('clang', 0.42); sfx('stone', 0.6); k.spark(n - 8, 62, 16, 0.2, 1.6, 210, 23, 22); H.stone(S, n - 6, 62, 12, 1); k.shake(6); k.kick(2, 6); k.hold(0.1); yield 0.04; k.play(V, 'dr_ledge'); Q.held = true; Q.slip = 12; tw(Q, 'slip', 0, 0.12, 'out'); Q.fingers = 4; each(S, Q, 0); sfx('hit', 0.6, 0.7); buzz([50]); S.crumbsAt = n;
    yield 0.34; sfx('string', 0.35, 0.7); yield 0.3; tw(o, 'still', 0, 0.12); o.gust = 1.6; sfx('gust', 0.5); sfx('thunder', 0.8, 0.5); k.shake(3); for (i = 0; i < 5; i++) { R.Draught.snow(S, n - 90, -10 - i * 18, 8, 0, 5); yield 0.09; }      // and here it is again
    S.settle = function* () { S.settle = set; S.over = 'p'; hang(S); each(S, Q, 0); };
  };

  function start(S) { var k = S.kit, Q; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; k.halt(S.P); S.P.free = S.V.free = true; S.o.still = 0; Q = hang(S); Q.held = true; Q.fingers = 4; Q.sword = 1; S.P.y = 0; each(S, Q, 0); return Q; }
  function walk(S, a, x, sp, n) { var t = M.abs(x - a.x) / sp; S.kit.play(a, n || 'walk'); a.haste = sp / (a === S.P ? 40 : 50); a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function* steps(t, n, p, v) { for (var i = 0; i < n; i++) { sfx('step', p + (i & 1) * 0.06, v || 0.6); yield t / n; } }

  F.on('draught', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, x = S.o.rightT, Q = start(S), t; if (V.clip !== 'dr_ledge') k.play(V, 'dr_ledge'); Q.want = 'choose'; Q.rise = S.st.rise || 0; cam(S, 1.15, x - 16, 4); yield 0.3;
      t = walk(S, P, x - 15, M.max(40, M.abs(x - 15 - P.x) / 1.3)); yield* steps(t, M.max(2, M.round(t / 0.34)), 0.62); P.flip = false; k.play(P, 'dy_look'); R.Draught.crumbs(S, x, 1, 6); sfx('stone', 1.4, 0.4); yield 0.34; k.play(V, 'dr_ledge2', 0.5, 0, 0); k.play(V, 'dr_ledge2'); cam(S, 1.3, x - 6, 3); yield 0.7;
    },
    wait: function (S, dt) { var Q = S.dy; if (!Q) return; Q.w = (Q.w || 0) + dt; if (Q.w > 2.6) { Q.w = 0; Q.slip = 3; tw(Q, 'slip', 0, 0.5, 'io'); Q.hum = 0.6; sfx('stone', 1.5, 0.3); sfx('string', 0.4, 0.25); R.Draught.crumbs(S, S.o.rightT, 1, 4); } },      // once in a while he slips the width of a finger

    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, x = S.o.rightT, Q = start(S), E, i; Q.want = 'deed'; k.play(V, 'dr_ledge2'); k.play(P, 'dy_crouch'); k.go(P, x - 14, 0.2); cam(S, 1.5, x - 8, 5); sfx('step', 0.6, 0.6); yield 0.7;
      // with your eyes. The first two are quick
      E = Q.eye = { s: 0.92, x: 104, y: 0.33, look: [-0.5, 0.7], ledge: 1, f: [1, 1, 1, 1], mine: { x: 128, y: 0.8, open: 0 }, hue: 0 }; cut(S, 1, x); yield 0.55;
      for (i = 0; i < 2; i++) { tw(E.mine, 'x', 98 - i * 15 + 2, 0.24, 'out'); tw(E.mine, 'y', 0.68, 0.24, 'out'); yield 0.3; sfx('tick', 0.7 - i * 0.1); sfx('crack', 1.3 - i * 0.2, 0.5); k.shake(1.4); buzz([16]); E.hue = 1; if (!i) dye('break', x, 0, 0.1, 0.8); tw(E.f, 3 - i, 0, 0.26, 'in'); tw(E.mine, 'y', 0.6, 0.26, 'out'); yield 0.3; sfx('stone', 1.2, 0.4); E.x += 1.5; tw(E, 's', 0.9 - i * 0.03, 0.1); tw(E.mine, 'y', 0.76, 0.2); yield 0.16; }
      // from the side: two fingers, and the wind has the rest of him
      Q.eye = null; Q.fingers = 2; Q.slip = 6; cut(S, 1.3, x + 10); S.o.gust = 1; V.hurt = 0.1; tw(ST, 'k', 0.24, 1, 'out'); sfx('string', 0.5, 0.6); Q.hum = 0.7; yield 0.95;
      Q.eye = E; cut(S, 1, x); E.look = [0, 0.1]; tw(E.mine, 'x', 70, 0.4, 'io'); yield 0.36; tw(E.mine, 'y', 0.68, 0.2); yield 0.24; sfx('crack', 0.9, 0.7); k.shake(2); buzz([24]); tw(E.f, 1, 0, 0.3, 'in'); tw(E.mine, 'y', 0.6, 0.3); yield 0.5; sfx('silence', 1, 1); S.o.still = 1;       // he looks at you now
      tw(E.mine, 'x', 54, 0.4, 'io'); tw(E.mine, 'y', 0.69, 0.4, 'io'); yield 0.85; tw(E.f, 0, 0.35, 0.5, 'io'); tw(E.mine, 'y', 0.65, 0.5, 'io'); yield 0.6; tw(E.f, 0, 0, 0.12, 'in'); sfx('tick', 0.4); buzz([60]); yield 0.1;
      S.o.still = 0; S.o.gust = 1.8; sfx('gust', 0.5); sfx('whoosh_s', 0.45); E.reach = [66, 0.6]; E.reach[2] = -30; E.reach[3] = 34; tw(E, 's', 0.05, 0.95, 'in'); tw(E, 'x', 128, 0.95, 'in'); tw(E, 'y', 0.24, 0.95, 'in'); tw(E.mine, 'y', 0.74, 0.8, 'io'); tw(E.mine, 'open', 1, 0.4, 'out'); yield 0.92;      // the wind takes him
      Q.eye = null; Q.held = false; Q.fingers = 0; cut(S, 1, x + 4); V.x = V.px = x + 34; V.y = 40; k.play(V, 'dy_gone'); V.flip = true; k.halt(V); tw(V, 'x', x + 120, 1.1, 'in'); tw(V, 'y', 190, 1.1, 'in'); tw(ST, 'k', 1, 1.5, 'out'); k.play(P, 'dy_look'); Q.hum = 1; sfx('string', 0.3, 0.9); yield 0.7; V.hidden = true; yield 0.4; sfx('string', 0.3, 0.5); Q.hum = 1; k.play(P, 'dy_wait'); cam(S, 1.2, x - 4, 1.6); yield 0.8; Q.hum = 0.8; sfx('string', 0.3, 0.3); yield 0.4; ST.set('break', 1);
    },

    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, x = S.o.rightT, Q = start(S), E, i, o = S.o; E = yield* grip(S, Q);
      // all of you, backwards
      sfx('yank', 0.6); tw(E, 's', 1.5, 0.5, 'in'); tw(E, 'y', 0.42, 0.5, 'in'); tw(E.mine, 'y', 0.92, 0.5, 'in'); tw(E.reach, 1, 0.74, 0.5, 'in'); k.shake(2); yield 0.44;
      Q.eye = null; Q.held = false; Q.fingers = 0; cut(S, 1.35, x - 12); k.play(P, 'dy_heave', 0.7); k.go(P, x - 30, 0.7, k.eOut); P.skid = 0.4; V.x = V.px = x + 4; V.y = 34; k.play(V, 'dy_over', 0.8); k.lift(V, 6, 0.4, k.eOut); sfx('shove', 0.6); tw(ST, 'k', 0.3, 1, 'out'); yield 0.4; k.lift(V, 0, 0.2); k.go(V, x - 18, 0.4, k.eOut); sfx('land', 0.5); sfx('stone', 0.8, 0.5); k.puff(x - 14, -30, false); yield 0.4;
      // on your backs, the two of you
      k.play(P, 'dy_flat', 0.2); k.play(P, 'dy_flat'); P.flip = false; k.go(P, x - 58, 0.24); V.flip = true; k.play(V, 'dr_back'); V.flip = false; k.go(V, x - 24, 0.2); sfx('land', 0.7, 0.6); k.shake(1.6); cam(S, 1.3, x - 36, 4); yield 1.25; sfx('bell', 1.2, 0.3);
      // he gets up first. There is a hole in the wall, and he has a hammer
      k.play(V, 'dy_rise0', 0.5); yield 0.45; S.st.top = 'r'; i = walk(S, V, x - 16, 40, 'dy_walk0'); V.flip = false; yield i; k.play(V, 'dr_nail'); cam(S, 1.1, x - 14, 3); k.play(P, 'dy_sit');
      for (i = 1; i <= 5; i++) { tw(o, 'shut', i / 5, 0.2, 'out'); yield 0.2; k.play(V, 'dr_nail', 0, 0, 2); yield 0.14; sfx('clank', 0.7 + i * 0.05); sfx('hit', 0.9, 0.5); k.shake(1.6); k.spark(x + 2 + (i - 1) * 8, -46, 4, -PI / 2, 2, 90, 23, 22); tw(ST, 'k', 0.3 + i * 0.14, 0.4, 'out'); yield 0.13; }
      o.windT = 0; o.wind = 0; tw(Q, 'fall', 1, 1.2, 'out'); sfx('land', 0.4, 0.6); yield 0.3; k.play(V, 'dy_stand0'); yield 0.3; V.flip = true; ST.set('letup', 1); sfx('bell', 0.9, 0.35); cam(S, 1.2, x - 34, 1.5); yield 1;
    },

    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, x = S.o.rightT, Q = start(S), E; E = yield* grip(S, Q); sfx('bell', 1.1, 0.3); tw(E, 's', 0.98, 0.7, 'io'); tw(E, 'y', 0.34, 0.7, 'io'); yield 0.85;
      // one finger after the other? No. All of them at once, slowly
      S.o.still = 1; sfx('silence', 1, 1); E.look = [-0.7, 1]; yield 0.4; tw(E, 'clasp', 0, 0.55, 'io'); yield 0.3; sfx('lie', 0.6, 0.6); E.hue = 3; dye('betray', x + 2, 0, 0.1, 0.6); buzz([60]); k.punch(0.04); yield 0.5;
      E.reach[2] = -26; E.reach[3] = 40; S.o.still = 0; S.o.gust = 1; sfx('whoosh_s', 0.4); sfx('gust', 0.45); tw(E, 's', 0.06, 1.7, 'in'); tw(E, 'x', 100, 1.7, 'in'); tw(E, 'y', 0.27, 1.7, 'in'); tw(E.mine, 'y', 0.78, 1.4, 'io'); yield 1.75;      // he never looks away from it
      Q.eye = null; Q.held = false; Q.fingers = 0; cut(S, 1.05, x + 2); k.play(P, 'dy_open'); P.x = P.px = x - 13; V.x = V.px = x + 20; V.y = 74; V.flip = true; k.play(V, 'dy_gone'); k.halt(V); tw(V, 'x', x + 46, 1.4, 'in'); tw(V, 'y', 210, 1.3, 'in'); tw(ST, 'k', 1, 1.6, 'out'); sfx('thunder', 0.6, 0.4); yield 1.2; V.hidden = true; cam(S, 1.35, x - 6, 1.6); Q.hum = 0.8; sfx('string', 0.35, 0.5); yield 1.1; k.play(P, 'dy_wait'); sfx('tick', 0.5, 0.5); yield 0.5; ST.set('betray', 1);
    }
  });
  // the same for the two that need one: your hand goes down, his comes up, and it holds
  function* grip(S, Q) {
    var k = S.kit, P = S.P, V = S.V, x = S.o.rightT, E; Q.want = 'deed'; k.play(V, 'dr_ledge2'); k.play(P, 'dy_crouch'); k.go(P, x - 13, 0.2); cam(S, 1.5, x - 6, 5); sfx('step', 0.6, 0.6); yield 0.45; k.play(P, 'dy_down'); yield 0.45;
    E = Q.eye = { s: 0.72, x: 104, y: 0.3, look: [-0.4, 0.9], clasp: 1, open: 0, reach: [82, 0.45], mine: { x: 78, y: 1.02 }, hue: 0 }; cut(S, 1, x); E.clasp = 0; tw(E.mine, 'y', 0.72, 0.4, 'out'); tw(E.reach, 1, 0.52, 0.5, 'out'); yield 0.5; tw(E.reach, 1, 0.585, 0.14, 'in'); yield 0.12; E.clasp = 1; sfx('lock', 0.7); sfx('hit', 1.2, 0.5); k.shake(2.4); buzz([30]); Q.fingers = 0; dye('letup', x + 2, 0, 0.1, 1); E.hue = 2; yield 0.5; return E;
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
