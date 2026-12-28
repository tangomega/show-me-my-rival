// SHOW ME MY RIVAL - the bodies of the seventh fight: key poses, a small rasteriser and live cloth, at twice the game's density.
// How to make a body: ART7.md, "Bodies". One file per body, src/art/body7_<id>.js, which calls R.Rig7.body(id, def).
//
// A body is never a sprite sheet. Each frame shown is built again: pose -> skeleton -> cloth -> pixels, all into one indexed
// buffer (R.Pal indices), then one putImageData. So every movement is in between two others, the cloth is one piece of cloth from
// the first frame to the last, and silhouettes, reflections and flashes are the same pixels in other colours.
//
// One pixel: a body with `px: true` is drawn on the very grid that is shown, D pixels a unit (1 while the picture is wide, up to 2.2 near), so no
// pixel of it is ever dropped or doubled. The old kind (no px) is drawn at 2 and thinned out by the lens. Outside, s.ix and stills are always 2 a unit.
//
// Space of a pose and a skeleton: game units, x forward from between the feet, y UP from the floor, z towards the viewer.
//   R.Art.anim / fighter / frameImg know the ids k1..k7 and ash7 (frame counts and timings are those of rival, rival2, player)
//   R.Art.live7(g, a, x, y, clock, mode, col)   the actor a as he is now. mode 0 lit, 1 solid in col, 2 black with an edge in col, 3 the same picture again
//   R.Art.snap7(a, canvas or null, col)         the picture of a as it stands, for an afterimage; put7 draws it
//   R.Art.put7 / ghost7 / pale7 / shoulder7     stills for glass and the wheel.   R.Art.free7(who) forgets them
//   R.Art.body7(id, ...fallbacks)               the first id that has a body
(function (R) {
  'use strict';
  var M = Math, RAD = M.PI / 180, P7 = R.Pal.R7, D = 2, NAT = false;       // D: pixels a unit in the buffer now; NAT: a body of the px kind is being drawn
  var W = 304, H = 240, X0 = 152, Y0 = 216;                    // the buffer, and the pixel between the feet on the floor
  var ix = new Uint8Array(W * H), pid = new Uint8Array(W * H), bx0, by0, bx1, by1, part = 0;
  var LX = 0.34, LY = 0.70, LZ = 0.63;                         // where the light of the form comes from: above, ahead, towards you

  // ---------------------------------------------------------------- colours: one step darker, and the outline each colour wants
  var DK = new Uint8Array(256), OUT = new Uint8Array(256), LITE = new Uint8Array(256);
  (function () {
    var k, r, i;
    for (i = 0; i < 256; i++) { DK[i] = i; OUT[i] = P7.night[0]; }
    for (k in P7) { r = P7[k]; for (i = 0; i < r.length; i++) { DK[r[i]] = r[i ? i - 1 : 0]; OUT[r[i]] = r === P7.cloth ? P7.cloth[0] : P7.night[0]; LITE[r[i]] = r[i > 3 ? 1 : 0]; } }
  })();
  // a material: a ramp and how the light walks along it. tone = a + b * light (-1..1). f(tone, along, side, X, Y) may change it
  function mat(ramp, a, b, f) { return { r: typeof ramp === 'string' ? P7[ramp] : ramp, a: a, b: b, f: f || null }; }

  // a sine from a table, for the colours of cloth: they ask for it at every pixel. Good from -25 radians up
  var WV = new Float32Array(2048); (function () { for (var i = 0; i < 2048; i++) WV[i] = M.sin(i * M.PI / 1024); })();
  function wave(a) { return WV[a * 325.949 + 8192 & 2047]; }
  // A calm face, for every mask: two lids that are shut, a nose, a mouth that is closed. lon and l as an egg gives them, y in fine pixels from the
  // middle of the face (up +). -> an index into a ramp of six, dark to light: porcelain in P7.bone, the same face in another stuff in another ramp.
  // m: how far the ends of the mouth go up (+) or down (-); lids: how far they fall to the outside
  function calm(lon, y, l, m, lids) {
    var a = lon < 0 ? -lon : lon, u, e, t;
    if (a > 7 && a < 46 && y > -3.4 && y < 6.4) {
      u = (a - 26.5) / 17; e = y + 0.9 + u * (lids === undefined ? 0.5 : lids) - u * u * 1.5;         // the lashes hang like a thread between two nails: that is what makes it a lid and not a hole
      if (u > -1.1 && u < 1.12) {
        if (e > -0.65 && e <= 0.6) return 0; if (e > 0.6 && e <= 3.0 - u * u * 1.5) return l > 0.1 ? 4 : 3; if (e > 3.0 - u * u * 1.5 && e <= 4.0 - u * u * 1.5) return 2; if (e <= -0.65 && e > -1.7) return 3;
      }
    }
    if (y > -4.4 && y < 4.6) { if (lon >= -2 && lon < 6) return 5; if (lon < -2 && lon > -11 && y < 3) return 3; }
    if (y > -5.5 && y <= -4.4 && lon < 6 && lon > -11) return 2;
    u = a / 21; e = y + 7.5 - (m || 0) * u * u; if (u < 1) { if (e > -0.55 && e <= 0.55) return u > 0.72 ? 2 : 0; if (e <= -0.55 && e > -2 && u < 0.6) return 4; if (e <= -2 && e > -3 && u < 0.6) return 2; }
    t = 2.6 + l * 2.5; if (a > 60) t -= 1.1; if (y < -9.4) t -= 0.8;
    return t < 1 ? 1 : t > 4 ? 4 : t | 0;
  }

  // ---------------------------------------------------------------- the brushes
  function clear() {
    var y;
    if (bx1 >= bx0) for (y = by0; y <= by1; y++) { ix.fill(0, y * W + bx0, y * W + bx1 + 1); pid.fill(0, y * W + bx0, y * W + bx1 + 1); }
    bx0 = W; by0 = H; bx1 = -1; by1 = -1; part = 1;
  }
  function grow(x0, y0, x1, y1) { if (x0 < bx0) bx0 = x0; if (y0 < by0) by0 = y0; if (x1 > bx1) bx1 = x1; if (y1 > by1) by1 = y1; }
  // a new part: it draws a dark line around itself on whatever lies under it. n = 0 keeps the same part
  function next() { part++; }
  function set(X, Y, c) { if (X > 0 && Y > 0 && X < W - 1 && Y < H - 1) { ix[Y * W + X] = c; pid[Y * W + X] = part | 128; grow(X, Y, X, Y); } }      // 128: put there on purpose, nothing may tidy it away
  function px(x, y, c) { var X = M.floor(X0 + x * D), Y = M.floor(Y0 - y * D); set(X, Y, c); if (NAT && D > 1.7) { set(X + 1, Y, c); set(X, Y + 1, c); set(X + 1, Y + 1, c); } }
  // Light is three flat planes with a hard edge: what looks up and ahead, what does not, and between them the body's own colour. p = -1..1 towards the light
  function plane(p) { return p > 0.42 ? 0.9 : p < -0.34 ? 0.02 : 0.5; }

  // a limb: two round ends and what is between them, lit as a solid. m: material
  function cap(ax, ay, ra, bx, by, rb, m) {
    var x0, y0, x1, y1, X, Y, dx, dy, q, t, r, nx, ny, d, l, v, r0 = m.r, n = r0.length - 1, i, o, L, e, k;
    ax = X0 + ax * D; ay = Y0 - ay * D; bx = X0 + bx * D; by = Y0 - by * D; ra *= D; rb *= D;
    if (NAT) {                                                   // whole pixels wide, and its middle on a pixel or between two, as its width wants
      n = M.max(2, M.round(ra * 2)); ra = n / 2; if (n & 1) { ax = M.floor(ax) + 0.5; ay = M.floor(ay) + 0.5; } else { ax = M.round(ax); ay = M.round(ay); }
      n = M.max(2, M.round(rb * 2)); rb = n / 2; if (n & 1) { bx = M.floor(bx) + 0.5; by = M.floor(by) + 0.5; } else { bx = M.round(bx); by = M.round(by); } n = r0.length - 1;
    }
    dx = bx - ax; dy = by - ay; q = dx * dx + dy * dy || 1; L = M.sqrt(q);
    r = M.max(ra, rb); var lk = NAT && L > r * 2 && !m.f0;              // a limb of some length is cut, not turned: square at its ends, fuller below the first joint, its light a wedge that runs out
    x0 = M.max(1, M.floor(M.min(ax - ra, bx - rb))); x1 = M.min(W - 2, M.ceil(M.max(ax + ra, bx + rb))); y0 = M.max(1, M.floor(M.min(ay - ra, by - rb))); y1 = M.min(H - 2, M.ceil(M.max(ay + ra, by + rb)));
    if (x1 < x0 || y1 < y0) return; grow(x0, y0, x1, y1);
    for (Y = y0; Y <= y1; Y++) for (X = x0, o = Y * W + x0; X <= x1; X++, o++) {
      nx = X + 0.5 - ax; ny = Y + 0.5 - ay; t = (nx * dx + ny * dy) / q; e = t < 0 ? -t * L : t > 1 ? (t - 1) * L : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; r = ra + (rb - ra) * t; nx -= dx * t; ny -= dy * t; d = nx * nx + ny * ny;
      if (lk) {
        if (e > 0) { if (e > r * 0.72) continue; d -= e * e; if (d > (r - e * 0.5) * (r - e * 0.5)) continue; } else if (d > r * r) continue;
        nx /= r; ny /= r; k = nx * 0.437 - ny * 0.9 + 0.34 - t * 0.68; v = m.a + m.b * (k > 0.42 ? 0.9 : k < -0.42 ? 0.02 : 0.5);
      } else { if (d > r * r) continue; nx /= r; ny /= r; v = m.a + m.b * plane(nx * 0.437 - ny * 0.9); }
      if (m.f) { v = m.f(v, t * L, (nx * dy - ny * dx) / L, X, Y); if (v < -50) continue; }
      i = v < 0 ? 0 : v > n ? n : v | 0; ix[o] = r0[i]; pid[o] = part;
    }
  }
  // a flat shape: pts = [x, y, x, y, ...] in its own frame (origin fx, fy, turned by ang degrees). sh = a palette index or a function (x, y, X, Y) -> index, 0 = nothing
  var qx = new Float32Array(64), qy = new Float32Array(64), xs = new Float32Array(32);
  function poly(pts, sh, fx, fy, ang, sxx, syy) {
    var n = pts.length >> 1, c = M.cos((ang || 0) * RAD), s = M.sin((ang || 0) * RAD), i, j, k, x, y, u, v, ya = 1e9, yb = -1e9, xa = 1e9, xb = -1e9, X, Y, a, b, m, o, fn = typeof sh === 'function';
    sxx = sxx || 1; syy = syy || 1; fx = fx || 0; fy = fy || 0;
    for (i = 0; i < n; i++) { x = pts[i * 2] * sxx; y = pts[i * 2 + 1] * syy; u = X0 + (fx + x * c - y * s) * D; v = Y0 - (fy + x * s + y * c) * D; qx[i] = u; qy[i] = v; if (v < ya) ya = v; if (v > yb) yb = v; if (u < xa) xa = u; if (u > xb) xb = u; }
    ya = M.max(1, M.floor(ya)); yb = M.min(H - 2, M.ceil(yb)); xa = M.max(1, M.floor(xa)); xb = M.min(W - 2, M.ceil(xb)); if (xb < xa || yb < ya) return; grow(xa, ya, xb, yb);
    for (Y = ya; Y <= yb; Y++) {
      k = 0; v = Y + 0.5;
      for (i = 0, j = n - 1; i < n; j = i++) if ((qy[i] > v) !== (qy[j] > v)) { u = qx[i] + (v - qy[i]) / (qy[j] - qy[i]) * (qx[j] - qx[i]); for (m = k++; m > 0 && xs[m - 1] > u; m--) xs[m] = xs[m - 1]; xs[m] = u; }
      for (i = 0; i + 1 < k; i += 2) {
        a = M.max(1, M.ceil(xs[i] - 0.5)); b = M.min(W - 2, M.ceil(xs[i + 1] - 0.5) - 1);
        for (X = a, o = Y * W + a; X <= b; X++, o++) {
          if (fn) { x = (X + 0.5 - X0) / D - fx; y = (Y0 - Y - 0.5) / D - fy; m = sh((x * c + y * s) / sxx, (y * c - x * s) / syy, X, Y); if (!m) continue; } else m = sh;
          ix[o] = m; pid[o] = part;
        }
      }
    }
  }
  // a clean line one fine pixel wide (w = 2: two), no doubled corners
  function line(x0, y0, x1, y1, c, w) {
    if (NAT) w = M.max(1, M.round((w > 1 ? 1.25 : 0.62) * D));
    var a = X0 + x0 * D, b = Y0 - y0 * D, dx = X0 + x1 * D - a, dy = Y0 - y1 * D - b, n = M.max(1, M.ceil(M.max(M.abs(dx), M.abs(dy)))), i, X, Y, st = M.abs(dy) > M.abs(dx);
    for (i = 0; i <= n; i++) { X = M.floor(a + dx * i / n); Y = M.floor(b + dy * i / n); set(X, Y, c); if (w > 1) set(st ? X + 1 : X, st ? Y : Y + 1, c); }
  }

  // a head or anything round that must turn: an egg lit as a solid. half(v) = its half width at height v (-1..1), 0..1.
  // sh(lon, v, light, X, Y, s) -> palette index; lon = degrees from the front of the face, + = its left (the far side); s = -1..1 across
  function egg(x, y, ang, yaw, rx, ry, half, sh) {
    var c = M.cos(ang * RAD), n = M.sin(ang * RAD), R0 = M.max(rx, ry) + 0.5, cx = X0 + x * D, cy = Y0 - y * D, X, Y, u, v, s, w, l, k, i, dx, dy, nz;
    var xa = M.max(1, M.floor(cx - R0 * D)), xb = M.min(W - 2, M.ceil(cx + R0 * D)), ya = M.max(1, M.floor(cy - R0 * D)), yb = M.min(H - 2, M.ceil(cy + R0 * D));
    grow(xa, ya, xb, yb);
    for (Y = ya; Y <= yb; Y++) for (X = xa; X <= xb; X++) {
      dx = (X + 0.5 - cx) / D; dy = (cy - Y - 0.5) / D; u = dx * c + dy * n; v = (dy * c - dx * n) / ry; if (v < -1 || v > 1) continue;
      w = half(v); if (w <= 0) continue; s = u / (rx * w); if (s < -1 || s > 1) continue;
      nz = M.sqrt(1 - s * s); k = s * M.sqrt(1 - v * v * 0.8); l = (k * c - v * n * 0.8) * LX + (k * n + v * c * 0.8) * LY + nz * LZ;
      l = l > 0.72 ? 0.9 : l < 0.3 ? 0.05 : 0.5; i = sh(M.asin(s) / RAD - yaw, v, l, X, Y, s); if (i) { ix[Y * W + X] = i; pid[Y * W + X] = part; }
    }
  }

  // ---------------------------------------------------------------- sheets: anything with a front and a back, bent in three dimensions
  // q: { C columns, N rows, x, y, z: Float32Array(C * N), col: fn(U 0..1 across, V 0..1 down, light -1..1, inner, X, Y) -> index }
  // side: 1 only what is nearer than z0, -1 only what is farther, 2 only what lies between z0 and the middle (z 0), 0 all. Drawn far to near.
  var MAXC = 26, MAXN = 40, nl = new Float32Array(MAXC * MAXN), ex = new Float32Array(MAXC * MAXN), ey = new Float32Array(MAXC * MAXN), ez = new Float32Array(MAXC * MAXN), ord = new Int16Array(MAXC), key = new Float32Array(MAXC);
  function sheet(q, side, z0) {
    var C = q.C, N = q.N, S = q.sub || 1, n = (N - 1) * S + 1, i, j, k, o, a, b, c, d, u, u2, u3, x = q.x, y = q.y, z = q.z, ax, ay, az, bx, by, bz, nx, ny, nz, L, zz, m, w0, w1, w2, w3;
    z0 = z0 || 0;
    for (j = 0; j < C; j++) for (i = 0; i < n; i++) {                 // finer rows on a smooth curve
      a = (i / S) | 0; u = i / S - a; o = i * C + j; k = a * C + j;
      if (u === 0) { ex[o] = x[k]; ey[o] = y[k]; ez[o] = z[k]; continue; }
      b = a > 0 ? k - C : k; c = k + C; d = a + 2 < N ? c + C : c; u2 = u * u; u3 = u2 * u;
      w0 = (-u + 2 * u2 - u3) / 2; w1 = (2 - 5 * u2 + 3 * u3) / 2; w2 = (u + 4 * u2 - 3 * u3) / 2; w3 = (u3 - u2) / 2;
      ex[o] = x[b] * w0 + x[k] * w1 + x[c] * w2 + x[d] * w3; ey[o] = y[b] * w0 + y[k] * w1 + y[c] * w2 + y[d] * w3; ez[o] = z[b] * w0 + z[k] * w1 + z[c] * w2 + z[d] * w3;
    }
    for (i = 0; i < n; i++) for (j = 0; j < C; j++) {                 // light at every knot, on the side with the outer cloth
      o = i * C + j; a = j ? o - 1 : o; b = j < C - 1 ? o + 1 : o; c = i ? o - C : o; d = i < n - 1 ? o + C : o;
      ax = ex[b] - ex[a]; ay = ey[b] - ey[a]; az = ez[b] - ez[a]; bx = ex[d] - ex[c]; by = ey[d] - ey[c]; bz = ez[d] - ez[c];
      nx = by * az - bz * ay; ny = bz * ax - bx * az; nz = bx * ay - by * ax; L = M.sqrt(nx * nx + ny * ny + nz * nz) || 1; nl[o] = (nx * LX + ny * LY + nz * LZ) / L * -(q.turn || 1);
    }
    if (NAT) for (j = 0; j < C; j++) { zz = 0; for (i = 1; i < n; i++) zz += nl[i * C + j]; zz /= n - 1; for (i = 0; i < n; i++) nl[i * C + j] = zz; }      // a fold is one stripe from top to hem
    for (j = 0; j < C - 1; j++) { zz = 0; for (i = 0; i < n; i += S) zz += ez[i * C + j] + ez[i * C + j + 1]; for (k = j; k > 0 && key[k - 1] > zz; k--) { key[k] = key[k - 1]; ord[k] = ord[k - 1]; } key[k] = zz; ord[k] = j; }
    for (m = 0; m < C - 1; m++) {
      j = ord[m]; u = j / (C - 1); u2 = (j + 1) / (C - 1);
      for (i = 0; i < n - 1; i++) {
        o = i * C + j; if (side) { zz = (ez[o] + ez[o + 1] + ez[o + C] + ez[o + C + 1]) / 4 - z0; if (side > 0 ? zz < 0 || side > 1 && zz >= -z0 : zz >= 0) continue; }
        tri(o, o + 1, o + C, u, i / (n - 1), u2, i / (n - 1), u, (i + 1) / (n - 1), q); tri(o + 1, o + C + 1, o + C, u2, i / (n - 1), u2, (i + 1) / (n - 1), u, (i + 1) / (n - 1), q);
      }
    }
  }
  function tri(a, b, c, ua, va, ub, vb, uc, vc, q) {
    var x0 = X0 + ex[a] * D, y0 = Y0 - ey[a] * D, x1 = X0 + ex[b] * D, y1 = Y0 - ey[b] * D, x2 = X0 + ex[c] * D, y2 = Y0 - ey[c] * D;
    var A = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0), inner = (A > 0) === ((q.turn || 1) > 0), xa, xb, ya, yb, X, Y, w0, w1, w2, d0, d1, d2, o, k, la = nl[a], lb = nl[b], lc = nl[c], f = q.col, i1, i2, hit;
    if (A > -0.01 && A < 0.01) return; if (inner) { la = -la; lb = -lb; lc = -lc; }
    xa = M.max(1, M.floor(M.min(x0, x1, x2))); xb = M.min(W - 2, M.ceil(M.max(x0, x1, x2))); ya = M.max(1, M.floor(M.min(y0, y1, y2))); yb = M.min(H - 2, M.ceil(M.max(y0, y1, y2)));
    if (xb < xa || yb < ya) return; grow(xa, ya, xb, yb);
    i1 = 1 / A; d1 = (y2 - y0) * i1; d2 = (y0 - y1) * i1; d0 = -d1 - d2;
    for (Y = ya; Y <= yb; Y++) {
      X = xa + 0.5 - x0; k = Y + 0.5 - y0; w1 = (X * (y2 - y0) - k * (x2 - x0)) * i1; w2 = (k * (x1 - x0) - X * (y1 - y0)) * i1; w0 = 1 - w1 - w2; hit = false;
      for (X = xa, o = Y * W + xa; X <= xb; X++, o++, w0 += d0, w1 += d1, w2 += d2) {
        if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) { if (hit) break; continue; } hit = true;
        i2 = f(ua * w0 + ub * w1 + uc * w2, va * w0 + vb * w1 + vc * w2, la * w0 + lb * w1 + lc * w2, inner, X, Y);
        if (i2) { ix[o] = i2; pid[o] = part; }
      }
    }
  }
  function grid(C, N, o) { var q = { C: C, N: N, x: new Float32Array(C * N), y: new Float32Array(C * N), z: new Float32Array(C * N), sub: 1, turn: 1, col: null }, k; for (k in o) q[k] = o[k]; return q; }

  // A little picture drawn pixel by pixel (b: w x h palette indices, 0 = nothing), its middle at x, y, tilted. It is never turned as a picture is turned: its rows and its
  // columns are slid by whole pixels, so a line in it stays a line. Past 45 degrees it is laid on its side first
  function stamp(b, w, h, x, y, deg) {
    var q = 0, i, j, X, Y, c, t, u, cx, cy, a, e, fx = M.round(X0 + x * D - w / 2) + w / 2, fy = M.round(Y0 - y * D - h / 2) + h / 2; deg = near(0, deg); while (deg > 45) { deg -= 90; q++; } while (deg < -45) { deg += 90; q--; }
    t = M.tan(deg * RAD); u = M.sin(deg * RAD); q &= 3;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
      c = b[j * w + i]; if (!c) continue; cx = i + 0.5 - w / 2; cy = j + 0.5 - h / 2; if (q === 1) { a = cx; cx = cy; cy = -a; } else if (q === 2) { cx = -cx; cy = -cy; } else if (q === 3) { a = cx; cx = -cy; cy = a; }
      cx += M.round(cy * t); X = M.floor(fx + cx); Y = M.floor(fy + cy - M.round(cx * u)); set(X, Y, c);
    }
  }
  // folds as they are drawn: [from U, tone, from U, tone, ...] -> fn(U). They belong to the cloth and go where it goes
  function folds(l) { var t = new Int8Array(129), i, k = 0; for (i = 0; i < 129; i++) { while (k + 2 < l.length && l[k + 2] <= i / 128) k += 2; t[i] = l[k + 1]; } return function (U) { return t[U < 0 ? 0 : U > 1 ? 128 : U * 128 | 0]; }; }
  function step(v, q) { return M.round(v / q) * q; }

  // ---------------------------------------------------------------- finish: contact lines inside, an outline outside
  var TMP = new Uint8Array(W * H);
  function finish() {
    if (NAT) { tidy(); return; }
    var x, y, o, c, p, q, a, x0 = M.max(1, bx0 - 1), x1 = M.min(W - 2, bx1 + 1), y0 = M.max(1, by0 - 1), y1 = M.min(H - 2, by1 + 1);
    if (x1 < x0) return;
    for (y = y0; y <= y1; y++) for (x = x0, o = y * W + x0; x <= x1; x++, o++) {
      c = ix[o]; p = pid[o] & 127;
      if (!c) { a = ix[o - W] || ix[o + W] || ix[o - 1] || ix[o + 1]; TMP[o] = a ? OUT[a] : 0; continue; }
      q = pid[o - 1] & 127; a = pid[o + 1] & 127; if (a > q) q = a; a = pid[o + W] & 127; if (a > q) q = a; a = pid[o - W] & 127; if (a > q) q = a;
      if (q > p) c = DK[DK[c]]; else if (y > 2 && (pid[o - 2 * W] & 127) > p) c = DK[c];
      TMP[o] = c;
    }
    for (y = y0; y <= y1; y++) for (o = y * W + x0, x = o + x1 - x0; o <= x; o++) ix[o] = TMP[o];
    bx0 = x0; bx1 = x1; by0 = y0; by1 = y1;
  }
  // The same for a body of the px kind, the way one goes over a sprite before calling it done: no spur and no pit of one pixel on the edge, no pixel alone
  // in its colour, a dark line where one part lies over another, then the outline: black, and only a darker tone of the thing itself where light falls on it from above
  var RA = new Int16Array(H + 2), RB = new Int16Array(H + 2), IX4 = new Uint32Array(ix.buffer);      // from where to where a row has anything in it
  function rows(x0, x1, y0, y1) {                               // a few pixels wider than what is there, and than what is there above and below: outside of it nothing can change
    var y, o, a, b, e, w0 = x0 >> 2, w1 = x1 >> 2, l0 = 9999, l1, l2, r0 = -1, r1, r2;
    for (y = y0 - 1; y <= y1 + 1; y++) {
      o = y * W >> 2; a = o + w0; e = o + w1; b = e; while (a <= e && IX4[a] === 0) a++; if (a > e) { RA[y] = 9999; RB[y] = -1; continue; } while (IX4[b] === 0) b--; RA[y] = (a - o) * 4 - 4; RB[y] = (b - o) * 4 + 7;
    }
    l1 = RA[y0 - 1]; r1 = RB[y0 - 1]; l2 = RA[y0]; r2 = RB[y0];
    for (y = y0; y <= y1; y++) { l0 = l1; r0 = r1; l1 = l2; r1 = r2; l2 = RA[y + 1]; r2 = RB[y + 1]; RA[y] = M.max(x0, M.min(l0, l1, l2)); RB[y] = M.min(x1, M.max(r0, r1, r2)); }
  }
  function tidy() {
    var x, y, o, c, n, a, b, l, r, u, d, p, x0 = M.max(2, bx0 - 1), x1 = M.min(W - 3, bx1 + 1), y0 = M.max(2, by0 - 1), y1 = M.min(H - 3, by1 + 1), k, I = ix, T = TMP, G = pid;
    if (x1 < x0) return;
    rows(x0 - 1, x1 + 1, y0 - 1, y1 + 1);
    for (k = 0; k < 2; k++) {
      for (y = y0; y <= y1; y++) for (x = M.max(x0, RA[y]), o = y * W + x, x = y * W + M.min(x1, RB[y]), l = I[o - 1], c = I[o]; o <= x; o++, l = c, c = r) {
        r = I[o + 1]; T[o] = c; u = I[o - W]; d = I[o + W]; if (c ? c === l && c === r || c === u && c === d : !l && !r || !u && !d) continue; if (G[o] & 128) continue;
        n = (l ? 1 : 0) + (r ? 1 : 0) + (u ? 1 : 0) + (d ? 1 : 0);
        if (!c) { if (n > 2) { a = l && r ? o - 1 : o - W; T[o] = I[a]; G[o] = G[a] & 127; } continue; }
        if (n < 2) { T[o] = 0; continue; }
        if (c === l || c === r || c === u || c === d) continue;
        T[o] = l && l === r ? l : u && u === d ? u : l && (l === u || l === d) ? l : r && (r === u || r === d) ? r : u || l || r || d;
      }
      for (y = y0; y <= y1; y++) for (o = y * W + M.max(x0, RA[y]), x = y * W + M.min(x1, RB[y]); o <= x; o++) { c = T[o]; I[o] = c; if (!c) G[o] = 0; }
    }
    x0--; x1++; y0--; y1++;
    for (y = y0; y <= y1; y++) for (o = y * W + RA[y], x = y * W + RB[y]; o <= x; o++) {
      c = I[o];
      if (!c) { l = I[o - 1]; r = I[o + 1]; u = I[o - W]; d = I[o + W]; a = d || l || r || u; T[o] = !a ? 0 : d && !u ? LITE[d] || OUT[d] : OUT[a]; continue; }
      p = G[o]; if (p & 128) { T[o] = c; continue; }
      b = G[o - 1] & 127; a = G[o + 1] & 127; if (a > b) b = a; a = G[o + W] & 127; if (a > b) b = a; a = G[o - W] & 127; if (a > b) b = a;
      T[o] = b > p ? DK[DK[c]] : c;
    }
    for (y = y0; y <= y1; y++) for (o = y * W + RA[y], x = y * W + RB[y]; o <= x; o++) I[o] = T[o];
    bx0 = x0; bx1 = x1; by0 = y0; by1 = y1;
  }
  // light, put on after the outline (the smear of a blade, a glint): only where nothing is, unless over
  function glow(X, Y, c, over) { X |= 0; Y |= 0; if (X > 0 && Y > 0 && X < W - 1 && Y < H - 1) { var o = Y * W + X; if (over || !ix[o]) { ix[o] = c; grow(X, Y, X, Y); } } }

  // ================================================================ poses (the tables are at the end of the file)
  // A pose, in pose units (the body's scale turns them into game units; 0, 0 = the floor between the feet, x forward, y up):
  //   h hip   n base of the neck   b spine bow (+ = chest out, arched back)   f / g near / far foot   k [near, far] knee bend side (1 forward)
  //   a sword hand   e elbow side (-1 down / back, 1 up / forward)   s blade angle (0 ahead, 90 up, 180 back)   l blade length (default whole)   sb 1 = blade behind the body
  //   w [x, y] the grip when the blade is NOT in the hand (planted in the floor)
  //   o off hand   oe its elbow   of 1 = in front of the body   fg 1 = fingers spread
  //   r head tilt, degrees (+ = chin up)   q [x, y] head nudge   y the body turned about its own axis (0 = as always, 180 = his back to you; may pass 360)   t the head turned against the body
  //   gl 0..1 a glint at the point of the blade   u [..4] four numbers of the body's own
  //   in 1 an empty scabbard at his belt, 2 the sword is in it (then l: 0)
  // Everything is a number and everything is interpolated.
  var CH = { h: 0, n: 2, b: 4, f: 5, g: 7, k: 9, a: 11, e: 13, s: 14, l: 15, o: 16, oe: 18, of: 19, r: 20, q: 21, y: 23, t: 24, w: 25, pw: 27, fg: 29, gl: 30, sb: 31, u: 32, in: 36 }, NC = 37;
  var XY = { h: 1, n: 1, f: 1, g: 1, a: 1, o: 1, w: 1, q: 1 }, TILT = { tiltF: -11, tiltB: 9, bowed: -16, back: 10 };
  var POSE = {}, BODY = {}, DEF = {};
  function flat(p, B) {
    var v = new Float32Array(NC), k, i, x, sx = B.scale[0], sy = B.scale[1];
    v[9] = v[10] = 1; v[13] = v[18] = -1; v[15] = 1;
    for (k in p) { if ((i = CH[k]) === undefined) continue; x = p[k]; if (XY[k]) { v[i] = x[0] * sx; v[i + 1] = x[1] * sy; } else if (x.length) for (var j = 0; j < x.length; j++) v[i + j] = x[j]; else v[i] = +x; }
    if (p.l !== undefined) v[15] = p.l / (B.poses === 'player' ? 17 : 20);
    if (p.r === undefined && p.v) v[20] = TILT[p.v] || 0;
    if (!p.o) { v[16] = v[0] + 2.6 * sx; v[17] = v[1] + 1.5 * sy; }
    if (p.w) v[27] = 1; else { v[25] = v[11]; v[26] = v[12]; }
    return v;
  }
  // the poses of a clip, stretched to its number of frames if the list is shorter or longer
  function posesOf(who, clip) {
    var B = BODY[who], d = DEF[who][clip], row = d.pose, L, O, Q, i, j, u, n, a, m;
    if (row) return row;
    L = (B.over && B.over[clip]) || (POSE[B.poses] && POSE[B.poses][clip]) || POSE.rival[clip] || POSE.rival.idle; O = B.tweak && B.tweak[clip] || TWEAK[who] && TWEAK[who][clip]; Q = OWN[who] && OWN[who][clip]; if (Q && Q[0].h) { L = Q; O = null; Q = null; }      // OWN: how each of them falls, and the sign of F
    n = d.n; row = [];
    for (i = 0; i < n; i++) {
      u = L.length === n || L.length < 2 ? i : d.loop && !d.loopFrom ? i * L.length / n : i * (L.length - 1) / (n - 1); j = u | 0; u -= j; if (j >= L.length) { j = L.length - 1; u = 0; }
      a = flat(mix2(mix2(L[j], O && O[j]), Q && Q[j]), B); if (u > 0.01) { m = flat(L[(j + 1) % L.length], B); blend(a, a, m, u); } row.push(a);
    }
    return (d.pose = row);
  }
  function mix2(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; if (b) for (k in b) r[k] = b[k]; return r; }
  function near(a, b) { b = (b - a) % 360; return b > 180 ? b - 360 : b < -180 ? b + 360 : b; }
  function blend(o, a, b, t) {                                  // o may be a. Angles take the short way, the turn of the body the way it was written
    var i, v; for (i = 0; i < NC; i++) { v = i === 14 || i === 20 ? near(a[i], b[i]) : b[i] - a[i]; o[i] = a[i] + v * t; }
    return o;
  }

  // The same with a delay down the chain: hips and feet first, then the chest and the head, then the arms, the steel last. T: how far each of the four has come
  var PART = new Uint8Array([0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 2, 2, 2, 3, 3, 2, 2, 2, 2, 1, 1, 1, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2]), LATE = new Float32Array(4);
  function follow(o, a, b, T) {
    var i, v; for (i = 0; i < NC; i++) { v = i === 14 || i === 20 ? near(a[i], b[i]) : b[i] - a[i]; o[i] = a[i] + v * T[PART[i]]; }
    return o;
  }
  // part g of the chain in a movement that is u done: it starts g steps of q late and, with e, arrives (3 - g) steps of q early
  function turn(u, g, q, e) { u = (u - g * q) / (1 - (e ? 3 : g) * q); return u < 0 ? 0 : u > 1 ? 1 : u; }

  // ================================================================ the skeleton: K, in game units
  var K = { hip: [0, 0], neck: [0, 0], mid: [0, 0], U: [0, 1], F: [1, 0], c: [0, 0, 0], sh: [0, 0, 0], shF: [0, 0, 0], el: [0, 0], elF: [0, 0], hand: [0, 0], handF: [0, 0], kn: [0, 0], knF: [0, 0], ft: [0, 0], ftF: [0, 0], hipN: [0, 0, 0], hipF: [0, 0, 0],
    grip: [0, 0], tip: [0, 0], s: 0, L: 0, head: [0, 0], r: 0, yaw: 0, look: 0, off: 0, sb: 0, fg: 0, gl: 0, swN: 1, u: [0, 0, 0, 0], t: 0, act: 0 };
  function joint(o, ax, ay, bx, by, L1, L2, side) {
    var dx = bx - ax, dy = by - ay, d = M.sqrt(dx * dx + dy * dy) || 0.001, p, h; if (d > L1 + L2 - 0.01) { p = d * L1 / (L1 + L2); h = 0; } else { p = (d * d + L1 * L1 - L2 * L2) / (2 * d); h = M.sqrt(M.max(0, L1 * L1 - p * p)); }
    o[0] = ax + dx / d * p - side * dy / d * h; o[1] = ay + dy / d * p + side * dx / d * h;
  }
  // Steel only ever lies on a slope whose steps are even: n along, m aside (8:1 .. 1:1). K.bn, K.bm keep them for the brush
  var SLOPE = [1, 0, 8, 1, 5, 1, 4, 1, 3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 3, 1, 4, 1, 5, 1, 8, 0, 1], SLA = []; (function () { for (var i = 0; i < SLOPE.length; i += 2) SLA.push(M.atan2(SLOPE[i + 1], SLOPE[i]) / RAD); })();
  function slope(a) {                                           // an angle -> the nearest good one
    var q, i, b = 0, d = 99; a = near(0, a); q = M.floor(a / 90); a -= q * 90; for (i = 0; i < SLA.length; i++) if (M.abs(SLA[i] - a) < d) { d = M.abs(SLA[i] - a); b = i; }
    K.bn = SLOPE[b * 2]; K.bm = SLOPE[b * 2 + 1]; if (q & 1) { d = K.bn; K.bn = K.bm; K.bm = d; } return q * 90 + SLA[b];
  }
  var PTS = ['hip', 'neck', 'mid', 'sh', 'shF', 'el', 'elF', 'hand', 'handF', 'kn', 'knF', 'ft', 'ftF', 'hipN', 'hipF', 'grip', 'head'];
  function settle() {                                           // the skeleton of a px body stands on whole pixels: a part that has not moved a pixel has not moved
    var i, o; for (i = 0; i < PTS.length; i++) { o = K[PTS[i]]; o[0] = M.round(o[0] * D) / D; o[1] = M.round(o[1] * D) / D; }
    i = near(-90, K.s); K.s = slope(i > -13 && i < 13 ? -90 : K.s); K.tip[0] = K.grip[0] + M.cos(K.s * RAD) * K.L; K.tip[1] = K.grip[1] + M.sin(K.s * RAD) * K.L; if (K.tip[1] < 0 && K.grip[1] > 0 && !K.planted) { i = K.grip[1] / (K.grip[1] - K.tip[1]); K.L *= i; K.tip[0] = K.grip[0] + (K.tip[0] - K.grip[0]) * i; K.tip[1] = 0; }      // an even slope may be a little steeper: the point stops at the floor
  }
  function reach(o, s, x, y, L) { var dx = x - s[0], dy = y - s[1], d = M.sqrt(dx * dx + dy * dy); d = d > L ? L / d : 1; o[0] = s[0] + dx * d; o[1] = s[1] + dy * d; }
  function solve(v, B) {
    var dx = v[2] - v[0], dy = v[3] - v[1], L = M.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, b = v[4] * B.scale[0], ph, c, s, rs = B.shoulder, q, p, A = B.arm, G = B.leg;
    K.hip[0] = v[0]; K.hip[1] = v[1]; K.neck[0] = v[2]; K.neck[1] = v[3]; K.mid[0] = (v[0] + v[2]) / 2 + uy * b; K.mid[1] = (v[1] + v[3]) / 2 - ux * b;
    dx = v[2] - K.mid[0]; dy = v[3] - K.mid[1]; L = M.sqrt(dx * dx + dy * dy) || 1; ux = K.U[0] = dx / L; uy = K.U[1] = dy / L; K.F[0] = uy; K.F[1] = -ux;
    K.yaw = v[23]; ph = (B.face + v[23]) * RAD; c = M.cos(ph); s = M.sin(ph); K.cos = c; K.sin = s;
    K.c[0] = v[2] - ux * B.drop; K.c[1] = v[3] - uy * B.drop;
    K.sh[0] = K.c[0] - uy * s * rs; K.sh[1] = K.c[1] + ux * s * rs; K.sh[2] = c * rs; K.shF[0] = K.c[0] + uy * s * rs; K.shF[1] = K.c[1] - ux * s * rs; K.shF[2] = -c * rs;
    q = B.hipw; K.hipN[0] = v[0] - s * q; K.hipN[1] = v[1]; K.hipN[2] = c * q; K.hipF[0] = v[0] + s * q; K.hipF[1] = v[1]; K.hipF[2] = -c * q;
    K.swN = K.sh[2] >= -1 ? 1 : 0;
    reach(K.hand, K.sh, v[11], v[12], A[0] + A[1]); reach(K.handF, K.shF, v[16], v[17], A[0] + A[1]);
    joint(K.el, K.sh[0], K.sh[1], K.hand[0], K.hand[1], A[0], A[1], v[13]); joint(K.elF, K.shF[0], K.shF[1], K.handF[0], K.handF[1], A[0], A[1], v[18]);
    K.ft[0] = v[5]; K.ft[1] = v[6]; K.ftF[0] = v[7]; K.ftF[1] = v[8];
    joint(K.kn, K.hipN[0], K.hipN[1], v[5], v[6] + B.ankle, G[0], G[1], v[9]); joint(K.knF, K.hipF[0], K.hipF[1], v[7], v[8] + B.ankle, G[0], G[1], v[10]);
    if (K.kn[1] < 1.9) K.kn[1] = 1.9; if (K.knF[1] < 1.9) K.knF[1] = 1.9; if (K.el[1] < 1.6) K.el[1] = 1.6; if (K.elF[1] < 1.6) K.elF[1] = 1.6; if (K.hand[1] < 1.4) K.hand[1] = 1.4; if (K.handF[1] < 1.4) K.handF[1] = 1.4;
    q = v[27]; K.grip[0] = K.hand[0] + (v[25] - v[11]) * q; K.grip[1] = K.hand[1] + (v[26] - v[12]) * q;
    K.s = v[14]; K.L = v[15] * B.blade;
    if (K.grip[1] + M.sin(v[14] * RAD) * K.L < 0 && K.grip[1] > 0 && q < 0.5) { p = M.asin(M.max(-1, -K.grip[1] / K.L)) / RAD; K.s = M.cos(v[14] * RAD) >= 0 ? p : 180 - p; }      // steel does not go through the floor
    K.tip[0] = K.grip[0] + M.cos(K.s * RAD) * K.L; K.tip[1] = K.grip[1] + M.sin(K.s * RAD) * K.L;
    K.r = v[20]; K.look = v[23] + v[24]; q = v[20] * RAD;
    // the head sits on the neck: half way between the line of the spine and its own tilt
    K.head[0] = v[2] + (ux * 0.65 - M.sin(q) * 0.35) * B.head[0] + uy * B.head[1] + v[21]; K.head[1] = v[3] + (uy * 0.65 + M.cos(q) * 0.35) * B.head[0] - ux * B.head[1] + v[22];
    K.planted = v[27] > 0.5; K.off = v[19] > 0.5 ? 1 : 0; K.sb = v[31] > 0.5 ? 1 : 0; K.fg = v[29]; K.gl = v[30]; K.in = v[36]; K.u[0] = v[32]; K.u[1] = v[33]; K.u[2] = v[34]; K.u[3] = v[35];
    return K;
  }

  // ================================================================ live cloth
  // def.cloth = [{ id, C, N, th: [from, to] (degrees around the body, 0 = the way he faces, 90 = the side nearest to you, 180 = his back),
  //   pin 'neck' | 'hip' | fn(K, out), top: [front, side] radius, drop: how far down the bone, yoke: [front, side, drop] a second pinned row (the shoulders),
  //   hem: [front, side] radius, len (number or fn(theta)), mem 0..1 how much it remembers its cut, air how much the wind has of it, weight, col, sub }]
  // a chain (id, chain: true, at: fn(K, out), N, len, w) is one line of cloth, drawn as a band
  var PT = [0, 0, 0], AX = [0, 0];
  function ringPt(q, K, th, rf, rsd, down, o) {                 // a point of a ring around the spine, in local space
    var c = M.cos(th), s = M.sin(th), f = rf * c * K.cos - rsd * s * K.sin, z = rf * c * K.sin + rsd * s * K.cos, x = q.pin === 'hip' ? K.hip[0] : K.neck[0], y = q.pin === 'hip' ? K.hip[1] : K.neck[1];
    o[0] = x + K.F[0] * f - K.U[0] * down; o[1] = y + K.F[1] * f - K.U[1] * down; o[2] = z;
  }
  function cloths(B) {                                          // the state of all of a body's cloth
    return B.cloth.map(function (q) {
      var C = q.chain ? 1 : q.C, n = C * q.N, s = { q: q, C: C, N: q.N, x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n), ox: new Float32Array(n), oy: new Float32Array(n), oz: new Float32Array(n), rx: new Float32Array(n), ry: new Float32Array(n), rz: new Float32Array(n),
        len: new Float32Array(n), wid: new Float32Array(n), pins: q.chain ? 1 : q.yoke ? 2 : 1, first: true, g: grid(q.chain ? 2 : C, q.N, { sub: q.sub || 2, col: q.col }) };
      return s;
    });
  }
  function shape(s, B, K) {                                     // where the cut of the cloth would have every point: rx, ry, rz (local)
    var q = s.q, C = s.C, N = s.N, i, j, o, th, v, a, b, len, w, r;
    if (q.chain) { q.at(K, PT); for (i = 0; i < N; i++) { v = i / (N - 1); s.rx[i] = PT[0] + (q.dir ? q.dir[0] : -0.15) * q.len * v; s.ry[i] = PT[1] - q.len * v; s.rz[i] = PT[2]; if (s.first && i) s.len[i] = q.len / (N - 1); } return; }
    a = q.lean === undefined ? 0.5 : q.lean; AX[0] = -K.U[0] * a; AX[1] = -K.U[1] * a - (1 - a); w = M.sqrt(AX[0] * AX[0] + AX[1] * AX[1]) || 1; AX[0] /= w; AX[1] /= w;
    for (j = 0; j < C; j++) {
      th = (q.th[0] + (q.th[1] - q.th[0]) * j / (C - 1)) * RAD;
      ringPt(q, K, th, q.top[0], q.top[1], q.drop || 0, PT); s.rx[j] = PT[0]; s.ry[j] = PT[1]; s.rz[j] = PT[2]; b = 0;
      if (q.yoke) {
        r = M.abs(M.sin(th)); ringPt(q, K, th, q.yoke[0], q.yoke[1], q.yoke[2] + r * (q.yoke[3] || 0), PT); o = C + j;
        w = M.sin(th); if (w > 0) { w *= w * (q.follow || 0); PT[0] += (K.el[0] - K.sh[0]) * w; PT[1] += (K.el[1] - K.sh[1] + B.arm[0] * 0.8) * w; } else { w *= w * (q.follow || 0); PT[0] += (K.elF[0] - K.shF[0]) * w; PT[1] += (K.elF[1] - K.shF[1] + B.arm[0] * 0.8) * w; }
        s.rx[o] = PT[0]; s.ry[o] = PT[1]; s.rz[o] = PT[2]; b = 1;
      }
      len = typeof q.len === 'function' ? q.len(th / RAD) : q.len; r = b * C + j; w = q.yoke ? q.yoke : q.top;
      for (i = b + 1; i < N; i++) {
        v = (i - b) / (N - 1 - b); o = i * C + j; a = v * (1.6 - 0.6 * v);
        ringPt(q, K, th, w[0] + (q.hem[0] - w[0]) * a, w[1] + (q.hem[1] - w[1]) * a, 0, PT);
        // the ring's own offset from the axis, carried down along the fall of the cloth
        s.rx[o] = PT[0] - (q.pin === 'hip' ? K.hip[0] : K.neck[0]) + s.ax + AX[0] * len * v; s.ry[o] = (PT[1] - (q.pin === 'hip' ? K.hip[1] : K.neck[1])) * 0.5 + s.ay + AX[1] * len * v; s.rz[o] = PT[2];
      }
    }
  }
  function rests(s) {                                           // the lengths of the threads, measured once on the standing cut
    var i, j, o, C = s.C;
    for (i = 0; i < s.N; i++) for (j = 0; j < C; j++) { o = i * C + j; if (i) s.len[o] = dist(s, o, o - C); if (j) s.wid[o] = dist(s, o, o - 1); }
  }
  function dist(s, a, b) { var x = s.rx[a] - s.rx[b], y = s.ry[a] - s.ry[b], z = s.rz[a] - s.rz[b]; return M.sqrt(x * x + y * y + z * z) || 0.01; }
  var CO = new Float32Array(9 * 5);                             // what cloth cannot pass: from, to (local x y z), radius
  function solids(B, K) {
    var r = B.solid || [5, 4.6, 3.1];
    CO[0] = K.neck[0]; CO[1] = K.neck[1] - 3; CO[2] = 0; CO[3] = K.mid[0]; CO[4] = K.mid[1]; CO[5] = 0; CO[6] = r[0];
    CO[9] = K.mid[0]; CO[10] = K.mid[1]; CO[11] = 0; CO[12] = K.hip[0]; CO[13] = K.hip[1]; CO[14] = 0; CO[15] = r[1];
    CO[18] = K.hipN[0]; CO[19] = K.hipN[1]; CO[20] = K.hipN[2]; CO[21] = K.kn[0]; CO[22] = K.kn[1]; CO[23] = K.hipN[2]; CO[24] = r[2];
    CO[27] = K.hipF[0]; CO[28] = K.hipF[1]; CO[29] = K.hipF[2]; CO[30] = K.knF[0]; CO[31] = K.knF[1]; CO[32] = K.hipF[2]; CO[33] = r[2];
    CO[36] = K.kn[0]; CO[37] = K.kn[1]; CO[38] = K.hipN[2]; CO[39] = K.ft[0]; CO[40] = K.ft[1] + 2; CO[41] = K.hipN[2]; CO[42] = r[2] - 0.6;
    for (var k = 0; k < 5; k++) { var b = k * 9, o = k * 8, dx = CO[b + 3] - CO[b], dy = CO[b + 4] - CO[b + 1], dz = CO[b + 5] - CO[b + 2]; CD[o] = CO[b]; CD[o + 1] = CO[b + 1]; CD[o + 2] = CO[b + 2]; CD[o + 3] = dx; CD[o + 4] = dy; CD[o + 5] = dz; CD[o + 6] = dx * dx + dy * dy + dz * dz + 0.001; CD[o + 7] = CO[b + 6]; }
  }
  var CD = new Float64Array(5 * 8);                             // the same, ready for push(): from, way, its length squared, radius
  function push(sx, sy, sz, o, n, ax, ay, dir) {
    var k, c = CD, cx, cy, cz, px_, py, pz, dx, dy, dz, t, d, r, hit;
    for (; o < n; o++) {
      px_ = dir * (sx[o] - ax); py = sy[o] - ay; pz = sz[o]; hit = false;
      for (k = 0; k < 40; k += 8) {
        r = c[k + 7]; dx = c[k + 3]; dy = c[k + 4]; dz = c[k + 5]; cx = px_ - c[k]; cy = py - c[k + 1]; cz = pz - c[k + 2];
        t = (cx * dx + cy * dy + cz * dz) / c[k + 6]; t = t < 0 ? 0 : t > 1 ? 1 : t;
        dx = cx - dx * t; dy = cy - dy * t; dz = cz - dz * t; d = dx * dx + dy * dy + dz * dz; if (d >= r * r) continue;
        d = M.sqrt(d) || 0.01; d = (r - d) / d; px_ += dx * d; py += dy * d; pz += dz * d; hit = true;
      }
      if (hit) { sx[o] = ax + dir * px_; sy[o] = py + ay; sz[o] = pz; }
    }
  }
  // How long nothing of him has moved by more than a breath (s.rest). In a hold the cloth runs out within half a second and then lies in three drawings that
  // take turns, eight a second (s.beat): cloth that is held, not cloth that is computed
  function rest(s, a, d, dt, now, wx, dir) {
    var r = s.ref, k, v, m = d.rise || d.deep !== undefined || a.hurt > 0 || M.abs(wx - s.wind) > 70 || r[8] !== dir;
    for (k = 0; k < 8 && !m; k++) { v = k === 6 ? a.x : k === 7 ? a.y : K[REST[k >> 1]][k & 1]; if (M.abs(v - r[k]) > (k < 6 ? 2.4 : 1.1)) m = true; }
    s.beat = M.floor(now * 7.6) % 3; if (!m) { s.rest += dt; return; }
    s.rest = 0; s.wind = wx; r[8] = dir; for (k = 0; k < 8; k++) r[k] = k === 6 ? a.x : k === 7 ? a.y : K[REST[k >> 1]][k & 1];
  }
  var REST = ['neck', 'hip', 'el'];
  function pinOf(s, K) { if (s.q.chain) { s.q.at(K, PT); return; } PT[0] = s.ax; PT[1] = s.ay; }
  // one frame of cloth. ax, ay: the actor in the world (y up); wind in units a second
  // the steps of one piece of cloth: the hot part, everything it reads in its own names
  function fall(s, st, q, steps, h, mem, d, it, p, C, N, ax, ay, dir, dt, wq, hush, tq, jump) {
    var X = s.x, Y = s.y, Z = s.z, OX = s.ox, OY = s.oy, OZ = s.oz, RX = s.rx, RY = s.ry, RZ = s.rz, LEN = s.len, WID = s.wid, S = WV, n = C * N, k, o, i, j, c, w, l, a0, a1, vx, vy, vz, fl, dx, dy, dz, x, y, z, v, sh, live,
      air = d * h > 0.5 ? 0.5 : d * h, fall_ = (q.weight || 260) * h * (st.drift ? -0.3 : 1), flut = q.flutter === undefined ? 1 : q.flutter, t1 = tq * 2.1, t2 = tq * 5.3, damp = q.damp && !jump ? M.min(0.5, q.damp * h) : 0, dvx = (ax - st.ax) / dt, dvy = (ay - st.ay) / dt, calm_ = st.rest > 0.12, slow = 1 - 9 * h;
    for (k = 1; k <= steps; k++) {
      w = 1 / (steps - k + 1); sh = s.h; live = sh > 0;
      for (o = 0; o < p; o++) { x = OX[o] = X[o]; y = OY[o] = Y[o]; z = OZ[o] = Z[o]; X[o] = x + (ax + dir * RX[o] - x) * w; Y[o] = y + (ay + RY[o] - y) * w; Z[o] = z + (RZ[o] - z) * w; }
      for (i = s.pins, o = p; i < N; i++) for (w = i / (N - 1), a1 = mem * (1.4 - 0.7 * w), c = 0; c < C; c++, o++) {
        x = X[o]; y = Y[o]; z = Z[o];
        if (live) { vx = (x - OX[o]) / sh; vy = (y - OY[o]) / sh; vz = (z - OZ[o]) / sh; } else vx = vy = vz = 0;
        v = t1 + x * 0.06 + o * 0.35; l = t2 - y * 0.11;
        fl = (S[(v > -20 ? v : -20) * 325.949 + 8192 & 2047] * 14 + S[(l > -20 ? l : -20) * 325.949 + 8192 & 2047] * 7) * hush;
        vx += (wq + fl * w * flut - vx) * air; vy -= vy * air * 0.8; vz += (fl * 0.4 * w - vz) * air; vy -= fall_;
        if (damp) { vx += (dvx - vx) * damp; vy += (dvy - vy) * damp; }      // damp: how soon it stops swinging about its wearer (default never)
        if (calm_) { vx *= slow; vz *= slow; if (vy > 0) vy *= slow; }
        OX[o] = x; OY[o] = y; OZ[o] = z; X[o] = x + vx * h; Y[o] = y + vy * h; Z[o] = z + vz * h;
        if (mem > 0) { x = X[o]; y = Y[o]; z = Z[o]; X[o] = x + (ax + dir * RX[o] - x) * a1; Y[o] = y + (ay + RY[o] - y) * a1; Z[o] = z + (RZ[o] - z) * a1 * 1.5; }
      }
      s.h = h;
      for (j = 0; j < it; j++) {
        for (o = p, c = 0; o < n; o++) {                    // down the threads, then across
          a0 = o - C; dx = X[o] - X[a0]; dy = Y[o] - Y[a0]; dz = Z[o] - Z[a0]; l = M.sqrt(dx * dx + dy * dy + dz * dz) || 0.01; w = (l - LEN[o]) / l; a1 = a0 < p ? 1 : 0.62;
          X[o] -= dx * w * a1; Y[o] -= dy * w * a1; Z[o] -= dz * w * a1; if (a0 >= p) { a1 = 0.38; X[a0] += dx * w * a1; Y[a0] += dy * w * a1; Z[a0] += dz * w * a1; }
          if (c) { a0 = o - 1; dx = X[o] - X[a0]; dy = Y[o] - Y[a0]; dz = Z[o] - Z[a0]; l = M.sqrt(dx * dx + dy * dy + dz * dz) || 0.01; v = WID[o]; w = (l - v) / l * (l > v ? 0.5 : 0.14); dx *= w; dy *= w; dz *= w; X[o] -= dx; Y[o] -= dy; Z[o] -= dz; X[a0] += dx; Y[a0] += dy; Z[a0] += dz; }
          if (++c === C) c = 0;
        }
        if (q.solid !== false && j === it - 1) push(X, Y, Z, p, n, ax, ay, dir);
        for (o = p; o < n; o++) if (ay > -3 && Y[o] < 0.4) { Y[o] = 0.4; OX[o] += (X[o] - OX[o]) * 0.45; }
      }
      for (o = p; o < n; o++) { a0 = o - C; dx = X[o] - X[a0]; dy = Y[o] - Y[a0]; dz = Z[o] - Z[a0]; l = M.sqrt(dx * dx + dy * dy + dz * dz); a1 = LEN[o] * 1.06; if (l > a1) { w = a1 / l; X[o] = X[a0] + dx * w; Y[o] = Y[a0] + dy * w; Z[o] = Z[a0] + dz * w; } }
    }
  }
  function simulate(st, B, K, ax, ay, dir, dt0, wx) {
    var dt = dt0, wq, hush, tq, n, s, q, i, j, k, o, C, N, p, steps, h, vx, vy, vz, w, it, dx, dy, dz, d, l, jump = M.abs(ax - st.ax) + M.abs(ay - st.ay) > 46, mem, t = st.time, fl, a0, a1;
    solids(B, K); st.drift = EXTRA[K.clip] && EXTRA[K.clip].drift || 0;      // no weight: the cut of the cloth itself opens and rises, by this much at the hem
    for (n = 0; n < st.cloth.length; n++) {
      s = st.cloth[n]; q = s.q; C = s.C; N = s.N; dt = dt0; wq = q.against ? -wx : wx; hush = 1; tq = t;
      if (q.stops && st.shut) dt = 0;      // it stops when time stops, in the middle of a fold
      if (q.still && st.alone) { hush = 0; wq = 0; }
      if (st.rest > 0 && !(q.stops && st.shut)) hush *= M.max(0, 1 - st.rest * 2.6);
      s.ax = (q.pin === 'hip' ? K.hip[0] : K.neck[0]) - K.U[0] * ((q.yoke ? q.yoke[2] : q.drop || 0)); s.ay = (q.pin === 'hip' ? K.hip[1] : K.neck[1]) - K.U[1] * ((q.yoke ? q.yoke[2] : q.drop || 0));
      if (s.first) { shape(s, B, B.stand); if (!q.chain) { s.ax = (q.pin === 'hip' ? B.stand.hip[0] : B.stand.neck[0]); s.ay = (q.pin === 'hip' ? B.stand.hip[1] : B.stand.neck[1]) - (q.yoke ? q.yoke[2] : q.drop || 0); shape(s, B, B.stand); rests(s); }
        s.ax = (q.pin === 'hip' ? K.hip[0] : K.neck[0]) - K.U[0] * ((q.yoke ? q.yoke[2] : q.drop || 0)); s.ay = (q.pin === 'hip' ? K.hip[1] : K.neck[1]) - K.U[1] * ((q.yoke ? q.yoke[2] : q.drop || 0)); }
      if (st.rest < 0.5 || s.first || jump) s.lies = false; else { pinOf(s, K); if (!s.lies) { s.lies = true; s.tw = t; s.lx = ax; s.ly = ay; s.px = PT[0]; s.py = PT[1]; s.ox.set(s.x); s.oy.set(s.y); s.oz.set(s.z); } lie(s, st, ax, ay, dir, t, hush === 0 && q.still && st.alone || q.stops && st.shut ? 0 : (0.95 + M.min(1.8, M.abs(wq) * 0.01)) * M.min(1.2, q.flutter === undefined ? 1 : q.flutter)); continue; }
      shape(s, B, K); p = s.pins * C; if (st.drift) for (o = p; o < C * N; o++) { w = ((o / C | 0) - s.pins + 1) / (N - s.pins); l = s.rx[o] - K.hip[0]; d = st.drift + 0.1 * M.sin(t * 1.3 + w * 2 + n); s.ry[o] += (s.ax === undefined ? 0 : s.ay - s.ry[o]) * w * d; s.rx[o] += (l + (s.rx[o] < s.ax ? -4 : 3)) * w * 1.1; }
      if (s.first) { for (o = 0; o < C * N; o++) { s.x[o] = s.ox[o] = ax + dir * s.rx[o]; s.y[o] = s.oy[o] = ay + s.ry[o]; s.z[o] = s.oz[o] = s.rz[o]; } s.first = false; }
      else if (jump) { dx = ax - st.ax; dy = ay - st.ay; for (o = 0; o < C * N; o++) { s.x[o] += dx; s.ox[o] += dx; s.y[o] += dy; s.oy[o] += dy; } }
      if (dt > 0) {
        steps = M.min(7, M.max(1, M.ceil(dt * 90))); h = dt / steps; mem = 1 - M.pow(1 - (q.mem === undefined ? 0.03 : q.mem) , h * 90); d = q.air === undefined ? 2.4 : q.air; it = q.it || 3;
        fall(s, st, q, steps, h, mem, d, it, p, C, N, ax, ay, dir, dt, wq, hush, tq, jump);
      }
      if (q.chain) band(s, ax, ay, dir, t); else for (o = 0; o < C * N; o++) { s.g.x[o] = dir * (s.x[o] - ax); s.g.y[o] = s.y[o] - ay; s.g.z[o] = s.z[o]; }
      whole(s, st.slow ? 0.85 : 0.55);
    }
    st.ax = ax; st.ay = ay;
  }
  function lie(s, st, ax, ay, dir, t, amp) {                    // the drawing of a piece at rest: where it came to lie, its hem a pixel this way, that way, or not
    var C = s.C, N = s.N, g = s.g, o, i, w, f = st.beat * 2.094 + (s.q.ph || 0), dx = PT[0] - s.px, dy = PT[1] - s.py, x = s.x, y = s.y;
    if (s.q.chain) { band(s, s.lx - dir * dx, s.ly - dy, dir, s.tw + st.beat * 0.4); C = 2; } else for (o = 0; o < C * N; o++) { g.x[o] = dir * (x[o] - s.lx) + dx; g.y[o] = y[o] - s.ly + dy; g.z[o] = s.z[o]; }
    if (amp > 0) for (o = C; o < C * N; o++) { i = (o / C) | 0; w = i / (N - 1); w *= w * amp; g.x[o] += w * wave(f + i * 0.7 + (s.q.chain ? 0 : (o % C) * 0.45)); g.y[o] += w * 0.5 * wave(f + 1.7 + i * 0.7 + (s.q.chain ? 0 : (o % C) * 0.45)); if (ay > -3 && g.y[o] + ay < 0.4) g.y[o] = 0.4 - ay; }
    whole(s, 0.5);
  }
  function whole(s, w) {
    var dx, dy, o, l;
    if (NAT) {                                                // a knot of the cloth is drawn on a whole pixel and stays there until it is well on its way to the next: no hem that shivers
      dx = s.g.x; dy = s.g.y; if (!s.sx) { s.sx = new Int16Array(dx.length); s.sy = new Int16Array(dx.length); }
      for (o = 0; o < dx.length; o++) { l = dx[o] * D; if (M.abs(l - s.sx[o]) > w) s.sx[o] = M.round(l); dx[o] = s.sx[o] / D; l = dy[o] * D; if (M.abs(l - s.sy[o]) > w) s.sy[o] = M.round(l); dy[o] = s.sy[o] / D; }
    }
  }
  // How far apart two bodies stand as they are drawn now, along the way d from A to L: the fewest units between a pixel of A and one of L in the same row (three rows of
  // tolerance). Below 0 they lie over each other. null: no row holds both, or one of them is not there
  function between(A, L, d, clock) {
    var a, b, y, k, u, v, best = null, front = {}; if (!A.def || !L.def || !A.def.hd || !L.def.hd || A.hidden || L.hidden) return null; advance(A, clock); a = stateOf(A); advance(L, clock); b = stateOf(L);
    function rows_(q, o, way, f) {                              // the pixel of every row that is farthest along the way
      var w = q.rx1 - q.rx0 + 1, x, y, i, dir = o.flip ? -1 : 1, m, X, Y; for (y = q.ry0; y <= q.ry1; y++) { m = null; for (x = 0, i = (y - q.ry0) * w; x < w; x++) if (q.raw[i + x]) { X = (o.x + dir * (x + q.rx0 + 0.5 - X0) / q.d) * way; if (m === null || X > m) m = X; } if (m !== null) { Y = M.round(o.y + (y + 0.5 - Y0) / q.d); f(Y, m); } }
    }
    rows_(a, A, d, function (Y, m) { if (front[Y] === undefined || m > front[Y]) front[Y] = m; });
    rows_(b, L, -d, function (Y, m) { for (k = -3; k <= 3; k++) { u = front[Y + k]; if (u === undefined) continue; v = -m - u; if (best === null || v < best) best = v; } }); return best;
  }
  // put a body dx further on, cloth, feet and all, as if it had always been there
  function shift(a, dx) { var s = stateOf(a), i, k, q; a.x += dx; s.px += dx; s.ax += dx; s.feet.x += dx; for (i = 0; i < s.cloth.length; i++) { q = s.cloth[i]; q.lx += dx; for (k = 0; k < q.x.length; k++) { q.x[k] += dx; q.ox[k] += dx; } } }
  function band(s, ax, ay, dir, t) {                            // a chain widened into a strip that twists slowly as it flies
    var N = s.N, g = s.g, i, a, b, dx, dy, l, w, tw;
    for (i = 0; i < N; i++) {
      a = i ? i - 1 : 0; b = i < N - 1 ? i + 1 : i; dx = dir * (s.x[b] - s.x[a]); dy = s.y[b] - s.y[a]; l = M.sqrt(dx * dx + dy * dy) || 1; tw = t * 1.3 + i * 0.55 + (s.q.ph || 0); w = (s.q.wid ? s.q.wid(i / (N - 1)) : s.q.w) * (0.72 + 0.28 * M.cos(tw)) / 2;
      g.x[i * 2] = dir * (s.x[i] - ax) - dy / l * w; g.y[i * 2] = s.y[i] - ay + dx / l * w; g.x[i * 2 + 1] = dir * (s.x[i] - ax) + dy / l * w; g.y[i * 2 + 1] = s.y[i] - ay - dx / l * w; g.z[i * 2] = s.z[i] + M.sin(tw) * w; g.z[i * 2 + 1] = s.z[i] - M.sin(tw) * w;
    }
  }
  function kickCloth(st, vx, vy) { var n, s, o, w; for (n = 0; n < st.cloth.length; n++) { s = st.cloth[n]; for (o = s.pins * s.C; o < s.C * s.N; o++) { w = ((o / s.C) | 0) / (s.N - 1) * (0.7 + 0.6 * M.abs(M.sin(o * 12.9))) * (s.h || 0.01); s.ox[o] -= vx * w; s.oy[o] -= vy * w; } } }

  // ================================================================ from an actor's clock to a pose: what lies between two frames
  var PH = { i: 0, j: 0, u: 0 };
  function phase(a, d) {
    var t = a.t, n, q, i;
    if (a.seg > 0) { n = a.f1 - a.f0 + 1; q = M.max(0, n * t / (a.seg * 1000)); i = q | 0; if (i >= n - 1) { PH.i = PH.j = a.f0 + n - 1; PH.u = 0; } else { PH.i = a.f0 + i; PH.j = PH.i + 1; PH.u = q - i; } return PH; }
    if (t < 0) t = d.loop ? d.total + t % d.total : 0;      // a clip that runs backwards (down a ladder)
    if (t >= d.total) { if (d.loopFrom && d.tail > 0) t = d.total - d.tail + (t - d.total) % d.tail; else if (d.loop) t %= d.total; else { PH.i = PH.j = d.n - 1; PH.u = 0; return PH; } }
    n = a.pre > 0 && a.t < a.pre ? 19 * a.rate : 0;              // the world may stop on the very tick before the blow: the blow is there one tick early, whole
    if (n && a.pre - a.t <= n) { PH.i = PH.j = d.contact >= 0 ? d.contact : 0; PH.u = 0; return PH; }
    for (i = 0; i < d.n - 1; i++) { if (t < d.dur[i]) break; t -= d.dur[i]; }
    PH.i = i; PH.u = M.min(1, t / (n && i + 1 === d.contact ? M.max(1, d.dur[i] - n) : d.dur[i])); PH.j = i + 1 < d.n ? i + 1 : d.loop ? d.loopFrom || 0 : i; return PH;
  }
  function late(u) { return u < 0.3 ? 0 : (u - 0.3) / 0.7; }     // on the slow clock a key pose is held for a third of its frame: strong poses, few drawings between them
  function smooth(u) { return u * u * (3 - 2 * u); }
  // How a frame becomes the next. Into a blow: the body sinks a little further into its wind-up, then all of it at once.
  // Out of a blow: the pose of the hit is held, whole and still, before it lets go.
  function warp(u, i, j, c, slow) {
    if (j === c && i < c) return u < 0.35 ? -0.16 * M.sin(u / 0.35 * M.PI) : M.pow((u - 0.35) / 0.65, 2.2);
    if (i === c) return u < 0.45 ? 0 : smooth((u - 0.45) / 0.55);
    return slow ? smooth(u) : u * 0.35 + smooth(u) * 0.65;
  }
  // a clip of poses7.js with snap: each key is held (creeping on a little) for that share of its frame, then the body is thrown into the next
  function snapTo(u, k) { return u < k ? 0.05 * M.sin(u / k * M.PI / 2) : 0.05 + 0.95 * M.pow((u - k) / (1 - k), 1.6); }
  // q: one step of the chain (a frame of the screen) as a share of this frame. On the contact all of it is there: a blow is never late, nor in pieces
  function poseAt(who, clip, i, j, u, o, q) {
    var L = posesOf(who, clip), d = DEF[who][clip], g, v, k; if (i === j) return blend(o, L[i], L[i], 0); q = M.min(0.12, q || 0); k = d.snap ? d.snap.length ? d.snap[i] : d.snap : 0;
    for (g = 0; g < 4; g++) { v = turn(u, g, q, j === d.contact); LATE[g] = d.even ? u : d.snap ? snapTo(v, k) : warp(v, i, j, d.contact, d.dur[i] > 200); }
    return follow(o, L[i], L[j], LATE);
  }
  var FAST = { hit: 0.03, launch: 0.03, stagger: 0.03, tumble: 0.04, parry: 0, iai: 0, clash: 0.03, lock: 0.05, strike: 0.06, slash2: 0.05, thrust: 0.05, dash: 0.05, leap: 0.05 };

  // ================================================================ he has read a description of a person
  // def.manner = { level: 0 no fixed head, breath: how deep (1), wait: seconds between the first sign of a movement and the movement, echo: seconds he is ahead of you }
  // (true or left out for a Rival = the plain manner; false = none; the player has none). Only while he is alone: standing, in a stance that is held, or in
  // a clip he plays to himself. Not one frame of a blow is touched, and no picture of a stance either: only what lies between.
  //   - the head is hung in space, level and exact. The body goes on under it; when that has stopped, the head follows in one step
  //   - he does not breathe, sway or blink. If you move, he takes one breath
  //   - between two positions he moves at one speed: no slow start, no slow end
  // On the state: alone, shut (nothing in the two of you has moved for a moment), own (his own clock: runs only when he or you move), soon (1 .. 0: about to move)
  var YOU = { at: -9, it: 0, x: 0, y: 0 }, MANNER = { level: 1, breath: 1, wait: 0, echo: 0 }, NOTHING = { level: 0, breath: 0, wait: 0, echo: 0 };
  var SOLO = { stand: 1, turnaway: 2, backwall: 2, idle: 1, tell_S: 1, tell_G: 1, tell_F: 1, taunt: 2, taunt2: 2, victory: 2, bow: 2, sheathe: 2 };      // 1 the head is hung too
  function mannerOf(B) { var m = B.manner, k; if (B.mann) return B.mann; if (m === false || m === undefined && B.from === 'player') return (B.mann = NOTHING); B.mann = {}; for (k in MANNER) B.mann[k] = m && m[k] !== undefined ? m[k] : MANNER[k]; return B.mann; }
  function held(a, d) { return a.clip === 'idle' || SOLO[a.clip] === 1 && a.t >= d.total - d.tail && !(a.seg > 0); }
  function even(u) { return u < 0.4 ? 0 : (u - 0.4) / 0.6; }
  // the clock he does this by is the real one: while you choose, the world runs at an eighth
  function manner(s, a, B, W7, dir, ay, dt, still_) {
    var e = R.Engine, now = e && e.real !== undefined ? e.real : s.clock, rdt = now - s.rt, tx, ty, ex, ey, go, N = s.N, i, b, on; if (!(rdt > 0)) rdt = 0; if (rdt > 0.08) rdt = 0.08; s.rt = now; s.rdt = rdt;
    go = M.abs(a.x - s.px) + M.abs(a.y - s.py) > 0.03;
    if (B.poses === 'player' && a.who === 'ash7') { if (go || !SOLO[a.clip]) YOU.at = now; YOU.it = a.clip === 'idle' ? s.it : YOU.it; }
    s.it = a.clip === 'idle' ? s.it + rdt : 0; if (go || !still_) s.moved = now;
    s.alone = still_ && W7 !== NOTHING; b = now - YOU.at; b = b >= 0 && b < 0.1; if (s.moved > now) s.moved = -9; s.shut = s.alone && !b && s.hs !== 2 && now - s.moved > 0.26; if (!s.shut) s.own += s.alone ? M.max(dt, rdt) : dt;
    if (s.soon > 0) s.soon -= rdt; if (a.soon > 0) s.soon = M.max(s.soon, a.soon);
    if (b && s.quiet > 0.25 && s.br > 1.7) s.br = 0; s.quiet = b ? 0 : s.quiet + rdt; s.br += rdt;
    on = W7.level && SOLO[a.clip] === 1 && s.dir === dir && !(a.hurt > 0) && a.y > -8 && M.abs(a.x - s.px) < 12;
    tx = a.x + dir * K.head[0]; ty = ay + K.head[1];
    a.lag = 0; if (!on) { s.hs = 0; return; }
    if (!s.hs) { if (s.bt < s.bd && a.clip === 'idle') return; s.hs = 1; s.hx = tx; s.hy = ty; s.hw = 0; s.tx = tx; s.ty = ty; }
    s.hw = M.abs(tx - s.tx) + M.abs(ty - s.ty) > 0.06 ? 0 : s.hw + rdt; s.tx = tx; s.ty = ty; ex = s.hx - tx; ey = s.hy - ty;
    if (s.hs === 1 && M.abs(ex) + M.abs(ey) > 0.3 && (s.hw > (a.clip === 'idle' ? 0.17 : 0.07) || M.abs(ex) > 15 || ey > 9 || ey < -6)) { s.hs = 2; s.hc = 0; s.ex = ex; s.ey = ey; }
    if (s.hs === 2) { s.hc += rdt / 0.06; if (s.hc >= 1) { s.hc = 1; s.hs = 1; } ex = s.ex * (1 - s.hc); ey = s.ey * (1 - s.hc); s.hx = tx + ex; s.hy = ty + ey; }
    a.lag = ex; ex *= dir; b = s.br < 1.1 ? W7.breath * (s.br < 0.3 ? s.br / 0.3 : s.br < 0.5 ? 1 : (1.1 - s.br) / 0.6) : 0;
    if (M.abs(ex) + M.abs(ey) + b < 0.02) return;
    for (i = 0; i < NC; i++) N[i] = s.P[i]; N[0] += ex * 0.12; N[2] += ex * 0.8; N[11] += ex * 0.95; N[25] += ex * 0.95; N[16] += ex * 0.95; if (B.greatArm) N[32] += ex * 0.95;      // his hands and what they hold stay where they are too: only the legs have gone
    N[3] += ey * 0.8 + b * 1.5; N[1] += b * 0.5; N[4] += b * 0.7; N[12] += b * (N[27] > 0.5 ? 0.2 : 0.9); N[17] += b * 1.1;
    solve(N, B); K.head[0] = (s.hx - a.x) * dir; K.head[1] = s.hy - ay;
  }

  // Feet stand. A foot that a pose puts on the floor keeps its spot in the world while the body goes over it; when it is left too far behind it is picked up, carried
  // on and put down ahead, one foot after the other: small slow steps for a shift of weight, one long quick one for a lunge, a run of them when the body is driven back.
  // Only a leg that is at its full length drags its foot along. Not in a glide (a.glide), a skid, a fall, on the knees, in the air; and never with a.slip (ice, a body that is dragged)
  // F.e[k]: how far foot k is from where the pose has it, in the world. F.u[k]: 0 .. 1 the step it is in, -1 it stands
  var LOOSE = /^rk_watch$|skid|slid|dash|glide|kneel|slam|flung|tumble|launch|death|crawl|ride|sit|lie|lying|flat|hang|dangle|down|caught|empty|roll|knee|drag/i;
  function plant(s, a, dir, B, dt) {
    var P = s.P, F = s.feet, d = a.def, dx = a.x - F.x, v, k, o, e, T, off, t, R_, h, lead, run, m;
    if (d.free === undefined) d.free = LOOSE.test(a.clip);
    off = a.slip || a.glide || a.down || a.skid > 0 || a.y < -0.5 || a.airborne || d.free || dir !== s.dir || M.abs(dx) > 30 || !F.on && F.on !== 0; F.x = a.x;
    v = dt > 0 ? dx / dt : 0; F.v = F.v === undefined ? v : F.v * 0.4 + v * 0.6; v = M.abs(F.v); run = v > 14;
    for (k = 0; k < 2; k++) {
      T = dir * P[5 + k * 2]; o = F.t[k]; F.t[k] = T;
      if (off) { if (dir !== s.dir || M.abs(dx) > 30) F.e[k] = 0; F.u[k] = -1; F.e[k] *= M.exp(-dt / 0.03); if (M.abs(F.e[k]) < 0.3) F.e[k] = 0; }
      else if (P[6 + k * 2] > 0.9) { if (F.u[k] >= 0) F.u[k] = -1; F.e[k] *= M.exp(-dt / 0.045); }      // the pose carries it itself
      else if (F.u[k] < 0) F.e[k] -= dx + T - o;
    }
    F.on = 1; if (off) { for (k = 0; k < 2; k++) if (F.e[k]) P[5 + k * 2] += dir * F.e[k]; return; }
    lead = run ? (F.v > 0 ? 1 : -1) * M.min(8, v * 0.05) : 0; m = run ? 3 + M.min(8, v * 0.055) : 2.2;
    k = M.abs(F.e[1] - lead * 0.5) > M.abs(F.e[0] - lead * 0.5) ? 1 : 0;
    if (F.u[k] < 0 && P[6 + k * 2] <= 0.9 && M.abs(F.e[k]) > m && (F.u[1 - k] < 0 && P[8 - k * 2] <= 0.9 || F.u[1 - k] > 0.6)) { F.u[k] = 0; F.s[k] = F.e[k]; F.len[k] = M.max(0.07, 0.15 - v * 0.0005); F.wide[k] = M.min(4.2, 1.6 + M.abs(F.e[k]) * 0.16); }
    for (k = 0; k < 2; k++) {
      h = 0; if (F.u[k] >= 0) { F.u[k] += dt / F.len[k]; t = F.u[k] < 1 ? smooth(F.u[k]) : 1; F.e[k] = F.s[k] + (lead - F.s[k]) * t; h = M.sin(t * M.PI) * F.wide[k]; if (F.u[k] >= 1) F.u[k] = -1; }
      e = dir * F.e[k] + P[5 + k * 2] - P[0]; t = P[1] - B.ankle; R_ = B.leg[0] + B.leg[1] - 0.6; R_ = M.sqrt(M.max(16, R_ * R_ - t * t)); T = M.max(R_, M.abs(P[5 + k * 2] - P[0]));      // no longer than the leg
      if (e > T || e < -T) { F.e[k] = dir * ((e > T ? T : -T) + P[0] - P[5 + k * 2]); if (F.u[k] >= 0) F.s[k] = F.e[k]; }
      P[5 + k * 2] += dir * F.e[k]; P[6 + k * 2] += h;
    }
  }

  // ================================================================ a body as he is now
  var IMG = null, U32 = null, LUT = null, HN = 7;
  var ids = 0;
  // s.raw is the picture as drawn, s.d pixels a unit; s.ix, s.x0 .. s.y1 the same at 2 a unit, for hit7, the tools and anyone else who reads a body
  function makeState(who) {
    var s = blankState(who); Object.defineProperty(s, 'ix', { get: function () { if (s.d === 2) return s.raw; if (s.upn !== s.n) { if (!s.big) s.big = new Uint8Array(W * H); twice(s.raw, s.d, s.rx0, s.ry0, s.rx1, s.ry1, s.x0, s.y0, s.x1, s.y1, s.big); s.upn = s.n; } return s.big; } }); return s;
  }
  function twice(src, d, x0, y0, x1, y1, X0_, Y0_, X1_, Y1_, out) {
    var X, Y, k = 0, x, y, w = x1 - x0 + 1, o; for (Y = Y0_; Y <= Y1_; Y++) { y = M.floor(Y0 + (Y + 0.5 - Y0) / 2 * d) - y0; o = y * w; for (X = X0_; X <= X1_; X++) { x = M.floor(X0 + (X + 0.5 - X0) / 2 * d) - x0; out[k++] = x < 0 || y < 0 || x >= w || y > y1 - y0 ? 0 : src[o + x]; } }
  }
  function lo2(v, o, d) { return M.floor(o + (v - o) * 2 / d + 0.01); }
  function hi2(v, o, d) { return M.ceil(o + (v + 1 - o) * 2 / d - 0.01) - 1; }
  function blankState(who) {
    return { id: ids++, who: who, cloth: cloths(BODY[who]), P: new Float32Array(NC), Q: new Float32Array(NC), clip: '', bt: 9, bd: 0.1, clock: -1, time: 0, lead: 0, echo: -1, ax: 0, ay: 0, dir: 1, at: 0, seg: 0, f0: 0, stamp: '', key: -1, n: 0, up: 0,
      raw: new Uint8Array(W * H), big: null, upn: -1, d: 2, rx0: 0, ry0: 0, rx1: -1, ry1: -1, drawn: -9, slow: false, flat: false, cv2: null, g2: null, m0: 0, m1: 0, map: null, map2: null, x0: 0, y0: 0, x1: -1, y1: -1, cv: null, g: null, hist: new Float32Array(HN * 5), hn: 0, hurt: 0, hidden: false, mode: '', px: 0, py: 0, vx: 0,
      N: new Float32Array(NC), rt: 0, rdt: 0, it: 0, moved: -9, alone: false, shut: false, own: 0, soon: 0, quiet: 0, br: 9, hs: 0, hx: 0, hy: 0, hw: 0, hc: 0, tx: 0, ty: 0, ex: 0, ey: 0, feet: { on: false, x: 0, v: 0, t: new Float32Array(2), e: new Float32Array(2), u: new Float32Array([-1, -1]), s: new Float32Array(2), len: new Float32Array(2), wide: new Float32Array(2) }, rest: 0, beat: 0, wind: 0, ref: new Float32Array(10) };
  }
  function stateOf(a) { if (!a.rig7 || a.rig7.who !== a.who) { a.rig7 = makeState(a.who); } return a.rig7; }
  var CALM = { idle: 1, tell_S: 1, tell_G: 1, tell_F: 1, taunt: 1, taunt2: 1, victory: 1, bow: 1, sheathe: 1, kneel: 1, unmask: 1, stand: 1, turnaway: 1, lookhands7: 1, backwall: 1 };
  var LYING = /slam$|tumble|flat|undone|lying|death|lies|prone/i;
  function onTwos(a, d) { return !(a.y < -1) && (CALM[a.clip] === 1 && !(a.pre > 0) || d.contact < 0 && d.tail > 0 && a.t > d.total - d.tail && !(M.abs(a.vx || 0) > 60) || a.clip === 'stagger' && a.t > d.total - (d.tail || 0)); }
  function advance(a, clock) {                                  // true if there is something new to draw
    var s = stateOf(a), B = BODY[a.who], d = a.def, dt, wt, t, cut_, dir = a.flip ? -1 : 1, ay = -a.y, i, fresh, back, W7 = mannerOf(B), still_, now; grade(B, density());
    dt = s.clock < 0 ? 0 : clock - s.clock; if (dt < 0) dt = 0; fresh = s.clock < 0 || dt > 0.5;
    if (R.Engine && R.Engine.thrift && !fresh && (R.Engine.thrift > 2 ? dt < 0.045 && (R.Engine.frame + s.id) % 3 : dt < 0.025 && (R.Engine.frame + s.id & 1)) && s.clip === a.clip && s.f0 === a.f0 && s.seg === a.seg && s.dir === dir && s.mask === (a.mask || '') && a.t >= s.at && !(a.hurt > 0) && s.d === D && (R.Engine.thrift > 1 || d.loop)) {
      phase(a, d); if (PH.i === s.fi) return false; }               // on a slow machine: every other frame, one body at a time, never a new key pose
    if (dt === 0 && !fresh && s.d === D && s.clip === a.clip && s.at === a.t && s.f0 === a.f0 && s.seg === a.seg && s.px === a.x && s.py === a.y && s.dir === dir && s.mask === (a.mask || '')) return false;
    // The pose clock. Fifteen drawings a second where he stands, waits, threatens or bows, cloth and all, each one held; every frame in a blow, a leap, a fall. A new key pose is never late
    now = R.Engine && R.Engine.real !== undefined ? R.Engine.real : clock; s.slow = onTwos(a, d);
    if (s.slow && s.bt >= s.bd && !fresh && s.d === D && now >= s.drawn && now - s.drawn < 0.0625 && s.clip === a.clip && s.f0 === a.f0 && s.seg === a.seg && s.dir === dir && s.mask === (a.mask || '') && a.t >= s.at && !(a.hurt > 0) && M.abs(a.x - s.px) < 4 && M.abs(ay - s.py_) < 2) {
      phase(a, d); if (PH.i === s.fi) return false; }      // only a pose that is reached is held: on the way to it he is drawn every time, or a man who gets up is in two places
    s.drawn = now; s.py_ = ay;
    if (dt > 0.08) dt = 0.08; s.clock = clock; s.time += dt; if (s.time > 1e4) s.time = 0;
    if (s.clip !== a.clip || s.f0 !== a.f0 || s.seg !== a.seg || a.t < s.at) {       // another movement: carry the body over from where it is, but never past the moment of a blow
      phase(a, d); back = s.clip === a.clip && d.loop && a.seg === 0; wt = FAST[a.clip]; if (wt === undefined) wt = 0.11; if (!back) {
        i = W7.wait && SOLO[a.clip] && SOLO[s.clip] && a.clip !== 'idle' ? W7.wait : 0; if (W7.wait && s.clip !== a.clip) s.soon = i || 0.12; s.lead = i; if (W7.level && a.clip === 'idle') wt = 0.09;
        if (a.pre > 0 && a.t < a.pre) { t = (a.pre - a.t) / a.rate / 1000; if (wt > t * 0.6) wt = t * 0.6; } else if (d.contact >= 0 && PH.i === d.contact && !(a.seg > 0) && a.clip !== 'slam') wt = 0;
        for (i = 0; i < NC; i++) s.Q[i] = s.P[i]; for (i = 0; i < 2; i++) s.Q[5 + i * 2] -= s.dir * s.feet.e[i]; s.Q[23] = s.Q[23] % 360; if (s.dir !== dir) { s.hn = 0; }
        s.bt = fresh ? 9 : 0; s.bd = wt + s.lead; }
    }
    s.clip = a.clip; s.snap = !!d.snap; s.at = a.t; s.f0 = a.f0; s.seg = a.seg; s.mask = a.mask || ''; s.bt += dt;
    phase(a, d); s.fi = PH.i; still_ = held(a, d); if (W7 !== NOTHING || a.clip === 'idle') { if (still_) { PH.i = PH.j = a.clip === 'idle' ? 0 : d.loopFrom; PH.u = 0; } }
    if (s.slow && d.loop && a.t >= d.total - (d.tail || d.total)) PH.u = M.round(PH.u * 2) / 2;      // a breath in a hold is three drawings
    if (W7 !== NOTHING && SOLO[a.clip] === 2 && PH.i !== PH.j) blend(s.P, posesOf(a.who, a.clip)[PH.i], posesOf(a.who, a.clip)[PH.j], even(PH.u)); else poseAt(a.who, a.clip, PH.i, PH.j, s.slow && a.clip !== 'idle' ? late(PH.u) : PH.u, s.P, (s.slow ? 40 : 17) * (a.pre > 0 && a.t < a.pre ? a.rate : 1) / (a.seg > 0 ? a.seg * 1000 / (a.f1 - a.f0 + 1) : d.dur[PH.i]));
    if (W7 !== NOTHING) { if (still_) s.P[30] = 0; if (W7.level && SOLO[a.clip] === 1 && M.abs(s.P[20]) < 20) s.P[20] = 0; }
    if (s.bt < s.bd) { wt = s.bt < s.lead ? 0 : (s.bt - s.lead) / (s.bd - s.lead); t = s.P[23]; cut_ = near(s.Q[23], t); s.Q[23] = t - cut_;
      if (W7.level && a.clip === 'idle') blend(s.P, s.Q, s.P, wt); else { t = M.min(0.13, 0.017 / s.bd); for (i = 0; i < 4; i++) LATE[i] = smooth(turn(wt, i, t, true)); follow(s.P, s.Q, s.P, LATE); } }
    s.echo = W7.echo && still_ ? YOU.it + W7.echo : a.clip === 'idle' ? s.it : -1; if (B.live) B.live(s.P, s, a);
    plant(s, a, dir, B, dt); solve(s.P, B); manner(s, a, B, W7, dir, ay, dt, still_); if (NAT) settle(); K.own = s.own; a.eyeX = K.head[0] + 4; a.eyeY = K.head[1] + 1; K.t = s.time; K.mask = a.mask || ''; K.clip = a.clip; K.vx = s.vx = dt > 0 ? s.vx * 0.6 + 0.4 * dir * (a.x - s.px) / dt : s.vx;
    if (s.dir !== dir) s.hn = 0;
    if (a.hurt > 0 && !(s.hurt > 0)) kickCloth(s, (a.flip ? 1 : -1) * 260, 120); s.hurt = a.hurt;
    rest(s, a, d, still_ ? M.max(dt, s.rdt) : dt, now, (R.Art.wind7 || 0) + dir * (d.wind || 0), dir);
    simulate(s, B, K, a.x, ay, dir, still_ ? M.max(dt, s.rdt) : dt, (R.Art.wind7 || 0) + dir * (d.wind || 0));
    s.dir = dir; s.px = a.x; s.py = a.y;
    if (dt > 0) { for (i = HN * 5 - 1; i >= 5; i--) s.hist[i] = s.hist[i - 5]; if (s.hn < HN) s.hn++; }
    s.hist[0] = K.grip[0]; s.hist[1] = K.grip[1]; s.hist[2] = K.s; s.hist[3] = K.L; s.hist[4] = a.def.contact >= 0 && !a.def.quiet && !(a.def.snap && s.fi < a.def.contact - 1) && s.bt >= s.bd * 0.5 ? 1 : 0; if (!s.hn) s.hn = 1;
    paint(B, K, s); keep(s); s.n++; s.mode = '';
    // Who lies on the floor lies on it: a body or a head that its pose puts under the boards is carried up, but for the few units that lie nearer to you than the wall
    i = a.y > -0.5 && !a.sink && LYING.test(a.clip) ? M.max(0, M.min(16, (s.ry1 + 1 - Y0) / D - 3)) : 0; s.up += (i - s.up) * (dt > 0 ? 1 - M.exp(-dt / 0.035) : 1); if (s.up < 0.2) s.up = 0; return true;
  }
  // the scabbard hangs behind him: its mouth stands out before the hip, its end behind the cloth. K.in 2: with the hilt in it
  function scabbard(K, B) {
    var m = M.max(-1, M.min(1, K.cos * 1.35)), c = -M.sin(65 * RAD) * m, s = -M.sqrt(1 - c * c), x = K.hip[0] + 4.4 * m, y = K.hip[1] + 2, L = M.min(B.blade * 0.8, (y - 1.4) / -s);
    next(); line(x, y, x + c * L, y + s * L, P7.wood[1], 2); line(x + c * (L - 2.4), y + s * (L - 2.4), x + c * L, y + s * L, P7.steel[1], 2);
    if (K.in > 1.5) { next(); line(x, y, x - c * 5, y - s * 5, P7.wood[2], 2); line(x + s * 2.6, y - c * 2.6, x - s * 2.6, y + c * 2.6, P7.steel[3], 2); }
  }
  function paint(B, K, s) {
    var i, n; clear(); for (i = 0, n = s.cloth.length; i < n; i++) K[s.cloth[i].q.id] = s.cloth[i].g;
    if (K.in > 0.5) scabbard(K, B); B.draw(C, K); finish(); if (B.after) B.after(C, K);
    if (R.Rig7.skin) R.Rig7.skin(SKIN, B, K);                       // a room's own surface (v2/src/art/grit7.js): it may change every pixel and add some round the edge
    if (K.gl > 0.05) glint(K);
  }
  var SKIN = { ix: ix, pid: pid, W: W, H: H, X0: X0, Y0: Y0, d: function () { return D; }, box: function () { return [bx0, by0, bx1, by1]; }, grow: grow };
  function keep(s) {
    var y, x, o, k = 0, t = s.raw; s.d = D; s.fx = X0 + K.head[0] * D - bx0; s.fy7 = Y0 - K.head[1] * D - by0; s.rx0 = bx0; s.ry0 = by0; s.rx1 = bx1; s.ry1 = by1; s.x0 = bx0; s.y0 = by0; s.x1 = bx1; s.y1 = by1;
    if (D !== 2 && bx1 >= bx0) { s.x0 = M.max(0, lo2(bx0, X0, D)); s.y0 = M.max(0, lo2(by0, Y0, D)); s.x1 = M.min(W - 1, hi2(bx1, X0, D)); s.y1 = M.min(H - 1, hi2(by1, Y0, D)); }
    for (y = by0; y <= by1; y++) for (x = bx0, o = y * W + x; x <= bx1; x++) t[k++] = ix[o++];
  }
  // what the steel leaves in the air is drawn by hit7.js (crescent), from s.hist: the body itself stays a clean shape
  function glint(K) { var c = K.glc || P7.bone[5], n = M.round((0.6 + K.gl * 2) * D), i, X = X0 + K.tip[0] * D, Y = Y0 - K.tip[1] * D; for (i = -n; i <= n; i++) { glow(X + i, Y, M.abs(i) < n * 0.5 ? P7.bone[5] : c, true); glow(X, Y + i, M.abs(i) < n * 0.5 ? P7.bone[5] : c, true); } }

  function canvas(s) { if (!s.cv && !s.g) { s.cv = document.createElement('canvas'); s.cv.width = W; s.cv.height = H; s.g = s.cv.getContext('2d'); } if (!IMG) { IMG = s.g.createImageData(W, H); U32 = new Uint32Array(IMG.data.buffer); LUT = new Uint32Array(256); } if (!LUT[1]) for (var i = 1; i < R.Pal.rgb.length; i++) LUT[i] = (255 << 24 | R.Pal.rgb[i][2] << 16 | R.Pal.rgb[i][1] << 8 | R.Pal.rgb[i][0]) >>> 0; }
  // the indexed picture -> the state's own canvas, in one of its modes
  function lay(s, mode, col, map, raw) {
    var w = s.rx1 - s.rx0 + 1, h = s.ry1 - s.ry0 + 1, x, y, o, p, i = raw || s.raw, c, fl = s.dir < 0, a = LUT[col], b = LUT[1], dx = fl ? -1 : 1, dst0 = fl ? W - 1 - s.rx0 : s.rx0;
    s.w = w; s.h = h; s.left = fl ? W - 1 - s.rx1 : s.rx0; if (w < 1) return;
    for (y = 0, o = 0; y < h; y++) {
      p = (s.ry0 + y) * W + dst0;
      if (mode === 0) for (x = 0; x < w; x++, o++, p += dx) { c = i[o]; U32[p] = c ? map ? LUT[map[c]] : LUT[c] : 0; }
      else if (mode === 1) for (x = 0; x < w; x++, o++, p += dx) U32[p] = i[o] ? a : 0;
      else if (mode === 4) inkRow(i, w, h, y, p, dx, s.d < 1.7 ? 2 : 3);
      else for (x = 0; x < w; x++, o++, p += dx) U32[p] = i[o] ? !x || !y || x === w - 1 || y === h - 1 || !i[o - 1] || !i[o + 1] || !i[o - w] || !i[o + w] ? a : b : 0;
    }
    s.g.putImageData(IMG, 0, 0, s.left, s.ry0, w, h);
  }
  function half(v) { return M.round(v * 2) / 2; }
  // How many pixels a unit the lens shows now (its sizes come off a ladder: 1 while the picture is wide, up to 2)
  var DS = 1, seen = -1, dense = 1, look = null, world = false;                                        // world: the lens has been told where its left edge stands (look.camX), so its grid lies in the world
  function density() { var f = R.Engine ? R.Engine.frame : -1, q; if (f === undefined || f !== seen) { seen = f; world = !!(look && look.camX); look = R.Lens7 && R.Lens7.look; q = R.Lens7 && R.Lens7.state && R.Lens7.state(); dense = q && q.sw > 0 ? M.max(1, M.min(2, 180 / q.sw)) : 1; } return dense; }
  function grade(B, d) { NAT = !!B.px; D = NAT ? d : 2; }
  // mode 4: the body as ink (hit7.js). What is broadly light in it becomes one shape of light, what is not is black; q = R.Art.ink7: dark, light, mid (palette),
  // thr, and lx, ly, the side the light comes from. A running sum, one row at a time, top to bottom
  var INK = { dark: 1, light: 23, mid: 19, thr: 0.5, lx: 1, ly: -0.5 }, SUM = new Float32Array(W), INL = null;
  function lums() { var k, c; if (INL) return; INL = new Float32Array(256); for (k = 1; k < R.Pal.rgb.length; k++) { c = R.Pal.rgb[k]; INL[k] = (M.max(c[0], c[1], c[2]) + c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 510; } }
  function inkRow(i, w, h, y, p, dx, r) {
    var x, o, c, q = INK, l = q.lx * dx, a = LUT[q.dark], b = LUT[q.light], m = LUT[q.mid], add = y + r, cut = y - r - 1, s = 0, n = 2 * r + 1, t = q.thr * n * n * 0.62, k, v;
    lums();
    if (y === 0) { SUM.fill(0); for (k = 0; k < r && k < h; k++) for (x = 0, o = k * w; x < w; x++, o++) SUM[x] += i[o] ? INL[i[o]] : 0; }
    if (add < h) for (x = 0, o = add * w; x < w; x++, o++) SUM[x] += i[o] ? INL[i[o]] : 0; if (cut >= 0) for (x = 0, o = cut * w; x < w; x++, o++) SUM[x] -= i[o] ? INL[i[o]] : 0;
    for (x = 0; x < r && x < w; x++) s += SUM[x];
    for (x = 0, o = y * w; x < w; x++, o++, p += dx) {
      if (x + r < w) s += SUM[x + r]; if (x - r - 1 >= 0) s -= SUM[x - r - 1]; c = i[o]; if (!c) { U32[p] = 0; continue; }
      v = 0; k = x + (l > 0 ? 4 : -4); if (k < 0 || k >= w || !i[o + (l > 0 ? 4 : -4)] || y < 2 || !i[o - 2 * w]) v = 1;        // the rim that looks at the light
      U32[p] = INL[c] < 0.13 ? a : INL[c] > 0.86 || v && s > t * 0.35 || s > t * 1.25 && INL[c] > 0.3 ? b : s > t * 0.95 ? m : a;      // the darkest lines of the drawing stay: eyes, folds, the edge of a hood
    }
  }
  // The moment of a blow: for two pictures at most, however long the world stands still, the body is the same drawing in two tones, its own dark lines and one light
  function struck(s, a) {
    var f = R.Engine && R.Engine.frame !== undefined ? R.Engine.frame : s.n; if (!(a.white > 0) || INK.still) { s.wf = -1; return false; }
    if (!(s.wf >= 0)) s.wf = f; return f - s.wf < 2;
  }
  // It is drawn clean, as a cut-out would be: one dark shape, the face whole in it, the steel, and of all that is light on him at most three pieces, the largest, rounded off and never at the edge
  var HIST = new Float32Array(33), TWO = null, SEEN = null, PILE = null, BIG = new Int32Array(6);
  function twoTone(s) {
    var w = s.rx1 - s.rx0 + 1, h = s.ry1 - s.ry0 + 1, N = w * h, d = s.raw, z = s.d, i, k, n = 0, t = 0, x, y, o, q, a, b, c, l, m, r = s.hist, ink = INK.flash || P7.night[0], lit = P7.bone[4], hx = s.fx, hy = s.fy7;
    lums(); if (!TWO) { TWO = new Uint8Array(W * H); SEEN = new Uint8Array(W * H); PILE = new Int32Array(W * H); } HIST.fill(0); BIG.fill(0);
    for (i = 0; i < N; i++) if (d[i] && INL[d[i]] > 0.12) { HIST[INL[d[i]] * 32 | 0]++; n++; } for (k = 32; k > 5 && t < n * 0.46; k--) t += HIST[k]; t = (k + 1) / 32;
    for (i = 0; i < N; i++) { TWO[i] = d[i] ? ink : 0; SEEN[i] = 0; }
    for (y = 2; y < h - 2; y++) for (x = 2, o = y * w + 2; x < w - 2; x++, o++) {      // light is where most of what lies round it is light
      if (!d[o] || !d[o - 2] || !d[o + 2] || !d[o - 2 * w] || !d[o + 2 * w]) continue; a = (x - hx) / (8 * z); b = (y - hy) / (9.5 * z); if (a * a + b * b < 1) continue;
      for (n = 0, k = -2; k < 3; k++) for (q = o + k * w - 2, l = 0; l < 5; l++, q++) if (d[q] && INL[d[q]] >= t) n++; if (n > 13) SEEN[o] = 1;
    }
    for (i = 0; i < N; i++) if (SEEN[i] === 1) {                                    // its pieces, each with its first pixel; the three largest stay
      PILE[0] = i; SEEN[i] = 2; m = 1; for (k = 0; k < m; k++) for (o = PILE[k], l = 0; l < 4; l++) { q = l === 0 ? o - 1 : l === 1 ? o + 1 : l === 2 ? o - w : o + w; if (SEEN[q] === 1) { SEEN[q] = 2; PILE[m++] = q; } }
      if (m < 16 * z * z) continue; k = BIG[0] <= BIG[2] && BIG[0] <= BIG[4] ? 0 : BIG[2] <= BIG[4] ? 2 : 4; if (m > BIG[k]) { BIG[k] = m; BIG[k + 1] = i; }
    }
    for (c = 0; c < 6; c += 2) if (BIG[c]) { PILE[0] = BIG[c + 1]; SEEN[PILE[0]] = 3; TWO[PILE[0]] = lit; m = 1; for (k = 0; k < m; k++) for (o = PILE[k], l = 0; l < 4; l++) { q = l === 0 ? o - 1 : l === 1 ? o + 1 : l === 2 ? o - w : o + w; if (SEEN[q] === 2) { SEEN[q] = 3; TWO[q] = lit; PILE[m++] = q; } } }
    for (y = M.max(1, M.ceil(hy - 9 * z)), n = M.min(h - 2, hy + 9 * z); y <= n; y++) for (x = M.max(1, M.ceil(hx - 7 * z)), o = y * w + x; x <= hx + 7 * z && x < w - 1; x++, o++) if (d[o] && INL[d[o]] > 0.6 && ((INL[d[o - 1]] > 0.6) + (INL[d[o + 1]] > 0.6) + (INL[d[o - w]] > 0.6) + (INL[d[o + w]] > 0.6) > 1)) TWO[o] = lit;
    a = X0 + r[0] * z - s.rx0; b = Y0 - r[1] * z - s.ry0; c = M.cos(r[2] * RAD); l = -M.sin(r[2] * RAD);
    for (k = 2 * z; k < r[3] * z; k += 0.5) for (n = -2; n < 3; n++) { x = M.round(a + c * k - l * n * 0.7); y = M.round(b + l * k + c * n * 0.7); if (x >= 0 && y >= 0 && x < w && y < h && INL[d[o = y * w + x]] > 0.5) TWO[o] = lit; }
    return TWO;
  }
  // Two canvases, one for the lit picture and one for shapes of a single colour: a body that is shown both ways in one frame is not laid down twice. m0, m1: what lies on this one, on the other
  function other(s) { var c = s.cv, g = s.g, m = s.m0, p = s.map; s.flat = !s.flat; s.cv = s.cv2; s.g = s.g2; s.m0 = s.m1; s.map = s.map2; s.cv2 = c; s.g2 = g; s.m1 = m; s.map2 = p; canvas(s); }
  // mode 0 lit, 1 solid in colour col, 2 cut out of the light: black with a thread of col, 3 whatever was shown last. a.hold7: he stays in the pose he was last painted in (body7_r1g.js)
  function live7(g, a, x, y, clock, mode, col) {
    var s, m, o, u, c;                                          // on the slow clock he steps with his drawings, he does not glide under them
    if (typeof document === 'undefined') return;
    if (mode !== 3 && !a.hold7) advance(a, clock); s = stateOf(a); u = world ? M.round((a.x - x) * 2) / 2 : 0; if (s.slow && M.abs(s.px - a.x) < 5) x += s.px - a.x; canvas(s); if (mode === 0 && !a.calm && struck(s, a)) { mode = 5; col = 0; }
    if (mode !== 3 || !s.mode) { if (mode === 3) mode = 0; m = mode * 256 + (col || 0) + 1; if (!s.mode) s.m0 = s.m1 = 0; if (s.flat !== (mode === 1 || mode === 2)) other(s); c = mode === 0 ? a.map7 || null : null; if (s.m0 !== m || s.map !== c) { s.m0 = m; s.map = c; lay(s, mode === 5 ? 0 : mode, col || 0, mode === 5 ? null : a.map7 || null, mode === 5 ? twoTone(s) : null); } s.mode = m; }
    if (s.w < 1) return; if (s.up) y -= M.round(s.up * s.d) / s.d; if (a.alpha < 1 && (mode === 0 || mode === 5)) g.globalAlpha *= M.max(0, a.alpha);
    var F = (mode === 0 || mode === 5) && R.Art.hit7 ? R.Art.hit7.form(a, s, clock) : null;      // stretched along its way, squashed where it lands
    if (F) { g.save(); g.transform(F.a, F.b, F.c, F.d, half(x), half(y) + F.py); x = 0; y = -F.py; }
    o = s.d; c = s.dir < 0 ? X0 + (W - 2 * X0) : X0;
    if (o === 2 || F) { x = half(x); y = half(y); } else { x = M.round((x + u) * o) / o - u; u = y - a.y; y = u + M.round(a.y * o) / o; }      // the lens keeps its pixels a whole number from the world's corner and the floor: he stands on the same grid, so every pixel of him is one pixel
    g.drawImage(s.cv, s.left, s.ry0, s.w, s.h, x + (s.left - c) / o, y + (s.ry0 - Y0) / o, s.w / o, s.h / o); if (F) g.restore();
    if (a.alpha < 1 && (mode === 0 || mode === 5)) g.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- stills: one frame with the cloth as it would hang in it
  // how the body is moving in a clip, for cloth that has to be guessed (units a second, forward and up)
  var GOING = { dash: [230, 0], air: [60, 40], leap: [50, 150], fall: [40, -190], land: [20, -60], spin: [30, 0], thrust: [120, 0], iai: [180, 0], slash2: [40, 30], strike: [70, 0], feint: [80, 0], launch: [-130, 60], tumble: [-90, -20], skid: [-120, 0], hit: [-70, 0], stagger: [-40, 0], tell_F: [-20, 0] };
  var ST = {};
  function still(who, clip, f, mask) {                          // -> { ix, w, h, ox, oy }: fine pixels, always 2 a unit (a px body is drawn at 1 and doubled), ox, oy = from the feet to the left / top edge
    var B = BODY[who], d = DEF[who][clip] || DEF[who].idle, row = d.im[mask || ''] || (d.im[mask || ''] = []), s, k, v, w, o, y, n = 24, d0 = D, n0 = NAT, z; if (!DEF[who][clip]) clip = 'idle';
    f = f < 0 ? 0 : f >= d.n ? d.n - 1 : f | 0; if (row[f]) return row[f];
    grade(B, DS); s = null; k = 0; for (v = 0; v < 2; v++) { w = JOBS[v]; if (w.s && w.who === who && w.clip === clip && w.f === f && w.mask === (mask || '')) { s = w.s; k = w.k; w.s = null; break; } } if (!s) { s = ST[who] || (ST[who] = makeState(who)); afresh(s); }
    stand(s, B, who, clip, f, mask); fall0(s, B, clip, k, 99);
    paint(B, K, s); w = bx1 - bx0 + 1; o = new Uint8Array(w * (by1 - by0 + 1)); for (y = by0; y <= by1; y++) o.set(ix.subarray(y * W + bx0, y * W + bx0 + w), (y - by0) * w);
    z = { d: o, w: w, h: by1 - by0 + 1, ox: bx0 - X0, oy: by0 - Y0 };
    if (D !== 2) { k = { x0: lo2(bx0, X0, D), y0: lo2(by0, Y0, D), x1: hi2(bx1, X0, D), y1: hi2(by1, Y0, D) }; z.w = k.x1 - k.x0 + 1; z.h = k.y1 - k.y0 + 1; z.ox = k.x0 - X0; z.oy = k.y0 - Y0; z.d = new Uint8Array(z.w * z.h); twice(o, D, bx0, by0, bx1, by1, k.x0, k.y0, k.x1, k.y1, z.d); }
    D = d0; NAT = n0; return (row[f] = z);
  }
  // A still hangs its cloth first: two dozen steps of it, and that is most of what it costs. soon7 takes them a few at a time, before anybody asks for the picture. -> true: it is there
  var JOBS = [0, 1].map(function () { return { s: null, who: '', clip: '', f: 0, mask: '', k: 0, last: false, own: {} }; });      // two who ask: the stage, and a place that wants a body in it (slot 1)
  function afresh(s) { for (var k = 0; k < s.cloth.length; k++) s.cloth[k].first = true; }
  function stand(s, B, who, clip, f, mask) {
    var v = GOING[clip]; poseAt(who, clip, f, f, 0, s.P); solve(s.P, B); if (NAT) settle(); s.slow = false; K.t = f * 0.7; K.own = K.t; K.mask = mask || ''; K.clip = clip; K.vx = v ? v[0] : 0;
  }
  function fall0(s, B, clip, a, b) {                            // steps a .. b of its cloth -> true: it hangs
    var v = GOING[clip], n = v ? 25 : 22, k, d = v ? 0.0166 : 0.03; if (!a) { s.time = K.t; s.ax = 0; s.ay = 0; s.hn = 0; }
    for (k = a; k < b && k < n; k++) { s.time += d; if (v) simulate(s, B, K, v[0] * (k - 24) * 0.0166, v[1] * (k - 24) * 0.0166, 1, d, 0); else simulate(s, B, K, 0, 0, 1, d, 0); } return b >= n;
  }
  function soon7(who, clip, f, mask, ms, slot) {
    var d = DEF[who] && DEF[who][clip], j = JOBS[slot || 0], B, d0 = D, n0 = NAT, end, there; mask = mask || ''; if (!d || f >= d.n || d.im[mask] && d.im[mask][f]) return true;
    if (!j.s || j.who !== who || j.clip !== clip || j.f !== f || j.mask !== mask) { j.s = j.own[who] || (j.own[who] = makeState(who)); j.who = who; j.clip = clip; j.f = f; j.mask = mask; j.k = 0; j.last = false; afresh(j.s); }
    B = BODY[who]; grade(B, DS); stand(j.s, B, who, clip, f, mask); end = performance.now() + ms;
    do { there = fall0(j.s, B, clip, j.k, j.k + 2); j.k += 2; } while (!there && performance.now() < end);
    D = d0; NAT = n0; if (there) { if (j.last) { j.last = false; still(who, clip, f, mask); return true; } j.last = true; j.k = 99; } return false;      // the painting is a step of its own
  }
  function stillCv(im, flip, map, al) {                             // an indexed still -> a canvas that knows its place (put7)
    var cv = document.createElement('canvas'), g, id, u, x, y, c, k; cv.width = M.max(1, im.w); cv.height = M.max(1, im.h); g = cv.getContext('2d'); id = g.createImageData(cv.width, cv.height); u = id.data;
    for (y = 0; y < im.h; y++) for (x = 0; x < im.w; x++) { c = im.d[y * im.w + x]; if (c && map) c = map(c, x, y); if (!c) continue; k = (y * im.w + (flip ? im.w - 1 - x : x)) * 4; u[k] = R.Pal.rgb[c][0]; u[k + 1] = R.Pal.rgb[c][1]; u[k + 2] = R.Pal.rgb[c][2]; u[k + 3] = al || 255; }
    g.putImageData(id, 0, 0); cv.hd = true; cv.ox = flip ? -im.ox - im.w : im.ox; cv.oy = im.oy; return cv;
  }
  // The body as it was last painted, in one colour, on a canvas of its own (or the one given): what an afterimage is made of.
  function snap7(a, cv, col) {
    var s = stateOf(a), o, i, k; if (typeof document === 'undefined' || !(s.rx1 >= s.rx0)) return null;
    if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.hd = true; cv.at = { raw: new Uint8Array(W * H >> 1), d: 2, rx0: 0, ry0: 0, rx1: 0, ry1: 0, dir: 1, g: null, w: 0, h: 0, left: 0, col: 0, laid: false }; }
    o = cv.at; o.d = s.d; o.rx0 = s.rx0; o.ry0 = s.ry0; o.rx1 = s.rx1; o.ry1 = s.ry1; o.dir = s.dir; o.col = col; o.laid = false; o.w = s.rx1 - s.rx0 + 1; o.h = s.ry1 - s.ry0 + 1; o.left = s.dir < 0 ? W - 1 - s.rx1 : s.rx0;
    k = o.w * o.h; if (o.raw.length < k) o.raw = new Uint8Array(W * H); for (i = 0; i < k; i++) o.raw[i] = s.raw[i]; return cv;
  }      // only its pixels are kept: most of them are never shown, and fx7.js (ghosts) reads them as they are. put7 lays them down the first time
  function put7(g, cv, x, y) { var o = cv.at; if (o) { if (!o.laid) { o.laid = true; if (!o.g) { o.g = cv.getContext('2d'); canvas(o); } else o.g.clearRect(0, 0, W, H); lay(o, 1, o.col, null); } g.drawImage(cv, o.left, o.ry0, o.w, o.h, half(x) + (o.left - X0) / o.d, half(y) + (o.ry0 - Y0) / o.d, o.w / o.d, o.h / o.d); return; } g.drawImage(cv, half(x) + cv.ox / 2, half(y) + cv.oy / 2, cv.width / 2, cv.height / 2); }
  // an afterimage. Never a checkerboard: dith 1 is half there, dith 2 is almost gone
  function ghost7(who, clip, f, flip, col, dith) {
    var im = still(who, clip, f);
    return stillCv(im, flip, function () {
      return col;
    }, dith ? dith === 1 ? 120 : 58 : 255);
  }
  // he, in glass: the same body with the colour gone out of it and nothing where the face should be
  var LUM = null, GLASS = [P7.night[1], P7.steel[1], P7.steel[2], P7.steel[3], P7.teal[4], P7.steel[4], P7.steel[5]];
  function pale7(g, who, clip, f, flip, x, y, white) {
    var d = DEF[who][clip] || DEF[who].idle, row = d.pale || (d.pale = []), k = f * 2 + (flip ? 1 : 0), i, c;
    if (!LUM) { LUM = []; for (i = 1; i < R.Pal.rgb.length; i++) { c = R.Pal.rgb[i]; LUM[i] = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255; } }
    if (!row[k]) row[k] = stillCv(still(who, clip, f), flip, function (c, X, Y) { return P7.bone.indexOf(c) >= 0 ? P7.night[0] : (X + Y * 2) % 37 < 2 ? P7.steel[5] : GLASS[M.min(6, M.pow(LUM[c], 0.7) * 7 | 0)]; });
    if (white) { row = d.palew || (d.palew = []); if (!row[k]) row[k] = stillCv(still(who, clip, f), flip, function () { return P7.steel[5]; }); }
    put7(g, row[k], x, y);
  }
  function shoulder7(who, clip, f) {                            // the hub of the wheel hangs behind the head: see hubX / hubY in the stage
    var d = DEF[who][clip] || DEF[who].idle, row = d.sh7 || (d.sh7 = []);
    if (!row[f]) { solve(posesOf(who, clip)[M.min(f, d.n - 1)], BODY[who]); row[f] = { x: K.head[0] + (BODY[who].hub ? BODY[who].hub[0] : 0) + 3, y: -K.head[1] + 9 + (BODY[who].hub ? BODY[who].hub[1] : 0) }; }
    return row[f];
  }

  // ================================================================ parts any body may use
  // B.mat names the materials: arm, glove, armF, gloveF, leg, boot, legF, bootF, steel (ramp), hilt (ramp). Widths in game units.
  function arm(K, B, far, what) {                               // what: 1 the upper arm (it goes under the mantle), 2 the forearm and hand, 0 both
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, m = B.mat, w = B.armw, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    if (what !== 2) { next(); cap(s[0], s[1], w[0], e[0], e[1], w[1], far ? m.armF : m.arm); }
    if (what === 1) return;
    next(); cap(e[0], e[1], w[1], h[0] - dx * 1.2, h[1] - dy * 1.2, w[2], far ? m.gloveF : m.glove);
    if (B.cuff !== false) { next(); poly(CUFF, cuffSh, h[0] - dx * 5.6, h[1] - dy * 5.6, M.atan2(dy, dx) / RAD); }
    next(); hand(h[0], h[1], M.atan2(dy, dx) / RAD, far ? m.gloveF : m.glove, far && K.fg > 0.5, far && K.fg > 0.5 ? 0 : 1);
  }
  var CUFF = [-3.2, -2.7, -1.2, -2, 3.6, -1.5, 3.6, 1.5, -1.2, 2, -3.2, 2.7];
  var cuffM = mat('steel', 1.2, 2.3), GILT = P7.gold;
  function cuffSh(x, y) { return x < -2.3 ? P7.steel[y > 0.6 ? 4 : y > -1 ? 3 : 2] : x < -1.8 ? P7.steel[0] : P7.steel[y > 1 ? 4 : y > 0 ? 3 : y > -1 ? 2 : 1]; }
  function hand(x, y, ang, m, open, fist) {
    var c = M.cos(ang * RAD), s = M.sin(ang * RAD), k, a;
    if (fist) { cap(x - c * 0.5, y - s * 0.5, 1.5, x + c * 0.7, y + s * 0.7, 1.35, m); return; }
    cap(x - c * 0.7, y - s * 0.7, 1.35, x + c * 0.5, y + s * 0.5, 1.25, m);
    for (k = -1; k < 3; k++) { a = ang + (k - 0.5) * 21 + (k === -1 ? -24 : 0); c = M.cos(a * RAD); s = M.sin(a * RAD); line(x + c, y + s, x + c * (k < 0 ? 2.6 : 3.9), y + s * (k < 0 ? 2.6 : 3.9), m.r[M.min(m.r.length - 1, 3)]); }
  }
  function leg(K, B, far) {
    var h = far ? K.hipF : K.hipN, k = far ? K.knF : K.kn, f = far ? K.ftF : K.ft, m = B.mat, w = B.legw, a = f[1] + B.ankle, dx = f[0] - k[0], dy = a - k[1], L = M.sqrt(dx * dx + dy * dy) || 1, air = f[1] > 1.2, e = EXTRA[K.clip], w7 = e && e.feet, sx = 1, g;
    next(); cap(h[0], h[1], w[0], k[0], k[1], w[1], far ? m.legF : m.leg); next(); cap(k[0], k[1], w[1], f[0], a, w[2], far ? m.bootF : m.boot); 
    FM = m; g = air ? M.atan2(dy, dx) / RAD + 62 : 0;
    if (w7 === 1) { e = (f[0] - K.hip[0]) / (B.leg[0] + B.leg[1]); g = e > 0.3 ? 24 : e < -0.3 ? -34 : f[1] > 1.2 ? -20 : 0; air = false; } else if (w7 && !air) sx = K.cos < -0.3 || w7 === 3 && !far ? -1 : 1;      // 1 a step: heel first, then flat, then the toes. 2 the feet turn with him. 3 one to each side
    next(); poly(B.foot || FOOT, far ? footF : footN, f[0], air ? a - 0.6 : f[1] + 0.9, g, sx);
  }
  var FM = null, FOOT = [-1.9, -0.9, 2.6, -0.9, 5.6, -0.7, 4.2, 0.3, 1.7, 1.2, 1.5, 2.4, -1.5, 2.4, -2.1, 0.6];
  function footN(x, y) { var r = FM.boot.r; return r[M.min(r.length - 1, y > 0.9 ? 2 : y > 0.1 ? 3 : y < -0.45 ? 0 : 1)]; }
  function footF(x, y) { var r = FM.bootF.r; return r[M.min(r.length - 1, y > 0.9 ? 1 : y > 0.1 ? 2 : 0)]; }
  // a straight blade: an edge that catches the light, a back that does not. w = [at the hilt, near the point] in fine pixels
  function blade(K, B) {
    var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), r = B.steel || P7.steel, h = B.hilt || P7.gold, w = B.bladew || [2.4, 1.1], x = K.grip[0], y = K.grip[1], n = K.L * D, i, e, u, k, sx, sy, a, b, bx = X0 + x * D, by = Y0 - y * D, st = M.abs(s) > M.abs(c), q0 = M.max(1, M.round(w[0])), q, X, Y;
    if (n < 4) return; next();
    if (NAT) {                                                  // even steps from the grip to the point: one pixel along, m of n aside. A white edge, one tone of steel, a dark line where it is broad
      sx = c < 0 ? -1 : 1; sy = s < 0 ? 1 : -1; st = K.bm > K.bn; a = st ? K.bm : K.bn; b = st ? K.bn : K.bm; n = M.round(K.L * D * M.max(M.abs(c), M.abs(s))); q0 = M.max(2, M.round((B.bladeu || 1.6) * (b * 2.1 > a ? 1.25 : 1) * D)); bx = M.floor(bx); by = M.floor(by);
      for (i = 2; i <= n; i++) {
        k = M.floor(i * b / a + 0.5); q = i > n - M.round(1.5 * D) ? 1 : i > n - 4 * D ? M.max(1, q0 - 1) : q0; X = bx + sx * (st ? k : i); Y = by + sy * (st ? i : k);
        for (k = 0; k < q; k++) set(st ? X + k * -sx : X, st ? Y : Y + k, k === 0 ? r[5] : k > 1 && k === q - 1 ? r[2] : r[3]);
      }
      next(); line(x - c * 4, y - s * 4, x + c * 1, y + s * 1, P7.wood[1], 2); if (B.guard) { B.guard(C, K); return; }
      q = B.quillon || 3.6; X = c * 1.6; Y = s * 1.6; line(x + X + s * q, y + Y - c * q, x + X - s * q, y + Y + c * q, h[3], 2); cap(x - c * 5, y - s * 5, 1, x - c * 5, y - s * 5, 1, POM); return;
    }
    for (i = 4; i <= n; i++) {                                  // one pixel along its longer axis at a time: a long line without a wobble
      u = i / n; e = u > 0.94 ? 1 : w[0] + (w[1] - w[0]) * u; q = M.max(1, M.round(e)); X = bx + c * i + (st ? q0 - q : 0); Y = by - s * i;
      for (k = 0; k < q; k++) { if (st) set(M.floor(X) + k, M.floor(Y), k === q - 1 && q > 1 ? r[5] : q > 2 && k === 1 ? r[1] : q === 1 ? r[5] : r[3]); else set(M.floor(X), M.floor(Y) + k, k === 0 ? r[5] : q > 2 && k === 1 ? r[1] : r[3]); }
    }
    next(); line(x - c * 4.6, y - s * 4.6, x + c * 1.6, y + s * 1.6, P7.wood[1], 2); if (B.guard) { B.guard(C, K); return; }
    q = B.quillon || 3.6; line(x + c * 1.9 + s * q, y + s * 1.9 - c * q, x + c * 1.9 - s * q, y + s * 1.9 + c * q, h[3], 2); set(M.floor(bx + (c * 1.9 - s * q) * D), M.floor(by - (s * 1.9 + c * q) * D), h[4]); set(M.floor(bx + (c * 1.9 + s * q) * D), M.floor(by - (s * 1.9 - c * q) * D), h[4]);
    cap(x - c * 5.2, y - s * 5.2, 1.1, x - c * 5.2, y - s * 5.2, 1.1, POM);
  }
  var POM = mat('gold', 1.4, 2.6);

  // ================================================================ the ids
  var C = { W: W, H: H, X0: X0, Y0: Y0, P7: P7, mat: mat, next: next, set: set, px: px, cap: cap, poly: poly, line: line, egg: egg, sheet: sheet, grid: grid, glow: glow, arm: arm, leg: leg, hand: hand, blade: blade, ringPt: ringPt, near: near, wave: wave, calm: calm, stamp: stamp, folds: folds, step: step, DK: DK, at: function (X, Y) { return ix[(Y | 0) * W + (X | 0)]; } };
  Object.defineProperty(C, 'D', { get: function () { return D; } });       // pixels a unit, now
  var anim0, img0, fighter0;
  function table(from) { var t = {}, k, d, q, S = ['idle', 'tell_S', 'tell_G', 'tell_F', 'strike', 'guard', 'feint', 'hit', 'stagger', 'clash', 'death', 'taunt', 'taunt2', 'victory', 'dash', 'leap', 'air', 'fall', 'land', 'spin', 'slash2', 'thrust', 'parry', 'lock', 'launch', 'tumble', 'skid', 'kneel', 'rise', 'bow', 'sheathe', 'iai', 'unmask'], i;
    for (i = 0; i < S.length; i++) { d = anim0(from, S[i]); if (!d) continue; q = { hd: true, im: {}, w: d.w || 0, h: d.h || 0 }; for (k in { n: 1, dur: 1, loop: 1, total: 1, loopFrom: 1, tail: 1, contact: 1 }) q[k] = d[k]; t[S[i]] = q; } for (i in KEYS) if (t[i]) for (k in KEYS[i]) t[i][k] = KEYS[i][k]; for (i in EXTRA) t[i] = extra(EXTRA[i]); return t; }
  // more clips for every body (poses7.js): clip(name, [ms, ...], { loop, loopFrom, contact, snap: 0..1 or one for each frame, quiet: no smear, fast: seconds to blend in, go: [x, y] speed that hangs the cloth of a still, wind: units a second along his front, blown into his cloth while it plays }).
  // Its poses go into R.Rig7.POSE.rival / .player under the same name, one for each frame; a body's own over / tweak hold for them too
  var EXTRA = {}, TWEAK = {}, OWN = {}, KEYS = {};                                   // TWEAK[id][clip]: a tweak for one body kept outside its own file
  // A fall is ten drawings and not two: launch = hit, flight, flight, turn, reaching for the floor; tumble = the first thing to touch it, over, slide, a knee, a breath. Each is held for half of its time.
  // The time of the whole is what it always was, and so is what frame 0 means
  KEYS.launch = { n: 5, dur: [36, 40, 42, 42, 40], total: 200, snap: [0.6, 0.45, 0.45, 0.45, 0.5] }; KEYS.tumble = { n: 5, dur: [50, 55, 65, 70, 100], total: 340, snap: [0.55, 0.4, 0.45, 0.5, 0] };
  function extra(e) { var q = { hd: true, im: {}, w: 112, h: 72 }, k; for (k in e) q[k] = e[k]; return q; }
  function clip(name, dur, o) {
    var i, q = { n: dur.length, dur: dur, total: 0, loop: false, loopFrom: 0, tail: 0, contact: -1 }; for (i in o) q[i] = o[i];
    for (i = 0; i < q.n; i++) { q.total += dur[i]; if (q.loopFrom && i >= q.loopFrom) q.tail += dur[i]; }
    if (q.fast !== undefined) FAST[name] = q.fast; if (q.go) GOING[name] = q.go; EXTRA[name] = q; for (i in DEF) DEF[i][name] = extra(q);
  }
  // def: { from: whose clips and timings ('rival', 'rival2', 'player'), poses: whose key poses ('rival' or 'player'), scale, proportions, cloth, draw(C, K) ... } see ART7.md
  function body(id, def) {
    var k, D0 = { from: 'rival2', poses: 'rival', scale: [1.45, 1.55], face: 38, shoulder: 6.4, hipw: 2.3, drop: 3.6, arm: [10.4, 10.4], leg: [13.2, 13.2], ankle: 2, blade: 32, head: [8.2, 1], armw: [2.3, 1.9, 1.45], legw: [2.9, 2.2, 1.6], cloth: [], mat: {} };
    for (k in D0) if (def[k] === undefined) def[k] = D0[k];
    BODY[id] = def; DEF[id] = table(def.from); def.stand = null; def.id = id;
    var v = posesOf(id, 'idle')[0]; solve(v, def); def.stand = JSON.parse(JSON.stringify(K)); return def;
  }
  function free7(who) { var k, t = DEF[who]; if (!t) return; for (k in t) { t[k].im = {}; t[k].gc = null; t[k].pale = t[k].palew = null; } delete ST[who]; }
  function install() {
    anim0 = R.Art.anim; img0 = R.Art.frameImg; fighter0 = R.Art.fighter;
    R.Art.anim = function (who, name) { return DEF[who] ? DEF[who][name] || null : anim0(who, name); };
    R.Art.frameImg = function (who, name, f, mask) { var q; if (!DEF[who]) return img0(who, name, f, mask); q = still(who, name, f, mask); return { w: q.w, h: q.h, d: q.d, ox: q.ox, oy: q.oy }; };
    R.Art.fighter = function (g, who, name, f, x, y, o) {
      var d, im, row, k, cv; if (!DEF[who]) { fighter0(g, who, name, f, x, y, o); return; }
      d = DEF[who][name] || DEF[who].idle; f = f < 0 ? 0 : f >= d.n ? d.n - 1 : f | 0; im = still(who, name, f, o && o.mask); if (typeof document === 'undefined' || !g || g.canvas && g.canvas.width < 2) return;      // the stage warming up: the pixels are enough
      row = im.cv || (im.cv = []); k = (o && o.flip ? 1 : 0) + (o && o.white ? 2 : 0); cv = row[k] || (row[k] = stillCv(im, k & 1, k & 2 ? function () { return P7.bone[5]; } : null));
      if (o && o.alpha < 1) { if (!(o.alpha > 0.02)) return; g.globalAlpha *= o.alpha; } put7(g, cv, x, y); if (o && o.alpha < 1) g.globalAlpha = 1;
    };
  }
  install();
  R.Art.snap7 = snap7; R.Art.soon7 = soon7; R.Art.put7 = put7; R.Art.ghost7 = ghost7; R.Art.pale7 = pale7; R.Art.shoulder7 = shoulder7; R.Art.live7 = live7; R.Art.ink7 = INK; R.Art.free7 = free7;
  R.Art.body7 = function () { for (var i = 0; i < arguments.length; i++) if (BODY[arguments[i]] || anim0(arguments[i], 'idle')) return arguments[i]; return 'rival'; };
  R.Rig7 = { body: body, clip: clip, EXTRA: EXTRA, TWEAK: TWEAK, OWN: OWN, solve: solve, posesOf: posesOf, BODY: BODY, POSE: POSE, C: C, K: K, still: still, grain: function (d) { DS = d || 1; }, advance: advance, between: between, shift: shift, stateOf: stateOf, W: W, H: H, X0: X0, Y0: Y0 };
})(globalThis.RIVAL = globalThis.RIVAL || {});

// =====================================================================================================
// THE KEY POSES. 'rival': long, elegant, cruel; the body arrives after the blade. 'player': small, heavy, stubborn.
// Written in the units of the first sprites (hip 16, neck 27 / hip 11, neck 20); a body's scale does the rest.
// A list may have fewer poses than the clip has frames: it is stretched.
// =====================================================================================================
(function (R) {
  'use strict';
  var POSE = R.Rig7.POSE;
  POSE.rival = {
    dash: [                                                 // low and long, the blade left behind, the open hand first
      { h: [-3, 12], n: [1.6, 21.6], f: [5, 0], g: [-11, 0], a: [-7, 14.6], s: 205, o: [8, 18], r: -8 },
      { h: [0, 11.4], n: [6.6, 19.4], f: [13, 5], g: [-15, 1], a: [-5, 14], s: 192, o: [16, 21], fg: 1, r: -3 },
      { h: [0, 11], n: [7.4, 18.6], f: [12, 7], g: [-14, 4], a: [-4.6, 13], s: 186, o: [16.6, 20], fg: 1, r: -2 },
      { h: [0, 11.2], n: [7.2, 19], f: [9.6, 2.4], g: [-11, 7], a: [-4.8, 13.6], s: 189, o: [16.4, 20.6], fg: 1, r: -4 }],
    leap: [
      { deep: 1, h: [-3, 8], n: [2, 17], f: [6, 0], g: [-7, 0], a: [-8, 12], s: 208, v: 'tiltF' },
      { h: [2, 19], n: [6, 30], f: [4, 7], g: [-8, 1], a: [-3, 21], s: 238, r: 12 },
      { h: [0, 20], n: [4, 31], b: 1, f: [8, 13], g: [-7, 6], a: [-5, 38], s: 155, o: [12, 34], r: 8 }],
    air: [
      { h: [-1, 19], n: [3, 29], b: 1.5, f: [6, 12], g: [-13, 12], a: [-1, 41], s: 108, o: [12, 31], fingers: 1 },
      { h: [-1, 20], n: [3, 30], b: 1.5, f: [5, 13], g: [-14, 14], a: [-2, 41], s: 116, o: [12, 33], fingers: 1, v: 'tiltF' }],
    fall: [
      { h: [-6, 25], n: [3, 30], f: [-7, 12], g: [-15, 19], a: [11, 21], s: -64, r: -18 },
      { h: [-6, 25], n: [3, 30], f: [-8, 13], g: [-16, 20], a: [11, 21], s: -64, r: -18 }],
    land: [
      { deep: 1, h: [-4, 6], n: [4, 13], f: [10, 0], g: [-12, 0], a: [14, 5], s: -10, v: 'tiltF' },
      { deep: 1, h: [-4, 7], n: [3, 15], f: [10, 0], g: [-12, 0], a: [13, 8], s: -14 },
      { h: [-1, 12], n: [2, 22], f: [7, 0], g: [-7, 0], a: [11, 15], s: -50 }],
    spin: [
      { h: [0, 14], n: [-1, 25], f: [7, 0], g: [-6, 0], a: [-13, 21], s: 184, e: 1, q: [-1, 0], y: 70, t: -40 },
      { h: [1, 14], n: [2, 25], f: [-3, 0], g: [5, 0], a: [11, 25], s: 14, sb: 1, v: 'rear', y: 190, t: 0 },
      { h: [1, 12], n: [3, 23], f: [9, 0], g: [-7, 0], a: [14, 18], s: -12, y: 360 },
      { h: [1, 13], n: [3, 24], f: [9, 0], g: [-8, 0], a: [14, 25], s: 20, y: 366 }],
    slash2: [
      { h: [-3, 11], n: [1, 21], f: [8, 0], g: [-9, 0], a: [-10, 13], s: 212, v: 'tiltF' },
      { h: [1, 11], n: [7, 20], f: [11, 0], g: [-10, 0], a: [11, 9], s: -30 },
      { h: [4, 17], n: [5, 28], b: 1.5, f: [11, 0], g: [-6, 0], a: [14, 34], s: 54, r: 10 },
      { h: [4, 17], n: [3, 28], b: 2, f: [9, 0], g: [-5, 1], a: [11, 38], s: 112, r: 14 },
      { h: [1, 15], n: [2, 26], f: [7, 0], g: [-5, 0], a: [13, 29], s: 58 }],
    thrust: [                                               // a lesson in fencing: the arm, then the foot, then the whole line of him
      { h: [-4.6, 12.4], n: [-3.4, 23.6], f: [4, 0], g: [-9.6, 0], a: [-11, 22.6], s: 4, e: 1, o: [8, 24.6], fg: 1, y: 14, t: -10, r: 2 },
      { h: [0.6, 9.4], n: [4.4, 19.8], b: 0.4, f: [13, 0], g: [-16, 0.4], a: [16, 19.4], s: -5, o: [-9, 24], oe: 1, fg: 1, r: -2 },
      { h: [1, 9.2], n: [4.8, 19.4], b: 0.4, f: [13, 0], g: [-16, 0.4], a: [16, 19], s: -5, o: [-9.4, 24.6], oe: 1, fg: 1, r: -3 },
      { h: [-0.4, 12], n: [2.6, 22.6], f: [9, 0], g: [-9, 0], a: [12, 18], s: -24, o: [-3, 20], r: -4 }],
    parry: [
      { h: [-2, 14], n: [-3, 25], b: 1, f: [6, 0], g: [-9, 0], a: [8, 32], s: -62, r: 8 },
      { h: [-3, 14], n: [-5, 25], b: 1, f: [6, 0], g: [-10, 0], a: [6, 32], s: -35, r: 8 },
      { h: [-1, 15], n: [-1, 26], f: [5, 0], g: [-6, 0], a: [11, 24], s: 30 }],
    lock: [
      { h: [-3, 13], n: [4, 22], f: [7, 0], g: [-14, 0], a: [14, 20], s: 66, o: [13, 18], v: 'tiltF' },
      { h: [-2, 13], n: [5, 22], f: [7, 0], g: [-14, 0], a: [15, 21], s: 70, o: [14, 19], v: 'tiltF', r: -6 }],
    launch: [
      { h: [1, 18], n: [-7, 26], b: 2, f: [9, 4], g: [4, 1], a: [5, 34], s: 45, e: 1, o: [4, 28], r: 40 },
      { h: [3, 22], n: [-8, 18], b: 3.5, f: [19, 17], g: [17, 10], a: [-6, 32], s: 40, e: 1, o: [-13, 28], oe: 1, r: 85 }],
    tumble: [
      { h: [3, 6], n: [-7, 5], b: -2.5, f: [9, 15], g: [5, 18], a: [-1, 15], s: 60, l: 16, r: 80 },
      { h: [-5, 17], n: [-1, 9], b: -3, f: [3, 21], g: [-3, 25], a: [8, 12], s: 20, l: 16, sb: 1, r: 165, q: [4, 3] },
      { h: [-4, 13], n: [4, 10], b: -3, f: [-10, 4], g: [-14, 8], a: [10, 4], s: -5, l: 17, r: -80, q: [0, 1] },
      { deep: 1, h: [-4, 7], n: [2, 16], f: [8, 0], g: [-11, 0], a: [10, 10], s: 8, o: [7, 1] }],
    skid: [
      { deep: 1, h: [-5, 8], n: [2, 16], f: [13, 0], g: [-10, 0], a: [-9, 21], s: 155, e: 1, o: [8, 1], of: 1 },
      { deep: 1, h: [-5, 8], n: [2, 16], f: [13, 0], g: [-10, 0], a: [-9, 22], s: 152, e: 1, o: [8, 1], of: 1 }],
    kneel: [
      { deep: 1, h: [-3, 8], n: [2, 18], b: -1, f: [6, 0], g: [-11, 0], a: [12, 18], s: -90, l: 17, v: 'tiltF', r: -22 },
      { deep: 1, h: [-3, 8], n: [2, 19], b: -1.5, f: [6, 0], g: [-11, 0], a: [12, 18], s: -90, l: 17, v: 'tiltF', r: -15 }],
    rise: [
      { deep: 1, h: [-3, 9], n: [4, 18], b: -1, f: [7, 0], g: [-9, 0], a: [12, 18], s: -90, l: 17, v: 'tiltF', r: -15 },
      { h: [-1, 13], n: [4, 22], f: [6, 0], g: [-6, 0], a: [12, 20], s: -90, l: 19, v: 'tiltF' },
      { h: [0, 15], n: [2, 26], f: [5, 0], g: [-4, 0], a: [11, 18], s: -86, l: 17 },
      { h: [0, 16], n: [0, 27], f: [5, 0], g: [-3, 0], a: [9, 19], s: -80, l: 18, v: 'tiltB' }],
    bow: [
      { h: [0, 16], n: [1, 26], f: [5, 0], g: [-3, 0], a: [10, 24], s: 70, v: 'tiltF' },
      { h: [-3, 15], n: [6, 22], f: [7, 0], g: [-6, 0], a: [-6, 20], s: 160, e: 1, o: [6, 14], of: 1, v: 'tiltF', r: -20 },
      { h: [-4, 14], n: [7, 18], b: -1, f: [8, 0], g: [-6, 0], a: [-6, 21], s: 145, e: 1, o: [5, 11], of: 1, v: 'tiltF', r: -35 },
      { h: [-3, 14], n: [6, 20], f: [8, 0], g: [-6, 0], a: [-6, 19], s: 165, e: 1, o: [5, 12], of: 1, v: 'tiltB', r: 6 }],
    sheathe: [
      { h: [0, 15], n: [0, 26], f: [5, 0], g: [-4, 0], a: [11, 23], s: 88, v: 'tiltB' },
      { h: [-1, 14], n: [1, 25], f: [7, 0], g: [-6, 0], a: [13, 17], s: 168, o: [6, 15], of: 1 },
      { h: [-2, 12], n: [2, 22], f: [9, 0], g: [-9, 0], a: [9, 13], s: 188, l: 22, o: [4, 11], v: 'tiltF' },
      { h: [-3, 9], n: [3, 18], b: -1, f: [12, 0], g: [-12, 0], a: [7, 10], s: 189, l: 25, o: [3, 9], v: 'tiltF', r: -10 }],
    iai: [                                                  // it is already over
      { h: [2.6, 9], n: [8, 18.4], f: [15, 0], g: [-14, 0.4], a: [18, 20], s: 4, o: [-7, 13], r: -6 },
      { h: [2.6, 9.4], n: [7.4, 19.4], f: [15, 0], g: [-14, 0], a: [17, 24], s: 22, o: [-7, 14], r: -4 },
      { h: [2, 11], n: [5.4, 21.6], f: [13, 0], g: [-11, 0], a: [15, 18], s: -26, o: [-4, 16], r: -4 }],
    idle: [                                                 // he stands behind his sword as on a tomb, and waits
      { h: [0, 16], n: [0, 27.6], f: [3.6, 0], g: [-3, 0], a: [8.6, 21.6], s: -90, o: [9.4, 22.8], of: 1 },
      { h: [0, 16], n: [0, 27.9], b: 0.2, f: [3.6, 0], g: [-3, 0], a: [8.6, 21.7], s: -90, o: [9.4, 22.9], of: 1, r: 1 },
      { h: [0, 16], n: [0.1, 27.7], b: 0.1, f: [3.6, 0], g: [-3, 0], a: [8.6, 21.7], s: -90, o: [9.4, 22.9], of: 1, r: 0 },
      { h: [0, 15.9], n: [0.1, 27.4], f: [3.6, 0], g: [-3, 0], a: [8.6, 21.6], s: -90, o: [9.4, 22.8], of: 1, r: -1 }],
    tell_S: [                                               // the blade goes up and back behind the head; the open hand measures you
      { h: [-0.6, 15.2], n: [0.6, 26.4], f: [5, 0], g: [-4, 0], a: [9, 25], s: 50, o: [8, 23], of: 1, r: -5 },
      { h: [-1.6, 15], n: [-1, 26.6], b: 0.6, f: [7, 0], g: [-6, 0], a: [5, 36], s: 105, o: [10, 29], r: 2 },
      { h: [-2.6, 14.4], n: [-4, 26], b: 1.4, f: [8.6, 0], g: [-7.6, 0], a: [-6, 38.4], s: 172, o: [12.4, 31], fg: 1, r: 9, gl: 0.3 },
      { h: [-2.2, 14.8], n: [-3, 26.6], b: 1.2, f: [8.6, 0], g: [-7.6, 0], a: [-4.4, 38.8], s: 160, o: [12.6, 30], fg: 1, r: 5, gl: 1 },
      { h: [-2.3, 14.6], n: [-3.3, 26.2], b: 1.4, f: [8.6, 0], g: [-7.6, 0], a: [-4.8, 38.4], s: 163, o: [12.8, 29.4], fg: 1, r: 6, gl: 0.35 }],
    tell_G: [                                               // low and wide, shut behind an upright blade
      { h: [0, 14.4], n: [1, 25], f: [6, 0], g: [-6, 0], a: [10, 20], s: 60, o: [10, 22], of: 1 },
      { h: [0, 11.4], n: [1.6, 21.6], b: -0.6, f: [9.4, 0], g: [-9.4, 0], a: [9.6, 15], s: 82, o: [10.6, 22], of: 1, r: -7 },
      { h: [0, 10], n: [1.6, 20], b: -0.8, f: [10.6, 0], g: [-10.6, 0], a: [10, 13], s: 92, o: [10.4, 21.4], of: 1, r: -9, gl: 0.3 },
      { h: [0, 10.5], n: [1.4, 20.7], b: -0.6, f: [10.6, 0], g: [-10.6, 0], a: [10, 13.6], s: 90, o: [10.4, 22], of: 1, r: -7, gl: 1 },
      { h: [0, 10.3], n: [1.4, 20.4], b: -0.6, f: [10.6, 0], g: [-10.6, 0], a: [10, 13.4], s: 90, o: [10.4, 21.8], of: 1, r: -7, gl: 0.35 }],
    tell_F: [                                               // his back to you, coiled; where is the blade?
      { h: [-0.5, 15], n: [-1.6, 26], f: [5, 0], g: [-4, 0], a: [2, 18], s: -120, y: 40, t: -20, sb: 1 },
      { h: [-2, 13.4], n: [-4.4, 23.6], f: [8, 0], g: [-6, 0], a: [-6, 15], s: 215, l: 15, y: 105, t: -85, sb: 1, r: -4 },
      { h: [-3.4, 11.6], n: [-6.6, 21.4], b: 0.8, f: [10.6, 0], g: [-7, 0], a: [-9, 13.4], s: 212, l: 9, y: 150, t: -132, sb: 1, r: -5, o: [-3, 14], gl: 0.3 },
      { h: [-3, 12.2], n: [-5.8, 22], b: 0.6, f: [10.6, 0], g: [-7, 0], a: [-8.4, 14], s: 214, l: 9, y: 142, t: -126, sb: 1, r: -4, o: [-3, 14], gl: 1 },
      { h: [-3.1, 12], n: [-6, 21.7], b: 0.6, f: [10.6, 0], g: [-7, 0], a: [-8.6, 13.8], s: 213, l: 9, y: 144, t: -127, sb: 1, r: -4, o: [-3, 14], gl: 0.35 }],
    strike: [                                               // from over the shoulder: the hip, the chest, the arm, the steel
      { h: [-3, 14.4], n: [-4.6, 26], b: 1.8, f: [7, 0], g: [-8, 0], a: [-6, 38], s: 176, o: [12, 28], fg: 1, r: 6 },
      { h: [0, 14], n: [-0.6, 25.8], b: 2, f: [10, 1.6], g: [-9, 0], a: [-6, 39], s: 190, o: [8, 26], r: 6 },
      { h: [2, 12.8], n: [3.8, 24], b: 0.6, f: [11, 0], g: [-10, 0.6], a: [4, 37], s: 128, o: [2, 22], r: 0 },
      { h: [2.6, 11.4], n: [6.6, 21.4], b: -0.8, f: [11.4, 0], g: [-11, 0.6], a: [11.6, 19.6], s: -29, o: [-8, 23.4], fg: 1, oe: 1, r: -8 },
      { h: [2.4, 11], n: [7, 19.6], b: -1.4, f: [11.4, 0], g: [-10.6, 0], a: [10, 10.6], s: -52, o: [-7, 21], oe: 1, r: -12 }],
    guard: [                                                // steel put in the way, and leaned on
      { h: [-0.6, 15], n: [-0.6, 26.4], f: [5, 0], g: [-6, 0], a: [9, 23], s: 40, o: [8, 22], of: 1 },
      { h: [-1.6, 13.4], n: [-1.6, 24.4], b: 0.4, f: [7, 0], g: [-9, 0], a: [11, 21], s: 74, o: [9.6, 28], of: 1, r: 3 },
      { h: [0.4, 13], n: [2, 23.6], b: -0.6, f: [7.6, 0], g: [-10, 0], a: [13.6, 21.6], s: 80, o: [12.6, 28.6], of: 1, r: -5 },
      { h: [0, 14.4], n: [0.6, 25.6], f: [6, 0], g: [-7, 0], a: [11, 21], s: 60, o: [8, 19], r: 0 }],
    feint: [                                                // half a step that is a lie, a turn on the heel, and the point comes from below
      { h: [-1, 13.6], n: [0.4, 24.4], f: [6, 0], g: [-6, 0], a: [2, 30], s: 120, o: [9, 25], r: -3 },
      { h: [1, 11.6], n: [4, 21], f: [10, 0], g: [-8, 0], a: [-3, 24], s: 170, o: [11, 18], y: 30, t: -20, r: -8 },
      { h: [2, 9.6], n: [4, 18.6], b: -0.8, f: [11, 0], g: [-9, 0.6], a: [-9, 12], s: 196, o: [9, 12], y: 90, t: -70, r: -10 },
      { h: [2, 9], n: [6, 17.4], b: -1, f: [11.6, 0], g: [-10, 0.6], a: [-7, 9.6], s: 184, o: [10, 14], y: 50, t: -34, r: -10 },
      { h: [2.4, 9.4], n: [7, 18.8], f: [13, 0], g: [-14, 0.6], a: [16, 17], s: 9, o: [-1, 24], oe: 1, r: -3 },
      { h: [2, 10.6], n: [6, 20.4], f: [12, 0], g: [-11, 0], a: [13, 15], s: -12, o: [0, 20], r: -4 }],
    hit: [                                                  // the head goes first
      { h: [1.6, 14.4], n: [-5, 25], b: 2.4, f: [6, 0], g: [-6, 0], a: [6, 31], s: 62, e: 1, o: [6, 30], oe: 1, fg: 1, r: 30, q: [-1.6, -0.4] },
      { h: [0, 13.6], n: [-6.6, 23], b: 2.8, f: [7, 0], g: [-8, 0], a: [7, 26], s: 38, e: 1, o: [7, 27], oe: 1, fg: 1, r: 22, q: [-1, 0] },
      { h: [-2, 13], n: [1.4, 23], b: -1, f: [6, 0], g: [-8, 0], a: [9, 15], s: -40, o: [4, 14], of: 1, r: -14 }],
    stagger: [                                              // opened, and nothing left to close with
      { h: [1.4, 14], n: [-6, 24.4], b: 2.8, f: [7, 0], g: [-6, 0], a: [2, 38], s: 100, o: [8, 33], oe: 1, fg: 1, r: 26, q: [-1, 0] },
      { h: [-1, 13.6], n: [-7.6, 22.6], b: 3, f: [8, 1.4], g: [-9, 0], a: [-6, 35], s: 142, o: [7, 30], oe: 1, fg: 1, r: 22 },
      { h: [-3, 12.4], n: [-4, 22.6], b: 0.6, f: [5, 0], g: [-11, 0], a: [-7, 22], s: 214, o: [6, 18], fg: 1, r: 4 },
      { h: [-3, 10.4], n: [0, 20], b: -1.4, f: [6, 0], g: [-10, 0], a: [3, 12], s: -70, l: 17, o: [5, 11], of: 1, r: -14 },
      { h: [-3, 9], n: [2.4, 17.6], b: -2, f: [7, 0], g: [-10, 0], a: [9.6, 13.6], s: -76, l: 18, o: [6, 9.6], of: 1, r: -24 },
      { h: [-3, 9.2], n: [2.2, 18], b: -2, f: [7, 0], g: [-10, 0], a: [9.6, 13.8], s: -76, l: 18, o: [6, 9.8], of: 1, r: -21 },
      { h: [-3, 8.8], n: [2.8, 17.2], b: -2.2, f: [7, 0], g: [-10, 0], a: [9.8, 13.4], s: -76, l: 18, o: [6.4, 9.4], of: 1, r: -26 }],
    clash: [                                                // edge on edge, two hands, the whole back behind it
      { h: [1, 12.4], n: [6, 22.4], f: [9, 0], g: [-11, 0], a: [14, 23], s: 48, o: [13, 21], of: 1, r: -8 },
      { h: [1.6, 12], n: [7.4, 21.6], b: -0.6, f: [9, 0], g: [-12, 0], a: [15, 23.6], s: 60, o: [14, 21.6], of: 1, r: -8 },
      { h: [0, 12.6], n: [4, 23], f: [8, 0], g: [-11, 0], a: [13, 24], s: 66, o: [12, 22], of: 1, r: -4 },
      { h: [-1.4, 14], n: [-0.6, 25.6], b: 0.6, f: [7, 0], g: [-8, 0], a: [9, 23], s: 58, o: [7, 20], r: 2 }],
    death: [                                                // the strings are cut one at a time
      { h: [1.4, 14.4], n: [-4.4, 25], b: 2.4, f: [6, 0], g: [-5, 0], a: [5, 29], s: 60, o: [5, 28], fg: 1, r: 28 },
      { h: [0, 13], n: [-4, 23.6], b: 2.2, f: [6, 0], g: [-7, 0], a: [6, 22], s: 20, o: [4, 25], fg: 1, r: 24 },
      { h: [-2, 8.6], n: [-2, 19.6], b: 0.6, f: [5, 0], g: [-9, 0], a: [8, 12], s: -30, l: 18, o: [2, 21], of: 1, r: 6 },
      { h: [-3, 6], n: [0, 16.4], b: -1.4, f: [5, 0], g: [-10, 0], a: [9, 6], s: -10, o: [2, 16], of: 1, r: -14 },
      { h: [-3, 5], n: [3, 13], b: -2.6, f: [5, 0], g: [-10, 0], a: [10, 2.4], s: -3, w: [11, 1], o: [6, 4], of: 1, r: -34 },
      { h: [-3, 4], n: [6, 7], b: -2.4, f: [4, 0], g: [-10, 0], a: [12, 1.6], s: 0, w: [13, 0.6], o: [11, 1], of: 1, r: -62 },
      { h: [-3, 3.4], n: [6.6, 4.2], b: -1.6, f: [4, 0], g: [-10, 0], a: [12.6, 0.8], s: 0, w: [13.6, 0.5], o: [12, 0.6], of: 1, r: -84, q: [0, 0.6] }],
    taunt: [                                                // the sword stands by itself. Two slow claps, and a look
      { h: [0, 16], n: [0, 27.6], f: [3.6, 0], g: [-3, 0], a: [7, 24], s: -90, w: [13, 21.4], o: [9, 25], of: 1, r: 3 },
      { h: [0, 16], n: [0.2, 27.6], f: [3.6, 0], g: [-3, 0], a: [5, 23], s: -90, w: [13, 21.4], o: [10.6, 27], of: 1, fg: 1, r: 5 },
      { h: [0, 15.8], n: [0.4, 27.4], f: [3.6, 0], g: [-3, 0], a: [7.8, 24.6], s: -90, w: [13, 21.4], o: [8.6, 25.2], of: 1, fg: 1, r: 2 },
      { h: [0, 15.8], n: [0.3, 27.4], f: [3.6, 0], g: [-3, 0], a: [7.4, 24.2], s: -90, w: [13, 21.4], o: [8.8, 25], of: 1, fg: 1, r: 1 },
      { h: [0, 16], n: [0.1, 27.7], f: [3.6, 0], g: [-3, 0], a: [5, 23], s: -90, w: [13, 21.4], o: [10.6, 27], of: 1, fg: 1, r: 6 },
      { h: [0, 16], n: [0, 27.7], f: [3.6, 0], g: [-3, 0], a: [4.6, 22.6], s: -90, w: [13, 21.4], o: [11, 27.4], of: 1, fg: 1, r: 8 },
      { h: [0, 16], n: [0, 27.7], f: [3.6, 0], g: [-3, 0], a: [4.6, 22.6], s: -90, w: [13, 21.4], o: [11, 27.4], of: 1, fg: 1, r: 9 },
      { h: [0, 16], n: [0.1, 27.7], f: [3.6, 0], g: [-3, 0], a: [5, 23], s: -90, w: [13, 21.4], o: [10.6, 27], of: 1, fg: 1, r: 8 },
      { h: [0, 15.8], n: [0.5, 27.3], f: [3.6, 0], g: [-3, 0], a: [7.8, 24.6], s: -90, w: [13, 21.4], o: [8.6, 25.2], of: 1, fg: 1, r: 1 },
      { h: [0, 15.8], n: [0.5, 27.3], f: [3.6, 0], g: [-3, 0], a: [7.4, 24.2], s: -90, w: [13, 21.4], o: [8.8, 25], of: 1, r: -4 },
      { h: [0, 15.9], n: [0.6, 27.4], f: [3.6, 0], g: [-3, 0], a: [8, 23], s: -90, w: [11, 21.5], o: [6, 21], of: 1, r: -9 },
      { h: [0, 16], n: [0.4, 27.6], f: [3.6, 0], g: [-3, 0], a: [8.8, 21.8], s: -90, w: [9, 21.6], o: [8.6, 22], of: 1, r: -9 }],
    taunt2: [                                               // one hand on the pommel; the other says no
      { h: [-0.4, 16], n: [-0.8, 27.6], b: 0.4, f: [4, 0], g: [-3, 0], a: [8, 21.6], s: -90, o: [10, 30], fg: 1, of: 1, r: 8 },
      { h: [-0.4, 16], n: [-0.4, 27.6], b: 0.4, f: [4, 0], g: [-3, 0], a: [8, 21.6], s: -90, o: [12.4, 29.4], fg: 1, of: 1, r: 2 },
      { h: [-0.2, 15.8], n: [0.6, 27.2], f: [4, 0], g: [-3, 0], a: [8, 21.6], s: -90, o: [9.4, 30.4], fg: 1, of: 1, r: -8 },
      { h: [-0.4, 16], n: [-0.2, 27.6], b: 0.4, f: [4, 0], g: [-3, 0], a: [8, 21.6], s: -90, o: [12.4, 29.4], fg: 1, of: 1, r: 1 },
      { h: [-0.4, 16], n: [-0.8, 27.7], b: 0.4, f: [4, 0], g: [-3, 0], a: [8, 21.6], s: -90, o: [10, 28], fg: 1, of: 1, r: 8 }],
    victory: [                                              // the bow of a man who has done this before; then he looks up
      { h: [0, 16], n: [0, 27.6], f: [3.6, 0], g: [-3, 0], a: [8, 21], s: -80, o: [5, 20], r: 0 },
      { h: [0, 16], n: [0.4, 27.6], f: [4, 0], g: [-3.4, 0], a: [6, 24], s: 60, o: [10, 24], fg: 1, r: 4 },
      { h: [-0.6, 15.6], n: [1.4, 26.6], f: [6, 0], g: [-4, 0], a: [-3, 24], s: 140, o: [14, 25], fg: 1, r: -4 },
      { h: [-3, 14.4], n: [5.6, 21.6], b: -0.6, f: [8, 0], g: [-5, 0], a: [-10, 21], s: 158, e: 1, o: [6, 13], of: 1, fg: 1, r: -30 },
      { h: [-3.4, 14], n: [6.6, 19.6], b: -1, f: [8, 0], g: [-5, 0], a: [-10.6, 20], s: 154, e: 1, o: [5, 11], of: 1, fg: 1, r: -42 },
      { h: [-3.2, 14.2], n: [6.2, 20.4], b: -0.8, f: [8, 0], g: [-5, 0], a: [-10.4, 20.4], s: 156, e: 1, o: [5.4, 11.8], of: 1, fg: 1, r: 4 }],
    unmask: [                                               // two hands to the face
      { h: [0, 16], n: [0, 27], f: [5, 0], g: [-3, 0], a: [9, 19], s: -80, l: 18, o: [6, 31], of: 1, r: -8 },
      { h: [0, 16], n: [1, 26], b: -1, f: [5, 0], g: [-3, 0], a: [9, 19], s: -80, l: 18, o: [6, 30], of: 1, r: -14 },
      { h: [0, 16], n: [-1, 27], b: 1, f: [5, 0], g: [-3, 0], a: [9, 19], s: -80, l: 18, o: [9, 30], of: 1, r: 8, u: [1] },
      { h: [0, 15], n: [2, 25], b: -1, f: [5, 0], g: [-3, 0], a: [9, 19], s: -80, l: 18, o: [14, 25], of: 1, r: -18, u: [1] },
      { h: [-1, 12], n: [4, 21], b: -2, f: [5, 0], g: [-4, 0], a: [8, 13], s: -60, o: [13, 14], r: -25, u: [1] },
      { h: [-2, 9], n: [3, 17], b: -1.5, f: [5, 0], g: [-5, 0], a: [8, 12], s: -62, o: [6, 10], r: -20, u: [1] },
      { h: [-1, 12], n: [2, 21], b: -1, f: [4, 0], g: [-3, 0], a: [8, 14], s: -60, o: [4, 13], r: -10, u: [1] },
      { h: [0, 13], n: [0, 23], f: [4, 0], g: [-2, 0], a: [7, 15], s: -50, r: 0, u: [1] }]

  };
  POSE.player = {
    dash: [
      { h: [-3, 8], n: [3, 14], f: [5, 0], g: [-10, 0], a: [-5, 10], s: 200, r: -5 },
      { h: [1, 9], n: [9, 14], f: [13, 4], g: [-11, 1], a: [-1, 9], s: 188 },
      { h: [1, 9], n: [10, 13], f: [12, 6], g: [-11, 4], a: [0, 8], s: 184 },
      { h: [1, 9], n: [10, 14], f: [9, 2], g: [-8, 6], a: [0, 9], s: 186 }],
    leap: [
      { deep: 1, h: [-3, 5], n: [2, 11], f: [4, 0], g: [-6, 0], a: [-7, 8], s: 205, v: 'bowed' },
      { h: [2, 14], n: [6, 22], f: [2, 5], g: [-7, 1], a: [-1, 15], s: 235, r: 15 },
      { h: [1, 15], n: [4, 24], f: [6, 9], g: [-6, 4], a: [-3, 32], s: 150, r: 10 }],
    air: [
      { h: [-1, 14], n: [2, 22], f: [5, 9], g: [-9, 8], a: [0, 32], s: 108, o: [2, 31] },
      { h: [-1, 15], n: [3, 22], f: [4, 10], g: [-10, 10], a: [-1, 32], s: 116, o: [1, 31], r: -8 }],
    fall: [
      { h: [-4, 19], n: [3, 23], f: [-6, 9], g: [-11, 14], a: [9, 15], s: -62, o: [8, 17], of: 1, r: -20 },
      { h: [-4, 19], n: [3, 23], f: [-7, 10], g: [-12, 15], a: [9, 15], s: -62, o: [8, 17], of: 1, r: -20 }],
    land: [
      { deep: 1, h: [-3, 5], n: [4, 9], f: [8, 0], g: [-9, 0], a: [12, 4], s: -8, v: 'bowed' },
      { deep: 1, h: [-3, 5], n: [3, 10], f: [8, 0], g: [-9, 0], a: [10, 3], s: 2, o: [5, 1] },
      { h: [-1, 8], n: [2, 16], f: [6, 0], g: [-6, 0], a: [8, 9], s: -30 }],
    spin: [
      { h: [0, 9], n: [-1, 17], f: [6, 0], g: [-6, 0], a: [-10, 14], s: 182, e: 1, q: [-1, 0], y: 70, t: -40 },
      { h: [1, 9], n: [2, 17], f: [-3, 0], g: [5, 0], a: [9, 17], s: 14, sb: 1, v: 'rear', y: 190, t: 0 },
      { h: [1, 8], n: [3, 16], f: [7, 0], g: [-6, 0], a: [11, 12], s: -12, y: 360 },
      { h: [1, 8], n: [4, 16], f: [8, 0], g: [-7, 0], a: [12, 17], s: 15, y: 366 }],
    slash2: [
      { h: [-3, 7], n: [1, 13], f: [6, 0], g: [-8, 0], a: [-8, 8], s: 208, v: 'bowed' },
      { h: [1, 8], n: [6, 14], f: [9, 0], g: [-8, 0], a: [8, 5], s: -28 },
      { h: [4, 12], n: [5, 21], b: 1, f: [9, 0], g: [-6, 0], a: [12, 27], s: 52, r: 14 },
      { h: [4, 13], n: [3, 22], b: 1.5, f: [8, 0], g: [-4, 1], a: [9, 31], s: 112, r: 20 },
      { h: [1, 10], n: [2, 19], f: [6, 0], g: [-5, 0], a: [10, 21], s: 60 }],
    thrust: [
      { h: [-5, 8], n: [-3, 16], f: [4, 0], g: [-9, 0], a: [-11, 13], s: 2, e: 1, o: [5, 16] },
      { h: [3, 6], n: [11, 11], f: [13, 0], g: [-13, 0], a: [21, 12], s: 0, l: 19 },
      { h: [3, 6], n: [11, 11], f: [13, 0], g: [-13, 0], a: [20, 11], s: 0, l: 18 },
      { h: [0, 8], n: [5, 15], f: [9, 0], g: [-8, 0], a: [13, 11], s: -14 }],
    parry: [
      { h: [-3, 9], n: [-3, 18], b: 1, f: [6, 0], g: [-9, 0], a: [6, 25], s: -58, o: [10, 15], of: 1 },
      { h: [-4, 9], n: [-5, 18], b: 1, f: [6, 0], g: [-10, 0], a: [4, 24], s: -35 },
      { h: [-2, 9], n: [-1, 18], f: [5, 0], g: [-7, 0], a: [8, 17], s: 35 }],
    lock: [
      { h: [-3, 8], n: [4, 15], f: [6, 0], g: [-12, 0], a: [12, 17], s: 68, o: [11, 15] },
      { h: [-2, 8], n: [5, 15], f: [6, 0], g: [-12, 0], a: [13, 18], s: 72, o: [12, 16], r: -6 }],
    launch: [
      { h: [1, 13], n: [-6, 19], b: 2, f: [7, 3], g: [3, 1], a: [4, 25], s: 48, e: 1, o: [3, 21], v: 'back', r: 25 },
      { h: [2, 17], n: [-7, 14], b: 3, f: [13, 13], g: [12, 8], k: [1, 1], a: [-5, 25], s: 40, e: 1, o: [-10, 22], v: 'back', r: 70 }],
    tumble: [
      { h: [2, 5], n: [-6, 4], b: -2, f: [7, 11], g: [4, 13], a: [-1, 11], s: 60, l: 14, r: 80 },
      { h: [-4, 13], n: [-1, 7], b: -2.5, f: [3, 16], g: [-1, 19], a: [6, 9], s: 20, l: 14, sb: 1, r: 165, q: [3, 2] },
      { h: [-3, 10], n: [4, 7], b: -2.5, f: [-7, 3], g: [-10, 6], a: [8, 3], s: -5, l: 15, r: -75, q: [0, 0] },
      { deep: 1, h: [-4, 5], n: [2, 11], f: [6, 0], g: [-9, 0], a: [8, 6], s: 6, o: [6, 1] }],
    skid: [
      { deep: 1, h: [-4, 6], n: [2, 11], f: [11, 0], g: [-8, 0], a: [-7, 14], s: 155, e: 1, o: [6, 1], of: 1 },
      { deep: 1, h: [-4, 6], n: [2, 11], f: [11, 0], g: [-8, 0], a: [-7, 15], s: 152, e: 1, o: [6, 1], of: 1 }],
    kneel: [
      { deep: 1, h: [-3, 6], n: [2, 13], b: -1, f: [5, 0], g: [-9, 0], k: [1, 1], a: [13, 14], s: -90, l: 13, v: 'bowed', r: -8 },
      { deep: 1, h: [-3, 6], n: [2, 14], b: -1.5, f: [5, 0], g: [-9, 0], a: [13, 14], s: -90, l: 13, v: 'bowed' }],
    rise: [
      { deep: 1, h: [-3, 6], n: [4, 12], b: -1, f: [6, 0], g: [-8, 0], a: [13, 14], s: -90, l: 13, o: [13, 15], v: 'bowed' },
      { h: [-1, 9], n: [5, 15], b: -1, f: [6, 0], g: [-5, 0], a: [13, 16], s: -90, l: 15, v: 'bowed' },
      { h: [0, 11], n: [2, 19], f: [5, 0], g: [-3, 0], a: [11, 14], s: -62, r: -6 },
      { h: [0, 11], n: [0, 20], f: [4, 0], g: [-2, 0], a: [6, 13], s: -45 }],
    bow: [
      { h: [0, 11], n: [2, 19], f: [3, 0], g: [-2, 0], a: [4, 11], s: -60 },
      { h: [-2, 11], n: [5, 17], f: [3, 0], g: [-2, 0], a: [-3, 9], s: 200, e: 1, o: [6, 12], v: 'bowed' },
      { h: [-4, 11], n: [6, 14], b: -1, f: [3, 0], g: [-2, 0], a: [-4, 8], s: 192, e: 1, o: [6, 8], v: 'bowed', r: -25 },
      { h: [-1, 11], n: [3, 18], f: [3, 0], g: [-2, 0], a: [5, 11], s: -70 }],
    sheathe: [
      { h: [0, 10], n: [1, 19], f: [5, 0], g: [-4, 0], a: [8, 17], s: 88 },
      { h: [-1, 9], n: [1, 18], f: [6, 0], g: [-5, 0], a: [10, 12], s: 165, o: [5, 11], of: 1 },
      { h: [-2, 8], n: [2, 15], f: [7, 0], g: [-7, 0], a: [7, 9], s: 188, l: 19, o: [3, 8] },
      { h: [-3, 7], n: [2, 13], b: -1, f: [9, 0], g: [-9, 0], a: [5, 8], s: 190, l: 21, o: [2, 7], v: 'bowed' }],
    iai: [
      { h: [5, 6], n: [12, 12], f: [15, 0], g: [-12, 0], a: [22, 14], s: 4, l: 20 },
      { h: [5, 7], n: [11, 14], f: [15, 0], g: [-12, 0], a: [21, 17], s: 20 },
      { h: [4, 7], n: [9, 14], f: [14, 0], g: [-11, 0], a: [17, 10], s: -25 }],
    idle: [
      { h: [0, 10.4], n: [2, 18.8], b: -0.5, f: [5, 0], g: [-4, 0], a: [8, 11], s: -42, r: -4 },
      { h: [0, 10.2], n: [2, 18.3], b: -0.6, f: [5, 0], g: [-4, 0], a: [8, 10.6], s: -43, r: -5 },
      { h: [0, 10], n: [2, 18], b: -0.6, f: [5, 0], g: [-4, 0], a: [8, 10.3], s: -44, r: -5 },
      { h: [0, 10.2], n: [2, 18.5], b: -0.5, f: [5, 0], g: [-4, 0], a: [8, 10.8], s: -43, r: -4 }],
    tell_S: [
      { h: [0, 10], n: [1, 18.4], f: [5, 0], g: [-5, 0], a: [8, 16], s: 60 },
      { h: [-1.6, 9.8], n: [-1, 18.4], b: 0.8, f: [6, 0], g: [-6, 0], a: [2, 25], s: 110, o: [2, 24] },
      { h: [-2.6, 9.4], n: [-3, 18], b: 1.4, f: [7.4, 0], g: [-7, 0], a: [-5, 26], s: 168, o: [-4, 25], r: 5, gl: 0.3 },
      { h: [-2.3, 9.7], n: [-2.4, 18.4], b: 1.2, f: [7.4, 0], g: [-7, 0], a: [-4, 26.4], s: 158, o: [-3, 25.4], r: 3, gl: 1 },
      { h: [-2.4, 9.6], n: [-2.6, 18.2], b: 1.3, f: [7.4, 0], g: [-7, 0], a: [-4.3, 26.2], s: 161, o: [-3.3, 25.2], r: 3, gl: 0.35 }],
    tell_G: [
      { h: [0, 9.6], n: [1.4, 17.6], f: [6, 0], g: [-6, 0], a: [8, 13], s: 60, o: [8, 15], of: 1 },
      { h: [0, 7.8], n: [2, 15.4], b: -0.8, f: [8, 0], g: [-8, 0], a: [8.6, 9.6], s: 80, o: [9, 15], of: 1, r: -8 },
      { h: [0, 7], n: [2, 14.2], b: -1, f: [9, 0], g: [-9, 0], a: [9, 8.4], s: 92, o: [9, 14], of: 1, r: -10, gl: 0.3 },
      { h: [0, 7.4], n: [1.9, 14.8], b: -0.9, f: [9, 0], g: [-9, 0], a: [9, 8.9], s: 90, o: [9, 14.6], of: 1, r: -8, gl: 1 },
      { h: [0, 7.2], n: [1.9, 14.5], b: -0.9, f: [9, 0], g: [-9, 0], a: [9, 8.6], s: 90, o: [9, 14.3], of: 1, r: -9, gl: 0.35 }],
    tell_F: [
      { h: [-0.6, 9.6], n: [0, 17.8], f: [5, 0], g: [-5, 0], a: [0, 11], s: 230, sb: 1 },
      { h: [-1.4, 8.2], n: [0.6, 15.6], f: [8, 0], g: [-7, 0], a: [-6, 9.6], s: 204, sb: 1, o: [8, 14], y: 30, t: -20 },
      { h: [-2, 7], n: [0.6, 14], b: -0.6, f: [9, 0], g: [-8, 0], a: [-8, 9], s: 192, sb: 1, o: [9, 13], fg: 1, y: 50, t: -36, gl: 0.3 },
      { h: [-1.8, 7.3], n: [0.8, 14.5], b: -0.5, f: [9, 0], g: [-8, 0], a: [-7.8, 9.4], s: 194, sb: 1, o: [9, 13.4], fg: 1, y: 46, t: -32, gl: 1 },
      { h: [-1.9, 7.1], n: [0.7, 14.2], b: -0.5, f: [9, 0], g: [-8, 0], a: [-7.9, 9.2], s: 193, sb: 1, o: [9, 13.2], fg: 1, y: 47, t: -33, gl: 0.35 }],
    strike: [
      { h: [-3, 9], n: [-3.4, 17.8], b: 1.8, f: [6, 0], g: [-7, 0], a: [-5, 26], s: 176, o: [-4, 25], r: 4 },
      { h: [0, 8.8], n: [0, 17.6], b: 1.6, f: [8, 1], g: [-8, 0], a: [-5, 26], s: 190, o: [-4, 25], r: 2 },
      { h: [2.4, 8.2], n: [5, 16], f: [10, 0], g: [-9, 0.5], a: [4, 25], s: 126, o: [4, 24], r: -2 },
      { h: [3.4, 7], n: [8, 13.4], b: -1.2, f: [10.6, 0], g: [-10, 0.6], a: [14, 13.6], s: -20, o: [13, 12.6], r: -10 },
      { h: [3, 6.8], n: [8, 12.4], b: -1.6, f: [10.6, 0], g: [-9.6, 0], a: [11, 7], s: -48, o: [10, 7.4], r: -16 }],
    guard: [
      { h: [-0.6, 9.6], n: [0, 17.8], f: [5, 0], g: [-6, 0], a: [8, 14], s: 40, o: [8, 15], of: 1 },
      { h: [-1.8, 8.4], n: [-1, 16.4], f: [6, 0], g: [-8, 0], a: [8.6, 14], s: 72, o: [9, 19], of: 1, r: -2 },
      { h: [0, 8], n: [1.6, 15.8], b: -0.8, f: [6.6, 0], g: [-9, 0], a: [10.6, 14.4], s: 78, o: [11, 19.4], of: 1, r: -6 },
      { h: [0, 9.4], n: [1.4, 17.4], f: [5, 0], g: [-6, 0], a: [9, 13], s: 50, o: [6, 12] }],
    feint: [
      { h: [-1, 8.8], n: [1, 16.4], f: [6, 0], g: [-6, 0], a: [2, 20], s: 120, r: -4 },
      { h: [1, 7.4], n: [4, 14], f: [9, 0], g: [-7, 0], a: [-3, 14], s: 176, o: [9, 12], y: 30, t: -20, r: -10 },
      { h: [2, 6], n: [5, 12], b: -1, f: [10, 0], g: [-8, 0.5], a: [-7, 8], s: 196, o: [8, 8], y: 60, t: -44, r: -12 },
      { h: [2, 6], n: [6, 11.6], b: -1, f: [10, 0], g: [-9, 0.5], a: [-6, 7], s: 186, o: [8, 9], y: 30, t: -20, r: -12 },
      { h: [4, 6.4], n: [10.6, 12], f: [12.6, 0], g: [-11, 0.6], a: [19, 12], s: 6, o: [-2, 15], oe: 1, r: -6 },
      { h: [3, 7], n: [8.6, 13.4], f: [12, 0], g: [-9, 0], a: [14, 10], s: -14, r: -6 }],
    hit: [
      { h: [1.4, 9.4], n: [-3.6, 17], b: 2, f: [5, 0], g: [-6, 0], a: [6, 20], s: 50, e: 1, o: [5, 19], oe: 1, r: 26, q: [-1, 0] },
      { h: [0, 8.8], n: [-4.6, 15.6], b: 2.2, f: [6, 0], g: [-7, 0], a: [6, 16], s: 30, e: 1, o: [5, 17], oe: 1, r: 18 },
      { h: [-2, 8.4], n: [1.6, 15.4], b: -1, f: [5, 0], g: [-7, 0], a: [8, 9], s: -36, o: [4, 9], of: 1, r: -14 }],
    stagger: [
      { h: [1, 9], n: [-4.6, 16.6], b: 2.2, f: [6, 0], g: [-6, 0], a: [2, 25], s: 100, o: [6, 21], oe: 1, fg: 1, r: 22 },
      { h: [-1, 8.8], n: [-5.4, 15.4], b: 2.4, f: [7, 1], g: [-8, 0], a: [-5, 23], s: 140, o: [5, 19], oe: 1, fg: 1, r: 18 },
      { h: [-2.6, 8], n: [-2.6, 15.4], f: [5, 0], g: [-9, 0], a: [-6, 14], s: 212, o: [5, 11], r: 2 },
      { h: [-3, 6.6], n: [0.6, 13], b: -1.4, f: [6, 0], g: [-9, 0], a: [6, 11], s: -78, l: 12, o: [6, 7], of: 1, r: -14 },
      { h: [-3, 6], n: [2.4, 12], b: -1.8, f: [6, 0], g: [-9, 0], a: [9, 12], s: -84, l: 13, o: [8, 12.6], of: 1, r: -20 },
      { h: [-3, 6.1], n: [2.3, 12.3], b: -1.8, f: [6, 0], g: [-9, 0], a: [9, 12.2], s: -84, l: 13, o: [8, 12.8], of: 1, r: -18 },
      { h: [-3, 5.8], n: [2.6, 11.7], b: -2, f: [6, 0], g: [-9, 0], a: [9, 11.8], s: -84, l: 13, o: [8, 12.4], of: 1, r: -22 }],
    clash: [
      { h: [1, 8], n: [5.6, 15], f: [8, 0], g: [-10, 0], a: [12, 15.6], s: 48, o: [11, 14.4], of: 1, r: -8 },
      { h: [1.4, 7.6], n: [6.4, 14.4], b: -0.6, f: [8, 0], g: [-11, 0], a: [13, 16], s: 60, o: [12, 14.8], of: 1, r: -8 },
      { h: [0, 8.2], n: [4, 15.6], f: [7, 0], g: [-10, 0], a: [11.6, 16.4], s: 64, o: [10.6, 15], of: 1, r: -4 },
      { h: [-1.4, 9], n: [0, 17.4], f: [6, 0], g: [-7, 0], a: [8, 15], s: 54, r: 0 }],
    death: [
      { h: [1, 9.4], n: [-3, 17.4], b: 2, f: [5, 0], g: [-5, 0], a: [5, 19], s: 50, o: [4, 18], r: 24 },
      { h: [0, 8.6], n: [-3, 16], b: 1.8, f: [5, 0], g: [-6, 0], a: [6, 14], s: 10, o: [3, 16], r: 16 },
      { h: [-2, 6.4], n: [-0.6, 14], f: [4, 0], g: [-8, 0], a: [8, 8], s: -20, o: [3, 13], of: 1, r: -4 },
      { h: [-3, 5], n: [0.6, 12.4], b: -1, f: [4, 0], g: [-9, 0], a: [9, 4], s: -8, w: [10, 1], o: [3, 11], of: 1, r: -16 },
      { h: [-3, 5], n: [1.4, 11.8], b: -1.4, f: [4, 0], g: [-9, 0], a: [8, 4], s: 0, w: [11, 0.6], o: [4, 8], of: 1, r: -24 },
      { h: [-3, 4.6], n: [3.4, 9.6], b: -2, f: [4, 0], g: [-9, 0], a: [9, 1.4], s: 0, w: [11, 0.6], o: [8, 1], of: 1, r: -38 },
      { h: [-3, 3.6], n: [5.6, 5.4], b: -1.8, f: [3, 0], g: [-9, 0], a: [11, 1], s: 0, w: [11.6, 0.5], o: [10, 0.8], of: 1, r: -66 },
      { h: [-3, 3], n: [6, 3.4], b: -1.2, f: [3, 0], g: [-9, 0], a: [11.6, 0.8], s: 0, w: [11.6, 0.5], o: [10.6, 0.6], of: 1, r: -82 }],
    taunt: [
      { h: [0, 10.4], n: [1.6, 18.8], f: [5, 0], g: [-4, 0], a: [8, 14], s: 20, r: 0 },
      { h: [0, 10.4], n: [2, 18.8], f: [5, 0], g: [-4, 0], a: [12, 18], s: 8, r: 2 },
      { h: [0, 10.2], n: [2, 18.6], f: [5, 0], g: [-4, 0], a: [12, 18], s: 2, r: 0 },
      { h: [0, 10.4], n: [2, 18.8], f: [5, 0], g: [-4, 0], a: [9, 12], s: -36, r: -4 }],
    taunt2: [
      { h: [0, 10.4], n: [1.6, 18.8], f: [5, 0], g: [-4, 0], a: [8, 14], s: 20, r: 0 },
      { h: [0, 10.4], n: [2, 18.8], f: [5, 0], g: [-4, 0], a: [12, 18], s: 8, r: 2 },
      { h: [0, 10.2], n: [2, 18.6], f: [5, 0], g: [-4, 0], a: [12, 18], s: 2, r: 0 },
      { h: [0, 10.4], n: [2, 18.8], f: [5, 0], g: [-4, 0], a: [9, 12], s: -36, r: -4 }],
    victory: [
      { h: [0, 10.4], n: [2, 18.6], f: [5, 0], g: [-4, 0], a: [8, 11], s: -42, r: -4 },
      { h: [0, 10.6], n: [1, 19.2], f: [4, 0], g: [-3, 0], a: [8, 14], s: -70, r: 0 },
      { h: [0, 10.8], n: [0.6, 19.6], f: [4, 0], g: [-3, 0], a: [8, 15.6], s: -88, o: [7, 16.4], of: 1, r: 4 },
      { h: [0, 10.2], n: [1.4, 18.6], b: -0.6, f: [4, 0], g: [-3, 0], a: [8, 15.6], s: -90, o: [7.4, 16.6], of: 1, r: -8 },
      { h: [0, 9.8], n: [2, 17.8], b: -1, f: [4, 0], g: [-3, 0], a: [8, 15.6], s: -90, o: [7.4, 16.6], of: 1, r: -18 },
      { h: [0, 9.8], n: [2, 17.7], b: -1, f: [4, 0], g: [-3, 0], a: [8, 15.6], s: -90, o: [7.4, 16.6], of: 1, r: -20 }]

  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
