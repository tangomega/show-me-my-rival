// SHOW ME MY RIVAL 2.0 - THE OSSUARY (bones): a mason's yard before a black wall with nine deep niches, three by three. A blow that lands lays a long bone in the lowest free niche of its kind's column.
// Three bones of one side in a line win. YOURS lie in a bright niche, white, leaning to the right ( / ). HIS lie in the dark, ash grey, leaning to the left ( \ ), tied with a red thread. An empty niche is dim.
//
// WHERE THINGS ARE   X = 180 the middle. Columns S G F at x 126, 180, 234 (their signs are cut into the foot of the wall and into the stone over the top row). The ledges (sills) of the three rows are 12, 56 and 100 over the ground:
//   a body that stands on one has y = -R.BonesRoom.SILL[row]; they run from x 100 to 260. The piers between the niches are at 153 and 207: there the two of you stand at rest.
// OPTIONS S.o (fresh for each fight; the place draws them)
//   wall     [9]       null | 'p' | 'r', row by row from below, columns S G F as in the rule       fresh   index just laid: it glows, dust runs out of it (goes back to -1 by itself)
//   line     null      [3 indexes] three in a line: found by itself when the third bone has landed: yours burst into light, his are pulled together by the red thread
//   two      {p,r}     lines with two of one side and a niche that can be filled now, found by itself. Yours: light reaches into the empty niche. His: red threads reach into it, and its edge crumbles
//   falling  0         1 = every bone comes down now and the wall is empty again (goes back to 0 by itself, 1.3 s)
//   dust     0..1      dust before the wall (sinks by itself)            crack  0..1  a crack runs up through the wall: 0.5 and 1 by themselves as the fight goes
//   stock    0..7      how many bones are left in his basket (bones_body.js draws them)            lamp  0..1  1 = every niche has its light, 0 = the wall is dark (deeds)
//   hush     false     true: a line that is there now is not shown yet (the last blows play it themselves); the place shows it when hush is false again, unless line has been set by then
//   ruin     0..1      the wall comes down for good, from the top, and leaves stumps        glim  -1  index of an empty niche with a light in it
//   heap     [x, x]    where the two heaps of bones lie on the ground, yours and his; null = none   threads 1   0 = no red threads (they are cut)
// R.BonesRoom   (y is minus upwards, as everywhere)
//   NX(i), NY(i)       world place of the middle of a niche          SILL [12, 56, 100]  ROW(i) COL(i)
//   lay(S, i, side, x, y, sec)     a bone flies from x, y (default: whose it is) into the niche and stands there after sec (0.22). S.o.wall has it at once. i < 0: does chip()
//   free(S, k)         index of the lowest free niche in the column of kind k, or -1        idx(row, k)
//   chip(S, k)         the column is full: the bone breaks on the top one           loose(S, i, vx)  one bone falls out of the wall to the ground (only a picture: the rule keeps it, so put it back)
//   fall(S)            = S.o.falling = 1 with the sound of it                       bone(g, x, y, deg, len, side, hue)   draws a long bone, middle at x, y on the screen (deg 0 lying, 90 upright; side 'p' white, 'r' his, 'd' a plain dark one), for moves' own bones
//   lines(wall) -> { line, two }
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.place) return;
  var M = Math, F = R.Fort, H = F.H, K = R.Grit.kit, P = K.P, INK = K.INK, h = K.h, fl = K.fl, st = K.st, big = K.big, KS = ['S', 'G', 'F'], ROOM = R.BonesRoom = {};
  var X0 = 180, PX = 54, PY = 44, S0 = 12, NW = 20, NH = 35, WW = 260, WH = 250, SILL = ROOM.SILL = [S0, S0 + PY, S0 + 2 * PY], BL = 41;
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], A = null;
  function fill(g, c, x, y, w, hh) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(hh))); }
  ROOM.ROW = function (i) { return M.floor(i / 3); }; ROOM.COL = function (i) { return i % 3; }; ROOM.idx = function (row, k) { return row * 3 + KS.indexOf(k); };
  ROOM.NX = function (i) { return X0 + (i % 3 - 1) * PX; }; ROOM.NY = function (i) { return -(SILL[M.floor(i / 3)] + 17); };
  ROOM.free = function (S, k) { var c = KS.indexOf(k), y; for (y = 0; y < 3; y++) if (!S.o.wall[y * 3 + c]) return y * 3 + c; return -1; };
  ROOM.lines = function (w) {
    var q = { line: null, two: { p: [], r: [] } }; LINES.forEach(function (l) { ['p', 'r'].forEach(function (s) { var n = 0, e = -1; l.forEach(function (i) { if (w[i] === s) n++; else if (!w[i]) e = i; }); if (n === 3) q.line = q.line || l; else if (n === 2 && e >= 0 && (e < 3 || w[e - 3])) q.two[s].push(l); }); }); return q;
  };

  // ================================================================ sheets: tones 0..6, and 7..9 the red thread
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  function ramp(hue) { var m = K.HUES[hue || 0]; return m.concat(hue ? [m[1], m[3], m[4]] : [P.cloth[1], P.cloth[3], P.cloth[4]]); }
  function sheet(w, hh, d, f) {                                          // f(x, y in units, v, X, Y0 pixels). d pixels a unit
    var W = M.ceil(w * d), Hh = M.ceil(hh * d), a = new Int8Array(W * Hh), x, y, q = { w: w, h: hh, cv: [] }; for (y = 0; y < Hh; y++) for (x = 0; x < W; x++) a[y * W + x] = f((x + 0.5) / d, (y + 0.5) / d, x, y);
    q.get = function (hue) { var c = q.cv[hue], g, D, u, i, m; if (c) return c; c = q.cv[hue] = document.createElement('canvas'); c.width = W; c.height = Hh; g = c.getContext('2d'); D = g.createImageData(W, Hh); u = new Uint32Array(D.data.buffer); m = ramp(hue).map(abgr); for (i = 0; i < a.length; i++) if (a[i] >= 0) u[i] = m[a[i]]; g.putImageData(D, 0, 0); return c; }; return q;
  }
  function three(w, hh, d, f) { return [0, 1, 2].map(function (v) { return sheet(w, hh, d, function (x, y, X, Y) { return f(x, y, v, X, Y); }); }); }
  function pair(w, hh, f) { return [three(w, hh, 1, f), three(w, hh, 2, f)]; }        // for the eye far off and near
  // the niche itself: u across from its middle, y down from its top; kind 0 empty, 1 yours, 2 his, 3 the flash of a bone just laid. Four sides run back to a smaller wall
  function niche(u, y, s, f, kind) {
    var a = M.abs(u), e = NW - a, t = y, b = NH - y, d = M.min(e * 1.5, t, b * 2.2) / 6; if (kind === 3) return s > 0.93 ? 4 : 6;
    if (b < 1.4 + f) return kind === 2 ? 3 : kind ? 6 : 4;
    if (d < 1) {                                                       // the sides
      if (kind === 1) return b * 2.2 < M.min(t, e * 1.5) ? (s > 0.3 ? 6 : 4) : t < e * 1.5 ? (s > 0.6 ? 2 : 1) : u < 0 ? (s > 0.4 ? 2 : 1) : s > 0.3 ? 4 : 3;
      if (kind === 2) return b * 2.2 < M.min(t, e * 1.5) ? (s > 0.5 ? 2 : 1) : u > 0 && t > e * 1.5 && s > 0.7 ? 1 : 0;
      return b * 2.2 < M.min(t, e * 1.5) ? (s > 0.45 ? 3 : 2) : t < e * 1.5 ? 0 : u < 0 ? (s > 0.8 ? 1 : 0) : s > 0.35 ? 2 : 1;
    }
    if (kind === 1) return t < 9 + s * 5 && u < 6 + s * 9 ? (s > 0.55 ? 4 : 3) : f < 0.05 ? 3 : s > 0.88 ? 6 : s < 0.12 ? 4 : 5;
    if (kind === 2) return s > 0.86 ? 2 : s > 0.7 ? 1 : 0;
    r0 = (t - 6) / 24 + (s - 0.5) * 0.9 + u * 0.012; return r0 > 0.85 ? 3 : r0 > 0.2 ? 2 : r0 > -0.05 ? 1 : 0;
  }
  var r0 = 0;
  // to both sides of the niches and over them: long bones laid in rows, one on the other, so that only their ends look out. Dark on dark
  function rows(x, y, s, f) { var j = M.floor(y / 8), q = (x + (j & 1) * 5.5 + h(j, 2, 11) * 3) / 11, i = M.floor(q), u = (q - i - 0.5) * 11, w = y - j * 8 - 4, n = h(i, j, 12), d, k = n > 0.5 ? 1 : -1; if (n < 0.13) return 0; d = M.min(M.sqrt((u - 2) * (u - 2) + (w - k * 0.9) * (w - k * 0.9)), M.sqrt((u + 2) * (u + 2) + (w + k * 0.9) * (w + k * 0.9))) + (f - 0.5) * 0.9; return d > 3.1 ? 0 : d > 2 && w < 0 ? (n > 0.6 ? 3 : 2) : d < 1.2 ? 0 : n > 0.75 && s > 0.4 ? 2 : 1; }
  function wall(x, y, v, X, Y) {
    var u = x - WW / 2, up = WH - y, s = st(X + v * 17, Y + v * 29), f = fl(X + v * 40, Y), c, r, w, a, b, q, au = M.abs(u) + (big(x, y, 13) - 0.5) * 3, top = S0 + 3 * PY;
    if (au > 84 || up > top + 22) { if (au > 84 && au < 87 && up < top + 22 || up > top + 22 && up < top + 24) return s > 0.4 ? 2 : 0; a = up > top + 60 ? 1 : 0; q = rows(x, y, s, f); return a && q ? q - 1 : q; }
    c = M.round(u / PX); c = c < -1 ? -1 : c > 1 ? 1 : c; w = u - c * PX; r = M.floor((up - S0) / PY); a = M.abs(w); b = up - S0 - r * PY;
    q = (big(x * 1.7 + 40, y * 1.7, 4) - 0.5) * 2.4 + (f - 0.5) * 0.9;                                     // the edge is chipped
    if (r >= 0 && r < 3 && a < NW + q * 0.6 && b < NH + q * 0.6 && b > 0) return niche(w > 0 ? M.min(w, NW - 0.4) : M.max(w, 0.4 - NW), M.max(0.2, NH - b), s, f, 0);
    if (r >= 0 && r < 3 && a < NW + 2.4 && b < NH + 2.4 && b > 0) return s > 0.45 ? (w < 0 || b > NH ? 2 : 1) : 0;
    b = up - S0; if (b < 0 && b > -4 && au < 82 || b >= 0 && b < 3 * PY + 1 && au < 82 && b % PY > PY - 4) { b = b < 0 ? -b : PY - b % PY; b += (big(x, r * 40, 5) - 0.5) * 1.4; return b < 1.5 ? (f < 0.08 ? 2 : 5) : b < 2.8 ? (s > 0.4 ? 3 : 1) : 0; }     // the ledges
    if (up < S0 - 4) return up > S0 - 5.4 ? 0 : s > 0.9 ? 1 : 0;
    if (up > top && up < top + 19) { b = M.min(up - top, top + 19 - up); return b < 1.2 ? (s > 0.35 ? 3 : 1) : s > 0.88 ? 2 : s > 0.7 ? 1 : 0; }                                       // the long stone over the top row
    b = (up + 6) % 22; q = (M.floor((up + 6) / 22) & 1) ? 0 : 7; if (b < 1) return s > 0.5 ? 1 : 0; if (M.abs(a - PX / 2 + (q ? 3 : -3)) < 0.6 && s > 0.4) return 1;
    return s > 0.9 ? 2 : s > 0.74 ? 1 : 0;
  }
  function boneAt(side) {                                                // lying: u along it, w across. Yours is thicker and whole; his is thin, chipped, and tied
    return function (x, y, v, X, Y) {
      var u = x - 25, a = M.abs(u), w = y - 8 + M.sin(u * 0.13) * 0.7, e = BL / 2 - 4, r, k, o = 9, f = fl(X + v * 31, Y + v * 7), z = side === 'p' ? 1 : 0.88; r = (2.2 + 1.5 * M.pow(a / e, 4)) * z; if (a < e + 1) o = M.abs(w) - r; for (k = -1; k < 2; k += 2) o = M.min(o, M.sqrt((a - e) * (a - e) + (w - k * 2.8) * (w - k * 2.8)) - (u > 0 ? 3.7 : 3.3) * z);
      o += (f - 0.5) * 0.9; if (side === 'c') return o > -0.6 && o < 1 && f > 0.3 ? 6 : o < 0 && f > 0.86 ? 5 : -1; if (o > 1.6) return -1; if (o > 0) return 0; if (side === 'r' && u > -1.6 && u < 0.6) return w + (u % 2) < -1 ? 9 : w > 1.2 ? 7 : 8;
      if (M.abs(w - 0.3 - M.sin(u) * 0.5) < 0.4 && u > -3 && u < (side === 'p' ? 6 : 3)) return side === 'p' ? 3 : 0; if (a > e - 1.5 && M.abs(w) < 0.7) return side === 'p' ? 3 : 0;
      if (side === 'd') return w > 1 ? 1 : f < 0.2 ? 1 : 3; return side === 'p' ? (w > 1.5 ? 4 : f < 0.07 ? 3 : 6) : w > 1.4 ? 3 : f < 0.12 ? 2 : w < -1.2 ? 5 : 4;
    };
  }
  // a heap of long bones on the ground, seen from the side: shafts across each other, knobs at the ends.
  function heapAt(n, W, Hh, seed) {
    var L = [], i, a, x, u; for (i = 0; i < n; i++) { u = i / n; a = (h(i, 1, seed) - 0.5) * 1.5 * (0.4 + u); x = W / 2 + (h(i, 2, seed) - 0.5) * (W - 40) * (1 - u * 0.75); L.push([x, Hh - 4 - u * (Hh - 13) * (1 - M.pow(M.abs(x - W / 2) / (W / 2), 2)), M.cos(a), M.sin(a), 13 + h(i, 3, seed) * 6]); }
    return function (x, y, v, X, Y) {
      var i, q, u, w, o, a, f = fl(X + v * 31, Y + v * 9); for (i = n - 1; i >= 0; i--) { q = L[i]; u = (x - q[0]) * q[2] + (y - q[1]) * q[3]; w = -(x - q[0]) * q[3] + (y - q[1]) * q[2]; a = M.abs(u); o = a < q[4] ? M.abs(w) - 1.7 : 9; a -= q[4]; o = M.min(o, M.sqrt(a * a + (w - 2) * (w - 2)) - 2.6, M.sqrt(a * a + (w + 2) * (w + 2)) - 2.6) + (f - 0.5) * 0.8; if (o > 1.1) continue; if (o > 0) return 0; return w > 0.7 ? (i % 3 ? 1 : 2) : w < -0.7 ? (i % 3 ? 4 : 5) : i % 3 ? 3 : 4; }
      return -1;
    };
  }
  function build() {
    function cell(k) { return pair(2 * NW, NH, function (x, y, v, X, Y) { return niche(x - NW, y, st(X + v * 17, Y + v * 29), fl(X + v * 40, Y), k); }); }
    return { wall: pair(WW, WH, wall), p: cell(1), r: cell(2), hot: cell(3), bp: pair(50, 16, boneAt('p')), br: pair(50, 16, boneAt('r')), bd: pair(50, 16, boneAt('d')), bc: pair(50, 16, boneAt('c')), heap: [pair(64, 27, heapAt(13, 64, 27, 71)), pair(64, 27, heapAt(12, 64, 27, 83))],
      floor: K.sheets(300, 110, function (x, y, v) {                       // the yard: long flags, chips of bone, the light of the wall lies on the first of it
        var s = st(M.round(x * 0.6) + v * 31, y * 5 + v * 13), f = fl(x + v * 9, y), j = M.floor(M.sqrt(y) * 1.1), e = M.sqrt(y) * 1.1 - j; if (y < 2) return s > 0.3 ? 3 : 0; if (y > 6 && e < 0.09) return s > 0.4 ? 1 : 0;
        if (h(x / 5 | 0, y / 3 | 0, 14) > 0.972 && f > 0.3 && y > 5) return y < 50 ? 4 : 2; return s > 0.78 + y / 420 ? (y < 14 ? 4 : y < 36 ? 3 : y < 64 ? 2 : 1) : 0;
      }) };
  }

  // Between once and twice its size the lens shows the place pixel for pixel (see draught_place.js): so the wall is laid out for the size that is about to be shown. p.X(world x), p.Y(world y), p.Z pixels a unit
  var RAW = 0;
  function scale(p) { var q = R.Lens7.state(), z = p.Z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1; p.X = function (x) { return M.round(90 + (x - RAW - 90) * z); }; p.Y = function (y) { return M.round(p.fy + y * z); }; return p; }
  function put(p, s, x, y) { var q = s[p.Z > 1.02 ? 1 : 0][p.v], x0 = p.X(x), y0 = p.Y(y); p.g.drawImage(q.get(p.hue), x0, y0, p.X(x + q.w) - x0, p.Y(y + q.h) - y0); }
  function drawBone(g, img, x, y, deg, z) { g.save(); g.imageSmoothingEnabled = false; g.translate(M.round(x), M.round(y)); g.rotate(-deg * M.PI / 180); g.drawImage(img, -25 * z, -8 * z, 50 * z, 16 * z); g.restore(); }
  ROOM.bone = function (g, x, y, deg, len, side, hue) { if (!Q) return; drawBone(g, Q['b' + side][1][M.floor(R.Engine.time * 6) % 3].get(hue || 0), x, y, deg, (len || BL) / BL); };
  var Q = null;

  // ================================================================ the clock
  function fresh() { return { wall: [null, null, null, null, null, null, null, null, null], fresh: -1, line: null, two: { p: [], r: [] }, falling: 0, dust: 0, crack: 0, stock: 7, lamp: 1, heap: [78, 282], threads: 1, hush: false, ruin: 0, glim: -1 }; }
  function make(o) { return (A = { o: o, t: -1, fly: [], drop: [], chips: [], key: '', glow: [0, 0, 0, 0, 0, 0, 0, 0, 0], line: 0, snap: 0, S: null }); }
  function flying(i) { return A.fly.some(function (q) { return q.i === i; }); }
  function step(o, t) {
    var dt, i, q, w; if (!A || A.o !== o || A.w0 !== o.two && !o.wall) make(o); dt = A.t < 0 ? 0 : t - A.t; A.t = t; if (dt < 0 || dt > 0.2) dt = 0;
    for (i = A.fly.length; i--;) { q = A.fly[i]; q.t += dt; if (q.t < q.d) continue; A.fly.splice(i, 1); A.glow[q.i] = 1; o.fresh = q.i; o.dust = M.max(o.dust, 0.5); H.sfx('stone', 1.1 - ROOM.ROW(q.i) * 0.12, 0.8); H.sfx('land', q.side === 'p' ? 1.5 : 1.1, 0.7); if (A.S) A.S.kit.shake(1.6); }
    for (i = 0; i < 9; i++) if (A.glow[i] > 0 && (A.glow[i] -= dt * 1.4) <= 0) { A.glow[i] = 0; if (o.fresh === i) o.fresh = -1; }
    if (o.falling && !A.snap) { A.snap = 1.3; for (i = 0; i < 9; i++) if (o.wall[i]) A.drop.push({ side: o.wall[i], x: ROOM.NX(i), y: ROOM.NY(i), vx: (h(i, 1, 5) - 0.5) * 70, vy: -20 - 40 * h(i, 2, 5), a: LEAN[o.wall[i]], va: (h(i, 3, 5) - 0.5) * 500, t: -h(i, 4, 5) * 0.3 }); o.wall = fresh().wall; o.line = null; A.fly.length = 0; o.dust = 1; }
    if (A.snap > 0 && (A.snap -= dt) <= 0) { A.snap = 0; o.falling = 0; }
    for (i = A.drop.length; i--;) { q = A.drop[i]; if ((q.t += dt) < 0) continue; if (!q.lie) { q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; if (q.y > -4) { q.y = -4; if (!q.n) H.sfx('land', 1.2 + 0.4 * h(i, 5, 5), 0.5); q.n = (q.n || 0) + 1; q.vy *= -0.32; q.vx *= 0.5; q.va *= 0.3; if (q.n > 2) { q.lie = 1; q.la = (h(i, 7, 5) - 0.5) * 50; q.z = 4 + 34 * h(i + (q.x | 0), 8, 5); } } } } if (A.drop.length > 14) A.drop.splice(0, 1);
    for (i = A.chips.length; i--;) { q = A.chips[i]; q.t += dt; q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > 0 || q.t > 2) A.chips.splice(i, 1); }
    o.dust = M.max(0, o.dust - dt * 0.5); w = o.wall.join() + A.fly.length; if (w !== A.key) { A.key = w; i = ROOM.lines(o.wall.map(function (c, n) { return c && flying(n) ? 'x' : c; })); o.two = i.two; A.found = i.line && !o.line ? i.line : null; } if (A.found && !o.hush) { if (!o.line) o.line = A.found; A.found = null; } A.line = o.line ? M.min(1, A.line + dt * 3) : 0;
  }

  // ================================================================ the picture
  var LEAN = { p: 48, r: 132 };
  function near(p) { return p.Z > 1.02 ? 1 : 0; }
  function stroke(p, c, x0, y0, x1, y1, w, n) { var L = M.max(M.abs(x1 - x0), M.abs(y1 - y0)) || 1, i, k; for (i = 0; i <= L; i++) { k = n ? w * (0.55 + 0.9 * h(i >> 1, n, 30 + p.v)) : w; if (n && h(i >> 2, n, 33 + p.v) < 0.12) continue; fill(p.g, c, x0 + (x1 - x0) * i / L - k / 2, y0 + (y1 - y0) * i / L - k / 2, k, k); } }
  // a thread hangs between two points, slack 0 tight
  function thread(p, c, x0, y0, x1, y1, sag, w, wob) { var i, n = 14, x, y, u, px = x0, py = y0; for (i = 1; i <= n; i++) { u = i / n; x = x0 + (x1 - x0) * u + wob * M.sin(p.t * 21 + u * 7) * u * (1 - u) * 4; y = y0 + (y1 - y0) * u + sag * 4 * u * (1 - u) + wob * M.sin(p.t * 27 + u * 5) * u * (1 - u) * 4; stroke(p, INK, px, py, x, y, w + 2); px = x; py = y; } px = x0; py = y0; for (i = 1; i <= n; i++) { u = i / n; x = x0 + (x1 - x0) * u + wob * M.sin(p.t * 21 + u * 7) * u * (1 - u) * 4; y = y0 + (y1 - y0) * u + sag * 4 * u * (1 - u) + wob * M.sin(p.t * 27 + u * 5) * u * (1 - u) * 4; stroke(p, c, px, py, x, y, w); px = x; py = y; } }
  function danger(p, o) {                                                // an empty niche that would make three
    var g = p.g, Z = p.Z, red = ramp(p.hue); ['p', 'r'].forEach(function (s) { o.two[s].forEach(function (l) {
      var e = l.filter(function (i) { return !o.wall[i]; })[0], x, y, i, k, u, w, b = 0.5 + 0.5 * M.sin(p.t * 5), dim = A.S && A.S.busy; if (e === undefined) return; x = p.X(ROOM.NX(e)); y = p.Y(ROOM.NY(e));
      if (s === 'p') {                                                 // chalk: the outline of the bone that is still missing, and its ledge is lit
        drawBone(g, p.q.bc[near(p)][p.v].get(p.hue), x, y, LEAN.p + 1.5 * M.sin(p.t * 4), Z * (0.97 + 0.05 * b)); w = p.Y(-SILL[ROOM.ROW(e)]); for (i = 0; i < 14; i++) fill(g, p.m[i % 3 ? 6 : 5], x + (h(i, p.v, 41) - 0.5) * 36 * Z, w - 1 - (i % 4 ? 0 : 2), 3 + 8 * h(i, 3, 41), 1); k = NW * Z; for (i = 0; i < 7; i++) { u = h(i, p.v, 42) * NH * Z; fill(g, p.m[5], x - k + 1, w - u, 1, 3 + 5 * b); fill(g, p.m[5], x + k - 2, w - u, 1, 3 + 5 * b); }
      } else if (o.threads) {                                          // his threads reach in, and tug; the ledge crumbles
        if (!o.two.p.some(function (q) { return q.indexOf(e) >= 0; })) put(p, p.q.r, ROOM.NX(e) - NW, -SILL[ROOM.ROW(e)] - NH);
        for (i = 0; i < l.length; i++) { k = l[i]; if (k === e) continue; thread(p, red[dim ? 7 : 9], p.X(ROOM.NX(k)), p.Y(ROOM.NY(k)), x + (ROOM.NX(k) > ROOM.NX(e) ? 7 : ROOM.NX(k) < ROOM.NX(e) ? -7 : 0) * Z, y + 3 * Z, (4 + 5 * (1 - b)) * Z, 1, Z * 0.6); }
        for (i = -1; i < 2; i += 2) for (k = 0; k < 9; k++) stroke(p, red[dim ? 7 : 8], x + (i * 7 + M.sin(p.t * 3 + k * 0.7 + i) * k * 0.4) * Z, y + (3 + k * 1.5) * Z, x + (i * 7 + M.sin(p.t * 3 + (k + 1) * 0.7 + i) * (k + 1) * 0.4) * Z, y + (4.5 + k * 1.5) * Z, 1);      // loose ends
      }
      w = p.Y(-SILL[ROOM.ROW(e)]); for (i = 0; i < 6; i++) { u = K.md(h(i, e, 43) + p.t * 0.9, 1); fill(g, p.m[i & 1 ? 5 : 3], x + (h(i, e, 44) - 0.5) * 34 * Z, w + u * u * 34 * Z, 1 + (i % 3 === 0 ? Z : 0), 1 + (i & 1)); }
    }); });
  }
  function crack(p, k) {                                                 // out of the ground at the right pier, up, and across. Black, with one chipped edge that takes the light
    var i, n = 74, x = 207, y = 0, a, u, w, e = M.round(n * k), pts = []; for (i = 0; i <= n; i++) { pts.push([x, y]); a = h(i, 1, 57) - 0.5; if (i < 30) { x += a * 5; y -= 2.6; } else if (i < 48) { x -= 2.6; y -= 0.9 + a * 4; } else { x += a * 6 - 0.6; y -= 2.8; } }
    for (u = 0; u < 2; u++) for (i = 0; i < e; i++) { w = (1.6 + 3.4 * M.min(1, (e - i) / 40) * k * (0.5 + 0.8 * h(i, 3, 57))) * p.Z; a = p.X(pts[i][0]); if (!u) stroke(p, INK, a, p.Y(pts[i][1]), p.X(pts[i + 1][0]), p.Y(pts[i + 1][1]), w); else if (h(i, 5, 57) > 0.3) stroke(p, p.m[i % 4 ? 4 : 5], a + w * 0.6, p.Y(pts[i][1]), p.X(pts[i + 1][0]) + w * 0.6, p.Y(pts[i + 1][1]), 1); if (u && i % 8 === 4) stroke(p, INK, a, p.Y(pts[i][1]), p.X(pts[i][0] + (h(i, 4, 57) - 0.5) * 34), p.Y(pts[i][1] - 8), 1.6 * p.Z); }
  }
  function streak(p, o) {                                                // three in a line
    var l = o.line, s = o.wall[l[0]] || 'p', red = ramp(p.hue), k = A.line, x0 = p.X(ROOM.NX(l[0])), y0 = p.Y(ROOM.NY(l[0])), x1 = p.X(ROOM.NX(l[2])), y1 = p.Y(ROOM.NY(l[2])), Z = p.Z, i, a, r; x1 = x0 + (x1 - x0) * k; y1 = y0 + (y1 - y0) * k;
    if (s === 'r') { a = M.min(1, k) * (k < 1 ? 1 : 0.35); thread(p, red[9], x0, y0, x1, y1, 0, 2.4 * Z, a); thread(p, red[8], x0 + 2 * Z, y0 + 3 * Z, x1 + 2 * Z, y1 + 3 * Z, 3 * Z, 1.2 * Z, a); return; }
    stroke(p, p.m[6], x0, y0, x1, y1, 7 * Z, 7); stroke(p, p.m[5], x0 + 5 * Z, y0 + 5 * Z, x1 + 5 * Z, y1 + 5 * Z, 2 * Z, 9);
    for (i = 0; i < 26; i++) { a = h(i, p.v, 46); r = a * k; stroke(p, p.m[i % 3 ? 5 : 6], x0 + (x1 - x0) * r, y0 + (y1 - y0) * r, x0 + (x1 - x0) * r + (h(i, 2, 46) - 0.5) * 70 * Z, y0 + (y1 - y0) * r + (h(i, 3, 46) - 0.5) * 70 * Z, i % 4 ? 1 : 2, i); }
  }
  function tackle(p) {                                                   // a rope from the roof with an iron hook and a bundle of bones: it is always on its way, never there
    var x = p.X(290 + 3 * M.sin(p.t * 0.7)), y = p.Y(-88 + 2 * M.sin(p.t * 0.9)), Z = p.Z, i; stroke(p, INK, p.X(290), -4, x, y, 3 * Z); for (i = -4; i < y; i += 4) fill(p.g, p.m[2], p.X(290) + (x - p.X(290)) * i / M.max(1, y), i + (M.floor(p.t * 0) & 1), 1, 2);
    for (i = 0; i < 4; i++) drawBone(p.g, p.q.bd[near(p)][(p.v + i) % 3].get(p.hue), x + (i - 1.5) * 4 * Z, y + 16 * Z, 82 + i * 6 + 3 * M.sin(p.t * 0.7), Z * 0.8); stroke(p, INK, x - 8 * Z, y + 14 * Z, x + 8 * Z, y + 15 * Z, 4 * Z); stroke(p, p.m[3], x - 7 * Z, y + 13 * Z, x + 7 * Z, y + 14 * Z, Z);
  }
  function ruin(p, k) {                                                  // what stood over the stumps is gone: black, and a torn edge that takes the last light
    var x, y, a, b, n; for (x = 0; x < 180; x += 2) { a = p.cx + x / p.Z; b = M.abs((x - 90) / p.Z + RAW + 90 - X0); a = (x - 90) / p.Z + RAW + 90; n = 9 + 30 * big(a + 300, 7, 11) + 7 * h(a >> 2, 3, 71) + M.max(0, b - 62) * 0.8; y = p.Y(-(n + (WH - n) * (1 - k) + (k < 1 ? 26 * h(a >> 3, 5, 71) : 0))); fill(p.g, INK, x, 0, 2, y); fill(p.g, p.m[h(a >> 2, p.v, 72) > 0.3 ? 5 : 3], x, y, 2, 1 + 2 * h(a >> 2, 4, 72)); if (k < 1 && h(x, p.v, 73) > 0.6) fill(p.g, p.m[3], x, y - 12 * h(x, 6 + p.v, 73) * p.Z, 3 * p.Z, 2 * p.Z); }
  }
  // one niche of a wall without end (the loss), middle of its floor at x, y: kind 0 dark and empty, 1 lit, 2 his. w, hh its size on the screen
  ROOM.cell = function (g, x, y, w, hh, kind) { if (!Q) return; var s = kind === 0 ? null : Q[kind === 1 ? 'p' : 'r'], v = M.floor(R.Engine.time * 6) % 3; g.imageSmoothingEnabled = false; if (s) g.drawImage(s[w > 24 ? 1 : 0][v].get(0), M.round(x - w / 2), M.round(y - hh), M.round(w), M.round(hh)); else g.drawImage(Q.wall[w > 24 ? 1 : 0][v].get(0), (WW / 2 - NW) * (w > 24 ? 2 : 1), (WH - S0 - PY - NH) * (w > 24 ? 2 : 1), 2 * NW * (w > 24 ? 2 : 1), NH * (w > 24 ? 2 : 1), M.round(x - w / 2), M.round(y - hh), M.round(w), M.round(hh)); };
  ROOM.stone = function (g, x, y, w, hh, near) { if (!Q) return; var k = near ? 2 : 1; g.imageSmoothingEnabled = false; g.drawImage(Q.wall[near ? 1 : 0][M.floor(R.Engine.time * 6) % 3].get(0), (WW / 2 - PX / 2) * k, (WH - S0 - 2 * PY) * k, PX * k, PY * k, M.round(x), M.round(y), M.round(w), M.round(hh)); };      // one whole field of it, with its empty niche
  function back(p) {
    var g = p.g, o = p.o, i, q, s, k, n, w, x, y; Q = p.q; scale(p); n = near(p); step(o, p.t); fill(g, p.m[0], 0, 0, 180, p.fy + 2); put(p, p.q.wall, X0 - WW / 2, -WH);
    for (i = 0; i < 9; i++) {
      s = o.wall[i]; if (s && flying(i)) s = null; if (!s) { if (o.glim === i) put(p, p.q.p, ROOM.NX(i) - NW, -SILL[ROOM.ROW(i)] - NH); else if (o.lamp < 0.5) put(p, p.q.r, ROOM.NX(i) - NW, -SILL[ROOM.ROW(i)] - NH); continue; }
      k = A.glow[i] > 0.86 ? 'hot' : s === 'p' && o.lamp < 0.2 ? 'r' : s; put(p, p.q[k], ROOM.NX(i) - NW, -SILL[ROOM.ROW(i)] - NH);
    }
    danger(p, o); if (o.crack > 0.02) crack(p, o.crack);
    for (i = 0; i < 9; i++) { s = o.wall[i]; if (!s || flying(i)) continue; x = p.X(ROOM.NX(i)); y = p.Y(ROOM.NY(i)); if (s === 'p') drawInk(g, x + 4 * p.Z, y + 2 * p.Z, LEAN.p, p); w = A.glow[i] > 0.6 ? M.sin(p.t * 70) * (A.glow[i] - 0.6) * 14 : 0; drawBone(g, p.q['b' + s][n][p.v].get(p.hue), x, y, LEAN[s] + w, p.Z); }
    if (o.line && A.line > 0) { streak(p, o); for (i = 0; i < 3; i++) { k = o.line[i]; if (o.wall[k]) drawBone(g, p.q['b' + o.wall[k]][n][p.v].get(p.hue), p.X(ROOM.NX(k)), p.Y(ROOM.NY(k)), LEAN[o.wall[k]], p.Z); } }
    if (R.Soot) for (i = 0; i < 3; i++) { w = M.round(9 * p.Z); R.Soot.sign(g, KS[i], p.X(ROOM.NX(i)) - w / 2, p.Y(-10.5) + 2, w, p.m[4]); w = M.round(14 * p.Z); R.Soot.sign(g, KS[i], p.X(ROOM.NX(i)) - w / 2, p.Y(-S0 - 3 * PY - 17), w, p.m[5]); }
    if (o.ruin > 0) ruin(p, o.ruin); tackle(p); if (o.heap) o.heap.forEach(function (X, j) { if (X !== null) put(p, p.q.heap[j], X - 32, -26); });
    for (i = 0; i < A.drop.length; i++) { q = A.drop[i]; if (!q.lie) drawBone(g, p.q['b' + q.side][n][p.v].get(p.hue), p.X(q.x), p.Y(q.y), q.a, p.Z); }
    for (i = 0; i < A.fly.length; i++) { q = A.fly[i]; s = q.t / q.d; for (k = 2; k >= 0; k--) { w = M.max(0, s - k * 0.09); drawBone(g, p.q[k ? 'bd' : 'b' + q.side][n][p.v].get(p.hue), p.X(q.x + (ROOM.NX(q.i) - q.x) * w), p.Y(q.y + (ROOM.NY(q.i) - q.y) * w - 26 * w * (1 - w)), LEAN[q.side] + 540 * (1 - w) * (q.side === 'p' ? 1 : -1), p.Z * (k ? 0.8 : 1)); } }
    for (i = 0; i < A.chips.length; i++) { q = A.chips[i]; fill(g, p.m[q.c], p.X(q.x), p.Y(q.y), q.w * p.Z, 2 * p.Z); }
    // dust: long dry strokes that hang and sink
    if (o.dust > 0.02) for (i = 0; i < 70 * o.dust; i++) { q = h(i, 1, 48); s = K.md(h(i, 2, 48) + p.t * 0.07, 1); fill(g, p.m[i % 4 ? 3 : 5], p.X(96 + q * 168 + 5 * M.sin(p.t + i)), p.Y(-6 - (1 - s) * 128), (3 + 11 * h(i, 3, 48)) * p.Z * o.dust, 1 + (i % 5 === 0 ? 1 : 0)); }
  }
  function drawInk(g, x, y, deg, p) { var a = deg * M.PI / 180, L = 15 * p.Z; stroke(p, p.m[3], x - M.cos(a) * L, y + M.sin(a) * L, x + M.cos(a) * L, y - M.sin(a) * L, 4 * p.Z, 5); }
  function floor(p) {
    var g = p.g, o = p.o, x, i, j, c, y, w; fill(g, p.m[0], 0, p.fy, 180, 240); for (x = -K.md(p.cx, 300); x < 180; x += 300) g.drawImage(p.q.floor[p.v].get(p.hue), M.round(x), p.fy);
    for (c = 0; c < 3; c++) { w = 0; for (j = 0; j < 3; j++) if (o.wall[j * 3 + c] === 'p') w++; if (w) for (i = 0; i < 16 * w; i++) { y = 2 + h(i, c, 49) * (8 + 9 * w); fill(g, p.m[i % 3 ? 4 : 5], p.X(ROOM.NX(c) + (h(i, 3, 49) - 0.5) * (34 + y * 1.4)), p.fy + y, 3 + 9 * h(i, 4 + p.v, 49), 1); } }      // your light falls out on to the stones
    for (i = 0; i < A.drop.length; i++) { c = A.drop[i]; if (c.lie) drawBone(g, p.q[c.side === 'r' && i % 2 ? 'br' : 'bd'][near(p)][p.v].get(p.hue), p.X(c.x), p.fy + (2 + c.z) * p.Z, c.la, p.Z * 0.9); }
  }
  var place = R.Grit.place({ id: 'bones', bounds: [60, 300], flakes: 12, wind: 0, build: build, back: back, floor: floor });
  function arena(o) { var B = place(o), b = B.back; B.back = function (g, t, cam, op) { if (REST && REST.busy) { if (REST.kit.cam.hold === X0) { REST.kit.cam.hold = null; REST.kit.cam.zf = 0; } REST = null; } RAW = cam && cam.x || 0; b.call(B, g, t, cam, op); }; return B; }

  // ================================================================ what moves call
  ROOM.lay = function (S, i, side, x, y, sec) { var a = side === 'p' ? S.P : S.V; if (i === undefined || i < 0 || S.o.wall[i]) return; S.o.wall[i] = side; if (!A || A.o !== S.o) make(S.o); A.S = S; if (side === 'r' && S.o.stock > 0) S.o.stock--; H.sfx('whoosh_f', 1.3, 0.6); A.fly.push({ i: i, side: side, x: x === undefined ? a.x : x, y: y === undefined ? a.y - 34 : y, t: 0, d: sec || 0.22 }); };
  ROOM.chip = function (S, k) { var x = ROOM.NX(KS.indexOf(k)), y = -SILL[2] - 20, i; if (!A || A.o !== S.o) make(S.o); H.sfx('guard_break', 1.4, 0.7); for (i = 0; i < 9; i++) A.chips.push({ x: x, y: y, vx: (h(i, 1, 6) - 0.5) * 160, vy: -60 - 80 * h(i, 2, 6), w: 2 + 5 * h(i, 3, 6), c: 4 + i % 3, t: 0 }); };
  ROOM.fall = function (S) { S.o.falling = 1; S.o.stock = 7; H.sfx('stone', 0.5, 1); H.sfx('door_burst', 0.6, 0.8); S.kit.shake(6); };
  ROOM.loose = function (S, i, vx) { var s = S.o.wall[i]; if (!s || !A) return; S.o.wall[i] = null; A.drop.push({ side: s, x: ROOM.NX(i), y: ROOM.NY(i), vx: vx || 0, vy: -30, a: LEAN[s], va: 200, t: 0 }); };

  // ================================================================ the room
  F.room('bones', { name: 'THE OSSUARY', arena: arena, who: R.Rig7.BODY.mason ? 'mason' : 'r1', options: fresh, mid: X0, span: [160, 200], near: 56, far: 62, walk: 'walk', walkSpeed: 30, ink: R.Grit.INKS.yard ? 'yard' : 'ash', music: 'nave',
    text: { look: 'HE FEELS BEHIND HIM. THE BASKET IS EMPTY.', says: '"ONE NICHE IS STILL OPEN."', break: { act: 'PULL OUT THE LOWEST BONE.', after: ['HE HELD THE WALL AS LONG AS HE COULD.', 'THEN THERE WAS NO WALL.'] }, letup: { act: 'GIVE HIM ONE OF YOURS.', after: ['HE STOOD ON YOUR SHOULDERS FOR THE LAST.', 'THE WALL IS FULL. IT HOLDS.'] }, betray: { act: 'CLEAR HIM A NICHE TO REST IN.', after: ['HE CREPT INTO IT. HE THANKED YOU.', 'THREE BONES MAKE A GOOD LOCK.'] } } });
  // the upper row: the nine niches, small. Yours white and leaning right, his red and leaning left, the one that ends it a ring of light or of thread
  if (R.NightRooms) R.NightRooms.add('bones', { top: function (g, FT, y, sc, U) {
    var i, x, z, q, w = FT.wall || [], t = R.Soot; R.NightRooms.row(g, FT, y, sc, U); q = ROOM.lines(w);
    for (i = 0; i < 9; i++) { x = 73 + (i % 3) * 12; z = y + 10 - M.floor(i / 3) * 5; fill(g, t.DEEP, x, z, 10, 4); if (w[i] === 'p') { fill(g, t.BONE, x, z, 10, 4); fill(g, t.INK, x + 2, z + 2, 3, 1); fill(g, t.INK, x + 5, z + 1, 3, 1); } else if (w[i] === 'r') { fill(g, t.INK, x, z, 10, 4); fill(g, t.HIS, x + 2, z + 1, 3, 1); fill(g, t.HIS, x + 5, z + 2, 3, 1); }
      else if (M.floor((R.Engine.real || 0) * 2.5) & 1) ['r', 'p'].forEach(function (s) { if (q.two[s].some(function (l) { return l.indexOf(i) >= 0; })) { fill(g, s === 'p' ? t.WHITE : t.HIS, x, z + (s === 'p' ? 0 : 3), 10, 1); } }); }
  } });
  // while you think the eye stands still, square on, and has all nine niches in it
  var REST = null; R.Classic.sets.f_bones.rest = function (S) { var c = S.kit.cam; REST = S; c.zf = 1; c.hold = X0; c.fast = 6; };
  F.on('bones', {
    start: function (S, FT) { make(S.o); A.S = S; if (FT.wall) S.o.wall = FT.wall.slice(); S.o.stock = 7 - S.o.wall.filter(function (c) { return c === 'r'; }).length; },
    // the bone goes into the wall in the moment of the blow, unless the move has laid it already
    hit: function (S, FT, r) { if (!r) return; A.S = S; if (r.bone) { if (S.o.wall[r.bone.i] !== r.bone.side) ROOM.lay(S, r.bone.i, r.bone.side); } else if (r.ev && r.ev.indexOf('full') >= 0) ROOM.chip(S, r.won === 'p' ? r.p : r.r); },
    turn: function (S, FT, r) {
      var o = S.o, n, u = 1 - M.max(0, M.min(FT.r.hp / (FT.r.max || 20), FT.p.hp / (FT.p.max || 20))), c = u > 0.66 ? 1 : u > 0.36 ? 0.5 : 0; if (c > o.crack) { H.sfx('crack', 0.6, 0.8); H.sfx('stone', 0.6, 0.6); S.kit.shake(3); R.Engine.tween(o, 'crack', c, 0.5, 'out'); o.dust = 1; }
      if (r && r.ev && r.ev.indexOf('fall') >= 0) { if (!o.falling && o.wall.some(function (c) { return c; })) ROOM.fall(S); return; } if (!FT.wall) return; n = FT.wall.slice(); if (n.join() !== o.wall.join()) o.wall = n; }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
