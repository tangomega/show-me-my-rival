// SHOW ME MY RIVAL 2.0 - the Organ: how he comes in, the blows he wins there, and how you lose. See v2/LOOK.md, v2/ROOMS3.md.
// A = him, L = you, d the way from him to you. He never fights: he conducts, and the room hits you. All on the beat (0.4 s): hold, hold, ACCENT; before the accent there is silence.
// Clips oh_* (oh_keys and oh_flag are yours) and sounds oh_* are defined here. The room's own helpers are R.Organ (organ_place.js); a move works without them, too.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7 || !R.Grit || !R.Grit.kit) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, K = R.Grit.kit, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q = R.Pal.R7, INK = Q.night[0], BONE = Q.bone, sfx = H.sfx, cl = H.cl, B = 0.4;

  // ================================================================ sounds: pipes, wood, wind
  (function () {
    var A = R.Audio && R.Audio._kit; if (!A || !A.def || !A.S) return; var def = A.def, osc = A.osc, noise = A.noise;
    function pipe(v, t, f, dur, pk) { osc(v, 'triangle', f, t, dur, pk, { a: 0.02 }); osc(v, 'sine', f * 2, t, dur * 0.9, pk * 0.5, { a: 0.015 }); osc(v, 'sine', f * 3.01, t, dur * 0.7, pk * 0.22, { a: 0.01 }); noise(v, t, 0.06, pk * 0.35, { ft: 'bandpass', f: f * 4, q: 2 }); }
    def('oh_tone', 1, 0.4, 0, function (v, t, p) { pipe(v, t, 220 * p, 0.42, 0.8); });
    def('oh_pip', 1, 0.34, 0, function (v, t, p) { pipe(v, t, 440 * p, 0.11, 0.9); });
    def('oh_pedal', 1, 0.6, 1, function (v, t, p) { osc(v, 'sawtooth', 55 * p, t, 1.1, 0.4, { a: 0.03 }); osc(v, 'triangle', 55.6 * p, t, 1.3, 0.9, { a: 0.03 }); osc(v, 'sine', 27.5 * p, t, 1.2, 0.8, { a: 0.02 }); });
    def('oh_rap', 1, 0.5, 0, function (v, t, p) { osc(v, 'triangle', 920 * p, t, 0.04, 0.8, { f1: 520 * p }); osc(v, 'sine', 310 * p, t, 0.07, 0.6, { f1: 200 * p }); noise(v, t, 0.015, 0.7, { ft: 'highpass', f: 2400 }); });
    def('oh_stop', 1, 0.6, 0, function (v, t, p) { noise(v, t, 0.13, 0.4, { ft: 'bandpass', f: 500 * p, f1: 1100 * p, gt: 0.12, q: 3 }); osc(v, 'square', 150 * p, t + 0.12, 0.05, 0.5, { f1: 80 * p }); osc(v, 'sine', 90 * p, t + 0.12, 0.16, 0.9, { f1: 48 * p }); });
    def('oh_wind', 2, 0.55, 0, function (v, t, p) { noise(v, t, 0.8, 0.9, { ft: 'bandpass', f: 380 * p, f1: 900 * p, gt: 0.3, q: 0.7, a: 0.03 }); osc(v, 'sawtooth', 73 * p, t, 0.8, 0.35, { a: 0.02 }); osc(v, 'sawtooth', 110 * p, t, 0.7, 0.25, { a: 0.02 }); });
    def('oh_lid', 2, 0.9, 1, function (v, t, p) { var i; osc(v, 'sine', 84 * p, t, 0.7, 1, { f1: 26 }); noise(v, t, 0.2, 1, { ft: 'lowpass', f: 1400, f1: 160, gt: 0.18 }); for (i = 0; i < 6; i++) osc(v, i & 1 ? 'triangle' : 'sawtooth', [55, 58.3, 82.4, 110, 116.5, 155.6][i] * p, t, 1.6 - i * 0.1, 0.26, { a: 0.004 }); });
    def('oh_under', 1, 0.5, 0, function (v, t, p) { osc(v, 'sine', 110 * p, t, 0.5, 0.8, { a: 0.02 }); osc(v, 'sine', 62, t, 0.09, 0.7, { f1: 40 }); });
  })();
  function sm(n) { return M.pow(2, n / 12); }

  // ================================================================ poses. The baton is his sword; the other hand has the long fingers
  function clip(n, dur, op, his, yours) { if (op.quiet === undefined) op.quiet = true; G7.clip(n, dur, op); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  function p(q) { var r = { h: [0, 16.4], n: [0, 28], b: 0.8, f: [5, 0], g: [-5, 0], a: [8, 22], s: 30, o: [-5, 16], r: 0 }, i; for (i in q) r[i] = q[i]; return r; }
  // both hands high: everybody waits
  clip('oh_up', [130, 500, 500], { loop: true, loopFrom: 1, snap: [0.4, 0, 0], fast: 0.06 }, [p({ a: [8, 26], s: 40, o: [8, 24], of: 1, fg: 1 }), p({ h: [0, 17], n: [-1, 29], b: 2, a: [3, 43], s: 118, o: [13, 38], of: 1, fg: 1, r: 14 }), p({ h: [0, 17.2], n: [-1, 29.4], b: 2.2, a: [2.6, 44], s: 122, o: [13, 39], of: 1, fg: 1, r: 16 })]);
  // the downbeat: all of him goes into it
  clip('oh_down', [120, 70, 420], { contact: 1, snap: [0.7, 0, 0], fast: 0.02, quiet: false, go: [120, -200] }, [
    p({ h: [-2, 17], n: [-3, 29], b: 2.6, a: [-3, 44], s: 140, o: [10, 40], of: 1, fg: 1, r: 14 }),
    p({ h: [3, 11], n: [10, 20], b: -1.8, f: [14, 0], g: [-11, 0], a: [18, 8], s: -20, o: [-13, 30], oe: 1, fg: 1, r: -26 }), p({ h: [3, 10.6], n: [10, 19.4], b: -1.8, f: [14, 0], g: [-11, 0], a: [17, 6], s: -26, o: [-14, 32], oe: 1, fg: 1, r: -30 })]);
  // a flick of the wrist, one hand on the back
  clip('oh_flick', [60, 60, 300], { contact: 1, snap: [0.6, 0, 0], fast: 0.03 }, [p({ a: [11, 19], s: -14, o: [-7, 17] }), p({ a: [12, 32], s: 72, o: [-7, 17], n: [-0.6, 28.2], r: 8 }), p({ a: [11.4, 31], s: 60, o: [-7, 17], r: 6 })]);
  // that one. You
  clip('oh_point', [90, 60, 500], { contact: 1, snap: [0.6, 0, 0], fast: 0.03 }, [p({ a: [2, 34], s: 90, o: [-7, 17] }), p({ h: [1.6, 15.6], n: [4, 26.6], f: [9, 0], g: [-7, 0], a: [18, 26], s: -9, o: [-8, 17], r: -8 }), p({ h: [1.6, 15.6], n: [4, 26.6], f: [9, 0], g: [-7, 0], a: [18, 25.4], s: -13, o: [-8, 17], r: -10 })]);
  // the hands on keys that nobody sees: one, the other
  clip('oh_play', [100, 100, 100, 100], { loop: true, fast: 0.05 }, [p({ n: [2, 27], b: -0.6, a: [14, 26], s: 40, o: [16, 17], of: 1, fg: 1, r: -14 }), p({ n: [3, 26.6], b: -0.8, a: [15, 21], s: 24, o: [15, 27], of: 1, fg: 1, r: -10 }), p({ n: [2, 27], b: -0.6, a: [14, 17], s: 14, o: [17, 24], of: 1, fg: 1, r: -16 }), p({ n: [3, 26.6], b: -0.8, a: [15, 27], s: 44, o: [15, 19], of: 1, fg: 1, r: -8 })]);
  // five fingers through the air; and the whole hand comes down
  clip('oh_rake', [130, 300, 400], { contact: 1, snap: [0.5, 0, 0], fast: 0.04 }, [p({ h: [-2, 15], n: [-3, 26.4], b: 1.6, a: [-10, 16], s: 205, o: [-10, 33], oe: 1, fg: 1, y: 24, r: 4 }), p({ h: [2, 15], n: [6, 26], b: -0.4, f: [10, 0], g: [-8, 0], a: [-10, 15], s: 200, o: [22, 28], of: 1, fg: 1, y: -24, r: -6 }), p({ h: [2, 15], n: [6, 26], b: -0.4, f: [10, 0], g: [-8, 0], a: [-10, 15], s: 200, o: [22, 28.6], of: 1, fg: 1, y: -24, r: -6 })]);
  clip('oh_press', [80, 500], { contact: 1, snap: [0.6, 0], fast: 0.03 }, [p({ a: [-9, 16], s: 205, o: [12, 42], of: 1, fg: 1, r: 12 }), p({ h: [1, 12.6], n: [6, 22.6], b: -1.4, f: [10, 0], g: [-8, 0], a: [-11, 18], s: 200, o: [19, 9], of: 1, fg: 1, r: -26 })]);
  // the end of a tone: round, and shut
  clip('oh_fist', [90, 90, 120, 600], { contact: 2, fast: 0.04 }, [p({ a: [-8, 15], s: 205, o: [14, 32], of: 1, fg: 1 }), p({ a: [-8, 15], s: 205, o: [8, 41], of: 1, fg: 1, r: 10 }), p({ a: [-8, 15], s: 205, o: [14, 30], of: 1, r: -4 }), p({ a: [-8, 15], s: 205, o: [13.4, 29.6], of: 1, r: -8 })]);
  clip('oh_palm', [120, 60, 420], { contact: 1, snap: [0.7, 0, 0], fast: 0.02 }, [p({ h: [-3, 14], n: [-5, 25], b: 1.8, a: [-12, 17], s: 200, o: [2, 25], of: 1, fg: 1 }), p({ h: [5, 12.6], n: [11, 23], b: -0.6, f: [15, 0], g: [-11, 0], a: [-10, 20], s: 190, o: [26, 26], of: 1, fg: 1, r: -10 }), p({ h: [5, 12.6], n: [11, 23], b: -0.6, f: [15, 0], g: [-11, 0], a: [-10, 20], s: 190, o: [25, 27], of: 1, fg: 1, r: -8 })]);
  // a stop: the hand on the knob; out with it, with his whole back
  clip('oh_pull', [120, 100, 400], { contact: 1, snap: [0.5, 0, 0], fast: 0.03 }, [p({ h: [2, 15], n: [5, 26], a: [-10, 16], s: 205, o: [18, 25], of: 1, f: [9, 0] }), p({ h: [-4, 13], n: [-9, 23], b: 2, f: [8, 0], g: [-10, 0], a: [-15, 15], s: 200, o: [3, 24], of: 1, r: 8 }), p({ h: [-4, 12.8], n: [-9, 22.6], b: 2, f: [8, 0], g: [-10, 0], a: [-15, 15], s: 200, o: [2.4, 24], of: 1, r: 10 })]);
  clip('oh_rap', [70, 70, 200], { contact: 1, snap: [0.4, 0, 0], fast: 0.03 }, [p({ a: [11, 27], s: 40 }), p({ a: [13, 21], s: -10, n: [1.6, 27.6], r: -8 }), p({ a: [12.6, 22], s: -2, r: -6 })]);
  clip('oh_curtsy', [200, 200, 600, 600], { loop: true, loopFrom: 2, fast: 0.08 }, [p({ a: [-9, 19], s: 206, o: [4, 21], of: 1, r: 10 }), p({ h: [-4, 14.6], n: [4.6, 22], b: -1.2, f: [9, 0], g: [-7, 0], a: [-13, 20], s: 176, o: [6, 15], of: 1, r: -22 }), p({ h: [-7, 13.2], n: [6.4, 16], b: -1.8, f: [11, 0], g: [-8, 0], a: [-15, 26], s: 150, o: [5, 10], of: 1, r: -42 }), p({ h: [-7, 13], n: [6.8, 15.4], b: -1.9, f: [11, 0], g: [-8, 0], a: [-15, 26.6], s: 147, o: [5, 9.6], of: 1, r: -46 })]);
  // one leaf goes over
  clip('oh_page', [160, 160, 300], { fast: 0.08 }, [p({ a: [-9, 15], s: 205, o: [16, 24], of: 1, fg: 1, r: -10 }), p({ a: [-9, 15], s: 205, o: [8, 37], of: 1, fg: 1, r: 2 }), p({ a: [-9, 15], s: 205, o: [-6, 27], fg: 1, r: -4, y: 20 })]);
  // bent over you from behind, with both arms: his hands on yours
  clip('oh_over', [260, 260, 260], { loop: true, loopFrom: 1, fast: 0.12 }, [p({ h: [-4, 15], n: [4, 25], b: -1.2, f: [4, 0], g: [-9, 0], a: [14, 14], l: 0, o: [18, 12], of: 1, fg: 1, r: -24 }), p({ h: [-3, 12.6], n: [9, 19.6], b: -2, f: [5, 0], g: [-10, 0], a: [20, 4], l: 0, o: [25, 1.4], of: 1, fg: 1, r: -36 }), p({ h: [-3, 12.4], n: [9, 19.2], b: -2, f: [5, 0], g: [-10, 0], a: [20, 1.6], l: 0, o: [25, 5], of: 1, fg: 1, r: -32 })]);
  // you: set down at the keys. 0 wake up, 1 the right hand, 2 the left hand, 3 looking up into it, 4 sunk
  clip('oh_keys', [300, 300, 300, 600, 600], { fast: 0.07 }, null, [
    { h: [-5, 6], n: [-1, 14.6], b: -1, f: [5, 0], g: [-10, 0], a: [6, 6], l: 0, in: 2, o: [9, 5], of: 1, fg: 1, r: -24 }, { h: [-5, 6], n: [1.6, 13.6], b: -1.2, f: [5, 0], g: [-10, 0], a: [12, 0.6], l: 0, in: 2, o: [12, 7], of: 1, fg: 1, r: -16 },
    { h: [-5, 6], n: [1, 13.8], b: -1.2, f: [5, 0], g: [-10, 0], a: [9, 7], l: 0, in: 2, o: [16, 0.6], of: 1, fg: 1, r: -10 }, { h: [-5, 6.4], n: [-2, 15.4], b: 1, f: [5, 0], g: [-10, 0], a: [10, 1], l: 0, in: 2, o: [14, 1], of: 1, fg: 1, r: 26 }, { h: [-5, 5.4], n: [3, 11.4], b: -2.4, f: [5, 0], g: [-10, 0], a: [11, 0.6], l: 0, in: 2, o: [15, 0.6], of: 1, fg: 1, r: -40 }]);
  // you: the sword is in the floor, and you are the flag on it
  clip('oh_flag', [90, 90, 90], { loop: true, fast: 0.06 }, null, [0, 1, 2].map(function (i) { return { h: [-8, 13 + i], n: [2, 14 - i * 0.6], b: [1.4, -0.6, -1.6][i], f: [-19, 15 + [0, 4, 1][i]], g: [-18, 9 + [4, 0, 2][i]], a: [11, 11], s: -86, w: [12, 11], o: [10, 9], of: 1, r: -20 }; }));

  // ================================================================ shared words
  var S, k, st, cam, o, tws = [];
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; tws.length = 0; }
  function to(q, key, v, sec, e) { for (var i = tws.length - 1; i >= 0; i--) if (tws[i].q === q && tws[i].key === key) tws.splice(i, 1); if (!(sec > 0)) { q[key] = v; return; } tws.push({ q: q, key: key, a: q[key] || 0, b: v, t: 0, d: sec, e: e || k.eIO }); }
  function tick(dt) { var i, w, u; S.P.drift = S.V.drift = 0; for (i = tws.length - 1; i >= 0; i--) { w = tws[i]; w.t += dt; u = M.min(1, w.t / w.d); w.q[w.key] = w.a + (w.b - w.a) * w.e(u); if (u >= 1) tws.splice(i, 1); } }
  function room(f, a, b, c) { var O = R.Organ; return O && O[f] ? O[f](S, a, b, c) : null; }
  function key(x, v) { room('key', x); if (v) sfx('oh_tone', v, 0.7); }
  function add(cell, id, flags, fn) {
    F.add('organ', cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); s.fx.hook = tick; s.fatal = !!c.fatal; var sh = st.shape;
      c.note = !!room('sounds', cell);                       // is this the note that is next? Then the great pipe answers
      try { yield* fn(c, A, L, d); } finally { tws.length = 0; o.hush = 0; o.dim = 0; o.up = {}; st.shape = sh || null; }
    });
  }
  // the blow, and with it the pipe or only a dry chord
  function land(c, d, cell) { to(o, 'dim', 0, 0.12); H.land(c, S, d); o.hush = 0; if (c.note) { k.shake(7); k.punch(0.1); sfx('oh_pedal', cell === 'S' ? 0.8 : cell === 'G' ? 1 : 1.5, 1); } else room('chord', cell, 0.6); }
  function over(f) { st.shape = f ? { draw: function () { /* only what lies over all */ }, update: function () { /* nothing of its own */ }, over: f } : null; }
  function live(g, a, ox, fy, mode, c) { R.Art.live7(g, a, a.x - ox, fy + a.y, st.clock, mode || 0, c || 0); }
  function v3() { return M.floor(R.Engine.real * 6) % 3; }
  function rag(i, j) { return R.Grit.h(i, j, 40 + v3()); }
  function tap(L, y, dir, big) { L.white = 30; L.hurt = 0.1; k.hold(big ? 0.06 : 0.03); k.kick(dir * (big ? 6 : 2.5), big ? 3 : 0.6); k.shake(big ? 3.4 : 1.4); k.spark(L.x - dir * 5, y, big ? 14 : 6, dir > 0 ? -0.4 : PI + 0.4, 1.4, 240, 23, 21); if (big) k.blood(L.x, y, 4, dir > 0 ? -0.5 : PI + 0.5); }
  function thud(L, v, tone) { H.ground(L, k); room('key', L.x); k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(L.x - 7, -70, true); k.puff(L.x + 7, 70, true); k.hit.dust(L.x, 0, 0.3 + 0.6 * v); sfx('land', 0.9 - 0.3 * v, 0.8); if (tone) sfx('oh_tone', tone, 0.8); }
  // where you come to lie: the fight goes on from there
  function far(d, by, L) { S.go(S.mid + d * by); return cl(M.max(d * (S.mid + d * 33), d * (L.x + d * 26)) * d, 36, 324); }
  function* up(L, d, clip) { if (S.fatal) { yield 0.2; return; } L.flip = d > 0; k.play(L, clip || 'rise', 0.3); yield 0.28; }
  // a dry white stroke through the air, thicker in the middle, broken where the brush ran out
  function brush(g, x0, y0, x1, y1, w, c, seed) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) / 3)), i, u, q, flat = M.abs(x1 - x0) > M.abs(y1 - y0); for (i = 0; i <= n; i++) { u = i / n; if (rag(i, seed) < 0.07) continue; q = M.max(1, w * (0.6 + 0.6 * rag(i >> 1, seed + 1))); if (flat) K.fill(g, c, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - q / 2, 4, q); else K.fill(g, c, x0 + (x1 - x0) * u - q / 2, y0 + (y1 - y0) * u, q, 4); } }
  function rest() { o.hush = 1; o.sound = 0; for (var b in o.burst) o.burst[b] = 0; sfx('hunt_silence', 1, 0.45); }                              // nothing sounds, and so nothing shines

  // ================================================================ S: his Strike beats your Feint. Low and hard
  // Seven stitches on sixteenths climb you from the knee to the throat; then a rest, in which you hang in the air and nothing sounds; then the downbeat, and the key goes down with you on it.
  add('S', 'sixteenths', '', function* (c, A, L, d) {
    var i, y, x, end, n = 7, sc = [0, 2, 3, 5, 7, 8, 11], marks = [];
    S.fx.back.push(function (g, ox, fy) { for (var i = 0; i < marks.length; i++) brush(g, marks[i][0] - ox - 9 * d, fy + marks[i][1], marks[i][0] - ox + 13 * d, fy + marks[i][1] - 2, 2, BONE[5], i * 7); });
    H.near(S, 1.35); k.play(L, 'dash', 0.1); L.trail = 0.2; k.go(L, A.x + d * 58, 0.2, k.eIO); k.play(A, 'thrust', 0.2, 0, 0); sfx('whoosh_f', 1.3, 0.5); yield 0.2; k.play(L, 'feint', 0.3, 0, 2);
    for (i = 0; i < n; i++) {
      y = -6 - i * 3.8; x = L.x; k.cut(A, i & 1 ? 'thrust' : 'oh_point', 0.045); A.trail = 0.05; k.go(A, x - d * 50, 0.05, k.eOut); yield 0.045; marks.push([x + d * 5, y]);
      tap(L, y, d); sfx('oh_pip', sm(sc[i] - 5), 1); k.sfx('hit', 1.2 + i * 0.06, 0.4, undefined, 'p'); k.play(L, ['swept', 'gutted', 'hit', 'twisted', 'hit', 'launch', 'launch'][i], 0.12, 0, 1); L.y = i > 4 ? (4 - i) * 3 : 0; L.airborne = i > 4; L.sink = i > 4; k.go(L, x + d * 7, 0.06, k.eOut); key(L.x + d * 7); yield 0.055;
    }
    // the rest
    rest(); k.play(L, 'undone', 0.6, 0, 1); L.airborne = true; L.sink = true; k.lift(L, -15, 0.3, k.eOut); k.play(A, 'oh_up'); k.go(A, L.x - d * 56, 0.2, k.eIO); H.near(S, 1.45, L.x - d * 24); yield 0.44;
    k.cut(A, 'oh_down', 0.09); yield 0.09; marks.length = 0; H.near(S, 1); end = far(d, 15, L); land(c, d, 'S'); L.y = 0; L.flip = d > 0; k.play(L, 'slam', 0.05, 1, 1); thud(L, 1, 0.5); sfx('stone', 0.6, 0.6); k.ring(L.x, 0, 46, 0.24, 0.28, 23, 4); yield 0.2;
    // the key comes up again, and has you on it
    k.play(L, 'flip', 0.34, 1, 5); sfx('oh_pip', 0.5, 0.6); L.trail = 0.2; k.hop(L, end, 24, 0.36); L.land = 'land'; yield 0.14; k.play(A, 'oh_curtsy', 0.4, 0, 2); yield 0.24; key(end, 0.75); k.puff(end, d * 40, false); yield 0.2;
  });

  // He rakes five lines through the air with five fingers. You leap into them, and you are the note: he moves you from line to line, up, down, up, and draws the bar line through you.
  add('S', 'stave', 'h', function* (c, A, L, d) {
    var LN = [-14, -27, -40, -53, -66], q = { r: 0, sag: 0, fall: 0, bar: 0 }, x0 = A.x + d * 20, on = -1, X = A.x + d * 84, i, end, walk = [1, 3, 2, 4], cut = 0;
    S.fx.back.push(function (g, ox, fy) {
      var i, j, x, y, u, w, l = 230 * q.r, e, n; if (q.r <= 0) return;
      for (n = 0; n < 2; n++) for (i = 0; i < 5; i++) { e = l - M.abs(i - 2) * 9; for (j = 0; j < e; j += 3) {
        x = x0 + d * j; u = (x - X) / 26; w = i === on ? q.sag * M.exp(-u * u) : 0; y = LN[i] + w + M.sin(j * 0.05 - st.clock * 9 + i) * 1.2 * (1 + q.sag * 0.1); if (cut) { u = d * (x - X); if (M.abs(u) < 5) continue; y += q.fall * q.fall * (46 + 22 * i) + (u > 0 ? 1 : -1) * q.fall * u * 0.2; if (y > 2) continue; } if (rag(j, i) < 0.06 + q.fall * 0.5) continue;
        if (n) K.fill(g, BONE[5], x - ox - 2, fy + y - 1, 4, rag(j >> 3, i + 9) > 0.3 ? 2 : 1); else K.fill(g, INK, x - ox - 3, fy + y - 3, 5, 6); } }
    });
    S.fx.back.push(function (g, ox, fy) { var x = X + d * 20 - ox; if (q.bar > 0) { brush(g, x, fy - 124, x, fy - 124 + 124 * q.bar, 14, INK, 75); brush(g, x - 7 * d, fy - 112, x - 7 * d, fy - 112 + 112 * q.bar, 2.4, BONE[5], 60); brush(g, x, fy - 120, x, fy - 120 + 120 * q.bar, 8, BONE[5], 70); } });      // it comes down at your back, and he drives you against it
    H.near(S, 1.05); k.play(L, 'tell_F', 0.3, 0, 2); k.go(L, L.x + d * 4, 0.2); k.cut(A, 'oh_rake', 0.18); yield 0.14; to(q, 'r', 1, 0.26, k.eOut); sfx('whoosh_s', 1.4, 0.8); for (i = 0; i < 5; i++) sfx('oh_pip', sm(i * 3 - 12), 0.4); k.play(L, 'leap', 0.1); yield 0.1;
    k.hop(L, X, 26, 0.24, -20); L.trail = 0.2; k.play(L, 'spincut', 0.24, 0, 2); sfx('leap', 1.1, 0.6); yield 0.22;
    // caught
    k.halt(L); L.airborne = true; L.sink = true; L.x = L.px = X; L.y = LN[1] + 8; on = 1; q.sag = 11; to(q, 'sag', 4, 0.2, k.eOut); L.flip = d > 0; k.play(L, 'w2_held'); tap(L, L.y - 16, d); sfx('string', 0.7, 0.9); sfx('oh_tone', sm(-5), 1); H.near(S, 1.2, X - d * 26); k.play(A, 'oh_flick', 0.1, 0, 0); yield 0.26;
    for (i = 1; i < 4; i++) { k.cut(A, 'oh_flick', 0.05); yield 0.05; on = walk[i]; q.sag = i === 2 ? 9 : -9; to(q, 'sag', 4, 0.16, k.eOut); k.lift(L, LN[on] + 8, 0.08, k.eOut); L.airborne = true; L.trail = 0.1; L.hurt = 0.06; sfx('oh_tone', sm([0, 3, -1, 7][i]), 1); sfx('string', 0.9 + i * 0.15, 0.5); k.shake(1.6); yield i === 3 ? 0.2 : 0.17; }
    // the bar line
    rest(); k.play(A, 'oh_up'); k.go(A, X - d * 46, 0.3, k.eIO); H.near(S, 1.35, X - d * 18); yield 0.38; k.cut(A, 'oh_down', 0.07); to(q, 'bar', 1, 0.07, k.eIn); yield 0.07;
    cut = 1; on = -1; to(q, 'fall', 1, 0.5, k.eLin); H.near(S, 1); land(c, d, 'S'); sfx('cut_big', 0.8, 1); sfx('string', 0.4, 1); end = far(d, 22, L); L.flip = d > 0; k.play(L, 'launch', 0.2, 0, 1); L.airborne = true; k.go(L, X + d * 9, 0.05, k.eOut); yield 0.09; k.kick(d * 5, 0); k.spark(X + d * 16, L.y - 14, 8, d > 0 ? PI : 0, 2, 160, 23, 21); k.lift(L, 0, 0.18, k.eIn); yield 0.18;
    L.sink = false; k.play(L, 'slam', 0.05, 1, 1); thud(L, 1, 0.5); to(q, 'bar', 0, 0.2); yield 0.08; k.play(L, 'tumble', 0.4, 1, 4); L.skid = 0.4; k.go(L, end, 0.42, k.eOut); for (i = 0; i < 4; i++) { key(L.x + d * 6, sm(-3 - i * 4)); yield 0.1; } k.play(A, 'oh_page', 0.4); yield* up(L, d);
  });

  // ================================================================ G: his Guard beats your Strike. Broad and open
  // You strike, and he conducts it: his baton lies on your blade and beats four with it, down, in, out, up. He shuts his hand, and your arm stops in the air. Then the open palm.
  add('G', 'beatsfour', '', function* (c, A, L, d) {
    var X = A.x, hx = X + d * 34, pts = [[2, -96], [4, -10], [-20, -44], [26, -50], [4, -104]], q = { n: 0 }, i, end, seg = 0, cl4 = ['strike', 'spin', 'slash2', 'uppercut'];
    // what the point of his baton has drawn: the figure every conductor beats
    S.fx.back.push(function (g, ox, fy) { var i, a, b, u, m, n, x, y, w; for (n = 0; n < 2; n++) for (i = 0; i < 4 && i < q.n; i++) { a = pts[i]; b = pts[i + 1]; u = M.min(1, q.n - i); for (m = 0; m < u; m += 0.022) { x = a[0] + (b[0] - a[0]) * m; y = a[1] + (b[1] - a[1]) * m + M.sin(m * PI) * (i === 1 || i === 2 ? 13 : 0); w = 2 + 3 * M.sin(m * PI) * (0.7 + 0.6 * rag(m * 12 | 0, i)); if (rag(i * 9 + (m * 24 | 0), 8) < 0.08) continue; K.fill(g, n ? BONE[5] : INK, hx + d * x - ox - w / 2 - (n ? 0 : 2), fy + y - w / 2 - (n ? 0 : 2), n ? w : w + 5, n ? w : w + 5); } } });
    H.near(S, 1.35); to(o, 'dim', 1, 0.22); k.play(A, 'oh_up', 0.2, 0, 1); k.cut(L, 'strike', 0.22); L.trail = 0.2; k.go(L, X + d * 60, 0.22, k.eIn); yield 0.2; k.tink(c, 8, 0, -44);
    for (i = 0; i < 4; i++) {
      to(q, 'n', i + 1, 0.12, k.eOut); k.play(A, ['oh_point', 'oh_flick', 'oh_point', 'oh_up'][i], 0.12, 0, 1); A.flip = d < 0; k.cut(L, cl4[i], 0.12); L.trail = 0.12; k.go(L, X + d * [58, 70, 56, 60][i], 0.14, k.eIO); if (i === 3) { L.airborne = true; k.lift(L, -9, 0.14, k.eOut); }
      yield 0.12; sfx('clash_s', 1.2 + [0, 0.15, 0.25, 0.5][i], 0.5); sfx('oh_tone', sm([-12, -5, -8, 0][i]), 0.9); k.spark(hx + d * pts[i + 1][0], pts[i + 1][1], 5, -PI / 2, 3, 150, 23, 21); if (i < 3) key(L.x); k.shake(1.2); L.hurt = 0.04; yield i === 3 ? 0.06 : 0.1;
    }
    // shut. Nothing moves
    k.halt(L); k.play(A, 'oh_fist', 0.2, 0, 3); yield 0.12; rest(); sfx('lock', 0.8, 0.5); k.play(L, 'uppercut', 0.01, 3, 3); L.y = -9; L.airborne = true; H.near(S, 1.55, (X + L.x) / 2); yield 0.4;
    k.cut(A, 'oh_palm', 0.07); k.go(A, L.x - d * 58, 0.07, k.eIn); yield 0.07; H.near(S, 1); q.n = 0; land(c, d, 'G'); sfx('shove', 0.6, 1); k.ring(L.x - d * 6, L.y - 18, 40, 1, 0.24, 23, 4); end = far(d, 24, L);
    // away over the keys on your heels: a whole run of them, high to low
    L.y = 0; L.airborne = false; L.flip = d > 0; k.play(L, 'deflect', 0.6, 0, 4); L.skid = 0.5; L.trail = 0.3; i = L.x; k.go(L, end, 0.5, k.eOut); for (var n = 0; n < 7; n++) { key(L.x + d * 4, sm(7 - n * 2)); k.spark(L.x - d * 10, -1, 3, d > 0 ? PI + 0.5 : -0.5, 0.7, 150); yield 0.07; } k.play(A, 'idle', 0.3); k.play(L, 'land', 0.24, 1, 2); yield 0.22;
  });

  // You run at him, and he pulls out a stop. The wind of the pipe takes you; the second takes your feet, and you fly on your own sword like a flag; the third takes the sword.
  add('G', 'stops', 'h', function* (c, A, L, d) {
    var X = A.x, rx = X + d * 27, q = { up: 0, w: 0, out: [0, 0, 0] }, i, x, end;
    // three knobs on a black board that comes up between two keys
    S.fx.front.push(function (g, ox, fy) {
      var i, y, x = rx - ox, u; if (q.up <= 0) return; g.save(); g.beginPath(); g.rect(0, 0, 180, fy + 2); g.clip(); K.fill(g, INK, x - 3, fy - q.up * 52, 6, 66); K.fill(g, BONE[3], x + d * 3 - (d > 0 ? 1 : 0), fy - q.up * 52 + 1, 1, 60);
      for (i = 0; i < 3; i++) { y = fy - 45 + i * 12 + (1 - q.up) * 52; u = q.out[i] * 15; K.fill(g, INK, d > 0 ? x - 4 - u : x + 3, y - 1, u + 2, 3); K.fill(g, BONE[2], d > 0 ? x - 4 - u : x + 3, y, u + 1, 1); x -= d * (u + 5); K.fill(g, INK, x - 4, y - 4, 9, 9); K.fill(g, BONE[5], x - 3, y - 3, 7, 7); K.fill(g, BONE[3], x - 3, y + 2, 7, 2); K.fill(g, INK, x, y, 1, 1); x += d * (u + 5); } g.restore();
    });
    // the wind: torn white strokes that all run one way, out of the board
    S.fx.back.push(function (g, ox, fy) {
      var i, n = M.round(q.w * 34), y, x, l, t = st.clock, sp, a, h; if (q.w < 0.03) return;
      for (i = 0; i < 250; i += 3) { a = M.min(1, i / 60); h = q.w * q.w * (9 + 32 * a) * (0.8 + 0.4 * R.Grit.h((i - t * 600 | 0) >> 4, 7, 6)); x = (d > 0 ? rx + i : rx - i - 3) - ox; y = M.min(fy, fy - 27 + h * 1.1); K.fill(g, BONE[5], x, fy - 27 - h, 3, y - fy + 27 + h); if (rag(i, 15) > 0.4) K.fill(g, BONE[3], x, fy - 27 - h - 2 - rag(i, 16) * 4, 3, 1); }
      for (i = 0; i < n; i++) { sp = 420 + R.Grit.h(i, 1, 6) * 380; l = 26 + R.Grit.h(i, 2, 6) * 60; x = (R.Grit.h(i, 3, 6) * 300 + t * sp) % 330 - 30; if (x < 0) continue; y = -27 + (R.Grit.h(i, 4, 6) - 0.5) * (18 + q.w * 90 * M.min(1, 0.35 + x / 190)); if (y > -1) continue; K.fill(g, i % 3 === 0 ? INK : i % 3 === 1 ? BONE[3] : BONE[5], (d > 0 ? rx + x : rx - x - l) - ox, fy + y, l, i % 3 === 2 ? 2 : 1); }
    });
    H.near(S, 1.1); k.play(A, 'oh_rap', 0.2); to(q, 'up', 1, 0.2, k.eOut); sfx('stone', 1.4, 0.4); sfx('oh_rap', 0.7, 1); k.play(L, 'tell_S', 0.2, 0, 2); yield 0.2; k.play(L, 'sprint'); L.trail = 0.3; k.go(L, X + d * 66, 0.24, k.eIn); k.play(A, 'oh_pull', 0.2, 0, 0); k.go(A, X - d * 4, 0.1); yield 0.2; k.cut(L, 'strike', 0.14); yield 0.05;
    // one
    k.cut(A, 'oh_pull', 0.06); to(q.out, 0, 1, 0.07); yield 0.06; sfx('oh_stop', 1, 1); sfx('oh_wind', 1.2, 0.8); to(q, 'w', 0.55, 0.1); o.sound = 0.4; k.shake(3); x = L.x; k.play(L, 'deflect', 0.5, 0, 3); L.skid = 0.4; k.go(L, x + d * 20, 0.4, k.eOut); L.flip = d > 0; for (i = 0; i < 4; i++) { key(L.x, i ? 0 : 0.6); k.spark(L.x - d * 10, -1, 3, d > 0 ? PI + 0.5 : -0.5, 0.7, 130); yield 0.09; }
    // two
    k.play(A, 'oh_pull', 0.12, 0, 0); yield 0.12; k.cut(A, 'oh_pull', 0.06); to(q.out, 1, 1, 0.07); yield 0.06; sfx('oh_stop', 0.9, 1); sfx('oh_wind', 0.95, 1); to(q, 'w', 0.8, 0.1); o.sound = 0.7; k.shake(5); H.near(S, 1.2, L.x - d * 16); k.halt(L); L.skid = 0; k.play(L, 'oh_flag'); L.flip = d < 0 === false; L.flip = d > 0; L.hurt = 0.06; L.y = 0; k.scar(L.x - d * 16 - 5, 10, d); k.puff(L.x - d * 14, d * 50, true); x = L.x;
    for (i = 0; i < 5; i++) { k.go(L, x + d * (i & 1 ? 3 : 0), 0.05); k.spark(x - d * 14, -1, 3, -PI / 2, 2, 140); sfx('gust', 1.1 + i * 0.08, 0.35); yield 0.08; }
    // three
    k.play(A, 'oh_pull', 0.1, 0, 0); yield 0.1; rest(); q.w = 0.12; yield 0.16; k.cut(A, 'oh_pull', 0.05); to(q.out, 2, 1, 0.05); yield 0.05; q.w = 1; H.near(S, 1); sfx('oh_stop', 0.7, 1); sfx('oh_wind', 0.7, 1.2); sfx('door_burst', 0.8, 0.6); L.sink = false; land(c, d, 'G'); end = far(d, 20, L); o.sound = 1; L.flip = d > 0; k.play(L, 'flung'); L.trail = 0.6; k.hop(L, end - d * 10, 46, 0.52); yield 0.3; to(q, 'w', 0.3, 0.24); yield 0.22;
    k.play(L, 'slam', 0.05, 1, 1); thud(L, 0.9, 0.5); yield 0.06; k.play(L, 'slam', 0.24, 2, 3); k.hop(L, end, 9, 0.2);
    // and he pushes all three in again, with one hand
    k.play(A, 'oh_palm', 0.2, 0, 1); yield 0.14; for (i = 0; i < 3; i++) to(q.out, i, 0, 0.07); to(q, 'w', 0, 0.1); o.sound = 0; sfx('oh_stop', 1.3, 0.8); yield 0.1; to(q, 'up', 0, 0.2, k.eIn); k.play(A, 'idle', 0.24); yield* up(L, d);
  });

  // ================================================================ F: his Feint beats your Guard. High and quick
  // You guard against him. He only points, there, and there, and there: and there the keys shoot up under you and throw you on, each higher than the last. Where you come down at the end there is no key.
  add('F', 'juggle', 'h', function* (c, A, L, d) {
    var W = 24, x = L.x, ku = o.up, hole = { x: 0, k: 0 }, i, X, end, n, hts = [34, 52, 74], t = [0.36, 0.42, 0.5];
    function mid(x) { return (M.floor(x / W) + 0.5) * W; }
    S.fx.back.push(function (g, ox, fy) { if (hole.k > 0) K.fill(g, INK, hole.x - ox - W / 2, fy - 6, W, 42); });
    S.fx.front.push(function (g, ox, fy) { if (hole.k <= 0) return; var X = M.round(hole.x - ox - W / 2), j; K.fill(g, INK, X, fy + 14, W, 22); for (j = 0; j < W; j += 2) if (rag(j, 2) > 0.3) K.fill(g, BONE[5], X + j, fy + 14 + rag(j, 6) * 2, 2, 1); });
    H.near(S, 1.2); k.play(L, 'guard', 0.2, 0, 2); k.cut(A, 'oh_point', 0.2); yield 0.2; sfx('oh_rap', 1.3, 0.7); k.go(L, x + d * 4, 0.12); k.play(L, 'deflect', 0.4, 0, 1); yield 0.16; k.play(A, 'oh_flick', 0.1, 0, 0); yield 0.1;        // behind that shield nothing can happen to you
    X = mid(L.x); k.go(L, X, 0.05);
    for (i = 0; i < 3; i++) {
      k.cut(A, i & 1 ? 'oh_point' : 'oh_flick', 0.05); yield 0.05; n = M.floor(X / W); ku[n] = 12; to(ku, n, 34 + i * 10, 0.07, k.eOut); L.x = L.px = X; L.y = -14; tap(L, L.y - 6, d); sfx('oh_tone', sm([0, 4, 9][i]), 1); sfx('stone', 1.3 + i * 0.2, 0.7); k.sfx('hit', 1 + i * 0.1, 0.6, undefined, 'p'); k.kick(0, -4); k.puff(X - W / 2, -40, true); k.puff(X + W / 2, 40, true); H.near(S, 1, X - d * 24 + d * 10);
      L.sink = true; k.play(L, ['launch', 'flung', 'whirl'][i], i ? 0 : 0.24); L.flip = i === 1 ? d < 0 : d > 0; X += d * (i === 2 ? 16 : i ? -40 : 26); X = mid(cl(X, 40, 320)); L.trail = 0.3; k.hop(L, X, hts[i], t[i], 0); yield 0.12; to(ku, n, 0, 0.22, k.eIn); yield t[i] - 0.19; if (i < 2) { k.play(A, i ? 'oh_flick' : 'oh_point', 0.07, 0, 0); } yield 0.02;
    }
    if (!c.note) {                                                   // dry: the last key does not throw you, it catches you: up there you lie as on a stand. Then it is pulled away, and for a moment you stay
      k.halt(L); n = M.floor(X / W); X = mid(X); to(ku, n, 44, 0.08, k.eOut); H.near(S, 1.1, X - d * 34); yield 0.05; L.x = L.px = X; end = far(d, 16, L); land(c, d, 'F'); L.y = -45; L.airborne = true; L.sink = true; L.flip = d > 0; k.play(L, 'slam', 0.05, 1, 1); sfx('land', 1.2, 0.8); k.shake(2.4); k.puff(X, 40, true); k.play(A, 'oh_fist', 0.4, 0, 1); yield 0.42;
      ku[n] = 0; to(ku, n, 0, 0); k.play(A, 'oh_fist', 0.2, 2, 3); sfx('oh_stop', 1.2, 0.8); k.play(L, 'undone', 0.2, 0, 1); L.y = -46; yield 0.14; H.near(S, 1); k.lift(L, 0, 0.14, k.eIn); yield 0.14; L.sink = false; k.play(L, 'crouchland', 0.24, 1, 2); thud(L, 0.6, 0.6); k.go(L, end, 0.3, k.eOut); L.skid = 0.3; yield 0.24; k.play(A, 'idle', 0.3); yield* up(L, d, 'land'); return;
    }
    // no key
    k.halt(L); L.y = -8; L.airborne = true; hole.x = X; hole.k = 1; k.play(A, 'oh_page', 0.4); rest(); k.play(L, 'undone', 0.3, 0, 2); k.lift(L, 21, 0.16, k.eIn); yield 0.16; L.x = L.px = X;
    H.near(S, 1.1); end = far(d, 16, L); land(c, d, 'F'); k.halt(L); L.y = 21; L.airborne = true; L.sink = true; k.play(L, 'slam', 0.05, 1, 1); sfx('stone', 0.5, 1); sfx('oh_tone', 0.4, 1); k.shake(6); k.kick(0, 9); k.hit.dust(X, 0, 1); k.puff(X - 9, -60, true); k.puff(X + 9, 60, true); yield 0.34;
    // it comes up again, slowly, and tips you out
    k.lift(L, -3, 0.24, k.eIO); L.airborne = true; sfx('oh_stop', 0.7, 0.6); yield 0.22; hole.k = 0; L.sink = false; n = M.floor(X / W); ku[n] = 9; to(ku, n, 0, 0.3); k.play(L, 'tumble', 0.34, 1, 4); k.go(L, end, 0.34, k.eOut); k.lift(L, 0, 0.1, k.eIn); sfx('step', 0.7, 0.7); key(end); yield 0.3; k.play(A, 'idle', 0.3); yield* up(L, d);
  });

  // His own hand, but as large as the room: he plays a chord upon the air, and up there five white fingers do as his do. They come down round you like a cage, one, two, three, four. Then the whole hand.
  add('F', 'bighand', 'h', function* (c, A, L, d) {
    var x = L.x, hd = { x: x + d * 6, y: -190, sq: 0 }, tip = [], i, OFF = [-38, -20, 21, 38], ord = [1, 3, 0, 2], end;
    for (i = 0; i < 5; i++) tip.push({ u: 0, x: i < 4 ? OFF[i] : 0 });
    // one finger: out of the knuckle, over the joint, down to the point; ink first, then bone, the side away from the light brushed on
    function finger(g, x0, y0, xj, yj, x1, y1, w0, w1, sd) {
      var n = M.max(4, M.ceil((M.abs(y1 - y0) + M.abs(x1 - x0)) / 2)), i, u, v, w, x, y, z; for (z = 0; z < 2; z++) for (i = 0; i <= n; i++) {
        u = i / n; v = 1 - u; x = v * v * x0 + 2 * u * v * xj + u * u * x1; y = v * v * y0 + 2 * u * v * yj + u * u * y1; w = (w0 + (w1 - w0) * u) * (M.abs(u - 0.42) < 0.07 || M.abs(u - 0.74) < 0.05 ? 1.28 : 1) + rag(i, sd);
        if (!z) { K.fill(g, INK, x - w / 2 - 2, y - 2, w + 4, 6); continue; } K.fill(g, BONE[5], x - w / 2, y, w, 3); if (rag(i, sd + 1) > 0.3) K.fill(g, rag(i, sd + 2) > 0.6 ? BONE[3] : BONE[2], d > 0 ? x - w / 2 : x + w * 0.1, y, w * 0.4, 2); if (M.abs(u - 0.42) < 0.02 || M.abs(u - 0.74) < 0.015) K.fill(g, INK, x - w * 0.2, y, w * 0.5, 1);
      } K.fill(g, INK, x1 - 1, y1 - 5, 3, 5);
    }
    function draw(g, ox, fy) {
      var X = hd.x - ox, Y = fy + hd.y, i, j, w, u, kx, ky, tx, ty, xj, c; if (hd.y < -190) return;
      function lean(j) { return -d * (j + 6) * 0.22; }                 // it comes from his side
      for (j = 44; j < 260; j += 3) { if (Y - j < -3) break; w = 27 + (j - 44) * 0.2 + rag(j, 21) * 5; K.fill(g, INK, X + lean(-j) - w / 2, Y - j, w, 4); if (rag(j, 24) > 0.6) K.fill(g, Q.steel[1], X + lean(-j) - w * 0.3 + rag(j, 25) * 10, Y - j, 5, 1); }
      for (j = 0; j < 11; j++) { w = 27 + j * 0.5 + rag(j, 22) * 4; K.fill(g, INK, X + lean(j - 47) - w / 2 - 2, Y - 47 + j, w + 4, 2); K.fill(g, j % 4 === 3 ? BONE[2] : BONE[5], X + lean(j - 47) - w / 2, Y - 47 + j, w, 1); }
      finger(g, X + lean(-20) - d * 11, Y - 22, X - d * 34, Y - 12, X - d * (34 - 14 * hd.sq), Y + 14 + 20 * hd.sq, 9, 5, 80);          // the thumb
      for (c = 0; c < 4; c++) { i = [0, 3, 1, 2][c]; u = tip[i].u; kx = X + [-17, -6, 6, 17][i]; ky = Y - [2, 0, 0, 2][i]; tx = X + tip[i].x; ty = Y + 20 + u * (-hd.y - 21); xj = kx + (tx - kx) * 1.15 + (i < 2 ? -7 : 7); finger(g, kx, ky, xj, Y - 8 + u * (-hd.y) * 0.32, tx, ty, 9, 4, 30 + i * 4); }
      for (j = -37; j < 7; j++) { u = (j + 37) / 40; w = 16 + 26 * M.sqrt(M.max(0, M.min(1, u))) - (j > 1 ? (j - 1) * 5 : 0) + (rag(j + 50, 33) - 0.5) * 2; K.fill(g, INK, X + lean(j) - w / 2 - 2, Y + j, w + 4, 2); }
      for (j = -37; j < 6; j++) { u = (j + 37) / 40; w = 16 + 26 * M.sqrt(M.max(0, M.min(1, u))) - (j > 1 ? (j - 1) * 5 : 0); K.fill(g, BONE[5], X + lean(j) - w / 2, Y + j, w, 1); if (rag(j + 50, 34) > 0.25) K.fill(g, rag(j + 50, 35) > 0.5 ? BONE[3] : BONE[2], X + lean(j) + (d > 0 ? -w / 2 : w / 2 - w * 0.3), Y + j, w * (0.12 + 0.2 * rag(j + 50, 36)), 1); for (i = 0; i < 4; i++) if (u > 0.3 && rag(j + i * 50, 37) > 0.2) K.fill(g, u > 0.85 ? INK : BONE[2], X + lean(j) + (i - 1.5) * (3 + 8.6 * u) + (u > 0.85 ? 4 : 0), Y + j, 1, 1); }      // sinews, knuckles
    }
    S.fx.front.push(draw);
    H.near(S, 1); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'oh_play'); sfx('oh_pip', 1, 0.5); to(hd, 'y', -84, 0.34, k.eOut); sfx('gust', 0.5, 0.8); yield 0.36; L.flip = d > 0;
    for (i = 0; i < 4; i++) {
      var f = ord[i], s = OFF[f] < 0 ? -1 : 1; to(tip[f], 'u', 1, 0.09, k.eIn); yield 0.09; key(hd.x + OFF[f], sm([7, 12, 3, 10][i])); sfx('land', 1.2, 0.6); k.shake(3); k.kick(0, 3); k.puff(hd.x + OFF[f] - 5, -40, true); k.puff(hd.x + OFF[f] + 5, 40, true); k.spark(hd.x + OFF[f], -2, 6, -PI / 2, 2, 170);
      k.play(L, i === 1 ? 'dash' : i === 3 ? 'guard' : 'sway', 0.14, 0, 1); L.flip = s < 0; k.go(L, x + d * 6 - s * [5, 8, 4, 0][i], 0.1, k.eOut); L.trail = 0.1; sfx('whoosh_f', 1.4, 0.4); yield i === 3 ? 0.1 : [0.17, 0.12, 0.12][i];
    }
    // a cage. You look up
    k.halt(L); L.flip = d > 0; k.play(L, 'deflect', 0.3, 4, 4); rest(); k.play(A, 'oh_press', 0.1, 0, 0); H.near(S, 1.08, hd.x - d * 14); yield 0.4; H.near(S, 1); k.cut(A, 'oh_press', 0.07); to(hd, 'y', -17, 0.08, k.eIn); to(hd, 'sq', 1, 0.08); yield 0.075;
    L.sink = true; end = far(d, 14, L); land(c, d, 'F'); L.y = 5; k.play(L, 'slam', 0.05, 1, 1); L.x = L.px = hd.x; sfx('door_burst', 0.6, 0.8); sfx('oh_tone', sm(-12), 1); sfx('oh_tone', sm(-9), 1); k.shake(8); k.kick(0, 12); k.hit.dust(hd.x, 0, 1.4); for (i = -3; i < 4; i++) { room('key', hd.x + i * 20); k.puff(hd.x + i * 15, i * 50, true); } yield 0.4;
    // it goes up, and one finger puts you back where you belong
    sfx('oh_stop', 0.6, 0.6); to(hd, 'y', -70, 0.2, k.eIO); to(hd, 'sq', 0, 0.2); for (i = 0; i < 4; i++) to(tip[i], 'u', i === (d > 0 ? 1 : 2) ? 0.96 : 0.35, 0.18); L.y = 0; L.sink = false; to(hd, 'x', hd.x - d * 16, 0.2); yield 0.22; k.play(L, 'tumble', 0.3, 1, 4); k.go(L, end, 0.32, k.eOut); to(hd, 'x', hd.x + d * 22, 0.12, k.eOut); sfx('shove', 1.4, 0.7); sfx('oh_pip', 2, 0.6); yield 0.12; to(hd, 'y', -210, 0.36, k.eIn); k.play(A, 'idle', 0.3); yield 0.16; yield* up(L, d);
  });

  // Hold: you brace. Hold: you brace. And between two beats, when nothing is due, the key under you is simply not there any more. You go down to the hips, your blade goes up, and he taps you on it. Then the key comes back.
  add('F', 'offbeat', 'l', function* (c, A, L, d) {
    var i, X = (M.floor(L.x / 24) + 0.5) * 24, end, n = M.floor(X / 24), e = { h: 0 }, f = null;
    S.fx.hook = function (dt) { tick(dt); if (e.on) { o.up[n] = e.h; L.y = -e.h; } };
    H.near(S, 1.3); k.play(L, 'guard', 0.16, 0, 1); k.go(L, X, 0.1); yield 0.1; L.x = L.px = X; L.sink = true; e.on = 1;
    for (i = 0; i < 2; i++) { k.cut(A, i ? 'oh_flick' : 'oh_rap', 0.1); yield 0.1; sfx('oh_rap', 1 + i * 0.2, 1); room('chord', 'F', 0.25); k.play(L, 'deflect', 0.2, 0, 1); to(e, 'h', -3 - i * 2, 0.05); key(X); k.shake(1); yield 0.1; to(e, 'h', 0, 0.1); yield 0.2; }
    k.play(A, 'oh_up'); H.near(S, 1.5, X - d * 24); rest(); k.play(L, 'guard', 0.14, 0, 2); yield B * 0.5;                   // now. Now?
    to(e, 'h', -17, 0.07, k.eIn); sfx('oh_stop', 1.4, 0.9); k.shake(2.4); k.play(L, 'undone', 0.3, 0, 1); yield 0.08; k.kick(0, 5); k.puff(X - 12, -40, true); k.puff(X + 12, 40, true); sfx('stone', 0.8, 0.8); L.flip = d > 0; k.play(A, 'oh_point', 0.14, 0, 0); yield 0.2;
    A.trail = 0.2; k.cut(A, 'oh_point', 0.06); k.go(A, X - d * 58, 0.06, k.eIn); yield 0.06; k.halt(A); H.near(S, 1.15); f = L.y; k.line(X - d * 44, -14, X + d * 34, -15, 3, 0.2, BONE[5], BONE[5]); end = far(d, 12, L); land(c, d, 'F'); L.y = f; sfx('oh_pip', 3, 1); sfx('cut_big', 1.6, 0.4); k.play(A, 'oh_point', 0.4, 2, 2); k.play(L, 'gutted', 0.2, 0, 1); yield 0.16;
    // up with the key, over, on your back
    e.on = 0; L.sink = false; L.y = 0; to(o.up, n, 30, 0.07, k.eOut); sfx('oh_tone', sm(9), 1); k.play(L, 'launch', 0.3, 0, 1); k.hop(L, end - d * 6, 38, 0.36); L.trail = 0.2; yield 0.14; to(o.up, n, 0, 0.2, k.eIn); yield 0.22; k.play(L, 'slam', 0.1, 1, 2); thud(L, 0.5); for (i = 0; i < 3; i++) key(end + d * (i * 12 - 14), sm(4 - i * 4)); k.play(A, 'oh_fist', 0.3, 0, 3); yield 0.12; k.play(L, 'slam', 0.2, 3, 4); k.go(L, end, 0.14); yield 0.16; k.play(A, 'idle', 0.3); yield* up(L, d);
  });

  // ================================================================ coming in, and how you lose
  function* scene(s, fn) {
    lend(s); var b = [], f = [], P = s.P, V = s.V, z = { back: b, front: f, step: null }, e0 = st.each, b0 = st.behind, f0 = st.front;
    st.behind = function (g, ox, fy) { if (b0) b0(g, ox, fy); for (var i = 0; i < b.length; i++) b[i](g, ox, fy); }; st.front = function (g, ox, fy) { for (var i = 0; i < f.length; i++) f[i](g, ox, fy); if (f0) f0(g, ox, fy); };
    st.each = function (dt) { if (e0) e0(dt); tick(dt); if (z.step) z.step(dt); };
    try { P.free = V.free = true; yield* fn(P, V, z); } finally { st.behind = b0 || null; st.front = f0 || null; st.each = e0 || null; over(null); tws.length = 0; }
  }
  function dim(n) { if (!o.lit) o.lit = [0, 0, 0, 0]; for (var i = 0; i < 4; i++) to(o.lit, i, 0, n || 0); }

  // Dark. The keys go down one after another, towards you, and nobody walks on them. The last is before your feet. Then the accent, and he is standing on it.
  // He goes back to his place, raps for silence, and plays the tune through once: this is what you have to play. Then he bows to you, not deeply.
  function* enter(s) {
    yield* scene(s, function* (P, V, z) {
      var m = s.mid, px = m - 33, vx = m + 33, i, x, q = { k: 1 }, tune = (o.tune && o.tune.length ? o.tune : ['S', 'F', 'G', 'S']);
      P.x = P.px = px; P.flip = false; V.hidden = true; V.x = V.px = vx; V.flip = true; k.play(P, 'stand'); cam.zf = 1; cam.zt = 1; cam.hold = cam.foc = m; cam.look = 0; dim(0); o.sound = 0;
      yield 0.5; for (i = 0; i < 6; i++) { x = m + 84 - i * 19; key(x, sm([0, -2, -4, -5, -7, -11][i] - 5)); o.press.push(M.floor(x / 24)); room('chord', 'SGF'.charAt(i % 3), 0.2); k.puff(x - 6, -30, true); k.puff(x + 6, 30, true); k.shake(0.8 + i * 0.4); if (i === 1) k.play(P, 'guard', 0.3, 0, 1); if (i === 3) H.near(s, 1.35, px + 22); if (i === 4) k.play(P, 'sway', 0.3, 0, 1); yield i < 4 ? B : B * 0.75; }
      rest(); yield B * 1.5;                       // a rest
      o.hush = 0; o.press.length = 0; H.near(s, 1, m); V.hidden = false; x = px + 35; V.x = V.px = x; V.flip = true; k.play(V, 'oh_over', 0.01, 1, 1); st.top = 'r'; for (i = 0; i < 4; i++) { o.lit[i] = 1; to(o.lit, i, 0, 0.8, k.eIn); } o.sound = 1; to(o, 'sound', 0, 0.7); room('chord', 'S', 1); sfx('oh_pedal', 0.8, 1.2); sfx('thunder', 1.2, 0.5); k.shake(6); k.punch(0.12); P.flip = false; k.play(P, 'crouchland', 0.2, 1, 2); k.go(P, px - 14, 0.12, k.eOut); yield 0.5;
      H.near(s, 1.6, px + 8); k.play(V, 'oh_up', 0.6, 0, 0); yield 0.55;                                                          // and looks at you from quite near
      H.near(s, 1, m); k.play(V, 'flip', 0.4, 0, 5); sfx('leap', 0.8, 0.6); V.trail = 0.3; k.hop(V, vx, 34, 0.42); k.play(P, 'rise', 0.3); k.go(P, px, 0.3); yield 0.42; key(vx, 0.5); k.puff(vx - 7, -40, true); k.puff(vx + 7, 40, true); k.play(V, 'land', 0.2); sfx('land', 1, 0.6); yield 0.26;
      for (i = 0; i < 2; i++) { k.cut(V, 'oh_rap', 0.06); yield 0.06; sfx('oh_rap', 1, 1.1); yield 0.14; } k.play(V, 'oh_up'); k.play(P, 'idle', 0.3); yield B;
      for (i = 0; i < 4; i++) {                                         // the tune
        q.c = tune[i]; k.cut(V, { S: 'oh_down', G: 'oh_palm', F: 'oh_flick' }[q.c], 0.08); yield 0.08; o.lit[i] = 1; to(o.lit, i, i === 3 ? 0.9 : 0.35, 0.36, k.eOut); room('chord', q.c, 0.8); sfx('oh_tone', sm([-5, -1, 2, 7][i]), 1); k.shake(2); k.kick(i & 1 ? 2 : -2, 1); key(vx); yield B - 0.08; if (i === 2) { k.play(V, 'oh_up'); yield B * 0.6; }
      }
      yield 0.2; k.play(V, 'oh_fist', 0.3, 0, 3); yield 0.2; dim(0); rest(); sfx('oh_rap', 0.6, 0.5); yield 0.36; k.play(V, 'oh_curtsy', 0.36, 0, 2); yield 0.55; o.hush = 0; k.play(V, 'idle', 0.26); sfx('draw', 1.4, 0.6); yield 0.26;
      k.halt(P); k.halt(V); P.x = P.px = px; V.x = V.px = vx; P.y = V.y = 0; P.flip = false; V.flip = true;
    });
    s.P.free = s.V.free = false; cam.hold = null; cam.zf = 0; cam.fast = 6; s.V.hidden = false; o.sound = o.hush = 0; k.play(s.V, 'idle', 0.2);
  }

  // He turns the page, sets you down at the keys, and lays his hands on yours: this one, and this one. Then he lets go, and you play it by yourself, and it is beautiful, and the whole room is light.
  // He ends it, and shuts the lid. He stands on it in the dark. Somebody plays one more note under there; he raps twice, and it is quiet.
  function* lost(s) {
    yield* scene(s, function* (P, V, z) {
      var x, i, d, q = { top: 0, gap: 0, jump: 0 }, n, sc = [0, 3, 7, 5, 8, 12, 15, 19];
      R.Scenes.nfight.line = null; k.halt(P); k.halt(V); H.ground(P, k); V.y = 0; V.airborne = false; x = cl(P.x, 74, 286); st.top = 'r'; d = V.x < x ? 1 : -1; if (P.clip !== 'death') k.play(P, 'slam', 0.3, 3, 4); if (!o.lit) o.lit = [0, 0, 0, 0]; H.near(s, 1, x - d * 38); k.go(P, x, 0.4, k.eOut);
      over(function (g, ox, fy) {
        var j, y, i, u;
        if (q.top >= 1) {                                                 // on top of it: the lid is a black shelf, its edge towards us, and under the edge the light wants out
          K.fill(g, INK, 0, 0, 180, 420); y = fy - M.round(q.jump); for (j = 0; j < 14; j++) K.fill(g, Q.steel[j % 3 ? 0 : 1], rag(j, 62) * 190 - 20, y + 3 + j, 20 + rag(j, 63) * 60, 1); K.fill(g, BONE[2], 0, y, 180, 1); for (i = 0; i < 180; i += 4) if (rag(i, 61) > 0.14) K.fill(g, i % 3 ? BONE[4] : BONE[5], i, y, 4, rag(i, 66) > 0.7 ? 2 : 1);
          y += 18; for (i = 0; i < 180; i += 3) { K.fill(g, INK, i, y, 3, 5); if (rag(i, 65) > 0.2) K.fill(g, BONE[3], i, y, 3, 1); }
          if (q.gap > 0) for (i = -17; i <= 17; i++) { u = rag(i + 60, 64); n = q.gap * (14 + 66 * u) * (1 - i * i / 330); for (j = 0; j < n; j += 3) K.fill(g, BONE[5], P.x - ox + i * (5 + j * 0.07) + rag(i + 60, 67) * 3, y + 4 + j, M.max(1, (3.6 - 3 * j / n) * (0.6 + u * 0.7)), 3); }      // knocked from below: it leaks out over the edge, in threads
          if (q.gap > 0) K.fill(g, BONE[5], 0, y + 3, 180, 1 + q.gap * 2);
          live(g, V, ox, fy - M.round(q.jump));
        }
      });
      function lamp(i) { o.note = i + 1; o.by[i] = 'p'; o.lit[i] = 0.02; }                 // this time it is you who plays them
      yield 0.35;
      // across the keys to you, on the beat
      n = M.max(2, M.min(4, M.round(M.abs(V.x - x + d * 27) / 26))); V.flip = x - d * 27 < V.x; k.play(V, 'walk'); k.go(V, x - d * 27, n * 0.36, k.eLin); for (i = 0; i < n; i++) { yield 0.36; key(V.x, sm(-12 - i)); } V.flip = d < 0; k.play(V, 'oh_page', 0.5); sfx('curtain', 1.7, 0.8); o.page = 0.02; to(o, 'page', 1, 0.6); yield 0.3; o.note = 0; o.tune = null; dim(0); for (i = 0; i < 4; i++) o.by[i] = null; yield 0.32; o.page = 0;   // a new page: all is dark again
      // by the collar, up, and down again on your knees
      k.play(V, 'catch', 0.14, 0, 1); sfx('yank', 0.8, 0.7); yield 0.12; P.flip = d < 0; k.play(P, 'caught', 0.3, 1, 3); P.airborne = true; k.lift(P, -12, 0.2, k.eOut); H.near(s, 1.4, x - d * 6); yield 0.4; k.lift(P, 0, 0.14, k.eIn); k.play(P, 'oh_keys', 0.12, 0, 0); yield 0.14; H.ground(P, k); key(x + d * 8, 0.5); k.shake(2); sfx('land', 1.2, 0.5); yield 0.16;
      k.play(V, 'oh_over', 0.3, 0, 1); k.go(V, x - d * 22, 0.24, k.eIO); H.near(s, 1.7, x + d * 2); yield 0.45;
      // this one. And this one
      for (i = 0; i < 2; i++) { k.play(V, 'oh_over', 0.12, 1 + i, 1 + i); k.play(P, 'oh_keys', 0.1, 1 + i, 1 + i); yield 0.08; key(x + d * (16 + i * 10), sm(sc[i])); lamp(i); k.shake(1.6); P.hurt = 0; yield B + 0.1; }
      // now you
      k.play(V, 'stand'); k.go(V, x - d * 44, 0.5, k.eIO); H.near(s, 1, x - d * 6); cam.fast = 3; to(o, 'sound', 0.8, 1.4);
      for (i = 2; i < 8; i++) { if (i === 3) k.play(V, 'oh_play'); k.play(P, 'oh_keys', 0.09, 1 + (i & 1), 1 + (i & 1)); yield 0.06; key(x + d * (14 + (i * 13) % 34), sm(sc[i])); room('chord', ['G', 'F', 'S'][i % 3], 0.35 + i * 0.05); if (i < 4) lamp(i); k.shake(1 + i * 0.3); yield 0.27 - i * 0.02; }
      k.play(P, 'oh_keys', 0.3, 3, 3); k.play(V, 'oh_up'); o.sound = 1; sfx('oh_pedal', 1, 1); sfx('oh_tone', 2, 1); sfx('oh_tone', 3, 0.7); yield B * 2;
      // enough. The lid: hold, hold, ACCENT
      k.play(V, 'oh_fist', 0.3, 0, 3); yield 0.2; o.sound = 0; for (i in o.burst) o.burst[i] = 0; sfx('hunt_silence', 1, 0.7); H.near(s, 1.35, x - d * 10); cam.fast = 9; yield 0.35;
      to(o, 'lid', 0.42, 0.14, k.eOut); sfx('oh_stop', 0.5, 1); k.shake(2); yield B; to(o, 'lid', 0.74, 0.14, k.eOut); sfx('oh_stop', 0.42, 1); k.shake(3); k.play(P, 'oh_keys', 0.2, 4, 4); yield B * 1.5; to(o, 'lid', 1, 0.07, k.eIn); yield 0.07;
      o.lid = 1; o.hush = 0; P.white = 0; sfx('oh_lid', 1, 1.3); sfx('door_burst', 0.6, 0.8); k.shake(9); k.kick(0, 14); dim(0); yield 0.85;
      // on top
      P.hidden = true; V.hidden = true; V.flip = d < 0; V.x = V.px = x - d * 6; k.play(V, 'stand'); H.jump(s, 1.55, x); P.free = V.free = true; q.top = 1; yield 0.4; k.play(V, 'oh_curtsy', 0.34, 0, 2); yield 0.3;
      function knock(v, p) { sfx('oh_under', p, 1); sfx('oh_tone', p * 2, 0.4 * v); q.jump = 4 * v; to(q, 'jump', 0, 0.18); q.gap = v; to(q, 'gap', 0, 0.55, k.eIn); k.shake(3 * v); k.kick(0, -4 * v); }
      knock(1, 1); yield 0.16; k.play(V, 'land', 0.2, 2, 2); yield 0.34; knock(0.7, 1.19); k.play(V, 'oh_rap', 0.1, 0, 0); yield 0.4;                  // you are still playing
      for (i = 0; i < 2; i++) { k.cut(V, 'oh_rap', 0.06); yield 0.06; sfx('oh_rap', 0.8, 1.2); q.jump = 1; to(q, 'jump', 0, 0.08); yield 0.15; } k.play(V, 'oh_fist', 0.3, 0, 3); sfx('hunt_silence', 1, 0.6); yield 0.5; o.night = 1;
    });
    s.P.hidden = s.V.hidden = true; s.P.free = s.V.free = false; cam.hold = null; cam.zf = 0; cam.fast = 6; o.lid = o.page = o.hush = o.dim = o.sound = 0; o.press.length = 0;      // the picture stays black (o.night) until the next fight has its new options
  }
  F.on('organ', { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
