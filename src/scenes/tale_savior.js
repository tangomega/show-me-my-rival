// SHOW ME MY RIVAL - tale: THE OPEN HAND, an idea for the seventh fight of a run that mixed Guard and Feint endings (R.Tale, _tale.js).
// One rule: whoever wins an exchange holds the other over the hole. Strike cuts, Guard spares, and every spare makes the next cut deeper (CUT).
// He draws blind from the hands you gave: your endings, and every way you treat him here (D.mem.open / shut). Any cut empties both cords.
// The hands, the lake from afar and the water from below are drawn here; the exchanges are the stage's own.
//   parts: intro, end_S, end_G, end_G0 (he lets go), end_F, kill_S, kill_G, kill_F
(function (R) {
  'use strict';
  if (!R.Tale) return;
  var CUT = [1, 2, 4, 7, 11, 16], OPEN = 4, SHUT = 2, HP = [7, 11], cache = {}, MINE = [14, 13, 12, 15, 14], HIS = [8, 9, 10, 26, 27];      // skin dark, mid, light, sleeve dark, light
  function hex(i) { return R.Pal.hex[i]; }
  function box(g, c, x, y, w, h) { if (w > 0 && h > 0) { g.fillStyle = hex(c); g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); } }
  function sm(t, a, b) { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); }
  function oval(g, c, x, y, rx, ry) { var j, w; for (j = -Math.floor(ry); j <= ry; j++) { w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - j * j / (ry * ry + 0.01)))); box(g, c, x - w, y + j, w * 2 + 1, 1); } }
  function line(g, c, x0, y0, x1, y1, w) { var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), i; for (i = 0; i <= n; i++) box(g, c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w || 1, w || 1); }

  // ---------------------------------------------------------------- a hand, 72 x 130, reaching up. Every part: x0, y0, x1, y1, radius, sleeve
  var ARM = [[36, 130, 36, 84, 11, 1], [36, 84, 36, 56, 7]], PALM = [[31, 44, 41, 44, 10], [32, 37, 41, 37, 8]];
  var POSE = {
    open: ARM.concat(PALM, [[27, 34, 19, 11, 3], [33, 32, 30, 5, 3.2], [39, 32, 42, 6, 3.2], [45, 35, 53, 15, 2.8], [26, 49, 11, 34, 3.6]]),
    limp: ARM.concat(PALM, [[28, 34, 22, 20, 3], [22, 20, 25, 13, 2.8], [33, 32, 31, 16, 3.2], [31, 16, 35, 9, 2.8], [39, 32, 41, 16, 3.2], [41, 16, 45, 10, 2.8], [45, 35, 50, 22, 2.8], [26, 49, 15, 40, 3.6]]),
    fist: ARM.concat(PALM, [[28, 33, 28, 27, 4], [28, 27, 31, 36, 3.6], [35, 31, 35, 25, 4], [35, 25, 37, 36, 3.6], [41, 32, 42, 26, 4], [42, 26, 42, 36, 3.6], [47, 35, 48, 30, 3.4], [25, 47, 38, 42, 3.8]]),
    grip: ARM.concat(PALM, [[27, 28, 45, 25, 3.8], [27, 34, 47, 32, 3.8], [28, 40, 47, 39, 3.8], [29, 46, 46, 46, 3.4], [25, 48, 20, 27, 3.8]])
  };
  function far2(x, y, p) { var dx = p[2] - p[0], dy = p[3] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1))); dx = p[0] + dx * t - x; dy = p[1] + dy * t - y; return Math.sqrt(dx * dx + dy * dy); }
  function hand(pose, who, up) {
    var k = pose + who + up, cv = cache[k], P = POSE[pose], C = who === 'p' ? MINE : HIS, g, x, y, i, d, c; if (cv) return cv;
    cv = cache[k] = document.createElement('canvas'); cv.width = 72; cv.height = 130; g = cv.getContext('2d');
    for (y = 0; y < 130; y++) for (x = 0; x < 72; x++) {
      c = 0; for (i = 0; i < P.length; i++) {
        d = far2(x, y, P[i]); if (d > P[i][4] + 1) continue; if (d > P[i][4]) { if (i > 3 || !c) c = 1; continue; }
        c = P[i][5] ? (x > 38 ? C[3] : y % 9 === 0 ? C[3] : C[4]) : far2(x + 1.6, y + 1.6, P[i]) > P[i][4] - 0.6 ? C[2] : far2(x - 2, y - 1, P[i]) > P[i][4] - 0.4 ? C[0] : C[1];
      }
      if (c) box(g, c, x, up ? y : 129 - y, 1, 1);
    }
    return cv;
  }
  var SMALL = { o: ['1.1.1.', '1.1.11', '111111', '.11111', '.1111.', '..11..', '..11..'], c: ['......', '.1111.', '111111', '111111', '.1111.', '..11..', '..11..'] };
  function small(g, kind, x, y, c) { var m = SMALL[kind], i, j; for (j = 0; j < 7; j++) for (i = 0; i < 6; i++) if (m[j][i] === '1') box(g, c, x + i, y + j, 1, 1); }
  function row(g, m, y, lit) {
    var n = m.open + m.shut, st = Math.min(11, Math.floor(160 / Math.max(1, n))), x = 90 - Math.floor(n * st / 2), i; for (i = 0; i < n; i++) small(g, i < m.open ? 'o' : 'c', x + i * st + 2, y - (lit === i ? 3 : 0), lit === i ? 23 : i < m.open ? 10 : 19);
  }

  // ---------------------------------------------------------------- the hold: H = { top, n, t0, act: null | 'cut' | 'spare' | 'sink' | 'shut', at }
  function hold(D) {
    return function (g) {
      var L = R.Engine.lay, wide = D.mem.full, y0 = wide ? 0 : L.arenaY, h = wide ? D.H : L.arenaH, H = D.mem.hold, t, u, i, cy, lo, dy = 0, up = 0, who, sh, px, py; if (!H) return;
      t = D.clock - H.t0; u = H.act ? D.clock - H.at : 0; who = H.top === 'p' ? 'r' : 'p'; cy = y0 + Math.round(h * 0.5);
      g.save(); g.beginPath(); g.rect(0, y0, 180, h); g.clip();
      box(g, 26, 0, y0, 180, h); for (i = 0; i < 9; i++) line(g, i % 3 ? 27 : 5, (i * 53) % 180, y0 + (i * 37) % h, (i * 53) % 180 + 30 - (i * 17) % 60, y0 + (i * 37) % h + 14, 1);
      oval(g, 28, 90, cy + 62, 74, 40); oval(g, 27, 90, cy + 63, 71, 38); oval(g, 1, 90, cy + 65, 67, 35);
      for (i = 0; i < 6; i++) small(g, i < 4 ? 'o' : 'c', 34 + i * 20, cy + 78 + Math.round(Math.sin(D.clock * 1.1 + i) * 2), 26);                     // the six, under the ice
      sh = !H.act ? Math.round(Math.sin(t * 9) * 0.7) : 0; lo = Math.round((1 - sm(t, 0, 0.35)) * 60) + sh;
      if (H.act === 'cut' || H.act === 'sink' || H.act === 'shut') dy = Math.round(sm(u, 0.35, H.act === 'cut' ? 1.3 : 4.2) * 150); if (H.act === 'spare') up = Math.round(sm(u, 0.1, 0.8) * 190);
      px = 90 - 36; py = cy - 22 + lo + dy - up;
            g.drawImage(hand(H.act === 'shut' && u > 1 ? 'fist' : H.act === 'cut' ? 'limp' : 'open', who, 1), px, py);
      for (i = 0; i < H.n; i++) { box(g, 1, px + 27, py + 62 + i * 5, 19, 4); box(g, 18, px + 27, py + 62 + i * 5, 19, 3); box(g, 19, px + 28, py + 62 + i * 5, 10, 1); }
      for (i = 0; i <= 260; i++) { t = i <= 35 ? Math.floor(67 * Math.sqrt(1 - i * i / 1226)) : 0; box(g, 26, 90 - 36, cy + 65 + i, Math.max(0, 36 - t), 1); box(g, 26, 90 + t, cy + 65 + i, Math.max(0, 36 - t), 1); if (i > 40) box(g, 26, 54, cy + 65 + i, 72, 1); }
      for (i = -36; i <= 36; i++) { t = Math.sqrt(1 - i * i / 4489); box(g, 27, 90 + i, cy + 65 + 35 * t, 1, 3); box(g, 28, 90 + i, cy + 67 + 35 * t, 1, 3); }
      t = D.clock - H.t0; if (H.n && !H.act) line(g, 18, px + 45, py + 63, 176, y0 + 30, 1);
      if (H.act === 'sink' || H.act === 'shut') g.drawImage(hand('open', H.top, 0), px, cy - 118 - Math.round(sm(u, 1.6, 4) * 40)); else if (H.free) { /* nobody holds it yet */ }
      else g.drawImage(hand(H.act === 'cut' && u > 0.3 ? 'open' : 'grip', H.top, 0), px, cy - 84 - Math.round((1 - sm(t, 0.1, 0.45)) * 90) - up - (H.act === 'cut' ? Math.round(sm(u, 0.4, 1.2) * 30) : 0) + sh);
      if (H.act === 'cut' && u < 0.12) box(g, 23, 0, y0, 180, h); else if (H.act === 'cut' && u < 0.4) { line(g, 23, 20, cy + 62, 165, cy + 14, 4); line(g, 19, 20, cy + 66, 165, cy + 18, 2); }
      if (dy > 40 && u < 5) { i = Math.round(((u * 1.5) % 1) * 30); g.fillStyle = hex(28); oval(g, 27, 90, cy + 66, 14 + i, 5 + i * 0.4); oval(g, 1, 90, cy + 66, 12 + i, 4 + i * 0.4); }
      g.restore();
    };
  }
  function rowUnder(D) { return function (g) { var L = R.Engine.lay; box(g, 1, 0, L.arenaY, 180, 25); row(g, D.mem, L.arenaY + 16, D.mem.lit); }; }
  function screens(D) { var h = hold(D), r = rowUnder(D); D.under = function (g, H) { if (D.mem.far) D.mem.far(g, H, D.clock - D.mem.farAt); else { h(g); if (!D.mem.full) r(g); } }; }
  function* show(D, f) { D.line(null); D.mem.hold = null; D.mem.far = f; D.mem.farAt = D.clock; D.wide(true); yield 0.05; }

  // ---------------------------------------------------------------- the lake from afar, and small people on it
  var FO = { flip: false, alpha: 1 }, WHO = { p: 'ash7', r: 'k9', x: 'k4' };
  function man(g, x, y, who, o) {      // the game's own bodies, feet at x, y. o: step (walking since), look -1 | 1, clip and f (one frame held)
    var w = WHO[who], c = o.clip || (o.step ? 'walk' : 'idle'), d = R.Art.anim(w, c), t; if (!d) return; t = (o.step || 0) * 1000; FO.flip = o.look === -1;
    R.Art.fighter(g, w, c, o.f !== undefined ? o.f : R.Art.frameAt(d, d.total ? t % d.total : 0), Math.round(x), Math.round(y), FO);
  }
  function lake(g, H, t, dawn, holeX) {
    var y = Math.round(H * 0.42), i, x; box(g, 1, 0, 0, 180, H); for (i = 0; i < 26; i++) box(g, i % 4 ? 5 : 8, (i * 71) % 180, (i * 47) % Math.max(1, y - 24), 1, 1);
    if (dawn > 0) { box(g, 29, 0, y - 26 * dawn, 180, 26 * dawn); box(g, 17, 0, y - 15 * dawn, 180, 15 * dawn); box(g, 20, 0, y - 6 * dawn, 180, 6 * dawn); }
    for (i = 0; i < 30; i++) { x = 4 + (i * 13) % 11; box(g, 2, i * 6, y - x, 7, x); }
    box(g, 26, 0, y, 180, H - y); box(g, 27, 0, y, 180, 1); for (i = 0; i < 16; i++) line(g, i % 4 ? 27 : 28, (i * 67) % 180, y + 8 + (i * 29) % (H - y), (i * 67) % 180 + 18 + i, y + 8 + (i * 29) % (H - y) + (i % 3 - 1) * 3, 1);
    if (holeX) { oval(g, 28, holeX, y + 100, 27, 9); oval(g, 27, holeX, y + 101, 25, 8); oval(g, 1, holeX, y + 102, 23, 7); } return y + 100;
  }

  // ---------------------------------------------------------------- his finishing blows on you
  // Strike, 21 s: he cuts the cord at once, and then spends the rest of it trying to catch the end. Seen from under the ice
  function killS(g, H, t) {
    var z = 1 - sm(t, 1, 20) * 0.86, cy = Math.round(H * (0.30 - sm(t, 1, 20) * 0.12)), r = Math.round(86 * z), i, k, a, ex, ey, hx, hy, reach;
    box(g, 1, 0, 0, 180, H); oval(g, 26, 90, cy, r + 8, (r + 8) * 0.8); oval(g, 27, 90, cy, r, r * 0.8); if (t < 17.5) oval(g, 28, 90, cy, r * 0.8, r * 0.6);
    for (i = 0; i < 22; i++) { k = (t * (6 + i % 5) + i * 31) % (H + 10); box(g, i % 3 ? 27 : 28, (i * 43) % 180 + Math.sin(t + i) * 3, H - k, 1 + (i % 2), 1 + (i % 2)); }
    box(g, 1, 90 - 20 * z, cy - r * 0.8, 40 * z, 20 * z); oval(g, 1, 90, cy - r * 0.42, 13 * z, 15 * z);                      // his head and shoulders against the light
    a = t < 3.2 ? 0 : t < 16 ? Math.pow(Math.abs(Math.sin((t - 3.2) * 0.735)), 0.6) : 0.75; reach = 12 + a * 62; ex = 90 + Math.sin(t * 0.9) * 26 * z; ey = cy + (r * 0.5 + 16 + t * 6.5 * (0.4 + z * 0.6)); hx = 90 + (ex - 90) * a * 0.8; hy = cy - r * 0.2 + reach * z;
    line(g, 1, 90, cy - r * 0.3, hx, hy, Math.max(2, Math.round(9 * z))); for (i = -2; i < 3; i++) line(g, t > 16 ? 9 : 10, hx, hy, hx + i * 4 * z, hy + (11 - Math.abs(i) * 2) * z, Math.max(1, Math.round(3 * z)));
    for (i = 0; i < 40; i++) { k = i / 40; box(g, i % 5 ? 18 : 19, ex + Math.sin(k * 7 + t * 1.6) * 9 * (1 - k * 0.4) + (90 - ex) * k * k, ey + k * (H - ey), 2, Math.ceil((H - ey) / 40) + 1); }
    if (t > 19.6) box(g, 1, 0, 0, 180, H * sm(t, 19.6, 21));
  }
  // Guard, 24 s: he carries you all the way to the shore, stops one step before it, looks at his hand, and carries you back
  function killG(g, H, t) {
    var y = lake(g, H, t, 0, 34), out = sm(t, 2.6, 9.4), back = sm(t, 14.2, 20.4), way = out - back, x = 66 + 72 * way, mv = t > 2.6 && t < 9.4 || t > 14.2 && t < 20.4, fy = y - 44 * way, low = sm(t, 21, 23), d = back > 0 ? -1 : 1, i;
    for (i = 0; i < 9; i++) box(g, 2 + i % 2, 146 - i * 2, y - 66 + i * 3, 40 + i * 2, 3); box(g, 1, 158, y - 92, 20, 26); box(g, 2, 155, y - 96, 26, 5); box(g, 21, 165, y - 84, 5, 7);     // the shore, a house, a lit window
    for (i = 0; i < 12; i++) if (out * 12 > i) box(g, 28, 62 + i * 6.4, y + 1 - i * 3.7, 3, 1);                                              // the way there stays in the frost
    if (t < 2.6) { box(g, 13, 38, y - 1 - sm(t, 0.6, 2.4) * 7, 4, 9); man(g, 66, y, 'r', { look: -1, clip: 'low', f: 1 }); return; }
    if (low === 0) { man(g, x + d * 2, fy - 13, 'p', { look: -d, clip: 'tumble', f: 2 }); man(g, x, fy, 'r', { step: mv ? t : 0, look: d }); if (t > 10.6 && t < 13.6) { small(g, t > 12.4 ? 'c' : 'o', x + 12, fy - 44, t > 12.4 ? 19 : 23); } }
    else { man(g, 66, y, 'r', { look: -1, clip: 'low', f: 1 }); if (low < 1) { g.save(); g.beginPath(); g.rect(0, 0, 180, y + 6); g.clip(); man(g, 44 - low * 8, y - 4 + low * 34, 'p', { look: 1, clip: 'tumble', f: 2 }); g.restore(); } }
    if (t > 22.6) { i = (t - 22.6) * 14; oval(g, 27, 34, y + 2, Math.min(21, i), Math.min(6, i * 0.3)); oval(g, 1, 34, y + 2, Math.min(19, i - 2), Math.min(5, i * 0.25)); }
  }
  // Feint, 25 s: he sets you on your feet and lets you go. You walk towards the morning until the cord runs out
  function killF(g, H, t) {
    var w = sm(t, 4, 18.6), y = lake(g, H, t, sm(t, 5, 17), 62), x = 88 + 62 * w, fy = y - 72 * w, back = t > 20.2 ? Math.pow(Math.min(1, (t - 20.2) / 1.5), 2) : 0, i, k, sag, x1, y1;
    x1 = x + (62 - x) * back; y1 = fy + (y + 8 - fy) * back; man(g, 22, y + 2, 'r', t > 18.6 ? { look: 1, clip: 'low', f: 1 } : { look: 1 });
    sag = t < 18.6 ? (1 - w) * 16 + 2 : 0; if (t < 21.7) for (i = 0; i <= 70; i++) { k = i / 70; box(g, t > 18.6 && Math.floor(t * 12) & 1 ? 19 : 18, 32 + (x1 - 34) * k, y - 17 + (y1 - y) * k + Math.sin(k * Math.PI) * sag + (t > 18.6 && t < 20 ? Math.sin(i + t * 60) * 0.7 : 0), 2, 1); }
    if (back < 0.97) { g.save(); g.beginPath(); g.rect(0, 0, 180, y + 7); g.clip(); if (back) man(g, x1, y1, 'p', { look: 1, clip: 'tumble', f: 2 }); else if (t < 2) man(g, x, fy + 0, 'p', { look: -1, clip: 'low', f: 0 }); else man(g, x, fy, 'p', { step: t > 4 && t < 18.6 ? t : 0, look: t > 19.2 ? -1 : 1 }); g.restore(); }
    if (t > 21.7) { i = (t - 21.7) * 12; oval(g, 28, 62, y + 2, Math.min(21, i), Math.min(6, i * 0.35)); oval(g, 1, 62, y + 2, Math.min(19, i - 1), Math.min(5, i * 0.3)); }
  }
  function* watch(D, f, sec, cues) { var i, t = 0; yield* show(D, f); D.line(null); for (i = 0; i < cues.length; i++) { yield* D.wait(cues[i][0] - t); t = cues[i][0]; if (cues[i][1]) D.sfx(cues[i][1], cues[i][2]); } yield* D.wait(sec - t); }
  var KILL = {
    S: function* (D) { yield* watch(D, killS, 21, [[0.1, 'cut_big'], [0.6, 'splash'], [3.8, 'plash'], [8, 'plash', { rate: 0.8 }], [12.3, 'plash', { rate: 0.6 }], [16.5, 'silence'], [19.6, 'bell_far']]); yield* D.end('IT WAS QUICK', 'He cut the cord at once. Then he spent the night trying to catch the end of it.', 19); },
    G: function* (D) { yield* watch(D, killG, 24, [[0.6, 'splash'], [3, 'step'], [4.6, 'step'], [6.2, 'step'], [7.8, 'step'], [9.4, 'silence'], [14.6, 'step'], [16.2, 'step'], [17.8, 'step'], [19.4, 'step'], [22.8, 'plash']]); yield* D.end('ONE STEP FROM THE SHORE', 'He carried you all that way. He meant every step of it, both ways.', 28); },
    F: function* (D) { yield* watch(D, killF, 25, [[0.6, 'splash'], [4.5, 'step'], [7, 'step'], [10, 'step'], [13, 'step'], [16, 'step'], [18.6, 'string'], [20.2, 'yank'], [21.7, 'splash'], [23, 'bell_far']]); yield* D.end('HE LET YOU GO', 'As far as the cord went.', 30); }
  };

  // ---------------------------------------------------------------- your last blow
  function walk(both) {
    return function (g, H, t) {
      var y = lake(g, H, t, sm(t, 0, 9), 36), w = sm(t, 0.5, 11), x = 78 + 76 * w, fy = y - 66 * w, i; for (i = 0; i < 12; i++) if (w * 12 > i) box(g, 28, 74 + i * 6.4, y + 1 - i * 5.5, 3, 1);
      if (both) { man(g, x - 30, fy + 8, 'r', { step: t + 0.3, look: 1 }); for (i = 0; i <= 24; i++) box(g, 18, x - 24 + i, fy - 12 + 4 * (1 - i / 24) + Math.sin(i / 24 * Math.PI) * 9, 1, 1); } else for (i = 0; i < 6; i++) if (t < 2 + i * 1.3) small(g, i < 4 ? 'o' : 'c', 14 + i * 11, y + 22 + sm(t, 1.2 + i * 1.3, 2 + i * 1.3) * 6, 28);
      man(g, x, fy, 'p', { step: t, look: 1 });
    };
  }
  function stranger(g, H, t) {
    var y = lake(g, H, t, 1, 0), s = sm(t, 5.6, 6.4) * 14 + sm(t, 7.6, 8.3) * 16, u = sm(t, 1, 1.8), i; man(g, 58, y, 'p', { look: 1 }); man(g, 118 + s, y, 'x', { look: -1, step: s > 0 && t < 8.4 ? t : 0 });
    if (u > 0) { line(g, 14, 63, y - 20, 63 + 13 * u, y - 21, 3); box(g, 12, 63 + 13 * u, y - 22, 4, 4); for (i = 0; i < 40; i++) box(g, 18, 62 + 13 * u - i * 2, y - 17 + Math.min(i, 14) + (i % 7 === 0 ? 1 : 0), 2, 1); }      // the cord still hangs from your wrist, and leads out of the picture
  }
  function* last(D, m) {
    var M = D.mem, open, n = M.open + M.shut; M.full = true; D.wide(true); M.hold = M.hold || { top: 'p', n: 0, t0: D.clock - 1 }; D.line(null);
    if (m === 'S') { M.hold.act = 'sink'; M.hold.at = D.clock; D.sfx('cut_big'); yield 0.7; D.sfx('silence'); yield 4; yield* show(D, walk(false)); yield* D.wait(11); yield* D.end('NOBODY OWES ANYBODY', 'You did it openly, with him watching. You walk home alone.', 19); return; }
    if (m === 'F') { M.hold.act = 'spare'; M.hold.at = D.clock; yield* D.say('HE BELIEVES YOU.', 10, 1.8); M.hold = { top: 'p', n: M.hold.n, t0: D.clock - 1, act: 'cut', at: D.clock }; D.sfx('final_blow'); yield 2; yield* show(D, stranger); yield* D.wait(9.6); yield* D.end('THE NEXT ONE LOOKS AT YOUR HAND', 'And steps back.', 30); return; }
    yield* D.say('YOU REACH. HE LOOKS AT YOUR HAND.', 10, 2.4); D.line('OPEN ' + M.open + '   CLOSED ' + M.shut, 9); D.sfx('hunt_heart'); yield 1.6;
    open = M.force !== undefined ? M.force : !n || Math.random() * n < M.open;
    if (open) { M.hold.act = 'spare'; M.hold.at = D.clock; D.sfx('heal'); D.line('HE TAKES IT.', 23); yield 1.6; D.line(null); yield* show(D, walk(true)); yield* D.wait(11); yield* D.end('TWO MEN WALK OFF THE ICE', 'The cord is slack. ' + (M.shut ? 'It could have gone the other way.' : 'No closed hand was left.'), 23); return; }
    M.hold.act = 'shut'; M.hold.at = D.clock; D.sfx('eye_shut'); D.line('IT IS A CLOSED ONE.', 19); yield 4.6; yield* D.end('YOU MEANT IT', 'It was worth nothing. He still had ' + M.shut + (M.shut === 1 ? ' closed hand' : ' closed hands') + ' of yours.', 28);
  }

  // ---------------------------------------------------------------- the fight
  function ice(g, t, cam, o) {
    var f = o.floorY, i, x, W2 = g.canvas.width, y = f - 34; box(g, 1, 0, 0, W2, f + 200); for (i = 0; i < 40; i++) box(g, i % 4 ? 5 : 8, (i * 71) % W2, (i * 47) % Math.max(1, y - 20), 1, 1);
    for (i = 0; i * 6 < W2; i++) { x = 4 + (i * 13) % 11; box(g, 2, i * 6, y - x, 7, x); }
    box(g, 26, 0, y, W2, 300); box(g, 27, 0, y, W2, 1); for (i = 0; i < 26; i++) line(g, i % 4 ? 27 : 28, (i * 67) % W2, y + 5 + (i * 29) % 110, (i * 67) % W2 + 16 + i, y + 5 + (i * 29) % 110 + (i % 3 - 1) * 3, 1);
    for (i = 0; i < 6; i++) { x = Math.round(W2 / 2 - 66 + i * 26); oval(g, 1, x + 3, f + 24, 9, 5); small(g, i < 4 ? 'o' : 'c', x, f + 21 + Math.round(Math.sin(t * 1.1 + i)), 28); }      // six hands under the ice
  }
  function set(D) { var M = D.mem; D.st.setArena({ style: 1, o: {}, bounds: [-60, 240], opts: { pwho: 'ash7', who: 'k9', souls: 20, k: 0 }, back: ice }); D.st.setWheel(null); M.open = OPEN; M.shut = SHUT; M.lit = -1; M.p = M.r = 0; M.see = [1, 1, 1]; screens(D); stat(D); }
  function stat(D) { D.status = 'YOUR CUT ' + CUT[D.mem.p] + '   HIS CUT ' + CUT[D.mem.r]; }
  function* intro(D) {
    set(D); yield* show(D, function (g, H, t) { var y = lake(g, H, t, 0, 90); man(g, 142, y - 2, 'r', { look: -1 }); line(g, 9, 137, y - 22, 128, y - 23, 3); box(g, 10, 125, y - 24, 4, 4); man(g, 8 + sm(t, 0, 3) * 30, y, 'p', { step: t < 3 ? t : 0, look: 1 }); row(g, D.mem, y + 30, -1); });
    D.sfx('gust'); yield* D.say('SIX TIMES YOU HELD OUT YOUR HAND TO A BEATEN MAN.', 10, 3.6); yield* D.say('FOUR TIMES YOU MEANT IT. TWICE YOU DID NOT.', 10, 3.4); yield* D.say('NOW HE HAS ALL SIX. HE DOES NOT KNOW WHICH ONE HE WILL HOLD OUT TO YOU.', 28, 4.4);
    D.mem.far = null; D.wide(false); D.line(null); yield 0.4;
  }
  function mind(D, tell) {      // how you have answered his stances so far (beat it, copy it, the third) against what he plays now
    var s = D.mem.see, k, i, u = Math.random() * (s[0] + s[1] + s[2]), B = R.Tale.BEATS, X = R.Tale.LOSES; for (i = 0; i < 2 && (u -= s[i]) > 0; i++) { /* drawn by weight */ } k = i === 0 ? X[tell] : i === 1 ? tell : B[tell]; return Math.random() < 0.6 ? X[k] : 'SGF'[Math.floor(Math.random() * 3)];
  }
  function* mine(D) {      // you hold him
    var M = D.mem, c = CUT[M.p], end = D.hp.r <= c, m; M.hold = { top: 'p', n: M.p, t0: D.clock }; D.sfx('crack'); D.sfx('splash'); yield 0.5;
    if (end) { m = yield* D.ask({ line: 'THE LAST HAND. THIS ONE DECIDES WHO YOU ARE.', col: 23, near: true, tag: { S: 'CUT HIM', G: 'MEAN IT', F: 'PRETEND' } }); yield* last(D, m); return true; }
    if (!M.told) { M.told = 1; yield* D.say('YOU HOLD HIM. EVERY TIME YOU SPARE HIM, YOUR NEXT CUT GOES DEEPER.', 10, 4); }
    m = yield* D.ask({ line: M.p ? 'ANY CUT EMPTIES BOTH CORDS.' : 'CUT NOW, OR PULL HIM OUT?', only: 'SG', tag: { S: 'CUT ' + c, G: 'THEN ' + CUT[M.p + 1] } }); M.hold.at = D.clock;
    if (m === 'S') { M.hold.act = 'cut'; D.sfx('cut_big'); D.hp.r -= c; M.shut++; D.line('-' + c + '. HE KEEPS THAT HAND. CLOSED.', 19); M.p = M.r = 0; } else { M.hold.act = 'spare'; D.sfx('string'); M.p++; M.open++; D.line('HE THANKS YOU. NEXT CUT: ' + CUT[M.p], 28); }
    stat(D); yield 1.9; M.hold = null; return false;
  }
  function* his(D, rm) {      // he holds you, and draws blind
    var M = D.mem, c = CUT[M.r], n = M.open + M.shut, i, k, shut; M.hold = { top: 'r', n: M.r, t0: D.clock }; D.sfx('crack'); D.sfx('splash'); yield 0.5; D.line(M.told2 ? 'HE LOOKS AT HIS HAND.' : 'HE HOLDS YOU. HE REACHES FOR ONE OF YOUR HANDS, BLIND.', 10); M.told2 = 1; k = Math.floor(Math.random() * n);
    for (i = 0; n && i < 9; i++) { M.lit = i === 8 ? k : (k + 8 - i + n * 9) % n; D.sfx('tick'); yield 0.1 + i * 0.035; } yield 0.5; shut = n > 0 && k >= M.open; M.hold.at = D.clock;
    if (shut) { M.hold.act = 'cut'; M.shut--; D.sfx('cut_big'); D.hp.p = Math.max(0, D.hp.p - c); D.line('CLOSED. -' + c, 19); M.p = M.r = 0; } else { M.hold.act = 'spare'; if (n) M.open--; M.r = Math.min(CUT.length - 1, M.r + 1); D.sfx('heal'); D.line('OPEN. HE PULLS YOU OUT. HIS NEXT CUT: ' + CUT[M.r], 28); }
    stat(D); yield 1.9; M.lit = -1; M.hold = null; if (D.hp.p <= 0) { yield* KILL[rm](D); return true; } return false;
  }
  function* fight(D) {
    var M = D.mem, tell, m, rm, w, first = true; yield* intro(D);
    for (;;) {
      tell = 'SGF'[Math.floor(Math.random() * 3)]; rm = first ? tell : mind(D, tell); D.line(first ? 'HE SHOWS A STANCE.' : null, 9); yield* D.tell(tell);
      m = yield* D.ask({ line: first ? 'STRIKE BEATS FEINT, FEINT BEATS GUARD, GUARD BEATS STRIKE.' : 'HE SHOWS ' + R.Tale.WORD[tell] + '. IS IT TRUE?', col: 9 }); first = false; D.line(null);
      M.see = M.see.map(function (x) { return x * 0.8; }); M.see[m === R.Tale.LOSES[tell] ? 0 : m === tell ? 1 : 2]++;
      w = yield* D.blow(m, rm, { p: m === rm ? 1 : 0, r: m === rm ? 1 : 0 });
      if (!w) { if (D.hp.p <= 0) { yield* KILL[rm](D); return; } if (D.hp.r <= 0) D.hp.r = 1; D.line('THE ICE CRACKS UNDER BOTH.', 9); yield 0.7; continue; }
      if (w === 'p' ? yield* mine(D) : yield* his(D, rm)) return;
    }
  }
  function part(f) { return function* (D) { set(D); yield* f(D); }; }
  R.Tale.add('savior', {
    act: 4, name: 'THE OPEN HAND', what: 'IDEA', music: null, hp: HP, script: fight,
    parts: {
      intro: intro, kill_S: part(KILL.S), kill_G: part(KILL.G), kill_F: part(KILL.F),
      end_S: part(function (D) { D.mem.hold = { top: 'p', n: 3, t0: D.clock }; return last(D, 'S'); }), end_F: part(function (D) { D.mem.hold = { top: 'p', n: 3, t0: D.clock }; return last(D, 'F'); }),
      end_G: part(function (D) { D.mem.hold = { top: 'p', n: 3, t0: D.clock }; D.mem.force = true; D.mem.shut = 0; return last(D, 'G'); }), end_G0: part(function (D) { D.mem.hold = { top: 'p', n: 3, t0: D.clock }; D.mem.force = false; return last(D, 'G'); })
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
