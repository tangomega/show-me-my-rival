// SHOW ME MY RIVAL 2.0 - Beats, Guard over Strike: the loser commits first and biggest, the winner barely moves and answers at once.
(function (R) {
  'use strict';
  var S = R.Beats.stances;
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  function mir(p) { return P(p, { x: -p.x, f: -(p.f || 1) }); }
  var AL = S.A, AR = mir(S.A), BL = S.B, BR = mir(S.B), CL = S.C, CR = mir(S.C);
  R.Beats.add([
    // 1. Riposte, from apart: a long lunge dies on a blade that only stood up; the answer comes back down the same line
    { id: 'riposte', cls: 'GS', from: 'A', to: 'B', swap: false, fr: [
      { k: 'wind', d: 0.3, W: P(AL, { y: 42 }), L: P(AR, { x: 68, y: 31, t: 68, tw: 0.6, af: [-135, -20], ab: [-150, -100], b: 4, lf: [21, 0], lb: [-7, 0], c: -40, cl: 0.8 }) },
      { k: 'pre', d: 0.24, lines: -1, W: P(AL, { y: 42, t: 86, af: [-45, 5], ab: [-100, -85], b: 92, sw: 34 }), L: P(AR, { x: 36, y: 36, t: 55, tw: 0.1, h: 12, af: [10, 10], ab: [172, 180], b: 12, lf: [30, 0], lb: [-38, 0], c: 176, cl: 1.4 }), dust: [70, 1] },
      { k: 'smear', d: 0.08, W: P(AL, { x: -46, y: 40, t: 70, af: [20, 0], ab: [-140, -120], b: -6, sw: -98, lf: [24, 0], lb: [-27, 0], c: 170, cl: 1.1 }), L: P(AR, { x: 36, y: 35, t: 60, h: 0, af: [-10, -10], ab: [172, 180], b: -4, lf: [30, 0], lb: [-38, 0], c: 176, cl: 1.2 }) },
      { k: 'hit', d: 0.2, hit: [33, 68, 22, 4], W: P(AL, { x: -44, y: 38, t: 64, af: [14, 2], ab: [-150, -160], b: 4, lf: [22, 0], lb: [-29, 0], c: 175, cl: 1.2 }), L: P(AR, { x: 38, y: 32, t: 90, tw: 0.7, h: -28, af: [-40, -75], ab: [150, 110], b: -48, lf: [32, 0], lb: [-36, 0], c: 10, cl: 1.1 }) },
      { k: 'rec', d: 0.3, W: P(AL, { x: -36, y: 41, t: 76, tw: 0.4, af: [-10, 40], ab: 'grip', b: 48, lf: [14, 0], lb: [-15, 0], c: -140, cl: 1 }), L: P(AR, { x: 34, y: 26, t: 48, tw: 0.3, h: 22, af: [-70, -30], ab: [-80, -110], b: -18, lf: [22, 0], lb: [-30, 0], c: -60, cl: 0.9 }) },
      { k: 'land', d: 0.25, W: P(BL, { }), L: P(BR, { y: 38, t: 70 }) }
    ] },
    // 2. Turned aside, from the bind: he heaves down with everything, the other swings away like a door on its hinge foot;
    //    the blow buries itself where he stood, and a rising cut lifts the bent body and throws it back the way it came
    { id: 'turnaside', cls: 'GS', from: 'B', to: 'A', swap: false, fr: [
      { k: 'wind', d: 0.3, W: P(BL, { y: 39, t: 72 }), L: P(BR, { x: 38, y: 47, t: 104, tw: 0.3, af: [80, 110], ab: 'grip', b: 135, lf: [22, 0], lb: [-8, 0], c: -50, cl: 0.9 }) },
      { k: 'pre', d: 0.24, lines: -1, W: P(BL, { x: -55, y: 47, t: 96, tw: 1, af: [-110, -130], ab: [-80, -60], b: -125, lf: [9, 0], lb: [-9, 0], c: -20, cl: 0.9 }), L: P(BR, { x: 25, y: 36, t: 45, tw: 0.2, h: 14, af: [-70, -80], ab: 'grip', b: -42, sw: -115, lf: [28, 0], lb: [-21, 3], c: 150, cl: 1.3 }) },
      { k: 'smear', d: 0.08, W: P(BL, { x: -46, y: 36, t: 62, tw: 0.3, af: [10, 30], ab: [-160, -170], b: 45, sw: 170, lf: [24, 0], lb: [-18, 0], c: 178, cl: 1.2 }), L: P(BR, { x: 28, y: 40, t: 58, h: -5, af: [-60, -60], ab: [-90, -40], b: -30, lf: [28, 0], lb: [-20, 3], c: 150, cl: 1 }) },
      { k: 'hit', d: 0.2, hit: [34, 80, 24, 28], W: P(BL, { x: -40, y: 38, t: 58, tw: 0.3, af: [10, 20], ab: [-170, -160], b: 25, lf: [18, 0], lb: [-24, 0], c: 176, cl: 1.3 }), L: P(BR, { x: 36, y: 56, r: 25, t: 108, tw: 0.8, h: -20, af: [70, 20], ab: [30, -20], b: 150, lf: [16, -30, 1], lb: [-6, -42, 1], c: -10, cl: 1.3 }) },
      { k: 'rec', d: 0.3, W: P(AL, { x: -50, y: 44, t: 88, af: [40, 70], ab: [-100, -80], b: 62, lf: [4, 0], lb: [-14, 0], c: -150, cl: 1 }), L: P(AR, { x: 60, y: 30, t: 60, tw: 0.5, h: 10, af: [-60, -30], ab: [-95, -85], b: 20, lf: [20, 0], lb: [-16, 0], c: 20, cl: 1.2 }), dust: [72, 1] },
      { k: 'land', d: 0.25, W: P(AL, { }), L: P(AR, { y: 40, t: 74 }) }
    ] },
    // 3. Blind, from back to back: he spins with a great cut at the turned back; the blade drops behind the shoulders and stops it
    //    unseen; then the turn, inside his arms, hilt first into the body
    { id: 'blind', cls: 'GS', from: 'C', to: 'B', swap: false, fr: [
      { k: 'wind', d: 0.3, W: P(CL, { y: 42, af: [-70, -110], b: -78 }), L: P(CR, { f: -1, x: 38, y: 36, t: 80, tw: 1, af: [120, 160], ab: 'grip', b: 190, lf: [22, 0], lb: [-12, 0], c: 60, cl: 1.2 }) },
      { k: 'pre', d: 0.34, W: P(CL, { y: 43, t: 86, h: 8, af: [98, 178], ab: [-90, -80], b: -94, c: -80, cl: 0.9 }), L: P(CR, { f: -1, x: 36, y: 38, t: 68, tw: 0.3, af: [70, 58], ab: 'grip', b: -30, sw: -180, lf: [26, 0], lb: [-14, 0], c: 170, cl: 1.3 }) },
      { k: 'smear', d: 0.08, W: P(CL, { f: 1, x: -24, y: 38, t: 66, tw: 0.8, af: [-30, -10], ab: [-150, -120], b: 125, sw: 95, lf: [8, 0], lb: [-12, 0], c: 120, cl: 1.2 }), L: P(CR, { f: -1, x: 40, y: 41, t: 96, tw: 0.5, af: [100, 120], ab: [70, 90], b: 140, lf: [26, 0], lb: [-14, 0], c: 170, cl: 1 }) },
      { k: 'hit', d: 0.2, hit: [36, 50, 20, 0], W: P(CL, { f: 1, x: -12, y: 31, t: 44, tw: 0.2, af: [-14, -2], ab: [-165, -175], b: 150, lf: [16, 0], lb: [-24, 0], c: 176, cl: 1.3 }), L: P(CR, { f: -1, x: 47, y: 47, t: 68, tw: 0.2, h: 42, af: [165, 150], ab: [150, 200], b: 135, lf: [30, 5], lb: [-3, 0], c: 10, cl: 1.2 }) },
      { k: 'rec', d: 0.3, W: P(BL, { x: -24, y: 40, t: 74, af: [0, 50], b: 70, lf: [10, 0], lb: [-14, 0], c: -150, cl: 1 }), L: P(BR, { x: 36, y: 34, t: 60, h: 15, af: [-40, 20], ab: [-70, -120], b: 80, lf: [18, 0], lb: [-12, 0], c: -50, cl: 1 }) },
      { k: 'land', d: 0.25, W: P(BL, { }), L: P(BR, { y: 39, t: 72 }) }
    ] }
  ]);
})(globalThis.RIVAL);
