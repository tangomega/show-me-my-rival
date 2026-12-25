// SHOW ME MY RIVAL 2.0 - the duel's own stage: the rule is the choreography.
// Each fighter wears the blows he still holds as swords on his back (one drawn for every two). After the press both
// draw. The loser's blade is knocked into the field and stands there, dark, until his hand comes back. The blade that
// landed becomes the loser's: the first time in a stage it is offered hilt first with a bow; after that a Strike stays
// in the one it hit and he pulls it out, a Feint is caught out of the blow, a Guard is offered hilt first (thrown
// down before him when he was driven too far). Blades are steel; only the grip says whose (blue yours, red his).
// The weight of the blow sets the size of everything: a tap from one step in, a step, a skid, a knee; from 5 one of
// three pictures by the blow (Strike: off the ground, Guard: shoved down a furrow, Feint: already past, he is turned);
// from 9 the far shot. The winner's camera holds him still and opens; a winner never goes back. The same blow from
// both has its own picture for each kind (tie). A blow that fells runs straight on into the fall. By the hour HE
// changes too (HE): his stance and so his draw, the old blades standing round him, the cuts on him.
// One pixel size, flat colours, held drawings. The bodies are the move library's (R.Beats.body), drawn here with a
// camera of our own. Nothing is rolled: the same state gives the same picture.
//   st = R.DuelStage.stage({ W, H, step: 1..7, sc })      the interface of R.Stage0.stage, and:
//   st.res = res (set before play) ; st.after(res) ; st.fall(side) ; st.cutHim() ; st.settle() ; st.thumb = fn -> T|null
//   st.won() ; st.lost()      the end of a stage (seconds): he honours it, or one clean cut and his hand
(function (R) {
  'use strict';
  var M = Math, DEG = M.PI / 180;
  function dir(a) { return [M.cos(a * DEG), M.sin(a * DEG)]; }
  function P(a, b) { var q = {}, k; for (k in a) q[k] = a[k]; for (k in b) q[k] = b[k]; return q; }
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* no sound is not a fault */ } }
  function hush(on) { try { if (R.Audio.windup) R.Audio.windup(on); } catch (e) { /* same */ } }

  // ------------------------------------------------------------------ the morning: seven hours of one field
  var KEYS = ['sky', 'band', 'band2', 'far', 'ground', 'gmark', 'sword', 'swordL', 'gold', 'sun', 'ink', 'mid', 'paper', 'red', 'mask', 'blade', 'edge', 'blue', 'you'];
  var FIX = { ink: '#05060a', edge: '#05060a', mid: '#6f86a8', paper: '#6f86a8', red: '#c8141c', mask: '#ffffff', blade: '#ffffff', blue: '#2f74d8', you: '#d9d2bd', gold: '#d9a52b', sun: '#ffffff' };
  // sx, ss: where the great sword stands and how near. z, cx: how the hour is framed. bh: height of the light on the horizon.
  var LOOKS = [
    { sky: '#141a2e', band: '#24324f', band2: '#3a5074', far: '#1b2540', ground: '#090b12', gmark: '#131827', sword: '#1c2744', swordL: '#1c2744', gold: '#6e5522', stars: 26, bh: 84, sx: 0, ss: 1, z: 1, cx: 0 },
    { sky: '#2a2d50', band: '#57537c', band2: '#8a7896', far: '#3a3a5e', ground: '#0b0c15', gmark: '#171a2b', sword: '#30365e', swordL: '#454a78', gold: '#a07a2a', stars: 9, bh: 70, sx: -78, ss: 0.8, z: 0.86, cx: -8 },
    { sky: '#67628c', band: '#c4959f', band2: '#ebc2b6', far: '#85769a', ground: '#0f1019', gmark: '#1e1f2e', sword: '#514c78', swordL: '#ebc2b6', sun: '#fff1e0', sunAt: [96, 4, 17], bh: 58, sx: 66, ss: 1.02, z: 1.12, cx: 6 },
    { sky: '#a8a1b8', band: '#e4cbc5', band2: '#f6e6d8', far: '#9a90a6', ground: '#12131c', gmark: '#222431', sword: '#75718e', swordL: '#f6e6d8', sun: '#fffaf0', sunAt: [-120, 34, 19], clouds: [[-150, 96, 90], [40, 120, 130], [150, 78, 60]], bh: 50, sx: -34, ss: 0.86, z: 0.8, cx: 0 },
    { sky: '#5b8cb8', band: '#8fb8d2', band2: '#d3e2e2', far: '#446c94', ground: '#101a2a', gmark: '#22344c', sword: '#3d6187', swordL: '#d3e2e2', sunAt: [150, 108, 13], shadow: -1, bh: 44, sx: 34, ss: 1.12, z: 1, cx: 0 },
    { sky: '#d3e0ea', band: '#e4edf2', band2: '#f4f7f6', far: '#9db0c2', ground: '#1a212c', gmark: '#2d3848', sword: '#a0b0c1', swordL: '#f4f7f6', sunAt: [40, 190, 13], clouds: [[-170, 150, 120], [90, 172, 80], [-20, 124, 50]], birds: 1, bh: 40, sx: 104, ss: 0.86, z: 0.76, cx: 10 },
    { sky: '#e6edf0', band: '#f1f5f4', band2: '#ffffff', far: '#9bb1c6', ground: '#222c3a', gmark: '#37455d', sword: '#97a9bc', swordL: '#ffffff', sunAt: [0, 250, 26], shadow: 0, bh: 36, sx: 0, ss: 1.08, z: 0.9, cx: 0 }
  ];

  // ------------------------------------------------------------------ poses, in the move library's format (the fighter on the left, facing right)
  // angles: 0 forward, 90 up, -90 down, 180 back. af: weapon arm [upper, fore]. b: blade angle (no b: an empty hand).
  var PL = {
    idle: { y: 44, t: 82, tw: 0.3, af: [-85, -70], ab: [-100, -80], lf: [11, 0], lb: [-12, 0], c: -105, cl: 0.9 },
    draw0: { y: 44, t: 84, tw: 0.4, af: [115, 195], ab: [-95, -70], lf: [12, 0], lb: [-12, 0], c: -105, cl: 0.9 },
    draw1: { y: 45, t: 86, tw: 0.4, af: [95, 140], ab: [-95, -70], b: 118, lf: [12, 0], lb: [-12, 0], c: -110, cl: 0.9 },
    hip0: { y: 43, t: 80, tw: 0.5, af: [-125, -165], ab: [-95, -70], lf: [12, 0], lb: [-12, 0], c: -105, cl: 0.9 },
    hip1: { y: 43, t: 80, tw: 0.5, af: [-100, -130], ab: [-95, -70], b: 200, lf: [12, 0], lb: [-12, 0], c: -105, cl: 0.9 },
    windS: { y: 40, t: 74, tw: 0.5, af: [130, 100], ab: 'grip', b: 150, lf: [16, 0], lb: [-16, 0], c: -70, cl: 1 },
    windG: { y: 42, t: 86, tw: 0.2, af: [-40, 40], ab: 'grip', b: 95, lf: [13, 0], lb: [-13, 0], c: -100, cl: 0.9 },
    windF: { y: 33, t: 60, tw: 0.6, h: 14, af: [-110, -160], ab: [-30, 10], b: 195, lf: [20, 0], lb: [-14, 0], c: -40, cl: 0.9 },
    preF: { y: 45, t: 88, tw: 0.3, af: [100, 80], ab: 'grip', b: 104, sw: -90, lf: [14, 0], lb: [-12, 0], c: -120, cl: 1 },
    preG: { y: 36, t: 82, tw: 0.3, af: [70, 95], ab: 'grip', b: 172, lf: [14, 0], lb: [-16, 0], c: -120, cl: 1 },
    hitS: { y: 31, t: 42, tw: 0.3, h: 28, af: [8, 2], ab: [-170, -165], b: 3, sw: -95, lf: [28, 0], lb: [-32, 0], c: 178, cl: 1.4 },
    hitG: { y: 34, t: 64, tw: 0.3, h: 10, af: [25, 15], ab: [-160, -170], b: 30, sw: 80, lf: [22, 0], lb: [-24, 0], c: 176, cl: 1.2 },
    hitF: { y: 27, t: 48, tw: 0.2, h: 24, af: [-15, -5], ab: [-165, -175], b: 12, sw: 110, lf: [26, 0], lb: [-28, 0], c: 176, cl: 1.3 },
    lostS: { y: 36, t: 55, h: 12, af: [10, 10], ab: [172, 180], b: 12, lf: [30, 0], lb: [-38, 0], c: 176, cl: 1.3 },
    lostG: { y: 44, t: 92, af: [40, 80], ab: 'grip', b: 100, lf: [12, 0], lb: [-12, 0], c: -100, cl: 0.9 },
    lostF: { y: 46, t: 94, tw: 0.3, af: [60, 80], ab: [160, 120], b: 84, lf: [8, 0], lb: [-14, 0], c: -130, cl: 1 },
    struck: { y: 46, t: 104, tw: 0.4, h: 22, af: [-30, -70], ab: [150, 110], lf: [12, 0], lb: [-14, 0], c: 15, cl: 1.2 },
    step: { y: 42, t: 100, tw: 0.4, h: 16, af: [20, -20], ab: [170, 150], lf: [18, 0], lb: [-20, 0], c: 10, cl: 1.2 },
    skid: { y: 27, t: 58, h: 24, af: [-100, -92], ab: [165, 140], lf: [26, 0], lb: [-16, 0], c: 8, cl: 1.3 },
    knee: { y: 23, t: 64, tw: 0.3, h: -14, af: [-75, -88], ab: [-100, -80], lf: [14, 0], lb: [-18, 0], c: -80, cl: 0.8 },
    air1: { y: 56, r: 30, t: 108, tw: 0.8, h: -20, af: [70, 20], ab: [30, -20], lf: [16, -30, 1], lb: [-6, -42, 1], c: -10, cl: 1.3 },
    air2: { y: 56, r: 120, t: 70, tw: 0.5, af: [120, 80], ab: [-40, -80], lf: [14, -22, 1], lb: [-10, -30, 1], c: 60, cl: 1.2 },
    air3: { y: 50, r: 215, t: 60, tw: 0.5, af: [150, 170], ab: [20, 60], lf: [18, -26, 1], lb: [-2, -36, 1], c: 150, cl: 1.2 },
    down: { y: 7, t: 172, tw: 0.2, af: [170, 150], ab: [-160, -170], lf: [26, 0], lb: [14, 0], c: 180, cl: 0.7 },
    sit: { y: 9, t: 118, tw: 0.3, h: -24, af: [-165, -100], ab: [-150, -95], lf: [24, 0], lb: [15, 0], c: 170, cl: 0.6 },
    pull: { y: 24, t: 60, tw: 0.3, h: 10, af: [-25, -40], ab: [-100, -80], lf: [15, 0], lb: [-18, 0], c: -90, cl: 0.8 },
    offer: { y: 44, t: 84, tw: 0.3, af: [-20, 12], ab: [-100, -80], b: 92, lf: [12, 0], lb: [-11, 0], c: -110, cl: 0.9 },
    open: { y: 44, t: 86, tw: 0.3, af: [-15, 25], ab: [-100, -80], lf: [12, 0], lb: [-11, 0], c: -105, cl: 0.9 },
    grab: { y: 45, t: 88, tw: 0.3, af: [50, 72], ab: [-100, -80], b: 84, lf: [11, 0], lb: [-12, 0], c: -105, cl: 0.9 },
    bow: { y: 43, t: 64, h: -16, af: [-30, 115], ab: [-100, -92], lf: [8, 0], lb: [-8, 0], c: -95, cl: 0.9 },
    walk1: { y: 45, t: 80, tw: 0.2, af: [-70, -50], ab: [-110, -95], lf: [15, 0], lb: [-12, 2], c: -130, cl: 1 },
    walk2: { y: 46, t: 82, tw: 0.2, af: [-100, -85], ab: [-75, -55], lf: [3, 3], lb: [-4, 0], c: -125, cl: 1 },
    raise: { y: 44, t: 86, tw: 0.4, af: [110, 95], ab: 'grip', b: 112, lf: [14, 0], lb: [-13, 0], c: -100, cl: 1 },
    cut1: { y: 42, t: 80, tw: 0.4, af: [75, 60], ab: 'grip', b: 66, lf: [15, 0], lb: [-14, 0], c: -120, cl: 1 },
    cut2: { y: 39, t: 72, tw: 0.3, af: [30, 15], ab: 'grip', b: 14, lf: [17, 0], lb: [-15, 0], c: -150, cl: 1.1 },
    cut3: { y: 35, t: 62, tw: 0.3, af: [-20, -35], ab: 'grip', b: -38, sw: -52, lf: [20, 0], lb: [-17, 0], c: 170, cl: 1.2 },
    hand: { y: 43, t: 76, tw: 0.3, h: -8, af: [-28, -12], ab: [-100, -85], lf: [14, 0], lb: [-11, 0], c: -105, cl: 0.9 },
    tap: { y: 43, t: 80, tw: 0.3, af: [-12, 8], ab: [-100, -80], b: 6, lf: [15, 0], lb: [-13, 0], c: -120, cl: 1 },
    bindS: { y: 38, t: 74, tw: 0.4, af: [40, 55], ab: 'grip', b: 58, sw: -70, lf: [18, 0], lb: [-16, 0], c: 170, cl: 1.2 },
    bindF: { y: 30, t: 58, tw: 0.5, h: 16, af: [-30, -20], ab: [-150, -120], b: -12, sw: 50, lf: [22, 0], lb: [-18, 0], c: 160, cl: 1.2 },
    tipG: { y: 44, t: 86, tw: 0.2, af: [5, 10], ab: [-100, -80], b: 24, lf: [13, 0], lb: [-12, 0], c: -105, cl: 0.9 },
    offerH: { y: 43, t: 76, tw: 0.3, h: -12, af: [-15, 8], ab: [-100, -80], b: 188, lf: [13, 0], lb: [-11, 0], c: -110, cl: 0.9 },
    pull0: { y: 9, t: 100, tw: 0.3, h: -6, af: [0, 0], ab: [-150, -95], lf: [22, 0], lb: [13, 0], c: 175, cl: 0.6 },      // raised by his hand: sitting, half up, standing
    pull1: { y: 28, t: 74, tw: 0.3, h: 4, af: [0, 0], ab: [-120, -90], lf: [13, 0], lb: [-16, 0], c: -130, cl: 0.9 },
    pull2: { y: 44, t: 84, tw: 0.3, af: [0, 0], ab: [-100, -80], lf: [11, 0], lb: [-12, 0], c: -105, cl: 0.9 }
  };
  // He is upright in every drawing: he winds up long and straight, finishes the movement, and is moved without bending.
  var RV = {
    idle: { y: 46, t: 90, tw: 0.2, af: [-88, -84], ab: [-95, -88], lf: [7, 0], lb: [-8, 0], c: -95, cl: 1 },
    draw0: { y: 46, t: 90, tw: 0.3, af: [112, 192], ab: [-95, -88], lf: [7, 0], lb: [-8, 0], c: -95, cl: 1 },
    draw1: { y: 46, t: 90, tw: 0.3, af: [96, 138], ab: [-95, -88], b: 114, lf: [7, 0], lb: [-8, 0], c: -95, cl: 1 },
    hip0: { y: 46, t: 90, tw: 0.4, af: [-120, -160], ab: [-95, -88], lf: [7, 0], lb: [-8, 0], c: -95, cl: 1 },
    hip1: { y: 46, t: 90, tw: 0.4, af: [-100, -128], ab: [-95, -88], b: 205, lf: [7, 0], lb: [-8, 0], c: -95, cl: 1 },
    windS: { y: 47, t: 92, tw: 0.3, af: [92, 88], ab: 'grip', b: 91, lf: [10, 0], lb: [-9, 0], c: -92, cl: 1 },
    windG: { y: 46, t: 90, tw: 0.1, af: [-30, -12], ab: 'grip', b: -88, lf: [9, 0], lb: [-8, 0], c: -95, cl: 1 },
    windF: { y: 46, t: 90, tw: 0.9, af: [176, 180], ab: [8, 18], b: 183, lf: [9, 0], lb: [-9, 0], c: -92, cl: 1 },
    preF: { y: 46, t: 90, tw: 0.6, af: [96, 86], ab: [8, 18], b: 94, sw: -86, lf: [9, 0], lb: [-9, 0], c: -92, cl: 1 },
    preG: { y: 46, t: 90, tw: 0.1, af: [-20, 10], ab: 'grip', b: -86, lf: [10, 0], lb: [-8, 0], c: -95, cl: 1 },
    hitS: { y: 42, t: 80, tw: 0.2, af: [-28, -38], ab: 'grip', b: -45, sw: -100, lf: [20, 0], lb: [-14, 0], c: 150, cl: 1.2 },
    hitG: { y: 45, t: 86, tw: 0.1, af: [8, 14], ab: 'grip', b: 80, sw: 0, lf: [19, 0], lb: [-11, 0], c: 170, cl: 1.1 },
    hitF: { y: 45, t: 90, tw: -0.6, af: [10, 0], ab: [-150, -140], b: -2, sw: 120, lf: [14, 0], lb: [-12, 0], c: 170, cl: 1.2 },
    lostS: { y: 44, t: 80, tw: 0.2, af: [-30, -40], ab: 'grip', b: -50, lf: [20, 0], lb: [-12, 0], c: 160, cl: 1.1 },
    lostG: { y: 46, t: 90, tw: 0.1, af: [-30, -12], ab: 'grip', b: -88, lf: [9, 0], lb: [-8, 0], c: -95, cl: 1 },
    lostF: { y: 46, t: 90, tw: 0.9, af: [150, 165], ab: [8, 18], b: 160, lf: [9, 0], lb: [-9, 0], c: -92, cl: 1 },
    struck: { y: 47, t: 95, h: 14, af: [-70, -110], ab: [-115, -100], lf: [5, 0], lb: [-11, 0], c: 20, cl: 1.1 },
    step: { y: 46, t: 94, h: 8, af: [-50, -95], ab: [-125, -105], lf: [12, 0], lb: [-17, 0], c: 20, cl: 1.2 },
    skid: { y: 42, t: 92, af: [-60, -25], ab: [-135, -115], lf: [22, 0], lb: [-10, 0], c: 10, cl: 1.3 },
    brace: { y: 35, t: 86, af: [-70, -80], ab: [-140, -120], lf: [26, 0], lb: [-20, 0], c: 12, cl: 1.4 },
    air: { y: 46, t: 95, h: 8, af: [-40, -65], ab: [-140, -125], lf: [6, -42, 1], lb: [-6, -45, 1], c: 5, cl: 1.4 },
    kneel: { y: 25, t: 84, h: -18, af: [-80, -88], ab: [-100, -70], lf: [14, 0], lb: [-16, 0], c: -95, cl: 0.8 },
    knee2: { y: 25, t: 88, h: 0, af: [-80, -88], ab: [-60, -20], lf: [14, 0], lb: [-16, 0], c: -95, cl: 0.8 },
    half: { y: 36, t: 88, h: -4, af: [-75, -80], ab: [-50, 0], lf: [14, 0], lb: [-14, 0], c: -95, cl: 0.9 },
    pull: { y: 35, t: 84, af: [-30, -45], ab: [-110, -95], lf: [18, 0], lb: [-16, 0], c: -95, cl: 1 },
    offer: { y: 46, t: 90, tw: 0.2, af: [-15, 8], ab: [-95, -88], b: 90, lf: [8, 0], lb: [-8, 0], c: -95, cl: 1 },
    open: { y: 46, t: 90, tw: 0.2, af: [-10, 15], ab: [-95, -88], lf: [8, 0], lb: [-8, 0], c: -95, cl: 1 },
    grab: { y: 46, t: 90, tw: 0.2, af: [45, 70], ab: [-95, -88], b: 86, lf: [7, 0], lb: [-8, 0], c: -95, cl: 1 },
    bow: { y: 45, t: 76, h: -16, af: [-40, 110], ab: [-95, -90], lf: [6, 0], lb: [-7, 0], c: -92, cl: 1 },
    walk1: { y: 46, t: 90, tw: 0.2, af: [-80, -70], ab: [-100, -92], lf: [13, 0], lb: [-10, 2], c: -110, cl: 1 },
    walk2: { y: 47, t: 90, tw: 0.2, af: [-95, -88], ab: [-85, -75], lf: [3, 2], lb: [-4, 0], c: -108, cl: 1 },
    hand: { y: 44, t: 78, tw: 0.2, h: -14, af: [-40, -28], ab: [-95, -88], lf: [10, 0], lb: [-8, 0], c: -95, cl: 1 },
    tap: { y: 46, t: 90, tw: 0.2, af: [-14, 2], ab: [-95, -88], b: -4, lf: [10, 0], lb: [-8, 0], c: -95, cl: 1 },
    bindS: { y: 46, t: 90, tw: 0.3, af: [38, 52], ab: 'grip', b: 60, sw: -60, lf: [12, 0], lb: [-10, 0], c: 160, cl: 1.1 },
    bindF: { y: 45, t: 90, tw: 0.5, af: [-48, -30], ab: [-150, -140], b: -22, sw: 46, lf: [14, 0], lb: [-10, 0], c: 160, cl: 1.1 },
    tipG: { y: 46, t: 90, tw: 0.2, af: [5, 10], ab: [-95, -88], b: 24, lf: [9, 0], lb: [-8, 0], c: -95, cl: 1 },
    offerH: { y: 46, t: 90, tw: 0.2, h: -14, af: [-15, 8], ab: [-95, -88], b: 188, lf: [8, 0], lb: [-8, 0], c: -95, cl: 1 },
    salute: { y: 46, t: 90, tw: 0.2, af: [10, 82], ab: [-95, -88], b: 90, lf: [7, 0], lb: [-8, 0], c: -95, cl: 1 },
    stoop: { y: 36, t: 52, tw: 0.3, h: 12, af: [-58, -46], ab: [-110, -95], lf: [14, 0], lb: [-15, 0], c: -95, cl: 1 },      // he raises you: bent down to you, hauling, hand in hand
    haul: { y: 41, t: 74, tw: 0.3, h: -4, af: [0, 0], ab: [-115, -95], lf: [10, 0], lb: [-17, 0], c: -95, cl: 1 },
    clasp: { y: 46, t: 88, tw: 0.2, h: -10, af: [0, 0], ab: [-95, -88], lf: [8, 0], lb: [-8, 0], c: -95, cl: 1 },
    plant: { y: 46, t: 90, tw: 0.2, h: -8, af: [-58, -76], ab: 'grip', b: -90, lf: [8, 0], lb: [-8, 0], c: -95, cl: 1 }
  };
  var BL = { S: 46, G: 36, F: 41 };

  // HIM, by the hour: how he stands at rest (and so how he draws), the blades of earlier duels standing round him
  // (near) and far off in the field, the cuts in his coat, the crack in the mask. One Rival, upright in all of them.
  var HE = [
    { idle: {}, near: 0, far: 0, cuts: 0 },                                                                                  // hands at his sides
    { idle: { af: [-62, -78], b: -90, bl: 40 }, prop: 1, near: 1, far: 3, cuts: 0 },                                         // leans on a blade, point in the ground
    { idle: { tw: 0.6, af: [-18, 16], ab: [-150, -40] }, near: 2, far: 5, cuts: 1 },                                         // an open hand out, the other behind his back
    { idle: { af: [70, 150], b: 166, bl: 42 }, prop: 1, near: 3, far: 7, cuts: 2 },                                          // a blade on his shoulder
    { idle: { af: [-52, -30], ab: 'grip', b: -28, bl: 44 }, prop: 1, near: 4, far: 9, cuts: 3 },                             // low guard, both hands
    { idle: { af: [14, 80], ab: 'grip', b: 90, bl: 44 }, prop: 1, near: 5, far: 12, cuts: 4, crack: 1 },                     // the blade upright before the mask
    { idle: { tw: 0.5, af: [4, 0], ab: [-150, -40], b: 0, bl: 46, c: 176, cl: 1.5 }, prop: 1, near: 6, far: 15, cuts: 5, crack: 1 }   // the blade level at you, the coat in the wind
  ];
  var NEAR = [[17, 46, 5], [27, 38, -8], [35, 56, -3], [22, 52, 9], [41, 62, 2], [31, 42, -10]];
  var CUTS = [[-3, 6], [2, -5], [-4, -13], [3, 11], [-1, -22]];

  function stage(o) {
    var W = o.W, H = o.H, sc = o.sc, stepNo = M.max(1, M.min(7, o.step || 1)), L = LOOKS[stepNo - 1], HEk = HE[stepNo - 1];
    var ras = R.Beats.raster(W, H), pal = {}, rgb = [[0, 0, 0]], i, CX = W / 2, FY = M.round(H * 0.72);
    for (i = 0; i < KEYS.length; i++) { pal[KEYS[i]] = i + 1; rgb[i + 1] = hex(L[KEYS[i]] || FIX[KEYS[i]] || '#ff00ff'); }
    function hex(s) { return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)]; }
    var BASE = { x: L.cx, y: 0, z: L.z, r: 0 }, cam = P(BASE), T = 0, keys = [], canvas = null, img = null, idleT = 0, lastWind = -1, lastSettle = { p: -1, r: -1 };
    var PLs = P(PL, { rest: PL.idle, idle: P(PL.idle, { idle: 1 }) }), RVs = P(RV, { rest: RV.idle });
    // what is on the field. A fighter: pose, x, f, lift (off the ground), bl (blade length), bc (whose blade is in the hand)
    var S = {
      p: { who: 'p', set: PLs, pose: PLs.idle, x: -58, f: 1, home: -58, lift: 0, bl: 46, bc: 'blue', n: 6, held: null, planted: 0, carry: null },
      r: { who: 'r', set: RVs, pose: RV.idle, x: 58, f: -1, home: 58, lift: 0, bl: 46, bc: 'red', n: 6, held: null, planted: 0, carry: null },
      free: [], ring: [], furrows: [], fx: {}, front: 'p', shud: 0, gave: 0, inB: null, stuck: null, pend: null, anchor: null
    };
    var stg = { st: S, res: null, thumb: null };
    function dress(n) { stepNo = n; L = LOOKS[n - 1]; HEk = HE[n - 1]; RVs.idle = P(RV.idle, P(HEk.idle, { idle: 1 })); }
    dress(stepNo);

    // ---------------------------------------------------------------- camera and the flat picture
    var cr = 1, sr = 0, OX = 0, OY = 0;
    function rot(x, y) { if (!cam.r) return [x + OX, y + OY]; var dx = x - CX, dy = y - H * 0.5; return [CX + dx * cr - dy * sr + OX, H * 0.5 + dx * sr + dy * cr + OY]; }
    function wx(x) { return CX + (x - cam.x) * cam.z; }
    function wy(y) { return FY - (y - cam.y) * cam.z; }
    function quad(x, y, w, h, c) {          // a screen rectangle, turned with the camera
      if (!cam.r) { ras.rect(x, y, w, h, pal[c]); return; }
      var a = rot(x, y), b = rot(x + w, y), d = rot(x + w, y + h), e = rot(x, y + h); ras.poly([a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]], pal[c]);
    }
    function wpoly(pts, c) { for (var q = [], j = 0, a; j < pts.length; j += 2) { a = rot(wx(pts[j]), wy(pts[j + 1])); q.push(a[0], a[1]); } ras.poly(q, pal[c]); }
    function wline(x0, y0, x1, y1, th, c) { var a = rot(wx(x0), wy(y0)), b = rot(wx(x1), wy(y1)); ras.line(a[0], a[1], b[0], b[1], th, pal[c]); }
    function TH() { return M.max(2, M.round(2.1 * cam.z)); }
    // steel between two points: a live blade is white with a dark edge, one at rest is dark with a light edge
    function steel(x0, y0, x1, y1, dim) {
      var th = TH();
      if (dim === 2) { wline(x0, y0, x1, y1, th + 2, 'ink'); wline(x0, y0, x1, y1, th, 'mid'); }
      else if (dim) { wline(x0, y0, x1, y1, th + 1, 'ink'); wline(x0, y0, x1, y1, 1, 'mid'); }
      else { wline(x0, y0, x1, y1, th + 2, 'edge'); wline(x0, y0, x1, y1, th, 'blade'); }
    }
    // the grip and the guard say whose it is: (x0, y0) pommel, (x1, y1) where the steel begins
    function grip(x0, y0, x1, y1, c, wide) {
      var dx = x1 - x0, dy = y1 - y0, l = M.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l * (wide || 3.6), ny = dx / l * (wide || 3.6), th = TH();
      wline(x0, y0, x1, y1, th + 1, c); wline(x1 - nx, y1 - ny, x1 + nx, y1 + ny, th, c);
    }
    // a sword on its own: (x, y) is the pommel, a the way the point looks
    function sword(x, y, a, len, c, dim) {
      var d = dir(a), g = len * 0.24;
      steel(x + d[0] * g, y + d[1] * g, x + d[0] * len, y + d[1] * len, dim);
      grip(x, y, x + d[0] * g, y + d[1] * g, c, 4);
    }
    function back() {
      var fy = wy(0), zk = 1 + (cam.z - 1) * 0.35, j, x, y, u, bx, sh = S.shud ? (M.floor(T * 24) % 2 ? 1 : -1) * S.shud : 0;
      ras.px.fill(pal.sky);
      for (j = 0; j < (L.stars || 0); j++) ras.rect((j * 53 + 11) % W, (j * 37 + 5) % M.max(8, M.round(fy - L.bh * zk - 6)), 1, 1, pal.band2);
      quad(-60, fy - L.bh * zk, W + 120, L.bh * zk + 2, 'band'); quad(-60, fy - L.bh * zk * 0.42, W + 120, L.bh * zk * 0.42 + 2, 'band2');
      if (L.sunAt) { u = rot(CX + (L.sunAt[0] - cam.x * 0.2) * zk, fy - L.sunAt[1] * zk); ras.disc(u[0], u[1], L.sunAt[2] * zk, pal.sun); }
      for (j = 0; L.clouds && j < L.clouds.length; j++) quad(CX + (L.clouds[j][0] - cam.x * 0.25) * zk, fy - L.clouds[j][1] * zk, L.clouds[j][2] * zk, M.max(2, 3 * zk), 'band2');
      if (L.birds) for (j = 0; j < 3; j++) { x = CX + (-60 + j * 17 - cam.x * 0.25) * zk + M.floor(idleT * 2) % 90; y = fy - (140 - j * 9) * zk; quad(x, y, 3, 1, 'ink'); quad(x + 3, y + 1, 1, 1, 'ink'); quad(x + 4, y, 3, 1, 'ink'); }
      // the great sword: point in the ground, guard high, the grip out of the picture
      u = L.ss * (1 + (cam.z - 1) * 0.5); bx = CX + (L.sx - cam.x * 0.5) * (1 + (cam.z - 1) * 0.5) + sh;
      quad(bx - 9 * u, fy - 152 * u, 18 * u, 152 * u, 'sword'); if (L.swordL !== L.sword) quad(bx - 9 * u, fy - 152 * u, 6 * u, 152 * u, 'swordL'); quad(bx + 1 * u, fy - 152 * u, M.max(1, 2 * u), 140 * u, 'far');
      quad(bx - 5 * u, fy - 420 * u, 10 * u, 262 * u, 'ink'); quad(bx - 38 * u, fy - 160 * u, 76 * u, M.max(3, 9 * u), 'gold'); quad(bx - 42 * u, fy - 164 * u, 8 * u, M.max(4, 17 * u), 'gold'); quad(bx + 34 * u, fy - 164 * u, 8 * u, M.max(4, 17 * u), 'gold');
      // the blades of the hours before, far off in the field: more of them every hour
      for (j = 0; j < HEk.far; j++) { x = CX + (((j * 67 + 23) % 330) - 165 - cam.x * 0.5) * zk; u = M.round((10 + (j * 5) % 9) * zk); quad(x, fy - u, 2, u, 'far'); quad(x - 2, fy - M.round(u * 0.72), 6, 1, 'far'); }
      quad(-60, fy - M.max(2, 4 * zk), W + 120, M.max(2, 4 * zk) + 1, 'far');
      quad(-80, fy, W + 160, H + 80, 'ground');
      if (L.shadow !== undefined) { u = rot(bx - 9 * L.ss, fy); x = rot(bx + 9 * L.ss, fy); y = rot(bx + L.shadow * 90 + 26, H + 40); j = rot(bx + L.shadow * 90 - 26, H + 40); ras.poly([u[0], u[1], x[0], x[1], y[0], y[1], j[0], j[1]], pal.gmark); }
      for (j = 1; j < 5; j++) {              // marks in the ground: the nearer row moves faster
        y = fy + j * j * 4.5 * cam.z + 2; u = 1 + j * 0.4;
        for (x = -6; x < 7; x++) { bx = CX + (x * 70 + (j * 29 % 50) - cam.x) * cam.z * u; if (bx > -30 && bx < W + 30) quad(bx, y, M.max(3, 9 * cam.z * u), j > 2 ? 2 : 1, 'gmark'); }
      }
      for (j = 0; j < S.furrows.length; j++) { x = wx(M.min(S.furrows[j][0], S.furrows[j][1])); quad(x, fy, wx(M.max(S.furrows[j][0], S.furrows[j][1])) - x, M.max(2, M.round(3 * cam.z)), 'far'); }
    }
    // the swords on a back (one drawn for every two blows still held: three, thick, each a grip and a blade), and
    // the one blade held for the other at the hip
    function hilts(f, p, noHeld) {
      var hy = p.y === undefined ? 46 : p.y, t = p.t === undefined ? 84 : p.t, r = (p.r || 0) * DEG, c0 = M.cos(r), s0 = M.sin(r), U = dir(t), V = dir(t - 90), out = [], j, a, b, d, g, m = M.ceil(f.n / 2);
      function w(q) { var x = q[0], y = q[1] - hy; return [f.x + f.f * (x * c0 - y * s0), hy + x * s0 + y * c0 + f.lift]; }
      function Tt(u, v) { return [U[0] * u + V[0] * v, hy + U[1] * u + V[1] * v]; }
      for (j = 0; j < m; j++) out.push({ k: 'sw', dim: 2, c: f.who === 'p' ? 'blue' : 'red', p: w(Tt(41 - j * 3, -6.5 - j * 4.5)).concat(w(Tt(34 - j * 3, -7 - j * 4.5)), w(Tt(4 + j * 3, -9.5 - j * 6))) });
      if (f.held && !noHeld) {
        a = Tt(8, -2); d = dir(t + 128); b = [a[0] + d[0] * 32, a[1] + d[1] * 32]; g = [a[0] - d[0] * 8, a[1] - d[1] * 8];
        out.push({ k: 'sw', dim: 0, c: f.who === 'p' ? 'red' : 'blue', p: w(g).concat(w(a), w(b)) });
      }
      return out;
    }
    function figure(f, rim) {
      var p = P(f.pose, { x: f.x, f: f.f }), sh, j, s, q, n, k = f.who === 'r' ? 1.14 : 1, th = TH(), a, b, gc = f.bc, noHeld = false, pass, lf = 0;
      if (f.carry && p.b === undefined) { p.b = f.carry.b; p.bl = 34; gc = f.carry.c; }
      if (p.idle) { gc = f.who === 'p' ? 'blue' : 'red'; if (f.held && p.b !== undefined) { gc = f.who === 'p' ? 'red' : 'blue'; noHeld = true; } }
      if (f.who === 'r') p.cl = (p.cl === undefined ? 1 : p.cl) * (1.06 - stepNo * 0.07);      // his coat is shorter every hour
      if (p.b !== undefined && !p.bl) p.bl = f.bl;
      sh = R.Beats.body(p, f.who === 'r' ? 'rival' : 'you');
      for (j = 0; j < sh.length; j++) if (sh[j].k === 'poly' && sh[j].p.length === 16) break;
      if (f.who === 'r') sh.splice(j + 1, 3);                 // the library grows three blades out of his back: here his back says what he holds
      Array.prototype.splice.apply(sh, [j, 0].concat(hilts(f, p, noHeld)));
      function X(x) { return f.x + (x - f.x) * k; } function Y(y) { return (y + lf) * k; }
      for (pass = rim ? 0 : 1; pass < 2; pass++) for (j = 0; j < sh.length; j++) {
        s = sh[j]; lf = s.k === 'sw' ? 0 : f.lift;
        if (!pass) {           // a light line round the one in front, so two bodies that touch stay two
          if (s.k !== 'poly' || s.c !== 'ink') continue;
          for (q = [], n = 0; n < s.p.length; n += 2) q.push(X(s.p[n]), Y(s.p[n + 1]));
          for (n = 0; n < 4; n++) { OX = [1, -1, 0, 0][n]; OY = [0, 0, 1, -1][n]; wpoly(q, 'mid'); } OX = OY = 0; continue;
        }
        if (s.k === 'sw') { steel(X(s.p[2]), Y(s.p[3]), X(s.p[4]), Y(s.p[5]), s.dim); grip(X(s.p[0]), Y(s.p[1]), X(s.p[2]), Y(s.p[3]), s.c, s.dim ? 2.2 : 3.4); continue; }
        if (s.k === 'blade') { steel(X(s.p[0]), Y(s.p[1]), X(s.p[2]), Y(s.p[3]), 0); continue; }
        if (s.k === 'hilt') { a = [s.p[0] + (s.p[0] - s.p[2]) * 0.5, s.p[1] + (s.p[1] - s.p[3]) * 0.5]; grip(X(a[0]), Y(a[1]), X(s.p[2]), Y(s.p[3]), gc, 3.6); continue; }
        for (q = [], n = 0; n < s.p.length; n += 2) q.push(X(s.p[n]), Y(s.p[n + 1]));
        if (s.k === 'smear') { for (n = 0; n < q.length; n += 2) wline(q[n], q[n + 1], q[(n + 2) % q.length], q[(n + 3) % q.length], 3, 'edge'); continue; }
        wpoly(q, s.c);
      }
      lf = f.lift; a = sh.hand; b = sh.chest; f.hand = [X(a[0]), Y(a[1])]; f.chest = [X(b[0]), Y(b[1])]; f.head = [X(sh.head[0]), Y(sh.head[1])];
      if (f.who === 'r' && !p.r) {         // the wear of the morning on him
        for (j = 0; j < HEk.cuts; j++) { a = [f.chest[0] + f.f * CUTS[j][0], f.chest[1] + CUTS[j][1]]; wline(a[0], a[1], a[0] + f.f * 5, a[1] + 4, 1, 'mid'); }
        if (HEk.crack) { a = [f.head[0] + f.f * 2.5, f.head[1]]; wline(a[0] - f.f, a[1] + 5, a[0] + f.f, a[1] + 1, 1, 'ink'); wline(a[0] + f.f, a[1] + 1, a[0] - f.f * 0.5, a[1] - 3, 1, 'ink'); }
      }
    }
    function slot(side, j) { return side === 'p' ? -36 + j * 6 : 36 - j * 6; }       // where a spent blade stands
    function render() {
      var j, b, fx = S.fx, px = ras.px, d, x, T0 = stg.thumb ? stg.thumb() : null, a = S.p, h = S.r, sp = a.pose, sh = h.pose, idle = !busy() && !T0, k, near;
      cr = M.cos((cam.r || 0) * DEG); sr = M.sin((cam.r || 0) * DEG);
      if (T0) thumbPoses(T0);
      if ((idle || T0) && M.floor(idleT / 0.55) % 2) { a.pose = P(a.pose, { y: a.pose.y - 1, c: a.pose.c + 7 }); h.pose = P(h.pose, { c: h.pose.c + 6 }); }
      back();
      if (!S.fan) for (j = 0; j < HEk.near; j++) sword(h.home + NEAR[j][0], NEAR[j][1], -90 + NEAR[j][2], NEAR[j][1] + 3, 'gold', 1);
      if (!S.fan) for (k = 0; k < 2; k++) { b = k ? h : a; for (j = 0; j < b.planted; j++) { x = slot(b.who, j); sword(x + (j % 2 ? 7 : -4) * (k ? -1 : 1), 30 + (j % 3) * 2, k ? -100 + (j % 2) * 14 : -80 - (j % 2) * 14, 31 + (j % 3) * 2, k ? 'red' : 'blue', 1); } }
      for (j = 0; j < S.ring.length; j++) sword(S.ring[j][0] + S.ring[j][1], 28, -90 - (S.ring[j][1] > 0 ? 9 : -9), 29, 'red', 1);
      if (stg.marks) stg.marks();      // A1: the blades that were let go
      near = M.abs(a.x - h.x) < 52;
      if (S.front === 'p') { figure(h); figure(a, near); } else { figure(a); figure(h, near); }
      if (S.fan) fanDraw();      // B1: the offered back
      if (S.inB) { b = S.inB.f; d = S.inB.d; if (b.pose.y < 16) sword(b.chest[0] - d * 3, b.chest[1] + 30, -90 + d * 8, 34, S.inB.c, 0); else sword(b.chest[0] - d * 21, b.chest[1] + 5, d > 0 ? -9 : 189, 36, S.inB.c, 0); }
      if (S.stuck) sword(S.stuck[0], 33, S.stuck[1], 34, S.stuck[2], 0);
      for (j = 0; j < S.free.length; j++) { b = S.free[j]; sword(b.x, b.y, b.a, b.len, b.c, b.dim); }
      if (fx.dust) for (j = 0; j < fx.dust.length; j += 2) { x = fx.dust[j]; d = fx.dust[j + 1]; wpoly([x, 0, x + d * 16, 0, x + d * 22, 8, x + d * 9, 3], 'ink'); wpoly([x + d * 6, 0, x + d * 12, 0, x + d * 10, 13], 'ink'); }
      if (fx.lines) for (j = 0; j < 9; j++) { x = 30 + (j * 53 % 70); ras.rect(fx.lines > 0 ? (j * 71 % 60) : W - x - (j * 71 % 60), M.round(H * (0.08 + 0.07 * j) + (j * 37 % 9)), x, 1 + (j % 3 === 0 ? 1 : 0), pal.ink); }
      if (fx.trail) wline(fx.trail[0], 40, fx.trail[1], fx.trail[2], 1, 'blade');
      if (fx.hit) impact(fx.hit);
      if (fx.touch) for (j = -1; j < 2; j += 2) steel(fx.touch[0], fx.touch[1] + j * 7, fx.touch[0], fx.touch[1] + j * 12, 0);      // a touch, not a cut: one short bar above the point and one below it
      if (fx.inv) for (j = 0; j < px.length; j++) px[j] = px[j] === pal.ink ? pal.blade : px[j] === pal.red || px[j] === pal.blue || px[j] === pal.gold ? px[j] : pal.ink;
      a.pose = sp; h.pose = sh;
    }
    function impact(q) {
      var I = R.Beats.impacts[q[4] || 'cut'], j, n, p, o, c = M.cos(q[3] * DEG), s = M.sin(q[3] * DEG);
      for (j = 0; j < I.length; j++) { p = I[j][1]; for (o = [], n = 0; n < p.length; n += 2) o.push(q[0] + (p[n] * c - p[n + 1] * s) * q[2], q[1] + (p[n] * s + p[n + 1] * c) * q[2]); wpoly(o, I[j][0]); }
    }
    // while a fall is being decided the bodies follow the thumb
    function thumbPoses(T0) {
      var a = S.p, h = S.r, r = T0.rise, s = T0.swing;
      a.bc = 'blue'; a.bl = 46;
      if (T0.who === 'r') {
        h.pose = r <= 0 ? RV.kneel : r < 0.45 ? RV.knee2 : r < 1 ? RV.half : RV.idle;
        a.pose = s > 0 && T0.touched ? (s < 0.3 ? PL.raise : s < 0.6 ? PL.cut1 : s < 0.85 ? PL.cut2 : PL.cut3) : !T0.touched ? PL.draw0 : PL.hand;
        if (r > 0.45) getsUp(h);
      } else {
        if (T0.alone) { a.pose = r < 0.3 ? PL.down : r < 0.55 ? PL.sit : r < 0.85 ? PL.knee : PL.idle; h.pose = RV.rest || RV.idle; h.f = h.x >= a.x ? 1 : -1; if (r > 0.55) getsUp(a); return; }
        s = h.x >= a.x ? 1 : -1; h.f = -s; a.f = s;
        if (r < 0.14) { a.pose = PL.down; h.pose = RV.stoop; h.x = a.x + s * 58; return; }       // his hand is held down to you
        getsUp(a); r = r < 0.45 ? 0 : r < 0.75 ? 1 : 2;                                            // you take it, and it does not let go before you stand
        a.pose = PL[['pull0', 'pull1', 'pull2'][r]]; h.pose = RV[['stoop', 'haul', 'clasp'][r]]; h.x = a.x + s * [50, 56, 57][r]; clasp(a, h);
      }
    }
    // where a weapon arm must bend so that the hand is at (X, Y) of the field
    function reach(f, ps, X, Y) {
      var k = f.who === 'r' ? 1.14 : 1, sh = shoulder(f, ps), dx = f.f * (X - sh[0]) / k, dy = (Y - sh[1]) / k, d = M.min(25.8, M.sqrt(dx * dx + dy * dy)), g = M.atan2(dy, dx) / DEG, q = M.acos(d / 26) / DEG;
      return P(ps, { af: [g - q, g + q] });
    }
    function shoulder(f, ps) { var k = f.who === 'r' ? 1.14 : 1, q = R.Beats.body(P(ps, { x: 0, f: 1, af: [0, 0], b: undefined }), f.who === 'r' ? 'rival' : 'you').hand; return [f.x + f.f * (q[0] - 26) * k, q[1] * k]; }
    // hand in hand: both arms go to one point between the shoulders
    function clasp(a, h) { var A = shoulder(a, a.pose), B = shoulder(h, h.pose), u = 0.47, x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u - 1; a.pose = reach(a, a.pose, x, y); h.pose = reach(h, h.pose, x, y); }
    // You stand, hand in hand. Then the hands part and he goes back to his place, step by step: no cut before both stand.
    stg.raised = function (alone) {
      var a = S.p, h = S.r, t = T + 0.02, s = h.x >= a.x ? 1 : -1, n = 4, j, d = 116 - M.abs(h.x - a.x);
      keys.length = 0; S.fx = {}; getsUp(a); h.f = -s; a.f = s;
      if (alone) { pose(a, 'rest'); pose(h, 'rest'); }
      else { h.x = a.x + s * 57; d = 59; a.pose = PL.pull2; h.pose = RV.clasp; clasp(a, h); }
      K(t + (alone ? 0.1 : 0.42), 0, function () { pose(a, 'rest'); pose(h, 'rest', { h: -18 }); });
      t += alone ? 0.2 : 0.6;
      for (j = 0; j < n; j++) (function (j) { K(t + j * 0.13, 0, function () { pose(h, j % 2 ? 'walk2' : 'walk1'); h.x += s * d / n; both(1.15); }); })(j);
      K(t + n * 0.13, 0, function () { pose(h, 'rest'); });
      K(t + n * 0.13 + 0.12, 0, settle);
    };
    // the blade that felled him is taken as he gets up: out of himself, or out of the ground beside him
    function getsUp(f) { if (S.inB && S.inB.f === f) { f.held = S.inB.k; S.inB = null; } if (S.stuck && S.stuck[3]) { f.held = S.stuck[3]; S.stuck = null; } if (f.carry) { f.held = f.carry.k; f.carry = null; } }

    // ---------------------------------------------------------------- the timeline: keys on a stepped clock
    function K(t, d, fn) { keys.push({ t: t, d: d || 0, fn: fn, done: false }); }
    function busy() { for (var j = 0; j < keys.length; j++) if (!keys[j].done) return true; return false; }
    function endT() { for (var j = 0, e = T; j < keys.length; j++) if (keys[j].t + keys[j].d > e) e = keys[j].t + keys[j].d; return e; }
    function step(dt) {
      var j, k; T += dt;
      for (j = 0; j < keys.length; j++) { k = keys[j]; if (k.done || T < k.t) continue; if (k.d > 0 && T < k.t + k.d) k.fn(M.min(0.999, M.floor((T - k.t) * 24) / 24 / k.d)); else { k.done = true; k.fn(1); } }
      if (S.anchor) hold();
      if (!busy()) keys.length = 0;
    }
    function skip() { for (var j = 0; j < keys.length; j++) if (!keys[j].done) { keys[j].done = true; keys[j].fn(1); } keys.length = 0; S.fx = {}; S.free.length = 0; stg.tR = 0; if (S.anchor) hold(); }
    // No shot is further out than keeps a fighter about 40 pixels tall.
    function shot(o) { cam = { x: o.x || 0, y: o.y || 0, z: M.max(0.5, o.z || 1), r: o.r || 0 }; S.anchor = null; }
    // both in the picture, as near as z allows
    function both(z, o) {
      var a = S.p.x, b = S.r.x, lp = S.p.pose.y < 16 ? 1 : 0, lr = S.r.pose.y < 16 ? 1 : 0; o = o || {};      // one lying down needs room behind him
      shot({ x: (a + b) / 2 + (o.dx || 0) - lp * S.p.f * 20 - lr * S.r.f * 20, y: o.y || 0, z: M.min(z, (W - 22) / (M.abs(a - b) + 52 + (lp + lr) * 40)), r: o.r || 0 });
    }
    // The winner's shot: A stays where he is in the picture (sx pixels from his edge) and the picture opens as B is
    // moved away from him. A winner is never carried backwards by the camera.
    function aim(A, B, sx, z, r) { S.anchor = null; cam = { x: 0, y: 0, z: z, r: r || 0 }; S.anchor = { A: A, B: B, sx: sx, z0: z }; hold(); }
    function hold() {
      var a = S.anchor, s = a.B.x >= a.A.x ? 1 : -1, sA = s > 0 ? a.sx : W - a.sx, air = a.B.lift > 4 ? 26 : 0, edge = s > 0 ? W - 20 - air : 20 + air, d = M.abs(a.B.x - a.A.x), z = M.min(a.z0, M.abs(edge - sA) / (d + 14));
      z = M.max(0.5, M.floor(z * 20) / 20); cam.z = z; cam.x = a.A.x - (sA - CX) / z; cam.y = -(1 - M.min(1, z)) * 30;
      if (air) {      // a body in the air keeps its head in the picture, however high it goes and however the picture leans
        var top = wy(a.B.lift + 92) - H * 0.5, ty = H * 0.5 + (wx(a.B.x) - CX) * M.sin(cam.r * DEG) + top * M.cos(cam.r * DEG); if (ty < 5) cam.y += (5 - ty) / z;
      }
    }
    function pose(f, name, o) { f.pose = o ? P(f.set[name], o) : f.set[name]; }
    function dust(x, d) { S.fx.dust = (S.fx.dust || []).concat([x, d]); }
    function col(f) { return f.who === 'p' ? 'blue' : 'red'; }
    function low(f) { return f.pose.y < 30; }
    // a blade in the air from a to b, turning. done(f) when it arrives.
    function fly(t, d, a, b, arc, a0, a1, c, len, done, dim) {
      var f = { x: 0, y: 0, a: a0, len: len, c: c, dim: dim }, on = false;
      K(t, d, function (u) {
        var p = typeof a === 'function' ? a() : a, q = typeof b === 'function' ? b() : b;
        if (!on) { on = true; S.free.push(f); }
        f.x = p[0] + (q[0] - p[0]) * u; f.y = p[1] + (q[1] - p[1]) * u + M.sin(u * M.PI) * arc; f.a = a0 + (a1 - a0) * u;
        if (u >= 1) { var j = S.free.indexOf(f); if (j >= 0) S.free.splice(j, 1); if (done) done(); }
      });
    }
    function sync() {            // the field as the rule has it now
      var F = sc.F, s, f, j, sl, h;
      for (s in { p: 1, r: 1 }) { f = S[s]; f.n = 0; f.planted = 0; sl = F[s].slots; for (j = 0; j < sl.length; j++) if (!sl[j].from) { if (sl[j].spent) f.planted++; else f.n++; } h = R.Duel.held(F, s); f.held = h ? h.k : null; }
      S.ring.length = 0;
    }
    function home() { S.p.x = S.p.home; S.r.x = S.r.home; S.p.f = 1; S.r.f = -1; S.p.lift = S.r.lift = 0; pose(S.p, 'idle'); pose(S.r, 'idle'); S.fx = {}; S.front = 'p'; shot(BASE); S.shud = 0; S.inB = S.stuck = S.pend = S.p.carry = S.r.carry = null; }

    // ---------------------------------------------------------------- the same blow from both: three pictures
    // Strike on Strike: a high cross between them. Guard on Guard: nobody comes, the points touch. Feint on Feint:
    // both are already past each other. `full`: nobody came through, so they part again.
    function tie(k, A, B, dA, t, mid, full) {
      if (k === 'S') {
        K(t, 0, function () { A.x = mid - dA * 35; B.x = mid + dA * 35; pose(A, 'bindS'); pose(B, 'bindS'); both(1.3, { y: 18 }); S.fx.lines = 0; S.fx.hit = [mid, 100, 20, 90, 'block']; });
        K(t + 0.1, 0, function () { pose(A, 'bindS', { sw: 0 }); pose(B, 'bindS', { sw: 0 }); });
        K(t + 0.3, 0, function () { S.fx.hit = null; });
        if (!full) return t + 0.4;
        K(t + 0.5, 0, function () { A.x -= dA * 12; B.x += dA * 12; pose(A, 'lostG'); pose(B, 'lostG'); dust(A.x - dA * 12, -dA); dust(B.x + dA * 12, dA); both(1.05); });
        return t + 0.8;
      }
      if (k === 'G') {
        K(t, 0, function () { A.x = mid - dA * (A.who === 'r' ? 62 : 54); B.x = mid + dA * (B.who === 'r' ? 62 : 54); pose(A, 'tipG'); pose(B, 'tipG'); both(1.1, { y: 12 }); S.fx.lines = 0; S.fx.hit = [mid + dA * 2, 92, 9, 90, 'block']; });
        K(t + 0.12, 0, function () { S.fx.hit = null; });
        if (!full) return t + 0.4;
        K(t + 0.7, 0, function () { pose(A, 'lostG'); pose(B, 'lostG'); });
        return t + 0.9;
      }
      if (!full) {       // low, blade on blade at the knee
        K(t, 0, function () { A.x = mid - dA * 36; B.x = mid + dA * 36; pose(A, 'bindF'); pose(B, 'bindF'); both(1.3, { y: -4 }); S.fx.lines = 0; S.fx.hit = [mid, 24, 13, 0, 'block']; });
        K(t + 0.1, 0, function () { pose(A, 'bindF', { sw: 0 }); pose(B, 'bindF', { sw: 0 }); });
        K(t + 0.3, 0, function () { S.fx.hit = null; });
        return t + 0.4;
      }
      K(t, 0, function () { A.x = mid + dA * 46; B.x = mid - dA * 46; pose(A, 'hitF'); pose(B, 'hitF'); both(1.2, { r: 4 * dA }); S.fx.lines = 0; S.fx.hit = [mid, 46, 30, 0, 'cut']; S.fx.trail = [A.x, B.x, 40]; });
      K(t + 0.1, 0, function () { pose(A, 'hitF', { sw: 0 }); pose(B, 'hitF', { sw: 0 }); S.fx.hit = null; });
      K(t + 0.45, 0, function () { S.fx.trail = null; A.f = -A.f; B.f = -B.f; pose(A, 'lostF'); pose(B, 'lostF'); both(1.1); });
      return t + 0.8;
    }

    // ---------------------------------------------------------------- one exchange: the draw, the wind-up, the blow, and what the weight does
    function play(x) {
      var res = stg.res || { p: { k: x.you, w: x.weight }, r: { k: x.he, w: x.weight }, won: x.won === 'you' ? 'p' : x.won === 'he' ? 'r' : null, pot: 0, turn: 0 };
      var w = res.won, A = S[w || 'p'], B = S[A.who === 'p' ? 'r' : 'p'], dA, wk = res[A.who].k, lk = res[B.who].k, wt = w ? res[w].w + (res.pot || 0) : 0, ev = res.ev || [];
      var size = !w ? 0 : wt >= 9 ? 6 : wt >= 5 ? 5 : wt, heavy = M.min(1, M.max(0, wt - 1) / 8), alt = (res.turn || 0) % 2, t, tS, tHit, tR, wd, n, ws, cA, cB, mid, hd, AH = !!res[A.who].held, BH = !!res[B.who].held, tInv, j;
      var yours = false, fell = false, mode, gap, dash, c;
      for (j = 0; j < ev.length; j++) if (ev[j].t === 'room') { if (ev[j].what === 'yours') yours = true; if (ev[j].what === 'fall' && !res.over) fell = true; }
      stg.res = null; skip(); home(); T = 0; dA = A.f; stg.size = size; stg.alt = alt; stg.fell = null;
      // how the blade that lands changes hands: the first time in a stage it is offered with a bow; after that the
      // Strike stays in the one it hit, the Feint is caught out of the blow, the Guard is offered hilt first
      mode = !w || !yours || res.over ? null : !S.gave && !fell ? 'rite' : wk === 'S' ? 'stuck' : wk === 'F' ? 'catch' : 'offer';
      if (mode && sc.F && sc.F.room && sc.F.room.choose) mode = 'offer';      // B1: in a choosing stage the blade that hit stays in the winner's hand
      stg.mode = mode; dash = size === 5 && wk === 'F';
      // the wind-up shot: never the one the last exchange began with
      n = ((res.turn || 0) * 2 + stepNo + (w === 'r' ? 1 : 0)) % 5; if (n === lastWind) n = (n + 1) % 5; lastWind = n;
      ws = [{ x: L.cx, z: L.z }, { x: A.x * 0.72, z: 1.3 }, { x: 0, z: 0.7, y: -20 }, { x: B.x * 0.72, z: 1.34 }, { x: 0, z: 1.08, r: 4 * dA }][n];
      if (size === 6) ws = { x: A.x * 0.9, z: 1.5, y: 30 };
      if (size === 1) ws = { x: L.cx, z: L.z };
      function arm(f, held) { f.bl = BL[res[f.who].k]; f.bc = (f.who === 'p') === !held ? 'blue' : 'red'; }      // a blade keeps its owner's colour in any hand
      function drw(f, held, ph) {      // from the back, from the hip, or (the hours he stands with a blade) the one he stands with
        var prop = f.who === 'r' && HEk.prop;
        if (!ph) { if (!prop) pose(f, held ? 'hip0' : 'draw0'); return; }
        arm(f, held); pose(f, prop ? 'grab' : held ? 'hip1' : 'draw1', prop ? null : { bl: 22 }); if (held) f.held = null; else f.n = M.max(0, f.n - 1);
      }
      K(0, 0, function () { shot(ws); drw(A, AH, 0); drw(B, BH, 0); });
      K(0.12, 0, function () { drw(A, AH, 1); drw(B, BH, 1); sfx('tick', { vol: 0.5 }); });
      t = 0.26; wd = size === 1 ? 0.2 : 0.34 + heavy * 0.4;
      if (size === 6) {          // a last blow: the field goes quiet and far before it
        K(0.45, 0, function () { both(0.5, { y: -40 }); pose(A, 'wind' + wk); pose(B, 'wind' + lk); hush(true); });
        K(1.5, 0, function () { shot({ x: A.x * 0.8, z: 1.25, y: 12 }); S.fx.lines = dA; });
        t = 1.5; wd = 0.36;
      } else K(t, 0, function () { pose(A, 'wind' + wk); pose(B, 'wind' + lk); if (size >= 4) hush(true); });
      tS = t + wd; tHit = tS + 0.08;
      // where they meet: the Strike goes to him, the Guard lets him come, the Feint is already beside him. A light
      // blow is thrown from a step in, not from across the field. They never stand nearer than `gap`.
      mid = alt ? 8 * dA : -6 * dA; gap = wk === 'S' ? 60 : wk === 'G' ? 56 : 54;
      if (size <= 2) { cA = A.home + dA * (18 + size * 6); cB = cA + dA * gap; }
      else if (wk === 'G') { cA = A.home + dA * (alt ? 10 : 0); cB = cA + dA * gap; }
      else if (wk === 'S') { cB = B.home - dA * (alt ? 0 : 12); cA = cB - dA * gap; }
      else { cB = B.home - dA * (alt ? 10 : 0); cA = cB - dA * gap; }
      if (!w) {                  // nobody hurt: the picture of that blow, and each plants his blade
        if (wk === 'G') mid = 0;
        tR = tie(wk, A, B, dA, tS, mid, true); tInv = tHit = tS + 0.02;
        K(tHit, 0, function () { hush(false); });
        K(tR, 0, function () { S.fx = {}; pose(A, 'open'); pose(B, 'open'); });
        drop(A, tR, AH ? B : A, 0.3); drop(B, tR, BH ? A : B, 0.3);
        tR += 0.4;
      } else {
        if (wk === lk) { n = tie(wk, A, B, dA, tS, wk === 'G' ? 0 : mid, false) - tS; tS += n; tHit += n; }      // the bind, and then one comes through
        else if (wk !== 'S' && size > 1) K(tS - 0.14, 0, function () { pose(A, 'pre' + wk); if (wk === 'G' && size > 2) { pose(B, 'hit' + lk); B.x = cB; A.x = cA; } });
        hd = 0.1 + size * 0.035; c = (A.who === 'p') === !AH ? 'blue' : 'red';
        K(tS, 0, function () {
          A.x = dash ? cB + dA * 66 : cA; B.x = cB; S.front = A.who; S.fx.lines = size >= 3 ? dA : 0; S.fx.hit = null;
          pose(A, size === 1 && wk === 'S' ? 'tap' : 'hit' + wk, size === 1 ? { sw: 0 } : null); if (size > 1) pose(B, 'lost' + lk);
          if (size === 1) both(M.min(1.1, L.z + 0.12)); else if (size === 2) both(1.15, { r: -2 * dA });
          else aim(A, B, [0, 0, 0, 46, 38, 30, 28][size], [0, 0, 0, 1, 0.92, 1.1, 1][size], [0, 0, 0, 0, -3, 5, 9][size] * dA);
        });
        function landed() {      // the blade is in him, or in his hand, from the blow on
          if (mode === 'stuck') { S.inB = { f: B, d: dA, c: c, k: wk }; pose(A, size === 1 ? 'tap' : 'hit' + wk, { sw: 0, b: undefined }); }
          else { pose(A, size === 1 && wk === 'S' ? 'tap' : 'hit' + wk, { sw: 0 }); if (mode === 'catch') { B.carry = { b: 64, c: c, k: wk }; pose(A, 'hit' + wk, { sw: 0, b: undefined }); } }
        }
        tInv = tHit; if (size >= 4) { tHit += 0.08; K(tInv, 0, function () { S.fx.inv = 1; S.fx.lines = 0; pose(A, 'hit' + wk, { sw: 0 }); pose(B, 'struck'); S.fx.hit = [cB - dA * 4, 58, 16 + size * 3, dA > 0 ? 8 : 172, wk === 'G' ? 'block' : 'cut']; hush(false); }); }
        K(tHit, 0, function () { S.fx.inv = 0; S.fx.lines = 0; landed(); pose(B, 'struck', size === 1 ? { h: 8 } : null); if (size > 1) B.x += dA * 4; S.fx.hit = [cB - dA * 4, 58, [0, 8, 12, 17, 24, 30, 36][size], dA > 0 ? 8 : 172, wk === 'G' ? 'block' : 'cut']; hush(false); if (size === 6) S.shud = 2; });
        drop(B, tInv, BH ? A : B, size >= 5 ? 0.7 : 0.45, size === 1 ? 26 : 40 + size * 12);
        K(tHit + 0.16, 0, function () { S.fx.hit = null; });
        S.felled = fell; tR = react(B, A, size, wk, dA, tHit + hd, mode === 'offer' || mode === 'rite' || !mode);
        if (fell) {              // the blow fells him: it runs straight on into the fall
          stg.fell = B.who;
          if (B.who === 'p') { K(tR, 0, function () { if (!low(B)) pose(B, 'knee'); }); K(tR + 0.22, 0, function () { if (B.pose !== B.set.down && B.pose !== B.set.sit) { pose(B, 'down'); B.x += dA * 10; dust(B.x - 28, -1); dust(B.x + 26, 1); sfx('hit', { vol: 0.5, pitch: 0.5 }); } }); }
          else { K(tR, 0, function () { pose(B, 'half'); }); K(tR + 0.22, 0, function () { var j2, n2 = B.n; pose(B, 'kneel'); for (j2 = 0; j2 < n2; j2++) S.ring.push([B.x, (j2 % 2 ? -1 : 1) * (12 + (j2 >> 1) * 9)]); B.n = 0; dust(B.x + 20, 1); dust(B.x - 20, -1); sfx('tick', { vol: 0.6, pitch: 0.6 }); }); }
          tR += 0.55;
        }
      }
      K(tR, 0, function () { S.fx = {}; S.shud = 0; });
      stg.tR = tR; stg.cA = cA;
      return { sec: tInv + 0.3, cues: [{ t: 0, name: 'windup' }, { t: tInv, name: 'hit' }, { t: tR, name: 'land' }] };
    }
    // a blade leaves the hand of f and stands in the field of `own` (its owner), dark
    function drop(f, t, own, d, arc) {
      fly(t, d, function () { return f.hand || [f.x, 50]; }, function () { return [slot(own.who, own.planted), 30]; }, arc || 24, f.f > 0 ? 100 : 80, (own.who === 'p' ? -80 : -100) - f.f * 720, col(own), 31, function () { own.planted++; sfx('tick', { vol: 0.6, pitch: 0.7 }); }, 1);
    }
    function slide(f, t, d, dx, name) {
      var x0 = null;
      K(t, d, function (u) { if (x0 === null) { x0 = f.x; pose(f, name); S.furrows.push([x0, x0]); if (S.furrows.length > 7) S.furrows.shift(); } var e = 1 - (1 - u) * (1 - u); f.x = x0 + dx * e; S.furrows[S.furrows.length - 1][1] = f.x;
        S.fx.dust = u < 1 ? [f.x - (dx > 0 ? 1 : -1) * 14, dx > 0 ? -1 : 1] : null; });
    }
    // the winner goes after him: n steps forward, never one back
    function adv(A, t, n, d, hb) {
      var j, o = hb ? { b: -52 } : null;
      for (j = 0; j < n; j++) (function (j) { K(t + j * 0.16, 0, function () { pose(A, j % 2 ? 'walk2' : 'walk1', o); A.x += d * 9; }); })(j);
      K(t + n * 0.16, 0, function () { pose(A, 'rest', o); });
      return t + n * 0.16;
    }
    // What the weight does to the one it hit. You: a flinch, a step, a skid, a knee, and from 5 up one of three
    // pictures by the blow (the Strike takes you off the ground, the Guard shoves you down a long furrow, the Feint
    // has gone past and turns you round). Him: the same ladder, but he is moved, never bent.
    function react(B, A, size, wk, dA, t, hb) {
      var me = B.who === 'p', c0, soft = stg.alt, far, up, dur;
      if (size <= 1) { K(t + 0.16, 0, function () { pose(B, 'rest', me ? { h: 6 } : null); S.fx.hit = null; }); return t + 0.42; }
      if (size === 2) { K(t, 0, function () { pose(B, 'step'); B.x += dA * 14; dust(B.x - dA * 14, -dA); }); K(t + 0.2, 0, function () { S.fx.dust = null; S.fx.hit = null; }); return t + 0.45; }
      if (size === 3) { slide(B, t, 0.45, dA * 54, 'skid'); adv(A, t + 0.16, 1, dA, hb); return t + 0.6; }
      if (size === 4) { slide(B, t, 0.5, dA * 86, me ? 'skid' : 'brace'); if (me) K(t + 0.56, 0, function () { pose(B, 'knee'); }); adv(A, t + 0.16, 2, dA, hb); return t + 0.8; }
      if (size === 5 && wk === 'G') {
        slide(B, t, 0.75, dA * (soft ? 96 : 112), me ? 'skid' : 'brace'); K(t + 0.8, 0, function () { pose(B, me ? 'knee' : 'skid'); }); adv(A, t + 0.2, 3, dA, hb); return t + 1.05;
      }
      if (size === 5 && wk === 'F') {
        K(t, 0, function () { S.fx.hit = null; B.f = -B.f; if (me) { pose(B, 'air2'); B.lift = 8; } });
        if (me) { K(t + 0.14, 0, function () { pose(B, 'air3'); B.lift = 4; }); K(t + 0.28, 0, function () { B.lift = 0; pose(B, soft ? 'skid' : 'knee'); dust(B.x - 20, -1); dust(B.x + 20, 1); }); }
        else slide(B, t + 0.05, 0.4, -dA * 34, 'brace');
        K(t + 0.5, 0, function () { A.f = -dA; pose(A, 'rest', hb ? { b: -52 } : null); S.fx.dust = null; });
        return t + 0.85;
      }
      // the Strike at 5 to 8, and every blow of 9 or more
      far = size === 5 ? (soft ? 104 : 120) : 196; up = size === 5 ? 62 : 104; dur = size === 5 ? 0.7 : 1.05;
      if (me) {
        K(t, dur, function (u) {
          if (c0 === undefined) c0 = B.x;
          B.x = c0 + dA * far * u; B.lift = M.sin(u * M.PI) * up; pose(B, u < 0.3 ? 'air1' : u < 0.62 ? 'air2' : 'air3');
          if (size === 6) { cam.r = dA * [8, 8, 5, 5, 3, 3, 1, 0, 0][M.floor(u * 8)]; S.fx.trail = [c0, B.x, 34 + B.lift]; }
          if (u >= 1) { B.lift = 0; S.fx.trail = null; pose(B, soft && size === 5 ? 'skid' : 'down'); dust(B.x - dA * 20, -dA); dust(B.x + dA * 20, dA); sfx('hit', { vol: 0.6, pitch: 0.5 }); S.shud = 0; }
        });
        t += dur;
        slide(B, t, 0.3, dA * (soft && size === 5 ? 30 : 16), soft && size === 5 ? 'skid' : 'down');
        K(t + 0.5, 0, function () { if (!S.felled || soft && size === 5) pose(B, soft && size === 5 ? 'knee' : 'sit'); S.fx.dust = null; });      // felled: he stays down till a hand comes
        adv(A, t - dur + 0.25, size === 5 ? 3 : 5, dA, hb);
        return t + 0.75;
      }
      if (size === 5 && soft) { slide(B, t, 0.6, dA * 104, 'skid'); K(t + 0.7, 0, function () { pose(B, 'brace'); }); adv(A, t + 0.2, 3, dA, hb); return t + 1.0; }
      if (size === 5) {
        K(t, 0.5, function (u) { if (c0 === undefined) c0 = B.x; B.x = c0 + dA * 80 * u; B.lift = M.sin(u * M.PI) * 30; pose(B, 'air'); if (u >= 1) { B.lift = 0; sfx('hit', { vol: 0.6, pitch: 0.5 }); } });
        slide(B, t + 0.5, 0.45, dA * 44, 'brace'); adv(A, t + 0.2, 3, dA, hb);
        return t + 1.15;
      }
      // a last blow: he is driven across the whole field on his feet, and the horizon goes with him
      K(t, 0, function () { c0 = B.x; pose(B, 'brace'); S.furrows.push([c0, c0]); });
      K(t, 1.1, function (u) { var e = 1 - (1 - u) * (1 - u); if (c0 === undefined) c0 = B.x; B.x = c0 + dA * far * e; S.furrows[S.furrows.length - 1][1] = B.x; cam.r = dA * [8, 8, 5, 5, 3, 3, 1, 0, 0][M.floor(u * 8)]; S.fx.trail = [c0, B.x, 40]; S.fx.dust = u < 1 ? [B.x - dA * 14, -dA, B.x - dA * 60, -dA, B.x - dA * 120, -dA] : null; if (u >= 1) S.shud = 0; });
      K(t + 1.4, 0, function () { S.fx.trail = null; pose(B, 'skid'); });
      adv(A, t + 0.3, 5, dA, hb);
      return t + 1.8;
    }

    // ---------------------------------------------------------------- after the blow: the blade changes hands
    // The scene calls this with the rule's events. Returns the seconds it adds.
    function after(res) {
      var w = res.won, t = M.max(T, stg.tR || 0), ev = res.ev, j, e, A, B, dA, size = stg.size || 1, set, t1, fell = !!stg.fell, t0;
      if (res.over) return 0;
      if (!w) { for (j = 0; j < ev.length; j++) if (ev[j].t === 'refill') t = refill(S[ev[j].side], t); K(t + 0.15, 0, settle); return t + 0.2 - T; }
      A = S[w]; B = S[w === 'p' ? 'r' : 'p']; dA = B.x >= A.x ? 1 : -1; t0 = t;
      for (j = 0; j < ev.length; j++) {
        e = ev[j];
        if (e.t !== 'room') continue;
        if (res.chosenShown && S.chose && (e.what === 'yours' || (e.what === 'home' && e.to === A.who && !res[B.who].held))) continue;      // B1: chosen() has shown it
        if (e.what === 'home' && e.to === B.who && res[A.who].held) {          // he hit you with your own blade: it goes home, small and quick
          if (fell) K(t, 0, function () { pose(A, 'rest'); B.planted++; }); else t = toss(A, B, t, 0.3, 20, col(B), true);
        } else if (e.what === 'home' && e.to === A.who && !res[B.who].held) {  // the loser held one already: it goes back before the new one comes
          (function (t0) { K(t0, 0, function () { B.held = null; }); fly(t0, 0.26, function () { return B.chest || [B.x, 40]; }, function () { return [slot(A.who, A.planted), 30]; }, 46, 90, A.who === 'p' ? -80 : -100, col(A), 31, function () { A.planted++; sfx('tick', { vol: 0.5 }); }, 1); })(t);
          t += fell ? 0 : 0.2;
        } else if (e.what === 'yours') {
          if (fell) { if (!S.inB && !B.carry) S.pend = { c: col(A), k: e.k }; else if (S.inB) S.inB.k = e.k; else B.carry.k = e.k; }      // taken as he gets up
          else t = give(A, B, e.k, t, dA);
        }
      }
      if (fell) return t + 0.05 - T;
      if (res.chosenShown && S.chose) { for (j = 0; j < ev.length; j++) if (ev[j].t === 'refill') t = refill(S[ev[j].side], t); K(t + 0.02, 0, settle); return t + 0.04 - T; }
      if (t <= t0) { K(t, 0, function () { pose(A, 'open'); }); t += 0.5; }
      // the winner settles standing where he is, three ways, never the one he used last
      set = ((res.turn || 0) + (w === 'p' ? 0 : 1)) % 3; if (set === lastSettle[w]) set = (set + 1) % 3; lastSettle[w] = set;
      t1 = t - 0.3;
      if (set === 0) K(t1, 0, function () { pose(A, 'open'); });
      else if (set === 1) K(t1, 0, function () { pose(A, 'rest', { h: -18 }); });
      else K(t1, 0, function () { pose(A, 'rest', { tw: 0.8, c: A.set.rest.c - 30 }); });
      for (j = 0; j < ev.length; j++) if (ev[j].t === 'refill') t = refill(S[ev[j].side], t);
      K(t + 0.12, 0, settle);
      return t + 0.16 - T;
    }
    // A lets go, B takes: the blade crosses in the air (and is planted behind B if `plant`, a blade that only went home)
    function toss(A, B, t, d, arc, c, plant) {
      K(t, 0, function () { pose(A, 'offer'); A.bc = c; both(1.1, { y: 6 }); if (low(B)) pose(B, B.who === 'p' ? 'knee' : 'half'); else pose(B, 'rest'); });
      K(t + 0.14, 0, function () { pose(A, 'open'); sfx('whoosh_f', { vol: 0.4, pitch: 1.3 }); });
      fly(t + 0.14, d, function () { return A.hand; }, function () { return [B.x + B.f * 14, 66 * (B.who === 'r' ? 1.14 : 1)]; }, arc, 90, 90 + A.f * 360, c, 40, function () { pose(B, 'grab'); B.bc = c; sfx('seal', { vol: 0.5 }); });
      t += 0.14 + d + 0.1;
      if (plant) { K(t, 0, function () { pose(B, 'open'); }); drop(B, t, B, 0.24, 20); t += 0.26; K(t, 0, function () { pose(B, 'rest'); }); }
      return t;
    }
    // The blade that landed is the loser's now. Four ways, by what was thrown and where they stand; under a second
    // each, but for the first of a stage.
    function give(A, B, k, t, dA) {
      var c = A.bc === 'red' || A.bc === 'blue' ? A.bc : col(A), mode = stg.mode || 'offer', first = !S.gave, d0 = M.abs(B.x - A.x), n, j;
      c = col(A);
      function stow(t0) { K(t0, 0, function () { pose(B, 'hip1', { b: undefined }); B.held = k; B.carry = null; sfx('seal', { vol: 0.5 }); }); K(t0 + 0.16, 0, function () { pose(B, 'rest'); }); return t0 + 0.2; }
      function up(t0) { if (low(B)) { K(t0, 0, function () { pose(B, B.who === 'p' ? 'knee' : 'half'); }); return t0 + 0.14; } return t0; }
      S.gave++;
      if (mode === 'stuck' && S.inB) {            // it stayed in him: he pulls it out and keeps it
        t = up(t);
        K(t, 0, function () { both(1.3, { y: 4 }); pose(B, 'pull'); });
        K(t + 0.2, 0, function () { S.inB = null; pose(B, 'grab'); B.bc = c; B.bl = 34; sfx('whoosh_f', { vol: 0.4, pitch: 1.4 }); });
        return stow(t + 0.46);
      }
      if (mode === 'catch' && B.carry) {          // caught out of the blow: it is in his hand already, he turns it over
        t = up(t);
        K(t, 0, function () { both(1.3, { y: 4 }); B.carry = null; pose(B, 'grab'); B.bc = c; B.bl = 34; });
        return stow(t + 0.3);
      }
      if (mode !== 'rite' && d0 > 86) {           // too far to hand it: thrown down before him, and he pulls it out of the ground
        K(t, 0, function () { pose(A, 'offer'); A.bc = c; both(1); });
        K(t + 0.12, 0, function () { pose(A, 'open'); sfx('whoosh_f', { vol: 0.5, pitch: 0.9 }); });
        fly(t + 0.12, 0.22, function () { return A.hand; }, function () { return [B.x - dA * 22, 33]; }, 26, 90, dA > 0 ? -72 - 360 : -108 + 360, c, 34, function () { S.stuck = [B.x - dA * 22, dA > 0 ? -72 : -108, c]; sfx('tick', { vol: 0.7, pitch: 0.6 }); });
        t += 0.36;
        K(t, 0, function () { pose(B, 'pull'); });
        K(t + 0.2, 0, function () { S.stuck = null; pose(B, 'grab'); B.bc = c; B.bl = 34; });
        return stow(t + 0.4);
      }
      // offered hilt first, and taken. The first of a stage: he walks to him and bows over it, and it is raised once.
      if (first || mode === 'rite') {
        n = M.max(0, M.min(5, M.ceil((d0 - 56) / 14)));
        K(t, 0, function () { A.bc = c; both(1.15, { y: 4 }); if (low(B)) pose(B, B.who === 'p' ? 'knee' : 'half'); });
        for (j = 0; j < n; j++) (function (j) { K(t + j * 0.14, 0, function () { pose(A, j % 2 ? 'walk2' : 'walk1', { b: -52 }); A.x += dA * (d0 - 56) / n; both(1.15, { y: 4 }); }); })(j);
        t += n * 0.14;
        K(t, 0, function () { pose(A, 'offerH'); both(1.4, { y: 8 }); });
        K(t + 0.45, 0, function () { pose(B, 'open'); });
        K(t + 0.75, 0, function () { pose(A, 'open'); pose(B, 'grab'); B.bc = c; B.bl = 34; sfx('seal', { vol: 0.5 }); });
        K(t + 1.0, 0, function () { pose(B, 'raise' in B.set ? 'raise' : 'salute'); pose(A, 'rest', { h: -16 }); });
        return stow(t + 1.45);
      }
      K(t, 0, function () { A.bc = c; if (d0 > 56) A.x = B.x - dA * 56; pose(A, 'offerH'); both(1.3, { y: 6 }); if (low(B)) pose(B, B.who === 'p' ? 'knee' : 'half'); });
      K(t + 0.22, 0, function () { pose(B, 'open'); });
      K(t + 0.4, 0, function () { pose(A, 'open'); pose(B, 'grab'); B.bc = c; B.bl = 34; });
      return stow(t + 0.62);
    }
    function refill(f, t) {      // his hand comes back: the spent blades leave the field for his back
      var n = f.planted, j;
      for (j = 0; j < n; j++) (function (j) { fly(t + j * 0.04, 0.26, [slot(f.who, j), 30], function () { return [f.chest ? f.chest[0] - f.f * 6 : f.x, 66]; }, 34, f.who === 'p' ? -80 : -100, 90, col(f), 31, function () { f.n++; }, 1); })(j);
      K(t, 0, function () { f.planted = 0; sfx('seal', { vol: 0.4 }); });
      return t + 0.3 + n * 0.04;
    }
    function settle() { home(); sync(); }

    // ---------------------------------------------------------------- the fall at half health, then the thumb
    // The blow that felled him has already put him down (play). Here the one standing walks the whole way to him,
    // and a blade still in his hand is set in the ground beside the one who fell.
    function fall(side) {
      var t = T + 0.05, f = S[side], o = S[side === 'p' ? 'r' : 'p'], j, n, d, flowed = stg.fell === side, sd;
      keys.length = 0; stg.fell = null; S.fx = {}; S.shud = 0;
      if (!flowed) {
        home(); sync();
        K(t, 0, function () { both(1.2); pose(f, side === 'p' ? 'knee' : 'half'); });
        K(t + 0.25, 0, function () { pose(f, side === 'p' ? 'down' : 'kneel'); dust(f.x + 20, 1); dust(f.x - 20, -1); });
        t += 0.5;
      }
      sd = f.x >= o.x ? 1 : -1; o.f = sd; d = M.abs(f.x - o.x);
      if (d > 150) { o.x = f.x - sd * 150; d = 150; }
      n = M.max(0, M.ceil((d - 60) / 16));
      K(t, 0, function () { S.fx = {}; both(1, { y: -6 }); });
      for (j = 0; j < n; j++) (function (j) { K(t + 0.1 + j * 0.15, 0, function () { pose(o, j % 2 ? 'walk2' : 'walk1', S.pend ? { b: -52 } : null); o.x += sd * (d - 60) / n; both(1, { y: -6 }); }); })(j);
      t += 0.1 + n * 0.15;
      if (S.pend) {
        K(t, 0, function () { pose(o, 'offer'); o.bc = S.pend.c; });
        K(t + 0.2, 0, function () { S.stuck = [f.x - sd * 20, sd > 0 ? -80 : -100, S.pend.c, S.pend.k]; S.pend = null; pose(o, 'open'); sfx('tick', { vol: 0.7, pitch: 0.6 }); });
        t += 0.4;
      }
      K(t, 0, function () { pose(o, side === 'r' ? 'draw0' : 'rest'); both(1.15); });
      return t + 0.1 - T;
    }
    // the thumb was lifted and the blade arrived
    function cutHim() {
      var h = S.r, t = T, d = h.x >= S.p.x ? 1 : -1;
      K(t, 0, function () { S.fx.inv = 1; pose(h, 'brace'); S.p.bc = 'blue'; pose(S.p, 'cut3', { sw: 0 }); S.fx.hit = [h.x - d * 8, 50, 26, d > 0 ? 8 : 172, 'cut']; });
      K(t + 0.09, 0, function () { S.fx.inv = 0; });
      slide(h, t + 0.09, 0.4, d * 40, 'brace');
      K(t + 0.7, 0, function () { S.fx = {}; pose(S.p, 'rest'); });
      K(t + 1.25, 0, settle);
    }

    // ---------------------------------------------------------------- the end of a stage
    // Won: he gets up from his knee and honours it, another way each hour. He never falls over.
    var WON = [
      [[0.6, 'salute']],                                                                        // the blade upright before the mask
      [[0.6, 'grab'], [0.9, 'plant', 1]],                                                       // plants it, both hands on the pommel
      [[0.6, 'rest', 0, { h: -26, af: [-40, 150] }]],                                           // a hand to his chest, the head bowed
      [[0.6, 'salute'], [1.4, 'rest', 0, { af: [-70, -60], b: -62 }]],                          // salutes, and lowers it to his side
      [[0.6, 'grab'], [0.9, 'plant', 1], [1.6, 'open', 2]],                                     // plants it and leaves it standing for you
      [[0.6, 'rest', 3], [1.0, 'rest', 0, { h: -26 }], [2.0, 'rest', 3]],                       // turns to the great sword and bows to it
      [[0.5, 'salute'], [1.2, 'plant', 1], [1.9, 'plant', 0, { h: -24 }]]                       // all of it
    ];
    function won() {
      var h = S.r, a = S.p, t = T + 0.05, seq = WON[stepNo - 1], j, te = 0;
      keys.length = 0; S.fx = {}; h.f = a.x <= h.x ? -1 : 1; h.bc = 'red'; h.bl = 42; h.carry = null; S.inB = null;
      K(t, 0, function () { pose(a, 'rest'); pose(h, 'half'); if (stepNo % 2) both(1.2, { y: 6 }); else shot({ x: h.x + h.f * 18, z: 1.5, y: 14 }); });
      K(t + 0.3, 0, function () { pose(h, 'rest'); });
      for (j = 0; j < seq.length; j++) (function (q) {
        K(t + q[0], 0, function () {
          if (q[2] === 3) h.f = -h.f;
          pose(h, q[1], q[3]);
          if (q[2] === 1) { dust(h.x + h.f * 4, 1); dust(h.x + h.f * 18, -1); sfx('tick', { vol: 0.8, pitch: 0.5 }); }
          if (q[2] === 2) { S.stuck = [h.hand ? h.hand[0] : h.x + h.f * 12, -90, 'red']; S.fx.dust = null; }
          if (q[1] === 'salute') sfx('seal', { vol: 0.5 });
        });
        K(t + q[0] + 0.25, 0, function () { S.fx.dust = null; });
        te = q[0];
      })(seq[j]);
      K(t + te + 0.85, 0, function () { });
      return te + 0.9;
    }
    // Lost: he walks to you, one clean, large cut that opens the ground beside you, and then his hand.
    function lost() {
      var h = S.r, a = S.p, t = T + 0.05, d, n, j, sd;
      keys.length = 0; S.fx = {}; S.inB = null; a.carry = h.carry = null; sd = a.x <= h.x ? -1 : 1; h.f = sd; h.bc = 'red'; h.bl = 46;
      d = M.abs(a.x - h.x); if (d > 136) { h.x = a.x - sd * 136; d = 136; }
      n = M.max(0, M.min(5, M.ceil((d - 56) / 16)));
      K(t, 0, function () { pose(a, 'down'); pose(h, 'rest'); both(0.9, { y: -8 }); });
      for (j = 0; j < n; j++) (function (j) { K(t + 0.2 + j * 0.17, 0, function () { pose(h, j % 2 ? 'walk2' : 'walk1'); h.x += sd * (d - 56) / n; both(0.9, { y: -8 }); }); })(j);
      t += 0.25 + n * 0.17;
      K(t, 0, function () { pose(h, 'draw1', { bl: 22 }); h.n = M.max(0, h.n - 1); sfx('tick', { vol: 0.5 }); });
      K(t + 0.22, 0, function () { pose(h, 'windS'); shot({ x: (a.x + h.x) / 2, z: 1.4, y: 22 }); hush(true); });
      t += 1.15;
      K(t, 0, function () { pose(h, 'hitS'); S.fx.inv = 1; both(0.8, { r: 6 * sd, y: -10 }); S.fx.hit = [h.x + sd * 44, 26, 44, sd > 0 ? -24 : 204, 'cut']; S.furrows.push([h.x + sd * 26, h.x + sd * 250]); hush(false); sfx('hit', { vol: 1, pitch: 0.6 }); sfx('deathblow', { vol: 0.7 }); S.shud = 2; });
      K(t + 0.1, 0, function () { S.fx.inv = 0; S.fx.lines = sd; });
      K(t + 0.3, 0, function () { pose(h, 'hitS', { sw: 0 }); S.fx = {}; S.shud = 0; both(0.8, { y: -10 }); });
      t += 1.0;
      K(t, 0, function () { S.stuck = [h.x - sd * 16, -90, 'red']; pose(h, 'open'); sfx('tick', { vol: 0.7, pitch: 0.6 }); both(1.25, { y: 2 }); });
      K(t + 0.45, 0, function () { pose(h, 'hand', { af: [-58, -46], h: -22 }); });
      K(t + 2.0, 0, function () { });
      return t + 2.0 - T;
    }

    function draw(g, x, y) {
      var px = ras.px, d, j, c;
      render();
      if (!canvas) { canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, H) : document.createElement('canvas'); canvas.width = W; canvas.height = H; img = canvas.getContext('2d').createImageData(W, H); }
      d = img.data; for (j = 0; j < px.length; j++) { c = rgb[px[j]]; d[j * 4] = c[0]; d[j * 4 + 1] = c[1]; d[j * 4 + 2] = c[2]; d[j * 4 + 3] = 255; }
      canvas.getContext('2d').putImageData(img, 0, 0);
      g.drawImage(canvas, x || 0, y || 0);
    }

    stg.play = play; stg.after = after; stg.fall = fall; stg.cutHim = cutHim; stg.settle = settle; stg.sync = sync; stg.skip = skip; stg.busy = busy; stg.draw = draw; stg.won = won; stg.lost = lost;
    stg.left = function () { return M.max(0, endT() - T); };
    stg.update = function (dt) { idleT += dt; step(dt); };
    stg.idle = function () { skip(); home(); sync(); };
    stg.pose = function (who, name) {          // the scene's and karma's held poses: 'kneel', 'down', 'rise'
      var f = who === 'r' || who === 'he' ? S.r : S.p; skip();
      if (M.abs(S.r.x - S.p.x) > 150) { S.p.x = S.p.home; S.r.x = S.r.home; S.p.f = 1; S.r.f = -1; }
      S.p.lift = S.r.lift = 0; S.fx = {}; S.shud = 0;
      if (name === 'rise') { home(); sync(); return; }
      var g = f === S.r ? S.p : S.r, sd = f.x >= g.x ? 1 : -1;      // the one standing lowers his blade and gives him room
      if (M.abs(f.x - g.x) < 58) g.x = f.x - sd * 58; g.f = sd; pose(g, 'rest', g.pose.b !== undefined && !S.inB && !f.carry ? { b: -58 } : null); S.inB = null; f.carry = null;
      pose(f, f.who === 'r' ? 'kneel' : name === 'kneel' ? 'knee' : 'down'); both(1.05);
    };
    stg.setHand = function () { }; stg.setFar = function () { };
    stg.look = function (n) { dress(n); for (i = 0; i < KEYS.length; i++) rgb[i + 1] = hex(L[KEYS[i]] || FIX[KEYS[i]]); BASE = { x: L.cx, y: 0, z: L.z, r: 0 }; S.gave = 0; home(); };
    stg.show = function (who, name, o) { pose(S[who], name, o); };      // for the film tool: one pose, held
    stg.cam = function (o) { shot(o); };
    // ================================================================== THE FOUR STAGED MOMENTS (25 Dec)
    // duel.js calls these when they exist. Each returns the seconds it plays (the stage is busy() meanwhile).
    // ---- A1 (builder A): stg.letGo(side). A fighter lets his last blow go: the blade into the ground, a fresh hand drawn.
    //      His: stg.heLet is true when play() starts and he let go before this blow.
    // The last blow of a hand would have hit 9. He takes it from his back, turns the point down and drives it into
    // the ground before him. It stays standing there, taller than the spent ones, for the rest of the stage: a mark
    // of what was not thrown. The spent blades come home to his back: a fresh hand. Yours takes a second while you
    // go on picking. His opens the exchange: the first of a stage he winds the blow up whole before he gives it up.
    S.marks = []; var letN = { p: 0, r: 0 }, play0 = play, look0 = stg.look, NAMES = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
    function markN(f) { for (var j = 0, k = 0; k < S.marks.length; k++) if (S.marks[k][3] === f.who) j++; return j; }
    stg.marks = function () {      // drawn behind the fighters (one call in render): never spent, so the steel is still white
      for (var j = 0, m; j < S.marks.length; j++) { m = S.marks[j]; wline(m[0] - 12, -1, m[0] + 12, -1, 2, 'far'); wline(m[0] - 5, -4, m[0] + 7, -4, 1, 'far'); sword(m[0], m[2], -90, m[2] + 2, m[1], 0); }
    };
    stg.look = function (n) { S.marks.length = 0; letN.p = letN.r = 0; look0(n); };
    function letSeq(f, t, full, near) {
      var prop = f.who === 'r' && HEk.prop, sd = f.f, r0 = f.set.rest, me = f.who === 'p', k = me ? 1 : 1.14, hd, mx, top;
      var UP = P(r0, { tw: 0.3, af: [72, 96], ab: 'grip', b: -84, lf: [13, 0], lb: [-12, 0] });                       // both hands over the head, the point down
      var DN = P(r0, { tw: 0.3, h: -14, af: [-80, 30], ab: 'grip', lf: [15, 0], lb: [-13, 0], c: -70, cl: 1.1 });     // both hands on the pommel: the blade is the mark
      hd = R.Beats.body(P(DN, { x: f.home, f: sd }), me ? 'you' : 'rival').hand; mx = f.home + (hd[0] - f.home) * k - sd * markN(f) * 5; top = M.round(hd[1] * k) - 1;
      K(t, 0, function () { f.bc = col(f); f.bl = 46; if (full) { both(0.6, { y: -30 }); hush(true); } else shot({ x: f.home * 0.62, z: 1.25, y: 6 }); pose(f, prop ? 'grab' : 'draw0'); });
      K(t + 0.1, 0, function () { pose(f, prop ? 'grab' : 'draw1'); f.n = M.max(0, f.n - 1); sfx('tick', { vol: 0.5 }); });
      t += 0.22;
      if (full) {              // the blow it would have been: wound up whole, held, and not thrown
        K(t, 0, function () { pose(f, 'windS'); });
        K(t + 0.55, 0, function () { shot({ x: f.home * 0.9, z: 1.5, y: 30 }); S.fx.lines = sd; });
        K(t + 1.15, 0, function () { S.fx.lines = 0; f.pose = UP; });
        t += 1.5;
      } else { K(t, 0, function () { f.pose = UP; if (near) shot({ x: f.home + sd * 8, z: 1.7, y: 16 }); }); t += near ? 0.24 : 0.14; }
      K(t, 0, function () {
        f.pose = DN; S.marks.push([mx, col(f), top, f.who]); if (S.marks.length > 8) S.marks.shift();
        dust(mx + 9, 1); dust(mx - 9, -1); S.shud = full ? 2 : 1; sfx('hit', { vol: full ? 0.9 : 0.5, pitch: 0.5 }); sfx('tick', { vol: 0.8, pitch: 0.5 });
        if (near) { S.shud = 2; S.fx.inv = 1; shot({ x: mx - sd * 4, z: 2, y: -6 }); S.furrows.push([mx - 26, mx + 26]); if (S.furrows.length > 7) S.furrows.shift(); }      // so near that the hands, the grip and the ground are the picture
        if (full) { S.fx.inv = 1; shot({ x: f.home * 0.8, z: 1.3, y: 14 }); S.furrows.push([mx - 20, mx + 20]); if (S.furrows.length > 7) S.furrows.shift(); }
        if (!me && sc && sc.say) sc.say('HE LETS HIS LAST BLOW GO');
      });
      if (full) {              // far off: the field takes it (the ground opens both ways, the great sword shakes), and he stays bowed over it
        K(t + 0.08, 0, function () { S.fx.inv = 0; both(0.62, { y: -26, r: -3 * sd }); S.furrows[S.furrows.length - 1] = [mx - 60, mx + 60]; S.fx.dust = [mx + 9, 1, mx - 9, -1, mx + 34, 1, mx - 34, -1]; });
        K(t + 0.16, 0, function () { S.furrows[S.furrows.length - 1] = [mx - 110, mx + 110]; S.fx.dust = [mx + 34, 1, mx - 34, -1, mx + 70, 1, mx - 70, -1]; });
        K(t + 0.24, 0, function () { S.shud = 0; S.fx.dust = [mx + 100, 1, mx - 100, -1]; both(0.62, { y: -26 }); f.pose = P(DN, { h: -30 }); hush(false); });
        K(t + 0.34, 0, function () { S.fx.dust = null; });
        K(t + 0.75, 0, function () { shot({ x: f.home * 0.8, z: 1.4, y: 10 }); });
        t += 1.3;
        K(t, 0, function () { pose(f, 'open'); shot(BASE); });      // the hand leaves it
        t = refill(f, t + 0.1);
      } else {
        if (near) { K(t + 0.06, 0, function () { S.fx.inv = 0; }); K(t + 0.14, 0, function () { S.shud = 0; S.furrows[S.furrows.length - 1] = [mx - 50, mx + 50]; S.fx.dust = [mx + 22, 1, mx - 22, -1]; f.pose = P(DN, { h: -30 }); }); t += 0.13; }
        K(t + 0.14, 0, function () { S.shud = 0; S.fx.dust = null; });
        K(t + 0.26, 0, function () { pose(f, 'open'); shot({ x: f.home * 0.3, z: M.min(1, L.z), y: 0 }); });
        t = refill(f, t + 0.2);
      }
      K(t, 0, function () { pose(f, 'rest'); });
      return t + 0.06;
    }
    stg.letGo = function (side) {
      var f = S[side], t, e;
      if (busy()) skip();
      home(); t = T + 0.02; e = letSeq(f, t, false, !letN[side]); letN[side]++;
      K(e, 0, function () { home(); sync(); });
      return e - T;
    };
    // His letting go, and the blunted blow, open or replace the exchange the scene asks for.
    stg.play = function (x) {
      var res = stg.res, bl = stg.blunted, he = stg.heLet, w = res && res.won, out, main, e, j, n0;
      stg.blunted = null; stg.heLet = false;
      out = res && w && bl && bl[w] > 1 && !res.over && !res[w].held ? blunt(res, bl[w]) : play0(x);
      if (!he || !res) return out;
      main = keys.splice(0, keys.length); n0 = S.r.planted;
      e = letSeq(S.r, 0, !letN.r); letN.r++;
      K(e, 0, function () { S.r.n = n0 + 1; S.r.planted = 0; });
      for (j = 0; j < main.length; j++) { main[j].t += e; keys.push(main[j]); }
      stg.tR += e; out.sec += e; for (j = 0; j < out.cues.length; j++) if (out.cues[j].t > 0) out.cues[j].t += e;
      return out;
    };
    // ---- end A1
    //
    //
    // ---- A2 (builder A): the blunted blow. stg.blunted = { p: rawWeight } and/or { r: rawWeight } when play() starts:
    //      that side's blow hits 1 because the other holds his blade of that kind; rawWeight is what it would have hit.
    // The blow is wound up and thrown as what it would have been (from 9 the far, quiet shot of a last blow), and it
    // stops dead on his own blade, which the other holds up in one hand without a step. Nothing turns white, nothing
    // shakes: the picture stands still, longer the more weight was lost, and only the dust of the run goes on past
    // him. Then the blade comes off and touches him: a tap. From 2 to 4 it is the tap from a step in, on the blade.
    var bluntN = 0, look1 = stg.look; stg.look = function (n) { bluntN = 0; look1(n); };
    function blunt(res, raw) {
      var A = S[res.won], B = S[A.who === 'p' ? 'r' : 'p'], dA, wk = res[A.who].k, lk = res[B.who].k, BH = !!res[B.who].held, ev = res.ev || [], j, fell = false;
      var big = raw >= 5, far = raw >= 9 && !bluntN, again = big && bluntN > 0, heavy = M.min(1, (raw - 1) / 8), tS, tStop, tTap, tR, hold, low = wk === 'F', sep = low ? 72 : 70, cA, cB, mid, cAc, me, BLK, hy;
      for (j = 0; j < ev.length; j++) if (ev[j].t === 'room' && ev[j].what === 'fall') fell = true;
      var TB = A.who === 'r' ? -8 : 2;
      if (big) bluntN++;       // the first heavy one of a stage is told whole, the later ones shorter
      stg.res = null; skip(); home(); T = 0; dA = A.f; cAc = col(A); me = B.who === 'p';
      stg.size = 1; stg.alt = (res.turn || 0) % 2; stg.fell = null; stg.mode = !S.gave && !fell ? 'rite' : 'offer';
      if (big) { cB = B.home; cA = cB - dA * sep; } else { cA = A.home + dA * 24; cB = cA + dA * sep; }
      mid = (cA + cB) / 2; hy = low ? 24 : 100;
      // how he holds it up: one hand, upright, the body at rest
      BLK = P(B.set.rest, low ? { af: [-48, -30], b: -22 } : { af: [38, 52], b: 60 });
      function d0(f, held) { if (!(f.who === 'r' && HEk.prop)) pose(f, held ? 'hip0' : 'draw0'); }
      function d1(f, held) { var prop = f.who === 'r' && HEk.prop; f.bl = BL[res[f.who].k]; f.bc = (f.who === 'p') === !held ? 'blue' : 'red'; pose(f, prop ? 'grab' : held ? 'hip1' : 'draw1', prop ? null : { bl: 22 }); if (held) f.held = null; else f.n = M.max(0, f.n - 1); }
      K(0, 0, function () { shot(BASE); d0(A, false); d0(B, BH); });
      K(0.12, 0, function () { d1(A, false); d1(B, BH); sfx('tick', { vol: 0.5 }); });
      if (far) {
        K(0.45, 0, function () { both(0.5, { y: -40 }); pose(A, 'wind' + wk); pose(B, 'wind' + lk); hush(true); });
        K(1.45, 0, function () { shot({ x: A.x * 0.9, z: 1.5, y: 30 }); S.fx.lines = dA; });
        tS = 1.95;
      } else if (big) {
        K(0.26, 0, function () { pose(A, 'wind' + wk); pose(B, 'wind' + lk); hush(true); shot({ x: A.x * 0.72, z: 1.3, y: 8 }); });
        tS = 0.6 + heavy * 0.4;
      } else { K(0.26, 0, function () { pose(A, 'wind' + wk); pose(B, 'wind' + lk); }); tS = 0.46; }
      // the blow he threw himself was beaten: it leaves his hand, and he takes the held one from his hip
      if (!BH) { K(tS - 0.14, 0, function () { B.held = null; B.bc = cAc; B.bl = BL[wk]; pose(B, 'hip1'); }); drop(B, tS - 0.15, B, 0.4); }
      K(tS, 0, function () {
        S.front = A.who; B.x = cB; B.bc = cAc; B.bl = BL[wk]; B.pose = BLK; S.fx.hit = null;
        if (big) { A.x = cA - dA * 36; pose(A, 'hit' + wk); S.fx.lines = dA; aim(A, B, 30, 1.1, 5 * dA); if (far) S.fx.trail = [A.home, A.x, 40]; }
        else { A.x = cA - dA * 12; pose(A, low ? 'bindF' : 'bindS'); nearX(); }
      });
      tStop = tS + (big ? 0.1 : 0.06); hold = far ? 1.5 : big ? M.max(0.45, (0.45 + heavy * 0.75) * (again ? 0.6 : 1)) : 0.44;
      function meet() {        // where the two blades cross
        var q = [A, B].map(function (f) { var o = R.Beats.body(P(f.pose, { x: 0, f: 1, bl: f.bl }), f.who === 'r' ? 'rival' : 'you'), k = f.who === 'r' ? 1.14 : 1, x = f.x + f.f * o.hand[0] * k, y = o.hand[1] * k; return [x, y, f.x + f.f * o.tip[0] * k - x, o.tip[1] * k - y]; });
        var a = q[0], b = q[1], n = a[2] * b[3] - a[3] * b[2], u = n ? ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / n : 0.5; u = M.max(0.2, M.min(0.95, u)); return [a[0] + a[2] * u, a[1] + a[3] * u];
      }
      function nearX() { shot({ x: mid, z: 1.55, y: low ? -6 : 24 }); }      // a small one has one picture: the two blades crossed, near, and nothing moves
      K(tStop, 0, function () {         // it stops
        A.x = cA; pose(A, low ? 'bindF' : 'bindS', { sw: 0 });
        S.fx.lines = 0; S.fx.trail = null; S.fx.hit = big ? [mid, hy, 10, 90, 'block'] : meet().concat([11, 90, 'block']);
        if (big) { both(1.5, { y: low ? 0 : 16 }); S.fx.dust = [A.x - dA * 26, -dA]; } else nearX();
        sfx('clang', { vol: 0.45, pitch: 1.7 }); sfx('tick', { vol: 0.7, pitch: 1.5 });
        var pt = res.pot ? ' AND THE TIE ' + res.pot : '';
        if (sc && sc.say && raw >= 2) sc.say(me ? 'YOU HOLD HIS ' + NAMES[wk] + ': HIS ' + raw + ' HITS 1' + pt : 'HE HOLDS YOUR ' + NAMES[wk] + ': ' + raw + ' HITS 1' + pt);
      });
      K(tStop + 0.1, 0, function () { S.fx.hit = null; if (big) { S.fx.dust = [cB + dA * 20, dA]; B.pose = P(BLK, { c: dA > 0 ? 150 : 30, cl: 1.3 }); } });
      if (big) {
        K(tStop + 0.24, 0, function () { S.fx.dust = [cB + dA * 58, dA]; B.pose = P(BLK, { c: dA > 0 ? 120 : 60, cl: 1.2 }); });
        if (!far) K(tStop + 0.4, 0, function () { S.fx.dust = null; B.pose = BLK; });
        // what did not arrive goes on without him: the ground opens behind the one who holds, and he has not moved
        K(tStop + 0.1, 0, function () { S.furrows.push([cB + dA * 12, cB + dA * 44]); if (S.furrows.length > 7) S.furrows.shift(); });
        K(tStop + 0.24, 0, function () { S.furrows[S.furrows.length - 1][1] = cB + dA * (far ? 80 : 44 + heavy * 50); });
        if (far) {             // far off, and then the two grips of one colour, one in each hand
          K(tStop + 0.34, 0, function () { both(0.55, { y: -34, dx: dA * 56 }); S.furrows[S.furrows.length - 1][1] = cB + dA * 130; S.fx.dust = [cB + dA * 40, dA, cB + dA * 84, dA, cB + dA * 126, dA]; B.pose = BLK; });
          K(tStop + 0.5, 0, function () { S.furrows[S.furrows.length - 1][1] = cB + dA * 190; S.fx.dust = [cB + dA * 84, dA, cB + dA * 126, dA, cB + dA * 160, dA, cB + dA * 190, dA]; });
          K(tStop + 0.66, 0, function () { S.furrows[S.furrows.length - 1][1] = cB + dA * 250; S.fx.dust = [cB + dA * 160, dA, cB + dA * 200, dA, cB + dA * 240, dA]; });
          K(tStop + 0.8, 0, function () { S.fx.dust = null; });
        }
        if (far) K(tStop + 0.95, 0, function () { shot({ x: mid + dA * 6, y: hy - 0.22 * H / 2 - 14, z: 2 }); });
      }
      tTap = tStop + hold;
      K(tTap, 0, function () {
        // no cut: the point comes to rest on his chest and stays outside him. A small tick, and he bows his head to it
        var tp = R.Beats.body(P(A.set.tap, { x: 0, f: 1, sw: 0, b: TB, bl: A.bl }), A.who === 'r' ? 'rival' : 'you').tip, kA = A.who === 'r' ? 1.14 : 1;
        S.fx.dust = null; S.fx.hit = null; A.x = cB - dA * (tp[0] * kA + 9); pose(A, 'tap', { sw: 0, b: TB }); pose(B, 'rest', { h: 12, t: B.set.rest.t + 5 }); if (!BH) B.held = wk;
        S.fx.touch = [cB - dA * 9, tp[1] * kA, dA]; hush(false); both(1.3, { y: 4 });
      });
      if (BH) drop(B, tTap, A, 0.4, 30);          // the held one he threw goes home
      K(tTap + 0.28, 0, function () { S.fx.touch = null; pose(B, 'rest', me ? { h: 6 } : null); pose(A, 'rest', { b: -52 }); });      // and the blade is lowered
      tR = tTap + 0.42;
      if (fell) {              // the tap fells him all the same: it runs on into the fall, as in play()
        stg.fell = B.who;
        if (me) { K(tR, 0, function () { pose(B, 'knee'); }); K(tR + 0.22, 0, function () { pose(B, 'down'); B.x += dA * 10; dust(B.x - 28, -1); dust(B.x + 26, 1); sfx('hit', { vol: 0.5, pitch: 0.5 }); }); }
        else { K(tR, 0, function () { pose(B, 'half'); }); K(tR + 0.22, 0, function () { var j2, n2 = B.n; pose(B, 'kneel'); for (j2 = 0; j2 < n2; j2++) S.ring.push([B.x, (j2 % 2 ? -1 : 1) * (12 + (j2 >> 1) * 9)]); B.n = 0; dust(B.x + 20, 1); dust(B.x - 20, -1); sfx('tick', { vol: 0.6, pitch: 0.6 }); }); }
        tR += 0.55;
      }
      K(tR, 0, function () { S.fx = {}; S.shud = 0; });
      stg.tR = tR; stg.cA = cA;
      return { sec: tTap + 0.3, cues: [{ t: 0, name: 'windup' }, { t: tTap, name: 'hit' }, { t: tR, name: 'land' }] };
    }
    // ---- end A2
    //
    //
    // ---- B1 (builder B): stg.choose(by, kinds, shown) then stg.chosen(by, kind). The one who was hit ('p' or 'r') goes
    //      to the other's blades and takes the one he likes. After chosen() the blade is his: after(res) with
    //      res.chosenShown must not hand it over a second time.
    S.fan = null; S.chose = false; S.choseAt = { p: 0, r: 0 };
    var GW = { S: 3.4, G: 6.4, F: 2.2 }, FL = { S: 58, G: 31, F: 44 }, FS = { S: 5, G: 9, F: 5 };          // on an offered back the guard says the kind, as the length and the breadth do
    var SPREAD = { af: [-62, -78], b: -90, bl: 40, ab: [-138, -152] };      // the blow that hit grounded before him, the other hand open
    function ownLive(side) { var sl = sc.F && sc.F[side] ? sc.F[side].slots : [], out = [], j; for (j = 0; j < sl.length; j++) if (!sl[j].spent && !sl[j].from) out.push(sl[j].k); return out; }
    // The offered back: every blow he still has is one blade, hilt up behind the shoulder, kind by kind with a gap
    // between. White steel standing high may be taken; grey and sunk behind them is his last of a kind.
    function layout(list) { for (var j = 0, at = 11; j < list.length; j++) { if (j) at += list[j - 1].k === list[j].k ? FS[list[j].k] : (FS[list[j - 1].k] + FS[list[j].k]) / 2 + 5; list[j].at = at; } return at + (list[list.length - 1].k === 'F' ? 13 : 7); }
    function hiltAt(f, e) { var kk = f.who === 'r' ? 1.14 : 1; return [f.x - f.f * e.at * kk, (f.pose.y + (e.on ? 48 : 34)) * kk + (e.up || 0)]; }
    function fanDraw() {
      var q = S.fan, f = q.f, j, e, h, x, y, d, a, n, dm, len, c = col(f), pass;
      if (f.f !== q.ff) { S.fan = null; return; }
      for (pass = 0; pass < 2; pass++) for (j = 0; j < q.list.length; j++) {
        e = q.list[j]; if (e.gone || (pass ? !e.on : e.on)) continue;
        h = hiltAt(f, e); x = h[0]; y = h[1]; a = -90 - f.f * (1 + e.at * 0.12); d = dir(a); len = FL[e.k]; dm = e.on ? 0 : 1;
        if (e.k === 'G' && e.on) { n = TH(); wline(x + d[0] * 9, y + d[1] * 9, x + d[0] * len, y + d[1] * len, n * 2 + 4, 'edge'); wline(x + d[0] * 9, y + d[1] * 9, x + d[0] * len, y + d[1] * len, n * 2 + 2, 'blade'); }      // the Guard: short and broad
        else if (e.k === 'F') { n = dir(a - f.f * 48); steel(x + d[0] * (len - 1), y + d[1] * (len - 1), x + d[0] * (len - 1) + n[0] * 13, y + d[1] * (len - 1) + n[1] * 13, dm); steel(x + d[0] * 9, y + d[1] * 9, x + d[0] * len, y + d[1] * len, dm); }      // the Feint: the point turned aside
        else steel(x + d[0] * 9, y + d[1] * 9, x + d[0] * len, y + d[1] * len, dm);      // the Strike: long and straight
        grip(x, y, x + d[0] * 9, y + d[1] * 9, e.on ? c : 'mid', GW[e.k] * (e.on ? 1 : 0.6));
      }
      if (S.front !== f.who) figure(S[S.front], true);          // the one who passes in front of him passes in front of his blades
    }
    // As near as it can be with everything from x0 to x1 in the picture, `top` high, and the feet clear of the words below.
    function frame(x0, x1, top, zm) { var z = M.min(zm || 1.7, (W - 10) / M.abs(x1 - x0), 174 / top); shot({ x: (x0 + x1) / 2, z: z, y: (182 - FY) / z }); }
    function kOf(f) { return f.who === 'r' ? 1.14 : 1; }
    function offerShot(A, B, dA, top) { frame(A.x - dA * 21, B.x + dA * (low(B) ? 50 : 27 * kOf(B)), top || 112); }
    stg.choose = function (by, kinds, shown) {
      var B = S[by], A = S[by === 'p' ? 'r' : 'p'], he = by === 'r', t = T + 0.02, dA = B.x >= A.x ? 1 : -1, first = S.choseAt[by] !== stepNo, d0 = M.abs(B.x - A.x), D, n, j, own, list = [], re, sd, st, end, n0 = A.n;
      S.chose = false; S.fan = null; if (!sc.F || (stg.fell && (he || kinds.length < 2))) return 0;          // a blow that fells runs on into the fall: the blade is taken as he gets up
      S.fx = {}; S.shud = 0;
      own = ownLive(A.who); re = own.length > M.max(0, A.n - 1);               // his hand came back with this blow
      own.push(shown); for (j = 0; j < 3; j++) own.forEach(function (k) { if (k === 'SGF'[j]) list.push({ k: k, on: kinds.indexOf(k) >= 0 }); });
      end = layout(list) * kOf(A); D = M.max(62, end + (he ? 26 : 21));
      function offer() { A.f = -dA; pose(A, 'rest', SPREAD); S.fan = { f: A, ff: -dA, list: list, first: first, re: re, n: n0 }; A.n = 0; if (re && !stg.fell) A.planted = 0; }
      if (stg.fell) {               // you lie there: he stands over you with his back turned, and you say which
        K(t, 0, function () { pose(B, 'down'); A.x = B.x - dA * (end + 30); offer(); S.front = A.who; offerShot(A, B, dA); sfx('tick', { vol: 0.5, pitch: 0.8 }); });
        K(t + 0.3, 0, function () { }); return 0.34;
      }
      S.chose = true; S.choseAt[by] = stepNo;
      K(t, 0, function () { S.front = B.who; B.f = -dA; B.lift = 0; pose(B, low(B) ? (he ? 'half' : 'knee') : 'rest'); });
      if (!first) {                 // seen in this hour: the back is offered at once. He still passes your face on his way to it, in three steps
        K(t, 0, function () { pose(B, 'rest'); B.x = A.x + dA * D; offer(); offerShot(A, B, dA); sfx('tick', { vol: 0.5, pitch: 0.8 }); });
        if (!he) { K(t + 0.35, 0, function () { }); return 0.38; }
        for (j = 0; j < 3; j++) (function (j) { K(t + j * 0.11, 0, function () { if (!j) frame(A.x - dA * 50, A.x + dA * (end + 20), 112); B.f = dA; S.front = 'p'; pose(B, j % 2 ? 'walk2' : 'walk1'); B.x = A.x + dA * [-26, 10, 46][j]; sfx('step', { vol: 0.5, pitch: 0.7 }); }); })(j);
        K(t + 0.33, 0, function () { B.f = -dA; B.x = A.x + dA * D; pose(B, 'rest'); S.front = 'r'; offerShot(A, B, dA); });
        return 0.36;
      }
      // the first time in an hour. The winner grounds the blade that hit, turns his back and stands open.
      K(t, 0, function () { A.f = dA; pose(A, 'rest', SPREAD); dust(A.x + dA * 14, 1); both(1.1, { y: -6 }); sfx('tick', { vol: 0.7, pitch: 0.6 }); });
      K(t + 0.22, 0, function () { S.fx.dust = null; pose(B, 'rest'); B.x = A.x + dA * M.max(D, M.min(d0, D + 30)); offer(); offerShot(A, B, dA); sfx('seal', { vol: 0.4, pitch: 0.8 }); });
      t += 0.45; n = d0 > D + 4 ? 2 : 0; st = 0.13; d0 = M.min(d0, D + 30);
      for (j = 0; j < n; j++) (function (j) { K(t + j * st, 0, function () { pose(B, j % 2 ? 'walk2' : 'walk1'); B.x -= dA * (d0 - D) / n; offerShot(A, B, dA); sfx('step', { vol: he ? 0.7 : 0.4, pitch: he ? 0.6 : 1 }); }); })(j);
      t += n * st;
      if (!he) {                    // you stand at his back: the blades he wears, near
        K(t, 0, function () { B.x = A.x + dA * D; pose(B, 'rest'); offerShot(A, B, dA); });
        K(t + 0.4, 0, function () { }); return t + 0.42 - T;
      }
      // he walks round you once: past your face, in front of you, and back behind you to the blades. One wide picture for
      // the walk, a near one for the two faces.
      function wide() { frame(A.x - dA * 72, A.x + dA * (D + 26), 112); }
      sd = (D + 48) / 5;
      for (j = 0; j < 5; j++) (function (j) { K(t + j * 0.12, 0, function () { if (!j) wide(); S.front = 'r'; pose(B, j % 2 ? 'walk2' : 'walk1'); B.x -= dA * sd; sfx('step', { vol: 0.7, pitch: 0.6 }); }); })(j);
      t += 0.6;
      K(t, 0, function () { B.x = A.x - dA * 42; B.f = dA; S.front = 'p'; pose(B, 'rest', { h: -16 }); frame(A.x - dA * 72, A.x + dA * (end + 4), 112); });
      t += 0.34;
      for (j = 0; j < 5; j++) (function (j) { K(t + j * 0.12, 0, function () { if (!j) wide(); pose(B, j % 2 ? 'walk2' : 'walk1'); B.x += dA * (D + 42) / 5; sfx('step', { vol: 0.7, pitch: 0.6 }); }); })(j);
      t += 0.6;
      K(t, 0, function () { B.x = A.x + dA * D; B.f = -dA; pose(B, 'rest'); S.front = 'r'; offerShot(A, B, dA); });
      K(t + 0.2, 0, function () { });
      return t + 0.22 - T;
    };
    // He takes exactly that grip, draws the blade and holds it up. Then the giver turns round again.
    stg.chosen = function (by, kind) {
      var q = S.fan, B = S[by], A = S[by === 'p' ? 'r' : 'p'], t = T + 0.02, dA, j, e = null, first, c = col(A);
      if (!q || !S.chose) { if (q) { A.n = q.n; A.f = -A.f; pose(A, 'rest'); } S.chose = false; S.fan = null; return 0; }
      for (j = 0; j < q.list.length; j++) if (q.list[j].k === kind && (q.list[j].on || !e)) e = q.list[j];
      e = e || q.list[q.list.length - 1]; first = q.first; dA = B.x >= A.x ? 1 : -1;
      if (B.held) {                 // he held one already: it goes home before the new one comes
        K(t, 0, function () { B.held = null; });
        fly(t, 0.2, function () { return B.chest || [B.x, 40]; }, function () { return [slot(A.who, A.planted), 30]; }, 46, 90, A.who === 'p' ? -80 : -100, c, 31, function () { A.planted++; sfx('tick', { vol: 0.5 }); }, 1);
      }
      function take(up) { var h; e.up = up; h = hiltAt(A, e); B.pose = reach(B, P(B.set.rest, { h: 6 }), h[0], h[1] - 4); }
      K(t, 0, function () { var h = hiltAt(A, e); B.f = -dA; S.front = B.who; B.x = h[0] + dA * 25 * kOf(B); take(0); offerShot(A, { x: q.f.x + dA * 70, pose: B.pose, who: B.who }, dA, 126); });
      t += first ? 0.24 : 0.1;
      K(t, 0, function () { take(12); sfx('whoosh_f', { vol: 0.4, pitch: by === 'r' ? 0.9 : 1.4 }); });
      t += first ? 0.2 : 0.1;
      K(t, 0, function () { e.gone = true; B.x += dA * 12; B.bc = c; B.bl = BL[kind]; pose(B, by === 'r' ? 'salute' : 'raise', { bl: BL[kind] }); if (first) pose(A, 'rest', P(SPREAD, { h: -22 })); offerShot(A, B, dA, by === 'r' ? 150 : 138); sfx('seal', { vol: 0.6 }); });
      t += first ? 0.5 : 0.36;
      // the blade that hit goes to his field (or to his back, if his hand came back)
      K(t, 0, function () { pose(B, 'hip1', { b: undefined }); B.held = kind; sfx('seal', { vol: 0.5 }); S.fan = null; A.n = ownLive(A.who).length - (q.re ? 1 : 0); A.f = dA; A.bc = c; A.bl = 40; pose(A, q.re ? 'draw1' : 'open', q.re ? { bl: 22 } : null); if (q.re) A.n++; both(1.1); });
      if (!q.re) drop(A, t, A, 0.18, 20);
      K(t + 0.2, 0, function () { pose(B, 'rest'); pose(A, 'rest'); });
      return t + 0.22 - T;
    };
    // ---- end B1
    //
    //
    // ---- B2 (builder B): stg.standoff(). The last stage, once: each holds a blade of the other, both blunted.
    // One picture, the largest of the fight. Each draws the blade he holds of the other and lifts it; the picture
    // goes far out, the whole great sword over two small figures; the two blades come level; then near again.
    stg.standoff = function () {
      var a = S.p, h = S.r, t = T + 0.05, ka, kh, gx = L.sx * 2;      // gx: where on the field the great sword stands right behind them, in every shot
      keys.length = 0; home(); sync(); ka = a.held; kh = h.held; if (!ka || !kh) return 0;
      K(t, 0, function () { a.x = gx - 58; h.x = gx + 58; both(1.05, { y: 4 }); pose(a, 'hip0'); pose(h, 'hip0'); });
      K(t + 0.14, 0, function () { a.bc = 'red'; h.bc = 'blue'; a.held = h.held = null; pose(a, 'hip1', { bl: 22 }); pose(h, 'hip1', { bl: 22 }); sfx('tick', { vol: 0.6 }); });
      K(t + 0.42, 0, function () { pose(a, 'raise', { bl: BL[ka] }); pose(h, 'salute', { bl: BL[kh] }); both(1.3, { y: 10 }); hush(true); sfx('seal', { vol: 0.6, pitch: 0.7 }); });
      K(t + 1.0, 0, function () { a.x = gx - 72; h.x = gx + 72; S.anchor = null; cam = { x: gx, y: 104, z: 0.4, r: 0 }; });
      K(t + 2.0, 0, function () { pose(a, 'tap', { b: 2, bl: BL[ka], sw: undefined }); pose(h, 'rest', { tw: 0.5, af: [4, 0], ab: [-150, -40], b: 0, bl: BL[kh] }); sfx('tick', { vol: 0.8, pitch: 0.5 }); });
      K(t + 3.0, 0, function () { both(1.15, { y: 4 }); hush(false); });
      K(t + 3.3, 0, function () { pose(a, 'hip1', { b: undefined }); pose(h, 'hip1', { b: undefined }); a.held = ka; h.held = kh; sfx('seal', { vol: 0.5 }); });
      K(t + 3.5, 0, settle);
      return 3.6;
    };
    // ---- end B2
    home(); sync();
    return stg;
  }
  R.DuelStage = { stage: stage, looks: LOOKS, PL: PL, RV: RV };
})(globalThis.RIVAL = globalThis.RIVAL || {});
