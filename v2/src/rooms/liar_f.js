// SHOW ME MY RIVAL 2.0 - the Liar in soot and bone, what all seven rooms share: how he comes in, the smallest gun in the world, the lie that is caught, his last courtesy, the ties, your last blows, and four blows that are only his.
// He is polite in every one of them. Hands: a (sword) and o (free) as in poses7.js; the frame is liar_a.js. S.o.shade and S.o.aim are drawn by room I (liar_b.js).
(function (R) {
  'use strict';
  if (!R.Liar7 || !R.Rig7) return;
  var M = Math, PI = M.PI, L7 = R.Liar7, H = R.Fort.H, G = R.Grit, RG = R.Rig7, V7 = RG.POSE.rival, P7 = RG.POSE.player, PR = R.Pal.R7, INK = PR.night[0], BONE = PR.bone[5], DUN = PR.bone[3], sfx = H.sfx, KIND = { S: 1, G: 1, F: 1 }, met = false;
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function clip(n, dur, o, his, yours) { o.quiet = true; RG.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }

  // ================================================================ his manners, as poses. HE, YOU: standing with the sword put away
  var AWAY = { l: 0, in: 2, s: 205 }, HE = mix(AWAY, { h: [-0.6, 16.6], n: [1, 27.6], b: 0, f: [4, 0], g: [-4, 0], a: [-4, 14], o: [4, 15], of: 1, r: 0 }), YOU = mix(AWAY, { h: [-0.6, 11.2], n: [0.4, 20.2], b: 0, f: [3.6, 0], g: [-3.6, 0], a: [-4, 9.4], o: [3, 9.6], of: 1, r: 0 });
  function he(q) { return mix(HE, q); } function yo(q) { return mix(YOU, q); }
  function arms(L, q) { return L.map(function (p) { return mix(p, q); }); }
  var LOOP = { loop: true, fast: 0.14 }, STEP = { loop: true, even: 1, feet: 1, fast: 0.14, go: [50, 0] };
  clip('lf_still', [800, 800], LOOP, [he({}), he({ n: [1.2, 27.3], r: -2 })], [yo({}), yo({ n: [0.6, 19.9], r: -2 })]);
  clip('lf_walk', [117, 116, 117, 117, 116, 117], STEP, arms(V7.walk, AWAY), arms(P7.walk, AWAY));
  clip('lf_wave', [117, 116, 117, 117, 116, 117], STEP, V7.walk.map(function (p, i) { return mix(p, mix(AWAY, { o: [[6, 36], [9, 35], [12, 33], [9, 35], [6, 36], [4, 36]][i], of: 1, fg: 1, oe: 1, r: 6 })); }));
  // the bow: far too deep
  clip('lf_bow', [240, 260, 700, 380], { fast: 0.12 }, [he({ o: [4.6, 22], r: 4 }), he({ h: [-3, 15], n: [6, 23], b: -2, f: [6, 0], g: [-7, 0], a: [-10, 20], o: [5, 19], r: -30 }), he({ h: [-5, 13], n: [7, 17.4], b: -3, f: [7, 0], g: [-10, 0], a: [-13, 21], o: [6, 13], r: -50 }), he({ o: [4.6, 21], r: 6 })],
    [yo({ r: -4 }), yo({ n: [3, 18.6], b: -1, r: -22 }), yo({ n: [3.4, 18.2], b: -1.2, r: -28 }), yo({})]);
  // the hand he holds out, and yours that goes to it
  clip('lf_offer', [260, 700, 900], { loop: true, loopFrom: 1, fast: 0.14 }, [he({ o: [8, 20], r: 4 }), he({ h: [-1, 16.2], n: [2.8, 26.6], b: -0.6, f: [6, 0], g: [-5, 0], o: [15.4, 18.4], fg: 1, r: -8 }), he({ h: [-1, 16.2], n: [3, 26.3], b: -0.7, f: [6, 0], g: [-5, 0], o: [15.6, 18], fg: 1, r: 12 })],
    [yo({ o: [5, 11] }), yo({ n: [1.6, 19.6], o: [9, 14], fg: 1, r: 6 }), yo({ h: [0, 11], n: [2.6, 19.4], b: -0.4, f: [5, 0], o: [12.4, 15.4], fg: 1, r: 4 })]);
  // up, down, up, down
  clip('lf_shake', [90, 90], { loop: true, fast: 0.05 }, [he({ n: [2.4, 27.2], o: [15.4, 23], r: 10 }), he({ n: [3.6, 25.6], b: -0.8, o: [15.4, 14], r: -14 })], [yo({ n: [2.4, 20.6], f: [3, 0.8], o: [12, 21], oe: 1, r: 14 }), yo({ h: [0, 9.6], n: [4, 16.6], b: -1, o: [12.4, 11], r: -20 })]);
  // the smallest gun in the world
  clip('lf_gun', [200, 260, 520, 260], { snap: [0.2, 0, 0.6, 0], fast: 0.03 }, [he({ h: [-1, 16.2], n: [2.6, 26.8], f: [6, 0], g: [-5, 0], o: [16.4, 20.4], r: -4 }), he({ h: [-1.4, 16.4], n: [0.6, 27.6], b: 0.6, f: [6, 0], g: [-5, 0], o: [13, 26], oe: 1, r: 12 }), he({ n: [1.4, 27], o: [8.4, 24.6], oe: 1, r: -14 }), he({ o: [3, 19], r: 4 })],
    [yo({ n: [1.6, 19.8], f: [5, 0], g: [-5, 0], o: [13.4, 17], r: 0 }), yo({ h: [-1.4, 11], n: [-1.8, 19.8], b: 0.8, f: [5, 0], g: [-5, 0], o: [10, 23], oe: 1, r: 14 }), yo({ o: [9, 15], r: -14 }), yo({})]);
  // dust off a shoulder that is not his
  clip('lf_pat', [90, 110], { loop: true, fast: 0.05 }, [he({ h: [-0.6, 16], n: [3.4, 25.6], b: -1.2, o: [13, 21.6], fg: 1, r: -16 }), he({ h: [-0.6, 16], n: [3.4, 25.4], b: -1.2, o: [16.4, 16.4], fg: 1, r: -18 })]);
  // Me? He looks at his own hand, points at himself; then down at the hole
  clip('lf_me', [260, 500], { fast: 0.08 }, [he({ h: [-2, 16.4], n: [-1.6, 27.4], b: 0.8, o: [6, 23.4], oe: 1, r: 10 }), he({ h: [-2.4, 16.4], n: [-2.2, 27.2], b: 1, o: [4.4, 23], a: [-9, 21], r: 4 })]);
  clip('lf_look', [160, 700], { fast: 0.1 }, [he({ h: [-3, 16], n: [-3, 26], b: -1, f: [6, 0], g: [-7, 0], a: [-11, 22], o: [9, 26], fg: 1, r: 14 }), he({ h: [-2.4, 16], n: [0, 26.6], b: -1.4, f: [5, 0], g: [-6, 0], a: [-6, 14], o: [6, 20], r: -44 })]);
  // stiff as a plank, over backwards
  function plank(p, sk) { return [0, 14, 42, 76, 87, 84, 87].map(function (a) { return RG.turned(p, a, sk, -4, 0, a > 60 ? 1.6 : 0); }); }
  clip('lf_plank', [260, 200, 110, 70, 70, 90, 900], { fast: 0.02 }, plank(he({ a: [-5, 15], o: [15, 18], fg: 1 }), [1.45, 1.66]), plank(yo({ a: [-4, 10], o: [4, 10] }), [1.32, 1.42]));
  // caught in the light: the blade still up, the other hand open. Then the mask turns to you
  clip('lf_caught', [70, 1100, 400], { fast: 0.03 }, [{ h: [-1, 16], n: [-0.6, 27], b: 0.6, f: [5, 0], g: [-6, 0], a: [9, 27], e: 1, s: 74, o: [-10, 25], oe: 1, fg: 1, r: 8 }, { h: [-1, 16], n: [-0.6, 27], b: 0.6, f: [5, 0], g: [-6, 0], a: [9, 27], e: 1, s: 74, o: [-10, 25], oe: 1, fg: 1, r: 8 }, { h: [-1, 15], n: [1.4, 25], b: -1.4, f: [5, 0], g: [-6, 0], a: [8, 16], s: -40, o: [-7, 14], t: 30, r: -22 }]);
  clip('lf_hide', [300, 300], { loop: true, fast: 0.1 }, [{ h: [-0.6, 16], n: [1.6, 26.8], f: [5, 0], g: [-5, 0], a: [9, 24], e: 1, s: 66, o: [5, 21], of: 1, r: -4 }, { h: [-0.6, 16], n: [1.6, 26.6], f: [5, 0], g: [-5, 0], a: [9.4, 24.6], e: 1, s: 70, o: [5, 21], of: 1, r: 4 }], [mix(P7.stand[0], { h: [0, 10.6], n: [3, 19], f: [6, 0], g: [-6, 0], a: [-6, 10], s: 205, o: [13, 18.4], of: 1, r: 4 }), mix(P7.stand[0], { h: [0, 10.6], n: [3.2, 19], f: [6, 0], g: [-6, 0], a: [-6, 10], s: 205, o: [13.4, 18.8], of: 1, r: 4 })]);
  clip('lf_up', [160, 600], { fast: 0.06 }, [he({ h: [-1, 16], n: [-1, 27.4], b: 0.6, r: 20 }), he({ h: [-1.6, 16], n: [-2.4, 27.2], b: 1.2, a: [-7, 13], o: [7, 13], r: 44 })]);
  // away from you, one arm back over the shoulder. He never turns round
  clip('lf_back', [117, 116, 117, 117, 116, 117], STEP, V7.walk.map(function (p) { return mix(p, mix(AWAY, { o: [-12.6, 30], oe: 1, of: 1, r: 2 })); }), P7.walk.map(function (p) { return mix(p, mix(AWAY, { o: [-10, 23], oe: 1, of: 1, r: 2 })); }));
  clip('lf_backstand', [90, 500], { fast: 0.03 }, [he({ o: [-11, 35], oe: 1, r: -6 }), he({ o: [-12.6, 30], oe: 1, r: 2 })], [yo({ a: [6, 17], o: [-7, 11], r: -6 }), yo({ a: [-9, 24], e: 1, o: [6, 10], r: 0 })]);
  // applause: apart, together. And once with your head in it
  clip('lf_clap', [80, 90], { loop: true, fast: 0.04 }, [he({ a: [7, 28], e: 1, o: [12, 19], fg: 1, r: 8 }), he({ a: [11, 24], e: 1, o: [11.6, 23], fg: 1, r: 4 })]);
  clip('lf_clasp', [220, 60, 260, 300], { contact: 1, snap: [0.7, 0, 0, 0], fast: 0.02 }, [he({ h: [-2, 16], n: [0, 27.4], b: 0.8, f: [6, 0], g: [-6, 0], a: [2, 37], e: 1, o: [10, 8], fg: 1, r: 10 }), he({ h: [0, 14], n: [5, 24], b: -1.4, f: [8, 0], g: [-7, 0], a: [15.4, 21], e: 1, o: [15.4, 14.4], fg: 1, r: -14 }), he({ h: [0, 14], n: [5, 24], b: -1.4, f: [8, 0], g: [-7, 0], a: [15.4, 20.6], e: 1, o: [15.4, 15], fg: 1, r: -22 }), he({ a: [5, 26], e: 1, o: [12, 14], fg: 1, r: 10 })]);
  clip('lf_dizzy', [150, 150, 150, 150], { loop: true, fast: 0.1 }, null, [yo({ n: [3, 20], f: [4, 0], a: [-7, 12], o: [8, 13], r: -20 }), yo({ n: [-1, 20.4], a: [-8, 9], o: [6, 15], r: 16 }), yo({ n: [-3, 19.6], g: [-7, 0], a: [-9, 13], o: [4, 12], r: 24 }), yo({ n: [0.6, 20], a: [-6, 14], o: [7, 10], r: -6 })]);
  // one finger
  clip('lf_flick', [240, 50, 320], { contact: 1, snap: [0.8, 0, 0], fast: 0.02 }, [he({ h: [-1, 15.6], n: [3, 25], b: -1, o: [11, 19], r: -10 }), he({ h: [-1, 15.6], n: [2, 25.6], b: -0.6, o: [17.4, 20], fg: 1, r: 4 }), he({ o: [14, 24], oe: 1, fg: 1, r: 12 })]);
  clip('lf_fling', [120, 120], { fast: 0.03 }, [he({ h: [0, 17], n: [-0.6, 28], b: 0.8, o: [5, 42], oe: 1, r: 16 }), he({ h: [0, 12], n: [6, 20], b: -2, f: [9, 0], g: [-9, 0], o: [16, 4], fg: 1, r: -20 })]);
  // knuckles on your guard
  clip('lf_knock', [80, 60], { fast: 0.03 }, [he({ n: [2.4, 26.6], o: [11, 22], oe: 1, r: 8 }), he({ n: [3.6, 26], b: -0.6, o: [15.6, 19], r: -4 })]);
  clip('lf_peer', [200, 700], { fast: 0.08 }, [he({ h: [-2, 15], n: [6, 22], b: -2, f: [6, 0], g: [-8, 0], a: [-9, 19], o: [2, 14], r: -20 }), he({ h: [-2, 14.6], n: [7.6, 20], b: -2.4, f: [6, 0], g: [-8, 0], a: [-10, 20], o: [2, 13], r: -4 })], [mix(P7.stand[0], { n: [1.6, 20], b: -0.6, a: [4, 8], s: -50, r: 8 }), mix(P7.stand[0], { n: [2.4, 19.6], b: -0.8, a: [4, 7], s: -58, r: 10 })]);
  // a sword on two open hands; and handed over, point first
  clip('lf_present', [260, 380, 90, 380], { contact: 2, snap: [0, 0.6, 0, 0], fast: 0.05 }, [he({ a: [9, 24], e: 1, o: [6, 21], r: -20 }), he({ h: [-3, 15], n: [2, 25], b: -1, f: [6, 0], g: [-8, 0], a: [5, 19], o: [8, 18], r: -24 }), he({ h: [3, 14], n: [8, 23.4], b: -1, f: [11, 0], g: [-9, 0], a: [16, 18], o: [19, 17], r: -10 }), he({ h: [1, 15.4], n: [5, 25], b: -1, f: [9, 0], g: [-8, 0], a: [12, 24], e: 1, o: [15, 23], fg: 1, r: 14 })]);
  // steel locked, and one hand free to set your hood straight
  clip('lf_locked', [170, 170], { loop: true, fast: 0.05 }, [{ h: [-1, 14.4], n: [3, 24.6], b: -1, f: [9, 0], g: [-9, 0], a: [10.4, 18], s: 82, o: [16, 21.6], of: 1, fg: 1, r: -10 }, { h: [-1, 14.4], n: [3.2, 24.4], b: -1, f: [9, 0], g: [-9, 0], a: [10.4, 18.4], s: 80, o: [17.4, 18.8], of: 1, fg: 1, r: 6 }]);
  // you bow lower than he does, and the hilt comes up; and the same blow a second later
  clip('lf_ybow', [200, 300, 60, 420], { contact: 2, snap: [0, 0.6, 0, 0], fast: 0.03 }, null, [mix(P7.stand[0], { a: [6, 15], s: 80 }), { h: [-3, 7], n: [3.6, 11], b: -2.4, f: [6, 0], g: [-9, 0], a: [6, 5], s: 200, o: [-8, 13], r: -56 }, { h: [3, 12], n: [7, 21], b: 0.6, f: [9, 0], g: [-8, 0.6], a: [15, 27], e: 1, s: 205, o: [-6, 9], r: 14 }, { h: [2, 12], n: [5, 21], f: [8, 0], g: [-7, 0], a: [12, 25], e: 1, s: 195, o: [-5, 9], r: 10 }]);
  clip('lf_tap', [180, 160], { loop: true, fast: 0.05 }, null, [yo({ n: [2, 20.4], o: [9, 23], oe: 1, r: 12 }), yo({ n: [2.6, 20.6], o: [13, 21], r: 12 })]);
  clip('lf_creep', [140, 140, 140, 140], { loop: true, fast: 0.1 }, arms(V7.walk.slice(0, 4), { h: [0, 13.4], n: [-1, 23.6], b: 0.6, a: [-5, 16], s: 100, o: [6, 20], r: 8, t: 60 }), arms(P7.walk.slice(0, 4), { h: [0, 9], n: [-0.8, 17.4], b: 0.6, a: [-4, 11], s: 100, o: [5, 13], r: 8, t: 60 }));

  // ================================================================ small tools
  // rooms 1, 2: shadows and paintings hang on the bodies, the camera stays
  function near(S, z, x) { H.near(S, S.o.room < 3 ? 1 : z, S.o.room < 3 ? 90 : x); } function jump(S, z, x) { if (S.o.room < 3) near(S, 1); else H.jump(S, z, x); } function loose(S, z) { H.loose(S, S.o.room < 3 ? 1 : z); }
  function pt(a, i) { var s = RG.stateOf(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; }      // 11 the sword hand, 16 the free hand, 2 neck, 0 hip
  function fwd(a) { return a.flip ? -1 : 1; }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; for (i = 0; i <= n; i++) H.rect(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w); }
  function sword(g, x, y, a, n) { var u = M.cos(a), v = M.sin(a); n = n || 24; seg(g, INK, x - u * 7, y - v * 7, x + u * n, y + v * n, n > 28 ? 6 : 4); seg(g, BONE, x, y, x + u * (n - 1), y + v * (n - 1), 2); seg(g, PR.wood[4], x - u * 6, y - v * 6, x - u * 2, y - v * 2, 2); seg(g, PR.bone[4], x + v * 3, y - u * 3, x - v * 3, y + u * 3, 2); }
  function gun(g, x, y, d, up) { x = M.round(x); y = M.round(y) - 1; up = up ? 1 : 0; H.rect(g, INK, x - (d > 0 ? 2 : 8), y - 3 - up, 11, 4); H.rect(g, INK, x - 2, y, 4, 6); H.rect(g, INK, x + (d > 0 ? 2 : -3), y + 1, 2, 2); H.rect(g, BONE, x + (d > 0 ? 1 : -3), y - 2 - up, 3, 1); }      // black, with one thread of light
  // what comes out of it: a tongue of rough paper, torn off short. n: which of its three drawings
  function flash(g, x, y, d, n, s) { var i, z, q, p, k = 9, L = [40, 30, 14][n] * (s || 1), w = [15, 19, 7][n] * (s || 1); for (z = 0; z < 2; z++) { q = z ? 0.62 : 1; p = [x - d * 2, y]; for (i = 0; i < k; i++) { var a = (i / (k - 1) - 0.5) * 2, r = L * (i & 1 ? 0.5 : 1.05 - 0.45 * M.abs(a)) * (0.75 + 0.5 * G.h(i, n, 90)) * q; p.push(x + d * M.cos(a) * r + (z ? d * 2 : 0), y + M.sin(a) * r * w / L * 2.2); } torn(g, z ? BONE : INK, p, 0.6, n + 1); } if (n) for (i = 0; i < 8; i++) H.rect(g, INK, x + d * L * (0.6 + G.h(i, n, 92) * 1.1), y + (G.h(i, n, 93) - 0.5) * w * 2.6, 3, 2); }
  // where a small blow lands: black strokes thrown on along its way, three drawings
  function dab(S, x, y, d, r) { var t0 = S.st.clock; S.fx.front.push(function (g, ox, fy, t) { var n = M.floor((t - t0) * 24), i, a, q; if (n > 2) return; for (i = 0; i < 7; i++) { a = (i - 3) * 0.3 + (G.h(i, n, 94) - 0.5) * 0.2; q = r * (0.7 + 0.8 * G.h(i, n, 95)); seg(g, INK, x - ox + d * M.cos(a) * q * (0.3 + n * 0.35), fy + y + M.sin(a) * q * (0.3 + n * 0.35), x - ox + d * M.cos(a) * q * (0.9 + n * 0.35), fy + y + M.sin(a) * q * (0.9 + n * 0.35), 3 - n); if (n < 2) seg(g, BONE, x - ox + d * M.cos(a) * q * 0.5, fy + y + M.sin(a) * q * 0.5, x - ox + d * M.cos(a) * q * 0.8, fy + y + M.sin(a) * q * 0.8, 1); } }); }
  function hand(S, a, o) { o = o || {}; S.fx.front.push(function (g, ox, fy) { if (o.off) return; var p = pt(a, 16), d = o.back ? -fwd(a) : fwd(a); gun(g, p.x + d * (o.out === undefined ? 3 : o.out) - ox, fy + p.y, d, o.up); }); return o; }
  // stage to picture, for the fight's own line to your button
  function seen(S, x, y) { var e = S.st._ex ? S.st._ex() : [0, 180], c = S.kit.cam, w = e[1] || 180; return [H.cl(90 + (x - (c.hold === null ? c.foc : c.hold)) * 180 / w, 4, 176), H.cl(S.floor + y * 180 / w - 16, 10, 330)]; }
  function crack(S, o, x, y, tx, ty, bare) {
    var k = S.kit, t0 = S.st.clock, d = tx < x ? -1 : 1; if (o && o.fire) o.fire(seen(S, x, y)); else if (o && o.bang) o.bang(); else { try { R.Audio.gunshot(); } catch (e) { sfx('clang', 1.9, 1.1); } }
    if (!bare) S.fx.front.push(function (g, ox, fy, t) { var n = M.floor((t - t0) * 24), i; if (n > 3) return; if (n < 2) seg(g, INK, x + d * 8 - ox, fy + y, tx - ox, fy + ty, 2); if (n < 3) flash(g, x - ox, fy + y, d, n, 0.7); for (i = 0; i < 7 && n; i++) H.rect(g, INK, tx - ox + d * G.h(i, n, 6) * 14 * n, fy + ty + (G.h(i, n, 7) - 0.5) * 12 * n, 3, 2); });
    k.shake(5); k.kick((tx - x) * 0.08, 0); k.hold(0.13);
  }
  function smoke(S, a) { var t0 = S.st.clock; S.fx.front.push(function (g, ox, fy, t) { var u = t - t0, p, i; if (u > 0.9) return; p = pt(a, 16); for (i = 0; i < 4; i++) H.rect(g, i & 1 ? DUN : BONE, p.x + fwd(a) * (5 + u * 14 * i * 0.6) - ox + M.sin(u * 9 + i * 2) * 2, fy + p.y - 4 - u * (12 + i * 7), 3 - (u > 0.5 ? 1 : 0), 2); }); }
  function bits(S, x, y, n) { var t0 = S.st.clock; S.fx.front.push(function (g, ox, fy, t) { var u = t - t0, i; if (u > 0.5) return; for (i = 0; i < n; i++) H.rect(g, i % 3 ? DUN : INK, x - ox + (G.h(i, 1, 31) - 0.5) * (8 + 40 * u), fy + y + (G.h(i, 2, 31) - 0.4) * 10 + u * u * 50, 2, 1 + (i & 1)); }); }

  // ================================================================ pictures of their own: for a few tenths of a second the whole page is one drawing (st.wild). Units: 180 across, everything drawn as if you stood on the left
  var GREY = PR.stone[2], RED = PR.cloth, WOOD = PR.wood, TAU = PI * 2;
  function picture(S, f, d) { var t0 = S.st.clock; S.st.wild = function (g, h, fy) { g.save(); g.imageSmoothingEnabled = false; if (d < 0) { g.translate(180, 0); g.scale(-1, 1); } f(g, h, fy, S.st.clock - t0); g.restore(); return true; }; }
  function live(S) { S.st.wild = null; }
  function* show(S, sec, f, d) { picture(S, f, d); yield sec; live(S); }
  function fill(g, c, pts) { g.fillStyle = R.Pal.hex[c]; g.beginPath(); for (var i = 0; i < pts.length; i += 2) g.lineTo(M.round(pts[i]), M.round(pts[i + 1])); g.closePath(); g.fill(); }
  // the same with a torn edge: every side is broken into short pieces, and they are drawn anew six times a second
  function torn(g, c, pts, j, seed) { var i, n, u, k, m = pts.length, x0, y0, x1, y1, o = [], b = G.beat() % 3, z = 0; for (i = 0; i < m; i += 2) { x0 = pts[i]; y0 = pts[i + 1]; x1 = pts[(i + 2) % m]; y1 = pts[(i + 3) % m]; n = M.max(1, M.min(60, M.round((M.abs(x1 - x0) + M.abs(y1 - y0)) / 7))); for (k = 0; k < n; k++, z++) { u = k / n; o.push(x0 + (x1 - x0) * u + (G.h(z, seed || 1, 60) + 0.3 * G.h(z, b, 61) - 0.65) * j * 2, y0 + (y1 - y0) * u + (G.h(z, seed || 1, 62) + 0.3 * G.h(z, b, 63) - 0.65) * j * 2); } } fill(g, c, o); }
  function bone(g, c, x0, y0, x1, y1, w0, w1) { var a = M.atan2(y1 - y0, x1 - x0), i, p = [], q; for (i = 0; i <= 5; i++) { q = a + PI / 2 + i * PI / 5; p.push(x0 + M.cos(q) * w0, y0 + M.sin(q) * w0); } for (i = 0; i <= 5; i++) { q = a - PI / 2 + i * PI / 5; p.push(x1 + M.cos(q) * w1, y1 + M.sin(q) * w1); } torn(g, c, p, 0.8, M.round(x0 + y0 * 3)); }      // a limb, a finger
  // one stroke of a dry brush, thick in the middle or at its end (tail)
  function brush(g, c, x0, y0, x1, y1, w, tail, seed) { var dx = x1 - x0, dy = y1 - y0, n = M.max(1, M.ceil(M.max(M.abs(dx), M.abs(dy)))), i, u, q, b = G.beat() % 3, st = M.abs(dy) > M.abs(dx); for (i = 0; i <= n; i++) { u = i / n; q = w * (tail ? u : M.sqrt(M.max(0, 4 * u * (1 - u)))) * (0.74 + 0.5 * G.h(i >> 2, b, seed || 3)); if (q < 0.6) continue; if (st) H.rect(g, c, x0 + dx * u - q / 2, y0 + dy * u, q, 1); else H.rect(g, c, x0 + dx * u, y0 + dy * u - q / 2, 1, q); } }
  function paper(S) { return S.o.room === 3 ? INK : BONE; } function against(S) { return S.o.room === 3 ? BONE : INK; }      // in the black street he is the light one
  // the page: one tone with a few dry strokes of the next, torn black above and below
  var SHEET = { bone: [], ink: [], land: [] }, KT = G.kit;
  function dry(kind) {                                                  // three drawings of each paper, made when they are first shown
    var v = G.beat() % 3, a = SHEET[kind]; if (!a[v]) a[v] = KT.sheet(180, 400, kind === 'ink' ? function (x, y) { var s = KT.st(x + v * 17, y + v * 29), b = KT.big(x, y + 60, 34); return s > 0.93 ? 3 : s > 0.84 || b > 0.62 && s > 0.6 ? 2 : s > 0.6 || KT.fl(x + v * 9, y) < 0.08 ? 1 : 0; }
      : kind === 'land' ? function (x, y) { var s = KT.st(M.round(x * 0.45) + v * 31, y * 4 + v * 13), b = KT.big(x, y * 3, 40); return s > 0.95 ? 2 : s > 0.88 ? 3 : s > 0.68 || b > 0.62 && s > 0.45 ? 4 : KT.fl(x + v * 9, y) < 0.3 || s > 0.5 ? 5 : 6; }
      : function (x, y) { var s = KT.st(x + v * 19, y + v * 23), b = KT.big(x, y, 38); return s > 0.96 ? 2 : s > 0.9 ? 3 : s > 0.72 || b > 0.62 && s > 0.5 ? 4 : s > 0.55 || KT.fl(x + v * 9, y) < 0.16 ? 5 : 6; }); return a[v].get(0);
  }
  function page(g, h, c, seed, bare) { g.drawImage(dry(c === INK ? 'ink' : 'bone'), 0, 0); if (bare) return; torn(g, INK, [-9, -9, 189, -9, 189, 26, -9, 30], 4, seed); torn(g, INK, [-9, h + 9, 189, h + 9, 189, h - 34, -9, h - 30], 4, seed + 3); }
  // a body at any size, with pixels of one size. x, y: the point between his feet. o: { flip, tone: a flat shape, rot }
  var FOTO = {};
  function body(g, S, a, D, x, y, o) {
    var E = R.Engine, f = E.frame, st = R.Lens7.state, q = FOTO[a === S.P ? 'p' : 'r'] || (FOTO[a === S.P ? 'p' : 'r'] = { n: 0 }), c = q.c, z, fl = a.flip, al = a.alpha, wh = a.white; o = o || {}; if (!c) { c = q.c = document.createElement('canvas'); c.width = 304; c.height = 240; q.g = c.getContext('2d'); } z = q.g;
    z.setTransform(1, 0, 0, 1, 0, 0); z.clearRect(0, 0, 304, 240); z.setTransform(D, 0, 0, D, 0, 0); z.imageSmoothingEnabled = false; if (o.flip !== undefined) a.flip = o.flip; a.alpha = 1; a.white = 0;
    try { E.frame = -99 - (q.n++ & 1); R.Lens7.state = function () { return { sw: 180 / D }; }; R.Art.live7(z, a, 152 / D, 216 / D, S.st.clock, o.tone === undefined ? 0 : 1, o.tone || 0); } finally { E.frame = f; R.Lens7.state = st; a.flip = fl; a.alpha = al; a.white = wh; }
    g.save(); g.translate(M.round(x), M.round(y)); if (o.skew) g.transform(1, 0, o.skew[0], o.skew[1], 0, 0); if (o.rot) { g.translate(0, -26 * D); g.rotate(o.rot); g.translate(0, 26 * D); } g.drawImage(c, -152, -216); g.restore();
  }
  var GC = null;
  function rough(g, f, n) { var c = GC || (GC = document.createElement('canvas')), z, i, x, y, b = G.beat() % 3; if (c.width !== 180) { c.width = 180; c.height = 400; } z = c.getContext('2d'); z.setTransform(1, 0, 0, 1, 0, 0); z.globalCompositeOperation = 'source-over'; z.clearRect(0, 0, 180, 400); f(z); z.globalCompositeOperation = 'source-atop'; for (i = 0; i < (n || 620); i++) { x = G.h(i, 3, 80) * 200 - 10; y = G.h(i, 4 + b, 81) * 330; seg(z, i % 5 < 2 ? INK : i % 5 < 4 ? PR.stone[3] : DUN, x, y, x + 3 + 9 * G.h(i, 5, 82), y - 3 - 8 * G.h(i, 5, 82), i % 5 === 1 ? 2 : 1); } z.globalCompositeOperation = 'source-over'; g.drawImage(c, 0, 0); }
  // his face, as large as you like: an egg of bone with three cuts in it. look: where the eyes go, -1..1
  function face(g, x, y, s, rot, look, lx) { var i, a, p = [], q = [], r = []; g.save(); g.translate(M.round(x), M.round(y)); g.rotate(rot || 0); for (i = 0; i < 28; i++) { a = i / 28 * TAU; p.push(M.cos(a) * s * (0.68 - 0.1 * M.sin(a)) * 1.1, M.sin(a) * s * 1.06); q.push(M.cos(a) * s * (0.68 - 0.1 * M.sin(a)), M.sin(a) * s); } fill(g, INK, p); fill(g, BONE, q); for (i = 0; i <= 12; i++) { a = -PI * 0.42 + i / 12 * PI * 0.9; r.push(M.cos(a) * s * 0.66, M.sin(a) * s); } r.push(s * 0.2, s * 0.86, s * 0.46, s * 0.2); fill(g, DUN, r); look = (look || 0) * s * 0.1; lx = (lx || 0) * s * 0.1; torn(g, INK, [-s * 0.42 + lx, -s * 0.14 + look, -s * 0.1 + lx, -s * 0.08 + look, -s * 0.12 + lx, s * 0.03 + look, -s * 0.4 + lx, -s * 0.03 + look], 0.7, 4); torn(g, INK, [s * 0.16 + lx, -s * 0.08 + look, s * 0.46 + lx, -s * 0.14 + look, s * 0.44 + lx, -s * 0.03 + look, s * 0.18 + lx, s * 0.03 + look], 0.7, 5); H.rect(g, INK, -s * 0.2, s * 0.52, s * 0.42, M.max(2, s * 0.05)); g.restore(); }
  // a hand with four fingers and a thumb. a: which way it points; curl 0 flat, 1 a fist. c its colour, edge its line
  function palm(g, x, y, s, a, curl, c, up) { var z, i, w, l, b, e, u = up || 1; g.save(); g.translate(M.round(x), M.round(y)); g.scale(1, u); g.rotate(a * u); for (z = 0; z < 2; z++) { w = z ? 0 : 1.6; e = z ? c : INK; torn(g, e, [-s * 0.5 - w, -s * 0.42 - w, s * 0.42 + w, -s * 0.5 - w, s * 0.5 + w, s * 0.46 + w, -s * 0.5 - w, s * 0.4 + w], 0.5, 8); } for (i = 0; i < 4; i++) for (z = 0; z < 2; z++) { b = -s * 0.36 + i * s * 0.25; l = s * [0.8, 0.95, 0.88, 0.68][i]; e = z ? c : INK; w = s * 0.115 + (z ? 0 : 1.5); bone(g, e, s * 0.4, b, s * 0.4 + l * 0.5 * (1 - curl * 0.7), b + curl * s * 0.06, w, w); bone(g, e, s * 0.4 + l * 0.5 * (1 - curl * 0.7), b + curl * s * 0.06, s * 0.4 + l * (1 - curl * 1.15), b + curl * s * 0.12, w, w * 0.9); } for (z = 0; z < 2; z++) { w = s * 0.14 + (z ? 0 : 1.5); bone(g, z ? c : INK, -s * 0.2, -s * 0.4, s * (0.34 + 0.1 * curl), -s * (0.74 - 0.36 * curl), w, w * 0.85); } g.restore(); }
  // the ground breaks where he lands: black cracks that stay until the move is over
  function cracks(S, x, w) { var t0 = S.st.clock; S.fx.back.push(function (g, ox, fy, t) { var u = M.min(1, (t - t0) * 14), i, a, x0 = x - ox, y0 = fy + 2, x1, y1, k; for (i = 0; i < 9; i++) { a = -0.2 + i / 8 * (PI + 0.4); x1 = x0; y1 = y0; for (k = 1; k < 4; k++) { var X = x0 + M.cos(a + (G.h(i, k, 71) - 0.5) * 0.6) * w * k / 3 * u, Y = y0 + M.abs(M.sin(a)) * w * 0.3 * k / 3 * u + (G.h(i, k, 72) - 0.5) * 3; seg(g, INK, x1, y1, X, Y, 4 - k); x1 = X; y1 = Y; } } }); }
  function slam(S, a, v) { thud(S, a.x, v); cracks(S, a.x, 30 + 26 * v); }
  // up in the air, down on the stone
  function fly(S, a, d, dist, high, sec, name, land) { var k = S.kit; k.halt(a); a.flip = d > 0; k.play(a, name || 'launch', name === 'flung' ? 0 : sec * 0.8); k.hop(a, H.cl(a.x + d * dist, 14, 168), high, sec); a.trail = sec * 0.5; a.land = land || ''; }
  function thud(S, x, v) { var k = S.kit; k.puff(x - 8, -70, true); k.puff(x + 8, 70, true); k.shake(2 + 3 * v); k.kick(0, 4 * v); k.hit.dust(x, 0, 0.5 + v * 0.6); sfx('land', 0.9 - 0.3 * v); }
  function stay(S, a, x, name) { S.kit.halt(a); a.x = a.px = x; a.y = 0; a.airborne = false; if (name) S.kit.play(a, name); }
  function nobody(c, S) { if (!c.done) c.fire(); S.kit.apart(c, 26, 0.3); }
  // room 7 draws him itself; for a courtesy he is whole again
  function whole(S) { var E = S.o.E; if (S.o.room !== 7) return; if (E) E.off = true; S.fx[S.st.top === 'p' ? 'back' : 'front'].push(function (g, ox, fy) { var a = S.V.alpha; S.V.alpha = 1; S.kit.drawActor(g, S.V, fy, false); S.V.alpha = a; }); }
  function line(S) { if (S.o.room === 7 && S.o.E) S.o.E.off = false; }
  function act(n, fn) { L7.on(n, function* (S, o) { whole(S); try { yield* fn(S, o); } finally { live(S); line(S); } }); }
  function add(cell, id, who, fl, rooms, fn) { if (!fn) { fn = rooms; rooms = 0; } L7.add(rooms, cell, id, who, fl, function* (c, A, L, d, S) { whole(S); try { yield* fn(c, A, L, d, S); } finally { live(S); line(S); } }); }
  function dirOf(S) { return S.V.x >= S.P.x ? 1 : -1; }

  // for the scenes of the fight that is read from his body (src/liarwatch)
  L7.tools = { picture: picture, live: live, page: page, body: body, torn: torn, fill: fill, seg: seg, brush: brush, palm: palm, face: face, rough: rough, flash: flash, gun: gun, hand: hand, crack: crack, smoke: smoke, bits: bits, fly: fly, thud: thud, pt: pt, seen: seen, whole: whole, line: line, paper: paper, against: against, dab: dab };

  // ================================================================ his entrance
  // He comes out of the sun waving, much too near, dusts you off, bows. The scarf slides off his neck, over the ground, to his shadow. He holds out his hand, and the shadow's arm comes all the way to you
  R.Fort.on('liar', { enter: function* (S) { yield* L7.play(S, function* () { try { yield* enter(S); } finally { live(S); } }); S.busy = true; }, lost: function* (S) { var n = R.Scenes.nfight; n.hud = false; n.line = null; yield* L7.act(S, 'hand', { again: met, taps: function () { return 0; } }, true); met = true; } });
  function dawn(g, h, x, r, hor, neg) {                                // the morning from close by: one sun, one ground
    var i, p = [], a, sun = neg ? INK : BONE, b = G.beat() % 3; g.drawImage(dry(neg ? 'bone' : 'ink'), 0, 0); if (!neg) for (i = 0; i < 90; i++) { a = i / 90 * TAU + G.h(i, b, 107) * 0.06; seg(g, GREY, x + M.cos(a) * r * 1.05, hor + M.sin(a) * r * 1.05, x + M.cos(a) * r * (1.12 + 0.12 * G.h(i, b, 108)) + 4, hor + M.sin(a) * r * (1.12 + 0.12 * G.h(i, b, 108)) - 3, 1); }
    for (i = 0; i < 40; i++) { a = i / 40 * TAU; p.push(x + M.cos(a) * r * (0.985 + 0.04 * G.h(i, b, 103)), hor + M.sin(a) * r * (0.985 + 0.04 * G.h(i, b, 104))); } fill(g, sun, p); g.save(); g.beginPath(); g.rect(0, hor, 180, h); g.clip(); g.drawImage(dry('land'), 0, 0); g.restore(); torn(g, INK, [-9, hor - 2, 189, hor - 2, 189, hor + 3, -9, hor + 3], 1.6, 5);
    torn(g, INK, [-9, h + 9, 189, h + 9, 189, h - 26, -9, h - 22], 5, 9);
  }
  // the scarf by itself, along a way f(u) -> [x, y], from a to b
  function ribbon(g, f, a, b, w, t) { var z, i, q, v, u, n = 90; for (z = 0; z < 2; z++) for (i = 0; i <= n; i++) { u = a + (b - a) * i / n; q = f(u); v = M.sin(u * 23 - t * 9); u = w * (0.75 + 0.25 * M.sin(i * 0.4)) * (i < 5 || i > n - 5 ? 0.6 : 1); if (z) H.rect(g, v > 0.35 ? RED[4] : v > -0.5 ? RED[3] : RED[2], q[0] - u / 2, q[1] + v * 1.5 - u / 2, u, u); else H.rect(g, INK, q[0] - u / 2 - 1, q[1] + v * 1.5 - u / 2 - 1, u + 2, u + 2); } }
  function shade(S) { var T = S.lfT || (S.lfT = S.kit.actor('r1', 0, false)); T.who = S.V.who; S.kit.play(T, 'lb_aim'); T.t = 0; T.rate = 0; T.haste = 0; T.flip = true; return T; }
  // his shadow, laid over the ground from his feet at x, y towards you; its hand, and in it the smallest gun in the world
  function reach(g, S, T, D, x, y, sk, sy, aim) { var s, hx, hy, nx, ny; T.t = aim * 990; body(g, S, T, D, x, y, { tone: INK, flip: true, skew: [sk, sy] }); s = RG.stateOf(T).P; hy = -s[12] * D; hx = x - s[11] * D + sk * hy; hy = y + hy * sy; ny = -s[3] * D; nx = x - s[2] * D + sk * ny; ny = y + ny * sy; return [hx, hy, nx, ny]; }
  function scarf(g, x, y, D, t) { ribbon(g, function (u) { return [x - 3 * D + u * 20 * D, y + M.sin(u * 5 - t * 6) * 3 * D * u - u * 5 * D]; }, 0, 1, 2.6 * D, t); }
  // the picture of the shot: q.k 0..1 how far the arm has come, q.neg: the sun goes black
  function aimed(S, T, q) { return function (g, h, fy, t) {
    var hor = M.round(h * 0.34), y = hor + 92, D = 1.1 + 1.05 * q.k, m, n; dawn(g, h, 134, 62, hor, q.neg); m = reach(g, S, T, D, 156, y, 0.75, 0.52, M.min(1, q.k * 1.4)); scarf(g, m[2], m[3], D * 0.9, S.st.clock); body(g, S, S.V, 1.7, 156, y, { flip: true });
    if (q.k > 0.3) { seg(g, INK, m[0] + 3, m[1], m[0] - 9, m[1], 5); seg(g, INK, m[0] + 1, m[1] + 2, m[0] + 2, m[1] + 9, 4); H.rect(g, INK, m[0] - 4, m[1] + 3, 2, 3); H.rect(g, BONE, m[0] - 9, m[1] - 2, 6, 1); }
    n = q.neg ? M.floor((S.st.clock - q.t0) * 24) : 9; body(g, S, S.P, 2.3, 25 - (q.neg ? 3 : 0), y + 26, { flip: false }); if (n < 3) flash(g, m[0] - 12, m[1] - 1, -1, n, 0.55); 
  }; }
  function* enter(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, E = R.Engine, i, m = S.mid, T = shade(S), q = { u: 0, k: 0 }, p; o.shade = 0; o.aim = 0; S.st.top = 'r'; P.x = P.px = m - 44; P.flip = false; V.x = V.px = m + 112; V.flip = true; near(S, 1, m); k.play(P, 'idle'); k.play(V, 'lf_wave'); V.haste = 2; k.go(V, P.x + 25, 1.3, k.eLin);
    for (i = 0; i < 5; i++) { sfx('step', 1.3 + (i & 1) * 0.1, 0.4 + i * 0.05); yield 0.25; } k.play(P, 'sway', 0.3, 0, 1); k.go(P, P.x - 5, 0.2, k.eOut); yield 0.12;
    // close: your shoulder, and his hand on it
    k.play(V, 'lf_pat'); k.play(P, 'lf_still'); q.n = 0; yield 0.07; picture(S, function (g, h, fy, t) { var hor = M.round(h * 0.6), i, u; dawn(g, h, 96, 86, hor); body(g, S, P, 3, 52 - (q.n & 1), hor + 62, { flip: false }); body(g, S, V, 3, 130, hor + 62, { flip: true }); u = (t % 0.2) / 0.2; for (i = 0; i < 12; i++) H.rect(g, i % 3 ? WOOD[4] : INK, 66 - (8 + 26 * u) * G.h(i, q.n, 110), hor - 26 + (G.h(i, q.n, 111) - 0.5) * 22 + u * u * 18, 3, 2 + (i & 1)); });
    for (i = 0; i < 3; i++) { yield 0.1; q.n++; sfx('tick', 0.6 + i * 0.08, 0.7); yield 0.1; } live(S);
    k.play(P, 'idle', 0.2); k.play(V, 'stalk', 0.3, 5, 0); V.x = V.px = P.x + 40; k.go(V, P.x + 76, 0.3, k.eIO); yield 0.3;
    // close: he bows, far too deep, and the red goes on down without him
    k.play(V, 'lf_bow', 1.5, 0, 2); sfx('curtain', 1.3, 0.4); picture(S, function (g, h, fy, t) {
      var hor = M.round(h * 0.6), y = hor + 66, D = 3.3, s, nx, ny; dawn(g, h, 92, 88, hor); body(g, S, V, D, 104, y, { flip: true }); s = RG.stateOf(V).P; nx = 104 - s[2] * D; ny = y - s[3] * D; if (!q.u) return;
      ribbon(g, function (u) { var w; if (u < 0.35) { w = u / 0.35; return [nx - 14 * w + M.sin(w * 4) * 5, ny + (y - 2 - ny) * w * w]; } w = (u - 0.35) / 0.65; return [nx - 14 - w * 120 + M.sin(w * 9) * 3, y - 2 + M.sin(w * 8) * 7 + w * 8]; }, M.max(0, q.u * 1.7 - 0.7), M.min(1, q.u * 1.35), 9, S.st.clock);
    }); yield 0.45; sfx('gust', 1.5, 0.5); E.tween(o, 'shade', 1, 0.45, 'io'); E.tween(q, 'u', 1, 0.6, 'io'); yield 0.58;
    // from above: over the ground, to the neck of the other one. It lifts its head
    o.shade = 1; q.u = 0; k.play(V, 'lf_still'); E.tween(q, 'u', 1, 0.5, 'out'); picture(S, function (g, h, fy, t) {
      var m, up = H.cl((q.u - 0.8) * 5, 0, 1); g.drawImage(dry('land'), 0, 0); m = reach(g, S, T, 3.6, 150, h - 20, 0.42, 0.9 + 0.12 * up, 0); torn(g, INK, [-9, -9, 189, -9, 189, 22, -9, 30], 5, 3);
      ribbon(g, function (u) { return [196 + (m[2] - 196) * u + M.sin(u * 11) * 16 * (1 - u), h - 60 + (m[3] - h + 60) * u + M.cos(u * 9) * 10 * (1 - u)]; }, M.max(0, q.u * 1.5 - 0.62), q.u, 10, S.st.clock); if (up) scarf(g, m[2], m[3], 3 * up + 0.5, S.st.clock);
    }); yield 0.5; sfx('lock', 1.6, 0.5); yield 0.22; live(S);
    // he holds out his hand
    k.play(V, 'lf_offer'); V.x = V.px = P.x + 72; sfx('silence', 1, 0.5); yield 0.22; k.play(P, 'lf_offer', 0.4, 0, 2); yield 0.3; if (o.ask && R.LiarFlow && R.LiarFlow.hello) { yield* R.LiarFlow.hello(S, q, function () { return aimed(S, T, q); }, muzzle); return; }      // where he is read from his body you answer the hand yourself
    // and the arm of the shadow comes across the ground, to your face
    picture(S, aimed(S, T, q)); E.tween(q, 'k', 1, 0.62, 'io'); sfx('gust', 1.1, 0.6); yield 0.66; sfx('tick', 1.9, 0.9); yield 0.34;
    o.aim = 1; q.neg = true; q.t0 = S.st.clock; k.play(P, 'sway', 0.2, 0, 1); crack(S, null, P.x + 14, -20, P.x, -20, true); yield 0.13; live(S);
    fly(S, P, -1, 26, 16, 0.34, 'launch', 'crouchland'); P.white = 30; yield 0.36; thud(S, P.x, 0.4); k.play(V, 'lf_me', 0.3, 0, 0); yield 0.35;      // his own hand is still open. It is as surprised as you are
    k.play(V, 'lf_still'); E.tween(o, 'aim', 0, 0.4, 'io'); k.play(P, 'rise', 0.4); yield 0.3; loose(S, 0); k.play(V, 'draw7', 0.45); sfx('draw', 1.2, 0.6); k.go(V, m + 42, 0.45, k.eIO); yield 0.45; o.shade = o.aim = undefined;
  }
  function muzzle(S) { var q = L7.shadow && L7.shadow.gun(); return q ? { x: q[0], y: q[1] } : { x: S.V.x - dirOf(S) * 26, y: 14 }; }

  // ================================================================ the gun
  // He holds out his hand, you reach for it, and something very small comes out of his sleeve between his fingers. In the first room his hand is honest: his shadow does it
  act('shotAtYou', function* (S, o) {
    var k = S.kit, P = S.P, V = S.V, d = -dirOf(S), one = S.o.room === 1, q = { out: -3, off: true, k: 0, u: 0 }, w = o.wait ? 0.6 : 1, p, x, y, T, B = paper(S), C = against(S); V.flip = d < 0; P.flip = d > 0; S.st.top = 'r'; near(S, one ? 1 : 1.2);
    if (one) { S.o.aim = 0; T = shade(S); } k.play(V, 'lf_still', 0.2); k.go(V, P.x - d * (one ? 74 : 50), 0.3, k.eIO); sfx('step', 1.3, 0.5); yield 0.28; k.play(V, 'lf_offer'); yield 0.4 * w; k.play(P, 'lf_offer', 0.5 * w, 0, 2); yield 0.4 * w;
    if (one) { picture(S, aimed(S, T, q), -d); R.Engine.tween(q, 'k', 1, 0.45 * w, 'io'); yield 0.47 * w; sfx('tick', 1.9, 0.9); yield 0.26; S.o.aim = 1; q.neg = true; q.t0 = S.st.clock; p = muzzle(S); crack(S, o, p.x, p.y, P.x, -20, true); yield 0.12; live(S); }
    else {                                                         // close: two hands, and between the fingers of his something very small
      R.Engine.tween(q, 'u', 1, 0.2, 'out'); picture(S, function (g, h, fy, t) {
        var y = M.round(h * 0.5), x = 196 - 60 * M.min(1, t * 9), gx = x - 44 - 34 * q.u; page(g, h, B, 21); torn(g, C, [x + 14, y - 30, 199, y - 44, 199, y + 46, x + 14, y + 32], 3, 4); torn(g, WOOD[2], [-19, y + 2, 12, y + 8, 12, y + 56, -19, y + 62], 3, 5);
        seg(g, C, gx + 26, y + 5, gx, y + 5, 7); seg(g, C, gx + 23, y + 8, gx + 26, y + 20, 6); seg(g, B, gx + 4, y + 3, gx + 16, y + 3, 1); rough(g, function (z) { palm(z, x, y + 8, 46, PI - 0.06, 0.16, PR.bone[4], -1); palm(z, 16, y + 33, 34, -0.14, 0.2, WOOD[4]); });
      }, -d); sfx('tick', 1.9, 0.9); yield 0.42; live(S); hand(S, V, q); q.off = false; q.out = 4; near(S, 1.4); p = pt(V, 16); x = p.x + d * 11; y = p.y - 1; k.play(V, 'lf_gun', 1.1, 1, 3); q.up = true; crack(S, o, x, y, P.x, -20); yield 0.06; }
    near(S, 1.1); P.white = 40; k.blood(P.x, -20, 5, d > 0 ? 0 : PI); fly(S, P, d, 34, 20, 0.36, 'launch', 'crouchland'); yield 0.37; thud(S, P.x, 0.5);
    if (one) { k.play(V, 'lf_me', 0.35, 0, 0); yield 0.4; R.Engine.tween(S.o, 'aim', 0, 0.4, 'io'); k.play(V, 'lf_bow', 0.6, 0, 3); yield 0.6; } else { smoke(S, V); yield 0.5; sfx('gust', 1.9, 0.3); q.off = true; k.play(V, 'lf_bow', 0.6, 0, 3); yield 0.6; }
    k.play(V, 'draw7', 0.3); yield 0.3; S.o.aim = undefined;
  });

  // Your one shot. He holds out his hand as ever. Me? Then he looks at the light that comes through him, and goes over like a plank
  act('shotAtHim', function* (S, o) {
    var k = S.kit, P = S.P, V = S.V, d = dirOf(S), q = { out: 3 }, z = { k: 0, t: 0 }, p; P.flip = d < 0; V.flip = d > 0; S.st.top = 'p'; near(S, 1.2);
    k.play(V, 'lf_offer'); k.play(P, 'lf_still', 0.2); k.go(P, 90 - d * 42, 0.4, k.eIO); k.go(V, 90 + d * 12, 0.4, k.eIO); yield 0.45; k.play(P, 'lf_gun', 0.2, 0, 0); hand(S, P, q); sfx('tick', 1.7, 0.9); yield 0.3; near(S, 1.4); k.play(V, 'lf_me', 0.7); k.go(V, V.x + d * 6, 0.3, k.eOut); sfx('silence', 1, 0.6); yield 0.55;
    S.fx.front.push(function (g, ox, fy) {
      if (!z.k) return; var a = pt(V, 2), b = pt(V, 0), x = M.round(a.x * 0.55 + b.x * 0.45 - ox), y = M.round(fy + a.y * 0.55 + b.y * 0.45), i, u = S.st.clock - z.t;
      if (u < 0.55) for (i = 0; i < 60; i += 2) H.rect(g, i & 2 ? BONE : INK, x + d * (4 + i), y - (3 + i * 0.16) * (1 - u) + i * 0.1, 2, (3 + i * 0.32) * (1 - u) + 1);      // for a moment the light goes through and falls on the ground behind him
      g.fillStyle = R.Pal.hex[INK]; g.fillRect(x - 4, y - 4, 8, 8); g.fillStyle = R.Pal.hex[BONE]; g.fillRect(x - 3, y - 2, 6, 4); g.fillRect(x - 2, y - 3, 4, 6);
    });
    p = pt(P, 16); q.up = true; k.play(P, 'lf_gun', 0.9, 1, 3); crack(S, o, p.x + d * 10, p.y - 1, V.x, -36); z.k = 1; z.t = S.st.clock; V.white = 30; k.play(V, 'lf_look', 0.9); k.go(V, V.x + d * 9, 0.2, k.eOut); near(S, 1.3); yield 0.45; smoke(S, P); yield 0.4;
    q.off = true; sfx('string', 0.6, 0.5); k.play(V, 'lf_plank'); yield 0.55; near(S, 1.1); yield 0.13; thud(S, V.x + d * 20, 1); sfx('door_burst', 1.4, 0.4); yield 0.4; z.k = 0; k.play(V, 'slam', 0.1, 4, 4); V.flip = d > 0; k.play(P, 'draw7', 0.4); yield 0.3;
  });

  // ================================================================ the lie that is caught
  // You point at it. The picture is cut corner to corner behind him, the cloth flies off the blade, and there he stands in the light with nothing to say
  function wedge(g, ox, fy, x, k, d) {                               // the cut and what shines through it, with an edge of ink, so that it is seen in a white room too
    var z, i, n = 26, u, w, s, b = G.beat(); for (z = 0; z < 2; z++) { g.fillStyle = R.Pal.hex[z ? BONE : INK]; g.beginPath(); for (s = -1; s < 2; s += 2) for (i = 0; i <= n; i++) { u = s < 0 ? i / n : 1 - i / n; w = (z ? 0 : 7) + k * (40 - 22 * M.abs(u - 0.6)) * (0.86 + 0.3 * G.h(i, s, 12) + 0.05 * G.h(i, b, 13)); if (u < 0.02 || u > 0.98) w *= 0.6; g.lineTo(M.round(x - ox + d * (0.62 - u) * 190 + s * w), M.round(fy + 60 - 330 * (1 - u))); } g.closePath(); g.fill(); }
    if (k > 0.5) for (i = 0; i < 60; i++) { u = 0.1 + 0.85 * G.h(i, 1, 14); w = (G.h(i, 2, 14) - 0.5) * 40; seg(g, i % 3 ? PR.bone[4] : DUN, x - ox + d * (0.62 - u) * 190 + w, fy + 60 - 330 * (1 - u), x - ox + d * (0.58 - u) * 190 + w, fy + 73 - 330 * (1 - u), 1); }
  }
  act('caught', function* (S, o) {
    var k = S.kit, P = S.P, V = S.V, d = dirOf(S), z = { k: 0, on: 0 }, c = { w: 1, t: 0 }, i; P.flip = d < 0; V.flip = d > 0; S.st.top = 'r'; near(S, 1.2);
    k.play(V, 'lf_hide'); S.fx.back.push(function (g, ox, fy) { if (z.on) wedge(g, ox, fy, V.x, z.k, d); });
    S.fx.front.push(function (g, ox, fy) {                            // bandage on the blade; then a long strip of it in the air
      var a = pt(V, 11), h = RG.stateOf(V).hist, i, e = { x: V.x + fwd(V) * (h[0] + M.cos(h[2] * PI / 180) * h[3]), y: V.y - h[1] - M.sin(h[2] * PI / 180) * h[3] }, u, x, y, n, q;
      if (c.w) for (n = 2; n < 15; n++) { u = n / 15; x = a.x + (e.x - a.x) * u - ox; y = fy + a.y + (e.y - a.y) * u; H.rect(g, INK, x - 3, y - 2, 7, 4); }
      if (c.w) for (n = 2; n < 15; n++) { u = n / 15; x = a.x + (e.x - a.x) * u - ox; y = fy + a.y + (e.y - a.y) * u; H.rect(g, BONE, x - 2, y - 1, 5, 2); if (n % 4 === 0) { H.rect(g, INK, x - 2, y, 2, 1); H.rect(g, INK, x, y - 1, 2, 1); } }
      else { u = S.st.clock - c.t; if (u < 0.62) for (i = 0; i < 2; i++) for (n = 0; n < 15; n++) { q = n / 15; x = c.x - ox - d * (u * 210 + q * 15) + M.sin(n * 0.42 + u * 8) * 2; y = fy + c.y - 10 - 60 * u + 70 * u * u - q * 7 + M.cos(n * 0.5 + u * 9) * 3; if (i) H.rect(g, M.sin(n * 0.42 + u * 8) > 0.3 ? DUN : BONE, x, y, 3, 3 + (n & 1)); else H.rect(g, INK, x - 1, y - 1, 5, 6); } }
    });
    yield 0.45; k.play(P, 'lf_hide'); k.go(P, P.x + d * 6, 0.12, k.eOut); sfx('lock', 1.6, 0.7); near(S, 1); yield 0.5; sfx('silence', 1, 0.7); yield 0.18;
    i = pt(V, 11); c.x = i.x; c.y = i.y - 26; c.w = 0; c.t = S.st.clock; z.on = 1; k.play(V, 'lf_caught', 0, 1, 1); k.halt(V); if (o.tear) o.tear(); sfx('screen_cut', 0.9); sfx('guard_break', 0.7, 0.7); k.hold(0.1); k.shake(5); near(S, 1, (P.x + V.x) / 2); R.Engine.tween(z, 'k', 1, 0.16, 'out'); yield 1.15;      // nothing at all
    near(S, 1.35); k.play(V, 'lf_caught', 0.4, 2, 2); sfx('tick', 0.5, 0.6); yield 0.55; R.Engine.tween(z, 'k', 0, 0.22, 'in'); sfx('curtain', 0.8, 0.6); yield 0.2; z.on = 0; loose(S, 0); k.shake(2); k.play(V, 'sway', 0.24, 0, 1); k.go(V, V.x + d * 12, 0.24, k.eOut); yield 0.25;
  });

  // ================================================================ his finishing blow: the hand
  // He puts his sword away, helps you up, dusts you off, bows and goes. You look at the hand he shook. He shoots you over his shoulder without turning round, and the last picture is the hole in your button
  function button(g, u, kind) {                                       // your button as large as the world: torn paper, its brushed sign, a hole; and through the hole somebody small walks away
    var i, a, r, x = 90, y = 176, b = G.beat(), S0 = R.Soot, w; H.rect(g, INK, 0, 0, 180, 700); S0.paper(g, 8, 62, 164, 232, 7, { deep: 6 }); S0.sign(g, kind, 18, 104, 144, INK);
    for (i = 0; i < 9; i++) { a = i * 0.7 + 0.2; w = 36 + 34 * G.h(i, 2, 44); seg(g, INK, x + M.cos(a) * 24, y + M.sin(a) * 24, x + M.cos(a + 0.16) * w * 0.8, y + M.sin(a + 0.16) * w * 0.8, 2); seg(g, INK, x + M.cos(a + 0.16) * w * 0.8, y + M.sin(a + 0.16) * w * 0.8, x + M.cos(a) * w, y + M.sin(a) * w, 1); }
    function hole(q, c) { g.fillStyle = R.Pal.hex[c]; g.beginPath(); for (i = 0; i < 30; i++) { a = i / 30 * PI * 2; r = q * (0.86 + 0.28 * G.h(i, 1, 45) + 0.05 * G.h(i, b, 46)); g.lineTo(M.round(x + M.cos(a) * r), M.round(y + M.sin(a) * r)); } g.closePath(); }
    hole(36, DUN); g.fill(); hole(32, INK); g.fill(); g.save(); hole(27, BONE); g.fill(); g.clip(); H.rect(g, INK, 50, y + 14, 80, 40); for (i = 0; i < 6; i++) H.rect(g, DUN, 60 + G.h(i, b, 47) * 50, y + 17 + i * 2, 12, 1); S0.him(g, x - 6 + u * 13, y + 14 - (M.floor(u * 9) & 1), true); g.restore();
  }
  act('hand', function* (S, o) {
    var k = S.kit, P = S.P, V = S.V, m = 90, E = R.Engine, taps = o.taps || function () { return 0; }, n0 = taps(), again = !!o.again, q = { off: true, back: true, out: 2, up: false }, z = { on: 0, u: 0 }, i, t, took = false, dn = P.down || P.clip === 'slam' || P.clip === 'kneel' || P.clip === 'tumble', kind = R.Save && R.Save.data.liar && KIND[R.Save.data.liar.hole] ? R.Save.data.liar.hole : 'S', p;
    function* w(sec) { var u = 0; while (u < sec && !(again && taps() > n0)) { yield 0.02; u += 0.02; } }      // once seen, a tap goes on to the shot
    S.st.top = 'r'; k.halt(P); k.halt(V); P.y = V.y = 0; V.flip = true; P.flip = false; S.o.aim = 0; near(S, 1, m); P.trail = V.trail = 0;
    if (!dn) { k.play(P, 'slam', 0.3, 1, 4); } yield* w(0.35); k.go(P, m - 36, 0.5, k.eIO); k.play(P, 'takehand', 0.6, 0, 0);
    if (!again) {
      k.play(V, 'stand', 0.3); k.go(V, m + 58, 0.5, k.eIO); yield 1.3; k.play(V, 'sheathe7'); yield 0.8; sfx('sheathe', 1, 0.7); yield 0.85; near(S, 1.35, m - 14); k.play(V, 'lf_walk'); k.go(V, m, 0.9, k.eLin); for (i = 0; i < 3; i++) { yield 0.3; sfx('step', 1.1 + i * 0.05, 0.5); }
      k.play(V, 'offhand', 0.7, 0, 1); yield 0.7; near(S, 1.6, m - 18); n0 = taps(); t = 0; while (t < 4 && !took) { yield 0.03; t += 0.03; took = taps() > n0; }      // it waits for you, for four seconds
      if (took) { k.play(P, 'takehand', 0.4, 0, 1); yield 0.42; sfx('lock', 1.3, 0.5); k.play(P, 'takehand', 1.15, 2, 5); k.play(V, 'offhand', 1.15, 2, 5); yield 1.2; }
      else { k.go(V, m - 3, 0.12, k.eIn); yield 0.12; sfx('yank', 1); sfx('lock', 0.8, 0.7); k.shake(2); k.play(P, 'takehand', 0.6, 2, 5); k.play(V, 'offhand', 0.6, 2, 5); k.hop(P, m - 32, 10, 0.4); k.go(V, m + 4, 0.4, k.eOut); yield 0.62; }      // or it takes yours
      P.y = 0; k.play(P, 'lf_shake', 0.3); k.play(V, 'lf_shake', 0.3); for (i = 0; i < 3; i++) { sfx('tick', 0.5, 0.5); k.play(P, 'lf_shake', 0.32); k.play(V, 'lf_shake', 0.32); yield 0.32; }
    } else { k.play(V, 'offhand', 0.25, 0, 1); V.x = V.px = m + 26; k.go(V, m, 0.25, k.eOut); near(S, 1.35, m - 16); yield* w(0.3); sfx('yank', 1); k.play(P, 'takehand', 0.8, 1, 5); k.play(V, 'offhand', 0.8, 1, 5); yield* w(0.85); }
    k.play(P, 'lf_still', 0.2); k.go(V, P.x + 27, 0.2, k.eIO); k.play(V, 'lf_pat'); for (i = 0; i < (again ? 2 : 5); i++) { yield* w(0.1); bits(S, P.x + 1, -30, 9); sfx('tick', 0.6 + (i % 3) * 0.1, 0.6); if (i === 2) k.play(P, 'sway', 0.4, 0, 1); yield* w(0.12); }
    k.play(P, 'lf_still', 0.2); k.play(V, 'lf_still', 0.2); k.go(V, P.x + 44, 0.3, k.eIO); yield* w(0.35); near(S, 1.2, m - 10); k.play(V, 'lf_bow', again ? 1 : 1.5); yield* w(again ? 0.5 : 0.7); if (!again) k.play(P, 'lf_bow', 0.8); yield* w(again ? 0.5 : 0.9);
    near(S, 1, m); V.flip = false; k.play(V, 'lf_walk'); t = again ? 1.6 : 2.4; V.haste = 0.6; k.go(V, 146, t, k.eLin); k.play(P, 'lf_still', 0.3); yield* w(0.5); if (!again) k.play(P, 'lookhands7', 1.3, 0, 3); for (i = 0; i < (again ? 2 : 4); i++) { sfx('step', 1.1 + (i & 1) * 0.08, 0.55 - i * 0.06); yield* w((t - 0.5) / (again ? 2 : 4)); }
    k.halt(V); if (V.x < 136) V.x = V.px = 136; k.play(V, 'lf_back'); V.haste = 0.3; k.go(V, 160, 1.2, k.eLin); hand(S, V, q); q.off = false; sfx('tick', 1.9, 0.9); yield 0.2; k.play(P, 'lf_still', 0.3); yield 0.7;      // the shoulder, the hand, and not the head
    p = pt(V, 16); k.play(V, 'lf_backstand', 0.5); q.up = true; crack(S, o, p.x - 10, p.y - 1, P.x, -20); P.white = 40; k.play(P, 'gutted', 0.5, 0, 1); k.go(P, P.x - 7, 0.12, k.eOut); yield 0.34; sfx('silence', 1, 0.8); q.off = true; k.play(V, 'lf_walk'); V.haste = 0.62; P.free = V.free = true; k.go(V, 214, again ? 1.4 : 2.2, k.eLin); yield again ? 0.15 : 0.4;
    k.play(P, 'lf_plank'); yield 0.64; thud(S, P.x - 14, 0.8); yield again ? 0.4 : 1; S.fx.front.push(function (g) { if (z.on) button(g, z.u, kind); }); k.halt(V); V.x = V.px = 140; V.hidden = true; k.cam.zf = k.cam.zt = 1; k.cam.hold = k.cam.foc = m; z.on = 1; sfx('stone', 0.6, 0.8); k.shake(3); E.tween(z, 'u', 1, 2.4, 'lin'); yield again ? 1.3 : 2.2; k.black(1); yield 0.35; V.hidden = false;
  });

  // ================================================================ the ties
  // The swords are locked, and with the free hand he sets your hood straight
  add('SS', 'hood', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, b = V.x > P.x ? 1 : -1, m = (P.x + V.x) / 2, i, on = c.won; near(S, 1.2, m); k.play(A, 'tell_S', 0.18, 0, 3); k.play(L, 'tell_S', 0.18, 0, 3); yield 0.16; k.cut(A, 'strike', 0.09); k.cut(L, 'strike', 0.09); k.go(P, m - b * 21, 0.09, k.eIn); k.go(V, m + b * 21, 0.09, k.eIn); yield 0.09; H.clang(S, m, -30, 1.1);
    k.play(P, 'lock', 0.3); k.play(V, 'lf_locked'); jump(S, 1.6, m); k.go(P, m - b * 21, 0.3); k.go(V, m + b * 21, 0.3); S.st.top = 'p'; for (i = 0; i < 4; i++) { k.spark(m, -32, 3, -PI / 2, 2.4, 110, 23, 22); sfx(i & 1 ? 'tick' : 'clash_s', 0.6 + i * 0.1, 0.4); yield 0.17; } sfx('silence', 1, 0.5); yield 0.16;
    // the eye stays with them until it has landed, and only then goes out with whoever flies
    if (on === 'r') { k.play(V, 'sway', 0.24, 0, 1); k.go(V, V.x + b * 20, 0.14, k.eOut); k.play(P, 'strike', 0.2); k.go(P, P.x + b * 9, 0.2, k.eIn); yield 0.16; k.cut(V, 'punt', 0.09); yield 0.09; k.halt(P); P.x = P.px = V.x - b * 36; H.land(c, S, d); dab(S, P.x + b * 8, -20, -b, 18); yield 0.12; near(S, 1); fly(S, P, b, 34, 30, 0.36, 'flung', 'crouchland'); P.x += b * 34; k.go(P, H.cl(V.x - b * 74, 16, 164), 0.36, k.eLin); V.flip = b > 0; yield 0.38; thud(S, P.x, 0.6); }      // and then there is nothing to lean on
    else if (on === 'p') { S.st.top = 'p'; k.go(V, m + b * 27, 0.14, k.eOut); k.play(V, 'lf_still', 0.2); k.cut(P, 'pommel', 0.13); k.go(P, m - b * 13, 0.12, k.eIn); yield 0.13; k.halt(P); H.land(c, S, d); k.halt(V); V.x = V.px = m + b * 27; dab(S, V.x - b * 9, -36, b, 18); k.play(V, 'bentback', 0.3, 0, 1); sfx('clang', 0.6, 0.7); yield 0.2; near(S, 1); k.go(V, H.cl(V.x + b * 34, 20, 160), 0.36, k.eOut); V.skid = 0.3; yield 0.4; }
    else { loose(S, 1.05); nobody(c, S); k.play(V, 'lf_bow', 0.6, 0, 3); yield 0.5; }
  });
  // Both of you wait. He knocks on your guard, as on a door. Whoever is behind the door decides
  add('GG', 'knock', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, b = V.x > P.x ? 1 : -1, i, m; k.play(P, 'guard', 0.3, 0, 1); k.play(V, 'guard', 0.3, 0, 1); near(S, 1.2); yield 0.45; sfx('silence', 1, 0.6); k.play(V, 'lf_still', 0.2); V.haste = 1; k.go(V, P.x + b * 47, 0.4, k.eIO); sfx('step', 1.2, 0.5); yield 0.45; m = (P.x + V.x) / 2; near(S, 1.6, m); S.st.top = 'r';
    for (i = 0; i < 3; i++) { k.play(V, 'lf_knock', 0.12); yield 0.08; sfx('stone', 1.7, 0.9); k.spark(P.x + b * 14, -26, 3, b > 0 ? 0 : PI, 1.5, 80, 23, 22); P.hurt = 0.05; yield i === 1 ? 0.3 : 0.1; }
    if (c.won === 'p') { k.play(V, 'lf_peer', 0.4); yield 0.45; k.cut(P, 'spin', 0.08); k.go(P, V.x - b * 38, 0.08, k.eIn); yield 0.08; S.st.top = 'p'; H.land(c, S, d); sfx('door_burst', 1.3, 0.8); k.play(V, 'bentback', 0.3, 0, 1);
      yield* show(S, 0.17, function (g, h, fy, t) { var w = [26, 74, 112][M.min(2, M.floor(t * 18))], y = M.round(h * 0.72); page(g, h, INK, 31, true); torn(g, BONE, [176 - w, 40, 176, 22, 176, h - 24, 176 - w, y + 6], 2, 7); torn(g, GREY, [172 - w, 38, 177 - w, 38, 177 - w, y + 8, 172 - w, y + 8], 1, 8); body(g, S, V, 2.5, 130, y, { flip: true, rot: 0.3 }); body(g, S, P, 2.7, 34, y + 18, { flip: false }); brush(g, BONE, 58, y - 40, 104, y - 54, 9, true); }, b);
      near(S, 1); k.play(V, 'lf_plank', 0.5, 0, 6); k.go(V, H.cl(V.x + b * 18, 40, 140), 0.4, k.eOut); yield 0.4; slam(S, V, 0.7); yield 0.3; k.play(V, 'slam', 0.1, 4, 4); V.flip = b > 0; }      // the door flies open
    else { k.play(P, 'lf_peer', 0.4); k.play(V, 'lf_peer', 0.3); yield 0.6; if (c.won !== 'r') { k.play(P, 'skid', 0.3); k.play(V, 'sway', 0.3, 0, 1); nobody(c, S); yield 0.4; return; } k.play(V, 'lf_flick', 0.3, 0, 0); yield 0.3; k.play(V, 'lf_flick', 0.4, 1, 2); H.land(c, S, d); dab(S, P.x + b * 5, -30, -b, 18); yield 0.05; near(S, 1); fly(S, P, -b, 46, 30, 0.42, 'flung', 'tumble'); yield 0.45; thud(S, P.x, 0.7); yield 0.2; }      // you look out; he was waiting for that
  });
  // Each goes round the other. Now you stand back to back, both looking for him; one step back, and somebody is bumped into
  add('FF', 'backs', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, m = (A.x + L.x) / 2, i, s; near(S, 1.15, m); k.play(A, 'tell_F', 0.16, 0, 3); k.play(L, 'tell_F', 0.16, 0, 3); yield 0.16; k.play(A, 'slide', 0.3); k.play(L, 'flip', 0.32); A.trail = L.trail = 0.3; k.go(A, m + d * 40, 0.3, k.eIO); k.hop(L, m - d * 40, 40, 0.32); sfx('whoosh_f', 0.9); sfx('leap', 1.1); yield 0.36;
    A.y = L.y = 0; A.flip = d < 0; L.flip = d > 0; k.play(A, 'lf_creep'); k.play(L, 'lf_creep'); k.go(A, m + d * 9, 0.95, k.eLin); k.go(L, m - d * 9, 0.95, k.eLin); near(S, 1.5, m); sfx('silence', 1, 0.6); for (i = 0; i < 4; i++) { yield 0.24; sfx('step', 1.5 + (i & 1) * 0.2, 0.35); }
    k.halt(A); k.halt(L); k.shake(1.5); sfx('shove', 1.6, 0.5); A.hurt = L.hurt = 0.08; yield 0.3; s = -d;                              // that was somebody's back
    if (!c.won) { k.play(A, 'leap', 0.2); k.play(L, 'leap', 0.2); k.hop(A, m + d * 34, 12, 0.26); k.hop(L, m - d * 34, 12, 0.26); A.land = L.land = 'land'; if (!c.done) c.fire(); yield 0.32; A.flip = d > 0; L.flip = d < 0; yield 0.1; return; }
    k.cut(A, 'punt', 0.08); k.go(L, L.x + s * 14, 0.08, k.eOut); yield 0.08; H.land(c, S, s); k.halt(A); sfx('shove', 0.7); dab(S, L.x - s * 8, -18, s, 16); yield 0.08; near(S, 1); L.flip = s < 0; k.play(L, 'aerial', 0.3, 0, 2); k.hop(L, L.x + s * 40, 16, 0.3); yield 0.3; L.flip = s > 0; k.play(L, 'slam', 0.2, 1, 3); thud(S, L.x, 0.6); A.flip = s < 0; k.play(A, A === S.V ? 'lf_bow' : 'land', 0.4); yield 0.4;
  });

  // ================================================================ your last blows. Each has one page of its own at the peak, then the whole room, then weight
  // The room as it is now, painted once on a sheet: him on it, not you
  function sheet(S, L, h, fy) { var c = document.createElement('canvas'), g, e = S.st._ex ? S.st._ex()[0] : 0; c.width = 360; c.height = h * 2; g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; room(g, S, h, fy); body(g, S, L, 1, L.x - S.lfX, fy + L.y); return c; }
  function room(g, S, h, fy) { S.lfX = 0; S.set.arena(S.o).back(g, S.st.clock, { x: 0, y: 0 }, { floorY: fy, top: 0, bottom: h }); }
  // STRIKE. One cut. Nothing happens. Then the whole picture slides apart, he with it: it was paper. Behind it is the same room, and he is on his knees
  add('S', 'paper', 'p', 'z', function* (c, A, L, d, S) {
    var k = S.kit, B = paper(S), C = against(S), q = { s: 0, f: 0 }, m, cv = null; near(S, 1.2); k.go(L, 90 + d * 2, 0.4, k.eIO); k.play(L, 'lf_bow', 0.9, 0, 2); k.play(A, 'iaidraw', 0.5, 0, 1); yield 0.55; k.play(L, 'lf_bow', 0.2, 3, 3); sfx('silence', 1, 0.8); yield 0.26; m = L.x;
    k.play(A, 'iaidraw', 0.4, 3, 4); A.trail = 0.2; k.go(A, L.x + d * 54, 0.07, k.eLin); yield 0.06; sfx('screen_cut', 0.8); H.land(c, S, d); L.flip = d > 0; k.halt(L); L.x = L.px = m; k.play(L, 'lf_still');
    // the page of the cut: two black shapes and one stroke, from corner to corner
    yield* show(S, 0.2, function (g, h, fy, t) { var y = M.round(h * 0.66), n = M.floor(t * 24); page(g, h, C, 41); brush(g, B, -30, h * 0.98, 210, h * 0.08, n ? 62 : 120, false, 5); body(g, S, L, 2.6, 78, y, { flip: true, tone: C === INK && S.o.room !== 3 ? INK : BONE }); body(g, S, A, 2.2, 148, y + 34, { flip: false }); brush(g, C, -30, h * 0.98 - 4, 210, h * 0.08 - 4, 5, false, 6); }, d);
    near(S, 1, 90); k.play(A, 'lf_still', 0.2); A.x = A.px = H.cl(m + d * 58, 22, 158); yield 0.6;      // nothing has happened. He straightens up
    k.play(L, 'lf_still'); picture(S, function (g, h, fy, t) {
      var i, x = m, y0 = fy - 26, sl = 0.62 * d, u = q.s, a; if (!cv) { cv = sheet(S, L, h, fy); L.flip = d > 0; k.play(L, 'kneel', 0.05); } room(g, S, h, fy); body(g, S, L, 1, L.x, fy);
      for (i = 0; i < 2; i++) { a = i ? 1 : -1; g.save(); if (i) { g.translate(-d * u * 34 - d * q.f * 60, u * 21 + q.f * h * 1.15); g.translate(90, h * 0.4); g.rotate(-d * q.f * 0.7); g.translate(-90, -h * 0.4); } else { g.translate(d * q.f * 26, q.f * q.f * h * 0.95); g.translate(90, h * 0.8); g.rotate(d * q.f * 0.5); g.translate(-90, -h * 0.8); }
        g.beginPath(); for (var z = 0; z <= 30; z++) { var X = -20 + z * 7.4, w = 0.5 + G.h(z, 0, 120) * 1.6 * M.min(1, u * 6); g.lineTo(X, y0 - (X - x) * sl - a * w); } g.lineTo(202, i ? -20 : h + 20); g.lineTo(-20, i ? -20 : h + 20); g.closePath(); if (u) { g.save(); g.translate(0, a * 0 + (i ? 3 : -3)); g.fillStyle = R.Pal.hex[INK]; g.fill(); g.restore(); } g.save(); g.clip(); g.drawImage(cv, 0, 0, 180, h); g.restore(); if (u) { g.strokeStyle = R.Pal.hex[PR.bone[5]]; g.lineWidth = 2; g.beginPath(); for (z = 0; z <= 30; z++) { X = -20 + z * 7.4; g.lineTo(X, y0 - (X - x) * sl - a * (0.5 + G.h(z, 0, 120) * 1.6)); } g.stroke(); } g.restore(); }
      body(g, S, A, 1, A.x, fy);
    });
    yield 0.02; sfx('string', 1.4, 0.6); R.Engine.tween(q, 's', 0.16, 0.3, 'out'); yield 0.42; sfx('guard_break', 0.6, 0.8); R.Engine.tween(q, 's', 1, 0.3, 'in'); yield 0.26; sfx('curtain', 0.7, 1); R.Engine.tween(q, 'f', 1, 0.62, 'in'); yield 0.62; live(S); k.shake(6); k.kick(0, 6); sfx('door_burst', 0.8, 0.8); for (m = 0; m < 5; m++) k.puff(20 + m * 35, (m - 2) * 40, true); k.play(L, 'kneel', 0.1); k.hold(0.05); A.flip = d > 0; k.play(A, 'land', 0.3); yield 0.75;
  });
  // STRIKE. He holds out his hand. You take it, and this time it is you who does not let go
  add('S', 'thehandback', 'p', 'z', function* (c, A, L, d, S) {
    var k = S.kit, B = paper(S), C = against(S), q = { pull: 0, grip: 0 }, m, i; k.play(L, 'lf_offer'); k.play(A, 'lf_still', 0.2); k.go(L, A.x + d * 50, 0.35, k.eIO); near(S, 1.3); yield 0.45; k.play(A, 'lf_offer', 0.4, 0, 2); k.go(A, L.x - d * 40, 0.3, k.eIO); yield 0.4; sfx('lock', 0.9);
    // close: the two hands. He pulls, once, twice. It does not come back
    picture(S, function (g, h, fy, t) { var y = M.round(h * 0.5), x = 86 + q.pull * 9 + (q.grip ? M.sin(t * 60) * 0.8 : 0); page(g, h, B, 23); torn(g, C, [x + 30, y - 34, 199, y - 58, 199, y + 34, x + 30, y + 30], 3, 4); rough(g, function (z) { torn(z, WOOD[2], [-19, y + 2, x - 42, y - 22, x - 38, y + 32, -19, y + 70], 3, 5); palm(z, x + 22, y + 2, 50, PI + 0.06, 0.5, PR.bone[4], -1); palm(z, x - 30, y + 8, 48, -0.06, 0.4 + 0.45 * q.grip, WOOD[4]); }); for (i = 0; i < 6 && q.grip; i++) { m = -2.5 + i * 0.36; seg(g, C, x - 4 + M.cos(m) * 58, y + M.sin(m) * 52, x - 4 + M.cos(m) * (70 + 6 * G.h(i, G.beat(), 9)), y + M.sin(m) * 66, 2); } }, d);
    yield 0.24; sfx('silence', 1, 0.8); R.Engine.tween(q, 'pull', 1, 0.09, 'out'); yield 0.12; R.Engine.tween(q, 'pull', 0.1, 0.1); yield 0.14; q.grip = 1; sfx('yank', 0.7); R.Engine.tween(q, 'pull', 1.3, 0.09, 'out'); yield 0.12; R.Engine.tween(q, 'pull', -2, 0.12, 'in'); yield 0.14; live(S);
    // far: over your head he goes, the whole height of the room
    m = 90 - d * 10; near(S, 1, 90); A.x = A.px = m; k.halt(A); k.play(L, 'undone', 0.4, 0, 2); L.flip = d < 0; L.x = L.px = m + d * 34; L.airborne = true; k.go(L, m + d * 6, 0.3, k.eOut); k.lift(L, -118, 0.3, k.eOut); L.trail = 0.5; k.play(A, 'lf_fling', 0.2, 0, 0); k.shake(3); sfx('whoosh_s', 0.6); yield 0.3; k.play(A, 'tell_S', 0.16, 0, 3); k.lift(L, -72, 0.2, k.eIn); k.go(L, m - d * 16, 0.2, k.eIn); yield 0.13; S.st.top = 'p'; k.cut(A, 'slash2', 0.07); yield 0.07; H.land(c, S, -d); k.halt(L); sfx('deathblow', 1.1, 0.8);
    // the page of the blow: one half circle of ink from the ground to the sky, and he lies across the end of it
    yield* show(S, 0.22, function (g, h, fy, t) { var n = M.floor(t * 24), i, a, p = [], x = 98, y = M.round(h * 0.7), r = h * 0.42; page(g, h, B, 24); for (i = 0; i <= 16; i++) { a = 0.7 - i / 16 * 2.9; p.push(x + M.cos(a) * r * 0.8, y - 30 + M.sin(a) * r); } for (i = 16; i >= 0; i--) { a = 0.7 - i / 16 * 2.9; m = 1 - 0.42 * M.sin(i / 16 * PI) / (1 + n * 0.5); p.push(x + M.cos(a) * r * 0.8 * m, y - 30 + M.sin(a) * r * m); } torn(g, C, p, 3, 6); body(g, S, L, 2.5, 66, y - 78, { flip: true, rot: -0.35 }); body(g, S, A, 2.3, 112, y + 44, { flip: true }); for (i = 0; i < 9; i++) brush(g, C, 60 - i * 5, y - 128 + i * 9, 20 - i * 7 - n * 8, y - 142 + i * 13, 4, false, i); }, d);
    L.flip = d < 0; m = A.x; k.play(L, 'flung'); k.hop(L, H.cl(m - d * 46, 46, 134), 14, 0.24); L.trail = 0.3; yield 0.24; L.y = 0; slam(S, L, 1); k.play(L, 'slam', 0.3, 1, 4); A.flip = d > 0; k.hold(0.05); yield 0.2; k.play(A, 'lf_offer', 0.3, 2, 2); yield 0.55; k.play(L, 'kneel', 0.3); yield 0.5;      // your hand is still held out
  });
  // GUARD. He shoots. Your guard holds, and the very small bullet goes back the way it came
  add('G', 'goesback', 'p', 'z', function* (c, A, L, d, S) {
    var k = S.kit, B = paper(S), C = against(S), q = { off: true, out: 3 }, b = { u: 0, on: 0 }, p, rx; near(S, 1.25); hand(S, L, q); k.play(A, 'guard', 0.3, 0, 1); k.play(L, 'lf_offer'); k.go(L, A.x + d * 70, 0.3, k.eIO); yield 0.5; q.off = false; sfx('tick', 1.9, 0.9); yield 0.34; p = pt(L, 16); k.play(L, 'lf_gun', 0.8, 1, 3); q.up = true; crack(S, null, p.x + d * -10, p.y - 1, A.x + d * 17, -26); yield 0.03;
    H.clang(S, A.x + d * 16, -26, 0.9); k.go(A, A.x - d * 6, 0.2, k.eOut); A.skid = 0.2; yield 0.12; q.off = true; k.play(L, 'lf_still'); k.play(A, 'guard', 0.1, 1, 1);
    // close: a black ball, no bigger than a pea, on its way back to him. There is time to see it come
    function ball(g, x, y, r) { torn(g, C, [x - r, y - r * 0.4, x - r * 0.4, y - r, x + r * 0.5, y - r, x + r, y - r * 0.3, x + r, y + r * 0.5, x + r * 0.3, y + r, x - r * 0.5, y + r, x - r, y + r * 0.4], 0.4, 3); H.rect(g, B, x - r * 0.4, y - r * 0.5, 2, 2); }
    sfx('bell', 2, 0.7); R.Engine.tween(b, 'u', 1, 0.95, 'lin'); k.play(L, 'lf_me', 0.9, 0, 1); picture(S, function (g, h, fy, t) { var i, y = M.round(h * 0.72), x = 14 + b.u * 84, by = y - 104 + 4 * M.sin(b.u * 9); page(g, h, B, 25); body(g, S, L, 3.5, 134 + b.u * 4, y + 48, { flip: true }); for (i = 0; i < 4; i++) seg(g, i & 1 ? C : GREY, -4, by - 6 + i * 4, x - 12 - i * 5, by - 6 + i * 4, 1); ball(g, x, by, 6); }, d);
    yield 0.62; k.play(L, 'lf_up', 0.2, 0, 1); sfx('silence', 1, 0.8); yield 0.34; S.st.top = 'p'; H.land(c, S, d); sfx('bell', 0.5, 1); sfx('deathblow', 1.2, 0.8);
    // the page of the blow: his face is a bell, and it has been rung
    yield* show(S, 0.26, function (g, h, fy, t) { var n = M.floor(t * 20), i, r, a, x = 98 + n * 3, y = M.round(h * 0.46), z; H.rect(g, C, 0, 0, 180, h); for (i = 5; i >= 0; i--) { r = 46 + i * 26 + n * 9; p = []; for (z = 0; z < 26; z++) { a = z / 26 * TAU; p.push(x + M.cos(a) * r, y + M.sin(a) * r); } torn(g, i & 1 ? B : C, p, 2.4, 9 + i); } rough(g, function (z) { face(z, x + 6, y, 42, 0.34 + n * 0.06, -1, 1); }, 330); ball(g, x - 40, y - 16, 7); for (i = 0; i < 5; i++) { a = PI + (i - 2) * 0.4; seg(g, C, x - 40 + M.cos(a) * 12, y - 16 + M.sin(a) * 12, x - 40 + M.cos(a) * 26, y - 16 + M.sin(a) * 26, 2); } }, d);
    near(S, 1, 90); L.flip = d > 0; L.x = L.px = H.cl(L.x, 50, 130); fly(S, L, d, 30, 44, 0.48, 'flung'); rx = L.mx1; L.mx1 = H.cl(rx, 50, 130); yield 0.48; slam(S, L, 1.1); k.hold(0.05); k.play(L, 'slam', 0.3, 1, 4); yield 0.24; sfx('tick', 1.7, 0.7); yield 0.5; k.play(L, 'kneel', 0.3); k.play(A, 'land', 0.4); yield 0.5;
  });
  // GUARD. You catch his blow and bow to him, lower than he ever did; and your hilt comes up under the mask. He is gone for a while
  add('G', 'lowerbow', 'p', 'z', function* (c, A, L, d, S) {
    var k = S.kit, B = paper(S), C = against(S), i, q = { r: 0 }, m; near(S, 1.2); k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'tell_S', 0.24, 0, 3); yield 0.24; k.cut(L, 'strike', 0.08); k.go(L, A.x + d * 42, 0.08, k.eIn); yield 0.08; H.clang(S, A.x + d * 18, -28, 1.1); k.go(A, A.x - d * 6, 0.2, k.eOut); yield 0.2; k.play(L, 'stand', 0.2); sfx('silence', 1, 0.7);
    k.play(A, 'lf_ybow', 0.5, 0, 1); near(S, 1.6); yield 0.36; k.play(L, 'lf_bow', 0.5, 0, 2); k.go(L, A.x + d * 48, 0.3, k.eIO); yield 0.55; S.st.top = 'p'; k.cut(A, 'lf_ybow', 0.01); A.t = 500; A.rate = 1; A.pre = 0; yield 0.03; H.land(c, S, d); L.flip = d > 0; k.play(L, 'undone', 0.7, 0, 3); sfx('clang', 0.5); sfx('deathblow', 1, 0.8);
    // the page of the blow: seen from the ground. A shaft torn open upwards, your hilt under it, he at the top
    yield* show(S, 0.24, function (g, h, fy, t) { var n = M.floor(t * 24), i, x, y = h - 26; page(g, h, C, 27, true); torn(g, B, [62, h + 9, 104, h + 9, 186, -9, 40, -9], 5, 5); for (i = 0; i < 6; i++) { x = 78 + i * 7; brush(g, C, x, y - 96, 72 + i * 19, y - 118 - 26 * G.h(i, n, 6) - n * 7, 5, false, i + 2); } body(g, S, L, 2.5, 116, h * 0.52 - n * 9, { flip: true, rot: 0.5 }); body(g, S, A, 3.1, 40, y, { flip: false }); }, d);
    near(S, 1, 90); m = H.cl(L.x + d * 16, 44, 136); L.airborne = true; k.halt(L); k.lift(L, -260, 0.42, k.eOut); k.go(L, m, 1, k.eLin); L.trail = 0.5; sfx('whoosh_s', 0.6); yield 0.4; L.free = true; L.hidden = true; k.play(A, 'lf_ybow', 0.4, 0, 1); sfx('silence', 1, 0.8);      // up out of the picture. You bow again. A shadow grows
    S.fx.back.push(function (g, ox, fy) { if (q.r) { torn(g, INK, [m - ox - q.r, fy + 4, m - ox - q.r * 0.5, fy, m - ox + q.r * 0.5, fy, m - ox + q.r, fy + 4, m - ox + q.r * 0.4, fy + 8, m - ox - q.r * 0.4, fy + 8], 0.8, 4); } }); R.Engine.tween(q, 'r', 24, 0.6, 'in'); yield 0.6; L.hidden = false; k.play(L, 'slam', 0.2, 0, 0); L.y = -240; L.x = L.px = m; k.lift(L, 0, 0.13, k.eIn); yield 0.13; q.r = 0; L.free = false; L.y = 0; L.airborne = false; k.play(L, 'slam', 0.4, 1, 4); slam(S, L, 1.5); cracks(S, m, 80); k.hold(0.09); k.shake(7); sfx('door_burst', 0.6, 0.9); A.hurt = 0.05; k.hop(A, A.x - d * 4, 7, 0.2); yield 0.2; k.play(A, 'stand', 0.3); yield 0.6; k.play(L, 'kneel', 0.3); yield 0.5;
  });
  // FEINT. You turn your back, you walk away, and without looking you throw your sword over your shoulder. It stands above his head for a while. Then it does not
  function blade(g, x, y, s) { torn(g, INK, [x - 13 * s, y - 260, x + 13 * s, y - 260, x + 11 * s, y - 18 * s, x, y + 5 * s, x - 11 * s, y - 18 * s], 0.7, 12); torn(g, BONE, [x - 9 * s, y - 260, x + 9 * s, y - 260, x + 8 * s, y - 17 * s, x, y, x - 8 * s, y - 17 * s], 0.5, 13); torn(g, DUN, [x, y - 260, x + 9 * s, y - 260, x + 8 * s, y - 17 * s, x, y], 0.5, 14); }
  add('F', 'overshoulder', 'p', 'z', function* (c, A, L, d, S) {
    var k = S.kit, q = { on: 0, x: 0, y: 0, a: 0, u: 0 }, x0, y0, i, u, m, TOP = -168; k.play(L, 'guard', 0.3, 0, 1); k.go(L, 90 + d * 24, 0.5, k.eIO); near(S, 1.25); A.flip = d > 0; k.play(A, 'walk'); A.haste = 1; k.go(A, 90 - d * 50, 0.55, k.eLin); for (i = 0; i < 2; i++) { sfx('step', 1.1, 0.5); yield 0.27; } k.play(L, 'lf_peer', 0.3); yield 0.28;      // he lowers his guard. You are leaving?
    S.fx.front.push(function (g, ox, fy) { if (q.on) sword(g, q.x - ox, fy + q.y, q.a, 30); }); near(S, 1, 90); k.play(A, 'lf_backstand', 0.2); yield 0.1; m = L.x; q.on = 1; x0 = A.x + d * 8; y0 = -34; sfx('swing', 0.8); k.play(L, 'lf_up', 0.5, 0, 1); u = 0;
    while (u < 1) { u = M.min(1, u + 0.05); q.x = x0 + (m - x0) * u; q.y = y0 + (TOP - y0) * (1 - (1 - u) * (1 - u)); q.a = -PI / 2 + d * (u * (PI * 5)); if (u > 0.3 && !i--) sfx('whoosh_f', 1.2, 0.5); yield 0.024; } q.a = PI / 2; k.play(A, 'lf_still', 0.2);
    sfx('silence', 1, 1); for (i = 0; i < 9; i++) { q.y = TOP - M.sin(i / 9 * PI) * 5; yield 0.03; }                                  // there it stands
    // close: he looks up
    k.play(L, 'lf_up', 0.1, 1, 1); picture(S, function (g, h, fy, t) { var y = h - 34; page(g, h, paper(S), 28); torn(g, INK, [-9, -9, 189, -9, 189, h * 0.24, -9, h * 0.32], 4, 7); blade(g, 82, h * 0.34 + q.u * 26, 1.7); body(g, S, L, 3.6, 96, y + 22, { flip: true }); }, d); R.Engine.tween(q, 'u', 1, 0.44, 'lin'); yield 0.44; live(S); u = 0; for (i = 1; i <= 3; i++) { q.y = TOP + (120 * i) / 3; q.a = PI / 2; yield 0.017; }
    H.land(c, S, d); k.halt(L); L.x = L.px = m; sfx('clang', 0.6); sfx('deathblow', 0.8, 1); k.play(L, 'lf_caught', 0.6, 1, 1); q.on = 0;
    // the page of the blow: the blade parts it, from the upper edge to the lower. Bone on the one side, ink on the other, and he is both
    yield* show(S, 0.27, function (g, h, fy, t) { var n = M.floor(t * 20), i, x = 90, y = M.round(h * 0.74), w = [2, 7, 5, 4][M.min(3, n)]; H.rect(g, BONE, 0, 0, 180, h); page(g, h, BONE, 29, true); torn(g, INK, [-9, -9, x, -9, x, h + 9, -9, h + 9], 1.2, 6); for (i = 0; i < 2; i++) { g.save(); g.beginPath(); if (i) g.rect(x, 0, 90, h); else g.rect(0, 0, x, h); g.clip(); g.translate((i ? 1 : -1) * w, 0); body(g, S, L, 3.3, x, y, { flip: true, tone: i ? INK : BONE }); g.restore(); } torn(g, BONE, [x - 1, -9, x + 1, -9, x + 1, y - 60, x - 1, y - 60], 0.6, 8); blade(g, x, y - 22 + M.min(n, 2) * 22, 0.7); for (i = 0; i < 12; i++) { u = -PI * (i + 0.5) / 12; seg(g, i < 6 ? INK : BONE, x + M.cos(u) * (30 + n * 12), y + 22 + M.sin(u) * 12, x + M.cos(u) * (46 + n * 18), y + 22 + M.sin(u) * 20, 2); } }, d);
    // the whole room again: it jumps back out of the ground, over the picture, into your hand. You have not looked. Then he falls
    k.play(L, 'lf_caught', 0.6, 1, 1); L.flip = d > 0; slam(S, L, 0.8); q.on = 1; i = A.x + d * 4; u = 0; while (u < 1) { u = M.min(1, u + 0.044); q.x = m + (i - m) * u; q.y = -10 - M.sin(u * PI) * 128 - 6 * u; q.a = PI / 2 - d * u * PI * 5; if (u > 0.6 && u < 0.65) k.play(A, 'lf_backstand', 0.2, 1, 1); yield 0.02; } q.on = 0; k.play(A, 'stand', 0.2); sfx('lock', 1.2, 0.9); k.spark(A.x + d * 4, -16, 5, -PI / 2, 2, 100, 23, 22); k.shake(1.5); yield 0.28;
    k.play(L, 'lf_plank', 0.5, 0, 6); sfx('string', 0.6, 0.5); yield 0.38; thud(S, H.cl(L.x + d * 18, 20, 160), 1.2); k.hold(0.05); yield 0.55; k.play(L, 'kneel', 0.3); yield 0.45; A.flip = d < 0; k.play(A, 'stand', 0.2); yield 0.2;
  });
  // FEINT. He shakes the hand of what you left standing there. A finger taps his shoulder
  add('F', 'thetap', 'p', 'z', function* (c, A, L, d, S) {
    var k = S.kit, B = paper(S), C = against(S), x0, m, i; near(S, 1.2); k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'lf_offer', 0.4, 0, 2); k.go(L, 90, 0.4, k.eIO); k.go(A, 90 - d * 46, 0.3, k.eIO); yield 0.45; x0 = A.x; k.hole(A, C === INK ? INK : BONE, 2); k.hold(0.02); A.hidden = true; sfx('whoosh_f', 1.6, 0.5); k.play(L, 'lf_offer'); yield 0.4;
    A.hidden = false; A.x = A.px = H.cl(L.x + d * 40, 16, 164); A.flip = d > 0; k.play(A, 'lf_still'); k.play(L, 'lf_shake'); sfx('tick', 0.6); near(S, 1.5); yield 0.42; for (i = 0; i < 2; i++) { k.play(A, 'lf_tap', 0.3); yield 0.16; sfx('stone', 1.8, 0.7); L.hurt = 0.04; yield 0.18; } k.play(L, 'lf_me', 0.3, 0, 0); sfx('silence', 1, 0.7); yield 0.32;
    L.flip = d < 0; k.play(L, 'lf_still', 0.1); yield 0.22; k.cut(A, 'uppercut', 0.1); yield 0.1; S.st.top = 'p'; H.land(c, S, -d); L.flip = d < 0; m = L.x; k.play(L, 'undone', 0.5, 1, 1); sfx('deathblow', 0.9, 0.9); sfx('guard_break', 0.5, 0.8);
    // the page of the blow: your fist comes through it
    yield* show(S, 0.26, function (g, h, fy, t) { var n = M.min(3, M.floor(t * 20)), i, a, r = [30, 58, 64, 66][n], x = 104, y = M.round(h * 0.62), p = [], s = [34, 58, 62, 63][n]; page(g, h, B, 30); for (i = 0; i < 11; i++) { a = i / 11 * TAU + 0.2; brush(g, C, x + M.cos(a) * r * 0.8, y + M.sin(a) * r * 0.8, x + M.cos(a) * r * (1.6 + G.h(i, 1, 5)), y + M.sin(a) * r * (1.6 + G.h(i, 1, 5)), 5, false, i); } for (i = 0; i < 22; i++) { a = i / 22 * TAU; q = r * (i & 1 ? 0.86 : 1.16) * (0.9 + 0.2 * G.h(i, 2, 5)); p.push(x + M.cos(a) * q, y + M.sin(a) * q); } var q; torn(g, C, p, 1.4, 4); rough(g, function (z) { torn(z, WOOD[2], [x + 4, y + 20, x + 42, y + 2, x + 92, y + 110, x + 40, y + 130], 3, 6); palm(z, x + 6, y + 6, s, -2.1, 1, WOOD[4], -1); }); body(g, S, L, 2.2, 54 - n * 3, y - 34 - n * 2, { flip: true, rot: -0.5 }); }, -d);
    near(S, 1, 90); L.flip = d < 0; L.x = L.px = m; A.x = A.px = H.cl(m + d * 24, 30, 150); L.airborne = true; k.play(L, 'flung'); k.hop(L, H.cl(m - d * 46, 46, 134), 110, 0.72); L.trail = 0.5; yield 0.72; L.y = 0; L.airborne = false; k.play(L, 'slam', 0.3, 1, 4); slam(S, L, 1.2); k.hold(0.06); k.play(A, 'land', 0.4); yield 0.7; k.play(L, 'kneel', 0.3); yield 0.5;
  });

  // ================================================================ four blows that are only his
  // STRIKE. He takes your hand, shakes it, and does not let go: you go up with it and down with it, on this side and on that. Then he bows
  add('S', 'pleasedtomeetyou', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, i, s = 1, x0; k.play(A, 'lf_still', 0.2); k.play(L, 'dash', 0.1); k.go(L, A.x + d * 58, 0.2, k.eIO); near(S, 1.25); yield 0.2; k.cut(L, 'thrust', 0.16); k.go(L, A.x + d * 36, 0.16, k.eIn); yield 0.12; k.play(A, 'lf_offer', 0.05, 1, 1); yield 0.04; sfx('lock', 0.9); k.hold(0.05); k.play(L, 'lf_shake'); k.play(A, 'lf_shake'); near(S, 1.5); x0 = A.x;
    for (i = 0; i < 4; i++) { sfx('tick', 0.6 + i * 0.12, 0.7); L.y = -(i & 1) * 2 * i; L.airborne = i > 1; yield [0.2, 0.17, 0.13, 0.1][i]; } near(S, 1);
    for (i = 0; i < 3; i++) { A.flip = s * d < 0; k.play(A, 'lf_fling', 0.1, 0, 0); L.sink = false; k.halt(L); L.airborne = true; L.flip = s * d > 0; k.play(L, 'undone', 0.2, 0, 2); L.trail = 0.3; k.go(L, x0 + d * s * 10, 0.13, k.eOut); k.lift(L, -62 - i * 8, 0.13, k.eOut); sfx('whoosh_s', 1 + i * 0.15, 0.8); yield 0.14; s = -s; A.flip = s * d < 0; k.play(A, 'lf_fling', 0.1, 1, 1); L.flip = s * d < 0; k.play(L, 'slam', 0.2, 0, 0); k.go(L, x0 + d * s * 40, 0.1, k.eIn); k.lift(L, 0, 0.1, k.eIn); yield 0.1; L.y = 0; L.airborne = false; k.play(L, 'slam', 0.1, 1, 1); if (i === 2) break; thud(S, L.x, 0.5 + i * 0.3); L.hurt = 0.08; k.hold(0.05); sfx('hit', 0.9 - i * 0.1, 0.8); yield 0.08; }
    H.land(c, S, s * d); L.flip = s * d > 0; k.play(L, 'slam', 0.24, 1, 3); slam(S, L, 1.2); k.hold(0.06); k.go(L, L.x + s * d * 16, 0.3, k.eOut); yield 0.3; near(S, 1.15); k.play(A, 'lf_bow', 0.8); yield 0.7;
  });
  // STRIKE. His black shape gets there first and strikes you, without him. He comes after it, with some of the steps missing, and cuts the air where you were
  add('S', 'late', 'r', '', [2, 3, 4, 5, 6, 7], function* (c, A, L, d, S) {
    var k = S.kit, z = { on: 0 }, T = S.lfT || (S.lfT = k.actor('r1', 0, false)), i, xs; T.who = A.who; T.flip = d < 0; T.x = T.px = A.x; k.play(T, 'sprint'); T.tint = INK; S.fx.front.push(function (g, ox, fy) { if (z.on) { T.tint = BONE; T.x -= d; k.drawActor(g, T, fy, false); T.tint = INK; T.x += d; k.drawActor(g, T, fy, false); } }); S.fx.hook = function (dt) { k.step(T, dt); };
    near(S, 1.15); k.play(A, 'lf_still'); k.play(L, 'tell_F', 0.3, 0, 3); yield 0.2; z.on = 1; k.go(T, L.x - d * 40, 0.26, k.eIn); sfx('gust', 1.4, 0.7); yield 0.2; k.cut(T, 'slash2', 0.09); yield 0.1; H.land(c, S, d); sfx('cut_big', 0.7); k.line(L.x - d * 40, -4, L.x + d * 40, -44, 6, 0.24, INK, INK); xs = L.x; fly(S, L, d, 40, 40, 0.62, 'flung', 'tumble'); yield 0.22;      // he has not moved yet
    for (i = 0; i < 4; i++) { stay(S, A, A.x + (xs - d * 30 - A.x) * [0.3, 0.45, 0.8, 1][i]); k.pose(A, 'sprint', i); k.shake(0.8); sfx('step', 0.8 + i * 0.1, 0.8); yield 0.1; }      // like a film with pictures cut out
    k.cut(A, 'slash2', 0.04); yield 0.05; k.arc(A, 1, 34, 1); yield 0.1; k.play(T, 'lf_still', 0.2); T.flip = d < 0; yield 0.14; k.go(T, A.x, 0.16, k.eIn); yield 0.17; z.on = 0; sfx('lock', 1.5, 0.5); A.hurt = 0.05; k.play(A, 'land', 0.3); yield 0.3;
  });
  // GUARD. He takes the sword out of your hands, looks it over, wipes it, and hands it back to you. Blade first
  add('G', 'yours', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, q = { on: 0, a: 0, f: 0 }, i, x0; k.play(A, 'lf_still', 0.2); near(S, 1.25); k.play(L, 'tell_S', 0.18, 0, 3); yield 0.18; k.cut(L, 'strike', 0.09); k.go(L, A.x + d * 44, 0.09, k.eIn); k.cut(A, 'catch', 0.08); yield 0.09; H.clang(S, A.x + d * 18, -34, 0.6);
    S.fx.front.push(function (g, ox, fy) { if (q.on !== 1) return; var a = pt(A, 11), b = pt(A, 16), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; sword(g, x + d * q.f - ox, fy + y - 1, q.a, 26); if (q.w > 0) H.rect(g, BONE, x + d * (6 + 12 * q.w) - ox, fy + y - 4, 4, 3); }); q.on = 1; q.a = -PI / 2; k.play(A, 'lf_present', 0.1, 0, 0); k.play(L, 'lf_offer', 0.2, 1, 1); sfx('yank', 1.4, 0.8); near(S, 1.6); yield 0.3;
    q.w = 0.01; R.Engine.tween(q, 'w', 1, 0.24); sfx('sheathe', 1.8, 0.4); yield 0.28; q.w = 0; k.play(L, 'lf_offer', 0.3, 2, 2); R.Engine.tween(q, 'a', d > 0 ? 0 : -PI, 0.24, 'io'); k.play(A, 'lf_present', 0.34, 1, 1); sfx('silence', 1, 0.6); yield 0.42;      // there you are
    near(S, 1.05); k.play(A, 'lf_present', 0.6, 2, 3); k.go(A, L.x - d * 44, 0.05, k.eIn); yield 0.04; H.land(c, S, d); q.f = 6; sfx('cut_big', 0.9); k.play(L, 'gutted', 0.3, 0, 1); x0 = L.x; L.flip = d > 0; yield 0.12; q.on = 0; S.fx.front.push(function (g, ox, fy) { if (q.on === 2) sword(g, L.x + d * 3 - ox, fy + L.y - 16, q.a, 14); }); q.on = 2;      // you go back with it, holding on to it
    k.go(L, H.cl(x0 + d * 52, 14, 166), 0.5, k.eOut); L.skid = 0.5; for (i = 0; i < 6; i++) { k.puff(L.x + d * 6, d * 50, i % 2 === 0); sfx('step', 0.7 + i * 0.05, 0.4); yield 0.08; } k.play(A, 'lf_still', 0.2); q.on = 0; k.play(L, 'kneel', 0.2); yield 0.35;
  });
  // FEINT. He puts his sword away and applauds your guard. You let it sink; he is still clapping, and your head is between his hands
  add('F', 'applause', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, i; k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'lf_clap'); near(S, 1.2); for (i = 0; i < 6; i++) { yield 0.1; sfx('stone', 2 + (i & 1) * 0.1, 0.5 + i * 0.05); k.spark(A.x + d * 17, -39, 2, -PI / 2, 3, 60, 23, 22); if (i === 1) k.go(A, L.x - d * 36, 0.8, k.eLin); if (i === 3) k.play(L, 'lf_peer', 0.4); yield 0.08; }
    near(S, 1.6); k.play(A, 'lf_clasp', 0.26, 0, 0); k.go(A, L.x - d * 27, 0.26, k.eIO); k.play(L, 'lf_still', 0.2); sfx('silence', 1, 0.7); yield 0.32; k.play(A, 'lf_clasp', 0.5, 1, 2); yield 0.03; k.halt(A); H.land(c, S, d); k.go(L, A.x + d * 27, 0.02); sfx('stone', 0.6); sfx('bell', 1.6, 0.8); L.flip = d > 0; k.play(L, 'lf_still');
    // the page of the blow: two white hands as large as doors, and a hood between them
    yield* show(S, 0.24, function (g, h, fy, t) { var n = M.min(2, M.floor(t * 24)), i, a, x = 90, y = M.round(h * 0.5), w = [70, 58, 60][n]; page(g, h, INK, 33); for (i = 0; i < 14; i++) { a = i / 14 * TAU; if (M.abs(M.cos(a)) > 0.9) continue; brush(g, BONE, x + M.cos(a) * 46, y + M.sin(a) * 60, x + M.cos(a) * (80 + 14 * n), y + M.sin(a) * (92 + 22 * n), 5, false, i); } body(g, S, L, 3.8, x + 4, y + 92, { flip: true }); rough(g, function (z) { palm(z, x - w - 2, y + 24, 54, -1.05, 0.05, BONE, 1); palm(z, x + w + 2, y + 24, 54, -PI + 1.05, 0.05, BONE, -1); }, 480); }, d); L.hurt = 0.3; yield 0.25;
    k.play(A, 'lf_clasp', 0.3, 3, 3); k.go(A, A.x - d * 9, 0.3, k.eIO); k.play(L, 'lf_dizzy'); near(S, 1.35); sfx('bell', 1.9, 0.4); yield 0.62; k.play(A, 'lf_flick', 0.24, 0, 0); yield 0.26; k.play(A, 'lf_flick', 0.4, 1, 2); sfx('tick', 1.8); L.white = 20; yield 0.05; k.play(L, 'lf_plank', 0.7, 0, 6); yield 0.42; thud(S, L.x + d * 12, 0.9); yield 0.35;      // one finger is enough
    k.play(L, 'slam', 0.1, 4, 4); L.flip = d > 0; k.play(A, 'draw7', 0.3); yield 0.25;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
