// SHOW ME MY RIVAL 2.0 - the duel's own stage: the rule is the choreography.
// Each fighter wears the blows he still holds as hilts on his back. After the press both draw. The loser's blade is
// knocked into the field and stands there, dark, until his hand comes back. The winner lets go of his own blade and
// the one it hit takes it and wears it at the hip in its owner's colour (blue is yours, red is his). The winner is
// left standing with an empty hand. The weight of the blow sets the size of everything: flick, step, skid, knee,
// off the ground, and from 9 up the camera goes far back and the blow moves the horizon.
// One pixel size, flat colours, held drawings. The bodies are the move library's (R.Beats.body), drawn here with a
// camera of our own. Nothing is rolled: the same state gives the same picture.
//   st = R.DuelStage.stage({ W, H, step: 1..7, sc })      the interface of R.Stage0.stage, and:
//   st.res = res (set before play) ; st.after(res) ; st.fall(side) ; st.cutHim() ; st.settle() ; st.thumb = fn -> T|null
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
    { sky: '#a8a1b8', band: '#e4cbc5', band2: '#f6e6d8', far: '#9a90a6', ground: '#12131c', gmark: '#222431', sword: '#75718e', swordL: '#f6e6d8', sun: '#fffaf0', sunAt: [-120, 34, 19], clouds: [[-150, 96, 90], [40, 120, 130], [150, 78, 60]], bh: 50, sx: -34, ss: 0.62, z: 0.78, cx: 0 },
    { sky: '#c6d2d9', band: '#dbe4e8', band2: '#eef2f1', far: '#a1aebb', ground: '#141821', gmark: '#252c39', sword: '#a6b2bf', swordL: '#eef2f1', sunAt: [150, 108, 13], shadow: -1, bh: 44, sx: 34, ss: 1.12, z: 1, cx: 0 },
    { sky: '#d3e0ea', band: '#e4edf2', band2: '#f4f7f6', far: '#9db0c2', ground: '#1a212c', gmark: '#2d3848', sword: '#a0b0c1', swordL: '#f4f7f6', sunAt: [40, 190, 13], clouds: [[-170, 150, 120], [90, 172, 80], [-20, 124, 50]], birds: 1, bh: 40, sx: 118, ss: 0.7, z: 0.72, cx: 10 },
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
    hand: { y: 43, t: 76, tw: 0.3, h: -8, af: [-28, -12], ab: [-100, -85], lf: [14, 0], lb: [-11, 0], c: -105, cl: 0.9 }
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
    hand: { y: 44, t: 78, tw: 0.2, h: -14, af: [-40, -28], ab: [-95, -88], lf: [10, 0], lb: [-8, 0], c: -95, cl: 1 }
  };
  var BL = { S: 46, G: 36, F: 41 };

  function stage(o) {
    var W = o.W, H = o.H, sc = o.sc, stepNo = M.max(1, M.min(7, o.step || 1)), L = LOOKS[stepNo - 1];
    var ras = R.Beats.raster(W, H), pal = {}, rgb = [[0, 0, 0]], i, CX = W / 2, FY = M.round(H * 0.72);
    for (i = 0; i < KEYS.length; i++) { pal[KEYS[i]] = i + 1; rgb[i + 1] = hex(L[KEYS[i]] || FIX[KEYS[i]] || '#ff00ff'); }
    function hex(s) { return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)]; }
    var BASE = { x: L.cx, y: 0, z: L.z, r: 0 }, cam = P(BASE), T = 0, keys = [], canvas = null, img = null, idleT = 0, lastWind = -1, lastSettle = { p: -1, r: -1 };
    // what is on the field. A fighter: pose, x, f, lift (off the ground), bl (blade length), bc (blade colour)
    var S = {
      p: { who: 'p', set: PL, pose: PL.idle, x: -58, f: 1, home: -58, lift: 0, bl: 46, bc: 'blue', n: 6, held: null, planted: 0 },
      r: { who: 'r', set: RV, pose: RV.idle, x: 58, f: -1, home: 58, lift: 0, bl: 46, bc: 'red', n: 6, held: null, planted: 0 },
      free: [], ring: [], furrows: [], fx: {}, front: 'p', shud: 0
    };
    var stg = { st: S, res: null, thumb: null };

    // ---------------------------------------------------------------- camera and the flat picture
    var cr = 1, sr = 0;
    function rot(x, y) { if (!cam.r) return [x, y]; var dx = x - CX, dy = y - H * 0.5; return [CX + dx * cr - dy * sr, H * 0.5 + dx * sr + dy * cr]; }
    function wx(x) { return CX + (x - cam.x) * cam.z; }
    function wy(y) { return FY - (y - cam.y) * cam.z; }
    function quad(x, y, w, h, c) {          // a screen rectangle, turned with the camera
      if (!cam.r) { ras.rect(x, y, w, h, pal[c]); return; }
      var a = rot(x, y), b = rot(x + w, y), d = rot(x + w, y + h), e = rot(x, y + h); ras.poly([a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]], pal[c]);
    }
    function wpoly(pts, c) { for (var q = [], j = 0, a; j < pts.length; j += 2) { a = rot(wx(pts[j]), wy(pts[j + 1])); q.push(a[0], a[1]); } ras.poly(q, pal[c]); }
    function wline(x0, y0, x1, y1, th, c) { var a = rot(wx(x0), wy(y0)), b = rot(wx(x1), wy(y1)); ras.line(a[0], a[1], b[0], b[1], th, pal[c]); }
    // a sword on its own: (x, y) is the pommel, a the way the point looks
    function sword(x, y, a, len, c) {
      var d = dir(a), n = [-d[1], d[0]], th = M.max(2, M.round(2.1 * cam.z)), g = len * 0.2;
      wline(x, y, x + d[0] * len, y + d[1] * len, th, c);
      wline(x + d[0] * g - n[0] * 4, y + d[1] * g - n[1] * 4, x + d[0] * g + n[0] * 4, y + d[1] * g + n[1] * 4, th, c);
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
      quad(-60, fy - M.max(2, 4 * zk), W + 120, M.max(2, 4 * zk) + 1, 'far');
      quad(-80, fy, W + 160, H + 80, 'ground');
      if (L.shadow !== undefined) { u = rot(bx - 9 * L.ss, fy); x = rot(bx + 9 * L.ss, fy); y = rot(bx + L.shadow * 90 + 26, H + 40); j = rot(bx + L.shadow * 90 - 26, H + 40); ras.poly([u[0], u[1], x[0], x[1], y[0], y[1], j[0], j[1]], pal.gmark); }
      for (j = 1; j < 5; j++) {              // marks in the ground: the nearer row moves faster
        y = fy + j * j * 4.5 * cam.z + 2; u = 1 + j * 0.4;
        for (x = -6; x < 7; x++) { bx = CX + (x * 70 + (j * 29 % 50) - cam.x) * cam.z * u; if (bx > -30 && bx < W + 30) quad(bx, y, M.max(3, 9 * cam.z * u), j > 2 ? 2 : 1, 'gmark'); }
      }
      for (j = 0; j < S.furrows.length; j++) { x = wx(M.min(S.furrows[j][0], S.furrows[j][1])); quad(x, fy, wx(M.max(S.furrows[j][0], S.furrows[j][1])) - x, M.max(2, M.round(3 * cam.z)), 'far'); }
    }
    // the hilts on a back, and the one blade held for the other at the hip
    function hilts(f, p) {
      var hy = p.y === undefined ? 46 : p.y, t = p.t === undefined ? 84 : p.t, r = (p.r || 0) * DEG, c0 = M.cos(r), s0 = M.sin(r), U = dir(t), V = dir(t - 90), out = [], j, a, b, d, n, g;
      function w(q) { var x = q[0], y = q[1] - hy; return [f.x + f.f * (x * c0 - y * s0), hy + x * s0 + y * c0 + f.lift]; }
      function Tt(u, v) { return [U[0] * u + V[0] * v, hy + U[1] * u + V[1] * v]; }
      for (j = 0; j < f.n; j++) {
        a = Tt(25 - j * 2.6, -4); d = dir(t + 44 + j * 16); n = [-d[1], d[0]]; b = [a[0] + d[0] * 22, a[1] + d[1] * 22]; g = [a[0] + d[0] * 14, a[1] + d[1] * 14];
        out.push({ c: 'ink', k: 'bar', p: w(a).concat(w(b)) }, { c: 'ink', k: 'bar', p: w([g[0] - n[0] * 3.4, g[1] - n[1] * 3.4]).concat(w([g[0] + n[0] * 3.4, g[1] + n[1] * 3.4])) });
      }
      if (f.held) {
        a = Tt(8, -2); d = dir(t + 128); n = [-d[1], d[0]]; b = [a[0] + d[0] * 34, a[1] + d[1] * 34]; g = [a[0] - d[0] * 7, a[1] - d[1] * 7];
        out.push({ c: f.who === 'p' ? 'red' : 'blue', k: 'bar', p: w(g).concat(w(b)) }, { c: f.who === 'p' ? 'red' : 'blue', k: 'bar', p: w([a[0] - n[0] * 4, a[1] - n[1] * 4]).concat(w([a[0] + n[0] * 4, a[1] + n[1] * 4])) });
      }
      return out;
    }
    function figure(f) {
      var p = P(f.pose, { x: f.x, f: f.f }), sh, j, s, q, n, k = f.who === 'r' ? 1.14 : 1, th = M.max(2, M.round(2.1 * cam.z)), a, b;
      if (p.b !== undefined && !p.bl) p.bl = f.bl;
      sh = R.Beats.body(p, f.who === 'r' ? 'rival' : 'you');
      for (j = 0; j < sh.length; j++) if (sh[j].k === 'poly' && sh[j].p.length === 16) break;
      if (f.who === 'r') sh.splice(j + 1, 3);                 // the library grows three blades out of his back: here his back says what he holds
      Array.prototype.splice.apply(sh, [j, 0].concat(hilts(f, p)));
      function X(x) { return f.x + (x - f.x) * k; } function Y(y) { return (y + lf) * k; }
      var lf = 0;
      for (j = 0; j < sh.length; j++) {
        s = sh[j]; lf = s.k === 'bar' ? 0 : f.lift;
        if (s.k === 'bar') { wline(X(s.p[0]), Y(s.p[1]), X(s.p[2]), Y(s.p[3]), th, s.c); continue; }
        if (s.k === 'blade') { wline(X(s.p[0]), Y(s.p[1]), X(s.p[2]), Y(s.p[3]), th + 2, 'edge'); wline(X(s.p[0]), Y(s.p[1]), X(s.p[2]), Y(s.p[3]), th, f.bc); continue; }
        if (s.k === 'hilt') { wline(X(s.p[0]), Y(s.p[1]), X(s.p[2]), Y(s.p[3]), th + 2, 'ink'); continue; }
        for (q = [], n = 0; n < s.p.length; n += 2) q.push(X(s.p[n]), Y(s.p[n + 1]));
        if (s.k === 'smear') { for (n = 0; n < q.length; n += 2) wline(q[n], q[n + 1], q[(n + 2) % q.length], q[(n + 3) % q.length], 3, 'edge'); continue; }
        wpoly(q, s.c === 'blade' ? f.bc : s.c);
      }
      lf = f.lift; a = sh.hand; b = sh.chest; f.hand = [X(a[0]), Y(a[1])]; f.chest = [X(b[0]), Y(b[1])];
    }
    function slot(side, j) { return side === 'p' ? -36 + j * 6 : 36 - j * 6; }       // where a spent blade stands
    function render() {
      var j, b, fx = S.fx, px = ras.px, d, x, T0 = stg.thumb ? stg.thumb() : null, a = S.p, h = S.r, sp = a.pose, sh = h.pose, idle = !busy() && !T0, k;
      cr = M.cos((cam.r || 0) * DEG); sr = M.sin((cam.r || 0) * DEG);
      if (T0) thumbPoses(T0);
      if ((idle || T0) && M.floor(idleT / 0.55) % 2) { a.pose = P(a.pose, { y: a.pose.y - 1, c: a.pose.c + 7 }); h.pose = P(h.pose, { c: h.pose.c + 6 }); }
      back();
      for (k = 0; k < 2; k++) { b = k ? h : a; for (j = 0; j < b.planted; j++) { x = slot(b.who, j); sword(x + (j % 2 ? 7 : -4) * (k ? -1 : 1), 30 + (j % 3) * 2, k ? -100 + (j % 2) * 14 : -80 - (j % 2) * 14, 31 + (j % 3) * 2, 'ink'); } }
      for (j = 0; j < S.ring.length; j++) sword(S.ring[j][0] + S.ring[j][1], 28, -90 - (S.ring[j][1] > 0 ? 9 : -9), 29, 'ink');
      if (S.front === 'p') { figure(h); figure(a); } else { figure(a); figure(h); }
      for (j = 0; j < S.free.length; j++) { b = S.free[j]; sword(b.x, b.y, b.a, b.len, b.c); }
      if (fx.dust) for (j = 0; j < fx.dust.length; j += 2) { x = fx.dust[j]; d = fx.dust[j + 1]; wpoly([x, 0, x + d * 16, 0, x + d * 22, 8, x + d * 9, 3], 'ink'); wpoly([x + d * 6, 0, x + d * 12, 0, x + d * 10, 13], 'ink'); }
      if (fx.lines) for (j = 0; j < 9; j++) { x = 30 + (j * 53 % 70); ras.rect(fx.lines > 0 ? (j * 71 % 60) : W - x - (j * 71 % 60), M.round(H * (0.08 + 0.07 * j) + (j * 37 % 9)), x, 1 + (j % 3 === 0 ? 1 : 0), pal.ink); }
      if (fx.trail) wline(fx.trail[0], 40, fx.trail[1], fx.trail[2], 1, 'blade');
      if (fx.hit) impact(fx.hit);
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
      a.bc = 'blue';
      if (T0.who === 'r') {
        h.pose = r <= 0 ? RV.kneel : r < 0.45 ? RV.knee2 : r < 1 ? RV.half : RV.idle;
        a.pose = s > 0 && T0.touched ? (s < 0.3 ? PL.raise : s < 0.6 ? PL.cut1 : s < 0.85 ? PL.cut2 : PL.cut3) : !T0.touched ? PL.draw0 : PL.hand;
      } else {
        a.pose = r < 0.3 ? PL.down : r < 0.55 ? PL.sit : r < 0.85 ? PL.knee : PL.idle;
        h.pose = T0.alone ? RV.idle : r < 0.55 ? RV.hand : RV.open; if (T0.alone) h.f = 1;
      }
    }

    // ---------------------------------------------------------------- the timeline: keys on a stepped clock
    function K(t, d, fn) { keys.push({ t: t, d: d || 0, fn: fn, done: false }); }
    function busy() { for (var j = 0; j < keys.length; j++) if (!keys[j].done) return true; return false; }
    function endT() { for (var j = 0, e = T; j < keys.length; j++) if (keys[j].t + keys[j].d > e) e = keys[j].t + keys[j].d; return e; }
    function step(dt) {
      var j, k, u; T += dt;
      for (j = 0; j < keys.length; j++) { k = keys[j]; if (k.done || T < k.t) continue; if (k.d > 0 && T < k.t + k.d) k.fn(M.min(0.999, M.floor((T - k.t) * 24) / 24 / k.d)); else { k.done = true; k.fn(1); } }
      if (!busy()) keys.length = 0;
    }
    function skip() { for (var j = 0; j < keys.length; j++) if (!keys[j].done) { keys[j].done = true; keys[j].fn(1); } keys.length = 0; S.fx = {}; S.free.length = 0; stg.tR = 0; }
    function shot(o) { cam = { x: o.x || 0, y: o.y || 0, z: o.z || 1, r: o.r || 0 }; }
    function fit(z, a, b) { return M.min(z, (W - 10) / (M.abs(a - b) + 70)); }      // never so near that one of the two leaves the picture
    function pose(f, name, o) { f.pose = o ? P(f.set[name], o) : f.set[name]; }
    function dust(x, d) { S.fx.dust = (S.fx.dust || []).concat([x, d]); }
    // a blade in the air from a to b, turning. done(f) when it arrives.
    function fly(t, d, a, b, arc, a0, a1, c, len, done) {
      var f = { x: 0, y: 0, a: a0, len: len, c: c }, on = false;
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
    function home() { S.p.x = S.p.home; S.r.x = S.r.home; S.p.f = 1; S.r.f = -1; S.p.lift = S.r.lift = 0; pose(S.p, 'idle'); pose(S.r, 'idle'); S.fx = {}; S.front = 'p'; shot(BASE); S.shud = 0; }

    // ---------------------------------------------------------------- one exchange: the draw, the wind-up, the blow, and what the weight does
    function play(x) {
      var res = stg.res || { p: { k: x.you, w: x.weight }, r: { k: x.he, w: x.weight }, won: x.won === 'you' ? 'p' : x.won === 'he' ? 'r' : null, pot: 0, turn: 0 };
      var w = res.won, A = S[w || 'p'], B = S[w === 'p' ? 'r' : 'p'], dA = A.f, wk = res[A.who].k, lk = res[B.who].k, wt = w ? res[w].w + (res.pot || 0) : 0;
      var size = !w ? 0 : wt >= 9 ? 6 : wt >= 5 ? 5 : wt, heavy = M.min(1, M.max(0, wt - 1) / 8), alt = (res.turn || 0) % 2, t, tS, tHit, tR, wd, n, ws, cA, cB, mid, hd, AH = !!res[A.who].held, BH = !!res[B.who].held, tInv;
      stg.res = null; skip(); home(); T = 0; stg.size = size; stg.alt = alt;
      // the wind-up shot: never the one the last exchange began with
      n = ((res.turn || 0) * 2 + stepNo + (w === 'r' ? 1 : 0)) % 5; if (n === lastWind) n = (n + 1) % 5; lastWind = n;
      ws = [{ x: L.cx, z: L.z }, { x: A.x * 0.72, z: 1.3 }, { x: 0, z: 0.66, y: -24 }, { x: B.x * 0.72, z: 1.34 }, { x: 0, z: 1.08, r: 4 * dA }][n];
      if (size === 6) ws = { x: A.x * 0.9, z: 1.5, y: 30 };
      function arm(f, held) { f.bl = BL[res[f.who].k]; f.bc = (f.who === 'p') === !held ? 'blue' : 'red'; }      // a blade keeps its owner's colour in any hand
      arm(A, AH); arm(B, BH);
      K(0, 0, function () { shot(ws); pose(A, AH ? 'hip0' : 'draw0'); pose(B, BH ? 'hip0' : 'draw0'); });
      K(0.12, 0, function () { pose(A, AH ? 'hip1' : 'draw1', { bl: 22 }); pose(B, BH ? 'hip1' : 'draw1', { bl: 22 }); if (AH) A.held = null; else A.n = M.max(0, A.n - 1); if (BH) B.held = null; else B.n = M.max(0, B.n - 1); sfx('tick', { vol: 0.5 }); });
      t = 0.26; wd = 0.34 + heavy * 0.4;
      if (size === 6) {          // a last blow: the field goes quiet and far before it
        K(0.45, 0, function () { shot({ x: 0, z: 0.34, y: -70 }); pose(A, 'wind' + wk); pose(B, 'wind' + lk); hush(true); });
        K(1.5, 0, function () { shot({ x: A.x * 0.8, z: 1.25, y: 12 }); S.fx.lines = dA; });
        t = 1.5; wd = 0.36;
      } else K(t, 0, function () { pose(A, 'wind' + wk); pose(B, 'wind' + lk); if (size >= 4) hush(true); });
      tS = t + wd; tHit = tS + 0.08;
      // where they meet: the Strike goes to him, the Guard lets him come, the Feint is already beside him
      mid = alt ? 8 * dA : -6 * dA;
      if (!w || wk === lk) { cA = mid - dA * 30; cB = mid + dA * 30; }
      else if (wk === 'G') { cA = A.home + dA * (alt ? 10 : 0); cB = cA + dA * 54; }
      else if (wk === 'S') { cB = B.home - dA * (alt ? 0 : 12); cA = cB - dA * 58; }
      else { cB = B.home - dA * (alt ? 10 : 0); cA = cB - dA * 46; }
      if (w && wk !== lk && wk !== 'S') K(tS - 0.14, 0, function () { pose(A, 'pre' + wk); if (wk === 'G') { pose(B, 'hit' + lk); B.x = cB - dA * 0; A.x = cA; } });
      if (!w) {                  // the same blow from both and nobody hurt: they lock, let go together, and each plants his blade
        K(tS, 0, function () { A.x = cA; B.x = cB; pose(A, 'hit' + wk); pose(B, 'hit' + lk); shot({ x: mid, z: 1.25 }); S.fx.lines = 0; });
        K(tHit, 0, function () { pose(A, 'hit' + wk, { sw: 0 }); pose(B, 'hit' + lk, { sw: 0 }); S.fx.hit = [mid, 52, 20, 90, 'block']; hush(false); });
        K(tHit + 0.3, 0, function () { S.fx = {}; pose(A, 'lost' + wk); pose(B, 'lost' + lk); A.x -= dA * 10; B.x += dA * 10; shot({ x: mid, z: fit(0.9, A.x, B.x) }); });
        K(tHit + 0.55, 0, function () { pose(A, 'open'); pose(B, 'open'); });
        drop(A, tHit + 0.55, AH ? B : A, 0.3); drop(B, tHit + 0.55, BH ? A : B, 0.3);
        tR = tHit + 0.95; tInv = tHit;
      } else {
        if (wk === lk) {         // the same blow from both, and one comes through: the bind, then the push
          K(tS, 0, function () { A.x = cA; B.x = cB; pose(A, 'hit' + wk); pose(B, 'hit' + lk); shot({ x: mid, z: 1.2 }); S.fx.hit = [mid, 52, 16, 90, 'block']; });
          K(tS + 0.2, 0, function () { S.fx = {}; pose(A, 'wind' + wk); pose(B, 'lost' + lk); });
          tS += 0.36; tHit += 0.36;
        }
        hd = 0.1 + size * 0.035;
        K(tS, 0, function () { A.x = cA; B.x = cB; pose(A, 'hit' + wk); pose(B, 'lost' + lk); S.front = A.who; S.fx.lines = size >= 2 ? dA : 0;
          shot(size === 1 ? { x: (cA + cB) / 2, z: 1.32 } : size === 2 ? { x: (cA + cB) / 2, z: 1.05, r: -3 * dA } : size === 3 ? { x: (cA + cB) / 2 + dA * 10, z: 0.96 } : size === 4 ? { x: (cA + cB) / 2 + dA * 20, z: 0.8, y: -14 } : size === 5 ? { x: (cA + cB) / 2, z: 1.2, r: 5 * dA } : { x: (cA + cB) / 2, z: 1.1, r: 9 * dA }); });
        tInv = tHit; if (size >= 4) { tHit += 0.08; K(tInv, 0, function () { S.fx.inv = 1; S.fx.lines = 0; pose(A, 'hit' + wk, { sw: 0 }); pose(B, 'struck'); S.fx.hit = [cB - dA * 4, 58, 16 + size * 3, dA > 0 ? 8 : 172, wk === 'G' ? 'block' : 'cut']; hush(false); }); }
        K(tHit, 0, function () { S.fx.inv = 0; S.fx.lines = 0; pose(A, 'hit' + wk, { sw: 0 }); pose(B, 'struck'); B.x += dA * 4; S.fx.hit = [cB - dA * 4, 58, 13 + size * 3, dA > 0 ? 8 : 172, wk === 'G' ? 'block' : 'cut']; hush(false); if (size === 6) S.shud = 2; });
        drop(B, tInv, BH ? A : B, size >= 5 ? 0.7 : 0.45, 40 + size * 12);
        tR = (B.who === 'p' ? hitYou : hitHim)(B, A, size, dA, tHit + hd, cB + dA * 4);
      }
      K(tR, 0, function () { S.fx = {}; S.shud = 0; });
      stg.tR = tR; stg.cA = cA;
      return { sec: tInv + 0.3, cues: [{ t: 0, name: 'windup' }, { t: tInv, name: 'hit' }, { t: tR, name: 'land' }] };
    }
    // a blade leaves the hand of f and stands in the field of `own` (its owner), dark
    function drop(f, t, own, d, arc) {
      fly(t, d, function () { return f.hand || [f.x, 50]; }, function () { return [slot(own.who, own.planted), 30]; }, arc || 24, f.f > 0 ? 100 : 80, (own.who === 'p' ? -80 : -100) - f.f * 720, 'ink', 31, function () { own.planted++; sfx('tick', { vol: 0.6, pitch: 0.7 }); });
    }
    function slide(f, t, d, dx, name, cut, follow) {
      var x0 = null, c0;
      K(t, d, function (u) { if (x0 === null) { x0 = f.x; c0 = cam.x; pose(f, name); S.furrows.push([x0, x0]); if (S.furrows.length > 7) S.furrows.shift(); } var e = 1 - (1 - u) * (1 - u); f.x = x0 + dx * e; S.furrows[S.furrows.length - 1][1] = f.x;
        S.fx.dust = u < 1 ? [f.x - (dx > 0 ? 1 : -1) * 14, dx > 0 ? -1 : 1] : null; if (follow) cam.x = c0 + dx * e * follow; });
    }
    // what the weight does to you: flinch, a step, a skid, a knee, off the ground, across the field
    function hitYou(B, A, size, dA, t, x0) {
      var c0, x1, soft = size === 5 && stg.alt;      // every other time you land on your feet
      if (size <= 1) { K(t + 0.22, 0, function () { pose(B, 'step'); B.x += dA * 5; }); return t + 0.5; }
      if (size === 2) { K(t, 0, function () { pose(B, 'step'); B.x += dA * 16; dust(B.x - dA * 14, -dA); }); K(t + 0.2, 0, function () { S.fx.dust = null; }); return t + 0.5; }
      if (size === 3) { slide(B, t, 0.45, dA * 58, 'skid', 0, 0.45); return t + 0.62; }
      if (size === 4) { slide(B, t, 0.5, dA * 88, 'skid', 0, 0.5); K(t + 0.56, 0, function () { pose(B, 'knee'); }); return t + 0.85; }
      x1 = size === 5 ? 150 : 400;
      K(t, 0, function () { c0 = B.x; shot(size === 5 ? { x: c0 + dA * 50, z: 0.62, y: -30 } : { x: c0 + dA * 170, z: 0.3, y: -90, r: 8 * dA }); });
      K(t, size === 5 ? 0.7 : 1.05, function (u) { B.x = c0 + dA * x1 * u; B.lift = M.sin(u * M.PI) * (size === 5 ? 62 : 120); pose(B, u < 0.3 ? 'air1' : u < 0.62 ? 'air2' : 'air3'); if (size === 6) { cam.r = dA * [8, 8, 5, 5, 3, 3, 1, 0, 0][M.floor(u * 8)]; S.fx.trail = [c0, B.x, 34 + B.lift]; } else cam.x = c0 + dA * (50 + 60 * u);
        if (u >= 1) { B.lift = 0; S.fx.trail = null; pose(B, soft ? 'skid' : 'down'); dust(B.x - dA * 20, -dA); dust(B.x + dA * 20, dA); sfx('hit', { vol: 0.6, pitch: 0.5 }); S.shud = 0; } });
      t += size === 5 ? 0.7 : 1.05;
      slide(B, t, 0.3, dA * (soft ? 40 : 22), soft ? 'skid' : 'down', 0, 0);
      K(t + 0.55, 0, function () { pose(B, soft ? 'knee' : 'sit'); S.fx.dust = null; if (size === 6) shot({ x: B.x - dA * 14, z: 1.05 }); });
      return t + (size === 6 ? 1.25 : 0.8);
    }
    // what it does to him: he is moved, never bent
    function hitHim(B, A, size, dA, t, x0) {
      var c0;
      if (size <= 1) { K(t + 0.25, 0, function () { pose(B, 'idle'); }); return t + 0.5; }
      if (size === 2) { K(t, 0, function () { pose(B, 'step'); B.x += dA * 13; dust(B.x - dA * 14, -dA); }); K(t + 0.2, 0, function () { S.fx.dust = null; }); return t + 0.5; }
      if (size === 3) { slide(B, t, 0.45, dA * 52, 'skid', 0, 0.45); return t + 0.62; }
      if (size === 4) { slide(B, t, 0.55, dA * 86, 'brace', 0, 0.5); return t + 0.8; }
      if (size === 5 && stg.alt) { K(t, 0, function () { shot({ x: B.x + dA * 60, z: 0.66, y: -26 }); }); slide(B, t, 0.6, dA * 120, 'skid', 0, 0.3); K(t + 0.7, 0, function () { pose(B, 'brace'); }); return t + 1.0; }
      if (size === 5) {
        K(t, 0, function () { c0 = B.x; shot({ x: c0 + dA * 46, z: 0.62, y: -30 }); });
        K(t, 0.5, function (u) { B.x = c0 + dA * 100 * u; B.lift = M.sin(u * M.PI) * 30; pose(B, 'air'); cam.x = c0 + dA * (46 + 40 * u); if (u >= 1) { B.lift = 0; sfx('hit', { vol: 0.6, pitch: 0.5 }); } });
        slide(B, t + 0.5, 0.45, dA * 46, 'brace', 0, 0.3);
        return t + 1.15;
      }
      // a last blow: he is driven across the whole field on his feet, and the horizon goes with him
      K(t, 0, function () { c0 = B.x; shot({ x: c0 + dA * 170, z: 0.3, y: -90, r: 8 * dA }); pose(B, 'brace'); S.furrows.push([c0, c0]); });
      K(t, 1.1, function (u) { var e = 1 - (1 - u) * (1 - u); B.x = c0 + dA * 380 * e; S.furrows[S.furrows.length - 1][1] = B.x; cam.r = dA * [8, 8, 5, 5, 3, 3, 1, 0, 0][M.floor(u * 8)]; S.fx.trail = [c0, B.x, 40]; S.fx.dust = u < 1 ? [B.x - dA * 14, -dA, B.x - dA * 60, -dA, B.x - dA * 120, -dA] : null; if (u >= 1) S.shud = 0; });
      K(t + 1.45, 0, function () { S.fx.trail = null; shot({ x: B.x - dA * 14, z: 1.05 }); pose(B, 'skid'); });
      return t + 2.0;
    }

    // ---------------------------------------------------------------- after the blow: the blade changes hands
    // The scene calls this with the rule's events. Returns the seconds it adds.
    function after(res) {
      var w = res.won, t = M.max(T, stg.tR || 0), ev = res.ev, j, e, A, B, dA, size = stg.size || 1, gave = false, set, t1;
      if (res.over) return 0;
      if (!w) { for (j = 0; j < ev.length; j++) if (ev[j].t === 'refill') t = refill(S[ev[j].side], t); K(t + 0.15, 0, settle); return t + 0.2 - T; }
      A = S[w]; B = S[w === 'p' ? 'r' : 'p']; dA = A.f;
      for (j = 0; j < ev.length; j++) {
        e = ev[j];
        if (e.t === 'refill') { K(t, 0, function () { /* after the hand-over */ }); continue; }
        if (e.t !== 'room') continue;
        if (e.what === 'home' && e.to === B.who && res[A.who].held) {          // he hit you with your own blade: it goes home, small and quick
          t = toss(A, B, t, 0.34, 20, B.who === 'p' ? 'blue' : 'red', function () { }, true);
        } else if (e.what === 'home' && e.to === A.who && !res[B.who].held) {  // the loser held one already: it goes back before the new one comes
          (function (t0) { K(t0, 0, function () { B.held = null; }); fly(t0, 0.3, function () { return B.chest || [B.x, 40]; }, function () { return [slot(A.who, A.planted), 30]; }, 46, 90, A.who === 'p' ? -80 : -100, A.who === 'p' ? 'blue' : 'red', 31, function () { A.planted++; sfx('tick', { vol: 0.5 }); }); })(t);
          t += 0.3;
        } else if (e.what === 'yours') { gave = true; t = give(A, B, e.k, size, t, dA); }
      }
      if (t <= M.max(T, stg.tR || 0)) { K(t, 0, function () { pose(A, 'open'); }); t += 0.75; }
      // the winner settles standing, three ways, never the one he used last
      set = ((res.turn || 0) + (w === 'p' ? 0 : 1)) % 3; if (set === lastSettle[w]) set = (set + 1) % 3; lastSettle[w] = set;
      t1 = t - 0.7;
      if (set === 0) { K(t1, 0, function () { pose(A, 'open'); }); K(t1 + 0.4, 0, function () { pose(A, 'idle'); }); }
      else if (set === 1) { K(t1, 0, function () { pose(A, 'walk1'); A.f = -dA; A.x -= dA * 8; }); K(t1 + 0.22, 0, function () { pose(A, 'walk2'); A.x -= dA * 8; }); K(t1 + 0.44, 0, function () { pose(A, 'walk1'); A.x -= dA * 8; }); K(t1 + 0.62, 0, function () { pose(A, 'idle'); A.f = dA; }); }
      else { K(t1, 0, function () { pose(A, 'bow'); }); K(t1 + 0.5, 0, function () { pose(A, 'idle'); }); }
      for (j = 0; j < ev.length; j++) if (ev[j].t === 'refill') t = refill(S[ev[j].side], t);
      K(t + 0.1, 0, settle);
      return t + 0.14 - T;
    }
    // A lets go, B takes: the blade crosses in the air (and is planted behind B if `plant`, a blade that only went home)
    function toss(A, B, t, d, arc, c, done, plant) {
      K(t, 0, function () { pose(A, 'offer'); A.bc = c; shot({ x: (A.x + B.x) / 2, z: fit(1.1, A.x, B.x), y: 6 }); if (B.pose !== B.set.idle) pose(B, 'idle'); });
      K(t + 0.16, 0, function () { pose(A, 'open'); sfx('whoosh_f', { vol: 0.4, pitch: 1.3 }); });
      fly(t + 0.16, d, function () { return A.hand; }, function () { return [B.x + B.f * 14, 66 * (B.who === 'r' ? 1.14 : 1)]; }, arc, 90, 90 + A.f * 360, c, 40, function () { pose(B, 'grab'); B.bc = c; sfx('seal', { vol: 0.5 }); });
      t += 0.16 + d + 0.14;
      if (plant) { K(t, 0, function () { pose(B, 'open'); }); drop(B, t, B, 0.28, 20); t += 0.3; K(t, 0, function () { pose(B, 'idle'); }); }
      return t;
    }
    function give(A, B, k, size, t, dA) {
      var c = A.who === 'p' ? 'blue' : 'red', bx;
      function stow(t0) { K(t0, 0, function () { pose(B, 'hip1', { b: undefined }); B.held = k; sfx('seal', { vol: 0.5 }); }); K(t0 + 0.2, 0, function () { pose(B, 'idle'); }); return t0 + 0.28; }
      if (size <= 2) {           // a toss, one turn in the air, caught by the hilt: the camera lifts with it
        t = toss(A, B, t, 0.42, 46, c);
        return stow(t);
      }
      // thrown down: it stands in the ground before the one it hit, and he pulls it out
      K(t, 0, function () { pose(A, 'offer'); A.bc = c; bx = B.x - dA * 17; if (size === 5) shot({ x: (A.x + B.x) / 2, z: fit(0.74, A.x, B.x) * 0.92, y: -34 }); else if (size < 5) shot({ x: (A.x + B.x) / 2, z: fit(1, A.x, B.x) }); });
      if (size < 6) {
        K(t + 0.18, 0, function () { pose(A, 'open'); sfx('whoosh_f', { vol: 0.5, pitch: 0.9 }); });
        fly(t + 0.18, size === 5 ? 0.42 : 0.25, function () { return A.hand; }, function () { return [bx - dA * 5, 33]; }, size === 5 ? 70 : 12, 90, dA > 0 ? -72 - 360 : -108 + 360, c, 34, function () { S.stuck = [bx - dA * 5, dA > 0 ? -72 : -108, c]; sfx('tick', { vol: 0.7, pitch: 0.6 }); });
        t += 0.18 + (size === 5 ? 0.42 : 0.25) + 0.08;
      } else { K(t + 0.2, 0, function () { pose(A, 'open'); S.stuck = [bx - dA * 5, dA > 0 ? -72 : -108, c]; shot({ x: B.x - dA * 12, z: 1.15 }); }); t += 0.5; }   // it went across the field with him
      K(t, 0, function () { shot({ x: B.x - dA * 14, z: 1.3, y: 4 }); pose(B, B.who === 'p' ? 'knee' : 'half'); });
      K(t + 0.2, 0, function () { pose(B, 'pull'); });
      K(t + 0.4, 0, function () { S.stuck = null; pose(B, 'grab'); B.bc = c; B.bl = 34; });
      return stow(t + 0.62);
    }
    function refill(f, t) {      // his hand comes back: the spent blades leave the field for his back
      var n = f.planted, j;
      for (j = 0; j < n; j++) (function (j) { fly(t + j * 0.04, 0.26, [slot(f.who, j), 30], function () { return [f.chest ? f.chest[0] - f.f * 6 : f.x, 66]; }, 34, f.who === 'p' ? -80 : -100, 90, 'ink', 31, function () { f.n++; }); })(j);
      K(t, 0, function () { f.planted = 0; sfx('seal', { vol: 0.4 }); });
      return t + 0.3 + n * 0.04;
    }
    function settle() { home(); sync(); S.stuck = null; }

    // ---------------------------------------------------------------- the fall at half health: two different scenes, then the thumb
    function fall(side) {
      var t = T + 0.05, f = S[side], o = S[side === 'p' ? 'r' : 'p'], j, n;
      keys.length = 0; home(); sync();
      if (side === 'r') {        // he lays his blades down himself, one by one, and goes to a knee with his back straight
        n = f.n;
        K(t, 0, function () { shot({ x: f.x - 8, z: 1.36, y: 8 }); pose(f, 'struck'); });
        for (j = 0; j < n; j++) (function (j) { K(t + 0.25 + j * 0.13, 0, function () { f.n--; S.ring.push([f.x, (j % 2 ? -1 : 1) * (10 + (j >> 1) * 8)]); sfx('tick', { vol: 0.5, pitch: 0.8 - j * 0.05 }); if (j === 1) pose(f, 'step'); if (j === 3) pose(f, 'half'); }); })(j);
        t += 0.3 + n * 0.13;
        K(t, 0, function () { pose(f, 'half'); });
        K(t + 0.25, 0, function () { pose(f, 'kneel'); dust(f.x + 20, 1); dust(f.x - 20, -1); });
        K(t + 0.55, 0, function () { S.fx = {}; shot({ x: 14, z: 0.84, y: -12 }); pose(o, 'walk1'); o.x += 16; });
        for (j = 1; j < 4; j++) (function (j) { K(t + 0.55 + j * 0.2, 0, function () { pose(o, j % 2 ? 'walk2' : 'walk1'); o.x += 16; }); })(j);
        K(t + 1.4, 0, function () { pose(o, 'draw0'); shot({ x: (o.x + f.x) / 2, z: 1.12 }); });
        return t + 1.5 - T;
      }
      // you: the legs go. He walks the whole way to you and stops.
      K(t, 0, function () { shot({ x: f.x + 10, z: 1.36, y: 2 }); pose(f, 'step'); });
      K(t + 0.25, 0, function () { pose(f, 'knee'); });
      K(t + 0.6, 0, function () { pose(f, 'skid'); });
      K(t + 0.85, 0, function () { pose(f, 'down'); f.x -= 12; dust(f.x - 30, -1); dust(f.x + 24, 1); sfx('hit', { vol: 0.5, pitch: 0.5 }); });
      K(t + 1.2, 0, function () { S.fx = {}; shot({ x: -20, z: 0.84, y: -12 }); pose(o, 'walk1'); o.x -= 15; });
      for (j = 1; j < 5; j++) (function (j) { K(t + 1.2 + j * 0.22, 0, function () { pose(o, j % 2 ? 'walk2' : 'walk1'); o.x -= 15; }); })(j);
      K(t + 2.35, 0, function () { pose(o, 'idle'); shot({ x: (o.x + f.x) / 2, z: 1.12 }); });
      return t + 2.45 - T;
    }
    // the thumb was lifted and the blade arrived
    function cutHim() {
      var h = S.r, t = T;
      K(t, 0, function () { S.fx.inv = 1; pose(h, 'brace'); S.p.bc = 'blue'; pose(S.p, 'cut3', { sw: 0 }); S.fx.hit = [h.x - 8, 50, 26, 8, 'cut']; });
      K(t + 0.09, 0, function () { S.fx.inv = 0; });
      slide(h, t + 0.09, 0.4, 40, 'brace', 0, 0.4);
      K(t + 0.7, 0, function () { S.fx = {}; pose(S.p, 'idle'); });
      K(t + 1.25, 0, settle);
    }

    function draw(g, x, y) {
      var px = ras.px, d, j, c;
      render();
      if (!canvas) { canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, H) : document.createElement('canvas'); canvas.width = W; canvas.height = H; img = canvas.getContext('2d').createImageData(W, H); }
      d = img.data; for (j = 0; j < px.length; j++) { c = rgb[px[j]]; d[j * 4] = c[0]; d[j * 4 + 1] = c[1]; d[j * 4 + 2] = c[2]; d[j * 4 + 3] = 255; }
      canvas.getContext('2d').putImageData(img, 0, 0);
      g.drawImage(canvas, x || 0, y || 0);
    }
    // the stuck blade waits for its taker: drawn with the free ones
    var render0 = render; render = function () { if (S.stuck) S.free.push({ x: S.stuck[0], y: 33, a: S.stuck[1], len: 34, c: S.stuck[2] }); render0(); if (S.stuck) S.free.pop(); };

    stg.play = play; stg.after = after; stg.fall = fall; stg.cutHim = cutHim; stg.settle = settle; stg.sync = sync; stg.skip = skip; stg.busy = busy; stg.draw = draw;
    stg.left = function () { return M.max(0, endT() - T); };
    stg.update = function (dt) { idleT += dt; step(dt); };
    stg.idle = function () { skip(); home(); sync(); };
    stg.pose = function (who, name) {          // the scene's and karma's held poses: 'kneel', 'down', 'rise'
      var f = who === 'r' || who === 'he' ? S.r : S.p; skip();
      if (M.abs(S.r.x - S.p.x) > 150 || cam.z < 0.6) { S.p.x = S.p.home; S.r.x = S.r.home; }
      S.p.lift = S.r.lift = 0; shot({ x: (S.p.x + S.r.x) / 2, z: fit(1.05, S.p.x, S.r.x) });
      if (name === 'rise') { home(); sync(); } else pose(f, f.who === 'r' ? 'kneel' : name === 'kneel' ? 'knee' : 'down');
    };
    stg.setHand = function () { }; stg.setFar = function () { };
    stg.look = function (n) { stepNo = n; L = LOOKS[n - 1]; for (i = 0; i < KEYS.length; i++) rgb[i + 1] = hex(L[KEYS[i]] || FIX[KEYS[i]]); BASE = { x: L.cx, y: 0, z: L.z, r: 0 }; home(); };
    stg.show = function (who, name, o) { pose(S[who], name, o); };      // for the film tool: one pose, held
    stg.cam = function (o) { shot(o); };
    home(); sync();
    return stg;
  }
  R.DuelStage = { stage: stage, looks: LOOKS, PL: PL, RV: RV };
})(globalThis.RIVAL = globalThis.RIVAL || {});
