// Signature moves of three of the Rival's bodies: what the body plays when its heavy blow lands. W is always him, L the hooded player.
//   bellSig  the Bell Tower: a clapper. Drawn back and up, the strike goes into where he hung, he comes through a beat late.
//   naveSig  the Nave: a door. He gives no step; the blow stops on the board; he lifts the bar level and shuts it.
//   kilnSig  the Kiln: the hammer goes first and drags him after it; three drawings up, one down; then he tears it out of the floor.
(function (R) {
  'use strict';
  var S = R.Beats.stances;
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  function mir(p) { return P(p, { x: -p.x, f: -(p.f || 1) }); }
  // feet given as places in the world (fx front, bx back; fh, bh heights); sc is the body's size (FORMS.sc), 1 for the player
  function Q(base, o, sc) {
    var q = P(base, o), f = q.f || 1; sc = sc || 1;
    if (o.fx !== undefined) q.lf = [(o.fx - q.x) * f / sc, o.fh || 0];
    if (o.bx !== undefined) q.lb = [(o.bx - q.x) * f / sc, o.bh || 0];
    delete q.fx; delete q.bx; delete q.fh; delete q.bh; return q;
  }
  var AL = S.A, AR = mir(S.A);
  // the Bell Tower hangs head down: 90 is DOWN on the page for him, his "floor" is the beam. Legs straight up the rope, turning with r.
  function H(o) { return P({ f: 1, t: 90, tw: 0.2, lf: [3, -56, 1], lb: [-3, -53, 1], ab: [84, 96], af: [80, 70], b: 85, c: 90, cl: 1 }, o); }
  // the Nave never moves his feet or his board: only the arms and the bar change
  function D(o) { return P(AL, o); }
  // the Kiln: feet in the world, size 1.22
  function K(o) { return Q(AL, o, 1.22); }
  R.Beats.add([
    { id: 'bellSig', cls: 'SIG', form: 'bell', from: '*', to: 'A', swap: false, fr: [
      // he lets himself be hauled back; you take it for an opening and run
      { k: 'wind', d: 0.24,
        W: H({ x: -60, y: 41, r: 10, t: 96, af: [-20, -110], ab: [-40, -120], b: 80, bl: 34, c: 70 }),
        L: Q(AR, { x: 62, y: 36, t: 68, tw: 0.5, h: 8, af: [-150, -175], ab: [-40, 10], b: 150, fx: 48, bx: 74, c: -80, cl: 0.9 }) },
      { k: 'wind', d: 0.26, lines: -1,
        W: H({ x: -52, y: 35, r: 30, t: 100, af: [-40, -110], ab: [-60, -120], b: 66, bl: 28, c: 50, cl: 1.1 }),
        L: Q(AR, { x: 38, y: 34, t: 52, tw: 0.3, h: 14, af: [-165, -175], ab: [-20, 30], b: 172, fx: 18, bx: 56, bh: 9, c: 178, cl: 1.3 }) },
      // the top of the arc: he is slow there. Your cut goes through the place where his mask hung
      { k: 'wind', d: 0.3, dust: [4, 1],
        W: H({ x: -47, y: 31, r: 44, t: 104, af: [-60, -100], ab: [-70, -110], b: 56, bl: 20, c: 40, cl: 1 }),
        L: Q(AR, { x: 18, y: 30, t: 46, tw: 0.4, h: 16, af: [-14, -24], ab: [170, 150], b: -8, sw: -64, fx: -6, bx: 42, c: 176, cl: 1.3 }) },
      // nothing there. He is late
      { k: 'wind', d: 0.3,
        W: H({ x: -46, y: 30, r: 48, t: 100, h: -16, af: [-50, -80], ab: [-70, -100], b: 50, bl: 22, c: 60, cl: 1 }),
        L: Q(AR, { x: 20, y: 33, t: 58, tw: 0.4, h: -34, af: [-30, -50], ab: [150, 120], b: -46, fx: -6, bx: 42, c: -130, cl: 1 }) },
      // one drawing for the whole fall: the weight comes round under your feet
      { k: 'smear', d: 0.08, lines: 1,
        W: H({ x: -50, y: 38, r: 18, t: 84, af: [8, -12], ab: [20, 0], b: 10, bl: 26, sw: -150, c: 170, cl: 1.3 }),
        L: Q(AR, { x: 20, y: 34, t: 62, tw: 0.4, h: -40, af: [-30, -50], ab: [150, 120], b: -50, fx: -6, bx: 42, c: -120, cl: 1 }) },
      { k: 'hit', d: 0.2, hit: [56, 66, 20, 35],
        W: H({ x: -42, y: 46, r: -6, t: 76, af: [24, 2], ab: [32, 10], b: -42, bl: 28, c: 175, cl: 1.3 }),
        L: P(AR, { x: 30, y: 66, r: -112, t: 84, tw: 0.3, h: -20, af: [200, 180], ab: [150, 120], b: 190, lf: [4, -44, 1], lb: [-12, -36, 1], c: -90, cl: 1.2 }) },
      // he swings on past, you go the way the rope went
      { k: 'rec', d: 0.3,
        W: H({ x: -22, y: 37, r: -30, t: 82, af: [190, 205], ab: [180, 195], b: 200, bl: 26, c: 165, cl: 1.3 }),
        L: P(AR, { x: 60, y: 58, r: -150, t: 70, tw: 0.3, h: 30, af: [60, 100], ab: [-60, -100], b: -60, lf: [14, -14, 1], lb: [-8, -22, 1], c: 0, cl: 1.2 }) },
      { k: 'rec', d: 0.32, dust: [74, 1],
        W: H({ x: -48, y: 43, r: 12, t: 92, af: [-20, -110], ab: [-40, -120], b: 100, bl: 34, c: 110, cl: 1 }),
        L: Q(AR, { x: 66, y: 24, t: 54, tw: 0.3, h: 10, af: [-60, -20], ab: [-110, -80], b: 30, bl: 40, fx: 50, bx: 78, c: 170, cl: 1 }) },
      { k: 'land', d: 0.26, W: P(AL, {}), L: P(AR, {}) }
    ] },
    { id: 'naveSig', cls: 'SIG', form: 'nave', from: '*', to: 'A', swap: false, fr: [
      // the bar stands on its end before him, like a door's bar leaning by the door. You come at a run
      { k: 'wind', d: 0.26, lines: -1,
        W: D({ af: [0, -70], b: -82 }),
        L: Q(AR, { x: 58, y: 34, t: 54, tw: 0.3, h: 14, af: [-165, -175], ab: [-20, 30], b: 172, fx: 38, bx: 76, bh: 9, c: 178, cl: 1.3 }) },
      // the blow lands on the board. Nothing
      { k: 'wind', d: 0.3, dust: [56, 1],
        W: D({ af: [0, -70], b: -82 }),
        L: Q(AR, { x: 40, y: 39, t: 60, tw: 0.4, h: 14, af: [50, 22], ab: [170, 150], b: -24, sw: -120, fx: 20, bx: 62, c: 176, cl: 1.3 }) },
      // he begins to lift it. You are still pushing
      { k: 'wind', d: 0.36,
        W: D({ af: [-60, -60], b: -50 }),
        L: Q(AR, { x: 38, y: 37, t: 56, tw: 0.4, h: 4, af: [46, 16], ab: 'grip', b: -20, fx: 20, bx: 62, c: -120, cl: 1 }) },
      // level, in both hands. Now you know
      { k: 'wind', d: 0.42,
        W: D({ af: [-130, -40], b: 0 }),
        L: Q(AR, { x: 50, y: 41, t: 98, tw: 0.3, h: -10, af: [-30, 40], ab: 'grip', b: 96, fx: 36, fh: 6, bx: 62, c: -60, cl: 1 }) },
      { k: 'smear', d: 0.08, lines: 1,
        W: D({ af: [-60, -30], b: 0, bl: 50, sw: 6 }),
        L: Q(AR, { x: 52, y: 37, t: 90, tw: 0.4, h: -4, af: [-20, 40], ab: 'grip', b: 92, fx: 40, bx: 66, c: -80, cl: 1 }) },
      { k: 'hit', d: 0.22, hit: [42, 61, 24, 0, 'block'],
        W: D({ af: [-40, -40], b: 0 }),
        L: P(AR, { x: 58, y: 56, t: 24, tw: 0.3, h: 30, af: [30, 10], ab: [-10, -20], b: 110, lf: [26, -22, 1], lb: [20, -32, 1], c: 0, cl: 1.3 }) },
      // the bar stays out, level. You are still travelling
      { k: 'rec', d: 0.26, lines: 1,
        W: D({ af: [-40, -40], b: 0 }),
        L: P(AR, { x: 64, y: 28, r: 62, t: 64, tw: 0.3, h: 30, af: [10, -10], ab: [-20, -40], b: 30, lf: [16, -30, 1], lb: [4, -38, 1], c: -10, cl: 1.3 }) },
      { k: 'rec', d: 0.32, dust: [54, -1, 84, 1],
        W: D({ af: [-70, -40], b: 12 }),
        L: Q(AR, { x: 70, y: 24, t: 58, tw: 0.3, h: 10, af: [-60, -20], ab: [-110, -80], b: 30, bl: 40, fx: 52, bx: 82, c: 10, cl: 1 }) },
      { k: 'land', d: 0.26, W: P(AL, {}), L: P(AR, {}) }
    ] },
    { id: 'kilnSig', cls: 'SIG', form: 'kiln', from: '*', to: 'A', swap: false, fr: [
      // the head leaves the floor first; he hangs back against it
      { k: 'wind', d: 0.3,
        W: K({ x: -64, y: 37, t: 96, tw: 0.4, af: [-50, -20], b: -24, fx: -46, bx: -80, c: -60, cl: 1 }),
        L: Q(AR, { x: 64, y: 41, t: 80, tw: 0.4, af: [-40, 20], ab: 'grip', b: 70, fx: 50, bx: 78, c: -100, cl: 0.9 }) },
      // it goes up and he is pulled a step after it
      { k: 'wind', d: 0.32, dust: [-74, -1],
        W: K({ x: -56, y: 43, t: 64, tw: 0.5, af: [-10, 20], b: 48, fx: -38, bx: -72, c: -150, cl: 1.1 }),
        L: Q(AR, { x: 68, y: 37, t: 90, tw: 0.4, h: -16, af: [-60, -10], ab: 'grip', b: -10, fx: 52, bx: 80, c: -100, cl: 0.9 }) },
      // the top: he is on his toes under it, the oven open. You get your guard up
      { k: 'wind', d: 0.38,
        W: K({ x: -36, y: 47, t: 102, tw: 0.7, h: -14, af: [60, 210], b: 145, bl: 36, fx: -34, bx: -46, c: -100, cl: 1 }),
        L: Q(AR, { x: 64, y: 31, t: 84, tw: 0.6, h: -22, af: [60, 110], ab: [80, 60], b: 4, fx: 52, bx: 80, c: -100, cl: 0.9 }) },
      { k: 'smear', d: 0.07,
        W: K({ x: -36, y: 38, t: 56, tw: 0.4, h: 20, af: [0, -20], b: -40, sw: -170, fx: -14, bx: -48, c: 120, cl: 1.2 }),
        L: Q(AR, { x: 64, y: 30, t: 84, tw: 0.6, h: -26, af: [60, 110], ab: [80, 60], b: 4, fx: 52, bx: 80, c: -100, cl: 0.9 }) },
      { k: 'hit', d: 0.24, hit: [60, 20, 24, -90, 'block'], dust: [36, -1, 84, 1],
        W: K({ x: -34, y: 31, t: 40, tw: 0.4, h: 30, af: [-10, -30], b: -52, fx: -14, bx: -48, c: 110, cl: 1.3 }),
        L: Q(AR, { x: 68, y: 13, t: 24, tw: 0.4, h: 30, af: [10, -30], ab: [-20, -60], b: -8, bl: 36, fx: 52, bx: 84, c: 90, cl: 1 }) },
      // it stays where it landed
      { k: 'rec', d: 0.34,
        W: K({ x: -12, y: 40, t: 72, tw: 0.4, h: 10, af: [-48, -44], b: -52, fx: 8, bx: -26, c: -60, cl: 1 }),
        L: P(AR, { x: 74, y: 8, t: 116, tw: 0.3, h: -30, af: [-110, -80], ab: [-120, -90], b: 10, bl: 36, lf: [24, -5, 1], lb: [20, 4, 1], c: -90, cl: 0.6 }) },
      // out, and it throws him back the way it dragged him in
      { k: 'rec', d: 0.32, dust: [56, 1, 50, -1],
        W: K({ x: -48, y: 43, t: 108, tw: 0.5, h: -10, af: [-10, 20], b: 24, fx: -30, bx: -66, c: -30, cl: 1.2 }),
        L: Q(AR, { x: 66, y: 24, t: 60, tw: 0.3, h: 6, af: [-70, -30], ab: [-110, -80], b: 20, bl: 40, fx: 50, bx: 80, c: -100, cl: 1 }) },
      { k: 'land', d: 0.28, W: P(AL, {}), L: P(AR, {}) }
    ] }
  ]);
})(globalThis.RIVAL);
