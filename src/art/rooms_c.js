// SHOW ME MY RIVAL - rooms 4 and 5 (ROOMS.md section 3): the Draught and the Wake.
//
//   draught  a high gallery with its great window torn out: night sky, far peaks, a city far below.
//            Banners, chains, flames, leaves and streaks all read one smoothed wind.
//   wake     a funeral: the shrouded body, three tapers for the three ghosts, votive racks, lilies, kneeling mourners
//            in the player's hood, crows on the beam.
//
// How it is built: static layers are indexed images baked once and drawn with their own parallax factor; the floor is
// cut in strips so it slides like ground in perspective. Cloth and flames are baked per (lean, phase) the first time
// that pose is seen. Rows are measured from the feet line: fy = 0 is o.floorY, negative is up.
// Pixel rows: '.' = transparent, '1'-'9' = palette 1-9, 'a'-'v' = palette 10-31.
(function (R) {
  'use strict';

  var Pix = R.Pix, P = R.Pal.hex, PAD = 72, LW = 180 + PAD * 2, UP = 206, DOWN = 56;

  // ---- shared helpers --------------------------------------------------------------------------
  function h32(x, y, s) {
    var n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return (n ^ (n >>> 16)) >>> 0;
  }
  function rnd(x, y, s) { return h32(x, y, s) / 4294967296; }
  var B4 = [0, 2, 3, 1];
  function dth(x, y, lv) { return B4[((y & 1) << 1) | (x & 1)] < lv; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, n) { v %= n; return v < 0 ? v + n : v; }
  function num(v) { return v > 0 || v < 0 ? +v : 0; }
  function bake(img) { return typeof document === 'undefined' ? null : Pix.toCanvas(img); }
  function noise(x, s) { var i = Math.floor(x), f = x - i; f = f * f * (3 - 2 * f); return rnd(i, 0, s) * (1 - f) + rnd(i + 1, 0, s) * f; }
  // A wide layer. fn(x, fy) -> palette index, x in world px (0..180 is the screen at cam 0).
  function layer(up, down, fn) {
    var img = Pix.make(LW, up + down), x, y;
    if (fn) for (y = 0; y < up + down; y++) for (x = 0; x < LW; x++) img.d[y * LW + x] = fn(x - PAD, y - up) || 0;
    return { img: img, up: up, cv: null };
  }
  function px(l, x, fy, c) { Pix.set(l.img, x + PAD, fy + l.up, c); }
  function box(l, x, fy, w, h, c) { Pix.fill(l.img, x + PAD, fy + l.up, w, h, c); }
  function at(l, x, fy) { return Pix.get(l.img, x + PAD, fy + l.up); }
  function stamp(l, im, x, fy, flip) { Pix.blit(l.img, im, x + PAD, fy + l.up, flip); }
  function done(l) { l.cv = bake(l.img); return l; }
  function show(g, l, f, cx, fy) { if (l.cv) g.drawImage(l.cv, -PAD - Math.round(cx * f), fy - l.up); }
  function rect(g, x, y, w, h, c) { g.fillStyle = P[c]; g.fillRect(x, y, w, h); }
  // Vertical ramp through [fy, colour] stops with 2x2 dither between them.
  function ramp(stops, x, fy) {
    var i = 0, a, b;
    while (i < stops.length - 2 && fy >= stops[i + 1][0]) i++;
    a = stops[i]; b = stops[i + 1];
    return dth(x, fy, Math.floor(clamp((fy - a[0]) / (b[0] - a[0]), 0, 1) * 4.99)) ? b[1] : a[1];
  }
  // Flagstones from the back edge of the floor to the bottom, in strips that slide faster the nearer they are.
  var STRIPS = [[-13, 4, 0.66], [-9, 4, 0.76], [-5, 5, 0.88], [0, 6, 1], [6, 8, 1.1], [14, 10, 1.22], [24, 32, 1.36]];
  function floorLayer(cols) {
    return done(layer(13, DOWN, function (x, fy) {
      var i = 0, s, c, e, w;
      while (i < 6 && fy >= STRIPS[i + 1][0]) i++;
      s = STRIPS[i]; c = cols[i]; w = 14 + i * 4; e = wrap(x + i * 9 + (i & 1) * 7, w);
      if (fy === s[0]) return c[2];
      if (e === 0 && i < 6) return c[0];
      return rnd(Math.floor((x + i * 9 + (i & 1) * 7) / w), i, 31) < 0.28 ? c[0] === 1 ? 1 : c[3] || c[1] : c[1];
    }));
  }
  function showFloor(g, l, cx, fy) {
    var i, s, w = 180;
    if (l.cv) for (i = 0; i < STRIPS.length; i++) {
      s = STRIPS[i];
      g.drawImage(l.cv, clamp(PAD + Math.round(cx * s[2]), 0, LW - w), s[0] + 13, w, s[1], 0, fy + s[0], w, s[1]);
    }
  }

  // ---- flames: baked by (size, lean, flicker). lean -8..8, 8 = blown flat -------------------------
  var FL = [];
  function flameCv(size, lean, fr) {
    var key = (size * 17 + lean + 8) * 3 + fr, im, pass, s, u, a, x, y, len, w, k, wd;
    if (FL[key] !== undefined) return FL[key];
    im = Pix.make(33, 25); len = [4, 6, 9, 13][size] - (fr === 1 ? 1 : 0) + Math.abs(lean) * 0.3 * (size + 1) / 3;
    wd = [0.9, 1.2, 1.75, 2.5][size];
    for (pass = 0; pass < 3; pass++) {
      x = 16.5; y = 18.5;
      for (s = 0; s < len; s += 0.4) {
        k = s / len;
        if (pass && (k > (pass === 1 ? 0.8 : 0.5) || k < 0.08)) { a = 0; } else {
          w = wd * (k < 0.3 ? 0.65 + k * 1.2 : (1 - k) / 0.7) * (pass === 0 ? 1 : pass === 1 ? 0.62 : 0.3);
          a = lean * 0.185;
          for (u = -w; u <= w; u += 0.4) Pix.set(im, Math.floor(x + u * Math.cos(a)), Math.floor(y + u * Math.sin(a)), pass === 0 ? (k > 0.72 ? 20 : 21) : pass === 1 ? 22 : 23);
        }
        a = lean * 0.185 * Math.min(1, 0.45 + k) + (fr - 1) * 0.16 * k * (lean ? 1.4 : 1);
        x += Math.sin(a) * 0.4; y -= Math.cos(a) * 0.4;
      }
    }
    return (FL[key] = bake(im));
  }
  function flick(t, i) { return h32(i, Math.floor(t / (0.11 + (h32(i, 7, 3) % 7) * 0.011)), 5) % 3; }
  // x, y = the pixel just above the wick
  function flame(g, x, y, size, lean, t, i) {
    var cv = flameCv(size, clamp(Math.round(lean * 8), -8, 8), flick(t, i));
    if (cv) g.drawImage(cv, x - 16, y - 18);
  }
  function halo(r, c1, c2) {                                 // sparse dithered disc of light
    var im = Pix.make(r * 2 + 1, r * 2 + 1), x, y, d;
    for (y = -r; y <= r; y++) for (x = -r; x <= r; x++) {
      d = Math.sqrt(x * x + y * y) / r;
      if (d < 0.5 ? dth(x + r, y + r, 2) : d < 1 && dth(x + r, y + r, 1)) Pix.set(im, x + r, y + r, d < 0.5 ? c1 : c2);
    }
    return bake(im);
  }

  // ---- fighters the room draws itself: a = one of the stage's actors ---------------------------------
  function frameOf(a) {
    var d = a.def, t = a.t, n = a.f1 - a.f0 + 1, F = R.Art.frameAt;
    if (a.seg > 0) return a.f0 + Math.min(n - 1, Math.floor(n * t / (a.seg * 1000)));
    if (t < d.total) return F(d, t);
    if (d.loopFrom && d.tail > 0) return F(d, d.total - d.tail + (t - d.total) % d.tail);
    return d.loop ? F(d, t % d.total) : d.n - 1;
  }
  var PO = { flip: false, alpha: 1, mask: undefined };
  function person(g, who, clip, f, x, y, flip, alpha, mask) { PO.flip = flip; PO.alpha = alpha; PO.mask = mask || undefined; R.Art.fighter(g, who, clip, f, x, y, PO); }

  // ==============================================================================================
  // DRAUGHT
  // ==============================================================================================
  var D = null;
  // One smoothed wind. w = lean of light things, wb = cloth, wc = chain (each lags more), ph = distance blown, fl = flutter
  var Wd = { t: -1, w: 0, wb: 0, vb: 0, wc: 0, vc: 0, ph: 0, fl: 0, lit: [1, 1, 1, 1, 1, 1] };
  // How much wind is held, 0 to 6. o.out: the count an ending asks for.
  function potOf(o) { return clamp(o.out !== undefined ? num(o.out) : o.pot === undefined ? num(o.count) * 2 : num(o.pot), 0, 6); }
  function windStep(t, o) {
    // It blows from whoever holds it (o.side: where the Rival stands). o.blow: a blow sends it that way instead.
    var gust = clamp(num(o.gust), 0, 1), wind = clamp(num(o.wind), -1, 1), pot = potOf(o);
    var dir = (num(o.blow) || wind * (o.side || 1)) < 0 ? -1 : 1, to = dir * (Math.abs(wind) * (0.16 + pot * 0.11) * (1 - gust) + gust), dt = t - Wd.t, i, n, h, want;
    var snap = Wd.t < 0 || dt < 0 || dt > 0.5;
    if (dt === 0) return;
    Wd.t = t;
    if (snap) { Wd.w = Wd.wb = Wd.wc = to; Wd.vb = Wd.vc = 0; dt = 0; if (!Wd.ph) Wd.ph = 40; }
    n = Math.max(1, Math.ceil(dt / 0.02)); h = dt / n;
    for (i = 0; i < n; i++) {
      Wd.w += (to - Wd.w) * Math.min(1, h * 9);
      Wd.vb += ((to - Wd.wb) * 46 - Wd.vb * 8) * h; Wd.wb += Wd.vb * h;
      Wd.vc += ((to * 0.85 - Wd.wc) * 26 - Wd.vc * 3.4) * h; Wd.wc += Wd.vc * h;
    }
    Wd.ph += dt * (Wd.w * 120 + (gust > 0.05 ? dir * gust * 160 : 0));
    Wd.fl += dt * (0.7 + Math.abs(Wd.w) * 2.6);
    for (i = 0; i < 6; i++) {                                 // one candle for each breath held: yours go out from the left, its from the right
      want = (wind < 0 ? 5 - i : i) < Math.floor(pot + 0.01) ? 0 : 1;
      Wd.lit[i] = snap ? want : clamp(Wd.lit[i] + (want > Wd.lit[i] ? 1 : -1) * dt * 5, 0, 1);
    }
  }

  // ---- the torn wall: one decision per stone, so every break follows the masonry -------------------
  var BW = 13, BH = 7;
  function stoneOut(n, k) {                                   // is block n of course k missing?
    var x = n * BW + (k & 1) * 6 + 6, fy = -k * BH - 4, j = rnd(n, k, 41) - 0.5, dx = x - 90, dy = fy + 62;
    if (fy > -13) return false;
    if (fy > -62) return Math.abs(dx) < 62 + j * 12 && fy < -17 + (rnd(n, 3, 42) - 0.5) * 12;
    return Math.sqrt(dx * dx + dy * dy * 0.92) < 62 + j * 13 || (dx > -6 && dx < 44 && fy < -96 && fy > -150 && Math.abs(dx - 18) < 26 + (fy + 96) * 0.3 + j * 8);
  }
  function wallPx(x, fy) {
    var k = Math.floor((-fy - 1) / BH), ry = (-fy - 1) % BH, xo = x - (k & 1) * 6, n = Math.floor(xo / BW), rx = xo - n * BW, c, d;
    if (stoneOut(n, k)) return 0;
    c = rnd(n, k, 43) < 0.16 ? 4 : 3;
    if (fy < -120) c = 2 + (c === 4 ? 1 : 0);
    if (ry === 0 || rx === 0) c = 2;
    d = Math.sqrt((x - 90) * (x - 90) + (fy + 62) * (fy + 62) * 0.92);
    if (fy < -62 ? d < 74 : Math.abs(x - 90) < 74) {          // the moulded frame of the window that stood here
      d = fy < -62 ? d : Math.abs(x - 90);
      c = d > 72 ? 2 : d > 70 ? 5 : ry === 0 ? 3 : d > 64 ? 4 : 5;
    }
    // cold light catches the broken faces
    if (rx === 0 && stoneOut(n - 1, k)) c = 7;
    else if (rx === BW - 1 && stoneOut(n + 1, k)) c = 7;
    else if (ry === BH - 1 && k < 25) { d = Math.floor((x - ((k + 1) & 1) * 6) / BW); if (stoneOut(d, k + 1)) c = fy > -40 ? 8 : 6; }
    else if (ry === 0 && k > 0) { d = Math.floor((x - ((k - 1) & 1) * 6) / BW); if (stoneOut(d, k - 1)) c = 1; }
    return c;
  }
  var SKY = [[-206, 1], [-176, 2], [-146, 2], [-122, 26], [-98, 26], [-80, 27], [-60, 27], [-46, 28], [60, 28]];
  var SKYF = [[-206, 26], [-160, 26], [-130, 27], [-100, 27], [-76, 28], [-56, 28], [-40, 9], [60, 9]];
  function ridge(x, s, amp, step) { return noise(x / step + 50, s) * amp + noise(x / (step * 0.42) + 50, s + 1) * amp * 0.45 + noise(x / (step * 0.16) + 50, s + 2) * amp * 0.16; }
  var CLW = 360;
  // A strip of wind-torn cloud, lit from under by the horizon; tiles at CLW.
  function cloudStrip(h, n, seed, cols) {
    var im = Pix.make(CLW, h), i, j, x, y, cx, cy, rx, ry, m = new Uint8Array(CLW * h), xx, q, k;
    for (i = 0; i < n; i++) {
      q = (i + rnd(i, 1, seed) * 0.7) * CLW / n; k = h * (0.3 + 0.4 * rnd(i, 2, seed));
      for (j = 0; j < 9; j++) {
        cx = q + (j - 4) * 9 + rnd(i, j + 9, seed) * 8; cy = k + (rnd(i, j + 20, seed) - 0.5) * 5 + Math.abs(j - 4) * 0.4;
        rx = 9 + rnd(i, j + 40, seed) * 11; ry = (4.6 - Math.abs(j - 4) * 0.8) * (0.6 + rnd(i, j + 60, seed) * 0.7) * h / 30 + 0.8;
        for (y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(h - 1, cy + ry); y++) for (x = Math.floor(cx - rx); x <= cx + rx; x++) {
          if ((x - cx) * (x - cx) / rx / rx + (y - cy) * (y - cy) / ry / ry < 1) { xx = wrap(x, CLW); m[y * CLW + xx] = 1; }
        }
      }
    }
    for (y = 0; y < h; y++) for (x = 0; x < CLW; x++) {
      if (!m[y * CLW + x]) continue;
      for (i = 0; y + i + 1 < h && m[(y + i + 1) * CLW + x]; i++);        // rows of cloud below this pixel
      im.d[y * CLW + x] = i < 1 ? cols[2] : i < 3 ? (dth(x, y, 2) ? cols[2] : cols[1]) : i < 5 ? cols[1] : i < 7 && dth(x, y, 2) ? cols[1] : cols[0];
    }
    return bake(im);
  }
  function showCloud(g, cv, off, y) {
    var x = -Math.floor(wrap(off, CLW));
    if (!cv) return;
    g.drawImage(cv, x, y);
    if (x + CLW < 180) g.drawImage(cv, x + CLW, y);
  }

  // ---- cloth: baked by (kind, lean -8..8, phase 0..7) ----------------------------------------------
  // [half width, length, shades dark..light, trim, mark, seed]
  var CLOTH = [[7, 58, [16, 17, 18], 24, 25, 3], [8, 66, [15, 14, 13], 12, 11, 8], [11, 88, [1, 1, 2], 1, 0, 5], [3, 24, [16, 17, 17], 17, 0, 6]];
  var CX = 92, CY = 78, CWID = 184, CHGT = 176, CB = [];
  function clothCv(kind, lean, ph) {
    var key = (kind * 17 + lean + 8) * 8 + ph, K = CLOTH[kind], hw = K[0], len = K[1], im, s, u, x, y, th, e, a, f, c, col, lim, m, cut;
    if (CB[key] !== undefined) return CB[key];
    im = Pix.make(CWID, CHGT); e = lean / 8; a = ph * Math.PI / 4;
    x = CX; y = CY; cut = [];
    for (s = 0; s < len; s += 0.4) {
      f = s / len;
      th = e * 1.5 * Math.min(1, 0.3 + s / 20) + (0.07 + 0.42 * Math.abs(e)) * Math.sin(s * 7.5 / len - a) * Math.min(1, f * 1.8);
      for (u = -hw; u <= hw; u += 0.45) {
        col = Math.round(u); lim = len * (0.72 + 0.28 * rnd(col >> 1, 1, K[5])) - (Math.abs(col) < 2 ? len * 0.16 : 0);
        if (s > lim || (f > 0.45 && rnd(col >> 1, Math.floor(s / 5), K[5] + 9) < 0.1 * f)) continue;
        m = Math.sin(s * 8 / len - a + u * 0.22 + e);
        c = K[2][m > 0.45 ? 2 : m > -0.45 ? 1 : 0];
        if (Math.abs(u) > hw - 1.1 && kind < 2) c = m > -0.2 ? K[3] : K[2][0];
        if (K[4]) {                                            // the mark: a hood over a blade
          var my = s - len * 0.33, mr = Math.sqrt(u * u + my * my);
          if ((mr > 2.6 && mr < 4.2 && my < 1.5) || (Math.abs(u) < 0.7 && my > -1 && my < 13) || (Math.abs(u) < 3 && my > 4.5 && my < 6)) c = m > -0.3 ? K[4] : K[3];
        }
        Pix.set(im, Math.round(x + u * Math.cos(th)), Math.round(y - u * Math.sin(th)), c);
      }
      x += Math.sin(th) * 0.4; y += Math.cos(th) * 0.4;
    }
    return (CB[key] = bake(im));
  }
  function cloth(g, kind, x, y, lag) {
    var ph = Math.floor(wrap(Wd.fl * 1.5 + lag, 8)), cv = clothCv(kind, clamp(Math.round((Wd.wb + Math.sin(Wd.fl + lag) * 0.03) * 8), -8, 8), ph);
    if (cv) g.drawImage(cv, x - CX, y - CY);
  }
  function chain(g, x, y, n, lag, dark) {                      // n links of 3 px; ends in a hook
    var i, th, e = Wd.wc, amp = 0.05 + Math.abs(e) * 0.13;
    for (i = 0; i < n; i++) {
      th = e * 1.42 * Math.min(1, 0.35 + i / 9) + amp * Math.sin(Wd.fl * 1.3 + lag - i * 0.45);
      g.fillStyle = P[i & 1 ? dark : dark === 1 ? 1 : dark + 1];
      if (i & 1) g.fillRect(Math.round(x), Math.round(y), 1, 3); else { g.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); g.fillRect(Math.round(x) - 1, Math.round(y) + 1, 1, 1); g.fillRect(Math.round(x) + 1, Math.round(y) + 1, 1, 1); }
      x += Math.sin(th) * 2.6; y += Math.cos(th) * 2.6;
    }
    x = Math.round(x); y = Math.round(y);
    g.fillStyle = P[dark]; g.fillRect(x - 2, y, 5, 1); g.fillRect(x - 3, y + 1, 7, 4); g.fillRect(x - 2, y + 5, 5, 1);
    g.fillStyle = P[dark + 2]; g.fillRect(x - 2, y + 1, 1, 3);
  }

  function buildDraught() {
    var i, j, k, x, y, h, top, im, c, l;
    D = {};
    function sky(st) { return function (x, fy) { var c = ramp(st, x, fy + Math.round((noise(x / 38 + 9, 54) - 0.5) * 22 + (x - 90) * 0.06)); 
      var m = Math.abs(fy + 158 + (x - 90) * 0.3 + (noise(x / 13, 55) - 0.5) * 9) / 15, n = rnd(x, fy, 51);
      if (st === SKY && m < 1) { if (dth(x, fy, m < 0.35 ? 2 : m < 0.75 ? 1 : 0) && noise(x / 9 + fy, 56) > 0.3) c = m < 0.35 && n < 0.5 ? 27 : 26; if (n < 0.05 * (1 - m)) c = n < 0.012 ? 9 : 7; }
      if (st === SKY && fy < -100 && n < 0.007) c = rnd(x, fy, 52) < 0.35 ? 8 : 5;
      return c; }; }
    D.sky = done(layer(UP, DOWN, sky(SKY))); D.skyF = done(layer(UP, DOWN, sky(SKYF)));
    D.c3r = cloudStrip(16, 6, 63, [16, 17, 18]); D.c2r = cloudStrip(46, 4, 62, [2, 16, 17]);
    D.c1 = cloudStrip(34, 5, 61, [26, 5, 27]); D.c2 = cloudStrip(46, 4, 62, [3, 4, 6]); D.c3 = cloudStrip(16, 6, 63, [27, 6, 7]);
    // far peaks: two ridges in the haze, snow on the light side
    D.far = layer(96, 20, function (x, fy) {
      var a = -Math.round(28 + ridge(x, 71, 34, 34)), b = -Math.round(24 + ridge(x, 75, 15, 17)), r1 = ridge(x + 2, 71, 34, 34), r0 = ridge(x - 2, 71, 34, 34), sn;
      if (fy >= b) return fy > -26 ? (dth(x, fy, fy > -19 ? 3 : fy > -23 ? 2 : 1) ? 28 : 27) : 27;
      if (fy < a) return 0;
      sn = (-46 - a) * 0.75 + (noise(x / 2.2, 77) - 0.4) * 11;                     // snow lies on the faces turned to the glow
      if (fy === a) return r1 < r0 ? 9 : 28;
      if (fy - a < sn && r1 < r0 + 0.5) return fy - a < sn * 0.5 ? 8 : 28;
      return fy > -46 && dth(x, fy, fy > -36 ? 3 : fy > -41 ? 2 : 1) ? 27 : 26;
    });
    done(D.far);
    // a city far below: roofs, one spire, a few lit windows
    l = D.city = layer(60, 20, function (x, fy) {
      var n = Math.floor(x / 9), r = x - n * 9, hh = 19 + Math.floor(rnd(n, 1, 81) * 8) - Math.abs(r - 4) * (rnd(n, 2, 81) < 0.6 ? 1 : 0);
      return fy >= -hh ? (fy < -hh + 1 ? (r > 4 ? 6 : 5) : r > 4 ? 4 : 3) : 0;
    });
    for (i = 0; i < 2; i++) {
      x = i ? 141 : 33;
      for (y = 0; y < 26; y++) { h = y < 15 ? Math.floor(y / 5) : 3; box(l, x - h, -46 + y + i * 6, h * 2 + 1, 1, 3); px(l, x + h, -46 + y + i * 6, 5); }
    }
    for (i = 0; i < 26; i++) { x = -70 + i * 12 + h32(i, 3, 82) % 7; y = -15 - h32(i, 4, 82) % 4; if (at(l, x, y) > 2) px(l, x, y, i % 3 ? 24 : 21); }
    done(l);
    // the parapet that stays, and the wall on it, cut into falling pieces
    D.wall = done(layer(UP, 0, function (x, fy) { return fy >= -14 ? wallPx(x, fy) : 0; }));
    var fall = layer(UP, 0, function (x, fy) { return fy < -14 ? wallPx(x, fy) : 0; }), cw = 27, ch = 28, own, any;
    D.fall = [];
    for (j = 0; j * ch < UP; j++) for (i = 0; i * cw < LW + cw; i++) {
      im = Pix.make(cw + 14, ch); any = false;
      for (y = 0; y < ch; y++) for (x = 0; x < cw + 14; x++) {
        top = j * ch + y; h = UP - top;                       // whole stones only: ask which block a pixel belongs to
        k = Math.floor((h - 1) / BH); c = Pix.get(fall.img, i * cw + x, top);
        own = Math.floor((Math.floor((i * cw + x - PAD - (k & 1) * 6) / BW) * BW + (k & 1) * 6 + PAD) / cw);
        if (c && (own === i || (i === 0 && own < 0))) { im.d[y * im.w + x] = c; any = true; }
      }
      if (any) D.fall.push({ cv: bake(im), x: i * cw - PAD, y: j * ch - UP, d: 0.4 * rnd(i, j, 91) + 0.35 * j * ch / UP, v: rnd(i, j, 92) - 0.5 });
    }
    D.floor = floorLayer([[3, 4, 6, 5], [3, 5, 7, 4], [3, 5, 6, 4], [2, 4, 7, 5], [2, 3, 5, 4], [1, 2, 3, 3], [1, 1, 2]]);
    // two near piers and the tie beam they carry
    D.pier = done(layer(UP, 0, function (x, fy) {
      var s = x < 90 ? x + 9 : 189 - x, wd = fy > -7 ? 19 : fy > -10 ? 18 : 15;
      if (x < 90 ? x < -9 : x > 189) return x < 90 ? (x > -30 ? 0 : 0) : 0;
      if (s < 0 || s >= wd) return 0;
      if (fy > -10) return fy === -9 || fy === -6 ? 6 : s > wd - 2 ? 6 : 4;
      if ((-fy) % 24 === 0) return 2;
      return s >= wd - 1 ? 7 : s === wd - 2 ? 5 : s === 5 || s === 10 ? 2 : s === 6 || s === 11 ? 4 : 3;
    }));
    D.beam = layer(5, 4, function (x, fy) { return fy < -4 ? 6 : fy < 0 ? (rnd(x >> 3, fy, 95) < 0.3 ? 15 : 14) : fy === 0 ? 15 : fy === 1 ? 1 : 0; });
    for (x = -60; x < 240; x += 30) box(D.beam, x, -5, 2, 6, 5);
    done(D.beam);
    // the sill and its six candles
    l = D.sill = layer(40, 0, null);
    box(l, 54, -21, 73, 7, 4); box(l, 52, -22, 77, 2, 8); box(l, 53, -20, 75, 1, 5); box(l, 56, -15, 69, 1, 2);
    for (i = 0; i < 6; i++) { x = CAND[i] - 2; y = -22 - CH[i]; box(l, x, y, 4, CH[i], 11); box(l, x, y, 1, CH[i], 10); box(l, x + 3, y + 1, 1, CH[i] - 1, 12); px(l, x - 1, -23, 11); px(l, x + 4, -23, 12); if (i & 1) box(l, x + 3, y, 1, 4, 11); }
    done(l);
    // a banner torn loose, wide enough to hide a man: [yours, its] x 3 ripples
    D.flag = [];
    for (i = 0; i < 2; i++) for (j = 0; j < 3; j++) {
      im = Pix.make(120, 92); c = CLOTH[i ^ 1];
      for (x = 0; x < 120; x++) {
        h = Math.sin(x * 0.085 + j * 2.1); k = Math.round(12 + h * 7 + x * 0.05); top = 66 - Math.abs(x - 60) * 0.2 - (x < 14 || x > 106 ? rnd(x >> 1, i, 98) * 14 : 0) + rnd(x >> 2, i, 99) * 8;
        for (y = 0; y < top; y++) {
          own = Math.cos(x * 0.085 + j * 2.1 + y * 0.03); any = Math.sqrt((x - 60) * (x - 60) + (y - 24) * (y - 24));
          own = y < 3 || y > top - 3 ? c[3] : (any > 10 && any < 14 && y < 30) || (Math.abs(x - 60) < 2 && y > 20 && y < 58) || (Math.abs(x - 60) < 9 && y > 36 && y < 40) ? c[4] : c[2][own > 0.4 ? 2 : own > -0.4 ? 1 : 0];
          Pix.set(im, x, y + k, own);
        }
      }
      D.flag.push(both(im));
    }
    // near rubble, over the fighters' feet line only at the corners
    D.fg = done(layer(0, DOWN, function (x, fy) {
      var a = Math.min(x + 26, 206 - x), hh = 34 - (a < 0 ? 24 : a < 46 ? 24 - (a >> 3) * 4 - (rnd(a >> 3, x < 90 ? 1 : 2, 97) * 5 | 0) : 0);
      return fy >= hh ? (fy === hh ? 3 : 1) : fy > 26 && dth(x, fy, fy > 29 ? 2 : 1) ? 1 : 0;
    }));
  }

  var POLE = [32, -44, 147, 236], CAND = [65, 75, 85, 95, 105, 115], CH = [9, 6, 10, 7, 11, 8], TW = 1.75;
  // What is left of a body or a banner the wind has: a scrap that turns over and gets smaller.
  function scrap(g, x, y, s, t, c0, c1) {
    var r = Math.max(1, Math.round((c0 === 18 ? 9 : 13) * (1 - s))), f = Math.abs(Math.sin(t * 9));
    x = Math.round(x); y = Math.round(y);
    rect(g, x - r, y - Math.round(r * f * 0.6), r + 1, Math.max(1, Math.round(r * 0.8)), c0); rect(g, x, y - Math.round(r * (1 - f) * 0.6), r + 1, Math.max(1, Math.round(r * 0.6)), c1);
    if (r > 3) rect(g, x - r - 3, y + Math.round(f * 3), 4, 2, c0);
  }
  function draughtBg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy0 = Math.round(o.floorY - num(cam && cam.y)), top = num(o.top) - fy0, turn = clamp(num(o.turn), 0, 1), fly = num(o.fly), torn = num(o.torn), i, p, q, x, y, by, n, w, fy, red, a;
    if (!D) buildDraught();
    windStep(t, o); w = Wd.w; red = num(o.wind) < -0.4;
    show(g, num(o.flash) > 0.5 ? D.skyF : D.sky, 0.05, cx, fy0);
    fy = fy0 + Math.round(fly * 46);
    showCloud(g, D.c1, cx * 0.08 - Wd.ph * 0.22 + 60, fy - 112);
    showCloud(g, red ? D.c2r : D.c2, cx * 0.1 - Wd.ph * 0.42 + 200, fy - 166);
    if (turn > 0.3) showCloud(g, red ? D.c2r : D.c2, cx * 0.1 - Wd.ph * 0.6 + 20, fy - 206 + Math.round((1 - turn) * -40));
    show(g, D.far, 0.14, cx, fy);
    showCloud(g, red ? D.c3r : D.c3, cx * 0.16 - Wd.ph * 0.3, fy - 40);
    show(g, D.city, 0.26, cx, fy);
    fy = fy0 + Math.round(fly * 200);                           // o.fly: we are up there with it, and the ledge drops away
    if (turn < 1) for (i = 0; i < D.fall.length; i++) {         // the wall goes, piece by piece, out into the night
      p = D.fall[i]; q = turn * TW - p.d;
      if (q >= 1) continue;
      q = q > 0 ? q : 0;
      if (p.cv) g.drawImage(p.cv, p.x - Math.round(cx * 0.55) + Math.round(q * p.v * 40 + q * q * w * 60), fy + p.y + Math.round(q * q * 230));
    }
    show(g, D.wall, 0.55, cx, fy);
    showFloor(g, D.floor, cx, fy);
    x = Math.round(cx * 0.66);
    show(g, D.sill, 0.66, cx, fy);
    for (i = 0; i < 6; i++) {
      q = CAND[i] - x; y = fy - 22 - CH[i]; rect(g, q, y - 1, 1, 1, 1); p = Wd.lit[i];
      if (p > 0.05) flame(g, q, y - 1, p > 0.7 ? 2 : p > 0.4 ? 1 : 0, w * 1.25, t, 40 + i);
      else for (n = 0; n < 7; n++) {                            // smoke where a flame was, pulled out along the wind
        p = wrap(n + t * 7, 7); rect(g, Math.round(q + p * p * 0.9 * w + Math.sin(p + t * 3) * (1 - Math.abs(w))), Math.round(y - 2 - p * 2.4 * (1.05 - Math.abs(w))), p > 3 ? 2 : 1, 1, p > 4 ? 6 : 8);
      }
    }
    by = Math.max(-126, top + 9);                               // the beam comes down on small screens so the wind stays in view
    x = Math.round(cx * 0.8);
    for (i = 0; i < 4; i++) { q = POLE[i] - x; if (q > -4 && q < 184) { rect(g, q - 1, fy + by + 2, 3, -by - 8, 1); rect(g, q, fy + by + 2, 1, -by - 8, 5); rect(g, q - 2, fy + by, 5, 2, 25); } }
    q = clamp(turn * TW - 0.1, 0, 1);
    if (q < 0.4) { n = fy + Math.round(q * q * 230); chain(g, 60 - x, n + by + 1, 13, 0, 3); chain(g, 122 - x, n + by + 1, 9, 2, 3); }
    // two on each side: yours, its. o.torn: +1 its own go with it, -1 yours do
    if (torn >= 0) { cloth(g, 1, 32 - x, fy + by + 1, 0); cloth(g, 1, -44 - x, fy + by + 1, 6); }
    if (torn <= 0) { cloth(g, 0, 147 - x, fy + by + 1, 3); cloth(g, 0, 236 - x, fy + by + 1, 5); }
    if (torn && Math.abs(torn) < 1) { q = Math.abs(torn); n = torn > 0 ? 1 : 0; g.drawImage(D.flag[n * 3 + (Math.floor(t * 12) % 3)][0], POLE[n * 2] - x - 60 + Math.round(q * (w < 0 ? -1 : 1) * 230), fy + by - Math.round(q * 40)); }
    for (i = 0; i < 6 && turn < 1; i++) {                       // piers and beam, a drum at a time
      q = clamp(turn * TW - 0.08 * i, 0, 1); n = i ? 30 : 32; y = i * 30 + (i ? 2 : 0);
      if (q < 1 && D.pier.cv) g.drawImage(D.pier.cv, 0, UP - 24 - y - n, LW, n, -PAD - x + Math.round(q * q * w * 70), fy - 24 - y - n + Math.round(q * q * 230), LW, n);
      if (q < 1 && D.beam.cv) g.drawImage(D.beam.cv, i * 54, 0, 54, 9, i * 54 - PAD - x, fy + by - 5 + Math.round(q * q * 240), 54, 9);
    }
    if (D.pier.cv) g.drawImage(D.pier.cv, 0, UP - 24, LW, 24, -PAD - x, fy - 24, LW, 24);
    if (fly > 0 && o.flier) { a = o.you; person(g, a.who, a.clip, frameOf(a), a.x - cx, fy, a.flip, 1); if (!o.scrap) { a = o.flier; person(g, a.who, a.clip, frameOf(a), a.x - cx, fy0 + a.y, a.flip, 1, a.mask); } }
    if (o.scrap > 0 && o.scrap < 1) { q = o.scrap; scrap(g, o.sx - cx + (o.tx - o.sx) * q, fy0 + o.sy + (-52 - o.sy) * q - Math.sin(q * 3.14) * 34, q, t, o.sc ? 18 : 13, o.sc ? 17 : 14); }
    blown(g, t, cx, fy0, top, 0, o);
  }
  // Leaves, ash and streaks. set 0 = behind the fighters, 1 = in front.
  function blown(g, t, cx, fy, top, set, o) {
    var w = Wd.w, a = Math.abs(w), gust = clamp(num(o.gust), 0, 1), red = num(o.wind) < -0.4, storm = potOf(o) >= 5, n = Math.round((set ? 5 : 7) + a * (set ? 13 : 16)), i, k, x, y, h = 30 - top, len, d = w < 0 ? -1 : 1;
    for (i = 0; i < n; i++) {
      k = i * 2 + set; x = wrap(rnd(k, 1, 111) * 220 + Wd.ph * (0.7 + rnd(k, 2, 111) * 0.8) - cx * (set ? 1.2 : 0.7), 220) - 20;
      y = top + wrap(rnd(k, 3, 111) * h + t * (9 + (k % 5) * 3) * (1 - a * 0.7) + Math.sin(t * (2 + (k % 3)) + k) * (3 + a * 3), h);
      x = Math.round(x); y = Math.round(y) + fy;
      if (k % 3 === 0) { g.fillStyle = P[red ? 18 : k % 2 ? 24 : 13]; len = Math.floor(t * 9 + k) & 3; g.fillRect(x, y, len & 1 ? 2 : 3, 1); if (len !== 2) g.fillRect(x + (len >> 1), y + (len & 1 ? 1 : -1), 2, 1); }
      else rect(g, x, y, a > 0.4 ? 2 : 1, 1, red ? 17 + (k & 1) : k & 1 ? 7 : 8);
    }
    n = Math.round(a * (set ? 6 : 10) + gust * (set ? 18 : 12));
    for (i = 0; i < n; i++) {
      k = i * 2 + set; len = Math.round((8 + rnd(k, 4, 112) * 22) * (0.5 + a) + gust * 44 * rnd(k, 5, 112));
      x = Math.round(wrap(rnd(k, 1, 112) * 300 + Wd.ph * (2.1 + rnd(k, 2, 112) * 1.5) - cx, 300) - 60); y = fy + Math.round(top + 6 + wrap(rnd(k, 3, 112) + Math.floor(Wd.ph / 300) * 0.37, 1) * (h - 12));
      if (y > fy - 46 && y < fy + 2 && gust < 0.3 && !(storm && !set)) continue;          // the fighters' band stays clear until the gust
      g.fillStyle = P[red ? (k % 3 ? 18 : 17) : gust > 0.3 && k % 3 ? 9 : k & 1 ? 7 : 28];
      g.fillRect(x, y, len, red && k % 3 ? 2 : 1);
      if (len > 26) g.fillRect(d > 0 ? x + 8 : x + 4, y + 1, len - 16, 1);
    }
  }
  function draughtFg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = Math.round(o.floorY - num(cam && cam.y)), top = num(o.top) - fy;
    if (!D) buildDraught();
    windStep(t, o);
    blown(g, t, cx, fy, top, 1, o);
    show(g, D.fg, 1.15, cx, fy + Math.round(num(o.fly) * 260));
    if (o.sweep > 0 && o.sweep < 1) g.drawImage(D.flag[(o.sc ? 3 : 0) + (Math.floor(t * 14) % 3)][o.sd < 0 ? 1 : 0], Math.round(o.sd > 0 ? -120 + o.sweep * 300 : 180 - o.sweep * 300), fy - 80);
  }

  // ==============================================================================================
  // WAKE
  // ==============================================================================================
  var HEAD = {
    bow: ['...feee....', '..feeeed...', '.feeeeeed..', '.feeeeeeed.', 'ffeeeeeedd.', 'ffeeee111d.', 'ffeeee111..', '.ffeeee1...', '.fffeed....', '..ffee.....'],
    up: ['....feed...', '...feeeed..', '..feeeeeed.', '..feee111d.', '.ffee11111.', '.ffee1111..', '.ffeee118..', '..ffeee1...', '..fffeed...', '...ffee....'],
    front: ['....fed....', '...feeed...', '..feeeeed..', '.ffe111eed.', '.fe11111ed.', '.fe11111ed.', '.fe18181ed.', '.ffe111ede.', '..ffeeedd..', '...ffeed...']
  };
  var KNEEL = [                                               // robe of a kneeling mourner facing right (hood goes on top)
    '......feeee.......',
    '.....ffeeeed......',
    '....ffeeeeeed.....',
    '....feeeeeeedd....',
    '...ffeefeeeeddc...',
    '...ffeefeeefdcbc..',
    '..fffeefeeeffcbb..',
    '..ffeeefeeeefed...',
    '..ffeeffeeeefee...',
    '..ffeefeeeeeffed..',
    '.fffeefeeeeeefeed.',
    '.ffeeefeefeeeffeed',
    '.ffeeffeeffeeeffee',
    'fffeefffeeffeeefff'];
  var STAND = [                                               // the same robe on its feet, seen from the front
    '....feeed....', '...feeeeed...', '..ffeeeeeed..', '..ffeefeeed..', '.fffeefeeedd.', '.ffeeefeeeed.', '.ffeeefeeeed.', '.ffeeccbeeed.',
    '.ffeecbbfeed.', '.ffeefeffeed.', '.ffeefeefeed.', '.ffeefeefeed.', '.ffeefeefeed.', '.ffeefeefeed.', '.ffeefeefeed.', '.ffefeeefeed.',
    'fffefeeeffeed', 'ffeefeeeefeed', 'ffeefeefefeed', 'ffeefeefefeed', 'ffefeeefeffed', 'ffefeefeeefed', 'fffeffefeffef'];
  var LYING = [
    '....................ff....',
    '......fffeeeffff...feeed..',
    '...ffeeeeeeeeeeefffeeeeed.',
    '.ffeeefeeeeeeedeefeeee11d.',
    'ffeeeeeffeeeeeeedfeeee11d.',
    'ffeeefeeefffeeeeeeffeeed..',
    'fffffffffffffffffffffff...'];
  var LILY = ['..a...a..', '.a9a.a9a.', '.9la.a9l9', 'a9.aaa9..', '.q9ala9q.', '..qq9qq..', '...qrq...', '....q....'];
  var SHROUD = [                                              // the dead: head left, feet right, the cloth falling over the edge
    '..........999a.....................................................',
    '.......99aaaaa99...................................................',
    '......9aaaaaaaaa9..............................................99..',
    '.....8aaaaaaaaaaa9..........9999999..........................9aaa9.',
    '.....8aaaa9aaaaaaa99....999aaaaaaaa9999.....................9aaaaa8',
    '....89aaa99aaaaaaaaa9999aaaaaaaaaaaaaaa999999.......99999999aaaaaa8',
    '....89aaa9aaaaa9aaaaaaaaaaa9aaaaaaaaaaaaaaaaa9999999aaaaaaaaa9aaa98',
    '...889aa99aaaa99aaaaaaaaa99aaaaaaa9aaaaaaaaaaaaaaaaaaaaaaaa99aaa998',
    '..8899a99aaaa98aaaaaaa998aaaaaa998aaaaaaaa999aaaaaaaa9999988aaa9988',
    '.8899999999998899999988899999998889999998888999999998888888999998888'];
  var EMPTY = [                                               // the same cloth with nobody in it
    '...................................................................',
    '...................................................................',
    '...................................................................',
    '...................................................................',
    '...................................................................',
    '...................................................................',
    '...............99..................................................',
    '...899....899aaaa99.........99........................999..........',
    '..89aa99889aaaa9998999..899aaa9988......8999....8899aaa99999.......',
    '.8899999988999988889999888999998888999988899998888999998888899998888'];
  var CROW = [
    ['..11....', '.1118...', '111.....', '.1111...', '..1111..', '..11111.', '...1111.', '....1.11', '....1..1'],
    ['........', '..11....', '.1118...', '111111..', '..1111..', '..11111.', '...11111', '....1.11', '....1..1'],
    ['...11...', '..1811..', '...1111.', '..11111.', '..1111..', '..11111.', '...1111.', '....1.11', '....1..1'],
    ['.1.........1.', '.11.......11.', '..111...111..', '...1111111...', '.....111.....', '......1......', '.............'],
    ['.............', '.............', '.....11......', '.11111111111.', '11...111...11', '......1......', '.............'],
    ['.............', '.....11......', '...1111111...', '..111111111..', '.111..1..111.', '.1.........1.', '.............']
  ];
  var W0 = null, HALO = null;
  // Who mourns: [x, feet row, parallax, ghost it stands for (-1 none), faces left]. Drawn in this order.
  var MK = [0, 0, 3, 4, 1];                                    // o.mk: a mourner among the fighters, 1 kneels, 2 rises, 3 stands, 4 looks up
  var ROW = [[-58, -11, 0.7, -1, 0], [-32, -11, 0.7, -1, 0], [-8, -11, 0.7, -1, 0], [17, -11, 0.7, -1, 0], [163, -11, 0.7, -1, 1], [188, -11, 0.7, -1, 1], [212, -11, 0.7, -1, 1], [238, -11, 0.7, -1, 1],
             [-46, -4, 0.86, -1, 0], [-19, -4, 0.86, -1, 0], [6, -4, 0.86, 0, 0], [31, -5, 0.86, 1, 0], [149, -5, 0.86, 2, 1], [174, -4, 0.86, -1, 1], [199, -4, 0.86, -1, 1], [226, -4, 0.86, -1, 1]];
  var TAPER = [66, 90, 114];
  var RACK = [];                                              // votive flames: [dx, row]
  (function () { var r, i; for (r = 0; r < 3; r++) for (i = 0; i < 5 - r; i++) RACK.push([(i - (4 - r) / 2) * 6, -38 - r * 9]); })();
  var DARK = [{ 13: 14, 14: 2, 15: 2, 12: 14, 11: 14, 8: 7 }, { 13: 15, 14: 2, 15: 1, 12: 15, 11: 15, 8: 6 }];      // two steps down, so the living stand out; the row behind is darker still
  var WARMW = { 2: 15, 3: 14, 4: 14, 5: 13, 6: 12, 1: 15 }, WARM2 = { 2: 14, 3: 13, 4: 13, 5: 12, 6: 11, 1: 14 };

  function outlined(im) {
    var o = Pix.make(im.w + 2, im.h + 2);
    Pix.blit(o, im, 1, 1);
    return Pix.outline(o, 1);
  }
  function figure(rows, head, hx, hy, dark) {
    var im = Pix.make(28, 34), b = Pix.parse(rows);
    Pix.blit(im, b, (28 - b.w) >> 1, 33 - b.h);
    if (head) Pix.blit(im, Pix.parse(HEAD[head]), hx, hy);
    im = outlined(im);
    return dark > 1 ? im : Pix.remapped(im, DARK[dark]);
  }
  function both(im) { return [bake(im), bake(Pix.flipX(im))]; }

  function buildWake() {
    var i, j, k, x, y, l, im, d, c, q, b;
    W0 = {}; HALO = [halo(9, 21, 24), halo(6, 21, 24), halo(14, 21, 25)];
    // the apse: cold stone, three lancets full of night, a pointed niche
    function wall(lit) {
      var l, i, x, y, c, d, q, b;
      l = layer(UP, 0, function (x, fy) {
        var k = Math.floor((-fy - 1) / 9), rx = wrap(x - (k & 1) * 9, 18), c = fy < -168 ? 1 : fy < -142 ? 2 : 3, n, u, r, v;
        if (fy === -168 || fy === -142) c = 4;
        if (((-fy - 1) % 9 === 0 || rx === 0) && rnd(Math.floor((x - (k & 1) * 9) / 18), k, 121) < 0.5 && c > 1) c--;
        if (fy > -44) c = c === 3 ? (fy > -40 || dth(x, fy, 2) ? 4 : 3) : 3;           // haze behind the living
        // lancets
        n = Math.round((x - 90) / 44); u = Math.abs(x - 90 - n * 44); 
        v = fy < -112 ? 10 - Math.pow(Math.max(0, -112 - fy) / 23, 1.7) * 10 : 10;
        if (n > -4 && n < 4 && fy > -139 && fy < -76) {
          r = u - v;
          if (r < 0) c = u < 1 || (fy + 200) % 13 === 0 ? 2 : fy > -78 ? 2 : (x - 90 - n * 44) * 0.7 + fy * 0.35 > -30 - rnd(n, 1, 122) * 14 && dth(x, fy, 1) ? 27 : 26;
          else if (r < 3) c = r < 1 ? 2 : x < 90 + n * 44 ? 4 : 5;
        }
        if (fy > -76 && fy < -72 && n > -4 && n < 4 && u < 14) c = fy === -75 ? 5 : 4;
        // wall shafts between them
        u = Math.abs(wrap(x - 90, 44) - 22);
        if (u < 4 && fy > -142) c = x % 1 === 0 && wrap(x - 90, 44) > 24 ? 5 : u < 3 ? 4 : 2;
        if (u < 6 && fy > -146 && fy < -141) c = fy < -144 ? 6 : 5;
        return c;
      });
      for (y = -150; y < 0; y++) for (x = -PAD; x < 180 + PAD; x++) {
        c = 0;
        for (i = 0; i < 3; i++) if (lit & (1 << i)) { d = 1 - Math.sqrt(Math.pow((x - TAPER[i]) / 30, 2) + Math.pow((y + 78) / 27, 2)); c = Math.max(c, d); }
        for (i = 0; i < 2; i++) { d = 1 - Math.sqrt(Math.pow((x - (i ? 153 : 27)) / 30, 2) + Math.pow((y + 48) / 26, 2)); c = Math.max(c, d * 0.9); }
        if (c <= 0) continue;
        q = at(l, x, y); b = WARMW[q]; if (!b) continue;
        if (c > 0.72 || (c > 0.5 && dth(x, y, 2))) px(l, x, y, WARM2[q]);
        else if (c > 0.3 || dth(x, y, c > 0.14 ? 2 : 1)) px(l, x, y, b);
      }
      return done(l);
    }
    W0.make = wall; W0.wall = [];
    for (i = 0; i < 4; i++) W0.wall.push(wall((7 << i) & 7));
    // black drapes hung from the dark above
    W0.drape = done(layer(UP, 0, function (x, fy) {
      var u = Math.abs(x - 90), a, f;
      a = 62 + Math.pow(clamp((fy + 190) / 100, 0, 1), 2) * 22 - (fy > -92 ? (fy + 92) * 0.16 : 0);       // gathered at -92
      if (fy > -20) return 0;
      if (u > a && u < a + 22 - Math.pow(clamp(1 - Math.abs(fy + 92) / 50, 0, 1), 2) * 11) {
        f = Math.sin((u - a) * 1.05 + Math.sin(fy * 0.05) * 1.2);
        if (Math.abs(fy + 92) < 2) return fy < -92 ? 25 : 24;
        return u < a + 1 ? 5 : fy > -22 ? 24 : f > 0.62 ? 4 : f > -0.2 ? 2 : 1;
      }
      a = -168 + Math.abs(Math.sin((x - 90) * Math.PI / 62)) * 20;     // swags across the vault
      if (fy < a) return fy > a - 2 ? 24 : Math.sin((a - fy) * 0.55) > 0.55 && dth(x, fy, 3) ? 2 : 1;
      return 0;
    }));
    // the catafalque: three steps, the bier under its pall, tall candlesticks behind the body
    l = W0.bier = layer(110, 0, null);
    for (i = 0; i < 3; i++) {
      x = 30 + i * 8; y = -18 - i * 6;
      box(l, x, y, 180 - x * 2, 6, i & 1 ? 4 : 4); box(l, x, y, 180 - x * 2, 1, 7); box(l, x, y + 1, 180 - x * 2, 1, 5); box(l, x, y + 5, 180 - x * 2, 1, 2);
      for (j = 0; j < 8; j++) px(l, x + 6 + j * 17 + h32(i, j, 123) % 8, y + 3, 3);
    }
    for (i = 0; i < 3; i++) { x = TAPER[i]; box(l, x - 1, -75, 3, 40, 11); box(l, x - 1, -75, 1, 40, 10); box(l, x + 1, -74, 1, 39, 12); }
    for (y = -56; y < -30; y++) for (x = 50; x < 130; x++) {
      d = Math.sin(x * 0.62 + Math.sin(y * 0.12 + x) * 0.3);
      c = y < -54 ? 6 : y > -33 - (x % 4 === 0 ? 1 : 0) ? (x % 2 ? 25 : 24) : y === -36 ? 24 : y < -48 + d * 2 ? (d > 0 ? 5 : 4) : d > 0.7 ? 5 : d > -0.3 ? 4 : d > -0.8 ? 3 : 2;
      px(l, x, y, c);
    }
    stamp(l, Pix.parse(['..ppppp..', '.pp...pp.', '.p..l..p.', '.pp.l.pp.', '....l....', '..ppppp..', '....l....', '....l....', '....p....', '....p....', '....p....', '....o....']), 86, -50);      // the hood over the blade, as on the banners
    done(l);
    W0.shroud = bake(Pix.parse(SHROUD)); W0.empty = bake(Pix.parse(EMPTY));
    im = Pix.make(14, 24);                                    // the cloth that hangs over the front once it is thrown off
    for (y = 0; y < 24; y++) for (x = 0; x < 14; x++) { d = Math.sin(x * 0.9 + y * 0.09); if (y < 17 + 6 * rnd(x >> 1, 1, 124) && x >= y * 0.12) im.d[y * 14 + x] = d > 0.3 ? 10 : d > -0.5 ? 9 : 8; }
    W0.fold = bake(im);
    // votive rack
    im = Pix.make(44, 48);
    for (i = 0; i < 3; i++) { y = 13 + i * 9; x = 22 - (3 + i) * 3 - 1; Pix.fill(im, x - 1, y, 46 - x * 2, 1, 5); Pix.fill(im, x, y + 1, 44 - x * 2, 1, 1); }
    Pix.fill(im, 7, 32, 1, 16, 1); Pix.fill(im, 36, 32, 1, 16, 1); Pix.fill(im, 21, 14, 2, 34, 1);
    RACK.forEach(function (q, i) { var h = 3 + h32(i, 1, 125) % 3, x = 22 + q[0] - 1, y = q[1] + 69 - h; Pix.fill(im, x, y, 3, h, 11); Pix.fill(im, x, y, 1, h, 10); q[2] = q[1] + 22 - h - 1; });
    W0.rack = bake(im);
    // lilies heaped along the steps, thick at the middle
    l = W0.lily = layer(40, 4, null); im = Pix.parse(LILY);
    for (x = 71; x < 110; x++) for (y = -Math.round(11 * Math.cos((x - 90) / 13) + rnd(x >> 1, 1, 128) * 3); y < 0; y++) px(l, x, y - 11, rnd(x, y, 129) < 0.3 ? 27 : (x + y) % 3 ? 26 : 1);
    [[86, -26], [77, -22], [95, -22], [71, -16], [86, -17], [101, -16]].forEach(function (q, i) { stamp(l, im, q[0] - 1, q[1], i & 1); });
    done(l);
    W0.floor = floorLayer([[3, 4, 6, 5], [3, 5, 6, 4], [3, 4, 6, 5], [2, 4, 13, 5], [2, 15, 14, 3], [1, 2, 15, 15], [1, 1, 2]]);
    // mourners: 0 bowed, 1 head up, 2 looking at us, 3 rising, 4 standing, 5 laid down;  +6 = the darker row behind, +12 = one who has come among the fighters
    W0.m = [];
    for (i = 0; i < 3; i++) {
      W0.m.push(both(figure(KNEEL, 'bow', 11, 11, i)), both(figure(KNEEL, 'up', 9, 9, i)), both(figure(KNEEL, 'front', 8, 9, i)),
        both(figure(STAND.slice(0, 15).concat(STAND.slice(20)), 'front', 8, 6, i)), both(figure(STAND, 'front', 8, 1, i)), both(figure(LYING, null, 0, 0, i)));
    }
    W0.crow = CROW.map(function (r) { return both(Pix.outline(Pix.parse(r), 0)); });
    W0.beam = layer(4, 5, function (x, fy) { return fy < -3 ? 13 : fy < 1 ? (rnd(x >> 3, fy, 127) < 0.3 ? 15 : 14) : fy < 3 ? 15 : fy === 3 ? 1 : 0; });
    done(W0.beam);
    // the pew in front of us: the backs of heads
    im = Pix.make(36, 40);
    var HW = [1, 3, 4, 5, 6, 6, 7, 7, 7, 7, 7, 7, 6, 6, 8, 11, 13, 14, 15, 15, 16];       // half widths: a slack hood, the nape, the shoulders
    for (y = 0; y < 39; y++) {
      q = HW[Math.min(y, 20)]; j = y < 3 ? 2 : y < 6 ? 1 : 0;                              // the peak flops to one side
      for (x = -q; x <= q; x++) {
        d = q - Math.abs(x);
        if (y < 14) c = d < 1 || y === 0 ? (y < 8 ? 13 : 14) : y < 3 || (d < 2 && y < 7) ? 14 : y > 9 && (x * 2 + y) % 5 === 0 ? 1 : x === 2 - (y >> 2) && y > 4 ? 2 : d < 3 && x < 0 ? 15 : x > 3 ? 2 : 15;
        else c = d < 1 && y < 20 ? 14 : d < 3 && y < 18 ? 15 : (Math.round(x * (1 - (y - 14) * 0.022)) + 42) % 5 === 0 ? 1 : 2;
        im.d[(y + 1) * 36 + 18 + x + j] = c;
      }
    }
    W0.back = bake(Pix.outline(im, 1));
    W0.vig = done(layer(0, DOWN, function (x, fy) { return fy > 21 && dth(x, fy, fy > 28 ? 4 : fy > 24 ? 2 : 1) ? 1 : 0; }));
  }

  // ---- the ones laid to rest stand behind you, and do what you do a moment late -------------------------
  var DEADS = ['ash', 'drowned', 'mirror'], EN = 32, Ec = { i: 0, t: -1, off: 0, at: [] };
  (function () { for (var i = 0; i < EN; i++) Ec.at.push({ clip: 'idle', f: 0, x: 0, y: 0, flip: false, on: false }); })();
  function echoes(g, t, cx, fy, a, n) {
    var i, q, to = a.flip ? 1 : -1;
    if (t < Ec.t || t - Ec.t > 0.5) { Ec.off = to; for (i = 0; i < EN; i++) Ec.at[i].on = false; }
    if (t !== Ec.t) {
      Ec.off += clamp(to - Ec.off, -0.09, 0.09); Ec.t = t; Ec.i = (Ec.i + 1) % EN; q = Ec.at[Ec.i];
      q.clip = a.clip; q.f = frameOf(a); q.x = a.x; q.y = a.y; q.flip = a.flip; q.on = !a.hidden;
    }
    for (i = Math.min(n, 3) - 1; i >= 0; i--) {
      q = Ec.at[(Ec.i + EN - 6 - i * 7) % EN];
      if (q.on) person(g, DEADS[i], q.clip, q.f, q.x - cx + Ec.off * (15 + i * 12), fy + q.y - 1 - i, q.flip, q.clip === 'idle' ? 0.35 : 0.55);
    }
  }

  // ---- crows: they shuffle, and when o.flash strikes they go. They come back in their own time ----------
  var Cr = { t: -1, off: [-9, -9, -9, -9, -9, -9, -9], up: false };
  var PERCH = [22, 46, 74, 131, 158, 55, 127];               // five on the beam, two on the bier itself
  var CN = 7;
  function crows(g, t, o, cx, y0, fy) {
    var i, a, x, y, fr, s, im, fl = num(o.flash) > 0.55;
    if (t < Cr.t) for (i = 0; i < CN; i++) Cr.off[i] = -9;
    if (fl && !Cr.up) for (i = 0; i < CN; i++) if (t - Cr.off[i] > 7) Cr.off[i] = t + i * 0.05;
    Cr.up = fl; Cr.t = t;
    for (i = 0; i < CN; i++) {
      a = t - Cr.off[i]; s = i & 1 ? 1 : -1; x = PERCH[i] - Math.round(cx * (i < 5 ? 0.55 : 0.5)); y = i < 5 ? y0 : fy - 56;
      if (a >= 0 && a < 7) {                                    // away: up and out, then nothing, then a glide home
        if (a > 1.6 && a < 6.2) continue;
        if (a < 1.6) { x += Math.round(s * (a * 34 + a * a * 30)); y += Math.round(-a * 44 + a * a * 10 + Math.sin(a * 9 + i) * 3); }
        else { a = (7 - a) / 0.8; x += Math.round(s * a * 50); y -= Math.round(a * a * 34); }
        im = W0.crow[3 + Math.floor(t * 13 + i) % 3][s > 0 ? 1 : 0]; x -= 6; y -= 8;
      } else {
        fr = h32(i, Math.floor(t * 0.9 + i * 0.37), 131) % 7;
        if (i < 5) x += [0, 0, 1, 1, 2, 1, 0][h32(i, Math.floor(t * 0.31 + i * 0.6), 132) % 7]; y -= 9 + (fr === 3 && Math.floor(t * 6) & 1);
        im = W0.crow[fr === 1 ? 1 : fr === 2 || fr === 4 ? 2 : 0][i & 1]; x -= 4;
      }
      if (im) g.drawImage(im, x, y);
    }
  }

  function wakeBg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = Math.round(o.floorY - num(cam && cam.y)), top = num(o.top) - fy, turn = clamp(num(o.turn), 0, 1), end = clamp(num(o.end), 0, 1);
    var laid = clamp(num(o.laid), 0, 3), habit = clamp(num(o.habit), 0, 1), out = num(o.snuff) > 0.5, trust = num(o.trust) > 0.5, i, j, m, p, x, y, q, f, by, cv;
    if (!W0) buildWake();
    show(g, W0.wall[out ? 3 : Math.floor(laid + 0.01)], 0.3, cx, fy);
    show(g, W0.drape, 0.42, cx, fy);
    f = Math.round(cx * 0.5);
    show(g, W0.bier, 0.5, cx, fy);
    q = num(o.grave) ? 1 : clamp(turn * 2, 0, 1);                                  // the shroud sinks flat: nobody is under it
    cv = q < 0.75 ? W0.shroud : W0.empty;
    j = Math.round(q < 0.75 ? q * 8 : 0);
    if (cv) g.drawImage(cv, 0, 0, 67, 10 - j, 57 - f, fy - 65 + j, 67, 10 - j);
    if (o.grave && W0.m[17][0]) g.drawImage(W0.m[17][0], 75 - f, fy - 92);        // and then somebody is, in your cloak
    if (turn > 0.5 && W0.fold) { j = Math.round(clamp(turn * 2 - 1, 0, 1) * 24); if (j > 0) g.drawImage(W0.fold, 0, 0, 14, j, 101 - f, fy - 56, 14, j); }
    for (i = 0; i < 3; i++) {                                   // three tapers, one for each ghost
      p = clamp(laid - i, 0, 1); x = TAPER[i] - f; y = fy - 77;
      rect(g, x, y, 1, 2, 1);
      if (out) continue;
      if (trust && i === Math.floor(laid)) {                    // it trusts you: its flame stands still, and gives more light
        g.drawImage(HALO[2], x - 14, y - 21); flame(g, x, y, 3, 0, 0, 60 + i);
      } else if (p < 0.95) { if (p < 0.4 && end < 0.5 && HALO[0]) g.drawImage(HALO[0], x - 9, y - 14); flame(g, x, y, end > 0.5 || p > 0.6 ? 0 : p > 0.25 ? 1 : 2, Math.sin(t * 0.8 + i) * 0.08, t, 60 + i); }
      else for (j = 0; j < 9; j++) { q = wrap(j + t * 5, 9); rect(g, x + Math.round(Math.sin(q * 0.5 + t * 1.3 + i) * q * 0.28), y - Math.round(q * 2.1), 1, q < 5 ? 2 : 1, q < 4 ? 7 : 5); }
    }
    showFloor(g, W0.floor, cx, fy);
    f = Math.round(cx * 0.6);
    for (i = 0; i < 2; i++) {
      x = (i ? 153 : 27) - f;
      if (W0.rack) g.drawImage(W0.rack, x - 22, fy - 58);
      if (!out) for (j = 0; j < RACK.length; j++) flame(g, x + RACK[j][0], fy + RACK[j][2] - 11, end > 0.5 || (j + i) % 5 === 4 ? 0 : 1, Math.sin(t * 0.7 + j * 0.5) * 0.1, t, j + i * 20);
    }
    show(g, W0.lily, 0.62, cx, fy);
    for (i = 0; i < ROW.length; i++) {
      m = ROW[i]; x = m[0] - Math.round(cx * m[2]);
      if (x < -16 || x > 196) continue;
      q = habit * 1.7 - rnd(i, 1, 141) * 0.7; p = turn * 1.8 - rnd(i, 2, 141) * 0.8;
      j = q > 0.85 ? 2 : q > 0.3 || trust ? 1 : 0;
      if (p > 0.75) j = 4; else if (p > 0.3) j = 3;
      if (m[3] >= 0 && laid - m[3] > 0.5) j = 5;
      else if (end > 0.5 && j < 3) j = 0;
      y = fy + m[1] - 34 + (j === 0 && Math.sin(t * 1.1 + i * 2.3) > 0.55 ? 1 : 0);
      cv = W0.m[j + (m[2] < 0.8 ? 6 : 0)][m[4]];
      if (cv) g.drawImage(cv, x - 15, y);
    }
    if (o.mk > 0) { cv = W0.m[12 + MK[o.mk]][o.mf < 0 ? 1 : 0]; if (cv) g.drawImage(cv, Math.round(o.mx - cx) - 15, fy - 35); }
    if (trust && o.who && !o.who.hidden && !o.who.down) g.drawImage(HALO[2], Math.round(o.who.x - cx) - 14 + (o.who.flip ? -3 : 3), fy + Math.round(o.who.y) - 53);
    if (o.you && laid >= 1) echoes(g, t, cx, fy, o.you, Math.floor(laid));
    if (o.hold > 0) for (i = 0; i < 2; i++) person(g, o.hw, 'tell_G', 3, o.hx - cx + (i ? 1 : -1) * (15 + Math.round((1 - o.hold) * 26)), fy, i === 1, o.hold);      // the pallbearers
    by = top < -112 ? Math.max(-116, top + 12) : top - 24;        // on small screens the beam would hide the tapers
    show(g, W0.beam, 0.55, cx, fy + by);
    crows(g, t, o, cx, fy + by - 4, fy);
  }
  var BACKS = [-52, -20, 11, 169, 200, 232, 44, 75, 106, 137];
  function wakeFg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = Math.round(o.floorY - num(cam && cam.y)), top = num(o.top) - fy, turn = clamp(num(o.turn), 0, 1), habit = clamp(num(o.habit), 0, 1), i, x, y, q, side;
    if (!W0) buildWake();
    show(g, W0.vig, 1, cx, fy);
    for (i = 0; i < BACKS.length; i++) {
      x = BACKS[i] - Math.round(cx * 1.2); side = i < 6;
      if (x < -20 || x > 200) continue;
      q = clamp(habit * 1.6 - rnd(i, 3, 142) * 0.6, 0, 1);
      y = fy + (side ? 9 : 16) - Math.round(q * 3) + (q < 0.5 && Math.sin(t * 0.9 + i * 1.9) > 0.6 ? 1 : 0);
      if (side) y -= Math.round(clamp(turn * 1.5 - rnd(i, 4, 142) * 0.5, 0, 1) * 5);
      if (W0.back) g.drawImage(W0.back, x - 18 + Math.round(q * (x < 90 ? 2 : -2)), y);
    }
    for (i = 0; i < 9; i++) {                                   // petals and candle soot, very slow
      y = top + wrap(rnd(i, 5, 143) * 200 + t * (5 + (i % 4) * 1.5), 20 - top);
      x = Math.round(wrap(rnd(i, 6, 143) * 200 + Math.sin(t * 0.7 + i) * 7 - cx, 200) - 10);
      rect(g, x, fy + Math.round(y), i % 3 ? 1 : 2, 1, i % 3 ? 6 : 9);
    }
  }

  R.Art = R.Art || {};
  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.draught = { bg: draughtBg, fg: draughtFg };
  R.Art.ROOMS.wake = { bg: wakeBg, fg: wakeFg };
})(globalThis.RIVAL = globalThis.RIVAL || {});
