// SHOW ME MY RIVAL - the effects of the seventh fight (ART7.md, "Effects"): cuts, clashes, blood, dust, the halo of blades.
//
// Everything here is painted by hand-written spans into one buffer of fine pixels (two to a game unit) and put on the
// layer with a single drawImage: no canvas paths, no soft edges, no fillRect per pixel. One buffer, one canvas, nothing
// allocated in a frame. Loose things (blood, chips, hot metal, ash) are not simulated: an event keeps its seed and its birth,
// and every frame works out where each piece is by now, so a skipped frame changes nothing.
//
//   front(g, pool, ox, fy, st, frozenN)     over the bodies: all that flies                     (drawFx)
//   floor(g, pool, ox, fy, st)              under the bodies: scars, blood that has landed      (st.draw)
//   ghosts(g, list, ox, fy, draw)           afterimages, dissolving into lines                  (st.draw)
//   wheel(g, wh, refl, ox, fy, solid, wy, frozenN, vis, top)   the halo                         (drawWheel)
//   field(g, sil, h, fy)                    the impact frame's one colour                       (st.draw)
//   lights(pool, ox, fy, st, frozenN)       lamps and bent air                                  (present)
//   hit / clash / resist / posture / burst  what has just happened                              (blow, tink, turnWheel, posture, burst)
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, W = 180, BW = 360, BH = 0, P = R.Pal, R7 = P.R7;
  var cv = null, cx2 = null, img = null, U = null, X0, X1, Y0, Y1, sc = null, sg = null;
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function eO(p) { p = 1 - cl(p); return 1 - p * p * p; }

  // ------------------------------------------------------------------ colour
  function pack(i, a) { var c = P.rgb[i]; return ((a === undefined ? 255 : a) << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }
  function al(c, a) { return ((c & 0xffffff) | (a << 24)) >>> 0; }
  // white, hot, light, main, deep, dark
  function six() { var r = [], k; for (k = 0; k < 6; k++) r.push(pack(arguments[k])); return r; }
  var K = R7.cloth, G = R7.gold, B = R7.bone, S = R7.steel, N = R7.night, T = R7.teal, V = R7.violet, E = R7.ember, Z = R7.bronze, D = R7.wood, Q = R7.stone, H = R7.witch;
  var TONE = {
    S: six(B[5], G[5], K[5], K[4], K[2], K[1]), G: six(S[5], S[4], N[5], N[4], N[3], N[2]), F: six(B[5], B[5], V[4], V[3], V[2], V[1]),
    B: six(G[5], K[5], K[4], K[3], K[1], K[0]), N: six(B[5], G[5], G[4], G[3], G[2], G[1]), W: six(B[5], H[3], H[3], H[2], H[1], H[0]),
    M: six(B[5], B[5], B[4], B[3], B[2], B[1]), E: six(B[5], E[4], E[3], E[2], E[1], E[0]), T: six(S[5], T[4], T[4], T[3], T[2], T[1]), O: six(B[4], Q[5], Q[4], Q[3], Q[2], Q[1]), D: six(D[5], D[5], D[4], D[3], D[2], D[1])
  };
  var OF = []; (function () {
    var k, r, t = { cloth: 'S', gold: 'N', bone: 'M', steel: 'G', night: 'G', teal: 'T', violet: 'F', ember: 'E', bronze: 'N', patina: 'T', wood: 'D', stone: 'O', witch: 'W' };
    for (k = 0; k < P.rgb.length; k++) OF[k] = TONE[k < 7 ? 'O' : k < 12 ? 'M' : k < 16 ? 'D' : k < 20 ? 'S' : k < 26 ? 'N' : k < 29 ? 'G' : k < 31 ? 'F' : 'W'];
    for (r in t) for (k = 0; k < R7[r].length; k++) OF[R7[r][k]] = TONE[t[r]];
  })();
  var BLOOD = [pack(K[4]), pack(K[3]), pack(K[2]), pack(K[1])], WHITE = pack(B[5]), INK = pack(N[0]);
  // what the ground gives off (light, body, shade), what he is made of (chips: light, dark), and the thread of his cloth
  var ACT = {
    1: { dust: six(Q[5], Q[5], Q[5], Q[4], Q[3], Q[2]), a: 150, chip: [B[5], B[2]], thread: [K[3], K[2]] },
    2: { dust: six(S[5], S[4], S[4], S[3], S[2], S[1]), a: 120, wet: 1, chip: [B[5], S[2]], thread: [K[3], K[1]] },
    3: { dust: six(B[4], B[3], B[2], D[3], D[2], D[1]), a: 170, up: 1, chip: [B[4], D[1]], thread: [B[3], B[1]] },
    4: { dust: six(S[5], T[4], T[4], T[3], T[2], T[1]), a: 120, water: 1, chip: [G[4], N[0]], thread: [N[1], N[0]] },
    5: { dust: six(E[4], Z[4], Z[3], Z[2], Z[1], Z[0]), a: 170, fire: 1, chip: [Z[4], Z[1]], thread: [Z[3], Z[1]] },
    6: { dust: six(D[5], D[5], D[4], D[3], D[2], D[1]), a: 150, gilt: 1, chip: [K[4], K[1]], thread: [G[4], G[2]] },
    7: { dust: six(S[5], T[4], S[4], S[3], T[2], T[1]), a: 120, glass: 1, chip: [S[5], T[2]], thread: [T[4], T[2]] }
  };
  function act(a) { return ACT[a] || ACT[1]; }

  // ------------------------------------------------------------------ the buffer and its brushes (all in fine pixels)
  function open(h) {
    var bh = M.max(2, h * 2 | 0);
    if (!cv) { cv = document.createElement('canvas'); cv.width = BW; }
    if (bh > BH) { cv.height = BH = bh; cx2 = cv.getContext('2d'); img = cx2.createImageData(BW, BH); U = new Uint32Array(img.data.buffer); }
    X0 = BW; X1 = -1; Y0 = BH; Y1 = -1;
  }
  function flush(g, draw) {                  // puts the painted part on g, and wipes it
    var y, w = X1 - X0 + 1, h = Y1 - Y0 + 1;
    if (w <= 0 || h <= 0) return false;
    cx2.putImageData(img, 0, 0, X0, Y0, w, h);
    if (draw) draw(g, X0, Y0, w, h); else g.drawImage(cv, X0, Y0, w, h, X0 / 2, Y0 / 2, w / 2, h / 2);
    for (y = Y0; y <= Y1; y++) U.fill(0, y * BW + X0, y * BW + X1 + 1);
    return true;
  }
  function hs(a, b, y, c) {                  // a row, b not included
    var o;
    if (y < 0 || y >= BH) return; if (a < 0) a = 0; if (b > BW) b = BW; if (b <= a) return;
    if (a < X0) X0 = a; if (b > X1 + 1) X1 = b - 1; if (y < Y0) Y0 = y; if (y > Y1) Y1 = y;
    for (o = y * BW, b += o, a += o; a < b; a++) U[a] = c;
  }
  function px(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= BW || y >= BH) return; if (x < X0) X0 = x; if (x > X1) X1 = x; if (y < Y0) Y0 = y; if (y > Y1) Y1 = y; U[y * BW + x] = c; }
  function disc(x, y, rx, ry, c) {
    var j, w; if (rx < 0.5) return; if (ry < 0.5) ry = 0.5; x = M.round(x); y = M.round(y);
    for (j = -M.floor(ry); j <= ry; j++) { w = M.round(rx * M.sqrt(1 - j * j / (ry * ry + 0.2))); hs(x - w, x + w + 1, y + j, c); }
  }
  function seg(x0, y0, x1, y1, w0, w1, c) {  // a stroke that is w0 thick here and w1 there; under 1 it is one pixel
    var dx = x1 - x0, dy = y1 - y0, ax = M.abs(dx), ay = M.abs(dy), n = M.max(ax, ay, 1) | 0, i, u, w, x, y, k;
    if ((x0 < -60 && x1 < -60) || (x0 > BW + 60 && x1 > BW + 60)) return; if (n > 1400) n = 1400;
    for (i = 0; i <= n; i++) {
      u = i / n; w = M.max(1, M.round(w0 + (w1 - w0) * u)); x = M.round(x0 + dx * u); y = M.round(y0 + dy * u);
      if (ax >= ay) { if (w === 1) px(x, y, c); else for (y -= w >> 1, k = 0; k < w; k++) px(x, y + k, c); } else hs(x - (w >> 1), x - (w >> 1) + w, y, c);
    }
  }
  function tri(ax, ay, bx, by, cx, cy, c) {
    var t, y, y1, a, b;
    if (by < ay) { t = ax; ax = bx; bx = t; t = ay; ay = by; by = t; } if (cy < ay) { t = ax; ax = cx; cx = t; t = ay; ay = cy; cy = t; } if (cy < by) { t = bx; bx = cx; cx = t; t = by; by = cy; cy = t; }
    for (y = M.max(0, M.ceil(ay)), y1 = M.min(BH - 1, M.floor(cy)); y <= y1; y++) {
      a = ax + (cx - ax) * (cy === ay ? 0 : (y - ay) / (cy - ay)); b = y < by || cy === by ? (by === ay ? bx : ax + (bx - ax) * (y - ay) / (by - ay)) : bx + (cx - bx) * (y - by) / (cy - by);
      if (a > b) { t = a; a = b; b = t; } hs(M.round(a), M.max(M.round(a) + 1, M.round(b)), y, c);
    }
  }
  function spike(x, y, a, r0, r1, w, c) {    // a thorn of light: widest a fifth of the way out
    var ca = M.cos(a), sa = M.sin(a), m = r0 + (r1 - r0) * 0.2, mx = x + ca * m, my = y + sa * m;
    tri(x + ca * r0, y + sa * r0, mx - sa * w, my + ca * w, mx + sa * w, my - ca * w, c); tri(x + ca * r1, y + sa * r1, mx - sa * w, my + ca * w, mx + sa * w, my - ca * w, c);
  }
  // a ring as a brush leaves it: thick here, thin there, and gone in the thin places first as `gone` goes from 0 to 1
  function loop(x, y, r, sy, th, c, c2, gone, seed) {
    var n = M.min(1100, M.max(12, r * 6.6 | 0)), i, a, s, co, si, w, m, f1 = seed * 1.7, f2 = seed * 0.9;
    if (r < 1) return;
    for (i = 0; i < n; i++) {
      a = i / n * 2 * PI; m = 1;
      if (gone > 0) { m = 0.62 + 0.3 * M.sin(a * 2 + f1) + 0.2 * M.sin(a * 3 - f2) + 0.12 * M.sin(a * 11 + f2) - gone * 1.12; if (m <= 0) continue; m = M.min(1.25, m * 1.9); }
      co = M.cos(a); si = M.sin(a); s = th * m;
      if (s < 1.6) px(x + co * r, y + si * r * sy, si < 0 ? c2 : c); else for (w = 0; w < s; w += 0.8) px(x + co * (r - w), y + si * (r - w) * sy, w < s * 0.4 ? c : c2);
    }
  }
  // ------------------------------------------------------------------ chance, always the same for the same seed
  var HN = new Float32Array(256); (function () { var k, s = 1234567; for (k = 0; k < 256; k++) { s = M.imul(s ^ (s >>> 15), 2246822519) + 1013904223 | 0; HN[k] = ((s ^ (s >>> 13)) >>> 0) / 4294967296; } })();
  function rn(i, s) { var n = (M.imul(i | 0, 374761393) + M.imul(s | 0, 668265263)) | 0; n = M.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }

  // where a thrown thing is after t seconds; f = the row of ground it falls on (units, 0 = the floor line)
  var ax_ = 0, ay_ = 0, avx = 0, avy = 0, down = 0;      // down = seconds it has lain still, 0 while it flies
  function ball(x, y, vx, vy, g, t, f, rest) {
    var k, tf;
    down = 0; if (y > f) y = f;
    for (k = 0; k < 4; k++) {
      tf = (-vy + M.sqrt(M.max(0, vy * vy + 2 * g * (f - y)))) / g;
      if (t < tf) { ax_ = x + vx * t; ay_ = y + vy * t + g * t * t / 2; avx = vx; avy = vy + g * t; return; }
      t -= tf; x += vx * tf; y = f; vy = -(vy + g * tf) * rest; vx *= 0.55;
      if (vy > -22) break;
    }
    ax_ = x; ay_ = f; avx = avy = 0; down = t + 0.0001;
  }

  // ------------------------------------------------------------------ what has happened
  // Two clocks. lie: the fight's own, which stands still in a hit stop (loose things hang in the air, creeping).
  // run: goes on through it, so that no shape stays on a body for the length of a stop.
  var clk = 0, ice = 0, lastF = 0, lastR = 0, who = null, seedN = 1;
  var EN = 36, ei = 0, ev = [], BN = 16, bi = 0, bv = [], k0;
  function blank() { return { k: '', on: false, x: 0, y: 0, d: 1, pw: 1, n: 0, dir: 0, spread: 1, spd: 1, seed: 0, t0: 0, i0: 0, c: TONE.S, act: 1, him: false, lie: 0, run: 0, wait: 0 }; }
  for (k0 = 0; k0 < EN; k0++) ev.push(blank()); for (k0 = 0; k0 < BN; k0++) bv.push(blank());
  // A blow is told in order: the shape of the contact, then what the body does, then what flies off it, then what is left. wait = when its turn comes
  var WAIT = { blood: 0.05, shard: 0.06, ash: 0.05, ember: 0.05, dust: 0.1 }, beatAt = -9, beatW = 0, since = 9;
  function beat(w) { var n = clk + ice * 0.8; if (n - beatAt > 0.12 || w >= beatW) { beatAt = n; beatW = w; since = 0; } }
  function add(st, k, x, y, d, pw) {
    var e = k === 'blood' ? bv[bi = (bi + 1) % BN] : ev[ei = (ei + 1) % EN];
    e.k = k; e.on = true; e.x = x; e.y = y; e.d = d || 1; e.pw = pw || 0; e.n = 0; e.dir = 0; e.spread = 1; e.spd = 1; e.seed = ++seedN * 97 & 0xffff; e.t0 = st.clock; e.i0 = ice; e.act = st.act; e.c = TONE.S; e.him = false; e.lie = e.run = 0; e.wait = WAIT[k] || 0;
    return e;
  }
  function tick(st, frozenN) {               // once a frame, from front()
    var k, e, n = R.Engine ? R.Engine.real : 0;
    if (who !== st || st.clock < clk) { who = st; ice = 0; clear(false, true); }
    n -= lastR; lastR += n; n = M.min(0.05, M.max(0, n));
    if (frozenN > lastF) ice += n; else if (st.clock > clk && st.clock - clk < n * 0.7) ice += (n - (st.clock - clk)) * 0.85;      // slow motion is for the bodies: light keeps most of its speed
    lastF = frozenN; clk = st.clock; since = clk + ice * 0.8 - beatAt; if (since < 0) since = 9;
    for (k = 0; k < EN + BN; k++) { e = k < EN ? ev[k] : bv[k - EN]; if (e.on) { e.lie = clk - e.t0 + (ice - e.i0) * 0.1; e.run = clk - e.t0 + (ice - e.i0) * 0.8; } }
  }
  function clear(keep, all) { var k; if (!all && R.Art.hit7) R.Art.hit7.clear(); for (k = 0; k < EN; k++) ev[k].on = false; if (!keep || all) for (k = 0; k < BN; k++) bv[k].on = false; }
  // the age of something in the stage's own pools, which stand still while time does
  function age(q, f) { if (q._t === undefined || q.t < q._t || q._l !== q.life) q._z = ice; q._t = q.t; q._l = q.life; return q.t + (ice - q._z) * (f || 0.8); }

  // ------------------------------------------------------------------ the cut
  var TR = 104, TS = TR * 2 + 1, RT = null, AT = null, SHP = new Float32Array(65);
  function tables() {
    var x, y, i; RT = new Float32Array(TS * TS); AT = new Float32Array(TS * TS);
    for (y = -TR; y <= TR; y++) for (x = -TR; x <= TR; x++) { i = (y + TR) * TS + x + TR; RT[i] = M.sqrt(x * x + y * y); AT[i] = M.atan2(y, x); }
    for (i = 0; i <= 64; i++) { x = i / 64; SHP[i] = x < 0.7 ? M.pow(x / 0.7, 1.7) : M.pow(1 - (x - 0.7) / 0.3, 0.72); }
  }
  function cut(q, ox, fy) {
    var t = age(q), big = q.life > 0.16, L = big ? 0.22 : 0.13, c = OF[q.c1] || TONE.S, r = M.min(46, q.r) * 2 + (big ? 2 : 0), cx = M.round((q.x - ox) * 2), cy = M.round((fy + q.y) * 2), sy = q.sy || 1;
    var hd = 0.34 + 0.66 * eO(t / 0.055), tt = cl((t - 0.03) / (L - 0.03)), w0 = q.th * (big ? 1 : 0.6), w = w0 * (t < 0.025 ? 1 : M.max(0.12, 1 - M.pow(tt, 0.7) * 0.9)), ca = M.cos(q.ang), sa = M.sin(q.ang);
    var j, x, y, m, o, i, rho, a, s, sh, b, lim, ro = r + 6, ri = r - w0 * 1.25 - 3, side, xa, xb, H2 = M.ceil(ro * sy);
    var body = al(c[3], t < 0.03 ? 230 : 175), mid = al(c[2], 235), deep = al(c[4], t < 0.03 ? 185 : 125), hot = c[1], edge = t < 0.03 ? 0.17 : 0.13;
    if (t >= L) return;
    if (!RT) tables(); if (ro > TR) ro = TR;
    for (y = -H2; y <= H2; y++) {
      j = M.round(y / sy); if (j < -TR || j > TR || cy + y < 0 || cy + y >= BH) continue;
      m = ro * ro - j * j; if (m <= 0) continue; xb = M.sqrt(m) | 0; m = ri * ri - j * j; xa = m > 0 && ri > 0 ? M.sqrt(m) | 0 : 0; o = (j + TR) * TS + TR;
      for (side = -1; side <= 1; side += 2) for (i = xa; i <= xb; i++) {
        x = i * side; if (x * ca + j * sa < -0.42 * r) continue;
        if (cx + x < 0 || cx + x >= BW) continue;
        a = AT[o + x] - q.ang; if (a > PI) a -= 2 * PI; else if (a < -PI) a += 2 * PI; if (q.sw < 0) a = -a;
        s = (a / (PI * 1.12) + 0.5) / hd; if (s <= 0 || s >= 1) continue;
        rho = RT[o + x];
        sh = w * SHP[s * 64 | 0]; b = (r - rho) / (sh + 0.001);
        lim = tt * 1.05;                    // the tail lets go of every bristle at its own moment
        if (b < 0 || b > 1 || s < lim) continue;
        m = edge + (s > 0.6 ? (s - 0.6) * (t < 0.04 ? 0.9 : 0.4) : 0);
        px(cx + x, cy + y, b < m ? WHITEOF(c, tt) : b < m + 0.1 ? hot : b < m + 0.27 ? mid : b < 0.74 ? body : deep);
      }
    }
  }
  function WHITEOF(c, tt) { return tt < 0.62 ? c[0] : c[2]; }

  // A straight cut or a thrust: a needle of light that arrives point first, a feather of colour on it, air torn beside it.
  function needle(q, ox, fy) {
    var t = age(q), u = t / q.life, c = OF[q.c1] || TONE.S, x0 = (q.x0 - ox) * 2, y0 = (fy + q.y0) * 2, x1 = (q.x1 - ox) * 2, y1 = (fy + q.y1) * 2, dx, dy, L, k, a, b, w, n, m, long = q.life > 0.3, s;
    if (q.c1 === 22 && q.th === 3 && q.life < 0.08) return;                               // tink()'s old cross: clash() has a star for it
    if (u >= 1) return;
    dx = x1 - x0; dy = y1 - y0; L = M.sqrt(dx * dx + dy * dy); if (L < 1) return; dx /= L; dy /= L;
    if (q.th <= 1) { seg(x0 + dx * L * u * 0.8, y0 + dy * L * u * 0.8, x1, y1, 1, 1, al(c[2], 170 * (1 - u) | 0)); return; }
    a = long ? cl((u - 0.55) / 0.45) * 0.5 : cl((u - 0.25) / 0.75); b = long ? 1 : cl(0.55 + u * 3.5); s = q.th * (long ? 1.5 : 1.7) * (1 - M.pow(u, 0.6) * 0.85);
    m = long ? 0.5 : 0.78;                                                              // where it is thickest
    for (k = 0; k < 3; k++) {
      w = k === 0 ? s * 1.5 + 1.5 : k === 1 ? s : s * 0.5; n = k === 0 ? 0.07 : 0; if (k === 2 && u > 0.6) break;
      half(x0, y0, dx, dy, L, a + n, M.max(a + n, m), b, w, k === 0 ? al(c[3], 200) : k === 1 ? (u > 0.5 ? c[2] : c[1]) : WHITE);
    }
    for (k = 0; k < (long ? 8 : 6); k++) {
      n = rn(k, L | 0); w = (k & 1 ? 1 : -1) * (3 + n * 8 + u * 5); m = a + (b - a) * rn(k, 7 + (L | 0)); s = M.min(b, m + 0.1 + 0.22 * n) - u * 0.1; if (s <= m) continue;
      seg(x0 + dx * L * m - dy * w, y0 + dy * L * m + dx * w, x0 + dx * L * s - dy * w, y0 + dy * L * s + dx * w, 1, 1, al(c[2], 190 * (1 - u) | 0));
    }
    if (!long && u < 0.5) { w = 5 + 20 * u; seg(x1 - dy * w, y1 + dx * w, x1 - dy * (w + 7 * (1 - u)), y1 + dx * (w + 7 * (1 - u)), 2, 1, c[1]); seg(x1 + dy * w, y1 - dx * w, x1 + dy * (w + 7 * (1 - u)), y1 - dx * (w + 7 * (1 - u)), 2, 1, c[1]); }
  }
  function half(x, y, dx, dy, L, a, m, b, w, c) { var k = a + (m - a) * 0.6; seg(x + dx * L * a, y + dy * L * a, x + dx * L * k, y + dy * L * k, 0, w * 0.32, c); seg(x + dx * L * k, y + dy * L * k, x + dx * L * m, y + dy * L * m, w * 0.32, w, c); seg(x + dx * L * m, y + dy * L * m, x + dx * L * b, y + dy * L * b, w, 0, c); }

  function ringOf(q, ox, fy, st, k) {
    var t = age(q, 0.5), u = t / q.life, c, r, x, y, g, A = act(st.act), w;
    if (u >= 1) return;
    g = eO(u); r = (3 + q.r * g) * 2; x = (q.x - ox) * 2; y = (fy + q.y) * 2;
    if (q.sy < 0.5) {                        // on the ground
      if (A.water) { c = OF[q.col]; loop(x, y, r, q.sy, 1, al(c[1], 210 * (1 - u) | 0), al(c[3], 150 * (1 - u) | 0), u * 0.75, k * 31); if (r > 12) loop(x, y + 1, r * 0.72, q.sy, 1, al(A.dust[1], 150 * (1 - u) | 0), al(A.dust[3], 90 * (1 - u) | 0), u, k * 17); return; }
      c = q.col === 11 || q.col === 28 ? A.dust : OF[q.col]; w = q.th * 1.6 * (1 - u); loop(x, y, r, q.sy, M.max(1, w), al(c[1], 220 * (1 - u * 0.6) | 0), al(c[3], 170 * (1 - u * 0.6) | 0), u, k * 31); return;
    }
    if (q.col === 22 && q.life < 0.17) return;                                            // tink()'s ring: clash() makes the shape
    c = OF[q.col]; loop(x, y, r, q.sy, M.max(1, q.th * 1.2 * (1 - u) * (1 - u)), al(c[u < 0.4 ? 0 : 1], 235 * (1 - u * 0.7) | 0), al(c[2], 190 * (1 - u * 0.7) | 0), 0.24 + u * 0.8, k * 31 + (q.x | 0));
  }

  function sparkle(p, ox, fy) {
    var k, x, y, v, c, l, n = p.n, L;
    for (k = 0; k < n; k += 3) if ((l = p.life[k]) > 0) {
      c = OF[p.col[k]] || TONE.N; x = (p.x[k] - ox) * 2; y = (fy + p.y[k]) * 2; if (x < -20 || x > BW + 20) continue;
      v = M.sqrt(p.vx[k] * p.vx[k] + p.vy[k] * p.vy[k]) + 0.01; L = M.min(15, v * 0.055) * cl(l * 6 + 0.2);
      if (v < 26) { px(x, y, c[l > 0.1 ? 2 : 3]); continue; }
      seg(x - p.vx[k] / v * L, y - p.vy[k] / v * L, x, y, 1, 1, c[l > 0.16 ? 2 : l > 0.08 ? 3 : 4]); seg(x - p.vx[k] / v * L * 0.4, y - p.vy[k] / v * L * 0.4, x, y, 1, l > 0.2 ? 2 : 1, c[l > 0.12 ? 0 : 1]);
    }
  }
  function dust(p, ox, fy, st) {
    var A = act(st.act), c = A.dust, k, i, u, x, y, r, b, n, s, dx, a;
    for (k = 0; k < p.n; k++) if (p.t[k] < 0.39) {
      u = p.t[k] / 0.39; b = p.big[k]; x = (p.x[k] - ox) * 2; y = (fy + p.y[k]) * 2; if (x < -40 || x > BW + 40) continue;
      if (A.water || A.wet) {                // a crown of water, thrown up and falling back
        n = b ? 9 : 5; for (i = 0; i < n; i++) { s = rn(i, k + 5); dx = ((i + rn(i, k + 30)) / n - 0.5) * 2; r = (b ? 36 : 18) * (0.5 + 0.5 * s) * (1 - dx * dx * 0.5); dx *= (b ? 34 : 18) * u * (0.8 + 0.4 * s); r = r * u * 2.4 - r * 2.7 * u * u; if (r > 1) { a = u < 0.35 ? 0.45 : 0.8; seg(x + dx * a, y - r * a, x + dx, y - r, 1, 1, al(c[3], 150)); hs(x + dx | 0, (x + dx | 0) + (s > 0.5 ? 2 : 1), y - r | 0, c[1]); if (s > 0.7) hs(x + dx | 0, (x + dx | 0) + 2, y - r + 1 | 0, c[2]); } }
        if (!A.water) loop(x, y + 2, (b ? 26 : 14) * eO(u), 0.24, 1, al(c[1], 200 * (1 - u) | 0), al(c[3], 140 * (1 - u) | 0), u, k * 9);
        continue;
      }
      n = b ? 6 : 4; s = (A.up ? 22 : 9) * u;
      for (i = 0; i < n * 2; i++) {          // shade first, then the lit heads of the same cloud
        dx = ((i % n + 0.5) / n - 0.5) * (b ? 30 : 17) * (0.6 + 0.6 * eO(u)); r = (b ? 6.5 : 4.2) * (0.65 + 0.7 * rn(i % n, k)) * M.sin(PI * M.pow(cl(u * 0.93 + 0.07), 0.55)) * (1 - 0.3 * M.abs(dx) / 15); if (r < 0.8) continue;
        if (i < n) disc(x + dx, y - r * 0.55 - s * (0.4 + rn(i, k + 9)), r, r * 0.8, al(c[4], A.a)); else disc(x + dx - 0.5, y - r * 0.85 - s * (0.4 + rn(i % n, k + 9)), r * 0.68, r * 0.5, al(c[u < 0.35 ? 2 : 3], A.a));
      }
      if (A.fire) for (i = 0; i < 4; i++) { s = rn(i, k + 40); px(x + (s - 0.5) * 34 * (0.4 + u), y - (10 + 40 * rn(i, k + 41)) * u, u < 0.6 ? TONE.E[1] : TONE.E[2]); }
    }
  }

  // ------------------------------------------------------------------ the shapes of a moment
  function star(e, x, y) {                   // two blades meet: one long glint and a short one across it. Then sparks, and nothing else
    var t = e.run, big = e.pw, z = 0.55 + 0.42 * M.min(1.5, big), k, a, n, r0, r1, u, s = e.seed, par = e.n, L;
    if (t < 0.06) {
      u = t / 0.06; L = (t < 0.018 ? 1 : 1 - u * 0.8) * z; a = par ? -PI / 2 + e.d * 0.5 : (e.d > 0 ? -0.62 : PI + 0.62) + (rn(1, s) - 0.5) * 0.7;
      for (k = 0; k < 2; k++) { spike(x, y, a + k * PI, 0, (k ? 40 : 78) * L, 4 * (1 - u * 0.7), al(e.c[2], 235)); spike(x, y, a + k * PI, 0, (k ? 30 : 62) * L, 2.4 * (1 - u * 0.7), WHITE); }
      if (big >= 0.6) for (k = 0; k < 2; k++) spike(x, y, a + PI / 2 + k * PI, 0, 20 * L, 2.4 * (1 - u), WHITE);
    } else if (t < 0.3) {
      n = big < 0.6 ? 4 : 6 + (big * 4 | 0); u = (t - 0.06) / 0.24;
      for (k = 0; k < n; k++) {
        a = par ? -PI / 2 + e.d * (0.7 + (rn(k, s + 1) - 0.5) * 1.7) : (k + rn(k, s + 1) * 0.9) / n * 2 * PI; r1 = (22 + 44 * rn(k, s + 2)) * z * eO(u * 1.25 + 0.2); r0 = r1 - (6 + 22 * rn(k, s + 3)) * (1 - u) * (1 - u) * z;
        if (u > 0.4 + 0.6 * rn(k, s + 4)) continue;
        seg(x + M.cos(a) * r0, y + M.sin(a) * r0 * 0.92 + 22 * u * u, x + M.cos(a) * r1, y + M.sin(a) * r1 * 0.92 + 26 * u * u, 1, u < 0.3 && k % 3 === 0 ? 2 : 1, TONE.N[u < 0.25 ? 0 : u < 0.5 ? 1 : u < 0.75 ? 3 : 4]);
      }
    }
  }
  function metal(e, ox, fy, n, sp, up) {     // drops of hot steel: they fall, they bounce, they go dark
    var k, s = e.seed + 50, t = e.lie, a, v, life, x, y, L, c, h;
    for (k = 0; k < n; k++) {
      life = 0.42 + 0.6 * rn(k, s); if (t > life) continue;
      a = up + (rn(k, s + 1) - 0.5) * 2.7; v = sp * (0.35 + 0.8 * rn(k, s + 2)); ball(e.x, e.y, M.cos(a) * v, M.sin(a) * v - 20, 430, t, 1 + rn(k, s + 3) * 9, 0.42);
      h = t / life; c = TONE.N; x = (ax_ - ox) * 2; y = (fy + ay_) * 2; L = 0.03 * (1 - h * 0.5);
      if (down) { if (down < 0.25) px(x, y, c[h > 0.7 ? 4 : 3]); continue; }
      seg(x - avx * L, y - avy * L, x, y, 1, 1, c[h < 0.45 ? 2 : h < 0.7 ? 3 : 4]); if (h < 0.75) hs(x - 1 | 0, (x | 0) + 1, y | 0, c[h < 0.4 ? 0 : 1]);
    }
  }
  function chips(e, ox, fy, n, c1, c2, sp, up, spread, life0) {     // porcelain, lead, glass: slivers that turn over as they fall
    var k, s = e.seed + 90, t = e.lie, a, v, x, y, r, w, q, u;
    for (k = 0; k < n; k++) {
      u = life0 * (0.7 + 0.6 * rn(k, s + 6)); if (t > u) continue;
      a = up + (rn(k, s) - 0.5) * spread; v = sp * (0.4 + 0.8 * rn(k, s + 1)); ball(e.x + (rn(k, s + 7) - 0.5) * 6, e.y + (rn(k, s + 8) - 0.5) * 12, M.cos(a) * v, M.sin(a) * v - 25, 400, t, 1 + 9 * rn(k, s + 2), 0.34);
      x = (ax_ - ox) * 2; y = (fy + ay_) * 2; r = (1.6 + 3.4 * rn(k, s + 3)) * (t > u - 0.12 ? (u - t) / 0.12 : 1); if (r < 0.7) continue;
      a = down ? 0.4 * rn(k, s + 4) : (rn(k, s + 4) + t * (3 + 5 * rn(k, s + 5)) * (k & 1 ? 1 : -1)) * 2 * PI; w = down ? 0.35 : 0.35 + 0.65 * M.abs(M.sin(a * 0.7 + k)); q = M.sin(a * 0.7 + k) > -0.2;
      tri(x + M.cos(a) * r, y + M.sin(a) * r, x + M.cos(a + 2.3) * r * w, y + M.sin(a + 2.3) * r * w, x + M.cos(a - 2.0) * r * 0.8, y + M.sin(a - 2.0) * r * 0.8, q ? c1 : c2); if (q && r > 2.4) px(x, y, c2);
    }
  }
  function threads(e, ox, fy, n, c1, c2) {   // cloth: it takes its time
    var k, i, s = e.seed + 140, t = e.lie, life, a, v, x, y, f, lx, ly, L, w;
    for (k = 0; k < n; k++) {
      life = 0.4 + 0.5 * rn(k, s); if (t > life) continue; a = (e.d > 0 ? 0 : PI) + (rn(k, s + 1) - 0.5) * 1.7; v = 110 + 150 * rn(k, s + 2); f = (1 - M.exp(-4.2 * t)) / 4.2;
      x = e.x + M.cos(a) * v * f; y = e.y + (rn(k, s + 5) - 0.5) * 16 + (M.sin(a) * v - 30) * f + 24 * (t - f); if (y > 0) continue; L = (4 + 5 * rn(k, s + 3)) * (t > life - 0.2 ? (life - t) / 0.2 : 1);
      lx = (x - ox) * 2; ly = (fy + y) * 2; w = k * 2 + t * 9;
      for (i = 1; i < 6; i++) { a = 0.9 * M.sin(w - i * 1.1) + (rn(k, s + 4) - 0.5) * 2 + (k & 1) * 0.4; x = lx - e.d * M.cos(a) * L / 3; y = ly + M.sin(a) * L / 3; seg(lx, ly, x, y, i < 3 ? 2 : 1, 1, i & 1 ? c1 : c2); lx = x; ly = y; }
    }
  }
  function goldFlecks(e, ox, fy, n) {
    var k, s = e.seed + 170, t = e.lie, a, v, x, y, l, c = TONE.N;
    for (k = 0; k < n; k++) {
      l = 0.5 + 0.7 * rn(k, s); if (t > l) continue; a = (e.d > 0 ? -0.5 : PI + 0.5) + (rn(k, s + 1) - 0.5) * 2; v = 80 + 190 * rn(k, s + 2); ball(e.x, e.y - 4, M.cos(a) * v, M.sin(a) * v, 360, t, 1 + 9 * rn(k, s + 3), 0.2);
      x = (ax_ - ox) * 2 | 0; y = (fy + ay_) * 2 | 0; if (down) { hs(x - 1, x + 2, y, c[t > l * 0.7 ? 4 : 3]); continue; }
      seg(x - avx * 0.013, y - avy * 0.013, x, y, 1, 2, c[2]); hs(x, x + 2, y, c[t < l * 0.6 ? 0 : 1]);
    }
  }
  function struck(e, ox, fy) {               // one thorn along the blow and nothing beside it, then the wound closing
    var t = e.run, x = (e.x - ox) * 2, y = (fy + e.y) * 2, a = e.d > 0 ? -0.2 : PI + 0.2, z = 0.6 + 0.45 * e.pw, u, c = e.c, r;
    if (t < 0.04) { spike(x, y, a, -8, 100 * z, 7 * z, c[2]); spike(x, y, a + PI, 0, 36 * z, 4 * z, c[2]); spike(x, y, a, -6, 84 * z, 4.2 * z, WHITE); spike(x, y, a + PI, 0, 27 * z, 2.2 * z, WHITE); }
    else if (t < 0.13) { u = 1 - (t - 0.04) / 0.09; r = 40 * z * (1.3 - 0.5 * u); spike(x, y, a, r * (1 - u), r + 40 * z * u, 3.2 * z * u, c[2]); }
  }
  function plate(e, ox, fy) {                // a guard that breaks: the air in front of it was a pane, and it goes
    var t = e.run, u = t / 0.4, x = (e.x - e.d * 9 - ox) * 2, y = (fy + e.y - 3) * 2, k, a, r, o, s = e.seed, c = TONE.G, n = 20, sx, sy, q, w, p;
    if (u >= 1) return;
    if (u < 0.2) for (k = 0; k < 9; k++) { a = (k + rn(k, s) * 0.7) / 9 * 2 * PI; r = (24 + 26 * rn(k, s + 1)) * (0.7 + u); q = a + (rn(k, s + 2) - 0.5) * 0.7; sx = x + M.cos(a) * r * 0.45; sy = y + M.sin(a) * r * 0.55; o = 1 - u * 4.6; seg(x + M.cos(a) * r * u, y + M.sin(a) * r * u, sx, sy, 3 * o, 2 * o, c[0]); seg(sx, sy, sx + M.cos(q) * r * 0.6, sy + M.sin(q) * r * 0.72, 2 * o, 1, c[2]); if (k & 1) seg(sx, sy, sx + M.cos(a + 1.2) * r * 0.25, sy + M.sin(a + 1.2) * r * 0.25, 1, 1, c[2]); }
    for (k = 0; k < n; k++) {                // slivers of it, each with a lit and a dark facet, turning as they go
      if (u > 0.5 + 0.5 * rn(k, s + 4)) continue;
      a = (k + rn(k, s + 5)) / n * 2 * PI; o = 9 + eO(u) * (24 + 62 * rn(k, s + 3)); sx = x + M.cos(a) * o * 0.75 + e.d * o * 0.75; sy = y + M.sin(a) * o + 44 * u * u; r = (3 + 11 * M.pow(rn(k, s + 6), 2)) * (1 - 0.45 * u); q = a + (rn(k, s + 7) - 0.5) * 1.4 + t * (rn(k, s + 8) - 0.5) * 22; w = 0.22 + 0.3 * rn(k, s + 9); p = k % 3;
      tri(sx + M.cos(q) * r, sy + M.sin(q) * r, sx - M.sin(q) * r * w, sy + M.cos(q) * r * w, sx - M.cos(q) * r * 0.7, sy - M.sin(q) * r * 0.7, al(c[p === 0 ? 1 : p === 1 ? 2 : 3], 235));
      tri(sx + M.cos(q) * r, sy + M.sin(q) * r, sx + M.sin(q) * r * w, sy - M.cos(q) * r * w, sx - M.cos(q) * r * 0.7, sy - M.sin(q) * r * 0.7, al(c[p === 0 ? 3 : 4], 225));
      if (r > 7) seg(sx + M.cos(q) * r, sy + M.sin(q) * r, sx - M.cos(q) * r * 0.7, sy - M.sin(q) * r * 0.7, 1, 1, c[0]);
    }
  }
  function pillar(e, ox, fy) {               // posture gone: light stands up out of the ground where he does, and what held him runs out of it
    var t = e.run, u = t / 0.55, x = (e.x - ox) * 2, y = (fy + e.y) * 2, c = e.him ? TONE.N : TONE.S, k, a, w, f = fy * 2 + 4, r, s = e.seed, lx, ly, i;
    if (u >= 1) return;
    w = 17 * M.pow(1 - u, 1.7); r = f + 60; i = r * cl(u * 2.4);
    half(x, f, 0, -1, r, 0, 0.12, 1, w + 4 * (1 - u), al(c[2], 150)); half(x, f, 0, -1, r - i * 0.3, 0, 0.1, 1, w * 0.7, c[1]); if (u < 0.7) half(x, f, 0, -1, r - i * 0.5, 0, 0.1, 1, w * 0.4, WHITE);
    for (k = 0; k < 7; k++) {                // the ground gives way around it
      a = (k + 0.5) / 7 * PI; if (u > 0.5 + 0.5 * rn(k, s)) continue; lx = x; ly = f; r = (18 + 34 * rn(k, s + 1)) * eO(u * 5) / 3;
      for (i = 0; i < 3; i++) { a += (rn(k * 3 + i, s + 2) - 0.5) * 0.9; seg(lx, ly, lx + M.cos(a) * r * 1.4, ly + M.sin(a) * r * 0.32, 2.2 - i, 1.4 - i, u < 0.25 ? WHITE : c[u < 0.6 ? 2 : 3]); lx += M.cos(a) * r * 1.4; ly += M.sin(a) * r * 0.32; }
    }
    r = 24 + 104 * eO(u * 1.2); for (k = 0; k < 20; k++) { if (u > 0.3 + 0.7 * rn(k, s + 5)) continue; a = (k + rn(k, s + 3)) / 20 * 2 * PI; spike(x, y, a, r, r + (14 + 30 * rn(k, s + 4)) * (1 - u), 2.8 * (1 - u), c[k % 3 ? 2 : 1]); }
    if (t < 0.035) for (k = 0; k < 2; k++) { spike(x, y, k * PI, 0, 150, 6, c[2]); spike(x, y, k * PI, 0, 124, 3, WHITE); }
  }
  function nimbus(e, ox, fy) {               // the wheel has learnt this blow: six long rays out of his halo, and the ring of it going outwards
    var t = e.run, u = t / 0.4, x = (e.x - ox) * 2, y = (fy + e.y) * 2, k, a, r, L, c = e.c;
    if (u >= 1) return;
    for (k = 0; k < 24; k++) {
      a = -PI / 2 + k * PI / 12; r = 32 + 16 * u * u; L = (k % 4 ? (k & 1 ? 9 : 16) : k ? 50 : 84) * (0.45 + 0.75 * eO(u * 2.2)) * (1 - 0.5 * u * u);
      if (k % 4) { if (u < 0.6) spike(x, y, a, r, r + L, 1.4 * (1 - u), TONE.N[u < 0.3 ? 2 : 3]); continue; }
      spike(x, y, a, r, r + L, 4.6 * (1 - u), c[3]); spike(x, y, a, r, r + L * 0.86, 3.2 * (1 - u), c[2]); if (u < 0.6) spike(x, y, a, r, r + L * 0.7, 1.7 * (1 - u), WHITE);
    }
    r = 34 + 70 * eO(u); loop(x, y, r, 1, 2.4 * (1 - u), al(TONE.N[1], 230 * (1 - u) | 0), al(TONE.N[3], 180 * (1 - u) | 0), 0.2 + u * 0.8, e.seed);
  }
  // blood: ribbons that tear into drops. Each ribbon is one throw of a wrist: the same place, a fan of speeds.
  function gore(e, ox, fy, ground) {
    var t = e.lie, s = e.seed, rib = 1 + M.min(2, e.n / 6 | 0), k, i, a, v, lx = 0, ly = 0, x, y, w, n = 3 + M.min(8, e.n * 0.5 | 0), A = act(e.act), on, m = 9, f, g = 560, sp = e.spd * 1.9;
    if (t > (A.water ? 1.6 : 9)) { e.on = false; return; }
    if (e.run < e.wait) return;
    if (!ground && t < 0.6) for (k = 0; k < rib; k++) {
      on = false; f = 2 + rn(k, s + 7) * 6;
      for (i = 0; i <= m; i++) {
        a = e.dir + (rn(k, s) - 0.5) * e.spread * 0.9 + (i / m - 0.5) * (rn(k, s + 1) - 0.3) * 0.9; v = sp * (20 + 105 * (0.4 + 0.6 * rn(k, s + 2)) * (0.35 + 0.65 * (i + 1) / m)); ball(e.x, e.y + (rn(k, s + 3) - 0.5) * 8, M.cos(a) * v, M.sin(a) * v, g, t, f, 0);
        x = (ax_ - ox) * 2; y = (fy + ay_) * 2 + M.sin(i * 0.8 + k * 2.6 + s) * M.min(4, t * 22); if (down) { on = false; continue; }
        w = (0.45 + 0.9 * rn(i, s + k * 5)) * (1 + 5.6 * M.pow(M.sin(PI * (i + 1) / (m + 2)), 2)) * (1 - t * 1.4) * (0.55 + 0.6 * rn(k, s + 4));
        if (on && t < 0.05 + 0.24 * rn(i, s + k * 11)) { seg(lx, ly, x, y, w + 1, w, BLOOD[2]); if (w > 2) seg(lx, ly - w * 0.25, x, y - w * 0.25, w * 0.35, w * 0.35, BLOOD[0]); } else if (t > 0.05 && w > 0.6) { v = M.min(1.6, 1 + M.abs(avx) * 0.004); disc(x, y, M.max(0.6, w * 0.62 * v), M.max(0.6, w * 0.62 / v), BLOOD[1]); if (w > 3) px(x - 1, y - 1, BLOOD[0]); }
        lx = x; ly = y; on = true;
      }
    }
    for (k = 0; k < n; k++) {
      a = e.dir + (rn(k, s + 20) - 0.5) * e.spread * 1.25; v = sp * (30 + 130 * rn(k, s + 21)); f = 0.5 + rn(k, s + 22) * 13; ball(e.x, e.y + (rn(k, s + 23) - 0.5) * 10, M.cos(a) * v, M.sin(a) * v, g, t, f, 0);
      x = (ax_ - ox) * 2; y = (fy + ay_) * 2; w = rn(k, s + 24); if (x < -20 || x > BW + 20) continue;
      if (!down) { if (!ground) { a = 0.012 + 0.008 * w; i = w > 0.7 ? 4 : w > 0.35 ? 3 : 2; seg(x - avx * a, y - avy * a, x, y, 1, i, BLOOD[1]); hs(x - 1 | 0, x + 1 | 0, y - 1 | 0, BLOOD[0]); } }
      else if (ground) {
        if (A.water) { if (down < 0.7) loop(x, y, 2 + 16 * down * (0.6 + w), 0.3, 1, al(BLOOD[0], 230 * (1 - down / 0.7) | 0), al(BLOOD[1], 170 * (1 - down / 0.7) | 0), down, k); }
        else {                               // on the floor: a round drop seen from the side, wide and nearly flat, larger the nearer it lies. The big ones ran a little further along the throw
          a = cl((9 - t) / 2) * (0.5 + 0.5 * eO(down * 5)); v = 0.6 + f * 0.075; i = (1.1 + 4.6 * w * w * w) * v * a; if (i < 0.8) continue; avy = M.cos(e.dir) < 0 ? -1 : 1;
          disc(x, y, i, i * 0.3, BLOOD[3]); if (i > 2.4) { disc(x + avy * i * 0.8, y + 0.5, i * 0.6, i * 0.17, BLOOD[3]); hs(x - i * 0.45 | 0, x + i * 0.1 | 0, y - i * 0.12 | 0, BLOOD[2]); }
        }
      } else if (down < 0.12) { i = down / 0.12; seg(x - 2 - 7 * i, y - 5 * i * (1.4 - i), x - 3 - 7 * i, y - 6 * i * (1.4 - i), 1, 1, BLOOD[1]); seg(x + 2 + 7 * i, y - 5 * i * (1.4 - i), x + 3 + 7 * i, y - 6 * i * (1.4 - i), 1, 1, BLOOD[1]); }
    }
  }
  function motes(e, ox, fy) {                // ash, embers, glitter: they have no weight
    var ember = e.k === 'ember', n = e.n, k, s = e.seed, t = e.lie, l, a, v, f, x, y, h, c = ember ? TONE.E : act(e.act).dust, sq = e.act === 3;
    for (k = 0; k < n * 2; k++) {
      l = 0.6 + 1.1 * rn(k, s); if (t > l) continue; a = e.dir + (rn(k, s + 1) - 0.5) * e.spread; v = e.spd * (18 + 60 * rn(k, s + 2)); f = (1 - M.exp(-2.6 * t)) / 2.6; h = t / l;
      x = (e.x + (rn(k, s + 3) - 0.5) * 14 + M.cos(a) * v * f + M.sin(t * 4 + k) * 3 * h - ox) * 2; y = (fy + e.y + (rn(k, s + 4) - 0.5) * 26 + M.sin(a) * v * f - (ember || sq ? 26 : 8) * t) * 2; if (y > fy * 2 + 4) y = fy * 2 + 4;
      a = ember ? c[h < 0.4 ? 1 : h < 0.7 ? 2 : 3] : c[h < 0.3 ? 1 : h < 0.65 ? 2 : 4]; if (rn(k, s + 5) > 0.55 && h < 0.7) { hs(x | 0, (x | 0) + (sq ? 3 : 2), y | 0, a); hs(x | 0, (x | 0) + (sq ? 3 : 2), (y | 0) + 1, a); if (sq) hs(x | 0, (x | 0) + 3, (y | 0) + 2, c[4]); } else px(x, y, a);
    }
  }
  function cloud(e, ox, fy) {                // burst('dust'): it hangs, then thins from the outside
    var c = act(e.act).dust, k, s = e.seed, t = e.lie, u = t / 0.75, a, v, f, x, y, r; if (u >= 1) return;
    f = (1 - M.exp(-4 * t)) / 4; for (k = 0; k < M.min(8, e.n); k++) { a = e.dir + (rn(k, s) - 0.5) * e.spread * 1.4; v = e.spd * (20 + 60 * rn(k, s + 1)); x = (e.x + M.cos(a) * v * f - ox) * 2; y = (fy + e.y + M.sin(a) * v * f) * 2; r = (2 + 4 * rn(k, s + 2)) * M.sin(PI * M.pow(u * 0.95 + 0.05, 0.5)); disc(x, y, r, r * 0.8, al(c[4], 120)); disc(x - 1, y - r * 0.3, r * 0.6, r * 0.45, al(c[3], 120)); }
  }

  // ------------------------------------------------------------------ things that lie about
  function prop(q, ox, fy) {
    var x = (q.x - ox) * 2, y = (fy + q.y) * 2, a, ca, sa, k, w, c, b, o;
    if (q.kind === 'sword') {
      o = q.stuck ? 2 : 11; ca = M.cos(q.a) * 2; sa = M.sin(q.a) * 2; c = TONE.G;
      seg(x - ca * (2 - o), y - sa * (2 - o), x - ca * (20 - o), y - sa * (20 - o), 1, 4, c[4]); seg(x - ca * (2 - o), y - sa * (2 - o), x - ca * (20 - o), y - sa * (20 - o), 1, 2, c[1]);
      seg(x - ca * (20 - o) - sa * 2.4, y - sa * (20 - o) + ca * 2.4, x - ca * (20 - o) + sa * 2.4, y - sa * (20 - o) - ca * 2.4, 2, 2, TONE.N[3]); seg(x - ca * (20.5 - o), y - sa * (20.5 - o), x - ca * (25 - o), y - sa * (25 - o), 2, 2, TONE.D[4]); disc(x - ca * (25.6 - o), y - sa * (25.6 - o), 1.6, 1.6, TONE.N[2]);
    } else if (q.kind === 'rope') {
      for (k = y | 0; k > -8; k--) { a = (k & 7); w = M.sin(k * 0.02 + q.t) * 1.5 | 0; hs((x | 0) - 3 + w, (x | 0) + 4 + w, k, INK); hs((x | 0) - 2 + w, (x | 0) + 3 + w, k, pack(D[3])); hs((x | 0) - 2 + w + (a >> 1), (x | 0) + w + (a >> 1), k, pack(D[5])); }
    } else if (q.kind === 'coin') {
      w = q.gd > 0 ? 1 : M.abs(M.cos(q.t * (q.va || 9))); c = TONE.N; disc(x, y, M.max(1.4, 15 * w) + 1, 16, INK); disc(x, y, M.max(1.4, 15 * w), 15, c[3]); if (w > 0.2) { disc(x, y, 13 * w, 13, c[2]); disc(x + 1, y + 1, 12.4 * w, 12, c[3]); disc(x, y, 10.6 * w, 10.6, c[4]); } else hs(x - 1 | 0, x + 1 | 0, y | 0, c[0]);
      if (w > 0.75) for (k = -11; k < -4; k++) px(x + k * w, y + k + 1, c[1]);
    } else {                                 // his mask, whole but for the seam
      b = pack(B[5]); disc(x, y - 10, 9, 11, INK); disc(x, y - 10, 8, 10, pack(B[2])); disc(x - 1, y - 11, 7, 9, pack(B[4])); disc(x - 2, y - 13, 4, 5, b);
      seg(x - 6, y - 11, x - 2, y - 10, 1, 2, INK); seg(x + 2, y - 10, x + 6, y - 11, 2, 1, INK); seg(x - 3, y - 4, x + 3, y - 4, 1, 1, pack(K[2])); px(x - 4, y - 5, pack(K[2])); px(x + 4, y - 5, pack(K[2])); seg(x + 3, y - 20, x + 1, y - 14, 1, 1, TONE.N[2]); seg(x + 1, y - 14, x + 4, y - 8, 1, 1, TONE.N[3]);
    }
  }

  // ------------------------------------------------------------------ over the bodies
  var flatF = 0, last = { c: TONE.S, x: 90, y: -24, d: 1 }, mirror = 0, mf = 0;
  function put(g, x, y, w, h) {
    var b;
    g.drawImage(cv, x, y, w, h, x / 2, y / 2, w / 2, h / 2);
    if (!mirror || y / 2 >= mf) return;      // the still water has it too
    b = M.min(h, mf * 2 - y); if (b <= 0) return; g.save(); g.translate(0, mf + 1); g.scale(1, -0.62); g.globalAlpha = 0.3; g.drawImage(cv, x, y, w, b, x / 2, y / 2 - mf, w / 2, b / 2); g.restore();
  }
  function front(g, pool, ox, fy, st, frozenN) {
    var k, q, e, A = act(st.act), h = g.canvas.height / 2, x, y, H7 = R.Art.hit7;
    tick(st, frozenN); if (H7 && H7.shades) H7.shades(g, ox, fy); open(h);
    if (flatF === 1) { flatF = 2; stroke(ox, fy, true); flush(g); return; } flatF = 0;
    mirror = A.water ? 1 : 0; mf = fy;
    dust(pool.dust, ox, fy, st);
    for (k = 0; k < pool.rings.length; k++) { q = pool.rings[k]; if (q.t < q.life && !(q.sy >= 0.5 && since < 0.07)) ringOf(q, ox, fy, st, k); }
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on) continue;
      if (e.lie > 2) { e.on = false; continue; } if (e.run < e.wait) continue;
      if (e.k === 'dust') cloud(e, ox, fy); else if (e.k === 'ash' || e.k === 'ember') motes(e, ox, fy);
      else if (e.k === 'shard') { if (e.act === 7) chips(e, ox, fy, e.n, pack(S[5]), pack(T[2]), 115 * e.spd, e.dir, e.spread, 0.8); else chips(e, ox, fy, e.n, pack(A.chip[0]), pack(A.chip[1]), 115 * e.spd, e.dir, e.spread, 0.8); }
      else if (e.k === 'hit' && e.run < 0.07) continue;                                                                                      // nothing flies while the blow is still a shape
      else if (e.k === 'hit' && e.him) { if (e.pw >= 0.9) chips(e, ox, fy, 1 + e.pw * 3 | 0, pack(A.chip[0]), pack(A.chip[1]), 130, e.d > 0 ? -0.5 : PI + 0.5, 1.9, 0.9); goldFlecks(e, ox, fy, 1 + e.pw * 2 | 0); if (e.pw >= 1.3) threads(e, ox, fy, 2, pack(A.thread[0]), pack(A.thread[1])); }
      else if (e.k === 'hit') threads(e, ox, fy, 1 + e.pw * 1.4 | 0, pack(D[3]), pack(D[1]));
      else if (e.k === 'posture') { if (e.him) goldFlecks(e, ox, fy, 26); }
    }
    for (k = 0; k < BN; k++) if (bv[k].on) gore(bv[k], ox, fy, false);
    for (k = 0; k < pool.slashes.length; k++) { q = pool.slashes[k]; if (q.t >= 0.3) continue; if (q._o === undefined || q.t < q._s) q._o = H7 && H7.owns ? H7.owns(q.x) : false; q._s = q.t; if (!q._o) cut(q, ox, fy); }      // a body with steel in its hand draws its own (hit7.js, crescent)
    for (k = 0; k < pool.lines.length; k++) { q = pool.lines[k]; if (q.t < q.life && (q.life > 0.2 || since > 0.05)) needle(q, ox, fy); }
    if (since > 0.06) sparkle(pool.sparks, ox, fy);
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on) continue; x = (e.x - ox) * 2; y = (fy + e.y) * 2;
      if (e.k === 'clash') { if (e.pw >= 1 && e.run > 0.1) metal(e, ox, fy, 5, 150, -PI / 2 + (e.n ? e.d * 0.8 : 0)); star(e, x, y); }
      else if (e.k === 'hit') struck(e, ox, fy); else if (e.k === 'broke') plate(e, ox, fy); else if (e.k === 'posture') pillar(e, ox, fy); else if (e.k === 'resist') { nimbus(e, ox, fy); }
    }
    for (k = 0; k < pool.props.length; k++) if (pool.props[k].on) prop(pool.props[k], ox, fy);
    if (R.Art.hit7) R.Art.hit7.over(fy, ox);
    flush(g, put);
    for (k = 0; k < pool.props.length; k++) { q = pool.props[k]; if (q.on && q.kind === 'coin' && q.move && (q.gd > 0 || M.abs(M.cos(q.t * (q.va || 9))) > 0.75)) R.Art.sprite(g, 'mini_' + q.move, M.round(q.x - ox) - 3, M.round(fy + q.y) - 3); }
  }

  // ------------------------------------------------------------------ under the bodies
  function floor(g, pool, ox, fy, st) {
    var k, q, x, y, w, A = act(st.act), i, n, a;
    open(g.canvas.height / 2); if (R.Art.hit7) R.Art.hit7.under(fy, ox);
    for (k = 0; k < pool.scars.length; k++) { q = pool.scars[k]; if (q.t >= 14) continue;
      x = (q.x - ox) * 2; w = q.w * 2; y = (fy + 3) * 2; a = q.t > 10 ? 255 * (14 - q.t) / 4 | 0 : 255; if (x > BW || x + w < 0) continue;
      half(x, y, 1, q.d * 0.05, w, 0, 0.35, 1, 4, al(INK, a)); half(x, y + 2, 1, q.d * 0.05, w, 0.05, 0.4, 0.8, 1, al(A.dust[4], a >> 1));
      for (i = 0; i < 3; i++) { n = rn(i, w + k); seg(x + w * (0.2 + 0.25 * i), y, x + w * (0.2 + 0.25 * i) + q.d * (6 + 10 * n), y + (i & 1 ? -3 : 5), 2, 1, al(INK, a)); }
      if (q.t < 0.7) half(x, y - 1, 1, q.d * 0.05, w, 0, 0.35, 1, 3 * (1 - q.t / 0.7), q.t < 0.15 ? TONE.N[0] : q.t < 0.35 ? TONE.N[2] : TONE.E[3]);      // still glowing
    }
    for (k = 0; k < BN; k++) if (bv[k].on) gore(bv[k], ox, fy, true);
    flush(g);
  }

  // Afterimages: at most two behind a body, each one solid dark shape that draws itself together into a sliver, like cloth pulled through a ring.
  var PICK = [-1, -1, -1, -1];
  function ghosts(g, list, ox, fy, draw) {
    var h = g.canvas.height / 2, k, j, q, u, a, t, z, best, H7 = R.Art.hit7, lone = since < 0.05 || (H7 && H7.lone ? H7.lone() : false);
    if (!lone) for (j = 0; j < 4; j++) {
      best = 9; PICK[j] = -1;                // two of a trail: the one that has just come loose and one further back; of the single ones (a leap out of the picture) the two youngest
      for (k = 0; k < list.length; k++) {
        q = list[k]; if (!(q.life > 0)) continue; t = q.l0 - q.life; if (j < 2 ? q.l0 > 0.165 || t < (j ? 0.07 : 0.024) || t >= (j ? 0.096 : 0.05) : q.l0 <= 0.165 || j === 3 && k === PICK[2]) continue;
        u = t; if (u < best) { best = u; PICK[j] = k; }
      }
    }
    for (j = 3; j >= 0 && !lone; j--) {
      if (PICK[j] < 0) continue; q = list[PICK[j]]; u = j < 2 ? (j ? 0.55 : 0.15) : (q.l0 - q.life) / 0.19; if (u > 0.95) continue;
      if (!sc || sc.height !== h * 2) { sc = document.createElement('canvas'); sc.width = BW; sc.height = h * 2; sg = sc.getContext('2d'); }
      a = (OF[q.col] || TONE.O); t = a === TONE.D || a === TONE.O || a === TONE.M ? D[2] : a === TONE.S ? K[1] : a === TONE.F ? V[1] : a === TONE.G ? N[2] : a === TONE.N ? G[1] : N[1];
      sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, BW, h * 2); sg.setTransform(2, 0, 0, 2, 0, 0); sg.imageSmoothingEnabled = false;
      draw(sg, q.def, q.who, q.clip, q.f, q.flip, q.col, 0, q.x - ox, fy + q.y, q.snap);
      sg.globalCompositeOperation = 'source-in'; sg.fillStyle = P.hex[t]; sg.fillRect(0, 0, W, h); sg.globalCompositeOperation = 'source-over';
      z = 1 - 0.8 * u * u; k = fy + q.y - 26; g.globalAlpha = 0.86; g.drawImage(sc, 0, 0, BW, h * 2, 0, k * (1 - z), W, h * z); g.globalAlpha = 1;
    }
  }

  // ------------------------------------------------------------------ the impact frame: two bodies, one colour, one stroke
  // the winner in front with a hairline round him; you win: black on the colour of your blow; he wins: the same picture turned
  // inside out; steel on steel: gold, and the light is a star
  var kind = 0;                              // 1 you, 2 he, 3 both
  function field(g, sil, h, ox, fy) {
    var c = last.c;
    if (sil.bg !== 1) { sil.e = 0; return; }
    if (!sil.f || sil.a !== sil.b || sil.a !== sil.f) { kind = sil.a === 10 ? 1 : sil.a === 19 || sil.a === 31 ? 2 : 3; sil.f = sil.a = sil.b = kind === 2 ? 10 : 1; sil.e = kind === 2 ? 1 : 23; }
    flatF = 1; if (kind === 3) c = TONE.N;
    g.fillStyle = P.hex[kind === 2 ? Q[0] : c === TONE.G ? N[4] : c === TONE.F ? V[2] : c === TONE.N ? G[3] : c === TONE.W ? H[1] : K[3]]; g.fillRect(0, 0, W, h);
    g.fillStyle = P.hex[kind === 2 ? K[1] : c === TONE.G ? N[2] : c === TONE.F ? V[1] : c === TONE.N ? G[1] : c === TONE.W ? H[0] : K[1]]; g.fillRect(0, fy, W, h - fy); open(h); stroke(ox, fy, false); flush(g);
  }
  function stroke(ox, fy, over) {            // behind the two: one pull of a loaded brush. Over them: only the drops it throws
    var x = (last.x - ox) * 2, y = (fy + last.y) * 2, a = last.d > 0 ? -0.36 : PI + 0.36, ca = M.cos(a), sa = M.sin(a), k, i, n, o, m, w, b = 21, X, Y, u, c = kind === 2 ? BLOOD[1] : WHITE, d = kind === 2 ? BLOOD[0] : INK, s = last.s | 0;
    if (!over && kind === 3) { for (k = 0; k < 16; k++) { n = rn(k, s); spike(x, y, k * PI / 8 + (n - 0.5) * 0.16, 0, k % 4 === 0 ? 420 : k & 1 ? 70 + 60 * n : 130 + 80 * n, k % 4 === 0 ? 17 : 9, c); } return; }
    if (!over) {
      for (i = -330; i < 330; i++) {         // the bristles, side by side: each starts, dries and lifts on its own
        u = (i + 330) / 660; w = b * (0.35 + 0.65 * M.sin(PI * M.pow(u, 0.7))) * (1 - 0.25 * u); X = x + ca * i; Y = y + sa * i + 26 * M.sin((u - 0.5) * 2.4);
        for (k = -w | 0; k <= w; k++) { n = rn(k + 60, s); if (u < 0.1 * n || u > 0.62 + 0.42 * n || (M.abs(k) > w * 0.55 && ((u * 26 + n * 9) % 1) < (u - 0.25) * (0.4 + n * 0.8))) continue; px(X, Y + k, c); }
      }
      return;
    }
    if (kind === 3) return;
    for (k = 0; k < 22; k++) { n = 16 + 120 * rn(k, s + 2); o = a + (rn(k, s + 3) - 0.5) * 1.3; m = 1 + 4 * M.pow(rn(k, s + 4), 2); X = x + M.cos(o) * n; Y = y + M.sin(o) * n; seg(X - M.cos(o) * m * 3, Y - M.sin(o) * m * 3, X, Y, 1, m * 1.6, d); disc(X, Y, m, m, d); }
  }

  // ------------------------------------------------------------------ light
  function lamp3(c) { var i = c === TONE.S || c === TONE.B ? K[5] : c === TONE.G ? S[4] : c === TONE.F ? V[4] : c === TONE.W ? H[3] : c === TONE.M ? B[4] : G[4]; return i; }
  function lights(pool, ox, fy, st, frozenN) {
    var L = R.Lens7, q = L.look, k, s, u, e, n = 0, fresh = false;
    if (flatF === 2) return; if (R.Art.hit7) R.Art.hit7.lights(ox, fy, frozenN); if (q.flat === 1) return;      // hit7.js: a drawing stands where the scene was
    for (k = 0; k < EN && n < 3; k++) { e = ev[k]; if (!e.on) continue; u = e.run;
      if (e.k === 'clash' && u < 0.16) { n++; L.light(e.x - ox, fy + e.y, 52 + 30 * e.pw, (0.7 + 0.5 * e.pw) * (1 - u / 0.16), G[4], true); if (e.pw >= 0.6) L.wave(e.x - ox, fy + e.y, 6 + 260 * u, 9, 3.4 * (1 - u / 0.16)); }
      else if (e.k === 'hit' && u < 0.14) { n++; if (u < 0.03) fresh = true; L.light(e.x - ox, fy + e.y, 60, 0.9 * (1 - u / 0.14), lamp3(e.c), true); if (e.pw >= 1) L.wave(e.x - ox, fy + e.y, 4 + 420 * u, 12, 4.5 * (1 - u / 0.14)); }
      else if (e.k === 'resist' && u < 0.5) { n++; L.light(e.x - ox, fy + e.y - 8, 90, 1.5 * (1 - u / 0.5), lamp3(e.c), true); L.wave(e.x - ox, fy + e.y, 14 + 110 * u, 10, 3 * (1 - u / 0.5)); }
      else if (e.k === 'posture' && u < 0.6) { n++; L.light(e.x - ox, fy + e.y, 130, 1.7 * (1 - u / 0.6), e.him ? G[4] : K[5], true); if (u < 0.3) L.wave(e.x - ox, fy + e.y, 6 + 340 * u, 16, 6 * (1 - u / 0.3)); }
      else if (e.k === 'broke' && u < 0.2) { n++; L.light(e.x - ox, fy + e.y, 80, 1.1 * (1 - u / 0.2), S[4], true); L.wave(e.x - ox, fy + e.y, 4 + 260 * u, 12, 4 * (1 - u / 0.2)); }
    }
    for (k = 0; k < pool.slashes.length && n < 4; k++) { s = pool.slashes[k]; if (s._t === undefined) continue; u = (s.t + (ice - s._z) * 0.8) / 0.16; if (u < 1) { n++; L.light(s.x - ox + M.cos(s.ang) * s.r * 0.6, fy + s.y + M.sin(s.ang) * s.r * 0.6, s.r * 2.4, (s.life > 0.16 ? 0.9 : 0.5) * (1 - u), lamp3(OF[s.c1] || TONE.S), true); } }
    for (k = 0; k < pool.rings.length; k++) { s = pool.rings[k]; u = s.t / s.life; if (u < 1 && s.r > 30) L.wave(s.x - ox, fy + s.y, 3 + s.r * eO(u), 9, M.min(3, s.r * 0.05) * (1 - u) * (1 - u)); }
    if (frozenN > 0 && frozenN < 6 || fresh) { q.bloom *= 0.35; q.wide *= 0.45; q.knee = M.max(q.knee, 0.8); }      // the frame of a hit is a shape, not a glare
  }

  // ------------------------------------------------------------------ the halo: six blades he was killed with
  // One texture a kind and size, four texels to the unit, in materials rather than colours, turned to any angle as it is painted.
  // 1 outline, 2 grip, 3 4 gilt, 5 6 7 the steel from its back to its edge, 8 edge, 9 the gold it is mended with, 10 stone
  var KINDS = ['S', 'G', 'F', 'B'], TEX = [], TV = 48, TU0 = 4;
  function blade(kind, big) {
    var key = kind * 2 + big, t = TEX[key], L = big ? 29 : 21, w, x, y, u, v, c, hw, m, o, k, b, z, s;
    if (t) return t;
    w = (L + TU0 + 2) * 4; t = TEX[key] = { w: w, L: L, d: new Uint8Array(w * TV) }; b = big ? 1.22 : 1;
    for (y = 0; y < TV; y++) for (x = 0; x < w; x++) {
      u = (x + 0.5) / 4 - TU0; v = (y + 0.5 - TV / 2) / 4; c = 0; s = (u - 4.6) / (L - 4.6);
      if (u >= -3 && u < -1.2) { if (M.abs(M.sqrt((u + 2.1) * (u + 2.1) + v * v) - 0.55) < 0.45) c = 4; }                              // the ring it hangs by
      else if (u >= -1.2 && u < 2.9) { if (M.abs(v) < 0.62 * b) c = ((u * 2.2 + v + 20) % 1.4) < 0.7 ? 2 : 1; }
      else if (u >= 2.9 && u < 4.7) {        // the guard, a different one for each
        z = M.abs(v); hw = (kind === 1 ? 4.3 : kind === 0 ? 3.4 : 3.8) * b; o = 3.8 + (kind === 0 ? -0.16 * v : kind === 2 ? 0.05 * z * z : kind === 3 ? -0.07 * z * z : 0); if (z < hw && M.abs(u - o) < 0.62 + (z > hw - 1 ? 0.35 : 0)) c = v < 0 ? 4 : 3; if (u * u - 7.6 * u + 14.44 + v * v < 0.62) c = 10;
      }
      if (!c && u >= 4.2 && s < 1) {
        if (kind === 0) { o = 0.5 - 2.6 * s * s * b; hw = (1.25 + 0.75 * M.sin(s * 2.7)) * M.min(1, (1 - s) * 4.5) * b; } else if (kind === 1) { o = 0; hw = (2.0 - 0.35 * s) * M.min(1, (1 - s) * 5) * b; } else if (kind === 2) { o = 0.62 * M.sin(u * 1.35) * (0.4 + s); hw = (1.5 - 0.7 * s) * M.min(1, (1 - s) * 5) * b; } else { z = (u * 0.42) % 1; o = 0.2 * M.sin(u); hw = ((1.35 - 0.5 * s) + (z < 0.4 ? (0.4 - z) * 2.6 : 0) * (1 - s * 0.5)) * M.min(1, (1 - s) * 6) * b; }
        z = (v - o) / M.max(0.05, hw);
        if (M.abs(z) < 1) {
          if (kind === 1) c = z < -0.72 ? 8 : z < 0 ? 7 : z < 0.72 ? 5 : 6; else if (kind === 3) c = M.abs(z) > 0.7 ? 7 : z < -0.1 ? 6 : 5; else c = z < -0.55 ? 8 : z < -0.1 ? 7 : z < 0.45 ? 6 : 5;
          if (kind !== 2 && M.abs(z - 0.12) < 0.13 && s > 0.04 && s < 0.62) c = kind === 3 ? 8 : 5;                                                     // the groove
          m = 0.36 + 0.05 * M.sin(v * 5) + (kind & 1 ? 0.18 : 0); if (M.abs(s - m) < 0.55 / L) c = 9; if (M.abs(s - m - 0.1 - v * 0.05) < 0.35 / L && z > 0) c = 9;       // where it broke
        }
      }
      t.d[y * w + x] = c;
    }
    o = new Uint8Array(t.d); for (y = 2; y < TV - 2; y++) for (x = 2; x < w - 2; x++) if (!o[k = y * w + x] && (o[k - 2] || o[k + 2] || o[k - 2 * w] || o[k + 2 * w] || o[k - w - 1] || o[k + w + 1] || o[k - w + 1] || o[k + w - 1])) t.d[k] = 1;
    return t;
  }
  var LUT = {}; (function () {
    KINDS.forEach(function (k) {
      var c = TONE[k], g = TONE.N, d = [0, INK, pack(D[1]), g[5], g[4]], h = [0, c[5], pack(D[2]), g[3], g[2]], f = [0, c[2], c[2], g[1], g[0]], z = [0, INK, INK, pack(N[1]), INK, INK, pack(N[1]), pack(N[1]), pack(N[2]), pack(G[0]), INK], l = [0, INK, pack(Q[0]), pack(Q[1]), pack(Q[2]), pack(Q[1]), pack(Q[2]), pack(Q[3]), pack(Q[4]), pack(Q[3]), pack(Q[3])];
      if (k === 'B') { d.push(pack(K[0]), pack(K[0]), pack(K[1]), pack(K[2]), g[4], c[3]); h.push(pack(K[1]), pack(K[2]), pack(K[4]), pack(K[5]), g[1], g[0]); } else { d.push(c[5], c[5], c[4], c[3], g[3], c[3]); h.push(c[3], c[2], c[1], c[0], g[2], g[0]); }
      f.push(c[1], c[0], c[0], c[0], c[2], c[0]); LUT[k] = [d, h, f, l, z].map(function (a) { return new Uint32Array(a); });
    });
  })();
  function setBlade(t, lut, x, y, a, lim) {  // x, y = the grip, in fine pixels
    var ca = M.cos(a), sa = M.sin(a), L = (t.L + 1) * 2, ex = ca * L, ey = sa * L, x0 = M.max(0, M.floor(M.min(0, ex) + x - 13)), x1 = M.min(BW - 1, M.ceil(M.max(0, ex) + x + 13)), y0 = M.max(0, M.floor(M.min(0, ey) + y - 13)), y1 = M.min(BH - 1, lim, M.ceil(M.max(0, ey) + y + 13)), i, j, u, v, c, o, du = ca * 2, dv = -sa * 2, d = t.d, w = t.w, any = 0;
    for (j = y0; j <= y1; j++) {
      u = ((x0 - x) * ca + (j - y) * sa) * 2 + TU0 * 4; v = (-(x0 - x) * sa + (j - y) * ca) * 2 + TV / 2; o = j * BW + x0;
      for (i = x0; i <= x1; i++, o++, u += du, v += dv) if (u >= 0 && v >= 0 && u < w && v < TV && (c = d[(v | 0) * w + (u | 0)])) { U[o] = lut[c]; any = 1; }
    }
    if (any) { if (x0 < X0) X0 = x0; if (x1 > X1) X1 = x1; if (y0 < Y0) Y0 = y0; if (y1 > Y1) Y1 = y1; }
  }
  var solidL = new Uint32Array(11), KI = { S: 0, G: 1, F: 2, B: 3 };
  function wheel(g, wh, refl, ox, fy, solid, wy, frozenN, vis, top) {
    var k, n, b, a, j = 0, jx = 0, rad, hx, hy, big, lit, lut, ki, off = refl ? wy : fy, c = TONE.N, r, res = wh.res > 0 && !(wh.res < 0.3 && (wh.res * 24 | 0) & 1), lost = wh.lost > 0, hush = !(wh.res > 0) && (!vis || since < 0.2 && beatW >= 0.6);      // while a blow is a shape the blades behind him are only dark steel
    if (!RT) { tables(); for (k = 0; k < 8; k++) blade(k >> 1, k & 1); }                    // on the first quiet frame, not in the first blow
    open(g.canvas.height / 2);
    if (wh.fl > 0) { j = frozenN < 4 ? frozenN * wh.fl * 0.4 : wh.fl * 1.2; jx = wh.fd * j * 0.8 + ((frozenN >> 1) & 1); }
    hx = (wh.x - ox + jx) * 2; hy = (off + wh.y) * 2;
    if (!solid && vis && !hush && wh.bl[0].home > 0.6 && wh.bl[3].home > 0.6 && !wh.bl[0].m && !wh.bl[2].m && !wh.bl[5].m && !wh.host) {
      a = -PI / 2 - wh.rot * PI / 3 + wh.tilt;                                             // the hoop: a nimbus of beaten gold
      for (k = 0; k < 36; k++) { if (k % 6 === 0) continue; r = k % 6 === 3 ? 8 : k & 1 ? 4 : 6; spike(hx, hy, a + k * PI / 18, 27, 28 + r * (res ? 1.5 : 1), 1.2, lost ? pack(Q[2]) : res ? c[1] : c[k % 6 === 3 ? 4 : 5]); }
      loop(hx, hy, 28, 1, 3, lost ? pack(Q[2]) : c[res ? 1 : 5], lost ? pack(Q[3]) : c[res ? 0 : 4], 0, 0); loop(hx, hy, 28, 1, 1, lost ? pack(Q[3]) : c[res ? 0 : 4], lost ? pack(Q[4]) : c[res ? 0 : 2], 0, 0); loop(hx, hy, 22.5, 1, 1, lost ? pack(Q[2]) : c[res ? 1 : 5], lost ? pack(Q[2]) : c[res ? 1 : 4], 0, 0);
      for (k = 0; k < 12; k++) px(hx + M.cos(a + k * PI / 6) * 25.2, hy + M.sin(a + k * PI / 6) * 25.2, c[res ? 0 : 3]);
    }
    if (solid) solidL.fill(pack(solid));
    for (n = 1; n < 7; n++) {
      k = (top + n) % 6; b = wh.bl[k]; if (b.m === 1) continue;
      big = n === 6 && !b.m ? 1 : 0; ki = KI[wh.spokes[k]] || 0; lit = lost ? 3 : hush || !b.m && b.home < 0.6 ? 4 : big ? (res ? 2 : 1) : 0; lut = solid ? solidL : LUT[KINDS[ki]][lit]; rad = j + (lost ? 3 * M.sin(wh.lost * 55 + k * 2) : 0);
      setBlade(blade(ki, big), lut, (b.x - ox + M.cos(b.a) * rad + jx) * 2, (off + b.y + M.sin(b.a) * rad) * 2, b.a, off * 2 + 1);
    }
    WY = wy; flush(g, refl ? toWater : null);
  }
  var WY = 0;
  function toWater(g, x, y, w, h) { h = M.min(h, WY * 2 - y); if (h <= 0) return; g.save(); g.beginPath(); g.rect(0, WY + 1, W, 60); g.clip(); g.translate(0, WY + 1); g.scale(1, -0.62); g.globalAlpha = 0.34; g.drawImage(cv, x, y, w, h, x / 2, y / 2 - WY, w / 2, h / 2); g.restore(); }

  // ------------------------------------------------------------------ what the stage tells us
  R.Art = R.Art || {};
  // the brushes, for src/art/hit7.js: they paint into the buffer that is open
  var AT = { get x() { return ax_; }, get y() { return ay_; }, get vx() { return avx; }, get vy() { return avy; }, get down() { return down; } };
  R.Art.fx7 = {
    brush: { TONE: TONE, pack: pack, al: al, act: act, open: open, flush: flush, height: function () { return BH; }, hs: hs, px: px, disc: disc, seg: seg, tri: tri, spike: spike, loop: loop, half: half, rn: rn, ball: ball, at: AT, tick: tick, ice: function () { return ice; } },
    front: front, floor: floor, ghosts: ghosts, field: field, lights: lights, clear: clear,
    wheel: wheel,
    move: function (m, c) { return m === 'S' ? 19 : m === 'G' ? 28 : m === 'F' ? 30 : c; },
    // d = the way the blow goes; him = the Rival is the one who is hit
    hit: function (x, y, d, pw, dmg, broke, him, col, st) {
      var e; last.c = OF[col] || TONE.S; last.x = x; last.y = y; last.d = d; last.s = seedN & 255;
      beat(9); if (broke) { e = add(st, 'broke', x, y, d, pw); e.him = him; }
      e = add(st, 'hit', x, y, d, dmg ? pw : 0.35); e.c = last.c; e.him = him && dmg; if (broke) e.pw *= 0.5;
    },
    clash: function (x, y, big, d, parry, col, st) { if (R.Art.hit7) R.Art.hit7.steel(x, y, big || 0, d, parry); beat(big || 0.15); var e = add(st, 'clash', x, y, d, big || 0.15); if (big >= 0.9) { last.x = x; last.y = y; last.d = d; last.s = seedN & 255; } e.n = parry ? 1 : 0; e.c = parry ? TONE.G : OF[col] || TONE.N; },
    resist: function (x, y, col, st) { add(st, 'resist', x, y, 1, 1).c = OF[col] || TONE.N; },
    posture: function (x, y, him, st) { var e = add(st, 'posture', x, y, 1, 1.5); e.him = him; last.x = x; last.y = y; last.c = him ? TONE.N : TONE.S; last.s = seedN & 255; },
    burst: function (k, x, y, n, dir, spread, spd, st) {
      if (k !== 'blood' && k !== 'shard' && k !== 'ash' && k !== 'ember' && k !== 'dust') return false;
      var e = add(st, k, x, y, M.cos(dir) < 0 ? -1 : 1, 1); e.n = n; e.dir = dir; e.spread = spread === undefined ? 6.28 : spread; e.spd = spd || 1; return true;
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
