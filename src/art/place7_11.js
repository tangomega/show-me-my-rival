// SHOW ME MY RIVAL - THE SCALE (place 11 of the seventh fight, ART7.md). A beam, laid across the point of a needle, and nothing else in the world that stands.
// The impossible fact: only the two of you weigh anything. The beam tips with every move, and the pale stone that is as large as a house rolls to the lower end.
//   k   what else stood on the beam goes over the edge, one thing with each quarter, and stands on its head in the water. From 0.6 on the sky and the
//       water have changed places: what was light is under you.
// The tipping itself is done by the lens (st.tip, _stage7.js): the finished picture slips column by column, so that beam, bodies and blows lie on one slope
// without a single turned pixel. What must stay level (sky, water, needle, stone) is painted on a sheet of its own and laid down here with the opposite slip.
(function (R) {
  'use strict';
  var M = Math, round = M.round, Q = R.Pal.R7, hex = R.Pal.hex, Z = R.Art.paint7;
  var N = Q.night, S = Q.steel, B = Q.bone, Y = Q.bronze, W = Q.wood, O = Q.stone, G = Q.gold, T = Q.teal, A = null;
  var MIDX = 90, R0 = 38, END = [-36, 216], THICK = 9, SEA = 26;
  //          sky, its two lower bands, far water, near water, line, stone lit, stone, stone shade, thing, thing's light
  var DAY = [Y[4], G[4], B[4], N[2], N[1], S[2], B[5], B[4], B[3], W[2], W[3]], EVE = [N[1], N[2], S[1], Y[4], B[4], G[4], B[4], B[3], S[4], N[0], S[2]];
  function box(g, c, x, y, w, h) { if (w > 0 && h > 0) { g.fillStyle = hex[c]; g.fillRect(round(x), round(y), round(w), round(h)); } }

  // ---------------------------------------------------------------- what stood here with you: '#' body, '+' its light side, '.' nothing
  var THINGS = [
    { x: 22, a: ['..........##..', '..........##..', '.....##...##..', '....####..##..', '...######.##..', '..########.#..', '.##########...', '##############', '.++########...', '.++########...', '.++#++##++#...', '.++#++##++#...', '.++########...', '.++##+++###...', '.++##+++###...', '.++##+++###...'] },
    { x: 158, a: ['....######....', '..##++#####...', '.##+++######..', '##++++#######.', '##+++########.', '##++#########.', '.###########..', '..#########...', '.....##.......', '.....##.......', '.....##.......', '.....##.......', '.....##.......', '.....##.......', '.....##.......', '....####......'] },
    { x: 128, a: ['.##########.', '.#++++++++#.', '.#........#.', '.##########.', '.#........#.', '.##########.', '.#........#.', '.#........#.', '############', '++++++++++++', '############', '.##......##.', '.##......##.', '.##......##.', '.##......##.'] },
    { x: 54, a: ['..#####..', '.#+++++#.', '.#+...+#.', '.#+...+#.', '..#####..', '....#....', '....#....', '....#....', '....#....', '....#....', '....#....', '....#....', '....#....', '....#....', '....#....', '....#....', '....#....', '....#....', '...###...'] }];
  function stamp(a, c, l) {
    var w = a[0].length, cv = document.createElement('canvas'), g, x, y, k; cv.width = w; cv.height = a.length; g = cv.getContext('2d');
    for (y = 0; y < a.length; y++) for (x = 0; x < w; x++) { k = a[y].charAt(x); if (k !== '.') box(g, k === '+' ? l : c, x, y, 1, 1); } return cv;
  }
  // The stone: round, three flat tones, and one crack, by which you see that it rolls. Twelve drawings of a turn
  function stone(P, n) {
    var d = R0 * 2, cv = document.createElement('canvas'), g, x, y, u, v, r, a = n * M.PI / 6, c = M.cos(a), s = M.sin(a), k, m; cv.width = cv.height = d; g = cv.getContext('2d');
    for (y = 0; y < d; y++) for (x = 0; x < d; x++) {
      u = x + 0.5 - R0; v = y + 0.5 - R0; r = u * u + v * v; if (r > R0 * R0) continue;
      m = u + 12; k = v + 12; k = m * m + k * k; k = k > 45 * 45 ? P[8] : P[7];
      m = u * c + v * s; r = v * c - u * s;                                     // the crack goes round with it: from the rim past the middle, in three straight pieces
      if (m > -10 && M.abs(r - (m > 20 ? 7 - (m - 20) * 0.5 : m > 4 ? -1 + (m - 4) * 0.5 : -1 - (m - 4) * 0.4)) < 0.8) k = P[8] === k ? P[7] : P[8];
      box(g, k, x, y, 1, 1);
    }
    return cv;
  }
  function* build() {
    var i, j, P; A = { st: null, sheet: null, things: [], stone: [[], []], turned: 0, x: MIDX, spin: 0, t: 0, was: 0, at: [], fall: 0 };
    for (j = 0; j < 2; j++) { P = j ? EVE : DAY; A.things[j] = THINGS.map(function (q) { return stamp(q.a, P[9], P[10]); }); yield; for (i = 0; i < 12; i++) { A.stone[j].push(stone(P, i)); yield; } }
  }
  // ---------------------------------------------------------------- the level world, on its own sheet
  function edge(g, c, y, n, up, P) { var i, k; for (i = 0; i < 30; i++) { k = [0, 0, 0, 1, 1, 2, 2, 2, 1, 1, 0, 0, 3, 3, 3, 2, 0, 0, 0, 0, 1, 1, 1, 2, 2, 0, 0, 1, 1, 0][(i + n) % 30]; if (k) box(g, c, i * 6, up ? y - k : y, 6, k); } }
  function level(g, P, cx, fy, h, tip, night) {
    var sea = fy + SEA, x = round(MIDX - cx), i, q, y, w, sx, sy, a;
    box(g, P[0], 0, 0, 180, sea); box(g, P[1], 0, sea - 46, 180, 46); edge(g, P[1], sea - 46, 4, true); box(g, P[2], 0, sea - 14, 180, 14); edge(g, P[2], sea - 14, 17, true);
    if (night) for (i = 0; i < 16; i++) box(g, S[3], (i * 53 + 11) % 180, (i * 37 + 9) % M.max(1, sea - 60), 1, 1);
    // the stone and its light on the water
    sx = A.x - cx; sy = fy + A.drop + slope(tip) * (A.x - MIDX) - R0; i = ((round(A.spin / (M.PI / 6)) % 12) + 12) % 12;
    g.save(); g.beginPath(); g.rect(0, 0, 180, sea); g.clip(); if (sy < sea + R0) g.drawImage(A.stone[night ? 1 : 0][i], round(sx) - R0, round(sy) - R0); g.restore();
    box(g, P[3], 0, sea, 180, h - sea); box(g, P[5], 0, sea, 180, 1); box(g, P[4], 0, sea + 26, 180, h); edge(g, P[4], sea + 26, 9, true);
    for (i = 0; i < 6; i++) { w = [44, 30, 36, 20, 26, 12][i]; box(g, i < 3 ? P[5] : P[3], sx - w / 2 + [0, 5, -7, 3, -4, 2][i], sea + 3 + i * 5, w, 1); }
    // the needle: one point under the beam, and it does not move
    q = sea + 13; for (y = fy + THICK; y < q; y++) { w = 1 + M.floor((y - fy - THICK) * 0.2); a = night ? S[3] : N[0]; box(g, a, x - w, y, w, 1); box(g, night ? S[1] : N[2], x, y, w, 1); }
    w = 1 + M.floor((q - fy - THICK) * 0.2); box(g, P[5], x - w - 7, q, w * 2 + 14, 1); box(g, P[5], x - w - 2, q + 2, w * 2 + 4, 1); for (i = 0; i < 5; i++) box(g, night ? S[1] : N[0], x - w + i, q + 4 + i * 4, w * 2 - i * 2, 2);
  }
  function slope(tip) { return tip * 2 / 180; }
  function slip(tip, x, vw) { var s = vw && vw < 179 ? vw : 180, u = M.floor(-tip * 2 * ((x + 0.5) / s - 0.5) + 0.5); return s < 180 ? round(u * s / 180) : u; }      // the very sum the lens does (R.Lens7, roll), so that level is level to the pixel
  R.Art.slope11 = slope;

  // what has slid off lies in the water, head down
  var SINK = [{ x: 40, y: 8 }, { x: 146, y: 13 }, { x: 118, y: 5 }, { x: 64, y: 17 }];
  function sunk(g, i, cx, fy, P, night) { var c = A.things[night ? 1 : 0][i], q = SINK[i], x = round(q.x - cx * 0.9), y = fy + SEA + q.y, n = round(c.height * 0.6); g.save(); g.translate(x, y); g.scale(1, -1); g.drawImage(c, 0, 0, c.width, n, 0, 0, c.width, n); g.restore(); box(g, P[5], x - 3, y, c.width + 6, 1); }

  function back(g, t, cx, fy, o) {
    var h = o.bottom || fy + 44, k = o.k || 0, tip = o.tip || 0, n = M.min(4, M.floor(k * 4 + 0.05)), night = k >= 0.6, P = night ? EVE : DAY, dt = M.max(0, M.min(0.05, t - A.t)), i, x, y, q, d, c, sl = slope(tip), gg, to, w; A.t = t; cx = round(cx);
    if (!A.sheet) A.sheet = document.createElement('canvas'); if (A.sheet.height !== h) { A.sheet.width = 180; A.sheet.height = h; } gg = A.sheet.getContext('2d');
    // the stone rolls down whatever slope there is, and stops short of the end. When the beam goes over it goes with it, and another comes up out of the water
    to = MIDX + M.max(-1, M.min(1, tip / 26)) * 70; if (o.over11) { A.fall += dt; A.x += (tip < 0 ? -1 : 1) * 190 * dt; A.spin += (tip < 0 ? -1 : 1) * 190 * dt / R0; A.drop = M.abs(A.x - MIDX) > 122 ? (A.drop || 0) + 260 * dt : 0; }
    else { if (A.fall) { A.fall = 0; A.x = MIDX; A.drop = 150; } if (A.drop > 0) A.drop = M.max(0, A.drop - 130 * dt); d = (to - A.x) * M.min(1, dt * 2.6); A.x += d; A.spin += d / R0; } A.drop = A.drop || 0;
    level(gg, P, cx, fy, h, tip, night); for (i = 0; i < n; i++) if (!(t - A.at[i] < 0.75)) sunk(gg, i, cx, fy, P, night);
    // laid down against the slip: whole columns, a new one where the slope has gone one pixel further
    box(g, P[0], 0, 0, 180, h >> 1); box(g, P[4], 0, h >> 1, 180, h - (h >> 1));
    q = round(sl * (cx + (o.vx || 0) + ((o.vw || 180) - 180) / 2)); w = -M.ceil(o.vx || 0); for (x = 0; x < 180; x = i) { d = q - slip(tip, x + w, o.vw); for (i = x + 1; i < 180 && q - slip(tip, i + w, o.vw) === d; i++); g.drawImage(A.sheet, x, 0, i - x, h, x, -d, i - x, h); }
    box(g, P[3], 0, h - 1, 180, 1);      // where the slip looks past the last row it repeats it
    // the beam, and what is still on it
    if (n < A.was || !A.at.length) { for (i = 0; i < 4; i++) A.at[i] = -9; A.was = n; } while (A.was < n) A.at[A.was++] = t;
    for (i = 0; i < 4; i++) {
      q = THINGS[i]; c = A.things[night ? 1 : 0][i]; d = t - A.at[i]; x = q.x; y = 0; if (i < n) { if (d > 0.75) continue; to = tip < 0 ? -1 : 1; x += to * (20 + d * 200); if ((x - MIDX) * to > 120) y = ((x - MIDX) * to - 120) * 1.6; }
      g.drawImage(c, round(x - cx) - (c.width >> 1), fy - c.height + round(y));
    }
    x = END[0] - cx; q = END[1] - END[0]; box(g, night ? S[0] : W[1], x, fy, q, THICK); box(g, night ? S[4] : Y[3], x, fy, q, 1); box(g, night ? N[0] : W[0], x, fy + THICK - 3, q, 3);      // dark at night too: the colour of fight 5 may lie over all of it, and then only light and shade tell it from the land
    for (i = END[0] + 9; i < END[1]; i += 18) { d = M.abs(i - MIDX) < 3; box(g, night ? S[2] : W[0], i - cx, fy + 1, 1, d ? 5 : (i - END[0]) % 54 === 9 ? 4 : 2); }      // its marks, as on a ruler
    box(g, G[3], MIDX - cx - 2, fy + THICK - 3, 4, 3); box(g, G[4], MIDX - cx - 1, fy + THICK - 3, 2, 1);
    for (i = 0; i < 2; i++) { x = END[i] - cx + (i ? -4 : 0); box(g, night ? S[3] : W[2], x, fy - 3, 4, THICK + 5); }
    if (A.st) [A.st.p, A.st.r].forEach(function (a) { if (a.hidden || a.y < -34) return; d = a.y < -8 ? 7 : 11; box(g, night ? N[0] : W[0], a.x - cx - d, fy + 1, d * 2, 2); });
  }
  R.Art.PLACE7[11] = { pals: [], build: build, back: back, front: function () {} };
  var PAL = [Y[4], Y[3], G[2], G[3], G[4], B[5], B[4], B[3], B[2], N[0], N[1], N[2], S[0], S[1], S[2], S[3], S[4], S[5], W[0], W[1], W[2], W[3], W[4], W[5], O[1], Q.cloth[2], Q.cloth[3], Q.violet[3], T[0], T[1], T[2], T[3], B[1]];
  R.Art.PLACE7[11].pals.push(PAL);
  R.Art.LOOK7[11] = function (q, t, cx, fy, o, st) { if (A && st) A.st = st; var n = (o.k || 0) >= 0.6; q.pal = PAL; q.amb = [1.1, 1.1, 1.1]; q.body = n ? [0.96, 0.98, 1.06] : [0.98, 0.96, 0.94]; q.sky = n ? [0.2, 0.26, 0.32] : [0.24, 0.18, 0.08]; q.ray = null; q.fog = 0; q.con = 1; q.sat = 1; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
