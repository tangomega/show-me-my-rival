// SHOW ME MY RIVAL 2.0 - the Bell Tower: he is beaten, for the first time in his life he is the right way up, and you do one of three things. Coroutines on the stage S (R.Fort.on).
//   kneel   his rope parts. He tries to stand, his legs do not know how, he goes down on his knees and lets his blades fall to hold his ears.   wait: the bell goes by, and he flinches
//   break   red.    Up your rope to the beam. You cut it, the bell comes down over him. Two knocks from inside, no third
//   letup   gold.   Your palm on the bronze. It drags you, then it stops. He listens to nothing, stands up, takes the rope in his HAND, and is drawn up into the light
//   betray  violet. The same palm, the same quiet. He lets go of his ears. You haul the bell back by its lip and let it go. His own rope takes him by the ankle again
// What is drawn here besides the bodies (your rope while you use it, his blades, what runs over the boards, the end of the scarf) hangs on st.behind and st.front: hang(S).
(function (R) {
  'use strict';
  if (!R.Fort || !R.Ringer || !R.Grit || !R.Grit.stain) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, ST = R.Grit.stain, G = R.Rig7, PR = R.Pal.R7, INK = PR.night[0], up = R.Ringer.up, P7 = G.POSE.player, L7 = R.Ringer.L, KX = 194;      // KX: where he kneels, all of him within the rim
  function B() { return R.BellKit; }
  function sfx(n, p, v) { H.sfx(n, p, v); }
  function hush(sec) { try { R.Audio.sfx('silence', { sec: sec }); } catch (e) { /* no sound is not a fault */ } }
  function music(n, s) { try { R.Audio.music(n, s); } catch (e) { /* the same */ } }
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'io'); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function at(x) { return x < 132 ? 132 - (132 - x) * 2.5 : x > 228 ? 228 + (x - 228) * 2.5 : x; }      // the stage holds everybody back near the ends of the boards (edge() in _stage7.js): what go() must be told so that he gets there

  // ================================================================ bodies that only this file needs
  function his(n, dur, o, list, floor) { o.quiet = true; G.clip(n, dur, o); R.Ringer.set(n, list); if (floor) R.Ringer.DOWN[n] = 1; }
  function yours(n, dur, o, list) { o.quiet = true; G.clip(n, dur, o); P7[n] = list.map(function (p) { var q = { l: 0, in: 2, s: 205 }, k; for (k in p) q[k] = p[k]; return q; }); }
  var OFF = { u: [0, 1], l: 0, s: 0 };                               // no blades any more
  function bare(p) { var q = {}, k; for (k in OFF) q[k] = OFF[k]; for (k in p) q[k] = p[k]; return up(q); }
  // arms first, then a leg that is put down wrong, up, all of him sways, and the knees go
  his('bd_try', [300, 320, 260, 220, 200, 160], { fast: 0.18, snap: [0, 0, 0, 0, 0.4, 0.3] }, [
    up({ h: [-11, 8], n: [3, 18], b: -2, a: [14, 1.6], s: 2, o: [8, 1.6], u: [8], r: -30, f: [-30, 0.4], g: [-28, 0] }), up({ h: [-7, 20], n: [7, 22], b: -4, a: [15, 1.6], s: 2, o: [9, 1.6], u: [8], r: -50, f: [4, 0], g: [-22, 0] }),
    up({ h: [-3, 24], n: [3, 40], b: -3, a: [16, 14], s: -50, o: [-10, 20], u: [-150], r: -20, f: [9, 0], g: [-10, 0] }), up({ h: [-4, 25], n: [-5, 43], b: 1, a: [15, 33], s: -20, o: [-20, 34], u: [-160], r: 14, f: [6, 1.6], g: [-7, 0] }),
    up({ h: [-1, 20], n: [5, 36], b: -3, a: [19, 24], s: -40, o: [-13, 27], u: [-140], r: -26, f: [8, 0], g: [-12, 0] }), up({ h: [-6, 11], n: [3, 25], b: -2, a: [14, 9], s: -30, o: [4, 9], u: [-40], r: -30, f: [-14, 0], g: [-18, 0] })], true);
  var KN = { h: [-7, 9], n: [2.6, 23], b: -2.6, f: [-17, 0], g: [-20, 0], a: [1.4, 30.6], o: [15, 28.6], e: -1, oe: 1, of: 1, r: -22, y: 24 };
  function kn(p) { var q = {}, k; for (k in KN) q[k] = KN[k]; for (k in p) q[k] = p[k]; return bare(q); }
  his('bd_clap', [110, 160, 200], { fast: 0.05 }, [kn({ a: [-8, 40], o: [21, 35], of: 0, n: [0, 25], b: -1, r: 20 }), kn({ n: [4, 19.6], a: [3.6, 26.4], o: [16, 22], r: -46, b: -3.6 }), kn({ n: [3.4, 21], a: [2.6, 28.6], o: [15.6, 25], r: -36 })], true);
  his('bd_ears', [700, 600, 700, 600], { loop: true, fast: 0.24 }, [kn({}), kn({ n: [3.6, 21.8], a: [2.8, 29.4], o: [16, 27], r: -30 }), kn({ n: [1.6, 23.6], a: [0, 31.4], o: [13.6, 30.4], r: -14 }), kn({ n: [2.8, 22.4], a: [1.8, 30], o: [15.2, 28], r: -26 })], true);
  his('bd_flinch', [90, 200, 300], { fast: 0.04 }, [kn({ n: [5.6, 17.6], b: -4, a: [6, 24.6], o: [17, 18], r: -58 }), kn({ n: [5, 18.6], b: -3.6, a: [5, 25.4], o: [17, 19.6], r: -50 }), kn({ n: [3.4, 21.6], a: [2.6, 29], o: [15.8, 26], r: -34 })], true);
  his('bd_look', [160, 500], { fast: 0.1 }, [kn({ n: [1, 24], a: [-2.6, 32.6], o: [11, 34.6], r: 14 }), kn({ n: [0, 24.6], b: -1.4, a: [-5.4, 32], o: [7.4, 37], r: 34 })], true);
  // it has stopped. One hand comes away, and he waits for the blow; then the other. He turns his head after a sound that is not there
  his('bd_open', [420, 380, 420, 420, 700], { fast: 0.24 }, [kn({ n: [2, 23.4], a: [0.4, 31.4], o: [14, 30], r: -14 }), kn({ n: [1.4, 24], a: [-0.4, 32], o: [20, 23], r: -4 }), kn({ n: [1, 24.4], b: -1.6, a: [2, 24], o: [18, 14], of: 0, r: 8 }), kn({ n: [0.6, 25], b: -1, a: [8, 12], o: [13, 9], of: 0, r: 26, y: -14 }), kn({ n: [0, 25.4], b: -0.8, a: [8, 5], o: [11, 8], of: 0, r: 38, y: 10 })], true);
  his('bd_hope', [900, 900], { loop: true, fast: 0.2 }, [kn({ n: [0, 25.4], b: -0.8, a: [8, 5], o: [11, 8], of: 0, r: 38, y: 10 }), kn({ n: [0.4, 25], b: -1, a: [8, 5], o: [11, 8], of: 0, r: 34, y: 10 })], true);
  his('bd_stand', [320, 320, 420], { fast: 0.18 }, [kn({ h: [-5, 13], n: [7, 26], b: -3, a: [13, 4], o: [9, 5], of: 0, r: -16, f: [4, 0], g: [-14, 0], y: 0 }), bare({ h: [-3, 24], n: [4, 41], b: -2.6, f: [6, 0], g: [-7, 0], a: [13, 24], o: [-6, 26], r: -12 }), bare({ h: [-0.6, 27], n: [1, 45.4], b: -0.6, f: [4.6, 0], g: [-4.6, 0], a: [5, 18], o: [-4, 18], r: 4 })], true);
  // a man walks. The arms are still too long for it
  his('bd_walk', [150, 150, 150, 150, 150, 150], { loop: true, fast: 0.14, go: [44, 0] }, [
    bare({ h: [0, 26], n: [2, 44], b: -1, f: [11, 0], g: [-9, 1.6], a: [-7, 19], o: [9, 20], r: 2 }), bare({ h: [0, 27], n: [2, 45], b: -1, f: [3, 0], g: [-5, 5], a: [-2, 17], o: [4, 17], r: 4 }), bare({ h: [0, 27], n: [2.4, 45], b: -1, f: [-5, 0], g: [5, 4.6], a: [5, 18], o: [-3, 18], r: 4 }),
    bare({ h: [0, 26], n: [2, 44], b: -1, f: [-9, 1.6], g: [11, 0], a: [9, 20], o: [-7, 19], r: 2 }), bare({ h: [0, 27], n: [2, 45], b: -1, f: [-5, 5], g: [3, 0], a: [4, 17], o: [-2, 17], r: 4 }), bare({ h: [0, 27], n: [2.4, 45], b: -1, f: [5, 4.6], g: [-5, 0], a: [-3, 18], o: [5, 18], r: 4 })], true);
  // the rope in his hand, his feet hang down: he faces you across the bell, his free palm on the bronze; and up
  his('bd_take', [240, 260], { fast: 0.16 }, [bare({ h: [-1, 27], n: [1, 45.6], b: 0.6, f: [4, 0], g: [-5, 0], a: [4, 60], e: 1, o: [-4, 20], r: 22 }), bare({ h: [-1.6, 28], n: [0, 47], b: 0.4, f: [1, 1], g: [-3, 0], a: [3, 72], e: 1, o: [-5, 21], r: 26 })], true);
  his('bd_drawn', [900, 900], { loop: true, fast: 0.3 }, [bare({ h: [-1.6, 29], n: [0, 48.4], b: 0.4, f: [-1, 2], g: [-4, 0], k: [1, 1], a: [2.6, 75], e: 1, o: [-6, 23], r: 20 }), bare({ h: [-2, 29], n: [0, 48.4], b: 0.6, f: [-2.4, 2], g: [-5.4, 0.6], k: [1, 1], a: [2.6, 75], e: 1, o: [-7, 24], r: 24 })], true);
  his('bd_touch', [300, 1200], { fast: 0.24 }, [bare({ h: [-1.6, 29], n: [0.6, 48.4], b: 0, f: [-1, 2], g: [-4, 0], k: [1, 1], a: [2.6, 75], e: 1, o: [14, 38], of: 0, r: 4 }), bare({ h: [-1.8, 29], n: [1, 48.2], b: -0.2, f: [-1.6, 2], g: [-5, 0], k: [1, 1], a: [2.6, 75], e: 1, o: [24, 42], of: 0, r: -4 })], true);
  // struck in the chest by the lip of the bell: off his knees, folded round it, thrown over backwards, and head down
  his('bd_struck', [60, 110, 120, 110], { fast: 0.02, snap: [0.3, 0, 0, 0] }, [
    bare({ h: [-9, 17], n: [-1, 29], b: 5, f: [6, 6], g: [2, 1], a: [22, 31], o: [20, 25], r: -30, e: 1, oe: 1 }), bare({ h: [-8, 24], n: [-10, 40], b: 4, f: [13, 21], g: [9, 13], a: [17, 45], o: [12, 40], r: 0, e: 1, oe: 1 }),
    bare({ h: [-3, 38], n: [-15, 36], b: 3, f: [13, 47], g: [15, 37], a: [-4, 57], o: [-14, 56], r: 70, e: 1, oe: 1 }), bare({ h: [0, 50], n: [-9, 35], b: 2, f: [4, 73], g: [10, 61], a: [-22, 22], o: [-26, 30], r: 130 })], true);
  function hung(p) { var q = { l: 0, u: [0, 1], s: 0 }, k; for (k in p) q[k] = p[k]; return q; }
  his('bd_jerk', [120, 160, 200], { fast: 0.04 }, [hung({ h: [0, 55], n: [0, 35], a: [-9, 7], o: [7, 6], r: 180 }), hung({ h: [0, 58], n: [1, 40], a: [-14, 18], o: [13, 17], r: 176 }), hung({ h: [0, 56], n: [0.6, 37], a: [-6, 13], o: [8, 14], r: 184 })]);
  his('bd_hung', [700, 700], { loop: true, fast: 0.2 }, [hung({ h: [-2, 56.6], n: [2, 39], b: -1.4, a: [4, 30.6], o: [9, 31], of: 1, e: 1, oe: 1, r: 204, y: 120 }), hung({ h: [-2.4, 57], n: [2.6, 40], b: -2, a: [5, 32], o: [10, 32.6], of: 1, e: 1, oe: 1, r: 212, y: 126 })]);
  his('bd_wince', [90, 220, 260], { fast: 0.04 }, [hung({ h: [-5, 60], n: [6, 49], b: -4, a: [11, 43], o: [15, 46], of: 1, e: 1, oe: 1, r: 246, g: [2, 62] }), hung({ h: [-4.6, 59.6], n: [5, 47], b: -3.6, a: [10, 41], o: [14, 43], of: 1, e: 1, oe: 1, r: 240, g: [1, 63] }), hung({ h: [-2.4, 57], n: [2.6, 40], b: -2, a: [5, 32], o: [10, 32.6], of: 1, e: 1, oe: 1, r: 212 })]);
  // you: one hand on your rope, the other flat on the bronze; dragged; and with both hands at its lip
  var RP = { o: [6.2, 29], of: 1, fg: 1 };
  function rp(p) { var q = {}, k; for (k in RP) q[k] = RP[k]; for (k in p) q[k] = p[k]; return q; }
  yours('bd_reach', [120, 120], { fast: 0.08 }, [rp({ h: [-3, 11], n: [-1, 19.8], b: 0.6, f: [4, 3], g: [-4, -1], a: [-4, 20], r: 8 }), rp({ h: [-2.6, 11.4], n: [1.6, 20], b: 0, f: [6, 6], g: [-6, 1], a: [13.6, 23], r: 8 })]);
  yours('bd_palm', [420, 420], { loop: true, fast: 0.12 }, [rp({ h: [-2.6, 11], n: [0.6, 20], b: 0.2, f: [2, 0], g: [-3, -2], a: [13.6, 23], r: 8 }), rp({ h: [-3.4, 11.2], n: [0, 20.2], b: 0.4, f: [-1, 0], g: [-6, -0.6], a: [13.6, 23], r: 12 })]);
  yours('bd_down', [500], { fast: 0.3 }, [rp({ h: [-2.4, 11], n: [1, 19.8], b: -0.4, f: [2, 0], g: [-2.6, -2], a: [13.6, 23], r: -30 })]);      // you look down at him
  yours('bd_no', [200, 260, 260, 260, 300], { fast: 0.1 }, [-70, 70, -70, 60, 0].map(function (t) { return rp({ h: [-2.4, 11], n: [1 + t * 0.02, 19.8], b: -0.4, f: [2, 0], g: [-2.6, -2], a: [13.6, 23], r: -26 + M.abs(t) * 0.2, t: t, y: t * 0.7 }); }));
  yours('bd_haul', [180, 420], { fast: 0.1 }, [{ h: [-1, 10], n: [1, 18.6], b: 0, f: [2, -1], g: [-3, -3], a: [6, 28.6], o: [8, 29.6], of: 1, fg: 1, r: 4 }, { h: [-7, 9], n: [-3, 17.6], b: 1, f: [-1, -2], g: [-6, -3.4], a: [5, 29], o: [7.4, 30], of: 1, fg: 1, r: 22 }]);

  // ================================================================ what is drawn besides the bodies
  function rig(a) { return G.stateOf(a); }
  function pt(a, i) { var s = rig(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; }      // 11 the sword hand, 16 the other, 2 the neck
  function fill(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(q * 2) / 2)); }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; for (i = 0; i <= n; i++) fill(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w); }
  function cord(g, m, x0, y0, x1, y1, bow) { var z = B().k > 1 ? B().k : 1, n = M.round((y1 - y0) * z), i, x, e = 1 / z; if (!(n > 0) || n > 3000) return; for (i = M.max(0, M.round(-y0 * z)); i < n; i++) { x = M.round((x0 + (x1 - x0) * i / n + M.sin(i / n * PI) * bow) * z) / z; g.fillStyle = R.Pal.hex[m[0]]; g.fillRect(x - 2 * e, y0 + i / z, 5 * e, e); if (i % 5 < 3) { g.fillStyle = R.Pal.hex[i % 5 === 1 ? m[6] : m[4]]; g.fillRect(x + (i % 5 - 1) * e, y0 + i / z, 2 * e, e); } } }
  function hang(S) {
    var st = S.st, Q = S.bd = { rope: null, stick: null, knives: S.bd ? S.bd.knives : [], flow: null, drops: [], end: null, lift: 0, t: st.clock };
    st.behind = function (g, ox, fy) { back(S, Q, g, ox, fy); }; st.front = function (g, ox, fy) { front(S, Q, g, ox, fy); }; return Q;
  }
  function back(S, Q, g, ox, fy) {
    var i, q, p, m = ST.ramp(), P = S.P, x, y, u, w, t = S.st.clock;
    if (Q.stick) { q = B().at(S, Q.stick[0], Q.stick[1]); p = pt(P, 11); P.x += q[0] - p.x; P.y += q[1] - p.y; P.px = P.x; }      // your palm stays where it is on the bell
    if (Q.lift && S.o.rope.end) { p = pt(S.V, 11); S.o.rope.end[0] = p.x; S.o.rope.end[1] = -p.y + 3; }                                 // his hand is in the noose
    B().ropes(S, g, ox, fy);
    if ((q = Q.rope)) {
      if (q.on) { p = pt(P, 16); q.tx += (p.x - q.tx) * 0.12; cord(g, m, q.x - ox, fy - 330, p.x - ox, fy + p.y, 0); if (p.y < -24) cord(g, m, p.x - ox, fy + p.y, q.tx - ox, fy - 14, 0); }
      else { x = q.x + M.sin((t - q.t0) * 2.4) * q.sway * M.exp(-(t - q.t0) * 0.6); cord(g, m, q.x - ox, fy - 330, x - ox, fy - 16, 0); }
    }
    for (i = 0; i < Q.knives.length; i++) { q = Q.knives[i]; if (q.vy !== undefined) { w = M.min(0.05, M.max(0, t - q.t)); q.t = t; q.vy += 420 * w; q.y += q.vy * w; q.a += q.va * w; if (q.y > -1) { q.y = -1; q.a = q.a1; q.vy = undefined; sfx('clang', 1.3 + i * 0.2, 0.5); S.kit.spark(q.x, -2, 5, -PI / 2, 2, 110, 23, 20); } }
      x = q.x - ox; y = fy + q.y; u = M.cos(q.a); w = M.sin(q.a); seg(g, INK, x - u * 4, y - w * 4, x + u * 15, y + w * 15, 3.4); seg(g, PR.bone[5], x + u * 2, y + w * 2, x + u * 14, y + w * 14, 1.4); seg(g, PR.bone[1], x - u * 4, y - w * 4, x, y, 1.6); }
  }
  function front(S, Q, g, ox, fy) {
    var t = S.st.clock, dt = M.min(0.05, M.max(0, t - Q.t)), q, i, j, u, n, x, w, k, y; Q.t = t;
    if ((q = Q.flow)) {                                               // it comes out from under the rim, to both sides, and over the edge of the boards into the shaft
      u = cl((t - q.t) / q.sec); u = 1 - (1 - u) * (1 - u); n = ST.HUES[q.hue]; w = q.w0 + (q.w1 - q.w0) * u;
      for (i = 0; i < 9; i++) { k = w * (1 - i * i * 0.008) - R.Grit.h(i, 1, 41) * 10 * u; fill(g, n[i < 1 ? 5 : 3 + (i + (t * 3 | 0)) % 2], q.x - k - ox, fy + i, k * 2, 1); }
      for (i = 0; i < 26; i++) { x = (R.Grit.h(i, 2, 41) - 0.5) * 184; if (M.abs(x) > w - 3) continue; k = cl((w - M.abs(x)) / 34); y = k * (12 + R.Grit.h(i, 3, 41) * 26); j = 1 + (R.Grit.h(i, 4, 41) * 3 | 0); fill(g, n[3], q.x + x - ox, fy + 8, j, y); fill(g, n[5], q.x + x - ox, fy + 8, 1, y * 0.7); if (k >= 1 && M.random() < dt * 0.7) Q.drops.push({ hue: q.hue, x: q.x + x, y: 8 + y, vx: 0, vy: 10, r: j, c: 4 }); }
    }
    if (EARS[S.V.clip] && !S.V.hidden) hands(S.V, g, ox, fy);
    if ((q = Q.end)) {                                                // the end of his scarf: it lies out from under the bronze
      for (i = 0; i < 16; i++) { u = i / 15; x = q.x - i * 1.5 * q.k; y = -1.6 - M.abs(M.sin(u * 5 + q.tw * 2)) * 2.2 * (1 - u * 0.4) - q.tw * M.sin(u * PI) * 6; w = i > 12 ? 1.4 : 3.4; fill(g, PR.cloth[0], x - ox - 0.5, fy + y - w / 2 - 1, 2.5, w + 2); }
      for (i = 0; i < 16; i++) { u = i / 15; x = q.x - i * 1.5 * q.k; y = -1.6 - M.abs(M.sin(u * 5 + q.tw * 2)) * 2.2 * (1 - u * 0.4) - q.tw * M.sin(u * PI) * 6; w = i > 12 ? 1.4 : 3.4; fill(g, PR.cloth[i % 5 === 3 ? 3 : 4], x - ox, fy + y - w / 2, 1.5, w); }
    }
    for (i = Q.drops.length - 1; i >= 0; i--) { q = Q.drops[i]; q.vy += 300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > 130) { Q.drops.splice(i, 1); continue; } fill(g, ST.HUES[q.hue][q.c], q.x - ox, fy + q.y, q.r, q.r + M.abs(q.vy) * 0.014); }
  }
  // white hands on a white mask: each gets its black edge and four fingers, so that at any size you see what they do
  var EARS = { bd_clap: 1, bd_ears: 1, bd_flinch: 1, bd_look: 1, bd_hung: 1, bd_wince: 1 };
  function hands(a, g, ox, fy) {
    var s = rig(a), i, j, p, c = (pt(a, 11).x + pt(a, 16).x) / 2, w = s.P[3] > s.P[1] ? -1 : 1;
    for (i = 11; i < 17; i += 5) { p = pt(a, i); j = p.x < c ? -1 : 1; seg(g, INK, p.x - ox + j * 1.5, fy + p.y - w * 5, p.x - ox - j * 0.5, fy + p.y + w * 3.4, 5.4); seg(g, PR.bone[4], p.x - ox + j * 1.5, fy + p.y - w * 4, p.x - ox + j * 0.6, fy + p.y, 2.8); for (c = 0; c < 3; c++) seg(g, PR.bone[5], p.x - ox - j * (c * 1.5 - 1.5), fy + p.y, p.x - ox - j * (c * 1.6 - 1.3), fy + p.y + w * (3.6 - M.abs(c - 1)), 1); c = (pt(a, 11).x + pt(a, 16).x) / 2; }
  }
  function drip(Q, hue, x, y, n, vx, vy) { while (n-- > 0) Q.drops.push({ hue: hue, x: x + M.random() * 6 - 3, y: y + M.random() * 6 - 3, vx: vx * (0.3 + M.random() * 0.8), vy: vy * (0.3 + M.random() * 0.8), r: 1 + M.random() * 1.6, c: 3 + (M.random() * 3 | 0) }); if (Q.drops.length > 120) Q.drops.splice(0, Q.drops.length - 120); }
  // the colour comes out of one point and goes as far as it is told (1: the whole picture)
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }
  function eye(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 4; }
  function start(S) { var k = S.kit; S.down = 0; S.busy = true; S.pace = null; S.life = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; S.P.free = S.V.free = true; k.halt(S.P); k.halt(S.V); }
  function walk(S, a, x, sp, name) { var t = M.abs(x - a.x) / sp; S.kit.play(a, name || 'walk'); a.haste = sp / (a === S.P ? 40 : 44); a.flip = x < a.x; S.kit.go(a, at(x), t, S.kit.eLin); return t; }
  function swing(S, a, sec, e) { S.o.bell.still = 1; S.o.bell.v = 0; S.o.bell.lag = S.o.bell.lag || 0; tw(S.o.bell, 'a', a, sec, e || 'io'); }

  // ================================================================ he comes down
  function* kneel(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, D = R.Ringer.DOWN, i, Q, T = S.tolled && S.tolled.side === 'p' ? S.tolled : null; S.tolled = null; k.reset(); start(S); S.bd = null; Q = hang(S); ST.set('', 0); ST.k = 0; o.page = null; B().shot = null; o.shut = o.tilt = o.dim = 0; o.yours.on = 0; V.hidden = P.hidden = false; P.airborne = false; P.flip = false; V.flip = true;
    if (P.y < 0) k.lift(P, 0, 0.2, k.eIn); if (o.over || o.high < 66 || o.high > 80) { B().lower(S, 72, 0.7); if (o.over) { yield 0.35; o.over = 0; } }
    if (!T) o.keep = null; B().free(S); o.bell.amp = 0.24; eye(S, 1.1, 180, 5); k.play(P, 'dash', 0.16); k.go(P, at(124), 0.4, k.eIO);
    if (T && !D[V.clip] && !o.rope.cut) {                             // he landed the last blow, and hangs there content. But yours was on the bell: the third toll takes his rope
      o.rope.x = 212; k.play(V, 'bl_whet'); k.go(V, 214, 0.5, B().eSwing); sfx('clang', 1.8, 0.3); yield 0.55; sfx('clank', 0.5, 0.6); k.play(V, 'bl_curl', 0.3, 0, 2); yield 0.35;
      yield* B().knell(S, T.k, 'p', 3, function () { B().cut(S); k.go(V, 210, 0.4, k.eOut); V.white = 30; }); T = null; k.puff(V.x - 8, -60, true); k.puff(V.x + 14, 60, true); yield 0.5;
    } else if (!D[V.clip] && !o.rope.cut) {                           // two strands, and then the third
      o.rope.x = 212; k.play(V, 'stagger', 0.9); k.go(V, 208, 0.5, B().eSwing); for (i = 0; i < 2; i++) { sfx('string', 0.6 - i * 0.12, 0.7); sfx('crack', 1.5 - i * 0.2, 0.5); o.rope.hum = 1; H.stone(S, V.x, -108, 3, 1); k.shake(1); yield 0.3; } k.play(P, 'idle', 0.2);
      B().cut(S); k.go(V, 206, 0.4, k.eOut); yield 0.09; sfx('hit', 0.5, 0.7); sfx('land', 0.6); k.shake(4); k.puff(V.x - 8, -60, true); k.puff(V.x + 14, 60, true); yield 0.62;
    } else { o.rope.cut = 1; V.stiff = true; if (V.y < 0) { k.lift(V, 0, 0.15, k.eIn); yield 0.15; } V.airborne = false; if (V.x < 150 || V.x > 240) k.go(V, M.max(170, M.min(228, V.x)), 0.4); if (V.clip !== 'bl_drop') k.play(V, 'bl_lie'); yield 0.5; }
    k.play(P, 'idle', 0.3); k.play(V, 'bl_lie'); eye(S, 1.4, 168, 3); sfx('hunt_breath', 0.7, 0.4); yield 0.42;
    // up on his long arms, a foot, the other. He stands. It is higher than he thought
    k.play(V, 'bd_try'); sfx('step', 0.5, 0.4); yield 0.34; k.go(V, KX + 2, 0.8, k.eIO); sfx('step', 0.42, 0.6); yield 0.36; sfx('step', 0.5, 0.6); yield 0.38; k.play(P, 'guard', 0.2, 0, 1); yield 0.1;
    if (T) yield* B().knell(S, T.k, 'p', 3, down); else { B().kick(S, 0.45, true); B().toll(S, 0.9); yield 0.16; }      // on his feet for one breath: and there is the third sfx('land', 0.5, 0.8); k.shake(2.5); k.puff(V.x + 8, 40, true); yield 0.12;
    Q.knives = [{ x: V.x - 21, y: -14, a: 0.4, va: 9, a1: PI, vy: -90, t: S.st.clock }, { x: V.x + 13, y: -16, a: 2, va: -8, a1: 0.05, vy: -60, t: S.st.clock }];
    if (!T) k.play(V, 'bd_clap'); k.halt(V); V.x = V.px = KX; yield 0.42; k.play(V, 'bd_ears'); k.play(P, 'stand'); eye(S, 1.1, 172, 2.4); S.down = 1; S.bdT = 0; S.bdA = o.bell.a; yield 0.9;
    function down() { k.play(V, 'bd_clap'); }
  }
  // it goes on ringing over him while you think
  function wait(S, dt) {
    var b = S.o.bell, V = S.V, a = S.bdA || 0; S.bdT = (S.bdT || 0) + dt; S.bdA = b.a; b.amp = 0.24;
    if (a * b.a <= 0 && S.bdT > 1.2) { S.bdT = 0; S.bdN = (S.bdN || 0) + 1; S.o.toll = 0; S.o.tollv = 0.7; sfx('bell_far', 0.86, S.bdN & 1 ? 0.5 : 0.34); S.kit.play(V, 'bd_flinch'); V.next = 'bd_ears'; V.nextT = 0.56; }
  }

  // ================================================================ BREAK: red
  function* breaks(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q, i; start(S); Q = hang(S); S.st.top = 'p';
    // up your rope, hand over hand. He does not look
    o.yours.gone = 1; Q.rope = { x: 112, tx: 112, on: 0, t0: 0, sway: 0 }; P.flip = true; k.play(P, 'dash', 0.16); k.go(P, at(104), 0.2, k.eIO); yield 0.2; P.flip = false; eye(S, 1, 172, 4); Q.rope.on = 1; sfx('leap', 1, 0.5); k.play(P, 'climb'); k.lift(P, -166, 1.15, k.eIO); P.airborne = false; for (i = 0; i < 4; i++) { sfx('string', 0.7 + i * 0.08, 0.5); yield i ? 0.27 : 0.32; }
    swing(S, 0.05, 0.4); P.y = -166; k.halt(P);
    // ONE. The end of the beam. The bell drops a hand's breadth, and now he does look
    k.go(P, at(98), 0.2, k.eOut); k.cut(P, 'ropecut', 0.3); sfx('whoosh_s', 0.8); yield 0.2; k.go(P, at(104), 0.1, k.eIn); yield 0.1; chop(S, 1); swing(S, -0.09, 0.07, 'out'); tw(o, 'high', 66, 0.07, 'in'); yield 0.09; B().toll(S, 0.5); k.play(V, 'bd_look'); H.stone(S, 170, -172, 5, 1); swing(S, 0.03, 0.5); yield 0.5;
    // a breath. TWO
    k.play(P, 'ropecut', 0.36, 0, 0); k.go(P, at(94), 0.34, k.eOut); sfx('string', 0.5, 0.6); hush(0.5); yield 0.36; k.cut(P, 'ropecut', 0.1); k.go(P, at(106), 0.1, k.eIn); yield 0.1; chop(S, 2); B().fall(S, 0.34); swing(S, 0, 0.2); yield 0.3; V.hidden = true; k.go(P, at(102), 0.5, k.eIO); yield 0.05;
    // one dull note. Under the rim it is red
    sfx('big_bell', 0.5); sfx('slam', 0.5); sfx('final_blow', 0.5, 0.7); k.kick(0, 5, 0); k.hold(0.12); for (i = -1; i < 2; i += 2) { k.puff(180 + i * 48, i * 110, true); k.puff(180 + i * 40, i * 60, true); }
    dye('break', 180, -1, 0.1, 0.5); Q.end = { x: 136, k: 1, tw: 0 }; Q.flow = { hue: 1, x: 180, w0: 44, w1: 60, sec: 1.4, t: S.st.clock }; o.crack = M.max(o.crack, 1); eye(S, 1.1, 172, 1.6); yield 0.4;
    // you let yourself down. Something knocks
    k.halt(P); P.y = -166; P.airborne = false; k.play(P, 'climb'); P.haste = 0.6; tw(P, 'y', 0, 0.86); k.go(P, at(104), 0.6); sfx('string', 0.5, 0.5); yield 0.5; knock(S, Q, 1); yield 0.36; Q.rope.on = 0; Q.rope.t0 = S.st.clock; Q.rope.sway = 5; P.y = 0; sfx('land', 1, 0.5); k.play(P, 'land', 0.24); yield 0.36; k.play(P, 'stand'); knock(S, Q, 0.5); Q.flow = { hue: 1, x: 180, w0: 60, w1: 98, sec: 2.6, t: S.st.clock }; tw(ST, 'k', 0.3, 1.2); yield 0.4; eye(S, 1.16, 166, 1.6); 
    // and you wait for the third
    yield 1.15; tw(ST, 'k', 1, 1.6, 'io'); eye(S, 1, 176, 1.4); yield 0.5; sfx('step', 0.6, 0.5); walk(S, P, 100, 18); yield 0.45; sfx('step', 0.66, 0.4); k.play(P, 'stand'); yield 0.75; ST.set('break', 1);
  }
  function chop(S, n) { var k = S.kit; sfx('cut_big', 0.8, 0.7); sfx('crack', 0.8 - n * 0.12); sfx('guard_break', 0.6, 0.6); k.spark(126, -176, 10 * n, -PI / 2, 3, 200, 23, 22); H.stone(S, 126, -174, 7 * n, -1); H.stone(S, 128, -172, 5 * n, 1); k.shake(1.5 + n); k.hold(0.04 + 0.03 * n); k.punch(0.03 * n); }
  function knock(S, Q, v) { sfx('clank', 0.45, 0.8 * v); sfx('hit', 0.35, 0.5 * v); S.kit.shake(1.6 * v); S.o.bell.still = 1; S.o.bell.a = 0.02 * v; tw(S.o.bell, 'a', 0, 0.16, 'out'); Q.end.tw = v; tw(Q.end, 'tw', 0, 0.5, 'out'); S.kit.puff(134, -40 * v, false); S.kit.puff(226, 40 * v, false); drip(Q, 1, 136, -2, 4, -40, -30); drip(Q, 1, 224, -2, 4, 40, -30); }

  // ================================================================ the palm: the same beginning for the two that stop it. q: how long it drags you, 1 or less
  function* palm(S, Q, q) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, i, a = [-0.3, 0.17, -0.08, 0]; swing(S, 0.36, 0.62, 'io'); B().toll(S, 0.6); k.play(V, 'bd_flinch'); V.next = 'bd_ears'; V.nextT = 0.5; eye(S, 1, 168, 4);
    o.yours.gone = 1; Q.rope = { x: 112, tx: 112, on: 0, t0: 0, sway: 0 }; k.play(P, 'sheathe7', 0.24, 0, 3); sfx('sheathe', 1.1, 0.6); yield 0.24; k.play(P, 'dash', 0.14); k.go(P, at(104), 0.14); P.flip = true; yield 0.14; P.flip = false; S.st.top = 'p';
    // up, and with the swing of the rope out to meet it
    Q.rope.on = 1; k.play(P, 'climb'); sfx('leap', 1, 0.6); k.lift(P, -70, 0.42, k.eOut); P.airborne = false; k.go(P, at(92), 0.42, k.eOut); yield 0.24; sfx('string', 0.8, 0.5); swing(S, -0.14, 0.42, 'in'); yield 0.18; k.play(P, 'bd_reach', 0.2); k.lift(P, -79, 0.22, k.eIO); k.go(P, at(114), 0.22, k.eIn); sfx('whoosh_f', 0.8, 0.6); yield 0.24;
    // it does not want to. It takes you with it
    k.halt(P); Q.stick = [-34, 26]; k.play(P, 'bd_palm'); sfx('hit', 0.6, 0.5); sfx('bell', 0.7, 0.8); k.shake(2.5); k.hold(0.06); i = B().at(S, -34, 26); k.spark(i[0], i[1], 8, PI, 1.6, 130, 23, 22); dye('letup', i[0], i[1], 0.045, 0.6); Q.dye = true;
    for (i = 0; i < 4; i++) { swing(S, a[i] * (i < 3 ? 1 : 0), (i ? 0.36 : 0.26) * q, i ? 'io' : 'out'); if (i) { sfx('bell_far', 0.8 - i * 0.08, 0.5 - i * 0.14); sfx('stone', 1.2 - i * 0.2, 0.3); } yield (i ? 0.36 : 0.26) * q; }
    // nothing. Not even the wind
    hush(1.6); music(null, 0.15); o.bell.amp = 0; o.bell.lag = 0; k.play(P, 'bd_down'); i = B().at(S, -34, 26); ST.x = i[0]; ST.y = i[1]; tw(ST, 'k', 0.1, 0.8);
  }

  // ================================================================ LETUP: gold
  function* letup(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q, r = o.rope; start(S); Q = hang(S); yield* palm(S, Q, 0.85); yield 0.4;
    k.play(V, 'bd_open'); eye(S, 1.15, 166, 1.8); yield 1.15; r.x = 242; r.end = [242, 190]; r.cut = 0; r.slack = 0; tw(r.end, 1, 74, 1.5, 'io'); sfx('string', 0.5, 0.25); yield 0.55;
    // he stands. He turns to it, and he walks there like anybody
    k.play(V, 'bd_stand'); sfx('step', 0.6, 0.4); tw(ST, 'k', 0.2, 2.4); eye(S, 1, 180, 2); yield 0.5; V.flip = false; yield 0.45; walk(S, V, 242, 50, 'bd_walk'); sfx('step', 0.62, 0.45); yield 0.44; sfx('step', 0.68, 0.45); yield 0.45;
    // by the hand, this time
    k.halt(V); k.play(V, 'bd_take', 0.4); yield 0.4; Q.lift = 1; sfx('string', 0.7, 0.4); V.airborne = false; k.lift(V, -47, 0.95, k.eIO); V.airborne = false; yield 0.12; k.play(V, 'bd_drawn'); yield 0.2; V.flip = true; k.play(V, 'bd_touch'); yield 0.6;
    // the bell is between you, and a hand lies on it from each side
    sfx('bell', 1.2, 0.5); k.play(P, 'bd_palm', 0.4, 0, 0); tw(ST, 'k', 1, 1.9, 'out'); music('bonfire', 2); yield 0.75;
    k.play(V, 'bd_drawn'); k.lift(V, -330, 1.7, k.eIn); V.airborne = false; sfx('string', 0.8, 0.3); yield 0.5; sfx('bell', 1.5, 0.3); yield 0.95; V.hidden = true; Q.lift = 0; r.end[1] = 330; yield 0.15; ST.set('letup', 1);
    // you let yourself down, and stand and look up after him. The light goes on opening
    tw(o, 'wide', 54, 4.5); Q.stick = null; k.halt(P); k.play(P, 'climb'); P.haste = 0.6; tw(P, 'y', 0, 0.9); k.go(P, at(106), 0.7); sfx('string', 0.5, 0.4); yield 0.9; P.y = 0; Q.rope.on = 0; Q.rope.t0 = S.st.clock; Q.rope.sway = 6; sfx('land', 1, 0.4); k.play(P, 'land', 0.24); yield 0.24; k.play(P, 'stand'); eye(S, 1.1, 150, 1);
  }

  // ================================================================ BETRAY: violet
  function* betray(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q, i, r = o.rope, p; start(S); Q = hang(S); yield* palm(S, Q, 0.8); yield 0.2;
    // no, says your head. He lets go of his ears, and looks up at you
    k.play(P, 'bd_no'); k.play(V, 'bd_open', 1.6); eye(S, 1.24, 156, 3); yield 0.3; word('"NO."'); yield 1.25; word(null); k.play(V, 'bd_hope'); sfx('bell', 1.1, 0.25); yield 0.35;
    // both hands at the lip, all your weight
    eye(S, 1, 164, 5); Q.rope.on = 0; Q.rope.t0 = S.st.clock; Q.rope.sway = 9; Q.stick = null; p = B().at(S, -44, 2); k.play(P, 'bd_haul'); k.lift(P, p[1] + 35, 0.16, k.eIO); k.go(P, at(p[0] - 7), 0.16, k.eIO); yield 0.16; k.halt(P); Q.stick = [-44, 2]; sfx('yank', 0.6, 0.7); ST.k = 0; swing(S, -0.34, 0.55, 'out'); sfx('string', 0.4, 0.8); sfx('clank', 0.5, 0.5); yield 0.55;
    // he is still looking up
    k.shake(0.6); yield 0.28;
    Q.stick = null; k.halt(P); k.play(P, 'fall'); P.airborne = false; tw(P, 'y', 0, 0.24, 'in'); k.go(P, at(106), 0.24); sfx('whoosh_s', 0.5); sfx('clank', 0.8, 0.8); swing(S, -0.16, 0.18, 'in'); tw(o, 'high', 28, 0.18, 'in'); yield 0.18;
    p = B().lip(S, 1); V.white = 40; V.hurt = 0.3; k.play(V, 'bd_struck'); k.halt(V); B().toll(S, 1.3); sfx('hit', 0.45); sfx('deathblow', 0.7, 0.8); k.spark(V.x - 6, -22, 18, 0, 1.8, 260, 23, 30); k.shake(8); k.kick(6, -2, 0); k.hold(0.2); k.punch(0.08); yield 0.03;
    k.play(P, 'crouchland'); P.y = 0; k.puff(P.x, -40, true); dye('betray', V.x - 6, -22, 0.12, 0.4); drip(Q, 3, V.x, -26, 14, 120, -120); swing(S, 0.5, 0.42, 'out'); k.hop(V, at(250), 14, 0.36, -26); V.land = ''; eye(S, 1, 182, 6); yield 0.3; if (!o.wall) { B().stair(S); B().wall(S, 1); } else H.stone(S, 254, -70, 14, -1); yield 0.06;
    // the noose was hanging there all the time
    k.halt(V); V.y = -26; V.airborne = false; V.stiff = false; r.cut = 0; r.end = null; r.slack = 0; r.x = 250; r.hum = 1; V.x = V.px = 250; k.play(V, 'bd_jerk'); sfx('yank', 0.8); sfx('string', 0.4); k.shake(4); drip(Q, 3, 236, -40, 8, 30, 40); music('bonfire', 2.5); yield 0.06;
    o.bell.still = 0; o.bell.amp = 0.22; o.bell.v = -0.45; tw(o, 'high', 74, 2.2, 'io'); k.go(V, at(256), 0.4, k.eOut); yield 0.36;
    // and it rings, and each time it rings the colour goes further
    for (i = 0; i < 2; i++) {
      yield* pass(S, i); B().toll(S, 0.95 - i * 0.15); tw(ST, 'k', i ? 1 : 0.34, i ? 1.3 : 0.5, 'out'); k.play(V, 'bd_wince'); V.next = 'bd_hung'; V.nextT = 0.52; k.go(V, at(i ? 253 : 246), 1.1, B().eSwing); drip(Q, 3, V.x, -30, 4, 0, 20);
      if (!i) { k.play(P, 'rise', 0.6); P.next = 'stand'; P.nextT = 0.6; yield 0.7; k.play(P, 'draw7', 0.7); P.next = 'stand'; P.nextT = 0.7; }
    }
    // you turn your back on it. It does not stop
    yield 0.45; sfx('step', 0.6, 0.5); walk(S, P, 99, 20); yield 0.35; k.play(P, 'stand'); yield 0.45; ST.set('betray', 1);
  }

  function word(t) { var n = R.Scenes && R.Scenes.nfight; if (n) { n.line = t; n.lineC = 0; } }      // what you say is written where his words were
  function* pass(S, n) { var b = S.o.bell, a = b.a, t = 0; while (t < 1.7) { yield 0.03; t += 0.03; if (a * b.a < 0 && t > 0.1) return; a = b.a; } }      // until it goes through the lowest point

  F.on('bell', { kneel: kneel, wait: wait, break: breaks, letup: letup, betray: betray });
})(globalThis.RIVAL = globalThis.RIVAL || {});
