// SHOW ME MY RIVAL 2.0 - the same blow from both: three ways two equal blades meet. Written like every move: W starts on the left.
(function (R) {
  'use strict';
  var S = R.Beats.stances;
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  function mir(p) { return P(p, { x: -p.x, f: -(p.f || 1) }); }
  function both(k, d, w, l, more) { var f = { k: k, d: d, W: w, L: mir(P(w, l || {})) }, n; for (n in more || {}) f[n] = more[n]; return f; }
  var AL = S.A, BL = S.B, CL = S.C;
  R.Beats.add([
    // apart: both coil, both come, and the blades stop each other in the middle
    { id: 'clash', cls: 'T', from: 'A', to: 'B', swap: false, fr: [
      both('wind', 0.3, P(AL, { x: -66, y: 33, t: 60, tw: 0.7, af: [-150, -165], b: 160, bl: 38, lf: [18, 0], lb: [-16, 0], c: -50, cl: 0.8 }), { y: 36, t: 66 }),
      both('smear', 0.08, P(AL, { x: -38, y: 36, t: 56, af: [20, 44], b: 62, sw: -98, lf: [24, 0], lb: [-24, 3], c: 176, cl: 1.3 }), { b: 56, sw: -104 }),
      both('hit', 0.2, P(AL, { x: -35, y: 38, t: 64, af: [16, 54], b: 60, lf: [22, 0], lb: [-22, 0], c: 172, cl: 1.2 }), { t: 68, b: 55 }, { hit: [0, 84, 17, 90, 'block'], dust: [-58, -1, 58, 1] }),
      both('rec', 0.26, P(AL, { x: -37, y: 43, t: 90, af: [30, 72], b: 72, lf: [16, 0], lb: [-14, 0], c: -40, cl: 1 }), { t: 86, y: 41 }),
      both('land', 0.22, BL)
    ] },
    // in the bind: both give at once, and both go through to the other's side
    { id: 'breakpast', cls: 'T', from: 'B', to: 'C', swap: true, fr: [
      both('wind', 0.3, P(BL, { x: -29, y: 35, t: 62, af: [20, 66], b: 66, lf: [15, 0], lb: [-19, 0], c: -140, cl: 1 }), { y: 37 }),
      both('smear', 0.08, P(BL, { x: 12, y: 35, t: 48, tw: 0.2, af: [-12, -4], ab: [172, 164], b: -4, sw: -68, lf: [24, 0], lb: [-24, 3], c: 178, cl: 1.4 }), { b: 2, y: 37 }, { front: 'L' }),
      both('hit', 0.2, P(BL, { x: 40, y: 33, t: 46, tw: 0.2, af: [2, -4], ab: [176, 168], b: -3, lf: [24, 0], lb: [-28, 0], c: 178, cl: 1.4 }), { t: 52, b: 4 }, { hit: [0, 50, 22, 0, 'block'], dust: [14, -1, -14, 1] }),
      both('rec', 0.28, P(BL, { x: 32, y: 40, t: 72, af: [-70, -56], ab: [-100, -80], b: -56, lf: [16, 0], lb: [-12, 0], c: -130, cl: 1.1 }), { t: 76 }),
      both('land', 0.22, mir(CL))
    ] },
    // back to back: both turn with the same cut, the blades meet, and it throws them apart
    { id: 'spinapart', cls: 'T', from: 'C', to: 'A', swap: false, fr: [
      both('wind', 0.26, P(CL, { y: 37, t: 72, af: [-150, -165], ab: [-60, -30], b: -170, bl: 38, c: -40, cl: 0.9 }), { y: 39 }),
      both('wind', 0.14, { x: -32, f: 1, y: 37, t: 70, tw: 0.9, af: [150, 172], ab: [-140, -110], b: 176, bl: 38, lf: [14, 0], lb: [-12, 0], c: -10, cl: 1.1 }, { t: 74 }),
      both('smear', 0.08, { x: -37, f: 1, y: 38, t: 64, tw: 0.4, af: [8, 30], ab: 'grip', b: 38, sw: -138, lf: [18, 0], lb: [-18, 0], c: 160, cl: 1.3 }, { b: 32 }),
      both('hit', 0.2, { x: -36, f: 1, y: 39, t: 68, tw: 0.4, af: [8, 34], ab: 'grip', b: 40, lf: [18, 0], lb: [-18, 0], c: 150, cl: 1.2 }, { b: 34, t: 72 }, { hit: [0, 70, 19, 90, 'block'] }),
      both('rec', 0.3, { x: -56, f: 1, y: 35, t: 98, tw: 0.4, af: [50, 86], ab: [-150, -120], b: 96, lf: [20, 0], lb: [-8, 0], c: 14, cl: 1.2 }, { t: 94, b: 88 }, { dust: [-34, 1, 34, -1] }),
      both('land', 0.24, AL)
    ] }
  ]);
})(globalThis.RIVAL);
