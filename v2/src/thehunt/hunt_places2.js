// SHOW ME MY RIVAL 2.0 - the first two places of the Hunt, painted anew in soot and bone (the hand of the film of fight 1). They take the place of road and city in
// hunt_places.js; what they mean is told there and has not changed: what each sword breaks, what each beating leaves, the wind that drops, his shadow.
//   road   a black plain under a torn sky. One black sun, always behind him; the bone fire round it is the only light, and it lies on the ground where the two fight.
//          The road runs to that sun wherever it goes. Beside it stand wheels on poles, bent trees, and the row of those who went before, swords in their backs
//   city   a roof high up between towers of soot. Light falls slanted into the gaps between them; a small red sun far down in one; under the roof it goes down without end
// Everything big is painted once into a sheet (tone by tone, see sheet) when it is first shown. A frame only lays sheets over each other.
(function (R) {
  'use strict';
  if (!R.HuntPlace || !R.HuntPlace.kit || !R.Grit) return;
  var M = Math, PL = R.HuntPlace, K = PL.kit, U = PL.pen, Q = R.Pal.R7, G = R.Grit, N = G.N, abs = M.abs;
  var clamp = K.clamp, mix = K.mix, noise = K.noise, box = K.box, poly = K.poly, bar = K.bar, broke = K.broke, bears = K.bears;
  var INK = Q.night[0], S1 = Q.steel[0], S2 = Q.steel[1], GREY = Q.stone[4], B3 = Q.bone[3], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var TONE = [INK, S1, S2, GREY, B3, PAPER, WHITE, RED, DARK].map(function (c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; });

  // ---------------------------------------------------------------- the paint. A sheet: f(x, y) -> its tone, 0 soot .. 6 white (7, 8 his red), -1 nothing; then(g) goes on with the brushes
  function sheet(w, h, f, then) {
    var c = document.createElement('canvas'), g, d, u, x, y, t, i = 0; c.width = w; c.height = h; g = c.getContext('2d'); d = g.createImageData(w, h); u = new Uint32Array(d.data.buffer);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, i++) { t = f(x, y); if (t >= 0) u[i] = TONE[t]; }
    g.putImageData(d, 0, 0); if (then) then(g); return c;
  }
  function md(v, p) { v %= p; return v < 0 ? v + p : v; }
  function fl(x, y) { return G.flake[(y & 127) * N + (x & 127)] / 256; }
  function dry(x, y) { return G.stroke[(y & 127) * N + (x & 127)] / 256; }
  // soft noise, and the same drawn out along the slant of the light; both come round after 384 in x
  function lat(u, v, nu, nv, s) { var a = M.floor(u), b = M.floor(v), p = u - a, q = v - b, a1 = md(a + 1, nu), b1 = md(b + 1, nv); a = md(a, nu); b = md(b, nv); p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q); return (G.h(a, b, s) * (1 - p) + G.h(a1, b, s) * p) * (1 - q) + (G.h(a, b1, s) * (1 - p) + G.h(a1, b1, s) * p) * q; }
  function big(x, y, z, s) { return lat(x / z, y / z, 384 / z, 9999, s); }
  function slant(x, y, z, s) { return lat((x + y) / 96, (y - x) / z, 4, 384 / z, s); }
  function level(x, y, z, s) { return lat(x / 32, y / z, 12, 9999, s); }
  var KEEP = {}; function once(id, fn) { return KEEP[id] || (KEEP[id] = fn()); }
  // Sheets that are not needed yet are painted one by one while he waits for your choice, so that no blow ever has to wait for a picture
  var JOBS = {}; function warm(v, id, list) { var q = JOBS[id] || (JOBS[id] = list()), t; if (v.S && v.S.busy) return; t = M.floor((R.Engine.frame || 0) / 3); if (!q.length || t === JOBS.t) return; JOBS.t = t; q.shift()(); }
  function put(g, cv, x, y) { g.drawImage(cv, M.round(x), M.round(y)); }
  function tile(g, cv, x, y) { var w = cv.width; for (x = M.round(x) - w * M.ceil((M.round(x) + 14) / w); x < 194; x += w) g.drawImage(cv, x, M.round(y)); }

  // ================================================================ 1 THE ROAD
  var RS = 62, HOR = 22, lagX = 130, lagC = 0;      // the sun; how far the edge of the plain lies over their feet; the sun and the road follow late
  function heaven() {                                                          // soot, torn open in shreds; the lower, the more light has got in
    return sheet(384, 340, function (x, y) {
      var h = 340 - y, c = level(x, y, 24, 3) * 0.6 + slant(x, y, 24, 5) * 0.4, d = dry(x, y), f = fl(x, y), t = c + (d - 0.5) * 0.24 + (f - 0.5) * 0.06 + clamp(1 - h / 170, 0, 1) * 0.16, r = abs(level(x + 40, y, 48, 9) - 0.5) + abs(d - 0.5) * 0.05;
      if (r < 0.026 && c > 0.42) return f > 0.3 ? 4 : 3; if (r < 0.055 && c > 0.4) return d > 0.5 ? 2 : 0;
      return t > 0.84 ? 3 : t > 0.68 ? 2 : t > 0.53 ? 1 : 0;
    });
  }
  // the light round the black sun: a torn ring of bone, tongues, and what it lays along the edge of the plain. 460 x 330, the middle of the sun at (230, 250)
  function fire(v) {
    return sheet(460, 330, function (X, Y) {
      var x = X - 230, y = Y - 250, r = M.sqrt(x * x + y * y), a = M.atan2(y, x) / (2 * M.PI) + 0.5, d = dry(X, Y), f = fl(X + v * 37, Y + v * 11), n, m = lat(a * 9, 0.5, 9, 99, 22), L, q, z = a * 58 + (r - 62) * 0.014; n = abs(lat(z, v * 0.5, 58, 99, 21) - 0.5) * 2;
      if (r < RS - 3) return -1; r += (f - 0.5) * 7; n = lat(M.floor(z) + 0.5, v * 0.5, 58, 99, 21) * (1 - 1.7 * abs(z - M.floor(z) - 0.5)); L = 70 + n * n * 90 + m * 14;
      if (r < RS + 5 + n * 8) return 6; if (r < L) return d > 0.93 ? 3 : d < 0.62 ? 5 : 6; if (r < L + 7) return d > 0.35 ? 4 : 3;
      if (n > 0.5 && r < L + 120 * (n - 0.4)) return d > 0.5 ? 4 : 3;
      q = slant(X, Y, 12, 23) * 0.62 + d * 0.38 - (r - 74) / 190;                  // it falls in slanted strokes, and it lies low over the plain
      q += clamp(1 - (44 - y) / 70, 0, 1) * clamp(1.25 - abs(x) / 220, 0, 1) * 0.46;
      return q > 0.72 ? 5 : q > 0.58 ? 4 : q > 0.47 ? 3 : q > 0.38 ? 2 : -1;
    });
  }
  function ember() { return sheet(130, 130, function (X, Y) { var x = X - 65, y = Y - 65, r = M.sqrt(x * x + y * y) + (fl(X, Y) - 0.5) * 3; return r > RS ? -1 : r > RS - 1 ? 1 : slant(X, Y, 8, 31) > 0.7 && dry(X, Y) > 0.6 ? 1 : 0; }); }
  // the plain: everything that lies on it, once round after 384. Pale: the light is on it. What keeps it black is laid over it (gloom)
  function plain() {
    return sheet(384, 210, function (x, y) {
      var z = 2 + y * 0.055, s = level(x, y * 6 / z, 2, 41), c = level(x, y * 3 / z, 6, 42), d = dry(x, y), f = fl(x, y), t = s * 0.55 + c * 0.45;
      if (y < 2) return f > 0.35 ? 0 : 4; if (t < 0.26) return f > 0.2 ? 0 : 2; if (t < 0.33) return d > 0.4 ? 2 : 3; if (t < 0.43) return d > 0.5 ? 3 : 4; return t > 0.64 ? 6 : d > 0.9 ? 4 : 5;
    }, function (g) {
      var i, x, y, w; for (i = 0; i < 46; i++) { x = 6 + noise(i + 3) * 360; y = 5 + M.pow(noise(i + 70), 1.6) * 150; w = 2 + y * 0.06 + noise(i + 9) * 3; box(g, INK, x, y, w, 1 + w * 0.35); box(g, S2, x + w * 0.4, y + 1 + w * 0.35, w * 1.4, 1); box(g, WHITE, x, y - 1, w * 0.6, 1); }
    });
  }
  // the dark that lies over the plain and leaves the road free: 560 wide, its middle at 280. Two pairs of ruts run along it to the sun
  function gloom() {
    return sheet(560, 210, function (X, y) {
      var x = X - 280, h = 16 + y * 4.4 - M.max(0, y - 22) * 3.7, f = fl(X, y), d = dry(X, y), s = level(X * 0.68, y, 3, 45), e, a = abs(x), k = y < 22 ? y / 22 : 1 + (y - 22) * 0.02; h += (s - 0.5) * (8 + y * 0.9) + (f - 0.5) * 5;
      if (abs(a - 20 * k) < 0.6 + k * 1.1 + (s - 0.5) * 2 || abs(a - 47 * k) < 0.4 + k * 1.3 + (s - 0.5) * 2) if (f > 0.22 && y > 1) return y < 34 || d > 0.3 ? (f > 0.75 ? 2 : 0) : -1;
      e = (a - h) / (8 + y * 0.5); e = M.max(e, (y - 62 + (big(X * 0.68, y, 32, 46) - 0.5) * 50 + (s - 0.5) * 26 + abs(x) * 0.1) / 30);           // the light does not reach far
      if (e < 0) return -1; if (e < 0.5) return s > 0.66 ? 3 : s > 0.4 ? -1 : 0; if (e < 1.1) return s > 0.72 ? 3 : s > 0.6 ? 2 : 0; return s > 0.84 ? (d > 0.5 ? 2 : 1) : s < 0.2 ? 1 : 0;
    });
  }
  // --- what stands by the road. Half of it you know
  function wheel(g, x, y, h, r, lean) {                                         // a cart wheel on a pole, and what they left on it
    var i, a, X = x + lean * h, Y = y - h; bar(g, INK, x, y, X, Y, 3); bar(g, GREY, x + 2, y - 4, X + 2, Y + r, 1);
    for (i = 0; i < 40; i++) { a = i / 40 * 6.283; if (i > 27 && i < 31) continue; box(g, INK, X + M.cos(a) * r - 1, Y + M.sin(a) * r * 0.42 - 1, 3, 3); } for (i = 0; i < 7; i++) { a = i / 7 * 6.283 + 0.3; bar(g, INK, X, Y, X + M.cos(a) * r, Y + M.sin(a) * r * 0.42, 1); }
    poly(g, INK, [X - r * 0.8, Y - 1, X - r * 0.3, Y - 7, X + r * 0.3, Y - 5, X + r * 0.9, Y, X, Y + 3]); bar(g, INK, X - r * 0.6, Y, X - r * 0.75, Y + 15, 2); bar(g, INK, X + r * 0.55, Y, X + r * 0.62, Y + 10, 1); bar(g, INK, X - r * 0.1, Y - 5, X + 2, Y - 13, 1);
    for (i = 0; i < 5; i++) box(g, B3, X - r * 0.7 + i * r * 0.32, Y - 2 - i % 2 * 4, 2, 1);
  }
  function tree(g, x, y, h, d, n) {                                             // bent away from the sun, all of it
    function limb(x, y, a, l, t, s) { var X = x + M.cos(a) * l, Y = y - M.sin(a) * l, i, k; bar(g, INK, x, y, X, Y, M.max(1, M.round(t))); if (t < 0.8 || l < 4) return; k = t > 3 ? 3 : 2; for (i = 0; i < k; i++) limb(mix(x, X, 0.55 + i * 0.2), mix(y, Y, 0.55 + i * 0.2), a + (noise(s + i * 3) - 0.5) * 1.5 + d * 0.28, l * (0.55 + noise(s + i) * 0.3), t * 0.55, s * 2 + i + 1); }
    limb(x, y + 1, 1.57 - d * 0.1, h * 0.42, 6, n); limb(x, y - h * 0.38, 1.57 + d * 0.5, h * 0.4, 5, n + 5); bar(g, GREY, x + 3, y - 2, x + 3 - d * 2, y - h * 0.3, 1); poly(g, INK, [x - 8, y + 2, x - 2, y - 7, x + 3, y - 7, x + 9, y + 2]);
  }
  function gone(g, x, y, h, c, i) {                                             // one of those who went before: bent, on his way, and he has them in his back
    var w = h * 0.3, b = noise(i + 5) * 0.2, k; poly(g, c, [x - w * 0.8, y + 1, x - w * 0.55, y - h * 0.6, x - w * 0.1, y - h * 0.84, x + w * 0.6, y - h * 0.8, x + w * 0.7, y - h * 0.5, x + w * 0.6, y + 1]); K.disc(g, c, x + w * (0.8 + b), y - h * 0.82, h * 0.115 + 0.6);
    for (k = 0; k < 2 + i % 3; k++) K.sword(g, x + w * 0.2 - k * 1.5, y - h * 0.62 + k * 2, h * (0.5 + noise(i + k) * 0.25), -0.5 - k * 0.35, 1, c, c, null);
  }
  function wayside() {                                                         // 660 long, three corners of 220 that a chase can end in; stands on y = 96
    return sheet(660, 104, function () { return -1; }, function (g) {
      var i, x, w, y = 96; for (i = 0; i < 26; i++) { x = 14 + i * 25 + noise(i + 60) * 12; if (noise(i + 77) > 0.3) { w = 19 + noise(i + 2) * 8; gone(g, x + 1, y, w, GREY, i); gone(g, x, y, w, i % 4 ? S1 : INK, i); } }
      wheel(g, 160, y, 66, 13, 0.05); wheel(g, 205, y, 34, 8, -0.08); tree(g, 26, y, 78, -1, 3); bar(g, INK, 62, y, 60, y - 26, 2); bar(g, INK, 78, y, 80, y - 21, 2); bar(g, INK, 60, y - 20, 80, y - 15, 1);
      wheel(g, 246, y, 76, 15, -0.06); wheel(g, 276, y, 50, 10, 0.1); wheel(g, 392, y, 40, 9, 0.06); tree(g, 420, y, 60, 1, 8);
      tree(g, 474, y, 90, -1, 14); tree(g, 624, y, 70, -1, 21); bar(g, INK, 606, y, 606, y - 58, 3); bar(g, INK, 596, y - 50, 628, y - 53, 2); bar(g, INK, 624, y - 52, 624, y - 38, 1); poly(g, INK, [621, y - 38, 628, y - 38, 629, y - 20, 626, y - 14, 622, y - 18]);      // and one with a rope
    });
  }
  // long dry grass, black with a lit edge; four drawings of it, each bent further by the wind that comes from him
  function stalks(v, n, h, base) { return sheet(384, h + 6, function () { return -1; }, function (g) { var i, x, l, b, k; for (i = 0; i < n; i++) { x = noise(i + 40 + n) * 370 + 6; if (noise(M.floor(x / 26) + n) < 0.4) continue; l = h * (0.35 + noise(i + 90) * 0.65); b = (2 + v * 1.6) * (0.5 + noise(i + 7) * 0.7) * l / 13; for (k = 0; k < l; k++) box(g, i % 4 === 0 && k > l * 0.45 ? base : INK, x - b * k * k / l / l, h + 5 - k, k < l * 0.3 ? 2 : 1, 1); } }); }
  function ash(g, v, n, c) { var i, x, y, s; for (i = 0; i < n; i++) { s = 9 + noise(i + 5) * 26; x = md(noise(i) * 230 - v.now * s - v.cx * (0.5 + noise(i + 3) * 0.7), 220) - 20; y = v.fy + 26 - md(noise(i + 21) * 250 - v.now * s * 0.7 + M.sin(v.now + i) * 5, 250); box(g, i % 3 ? c : INK, x, y, 1 + i % 3, 1 + (i & 1)); } }

  function tear() {
    return once('rip', function () {
      return sheet(150, 240, function (X, Y) { var a = abs(X - 75 + (big(X, Y, 16, 51) - 0.5) * 16), w = 58 * M.exp(-Y / 105) - Y * 0.035 + (fl(X, Y) - 0.5) * 7 + (level(X, Y, 6, 52) - 0.5) * 20 * (1 - Y / 260), d = dry(X, Y); if (a > w + 3) return -1; if (a > w - 1) return 7; if (a > w - 5) return 8; return d > 0.9 ? 4 : d < 0.12 ? 5 : 6; },
        function (g) { for (var i = 0; i < 26; i++) box(g, i % 5 ? GREY : INK, 40 + noise(i + 100) * 70, noise(i + 200) * 120, 1 + i % 2, 1); }); });
  }
  function rip(g, x, y, bot, light) {                                           // UP: the sky was torn open where you went through it. Behind the dark it is white, and nothing is there
    var cv = tear();
    put(g, cv, x - 75, bot - 246); if (bot - 246 > 0) box(g, WHITE, x - 50, 0, 100, bot - 246); bar(g, RED, x + 1, bot - 40, x + 4, bot, 1); for (var i = 0; i < 9; i++) poly(g, i % 3 ? INK : RED, [x - 44 + noise(i) * 90, y + 44 + noise(i + 4) * 50, x - 40 + noise(i) * 90, y + 40 + noise(i + 4) * 50, x - 36 + noise(i) * 90, y + 49 + noise(i + 4) * 50]);
  }
  function mirage() {                                                          // SKYLINE: there was a city there. Nobody had seen it until he threw you through; the highest house stands open like wood
    return sheet(300, 130, function (X, Y) {
      var i = M.floor(X / 17), h = 14 + noise(i + 4) * (i % 4 ? 28 : 62), y = 130 - Y, d = dry(X, Y), f = fl(X, Y), e = md(X, 17), s = abs(X - 96), q = 1 - y / 116, gap = 1.5 + (1 - q) * (1 - q) * 22;
      if (y < 118 && s > gap && s < gap + 12 * (0.6 + 0.4 * q) + f * 2) return s < gap + 2 ? 6 : f > 0.9 ? 5 : 0; if (y < 118 && s <= gap) return d > 0.8 ? 4 : 6;
      if (y < h - e * 0.3 * (i & 1) + f * 3 && e > 1) return md(Y, 7) < 2 && md(X, 5) < 2 && noise(i * 9 + Y) > 0.55 ? 5 : d > 0.75 ? 2 : i & 1 ? 1 : 0;
      return y < 40 + big(X, Y, 16, 55) * 80 && d + f * 0.2 > 0.2 + y / 150 ? (d > 0.62 ? 5 : 4) : -1;
    });
  }
  function road(g, v) {
    var V = v.st.r, i, x, y, a, b, c, r = RS, hz = v.fy - HOR, d = V.x > v.st.p.x ? 1 : -1, sx, sy = v.fy - 60, X0, gl = once('gloom', gloom), k;
    lagX += (V.x + d * 6 - lagX) * M.min(1, v.dt * 5); if (abs(lagC - v.cx) > 200) lagC = v.cx; lagC += (v.cx - lagC) * M.min(1, v.dt * 1.2); sx = lagX - v.cx; X0 = 90 + clamp(lagC - v.cx, -60, 60);
    warm(v, 'road', function () { var l = [], i; function j(i) { l.push(function () { once('far' + i, function () { return stalks(i, 90, 11, B3); }); }, function () { once('near' + i, function () { return stalks(i, 150, 30, S2); }); }); } function f(i) { l.push(function () { once('fire' + i, function () { return fire(i); }); }); } for (i = 0; i < 3; i++) f(i); for (i = 0; i < 4; i++) j(i); l.push(tear, function () { once('mirage', mirage); }); return l.concat(houses()); });
    if (hz > 340) box(g, INK, 0, 0, 180, hz - 339); tile(g, once('heaven', heaven), -v.now * 2.2 - v.cx * 0.05, hz - 340);
    if (bears(0)) rip(g, 40 - v.cx * 0.1, v.fy - 128, hz);
    a = broke(1); b = broke(2); x = M.floor(v.now * 5) % 3; put(g, once('fire' + x, function () { return fire(x); }), sx - 230, sy - 250);
    function whole(X, Y) { put(g, once('ember', ember), X - 65, Y - 65); }
    if (b > 0) { K.disc(g, WHITE, sx, sy, r + 3, 3); K.halves(g, sx, sy - 32, r, 0.22, 9 * b, 26 * b, function (X, Y) { whole(X, Y + 32); }); } else whole(sx, sy);      // the second sword: the two halves of it slide apart, and there is light between
    if (bears(3)) put(g, once('mirage', mirage), -30 - v.cx * 0.25, hz - 130);
    if (a > 0 && b <= 0) { c = M.min(1, a * 1.6); bar(g, WHITE, sx - 68, sy - 47, mix(sx - 68, sx + 68, c), mix(sy - 47, sy - 17, c), 4); bar(g, RED, sx - 66, sy - 44, mix(sx - 66, sx + 66, a), mix(sy - 44, sy - 15, a), 1); }      // the first: cut through
    if (b > 0) for (i = 0; i < 9; i++) box(g, i & 1 ? INK : RED, sx + 48 + i * 5 * b, sy - 34 + (i * 37) % 30 + b * 8, 3 + i % 3 * 2, 2 + i % 2);
    b = broke(3); if (b > 0) for (i = 0; i < 3; i++) { x = sx + [-46, -14, 30][i]; y = sy + [-38, -31, -20][i]; bar(g, WHITE, x, y, x + [9, -7, 10][i] * b, y + [22, 26, 20][i] * b, 2); bar(g, WHITE, x + [9, -7, 10][i] * b, y + [22, 26, 20][i] * b, x + [2, 5, 3][i] * b, y + [60, 74, 66][i] * b, 1); }      // then it runs out
    // the plain; the road on it bends to wherever the sun is
    box(g, INK, 0, hz, 180, v.bot + HOR); tile(g, once('plain', plain), -v.cx, hz); k = (X0 - sx) / HOR;
    g.save(); g.transform(1, 0, k, 1, sx - 280 - k * hz, 0); g.drawImage(gl, 0, 0, 560, HOR, 0, hz, 560, HOR); g.restore(); g.drawImage(gl, 0, HOR, 560, 188, M.round(X0) - 280, v.fy, 560, 188); if (X0 > 266) box(g, INK, 0, hz, X0 - 280, 300);
    tile(g, once('wayside', wayside), -PL.part * 220 - v.cx * 0.5, hz - 94);
    i = M.floor(2 + M.sin(v.now * 2.6) * 1.2 + M.sin(v.now * 1.1) * 0.79); i = clamp(i, 0, 3); tile(g, once('far' + i, function () { return stalks(i, 90, 11, B3); }), -v.cx * 0.8 - 60, hz - 12);
    if (bears(0)) for (i = 0; i < 42; i++) { x = 40 + i * 4 - v.cx; if (x > 194) break; y = i * 0.17; box(g, WHITE, x, v.fy + 9 + y - noise(i) * 3, 4, 3); box(g, INK, x, v.fy + 12 + y - noise(i + 5) * 2, 4, 2 + i * 0.22 + noise(i + 7) * 3); if (i % 6 === 3) box(g, INK, x + noise(i) * 9, v.fy + 7 + y - noise(i + 2) * 4, 3, 3); }      // the furrow you came home in
    if (bears(1)) { x = 90 - v.cx; for (i = 0; i < 9; i++) bar(g, INK, x, v.fy + 30, x + M.cos(i * 0.7) * 82, v.fy + 30 + M.sin(i * 0.7) * 21, 2); for (i = -14; i < 14; i++) { y = 14.5 * M.sqrt(1 - i * i / 197); box(g, WHITE, x + i * 4, v.fy + 29 - y - noise(i + 20) * 4, 4, y * 2 + 3 + noise(i + 40) * 4); } for (i = -13; i < 13; i++) { y = 13 * M.sqrt(1 - i * i / 170); box(g, RED, x + i * 4, v.fy + 30 - y - 1, 4, y * 2 + 2); } for (i = -12; i < 12; i++) { y = 12 * M.sqrt(1 - i * i / 145); box(g, INK, x + i * 4, v.fy + 30 - y, 4, y * 2); } }
    if (v.harm) for (i = 0; i < 12; i++) box(g, INK, 40 + i * 9 - v.cx + noise(i + 8) * 5, v.fy + 14 + (noise(i + 2) * 7 | 0), 8, 1 + (i % 4 === 0 ? 1 : 0));
    K.grooves(g, v, INK, GREY); K.planted(g, v, v.out, WHITE, INK, INK);
    K.shadow(g, v, V, INK, d * 1.5, 0.75); K.shadow(g, v, v.st.p, S2, d * 1.2, 0.4); ash(g, v, 30, PAPER);
    // a stroke of steel is ink in the light round the sun, white in the dark over it and before the sun itself
    K.ink(function (yy, s) { var w; if (yy > -20) { s[0] = s[1] = 0; return; } if (yy < -150) { K.all(yy, s); return; } w = r * r - (yy + 60) * (yy + 60); w = w > 0 ? M.sqrt(w) : 0; s[0] = lagX - w; s[1] = lagX + w; });
    K.outline(g, v, V, WHITE, 4); K.outline(g, v, v.st.p, WHITE, 4);
    i = clamp(M.floor(2 + M.sin(v.now * 2.1 + 1) * 1.9), 0, 3); tile(g, once('near' + i, function () { return stalks(i, 150, 30, S2); }), -v.cx * 1.35 - 90, v.fy + 20);
  }

  // ================================================================ 2 THE CITY
  // The same corners as before, with the same houses falling. [parallax, x, seed, wide, high, depth]: depth 0 is mist, 1 stands in it, 2 is near and black
  var TOWN = [
    [[0.14, -34, 11, 30, 170, 0], [0.14, 4, 12, 20, 116, 0], [0.14, 34, 13, 30, 150, 0], [0.14, 64, 14, 18, 92, 0], [0.14, 125, 15, 24, 134, 0], [0.14, 150, 16, 30, 176, 0], [0.14, 190, 18, 30, 140, 0], [0.34, -44, 21, 42, 250, 1], [0.34, 8, 25, 20, 132, 1], [0.34, 146, 22, 38, 214, 1], [0.34, 196, 24, 44, 270, 1], [0.7, -96, 31, 64, 330, 2], [0.7, -190, 33, 60, 280, 2], [0.7, 206, 32, 60, 330, 2]],
    [[0.14, -24, 41, 26, 130, 0], [0.14, 10, 42, 30, 190, 0], [0.14, 48, 43, 18, 104, 0], [0.14, 62, 44, 24, 146, 0], [0.14, 127, 45, 22, 196, 0], [0.14, 156, 46, 32, 120, 0], [0.14, 196, 47, 30, 170, 0], [0.34, -8, 51, 32, 176, 1], [0.34, -62, 52, 46, 270, 1], [0.34, 162, 53, 40, 250, 1], [0.34, 214, 54, 40, 190, 1], [0.7, -112, 61, 66, 330, 2], [0.7, 212, 62, 50, 290, 2], [0.7, 280, 63, 50, 330, 2]],
    [[0.14, -30, 71, 34, 196, 0], [0.14, 10, 72, 24, 146, 0], [0.14, 40, 73, 26, 104, 0], [0.14, 124, 74, 18, 126, 0], [0.14, 140, 75, 34, 180, 0], [0.14, 176, 76, 30, 138, 0], [0.34, -40, 81, 38, 180, 1], [0.34, 150, 82, 34, 280, 1], [0.34, 200, 83, 44, 220, 1], [0.34, -90, 84, 40, 280, 1], [0.7, -100, 91, 58, 330, 2], [0.7, 222, 92, 56, 330, 2]]];
  var MARK = [[0.24, 52, 7, 32, 236], [0.24, 58, 8, 32, 226], [0.24, 62, 9, 36, 250]], HEAD = 36;      // the one that stands in the middle, until he goes through it
  // One tower, its feet at the lower edge, six columns of air on both sides. The light comes from the right and from above
  function tower(n, w, h, z) {
    return once('t' + n, function () {
      var kind = M.floor(noise(n + 5) * 5), sx = 5 + M.floor(noise(n + 1) * 3), sy = 9 + M.floor(noise(n + 2) * 4), bite = noise(n + 8) > 0.45 ? h * (0.15 + noise(n + 9) * 0.4) : -99, bs = noise(n + 6) > 0.5, base = [3, 1, 0][z], up = [4, 1, 1][z], low = [2, 0, 0][z], edge = [5, 4, 2][z], win = [5, 5, 4][z];
      return sheet(w + 12, h + HEAD, function (X, Y) {
        var x = X - 6, y = Y - HEAD, f = fl(X + n * 13, Y + n * 7), d = dry(X + n * 29, Y + n * 3), l = (f - 0.5) * 2.4, r = w + (fl(X + n, Y + 40) - 0.5) * 2.4, t = 0, i, k, u, c;
        if (kind === 0) t = -18 + abs(M.floor((x - w / 2) / 4)) * 6; else if (kind === 2) t = -(x / w) * w * 0.5; else if (kind === 3) t = (big(X * 3 + n * 11, 7, 8, 61) - 0.3) * 30; else if (kind === 4) t = md(x, 6) < 4 ? -5 : 0;
        if (y < t + f * 2) return -1; u = abs(y - bite); if (u < 17) { u = (17 - u) * (0.35 + 0.5 * big(X, Y, 8, n)); if (bs) r -= u; else l += u; } if (x < l || x > r) return -1;
        if (x > r - 1.6 - (d > 0.7 ? 2 : 0)) return f > 0.25 ? edge : base; if (x < l + 1.5) return low;
        i = M.floor(x / sx); k = M.floor((y + 40) / sy); c = noise(n * 3 + i * 17 + k * 5); if (md(x, sx) >= 2 && md(x, sx) < 4 + (sx > 6 ? 1 : 0) && md(y + 40, sy) > 2 && md(y + 40, sy) < 7 && y > t + 5 && i && x < w - 4 && c > 0.42) return c > 0.955 ? (f > 0.2 ? win : low) : c > 0.7 ? low : z === 2 ? 1 : low;
        if (md(y + 40, sy * 5) < 1 && f > 0.3) return z === 0 ? 4 : low; k = slant(X, Y + n * 9, 12, n) * 0.6 + d * 0.4; if (x > w * 0.62) k += 0.08; return k > 0.68 ? up : k < 0.36 ? low : base;
      }, function (g) {
        var c = [GREY, S1, INK][z], X = 6, Y = HEAD, i; if (kind === 0) box(g, c, X + w / 2 - 1, 0, 2, 20); if (kind === 1) { box(g, c, X + w * 0.15, Y - 14, w * 0.45, 10); for (i = 0; i < 3; i++) box(g, c, X + w * (0.17 + i * 0.18), Y - 5, 1, 7); for (i = 0; i < 4; i++) box(g, c, X + w * 0.15 + i, Y - 15 - i, w * 0.45 - i * 2, 1); box(g, [PAPER, B3, S2][z], X + w * 0.6 - 2, Y - 12, 1, 7); }
        if (kind > 1) { i = X + w * (kind === 4 ? 0.3 : 0.7); bar(g, c, i, Y + 4, i + (kind === 3 ? 4 : 0), 5, 1); bar(g, c, i - 6, 11, i + 6, 10, 1); bar(g, c, i - 4, 16, i + 4, 16, 1); }
        if (z) for (i = 0; i < 9; i++) box(g, [0, S2, S1][z], X + 3, Y + h * 0.4 + i * 5, 4, 1);
      });
    });
  }
  function stand(g, q, x, y) { var cv = tower(q[2], q[3], q[4], q[5]); if (x + cv.width < -14 || x > 200) return; put(g, cv, x - 6, y - cv.height); }
  // the same tower cut through at height at (0..1 from the top): u = 0 whole, 1 fallen to the side d; the cut is white
  function felled(g, q, x, y, at, u, d) {
    var cv = tower(q[2], q[3], q[4], q[5]), w = cv.width, h = q[4], cy = HEAD + h * at, s = q[3] * 0.35 * d, X = M.round(x - 6), Y = M.round(y - cv.height); if (u <= 0) { g.drawImage(cv, X, Y); return; }
    g.save(); g.beginPath(); g.moveTo(X, Y + cy - s); g.lineTo(X + w, Y + cy + s); g.lineTo(X + w, Y + cv.height); g.lineTo(X, Y + cv.height); g.closePath(); g.clip(); g.drawImage(cv, X, Y); bar(g, WHITE, X, Y + cy - s + 1, X + w, Y + cy + s + 1, 3); g.restore();
    g.save(); g.translate(X + (d > 0 ? w : 0), Y + cy + s * d + u * u * h * 0.25); g.rotate(u * u * 1.25 * d); g.translate(-(d > 0 ? w : 0), -(cy + s * d)); g.translate(d * u * 8, 0); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, cy + s - 1); g.lineTo(0, cy - s - 1); g.closePath(); g.clip(); g.drawImage(cv, 0, 0); g.restore();
  }
  function air() {                                                             // what stands between the houses: light, and high over it soot
    return sheet(384, 360, function (x, y) { var h = 360 - y, d = dry(x, y), s = slant(x, y, 24, 71) * 0.55 + slant(x, y, 8, 72) * 0.2 + d * 0.25, t = 1.2 - h / 420 + (s - 0.5) * 1.1 + (big(x, y, 48, 73) - 0.5) * 0.45; return t > 0.92 ? 6 : t > 0.6 ? 5 : t > 0.46 ? 4 : t > 0.34 ? 3 : t > 0.2 ? 2 : t > 0.06 ? 1 : 0; });
  }
  function haze() {                                                            // it lies on the feet of the houses, so that the two in front of it are seen
    return sheet(384, 110, function (x, y) { var d = dry(x, y), s = slant(x, y, 12, 75) * 0.6 + d * 0.4, t = s + y / 120 - 1.02; return t < 0 ? -1 : t < 0.05 ? 4 : s > 0.8 ? 6 : s < 0.24 ? 4 : 5; });
  }
  function smoke(v) { return sheet(64, 256, function (x, Y) { var y = Y + v * 128, w = 7 + (256 - Y) * 0.075, c = 32 + (lat(Y / 32, 0.5, 8, 9, 81) - 0.5) * 26 + (256 - Y) * 0.03, a = abs(x - c) / w + (lat(Y / 16, x / 9, 16, 99, 82 + v) - 0.5) * 1.1 + (fl(x, y) - 0.5) * 0.3; return a > 0.85 ? -1 : a > 0.6 ? 2 : dry(x, y) > 0.7 ? 2 : dry(x, y) < 0.3 ? 0 : 1; }); }
  // the house under them, seen down its front: windows that get smaller and smaller; where it ends, the street. Once round after 384, the middle of the house at 90
  function deep() {
    return sheet(384, 230, function (X, y) {
      var x = X - 90; if (x > 192) x -= 384; var a = abs(x), w = 112 - M.max(0, y - 16) * 0.62, f = fl(X, y), d = dry(X, y), n, k, c, col, u, s; w += (f - 0.5) * 2;
      if (y < 1) return f > 0.12 ? 6 : 3; if (y < 3) return f > 0.7 ? 3 : 0; if (y < 5) return f > 0.45 ? 2 : 1; if (y < 13) return y === 12 ? 0 : d > 0.86 ? 2 : f < 0.1 ? 3 : 0; if (y < 16) return 0;
      if (a < w) {
        if (a > w - 2) return f > 0.4 ? 4 : 2; n = -M.log(1 - (y - 14) / 250) * 14; k = M.floor(n); n -= k; u = x / w * 12.5 + 40.5; col = M.floor(u); u -= col; c = noise(col * 7 + k * 31);
        if (u > 0.26 && u < 0.72 && n > 0.24 && n < 0.8 && c > 0.3) return c > 0.965 ? (u > 0.46 && u < 0.52 ? 0 : 5) : c > 0.75 ? 2 : u > 0.6 || n < 0.3 ? 2 : 1; if (n > 0.93 && f > 0.35) return 1; return d > 0.93 ? 1 : 0;
      }
      s = (a - w) / (192 - w); n = md(M.floor(y / (10 - y * 0.03)), 2); if (y > 176 + (big(X, y, 8, 91) - 0.5) * 30) return d > 0.4 ? 5 : 4;      // far down there is light in the street
      c = big(X * 2, 9, 16, 92) * 90 + 60; if (y > c) return y < c + 2 ? 4 : d > 0.7 ? 2 : n && md(X, 5) < 2 ? 3 : 1; return slant(X, y, 12, 93) * 0.6 + d * 0.4 > 0.56 + (y < 40 ? 0.1 : 0) - s * 0.05 ? (d > 0.6 ? 4 : 3) : d > 0.4 ? 2 : 1;
    });
  }
  function lane() { return sheet(300, 46, function (X, Y) { var h = abs(Y - 22), w = 11 + (level(X, 3, 9, 95) - 0.5) * 10 + (noise(M.floor(X / 17)) - 0.5) * 9, d = dry(X, Y); return h < w ? (Y === 24 ? 7 : d > 0.86 ? 4 : 6) : h < w + 3 && fl(X, Y) > 0.3 ? 0 : -1; }, function (g) { for (var i = 0; i < 18; i++) box(g, i % 3 ? INK : GREY, i * 17 + noise(i) * 9, 6 + noise(i + 5) * 34, 3 + i % 4, 3 + i % 3); }); }
  function halved() { return sheet(110, 200, function (X, Y) { var y = 200 - Y, k = y / 200, s = abs(X - 55), gap = 1.5 + k * k * 24, f = fl(X, Y), d = dry(X, Y); if (s < gap || s > gap + 17 - k * 3 + f * 2) return -1; if (s < gap + 2.5) return 6; return md(Y, 11) > 6 && md(X, 6) < 2 && f > 0.4 ? 3 : d > 0.7 ? 2 : d < 0.3 ? 0 : 1; }); }
  function houses() {      // the road paints them already, while you think
    var l = [function () { once('air', air); }, function () { once('haze', haze); }, function () { once('deep', deep); }, function () { once('smoke0', function () { return smoke(0); }); }, function () { once('smoke1', function () { return smoke(1); }); }, function () { once('lane', lane); }, function () { once('split', halved); }]; function j(q) { l.push(function () { tower(q[2], q[3], q[4], q[5]); }); } TOWN.forEach(function (t, i) { j([0, 0, MARK[i][2], MARK[i][3], MARK[i][4], 1]); t.forEach(j); }); return l;
  }
  function city(g, v) {
    var p = PL.part % 3, l = TOWN[p], m = MARK[p], i, q, c = v.cx, y0 = v.fy + 20, x, y, u = broke(1), w = broke(2), done = false, a = v.fy, k, t;
    warm(v, 'city', houses);
    if (a > 360) box(g, INK, 0, 0, 180, a - 359); tile(g, once('air', air), -c * 0.05 - p * 120, a - 360);
    x = 104 - c * 0.08; y = a - 58; K.disc(g, WHITE, x, y, 23, 4); K.disc(g, RED, x, y, 17, 5); for (i = 0; i < 4; i++) box(g, i & 1 ? DARK : PAPER, x - 17 + noise(i) * 14, y - 9 + i * 6, 8 + noise(i + 3) * 12, 1);
    for (i = 0; i < l.length; i++) {
      q = l[i]; if (!done && q[0] > m[0]) { done = true; x = m[1] - c * m[0]; felled(g, [0, 0, m[2], m[3], m[4], 1], x, y0, 0.3, u, 1); if (u > 0 && u < 1) for (k = 0; k < 12; k++) box(g, k & 1 ? INK : S2, x + noise(k) * 50, y0 - m[4] * 0.66 + u * u * 120 * noise(k + 4), 4, 3); }
      if (q[0] === 0.7 && !t) { t = 1; for (k = 0; k < 2; k++) { x = [24, 168][k] + p * 13 - c * 0.3; y = md(v.now * (15 + k * 6), 256); g.save(); g.beginPath(); g.rect(-14, a - 330, 208, 330 - [96, 70][k]); g.clip(); q = once('smoke' + k, function () { return smoke(k); }); if (y > 0) put(g, q, x - 32, a - 70 - y); put(g, q, x - 32, a - 326 - y); g.restore(); } q = l[i]; tile(g, once('haze', haze), -c * 0.4 - v.now * 3, a - 100); }
      x = q[1] - c * q[0]; if (w > 0 && q[0] === 0.34 && q[1] > 120 && q[1] < 190) felled(g, q, x, y0, 0.27, w, -1); else stand(g, q, x, y0);
    }
    if (bears(3)) {                                                          // SKYLINE: a lane through all of them, as wide as you are, and the last one in two halves
      put(g, once('lane', lane), -50 - c * 0.2, a - 112);
      put(g, once('split', halved), 90 - c * 0.24 - 55, y0 - 206);
    }
    x = p * 17; k = broke(3) > 0; U.wire(g, INK, -20 - c * 0.5, a - 120 - x % 30, 200 - c * 0.5, a - 150, 24); U.wire(g, INK, -20 - c * 0.5, a - 112 - x % 30, 200 - c * 0.5, a - 138, k ? 44 : 30); U.wire(g, INK, -60 - c * 0.8, a - 196, 250 - c * 0.8, a - 172 - x, 34); if (k) { bar(g, INK, 120 - c * 0.5, a - 98, 126 - c * 0.5, a - 40, 1); bar(g, WHITE, 125 - c * 0.5, a - 41, 128 - c * 0.5, a - 37, 2); }
    // what stands on this roof, behind them: low, so that nobody disappears in it
    x = -c; if (p === 0) { box(g, S1, x - 34, a - 26, 22, 26); box(g, B3, x - 13, a - 25, 1, 22); for (i = 0; i < 4; i++) box(g, INK, x - 30 + i * 5, a - 20, 2, 14); for (i = 0; i < 9; i++) { box(g, INK, x + 200 + i * 9, a - 22, 1, 22); } box(g, INK, x + 198, a - 23, 76, 2); tank(g, x + 176, a, 40); }
    if (p === 1) { for (i = 0; i < 6; i++) box(g, INK, x - 40 + i * 9, a - 30, 1, 30); box(g, INK, x - 42, a - 30, 50, 2); box(g, S1, x + 174, a - 34, 16, 34); box(g, INK, x + 172, a - 37, 20, 4); box(g, B3, x + 189, a - 32, 1, 28); tank(g, x - 70, a, 52); }
    if (p === 2) { bar(g, INK, x - 30, a, x - 10, a - 90, 2); bar(g, INK, x + 10, a, x - 10, a - 90, 2); for (i = 1; i < 6; i++) bar(g, INK, x - 30 + i * 3.4, a - i * 15, x + 10 - i * 3.4, a - i * 15 - 8, 1); tank(g, x + 196, a, 46); }
    if (v.bot > 230) box(g, INK, 0, a + 229, 180, v.bot - 229); tile(g, once('deep', deep), x, a);
    if (bears(1)) { x = 90 - c; for (i = 0; i < 26; i++) box(g, i % 3 ? INK : GREY, x - 34 + noise(i) * 14 + (i & 1 ? 46 : 0), a + 5 + i * 4, 8, 5); K.pit(g, x, a + 3, 23, DARK, INK, PAPER, PAPER); box(g, INK, x - 23, a + 1, 46, 3); for (i = 0; i < 9; i++) box(g, i % 3 ? GREY : PAPER, x - 34 + i * 8, a - 2 - noise(i) * 3, 5, 3 + noise(i) * 3); box(g, PAPER, x - 60, a + 8, 22, 12); R.Font.draw(g, 'B1', M.round(x - 49), M.round(a + 10), 1, { align: 'center' }); }
    if (bears(0)) { x = 40 - c; for (i = 0; i < 7; i++) box(g, i & 1 ? GREY : PAPER, x - 14 + i * 5, a - 1 - noise(i + 3) * 4, 4, 3); }
    if (v.harm) { for (i = 0; i < 3 + v.harm * 2; i++) { x = noise(i + 20 + p) * 190 - c; box(g, GREY, x, a + 1 + i % 3 * 4, 3 + i % 4 * 3, 2); box(g, PAPER, x, a - 1 - i % 2, 2 + i % 3, 1 + i % 2); } bar(g, PAPER, 112 - c, a, 100 - c, a + 14, 1); bar(g, PAPER, 100 - c, a + 14, 108 - c, a + 34, 1); }
    K.grooves(g, v, PAPER, GREY); K.planted(g, v, v.out, WHITE, GREY, INK); ash(g, v, 20, S2);
    K.ink(function (yy, s) { if (yy > 0 || yy < -150) K.all(yy, s); else K.none(yy, s); });
    g.save(); g.beginPath(); g.rect(-20, a - 400, 220, 402); g.clip(); K.outline(g, v, v.st.r, WHITE, 4); K.outline(g, v, v.st.p, WHITE, 4); g.restore();      // who breaks through the roof is black in it
  }
  function tank(g, x, a, h) { var i; for (i = 0; i < 3; i++) bar(g, INK, x + 2 + i * 10, a, x + 4 + i * 8, a - h * 0.5, 1); bar(g, INK, x + 2, a - 2, x + 20, a - h * 0.45, 1); box(g, S1, x, a - h, 24, h * 0.55); box(g, INK, x, a - h, 7, h * 0.55); box(g, B3, x + 22, a - h + 2, 1, h * 0.45); for (i = 0; i < 6; i++) box(g, INK, x + i * 2, a - h - i, 24 - i * 4, 1); for (i = 0; i < 3; i++) box(g, INK, x - 1, a - h + 4 + i * 7, 26, 1); }

  PL.show.road = road; PL.show.city = city;
})(globalThis.RIVAL = globalThis.RIVAL || {});
