// SHOW ME MY RIVAL — rooms 1 and 6 (ROOMS.md 3): `nave`, the long dusk nave, and `moon`, the graveyard under the watching moon.
//
// Built like backgrounds.js: palette-indexed buffers, seeded masonry and 2x2 ordered dither, baked once per layer and lazily.
// A frame is a few drawImage calls plus 1-px motes; nothing is allocated per frame.
// Layers are baked TOP rows above and BOT rows below the feet line and anchored to o.floorY, so any arena from 118 to 210 is covered.
(function (R) {
  'use strict';

  var Pix = R.Pix, P = R.Pal.hex, W = 180, TOP = 236, BOT = 84, H = TOP + BOT;

  // ---- shared helpers --------------------------------------------------------------------------
  function h32(x, y, s) {
    var n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return (n ^ (n >>> 16)) >>> 0;
  }
  function rnd(x, y, s) { return h32(x, y, s) / 4294967296; }
  var B4 = [0, 2, 3, 1];
  function dth(x, y, lv) { return B4[((y & 1) << 1) | (x & 1)] < lv; }
  function bake(img) { return typeof document === 'undefined' ? null : Pix.toCanvas(img); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function num(v, d) { return typeof v === 'number' && v === v ? v : d; }
  function smooth(v) { return v * v * (3 - 2 * v); }
  // Two baked looks of one layer and the ordered dissolve between them, each step baked when first needed.
  function pair(a, b) { return { a: a, b: b, cv: [] }; }
  function step(p, k) {
    var i, m;
    if (p.cv[k]) return p.cv[k];
    m = Pix.clone(p.a);
    for (i = 0; i < m.d.length; i++) if (dth(i % m.w, (i / m.w) | 0, k)) m.d[i] = p.b.d[i];
    return (p.cv[k] = bake(m));
  }
  // Pick from a ramp: v = 2.5 is half way between ramp[2] and ramp[3]. Mostly flat, with a narrow dithered seam.
  function ramp(r, v, x, y) {
    v = clamp(v, 0, r.length - 1.001);
    var i = Math.floor(v), f = v - i, lv = f < 0.3 ? 0 : f < 0.45 ? 1 : f < 0.6 ? 2 : f < 0.75 ? 3 : 4;
    return r[dth(x, y, lv) ? i + 1 : i];
  }
  function noise(x, y, c, s) {                                   // smooth value noise, cell size c
    var gx = Math.floor(x / c), gy = Math.floor(y / c), fx = smooth(x / c - gx), fy = smooth(y / c - gy);
    var a = rnd(gx, gy, s), b = rnd(gx + 1, gy, s), d = rnd(gx, gy + 1, s), e = rnd(gx + 1, gy + 1, s);
    return (a + (b - a) * fx) * (1 - fy) + (d + (e - d) * fx) * fy;
  }
  function tileX(g, cv, period, scroll, y) {                     // a repeating layer, baked at least W + period wide
    var s = Math.round(scroll) % period; if (s < 0) s += period;
    if (cv) g.drawImage(cv, -s, y);
  }

  // ============================================================================================
  // 1. NAVE
  // ============================================================================================
  var FAR = 56, MID = 45, BAY = 72, FLOOR = 144;                 // layer periods
  var PILLARS = [102, 174, 246, 318];                            // world x of the pillars the fight can pass; the one at 30 is the player's from the start
  var DOOR_L = 58, DOOR_W = 230, PEW_P = 104;

  var FLAMES = [
    ['..l..', '..l..', '.lml.', '.lnl.', '.lnl.', '.kmk.', '..k..'],
    ['.....', '..l..', '.lml.', '.lnl.', '.lnl.', '.kmk.', '..k..'],
    ['...l.', '..l..', '.lml.', '.lnl.', '.lmk.', '.kmk.', '..k..'],
    ['.....', '.....', '.....', '..l..', '.lml.', '.kmk.', '..k..'],
    ['.....', '.....', 'l....', '.ll..', '.lml.', '.lnmk', '..kk.'],         // 4, 5: streaming in the wind from the doors
    ['.....', '.....', '.l...', 'llm..', '.lmm.', '..nmk', '..kk.']
  ];
  var WARM = { 1: [15, 15], 2: [15, 14], 3: [14, 14], 4: [14, 13], 5: [13, 12], 6: [13, 12], 7: [12, 11], 15: [14, 13], 14: [13, 24] };

  // The aisle: tall lancets full of dusk, violet at the head and ember at the sill.
  function buildAisle() {
    var w = FAR * 5, img = Pix.make(w, H), x, y, fy, u, c, hw, k, n, v;
    for (y = 0; y < H; y++) for (x = 0; x < w; x++) {
      fy = y - TOP; u = x % FAR - 28 + 0.5; hw = 10;
      c = fy > -50 ? 4 : fy > -140 ? 3 : 2;
      if (fy > -54 && fy <= -50) c = fy === -53 ? 5 : fy === -50 ? 3 : 4;                                   // sill course
      k = Math.floor((fy + 240) / 9); n = Math.floor((x % FAR + (k & 1) * 9) / 14);
      if (fy < -54 && (fy + 240) % 9 === 0 && rnd(n, k, 31) < 0.3) c = 2;
      if (fy > -50 && (fy + 240) % 9 === 0 && rnd(n, k, 32) < 0.3) c = 3;
      if (fy <= -54 && fy > -134) {
        if (fy < -108) hw = 10 * Math.sqrt(Math.max(0, 1 - Math.pow((-108 - fy) / 25, 1.7)));               // pointed head
        if (Math.abs(u) < hw + 3 && hw > 0) c = Math.abs(u) < hw + 1 ? 1 : (u > 0 ? 5 : 4);
        if (Math.abs(u) < hw) {
          v = (fy + 132) / 78 * 4.3 + (rnd(Math.floor(u / 4), Math.floor(fy / 6), 33) - 0.5) * 0.55;
          c = ramp([29, 30, 18, 19, 20, 21], v, x, y);
          if (Math.abs(u) < 1) c = 1;                                                                       // mullion and leading
          if ((fy + 200) % 15 === 0) c = 1;
          if (fy > -112 && Math.abs(Math.abs(u) + Math.abs(((fy + 200) % 15 + 15) % 15 - 7.5) - 7.5) < 0.6) c = 16;   // lozenge leads
        }
      }
      img.d[y * w + x] = c;
    }
    // each window throws its colour down the wall below it
    for (y = TOP - 49; y < TOP; y++) for (x = 0; x < w; x++) {
      u = x % FAR - 28 - (y - TOP + 50) * 0.32;
      if (Math.abs(u) < 11 && dth(x, y, Math.abs(u) < 7 && y < TOP - 20 ? 2 : 1)) img.d[y * w + x] = y < TOP - 26 ? 6 : 5;
    }
    return img;
  }
  // The far arcade: slim twin columns between the aisle and the nave, low contrast.
  function buildArcade() {
    var w = MID * 5, img = Pix.make(w, H), x, y, fy, u, r, c;
    for (y = 0; y < H; y++) for (x = 0; x < w; x++) {
      fy = y - TOP; u = x % MID - 22; c = 0;
      if (Math.abs(u) < 3) c = u === -2 ? 5 : u < 1 ? 4 : 3;
      if (fy > -92 && fy < -86 && Math.abs(u) < 5) c = fy === -91 ? 5 : fy > -88 ? 2 : 4;
      if (fy > -5 && Math.abs(u) < 5) c = 4;
      if (fy <= -92) {
        r = Math.abs(Math.abs(u) - 22.5);                                                                    // distance from the middle of the opening
        if (fy < -92 - 28 * Math.sqrt(Math.max(0, 1 - Math.pow(r / 20, 1.6)))) c = fy < -92 - 28 * Math.sqrt(Math.max(0, 1 - Math.pow(r / 17, 1.6))) || r > 18 ? 2 : 4;
      }
      img.d[y * w + x] = c;
    }
    return img;
  }
  var SHAFT = [3, 5, 6, 5, 4, 3, 4, 5, 6, 5, 4, 3, 4, 3, 2, 2];    // a clustered pier, 16 wide
  // The nave wall on the fighters' own plane: great piers, arches, a string course, the dark above.
  function buildWall() {
    var w = BAY * 4, img = Pix.make(w, H), x, y, fy, u, r, c, k, a, b;
    for (y = 0; y < H; y++) for (x = 0; x < w; x++) {
      fy = y - TOP; u = x % BAY - 30; if (u > 36) u -= BAY; c = 0;                                          // pier centred on world x = 30
      r = 36 - Math.abs(u);                                                                                  // from the middle of the bay
      if (fy <= -84) {
        a = -84 - 42 * Math.sqrt(Math.max(0, 1 - Math.pow(r / 28, 1.55)));
        b = -84 - 48 * Math.sqrt(Math.max(0, 1 - Math.pow(r / 33, 1.55)));
        if (fy < b) {
          c = 2; k = Math.floor((fy + 240) / 8);
          if ((fy + 240) % 8 === 0 && rnd(Math.floor((u + 40 + (k & 1) * 8) / 16), k, 41) < 0.35) c = 1;
          if (fy < b + 1.4 && fy > -140) c = 3;
        } else if (fy < a) c = fy > a - 1.6 ? 5 : (Math.floor(Math.atan2(-84 - fy, r) * 9) !== Math.floor(Math.atan2(-83 - fy, r) * 9)) ? 2 : fy > a - 4 ? 3 : 4;
        if (fy <= -140) c = fy === -140 ? 1 : fy === -141 ? 3 : fy === -142 ? 5 : fy === -143 ? 4 : c;
        if (fy < -146 && fy > -182 && r < 9 && fy > -178 + r * r * 0.12) c = r > 7 ? 3 : r < 1 ? 1 : ramp([29, 29, 17, 17], (fy + 180) / 12, x, y);   // clerestory slits
        if (fy < -190) c = fy < -206 ? 1 : dth(x, y, 2) ? 1 : 2;
      }
      if (u >= -8 && u < 8) {
        c = SHAFT[u + 8];
        if (fy < -140) c = c > 3 ? 3 : 2;
        if (fy < -190) c = c > 2 ? 2 : 1;
        if (fy > -84 && (fy + 84) % 28 === 27) c = Math.max(2, c - 1);
      }
      if (fy > -92 && fy <= -80 && Math.abs(u + 0.5) < (fy > -84 ? 9 : fy > -88 ? 10 : 11)) c = fy === -91 ? 7 : fy === -90 ? 6 : fy === -87 || fy === -83 ? 3 : u < 0 ? 5 : 4;
      if (fy > -10 && Math.abs(u + 0.5) < (fy > -6 ? 11 : 10)) c = fy === -9 ? 6 : fy === -5 ? 6 : fy === -1 ? 3 : u < -5 ? 5 : u < 5 ? 4 : 3;
      if (fy > 0) c = 0;
      // pews, a dark low rank between the piers
      if (fy > -15 && fy <= 0 && r < 21) {
        a = (r * 2 + 60) % 14; k = Math.abs((u < 0 ? -36 - u : 36 - u) + 21);
        if (fy === -14 || fy === -13) c = fy === -14 ? 13 : 15;
        else if (fy > -9 && fy < -6) c = fy === -8 ? 14 : 15;
        else if (k % 10 < 2) c = 15;
      }
      img.d[y * w + x] = c;
    }
    // iron coronas on the piers, unlit
    for (k = 0; k < 4; k++) corona(img, k * BAY + 30, false);
    return img;
  }
  var WICKS = [[-12, -57], [0, -60], [12, -57]];                 // flame feet around a pier, from its centre and the floor
  function corona(img, cx, lit) {
    var i, x, y;
    Pix.fill(img, cx - 14, TOP - 52, 29, 1, lit ? 25 : 5); Pix.fill(img, cx - 13, TOP - 51, 27, 1, lit ? 24 : 1);
    Pix.fill(img, cx - 8, TOP - 50, 17, 1, 1);
    for (i = 0; i < 3; i++) {
      x = cx + WICKS[i][0]; y = TOP + WICKS[i][1] + 1;
      Pix.fill(img, x - 1, y, 3, TOP - 52 - y, lit ? 11 : 12); Pix.fill(img, x + 1, y, 1, TOP - 52 - y, lit ? 12 : 13);
    }
  }
  // Candlelight on one bay: the wall pixels around the corona, remapped warm, as a sprite.
  var PR = 34;
  function buildPool(wall) {
    var img = Pix.make(PR * 2 + 1, 104), x, y, c, d, q, row, cx = BAY + 30, y0 = TOP - 94;
    var src = Pix.clone(wall); corona(src, cx, true);
    for (y = 0; y < 104; y++) for (x = 0; x <= PR * 2; x++) {
      c = Pix.get(src, cx - PR + x, y0 + y); q = Math.abs(y - 34);
      d = 1 - Math.sqrt((x - PR) * (x - PR) / (PR * PR) + q * q / (y > 34 ? 3600 : 1100));
      if (!c || d <= 0) continue;
      if (c === 25 || c === 24 || c === 11 || c === 12) { if (q < 10) { img.d[y * img.w + x] = c; continue; } }
      row = WARM[c]; if (!row) continue;
      q = d < 0.16 ? (dth(x, y, 1) ? 1 : 0) : d < 0.32 ? (dth(x, y, 2) ? 1 : 0) : d < 0.7 ? 1 : d < 0.8 ? (dth(x, y, 2) ? 2 : 1) : 2;
      if (q) img.d[y * img.w + x] = row[q - 1];
    }
    return img;
  }
  // Flagstones and the long carpet to the doors. lit = the doors stand open.
  function buildFloor(lit) {
    var w = FLOOR * 3, img = Pix.make(w, BOT), x, y, c, k, n, t, a, xx;
    for (y = 0; y < BOT; y++) for (x = 0; x < w; x++) {
      xx = x % FLOOR;
      k = y < 1 ? -1 : y < 6 ? 0 : y < 19 ? 9 : y < 26 ? 1 : 2;                                             // slab, carpet, slab, dark
      if (k === -1) c = rnd(xx >> 2, 0, 51) < 0.3 ? 5 : 6;
      else if (k === 0) { a = (xx + 7) % 24; c = y === 5 ? 3 : a === 0 ? 3 : y === 1 ? 5 : 4; }
      else if (k === 9) {
        t = y - 6;
        c = t === 0 || t === 12 ? 24 : t === 1 || t === 11 ? 16 : 17;
        if (t === 6 && xx % 12 === 5) c = 24;
        if ((t === 5 || t === 7) && xx % 12 === 5 || t === 6 && (xx % 12 === 4 || xx % 12 === 6)) c = 16;
        if (t > 1 && t < 11 && rnd(xx >> 1, y, 52) < 0.04) c = 16;
      } else if (k === 1) { a = (xx + 19) % 36; c = y === 25 ? 1 : a === 0 ? 1 : y === 19 ? 4 : 3; }
      else { a = (xx + 3) % 48; c = y === 26 ? 3 : (y - 26) % 11 === 10 || a === 0 ? 1 : y < 37 ? 2 : 1; }
      if (lit) c = c === 6 ? 21 : c === 5 ? (y ? 13 : 20) : c === 4 ? 13 : c === 3 ? 14 : c === 2 ? 15 : c === 17 ? 18 : c === 16 ? 17 : c === 24 ? 21 : c;
      else if (k !== 9) {                                                                                    // the windows' rose light lies on the stone
        a = (xx + y) % BAY - 60 + 18; if (Math.abs(a) < 13 && c > 2 && y > 0 && y < 26 && dth(x, y, Math.abs(a) < 8 ? 2 : 1)) c = c === 3 ? 29 : 30;
      }
      img.d[y * w + x] = c;
    }
    return img;
  }

  // The end wall and its portal, drawn over the arcade from doorX - DOOR_L on.
  function inPortal(u, fy, m) {                                  // is (u from the axis, fy) inside the pointed opening grown by m?
    var hw = 28 + m, q;
    if (Math.abs(u) >= hw) return false;
    if (fy > -58) return true;
    q = Math.pow(Math.abs(u) / hw, 1.6);
    return fy > -58 - (40 + m) * Math.sqrt(1 - q);
  }
  function buildEnd(lit) {
    var img = Pix.make(DOOR_W, H), x, y, fy, u, c, k, n, r, a, i;
    for (y = 0; y < TOP + 1; y++) for (x = 0; x < DOOR_W; x++) {
      fy = y - TOP; u = x - DOOR_L + 0.5;
      k = Math.floor((fy + 240) / 9); n = Math.floor((x + (k & 1) * 10) / 20);
      c = fy < -190 ? (dth(x, y, fy < -204 ? 4 : 2) ? 1 : 2) : 3;
      if ((fy + 240) % 9 === 0 && rnd(n, k, 61) < 0.5 || (x + (k & 1) * 10) % 20 === 0 && rnd(n, k, 62) < 0.35) c = 2;
      if (u < -43) { c = SHAFT[Math.min(15, Math.floor(u + DOOR_L))] || 3; if (fy < -150) c = Math.max(2, c - 1); if ((fy + 200) % 28 === 0) c = 3; }   // the corner pier
      if (u > 58 && u < 74) c = Math.max(2, SHAFT[Math.floor(u - 58)] - 1);
      // stepped archivolts
      for (i = 3; i >= 0; i--) if (inPortal(u, fy, 3 + i * 4)) {
        c = i === 3 ? 4 : i === 2 ? 5 : i === 1 ? 3 : 6;
        if (!inPortal(u, fy, 2 + i * 4)) c = c > 4 ? c + 1 : c;
        if (fy > -60 && fy < -55) c = fy === -59 ? 7 : 4;
      }
      // the rose
      a = fy + 127; r = Math.sqrt(u * u + a * a);
      if (r < 22) {
        n = Math.atan2(a, u) / Math.PI * 6; k = Math.abs(n - Math.round(n)) * r * 0.55;
        c = r > 19.5 ? 5 : r > 18 ? 1 : r > 17 ? 17 : k < 0.55 && r > 4 ? 1 : Math.abs(r - 10.5) < 0.6 ? 1 : r < 4 ? (r < 2.6 ? 21 : 1)
          : r < 10 ? (Math.round(n) & 1 ? 20 : 19) : ((Math.floor(n + 12) & 1) ? 18 : 30);
        if (lit) c = c === 30 ? 20 : c === 18 ? 21 : c === 19 || c === 20 ? 22 : c === 17 ? 20 : c === 21 ? 23 : c;
      }
      img.d[y * DOOR_W + x] = c;
    }
    return img;
  }
  // What is outside: a low sun on the edge of the world, spires under it, too bright to look at.
  function buildLeaves(k) {                                      // k = 0 shut .. 8 wide open; 60 x 100, axis at 30
    var img = Pix.make(60, 100), x, y, fy, u, c, d, w = Math.round(28 * Math.cos(k / 8 * 1.32)), q, s, sk;
    for (y = 0; y < 100; y++) for (x = 0; x < 60; x++) {
      fy = y - 99; u = x - 30 + 0.5;
      if (!inPortal(u, fy, 0)) continue;
      d = Math.sqrt(u * u + (fy + 30) * (fy + 30) * 0.7);
      c = ramp([23, 23, 22, 22, 21, 21, 20], d / 11, x, y);
      if (fy > -17 - (h32(x >> 2, 3, 71) % 5) - (x % 13 === 4 ? 6 : 0) - (x === 46 || x === 11 ? 5 : 0)) c = d < 17 ? 22 : 20;
      if (fy > -8) c = fy > -7 ? (fy & 1 ? 21 : 22) : 20;                                                    // the steps
      s = 28 - Math.abs(u);                                                                                  // from the hinge
      if (s < w) {
        q = s / w * 28; sk = (k / 8) * (1 - s / w) * 3;                                                        // plank coordinate
        c = Math.floor(q) % 7 === 0 ? 1 : Math.floor(q) % 7 === 1 ? 14 : 15;
        if (Math.abs(((-fy + sk) % 24) - 12) < 1.6) c = Math.floor(q) % 7 === 3 ? 7 : 5;
        if (q > 22 && q < 25 && fy > -46 && fy < -40) c = 25;
        if (s > w - 2 && k) c = 21; else if (k > 2 && s > w - 4) c = 24;
        if (!k && s > 27) c = fy < -84 ? 20 : 22;                                                            // shut, a seam of day still shows
        if (!k && fy > -2) c = 21;
      }
      img.d[y * 60 + x] = c;
    }
    return img;
  }
  // Day in the dusty air, from the doors back down the whole nave.
  var AIR = 530;
  function buildAir(lv) {
    var img = Pix.make(AIR, TOP + 1), x, y, fy, dx, d, a, v, c, st;
    for (y = TOP - 190; y <= TOP; y++) for (x = 0; x < AIR; x++) {
      fy = y - TOP; dx = x - 370; if (inPortal(dx + 0.5, fy, 0)) continue;
      d = Math.sqrt(dx * dx * (dx < 0 ? 0.55 : 1) + (fy + 32) * (fy + 32)); a = Math.atan2(fy + 32, -dx);
      st = noise(a * 60 + 400, 3, 5, 81) + 0.35 * noise(a * 60 + 400, 9, 2, 82);
      v = (lv === 2 ? 3.1 : 2) - d / 58 + (st > 0.72 ? 1.05 : st > 0.55 ? 0.2 : -0.95) * (lv === 2 ? 1 : 0.8);
      if (d < 44) v += (44 - d) / 16;
      if (d > 80 && fy > -56) v -= Math.min(1, (d - 80) / 50);                                                // calm air behind the fighters
      if (v <= 0.6) continue;
      st = v < 1.2 ? 1 : v < 3.4 ? 2 : 3;
      if (!dth(x, y, st)) continue;
      c = v < 1.4 ? 14 : v < 2.8 ? 24 : v < 3.8 ? 20 : 21;
      img.d[y * AIR + x] = c;
    }
    return img;
  }
  function buildFgPillar(lit) {
    var img = Pix.make(34, H), x, y, fy, c, e;
    for (y = 0; y < H; y++) for (x = 0; x < 34; x++) {
      fy = y - TOP; e = fy > 8 ? 0 : fy > 2 ? 2 : fy < -150 ? 0 : 4;
      if (x < e || x >= 34 - e) continue;
      c = x === e ? 4 : x === 33 - e ? (lit ? 21 : 5) : x === 32 - e ? (lit ? 24 : 3) : x > 24 ? 2 : x === 11 || x === 20 ? 2 : 1;
      if ((fy === 3 || fy === 9) && x > e + 1 && x < 32 - e) c = 3;
      img.d[y * 34 + x] = c;
    }
    return img;
  }
  function buildFgPews(lit) {
    var w = PEW_P * 3, img = Pix.make(w, 60), x, y, u, t;
    for (x = 0; x < w; x++) {
      u = x % PEW_P;
      t = u < 9 ? [5, 2, 1, 0, 0, 0, 1, 2, 5][u] : u < 88 ? 9 : 99;
      for (y = t; y < 60; y++) img.d[y * w + x] = y === t ? (lit ? 24 : 4) : y === t + 1 && u > 8 ? 2 : 1;
    }
    return img;
  }

  // What the fight does to a pier, and keeps. Stage 1: a bite out of the shaft. Stage 2: the middle of it is gone.
  var HOLE = 62;                                                 // the wound reaches from here down to 6 above the floor
  function buildWound(k) {
    var img = Pix.make(44, HOLE + 5), x, y, fy, u, c, a, b, d, i;
    for (y = 0; y < HOLE + 5; y++) for (x = 0; x < 44; x++) {
      fy = y - HOLE; u = x - 22; c = 0;
      if (k < 2 && u >= -8 && u < 8) {
        d = Math.sqrt(u * u * 0.9 + (fy + 27) * (fy + 27) * 0.45) + (rnd(x >> 1, y >> 1, 201) - 0.5) * 3.4;
        c = d < 4.6 ? 1 : d < 7 ? (u + fy + 27 < 0 ? 2 : 6) : d < 8.4 ? (u + fy + 27 < 0 ? 3 : 7) : 0;
        for (i = 0; i < 4; i++) { a = (i & 1 ? 1 : -1) * (1 + Math.abs(fy + 27) * (0.16 + i * 0.05)) + Math.sin(fy * 0.8 + i * 2) * 1.2; if (Math.abs(u - a) < 0.6 && (i < 2 ? fy < -32 && fy > -56 : fy > -22 && fy < -9)) c = 1; }
      } else if (k > 1 && u >= -8 && u < 8) {
        a = -54 + Math.abs(rnd(x >> 1, 1, 202) * 11 - (u + 8) * 0.5); b = -15 + rnd(x >> 1, 2, 202) * 6 + u * 0.4;        // broken teeth, above and below
        if (fy < a) c = fy > a - 1.6 ? 1 : fy > a - 3 ? 2 : SHAFT[u + 8]; else if (fy > b) c = fy < b + 1.4 ? 8 : fy < b + 2.6 ? 6 : SHAFT[u + 8];
        if (fy > -10) c = 0;
      }
      a = (k > 1 ? 9 : 4) * (1 - Math.pow(Math.abs(u) / (k > 1 ? 22 : 14), 1.4)) * (0.55 + rnd(x >> 2, 3, 203) * 0.8);              // rubble at its foot
      if (fy > 3 - a && fy < 4) c = fy < 4.4 - a ? 7 : rnd(x >> 1, y >> 1, 204) < 0.35 ? 3 : (x + y) % 5 ? 5 : 4;
      if (c) img.d[y * 44 + x] = c;
    }
    return img;
  }
  var woundT = [0, 0, 0, 0, 0], woundK = [0, 0, 0, 0, 0];
  function hole(g, cv, period, scroll, x, y0, dx, dy, w, h) {    // the same wall, seen where the stone was
    var s = Math.round(scroll) % period; if (s < 0) s += period;
    if (x + dx < 0) { w += x + dx; dx = -x; } if (w > 0 && cv) g.drawImage(cv, s + x + dx, dy + TOP, w, h, x + dx, y0 + TOP + dy, w, h);
  }
  function box(g, c, x, y, w, h) { g.fillStyle = P[c]; g.fillRect(x, y, w, h); }
  function wounds(g, e, cx, fy, t, o) {
    var B = o.broken, i, x, k, j, u, a, b;
    for (i = 0; i < 5; i++) {
      k = B ? B[i] | 0 : 0; if (k !== woundK[i]) { woundT[i] = k > woundK[i] ? t : -9; woundK[i] = k; }
      x = 30 + i * BAY - cx; if (!k || x < -60 || x > W + 60) continue;
      if (!e.wound[k]) e.wound[k] = bake(buildWound(k));
      if (k > 1) for (j = 0; j < 2; j++) {
        hole(g, e.aisle, FAR, cx * 0.3 + 600, x, fy - TOP, j ? -8 : -15, j ? -49 : -62, j ? 16 : 30, j ? 40 : 13);
        hole(g, e.arcade, MID, cx * 0.6 + 600, x, fy - TOP, j ? -8 : -15, j ? -49 : -62, j ? 16 : 30, j ? 40 : 13);
      }
      g.drawImage(e.wound[k], x - 22, fy - HOLE);
      if (k > 1) {                                               // its crown of candles lies in the rubble, still burning
        box(g, 25, x - 13, fy - 5, 12, 1); g.fillRect(x - 2, fy - 4, 13, 1); box(g, 24, x - 11, fy - 4, 10, 1);
        if (openness(o) < 0.6) for (j = 0; j < 2; j++) g.drawImage(flameCv[h32(i + j, Math.floor(t / 0.14 + j * 0.4), 5) % 3], x - 11 + j * 15, fy - 12 + j);
      }
      u = t - woundT[i]; if (u < 0 || u > 0.75) continue;
      for (j = 0; j < 11; j++) {                                 // blocks thrown the way the body went
        a = x + (o.smashD || 1) * u * (20 + rnd(i, j, 205) * 150); b = -14 - rnd(j, i, 206) * 40 - u * (30 + rnd(j, i, 207) * 90) + 420 * u * u; if (b > 0) b = -Math.abs(Math.sin(u * 14 + j)) * 3;
        k = 2 + j % 4; a = Math.round(a); b = fy + Math.round(b); box(g, j % 3 ? 6 : 8, a, b - k, k + 1, k); box(g, 3, a, b - 1, k + 1, 1);
      }
      for (j = 0; j < 9; j++) { k = Math.round(9 * (1 - u / 0.75) * (0.5 + rnd(j, 1, 208))); g.fillStyle = P[j & 1 ? 7 : 6]; a = x + (rnd(j, 2, 208) - 0.5) * (24 + u * 90); b = fy - 6 - rnd(j, 3, 208) * 46 - u * 14; for (; k > 0; k -= 2, b += 2) g.fillRect(Math.round(a) - k + (j & 1), Math.round(b), k * 2, 1); }
    }
  }
  function furrows(g, cx, fy, T) {                               // where steel and heels were dragged down the carpet
    var i, x, a, b;
    if (T) for (i = 0; i + 1 < T.length; i += 2) {
      a = Math.min(T[i], T[i + 1]); b = Math.max(T[i], T[i + 1]);
      for (x = Math.max(a, cx - 6 - (cx - 6 - a) % 6); x < b && x < cx + W; x += 6) {
        box(g, 1, Math.round(x) - cx, fy + 9 + (h32(x | 0, i, 209) & 1), 6, 1); box(g, 15, Math.round(x) - cx, fy + 13 + (h32(x | 0, i, 210) & 1), 5, 1);
        if (h32(x | 0, i, 211) % 3 === 0) box(g, 19, Math.round(x) - cx + 2, fy + 8, 2, 1);
      }
    }
  }

  var nv = null, flameCv = null;
  function naveArt() {
    var wall, i;
    if (nv) return nv;
    nv = { aisle: bake(buildAisle()), arcade: bake(buildArcade()), wall: null, pool: null, floor: pair(buildFloor(false), buildFloor(true)),
           end: pair(buildEnd(false), buildEnd(true)), leaves: [], air: [null, null, null], wound: [],
           fgP: [bake(buildFgPillar(false)), bake(buildFgPillar(true))], fgPew: [bake(buildFgPews(false)), bake(buildFgPews(true))] };
    wall = buildWall(); nv.wall = bake(wall); nv.pool = bake(buildPool(wall));
    flameCv = []; for (i = 0; i < FLAMES.length; i++) flameCv.push(bake(Pix.parse(FLAMES[i])));
    return nv;
  }
  function openness(o) { return clamp(Math.max(num(o.doors, 0), num(o.turn, 0)), 0, 1); }

  function pierLight(g, e, sx, fy, t, i, kind, wind) {           // kind 0..1: how well the candles have caught
    var k, f;
    if (sx < -PR || sx > W + PR) return;
    if (kind > 0.45) g.drawImage(e.pool, sx - PR, fy - 94);
    for (k = 0; k < 3; k++) {
      if (kind < (k + 1) * 0.25) continue;
      f = kind < 0.6 ? 3 : wind ? 4 + ((Math.floor(t * 11 + k + i) & 1)) : h32(i * 3 + k, Math.floor(t / 0.14 + k * 0.3), 5) % 3;
      g.drawImage(flameCv[f], sx + WICKS[k][0] - 2, fy + WICKS[k][1] - 6);
    }
  }
  function naveBg(g, t, cam, o) {
    var e = naveArt(), cx = Math.round(num(cam && cam.x, 0)), fy = Math.round(num(o.floorY, 172) - num(cam && cam.y, 0)), y0 = fy - TOP;
    var open = openness(o), turn = clamp(num(o.turn, 0), 0, 1), end = clamp(num(o.end, 0), 0, 1), flash = num(o.flash, 0);
    var doorX = Math.round(num(o.doorX, 360)), sd = doorX - cx, passed = num(o.passed, 0), ld = Math.round(open * 4), i, k, x, y, u, s;
    tileX(g, e.aisle, FAR, cx * 0.3 + 600, y0);
    tileX(g, e.arcade, MID, cx * 0.6 + 600, y0);
    // motes hanging in the window light
    for (i = 0; i < 14; i++) {
      x = (((i * 53 - cx * 0.45 + Math.sin(t * 0.3 + i) * 5) % 190) + 190) % 190 - 5; y = fy - 118 + (i * 37 + t * (1.5 + i % 3)) % 74;
      g.fillStyle = P[i % 3 ? 20 : 21]; g.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    tileX(g, e.wall, BAY, cx, y0);
    tileX(g, step(e.floor, ld), FLOOR, cx, fy);
    furrows(g, cx, fy, o.torn);
    if (!o.snuffed) {
      if (!(o.broken && o.broken[0] > 1)) pierLight(g, e, 30 - cx, fy, t, 0, 1, open > 0.6);
      pierLight(g, e, -42 - cx, fy, t, 7, 1, open > 0.6);
    }
    for (i = 0; i < PILLARS.length; i++) {
      if (PILLARS[i] > doorX - DOOR_L - 12) break;
      if (passed > i && !(o.broken && o.broken[i + 1] > 1)) pierLight(g, e, PILLARS[i] - cx, fy, t, i + 1, clamp(passed - i, 0, 1), open > 0.6);
    }
    wounds(g, e, cx, fy, t, o);
    // the end of the nave
    if (sd - DOOR_L < W) {
      g.drawImage(step(e.end, open > 0.05 ? Math.min(4, ld + 1) : 0), sd - DOOR_L, y0);
      k = Math.round(smooth(open) * 8);
      if (!e.leaves[k]) e.leaves[k] = bake(buildLeaves(k));
      g.drawImage(e.leaves[k], sd - 30, fy - 99);
      if (k === 0) { g.fillStyle = P[21]; g.fillRect(sd - 26, fy, 52, 1); g.fillStyle = P[24]; g.fillRect(sd - 22, fy + 1, 44, 1); g.fillRect(sd - 3, fy + 2, 6, 3); }
    }
    if (open > 0.2) {
      k = open > 0.7 || flash > 0.4 ? 2 : 1;
      if (!e.air[k]) e.air[k] = bake(buildAir(k));
      g.drawImage(e.air[k], sd - 370, y0);
      // a blade of day down the floor, widest at the sill
      for (i = 0; i < 24; i++) {
        u = Math.round((30 + i * 3.2) * open + Math.sin(t * 2 + i) * 0.7); x = Math.max(0, sd - u - i * 3); s = Math.min(W, sd + u - (i >> 1)) - x;
        if (s <= 0) continue;
        if (i < 3) { g.fillStyle = P[i < 2 ? 23 : 22]; g.fillRect(x, fy + i, s, 1); }
        else if (i < 15 || !(i & 1)) { g.fillStyle = P[i < 9 ? 22 : i < 17 ? 21 : 20]; g.fillRect(x + (i & 1), fy + i, i & 1 ? Math.max(0, s >> 1) : s, 1); }
      }
      // lit edges on every pier that faces the doors
      for (i = -1; i < 6; i++) {
        x = 30 + i * BAY; if (x > doorX - DOOR_L - 12) break;
        k = o.broken && o.broken[i] > 1 ? 24 : 70;
        g.fillStyle = P[open > 0.7 ? 21 : 20]; g.fillRect(x + 7 - cx, fy - 79, 1, k); g.fillRect(x + 10 - cx, fy - 91, 1, 5); g.fillRect(x + 10 - cx, fy - 5, 1, 5);
        g.fillStyle = P[24]; g.fillRect(x + 6 - cx, fy - 79, 1, k); g.fillStyle = P[13]; g.fillRect(x + 4 - cx, fy - 79, 2, k);
      }
    }
    // the burst: rolling dust off the sill while the doors are flung
    if (turn > 0.02 && turn < 0.98) for (i = 0; i < 26; i++) {
      u = rnd(i, 1, 91); s = turn * (0.6 + u); x = sd - Math.round(s * (60 + 190 * rnd(i, 2, 91))); y = fy - Math.round(rnd(i, 3, 91) * 60 * Math.sqrt(s)) - 1;
      k = Math.round((1 - Math.abs(turn * 2 - 1)) * (3 + u * 6)); g.fillStyle = P[i & 1 ? 13 : 24];
      for (y -= k; k > 0; k -= 2, y += 2) g.fillRect(x - k + (i & 1), y + k, k * 2, 1);
    }
    if (end > 0.05 && sd > -60 && sd < W + 60) {                 // the finisher: the doorway takes everything
      k = Math.round(30 + 95 * end);
      for (i = 0; i < 180; i++) {
        s = (i - 40) / (k * 1.15); u = 1 - s * s; if (u <= 0) continue;
        u = Math.round(k * Math.sqrt(u) * Math.min(1, end * 2.5));
        g.fillStyle = P[21]; if (!(i & 3)) g.fillRect(sd - u - 14, fy - i, u * 2 + 28, 1);
        g.fillStyle = P[22]; if (i & 1) g.fillRect(sd - u - 6, fy - i, u * 2 + 12, 1);
        g.fillStyle = P[23]; g.fillRect(sd - u, fy - i, u * 2, 1);
      }
    }
  }
  // Near piers never stop in front of the fighters: each waits at a screen edge and sweeps across as the fight goes by.
  var NEAR = [44, 128, 212], sweep = [], lastT = -1;
  function naveFg(g, t, cam, o) {
    var e = naveArt(), cxf = num(cam && cam.x, 0), cx = Math.round(cxf), fy = Math.round(num(o.floorY, 172) - num(cam && cam.y, 0));
    var open = openness(o), i, s, x, a, b, q, side, lit = open > 0.5 ? 1 : 0;
    if (t < lastT || t - lastT > 1) sweep.length = 0;
    lastT = t;
    tileX(g, e.fgPew[lit], PEW_P, cx * 1.5 + 600, fy + 19);
    for (i = 0; i < NEAR.length; i++) {
      side = cxf > NEAR[i] ? 1 : 0; s = sweep[i];
      if (!s) s = sweep[i] = { side: side, at: -9 };
      if (s.side !== side) { s.side = side; s.at = t; }
      a = 172 + Math.max(0, (NEAR[i] - cxf) * 1.6); b = -24 - Math.max(0, (cxf - NEAR[i]) * 1.6);
      q = smooth(clamp((t - s.at) / 0.34, 0, 1)); if (!side) q = 1 - q;
      x = Math.round(a + (b - a) * q);
      if (x > -34 && x < W) g.drawImage(e.fgP[lit], x, fy - TOP);
    }
    // wind through the open doors: leaves of light, always toward the player
    if (open > 0.3) for (i = 0; i < Math.round(26 * open); i++) {
      s = 46 + rnd(i, 1, 95) * 80; x = 200 - ((rnd(i, 2, 95) * 240 + t * s + cxf) % 240);
      q = rnd(i, 3, 95); a = fy + 16 - q * 128 + Math.sin(t * (1.6 + q * 2) + i * 2.1) * 7 + (x - 90) * 0.1;
      if (Math.abs(x - 60) < 14 && a > fy - 50 && a < fy && i & 1) continue;
      g.fillStyle = P[i % 5 === 0 ? 23 : i % 3 ? 21 : 20]; b = Math.floor(t * 9 + i) % 4;
      if (i % 3 === 0) { g.fillRect(Math.round(x), Math.round(a), b === 0 ? 1 : b === 2 ? 3 : 2, b === 0 ? 2 : 1); if (b === 1) g.fillRect(Math.round(x) + 1, Math.round(a) - 1, 2, 1); }
      else g.fillRect(Math.round(x), Math.round(a), i % 3, 1);
    }
  }

  // ============================================================================================
  // 6. MOON
  // ============================================================================================
  var MR = 70, MS = MR * 2 + 1, PADX = 40;                       // moon radius; side margin of the near layers
  // A crescent of raw rock round every crater; the light comes from below, as if from a lantern held under a face.
  var CRATERS = [[24, 78, 7], [44, 112, 9], [112, 104, 11], [70, 118, 5], [90, 126, 4], [30, 34, 6], [112, 30, 7], [52, 18, 4], [90, 13, 5], [128, 74, 5], [70, 92, 6], [14, 58, 4], [84, 104, 3], [60, 132, 4]];
  function buildMoon(dark) {
    var img = Pix.make(MS, MS), x, y, dx, dy, r, v, i, q, d;
    for (y = 0; y < MS; y++) for (x = 0; x < MS; x++) {
      dx = x - MR; dy = y - MR; r = Math.sqrt(dx * dx + dy * dy); if (r > MR + 0.3) continue;
      v = 2.0 + dy / MR * 1.55 + (noise(x, y, 26, 101) - 0.5) * 2.1 + (noise(x, y, 9, 102) - 0.5) * 0.8;
      if (r > MR - 9) v -= (r - MR + 9) / 9 * (dy > 20 ? -0.5 : 1.1);
      for (i = 0; i < CRATERS.length; i++) {
        q = CRATERS[i]; d = Math.sqrt((x - q[0]) * (x - q[0]) + (y - q[1]) * (y - q[1]) * 1.25);
        if (d < q[2]) v += d > q[2] - 1.7 ? (y < q[1] ? 0.9 : -0.9) : (y < q[1] ? 0.1 : -0.7);
      }
      img.d[y * MS + x] = dark ? (r > MR - 1.2 ? 19 : r > MR - 2.4 ? 17 : v > 3 && r < MR - 5 ? (dth(x, y, 1) ? 16 : 1) : 1) : ramp([4, 5, 6, 7, 8, 9], v, x, y);
    }
    return img;
  }
  // The eyes: [centre x, y in the moon, half length, reach of the upper lid, of the lower, slant, upright]
  var EYES = [[36, 58, 23, 13, 8, 0.10, 0], [104, 58, 23, 13, 8, -0.10, 0], [70, 28, 19, 11, 11, 0, 1]], STEPS = 7;
  var EW = 64, EH = 54;
  function lid(e, u, q) {                                        // [near, far] edges of the opening at u along the eye
    var s = u / e[2], c = 1 - s * s, seam;
    if (c <= 0) return null;
    c = Math.pow(c, 0.85); seam = e[6] ? 0 : e[4] * 0.75 * c;
    return [seam + (-e[3] * c - seam) * q + e[5] * u, seam + (e[4] * c - seam) * q + e[5] * u];
  }
  function buildLids(moon, e, k, dark) {
    var img = Pix.make(EW, EH), x, y, u, v, l, q = k / (STEPS - 1), c, up, dn, m, SH = { 9: 8, 8: 7, 7: 6, 6: 5, 5: 4, 4: 3 }, d, full;
    for (y = 0; y < EH; y++) for (x = 0; x < EW; x++) {
      c = Pix.get(moon, e[0] - EW / 2 + x, e[1] - EH / 2 + y);
      u = e[6] ? y - EH / 2 : x - EW / 2; v = e[6] ? x - EW / 2 : y - EH / 2;
      l = lid(e, u, q); full = lid(e, u * 0.8, 1);
      if (!c) continue;
      if (!full || v < full[0] - 6 || v > full[1] + 5) c = 0;                                                // outside the socket the moon itself shows
      else {
        m = v > full[0] - 4 && v < full[1] + 3;                                                              // the socket is sunk and bruised
        if (!dark) { if (m || dth(x, y, 2)) c = SH[c] || c; if (m && dth(x, y, 1)) c = SH[c] || c; }
        else if (q > 0.2 && dth(x, y, m ? 2 : 1)) c = m ? 17 : 16;
        d = v - full[0];                                                                                     // folds of skin
        if (!dark && (Math.abs(d + 3) < 0.6 || (Math.abs(d - 3) < 0.55 && q < 0.65)) && Math.abs(u) < e[2] - 2) c = 3;
        if (!dark && Math.abs(v - full[1] - 2.5) < 0.55 && Math.abs(u) < e[2] - 6) c = 4;
      }
      if (l) {
        up = v - l[0]; dn = l[1] - v;
        if (k && up >= 0 && dn >= 0) c = up < 1 ? (dark ? 18 : 1) : up < 2 && k > 2 && !dark ? 7 : 0;             // the opening, and the lid's shadow on the wet
        else if (!k) c = Math.abs(up) < 0.75 ? (dark ? 16 : 1) : up > 0 && up < 1.9 ? (dark ? 0 : 17) : up < 0 && up > -2 ? (dark ? 0 : 4) : c;     // shut: a wet seam
        else if (up < 0 && up > -1.2) c = dark ? 19 : 17;
        else if (up <= -1.2 && up > -2.3) c = dark ? 17 : 16;
        else if (dn < 0 && dn > -1.2) c = dark ? 20 : ((x * 7) % 11) < 3 ? 10 : 18;
        else if (dn <= -1.2 && dn > -2.4) c = 17;
      } else if (Math.abs(u) < e[2] + 4 && Math.abs(v - e[5] * u) < 0.6) c = dark ? 16 : 3;                       // the corner crease
      img.d[y * EW + x] = c;
    }
    return img;
  }
  function buildBall(e, dark) {                                  // the wet white, under everything
    var img = Pix.make(EW, EH), x, y, u, v, l, c, i, j, r;
    for (y = 0; y < EH; y++) for (x = 0; x < EW; x++) {
      u = e[6] ? y - EH / 2 : x - EW / 2; v = e[6] ? x - EW / 2 : y - EH / 2; l = lid(e, u, 1);
      if (!l || v < l[0] - 1 || v > l[1] + 1) continue;
      r = Math.abs(u) / e[2] * 2.3 + (v < 0 && !e[6] ? 0.5 : 0) + Math.abs(v) / 12;
      img.d[y * EW + x] = dark ? ramp([22, 21, 20, 19, 18, 17], r * 1.45, x, y) : ramp([10, 9, 9, 8, 7, 18], r * 1.35 + (v < l[0] + 4 && !e[6] ? 0.8 : 0), x, y);
    }
    for (i = 0; i < 7; i++) {                                    // veins creep in from the corners
      u = (i & 1 ? 1 : -1) * (e[2] - 2); v = (rnd(i, 1, 111) - 0.5) * 7;
      for (j = 0; j < 7 + h32(i, 2, 111) % 7; j++) {
        x = Math.round((e[6] ? v : u) + EW / 2); y = Math.round((e[6] ? u : v + e[5] * u) + EH / 2);
        if (Pix.get(img, x, y)) Pix.set(img, x, y, dark ? 18 : j < 5 ? 18 : 19);
        u -= i & 1 ? 1 : -1; v += (rnd(i, j, 112) - 0.5) * 2;
      }
    }
    return img;
  }
  function buildIris(up, dark, pin) {                            // 21 x 21; the upright eye has a slit
    var img = Pix.make(21, 21), x, y, dx, dy, r, a, c, R0 = up ? 9.4 : 8.4, pr;
    for (y = 0; y < 21; y++) for (x = 0; x < 21; x++) {
      dx = x - 10; dy = y - 10; r = Math.sqrt(dx * dx + dy * dy); if (r > R0) continue;
      a = h32(Math.round(Math.atan2(dy, dx) * 4), 1, 121) % 3;
      c = r > R0 - 1.2 ? 1 : r > R0 - 3 ? 16 : a === 0 ? 18 : a === 1 ? 17 : r < 5 ? 19 : 17;
      pr = up ? Math.abs(dx) / (pin ? 0.8 : 2.3) + Math.abs(dy) / 8.2 : r / (pin ? 1.3 : 3.6);
      if (pr < 1) c = 1;
      if (dark) c = pr < 1 ? 23 : pr < 1.45 ? 20 : r > R0 - 1.2 ? 18 : 1;
      else if ((dx === -3 || dx === -4) && (dy === -4 || dy === -3) || dx === 3 && dy === 4) c = 23;
      img.d[y * 21 + x] = c;
    }
    return img;
  }

  function buildSky(dark) {                                      // centred on the moon: a red breath round it, then nothing
    var w = W + 2 * PADX, h = 380, img = Pix.make(w, h), x, y, dx, dy, r, v, a;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      dx = x - w / 2; dy = y - 190; r = Math.sqrt(dx * dx + dy * dy); a = Math.atan2(dy, dx) * 9 + 40;
      if (dark) { v = 4.8 - (r - MR) / 9 + (noise(a, 5, 1, 132) - 0.5) * 2.2 * Math.min(1, (r - MR) / 14); img.d[y * w + x] = ramp([1, 16, 16, 17, 18, 19], Math.max(v, dy > 0 ? 1.4 : 0.6), x, y); }
      else {
        v = 2.7 - (r - MR) / 17 + (noise(x, y * 2.6, 34, 131) - 0.5) * 1.5;
        img.d[y * w + x] = ramp([1, 2, 16, 17], Math.max(0.2, v), x, y);
      }
    }
    return img;
  }
  function stone(img, x, base, w, h, lean, kind, C) {            // one crooked marker; C = [body, shade, rim, side the light is on]
    var i, u, sx, hw, c, on;
    for (i = 0; i < h; i++) {
      sx = x + Math.round(lean * i);
      for (u = 0; u < w; u++) {
        hw = (w - 1) / 2; on = true;
        if (kind === 0 && i > h - 1 - hw) on = Math.abs(u - hw) <= Math.sqrt(Math.max(0, hw * hw + 0.6 - Math.pow(i - (h - 1 - hw), 2)));
        if (kind === 1) on = Math.abs(u - hw) < Math.max(1, w * 0.14) || (i > h * 0.58 && i < h * 0.58 + Math.max(2, w * 0.24));
        if (kind === 2 && i > h - 3) on = u < w - 2 - (i - h + 3) * 2;                                        // snapped
        if (kind === 3) on = Math.abs(u - hw) <= hw * (i < 4 ? 1 : 0.8 - 0.45 * i / h) && (i < h - 3 || Math.abs(u - hw) < h - i);
        if (!on) continue;
        c = (C[3] > 0 ? u < w * 0.4 : u > w * 0.6) ? C[1] : C[0];
        if (kind !== 1 && w > 7 && i > h * 0.35 && i < h * 0.75 && (i & 1) && u > 2 && u < w - 3 && rnd(u, i, x) < 0.6) c = C[1];       // a name nobody can read
        Pix.set(img, sx + u, base - i, c);
      }
    }
    for (i = 0; i < h + 1; i++) for (u = -1; u <= w + Math.abs(lean * h) + 1; u++) {                          // the moon catches every edge that faces it
      sx = x + u + (lean < 0 ? Math.round(lean * h) : 0);
      c = Pix.get(img, sx, base - i);
      if ((c === C[0] || c === C[1]) && (!Pix.get(img, sx, base - i - 1) || !Pix.get(img, sx + C[3], base - i))) Pix.set(img, sx, base - i, C[2]);
    }
  }
  function limb(img, x, y, a, len, th, d, s, C) {                // a bare tree, one twisting stroke at a time
    var i, k, n = Math.round(len);
    for (i = 0; i < n; i++) {
      x += Math.cos(a); y -= Math.sin(a); a += (rnd(i, d, s) - 0.5) * 0.42;
      k = Math.max(1, Math.round(th * (1 - 0.45 * i / n)));
      Pix.fill(img, Math.round(x - k / 2), Math.round(y), k, k > 2 ? 2 : 1, C[0]);
      if (k > 2) Pix.set(img, Math.round(x - k / 2) + (C[1] > 0 ? k - 1 : 0), Math.round(y), C[2]);
      if (d && i > n * 0.35 && rnd(i, d, s + 7) < 0.13 && len > 9) limb(img, x, y, a + (rnd(i, d, s + 9) < 0.5 ? -1 : 1) * (0.5 + rnd(i, d, s + 5) * 0.6), len * 0.5, th * 0.5, d - 1, s + i * 13, C);
    }
    if (d) { limb(img, x, y, a + 0.42, len * 0.62, th * 0.55, d - 1, s + 31, C); limb(img, x, y, a - 0.5, len * 0.56, th * 0.5, d - 1, s + 57, C); }
  }
  function buildHill(dark) {                                     // the next hill over: a spine of crosses against the light
    var w = W + 2 * PADX, img = Pix.make(w, H), x, y, i, k, C = dark ? [1, 1, 16, 1] : [4, 4, 5, 1];
    for (x = 0; x < w; x++) {
      k = TOP - 11 - Math.round(7 * Math.sin((x + 30) / 48) + 3 * Math.sin(x / 13));
      if (x % 17 === 5) stone(img, x, k + 1, 5, 7 + h32(x, 1, 141) % 5, (rnd(x, 2, 141) - 0.5) * 0.5, h32(x, 3, 141) % 3 ? 1 : 0, C);
      for (y = k; y < H; y++) Pix.set(img, x, y, y === k ? C[2] : dark ? 1 : y > k + 9 ? 4 : dth(x, y, y > k + 5 ? 0 : 1) ? 5 : 4);
    }
    return img;
  }
  var GRAVES = [[-28, 13, 22, 0.1, 0], [-9, 11, 26, -0.12, 1], [8, 15, 19, 0.14, 0], [27, 9, 14, -0.2, 2], [76, 11, 9, 0.16, 0], [94, 9, 13, -0.22, 1], [141, 13, 17, -0.16, 0],
                [158, 9, 34, 0.05, 3], [172, 15, 21, -0.1, 0], [192, 13, 24, 0.14, 1], [207, 12, 17, -0.1, 2]];
  function buildYard(dark) {                                     // graves and trees just behind the duel
    var w = W + 2 * PADX, img = Pix.make(w, H), i, q, L = dark ? [1, 1, 18] : [2, 1, 7];
    limb(img, PADX - 27, TOP + 3, 1.4, 46, 8, 4, 12, [1, 1, dark ? 17 : 5]);
    limb(img, PADX + 200, TOP + 3, 1.75, 38, 6, 4, 90, [1, -1, dark ? 17 : 5]);
    for (i = 0; i < GRAVES.length; i++) { q = GRAVES[i]; stone(img, PADX + q[0], TOP + 2, q[1], q[2], q[3], q[4], [L[0], L[1], L[2], q[0] < 84 ? 1 : -1]); }
    return img;
  }
  function buildGround(dark) {                                   // the crown of the hill; trodden earth, dead grass
    var w = 480, img = Pix.make(w, BOT + 6), x, y, c, k, xx;
    for (x = 0; x < w; x++) {
      xx = x % 240; k = rnd(xx, 1, 151) < 0.3 ? 1 + h32(xx, 2, 151) % 4 : 0;
      for (y = 6 - k; y < BOT + 6; y++) {
        if (y < 6) c = dark ? 1 : y === 6 - k ? 5 : 2;
        else if (y === 6) c = dark ? 18 : rnd(xx >> 1, 3, 151) < 0.25 ? 6 : 7;
        else {
          c = ramp([5, 4, 3, 2, 1, 1], (y - 6) / 6.5 + (noise(xx, y * 3, 12, 152) - 0.5) * 1.6, x, y);
          if (dark) c = y < 12 && c > 3 ? (dth(x, y, 1) ? 17 : 16) : y < 20 && c > 2 && dth(x, y, 1) ? 16 : 1;
        }
        img.d[y * w + x] = c;
      }
    }
    for (k = 0; k < 9; k++) {                                    // stones and roots
      x = h32(k, 5, 153) % 228 + 4; y = 10 + h32(k, 6, 153) % 20; c = 3 + h32(k, 7, 153) % 5;
      for (xx = 0; xx < 2; xx++) { Pix.fill(img, x + xx * 240, y, c, 2, dark ? 1 : 2); Pix.fill(img, x + 1 + xx * 240, y - 1, c - 2, 1, dark ? 17 : 6); }
    }
    return img;
  }
  var MIST = 256;
  function buildMist(s, h, C, amt) {                             // soft banks, thickest at their foot, tileable
    var w = MIST * 2, img = Pix.make(w, h), x, y, v, xx, a;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      xx = x % MIST; a = Math.PI * 2 * xx / MIST;
      v = amt + 1.05 * Math.sin(a * 3 + s) + 0.7 * Math.sin(a * 7 + s * 2 + y * 0.12) + 0.4 * Math.sin(a * 13 + s * 5 - y * 0.2);
      v = v * 0.5 + y / h * 2.4 - 0.9; if (y > h - 5) v -= (y - h + 5) * 0.35;
      if (v < 0.5) continue;
      if (dth(x, y, v < 0.8 ? 1 : v < 1.7 ? 2 : v < 2.2 ? 3 : 4)) img.d[y * w + x] = v > 1.7 ? C[1] : C[0];
    }
    return img;
  }
  function buildCloud(s, C) {                                    // a torn rag drawn over the moon's face
    var img = Pix.make(110, 9), x, y, v;
    for (y = 0; y < 9; y++) for (x = 0; x < 110; x++) {
      v = 1.7 - Math.abs(y - 4 - Math.sin(x / 15 + s)) * 0.55 - Math.pow(Math.abs(x - 55) / 55, 2) * 1.6 + (noise(x, y * 3, 11, s) - 0.5) * 1.8;
      if (v > 0.1 && dth(x, y, v < 0.55 ? 1 : v < 1.1 ? 2 : 4)) img.d[y * 110 + x] = C;
    }
    return img;
  }
  function buildFgYard(dark) {                                   // what stands between us and the duel: low, black, out of the way
    var w = 340, img = Pix.make(w, 130), i, q, L = [1, 1, dark ? 17 : 3], G = [[14, 22, 30, 0.08, 0], [70, 24, 36, 0.12, 0], [98, 15, 27, -0.16, 1], [226, 17, 25, 0.14, 2], [246, 23, 37, -0.09, 1], [312, 22, 32, -0.1, 0], [168, 20, 16, 0.12, 0]];
    for (i = 0; i < G.length; i++) { q = G[i]; stone(img, q[0], 129, q[1], q[2], q[3], q[4], [1, 1, L[2], q[0] < 160 ? 1 : -1]); }
    return img;
  }

  var mn = null;
  function moonArt() {
    var a, b, i;
    if (mn) return mn;
    a = buildMoon(false); b = buildMoon(true);
    mn = { img: [a, b], moon: [bake(a), bake(b)], lids: [], ball: [], iris: [], sky: pair(buildSky(false), buildSky(true)), hill: pair(buildHill(false), buildHill(true)),
           yard: pair(buildYard(false), buildYard(true)), ground: pair(buildGround(false), buildGround(true)), fg: pair(buildFgYard(false), buildFgYard(true)),
           mistB: pair(buildMist(1, 40, [6, 7], 1), buildMist(1, 40, [16, 17], 0.7)), mistF: pair(buildMist(4, 20, [5, 6], 0.6), buildMist(4, 20, [16, 17], 0.6)),
           cloud: bake(buildCloud(3, 2)), scratch: null, sg: null };
    for (i = 0; i < 6; i++) mn.ball.push(bake(buildBall(EYES[i % 3], i > 2)));
    for (i = 0; i < 8; i++) mn.iris.push(bake(buildIris(i & 1, i & 2, i & 4)));
    if (typeof document !== 'undefined') { mn.scratch = document.createElement('canvas'); mn.scratch.width = mn.scratch.height = MS; mn.sg = mn.scratch.getContext('2d'); }
    return mn;
  }
  function eyeStep(i, t, o, end) {                               // how far eye i is open, 0..STEPS-1, blinking now and then
    var q = clamp(num(o.eyes, 0) - i, 0, 1), b;
    q = smooth(q); b = (t + i * 1.37) % (4.3 + i * 1.1);
    if (q > 0.9 && b < 0.16) q = b < 0.05 || b > 0.11 ? 0.55 : 0.15;
    if (end > 0.6) q *= 1 - (end - 0.6) / 0.4;                                                               // the finisher shuts them
    return Math.round(q * (STEPS - 1));
  }
  function drawEyes(g, e, x0, y0, t, o, dark, end) {
    var i, q, k, id, lk = clamp(num(o.look, 0), -1, 1), dx, dy, j;
    for (i = 0; i < 3; i++) {
      q = EYES[i]; k = eyeStep(i, t, o, end); id = (dark * 3 + i) * STEPS + k;
      if (!e.lids[id]) e.lids[id] = bake(buildLids(e.img[dark], q, k, dark));
      if (k) {
        g.drawImage(e.ball[dark * 3 + i], x0 + q[0] - EW / 2, y0 + q[1] - EH / 2);
        j = h32(i, Math.floor(t * 2.3 + i * 0.4), 161);                                                      // it cannot keep still
        dx = Math.round(lk * (i === 2 ? 3 : 10)) + (j % 5 === 0 ? 1 : j % 7 === 0 ? -1 : 0);
        dy = i === 2 ? 3 : 1 + Math.round(q[5] * dx);
        if (end > 0.1) dx += Math.floor(t * 24) & 1;
        g.drawImage(e.iris[(i === 2 ? 1 : 0) + dark * 2 + (end > 0.1 ? 4 : 0)], x0 + q[0] - 10 + dx, y0 + q[1] - 10 + dy);
      }
      g.drawImage(e.lids[id], x0 + q[0] - EW / 2, y0 + q[1] - EH / 2);
      // a tear gathers and runs
      if (k > 3 && i < 2) {
        dx = x0 + q[0] + (i ? -9 : 9); dy = y0 + q[1] + 9; j = Math.floor(((t * 0.16 + i * 0.45) % 1) * 60);
        g.fillStyle = P[dark ? 17 : 5]; g.fillRect(dx, dy, 1, Math.min(j, 40));
        g.fillStyle = P[dark ? 21 : 10]; if (j < 40) g.fillRect(dx, dy + j, 1, 2);
      }
    }
  }
  function moonY(o, fy) {                                        // the moon hangs lower when the arena is short, so the eyes are never cut off
    var room = clamp(num(o.floorY, 172) - num(o.top, num(o.floorY, 172) - 138), 86, 178);
    return fy - Math.round(50 + Math.min(52, room - 86) * 0.52 + Math.max(0, room - 138) * 0.25);
  }
  function moonBg(g, t, cam, o) {
    var e = moonArt(), cx = clamp(num(cam && cam.x, 0), -66, 66), cy = num(cam && cam.y, 0), fy = Math.round(num(o.floorY, 172) - cy);
    var turn = clamp(num(o.turn, 0), 0, 1), end = clamp(num(o.end, 0), 0, 1), k = Math.round(smooth(turn) * 4), mx = Math.round(90 - cx * 0.05), my = moonY(o, Math.round(num(o.floorY, 172) - cy * 0.15));
    var i, x, y, a, b, h, r, sx;
    g.drawImage(step(e.sky, num(o.flash, 0) > 0.5 ? 4 - k : k), Math.round(90 - cx * 0.05) - (W + 2 * PADX) / 2, my - 190);
    if (turn < 1) { g.drawImage(e.moon[0], mx - MR, my - MR); drawEyes(g, e, mx - MR, my - MR, t, o, 0, end); }
    if (turn >= 1) { g.drawImage(e.moon[1], mx - MR, my - MR); drawEyes(g, e, mx - MR, my - MR, t, o, 1, end); }
    else if (turn > 0 && e.sg) {                                 // the shadow slides across, and what it covers is already the other moon
      e.sg.drawImage(e.moon[1], 0, 0); drawEyes(e.sg, e, 0, 0, t, o, 1, end);
      sx = Math.round((1 - turn) * -(MS + 6));
      for (y = 0; y < MS; y++) {
        r = y - MR; h = Math.floor(Math.sqrt(Math.max(0, (MR + 1) * (MR + 1) - r * r)));
        a = Math.max(0, MR - h); b = Math.min(MS, MR + h + 1 + sx);
        if (b > a) g.drawImage(e.scratch, a, y, b - a, 1, mx - MR + a, my - MR + y, b - a, 1);
      }
    }
    b = num(o.cut, 0); if (b > 0.02) for (y = 14; y < MS - 14; y++) {  // the blow went on, across its face: it opens, and it weeps
      r = y - MR; a = mx - MR + (num(o.cutD, 1) > 0 ? y : MS - y) + Math.round(Math.sin(y * 0.4) * 0.7); h = Math.max(1, Math.round(b * 5 * (1 - Math.abs(r) / 60)));
      if (Math.abs(y - MR) / 57 > b * 3) continue;
      g.fillStyle = P[b > 0.8 ? 23 : 18]; g.fillRect(a - (h >> 1) - 1, my + r, h + 2, 1); g.fillStyle = P[b > 0.8 ? 23 : b > 0.4 ? 19 : 1]; g.fillRect(a - (h >> 1), my + r, h, 1);
      if (y % 13 === 4 && b < 0.95) { g.fillStyle = P[18]; g.fillRect(a, my + r, 1, Math.round((1 - b) * (18 + y % 5 * 9))); }
    }
    g.drawImage(e.cloud, Math.round(((t * 2.6 + 60 - cx * 0.12) % 330 + 330) % 330) - 120, my - 60);
    g.drawImage(step(e.hill, k), Math.round(-PADX - cx * 0.25), fy - TOP);
    tileX(g, step(e.mistB, k), MIST, t * 3.1 + cx * 0.4 + 900, fy - 33);
    g.drawImage(step(e.yard, k), Math.round(-PADX - cx * 0.55), fy - TOP);
    tileX(g, step(e.ground, k), 240, cx + 480, fy - 6);
    for (i = 0; i < 12; i++) {                                   // ash falls from the moon, or rises to it once it is dark
      a = (rnd(i, 1, 171) * 130 + t * (4 + i % 4)) % 130; x = ((rnd(i, 2, 171) * 200 + Math.sin(t * 0.7 + i) * 6 - cx * 0.5) % 190 + 190) % 190 - 5;
      g.fillStyle = P[turn > 0.5 ? (i & 1 ? 19 : 20) : (i & 1 ? 8 : 18)]; g.fillRect(Math.round(x), fy - Math.round(turn > 0.5 ? a : 130 - a), 1, 1);
    }
  }
  function moonFg(g, t, cam, o) {
    var e = moonArt(), cx = clamp(num(cam && cam.x, 0), -66, 66), fy = Math.round(num(o.floorY, 172) - num(cam && cam.y, 0)), k = Math.round(smooth(clamp(num(o.turn, 0), 0, 1)) * 4);
    tileX(g, step(e.mistF, k), MIST, -t * 5.3 + cx * 1.2 + 5000 * MIST, fy - 9);
    g.drawImage(step(e.fg, k), Math.round(-80 - cx * 1.35), fy - 88);
  }

  // Everything the turning point needs, baked ahead of time: call at scene enter so the turn never stutters.
  function primeNave() { var e = naveArt(), i; for (i = 0; i < 5; i++) { step(e.floor, i); step(e.end, i); } for (i = 0; i < 9; i++) if (!e.leaves[i]) e.leaves[i] = bake(buildLeaves(i)); for (i = 1; i < 3; i++) { if (!e.air[i]) e.air[i] = bake(buildAir(i)); if (!e.wound[i]) e.wound[i] = bake(buildWound(i)); } }
  function primeMoon() {
    var e = moonArt(), L = [e.sky, e.hill, e.yard, e.ground, e.fg, e.mistB, e.mistF], i, k;
    for (i = 0; i < L.length; i++) for (k = 0; k < 5; k++) step(L[i], k);
    for (i = 0; i < 6 * STEPS; i++) if (!e.lids[i]) e.lids[i] = bake(buildLids(e.img[i < 3 * STEPS ? 0 : 1], EYES[Math.floor(i / STEPS) % 3], i % STEPS, i < 3 * STEPS ? 0 : 1));
  }

  // ---- registry --------------------------------------------------------------------------------
  R.Art = R.Art || {};
  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.nave = { bg: naveBg, fg: naveFg, prime: primeNave, pillars: PILLARS };
  R.Art.ROOMS.moon = { bg: moonBg, fg: moonFg, prime: primeMoon };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
