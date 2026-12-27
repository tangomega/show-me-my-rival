// SHOW ME MY RIVAL 2.0 - THE RINGER (ringer), the Rival of the Bell Tower. He hangs head down from the bell rope by one ankle: a hanged man with the longest arms of
// the five, a short blade in each hand, the mask upside down at the height of your head, the red scarf falling past it to the floor. Rig: v2/show/art/rig7.js.
//
// THE POSES. Game units (scale 1), x towards you, y up from the floor under him, like any body, but turned over: foot [0, 82] in the rope, hip [0, 56], neck [0.5, 37.5], mask about y 29,
// hands down to y 10. a / s = the hand and blade that leave the smear, o / u[0] = the other hand and the angle of its blade (degrees, 0 ahead, -90 down, 90 up; always write it). u[1] = 1: that blade is gone, l: 0 the first one is gone.
// y 104 = he faces you (464 = once round), r 180 = the head straight. Leave out what is as in BASE: R.Ringer.pose({...}) fills it in. R.Ringer.up({...}) is the same for a man on the floor, right side up.
//   R.Rig7.clip('bl_mine', [ms, ...], { contact: 2, snap: .., quiet: true });  R.Ringer.set('bl_mine', [ {...}, {...} ])        a clip of your own; poses are filled in for you
// EVERY shared clip has a hanging version here (idle, tells, strike, guard, feint, hit, stagger, clash, dash, leap, air, fall, land, spin, slash2, thrust, parry, lock, launch, tumble, skid, slam, rise,
// bow ...); what I did not write by hand is the standing pose turned over. On the floor: death, kneel, bl_drop, bl_crawl, bl_lie, bl_up, bl_stand (the only ones right side up).
//   bl_swing     loop, how he goes anywhere (the room's walk)      bl_climb  loop, hand over hand up his own rope       bl_whet  he draws one blade along the other
//   bl_curl      folds up and looks at you over his knee           bl_drop   the rope is gone: arms, shoulder, back, 0.75 s, ends lying as bl_lie      bl_crawl loop, 20 units a second
//   bl_lie       on his belly, breathing     kneel  on his knees, long arms like crutches                               bl_up    from his knees to his feet, for the first time, 1.5 s     bl_stand loop
// What he does by himself (live): he hangs in line with his rope: a.rope = { x: where it is tied, far above }, so go() swings him, head first; arms and head come late. a.stiff = true switches that off.
//   a.ank = [x, y up] of the ankle in the world, for the one who draws the rope (bell_place.js does)
(function (R) {
  'use strict';
  if (!R.Rig7) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, BO = P7.bone, ST = P7.steel, CL = P7.cloth, SN = P7.stone;
  var TOP = 240, MID = 45;
  var BASE = { h: [0, 56], n: [0.5, 37.5], b: 0, f: [0, 82], g: [-4.6, 66], k: [1, -1], a: [6, 13], s: -78, o: [-3, 14], u: [-104, 0, 0, 0], r: 180, y: 104 };
  var FLOOR = { b: -1, f: [6, 0], g: [-8, 0], k: [1, 1], a: [10, 4], s: -10, o: [8, 4], u: [-170, 0, 0, 0], r: 0, y: 0 };
  function fill(b, p) { var q = {}, k; for (k in b) q[k] = b[k]; for (k in p) if (p[k] !== undefined) q[k] = k === 'u' ? p.u.concat([0, 0, 0, 0]).slice(0, 4) : p[k]; return q; }
  function pose(p) { return fill(p.r === undefined && p.h && p.n && p.n[1] > p.h[1] ? FLOOR : BASE, p); }
  function up(p) { return fill(FLOOR, p); }

  // a pose of a standing man (units of the first sprites), turned over on the rope
  function over(p) {
    var h = p.h || [0, 16], n = p.n || [1, 27], a = p.a || [8, 18], o = p.o || [h[0] + 2, h[1] + 2], cx = 1.3, cy = 1.55, hip = [h[0] * 0.8, 56 + M.max(0, 16 - h[1]) * 0.7], nk = [hip[0] + (n[0] - h[0]) * cx, hip[1] - (n[1] - h[1]) * cy * 1.06];
    if (nk[1] > hip[1] - 8) nk[1] = hip[1] - 8;
    function hand(q, k) { return [nk[0] + (q[0] - n[0]) * k, M.max(5, nk[1] - 6 - (q[1] - n[1] + 6) * 1.1)]; }
    return { h: hip, n: nk, b: -(p.b || 0), f: [0, 82], g: [-4.6, 66], k: [1, -1], a: hand(a, 1.7), e: p.e === undefined ? -1 : -p.e, s: -(p.s || 0), l: p.l === undefined ? undefined : M.min(20, p.l), o: hand(o, 1.6), u: [-(p.s || 0) * 0.5 - 60, 0, 0, 0], oe: -1, r: 180 - (p.r || 0) * 0.6, y: 104 - (p.y || 0), t: p.t || 0 };
  }

  // ================================================================ the poses by hand
  var L = {};
  L.idle = [
    { a: [6, 12.6], s: -74, o: [-4, 13.4], u: [-108], n: [0.6, 37.4], r: 180 },
    { a: [7.6, 13.4], s: -66, o: [-3, 12.6], u: [-100], n: [0.9, 37.2], r: 184 },
    { a: [6.6, 12.8], s: -72, o: [-5.4, 13.8], u: [-116], n: [0.5, 37.6], r: 178 },
    { a: [5, 12.4], s: -80, o: [-5, 13], u: [-112], n: [0.2, 37.5], r: 176 }];
  L.stand = L.idle;
  L.bl_swing = [
    { h: [1, 56], n: [3, 37.8], b: 0.8, a: [-6, 14], s: -120, o: [-10, 16], u: [-138], r: 186, g: [-7, 65] },
    { h: [1.4, 56.4], n: [4, 38.4], b: 1.4, a: [-8, 16], s: -130, o: [-12, 18.6], u: [-146], r: 190, g: [-8, 66] }];
  L.walk = L.sprint = L.dash = L.bl_swing;
  L.tell_S = [
    { a: [2, 13], s: -96, o: [-6, 15] },
    { h: [-1, 56.4], n: [-2, 38.4], b: -1.4, a: [-13, 19], s: -150, o: [-17, 24], u: [-172] },
    { h: [-1.6, 57], n: [-4, 39.6], b: -2.6, a: [-21, 32], s: 164, o: [-20, 40], u: [140], r: 170, gl: 0.3 },
    { h: [-1.4, 57], n: [-3.4, 39.2], b: -2.2, a: [-20.4, 30.6], s: 168, o: [-20, 38.6], u: [146], r: 171, gl: 1 },
    { h: [-1.6, 57], n: [-3.8, 39.4], b: -2.4, a: [-20.8, 31.4], s: 166, o: [-20, 39.4], u: [143], r: 170, gl: 0.35 }];
  L.tell_G = [
    { a: [8, 20], s: -20, o: [4, 20], u: [-150], of: 1 },
    { h: [0, 57], n: [0, 39], a: [9, 24], s: 52, o: [10, 33], u: [-40], of: 1, e: 1, oe: -1 },
    { h: [-0.6, 58], n: [-1, 40.4], b: 0.8, a: [10.6, 22], s: 66, o: [11, 36], u: [-62], of: 1, e: 1, r: 174, gl: 0.3 },
    { h: [-0.6, 57.6], n: [-1, 40], b: 0.8, a: [10.4, 22.4], s: 64, o: [11, 35.4], u: [-60], of: 1, e: 1, r: 175, gl: 1 },
    { h: [-0.6, 57.8], n: [-1, 40.2], b: 0.8, a: [10.6, 22], s: 66, o: [11, 35.8], u: [-61], of: 1, e: 1, r: 174, gl: 0.35 }];
  L.tell_F = [
    { a: [2, 13], y: 130 },
    { a: [-6, 14], s: -150, o: [10, 15], u: [-30], y: 190, t: -40 },
    { n: [1, 38], a: [-14, 22], s: 170, o: [13, 17], u: [4], y: 236, t: -80, r: 176, gl: 0.3 },
    { n: [1, 38], a: [-13.6, 21], s: 172, o: [13, 16.4], u: [0], y: 232, t: -76, r: 177, gl: 1 },
    { n: [1, 38], a: [-13.8, 21.6], s: 171, o: [13, 16.8], u: [2], y: 234, t: -78, r: 176, gl: 0.35 }];
  L.strike = [
    { h: [-1.4, 57], n: [-4, 39.8], b: -2.8, a: [-21, 34], s: 158, o: [-19, 42], u: [132], r: 168 },
    { h: [-1, 57], n: [-3, 39], b: -2, a: [-18, 21], s: -172, o: [-20, 32], u: [164], r: 172 },
    { h: [0.6, 56], n: [2, 37.6], b: 0.6, a: [4, 9], s: -84, o: [-6, 12], u: [-116], r: 184 },
    { h: [2, 56.4], n: [6, 39], b: 2, a: [30, 27], s: 6, o: [25, 21], u: [-14], r: 194 },
    { h: [2, 57.6], n: [5.4, 41], b: 2.4, a: [22, 51], s: 74, o: [27, 40], u: [44], r: 198 }];
  L.slash2 = [
    { h: [1, 57], n: [3, 40], b: 1, a: [14, 52], s: 104, o: [-8, 20], u: [-140], r: 188 },
    { h: [1, 56.4], n: [4, 38.6], b: 1.4, a: [25, 45], s: 48, o: [-4, 14], u: [-110] },
    { h: [1.6, 56], n: [5, 38], b: 1.6, a: [31, 27], s: -8, o: [10, 11], u: [-60], r: 190 },
    { h: [1, 56], n: [3, 37.6], b: 0.4, a: [17, 11], s: -62, o: [27, 26], u: [6] },
    { a: [4, 11], s: -96, o: [16, 17], u: [-30] }];
  L.thrust = [
    { h: [-2, 58], n: [-6, 41], b: -2, a: [-12, 30], s: -4, e: 1, o: [-10, 37], u: [2], oe: 1, r: 172 },
    { h: [3, 57.6], n: [9, 41.6], b: 1.6, a: [36, 31], s: 0, o: [33, 38], u: [-3], r: 200 },
    { h: [3, 57.4], n: [8.6, 41.2], b: 1.4, a: [35, 30], s: -2, o: [32, 37], u: [-5], r: 198 },
    { h: [1, 56], n: [3, 38], a: [16, 17], s: -40, o: [12, 20], u: [-60] }];
  L.iai = [L.thrust[1], L.thrust[2], L.thrust[3]];
  L.guard = [
    { a: [9, 19], s: 10, o: [8, 26], u: [-20], of: 1 },
    { h: [-1, 57], n: [-1.6, 39.4], a: [12, 21], s: 64, o: [12.4, 36], u: [-60], of: 1, e: 1, r: 176 },
    { h: [-1.4, 57.4], n: [-2.6, 40], b: 0.8, a: [13, 20.6], s: 58, o: [13.4, 37], u: [-54], of: 1, e: 1, r: 174 },
    { a: [9, 17], s: -30, o: [6, 18], u: [-70], of: 1 }];
  L.parry = [
    { h: [-1, 57], n: [-3, 40], b: 1, a: [13, 22], s: 60, o: [12, 38], u: [-50], of: 1, e: 1, r: 172 },
    { h: [-2, 57], n: [-6, 40.4], b: 1.6, a: [9, 26], s: 88, o: [8, 40], u: [-20], of: 1, e: 1, r: 168 },
    { a: [8, 16], s: -40, o: [2, 16], u: [-90] }];
  L.feint = [
    { a: [12, 20], s: 6, o: [-6, 16], u: [-120] },
    { n: [1.6, 38], a: [22, 30], s: 24, o: [-10, 18], u: [-150], y: 60, t: 20 },
    { n: [1.6, 38], a: [6, 14], s: -100, o: [-12, 22], u: [170], y: -40, t: 60 },
    { n: [1, 38], a: [-14, 18], s: -160, o: [4, 12], u: [-90], y: -160, t: 60 },
    { h: [2, 57], n: [7, 40.6], b: 1.4, a: [20, 16], s: -30, o: [33, 33], u: [2], y: -256, r: 196 },
    { h: [1, 56], n: [3, 38], a: [12, 13], s: -60, o: [20, 24], u: [-20], y: -256 }];
  L.hit = [
    { h: [-5, 58], n: [-13, 42.6], b: 3, a: [6, 23], s: -30, o: [3, 18], u: [-70], r: 160, e: 1, oe: 1 },
    { h: [-6, 59], n: [-17, 45], b: 3.6, a: [-2, 24], s: -60, o: [-7, 19], u: [-96], r: 146, e: 1, oe: 1 },
    { h: [-2, 57], n: [-7, 40], b: 1, a: [-6, 14], s: -110, o: [-14, 18], u: [-140], r: 168 }];
  L.stagger = [
    { h: [-5, 58], n: [-13, 43], b: 3, a: [4, 22], s: -40, o: [-3, 17], u: [-80], r: 158, fg: 1 },
    { h: [-5, 58], n: [-14, 43], b: 2.6, a: [-10, 15], s: -120, o: [-18, 18], u: [-150], r: 156, fg: 1, y: 74 },
    { h: [-1, 56.6], n: [-3, 38], b: 0.4, a: [-12, 13], s: -140, o: [-13, 17], u: [-160], r: 176, y: 40 },
    { h: [2, 56.6], n: [6, 38.8], b: -1, a: [2, 10.6], s: -110, o: [-4, 12], u: [-128], r: 192, y: 60 },
    { h: [1, 56], n: [3, 37.6], a: [8, 11], s: -70, o: [2, 11], u: [-100], r: 186, y: 100 },
    { a: [4, 12], s: -84, o: [-5, 13], u: [-112], r: 178 },
    { a: [6, 12.6], s: -74, o: [-4, 13.4], u: [-108] }];
  L.clash = [
    { h: [2, 57], n: [5, 40], b: 1, a: [23, 29], s: 34, o: [21, 24], u: [62], of: 1, r: 190 },
    { h: [2.4, 57.4], n: [6, 40.6], b: 1.4, a: [24, 31], s: 40, o: [22, 25], u: [70], of: 1, r: 192 },
    { h: [1, 57], n: [3, 39.6], b: 0.6, a: [21, 30], s: 48, o: [19, 24], u: [74], of: 1, r: 186 },
    { h: [-1, 56], n: [-1, 38], a: [10, 18], s: -10, o: [6, 17], u: [-40] }];
  L.lock = [L.clash[0], L.clash[1]];
  L.leap = [                                                        // he pulls himself up by the rope he hangs on
    { h: [-3, 58], n: [-8, 44], b: 3, a: [2, 60], s: 120, e: 1, o: [-3, 22], u: [-110], r: 150 },
    { h: [-7, 62], n: [-9, 56], b: 4, a: [1, 80], s: 60, e: 1, o: [-10, 40], u: [-150], r: 110 },
    { h: [-6, 64], n: [-6, 62], b: 4, a: [2, 86], s: 70, e: 1, o: [6, 56], u: [-20], r: 60 }];
  L.air = [
    { h: [-7, 66], n: [2, 56], b: -4, a: [12, 52], s: 20, o: [10, 60], u: [40], r: 120, f: [0, 80], g: [4, 74] },
    { h: [-7, 66], n: [3, 55], b: -4, a: [13, 50], s: 10, o: [11, 58], u: [30], r: 126, f: [0, 80], g: [4, 74] }];
  L.fall = [                                                        // stretched, both points down: he comes like a plumb line
    { n: [0, 37], a: [4, 9], s: -86, o: [1, 9.6], u: [-94], g: [-2, 76] },
    { n: [0, 37], a: [3.4, 8.6], s: -88, o: [0.4, 9], u: [-92], g: [-2, 77] }];
  L.land = [
    { h: [-3, 50], n: [-3, 32], b: 3, a: [9, 5], s: 8, o: [-9, 5], u: [172], r: 176, e: 1, f: [0, 77], g: [-5, 60] },
    { a: [8, 9], s: -30, o: [-6, 10], u: [-150] }];
  L.spin = [
    { a: [20, 32], s: 0, o: [-18, 32], u: [180], y: 104 },
    { a: [-22, 33], s: 178, o: [20, 33], u: [2], y: 230 },
    { a: [24, 33], s: 0, o: [-20, 33], u: [178], y: 400 },
    { a: [14, 20], s: -40, o: [-12, 20], u: [-140], y: 464 }];
  L.launch = [                                                      // struck away: the rope swings him out, all of him streams behind
    { h: [-6, 58], n: [-14, 43], b: 3.4, a: [6, 27], s: -10, o: [4, 20], u: [-50], r: 150, e: 1, oe: 1 },
    { h: [-9, 60], n: [-24, 49], b: 3, a: [-10, 25], s: -50, o: [-14, 20], u: [-84], r: 130, fg: 1, g: [-4, 62] },
    { h: [-10, 61], n: [-27, 52], b: 2, a: [-26, 24], s: -80, o: [-34, 26], u: [-110], r: 124, fg: 1, g: [2, 60], y: 60 },
    { h: [-8, 59], n: [-22, 46], b: 0, a: [-34, 22], s: -130, o: [-38, 30], u: [-160], r: 140, y: 10, g: [4, 60] },
    { h: [-5, 57], n: [-13, 40], b: -1, a: [-24, 15], s: -140, o: [-26, 21], u: [-160], r: 160, y: -40 }];
  L.tumble = [                                                      // round and round on the rope, limp
    { h: [-3, 56.6], n: [-8, 38.6], b: -1, a: [-14, 13], s: -130, o: [-18, 17], u: [-150], r: 168, y: -60 },
    { h: [1, 56], n: [3, 37.6], a: [-6, 10], s: -110, o: [-2, 12], u: [-120], r: 184, y: -140 },
    { h: [2.4, 56.4], n: [7, 38.6], b: 1, a: [12, 12], s: -60, o: [14, 15], u: [-50], r: 194, y: -210 },
    { h: [0.6, 56], n: [1, 37.4], a: [8, 11], s: -80, o: [3, 12], u: [-96], r: 184, y: -250 },
    { a: [5, 12], s: -80, o: [-4, 13], u: [-106], y: -256 }];
  L.skid = [                                                        // his points scrape over the boards
    { h: [3, 55], n: [9, 37], b: 1.4, a: [16, 8], s: -28, o: [10, 6.4], u: [-40], r: 196 },
    { h: [3.4, 55], n: [10, 37], b: 1.6, a: [17, 7.4], s: -24, o: [11, 6], u: [-36], r: 198 }];
  L.slam = [                                                        // let down hard: shoulders and arms on the boards, the leg still held
    { h: [-3, 44], n: [-4, 26], b: 1, a: [10, 8], s: -20, o: [-14, 8], u: [-160], r: 180, f: [0, 70], g: [-8, 54] },
    { h: [-6, 28], n: [-14, 12], b: 3, a: [4, 3], s: 4, o: [-30, 4], u: [176], r: 130, f: [0, 50], g: [6, 34], e: 1 },
    { h: [-6, 29], n: [-13, 12.4], b: 2.4, a: [6, 3], s: 2, o: [-30, 4], u: [178], r: 126, f: [0, 51], g: [6, 38], e: 1 },
    { h: [-6, 28.4], n: [-13.4, 12], b: 2.4, a: [6, 3], s: 2, o: [-30, 4], u: [178], r: 128, f: [0, 51], g: [6, 37], e: 1 },
    { h: [-6, 29], n: [-13, 12.4], b: 2, a: [7, 3], s: 2, o: [-29, 4], u: [178], r: 132, f: [0, 51], g: [5, 38], e: 1 }];
  L.slamwall = [L.hit[0], L.hit[1], { h: [-6, 58], n: [-15, 42], b: 1, a: [-24, 20], s: -100, o: [-22, 28], u: [-150], r: 158 }, L.stagger[3], L.stagger[5]];
  L.rise = [                                                        // taken up again
    { h: [-4, 40], n: [-6, 22], b: 2, a: [8, 5], s: 0, o: [-16, 5], u: [178], r: 160, f: [0, 67], g: [2, 50] },
    { h: [-2, 50], n: [-3, 32], b: 1, a: [6, 8], s: -60, o: [-8, 8], u: [-120], r: 174, f: [0, 76], g: [-2, 58] },
    { h: [0.6, 57], n: [2, 39], a: [-3, 14], s: -110, o: [-9, 16], u: [-130], r: 186 }, L.idle[0]];
  L.bow = [L.idle[0], { a: [7, 34], s: 60, o: [-4, 35], u: [120], of: 1, e: 1, oe: 1 }, { n: [2, 37.6], b: 1, a: [5, 41], s: 72, o: [-3, 41], u: [108], of: 1, e: 1, oe: 1, r: 196 }, L.idle[1]];
  L.sheathe = [L.idle[0], { a: [10, 40], s: 100, o: [-6, 40], u: [80], e: 1, oe: 1 }, { a: [6, 52], s: 96, l: 12, o: [-6, 52], u: [84], e: 1, oe: 1 }, { a: [4, 14], l: 0, o: [-3, 14], u: [0, 1] }];
  L.victory = [L.idle[0], { a: [14, 26], s: -20, o: [-14, 26], u: [-160], fg: 0 }, { a: [22, 33], s: 40, o: [-20, 33], u: [140], r: 170 }, { a: [22, 34], s: 60, o: [-20, 34], u: [120], r: 166 }, { a: [22, 33.4], s: 56, o: [-20, 33.4], u: [124], r: 167 }];
  L.taunt = L.taunt2 = [L.idle[0], { a: [14, 22], s: 10, o: [8, 27], u: [-24], of: 1 }, { a: [16, 23], s: 14, o: [16, 25], u: [-16], of: 1, r: 188 }, L.idle[1]];
  L.kneel = [up({ h: [-7.4, 8.8], n: [3.4, 22], b: -2.4, f: [-17, 0], g: [-20, 0], a: [16, 1.6], s: 1, o: [10, 1.6], u: [9], r: -18 }), up({ h: [-7, 9.4], n: [3, 24], b: -2.6, f: [-17, 0], g: [-20, 0], a: [16, 1.6], s: 0, o: [10, 1.6], u: [8], r: -14 })];
  L.death = [L.hit[0], { h: [-3, 46], n: [-8, 28], b: 2, a: [6, 10], s: -40, o: [-16, 9], u: [-140], f: [0, 70], g: [-8, 52] },
    up({ h: [-9, 28], n: [-15, 12], b: 3, a: [2, 3], s: 4, l: 14, o: [-30, 3], u: [178], r: 140, f: [2, 44], g: [8, 28], y: 60 }), up({ h: [-6, 16], n: [-19, 9], b: 1, a: [-6, 2], s: 2, l: 14, o: [-36, 3], u: [178], r: 100, f: [14, 24], g: [16, 12], y: 40 }),
    up({ h: [-5, 7], n: [-22, 7], b: 0, a: [-12, 1.5], s: 2, l: 14, o: [-38, 1.6], u: [178], r: 90, f: [18, 8], g: [20, 2], y: 30 }), up({ h: [-5, 4.4], n: [-23, 4.4], a: [-13, 1.5], s: 2, l: 14, o: [-39, 1.5], u: [178], r: 90, f: [21, 1], g: [15, 0], y: 26 })];
  // the clips of his own
  G.clip('bl_swing', [420, 420], { loop: true, fast: 0.12, quiet: true, go: [60, 0] });
  G.clip('bl_climb', [90, 110, 90, 110], { loop: true, fast: 0.08, quiet: true, go: [0, 120] });
  L.bl_climb = [
    { h: [-5, 60], n: [-6, 52], b: 4, a: [1, 79], s: 100, e: 1, o: [0, 64], u: [80], oe: 1, r: 80 }, { h: [-4, 57], n: [-6, 46], b: 3.4, a: [1, 68], s: 100, e: 1, o: [1, 66], u: [90], oe: 1, r: 96 },
    { h: [-5, 60], n: [-6, 52], b: 4, a: [0, 64], s: 96, e: 1, o: [1, 79], u: [80], oe: 1, r: 80 }, { h: [-4, 57], n: [-6, 46], b: 3.4, a: [1, 66], s: 100, e: 1, o: [1, 68], u: [90], oe: 1, r: 96 }];
  G.clip('bl_whet', [260, 420, 200, 420, 300], { quiet: true, fast: 0.16 });
  L.bl_whet = [{ a: [11, 18], s: 16, o: [5, 23], u: [-20], of: 1 }, { a: [8, 17], s: 24, o: [15, 24], u: [204], of: 1, r: 188 }, { a: [15, 18], s: 24, o: [6, 23], u: [204], of: 1, r: 184 }, { a: [7, 17], s: 24, o: [16, 24], u: [204], of: 1, r: 190 }, L.idle[0]];
  G.clip('bl_curl', [260, 240, 900, 300, 260], { quiet: true, fast: 0.16 });
  L.bl_curl = [{ h: [-1, 57], n: [4, 41], b: 2, a: [8, 24], s: -40, o: [2, 24], u: [-80], r: 200 }, { h: [-5, 60], n: [9, 54], b: -3, a: [14, 40], s: -50, o: [6, 38], u: [-70], r: 250 }, { h: [-6, 61], n: [9, 59], b: -4, a: [15, 42], s: -60, o: [8, 40], u: [-80], r: 290, y: 60, k: [1, -1] }, { h: [-4, 59], n: [8, 48], b: -2, a: [15, 26], s: -60, o: [8, 24], u: [-90], r: 230 }, L.idle[0]];
  G.clip('bl_drop', [90, 90, 120, 160, 300], { contact: 1, snap: [0, 0.4, 0, 0, 0], fast: 0.03, quiet: true, go: [0, -160] });
  L.bl_drop = [{ h: [-2, 40], n: [-3, 22], b: 1, a: [9, 5], s: 0, o: [-12, 5], u: [178], f: [1, 66], g: [-9, 52] },
    up({ h: [-7, 26], n: [-12, 12], b: 3, a: [6, 2], s: 2, o: [-26, 2.4], u: [178], r: 138, f: [6, 45], g: [10, 28], y: 60, e: 1 }), up({ h: [-10, 16], n: [-1, 9], b: 2, a: [14, 2], s: 2, o: [-14, 2], u: [178], r: -120, f: [-22, 30], g: [-28, 18], y: 40 }),
    up({ h: [-11, 7], n: [4, 7], b: 0, a: [18, 1.6], s: 2, o: [2, 1.6], u: [176], r: -96, f: [-32, 12], g: [-34, 3], y: 20 }), up({ h: [-11, 4.4], n: [5, 6], b: -1, a: [18, 1.6], s: 2, o: [12, 1.6], u: [8], r: -50, f: [-36, 1], g: [-32, 0] })];
  G.clip('bl_lie', [900, 900], { loop: true, fast: 0.2, quiet: true });
  L.bl_lie = [up({ h: [-11, 4.4], n: [5, 6], b: -1, a: [18, 1.6], s: 2, o: [12, 1.6], u: [8], r: -50, f: [-36, 1], g: [-32, 0] }), up({ h: [-11, 4.8], n: [5, 7], b: -0.6, a: [18, 1.6], s: 2, o: [12, 1.6], u: [8], r: -40, f: [-36, 1], g: [-32, 0] })];
  G.clip('bl_crawl', [380, 320, 380, 320], { loop: true, fast: 0.16, quiet: true, go: [20, 0] });      // the arms do all of it; the legs have forgotten how
  L.bl_crawl = [up({ h: [-11, 5], n: [4, 11], b: -2, a: [27, 1.6], s: 4, o: [6, 1.6], u: [10], r: -14, f: [-36, 0.4], g: [-33, 0] }), up({ h: [-10, 6.4], n: [8, 9], b: -3, a: [19, 1.6], s: 4, o: [2, 1.6], u: [10], r: -40, f: [-34, 0.4], g: [-28, 1] }),
    up({ h: [-11, 5], n: [4, 11], b: -2, a: [6, 1.6], s: 4, o: [27, 1.6], u: [10], r: -10, f: [-36, 0.4], g: [-33, 0] }), up({ h: [-10, 6.4], n: [8, 9], b: -3, a: [2, 1.6], s: 4, o: [19, 1.6], u: [10], r: -40, f: [-30, 0.4], g: [-34, 0] })];
  G.clip('bl_up', [300, 300, 400, 500], { quiet: true, fast: 0.2 });
  L.bl_up = [L.kneel[1], up({ h: [-5, 17], n: [7, 28], b: -3, f: [3, 0], g: [-13, 0], a: [17, 3], s: 0, o: [12, 3], u: [4], r: -20 }), up({ h: [-3, 25], n: [5, 41], b: -3, f: [6, 0], g: [-6, 0], a: [12, 17], s: -70, o: [9, 16], u: [-80], r: -24 }), up({ h: [-1, 27], n: [2.4, 45], b: -2, f: [5, 0], g: [-5, 0], a: [6, 19], s: -84, o: [0, 19], u: [-96], r: -12 })];
  G.clip('bl_stand', [1000, 1000], { loop: true, fast: 0.2, quiet: true });
  L.bl_stand = [L.bl_up[3], up({ h: [-1, 26.8], n: [3, 44.4], b: -2.4, f: [5, 0], g: [-5, 0], a: [6.6, 18.4], s: -82, o: [0.6, 18.4], u: [-94], r: -16 })];
  var DOWN = { kneel: 1, death: 1, bl_drop: 1, bl_crawl: 1, bl_lie: 1, bl_up: 1, bl_stand: 1 };
  (function () { var k, V = G.POSE.rival; for (k in L) L[k] = L[k].map(pose); for (k in V) if (!L[k]) L[k] = V[k].map(function (p) { return p.h ? fill(BASE, over(p)) : pose({}); }); })();

  // ================================================================ how he is drawn
  var skin = mat([NI[0], NI[0], ST[2]], 0, 3), skinF = mat([NI[0], NI[0], NI[1]], 0, 3), wrapM = mat([BO[1], BO[3], BO[4]], 0, 3), wrapF = mat([NI[0], BO[1], BO[3]], 0, 3), RED = mat([CL[2], CL[3], CL[4]], 0, 3), vest = mat([NI[0], NI[0], ST[1]], 0, 3), HEMP = mat([BO[2], BO[3], BO[4]], 0, 3);
  var RAG = C.folds([0, 0, 0.06, 1, 0.12, 0, 0.2, 2, 0.28, 0, 0.36, 1, 0.45, 3, 0.52, 0, 0.6, 1, 0.68, 0, 0.77, 2, 0.86, 0, 0.93, 1]), FOLD = C.folds([0, 0, 0.1, 1, 0.18, 0, 0.32, 1, 0.38, 0, 0.55, 1, 0.62, 0, 0.8, 1, 0.86, 0]);
  function coatCol(U, V, T, inner) { if (V > 0.97 - RAG(U) * 0.11 || V > 0.3 && U > 0.47 && U < 0.54) return 0; return inner ? NI[0] : FOLD(U) > 0 && V > 0.12 ? ST[2] : NI[0]; }
  function tailCol(U, V, T, inner) { return V > 0.84 && M.abs(U - 0.5) < (V - 0.84) * 2.6 ? 0 : inner ? CL[2] : V > 0.44 && V < 0.58 ? CL[3] : CL[4]; }
  function limb(K, far) {                                            // an arm: black to the elbow, below it wound in strips of linen, as long as his body
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, dx = h[0] - e[0], dy = h[1] - e[1], l = M.sqrt(dx * dx + dy * dy) || 1, i, x, y, back = (far ? K.shF[2] : K.sh[2]) < 0; dx /= l; dy /= l;
    C.next(); C.cap(s[0], s[1], 2.7, e[0], e[1], 1.7, back ? skinF : skin); C.next(); C.cap(e[0] + dx, e[1] + dy, 1.9, h[0] - dx * 7, h[1] - dy * 7, 1.7, back ? skinF : skin); C.next(); C.cap(h[0] - dx * 8, h[1] - dy * 8, 1.8, h[0] - dx, h[1] - dy, 1.5, back ? wrapF : wrapM);
    for (i = l - 7; i < l - 2; i += 3) { x = e[0] + dx * i; y = e[1] + dy * i; C.line(x - dy * 1.8 - dx * 0.8, y + dx * 1.8 - dy * 0.8, x + dy * 1.8 + dx * 0.8, y - dx * 1.8 + dy * 0.8, NI[0], 1); }
    C.next(); C.hand(h[0], h[1], M.atan2(dy, dx) / RAD, back ? wrapF : wrapM, K.fg > 0.5 && !(K.L > 2), 1);
  }
  var EDGE = [0, -1.5, 13, -1.3, 17, 0.9, 12.6, 1.5, 0, 1.3];
  function edgeSh(x, y) { return y > 0.1 ? ST[5] : x > 14 ? ST[5] : ST[3]; }
  function knife(h, a, k) {                                          // short, broad, one edge; no guard, a ring at the end
    if (k < 0.1) return; var c = M.cos(a * RAD), s = M.sin(a * RAD), f = c < 0 ? -1 : 1; if (h[1] + s * 17 * k < 0.4) { a = M.asin(M.max(-1, (0.4 - h[1]) / (17 * k))) / RAD; if (c < 0) a = 180 - a; c = M.cos(a * RAD); s = M.sin(a * RAD); }
    C.next(); C.line(h[0] - c * 4, h[1] - s * 4, h[0] + c * 2, h[1] + s * 2, BO[0], 2); C.next(); C.poly(EDGE, edgeSh, h[0] + c * 1.6, h[1] + s * 1.6, a, k, f); C.next(); C.line(h[0] + c * 1.8 - s * 2, h[1] + s * 1.8 + c * 2, h[0] + c * 1.8 + s * 2, h[1] + s * 1.8 - c * 2, ST[5], 1);
  }
  function shin(K, far, B) {
    var h = far ? K.hipF : K.hipN, k = far ? K.knF : K.kn, f = far ? K.ftF : K.ft, a = [f[0], f[1] + B.ankle], dx = a[0] - k[0], dy = a[1] - k[1], l = M.sqrt(dx * dx + dy * dy) || 1, i, x, y; dx /= l; dy /= l;
    C.next(); C.cap(h[0], h[1], 3.3, k[0], k[1], 2.2, far ? skinF : skin); C.next(); C.cap(k[0], k[1], 2.3, a[0], a[1], 1.7, far ? skinF : skin);
    for (i = 5; i < l - 1; i += 4) { x = k[0] + dx * i; y = k[1] + dy * i; C.line(x - dy * 1.6, y + dx * 1.6, x + dy * 1.6 + dx, y - dx * 1.6 + dy, far ? BO[1] : BO[3], 1); }
    C.next(); C.cap(a[0] + dx * 0.4, a[1] + dy * 0.4, 1.7, a[0] + dx * 1.6 + (K.U[1] < 0 ? 2.8 : 3.2), a[1] + dy * (K.U[1] < 0 ? 3.4 : 0) - (K.U[1] < 0 ? 0 : 0.8), 1.2, far ? skinF : skin);
  }
  function noose(K, B) {                                             // four turns of rope round the ankle, the knot, and the first piece of what holds him
    var f = K.ft, k = K.kn, a = [f[0], f[1] + B.ankle], dx = a[0] - k[0], dy = a[1] - k[1], l = M.sqrt(dx * dx + dy * dy) || 1, i; dx /= l; dy /= l;
    C.next(); for (i = 0; i < 3; i++) C.line(a[0] - dx * (i * 1.7) - dy * 2.6, a[1] - dy * (i * 1.7) + dx * 2.6, a[0] - dx * (i * 1.7 - 0.8) + dy * 2.6, a[1] - dy * (i * 1.7 - 0.8) - dx * 2.6, i & 1 ? BO[3] : BO[4], 2);
    C.next(); C.cap(a[0] - dy * 2, a[1] + dx * 2, 1.7, a[0] - dy * 1.4 + dx * 2, a[1] + dx * 1.4 + dy * 2, 1.4, HEMP);
  }
  // his own copy of the mask, a third larger than elsewhere, so that it can be read head down: two long cuts, a line for a mouth, and a crack from the brow (he has hit his head)
  var FB = new Uint8Array(40 * 48), HOOD = [-6.4, -2, -7, 3, -5, 7.6, 0, 9.4, 4.6, 7.8, 6.6, 3.4, 6.4, -3, 4.6, -8, 0, -9.6, -4.6, -7.6];
  function mask(K, x, y, ang, yaw) {                                 // yaw: where it looks, + = ahead
    var D = C.D, side = M.abs(yaw) > 58, w = M.min(40, M.round((side ? 8 : 10) * D)), h = M.min(48, M.round(14 * D)), t = M.max(1, M.round(0.75 * D)), i, j, v, q, l, r, c, e = M.round(h * 0.42), n, fl = yaw < 0, o;
    function row(X, Y, N, col, T) { var a, b; for (b = 0; b < T; b++) for (a = 0; a < N; a++) { o = (Y + b) * w + (fl ? w - 1 - X - a : X + a); if (X + a >= 0 && X + a < w && Y + b >= 0 && Y + b < h && FB[o]) FB[o] = col; } }
    FB.fill(0); for (j = 0; j < h; j++) { v = (j + 0.5) / h * 2 - 1; q = w / 2 * (v < -0.1 ? M.pow(M.max(0, 1 - M.pow(-(v + 0.1) / 0.94, 2.6)), 0.5) : 1 - 0.6 * M.pow((v + 0.1) / 1.1, 2.4)); l = M.round(w / 2 - q); r = w - l; for (i = l; i < r; i++) FB[j * w + (fl ? w - 1 - i : i)] = i < l + t && v > -0.2 || j >= h - t ? BO[3] : BO[5]; }
    c = side ? w - t : M.round(w * (0.5 + 0.2 * M.sin(M.abs(yaw) * RAD))); n = M.round(3 * D);
    row(c - n - t, e, n, NI[0], M.max(1, M.round(1.3 * D))); row(c - n - t, e + t, t, NI[0], M.round(1.4 * D)); if (!side) { row(c + t, e, M.min(n, w - c - 2 * t), NI[0], M.max(1, M.round(1.3 * D))); row(c, e + 2 * t, t, BO[2], M.round(1.6 * D)); }
    row(c - M.round(2 * D), M.round(h * 0.76), M.round((side ? 2 : 4) * D), NI[0], t); for (i = 0; i < e; i += 1) row(M.round(w * 0.24) + (i >> 1), i, 1, NI[0], 1);
    C.stamp(FB, w, h, x, y, ang);
  }
  function head(K) {
    var hung = K.U[1] < 0 && M.cos(K.r * RAD) < 0.3, yaw = hung ? -(29 + 104 - K.yaw + (K.look - K.yaw)) : 29 + (K.U[1] < 0 ? 0 : K.look), a = C.step(K.r, 12), r = a * RAD, s; yaw = C.near(0, yaw); s = M.sin(yaw * RAD);
    C.next(); C.poly(HOOD, NI[0], K.head[0] - 0.9 * s * M.cos(r), K.head[1] - 0.9 * s * M.sin(r), a); if (M.abs(yaw) > 106) return; C.next(); mask(K, K.head[0] + 0.9 * s * M.cos(r), K.head[1] + 0.9 * s * M.sin(r), a, yaw);
  }
  function wrap(K, k) { var n = K.neck, U = K.U, F = K.F; C.next(); C.cap(n[0] - F[0] * 2.8 + U[0] * k, n[1] - F[1] * 2.8 + U[1] * k, 2, n[0] + F[0] * 2.8 + U[0] * k, n[1] + F[1] * 2.8 + U[1] * k, 2.1, RED); }

  G.body('ringer', {
    px: true, from: 'rival', poses: 'rival', manner: false, scale: [1, 1], face: 38, shoulder: 6, hipw: 2.2, drop: 3, arm: [14, 15], leg: [13.8, 13.6], ankle: 2, blade: 17, head: [8, 0.6], armw: [2.7, 1.9, 1.5], legw: [3.2, 2.2, 1.7],
    mat: { arm: skin, armF: skinF, glove: wrapM, gloveF: wrapF, leg: skin, legF: skinF, boot: skin, bootF: skinF }, solid: [4.6, 4.2, 2.6], over: L,
    cloth: [
      { id: 'coat', C: 12, N: 6, th: [40, 320], pin: 'hip', lean: 0, top: [3.6, 4.2], drop: 1, hem: [6.6, 6.4], len: function (th) { return 14 + 5 * (0.5 - 0.5 * M.cos(th * RAD)); }, mem: 0.02, air: 2.2, col: coatCol, sub: 2 },
      { id: 'tail', chain: true, N: 12, len: 38, w: 5, dir: [-0.12], wid: function (v) { return 4 + 2.6 * v; }, ph: 0, air: 3.2, mem: 0.012, at: function (K, o) { o[0] = K.neck[0] - (K.U[1] < 0 ? 6.4 : 4); o[1] = K.neck[1] + (K.U[1] < 0 ? 2.4 : 0); o[2] = -3; }, col: tailCol, solid: false },
      { id: 'end', chain: true, N: 7, len: 17, w: 2.8, dir: [-0.2], wid: function (v) { return 2.4 + 1.4 * v; }, ph: 2, air: 3, mem: 0.012, at: function (K, o) { o[0] = K.neck[0] - (K.U[1] < 0 ? 7 : 4.4); o[1] = K.neck[1]; o[2] = -2; }, col: tailCol, solid: false }
    ],
    // in line with the rope, arms and head late. What was added is taken off again before the next clip is blended in
    live: function (P, s, a) {
      var q = s.bl || (s.bl = { d: new Float32Array(37), bt: 9, clip: '', v: 0, w: 0 }), i, k, d = q.d, w, r, x, y, c, n, t, dir = a.flip ? -1 : 1, on = !DOWN[a.clip] && !a.stiff, dt = 0.0167, HS = [0, 2, 5, 7, 11, 16, 25];
      if (s.bt < s.bd && (s.bt < q.bt || q.clip !== a.clip)) { w = 1 - s.bt / s.bd; for (i = 0; i < 37; i++) { s.Q[i] -= d[i]; P[i] -= d[i] * w; } } q.bt = s.bt; q.clip = a.clip;
      for (i = 0; i < 37; i++) d[i] = P[i];
      t = a.rope && on ? M.atan2((a.rope.x - a.x) * dir, TOP - MID) * 1.3 : 0; if (t > 0.9) t = 0.9; if (t < -0.9) t = -0.9; q.w += (t - q.w) * 0.35;
      q.v += (M.max(-220, M.min(220, s.vx || 0)) - q.v) * 0.3; x = on ? q.v * 0.05 : 0;
      P[11] -= x; P[16] -= x * 1.1; P[25] -= x; P[14] -= x * 2.4; P[32] -= x * 2.4; P[2] -= x * 0.25; P[20] -= x * 1.4;
      if (M.abs(q.w) > 0.004) {
        c = M.cos(q.w); n = -M.sin(q.w); for (k = 0; k < 7; k++) { i = HS[k]; x = P[i]; y = P[i + 1] - MID; P[i] = x * c - y * n; P[i + 1] = x * n + y * c + MID; }
        r = -q.w / RAD; P[14] += r; P[32] += r; P[20] += r;
      }
      if (P[12] < 4) P[12] = 4; if (P[17] < 4) P[17] = 4;
      for (i = 0; i < 37; i++) d[i] = P[i] - d[i];
      if (!a.ank) a.ank = [0, 0]; a.ank[0] = a.x + dir * P[5]; a.ank[1] = P[6] + 2 - a.y;
    },
    draw: function (C, K) {
      var B = this, hung = K.U[1] < 0, first = K.sh[2] < K.shF[2], near = first; K.sF = K.u[0];
      C.sheet(K.end, 0); C.next(); C.sheet(K.coat, -1);
      if (first) { knife(K.hand, K.s, K.L / 17); limb(K, false); } else { if (K.u[1] < 0.5) knife(K.handF, K.sF, 1); limb(K, true); }
      shin(K, true, B); shin(K, false, B); noose(K, B);
      C.next(); C.cap(K.mid[0], K.mid[1], 3.4, K.hip[0], K.hip[1], 3.4, vest); C.cap(K.neck[0] - K.U[0] * 4.6, K.neck[1] - K.U[1] * 4.6, 5, K.mid[0], K.mid[1], 3.6, vest);
      C.next(); C.line(K.hip[0] - 3.4, K.hip[1] - K.U[1] * -2, K.hip[0] + 3.4, K.hip[1] - K.U[1] * -2, BO[3], 2);
      C.next(); C.sheet(K.coat, 1);
      C.next(); C.sheet(K.tail, 0); wrap(K, -0.6); wrap(K, 1.2); head(K); if (!hung) wrap(K, 0);
      if (near) { if (K.u[1] < 0.5) knife(K.handF, K.sF, 1); limb(K, true); } else { knife(K.hand, K.s, K.L / 17); limb(K, false); }
    }
  });
  R.Ringer = { pose: pose, up: up, DOWN: DOWN, L: L, set: function (n, list) { L[n] = list.map(pose); var d = R.Art.anim('ringer', n); if (d) d.pose = null; } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
