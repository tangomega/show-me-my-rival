(function (R) {
  'use strict';
  var S = R.Beats.stances;
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  function mir(p) { return P(p, { x: -p.x, f: -(p.f || 1) }); }
  // feet given as places in the world (fx front, bx back; fh, bh heights). sc: the body's size (FORMS.sc), so his feet land where they are written
  function Qs(sc) {
    return function (base, o) {
      var q = P(base, o), f = q.f || 1;
      if (o.fx !== undefined) q.lf = [(o.fx - q.x) * f / sc, o.fh || 0];
      if (o.bx !== undefined) q.lb = [(o.bx - q.x) * f / sc, o.bh || 0];
      delete q.fx; delete q.bx; delete q.fh; delete q.bh; return q;
    };
  }
  var Q = Qs(1), QW = Qs(1.15), QF = Qs(1.4);
  var AL = S.A, AR = mir(S.A);

  // the Blood Moon's mirrored drawings: one pose, written once, stood on both sides
  var M1 = { x: -62, y: 46, f: 1, t: 90, tw: 0.3, h: 0, af: [-20, 62], ab: [-112, -80], b: 84, lf: [10, 0], lb: [-10, 0], c: -96, cl: 0.9 };            // the salute: tall, point up
  var M2 = { x: -55, y: 35, f: 1, t: 70, tw: 0.8, h: 12, af: [118, 160], ab: [-30, 20], b: 168, bl: 40, lf: [19, 0], lb: [-17, 0], c: 160, cl: 0.8 };  // sunk, the blade laid back over the shoulder
  var M5 = { x: -46, y: 21, f: 1, t: 60, tw: 0.3, h: -42, af: [-100, -112], ab: [-80, -70], b: -165, lf: [15, 0], lb: [-13, 0], c: -92, cl: 1 }; // beaten: on a knee, the head hung, the point in the ground

  R.Beats.add([
    // THE WAKE. You come in fast and low. He does not look down: the spade's shaft turns your point aside, one long step carries him
    // past it to your flank, the spade goes into the ground behind your heels, and he turns you over like earth by standing up.
    // You land on your back. He plants the spade by your head and bows his.
    { id: 'wakeSig', cls: 'SIG', form: 'wake', from: '*', to: 'A', swap: false, fr: [
      { k: 'wind', d: 0.32, dust: [76, 1],
        W: QW(AL, { x: -60, y: 45, t: 90, tw: 0.2, h: 0, af: [-88, -86], ab: [-100, -80], b: -90, fx: -50, bx: -66, c: -92, cl: 0.9 }),
        L: Q(AR, { x: 64, y: 30, t: 62, tw: 0.6, h: 16, af: [150, 175], ab: [-40, 10], b: 170, bl: 38, fx: 46, bx: 76, c: 20, cl: 0.8 }) },
      { k: 'wind', d: 0.24, lines: -1, dust: [40, 1],
        W: QW(AL, { x: -60, y: 46, t: 92, tw: 0.3, h: 2, af: [-40, 10], ab: 'grip', b: -58, fx: -50, bx: -66, c: -96, cl: 0.9 }),
        L: Q(AR, { x: 26, y: 28, t: 38, tw: 0.3, h: 30, af: [14, 20], ab: [170, 150], b: 58, bl: 40, fx: 0, bx: 52, bh: 4, c: 178, cl: 1.3 }) },
      { k: 'wind', d: 0.34, dust: [24, 1],
        W: QW(AL, { x: -22, y: 35, t: 88, tw: 0.4, h: 0, af: [-66, -64], ab: 'grip', b: -64, fx: 6, bx: -68, c: -108, cl: 0.95 }),
        L: Q(AR, { x: 12, y: 31, t: 46, tw: 0.3, h: -24, af: [10, 30], ab: [-150, -120], b: 40, bl: 40, fx: -8, bx: 30, c: 170, cl: 0.9 }) },
      { k: 'smear', d: 0.08,
        W: QW(AL, { x: -22, y: 41, t: 92, tw: 0.4, h: 0, af: [-60, -30], ab: 'grip', b: 20, sw: 84, fx: 6, bx: -68, c: -100, cl: 0.95 }),
        L: Q(AR, { x: 42, y: 46, t: 200, tw: 0.2, h: 20, af: [130, 100], ab: [-160, 170], b: 120, lf: [3, 28, 1], lb: [18, 12, 1], c: -40, cl: 1 }) },
      { k: 'hit', d: 0.22, hit: [53, 101, 20, 30],
        W: QW(AL, { x: -22, y: 41, t: 93, tw: 0.4, h: 0, af: [-50, -20], ab: 'grip', b: 26, fx: 6, bx: -68, c: -98, cl: 0.95 }),
        L: Q(AR, { x: 60, y: 68, t: 256, tw: 0.2, h: 24, af: [-70, -110], ab: [-120, -80], b: -100, bl: 36, lf: [7, 32, 1], lb: [18, 18, 1], c: -84, cl: 1.1 }) },
      { k: 'rec', d: 0.3, dust: [44, -1, 80, 1],
        W: QW(AL, { x: -22, y: 41, t: 92, tw: 0.3, h: 0, af: [-50, -10], ab: 'grip', b: 16, fx: 6, bx: -68, c: -96, cl: 0.9 }),
        L: Q(AR, { x: 56, y: 7, t: 171, tw: 0.2, h: 14, af: [120, 60], ab: [-170, 150], b: 30, bl: 30, lf: [17, 13, 1], lb: [27, -2, 1], c: 4, cl: 0.7 }) },
      { k: 'rec', d: 0.5,
        W: QW(AL, { x: 0, y: 44, t: 90, tw: 0.2, h: -38, af: [-88, -86], ab: [-100, -80], b: -90, fx: 8, bx: -10, c: -92, cl: 0.9 }),
        L: Q(AR, { x: 56, y: 6, t: 174, tw: 0.2, h: 4, af: [-178, 176], ab: [-170, 150], b: 180, bl: 24, lf: [18, 8, 1], lb: [28, -2, 1], c: 2, cl: 0.7 }) },
      { k: 'land', d: 0.25, W: P(AL, {}), L: P(AR, {}) }
    ] },

    // THE FEAST. The host leans back, belly out, and lets the ladle down behind him as into a pot. You go in under his guard.
    // He serves: one scoop from the floor that takes you from below and puts you up over his head. You come down hard;
    // the ladle already stands beside him like a staff.
    { id: 'feastSig', cls: 'SIG', form: 'feast', from: '*', to: 'A', swap: false, fr: [
      { k: 'wind', d: 0.34,
        W: QF(AL, { x: -50, y: 44, t: 100, tw: 0.5, h: -8, af: [-110, -170], ab: [-40, 10], b: -95, bl: 40, fx: -34, bx: -62, c: -80, cl: 0.9 }),
        L: Q(AR, { x: 62, y: 36, t: 70, tw: 0.5, h: 10, af: [140, 170], ab: [-40, 0], b: 150, bl: 40, fx: 46, bx: 74, c: -50, cl: 0.8 }) },
      { k: 'wind', d: 0.3, lines: -1, dust: [44, 1],
        W: QF(AL, { x: -48, y: 39, t: 112, tw: 0.6, h: -14, af: [-100, -150], ab: [10, 50], b: -84, bl: 34, fx: -34, bx: -62, c: -60, cl: 0.9 }),
        L: Q(AR, { x: 24, y: 26, t: 40, tw: 0.3, h: 30, af: [8, 12], ab: [172, 150], b: 14, sw: -100, fx: 0, bx: 50, bh: 4, c: 178, cl: 1.3 }) },
      { k: 'smear', d: 0.08,
        W: QF(AL, { x: -54, y: 42, t: 90, tw: 0.5, h: 6, af: [-80, 30], ab: [-150, -120], b: -12, sw: 150, fx: -34, bx: -62, c: -130, cl: 1 }),
        L: Q(AR, { x: 40, y: 72, t: 16, tw: 0.3, h: 10, af: [-40, -70], ab: [-130, -90], b: -40, lf: [-6, -34, 1], lb: [-22, -26, 1], c: -90, cl: 1.1 }) },
      { k: 'hit', d: 0.24, hit: [42, 96, 16, 84],
        W: QF(AL, { x: -56, y: 46, t: 98, tw: 0.5, h: 4, af: [-70, 50], ab: [-150, -120], b: 10, fx: -34, bx: -62, c: -120, cl: 1 }),
        L: Q(AR, { x: 46, y: 110, t: -24, tw: 0.3, h: -20, af: [-60, -100], ab: [-110, -70], b: -80, bl: 36, lf: [-16, -24, 1], lb: [-24, -14, 1], c: -90, cl: 1.2 }) },
      { k: 'rec', d: 0.26,
        W: QF(AL, { x: -52, y: 45, t: 94, tw: 0.4, h: 0, af: [-70, 30], ab: [-120, -80], b: 30, fx: -34, bx: -62, c: -100, cl: 0.9 }),
        L: Q(AR, { x: 54, y: 60, t: -70, tw: 0.2, h: 20, af: [-100, -80], ab: [-60, -90], b: -110, bl: 36, lf: [16, 26, 1], lb: [24, 12, 1], c: 90, cl: 1.2 }) },
      { k: 'rec', d: 0.42, dust: [36, -1, 78, 1],
        W: QF(AL, { x: -54, y: 44, t: 98, tw: 0.5, h: -6, af: [-50, 0], ab: [-130, -150], b: -90, fx: -36, bx: -64, c: -96, cl: 0.9 }),
        L: Q(AR, { x: 58, y: 8, t: 14, tw: 0.2, h: 30, af: [10, -30], ab: [-20, -60], b: 0, bl: 30, lf: [-18, -3, 1], lb: [-26, 6, 1], c: 176, cl: 0.7 }) },
      { k: 'land', d: 0.25, W: P(AL, {}), L: P(AR, {}) }
    ] },

    // THE BLOOD MOON. You raise your sword and so does he; you sink for the cut and so does he. You cut. He makes the same cut,
    // and his sword is longer: it is through you across the whole gap while your point is still in the air. You go to a knee.
    // He looks at it, and goes to the same knee.
    { id: 'moonSig', cls: 'SIG', form: 'moon', from: '*', to: 'A', swap: false, fr: [
      { k: 'wind', d: 0.34, W: P(M1, {}), L: mir(M1) },
      { k: 'wind', d: 0.32, W: P(M2, {}), L: mir(M2) },
      { k: 'smear', d: 0.08, lines: 1,
        W: Q(AL, { x: -52, y: 33, t: 54, tw: 0.5, h: 24, af: [8, 2], ab: [176, 168], b: 0, sw: -120, fx: -24, bx: -72, c: 176, cl: 1.3 }),
        L: Q(AR, { x: 50, y: 39, t: 78, tw: 0.7, h: 8, af: [80, 100], ab: [-40, 10], b: 108, sw: -60, bl: 44, fx: 30, fh: 7, bx: 62, c: 170, cl: 0.9 }) },
      { k: 'hit', d: 0.24, hit: [46, 64, 17, 4], dust: [-70, -1],
        W: Q(AL, { x: -50, y: 31, t: 48, tw: 0.5, h: 30, af: [4, 0], ab: [178, 170], b: 0, fx: -22, bx: -74, c: 178, cl: 1.4 }),
        L: Q(AR, { x: 54, y: 44, t: 112, tw: 0.5, h: -34, af: [50, 30], ab: [-150, -110], b: 10, bl: 44, fx: 34, fh: 10, bx: 64, c: 10, cl: 1.2 }) },
      { k: 'rec', d: 0.3, dust: [62, 1],
        W: Q(AL, { x: -52, y: 40, t: 78, tw: 0.4, h: 4, af: [-40, 10], ab: [-110, -70], b: 34, fx: -34, bx: -68, c: -140, cl: 1 }),
        L: Q(AR, { x: 58, y: 28, t: 74, tw: 0.3, h: -30, af: [-50, -60], ab: [-130, -90], b: -60, bl: 40, fx: 44, bx: 70, c: -40, cl: 1 }) },
      { k: 'rec', d: 0.42, W: P(M5, {}), L: mir(M5) },
      { k: 'land', d: 0.25, W: P(AL, {}), L: P(AR, {}) }
    ] }
  ]);
})(globalThis.RIVAL);
