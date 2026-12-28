// SHOW ME MY RIVAL - more movements for the bodies of the seventh fight.
// Every body plays them: R.Art.anim(id, name) as for the old 33, play / cut / pose as always. Written for 'player' (ash7, k4) and 'rival' (the others).
//
// HOW TO READ THE TABLE. All numbers are game units, from between the feet, x forward, y up. c = contact frame: cut(a, name, lead) lands it on time.
// D = distance between the two pairs of feet at that frame, both facing each other. A > B: A does it to B. "you" = player poses, "he" = rival poses.
// snap: a key is held for part of its frame and then thrown into the next, so do not add easing of your own: move the actor in the last third.
// The clips do not travel (their feet stay about x 0) unless it says so. "go" = the travel they were drawn for.
//
//  clip        n  c  what the frames are                                   where it touches, pairs, travel
//  sprint      6  -  contact, down, push; the same on the other leg (loop) go 250..500 units/s forward. One stride pair = 0.32 s
//  wallrun     6  -  the sprint stood on end, along the wall (loop)        UP a wall in front: soles at x 8..11 (you), 16..21 (he). lift() up 200..300/s, no x
//  climb       4  -  reach, hold, haul, stretched (loop, 0.27 s)           UP a string at x 8 (you), 10 (he). lift() up 150..220/s, no x
//  ropecut     4  2  drawn back, over, CUT, through                        one hand and both feet stay on that string. D 40 you > he, 48 he > you
//  spincut     5  3  load, back to you, belly down, CUT, tuck              airborne (body 10..30 up): tip at 45,15 you / 66,28 he. D 32 you > he, 44 he > you
//  kickoff     5  3  feet land, coil, coil HELD, PUSH, stretch             soles on a wall BEHIND at x -16 (you), -26 (he). go forward 400+ from frame 3
//  aerial      5  3  rise, bow, bow HELD, CUT, follow through              cut at y -12..-16: tip 37,1 you / 53,5 he. D 32 you > he, 42 he > you. End with land or crouchland
//  deflect     5  0  BLOCK, driven down, slide, slide, gather              your blade stands up, for a cut from above (his strike, D 42); his hangs down, for one from below (your strike, D 42).
//                                                                          go BACK 30..40 in 0.4 s. The far hand draws on the floor at x -15 (you), -23 (he): spark there
//  pommel      4  2  load, coil, HILT, recoil                              knob at 30,29 you (his ribs, D 36) / 33,25 he (your face, D 38)
//  kick        5  2  stance, chamber, KICK, chamber, step                  sole at 26,20 you (his belly, D 34) / 41,23 he (your chest, D 44)
//  slide       5  2  drop, lean, UNDER, sit up, crouch                     highest point at frame 2: 20 you / 32 he. go forward 230+ from frame 1. Pass anything above that
//  catch       5  1  load, GRAB, haul up, hold <-> hold (loop from 3)      hand: grab 25,28 you / 41,28 he; hold 21,32 you / 27,51 he
//  caught      5  1  as he was, SEIZED, up, hang <-> kick (loop from 3)    throat: seized 0,27 you / -2,38 he; held 0,32 both
//                    he > you: D 43 at the grab, then in 0.16 s D 30 and lift(you, -17).   you > he: D 30, hold D 27, no lift (he is dragged to his knee).   k4 > you: D 24, no lift
//                    k3 grabs with the great arm: D 46, hold D 33, lift -17.   The one who holds is drawn on top (st.top)
//  hurl        5  3  wind, away, round, LET GO, fall after it              takes over from the hold. The hand is behind (x -21 you, -31 he) at frame 1, ahead at frame 3 (25,23 / 38,40): there the other starts flung
//  flung       6  -  one turn backwards (loop, 0.33 s)                     turns about y 20 you / 31 he. hop() it BACK, 40..100 units. Then slam, slamwall, crouchland, tumble
//  slam        5  1  falling, FLOOR, bounce, drop, still                   flat on his back, head at x -13 you / -20 he. a.y must be 0 at frame 1. Holds the last frame
//  slamwall    5  1  flying, WALL, peel, knees, slumped                    his back is on a wall at x -11 (you), -14 (he)
//  crouchland  5  1  falling, FLOOR on one hand, deepest, HELD, eyes up    hand on the floor at 11 (you), 16 (he): ring there. The eyes come up in the last 0.35 s
//  flip        6  -  crouch, spring, over, over, open, land                a back flip: hop() it BACK 40..70, 16..30 high, over the whole 0.43 s
//  iaidraw     5  3  hand on hilt, coil HELD, one frame, CUT held 1.1 s    rising cut, tip 50,8 -> 44,38 you / 73,15 -> 65,60 he. D 34 you > he, 44 he > you, or go right through: +70..90 in the 0.05 s before c
//  flurry      8  0  down, up, thrust, over, DEEP, back, across, high      loop, 66 ms each. Hits on 0 1 2 4 6 7 (3 and 5 load). tip 42 / 56 out, thrust 52 / 74. D 40..44: blades cross. Start the other half a loop on (a.t = 264)
//
// Made for a stop of the world (hold = the frames that loop, 1.3 to 1.5 s each, a breath apart; cloth and storm run at a seventh by themselves). "he +x, +y" = where he stands from you.
//  bentback    5  1  as he was, BENT, hold 2 3 4                           throat at -8,22 you / -15,33 he. k2's sword hangs 11 below his feet: he must be at an edge
//  bladeat     5  1  load, LAID ON, hold 2 3 4                             you > he: he +25, facing you. he > you: he +41, facing you
//  airlock     5  1  apart, LOCKED, hold 2 3 4                             both in the air, a ring: he hangs head down. BOTH FLIPS THE SAME. he +50, +5 (k4 +39, +17). Lift both 20 or more
//  wallclash   8  1  wind, CROSSED, then the run with the blades crossed   up a wall ahead, both flips the same: he -6, +49 above you (loop 2..7, 0.29 s; k4 -12, +57). Same lift() for both, up 200..300/s
//  ride        5  1  drop, KNEEL, hold 2 3 4 (0.4 s each)                  on undone, flips opposite: you -4, +40 above him. he > you: he 0, +24 above you
//  undone      4  -  tipping over, hold 1 2 3 (0.4 s each)                 falling on his back, head first and to his rear. The cloth goes up even if the actor stands and the picture moves
//  sink        7  1  falling, FLOOR, deepest, down 0.9 s, stir, hold 5 6   a.y must be 0 at frame 1. The head comes up from 1.2 to 1.85 s; stop it before that with play(a, 'sink', sec, 0, 3)
//  getup7      7  -  kneeling, lean, half up, back down, up, draw, idle    2.7 s, from sink. Its last frame is idle
//  swept 2, twisted 3, sway 4, low 2, sinking 3      a guard cut from in front, from behind; two misses (0 1 and 2 3); a lock that goes down. See their comments
//
// Between the blows (nobody fights in these). in: 2 in a pose = the sword is in its scabbard. Calm clips are drawn upright: use them instead of idle, bow and kneel whenever he only stands, listens or walks.
//  stand       4  -  upright, sword low, the weight on one leg (loop)
//  walk        6  -  heel, over it, push; the other leg (loop, 0.7 s)      go AT EXACTLY 40 units/s (you, k4), 50 (he): k.play(a, 'walk'); k.go(a, x, Math.abs(x - a.x) / 40), no easing, or the feet slide.
//                                                                          Slower or faster: a.rate and the speed by the same factor. End with 'stand'. A step is 14 / 17.5 units
//  stalk       6  -  the same, knees bent, blade ready (loop, 1.0 s)       22 units/s (you), 28 (he)
//  turnaway    5  -  turns on the spot, stands with his back to us, hold 3 4
//  lookhands7  5  -  empty hands come up, hold 2 3 4: one hand, then the other ('lookhands' is the ninth body's own). The sword is in the scabbard: sheathe7 before it
//  sheathe7    5  -  blade up, laid to the mouth, in, home, hand away 1.5 s. draw7: the other way, 1.2 s, ends in stand. Between them only clips with in: 2 (lookhands7, backwall)
//  backwall    7  -  towards us, back and palms flat on a wall behind him, one look aside in 5 s, hold 2..6. The house must be behind him in the picture, not beside him
//  Pairs, face to face, started on the same tick, feet still. The one who does it is drawn on top (st.top).      you > he      he > you      you > k4      k4 > you
//  pushaside / pushed         5  1  a hand under the sword arm and up (you), on it and down (he)                    D 42          D 40          D 34          D 36
//  graspwrist / wristheld     5  1  the blow stopped at the wrist, hold 2 3 4; he lifts you on to your toes         D 32          D 32          D 28          D 26
//  offhand / takehand         6  2  he sits, sees a hand (1: hold it as long as you like), HANDS, up 0.7 s, stand   D 38          D 36          D 33          D 33
//  hold / held7               7  1  under his back, 0.5 s of his weight, down 1.2 s, hold 5 6                       D 21          D 21          D 18          D 18
//  float       4  -  no weight: limbs drift apart, the cloth opens (loop)  move him slowly, with lift(); turn the picture or st.flipY as you like
//  onstring    4  -  hand and foot on a rope 6 units before him (loop)     lift() up 16 units/s, no x: hand and foot stay on the rope, the foot and then the hand takes a new hold
//  k2 has his own sprint, wallrun and kick: he swims, and the rags are the whip. kick: once round himself, tip of the rags at 41,22 on frame 2, D 43
//  The end of the merciful way (drawn in body7_9.js, ash7 and k9 only): yield* R.Meet9(k, st, 'he' | 'you') plays all of it, see scenes/_meet9.js
//  doubt9 4, come9 4                      his own hand starts and stops 1.0 s; the way to the other (a.way9)
//  given9 / taken9     11  1  HANDS at 0.18 s, held 0.4 s, pull, overshoot, hold 9 10      he > you, D 40, you go 13 to him
//  raise9 / raised9    13  3  HANDS at 0.96 s, held, pull, you nearly fall, hold 11 12     you > he, D 37, he goes 9 to you
//
// Stage stand-ins for a sprite body: see ALT in _stage7.js. R.Rig7.clip (rig7.js) makes a clip; the k3 / k5 lines at the end fit two odd bodies to these poses.
(function (R) {
  'use strict';
  var G = R.Rig7, V = G.POSE.rival, P = G.POSE.player, clip = G.clip, M = Math, RAD = M.PI / 180;
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  // the same pose turned about cx, cy (pose units), counter clockwise. The two scales of a skeleton differ, and an ankle sits above its foot
  function turned(p, deg, sk, cx, cy, up_) {
    var c = M.cos(deg * RAD), s = M.sin(deg * RAD), r = mix(p, {}), k, x, y, up, q = 'hnaofg';
    for (k = 0; k < 6; k++) if (p[q[k]]) { up = k > 3 ? 2 : 0; x = (p[q[k]][0] - cx) * sk[0]; y = (p[q[k]][1] - cy) * sk[1] + up; r[q[k]] = [cx + (x * c - y * s) / sk[0], cy + (x * s + y * c - up) / sk[1] + (up_ || 0)]; }
    r.s = (p.s || 0) + deg; r.r = (p.r || 0) + deg; return r;
  }
  var PS = [1.32, 1.42], VS = [1.45, 1.66]; G.turned = turned;

  // ---------------------------------------------------------------- sprint
  clip('sprint', [55, 45, 55, 55, 45, 55], { loop: true, fast: 0.05, go: [420, 0], wind: -600 });
  P.sprint = [
    { h: [-1, 8.8], n: [5.4, 15.8], b: -0.5, f: [8.8, 0.3], g: [-10, 8.6], a: [-8, 9.4], s: 197, o: [13, 13.6], of: 1, r: -2, y: -16, t: 10},
    { h: [0, 7.5], n: [6.4, 14.3], b: -0.9, f: [1, 0], g: [-6.4, 6.4], a: [-7, 8.4], s: 193, o: [8, 9.4], of: 1, r: 2},
    { h: [1.2, 9.8], n: [7.8, 16.6], b: 0.5, f: [-11, 1.4], g: [8.6, 7.4], a: [-7.4, 11.4], s: 201, o: [-2, 12], r: -2, y: 14, t: -8},
    { h: [-1, 8.8], n: [5.4, 15.8], b: -0.5, g: [8.8, 0.3], f: [-10, 8.6], a: [-7, 10], s: 198, o: [-6, 12], r: -2, y: 18, t: -12},
    { h: [0, 7.5], n: [6.4, 14.3], b: -0.9, g: [1, 0], f: [-6.4, 6.4], a: [-7, 8.6], s: 194, o: [6, 8.4], of: 1, r: 2},
    { h: [1.2, 9.8], n: [7.8, 16.6], b: 0.5, g: [-11, 1.4], f: [8.6, 7.4], a: [-9, 10.8], s: 199, o: [14, 15], of: 1, r: -2, y: -18, t: 12}];
  V.sprint = [
    { h: [-2, 11.4], n: [9.6, 18.6], b: -0.8, f: [14, 0.4], g: [-15, 7], a: [-8, 14], s: 184, o: [16, 15], of: 1, fg: 1, r: 4 },
    { h: [0, 10.4], n: [11.6, 16.4], b: -1, f: [0, 0], g: [-4, 8], a: [-6, 11], s: 180, o: [9, 10], of: 1, fg: 1, r: 6 },
    { h: [2, 12.4], n: [13, 19], b: 0.2, f: [-15, 1], g: [13, 7.6], a: [-3, 12], s: 188, o: [-3, 16], fg: 1, r: 2 },
    { h: [-2, 11.4], n: [9.6, 18.6], b: -0.8, g: [14, 0.4], f: [-15, 7], a: [-5, 12], s: 182, o: [-4, 15], fg: 1, r: 4 },
    { h: [0, 10.4], n: [11.6, 16.4], b: -1, g: [0, 0], f: [-4, 8], a: [-6, 11], s: 179, o: [9, 10], of: 1, fg: 1, r: 6 },
    { h: [2, 12.4], n: [13, 19], b: 0.2, g: [-15, 1], f: [13, 7.6], a: [-9, 15], s: 187, o: [18, 17], of: 1, fg: 1, r: 2 }];

  // ---------------------------------------------------------------- wallrun: the sprint, stood on its end
  clip('wallrun', [50, 45, 50, 50, 45, 50], { loop: true, fast: 0.06, go: [0, 230], rise: -0.6 });
  function upright(p, n, a, o) { return mix(p, { n: [p.h[0] + n[0], p.h[1] + n[1]], b: 0.6, a: [p.h[0] + a[0], p.h[1] + a[1]], s: 205, o: p.of ? [p.h[0] + o[0], p.h[1] + o[1]] : [p.h[0] - o[0] * 0.7, p.h[1] + o[1] * 0.4], r: -16 }); }
  P.wallrun = P.sprint.map(function (p) { return turned(mix(upright(p, [7.8, 4.6], [-7, 1], [10, 6]), { s: 197, r: -4, y: p.y || 0, t: p.t || 0 }), 90, PS, 0, 9, 4); });
  V.wallrun = V.sprint.map(function (p) { return turned(upright(p, [4, 10.6], [-9, 3], [12, 8]), 90, VS, 0, 14, 5); });

  // ---------------------------------------------------------------- climb, ropecut: a string that hangs before him, x 8 (you) and 10 (he) from his feet. The free hand and the feet hold it, the sword waits
  clip('climb', [60, 70, 80, 60], { loop: true, fast: 0.04, go: [0, 190], quiet: true });
  P.climb = [
    { h: [-1.6, 11.6], n: [0, 20.4], b: 0.6, f: [6.6, 8.4], g: [4.6, 4.6], a: [-8, 14], s: 236, o: [6.4, 32], of: 1, fg: 1, r: 16, y: 10 },
    { h: [-2.4, 10.8], n: [-0.4, 19.6], b: 0.9, f: [6.6, 8.8], g: [4.8, 5], a: [-8.6, 13], s: 232, o: [6.4, 31.4], of: 1, fg: 1, r: 18, y: 6 },
    { h: [0.6, 10.4], n: [1.4, 19.4], b: 0.2, f: [6.4, 3.4], g: [4.6, 0.4], a: [-7, 11], s: 240, o: [6.6, 23], of: 1, fg: 1, r: 8, y: -12 },
    { h: [1, 10.8], n: [1.8, 19.8], b: 0, f: [6, 1], g: [4.4, -1.4], a: [-6.4, 11], s: 244, o: [6.6, 17], of: 1, fg: 1, r: 4, y: -16 }];
  V.climb = [
    { h: [-3, 18], n: [-1, 29], b: 0.8, f: [7.4, 11], g: [5, 6], a: [-11, 20], s: 238, o: [7, 44], of: 1, fg: 1, oe: 1, r: 14 },
    { h: [-4, 17], n: [-1.6, 28], b: 1.2, f: [7.4, 11.4], g: [5.2, 6.6], a: [-11.6, 19], s: 234, o: [7, 43], of: 1, fg: 1, oe: 1, r: 18 },
    { h: [-0.4, 15.6], n: [1.2, 27], b: 0.2, f: [7, 4], g: [5, 0.4], a: [-10, 16], s: 242, o: [7.2, 32], of: 1, fg: 1, oe: 1, r: 6 },
    { h: [0.2, 16], n: [1.8, 27.4], b: 0, f: [6.6, 1], g: [4.6, -2], a: [-9.4, 16], s: 246, o: [7.2, 25], of: 1, fg: 1, oe: 1, r: 2 }];
  clip('ropecut', [90, 45, 60, 160], { contact: 2, snap: [0.5, 0, 0, 0.4], fast: 0.05 });
  P.ropecut = [
    { h: [-3.4, 10], n: [-3.4, 18.8], b: 1.2, f: [6.6, 7.4], g: [4.8, 3.6], a: [-10, 25], s: 160, o: [6.4, 28], of: 1, fg: 1, r: 10 },
    { h: [-3, 9.8], n: [-2, 18.8], b: 1, f: [6.6, 7.4], g: [4.8, 3.6], a: [-4, 29], s: 118, o: [6.4, 28], of: 1, fg: 1, r: 4 },
    { h: [-1.4, 9.4], n: [3.4, 17.4], b: -0.4, f: [6.6, 7], g: [4.8, 3.2], a: [13, 17], s: -6, o: [6, 28], fg: 1, r: -8 },
    { h: [-1.6, 9.4], n: [3, 16.8], b: -0.8, f: [6.6, 7], g: [4.8, 3.2], a: [8, 8.6], s: -62, o: [6, 28], fg: 1, r: -12 }];
  V.ropecut = [
    { h: [-4.6, 16.4], n: [-4.4, 27.6], b: 1.6, f: [7.4, 10], g: [5.2, 5], a: [-13, 34], s: 158, o: [7, 38], of: 1, fg: 1, oe: 1, r: 10 },
    { h: [-4, 16], n: [-3, 27.4], b: 1.4, f: [7.4, 10], g: [5.2, 5], a: [-6, 40], s: 122, o: [7, 38], of: 1, fg: 1, oe: 1, r: 4 },
    { h: [-2, 15.4], n: [3.4, 25.4], b: -0.4, f: [7.4, 9.6], g: [5.2, 4.6], a: [13, 23], s: -14, o: [6.6, 38], fg: 1, oe: 1, r: -8 },
    { h: [-2.2, 15.4], n: [3, 24.6], b: -0.8, f: [7.4, 9.6], g: [5.2, 4.6], a: [9, 13], s: -58, o: [6.6, 38], fg: 1, oe: 1, r: -12 }];

  // ---------------------------------------------------------------- spincut: a corkscrew in the air
  clip('spincut', [80, 45, 45, 70, 110], { contact: 3, snap: [0.4, 0, 0, 0.5, 0], fast: 0.05, go: [60, -20] });
  P.spincut = [
    { h: [-2, 12], n: [3, 18.6], b: 1.6, f: [4, 6], g: [-8, 4], a: [-9, 16], s: 190, e: 1, o: [11, 19], of: 1, fg: 1, y: 60, t: -40, r: -4 },
    { h: [-3, 14], n: [5, 16], b: 1, f: [-10, 17], g: [-9, 9], a: [-5, 17], s: 170, l: 11, sb: 1, y: 170, t: -60, o: [8, 10], r: -20 },
    { h: [-3, 14.6], n: [5, 14], b: 0.6, f: [-12, 13], g: [-10, 19], a: [11, 10], s: -20, l: 12, y: 270, t: -30, o: [3, 21], oe: 1, r: -30 },
    { h: [-2, 14.6], n: [6, 14.6], b: -0.4, f: [-13, 18], g: [-6, 8], a: [17, 13], s: -8, y: 330, o: [-5, 18], oe: 1, fg: 1, r: -14 },
    { h: [-1, 13], n: [5.6, 14.6], b: -1.4, f: [-7, 6], g: [2, 4], a: [6, 5], s: -80, y: 372, o: [-3, 19], oe: 1, fg: 1, r: -14 }];
  V.spincut = [
    { h: [-3, 17], n: [3, 26], b: 2, f: [6, 8], g: [-12, 5], a: [-12, 23], s: 188, e: 1, o: [16, 27], of: 1, fg: 1, y: 60, t: -40, r: -4 },
    { h: [-5, 20], n: [6, 23], b: 1.4, f: [-16, 26], g: [-15, 14], a: [-6, 25], s: 168, l: 13, sb: 1, y: 170, t: -60, o: [10, 14], r: -20 },
    { h: [-5, 21], n: [7, 20], b: 0.8, f: [-19, 19], g: [-15, 29], a: [15, 14], s: -20, l: 14, y: 270, t: -30, o: [4, 31], oe: 1, r: -30 },
    { h: [-3, 21], n: [8, 21], b: -0.6, f: [-20, 26], g: [-9, 11], a: [22, 19], s: -7, y: 330, o: [-7, 27], oe: 1, fg: 1, r: -12 },
    { h: [-2, 18], n: [7, 21], b: -2, f: [-11, 8], g: [3, 5], a: [9, 8], s: -78, y: 372, o: [-5, 28], oe: 1, fg: 1, r: -12 }];

  // ---------------------------------------------------------------- kickoff: the wall is behind him, at the soles of his feet
  clip('kickoff', [60, 70, 130, 60, 110], { contact: 3, snap: [0, 0.3, 0.75, 0.4, 0], quiet: true, fast: 0.05, go: [170, -30] });
  P.kickoff = [
    { h: [-2, 14], n: [6, 14], b: 0.8, f: [-11.6, 10], g: [-11.6, 17], a: [2, 23], s: 110, e: 1, o: [12, 17], fg: 1, r: -6 },
    { h: [-6.6, 14.4], n: [1.4, 14.2], b: -2, f: [-12, 10], g: [-12, 16], a: [-5, 9], s: 196, o: [9, 10], of: 1, fg: 1, r: -2 },
    { h: [-8, 14], n: [-0.6, 11.6], b: -2.8, f: [-12, 9], g: [-12, 15.4], a: [-7, 5.6], s: 190, o: [6.6, 5.4], of: 1, fg: 1, r: 8 },
    { h: [1.4, 13.6], n: [11, 16.6], b: 0.6, f: [-9.6, 9.6], g: [-10, 12.6], a: [0, 13], s: 196, o: [21, 21], of: 1, fg: 1, r: -6 },
    { h: [3, 14], n: [12.4, 16], b: 0.4, f: [-7.6, 11], g: [3, 7], a: [1, 13], s: 188, o: [18, 20], of: 1, fg: 1, r: -4 }];
  V.kickoff = [
    { h: [-3, 21], n: [9, 21], b: 1, f: [-18, 15], g: [-18, 25], a: [3, 34], s: 110, e: 1, o: [18, 26], fg: 1, r: -6 },
    { h: [-10, 21], n: [2, 21], b: -2.8, f: [-18, 14], g: [-18, 24], a: [-7, 13], s: 196, o: [13, 15], of: 1, fg: 1, r: -2 },
    { h: [-12, 20], n: [-1, 17], b: -4, f: [-18, 13], g: [-18, 23], a: [-10, 9], s: 190, o: [10, 8], of: 1, fg: 1, r: 8 },
    { h: [2, 19], n: [14.6, 23.4], b: 0.6, f: [-15.6, 12.6], g: [-16, 17], a: [0, 20], s: 194, o: [28, 30], of: 1, fg: 1, r: -4 },
    { h: [4, 19], n: [16.6, 22.6], b: 0.4, f: [-11, 15], g: [4, 9], a: [1, 18], s: 186, o: [25, 28], of: 1, fg: 1, r: -2 }];

  // ---------------------------------------------------------------- aerial: a drawn bow, let go on the way down
  clip('aerial', [80, 60, 130, 90, 130], { contact: 3, snap: [0, 0, 0.7, 0.55, 0], fast: 0.05, go: [50, -140] });
  P.aerial = [
    { h: [0, 13], n: [2, 21], b: 1.2, f: [6, 7], g: [-6, 4], a: [2, 28], s: 96, u: [1, 0, 1], e: 1, r: 4 },
    { h: [3, 14.4], n: [0.6, 22.4], b: 3, f: [4, 8.6], g: [-7, 9], a: [-7.4, 25.4], s: 200, e: 1, u: [1, 0, 1], r: 0 },
    { h: [3.6, 14.4], n: [0.4, 22], b: 3.8, f: [4, 9.4], g: [-8, 11], a: [-10, 22], s: 232, e: 1, u: [1, 0, 1], r: -8 },
    { h: [-1, 14], n: [7, 17.4], b: 1, f: [-8, 10], g: [-11, 15], a: [16, 10], s: -38, u: [1], r: -12 },
    { h: [-1, 12], n: [6, 14], b: -2.8, f: [2, 6], g: [-8, 8], a: [6.6, 5.4], s: -100, u: [1], r: -26 }];
  V.aerial = [
    { h: [0, 19], n: [2, 30], b: 1.4, f: [8, 10], g: [-8, 5], a: [2, 42], s: 96, e: 1, o: [14, 34], fg: 1, r: 4 },
    { h: [4, 21], n: [0.6, 32], b: 4, f: [5, 12], g: [-10, 12], a: [-10, 38], s: 200, e: 1, o: [15, 33], fg: 1, r: 2 },
    { h: [5, 21], n: [0.4, 31.4], b: 5, f: [5, 13], g: [-12, 15], a: [-13, 33], s: 230, e: 1, o: [15, 29], fg: 1, r: -6 },
    { h: [-2, 21], n: [10, 24.4], b: 1.2, f: [-11, 14], g: [-17, 21], a: [21, 14], s: -40, o: [-4, 29], fg: 1, r: -10 },
    { h: [-2, 18], n: [8.6, 20.6], b: -3.4, f: [3, 8], g: [-12, 12], a: [9, 8], s: -98, o: [-6, 20], fg: 1, r: -22 }];

  // ---------------------------------------------------------------- deflect: one hand, driven back, the other ploughs the floor
  clip('deflect', [80, 70, 160, 160, 120], { contact: 0, snap: [0.5, 0, 0, 0, 0], fast: 0, quiet: true, go: [-120, 0] });
  P.deflect = [
    { h: [-3, 7.4], n: [0, 15.4], b: -0.6, f: [10, 0], g: [-10, 0], a: [9.6, 14.6], s: 74, o: [-9, 11], fg: 1, y: -60, t: 50, r: -4 },
    { h: [-5, 5.4], n: [-2.4, 12.6], b: 0.6, f: [12.6, 0], g: [-8.6, 0], a: [9, 17.6], s: 50, e: 1, o: [-10.6, 4], fg: 1, y: -64, t: 54, r: 2 },
    { h: [-4.6, 4.4], n: [-3.6, 11], b: 0.8, f: [13.4, 0], g: [-7.6, 0], a: [8, 17.4], s: 42, e: 1, o: [-11.6, 0.6], fg: 1, y: -66, t: 56, r: 4 },
    { h: [-4.6, 4.6], n: [-3.4, 11.3], b: 0.8, f: [13.4, 0], g: [-7.6, 0], a: [8.2, 17.8], s: 40, e: 1, o: [-11.6, 0.6], fg: 1, y: -66, t: 56, r: 5 },
    { h: [-4, 5], n: [2, 11.6], b: -1.4, f: [9, 0], g: [-10, 0], a: [-6, 9], s: 196, o: [7, 6], of: 1, fg: 1, r: 0 }];
  V.deflect = [
    { h: [-4, 12], n: [0, 23], b: -0.8, f: [14, 0], g: [-14, 0], a: [8.6, 21], s: -65, o: [-13, 18], fg: 1, y: -60, t: 50, r: -4 },
    { h: [-7, 9], n: [-4, 18.6], b: 0.8, f: [18, 0], g: [-13, 0], a: [11, 26], s: 52, e: 1, o: [-15, 7], fg: 1, y: -64, t: 54, r: 2 },
    { h: [-7, 6.6], n: [-6, 15.4], b: 1.2, f: [18.6, 0], g: [-13, 0], a: [9, 23], s: 42, e: 1, o: [-17, 0.6], fg: 1, y: -66, t: 56, r: 4 },
    { h: [-7, 6.8], n: [-5.8, 15.8], b: 1.2, f: [18.6, 0], g: [-13, 0], a: [9.2, 23.6], s: 40, e: 1, o: [-17, 0.6], fg: 1, y: -66, t: 56, r: 5 },
    { h: [-5, 8], n: [3, 18], b: -2, f: [12, 0], g: [-14, 0], a: [-9, 14], s: 194, o: [11, 11], of: 1, fg: 1, r: 0 }];

  // ---------------------------------------------------------------- pommel: the hilt, from as close as it gets
  clip('pommel', [70, 90, 110, 130], { contact: 2, snap: [0, 0.4, 0.6, 0], fast: 0.05, quiet: true, go: [60, 0] });
  P.pommel = [
    { h: [-2, 8], n: [0, 16], b: -0.6, f: [6, 0], g: [-7, 0], a: [-2, 11], s: 214, o: [9, 15], of: 1, y: 30, t: -20, r: -8 },
    { h: [-4, 6], n: [-1.6, 13], b: -1.8, f: [6, 0], g: [-9, 0], a: [-9.6, 7.4], s: 204, o: [9, 13], of: 1, y: 50, t: -34, r: -12 },
    { h: [4.6, 8], n: [10, 15.6], b: 1.4, f: [10, 0], g: [-12, 0.6], a: [18.6, 18], s: 208, o: [-5, 11], y: -64, t: 50, r: -6 },
    { h: [4, 8], n: [8.6, 15], b: 0, f: [10, 0], g: [-11, 0], a: [14, 13], s: 200, o: [-4, 11], y: -44, t: 34, r: -8 }];
  V.pommel = [
    { h: [-1, 15], n: [-1, 26], b: 0.6, f: [7, 0], g: [-8, 0], a: [2, 33], s: 140, e: 1, o: [12, 25], of: 1, fg: 1, y: 10, r: -4 },
    { h: [-3, 14], n: [-5, 25], b: 2, f: [9, 1], g: [-9, 0], a: [-8, 36], s: 156, e: 1, o: [12, 26], of: 1, fg: 1, y: 30, t: -20, r: -4 },
    { h: [5, 11.4], n: [10, 20.4], b: -1.6, f: [13, 0], g: [-12, 1], a: [19, 17], s: 146, e: 1, o: [-8, 24], oe: 1, fg: 1, y: -44, t: 30, r: -14 },
    { h: [4, 11], n: [9, 19.4], b: -1.6, f: [13, 0], g: [-11, 0], a: [16, 14], s: 138, e: 1, o: [-6, 20], oe: 1, y: -30, t: 20, r: -14 }];

  // ---------------------------------------------------------------- uppercut: from the floor, with the empty hand (scene7_beat.js). lariat: a straight arm, and the whole run behind it
  clip('uppercut', [60, 50, 90, 120], { contact: 2, snap: [0, 0.3, 0.6, 0], fast: 0.03, quiet: true });
  P.uppercut = [
    { h: [-2, 6], n: [2, 13], b: 1.2, f: [7, 0], g: [-7, 0], a: [-10, 9], s: 200, o: [2, 4], of: 1, y: 16, r: -6 },
    { h: [0, 8], n: [3, 16], f: [7, 0], g: [-7, 0], a: [-10, 10], s: 206, o: [9, 11], of: 1, r: 0 },
    { h: [2, 11.6], n: [3, 20.6], b: -1, f: [6, 0.6], g: [-6, 0], a: [-10, 11], s: 214, o: [8, 31], of: 1, y: -24, r: 14 },
    { h: [2, 12], n: [2, 21], b: -1, f: [6, 1], g: [-6, 0], a: [-10, 11], s: 214, o: [4, 33], of: 1, y: -24, r: 16 }];
  V.uppercut = [
    { h: [-2, 9], n: [4, 19], b: 1.6, f: [9, 0], g: [-10, 0], a: [-13, 14], s: 200, o: [2, 5], of: 1, y: 20, r: -6 },
    { h: [1, 12], n: [5, 23], b: 0.6, f: [9, 0], g: [-10, 0], a: [-14, 15], s: 206, o: [12, 14], of: 1, r: 0 },
    { h: [3, 16.6], n: [4, 28], b: -1.4, f: [8, 1], g: [-9, 0], a: [-14, 17], s: 214, o: [10, 43], of: 1, y: -30, r: 14 },
    { h: [3, 17], n: [2, 29], b: -1.4, f: [8, 2], g: [-9, 0], a: [-14, 17], s: 216, o: [5, 46], of: 1, y: -30, r: 18 }];
  clip('lariat', [90, 90, 240], { contact: 1, snap: [0.2, 0.7, 0], fast: 0.03, quiet: true, go: [200, 0] });
  P.lariat = [
    { h: [0, 8], n: [5, 15], f: [9, 3], g: [-10, 1], a: [-9, 11], s: 196, o: [-5, 17], of: 1, y: 20, r: -4 },
    { h: [1, 9], n: [6, 17], f: [9, 2], g: [-10, 3], a: [-10, 12], s: 194, o: [20, 19], of: 1, y: -10, r: -4 },
    { h: [2, 8], n: [8, 15], f: [10, 0], g: [-9, 2], a: [-10, 10], s: 194, o: [17, 11], of: 1, y: -30, r: -8 }];
  V.lariat = [
    { h: [0, 11], n: [6, 21], b: 0.6, f: [13, 4], g: [-14, 1], a: [-12, 15], s: 196, o: [-7, 25], of: 1, y: 24, r: -4 },
    { h: [2, 12.6], n: [8, 24], f: [13, 2], g: [-14, 4], a: [-13, 17], s: 194, o: [27, 27], of: 1, y: -10, r: -4 },
    { h: [4, 11], n: [12, 21], b: 0.8, f: [14, 0], g: [-12, 3], a: [-13, 14], s: 194, o: [24, 16], of: 1, y: -34, r: -10 }];

  // ---------------------------------------------------------------- the suplex, the elbow and the pin (scene7_hands2.js). V: he does it, P: it is done to you
  // w2_hold   3  arms round your waist, sunk, straight up. You stand before him, your back to him: D 17.   w2_held: you in it, legs going (loop)
  // w2_bridge 4  up, over, BRIDGE, hold. His feet stay; you are carried by the scene.   w2_spike 2: you, head first in the floor (turn the picture by half a circle)
  // w2_open   3  arms out to catch, looking up, hold.   w2_perch 2: arms straight out, on a point (loop).   w2_elbow 4: thrown up, cocked, falling, IN
  // w2_pin    4  dropping, ACROSS, his weight, less of it (loop from 2). Flips opposite, V.x = P.x - 2.   w2_pinned 4 / w2_hand 3: under it; a hand comes up, and drops
  // w2_kick   4  you: gathered, OUT (hips and both feet), over, on one knee
  clip('w2_hold', [90, 260, 500], { contact: 0, fast: 0.05, quiet: true });
  V.w2_hold = [
    { h: [-3, 13], n: [4, 22], b: -1.4, f: [6, 0], g: [-9, 0], a: [11.6, 14.6], o: [12.4, 14], of: 1, r: -14 },
    { h: [-5, 10], n: [2, 20.6], b: -1, f: [5, 0], g: [-10, 0], a: [11, 14], o: [12, 13.4], of: 1, r: -6 },
    { h: [-1, 16], n: [-1, 27], b: 2.4, f: [5, 0], g: [-6, 0], a: [10.6, 20.6], o: [11.4, 20], of: 1, r: 0 }];
  clip('w2_held', [110, 110, 110, 110], { loop: true, quiet: true, fast: 0.05 });
  P.w2_held = [
    { h: [0, 10], n: [2, 18.6], b: -1.6, f: [9, 4], g: [-4, 0], a: [7, 8], s: -50, o: [3, 9], of: 1, r: -14 },
    { h: [0, 10], n: [-1, 19], b: 1, f: [4, 1], g: [6, 6], a: [9, 12], s: -30, o: [5, 9], of: 1, r: 16 },
    { h: [0, 10], n: [1, 18.8], b: -1, f: [-5, 2], g: [8, 5], a: [6, 7], s: -60, o: [3, 9], of: 1, r: -8 },
    { h: [0, 10], n: [-2, 19], b: 1.4, f: [8, 7], g: [-2, 1], a: [10, 14], s: -20, o: [4, 9], of: 1, r: 20 }];
  clip('w2_bridge', [90, 70, 120, 400], { contact: 2, snap: [0, 0.2, 0, 0], quiet: true, fast: 0.03 });
  V.w2_bridge = [
    { h: [1, 16.4], n: [-4, 26.6], b: 3, f: [6, 0], g: [-4, 0], a: [2, 34], o: [3, 33], of: 1, r: 14 },
    { h: [3, 16], n: [-9, 21.4], b: 5, f: [7, 0], g: [-1, 0], a: [-15, 30], o: [-14, 29], of: 1, r: 40 },
    { h: [3, 14.6], n: [-9, 9.4], b: 5.6, f: [8, 0], g: [1, 1], a: [-21, 9], e: 1, o: [-20, 8], oe: 1, of: 1, r: 74 },
    { h: [3, 15.4], n: [-9, 9.4], b: 6, f: [8, 0], g: [1, 0], a: [-21, 8], e: 1, o: [-20, 7], oe: 1, of: 1, r: 74 }];
  clip('w2_spike', [120, 300], { quiet: true, fast: 0.03 });
  P.w2_spike = [
    { h: [0, 10], n: [1, 18], b: -2.4, f: [9, 5], g: [6, 1], a: [11, 13], s: 40, o: [10, 17], fg: 1, r: -34 },
    { h: [0, 9], n: [2, 16], b: -3, f: [10, 8], g: [-6, 1], a: [12, 20], s: 90, o: [-9, 18], fg: 1, r: -44 }];
  clip('w2_open', [120, 300, 900], { contact: 1, quiet: true, fast: 0.08 });
  V.w2_open = [
    { h: [0, 16], n: [0, 27.4], f: [5, 0], g: [-5, 0], a: [8, 20], o: [-7, 20], fg: 1, r: 14 },
    { h: [0, 16], n: [-0.6, 27.6], b: 1, f: [6, 0], g: [-6, 0], a: [13.4, 34], o: [-13, 34], of: 1, fg: 1, r: 34, y: 50 },
    { h: [0, 15.8], n: [-0.6, 27.4], b: 1, f: [6, 0], g: [-6, 0], a: [13.8, 33.4], o: [-13.4, 33.4], of: 1, fg: 1, r: 34, y: 50 }];
  clip('w2_perch', [600, 600], { loop: true, quiet: true, fast: 0.12 });
  V.w2_perch = [
    { h: [0, 16.6], n: [0, 28.4], b: 0.4, f: [1.4, 0], g: [-1.4, 0], a: [16, 27.4], o: [-16, 27.4], of: 1, fg: 1, r: 4, y: 62 },
    { h: [0, 16.6], n: [0, 28.6], b: 0.5, f: [1.4, 0], g: [-1.4, 0], a: [16, 28], o: [-16, 28], of: 1, fg: 1, r: 4, y: 62 }];
  clip('w2_elbow', [160, 300, 200, 400], { contact: 3, quiet: true, fast: 0.05 });
  V.w2_elbow = [
    { h: [0, 18], n: [2, 29.6], b: 1.4, f: [5, 8], g: [-6, 3], a: [9, 41], o: [-9, 38], fg: 1, r: 14 },
    { h: [-3, 19], n: [5, 27], b: -0.6, f: [4, 12], g: [-15, 13], a: [3, 33], e: 1, o: [-7, 36], r: -14 },
    { h: [-7, 19], n: [5, 25], b: -1.4, f: [-15, 25], g: [-22, 14], a: [8, 33], e: 1, o: [6, 33], oe: 1, of: 1, y: -30, r: -10 },
    { h: [-8, 8], n: [4, 9], b: -1, f: [-15, 0], g: [-20, 9], a: [6, 14.6], e: 1, o: [-3, 3], r: -34 }];
  clip('w2_pin', [70, 120, 420, 420], { contact: 1, loop: true, loopFrom: 2, quiet: true, fast: 0.03 });
  V.w2_pin = [
    { h: [-7, 15], n: [4, 17], b: 1, f: [-15, 5], g: [-19, 10], a: [14, 12], o: [11, 18], of: 1, fg: 1, r: -6 },
    { h: [-8, 5.4], n: [3, 7.6], b: -1.4, f: [-20, 0], g: [-16, 2], a: [13.6, 2.4], o: [9, 1.6], of: 1, r: -4 },
    { h: [-8, 6.6], n: [3, 7.8], b: -0.6, f: [-21, 0], g: [-15, 0], a: [13.6, 2.4], o: [9, 1.6], of: 1, r: 8 },
    { h: [-8, 6], n: [3, 7.4], b: -1, f: [-21, 0], g: [-15, 0], a: [13.6, 2.2], o: [9, 1.4], of: 1, r: 4 }];
  clip('w2_pinned', [240, 240, 240, 240], { loop: true, quiet: true, fast: 0.05 });
  P.w2_pinned = [
    { h: [2, 2.8], n: [-6, 2.2], f: [12, 0], g: [7, 0], k: [1, 1], a: [-16, 1.4], s: 178, o: [-1, 1.4], oe: 1, fg: 1, r: 80 },
    { h: [2, 3.4], n: [-6, 2.2], b: 0.6, f: [10, 0], g: [6, 0], k: [1, 1], a: [-15.4, 1.6], s: 178, o: [-1, 1.4], oe: 1, r: 74 },
    { h: [2, 2.8], n: [-6, 2.2], f: [12, 1], g: [7, 0], k: [1, 1], a: [-16, 1.4], s: 178, o: [-1, 1.4], oe: 1, fg: 1, r: 84 },
    { h: [2, 3.2], n: [-6, 2.4], b: 0.4, f: [11, 0], g: [8, 2], k: [1, 1], a: [-15.4, 1.4], s: 178, o: [-1, 1.4], oe: 1, r: 76 }];
  clip('w2_hand', [90, 140, 240], { contact: 1, quiet: true, fast: 0.03 });
  P.w2_hand = [
    { h: [2, 2.8], n: [-6, 2.4], f: [12, 0], g: [7, 0], k: [1, 1], a: [-15, 9], s: 120, o: [-1, 1.4], oe: 1, fg: 1, r: 70 },
    { h: [2, 3.4], n: [-6, 2.6], b: 0.6, f: [11, 0], g: [7, 2], k: [1, 1], a: [-11, 15], s: 96, o: [-1, 1.4], oe: 1, fg: 1, r: 62 },
    { h: [2, 2.8], n: [-6, 2.2], f: [12, 0], g: [7, 0], k: [1, 1], a: [-16, 1.4], s: 178, o: [-1, 1.4], oe: 1, fg: 1, r: 86 }];
  clip('w2_kick', [60, 160, 200, 300], { contact: 1, snap: [0, 0.4, 0, 0], quiet: true, fast: 0.03 });
  P.w2_kick = [
    { h: [2, 3], n: [-6, 3], b: -2, f: [3, 8], g: [1, 6], a: [-12, 6], s: 150, o: [-2, 7], oe: 1, fg: 1, r: 40 },
    { h: [1, 11], n: [-6, 4], b: 3, f: [10, 25], g: [5, 22], a: [-14, 1.4], s: 178, o: [2, 17], oe: 1, fg: 1, r: 60 },
    { h: [0, 9], n: [4, 15], b: -1.6, f: [9, 6], g: [-3, 2], a: [-6, 12], s: 210, o: [11, 9], fg: 1, r: 0 },
    { h: [-1, 6], n: [3, 14.4], b: -1, f: [7, 0], g: [-8, 0], a: [-6, 8], s: 200, o: [9, 1], fg: 1, r: 14 }];

  ['held', 'spike', 'pinned', 'hand', 'kick'].forEach(function (n) { V['w2_' + n] = P['w2_' + n]; }); ['hold', 'bridge', 'open', 'perch', 'elbow', 'pin'].forEach(function (n) { P['w2_' + n] = V['w2_' + n]; });      // nobody plays the other's, but every table is whole
  // ---------------------------------------------------------------- kick: the hip turned over, everything behind the heel
  clip('kick', [70, 80, 110, 100, 120], { contact: 2, snap: [0, 0.4, 0.6, 0, 0], fast: 0.05, quiet: true, go: [50, 0] });
  P.kick = [
    { h: [-1, 9], n: [2, 17], b: -0.6, f: [5, 0], g: [-4, 0], a: [-5, 10], s: 206, o: [8, 14], of: 1, r: -8 },
    { h: [0.6, 9.4], n: [-2, 16.6], b: -2, f: [4.6, 10.6], g: [-1, 0], a: [-8, 11], s: 220, o: [7, 17], of: 1, r: -8 },
    { h: [4.4, 10.8], n: [-3.6, 14.4], b: 0.8, f: [15.6, 13.6], g: [0.6, 0], a: [-14.6, 12], s: 190, o: [-10, 17], y: -30, t: 20, r: 14 },
    { h: [3, 10.4], n: [-3, 16], b: -0.8, f: [10, 8], g: [0, 0], a: [-10, 10], s: 206, o: [5, 17], of: 1, r: 2 },
    { h: [2, 8.4], n: [5, 16], b: -0.8, f: [10, 0], g: [-6, 0], a: [-4, 9], s: 200, o: [11, 12], of: 1, r: -8 }];
  V.kick = [
    { h: [-1, 14], n: [1, 25], f: [6, 0], g: [-6, 0], a: [-7, 17], s: 206, o: [12, 23], of: 1, fg: 1, r: -4 },
    { h: [1, 15.6], n: [-3, 26], b: -1.6, f: [8, 14], g: [-1, 0], a: [-12, 18], s: 214, o: [10, 27], of: 1, fg: 1, r: -4 },
    { h: [5, 15.4], n: [-7.6, 21], b: 0.8, f: [24, 13], g: [-1, 0], a: [-21, 18], s: 192, o: [2, 32], oe: 1, fg: 1, y: -30, t: 20, r: 20 },
    { h: [3, 15], n: [-4, 24.6], b: -0.6, f: [14, 9], g: [-1, 0], a: [-14, 18], s: 202, o: [8, 26], of: 1, fg: 1, r: 6 },
    { h: [2, 12.6], n: [6, 23], b: -0.6, f: [13, 0], g: [-9, 0], a: [-6, 14], s: 200, o: [16, 20], of: 1, fg: 1, r: -4 }];

  // ---------------------------------------------------------------- slide: under it, on one knee, looking up at the steel going by
  clip('slide', [60, 80, 180, 90, 120], { contact: 2, snap: [0, 0, 0.3, 0, 0], fast: 0.05, quiet: true, go: [230, 0] });
  P.slide = [
    { h: [-2, 7], n: [2, 14], b: -1, f: [6, 0], g: [-8, 0], a: [-6, 9], s: 196, o: [8, 12], of: 1, r: -8 },
    { h: [0, 4.6], n: [-6, 10.4], b: 1.4, f: [-7, 0], g: [10.6, 0], a: [-12, 5], s: 176, o: [2, 14], oe: 1, fg: 1, r: 26 },
    { h: [2, 3.6], n: [-6.6, 6.4], b: 1.4, f: [-6, 0], g: [12.6, 0.2], a: [-15, 3], s: 178, o: [1, 11.6], oe: 1, fg: 1, r: 58 },
    { h: [0, 4.4], n: [-3, 11.4], b: 1, f: [-7, 0], g: [10, 0], a: [-10, 6], s: 190, o: [7, 12], fg: 1, r: 14 },
    { h: [0, 5], n: [4, 11.4], b: -1.4, f: [-7, 0], g: [9.4, 0], a: [-6, 7], s: 192, o: [9, 6], of: 1, r: -4 }];
  V.slide = [
    { h: [-3, 11], n: [2, 21], b: -1.4, f: [8, 0], g: [-12, 0], a: [-8, 14], s: 196, o: [12, 19], of: 1, fg: 1, r: -8 },
    { h: [0, 7.6], n: [-8, 16.6], b: 1.8, f: [-13, 0], g: [16, 0], a: [-18, 9], s: 176, o: [4, 22], oe: 1, fg: 1, r: 26 },
    { h: [3, 6], n: [-10.6, 9.4], b: 2.2, f: [-11, 0], g: [20, 0.2], a: [-23, 5], s: 178, o: [2, 17], oe: 1, fg: 1, r: 60 },
    { h: [0, 7], n: [-4, 18], b: 1.4, f: [-13, 0], g: [15, 0], a: [-15, 10], s: 188, o: [11, 19], fg: 1, r: 14 },
    { h: [0, 8], n: [6, 17.6], b: -1.8, f: [-13, 0], g: [14, 0], a: [-8, 11], s: 190, o: [14, 10], of: 1, fg: 1, r: -4 }];

  // ---------------------------------------------------------------- catch / caught: his hand shuts, and the ground goes away
  clip('catch', [70, 70, 130, 180, 180], { contact: 1, loop: true, loopFrom: 3, snap: [0.3, 0.4, 0, 0, 0], fast: 0.05, quiet: true });
  P.catch = [
    { h: [-2, 7.6], n: [0, 15.4], b: -0.8, f: [6, 0], g: [-8, 0], a: [-7, 9], s: 206, o: [2, 10], of: 1, y: 20, t: -14, r: -8 },
    { h: [4, 7], n: [8, 14.6], b: 0.4, f: [12, 0], g: [-10, 0.6], a: [-4, 9], s: 196, o: [21, 21.6], of: 1, fg: 1, y: 40, t: -34, r: -2 },
    { h: [1.6, 9.2], n: [2, 17.8], b: 0.8, f: [9, 0], g: [-8, 0], a: [-8, 10], s: 204, o: [17, 20.6], of: 1, y: 40, t: -34, r: 6 },
    { h: [1, 9.6], n: [0.4, 18.4], b: 1.4, f: [9, 0], g: [-7, 0], a: [-9, 10.6], s: 208, o: [15.6, 22.4], of: 1, y: 40, t: -34, r: 12 },
    { h: [1, 9.4], n: [0.6, 18.1], b: 1.3, f: [9, 0], g: [-7, 0], a: [-9, 10.2], s: 206, o: [15.6, 21.8], of: 1, y: 40, t: -34, r: 11 }];
  V.catch = [
    { h: [-2, 13.4], n: [-1, 25], b: -0.6, f: [8, 0], g: [-10, 0], a: [-9, 16], s: 206, o: [4, 17], of: 1, fg: 1, y: 20, t: -14, r: -4 },
    { h: [5, 10.6], n: [11, 20.6], b: -0.4, f: [16, 0], g: [-13, 0.6], a: [-5, 13], s: 198, o: [28, 17], of: 1, fg: 1, y: 40, t: -34, r: -8 },
    { h: [2, 15], n: [2, 26.4], b: 1, f: [10, 0], g: [-9, 0], a: [-11, 16], s: 208, o: [21, 28], of: 1, y: 40, t: -34, r: 2 },
    { h: [1, 15.8], n: [-1, 27.2], b: 1.8, f: [9, 0], g: [-7, 0], a: [-13, 17], s: 212, o: [18.6, 31], of: 1, y: 40, t: -34, r: 8 },
    { h: [1, 15.6], n: [-0.8, 26.8], b: 1.7, f: [9, 0], g: [-7, 0], a: [-13, 16.6], s: 210, o: [18.6, 30.4], of: 1, y: 40, t: -34, r: 7 }];
  clip('caught', [70, 70, 130, 180, 180], { contact: 1, loop: true, loopFrom: 3, snap: [0.3, 0.4, 0, 0, 0], fast: 0.03, quiet: true });
  P.caught = [
    { h: [1, 10], n: [1, 18.6], b: 0.4, f: [5, 0], g: [-5, 0], a: [6, 13], s: 30, o: [6, 14], r: 0 },
    { h: [4, 11], n: [-1, 19], b: 1.6, f: [9, 3], g: [3, 0], a: [2, 27], s: 70, e: 1, o: [4, 18], of: 1, fg: 1, r: 26 },
    { h: [-1.6, 13.6], n: [0, 22.6], b: 2, f: [-10, 9], g: [8, 9], a: [-10, 15.4], s: 244, o: [3.6, 21.4], of: 1, fg: 1, r: 32 },
    { h: [-2.6, 13.6], n: [0, 22.6], b: 1, f: [6.4, 8], g: [-10.6, 6], a: [-8, 13.6], s: 262, o: [3.6, 21.4], of: 1, fg: 1, r: 28 },
    { h: [-1.4, 13.6], n: [0, 22.6], b: 2.2, f: [-11, 10], g: [8.6, 10], a: [-10, 15], s: 247, o: [3.6, 21.4], of: 1, fg: 1, r: 35 }];
  V.caught = [
    { h: [1, 15], n: [0, 26], b: 0.6, f: [6, 0], g: [-6, 0], a: [8, 20], s: 40, o: [9, 22], fg: 1, r: 4 },
    { h: [3, 12.6], n: [-2, 23], b: 2, f: [9, 0], g: [-5, 0], a: [-3, 34], s: 110, e: 1, o: [7, 24], of: 1, fg: 1, r: 26 },
    { h: [-3, 9.4], n: [0, 20], b: 2.4, f: [-14, 0], g: [9, 0], a: [-14, 16], s: 214, o: [5, 19], of: 1, fg: 1, r: 36 },
    { h: [-4, 9], n: [0, 20], b: 2.8, f: [-14, 0], g: [8, 0], a: [-14, 15], s: 218, o: [5, 19], of: 1, fg: 1, r: 40 },
    { h: [-3.4, 9.4], n: [0, 20], b: 2.4, f: [-14, 0], g: [9, 0], a: [-14, 15.4], s: 215, o: [5, 19], of: 1, fg: 1, r: 36 }];

  // ---------------------------------------------------------------- swept, twisted: what two cuts in passing leave of a guard. sway: the cut that misses. sinking: locked, and going down
  // swept: the blade thrown 30 degrees off its line. twisted: struck from behind, the back foot goes from under him, the chest comes round after it. Both hold their last frame
  clip('swept', [34, 60], { snap: [0.5, 0], fast: 0.02, quiet: true });
  P.swept = [
    { h: [-1.4, 8.6], n: [-3.4, 16.6], b: 1.2, f: [6, 0], g: [-8, 0], a: [5, 19.6], s: 108, e: 1, o: [9, 20], fg: 1, r: 12, y: -10 },
    { h: [-2, 8], n: [-4.6, 15.8], b: 1.6, f: [6, 0], g: [-8.6, 0], a: [2.6, 20.6], s: 124, e: 1, o: [9, 17], fg: 1, r: 8, y: -16 }];
  V.swept = [
    { h: [-1, 13.8], n: [-4, 24.6], b: 1.4, f: [7, 0], g: [-9, 0], a: [6.6, 29], s: 106, e: 1, o: [12, 29], fg: 1, r: 14, y: -10 },
    { h: [-2, 13.2], n: [-5.6, 23.6], b: 2, f: [7, 0], g: [-10, 0], a: [3, 30.6], s: 122, e: 1, o: [12.6, 25], fg: 1, r: 9, y: -18 }];
  clip('twisted', [40, 50, 60], { snap: [0.5, 0, 0], fast: 0.02, quiet: true });
  P.twisted = [
    { h: [1, 7.4], n: [6, 14.4], b: 1.6, f: [8, 0], g: [-8, 1.4], a: [12, 20], s: 40, e: 1, o: [-6, 18], oe: 1, fg: 1, r: 18, y: 46, t: -50 },
    { h: [1.6, 6], n: [7, 12], b: 0.6, f: [8, 0], g: [-13, 2], a: [14, 14.6], s: 8, e: 1, o: [-7, 17], oe: 1, fg: 1, r: 4, y: 66, t: -60 },
    { h: [1.6, 5.2], n: [7.4, 10.6], b: -0.4, f: [8, 0], g: [-15, 0], a: [13, 10], s: -14, o: [-6, 14], oe: 1, fg: 1, r: -8, y: 72, t: -60 }];
  V.twisted = [
    { h: [1, 12.6], n: [6, 22.6], b: 2.2, f: [9, 0], g: [-10, 1.6], a: [15, 30], s: 40, e: 1, o: [-8, 28], oe: 1, fg: 1, r: 20, y: 46, t: -50 },
    { h: [2, 10.4], n: [8, 19.6], b: 1, f: [10, 0], g: [-17, 3], a: [18, 22], s: 8, e: 1, o: [-10, 26], oe: 1, fg: 1, r: 6, y: 66, t: -60 },
    { h: [2, 9], n: [8.6, 17.4], b: -0.4, f: [10, 0], g: [-19.6, 0], a: [17, 15], s: -12, o: [-9, 22], oe: 1, fg: 1, r: -8, y: 72, t: -60 }];
  // sway: 0 1 back from a cut that comes down: the front heel stays, all the rest leaves. 2 3 round from one that comes up: the shoulder turned out of its way, the feet crossed over
  clip('sway', [60, 90, 60, 90], { snap: [0.35, 0, 0.35, 0], fast: 0.04, quiet: true, go: [-120, 0] });
  P.sway = [
    { h: [-4, 7.6], n: [-8, 15], b: 2, f: [9, 0], g: [-9, 0], a: [-8, 12], s: 200, o: [5, 20], oe: 1, fg: 1, r: 16, y: 14, t: -10 },
    { h: [-3, 7], n: [-4.4, 14.6], b: 0.6, f: [7, 0], g: [-9, 0], a: [-8, 9.6], s: 196, o: [7, 15], fg: 1, r: 2, y: 20, t: -14 },
    { h: [-3, 8.4], n: [-6, 16.4], b: 1.4, f: [2, 2], g: [-7, 0], a: [-3, 10], s: 230, o: [-6, 18], oe: 1, fg: 1, r: 10, y: 80, t: -74 },
    { h: [-3, 6.6], n: [-2, 14], b: -0.6, f: [7, 0], g: [-10, 0], a: [-8, 9], s: 194, o: [8, 11], of: 1, fg: 1, r: -4, y: 40, t: -30 }];
  V.sway = [
    { h: [-6, 12], n: [-12, 22], b: 2.6, f: [14, 0], g: [-12, 0], a: [-12, 18], s: 198, o: [5, 28], oe: 1, fg: 1, r: 18, y: 14, t: -10 },
    { h: [-4, 11.4], n: [-6.4, 21.8], b: 1, f: [10, 0], g: [-12, 0], a: [-11, 14.6], s: 196, o: [10, 23], fg: 1, r: 2, y: 20, t: -14 },
    { h: [-4, 13.6], n: [-8, 24.4], b: 1.8, f: [3, 2.4], g: [-9, 0], a: [-3, 15.6], s: 226, o: [-8, 26], oe: 1, fg: 1, r: 12, y: 80, t: -74 },
    { h: [-4, 10.4], n: [-3, 20.6], b: -0.6, f: [10, 0], g: [-13, 0], a: [-10, 14], s: 194, o: [12, 18], of: 1, fg: 1, r: -4, y: 40, t: -30 }];
  clip('low', [60, 60], { snap: 0.3, fast: 0.04, quiet: true }); P.low = P.slash2.slice(0, 2); V.low = V.slash2.slice(0, 2);          // a cut that stays by the floor
  clip('sinking', [70, 80, 110], { snap: [0.4, 0, 0], fast: 0, quiet: true });
  P.sinking = [
    { h: [-2, 7.6], n: [5, 14.4], b: -0.6, f: [7, 0], g: [-11, 0], a: [13, 18], s: 70, o: [12, 16], of: 1, r: -6 },
    { h: [-3, 6], n: [4, 12], b: -1.2, f: [8, 0], g: [-12, 0], a: [12.6, 16], s: 76, o: [12, 14], of: 1, r: -10 },
    { h: [-4, 4.8], n: [2.6, 10.4], b: -1.8, f: [8, 0], g: [-13, 0], a: [12, 14.4], s: 82, o: [12, 12.6], of: 1, r: -14 }];
  V.sinking = [
    { h: [-2, 12.6], n: [5, 21.6], b: -0.6, f: [8, 0], g: [-14, 0], a: [15, 21], s: 68, o: [14, 19], of: 1, r: -6 },
    { h: [-3, 10.2], n: [4.6, 18.6], b: -1.4, f: [10, 0], g: [-15, 0], a: [15, 18.6], s: 74, o: [14, 16.6], of: 1, r: -10 },
    { h: [-4, 8.2], n: [3.6, 16.4], b: -2, f: [11, 0], g: [-16, 0], a: [14.6, 16.6], s: 80, o: [13.8, 14.6], of: 1, r: -14 }];

  // ---------------------------------------------------------------- hurl / flung: round once, and let go
  clip('hurl', [90, 60, 60, 110, 130], { contact: 3, snap: [0.4, 0, 0, 0.5, 0], fast: 0.05, quiet: true });
  P.hurl = [
    { h: [-1, 8.4], n: [0, 16.6], b: 0.6, f: [7, 0], g: [-7, 0], a: [-7, 9], s: 206, o: [12, 20], of: 1, y: 50, t: -30, r: 0 },
    { h: [-1, 7], n: [-6, 14], b: 1, f: [6, 0], g: [-7, 0], a: [-1, 7], s: 230, o: [-17, 16], y: 140, t: -30, r: 10 },
    { h: [1, 7], n: [4, 15], b: -0.6, f: [-5, 0], g: [7, 0], a: [-6, 15], s: 160, sb: 1, o: [4, 6], of: 1, y: 250, t: -30, r: -14 },
    { h: [4, 7.4], n: [9, 13.4], b: -1, f: [-9, 0.6], g: [11, 0], a: [-6, 18], s: 160, e: 1, o: [20, 17], of: 1, fg: 1, y: 400, t: -34, r: -6 },
    { h: [4, 6.6], n: [9.6, 11.4], b: -1.8, f: [-8, 0], g: [11, 0], a: [-4, 16], s: 166, e: 1, o: [15, 7], of: 1, fg: 1, y: 410, t: -40, r: -10 }];
  V.hurl = [
    { h: [-1, 14], n: [-1, 26], b: 1, f: [8, 0], g: [-8, 0], a: [-10, 16], s: 206, o: [15, 29], of: 1, y: 50, t: -30, r: 2 },
    { h: [-1, 12], n: [-8, 22], b: 1.4, f: [8, 0], g: [-10, 0], a: [-2, 12], s: 226, o: [-22, 24], y: 140, t: -30, r: 10 },
    { h: [1, 12], n: [5, 23], b: -1, f: [-7, 0], g: [10, 0], a: [-8, 22], s: 160, sb: 1, o: [6, 11], of: 1, y: 250, t: -30, r: -14 },
    { h: [5, 11], n: [12, 20], b: -1.4, f: [-13, 0.6], g: [15, 0], a: [-7, 28], s: 160, e: 1, o: [26, 24], of: 1, fg: 1, y: 400, t: -34, r: -6 },
    { h: [5, 10], n: [13, 17], b: -2.4, f: [-12, 0], g: [15, 0], a: [-5, 25], s: 166, e: 1, o: [20, 10], of: 1, fg: 1, y: 410, t: -40, r: -10 }];
  clip('flung', [55, 55, 55, 55, 55, 55], { loop: true, fast: 0.04, go: [-190, 10] });
  (function () {                                                // thrown backwards: he turns over backwards, the limbs a beat behind the hips
    var p = { h: [0, 13], n: [-2, 21], b: 3, f: [9, 7], g: [3, 3], a: [7, 25], s: 60, e: 1, o: [9, 19], oe: 1, fg: 1, r: 20 }, v = { h: [0, 17], n: [-3, 27], b: 4, f: [13, 8], g: [4, 2], a: [9, 34], s: 56, e: 1, o: [12, 27], oe: 1, fg: 1, r: 20 }, i, b;
    P.flung = []; V.flung = [];
    for (i = 0; i < 6; i++) { b = M.sin(i * 60 * RAD) * 0.8; P.flung.push(turned(mix(p, { b: 3 + b, y: 14 * b, o: [9 - 2 * b, 19 + 2 * b] }), i * 60, PS, 0, 14)); V.flung.push(turned(mix(v, { b: 4 + b, y: 14 * b, o: [12 - 3 * b, 27 + 2 * b] }), i * 60, VS, 0, 19)); }
  })();

  // ---------------------------------------------------------------- slam: back first into the floor. slamwall: into what stands behind him
  clip('slam', [60, 100, 80, 120, 260], { contact: 1, snap: [0, 0.6, 0, 0, 0], fast: 0.045, quiet: true, go: [-60, -120] });
  P.slam = [
    { h: [-1, 6], n: [-6, 8], b: 3, f: [8, 13], g: [4, 10], a: [2, 18], s: 60, e: 1, o: [5, 17], oe: 1, fg: 1, r: 60 },
    { h: [2, 3.4], n: [-6, 2.4], b: -1.6, f: [7, 15], g: [3, 14], a: [-4, 14], s: 66, e: 1, o: [0, 14], oe: 1, fg: 1, r: 100 },
    { h: [1.4, 6], n: [-6, 3.4], b: 2.6, f: [10, 9], g: [6, 11], a: [-13, 9], s: 130, e: 1, o: [-1, 12], oe: 1, fg: 1, r: 110 },
    { h: [2, 3], n: [-6, 2.4], b: 0, f: [12, 1], g: [9, 4], a: [-15, 3], s: 172, o: [-2, 8], oe: 1, fg: 1, r: 86 },
    { h: [2, 2.8], n: [-6, 2.2], b: 0.2, f: [12, 0], g: [8, 0], k: [1, 1], a: [-16, 1.4], s: 178, o: [-1, 1.4], oe: 1, fg: 1, r: 80 }];
  V.slam = [
    { h: [-1, 8], n: [-9, 11], b: 4, f: [13, 20], g: [6, 15], a: [2, 25], s: 60, e: 1, o: [7, 24], oe: 1, fg: 1, r: 60 },
    { h: [3, 4], n: [-9, 3], b: -2, f: [12, 23], g: [5, 22], a: [-5, 19], s: 64, e: 1, o: [0, 19], oe: 1, fg: 1, r: 100 },
    { h: [2, 8], n: [-9, 4.4], b: 3.6, f: [17, 14], g: [10, 18], a: [-20, 13], s: 130, e: 1, o: [-2, 16], oe: 1, fg: 1, r: 112 },
    { h: [3, 4], n: [-9, 3], b: 0, f: [21, 1], g: [15, 5], a: [-23, 4], s: 172, o: [-3, 11], oe: 1, fg: 1, r: 86 },
    { h: [3, 3.6], n: [-9, 2.8], b: 0.2, f: [21, 0], g: [14, 0], a: [-24, 1.4], s: 178, o: [-2, 1.4], oe: 1, fg: 1, r: 80 }];
  clip('slamwall', [60, 110, 90, 140, 200], { contact: 1, snap: [0, 0.6, 0, 0, 0], fast: 0.045, quiet: true, go: [-120, 0] });
  P.slamwall = [
    { h: [-2, 12], n: [-3, 19.6], b: -2, f: [11, 9], g: [8, 5], a: [9, 20], s: 30, e: 1, o: [10, 15], of: 1, fg: 1, r: -14 },
    { h: [-4, 11.4], n: [-5, 20], b: 2.2, f: [6, 8], g: [0, 4], a: [-9, 28], s: 128, e: 1, o: [6, 25], oe: 1, fg: 1, r: 36 },
    { h: [-3, 11], n: [-4.4, 19.4], b: 1, f: [3, 3], g: [-2, 1], a: [-8, 22], s: 210, e: 1, o: [6, 18], oe: 1, fg: 1, r: 6 },
    { h: [-4, 7], n: [-3.6, 15.2], b: -1, f: [5, 0], g: [-4, 0], a: [-6, 9], s: 236, o: [4, 9], of: 1, r: -26 },
    { h: [-4.4, 5], n: [-2.4, 12.6], b: -1.8, f: [6, 0], g: [-5, 0], a: [2, 6], s: -60, o: [5, 5], of: 1, r: -36 }];
  V.slamwall = [
    { h: [-2, 17], n: [-3, 28], b: -2.6, f: [15, 12], g: [11, 6], a: [12, 28], s: 30, e: 1, o: [14, 21], of: 1, fg: 1, r: -14 },
    { h: [-4, 16.4], n: [-5, 28.4], b: 3, f: [9, 10], g: [0, 5], a: [-11, 40], s: 128, e: 1, o: [9, 36], oe: 1, fg: 1, r: 36 },
    { h: [-3, 16], n: [-4.4, 27.4], b: 1.4, f: [5, 4], g: [-3, 1], a: [-13, 32], s: 210, e: 1, o: [9, 27], oe: 1, fg: 1, r: 6 },
    { h: [-4, 11], n: [-3.6, 22.4], b: -1.4, f: [8, 0], g: [-5, 0], a: [-8, 14], s: 234, o: [6, 14], of: 1, fg: 1, r: -26 },
    { h: [-5, 8], n: [-2, 18.6], b: -2.6, f: [10, 0], g: [-7, 0], a: [4, 9], s: -56, o: [8, 7], of: 1, fg: 1, r: -36 }];

  // ---------------------------------------------------------------- crouchland: one hand, and then the eyes
  clip('crouchland', [70, 90, 110, 300, 220], { contact: 1, snap: [0, 0.4, 0, 0.6, 0], fast: 0.05, quiet: true, go: [20, -130] });
  P.crouchland = [
    { h: [-1, 12], n: [3, 19], b: 0.6, f: [6, 5], g: [-7, 4], a: [-9, 23], s: 140, e: 1, o: [11, 12], of: 1, fg: 1, r: -14 },
    { h: [-4, 4.4], n: [4, 7.6], b: -2.4, f: [6, 0], g: [-12, 0], a: [-10, 15], s: 158, e: 1, o: [8, 0.6], of: 1, fg: 1, r: -44 },
    { h: [-4, 3.8], n: [4, 6.8], b: -2.6, f: [6, 0], g: [-12.6, 0], a: [-11, 13], s: 166, e: 1, o: [8, 0.6], of: 1, fg: 1, r: -52 },
    { h: [-4, 4.2], n: [3.6, 8], b: -2.2, f: [6, 0], g: [-12, 0], a: [-10.6, 14], s: 162, e: 1, o: [8, 0.6], of: 1, fg: 1, r: -46 },
    { h: [-4, 4.6], n: [3, 10.6], b: -0.6, f: [6, 0], g: [-12, 0], a: [-10, 15.4], s: 166, e: 1, o: [8, 0.6], of: 1, fg: 1, r: 12 }];
  V.crouchland = [
    { h: [-1, 17], n: [4, 27], b: 0.8, f: [8, 7], g: [-10, 5], a: [-12, 33], s: 140, e: 1, o: [16, 18], of: 1, fg: 1, r: -14 },
    { h: [-6, 6.6], n: [5, 12], b: -3.2, f: [8, 0], g: [-18, 0], a: [-14, 22], s: 156, e: 1, o: [11, 0.6], of: 1, fg: 1, r: -40 },
    { h: [-6, 5.8], n: [5, 10.8], b: -3.4, f: [8, 0], g: [-19, 0], a: [-15, 19], s: 164, e: 1, o: [11, 0.6], of: 1, fg: 1, r: -50 },
    { h: [-6, 6.4], n: [4.6, 12.6], b: -3, f: [8, 0], g: [-18, 0], a: [-14.4, 21], s: 160, e: 1, o: [11, 0.6], of: 1, fg: 1, r: -44 },
    { h: [-6, 7], n: [4.6, 14.4], b: -1.6, f: [8, 0], g: [-18, 0], a: [-14, 22], s: 162, e: 1, o: [11, 0.6], of: 1, fg: 1, r: 8 }];

  // ---------------------------------------------------------------- flip: backwards, over his own head
  clip('flip', [80, 60, 60, 60, 60, 110], { snap: [0.4, 0, 0, 0, 0, 0], fast: 0.05, go: [-90, 60] });
  (function () {
    function row(k, sk, cy) {
      var t = { h: [-1.6 * k, 12 * k], n: [2.4 * k, 18 * k], b: -2.6 * k, f: [6 * k, 10 * k], g: [4 * k, 8 * k], a: [8 * k, 15 * k], s: 20, o: [7 * k, 12 * k], of: 1, r: -24 };
      return [
        { h: [-2 * k, 5 * k], n: [1.6 * k, 12 * k], b: -1.4 * k, f: [5 * k, 0], g: [-4 * k, 0], a: [-6 * k, 7 * k], s: 210, o: [-5 * k, 9 * k], r: -8 },
        { h: [1.4 * k, 12.6 * k], n: [-3 * k, 19.6 * k], b: 3.2 * k, f: [5 * k, 3 * k], g: [2.6 * k, 1 * k], a: [-7 * k, 27 * k], s: 118, e: 1, o: [-3 * k, 28 * k], oe: 1, fg: 1, r: 34 },
        turned(t, 130, sk, 0, cy), turned(t, 215, sk, 0, cy), turned(mix(t, { f: [7 * k, 5 * k], g: [1 * k, 4 * k], b: -1 }), 305, sk, 0, cy),
        { h: [-1 * k, 6 * k], n: [3.4 * k, 12.6 * k], b: -1.4 * k, f: [8 * k, 0], g: [-7 * k, 0], a: [-7 * k, 11 * k], s: 176, o: [9 * k, 5 * k], of: 1, fg: 1, r: -8 }];
    }
    P.flip = row(1, PS, 14); V.flip = row(1.42, VS, 19);
  })();

  // ---------------------------------------------------------------- iaidraw: coil. Then it has already happened
  clip('iaidraw', [160, 340, 40, 1100, 400], { contact: 3, snap: [0, 0.94, 0, 0.8, 0], fast: 0.1, go: [240, 0] });
  P.iaidraw = [
    { h: [-1, 8], n: [2, 15.6], b: -0.8, f: [8, 0], g: [-8, 0], a: [3, 9], s: 186, l: 15, o: [0, 9.6], y: 20, t: -14, r: -8 },
    { h: [-4, 5], n: [2, 11.2], b: -2.4, f: [9.4, 0], g: [-10.6, 0], a: [-1, 6.8], s: 184, l: 15, o: [-3, 8], y: 46, t: -36, r: -4 },
    { h: [4, 5.6], n: [11.6, 11], b: -0.6, f: [14, 0], g: [-13, 0.4], a: [19, 8], s: -8, o: [-2, 10], y: -40, t: 30, r: -8 },
    { h: [2.6, 6.2], n: [9.4, 12.4], b: 0.6, f: [13.6, 0], g: [-13, 0.4], a: [19, 19], s: 32, e: 1, o: [-5, 7], fg: 1, y: -56, t: 44, r: -6 },
    { h: [2.4, 6.4], n: [8.6, 13], b: 0.4, f: [13.6, 0], g: [-12.6, 0.4], a: [17, 21], s: 40, e: 1, o: [-4, 8], fg: 1, y: -50, t: 40, r: -10 }];
  V.iaidraw = [
    { h: [-1, 13], n: [2, 24], b: -0.6, f: [10, 0], g: [-10, 0], a: [4, 15], s: 186, l: 17, o: [0, 16], y: 20, t: -14, r: -6 },
    { h: [-5, 9], n: [1.6, 18.6], b: -2.8, f: [13, 0], g: [-14, 0], a: [-2, 11.6], s: 184, l: 17, o: [-4, 13], y: 46, t: -36, r: -6 },
    { h: [5, 9.4], n: [14, 18], b: -0.8, f: [19, 0], g: [-18, 0.4], a: [26, 12], s: -8, o: [-3, 16], y: -40, t: 20, r: -8 },
    { h: [3, 9.4], n: [12, 19], b: 0.8, f: [18, 0], g: [-19, 0.4], a: [25, 27], s: 30, e: 1, o: [-7, 11], fg: 1, y: -56, t: 44, r: -4 },
    { h: [3, 9.8], n: [11, 20], b: 0.6, f: [18, 0], g: [-18, 0.4], a: [23, 30], s: 38, e: 1, o: [-6, 12], fg: 1, y: -50, t: 40, r: -8 }];

  // ---------------------------------------------------------------- flurry: eight extremes, no two alike
  clip('flurry', [66, 66, 66, 66, 66, 66, 66, 66], { loop: true, contact: 0, snap: 0.45, fast: 0.03, go: [40, 0] });
  P.flurry = [
    { h: [3, 7], n: [7, 14.6], b: -1.4, f: [10, 0], g: [-10, 0.6], a: [15, 12], s: -24, u: [1], r: -10 },
    { h: [4, 10], n: [6, 18.6], b: 1.8, f: [10, 0], g: [-8, 1], a: [15, 24], s: 44, e: 1, o: [-5, 13], fg: 1, y: -40, t: 30, r: 8 },
    { h: [4, 6.4], n: [10, 13], f: [13, 0], g: [-12, 0.6], a: [21, 14], s: 2, o: [-3, 14], oe: 1, fg: 1, y: -50, t: 40, r: -8 },
    { h: [-1, 9], n: [-1, 17.6], b: 1.6, f: [7, 0], g: [-8, 0], a: [-7, 24], s: 150, e: 1, u: [1, 0, 1], r: 0 },
    { h: [3, 6], n: [8, 12], b: -2, f: [11, 0], g: [-10, 0.6], a: [11, 7], s: -50, u: [1], r: -14 },
    { h: [1, 8], n: [2, 16.4], b: -0.4, f: [6, 0], g: [-7, 0], a: [-7, 15], s: 172, sb: 1, y: -150, t: 100, o: [7, 11], r: -6 },
    { h: [3, 7], n: [6, 15], b: -0.6, f: [10, 0], g: [-9, 0], a: [17.6, 15.6], s: 10, y: -44, t: 34, o: [-5, 17], oe: 1, fg: 1, r: -4 },
    { h: [2, 10.6], n: [0, 19.4], b: 2.4, f: [8, 0], g: [-6, 0], a: [8, 28], s: 82, e: 1, o: [-7, 12], fg: 1, y: -20, t: 14, r: 12 }];
  V.flurry = [
    { h: [3, 11], n: [8, 21], b: -1.6, f: [13, 0], g: [-13, 0.6], a: [17, 17], s: -26, o: [-9, 24], fg: 1, r: -8 },
    { h: [4, 15], n: [6, 27], b: 2, f: [11, 0], g: [-9, 1], a: [18, 36], s: 46, e: 1, o: [-8, 19], fg: 1, y: -40, t: 30, r: 8 },
    { h: [4, 9], n: [12, 19], f: [18, 0], g: [-17, 0.6], a: [27, 20], s: 0, o: [-7, 23], fg: 1, y: -50, t: 40, r: -6 },
    { h: [-2, 14], n: [-3, 26], b: 2, f: [9, 0], g: [-9, 0], a: [-6, 39], s: 160, e: 1, o: [13, 28], fg: 1, r: 4 },
    { h: [3, 10], n: [9, 18.6], b: -2.4, f: [14, 0], g: [-13, 0.6], a: [14, 11], s: -48, o: [-8, 23], fg: 1, r: -12 },
    { h: [1, 13], n: [2, 24.6], b: -0.4, f: [8, 0], g: [-9, 0], a: [-9, 23], s: 172, sb: 1, y: -150, t: 100, o: [9, 17], r: -4 },
    { h: [3, 11], n: [7, 22], b: -0.6, f: [13, 0], g: [-12, 0], a: [22, 24], s: 8, y: -44, t: 34, o: [-8, 25], fg: 1, r: -4 },
    { h: [2, 15.4], n: [-1, 27.4], b: 3, f: [10, 0], g: [-8, 0], a: [9, 41], s: 84, e: 1, o: [-10, 18], fg: 1, y: -20, t: 14, r: 12 }];

  // ---------------------------------------------------------------- wallclash: both on the same wall, one above the other. He looks back down over his shoulder; the blades stay crossed while they run
  clip('wallclash', [70, 90, 50, 45, 50, 50, 45, 50], { contact: 1, loop: true, loopFrom: 2, snap: [0.4, 0, 0, 0, 0, 0, 0, 0], quiet: true, fast: 0.05, go: [0, 230], rise: -0.6 });
  (function () {
    function up(p, n, a, s, o, m) { return mix(p, mix({ n: [p.h[0] + n[0], p.h[1] + n[1]], b: 0.4, a: [p.h[0] + a[0], p.h[1] + a[1]], s: s, o: [p.h[0] + o[0], p.h[1] + o[1]], of: 1, e: -1, fg: 0 }, m)); }
    var j = [0, 0.5, 0.2, -0.3, 0.4, -0.2], q, i, p;
    P.wallclash = [up(P.sprint[2], [3, 7.8], [-7, 11], 120, [-4, 9], { e: 1, u: [1, 0, 1], r: 0, y: 0, t: 0 }), up(P.sprint[0], [7.4, 5], [15.6, 9.6], 33, [11, 9], { u: [1], r: 6, y: 0, t: 0 })];
    V.wallclash = [up(V.sprint[2], [3, 11], [6, 20], 60, [9, 9], { e: 1, fg: 1, r: 4, y: -20, t: -10 }), up(V.sprint[0], [6, 9.6], [-10, 7], 154, [16, 12], { e: 1, fg: 1, r: 10, y: -24, t: -44 })];
    for (i = 0; i < 6; i++) {
      P.wallclash.push(up(P.sprint[i], [7.4, 5], [15.4 + j[i], 9.4 - j[i]], 34 + j[i] * 3, [11, 9], { u: [1], r: 4 + j[i] * 4, y: 0, t: 0 }));
      V.wallclash.push(up(V.sprint[i], [5.6, 10], [-10 - j[i], 7 + j[i]], 153 + j[i] * 3, [15, 13 + j[i] * 2], { e: 1, fg: 1, r: 10, y: -24, t: -44 }));
    }
    for (q = 0; q < 2; q++) { p = q ? V : P; p.wallclash = p.wallclash.map(function (k) { k = turned(k, 90, q ? VS : PS, 0, q ? 14 : 9, q ? 8 : 4); if (q) k.w = k.a; return k; }); }
  })();

  // ---------------------------------------------------------------- bentback / bladeat: one line from his heel to your point. Held: made for a stop of the world of several seconds
  clip('bentback', [70, 110, 1300, 1500, 1300], { contact: 1, loop: true, loopFrom: 2, snap: [0.3, 0, 0, 0, 0], quiet: true, fast: 0.03, go: [-30, -10], deep: 2 });
  P.bentback = [
    { h: [1, 10], n: [-1, 18.4], b: 1, f: [6, 0], g: [-5, 0], a: [-3, 20], s: 130, e: 1, o: [7, 16], fg: 1, r: 14 },
    { h: [2.6, 10], n: [-5, 15.4], b: 3.4, f: [7, 0], g: [1, 0], a: [-15, 11.6], s: 214, o: [-16, 18], oe: 1, fg: 1, r: 50 },
    { h: [2.2, 9.8], n: [-5.6, 14.8], b: 3.4, f: [7, 0], g: [1, 0], a: [-15.6, 11], s: 212, o: [-17, 17], oe: 1, fg: 1, r: 56 },
    { h: [2.2, 9.9], n: [-5.6, 15.1], b: 3.6, f: [7, 0], g: [1, 0], a: [-15.8, 11.4], s: 214, o: [-17.2, 17.8], oe: 1, fg: 1, r: 54 },
    { h: [2.2, 9.8], n: [-5.7, 14.9], b: 3.5, f: [7, 0], g: [1, 0], a: [-15.7, 11.1], s: 213, o: [-17.1, 17.2], oe: 1, fg: 1, r: 57 }];
  V.bentback = [
    { h: [0, 14.6], n: [-2, 26], b: 1, f: [7, 0], g: [-6, 0], a: [-6, 27], s: 140, e: 1, o: [9, 25], fg: 1, r: 12 },
    { h: [2.6, 15], n: [-8.6, 21], b: 4.6, f: [8, 0], g: [3, 0], a: [-21, 16], s: 214, o: [-25, 24], oe: 1, fg: 1, r: 58 },
    { h: [2, 14.6], n: [-9.4, 20.2], b: 4.6, f: [8, 0], g: [3, 0], a: [-21.6, 15], s: 212, o: [-26, 22], oe: 1, fg: 1, r: 64 },
    { h: [2.1, 14.8], n: [-9.4, 20.6], b: 4.9, f: [8, 0], g: [3, 0], a: [-21.8, 15.6], s: 214, o: [-26.4, 23], oe: 1, fg: 1, r: 62 },
    { h: [2, 14.7], n: [-9.5, 20.3], b: 4.7, f: [8, 0], g: [3, 0], a: [-21.7, 15.3], s: 213, o: [-26.2, 22.2], oe: 1, fg: 1, r: 65 }];
  clip('bladeat', [70, 110, 1300, 1500, 1300], { contact: 1, loop: true, loopFrom: 2, snap: [0.5, 0, 0, 0, 0], fast: 0.04, go: [60, 0], deep: 2 });
  P.bladeat = [
    { h: [-3, 7.4], n: [-1, 15.6], b: 0.6, f: [8, 0], g: [-8, 0], a: [-9, 13], s: 170, u: [1], y: 20, t: -14, r: 2 },
    { h: [2, 7.4], n: [8, 14.4], b: 0.4, f: [11, 0], g: [-11.4, 0.8], a: [15.4, 17.4], s: 14, u: [1], r: 8 },
    { h: [1.6, 7.2], n: [7.4, 14.2], b: 0.2, f: [11, 0], g: [-11.4, 0.8], a: [15, 17], s: 13, u: [1], r: 6 },
    { h: [1.6, 7.3], n: [7.4, 14.4], b: 0.3, f: [11, 0], g: [-11.4, 0.8], a: [15, 17.2], s: 13.6, u: [1], r: 7 },
    { h: [1.6, 7.1], n: [7.5, 14.1], b: 0.1, f: [11, 0], g: [-11.4, 0.8], a: [15.1, 17], s: 13, u: [1], r: 5 }];
  V.bladeat = [
    { h: [-3, 13], n: [-3, 24.6], b: 1, f: [9, 0], g: [-11, 0], a: [-10, 27], s: 160, e: 1, o: [10, 24], of: 1, fg: 1, r: -2 },
    { h: [4, 11.6], n: [11.6, 20.6], b: -0.8, f: [14, 0], g: [-15, 0.8], a: [15, 18.6], s: -22, e: 1, o: [-8, 27], oe: 1, fg: 1, r: -22 },
    { h: [3.6, 11.4], n: [11, 20.4], b: -1, f: [14, 0], g: [-15, 0.8], a: [14.6, 18.4], s: -21, e: 1, o: [-9, 26.4], oe: 1, fg: 1, r: -24 },
    { h: [3.6, 11.6], n: [11, 20.7], b: -0.9, f: [14, 0], g: [-15, 0.8], a: [14.6, 18.7], s: -21.5, e: 1, o: [-9.4, 27], oe: 1, fg: 1, r: -23 },
    { h: [3.6, 11.4], n: [11.1, 20.3], b: -1.1, f: [14, 0], g: [-15, 0.8], a: [14.7, 18.4], s: -21, e: 1, o: [-9.2, 26.2], oe: 1, fg: 1, r: -25 }];

  // ---------------------------------------------------------------- airlock: a ring of two. The one is the other turned upside down, so however the picture turns, one of them stands
  clip('airlock', [80, 90, 1300, 1500, 1300], { contact: 1, loop: true, loopFrom: 2, snap: [0.3, 0, 0, 0, 0], quiet: true, fast: 0.05, go: [40, 60], deep: 2 });
  P.airlock = [
    { h: [-2, 12], n: [0, 20.4], b: 1.4, f: [5, 5], g: [-3, 3], a: [-7, 25], s: 140, e: 1, u: [1, 0, 1], r: 2 },
    { h: [-3.4, 11.4], n: [-0.6, 19.6], b: -2, f: [11, 9], g: [8, 3], a: [10.4, 23], s: 52, u: [1], r: 6 },
    { h: [-3.6, 11.4], n: [-1, 19.6], b: -2.3, f: [11.4, 9.4], g: [8.4, 3], a: [10, 23], s: 50, u: [1], r: 8 },
    { h: [-3.7, 11.5], n: [-1, 19.8], b: -2.5, f: [11.8, 10], g: [8, 3.6], a: [10, 23.2], s: 51, u: [1], r: 10 },
    { h: [-3.6, 11.4], n: [-1.1, 19.6], b: -2.4, f: [11.4, 9.6], g: [8.6, 3.2], a: [10, 23], s: 50, u: [1], r: 7 }];
  V.airlock = [
    { h: [-3, 17], n: [0, 28], b: 1.4, f: [7, 8], g: [-4, 5], a: [-8, 36], s: 140, e: -1, o: [12, 34], of: 1, fg: 1, r: 2 },
    { h: [-5, 16], n: [-1, 27], b: -3, f: [12, 13], g: [8, 6], a: [15, 24.4], s: -34, o: [-14, 33], oe: -1, fg: 1, r: 8 },
    { h: [-5.2, 16], n: [-1.4, 27], b: -3.4, f: [12.6, 13.6], g: [8.4, 6.4], a: [14.6, 24.4], s: -32, o: [-15, 32], oe: -1, fg: 1, r: 10 },
    { h: [-5.3, 16.1], n: [-1.4, 27.2], b: -3.6, f: [13, 14.2], g: [8, 6.8], a: [14.6, 24.6], s: -33, o: [-15.6, 33], oe: -1, fg: 1, r: 12 },
    { h: [-5.2, 16], n: [-1.5, 27], b: -3.4, f: [12.6, 13.8], g: [8.6, 6.6], a: [14.6, 24.4], s: -32, o: [-15.2, 32.4], oe: -1, fg: 1, r: 9 }].map(function (p) { return turned(p, 180, VS, 0, 21); });

  // ---------------------------------------------------------------- ride / undone: the long way down. What is loose goes up
  clip('ride', [90, 110, 420, 380, 420], { contact: 1, loop: true, loopFrom: 2, snap: [0.4, 0, 0, 0, 0], quiet: true, fast: 0.05, go: [0, -330], rise: 1 });
  P.ride = [
    { h: [-2, 12], n: [1, 20], b: 1, f: [6, 6], g: [-5, 4], a: [2, 28], s: -84, w: [2, 28], e: 1, u: [1, 1], r: -10 },
    { h: [-3.4, 5.6], n: [1.4, 13], b: -1.2, f: [6, 0], g: [-9.6, 0], a: [6.4, 17.6], s: -90, w: [6.4, 17.6], e: 1, u: [1, 1], r: -20 },
    { h: [-3.2, 6], n: [1.2, 13.6], b: -0.9, f: [6, 0], g: [-9.6, 0], a: [6.4, 18], s: -90, w: [6.4, 18], e: 1, u: [1, 1], r: -14 },
    { h: [-3.3, 5.8], n: [1.4, 13.3], b: -1, f: [6, 0], g: [-9.6, 0], a: [6.6, 17.9], s: -89, w: [6.6, 17.9], e: 1, u: [1, 1], r: -17 },
    { h: [-3.2, 6.1], n: [1.1, 13.7], b: -0.8, f: [6, 0], g: [-9.6, 0], a: [6.3, 18.1], s: -91, w: [6.3, 18.1], e: 1, u: [1, 1], r: -13 }];
  V.ride = [
    { h: [-2, 17], n: [1, 28], b: 1, f: [8, 8], g: [-7, 6], a: [3, 36], s: -84, w: [3, 36], e: 1, o: [-10, 32], oe: 1, fg: 1, r: -8 },
    { h: [-4.4, 8.6], n: [2, 18.6], b: -1.6, f: [9, 0], g: [-13, 0], a: [9, 23], s: -90, w: [9, 23], e: 1, o: [-12, 28], oe: 1, fg: 1, r: -20 },
    { h: [-4.2, 9], n: [1.8, 19.4], b: -1.2, f: [9, 0], g: [-13, 0], a: [9, 23.4], s: -90, w: [9, 23.4], e: 1, o: [-13, 29], oe: 1, fg: 1, r: -14 },
    { h: [-4.3, 8.8], n: [2, 19], b: -1.4, f: [9, 0], g: [-13, 0], a: [9.2, 23.2], s: -89, w: [9.2, 23.2], e: 1, o: [-12.6, 30], oe: 1, fg: 1, r: -17 },
    { h: [-4.2, 9.1], n: [1.7, 19.5], b: -1.1, f: [9, 0], g: [-13, 0], a: [8.9, 23.5], s: -91, w: [8.9, 23.5], e: 1, o: [-13.4, 29.4], oe: 1, fg: 1, r: -13 }];
  clip('undone', [110, 420, 380, 420], { loop: true, loopFrom: 1, quiet: true, fast: 0.08, go: [0, -330], rise: 1 });
  (function () {
    var p = { h: [0, 9.6], n: [-1.4, 18], b: 2.4, f: [10, 7], g: [7.4, 2], a: [11, 20], s: 40, e: 1, o: [8, 23.6], oe: 1, fg: 1, r: 24 }, v = { h: [0, 13], n: [-2, 24.4], b: 2.6, f: [14, 8], g: [10, 2], a: [14, 31], s: 20, e: 1, o: [6, 37], oe: 1, fg: 1, r: 14 };
    var F = [{ d: -36, x: 0, y: 0 }, { d: 0, x: 0, y: 0 }, { d: 2, x: 1, y: -0.8 }, { d: -1, x: -0.6, y: 0.8 }];
    function list(p, sk, cy, up_) { return F.map(function (q) { return turned(mix(p, { b: p.b + q.y * 0.3, a: [p.a[0] + q.x, p.a[1] + q.y], o: [p.o[0] - q.x, p.o[1] + q.y], f: [p.f[0], p.f[1] + q.x], g: [p.g[0], p.g[1] - q.x], s: p.s + q.x * 4 }), 104 + q.d, sk, 0, cy, up_); }); }
    P.undone = list(p, PS, 13, 0); V.undone = list(v, VS, 18, 0);
  })();

  // ---------------------------------------------------------------- sink / getup7: the whole fall arrives. For a while nobody is there. Then a head
  clip('sink', [70, 90, 160, 900, 620, 1300, 1300], { contact: 1, loop: true, loopFrom: 5, snap: [0, 0.4, 0, 0.45, 0, 0, 0], fast: 0.03, quiet: true, go: [0, -200] });
  P.sink = [
    { h: [-1, 11], n: [2, 18.6], b: 0.6, f: [5, 5], g: [-7, 5], a: [6, 23], s: -80, w: [6, 23], e: 1, u: [1, 1], r: -10 },
    { h: [-3.6, 4], n: [2.4, 9], b: -2.4, f: [5.4, 0], g: [-10, 0], a: [11.6, 12.4], s: -88, w: [11.6, 12.4], l: 11.8, u: [1], r: -52 },
    { h: [-4.4, 3.2], n: [1.8, 6.8], b: -2.8, f: [5.4, 0], g: [-10.4, 0], a: [11.4, 11.6], s: -88, w: [11.4, 11.6], l: 11, u: [1], r: -76 },
    { h: [-4.4, 3.4], n: [1.7, 7.3], b: -2.7, f: [5.4, 0], g: [-10.2, 0], a: [11.4, 11.8], s: -88, w: [11.4, 11.8], l: 11.2, u: [1], r: -72 },
    { h: [-4.4, 3.6], n: [1.5, 8], b: -2.4, f: [5.4, 0], g: [-10.2, 0], a: [11.4, 11.8], s: -88, w: [11.4, 11.8], l: 11.2, u: [1], r: -62 },
    { h: [-4.2, 4.4], n: [0.4, 11.2], b: -1, f: [5.4, 0], g: [-10.2, 0], a: [11.4, 12], s: -88, w: [11.4, 12], l: 11.4, u: [1], r: 12 },
    { h: [-4.2, 4.2], n: [0.5, 10.8], b: -1.2, f: [5.4, 0], g: [-10.2, 0], a: [11.4, 12], s: -88, w: [11.4, 12], l: 11.4, u: [1], r: 9 }];
  V.sink = [
    { h: [-1, 15], n: [2, 26], b: 0.8, f: [7, 7], g: [-10, 7], a: [8, 27], s: -80, w: [8, 27], e: 1, o: [-12, 32], oe: 1, fg: 1, r: -10 },
    { h: [-5, 6.4], n: [5, 12.6], b: -3.4, f: [8, 0], g: [-15, 0], a: [13.6, 10.6], s: -86, w: [13.8, 10.6], l: 9, o: [9, 0.8], of: 1, fg: 1, r: -50 },
    { h: [-5.4, 5], n: [5.6, 9.6], b: -4, f: [8, 0], g: [-15.6, 0], a: [13.8, 9], s: -86, w: [14, 9], l: 7.4, o: [9, 0.8], of: 1, fg: 1, r: -72 },
    { h: [-5.4, 5.4], n: [5.4, 10.4], b: -3.8, f: [8, 0], g: [-15.4, 0], a: [13.8, 9.4], s: -86, w: [14, 9.4], l: 7.8, o: [9, 0.8], of: 1, fg: 1, r: -68 },
    { h: [-5.4, 5.6], n: [5, 11.4], b: -3.4, f: [8, 0], g: [-15.4, 0], a: [13.8, 9.6], s: -86, w: [14, 9.6], l: 8, o: [9, 0.8], of: 1, fg: 1, r: -56 },
    { h: [-5.4, 6.6], n: [4, 15], b: -1.6, f: [8, 0], g: [-15.4, 0], a: [13.8, 10], s: -86, w: [14, 10], l: 8.4, o: [9, 0.8], of: 1, fg: 1, r: 8 },
    { h: [-5.4, 6.4], n: [4.2, 14.5], b: -1.9, f: [8, 0], g: [-15.4, 0], a: [13.8, 9.8], s: -86, w: [14, 9.8], l: 8.2, o: [9, 0.8], of: 1, fg: 1, r: 5 }];
  clip('getup7', [260, 420, 300, 420, 520, 380, 420], { quiet: true, fast: 0.16 });
  P.getup7 = [
    { h: [-4.2, 4.4], n: [0.4, 11.2], b: -1, f: [5.4, 0], g: [-10.2, 0], a: [11.4, 12], s: -88, w: [11.4, 12], l: 11.4, u: [1], r: 8 },
    { h: [-3, 4.4], n: [3, 11], b: -2, f: [5.4, 0], g: [-9.4, 0], a: [11.4, 11.6], s: -86, w: [11.4, 11.6], l: 11, u: [1, 1], r: -34 },
    { h: [-1.6, 7.8], n: [4.4, 14], b: -1.8, f: [5.4, 0], g: [-8.4, 0], a: [11.4, 12.4], s: -85, w: [11.4, 12.4], l: 11.8, u: [1, 1], r: -28 },
    { h: [-3, 4.6], n: [2.2, 9.4], b: -2.6, f: [5.4, 0], g: [-8.4, 0], a: [11.4, 11.6], s: -90, w: [11.4, 11.6], l: 11, u: [1], r: -60 },
    { h: [-0.4, 8.8], n: [4.6, 15.4], b: -2, f: [5.4, 0], g: [-6, 0], a: [11.2, 13], s: -86, w: [11.2, 13], l: 12.4, u: [1], r: -30 },
    { h: [-0.6, 9.6], n: [2.6, 17.4], b: -1.2, f: [5.4, 0], g: [-5.6, 0], a: [9, 13.4], s: -66, u: [1], r: -18 },
    { h: [-0.4, 10.4], n: [1.4, 18.8], b: -0.5, f: [5.6, 0], g: [-5.4, 0], a: [7.6, 11.2], s: -40, u: [1], r: -5 }];
  V.getup7 = [
    { h: [-5.4, 6.6], n: [4, 15], b: -1.6, f: [8, 0], g: [-15.4, 0], a: [13.8, 10], s: -86, w: [14, 10], l: 8.4, o: [9, 0.8], of: 1, fg: 1, r: 6 },
    { h: [-4.4, 6.4], n: [6, 14], b: -3, f: [8, 0], g: [-14, 0], a: [13.8, 10.6], s: -86, w: [14, 10.6], l: 9, o: [12.6, 13], of: 1, r: -40 },
    { h: [-3, 10], n: [6, 18.6], b: -2.8, f: [8, 0], g: [-12, 0], a: [13.8, 13], s: -86, w: [14, 13], l: 11.4, o: [12.8, 15.4], of: 1, r: -34 },
    { h: [-4, 7.4], n: [6, 15], b: -3.4, f: [8, 0], g: [-12, 0], a: [13.8, 11], s: -89, w: [14, 11], l: 9.4, o: [12.8, 13.4], of: 1, r: -54 },
    { h: [-1, 12.6], n: [6.4, 22], b: -2.8, f: [8, 0], g: [-8, 0], a: [13.8, 17], s: -86, w: [14, 17], l: 15.4, o: [12.8, 19.4], of: 1, r: -30 },
    { h: [-0.6, 14.6], n: [3, 25.4], b: -1.2, f: [7, 0], g: [-7, 0], a: [12, 20], s: -70, o: [10, 22], of: 1, r: -16 },
    { h: [-0.4, 16], n: [0.6, 27.6], b: 0.2, f: [6, 0], g: [-6, 0], a: [11, 18], s: -52, o: [-6, 17], r: -2 }];

  // ================================================================ between the blows: two people, and not two fighters
  // seq: poses as one line of text, a blank between two: 'h1,2n3,4r5' is { h: [1, 2], n: [3, 4], r: 5 }, '=' the base T as it is; without a sign it differs from the base, with + from the pose before it
  function seq(s, T) { var o; return s.split(' ').map(function (q) { o = mix(q[0] === '+' ? o : T, {}); q.replace(/([a-z]+)([-.\d,]+)/g, function (_, k, v) { o[k] = v.indexOf(',') < 0 ? +v : v.split(',').filter(String).map(Number); }); return o; }); }
  // tall: a pose of yours worn by one who is half again as high. meet: the point of B's skeleton that lies on point p of A's, the two D apart and face to face (up, out: moved on by so many units)
  function tall(p, o) {
    var r = mix(p, {}), k, q = 'hnaowfg', x; for (k = 0; k < 7; k++) if ((x = p[q[k]])) r[q[k]] = k > 4 ? [x[0] * 1.5, x[1] * 1.6] : [x[0] * 1.3, x[1] < 11.5 ? x[1] * 1.5 : 17.25 + (x[1] - 11.5) * 1.22];
    return o ? mix(r, o) : r;
  }
  function talls(L, o) { return L.map(function (p, i) { return tall(p, o && o[i]); }); }
  function meet(D, sa, p, sb, out, up) { return [(D - p[0] * sa[0] + (out || 0)) / sb[0], (p[1] * sa[1] + (up || 0)) / sb[1]]; }
  // the hands of L go where the others' are: wherever a pose has none of its own
  function join(L, to, D, sa, Q, from, sb, out, up) { return L.map(function (p, i) { var o = {}; if (!p[to]) o[to] = meet(D, sa, Q[i][from], sb, out, up); return mix(p, o); }); }
  // the sword v units out of the scabbard, the hand on it (the line of the scabbard: see scabbard in rig7.js)
  function drawn(p, v, sk, whole) { return mix(p, { a: [p.h[0] + (4.4 + v * 0.906) / sk[0], p.h[1] + (2 + v * 0.423) / sk[1]], s: 205, l: v * whole, in: 1 }); }
  function duo(a, b, durs, o, fast) { o.quiet = true; o.fast = fast; clip(a, durs, o); clip(b, durs, o); }
  var T;

  clip('stand', [900, 800, 900, 800], { loop: true, quiet: true, fast: 0.16 });
  T = seq('h-.9,11.4n-.7,20.6b.5f-.8,0g3.8,0k1,1a-3.6,9.4s212o3,9.8r0')[0];
  P.stand = seq('= n-.6,20.3o3,9.6r-2 n-.6,20.1a-3.6,9.2o3,9.4r-3 n-.6,20.3r-1', T);
  V.stand = talls(P.stand);

  // six drawings: heel, over it, push; the same on the other leg. The foot on the floor goes back at one speed (even), and that is the speed he walks at
  clip('walk', [117, 116, 117, 117, 116, 117], { loop: true, even: 1, feet: 1, quiet: true, fast: 0.14, go: [40, 0] });
  function steps(w, m) {                                   // w: half a step; m(k, s): the body in drawing k of 3; s: how far the arms go against the legs
    var L = [], i, k, a, b, q; for (i = 0; i < 6; i++) { k = i % 3; a = [w - k * w * 2 / 3, [0.5, 0, 0.6][k]]; b = [[-w, -w * 0.3, w * 0.62][k], [1.7, 2.6, 2][k]]; q = m(k, [1, 0.35, -0.6][k] * (i < 3 ? 1 : -1)); q.f = i < 3 ? a : b; q.g = i < 3 ? b : a; L.push(q); } return L;
  }
  function short(L) { L.forEach(function (p) { p.f[0] *= 0.76; p.g[0] *= 0.76; }); return L; }
  P.walk = steps(5.3, function (k, s) { return { h: [0.2, [10.5, 11.3, 11.1][k]], n: [1.6, [19.4, 20.3, 20.1][k]], b: -0.2, a: [-3.4 - s * 2.6, 9.8 + M.abs(s) * 0.5], s: 208 - s * 5, o: [2.4 + s * 5.4, 10.4 + M.abs(s)], y: -7 * s, t: 6 * s, r: -2 }; });
  V.walk = short(talls(P.walk));

  clip('stalk', [167, 166, 167, 167, 166, 167], { loop: true, even: 1, feet: 1, quiet: true, fast: 0.14, go: [22, 0] });
  P.stalk = steps(4.2, function (k, s) { return { h: [-0.4, [8.7, 9.3, 9.1][k]], n: [2.4, [16.6, 17.3, 17.1][k]], b: -0.8, a: [9.4, 13 + k * 0.4], s: 24, u: [1], y: -4 * s, t: 4 * s, r: -10 }; });
  V.stalk = short(talls(P.stalk, [0, 1, 2, 0, 1, 2].map(function (i) { return { u: [0], a: [12.6, 19.4 + i * 0.4], s: 14, o: [-7, 21], oe: 1, fg: 1, r: -4 }; })));

  clip('turnaway', [170, 160, 200, 1500, 1500], { loop: true, loopFrom: 3, feet: 2, quiet: true, fast: 0.1 });
  T = seq('h.6,11.3n.2,20.4b-.2f-2.2,0g2,0k-1,-1a-3.6,9.4s214sb1o3.6,9.6y176t0r4')[0];
  P.turnaway = seq('y16t30', P.stand[0]).concat(seq('h0,10.8n0,19.6f3,0g-2,1.4k1,1y74t-34sb0r-4 y140t-10n.2,20r0 = n.3,20.1r7', T));
  V.turnaway = talls(P.turnaway);

  clip('lookhands7', [240, 320, 1200, 460, 1500], { loop: true, loopFrom: 2, quiet: true, fast: 0.16 });
  T = seq('h-.6,11.2n.8,19.8b-.9f2.6,0g-2.6,0a7,13.2s0l0in2o10.4,14.8of1fg2y14t4r-28q.6,-.8')[0];
  P.lookhands7 = seq('a2,9o5,9.6n0,20.6b0r-6q0,0 a6.4,11.4o9.6,12.6r-16 = a7.6,14.2o9.6,13.8r-30 n.8,19.6', T);
  V.lookhands7 = talls(P.lookhands7).map(function (p) { p.r *= 0.7; return p; });

  clip('sheathe7', [260, 260, 200, 520, 260], { quiet: true, fast: 0.16 }); clip('draw7', [200, 260, 90, 260, 420], { quiet: true, fast: 0.1, snap: [0, 0.3, 0.2, 0, 0] });
  function belt(sk, f, B, off) {                                // up before him, laid to the mouth, in, home, the hand away
    var h = f(seq('h-.4,11.2n.4,20.2b-.4f3,0g-2.8,0a0,0o4.4,11.4of1y-30t24r-16')[0]);
    return [f(seq('h-.5,11.2n0,20.4f3,0g-2.8,0a8,16s84o2.6,11in1r-2')[0]), drawn(h, 10.6 * B, sk, off), drawn(h, 5.4 * B, sk, off), drawn(mix(h, { r: -10 }), 1, sk, 0), mix(h, f(seq('a-3,9.4l0s205in2o3,9.8of0y0t0b.2r0')[0]))];
  }
  function same(p) { return p; }
  P.sheathe7 = belt(PS, same, 1, 0.68); V.sheathe7 = belt(VS, tall, 1.5, 0.56);
  P.draw7 = P.sheathe7.slice().reverse(); V.draw7 = V.sheathe7.slice().reverse(); P.draw7[4] = P.stand[0]; V.draw7[4] = V.stand[0];

  clip('backwall', [120, 160, 1700, 260, 900, 240, 1500], { loop: true, loopFrom: 2, feet: 3, quiet: true, fast: 0.07 });
  T = seq('h0,11.4n0,20.4b0f-1.9,0g1.9,0k-1,1a-6.6,7.9e1s270l0in2o6.6,7.9oe-1of1fg2y50t8r0')[0];
  P.backwall = seq('h0,10n.6,18.4y20a-5,12o8,12 n0,20.8 = t-44r-3 t-44r-3 = n0,20.2r3', T);
  V.backwall = talls(P.backwall);

  // ---------------------------------------------------------------- hand on arm. The one's hand is where the other's wrist is: meet
  duo('pushaside', 'pushed', [90, 80, 150, 420, 260], { contact: 1, snap: [0.3, 0, 0, 0, 0] }, 0.05);
  T = seq('a-5,9.4s200of1fg1')[0];
  P.pushaside = seq('h-1,10.6n.8,19.4b-.2f5,0g-5,0o6,16r-4 h2.6,10n5.6,18.6f8,0g-7,.5o18,20.6r-2 h3.6,10.6n7,19.4f8.6,0g-6.6,.8o19,23r6 +h4,10.8n7.4,19.8g-6,.8o19.2,23.8r10 h2,10.8n3,19.8f5.6,0g-4,0o8.4,15r0', T);
  V.pushaside = seq('h-1,14.6n1,25.6f7,0g-8,0a-8,16s208o8,23of1fg1r-4 +h3,12.6n7.4,22.6b-.4f13,0g-11,.6a-7,15s204o15.2,13r-14 +h4,11n9.4,20b-1a-8,16s200o15,9.4r-24 +h4,10.6n9.6,19.4b-1.2a-8.4,16.4s198o14.8,8.6r-26 h2,13.6n4.6,24f9,0g-8,0a-7,15s206o11,20of1r-6');
  V.pushed = join(seq('h0,14.6n2,25.4f8,0g-8,0a13,20s14o-6,21fg1r-4 h-.6,14.4n0,25.2b.6f8,0g-8,0s40o-7,22fg1r4 +h-3,14.6n-3.6,25b1.4f8,.8g-10,0e1s84o-12,22oe1r12y-24t14 +h-4,14n-5.4,24b1.6f7,1g-12,0s112o-15,20r16y-34t22 h-3,13n-1.6,23.4b-.6f7,0g-11,0a5,24s96o-6,16fg1r-4'), 'a', 42, PS, P.pushaside, 'o', VS, -1, 2.3);
  P.pushed = join(seq('h-.6,10.2n1.4,18.8b-.2f5.6,0g-5.6,0a11.6,16s14o-3,12r-4 h-.4,9.8n2,18b-.4f6,0g-6,0s-8o-4,14fg1r-8 +h-.4,8.8n4,15.8b-1.4f7,0g-8.6,.8s-24o-6,18oe1r-18 +h-.2,8.4n4.8,14.8b-1.8g-9,1.2s-18o-7,18r-24 h-1.6,9.4n.4,17.8b-.6f6,0g-8,0a6,10s-30u1,r-8'), 'a', 40, VS, V.pushaside, 'o', PS, -2.3, -1.4);

  duo('graspwrist', 'wristheld', [80, 90, 700, 800, 700], { contact: 1, loop: true, loopFrom: 2, snap: [0.4, 0, 0, 0, 0] }, 0.05);
  T = seq('h.6,10n3,18.8b.4f6,0g-7,0a-7,10s206of1o12.6,23r14')[0];
  P.graspwrist = seq('o4,15h-1,10.6n0,19.4fg1r4 = h.4,9.5n2.6,18o12.4,22.2 h.6,9.8n2.8,18.5o12.6,22.8r16 h.4,9.6n2.6,18.1o12.4,22.4', T);
  V.wristheld = join(seq('h-2,14.6n-1,25b1f8,0g-10,0a-3,35e1s150o9,26of0fg1r0 h-1.6,14.6n.6,25b-.8f8,0g-10,0e1s105o7,18of0fg1r-16 +h-2,14.6s100 +h-1.6,14.6s105 +h-2,14.6s100'), 'a', 32, PS, P.graspwrist, 'o', VS, -2, 2.4);
  T = seq('h0,16.4n1,27.6b.2f6,0g-6,0a-8,17s212of1o14.2,21.4r-12')[0];
  V.graspwrist = seq('o8,20fg1 = o14,21.8n.6,27.8 o14,22.1n.5,28r-8 o14,21.9n.6,27.8', T);
  P.wristheld = join(seq('h0,9.6n1,17.6b0f7,0g-7,0a-4,24e1s140o6,20of0fg1r0 h0,9.6n3,17.6b.8f7,0g-7,0e1s118o8,13of0fg1r14 +h1.6,11.4n3,20f3.4,1.1g-4,1.1s112 +s118 +s112'), 'a', 32, VS, V.graspwrist, 'o', PS, -1.4, 1.6);

  // ---------------------------------------------------------------- a hand held out, and one that takes it
  duo('offhand', 'takehand', [260, 420, 160, 300, 380, 900], { contact: 2 }, 0.14);
  T = seq('a-5,9s206of1')[0];
  P.offhand = seq('h-.6,11n1,19.8f4,0g-4,0o4,12r-10 h-1.4,9.4n4.4,16.8b-1f6,0g-6,0o13.4,13.4fg1r-20 h-1.4,9n4.8,16.2b-1f6,0g-6,0o14,12.6r-22 +h-4.4,8n-2,16.6b1g-7,0o9.6,15r-4 h-1,10.8n-.4,19.8b.4f4.6,0g-4.6,0o10.6,16.6r6 h-.6,11.2n.4,20.2f4,0g-4,0o12.4,16.4r8', T);
  V.takehand = join(seq('h-3,3.8n-7,14.4b-1.4f10,0g5,0k1,1a-14,1.4s180o2,7of1r-26 h-3,3.8n-6.4,14.8b-1f10,0g5,0a-14,1.4s180o4,9of1fg1r14 h-2.6,4n-3.6,14.8b-1.6f9,0g2,0a-13,1.6s180of1r10 +h-.6,8.6n5,17.4b-1.8f6,0g-5,0a-9,9s194r-4 +h0,15n3,25.4b-.6f5,0g-6,0a-7,16s208r-14 h0,16.8n2.4,27.4f4,0g-4,0a-5.6,17s212of1r-14'), 'o', 38, PS, P.offhand, 'o', VS, 0.6);
  T = seq('a-7,16s212of1')[0];
  V.offhand = seq('h-.4,16.8n1,27.8f5,0g-5,0o5,19r-14 h-2.4,14n6.4,22.8b-1.4f8,0g-8,0o14.4,11fg1r-26 h-2.4,13.4n7.2,21.8b-1.4f8,0g-8,0o15,9.8r-28 +h-4,13.6n-.4,24b.6g-9,0o11.6,13.4r-14 h-1,16.4n.4,27.4f6,0g-6,0o12,16.4r-14 +h-.4,17n.6,28f5,0g-5,0o12.2,16.2', T);
  P.takehand = join(seq('h-3,2.8n-5,10.8b-1.4f6.6,0g3,0a-10,1.4s180o1,6of1r-34 +n-4.6,11.4b-1o4,8fg1r22 h-2.4,3n-1.8,11.4b-1f6.4,0g1.6,0a-9,1.6s180of1r18 +h0,6.6n4,13.8b-1.2f4.6,0g-4,0a-7,6s192r8 +h.4,10.4n2.4,19b-.2f3.6,0a-5,9s206r12 h-.4,11.3n.4,20.4f3.2,0g-3,0a-4,9.4s210of1r12'), 'o', 36, VS, V.offhand, 'o', PS, 0.6);

  // ---------------------------------------------------------------- caught, and let down: his arm is under your back all the way
  duo('hold', 'held7', [90, 120, 500, 600, 600, 1300, 1300], { contact: 1, loop: true, loopFrom: 5, snap: [0.3, 0, 0, 0, 0, 0, 0] }, 0.05);
  T = seq('a-8,7s190of1')[0];
  P.hold = seq('h0,9.8n4,18f9,0g-7,0o14,18fg1r-4 h3.4,9n8,17.4f10,0g-8,0o21,20.6r-6 +h1.4,7.8n7.4,15.2b-.4g-8.4,0o21,17r-12 +h1,6n7.2,13b-.8a-8,5s184o20.6,12.4r-20 h.4,4.8n7.2,11.4b-1f9.6,0g-8.6,0a-8,2.4s181o20.2,7r-28 +n7.4,11.1r-31 +n7.2,11.5r-29', T);

  V.held7 = seq('h0,14n-2,25b1f8,0g-2,0a2,28s60o6,26fg1r14 +h2,14n-5.6,23.6b2g3,0a-4,14s200o-10,14oe1r34 +h2.4,11.6n-6.6,19.4b1.4f9,0g4,0a-10,9s192o-13,8r46 +h2.6,7.4n-7,15b.8f10,0g5,0a-10,5s184o-15,4r54 +h2.6,3.8n-7.4,11b1g5.6,0a-10,1.6s180o-17,1r60 +n-7.4,10.8r62 +n-7.4,11.1r58');
  T = seq('a-11,13s200of1')[0];
  V.hold = seq('h-1,14.4n4,24.6f10,0g-9,0o15,20fg1r-8 h0,12.6n6.8,21.8b-.6f11,0g-11,0o18,11.6r-18 +h-.6,11n7,19.4b-1g-12,0o18,9.4r-24 +h-1,9n7.4,16.6b-1.4g-13,0a-11,9s192o18,6r-32 +h-1.4,7.4n8,14b-1.8g-14,0a-11,6s187o17.4,4.4r-42 +n8.2,13.6r-46 +n8,14.2r-43', T);

  P.held7 = seq('h0,9.6n-1.6,18b.8f6,0g-2,0a2,21s60o5,19fg1r14 +h1.6,9.4n-4,16.8b1.6f6.4,0g2,0a-4,10s200o-7,10oe1r30 +h2,7.6n-5,13.6b1f7.4,0g3,0a-8,6s190o-10,6r42 +h2,5n-5.4,11b.6f8,0g4,0a-8,2.4s182o-11,2.4r52 +h2,2.8n-5.6,8.8b.8f7,0a-7,1.4s180o-12.6,1r60 +n-5.6,8.6r62 +n-5.6,8.9r57');

  // ---------------------------------------------------------------- no weight, and all of it on one hand
  clip('float', [900, 1000, 900, 1000], { loop: true, quiet: true, fast: 0.4, drift: 0.55, rise: 1 });
  T = seq('n.6,20.8f5,3g-5,4a-9,15.6s196o11,18r14 n.4,21f6.6,4.4g-6.4,5a-10,18s184o11.6,20.6r20 n.4,21f7.4,6g-7.6,6a-10,21s172o11,23.6r26 n.4,21f6,4.6g-6.6,4.6a-10,18.4s186o12,21r18');
  function adrift(sk, f) { return T.map(function (p, i) { return turned(f(mix(p, { h: [0, 12], b: 1.6, k: [1, -1], e: 1, oe: 1, fg: 1, y: -8 * (i % 3) })), [16, 21, 26, 21][i], sk, 0, 12 * sk[1] / 1.42); }); }
  P.float = adrift(PS, same); V.float = adrift(VS, tall);
  // the rope: 6 units before him. Hand and foot go down it together with the whole of him going up; first the foot takes a new hold, then the hand
  clip('onstring', [250, 250, 250, 250], { loop: true, even: 1, quiet: true, fast: 0.12, go: [0, 40] });
  function climb(sk, top, foot, p) { return [0, 1, 2, 3].map(function (i) { var u = i / 3, s = 4; return mix(p(u, i), { o: [7.4 / sk[0], (top - i * s) / sk[1]], of: 1, g: [4 / sk[0], (foot - (i + 2) % 4 * s) / sk[1]] }); }); }
  P.onstring = climb(PS, 37, 13.6, function (u, i) { return { h: [-3.4, 11 - [0, -0.6, 0.6, 0.6][i]], n: [-6 + u * 1.4, 18.4 + u], b: 1 - u, f: [-6 + u * 3, 3 + u * 3], k: [1, 1], a: [-11, 14 - u], e: 1, s: 214 + u * 8, r: 16 - u * 8 }; });
  V.onstring = climb(VS, 61, 21, function (u, i) { return { h: [-3.8, 16.4], n: [-6 + u * 1.6, 26.4 + u], b: 1 - u, f: [-9 + u * 4, 4 + u * 4], k: [1, 1], a: [-17, 20 - u], e: 1, s: 214 + u * 8, r: 12 - u * 6 }; });

  // ---------------------------------------------------------------- the third body's great arm (its u: wrist x, wrist y, angle, curl) goes where the off hand of these poses goes
  (function () {
    var T = G.TWEAK.k3 = {}, HOLD = { catch: [0.5, 0.1, 0.6, 0.72, 0.68], hurl: [0.6, 0.6, 0.6, 0.05, 0.3] }, TOUCH = { pushaside: 0.2, graspwrist: 0.6, offhand: 0.35, takehand: 0.4, hold: 0.2, onstring: 0.7 }, k;      // TOUCH: his palm is where the others have their hand, nine units before his wrist
    function great(name) {
      return V[name].map(function (p, i) {
        var o = p.o || [p.h[0] + 6, p.h[1] + 4], sx = p.n[0] * VS[0] + 4, sy = p.n[1] * VS[1] - 3, dx = o[0] * VS[0] - sx, dy = o[1] * VS[1] - sy, d = M.sqrt(dx * dx + dy * dy) || 1, y, floor;
        if (TOUCH[name]) { d = M.max(9, d - 8) / d; dx *= d; dy *= d; } else if (d > 14) { d = M.min(32, d * 1.2) / d; dx *= d; dy *= d; } y = sy + dy; floor = y < 7;
        return { u: [sx + dx, floor ? 6.3 : y, floor ? -12 : M.atan2(dy, dx) / RAD, TOUCH[name] ? i || name === 'onstring' ? TOUCH[name] : 0.1 : HOLD[name] ? HOLD[name][i] : floor ? 0.25 : 0.12], fg: floor ? 1 : 0.4 };
      });
    }
    for (k in G.EXTRA) T[k] = great(k);
    G.TWEAK.k5 = { catch: [null, { oe: -0.3 }, { oe: -0.3 }, { oe: -0.3 }, { oe: -0.3 }], hurl: [{ oe: -0.3 }, null, null, { oe: -0.3 }, null] };      // his arms are long: keep the holding one straight
  })();

  // the fourth body has your bones and his part: upside down in the airlock, above you on the wall; hand on arm he plays the other's pose, cut down to his size
  function small(p, o) {
    var r = mix(p, {}), k, q = 'hnaofg', x; for (k = 0; k < 6; k++) if ((x = p[q[k]])) r[q[k]] = k > 3 ? [x[0] / 1.5, x[1] / 1.6] : [x[0] / 1.3, x[1] < 17.25 ? x[1] / 1.5 : 11.5 + (x[1] - 17.25) / 1.22]; return mix(r, o);
  }
  function hand4(L, D, M_, from, to, out, up, cut) { return L.map(function (p, i) { var q = M_[i][from], o = {}; if (q && i) o[to] = meet(D, PS, q, PS, out, up); return cut ? small(p, o) : o; }); }
  G.TWEAK.k4 = {
    pushed: hand4(V.pushed, 34, P.pushaside, 'o', 'a', -1, 2, 1).map(function (p, i) { return i < 4 ? p : mix(p, { a: [4, 17] }); }), wristheld: hand4(V.wristheld, 28, P.graspwrist, 'o', 'a', -2, 2, 1), takehand: hand4(P.takehand, 33, P.offhand, 'o', 'o', 0.6, 0),
    pushaside: hand4(V.pushaside, 36, P.pushed, 'a', 'o', 2, 1, 1), graspwrist: hand4(V.graspwrist, 26, P.wristheld, 'a', 'o', 1.4, -1.6, 1), offhand: hand4(P.offhand, 33, P.takehand, 'o', 'o', 0.6, 0),
    hold: V.hold.map(function (p) { return { o: [18, p.o[1] * 1.17] }; }),
    airlock: P.airlock.map(function (p, i) { return turned(mix(p, { a: [i ? 11.4 : -7, i ? 15.6 : 25], e: i ? -1 : 1, s: i ? -32 - i % 2 : 140, u: [0, 0, i ? 0 : 1], o: [-9, 20], oe: 1, fg: 1 }), 180, PS, 0, 15); }),
    wallclash: P.sprint.slice(2, 3).concat(P.sprint.slice(0, 1), P.sprint).map(function (p) { var k = turned(mix(p, { n: [p.h[0] + 6.4, p.h[1] + 5.8], b: 0.4, a: [p.h[0] - 8, p.h[1] + 3], e: 1, s: 154, o: [p.h[0] + 13, p.h[1] + 9], of: 1, fg: 1, r: 6, y: -20, t: -30 }), 90, PS, 0, 9, 4); k.w = k.a; return k; })
  };

  // ================================================================ the fall. Nobody falls like another: each body has its own chain of drawings, by its weight and by what holds it together.
  // hit 3: the head, folded round the blow (held while he is driven back), caught. launch 5: folded, two of flight with the limbs behind the hips, the turn, reaching for the floor.
  // tumble 5: what touches first, over it, the slide, a knee, a breath. The steel is always the last thing to arrive: it points back to where the blow came from, until the floor takes it.
  // The sign of F, for every body: low, and the whole blade out behind him, clear of the cloth.
  var OWN = G.OWN;
  // small and stubborn: a jack-knife, over his shoulder, and he digs himself in with one hand
  OWN.ash7 = OWN.k4 = {
    hit: [
      { h: [-0.6, 9.6], n: [-3.4, 17], b: 1.6, f: [5, 0], g: [-5, 0], a: [8, 15], s: 8, o: [7, 17], oe: 1, fg: 1, r: 26, q: [-0.8, 0] },
      { h: [-6, 8.4], n: [0.4, 14.4], b: -2.8, f: [5.4, 0], g: [1, 0], a: [9.4, 12.6], s: -18, o: [8.4, 9.4], of: 1, fg: 1, r: -42, q: [0.8, -0.6] },
      { h: [-3.6, 7.2], n: [1.8, 14], b: -1.6, f: [7, 0], g: [-9.4, 0], a: [9, 8.4], s: -30, o: [3, 7], of: 1, r: -20 }],
    launch: [
      { h: [-5, 11], n: [0.6, 16], b: -3.2, f: [6, 5], g: [3.4, 2.4], a: [10.4, 14], s: -12, o: [9, 10.4], of: 1, fg: 1, r: -48, q: [1, -0.8] },
      { h: [-5, 13], n: [-1.4, 18.6], b: -3.2, f: [5.6, 13.4], g: [4.6, 9.6], a: [11, 13.4], s: 4, o: [10, 9.6], of: 1, fg: 1, r: -24, q: [0.8, -0.4] },
      { h: [-2, 15], n: [-8, 14.8], b: -1.6, f: [7.4, 19.6], g: [7.6, 15], a: [2.6, 14], s: -16, o: [1, 20], oe: 1, fg: 1, r: 62 },
      { h: [0, 14.4], n: [-7.4, 9.8], b: -2, f: [4.6, 23], g: [8, 20], a: [1.6, 6.8], s: -34, o: [-13, 9], oe: 1, fg: 1, r: 112 },
      { h: [-0.4, 12.4], n: [-5.4, 5.6], b: -3, f: [-1.6, 21.6], g: [4.4, 20.4], a: [4.6, 6], s: -12, o: [-10.4, 1.4], fg: 1, r: 146 }],
    tumble: [
      { h: [-0.6, 10.6], n: [-4, 4.9], b: -3.2, f: [-3, 19.6], g: [2.4, 18.6], a: [5, 5], s: -6, o: [-9.6, 0.8], fg: 1, r: 158, q: [0, 1] },
      { h: [-6, 10.4], n: [-1.4, 5.8], b: -3.2, f: [-13, 5.4], g: [-10.6, 11.6], a: [7.6, 3.4], s: 2, o: [4, 0.8], of: 1, fg: 1, r: 218, q: [1, 1] },
      { h: [-6, 4.6], n: [1.6, 8.6], b: -2, f: [-2.6, 0], g: [-13.4, 0], a: [9.4, 6], s: 6, o: [6, 0.8], of: 1, fg: 1, r: -38 },
      { h: [-4.4, 4.2], n: [2.4, 10.4], b: -1.6, f: [5, 0], g: [-11.6, 0], a: [-6.6, 7.6], s: 196, o: [7.4, 0.8], of: 1, fg: 1, r: -14 },
      { h: [-4.4, 3.8], n: [2.6, 9], b: -2.2, f: [5, 0], g: [-11.6, 0], a: [-6.4, 6], s: 188, o: [7.4, 0.8], of: 1, fg: 1, r: -40, q: [0.4, -0.6] }],
    tell_F: [
      { h: [-0.4, 9.6], n: [0.8, 17.8], f: [5, 0], g: [-5.4, 0], a: [-2, 9], s: 226, o: [7, 12], y: 6 },
      { h: [-0.6, 7.8], n: [2, 15.4], b: -0.4, f: [8, 0], g: [-8, 0], a: [-9, 10], s: 202, o: [9, 11], of: 1, y: 16, t: -10, r: -8 },
      { h: [-0.6, 6], n: [3, 13], b: -0.8, f: [10, 0], g: [-9.6, 0], a: [-11.4, 9.6], s: 186, o: [11.6, 9.4], of: 1, fg: 1, y: 20, t: -14, r: -12, gl: 0.3 },
      { h: [-0.6, 6.4], n: [2.8, 13.6], b: -0.6, f: [10, 0], g: [-9.6, 0], a: [-11.2, 10.2], s: 188, o: [11.6, 10], of: 1, fg: 1, y: 20, t: -14, r: -10, gl: 1 },
      { h: [-0.6, 6.2], n: [2.9, 13.3], b: -0.7, f: [10, 0], g: [-9.6, 0], a: [-11.3, 10], s: 188, o: [11.6, 9.7], of: 1, fg: 1, y: 20, t: -14, r: -11, gl: 0.35 }]
  };
  // the sign of F for all the tall ones: a long low step, and the blade drawn out behind
  var LOWF = [
    { h: [-0.6, 14.6], n: [0.8, 25.4], f: [6, 0], g: [-6, 0], a: [-3, 15], s: 228, o: [8, 19], of: 1, l: 20, sb: 0, y: 8, t: 0, e: -1 },
    { h: [-0.8, 11.6], n: [2.8, 21.6], b: -0.4, f: [10, 0], g: [-10, 0], a: [-11, 15], s: 204, o: [11, 17], of: 1, fg: 1, l: 20, sb: 0, y: 16, t: -8, e: -1, r: -4 },
    { h: [-1, 9.2], n: [4, 18.6], b: -0.8, f: [13, 0], g: [-13, 0], a: [-14, 14], s: 188, o: [14, 14.6], of: 1, fg: 1, l: 20, sb: 0, y: 20, t: -12, e: -1, r: -7, gl: 0.3 },
    { h: [-1, 9.8], n: [3.7, 19.4], b: -0.6, f: [13, 0], g: [-13, 0], a: [-13.8, 14.8], s: 190, o: [14, 15.4], of: 1, fg: 1, l: 20, sb: 0, y: 20, t: -12, e: -1, r: -6, gl: 1 },
    { h: [-1, 9.6], n: [3.8, 19.1], b: -0.7, f: [13, 0], g: [-13, 0], a: [-13.9, 14.5], s: 190, o: [14, 15], of: 1, fg: 1, l: 20, sb: 0, y: 20, t: -12, e: -1, r: -6, gl: 0.35 }];
  function sign(all, rows) { return LOWF.map(function (p, i) { return mix(mix(p, all || {}), rows && rows[i] || {}); }); }
  V.tell_F = LOWF;
  // heavy cloth: he sits down in the air, comes down on his back, and the mantle comes down on him
  OWN.k1 = {
    hit: [
      { h: [0, 14.6], n: [-4.6, 25], b: 2.2, f: [6, 0], g: [-6, 0], a: [11, 22], s: 4, o: [9, 27], oe: 1, fg: 1, r: 30, q: [-1.4, -0.4] },
      { h: [-8, 12.6], n: [1, 20.6], b: -3.6, f: [7, 0], g: [0, 0], a: [12, 18.6], s: -16, o: [11, 14], of: 1, fg: 1, r: -42, q: [1, -0.8] },
      { h: [-5, 11.4], n: [2, 21], b: -2, f: [9, 0], g: [-11, 0], a: [12, 13], s: -30, o: [5, 13], of: 1, r: -22 }],
    launch: [
      { h: [-7, 15], n: [1, 21.6], b: -4, f: [8, 5], g: [4, 2], a: [13, 20], s: -14, o: [12, 14.6], of: 1, fg: 1, r: -50, q: [1.4, -1] },
      { h: [-7, 17.4], n: [-3, 25.6], b: -4, f: [9, 15], g: [7, 10], a: [11, 24.6], s: 6, o: [10, 19.4], of: 1, fg: 1, r: -26 },
      { h: [-5, 18.6], n: [-9, 24.6], b: -2.4, f: [12, 21], g: [10, 15.6], a: [4, 25], s: 14, o: [2, 29], oe: 1, fg: 1, r: 14 },
      { h: [-3, 17], n: [-12, 18], b: -1, f: [13, 23], g: [13, 17], a: [-1, 12.4], s: -14, o: [-8, 27], oe: 1, fg: 1, r: 58 },
      { h: [-1, 13], n: [-10.6, 10.4], b: 0.6, f: [14, 20], g: [14.4, 13.6], a: [-1, 7], s: -8, o: [-18, 13], oe: 1, fg: 1, r: 92 }],
    tumble: [
      { h: [2, 7.4], n: [-7.4, 3.2], b: -2.6, f: [14, 18.6], g: [15.6, 11.6], a: [0.6, 4], s: -2, o: [-15.6, 5], oe: 1, fg: 1, r: 104 },
      { h: [1.6, 4], n: [-8, 3], b: -0.4, f: [16, 9], g: [13, 14], a: [-2, 2.2], s: 0, o: [-17, 1.4], oe: 1, fg: 1, r: 88 },
      { h: [0, 4.4], n: [-6.6, 9], b: -2.4, f: [13, 2.4], g: [10, 0], a: [2, 2.4], s: 0, o: [-13.6, 0.8], fg: 1, r: 22 },
      { h: [-3, 6], n: [2.6, 14.6], b: -3, f: [9, 0], g: [-11, 0], a: [10, 6], s: 2, o: [8, 0.8], of: 1, fg: 1, r: -8 },
      { h: [-3.4, 6.4], n: [2.4, 14.8], b: -3, f: [9, 0], g: [-12, 0], a: [10, 6.6], s: 0, o: [8, 0.8], of: 1, fg: 1, r: -18, q: [0.6, -0.8] }],
    tell_F: sign(null)
  };
  // light, and under water: he is not thrown, he is let go. Nothing on him hurries; the last thing to come down is a hand
  var W2 = function (d, b, m) { return [b || 0, 0, d, m === undefined ? 1 : m]; };
  OWN.k2 = {
    hit: [
      { h: [0, 15], n: [-4.6, 25.6], b: 2.6, a: [11, 24], s: 12, o: [9, 29], oe: 1, fg: 1, r: 26, u: W2(-60, -20) },
      { h: [-8, 14], n: [0, 21.6], b: -3.6, a: [13, 20], s: -8, o: [12, 15], of: 1, fg: 1, r: -36, u: W2(-18, -20) },
      { h: [-4, 14], n: [1, 24.4], b: -1.4, a: [12, 17], s: -24, o: [9, 12], of: 1, fg: 1, r: -16, u: W2(-70, -30) }],
    launch: [
      { h: [-8, 16], n: [0, 22.4], b: -4, a: [13, 20], s: -6, o: [12, 15], of: 1, fg: 1, r: -40, u: W2(-6, 10) },
      { h: [-8, 19], n: [-5, 27.6], b: -3.4, a: [9, 26], s: 14, o: [9, 21], of: 1, fg: 1, r: -8, u: W2(18, 14) },
      { h: [-4, 21], n: [-13, 25], b: 1.8, a: [1, 30], s: 22, o: [-2, 34], oe: 1, fg: 1, r: 46, u: W2(8, 26) },
      { h: [0, 21], n: [-10, 18], b: 3.4, a: [-14, 8], s: 268, e: 1, o: [-20, 12], oe: 1, fg: 1, r: 98, u: W2(30, 34) },
      { h: [2, 19], n: [-7, 12], b: 3.2, a: [-13, 2], s: 214, e: 1, o: [-15.6, 2.4], oe: 1, fg: 1, r: 118, u: W2(48, 40) }],
    tumble: [
      { h: [2, 15.6], n: [-6, 8.8], b: 3, a: [-12, 2.4], s: 184, e: 1, o: [-14, 0.8], oe: 1, fg: 1, r: 122, u: W2(56, 40) },
      { h: [2, 10], n: [-7, 6], b: 2, a: [-15, 2], s: 182, e: 1, o: [-16, 3.4], oe: 1, fg: 1, r: 100, u: W2(30, 26) },
      { h: [0, 6], n: [-8, 8], b: 1.4, a: [-14, 5], s: 184, o: [-13, 0.8], fg: 1, r: 56, u: W2(6, 0) },
      { h: [-3, 7], n: [0, 16.6], b: -1.6, a: [-9, 9], s: 196, o: [7, 2], of: 1, fg: 1, r: -14, u: W2(-168, 0) },
      { h: [-3, 8], n: [1, 17.6], b: -2, a: [-9, 10], s: 200, o: [8, 4], of: 1, fg: 1, r: -26, u: W2(-168, 0) }],
    tell_F: sign({ gl: 0 }, [null, null, { a: [-13, 13.4], s: 200 }, { a: [-13, 14], s: 202 }, { a: [-13, 13.8], s: 202 }])
  };
  // the great hand does not want to go: it stays where the blow was, open, and is dragged after him; on the floor it is the hand that stops him
  OWN.k3 = {
    hit: [
      { h: [0, 14.6], n: [-4.6, 25], b: 2.4, f: [6, 0], g: [-6, 0], a: [6, 26], s: 26, e: 1, r: 28, u: [24, 34, 20, 0.05], fg: 0.5, of: 1 },
      { h: [-8, 12.6], n: [0.4, 20.6], b: -3.4, f: [7, 0], g: [0, 0], a: [10, 15], s: -20, r: -36, u: [30, 30, -8, 0], fg: 0.4, of: 1 },
      { h: [-5, 11.4], n: [2, 21], b: -2, f: [9, 0], g: [-11, 0], a: [-7, 13], s: 208, r: -18, u: [24, 6.4, -12, 0.3], fg: 1, of: 1 }],
    launch: [
      { h: [-8, 15], n: [0, 22], b: -3.8, f: [8, 5], g: [4, 2], a: [10, 15], s: -24, r: -42, u: [30, 30, -6, 0], fg: 0.4, of: 1 },
      { h: [-9, 18], n: [-5, 27], b: -3.4, f: [6, 14], g: [3, 10], a: [5, 19], s: -36, r: -16, u: [25, 40, 0, 0], fg: 0.4, of: 1 },
      { h: [-7, 20], n: [-13, 26], b: -1, f: [8, 18], g: [5, 12], a: [-4, 16], s: -62, r: 26, u: [12, 45, 12, 0.02], fg: 0.4, of: 1 },
      { h: [-5, 19], n: [-14, 20.6], b: 1, f: [10, 21], g: [10, 14], a: [-9, 10], s: -84, r: 60, u: [6, 50, 60, 0.05], fg: 0.4 },
      { h: [-2, 14], n: [-11.6, 14], b: 1, f: [13, 19], g: [13, 12], a: [-10, 5], s: -30, r: 76, u: [-2, 46, 100, 0.1], fg: 0.4 }],
    tumble: [
      { h: [2, 7.6], n: [-7, 5], b: -2.4, f: [14, 18], g: [15, 11], a: [-9, 2], s: 4, r: 92, u: [2, 32, 70, 0.1], fg: 0.4 },
      { h: [1.4, 5], n: [-7, 6], b: -1.6, f: [15, 8], g: [13, 12], a: [-10, 1.6], s: 180, r: 56, u: [16, 18, 0, 0.05], fg: 0.6, of: 1 },
      { h: [-2, 6], n: [-1, 15], b: -2.4, f: [12, 0], g: [2, 0], a: [-10, 6], s: 192, r: -14, u: [25, 6.2, -10, 0.1], fg: 1, of: 1 },
      { h: [-4, 6.6], n: [2, 15.6], b: -2.6, f: [8, 0], g: [-13, 0], a: [-9, 9], s: 198, r: -26, u: [26, 6.3, -12, 0.35], fg: 1, of: 1 },
      { h: [-4, 6], n: [2.4, 14], b: -3, f: [8, 0], g: [-13, 0], a: [-9, 7.4], s: 194, r: -28, u: [26, 6.3, -12, 0.42], fg: 1, of: 1 }],
    tell_F: sign({ gl: 0, fg: 1 }, [{ u: [18, 12, -60, 0.5] }, { u: [22, 8, -30, 0.35] }, { u: [24, 6.4, -14, 0.3] }, { u: [24, 6.6, -14, 0.32] }, { u: [24, 6.5, -14, 0.31] }])
  };
  // iron: the blow hardly lifts him. He goes over like a thing that has been tipped, sits down on his rim, rocks, and is upright again
  OWN.k5 = {
    hit: [
      { h: [-0.6, 13.4], n: [-3.4, 23.6], b: 1.2, f: [8, 0], g: [-7, 0], a: [9, 16], s: -4, o: [6, 21], u: [0], r: 16 },
      { h: [-6, 11], n: [-0.6, 20.4], b: -2, f: [9, 0], g: [-2, 0], a: [11, 13], s: -8, o: [10, 17], of: 1, u: [1], r: -26 },
      { h: [-3.4, 10.8], n: [2, 20], b: -1.6, f: [10, 0], g: [-11, 0], a: [12, 9], s: -14, of: 1, o: [11, 12], u: [1], r: -18 }],
    launch: [
      { h: [-6, 13], n: [-1, 22.4], b: -2.2, f: [7, 2], g: [2, 0], a: [11, 16], s: -8, o: [9, 19], of: 1, fg: 1, u: [0], r: -30 },
      { h: [-6, 14.6], n: [-5, 25], b: -1.4, f: [6, 6], g: [2, 3], a: [9, 17], s: -10, o: [8, 21], of: 1, fg: 1, u: [0], r: -14 },
      { h: [-4, 15], n: [-8.6, 24.6], b: 0, f: [9, 9], g: [5, 5], a: [6, 16], s: -16, o: [5, 23], oe: 1, of: 1, fg: 1, u: [0], r: 8 },
      { h: [-2.4, 13.4], n: [-9.6, 21], b: 0.4, f: [12, 10], g: [9, 5], a: [4, 12], s: -18, o: [1, 25], oe: 1, fg: 1, u: [0], r: 22 },
      { h: [-1, 10], n: [-8.6, 17], b: 0, f: [13.4, 8], g: [11.6, 3], a: [4, 8], s: -10, o: [-4, 22], oe: 1, fg: 1, u: [0], r: 30 }],
    tumble: [
      { h: [0, 6], n: [-7.4, 12.6], b: -2, f: [13, 5], g: [12, 0], a: [5, 4], s: -2, o: [-15, 8], fg: 1, u: [0], r: 36 },
      { h: [0, 5.6], n: [-9, 10.4], b: -1.6, f: [14, 9], g: [13.4, 4], a: [4, 3], s: 0, o: [-16.6, 2], fg: 1, u: [0], r: 48 },
      { h: [-0.6, 6], n: [-2, 16.4], b: -1.8, f: [12.6, 0], g: [9, 0], a: [9, 4], s: 0, o: [-10, 3], fg: 1, u: [0], r: -10 },
      { h: [-2.4, 7.4], n: [2.4, 16.6], b: -2, f: [9, 0], g: [-10, 0], a: [11, 9], s: -10, o: [9, 9], of: 1, u: [1], r: -26 },
      { h: [-2.6, 7], n: [2.6, 15.6], b: -2.2, f: [9, 0], g: [-10.4, 0], a: [11, 8], s: -8, o: [9, 8], of: 1, u: [1], r: -38 }],
    tell_F: sign({ gl: 0, u: [0], a: [-13.4, 13] }, [{ h: [-0.6, 13], n: [1, 23.4], a: [-4, 13] }, { h: [-1, 10.8], n: [2.4, 20.4], a: [-13, 13], s: 200 }, { h: [-1.4, 9], n: [3.6, 18], a: [-15, 13.6], s: 188 }, { h: [-1.4, 9.4], n: [3.4, 18.6], a: [-15, 14.2], s: 190 }, { h: [-1.4, 9.2], n: [3.5, 18.4], a: [-15, 14], s: 190 }])
  };
  // hung: the strings jerk him back by the shoulders, everything below them swings; he does not land, he is let down in a heap and picked up by one wrist
  OWN.k6 = {
    hit: [
      { h: [2, 15.6], n: [-3.6, 26], b: 2.6, f: [9, 4], g: [2, 1], k: [1, 1], a: [9, 30], s: 40, e: 1, o: [10, 34], oe: 1, fg: 1, r: 40, u: [-20, -30, 0, 0.6] },
      { h: [-6, 15], n: [-2, 24.6], b: -3, f: [5, 1], g: [1, 0.4], k: [1, 1], a: [12, 20], s: -40, e: 1, o: [13, 24], oe: 1, fg: 0, r: -52, q: [1.4, -1], u: [10, -30, 0, 0.4] },
      { h: [-2.6, 13], n: [-1.6, 24], b: 0, f: [6, 0], g: [-7, 0], k: [1, -1], a: [-9, 22], s: 236, e: 1, o: [11, 27], oe: -1, r: 14, u: [0, -20, 0, 0] }],
    launch: [
      { h: [-6, 17], n: [-2, 25.6], b: -3.4, f: [8, 7], g: [5, 4], k: [1, 1], a: [12, 19], s: -46, e: 1, o: [13, 24], oe: 1, fg: 0, r: -60, q: [1.4, -1], u: [10, -20, 0, 0.6] },
      { h: [-4, 18], n: [-8, 28], b: -2, f: [7, 11], g: [1, 6], k: [1, -1], a: [3, 23], s: -70, e: 1, o: [4, 31], oe: -1, fg: 0, r: -34, u: [-30, -40, 0, 1] },
      { h: [-1, 19], n: [-9, 27], b: 2, f: [13, 15], g: [6, 7], k: [-1, 1], a: [-20, 33], s: 236, e: 1, o: [2, 36], oe: 1, fg: 0, r: 44, u: [-36, -10, 0, 1] },
      { h: [-2, 19], n: [-6, 29], b: 1, f: [-8, 8], g: [6, 5], k: [1, 1], a: [-18, 27], s: 262, e: 1, o: [7, 38], oe: 1, fg: 0, r: 58, u: [10, -36, 0, 1] },
      { h: [-3, 15], n: [-5, 25.6], b: 0, f: [5, 6], g: [-7, 3], k: [1, -1], a: [-16, 20], s: 250, e: 1, o: [5, 35], oe: -1, fg: 0, r: -20, u: [-20, -30, 0, 1] }],
    tumble: [
      { h: [-3, 8], n: [-3.4, 18], b: -2, f: [8, 0], g: [-9, 0], k: [1, -1], a: [-15, 13], s: 214, e: 1, o: [6, 28], oe: -1, fg: 0, r: -44, u: [0, -20, 0, 0.6] },
      { h: [-3, 3.6], n: [-2, 13], b: -3, f: [11, 0.6], g: [-13, 0], k: [1, -1], a: [-14, 6], s: 192, e: 1, o: [7, 21], oe: -1, fg: 0, r: -72, q: [1, -1], u: [10, -30, 0, 0.3] },
      { h: [-3, 4], n: [1.6, 11], b: -3.4, f: [11, 0], g: [-13, 0], k: [1, -1], a: [-13, 3], s: 184, o: [11, 2], of: 1, fg: 0, r: -84, q: [1, -1], u: [10, -34, 0, 0.2] },
      { h: [-3, 6.4], n: [-3, 16.8], b: -0.4, f: [9, 0], g: [-10.6, 0], k: [1, -1], a: [-12, 24], s: 250, e: 1, o: [5, 7], of: 1, fg: 0, r: -50, u: [0, -20, 0, 0] },
      { h: [-2.8, 8], n: [-1, 18.6], b: -0.8, f: [7, 0], g: [-9.4, 0], k: [1, -1], a: [-11, 27], s: 250, e: 1, o: [8, 10], of: 1, fg: 0, r: -40, u: [0, -20, 0, 0] }],
    tell_F: sign({ gl: 0, sb: 0, k: [1, -1] }, [
      { h: [-1.4, 16], n: [2, 26.6], a: [-7, 18], s: 230, r: -20, o: [10, 20] }, { h: [-3, 15], n: [6, 22], b: -1.6, f: [4, 0], g: [-7, 0], a: [-10, 21], e: 1, s: 206, o: [12, 12], oe: 1, r: -26 },
      { h: [-4, 15], n: [7.4, 19.4], b: -1.8, f: [4, 0], g: [-9, 0], a: [-10, 24], e: 1, s: 180, o: [11, 7], oe: 1, r: -38 }, { h: [-4, 15.4], n: [7, 20.4], b: -1.6, f: [4, 0], g: [-9, 0], a: [-10, 24.6], e: 1, s: 180, o: [11, 8], oe: 1, r: -32 }, { h: [-4, 15.2], n: [7.2, 20], b: -1.6, f: [4, 0], g: [-9, 0], a: [-10, 24.4], e: 1, s: 180, o: [11, 7.6], oe: 1, r: -34 }])
  };
  // glass: he does not bend. One straight line, that is tilted, comes down on its heel, skates, and stands
  function plank(x, y, deg, m) { var c = M.cos(deg * RAD) , s = M.sin(deg * RAD), ux = -s / VS[0], uy = c / VS[1]; return mix({ h: [x, y], n: [x + ux * 19, y + uy * 19], b: 0, f: [x - ux * 25 + 1, M.max(0, y - uy * 25)], g: [x - ux * 25 - 1.6, M.max(0, y - uy * 25)], r: deg * 0.8, gl: 0, y: 0, t: 0 }, m); }
  OWN.k7 = {
    hit: [
      plank(0, 15.4, 12, { a: [8, 27], s: 6, o: [10, 24], oe: 1, fg: 1 }),
      plank(-4, 14.4, 22, { f: [6, 0], g: [3, 0], a: [4, 20], s: -14, o: [7, 26], of: 1, fg: 1, r: 4 }),
      plank(-2, 14.4, 6, { f: [6, 0], g: [-6, 0], a: [8, 16], s: -40, o: [-9, 20], fg: 1, r: -8 })],
    launch: [
      plank(-3, 16.4, 18, { a: [8, 24], s: -4, o: [8, 28], of: 1, fg: 1, r: 0 }),
      plank(-3, 18.6, 34, { a: [7, 24], s: 4, o: [4, 31], oe: 1, fg: 1, r: 14 }),
      plank(-2, 19, 58, { a: [2, 24], s: 0, o: [-6, 32], oe: 1, fg: 1, r: 40 }),
      plank(-2, 17.6, 82, { a: [-6, 9], s: -30, e: 1, o: [-10, 27], oe: 1, fg: 1, r: 66 }),
      plank(-2, 13, 100, { a: [-5, 6], s: -10, e: 1, o: [-16, 20], oe: 1, fg: 1, r: 84 })],
    tumble: [
      plank(1, 7.6, 106, { a: [-3, 3], s: 0, e: 1, o: [-14, 13], oe: 1, fg: 1, r: 90, n: [-11, 4.4] }),
      plank(0, 5.4, 92, { a: [-3, 2], s: 0, e: 1, o: [-17, 5], oe: 1, fg: 1, r: 86, f: [15, 9], g: [16, 5] }),
      { h: [-2, 7], n: [-8, 16], b: 0, f: [14, 0], g: [11, 0], a: [2, 5], s: 0, o: [-14, 2], fg: 1, r: 30, gl: 0 },
      { h: [-3, 9], n: [-2, 20.4], b: 0, f: [9, 0], g: [-11, 0], a: [9, 12], s: -40, o: [-9, 13], fg: 1, r: 0, gl: 0 },
      { h: [-3, 8.6], n: [-0.4, 19.6], b: -0.4, f: [9, 0], g: [-11, 0], a: [10, 13], s: -58, o: [-8, 13], fg: 1, r: -14, gl: 0 }],
    tell_F: sign({ gl: 0, b: 0, a: [-14.4, 15] }, [{ a: [-3, 16] }, { a: [-12, 16] }, { h: [-2, 10.6], n: [1, 21] }, { h: [-2, 11], n: [0.8, 21.6] }, { h: [-2, 10.8], n: [0.9, 21.3] }])
  };
  // for the three endings, who have no fall of their own: the one with the six stands almost upright even now
  V.hit = OWN.k1.hit; V.launch = OWN.k1.launch; V.tumble = OWN.k1.tumble; P.hit = OWN.ash7.hit; P.launch = OWN.ash7.launch; P.tumble = OWN.ash7.tumble;
  OWN.k8 = { tell_F: sign({ y: 0, t: 0, fg: 0 }, [{ h: [0, 15.4], n: [0.4, 27] }, { h: [-0.6, 13.6], n: [0, 24.8], b: 0.4, o: [6, 24], a: [-10, 17] }, { h: [-1, 12.6], n: [0, 24], b: 0.5, r: 0, f: [10, 0], g: [-11, 0], a: [-13, 21], s: 180, o: [7, 24] }, { h: [-1, 13], n: [0, 24.6], b: 0.5, r: 0, f: [10, 0], g: [-11, 0], a: [-13, 21.6], s: 180, o: [7, 25] }, { h: [-1, 12.8], n: [0, 24.3], b: 0.5, r: 0, f: [10, 0], g: [-11, 0], a: [-13, 21.4], s: 180, o: [7, 24.6] }]) };


  // ---------------------------------------------------------------- bare hands (the hunt, stage 4: scene7_hands.js). He throws, he hits and he lifts; it is hard work, and he does it well.
  //  straight   4  c 2   a fist, from the hip: at 40,40 (D 46)          bigboot  4  c 2   the sole of a foot as high as your head: 32,46 (D 42)
  //  punt       4  c 2   a kick straight up: the foot at 20,60          knee     3  c 1   a knee in the belly (D 26)         axe  4  c 2   both fists, from above (D 34)
  //  press      4  -     over his head on two hands, hold 2 3            heave    4  c 1   and away with it                     whirl  8  -  round himself, both hands out before him: frame i looks i * 45 degrees round
  //  claim      2  -     one hand up, and it is open                     fold     2  -     arms folded: he waits                crack  6  -  the neck: one side, the other side       squeeze 4 - a fist, and the other one
  //  gutted     3  -     bent round a fist (you)                         star     2  -     all limbs out (you)                  dangle 2  -  held by the ankles; the rest goes where it likes (you)
  clip('straight', [70, 110, 100, 140], { contact: 2, snap: [0, 0.6, 0.6, 0], fast: 0.03, quiet: true });
  V.straight = [
    { h: [-2, 13], n: [-3, 24], f: [7, 0], g: [-9, 0], a: [-8, 21], o: [11, 24], of: 1, y: 16, t: -10 },
    { h: [-4.4, 11.4], n: [-6, 21.6], b: 1, f: [9, 1.4], g: [-12, 0], a: [-17, 24], e: 1, o: [12, 25], of: 1, fg: 1, y: 34, t: -26 },
    { h: [6, 11], n: [13, 20.6], f: [15, 0], g: [-15, 0.8], a: [31, 24], o: [-6, 15], y: -44, t: 32, r: -6 },
    { h: [5.4, 11], n: [12, 20.4], f: [15, 0], g: [-14, 0.6], a: [28, 21], o: [-6, 15], y: -40, t: 30, r: -8 }];
  clip('bigboot', [70, 100, 130, 130], { contact: 2, snap: [0, 0.5, 0.6, 0], fast: 0.03, quiet: true });
  V.bigboot = [
    { h: [-1, 13], n: [2, 24], f: [5, 0], g: [-8, 0], a: [-6, 17], o: [10, 22], of: 1 },
    { h: [0, 15], n: [-3, 25.6], b: -1.4, f: [9, 17], g: [-1, 0], a: [-13, 20], o: [9, 26], of: 1, fg: 1, r: -4 },
    { h: [5, 16], n: [-7, 22], b: 0.6, f: [22, 27], g: [0, 0], a: [-22, 17], o: [-16, 30], oe: 1, fg: 1, y: -20, t: 14, r: 18 },
    { h: [4, 15.6], n: [-6, 22.4], b: 0.4, f: [20, 23], g: [0, 0], a: [-20, 16], o: [-13, 29], oe: 1, fg: 1, y: -20, t: 14, r: 14 }];
  clip('punt', [80, 90, 120, 220], { contact: 2, snap: [0, 0.6, 0.5, 0], fast: 0.03, quiet: true });
  V.punt = [
    { h: [-2, 12], n: [4, 21.6], f: [-13, 3], g: [5, 0], a: [12, 20], o: [-11, 20], fg: 1, r: -10 },
    { h: [-1, 11.6], n: [3, 21.6], f: [-16, 9], g: [4, 0], a: [15, 21], o: [-14, 20], fg: 1, r: -14 },
    { h: [3, 16.6], n: [-7, 24], b: 1, f: [15, 34], g: [0, 0], a: [-18, 17], o: [-13, 33], oe: 1, fg: 1, r: 26 },
    { h: [2, 17], n: [-6, 26], b: 1.4, f: [10, 37], g: [0, 0], a: [-17, 19], o: [-12, 34], oe: 1, fg: 1, r: 32 }];
  clip('knee', [80, 110, 130], { contact: 1, snap: [0.5, 0.6, 0], fast: 0.03, quiet: true });
  V.knee = [
    { h: [-2, 12], n: [3, 22], f: [-10, 1], g: [4, 0], a: [16, 25], o: [16, 27], of: 1, r: -8 },
    { h: [5, 15], n: [0, 25.6], b: 1.4, f: [5, 8], g: [-4, 0], k: [1, 1], a: [13, 17], o: [13, 19], of: 1, r: 2 },
    { h: [3, 14.6], n: [1, 25.4], b: 0.6, f: [8, 3], g: [-4, 0], a: [11, 18], o: [11, 20], of: 1, r: 0 }];
  clip('axe', [80, 110, 100, 200], { contact: 2, snap: [0, 0.6, 0.5, 0], fast: 0.03, quiet: true });
  V.axe = [
    { h: [-1, 14], n: [1, 25], f: [8, 0], g: [-9, 0], a: [8, 34], o: [8, 35], of: 1, r: 6 },
    { h: [-3, 16], n: [-5, 27.6], b: 3, f: [9, 0], g: [-11, 0], a: [-10, 38], o: [-9, 39], r: 12 },
    { h: [4, 9], n: [12, 17], b: -2, f: [13, 0], g: [-13, 0], a: [21, 6], o: [21, 8], of: 1, r: -20 },
    { h: [4, 8.4], n: [12, 16], b: -2.2, f: [13, 0], g: [-13, 0], a: [18, 3], o: [18, 5], of: 1, r: -14 }];
  clip('press', [110, 130, 500, 500], { loop: true, loopFrom: 2, snap: [0.3, 0.4, 0, 0], fast: 0.05, quiet: true });
  V.press = [
    { h: [-1, 8], n: [6, 17], b: -1, f: [9, 0], g: [-9, 0], a: [17, 10], o: [15, 12], of: 1, r: -8 },
    { h: [0, 12], n: [1, 23], b: 0.6, f: [9, 0], g: [-9, 0], a: [9, 31], e: 1, o: [-6, 32], oe: 1, r: 4 },
    { h: [0, 15], n: [0, 27], b: 0.6, f: [8, 0], g: [-8, 0], a: [15, 41], o: [7, 42], of: 1, r: 12 },
    { h: [0, 15.2], n: [0, 27.3], b: 0.6, f: [8, 0], g: [-8, 0], a: [15, 41.4], o: [7, 42.4], of: 1, r: 11 }];
  clip('heave', [170, 90, 130, 240], { contact: 1, snap: [0.6, 0.3, 0, 0], fast: 0.04, quiet: true });
  V.heave = [
    { h: [-3, 13], n: [-8, 24], b: 3.4, f: [9, 0], g: [-10, 0], a: [-14, 36], o: [-17, 34], r: 16 },
    { h: [4, 13], n: [9, 23.6], f: [15, 0], g: [-11, 0], a: [22, 34], o: [20, 36], of: 1, fg: 2, r: -4 },
    { h: [5, 11], n: [13, 20], b: -1.4, f: [15, 0], g: [-13, 1], a: [27, 17], o: [25, 19], of: 1, fg: 2, r: -10 },
    { h: [3, 12.6], n: [8, 23], b: -0.6, f: [14, 0], g: [-11, 0], a: [16, 14], o: [14, 16], of: 1, r: -4 }];
  clip('whirl', [40, 40, 40, 40, 40, 40, 40, 40], { loop: true, fast: 0.02, quiet: true });
  V.whirl = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var c = M.cos(i * 45 * RAD), s = M.sin(i * 45 * RAD); return { h: [-3 * c, 11.4], n: [-8 * c, 22], b: 0.4 * c, f: [8 * c + 3 * s, 0], g: [-6 * c - 4 * s, i & 1 ? 1.4 : 0], a: [16 * c + 2 * s, 21], o: [16 * c - 2 * s, 21.4], of: s >= 0 ? 1 : 0, sb: s < 0 ? 1 : 0, y: i * 45, r: 4 * c }; });
  clip('claim', [180, 600], { loop: true, loopFrom: 1, fast: 0.08, quiet: true });
  V.claim = [{ h: [0, 16], n: [0, 27.8], f: [5, 0], g: [-4.4, 0], a: [12, 31], o: [-4, 13] }, { h: [0, 16.2], n: [0, 28], f: [5, 0], g: [-4.4, 0], a: [11, 42], fg: 2, o: [-4, 13] }];
  clip('fold', [160, 900], { loop: true, loopFrom: 1, fast: 0.08, quiet: true });
  V.fold = [{ h: [0, 16], n: [0, 27.8], f: [5, 0], g: [-4.4, 0], a: [9, 18], o: [8, 20], of: 1 }, { h: [0, 16.2], n: [0, 28], f: [5, 0], g: [-4.4, 0], a: [2, 22], o: [9, 21], of: 1 }];
  clip('crack', [240, 90, 420, 100, 420, 240], { snap: [0, 0, 0.6, 0, 0.6, 0], fast: 0.08, quiet: true });
  V.crack = [
    { h: [0, 16.2], n: [0, 28], f: [6, 0], g: [-5, 0], a: [6, 14], o: [-4, 13], r: 0 },
    { h: [0, 16], n: [0.4, 27.8], f: [6, 0], g: [-5, 0], a: [6, 14], o: [-4, 13], r: -34, q: [1.4, -1] },
    { h: [0, 16], n: [0.4, 27.8], f: [6, 0], g: [-5, 0], a: [6, 14], o: [-4, 13], r: -36, q: [1.6, -1.2] },
    { h: [0, 16], n: [-0.6, 27.8], f: [6, 0], g: [-5, 0], a: [6, 14], o: [-4, 13], r: 36, q: [-1.6, -0.6] },
    { h: [0, 16], n: [-0.6, 27.8], f: [6, 0], g: [-5, 0], a: [6, 14], o: [-4, 13], r: 38, q: [-1.8, -0.8] },
    { h: [0, 16.2], n: [0, 28], f: [6, 0], g: [-5, 0], a: [6, 14], o: [-4, 13], r: 0 }];
  clip('squeeze', [200, 260, 260, 900], { loop: true, loopFrom: 3, snap: [0, 0.6, 0.6, 0], fast: 0.08, quiet: true });
  V.squeeze = [
    { h: [0, 15.6], n: [1, 26.8], f: [7, 0], g: [-7, 0], a: [12, 22], fg: 2, o: [14, 24], of: 1 },
    { h: [0, 15], n: [1.4, 26], f: [8, 0], g: [-8, 0], a: [10, 23], o: [13, 24], of: 1, r: -6 },
    { h: [0, 14.4], n: [2, 25.2], f: [9, 0], g: [-9, 0], a: [9, 27], e: 1, o: [15, 26], of: 1, r: -8 },
    { h: [0, 13.6], n: [2, 24.4], f: [10, 0], g: [-10, 0], a: [8, 25], e: 1, o: [16, 26], of: 1, r: -6 }];
  // and how he comes to it: regard: he looks at his sword, upright before his face. overback 3 c 1: over the shoulder, and he does not look where to
  clip('regard', [240, 900, 900], { loop: true, loopFrom: 1, fast: 0.2, quiet: true });
  V.regard = [{ h: [0, 16.2], n: [0, 28], f: [6, 0], g: [-5, 0], a: [14, 17], s: 40, o: [-4, 13] }, { h: [0, 16.2], n: [0, 28], f: [6, 0], g: [-5, 0], a: [15, 25], s: 92, o: [-4, 13], r: 3 }, { h: [0, 16.1], n: [0, 27.9], f: [6, 0], g: [-5, 0], a: [15, 24.8], s: 89, o: [-4, 13], r: -5 }];
  clip('overback', [170, 90, 500], { contact: 1, snap: [0.6, 0, 0], fast: 0.05, quiet: true });
  V.overback = [{ h: [0, 15.6], n: [1, 27], f: [6, 0], g: [-5, 0], a: [18, 16], s: 60, o: [-4, 13] }, { h: [0, 16.2], n: [0, 28], f: [6, 0], g: [-5, 0], a: [2, 39], e: 1, s: 140, fg: 2, o: [-4, 13] }, { h: [0, 16.2], n: [0, 28], f: [6, 0], g: [-5, 0], a: [-3, 38], e: 1, s: 160, fg: 2, o: [-4, 13] }];
  clip('gutted', [70, 120, 200], { snap: [0.4, 0, 0], fast: 0.02, quiet: true });
  P.gutted = [
    { h: [-5, 12.6], n: [2, 18], b: -2.4, f: [6, 6], g: [3, 3], a: [11, 16], s: -30, o: [12, 19], fg: 1, r: -34 },
    { h: [-7, 13.6], n: [2, 16.6], b: -3.4, f: [10, 10], g: [8, 6], a: [13, 12], s: -16, o: [14, 15], fg: 1, r: -40 },
    { h: [-6.6, 13.6], n: [2, 17], b: -3, f: [10, 11], g: [7, 7], a: [13, 13], s: -14, o: [13, 17], fg: 1, r: -30 }];
  clip('star', [120, 120], { loop: true, fast: 0.05, quiet: true });
  P.star = [{ h: [0, 12], n: [0, 20.6], b: 1, f: [8.6, 3], g: [-8.6, 3], a: [12, 26], s: 54, e: 1, o: [-11, 27], oe: 1, fg: 1, r: 12 }, { h: [0, 12], n: [0, 20.6], b: 0.4, f: [9.4, 5], g: [-7.6, 2], a: [13, 23], s: 40, e: 1, o: [-12, 24], oe: 1, fg: 1, r: 4 }];
  clip('dangle', [140, 140], { loop: true, fast: 0.05, quiet: true, rise: 1 });
  P.dangle = [{ h: [0.4, 11], n: [0, 20.4], b: 0.4, f: [1, 0], g: [-1, 0], a: [-4, 32], s: 100, e: 1, o: [4, 31], oe: 1, fg: 1, r: 10 }, { h: [-0.4, 11], n: [0.4, 20.4], b: -0.4, f: [1, 0], g: [-1, 0], a: [-2, 32], s: 84, e: 1, o: [5, 30], oe: 1, fg: 1, r: -4 }];
  // k8b: the same man, and his hands are empty. Every blow of the sword is a blow of the hand, in the same time, so whatever scene he is in, he can go on with it
  (function () {
    var a = V.straight, u = V.uppercut, b = V.bigboot, x = V.axe, k = V.knee, block = { h: [-1, 13], n: [1, 24], b: -0.4, f: [8, 0], g: [-10, 0], a: [10, 27], e: -1, o: [13, 30], of: 1, r: -6 }, q = OWN.k8b = {}, n;
    q.strike = [a[0], a[1], mix(a[1], { h: [0, 11.4], n: [2, 21.6], y: 0, t: 0, a: [6, 24] }), a[2], a[3]]; q.slash2 = [u[0], u[1], u[2], u[3], V.squeeze[3]]; q.thrust = [a[1], a[2], a[3], a[0]]; q.pommel = [a[0], x[1], x[2], x[3]];
    q.feint = [a[0], u[0], u[0], u[1], b[2], b[3]]; q.spincut = [a[0], V.whirl[4], b[1], b[2], b[3]]; q.aerial = [x[0], x[1], x[1], x[2], x[3]]; q.iaidraw = [a[0], a[1], k[0], a[2], a[3]]; q.lock = [mix(block, { h: [1, 12], n: [6, 22], a: [16, 24], o: [16, 27] }), mix(block, { h: [1.6, 12], n: [7, 21.8], a: [17, 24], o: [17, 27] })];
    q.guard = [block, mix(block, { h: [-2, 12.4], n: [-1, 23.4] }), block, block]; q.parry = [mix(block, { n: [-1, 24], a: [9, 31] }), block, block]; q.clash = [a[2], a[3], block, V.squeeze[3]]; q.deflect = [block, mix(block, { h: [-5, 11], n: [-3, 22] }), mix(block, { h: [-6, 10], n: [-4, 21] }), block, block]; q.spin = [V.whirl[2], V.whirl[4], a[2], a[3]];
    q.flurry = [a[2], u[2], a[1], x[2], k[1], a[1], u[2], a[2]]; q.tell_S = [0, 1, 2, 3, 4].map(function (i) { return { h: [-2, 13.4], n: [-3, 25], b: 1, f: [8, 0], g: [-8, 0], a: [i ? 5 - (i & 1) : -6, i ? 41 : 30], e: 1, o: [15, 24], of: 1, fg: 1, y: 14, t: -10, r: 4 }; });
    q.tell_G = [0, 1, 2, 3, 4].map(function (i) { return { h: [0, 13], n: [1, 24], f: [9, 0], g: [-9, 0], a: [8, i ? 28 : 22], o: [12, (i ? 31 : 24) + (i & 1) * 0.4], of: 1, r: -8 }; }); q.tell_F = [0, 1, 2, 3, 4].map(function (i) { return { h: [-1, 11], n: [3, 21], b: -0.6, f: [11, 0], g: [-10, 0], a: [15, i ? 14 : 18], fg: 2, o: [17, (i ? 21 : 18) + (i & 1) * 0.5], of: 1, r: -6 }; });
    for (n in OWN.k8) if (!q[n]) q[n] = OWN.k8[n];
  })();

  // ---------------------------------------------------------------- cloth in a stop of the world, and in a fall. For every body, from the clip:
  // deep: n   from frame n on the clocks of cloth and storm run at a seventh and nothing has weight: it hangs in the air as if under water, turning
  // rise: 1   the wind of a fall comes from below: whatever is loose stands straight up, also when the picture moves and the actor does not
  var body0 = G.body, SLOW = 0.14;
  function air(s, a) {
    var d = a.def, deep = d.deep !== undefined, i, q, b, t = 0, k, r, back;
    if (deep) { if (d.deepAt === undefined) { for (i = 0; i < d.deep; i++) t += d.dur[i]; d.deepAt = t; } deep = a.seg > 0 ? a.f0 + (a.f1 - a.f0 + 1) * a.t / (a.seg * 1000) >= d.deep : a.t >= d.deepAt; }
    k = s.slow7 === undefined ? 1 : s.slow7; k = s.slow7 = deep ? M.max(SLOW, k - 0.06) : 1;                       // it does not stop at once: it runs out
    if (k < 1) { if (s.time > s.t7) s.time = s.t7 + (s.time - s.t7) * k; if (s.own > s.o7) s.own = s.o7 + (s.own - s.o7) * k; } s.t7 = s.time; s.o7 = s.own;
    r = d.rise || 0; if (r) s.up7 = s.time; back = !r && !deep && s.up7 !== undefined && s.time >= s.up7 && s.time - s.up7 < 0.45;      // out of a fall: the cut of the cloth has it back, or it would stay folded over his head
    for (i = 0; i < s.cloth.length; i++) {
      q = s.cloth[i].q; b = q.own7 || (q.own7 = [q.weight === undefined ? 260 : q.weight, q.mem === undefined ? 0.03 : q.mem, q.air === undefined ? 2.4 : q.air, q.flutter === undefined ? 1 : q.flutter]);
      if (r) { q.weight = -1300 * r; q.mem = b[1] * 0.08; q.air = b[2]; q.flutter = b[3] * 1.6; } else if (deep) { q.weight = b[0] * 0.06; q.mem = b[1] * (q.chain ? 0.7 : 0.06); q.air = q.chain ? 5 : 1.6; q.flutter = b[3] * 0.5; }      // a ribbon keeps its line, or it would knot
      else { q.weight = b[0]; q.mem = back ? 0.14 : b[1]; q.air = b[2]; q.flutter = b[3]; }
    }
  }
  G.body = function (id, def) { var live = def.live; def.live = function (P, s, a) { air(s, a); if (live) live.call(this, P, s, a); }; return body0(id, def); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
