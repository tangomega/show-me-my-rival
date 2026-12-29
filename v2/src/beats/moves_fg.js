(function (R) {
  'use strict';
  var S = R.Beats.stances;
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  function mir(p) { return P(p, { x: -p.x, f: -(p.f || 1) }); }
  var AL = S.A, AR = mir(S.A), BL = S.B, BR = mir(S.B), CL = S.C, CR = mir(S.C);
  R.Beats.add([
    // 1. Feint over Guard, from apart: the whole sky comes down on him, he roofs himself against it, and the cut goes in under the roof
    { id: 'falsehigh', cls: 'FG', from: 'A', to: 'B', swap: false, fr: [
      { k: 'wind', d: 0.32, W: P(AL, { x: -58, y: 39, t: 106, tw: 0.7, h: -10, af: [95, 105], ab: 'grip', b: 112, lf: [16, 0], lb: [-10, 0], c: -60, cl: 0.9 }), L: P(AR, { x: 58, y: 42, t: 86, af: [-40, 20], ab: 'grip', b: 60 }) },
      { k: 'wind', d: 0.26, W: P(AL, { x: -44, y: 50, t: 84, tw: 0.8, h: -6, af: [95, 80], ab: 'grip', b: 112, lf: [18, 0], lb: [-16, 0], c: -150, cl: 1.1 }), L: P(AR, { x: 40, y: 38, t: 98, tw: 0.6, h: 14, af: [70, 100], ab: 'grip', b: 168, lf: [16, 0], lb: [-16, 0], c: -60, cl: 1 }) },
      { k: 'smear', d: 0.08, lines: 1, W: P(AL, { x: -26, y: 26, t: 40, tw: 0.3, af: [-30, -12], ab: [170, 160], b: -8, sw: 180, lf: [28, 0], lb: [-30, 0], c: 170, cl: 1.3 }), L: P(AR, { x: 40, y: 38, t: 100, tw: 0.6, h: 18, af: [70, 100], ab: 'grip', b: 168, lf: [16, 0], lb: [-16, 0], c: -60, cl: 1 }) },
      { k: 'hit', d: 0.2, hit: [38, 36, 26, 4, 'cut'], dust: [0, -1], W: P(AL, { x: -22, y: 24, t: 34, tw: 0.2, af: [0, 6], ab: [176, 170], b: 6, lf: [30, 0], lb: [-32, 0], c: 178, cl: 1.4 }), L: P(AR, { x: 52, y: 46, t: 44, tw: 0.2, h: -24, af: [110, 150], ab: [40, 10], b: 160, lf: [10, 0], lb: [-12, 6], c: 170, cl: 1.2 }) },
      { k: 'rec', d: 0.3, W: P(AL, { x: -36, y: 34, t: 66, tw: 0.4, af: [-10, 40], ab: 'grip', b: 50, lf: [22, 0], lb: [-20, 0], c: -150, cl: 1 }), L: P(AR, { x: 42, y: 34, t: 52, tw: 0.3, h: -24, af: [-20, 30], ab: [-80, -30], b: 80, lf: [14, 0], lb: [-14, 0], c: -120, cl: 1 }) },
      { k: 'land', d: 0.24, W: P(BL, { }), L: P(BR, { y: 37, t: 66 }) }
    ] },
    // 2. Feint over Guard, from the bind: the wall he leans on is taken away, he falls through the door, and is cut across the back going out
    { id: 'slip', cls: 'FG', from: 'B', to: 'C', swap: true, fr: [
      { k: 'wind', d: 0.28, W: P(BL, { x: -34, y: 34, t: 70, tw: 0.6, af: [20, 66], ab: 'grip', b: 62, lf: [18, 0], lb: [-16, 0], c: -150, cl: 1 }), L: P(BR, { x: 30, y: 44, t: 64, tw: 0.5, af: [20, 50], ab: 'grip', b: 50, lf: [16, 0], lb: [-18, 0], c: -160, cl: 1.1 }) },
      { k: 'wind', d: 0.22, W: P(BL, { x: -38, y: 32, t: 108, tw: 1, h: -10, af: [-150, -170], ab: [-60, -20], b: 176, lf: [22, 0], lb: [-10, 0], c: -40, cl: 0.9 }), L: P(BR, { x: 22, y: 44, t: 46, tw: 0.4, h: 10, af: [40, 60], ab: 'grip', b: 66, lf: [22, 0], lb: [-20, 6], c: 170, cl: 1.2 }) },
      { k: 'smear', d: 0.08, lines: 1, W: P(BL, { x: 30, y: 34, t: 62, tw: 0.8, af: [120, 150], ab: [-20, 10], b: 150, sw: 170, lf: [26, 0], lb: [-24, 4], c: 176, cl: 1.4 }), L: P(BR, { x: -16, y: 36, t: 34, tw: 0.3, h: 10, af: [20, 30], ab: [0, 20], b: 30, lf: [26, 0], lb: [-22, 10], c: 170, cl: 1.3 }) },
      { k: 'hit', d: 0.2, hit: [-12, 62, 26, 176, 'cut'], dust: [30, -1], W: P(BL, { x: 38, y: 34, t: 58, tw: 1, af: [172, 178], ab: [10, 30], b: 178, lf: [28, 0], lb: [-28, 0], c: 178, cl: 1.4 }), L: P(BR, { x: -14, y: 45, t: 114, tw: 0.8, h: -24, af: [100, 140], ab: [150, 110], b: 130, lf: [14, 0], lb: [-6, 8], c: 10, cl: 1.2 }) },
      { k: 'rec', d: 0.3, W: P(BL, { x: 32, y: 38, t: 72, tw: 0.3, af: [-140, -120], ab: [-70, -60], b: -150, lf: [18, 0], lb: [-18, 0], c: -150, cl: 1.1 }), L: P(BR, { x: -22, y: 30, t: 54, tw: 0.3, h: -20, af: [-60, -30], ab: [-50, -10], b: -40, lf: [20, 0], lb: [-14, 0], c: -40, cl: 1 }) },
      { k: 'land', d: 0.24, W: P(mir(CL), { }), L: P(mir(CR), { y: 37, t: 72 }) }
    ] },
    // 3. Feint over Guard, from back to back: the blade goes up on one side for him to look at, and the heel comes up on the other
    { id: 'heel', cls: 'FG', from: 'C', to: 'A', swap: false, fr: [
      { k: 'wind', d: 0.28, W: P(CL, { x: -28, y: 36, t: 70, tw: -0.9, af: [-20, 10], ab: [-60, -20], b: 20, lf: [14, 0], lb: [-12, 0], c: -100, cl: 0.9 }), L: P(CR, { x: 24, y: 42, t: 90, tw: 1, af: [60, 100], ab: [120, 100], b: 110, lf: [8, 0], lb: [-10, 0], c: -40, cl: 1 }) },
      { k: 'wind', d: 0.22, W: P(CL, { x: -38, y: 42, t: 62, tw: -0.6, af: [40, 70], ab: [-40, 0], b: 60, lf: [2, 0], lb: [16, 34], c: -60, cl: 0.8 }), L: P(AR, { x: 16, y: 40, t: 96, tw: 0.6, h: 10, af: [60, 96], ab: 'grip', b: 104, lf: [14, 0], lb: [-14, 0], c: -20, cl: 1.2 }) },
      { k: 'smear', d: 0.08, lines: 1, W: P(CL, { x: -38, y: 42, t: 36, tw: -0.4, af: [110, 125], ab: [-30, 0], b: 138, sw: 90, lf: [4, 0], lb: [-30, 34], c: -150, cl: 1.1 }), L: P(AR, { x: 16, y: 40, t: 98, tw: 0.6, h: 14, af: [64, 98], ab: 'grip', b: 104, lf: [14, 0], lb: [-14, 0], c: -40, cl: 1.1 }) },
      { k: 'hit', d: 0.2, hit: [8, 58, 22, 20, 'block'], W: P(CL, { x: -38, y: 44, t: 30, tw: -0.3, h: 20, af: [100, 112], ab: [-20, 10], b: 124, lf: [2, 0], lb: [-44, 56], c: -170, cl: 1.2 }), L: P(AR, { x: 20, y: 60, t: 46, tw: 0.3, h: -20, af: [30, 50], ab: [10, 30], b: 70, lf: [22, -18, 1], lb: [12, -28, 1], c: 10, cl: 1.3 }) },
      { k: 'rec', d: 0.26, lines: 1, W: P(AL, { x: -54, y: 38, t: 80, tw: 0.6, af: [-80, -40], ab: [-110, -60], b: -10, lf: [18, 0], lb: [-10, 0], c: -60, cl: 1 }), L: P(AR, { x: 54, y: 56, t: 70, tw: 0.3, r: 16, h: -10, af: [10, 40], ab: [-10, 20], b: 60, lf: [16, -30, 1], lb: [-4, -36, 1], c: 10, cl: 1.4 }) },
      { k: 'land', d: 0.26, dust: [56, 1], W: P(AL, { }), L: P(AR, { y: 34, t: 62, lf: [18, 0], lb: [-16, 0], c: 20, cl: 1.2 }) }
    ] }
  ]);
})(globalThis.RIVAL);
