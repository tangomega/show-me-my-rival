// SHOW ME MY RIVAL 2.0 - the Nave in soot (grit7.js 'ash'). The same church as src/art/rooms_a.js and the same options o (passed, broken, torn, doors, turn, doorX,
// smashD, snuffed, flash, end), so every move that knows that church works here.
//
// THE RULE OF THE LOOK: the world is soot and bone, without colour. Colour is what you do. Somebody on his knees and you decide, and your deed is poured over the
// picture from the place where it was done, and stays: red for breaking him, gold for letting him up, cold violet for betraying him.
//   R.Grit.stain.pour(deed, x, y)    from this point of the world outwards            .set(deed | '', amount)    at once: how a later place shows what you did
//   R.Grit.stain.hue                 0 none, 1 break, 2 letup, 3 betray               .k                         0..1, how far it has gone
// Until then the only colours are his scarf, blood, and the flames of the candles.
(function (R) {
  'use strict';
  if (!R.Grit || !R.Lens7) return;
  var M = Math, sin = M.sin, abs = M.abs, G = R.Grit, P = R.Pal.R7, N = G.N, INK = P.night[0], UP = 300, DN = 104, PER = 92, BAY = 72, FAR = 0.3, SET = null;
  // tones of the paint, dark to light: 0 ink .. 5 light. One row for each colour a deed has
  var HUES = [[INK, P.steel[0], P.steel[1], P.stone[4], P.bone[3], P.bone[4], P.bone[5]],
    [INK, P.cloth[0], P.cloth[1], P.cloth[2], P.cloth[3], P.cloth[4], P.cloth[5]],
    [INK, P.gold[0], P.gold[1], P.gold[2], P.gold[3], P.gold[4], P.gold[5]],
    [INK, P.violet[0], P.violet[1], P.violet[2], P.violet[3], P.violet[4], P.steel[5]]];
  var DEED = { break: 1, letup: 2, betray: 3 };
  var ST = G.stain = {
    hue: 0, k: 0, x: 0, y: -30, t: 0, HUES: HUES, DEED: DEED,
    pour: function (deed, x, y, sec) { ST.hue = DEED[deed] || 0; ST.x = x; ST.y = y === undefined ? -30 : y; ST.k = 0; if (R.Engine.tween) R.Engine.tween(ST, 'k', 1, sec || 1.6, 'out'); else ST.k = 1; },
    set: function (deed, k) { ST.hue = DEED[deed] || 0; ST.k = ST.hue ? (k === undefined ? 1 : k) : 0; },
    ramp: function () { return HUES[ST.k > 0.25 ? ST.hue : 0]; }
  };
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function num(v, d) { return typeof v === 'number' && v === v ? v : d; }
  function md(v, p) { v %= p; return v < 0 ? v + p : v; }
  function fl(x, y) { return G.flake[(y & 127) * N + (x & 127)] / 256; }
  function st(x, y) { return G.stroke[(y & 127) * N + (x & 127)] / 256; }
  function big(x, y, s) { x /= s; y /= s; var a = M.floor(x), b = M.floor(y), u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (G.h(a, b, 9) * (1 - u) + G.h(a + 1, b, 9) * u) * (1 - v) + (G.h(a, b + 1, 9) * (1 - u) + G.h(a + 1, b + 1, 9) * u) * v; }
  // one drawing in tones (-1: nothing there), handed out once for each colour. The canvases are made when they are first asked for
  function sheet(w, h, f) {
    var a = new Int8Array(w * h), x, y, q = { w: w, h: h, cv: [] }; for (y = 0; y < h; y++) for (x = 0; x < w; x++) a[y * w + x] = f(x, y);
    q.get = function (hue) { var n = !hue && q.own ? 'own' : G.inkKey ? G.inkKey(hue || 0) : hue, c = q.cv[n], g, d, u, i, m; if (c) return c; c = q.cv[n] = document.createElement('canvas'); c.width = w; c.height = h; g = c.getContext('2d'); d = g.createImageData(w, h); u = new Uint32Array(d.data.buffer); m = (!hue && q.own || HUES[hue]).map(abgr); for (i = 0; i < a.length; i++) if (a[i] >= 0) u[i] = m[a[i]]; g.putImageData(d, 0, 0); return c; };
    return q;
  }
  function lancet(x, y, hw, spr, r) { x = abs(x); if (y > spr) return hw - x; return r - M.sqrt((x + r - hw) * (x + r - hw) + (y - spr) * (y - spr)); }        // > 0 inside a pointed window

  // ---------------------------------------------------------------- the far wall: windows as tall as the church, and robed stone people standing in them
  function robe(x, y, id) {                                            // stands on y = 0, looks down
    var h = -y, s = id & 1 ? -1 : 1, w; if (h < 0 || h > 74) return false; x *= s;
    if (h < 46) { w = 12.5 - h * 0.12 + (h < 7 ? 2 : 0); return abs(x) < w; }
    if (h < 56) return abs(x - (h - 46) * 0.12) < 9 - (h - 46) * 0.45;
    return (x - 3.4) * (x - 3.4) / 21 + (h - 61) * (h - 61) / 42 < 1;
  }
  function wall(v, night) {
    return sheet(PER * 4, UP, function (X, Y) {
      var x = X, y = Y - UP, i = M.floor(x / PER), nx = md(x, PER) - PER / 2, s = st(x + v * 17, y + v * 29), f = fl(x + v * 40, y), d = lancet(nx, y, 41, -138, 78) + (big(md(x, PER * 4) + v * 31, y, 8) - 0.5) * 6 + (f - 0.5) * 4, a, q, sill = -9;
      if (y > sill) return y > -7 + f * 3 ? 0 : 2;
      if (d < 0) { if (d > -3) return f < 0.24 ? 2 : 0; if (d > -14 && y > -226) return s > 0.8 ? 2 : s < 0.12 ? 1 : 0; return s > 0.985 ? 1 : 0; }
      if (abs(nx) < 1.3 + f && y < -58) return 0;                      // the stone between the panes
      if (y < -56 - f * 1.5 && y > -61) return 0;                      // the ledge they stand on
      if (y < -60 && y > -146) {
        a = nx < 0 ? -1 : 1; if (robe(nx - a * 17 + (f - 0.5) * 2, y + 60, i * 2 + (a > 0 ? 1 : 0))) return s > 0.9 && nx * a < 14 ? 2 : 0;
        q = M.sqrt((nx - a * 17) * (nx - a * 17) + (y + 122) * (y + 122)); if (abs(q - 13) < 1.1 && f > 0.2) return 0;       // a thin ring round every bowed head
      }
      if (night) return d > 16 ? (s > 0.42 ? 4 : s < 0.12 ? 2 : 3) : d > 6 ? (s > 0.6 ? 3 : 2) : s > 0.7 ? 2 : 1;
      if (d > 15) return s > 0.9 ? 4 : s < 0.1 ? 4 : y > -40 && s < 0.3 ? 4 : 5; if (d > 6) return s > 0.7 ? 5 : s < 0.16 ? 3 : 4; return s > 0.74 ? 4 : s < 0.2 ? 2 : 3;
    });
  }
  // ---------------------------------------------------------------- stone near the fight: a pier for every bay, whole, bitten, broken through; the arch it carries
  function pier(k, v) {
    return sheet(52, UP, function (X, Y) {
      var x = X - 26, y = Y - UP, f = fl(X + v * 23, Y), s = st(X * 2 + v * 11, Y + v * 7), w = 7.5, g; if (y > -7) w = 13; else if (y > -11) w = 11; else if (y < -112) w = 9 + (-112 - y) * (-112 - y) * 0.004; else if (y < -106) w = 12;
      if (k === 1 && y < -8 && y > -58) { g = 8 * M.exp(-M.pow((y + 32) / 13, 2)); if (abs(x) > w - g - f * 3) return -1; }
      if (k === 2 && y > -78 && y < -13 - big(X, 2, 6) * 9) { if (y > -68 + big(X, 7, 7) * 14 - abs(x) * 0.6) return -1; }
      w += (f - 0.5) * 2.4; if (w > 25) w = 25; if (abs(x) > w) return -1;
      if (abs(x) > w - 1.8) return f < 0.3 ? 3 : 0;
      if (y < -106 && y > -112) return s > 0.5 ? 3 : 1;
      return x < -w * 0.45 ? (s > 0.55 ? 3 : 1) : y < -150 ? (s > 0.97 ? 1 : 0) : x > w * 0.5 ? 0 : s > 0.94 ? 2 : s < 0.12 ? 1 : 0;
    });
  }
  function rubble(v) { return sheet(56, 20, function (X, Y) { var x = X - 28, y = 20 - Y, h = 15 - abs(x) * 0.5 + (big(X, 4, 5) - 0.5) * 11; if (y > h) return -1; var s = st(X + v * 9, Y); return y > h - 2.4 ? (s > 0.3 ? 4 : 2) : s > 0.8 ? 3 : s < 0.2 ? 1 : 0; }); }
  function floor(v) {                                                  // light of the windows on the flags, and the runner down the middle, black with a bone hem
    return sheet(PER * 5, DN, function (X, Y) {
      var k = 1 + Y / 60, u = md((X - 230) / k + 460, PER) - 46, s = st(M.round(X * 0.6) + v * 31, Y * 5 + v * 13), f = fl(X + v * 9, Y); if (Y < 2) return s > 0.4 ? 3 : 0;
      if (Y > 7 && Y < 9.5 || Y > 27 && Y < 30) return s > 0.3 && f > 0.15 ? 4 : 0; if (Y >= 9 && Y <= 28) return s > 0.93 ? 2 : 0;
      return abs(u) < 27 && s > (Y < 34 ? 0.5 : 0.74) + Y / 300 ? (Y < 34 ? 5 : Y < 60 ? 3 : 2) : s > 0.95 ? 2 : 0;
    });
  }
  // ---------------------------------------------------------------- the end of the nave
  var DHW = 48, DSP = -112, DR = 84;
  function endWall(v) { return sheet(200, UP, function (X, Y) { var x = X - 72, y = Y - UP, f = fl(X + v * 9, Y), s = st(X + v * 13, Y + v * 5), d = lancet(x, y, DHW, DSP, DR) + (f - 0.5) * 3, i; if (d > 0) return -1; if (x < -70 + f * 8) return -1; if (d > -22) { i = M.floor(-d / 5.5); return -d / 5.5 - i < 0.3 ? 0 : s > 0.55 ? 4 - i : i & 1 ? 1 : 0; } return s > 0.98 ? 1 : 0; }); }
  function leaf(v) { return sheet(DHW, 200, function (x, Y) { var y = Y - 200, f = fl(x + v * 9, Y), s = st(x * 3 + v * 5, Y); if (lancet(x - DHW, y, DHW, DSP, DR) < 0) return -1; if (x % 9 === 0) return 0; if (abs(y + 30) < 3 || abs(y + 88) < 3) return f > 0.3 ? 3 : 0; return s > 0.8 ? 2 : f < 0.16 ? 0 : 1; }); }
  function pewsF(v) { return sheet(PER, 60, function (x, Y) { var u = md(x, 46), f = fl(x + v * 5, Y), w = 11 + (f - 0.5) * 2; if (u < w && Y > 13 + f * 3) return Y < 17 ? 3 : 0; if (u > 1 && u < 9 && Y > 3 && Y <= 16) return Y < 6 ? 2 : 0; return Y > 24 && Y < 29 && f > 0.1 ? 0 : -1; }); }
  // the light from outside: a sun with a torn rim, and rays
  function sun(v) { return sheet(260, 300, function (X, Y) { var x = X - 130, y = Y - 250, r = M.sqrt(x * x + y * y) + (fl(X + v * 30, Y) - 0.5) * 8, a = M.floor(M.atan2(y, x) * 9 + v * 0.4), s = st(X + v * 19, Y); if (r < 74) return 6; if (r < 100) return s > 0.4 ? 6 : 5; if (r < 150) return a & 1 ? (s > 0.3 ? 5 : 4) : s > 0.75 ? 5 : 4; return a & 1 ? (s > 0.35 ? 4 : 3) : s > 0.8 ? 4 : 3; }); }

  function build() {
    if (SET) return SET; SET = { wall: [], dusk: [], pier: [], rub: [], floor: [], end: [], leaf: [], pews: [], sun: [] };
    for (var v = 0; v < 3; v++) { SET.wall.push(wall(v, false)); SET.dusk.push(wall(v, true)); SET.pier.push([pier(0, v), pier(1, v), pier(2, v)]); SET.rub.push(rubble(v)); SET.floor.push(floor(v)); SET.end.push(endWall(v)); SET.leaf.push(leaf(v)); SET.pews.push(pewsF(v)); SET.sun.push(sun(v)); }
    if (G.sheetInks) G.sheetInks('nave', SET); return SET;
  }
  function fill(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(h))); }
  function flame(g, x, y, i, t, wind, m) { var n = M.floor(t * 12 + i * 5), h = 5 + G.h(n, i, 3) * 4, q, w; for (q = 0; q < h; q++) { w = q < 2 ? 2 : q < h * 0.6 ? 3 : 1; fill(g, q < h * 0.5 ? m[6] : m[5], x - (w >> 1) + wind * q * 0.5, y - q, w, 1); } }

  // the same picture in the colour of what you did, inside a torn shape that grows from where you did it
  function torn(g, x, y, r) { var i, a, q, b = G.beat(); g.beginPath(); for (i = 0; i <= 64; i++) { a = i / 64 * M.PI * 2; q = r * (0.8 + 0.34 * G.h(i % 64, 0, 21) + 0.05 * G.h(i % 64, b, 22)); g.lineTo(M.round(x + M.cos(a) * q), M.round(y + sin(a) * q)); } g.closePath(); }
  var lastX = 0, lastT = 0, vel = 0, wT = [0, 0, 0, 0, 0], wK = [0, 0, 0, 0, 0];
  function open(o) { return cl(M.max(num(o.doors, 0), num(o.turn, 0))); }

  function paint(g, t, cx, fy, o, hue) {
    if (G.lay && !hue) G.lay('nave', 'back');
    var q = SET, v = M.floor(t * 6) % 3, m = HUES[hue], op = open(o), sd = num(o.doorX, 360) - cx, passed = num(o.passed, 0), i, j, k, x, lit, w, wind = -vel * 3, near = cl((cx - 60) / 190), a, u, f;
    // the wall: the deeper you have driven him towards his gate, the more light stands in the windows
    x = -md(cx * FAR + 14, PER); a = 180 * near; g.drawImage(q.dusk[v].get(hue), x, fy - UP); f = M.round(180 - a * 1.15);
    g.save(); g.beginPath(); for (j = 0; j < 40; j++) { i = f + M.round((G.h(j, v, 31) - 0.5) * 26); g.rect(i, fy - UP + j * 8, 400, 8); } g.clip(); g.drawImage(q.wall[v].get(hue), x, fy - UP); g.restore();
    if (op > 0.04 && sd < 330) {                                       // the day: everything behind the piers is burnt white from the gate on
      g.save(); torn(g, sd, fy - 50, 40 + op * 330); g.clip(); for (j = 0; j < 60; j++) fill(g, m[j < 14 ? 1 + (G.h(j, v, 61) * 2 | 0) : j < 30 ? 2 + (G.h(j, v, 62) * 2 | 0) : 3], 0, fy - 420 + j * 3, 180, 3); g.drawImage(q.sun[v].get(hue), M.round(sd) - 130, fy - 250); if (sd - 130 > 0) fill(g, m[4], 0, fy - UP, sd - 130, UP); if (sd + 130 < 180) fill(g, m[4], sd + 130, fy - UP, 180, UP); g.restore();
    }
    // the piers
    for (i = 0; i < 6; i++) {
      x = -42 + i * BAY; if (x > num(o.doorX, 360) - 64) break; x = M.round(x - cx); k = i && o.broken ? o.broken[i - 1] | 0 : 0; if (i && k !== wK[i - 1]) { wT[i - 1] = k > wK[i - 1] ? t : -9; wK[i - 1] = k; } if (x < -60 || x > 240) continue;
      g.drawImage(q.pier[v][k].get(hue), x - 26, fy - UP); lit = !o.snuffed && (i < 2 || passed > i - 2);
      if (k > 1) g.drawImage(q.rub[v].get(hue), x - 28, fy - 19);
      else { fill(g, INK, x - 15, fy - 63, 31, 2); if (lit) { fill(g, m[2], x - 13, fy - 61, 27, 1); for (j = 0; j < 5; j++) { fill(g, m[4], x - 13 + j * 6, fy - 67, 2, 4); flame(g, x - 12 + j * 6, fy - 68, i * 7 + j, t, wind, HUES[hue || 2]); } } else for (j = 0; j < 5; j++) fill(g, m[2], x - 13 + j * 6, fy - 67, 2, 4); }
      if (i && (u = t - wT[i - 1]) >= 0 && u < 0.9 && k) for (j = 0; j < 22; j++) { a = x + num(o.smashD, 1) * u * (20 + G.h(i, j, 5) * 190) + (G.h(j, i, 9) - 0.5) * 16; w = -10 - G.h(j, i, 6) * 52 - u * (20 + G.h(j, i, 7) * 110) + 430 * u * u; if (w > 0) w = 0; k = 2 + (j * 7 % 6); fill(g, j % 3 ? INK : m[3], a, fy + w - k, k + 2, k); if (j % 3) fill(g, m[4], a, fy + w - k, k, 1); }
    }
    // the gate
    if (sd - 74 < 180) {
      u = op * op * (3 - 2 * op); w = M.max(4, M.round(DHW * M.cos(u * 1.45)));
      if (op < 0.05) { if (op === 0) fill(g, m[5], sd - 1, fy - 196, 2, 196); }
      if (op < 1.01) { k = q.leaf[v].get(hue); g.drawImage(k, M.round(sd) - DHW, fy - 200, w, 200); g.save(); g.translate(M.round(sd) + DHW, 0); g.scale(-1, 1); g.drawImage(k, 0, fy - 200, w, 200); g.restore(); }
      g.drawImage(q.end[v].get(hue), M.round(sd) - 72, fy - UP);
    }
  }
  function ground(g, t, cx, fy, o, hue) {
    if (G.lay && !hue) G.lay('nave', 'floor');
    var q = SET, v = M.floor(t * 6) % 3, m = HUES[hue], T = o.torn, i, j, x0, x1, y, k, op = open(o), sd = num(o.doorX, 360) - cx;
    fill(g, INK, 0, fy, 180, DN + 80); g.drawImage(q.floor[v].get(hue), -140 - M.round(md(cx, PER)), fy);
    if (op > 0.1) for (j = 0; j < 60; j++) { y = 2 + j * j * 0.024; k = 1 + y / 60; x0 = sd - 30 * k - G.h(j, v, 41) * 240 * op * (1 - j / 90); x1 = sd + 30 * k; if (x1 > 0 && x0 < 180 && G.h(j, v, 42) > j / 90) fill(g, j % 4 ? m[5] : m[4], M.max(0, x0), fy + y, M.min(180, x1) - M.max(0, x0), 1); }
    if (T) for (i = 0; i + 1 < T.length; i += 2) if (abs(T[i] - T[i + 1]) > 1) for (j = 0; j < 4; j++) {      // where heels and steel went through the runner, down to the bone
      y = 8 + j * 5 + (i & 2); k = 1 + y / 60; x0 = (M.min(T[i], T[i + 1]) - cx - 90 + G.h(i, j, 8) * 14) * k + 90; x1 = (M.max(T[i], T[i + 1]) - cx - 90 - G.h(i, j, 9) * 14) * k + 90; if (x1 > x0) { fill(g, m[4], x0, fy + y, x1 - x0, j === 1 ? 2 : 1); fill(g, m[2], x0 + 4, fy + y + 2, (x1 - x0) * 0.7, 1); }
    }
  }
  function flakes(g, t, cx, fy, o, m) { var i, u, x, y, op = open(o); for (i = 0; i < 22 + op * 26; i++) { u = md(G.h(i, 1, 2) - t * (0.03 + G.h(i, 2, 2) * 0.05), 1); x = md(G.h(i, 3, 2) * 230 + sin(t * 1.1 + i) * 9 - cx * (0.6 + G.h(i, 6, 2) * 0.7) - t * op * (60 + i * 5), 220) - 20; y = -8 - u * 180; fill(g, i % 3 ? INK : m[4], x, fy + y, 1 + G.h(i, 4, 2) * 3 * abs(sin(t * 2 + i)), 1 + (i & 1)); } }

  function make(o) {
    var A = { snug: true, id: 'nave', style: 1, tag: 'n', bounds: [-20, 440], o: o };
    A.pal = [INK, P.night[1]].concat(P.steel, P.bone, P.stone, P.cloth, P.gold, P.wood, P.violet, P.night);
    A.prime = function () { build(); }; A.warm = function () { build(); return true; };
    if (G.palOf) A.pal = G.palOf('nave', A.pal);
    A.back = function (g, t, cam, op) {
      if (G.lay) G.lay('nave', 'back'); var cx = M.round(num(cam && cam.x, 0)), fy = M.round(op.floorY - num(cam && cam.y, 0)), h = ST.k > 0 ? ST.hue : 0, dt = t - lastT, r = ST.k * 520, m = HUES[h]; build(); if (dt > 0.004 && dt < 0.2) vel += (M.max(-1, M.min(1, (cx - lastX) / dt / 260)) - vel) * M.min(1, dt * 9); else if (dt < 0 || dt > 0.2) vel = 0; lastX = cx; lastT = t;
      if (G.rush.k > 0) { G.smear(g, 180, fy, -cx * 3 - t * 900 * (G.rush.x || 0.2), open(o) > 0.5 ? [m[4], m[3], m[5], m[6]] : [m[0], m[1], m[2], m[3], m[5]]); if (R.Lens7.place) R.Lens7.place(true); return; }
      paint(g, t, cx, fy, o, h && ST.k >= 1 ? h : 0); ground(g, t, cx, fy, o, h && ST.k >= 1 ? h : 0);
      if (h && ST.k < 1) { g.save(); torn(g, ST.x - cx, fy + ST.y, r); g.clip(); paint(g, t, cx, fy, o, h); ground(g, t, cx, fy, o, h); g.restore(); }
      flakes(g, t, cx, fy, o, HUES[h]);
      if (num(o.flash, 0) > 0.5) { fill(g, HUES[h][6], 0, 0, 180, fy); }
      if (R.Lens7.place) R.Lens7.place(true);
    };
    A.front = function (g, t, cam, op) { var cx = num(cam && cam.x, 0), fy = M.round(op.floorY - num(cam && cam.y, 0)), v = M.floor(t * 6) % 3, x = -md(cx * 1.8, PER), h = ST.k >= 0.6 ? ST.hue : 0; if (!G.rush.k) for (; x < 180; x += PER) g.drawImage(SET.pews[v].get(h), M.round(x), fy + 33); if (G.lay) G.lay(null); G.over(); };
    A.light = function (q) { q.flat = 1; q.pal = A.pal; };
    return A;
  }
  R.Art.gritNave = make;
})(globalThis.RIVAL = globalThis.RIVAL || {});
