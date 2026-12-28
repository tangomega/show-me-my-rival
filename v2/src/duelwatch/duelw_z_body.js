// SHOW ME MY RIVAL 2.0 - the Duel read from his body: his three weights in his own long coat, his foot, and what there is to watch while he stands still. Plan: v2/DUEL_WATCH.md
// He is a closed column, so the leans made for the other bodies hardly showed on him. His own have three outlines that go three ways:
//   STRIKE  away from you and tall, the front leg out of the coat, the blade over his head        GUARD  straight down and wide as a tent, the blade upright before him        FEINT  at you, one long line from the back heel to the mask, the blade low behind
// His cloth says it with him and a blink sooner: the scarf flies the other way than he goes, the hem opens over the leg that bears him. It never says anything else.
(function (R) {
  'use strict';
  var G = R.Rig7, W = R.Watch, DF = R.DuelFlow, X = R.DuelWatch, M = Math, B = G.BODY.champ, KS = W.KS; if (!B || !DF) return;
  var POSES = W.poses({
    N: { h: [0, 16.9], n: [0, 28.3], b: 0, f: [2.6, 0], g: [-2.4, 0], r: 0 },
    S: { h: [-7, 14.8], n: [-13.4, 26.2], b: 1.4, f: [10.4, 1.2], g: [-9.6, 0], r: 8 },
    G: { h: [-0.4, 6.4], n: [0.6, 16.6], b: -0.4, f: [13.4, 0], g: [-13.4, 0], r: -4 },
    F: { h: [8.6, 11.6], n: [20, 19.4], b: 0.6, f: [17.4, 0], g: [-10, 0.6], r: -16 }
  }, {
    N: { a: [7.4, -13.6], s: -62, o: [2.6, -13.6], oe: -1 },
    S: { a: [3, 8], s: 97, o: [3.2, 5.2], oe: -1, of: 0 },
    G: { a: [11.6, -4.6], s: 90, o: [11.4, -7.4], oe: -1, of: 1 },
    F: { a: [-9.6, -8.6], s: 193, o: [8, -6], oe: -1, of: 1 }
  }, [{}]);
  G.POSE.champ = G.POSE.champ || {}; B.over.rk_watch = POSES;      // only under this name: nothing else of him changes
  // the free hand is part of his weight: out before him when he goes back, low and wide when he sinks, behind him when he comes. When the sword moves it goes to the sword
  var FREE = { S: [9, 6, 1], G: [12, -1, 1], F: [-17, 9, 0] }, HEM = { N: [7.2, 7.8], S: [9.5, 8], G: [17, 12], F: [9, 7.8] }, FLY = { S: [260, 60], G: [0, 330], F: [-330, 40] }, coat = B.cloth[0], sc = R.Scenes.dwatch;
  W.drive('champ');
  function soon(u) { return 1 - M.pow(1 - u, 1.7); }      // he is fast: most of the way is gone in the first instant
  function full(v) { return M.min(1, v / 0.6); }      // on your turn the rule lifts his sword only a little: here the whole way, so that he stands as he stands in his strokes
  (function (was) {      // between two stances he is never further out than in one (u)
    B.live = function (P, s, a) {
      var q = a.watch, on = a.clip === 'rk_watch' && q, h = q && q.hip, i, j, u, w, z, c, o, h0, d, f, x, y, hint, m, w0; if (on) { h0 = h; h = { S: soon(h0.S), G: soon(h0.G), F: soon(h0.F) }; u = M.max(1, h.S + h.G + h.F); q.hip = { S: h.S / u, G: h.G / u, F: h.F / u }; } if (on && sc.kind !== 'his' && sc.stage && sc.stage.V === a && (sc.kind === 'yours' || sc.t < 0)) { w0 = q.sword; q.sword = { S: full(w0.S), G: full(w0.G), F: full(w0.F) }; } was.call(B, P, s, a); if (!on) { coat.hem = HEM.N; coat.lean = undefined; return; }
      h = q.hip; q.hip = h0; w = M.min(1, (q.sword.S + q.sword.G + q.sword.F) * 1.6); if (w0) q.sword = w0; x = HEM.N[0]; y = HEM.N[1]; d = a.flip ? -1 : 1;
      KS.forEach(function (k) { u = h[k] * q.amp; z = FREE[k]; P[16] += z[0] * B.scale[0] * u * (1 - w); P[17] += z[1] * B.scale[1] * u * (1 - w); if (u > 0.4 && w < 0.5) P[19] = z[2]; x += (HEM[k][0] - HEM.N[0]) * u; y += (HEM[k][1] - HEM.N[1]) * u; });
      coat.hem = [x, y]; coat.lean = 0.5 + 0.42 * h.F;      // coming at you, the coat stays behind him
      // the mask is always turned to you, and the longer nothing happens the further; it bends down to you when you stand close
      z = sc.stage && sc.stage.P; u = q.gaze || 0; P[24] = 12 + 14 * u; if (z) P[20] -= M.max(0, 90 - M.abs(z.x - a.x)) * 0.07; if (q.glint > 0) P[30] = q.glint;
      // the cloth: thrown by the change of his weight, and by its first breath 0.05 s before
      hint = on && sc.b && sc.stage && sc.stage.V === a && sc.eyes && sc.t > -0.05 && sc.t < 0.03 ? sc.b.real : null; f = q.flown || (q.flown = { S: 0, G: 0, F: 0 }); c = s.cloth;
      KS.forEach(function (k) {
        z = M.max(0, h[k] - f[k]) + (hint === k ? 0.12 : 0); f[k] = h[k]; if (z < 0.004) return; s.rest = 0; z = M.min(0.3, z);
        for (i = 0; i < c.length; i++) for (o = c[i].pins * c[i].C, m = c[i].N - 1; o < c[i].C * c[i].N; o++) { j = (o / c[i].C | 0) / m * (i ? 1 : 0.35) * (c[i].h || 0.01) * z * 5; c[i].ox[o] -= d * FLY[k][0] * j; c[i].oy[o] -= FLY[k][1] * j; }
      });
    };
  })(B.live);

  // ------------------------------------------------------------------ his foot. Where his weight comes down, and three sounds: STRIKE one deep heel behind him, GUARD both feet at once, FEINT the front foot, short and bright
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p, vol: v }); } catch (e) { /* silent */ } }
  DF.foot = function (s, q, v) {
    var V = s.stage.V, k = s.stage.kit, d = V.flip ? -1 : 1, n = v > 0.4 ? 3 : 1; function dust(x, way) { if (k.burst) k.burst('dust', V.x + d * x, -1, n, -M.PI / 2 + way * d, 1.1, 0.6); }
    if (q === 'S') { sfx('step', 0.42, v * 1.2); sfx('cloth', 0.7, v * 0.5); dust(-16, -0.6); } else if (q === 'G') { sfx('land', 0.75, v); sfx('step', 0.6, v * 0.7); dust(-20, -0.7); dust(19, 0.7); } else { sfx('step', 1.15, v); sfx('kick', 1.6, v * 0.45); dust(25, 0.7); }
  };

  // ------------------------------------------------------------------ while he stands still. Something small happens on the steel or in the air between you, never on him: a drop runs down his blade and falls, light goes up it, a flake sinks
  // It comes when it likes and says nothing about when he will move.
  var KIND = [['drop', 'light'], ['light', 'flake'], ['flake', 'light'], ['flake', 'drop']], Q = null;
  DF.hush = function (s, t) {
    var q = s.stage.V.watch, l; if (!Q || t < Q.t) { Q = { t: 0, at: 0.35 + 0.5 * M.random(), n: M.random() * 2 | 0, k: null }; q.gaze = 0; }
    Q.t = t; q.gaze = W.ease((t - 0.3) / 0.9); q.glint = 0; if (t > Q.at) { l = KIND[s.o.i] || KIND[0]; Q.k = l[Q.n++ % 2]; Q.t0 = R.Engine.time; Q.x = 0.35 + 0.3 * M.random(); Q.rung = false; Q.at = t + 1.62 + 0.3 * M.random(); if (t > 0.9 && Q.n % 2) sfx('gust', 0.8, 0.16); }
  };
  // painted by the screen (duelw_z_ui.js), over the stage
  DF.still = function (g, s) {
    var S = s.stage, V = S.V, st = S.st, K = R.Soot, D = R.D, t, h, z, x0, y0, d, a, l, u, x, y, X_, Y; if (!Q || !Q.k || !s.eyes) return; t = R.Engine.time - Q.t0; h = V.rig7 && V.rig7.hist; if (!h || t > 1.6) { V.watch.glint = 0; Q.k = null; return; }
    z = M.abs(st.screenX(V) - st.screenX(S.P)) / M.max(6, M.abs(V.x - S.P.x)); d = V.flip ? -1 : 1; a = h[2] * M.PI / 180; l = h[3]; x0 = st.screenX(V) + d * h[0] * z; y0 = S.floor - h[1] * z; function on(v) { X_ = x0 + d * M.cos(a) * l * v * z; Y = y0 - M.sin(a) * l * v * z; }
    if (Q.k === 'flake') {      // three petals, one after the other
      for (a = 0; a < 3; a++) { u = (t - a * 0.17) / 1.2; if (u <= 0 || u >= 1) continue; x = st.screenX(S.P) + (st.screenX(V) - st.screenX(S.P)) * (Q.x - 0.12 + a * 0.13) + M.sin(t * 5 + a * 2) * 6; y = S.floor - (66 - a * 9) * z * (1 - u); l = M.sin(t * 9 + a) > 0 ? 1 : 0; D.rect(g, x - 1, y - 1, 7, 5, K.INK); D.rect(g, x, y + l, 5, 2, s.o.i === 2 ? K.HIS : K.HUES[2][5]); D.rect(g, x + 1, y + 1 - l, 3, 2, s.o.i === 2 ? K.HIS : K.HUES[2][6]); }
      if (t > 1.15 && !Q.rung) { Q.rung = true; sfx('tick_low', 1.8, 0.14); } return;
    }
    if (s.b && s.t >= 0 && t < 0.9) { V.watch.glint = 0; Q.k = null; return; }      // his sword has work to do
    if (Q.k === 'light') { u = t / 0.6; if (u < 1) { for (y = 0; y < 9; y++) { on(M.max(0.08, u - y * 0.035)); D.rect(g, X_ - 1, Y - 1, 3, 3, K.HUES[2][y < 3 ? 6 : 4]); } } else if (!Q.rung) { Q.rung = true; sfx('ring', 1.7, 0.1); } V.watch.glint = u > 0.9 && u < 1.7 ? (1.7 - u) * 1.25 : 0; if (u >= 0.92 && u < 1.5) { on(1); y = M.round(7 * (1.5 - u) / 0.58); D.rect(g, X_ - y, Y, 2 * y + 1, 1, K.WHITE); D.rect(g, X_, Y - y, 1, 2 * y + 1, K.WHITE); D.rect(g, X_ - 1, Y - 1, 3, 3, K.HUES[2][5]); } return; }
    u = t / 0.9; if (u < 1) { on(0.1 + 0.9 * u * u); D.rect(g, X_ - 1, Y - 1, 3, 5, K.INK); D.rect(g, X_, Y, 1, 2, K.WHITE); Q.X = X_; Q.Y = Y; } else { u = (t - 0.9) / 0.5; if (u < 1) { if (!Q.rung) { Q.rung = true; sfx('tick_low', 2.2, 0.2); } x = 3 + 12 * u; for (y = -1; y < 2; y += 2) { D.rect(g, Q.X + y * x - 2, S.floor + 1, 5, 1, K.WHITE); } D.rect(g, Q.X - x * 0.7, S.floor - 1, x * 1.4, 1, K.BONE); D.rect(g, Q.X - x * 0.7, S.floor + 3, x * 1.4, 1, K.BONE); } }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
