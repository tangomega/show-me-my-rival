(function (R) {
  'use strict';
  var S = R.Beats.stances;
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  function mir(p) { return P(p, { x: -p.x, f: -(p.f || 1) }); }
  var AL = S.A, AR = mir(S.A), BL = S.B, BR = mir(S.B), CL = S.C, CR = mir(S.C);
  R.Beats.add([
    // 1. Strike over Feint, from apart: he plays with his point, and the other is already through him and out the far side
    { id: 'pass', cls: 'SF', from: 'A', to: 'C', swap: true, fr: [
      { k: 'wind', d: 0.3, W: P(AL, { x: -50, y: 30, t: 52, tw: 0.6, af: [-150, -170], ab: 'grip', b: 172, lf: [20, 0], lb: [-22, 0], c: 10, cl: 0.6 }), L: P(AR, { x: 40, y: 44, t: 96, af: [20, 70], ab: [-100, -40], b: 100, c: -80 }) },
      { k: 'smear', d: 0.09, lines: 1, W: P(AL, { x: 8, y: 30, t: 30, tw: 0.2, af: [10, 5], ab: [170, 175], b: 2, sw: -170, lf: [30, 0], lb: [-30, 4], c: 178, cl: 1.4 }), L: P(AR, { x: 40, y: 44, t: 100, af: [40, 80], ab: [-100, -40], b: 110, c: -70 }) },
      { k: 'hit', d: 0.2, hit: [36, 56, 26, 8], W: P(AL, { x: 68, y: 30, t: 40, tw: 0.2, af: [15, 10], ab: [175, 170], b: 6, lf: [26, 0], lb: [-30, 0], c: 176, cl: 1.4 }), L: P(AR, { x: 34, y: 46, t: 116, tw: 0.8, af: [80, 120], ab: [150, 100], b: 150, lf: [10, 0], lb: [-8, 6], c: 20, cl: 1.2 }), dust: [40, -1] },
      { k: 'rec', d: 0.32, W: P(AL, { x: 54, y: 36, t: 62, af: [-30, -20], ab: [-120, -100], b: -20, lf: [22, 0], lb: [-18, 0], c: -150, cl: 1.1 }), L: P(AR, { x: 18, y: 30, t: 60, tw: 0.4, af: [-80, -60], ab: [-60, -20], b: -30, lf: [16, 0], lb: [-14, 0], c: -40, cl: 1 }) },
      { k: 'land', d: 0.25, W: P(mir(CL), { }), L: P(mir(CR), { y: 36, t: 70 }) }
    ] }
  ]);
})(globalThis.RIVAL);
