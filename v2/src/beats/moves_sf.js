(function (R) {
  'use strict';
  var S = R.Beats.stances;
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  function mir(p) { return P(p, { x: -p.x, f: -(p.f || 1) }); }
  // feet given as places in the world (fx front, bx back; fh, bh heights), so a planted foot can be seen to stay where it was
  function Q(base, o) {
    var q = P(base, o), f = q.f || 1;
    if (o.fx !== undefined) q.lf = [(o.fx - q.x) * f, o.fh || 0];
    if (o.bx !== undefined) q.lb = [(o.bx - q.x) * f, o.bh || 0];
    delete q.fx; delete q.bx; delete q.fh; delete q.bh; return q;
  }
  var AL = S.A, AR = mir(S.A), BL = S.B, BR = mir(S.B), CL = S.C, CR = mir(S.C);
  R.Beats.add([
    // 1. Strike over Feint, from apart. He comes in on a false step, his point drawing circles; the other sinks onto the back leg,
    //    goes through under the circling point in one stride with the blade trailing flat across his belly, and stands up beyond him.
    { id: 'pass', cls: 'SF', from: 'A', to: 'C', swap: true, fr: [
      { k: 'wind', d: 0.28, W: Q(AL, { x: -62, y: 36, t: 66, tw: 0.5, h: 14, af: [-95, -150], b: 150, bl: 36, fx: -46, bx: -73, c: -60, cl: 0.8 }),
        L: Q(AR, { x: 46, y: 46, t: 92, tw: 0.2, af: [25, 60], ab: [-150, -120], b: 80, sw: 150, bl: 40, fx: 28, bx: 58, c: -70, cl: 0.9 }) },
      { k: 'wind', d: 0.24, W: Q(AL, { x: -67, y: 27, t: 44, tw: 0.7, h: 30, af: [-110, -165], b: 160, bl: 30, fx: -46, bx: -73, c: -20, cl: 0.7 }), dust: [-74, -1],
        L: Q(AR, { x: 26, y: 43, t: 80, tw: 0.2, af: [20, 10], ab: [170, 130], b: 12, sw: -100, bl: 40, fx: 6, bx: 42, c: 170, cl: 0.8 }) },
      { k: 'smear', d: 0.08, lines: 1, W: Q(AL, { x: 44, y: 31, t: 32, tw: 0.3, h: 30, af: [178, 180], ab: [-10, 20], b: 181, bl: 92, sw: 11, fx: 72, bx: 16, bh: 5, c: 180, cl: 1.4 }),
        L: Q(AR, { x: 4, y: 47, t: 94, tw: 0.3, af: [60, 80], ab: [160, 120], b: 84, fx: -6, bx: 16, c: 150, cl: 0.8 }) },
      { k: 'hit', d: 0.2, hit: [-6, 55, 24, 4], dust: [30, -1],
        W: Q(AL, { x: 54, y: 28, t: 40, tw: 0.4, h: 26, af: [150, 140], ab: [-30, 10], b: 124, fx: 80, bx: 27, c: 178, cl: 1.3 }),
        L: Q(AR, { x: -6, y: 50, t: 36, tw: 0.3, h: -40, af: [-30, -70], ab: [-140, -100], b: -110, fx: -14, bx: 4, bh: 7, c: 20, cl: 1.2 }) },
      { k: 'rec', d: 0.32, W: Q(AL, { x: 36, y: 38, t: 70, tw: 0.2, af: [-150, -120], ab: [-70, -40], b: -100, fx: 50, bx: 24, c: -150, cl: 1 }),
        L: Q(AR, { x: -16, y: 24, t: 50, tw: -0.2, h: -30, af: [-60, -80], ab: [-120, -70], b: -75, bl: 30, fx: -32, bx: -4, c: -30, cl: 1 }) },
      { k: 'land', d: 0.25, W: P(mir(CL), {}), L: P(mir(CR), { y: 40, t: 74 }) }
    ] },
    // 2. Strike over Feint, from the bind. He slips his blade off the cross to come round; the other puts a shoulder into him,
    //    goes up tall with both hands and brings the whole blade straight down. He is beaten to a knee and skids off to arm's length.
    { id: 'cleave', cls: 'SF', from: 'B', to: 'A', swap: false, fr: [
      { k: 'wind', d: 0.26, dust: [-48, -1],
        W: Q(BL, { x: -17, y: 37, t: 54, tw: 0.9, h: 20, af: [60, 100], b: 100, fx: -2, bx: -46, c: 175, cl: 1 }),
        L: Q(BR, { x: 40, y: 45, t: 108, tw: 0.4, h: 10, af: [-40, -80], ab: [140, 100], b: -110, sw: -110, bl: 34, fx: 22, fh: 7, bx: 50, c: 10, cl: 1 }) },
      { k: 'wind', d: 0.3,
        W: Q(BL, { x: -32, y: 50, t: 98, tw: 0.2, h: -8, af: [80, 110], b: 150, fx: -18, bx: -46, c: -80, cl: 1.1 }),
        L: Q(BR, { x: 46, y: 42, t: 100, tw: 0.5, af: [-20, 40], ab: [-150, -170], b: 70, fx: 30, bx: 58, c: 0, cl: 0.8 }) },
      { k: 'smear', d: 0.08,
        W: Q(BL, { x: -20, y: 36, t: 54, tw: 0.3, h: 14, af: [-6, -14], b: -22, sw: -176, fx: 12, bx: -46, c: 120, cl: 1.2 }),
        L: Q(BR, { x: 47, y: 38, t: 96, tw: 0.5, af: [40, 70], ab: [-150, -170], b: 150, fx: 30, bx: 58, c: -20, cl: 0.8 }) },
      { k: 'hit', d: 0.22, hit: [46, 40, 26, -58], dust: [-40, -1, 70, 1],
        W: Q(BL, { x: -12, y: 29, t: 34, tw: 0.3, h: 32, af: [-12, -16], b: -30, fx: 14, bx: -46, c: 125, cl: 1.1 }),
        L: Q(BR, { x: 58, y: 22, t: 70, tw: 0.4, h: -36, af: [150, 110], ab: [-150, -100], b: 60, fx: 40, bx: 70, c: 90, cl: 1.3 }) },
      { k: 'rec', d: 0.3, dust: [44, -1],
        W: Q(BL, { x: -44, y: 37, t: 68, tw: 0.3, af: [-60, -40], b: -38, fx: -26, bx: -60, c: -150, cl: 1 }),
        L: Q(BR, { x: 64, y: 28, t: 58, tw: 0.3, h: 10, af: [-50, 10], ab: [-110, -80], b: 98, fx: 46, bx: 76, c: 160, cl: 1.1 }) },
      { k: 'land', d: 0.25, W: P(AL, {}), L: P(AR, { y: 40, t: 76 }) }
    ] },
    // 3. Strike over Feint, back to back. He starts a turn the long way round with his blade wheeling overhead; the other turns
    //    the short way, flat and level at the height of the chest. He gets his blade in the way with his back bent over it, and they lock.
    { id: 'turncut', cls: 'SF', from: 'C', to: 'B', swap: false, fr: [
      { k: 'wind', d: 0.26,
        W: Q(CL, { x: -24, y: 38, t: 72, tw: -0.9, h: 10, af: [-20, 40], ab: [-30, 10], b: 60, bl: 36, fx: -36, bx: -16, c: -120, cl: 0.9 }),
        L: Q(CR, { x: 27, y: 49, t: 90, tw: -0.9, af: [70, 110], ab: [40, 100], b: 150, sw: 140, bl: 40, fx: 36, bx: 16, bh: 6, c: -60, cl: 1 }) },
      { k: 'wind', d: 0.24,
        W: Q(BL, { x: -30, y: 33, t: 104, tw: 1, h: -16, af: [170, 150], ab: [-170, 160], b: 172, bl: 32, fx: -16, bx: -38, c: -20, cl: 1 }),
        L: Q(BR, { x: 27, y: 50, t: 86, tw: 1, af: [100, 70], ab: [60, 100], b: 20, sw: -130, bl: 40, fx: 16, bx: 40, bh: 12, c: -150, cl: 1.2 }) },
      { k: 'smear', d: 0.08, lines: 1,
        W: Q(BL, { x: -31, y: 37, t: 70, tw: 0.9, h: 10, af: [10, 2], ab: [176, 170], b: 0, bl: 58, sw: -32, fx: -16, bx: -48, c: 150, cl: 1.4 }),
        L: Q(BR, { x: 33, y: 45, t: 108, tw: 0.6, af: [10, 40], ab: 'grip', b: 62, fx: 16, bx: 50, bh: 3, c: -160, cl: 1 }) },
      { k: 'hit', d: 0.2, hit: [35, 63, 14, 0, 'block'], dust: [56, 1],
        W: Q(BL, { x: -30, y: 35, t: 62, tw: 0.9, h: 14, af: [10, 2], ab: [174, 168], b: 0, bl: 37, fx: -16, bx: -50, c: 176, cl: 1.4 }),
        L: Q(BR, { x: 38, y: 40, t: 125, tw: 0.4, h: -20, af: [-50, -20], ab: 'grip', b: 99, bl: 48, fx: 16, bx: 54, c: 0, cl: 1.3 }) },
      { k: 'rec', d: 0.3,
        W: Q(BL, { x: -29, y: 38, t: 68, tw: 0.6, af: [12, 40], b: 34, fx: -16, bx: -48, c: -160, cl: 1.1 }),
        L: Q(BR, { x: 34, y: 39, t: 100, tw: 0.5, af: [30, 70], b: 100, fx: 16, bx: 50, c: -50, cl: 1 }) },
      { k: 'land', d: 0.25, W: P(BL, {}), L: P(BR, {}) }
    ] }
  ]);
})(globalThis.RIVAL);
