// SHOW ME MY RIVAL — the picture of room kiln (ROOMS.md section 3): the inside of a brick kiln where people are fired like pots.
//
//   wall     courses of brick that bow around you; the fire mouth in the middle, breathing
//   gallery  a slab all round with the finished ones on it, all in the player's hood. One place is empty
//   irons    a sword, a shield and a dagger on chains, three on your side and three on its: black, red, orange, white
//   turn     the wall splits from the mouth up, the floor with it, and the figures light up from the inside
//
// Rows are measured from the feet line: fy = 0 is o.floorY, negative is up. '.' = transparent, '1'-'9' = 1-9, 'a'-'v' = 10-31.
(function (R) {
  'use strict';

  var Pix = R.Pix, P = R.Pal.hex, PAD = 72, LW = 180 + PAD * 2, UP = 206, DOWN = 56, PX = 0.8, MX = 90;
  var MW = 22, SILL = -15, MTOP = -68;                          // half width, sill and crown of the mouth
  var KEY = ['S', 'G', 'F'], IX = [39, 53, 67, 113, 127, 141];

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
  function layer(up, down, fn) {
    var img = Pix.make(LW, up + down), x, y;
    if (fn) for (y = 0; y < up + down; y++) for (x = 0; x < LW; x++) img.d[y * LW + x] = fn(x - PAD, y - up) || 0;
    return { img: img, up: up, cv: null };
  }
  function done(l) { l.cv = bake(l.img); l.img = null; return l; }
  function show(g, l, f, cx, fy) { if (l.cv) g.drawImage(l.cv, -PAD - Math.round(cx * f), fy - l.up); }
  function rect(g, x, y, w, h, c) { g.fillStyle = P[c]; g.fillRect(x, y, w, h); }

  // ---- the floor: cracked fireclay, in strips that slide faster the nearer they are -------------------
  var STRIPS = [[-13, 4, 0.84], [-9, 4, 0.88], [-5, 5, 0.94], [0, 6, 1], [6, 8, 1.1], [14, 10, 1.22], [24, 32, 1.36]];
  var FC = [[2, 3, 4], [2, 3, 5], [3, 4, 6], [2, 4, 6], [2, 3, 5], [1, 2, 3], [1, 1, 2]];
  function floorPx(x, fy, hot) {
    var i = 0, s, c, w, e, d, k;
    while (i < 6 && fy >= STRIPS[i + 1][0]) i++;
    s = STRIPS[i]; c = FC[i]; w = 13 + i * 5; e = wrap(x + i * 8 + (i & 1) * 7 + Math.round((fy - s[0]) * (x - 90) * -0.012), w);
    k = rnd(Math.floor((x + i * 8 + (i & 1) * 7) / w), i, 31);
    d = Math.abs(x - 90) / (30 + (fy + 13) * 2.2);              // the light that falls out of the mouth
    if (hot && (e < 2 || (fy === s[0] && k < 0.6)) && rnd(x >> 2, i, 33) < 0.86 - Math.abs(x - 90) / 260) return e === 0 && fy < 14 ? 22 : i < 5 ? 20 : 18;
    if (fy === s[0]) return d < 0.8 && i < 5 ? (hot || dth(x, fy, 2) ? 18 : 17) : c[2];
    if (e === 0 && i < 6) return c[0];
    if (d < 1 && fy < 22 && dth(x, fy, d < 0.45 ? 2 : 1)) return i < 3 ? 17 : 16;
    return k < 0.24 ? c[0] : c[1];
  }
  function showFloor(g, l, cx, fy) {
    for (var i = 0, s; i < STRIPS.length; i++) { s = STRIPS[i]; if (l.cv) g.drawImage(l.cv, clamp(PAD + Math.round(cx * s[2]), 0, LW - 180), s[0] + 13, 180, s[1], 0, fy + s[0], 180, s[1]); }
  }

  // ---- the wall ---------------------------------------------------------------------------------------
  // Inside the mouth? A round arch on straight jambs; g widens it.
  function inMouth(x, fy, g) {
    var dx = Math.abs(x + 0.5 - MX), y0 = MTOP + MW;
    if (fy >= SILL) return false;
    return fy >= y0 ? dx < MW + g : dx * dx + (fy - y0) * (fy - y0) < (MW + g) * (MW + g);
  }
  function wallPx(x, fy) {
    var b, k, ry, xo, n, rx, r, d, c, u, a;
    if (inMouth(x, fy, 0)) return 0;
    if (inMouth(x, fy, 9)) {                                    // the ring of the arch, stone by stone
      u = fy > MTOP + MW ? Math.floor(-fy / 7) : Math.floor((Math.atan2(fy - MTOP - MW, x + 0.5 - MX) + 6.4) * 4.6);
      r = fy > MTOP + MW ? wrap(-fy, 7) : ((Math.atan2(fy - MTOP - MW, x + 0.5 - MX) + 6.4) * 4.6) % 1 * 7;
      if (inMouth(x, fy, 1.5)) return u & 1 ? 20 : 19;
      if (r < 1) return 15;
      return inMouth(x, fy, 3) ? 17 : !inMouth(x, fy, 8) ? 5 : inMouth(x, fy, 5) ? 14 : (u & 1) ? 14 : 15;
    }
    if (fy >= SILL) return Math.abs(x - MX) < MW + 13 ? (fy === SILL ? 13 : 15) : 2;
    a = Math.abs(x - 90); b = -fy - 1 + Math.round(a * a / 900); k = Math.floor(b / 6); ry = b % 6; xo = x + (k & 1) * 6; n = Math.floor(xo / 12); rx = xo - n * 12;
    r = rnd(n, k, 43); d = Math.sqrt((x - MX) * (x - MX) + (fy + 50) * (fy + 50));
    a = Math.abs(a - 84);                                       // iron hoops that hold it together
    if (a < 5) return a > 3 ? 1 : wrap(fy, 22) === 4 && a < 1 ? 8 : x < 90 === (a < 1) ? 5 : 4;
    if (ry === 5 || rx === 0) return fy < -120 ? 1 : 2;
    c = fy < -128 ? (r < 0.3 ? 3 : 2) : r < 0.2 ? 4 : 3;
    if (fy < -52 && d < 74) { u = (74 - d) / 74; if (dth(x, fy, Math.floor(u * 6))) c = u > 0.42 ? 14 : 15; if (ry === 0 && u > 0.2 && r < 0.6) c = u > 0.36 ? 17 : 16; }
    else if (fy >= -52 && ry === 4 && r > 0.6) c = 4;
    if (r > 0.93) c = c === 14 ? 13 : c === 3 ? 26 : c;           // here and there a brick has taken the glaze
    if (r > 0.93 && ry > 2 && wrap(rx, 4) === 1 && fy < -52) c = 27;
    return c;
  }

  // ---- the fire: 16 frames that loop, in three breaths --------------------------------------------------
  var FW = MW * 2, FH = SILL - MTOP, fire = null;
  function lat(x, y, n, s) { return rnd(x, wrap(y, n), s); }
  function pn(x, y, n, s) {
    var i = Math.floor(x), j = Math.floor(y), f = x - i, q = y - j; f = f * f * (3 - 2 * f); q = q * q * (3 - 2 * q);
    return (lat(i, j, n, s) * (1 - f) + lat(i + 1, j, n, s) * f) * (1 - q) + (lat(i, j + 1, n, s) * (1 - f) + lat(i + 1, j + 1, n, s) * f) * q;
  }
  var TH = [1.2, 0.98, 0.76, 0.56, 0.36, 0.16], TC = [23, 22, 21, 20, 19, 18];
  function bakeFire() {
    var im = Pix.make(FW * 16, FH * 3), f, l, x, y, u, v, k, c;
    for (l = 0; l < 3; l++) for (f = 0; f < 16; f++) for (y = 0; y < FH; y++) for (x = 0; x < FW; x++) {
      u = (FH - y) / FH;
      v = 1.02 + l * 0.2 - u * (1.55 - l * 0.24) + (pn(x / 7, (y + f * 3) / 8, 6, 5) - 0.5) * 1.15 + (pn(x / 3.2, (y + f * 6) / 6, 16, 6) - 0.5) * 0.5 - Math.abs(x - MW + 0.5) / MW * 0.24;
      c = 17; for (k = 0; k < 6; k++) if (v > TH[k]) { c = TC[k]; break; }
      if (k === 6 && v < -0.1) c = 16;
      k = 4 + Math.round(3 * rnd(x >> 2, 1, 7) + 2 * Math.sin(x * 0.3));                  // coals, dark on top, alive between
      if (y >= FH - k) c = y === FH - k ? (rnd(x >> 1, f >> 2, 8) < 0.4 ? 21 : 15) : rnd(x >> 1, y >> 1, 9) < 0.35 ? (rnd(x >> 1, (y >> 1) + (f >> 2) * 9, 10) < 0.5 ? 20 : 22) : rnd(x, y, 11) < 0.4 ? 16 : 1;
      if (inMouth(x + MX - MW, y + MTOP, 0)) im.d[(l * FH + y) * im.w + f * FW + x] = c;
    }
    return bake(im);
  }

  // ---- the irons --------------------------------------------------------------------------------------
  // 1 edge line, a dark side, b body, c lit edge. The colours come from the heat.
  var IRON = {
    S: ['...bb....', '..b11b...', '...bb....', '...cb....', '...cb....', 'caaaaaab.', '.bbbbbbb.', '..cbba...', '..cbba...', '..cbba...', '..cbba...', '..cbba...', '..cbba...', '..cbba...', '..cbba...', '..cbba...', '..cbba...', '..cbba...', '..cbba...', '..cbba...', '..cbba...', '..cbba...', '...cba...', '...cb....', '....b....'],
    G: ['.......bb.......', '......b11b......', '.......bb.......', '.cccccccccccccc.', 'cbbbbbbccbbbbbba', 'cbaaaaaccaaaaaba', 'cbabbbbccbbbbaba', 'cbabbbbccbbbbaba', 'cbabbbccccbbbaba', 'cccccccccccccccc', 'cbabbbccccbbbaba', 'cbabbbbccbbbbaba', '.babbbbccbbbbab.', '.cbabbbccbbbaba.', '..bbabbccbbabb..', '..cbbabccbabba..', '...cbbaccabba...', '....cbbccbba....', '.....cbccba.....', '......cbba......', '.......ba.......'],
    F: ['...bb....', '..b11b...', '...bb....', '...cb....', '.b..b..b.', '.bbbbbbb.', '...cba...', '..cbba...', '..cbba...', '.cbba....', '.cbba....', '..cbba...', '..cbba...', '...cbba..', '...cbba..', '....cb...', '....b....']
  };
  var TONE = [[2, 4, 8], [16, 17, 19], [18, 20, 21], [21, 22, 23]], irons = null, halos = null;
  function bakeIrons() {
    var k, l, rows, im, x, y, c, o, r;
    irons = {}; halos = [];
    for (k in IRON) { irons[k] = []; for (l = 0; l < 4; l++) {
      rows = IRON[k]; im = Pix.make(rows[0].length + 2, rows.length + 2);
      for (y = 0; y < rows.length; y++) for (x = 0; x < rows[y].length; x++) { c = 'abc'.indexOf(rows[y][x]); if (c >= 0) Pix.set(im, x + 1, y + 1, TONE[l][c]); }
      o = Pix.outline(im, l > 2 ? 20 : l > 1 ? 17 : l ? 15 : 1) || im; irons[k].push(bake(o));
    } }
    for (l = 0; l < 3; l++) {                                   // the glow around it: orange, white, white flaring
      r = [15, 19, 22][l]; im = Pix.make(r * 2 + 1, r * 2 + 1);
      for (y = -r; y <= r; y++) for (x = -r; x <= r; x++) { c = Math.sqrt(x * x + y * y) / r; if (c < 1 && dth(x + r, y + r, c < 0.62 ? 2 : 1)) Pix.set(im, x + r, y + r, c < 0.62 && l ? 18 : l ? 17 : 16); }
      halos.push(bake(im));
    }
  }
  var RK = { t: -1, took: [null, null], back: [-9, -9, -9, -9, -9, -9], was: [0, 0, 0, 0, 0, 0], sw: 0 };
  function rack(g, t, cx, y0, o) {
    var i, m, h, l, f, x, y, cv, q, n, jolt = num(o.jolt), sx, own, gone, n2, wd = y0 - o.floorY > -92 ? 6 : 0;
    for (i = 0; i < 6; i++) {                                   // first the glow, so that no iron lies under another's
      own = i < 3; m = KEY[i % 3]; h = num(((own ? o.heatP : o.heatR) || RK)[m]);
      if (h < 1.98 || (own ? o.tookP : o.tookR) === m) continue;
      n = h > 2.98 ? 1 + (Math.floor(t * 9 + i) % 3 === 0 ? 1 : 0) : 0; if (halos[n]) g.drawImage(halos[n], Math.round(IX[i] + (own ? -wd : wd) - cx * PX) - (halos[n].width >> 1), y0 + (m === 'F' ? 23 : 25) - (halos[n].width >> 1));
    }
    for (i = 0; i < 6; i++) {
      own = i < 3; m = KEY[i % 3]; h = clamp(num(((own ? o.heatP : o.heatR) || RK)[m]), 0, 3); gone = (own ? o.tookP : o.tookR) === m;
      if (RK.took[i] && !gone) RK.back[i] = t;
      RK.took[i] = gone; if (h < RK.was[i] - 0.001 && t - RK.back[i] > 1) RK.back[i] = t; RK.was[i] = h;
      sx = Math.sin(t * (1.1 + i * 0.13) + i * 2) * (0.7 + jolt * 3.4) + (h > 2.6 ? Math.sin(t * 31 + i) * 0.45 : 0);
      x = Math.round(IX[i] + (own ? -wd : wd) - cx * PX); y = y0 + 3; n = 3 + (i % 3 === 1 ? 1 : 0);
      if (x < -20 || x > 200) continue;
      rect(g, x - 2, y - 1, 5, 2, 1); rect(g, x - 1, y - 1, 3, 1, 6);
      for (q = 0; q < n; q++) { l = Math.round(x + sx * q / 6); rect(g, l, y + 1 + q * 3, 1, 3, 1); rect(g, q & 1 ? l : l - 1, y + 1 + q * 3, q & 1 ? 1 : 3, 1, 7); }
      x = Math.round(x + sx * n / 6); y += n * 3;
      if (gone) { rect(g, x, y + 1, 1, 2, 7); rect(g, x + 1, y + 3, 2, 1, 7); rect(g, x + 2, y + 2, 1, 1, 7); continue; }        // an empty hook: the iron is in somebody's hand
      l = Math.floor(h + 0.02); f = h - l; cv = irons[m][l]; if (!cv) continue;
      x = Math.round(x + sx * 0.5) - (m === 'G' ? 8 : 4);
      g.drawImage(cv, x, y);
      if (f > 0.04 && l < 3) { n = Math.round(cv.height * f); if (n > 0) g.drawImage(irons[m][l + 1], 0, cv.height - n, cv.width, n, x, y + cv.height - n, cv.width, n); }      // the heat climbs from the point
      if (l > 2) for (n = 0; n < 3; n++) { q = wrap(t * (0.7 + n * 0.13) + n * 0.37 + i * 0.21, 1); rect(g, x + (cv.width >> 1) + Math.round(Math.sin(i + n * 9) * 4), y + cv.height + Math.round(q * q * 30), 1, q < 0.4 ? 2 : 1, q < 0.3 ? 23 : q < 0.6 ? 21 : 19); }      // it drips
      q = t - RK.back[i];
      if (q >= 0 && q < 0.8) for (n = 0; n < 7; n++) { f = q * 1.5 - n * 0.07; if (f > 0 && f < 1) { l = Math.round(2 + 3 * f * (1.6 - f)); q = x + (cv.width >> 1) + Math.round(Math.sin(n * 2.4) * (3 + f * 8)); n2 = y + 12 - Math.round(f * 26) - n; rect(g, q - (l >> 1), n2, l, l - 2, f < 0.35 ? 10 : f < 0.7 ? 9 : 7); rect(g, q - (l >> 1) + 1, n2 - 1, l - 2, l, f < 0.35 ? 10 : f < 0.7 ? 9 : 7); q = t - RK.back[i]; } }      // quenched
    }
  }

  // ---- the finished ones ---------------------------------------------------------------------------------
  var DOLL = [
    ['....ddd....', '...dcccb...', '..dccccbb..', '..cc111bb..', '..cb111ba..', '..bcb1bba..', '...bbbba...', '..cccbbba..', '.dccbbbbba.', '.dcbbabbba.', '.ccbbabbaa.', '.cbbbabbaa.', '.cbbbabbaa.', '.cbbabbbaa.', 'ccbbabbbaaa', 'cbbbabbaaaa', '.1111111111'],
    ['...........', '...........', '....ddd....', '...dcccb...', '..dcccbbb..', '..cbb11ba..', '..cb1111a..', '..bcb11aa..', '..cccbba...', '.dccbbbba..', '.dcbbbbbba.', '.ccbabccba.', '.cbbabcbaa.', 'ccbbabbbaaa', 'cbbbbabbaaa', 'bbbbaaabaaa', '.1111111111'],
    ['...ddd.....', '..dccbb....', '..cb11b....', '..cb11a....', '..bcbba....', '...bbbdd...', '..ccbbcb...', '.dccbbba...', '.dcbbbba...', '.ccbabaa...', '.cbbabaa...', '.cbbabaa...', '.cbbabaa...', '.cbbabbaa..', 'ccbbabbaaa.', 'cbbbabbaaa.', '.111111111.'],
    ['...........', '...........', '...........', '...........', '...........', '...........', '.....c.....', '...c.bb..b.', '..ccc1bbba.', '.dccbb1bba.', '.dcbbabbba.', '.ccbbabbaa.', '.cbbbabbaa.', '.cbbabbbaa.', 'ccbbabbbaaa', 'cbbbabbaaaa', '.1111111111']
  ];
  var GLAZE = [[26, 27, 28, 9], [16, 17, 18, 20], [15, 24, 25, 22], [4, 6, 8, 10], [2, 29, 30, 9], [2, 4, 5, 7]];
  var MINE = [[20, 21, 22, 23], [18, 19, 20, 22], [16, 17, 18, 20], [15, 14, 13, 11]];
  var FIG = [], gal = null, mine = null, STEP = 15;
  function doll(n, ramp, dim) {
    var rows = DOLL[n], im = Pix.make(11, 17), x, y, c;
    for (y = 0; y < 17; y++) for (x = 0; x < 11; x++) { c = rows[y][x]; if (c === '1') Pix.set(im, x, y, 1); else if (c !== '.') { c = 'abcd'.indexOf(c); Pix.set(im, x, y, dim ? [1, 2, 3, 5][c] : ramp[c]); } }
    return im;
  }
  function bakeGallery() {                                      // three slabs, one over the other; the lowest is the one you can see
    var l = layer(84, 6, null), im = l.img, r, i, x, y, y0, n;
    function put(x0, y1, w, h, c) { Pix.fill(im, x0 + PAD, y1 + 84, w, h, c); }
    for (r = 2; r >= 0; r--) {
      y0 = -r * 31;
      put(-PAD, y0, LW, 1, r ? 5 : 12); put(-PAD, y0 + 1, LW, 2, r ? 3 : 14); put(-PAD, y0 + 3, LW, 1, 1);
      for (x = -PAD; x < LW - PAD; x++) { if (!r && Math.abs(x - 90) < 40 && dth(x, 0, 3)) put(x, y0 + 2, 1, 1, Math.abs(x - 90) < 26 ? 19 : 17); if (rnd(x >> 1, r, 61) < 0.1) put(x, y0, 1, 2, 2); }
      for (i = -11; i < 17; i++) {
        x = 90 + (i - 0) * STEP - 5 + (r & 1) * 7; if (x < -PAD || x > LW - PAD - 11) continue;
        if (!r && i === 0) continue;                             // this place is free
        n = h32(i, r, 62) % 9; n = n < 4 ? 0 : n < 6 ? 1 : n < 8 ? 2 : 3;
        y = y0 - 17; Pix.blit(im, doll(n, GLAZE[(h32(i, r, 63) >>> 3) % 6], r === 2), x + PAD, y + 84, rnd(i, r, 64) < 0.5);
        if (r === 1) for (y = y0 - 17; y < y0; y++) for (n = 0; n < 11; n++) if (dth(n + x, y, 1) && Pix.get(im, x + n + PAD, y + 84)) Pix.set(im, x + n + PAD, y + 84, 2);
        if (!r) FIG.push(x + 5, h32(i, r, 62) % 9);
      }
      for (i = -3; i < 5; i++) { x = 90 + i * 60 + 22; put(x, y0 - 28, 3, 28, r ? 3 : 4); put(x, y0 - 28, 1, 28, r ? 4 : 6); }
    }
    mine = []; for (i = 0; i < 4; i++) mine.push(bake(doll(0, MINE[i])));
    gal = done(l);
  }

  // ---- the split -----------------------------------------------------------------------------------------
  var CR = [[88, -66, 5], [97, -80, 6], [82, -96, 8], [91, -112, 10], [72, -128, 13], [84, -146, 16], [68, -166, 21], [74, -206, 28]];
  var CB = [[[84, -98, 3], [66, -92, 3], [52, -106, 2], [30, -110, 2], [8, -124, 1]], [[80, -126, 4], [104, -134, 3], [120, -150, 3], [150, -152, 2], [186, -176, 1]], [[67, -38, 3], [59, -46, 2], [61, -56, 2], [51, -66, 1], [53, -74, 1]], [[113, -28, 3], [122, -38, 2], [119, -47, 2], [129, -60, 1], [127, -72, 1]]];
  function split(L2, w, seed) {
    var i, s, x, y, th, a, b, k, n, u, c;
    for (i = 0; i < L2.length - 1; i++) { a = L2[i]; b = L2[i + 1]; n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 2;
      for (s = 0; s <= n; s++) { k = s / n; x = a[0] + (b[0] - a[0]) * k; y = a[1] + (b[1] - a[1]) * k; th = a[2] + (b[2] - a[2]) * k; x += (rnd(Math.round(y / 3), i, seed) - 0.5) * Math.min(6, th);
        for (u = -th / 2 - 1; u <= th / 2 + 1; u += 0.5) { c = Math.abs(u) / (th / 2); c = th < 2.2 ? (c > 1 ? 0 : 21) : c > 1 ? 1 : c > 0.8 ? 19 : c > 0.6 ? 20 : c > 0.36 ? 21 : c > 0.16 ? 22 : 23; if (!c) continue;
          k = Math.round(b[1] === a[1] ? 0 : Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? 1 : 0);
          var px = Math.round(k ? x : x + u) + PAD, py = Math.round(k ? y + u : y) + UP, old = Pix.get(w, px, py);
          if (old < 16 || c > old || old > 23) Pix.set(w, px, py, c); } } }
  }
  function bakeSplit() {
    var l = layer(UP, 0, null), i, x, y, o = l.img, s, d;
    split(CR, o, 71); for (i = 0; i < CB.length; i++) split(CB[i], o, 72 + i);
    s = Pix.clone(o);
    for (y = 0; y < UP; y++) for (x = 0; x < LW; x++) if (!s.d[y * LW + x]) {                    // the brick beside it glows
      for (d = 1; d < 7; d++) { i = Math.max(Pix.get(s, x - d, y), Pix.get(s, x + d, y), Pix.get(s, x, y - d), Pix.get(s, x, y + d)); if (i > 15) break; }
      if (d < 7 && dth(x, y, d < 3 ? 3 : d < 5 ? 2 : 1) && y < UP - 50) o.d[y * LW + x] = d < 2 ? 18 : d < 4 ? 17 : 16;
    }
    return done(l);
  }

  // ---- hot steel: the blade of whoever is moving, drawn again in the colour of its iron ----------------------
  // kinds: 0 cold and dull, 1 red, 2 orange, 3 white; 4 to 6 what it leaves in the air
  var ST = [[6, 7, 7], [17, 18, 19], [19, 20, 21], [22, 23, 23], [20, 21, 21], [18, 18, 19], [16, 17, 17]];
  function steel(a, f, kind) {
    var d = a.def, row = d.kiln || (d.kiln = []), key = (f * 2 + (a.flip ? 1 : 0)) * 7 + kind, src, w, h, im, seen, st2, i, j, x, y, c, n, sum;
    if (row[key] !== undefined) return row[key];
    src = R.Art.frameImg(a.who, a.clip, f); w = src.w; h = src.h; im = Pix.make(w, h); seen = new Uint8Array(w * h); sum = 0;
    function is(k) { c = src.d[k]; return c === 8 || c === 9 || c === 23; }
    for (i = 0; i < w * h; i++) if (!seen[i] && is(i)) {          // only steel that hangs together: not the glint of an eye
      st2 = [i]; seen[i] = 1;
      for (j = 0; j < st2.length; j++) for (n = 0; n < 9; n++) { x = st2[j] % w + n % 3 - 1; y = (st2[j] / w | 0) + (n / 3 | 0) - 1; if (x >= 0 && y >= 0 && x < w && y < h && !seen[y * w + x] && is(y * w + x)) { seen[y * w + x] = 1; st2.push(y * w + x); } }
      if (st2.length > 5) for (j = 0; j < st2.length; j++) { c = src.d[st2[j]]; x = st2[j] % w; y = st2[j] / w | 0; if (kind < 5 || dth(x, y, kind === 5 ? 3 : 2)) { im.d[st2[j]] = ST[kind][c === 8 ? 0 : c === 9 ? 1 : 2]; sum++; } }
    }
    if (kind === 2 || kind === 3) { st2 = Pix.outline(im, 1); for (i = 0; i < w * h; i++) if (st2.d[i] && !im.d[i] && !src.d[i]) im.d[i] = kind === 3 ? 21 : dth(i % w, i / w | 0, 2) ? 18 : 0; }
    if (a.flip) im = Pix.flipX(im);
    return (row[key] = sum ? bake(im) : null);
  }
  function frameOf(a) {
    var d = a.def, t = a.t, n = a.f1 - a.f0 + 1, F = R.Art.frameAt;
    if (a.seg > 0) return a.f0 + Math.min(n - 1, Math.floor(n * t / (a.seg * 1000)));
    if (t < d.total) return F(d, t);
    if (d.loopFrom && d.tail > 0) return F(d, d.total - d.tail + (t - d.total) % d.tail);
    return d.loop ? F(d, t % d.total) : d.n - 1;
  }
  var HN = 14, hi = 0, hs = []; while (hs.length < HN) hs.push({ t: -9, who: '', clip: '', def: null, f: 0, flip: false, x: 0, y: 0, hot: 0 });
  var ht = [-9, -9];
  function remember(a, k, hot, t) {
    var q;
    if (!a || a.hidden || !(hot >= 2) || t - ht[k] < 0.022) return;
    if (Math.abs(a.vx) < 30 && a.seg && a.t > a.seg * 1000) return;
    ht[k] = t; q = hs[hi = (hi + 1) % HN]; q.t = t; q.who = a.who; q.clip = a.clip; q.def = a.def; q.f = frameOf(a); q.flip = a.flip; q.x = a.x; q.y = a.y; q.hot = hot;
  }
  function trails(g, t, cx, fy) {
    var i, q, u, cv;
    for (i = 1; i <= HN; i++) { q = hs[(hi + i) % HN]; u = t - q.t; if (u < 0 || u > 0.2 || !q.def) continue; cv = steel(q, q.f, u < 0.06 ? 4 : u < 0.12 ? 5 : 6); if (cv) g.drawImage(cv, Math.round(q.x - cx) - (cv.width >> 1), Math.round(fy + q.y) - cv.height); }
  }
  function blade(g, a, hot, cx, fy) {
    var cv;
    if (!a || a.hidden || a.tint || a.white > 0 || !(hot >= 0)) return;
    cv = steel(a, frameOf(a), clamp(Math.round(hot), 0, 3)); if (cv) g.drawImage(cv, Math.round(a.x - cx) - (cv.width >> 1), Math.round(fy + a.y) - cv.height);
  }

  // ---- a body that has been fired: hot glass, then glazed clay, then pieces ------------------------------------
  // o.clay = { a: the actor, k: 0 white hot .. 3 fired, cr: 0..1 cracks, br: 0..1 pieces }
  var LUM = [0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 2, 1, 1, 0, 0, 1, 2, 2, 2, 3, 3, 3, 1, 2, 0, 1, 2, 0, 1, 2], CLAY = [[21, 22, 23, 23], [19, 21, 22, 23], [18, 20, 21, 23], [27, 28, 9, 23]], clays = [], CK = [[0, 0, 5, -9], [5, -9, 1, -17], [1, -17, 8, -26], [8, -26, 4, -36], [5, -9, 12, -12], [1, -17, -7, -20], [-7, -20, -10, -30], [8, -26, 14, -31], [0, 0, -8, -7], [4, -36, 9, -42]];
  function clayCv(a, k) {
    var f = frameOf(a), key = k + (a.flip ? 4 : 0), q = clays[key], im, i;
    if (q && q.clip === a.clip && q.f === f) return q.cv;
    im = Pix.clone(R.Art.frameImg(a.who, a.clip, f, a.mask || undefined)); for (i = 0; i < im.d.length; i++) if (im.d[i]) im.d[i] = im.d[i] < 3 ? (k < 2 ? 20 : 1) : CLAY[k][LUM[im.d[i]]];
    if (a.flip) im = Pix.flipX(im);
    q = clays[key] = { clip: a.clip, f: f, cv: bake(im) }; return q.cv;
  }
  function body(g, c, cx, fy) {
    var a = c.a, cv = clayCv(a, clamp(Math.floor(c.k), 0, 3)), x = Math.round(a.x - cx), y = fy + Math.round(a.y), i, j, w, h, n, q, u, v, s = 7, br = num(c.br), y1;
    if (!cv) return; w = cv.width; h = cv.height;
    if (!(br > 0)) {
      g.drawImage(cv, x - (w >> 1), y - h);
      n = Math.ceil(CK.length * num(c.cr));
      for (i = 0; i < n; i++) { q = CK[i]; g.fillStyle = P[1]; for (u = 0; u <= 10; u++) g.fillRect(Math.round(x + q[0] + (q[2] - q[0]) * u / 10), Math.round(y - 4 + q[1] + (q[3] - q[1]) * u / 10), u % 3 ? 1 : 2, 1); }
      return;
    }
    for (j = 0; j < Math.min(8, h / s); j++) for (i = Math.max(0, (w / 2 - 28) / s | 0); i < Math.min(w / s, (w / 2 + 28) / s); i++) {      // every piece its own way down, and they stay where they fall
      u = (rnd(i, j, 91) - 0.5) * 90 + (i * s - w / 2) * 1.8 + num(c.d) * 26; v = -40 - rnd(i, j, 92) * 90 - j * 3; q = br * 0.9; y1 = -(j + 1) * s + v * q + 330 * q * q;
      if (y1 > -3) { y1 = -3 + (i + j) % 3; q = (-v + Math.sqrt(v * v + 1320 * (j + 1) * s)) / 660; }
      g.drawImage(cv, i * s, h - (j + 1) * s, s, y1 > -4 ? 4 : s, Math.round(x - w / 2 + i * s + u * q), Math.round(y + y1), s, y1 > -4 ? 4 : s);
    }
  }

  // ---- things in the room -----------------------------------------------------------------------------------
  var ANV = ['.77777777777777777766......', '7666666666666666666666655..', '.1155555555555555555554111.', '....1555555555555555411....', '......14444444444441.......', '........1333333331.........', '........1333333331.........', '.......143333333341........', '.....1144444444444411......', '....155555555555555551.....', '....1333333333333333331....'];
  var anvil = null, door = null, wall, floor, floorH, crack, fgL;
  function build() {
    var im, x, y;
    wall = done(layer(UP, 0, wallPx)); floor = done(layer(13, DOWN, function (x, fy) { return floorPx(x, fy, false); })); floorH = done(layer(13, DOWN, function (x, fy) { return floorPx(x, fy, true); }));
    fire = bakeFire(); bakeIrons(); bakeGallery(); crack = bakeSplit(); anvil = bake(Pix.parse(ANV));
    im = Pix.make(FW + 6, FH + 2);
    for (y = 0; y < im.h; y++) for (x = 0; x < im.w; x++) {     // the door: plate, straps, rivets, and a slot to look through
      if (y < FH && !inMouth(x - 3 + MX - MW, y + MTOP, 3)) continue;
      im.d[y * im.w + x] = y > 21 && y < 25 && x > 14 && x < FW - 8 ? (x % 5 === 0 ? 1 : 22) : wrap(y, 17) < 4 ? (wrap(y, 17) === 0 ? 7 : wrap(y, 17) === 3 ? 1 : x % 6 === 2 && wrap(y, 17) === 1 ? 9 : 5) : rnd(x, y >> 2, 66) < 0.12 ? 4 : 3;
    }
    door = bake(im);
    fgL = done(layer(0, DOWN, function (x, fy) {                 // broken ones, swept into the corners
      var a = Math.min(x + 26, 206 - x), hh = 34 - (a < 0 ? 22 : a < 44 ? 22 - (a >> 3) * 4 - (rnd(a >> 2, x < 90 ? 1 : 2, 97) * 6 | 0) : 0);
      return fy >= hh ? (fy === hh ? (rnd(x >> 1, 3, 98) < 0.2 ? 17 : 3) : 1) : fy > 26 && dth(x, fy, fy > 29 ? 2 : 1) ? 1 : 0;
    }));
  }

  function bg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = Math.round(o.floorY - num(cam && cam.y)), top = num(o.top) - fy, turn = clamp(num(o.turn), 0, 1), x, y, i, q, n, lv, br, by, mx, dr;
    if (!wall) build();
    o.cx = cx; mx = Math.round(MX - cx * PX);
    by = fy - clamp(Math.round(-top / 1.42 - 20), 78, 100);       // the slab comes down on small screens
    // it breathes: in, hold, out
    br = Math.sin(t * 1.25); lv = br + turn * 0.7 + num(o.flare) * 3 - num(o.low) * 4; n = lv > 0.75 ? 2 : lv > -0.45 ? 1 : 0;
    rect(g, mx - MW, fy + MTOP, MW * 2, FH, 16);
    if (fire && num(o.low) < 0.9) g.drawImage(fire, (Math.floor(t * (12 + turn * 5)) & 15) * FW, n * FH, FW, FH, mx - MW, fy + MTOP + (num(o.low) > 0 ? Math.round(num(o.low) * 40) : 0), FW, FH - (num(o.low) > 0 ? Math.round(num(o.low) * 40) : 0));
    if (o.within) inside(g, o.within, mx, fy, t);
    show(g, wall, PX, cx, fy);
    if (turn > 0.02 && crack.cv) {                               // up from the crown, and wider as it goes
      n = Math.round(turn * UP * 1.1); n = Math.min(UP, n); q = clamp(UP + MTOP - n + 30, 0, UP);
      g.drawImage(crack.cv, 0, q, LW, UP - q, -PAD - Math.round(cx * PX), fy - UP + q, LW, UP - q);
      if (turn < 1) for (i = 0; i < 12; i++) { q = turn * 1.7 - rnd(i, 1, 81) * 0.6; if (q > 0 && q < 1) rect(g, Math.round(mx - 26 + rnd(i, 2, 81) * 56 + (rnd(i, 3, 81) - 0.5) * 70 * q), Math.round(fy - 150 + rnd(i, 4, 81) * 70 + q * q * 190), 9, 5, i & 1 ? 14 : 13); }
      for (i = 0; i < 9 && turn > 0.6; i++) { q = wrap(t * (0.35 + (i % 4) * 0.08) + i * 0.137, 1); rect(g, mx + CR[1 + (i % 6)][0] - 90 + Math.round(Math.sin(i * 7 + t) * 5), Math.round(fy + CR[1 + (i % 6)][1] + q * q * 70), 1, 2, q < 0.4 ? 22 : 19); }
    }
    dr = num(o.door);
    if (dr > 0) { n = Math.round((FH + 2) * dr); g.drawImage(door, 0, FH + 2 - n, FW + 6, n, mx - MW - 3, fy + MTOP, FW + 6, n); }
    showFloor(g, floor, cx, fy); if (turn > 0.5) showFloor(g, floorH, cx, fy);
    show(g, gal, PX, cx, by);
    if (turn > 0.5) for (i = 0; i < FIG.length; i += 2) {        // lit from the inside
      x = FIG[i] - Math.round(cx * PX); if (x < -8 || x > 188 || FIG[i + 1] === 8 || (Math.floor(t * 7 + i * 1.7) % 11) === 0) continue;
      y = by - (FIG[i + 1] < 4 ? 13 : FIG[i + 1] < 6 ? 11 : 14); rect(g, x - 1, y, 3, 1, 21); rect(g, x, y + 1, 1, 1, 19);
    }
    if (o.mine >= 0) { q = mine[clamp(Math.floor(o.mine), 0, 3)]; if (q) { if (o.mine < 2) g.drawImage(halos[1], mx - 19, by - 28); g.drawImage(q, mx - 5, by - 17); } }
    rack(g, t, cx, by, o);
    x = 90 - Math.round(cx);
    if (anvil && num(o.fall) < 1) { rect(g, x - 11, fy + 1, 24, 2, 1); g.drawImage(anvil, x - 13, fy - 11 + Math.round(num(o.ding))); if (num(o.anv) > 0) { n = Math.round(9 * clamp(o.anv, 0, 1)); rect(g, x - 5 - n, fy - 11, n * 2 + 6, 2, o.anv > 0.7 ? 22 : o.anv > 0.4 ? 20 : 18); } }
    remember(o.you, 0, o.hotP, t); remember(o.it, 1, o.hotR, t); trails(g, t, cx, fy);
  }
  // Somebody in the fire: a black shape, eaten at the edges.
  function inside(g, w, mx, fy, t) {
    var a = w.a, cv, f = frameOf(a), im, d = a.def, row = d.kin || (d.kin = []), k = f * 2 + (a.flip ? 1 : 0);
    if (row[k] === undefined) { im = Pix.solid(R.Art.frameImg(a.who, a.clip, f), 1); if (a.flip) im = Pix.flipX(im); row[k] = bake(im); }
    cv = row[k]; if (cv) g.drawImage(cv, mx - (cv.width >> 1) + (Math.floor(t * 14) & 1), fy + SILL + 4 - cv.height);
  }

  function fg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = Math.round(o.floorY - num(cam && cam.y)), i, k, q, x, y, n = 9 + Math.round(num(o.turn) * 11 + num(o.flare) * 8), H = fy + 20, l, u;
    if (!wall) build();
    if (o.clay) body(g, o.clay, cx, fy);
    blade(g, o.you, o.hotP, cx, fy); blade(g, o.it, o.hotR, cx, fy);
    if (o.steam && o.steam.k > 0) for (i = 0; i < 26; i++) {      // a cloud off quenched steel: thick, then in rags
      q = o.steam.k * 1.4 - rnd(i, 1, 41) * 0.4; if (q <= 0 || q >= 1) continue;
      l = Math.round((5 + rnd(i, 2, 41) * 8) * Math.sin(Math.min(1, q * 1.5) * 1.57) * (q > 0.75 ? (1 - q) * 4 : 1)); x = Math.round(o.steam.x - cx + (rnd(i, 3, 41) - 0.5) * (26 + 44 * q)); y = Math.round(fy - 4 - rnd(i, 4, 41) * 40 - q * 22);
      g.fillStyle = P[i % 3 ? 9 : i & 1 ? 10 : 8]; for (u = -l; u <= l; u++) { k = Math.round(Math.sqrt(l * l - u * u) * 1.25); if (q < 0.45 || ((u + y) & 1)) g.fillRect(x - k, y + Math.round(u * 0.7), k * 2, 1); }
    }
    for (i = 0; i < n; i++) {                                     // embers
      q = wrap(rnd(i, 1, 51) + t * (0.09 + rnd(i, 2, 51) * 0.14), 1); x = wrap(rnd(i, 3, 51) * 200 + Math.sin(t * 1.3 + i * 2) * 9 - cx * 1.1, 200) - 10; y = Math.round(H - q * (H + 6));
      rect(g, Math.round(x), y, i % 5 ? 1 : 2, 1, q < 0.3 ? 22 : q < 0.6 ? 20 : 18);
    }
    show(g, fgL, 1.15, cx, fy);
  }

  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.kiln = { bg: bg, fg: fg };
})(globalThis.RIVAL = globalThis.RIVAL || {});
