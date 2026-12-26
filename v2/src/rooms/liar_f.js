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
  function sword(g, x, y, a, n) { var u = M.cos(a), v = M.sin(a); n = n || 24; seg(g, INK, x - u * 7, y - v * 7, x + u * n, y + v * n, 4); seg(g, BONE, x, y, x + u * (n - 1), y + v * (n - 1), 2); seg(g, PR.wood[4], x - u * 6, y - v * 6, x - u * 2, y - v * 2, 2); seg(g, PR.bone[4], x + v * 3, y - u * 3, x - v * 3, y + u * 3, 2); }
  function gun(g, x, y, d, up) { x = M.round(x); y = M.round(y) - 1; H.rect(g, INK, x - (d > 0 ? 2 : 7), y - 2 - (up ? 1 : 0), 9, 4); H.rect(g, INK, x - 2, y, 4, 5); H.rect(g, BONE, x + (d > 0 ? 0 : -6), y - 1 - (up ? 1 : 0), 6, 2); H.rect(g, BONE, x - 1, y, 2, 4); }
  // a big flat star, three drawings, then nothing.
  function star(g, x, y, r, n) { var i, a, q, z; for (z = 0; z < 2; z++) { g.fillStyle = R.Pal.hex[z ? BONE : INK]; g.beginPath(); for (i = 0; i < 18; i++) { a = i / 18 * PI * 2 + n; q = (i & 1 ? 0.34 : 0.7 + 0.5 * G.h(i, n, 4)) * r + (z ? 0 : 3); g.lineTo(M.round(x + M.cos(a) * q), M.round(y + M.sin(a) * q)); } g.closePath(); g.fill(); } }
  function hand(S, a, o) { o = o || {}; S.fx.front.push(function (g, ox, fy) { if (o.off) return; var p = pt(a, 16), d = o.back ? -fwd(a) : fwd(a); gun(g, p.x + d * (o.out === undefined ? 3 : o.out) - ox, fy + p.y, d, o.up); }); return o; }
  // stage to picture, for the fight's own line to your button
  function seen(S, x, y) { var e = S.st._ex ? S.st._ex() : [0, 180], c = S.kit.cam, w = e[1] || 180; return [H.cl(90 + (x - (c.hold === null ? c.foc : c.hold)) * 180 / w, 4, 176), H.cl(S.floor + y * 180 / w - 16, 10, 330)]; }
  function crack(S, o, x, y, tx, ty) {
    var k = S.kit, t0 = S.st.clock; if (o && o.fire) o.fire(seen(S, x, y)); else if (o && o.bang) o.bang(); else { try { R.Audio.gunshot(); } catch (e) { sfx('clang', 1.9, 1.1); } }
    S.fx.front.push(function (g, ox, fy, t) { var n = M.floor((t - t0) * 24), i; if (n > 3) return; if (n < 2) { seg(g, INK, x - ox, fy + y, tx - ox, fy + ty, 5); seg(g, BONE, x - ox, fy + y, tx - ox, fy + ty, 2); } star(g, x - ox, fy + y, [26, 17, 9, 4][n], n); for (i = 0; i < 5 && n; i++) H.rect(g, INK, tx - ox + (G.h(i, n, 6) - 0.5) * 20 * n, fy + ty + (G.h(i, n, 7) - 0.5) * 16 * n, 3, 2); });
    k.shake(5); k.kick((tx - x) * 0.08, 0); k.hold(0.13);
  }
  function smoke(S, a) { var t0 = S.st.clock; S.fx.front.push(function (g, ox, fy, t) { var u = t - t0, p, i; if (u > 0.9) return; p = pt(a, 16); for (i = 0; i < 4; i++) H.rect(g, i & 1 ? DUN : BONE, p.x + fwd(a) * (5 + u * 14 * i * 0.6) - ox + M.sin(u * 9 + i * 2) * 2, fy + p.y - 4 - u * (12 + i * 7), 3 - (u > 0.5 ? 1 : 0), 2); }); }
  function bits(S, x, y, n) { var t0 = S.st.clock; S.fx.front.push(function (g, ox, fy, t) { var u = t - t0, i; if (u > 0.5) return; for (i = 0; i < n; i++) H.rect(g, i % 3 ? DUN : INK, x - ox + (G.h(i, 1, 31) - 0.5) * (8 + 40 * u), fy + y + (G.h(i, 2, 31) - 0.4) * 10 + u * u * 50, 2, 1 + (i & 1)); }); }
  // up in the air, down on the stone
  function fly(S, a, d, dist, high, sec, name, land) { var k = S.kit; k.halt(a); a.flip = d > 0; k.play(a, name || 'launch', name === 'flung' ? 0 : sec * 0.8); k.hop(a, H.cl(a.x + d * dist, 14, 168), high, sec); a.trail = sec * 0.5; a.land = land || ''; }
  function thud(S, x, v) { var k = S.kit; k.puff(x - 8, -70, true); k.puff(x + 8, 70, true); k.shake(2 + 3 * v); k.kick(0, 4 * v); k.hit.dust(x, 0, 0.5 + v * 0.6); sfx('land', 0.9 - 0.3 * v); }
  function stay(S, a, x, name) { S.kit.halt(a); a.x = a.px = x; a.y = 0; a.airborne = false; if (name) S.kit.play(a, name); }
  function nobody(c, S) { if (!c.done) c.fire(); S.kit.apart(c, 26, 0.3); }
  // room 7 draws him itself; for a courtesy he is whole again
  function whole(S) { var E = S.o.E; if (S.o.room !== 7) return; if (E) E.off = true; S.fx[S.st.top === 'p' ? 'back' : 'front'].push(function (g, ox, fy) { var a = S.V.alpha; S.V.alpha = 1; S.kit.drawActor(g, S.V, fy, false); S.V.alpha = a; }); }
  function line(S) { if (S.o.room === 7 && S.o.E) S.o.E.off = false; }
  function act(n, fn) { L7.on(n, function* (S, o) { whole(S); try { yield* fn(S, o); } finally { line(S); } }); }
  function add(cell, id, who, fl, rooms, fn) { if (!fn) { fn = rooms; rooms = 0; } L7.add(rooms, cell, id, who, fl, function* (c, A, L, d, S) { whole(S); try { yield* fn(c, A, L, d, S); } finally { line(S); } }); }
  function dirOf(S) { return S.V.x >= S.P.x ? 1 : -1; }

  // ================================================================ his entrance
  // He comes out of the sun waving, much too near, dusts you off, bows. When he rises his shadow has the scarf. He holds out his hand, and the shadow shoots
  R.Fort.on('liar', { enter: function* (S) { yield* L7.play(S, function* () { yield* enter(S); }); S.busy = true; }, lost: function* (S) { var n = R.Scenes.nfight; n.hud = false; n.line = null; yield* L7.act(S, 'hand', { again: met, taps: function () { return 0; } }, true); met = true; } });
  function* enter(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, E = R.Engine, i, x, y, m = S.mid; o.shade = 0; o.aim = 0; S.st.top = 'r'; P.x = P.px = m - 44; P.flip = false; V.x = V.px = m + 112; V.flip = true; near(S, 1, m); k.play(P, 'idle'); k.play(V, 'lf_wave'); V.haste = 1.45; k.go(V, P.x + 25, 2.15, k.eLin);
    for (i = 0; i < 7; i++) { sfx('step', 1.3 + (i & 1) * 0.1, 0.4 + i * 0.05); yield 0.3; } k.play(P, 'sway', 0.3, 0, 1); k.go(P, P.x - 5, 0.2, k.eOut); yield 0.1;
    k.play(V, 'lf_pat'); for (i = 0; i < 3; i++) { yield 0.1; bits(S, P.x + 1, -31, 7); sfx('tick', 0.6 + i * 0.1, 0.6); yield 0.1; }
    k.play(V, 'lf_still', 0.2); k.play(P, 'idle', 0.2); yield 0.12; k.play(V, 'stalk', 0.42, 5, 0); k.go(V, P.x + 76, 0.42, k.eIO); yield 0.42;
    k.play(V, 'lf_bow'); sfx('curtain', 1.3, 0.4); yield 0.4; E.tween(o, 'shade', 1, 0.9, 'io'); sfx('gust', 1.5, 0.5); yield 1.15;      // he bows. The red goes on down without him
    o.shade = 1; k.play(V, 'lf_offer'); k.go(V, P.x + 70, 0.3, k.eIO); sfx('silence', 1, 0.5); yield 0.75; k.play(P, 'lf_offer', 0.9, 0, 2); E.tween(o, 'aim', 1, 0.85, 'io'); yield 0.55; sfx('tick', 1.9, 0.8); yield 0.5;
    o.aim = 1; x = muzzle(S); y = x.y; x = x.x; crack(S, null, x, y, P.x + 2, -20); fly(S, P, -1, 26, 16, 0.34, 'launch', 'crouchland'); P.white = 30; yield 0.36; thud(S, P.x, 0.4); k.play(V, 'lf_me', 0.3, 0, 0); yield 0.5;      // his own hand is still open. It is as surprised as you are
    k.play(V, 'lf_still'); E.tween(o, 'aim', 0, 0.5, 'io'); k.play(P, 'rise', 0.4); yield 0.35; loose(S, 0); k.play(V, 'draw7', 0.5); sfx('draw', 1.2, 0.6); k.go(V, m + 42, 0.5, k.eIO); yield 0.5; o.shade = o.aim = undefined;
  }
  function muzzle(S) { var q = L7.shadow && L7.shadow.gun(); return q ? { x: q[0], y: q[1] } : { x: S.V.x - dirOf(S) * 26, y: 14 }; }

  // ================================================================ the gun
  // He holds out his hand, you reach for it, and something very small comes out of his sleeve between his fingers. In the first room his hand is honest: his shadow does it
  act('shotAtYou', function* (S, o) {
    var k = S.kit, P = S.P, V = S.V, d = -dirOf(S), one = S.o.room === 1, q = { out: -3, off: true }, w = o.wait ? 0.5 : 1, p, x, y; V.flip = d < 0; P.flip = d > 0; S.st.top = 'r'; near(S, one ? 1.1 : 1.35);
    if (one) S.o.aim = 0; k.play(V, 'lf_still', 0.2); k.go(V, P.x - d * (one ? 74 : 44), 0.35, k.eIO); sfx('step', 1.3, 0.5); yield 0.3; k.play(V, 'lf_offer'); yield 0.45 * w; k.play(P, 'lf_offer', 0.6 * w, 0, 2); yield 0.45 * w;
    if (one) { R.Engine.tween(S.o, 'aim', 1, 0.5 * w, 'io'); yield 0.4 * w; sfx('tick', 1.9, 0.8); yield 0.35; p = muzzle(S); x = p.x; y = p.y; crack(S, o, x, y, P.x, -20); }
    else { hand(S, V, q); q.off = false; sfx('tick', 1.9, 0.9); R.Engine.tween(q, 'out', 4, 0.16, 'out'); k.play(P, 'sway', 0.4, 0, 1); near(S, 1.5); yield 0.42; p = pt(V, 16); x = p.x + d * 11; y = p.y - 1; k.play(V, 'lf_gun', 1.1, 1, 3); q.up = true; crack(S, o, x, y, P.x, -20); }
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
    if (k > 0.5) for (i = 0; i < 16; i++) { u = 0.1 + 0.85 * G.h(i, 1, 14); w = (G.h(i, 2, 14) - 0.5) * 40; seg(g, i % 3 ? PR.bone[4] : DUN, x - ox + d * (0.62 - u) * 190 + w, fy + 60 - 330 * (1 - u), x - ox + d * (0.58 - u) * 190 + w, fy + 73 - 330 * (1 - u), 1); }
  }
  act('caught', function* (S, o) {
    var k = S.kit, P = S.P, V = S.V, d = dirOf(S), z = { k: 0, on: 0 }, c = { w: 1, t: 0 }, i; P.flip = d < 0; V.flip = d > 0; S.st.top = 'r'; near(S, 1.2);
    k.play(V, 'lf_hide'); S.fx.back.push(function (g, ox, fy) { if (z.on) wedge(g, ox, fy, V.x, z.k, d); });
    S.fx.front.push(function (g, ox, fy) {                            // bandage on the blade; then a long strip of it in the air
      var a = pt(V, 11), h = RG.stateOf(V).hist, i, e = { x: V.x + fwd(V) * (h[0] + M.cos(h[2] * PI / 180) * h[3]), y: V.y - h[1] - M.sin(h[2] * PI / 180) * h[3] }, u, x, y, n, q;
      if (c.w) for (n = 2; n < 15; n++) { u = n / 15; x = a.x + (e.x - a.x) * u - ox; y = fy + a.y + (e.y - a.y) * u; H.rect(g, INK, x - 3, y - 2, 7, 4); }
      if (c.w) for (n = 2; n < 15; n++) { u = n / 15; x = a.x + (e.x - a.x) * u - ox; y = fy + a.y + (e.y - a.y) * u; H.rect(g, BONE, x - 2, y - 1, 5, 2); if (n % 4 === 0) { H.rect(g, INK, x - 2, y, 2, 1); H.rect(g, INK, x, y - 1, 2, 1); } }
      else { u = S.st.clock - c.t; if (u < 2) for (i = 0; i < 2; i++) for (n = 0; n < 44; n++) { q = n / 44; x = c.x - ox - d * (u * 46 + q * 34) * (1 - u * 0.2) + M.sin(n * 0.42 + u * 8) * 5; y = fy + c.y - 34 * M.sin(M.min(1.5, u * 1.5)) + u * u * 24 - q * 22 + M.cos(n * 0.5 + u * 7) * 5; if (i) H.rect(g, M.sin(n * 0.42 + u * 8) > 0.3 ? DUN : BONE, x, y, 3, 3 + (n & 1)); else H.rect(g, INK, x - 1, y - 1, 5, 6); } }
    });
    yield 0.45; k.play(P, 'lf_hide'); k.go(P, P.x + d * 6, 0.12, k.eOut); sfx('lock', 1.6, 0.7); near(S, 1); yield 0.5; sfx('silence', 1, 0.7); yield 0.18;
    i = pt(V, 11); c.x = i.x; c.y = i.y - 26; c.w = 0; c.t = S.st.clock; z.on = 1; k.play(V, 'lf_caught', 0, 1, 1); k.halt(V); if (o.tear) o.tear(); sfx('screen_cut', 0.9); sfx('guard_break', 0.7, 0.7); k.hold(0.1); k.shake(5); near(S, 1, (P.x + V.x) / 2); R.Engine.tween(z, 'k', 1, 0.16, 'out'); yield 1.15;      // nothing at all
    k.play(V, 'lf_caught', 0.4, 2, 2); sfx('tick', 0.5, 0.6); yield 0.55; R.Engine.tween(z, 'k', 0, 0.22, 'in'); sfx('curtain', 0.8, 0.6); yield 0.2; z.on = 0; loose(S, 0); k.shake(2); k.play(V, 'sway', 0.24, 0, 1); k.go(V, V.x + d * 12, 0.24, k.eOut); yield 0.25;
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

  // ================================================================ the ties:
  // The swords are locked, and with the free hand he sets your hood straight
  add('SS', 'hood', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, b = V.x > P.x ? 1 : -1, m = (P.x + V.x) / 2, i, on = c.won; near(S, 1.2, m); k.play(A, 'tell_S', 0.18, 0, 3); k.play(L, 'tell_S', 0.18, 0, 3); yield 0.16; k.cut(A, 'strike', 0.09); k.cut(L, 'strike', 0.09); k.go(P, m - b * 21, 0.09, k.eIn); k.go(V, m + b * 21, 0.09, k.eIn); yield 0.09; H.clang(S, m, -30, 1.1);
    k.play(P, 'lock', 0.3); k.play(V, 'lf_locked'); jump(S, 1.6, m); k.go(P, m - b * 17, 0.3); k.go(V, m + b * 17, 0.3); S.st.top = 'r'; for (i = 0; i < 4; i++) { k.spark(m, -32, 3, -PI / 2, 2.4, 110, 23, 22); sfx(i & 1 ? 'tick' : 'clash_s', 0.6 + i * 0.1, 0.4); yield 0.17; } sfx('silence', 1, 0.5); yield 0.16; loose(S, 1.05);
    if (on === 'r') { k.play(V, 'sway', 0.24, 0, 1); k.go(V, V.x + b * 12, 0.12); k.play(P, 'strike', 0.2); k.go(P, V.x + b * 4, 0.24, k.eIn); yield 0.14; k.cut(V, 'punt', 0.09); yield 0.09; H.land(c, S, d); fly(S, P, b, 34, 26, 0.36, 'flung', 'crouchland'); V.flip = b < 0; yield 0.38; thud(S, P.x, 0.6); }      // and then there is nothing to lean on
    else if (on === 'p') { k.cut(P, 'pommel', 0.12); yield 0.12; H.land(c, S, d); sfx('clang', 0.6, 0.7); k.play(V, 'bentback', 0.3, 0, 1); k.go(V, V.x + b * 30, 0.36, k.eOut); V.skid = 0.3; yield 0.4; }
    else { nobody(c, S); k.play(V, 'lf_bow', 0.6, 0, 3); yield 0.5; }
  });
  // Both of you wait. He knocks on your guard, as on a door. Whoever is behind the door decides
  add('GG', 'knock', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, b = V.x > P.x ? 1 : -1, i, m; k.play(P, 'guard', 0.3, 0, 1); k.play(V, 'guard', 0.3, 0, 1); near(S, 1.2); yield 0.45; sfx('silence', 1, 0.6); k.play(V, 'lf_still', 0.2); V.haste = 1; k.go(V, P.x + b * 42, 0.4, k.eIO); sfx('step', 1.2, 0.5); yield 0.45; m = (P.x + V.x) / 2; near(S, 1.6, m); S.st.top = 'r';
    for (i = 0; i < 3; i++) { k.play(V, 'lf_knock', 0.12); yield 0.08; sfx('stone', 1.7, 0.9); k.spark(P.x + b * 14, -26, 3, b > 0 ? 0 : PI, 1.5, 80, 23, 22); P.hurt = 0.05; yield i === 1 ? 0.3 : 0.1; }
    if (c.won === 'p') { k.play(V, 'lf_peer', 0.4); yield 0.45; near(S, 1.1); k.cut(P, 'spin', 0.08); k.go(P, V.x - b * 30, 0.08, k.eIn); yield 0.08; S.st.top = 'p'; H.land(c, S, d); sfx('door_burst', 1.3, 0.8); k.play(V, 'lf_plank', 0.5, 0, 6); k.go(V, V.x + b * 14, 0.4, k.eOut); yield 0.4; thud(S, V.x + b * 16, 0.9); yield 0.3; k.play(V, 'slam', 0.1, 4, 4); V.flip = b > 0; }      // the door flies open
    else { k.play(P, 'lf_peer', 0.4); k.play(V, 'lf_peer', 0.3); yield 0.6; if (c.won !== 'r') { k.play(P, 'skid', 0.3); k.play(V, 'sway', 0.3, 0, 1); nobody(c, S); yield 0.4; return; } k.play(V, 'lf_flick', 0.3, 0, 0); yield 0.3; k.play(V, 'lf_flick', 0.4, 1, 2); near(S, 1); H.land(c, S, d); star7(S, P.x + b * 5, -32, 14); fly(S, P, -b, 46, 30, 0.42, 'flung', 'tumble'); yield 0.45; thud(S, P.x, 0.7); yield 0.2; }      // you look out; he was waiting for that
  });
  function star7(S, x, y, r) { var t0 = S.st.clock; S.fx.front.push(function (g, ox, fy, t) { var n = M.floor((t - t0) * 24); if (n < 3) star(g, x - ox, fy + y, r * [1, 0.7, 0.4][n], n); }); }
  // Each goes round the other. Now you stand back to back, both looking for him; one step back, and somebody is bumped into
  add('FF', 'backs', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, m = (A.x + L.x) / 2, i, s; near(S, 1.15, m); k.play(A, 'tell_F', 0.16, 0, 3); k.play(L, 'tell_F', 0.16, 0, 3); yield 0.16; k.play(A, 'slide', 0.3); k.play(L, 'flip', 0.32); A.trail = L.trail = 0.3; k.go(A, m + d * 40, 0.3, k.eIO); k.hop(L, m - d * 40, 40, 0.32); sfx('whoosh_f', 0.9); sfx('leap', 1.1); yield 0.36;
    A.y = L.y = 0; A.flip = d < 0; L.flip = d > 0; k.play(A, 'lf_creep'); k.play(L, 'lf_creep'); k.go(A, m + d * 9, 0.95, k.eLin); k.go(L, m - d * 9, 0.95, k.eLin); near(S, 1.5, m); sfx('silence', 1, 0.6); for (i = 0; i < 4; i++) { yield 0.24; sfx('step', 1.5 + (i & 1) * 0.2, 0.35); }
    k.halt(A); k.halt(L); k.shake(1.5); sfx('shove', 1.6, 0.5); A.hurt = L.hurt = 0.08; yield 0.3; s = -d;                              // that was somebody's back
    if (!c.won) { k.play(A, 'leap', 0.2); k.play(L, 'leap', 0.2); k.hop(A, m + d * 34, 12, 0.26); k.hop(L, m - d * 34, 12, 0.26); A.land = L.land = 'land'; if (!c.done) c.fire(); yield 0.32; A.flip = d > 0; L.flip = d < 0; yield 0.1; return; }
    near(S, 1.05); k.cut(A, 'punt', 0.08); k.go(A, A.x + d * 3, 0.06); yield 0.07; H.land(c, S, s); k.halt(A); sfx('shove', 0.7); star7(S, m - d * 4, -18, 12); L.flip = s < 0; k.play(L, 'aerial', 0.3, 0, 2); k.hop(L, L.x + s * 40, 16, 0.3); yield 0.3; L.flip = s > 0; k.play(L, 'slam', 0.2, 1, 3); thud(S, L.x, 0.6); A.flip = s < 0; k.play(A, A === S.V ? 'lf_bow' : 'land', 0.4); yield 0.4;
  });

  // ================================================================ your last blows.
  // STRIKE. The picture of him is cut in two: he straightens up, and only then the upper half slides off the lower. It was paper; behind it he is on his knees
  add('S', 'paper', 'p', 'z', function* (c, A, L, d, S) {
    var k = S.kit, z = { on: 0, s: 0, f: 0 }, m; near(S, 1.1); k.go(L, 90 + d * 6, 0.4, k.eIO); k.play(L, 'lf_bow', 0.9, 0, 2); k.play(A, 'iaidraw', 0.5, 0, 1); yield 0.6; k.play(L, 'lf_bow', 0.2, 3, 3); sfx('silence', 1, 0.8); yield 0.24; m = L.x;
    k.play(A, 'iaidraw', 0.4, 3, 4); A.trail = 0.2; k.go(A, L.x + d * 40, 0.07, k.eLin); yield 0.06; sfx('screen_cut', 0.8); H.land(c, S, d); L.flip = d > 0; L.x = L.px = m; k.play(L, 'lf_still'); k.line(m - d * 90, 24, m + d * 90, -82, 6, 0.4); jump(S, 1.35, m + d * 6); yield 0.75;      // nothing has happened. He sets his scarf straight
    S.fx.front.push(function (g, ox, fy) {
      if (!z.on) return; var x = m - ox, i, h, y0 = fy - 29, sl = 0.59, a = L.hidden, al = L.alpha; function half(up) { g.beginPath(); g.moveTo(x - 90, y0 + d * 90 * sl); g.lineTo(x + 90, y0 - d * 90 * sl); g.lineTo(x + 90, up ? y0 - 240 : y0 + 240); g.lineTo(x - 90, up ? y0 - 240 : y0 + 240); g.closePath(); }
      L.hidden = false; L.alpha = 1; for (i = 0; i < 2; i++) { h = i ? z.s : 0; g.save(); if (i) g.translate(M.round(-d * h * 18), M.round(h * 11)); else g.translate(x, fy); if (!i) { g.rotate(d * z.f * 1.45); g.translate(-x, -fy); } if (i && z.f) { g.translate(x, fy - 20 + z.f * 18); g.rotate(-d * z.f * 1.5); g.translate(-x, -fy + 20); } half(i); g.save(); g.clip(); k.drawActor(g, L, fy, false); g.restore(); if (z.f < 0.98) seg(g, BONE, x - 11, y0 + d * 11 * sl, x + 11, y0 - d * 11 * sl, 1); g.restore(); } L.hidden = a; L.alpha = al;
    });
    z.on = 1; L.hidden = true; sfx('string', 1.4, 0.5); R.Engine.tween(z, 's', 1, 0.5, 'in'); yield 0.5; sfx('curtain', 0.9, 0.8); R.Engine.tween(z, 'f', 1, 0.42, 'in'); yield 0.42; k.shake(3); k.puff(m - 12, -40, true); k.puff(m + 12, 40, true); sfx('land', 1.3, 0.8); yield 0.3;
    z.on = 0; L.hidden = false; loose(S, 1.15); k.hold(0.03); bits(S, m, -14, 26); k.play(L, 'kneel', 0.1); A.flip = d > 0; k.play(A, 'land', 0.3); yield 0.7;
  });
  // STRIKE. He holds out his hand. You take it, and this time it is you who does not let go
  add('S', 'thehandback', 'p', 'z', function* (c, A, L, d, S) {
    var k = S.kit, m, i; k.play(L, 'lf_offer'); k.play(A, 'lf_still', 0.2); k.go(L, A.x + d * 46, 0.4, k.eIO); near(S, 1.3); yield 0.6; k.play(A, 'lf_offer', 0.5, 0, 2); k.go(A, L.x - d * 38, 0.3, k.eIO); yield 0.5; sfx('lock', 0.9); near(S, 1.6); k.play(A, 'lf_shake', 0.3, 0, 1); k.play(L, 'lf_shake', 0.3, 0, 1); yield 0.3; sfx('silence', 1, 0.7); k.play(A, 'lf_offer', 0.1, 2, 2); k.play(L, 'lf_me', 0.3, 0, 0); L.hurt = 0.2; yield 0.45;      // he pulls. It does not come back
    m = (A.x + L.x) / 2; sfx('yank', 0.8); near(S, 1.05); k.play(L, 'undone', 0.3, 0, 1); L.flip = d < 0; k.hop(L, A.x + d * 2, 22, 0.24); L.trail = 0.3; k.play(A, 'tell_S', 0.16, 0, 3); yield 0.17; S.st.top = 'p'; k.cut(A, 'slash2', 0.07); k.go(A, A.x + d * 20, 0.12, k.eIn); yield 0.07; H.land(c, S, -d); k.line(m - d * 60, -6, m + d * 66, -52, 7, 0.34); sfx('deathblow', 1.1, 0.8);
    L.flip = d < 0; fly(S, L, -d, 40, 30, 0.4, 'flung'); yield 0.4; thud(S, L.x, 1); k.play(L, 'slam', 0.3, 1, 4); A.flip = d > 0; k.play(A, 'lf_offer', 0.3, 2, 2); near(S, 1.2); for (i = 0; i < 2; i++) yield 0.35; k.play(L, 'kneel', 0.3); yield 0.5;      // your hand is still held out
  });
  // GUARD. He shoots. Your guard holds, and the very small bullet goes back the way it came
  add('G', 'goesback', 'p', 'z', function* (c, A, L, d, S) {
    var k = S.kit, q = { off: true, out: 3 }, b = { on: 0, x: 0 }, p, i; near(S, 1.25); hand(S, L, q); k.play(A, 'guard', 0.3, 0, 1); k.play(L, 'lf_offer'); k.go(L, A.x + d * 74, 0.3, k.eIO); yield 0.6; q.off = false; sfx('tick', 1.9, 0.9); yield 0.4; p = pt(L, 16); k.play(L, 'lf_gun', 0.8, 1, 3); q.up = true; crack(S, null, p.x - d * 10, p.y - 1, A.x + d * 17, -26);
    H.clang(S, A.x + d * 16, -26, 0.9); k.go(A, A.x - d * 8, 0.2, k.eOut); A.skid = 0.2; yield 0.08; smoke(S, L); b.y = -26; b.x = A.x + d * 18; b.on = 1; S.fx.front.push(function (g, ox, fy) { if (!b.on) return; H.rect(g, INK, b.x - ox - 3, fy + b.y - 3, 7, 6); H.rect(g, BONE, b.x - ox - 2, fy + b.y - 2, 5, 4); H.rect(g, DUN, b.x - ox - d * 14, fy + b.y, 11, 1); });
    sfx('bell', 2, 0.7); near(S, 1.5); R.Engine.tween(b, 'x', L.x - d * 13, 1.05, 'lin'); k.play(L, 'lf_me', 0.9, 0, 1); for (i = 0; i < 4; i++) { yield 0.25; if (i > 1) k.play(L, 'lf_still', 0.2); }      // slowly. There is time to see it come
    b.on = 0; near(S, 1.05); S.st.top = 'p'; H.land(c, S, d); sfx('deathblow', 1.2, 0.8); star7(S, L.x - d * 4, -34, 24); q.off = true; L.flip = d > 0; fly(S, L, d, 34, 26, 0.38, 'flung'); yield 0.38; thud(S, L.x, 1); k.play(L, 'slam', 0.3, 1, 4); yield 0.7; k.play(L, 'kneel', 0.3); k.play(A, 'land', 0.4); yield 0.5;
  });
  // GUARD. You catch his blow and bow to him, lower than he ever did; and your hilt comes up under the mask
  add('G', 'lowerbow', 'p', 'z', function* (c, A, L, d, S) {
    var k = S.kit, i; near(S, 1.2); k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'tell_S', 0.24, 0, 3); yield 0.24; k.cut(L, 'strike', 0.08); k.go(L, A.x + d * 40, 0.08, k.eIn); yield 0.08; H.clang(S, A.x + d * 18, -28, 1.1); k.go(A, A.x - d * 6, 0.2, k.eOut); yield 0.25; k.play(L, 'stand', 0.2); sfx('silence', 1, 0.7);
    k.play(A, 'lf_ybow', 0.5, 0, 1); yield 0.42; k.play(L, 'lf_bow', 0.6, 0, 2); k.go(L, A.x + d * 37, 0.3, k.eIO); near(S, 1.6); yield 0.62; S.st.top = 'p'; k.cut(A, 'lf_ybow', 0.01); A.t = 500; A.rate = 1; A.pre = 0; yield 0.03; H.land(c, S, d); k.ring(L.x - d * 6, -34, 34, 1, 0.22, 23, 4); star7(S, L.x - d * 6, -34, 24); sfx('clang', 0.5); sfx('deathblow', 1, 0.8); k.go(A, A.x + d * 6, 0.05);
    near(S, 1); L.flip = d > 0; k.play(L, 'undone', 0.7, 0, 3); L.airborne = true; k.lift(L, -104, 0.5, k.eOut); k.go(L, L.x + d * 20, 1, k.eLin); L.trail = 0.5; yield 0.52; for (i = 0; i < 2; i++) yield 0.09; k.play(L, 'slam', 0.2, 0, 0); k.lift(L, 0, 0.26, k.eIn); yield 0.26; L.y = 0; L.airborne = false; k.play(L, 'slam', 0.4, 1, 4); thud(S, L.x, 1.3); k.play(A, 'stand', 0.3); yield 0.7; k.play(L, 'kneel', 0.3); yield 0.5;      // up out of the picture, and back
  });
  // FEINT. You turn your back, you walk away, and without looking you throw your sword over your shoulder. It comes back to your hand
  add('F', 'overshoulder', 'p', 'z', function* (c, A, L, d, S) {
    var k = S.kit, q = { on: 0, x: 0, y: 0, a: 0 }, x0, i, u; k.play(L, 'guard', 0.3, 0, 1); near(S, 1.1); yield 0.2; A.flip = d > 0; k.play(A, 'walk'); A.haste = 0.8; k.go(A, H.cl(A.x - d * 14, 34, 146), 0.75, k.eLin); for (i = 0; i < 3; i++) { sfx('step', 1.1, 0.5); yield 0.25; } k.play(L, 'lf_peer', 0.4); yield 0.35;      // he lowers it. You are leaving?
    S.fx.front.push(function (g, ox, fy) { if (q.on) sword(g, q.x - ox, fy + q.y, q.a, 22); }); k.play(A, 'lf_backstand', 0.2); yield 0.12; q.on = 1; x0 = A.x + d * 8; sfx('swing', 1.3); for (i = 0; i <= 6; i++) { u = i / 6; q.x = x0 + (L.x - d * 10 - x0) * u; q.y = -34 - M.sin(u * PI) * 14; q.a = i * 1.9 * d; yield 0.03; }
    H.land(c, S, d); S.st.top = 'r'; star7(S, L.x - d * 4, -36, 26); sfx('clang', 0.8); sfx('deathblow', 1.1, 0.7); L.flip = d > 0; k.play(L, 'bentback', 0.2, 0, 1); k.go(L, L.x + d * 10, 0.3, k.eOut); x0 = q.x; u = 0; near(S, 1, (A.x + L.x) / 2 + d * 14); k.play(A, 'lf_still', 0.2); i = A.x + d * 4;
    while (u < 1) { u += 0.028; q.x = x0 + (i - x0) * u; q.y = -36 - M.sin(u * PI) * 74 + 18 * u; q.a -= d * 0.42; if (u > 0.42 && L.clip !== 'lf_plank') { k.play(L, 'lf_plank'); } yield 0.022; } q.on = 0; k.play(A, 'stand', 0.2); sfx('lock', 1.2, 0.8); k.spark(A.x + d * 4, -16, 5, -PI / 2, 2, 100, 23, 22); yield 0.12; thud(S, L.x + d * 18, 1);      // caught, without a look. Then he falls
    yield 0.55; A.flip = d > 0; k.play(L, 'kneel', 0.3); yield 0.5; A.flip = d < 0; k.play(A, 'stand', 0.2); yield 0.2;
  });
  // FEINT. He shakes the hand of what you left standing there. A finger taps his shoulder
  add('F', 'thetap', 'p', 'z', function* (c, A, L, d, S) {
    var k = S.kit, x0 = A.x, z = { on: 0 }, i; near(S, 1.2); k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'lf_offer', 0.5, 0, 2); k.go(A, L.x - d * 48, 0.3, k.eIO); yield 0.55; x0 = A.x; k.hole(A, INK, 2.3); k.hold(0.02); A.hidden = true; sfx('whoosh_f', 1.6, 0.5); k.play(L, 'lf_offer'); yield 0.45; k.go(L, x0 + d * 39, 0.2, k.eIO); yield 0.25;
    A.hidden = false; A.x = A.px = H.cl(L.x + d * 31, 16, 164); A.flip = d > 0; k.play(A, 'lf_still'); k.play(L, 'lf_shake'); sfx('tick', 0.6); near(S, 1.45); yield 0.5; for (i = 0; i < 2; i++) { k.play(A, 'lf_tap', 0.3); yield 0.17; sfx('stone', 1.8, 0.7); L.hurt = 0.04; yield 0.2; } k.play(L, 'lf_me', 0.3, 0, 0); sfx('silence', 1, 0.6); yield 0.3;
    L.flip = d < 0; k.play(L, 'lf_still', 0.1); yield 0.22; k.cut(A, 'uppercut', 0.1); k.go(A, L.x + d * 22, 0.1, k.eIn); yield 0.1; S.st.top = 'p'; near(S, 1); H.land(c, S, -d); L.flip = d < 0; k.ring(L.x, -36, 40, 1, 0.22, 23, 4); star7(S, L.x + d * 6, -40, 24); sfx('deathblow', 0.9, 0.8); fly(S, L, -d, 44, 58, 0.6, 'flung'); yield 0.6; k.play(L, 'slam', 0.3, 1, 4); thud(S, L.x, 1.1); k.play(A, 'land', 0.4); yield 0.7; k.play(L, 'kneel', 0.3); yield 0.5;
  });

  // ================================================================ four blows that are only his
  // STRIKE. He takes your hand, shakes it, and does not let go: you go up with it and down with it, on this side and on that. Then he bows
  add('S', 'pleasedtomeetyou', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, i, s = 1, x0; k.play(A, 'lf_still', 0.2); k.play(L, 'dash', 0.1); k.go(L, A.x + d * 58, 0.2, k.eIO); near(S, 1.25); yield 0.2; k.cut(L, 'thrust', 0.16); k.go(L, A.x + d * 36, 0.16, k.eIn); yield 0.12; k.play(A, 'lf_offer', 0.05, 1, 1); yield 0.04; sfx('lock', 0.9); k.hold(0.05); k.play(L, 'lf_shake'); k.play(A, 'lf_shake'); near(S, 1.5); x0 = A.x;
    for (i = 0; i < 4; i++) { sfx('tick', 0.6 + i * 0.12, 0.7); L.y = -(i & 1) * 2 * i; L.airborne = i > 1; yield [0.2, 0.17, 0.13, 0.1][i]; } near(S, 1);
    for (i = 0; i < 3; i++) { A.flip = s * d < 0; k.play(A, 'lf_fling', 0.1, 0, 0); L.sink = false; k.halt(L); L.airborne = true; L.flip = s * d > 0; k.play(L, 'undone', 0.2, 0, 2); L.trail = 0.3; k.go(L, x0 + d * s * 10, 0.13, k.eOut); k.lift(L, -62 - i * 8, 0.13, k.eOut); sfx('whoosh_s', 1 + i * 0.15, 0.8); yield 0.14; s = -s; A.flip = s * d < 0; k.play(A, 'lf_fling', 0.1, 1, 1); L.flip = s * d < 0; k.play(L, 'slam', 0.2, 0, 0); k.go(L, x0 + d * s * 40, 0.1, k.eIn); k.lift(L, 0, 0.1, k.eIn); yield 0.1; L.y = 0; L.airborne = false; k.play(L, 'slam', 0.1, 1, 1); if (i === 2) break; thud(S, L.x, 0.5 + i * 0.3); L.hurt = 0.08; k.hold(0.05); sfx('hit', 0.9 - i * 0.1, 0.8); yield 0.08; }
    H.land(c, S, s * d); L.flip = s * d > 0; k.play(L, 'slam', 0.24, 1, 3); thud(S, L.x, 1.3); k.go(L, L.x + s * d * 16, 0.3, k.eOut); yield 0.3; near(S, 1.15); k.play(A, 'lf_bow', 0.8); yield 0.7;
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
    var k = S.kit, q = { on: 0, a: 0, f: 0 }, i, x0; k.play(A, 'lf_still', 0.2); near(S, 1.25); k.play(L, 'tell_S', 0.18, 0, 3); yield 0.18; k.cut(L, 'strike', 0.09); k.go(L, A.x + d * 36, 0.09, k.eIn); k.cut(A, 'catch', 0.08); yield 0.09; H.clang(S, A.x + d * 18, -34, 0.6);
    S.fx.front.push(function (g, ox, fy) { if (q.on !== 1) return; var a = pt(A, 11), b = pt(A, 16), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; sword(g, x + d * q.f - ox, fy + y - 1, q.a, 26); if (q.w > 0) H.rect(g, BONE, x + d * (6 + 12 * q.w) - ox, fy + y - 4, 4, 3); }); q.on = 1; q.a = -PI / 2; k.play(A, 'lf_present', 0.1, 0, 0); k.play(L, 'lf_offer', 0.2, 1, 1); sfx('yank', 1.4, 0.8); near(S, 1.6); yield 0.3;
    q.w = 0.01; R.Engine.tween(q, 'w', 1, 0.24); sfx('sheathe', 1.8, 0.4); yield 0.28; q.w = 0; k.play(L, 'lf_offer', 0.3, 2, 2); R.Engine.tween(q, 'a', d > 0 ? 0 : -PI, 0.24, 'io'); k.play(A, 'lf_present', 0.34, 1, 1); sfx('silence', 1, 0.6); yield 0.42;      // there you are
    near(S, 1.05); k.play(A, 'lf_present', 0.6, 2, 3); k.go(A, L.x - d * 34, 0.05, k.eIn); yield 0.04; H.land(c, S, d); q.f = 6; sfx('cut_big', 0.9); k.play(L, 'gutted', 0.3, 0, 1); x0 = L.x; L.flip = d > 0; yield 0.12; q.on = 0; S.fx.front.push(function (g, ox, fy) { if (q.on === 2) sword(g, L.x + d * 3 - ox, fy + L.y - 16, q.a, 14); }); q.on = 2;      // you go back with it, holding on to it
    k.go(L, H.cl(x0 + d * 52, 14, 166), 0.5, k.eOut); L.skid = 0.5; for (i = 0; i < 6; i++) { k.puff(L.x + d * 6, d * 50, i % 2 === 0); sfx('step', 0.7 + i * 0.05, 0.4); yield 0.08; } k.play(A, 'lf_still', 0.2); q.on = 0; k.play(L, 'kneel', 0.2); yield 0.35;
  });
  // FEINT. He puts his sword away and applauds your guard. You let it sink; he is still clapping, and your head is between his hands
  add('F', 'applause', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, i; k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'lf_clap'); near(S, 1.2); for (i = 0; i < 6; i++) { yield 0.1; sfx('stone', 2 + (i & 1) * 0.1, 0.5 + i * 0.05); k.spark(A.x + d * 17, -39, 2, -PI / 2, 3, 60, 23, 22); if (i === 1) k.go(A, L.x - d * 36, 0.8, k.eLin); if (i === 3) k.play(L, 'lf_peer', 0.4); yield 0.08; }
    near(S, 1.6); k.play(A, 'lf_clasp', 0.26, 0, 0); k.go(A, L.x - d * 27, 0.26, k.eIO); k.play(L, 'lf_still', 0.2); sfx('silence', 1, 0.7); yield 0.32; k.play(A, 'lf_clasp', 0.5, 1, 2); yield 0.03; k.halt(A); H.land(c, S, d); k.go(L, A.x + d * 26, 0.02); sfx('stone', 0.6); sfx('bell', 1.6, 0.8); star7(S, L.x + d, -31, 26); k.ring(L.x, -31, 46, 1, 0.3, INK, 3); L.flip = d > 0; k.play(L, 'lf_still'); L.hurt = 0.3; yield 0.45;
    k.play(A, 'lf_clasp', 0.3, 3, 3); k.go(A, A.x - d * 9, 0.3, k.eIO); k.play(L, 'lf_dizzy'); near(S, 1.35); sfx('bell', 1.9, 0.4); yield 0.62; k.play(A, 'lf_flick', 0.24, 0, 0); yield 0.26; k.play(A, 'lf_flick', 0.4, 1, 2); sfx('tick', 1.8); L.white = 20; yield 0.05; k.play(L, 'lf_plank', 0.7, 0, 6); yield 0.42; thud(S, L.x + d * 12, 0.9); yield 0.35;      // one finger is enough
    k.play(L, 'slam', 0.1, 4, 4); L.flip = d > 0; k.play(A, 'draw7', 0.3); yield 0.25;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
