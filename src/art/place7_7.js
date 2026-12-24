// SHOW ME MY RIVAL - the seventh fight, place 7: THE LATE MIRROR (ART7.md). A hall of mirrors that goes on inside a mirror.
//
// The eye stands EYE units above the floor and looks at a wall of parallax 0.6. In its middle hangs a mirror as tall as a gate;
// what it holds is a corridor of the same mirror again and again (halls(): every pixel is a ray into a vaulted gallery), put
// together once a frame in one canvas (A.vc) so that, when the glass breaks, its pieces can show it out of step. Left and right
// hang six more, each in its own frame, carved as heights and lit from the end of the hall (carve()). The floor shows the
// picture above it once more: a small copy of the finished back, upside down, under half clear marble.
// o.k: the mirrors break one after another (CRACK), some panes fall (FALL), the pieces of the great one drift apart, and the
// one who stands in the fourth hall is each time a hall nearer.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, cos = M.cos, abs = M.abs, sqrt = M.sqrt, exp = M.exp, PI = M.PI, min = M.min, max = M.max, floor = M.floor;
  var Z = R.Art.paint7, Q = R.Pal.R7, cl = Z.cl, smooth = Z.smooth, mix = Z.mix, rnd = Z.rnd, half = Z.half, NO = -1e6;
  var EYE = 56, WP = 0.6, WY = -22.4, A = null, NT = null, hex = R.Pal.hex;            // WY: where the wall meets the floor
  var OW = 30, SPR = -26, OF = 33.6;                                                 // the great mirror from the eye: half width, spring of its arch, foot

  // ------------------------------------------------------------------------------------------------ noise, tones, canvases
  function noise() {                                                  // one tileable sheet of soft noise, 256 x 256
    var o, n, s, x, y, i, j, u, v, a = 0.5, lat, k, sum = new Float32Array(65536);
    for (o = 0, n = 8; o < 5; o++, n *= 2, a *= 0.55) {
      s = 256 / n; lat = new Float32Array(n * n); for (k = 0; k < n * n; k++) lat[k] = rnd(k, o, 97);
      for (y = 0; y < 256; y++) for (x = 0; x < 256; x++) {
        i = floor(x / s); j = floor(y / s); u = x / s - i; v = y / s - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        sum[y * 256 + x] += a * mix(mix(lat[j * n + i], lat[j * n + (i + 1) % n], u), mix(lat[(j + 1) % n * n + i], lat[(j + 1) % n * n + (i + 1) % n], u), v);
      }
    }
    for (k = 0; k < 65536; k++) sum[k] = cl((sum[k] / 1.056 - 0.5) * 1.7 + 0.5);
    return sum;
  }
  function nz(x, y) { return NT[((y & 255) << 8) | (x & 255)]; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // a ramp: palette colours (two in a list are mixed), with steps between them so that soft forms do not band
  function lut(list, steps) {
    var n = list.length - 1, o = new Uint8Array(768), i, k, f, u, a, b;
    function col(c) { if (typeof c === 'number') return R.Pal.rgb[c]; var p = R.Pal.rgb[c[0]], q = R.Pal.rgb[c[1]]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]; }
    for (i = 0; i < 256; i++) { f = M.round(i / 255 * n * steps) / steps; k = min(n - 1, floor(f)); u = f - k; a = col(list[k]); b = col(list[k + 1]); o[i * 3] = mix(a[0], b[0], u); o[i * 3 + 1] = mix(a[1], b[1], u); o[i * 3 + 2] = mix(a[2], b[2], u); }
    return o;
  }
  var pl = null, pv = 0, pa = 1;                                       // what a painter answers: ramp, tone, cover
  function sheet(w, h, f) {                                            // f(X, Y) in fine px
    var c = canvas(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data, x, y, i = 0, k;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++, i += 4) { pa = 1; f(x, y); if (pa > 0) { k = tone(pv, x, y); d[i] = pl[k]; d[i + 1] = pl[k + 1]; d[i + 2] = pl[k + 2]; d[i + 3] = pa * 255; } }
    g.putImageData(id, 0, 0); return c;
  }
  function tone(v, x, y) { v = v * 255 + (nz(x * 3 + 40, y * 3) - 0.5) * 9; return (v < 0 ? 0 : v > 255 ? 255 : v | 0) * 3; }
  function soft(w, h, q, f) {                                          // painted at 1/q and enlarged
    var s = sheet(M.ceil(w / q), M.ceil(h / q), function (x, y) { f((x + 0.5) * q, (y + 0.5) * q); }), c = canvas(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, w, h); return c;
  }
  var C = {};
  function ramps() {
    C.hall = lut([Q.night[0], [Q.night[0], Q.patina[0]], Q.patina[0], [Q.patina[1], Q.steel[1]], [Q.patina[2], Q.steel[2]], [Q.patina[3], Q.steel[3]], [Q.patina[3], Q.steel[4]], Q.steel[5]], 5);
    C.wall = lut([Q.night[0], [Q.night[0], Q.patina[0]], Q.patina[0], [Q.patina[1], Q.steel[1]], [Q.patina[2], Q.steel[2]]], 5);
    C.silver = lut([Q.night[0], [Q.stone[1], Q.teal[0]], Q.steel[1], Q.steel[2], [Q.steel[3], Q.patina[2]], Q.steel[4], Q.steel[5]], 4);
    C.gilt = lut([Q.night[0], Q.bronze[0], Q.bronze[1], Q.bronze[2], [Q.bronze[3], Q.patina[2]], Q.bronze[4], Q.gold[5]], 4);
    C.warm = lut([Q.bronze[1], Q.bronze[2], Q.gold[2], Q.gold[3], Q.gold[4]], 5);
    C.gold = lut([Q.gold[1], Q.gold[2], Q.gold[3], Q.gold[4], Q.gold[5]], 4);
    C.marb = lut([Q.night[0], [Q.night[0], Q.patina[0]], Q.patina[0], [Q.patina[1], Q.steel[1]], Q.steel[2], [Q.steel[3], Q.patina[2]], Q.steel[4]], 5);
    C.white = lut([Q.steel[3], Q.steel[4], Q.steel[5]], 4);
    C.black = lut([Q.night[0], Q.night[0], Q.teal[0]], 4);
  }

  // ------------------------------------------------------------------------------------------------ the hall inside the mirror
  // from the axis, in units at scale 1: walls at +-36, floor at OF, a vault that springs at -24 and rises 44
  var STEP = 0.6, NH = 5, S = []; for (var i0 = 0; i0 <= NH; i0++) S.push(1 / (1 + STEP * i0));
  function arch(x, y, s) {                                             // distance to the opening of frame s, > 0 inside it
    x = abs(x); y -= 0; var w = OW * s; if (y > SPR * s) return min(w - x, OF * s - y); y -= SPR * s; return w - sqrt(x * x + y * y);
  }
  var hs = 0, hk = 0;                                                  // scale and kind of what the ray meets: 0 wall 1 floor 2 vault
  function ray(x, y) {
    var a = abs(x) / 36, q = -y, s;
    if (y > 0 && y / OF > a) { hs = y / OF; hk = 1; return; }
    hs = a; hk = 0; if (q > 24 * a) { s = (-48 * q + sqrt(2304 * q * q + 5440 * (q * q + 1936 * a * a))) / 2720; if (q >= 24 * s) { hs = s; hk = 2; } }
  }
  function hallTone(x, y, X, Y) {                                      // sets pl, pv
    ray(x, y); var s = max(hs, 0.16), z = 1 / s, b = (z - 1) / STEP, i = min(NH - 1, floor(b)), q = b - i, u, v, h, n, e, near = cl(1 - (1 / S[NH] - z) / 3.2), L = near * near, m, d;
    pl = C.hall;
    if (hk === 1) {                                                    // checked marble, and the light lying along it
      u = x / s; n = (floor(u / 12 + 40.5) + floor(b * 4)) & 1; if (i === 2) n = 1 - n;
      pv = (n ? 0.1 : 0.2) + L * (n ? 0.3 : 0.42) + (nz(u * 4 + 9, z * 90) - 0.5) * 0.05;
      pv += exp(-u * u / 130) * (0.2 + 0.36 * near) + exp(-u * u / 14) * 0.14;
      if (min((u / 12 + 40.5) % 1, 1 - (u / 12 + 40.5) % 1) < 0.02 / s * 0.5) pv -= 0.06;
      if (i === 1 && u > -10 + (q - 0.3) * 34) { e = abs(q - 0.52 - (36 - u) * 0.002); d = 0.2 + (36 - u) * 0.003; if (e < d) { e = smooth(0, 0.09, d - e) * cl((u + 8) / 30); pv += 0.13 * e; } }
      return;
    }
    if (hk === 2) {                                                    // coffers
      u = M.atan2(x / s / 36, (-y / s - 24) / 44) / PI * 9 + 20.5; v = (b * 3) % 1; e = min(abs(u - floor(u) - 0.5), abs(v - 0.5));
      e = max(abs(u - floor(u) - 0.5), abs(v - 0.5)); pv = 0.07 + L * 0.42 + (e > 0.4 ? 0.07 * (0.4 + near) : e > 0.34 ? -0.04 : e < 0.12 ? 0.05 : 0); return;
    }
    h = y / s; pv = 0.1 + L * 0.4; u = (q - 0.5) / 0.34;
    if (i === 1 && x > 0) {                                            // the third hall: a door that stands open
      if (abs(u) < 0.62 && h > -30 && h < OF) { if (abs(u) > 0.52 || h < -27) { pv += 0.1; return; } pl = C.warm; pv = 0.42 + 0.4 * cl((h + 24) / 60) - abs(u - 0.1) * 0.25; if (u < -0.24) { pl = C.black; pv = 0.8; } return; }
      pv += h > 20 ? -0.03 : 0; return;
    }
    // a mirror on either side: its frame, then glass that has the light in it
    d = 1 - abs(u); m = h < -20 ? (h + 20) / 30 : h > 20 ? (20 - h) / 9 : 0; e = h < -20 ? 1 - sqrt(u * u + m * m) : min(d, (24 - h) / 40);
    if (e > 0.14) {
      v = 0.5 + 0.5 * (x > 0 ? u : u); pv = 0.17 + L * 0.42 + v * v * (0.18 + near * 0.3) + 0.1 * smooth(0.4, 0.62, (v * 0.9 + h * 0.012 + 3.1 * i) % 1) - 0.08 * smooth(-10, 24, h);
      if (e < 0.2) pv -= 0.1; if (abs(u) < 0.5 && h > 2 && x < 0) pv -= 0.03;
    } else if (e > -0.06) { pv += 0.13 + 0.12 * near + 0.09 * sin(h * 1.4) * (1 - near); if (e < -0.02) pv -= 0.14; }
    else { pv += abs(u) > 1.24 ? 0.05 : -0.03; if (h > 26) pv -= 0.04; if (abs(h + 24) < 1.6) pv += 0.09; }
  }
  var HL = [];                                                         // one layer a hall: its frame, and all that lies behind it
  function hallLayer(i) {
    var s = S[i], t = i ? 5.4 * s : 0, w = M.ceil((OW * s + t + (i ? 0 : 3)) * 2) * 2, y0 = floor((SPR * s - OW * s - t - (i ? 7 * s : 3)) * 2), y1 = M.ceil((OF * s + (i ? 1.2 * s : 2)) * 2), tilt = i === 3 ? 0.035 : 0;
    var cv = sheet(w, y1 - y0, function (X, Y) {
      var x = (X + 0.5 - w / 2) / 2, y = (Y + 0.5 + y0) / 2, d, u, a, k, nx, r;
      if (tilt) { a = x; x = a * cos(tilt) - y * sin(tilt); y = y * cos(tilt) + a * sin(tilt); }
      d = i ? arch(x, y, s) : 1;
      if (d <= 0) {                                                    // the carved frame, seen against the light
        u = -d / s; a = y > SPR * s ? y / s : M.atan2(x, -(y / s - SPR)) * 30; r = y < SPR * s ? sqrt(x * x + (y - SPR * s) * (y - SPR * s)) : 0;
        if (u > 5.4 && !(y < (SPR - OW - 4) * s && abs(x) < (7 - (u - 5.4) * 0.6) * s && u < 11.6)) { pa = 0; return; }
        if (y > OF * s) { pa = 0; return; }
        k = 1 - i / (NH + 1); pl = i & 1 ? C.gilt : C.silver;
        nx = y < SPR * s ? -(y - SPR * s) / (r || 1) : 0.3;
        pv = 0.16 + 0.1 * sin(u / 5.4 * PI) + 0.12 * sin(a * (i === 1 ? 1.5 : 1.05) + (u > 2.7 ? 1.6 : 0)) * (u > 1.2 && u < 4.4 ? 1 : 0) + 0.05 * nx + (u > 4.7 ? -0.08 : 0);
        if (u < 0.9) pv = 0.5 + 0.1 * (NH - i) / NH + 0.06 * nx;                 // the inner edge has the light on it
        else if (u < 1.35) pv = 0.05;
        if (u > 5.4) pv = 0.2 + 0.1 * sin(M.atan2(x, -(y - (SPR - OW - 4) * s)) * 9);
        return;
      }
      if (i === NH) {                                                  // the end: nothing but light
        a = abs(x) / (OW * s); u = (y / s + 56) / 90; pl = C.hall; pv = 1.02 - 0.2 * a * a * a - 0.16 * M.pow(cl(u), 3) - 0.1 * (1 - smooth(0, 0.8, d)); return;
      }
      hallTone(x, y, X, Y);
      if (i && d < 1.6 * s) pv -= 0.08;
    });
    HL[i] = { cv: cv, w: w / 2, h: (y1 - y0) / 2, x: -w / 4, y: y0 / 2, p: (1 - s) * 0.16 };
  }
  // The one who stands there, from behind. n fine pixels tall. Later he has begun to turn round.
  function man(n, face) {
    var w = M.ceil(n * 0.44) | 1, H = n + 2, T = [0, 0.014, 0.022, 0.044, 0.05, 0.062, 0.08, 0.062, 0.115, 0.044, 0.135, 0.034, 0.16, 0.04, 0.19, 0.095, 0.225, 0.138, 0.3, 0.148, 0.42, 0.146, 0.52, 0.15, 0.56, 0.142, 0.75, 0.15, 0.93, 0.168, 0.935, 0.085, 1, 0.09];
    return { w: w / 2, h: H / 2, cv: sheet(w, H, function (X, Y) {
      var y = (Y - 0.5) / n, x = (X + 0.5 - w / 2) / n, a, r = 0, k, lit, f;
      if (y < 0.17) x += 0.014; a = abs(x);                            // the head hangs a little to one side
      if (y < 0 || y > 1) { pa = 0; return; } for (k = 0; k < T.length - 2; k += 2) if (y >= T[k] && y <= T[k + 2]) r = mix(T[k + 1], T[k + 3], (y - T[k]) / (T[k + 2] - T[k]));
      if (a > r || (y > 0.935 && a < 0.022) || (!face && y > 0.33 && y < 0.5 && abs(x - 0.1) * n < 0.5)) { pa = 0; return; }
      pl = C.hall; lit = (r - a) * n < (n > 34 ? 1.1 : 0.9); pv = 0.03; f = abs(a - 0.098); if (y > 0.27 && y < 0.55 && f * n < 0.5) pv = 0.14; else if (y > 0.5 && abs(x) * n < 0.6) pv = 0.12; if (lit) pv = 0.42 - 0.22 * y; if (Y === 1) pv = 0.5;
      if (face && y > 0.03 && y < 0.115 && a < 0.044) { pv = 0.62 - x * 4 - (y - 0.03) * 2; if (abs(y - 0.066) < 0.013 && abs(a - 0.022) < 0.012) { pl = C.black; pv = 0; } }
    }) };
  }

  // ------------------------------------------------------------------------------------------------ carving: heights, then light
  var al = 1, mt = 0;                                                  // how light the thing is, and what it is made of
  var MAT;
  function carve(d, W, ox, oy, x0, y0, x1, y1, f) {                    // into RGBA bytes of a sheet W wide whose corner is (ox, oy); units
    var a = floor(x0 * 2) - ox * 2, b = M.ceil(x1 * 2) - ox * 2, c = floor(y0 * 2) - oy * 2, e = M.ceil(y1 * 2) - oy * 2, w = b - a, h = e - c, H = new Float32Array(w * h), B = new Float32Array(w * h), T = new Uint8Array(w * h), x, y, i, v, gx, gy, L, k, o, ao, lx, ly, X, Y, sp, wx, wy, dst, lt, j;
    for (y = 0, i = 0; y < h; y++) for (x = 0; x < w; x++, i++) { al = 1; mt = 0; H[i] = f((x + a) / 2 + ox + 0.25, (y + c) / 2 + oy + 0.25); B[i] = al; T[i] = mt; }
    function at(x, y, m) { var v; if (x < 0 || y < 0 || x >= w || y >= h) return m; v = H[y * w + x]; return v === NO ? m - 4 : v; }
    for (y = 0, i = 0; y < h; y++) for (x = 0; x < w; x++, i++) {
      v = H[i]; if (v === NO) continue;
      gx = (at(x + 1, y, v) - at(x - 1, y, v)) / 2; gy = (at(x, y + 1, v) - at(x, y - 1, v)) / 2; L = 1 / sqrt(1 + gx * gx + gy * gy);
      wx = (x + a) / 2 + ox - 90; wy = (y + c) / 2 + oy; dst = abs(wx); lx = wx > 0 ? -0.72 : 0.72; ly = -0.42;
      lt = 0.34 + 0.75 * exp(-max(0, dst - 30) / 52); lt *= 0.45 + 0.55 * smooth(-22, -80, wy); lt *= 1 - 0.5 * smooth(-104, -136, wy);
      o = max(0, (-gx * lx - gy * ly + 0.55) * L); sp = max(0, (-gx * lx * 0.6 - gy * ly * 0.7 + 0.86) * L * 0.92); sp = M.pow(sp, 14);
      ao = 0; for (j = 0; j < 8; j++) { k = j < 4 ? 2 : 6; ao += min(7, max(0, at(x + ((j & 3) === 0 ? k : (j & 3) === 1 ? -k : 0), y + ((j & 3) === 2 ? -k : (j & 3) === 3 ? k : 0), v) - v)); }
      ao = 1 / (1 + ao * 0.06); k = MAT[T[i]]; X = x + a; Y = y + c;
      o = (k.a + o * k.d * lt) * B[i] * ao + sp * k.s * lt * ao; k = tone(o, X, Y) ; lt = MAT[T[i]].l; j = (Y * W + X) * 4; d[j] = lt[k]; d[j + 1] = lt[k + 1]; d[j + 2] = lt[k + 2]; d[j + 3] = 255;
    }
  }

  // ------------------------------------------------------------------------------------------------ the wall and its six mirrors
  // centre x, half width, foot, spring, kind of head (0 round 1 ogee 2 basket 3 oval), carving, crest, metal
  var PANE = [
    { x: -66, w: 12, b: -33, s: -84, hd: 1, cv: 2, cr: 1, m: 1 }, { x: -20, w: 13, b: -33, s: -72, hd: 3, cv: 1, cr: 3, m: 0 }, { x: 26, w: 13, b: -32, s: -86, hd: 0, cv: 0, cr: 0, m: 0 },
    { x: 154, w: 13, b: -32, s: -84, hd: 1, cv: 1, cr: 2, m: 1 }, { x: 200, w: 13, b: -33, s: -88, hd: 2, cv: 2, cr: 0, m: 0 }, { x: 246, w: 12, b: -33, s: -72, hd: 3, cv: 0, cr: 1, m: 1 }
  ], CRACK = [0.55, 0.78, 0.12, 0.42, 0.66, 0.3], FALL = [0.8, 2, 0.7, 2, 0.9, 2], GREAT = 0.34;
  function top(q) { return q.hd === 3 ? -106 : q.hd === 1 ? q.s - q.w * 1.7 : q.hd === 2 ? q.s - q.w * 0.6 : q.s - q.w; }
  var an = 0;                                                          // how far along the frame
  function rim7(q, y) {                                                // half width of the glass at height y above the spring
    var h, u, a; if (q.hd === 3) { h = (q.b - 106) / 2; a = (q.b + 106) / 2; u = (y - h) / a; return u * u < 1 ? q.w * sqrt(1 - u * u) : 0; }
    if (y > q.s) return q.w; y = q.s - y; h = q.s - top(q); u = min(1, y / h);
    if (q.hd === 1) return q.w * (u < 0.6 ? 0.42 + 0.58 * sqrt(1 - M.pow(u / 0.6, 2)) : 0.42 * M.pow((1 - u) / 0.4, 1.7));
    return q.w * sqrt(1 - u * u);
  }
  var FW = 44, FH = 210;                                               // distances are worked out once, on fine pixels of the right half
  function field(q) {
    var l = [], y, t = top(q), i, x, k, n, dx, dy, u, d, m, L = 0, F = new Float32Array(FW * FH), G = new Float32Array(FW * FH), px, py, b, s;
    for (y = q.b; y > t; y -= y < t + 3 || y > q.b - 2 ? 0.4 : 1.6) l.push([rim7(q, y), y]); l.push([0, t]); if (q.hd !== 3) l.unshift([0, q.b]); n = l.length;
    for (py = 0, i = 0; py < FH; py++) for (px = 0; px < FW; px++, i++) {
      x = px / 2 + 0.25; y = py / 2 - 130 + 0.25; b = 1e9; L = 0;
      for (k = 0; k < n - 1; k++) { dx = l[k + 1][0] - l[k][0]; dy = l[k + 1][1] - l[k][1]; s = dx * dx + dy * dy || 1e-6; u = ((x - l[k][0]) * dx + (y - l[k][1]) * dy) / s; u = u < 0 ? 0 : u > 1 ? 1 : u; m = x - l[k][0] - dx * u; d = y - l[k][1] - dy * u; d = m * m + d * d; if (d < b) { b = d; G[i] = L + u * sqrt(s); } L += sqrt(s); }
      b = sqrt(b); F[i] = y > t && y < q.b && x < rim7(q, y) ? b : -b;
    }
    q.F = F; q.G = G;
  }
  function pd(q, x, y) {                                               // > 0 on the glass; the distance outside it is negative
    var i, a = M.round(abs(x) * 2 - 0.5), b = M.round((y + 130) * 2 - 0.5); if (a < 0) a = 0; if (a >= FW || b < 0 || b >= FH) return -9; i = b * FW + a; an = q.G[i]; return q.F[i];
  }
  function profile(q, d, x) {                                          // height of the frame, d = 0 at the glass .. 5
    var s, e = 5.2;
    if (d < 0.8) return 2 + d * 2; if (d < 1.4) { al = 0.45; return 1; }
    if (d > e - 1) return 4.5 * sqrt(max(0, 1 - M.pow((d - (e - 0.5)) / 0.6, 2))) + 1;
    s = (d - 1.4) / (e - 2.4);
    if (q.cv === 0) { an = an * 0.27; an -= floor(an); return 3.5 + 5 * sin(s * PI) * (0.35 + 0.65 * sqrt(max(0, sin(an * PI)))) - (abs(an - 0.5) < 0.07 ? 1.6 : 0); }     // leaves, one laid on the next
    if (q.cv === 1) { an = (an * 0.36 + s * 0.9 * (x > 0 ? 1 : -1)); an -= floor(an); return 3 + 5 * sin(s * PI) * (0.45 + 0.55 * sin(an * PI)); }                                // a rope
    an = an * 0.42; an -= floor(an); an = (an - 0.5) * 2.4; s = (s - 0.5) * 2.1; e = 1 - an * an - s * s; return e > 0 ? 3 + 5.5 * sqrt(e) : 2.4;                                     // eggs
  }
  function crest(q, x, y) {                                            // what sits on top of the frame
    var ty = top(q) - 6, a = abs(x), r, t, u, v, e;
    y -= ty; r = sqrt(x * x + y * y); t = M.atan2(x, -y);
    if (q.cr === 0) { if (y < 3 && r < 8.4) { a = abs(((t * 3.4 + 20.5) % 1) - 0.5); if (r > 7.4 - a * 2) return NO; return 5 + 4.5 * (1 - a * 2) * smooth(1, 6, r) + (r < 2 ? 5 : 0); } if (a < 17 && a > 6 && abs(y - 2.4 - (a - 6) * (a - 6) * 0.055 + 0.6 * sin(a * 1.1)) < 1.7 - a * 0.07) return 6; return NO; }
    if (q.cr === 1) {                                                  // a face with nothing on it
      r = sqrt(x * x / 19 + (y + 2) * (y + 2) / 34); if (r < 1) { al = 1.15; if (abs(y + 2.6) < 0.7 && a > 0.9 && a < 3) { al = 0.2; return 6; } return 7 + 7 * sqrt(1 - r * r) + (a < 0.6 && y > -3 && y < 1 ? 1.6 : 0); }
      if (r < 1.45 && y < 2) return 6 + 2 * sin(t * 13); if (a < 15 && a > 5 && abs(y - 3 - (a - 5) * 0.22 + 1.2 * sin(a * 0.6)) < 1.6 - a * 0.05) return 6; return NO;
    }
    if (q.cr === 2) {                                                  // a stone between leaves
      r = a / 3.4 + abs(y + 3.4) / 6; if (r < 1) { if (r > 0.74) return 11; al = 1.2; mt = 0; return 6 + (1 - r) * 12; } e = NO;
      for (t = 0; t < 4; t++) { r = 4.4 + t * 3.1; u = (a - r) * 0.9 + (y - t * 1.5 - 0.5) * -0.44; v = (a - r) * 0.44 + (y - t * 1.5 - 0.5) * 0.9; r = u * u / 10 + v * v / (3.4 - t * 0.5); if (r < 1) e = max(e, 6 + 4 * sqrt(1 - r) - (abs(v) < 0.4 ? 1.3 : 0)); } return e;
    }
    r = sqrt(x * x / 42 + y * y / 12); if (r < 1) { if (r > 0.72) return 9; if (x * x + y * y < 5) return 6 + (x * x + y * y < 1 ? -4 : 2); al = 1.1; return 6; } if (r < 1.8 && y < 3) { t = abs((t * 4 + 20.5) % 1 - 0.5); return r < 1.7 - t * 1.3 ? 5 + (0.5 - t) * 5 : NO; } return NO;
  }
  function great(x, y) {                                               // the frame of the great mirror, from the axis
    var d, ay = y + EYE, r, a, u, s;
    if (y > WY) return NO; d = -arch(x, ay, 1); if (d <= 0) return NO;
    r = ay < SPR ? M.atan2(ay - SPR, x) : 0; a = ay < SPR ? (r + PI / 2) * 33 : 60 + ay;
    if (d < 7.2) {
      mt = 0; if (d < 0.9) return 4 + d * 2; if (d < 1.6) { al = 0.35; return 2; }
      if (d < 5.2) { s = (d - 1.6) / 3.6; u = abs(a) * 0.2; u -= floor(u); if (u < 0.1) return 5; u = (u - 0.55) / 0.45; mt = 1; r = 1 - u * u * 0.9; return 5 + 6 * sin(s * PI) * sqrt(max(0, r)) - (abs(s - 0.5 - 0.2 * sin(u * 3)) < 0.1 ? 1.8 : 0) + (abs(u) < 0.2 ? 1.6 * sin(s * PI) : 0); }
      return 6 + 4.5 * sqrt(max(0, 1 - M.pow(d - 6.2, 2) / 1.1));
    }
    return NO;
  }
  function greatCrest(x, y) {                                          // two wings of leaves and an empty oval between them: no portrait
    var a = abs(x), r, t, h = NO, c, k; y += EYE - SPR + OW + 9.5; y -= 0;
    r = sqrt(x * x / 30 + y * y / 52); if (r < 1) { if (r > 0.74) { mt = 1; return 12 + 3 * sin((r - 0.74) / 0.26 * PI); } al = 0.12; return 4; }
    for (k = 0; k < 6; k++) { c = 7 + k * 4.4; t = (a - c) * 0.94 + (y - 1.5 - k * k * 0.55) * -0.34; r = (a - c) * 0.34 + (y - 1.5 - k * k * 0.55) * 0.94; t = t * t / 14 + r * r / (5.5 - k * 0.4); if (t < 1) { mt = 1; al = 0.55; h = max(h, 8 - k * 0.6 + 4.5 * sqrt(1 - t) - (abs(r) < 0.45 ? 1.4 : 0)); } }
    return h;
  }
  function panel(x, y) {                                               // dark boards: a plinth, a rail, tall fields with a moulding, a cornice
    var c = x < 90 ? 90 - x : x - 90, k, a, d, n = nz(x * 1.4 + 20, y * 0.7) - 0.5, m; mt = 2; al = 1 + n * 0.34;
    if (y > -24.6) { al *= 0.7; return 9; } if (y > -26) return 9 - (y + 24.6) * -1.5; if (y > -29.6) return 4;
    if (y < -121) { m = (y + 160) * 0.55; al *= 0.7; return (y > -123 ? 9 : y > -126 ? 5 + 4 * (((x + 400) * 0.42) % 1 < 0.6 ? 1 : 0) : 10 + 3 * sin(m)); }
    k = (c - 41 + 460) % 46; a = min(k, 46 - k);                       // a pilaster behind every candle
    if (a < 5.2) { al *= 1.05; if (y < -112) return 7 + (y < -116 ? 2 : 2 * abs(sin(x * 1.3))); if (y > -34) return 7; d = 5.2 - a; return 6 - (d > 1.2 && abs(((c - 41 + 460) % 46 + 23) % 46 - 23) < 4 && (a % 2.6) < 0.8 ? 2 : 0); }
    d = min(a - 6.4, min(y + 119, -31.5 - y)); if (d < 0) return 2; if (d < 2) return 2 + 2.4 * sin(d / 2 * PI); return 0;
  }
  function wall(step) {                                                // in pieces: the boards by halves, then frame after frame
    var x0 = -94, y0 = -140, w = 368 * 2, h = 118 * 2, i, q, g, W = A.wall;
    if (!W) { W = A.wall = { x: x0, y: y0, w: w / 2, h: h / 2, cv: canvas(w, h) }; g = W.g = W.cv.getContext('2d'); W.id = g.createImageData(w, h); }
    function D(a, b, c, d, f) { carve(W.id.data, w, x0, y0, a, b, c, d, f); }
    if (step < 4) { D(x0 + step * 92, y0, x0 + step * 92 + 92, -22, function (x, y) { var u, i; u = arch(x - 90, y + EYE, 1); if (u > 0) return NO; i = M.round((x + 66) / 46); if (i > 2 && x > 120) i = M.round((x - 154) / 46) + 3; if (i >= 0 && i < 6) { q = PANE[i]; if (abs(x - q.x) < q.w + 1) { u = pd(q, x - q.x, y); if (u > 0) return NO; } } return panel(x, y); }); return; }
    if (step < 10) {
      q = PANE[step - 4]; D(q.x - 20, max(y0, top(q) - 16), q.x + 20, q.b + 7, function (x, y) { var d, h, u = x - q.x; mt = q.m; h = crest(q, u, y); if (h !== NO) return h + 4; al = 1; d = -pd(q, u, y); if (d > 0 && d < 5.2) return profile(q, d, u); u = q.hd === 3 ? 0 : y - q.b - 4.6; if (q.hd === 3 && y > q.b + 1 && y < q.b + 5 && abs(x - q.x) < 6 - (y - q.b)) return 6; return NO; }); return;
    }
    D(48, -140, 132, WY, function (x, y) { return great(x - 90, y); }); D(52, -138, 128, -96, function (x, y) { return greatCrest(x - 90, y); });
    // where glass or light touches metal the edge is cut bright
    W.g.putImageData(W.id, 0, 0); W.id = W.g = null;
  }

  // ------------------------------------------------------------------------------------------------ glass
  var PX = 40, PY = 88;                                                // a sheet of glass: units, its foot at the bottom row
  function glass(i) {                                                  // what it holds when nobody is there; the dirt over it; the break; what is left
    var q = PANE[i], X0 = -PX / 2, Y0 = -PY - 28, sd = i * 37, st = star(sd, 2 + (rnd(i, 1, 5) - 0.5) * 8, -66 + (rnd(i, 2, 5) - 0.5) * 20, 34, 9), out = {}, lean = q.x < 90 ? 1 : -1;
    function u(X) { return X / 2 + X0 + 0.25; } function v(Y) { return Y / 2 + Y0 + 0.25; }
    out.under = sheet(PX * 2, PY * 2, function (X, Y) {
      var x = u(X), y = v(Y), d = pd(q, x, y), f, n; if (d < -1) { pa = 0; return; }
      n = nz(X * 0.7 + sd, Y * 0.4 + sd); f = (y + 110) / 80; pl = C.wall; pv = 0.36 - 0.2 * f + (n - 0.5) * 0.16;
      f = x * lean + (y + 70) * 0.12 - 3; if (abs(f) < 4.5 && y > -78) { pv = abs(f) > 3.6 ? 0.42 : 0.1; }                      // a doorway that is not in this room
      if (y > -39) { pv = 0.2 + 0.16 * ((floor((x * lean + 100) / (5 + (y + 39) * 0.5)) + floor((y + 39) / 2.6)) & 1) - 0.0; }
      if (d < 1.4) pv -= 0.1;
    });
    out.over = sheet(PX * 2, PY * 2, function (X, Y) {
      var x = u(X), y = v(Y), d = pd(q, x, y), n, m, f, e; pa = 0; if (d < 0) return;
      n = nz(X * 1.3 + sd * 3, Y * 1.3 + 11 * i); m = nz(X * 5 + sd, Y * 5); pl = C.hall;
      f = (x * lean * 1.15 + y * 0.5 + 300) % 34; e = (smooth(0, 1.2, f) - smooth(6.5, 7.5, f)) * 0.2 + (smooth(9, 9.6, f) - smooth(10.6, 11.2, f)) * 0.16;    // old light across it
      pv = 0.62; pa = e * (0.5 + n) * (0.35 + 0.65 * smooth(-40, -92, y));
      f = n + (1 - smooth(0, 5.5, d)) * 0.42 + smooth(-52, -32, y) * 0.12; if (f > 0.83) { e = f - 0.83; pl = e < 0.03 ? C.silver : C.black; pv = e < 0.03 ? 0.4 : 0.5 + m * 0.4; pa = e < 0.03 ? 0.5 : 0.72; }      // the silver has gone in blooms
      if (d < 0.8) { pl = C.hall; pv = y > q.b - 1.2 ? 0.3 : 0.52 + 0.2 * cl(x * lean / q.w) - 0.16 * smooth(-80, -34, y); pa = 0.7; }                                              // the bevel
    });
    out.cv = canvas(PX * 2, PY * 2); out.crack = out.cv; var g = out.cv.getContext('2d'); clipTo(g, q, X0, Y0); lines(g, st, -X0, -Y0, sd);
    out.left = canvas(PX * 2, PY * 2); g = out.left.getContext('2d');
    var bk = sheet(PX * 2, PY * 2, function (X, Y) { var x = u(X), y = v(Y), d = pd(q, x, y), k = (x + 60) % 6.5; if (d < -1) { pa = 0; return; } pl = C.gilt; pv = k < 0.5 ? 0.02 : 0.1 + 0.09 * nz(X * 3, Y * 0.4) + 0.05 * (floor((x + 60) / 6.5) & 1) - (d < 2 ? 0.07 : 0); });
    g.drawImage(bk, 0, 0); clipTo(g, q, X0, Y0); teeth(g, st, out, -X0, -Y0); out.st = st; out.x = X0; out.y = Y0;
    if (i === 2 || i === 4 || i === 3) { g = out.over.getContext('2d'); clipTo(g, q, X0, Y0); mend(g, sd, -X0, -Y0); }
    return out;
  }
  function clipTo(g, q, X0, Y0) {
    var y, l = [], a, x; g.setTransform(2, 0, 0, 2, 0, 0); g.beginPath();
    for (y = top(q); y <= q.b; y += 0.5) { for (x = q.w + 1; x > 0 && pd(q, x, y) < 0; x -= 0.25); l.push([x, y]); }
    for (a = 0; a < l.length; a++) g.lineTo(-X0 + l[a][0], l[a][1] - Y0); for (a = l.length - 1; a >= 0; a--) g.lineTo(-X0 - l[a][0], l[a][1] - Y0); g.closePath(); g.clip();
  }
  // a clean star: rays that bend a little, and threads from ray to ray
  function star(sd, cx, cy, R1, n) {                                   // rays at uneven angles, straight, with a kink or two
    var a = [], i, j, r, t, q, u = 0, w = [], d; for (i = 0; i < n; i++) { w.push(0.35 + rnd(i, sd, 1) * 1.3); u += w[i]; } t = rnd(sd, 9, 9) * 6;
    for (i = 0; i < n; i++) { t += w[i] / u * 2 * PI; q = [[cx, cy]]; r = t; for (j = 1; j <= 4; j++) { d = R1 * [0, 0.09, 0.32, 0.62, 1][j]; r += (rnd(i, j, sd + 2) - 0.5) * 0.2; q.push([cx + cos(r) * d, cy + sin(r) * d * 1.4]); } a.push(q); } return a;
  }
  function stroke(g, q, a, b, dx, dy, c, w, al) { g.strokeStyle = hex[c]; g.lineWidth = w; g.globalAlpha = al; g.beginPath(); for (var i = a; i <= b; i++) g.lineTo(q[i][0] + dx, q[i][1] + dy); g.stroke(); }
  function lines(g, st, dx, dy, sd) {
    var i, j, a, b, c, n = st.length, k; g.lineJoin = 'miter'; g.lineCap = 'butt';
    for (i = 0; i < n; i++) {                                          // panes that have tipped a little: lighter, darker
      a = st[i]; b = st[(i + 1) % n]; k = rnd(i, sd, 46); if (k > 0.35 && k < 0.6) continue; g.globalAlpha = k < 0.35 ? 0.3 : 0.1; g.fillStyle = hex[k < 0.35 ? Q.night[0] : Q.patina[3]];
      g.beginPath(); for (j = 0; j < 5; j++) g.lineTo(a[j][0] + dx, a[j][1] + dy); g.lineTo(a[4][0] * 2 - a[0][0] + dx, a[4][1] * 2 - a[0][1] + dy); g.lineTo(b[4][0] * 2 - b[0][0] + dx, b[4][1] * 2 - b[0][1] + dy); for (j = 4; j > 0; j--) g.lineTo(b[j][0] + dx, b[j][1] + dy); g.fill();
    }
    for (i = 0; i < n; i++) {
      k = rnd(i, sd, 47); a = st[i]; stroke(g, a, 0, 4, dx + 0.5, dy + 0.5, Q.night[0], 0.6, 0.75); stroke(g, a, 1, 4, dx, dy, Q.steel[3], 0.4, 0.55 + k * 0.4); stroke(g, a, k < 0.5 ? 0 : 1, k < 0.5 ? 2 : 3, dx, dy, Q.steel[5], 0.45, 0.9);
      if (k > 0.45) { j = k > 0.72 ? 2 : 3; b = a[j]; c = [b, [b[0] + (a[j + 1][0] - b[0]) * 0.5 + (a[j + 1][1] - b[1]) * 0.35, b[1] + (a[j + 1][1] - b[1]) * 0.5 - (a[j + 1][0] - b[0]) * 0.35], null]; c[2] = [c[1][0] * 2.1 - b[0] * 1.1, c[1][1] * 2.1 - b[1] * 1.1]; stroke(g, c, 0, 2, dx, dy, Q.steel[3], 0.35, 0.7); }     // it forks
      b = st[(i + 1) % n]; c = [[(a[1][0] + a[2][0]) / 2, (a[1][1] + a[2][1]) / 2], b[1]]; stroke(g, [a[1], b[1]], 0, 1, dx, dy, Q.steel[5], 0.4, 0.8); if (k < 0.55) stroke(g, c, 0, 1, dx, dy, Q.steel[4], 0.35, 0.7); if (k > 0.75) stroke(g, [a[2], b[3]], 0, 1, dx, dy, Q.steel[3], 0.35, 0.6);
    }
    g.globalAlpha = 0.6; g.fillStyle = hex[Q.steel[5]]; g.fillRect(st[0][0][0] + dx - 0.5, st[0][0][1] + dy - 0.5, 1.5, 1.5); g.globalAlpha = 1;
  }
  function teeth(g, st, o, dx, dy) {                                   // the pieces that stayed in the frame
    var i, n = st.length, a, b, k;
    for (i = 0; i < n; i++) { if (rnd(i, n, 45) < 0.12) continue; k = 2 + (rnd(i, 3, 45) < 0.4 ? 1 : 0); a = st[i]; b = st[(i + 1) % n]; g.save(); g.beginPath(); g.moveTo(a[k][0] + dx, a[k][1] + dy); g.lineTo(a[4][0] * 1.6 - a[0][0] * 0.6 + dx, a[4][1] * 1.6 - a[0][1] * 0.6 + dy); g.lineTo(b[4][0] * 1.6 - b[0][0] * 0.6 + dx, b[4][1] * 1.6 - b[0][1] * 0.6 + dy); g.closePath(); g.clip(); g.drawImage(o.under, 0, 0, PX, PY); g.drawImage(o.over, 0, 0, PX, PY); g.restore(); stroke(g, [a[k], b[4]], 0, 1, dx, dy, Q.steel[4], 0.5, 0.9); stroke(g, [a[k], a[4]], 0, 1, dx, dy, Q.steel[3], 0.5, 0.8); }
    g.globalAlpha = 1;
  }
  function mend(g, sd, dx, dy) {                                       // an older break, closed with gold
    var i, x = -15, y = -92 + rnd(sd, 1, 3) * 14, q = [[x, y]], b, c; for (i = 0; i < 17; i++) { x += 0.8 + rnd(i, sd, 5) * 2; y += (rnd(i, sd, 4) - 0.16) * 4.6; q.push([x, y]); }
    b = [q[6]]; for (i = 1; i < 9; i++) b.push([b[i - 1][0] + (rnd(i, sd, 6) - 0.62) * 3, b[i - 1][1] + 1.4 + rnd(i, sd, 7) * 4]); c = [q[11]]; for (i = 1; i < 6; i++) c.push([c[i - 1][0] + rnd(i, sd, 8) * 2.4, c[i - 1][1] - rnd(i, sd, 9) * 4]);
    [q, b, c].forEach(function (p, j) { stroke(g, p, 0, p.length - 1, dx + 0.3, dy + 0.5, Q.night[0], 0.6, 0.7); stroke(g, p, 0, p.length - 1, dx, dy, Q.gold[j ? 1 : 2], j ? 0.4 : 0.5, 1); stroke(g, p, j ? 1 : 5, j ? 2 : 8, dx, dy, Q.gold[4], 0.4, 0.9); }); g.globalAlpha = 1;
  }

  // ------------------------------------------------------------------------------------------------ the floor
  function floorL() {
    var y0 = -23, y1 = 46, m = 14 + M.ceil(152 * (1 + y1 / EYE)), w = (180 + 2 * m) * 2, h = (y1 - y0) * 2; if (!A.fl) A.fl = { x: -m, y: y0, w: w / 2, h: h / 2 };
    A.fl.cv = sheet(w, h, function (X, Y) {
      var y = (Y + 0.5) / 2 + y0, s = 1 + y / EYE, u = (X / 2 - m - 90) / s, v = EYE / s, a = u / 19 + 40.5, b = v / 15 + 0.12, i = floor(a), j = floor(b), k = (i + j) & 1, r = rnd(i, j, 31), n = nz(u * 2.6 + r * 200, v * 2.6 + r * 90), m2 = nz(u * 1.7 + r * 90 + n * 34, v * 2.4 + r * 160), e, d, beam, near = smooth(6, 44, y);
      pl = C.marb; e = min(a - i, 1 - a + i) * 19; d = min(b - j, 1 - b + j) * 15;
      if (k) { pv = 0.12 + (n - 0.5) * 0.1; pa = 0.5; if (abs(m2 - 0.5) < 0.014) { pv += 0.17; pa = 0.6; } } else { pv = 0.41 + (r - 0.5) * 0.08 + (n - 0.5) * 0.17; pa = 0.72; if (abs(m2 - 0.5) < 0.02) pv -= 0.12; }
      beam = exp(-M.pow(u / 25, 4)) * (0.42 + 0.58 * smooth(20, -20, y)); pv += beam * (k ? 0.09 : 0.2);                      // the light of the hall lies along it
      if (e < 0.3 / s || d < 0.36 / s / s) { pv = 0.04; pa = 0.85; } else if (d < 0.85 / s / s && b - j > 0.5) { pv += 0.13; }                                     // joints, and the far lip of each stone
      if (abs(u) > 60) pv *= 1 - 0.35 * smooth(60, 160, abs(u));
      pv *= 1 - 0.55 * near; pa += (1 - pa) * near * 0.6; pa = min(1, pa + 0.3 * smooth(-19, -23, y));
    });
  }

  // ------------------------------------------------------------------------------------------------ small things
  function blob(w, h, l, v, pw) { return soft(w * 2, h * 2, 1, function (x, y) { var a = x / w - 1, b = y / h - 1, d = sqrt(a * a + b * b); pl = l; pv = v; pa = d < 1 ? M.pow(1 - d, pw) : 0; }); }
  function sconce() {                                                  // an arm of silver, three candles, drops of glass
    var w = 22, h = 26;
    return { x: -11, y: -10, w: w, h: h, cv: sheet(w * 2, h * 2, function (X, Y) {
      var x = X / 2 - 11 + 0.25, y = Y / 2 - 10 + 0.25, a = abs(x), d; pa = 0; pl = C.silver;
      if (a < 0.9 && y > -4 && y < 2) { pv = 0.62 - x * 0.2 - (y + 4) * 0.045; pa = 1; return; }
      if (abs(a - 6) < 0.8 && y > 0 && y < 4.6) { pv = 0.62 - (x - (x > 0 ? 6 : -6)) * 0.2 - y * 0.045; pa = 1; return; }
      if (a < 2.6 && y >= 2 && y < 3 || abs(a - 6) < 1.6 && y >= 4.6 && y < 5.5) { pv = 0.55 - a * 0.02; pa = 1; return; }
      d = abs(sqrt((a - 3.2) * (a - 3.2) + (y - 6.6) * (y - 6.6) * 0.8) - 2.8); if (y > 5.4 && (y > 6.6 || a > 3.2) && d < 0.5) { pv = 0.44 - (y - 6) * 0.04; pa = 1; return; }
      if (y >= 3 && y < 16) { d = y < 5 ? 1 : y < 8 ? 2.6 - abs(y - 6.5) : y < 13 ? 1.3 : 1.3 - (y - 13) * 0.4; if (a < d) { pv = 0.5 - x / d * 0.22 - (abs(y - 9.6) < 0.4 ? 0.2 : 0); pa = 1; } }
    }) };
  }
  function flames() { var o = [], k; for (k = 0; k < 4; k++) (function (k) { o.push(sheet(6, 13, function (X, Y) { var y = (Y + 0.5) / 13, x = (X - 2.5 - sin(y * 4 + k * 1.6) * (1 - y) * 1.2) / 2.5, r = M.pow(y, 0.8) * (y > 0.75 ? sqrt((1 - y) / 0.25) : 1), d = abs(x) / (r || 0.01); if (d > 1) { pa = 0; return; } pl = C.hall; pv = 1.02 - d * d * 0.3 - (y > 0.8 ? 0.4 : 0); pa = d > 0.75 ? 0.8 : 1; })); })(k); return o; }
  // a drop of cut glass, eight turns of its facets; dim, dim, and once in a turn the light goes through
  function drops() {
    var o = [], k; for (k = 0; k < 8; k++) (function (k) {
      o.push(sheet(5, 11, function (X, Y) { var y = (Y + 0.5) / 11, w = y < 0.62 ? 0.5 + y * 3 : (1 - y) * 6.4, x = X - 2, f; if (abs(x) > w) { pa = 0; return; } f = (floor((x + 2) / 1.7) + k + (y > 0.5 ? 3 : 0)) % 8; pl = C.hall; pv = [0.3, 0.42, 0.26, 0.5, 0.36, 0.95, 0.6, 0.34][f] + (y < 0.12 ? 0.1 : 0); pa = 0.94; }));
    })(k); return o;
  }
  function chandelier() {                                              // what does not turn: chain, stem, three hoops
    var w = 60, h = 60; A.ch = { w: w, h: h, cv: sheet(w * 2, h * 2, function (X, Y) {
      var x = X / 2 - 30 + 0.25, y = Y / 2 + 0.25, a = abs(x), i, d, r, yy; pa = 0; pl = C.silver;
      if (y < 24) { d = (y % 3.4) / 3.4; if (abs(a - 0.8 * sin(d * PI)) < 0.45) { pv = 0.34; pa = 1; } }
      for (i = 0; i < 3; i++) { r = TIER[i * 2]; yy = TIER[i * 2 + 1]; d = a < r ? sqrt(1 - a * a / (r * r)) * r * 0.16 : 9; if (a <= r && abs(y - yy - d) < 0.7) { pv = 0.5 + 0.2 * sin(x * 2.2) - (y > yy + d ? 0.2 : 0); pa = 1; return; } if (a <= r && abs(y - yy + d) < 0.4) { pv = 0.22; pa = 1; } }
      if (y >= 22 && y < 50) { d = 1.1 + (abs(y - 27) < 2.4 ? 2 * cos((y - 27) / 2.4 * 1.5) : 0) + (abs(y - 37) < 3 ? 3 * cos((y - 37) / 3 * 1.5) : 0) + (abs(y - 46) < 2.6 ? 2.2 * cos((y - 46) / 2.6 * 1.5) : 0); if (a < d) { pv = 0.5 - x / d * 0.34; pa = 1; return; } }
      for (i = 0; i < 2; i++) { r = TIER[i * 2 + 2]; yy = TIER[i * 2 + 3]; if (a < r && y > yy - 9 && abs(y - (yy - 8 * M.pow(1 - a / r, 2.2) + 1.4 * sin(a / r * PI))) < 0.55) { pv = 0.4; pa = 1; } }
    }) };
  }
  var TIER = [8, 27, 17, 36, 25, 45];
  function near() {                                                    // out of focus: the edge of a frame, and strings of drops
    var l = Z.lay(0, -140, 46, 0, 34), y, X, k, s; Z.each(l, function (X, Y) { var x = X, w = 34 + 3 * sin(Y * 0.16) + (Y % 26 + 26) % 26 * 0.1; if (x > w) return; if (x > w - 3) return Q.steel[1]; if (x > w - 9) return Q.night[0]; if (x > w - 22) return ((Y + 400 + abs(x - w + 15) * 0.8) % 15) < 5 ? Q.bronze[1] : Q.bronze[0]; if (x > w - 26) return Q.stone[1]; return Q.night[0]; });
    A.edge = Z.done(l, 4).cv;
    A.str = [0, 1].map(function (k) { var l = Z.lay(0, 0, 60, 0, 26), n = k ? 3 : 4, y = 0, i, h, w; for (i = 0; i < n; i++) { h = i === n - 1 ? 34 : 12; w = i === n - 1 ? 9 : 6; if (y + h > 118) break; (function (y0) { Z.poly(l, [26, y0, 26 + w, y0 + h * 0.62, 26, y0 + h, 26 - w, y0 + h * 0.62], function (X, Y) { var u = (X - 26) / w, v = (Y - y0) / h; return u > 0.45 ? Q.night[0] : u > 0.05 ? (v > 0.62 ? Q.patina[1] : Q.night[0]) : u > -0.4 ? (v > 0.62 ? Q.night[0] : Q.patina[0]) : v > 0.5 && v < 0.75 ? Q.patina[1] : Q.night[0]; }); })(y); y += h + 3; } return Z.done(l, 1).cv; });
  }

  function leaf() {                                                    // the door that stands open, seen from the lit side
    var w = 9, h = 36; return { w: w, h: h, cv: sheet(w * 2, h * 2, function (X, Y) {
      var x = (X + 0.5) / (w * 2), y = Y / 2 - 0.5, tp = 1.2 + x * 1.6, bt = 34.6 - x * 1.3, v = (y - tp) / (bt - tp), a = abs(x - 0.5) * 2, f; if (v < 0 || v > 1) { pa = 0; return; }
      pl = C.gilt; pv = 0.2 + 0.16 * x + 0.1 * v; f = v < 0.42 ? abs(v - 0.23) / 0.17 : abs(v - 0.7) / 0.23; f = max(f, a / 0.72);
      if (f < 1) pv += f > 0.86 ? (x < 0.5 ? 0.14 : -0.08) : -0.05; if (X === 0) pv = 0.62; if (X === 2 && abs(v - 0.52) < 0.03) { pl = C.gold; pv = 0.6; } if (X > w * 2 - 2) { pl = C.warm; pv = 0.75; }
    }) };
  }
  // the pieces of the great mirror: fans of the star round one point, each with its own idea of where the hall is
  var BR = [], BC = [-7, -24];
  function pieces() {
    var st = star(3, BC[0], BC[1], 74, 9), i, a, b, q, g, c = canvas(OW * 4 + 8, 184), w = OW + 2;
    for (i = 0; i < 9; i++) { a = st[i]; b = st[(i + 1) % 9]; q = [a[0], a[1], a[2], a[3], a[4], [a[4][0] * 3 - a[0][0] * 2, a[4][1] * 3 - a[0][1] * 2], [b[4][0] * 3 - b[0][0] * 2, b[4][1] * 3 - b[0][1] * 2], b[4], b[3], b[2], b[1]]; BR.push({ q: q, x: (rnd(i, 1, 61) - 0.5) * 9, y: (rnd(i, 2, 61) - 0.5) * 7, z: rnd(i, 3, 61) < 0.3 ? 1.5 : 1, d: rnd(i, 4, 61) }); }
    g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); lines(g, st, w, 58, 5); A.gc = c;
  }

  var steps = [
    function () { A = { k: 0, t: -9, lag: 0, ev: [], fall: [], br: -99 }; for (var i = 0; i < 6; i++) { A.ev[i] = -99; A.fall[i] = -99; } NT = noise(); ramps(); MAT = [{ l: C.silver, a: 0.1, d: 0.62, s: 0.55 }, { l: C.gilt, a: 0.1, d: 0.62, s: 0.5 }, { l: C.wall, a: 0.13, d: 0.36, s: 0.05 }]; },
    function () { PANE.slice(0, 2).forEach(field); }, function () { PANE.slice(2, 4).forEach(field); }, function () { PANE.slice(4).forEach(field); }, function () { hallLayer(0); }, function () { for (var i = 1; i <= NH; i++) hallLayer(i); }, function () { A.man = [man(31, 0), man(37, 0), man(47, 1)]; pieces(); },
    function () { wall(0); }, function () { wall(1); }, function () { wall(2); }, function () { wall(3); }, function () { wall(4); wall(5); wall(6); }, function () { wall(7); wall(8); wall(9); }, function () { wall(10); },
    function () { A.gl = [glass(0), glass(1), glass(2)]; }, function () { A.gl.push(glass(3), glass(4), glass(5)); }, floorL,
    function () {
      near(); chandelier(); A.leaf = leaf(); },
    function () {
      A.dr = drops(); A.fm = flames(); A.sc = sconce(); A.halo = blob(34, 34, C.hall, 0.62, 2); A.glow = blob(60, 60, C.hall, 0.72, 1.7); A.glint = blob(5, 3, C.hall, 0.9, 1.2);
      A.vc = canvas((OW * 2 + 4) * 2, 184); A.vg = A.vc.getContext('2d'); A.rc = canvas(180, 70); A.rg = A.rc.getContext('2d');
      A.shade = soft(360, 92, 2, function (X, Y) { pl = C.black; pv = 0; var x = X / 180 - 1; pa = 0.5 * smooth(0, 0.35, Y / 92) * (1 - smooth(0.62, 1, Y / 92)) * (0.35 + 0.65 * smooth(0.12, 0.45, abs(x))); });      // quiet behind the two
    }
  ];
  function build() { for (var i = 0; i < steps.length; i++) steps[i](); }

  // ------------------------------------------------------------------------------------------------ a frame
  function flick(t, s) { return 0.86 + 0.09 * sin(t * 8.3 + s) + 0.05 * sin(t * 21.7 + s * 3.1); }
  function vista(t, cx, k) {                                           // the corridor, into its own canvas; its axis at x = OW + 2, its eye at y = 58
    var g = A.vg, i, q, o = OW + 2, m = k > 0.72 ? 2 : k > 0.4 ? 1 : 0, at = 3 - m, s;
    g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
    for (i = 0; i <= NH; i++) {
      q = HL[i]; g.drawImage(q.cv, half(o + q.x + q.p * cx), 58 + q.y, q.w, q.h);
      if (i === NH) { g.globalAlpha = 0.5 + 0.08 * sin(t * 0.9); g.drawImage(A.glow, half(o + q.p * cx - 26), 58 - 32, 52, 52); g.globalAlpha = 1; }
    }
    q = A.leaf; g.drawImage(q.cv, half(o + 0.08 * cx + 10), 58 - 17, q.w, q.h);
    q = A.man[m]; s = q.h / 50; g.drawImage(q.cv, half(o + (1 - s) * 0.16 * cx - q.w / 2 + (m ? 1.5 : 0)), half(58 + OF * s - q.h + 1), q.w, q.h);
  }
  var PO = { i: 0, x: 0, y: 0, w: 0, h: 0, wx: 0, floorY: 0 }, RS = 0.74;
  function pane(g, i, t, cx, fy, o, k) {
    var q = PANE[i], e = A.gl[i], x = half(q.x - cx * WP), a, u;
    if (x < -20 || x > 200) return;
    if (k >= FALL[i]) { g.drawImage(e.left, x + e.x, fy + e.y, PX, PY); return; }
    g.drawImage(e.under, x + e.x, fy + e.y, PX, PY);
    if (o.reflect) {
      g.save(); g.beginPath(); g.rect(x - q.w, fy + top(q), q.w * 2, q.b - top(q)); g.clip();
      u = x < 90 ? 13 : -13; u += k >= CRACK[i] ? 5 * sin(i * 2) : 0; a = fy + q.b - 4; g.translate(x, a); g.scale(RS, RS);
      PO.i = i; PO.x = -q.w / RS; PO.w = q.w * 2 / RS; PO.h = (q.b - top(q)) / RS; PO.y = 4 / RS - PO.h; PO.wx = x + cx + u; PO.floorY = 0; g.globalAlpha = 0.9; o.reflect(g, PO); g.restore();
      g.globalAlpha = 0.28; g.drawImage(e.under, x + e.x, fy + e.y, PX, PY); g.globalAlpha = 1;
    }
    g.drawImage(e.over, x + e.x, fy + e.y, PX, PY);
    if (k >= CRACK[i]) { g.drawImage(e.crack, x + e.x, fy + e.y, PX, PY); burst(g, t - A.ev[i], x + e.st[0][0][0], fy + e.st[0][0][1]); }
  }
  function burst(g, a, x, y) { if (a > 0.3) return; a = 1 - a / 0.3; g.globalAlpha = a * a; g.drawImage(A.glow, x - 30 * a, y - 30 * a, 60 * a, 60 * a); g.globalAlpha = 1; }      // the moment it breaks
  function back(g, t, cx, fy, o) {
    var k = cl(o.k || 0), dt = t - A.t, i, j, x, y, q, a, u, s, w, bot = (o.bottom || fy + 44) - fy;
    if (dt < 0 || dt > 0.5) { A.lag = cx; for (i = 0; i < 6; i++) A.ev[i] = A.fall[i] = -99; A.br = -99; } else { for (i = 0; i < 6; i++) { if (A.k < CRACK[i] && k >= CRACK[i]) A.ev[i] = t; if (A.k < FALL[i] && k >= FALL[i]) A.fall[i] = t; } if (A.k < GREAT && k >= GREAT) A.br = t; A.lag += (cx - A.lag) * min(1, dt * 3); }
    A.k = k; A.t = t; g.imageSmoothingEnabled = false;
    vista(t, cx, k); x = half(90 - cx * WP); y = fy - EYE; w = OW + 2;
    if (k < GREAT) g.drawImage(A.vc, x - w, y - 58, w * 2, 92);
    else {
      u = (k - GREAT) / (1 - GREAT); g.drawImage(A.vc, x - w, y - 58, w * 2, 92);
      for (i = 0; i < 9; i++) {
        q = BR[i]; g.save(); g.beginPath(); for (j = 0; j < q.q.length; j++) g.lineTo(x + q.q[j][0], y + q.q[j][1]); g.clip(); s = q.z > 1 ? 1 + 0.5 * u : 1; a = 0.35 + u;
        g.drawImage(A.vc, half(x - w * s + q.x * a + (cx - A.lag) * 0.12 * (q.d - 0.3) * a), half(y - 58 * s + q.y * a + sin(t * 0.5 + i) * u * 0.7), w * 2 * s, 92 * s); g.restore();
      }
      g.save(); g.beginPath(); g.rect(x - OW, y - 60, OW * 2, 60 + OF); g.clip(); g.drawImage(A.gc, x - w, y - 58, w * 2, 92); burst(g, t - A.br, x + BC[0], y + BC[1]); g.restore();
    }
    for (i = 0; i < 6; i++) pane(g, i, t, cx, fy, o, k);
    q = A.wall; g.drawImage(q.cv, half(q.x - cx * WP), fy + q.y, q.w, q.h);
    if (fy > 140) g.drawImage(q.cv, 0, 0, q.w * 2, 1, half(q.x - cx * WP), 0, q.w, fy - 140);      // the cornice goes on up
    // candles, whose flames are cold
    for (i = 0; i < 6; i++) {
      x = half(90 + (i < 3 ? -1 : 1) * (41 + (i % 3) * 46) - cx * WP); if (x < -20 || x > 200) continue; y = fy - 76; q = A.sc;
      g.globalAlpha = 0.4 * flick(t, i); g.drawImage(A.halo, x - 17, y - 26, 34, 34); g.globalAlpha = 1; g.drawImage(q.cv, x + q.x, y + q.y, q.w, q.h);
      for (j = -1; j < 2; j++) g.drawImage(A.fm[(floor(t * 9 + i * 3 + j) & 3)], x + j * 6 - 1.5, y + (j ? -6.5 : -10.5), 3, 6.5);
    }
    // the small moving lights the drops throw on the wall
    for (i = 0; i < 16; i++) { a = t * 0.13 + i * 0.3927; s = cos(a); if (s < 0.1) continue; x = 90 - cx * WP + sin(a) * (58 + (i % 4) * 24); y = fy - 84 - (i * 7 % 30) - s * 6; g.globalAlpha = 0.34 * s * (0.5 + 0.5 * sin(t * 1.7 + i * 2.1)); if (g.globalAlpha > 0.02) g.drawImage(A.glint, half(x), half(y), 6, 3.5); }
    g.globalAlpha = 1; g.drawImage(A.shade, 0, fy - 66, 180, 46);
    under(g, t, cx, fy, bot);
    hang(g, t, cx, fy); shards(g, t, cx, fy);
  }
  function under(g, t, cx, fy, bot) {                                  // the floor: the picture above, upside down, seen through stone
    var r = A.rg, wy = fy + WY, i, q, H = 70, n, h; r.setTransform(1, 0, 0, 1, 0, 0); r.globalAlpha = 1; r.imageSmoothingEnabled = true;
    g.fillStyle = hex[Q.night[0]]; g.fillRect(0, wy, 180, bot - WY);
    r.drawImage(g.canvas, 0, (wy - H) * 2, 360, H * 2, 0, 0, 180, H); g.imageSmoothingEnabled = true; g.globalAlpha = 0.92;
    g.save(); g.translate(0, wy); g.scale(1, -1); 
    for (i = 0; i < 17; i++) { h = 4; n = i * h; q = sin(i * 1.9 + t * 0.7) * 0.05 * i; g.drawImage(A.rc, 0, H - n - h, 180, h, q, -n - h - 0.25, 180, h + 0.25); }
    g.restore(); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
    q = A.fl; g.save(); g.transform(1, 0, -cx / EYE, 1, 0, 0); g.translate(0, 0); n = -cx * (1 - fy / EYE); g.drawImage(q.cv, q.x + n, fy + q.y, q.w, q.h); g.restore();
  }
  function hang(g, t, cx, fy) {
    var x = half(90 - cx * 0.72), y = fy - 143, i, j, n, a, r, s, q = A.ch, d; if (x < -30 || x > 210) return;
    for (j = 0; j < 2; j++) {
      if (j) g.drawImage(q.cv, x - 30, y, q.w, q.h);
      for (i = 0; i < 3; i++) { r = TIER[i * 2]; n = [7, 12, 17][i]; for (d = 0; d < n; d++) { a = d / n * 2 * PI + t * (i & 1 ? -0.11 : 0.14); s = sin(a); if (s > 0 !== j > 0) continue; g.globalAlpha = j ? 1 : 0.5; g.drawImage(A.dr[(floor(a * 6.4 + t * 1.2 + d * 3) & 7)], half(x + cos(a) * r - 1.25), half(y + TIER[i * 2 + 1] + s * r * 0.16 + 0.5), 2.5, 5.5); } }
    }
    g.globalAlpha = 1;
  }
  function shards(g, t, cx, fy) {                                      // a pane that lets go; what lies under it afterwards
    var i, j, a, x, y, q, u, s;
    for (i = 0; i < 6; i++) {
      if (A.k < FALL[i]) continue; q = PANE[i]; a = t - A.fall[i];
      for (j = 0; j < 14; j++) { u = max(0, a - rnd(i, j, 71) * 0.45); y = top(q) + 8 + rnd(j, i, 72) * 50 + 150 * u * u; s = 0.5 + floor(rnd(i, j, 73) * 4) * 0.5; if (y > WY + 2 + rnd(i, j, 74) * 7) { y = WY + 2 + rnd(i, j, 74) * 7; s = min(s, 1); } x = q.x + (rnd(i, j, 75) - 0.5) * (22 + min(u, 0.6) * 24) - cx * WP; g.globalAlpha = 0.85; g.fillStyle = hex[j % 3 ? Q.steel[2] : Q.steel[5]]; g.fillRect(half(x), half(fy + y), s * (1 + (j & 1)), s); }
    }
    g.globalAlpha = 1;
  }
  function front(g, t, cx, fy) {
    var i, x, y, d, u, a; g.imageSmoothingEnabled = false;
    for (i = 0; i < 26; i++) {                                         // dust of glass: it hangs, and now and then a grain catches the light
      d = 0.5 + (i % 5) * 0.22; u = (i * 0.618 + t * 0.012 * (1 + i % 3)) % 1; x = ((i * 47.3 - cx * d + sin(t * 0.23 + i) * 5) % 200 + 200) % 200 - 10; y = fy + 22 - ((u * 150 + i * 13) % 150); a = sin(t * (0.9 + (i % 4) * 0.3) + i * 2.4); a = a > 0.55 ? (a - 0.55) * 2.2 : 0.09;
      g.globalAlpha = a; g.fillStyle = hex[a > 0.4 ? Q.steel[5] : Q.patina[3]]; g.fillRect(half(x), half(y), 0.5, a > 0.8 ? 1 : 0.5);
    }
    g.globalAlpha = 1; g.imageSmoothingEnabled = true;
    for (i = 0; i < 5; i++) { x = ((i * 71 + 20 - cx * 1.5) % 330 + 330) % 330 - 40; if (x < 186) g.drawImage(A.str[i & 1], x + sin(t * 0.6 + i) * 1.2, fy - 146 + (i * 5 % 9), 26, 60); }
    x = min(0, -7 - cx * 0.14); if (x > -30) g.drawImage(A.edge, x, fy - 152, 34, 186);
    x = min(0, -9 + cx * 0.14); if (x > -30) { g.save(); g.translate(180 - x, 0); g.scale(-1, 1); g.drawImage(A.edge, 0, fy - 150, 34, 186); g.restore(); }
    g.imageSmoothingEnabled = false;
  }

  R.Art.PLACE7[7] = { build: build, back: back, front: front, steps: steps };
  var KEY = [0.74, 0.96, 0.92], CAN = [0.6, 0.86, 0.8], RAY = { x: 0, y: 0, s: 0, len: 0.7, col: [0.7, 0.95, 0.88] };
  function set3(a, x, y, z) { a[0] = x; a[1] = y; a[2] = z; }
  R.Art.LOOK7[7] = function (q, t, cx, fy, o) {
    var f = o && o.flash || 0, x = 90 - cx * (WP - 0.12), i, c;
    set3(q.amb, 0.88 + f * 0.4, 0.92 + f * 0.4, 0.92 + f * 0.4); set3(q.body, 0.62, 0.65, 0.66); set3(q.sky, 0.2, 0.28, 0.27);
    R.Lens7.light(x, fy - 60, 96, 0.75, KEY, true);
    for (i = 0; i < 6; i++) { c = 90 + (i < 3 ? -1 : 1) * (41 + (i % 3) * 46) - cx * WP; if (c > -20 && c < 200) R.Lens7.light(c, fy - 82, 40, 0.5 * flick(t, i), CAN); }
    RAY.x = x; RAY.y = fy - 60; RAY.s = 0.5; q.ray = RAY;
    q.knee = 0.72; q.bloom = 0.75; q.wide = 0.5; q.fog = 0.3; set3(q.fogC, 0.14, 0.22, 0.21); q.fogY = fy - 24; q.fogH = 22; q.fogV = 3; set3(q.lift, 0.002, 0.012, 0.012); q.con = 1.1; q.vig = 0.6; q.grain = 0.016;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
