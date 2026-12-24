// SHOW ME MY RIVAL - the picture of room kiln (ROOMS.md section 3, LOOK6.md): the inside of a kiln where people are fired like pots.
//
//   mouth    an arch, and behind it a tunnel of arches that climbs into white heat; rows of hooded clay figures wait in it.
//            It breathes: the heat walks from the far end to the front, arch by arch
//   gallery  a slab all round with the finished ones on it, all in the player's hood, glaze run down over them. One place is empty
//   irons    a sword, a shield and a dagger on chains, three on your side and three on its: black, dull red, orange, white
//   turn     the wall splits from the mouth up, the floor with it, and the figures light up from the inside
//
// Everything is painted at two pixels to a game unit. X, Y in the painters are fine pixels: X = 2 * world x, Y = 2 * (y - floor),
// so Y < 0 is above the feet line. warm(ms) paints for about ms at a time and says when it is done; prime() does all that is left.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, abs = M.abs, min = M.min, max = M.max, Pix = R.Pix, PX = 0.8, MX = 90;
  var MW = 25, SILL = -15, MTOP = -68, SPR = MTOP + MW;          // the mouth: half width, sill, crown, where the round part springs
  var UP = 190, DEPTH = 70, FY0 = -15, FY1 = 50;                 // the wall's height; the floor's eye height, back and front edge
  var KEY = ['S', 'G', 'F'], IX = [39, 53, 67, 113, 127, 141], T = {}, job = null, ready = false;

  // ---------------------------------------------------------------- numbers
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sm(a, b, v) { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }
  function gau(v, w) { v /= w; return M.exp(-v * v); }
  function wrap(v, n) { v %= n; return v < 0 ? v + n : v; }
  function num(v) { return v > 0 || v < 0 ? +v : 0; }
  function half(v) { return M.round(v * 2) / 2; }
  function h32(x, y, s) { var n = (M.imul(x | 0, 374761393) + M.imul(y | 0, 668265263) + M.imul(s | 0, 1442695041)) | 0; n = M.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; }
  function rnd(x, y, s) { return h32(x, y, s) / 4294967296; }
  var N = new Float32Array(4096); (function () { for (var i = 0; i < 4096; i++) N[i] = rnd(i, 3, 17); })();
  function n2(x, y, s) {                                         // noise out of a table; it repeats every 64 cells
    var i = M.floor(x), j = M.floor(y), u = x - i, v = y - j, a, b, k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); i += s * 7; j += s * 13; k = (i + 1) & 63; i &= 63;
    a = N[(j & 63) << 6 | i] * (1 - u) + N[(j & 63) << 6 | k] * u; b = N[((j + 1) & 63) << 6 | i] * (1 - u) + N[((j + 1) & 63) << 6 | k] * u; return a + (b - a) * v;
  }
  function f3(x, y, s) { return n2(x, y, s) * 0.55 + n2(x * 2.1 + 5.2, y * 2.1 + 3.1, s + 1) * 0.3 + n2(x * 4.3, y * 4.3, s + 2) * 0.15; }

  // ---------------------------------------------------------------- colour: the ramps of R7, stepped finer, and a few mixed
  var COL = [[0, 0, 0, 0]], C = {};
  function c7(q) { return R.Pal.rgb[R.Pal.R7[q.slice(0, -1)][+q.slice(-1)]]; }
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, 255]; }
  function ramp(name, stops, n, al) {                            // stops 'night1' or 'night1+ember2*0.3'; al: from see-through to solid
    var s = stops.split(' ').map(function (q) { var m = /^(\w+)\+(\w+)\*([\d.]+)$/.exec(q); return m ? mixc(c7(m[1]), c7(m[2]), +m[3]) : c7(q); }), i, f, j, o = C[name] = [], c;
    for (i = 0; i < n; i++) { f = i / (n - 1) * (s.length - 1); j = min(s.length - 2, M.floor(f)); c = mixc(s[j], s[j + 1], f - j); if (al) c[3] = 255 * al * (i + 1) / n; o.push(COL.length); COL.push(c); }
    return o;
  }
  function colours() {
    var k, i, o; COL.length = 1;
    ramp('cool', 'night0 stone0+night1*0.5 stone1+night2*0.4 stone2+night2*0.3 stone3+night3*0.25 stone4+wood3*0.3', 13);
    ramp('warm', 'night0+cloth0*0.6 wood0+ember0*0.5 wood1+ember1*0.12 wood2+ember1*0.2 wood3+ember2*0.2 wood4+ember3*0.35', 13);
    C.wall = [C.cool]; for (k = 1; k < 4; k++) { o = []; for (i = 0; i < 13; i++) { o.push(COL.length); COL.push(mixc(COL[C.cool[i]], COL[C.warm[i]], k / 4)); } C.wall.push(o); } C.wall.push(C.warm);
    ramp('fire', 'cloth0 ember0 ember1 ember2 ember3 ember4 gold5 bone5', 20);
    ramp('cela', 'night0+patina0*0.5 patina0 patina0+patina1*0.6 patina1 patina2 patina3 steel5', 13);
    ramp('clay', 'cloth0 wood1+ember1*0.2 wood2+ember2*0.22 wood3+ember2*0.25 wood4+ember3*0.2 wood5 bone4', 13);
    ramp('bone', 'night0+wood0*0.5 bone0+wood1*0.5 wood2+bone0*0.4 bone1+wood3*0.5 bone2+wood4*0.5 bone3 bone5', 13);
    ramp('rust', 'cloth0 cloth0+cloth1*0.6 cloth1 cloth2 cloth3+ember2*0.4 ember3 bone4', 13);
    ramp('tenm', 'night0 wood0 bronze1+wood0*0.5 bronze1 bronze2 bronze3 bone4', 13);
    ramp('blue', 'night0 night1 night2 night3 night4 night5 steel5', 13);
    ramp('iron', 'night0 stone0 stone1+steel0*0.5 steel1+stone2*0.5 steel2+stone3*0.4 steel3', 11);
    ramp('h0', 'night0 steel0 steel1 steel2 steel3 steel4+bone3*0.3', 12);
    ramp('h1', 'cloth0 ember0 ember0+ember1*0.6 ember1 ember1+ember2*0.45 ember2', 12);
    ramp('h2', 'ember1 ember2 ember2+ember3*0.6 ember3 ember3+ember4*0.6 ember4', 12);
    ramp('h3', 'ember2 ember3 ember4 ember4+gold5*0.4 gold5 bone5', 12);
    ramp('glow', 'ember1 ember2 ember3', 5, 0.62); ramp('glow1', 'ember0 ember1', 4, 0.4); ramp('glow3', 'ember2 ember3 ember4', 5, 0.62);
    ramp('dark', 'night0 cloth0', 6, 0.9);
    ramp('puff', 'stone2+ember1*0.4 stone4+ember2*0.35 bone2+ember3*0.25 bone3+ember4*0.2 bone4', 8);
  }
  function t(r, v, X, Y, rough) { var i = M.round(cl(v) * (r.length - 1) + (N[(X * 13 + Y * 71) & 4095] - 0.5) * (rough === undefined ? 0.5 : rough)); return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i]; }

  // ---------------------------------------------------------------- layers and sprites
  function lay(p, y0, y1, x0, x1) { var m = 14 + M.ceil(94 * p), a = x0 === undefined ? -m : x0, b = x1 === undefined ? 180 + m : x1; return { p: p, ox: a * 2, oy: y0 * 2, w: (b - a) * 2, h: (y1 - y0) * 2, img: Pix.make((b - a) * 2, (y1 - y0) * 2), cv: null }; }
  function spr(x0, y0, x1, y1) { return { p: 0, ox: x0, oy: y0, w: x1 - x0, h: y1 - y0, img: Pix.make(x1 - x0, y1 - y0), cv: null }; }
  function set(l, X, Y, c) { X = M.round(X) - l.ox; Y = M.round(Y) - l.oy; if (c && X >= 0 && Y >= 0 && X < l.w && Y < l.h) l.img.d[Y * l.w + X] = c; }
  function* each(l, f, X0, Y0, X1, Y1) {                         // f(X, Y, old) -> colour, or undefined to leave it. Rests after every few thousand pixels
    var a = X0 === undefined ? 0 : max(0, M.floor(X0) - l.ox), b = X1 === undefined ? l.w : min(l.w, M.ceil(X1) - l.ox), c = Y0 === undefined ? 0 : max(0, M.floor(Y0) - l.oy), e = Y1 === undefined ? l.h : min(l.h, M.ceil(Y1) - l.oy), x, y, r, n = 0, d = l.img.d;
    for (y = c; y < e; y++) { for (x = a; x < b; x++) { r = f(x + l.ox, y + l.oy, d[y * l.w + x]); if (r !== undefined) d[y * l.w + x] = r; } n += b - a; if (n > 3600) { n = 0; yield; } }
  }
  function bake(l, r) {                                          // r: out of focus, in fine pixels
    var w = l.w, h = l.h, n = w * h, s = l.img.d, cv, g, id, d, k, j, c, a, b, q, i, S0, st, L, acc, ch, m, P;
    if (typeof document === 'undefined') { l.img = null; return l; }
    cv = document.createElement('canvas'); cv.width = w; cv.height = h; g = cv.getContext('2d'); id = g.createImageData(w, h); d = id.data;
    if (!r) for (k = 0, j = 0; k < n; k++, j += 4) { if (s[k]) { c = COL[s[k]]; d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = c[3] === undefined ? 255 : c[3]; } }
    else { P = [];
      for (ch = 0; ch < 4; ch++) {
        a = new Float32Array(n); b = new Float32Array(n); for (k = 0; k < n; k++) if (s[k]) a[k] = ch < 3 ? COL[s[k]][ch] : 255;
        for (q = 0; q < 4; q++) { L = q & 1 ? h : w; st = q & 1 ? w : 1; m = 1 / (2 * r + 1);
          for (i = 0; i < (q & 1 ? w : h); i++) { S0 = q & 1 ? i : i * w; acc = a[S0] * r; for (j = 0; j <= r; j++) acc += a[S0 + st * min(L - 1, j)];
            for (j = 0; j < L; j++) { b[S0 + st * j] = acc * m; acc += a[S0 + st * min(L - 1, j + r + 1)] - a[S0 + st * max(0, j - r)]; } }
          k = a; a = b; b = k; }
        P.push(a);
      }
      for (k = 0; k < n; k++) { acc = P[3][k]; if (acc > 0.8) { d[k * 4] = P[0][k] * 255 / acc; d[k * 4 + 1] = P[1][k] * 255 / acc; d[k * 4 + 2] = P[2][k] * 255 / acc; d[k * 4 + 3] = acc; } }
    }
    g.putImageData(id, 0, 0); l.cv = cv; l.img = null; return l;
  }
  function put(g, l, cx, fy) { if (l.cv) g.drawImage(l.cv, half(l.ox / 2 - cx * l.p), half(fy + l.oy / 2), l.w / 2, l.h / 2); }
  function at(g, s, x, y) { if (s.cv) g.drawImage(s.cv, half(x + s.ox / 2), half(y + s.oy / 2), s.w / 2, s.h / 2); }
  function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(half(x), half(y), w, h); }
  var HX = null;
  function hexes() { var P = R.Pal.R7, H = R.Pal.hex; HX = { fire: [H[P.ember[1]], H[P.ember[2]], H[P.ember[3]], H[P.ember[4]], H[P.gold[5]]], ch: [H[P.night[0]], H[P.steel[1]], H[P.steel[2]], H[P.steel[3]]], dk: H[P.cloth[0]], pit: H[P.ember[0]], steam: [H[P.bone[4]], H[P.bone[3]], H[P.bone[2]]] }; }

  // ---------------------------------------------------------------- the mouth: signed width inside the arch, in units (> 0 is inside)
  function arch(x, y, s) { var u = abs(x), w = MW * (s || 1), sp = SPR - PV; sp = sp * (s || 1) + PV; if (y > sp) return w - u; return w - M.sqrt(u * u + (y - sp) * (y - sp)); }
  var PV = -37;                                                  // the row where the tunnel's lines meet

  // ---------------------------------------------------------------- the wall: courses that bow around you
  function wallPx(X, Y) {
    var x = X / 2 + 0.25 - 90, y = Y / 2 + 0.25, a = arch(x, y), u, v, q, k, r, c, e, fy, fx, b, w, d, big, p, i, n;
    if (y < SILL && a > 0) {                                     // glass that ran off the crown and hangs in the opening
      if (y < SPR + 12) { q = n2(x * 0.62 + 40, 1.5, 5); n = 9 * M.pow(q, 3) * 1.6 * sm(24, 12, abs(x)); if (a < n + 0.5 && y < SPR + 4) return t(C.fire, 0.46 + 0.3 * (1 - a / (n + 0.5)) - 0.12 * (n2(x * 2, y, 6) - 0.5), X, Y); }
      return 0;
    }
    if (y >= SILL) return hearth(x, y, X, Y);
    big = f3(x * 0.03 + 3, y * 0.035, 3); d = M.sqrt(x * x * 0.8 + (y + 44) * (y + 44));
    if (a > -11) {                                               // the ring: long wedges, burnt glassy inside
      if (a > -2.6) { q = 0.56 - 0.10 * -a + 0.16 * n2(x * 0.3, y * 0.3, 8); return t(C.fire, q, X, Y); }     // the reveal takes the fire
      k = y > SPR ? -y / 8.4 : 20 + (M.atan2(-(y - SPR), x) / M.PI) * 13; i = M.floor(k); r = k - i; r = min(r, 1 - r) * (y > SPR ? 8.4 : 7.8); q = N[(i * 37 + (x > 0 ? 9 : 0)) & 4095]; e = -a - 2.6;
      if (e > 7 + q * 2) { if (e > 7.6 + q * 2) return brick(x, y, X, Y, big, d, 0.22); return C.wall[2][1]; }
      if (r < 0.45) return C.warm[1];
      v = 0.36 + (q - 0.5) * 0.16 + (r < 1.1 ? 0.05 : 0) + (f3(x * 0.2, y * 0.2, 11) - 0.5) * 0.34 - e * 0.012; if (e < 1.3) v += 0.24; if (e < 0.6) v += 0.16; if (e > 6 + q * 2) v -= 0.1;
      if (y < SPR && r < 1.2 && r > 0.6 && x * (k - i < 0.5 ? 1 : -1) < 0) v += 0.05;
      return t(e < 3.4 ? C.warm : C.wall[3], v, X, Y);
    }
    return brick(x, y, X, Y, big, d, 0);
  }
  var RAD = 176;
  function brick(x, y, X, Y, big, d, sh) {
    var e = abs(x), H = -y, s = 1 + e * e / 15500, yc = (H - 26) / s + 26, u = RAD * M.asin(clamp(x / RAD, -0.999, 0.999)), RH = 7.4, r = M.floor(yc / RH), fy = (yc / RH - r) * RH, W = 16.5, k = u / W + (r & 1) * 0.5 + N[(r * 7 + 90) & 4095] * 0.24, b = M.floor(k), fx = (k - b) * W, q = N[(b * 31 + r * 97 + 2048) & 4095], v, w, p, c, g, n, z, i;
    var rib = abs(e - 79);
    w = sm(98, 26, d); v = 0.30 + (big - 0.5) * 0.34;
    if (rib < 6.5) {                                             // a pier of the same brick, one course on, one across
      z = rib / 6.5; i = M.floor(yc / 6.2); n = yc / 6.2 - i; v = 0.42 + 0.20 * (e < 79 ? z : -z) + (N[(i * 17 + 5) & 4095] - 0.5) * 0.12 + (f3(x * 0.2, y * 0.2, 14) - 0.5) * 0.2; if (n < 0.13) v -= 0.16; if (rib > 5.9) v -= 0.22; if ((i & 1) === 0 && rib < 0.4) v -= 0.12;
    } else {
      g = 0.35 + 0.9 * sm(0.42, 0.72, n2(x * 0.042 + 9, y * 0.05, 8));       // joints show in places, and rest between
      v += (q - 0.5) * 0.17 * g; if (fy < 0.55 || fx < 0.55) v -= 0.15 * g; else if (fy > RH - 0.8) v += 0.07 * g; else if (fy < 1.2 && q > 0.4) v -= 0.05 * g;
      v += (f3(x * 0.16, y * 0.16, 12) - 0.5) * 0.17; if (rib < 11) v -= 0.14 * (1 - (rib - 6.5) / 4.5);
      if (q > 0.965) v -= 0.18;                                  // one burnt right through
    }
    // soot stands over the mouth, and where the irons hang; the dome closes in the dark
    v -= 0.15 * gau(e - 38, 25) * gau(y + 74, 26) + 0.20 * gau(e, 16 + H * 0.05) * sm(-74, -96, y) + 0.17 * sm(118, 178, H) + sh;
    v += 0.07 * w - 0.07 * sm(60, 130, e);
    // glass: ash that melted on the wall and ran. It starts under a course and ends in a bead
    for (i = 0; i < 3; i++) { z = [150, 112, 57][i] + 14 * (n2(x * 0.05, i * 3, 21) - 0.5); if (H > z) continue; n = n2(u * 0.36, i * 9 + 0.5, 23); p = 4 + 52 * M.pow(n, 3.2) * (0.3 + 1.2 * n2(u * 0.05 + 7, i * 5, 25)) * (e > 44 ? 1 : 0.35); n = z - H; if (n < p) { c = n / p; w = w * 0.4; return t(C.cela, v * 0.72 + 0.03 + 0.13 * c + (c > 0.86 ? 0.12 : 0) + (n2(u * 2.6, y * 0.12, 27) > 0.72 ? 0.13 : 0) - (n < 1 ? 0.12 : 0), X, Y); } if (n < p + 0.8) { v -= 0.1; } }
    return t(C.wall[clamp(M.round(w * 4 + (big - 0.5) * 2 - 0.3), 0, 4)], v, X, Y);
  }
  function hearth(x, y, X, Y) {                                  // a step of stone in front of the fire, and the ash holes under it
    var e = abs(x), z = y - SILL, hw = MW + 12 - (z < 4 ? (4 - z) * 0.6 : 0), v, q, i, d;
    if (e > hw) return e > hw + 1 ? brick(x, y, X, Y, f3(x * 0.03 + 3, y * 0.035, 3), 60, 0.06) : C.warm[0];
    q = f3(x * 0.16, y * 0.3, 31) - 0.5;
    if (z < 4) return t(e < MW + 1 ? C.fire : C.warm, (e < MW + 1 ? 0.52 - z * 0.035 : 0.62 - (e - MW) * 0.02) + q * 0.16, X, Y);
    if (z < 4.8) return t(C.warm, 0.92 - e * 0.012, X, Y);
    for (i = -1; i < 2; i++) { d = abs(x - i * 18); if (d < 5 && z > 7 + (d > 3.4 ? (d - 3.4) * 0.9 : 0) && z < 13.4) return z < 8 + (d > 3.4 ? (d - 3.4) * 0.9 : 0) || d > 4.4 ? C.warm[1] : t(C.fire, 0.2 + 0.26 * sm(8, 13, z) + 0.16 * (n2(x, y, 33) - 0.5), X, Y); }
    v = 0.40 - e * 0.004 - z * 0.012 + q * 0.3; d = wrap(x + 9, 18); if (d < 0.5) v -= 0.2; if (z > 14.3) v -= 0.16; return t(C.warm, v, X, Y);
  }

  // ---------------------------------------------------------------- the tunnel: five arches, each with two who wait
  // every arch is a sprite around the vanishing point; hot = the same one while a breath passes through it
  var TS = [1, 0.75, 0.56, 0.41, 0.3], TP = [0.77, 0.68, 0.59, 0.51, 0.45];
  function* arches() {
    var k, h, l, s, m, n;
    T.arch = []; T.archH = [];
    for (k = 0; k < 5; k++) for (h = 0; h < 2; h++) {
      s = TS[k]; m = M.ceil((MW + 1) * s * 2) + 2; n = s * 0.76; l = spr(-m, M.floor((MTOP - PV) * s * 2) - 3, m, M.ceil((SILL - PV) * s * 2) + 2);
      yield* each(l, function (X, Y) {
        var x = (X + 0.5) / 2, y = (Y + 0.5) / 2 + PV, a = arch(x, y, s), fl = PV + (SILL - PV) * s, fn = PV + (SILL - PV) * n, b = arch(x, y, n), v, q, z, gx, gy, d, sd = x < 0 ? -1 : 1, hot = h * 0.17;
        if (a < -0.6 || y > fl + 0.5) return 0;
        // the one who waits
        gx = (abs(x) - 14.5 * s) / s; gy = (fl - 1.5 * s - y) / s; if (rnd(k, sd, 41) > 0.12) { d = person(gx * sd, gy); if (d > 0) return d < 0.75 / s * 0.9 && gx < 0 ? t(C.fire, 0.42 + k * 0.10 + hot, X, Y, 0.2) : t(C.fire, 0.07 + k * 0.055 + hot * 0.5 + gy * 0.002, X, Y, 0.3); }
        if (b > 0 && y < fn) return 0;
        z = cl(a / (MW * s * 0.24)); q = n2(x / s * 0.3, y / s * 0.3 + k * 5, 43);
        if (y >= fn && b > -99 && y > PV + 4) return t(C.fire, 0.20 + k * 0.095 + hot + 0.12 * (1 - cl((fl - y) / (fl - fn))) * (k ? 1 : 0.4) - 0.12 * cl(abs(x) / (MW * s)) + (q - 0.5) * 0.12, X, Y);
        d = y > SPR * s + PV * (1 - s) ? y / s / 6 : M.atan2(y - (SPR * s + PV * (1 - s)), abs(x)) * 5; d -= M.floor(d);
        return t(C.fire, 0.13 + k * 0.10 + hot + z * 0.10 + (q - 0.5) * 0.10 - (d < 0.12 ? 0.06 : 0) - (z < 0.12 ? 0.05 : 0), X, Y);
      });
      (h ? T.archH : T.arch).push(bake(l)); yield;
    }
  }
  // a hooded one, 25 units high, standing at x = 0: how deep inside the outline (> 0), 0 outside
  function person(x, y) { var w; if (y < 0 || y > 25) return 0; w = y < 15 ? 6.2 - y * 0.13 : y < 17.5 ? 4.3 - (y - 15) * 0.55 : 3.7 * M.sqrt(cl(1 - M.pow((y - 20) / 5, 2))); return w - abs(x - (y > 17 ? 0.5 : 0)); }

  // ---------------------------------------------------------------- the fire on the coals: 12 frames that loop
  var FN = 12, FH = 46;
  function pn(x, y, n, s) { var i = M.floor(x), j = M.floor(y), f = x - i, q = y - j, a = wrap(j, n), b = wrap(j + 1, n); f = f * f * (3 - 2 * f); q = q * q * (3 - 2 * q); return (rnd(i, a, s) * (1 - f) + rnd(i + 1, a, s) * f) * (1 - q) + (rnd(i, b, s) * (1 - f) + rnd(i + 1, b, s) * f) * q; }
  function* flames() {
    var f, l, w = MW * 2 + 2;
    T.fire = [];
    for (f = 0; f < FN; f++) {
      l = spr(-w, -FH * 2, w, 0);
      yield* each(l, function (X, Y) {
        var u = -Y / (FH * 2), x = X / w, v, k, c;
        k = 7 + 5 * rnd(X >> 3, 1, 7) + 3 * sin(X * 0.19);       // coals: dark on top, alive between
        if (-Y < k) { c = N[((X >> 2) * 7 + ((Y + (X >> 2 & 1)) >> 2) * 29) & 4095]; v = N[((X >> 2) * 11 + (Y >> 2) * 31 + (f >> 2) * 5 + 700) & 4095]; return -Y > k - 1.5 ? t(C.fire, 0.55 + 0.2 * v, X, Y) : (X & 3) === 0 || (Y + (X >> 2 & 1) & 3) === 0 ? t(C.fire, 0.5 + 0.28 * v, X, Y) : t(C.fire, 0.10 + 0.14 * c, X, Y); }
        v = 1.02 - u * (1.75 - 0.5 * abs(x)) + (pn(X / 11, Y / 17 + f * 0.5, 6, 5) - 0.5) * 1.25 + (pn(X / 5, Y / 9 + f, 12, 6) - 0.5) * 0.45 + (pn(X / 2.6, Y / 5 + f * 2, 24, 8) - 0.5) * 0.14;
        if (v < 0.36) return 0; v = (v - 0.36) / 0.9; return t(C.fire, 0.34 + 0.50 * M.floor(v * 6) / 6, X, Y, 0);
      });
      T.fire.push(bake(l)); yield;
    }
  }

  // ---------------------------------------------------------------- the floor: fireclay slabs with glass run between them
  function* floors() {
    var h, l, m = 14 + M.ceil(94 * (1 + FY1 / DEPTH));
    T.floor = [];
    for (h = 0; h < 2; h++) {
      l = { ox: -m * 2, oy: FY0 * 2, w: (180 + 2 * m) * 2, h: (FY1 - FY0) * 2, p: 1 }; l.img = Pix.make(l.w, l.h);
      yield* each(l, function (X, Y) {
        var y = Y / 2 + 0.25, s = 1 + y / DEPTH, x = X / 2 - 90, u = x / s, V = DEPTH / s, r = M.floor(V / 7.5), fv = V - r * 7.5, W = 26, k = u / W + (r & 1) * 0.5 + 0.25, b = M.floor(k), fu = (k - b) * W, q = N[(b * 53 + r * 19 + 900) & 4095], v, w, d, e, c, g, j;
        j = (n2(u * 0.35, V * 0.35, 52) - 0.5) * 1.5; e = min(fu + j, W - fu - j); d = min((fv + j * 0.6), (7.5 - fv - j * 0.6)) * 1.0;
        g = min(e, d * 1.6); w = sm(92, 14, M.sqrt(u * u + 0.5 * (y + 12) * (y + 12)));
        v = 0.27 + (q - 0.5) * 0.13 + (f3(u * 0.1, V * 0.2, 54) - 0.5) * 0.30 + (f3(u * 0.5, V * 0.9, 57) - 0.5) * 0.12 + 0.06 * w - 0.10 * sm(16, 46, y);
        // the fire lies on it in streaks: the clay has a skin of glass
        c = gau(x / s, 21 + y * 0.35) * sm(40, -14, y); v += 0.34 * c * (0.35 + 0.9 * sm(0.35, 0.7, n2(u * 0.33, V * 0.05, 58))); 
        if (y < FY0 + 1.5) v -= 0.12;
        if (h) {                                                 // the turn: what is under it shows
          c = 1.5 * n2(u * 0.045 + 4, V * 0.11, 61) - 0.24 - abs(u) / 260 + 0.35 * gau(u, 24) - 0.012 * max(0, y - 6); if (c > 0.12) { if (g < c * 1.5) return t(C.fire, 0.36 + 0.34 * (1 - g / (c * 1.5)) * min(1, c) - 0.12 * sm(6, 34, y), X, Y); if (g < c * 3.6) { w = 1; v += 0.16 * (1 - g / (c * 3.6)); } }
        }
        if (g < 0.55) return t(C.wall[M.round(w * 4)], v - 0.18, X, Y); if (g < 1.2) v += 0.07;
        d = abs(n2(u * 0.09 + 3, V * 0.16 + 9, 63) - 0.5); if (d < 0.012 && q > 0.45) v -= 0.14;           // a hair crack
        if (n2(u * 0.12 + 20, V * 0.3, 66) > 0.77 && abs(u) > 30) return t(C.cela, v * 0.8 + 0.08 + (n2(u * 0.6, V * 1.4, 67) > 0.66 ? 0.16 : 0), X, Y);     // a pool of glaze, set
        return t(C.wall[clamp(M.round(w * 4 + (q - 0.5)), 0, 4)], v, X, Y);
      });
      T.floor.push(bake(l)); yield;
    }
  }
  function showFloor(g, l, cx, fy, bot) {                        // every row at its own speed; far down two rows go together
    var i, n, y; if (!l.cv) return;
    for (i = 0; i < l.h; i += n) { y = FY0 + i / 2; n = y < 14 ? 1 : 2; if (fy + y > bot) break; g.drawImage(l.cv, 0, i, l.w, n, half(l.ox / 2 - cx * (1 + (y + n / 4) / DEPTH)), fy + y, l.w / 2, n / 2); }
  }

  // ---------------------------------------------------------------- the finished ones: the hood, in clay, with the glaze run down over it
  // kinds: 0 upright, 1 bowed, 2 its back to you, 3 broken off and hollow. (bx, by) = the middle of its foot, fine pixels
  function doll(l, bx, by, kind, gl, seed, dim, face, hot) {
    var X, Y, x, y, w, d, v, c, e, lx = kind === 1 ? 5 : kind === 2 ? -1 : 1.5, hy = kind === 1 ? 29 : 35, run, o, big = 0.80 + (rnd(seed, 1, 71) - 0.5) * 0.12, cut, gz = C[gl], cy = C.clay;
    for (Y = -48; Y <= 0; Y++) for (X = -15; X <= 15; X++) {
      x = X * face / 0.9; y = -Y / big; c = 0; o = lx * sm(8, hy, y);
      if (y < 27) { w = 12.6 - 3.8 * sm(0, 7, y) + 1.2 * sm(6, 20, y) - 2.6 * sm(17, 27, y); d = (x - o * 0.7) / w; if (y < 2) w += 0.6; } else { w = 0; d = 2; }
      e = 1 - M.pow((y - hy) / 9.6, 2); if (e > 0) { e = 7.6 * M.pow(e, y > hy ? 0.8 : 0.5); if (abs(x - o + (y > hy ? (y - hy) * 0.34 : 0)) < e && (y > 25 || abs(d) >= 1)) { d = (x - o + (y > hy ? (y - hy) * 0.34 : 0)) / e; w = e; c = 1; } }
      if (abs(d) >= 1) continue;
      if (kind === 3) { cut = 21 + 3.4 * sin(x * 0.55 + seed) + 2 * sin(x * 1.3); if (y > cut) { if (y < cut + 3 && abs(x - o * 0.6) < 8 - (y - cut) * 1.4) set(l, bx + X, by + Y, cy[1]); continue; } if (y > cut - 1.4) { set(l, bx + X, by + Y, t(cy, 0.78 * dim, X, Y)); continue; } }
      v = 0.46 - 0.36 * d * (face > 0 ? 1 : -1) * (bx < 180 ? -1 : 1) * face - 0.18 * M.pow(abs(d), 3) - (c ? 0 : 0.10 * sm(20, 27, y));
      if (!c) { v += 0.15 * sin(x * 0.95 + seed * 2 + y * 0.05) * sm(24, 6, y); if (abs(x - o * 0.6 - 1.4 - (24 - y) * 0.05) < 0.7 && kind !== 2 && y < 22) v -= 0.2; }
      if (c && kind !== 2) { cut = M.pow((x - o - 1.7) / 4, 2) + M.pow((y - hy + 1.6) / 6.2, 2); if (cut < 1) { set(l, bx + X, by + Y, hot ? t(C.fire, 0.75, X, Y) : gz[0]); continue; } if (cut < 1.7) v += y > hy ? -0.14 : 0.16; }
      run = 19 - 20 * M.pow(n2(x * 0.33 + seed * 3, seed, 73), 2) - 4 * sin(seed * 2.2);
      if (hot) { set(l, bx + X, by + Y, t(C[hot], v * 1.15 + 0.1, X, Y)); continue; }
      if (y > run) { if (y < run + 1.6) v += 0.14; v += c && abs(d + 0.45 * face) < 0.16 && y > hy + 1 && y < hy + 6 ? 0.42 : !c && abs(d + 0.5 * face) < 0.1 && y > 14 && y < 23 ? 0.24 : 0; set(l, bx + X, by + Y, t(gz, v * dim, X, Y)); } else set(l, bx + X, by + Y, t(cy, (y > run - 1 ? v - 0.2 : v * 0.9) * dim, X, Y));
    }
  }
  var GL = ['cela', 'bone', 'rust', 'tenm', 'blue', 'cela', 'bone', 'tenm'], KIND = [0, 0, 1, 0, 0, 3, 1, 0, 2], STEP = 15;
  function* gallery() {
    var l = lay(PX, -74, 9), hot = lay(PX, -26, 0), r, i, x, k, y0, n, a, b, q;
    for (r = 1; r >= 0; r--) {
      y0 = -r * 37;
      for (i = -10; i < 11; i++) {
        x = 90 + i * STEP + (r ? 8 : 0); if (!r && i === 0) continue;          // this place is free
        n = h32(i, r, 62); k = KIND[n % 9]; if (rnd(i, r, 65) < 0.06) continue;
        doll(l, x * 2, y0 * 2, k, GL[(n >>> 4) % 8], n % 40, r ? 0.52 : 0.94, rnd(i, r, 64) < 0.5 ? -1 : 1);
        if (!r && k !== 3) { a = rnd(i, r, 64) < 0.5 ? -1 : 1; b = k === 1 ? 29 : 35; q = 0.80 + (rnd(h32(i, r, 62) % 40, 1, 71) - 0.5) * 0.12; b *= q; for (n = -8; n <= 8; n++) for (var m = 14; m < 40; m++) { q = M.pow((n * a - (k === 1 ? 5 : 1.5) - 1.7) / 3.2, 2) + M.pow((m - b + 1.6) / 5, 2); if (k !== 2 && q < 1) set(hot, x * 2 + n, -m, t(C.fire, 0.80 - 0.32 * q, n, m, 0.2)); } }
        if (!r && k === 3) for (n = -7; n <= 7; n++) for (b = 14; b < 21 + (n & 1); b++) if (l.img.d[(-b - l.oy) * l.w + x * 2 + n - l.ox] === C.clay[1]) set(hot, x * 2 + n, -b, t(C.fire, 0.66, n, b));     // the hollow one is a lamp
        if (!r && k !== 3) { a = x * 2 + (n & 1 ? 2 : -3); for (b = 5; b < 13; b++) { if (rnd(i, b, 77) < 0.45) a += rnd(i, b, 78) < 0.5 ? 1 : -1; set(hot, a, -b, t(C.fire, 0.56 - b * 0.012, a, b)); } }
        yield;
      }
      yield* each(l, function (X, Y, old) {                      // the slab
        var y = Y / 2 - y0, x = X / 2, v, e = abs(x - 90); if (y < 0 || y > (r ? 4 : 7)) return;
        v = 0.36 + (f3(x * 0.1, y * 0.5, 81) - 0.5) * 0.26; if (y < 1) v += 0.17; else if (y < 1.6) v -= 0.14; if (y > 5.6) v = 0.40 + 0.3 * gau(e, 44); else if (y > 5) v -= 0.1; if (wrap(x + 13, 41) < 0.6) v -= 0.16; if (n2(x * 0.3, 2, 83) > 0.75 && y < 2) v -= 0.16;
        if (!r && y > 5 && y > 5.4 + 1.6 * n2(x * 0.4, 0, 85)) return 0;
        if (r) v *= 0.6; return t(y > 5.4 ? C.warm : C.wall[e < 60 && !r ? 2 : 1], v, X, Y);
      }, undefined, y0 * 2, undefined, y0 * 2 + 16);
    }
    yield* each(l, function (X, Y, old) { var x = wrap(X / 2 - 90 + 30.5, 61) - 30.5 - 0, e = abs(X / 2 - 90), k = abs(abs(x) - 30.5); if (k < 3 && Y < 0 && Y > -80 && e > 10) return k > 2.5 ? C.cool[1] : t(C.cool, 0.34 - 0.10 * k + (n2(X * 0.2, Y * 0.06, 87) - 0.5) * 0.2, X, Y); }, undefined, -80, undefined, 0);
    T.gal = bake(l); yield; T.galH = bake(hot); yield;
    T.mine = []; for (i = 0; i < 4; i++) { l = spr(-17, -50, 17, 2); doll(l, 0, 0, 0, 'cela', 3, 1, 1, ['h3', 'h2', 'h1', null][i]); T.mine.push(bake(l)); }
    yield;
  }

  // ---------------------------------------------------------------- the irons. Each is one relief, seen in four heats
  // value of a pixel 0..1 (-1 = nothing); x from the middle, y down from the ring, in fine pixels
  function eye(x, y) { var d = M.sqrt(x * x + y * y); return d < 1.6 || d > 3.6 ? -1 : 0.62 - x * 0.08 - y * 0.05; }
  var IRON = {
    S: { w: 11, h: 62, f: function (x, y) {
      var a = abs(x), w; if (y < 4) return eye(x, y);
      if (y < 7) return a < 2.6 ? 0.6 - x * 0.12 : -1;           // pommel, grip, cross, blade
      if (y < 17) return a < 1.8 ? (y % 3 < 1 ? 0.18 : 0.44) - x * 0.1 : -1;
      if (y < 21) return a < 8.6 - (y > 19 ? 1 : 0) ? (y < 18 ? 0.85 : y > 19.5 ? 0.25 : 0.55) + (a > 7 ? 0.1 : 0) : -1;
      w = y < 50 ? 3.8 - (y - 21) * 0.022 : 3.2 * (61 - y) / 11; if (a > w) return -1; if (a < 0.8 && y < 46) return 0.22; return x < 0 ? (a > w - 1.2 ? 1 : 0.72) : a > w - 1.2 ? 0.62 : 0.42; } },
    G: { w: 17, h: 52, f: function (x, y) {
      var a = abs(x), w, e; if (y < 5) return eye(x, y);
      if (y < 9) return a < 2 ? 0.5 : -1; y -= 9; if (y > 42) return -1;
      w = y < 17 ? 15.6 - (y < 2 ? (2 - y) * 0.6 : 0) : 15.6 * M.sqrt(cl(1 - M.pow((y - 17) / 25, 1.9))); if (a > w) return -1; e = min(w - a, y + 0.6);
      if (e < 2.4) return x < 0 || y < 2 ? (e < 1.2 ? 1 : 0.8) : e < 1.2 ? 0.6 : 0.42; if (e < 3.4) return 0.12;
      if (a < 2.4 || abs(y - 13) < 2.4) { if (M.hypot(x, y - 13) < 4.6) return 0.92 - (x + y - 13) * 0.06; return a < 2.4 && abs(y - 13) >= 2.4 ? (x < -1 ? 0.95 : x > 1 ? 0.5 : 0.72) : y < 12.4 ? 0.95 : y > 14 ? 0.5 : 0.72; }
      if (M.hypot(x, y - 13) < 5.6) return 0.14; return 0.36 - x * 0.010 - (y - 14) * 0.006; } },
    F: { w: 11, h: 44, f: function (x, y) {
      var a = abs(x), w, c; if (y < 4) return eye(x, y);
      if (y < 12) return a < 1.7 ? (y % 3 < 1 ? 0.18 : 0.5) : -1;
      if (y < 16) { c = 12.6 + a * a * 0.05; return a < 7.4 && y > c - 0.8 && y < c + 1.8 ? 0.8 - (y - c) * 0.22 : a < 2 ? 0.5 : -1; }
      c = sin((y - 15) * 0.36) * 2.3 * (1 - (y - 15) / 60); w = 3.5 * (1 - M.pow((y - 15) / 29, 2.2)); a = x - c; if (abs(a) > w) return -1; return a < -w + 1.2 ? 1 : a < -0.2 ? 0.74 : a > w - 1 ? 0.6 : 0.38; } }
  };
  function* ironsOf() {
    var k, h, q, l, o, X, Y, v;
    T.iron = {};
    for (k in IRON) { q = IRON[k]; T.iron[k] = []; for (h = 0; h < 4; h++) {
      l = spr(-q.w - 2, -5, q.w + 3, q.h + 3);
      for (Y = -4; Y <= q.h; Y++) for (X = -q.w; X <= q.w; X++) { v = q.f(X, Y); if (v >= 0) set(l, X, Y, t(C['h' + h], 0.08 + v * 0.9 + (n2(X * 0.3, Y * 0.3, 90 + h) - 0.5) * (h ? 0.16 : 0.22), X, Y, 0.3)); }
      o = Pix.outline(l.img, h > 2 ? C.fire[11] : h > 1 ? C.fire[7] : C.cool[0]); if (h < 2) o = Pix.outline(o, C.cool[0]); l.img = o; T.iron[k].push(bake(l)); yield;
    } }
    T.halo = [];                                                 // the air around a hot one: red, orange, white
    for (h = 0; h < 3; h++) { l = spr(-46, -46, 46, 46); o = C[['glow1', 'glow', 'glow3'][h]]; v = [26, 36, 45][h];
      yield* each(l, function (X, Y) { var d = 1 - M.hypot(X, Y) / v; return d > 0 ? o[min(o.length - 1, M.floor(d * d * 1.5 * o.length))] : 0; }); T.halo.push(bake(l)); }
    yield;
  }
  var RK = { took: [null, null, null, null, null, null], back: [-9, -9, -9, -9, -9, -9], was: [0, 0, 0, 0, 0, 0], none: { S: 0, G: 0, F: 0 } };
  function rackX(i, by) { return IX[i] + (i < 3 ? -1 : 1) * (by > -92 ? 6 : 0); }
  function smoke(g, x, y, r, k) { var s = T.puff[k]; if (s && s.cv && r > 0.4) g.drawImage(s.cv, half(x - r), half(y - r), half(r * 2), half(r * 2)); }
  function rack(g, tm, cx, y0, by, o) {
    var i, m, h, l, f, x, y, s, q, n, jolt = num(o.jolt), sx, own, gone, z, mid;
    for (i = 0; i < 6; i++) {                                    // first the glow, so that no iron lies under another's
      own = i < 3; m = KEY[i % 3]; h = num(((own ? o.heatP : o.heatR) || RK.none)[m]); if (h < 0.98 || (own ? o.tookP : o.tookR) === m) continue;
      n = h > 2.98 ? 2 : h > 1.98 ? 1 : 0; g.globalAlpha = n > 1 ? 0.88 + 0.12 * sin(tm * 17 + i * 2) : 0.8 + 0.1 * sin(tm * 3 + i); at(g, T.halo[n], rackX(i, by) - cx * PX, y0 + (m === 'F' ? 25 : 28)); g.globalAlpha = 1;
    }
    for (i = 0; i < 6; i++) {
      own = i < 3; m = KEY[i % 3]; h = clamp(num(((own ? o.heatP : o.heatR) || RK.none)[m]), 0, 3); gone = (own ? o.tookP : o.tookR) === m;
      if (RK.took[i] && !gone) RK.back[i] = tm; RK.took[i] = gone; if (h < RK.was[i] - 0.001 && tm - RK.back[i] > 1) RK.back[i] = tm; RK.was[i] = h; if (tm < RK.back[i]) RK.back[i] = -9;
      sx = sin(tm * (1.1 + i * 0.13) + i * 2) * (0.7 + jolt * 3.4) + (h > 2.6 ? sin(tm * 31 + i) * 0.3 : 0);
      x = rackX(i, by) - cx * PX; y = y0 + 6; n = i % 3 === 1 ? 7 : 6; if (x < -24 || x > 204) continue;
      rect(g, x - 2.5, y - 2, 5, 3, HX.ch[0]); rect(g, x - 2, y - 1.5, 4, 1, HX.ch[2]);
      for (q = 0; q < n; q++) { l = x + sx * q / 11; z = y + 1 + q * 1.5; if (q & 1) { rect(g, l - 0.5, z - 0.5, 1, 2.5, HX.ch[0]); rect(g, l - 0.5, z, 0.5, 1.5, HX.ch[3]); } else { rect(g, l - 1.5, z - 0.5, 3, 2.5, HX.ch[0]); rect(g, l - 1, z, 0.5, 1.5, HX.ch[3]); rect(g, l + 0.5, z, 0.5, 1.5, HX.ch[2]); } }
      x += sx * n / 11; y += n * 1.5 + 1;
      if (gone) { rect(g, x - 0.5, y, 1, 3, HX.ch[3]); rect(g, x, y + 3, 2, 1, HX.ch[3]); rect(g, x + 1.5, y + 2, 1, 1, HX.ch[2]); continue; }        // an empty hook: the iron is in somebody's hand
      l = M.floor(h + 0.02); f = h - l; s = T.iron[m][l]; if (!s.cv) continue; y += 1.5; x += sx * 0.4; mid = s.h / 4;
      at(g, s, x, y);
      if (f > 0.04 && l < 3) { n = M.round(s.h * f); if (n > 0) { q = T.iron[m][l + 1].cv; g.drawImage(q, 0, s.h - n, s.w, n, half(x + s.ox / 2), half(y + s.oy / 2) + (s.h - n) / 2, s.w / 2, n / 2); } }      // the heat climbs from the point
      if (l > 2) {                                               // white: it spits, and it drips
        for (n = 0; n < 6; n++) { q = wrap(tm * (1.1 + n * 0.17) + n * 0.37 + i * 0.21, 1); z = n * 1.047 + i + M.floor(tm * (1.1 + n * 0.17) + n * 0.37 + i * 0.21) * 2.4; rect(g, x + M.cos(z) * (8 + q * 9), y + mid + sin(z) * (8 + q * 9), q < 0.5 ? 1 : 0.5, q < 0.5 ? 1 : 0.5, HX.fire[q < 0.4 ? 4 : q < 0.7 ? 3 : 2]); }
        for (n = 0; n < 2; n++) { q = wrap(tm * (0.8 + n * 0.23) + n * 0.5 + i * 0.21, 1); rect(g, x + (n ? 1 : -0.5), y + s.h / 2 - 3 + q * q * 34, 1, q < 0.4 ? 2.5 : 1, HX.fire[q < 0.3 ? 4 : q < 0.6 ? 3 : 2]); }
      }
      q = tm - RK.back[i];
      if (q >= 0 && q < 0.5) for (n = 0; n < 7; n++) { f = q * 2.8 - n * 0.07; if (f > 0 && f < 1) { g.globalAlpha = f < 0.6 ? 0.7 : (1 - f) * 1.7; smoke(g, x + sin(n * 2.4) * (3 + f * 8), y + 4 - f * 24 - n, 1.5 + 4 * f * (1.7 - f), n % 3); g.globalAlpha = 1; } }      // quenched
    }
  }

  // ---------------------------------------------------------------- the split
  var CR = [[88, -64, 3], [96, -79, 5], [83, -95, 6], [92, -111, 8], [74, -127, 10], [86, -145, 13], [70, -165, 17], [76, -192, 24]];
  var CB = [[[84, -97, 3], [66, -92, 2.4], [52, -106, 2], [30, -110, 1.5], [8, -124, 0.7]], [[80, -126, 4], [104, -134, 3], [120, -150, 2.6], [150, -152, 1.6], [186, -176, 0.6]], [[64, -40, 2], [58, -48, 1.8], [60, -57, 1.5], [49, -66, 1.2], [50, -76, 0.6]], [[116, -28, 2], [123, -38, 1.8], [120, -47, 1.5], [131, -60, 1.2], [128, -74, 0.6]]];
  function crackAt(x, y) {                                       // distance to the nearest crack, less its half width there
    var m = 99, k, i, q, a, b, u, d, dx, dy; x += (n2(y * 0.45, 3, 95) - 0.5) * 5 + (n2(y * 1.6, x * 0.3, 96) - 0.5) * 1.6; y += (n2(x * 0.4, 7, 97) - 0.5) * 4;
    for (k = 0; k < 5; k++) for (q = k ? CB[k - 1] : CR, i = 0; i < q.length - 1; i++) { a = q[i]; b = q[i + 1]; dx = b[0] - a[0]; dy = b[1] - a[1]; u = cl(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); d = M.hypot(x - a[0] - dx * u, y - a[1] - dy * u) - (a[2] + (b[2] - a[2]) * u) / 2; if (d < m) m = d; }
    return m;
  }
  function* split() {
    var l = lay(PX, -UP, -26, -4, 190);
    yield* each(l, function (X, Y) {
      var x = X / 2, y = Y / 2, d, s; if (arch(x - 90, y) > -1) return 0; if (y > -62 && abs(x - 90) > 48 || y < -120 && (x < 6 || x > 188)) return 0;
      d = crackAt(x, y); if (d > 9) return 0;
      if (d < 0) { s = -d; return t(C.fire, 0.50 + 0.40 * sm(0, 4.5, s) + 0.14 * (f3(x * 0.2, y * 0.2, 98) - 0.5), X, Y); }
      if (d < 0.6) return C.fire[7]; if (abs(x - 88) > 26 && d > 4) return 0; return C.glow[M.floor(4.6 * M.pow(1 - d / 9, 1.6))];
    });
    T.crack = bake(l); yield;
  }

  // ---------------------------------------------------------------- the anvil, the door, what lies in front, smoke
  function* things() {
    var l = spr(-30, -2, 30, 27), k;
    yield* each(l, function (X, Y) {                             // a horn to the left, a step to the right, a waist, a foot
      var y = Y, x = X, w, v; if (y < 0 || y > 25) return 0;
      if (y < 9) { if (x < -14) { w = 5 * (1 - (-14 - x) / 14.5); if (y > w + 0.6 || w <= 0.2) return 0; return t(C.iron, y < 1.4 ? 0.9 : 0.5 - y * 0.05, X, Y); } if (x > 24 - (y > 5 ? (y - 5) * 2 : 0)) return 0; v = y < 1.5 ? 0.92 : y < 2.5 ? 0.6 : 0.42 - y * 0.02; if (x > 18 && y < 2) return y < 0.6 ? 0 : t(C.iron, 0.5, X, Y); if (abs(x - 20) < 1.2 && y < 3) v = 0.05; return t(C.iron, v + (n2(x * 0.3, y * 0.3, 101) - 0.5) * 0.2, X, Y); }
      w = y < 18 ? 9 + 5 * M.pow((13.5 - y) / 4.5, 2) * 0.6 : 13 + (y - 18) * 0.7; if (y > 20 && y < 25) w = 18; if (abs(x - 2) > w || y > 24) return 0; v = 0.34 - (x - 2) / w * 0.16; if (abs(abs(x - 2) - w) < 1.3) v += x < 2 ? 0.26 : 0.10; if (y > 20 && y < 21.4) v += 0.22; if (y > 23) v -= 0.14; if (y > 21 && abs(x - 2) < 7) return t(C.iron, 0.10, X, Y); return t(C.iron, v + (n2(x * 0.3, y * 0.3, 102) - 0.5) * 0.16, X, Y);
    });
    T.anvil = bake(l);
    l = spr(-MW * 2 - 6, MTOP * 2 - 6, MW * 2 + 6, SILL * 2 + 2);
    yield* each(l, function (X, Y) {                             // plate, straps, rivets, and a slot to look through
      var x = X / 2, y = Y / 2, a = arch(x, y), v, k, d; if (a < -2.5) return 0; k = wrap(y + 4, 17);
      if (abs(y + 43) < 2.4 && abs(x) < 9) return abs(y + 43) > 1.7 || abs(abs(x) % 3.4 - 1.7) < 0.35 ? C.iron[0] : t(C.fire, 0.72, X, Y);
      v = 0.30 + (f3(x * 0.12, y * 0.12, 104) - 0.5) * 0.36; if (a < 1.2) v += 0.2; else if (a < 2.2) v -= 0.16; if (abs(x) < 0.4) v -= 0.2;
      if (k < 5) { v = 0.44 + (k < 0.8 ? 0.26 : k > 4.2 ? -0.24 : 0) + (f3(x * 0.2, y * 0.2, 105) - 0.5) * 0.2; d = M.hypot(wrap(x + 4, 8) - 4, k - 2.5); if (d < 1.4) v = d < 0.9 ? 0.86 : 0.12; } else if (k < 6) v -= 0.12;
      return t(v > 0.3 && f3(x * 0.1 + 5, y * 0.14, 107) > 0.58 ? C.warm : C.iron, v * 0.85, X, Y);
    });
    T.door = bake(l);
    l = lay(1.32, 14, 50);                                       // broken ones, swept to the front: near, dark, out of focus
    yield* each(l, function (X, Y) {
      var x = X / 2, y = Y / 2, h = 60, i, a, d, r, c, v; a = min(x + 34, 214 - x);
      for (i = 0; i < 9; i++) { c = [-92, -60, -30, -6, 14, 166, 187, 214, 248][i]; r = [13, 17, 12, 15, 10, 11, 16, 13, 18][i]; d = (x - c) / r; if (abs(d) < 1) h = min(h, [22, 17, 26, 23, 31, 30, 21, 26, 16][i] + (1 - M.sqrt(1 - d * d)) * r * 1.2 + (i % 3 === 1 ? 4 * sm(-0.1, 0.1, sin(x * 0.8)) : 0)); }
      h = min(h, 38 + 6 * n2(x * 0.1, 3, 110) - (abs(x - 90) > 76 ? 4 : -9)); if (y < h) return 0; v = 0.16 - (y - h) * 0.012 + (y - h < 1.6 ? 0.34 * gau(x - 90, 110) : 0); return t(C.warm, v, X, Y);
    });
    T.near = bake(l, 1); yield;
    l = spr(-14, 0, 14, 150); for (k = 0; k < 9; k++) yield* each(l, function (X, Y, old) { var y = Y - 9 - k * 17, d = k & 1 ? M.hypot(X * 2.6, y) : M.hypot(X, y * 0.72); if (k & 1 ? abs(X) < 2.6 && abs(y) < 11 : d < 8 && d > 4.2) return t(C.warm, 0.14 - X * 0.015, X, Y); }, -14, k * 17 - 4, 14, k * 17 + 22);
    T.chain = bake(l, 1); yield;
    T.puff = [];
    for (k = 0; k < 3; k++) { l = spr(-20, -20, 20, 20); yield* each(l, function (X, Y) { var a = M.atan2(Y, X), r = 16 + 3 * sin(a * 3 + k * 2) + 2 * sin(a * 5 + k), d = M.hypot(X, Y) / r; return d > 1 ? 0 : t(C.puff, 0.55 - Y * 0.022 + X * 0.006 - 0.15 * d * d + (n2(X * 0.16, Y * 0.16, 112 + k) - 0.5) * 0.4, X, Y, 0.2); }); T.puff.push(bake(l)); }
    yield;
  }

  // ---------------------------------------------------------------- build
  function* build() {
    var l;
    colours(); hexes(); yield;
    yield* things(); yield* ironsOf(); yield* arches(); yield* flames();
    l = lay(PX, -UP, 1); yield* each(l, wallPx); T.wall = bake(l); yield;
    yield* floors(); yield* gallery(); yield* split();
  }
  function now() { return typeof performance !== 'undefined' ? performance.now() : 0; }
  function warm(ms) { var end; if (ready) return true; if (!job) job = build(); end = now() + ms; for (;;) { if (job.next().done) { ready = true; job = null; return true; } if (ms < 1e8 && now() >= end) return false; } }
  function prime() { warm(1e9); }

  // ---------------------------------------------------------------- hot steel: whoever is moving holds the iron he took, in its colour
  // The live body is laid out through a map of colours (a.map7, rig7.js): its steel, and only its steel, is changed.
  var MAPS = null;
  function maps() {
    var P = R.Pal.R7, e = P.ember, g = P.gold[5], w = P.bone[5], Q = [[P.steel[0], P.steel[0], P.steel[1], P.steel[1], P.steel[2], P.steel[3]], [e[0], e[0], e[1], e[1], e[2], e[2]], [e[1], e[1], e[2], e[3], e[3], e[4]], [e[3], e[3], e[4], g, w, w]], h, i, m;
    MAPS = []; for (h = 0; h < 4; h++) { m = []; for (i = 0; i < 256; i++) m[i] = i; for (i = 0; i < 6; i++) m[P.steel[i]] = Q[h][i]; MAPS.push(m); }
  }
  function steel(a, hot) {
    var m; if (!a || !R.Pal.R7) return; if (!MAPS) maps(); m = hot >= 0 ? MAPS[clamp(M.round(hot), 0, 3)] : null;
    if (a.map7 !== m) { a.map7 = m; if (a.rig7) a.rig7.mode = ''; }
  }
  // what drips from the blade: the points it passed, cooling as they fall
  var DN = 40, dp = [], di = 0, dt0 = -9; while (dp.length < DN) dp.push({ t: -9, x: 0, y: 0, v: 0, h: 0 });
  function drip(a, hot, tm, k) {
    var s, q; if (!a || a.hidden || !(hot >= 1.5) || !a.rig7 || !R.Rig7) return; s = a.rig7; if (!(s.hn > 0) || (M.floor(tm * 60) + k) % (hot > 2.5 ? 2 : 4)) return;
    q = dp[di = (di + 1) % DN]; q.t = tm; q.x = a.x + (a.flip ? -1 : 1) * (14 + 26 * rnd(di, M.floor(tm * 60), 121)); q.y = a.y - 22 - 22 * rnd(di, M.floor(tm * 60), 122); q.v = a.vx * 0.12; q.h = hot;
  }

  // ---------------------------------------------------------------- a body that has been fired: hot glass, then glazed clay, then pieces
  // o.clay = { a: the actor, k: 0 white hot .. 3 fired, cr: 0..1 cracks, br: 0..1 pieces }. Made of the actor's own frame.
  var LUM = null, CLAY = null, CC = { key: '', cv: [], ox: 0, oy: 0, crack: null, bits: null };
  function frameOf(a) {
    var d = a.def, q = a.t, n = a.f1 - a.f0 + 1, F = R.Art.frameAt;
    if (a.seg > 0) return a.f0 + min(n - 1, M.floor(n * q / (a.seg * 1000)));
    if (q < d.total) return F(d, q);
    if (d.loopFrom && d.tail > 0) return F(d, d.total - d.tail + (q - d.total) % d.tail);
    return d.loop ? F(d, q % d.total) : d.n - 1;
  }
  function pix(w, h, d, f) {                                     // indices of R.Pal -> a canvas; f(c, x, y) may change them, 0 = nothing
    var cv, g, id, u, x, y, c, k; if (typeof document === 'undefined') return null; cv = document.createElement('canvas'); cv.width = max(1, w); cv.height = max(1, h); g = cv.getContext('2d'); id = g.createImageData(cv.width, cv.height); u = id.data;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { c = f(d[y * w + x], x, y); if (!c) continue; k = (y * w + x) * 4; c = R.Pal.rgb[c]; u[k] = c[0]; u[k + 1] = c[1]; u[k + 2] = c[2]; u[k + 3] = 255; }
    g.putImageData(id, 0, 0); return cv;
  }
  var CK = [[0, 0, 5, -12], [5, -12, 1, -23], [1, -23, 9, -36], [9, -36, 4, -52], [5, -12, 14, -17], [1, -23, -9, -28], [-9, -28, -12, -42], [9, -36, 17, -43], [0, 0, -9, -9], [4, -52, 10, -62], [-9, -28, -18, -24], [1, -23, 2, -40], [2, -40, -5, -50]];
  function fired(a) {
    var P = R.Pal.R7, e = P.ember, f = frameOf(a), key = a.who + a.clip + f + (a.flip ? 1 : 0) + (a.mask || ''), im, i, k, n, w, h, d, sx, sy, x, y, b, q, own, hd;
    if (CC.key === key) return CC;
    if (!LUM) { LUM = []; for (i = 1; i < R.Pal.rgb.length; i++) { q = R.Pal.rgb[i]; LUM[i] = M.pow((q[0] * 0.3 + q[1] * 0.59 + q[2] * 0.11) / 255, 0.62); }
      CLAY = [[e[2], e[3], e[4], e[4], P.gold[5], P.gold[5], P.bone[5]], [e[2], e[3], e[3], e[4], e[4], P.gold[5], P.gold[5]], [e[0], e[1], e[1], e[2], e[2], e[3], e[4]], [P.night[0], P.patina[0], P.patina[1], P.patina[1], P.patina[2], P.patina[3], P.steel[5]]]; }
    im = R.Art.frameImg(a.who, a.clip, f, a.mask || undefined); w = im.w; h = im.h; hd = im.ox !== undefined; d = im.d; if (a.flip) d = Pix.flipX(im).d;
    CC.key = key; CC.w = w; CC.h = h; CC.s = hd ? 2 : 1; CC.ox = hd ? (a.flip ? -im.ox - w : im.ox) : -(w >> 1); CC.oy = hd ? im.oy : -h; CC.cv = [];
    for (k = 0; k < 4; k++) CC.cv.push(pix(w, h, d, function (c, X, Y) { return c ? CLAY[k][min(6, M.floor(LUM[c] * 7.4 + (k > 2 ? n2(X * 0.5, Y * 0.12, 131) * 1.4 - 0.4 : 0)))] : 0; }));
    b = new Uint8Array(w * h);                                   // the cracks, only where there is body
    for (i = 0; i < CK.length; i++) { q = CK[i]; n = 40; for (k = 0; k <= n; k++) { x = M.round((q[0] + (q[2] - q[0]) * k / n) * CC.s - CC.ox + (n2(k * 0.3, i, 133) - 0.5) * 5); y = M.round((q[1] + (q[3] - q[1]) * k / n) * CC.s - CC.oy); if (x >= 0 && y >= 0 && x < w && y < h && d[y * w + x]) b[y * w + x] = 1; } }
    CC.crack = pix(w, h, b, function (c) { return c ? P.night[0] : 0; });
    // the pieces: every pixel belongs to the nearest of a handful of points
    n = 30; sx = []; sy = []; CC.bits = []; for (i = 0; i < n * 9 && sx.length < n; i++) { x = M.floor(rnd(i, 1, 135) * w); y = M.floor(rnd(i, 2, 135) * h); if (d[y * w + x]) { sx.push(x); sy.push(y); CC.bits.push({ x0: w, y0: h, x1: -1, y1: -1, cv: null }); } }
    own = new Int8Array(w * h).fill(-1);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (d[y * w + x]) { k = 0; q = 1e9; for (i = 0; i < sx.length; i++) { n = abs(x - sx[i]) + abs(y - sy[i]) + 0.4 * max(abs(x - sx[i]), abs(y - sy[i])); if (n < q) { q = n; k = i; } } own[y * w + x] = k; i = CC.bits[k]; i.x0 = min(i.x0, x); i.x1 = max(i.x1, x); i.y0 = min(i.y0, y); i.y1 = max(i.y1, y); }
    for (k = 0; k < CC.bits.length; k++) { i = CC.bits[k]; if (i.x1 < i.x0) continue; (function (i, k) { var W = i.x1 - i.x0 + 1, H = i.y1 - i.y0 + 1; i.cv = pix(W, H, new Uint8Array(W * H), function (c, X, Y) { var o = (Y + i.y0) * w + X + i.x0; if (own[o] !== k) return 0; return own[o - 1] !== k || own[o - w] !== k ? P.wood[4] : own[o + 1] !== k || own[o + w] !== k ? P.wood[1] : b[o] ? P.night[0] : CLAY[3][min(6, M.floor(LUM[d[o]] * 7.4))]; }); })(i, k); }
    return CC;
  }
  function body(g, c, cx, fy) {
    var a = c.a, q = fired(a), k = clamp(M.floor(c.k), 0, 3), x = a.x - cx, y = fy + a.y, s = q.s, br = num(c.br), i, n, b, u, v, z, X, Y, r, H;
    if (!q.cv[k]) return;
    if (!(br > 0)) {
      X = half(x + q.ox / s); Y = half(y + q.oy / s); g.drawImage(q.cv[k], X, Y, q.w / s, q.h / s);
      u = c.k - k; if (k < 3 && u > 0.02) { n = M.round(q.h * u); if (n > 0) g.drawImage(q.cv[k + 1], 0, 0, q.w, n, X, Y, q.w / s, n / s); }                    // it cools from the head down
      n = M.round(q.h * num(c.cr)); if (n > 0) g.drawImage(q.crack, 0, q.h - n, q.w, n, X, Y + (q.h - n) / s, q.w / s, n / s);
      return;
    }
    for (i = 0; i < q.bits.length; i++) {                        // every piece its own way down, and they stay where they fall
      b = q.bits[i]; if (!b.cv) continue; H = (b.y1 - b.y0) / s; X = (b.x0 + b.x1) / 2 / s + q.ox / s; Y = (b.y0 + b.y1) / 2 / s + q.oy / s;
      u = (rnd(i, 3, 91) - 0.5) * 80 + X * 1.8 + num(c.d) * 26; v = -40 - rnd(i, 4, 92) * 80 + Y * 0.8; z = br * 0.9; r = (rnd(i, 5, 93) - 0.5) * 9; n = Y + v * z + 330 * z * z;
      if (n > -H * 0.35 - 0.5) { n = -H * 0.35 - 0.5; z = (-v + M.sqrt(max(0, v * v + 1320 * (n - Y)))) / 660; r = M.round(r * z / 1.571) * 1.571; } else r *= z;
      g.save(); g.translate(half(x + X + u * z), half(y + n)); g.rotate(r); g.drawImage(b.cv, -b.cv.width / 2 / s, -b.cv.height / 2 / s, b.cv.width / s, b.cv.height / s); g.restore();
    }
  }
  // Somebody in the fire: a dark shape with a burning edge.
  function inside(g, w, mx, fy, tm) {
    var a = w.a, d = a.def, f = frameOf(a), row = d.kin7 || (d.kin7 = []), k = f * 2 + (a.flip ? 1 : 0), P = R.Pal.R7, im, q, D;
    if (row[k] === undefined) { im = R.Art.frameImg(a.who, a.clip, f); D = a.flip ? Pix.flipX(im).d : im.d; q = pix(im.w, im.h, D, function (c, x, y) { if (!c) return 0; var o = y * im.w + x; return !x || !D[o - 1] || x === im.w - 1 || !D[o + 1] || !y || !D[o - im.w] ? P.ember[4] : x < 2 || !D[o - 2] || !D[o + 2] ? P.ember[1] : y > im.h * 0.8 ? P.ember[0] : P.night[0]; });
      row[k] = q ? { cv: q, x: im.ox === undefined ? -im.w / 2 : (a.flip ? -im.ox - im.w : im.ox) / 2, y: im.ox === undefined ? -im.h : im.oy / 2, s: im.ox === undefined ? 1 : 2 } : null; }
    q = row[k]; if (q) { k = 0.86; g.drawImage(q.cv, half(mx + q.x * k + (M.floor(tm * 14) & 1) * 0.5), half(fy + SILL + 2 + q.y * k), q.cv.width / q.s * k, q.cv.height / q.s * k); }
  }

  // ---------------------------------------------------------------- the frame
  // it breathes: in, hold, out. 0..1
  function breath(tm) { return 0.5 + 0.5 * sin(tm * 1.25); }
  function shelf(o, fy) { return -clamp(M.round((fy - num(o.top)) / 1.42 - 20), 78, 100); }       // the slab comes down on small screens
  function bg(g, tm, cam, o) {
    var cx = clamp(num(cam && cam.x), -92, 92), fy = o.floorY - num(cam && cam.y), bot = o.bottom || fy + 44, turn = clamp(num(o.turn), 0, 1), low = clamp(num(o.low), 0, 1), dr = clamp(num(o.door), 0, 1), fl = num(o.flare), i, n, q, x, y, by, mx, s, b, w;
    prime(); o.cx = cx; mx = MX - cx * PX; by = shelf(o, fy); b = breath(tm);
    // the tunnel, from the far end
    g.save(); g.beginPath(); g.rect(half(mx - MW - 1), fy + MTOP - 1, MW * 2 + 2, SILL - MTOP + 2); g.clip();
    x = MX - cx * 0.42; rect(g, mx - MW - 1, fy + MTOP - 1, MW * 2 + 2, SILL - MTOP + 2, HX.fire[low > 0.3 ? 1 : 3]);
    if (low < 0.5) { n = 5 + b * 1.6 + min(fl, 1) * 1.5 + turn; g.fillStyle = HX.fire[4]; g.fillRect(half(x - n), half(fy + PV - n * 1.25), half(n * 2), half(n * 2.3)); }
    for (i = 4; i >= 0; i--) {
      x = MX - cx * TP[i]; at(g, T.arch[i], x, fy + PV); w = (0.5 + 0.5 * sin(tm * 1.25 + i * 0.75 + 0.4)); w = w * w * (1 - low) + fl * 0.35 + turn * 0.12; if (w > 0.04) { g.globalAlpha = min(1, w); at(g, T.archH[i], x, fy + PV); g.globalAlpha = 1; }
      if (low > 0) { g.globalAlpha = low * 0.42; rect(g, mx - MW - 1, fy + MTOP - 1, MW * 2 + 2, SILL - MTOP + 2, HX.dk); g.globalAlpha = 1; }
    }
    s = T.fire[M.floor(tm * (11 + turn * 4)) % FN]; n = clamp((1 - b) * 11 - fl * 12 - turn * 5 + low * 40, 0, 40);           // the flames sink and stand
    if (s.cv) { q = M.round(n * 2); i = s.h - q; if (i > 0) g.drawImage(s.cv, 0, 0, s.w, i, half(mx - s.w / 4), half(fy + SILL + 1 - i / 2), s.w / 2, i / 2); if (fl > 0.1) { g.globalAlpha = min(0.7, fl * 0.6); s = T.fire[M.floor(tm * 13 + 5) % FN]; g.drawImage(s.cv, half(mx - s.w / 4 - 2), half(fy + SILL - 20 - 26 * min(1, fl)), s.w / 2 + 4, FH + 8 + 14 * min(1, fl)); g.globalAlpha = 1; } }
    if (o.within) { inside(g, o.within, mx, fy, tm); s = T.fire[M.floor(tm * 12 + 3) % FN]; if (s.cv) g.drawImage(s.cv, 0, 0, s.w, s.h - 40, half(mx - s.w / 4), fy + SILL - s.h / 2 + 21, s.w / 2, s.h / 2 - 20); }
    g.restore();
    put(g, T.wall, cx, fy);
    if (turn > 0.02 && T.crack.cv) {                             // up from the crown, and wider as it goes
      s = T.crack; n = M.round(min(1, turn * 1.05) * s.h); g.globalAlpha = 0.86 + 0.14 * sin(tm * 4.3); g.drawImage(s.cv, 0, s.h - n, s.w, n, half(s.ox / 2 - cx * PX), fy + s.oy / 2 + (s.h - n) / 2, s.w / 2, n / 2); g.globalAlpha = 1;
      if (turn < 1) for (i = 0; i < 12; i++) { q = turn * 1.7 - rnd(i, 1, 81) * 0.6; if (q > 0 && q < 1) { x = mx - 26 + rnd(i, 2, 81) * 56 + (rnd(i, 3, 81) - 0.5) * 70 * q; y = fy - 150 + rnd(i, 4, 81) * 70 + q * q * 190; rect(g, x, y, 9, 5, HX.pit); rect(g, x + 0.5, y + 0.5, 8, 3, HX.fire[0]); } }
      for (i = 0; i < 14 && turn > 0.6; i++) { q = wrap(tm * (0.35 + (i % 4) * 0.08) + i * 0.137, 1); n = CR[1 + (i % 6)]; rect(g, mx + n[0] - 90 + sin(i * 7) * 5, fy + n[1] + q * q * 80, q < 0.4 ? 1 : 0.5, q < 0.5 ? 2.5 : 1, HX.fire[q < 0.4 ? 4 : q < 0.7 ? 3 : 2]); }
    }
    if (dr > 0 && T.door.cv) { s = T.door; n = M.round(s.h * dr); g.drawImage(s.cv, 0, s.h - n, s.w, n, half(mx + s.ox / 2), half(fy + s.oy / 2), s.w / 2, n / 2); }
    showFloor(g, T.floor[turn > 0.98 ? 1 : 0], cx, fy, bot); if (turn > 0.02 && turn <= 0.98) { g.globalAlpha = turn; showFloor(g, T.floor[1], cx, fy, bot); g.globalAlpha = 1; }
    put(g, T.gal, cx, fy + by); 
    if (turn > 0.05 && T.galH.cv) for (i = 0; i < 11; i++) {     // lit from the inside, each with its own flicker
      s = T.galH; q = (90 - 5.5 * STEP + i * STEP + 0) * 2 - s.ox; w = turn * (0.72 + 0.28 * sin(tm * (5 + i % 3 * 2.3) + i * 1.9)) * (M.floor(tm * 7 + i * 1.7) % 13 ? 1 : 0.2); x = half((q + s.ox) / 2 - cx * PX); if (x > 180 || x < -STEP) continue; g.globalAlpha = cl(w); g.drawImage(s.cv, q, 0, STEP * 2, s.h, x, fy + by + s.oy / 2, STEP, s.h / 2); g.globalAlpha = 1; }
    if (o.mine >= 0) { q = clamp(M.floor(o.mine), 0, 3); if (o.mine < 2) at(g, T.halo[2 - q], mx, fy + by - 13); at(g, T.mine[q], mx, fy + by); }
    rack(g, tm, cx, fy + by, by, o);
    x = 90 - cx;
    if (num(o.fall) < 1) { rect(g, x - 10, fy + 0.5, 22, 1.5, HX.pit); at(g, T.anvil, x, fy - 11 + num(o.ding)); q = clamp(num(o.anv), 0, 1); if (q > 0) { n = 11 * q; rect(g, x - 1 - n, fy - 11 + num(o.ding), n * 2 + 3, 1.5, HX.fire[q > 0.7 ? 4 : q > 0.4 ? 3 : 2]); rect(g, x - 1 - n * 0.7, fy - 9.5 + num(o.ding), n * 1.4 + 3, 1, HX.fire[q > 0.5 ? 2 : 1]); } }
    steel(o.you, o.hotP); steel(o.it, o.hotR); drip(o.you, o.hotP, tm, 0); drip(o.it, o.hotR, tm, 1);
  }

  function fg(g, tm, cam, o) {
    var cx = clamp(num(cam && cam.x), -92, 92), fy = o.floorY - num(cam && cam.y), i, q, x, y, n = 16 + M.round(num(o.turn) * 18 + num(o.flare) * 10), H = fy + 20, l, u, by = shelf(o, fy);
    prime();
    if (o.clay) body(g, o.clay, cx, fy);
    for (i = 0; i < DN; i++) { q = dp[i]; u = tm - q.t; if (u < 0 || u > 0.55) continue; y = min(-0.5, q.y + 30 * u + 230 * u * u); rect(g, q.x + q.v * u * 6 - cx, fy + y, u < 0.15 && q.h > 2 ? 1 : 0.5, u < 0.3 ? 1.5 : 0.5, HX.fire[u < 0.12 && q.h > 2 ? 4 : u < 0.25 ? 3 : 2]); }
    if (o.steam && o.steam.k > 0) for (i = 0; i < 24; i++) {      // a cloud off quenched steel: thick, then in rags
      q = o.steam.k * 1.4 - rnd(i, 1, 41) * 0.4; if (q <= 0 || q >= 1) continue;
      l = (6 + rnd(i, 2, 41) * 10) * sin(min(1, q * 1.5) * 1.57) * (0.7 + q * 0.6); x = o.steam.x - cx + (rnd(i, 3, 41) - 0.5) * (30 + 50 * q); y = fy - 6 - rnd(i, 4, 41) * 50 - q * 24;
      g.globalAlpha = q < 0.45 ? 0.84 : (1 - q) * 1.6; smoke(g, x, y, l, i % 3);
    }
    g.globalAlpha = 1;
    for (i = 0; i < n; i++) {                                     // embers
      q = wrap(rnd(i, 1, 51) + tm * (0.09 + rnd(i, 2, 51) * 0.14), 1); x = wrap(rnd(i, 3, 51) * 200 + sin(tm * 1.3 + i * 2) * 9 * q - cx * (0.8 + (i % 4) * 0.12), 200) - 10; y = H - q * (H + 6);
      rect(g, x, y, i % 6 ? 0.5 : 1, i % 6 ? 0.5 : 1, HX.fire[q < 0.3 ? 3 : q < 0.6 ? 2 : 1]);
    }
    put(g, T.near, cx, fy);
    for (i = 0; i < 2; i++) { x = (i ? 208 : -30) - cx * 1.32 + sin(tm * 0.8 + i * 2) * 1.2; if (x > -8 && x < 188) at(g, T.chain, x, fy - 176 + i * 9); }
  }

  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.kiln = { bg: bg, fg: fg, prime: prime, warm: warm };

  // ---------------------------------------------------------------- the light: the fire is the lamp, the irons are small ones
  function hottest(h, took) { var b = 0, i, v; for (i = 0; i < 3; i++) { v = num((h || RK.none)[KEY[i]]); if (KEY[i] !== took && v > b) b = v; } return b; }
  function where(h, took, by, off) { var i, x = 0, w = 0, v; for (i = 0; i < 3; i++) { if (KEY[i] === took) continue; v = num((h || RK.none)[KEY[i]]); v = v * v; x += rackX(i + off, by) * v; w += v; } return w ? x / w : rackX(1 + off, by); }
  function light(q, tm, cx, fy, o, st) {
    var L = R.Art.light6.lamp, f = R.Art.light6.flick(tm, 1), turn = cl(num(o.turn)), low = cl(num(o.low)) * 1.2, dr = cl(num(o.door)), fl = num(o.flare), b = breath(tm), k = max(0.06, 1 - low) * (1 - dr * 0.92), mx = MX - cx * PX, by = shelf(o, fy), a = hottest(o.heatP, o.tookP), e = hottest(o.heatR, o.tookR);
    q.amb = [0.62 - turn * 0.10 - low * 0.1, 0.62 - turn * 0.18 - low * 0.04, 0.86 - turn * 0.24]; q.body = [0.56, 0.52, 0.64]; q.sky = [0.13, 0.17, 0.30];
    L(mx, fy - 27, 116 + 18 * b + min(fl, 1.5) * 18 + turn * 20, (0.70 + 0.26 * b + min(fl, 1.2) * 0.16) * f * k, [1, 0.56, 0.24], true);
    L(90 - cx, fy + 5, 66 + b * 12, (0.5 + 0.2 * b + min(fl, 1.2) * 0.16 + turn * 0.1) * f * k, [1, 0.52, 0.22]);
    if (a > 1.4) L(where(o.heatP, o.tookP, by, 0) - cx * PX, fy + by + 28, 26 + a * 9, (a - 1) * 0.42, a > 2.6 ? [1, 0.80, 0.52] : [1, 0.45, 0.16], a > 2.6);
    if (e > 1.4) L(where(o.heatR, o.tookR, by, 3) - cx * PX, fy + by + 28, 26 + e * 9, (e - 1) * 0.42, e > 2.6 ? [1, 0.80, 0.52] : [1, 0.45, 0.16], e > 2.6);
    if (turn > 0.05) L(MX - 8 - cx * PX, fy - 118, 84, 0.6 * turn * f, [1, 0.45, 0.18]);
    if (o.you && o.hotP >= 1.5 && !o.you.hidden) L(o.you.x - cx + (o.you.flip ? -20 : 20), fy + o.you.y - 32, 44, 0.3 * o.hotP, [1, 0.6, 0.28], true);
    if (o.it && o.hotR >= 1.5 && !o.it.hidden) L(o.it.x - cx + (o.it.flip ? -20 : 20), fy + o.it.y - 32, 44, 0.3 * o.hotR, [1, 0.6, 0.28], true);
    if (o.mine >= 0 && o.mine < 3) L(mx, fy + by - 13, 50, 0.9 * (1 - o.mine / 3), [1, 0.6, 0.3]);
    q.ray = { x: mx, y: fy - 34, s: (0.26 + 0.12 * b + min(fl, 1) * 0.12 + turn * 0.12) * k, col: [1, 0.46, 0.18], len: 0.7 };
    q.haze = (0.35 + 0.2 * b + min(fl, 1) * 0.4 + turn * 0.4) * k; q.hazeY = fy - 74;
    q.fog = 0.26; q.fogC = [0.36, 0.17, 0.12]; q.fogH = 26; q.fogV = 4; q.lift = [0.014, 0.004, 0.018]; q.sat = 1.08; q.bloom = 0.62; q.wide = 0.42; q.knee = 0.66; q.vig = 0.62;
  }
  R.Art.LIGHT6 = R.Art.LIGHT6 || {}; R.Art.LIGHT6.kiln = light;
})(globalThis.RIVAL = globalThis.RIVAL || {});
