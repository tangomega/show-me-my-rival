// SHOW ME MY RIVAL 2.0 - prototype "Watch him": his body while he begins a blow, moved by hand every frame instead of played from a clip.
//   His weight (hips, chest, feet, head) and his sword (hands, blade) are two things, each on its own time: R.Watch.at says how far each has gone. Whatever the sword does, the hips can be doing something else.
//   R.Watch.drive(actor, rig)   hangs the hand on this body.      actor.watch = { hip: {S,G,F}, sword: {S,G,F}, amp, stir, t, way }      clip 'rk_watch' is what he plays while it moves
(function (R) {
  'use strict';
  var G = R.Rig7, W = R.Watch, M = Math, KEY = ['N', 'S', 'G', 'F'], NC = 37;
  // where his weight is. b f g r as in the rig; back, down, forward: three outlines that cannot be taken for each other
  var HIP = {
    N: { h: [0, 15], n: [0.2, 26.6], b: 0.2, f: [5.4, 0], g: [-4.6, 0], r: 0 },
    S: { h: [-6, 13.6], n: [-9.6, 24.2], b: 0.8, f: [8.4, 0.5], g: [-7.4, 0], r: 9 },
    G: { h: [-0.4, 8.8], n: [0.4, 19], b: -0.7, f: [10.6, 0], g: [-10.8, 0], r: -3 },
    F: { h: [6.2, 12.6], n: [12.4, 21.8], b: -0.8, f: [11, 0], g: [-8.4, 0.5], r: -14 }
  };
  // where his hands are, from the base of his neck, and how the blade lies
  var SWORD = {
    N: { a: [7.4, -9.6], s: -34, o: [6, -10], oe: -1 },
    S: { a: [-3, 12.4], s: 152, o: [-0.4, 11], oe: -1 },
    G: { a: [9.4, -3.6], s: 88, o: [7.4, -6], oe: -1, of: 1 },
    F: { a: [-7.4, -8.4], s: 206, o: [7, -5], oe: -1, of: 1 }
  };
  // how each night's man carries his sword while nothing happens
  W.WAYS = [{}, { a: [8, -13], s: -62 }, { a: [9.6, -5], s: 20 }, { a: [4.6, -12.4], s: -128 }, { a: [8.6, -8], s: -8 }, { a: [2, -5], s: 120 }];
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function full(h, w) { var r = mix(h, w); r.a = [h.n[0] + w.a[0], h.n[1] + w.a[1]]; r.o = [h.n[0] + w.o[0], h.n[1] + w.o[1]]; return r; }
  // the clip holds every key as a frame, so the rig stretches them to this body once: 0..3 weights, 4..7 swords, 8.. the ways of carrying it
  var L = KEY.map(function (k) { return full(HIP[k], SWORD.N); }).concat(KEY.map(function (k) { return full(HIP.N, SWORD[k]); }), W.WAYS.map(function (w) { return full(HIP.N, mix(SWORD.N, w)); }));
  G.clip('rk_watch', L.map(function () { return 100; }), { loop: false, quiet: true, fast: 0.12 }); G.POSE.rival.rk_watch = L;
  // a body built from the player's poses (moon7) stands lower: the same weights in his measure
  function low(p) { var r = mix(p, {}); ['h', 'n', 'f', 'g', 'a', 'o'].forEach(function (k) { r[k] = [p[k][0] * 0.8, p[k][1] * 0.7]; }); return r; }
  G.POSE.player.rk_watch = L.map(low);
  // a body whose limbs lie another way (the Ringer hangs head down) brings its own: hip, sword: { N, S, G, F } as above, ways: one or more ways of carrying it. -> the list for his clip
  W.poses = function (hip, sword, ways) { return KEY.map(function (k) { return full(hip[k], sword.N); }).concat(KEY.map(function (k) { return full(hip.N, sword[k]); }), W.WAYS.map(function (w, i) { return full(hip.N, mix(sword.N, ways[i % ways.length])); })); };
  var ARM = {}; [11, 12, 13, 14, 15, 16, 17, 18, 19, 25, 26, 27, 28, 29].forEach(function (i) { ARM[i] = 1; });
  function near(a, b) { b = (b - a) % 360; return b > 180 ? b - 360 : b < -180 ? b + 360 : b; }
  W.drive = function (body) {
    var B = G.BODY[body], old = B.live, out = new Float32Array(NC), was = new Float32Array(NC); if (B.watched) return; B.watched = true;
    B.live = function (P, s, a) {
      var q, i, j, L, u, v, base, w, dx, dy, e; if (old) old.call(this, P, s, a); if (a.clip !== 'rk_watch' || !a.watch) return;
      q = a.watch; L = G.posesOf(a.who, 'rk_watch'); w = 8 + (q.way || 0) % W.WAYS.length;
      for (i = 0; i < NC; i++) {
        if (ARM[i]) { base = L[w][i]; v = base; for (j = 1; j < 4; j++) { u = q.sword[KEY[j]]; if (u) v += (i === 14 ? turn(base, L[4 + j][i], KEY[j]) : L[4 + j][i] - base) * u; } }
        else { base = L[0][i]; v = base; for (j = 1; j < 4; j++) { u = q.hip[KEY[j]] * q.amp; if (u) v += (L[j][i] - base) * u; } }
        out[i] = v;
      }
      e = q.t; u = q.stir; dx = M.sin(e * 1.3) * 1.5 * u + M.sin(e * 2.9 + 1) * 0.8 * u; dy = M.sin(e * 2.1) * 0.5 + M.sin(e * 1.7 + 2) * 1.4 * u;             // he breathes, and his weight is never quite still
      out[0] += dx; out[2] += dx * 1.7; out[1] += dy * 0.5; out[3] += dy;
      dx = out[2] - L[0][2]; dy = out[3] - L[0][3]; [11, 16, 25].forEach(function (i) { out[i] += dx; out[i + 1] += dy; });                                   // the hands hang on the shoulders
      out[14] += M.sin(e * 1.9) * 2.5; if (s.bt < 0.02) q.on = 0; if (!q.on) { q.on = 1; q.c = 0; for (i = 0; i < NC; i++) was[i] = s.Q[i]; }
      if (q.c < 1) { q.c = M.min(1, s.bt / 0.14); u = W.ease(q.c); for (i = 0; i < NC; i++) out[i] = was[i] + (i === 14 || i === 20 ? near(was[i], out[i]) : out[i] - was[i]) * u; }
      for (i = 0; i < NC; i++) P[i] = out[i];
    };
  };
  // the blade goes up over his front for a STRIKE, up for a GUARD, down and behind him for a FEINT
  function turn(a, b, k) { var d = near(a, b); if (k === 'S' && d < -90) d += 360; if (k === 'F' && d > 100) d -= 360; return d; }
})(globalThis.RIVAL = globalThis.RIVAL || {});
