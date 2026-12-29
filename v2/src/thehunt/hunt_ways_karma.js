// SHOW ME MY RIVAL 2.0 - how you carry yourself: your body says what you have done tonight.
// It is laid over whatever clip is played (ash7's live hook, before the feet are planted). It changes no clip, no time and no place of a hit: while a blow is under way it is nearly nothing, so a strike, a guard and a feint look like themselves.
//   hate   B.fury 0..1    bent low, head first, feet wide, the blade hanging out to the side; you breathe with the whole back, your hands do not keep still, and after a blow you are carried past it
//   grace  B.honor 0..1   upright, one hand on your back, feet close; after a blow the blade goes round once and stands before your face
//   R.Brutal.manner(a, fn)   for tests: fixes both, { hate, grace }
(function (R) {
  'use strict';
  var B = R.Brutal, G = R.Rig7; if (!B || !B.fury || !G || !G.BODY || !G.BODY.ash7) return;
  var M = Math, A = G.BODY.ash7, old = A.live, set = null;
  // while you stand or go: all of it. In a blow: a little. Not named: a third
  var CALM = { idle: 1, stand: 1, walk: 1, stalk: 1, turnaway: 1, rise: 0.6, dash: 0.6, sprint: 0.6, kneel: 0, bow: 0, death: 0, slam: 0, tumble: 0, launch: 0, air: 0, hit: 0.2, parry: 0.15, pommel: 0.15, strike: 0.15, slash2: 0.15, spincut: 0.15, guard: 0.15, feint: 0.15, lock: 0.15 };
  var BLOW = { pommel: 1, strike: 1, slash2: 1, spincut: 1, parry: 1 };
  function noise(i) { var x = M.sin(i * 127.1 + 11.7) * 43758.5453; return x - M.floor(x); }
  function mix(P, i, v, k) { P[i] += (v - P[i]) * k; }
  B.manner = function (q) { set = q; };
  function scene(a) { var i, l = ['nfight', 'hfight'], c; for (i = 0; i < 2; i++) { c = R.Scenes && R.Scenes[l[i]]; if (c && c.stage && c.stage.P === a) return c; } return null; }
  A.live = function (P, s, a) {
    if (old) old.call(this, P, s, a); var c = scene(a), q = s.mn || (s.mn = { h: 0, g: 0, k: 1, t: -1, at: 0, v: '', from: -9, n: 0 }), dt, k, h, g, u, t = s.time, w, e, r; if (!c) return;
    dt = t - q.t; if (dt < 0 || dt > 0.3) dt = 1; q.t = t; if (t - q.at > 0.5 || t < q.at || !q.at) { q.at = t; q.h = set ? set.hate || 0 : B.fury(c); q.g = set ? set.grace || 0 : B.honor(c); }
    if (a.clip !== q.v) { if (BLOW[q.v] && CALM[a.clip] === 1) { q.from = t; q.n++; } q.v = a.clip; } k = CALM[a.clip]; if (k === undefined) k = 0.33; if (s.pen && s.pen.b > 0.1 || s.wt > 0.1) k *= 0.3; q.k += (k - q.k) * M.min(1, dt * 13); h = q.h * q.k; g = q.g * q.k; u = t - q.from;
    if (h > 0.02) {
      r = M.sin(t * 9) * 0.5 + 0.5; w = M.floor(t * 18); P[1] -= h * 3.6; P[2] += h * 7; P[3] -= h * (6.6 - 2 * r); P[4] += h * 3; P[20] += h * 12; P[5] += h * 4; P[7] -= h * 4.4;
      P[2] += h * (noise(w) - 0.5) * 1.3; P[12] += h * (noise(w + 3) - 0.5) * 1.1;
      if (k >= 0.6) { mix(P, 11, P[0] + 11 - 2 * r, h * 0.7); mix(P, 12, P[1] - 1 + 1.4 * r, h * 0.7); mix(P, 14, -34 + 5 * r, h * 0.8); if (P[24] !== undefined) P[24] *= 1 - h; mix(P, 16, P[2] + 6 + r, h); mix(P, 17, P[3] - 9, h); if (h > 0.4) P[19] = 1; }
      if (u >= 0 && u < 0.9) { e = M.exp(-u * 4.5) * h; P[2] += e * 11 * M.cos(u * 13); P[3] -= e * 6; P[0] += e * 6; P[20] += e * 16; P[11] += e * 5; P[12] -= e * 7; }      // it carries you past him
    }
    if (g > 0.02) {
      P[1] += g * 0.7; mix(P, 2, P[0] + 0.4, g * 0.9); P[3] += g * 1.6; P[4] *= 1 - g; mix(P, 20, 3, g * 0.8);
      if (k >= 0.6) { mix(P, 5, P[0] + 4.6, g * 0.6); mix(P, 7, P[0] - 3.6, g * 0.6); mix(P, 16, P[0] - 4.6, g); mix(P, 17, P[1] + 4.4, g); if (g > 0.4) { P[19] = 0; P[18] = -1; } mix(P, 11, P[2] + 9, g * 0.6); mix(P, 12, P[3] - 9 + 0.5 * M.sin(t * 2), g * 0.6); mix(P, 14, 24 + 2 * M.sin(t * 2), g * 0.7); }
      if (u >= 0 && u < 0.95 && k === 1) {      // once round, and up before the face: that was one of yours, and you owe him that much
        if (u < 0.34) { e = u / 0.34; e = e * e * (3 - 2 * e); P[14] = 24 + (q.n % 2 ? 1 : -1) * 360 * e + 62 * e; if (P[14] > 180) P[14] -= 360; if (P[14] < -180) P[14] += 360; mix(P, 11, P[2] + 9, g); mix(P, 12, P[3] - 5, g); } else { e = M.min(1, (0.95 - u) / 0.25) * g; mix(P, 14, 86, e); mix(P, 11, P[2] + 5.4, e); mix(P, 12, P[3] - 3.4, e); }
      }
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
