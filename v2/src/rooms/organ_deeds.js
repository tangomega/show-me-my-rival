// SHOW ME MY RIVAL 2.0 - the end of the Organ: his last tone, and what you do with it. Coroutines on the stage S (_fort.js, F.on). Tools: R.OrganYou (organ_yours.js, loaded after this), options: organ_place.js.
//   kneel    on both knees, and one hand still beats time. Every beat goes down as a key
//   break    red.    behind you hangs the hose that feeds the pipes. You cut it. The wind goes out, the great pipes come down one after the other, and his hand asks them to wait
//   letup    gold.   you kneel and hold one key down. He lays one long finger on the next. Then it is a piece for four hands
//   betray   violet. he gives you the baton. He follows it with everything he has: one, two, three. The fourth beat stays in the air, and he falls where it should have been
// Q = S.og: what is drawn besides the two bodies, for as long as this fight is on the stage
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, PR = R.Pal.R7, INK = PR.night[0], ST = R.Grit.stain, sfx = H.sfx, h = R.Grit.h, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player;
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'io'); }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 4; }
  function shot(S, z, x) { cam(S, z, x, 5); var c = S.st.cam; c.zt = H.cl(1 + (z - 1) * 1.5, 1, 2); c.foc = x; c.look = 0; c.punch = 0; }
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }

  // ================================================================ poses
  var KN = { h: [-5, 6.6], n: [1.4, 16.4], b: -1.4, f: [-12, 0], g: [-14, 0], l: 0, a: [5, 3], o: [-9, 4], fg: 1, r: -22 }, UP = { h: [0, 15.8], n: [0.6, 27], b: 0, f: [4, 0], g: [-5, 0], l: 0, a: [6, 15], o: [-5, 14], fg: 1, r: -4 }, ME = { l: 0, in: 2, s: 205 }, MK = mix(ME, { h: [-7, 4.6], n: [1, 13], b: -1.2, f: [-11, 0], g: [-13, 0], r: -20 });
  clip('og_count', [170, 230, 170, 230], { loop: true, fast: 0.12 }, [mix(KN, { o: [12, 20], of: 1, oe: 1, r: -14 }), mix(KN, { o: [15, 5], of: 1, n: [2.4, 15.4], r: -30 }), mix(KN, { o: [14, 4.6], of: 1, n: [2.2, 15.4], r: -30 }), mix(KN, { o: [12, 16], of: 1, oe: 1, r: -20 })]);
  clip('og_beg', [220, 260, 260], { loop: true, loopFrom: 1, fast: 0.12 }, [mix(KN, { h: [-4, 8], n: [2, 18.6], o: [14, 24], of: 1, oe: 1, r: 6 }), mix(KN, { h: [-3.6, 8.4], n: [3.4, 19], b: -0.6, a: [16, 18], e: 1, o: [15, 29], of: 1, oe: 1, r: 14 }), mix(KN, { h: [-3.6, 8.2], n: [3, 18.8], b: -0.6, a: [15, 21], e: 1, o: [16, 26], of: 1, oe: 1, r: 18 })]);
  clip('og_duck', [120, 240, 900], { loop: true, loopFrom: 2, fast: 0.08 }, [mix(KN, { n: [3, 13], a: [8, 24], e: 1, o: [2, 26], oe: 1, of: 1, r: -40 }), mix(KN, { h: [-6, 5], n: [4, 10], b: -1.8, a: [9, 17], e: 1, o: [3, 18], oe: 1, of: 1, r: -54 }), mix(KN, { h: [-6, 5], n: [4.4, 10.6], b: -1.8, a: [9, 16], e: 1, o: [3, 17], oe: 1, of: 1, r: -50 })]);
  clip('og_last', [300, 500, 260, 900, 700], { loop: true, loopFrom: 3, fast: 0.12 }, [mix(KN, { n: [3, 14], o: [14, 14], of: 1, oe: 1, r: -20 }), mix(KN, { n: [4, 14.6], o: [19, 23], of: 1, oe: 1, r: 4 }), mix(KN, { h: [-6, 5], n: [5, 10.6], b: -1.8, o: [19, 2], of: 1, r: -46 }), mix(KN, { h: [-6, 5], n: [5.4, 9.6], b: -1.9, o: [19, 1.4], of: 1, r: -56 }), mix(KN, { h: [-6, 5], n: [5, 10.8], b: -1.8, o: [19, 5], of: 1, r: -46 })]);
  clip('og_hear', [320, 900, 900], { loop: true, loopFrom: 1, fast: 0.16 }, [mix(KN, { r: -8 }), mix(KN, { h: [-4.6, 7], n: [-0.4, 18.4], b: -0.4, r: 12 }), mix(KN, { h: [-4.6, 7], n: [-0.6, 18.8], b: -0.3, r: 16 })]);
  clip('og_finger', [420, 420, 300, 900], { loop: true, loopFrom: 3, fast: 0.14 }, [mix(KN, { o: [8, 13], of: 1, oe: 1, r: -8 }), mix(KN, { n: [3.4, 16], o: [16, 10], of: 1, oe: 1, r: -18 }), mix(KN, { n: [4.6, 14.6], b: -1.6, o: [21, 2.6], of: 1, r: -30 }), mix(KN, { n: [4.6, 14.4], b: -1.6, o: [21, 1.4], of: 1, r: -30 })]);
  clip('og_four', [200, 200, 200, 200], { loop: true, fast: 0.12 }, [mix(KN, { n: [4, 15.4], a: [21, 1.4], o: [15, 10], of: 1, oe: 1, r: -24 }), mix(KN, { n: [3, 17], b: -1, a: [19, 9], e: 1, o: [16, 5], of: 1, r: -8 }), mix(KN, { n: [4.4, 15], a: [19, 11], e: 1, o: [16, 1.4], of: 1, r: -26 }), mix(KN, { n: [2.6, 17.4], b: -1, a: [21, 5], o: [15, 8], of: 1, oe: 1, r: 4 })],
    [mix(MK, { a: [11, 1], o: [13, 8], of: 1, oe: 1 }), mix(MK, { n: [0, 14], b: -0.8, a: [11, 6], e: 1, o: [14, 4], of: 1, r: -4 }), mix(MK, { a: [11, 8], e: 1, o: [14, 1], of: 1 }), mix(MK, { n: [0.4, 14], b: -0.8, a: [11, 4], o: [13, 7], of: 1, oe: 1, r: 4 })]);
  clip('og_hold', [300, 260, 900], { loop: true, loopFrom: 2, fast: 0.12 }, null, [mix(MK, { h: [-3, 8], n: [2, 16.4], a: [4, 9], o: [6, 11], of: 1 }), mix(MK, { a: [10, 2], o: [13, 2], of: 1, r: -34 }), mix(MK, { a: [10, 1], o: [13, 0.6], of: 1, n: [1.4, 12.4], r: -10 })]);
  // the baton: he holds it out on both hands; he stands to it; he goes with it; it is not there
  clip('og_give', [420, 900], { loop: true, loopFrom: 1, fast: 0.14 }, [mix(KN, { a: [10, 7], o: [13, 8], of: 1, r: -30 }), mix(KN, { h: [-4.6, 7], n: [2, 17], b: -1, a: [16, 15], o: [19, 14], of: 1, r: -16 })]);
  clip('og_rise', [260, 300, 900], { loop: true, loopFrom: 2, fast: 0.14 }, [mix(KN, { h: [-2, 9], n: [2, 20], f: [5, 0], g: [-10, 0], r: -8 }), mix(UP, { h: [-1, 13.6], n: [2, 24.4], b: -0.6, a: [10, 18], o: [8, 20], of: 1 }), mix(UP, { a: [13, 24], e: 1, o: [11, 27], of: 1, oe: 1, r: 6 })]);
  clip('og_go', [200, 200, 200, 200], { loop: true, fast: 0.1 }, [mix(UP, { h: [2, 12], n: [8, 21], b: -1.4, f: [9, 0], g: [-8, 0], a: [18, 9], o: [15, 11], of: 1, r: -26 }), mix(UP, { h: [0, 14.6], n: [2, 26], a: [14, 20], e: 1, o: [6, 28], oe: 1, of: 1, r: 4 }), mix(UP, { h: [-1, 16.4], n: [-3, 27.6], b: 1.4, f: [5, 1], g: [-5, 0], a: [12, 34], e: 1, o: [-12, 31], oe: 1, r: 22 }), mix(UP, { h: [1, 14], n: [4, 25], b: -0.6, f: [7, 0], g: [-7, 0], a: [17, 25], e: 1, o: [2, 29], oe: 1, of: 1, r: 0 })]);
  clip('og_wait', [110, 130, 110, 130], { loop: true, fast: 0.08 }, [mix(UP, { h: [3, 16.4], n: [7, 27], b: -0.4, f: [3, 0.6], g: [-7, 4], a: [17, 35], e: 1, o: [12, 38], oe: 1, of: 1, r: 14 }), mix(UP, { h: [4, 16], n: [9, 26], b: -0.8, f: [3, 0.4], g: [-9, 6], a: [19, 32], e: 1, o: [15, 36], oe: 1, of: 1, r: 4 }), mix(UP, { h: [3, 16.4], n: [7.4, 27], b: -0.2, f: [3, 0.8], g: [-7, 3], a: [16, 36], e: 1, o: [10, 39], oe: 1, of: 1, r: 18 }), mix(UP, { h: [4, 16], n: [10, 25.4], b: -1, f: [3, 0.4], g: [-10, 7], a: [20, 31], e: 1, o: [16, 34], oe: 1, of: 1, r: 0 })]);
  clip('og_drop', [160, 120, 90, 900], { loop: true, loopFrom: 3, fast: 0.04 }, [mix(UP, { h: [4, 14], n: [12, 22], b: -1, f: [2, 0], g: [-10, 6], a: [22, 27], o: [19, 30], of: 1, r: -8 }), mix(UP, { h: [4, 10], n: [15, 14], b: -0.6, f: [-3, 0], g: [-12, 5], a: [26, 14], o: [24, 16], of: 1, r: -20 }), mix(UP, { h: [2, 4], n: [14, 4.6], b: 0.4, f: [-12, 1], g: [-15, 3], a: [26, 2], o: [22, 1], of: 1, r: -60 }), mix(UP, { h: [1, 3], n: [13, 3.4], b: 0, f: [-14, 0], g: [-15, 0], a: [25, 1], o: [21, 1], of: 1, r: -76 })]);
  clip('og_still', [500, 260, 160, 700], { loop: true, fast: 0.14 }, [V7.og_drop[3], mix(V7.og_drop[3], { a: [24, 9], e: 1, n: [13, 4.4], r: -60 }), mix(V7.og_drop[3], { a: [25, 1], r: -72 }), V7.og_drop[3]]);
  // you with it: up, down, up; and up
  var BU = mix(P7.stand[0], { a: [9, 28], e: 1, s: 66, l: 0, in: 1, o: [-4, 10], h: [0, 11.4], n: [0, 20.6], r: 8 }), BD = mix(BU, { a: [12, 11], s: -22, e: 0, h: [0.6, 10.6], n: [2, 19.4], r: -10 });
  clip('og_beat', [200, 200, 200, 200], { loop: true, fast: 0.1 }, null, [BD, mix(BD, { a: [13, 17], s: 14 }), BU, mix(BU, { a: [9, 27], s: 72 })]);
  clip('og_up', [240, 900, 900], { loop: true, loopFrom: 1, fast: 0.14 }, null, [mix(BU, { a: [10, 22], s: 40 }), BU, mix(BU, { n: [0, 20.9], r: 12 })]);

  clip('og_off', [117, 116, 117, 117, 116, 117], { loop: true, even: 1, feet: 1, fast: 0.14 }, null, P7.walk.map(function (p) { return mix(p, { l: 0, in: 1 }); }));
  clip('og_end', [700, 700], { loop: true, fast: 0.16 }, null, [mix(P7.stand[0], { l: 0, in: 1, s: -60, a: [6, 10], r: -14 }), mix(P7.stand[1], { l: 0, in: 1, s: -56, a: [6, 10], r: -18 })]);

  // ================================================================ what hangs on the stage
  function hang(S) {
    var st = S.st, Q = S.og, Y = R.OrganYou; if (!Q || Q.o !== S.o) Q = S.og = { o: S.o, hose: null, cut: 0, hx: 0, tubes: [], baton: '', bx: 0, by: 0, ba: 0, duet: 0, n: -1, t: 0, wave: 0, puff: 0 };
    function mine() { return S.og === Q && R.Scenes.nfight.stage === S; }
    st.behind = function (g, ox, fy) { if (mine() && Q.hose) hose(S, Q, g, ox, fy); if (mine()) Q.tubes.forEach(function (q) { if (!q.f) tube(g, q, ox, fy); }); if (mine() && Q.log) log(g, Q.log, ox, fy); };
    st.front = function (g, ox, fy) { if (!mine()) return; Q.tubes.forEach(function (q) { if (q.f) tube(g, q, ox, fy); }); if (Q.baton) stick(S, Q, g, ox, fy); };
    st.each = function (dt) { var b; if (!mine()) return; Q.t += dt; b = M.floor(Q.t / 0.4);
      if (Q.duet && b !== Q.n) { Q.n = b; S.o.press = b & 1 ? [Q.k1, Q.k2 + 1] : [Q.k1 - 1, Q.k2]; sfx('organ_key', [1, 1.19, 1.5, 1.33, 1.78, 1.5, 2, 1.19][b % 8], 0.7); if (b % 4 === 0) R.Organ.chord(S, 'GFGS'[(b >> 2) % 4], 0.35); S.kit.burst('ash', S.V.x - 30, -6, 2, -PI / 2, 1.4, 0.8); }
      if (Q.wave) { for (b = 0; b < 15; b++) S.o.up[b] = M.max(0, M.sin(Q.t * 4 - M.abs(b - Q.k1) * 0.9)) * 7 * Q.wave * (M.abs(b - Q.k1) > 2 ? 1 : 0); }
      if (Q.rain && Q.t > Q.rain && Q.tubes.length < 12) { b = Q.tubes.length; Q.rain = Q.t + 0.6 + h(b, 1, 5) * 0.8; b = { x: S.V.x + (b & 1 ? -1 : 1) * (38 + h(b, 2, 5) * 26), y: -300, h: 60 + h(b, 3, 5) * 70, w: 5, a: (h(b, 4, 5) - 0.5) * 0.3, s: b }; Q.tubes.unshift(b); tw(b, 'y', 0, 0.5, 'in'); R.Engine.co(function* () { yield 0.5; sfx('door_burst', 0.8, 0.25); S.kit.shake(2); S.kit.puff(b.x, 30, true); }); }      // the thin ones, until there are none
      if (Q.late && Q.t > Q.late) { Q.late = 0; R.Engine.co(function* () { var k = S.kit, V = S.V, q = Q.log = { x: V.x + 58, th: 0.04, h: 176 }; sfx('wheel_arm', 0.4, 0.8); tw(q, 'th', 1.53, 1.15, 'in'); yield 0.75; if (!mine()) return; k.play(V, 'og_duck'); yield 0.4; if (!mine()) return; k.shake(8); k.kick(0, 9); sfx('door_burst', 0.5, 0.9); sfx('big_bell', 0.4, 0.8); for (var i = 0; i < 7; i++) { k.puff(q.x - i * 27, i & 1 ? 40 : -40, true); R.Organ.key(S, q.x - i * 24, true); } H.stone(S, q.x - 120, -4, 12, -1); yield 0.9; if (mine()) { k.play(V, 'og_last', 1.4, 0, 2); sfx('tick', 0.5, 0.5); } }); }      // the very last one had only been leaning
      if (Q.puff > 0) { Q.puff -= dt; S.kit.burst('ash', Q.hx, -58, 2, -PI / 2 + M.sin(Q.t * 9), 1, 3); } }; return Q;
  }
  function tones() { return ST.k > 0.3 ? ST.HUES[ST.hue] : ST.HUES[0]; }
  // the hose from the bellows, ribbed, with a breath going up in it. Cut: the lower end sinks, the upper one beats about
  function hose(S, Q, g, ox, fy) {
    var r = R.OrganYou.rect, m = tones(), i, y, x, w, u, v, c = Q.cut; for (i = 0; i < 150; i++) {
      y = i * 2; if (c && y > 54 && y < 62) continue; v = c && y < 58 ? (58 - y) / 58 : 0; u = c && y > 58 ? M.exp(-(y - 58) / 60) : 0; if (c && y < 58 && y > 58 - c * 40) continue; x = Q.hx - ox + M.sin(y * 0.03 + Q.t * 1.2) * 3 + u * M.sin(Q.t * (6 + 5 * S.o.wind) + y * 0.03) * (9 + 16 * S.o.wind) - v * c * 8; w = 6 + (c ? 0 : 3.4 * M.max(0, M.sin(y * 0.05 - Q.t * 7))) + (i % 4 < 2 ? 1 : 0);
      r(g, INK, x - w - 1, fy - y, w * 2 + 2, 2); r(g, m[i % 4 < 2 ? 3 : 1], x - w, fy - y, w * 2, 2); if (i % 4 < 2) r(g, m[5], x + w * 0.2, fy - y, w * 0.6, 1); if (c && (y === 54 || y === 62)) r(g, m[6], x - w, fy - y, w * 2, 2); }
  }
  // a pipe that has come down on its foot. h its length, y how high it still is
  function tube(g, q, ox, fy) {
    var r = R.OrganYou.rect, m = tones(), i, w = q.w, x, y, n, z = R.Grit.beat() % 3, H2 = q.h, d; for (i = 0; i < H2; i += 2) { d = i < 14 ? 0.35 + i / 22 : 1; x = q.x - ox + (i * (q.a || 0)); y = fy + (q.f ? 7 : 0) + q.y - i; n = w * d; r(g, INK, x - n - 1, y, n * 2 + 2, 2); r(g, m[i > 14 && i < 22 ? 0 : 2], x - n, y, n * 2, 2); if (i > 14 && i < 22) { if (i === 16) r(g, m[6], x - n + 1, y, n * 2 - 2, 1); continue; } r(g, m[h(i >> 2, z, q.s) > 0.2 ? 5 : 3], x + n * 0.25, y, n * 0.5, 2); r(g, m[1], x - n, y, n * 0.6, 2); if (h(i >> 1, z, q.s + 3) > 0.7) r(g, m[3], x - n * 0.3, y, 2, 2); }
    r(g, m[4], x - w, y, w * 2, 2); r(g, INK, x - w + 2, y + 2, w * 2 - 4, 2);
  }
  // a great pipe that topples round its foot: th from upright (0) to lying (PI / 2), to the left
  function log(g, q, ox, fy) { var r = R.OrganYou.rect, m = tones(), i, j, w = 13, s = M.sin(q.th), c = M.cos(q.th), z = R.Grit.beat() % 3; for (i = 0; i < q.h; i += 2) for (j = -w; j <= w; j += 2) r(g, M.abs(j) > w - 2 || i > q.h - 3 ? INK : i > 24 && i < 34 && M.abs(j) < w - 3 ? (i > 31 ? m[6] : INK) : i % 58 < 2 ? m[1] : j > 5 ? m[h(i >> 3, z, 31) > 0.2 ? 5 : 3] : j < -5 ? m[1] : m[h(i >> 2, j + z, 32) > 0.8 ? 3 : 2], q.x - ox - s * i + c * j, fy - 11 * s - c * i - s * j, 3, 3); }
  // his baton: 'v' lies on his two hands, 'p' is in yours, 'x' on the floor
  function stick(S, Q, g, ox, fy) { var r = R.OrganYou.rect, p, q, i, x, y, c, s, m = tones(); if (Q.baton === 'v') { p = R.OrganYou.pt(S.V, 11); q = { x: p.x - 12, y: p.y - 2, a: 0 }; } else if (Q.baton === 'p') { p = R.OrganYou.grip(S.P); q = { x: p.x, y: p.y, a: p.f > 0 ? -p.a : PI + p.a }; } else q = { x: Q.bx, y: Q.by, a: Q.ba }; c = M.cos(q.a); s = M.sin(q.a); for (i = -3; i < 25; i++) { x = q.x - ox + c * i; y = fy + q.y + s * i; r(g, INK, x - 1, y - 1, 3, 3); } for (i = -3; i < 25; i++) r(g, m[i < 2 ? 3 : 6], q.x - ox + c * i, fy + q.y + s * i, 1, 1); }
  function start(S) { var k = S.kit, o = S.o, i; R.Scenes.nfight.line = null; for (i = 0; i < 4; i++) if (i < o.note) o.lit[i] = 1; o.dim = 0; o.on = []; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; k.halt(S.P); k.halt(S.V); S.P.free = S.V.free = true; S.P.y = S.V.y = 0; S.P.tint = S.V.tint = 0; S.P.trail = S.V.trail = 0; o.hush = 0; o.flash = 0; o.press = []; o.cut = [0, 0, 0, 0]; S.V.flip = true; S.P.flip = false; return hang(S); }
  function* walk(S, a, x, sp) { var t = M.abs(x - a.x) / sp; if (t < 0.05) return; a.flip = x < a.x; S.kit.play(a, 'walk'); a.haste = sp / (a === S.P ? 40 : 50); S.kit.go(a, x, t, S.kit.eLin); yield t; a.haste = 1; }
  function dark(S, t) { var o = S.o, i; o.note = 0; o.by = [null, null, null, null]; for (i = 0; i < 4; i++) tw(o.lit, i, 0, t || 0.3, 'in'); }
  function light(S, i, who) { var o = S.o; o.note = i + 1; o.by[i] = who; o.lit[i] = 0.05; o.sound = 1; }

  F.on('organ', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q = start(S), x, i; if (V.x < 130 || V.x > 300) V.x = V.px = H.cl(V.x, 130, 300); x = V.x; if (P.x > x - 40) P.x = P.px = x - 60;
      if (V.clip !== 'oh_kneel') { k.play(V, 'oh_kneel'); sfx('step', 0.4, 0.8); R.Organ.key(S, x); } tw(S.o, 'thin', 0, 0.8); cam(S, 1.1, x - 26, 3); sfx('organ_die', 0.7, 0.4); yield 0.5; Q.baton = 'x'; Q.bx = x + 10; Q.by = -16; Q.ba = -1; tw(Q, 'by', 1, 0.24, 'in'); tw(Q, 'bx', x + 14, 0.5, 'out'); tw(Q, 'ba', 0, 0.5, 'out'); yield 0.24; sfx('clank', 2, 0.4);      // it rolls out of his hand
      k.play(V, 'og_count'); for (i = 0; i < 3; i++) { if (!i) { k.play(P, 'walk'); k.go(P, x - 56, M.max(0.3, M.abs(P.x - x + 56) / 40), k.eLin); } sfx('tick_low', 1, 0.5); R.Organ.key(S, x - 20); yield 0.4; } while (P.mt < P.md) yield 0.02; k.play(P, 'stand'); cam(S, 1.3, x - 22, 2); yield 0.3;
    },
    wait: function (S, dt) { var Q = S.og, o = S.o, b, i; if (!Q) return; Q.w = (Q.w || 0) + dt; for (i = 0; i < 4; i++) if (i < o.note) o.lit[i] = 0.36 + 0.64 * M.max(0, M.cos((Q.w / 0.4 - i * 2) * PI / 4)); S.st.cam.hold = S.V.x - 22 + M.sin(Q.w * 0.6) * 7; b = M.floor(Q.w / 0.4); if (b !== Q.b) { Q.b = b; o.press = [R.Organ.at(S.V.x) - 1 - b % 6]; if (b % 8 === 7) S.kit.play(S.P, S.P.clip === 'stand' ? 'idle' : 'stand', 0.3); if (b & 1) { R.Organ.key(S, S.V.x - 20, true); sfx('organ_key', [0.5, 0.6, 0.75, 0.56][(b >> 1) % 4], 0.35); } } },

    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), x = V.x, i, q, T = [[-31, 118, 1], [27, 150, 0], [-15, 96, 0], [12, 132, 1]]; Q.hx = x - 104; Q.hose = true; k.play(V, 'og_count'); cam(S, 1, x - 50, 4); for (i = o.note; i < 4; i++) { light(S, i, 'r'); sfx('organ_' + 'SGFS'[i], 1, 0.6); yield 0.2; } yield* walk(S, P, Q.hx + 26, 46); k.play(P, 'tell_S', 0.5, 0, 3); sfx('hunt_breath', 0.5, 0.6); k.play(V, 'og_beg'); shot(S, 1.35, Q.hx + 34); yield 0.55;      // it breathes. He sees where you stand
      k.cut(P, 'slash2', 0.09); yield 0.09; sfx('cut_big', 0.9); sfx('gust', 0.6); sfx('gust', 1.2, 0.7); k.slash(Q.hx + 8, -54, 34, PI, 1, 9, 0.8, 1); k.hold(0.12); k.shake(5); Q.cut = 0.02; tw(Q, 'cut', 1, 0.9, 'out'); Q.puff = 2.4; dye('break', Q.hx, -58, 0.18, 0.8); yield 0.3;
      sfx('organ_die', 1, 1); tw(o, 'wind', 0, 4.4, 'in'); tw(o, 'calm', 0.35, 4.4); o.sound = 1; cam(S, 1, x - 34, 3); tw(ST, 'k', 0.4, 2, 'io'); k.play(P, 'land', 0.3); yield 0.6;
      for (i = 3; i >= 0; i--) {                    // the great ones, the lowest last. And each time one of the others spears down beside him
        tw(o.fall, i, 1, 0.52, 'in'); sfx('wheel_arm', 0.5 + i * 0.1, 0.6); o.sound = 1; q = { x: x + T[i][0], y: -260, h: T[i][1], w: 7, f: T[i][2], a: (i - 1.5) * 0.03, s: i * 9 }; Q.tubes.push(q); yield 0.3; tw(q, 'y', 0, 0.22, 'in'); yield 0.22; k.play(V, 'og_duck'); k.shake(5 + (3 - i)); k.kick(0, 6); k.puff(q.x - 8, -80, true); k.puff(q.x + 8, 80, true); k.hold(0.05); sfx('door_burst', 0.7 - (3 - i) * 0.07, 0.8); sfx('big_bell', 0.6 + i * 0.13, 0.5); R.Organ.key(S, q.x, true); H.stone(S, q.x, -4, 10, i & 1 ? 1 : -1); if (i === 2) tw(ST, 'k', 1, 1.6, 'out'); yield 0.26;
      }
      Q.hose = true; cam(S, 1.35, x - 8, 1.6); yield 0.4; k.play(V, 'og_last'); sfx('organ_die', 0.6, 0.5); yield 0.75; sfx('tick', 0.7, 0.6); yield 0.25; R.Organ.key(S, x - 26, true); sfx('seal', 0.7, 0.5); sfx('silence', 1, 1); ST.set('break', 1); Q.rain = 0.01; k.play(P, 'walk'); P.flip = true; k.go(P, P.x - 70, 1.75, k.eLin); yield 1.2; Q.late = Q.t + 1.4;      // he gives them one more beat. A key goes down, and it is only wood
    },

    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), x = V.x, i, kx; Q.k1 = R.Organ.at(x - 40); Q.k2 = Q.k1 + 1; kx = R.Organ.mid(Q.k1); if (Q.k2 === R.Organ.at(x - 2)) Q.k2 = Q.k1;
      k.play(V, 'og_count'); cam(S, 1.2, x - 28, 4); dark(S, 0.6); o.thin = 1; tw(o, 'calm', 0, 0.6); sfx('organ_die', 1.2, 0.3); yield* walk(S, P, kx - 14, 40); P.flip = false; k.play(P, 'sheathe7', 0.6); sfx('sheathe', 0.9, 0.6); yield 0.5; k.play(P, 'og_hold'); shot(S, 1.55, kx + 16); yield 0.46;
      o.press = [Q.k1]; light(S, 0, 'p'); sfx('organ_G', 0.75, 0.8); dye('letup', kx, 2, 0.07, 0.9); k.play(V, 'og_hear'); yield 1.15;      // you hold it. It does not stop
      k.play(V, 'og_finger'); yield 1; o.press = [Q.k1, Q.k2]; light(S, 1, 'r'); sfx('organ_G', 0.75, 0.8); sfx('organ_F', 0.5, 0.7); k.punch(0.05); tw(ST, 'k', 0.26, 1.2, 'out'); yield 1.1;      // one finger, on the next. It is a chord
      cam(S, 1.1, kx + 12, 1.6); k.play(V, 'og_four'); k.play(P, 'og_four'); Q.t = 0; Q.duet = 1; yield 0.8; light(S, 2, 'p'); sfx('organ_S', 1, 0.6); tw(ST, 'k', 0.5, 0.8, 'out'); yield 0.8; light(S, 3, 'r'); sfx('organ_full', 1, 0.8); Q.wave = 0.01; tw(Q, 'wave', 1, 1); tw(ST, 'k', 1, 1.4, 'out'); cam(S, 1, kx + 14, 1.2); yield 2; ST.set('letup', 1); yield 0.4;      // and now it is a piece for four hands. The keys further off go along with it
    },

    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), x = V.x, i;
      k.play(P, 'sheathe7', 0.6); sfx('sheathe', 1, 0.5); cam(S, 1.35, x - 26, 4); k.play(V, 'og_give'); Q.baton = 'v'; dark(S, 0.7); yield 0.7; yield* walk(S, P, x - 46, 34); k.play(P, 'og_up', 0.2, 0, 0); yield 0.2; Q.baton = 'p'; sfx('steal', 1.4, 0.5); k.play(P, 'og_up'); k.play(V, 'og_rise'); sfx('step', 0.6, 0.6); yield 0.75;      // he gives it to you. He stands up for it
      cam(S, 1.1, x - 22, 3); k.play(P, 'og_beat'); tw(P, 'x', x - 66, 0.4); k.play(V, 'og_go');
      for (i = 0; i < 3; i++) { light(S, i, i & 1 ? 'r' : 'p'); R.Organ.chord(S, 'SGF'[i], 0.9); R.Organ.key(S, x - 20, true); k.punch(0.05); k.shake(1.5); tw(V, 'x', x - 4 - i * 3, 0.3, 'out'); yield 0.8; }      // one. two. three. He has never been led before
      k.play(P, 'og_up', 0, 1, 1); k.play(P, 'og_up'); k.play(V, 'og_wait'); o.hush = 1; o.sound = 0; sfx('silence', 1, 1); k.hit.hush(3, 0.02); shot(S, 1.35, x - 32); dye('betray', x - 34, -44, 0.05, 1); yield 1.3; sfx('tick', 0.6, 0.6); tw(ST, 'k', 0.16, 0.6); yield 0.5;      // and it stays up there
      k.play(V, 'og_drop'); tw(V, 'x', V.x + 4, 0.3); yield 0.36; for (i = 0; i < 4; i++) o.press.push(R.Organ.at(x) - i); sfx('land', 0.4, 0.7); k.shake(4); k.kick(0, 5); k.puff(x - 24, -60, true); k.puff(x + 6, 60, true); dark(S, 0.01); tw(ST, 'k', 1, 1.8, 'out'); cam(S, 1.05, x - 40, 1.6); yield 0.7;      // four keys go down under him, and not one of them sounds
      o.press = []; k.play(V, 'og_still'); P.flip = true; k.play(P, 'og_off'); k.go(P, x - 112, 1.3, k.eLin); for (i = 0; i < 2; i++) { yield 0.5; o.press = [R.Organ.at(x - 28)]; sfx('seal', 0.6, 0.3); yield 0.3; o.press = []; } while (P.mt < P.md) yield 0.02; k.play(P, 'og_end'); ST.set('betray', 1); yield 0.4;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
