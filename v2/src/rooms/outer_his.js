// SHOW ME MY RIVAL 2.0 - the outer gate: how he bars the way, the blows he wins, and how you lose. The gate and its options: outer_place.js
// A = him, L = you, d the way from him to you. This is the first fight anybody sees: the first move of each kind shows what that kind IS, the second (flag h) shows what it can become.
//   S  oldcut, rake      G  asthegate, onthebars      F  highlow, nobody
(function (R) {
  'use strict';
  if (!R.Fort) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, B = null, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q = R.Pal.R7, INK = Q.night[0], ST = Q.steel, BN = Q.bone, WD = Q.wood, EM = Q.ember, ID = 'outer';
  var S, k, st, cam, o, sfx = H.sfx;
  function lend(s) { S = s; B = R.OuterKit; k = s.kit; st = s.st; cam = st.cam; o = s.o; }      // B: the gate; its file is read after this one
  function near(z, x) { H.near(S, z, x); }
  function jump(z, x) { H.jump(S, z, x); }
  function loose(z) { H.loose(S, z); }

  // ================================================================ bodies of this file (units and letters: show/art/poses7.js). l: 0 = the sword is not in the hand
  function mix(a, b) { var r = {}, i; for (i in a) r[i] = a[i]; for (i in b) r[i] = b[i]; return r; }
  function bare(L) { return L.map(function (p) { return mix(p, { l: 0 }); }); }
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // the big cut that stops over your head, and what the arm does while it waits
  clip('oh_stop', [90, 500, 500], { contact: 0, fast: 0.02 }, [
    { h: [2, 13], n: [4.4, 24], b: 0.2, f: [11, 0], g: [-10, 0], a: [10, 34], s: 14, o: [-3, 23], r: -6 },
    { h: [2, 13], n: [4, 24.2], b: 0.2, f: [11, 0], g: [-10, 0], a: [9.6, 34.4], s: 18, o: [-3, 23], r: -2 },
    { h: [2, 12.8], n: [4, 24], b: 0.2, f: [11, 0], g: [-10, 0], a: [9.6, 34], s: 16, o: [-3, 23], r: -2 }]);
  // the sword as high as it goes, in both hands
  clip('oh_high', [160, 140, 500, 500], { contact: 2, fast: 0.05, snap: [0, 0.3, 0, 0] }, [
    { h: [-1, 15], n: [0, 26.4], f: [6, 0], g: [-6, 0], a: [10, 25], s: 60, o: [9, 23], of: 1, r: -4 }, { h: [-1, 14], n: [-1, 25.6], b: 0.6, f: [8, 0], g: [-7, 0], a: [7, 35], s: 104, o: [7, 33], of: 1, r: 0 },
    { h: [-0.6, 16], n: [-1, 28], b: 0.8, f: [8, 0], g: [-7, 0], a: [3.6, 41], s: 93, o: [3, 38.6], of: 1, r: 4 }, { h: [-0.6, 16.2], n: [-1, 28.3], b: 0.8, f: [8, 0], g: [-7, 0], a: [3.4, 41.6], s: 95, o: [2.8, 39], of: 1, r: 2 }]);
  // he runs with his point on the bars, high and ahead of him
  clip('oh_rake', [55, 45, 55, 55, 45, 55], { loop: true, fast: 0.05, go: [300, 0] }, V7.sprint.map(function (p, i) { return mix(p, { a: [17, 36 + (i % 3) * 0.6], s: 72, o: [-6, 15], fg: 1, r: 8 }); }));
  // the blade held out: here nobody goes. And the greeting, upright before the mask
  clip('oh_bar', [120, 700, 700], { loop: true, loopFrom: 1, fast: 0.07, snap: [0.4, 0, 0] }, [
    { h: [0, 15.4], n: [0.6, 27], f: [6, 0], g: [-6, 0], a: [16, 27], s: 24, o: [-5, 14], r: 0 }, { h: [0, 15.8], n: [0.8, 27.4], f: [7, 0], g: [-6, 0], a: [18.6, 25], s: -2, o: [-5, 14], r: -4 }, { h: [0, 15.7], n: [0.8, 27.2], f: [7, 0], g: [-6, 0], a: [18.6, 24.8], s: -1, o: [-5, 14], r: -4 }]);
  clip('oh_knock', [90, 90, 90, 200], { fast: 0.03 }, [
    { h: [2, 13], n: [5, 24], b: -0.4, f: [11, 0], g: [-9, 0], a: [19, 30], s: 22, o: [-6, 18], r: -4 }, { h: [1, 14.4], n: [2.4, 25.8], b: 0.2, f: [9, 0], g: [-9, 0], a: [14, 38], s: 64, o: [-6, 18], r: 2 },
    { h: [-1, 15], n: [-1.4, 26.6], b: 0.6, f: [8, 0], g: [-8, 0], a: [4, 41], s: 104, o: [4, 20], r: 6 }, { h: [-1, 14.4], n: [-2, 26], b: 0.8, f: [8, 0], g: [-8, 0], a: [-7, 37], s: 150, o: [9, 22], r: 8 }]);
  clip('oh_greet', [200, 600, 260], { fast: 0.1 }, [
    { h: [0, 16], n: [0, 27.8], f: [4, 0], g: [-4, 0], a: [12, 22], s: 60, o: [-4, 13] }, { h: [0, 16.2], n: [0, 28], f: [3.6, 0], g: [-3, 0], a: [8.6, 24], s: 90, o: [-4, 13], r: -10 }, { h: [0, 16], n: [0, 27.8], f: [4, 0], g: [-4, 0], a: [14, 16], s: -40, o: [-4, 13], r: 0 }]);
  clip('oh_turn', [260, 160, 160, 200], { fast: 0.09 }, V7.turnaway.slice(0, 4).reverse());
  // without his sword
  clip('oh_let', [80, 300], { contact: 0, fast: 0.03 }, [{ h: [-1, 13], n: [2, 24], b: -0.4, f: [9, 4], g: [-7, 6], a: [18, 22], l: 0, o: [9, 30], of: 1, fg: 1, r: -14 }, { h: [-1, 12], n: [1, 23], b: 0.2, f: [8, 3], g: [-8, 6], a: [10, 34], l: 0, o: [-8, 33], fg: 1, r: -10 }]);
  clip('oh_down', [70, 90, 110, 300, 220], { contact: 1, snap: [0, 0.4, 0, 0.6, 0], fast: 0.04 }, bare(V7.crouchland));
  clip('oh_boot', [70, 80, 150, 160], { contact: 2, snap: [0, 0.5, 0.6, 0], fast: 0.03 }, bare(V7.bigboot));
  clip('oh_want', [180, 600], { loop: true, loopFrom: 1, fast: 0.07 }, bare([{ h: [0, 16], n: [0, 27.8], f: [5, 0], g: [-4.4, 0], a: [12, 31], o: [-4, 13], r: -6 }, { h: [0, 16.2], n: [0, 28], f: [5, 0], g: [-4.4, 0], a: [11, 40], o: [-4, 13], r: -6 }]));
  // how you lose: his point under your sword, the flick, and the hilt held out to you
  clip('oh_under', [260, 80, 260], { contact: 1, fast: 0.05, snap: [0.3, 0.2, 0] }, [
    { h: [1, 14], n: [4, 25], b: -0.4, f: [8, 0], g: [-8, 0], a: [13, 15], s: -36, o: [-5, 15], r: -20 }, { h: [0, 15.6], n: [0, 27], b: 0.4, f: [7, 0], g: [-7, 0], a: [15, 26], s: 48, o: [4, 22], of: 1, fg: 1, r: 6 }, { h: [0, 15.8], n: [0, 27.4], b: 0.2, f: [6, 0], g: [-6, 0], a: [3, 17], s: 205, o: [14, 27], of: 1, fg: 1, r: 10 }]);
  clip('oh_give', [220, 700, 700], { loop: true, loopFrom: 1, fast: 0.1 }, [
    { h: [0, 15.8], n: [0.6, 27.4], f: [6, 0], g: [-6, 0], a: [-4, 15], s: 212, o: [13, 26], of: 1, fg: 1, r: 0 }, { h: [0, 14], n: [4, 24.6], b: -0.8, f: [8, 0], g: [-7, 0], a: [-7, 14], s: 208, o: [17, 17], of: 1, fg: 1, r: -18 }, { h: [0, 13.9], n: [4, 24.4], b: -0.8, f: [8, 0], g: [-7, 0], a: [-7, 14], s: 208, o: [17, 17], of: 1, fg: 1, r: -18 }]);
  clip('oh_empty', [200, 500, 500], { loop: true, loopFrom: 1, fast: 0.08 }, null, [
    { h: [-3, 5], n: [3, 12.6], b: -2, f: [5, 0], g: [-11, 0], a: [10, 1.4], l: 0, o: [4, 5], of: 1, r: -24 }, { h: [-3, 4.6], n: [2.6, 12.2], b: -2, f: [5, 0], g: [-11, 0], a: [10, 1.2], l: 0, o: [4, 5], of: 1, r: -30 }, { h: [-3, 4.8], n: [2.6, 12.7], b: -2, f: [5, 0], g: [-11, 0], a: [10, 1.2], l: 0, o: [4, 5], of: 1, r: -26 }]);
  clip('oh_look', [160, 500, 500], { loop: true, loopFrom: 1, fast: 0.07 }, null, [
    { h: [-3, 5], n: [0, 14], b: -0.6, f: [5, 0], g: [-11, 0], a: [7, 4], l: 0, o: [2, 5], of: 1, r: 4 }, { h: [-3, 5], n: [-2, 14.6], b: 0.6, f: [5, 0], g: [-11, 0], a: [-8, 2], l: 0, o: [3, 5], of: 1, r: 18 }, { h: [-3, 5], n: [-2, 14.4], b: 0.6, f: [5, 0], g: [-11, 0], a: [-8, 2], l: 0, o: [3, 5], of: 1, r: 16 }]);
  clip('oh_reach', [300, 700], { loop: true, loopFrom: 1, fast: 0.09 }, null, [
    { h: [-2, 5.4], n: [1, 14.6], b: -0.4, f: [6, 0], g: [-10, 0], a: [8, 10], l: 0, o: [2, 6], of: 1, r: 8 }, { h: [-1, 6.4], n: [3, 15.6], b: -0.4, f: [6, 0], g: [-10, 0], a: [13.6, 17], l: 0, o: [4, 6], of: 1, r: 10 }]);

  clip('oh_took', [120, 300, 260], { fast: 0.07 }, null, [
    { h: [-1, 6.4], n: [3, 15.6], b: -0.4, f: [6, 0], g: [-10, 0], a: [13.6, 17], s: 20, o: [4, 6], of: 1, r: 8 }, { h: [-1, 7], n: [1, 16.6], b: 0.2, f: [6, 0], g: [-10, 0], a: [9, 16], s: 84, o: [9, 13], of: 1, r: 10 }, { h: [0, 9], n: [2, 18], b: -0.2, f: [6, 0], g: [-7, 0], a: [9, 13], s: 40, o: [4, 12], of: 1, r: 4 }]);

  // ================================================================ drawn by hand
  function dot(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, w, h); }
  // a sword by itself: x, y its grip, a where the point is (0 right, PI / 2 up), n the length of its blade
  function sword(g, x, y, a, n) {
    var c = M.cos(a), s = -M.sin(a), i, w;
    for (i = -7; i <= n + 1; i += 0.5) { w = i < 0 ? 3 : i > n - 4 ? 2 : 3.5; dot(g, INK, x + c * i - w / 2, y + s * i - w / 2, w, w); }
    for (i = -4.5; i <= 4.5; i += 0.5) dot(g, INK, x + c * 1.6 + s * i - 1.5, y + s * 1.6 - c * i - 1.5, 3, 3);
    for (i = -6; i <= n; i += 0.5) { w = i > n - 5 ? 1 : 1.5; dot(g, i < 0 ? WD[2] : i % 9 > 7 ? ST[3] : ST[5], x + c * i - w / 2, y + s * i - w / 2, w, w); }
    for (i = -3.5; i <= 3.5; i += 0.5) dot(g, ST[3], x + c * 1.6 + s * i - 0.5, y + s * 1.6 - c * i - 0.5, 1.5, 1.5);
  }
  // steel on iron: a torn star, ink round bone, so that it is seen before the light
  function star(g, x, y, r) { var i, j, n, u, h = R.Grit.h; for (j = 0; j < 2; j++) for (i = 0; i < 7; i++) { n = r * (0.5 + 0.8 * h(i, R.Grit.beat(), 5)); u = i * 0.9 + 0.3; for (var q = 0; q < n; q += 0.5) { var w = (j ? 2 : 4) * (1 - q / n) + 0.5; dot(g, j ? BN[5] : INK, x + M.cos(u) * q - w / 2, y + M.sin(u) * q - w / 2, w, w); } } }
  // one that is in the air (or lies). fly() lets it go on a curve; it is stepped by the clock of the world
  function Blade(n) { return { on: false, x: 0, y: 0, a: 0, n: n, vx: 0, vy: 0, va: 0, g: 0, step: function (dt) { this.vy += this.g * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.a += this.va * dt; }, draw: function () { var q = this; return function (g, ox, fy) { if (q.on) sword(g, q.x - ox, fy + q.y, q.a, q.n); }; } }; }
  // to x, y and the angle a in sec, h how hard it falls
  function send(q, x, y, a, sec, h) { q.on = true; q.g = h; q.vx = (x - q.x) / sec; q.vy = (y - q.y - h * sec * sec / 2) / sec; q.va = (a - q.a) / sec; }
  function lay(q, x, y, a) { q.on = true; q.x = x; q.y = y; q.a = a; q.vx = q.vy = q.va = q.g = 0; }

  function tip(a) { var h = a.rig7 && a.rig7.hist, f = a.flip ? -1 : 1, u; if (!h) return [a.x, a.y - 60]; u = h[2] * PI / 180; return [a.x + f * (h[0] + M.cos(u) * 34), a.y - h[1] - M.sin(u) * 34]; }

  // ================================================================ shared words
  function rattle(v, p) { o.shake = v; R.Engine.tween(o, 'shake', 0, 0.35 + 0.35 * v); sfx('clang', p || 0.5, 0.25 + 0.4 * v); }
  function off(a) { k.halt(a); a.land = ''; a.airborne = false; a.skid = 0; if (a.y > -1) a.y = 0; }
  function crash(a, v) { a.airborne = false; a.y = 0; a.land = ''; k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(a.x - 7, -70, true); k.puff(a.x + 7, 70, true); k.hit.dust(a.x, 0, 0.5 + 0.6 * v); if (v > 0.7) k.hit.slabs(a.x, 1, v); sfx('land', 0.95 - 0.4 * v); }
  function rest(A, d) { A.flip = d < 0; k.play(A, 'idle', 0.24); }

  // ================================================================ S: his Strike beats your Feint
  // What a Strike is: the sword goes up as high as it goes, he lets you play, and then there is one cut, from the top of the gate to the floor.
  F.add(ID, 'S', 'oldcut', 'r', '', function* (c, A, L, d, s) {
    lend(s); var x = L.x, y; near(1.2);
    k.play(A, 'oh_high', 0.36, 0, 2); k.go(A, A.x + d * 10, 0.32, k.eIO); sfx('draw', 0.7, 0.8); k.play(L, 'tell_F', 0.2, 0, 2); k.go(L, x + d * 6, 0.18, k.eIO); yield 0.2;
    k.play(L, 'dash', 0.1); L.trail = 0.1; k.go(L, x - d * 8, 0.13, k.eIO); sfx('whoosh_f', 1.3, 0.4); yield 0.16; k.play(A, 'oh_high', 0.6, 2, 3); k.play(L, 'feint', 0.3, 0, 2); k.go(L, x, 0.15, k.eIO); sfx('whoosh_f', 1.5, 0.4); yield 0.14; sfx('silence', 1, 0.6); yield 0.12;      // he lets you play
    k.cut(A, 'strike', 0.09); A.t = A.pre * 0.45; A.rate = A.pre * 0.55 / 90; k.go(A, L.x - d * 41, 0.09, k.eIn); sfx('whoosh_s', 0.6); yield 0.09;
    y = L.x - d * 2; k.line(y - d * 16, -108, y + d * 4, -2, 9, 0.24, INK, BN[5]); H.land(c, S, d); sfx('cut_big', 0.75); sfx('stone', 0.6, 0.8); k.scar(y - 20, 40, d); k.spark(y, -3, 16, -PI / 2, 1.5, 280, 23, 21); k.ring(y, 0, 46, 0.22, 0.3, 23, 4); k.shake(5); k.kick(0, 7); rattle(0.5, 0.42);
    k.play(L, 'gutted', 0.14, 0, 1); L.trail = 0.15; k.go(L, x + d * 26, 0.24, k.eOut); L.skid = 0.24; yield 0.22; k.play(L, 'sinking', 0.2); near(1); yield 0.22; k.play(L, 'kneel', 0.2, 1, 2); yield 0.16;
    k.play(A, 'land', 0.2); k.spark(A.x + d * 30, -1, 5, -PI / 2, 1.6, 120, 23, 21); sfx('clank', 1.2, 0.5); yield 0.12; rest(A, d); k.play(L, 'rise', 0.26); yield 0.26;
  });

  // He runs along the closed gate with his point on its bars. You hear the Strike come, bar by bar, faster and faster; at the last bar it is there.
  F.add(ID, 'S', 'rake', 'r', 'h', function* (c, A, L, d, s) {
    lend(s); var x = L.x, a = A.x, bar = null, n = 0, to, hitAt = null; loose(1); S.fx.front.push(function (g, ox, fy) { if (hitAt && st.clock - hitAt.t < 0.09) star(g, hitAt.x - ox, fy - 84, 9); });
    k.play(A, 'dash', 0.1); A.flip = d < 0; k.go(A, a - d * 26, 0.2, k.eIO); sfx('step', 0.8); k.play(L, 'tell_F', 0.2, 0, 2); k.go(L, x + d * 6, 0.2, k.eIO); yield 0.2; k.play(A, 'tell_S', 0.12, 1, 3); yield 0.12;
    S.fx.hook = function () { if (n < 0) return; var t = A.x + d * 34, b = M.floor((t - B.X) / 15); if (b === bar) return; bar = b; if (M.abs(t - B.X) > B.HW + 4) return; n++; hitAt = { x: t, t: st.clock }; sfx('clang', 0.8 + n * 0.09, 0.5); sfx('tick', 0.7 + n * 0.08, 0.6); o.shake = 1 + n * 0.12; k.spark(t, -84, 9, d > 0 ? PI + 0.4 : -0.4, 1.6, 230, EM[2], EM[3]); k.spark(t, -84, 5, PI / 2, 1.4, 160, INK, EM[3]); };
    to = x - d * 56; k.play(A, 'oh_rake'); A.trail = 0.5; k.puff(A.x, -d * 70, true); k.go(A, to, M.max(0.34, M.abs(to - A.x) / 190), k.eIn); sfx('dash', 0.8); k.play(L, 'dash', 0.1); k.go(L, x - d * 7, 0.16, k.eIO); yield A.md * 0.5; k.play(L, 'feint', 0.3, 0, 2); k.go(L, x + d * 4, 0.16, k.eIO); yield A.md * 0.5;
    n = -1; k.cut(A, 'spincut', 0.15); A.trail = 0.3; k.hop(A, L.x - d * 43, 15, 0.26); sfx('leap', 0.7); near(1.15); yield 0.15;
    k.line(L.x - d * 52, -30, L.x + d * 40, -26, 7, 0.2, INK, BN[5]); H.land(c, S, d); sfx('cut_big', 0.9); rattle(1, 0.55); k.ring(L.x, -24, 40, 1, 0.22, 23, 4); near(1); L.flip = d > 0; k.play(L, 'flung'); L.trail = 0.4; k.hop(L, x + d * 38, 34, 0.42); yield 0.12; A.y = 0; off(A); k.play(A, 'crouchland', 0.4, 1, 3); k.puff(A.x, d * 50, true); yield 0.3;
    crash(L, 0.6); k.play(L, 'tumble', 0.3, 1, 3); k.go(L, x + d * 47, 0.26, k.eOut); yield 0.24; k.play(A, 'rise', 0.24); yield 0.06; k.play(L, 'rise', 0.26); yield 0.2; rest(A, d); yield 0.06;
  });

  // ================================================================ G: his Guard beats your Strike
  // What a Guard is: your blade meets one that stands there like the gate. It does not go on. Then it comes back at you, with his weight behind it.
  F.add(ID, 'G', 'asthegate', 'r', '', function* (c, A, L, d, s) {
    lend(s); var x = L.x, m, i; near(1.2);
    k.play(A, 'tell_G', 0.26, 0, 3); sfx('guard_up', 0.7); k.play(L, 'tell_S', 0.24, 0, 3); k.go(L, x + d * 8, 0.24, k.eIO); yield 0.26; k.cut(L, 'strike', 0.15); L.trail = 0.18; k.go(L, A.x + d * 43, 0.15, k.eIn); sfx('whoosh_s', 1.2, 0.7); yield 0.15;
    m = (A.x + L.x) / 2; k.play(A, 'lock', 0.3); k.play(L, 'lock', 0.3); H.clang(S, m, -30, 1); sfx('big_bell', 1.3, 0.5); sfx('clash', 0.6); rattle(0.8, 0.5); jump(1.55, m); yield 0.07;      // it stops. All of it stops
    for (i = 0; i < 3; i++) { k.go(L, L.x - d * (i < 2 ? 2 : 1), 0.06); k.puff(L.x + d * 8, d * 40, false); k.spark(m, -30, 4, -PI / 2, 4, 130, 23, 21); sfx('clash_s', 1.1 + i * 0.12, 0.35); yield 0.08; }
    k.play(A, 'parry', 0.16, 0, 2); k.go(A, A.x + d * 9, 0.12, k.eOut); sfx('shove', 0.8); sfx('parry', 0.7); k.line(m - d * 4, -32, L.x + d * 30, -44, 5, 0.16, INK, BN[5]); k.spark(m, -32, 14, d > 0 ? -0.6 : PI + 0.6, 1, 300, 23, 21); k.play(L, 'stagger', 0.3, 0, 1); k.go(L, L.x + d * 15, 0.16, k.eOut); loose(1.3); yield 0.17;      // and now it is his
    k.cut(A, 'slash2', 0.11); A.trail = 0.14; k.go(A, L.x - d * 40, 0.11, k.eIn); yield 0.11; k.arc(A, 1, 34, 1); H.land(c, S, d); k.ring(L.x, -24, 34, 1, 0.2, 23, 4); near(1); k.play(L, 'launch', 0.3, 0, 2); L.trail = 0.3; k.hop(L, x + d * 30, 20, 0.32); yield 0.32;
    crash(L, 0.35); k.play(L, 'crouchland', 0.3, 1, 3); L.skid = 0.2; k.go(L, x + d * 40, 0.2, k.eOut); k.play(A, 'overback', 0.2); yield 0.3; k.play(L, 'rise', 0.24); rest(A, d); yield 0.24;
  });

  // He takes your sword arm out of the air and throws you up against the gate. You hang in the bars, black before the light. Then you come off.
  F.add(ID, 'G', 'onthebars', 'r', 'h', function* (c, A, L, d, s) {
    lend(s); var x = L.x, y = M.min(-38, B.low(o) - 4), X = B.X + d * 14, i; near(1.2);
    k.play(A, 'guard', 0.2, 0, 1); k.cut(L, 'strike', 0.24); L.trail = 0.22; k.go(L, A.x + d * 43, 0.24, k.eIn); yield 0.24; k.pose(A, 'parry', 1); H.clang(S, (A.x + L.x) / 2, -34, 0.6); sfx('parry', 0.8); yield 0.05;
    k.cut(A, 'catch', 0.07); yield 0.07; k.play(L, 'caught', 0.16, 1, 2); L.hurt = 0.1; k.hold(0.05); sfx('grab', 0.8); sfx('lock', 0.6); st.top = 'r'; jump(1.55, (A.x + L.x) / 2); k.go(L, A.x + d * 30, 0.14, k.eIO); k.lift(L, -17, 0.14); yield 0.3;
    loose(1); k.play(A, 'hurl', 0.34, 0, 4); k.go(L, A.x - d * 14, 0.12, k.eIn); k.lift(L, -30, 0.12); sfx('whoosh_s', 0.5); yield 0.13;
    k.play(L, 'flung'); L.trail = 0.3; k.go(L, X, 0.2, k.eOut); k.lift(L, y, 0.2, k.eOut); yield 0.2;
    H.land(c, S, d); L.y = y; L.airborne = true; k.play(L, 'star'); L.trail = 0; rattle(1, 0.4); sfx('door_burst', 0.8, 0.8); sfx('big_bell', 0.8, 0.7); k.ring(X, y - 18, 56, 1, 0.3, 23, 4); k.shake(7); o.lean = d * 0.35; R.Engine.tween(o, 'lean', 0, 0.5); for (i = -1; i < 2; i++) k.spark(X + i * 15, y - 20, 8, PI / 2, 2.4, 200, INK, 21); H.stone(S, X, -112, 10, d); A.flip = d < 0; yield 0.12;
    k.play(A, 'walk'); k.go(A, A.x - d * 6, 0.3, k.eLin); for (i = 0; i < 2; i++) { L.hurt = 0.05; k.lift(L, y + 2 + i * 2, 0.08); sfx('clash_s', 0.5 - i * 0.08, 0.4); yield 0.13; }      // the bars hold you for a moment
    k.play(L, 'undone', 0.3, 0, 1); k.go(L, X + d * 12, 0.26, k.eLin); k.lift(L, 0, 0.26, k.eIn); yield 0.26; k.play(L, 'slam', 0.05, 1, 1); crash(L, 0.7); rattle(0.4, 0.6); yield 0.06; k.play(L, 'slam', 0.2, 2, 3); k.hop(L, X + d * 24, 7, 0.18); k.play(A, 'overback', 0.24); yield 0.22; k.play(L, 'rise', 0.28); yield 0.12; rest(A, d); yield 0.18;
  });

  // ================================================================ F: his Feint beats your Guard
  // What a Feint is: the great cut comes down on your raised blade, and stops a hand's breadth over it. You are still looking up when the real one comes from below.
  F.add(ID, 'F', 'highlow', 'r', '', function* (c, A, L, d, s) {
    lend(s); var x = L.x, m; near(1.2);
    k.play(A, 'tell_S', 0.34, 0, 3); sfx('draw', 0.7, 0.7); k.play(L, 'guard', 0.3, 0, 2); yield 0.34; k.play(L, 'deflect', 0.5, 0, 0); sfx('guard_up', 1); yield 0.1;
    k.play(A, 'oh_stop', 0.7); A.trail = 0.1; k.go(A, L.x - d * 40, 0.09, k.eIn); sfx('whoosh_s', 0.7); yield 0.09; m = L.x - d * 6; jump(1.6, L.x - d * 16); sfx('silence', 1, 0.8); sfx('tick', 0.6, 1); L.hurt = 0.06; k.puff(A.x + d * 12, d * 50, true); yield 0.34;      // nothing has hit you
    loose(1.25); k.play(A, 'low', 0.16); A.flip = d < 0; k.go(A, L.x - d * 38, 0.14, k.eIO); sfx('whoosh_f', 0.8); yield 0.13; k.cut(A, 'slash2', 0.08); yield 0.08;
    k.line(A.x + d * 8, -4, L.x + d * 22, -30, 6, 0.18, INK, BN[5]); k.arc(A, 1, 32, 1); H.land(c, S, d); sfx('cut_big', 1.1, 0.8); k.spark(m, -4, 12, -PI / 2, 1.4, 240, 23, 21); near(1); k.play(L, 'undone', 0.3, 0, 1); L.trail = 0.25; k.hop(L, x + d * 20, 30, 0.42); yield 0.42;
    k.play(L, 'slam', 0.05, 1, 1); crash(L, 0.7); rattle(0.3, 0.6); yield 0.06; k.play(L, 'slam', 0.22, 2, 3); k.hop(L, x + d * 27, 8, 0.2); k.play(A, 'regard', 0.3, 0, 1); yield 0.3; k.play(L, 'rise', 0.28); yield 0.1; rest(A, d); yield 0.2;
  });

  // He leaps up before the gate, and his sword comes down on you. You stop it. There is nobody at the other end of it.
  F.add(ID, 'F', 'nobody', 'r', 'h', function* (c, A, L, d, s) {
    lend(s); var x = L.x, W = Blade(34), up = -72, hx, i; S.fx.front.push(W.draw()); S.fx.hook = function (dt) { if (W.on) W.step(dt); }; near(1);
    k.play(L, 'guard', 0.3, 0, 2); k.play(A, 'crouchland', 0.16, 1, 2); yield 0.14; k.play(A, 'leap', 0.12); A.trail = 0.3; k.puff(A.x, 0, true); sfx('leap', 0.7); k.go(A, x - d * 34, 0.26, k.eOut); k.lift(A, up, 0.26, k.eOut); yield 0.24;
    k.play(A, 'aerial', 0.2, 1, 2); k.play(L, 'deflect', 0.6, 0, 0); sfx('charge', 1.3, 0.4); yield 0.17;                    // the light goes round him
    lay(W, A.x + d * 20, up - 34, d > 0 ? -0.9 : PI + 0.9); k.play(A, 'oh_let'); send(W, x - d * 16, -58, d > 0 ? -1.1 : PI + 1.1, 0.13, 0); sfx('whoosh_s', 0.8); yield 0.13;
    H.clang(S, x - d * 3, -34, 0.9); sfx('clash', 0.8); k.play(L, 'deflect', 0.4, 0, 1); k.go(L, x + d * 5, 0.2); hx = x - d * 34; send(W, hx + d * 15.6, -72, d > 0 ? PI / 2 + 4 * PI : PI / 2 - 4 * PI, 0.86, 520);
    k.go(A, x - d * 44, 0.17, k.eLin); k.lift(A, 0, 0.17, k.eIn); A.trail = 0.2; k.play(A, 'oh_down', 0.4, 0, 2); yield 0.17; off(A); A.y = 0; k.puff(A.x, -d * 40, true); sfx('land', 1.2, 0.6); near(1.3); sfx('silence', 1, 0.6); yield 0.18;      // you look after the sword
    k.cut(A, 'oh_boot', 0.13); k.go(A, L.x - d * 40, 0.12, k.eIn); yield 0.13; H.land(c, S, d); sfx('shove', 0.6); k.ring(L.x - d * 6, -20, 34, 1, 0.2, 23, 4); near(1); k.play(L, 'launch', 0.3, 0, 2); L.trail = 0.3; k.hop(L, x + d * 44, 18, 0.34); hx = A.x; yield 0.16;
    k.play(A, 'oh_want', 0.2); k.go(A, x - d * 34, 0.16, k.eIO); yield 0.18; crash(L, 0.5); k.play(L, 'tumble', 0.3, 1, 3); k.go(L, x + d * 48, 0.24, k.eOut); for (i = 0; i < 20 && W.vy < 0 || W.y < -72 && i < 40; i++) yield 0.016;
    W.on = false; k.play(A, 'overback', 0.3, 1, 2); sfx('lock', 1.2); sfx('clank', 1.4, 0.6); k.spark(A.x + d * 4, -60, 7, -PI / 2, 4, 130, 23, 21); yield 0.2; k.play(L, 'rise', 0.28); yield 0.12; rest(A, d); yield 0.16;
  });

  // ================================================================ coming in
  // You come up the road. He stands before the gate with his back to you. He turns round, runs his sword along the bars, once, as one knocks at a door; and holds it out: nobody goes in here. Then he greets you.
  function* enter(s) {
    lend(s); var P = s.P, V = s.V, tk = st.tick, f0 = st.front, i, t, X = B.X, hits = [];
    st.front = function (g, ox, fy, h) { if (f0) f0(g, ox, fy, h); for (var i = 0; i < hits.length; i++) if (st.clock - hits[i][2] < 0.1) star(g, hits[i][0] - ox, fy + hits[i][1], 11); };
    st.tick = function (dt) { if (tk) tk(dt); P.drift = V.drift = 0; };
    try {
      P.free = V.free = true; o.lamps = 0; V.x = V.px = X + 6; V.y = 0; V.flip = true; k.play(V, 'turnaway', 0.1, 3, 4); P.x = P.px = X - 113; P.y = 0; P.flip = false; cam.zf = 1; cam.zt = 1; cam.hold = cam.foc = X - 6; cam.look = 0; sfx('gust', 0.5, 0.6); sfx('bell_far', 0.6, 0.4);
      k.play(P, 'walk'); k.go(P, X - 57, 1.4, k.eLin); for (i = 0; i < 4; i++) { yield 0.35; sfx('step', 0.9 + (i & 1) * 0.08, 0.7); } k.play(P, 'stand', 0.3); yield 0.2;
      sfx('candle_out', 0.6, 0.6); sfx('ember', 0.8); o.lamps = 1; yield 0.16; sfx('ember', 1); o.lamps = 2; yield 0.16;      // he has heard you: the bowls catch
      k.play(V, 'oh_turn', 0.6); jump(1.75, X + 12); sfx('cloth', 0.7, 0.6); yield 0.75; sfx('eye_open', 0.7, 0.5); yield 0.3;
      cam.zf = 1; cam.zt = 1.05; cam.hold = X; cam.foc = X - 2; k.play(V, 'oh_knock', 0.24, 0, 0); k.play(P, 'guard', 0.24, 0, 1); sfx('draw', 0.8); yield 0.28; k.play(V, 'oh_knock', 0.36); V.trail = 0.2; k.go(V, X + 30, 0.36, k.eIO);
      for (i = 0; i < 6; i++) { yield 0.06; t = tip(V); if (t[0] < X + 52) hits.push([t[0], t[1], st.clock]); o.shake = 1.2 + i * 0.12; k.spark(t[0], t[1], 6, PI / 2, 2, 150, EM[2], EM[3]); sfx('clang', 0.7 + i * 0.1, 0.5); sfx('tick', 0.8 + i * 0.1, 0.5); } k.shake(2.5); R.Engine.tween(o, 'shake', 0, 0.8); yield 0.14; k.go(V, X + 33, 0.12);
      k.play(V, 'oh_bar'); sfx('whoosh_f', 0.7); sfx('big_bell', 0.8, 0.5); yield 0.85;
      k.play(V, 'oh_greet', 0.9); k.play(P, 'walk'); k.go(P, X - 33, 0.5, k.eLin); sfx('clank', 0.8, 0.5); yield 0.5; k.play(P, 'idle', 0.24); yield 0.38; k.play(V, 'idle', 0.24); yield 0.25;
    } finally {
      st.tick = tk; st.front = f0 || null; o.lamps = 2; o.shake = 0; P.free = V.free = P.hidden = V.hidden = false; k.halt(P); k.halt(V); P.y = V.y = 0; P.airborne = V.airborne = false; P.x = P.px = s.mid - 33; V.x = V.px = s.mid + 33; P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6;
    }
  }

  // ================================================================ how you lose
  // Out here nothing is lost. His point is at your throat, and that is all it does. Then he puts it under your own sword, tosses it up, takes it by the blade, and holds the hilt out to you.
  function* lost(s) {
    lend(s); var P = s.P, V = s.V, d = P.x < V.x ? 1 : -1, tk = st.tick, f0 = st.front, W = Blade(23), draw = W.draw(), i, t, x, hx, hy;      // d: from you to him
    s.busy = true; s.pace = null; st.breathe(false); if (R.Art.hit7) R.Art.hit7.clear();
    st.tick = function (dt) { if (tk) tk(dt); P.drift = V.drift = 0; if (W.on) W.step(dt * R.Engine.timeScale); }; st.front = function (g, ox, fy, h) { if (f0) f0(g, ox, fy, h); draw(g, ox, fy); };
    try {
      off(P); off(V); P.y = V.y = 0; P.hidden = V.hidden = false; P.free = V.free = true; P.flip = d < 0; V.flip = d > 0; k.play(P, 'oh_empty', 0.3); x = H.cl(P.x, 132, 228); if (M.abs(x - P.x) > 1) k.go(P, x, 0.3, k.eOut); lay(W, x + d * 14, -2, d > 0 ? 0 : PI); sfx('clank', 0.8, 0.6); cam.zf = 1.15; cam.hold = x + d * 24; cam.fast = 6; yield 0.3;
      t = M.max(0.3, M.abs(x + d * 45 - V.x) / 62); V.flip = d * (x + d * 45 - V.x) < 0 ? d > 0 : d < 0; k.play(V, 'walk'); V.rate = 1.2; k.go(V, x + d * 45, t, k.eLin); for (i = 0; i < 3; i++) { sfx('step', 0.6, 0.7); yield t / 3; } V.flip = d > 0;
      k.cut(V, 'bladeat', 0.12); sfx('draw', 1.1, 0.7); yield 0.12; k.play(P, 'oh_look', 0.3); jump(1.6, x + d * 18); sfx('lock', 1.3, 0.5); sfx('silence', 1, 0.8); yield 0.55; sfx('hunt_heart', 0.8, 0.6); yield 0.6;      // he could
      k.play(V, 'oh_under', 0.3, 0, 0); sfx('cloth', 0.8, 0.4); cam.zf = 1.25; yield 0.32; sfx('clash_s', 1.2, 0.6); k.play(V, 'oh_under', 0.5, 1, 2); hx = V.x - d * 26; hy = -27; send(W, V.x - d * 21, -40, (d > 0 ? PI : 0) - d * 2 * PI + (d > 0 ? -PI : PI), 0.46, 560); sfx('whoosh_f', 1.2, 0.6); yield 0.46;
      hx = V.x - d * 34; hy = -28; k.play(V, 'oh_give'); sfx('grab', 1.2, 0.7); sfx('clank', 1.3, 0.5); W.a = d > 0 ? 0 : PI; send(W, hx, hy, d > 0 ? 0 : PI, 0.2, 0); yield 0.2; lay(W, hx, hy, d > 0 ? 0 : PI); yield 0.35;
      k.play(P, 'oh_reach', 0.4); k.go(P, V.x - d * 51, 0.3, k.eIO); yield 0.55; W.on = false; k.play(P, 'oh_took', 0.7); sfx('lock', 0.9, 0.7); k.play(V, 'stand', 0.3); yield 0.3;
      loose(1.05); P.free = V.free = false; t = 0.8; k.play(V, 'walk'); k.go(V, V.x + d * 32, t, k.eLin); for (i = 0; i < 2; i++) { sfx('step', 0.75, 0.5); yield t / 2; } k.play(P, 'idle', 0.4); k.play(V, 'oh_greet', 0.8); sfx('bell_far', 0.8, 0.5); yield 0.85;      // again
    } finally { st.tick = tk; st.front = f0 || null; W.on = false; P.free = V.free = false; }
  }
  F.on(ID, { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
