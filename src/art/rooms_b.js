// SHOW ME MY RIVAL — rooms 2 and 3 (ROOMS.md section 3): `vespers`, the belfry, and `leak`, the drowned crypt.
//
// Built like backgrounds.js: palette-indexed buffers, seeded masonry, 2x2 ordered dither, baked once per layer.
// Every layer is anchored to the floor line (row 0 = o.floorY - cam.y; rows above are negative) and carries a side
// margin wide enough for cam.x -60..60 at its parallax. The swinging bell is sampled from one procedural bell at 13
// angles (no canvas rotation); the water is 8 looping frames of the arches' reflection. Both sets bake one frame at
// a time, the first time that frame is needed. All drawing is cropped to the arena rows o.top..o.bottom.
(function (R) {
  'use strict';

  var Pix = R.Pix, P = R.Pal.hex, W = 180;

  // ---- helpers ---------------------------------------------------------------------------------
  function h32(x, y, s) {
    var n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return (n ^ (n >>> 16)) >>> 0;
  }
  function rnd(x, y, s) { return h32(x, y, s) / 4294967296; }
  var B4 = [0, 2, 3, 1];
  function dth(x, y, lv) { return B4[((y & 1) << 1) | (x & 1)] < lv; }
  function bake(img) { return typeof document === 'undefined' ? null : Pix.toCanvas(img); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function cl(v) { return v > 0 ? (v < 1 ? v : 1) : 0; }                       // also turns undefined into 0

  // Clip rows for this call (set by begin); put / dot never leave them.
  var C0 = 0, C1 = 0, CX = 0, FY = 0;
  function begin(cam, o) {
    CX = cam ? cam.x || 0 : 0;
    FY = Math.round(o.floorY - (cam ? cam.y || 0 : 0));
    C0 = o.top | 0; C1 = (o.bottom | 0) + 1;
  }
  function put(g, cv, x, y, y0, y1) {                                         // y0 / y1: optional tighter crop
    if (!cv) return;
    var a = Math.max(y, y0 === undefined ? C0 : Math.max(C0, y0)), b = Math.min(y + cv.height, y1 === undefined ? C1 : Math.min(C1, y1));
    if (b > a) g.drawImage(cv, 0, a - y, cv.width, b - a, x, a, cv.width, b - a);
  }
  function dot(g, x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    if (y < C0) { h -= C0 - y; y = C0; }
    if (y + h > C1) h = C1 - y;
    if (h <= 0 || x >= W || x + w <= 0) return;
    g.fillStyle = P[c]; g.fillRect(x, y, w, h);
  }
  // A layer: margin m each side, rows -up..dn. fn(x, fy) -> palette index, x in screen px at cam 0.
  function layer(m, up, dn, fn) {
    var img = Pix.make(W + 2 * m, up + dn), x, y;
    for (y = 0; y < img.h; y++) for (x = 0; x < img.w; x++) img.d[y * img.w + x] = fn(x - m, y - up) || 0;
    img.m = m; img.up = up;
    return img;
  }
  function pset(l, x, fy, c) { Pix.set(l, x + l.m, fy + l.up, c); }
  function pget(l, x, fy) { return Pix.get(l, x + l.m, fy + l.up); }
  function rect(l, x, fy, w, h, c) { Pix.fill(l, x + l.m, fy + l.up, w, h, c); }
  function stamp(l, rows, x, fy, flip) { Pix.blit(l, Pix.parse(rows), x + l.m, fy + l.up, flip); }
  function shift(f) { return -Math.round(CX * f); }

  // ============================================================================================
  // vespers — the belfry
  // ============================================================================================
  var VUP = 240, VDN = 84;
  var FSKY = 0.12, FWALL = 0.35, FFRAME = 0.7;
  var MOONX = 90, MOONY = -37;
  var PIV = -152, NF = 6, STEP = 2.2 * Math.PI / 180;                         // bell pivot row; frames -6..6 of 2.2 degrees
  var LANTERN = [
    '....7....',
    '...656...',
    '..65555..',
    '.6554445.',
    '..62226..',
    '..62225..',
    '..62225..',
    '..62225..',
    '..62d25..',
    '..62225..',
    '.6655555.',
    '..44444..'
  ];
  var LANTERN_LIT = [
    '....o....',
    '...opo...',
    '..ooooo..',
    '.oopppoo.',
    '..oklko..',
    '..olmlo..',
    '..olnlo..',
    '..omnmo..',
    '..olmlo..',
    '..oklko..',
    '.opppppo.',
    '..ooooo..'
  ];
  var EMBLEM = [                                                              // the Rival's mask, cast on the waist of the bell
    '...hhhhhhh...',
    '..hhhhhhhhh..',
    '.hhhhhhhhhhh.',
    '.hhddhhhddhh.',
    '.hdddhhhdddh.',
    '.hhddhhhddhh.',
    '.hhhhhhhhhhh.',
    '..hhhhdhhhh..',
    '..hhhhhhhhh..',
    '...hdhdhdh...',
    '...hhdhdhh...',
    '....hhhhh....',
    '.....hhh.....'
  ];
  var PROFILE = [[0, 17], [3, 24], [7, 30], [13, 33], [30, 34], [46, 37], [58, 41], [68, 47], [76, 54], [82, 56], [86, 56]];   // [row, half width]
  var BH = 85, MOUTH = 8;                                                     // bell height; half height of the open mouth

  function bellHalf(v) {
    var i, a, b;
    if (v < 0 || v > BH) return -1;
    for (i = 1; i < PROFILE.length; i++) if (v <= PROFILE[i][0]) {
      a = PROFILE[i - 1]; b = PROFILE[i];
      return a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0]);
    }
    return -1;
  }
  // Palette index of the bell at (u, v): u from its axis, v rows under the pivot. (sx, sy) = pixel, for the dither.
  var BRONZE = [16, 15, 14, 24, 25, 12];
  function bellAt(u, v, sx, sy) {
    var r = Math.sqrt(u * u + v * v), a, hw, w = v - 6, n, s, e, k, lip;
    // open mouth: we stand under it, so the near lip rides high and the far lip hangs low
    if (w > BH - MOUTH * 2) {
      e = u / 56; k = (w - BH) / MOUTH;
      if (e * e + k * k < 1) {
        if (e * e / 0.92 + (k + 0.1) * (k + 0.1) / 0.72 > 1 && k > -0.2) return u < -20 ? 25 : u < 26 ? 24 : 14;       // far lip
        return k > 0.1 && Math.abs(e) < 0.72 && dth(sx, sy, 1) ? 15 : 1;
      }
    }
    hw = bellHalf(w);
    lip = BH - MOUTH * Math.sqrt(Math.max(0, 1 - u * u / 3136));
    if (hw > 0 && Math.abs(u) <= hw && w <= lip) {
      n = u / hw;
      if (n < -0.95) return 30;                                               // moon on the left edge
      if (n > 0.96) return 29;
      s = n < -0.8 ? 2.2 : n < -0.5 ? 2.2 + (n + 0.8) * 6.4 : n < -0.32 ? 4.1 : n < 0.3 ? 4.1 - (n + 0.32) * 3.6 : n < 0.7 ? 1.9 - (n - 0.3) * 1.6 : 1.2;
      if (w > 66) s += 0.35;
      if (w < 9) s -= 0.5;
      // mouldings: a lit line over a dark one
      if (w > 14 && w < 17 || w > 34 && w < 36.5 || w > 64 && w < 66 || w > lip - 3) s += 0.9;
      else if (w >= 17 && w < 18.5 || w >= 36.5 && w < 38 || w >= 66 && w < 67.5 || w > lip - 5) s -= 1;
      else if (w > 20 && w < 33) {                                            // the inscription, worn past reading
        k = Math.floor((u + 60) / 5); a = mod(u + 60, 5); e = h32(k, 3, 61);
        if (a < 3.4 && k % 6 !== 2 && ((e >> (Math.floor((w - 20) / 3.3) * 3 + Math.floor(a / 1.2))) & 1)) s -= 1;
      } else {
        k = EMBLEM[Math.floor((w - 40) / 1.8)];                               // the mask in relief
        k = k && k[Math.floor(u / 1.8 + 6.5)];
        if (k === 'h') s += 0.9; else if (k === 'd') s -= 1.1;
      }
      k = Math.floor(s); e = s - k;
      if (e > 0.72 || (e > 0.3 && dth(sx, sy, 2))) k++;
      return BRONZE[k < 0 ? 0 : k > 4 ? (w > lip - 3 ? 5 : 4) : k];
    }
    // yoke and iron straps
    if (v > -9 && v < 9 && Math.abs(u) < 40 - Math.max(0, v) * 1.2) {
      a = Math.abs(Math.abs(u) - 13);
      if (a < 2.5) return a < 1 ? 6 : 4;
      if (r < 4) return 7;
      return v < -7 ? 13 : v > 6.5 ? 1 : (Math.floor(v / 4) + Math.floor(u / 23)) % 3 === 0 ? 15 : 14;
    }
    // the wheel the rope runs over
    if (r < 53 && r > 47) return r > 51.5 ? 13 : r > 50 ? 15 : r > 48.5 ? 14 : 15;
    if (r <= 47 && r > 8) {
      a = mod(Math.atan2(v, u), Math.PI / 4); a = Math.min(a, Math.PI / 4 - a) * r;
      if (a < 1.6) return a < 0.7 ? 14 : 15;
    }
    return 0;
  }
  var bellCv = [], bellIm = [], bellLit = [], LIT = { 16: 14, 15: 24, 14: 25, 24: 21, 25: 22, 12: 23, 30: 10, 29: 30 };
  function bellFrame(i, lit) {                                                // lit: the instant something hits it
    var c = (lit ? bellLit : bellCv)[i + NF], im, x, y, co, si, dx, dy;
    if (c) return c;
    if (lit) { bellFrame(i); return (bellLit[i + NF] = bake(Pix.remapped(bellIm[i + NF], LIT))); }
    im = Pix.make(180, 164); co = Math.cos(i * STEP); si = Math.sin(i * STEP);
    for (y = 0; y < 164; y++) for (x = 0; x < 180; x++) {
      dx = x + 0.5 - 90; dy = y + 0.5 - 56;                                   // positive angle swings the mouth to the right
      im.d[y * 180 + x] = bellAt(dx * co - dy * si, dx * si + dy * co, x, y);
    }
    bellIm[i + NF] = im;
    return (bellCv[i + NF] = bake(im));
  }

  // --- far: a storm sky over roofs a long way down
  function skyAt(x, fy) {
    var dx = x - MOONX, dy = fy - MOONY, d = Math.sqrt(dx * dx + dy * dy), n, k, roof;
    roof = -17 + Math.round(2 * Math.sin(x / 9)) - (rnd(x >> 3, 1, 71) < 0.4 ? 3 : 0);
    k = mod(x + 14, 46); n = Math.abs(k - 9);                                 // spires
    if (n < 5) roof = Math.min(roof, -31 + n * 3 - (h32(Math.floor((x + 14) / 46), 2, 72) % 7));
    if (fy > roof) return fy === roof + 1 && d < 46 ? 29 : (rnd(x >> 1, fy >> 1, 73) < 0.025 && fy > roof + 4 ? 25 : 2);
    if (d < 16) {
      n = Math.sin(dx * 0.5 + 1) + Math.sin(dy * 0.6 + dx * 0.2);
      return d > 14.6 ? 8 : n > 1.1 && d < 13 ? 8 : dx + dy > 13 ? 9 : 10;
    }
    n = Math.sin(x / 19 + fy / 11) + Math.sin(x / 31 - fy / 7 + 2) + 0.6 * Math.sin(x / 7 + fy / 5);      // torn cloud
    k = 3.5 - d / 26 + n * 0.55;
    return k > 2.6 ? 30 : k > 2 ? (dth(x, fy, 2) ? 30 : 29) : k > 0.7 ? 29 : k > 0.1 ? (dth(x, fy, 2) ? 29 : 3) : k > -1.2 ? 3 : 2;
  }
  var SKYFLASH = { 2: 29, 3: 30, 29: 8, 30: 9, 8: 10, 9: 23, 10: 23, 25: 2 };

  // --- the belfry wall: tall pointed openings, 80 wide, every 90 px, stone piers between
  function vOpen(x, fy) {                                                     // >0 inside, 0..-6 the arch band, else wall
    var k = mod(x - 45, 90), a = k < 45 ? k : 89 - k, dx;                     // a = px from the pier's axis
    if (fy > -13) return -20;
    if (fy > -84) return a - 5;
    dx = 72 - (a - 5); a = Math.sqrt(dx * dx + (fy + 84) * (fy + 84));
    return 72 - a;
  }
  function stone(x, fy, base, dark, s) {
    var k = Math.floor((fy + 400) / 9), n = Math.floor((x + 400 + (k & 1) * 9) / 18);
    if (mod(fy + 400, 9) === 0 && rnd(n, k, s) < 0.6) return dark;
    if (mod(x + 400 + (k & 1) * 9, 18) === 0 && rnd(n, k, s + 1) < 0.5) return dark;
    return base;
  }
  function vWall(broken) {
    var l = layer(26, VUP, 4, function (x, fy) {
      var v = vOpen(x, fy), a;
      if (v > 0) return 0;
      if (fy > -13) return fy === -12 ? 5 : fy === -11 ? 4 : fy < -9 ? 2 : stone(x, fy, 3, 2, 81);
      if (v > -1.01) return fy > -84 ? 29 : 5;
      if (fy < -84 && v > -7) return v < -6 ? 2 : (Math.floor((fy + 300) / 7) & 1) ? 4 : 3;
      a = mod(x - 45, 90); a = a < 45 ? a : 89 - a;
      if (fy > -84) return a < 1 ? 4 : 3;
      return stone(x, fy, 2, 1, 83);
    }), i, k, x, y, n, side;
    for (i = -1; i < 3; i++) rect(l, i * 90 + 38, -88, 14, 3, 4), rect(l, i * 90 + 38, -89, 14, 1, 5);          // imposts
    if (broken) {                                                             // slats torn out: stubs, and a few hanging by a nail
      for (i = -1; i < 3; i++) for (y = -128; y < -18; y += 8) for (side = 0; side < 2; side++) {
        n = h32(i, y, 85 + side); k = n % 3 ? 2 + (n >> 4) % 6 : 0;
        if ((n >> 9) % 7 === 0) k = 16;
        for (x = 0; x < k; x++) {
          var px = side ? i * 90 + 129 - x : i * 90 + 50 + x, py = y + (k === 16 ? x : x >> 2);
          if (vOpen(px, py) <= 0) continue;
          pset(l, px, py, 4); pset(l, px, py + 1, 2); if (x < k - 1 || k > 8) pset(l, px, py + 2, 2);
        }
      }
    }
    return l;
  }
  // The louvres, one sheet behind the wall: it drops out of the openings when the frame breaks.
  function louvreAt(x, fy) {
    var r = mod(fy, 8), dx = x - MOONX, dy = fy - MOONY, d = Math.sqrt(dx * dx + dy * dy * 1.4), k = Math.floor(fy / 8);
    if (fy < -150 || fy > -12) return 0;
    if (r > 4) return rnd(k, Math.floor(x / 90 + 0.5), 87) < 0.1 && r === 5 ? 2 : 0;           // the gap: sky
    if (r === 4) return d < 30 ? 8 : d < 48 ? 30 : d < 80 ? 29 : 4;                           // moon on the lower edge
    if (r === 0) return 2;
    return rnd(x >> 3, fy, 88) < 0.07 ? 2 : 3;
  }

  // --- god rays, fanned out of the moon. big = the louvres are gone.
  function rayImg(phase, big) {
    return layer(26, 170, 40, function (x, fy) {
      var dx = x - MOONX, dy = fy - MOONY, d = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx), k, n, lv;
      if (d < (big ? 22 : 46) || d > (big ? 175 : 130) || fy > (big ? 16 : -14)) return 0;
      k = Math.floor((a + 4 + phase * 0.02) * (big ? 5.5 : 7.5)); n = rnd(k, phase >> 1, 91);
      if (n > (big ? 0.5 : 0.3)) return 0;
      lv = big ? (d < 60 ? 2 : 1) : 1;
      if (!dth(x, fy, lv)) return 0;
      return d < (big ? 74 : 44) ? 30 : 29;
    });
  }

  // --- the timber frame: two posts, the head beam, braces, iron
  function wood(l, x0, y0, x1, y1, w, seed, lit) {                             // a beam of width w between two points
    var len = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)), ux = (x1 - x0) / len, uy = (y1 - y0) / len, x, y, a, b, c;
    for (y = Math.floor(Math.min(y0, y1) - w); y <= Math.max(y0, y1) + w; y++) for (x = Math.floor(Math.min(x0, x1) - w); x <= Math.max(x0, x1) + w; x++) {
      a = (x - x0) * ux + (y - y0) * uy; b = (x - x0) * -uy + (y - y0) * ux;
      if (a < 0 || a > len || Math.abs(b) > w / 2) continue;
      b += w / 2;
      c = b < 1 ? (lit < 0 ? 29 : 15) : b > w - 1 ? (lit > 0 ? 29 : 15) : 14;
      if (c === 14 && rnd(Math.floor(b), Math.floor(a / 9), seed) < 0.3) c = 15;
      else if (c === 14 && rnd(Math.floor(b), Math.floor(a / 13), seed + 1) < 0.1) c = 13;
      pset(l, x, y, c);
    }
  }
  function vFrame(broken) {
    var l = layer(48, VUP, 2, function () { return 0; }), i, s, x, y;
    for (i = 0; i < 2; i++) {
      s = i ? -1 : 1; x = i ? 171 : 8;
      if (!(broken && i)) wood(l, x + s * 4, -76, x + s * 38, -146, 7, 101 + i, i ? -1 : 1);                   // brace
      else { wood(l, x - 4, -76, x - 17, -103, 7, 103, -1); wood(l, x - 40, -146, x - 33, -119, 7, 105, -1); }  // snapped in two
      wood(l, x, -238, x, 0, 13, 107 + i, 0);
      for (y = -214; y < 0; y++) { pset(l, x + s * 6, y, 13); if (y % 3) pset(l, x + s * 5, y, 24); }           // lamp side
      for (y = 0; y < 3; y++) {                                               // iron collars
        rect(l, x - 7, [-10, -82, -150][y], 15, 5, 4); rect(l, x - 7, [-10, -82, -150][y], 15, 1, 6);
        pset(l, x - 4, [-8, -80, -148][y], 7); pset(l, x + 4, [-8, -80, -148][y], 7);
      }
      wood(l, x + s * 6, -58, x + s * 16, -58, 3, 111, 0); wood(l, x + s * 5, -49, x + s * 11, -57, 2, 113, 0);   // lamp bracket
    }
    wood(l, -48, -164, 228, broken ? -160 : -164, 13, 115, 0); 
    for (x = -48; x < 228; x++) if (pget(l, x, -157) === 15) pset(l, x, -157, 1);
    if (broken) for (y = -130; y < -20; y++) {                                // the right post is split down its grain
      x = 171 + Math.round(Math.sin(y / 7) * 1.6 + (y + 75) / 34);
      pset(l, x, y, 1); if (y > -110 && y < -40) pset(l, x + 1, y, 1); if (y % 5 === 0) pset(l, x - 1, y, 12);
    }
    return l;
  }

  // --- the floor: worn boards, the joists under them, and the drop
  function vFloor() {
    var l = layer(64, 0, VDN, function (x, fy) {
      var k, a, n, dx = Math.abs(x - 90), c;
      if (fy === 0) return dx < 34 ? 30 : rnd(x >> 2, 0, 121) < 0.4 ? 14 : 13;
      if (fy < 17) {
        k = fy < 4 ? 0 : fy < 9 ? 1 : 2; a = fy - [0, 4, 9][k]; n = Math.floor((x + 200 + k * 31) / 58);
        c = k === 2 ? 15 : 14;
        if (a === 0 || mod(x + 200 + k * 31, 58) === 0) c = 1;
        else if (rnd((x + k * 5) >> 3, fy, 123) < 0.22) c = k ? 2 : 15;
        else if (a === 1) c = k === 2 ? 14 : 13;
        a = 30 + fy * 2.3 - dx;                                               // the moon through the slats, laid along the boards
        if (c !== 1 && a > 0 && (mod(fy, 5) !== 3) && (a > 7 || dth(x, fy, 2))) c = k === 2 ? 29 : a > 16 && k === 0 ? 30 : 29;
        return c;
      }
      if (fy < 26) {                                                          // edge beam with joist ends
        a = mod(x + 200, 30);
        if (fy === 17) return 13;
        if (a < 9 && fy > 18 && fy < 25) return a === 0 || a === 8 || fy === 19 ? 14 : a === 4 && fy === 21 ? 1 : 2;
        return fy > 24 ? 1 : 15;
      }
      return fy < 28 ? 1 : mod(x + 200, 30) < 9 && fy < 40 ? (fy < 32 ? 2 : dth(x, fy, 2) ? 2 : 1) : 1;
    });
    return l;
  }

  var vs = null;
  function vesp() {
    var i, sky, im;
    if (vs) return vs;
    vs = { rays: [], lamp: [], frame: [], wall: [] };
    sky = layer(10, VUP, 4, skyAt);
    vs.sky = bake(sky); vs.flash = bake(Pix.remapped(sky, SKYFLASH));
    vs.wall.push(bake(vWall(0)), bake(vWall(1)));
    vs.louvre = bake(layer(26, 152, 0, louvreAt));
    vs.frame.push(bake(vFrame(0)), bake(vFrame(1)));
    vs.floor = bake(vFloor());
    for (i = 0; i < 4; i++) vs.rays.push(bake(rayImg(i & 1, i > 1)));
    vs.lamp.push(bake(Pix.parse(LANTERN)), bake(Pix.parse(LANTERN_LIT)));
    im = Pix.make(39, 39);
    for (i = 0; i < 39 * 39; i++) {
      var x = i % 39 - 19, y = ((i / 39) | 0) - 19, d = Math.sqrt(x * x + y * y);
      if (d < 18.5 && dth(x + 20, y + 20, d < 10 ? 2 : 1)) im.d[i] = d < 7 ? 25 : d < 13 ? 24 : 14;
    }
    vs.glow = bake(im);
    im = Pix.make(13, 14);                                                    // clapper
    for (i = 0; i < 13 * 14; i++) {
      x = i % 13 - 6; y = ((i / 13) | 0) - 6; d = Math.sqrt(x * x + y * y);
      if (d < 6.4) im.d[i] = d > 5.3 ? (x < -2 ? 30 : y > 1 ? 24 : 1) : x + y < -4 ? 25 : x + y < 1 ? 14 : 15;
      if (y > 5 && Math.abs(x) < 3) im.d[i] = 15;
    }
    vs.clap = bake(im);
    return vs;
  }

  // bell state for this frame
  var bA = 0, bC = 0, bX = 0;
  // o.hitAt / hitD / hitP: when, which way and how hard something last struck it. The blow starts its own swing.
  function swing(t, ring, o) {
    var q = o.hitAt === undefined ? 9 : t - o.hitAt, a = q >= 0 && q < 5 ? NF * STEP * o.hitP * o.hitD * Math.exp(-0.7 * q) : 0, m = NF * STEP;
    ring *= 1 - Math.min(1, Math.abs(a) / m);
    bA = ring * m * Math.sin(t * 2.9) + a * Math.sin(q * 4.4);
    if (bA > m) bA = m; else if (bA < -m) bA = -m;
    bC = ring * m * 1.35 * Math.sin(t * 2.9 - 0.75) + 0.008 * Math.sin(t * 1.1) - a * 1.9 * Math.sin(q * 4.4 - 0.5);        // the clapper comes after
    bX = 90 + shift(FFRAME);
  }

  function vespersBg(g, t, cam, o) {
    var v = vesp(), turn = cl(o.turn), ring = cl(o.ring), flash = cl(o.flash), end = cl(o.end), n = o.count | 0, i, k, x, y, q;
    begin(cam, o); swing(t, ring, o);
    var sw = shift(FWALL), sf = shift(FFRAME), storm = turn > 0.6 && (mod(t, 5.3) < 0.07 || (mod(t, 5.3) > 0.14 && mod(t, 5.3) < 0.2));
    dot(g, 0, C0, W, C1 - C0, 1);
    put(g, flash > 0.35 || storm ? v.flash : v.sky, shift(FSKY) - 10, FY - VUP);
    if (turn < 1) put(g, v.louvre, sw - 26 + (turn > 0 ? Math.round(Math.sin(t * 60)) : 0), FY - 152 + Math.round(turn * turn * 150), C0, FY - 11);
    put(g, v.wall[turn > 0 ? 1 : 0], sw - 26, FY - VUP);
    put(g, v.floor, shift(1) - 64, FY);
    // the light trembles when the bell is loud
    k = ring > 0.45 || turn > 0.5 ? Math.floor(t * 11) & 1 : Math.floor(t * 0.8) & 1;
    put(g, v.rays[(turn > 0.5 || end > 0.3 ? 2 : 0) + k], sw - 26, FY - 170);
    // ropes: over the wheel and down either side; the woollen grips ride up and down with the swing
    y = FY + PIV;
    for (i = 0; i < 2; i++) {
      x = bX + (i ? 51 : -52); q = Math.round((i ? 1 : -1) * bA * 52);
      dot(g, x, y, 2, 152, 14); dot(g, x, y, 1, 152, 13);
      for (k = 0; k < 22; k++) dot(g, x, y + 8 + k * 7 + q, 2, 1, 15);
      dot(g, x - 1, FY - 34 + q, 4, 14, 17); for (k = 0; k < 4; k++) dot(g, x - 1, FY - 32 + k * 4 + q, 4, 1, 13);
      dot(g, x - 3, FY - 2, 8, 2, 14); dot(g, x - 2, FY - 3, 6, 1, 13);
    }
    put(g, v.frame[turn > 0.5 ? 1 : 0], sf - 48, FY - VUP);
    // lamps: one for each silent turn gone by
    for (i = 0; i < 2; i++) {
      x = (i ? 158 : 21) + sf; y = FY - 56;
      k = ring > 0.3 ? Math.round(Math.sin(t * 5 + i) * ring) : 0;
      if (n > i) put(g, v.glow, x - 19 + k, y - 12);
      put(g, v.lamp[n > i ? 1 : 0], x - 4 + k, y);
      if (n > i && (h32(i, Math.floor(t * 7), 131) & 3) === 0) dot(g, x + k, y + 6, 1, 1, 22);
    }
    // the bell, then its clapper hanging out of the dark
    put(g, bellFrame(Math.round(bA / STEP), flash > 0.35), bX - 90, FY + PIV - 56);
    for (k = -NF; k <= NF; k++) if (!bellCv[k + NF]) { bellFrame(k); break; }                    // the rest of its angles, one a frame
    for (k = 82; k < 100; k++) dot(g, bX + Math.sin(bC) * k - 1, FY + PIV + Math.cos(bC) * k, 3, 1, k & 1 ? 14 : 15);
    put(g, v.clap, Math.round(bX + Math.sin(bC) * 101) - 6, FY + PIV + Math.round(Math.cos(bC) * 101) - 6);
    // dust turning in the light
    for (i = 0; i < 16; i++) {
      x = 24 + ((i * 37) % 132) + Math.sin(t * 0.4 + i * 2.1) * 5 + sw; y = (i * 29 + t * (2 + i % 3)) % 88;
      dot(g, x, FY - 4 - 88 + y, 1, 1, i % 4 ? 30 : 9);
    }
  }

  function vespersFg(g, t, cam, o) {
    var turn = cl(o.turn), ring = cl(o.ring), i, x, y, q, n;
    begin(cam, o); swing(t, ring, o);
    var sf = shift(FFRAME), base = Math.max(C0, FY - 150), len = FY - base;
    // dust shaken off the frame
    n = ring > 0.35 ? Math.round((ring - 0.25) * 34) : 0;
    for (i = 0; i < n; i++) {
      q = mod(t * (0.55 + (i % 5) * 0.09) + i * 0.377, 1);
      x = 14 + ((i * 53) % 152) + sf + Math.sin(t * 2 + i) * 2; y = base + q * q * len;
      dot(g, x, y, 1, q > 0.5 ? 3 : 2, i % 3 === 0 ? 12 : 13);
    }
    // the frame coming apart: sparks off the iron, splinters turning over
    if (turn > 0.05) for (i = 0; i < 14; i++) {
      q = mod(t * (0.7 + (i % 4) * 0.12) + i * 0.618, 1.6);
      if (q > 1) continue;
      n = i & 1 ? 1 : -1;
      if (i < 9) {
        x = (i & 1 ? 163 : 15) + sf - n * q * (10 + (i * 13) % 40); y = base + 4 + q * q * len * 0.9;
        dot(g, x, y, 1, q > 0.35 ? 2 : 1, q < 0.3 ? 23 : q < 0.55 ? 22 : q < 0.8 ? 20 : 18);
      } else {
        x = 20 + ((i * 47) % 140) + sf + n * q * 14; y = base + q * q * (len + 6);
        if (Math.floor(t * 9 + i) & 1) dot(g, x, y, 4, 1, 12); else dot(g, x + 1, y - 1, 1, 4, 13);
      }
    }
  }

  // ============================================================================================
  // leak — the drowned crypt
  // ============================================================================================
  // The water line is the arch's own diameter: stone above and picture below close into one great ring.
  var LUP = 200, LDN = 78, NW = 8;
  var FBACK = 0.2, FNEAR = 0.55, MB = 14, MN = 36;
  var RN = 73, RM = 48, RF = 21;                                              // near, middle, far arch radii
  // Colours once the world has turned over: pale stone, a black sun, witchfire.
  var TURN = { 26: 5, 27: 6, 28: 7, 9: 31, 10: 1, 23: 1, 2: 2, 3: 3, 4: 4, 5: 6 };

  function glowAt(x, fy, dx) {                                                // light spreading from the far arch through wet air
    var d = Math.sqrt(dx * dx + fy * fy * 0.9);
    return d < 29 ? 27 : d < 34 ? (dth(x, fy, 3) ? 27 : 26) : d < 41 ? (dth(x, fy, 2) ? 27 : 26) : d < 50 ? (dth(x, fy, 1) ? 27 : 26) : 26;
  }
  function backAt(x, fy) {
    var dx = x + 0.5 - 90, d = Math.sqrt(dx * dx + fy * fy), a, k, dxm = mod(x - 90 + 54, 108) - 54 + 0.5, dm = Math.sqrt(dxm * dxm + fy * fy);
    if (d < RF) {                                                             // the light
      k = Math.sqrt(dx * dx + (fy + 5) * (fy + 5));
      return k < 11 ? 10 : k < 14 ? (dth(x, fy, 2) ? 10 : 9) : d < RF - 2 ? 9 : 28;
    }
    if (d < RF + 4) { a = Math.floor(Math.atan2(-fy, dx) * 6); return d < RF + 1 ? 28 : a !== Math.floor(Math.atan2(-fy, dx + 1) * 6) ? 26 : 27; }
    if (dm < RM) return glowAt(x, fy, dx);
    if (dm < RM + 6) {                                                        // middle arcade
      a = Math.floor(Math.atan2(-fy, dxm) * 8);
      return dm < RM + 1 ? 27 : a !== Math.floor(Math.atan2(-fy, dxm + 1) * 8) ? 2 : 3;
    }
    return fy > -3 ? 3 : fy < -92 ? (dth(x, fy, fy < -110 ? 4 : 2) ? 1 : 2) : stone(x, fy, 2, 1, 141);
  }
  var ANGEL = [                                                               // stands in the light above the water...
    '....22....',
    '....22....',
    '...2222...',
    '.22222222.',
    '2222222222',
    '2222222222',
    '222.22.222',
    '22..22..22',
    '2..2222..2',
    '...2222...',
    '...2222...',
    '..222222..',
    '..222222..'
  ];
  var OTHER = [                                                               // ...and this is what the water shows there
    '....11....',
    '...1111...',
    '...1vv1...',
    '...1111...',
    '..111111..',
    '..111111..',
    '.11111111.',
    '.11111111.',
    '.11111111.',
    '1111111111',
    '1111111111',
    '1111111111',
    '1111111111'
  ];
  var SKULL = ['.444.', '44444', '41414', '44444', '.4.4.'];

  function nearAt(x, fy) {
    var dx = mod(x - 90 + 90, 180) - 90 + 0.5, d = Math.sqrt(dx * dx + fy * fy), a, e;
    if (d < RN) return 0;
    a = Math.atan2(-fy, Math.abs(dx)) * 10;
    if (d < RN + 9) {
      e = Math.floor(a) !== Math.floor(Math.atan2(-fy, Math.abs(dx + 1)) * 10) || Math.floor(a) !== Math.floor(Math.atan2(-fy + 1, Math.abs(dx)) * 10);
      return d < RN + 1 ? 28 : d < RN + 2 ? 27 : e ? 2 : d > RN + 8 ? 2 : rnd(Math.floor(a), dx > 0 ? 1 : 0, 143) < 0.3 ? 5 : 4;
    }
    if (d < RN + 10) return 1;
    if (fy < -99 && fy > -102) return fy === -101 ? 5 : 4;                    // string course over the arches
    if (fy < -110 && fy > -113) return fy === -112 ? 5 : 4;
    if (fy <= -102 && fy > -111) return 1;
    e = 180 - Math.abs(dx) * 2;                                               // px from the pier's axis, doubled
    if (fy > -46 && e < 20) return e < 4 ? 4 : 3;
    if (fy < -150) return dth(x, fy, fy < -164 ? 4 : 2) ? 1 : 2;
    return stone(x, fy, fy < -112 ? 2 : 3, fy < -112 ? 1 : 2, 145);
  }
  function lBack(below) {
    var l = layer(MB, below ? LDN : LUP, 0, backAt);
    stamp(l, below ? OTHER : ANGEL, 85, -13);
    return l;
  }
  function lNear() {
    var l = layer(MN, LUP, 0, nearAt), i, j, x, y, n;
    for (i = -36; i < 216; i += 7) stamp(l, SKULL, i, -108 + (h32(i, 1, 147) & 1));                         // an ossuary shelf
    for (i = 0; i < 2; i++) {                                                 // weed and wet hanging off the arch
      for (j = 0; j < 26; j++) {
        x = 24 + j * 5 + (h32(j, i, 149) % 4); y = -Math.round(Math.sqrt(Math.max(0, RN * RN - (x - 90) * (x - 90)))) - 2;
        n = h32(j, i, 151) % 9; if (n > 6 && Math.abs(x - 90) < 60) n += 5;
        while (n-- > 0) pset(l, x, y + n, n > 7 ? 26 : 27);
      }
    }
    for (i = 0; i < 4; i++) {                                                 // chains from the vault, hooks and all
      x = [38, 58, 126, 142][i];
      for (y = -LUP; y < [-134, -121, -127, -139][i]; y++) {
        n = mod(y, 6);
        if (n === 0 || n === 3) pset(l, x, y, 5); else if (n < 3) { pset(l, x - 1, y, 4); pset(l, x + 1, y, 4); } else pset(l, x, y, 4);
      }
      rect(l, x - 2, y, 5, 1, 5); pset(l, x + 2, y + 1, 5); rect(l, x - 1, y + 4, 3, 1, 5); pset(l, x + 2, y + 3, 5); pset(l, x + 2, y + 2, 5); pset(l, x - 2, y + 3, 4);
    }
    for (i = 0; i < 16; i++) {                                                // seepage under the shelf
      x = -20 + i * 14 + h32(i, 5, 153) % 9; n = 4 + h32(i, 6, 153) % 16;
      for (y = 0; y < n; y++) if (pget(l, x, y - 98) && pget(l, x, y - 98) < 4) pset(l, x, y - 98, y < n - 2 ? 26 : 2);
    }
    for (i = 0; i < 2; i++) {                                                 // two cold lamps on the piers
      x = i ? 169 : 10;
      for (y = -52; y < -14; y++) for (j = x - 18; j < x + 19; j++) {
        n = Math.sqrt((j - x) * (j - x) + (y + 32) * (y + 32));
        if (n > 17 || !pget(l, j, y)) continue;
        if (n < 7 || dth(j, y, n < 12 ? 2 : 1)) pset(l, j, y, pget(l, j, y) > 3 ? 27 : 26);
      }
      rect(l, x - 3, -28, 7, 2, 5); rect(l, x - 2, -26, 5, 1, 4); rect(l, x - 1, -31, 3, 3, 9); rect(l, x + 1, -31, 1, 3, 7);
    }
    for (x = -MN; x < W + MN; x++) for (y = -7; y < 0; y++) {                 // the tide has been higher
      n = pget(l, x, y);
      if (n && n < 6 && (y > -4 || dth(x, y, 2))) pset(l, x, y, n > 3 ? 26 : 2);
    }
    return l;
  }

  // Reflection: the layer upside down, one tone deeper, each row pushed sideways by a ripple that loops in NW frames.
  var DEEP = { 2: 1, 3: 2, 4: 2, 5: 3, 26: 26, 27: 26, 28: 27, 9: 28, 10: 9, 7: 3 };
  function reflect(src, k) {
    var o = Pix.make(src.w, LDN), x, y, s, c, amp, ph = k / NW * Math.PI * 2;
    for (y = 0; y < LDN; y++) {
      amp = 0.5 + y * 0.03;
      s = Math.round(amp * Math.sin(y * 1.15 - ph) + amp * 0.5 * Math.sin(y * 0.47 + ph));
      for (x = 0; x < o.w; x++) {
        c = Pix.get(src, Math.max(0, Math.min(o.w - 1, x + s)), src.up - 1 - y);
        if (!c) continue;
        c = DEEP[c] || c;
        if (c === 26 && (y > 46 ? dth(x, y, 3) : y > 26 ? dth(x, y, 2) : y > 12 && dth(x, y, 1))) c = 1;     // the black comes up with depth
        o.d[y * o.w + x] = c;
      }
    }
    return o;
  }

  // What lives in it: an arm, and the wave a tide leaves in.
  var HAND = [
    '...1.1..1...',
    '..1s1s11s1..',
    '..1s1s11s1..',
    '..1s1s1s11.1',
    '.11sqss1111s',
    '.1ssqss11s1s',
    '..1sssss1ss1',
    '..1rssssss1.',
    '...1rsssr1..',
    '....1rsr1...',
    '....1rsr1...',
    '....1rsq1...',
    '....1rrq1...',
    '...1rrsq1...',
    '...1rrq1....',
    '...1rsq1....',
    '...1rrq1....',
    '..1rrsq1....',
    '..1rrqq1....',
    '..1rrqq1....',
    '.1rrsqq1....',
    '.1rrqqq1....'
  ];
  var SURF = { 26: 4, 27: 5, 28: 8, 9: 31 };
  function waveImg(h) {                                                       // a breaker running to the right: a long back, a lip curling over
    var w = Math.round(h * 1.9), im = Pix.make(w, h), n = Math.round(w * 0.66), r = h * 0.3, x, y, u, d, a, e;
    for (x = 0; x < w; x++) for (y = 0; y < h; y++) {
      u = h - 1 - y; e = 0;
      if (x < n) { a = h * Math.pow(x / n, 1.9); if (u < a) e = u > a - 1.5 ? 10 : u > a - 4 ? 28 : mod(Math.round(a - u), 7) < 2 && dth(x, y, 3) ? 27 : 26; }
      else { a = r * 1.15 * Math.pow(1 - (x - n) / (w - n), 2.4) * 1.4; if (u < a) e = u > a - 1.5 ? 28 : 26; }
      d = Math.sqrt((x - n) * (x - n) + (u - h + r) * (u - h + r)); a = Math.atan2(u - h + r, x - n);
      if (x >= n - 1 && d < r && d > r * (0.15 + 0.6 * (1.57 - a) / 2.2) && a > -0.75) e = d > r - 1.5 ? 10 : d > r - 3.5 ? 28 : 27;
      if (e && u > h * 0.7 && h32(x, y, 171) % 9 === 0) e = 23;
      if (e) im.d[y * w + x] = e;
    }
    return im;
  }
  // Rows the water stands above the floor line: ankle, knee, waist.
  function level(w) { return !(w > 0) ? 0 : w < 1 ? w * 5 : w < 2 ? 5 + (w - 1) * 7 : 12 + (Math.min(3, w) - 2) * 7; }

  var lk = null;
  function leakSet() {
    var i, k, im, x, y, d, m;
    if (lk) return lk;
    lk = { src: [lBack(0), lNear(), lBack(1)], set: [], ring: [], haze: null, over: [[], []], line: [[], []], body: [], wave: [], hand: [] };
    for (m = 0; m < 2; m++) {
      lk.set.push({
        back: bake(m ? Pix.remapped(lk.src[0], TURN) : lk.src[0]), near: bake(m ? Pix.remapped(lk.src[1], TURN) : lk.src[1]), rb: [], rn: []
      });
      for (k = 0; k < 4; k++) {                                               // ripples laid over the fighters' own reflections
        im = Pix.make(W, LDN);
        for (y = 1; y < LDN; y++) {
          if (h32(y, 0, 161) % 3) continue;
          for (x = 0; x < W; x++) {
            d = Math.sin(x * 0.11 + y * 2.4 + k * 1.571) + Math.sin(x * 0.043 - y * 1.3 + k * 1.571);
            if (d > 0.9) im.d[y * W + x] = d > 1.72 ? (Math.abs(x - 90) < (m ? 16 : 14 + y * 0.5) ? (m ? 31 : 28) : (m ? 6 : 27)) : d > 1.35 ? (m ? 4 : 26) : 1;
          }
        }
        lk.over[m].push(bake(im));
        im = Pix.make(W, 3);                                                  // the risen water's edge
        for (x = 0; x < W; x++) {
          y = 1 + Math.round(0.8 * Math.sin(x * 0.14 + k * 1.571) * Math.sin(x * 0.05));
          im.d[y * W + x] = mod(x * 7 + k * 45, 180) < 30 ? 10 : m ? 8 : 28;
          if (y < 2) im.d[(y + 1) * W + x] = m ? 6 : 27;
        }
        lk.line[m].push(bake(im));
      }
      im = Pix.make(W, 22);                                                   // the risen water, in front of whoever stands in it
      for (y = 0; y < 22; y++) for (x = 0; x < W; x++) {
        d = Math.sin(x * 0.09 + y * 1.9) + Math.sin(x * 0.037 - y * 0.8);
        im.d[y * W + x] = y < 3 && !dth(x, y, 3) ? 0 : d > 1.62 ? (m ? 6 : 28) : d > 1.2 ? (m ? 5 : 27) : y > 9 && dth(x, y, y > 15 ? 2 : 1) ? 1 : m ? 4 : 26;
      }
      lk.body.push(bake(im));
      for (k = 0; k < 3; k++) for (i = 0; i < 2; i++) { im = waveImg([17, 29, 44][k]); if (m) im = Pix.remapped(im, SURF); lk.wave.push(bake(i ? Pix.flipX(im) : im)); }
      im = Pix.parse(HAND); lk.hand.push(bake(m ? Pix.remapped(im, SURF) : im));
      for (k = 0; k < 6; k++) {                                               // rings where a drop lands
        i = 3 + k * 4; im = Pix.make(2 * i + 3, 2 * Math.ceil(i / 4) + 3);
        for (x = 0; x < im.w; x++) for (y = 0; y < im.h; y++) {
          d = Math.sqrt((x - i - 1) * (x - i - 1) + 16 * (y - (im.h >> 1)) * (y - (im.h >> 1)));
          if (Math.abs(d - i) < (y === im.h >> 1 ? 1 : 2) && (k < 3 || (k < 5 ? dth(x >> 1, y, 3) : dth(x >> 1, y, 2)))) im.d[y * im.w + x] = k < 2 ? (m ? 31 : 9) : k < 4 ? (m ? 8 : 28) : (m ? 6 : 27);
        }
        lk.ring.push(bake(im));
      }
    }
    return lk;
  }
  function mirrorFrame(s, m, near, k) {
    var a = near ? s.set[m].rn : s.set[m].rb, im;
    if (!a[k]) {
      im = reflect(s.src[near ? 1 : 2], k);
      a[k] = bake(m ? Pix.remapped(im, { 26: 4, 27: 5, 28: 31, 9: 1, 3: 3, 2: 2 }) : im);
    }
    return a[k];
  }
  // drips: [screen x at cam 0, row of water it lands on, period, phase, parallax]
  var DRIPS = [[33, 9, 3.1, 0.2, 0.7], [150, 16, 4.3, 1.9, 0.8], [92, 30, 5.2, 3.1, 1], [66, 40, 6.1, 0.9, 1], [124, 5, 3.7, 2.6, 0.6]];

  function leakBg(g, t, cam, o) {
    var s = leakSet(), turn = cl(o.turn), m, i, k, x, y, reach, a0, a1, a, lit;
    begin(cam, o);
    var sb = shift(FBACK) - MB, sn = shift(FNEAR) - MN;
    dot(g, 0, C0, W, C1 - C0, 1);
    k = cl(o.end) > 0.3 ? 0 : Math.floor(t * 5.5) % NW;                       // at the end the water goes still
    reach = Math.round(turn * 210);                                           // the turn spreads out from the water line
    for (m = 0; m < 2; m++) {
      if (m ? turn <= 0 : turn >= 1) continue;
      a0 = m ? FY - reach : C0; a1 = m ? FY + reach : C1;
      put(g, s.set[m].back, sb, FY - LUP, a0, a1); put(g, s.set[m].near, sn, FY - LUP, a0, a1);
      put(g, mirrorFrame(s, m, 0, k), sb, FY, a0, a1); put(g, mirrorFrame(s, m, 1, k), sn, FY, a0, a1);
    }
    lit = turn > 0.5;
    // light off the water, crawling along the underside of the arch
    for (i = 0; i < 22; i++) {
      a = 0.12 + i * 0.137;
      if (Math.sin(t * 1.7 + i * 2.3) + Math.sin(t * 1.1 - i * 1.1) < 0.35) continue;
      dot(g, 90 - Math.cos(a) * (RN + 3 + (i & 1)) + shift(FNEAR), FY - Math.sin(a) * (RN + 3 + (i & 1)), 3, 1, lit ? 7 : 28);
    }
    for (i = 0; i < 2; i++) {                                                 // lamp flames, and their long reflections
      x = (i ? 169 : 10) + shift(FNEAR); y = Math.floor(t * 8 + i * 3) % 3;
      dot(g, x - 1, FY - 35, 3, 4, lit ? 31 : 28); dot(g, x, FY - 37 - (y ? 1 : 0), 1, 3, lit ? 31 : 28); dot(g, x, FY - 34, 1, 3, 23);
      for (k = 0; k < 6; k++) dot(g, x - 1 + Math.round(Math.sin(t * 2.4 + k * 1.9) * (0.6 + k * 0.3)), FY + 22 + k * 3, 3 - (k & 1), 1, lit ? 31 : k & 1 ? 27 : 28);
    }
    if (cl(o.flash) > 0.35) dot(g, 0, FY, W, 1, 23);
    else dot(g, 0, FY, W, 1, lit ? 5 : 26);
  }

  var LO = { flip: false, mask: undefined, alpha: 1 };
  // o.sunk: up to two fighters whose lower world is open water (they are going under, or have lost their reflection).
  // o.lone: a reflection with nobody above it. o.waves: { at, x, d, n }. o.who: both fighters. o.hand 0..1 at o.handX.
  function leakFg(g, t, cam, o) {
    var s = leakSet(), turn = cl(o.turn), m = turn > 0.5 ? 1 : 0, i, k, d, q, x, y, r, lv, up, a, cv;
    begin(cam, o);
    up = m && o.flipped === false;                                           // see DRIPS below
    k = cl(o.end) > 0.3 ? 0 : Math.floor(t * 5.5) % NW;
    if (o.sunk) for (i = 0; i < 2; i++) if ((a = o.sunk[i])) {
      g.save(); g.beginPath(); g.rect(Math.round(a.x - CX) - 34, FY + 1, 68, C1); g.clip();
      dot(g, 0, FY + 1, W, C1, 1); put(g, mirrorFrame(s, m, 0, k), shift(FBACK) - MB, FY); put(g, mirrorFrame(s, m, 1, k), shift(FNEAR) - MN, FY);
      g.restore();
    }
    if ((a = o.lone) && (d = R.Art.anim(a.who, a.clip))) {
      g.save(); g.beginPath(); g.rect(0, FY + 1, W, C1); g.clip(); g.translate(0, FY + 1); g.scale(1, m ? -1 : -0.62);
      q = Math.max(0, (t - a.at) * 1000); if (d.loop) q %= d.total;
      LO.flip = a.flip; LO.mask = a.mask || undefined; LO.alpha = a.a;
      R.Art.fighter(g, a.who, a.clip, R.Art.frameAt(d, q), a.x - CX + Math.sin(t * 3) * 0.7, 0, LO); g.restore();
    }
    put(g, s.over[m][Math.floor(t * 3) & 3], 0, FY);
    lv = Math.round(level(o.water));
    // the wave a spent tide leaves in
    if (o.waves) for (i = 0; i < 2; i++) if ((a = o.waves[i]) && (q = (t - a.at) / 0.75) >= 0 && q < 1) {
      cv = s.wave[m * 6 + (a.n - 1) * 2 + (a.d > 0 ? 0 : 1)]; r = q < 0.18 ? 0.45 + q / 0.18 * 0.55 : 1 - (q - 0.18) / 0.82 * (q - 0.18) / 0.82;
      x = a.x - CX + a.d * (150 * q * (1.5 - 0.5 * q)); y = Math.round(cv.height * r);
      put(g, cv, Math.round(x) - (a.d > 0 ? Math.round(cv.width * 0.66) : Math.round(cv.width * 0.34)), FY + 1 - y, C0, FY + 1);
      for (k = 0; k < 10 + a.n * 5; k++) {                                    // spray, thrown off the lip
        r = q * 0.75 - (k % 5) * 0.03; if (r <= 0) continue;
        y = -(40 + a.n * 34 + (h32(k, 1, 173) % 70)) * r + 300 * r * r - cv.height * 0.6; if (y > 0) continue;
        dot(g, a.x - CX + a.d * (((h32(k, 2, 173) % 190) - 40) * r + (k % 7) * 3), FY + y, k % 3 ? 1 : 2, k % 4 ? 2 : 3, k % 3 ? (m ? 8 : 28) : 10);
      }
    }
    if (lv > 0) {
      put(g, s.body[m], 0, FY - lv, FY - lv, FY + 1);
      put(g, s.line[m][Math.floor(t * 3.2) & 3], 0, FY - lv - 1);
    }
    // where a body breaks the surface, and what it drags behind it
    if (o.who) for (i = 0; i < 2; i++) {
      a = o.who[i]; if (a.hidden || a.y < -lv || a.y > 44) continue;
      x = a.x - CX; r = Math.min(150, Math.abs(a.vx)); d = a.vx < 0 ? 1 : -1; y = FY - lv;
      q = Math.floor(t * 5 + i) & 1; dot(g, x - 11 - q, y, 5, 1, 10); dot(g, x + 6 + q, y, 6, 1, 10); dot(g, x - 6, y + 1, 12, 1, m ? 8 : 28);
      if (r > 30) for (k = 0; k < 4; k++) dot(g, d > 0 ? x + 10 + k * 7 : x - 10 - k * 7 - r * 0.12, y - (k & 1) + (k > 2 ? 1 : 0), 3 + r * 0.1, 1, k < 2 ? 10 : m ? 8 : 28);
      if (r > 90) { dot(g, x - d * 13, y - 4, 2, 4, 10); dot(g, x - d * 16, y - 7 - q * 2, 1, 3, 28); dot(g, x - d * 10, y - 6 + q, 1, 2, 23); }
    }
    r = cl(o.hand); if (r > 0) { cv = s.hand[m]; y = FY - lv - Math.round(cv.height * r); put(g, cv, Math.round(o.handX - CX) - 6 + (Math.floor(t * 9) & 1), y, C0, FY - lv + 1); dot(g, o.handX - CX - 9, FY - lv, 18, 1, 10); }
    // Drops run from the vault to the water; the scene's flip makes them rise on screen once the world has turned.
    // If a scene does not flip the arena it passes o.flipped = false and they rise here instead.
    for (i = 0; i < DRIPS.length; i++) {
      d = DRIPS[i]; q = mod(t + d[3], d[2]); x = d[0] + shift(d[4]); y = FY + d[1];
      if (q < 0.55) { r = q / 0.55; if (up) r = 1 - r; dot(g, x, C0 + r * r * (y - C0), 1, 2 + Math.round(r * 3), m ? 31 : 9); }
      else if (q < 1.75) { r = Math.floor((q - 0.55) * 5); put(g, s.ring[m * 6 + r], x - 4 - r * 4, y - (Math.ceil((3 + r * 4) / 4) + 1)); }
    }
  }

  // ============================================================================================
  R.Art = R.Art || {};
  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.vespers = { bg: vespersBg, fg: vespersFg };
  R.Art.ROOMS.leak = { bg: leakBg, fg: leakFg, level: level };
})(globalThis.RIVAL = globalThis.RIVAL || {});
