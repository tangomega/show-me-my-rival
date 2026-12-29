// SHOW ME MY RIVAL - the effects of the seventh fight (ART7.md, "Effects"): cuts, clashes, blood, dust, the wheel of blades.
//
// Drawn like effects on paper: every kind has three to five key drawings, set by hand as outlines in flat colours of the move, and a new one
// every second frame. A shape ends by growing thin or by breaking into pieces, never by fading. Few at a time, nothing thinner than one pixel.
// Two papers. What flies in front of the bodies is painted onto the finished 180 pixels (R.Lens7.over), so it is on the grid at any zoom.
// What lies on the floor, and the wheel, are painted in whole game units onto the layers. One pen (pt, fill, disc, seg) for both: C says where it is.
// Nothing is simulated and nothing allocated in a frame: an event keeps its seed and its birth, and every frame works out which drawing it is at.
//
//   front(g, pool, ox, fy, st, frozenN)     over the bodies: all that flies                     (drawFx)
//   floor(g, pool, ox, fy, st)              under the bodies: scars, blood that has landed      (st.draw)
//   ghosts(g, list, ox, fy, draw)           afterimages: one flat shape, then a thinner one     (st.draw)
//   wheel(g, wh, refl, ox, fy, solid, wy, frozenN, vis, top)   six swords that hang round him   (drawWheel)
//   field(g, sil, h, fy)                    a flat ground for the stage's own impact frame      (st.draw)
//   lights(pool, ox, fy, st, frozenN)       what a blow lights up, for two or three frames      (present)
//   hit / clash / resist / posture / burst  what has just happened                              (blow, tink, turnWheel, posture, burst)
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, W = 180, P = R.Pal, R7 = P.R7;
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  // ------------------------------------------------------------------ colour
  function pack(i, a) { var c = P.rgb[i]; return ((a === undefined ? 255 : a) << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }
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
    1: { dust: six(Q[5], Q[5], Q[5], Q[4], Q[3], Q[2]), chip: [B[3], B[1]], thread: [K[3], K[2]] },
    2: { dust: six(S[5], S[4], S[4], S[3], S[2], S[1]), wet: 1, chip: [S[4], S[2]], thread: [B[4], S[2]] },
    3: { dust: six(B[4], B[3], B[2], D[3], D[2], D[1]), up: 1, chip: [B[4], D[1]], thread: [B[3], B[1]] },
    4: { dust: six(S[5], T[4], T[4], T[3], T[2], T[1]), water: 1, chip: [G[4], N[0]], thread: [N[1], N[0]] },
    5: { dust: six(E[4], Z[4], Z[3], Z[2], Z[1], Z[0]), fire: 1, chip: [Z[4], Z[1]], thread: [Z[3], Z[1]] },
    6: { dust: six(D[5], D[5], D[4], D[3], D[2], D[1]), gilt: 1, chip: [K[4], K[1]], thread: [G[4], G[2]] },
    7: { dust: six(S[5], T[4], S[4], S[3], T[2], T[1]), glass: 1, chip: [S[3], T[2]], thread: [T[4], T[2]] },
    // the three pure stages. clean: nothing small lies about or hangs in the air; bare: no lamps, no gold, no rings, no afterimages, no smeared place; leaf: what the ground gives off instead of dust (LEAF); few: how many at a time
    8: { dust: six(N[0], N[0], N[0], N[0], N[0], N[0]), bare: 1, leaf: 0, few: 2, chip: [E[4], E[4]], thread: [E[4], E[4]] },
    9: { dust: six(S[3], S[3], S[3], S[3], S[1], S[1]), bare: 1, leaf: 1, few: 2, still: 1, chip: [S[3], S[1]], thread: [B[3], B[2]] },
    10: { dust: six(B[5], B[5], B[5], B[4], S[4], S[3]), bare: 1, clean: 1, chip: [B[3], V[2]], thread: [B[5], V[2]] }
  };
  // Their colours. Every stroke of the pen goes through a table there: what the older acts call ember or gold has another name in these.
  // INV is no colour: it is ink on the paper and white on the black sun, pixel by pixel, as a woodcut has it (place7_8.js says where the sun is: R.Art.sun8)
  var INV = 0xff030201, RED8 = pack(K[4]), WASH = {}, WS = null, HIS = six(B[5], B[5], K[4], K[4], K[4], K[4]), MINE = [WHITE, WHITE, INV, INV, INV, INV];
  (function () {
    var m8 = WASH[8] = new Map(), m9 = WASH[9] = new Map(), m10 = WASH[10] = new Map(), n, k, l, c, i;
    var IV = [V[1], V[1], V[2], V[2], V[2], V[3]], ST = [S[1], S[1], S[2], S[3], S[4], S[5]];
    for (n in R7) for (k = 0, l = R7[n]; k < l.length; k++) {
      c = pack(l[k]); i = k / (l.length - 1);
      m8.set(c, n === 'cloth' ? k < 2 ? INK : RED8 : n === 'bone' && k > 4 || n === 'steel' && k > 4 ? WHITE : (n === 'night' || n === 'stone' || n === 'wood') && k < 2 ? INK : INV);
      if (n !== 'bone' && n !== 'steel') m9.set(c, n === 'night' && k === 0 ? INK : pack(i < 0.3 ? B[1] : B[2])); else if (c === WHITE) m9.set(c, pack(B[3]));
      if (n === 'cloth' || n === 'gold' || n === 'ember' || n === 'bronze' || n === 'witch' || n === 'teal') m10.set(c, pack(IV[M.round(i * 5)])); else if (n === 'night' && k) m10.set(c, pack(ST[k]));
    }
    m8.set(INV, INV); WASH[8].floor = true;
  })();
  function mover(x, st) { return M.abs(st.r.x - x) < M.abs(st.p.x - x) ? HIS : MINE; }      // in the eighth, red is what he does; what you do is black and white
  function act(a) { return ACT[a] || ACT[1]; }

  // ------------------------------------------------------------------ paper and pen (all in pixels of the paper)
  // C: what the pen is on. sc pixels to a unit; the unit at the paper's left edge, and the row (from the floor) at its upper edge
  var cv = null, cx2 = null, img = null, U0 = null, BH0 = 0, U = null, BH = 0, X0, X1, Y0, Y1, sc = null, sg = null, C = { sc: 1, x: 0, y: 0 };
  function X(x) { return (x - C.x) * C.sc; }
  function Y(y) { return (y - C.y) * C.sc; }
  function open(h, ox, fy) {                 // a sheet for the layers: one pixel is one unit
    h |= 0;
    if (!cv) { cv = document.createElement('canvas'); cv.width = W; }
    if (h !== BH0) { cv.height = BH0 = h; cx2 = cv.getContext('2d'); img = cx2.createImageData(W, h); U0 = new Uint32Array(img.data.buffer); }
    U = U0; BH = BH0; C.sc = 1; C.x = ox; C.y = -fy; X0 = W; X1 = -1; Y0 = BH; Y1 = -1;
  }
  function sheet(V, o) { U = o.px; BH = o.h; C.sc = o.sc; C.x = V.sx + R.Lens7.look.camX; C.y = V.sy - R.Lens7.look.fogY; X0 = W; X1 = -1; Y0 = BH; Y1 = -1; }      // the finished picture itself
  function flush(g, draw) {                  // puts the painted part on g, and wipes it
    var y, w = X1 - X0 + 1, h = Y1 - Y0 + 1;
    if (w <= 0 || h <= 0) return false;
    cx2.putImageData(img, 0, 0, X0, Y0, w, h);
    if (draw) draw(g, X0, Y0, w, h); else g.drawImage(cv, X0, Y0, w, h, X0, Y0, w, h);
    for (y = Y0; y <= Y1; y++) U.fill(0, y * W + X0, y * W + X1 + 1);
    return true;
  }
  var SPAN = [0, 0];
  function hs(a, b, y, c) {                  // a row, b not included
    var o, w;
    if (WS && (w = WS.get(c)) !== undefined) { c = w; if (c === INV) { cutIn(a, b, y); return; } }
    if (y < 0 || y >= BH) return; if (a < 0) a = 0; if (b > W) b = W; if (b <= a) return;
    if (a < X0) X0 = a; if (b > X1 + 1) X1 = b - 1; if (y < Y0) Y0 = y; if (y > Y1) Y1 = y;
    for (o = y * W, b += o, a += o; a < b; a++) U[a] = c;
  }
  function cutIn(a, b, y) {                  // the row is ink where the paper is and white where the sun is
    var q = R.Art.sun8, u, w, x, z = C.sc, l, r; if (!q) { hs(a, b, y, INK); return; }
    if (q.span) { q.span((y + 0.5 - Y(0)) / z, SPAN); l = M.max(a, M.min(b, M.round(X(SPAN[0])))); r = M.max(l, M.min(b, M.round(X(SPAN[1])))); hs(a, l, y, q.inv ? WHITE : INK); hs(l, r, y, q.inv ? INK : WHITE); hs(r, b, y, q.inv ? WHITE : INK); return; }      // place7_8b.js: the dark of this row, from .. to
    u = y + 0.5 - Y(q.y); w = q.r * z; w = u * u < w * w && y < Y(q.hz) ? M.sqrt(w * w - u * u) : 0; if (!w) { hs(a, b, y, INK); return; }
    x = X(q.x); l = M.max(a, M.min(b, M.round(x - w))); r = M.max(l, M.min(b, M.round(x + w))); hs(a, l, y, INK); hs(l, r, y, WHITE); hs(r, b, y, INK);
  }
  function box(x, y, w, h, c) { x = M.round(x); y = M.round(y); while (h-- > 0) hs(x, x + w, y++, c); }
  function disc(x, y, rx, ry, c) {
    var j, w; if (rx < 0.5) return; if (ry < 0.5) ry = 0.5; x = M.round(x); y = M.round(y);
    for (j = -M.floor(ry); j <= ry; j++) { w = M.round(rx * M.sqrt(1 - j * j / (ry * ry + 0.2))); hs(x - w, x + w + 1, y + j, c); }
  }
  function seg(x0, y0, x1, y1, w0, w1, c) {  // a stroke that is w0 thick here and w1 there
    var dx = x1 - x0, dy = y1 - y0, ax = M.abs(dx), ay = M.abs(dy), n = M.max(M.round(ax), M.round(ay), 1), i, u, w, x, y, k;
    if (n > 700 || !(n > 0)) return;
    for (i = 0; i <= n; i++) {
      u = i / n; w = M.max(1, M.round(w0 + (w1 - w0) * u)); x = M.round(x0 + dx * u); y = M.round(y0 + dy * u);
      if (ax >= ay) for (y -= w >> 1, k = 0; k < w; k++) hs(x, x + 1, y + k, c); else hs(x - (w >> 1), x - (w >> 1) + w, y, c);
    }
  }
  // an outline, filled: pt() each corner, then fill()
  var NX = new Float32Array(180), NY = new Float32Array(180), nn = 0, HIT = new Float32Array(24);
  function pt(x, y) { if (nn < 180) { NX[nn] = x; NY[nn++] = y; } }
  function fill(c) {
    var y, y0 = 1e9, y1 = -1e9, k, j, n, a, t;
    for (k = 0; k < nn; k++) { if (NY[k] < y0) y0 = NY[k]; if (NY[k] > y1) y1 = NY[k]; }
    y0 = M.max(0, M.floor(y0)); y1 = M.min(BH - 1, M.ceil(y1));
    for (y = y0; y <= y1; y++) {
      n = 0; t = y + 0.5;
      for (k = 0, j = nn - 1; k < nn; j = k++) if (NY[k] <= t !== NY[j] <= t && n < 24) { t = NX[k] + (NX[j] - NX[k]) * (t - NY[k]) / (NY[j] - NY[k]); for (a = n++; a > 0 && HIT[a - 1] > t; a--) HIT[a] = HIT[a - 1]; HIT[a] = t; t = y + 0.5; }
      for (k = 0; k + 1 < n; k += 2) { a = M.round(HIT[k]); hs(a, M.max(a + 1, M.round(HIT[k + 1])), y, c); }
    }
    nn = 0;
  }
  // a key drawing: corners [x, y, x, y ...] in units, x forward, turned by (ca, sa), stretched along and across. More outlines of one drawing are parted by 99
  function key(d, x, y, ca, sa, kx, ky, c) {
    var k, a, b; kx *= C.sc; ky *= C.sc; nn = 0;
    for (k = 0; k < d.length; k += 2) { if (d[k] === 99) { fill(c); k--; continue; } a = d[k] * kx; b = d[k + 1] * ky; pt(x + a * ca - b * sa, y + a * sa + b * ca); }
    fill(c);
  }
  function arcs(x, y, rx, ry, th, c, mask) { // a ring in twelve pieces, those of the mask
    var n = M.max(24, M.ceil((rx + ry) * 4)), i, a, k, px, py; th = M.max(1, M.round(th)); if (rx < 1) return;
    for (i = 0; i < n; i++) { if (!(mask >> (i / n * 12 | 0) & 1)) continue; a = i / n * 2 * PI; for (k = 0; k < th; k++) { px = M.round(x + M.cos(a) * (rx - k)); py = M.round(y + M.sin(a) * (ry - k * ry / rx)); hs(px, px + 1, py, c); } }
  }
  function tidy() {                          // no pixel stands alone
    var x, y, k; for (y = M.max(1, Y0); y <= M.min(BH - 2, Y1); y++) for (x = M.max(1, X0), k = y * W + x; x <= M.min(W - 2, X1); x++, k++) if (U[k] && !U[k - 1] && !U[k + 1] && !U[k - W] && !U[k + W]) U[k] = 0;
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
  function blank() { return { k: '', on: false, x: 0, y: 0, d: 1, pw: 1, n: 0, dir: 0, a: 9, spread: 1, spd: 1, seed: 0, t0: 0, i0: 0, c: TONE.S, act: 1, him: false, lie: 0, run: 0, wait: 0 }; }
  for (k0 = 0; k0 < EN; k0++) ev.push(blank()); for (k0 = 0; k0 < BN; k0++) bv.push(blank());
  // A blow is told in order: the shape of the contact, then what the body does, then what flies off it, then what is left. wait = when its turn comes
  var WAIT = { blood: 0.12, shard: 0.06, ash: 0.05, ember: 0.05, dust: 0.2 }, beatAt = -9, beatW = 0, since = 9;
  function beat(w) { var n = clk + ice * 0.8; if (n - beatAt > 0.12 || w >= beatW) { beatAt = n; beatW = w; since = 0; } }
  function add(st, k, x, y, d, pw) {
    var e = k === 'blood' ? bv[bi = (bi + 1) % BN] : ev[ei = (ei + 1) % EN];
    e.k = k; e.on = true; e.x = x; e.y = y; e.d = d || 1; e.pw = pw || 0; e.n = 0; e.dir = 0; e.a = 9; e.spread = 1; e.spd = 1; e.seed = ++seedN * 97 & 0xffff; e.t0 = st.clock; e.i0 = ice; e.act = st.act; e.c = TONE.S; e.him = false; e.lie = e.run = 0; e.wait = WAIT[k] || 0;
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

  function on2(t) { return M.floor(t * 30 + 0.2) / 30; }          // on twos: a thing in the air moves every second frame

  // ------------------------------------------------------------------ the drawings, in units, x along the blow
  var STAR = [                               // where steel meets steel: hard splinters of light, no two alike, two of them long
    [2, -8, 6, -4, 21, -7, 10, -1, 38, 1, 11, 4, 12, 13, 4, 6, 0, 24, -3, 6, -15, 10, -7, 2, -31, -1, -8, -4, -11, -13, -3, -6, -2, -19],
    [4, -4, 24, -6, 12, 0, 31, 3, 7, 4, 1, 14, -3, 4, -23, 1, -7, -3, -3, -11, 99, 30, -2, 39, 0, 32, 1, 99, -11, 9, -18, 14, -15, 8],
    [15, -2, 28, -4, 26, 0, 18, 1, 99, -14, 1, -25, 0, -22, 3, -15, 4, 99, 0, 13, 3, 14, 0, 23, 99, -2, -12, 1, -13, 0, -20],
    [31, -1, 35, -1, 34, 2, 31, 2, 99, -23, 0, -27, 1, -24, 3, 99, 2, 23, 5, 24, 3, 27]];
  var CORE = [[1, -5, 6, -2, 24, -1, 24, 1, 5, 3, 2, 12, -1, 4, -18, 1, -18, -1, -4, -3], [3, -2, 17, -2, 17, 1, 3, 3, -12, 1, -12, -1]];
  var SPLASH = [
    [-2, -2, 3, -5.4, 9, -7, 15, -6, 11, -3.4, 13, -0.4, 8, 2.4, 2, 3.4],
    [1, -2.4, 8, -7.4, 17, -11, 27, -11.8, 33, -9.4, 25, -8.4, 18, -5.6, 14, -2, 12, 1.4, 8, 3.4, 3, 3, 99, 21, -2.6, 26, -4, 29, -1.6, 24, -0.4, 99, 17, 1.4, 21, 1.8, 20, 4, 17, 3.6],
    [13, -8, 21, -13, 30, -13.4, 37, -9.8, 28, -9, 21, -5.6, 15, -5, 99, 24, -2.6, 30, -3.4, 33, 0, 28, 2, 24, 0.6],
    [21, -13.4, 25, -14.6, 24, -11.4, 99, 31, -6.6, 36, -6.6, 34, -3.8, 99, 27, 6, 31, 7.4, 28, 9]];
  // a cloud of dust in three drawings: it swells, it is large (round heads: x, y, r; the shade, then the light on its upper left), it is torn (outlines)
  var PUFF = [[-5, -2.4, 3.4, 1, -4, 5, 7, -1.8, 2.8], [-10, -2.8, 4, -3, -6.4, 6, 5, -4.4, 5, 12, -2, 3]], TORN = [-17, -4, -16, -8, -12, -11, -8, -9, -11, -7, -13, -3, 99, -2, -14, 3, -18, 9, -15, 9, -11, 6, -13, 2, -12, 99, 11, -3, 16, -6, 19, -2, 15, 0], TURN = [0, 1, 1, 2, 2];
  var CROWN = [                              // water, thrown up
    [-4, 0, -5.5, -5, -2.4, -2.4, 0, -9, 2, -2.6, 5, -6, 4, 0],
    [-7, 0, -10.5, -9, -5, -4, -3, -14, 0, -5, 4, -17, 4.5, -5, 10, -10, 7, 0],
    [-8, 0, -6, -2, 6, -2, 8, 0, 99, -13, -11, -11, -13, -10, -9, 99, -5, -16, -3, -18, -2, -14, 99, 4, -20, 7, -21, 6, -16, 99, 11, -11, 14, -12, 13, -8],
    [-9, 0, -4, -1.4, 0, 0, 99, 3, 0, 6, -1.4, 9, 0, 99, -14, -5, -12, -6, -12, -2, 99, 6, -9, 8, -10, 8, -5]];
  var CHIP = [[-2, -1, 1, -2, 2, 1, -1, 1.4], [-1.4, -1.8, 1.4, -1.6, 1, 1.8, -1.2, 1.4], [-2.2, 0, 0, -1.8, 2.2, -0.4, 0.4, 1.8], [-2.4, -0.7, 2.2, -1, 2.4, 0.7, -2, 1]];
  var PANE = [                               // a pane that was the air in front of a guard: whole, then its pieces
    [-2, -29, 5, -13, 8, -2, 4, 12, 1, 26, -5, 11, -8, -3, -5, -15],
    [-3, -23, 5, -17, 0, -6, -6, -8, 99, 6, -15, 10, -4, 2, -2, 1, -5, 99, 9, -2, 8, 9, 2, 6, 2, 0, 99, 7, 11, 1, 21, -4, 10, 1, 8, 99, -6, 14, -9, 2, -2, 0, -1, 6],
    [0, -29, 9, -24, 4, -15, 99, 15, -17, 19, -6, 12, -8, 99, 19, 3, 16, 13, 11, 5, 99, 11, 20, 4, 28, 2, 18, 99, -6, 17, -10, 8, -4, 8],
    [6, -33, 11, -28, 6, -25, 99, 24, -18, 26, -10, 20, -12, 99, 28, 7, 24, 13, 21, 7, 99, 14, 28, 8, 31, 9, 24],
    [32, -18, 32, -13, 29, -16, 99, 34, 12, 31, 14, 31, 10, 99, 15, 34, 12, 34, 14, 30]];
  var GLASS = [[-2, -29, 1, -5, 1, 26, -5, 11, -8, -3, -5, -15], [-2, -20, 2, -16, -1, -9, 99, 8, 0, 6, 7, 3, 4, 99, 4, 12, 1, 17, -1, 11], [3, -26, 6, -23, 4, -18, 99, 17, 5, 15, 10, 13, 6], null, null];

  // The stroke of a blade, laid on like ink with a flat brush. TX, TY its outer edge in pixels, the point of the blade now first, UX, UY the way inwards, SP how fast it was there (0..1): that is how broad it is.
  // Four drawings of strips: [from, to, along it | outer, inner edge as parts of its breadth | 0 the move's own colour, 1 the light of the place, 2 its dark]. A blunt head, a hard dark inner edge, a dry tail in two or three strips;
  // then it comes apart, and the last is only crumbs. BROAD for a heavy blow, FINE for a light one, POINT for a thrust
  var TN = 48, TX = new Float32Array(TN), TY = new Float32Array(TN), UX = new Float32Array(TN), UY = new Float32Array(TN), SP = new Float32Array(TN);
  var BROAD = [[[0, 0.7, 0, 1, 0], [0.02, 0.66, 0.8, 1, 2], [0.04, 0.56, 0, 0.3, 1], [0.66, 0.86, 0, 0.3, 0], [0.68, 1, 0.44, 0.7, 0], [0.7, 0.8, 0.84, 1, 2]], [[0.06, 0.6, 0.04, 0.88, 0], [0.1, 0.36, 0.04, 0.3, 1], [0.12, 0.56, 0.72, 0.88, 2], [0.56, 0.78, 0.06, 0.3, 0], [0.62, 0.96, 0.48, 0.7, 0]],
      [[0.14, 0.4, 0.06, 0.36, 0], [0.3, 0.62, 0.56, 0.8, 0], [0.5, 0.78, 0.1, 0.3, 0], [0.72, 0.92, 0.5, 0.66, 2]], [[0.24, 0.31, 0.1, 0.42, 0], [0.42, 0.47, 0.6, 0.86, 2], [0.6, 0.68, 0.16, 0.36, 0], [0.84, 0.88, 0.5, 0.74, 2]]],
    FINE = [[[0, 0.76, 0, 1, 0], [0.03, 0.5, 0, 0.5, 1], [0.8, 1, 0, 0.5, 0]], [[0.08, 0.5, 0, 0.8, 0], [0.12, 0.3, 0, 0.4, 1], [0.58, 0.86, 0.1, 0.6, 0]], [[0.2, 0.42, 0.1, 0.6, 0], [0.6, 0.78, 0.1, 0.6, 2]], [[0.34, 0.4, 0, 0.6, 0], [0.66, 0.7, 0, 0.6, 2]]],
    POINT = [[[0, 0.62, 0, 0.5, 1], [0, 0.72, 0.5, 1, 0], [0.62, 0.9, 0, 0.4, 0], [0.74, 1, 0.6, 1, 2]], [[0.04, 0.3, 0.1, 0.5, 1], [0.04, 0.5, 0.5, 0.9, 0], [0.42, 0.7, 0, 0.36, 0], [0.62, 0.9, 0.6, 0.9, 2]], [[0.1, 0.26, 0.2, 0.6, 0], [0.4, 0.6, 0.5, 0.9, 0], [0.7, 0.84, 0.2, 0.5, 2]], [[0.14, 0.18, 0.3, 0.7, 0], [0.5, 0.54, 0.4, 0.9, 2]]];
  // the light and the dark of each place
  var PLAIN = [[B[4], N[2]], [B[4], N[2]], [S[4], T[1]], [B[4], D[1]], [S[4], T[1]], [B[4], Z[1]], [D[5], V[1]], [S[4], T[1]], [B[5], N[0]], [B[4], S[1]], [B[5], S[1]]].map(function (q) { return [0, pack(q[0]), pack(q[1])]; });
  function wide(k, n) { return SP[k] * M.min(1, (k + 0.7) / (n * 0.16)); }
  function stroke(kind, n, d, w, c) {
    var l = kind[d], k, i, a, b, q, u, in_, col = PLAIN[st0 ? st0.act : 1] || PLAIN[1]; if (!l || n < 4) return;
    for (i = 0; i < l.length; i++) {
      q = l[i]; a = M.round(q[0] * (n - 1)); b = M.max(a + 1, M.round(q[1] * (n - 1))); in_ = b - (b - a > 4 ? 2 : 0); nn = 0;      // the brush leaves the paper askew
      for (k = a; k <= b; k++) { u = w * wide(k, n) * q[2]; pt(TX[k] + UX[k] * u, TY[k] + UY[k] * u); }
      for (k = in_; k >= a; k--) { u = M.max(w * wide(k, n) * q[3], w * wide(k, n) * q[2] + C.sc); pt(TX[k] + UX[k] * u, TY[k] + UY[k] * u); }
      fill(q[4] ? col[q[4]] : c[3]);
    }
  }
  function straight(x, y, ca, sa, L, bow) {    // a path that is all but a line: from the point (x, y) back along (ca, sa), bent as an arm bends it
    var k, n = 24, u, v; for (k = 0; k < n; k++) { u = k / (n - 1); v = M.sin(u * PI) * bow; TX[k] = x - ca * L * u - sa * v; TY[k] = y - sa * L * u + ca * v; UX[k] = -sa; UY[k] = ca; SP[k] = u < 0.3 ? 0.4 + 2 * u : 1 - (u - 0.3) * 0.75; } return n;
  }
  function cut(q, st) {                      // a blow from someone whose steel is not to be seen
    var t = age(q), big = q.life > 0.16, d = M.floor(t * 30 + 0.2), n = 26, k, a, r = M.min(46, q.r) * C.sc, x = X(q.x), y = Y(q.y), sy = q.sy || 1, s = q.sw < 0 ? -1 : 1;
    if (d > 3) return;
    for (k = 0; k < n; k++) { a = q.ang + s * (0.95 - k / (n - 1) * (d ? 2.2 : 1.7)); SP[k] = k < n * 0.3 ? 0.6 + 1.3 * k / n : 1.12 - 0.75 * k / n; TX[k] = x + M.cos(a) * r; TY[k] = y + M.sin(a) * r * sy; UX[k] = -M.cos(a); UY[k] = -M.sin(a) * sy; }
    stroke(big ? BROAD : FINE, n, d, M.min(big ? 11 : 4, q.th * (big ? 1 : 0.7)) * C.sc, st.act === 8 ? mover(q.x, st) : OF[q.c1] || TONE.S);
  }
  // a straight cut or a thrust
  function lance(q) {
    var t = age(q), u = t / q.life, c = st0.act === 8 ? mover(q.x0, st0) : OF[q.c1] || TONE.S, d = M.min(3, u * 4 | 0), x = X(q.x0), y = Y(q.y0), dx = X(q.x1) - x, dy = Y(q.y1) - y, L = M.sqrt(dx * dx + dy * dy), w;
    if (u >= 1 || q.th <= 1 || L < 4 * C.sc) return; if (q.c1 === 22 && q.th === 3 && q.life < 0.08) return;                 // tink()'s old cross: clash() has a star for it
    dx /= L; dy /= L; w = M.min(6, q.th * 1.5) * C.sc; stroke(POINT, straight(X(q.x1) + dy * w * 0.5, Y(q.y1) - dx * w * 0.5, dx, dy, L, 0), d, w, c);
  }
  var OPEN = [4095, 4095, 0xdb7, 0x492];     // a ring: whole, whole and wider, broken, four last pieces
  function ringOf(q, st) {                   // only on the ground. A ring in the air is no thing that anybody has seen
    var t = age(q, 0.5), u = t / q.life, d = u * 4 | 0, c, r, A = act(st.act), low = q.sy < 0.5;
    if (u >= 1 || !low || A.bare) return; if (low && !A.water && q.r < 26) return;
    r = q.r * (0.34 + 0.22 * d) * C.sc; c = (q.col === 11 || q.col === 28) && !A.water ? A.dust : OF[q.col] || TONE.M;
    arcs(X(q.x), Y(q.y), r, r * 0.24, d < 1 && q.r > 40 && !A.water ? 2 * C.sc : C.sc, c[d < 2 ? 2 : 3], OPEN[d]);
  }
  // what flies up from the ground of the last three: ink off a stroke | cut grass; from polished parquet nothing. Three to five drawings, the biggest first
  var LEAF = [
    [[-12, 0, -3, -3, 3, -7, 1.6, -2, 7, 0, 99, 8, 0, 14, -3, 12, 0], [-15, 0, -7, -2, -2, -3, -4, 0, 99, 3, -5, 7, -8, 6, -4, 99, 10, 0, 19, -3, 16, 0], [-17, 0, -10, -2, -8, 0, 99, 13, -1, 21, -3, 18, 0], [-18, 0, -13, -1.2, -11, 0]],
    [[-5, 0, -7, -6, -4, -1, 99, -1, 0, 0, -8, 1.4, 0, 99, 4, 0, 8, -6, 6, 0], [-8, -5, -11, -10, -7, -7, 99, 0, -9, 1, -15, 2, -9, 99, 7, -5, 13, -9, 9, -4], [-13, -8, -9, -9, -9, -8, 99, 1, -13, 5, -15, 4, -12, 99, 12, -7, 17, -7, 14, -5], [-14, -3, -10, -4, -11, -2, 99, 5, -7, 9, -6, 6, -5], [6, -1, 10, -2, 9, 0]]];
  function leaf(q, x, y, d, s, flip) {
    var l = LEAF[q.leaf], z = s * 0.95; if (d >= l.length) return;
    key(l[d], x, y, flip, 0, z, z * flip, q.dust[d > (q.leaf === 1 ? 0 : 2) ? 4 : 2]);
  }
  function puff(x, y, d, s, flip, c) {       // one cloud at its d-th drawing
    var p, r, k = act(st0 ? st0.act : 1); if (k.clean) return; if (k.bare) { leaf(k, x, y, d, s, flip); return; }
    if (d > 4) return; k = TURN[d]; if (k > 1) { key(TORN, x, y, flip, 0, s * 0.9, s * flip * 0.9, c[4]); return; } p = PUFF[k];
    for (k = 0; k < p.length; k += 3) { r = p[k + 2] * s * C.sc; disc(x + p[k] * flip * s * C.sc, y + p[k + 1] * s * C.sc, r, r * 0.9, c[4]); }
    for (k = 0; k < p.length - 3; k += 3) { r = p[k + 2] * s * C.sc; disc(x + p[k] * flip * s * C.sc - r * 0.2, y + p[k + 1] * s * C.sc - r * 0.35, r * 0.72, r * 0.5, c[3]); }
  }
  function crown(x, y, d, s, flip, c) { if (d > 3) return; key(CROWN[d], x, y, flip, 0, s, flip * s, c[3]); if (d < 2) key(CROWN[d], x - C.sc, y, flip, 0, s * 0.5, flip * s * 0.66, c[1]); }
  function dust(p, st) {
    var A = act(st.act), k, d, x, n = 0, a = -999, b = a;
    for (k = 0; k < p.n && n < (A.few || 3); k++) if (p.t[k] < 0.36) { x = X(p.x[k]); if (x < -20 || x > W + 20 || !A.bare && (M.abs(x - a) < 24 * C.sc || M.abs(x - b) < 24 * C.sc)) continue; n++; b = a; a = x; d = p.t[k] / 0.072 | 0; if (d > 4) continue; if (A.water || A.wet) crown(x, Y(p.y[k] + 1), d, p.big[k] ? 1 : 0.6, k & 1 ? 1 : -1, A.dust); else puff(x, Y(p.y[k] - (A.up ? d * 4 : 0)), d, p.big[k] ? 1.3 : 0.85, k & 1 ? 1 : -1, A.dust); }
  }

  // ------------------------------------------------------------------ the shapes of a moment
  function star(e) {                         // two blades meet
    var d = M.floor(e.run * 30 + 0.2), x = X(e.x), y = Y(e.y), z = 0.55 + 0.4 * M.min(1.4, e.pw), a = e.n ? -PI / 2 + e.d * 0.5 : (e.d > 0 ? -0.62 : PI + 0.62) + (rn(1, e.seed) - 0.5) * 0.5, ca = M.cos(a), sa = M.sin(a), c = st0.act === 8 ? MINE : e.c === TONE.N ? TONE.E : e.c;
    if (d < 4) { if (e.pw >= 0.4 || d < 2) key(STAR[d], x, y, ca, sa, z, z, c[d < 2 ? 2 : 3]); if (d < 2) key(CORE[d], x, y, ca, sa, z, z, WHITE); }
  }
  function struck(e) {                       // steel that nobody has seen coming: one stroke along the blow
    var d = M.floor(e.run * 30 + 0.2), a = e.a === 9 ? e.a = R.Art.hit7 ? R.Art.hit7.way() : e.d > 0 ? 0 : PI : e.a, z = C.sc, L = (34 + 26 * e.pw) * z, w = (e.pw > 0.9 ? 9 : 4.5) * z, ca, sa; if (d > 3) return;
    ca = M.cos(a); sa = M.sin(a); stroke(e.c === TONE.F ? POINT : e.pw > 0.9 ? BROAD : FINE, straight(X(e.x) + ca * L * 0.4, Y(e.y) + sa * L * 0.4 - w * 0.4, ca, sa, L, 7 * z * e.d), d, w, e.c);
  }
  function plate(e) {                        // a guard that breaks
    var d = M.floor(e.run * 24 + 0.2), x = X(e.x - e.d * 9), y = Y(e.y - 2), c = TONE.G, k; if (d > 4) return;
    key(PANE[d], x, y, e.d, 0, 1, e.d, c[d < 1 ? 1 : d < 4 ? 2 : 3]); if (GLASS[d]) key(GLASS[d], x, y, e.d, 0, 1, e.d, c[0]);
    if (d === 0) { k = C.sc; seg(x - 6 * k * e.d, y - 10 * k, x + 2 * k * e.d, y - 2 * k, k, k, c[4]); seg(x + 2 * k * e.d, y - 2 * k, x + 8 * k * e.d, y + 5 * k, k, k, c[4]); seg(x + 2 * k * e.d, y - 2 * k, x - 3 * k * e.d, y + 12 * k, k, k, c[4]); }
  }
  // the same in the quiet field: nothing breaks. One wave goes out from the two through the grass, six drawings, each blade bowed the way it goes
  function ripple(e) {
    var d = M.floor(e.run * 13 + 0.1), z = C.sc, c = act(9).dust, k, s, x, y, h; if (d > 5) return;
    for (k = 0; k < 14; k++) { s = k & 1 ? 1 : -1; h = [5, 8, 10, 8, 6, 3][d] * (0.6 + 0.5 * rn(k, e.seed)) * z; x = X(e.x + s * (6 + d * 15 + k * 2.2)); y = Y(3 + k % 3 * 3); s *= h; seg(x, y, x + s * 0.4, y - h * 0.8, 2 * z, z, c[4]); seg(x + s * 0.4, y - h * 0.8, x + s * 1.2, y - h * 1.1, z, z, c[k % 3 ? 4 : 2]); }
  }
  // posture gone: light stands up out of the ground where he does. Half width at the floor and above, how far up it still hangs together
  var PW = [9, 13, 9, 5, 2.4, 1], PG = [0, 0, 0, 0.16, 0.34, 0.55];
  function pillar(e) {
    var d = M.floor(e.run * 15 + 0.1), x = X(e.x), f = Y(2), c = st0.act === 8 ? e.him ? MINE : HIS : e.him ? TONE.N : TONE.S, z = C.sc, w, k, r, up; if (d > 5) return;
    w = PW[d] * z; up = f * (1 - PG[d]);
    nn = 0; pt(x - w - 5 * z * (d < 3 ? 1 : 0), f); pt(x - w, f - 9 * z); pt(x - w * 0.7, up * 0.4); pt(x - w * 0.86, f - up); pt(x + w * 0.5, f - up - 6 * z); pt(x + w * 0.8, up * 0.5); pt(x + w, f - 8 * z); pt(x + w + 5 * z * (d < 3 ? 1 : 0), f); fill(c[d < 2 ? 2 : 3]);
    if (d < 4) { w *= 0.5; nn = 0; pt(x - w, f); pt(x - w * 0.7, up * 0.6); pt(x - w * 0.9, 0); pt(x + w * 0.8, 0); pt(x + w * 0.6, up * 0.4); pt(x + w, f); fill(d < 3 ? WHITE : c[1]); }
    for (k = 0; k < 6; k++) { r = (k - 2.5) * 0.4 + PI / 2; w = d < 2 ? 1 : 2; if (d > 3 && k & 1) continue; seg(x + M.cos(r) * (10 + d * 4) * z * 1.4, f + M.sin(r) * (6 + d * 2) * z * 0.5, x + M.cos(r) * (22 + d * 7) * z * 1.4, f + M.sin(r) * (12 + d * 4) * z * 0.5, (d < 2 ? 2 : 1) * z, z, c[d < 2 ? 1 : 3]); }
  }
  // the first sword has learnt this blow: one spark of its colour stands behind it, sheds its points and is gone
  var KNOWN = [[0, -30, 4, -7, 14, 0, 4, 7, 0, 24, -4, 7, -14, 0, -4, -7], [0, -34, 3, -12, 9, 0, 3, 11, 0, 28, -3, 11, -9, 0, -3, -12], [0, -36, 3, -28, 0, -18, -3, -28, 99, 0, 17, 3, 24, 0, 30, -3, 24], [0, -37, 2, -32, 0, -27, -2, -32]];
  function known(e) {
    var d = M.floor(e.run * 15 + 0.1), c = st0.act === 8 ? HIS : e.c === TONE.N ? TONE.M : e.c; if (d > 3) return;
    key(KNOWN[d], X(NOW.x), Y(NOW.y), 1, 0, 1, 1, c[d < 1 ? 1 : d < 3 ? 2 : 3]);
  }
  // blood: one splash, then a few heavy drops
  var BLACK = [INV, INV, INV, INV];          // what runs out of him in the eighth is ink
  function gore(e, ground) {
    var t = on2(e.lie), s = e.seed, d, k, a, v, x, y, w, A = act(e.act), n = A.bare ? 2 : 3 + M.min(3, e.n / 6 | 0), sp = e.spd * 1.8, z = C.sc, h, BL = e.ink ? BLACK : BLOOD; if (A.still) { e.on = false; return; }
    if (t > (A.water ? 1.6 : 9)) { e.on = false; return; }
    if (e.run < e.wait) return;
    if (!ground) { d = M.floor((e.run - e.wait) * 24 + 0.2); if (d < 4) { v = 0.5 + M.min(0.55, e.n * 0.035); a = M.cos(e.dir) < 0 ? -1 : 1; x = X(e.x); y = Y(e.y); key(SPLASH[d], x, y + z, M.cos(e.dir), M.sin(e.dir), v, v * a, BL[2]); key(SPLASH[d], x, y, M.cos(e.dir), M.sin(e.dir), v, v * a * 0.8, BL[d < 2 ? 0 : 1]); } }
    if (!A.clean) for (k = 0; k < n; k++) {
      w = rn(k, s + 24); a = e.dir + (rn(k, s + 20) - 0.5) * e.spread; v = sp * (50 + 100 * rn(k, s + 21)); h = 1 + rn(k, s + 22) * 12; ball(e.x, e.y + (rn(k, s + 23) - 0.5) * 8, M.cos(a) * v, M.sin(a) * v, 560, t, h, 0);
      x = X(ax_); y = Y(ay_); if (x < -9 || x > W + 9) continue;
      if (!down) { if (!ground && t > 0.05) { a = 0.018; seg(x - avx * a * z, y - avy * a * z, x, y, z, (w > 0.5 ? 3 : 2) * z, BL[1]); } }
      else if (ground) {
        if (A.water) { d = down / 0.18 | 0; if (d < 4) arcs(x, y, 3 + 4 * d, 1 + d, 1, BL[d < 2 ? 0 : 1], OPEN[d]); }
        else { a = t > 8 ? 0.5 : 1; w = M.max(1, M.round((1.4 + 3.4 * w * w) * (0.7 + h * 0.05) * a)); hs(M.round(x) - w, M.round(x) + w + 1, M.round(y), BL[3]); if (w > 2) { hs(M.round(x) - w + 1, M.round(x) + w + 1, M.round(y) + 1, BL[3]); hs(M.round(x) - w + 2, M.round(x) + 1, M.round(y), BL[2]); } }
      } else if (down < 0.07) { box(x - 3 * z, y - 2 * z, M.round(2 * z), M.round(z), BL[1]); box(x + 2 * z, y - 2 * z, M.round(2 * z), M.round(z), BL[1]); }
    }
  }
  function chip(x, y, k, s, c1, c2) { var d = CHIP[k & 3]; if (s * C.sc < 0.9) s = 0.9 / C.sc; key(d, x, y, 1, 0, s, s, c2); key(d, x - 0.4 * s * C.sc, y - 0.6 * s * C.sc, 1, 0, s * 0.7, s * 0.6, c1); }      // a splinter: its lit face on its dark one
  function chips(e, n, c1, c2, sp, up, spread, life0) {
    var k, s = e.seed + 90, t = on2(e.lie), a, v, u; if (act(e.act).clean) return; if (act(e.act).bare) n = M.min(n, 3);
    for (k = 0; k < n; k++) {
      u = life0 * (0.7 + 0.6 * rn(k, s + 6)); if (t > u) continue; a = up + (rn(k, s) - 0.5) * spread; v = sp * (0.5 + 0.8 * rn(k, s + 1)); ball(e.x, e.y + (rn(k, s + 8) - 0.5) * 12, M.cos(a) * v, M.sin(a) * v - 25, 400, t, 1 + 9 * rn(k, s + 2), 0.34);
      if (down && act(e.act).bare) continue; chip(X(ax_), Y(ay_), down ? 3 : k + (t * 15 | 0), (0.8 + 0.8 * rn(k, s + 3)) * (t > u - 0.1 ? 0.6 : 1), c1, c2);
    }
  }
  function goldDrops(e, n) {                 // he is mended with it: one or two, never a shower
    var k, s = e.seed + 170, t = on2(e.lie), a, v, l; if (act(e.act).bare) return;
    for (k = 0; k < n; k++) { l = 0.6 + 0.5 * rn(k, s); if (t > l) continue; a = (e.d > 0 ? -0.6 : PI + 0.6) + (rn(k, s + 1) - 0.5) * (n > 3 ? 4 : 1.6); v = 90 + 120 * rn(k, s + 2); ball(e.x, e.y - 4, M.cos(a) * v, M.sin(a) * v, 360, t, 1 + 9 * rn(k, s + 3), 0.2); box(X(ax_) - 1, Y(ay_), M.round(2 * C.sc), M.round((down ? 1 : 2) * C.sc), TONE.N[t < l * 0.6 ? 2 : 3]); }
  }
  function motes(e) {                        // ash, embers: small squares that lose a side, then the other
    if (act(e.act).bare) return; var ember = e.k === 'ember', n = M.min(3, M.ceil(e.n * 0.5)), k, s = e.seed, t = on2(e.lie), l, a, v, f, h, c = ember ? TONE.E : act(e.act).dust, z = C.sc;
    for (k = 0; k < n; k++) {
      l = 0.35 + 0.3 * rn(k, s); if (t > l) continue; a = e.dir + (rn(k, s + 1) - 0.5) * e.spread; v = e.spd * (24 + 60 * rn(k, s + 2)); f = (1 - M.exp(-2.6 * t)) / 2.6; h = t / l;
      box(X(e.x + (rn(k, s + 3) - 0.5) * 14 + M.cos(a) * v * f), Y(M.min(1, e.y + (rn(k, s + 4) - 0.5) * 24 + M.sin(a) * v * f - (ember || e.act === 3 ? 26 : 8) * t)), M.round((h < 0.45 && k & 1 ? 3 : 2) * z), M.round((h < 0.45 ? k & 1 ? 3 : 2 : h < 0.8 ? 2 : 1) * z), c[h < 0.3 ? 1 : h < 0.65 ? 2 : 4]);
    }
  }
  function cloud(e) {                        // burst('dust')
    var c = act(e.act), d = e.lie / 0.1 | 0, k, n = e.n > 4 ? 2 : 1, x, y; if (d > 4) return; if (c.bare) n = M.min(n, 2);
    for (k = 0; k < n; k++) { x = X(e.x + M.cos(e.dir) * d * 4 + (k - (n - 1) / 2) * 22); y = Y(e.y + M.sin(e.dir) * d * 1.5 * (k & 1 ? 1.6 : 1)); if (c.water || c.wet) crown(x, y, d, 0.7, k & 1 ? 1 : -1, c.dust); else puff(x, y, d, 0.8 + 0.3 * (k & 1), k & 1 ? 1 : -1, c.dust); }
  }

  // ------------------------------------------------------------------ things that lie about
  function prop(q) {
    var x = X(q.x), y = Y(q.y), a, ca, sa, k, w, c, o, z = C.sc;
    if (q.kind === 'sword') {
      o = q.stuck ? 1 : 5.5; ca = M.cos(q.a) * z; sa = M.sin(q.a) * z; c = TONE.G;
      seg(x - ca * (1 - o), y - sa * (1 - o), x - ca * (10 - o), y - sa * (10 - o), z, 2 * z, c[1]); seg(x - ca * (3 - o), y - sa * (3 - o) + z, x - ca * (10 - o), y - sa * (10 - o) + z, z, z, c[4]);
      seg(x - ca * (10 - o) - sa * 2, y - sa * (10 - o) + ca * 2, x - ca * (10 - o) + sa * 2, y - sa * (10 - o) - ca * 2, z, z, TONE.N[4]); seg(x - ca * (11 - o), y - sa * (11 - o), x - ca * (13 - o), y - sa * (13 - o), z, z, TONE.D[4]);
    } else if (q.kind === 'rope') {
      for (k = M.round(y); k >= 0; k--) { w = M.round(x + M.sin(k * 0.04 + q.t) * 0.8); a = (k >> 1) & 1; hs(w - 1, w + 2, k, pack(D[a ? 3 : 4])); }
    } else if (q.kind === 'coin') {
      w = q.gd > 0 ? 1 : M.abs(M.cos(on2(q.t) * (q.va || 9))); c = TONE.N; disc(x, y, M.max(1, 7.5 * w * z) + 1, 8 * z, INK); disc(x, y, M.max(1, 7.5 * w * z), 7.5 * z, c[3]); if (w > 0.2) { disc(x, y, 6 * w * z, 6 * z, c[4]); if (w > 0.75) seg(x - 5 * z * w, y - 1 * z, x - 2 * z * w, y - 5 * z, z, z, c[1]); }
    } else {                                 // his mask, whole but for the seam
      y -= 5 * z; disc(x, y, 4.6 * z, 5.6 * z, INK); disc(x, y, 3.8 * z, 4.8 * z, pack(B[3])); disc(x - z, y - z, 2.6 * z, 3.4 * z, pack(B[4])); box(x - 3 * z, y - z, M.round(2 * z), M.round(z), INK); box(x + 1 * z, y - z, M.round(2 * z), M.round(z), INK); seg(x + 2 * z, y - 5 * z, x + z, y + 3 * z, z, z, TONE.N[3]);
    }
  }

  // ------------------------------------------------------------------ over the bodies: painted when the camera is known, from R.Lens7.show()
  var mirror = 0, st0 = null, pool0 = null, fr0 = 0;
  function front(g, pool, ox, fy, st, frozenN) {
    var k, q, H7 = R.Art.hit7, o = R.Lens7.over;
    tick(st, frozenN); st0 = st; if (st.act > 7 && !act(st.act).loose) st.fx.clear();      // the one-pixel sparks of the older fights stay out of the last three
    pool0 = pool; fr0 = frozenN; o.paint = above; mirror = act(st.act).water ? 1 : 0;
    if (H7 && H7.shades && H7.shades(g, ox, fy)) o.top = true;
    for (k = 0; k < pool.props.length; k++) { q = pool.props[k]; if (q.on && q.kind === 'coin' && q.move && (q.gd > 0 || M.abs(M.cos(on2(q.t) * (q.va || 9))) > 0.75)) R.Art.sprite(g, 'mini_' + q.move, M.round(q.x - ox) - 3, M.round(fy + q.y) - 3); }
  }
  function above(V, o) {
    var k, q, e, st = st0, pool = pool0, A = act(st.act), H7 = R.Art.hit7, one = false, met = false;      // one: there is a shape of this blow already, so no second
    WS = WASH[st.act] || null; sheet(V, o);
    if (since > 0.2) dust(pool.dust, st);      // one shape a blow: dust and rings wait until the bodies part
    if (since > 0.2) for (k = 0; k < pool.rings.length; k++) { q = pool.rings[k]; if (q.t < q.life) ringOf(q, st); }
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on) continue;
      if (e.lie > 2) { e.on = false; continue; } if (e.run < e.wait) continue;
      if (e.k === 'dust') cloud(e); else if (e.k === 'ash' || e.k === 'ember') motes(e);
      else if (e.k === 'shard') chips(e, M.min(4, e.n), pack(A.chip[0]), pack(A.chip[1]), 115 * e.spd, e.dir, e.spread, 0.7);
      else if (e.k === 'hit' && e.him && e.run > 0.07) { if (e.pw >= 0.9) { chips(e, 2, pack(A.chip[0]), pack(A.chip[1]), 130, e.d > 0 ? -0.5 : PI + 0.5, 1.9, 0.8); goldDrops(e, e.pw >= 1.3 ? 2 : 1); } }
      else if (e.k === 'posture' && e.him) goldDrops(e, 7);
    }
    for (k = 0; k < BN; k++) if (bv[k].on) gore(bv[k], false);
    for (k = 0; k < EN; k++) if (ev[k].on && ev[k].k === 'clash' && ev[k].pw >= 0.5 && ev[k].run < 0.13) met = one = true;      // while the star of two blades stands, no crescent beside it
    for (k = 0; k < pool.slashes.length; k++) { q = pool.slashes[k]; if (q.t >= 0.3) continue; if (q._o === undefined || q.t < q._s) q._o = H7 && H7.owns ? H7.owns(q.x) : false; q._s = q.t; if (!q._o && !met) { cut(q, st); one = true; } }      // a body with steel in its hand draws its own (hit7.js, trail)
    for (k = 0; k < pool.lines.length; k++) { q = pool.lines[k]; if (q.t < q.life && (q.life > 0.2 || since > 0.05)) { lance(q); if (q.th > 2) one = true; } }
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on) continue; if (e.k === 'clash') star(e); else if (e.k === 'hit') { if (!one && e.n >= 0 && !(H7 && H7.drew())) struck(e); } else if (e.k === 'broke') { if (e.act === 9) ripple(e); else plate(e); } else if (e.k === 'posture') pillar(e); else if (e.k === 'resist') known(e); }
    for (k = 0; k < pool.props.length; k++) if (pool.props[k].on) prop(pool.props[k]);
    if (H7) H7.over(met);
    tidy(); if (mirror) water(); WS = null;
  }
  function water() {                         // the still water has it too, in every second row
    var f = M.round(Y(1)), y, t, x, k, b; if (f >= BH || f <= 0) return;
    for (y = f; y < BH; y += 2) { t = f - M.round((y - f) / 0.62); if (t < Y0) break; for (x = X0, k = y * W + x, b = t * W + x; x <= X1; x++, k++, b++) if (U[b] && !U[k]) U[k] = U[b]; }
  }

  // ------------------------------------------------------------------ under the bodies
  function floor(g, pool, ox, fy, st) {
    var k, q, x, y, w, a;
    if (!st.room7) R.Lens7.place(st.act < 8);
    WS = WASH[st.act] || null; st0 = st; open(g.canvas.height / 2, ox, fy); if (R.Art.hit7) R.Art.hit7.under();
    for (k = 0; k < pool.scars.length; k++) { q = pool.scars[k]; if (q.t >= 14 || act(st.act).bare) continue;
      x = X(q.x); w = q.w * (q.t > 13 ? 0.4 : q.t > 12 ? 0.7 : 1); y = Y(3); if (x > W || x + w < 0) continue;
      seg(x, y, x + w * 0.4, y + q.d, 1, 2, INK); seg(x + w * 0.4, y + q.d, x + w, y, 2, 1, INK); if (w > 12) seg(x + w * 0.5, y, x + w * 0.5 + 5 * q.d, y + 4, 1, 1, INK);
    }
    for (k = 0; k < BN; k++) if (bv[k].on) gore(bv[k], true);
    WS = null; flush(g);
  }

  // Afterimages: at most two behind a body, flat and dark. The near one is whole; the far one is what is left when it is cut thinner from both sides.
  var PICK = [-1, -1, -1, -1];
  function ghosts(g, list, ox, fy, draw) {
    var h = g.canvas.height / 2, k, j, q, u, a, t, best, bar, H7 = R.Art.hit7, lone = since < 0.05 || (H7 && H7.lone ? H7.lone() : false);
    if (lone || act(st0 ? st0.act : 1).bare) return;
    for (j = 0; j < 4; j++) {
      best = 9; PICK[j] = -1;                // two of a trail: the one that has just come loose and one further back; of the single ones (a leap out of the picture) the two youngest
      for (k = 0; k < list.length; k++) {
        q = list[k]; if (!(q.life > 0)) continue; t = q.l0 - q.life; if (j < 2 ? q.l0 > 0.165 || t < (j ? 0.07 : 0.024) || t >= (j ? 0.096 : 0.05) : q.l0 <= 0.165 || j === 3 && k === PICK[2]) continue;
        u = t; if (u < best) { best = u; PICK[j] = k; }
      }
    }
    for (j = 3; j >= 0; j--) {
      if (PICK[j] < 0) continue; q = list[PICK[j]]; u = j < 2 ? (j ? 0.5 : 0) : (q.l0 - q.life) / 0.19; bar = u < 0.3 ? 0 : u < 0.6 ? 2 : 4; if (u > 0.9) continue;
      if (!sc || sc.height !== h * 2) { sc = document.createElement('canvas'); sc.width = W * 2; sc.height = h * 2; sg = sc.getContext('2d'); }
      a = (OF[q.col] || TONE.O); t = a === TONE.M ? R7.steel[2] : a === TONE.D || a === TONE.O ? D[1] : a === TONE.S ? K[1] : a === TONE.F ? V[1] : a === TONE.G ? N[2] : a === TONE.N ? D[1] : N[1];
      if (q.snap && q.snap.at && q.snap.at.raw) { shade(g, q.snap.at, q.x - ox, fy + q.y, h * 2, pack(t), bar * 2); continue; }
      sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, W * 2, h * 2); sg.setTransform(2, 0, 0, 2, 0, 0); sg.imageSmoothingEnabled = false;
      draw(sg, q.def, q.who, q.clip, q.f, q.flip, q.col, 0, q.x - ox, fy + q.y, q.snap);
      sg.globalCompositeOperation = 'source-in'; sg.fillStyle = P.hex[t]; sg.fillRect(0, 0, W, h); sg.globalCompositeOperation = 'source-over';
      if (bar) { sg.globalCompositeOperation = 'destination-in'; sg.drawImage(sc, bar, 0, W, h); sg.drawImage(sc, -2 * bar, 0, W, h); sg.globalCompositeOperation = 'source-over'; }      // cut thinner from both sides
      g.drawImage(sc, 0, 0, W, h);
    }
  }

  // The same from the pixels of the body themselves (snap7 in rig7.js), without a second canvas: a fine pixel stays if the body is there, b before it, b and 2 b behind it
  var hc = null, hx = null, hi = null, HU = null, HW = 0, HH = 0, GX = new Int16Array(W * 2 + 40);
  function shade(g, o, x, y, H2, c, b) {
    var d = o.d, W2 = W * 2, RX = R.Rig7.X0, RY = R.Rig7.Y0, w = o.w, h = o.h, raw = o.raw, fl = o.dir < 0, kx = M.round(x * 2) + (o.left - RX) * 2 / d, ky = M.round(y * 2) + (o.ry0 - RY) * 2 / d, x0, x1, y0, y1, X, Y, n, m, j, k, v;
    x0 = M.max(0, M.ceil(kx - 0.5)); x1 = M.min(W2 - 1, M.ceil(kx + w * 2 / d - 0.5) - 1); y0 = M.max(0, M.ceil(ky - 0.5)); y1 = M.min(H2 - 1, M.ceil(ky + h * 2 / d - 0.5) - 1);
    if (b) { x0 = M.max(x0, b); x1 = M.min(x1, W2 - 2 * b - 1); } n = x1 - x0 + 1; m = y1 - y0 + 1; if (n < 1 || m < 1) return;
    if (!hc || n > HW || m > HH) { HW = M.max(HW, n + 40 & ~7, 200); HH = M.max(HH, m + 40 & ~7, 240); hc = document.createElement('canvas'); hc.width = HW; hc.height = HH; hx = hc.getContext('2d'); hi = hx.createImageData(HW, HH); HU = new Uint32Array(hi.data.buffer); }
    for (X = 0; X < n + 2 * b + b; X++) { v = M.floor((x0 - b + X + 0.5 - kx) * d / 2); GX[X] = v < 0 || v >= w ? -1 : fl ? w - 1 - v : v; }      // the column of the body under each fine column, from b before the first
    for (Y = 0; Y < m; Y++) {
      v = M.floor((y0 + Y + 0.5 - ky) * d / 2); v = (v < 0 ? 0 : v >= h ? h - 1 : v) * w; k = Y * HW;
      if (!b) for (X = 0; X < n; X++) { j = GX[X]; HU[k++] = j >= 0 && raw[v + j] ? c : 0; }
      else for (X = 0; X < n; X++) HU[k++] = (j = GX[X + b]) >= 0 && raw[v + j] && (j = GX[X]) >= 0 && raw[v + j] && (j = GX[X + 2 * b]) >= 0 && raw[v + j] && (j = GX[X + 3 * b]) >= 0 && raw[v + j] ? c : 0;
    }
    hx.putImageData(hi, 0, 0, 0, 0, n, m); g.drawImage(hc, 0, 0, n, m, x0 / 2, y0 / 2, n / 2, m / 2);
  }

  // the stage's own impact frame, where the drawings of hit7.js are not asked: two bodies on one colour
  var last = { c: TONE.S, d: 1, x: 90, y: -24 };
  function field(g, sil, h, ox, fy) {
    var c = last.c, him; if (sil.bg !== 1) { sil.e = 0; return; }
    if (!sil.f || sil.a !== sil.b || sil.a !== sil.f) { him = sil.a === 19 || sil.a === 31; sil.f = sil.a = sil.b = him ? 10 : 1; sil.e = him ? 1 : 23; }
    g.fillStyle = P.hex[sil.f === 10 ? Q[0] : c === TONE.G ? N[4] : c === TONE.F ? V[2] : K[3]]; g.fillRect(0, 0, W, h);
  }

  // ------------------------------------------------------------------ light. A blow lights the two bodies hard for two or three frames; the place answers with one step up its own colours, in a flat patch at their feet
  function lamp3(c) { return c === TONE.S || c === TONE.B ? K[5] : c === TONE.G ? S[4] : c === TONE.F ? V[4] : c === TONE.W ? H[3] : c === TONE.M ? B[4] : TONE.E === c ? E[4] : G[4]; }
  function lights(pool, ox, fy, st, frozenN) {
    var L = R.Lens7, q = L.look, k, u, e, n = 0, d;
    q.camX = ox; q.fogY = fy; if (act(st.act).bare) q.dim = 0; if (R.Art.hit7) R.Art.hit7.lights(ox, fy, frozenN); if (q.flat === 1 || act(st.act).bare) return;      // hit7.js: a drawing stands where the scene was. And the last three have no lamps: ink and paper, dusk, daylight
    for (k = 0; k < EN && n < 2; k++) { e = ev[k]; if (!e.on) continue; u = e.run; d = u < 0.05 ? 1 : 0.5;
      if (e.k === 'clash' && u < 0.09) { n++; L.light(e.x - ox, fy + e.y, 52 + 26 * e.pw, (0.7 + 0.5 * e.pw) * d, E[4], true, 0); }
      else if (e.k === 'hit' && u < 0.09) { n++; L.light(e.x - ox, fy + e.y, 60, 0.9 * d, lamp3(e.c), true, 0); }
      else if (e.k === 'resist' && u < 0.3) { n++; L.light(e.x - ox, fy + e.y - 8, 90, u < 0.1 ? 1.3 : 0.6, lamp3(e.c), true, 0); }
      else if (e.k === 'posture' && u < 0.36) { n++; L.light(e.x - ox, fy + e.y, 130, u < 0.14 ? 1.5 : 0.7, e.him ? G[4] : K[5], true, 0); if (u < 0.2) { q.pop = Math.max(q.pop, 0.8); q.popX = e.x - ox; q.popY = fy + 4; q.popR = 74; } if (u < 0.3) L.wave(e.x - ox, fy + e.y, 6 + 340 * on2(u), 16, 5 * (1 - u / 0.3)); }
      else if (e.k === 'broke' && u < 0.12) { n++; L.light(e.x - ox, fy + e.y, 80, 1.1 * d, S[4], true, 0); }
    }
  }

  // ------------------------------------------------------------------ the six swords he was killed with: no wheel, no ring. They hang in the air above and behind
  // him in a fixed arc.
  // Three sizes, each set by hand (HANG): 2 grip, 3 guard, 4 dark, 5 middle, 6 light; the outline is added. S a sabre, G a slab with a chisel's end, F lightning, B a hook. Nothing here is turned or scaled.
  // One that is thrown, falls or comes back is drawn as an outline (BLADE) in the sixteen directions that make even steps.
  var KINDS = ['S', 'G', 'F', 'B'], DIR = [0, 0.46365, 0.7854, 1.10715], TEX = [], TS = 72, TC = 36;
  var BLADE = {                              // u along the blade from the grip, v across: the whole of it, its light part, its dark part
    S: [[3.5, -1.6, 15, -2.6, 23, -4.4, 20, 0.4, 16.4, 2.6, 10, 2.4, 3.5, 1.6], [5, 0.6, 10, 1.2, 15.6, 1, 19, -1, 23, -4.4, 20, 0.4, 16.4, 2.6, 10, 2.4, 5, 1.8], [3.5, -1.6, 15, -2.6, 19, -3.4, 14, -1.4, 3.5, -0.6]],
    G: [[3.5, -3, 17.4, -3, 20.6, 0.4, 17.4, 3, 3.5, 3], [4.6, 1, 18, 1, 17.4, 3, 4.6, 3], [3.5, -3, 16, -3, 16, -1.4, 3.5, -1.4]],
    F: [[3.5, -1.4, 8.4, 0.8, 12, -3.2, 16, -0.2, 22, -3, 16.6, 3, 12.4, 0.4, 8.8, 4, 3.5, 1.4], [4, 0.6, 8.8, 2.4, 12.2, -1.2, 16.3, 1.6, 21, -2.2, 16.6, 3, 12.4, 0.4, 8.8, 4, 3.5, 1.4], [3.5, -1.4, 8.4, 0.8, 8.4, 1.8, 3.5, 0]],
    B: [[3.5, -1.4, 11, -1.8, 17, -4, 20, -1, 19, 4.4, 14, 7.6, 16.4, 3, 14.6, 0.6, 10, 1.6, 3.5, 1.4], [13, 0, 17, -0.6, 18.4, 2, 16, 5.4, 14, 7.6, 16.4, 3, 14.6, 0.6], [3.5, -1.4, 11, -1.8, 16, -3.6, 11, -0.6, 3.5, -0.4]]
  };
  function blade(kind, big, dir) {           // 1 outline, 2 grip, 3 guard, 4 5 6 dark, middle, light
    var id = (kind * 2 + big) * 16 + dir, t = TEX[id], a, ca, sa, z, d, n, x, y, k, U1, BH1; if (t) return t;
    t = TEX[id] = new Uint8Array(TS * TS); d = new Uint32Array(TS * TS); U1 = U; BH1 = BH; x = X0; y = X1; n = Y0; k = Y1; z = C.sc;
    a = DIR[dir & 3] + (dir >> 2) * PI / 2; ca = M.cos(a); sa = M.sin(a); U = PAD; PAD.fill(0); BH = TS; C.sc = 1;
    seg(TC - ca * 2, TC - sa * 2, TC + ca * 3, TC + sa * 3, 2, 2, 2); a = BLADE[KINDS[kind]]; dir = big ? 1.22 : 1; key(a[0], TC, TC, ca, sa, dir, dir, 5); key(a[2], TC, TC, ca, sa, dir, dir, 4); key(a[1], TC, TC, ca, sa, dir, dir, 6);
    a = kind === 1 ? 4.4 : 3.4; seg(TC + ca * 3 - sa * a, TC + sa * 3 + ca * a, TC + ca * 3 + sa * a, TC + sa * 3 - ca * a, 1, 1, 3);
    U = U1; BH = BH1; C.sc = z; X0 = x; X1 = y; Y0 = n; Y1 = k;
    for (y = 0; y < TS; y++) for (x = 0; x < TS; x++) t[y * TS + x] = PAD[y * W + x];
    for (y = 1; y < TS - 1; y++) for (x = 1, k = y * TS + 1; x < TS - 1; x++, k++) if (!t[k] && (t[k - 1] > 1 || t[k + 1] > 1 || t[k - TS] > 1 || t[k + TS] > 1)) t[k] = 1;
    return t;
  }
  var PAD = new Uint32Array(W * TS);
  function quiet(i) { return ((pack(i) & 0xffffff) | 0xf4000000) >>> 0; }      // just short of solid: lens7.js knows by it that no lamp falls on this
  function six2(l, f) { return new Uint32Array([0, f(l[0]), f(l[1]), f(l[2]), f(l[3]), f(l[4]), f(l[5])]); }
  var DEAD = six2([N[0], N[0], N[1], N[0], N[1], N[1]], quiet), LOST = six2([N[0], Q[1], Q[2], Q[1], Q[2], Q[3]], quiet), LUT = {
    S: [six2([N[0], D[1], Z[2], K[1], K[2], K[3]], quiet), six2([N[0], D[1], Z[3], K[2], K[4], B[4]], quiet), six2([N[0], D[2], Z[4], K[4], K[5], B[5]], quiet)],
    G: [six2([N[0], D[1], Z[2], N[1], N[2], N[4]], quiet), six2([N[0], D[1], Z[3], N[3], N[4], S[5]], quiet), six2([N[0], D[2], Z[4], N[4], S[4], S[5]], quiet)],
    F: [six2([N[0], D[1], Z[2], V[1], V[2], V[3]], quiet), six2([N[0], D[1], Z[3], V[2], V[3], B[4]], quiet), six2([N[0], D[2], Z[4], V[3], V[4], B[5]], quiet)],
    B: [six2([N[0], D[1], Z[2], K[0], K[1], K[1]], quiet), six2([N[0], D[1], Z[3], K[1], K[2], K[4]], quiet), six2([N[0], D[2], Z[4], K[3], K[4], B[5]], quiet)]
  };
  function setBlade(t, lut, x, y, lim) {
    var i, j, c, x0 = M.round(x) - TC, y0 = M.round(y) - TC, o; if (x0 > W || x0 < -TS) return;
    for (j = M.max(0, -y0); j < TS && y0 + j < BH && y0 + j <= lim; j++) for (i = M.max(0, -x0), o = j * TS + i; i < TS && x0 + i < W; i++, o++) if ((c = t[o])) hs(x0 + i, x0 + i + 1, y0 + j, lut[c]);
  }
  function dirOf(a) { a = a / (2 * PI); a = (a - M.floor(a)) * 4; var q = a | 0, r = (a - q) * PI / 2; return ((q * 4 + (r < 0.2318 ? 0 : r < 0.6245 ? 1 : r < 0.9463 ? 2 : r < 1.339 ? 3 : 4)) & 15); }
  function angOf(d) { return DIR[d & 3] + (d >> 2) * PI / 2; }
  var solidL = new Uint32Array(7), KI = { S: 0, G: 1, F: 2, B: 3 }, WY = 0;
  var HANG = {
    S: [['..22..', '..22..', '333333', '..456.', '..456.', '..456.', '..456.', '..456.', '..456.', '..456.', '.456..', '.456..', '.456..', '.456..', '456...', '456...', '46....', '4.....'],
      ['..2..', '..2..', '33333', '.456.', '.456.', '.456.', '.456.', '.456.', '.456.', '456..', '456..', '456..', '46...', '4....'],
      ['..2..', '..2..', '.333.', '..55.', '..55.', '..55.', '.555.', '.55..', '555..', '55...']],
    G: [['..22..', '..22..', '333333', '.4556.', '.4556.', '.4556.', '.4556.', '.4556.', '.4556.', '.4556.', '.4556.', '.4556.', '.4556.', '.4556.', '.4556.', '.4556.', '.456..', '.46...'],
      ['..2..', '..2..', '33333', '.456.', '.456.', '.456.', '.456.', '.456.', '.456.', '.456.', '.456.', '.456.', '.45..', '.4...'],
      ['..2..', '..2..', '33333', '.555.', '.555.', '.555.', '.555.', '.555.', '.55..', '.5...']],
    F: [['..22..', '..22..', '333333', '..456.', '..456.', '.456..', '.456..', '456...', '.456..', '.456..', '..456.', '..456.', '.456..', '.456..', '456...', '.456..', '.46...', '.4....'],
      ['..2..', '..2..', '.333.', '.456.', '.456.', '456..', '456..', '.456.', '..456', '..456', '.456.', '456..', '.46..', '.4...'],
      ['..2..', '..2..', '.333.', '.55..', '..55.', '...55', '..55.', '.55..', '..55.', '..5..']],
    B: [['...22..', '...22..', '.333333', '...456.', '...456.', '...456.', '...456.', '...456.', '...456.', '...456.', '...456.', '...456.', '4..456.', '45.456.', '455556.', '.4556..'],
      ['...2..', '...2..', '..333.', '..456.', '..456.', '..456.', '..456.', '..456.', '..456.', '4..56.', '45.56.', '45556.', '.455..'],
      ['...2.', '...2.', '..333', '...55', '...55', '...55', '5..55', '55.55', '.555.']]
  };
  // The six places, from the middle of his shoulders: x towards you, y down to the top of the grip. A fixed, calm arc over his head and down behind him, every point of it clear of his face; nothing on it goes round.
  // Each sword keeps its place; the one that counts is lit, larger, and has come forward out of the row. In a fight they are gone (away): two drawings, small and dark, then nothing; only one that takes a blow is seen for that moment
  var PLACE = [12, -40, 1, -45, -10, -46, -21, -43, -30, -36, -37, -27], gone = 0, goneT = -9;
  function hang(q, lut, x, y, lim) {
    var j, i, r, l = q[0].length, c, n = q.length, a, b; x = M.round(x) - (l >> 1); y = M.round(y);
    for (j = -1; j <= n; j++) for (i = -1; i <= l; i++) {
      r = q[j]; c = r && r.charCodeAt(i) - 48; if (c > 1 && c < 7) c = lut[c];
      else { a = q[j - 1]; b = q[j + 1]; c = r && (r.charCodeAt(i - 1) > 48 || r.charCodeAt(i + 1) > 48) || a && a.charCodeAt(i) > 48 || b && b.charCodeAt(i) > 48 ? lut[1] : 0; }
      if (c && y + j <= lim) hs(x + i, x + i + 1, y + j, c);
    }
  }
  var way = 1, wayT = -9, HX = 0, HY = 0, NOW = { x: 0, y: 0 };      // on which side of him you are: 1 right, -1 left, and in between while the two of you change places. NOW: where the first sword hangs, in the world
  function away(wh, t) {                     // -> 0 there, 1 going or coming, 2 gone
    var d = M.min(0.05, M.max(0, t - goneT)), st = st0, on; goneT = t; on = !st || !st.busy || wh.spin || M.abs(wh.gx) + M.abs(wh.gy) > 2;
    gone = on ? M.max(0, gone - d * 9) : M.min(1, gone + d * 9); return gone <= 0 ? 0 : gone < 1 ? 1 : 2;
  }
  function wheel(g, wh, refl, ox, fy, solid, wy, frozenN, vis, top) {
    if (R.Engine && R.Art.fx7.bare === R.Engine.frame) return;      // the place has said, this very frame, that there is none (place7_8.js)
    var k, n, p, b, a, j = 0, out, jx = 0, s, u, w, dx, dy, lut, ki, off = refl ? wy : fy, x, y, side, flash = wh.res > 0 && !(wh.res < 0.3 && (wh.res * 15 | 0) & 1), lost = wh.lost > 0, hush = !(wh.res > 0) && (!vis || since < 0.2 && beatW >= 0.6), t = R.Engine ? R.Engine.real : 0;      // while a blow is a shape not even the first sword is lit
    open(g.canvas.height / 2, ox, off);
    if (st0) { side = wh.host ? st0.r.x - st0.p.x : st0.p.x - st0.r.x; if (M.abs(side) > 6) { side = side < 0 ? -1 : 1; if (t - wayT > 1) way = side; else if (t - wayT > 0.05) { way = side > way ? M.min(1, way + 0.4) : M.max(-1, way - 0.4); wayT = t; } if (t - wayT > 1) wayT = t; } }
    if (wh.fl > 0) { j = M.round(frozenN < 4 ? frozenN * wh.fl * 0.4 : wh.fl * 1.2); jx = M.round(wh.fd * j * 0.8); }
    if (solid) solidL.fill(pack(solid));
    p = M.round(wh.rot); out = away(wh, t);
    for (n = 0; n < 6; n++) {                                      // from the far ones to the first
      k = ((p + ORD[n]) % 6 + 6) % 6; b = wh.bl[k]; if (b.m === 1) continue;
      ki = KI[wh.spokes[k]] || 0; s = ORD[n] ? 1 : 0; if (out && !b.m && !flash) { if (out > 1) continue; s = 2; } HX = PLACE[k * 2]; HY = PLACE[k * 2 + 1] + (s ? s > 1 ? -4 : 0 : 3); a = -PI / 2 + (k - wh.rot) * PI / 3 + wh.tilt + wh.sa;
      dx = wh.x + HX * way - wh.x - M.cos(a) * 11; dy = HY - M.sin(a) * 11;      // the stage thinks of a wheel of eleven units: this is what lies between its place and ours
      w = b.m === 0 ? 1 : b.m === 2 || b.m === 6 ? 0 : b.m === 5 ? 1 - cl(b.t * 5) : (u = cl(b.t / (b.T || 1)), b.m === 3 ? u : 1 - u);
      x = M.round(X(b.x + dx * w)); y = M.round(Y(b.y + dy * w));
      if (!b.m && b.home > 0.9 && !wh.spin) { x = M.round(X(wh.x)) + M.round(HX * way); y = M.round(Y(wh.y)) + M.round(HY) + (!s && M.sin(clk * 1.6) > 0.3 ? 1 : 0); }
      if (!b.m) { x += jx + (HX * way < 0 ? -j : j); if (lost) x += k & 1 ? 1 : -1; }
      lut = solid ? solidL : lost ? LOST : !vis ? DEAD : s && !b.m ? st0 && st0.act < 8 ? FAR : FARP : LUT[KINDS[ki]][!s && !hush ? flash ? 2 : 1 : 0];
      if (b.m === 0 || b.m === 3 && u > 0.7) hang(HANG[KINDS[ki]][s], lut, x, y, off + 1);
      else setBlade(blade(ki, 0, dirOf(b.a)), lut, x, y, off + 1);
      if (s === 0 && !refl) { NOW.x = x + C.x; NOW.y = y + 12 + C.y; }
    }
    WY = wy; flush(g, refl ? toWater : null);
  }
  var ORD = [3, 2, 4, 5, 1, 0], FAR = six2([N[0], D[2], Z[2], N[2], N[4], S[4]], quiet), FARP = six2([N[0], D[1], Z[1], N[1], N[2], N[3]], quiet);      // the others: steel before a dark place, dark before a pale one
  function toWater(g, x, y, w, h) { h = M.min(h, WY - y); if (h <= 0) return; g.save(); g.beginPath(); g.rect(0, WY + 1, W, 60); g.clip(); g.translate(0, WY + 1); g.scale(1, -0.62); g.globalAlpha = 0.34; g.drawImage(cv, x, y, w, h, x, y - WY, w, h); g.restore(); }

  // ------------------------------------------------------------------ what the stage tells us
  R.Art = R.Art || {};
  // the brushes, for src/art/hit7.js: they paint into the buffer that is open
  var AT = { get x() { return ax_; }, get y() { return ay_; }, get vx() { return avx; }, get vy() { return avy; }, get down() { return down; } };
  R.Art.fx7 = {
    brush: { TONE: TONE, pack: pack, act: act, mover: mover, INV: INV, C: C, X: X, Y: Y, open: open, sheet: sheet, flush: flush, height: function () { return BH; }, hs: hs, box: box, disc: disc, seg: seg, pt: pt, fill: fill, key: key, arcs: arcs, puff: puff, crown: crown, chip: chip, stroke: stroke, BROAD: BROAD, FINE: FINE, SP: SP, TX: TX, TY: TY, UX: UX, UY: UY, rn: rn, ball: ball, at: AT, tick: tick, on2: on2, ice: function () { return ice; } },
    front: front, floor: floor, ghosts: ghosts, field: field, lights: lights, clear: clear,
    wheel: wheel,
    move: function (m, c) { return m === 'S' ? 19 : m === 'G' ? 28 : m === 'F' ? 30 : c; },
    // d = the way the blow goes; him = the Rival is the one who is hit
    hit: function (x, y, d, pw, dmg, broke, him, col, st) {
      var e; last.c = OF[col] || TONE.S; last.x = x; last.y = y; last.d = d;
      beat(9); last.still = broke && st.act === 9 ? st.clock : -1; if (broke) { e = add(st, 'broke', x, y, d, pw); e.him = him; }
      e = add(st, 'hit', x, y, d, dmg ? pw : 0.35); e.c = st.act === 8 ? him ? MINE : HIS : last.c; e.him = him && dmg; if (broke) e.n = -1;
    },
    clash: function (x, y, big, d, parry, col, st) { if (R.Art.hit7) R.Art.hit7.steel(x, y, big || 0, d, parry); beat(big || 0.15); var e = add(st, 'clash', x, y, d, big || 0.15); if (big >= 0.9) { last.x = x; last.y = y; last.d = d; } e.n = parry ? 1 : 0; e.c = parry ? TONE.G : OF[col] || TONE.N; },
    resist: function (x, y, col, st) { add(st, 'resist', x, y, 1, 1).c = OF[col] || TONE.N; },
    posture: function (x, y, him, st) { var e = add(st, 'posture', x, y, 1, 1.5); e.him = him; last.x = x; last.y = y; last.c = him ? TONE.N : TONE.S; },
    burst: function (k, x, y, n, dir, spread, spd, st) {
      if (k !== 'blood' && k !== 'shard' && k !== 'ash' && k !== 'ember' && k !== 'dust') return false; if (k === 'shard' && last.still === st.clock) return true;
      var e = add(st, k, x, y, M.cos(dir) < 0 ? -1 : 1, 1); e.n = n; e.dir = dir; e.spread = spread === undefined ? 6.28 : spread; e.spd = spd || 1; e.ink = st.act === 8 && mover(x, st) === HIS; return true;
    }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
