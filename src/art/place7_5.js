// SHOW ME MY RIVAL - place 5 of the seventh fight, THE TOLL (ART7.md, "Someone lives in it"): the fighters stand inside the bell.
// Its wall is worked out as a real bell seen from the boards; the clapper is a house, painted upright and hung upside down.
// Everything about the house keeps to its own up and down: its smoke, its washing, its table. What changes, changes on a toll.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, min = M.min, max = M.max, Z, A = null;
  var EDGE = 14, DEPTH = 44, REAR = -8;                  // the boards: front edge, eye height, back edge (units from the floor line)
  var PW = 0.22, PH = 0.27, PIV = -188, GND = 60, SWING = 0.25;   // parallax of wall and house; where the stem hangs from; its garden, below that; the widest angle

  // ---------------------------------------------------------------- colour: the ramps of R7, stepped finer, and a few mixed
  var RGB = [[0, 0, 0]], C = {};
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sm(a, b, v) { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }
  function gau(v, w) { v /= w; return M.exp(-v * v); }
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function c7(q) { return R.Pal.rgb[R.Pal.R7[q.slice(0, -1)][+q.slice(-1)]]; }
  // stops 'night1', or 'night1+ember2*0.3' for a mix; n tones
  function ramp(name, stops, n) {
    var s = stops.split(' ').map(function (q) { var m = /^(\w+)\+(\w+)\*([\d.]+)$/.exec(q); return m ? mixc(c7(m[1]), c7(m[2]), +m[3]) : c7(q); }), i, f, j, o = C[name] = [];
    for (i = 0; i < n; i++) { f = i / (n - 1) * (s.length - 1); j = min(s.length - 2, M.floor(f)); o.push(RGB.length); RGB.push(mixc(s[j], s[j + 1], f - j)); }
    return o;
  }
  function colours() {
    RGB.length = 1; PX = 0;
    ramp('ox', 'night0+ember0*0.35 ember0+night0*0.35 ember0+bronze1*0.3 bronze1+ember1*0.34 bronze2+ember1*0.42 bronze3+ember1*0.32 bronze4+ember2*0.2', 36);
    ramp('oxR', 'ember0+night0*0.3 ember0+bronze1*0.2 ember1+bronze1*0.5 ember1+bronze2*0.4 ember2+bronze2*0.4 ember3+bronze3*0.3', 20);
    ramp('pat', 'night0+patina0*0.4 patina0+bronze0*0.4 patina0+bronze1*0.3 patina1+bronze1*0.4 patina2+bronze2*0.4', 13);
    ramp('wood', 'wood0 wood1 wood2 wood3 wood4', 15);
    ramp('woodW', 'ember0 wood1+ember0*0.5 wood2+ember1*0.5 wood3+ember2*0.6 ember3+wood4*0.3 ember4', 15);
    ramp('iron', 'stone0 stone1 stone2+bronze1*0.3 bronze2+stone3*0.5 bronze3+stone4*0.4', 13);
    ramp('ironW', 'stone0+ember0*0.5 ember0+stone2*0.35 ember1+stone3*0.4 ember2+stone4*0.3 ember3', 11);
    ramp('fire', 'ember0 ember0+ember1*0.6 ember1 ember2 ember3 ember4', 13);
    // the house: lime wash, slate, green paint, lamplight
    ramp('lime', 'stone1+wood1*0.6 wood2+stone3*0.35 wood3+bone1*0.4 wood4+bone2*0.4 wood5+bone3*0.5 bone4', 18);
    ramp('slate', 'night0+stone1*0.4 stone2+patina0*0.5 stone3+patina1*0.5 stone4+patina2*0.45 stone5+patina3*0.5', 14);
    ramp('green', 'patina0+night0*0.3 patina0 patina1 patina2 patina3', 10);
    ramp('brick', 'ember0+wood1*0.5 wood2+ember1*0.35 wood3+ember1*0.35 wood4+ember2*0.25', 10);
    ramp('turf', 'patina0+wood0*0.5 patina0+wood2*0.4 patina1+wood3*0.45 patina2+wood4*0.45 patina3+wood5*0.4', 12);
    ramp('soil', 'wood0 wood1 wood2+bronze1*0.4 wood3+bronze2*0.4', 10);
    ramp('lamp', 'gold1 gold2 gold3 gold4+gold3*0.4 gold4 gold5', 14);
    ramp('glass', 'night0 night1 night2+stone2*0.4 night3+stone3*0.4', 8);
    ramp('linen', 'stone4+wood4*0.4 bone2+wood4*0.3 bone3 bone4 bone5', 10);
    if (RGB.length > 256) throw new Error('place 5: too many colours');
  }
  function T(r, v, x, y, rough) { return Z.tone(r, v, x, y, rough || 0); }

  // ---------------------------------------------------------------- noise from a table: fast, and it repeats every 64 cells
  var N = new Float32Array(4096);
  function n2(x, y, s) {
    var i = M.floor(x), j = M.floor(y), u = x - i, v = y - j, a, b, i1; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); i += s * 7; j += s * 13; i1 = (i + 1) & 63; i &= 63;
    a = N[(j & 63) << 6 | i] * (1 - u) + N[(j & 63) << 6 | i1] * u; b = N[((j + 1) & 63) << 6 | i] * (1 - u) + N[((j + 1) & 63) << 6 | i1] * u; return a + (b - a) * v;
  }
  function f3(x, y, s) { return n2(x, y, s) * 0.55 + n2(x * 2.1 + 5.2, y * 2.1 + 3.1, s + 1) * 0.3 + n2(x * 4.3, y * 4.3, s + 2) * 0.15; }

  // ---------------------------------------------------------------- bake (own version: local colours, faster blur)
  function bake(l, r) {
    var cv = document.createElement('canvas'), w = l.w, h = l.h, n = w * h, g, id, d, k, c, s = l.img.d, p, a, b, i, j, ch, q, acc, L, st, S0, t, m;
    cv.width = w; cv.height = h; g = cv.getContext('2d'); id = g.createImageData(w, h); d = id.data; PX += n;
    if (!r) for (k = 0, j = 0; k < n; k++, j += 4) { c = s[k]; if (c) { p = RGB[c]; d[j] = p[0]; d[j + 1] = p[1]; d[j + 2] = p[2]; d[j + 3] = 255; } }
    else if (r === 1) {                                   // a little soft: whole numbers, one pass
      a = new Uint8Array(n * 4); for (k = 0, j = 0; k < n; k++, j += 4) { c = s[k]; if (c) { p = RGB[c]; a[j] = p[0]; a[j + 1] = p[1]; a[j + 2] = p[2]; a[j + 3] = 255; } }
      for (i = 0, k = 0; i < h; i++) for (j = 0; j < w; j++, k += 4) {
        p = j ? -4 : 0; q = j < w - 1 ? 4 : 0; m = i ? -w * 4 : 0; t = i < h - 1 ? w * 4 : 0; c = k + 3;
        acc = a[c + m + p] + a[c + m + q] + a[c + t + p] + a[c + t + q] + 2 * (a[c + m] + a[c + t] + a[c + p] + a[c + q]) + 4 * a[c]; if (!acc) continue;
        d[c] = acc >> 4; acc = 255 / acc;
        for (c = k; c < k + 3; c++) d[c] = (a[c + m + p] + a[c + m + q] + a[c + t + p] + a[c + t + q] + 2 * (a[c + m] + a[c + t] + a[c + p] + a[c + q]) + 4 * a[c]) * acc;
      }
    } else for (ch = 0; ch < 4; ch++) {
      a = new Float32Array(n); b = new Float32Array(n);
      for (k = 0; k < n; k++) { c = s[k]; a[k] = c ? ch < 3 ? RGB[c][ch] : 255 : 0; }
      for (q = 0; q < 2; q++) {
        L = q & 1 ? h : w; st = q & 1 ? w : 1; m = 1 / (2 * r + 1);
        for (i = 0; i < (q & 1 ? w : h); i++) {
          S0 = q & 1 ? i : i * w; acc = a[S0] * r; for (j = 0; j <= r; j++) acc += a[S0 + st * min(L - 1, j)];
          for (j = 0; j < L; j++) { b[S0 + st * j] = acc * m; acc += a[S0 + st * (j + r + 1 < L ? j + r + 1 : L - 1)] - a[S0 + st * (j > r ? j - r : 0)]; }
        }
        t = a; a = b; b = t;
      }
      if (ch < 3) for (k = 0; k < n; k++) d[k * 4 + ch] = a[k]; else for (k = 0; k < n; k++) { c = a[k]; if (c > 0.8) { t = 255 / c; d[k * 4] = l3[k * 3] * t; d[k * 4 + 1] = l3[k * 3 + 1] * t; d[k * 4 + 2] = l3[k * 3 + 2] * t; } d[k * 4 + 3] = c; }
      if (ch === 0) l3 = new Float32Array(n * 3); if (ch < 3) for (k = 0; k < n; k++) l3[k * 3 + ch] = a[k];
    }
    g.putImageData(id, 0, 0); l.cv = cv; l.img = null; l3 = null; return l;
  }
  var PX = 0, l3 = null;
  // a sprite: a layer around its own middle, in fine pixels
  function spr(x0, y0, x1, y1) { return { ox: x0, oy: y0, w: x1 - x0, h: y1 - y0, img: R.Pix.make(x1 - x0, y1 - y0), cv: null }; }
  function turn(g, s, x, y, a, soft) { g.save(); g.translate(x, y); g.rotate(a); if (soft) g.imageSmoothingEnabled = true; g.drawImage(s.cv, s.ox / 2, s.oy / 2, s.w / 2, s.h / 2); g.restore(); }
  function at(g, s, x, y) { g.drawImage(s.cv, Z.half(x + s.ox / 2), Z.half(y + s.oy / 2), s.w / 2, s.h / 2); }
  // twice as large in hard pixels, so that a turned drawing keeps its edges
  function crisp(s) { var c = document.createElement('canvas'), g; c.width = s.w * 2; c.height = s.h * 2; g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(s.cv, 0, 0, s.w * 2, s.h * 2); s.cv = c; return s; }

  // ================================================================ the bell from within: a ray to the inside of a turned shape
  // R0 = radius at a height above the eye, which stands 44 units over the boards, CAM units in front of the axis
  var CAM = 120, LIPH = -56, PROF = [[-80, 156], [-56, 150], [-46, 136], [-28, 121], [0, 110], [40, 99], [80, 88], [104, 76], [120, 60], [131, 40], [138, 20], [142, 1]], PR = null;
  var RINGS = [[-50, 1.8, 1.5], [-45.5, 1, 0.9], [-36, 0.9, 0.7], [50, 0.9, 0.8], [53.6, 1.5, 1.2], [84, 1.5, 1.2], [87.4, 0.8, 0.8], [106, 0.8, 0.8], [109, 1.3, 1.2], [122, 1.1, 1], [128, 0.9, 1], [133, 0.8, 0.8], [137, 0.7, 0.8]];
  var ROWS = [[57, 24.5, 32], [89.8, 14.4, 32], [111.4, 9, 32]];
  function prof() { var i, k = 0, h, a, b, t; PR = new Float32Array(240); for (i = 0; i < 240; i++) { h = i - 90; while (k < PROF.length - 2 && PROF[k + 1][0] < h) k++; a = PROF[k]; b = PROF[k + 1]; t = cl((h - a[0]) / (b[0] - a[0])); PR[i] = a[1] + (b[1] - a[1]) * t; } }
  // the same small house, over and over: u -1..1 across, v 0..1 up -> how far it stands out
  function cast(u, v) {
    var a = abs(u);
    if (v < 0.03) return 0.35;
    if (v < 0.52) { if (a > 0.56) return 0; if (u > 0.12 && u < 0.40 && v < 0.36) return 0.25; if (u > -0.40 && u < -0.06 && v > 0.16 && v < 0.38) return 0.2; return 1; }
    if (a < 0.70 * (1 - (v - 0.52) / 0.44)) return 1.35;
    if (u > 0.30 && u < 0.50 && v < 0.94) return 1;
    return 0;
  }
  function* wall() {
    var l = Z.lay(PW, -182, 0), q = Z.lay(PW, -182, 0), y0, j, k, b = [Z.lay(PW, -182, 0), Z.lay(PW, -182, 0)]; prof();
    for (j = 0, y0 = l.oy; y0 < 0; j++) { k = j < 5 ? 10 : 28; Z.each(l, px, undefined, y0, undefined, min(0, y0 + k)); y0 += k; yield; }
    A.wall = bake(l, 0); yield; A.ring = bake(q, 0); yield; A.lit = [bake(b[0], 0)]; yield; A.lit.push(bake(b[1], 0));
    function px(X, Y) {
      var x = (X + 0.5) / 2 - 90, y = -((Y + 0.5) / 2 + 44), a = x * x / (CAM * CAM) + 1, s = CAM + 80, k, r = 90, h, d, th, v, i, u, w, e, c, f, t, lit = 0, n, z, mid, on = 0;
      for (k = 0; k < 9; k++) { h = y * s / CAM; w = h < -88 ? 0 : h > 140 ? 1 : 0; d = max(-88, min(148, h)) + 90; i = d | 0; d = PR[i] + (PR[i + 1] - PR[i]) * (d - i); r = k ? (r + d) / 2 : d; d = CAM * CAM - a * (CAM * CAM - r * r); if (d < 0) d = 0; s = (CAM + M.sqrt(d)) / a; }
      h = y * s / CAM;
      if (h < LIPH) { d = (LIPH - h) / 26; return T(C.fire, d < 0.09 ? 0.80 : 0.52 * M.pow(max(0, 1 - d), 1.6) + 0.02, X, Y); }
      if (h > 141) return C.ox[0];
      th = M.atan2(x * s / CAM, s - CAM); z = s / 270; mid = abs(th);
      // the turned bronze: calm behind the fighters, a slow sheen at either shoulder, the crown going out
      v = 0.225 + 0.21 * gau(mid - 0.95, 0.36) * sm(-20, 70, h) + 0.05 * gau(mid - 0.95, 0.4) + 0.06 * gau(mid - 0.30, 0.16) + 0.12 * gau(h - 78, 30) - 0.20 * sm(96, 136, h) - 0.04 * gau(h - 5, 45);
      v += 0.035 * (n2(th * 9 + 20, h * 0.035 + 4, 5) - 0.5) + 0.030 * (n2(th * 30 + 40, h * 0.02 + 4, 9) - 0.5);      // drawn by the lathe and by age, never grain
      v += 0.010 * sin(h * 1.15);
      for (k = 0; k < RINGS.length; k++) { e = RINGS[k]; d = (h - e[0]) / e[1]; if (d > -2.2 && d < 1.7) { u = d < -1 ? 0 : d < 0.1 ? 1 : d < 1 ? 0.35 : 0; if (u === 1) { v += 0.15 * e[2]; lit = max(lit, e[2]); } else if (u) v += 0.03; else v -= 0.055 * e[2]; } }
      for (k = 0; k < 3; k++) { e = ROWS[k]; d = (h - e[0]) / e[1]; if (d < 0 || d > 1) continue; u = (th / 6.28318 * e[2] + 50.5); i = M.floor(u); u = (u - i - 0.5) * 2; if (u > -0.42 && u < 0 && d > 0.14 && d < 0.40) { i = N[(i * 71 + k * 307 + 13) & 4095]; c = C.lamp[k ? 7 : 9]; if (i > 0.72) Z.set(b[0], X, Y, c); if (i > 0.3) Z.set(b[1], X, Y, c); } w = cast(u, d); on = max(on, M.abs(u) < 0.62 ? 1 : 0);
        t = 0.62 / (e[1] * CAM / s); f = 0.75 / (PR[(h + 90) | 0] * 6.283 / e[2] / 2 * CAM / s);
        n = cast(u, d - t) - w; v += 0.065 * w - 0.045; if (w > 0.9) lit = max(lit, 0.24 * w - 0.05); if (n < -0.15) { v += 0.12 * min(1, -n); lit = max(lit, 0.8); } n = cast(u, d + t) - w; if (n < -0.15) v -= 0.05; n = cast(u - f * (th < 0 ? -1 : 1), d) - w; if (n < -0.15) { v += 0.05; lit = max(lit, 0.45); } }
      // age: long green tears under the ledges, up where nobody polishes
      d = 9; for (k = 3; k < 11; k += 2) { t = RINGS[k][0] - 1.2 - h; if (t > 0) d = min(d, t / (0.4 + 34 * M.pow(n2(th * 34 + 60, k * 5, 13), 4) * sm(0.42, 0.75, n2(th * 6 + 9, k * 3, 19)))); }
      if (d < 1 && lit < 0.2 && !on) return T(C.pat, v * 1.0 + 0.10 * (1 - d) - 0.04, X, Y);
      // the furnace comes in under the lip
      d = sm(-14, -56, h); f = v + 0.22 * d * d * d;
      if (lit > 0) Z.set(q, X, Y, T(C.lamp, 0.10 + 0.42 * lit * (1 - 0.5 * sm(100, 138, h)) - 0.1 * sm(0, -50, h), X, Y));
      return d > 0.12 ? T(C.oxR, f - 0.02, X, Y) : T(C.ox, v, X, Y);
    }
  }
  // ================================================================ the clapper: a house, in its own upright units (x across, y up from its ground)
  var HX = -24, G = 32, D = 30, WH = 20, RH = 16, SL = 0.2, DOOR = [20, 28.5, 15];
  // what is behind the panes, in fine pixels from the sill: one dark shape against lamplight, to be read at arm's length
  function table(i, j, n) {                               // laid for two, a thing at each toll
    var w = C.wood, d = min(i, 25 - i), k = i > 12;
    if (j > 19) return T(C.linen, 0.45, i, j);
    if (i > 5 && i < 20) {                                                                                                               // the cloth goes down to the floor
      if (j < 9) return T(C.linen, j === 8 ? 0.95 : 0.50 + (i % 4 === 1 ? -0.12 : 0.02 * j), i, j);
      if (n > 2 && j === 9 && (i > 6 && i < 11 || i > 14 && i < 19)) return w[3]; if (n > 2 && j > 8 && (i === 12 || i === 13) && j < 15) return w[1];
    }
    if ((k ? n > 1 : true) && (d < 3 && d > 0 && j < 16 || d < 6 && d > 0 && (j === 6 || j === 5) || d === 5 && j < 5)) return j === 13 && d === 2 ? C.lamp[7] : w[1];        // his chair. Then another
    return T(C.lamp, 0.98 - 0.026 * M.hypot(i - 13, (j - 17) * 1.2), i, j);
  }
  function coats(i, j, n) {                               // the hall: a row of hooks. One has been left free, until it is not
    var w = C.wood, d;
    if (j === 17) return w[5]; if (n > 2) { d = abs(i - 17); if (j > 0 && j < 19 && d < min(3.4, (19 - j) * 0.9) + max(0, 13 - j) * 0.42) return j > 12 && j < 16 && d < 1.8 ? w[0] : (i * 3 + (j >> 2)) % 7 < 2 && j < 11 ? w[4] : w[3]; }      // a hood, a long cloak
    if (n > 3 && (abs(i - 28 - (j - 2) * 0.12) < 1 && j < 16 || j === 12 && i > 26 && i < 33)) return C.iron[2];                          // and a sword stood against the wall
    if ((j === 16 || j === 15) && (i === 5 || i === 17 || i === 30)) return w[2]; if (j < 1) return w[7];
    return T(C.lamp, 0.86 - 0.012 * abs(i - 16) - 0.012 * abs(j - 10), i, j);
  }
  function attic(i, j) { return j > 6 && (i < 2 || i > 7) ? C.linen[4] : T(C.lamp, 0.84, i, j); }
  function pane(i, j, w, h) { return T(C.glass, 0.34 + 0.32 * (((i - j + 40) % 13) < 3 ? 1 : 0) + 0.02 * j, i, j); }
  // a window w x h units with its sill at (x0, y0). lit < 0: dark. fn(i, j, n)
  function win(x, y, x0, y0, w, h, lit, fn, sh) {
    var i = M.floor((x - x0) * 2), j = M.floor((y - y0) * 2), W = w * 2, H = h * 2;
    if (i < -2 || i > W + 1 || j < -3 || j > H + 1) return 0;
    if (j < -1) return T(C.lime, j === -2 ? 0.92 : 0.42, i, j);
    if (i < 0 || i >= W || j < 0 || j >= H) return i < -1 || i > W || j > H ? T(C.lime, 0.38, i, j) : T(C.lime, 0.90, i, j);
    if (sh && (i === (W >> 1) - 1)) return T(C.lime, lit < 0 ? 0.6 : 0.95, i, j);
    return lit < 0 ? pane(i, j) : fn(i, j, lit);
  }
  // s: how many tolls have been. 0 one window .. 5 the door stands open
  function house(s) {
    var l = spr(-92, (GND - 14) * 2, 92, (GND + 50) * 2);
    var li = [s, s > 0 ? s : -1, s > 1 ? s : -1], open = s > 4;
    Z.each(l, function (X, Y) { return paint((X + 0.5) / 2, (Y + 0.5) / 2 - GND, X, Y); });
    function paint(gx, y, X, Y) {
      var x = gx - HX, d = x - G, c, v, k, e, t, m = G / 2, u, q, f;
      // chimney, on the ridge towards the back
      if (x > m + 13 && x < m + 20 && y > WH + RH - 1 && y < WH + RH + 13) {
        k = y - WH - RH; t = x < m + 17.6; if (k > 10.4) return x > m + 14 && x < m + 19 && k > 11.2 ? (k > 12.2 && false ? 0 : T(C.brick, t ? 0.62 : 0.4, X, Y)) : k < 11.2 ? T(C.brick, t ? 0.9 : 0.6, X, Y) : 0;
        if (x > m + 13.5 && x < m + 19.5 && k > 3) { u = M.floor(k / 1.5); q = (x + (u & 1) * 1.25) % 2.5; return T(C.brick, (t ? 0.66 : 0.36) - (k % 1.5 < 0.5 || q < 0.5 ? 0.16 : 0) + 0.12 * N[(u * 7 + M.floor((x + (u & 1) * 1.25) / 2.5) * 3) & 4095], X, Y); }
      }
      // the roof: the right slope, seen from above it, with the edge boards of the gable in front
      e = abs(x - m); f = WH + RH - e * RH / m;                                            // the line of the gable at this x
      if (y < f + 1.9 && y > f - 0.3 && e < m + 2) return T(C.lime, y > f + 1.1 ? 0.96 : x < m ? 0.62 : 0.5, X, Y);
      t = d + m + 1;                                                                       // sweep (m, WH+RH) - (G, WH) along (D, D * SL)
      if (x > m) { // y = WH + RH - RH/m * a + SL * b, x = m + a + b
        u = (WH + RH + 1.7 - y + SL * (x - m)) / (RH / m + SL); q = x - m - u;
        if (u > -0.2 && u < m + 1.8 && q > 0 && q < D + 1.4) {
          if (u < 0.7) return T(C.slate, 0.92, X, Y); if (u > m + 1.1) return T(C.slate, 0.16, X, Y);
          k = M.floor(u / 1.9); e = u / 1.9 - k; c = q / 2.6 + (k & 1) * 0.5 + 9; v = 0.50 - 0.008 * u + 0.16 * (N[(k * 17 + M.floor(c) * 5) & 4095] - 0.5); if (e > 0.72) v -= 0.17; else if (e < 0.28) v += 0.07; if (c % 1 < 0.16 && e < 0.75) v -= 0.10; if (q > D) v += 0.1;
          return T(C.slate, v, X, Y);
        }
      }
      // the gable wall
      if (x >= 0 && x < G && y >= 0 && y < f) {
        if ((c = win(x, y, 3.5, 4.5, 13, 11, li[0], table))) return c;
        if ((c = win(x, y, m - 2.5, 23.5, 5, 5, li[2], attic))) return c;
        if (x > DOOR[0] - 1.5 && x < DOOR[1] + 1.5 && y < DOOR[2] + 1.6) {
          u = x - DOOR[0]; if (u < 0 || u > 8.5 || y > DOOR[2]) return T(C.lime, y > DOOR[2] + 1 ? 0.98 : 0.80, X, Y);
          if (y < 0.8) return T(C.lime, 0.7, X, Y);
          if (open) return u > 7.7 ? C.green[3] : T(C.lamp, y < 2 ? 0.8 : 1, X, Y);
          if (s > 3 && u < 1.6) return C.lamp[13]; if (u < 0.5 || u > 8 || y > DOOR[2] - 0.5) return C.green[1];
          if (abs(u - 6.8) < 0.5 && abs(y - 7) < 0.5) return C.lamp[11];
          k = u > 2 && u < 6.5 && (y > 2.2 && y < 6 || y > 7.6 && y < 13); return T(C.green, k ? 0.42 : 0.60, X, Y);
        }
        if (y < 2) { k = (x * 0.5 + (y > 1 ? 0.5 : 0)) % 1; return T(C.soil, k < 0.14 || abs(y - 1) < 0.25 ? 0.5 : 0.8, X, Y); }       // a stone footing
        v = 0.62 - 0.004 * x - 0.12 * sm(3, 0, f - y) - 0.05 * sm(8, 2, y) + 0.05 * (n2(x * 0.4, y * 0.3, 3) - 0.5);
        if (li[0] >= 0) v += 0.06 * gau(M.hypot(x - 10, y - 10), 9);
        return T(C.lime, v, X, Y);
      }
      // the long wall, in its own shade
      if (d >= 0 && d < D) {
        q = y - d * SL;
        if (q >= 0 && q < WH + 1) {
          if ((c = win(d, q, 6.5, 5, 17, 10, li[1], coats))) return c;
          if (q < 2) { k = (d * 0.55 + (q > 1 ? 0.5 : 0)) % 1; return T(C.soil, k < 0.14 || abs(q - 1) < 0.25 ? 0.36 : 0.58, X, Y); }
          return T(C.lime, 0.42 - 0.12 * sm(4, 0, WH - q) + 0.04 * (n2(d * 0.4, q * 0.3, 6) - 0.5) + (d < 0.5 ? 0.12 : 0), X, Y);
        }
      }
      // the garden: a fence along its front edge, with the gate standing at the path
      k = gx + 41; q = DOOR[0] + HX + 4.25;                                                  // q: the middle of the path
      if (gx > -41 && gx < 41 && y > -4.4 && y < 1.6) {
        e = abs(gx - q); u = e < 5 ? (gx - q + 8) % 2 : k % 3.2;                              // the gate, until it stands open
        if (e < 5 && s > 2) { if (e > 3.9 && y < 2.2) return T(C.linen, 0.30, X, Y); }
        else {
          if (e > 5 && e < 6.4 || k < 1.4 || k > 80.6) return T(C.linen, 0.12, X, Y);
          if (u < (e < 5 ? 1 : 1.5) && y < 0.9 - abs(u - 0.75) * 0.9) return T(C.linen, u < 1 ? 0.15 : 0, X, Y); if (abs(y + 0.9) < 0.5 || abs(y + 3) < 0.5) return T(C.linen, 0.03, X, Y);
        }
      }
      // pole and line of the washing
      if (abs(gx + 38) < 0.55 && y > 1 && y < 15) return T(C.wood, 0.75, X, Y); if (gx > -38 && gx < HX && abs(y - 13.6 + 1.3 * sin((gx + 38) / 14 * 3.14)) < 0.3) return T(C.linen, 0.3, X, Y);
      // an apple tree at the far corner
      t = M.hypot((gx - 36.5) / 5.6, (y - 16) / 5.2) + 0.25 * (n2(gx * 0.7 + 9, y * 0.7, 21) - 0.5); if (t < 1) return T(C.turf, 0.45 + 0.3 * n2(gx * 0.9 + 4, y * 0.9, 25) - 0.02 * (gx - 36) + 0.02 * (y - 16), X, Y); if (abs(gx - 36.5) < 0.8 && y > 2 && y < 12) return T(C.wood, 0.45, X, Y);
      // turf, and the piece of ground it all came with
      e = 41 + (y + 4) * 0.10; if (abs(gx) < e && y > -4 && y < 6.5 - abs(gx) * 0.02) {
        t = abs(gx - q + (y - 0) * 0.3); if (t < 2.6 && y < 0.6) return T(C.soil, (M.floor(y * 0.9 + 20) & 1 ? 0.92 : 0.74) + (open ? 0.1 : s > 2 ? 0.06 : -0.3), X, Y);
        return T(C.turf, 0.42 + 0.03 * y + 0.16 * (n2(gx * 0.5 + 9, y * 1.4, 17) - 0.5) + (open ? 0.28 * gau(t, 7) : 0), X, Y);
      }
      if (y <= -4) { q = -4 - (7.5 - 0.0021 * gx * gx) - 2.2 * (n2(gx * 0.35 + 30, 1, 23) - 0.5); if (abs(gx) < 41 && y > q) { t = y + 4; return T(t > -1 - 1.4 * N[(X >> 1) & 4095] ? C.turf : C.soil, t > -1 ? 0.30 : 0.62 + 0.07 * t + 0.3 * (n2(gx * 0.25 + 3, y * 0.5, 28) - 0.5), X, Y); } }
      return 0;
    }
    // where its foundations are held: an iron strap and the stem
    return crisp(bake(l, 0));
  }
  function stem() {
    var l = spr(-16, -8, 16, (GND - 9) * 2);
    Z.each(l, function (X, Y) {
      var u = (X + 0.5) / 2, y = Y / 2, b = y - (GND - 9), w = 2.1 + (b > -3 ? 5.4 : b > -5 ? 3 : 0); if (abs(u) > w) return 0; u /= w;
      return T(C.iron, 0.44 - 0.30 * u + (u < -0.55 ? 0.12 : 0) + (b > -5 && b < -4.4 || b > -3 && b < -2.4 ? 0.2 : 0), X, Y);
    });
    return crisp(bake(l, 0));
  }
  // washing, pegged to its line: it hangs towards its own ground
  function washing(k) {
    var l = spr(-8, -20, 8, 2);
    Z.each(l, function (X, Y) {
      var x = (X + 0.5) / 2, y = -(Y + 0.5) / 2, a = abs(x), v; if (y < 0) return 0;
      if (k === 0) { if (a > 3 || y > 8) return 0; v = 0.72 + 0.14 * sin(x * 1.9) - (y > 7.4 ? 0.2 : 0); }
      else if (k === 1) { if (y < 2.2 ? a > 3 || a < 0.9 && y < 0.8 : a > 1.8 || y > 6.4) return 0; v = 0.80 - 0.08 * x; }
      else { if (a > 1.2 || y > 4.6 || a < 0.3 && y > 1.6) return 0; v = 0.5; }
      return T(C.linen, v * 0.6, X, Y);
    });
    return crisp(bake(l, 0));
  }

  // ================================================================ the stage: boards that run to one point, gaps with the furnace in them
  function* boards(st, out) {
    var m = 14 + M.ceil(152 * (1 + EDGE / DEPTH)), l = { ox: -m * 2, oy: REAR * 2, w: (180 + 2 * m) * 2, h: (34 - REAR) * 2 }, H1 = EDGE * 2; l.img = R.Pix.make(l.w, l.h);
    for (var y0 = l.oy; y0 < l.oy + l.h; y0 += 14) { Z.each(l, px, undefined, y0, undefined, y0 + 14); yield; }
    out.push(bake(l, 0));
    function px(X, Y) {
      var y = Y / 2, x = X / 2, s = 1 + min(y, EDGE) / DEPTH, u = (x - 90) / s + 90, B = 12.5, bi, bf, g, v, d, vv, ch, q, k, e;
      if (Y < H1) {
        bi = M.floor(u / B); bf = (u / B - bi); q = N[(bi * 37 + 11) & 4095]; vv = DEPTH / s;
        if (Y < REAR * 2 + 3 && q > 0.4 + Y * 0.02 + 0.3) return 0;                      // boards do not end in one line
        ch = st * (0.3 + 0.7 * sm(0.35, 0.6, n2(u * 0.05 + 3, vv * 0.16, 27))) * sm(-2, EDGE, y + 6 * n2(u * 0.4, 2, 9) - 3); // how charred
        d = min(bf, 1 - bf) * B; g = 0.42 + 0.35 * N[(bi * 91 + 5) & 4095] + ch * 0.5;
        if (d < g) return 0;
        e = (abs(u - 90) > 66 || st > 0.6) && N[(bi * 53 + 3) & 4095] > 0.84; if (e && y > EDGE - 5 - 6 * n2(bf * 3, bi, 30) - st * 3) return abs(y - 9.5) < 1.8 && y > EDGE - 4 - 6 * n2(bf * 3, bi, 30) - st * 3 ? T(y < 8.6 ? C.woodW : C.wood, y < 8.6 ? 0.5 : 0.16, X, Y) : 0;     // broken short, the joist showing
        if (d < g + 0.55 / s) return T(C.woodW, 0.36 + 0.18 * n2(u, y, 3) + ch * 0.2, X, Y);
        v = 0.30 + (q - 0.5) * 0.20 + (n2(u * 1.5, vv * 0.10 + bi * 5, 33) - 0.5) * 0.34 + (n2(u * 4.4, vv * 0.22 + bi * 9, 35) - 0.5) * 0.16 + 0.10 * gau(bf - 0.3, 0.25);
        k = abs(vv - 38 - (bi & 1) * 1.2); if (k < 0.42 && (abs(bf - 0.22) < 0.05 || abs(bf - 0.78) < 0.05)) return C.iron[1];
        v -= 0.10 * sm(2, REAR, y); v += 0.05 * sm(4, EDGE, y); if (Y === H1 - 1) v += 0.16;
        if (ch > 0.4) { q = n2(u * 1.1, vv * 0.7, 44); return q > 0.66 && ch > 0.55 ? T(C.fire, 0.15 + (q - 0.66) * 2.2 * ch, X, Y) : T(C.wood, v * 0.4, X, Y); }
        return T(C.wood, v, X, Y);
      }
      // the front: one long adzed beam, iron on it, its lower edge in the light
      y -= EDGE; q = ((u % 58) + 58) % 58; k = y / 9; if (y > 9.3 && abs(q - 4) >= 3.4 && (y > 24 || abs(abs(q > 33 ? q - 62 : q - 4) - 5 - (y - 8) * 1.25) >= 2.3)) return 0; g = n2(u * 0.07, y * 0.9, 51) * 0.6 + n2(u * 0.22, y * 2, 53) * 0.4; ch = st * sm(0.4, 0.7, n2(u * 0.06, y * 0.1, 55) + k * 0.25);
      if (y > 8.6 + 0.6 * n2(u * 0.3, 0, 57) - ch * 1.4) {                              // the trestle it stands on, black against the fire
        d = q - 4; e = abs(d) < 3.4 ? d / 3.4 : abs(abs(d > 29 ? d - 58 : d) - 5 - (y - 8) * 1.25) < 2.3 && y < 24 ? ((d > 29 ? d - 58 : d) < 0 ? 1 : -1) * (abs(d > 29 ? d - 58 : d) - 5 - (y - 8) * 1.25) / 2.3 : 9;
        if (e === 9) return 0; return abs(e) > 0.72 ? T(C.woodW, 0.30 + 0.16 * sm(8, 20, y) + 0.2 * (g - 0.5), X, Y) : T(C.wood, 0.10 + (g - 0.5) * 0.3, X, Y);
      }
      if (q < 8) { e = min(q, 8 - q); d = M.hypot(q - 4, (y % 4.6) - 2.3); return y > 8 ? T(C.ironW, 0.75, X, Y) : d < 1.2 ? T(C.iron, d < 0.8 ? 0.62 : 0.1, X, Y) : T(C.iron, 0.36 + (e < 0.5 ? 0.16 : 0) - k * 0.1 + (g - 0.5) * 0.2, X, Y); }
      if (q < 9) return C.wood[0];
      if (y < 0.6) return T(C.wood, 0.55, X, Y);
      if (y > 7.6 - 0.8 * g) return T(C.woodW, 0.62 + (g - 0.5) * 0.6, X, Y);
      if (ch > 0.35) return T(n2(u * 0.9, y * 0.9, 58) > 0.64 ? C.fire : C.wood, 0.14 + 0.2 * ch * k, X, Y);
      v = 0.22 + (g - 0.5) * 0.55; if (g < 0.3) v -= 0.1; return T(k > 0.55 ? C.woodW : C.wood, v - 0.02 + 0.1 * k, X, Y);
    }
  }

  // ================================================================ fire: a strip that repeats sideways, ten pictures that repeat in time
  var FN = 10, FW = 128, FH = 52;
  function* fires() {
    var out = [], f, l;
    for (f = 0; f < FN; f++) {
      l = spr(0, 0, FW * 2, FH * 2);
      Z.each(l, function (X, Y) {
        var u = X / (FW * 2), y = 1 - Y / (FH * 2), t = f / FN, q, h, v;
        q = (n2p(u * 8, y * 4, 8, 4, t, 4) - 0.5) * 1.5 * y; h = n2p(u * 16 + q, y * 2.2, 16, 8, t, 4, 2) * 0.66 + n2p(u * 32 + q * 2, y * 5, 32, 16, t, 8, 4) * 0.34;
        v = (h - 0.5) * 2.1 + 0.86 - y * 1.45 + 0.25 * (n2p(u * 4, 0.5, 4, 1, 0, 1, 7) - 0.5); if (v < 0.2) return 0; v = (v - 0.2) / 1.5;
        return T(C.fire, 0.04 + v * 0.88, X, Y, 0.2);
      });
      out.push(bake(l, 0)); yield;
    }
    A.fire = out;
  }
  // noise that repeats after px cells sideways and moves up `run` cells while t goes 0..1 (run divides 64 cells -> loops when py = run)
  function n2p(x, y, px, py, t, run, s) {
    var i, j, u, v, a, b, i1; y += t * run; i = M.floor(x); j = M.floor(y); u = x - i; v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); s = (s || 1) * 11;
    i1 = (((i + 1) % px) + px) % px + s & 63; i = ((i % px) + px) % px + s & 63; a = ((j % run) + run) % run + s & 63; b = (((j + 1) % run) + run) % run + s & 63;
    return (N[a << 6 | i] * (1 - u) + N[a << 6 | i1] * u) * (1 - v) + (N[b << 6 | i] * (1 - u) + N[b << 6 | i1] * u) * v;
  }

  // single flames, for what has caught fire
  function* licks(out) {
    var f, l;
    for (f = 0; f < FN; f++) {
      l = spr(-26, -44, 26, 2);
      Z.each(l, function (X, Y) {
        var y = -Y / 44, t = f / FN, q = (n2p(X / 9 + 9, y * 2.4, 32, 8, t, 4, 3) - 0.5) * 3 * y, v = (n2p(X / 5.5 + 20 + q, y * 1.5, 32, 8, t, 4, 5) * 0.7 + n2p(X / 2.6 + 20 + q * 2, y * 3.4, 32, 8, t, 8, 6) * 0.3 - 0.5) * 1.9 + 1.0 - y * 1.25 - X * X / 676 * (0.7 + y); if (v < 0.3) return 0; return T(C.fire, 0.16 + 0.72 * v - 0.1 * y, X, Y, 0.2);
      });
      out.push(bake(l, 0)); yield;
    }
  }
  // light in the air, and what comes out of the chimney
  function lights() {
    var c, g, q, i, p = R.Pal.rgb, G7 = R.Pal.R7.gold, a = p[G7[4]], e = p[R.Pal.R7.ember[1]], l;
    c = document.createElement('canvas'); c.width = 240; c.height = 260; g = c.getContext('2d');       // the fall of light from the open door
    q = g.createLinearGradient(0, 0, 0, 260); q.addColorStop(0, 'rgba(' + a + ',.03)'); q.addColorStop(0.2, 'rgba(' + a + ',.18)'); q.addColorStop(0.6, 'rgba(' + a + ',.09)'); q.addColorStop(1, 'rgba(' + a + ',.03)'); g.fillStyle = q;
    for (i = 0; i < 3; i++) { g.beginPath(); g.moveTo(113 + i, 0); g.lineTo(127 - i, 0); g.lineTo(178 - i * 7, 260); g.lineTo(62 + i * 7, 260); g.fill(); } A.beam = c;
    c = document.createElement('canvas'); c.width = 1; c.height = 32; g = c.getContext('2d'); q = g.createLinearGradient(0, 0, 0, 32); q.addColorStop(0, 'rgba(' + e + ',0)'); q.addColorStop(0.4, 'rgba(' + e + ',.8)'); q.addColorStop(1, 'rgba(' + e + ',.9)'); g.fillStyle = q; g.fillRect(0, 0, 1, 32); A.hot = c;
    A.puff = []; for (i = 0; i < 4; i++) { l = spr(-12, -12, 12, 12); Z.disc(l, 0, 0, 3 + i * 2.4, function (X, Y, u, v) { return u * u + v * v > 0.75 + 0.5 * (N[(X * 3 + Y * 7 + i * 50 + 99) & 4095] - 0.5) * 0.4 ? 0 : T(C.linen, 0.3 + (v > 0.1 ? 0.12 : 0) - u * 0.1, X, Y); }, 2.6 + i * 2); A.puff.push(bake(l, 0)); }
  }
  // the two places where the ridge meets the bronze: worn bright, and wider for every year of it
  function worn() {
    var l = spr(-30, -22, 30, 22);
    Z.each(l, function (X, Y) {
      var u = X / 27, v = Y / 20 + 0.5 * u * u - 0.2, n = n2(X * 0.05 + 9, (Y + 9 * u * u) * 0.75 + 30, 61), e = 1 - M.hypot(u, v * 1.3); if (e < 0.05 || n < 0.62 - 0.42 * e) return 0;      // rubbed by the stroke, along the way it comes
      return T(C.ox, 0.42 + 0.50 * e + 0.55 * (n - 0.4), X, Y);
    });
    return bake(l, 0);
  }
  function sound() {                                      // the bronze shivers outward from there
    var c = document.createElement('canvas'), g, q, a = R.Pal.rgb[R.Pal.R7.gold[4]]; c.width = c.height = 128; g = c.getContext('2d'); q = g.createRadialGradient(64, 64, 20, 64, 64, 64);
    q.addColorStop(0, 'rgba(' + a + ',0)'); q.addColorStop(0.55, 'rgba(' + a + ',.10)'); q.addColorStop(0.62, 'rgba(' + a + ',.5)'); q.addColorStop(0.68, 'rgba(' + a + ',.05)'); q.addColorStop(0.86, 'rgba(' + a + ',.12)'); q.addColorStop(0.93, 'rgba(' + a + ',.6)'); q.addColorStop(1, 'rgba(' + a + ',0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return c;
  }
  function shade(s) { var c = document.createElement('canvas'), g; c.width = s.w; c.height = s.h; g = c.getContext('2d'); g.drawImage(s.cv, 0, 0, s.w, s.h); g.globalCompositeOperation = 'source-in'; g.fillStyle = R.Pal.hex[R.Pal.R7.night[0]]; g.fillRect(0, 0, s.w, s.h); return { cv: c, ox: s.ox, oy: s.oy, w: s.w, h: s.h }; }
  function* build(z) {                                    // yields between layers: see warm() in paint7.js
    var i; Z = z; for (i = 0; i < 4096; i++) N[i] = Z.rnd(i, 3, 97);
    colours(); A = {}; yield; yield* wall(); yield; A.boards = []; yield* boards(0, A.boards); yield; yield* boards(0.85, A.boards); yield; yield* fires(); yield;
    A.house = []; for (i = 0; i < 6; i++) { A.house.push(house(i)); yield; }
    A.shade = shade(A.house[0]); A.worn = worn(); A.sound = sound(); yield; A.stem = stem(); A.wash = [washing(0), washing(1), washing(2)]; yield; yield* licks(A.lick = []); yield; lights();
    PLACE.px = PX;
  }

  // ---------------------------------------------------------------- drawing
  // It changes only while the bell speaks. (Coming in, or taken far on at once, it is simply as it is by then.)
  var ST = { n: 0, t: -99, k: 0, w: 0 }, NEXT = [0.10, 0.28, 0.48, 0.70, 0.92];
  function state(t, k, f) {
    var n = 0; while (n < 5 && k >= NEXT[n]) n++;
    if (t < ST.t || t - ST.t > 0.7 || abs(k - ST.k) > 0.3 || n < ST.n) { ST.n = n; ST.w = 0; } else if (n > ST.n) { ST.w += t - ST.t; if (f > 0.3 || ST.w > 9) { ST.n++; ST.w = 0; } }
    ST.t = t; ST.k = k; return ST.n;
  }
  var STRIKE = { x: 0, y: 0 };
  // the end of the ridge that leads, when it swings that way (d: -1 to the right, 1 to the left), as it is at the end of the swing
  function strike(d, hx, py) { var a = d * SWING, u = d > 0 ? HX + G / 2 - 1 : HX + G / 2 + D + 2, v = GND + WH + RH + (d > 0 ? 2 : D * SL + 1.6); STRIKE.x = hx + u * cos(a) - v * sin(a); STRIKE.y = py + u * sin(a) + v * cos(a); return STRIKE; }
  function angle(t, o) { return -(o.swing === null || o.swing === undefined ? sin(t * 1.05) * 0.62 : o.swing) * SWING; }
  function fireRow(g, x, y, f, h) { var k, s = A.fire[f % FN]; x = ((x % FW) + FW) % FW - FW; for (k = 0; k < 3; k++) if (x + k * FW < 180) g.drawImage(s.cv, Z.half(x + k * FW), Z.half(y), FW, h); }
  function back(g, t, cx, fy, o) {
    var k = o.k || 0, f = o.flash || 0, a = angle(t, o), s = state(t, k, f), ca = cos(a), sa = sin(a), l = A.wall, i, n, x, y, e, q, c, ff = M.floor(t * 12), hx = 90 - cx * PH, py = fy + PIV + s * 1.2, u, v;         // and each time it hangs a little lower
    // the wall; when it is struck the rings shiver
    if (f > 0.06) { x = l.ox / 2 - cx * PW; for (i = 0; i < 45; i++) g.drawImage(l.cv, 0, i * 8, l.w, 8, x + sin(i * 2.1 + t * 70) * f * f * 1.5, fy + l.oy / 2 + i * 4, l.w / 2, 4); } else Z.put(g, l, cx, fy);
    e = [0.07, 0.08, 0.10, 0.12, 0.17, 0.36][s] + f * f * 0.75;
    if (e > 0.02) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = min(1, e); Z.put(g, A.ring, cx, fy, f > 0.06 ? sin(t * 83) * f : 0, f > 0.06 ? cos(t * 71) * f * 0.7 : 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    e = s > 1 ? s > 3 ? 1 : 0 : -1; if (e >= 0) Z.put(g, A.lit[e], cx, fy);                    // it is not the only house
    // its shadow on the wall, and the two places it knows. At the end of a swing house, shadow and wall are one thing
    n = 1 - abs(a) / SWING; g.globalAlpha = 0.34; turn(g, A.shade, hx - (a < 0 ? -1 : 1) * n * 10, py + 4 + n * 12, a * (1 - 0.1 * n)); g.globalAlpha = 1;
    for (i = -1; i < 2; i += 2) { q = strike(i, hx, py); e = 0.8 + s * 0.1; l = A.worn; g.drawImage(l.cv, Z.half(q.x + l.ox / 2 * e), Z.half(q.y + l.oy / 2 * e), l.w / 2 * e, l.h / 2 * e); }
    if (f > 0.04 && abs(a) > SWING * 0.3) { q = strike(a < 0 ? -1 : 1, hx, py); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; e = 1 - f; for (i = 0; i < 3; i++) { x = 10 + (e * 1.25 - i * 0.16) * 130; if (x < 10) continue; g.globalAlpha = min(1, f * 1.3) * (0.9 - i * 0.25); g.drawImage(A.sound, q.x - x, q.y - x * 0.8, x * 2, x * 1.6); } g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    // the house
    turn(g, A.stem, hx, py, a, true); turn(g, A.house[s], hx, py, a, true);
    if (f > 0.55 && abs(a) > SWING * 0.6) { q = strike(a < 0 ? -1 : 1, hx, py); x = Z.half(q.x); y = Z.half(q.y); g.fillStyle = R.Pal.hex[R.Pal.R7.gold[5]]; e = (f - 0.55) * 2.2; n = Z.half(16 * e); g.fillRect(x - n, y - 0.5, n * 2, 1); g.fillRect(x - 0.5, y - n * 0.6, 1, n * 1.2); n = Z.half(5 * e); g.fillRect(x - n, y - 1.5, n * 2, 3); g.fillRect(x - n / 2, y - 2.5, n, 5); }
    if (s < 2) for (i = 0; i < 3; i++) { u = [-36, -31.6, -27.6][i];  v = GND + 13.6 - 1.3 * sin((u + 38) / 14 * 3.14); turn(g, A.wash[i], hx + u * ca - v * sa, py + u * sa + v * ca, a * 1.9 + 0.05 * sin(t * 1.4 + i), true); }
    u = HX + G / 2 + 16.5; v = GND + WH + RH + 13;                                                // smoke, which rises, for them
    for (i = 0; i < 12; i++) { e = (i / 12 + t * 0.045) % 1; x = hx + u * ca - v * sa + a * -20 * e + sin(e * 7 + i * 1.7 + t * 0.2) * 3.5 * e; y = py + u * sa + v * ca + 1 + e * 26; g.globalAlpha = 0.22 * (1 - e) * (1 - e) * sm(0, 0.08, e); at(g, A.puff[min(3, e * 5 | 0)], x, y); }
    g.globalAlpha = 1;
    // under the boards
    g.drawImage(A.hot, 0, fy - 4, 180, 48); g.globalAlpha = 0.55; fireRow(g, 60 - cx * 0.95, fy - 6, ff, FH); g.globalAlpha = 1;
    l = A.boards[s < 3 ? 0 : 1]; n = (EDGE - REAR) * 2;
    for (i = 0; i < n; i++) g.drawImage(l.cv, 0, i, l.w, 1, Z.half(l.ox / 2 - cx * (1 + (i / 2 + REAR) / DEPTH)), fy + REAR + i / 2, l.w / 2, 0.5);
    g.drawImage(l.cv, 0, n, l.w, l.h - n, Z.half(l.ox / 2 - cx * (1 + EDGE / DEPTH)), fy + EDGE, l.w / 2, (l.h - n) / 2);
    if (s > 4) {                                                                           // the door is open: its light in the air, and its shape on the boards
      u = HX + DOOR[0] + 4.25; v = GND + 8; x = hx + u * ca - v * sa; y = py + u * sa + v * ca;
      g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.save(); g.translate(x, y); g.rotate(a * 1.4); g.drawImage(A.beam, -60, 0, 120, 130); g.restore(); g.imageSmoothingEnabled = false;
      g.fillStyle = R.Pal.hex[R.Pal.R7.gold[3]]; x -= sin(a * 1.4) * 118;
      for (i = 0; i < 34; i++) { e = -5 + i / 2; q = 1 + e / DEPTH; g.globalAlpha = 0.30; c = 27 * q; g.fillRect(Z.half(x - c - e * 0.5), fy + e, Z.half(c * 2), 0.5); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    // where the boards have begun to go
    if (s > 2) for (i = 0; i < 9; i++) {
      x = -132 + i * 53 + (i * 29 % 17) - cx * (1 + EDGE / DEPTH); if (x < -8 || x > 188) continue;
      q = A.lick[(ff + i * 5) % FN]; n = 6 + (i * 7 % 5) * 1.2 + s; g.globalAlpha = 0.75; g.drawImage(q.cv, Z.half(x - 7), Z.half(fy + EDGE + 2 - n), 14, n);
    }
    // dust: every ring lets go of it when the bell speaks
    g.fillStyle = R.Pal.hex[R.Pal.R7.bronze[3]];
    if (f > 0.02) for (i = 0; i < 90; i++) {
      e = 1 - f; q = N[i * 7]; c = N[i * 11 + 3]; x = (((M.floor(i / 6) * 61 % 230) + (q - 0.5) * 9 * (0.5 + e) - cx * 0.4) % 230 + 230) % 230 - 24; y = fy - 134 + (i / 6 % 3 | 0) * 26 + e * (0.35 + e) * (50 + 60 * c) - q * 12;
      if (y > fy - 2) continue; c = c > 0.7 && e < 0.5 ? 1 : 0.5; g.globalAlpha = f > 0.3 ? 0.9 : f * 3; g.fillRect(Z.half(x), Z.half(y), c, c + (e > 0.2 && e < 0.7 ? 1 : 0));
    }
    g.globalAlpha = 1;
  }
  function front(g, t, cx, fy, o) {
    var i, x, y, e, s = ST.n;
    g.fillStyle = R.Pal.hex[R.Pal.R7.bronze[4]];
    for (i = 0; i < 26; i++) {                            // what still hangs in the air, and shows where the light is
      e = 0.5 + (i % 5) * 0.22; x = ((i * 47.3 - cx * e + sin(t * 0.23 + i) * 6) % 196 + 196) % 196 - 8; y = fy - 6 - ((i * 31.7 - t * (0.7 + i % 3 * 0.4)) % 124 + 124) % 124;
      e = 0.10 + (s > 4 ? 0.5 * gau(x - 86 + cx * PH, 10 + (y - fy + 122) * 0.30) : 0) + 0.12 * sin(t * 0.8 + i * 2.4); if (e < 0.05) continue; g.globalAlpha = e; g.fillRect(Z.half(x), Z.half(y), 0.5, 0.5);
    }
    g.globalAlpha = 1;
    for (i = 0; i < 14; i++) {                            // sparks from the furnace, few and low
      e = (i * 0.618 + t * (0.08 + (i % 5) * 0.02)) % 1; if (e > 0.9) continue; x = ((i * 57.3 - cx * (0.9 + (i % 4) * 0.12) + sin(t * 1.1 + i * 2) * 7 * e) % 196 + 196) % 196 - 8; y = fy + 26 - e * (34 + (i % 4) * 14);
      g.fillStyle = R.Pal.hex[R.Pal.R7.ember[e < 0.5 ? 3 : 2]]; g.fillRect(Z.half(x), Z.half(y), 0.5, 0.5);
    }
  }

  var PLACE = R.Art.PLACE7[5] = { build: build, back: back, front: front, px: 0 };

  function set3(a, x, y, z) { a[0] = x; a[1] = y; a[2] = z; }
  var FUR = [1, 0.34, 0.16], WARM = [1, 0.80, 0.46], RAY = { x: 0, y: 0, s: 0, col: [1, 0.78, 0.42], len: 0.8 };
  var HIM = [1, 0.52, 0.26];
  R.Art.LOOK7[5] = function (q, t, cx, fy, o, st) {
    var f = o.flash || 0, s = state(t, o.k || 0, f), L = R.Lens7.light, fl = 0.94 + 0.04 * sin(t * 5.1) + 0.03 * sin(t * 13.7 + 1), a = angle(t, o), x = 90 - cx * PH - sin(a) * 74, on = s > 4 ? 1 : 0, n, e;
    set3(q.amb, 0.94 + f * 0.3, 0.86 + f * 0.24, 0.84 + f * 0.14); set3(q.body, 0.76, 0.70, 0.72); set3(q.sky, 0.40 + on * 0.31, 0.28 + on * 0.27, 0.18 + on * 0.14);
    if (st) { n = st.p.x - cx; e = st.r.x < st.p.x ? 1 : -1; L(n + e * 16, fy - 4, 52, 1.0 * fl, HIM, true); L(n, fy - 30, 44, 0.45, HIM); }
    L(x - on * 2, fy - (on ? 78 : 110), on ? 150 : 46 + s * 14, on ? 0.72 : 0.45 + s * 0.09, WARM, true);
    L(90 - cx * 0.6, fy + 34, 92, 0.85 * fl, FUR, true);
    if (on) { RAY.x = x; RAY.y = fy - 116; RAY.s = 0.08; q.ray = RAY; }
    q.haze = 0.35; q.hazeY = fy + 6; q.fog = 0.22; set3(q.fogC, 0.26, 0.10, 0.08); q.fogY = fy - 6; q.fogH = 24; q.fogV = 3; set3(q.lift, 0.010, 0.002, 0.008); q.sat = 1.05; q.bloom = 0.7 - on * 0.3; q.wide = 0.5 - on * 0.2; q.knee = 0.72 + on * 0.16; q.vig = 0.6; q.con = 1.08; q.grain = 0.012;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
