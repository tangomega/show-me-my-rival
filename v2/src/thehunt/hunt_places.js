// SHOW ME MY RIVAL 2.0 - the five places of the Hunt, in ink, bone and one red. Told apart at one glance, each one worse than the last:
//   road   an empty pale plain and one black sun, always behind him, wherever he goes: his shadow lies in front of him and reaches for you
//   city   a roof between towers, windows, wires; a small red sun far down between the houses
//   hands  a ring of swords in the ground, and the sun has come down behind it, huge and red
//   dark   nothing: a thread of red where the sun was, his mask, his edges. What a blow strikes lights the place for a moment
//   turn   the road again, turned round: black sky, white sun, a field of swords without end, and now YOUR shadow reaches for him
// What is broken stays broken: PL.harm() counts the swords that are out (or in) and the beatings of this stage, and each place shows it.
//   R.HuntPlace.on(id)     which one stands there (M.place and every opening ask for it by themselves)      .part  which corner of it (a chase ends in another one)
//   R.HuntPlace.light(v)   the dark: a light of 0..1, fades by itself.   .groove(x0, x1)  a line his blade has drawn in the ground
//   R.HuntPlace.pen        brushes and houses, for the pictures of hunt_chase.js
// Painted through the first game's place 8 (R.Art.PLACE7[8]), only while the Hunt's own stage plays; the old beatings keep their own places.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, HM = R.HuntMoves, Q = R.Pal.R7, hex = R.Pal.hex, INK = Q.night[0], G1 = Q.stone[1], G2 = Q.stone[3], G3 = Q.stone[5], PAPER = Q.bone[4], WHITE = Q.bone[5], RED = Q.cloth[4], DARK = Q.cloth[2];
  var IDS = ['road', 'city', 'hands', 'dark', 'turn'];
  var PL = R.HuntPlace = { id: null, part: 0, lamp: 0, lx: 90, grooves: [], extra: 0 };

  // ---------------------------------------------------------------- brushes. A box over the whole width goes on beyond it, so that a shaken picture has no bare edge
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mix(a, b, u) { return a + (b - a) * u; }
  function noise(i) { var x = M.sin(i * 127.1 + 11.7) * 43758.5453; return x - M.floor(x); }
  function box(g, c, x, y, w, h) { if (w <= 0 || h <= 0) return; if (x === 0 && w === 180) { x = -14; w = 208; if (h > 30) h += 14; if (y === 0) { y = -14; h += 14; } } g.fillStyle = hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(h))); }
  // a disc with a rim that was cut by hand: every few rows a notch
  function disc(g, c, x, y, r, rough) { var i, w, n = M.ceil(r); g.fillStyle = hex[c]; x = M.round(x); y = M.round(y); for (i = -n; i < n; i++) { w = M.round(M.sqrt(M.max(0, r * r - (i + 0.5) * (i + 0.5)))); if (rough) w -= noise(M.floor(i / 3) + rough) > 0.72 ? 1 : 0; g.fillRect(x - w, y + i, w * 2, 1); } }
  function poly(g, c, q) { var i; g.fillStyle = hex[c]; g.beginPath(); g.moveTo(q[0], q[1]); for (i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); g.fill(); }
  function bar(g, c, x0, y0, x1, y1, t) { var n = M.min(500, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))) || 1, i; g.fillStyle = hex[c]; t = t || 1; for (i = 0; i <= n; i++) g.fillRect(M.round(x0 + (x1 - x0) * i / n - t / 2), M.round(y0 + (y1 - y0) * i / n - t / 2), t, t); }
  function sheet(w, h, fn) { var cv = document.createElement('canvas'), g; cv.width = w; cv.height = h; g = cv.getContext('2d'); g.imageSmoothingEnabled = false; fn(g); return cv; }
  // a sword on its point. x, y: where it stands; l its length, a how it leans (radians), t how thick
  function sword(g, x, y, l, a, t, steel, grip, line) {
    var s = M.sin(a), c = M.cos(a), k = l * 0.7, gx = x + s * k, gy = y - c * k, q = l * 0.1 + t;
    if (line !== undefined && line !== null) { bar(g, line, x, y, x + s * l, y - c * l, t + 2); bar(g, line, gx - c * q, gy - s * q, gx + c * q, gy + s * q, t + 2); }
    bar(g, steel, x, y, gx, gy, t); bar(g, grip, gx, gy, x + s * l, y - c * l, t); bar(g, grip, gx - c * q, gy - s * q, gx + c * q, gy + s * q, t);
  }

  // ---------------------------------------------------------------- houses. One is painted once and then only shown: house(seed, w, h, tone) -> a canvas, its feet at the lower edge, HEAD rows of air over it
  var HOUSE = {}, HEAD = 34, NIGHT = {};
  function house(n, w, h, tone) {
    var key = n + '.' + w + '.' + h + '.' + tone, kind = M.floor(noise(n + 5) * 5), pal = tone === 3 ? [G3, G2, PAPER] : tone === 2 ? [G2, G1, G3] : [INK, G1, PAPER];
    if (HOUSE[key]) return HOUSE[key];
    return (HOUSE[key] = sheet(w + 12, h + HEAD, function (g) {
      var x, y, i, k, X = 6, Y = HEAD, c = pal[0], sx = 4 + M.floor(noise(n + 1) * 3), sy = 6 + M.floor(noise(n + 2) * 4), ww = 1 + M.floor(noise(n + 3) * 2), wh = 2 + M.floor(noise(n + 4) * 3);
      for (y = 0; y < h; y += 3) { i = noise(n * 7 + y) > 0.86 ? 1 : 0; k = noise(n * 11 + y) > 0.86 ? 1 : 0; box(g, c, X + i, Y + y, w - i - k, 3); }
      if (kind === 0) { for (i = 0; i < 4; i++) box(g, c, X + i * w * 0.12, Y - 5 * (i + 1), w - i * w * 0.24, 6); box(g, c, X + w / 2 - 1, 0, 2, Y); }                               // steps, and a needle
      if (kind === 1) { box(g, c, X + w * 0.15, Y - 13, w * 0.4, 9); for (i = 0; i < 3; i++) box(g, c, X + w * (0.17 + i * 0.16), Y - 5, 1, 6); for (i = 0; i < 4; i++) box(g, c, X + w * 0.15 + i, Y - 14 - i, w * 0.4 - i * 2, 1); }      // a tank
      if (kind === 2) poly(g, c, [X, Y + 1, X + w, Y + 1, X + w, Y - w * 0.45]);                                                                                             // a slant
      if (kind === 3) { bar(g, c, X + w * 0.7, Y, X + w * 0.7, 4, 1); bar(g, c, X + w * 0.7 - 6, 9, X + w * 0.7 + 6, 9, 1); bar(g, c, X + w * 0.7 - 4, 14, X + w * 0.7 + 4, 14, 1); box(g, c, X + 2, Y - 6, 8, 7); }
      if (kind === 4) { box(g, c, X - 2, Y - 4, w + 4, 5); for (i = 0; i < w + 4; i += 5) box(g, c, X - 2 + i, Y - 7, 3, 4); }                                                    // teeth
      for (y = 6; y < h - 3; y += sy) for (x = 4; x < w - 4; x += sx) { k = noise(n * 3 + x * 17 + y * 5); if (k > 0.5) box(g, k > 0.93 ? pal[2] : pal[1], X + x, Y + y, ww, wh); }
      for (y = 2; y < h; y += 4) if (noise(n + y * 3) > 0.35) box(g, pal[1], X + w - 2 - M.floor(noise(y + n) * 3), Y + y, 2, 2);                                                 // the lit edge, scratched
      for (i = 0; i < 3; i++) { y = noise(n + i * 9) * h * 0.8; x = 3 + noise(n + i * 5) * (w - 9); for (k = 0; k < 9; k++) box(g, pal[1], X + x + (k >> 1), Y + y + k * 2, 1, 2); }      // cracks
    }));
  }
  function stand(g, n, w, h, tone, x, y, z) { var cv = house(n, w, h, tone); z = z || 1; g.drawImage(cv, M.round(x - 6 * z), M.round(y - cv.height * z), cv.width * z, cv.height * z); }
  // the same house cut through at height at (0..1 from the top): u = 0 whole, 1 fallen to the side d
  function felled(g, n, w, h, tone, x, y, at, u, d) {
    var cv = house(n, w, h, tone), cy = HEAD + h * at, s = w * 0.35 * d, a, X = M.round(x - 6), Y = M.round(y - cv.height); if (u <= 0) { g.drawImage(cv, X, Y); return; }
    g.save(); g.beginPath(); g.moveTo(X, Y + cy - s); g.lineTo(X + cv.width, Y + cy + s); g.lineTo(X + cv.width, Y + cv.height); g.lineTo(X, Y + cv.height); g.closePath(); g.clip(); g.drawImage(cv, X, Y); g.restore();
    a = u * u * 1.25 * d; g.save(); g.translate(X + (d > 0 ? cv.width : 0), Y + cy + s * d + u * u * h * 0.25); g.rotate(a); g.translate(-(d > 0 ? cv.width : 0), -(cy + s * d)); g.translate(d * u * 8, 0);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(cv.width, 0); g.lineTo(cv.width, cy + s - 1); g.lineTo(0, cy - s - 1); g.closePath(); g.clip(); g.drawImage(cv, 0, 0); g.restore();
  }

  // ---------------------------------------------------------------- what is broken, and since when
  function fight() { var s = R.Scenes && R.Scenes.hfight; return s && s.F ? s : null; }
  var was = { id: null, n: 0, at: -99 };
  // A sword counts when the picture shows it leave him (sc.shed is called there), in the last stage when the bar does (sc.view)
  var gone = 0; function tap(s) { var f; if (s.shed.seen) return; f = s.shed; s.shed = function (F) { f.call(s, F); F = F || s.F; if (F) gone = F.both ? 0 : F.all - F.swords; }; s.shed.seen = true; gone = s.F.both ? 0 : s.F.all - s.F.swords; }
  PL.harm = function () { var s = fight(), F = s && s.view; if (!F) return 0; tap(s); return PL.extra + (F.both ? F.all - F.swords + F.mineAll - F.mine : gone) + (s.films || 0); };
  function real() { return R.Engine ? R.Engine.real : 0; }
  // -> how far the i-th piece of damage has got, 0 to 1 (i from 1). It falls in seven drawings, not smoothly
  function broke(i) { var n = was.n, u; if (i < n) return 1; if (i > n) return 0; u = (real() - was.at) / 0.9; return M.min(1, M.floor(clamp(u, 0, 1) * 9) / 9); }
  function watch() { var n = PL.harm(); if (was.id !== PL.id) { was.id = PL.id; was.n = n; was.at = -99; } else if (n > was.n) { was.n = n; was.at = real(); } else if (n < was.n) was.n = n; }
  PL.groove = function (x0, x1) { var l = PL.grooves, q = l[l.length - 1]; if (q && M.abs(q[1] - x0) < 3 && (q[1] - q[0]) * (x1 - x0) >= 0 && M.abs(q[1] - q[0]) < 70) { q[1] = x1; return; } l.push([x0, x1, 3 + noise(l.length * 3 + PL.part) * 9]); if (l.length > 14) l.shift(); };
  function grooves(g, v, c, c2) { var i, q, a, b; for (i = 0; i < PL.grooves.length; i++) { q = PL.grooves[i]; a = M.min(q[0], q[1]) - v.cx; b = M.max(q[0], q[1]) - v.cx; box(g, c, a, v.fy + q[2], b - a, 1); box(g, c2, a + 2, v.fy + q[2] + 1, (b - a) * 0.6, 1); } }
  PL.light = function (v, x) { PL.lamp = M.max(PL.lamp, v); if (x !== undefined) PL.lx = x; };

  // where a stroke of the fight is white and where it is ink (fx7.js reads it): everywhere paper, everywhere ink, or a round sun
  function none(y, s) { s[0] = s[1] = 0; } function all(y, s) { s[0] = -9999; s[1] = 9999; }
  var SUN = { x: 0, y: 0, r: 1 }; function round_(y, s) { var w = SUN.r * SUN.r - (y - SUN.y) * (y - SUN.y); w = w > 0 ? M.sqrt(w) : 0; s[0] = SUN.x - w; s[1] = SUN.x + w; }
  function ink(span, inv) { var q = R.Art.sun8 || (R.Art.sun8 = { x: 0, y: 0, r: 60, hz: 99 }); q.span = span; q.inv = !!inv; }

  // the shadow of a body as a low light lays it: the body itself, laid down on the ground, swords and all
  function shadow(g, v, a, c, lean, deep) { if (a.hidden || !a.def || !a.def.hd) return; g.save(); g.beginPath(); g.rect(0, v.fy + 1, 180, v.bot); g.clip(); g.translate(a.x - v.cx, v.fy + 1 - a.y * 0.3); g.transform(1, 0, lean, -deep, 0, 0); R.Art.live7(g, a, 0, 0, v.st.clock, 1, c); g.restore(); }
  function outline(g, v, a, c, n) { var i; if (a.hidden || !a.def || !a.def.hd) return; for (i = 0; i < (n || 8); i++) R.Art.live7(g, a, a.x - v.cx + [1, -1, 0, 0, 1, -1, 1, -1][i], v.fy + a.y + [0, 0, 1, -1, 1, 1, -1, -1][i], v.st.clock, i ? 3 : 1, c); }
  // dry stalks bent by a wind that comes from him
  function grass(g, v, c, n, y0, y1, par) { var i, x, y, h, w; for (i = 0; i < n; i++) { y = noise(i + 40); h = 2 + y * 5; y = v.fy + mix(y0, y1, y); x = ((noise(i + 70) * 230 - v.cx * par * (1 + i % 3 * 0.1)) % 230 + 230) % 230 - 25; w = M.round(M.sin(v.now * 3 + x * 0.05) * 1.4 - 2); box(g, c, x, y - h * 0.5, 1, h * 0.5); box(g, c, x + w * 0.5, y - h, 1, h * 0.5); if (i % 3 === 0) box(g, c, x + 2, y - 2, 1, 2); } }
  // the swords that are out stand where they fell. A place says how they look
  function planted(g, v, n, steel, grip, line) { var i, x, u; for (i = 0; i < n; i++) { u = broke(i + 1); x = 28 + (i * 61 + PL.part * 23) % 130; sword(g, x - v.cx, v.fy - 4 - i % 3 * 2 - (1 - u) * 70, 30, (noise(i + 4) - 0.5) * 0.5, 1, steel, grip, line); } }

  // ---------------------------------------------------------------- 1 THE ROAD
  var lagX = 130;
  function road(g, v) {
    var V = v.st.r, i, x, y, a, b, hz = v.fy - 10, r = 62, sx, sy = v.fy - 52, d = V.x > v.st.p.x ? 1 : -1; lagX += (V.x + d * 6 - lagX) * M.min(1, v.dt * 5); sx = lagX - v.cx;
    box(g, PAPER, 0, 0, 180, v.fy + v.bot);
    for (i = 0; i < 16; i++) { x = ((noise(i) * 260 + v.now * (3 + i % 4) - v.cx * 0.05) % 260) - 50; y = v.fy - 190 + i * 11; if (y > hz - 4) break; box(g, G3, x, y, 14 + noise(i + 9) * 46, 1); if (i % 3 === 0) box(g, G3, x + 9, y + 2, 18, 1); }      // a sky of scratches
    disc(g, RED, sx, sy, r + 4, 3); disc(g, INK, sx, sy, r, 9); for (i = 0; i < 16; i++) box(g, G1, sx - 40 + noise(i + 3) * 60, sy - 46 + i * 6, 6 + noise(i + 5) * 22, 1);
    a = broke(1); if (a > 0) { x = a * 8; g.save(); g.beginPath(); g.rect(0, 0, 180, hz); g.clip(); bar(g, PAPER, sx - r - 8, sy - 34, mix(sx - r - 8, sx + r + 8, M.min(1, a * 1.6)), mix(sy - 34, sy + 14, M.min(1, a * 1.6)), 4); bar(g, RED, sx - r - 6, sy - 31, mix(sx - r - 6, sx + r + 4, a), mix(sy - 31, sy + 17, a), 1); g.restore(); }      // cut through
    b = broke(2); if (b > 0) { poly(g, PAPER, [sx + 6, sy - 24, sx + 6 + 22 * b, sy - 46, sx + 6 + 62 * b, sy - 70 * b, sx + 6 + 70 * b, sy - 20, sx + 6 + 40 * b, sy - 12, sx + 6 + 30 * b, sy - 2]); for (i = 0; i < 7; i++) { x = sx + 30 + i * 9 * b; box(g, i & 1 ? INK : RED, x, sy - 40 + (i * 37) % 30 + b * 20, 2 + i % 3 * 2, 2 + i % 2 * 3); } }      // a piece of it is gone
    b = broke(3); if (b > 0) for (i = 0; i < 3; i++) bar(g, PAPER, sx - 20, sy + 4, sx - 20 + [-40, -10, 30][i] * b, sy + 4 + [30, 44, 40][i] * b, 2);
    box(g, PAPER, 0, hz, 180, v.bot + 10); box(g, INK, 0, hz, 180, 1); for (i = 0; i < 12; i++) box(g, INK, ((i * 37 - v.cx * 0.3) % 190 + 190) % 190 - 5, hz - 1, 3 + i % 4 * 3, 1);
    for (i = 0; i < 9; i++) { y = v.fy + 6 + i * i * 1.6; if (y > v.fy + v.bot) break; x = ((noise(i + 30) * 240 - v.cx * (1 + i * 0.05)) % 240 + 240) % 240 - 40; box(g, G3, x, y, 24 + noise(i) * 60, 1); box(g, G3, x + 8, y + 2, 12, 1); }
    grass(g, v, G2, 34, -7, M.min(60, v.bot), 1);
    if (v.harm) for (i = 0; i < 12; i++) box(g, INK, V === 0 ? 0 : 40 + i * 9 - v.cx + noise(i + 8) * 5, v.fy + 14 + (noise(i + 2) * 7 | 0), 8, 1 + (i % 4 === 0 ? 1 : 0));
    grooves(g, v, INK, G3); planted(g, v, v.out, WHITE, INK, INK);
    shadow(g, v, V, INK, d * -1.5 * -1, 0.75); shadow(g, v, v.st.p, G3, d * 1.2, 0.4);
    SUN.x = sx + v.cx; SUN.y = sy - v.fy; SUN.r = r; ink(function (yy, s) { if (yy > -10) { s[0] = s[1] = 0; } else round_(yy, s); });
    outline(g, v, V, PAPER); outline(g, v, v.st.p, PAPER);
  }

  // ---------------------------------------------------------------- 2 THE CITY. [parallax, x, seed, wide, high, tone]; the middle stays pale: that is where the two of them are read
  var TOWN = [
    [[0.14, -30, 11, 30, 150, 3], [0.14, 2, 12, 22, 104, 3], [0.14, 30, 13, 34, 128, 3], [0.14, 72, 14, 20, 86, 3], [0.14, 98, 15, 26, 118, 3], [0.14, 130, 16, 30, 96, 3], [0.14, 164, 17, 34, 146, 3], [0.14, 204, 18, 30, 120, 3], [0.34, -42, 21, 38, 196, 2], [0.34, 150, 22, 36, 176, 2], [0.34, 200, 24, 40, 210, 2], [0.7, -76, 31, 50, 262, 1], [0.7, 196, 32, 56, 262, 1]],
    [[0.14, -24, 41, 26, 110, 3], [0.14, 10, 42, 30, 170, 3], [0.14, 48, 43, 18, 92, 3], [0.14, 74, 44, 32, 134, 3], [0.14, 116, 45, 22, 176, 3], [0.14, 146, 46, 32, 108, 3], [0.14, 186, 47, 30, 150, 3], [0.34, -10, 51, 30, 150, 2], [0.34, -60, 52, 40, 214, 2], [0.34, 178, 53, 34, 204, 2], [0.7, -90, 61, 50, 262, 1], [0.7, 214, 62, 40, 240, 1]],
    [[0.14, -30, 71, 34, 176, 3], [0.14, 10, 72, 24, 130, 3], [0.14, 40, 73, 30, 92, 3], [0.14, 104, 74, 24, 112, 3], [0.14, 136, 75, 34, 160, 3], [0.14, 176, 76, 30, 122, 3], [0.34, -36, 81, 34, 140, 2], [0.34, 158, 82, 30, 230, 2], [0.34, 206, 83, 40, 180, 2], [0.7, -70, 91, 44, 262, 1], [0.7, 230, 92, 40, 262, 1]]];
  var MARK = [[0.24, 58, 7, 30, 190], [0.24, 92, 8, 30, 178], [0.24, 66, 9, 34, 200]];      // the one that stands in the middle, until he goes through it
  function sky(g, h, now, red, rx, ry) {                                       // paper, a scratched wind, a small red sun
    var i, x, y; box(g, PAPER, 0, 0, 180, h); if (red !== false) { disc(g, RED, rx, ry, 21, 5); for (i = 0; i < 5; i++) box(g, PAPER, rx - 22 + noise(i) * 12, ry - 2 + i * 4, 14 + noise(i + 3) * 24, 1); }
    for (i = 0; i < 26; i++) { x = ((noise(i + 2) * 240 - now * (26 + i % 5 * 13)) % 240 + 240) % 240 - 30; y = noise(i + 50) * h; box(g, G3, x, y, 5 + i % 4 * 5, 1); }
  }
  function wire(g, c, x0, y0, x1, y1, sag) { var i, n = 26, u, X = x0, Y = y0, a, b; for (i = 1; i <= n; i++) { u = i / n; a = mix(x0, x1, u); b = mix(y0, y1, u) + sag * 4 * u * (1 - u); bar(g, c, X, Y, a, b, 1); X = a; Y = b; } }
  // the roof under their feet. x0..x1 in the picture, down to the bottom
  function roof(g, x0, x1, y, bot, seed, edge) {
    var i, x, k, Y; box(g, INK, x0, y, x1 - x0, bot); box(g, edge === undefined ? WHITE : edge, x0, y, x1 - x0, 1); box(g, G1, x0, y + 3, x1 - x0, 2);
    for (x = 3; x < x1 - x0 - 4; x += 9) { k = noise(x + seed); if (k > 0.4) box(g, G2, x0 + x, y + 3, 4 + k * 3, 1); }
    for (Y = 16; Y < bot; Y += 15) for (x = 7; x < x1 - x0 - 8; x += 11) { k = noise(x * 3.3 + Y * 7 + seed); if (k > 0.35) { box(g, k > 0.94 ? PAPER : G1, x0 + x, y + Y, 5, 8); if (k <= 0.94) box(g, INK, x0 + x + 2, y + Y, 1, 8); } }
  }
  function town(g, v, dx) {
    var l = TOWN[PL.part % 3], m = MARK[PL.part % 3], i, q, c = v.cx + (dx || 0), y0 = v.fy + 20, x, u = broke(1), w = broke(2), done = false; sky(g, v.fy + v.bot, v.now, true, 104 - c * 0.08, v.fy - 34);
    for (i = 0; i < l.length; i++) {
      q = l[i]; if (!done && q[0] > m[0]) { done = true; felled(g, m[2], m[3], m[4], 2, m[1] - c * m[0], y0, 0.3, u, 1); if (u > 0 && u < 1) for (x = 0; x < 9; x++) box(g, x & 1 ? INK : G2, m[1] - c * m[0] + noise(x) * 50, y0 - m[4] * 0.66 + u * u * 120 * noise(x + 4), 3, 3); }
      if (w > 0 && q[0] === 0.34 && q[1] > 120 && q[1] < 190) felled(g, q[2], q[3], q[4], q[5], q[1] - c * q[0], y0, 0.45, w, -1); else stand(g, q[2], q[3], q[4], q[5], q[1] - c * q[0], y0);
    }
    x = PL.part * 17; wire(g, INK, -20 - c * 0.5, v.fy - 120 - x % 30, 200 - c * 0.5, v.fy - 150, 24); wire(g, INK, -20 - c * 0.5, v.fy - 112 - x % 30, 200 - c * 0.5, v.fy - 138, broke(3) > 0 ? 44 : 30);
  }
  function city(g, v) {
    var i, x, p = PL.part % 3, a = v.fy; town(g, v, 0);
    // what stands on this roof, behind them: low, so that nobody disappears in it
    x = -v.cx; if (p === 0) { box(g, G2, x - 34, a - 26, 22, 26); box(g, G1, x - 34, a - 26, 22, 2); for (i = 0; i < 4; i++) box(g, INK, x - 30 + i * 5, a - 20, 2, 14); box(g, G2, x + 196, a - 60, 3, 60); bar(g, G2, x + 188, a - 50, x + 206, a - 50, 1); }
    if (p === 1) { for (i = 0; i < 6; i++) { box(g, G2, x - 40 + i * 9, a - 30, 1, 30); } box(g, G2, x - 42, a - 30, 50, 2); box(g, G2, x + 174, a - 34, 16, 34); box(g, G1, x + 172, a - 36, 20, 3); }
    if (p === 2) { bar(g, G2, x - 30, a, x - 10, a - 90, 2); bar(g, G2, x + 10, a, x - 10, a - 90, 2); for (i = 1; i < 6; i++) bar(g, G2, x - 30 + i * 3.4, a - i * 15, x + 10 - i * 3.4, a - i * 15 - 8, 1); }
    roof(g, 0, 180, a, v.bot, p * 31 - 0, WHITE); if (v.harm) { for (i = 0; i < 3 + v.harm * 2; i++) { x = noise(i + 20 + p) * 190 - v.cx * 1; box(g, G2, x, a + 1 + i % 3 * 4, 3 + i % 4 * 3, 2); box(g, PAPER, x, a - 1 - i % 2, 2 + i % 3, 1 + i % 2); } bar(g, PAPER, 112 - v.cx, a, 100 - v.cx, a + 14, 1); bar(g, PAPER, 100 - v.cx, a + 14, 108 - v.cx, a + 34, 1); }
    grooves(g, v, PAPER, G2); planted(g, v, v.out, WHITE, G2, INK); ink(function (yy, s) { if (yy > 0) all(yy, s); else none(yy, s); });
    g.save(); g.beginPath(); g.rect(-20, a - 400, 220, 402); g.clip(); outline(g, v, v.st.r, WHITE); outline(g, v, v.st.p, WHITE); g.restore();      // who breaks through the roof is black in it
  }

  // ---------------------------------------------------------------- 3 BARE HANDS. A ring of swords; the sun has come down. Every body that lands breaks some of them
  function hands(g, v) {
    var i, a, x, y, z, sx = 90 - v.cx * 0.1, sy = v.fy - 58, r = 98, n = 26, out, lean; box(g, PAPER, 0, 0, 180, v.fy + v.bot); for (i = 0; i < 40; i++) { x = ((noise(i) * 240 + v.now * (5 + i % 4 * 3)) % 240) - 40; y = noise(i + 60) * M.max(20, sy - r - 10); box(g, G3, x, y, 20 + i % 5 * 9, 2); }
    disc(g, RED, sx, sy, r, 7); for (i = 0; i < 22; i++) { y = sy - 88 + i * 8; box(g, DARK, sx - 60 + noise(i + 2) * 70, y, 10 + noise(i + 8) * 46, 1); } a = broke(1);
    if (a > 0) { bar(g, PAPER, sx + 20, sy - r, sx + 20 - 14 * a, sy - r + 60 * a, 3); bar(g, PAPER, sx + 6, sy - r + 60 * a, sx + 24, sy - r + 60 * a + 26, 2); } a = broke(2); if (a > 0) poly(g, PAPER, [sx - r, sy - 30, sx - r + 50 * a, sy - 18, sx - r + 34 * a, sy - 4, sx - r + 58 * a, sy + 12, sx - r, sy + 20]);
    box(g, PAPER, 0, v.fy - 12, 180, v.bot + 12); box(g, INK, 0, v.fy - 12, 180, 1);
    for (i = 0; i < 8; i++) { y = v.fy - 6 + i * i * 1.7; box(g, G3, noise(i + 6) * 120 - v.cx * 0.8, y, 30 + noise(i) * 50, 1); }
    for (i = 0; i < n; i++) {                                                  // the ring: far ones small, near ones large and at the rim of the picture
      a = PI + i / n * 2 * PI; x = 90 + M.cos(a) * 118; z = M.sin(a); y = v.fy + (z < 0 ? z * 10 - 1 : z * 62 + 4); if (z > 0.25 && M.abs(x - 90) < 74) continue; x -= v.cx * (1 + z * 0.12); if (x < -16 || x > 196) continue;
      out = broke(1 + i % 5) > 0 && i % 5 < v.harm; lean = (noise(i + 12) - 0.5) * 0.5 + (out ? (i & 1 ? 1.25 : -1.25) : 0); sword(g, x, y, (z < 0 ? 40 : 40 + z * 34) * (0.8 + noise(i + 2) * 0.4), lean, z > 0.3 ? 2 : 1, i % 4 ? INK : G2, INK, PAPER);
    }
    if (v.harm) { x = 90 - v.cx; for (i = 0; i < 7; i++) bar(g, INK, x, v.fy + 16, x + M.cos(i * 0.9) * 50, v.fy + 16 + M.sin(i * 0.9) * 13, 1); poly(g, INK, [x - 24, v.fy + 16, x - 8, v.fy + 11, x + 14, v.fy + 12, x + 26, v.fy + 17, x + 9, v.fy + 22, x - 14, v.fy + 21]); }      // where he was thrown down
    grooves(g, v, INK, G3); shadow(g, v, v.st.r, INK, 0.5, 0.45); shadow(g, v, v.st.p, INK, 0.5, 0.45); ink(none); outline(g, v, v.st.r, PAPER); outline(g, v, v.st.p, PAPER);
  }

  // ---------------------------------------------------------------- 4 THE DARK. Three states only: a blow lights all of it, then a hole of light, then nothing
  var DIM = new Uint8Array(256); (function () { for (var i = 0; i < 256; i++) DIM[i] = i; DIM[G1] = DIM[G2] = INK; DIM[G3] = G2; })();
  function burst(g, c, x, y, r, seed) { var q = [], i, a, k; for (i = 0; i < 22; i++) { a = i / 22 * 2 * PI; k = r * (i & 1 ? 0.62 + noise(i + seed) * 0.2 : 0.9 + noise(i + seed) * 0.4); q.push(x + M.cos(a) * k, y + M.sin(a) * k); } poly(g, c, q); }
  function halo(g, c, x, y, r, t, gaps) { var i, n = M.ceil(r * 6.3), a; g.fillStyle = hex[c]; for (i = 0; i < n; i++) { a = i / n; if (gaps && gaps(a)) continue; g.fillRect(M.round(x + M.cos(a * 2 * PI) * r), M.round(y + M.sin(a * 2 * PI) * r), t, t); } }
  var ONE = null, lit = false, crowd = 0;
  // one of those who stand there: him, in one colour, painted once
  function one(g, c, x, y, z, flip) {
    var K, a, i; ONE = ONE || {}; if (!ONE[c]) { K = R.Scenes.hfight.stage.kit; a = K.actor('k8', 0, false); K.play(a, 'stand'); R.Art.shed8 = 0; ONE[c] = sheet(120, 90, function (h) { for (i = 0; i < 9; i++) { h.clearRect(0, 0, 120, 90); R.Art.live7(h, a, 60, 88, i * 0.05, 1, c); } box(h, c === G1 ? G3 : WHITE, 64, 39, 5, 7); }); R.Art.shed8 = HM.opts.shed; }
    g.save(); g.translate(M.round(x), M.round(y)); g.scale(flip ? -z : z, z); g.drawImage(ONE[c], -60, -88); g.restore();
  }
  function dark(g, v) {
    var P = v.st.p, V = v.st.r, L = PL.lamp, x = PL.lx - v.cx, y = v.fy - 30, sx = 90 - v.cx * 0.06, sy = v.fy - 64, i, h = v.harm, k = L > 0.62 ? 2 : L > 0.26 ? 1 : 0; box(g, INK, 0, 0, 180, v.fy + v.bot);
    if (k && !lit) { lit = true; crowd++; } if (!k) lit = false;
    if (k) {                                                                 // for a moment you see where you are: they stand all round you, and each time they stand nearer
      box(g, k === 2 ? PAPER : G2, 0, 0, 180, v.fy + 1);
      for (i = 0; i < 7; i++) { x = 90 + (i - 3) * 38 + noise(i + 4) * 12 - v.cx * 0.3; one(g, k === 2 ? G3 : G1, x, v.fy, 0.6 + M.min(7, crowd) * 0.05 + (i * 2 % 3) * 0.1, i & 1); }
      if (k === 2) for (i = 0; i < 24; i++) box(g, G3, noise(i + crowd) * 190 - 20, noise(i + 30) * (v.fy - 30), 10 + noise(i + 3) * 40, 1);
    }
    halo(g, k === 2 ? INK : RED, sx, sy, 61, h > 1 ? 2 : 1, function (a) { var j; for (j = 1; j <= h; j++) if (M.abs(a - [0, 0.7, 0.93, 0.56, 0.2, 0.36][M.min(5, j)]) < 0.045 * broke(j)) return true; return noise(M.floor(a * 90)) > 0.94; });
    for (i = 1; i <= h; i++) if (broke(i) > 0) { v.a = [0, 0.7, 0.93, 0.56, 0.2, 0.36][M.min(5, i)] * 2 * PI; bar(g, k === 2 ? INK : RED, sx + M.cos(v.a) * 61, sy + M.sin(v.a) * 61, sx + M.cos(v.a + 0.3) * (61 + 26 * broke(i)), sy + M.sin(v.a + 0.3) * (61 + 26 * broke(i)), 1); }      // the ring is bent open
    if (k) { box(g, k === 2 ? INK : G1, 0, v.fy + 1, 180, v.bot); box(g, k === 2 ? INK : G2, 0, v.fy, 180, 1); for (i = 0; i < 10; i++) box(g, G1, noise(i) * 170, v.fy + 6 + i * i, 20 + i * 4, 1); }
    else for (i = 0; i < 9; i++) box(g, G1, P.x - v.cx - 30 + i * 7 + noise(i) * 4, v.fy + 1 + i % 3, 3 + i % 2 * 2, 1);
    grooves(g, v, k ? PAPER : DARK, INK); planted(g, v, v.out, k ? WHITE : G2, INK, null); ink(k === 2 ? none : all);
    if (V.dark9 !== (k < 2)) { V.dark9 = k < 2; V.map7 = k < 2 ? DIM : null; } if (k) outline(g, v, V, k === 2 ? WHITE : G3, 4); outline(g, v, P, k === 2 ? WHITE : G2, 4);
  }

  // ---------------------------------------------------------------- 5 THE HUNT TURNS
  function turn(g, v) {
    var V = v.st.r, P = v.st.p, i, j, x, y, l, u, sx = 90 - v.cx * 0.06, sy = v.fy - 60, r = 70, h = v.harm, hz = v.fy - 12, row; box(g, INK, 0, 0, 180, v.fy + v.bot);
    for (i = 0; i < 30; i++) { x = ((noise(i) * 220 - v.now * (4 + i % 3 * 3)) % 220 + 220) % 220 - 20; box(g, G1, x, noise(i + 7) * (hz - 10), 8 + i % 5 * 8, 1); }
    disc(g, RED, sx, sy, r + 4, 4); disc(g, WHITE, sx, sy, r, 9); for (i = 0; i < 12; i++) box(g, PAPER, sx - 50 + noise(i) * 60, sy - 50 + i * 9, 10 + noise(i + 5) * 30, 2);
    for (i = 1; i <= M.min(8, h); i++) { u = broke(i); l = [-0.4, 2.2, 0.7, -2.0, 1.4, -1.1, 3.0, 0.1][i - 1]; x = sx + M.cos(l) * (r + 5); y = sy + M.sin(l) * (r + 5); bar(g, INK, x, y, mix(x, sx + 6, u * 0.6), mix(y, sy - 4, u * 0.6), 3); bar(g, INK, mix(x, sx + 6, u * 0.6), mix(y, sy - 4, u * 0.6), mix(x, sx, u * 0.95) + 5 * M.sin(l * 5), mix(y, sy, u * 0.95) + 5, 2); if (i % 2 === 0) poly(g, INK, [x, y, x - M.cos(l - 0.5) * 32 * u, y - M.sin(l - 0.5) * 32 * u, x + M.sin(l) * 26 * u, y - M.cos(l) * 26 * u]); }
    box(g, INK, 0, hz, 180, v.bot + 12); box(g, WHITE, 0, hz, 180, 1);
    for (row = 0; row < 4; row++) for (j = -1; j < [30, 20, 9, 6][row]; j++) {   // swords as far as the eye reaches
      l = [9, 16, 44, 64][row]; x = ((j * [7, 11, 26, 38][row] + noise(j + row * 40) * 9 - v.cx * [0.25, 0.5, 1.15, 1.4][row]) % 210 + 210) % 210 - 15; y = [hz + 2, hz + 7, v.fy + 44, v.fy + 92][row] + noise(j + row * 9) * 5; if (row > 1 && M.abs(x - 90) < 50 && row === 2) continue;
      sword(g, x, y, l * (0.8 + noise(j * 3 + row) * 0.4), (noise(j * 5 + row * 7) - 0.5) * 0.6, row > 1 ? 2 : 1, row === 0 ? G2 : row === 1 ? G3 : PAPER, row === 0 ? G2 : row === 1 ? G2 : G3, row > 0 ? INK : null);
    }
    grooves(g, v, WHITE, G2); shadow(g, v, P, WHITE, 1.5 * (V.x > P.x ? -1 : 1), 1.1); shadow(g, v, V, G1, 0.8 * (V.x > P.x ? -1 : 1), 0.4);
    SUN.x = sx + v.cx; SUN.y = sy - v.fy; SUN.r = r; ink(function (yy, s) { if (yy > -12) { s[0] = s[1] = 0; } else round_(yy, s); }, true); outline(g, v, V, WHITE); outline(g, v, P, WHITE);
  }

  // ---------------------------------------------------------------- the door into the old place
  var SHOW = { road: road, city: city, hands: hands, dark: dark, turn: turn }, OLD = R.Art.PLACE7[8], back = OLD.back, seen = 0, V9 = {};
  PL.on = function (id) { if (id && id !== PL.id) { PL.id = id; PL.part = 0; PL.grooves.length = 0; PL.lamp = 0; PL.extra = 0; } };
  function mine(o) { return o.karma === HM.opts.karma; }
  OLD.back = function (g, t, cx, fy, o) {
    var S = R.Scenes.hfight && R.Scenes.hfight.stage, st = S && S.st, k, now, s; if (!mine(o) || !st || PL.off) return back(g, t, cx, fy, o);
    PL.on(IDS[HM.opts.karma.step] || 'road'); watch(); now = real(); k = clamp(now - seen, 0, 0.05); seen = now;
    if (S.busy && st.near) { st.near += (1 - st.near) * M.min(1, k * 9); if (M.abs(st.near - 1) < 0.01) st.near = 1; }      // he had come close while you chose (rest, hunt_chase.js)
    if (R.Art.fx7) R.Art.fx7.bare = R.Engine.frame; R.Art.heat8 = 0; R.Art.last8 = false; if (st.r.clip !== 'death') R.Art.gone8 = 0; R.Art.shed8 = o.shed || 0; g.imageSmoothingEnabled = false;
    if (st.r.white > 0 || st.p.white > 0) PL.light(1, (st.r.x + st.p.x) / 2); else if (st.cam.sh > 2.5) PL.light(0.6, (st.r.x + st.p.x) / 2); s = (st.r.x + st.p.x) / 2; if (PL.lamp > 0) { PL.lx += (s - PL.lx) * 0.2; PL.lamp = M.max(0, PL.lamp - k * 2.1); }
    if (PL.id !== 'dark' && st.r.dark9 !== undefined) { st.r.dark9 = undefined; st.r.map7 = null; }
    (SHOW[PL.id] || road)(g, { cx: cx, fy: fy, bot: (o.bottom || 170) - fy, now: now, dt: k, st: st, harm: was.n, out: M.min(was.n, outOf()), S: S });
  };
  function outOf() { return fight() ? gone : 0; }

  PL.show = SHOW; PL.how = { broke: broke, shadow: shadow, outline: outline, grooves: grooves, ink: ink, round: round_, SUN: SUN };      // hunt_turn.js brings the last place itself
  PL.pen = { clamp: clamp, mix: mix, noise: noise, box: box, disc: disc, poly: poly, bar: bar, sword: sword, house: stand, felled: felled, sky: sky, wire: wire, roof: roof, halo: halo, burst: burst, DIM: DIM,
    INK: INK, G1: G1, G2: G2, G3: G3, PAPER: PAPER, WHITE: WHITE, RED: RED, DARK: DARK, one: one };
  if (R.HuntChase && R.HuntChase.start) R.HuntChase.start();      // hunt_chase.js needs these brushes
})(globalThis.RIVAL = globalThis.RIVAL || {});
