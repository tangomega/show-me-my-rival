// SHOW ME MY RIVAL 2.0 - the Hoist: how he comes, the blows he wins, and how you lose. Place, ropes and wheel: hoist_place.js. The sentence above a move says what it is.
// He is the right one, you the left one, always. Nobody is hit for being hit: the hit is on the rope, and the man has to live with what the rope does then.
// While a move runs this file keeps a body on its deck by itself (ride), so the place's own riding is off for both.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q = R.Pal.R7, INK = Q.night[0], BONE = Q.bone, RED = Q.cloth, ID = 'hoist', MT = R.Grit.stain.HUES[0];
  var S, k, st, cam, o, P, V, T = 0, acts = [], ride = { p: 1, r: 1 }, HAND = 73, YH = 38;                   // HAND, YH: how high his and your hand is over the feet while you hang by it
  var sfx = H.sfx, near = function (z, x) { H.near(S, z, x); }, jump = function (z, x) { H.jump(S, z, x); }, loose = function (z) { H.loose(S, z); };
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; P = s.P; V = s.V; T = 0; acts = []; ride = { p: 1, r: 1 }; }
  function run(dt) { for (var i = acts.length - 1; i >= 0; i--) if (acts[i] && acts[i](dt) === false) acts.splice(i, 1); }

  // ================================================================ bodies that only this file needs (units and letters: show/art/poses7.js)
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // by one hook, all the rest hangs; and up: he folds till his knees are at his chin, and is long again
  clip('hh_hang', [260, 240, 260, 240], { loop: true, fast: 0.08 }, [
    { h: [-2, 15], n: [-1, 27], b: 0.5, f: [2, -4], g: [-5, 1], a: [3, 45], s: 90, o: [8, 20], u: [40], r: -8 }, { h: [-1, 15], n: [-0.6, 27], b: 0.3, f: [5, -3], g: [-3, -2], a: [3, 45], s: 90, o: [10, 22], u: [46], r: -10 },
    { h: [0, 15], n: [0, 27], b: 0, f: [6, 0], g: [-1, -5], a: [3, 45], s: 90, o: [9, 21], u: [44], r: -8 }, { h: [-1, 15], n: [-0.6, 27], b: 0.3, f: [4, -2], g: [-4, -3], a: [3, 45], s: 90, o: [8, 19], u: [38], r: -6 }]);
  clip('hh_pull', [70, 110], { snap: [0.5, 0], fast: 0.04 }, [
    { h: [-4, 25], n: [-3, 34], b: -1.6, f: [4, 23], g: [2, 17], a: [3, 36], s: 90, o: [4, 47], u: [90], r: 24 }, { h: [-1, 14], n: [0, 28], b: 0.4, f: [3, -5], g: [-2, 1], a: [3, 30], s: 90, o: [3, 46], u: [90], r: 16 }]);
  // like a spider on the iron over your head: knees higher than his shoulders. Then both hooks wide round the strands, and shut: shears
  clip('hh_perch', [300, 300], { loop: true, fast: 0.08 }, [
    { h: [-3, 7], n: [3, 16], b: -1.6, f: [8, 0], g: [-9, 0], k: [1, -1], a: [16, 17], s: 100, o: [-8, 18], u: [120], r: -30 }, { h: [-3, 6.6], n: [3, 15.4], b: -1.8, f: [8, 0], g: [-9, 0], k: [1, -1], a: [16, 16], s: 104, o: [-8, 17], u: [124], r: -36 }]);
  // beside the rope, one foot on the end of the iron, one on the chain: all of him outside, only the arms go in. Open; shut. And the same out of the air
  clip('hh_open', [150, 240, 60, 420], { contact: 2, snap: [0, 0, 0.6, 0], fast: 0.03, quiet: false }, [
    { h: [-7, 9], n: [-6, 20], b: 1.4, f: [8, 0], g: [1, -9], k: [1, -1], a: [6, 34], s: 80, o: [6, 6], u: [-70], r: 6 }, { h: [-8, 9], n: [-8, 20], b: 1.8, f: [8, 0], g: [1, -9], k: [1, -1], a: [8, 35], s: 62, o: [9, 3], u: [-52], r: 10 },
    { h: [-5, 9], n: [-2, 19.4], b: -1, f: [8, 0], g: [1, -9], k: [1, -1], a: [15, 17.4], s: 4, o: [15, 13.6], of: 1, u: [-2], r: -8 }, { h: [-6, 9], n: [-4, 19.6], b: -0.4, f: [8, 0], g: [1, -9], k: [1, -1], a: [8, 14], s: -20, o: [7, 20], u: [30], r: -4 }]);
  clip('hh_lunge', [110, 60, 400], { contact: 1, snap: [0.6, 0, 0], fast: 0.03, quiet: false }, [
    { h: [-5, 18], n: [-3, 29], b: 1.6, f: [-9, 5], g: [-15, 12], a: [9, 42], s: 70, o: [9, 10], u: [-60], r: 8 }, { h: [-7, 19], n: [1, 26], b: -0.6, f: [-17, 11], g: [-20, 21], a: [18, 27], s: 6, o: [18, 23], of: 1, u: [-4], r: -10 }, { h: [-6, 19], n: [1, 27], b: -0.4, f: [-14, 7], g: [-19, 18], a: [15, 34], s: 50, o: [13, 14], u: [-60], r: -4 }]);
  // an X between the two ropes: a foot on each iron, a hook on each spoke
  clip('hh_span', [160, 160], { loop: true, fast: 0.06 }, [
    { h: [0, 13], n: [0, 25], b: 0.2, f: [15, 2], g: [-15, 2], a: [15, 40], s: 70, o: [-15, 40], u: [110], r: -14 }, { h: [0, 12], n: [0, 24], b: -0.2, f: [15, 2], g: [-15, 2], a: [17, 38], s: 60, o: [-13, 41], u: [100], r: -18 }]);
  // under a plank, by both hooks, the legs far out before him; and after the swing, behind him
  clip('hh_under', [140, 140], { loop: true, fast: 0.06 }, [
    { h: [5, 21], n: [-1, 31], b: 1.6, f: [22, 18], g: [17, 13], a: [-1, 47], s: 90, o: [4, 47], u: [90], r: 14 }, { h: [5, 20.4], n: [-1, 30.6], b: 1.8, f: [21, 16], g: [18, 15], a: [-1, 47], s: 90, o: [4, 47], u: [90], r: 16 }]);
  clip('hh_undr2', [140, 140], { loop: true, fast: 0.06 }, [
    { h: [-6, 21], n: [1, 31], b: -1.6, f: [-22, 16], g: [-17, 11], a: [-1, 47], s: 90, o: [4, 47], u: [90], r: 0 }, { h: [-6, 20.4], n: [1, 30.6], b: -1.8, f: [-21, 14], g: [-18, 13], a: [-1, 47], s: 90, o: [4, 47], u: [90], r: 0 }]);
  // both feet together, straight down; and what is under them gives
  clip('hh_stomp', [200, 300], { snap: [0, 0], fast: 0.04 }, [
    { h: [-1, 20], n: [1, 31], b: -0.6, f: [3, 5], g: [-2, 6], a: [13, 43], s: 70, o: [-12, 43], u: [110], r: -24 }, { h: [-3, 9], n: [2, 19], b: -1.4, f: [5, 0], g: [-4, 0], k: [1, -1], a: [16, 30], s: 60, o: [-14, 31], u: [120], r: -30 }]);
  // hangs at an edge by both hooks, folds, and both heels come up through the gap
  clip('hh_heels', [140, 120, 60, 300], { contact: 2, snap: [0.4, 0.6, 0, 0], fast: 0.04, quiet: false }, [
    { h: [-2, 15], n: [-1, 28], b: 0.4, f: [3, -5], g: [-3, -3], a: [6, 46], s: 100, o: [2, 46], u: [100], r: 20 }, { h: [-6, 24], n: [-7, 33], b: -2, f: [3, 26], g: [1, 21], a: [6, 46], s: 100, o: [2, 46], u: [100], r: 10 },
    { h: [-4, 40], n: [-12, 33], b: 2, f: [13, 63], g: [9, 59], a: [6, 46], s: 100, o: [2, 46], u: [100], r: 30 }, { h: [-3, 41], n: [-12, 34], b: 2.2, f: [10, 64], g: [4, 60], a: [6, 46], s: 100, o: [2, 46], u: [100], r: 34 }]);
  // both hooks crossed before the mask, and what comes is caught in the X; it is pushed to where he wants it
  clip('hh_cross', [110, 130, 400], { contact: 1, snap: [0.4, 0, 0], fast: 0.05, quiet: false }, [
    { h: [-3, 14], n: [-4, 25], b: 1, f: [9, 0], g: [-11, 0], a: [6, 34], s: 60, o: [6, 14], u: [-60], r: 0 }, { h: [-1, 12.6], n: [0, 23.4], b: -0.6, f: [11, 0], g: [-12, 0], a: [17, 17], s: 62, o: [17, 27], u: [-62], r: -8 }, { h: [0, 12], n: [2, 22.6], b: -1, f: [11, 0], g: [-12, 0], a: [19, 15], s: 66, o: [19, 24], u: [-66], r: -12 }]);
  // and up with it, over his head
  clip('hh_upx', [70, 90, 400], { contact: 1, snap: [0.5, 0, 0], fast: 0.03, quiet: false }, [
    { h: [-1, 10], n: [2, 20], b: -1.4, f: [11, 0], g: [-12, 0], a: [18, 15], s: 60, o: [18, 24], u: [-60], r: -8 }, { h: [0, 17], n: [3, 29], b: 0.8, f: [8, 0], g: [-9, 0], a: [17, 43], s: 40, o: [13, 46], u: [140], r: 20 }, { h: [0, 16.6], n: [2.6, 28.6], b: 0.6, f: [8, 0], g: [-9, 0], a: [16, 42], s: 44, o: [12, 45], u: [136], r: 16 }]);
  // a knot: over, through, and pulled tight with a foot against his own rope
  clip('hh_tie', [130, 130, 90, 320], { contact: 2, snap: [0, 0.3, 0.4, 0], fast: 0.06 }, [
    { h: [0, 15], n: [2, 26], b: -0.4, f: [5, 0], g: [-7, 0], a: [9, 34], s: 100, o: [4, 25], u: [60], r: 6 }, { h: [0, 15], n: [2, 26], b: -0.6, f: [5, 0], g: [-7, 0], a: [4, 24], s: 20, o: [10, 33], u: [110], r: 4 },
    { h: [-5, 13], n: [-7, 24], b: 1.6, f: [9, 11], g: [-8, 0], a: [9, 40], s: 90, o: [-12, 14], u: [200], r: 0 }, { h: [-4, 13.6], n: [-6, 24.6], b: 1.2, f: [9, 10], g: [-8, 0], a: [9, 39], s: 90, o: [-11, 13], u: [205], r: -4 }]);
  // all four of him apart: he falls through the air as an X
  clip('hh_x', [130, 130], { loop: true, fast: 0.05 }, [
    { h: [0, 20], n: [1, 31], b: 0.6, f: [15, 3], g: [-15, 4], a: [17, 44], s: 60, o: [-15, 43], u: [130], r: 0 }, { h: [0, 20], n: [1, 31], b: 0.2, f: [16, 5], g: [-14, 2], a: [16, 45], s: 66, o: [-16, 42], u: [136], r: -4 }]);
  // folded in the ropes at rest: knees over the shoulders. And under your boards: the mask looks up through the gap
  // head first down his own rope, hand under hand; then he turns over and stands
  clip('hh_down', [150, 130, 150, 130], { loop: true, fast: 0.06 }, [
    { h: [-1, 35], n: [1, 23], b: 0.6, f: [3, 58], g: [2, 47], k: [1, -1], a: [3, 4], s: -80, o: [4, 13], u: [-60], r: 160 }, { h: [-2, 34], n: [0, 22.4], b: 1, f: [3, 54], g: [2, 50], k: [1, -1], a: [3, 8], s: -80, o: [4, 8], u: [-70], r: 166 },
    { h: [-1, 35], n: [1, 23], b: 0.6, f: [3, 48], g: [2, 58], k: [1, -1], a: [3, 13], s: -70, o: [4, 4], u: [-80], r: 160 }, { h: [-2, 34], n: [0, 22.4], b: 1, f: [3, 51], g: [2, 54], k: [1, -1], a: [3, 9], s: -80, o: [4, 7], u: [-70], r: 154 }]);
  clip('hh_tap', [260, 70, 130], { contact: 1, snap: [0.5, 0, 0], fast: 0.04 }, [
    { h: [4, 14], n: [10, 24], b: -1, f: [11, 0], g: [-9, 0], a: [22, 32], s: 60, o: [-4, 15], u: [-60], r: 10 }, { h: [5, 13.6], n: [12, 23.4], b: -1.2, f: [11, 0], g: [-9, 0], a: [29, 27], s: 20, o: [-4, 15], u: [-60], r: 6 }, { h: [5, 13.8], n: [11, 23.8], b: -1.1, f: [11, 0], g: [-9, 0], a: [26, 29], s: 40, o: [-4, 15], u: [-60], r: 8 }]);
  // he gives you something: the arm all the way out, open. And: he hauls at a wheel over his head, hand over hand
  clip('hh_give', [220, 90, 500], { contact: 1, snap: [0.4, 0, 0], fast: 0.06 }, [
    { h: [-3, 14], n: [-5, 25], b: 1, f: [7, 0], g: [-9, 0], a: [-14, 18], s: 200, o: [5, 16], u: [-40], r: 0 }, { h: [1, 14.4], n: [6, 25], b: -1, f: [9, 0], g: [-9, 0], a: [24, 27], s: 10, o: [-3, 16], u: [-80], r: 4 }, { h: [0, 15], n: [3, 26], b: -0.4, f: [8, 0], g: [-8, 0], a: [21, 24], s: 0, o: [-4, 14], u: [-90], r: -4 }]);
  clip('hh_mill', [90, 80, 90, 80], { loop: true, fast: 0.05 }, [
    { h: [-2, 17], n: [2, 28], b: -0.6, f: [9, 6], g: [-9, 0], a: [10, 45], s: 90, o: [-8, 42], u: [110], r: 12 }, { h: [-1, 19], n: [2, 30], b: -0.4, f: [2, 8], g: [0, 0], a: [3, 47], s: 90, o: [2, 46], u: [90], r: 14 },
    { h: [-2, 17], n: [2, 28], b: -0.6, f: [-9, 0], g: [9, 6], a: [-8, 42], s: 110, o: [10, 45], u: [90], r: 12 }, { h: [-1, 19], n: [2, 30], b: -0.4, f: [0, 0], g: [2, 8], a: [2, 46], s: 90, o: [3, 47], u: [90], r: 14 }]);
  // behind you: all of him bent over you, both hooks high; and at his own edge, looking down after somebody
  clip('hh_loom', [500, 500], { loop: true, fast: 0.1 }, [
    { h: [-4, 17], n: [3, 28], b: -1.6, f: [5, 0], g: [-8, 0], a: [15, 45], s: 20, o: [-15, 37], u: [130], r: -8 }, { h: [-4, 17], n: [3.6, 27.4], b: -1.8, f: [5, 0], g: [-8, 0], a: [15.6, 44], s: 14, o: [-15, 36], u: [134], r: -14 }]);
  clip('hh_edge', [900, 900], { loop: true, fast: 0.12 }, [
    { h: [-3, 8], n: [6, 17], b: -2, f: [6, 0], g: [-10, 0], k: [1, -1], a: [13, 3], s: -40, o: [-4, 30], u: [80], r: -46 }, { h: [-3, 7.6], n: [6.4, 16.4], b: -2, f: [6, 0], g: [-10, 0], k: [1, -1], a: [13, 3], s: -40, o: [-4, 30], u: [80], r: -52 }]);
  // falling beside you, upright, one hand on his rope, quite calm: he looks
  clip('hh_calm', [700, 700], { loop: true, fast: 0.12, go: [0, -260] }, [
    { h: [0, 16], n: [1, 28], b: 0, f: [2, 0], g: [-3, 2], a: [-3, 45], s: 90, o: [4, 15], u: [-70], r: -10 }, { h: [0, 16], n: [1.2, 28], b: -0.1, f: [2, -0.6], g: [-3, 1.4], a: [-3, 45], s: 90, o: [4, 14.6], u: [-74], r: -14 }]);
  // yours: by both hands; over the edge again; hands that hold on to a rope before your face; thrown up along it
  clip('hh_yhang', [150, 140, 150, 140], { loop: true, fast: 0.05 }, null, [
    { h: [-4, 6.4], n: [-1, 15], b: 0.4, f: [-6, -4], g: [-1, -3], a: [4, 26.6], l: 0, o: [6, 26.8], of: 1, r: 16 }, { h: [-3, 6], n: [-0.6, 14.8], b: 0.6, f: [2, -3], g: [-7, -3], a: [4, 26.6], l: 0, o: [6, 26.8], of: 1, r: 22 },
    { h: [-2, 6.4], n: [-0.4, 15], b: 0.2, f: [5, 0], g: [-3, -5], a: [4, 26.6], l: 0, o: [6, 26.8], of: 1, r: 10 }, { h: [-4, 6], n: [-1, 14.8], b: 0.6, f: [-2, -5], g: [3, -1], a: [4, 26.6], l: 0, o: [6, 26.8], of: 1, r: 20 }]);
  clip('hh_yhaul', [130, 170, 150, 170], { fast: 0.07, snap: [0.4, 0.3, 0.3, 0] }, null, [
    { h: [-4, 7.4], n: [-0.6, 16.4], b: 0.4, f: [2, 0], g: [-4, -3], a: [4, 25], l: 0, o: [6, 25.4], of: 1, r: 20 }, { h: [-4, 6], n: [2, 14.4], b: -1.2, f: [-2, 0], g: [-8, -2], a: [5, 14], l: 0, o: [8, 14], of: 1, r: 4 },
    { h: [-3, 9], n: [4, 14.6], b: -1.6, f: [4, 4], g: [-7, 0], a: [5, 4], l: 0, o: [9, 4], of: 1, r: -14 }, { h: [-3, 6.6], n: [3, 13.6], b: -1.4, f: [4, 0], g: [-6, 0], a: [-6, 7], s: 200, o: [8, 1], of: 1, r: 10 }]);
  clip('hh_ylook', [260, 300], { loop: true, loopFrom: 1, fast: 0.08 }, null, [{ h: [-1, 9], n: [0, 17.4], b: 0.2, f: [5, 0], g: [-6, 0], a: [9, 12], s: 20, o: [-3, 12], r: 14 }, { h: [-2, 9], n: [-2, 17.4], b: 0.8, f: [5, 0], g: [-6, 0], a: [8, 11], s: 10, o: [-6, 13], r: 40 }]);
  // falling beside him, one hand out; and over the rail, asleep almost
  clip('hh_yreach', [170, 170], { loop: true, fast: 0.05, go: [0, -260] }, null, [{ h: [-3, 8], n: [-1, 16.6], b: 0.6, f: [-6, -1], g: [-10, 4], a: [13, 21], l: 0, o: [-8, 22], of: 1, r: 10 }, { h: [-3, 7.6], n: [-1, 16.4], b: 0.8, f: [-8, 1], g: [-9, 5], a: [13.6, 20], l: 0, o: [-9, 20], of: 1, r: 12 }]);
  clip('hh_yrail', [600, 600], { loop: true, fast: 0.12 }, null, [{ h: [-3, 8], n: [6, 9], b: -3, f: [-3, 0], g: [-8, 0], a: [9, 0], l: 0, o: [6, 1], of: 1, r: -60 }, { h: [-3, 7.6], n: [6, 8.2], b: -3, f: [-3, 0], g: [-8, 0], a: [9.4, -0.6], l: 0, o: [6.4, 0.4], of: 1, r: -64 }]);
  // you, over the bar of a plank like washing; and against the rail
  clip('hh_ybar', [300, 300], { loop: true, fast: 0.08 }, null, [{ h: [-1, 10], n: [6, 5], b: 2.6, f: [-6, 0], g: [-8, 2], a: [9, -4], l: 0, o: [6, -5], of: 1, r: -50 }, { h: [-1, 10], n: [6, 4.2], b: 2.8, f: [-5, -0.6], g: [-8, 1], a: [8, -5], l: 0, o: [5, -5.6], of: 1, r: -58 }]);
  clip('hh_yflat', [200, 200], { loop: true, fast: 0.06 }, null, [{ h: [-5, 3.4], n: [4, 4], b: -0.6, f: [-14, 0], g: [-17, 0.6], a: [10, 1], l: 0, o: [12, 0.6], of: 1, r: -40 }, { h: [-5, 3.6], n: [4, 4.4], b: -0.4, f: [-14, 0.4], g: [-17, 0], a: [10, 1], l: 0, o: [12, 0.6], of: 1, r: -34 }]);

  // ================================================================ the ground, the ropes, the wheel
  // Heights in this file are heights of the ROOM (0 = the planks at rest, + is down), for bodies too: U is where a body in the air is. riders() turns them into the picture's own before every drawing
  var U = { p: 0, r: 0 }, rush = 0;
  function B() { return F.hoist; }
  function eyeY() { return o.eye || 0; }
  function side(x) { return x > S.mid ? 'r' : 'p'; }
  function mine(a) { return a === P ? 'p' : 'r'; }
  function drop(s) { return s === 'r' ? o.dropR || 0 : o.dropP || 0; }
  function deckY(x) { var y = B().deck(S, x), z; for (z = 1; y === null && z < 40; z++) y = B().deck(S, x + (side(x) === 'r' ? z : -z)); if (y === null) for (z = 1; y === null && z < 40; z++) y = B().deck(S, x + (side(x) === 'r' ? -z : z)); return y === null ? drop(side(x)) : y; }      // as an actor's y
  function wood(x) { return deckY(x) + eyeY(); }                                                             // as a height
  function rx(s) { return B().rope(S, s).x; }
  function bar(s) { return B().rope(S, s).bar + eyeY(); }                                                    // the iron over a deck
  function set(s, y) { if (s === 'p') o.dropP = o.dropPT = o._p = y; else o.dropR = o.dropRT = o._r = y; }
  // a deck to y in sec; and the other one the other way, as one wheel wants it (other: its own height, false: it stays)
  function move(s, y, sec, e, other) {
    var a = drop(s), q = s === 'p' ? 'r' : 'p', b = drop(q), z = other === undefined ? -y : other, t = 0, d = B().state().d[s]; e = e || k.eIO;
    acts.push(function (dt) { t += dt; var u = e(M.min(1, t / sec)); set(s, a + (y - a) * u); if (z !== false) set(q, b + (z - b) * u); return t < sec; });
  }
  function eye(y, sec, e) { var a = eyeY(), t = 0; e = e || k.eIO; acts.push(function (dt) { t += dt; o.eye = o.eyeT = a + (y - a) * e(M.min(1, t / sec)); return t < sec; }); }
  function jolt(s, v) { B().jolt(S, s, v / 4); }
  function tilt(s, v, sec, e) { var n = s === 'p' ? 'tiltPT' : 'tiltRT', d = B().state().d[s], a = d.ty, t = 0; e = e || k.eOut; acts.push(function (dt) { t += dt; d.ty = a + (v - a) * e(M.min(1, t / sec)); d.tv = 0; o[n] = t < sec ? v : v * 0.8; return t < sec; }); }
  function level(sec) { move('p', 0, sec, k.eIO, 0); }
  function also(sec, f) { var t = 0; acts.push(function (dt) { t += dt; f(M.min(1, t / sec)); return t < sec; }); }
  function after(sec, f) { var t = 0; acts.push(function (dt) { t += dt; if (t < sec) return true; f(); return false; }); }
  // bodies. on: he stands on his deck and goes with it.  off: in the air at height u.  air: to another height.  fly: a leap over h, to the wood or to height u
  function on(a, x) { k.halt(a); if (x !== undefined) a.x = a.px = x; a.airborne = false; a.land = ''; a.sink = false; ride[mine(a)] = 1; a.fl = 0; a.y = deckY(a.x); }
  function off(a, u) { var s = mine(a); U[s] = u === undefined ? a.y + eyeY() : u; k.halt(a); ride[s] = 0; a.airborne = true; a.land = ''; a.sink = false; a.fl = (a.fl || 0) + 1; a.y = U[s] - eyeY(); }
  function air(a, u, sec, e) { var s = mine(a), b, t = 0, id; if (ride[s]) off(a); id = a.fl = (a.fl || 0) + 1; b = U[s]; e = e || k.eOut; acts.push(function (dt) { if (a.fl !== id) return false; t += dt; U[s] = b + (u - b) * e(M.min(1, t / sec)); return t < sec; }); }
  function fly(a, x, h, sec, u) {
    var s = mine(a), b, x0 = a.x, t = 0, id; off(a); id = a.fl; b = U[s]; a.flip = a === V;
    acts.push(function (dt) { if (a.fl !== id) return false; t += dt; var q = M.min(1, t / sec), z = u === undefined ? wood(x) : u; a.x = x0 + (x - x0) * q; U[s] = b + (z - b) * q * q * (h ? 1 : 1) - h * 4 * q * (1 - q); if (q >= 1 && u === undefined) on(a, x); return q < 1; });
  }
  function riders() { P.y = ride.p ? deckY(P.x) : U.p - eyeY(); V.y = ride.r ? deckY(V.x) : U.r - eyeY(); P.airborne = !ride.p; V.airborne = !ride.r; }
  function cutP(n) { n = M.min(n, (o.ropeP || 0) - 1); if (n > 0) B().cut(S, 'p', n); }                      // the very last strand is left for lost()
  function snap(x, u) { var y = u - eyeY(); sfx('screen_cut', 1.3, 0.5); sfx('string', 1.9 - 0.2 * (o.ropeP || 0), 0.9); k.spark(x, y, 16, -PI / 2, 6, 230, 23, 21); st.fx.burst('shard', x, y, 9, { dir: -PI / 2, spread: 6, speed: 1.1, colors: [BONE[2], BONE[4], BONE[5]] }); k.shake(3); k.hold(0.06); }
  function thud(a, v) { on(a); k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(a.x - 7, -70, true, a.y); k.puff(a.x + 7, 70, true, a.y); jolt(mine(a), 6 * v); sfx('land', 0.9 - 0.3 * v); sfx('door_burst', 1.7 - 0.6 * v, 0.55 * v); sfx('stg_board', 0.6, 0.8 * v); }
  function creak(p, v) { sfx('stg_rope', p || 0.6, v || 0.6); sfx('posture', (p || 0.6) * 0.8, 0.4); }
  function ratchet(n, gap, p) { for (var i = 0; i < n; i++) (function (i) { after(i * gap, function () { sfx('tick', (p || 0.7) + (i & 1) * 0.08, 0.8); sfx('clank', 0.9, 0.18); }); })(i); }
  function hit(c) { H.land(c, S, -1); }
  function stand(a, sec) { a.flip = a === V; k.play(a, 'rise', sec || 0.28); }
  function home(a, sec) { var x = S.mid + (a === V ? 33 : -33); a.flip = a === V; k.play(a, 'walk'); k.go(a, x, sec || M.max(0.16, M.abs(x - a.x) / 80), k.eIO); }
  // he goes back to his own plank, from wherever he is, head over heels
  function back(sec, h) { k.play(V, 'flip', sec, 0, 5); fly(V, S.mid + 33, h === undefined ? 22 : h, sec); after(sec + 0.01, function () { on(V, S.mid + 33); k.play(V, 'crouchland', 0.36, 1, 4); jolt('r', 9); sfx('land', 0.8); }); }

  // ================================================================ drawn by hand
  function fill(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), w, h); }
  // a rope of this file: twisted, w thick, from x0 y0 to x1 y1 (x of the world, y of the picture), sag to the side
  function cord(g, ox, fy, x0, y0, x1, y1, sag, w) {
    var n = M.ceil(M.hypot(x1 - x0, y1 - y0)), i, u, x, y, s, up = M.abs(y1 - y0) > M.abs(x1 - x0); w = w || 3;
    for (i = 0; i <= n; i++) { u = i / n; s = M.sin(u * PI) * (sag || 0); x = x0 + (x1 - x0) * u - ox + (up ? s : 0); y = fy + y0 + (y1 - y0) * u + (up ? 0 : s); fill(g, INK, x - (w >> 1) - 1, y - (up ? 0 : 1), up ? w + 2 : 1, up ? 1 : w + 2); if (i % 5 < 3) fill(g, BONE[i % 5 === 1 ? 5 : 3], x - (w >> 1) + (up ? (i % 5) * (w - 1) / 2 : 0), y + (up ? 0 : i % 5 * (w - 1) / 2), up ? 2 : 1, 1); }
  }

  function begin() { o.off = 'both'; o.ride = false; o.link = 0; o.dropPT = o._p = o.dropP; o.dropRT = o._r = o.dropR; }
  function end() { acts.length = 0; o.off = null; o.ride = true; o.link = 1; P.airborne = V.airborne = false; P.land = V.land = ''; }
  function add(cell, id, flags, fn) {
    F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); var tick = st.tick; begin(); o.later = 1; s.fx.hook = run; s.fx.back.push(riders); rush = 0;
      st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; P.drift = V.drift = 0; if (!rush) R.Grit.rush.k = 0; }; P.drift = V.drift = 0;
      try { yield* fn(c); if (c.fatal) { near(1.08, S.mid); tilt('p', 0, 0.3); k.play(P, 'kneel', 0.45); P.flip = false; k.go(P, S.mid - 27, 0.4, k.eIO); yield 0.3; if (ride.r) k.play(V, 'stand'); yield 0.15; } } finally { st.tick = tick; end(); o.deep = undefined; if (!c.fatal) o.tiltPT = o.tiltRT = 0; }
    });
  }

  // ================================================================ S: his Strike beats your Feint. Two strands
  // Two pulls and he sits like a spider on the iron over your head; both hooks shut on your rope like shears, and the plank is gone from under you, and then it is there again.
  add('S', 'shears', 'h', function* (c) {
    var X = rx('p'), D = 96;
    near(1.2); k.play(V, 'tell_F', 0.2, 0, 3); creak(0.8, 0.4); k.play(P, 'tell_F', 0.14, 0, 2); k.go(P, X + 12, 0.24, k.eIO); yield 0.17;
    k.play(V, 'leap', 0.12); V.trail = 0.3; jolt('r', 9); fly(V, X + 18, 16, 0.2, bar('p') + HAND); st.top = 'r'; sfx('leap', 0.7); k.cut(P, 'feint', 0.12); yield 0.12; k.arc(P, 0, 28, 0); sfx('whoosh_f', 1.2, 0.7); yield 0.09;      // you cut at an empty plank
    k.play(V, 'hh_pull', 0.16); sfx('lock', 0.8); jolt('p', 6); near(1.05, X + 16); air(V, bar('p'), 0.15); k.go(V, X + 27, 0.16, k.eIO); creak(0.9); yield 0.16; off(V, bar('p')); k.play(V, 'hh_open', 0.2, 0, 1); jolt('p', 5); sfx('clank', 0.6, 0.7); k.play(P, 'hh_ylook'); also(0.5, function () { U.r = bar('p'); }); yield 0.1;
    jump(1.5, X + 14); o.eye = o.eyeT = -56; sfx('hunt_silence', 1, 0.4); creak(1.1, 0.5); yield 0.2; k.pose(V, 'hh_open', 1); yield 0.1; k.cut(V, 'hh_open', 0.05); yield 0.05; sfx('clash_s', 0.6, 0.6); cutP(2); snap(X, bar('p') - 24); k.play(V, 'hh_open', 0.3, 3, 3); yield 0.12;      // wide open. Shut
    jump(1, X + 24); o.eye = o.eyeT = 0;
    off(P, 0); k.play(P, 'undone', 0.3, 0, 1); move('p', D, 0.2, k.eIn, -20); eye(D * 0.5, 0.34, k.eIn); air(P, -9, 0.1); sfx('wind_spend', 0.7, 0.7); k.play(V, 'hh_x'); air(V, -78, 0.24); k.go(V, S.mid + 10, 0.4, k.eOut); yield 0.12; air(P, D, 0.19, k.eIn); yield 0.19;
    on(P); hit(c); k.play(P, 'slam', 0.05, 1, 1); thud(P, 1.3); k.ring(P.x, P.y, 54, 0.22, 0.3, 23, 4); yield 0.1; back(0.42, 8); if (c.fatal) { eye(0, 0.6); move('p', 6, 0.6, k.eIO, 0); yield 0.5; return; }
    k.play(P, 'slam', 0.24, 2, 4); yield 0.2; move('p', 0, 0.6, k.eIO, 0); eye(0, 0.6); ratchet(7, 0.085, 0.6); yield 0.34; stand(P, 0.3); yield 0.32;
  });

  // He lets go of his own ground to get at yours: down past the planks, both hooks into your edge, under you, up behind your back, and through your rope on his way home.
  add('S', 'undertow', 'h', function* (c) {
    var X = rx('p'), a0 = X + 31, a1 = X - 31, i, n = 12, u;
    near(1.15); k.play(P, 'tell_F', 0.2, 0, 3); k.go(P, X + 8, 0.24, k.eIO); k.play(V, 'tell_S', 0.18, 0, 2); yield 0.16; k.play(V, 'hh_under'); jolt('r', 8); fly(V, a0 + 5, 6, 0.2, wood(a0) + HAND); V.trail = 0.4; st.top = 'p'; sfx('whoosh_s', 0.7); k.cut(P, 'feint', 0.16); yield 0.2;
    k.arc(P, 0, 26, 0); off(V, wood(a0) + HAND); sfx('clang', 0.6, 0.7); sfx('lock', 0.7); tilt('p', 9, 0.1); k.shake(2); k.spark(a0, 0, 9, PI / 2, 2, 190, 23, 21); near(1, X + 14); yield 0.1; k.play(P, 'hh_ylook');
    k.play(V, 'hh_undr2'); V.trail = 0.6; sfx('whoosh_s', 0.5); for (i = 1; i <= n; i++) { u = i / n; u = u * u * (3 - 2 * u); V.x = V.px = a0 + (a1 - 8 - a0) * u; U.r = HAND + 8 + 10 * M.sin(u * PI); if (i === 6) { tilt('p', -10, 0.16); sfx('stg_board', 0.8, 0.7); } yield 0.024; }      // the boards creak from right to left
    P.flip = true; k.play(P, 'guard', 0.12, 0, 0); V.flip = false; k.play(V, 'hh_x'); V.trail = 0.5; air(V, -40, 0.22); k.go(V, X - 34, 0.22, k.eOut); sfx('leap', 0.8); yield 0.17; k.cut(V, 'hh_lunge', 0.14); st.top = 'r'; air(V, bar('p') + 18, 0.14); k.go(V, X - 28, 0.14, k.eIn); yield 0.06; jump(1.25, X + 12); o.eye = o.eyeT = -44; yield 0.08;
    cutP(2); snap(X, bar('p') - 22); k.hold(0.09); k.pose(V, 'hh_lunge', 1); yield 0.07; jump(1, X + 14); o.eye = o.eyeT = 0; k.play(V, 'flip', 0.44, 0, 5); fly(V, S.mid + 33, 44, 0.46); V.trail = 0.4; tilt('p', 23, 0.13, k.eOut); move('p', 18, 0.13, k.eIn, false); yield 0.06; k.play(P, 'flung'); P.flip = false; fly(P, a0 - 8, 16, 0.22, 34); yield 0.22;
    on(P, a0 - 8); hit(c); k.play(P, 'hh_yflat'); k.shake(5); k.kick(0, 6); sfx('stg_board', 0.5); sfx('clank', 0.5); yield 0.18; on(V, S.mid + 33); k.play(V, 'crouchland', 0.4, 1, 4); jolt('r', 9); sfx('land', 0.8); if (c.fatal) { yield 0.2; return; }
    st.top = 'p'; k.play(P, 'hh_yhang', 0.2, 0, 1); P.flip = true; off(P); k.go(P, a0 + 5, 0.14, k.eIn); air(P, wood(a0) + YH + 6, 0.16, k.eIn); yield 0.16; k.play(P, 'hh_yhang'); sfx('lock', 1.3, 0.7); level(0.46); tilt('p', 0, 0.42, k.eIO); also(0.46, function () { U.p = wood(a0 - 1) + YH; }); yield 0.44;      // over the edge, by the fingers
    k.play(V, 'stand'); k.play(P, 'hh_yhaul', 0.42); k.go(P, a0 - 9, 0.38, k.eIO); air(P, wood(a0 - 9), 0.32, k.eIO); yield 0.4; on(P); home(P, 0.24); yield 0.24;
  });

  // He jumps on his own plank with both heels. It falls; so yours goes up. It stops. You do not: there is iron over your head.
  add('S', 'upward', 'h', function* (c) {
    var X = rx('p'), D = 62;
    near(1.15); k.play(P, 'tell_F', 0.2, 0, 3); k.play(V, 'leap', 0.14); fly(V, S.mid + 33, 40, 0.42); jolt('r', 6); sfx('leap', 0.8); yield 0.16; k.play(V, 'hh_x'); k.cut(P, 'feint', 0.14); k.go(P, X + 14, 0.14, k.eIn); yield 0.14; k.arc(P, 0, 28, 0); sfx('whoosh_f', 1.2, 0.7); k.play(V, 'crouchland', 0.1, 0, 1); yield 0.13;
    on(V, S.mid + 33); k.play(V, 'crouchland', 0.5, 1, 3); thud(V, 1); o.spin = -4; sfx('wheel_arm', 0.7); sfx('wind_spend', 0.6); near(1, S.mid); o.deep = 64; move('r', D, 0.26, k.eIn, -D); eye(8, 0.3, k.eIn); k.play(P, 'crouchland', 0.2, 1, 2); k.go(P, X, 0.2, k.eIO); yield 0.26;      // it presses you flat on the boards
    sfx('clang', 0.45); sfx('lock', 0.5); k.shake(4); jolt('p', -10); k.play(P, 'undone', 0.3, 0, 1); st.top = 'p'; air(P, -D - 27, 0.08, k.eLin); yield 0.08; hit(c); k.play(P, 'dangle'); k.hold(0.1); k.spark(X, bar('p') - eyeY(), 14, PI / 2, 5, 200, 23, 21); sfx('big_bell', 1.6, 0.6); k.ring(X, bar('p') - eyeY(), 40, 1, 0.24, 23, 4); cutP(2); snap(X, bar('p') - 18); tilt('p', -12, 0.1); yield 0.16;
    k.play(P, 'flung'); fly(P, X - 8, 0, 0.18); yield 0.19; on(P); k.play(P, 'slam', 0.05, 1, 1); thud(P, 0.8); eye(0, 0.6); move('p', c.fatal ? 6 : 0, 0.6, k.eIO, 0); ratchet(7, 0.085, 0.7); k.play(V, 'crouchland', 0.2, 4, 4); yield 0.06; if (c.fatal) { yield 0.5; return; }
    k.play(P, 'slam', 0.3, 2, 4); tilt('p', 0, 0.5, k.eIO); yield 0.24; k.play(V, 'stand'); stand(P, 0.3); yield 0.3;
  });

  // ================================================================ G: his Guard beats your Strike. One of yours, and one more for him
  // He stands behind your own rope when you turn round. The cut is a good one; he catches it in the X of his hooks and heaves it on, up, with you behind it, into your own rope. The loose end goes home with him.
  add('G', 'yourblade', 'h', function* (c) {
    var X = rx('p'), q = { on: false, x: 0, y: 0, x0: X, sag: 0 };
    S.fx.front.push(function (g, ox, fy) { if (q.on) cord(g, ox, fy, q.x0, -140 - eyeY(), q.x, q.y - eyeY(), q.sag, 2); });
    near(1.2); k.play(P, 'tell_S', 0.16, 0, 2); k.play(V, 'leap', 0.12); jolt('r', 8); sfx('leap', 0.8); V.trail = 0.2; k.play(V, 'flip', 0.36, 0, 5); fly(V, X - 24, 74, 0.36); st.top = 'p'; yield 0.2; k.play(P, 'dash', 0.1); k.go(P, X + 24, 0.14, k.eIO); yield 0.17; on(V, X - 24); V.flip = false; k.play(V, 'hh_cross', 0.2, 0, 0); tilt('p', -5, 0.1); jolt('p', 6); sfx('land', 0.8); near(1.45, X); P.flip = true; k.play(P, 'tell_S', 0.12, 1, 3); yield 0.14;
    k.cut(P, 'strike', 0.14); P.trail = 0.1; k.cut(V, 'hh_cross', 0.12); yield 0.14; H.clang(S, X, P.y - 30, 1); sfx('lock', 0.6); sfx('clang', 0.7); st.top = 'r'; k.play(P, 'press', 0.2, 1, 1); k.hold(0.12); near(1.35, X + 4); yield 0.24; sfx('clash_s', 1.3, 0.6); k.cut(V, 'hh_upx', 0.08); yield 0.03; k.cut(P, 'uppercut', 0.08); air(P, wood(P.x) - 34, 0.1, k.eOut); k.go(P, X + 20, 0.1); for (var i = 0; i < 3; i++) { yield 0.032; k.spark(X + 6, P.y - 34 - i * 8, 5, -PI / 2, 1.4, 190, 23, 21); }      // up, with you behind it
    cutP(1); snap(X, bar('p') - 20); hit(c); k.play(P, 'flung'); P.flip = false; q.on = true; q.x = X - 8; q.y = -60; loose(1); sfx('whoosh_s', 1.1); k.line(X - 14, bar('p') - 10 - eyeY(), X + 20, bar('p') - 32 - eyeY(), 3, 0.14, 23, 23); tilt('p', 10, 0.14); fly(P, X + 17, 18, 0.24); q.on = false;
    after(0.2, function () { q.on = true; k.play(V, 'hh_hang'); off(V, -4); V.trail = 0.3; V.flip = true; sfx('stg_rope', 0.9, 0.6); also(0.52, function (u) { var e = u * u * (3 - 2 * u); V.x = V.px = X - 24 + (S.mid + 33 - X + 24) * e; U.r = -4 - 34 * M.sin(u * PI) - 26 * M.sin(u * PI) * M.sin(u * PI); q.x = V.x - 4; q.y = U.r - HAND; q.x0 = X + (rx('r') - X) * e * 0.5; if (u >= 1) on(V, S.mid + 33); }); });      // you fall first; then the end of your rope takes him home over your head
    yield 0.25; on(P, X + 17); k.play(P, 'slam', 0.05, 1, 1); thud(P, 0.6); if (c.fatal) { yield 0.5; q.on = false; k.play(V, 'land', 0.2); return; } yield 0.14; k.play(P, 'slam', 0.24, 2, 4); yield 0.34; tilt('p', 0, 0.4, k.eIO); jolt('r', 8); sfx('land', 0.8);
    k.cut(V, 'hh_tie', 0.3); also(0.3, function (u) { q.x0 = X + (rx('r') - X) * (0.5 + 0.5 * u); q.x = V.x - 6; q.y = -60; q.sag = 12 * M.sin(u * PI); }); sfx('yank', 0.8, 0.6); stand(P, 0.3); yield 0.3; q.on = false; B().bind(S, 'r', 1); sfx('lock', 0.7); jolt('r', 6); k.spark(rx('r'), -76, 6, -PI / 2, 4, 120, 23, 21); home(P, 0.24); yield 0.26;
  });

  // You throw yourself at him. He is not there: he has dropped, both hooks are in the edge of YOUR plank, and he lets it have all his weight. You come down it to him, and he has his heels ready.
  add('G', 'trapdoor', 'h', function* (c) {
    var X = rx('p'), e = X + 31;
    near(1.2); k.play(P, 'tell_S', 0.2, 0, 3); k.play(V, 'guard', 0.2, 0, 1); yield 0.16; k.play(P, 'dash', 0.1); k.go(P, X + 16, 0.14, k.eIn); k.cut(P, 'strike', 0.2); yield 0.08; k.play(V, 'hh_heels', 0.2, 0, 0); fly(V, e + 10, 2, 0.13, HAND); jolt('r', 8); st.top = 'p'; sfx('whoosh_s', 0.7); yield 0.12; k.arc(P, 0, 28, 0); sfx('whoosh_f', 0.9);
    off(V, HAND); sfx('clang', 0.55); sfx('lock', 0.6); k.shake(3); k.spark(e, 0, 10, PI / 2, 2, 190, 23, 21); tilt('p', 22, 0.24, k.eIn); move('p', 12, 0.24, k.eIn, -10); creak(0.5, 1); near(1.05, X + 22); k.play(P, 'stagger', 0.3, 0, 2); k.go(P, X - 4, 0.12); also(0.46, function () { U.r = wood(e - 1) + HAND; }); yield 0.16;
    k.play(P, 'skid', 0.3); k.go(P, e - 12, 0.22, k.eIn); sfx('stone', 1.6, 0.5); k.cut(V, 'hh_heels', 0.2); near(1.4, e - 4); yield 0.21; st.top = 'r';
    hit(c); sfx('hunt_step', 0.8, 0.8); sfx('shove', 0.6); k.ring(P.x + 4, P.y - 22, 34, 1, 0.22, 23, 4); k.play(P, 'flung'); P.trail = 0.3; fly(P, X - 4, 26, 0.24, -20); tilt('p', -14, 0.18, k.eOut); k.hold(0.05); near(1, X + 22); yield 0.24; off(P, -20); k.play(P, 'slamwall', 0.06, 1, 1); cutP(1); snap(X, bar('p') - 20); jolt('p', 10); yield 0.07;      // your own back breaks the strand
    k.play(V, 'flip', 0.4, 0, 5); fly(V, S.mid + 33, 46, 0.42); sfx('leap', 0.8); level(0.36); tilt('p', 0, 0.36, k.eIO); if (c.fatal) { air(P, wood(P.x), 0.14, k.eIn); yield 0.15; on(P); thud(P, 0.4); yield 0.28; } else { k.play(P, 'hh_yhang'); air(P, bar('p') + YH, 0.08); sfx('lock', 1.3, 0.6); yield 0.09; also(0.34, function () { U.p = bar('p') + YH; }); yield 0.34; } on(V, S.mid + 33); k.play(V, 'land', 0.1); jolt('r', 8); sfx('land', 0.8); if (c.fatal) { yield 0.1; return; }
    yield 0.08; k.cut(V, 'hh_tie', 0.2); sfx('yank', 0.8, 0.6); k.play(P, 'land', 0.2); fly(P, S.mid - 33, 2, 0.16); yield 0.2; jolt('p', 5); sfx('land', 1, 0.6); B().bind(S, 'r', 1); sfx('lock', 0.7); jolt('r', 6); yield 0.24;
  });

  // ================================================================ F: his Feint beats your Guard. The planks change places
  // you fall until wood comes up under you, whichever plank that is
function* caught(v, max) { var t = 0, y; while (t < max) { yield 0.016; t += 0.016; v += 560 * 0.016; U.p = M.min(96, U.p + v * 0.016); P.fl++; y = B().top(S, 'p') + eyeY(); if (t > 0.1 && M.abs(B().at(S, 'p') - P.x) < 33 && U.p >= y - 1) break; } on(P); }

  // You wait behind your sword. Nobody comes. He stands between the ropes like an X, a hook on each spoke, and turns the wheel: your plank goes away, and another one comes.
  add('F', 'miller', 'h', function* (c) {
    var t = 0.7, X = rx('p');
    near(1.25); k.play(P, 'guard', 0.24, 0, 2); k.play(V, 'tell_F', 0.18, 0, 3); yield 0.18; k.play(V, 'leap', 0.1); jolt('r', 10); V.trail = 0.2; fly(V, S.mid, 34, 0.26, bar('r')); sfx('leap', 0.7); yield 0.26; off(V, bar('r')); k.play(V, 'hh_span'); st.top = 'r'; near(1, S.mid); sfx('clang', 0.45, 0.8); sfx('lock', 0.5); jolt('p', 5); jolt('r', 5); k.play(P, 'hh_ylook'); sfx('silence', 1, 0.4); yield 0.3;
    o.spin = 3; ratchet(9, 0.08, 0.5); k.shake(2); k.play(V, 'hh_mill'); air(V, -74, 0.2); tilt('p', -20, 0.34, k.eIO); move('p', -16, 0.36, k.eIO, 10); k.play(P, 'stagger', 0.24, 0, 2); creak(0.7, 0.8); yield 0.16; P.skid = 0.3; k.play(P, 'skid', 0.3); k.go(P, X - 27, 0.26, k.eIn); sfx('stone', 1.5, 0.5); yield 0.24; B().swap(S, t); off(P); k.play(P, 'undone', 0.5, 0, 1); k.go(P, X - 8, 0.4); air(P, U.p + 4, 0.1); yield 0.1; yield* caught(60, t - 0.05);      // it tips you off
    hit(c); k.play(P, 'slam', 0.05, 1, 1); thud(P, 1.2); k.ring(P.x, P.y, 52, 0.22, 0.3, 23, 4); yield M.max(0.1, 0.3); k.play(P, 'slam', 0.24, 2, 4); k.play(V, 'hh_x'); fly(V, S.mid + 33, 8, 0.34); sfx('whoosh_s', 0.7); yield 0.35;
    on(V, S.mid + 33); k.play(V, 'crouchland', 0.36, 1, 4); thud(V, 0.7); if (c.fatal) return; stand(P, 0.3); yield 0.36;
  });

  // He holds out a rope to you. You take it, one always takes a rope. The other end is round the wheel, and he steps off his plank with it.
  add('F', 'wrongend', '', function* (c) {
    var q = { m: 0, u: 0 };
    S.fx.front.push(function (g, ox, fy) { var a, b; if (!q.m) return; if (q.m === 1) { a = V.x - 30; b = V.y - 42; cord(g, ox, fy, a + (P.x + 13 - a) * q.u, b + (P.y - 26 - b) * q.u, S.mid - 22, -186 - eyeY(), 14 - 10 * q.u, 2); cord(g, ox, fy, V.x + 9, V.y - 34, S.mid + 24, -186 - eyeY(), 5, 2); return; } cord(g, ox, fy, P.x + 6, P.y - YH + 2, P.x + 6, -190 - eyeY(), 0, 2); cord(g, ox, fy, V.x - 4, V.y - HAND, V.x - 4, -190 - eyeY(), 0, 2); });
    near(1.3); k.play(P, 'guard', 0.2, 0, 2); k.cut(V, 'hh_give', 0.3); sfx('string', 0.6, 0.4); yield 0.3; q.m = 1; sfx('whoosh_f', 0.8, 0.6); also(0.2, function (u) { q.u = u; }); yield 0.2; k.play(P, 'catch', 0.2, 1, 2); sfx('lock', 1.2, 0.8); sfx('silence', 1, 0.4); near(1.4, S.mid); yield 0.36;      // you have it
    k.play(V, 'hh_hang'); near(1, S.mid); q.m = 2; fly(V, S.mid + 48, 8, 0.32, 96); jolt('r', 8); sfx('string', 0.5); sfx('wind_spend', 0.6, 0.8); yield 0.05; off(P, 0); P.trail = 0.3; k.play(P, 'hh_yhang'); air(P, -112, 0.28, k.eIn); yield 0.28;
    hit(c); st.top = 'p'; k.play(P, 'flung'); off(P, -112); sfx('big_bell', 1.5, 0.6); sfx('clang', 0.5); k.ring(P.x, -152, 34, 1, 0.25, 23, 4); k.spark(P.x, -152, 16, PI / 2, 3, 220, 23, 21); q.m = 0; o.spin = 3; B().swap(S, 0.7); ratchet(6, 0.09, 0.55); air(P, -122, 0.12); yield 0.13;      // the wheel is harder than your head; and it has begun to turn
    k.play(P, 'flung'); k.go(P, S.mid - 40, 0.4, k.eIO); k.play(V, 'hh_x'); fly(V, S.mid + 33, 40, 0.6); var v = -20, h = 0; while (h < 0.9) { yield 0.016; h += 0.016; v += 480 * 0.016; U.p += v * 0.016; P.fl++; if (h > 0.2 && M.abs(rx('p') - P.x) < 16 && U.p >= bar('p') + 13) break; }
    off(P, bar('p') + 13); k.play(P, 'hh_ybar'); jolt('p', 12); k.shake(4); k.kick(0, 6); sfx('clank', 0.6); sfx('shove', 0.8, 0.8); sfx('stg_rope', 0.6, 0.8); also(0.9, function () { if (!ride.p && P.clip === 'hh_ybar') U.p = bar('p') + 13; });      // over the iron of the other plank, like washing
    yield 0.2; if (!ride.r) yield 0.1; on(V, S.mid + 33); k.play(V, 'land', 0.2); jolt('r', 7); sfx('land', 0.9); yield 0.2; k.play(P, 'crouchland', 0.24, 1, 4); fly(P, S.mid - 33, 0, 0.18); yield 0.19; jolt('p', 6); sfx('land', 1, 0.7); if (c.fatal) return; yield 0.2;
  });

  // He comes over to your plank, quite slowly, and you give way behind your sword: one step, two, over the gap, on to his. That is all he wanted. The planks pass each other, and he gets out between two floors.
  add('F', 'between', 'h', function* (c) {
    var X = rx('p'), Y = rx('r'), t = 1.05, rp = 0, rv = 0, u;
    near(1.25); k.play(P, 'guard', 0.2, 0, 2); k.play(V, 'leap', 0.12); jolt('r', 8); sfx('leap', 0.8, 0.7); yield 0.06; k.play(V, 'flip', 0.34, 0, 5); fly(V, X - 24, 76, 0.36); st.top = 'r'; yield 0.3; P.flip = true; k.play(P, 'guard', 0.2, 0, 2); yield 0.07; on(V, X - 24); V.flip = false; k.play(V, 'hh_loom'); jolt('p', 7); sfx('land', 0.8, 0.7); near(1.3, X + 8);
    k.go(P, X + 23, 0.34, k.eIO); yield 0.2; sfx('step', 0.6); k.go(V, X - 8, 0.4, k.eIO); yield 0.22; sfx('step', 0.55); k.play(P, 'flip', 0.32, 0, 5); fly(P, Y - 12, 18, 0.34); P.flip = true; near(1.05, S.mid); sfx('step', 1.2, 0.6); yield 0.35; on(P, Y - 12); P.flip = true; k.play(P, 'land', 0.12); k.go(P, Y + 2, 0.2, k.eOut); jolt('r', 6); k.go(V, X, 0.2, k.eIO); yield 0.1; k.play(P, 'guard', 0.2, 0, 2); sfx('silence', 1, 0.4); yield 0.24;      // now you stand where he stood
    near(1, S.mid); k.play(V, 'hh_hang'); sfx('lock', 0.5); B().swap(S, t); o.spin = 3; ratchet(11, 0.09, 0.5); off(P, wood(P.x)); off(V, wood(V.x)); rp = 1; rv = 1; k.play(P, 'crouchland', 0.3, 1, 3);
    acts.push(function () { if (rp) { P.x = P.px = B().at(S, 'p') + 2; P.fl++; U.p = B().top(S, 'p') + eyeY(); } if (rv) { V.x = V.px = B().at(S, 'r') - 2; V.fl++; U.r = B().top(S, 'r') + eyeY(); } return !!(rp || rv); });
    yield 0.4; k.play(P, 'hh_ylook'); yield 0.1; rv = 0; V.flip = false; k.play(V, 'hh_stomp', 0.3, 0, 0); air(V, 0, 0.26, k.eIn); V.trail = 0.3; k.go(V, S.mid - 4, 0.24, k.eOut); sfx('whoosh_s', 0.6); u = 0; while (u < 0.3 && U.r < U.p - 34) { yield 0.016; u += 0.016; }      // he steps off, over your head
    k.play(V, 'hh_stomp', 0.3, 1, 1); off(V, U.p - 26); hit(c); k.play(P, 'slam', 0.05, 1, 1); k.shake(6); k.kick(0, 8); sfx('door_burst', 0.9, 0.7); sfx('stg_board', 0.5); sfx('hunt_step', 0.6, 0.8); k.ring(P.x, P.y, 50, 0.22, 0.3, 23, 4); jolt('p', 14); yield 0.05; k.play(V, 'hh_x'); V.flip = true; fly(V, S.mid + 33, 44, 0.5); k.play(P, 'slam', 0.3, 2, 4); sfx('leap', 0.8, 0.7);
    yield 0.42; rp = 0; on(P); yield 0.1; on(V, S.mid + 33); k.play(V, 'crouchland', 0.3, 1, 4); jolt('r', 9); sfx('land', 0.8); if (c.fatal) return; P.flip = false; stand(P, 0.3); home(P, 0.3); yield 0.3; k.play(V, 'stand'); yield 0.1;
  });

  // ================================================================ coming in, and going down
  function scene(s, fn) {
    return (function* () {
      lend(s); var tick = st.tick, each = st.each, b0 = st.behind, f0 = st.front, q = { back: [], front: [] }; begin(); rush = 0; P.drift = V.drift = 0;
      function gone() { return R.Scenes.nfight && R.Scenes.nfight.stage !== s; }
      st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; P.drift = V.drift = 0; R.Grit.rush.k = 0; }; st.each = function (dt) { if (each) each(dt); run(dt); };
      st.behind = function (g, ox, fy, h) { if (b0) b0(g, ox, fy, h); if (gone()) return; riders(); for (var i = 0; i < q.back.length; i++) q.back[i](g, ox, fy, h); }; st.behind.hoist = true;
      st.front = function (g, ox, fy, h) { if (gone()) { st.front = f0 || null; return; } for (var i = 0; i < q.front.length; i++) q.front[i](g, ox, fy, h); if (f0) f0(g, ox, fy, h); };
      yield* fn(q, function () { st.tick = tick; st.each = each || null; st.behind = b0 || null; st.front = f0 || null; end(); P.hidden = V.hidden = P.free = V.free = false; cam.hold = null; cam.zf = 0; cam.fast = 6; });
    })();
  }
  // the shadow of a spoke that goes over the whole picture: black, torn on both sides, leaning. u 0..1 its way, w how wide
  function wedge(g, u, w, h) {
    var y, x, n = R.Grit.beat() % 3, a, b; if (u <= 0 || u >= 1) return;
    for (y = 0; y < h; y += 2) { x = -w - 60 + (240 + w + 60) * u + (h - y) * 0.16; a = R.Grit.h(y >> 2, n, 61) * 9; b = R.Grit.h(y >> 2, n, 62) * 9; fill(g, INK, x - a, y, w + a + b, 2); if (R.Grit.h(y >> 1, n, 63) > 0.5) { fill(g, INK, x - a - 14, y, 9, 1); fill(g, INK, x + w + b + 5, y, 9, 1); } }
  }

  // The light goes round. Every time it has passed he is somewhere else. And you have to step on the plank.
  function* enter(s) {
    yield* scene(s, function* (q, done) {
      var w = { u: 0, w: 84 }, i, X = rx('p'), Y = rx('r');
      q.front.push(function (g) { wedge(g, w.u, w.w, 420); });
      function pass(sec, f) { var hit = false; w.u = 0.001; sfx('whoosh_s', 0.4, 0.5); sfx('wheel_arm', 0.5, 0.35); also(sec, function (u) { w.u = u; if (!hit && u > 0.46) { hit = true; f(); } }); }
      try {
        P.free = V.free = true; V.hidden = true; off(V, 0); off(P, -20); P.x = P.px = S.mid - 120; P.flip = false; P.hidden = true; jump(1, S.mid); o.spin = 1.6; sfx('stg_board', 0.5, 0.4); sfx('gust', 0.4, 0.4); yield 0.35;
        pass(0.5, function () { V.hidden = false; V.flip = true; off(V, bar('r') - 4); V.x = V.px = Y - 2; k.play(V, 'hh_perch'); }); yield 0.95;                                   // up in the ropes, folded
        pass(0.46, function () { V.hidden = true; }); yield 0.36; o.spin = 1.4;
        P.hidden = false; k.play(P, 'leap', 0.1); fly(P, X - 6, 26, 0.36, 0); sfx('leap', 1, 0.6); yield 0.37; on(P, X - 6); P.flip = false; k.play(P, 'land', 0.22); jolt('p', 14); creak(0.6, 1); move('p', 8, 0.24, k.eOut); sfx('stg_board', 0.7, 0.9); k.go(P, X + 12, 0.4, k.eIO); near(1.3, X + 10); yield 0.5;      // it gives, a hand's breadth
        pass(0.5, function () { V.hidden = false; V.flip = false; off(V, wood(X - 28) + HAND); V.x = V.px = X - 12; k.play(V, 'hh_under'); st.top = 'p'; }); near(1.2, X + 10); yield 0.4; creak(0.8, 0.5); k.play(P, 'hh_ylook'); yield 0.6;      // you look up. He is under your feet
        k.play(P, 'turnaway', 0.3, 0, 1); pass(0.46, function () { off(V, wood(X - 14)); V.x = V.px = X - 14; k.play(V, 'hh_loom'); P.x = P.px = X + 17; P.flip = false; st.top = 'r'; k.play(P, 'guard', 0.3, 0, 2); }); near(1.35, X + 8); yield 0.36; sfx('silence', 1, 0.5); yield 0.7;      // at your back
        P.flip = true; k.cut(P, 'slash2', 0.14); pass(0.4, function () { V.hidden = true; }); yield 0.15; k.arc(P, 0, 28, 0); sfx('whoosh_f', 1.1, 0.7); yield 0.4;
        near(1.05, S.mid + 4); P.flip = false; k.play(P, 'guard', 0.24, 0, 1); V.hidden = false; V.flip = true; V.x = V.px = Y + 2; off(V, -210); k.play(V, 'hh_down'); st.top = 'r'; air(V, -26, 0.95, k.eOut); for (i = 0; i < 5; i++) { sfx('stg_rope', 0.9 + i * 0.05, 0.4); yield 0.2; }      // head first
        k.play(V, 'flip', 0.34, 1, 5); air(V, 0, 0.3, k.eIn); sfx('whoosh_s', 0.7, 0.6); yield 0.31; on(V, S.mid + 33); k.play(V, 'crouchland', 0.36, 1, 4); jolt('r', 10); sfx('land', 0.7); level(0.4); yield 0.34;
        near(1.25, S.mid - 12); for (i = 0; i < 5; i++) { k.cut(V, 'hh_tap', i ? 0.1 : 0.2); if (!i) k.go(V, S.mid + 24, 0.2, k.eIO); yield i ? 0.1 : 0.2; sfx('glass_clink', 0.7 + i * 0.14, 0.8); sfx('stg_rope', 1 + i * 0.16, 0.5); k.spark(V.x - 44, V.y - 42, 5, PI, 2.6, 120, 23, 21); jolt('p', 3); B().state().d.p.sh = 0.45; sfx('string', 0.9 + i * 0.12, 0.5); yield 0.1; }      // five: he counts your strands, and they shake
        k.play(V, 'stand'); near(1.1, S.mid); yield 0.35;
      } finally { done(); k.halt(P); k.halt(V); P.x = P.px = S.mid - 33; V.x = V.px = S.mid + 33; P.y = V.y = 0; P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); o.dropPT = o.dropRT = o._p = o._r = 0; }
    });
  }

  // ---------------------------------------------------------------- how you lose
  // The wheel from below, at the end of the shaft: r how large it is. He hangs before it while he can be seen
  function far(g, h, r, man, t) {
    var x, y, i, j, a, cx = 90, cy = h * 0.27, n = R.Grit.beat() % 3, c, d, u, z; fill(g, INK, 0, 0, 180, h);
    if (r > 1) for (i = 0; i < 46; i++) {                                                 // the walls go by, up and away from you, towards the light
      a = R.Grit.h(i, 1, 71) * 2 * PI; u = 1 - (R.Grit.h(i, 2, 71) + t * (0.7 + 0.5 * R.Grit.h(i, 3, 71))) % 1; z = u * u; c = M.cos(a); d = M.sin(a); j = r + z * 260; x = cx + c * j; y = cy + d * j * 1.25; u = 2 + z * 34; if (z < 0.02) continue; for (j = 0; j < u; j += 1) fill(g, MT[z > 0.4 ? 1 : i % 3 ? 2 : 3], x + c * j, y + d * j * 1.25, z > 0.3 ? 2 : 1, 1);
    }
    if (r > 1) for (i = 0; i < 8; i++) {                                          // what is left of its light goes round on the walls, in dry strokes
      a = i * PI / 4 + t * 0.5 + PI / 8; for (j = 0; j < 70; j++) { z = R.Grit.h(j, i, 74 + n); u = r * 1.15 + z * z * 250; c = a + (R.Grit.h(j, i, 78) - 0.5) * 0.3; if (z > 0.25 + r / 50) continue; x = cx + M.cos(c) * u; y = cy + M.sin(c) * u * 1.25; for (d = 0; d < 3 + z * 12; d++) fill(g, MT[z < 0.3 ? 2 : 1], x - d * 0.55, y + d, 2, 1); }
    }
    for (y = -M.ceil(r * 1.1); y <= r * 1.1; y++) for (x = -M.ceil(r * 1.1); x <= r * 1.1; x++) {
      d = M.sqrt(x * x + y * y) / r; a = (M.atan2(y, x) + t * 0.5) / PI * 4 + 80; z = r > 12 ? (R.Grit.kit.st(x + y * 0.7 + n * 23 | 0, y - x * 0.4 | 0) - 0.5) * 0.16 : 0; u = R.Grit.h(a * 5 | 0, 4, 75); if (d + z > (a * 5 % 1 > 0.5 ? 1 : 0.93) - u * 0.05) continue;
      if (r > 4 && (d + z > 0.8 || d + z < 0.2 || M.abs(a % 1 - 0.5) < (0.1 + z * 0.3) / M.max(0.25, d))) continue; c = R.Grit.kit.st(x * 2 + n * 31 | 0, y * 2 | 0); fill(g, MT[r < 6 ? 6 : c > 0.66 ? 6 : c > 0.4 ? 5 : c > 0.22 ? 4 : 2], cx + x, cy + y, 1, 1);
    }
    if (man > 0) { u = man; for (j = 0; j < 4; j++) { a = [0.7, 2.4, 3.9, 5.5][j]; for (i = 0; i < 11 * u; i++) fill(g, INK, cx + M.cos(a) * i, cy + 4 * u + M.sin(a) * i * 1.2, M.max(1, 2.4 * u), M.max(1, 2 * u)); } fill(g, BONE[5], cx - u, cy - 3 * u, M.max(1, 3 * u), M.max(1, 4 * u)); if (u > 0.3) fill(g, RED[3], cx - 2 * u, cy + 1.5 * u, 5 * u, M.max(1, 1.6 * u)); }
  }
  function ropeLost() { var F0 = R.Scenes.nfight && R.Scenes.nfight.F; return o.goneP || F0 && F0.over && F0.over.by === 'rope'; }

  // The last strand. He jumps after you: beside you, on his rope, he looks, he is quite calm. His rope has an end. Yours has not.
  function* lost(s) {
    yield* scene(s, function* (q, done) {
      var y0 = 0, e, i, u, w = { on: 0, r: 60, man: 1 }, cr = 0;
      if (R.Art.hit7) R.Art.hit7.clear(); P.free = V.free = true; P.hidden = V.hidden = false; k.halt(P); k.halt(V); st.top = 'r'; o.quiet = 0;
      q.front.push(function (g, ox, fy) { if (cr) cord(g, ox, fy, V.x + 4, V.y - HAND, S.mid + 37 + (V.x - S.mid - 37) * 0.4, -330, 0, 3); });
      q.back.push(function (g, ox, fy, h) { if (w.on) far(g, h, w.r, w.man, T); });
      if (R.Scenes.nfight) { R.Scenes.nfight.hud = false; R.Scenes.nfight.line = null; }
      if (V.x < S.mid + 10 || M.abs(V.y - deckY(V.x)) > 6) { back(0.4); yield 0.42; }
      on(P, M.max(S.mid - 62, M.min(S.mid - 12, P.x))); on(V, M.max(S.mid + 12, M.min(S.mid + 62, V.x))); level(0.4); eye(0, 0.4); tilt('p', 0, 0.4);
      if (!ropeLost()) { yield* lowered(q); done(); hush(); return; }
      if (!o.goneP) {                                                          // thread by thread
        home(P, 0.4); k.play(V, 'stand'); near(1.15, S.mid - 2); k.play(P, 'stagger', 0.3, 2, 3); yield 0.4; k.play(P, 'hh_ylook'); sfx('silence', 1, 1); near(1.12, S.mid - 4); for (i = 0; i < 5; i++) { sfx('string', 1.1 + i * 0.2, 0.7); sfx('stg_rope', 0.9 + i * 0.16, 0.6); k.spark(rx('p') + (i & 1 ? 2 : -2), bar('p') - 22 - eyeY(), 4, -PI / 2, 5, 90, 23, 21); jolt('p', 2 + i); yield 0.3 - i * 0.035; }
        yield 0.2;
        B().fall(S, 'p');
      }
      near(1, S.mid - 6); cam.fast = 5; o.follow = 'p'; k.play(P, 'undone', 0.6, 0, 1); off(P); also(3, function (u) { var y = B().top(S, 'p') + eyeY() - 16 * M.min(1, u * 6); if (y > U.p) U.p = y; P.fl++; if (cr === 1) { V.fl++; e = M.min(1, (T - y0) * 1.5); e = e * e; U.r = M.max(U.r, (U.p + 6) * e + U.r * (1 - e)); } }); yield 0.2;
      k.play(P, 'undone'); k.play(V, 'leap', 0.12); sfx('leap', 0.7); cr = 1; off(V); y0 = T; k.play(V, 'hh_calm'); sfx('wind_spend', 0.5, 0.8); k.go(V, S.mid + 14, 0.8, k.eIO); k.go(P, S.mid - 26, 0.8, k.eIO); yield 0.5;
      sfx('gust', 0.5, 0.8); near(1.35, S.mid - 6); yield 0.5; sfx('gust', 0.7, 0.6); k.play(P, 'hh_yreach'); yield 0.75;                                       // side by side. You hold a hand out
      sfx('stg_rope', 1.6, 1); sfx('yank', 0.5, 1); sfx('lock', 0.5); k.shake(4); cr = 2; u = U.r; also(0.4, function () { V.fl++; U.r = u + 40; }); k.play(V, 'hh_hang'); near(1, S.mid); yield 0.34;      // the end of his rope: he stops
      w.on = 1; o.quiet = 1; V.hidden = true; cr = 0; acts.length = 0; o.follow = null; o.eye = o.eyeT = 0; off(P, 24); P.x = P.px = S.mid - 4; P.flip = false; k.play(P, 'undone'); jump(1, S.mid); sfx('hunt_silence', 1, 0.8);
      for (i = 0; i <= 60; i++) { u = i / 60; w.r = 62 / (1 + u * 3.2 + u * u * 9); w.man = w.r / 46; U.p = 24 + 34 * u; if (i % 12 === 0) sfx('string', 0.5 - u * 0.2, 0.5 * (1 - u)); if (i === 34) k.play(P, 'float'); yield 0.036; }                     // the wheel gets small
      P.hidden = true; w.man = 0; for (i = 5; i >= 0; i--) { w.r = i ? i * 0.7 : -1; yield 0.07; } yield 0.5; sfx('bell_far', 0.35, 0.3); yield 0.5;                                       // nothing
      w.on = 0; B().home(S); begin(); set('r', 70); o.goneP = 1; eye(0, 0.01); on(V, S.mid + 33); V.hidden = false; V.flip = true; k.play(V, 'hh_edge'); near(1.1, S.mid + 10); o.quiet = 0; move('r', -34, 2.6, k.eIO, false); o.spin = 1.2; ratchet(12, 0.2, 0.5); o.glare = 0.5; yield 2.7; off(P, 900);      // and up there it goes on
      done(); hush();
    });
  }
  function hush() { o.off = 'both'; o.ride = false; P.free = V.free = true; cam.hold = S.mid; cam.zf = 1; }

  // By your health: you hang over the rail, and your rope is still good. So he takes the wheel in both hands and lets you down, as one lets down something that must not break.
  // You go down with your plank; he turns the wheel, and is small, and smaller. Then there is a floor after all.
  function* lowered(q) {
    var i, D = 430, w = { on: 0 };
    q.back.push(function (g, ox, fy) { if (w.on) small(g, S.mid - ox, fy); });
    home(P, 0.24); k.play(P, 'stagger', 0.3, 1, 4); near(1.25, S.mid - 12); yield 0.3; k.play(P, 'hh_yrail'); P.flip = false; k.go(P, rx('p') + 14, 0.24, k.eIO); sfx('clank', 0.5, 0.6); sfx('stg_board', 0.5, 0.6); jolt('p', 5); yield 0.5;
    k.play(V, 'hh_give', 0.3, 0, 1); k.go(V, S.mid + 19, 0.26, k.eIO); yield 0.34; sfx('stg_rope', 1.3, 0.5); B().state().d.p.sh = 0.4; yield 0.4;                                            // he feels your rope with one hook: it will do
    near(1, S.mid - 6); k.play(V, 'leap', 0.12); fly(V, S.mid, 20, 0.3, bar('r') - 6); sfx('leap', 0.7, 0.6); yield 0.31; off(V, bar('r') - 6); k.play(V, 'hh_mill'); V.haste = 0.6; o.spin = 0.7; sfx('wheel_arm', 0.5, 0.7); st.top = 'r';
    o.ground = D + 12; o.pull = 1; move('p', D, 3.9, k.eIO, false); eye(D - 26, 3.9, k.eIO); near(1.1, S.mid - 20);
    for (i = 0; i < 13; i++) { sfx('tick', 0.5 + (i & 1) * 0.06, 0.6 - i * 0.035); sfx('clank', 0.7, 0.14); if (!w.on && eyeY() > 62) { w.on = 1; V.hidden = true; } if (i % 4 === 1) creak(0.5, 0.35); if (i === 5) sfx('gust', 0.5, 0.5); yield 0.3; }
    P.y = deckY(P.x); jolt('p', 8); k.shake(2); k.puff(P.x - 22, -60, true, P.y + 10); k.puff(P.x + 16, 60, true, P.y + 10); sfx('stg_board', 0.4, 0.8); sfx('stone', 0.5, 0.5); o.spin = 0.1; yield 0.4; creak(0.4, 0.3); yield 1;      // it has touched
  }
  // him, seen from far below, at the wheel: four limbs, a mask, a red thread
  function small(g, x, fy) {
    var e = eyeY(), z = 1 / (1 + M.max(0, e - 50) / 330), u = 2.1 * z * z, y = fy - 182 - 60 * (1 - M.exp(-e / 60)) + (1 - z) * 112 + 96 * z, pass, j, i, a, c; if (y < -40) return;
    for (pass = 0; pass < 2; pass++) { c = pass ? INK : BONE[5]; for (j = 0; j < 4; j++) { a = [0.9, 2.2, 3.9, 5.5][j] + M.sin(T * 5 + j * 1.7) * 0.25; for (i = 0; i < 11 * u; i += 0.7) fill(g, c, x + M.cos(a) * i - (pass ? 0 : 1), y + 5 * u * (j < 2 ? 1 : 0) + M.sin(a) * i * 1.2 - (pass ? 0 : 1), M.max(1, 2.2 * u) + (pass ? 0 : 2), M.max(1, 2 * u) + (pass ? 0 : 2)); } fill(g, c, x - 1.6 * u, y - u, M.max(1, 4 * u), M.max(1, 7 * u)); }
    fill(g, BONE[5], x - u, y - 5 * u, M.max(1, 3 * u), M.max(1, 4.4 * u)); fill(g, RED[3], x - 2 * u, y - 0.6 * u, M.max(2, 5 * u), M.max(1, 1.5 * u)); fill(g, RED[3], x + 2 * u, y, M.max(1, 6 * u), M.max(1, 1.4 * u));
  }
  F.on(ID, { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
