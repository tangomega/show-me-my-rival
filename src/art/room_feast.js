// SHOW ME MY RIVAL — the picture of the Feast (ROOMS.md section 3).
//
// The fight stands on the table. The guests are as big as houses, all in the player's hood, and there is one empty chair.
// In front of it the two cups: yours on the left over the hood's cloth, its on the right over the mask's. The wine in them
// is o.cupP and o.cupR, one notch each. The hall behind is the same table again and again, down into the dark.
//
// Rows are measured from the feet line: fy = 0 is o.floorY, negative is up. Static layers are baked once; guests, cups and
// everything that turns are baked per pose the first time that pose is seen.
// Live options, all optional, set by _moves_feast.js:
//   tip 0..1 a cup is emptied over the actor o.tipA ('p' | 'r': whose, o.drk: how much was in it)   sw 0..1 the cups change places
//   jet 0..1 blood on its way from (jx, jy) to the cup of o.js   hump, hx, hw a fold running under the cloth   dome 0..1 the cover over domeX
//   clap, low, drink 0..1 what the guests do   seat 0..1 somebody in the chair   spill, spx a pool on the cloth   ch, chL, chx the chandelier
//   sp { on, x, a, d } a spoon as a seesaw   th[] things in the air (see drawThings)
(function (R) {
  'use strict';

  var Pix = R.Pix, P = R.Pal.hex, PAD = 72, LW = 180 + PAD * 2, UP = 206, DOWN = 56, PI = Math.PI, BACK = 0.3;
  var CUPX = 20, FOOT = -9, RIM = 55, BOWL = 28, UNIT = 3.6;       // the cups: half their distance, where they stand, height of rim and of the bowl's floor, rows of wine in a notch
  var B4 = [0, 2, 3, 1], K = null, NONE = [];

  function h32(x, y, s) {
    var n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return (n ^ (n >>> 16)) >>> 0;
  }
  function rnd(x, y, s) { return h32(x, y, s) / 4294967296; }
  function dth(x, y, lv) { return B4[((y & 1) << 1) | (x & 1)] < lv; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(v, n) { v %= n; return v < 0 ? v + n : v; }
  function num(v) { return v > 0 || v < 0 ? +v : 0; }
  function io(p) { return p * p * (3 - 2 * p); }
  function rect(g, x, y, w, h, c) { g.fillStyle = P[c]; g.fillRect(x, y, w, h); }
  function layer(up, down, fn) {
    var img = Pix.make(LW, up + down), x, y;
    if (fn) for (y = 0; y < up + down; y++) for (x = 0; x < LW; x++) img.d[y * LW + x] = fn(x - PAD, y - up) || 0;
    return { img: img, up: up, cv: null };
  }
  function box(l, x, fy, w, h, c) { Pix.fill(l.img, x + PAD, fy + l.up, w, h, c); }
  function done(l) { l.cv = Pix.toCanvas(l.img); return l; }
  function show(g, l, f, cx, fy) { g.drawImage(l.cv, -PAD - Math.round(cx * f), fy - l.up); }
  // A round stroke from a to b; col = [dark, mid, light], lit from (lx, ly).
  function cap(im, x0, y0, x1, y1, r0, r1, col, lx, ly) {
    var dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1, x, y, u, r, a, b, v;
    for (y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) for (x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
      u = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1); r = r0 + (r1 - r0) * u; a = x - x0 - dx * u; b = y - y0 - dy * u;
      if (a * a + b * b > r * r) continue;
      v = (a * (lx || 0) + b * (ly === undefined ? -1 : ly)) / r;
      Pix.set(im, x, y, v < -0.35 ? col[0] : v > 0.4 ? col[2] : col[1]);
    }
  }
  // img turned by i / n of a circle, baked once
  function turned(key, img, i, n) {
    var c = K.rot, k, o, S, x, y, a, ca, sa, u, v;
    i = wrap(Math.round(i), n); k = key + i;
    if (c[k]) return c[k];
    S = Math.ceil(Math.sqrt(img.w * img.w + img.h * img.h)) | 1; o = Pix.make(S, S); a = i / n * 2 * PI; ca = Math.cos(a); sa = Math.sin(a);
    for (y = 0; y < S; y++) for (x = 0; x < S; x++) { u = x - S / 2 + 0.5; v = y - S / 2 + 0.5; o.d[y * S + x] = Pix.get(img, Math.floor(u * ca + v * sa + img.w / 2), Math.floor(-u * sa + v * ca + img.h / 2)); }
    return (c[k] = Pix.toCanvas(o));
  }
  function put(g, cv, x, y) { g.drawImage(cv, Math.round(x - cv.width / 2), Math.round(y - cv.height / 2)); }

  // ---- the cloth ------------------------------------------------------------------------------------
  var STRIPS = [[-14, 3, 0.6], [-11, 4, 0.7], [-7, 4, 0.82], [-3, 3, 0.92], [0, 5, 1], [5, 5, 1.08], [10, 46, 1.16]];
  var STAIN = { 7: 17, 8: 17, 6: 16, 12: 17, 11: 18, 9: 18, 10: 18, 5: 16, 4: 16 };
  function clothPx(x, fy, red) {
    var c, u, w, f, s;
    if (fy < 10) {
      c = fy === -14 ? 5 : fy < -10 ? (dth(x, fy, 2) ? 7 : 6) : fy < 0 ? 7 : dth(x, fy, 2) && fy > 3 ? 8 : fy > 5 ? 8 : 7;
      u = wrap(x + 20, 86) - 43;                                     // creases of the last ironing
      if (Math.abs(u - fy * 0.8) < 0.6) c = c > 7 ? 9 : 8; else if (Math.abs(u - 1 - fy * 0.8) < 0.6) c = 6;
      if (fy === 9) c = 9;
    } else {                                                         // the hem, a scalloped lace, and the fall of the cloth
      u = Math.sin(x * 0.3 + Math.sin(x * 0.083) * 2.2); w = fy > 34 ? 2 : fy > 20 ? 1 : 0;
      s = wrap(x, 8);
      c = u > 0.55 ? 7 - w : u > -0.3 ? 6 - w : u > -0.8 ? 5 - w : 4 - w;
      if (fy < 14) c = fy === 10 ? 9 : fy === 11 ? (s === 3 || s === 4 ? 6 : 8) : fy === 12 ? (s > 1 && s < 6 ? 8 : 5) : s === 3 || s === 4 ? 8 : 4;
      if (fy > 34 && dth(x, fy, fy > 42 ? 3 : 2)) c = Math.max(1, c - 1);
    }
    if (red) {                                                       // what has been spilled since
      u = wrap(x + 9, 74) - 37; s = rnd(Math.floor((x + 9) / 74), 2, 9) * 16; f = (fy + 1) * 2.6;
      f = fy < 10 ? u * u + f * f < 420 + s * 12 + 60 * Math.sin(x * 0.7) || (u - 27) * (u - 27) + (f - 12) * (f - 12) < 26 : u * u < 260 && fy < 14 + 34 * rnd(x >> 1, 1, 7) * rnd(x >> 3, 4, 7);
      if (f) c = STAIN[c] || c;
    }
    return c;
  }
  function showFloor(g, l, cx, fy) {
    for (var i = 0; i < 7; i++) { var s = STRIPS[i]; g.drawImage(l.cv, clamp(PAD + Math.round(cx * s[2]), 0, LW - 180), s[0] + 14, 180, s[1], 0, fy + s[0], 180, s[1]); }
  }
  // Whose cup is whose: a runner of cloth under each, hung over the edge.
  var HOODM = ['....aaa....', '..aabbbaa..', '.abbbbbbba.', '.abb111bba.', 'abb11111bba', 'abb11111bba', 'abb11111bba', 'abbb111bbba', '.abbb1bbba.', '.aabbbbbaa.', '...aaaaa...'];
  var MASKM = ['..1111111..', '.1aaaaaaa1.', '1aaaaaaaaa1', '1a111a111a1', '1a111a111a1', '1aaaaaaaaa1', '1aaaa1aaaa1', '1aajjjjjaa1', '.1aajjjaa1.', '..1aaaaa1..', '...11111...'];
  function runner(k) {
    var im = Pix.make(23, 62), x, y, c, A = k ? [16, 17, 18, 25] : [15, 14, 13, 11], tip;
    for (y = 0; y < 62; y++) for (x = 0; x < 23; x++) {
      tip = 50 - Math.abs(x - 11); if (y > tip + 5) continue;
      c = x === 0 || x === 22 || y === tip + 5 ? A[3] : x < 3 || x > 19 ? A[0] : y < 23 ? A[2] : Math.sin(x * 0.9) > 0.4 ? A[2] : A[1];
      if (y > 1 && y < 23 && (x === 3 || x === 19)) c = A[1];
      if (y === 23) c = A[3];
      im.d[y * 23 + x] = c;
    }
    Pix.blit(im, Pix.parse(k ? MASKM : HOODM), 6, 29);
    return Pix.toCanvas(im);
  }

  // ---- the hall: tables beyond tables ---------------------------------------------------------------
  function buildHall() {
    var l = layer(UP, 0, function (x, fy) { return fy > -70 ? 2 : fy > -128 && dth(x, fy, fy > -92 ? 2 : fy > -112 ? 1 : 0) ? 2 : 1; }), r, i, s, x, y, w, q, n;
    var SZ = [1, 1.6, 2.4, 3.6, 5.4, 8], Y = [-125, -122, -117, -110, -100, -86];
    for (r = 0; r < 6; r++) {
      s = SZ[r]; y = Y[r]; w = Math.max(3, Math.round(s * 2.7)); n = Math.ceil(170 / w);
      for (i = -n; i <= n; i++) {
        x = 90 + i * w + (r & 1) * (w >> 1); if (Math.abs(x - 90) > 60 + r * 30) continue;
        for (q = 0; q < s * 2; q++) { var hw = Math.round(s * Math.sqrt(Math.max(0.2, 1 - Math.pow(1 - q / s, 2)))) || 1; if (q > s) hw = Math.round(s * (1 + (q - s) / s * 0.5)); box(l, x - hw, y + q, hw * 2 + 1, 1, r > 3 ? 3 : 2); if (r > 1) box(l, x - hw, y + q, 1, 1, r > 3 ? 5 : 4); }
        if (s > 3) box(l, x - (s > 5 ? 2 : 1), y + Math.round(s * 0.6), s > 5 ? 5 : 3, Math.round(s * 0.9), 1);
      }
      x = 60 + r * 30; box(l, 90 - x, y + Math.round(s * 2), x * 2, Math.max(1, Math.round(s * 0.5)), r > 3 ? 6 : r > 1 ? 5 : 4);
      if (r > 2) box(l, 90 - x, y + Math.round(s * 2.5), x * 2, Math.round(s * 1.4), 2);
      for (i = -3; i < 4; i++) { x = 90 + Math.round(i * (w * 2.4)) + 2; if (r > 3) box(l, x, y + Math.round(s * 1.2), 1, Math.round(s), 12); box(l, x, y + Math.round(s * 1.2) - (r > 3 ? 2 : 0), 1, r > 3 ? 2 : 1, r > 2 ? 22 : 21); if (r > 3) { box(l, x - 1, y + Math.round(s * 1.2) - 1, 3, 1, 21); } }
    }
    return done(l);
  }
  // The empty chair at the head: high, carved, a cold cloth in it that lets the wine be seen.
  function chair() {
    var im = Pix.make(60, 104), x, y, u, v, hw, q, c;
    for (y = 0; y < 104; y++) for (x = 0; x < 60; x++) {
      u = Math.abs(x - 29.5); v = 103 - y; hw = 26; c = 0;
      q = v < 76 ? hw : hw * Math.sqrt(Math.max(0, 1 - Math.pow((v - 76) / 22, 2)));
      if (u < q) {
        c = u > q - 1.2 ? 24 : u > q - 4 ? (v % 9 === 0 ? 24 : 14) : u > q - 5.2 ? 15 : 26;
        if (v > 90 && u < q && c === 26) c = 14;
        if (c === 26) { if (((x + y) % 10 === 0 || (x - y + 200) % 10 === 0)) c = 2; else if ((x % 10 === 4 || x % 10 === 5) && (y % 10 === 4 || y % 10 === 5)) c = 27; }
      }
      if (v > 78 && Math.pow(u - 24, 2) + Math.pow(v - 82, 2) < 12) c = u < 24 ? 25 : 24;      // knobs on the posts
      if (v > 94 && Math.pow(u / 1.3, 2) + Math.pow(v - 98, 2) < 22) c = v > 99 ? 25 : 24;      // a crown over nobody
      if (v > 95 && v < 100 && (u > 1 && u < 3.2)) c = 1;
      im.d[y * 60 + x] = c;
    }
    return Pix.toCanvas(im);
  }

  // ---- the guests -------------------------------------------------------------------------------------
  // f: 0 still, 1 a cup lifted, 2 held high, 3 drinking, 4 head down, 5 and 6 hands apart and together.  dir: where the face turns.  e: eyes 0..2
  var ROBE = [3, 4, 5], BONE = [6, 8, 9], GW = 88, GH = 104;
  function goblet(im, x, y) { cap(im, x, y + 3, x, y + 9, 1, 1, [24, 25, 25]); Pix.fill(im, x - 3, y + 10, 7, 1, 25); cap(im, x, y - 1, x, y + 2, 4.6, 3.4, [24, 25, 22], -1, -0.4); Pix.fill(im, x - 4, y - 5, 9, 2, 18); Pix.fill(im, x - 4, y - 6, 9, 1, 25); }
  function hand(im, x, y, d) { cap(im, x, y, x, y + 1, 3.4, 3, BONE, d, -1); for (var i = 0; i < 4; i++) cap(im, x - 3 + i * 2, y - 2, x - 3 + i * 2 + d, y - 5, 0.8, 0.6, BONE, d, -1); }
  function guest(f, dir, e, seat) {
    var key = ((f * 2 + (dir > 0 ? 1 : 0)) * 3 + e) * 2 + (seat ? 1 : 0), im, x, y, u, v, w, n, s, c, hy, hx, fx, fv, a, b;
    if (K.guest[key]) return K.guest[key];
    im = Pix.make(GW, GH); hy = [58, 59, 63, 62, 49, 58, 57][f]; hx = 44 + dir * (f === 4 ? 5 : 2);
    for (y = 0; y < GH; y++) for (x = 0; x < GW; x++) {
      u = x - 44; v = GH - 1 - y; w = v < 26 ? 33 - v * 0.1 : v < 50 ? 30.4 * Math.sqrt(1 - Math.pow((v - 26) / 25, 2)) + 3 : 0;
      c = 0;
      if (Math.abs(u) < w) { n = u / w * dir; s = n * 0.8 + Math.sin(u * 0.45 + v * 0.05 * (u < 0 ? -1 : 1)) * 0.4 - (v > 14 ? 0 : 0.2); c = n > 0.93 ? 24 : s > 0.55 ? 4 : s > -0.35 ? 3 : 2; }
      a = x - hx; b = v - hy; w = 16 * (b > 0 ? 1 - b * 0.012 : 1 + b * 0.004); n = Math.sqrt(a * a / w / w + b * b / 400);
      if (b > 14) { u = a + dir * (b - 14) * 0.5; if (Math.abs(u) < (25 - b) * 0.8) n = Math.min(n, 0.9); }          // the peak falls back
      if (n < 1) {
        s = a / 16 * dir * 0.9 + b / 40 + Math.sin(a * 0.5 + b * 0.16) * 0.22; c = n > 0.9 && a * dir > 2 ? (f === 4 ? 5 : 13) : s > 0.5 ? 5 : s > 0 ? 4 : s > -0.45 ? 3 : 2;
        fx = a - dir * 4.5; fv = b + (f === 4 ? 11 : f === 2 ? 1 : 4); s = fx * fx / 74 + fv * fv / 132;
        if (s < 1.35) c = s < 1 ? 1 : fx * dir > 0 ? 5 : 2;
      }
      im.d[y * GW + x] = c;
    }
    x = Math.round(hx + dir * 4.5); y = GH - 1 - hy + (f === 4 ? 11 : f === 2 ? 1 : 4);
    if (e) { c = e > 1 ? 22 : 8; Pix.fill(im, x - 4, y - 2, 2, e > 1 ? 2 : 1, c); Pix.fill(im, x + 3, y - 2, 2, e > 1 ? 2 : 1, c); }
    if (e > 1) for (u = -4; u < 5; u++) if (u & 1) Pix.fill(im, x + u, y + 5 - (Math.abs(u) > 2 ? 1 : 0), 1, 2, 9);        // polite teeth
    s = 44 + dir * 27; w = GH - 28;                                                         // the arm on the lit side
    if (f === 0 || f === 4) { cap(im, 44 - dir * 26, GH - 24, 40, GH - 6, 7, 6, ROBE, dir); cap(im, s, GH - 24, 48, GH - 6, 7, 6, ROBE, dir); hand(im, 40, GH - 4, -1); hand(im, 47, GH - 4, 1); }
    if (f === 1) { cap(im, s, w, s + dir * 6, GH - 34, 7, 5, ROBE, dir); goblet(im, s + dir * 7, GH - 46); hand(im, s + dir * 7, GH - 37, dir); }
    if (f === 2) { cap(im, s, w, s + dir * 8, GH - 56, 7, 5, ROBE, dir); cap(im, s + dir * 8, GH - 56, s + dir * 7, GH - 76, 5, 4.4, ROBE, dir); goblet(im, s + dir * 7, GH - 95); hand(im, s + dir * 7, GH - 83, dir); }
    if (f === 3) { cap(im, s, w, s + dir * 2, GH - 46, 7, 5, ROBE, dir); cap(im, s + dir * 2, GH - 46, x + dir * 9, y + 14, 5, 4, ROBE, dir); goblet(im, x + dir * 4, y + 5); hand(im, x + dir * 6, y + 13, -dir); }
    if (f > 4) for (u = -1; u < 2; u += 2) { n = f === 5 ? 15 : 3; cap(im, 44 + u * 26, GH - 24, 44 + u * n, GH - 32, 7, 5, ROBE, dir); hand(im, 44 + u * n, GH - 36, -u); }
    if (seat) im = Pix.remapped(im, { 2: 15, 3: 14, 4: 13, 5: 12, 13: 11 });
    return (K.guest[key] = Pix.toCanvas(Pix.outline(im, 1)));
  }
  var SEATS = [-90, -27, 36, 144, 207, 270], ORDER = [2, 3, 1, 4, 0, 5];
  function drawGuests(g, t, cx, fy, o) {
    var j, i, x, f, e, dir, to = num(o.toast), cl = num(o.clap), lo = num(o.low), dr = num(o.drink), tn = num(o.turn), q;
    for (j = 5; j >= 0; j--) {
      i = ORDER[j]; x = SEATS[i] - Math.round(cx * BACK); if (x < -46 || x > 226) continue;
      q = 0.12 + (h32(i, 1, 5) % 5) * 0.14; dir = i < 3 ? 1 : -1; f = 0; e = tn > 0.6 ? 1 : 0;
      if (h32(i, Math.floor(t / 3.1 + i * 0.4), 6) % 9 === 0 && !to) dir = -dir;                  // now and then one of them looks away
      if (to > q) { f = to > q + 0.24 ? 2 : 1; e = 2; }
      if (dr > q) { f = 3; e = 0; }
      if (cl > q * 0.5) { f = Math.floor(t * 9 + i * 1.7) & 1 ? 5 : 6; e = 2; }
      if (lo > q) { f = 4; e = 0; }
      if (num(o.stare)) e = 2;
      g.drawImage(guest(f, dir, e), x - 44, fy - 13 - GH + (f === 2 ? Math.floor(t * 14 + i) & 1 : 0));
    }
    if (num(o.seat)) g.drawImage(guest(o.seat > 0.8 ? 0 : 4, 1, 0, true), 46 - Math.round(cx * BACK), fy - 13 - GH + Math.round((1 - o.seat) * 60));
  }

  // ---- the cups ---------------------------------------------------------------------------------------
  function prof(v) { return v < 2 ? 11 : v < 3 ? 8 : v < 5 ? 4 : v > 13 && v < 18 ? 3.4 : v < BOWL - 2 ? 1.7 : v < BOWL ? 3.4 : v < 43 ? 4 + 10.4 * Math.sqrt(1 - Math.pow((43 - v) / 16, 2)) : 14.4 - (v - 43) * 0.07; }
  // a: turned by a / 48 of a circle; rows: how high the wine stands in it. Sprite 81 x 81, the middle of the bowl in its centre.
  function cupCv(a, rows) {
    var key = (a + 24) * 40 + rows, im, x, y, u, v, w, n, c, an, ca, sa, low, top, sf;
    if (K.cup[key]) return K.cup[key];
    im = Pix.make(81, 81); an = a / 48 * 2 * PI; ca = Math.cos(an); sa = Math.sin(an);
    function inside(px, py) { u = px * ca + py * sa; v = 42 - (-px * sa + py * ca); return v >= BOWL + 1 && v < RIM && Math.abs(u) < prof(v) - 1.6; }
    low = -99; top = -99;
    for (y = -40; y <= 40; y++) for (x = -40; x <= 40; x++) if (inside(x, y) && y > low) low = y;
    if (a) { x = -13 * ca; w = 13 * ca; n = 42 - RIM; top = Math.max(-13 * sa + n * ca, 13 * sa + n * ca); }          // it runs out over the lower lip
    sf = Math.max(low + 1 - rows * (a ? Math.max(0.5, (low - top) / 25) : 1), a ? top : -99);
    for (y = -40; y <= 40; y++) for (x = -40; x <= 40; x++) {
      u = x * ca + y * sa; v = 42 - (-x * sa + y * ca);
      if (v < 0 || v >= RIM) continue;
      w = prof(v); if (Math.abs(u) > w) continue;
      n = u / w;
      if (v < BOWL) c = n < -0.5 ? 22 : n < 0.3 ? 25 : 24;
      else if (v >= RIM - 2) c = n < -0.4 ? 22 : 25;
      else if (inside(x, y)) {
        c = rows && y >= sf ? (y < sf + 1 ? 19 : n < -0.62 && v < 49 ? 19 : n > 0.5 ? 17 : dth(x, y, 2) && n > 0.15 ? 17 : 18) : n < -0.7 ? 5 : 2;
        if (n > -0.72 && n < -0.5 && v > 39) c = c === 2 ? 8 : 20;
        if (n > 0.62 && v > 35 && v < 42) c = c < 6 ? 6 : 19;
      } else { c = n < 0 ? 10 : 9; if ((v - BOWL) % UNIT < 1 && v > BOWL + 2) c = 21; }                 // seven notches
      if (v < BOWL && v > BOWL - 3 && n > -0.4) c = 25;
      Pix.set(im, x + 40, y + 40, c);
    }
    return (K.cup[key] = Pix.toCanvas(Pix.outline(im, 1)));
  }
  var CP = { x: 0, y: 0, a: 0, lv: 0, over: false };
  // Where the cup of one side is now (screen x, y of its foot from the feet line), and how much is in it.
  function cupAt(side, t, cx, o) {
    var s = side === 'p' ? -1 : 1, u = num(o.sw), q = num(o.tip), to = num(o.toast), k, a, d;
    CP.x = 90 + s * CUPX - cx * BACK; CP.y = FOOT; CP.a = 0; CP.over = false; CP.lv = num(side === 'p' ? o.cupP : o.cupR);
    if (u > 0 && u < 1) { k = io(u); CP.x = 90 - s * CUPX * Math.cos(k * PI) - cx * BACK; k = Math.sin(k * PI); CP.y = FOOT - (side === 'r' ? -6 * k : o.swf ? 7 * k : 26 * k); CP.a = Math.round((o.swf ? 1 : 3) * -s * Math.sin(u * 2 * PI)); CP.over = !!o.swf; }
    if (q > 0 && q < 1 && side === o.tips && o.tipA) {                   // up, over his head, and out
      a = o.tipA; d = CP.x < a.x - cx ? -1 : 1; k = q < 0.28 ? io(q / 0.28) : q < 0.72 ? 1 : 1 - io((q - 0.72) / 0.28);
      CP.x += (a.x - cx + d * 20 - CP.x) * k; CP.y += (-37 - CP.y) * k; CP.a = -d * Math.round(15 * k); CP.over = true;
      CP.lv += num(o.drk) * (q < 0.24 ? 1 : 1 - clamp((q - 0.24) / 0.44, 0, 1));
    }
    if (to > 0.3 && !CP.over && !u) { k = Math.floor(t * 24) + (s > 0 ? 1 : 0); CP.x += [0, 1, 0, -1][k & 3] * (to > 0.8 ? 1 : 0.5); CP.y -= k % 5 === 0 ? 1 : 0; }
    return CP;
  }
  function drawCup(g, side, t, cx, fy, o, over) {
    var c = cupAt(side, t, cx, o), x, y, i, rows, to = num(o.toast), k;
    if (c.over !== over) return;
    rows = Math.round(clamp(c.lv, 0, 7) * UNIT); if (c.lv > 0.05 && !rows) rows = 1;
    x = Math.round(c.x); y = Math.round(fy + c.y);
    if (!over) { rect(g, x - 13, y - 1, 27, 3, 5); rect(g, x - 10, y + 2, 21, 1, 5); }
    g.drawImage(cupCv(c.a, rows), x - 40, y - 42 - 40);
    if (!c.a && rows && !over) {
      y -= BOWL + rows + 1; k = Math.floor(t * (to > 0.3 ? 16 : 3)); i = Math.max(2, Math.round(prof(BOWL + rows) - 3));
      rect(g, x - i + (k * 5 + (side === 'p' ? 3 : 0)) % (i * 2 - 2), y, 3, 1, to > 0.3 ? 23 : 20);
      if (to > 0.3) for (i = 0; i < 4; i++) { k = wrap(t * 2.3 + i * 0.27, 1); rect(g, x - 9 + ((i * 7 + Math.floor(t * 2.3 + i * 0.27) * 5) % 19), Math.round(y - 13 * 4 * k * (1 - k)), 1, 2, i & 1 ? 19 : 18); }      // the wine jumps
    }
  }

  // ---- the host -----------------------------------------------------------------------------------------
  // One hand for each cup, its jug, out of a sleeve that comes from nowhere. The lip of the jug is at (78, 66).
  function hostHand() {
    var im = Pix.make(92, 84), i, pal = [7, 9, 10], x, y;
    cap(im, 42, 45, 58, 54, 14, 12, [4, 6, 8], -0.5, -0.9); cap(im, 58, 54, 70, 60, 8, 4, [4, 6, 8], -0.5, -0.9); cap(im, 70, 60, 78, 64, 4, 2.6, [6, 8, 9], -0.5, -0.9);
    for (i = -9; i < 10; i++) Pix.set(im, Math.round(50 + i * 0.5), Math.round(49 - i), i % 3 ? 25 : 22);
    cap(im, 34, 34, 28, 22, 3, 3, [24, 25, 22]); cap(im, 28, 22, 50, 22, 3, 3, [24, 25, 22]); cap(im, 50, 22, 60, 44, 3, 2.4, [24, 25, 22]);
    cap(im, 4, -14, 30, 10, 11, 8, pal, 0.6, -0.8); cap(im, 28, 10, 44, 18, 10, 8, pal, 0.5, -0.9);
    for (i = 0; i < 4; i++) { x = 31 + i * 7; y = 18 + i * 1.5; cap(im, x + 2, y - 4, x + 5, y + 7, 3.4, 3, [1, 1, 1]); cap(im, x + 2, y - 4, x + 4, y + 6, 3, 2.7, pal, 0.5, -0.9); cap(im, x + 4, y + 6, x - 1, y + 14, 2.6, 2, pal, 0.4, -0.7); Pix.fill(im, Math.round(x - 2), Math.round(y + 13), 2, 3, 12); }
    cap(im, 22, 12, 24, 28, 3.6, 2.6, pal, 0.5, -0.9);
    cap(im, -6, -20, 17, 0, 17, 13, [1, 2, 3], 0.6, -0.8); for (i = 0; i < 9; i++) cap(im, 9 + i * 2.2, 11 - i * 3, 11 + i * 2.2, 13 - i * 3, 2.2, 1.4, [8, 10, 10], 1, 0);
    return Pix.outline(im, 1);
  }
  var last = { p: 0, r: 0, tp: -9, tr: -9 };
  function drawHost(g, t, cx, fy, o) {
    var tn = num(o.turn), i, c, x, y, lv, s, on, h, w;
    if (tn <= 0.02) { last.p = num(o.cupP); last.r = num(o.cupR); return; }
    for (i = 0; i < 2; i++) {
      s = i ? 'r' : 'p'; lv = num(i ? o.cupR : o.cupP); if (lv > last[s] + 0.01) last['t' + s] = t; last[s] = lv; on = t - last['t' + s] < 0.22 && t >= last['t' + s];
      c = cupAt(s, t, cx, o); if (c.over) { x = 90 + (i ? CUPX : -CUPX) - cx * BACK; lv = 0; } else { x = c.x; lv = c.lv; }
      h = Math.round((1 - io(clamp(tn, 0, 1))) * -90 + Math.sin(t * 1.3 + i * 2) * 1.6 - (on ? 0 : 3));
      x = Math.round(x) + (i ? 5 : -5); y = fy + FOOT - RIM - 15 + h;
      g.drawImage(K.host[i], i ? x - 13 : x - 78, y - 66);
      if (on || tn < 1 && tn > 0.9) { w = 3; rect(g, x - 1, y, w, fy + FOOT - BOWL - y - Math.round(lv * UNIT), 18); rect(g, x - 1, y, 1, fy + FOOT - BOWL - y - Math.round(lv * UNIT), 19); }
      else { h = wrap(t * 0.8 + i * 0.5, 1); rect(g, x, Math.round(y + h * h * 26), 1, 2, 18); }      // it never quite stops
    }
  }

  // ---- candles, fruit, moths ---------------------------------------------------------------------------
  var FLAME = [['..o..', '..l..', '.lm..', '.lml.', 'klnl.', 'klnml', '.lnl.', '..m..'], ['.....', '..l..', '..ml.', '.lml.', '.lnlk', 'lmnlk', '.lnl.', '..m..'], ['..k..', '.l...', '.ll..', '.lml.', 'klnl.', 'lmnl.', '.lnl.', '..m..']];
  function flame(g, x, y, t, i) { g.drawImage(K.flame[h32(i, Math.floor(t * 9 + i * 0.37), 5) % 3], x - 2, y - 7); }
  var WICK = [[-15, -79], [0, -92], [15, -79]];
  function candelabra() {
    var im = Pix.make(43, 100), i, x, y, b = [24, 25, 22];
    cap(im, 21, 98, 21, 92, 10, 3, b, -1); Pix.fill(im, 10, 97, 23, 3, 24); cap(im, 21, 90, 21, 32, 1.6, 1.4, b, -1); cap(im, 21, 70, 21, 68, 3.6, 3.6, b, -1); cap(im, 21, 46, 21, 45, 3, 3, b, -1);
    for (i = -1; i < 2; i += 2) for (x = 0; x < 16; x++) { y = 44 + Math.round(7 * Math.sin(x / 15 * PI)) - (x > 11 ? (x - 11) * 2 : 0); Pix.fill(im, 21 + i * x, y, 1, 3, x & 3 ? 25 : 22); }
    for (i = 0; i < 3; i++) { x = 21 + WICK[i][0]; y = 100 + WICK[i][1]; Pix.fill(im, x - 4, y + 15, 9, 2, 25); Pix.fill(im, x - 2, y + 1, 5, 14, 11); Pix.fill(im, x - 2, y + 1, 1, 14, 10); Pix.fill(im, x + 2, y + 2, 1, 13, 12); Pix.fill(im, x - 3, y + 4 + i, 1, 7, 11); Pix.fill(im, x + 3, y + 6 - i, 1, 5, 12); }
    return Pix.toCanvas(Pix.outline(im, 1));
  }
  function halo(r) {
    var im = Pix.make(r * 2 + 1, r * 2 + 1), x, y, d;
    for (y = -r; y <= r; y++) for (x = -r; x <= r; x++) { d = Math.sqrt(x * x + y * y) / r; if (d < 0.5 ? dth(x + r, y + r, 2) : d < 1 && dth(x + r, y + r, 1)) Pix.set(im, x + r, y + r, d < 0.4 ? 25 : 24); }
    return Pix.toCanvas(im);
  }
  var APPLE = ['.....e.....', '....e.q....', '..jj.eijj..', '.jkjiiiiih.', 'jkjiiiihhih', 'jjiiifffiih', 'jiiif111fhh', 'iiihf1f1fhg', '.iihhfffhg.', '.ghihhhhgg.', '...gg.gg...'];
  var HALF = ['...jii.', '..jiaab', '.jiaaab', 'jiaaaeb', 'jiaaeeb', 'jiaaaeb', '.jiaaab', '..jiaab', '...jii.'];
  var LCUP = ['.111111111.', '1ppppppppo1', '1mphhhhhpo1', '1mpppppppo1', '.1mpppppo1.', '..1mpppo1..', '...11p11...', '....1p1....', '...1mpo1...', '..1mpppo1..', '..1111111..'];
  function fruit() {                                                 // a bowl nobody has touched for years
    var im = Pix.make(50, 34), i, a = Pix.parse(APPLE), x, y;
    cap(im, 38, 14, 40, 9, 7, 4, [24, 25, 12], -0.7, -0.7); cap(im, 40, 9, 41, 4, 3.6, 2, [24, 12, 11], -0.7, -0.7); Pix.fill(im, 34, 13, 4, 3, 14); Pix.fill(im, 35, 12, 2, 1, 15);
    for (i = 0; i < 9; i++) { x = 21 + (i * 5) % 14; y = 6 + (i >> 1) * 3; cap(im, x, y, x, y, 2.6, 2.6, [29, i % 4 ? 29 : 5, i % 4 ? 30 : 7], -0.7, -0.7); }
    Pix.blit(im, a, 5, 9); Pix.blit(im, a, 16, 13, true);
    for (y = 0; y < 13; y++) { i = 23 - Math.round(y * y * 0.09); Pix.fill(im, 25 - i, 20 + y, i * 2, 1, y === 0 ? 9 : y > 9 ? 4 : 6); Pix.fill(im, 25 - i + 2, 20 + y, 5, 1, y ? 7 : 10); }
    Pix.fill(im, 14, 32, 22, 2, 5);
    return Pix.toCanvas(Pix.outline(im, 1));
  }
  function plate(ry) {
    var im = Pix.make(33, 33), x, y, d;
    for (y = -16; y <= 16; y++) for (x = -16; x <= 16; x++) { d = Math.sqrt(x * x / 196 + y * y / (ry * ry)); if (d < 1) Pix.set(im, x + 16, y + 16, d > 0.82 ? (y < 0 ? 10 : 8) : d > 0.62 ? 9 : d > 0.54 ? 7 : 8); }
    return Pix.toCanvas(Pix.outline(im, 1));
  }
  function moths(g, t, cx, fy, o) {
    var i, a, x, y, w, to = num(o.toast);
    for (i = 0; i < 6; i++) {
      a = t * (0.7 + i * 0.13) + i * 2.1; w = i < 3 ? 26 : 13;
      x = Math.round((i < 3 ? 90 + (i - 1) * 40 : i & 1 ? 6 : 174) + Math.sin(a) * w + Math.sin(a * 2.7) * 7 - cx * (i < 3 ? 0.4 : 0.5)); y = Math.round(fy - (i < 3 ? 84 - to * 12 : 88) + Math.cos(a * 1.4) * 11 + Math.sin(a * 5) * 2);
      if (Math.floor(t * 14 + i) & 1) { rect(g, x - 2, y - 1, 2, 2, 11); rect(g, x + 1, y - 1, 2, 2, 12); rect(g, x, y, 1, 2, 13); } else { rect(g, x - 1, y - 2, 1, 3, 11); rect(g, x + 1, y - 2, 1, 3, 12); rect(g, x, y, 1, 2, 13); }
    }
  }

  // ---- things that move -----------------------------------------------------------------------------------
  // q: { on, k: 'apple' | 'half' | 'plate' | 'cup1', t0, T, x0, y0, x1, y1, h, r (turns), a, dx, dy: carried by an actor instead, lie: stays where it fell }
  function drawThings(g, t, cx, fy, o) {
    var l = o.th || NONE, i, q, p, x, y, cv;
    for (i = 0; i < l.length; i++) {
      q = l[i]; if (!q.on) continue;
      p = q.T > 0 ? (t - q.t0) / q.T : 0; if (p > 1) { if (!q.lie) { q.on = false; continue; } p = 1; }
      if (q.a) { x = q.a.x + q.dx; y = q.a.y + q.dy; } else { x = q.x0 + (q.x1 - q.x0) * p; y = q.y0 + (q.y1 - q.y0) * p - 4 * q.h * p * (1 - p); }
      if (q.k === 'plate') cv = K.plate[q.f ? q.f : q.r ? [0, 1, 2, 3, 2, 1][Math.floor(p * q.r * 6) % 6] : 0]; else cv = turned(q.k, K[q.k], p * num(q.r) * 16, 16);
      put(g, cv, x - cx, fy + y);
    }
  }
  function spoonImg() { var im = Pix.make(70, 13); cap(im, 13, 6, 50, 6, 1.4, 1.4, [7, 9, 10]); cap(im, 4, 6, 12, 6, 2.4, 1.4, [7, 9, 10]); cap(im, 57, 6, 62, 6, 5.6, 5, [6, 8, 10]); cap(im, 58, 6, 62, 6, 3, 2.6, [8, 7, 6]); return Pix.outline(im, 1); }
  function drawHump(g, cx, fy, o) {
    var h = num(o.hump), w = o.hw || 24, i, x, y, u;
    if (h < 1) return;
    for (i = -w; i <= w; i++) { u = Math.cos(i / w * PI / 2); y = Math.round(h * u * u); x = Math.round(o.hx - cx) + i; if (y < 1) continue; rect(g, x, fy + 3 - y, 1, y, (i + 60) % 7 < 2 ? 6 : i < -w * 0.4 ? 9 : i > w * 0.3 ? 5 : 8); rect(g, x, fy + 3 - y, 1, 1, 10); }
  }
  function dome() {
    var im = Pix.make(65, 62), x, y, w, n, c;
    for (y = 8; y < 60; y++) for (x = 0; x < 65; x++) {
      w = y > 55 ? 32 : 29 * Math.sqrt(1 - Math.pow((55 - y) / 48, 2)); n = (x - 32) / w; if (Math.abs(n) > 1) continue;
      c = y > 55 ? (y === 56 ? 10 : 7) : n < -0.86 ? 5 : n < -0.66 ? 8 : n < -0.52 ? 10 : n < -0.38 ? 9 : n < 0 ? 7 : n < 0.45 ? 6 : n < 0.62 ? 5 : n < 0.72 ? 21 : n < 0.8 ? 6 : 4;
      if (y > 46 && y < 50) c = Math.max(4, c - 2);
      im.d[y * 65 + x] = c;
    }
    cap(im, 32, 5, 32, 6, 3.6, 3.6, [24, 25, 22], -0.7, -0.7);
    return Pix.toCanvas(Pix.outline(im, 1));
  }
  function pinch() {                                                 // finger and thumb, for the cover
    var im = Pix.make(56, 70), p = [7, 9, 10], i;
    cap(im, 46, -10, 34, 24, 12, 8, p, -0.8, -0.5); for (i = 3; i > 0; i--) { cap(im, 32 + i * 5, 26, 36 + i * 5, 42, 3.4, 3, p, -0.8, -0.5); cap(im, 36 + i * 5, 42, 30 + i * 5, 52, 3, 2.2, p, -0.8, -0.5); }
    cap(im, 28, 24, 20, 40, 4.4, 3.4, p, -0.8, -0.5); cap(im, 20, 40, 25, 58, 3.4, 2.4, p, -0.8, -0.5); cap(im, 34, 28, 37, 46, 4, 3.4, p, -0.8, -0.5); cap(im, 37, 46, 31, 58, 3.4, 2.4, p, -0.8, -0.5); Pix.fill(im, 24, 57, 3, 3, 12); Pix.fill(im, 30, 57, 3, 3, 12);
    cap(im, 54, -14, 44, 6, 17, 14, [1, 2, 3], -0.8, -0.5); for (i = 0; i < 9; i++) cap(im, 28 + i * 3, 13 + i * 0.7, 29 + i * 3, 16 + i * 0.7, 2.2, 1.4, [8, 10, 10], -1, 0);
    return Pix.toCanvas(Pix.outline(im, 1));
  }
  function chandelier() {
    var im = Pix.make(67, 30), i, x, b = [24, 25, 22];
    cap(im, 33, 0, 33, 22, 1.6, 2.4, b, -1); for (i = -1; i < 2; i += 2) for (x = 0; x < 28; x++) Pix.fill(im, 33 + i * x, 20 - Math.round(5 * Math.sin(x / 27 * PI) * -1) - (x > 22 ? (x - 22) * 2 : 0) + 2, 1, 2, x & 3 ? 25 : 22);
    for (i = 0; i < 5; i++) { x = 5 + i * 14; Pix.fill(im, x - 3, 13, 7, 2, 25); Pix.fill(im, x - 1, 7, 3, 6, 11); Pix.fill(im, x + 1, 8, 1, 5, 12); }
    cap(im, 33, 26, 33, 27, 2, 1.4, b, -1);
    return Pix.toCanvas(Pix.outline(im, 1));
  }
  function drawChandelier(g, t, cx, fy, o) {
    var a = num(o.ch) + Math.sin(t * 0.9) * 0.025, L = o.chL || 44, px_ = (o.chx === undefined ? 90 : o.chx) - cx, x = Math.round(px_ + Math.sin(a) * L), y = Math.round(fy - 196 + Math.cos(a) * L), i, n;
    if (y < -10) return;
    n = Math.floor(L / 4); for (i = 0; i < n; i++) rect(g, Math.round(px_ + (x - px_) * i / n), Math.round(fy - 196 + (y - fy + 196) * i / n), 1, 3, i & 1 ? 24 : 5);
    g.drawImage(K.chand, x - 33, y); for (i = 0; i < 5; i++) flame(g, x - 28 + i * 14, y + 7, t, i + 20);
  }

  function build() {
    var i, h, im;
    if (K) return;
    K = { rot: {}, guest: [], cup: [] };
    K.hall = buildHall(); K.chair = chair();
    K.floor = done(layer(14, DOWN, function (x, fy) { return clothPx(x, fy, false); })); K.floor2 = done(layer(14, DOWN, function (x, fy) { return clothPx(x, fy, true); }));
    K.run = [runner(0), runner(1)]; h = hostHand(); K.host = [Pix.toCanvas(h), Pix.toCanvas(Pix.flipX(h))];
    K.flame = FLAME.map(function (f) { return Pix.toCanvas(Pix.parse(f)); }); K.halo = halo(26); K.cand = candelabra(); K.fruit = fruit();
    K.apple = Pix.outline(Pix.parse(APPLE), 1); K.half = Pix.parse(HALF); K.cup1 = Pix.parse(LCUP); K.plate = [2.4, 6, 11, 14].map(plate); K.spoon = spoonImg(); K.dome = dome(); K.pinch = pinch(); K.chand = chandelier();
    im = Pix.make(70, 44);                                           // our side of the table: the backs of more hoods
    for (h = 0; h < 44; h++) for (i = 0; i < 70; i++) { var u = i - 35, w = h < 26 ? 15 * Math.sqrt(1 - Math.pow((20 - Math.min(h, 20)) / 20, 2)) : 15 + (h - 26) * 2.2; if (Math.abs(u) < w) im.d[h * 70 + i] = u > w - 1.6 && h < 30 ? 24 : Math.abs(u) > w - 1.2 ? 4 : u > w - 4 && dth(i, h, 2) ? 3 : 1; }
    K.near = Pix.toCanvas(im);
    for (i = 0; i < 3; i++) { guest(i, 1, i ? 2 : 0); guest(i, -1, i ? 2 : 0); }
  }

  function bg(g, t, cam, o) {
    var cx = cam.x, fy = o.floorY, i, j, x, tn = num(o.turn), q;
    build();
    rect(g, 0, o.top, 180, fy - o.top, 1);
    show(g, K.hall, 0.16, cx, fy);
    x = -Math.round(cx * BACK);
    g.drawImage(K.chair, 60 + x, fy - 13 - 104);
    drawGuests(g, t, cx, fy, o);
    for (i = 0; i < 2; i++) { q = (i ? 176 : 4) - Math.round(cx * 0.45); for (j = 0; j < 3; j++) g.drawImage(K.halo, q + WICK[j][0] - 26, fy - 12 + WICK[j][1] - 30); }
    if (tn < 1) showFloor(g, K.floor, cx, fy);
    if (tn > 0) { if (tn < 1) { g.save(); g.beginPath(); g.rect(Math.round(90 - 110 * tn), fy - 14, Math.round(220 * tn), 72); g.clip(); showFloor(g, K.floor2, cx, fy); g.restore(); } else showFloor(g, K.floor2, cx, fy); }
    for (i = 0; i < 2; i++) { q = (i ? 176 : 4) - Math.round(cx * 0.45); g.drawImage(K.cand, q - 22, fy - 112); for (j = 0; j < 3; j++) flame(g, q + WICK[j][0], fy - 12 + WICK[j][1], t, i * 3 + j); }
    g.drawImage(K.fruit, -46 - Math.round(cx * 0.66), fy - 41); g.drawImage(K.fruit, 192 - Math.round(cx * 0.66), fy - 41);
    for (i = 0; i < 2; i++) g.drawImage(K.run[i], 90 + (i ? CUPX : -CUPX) - 11 + x, fy - 13);
    if (num(o.spill) > 0) {                                          // a pool on the cloth, over the hem in two threads
      q = o.spill * 36; i = Math.round(o.spx - cx);
      for (j = -1; j < 7; j++) { x = Math.round(q * Math.sqrt(1 - Math.pow((j - 2.5) / 4.6, 2)) + Math.sin(j * 2.1) * 3 * o.spill); rect(g, i - x, fy + j, x * 2, 1, j === 1 ? 18 : 17); }
      rect(g, i - Math.round(q * 0.5), fy + 1, Math.round(q * 0.4), 1, 19); if (o.spill > 0.5) { j = Math.round((o.spill - 0.5) * 44); rect(g, i - 9, fy + 7, 2, 3 + j, 17); rect(g, i + 12, fy + 7, 3, 2 + (j >> 1), 17); }
    }
    drawCup(g, 'r', t, cx, fy, o, false); drawCup(g, 'p', t, cx, fy, o, false);
    drawHost(g, t, cx, fy, o); moths(g, t, cx, fy, o); drawChandelier(g, t, cx, fy, o); drawHump(g, cx, fy, o);
    if (o.sp && o.sp.on) { q = turned(o.sp.d > 0 ? 'sp' : 'sq', o.sp.d > 0 ? K.spoon : (K.spoonL || (K.spoonL = Pix.flipX(K.spoon))), o.sp.a * o.sp.d, 72); rect(g, Math.round(o.sp.x - cx) - 3, fy - 5, 7, 5, 24); rect(g, Math.round(o.sp.x - cx) - 2, fy - 6, 5, 1, 25); put(g, q, o.sp.x - cx, fy - 7); }
  }

  function fg(g, t, cam, o) {
    var cx = cam.x, fy = o.floorY, i, u, q, c, x, y, x0, y0, a;
    drawThings(g, t, cx, fy, o);
    drawCup(g, 'r', t, cx, fy, o, true); drawCup(g, 'p', t, cx, fy, o, true);
    q = num(o.tip);
    if (q > 0.22 && q < 0.74 && o.tipA) {                            // all of it, over him
      a = o.tipA; c = cupAt(o.tips, t, cx, o); u = c.x < a.x - cx ? 1 : -1; x = c.x + u * 13; y = fy + c.y - 37; x0 = clamp((q - 0.22) / 0.08, 0, 1); y0 = q > 0.62 ? (q - 0.62) / 0.12 : 0;
      for (i = Math.round(y0 * 24); i < x0 * 24; i++) { var yy = y + (fy - y) * i / 24, xx = x + u * Math.sqrt(i / 24) * 9, w = Math.round((6 + num(o.drk) * 1.5) * (1 - y0 * 0.6) * (0.7 + i / 50)); rect(g, Math.round(xx - w / 2 + Math.sin(i * 1.3 - t * 40)), Math.round(yy), w, 4, 17); rect(g, Math.round(xx - w / 2 + 1), Math.round(yy), Math.max(1, w - 4), 4, 18); rect(g, Math.round(xx - w / 2 + 1 + (i + Math.floor(t * 30)) % 3), Math.round(yy), 1, 3, i & 1 ? 19 : 20); }
    }
    q = num(o.jet);
    if (q > 0 && q < 1) {                                            // his blood, into his cup
      c = cupAt(o.js, t, cx, o); x0 = o.jx - cx; y0 = fy + o.jy; x = c.x; y = fy + c.y - RIM - 1;
      for (i = 0; i < 16; i++) { u = q * 1.7 - i * 0.045; if (u <= 0 || u >= 1) continue; rect(g, Math.round(x0 + (x - x0) * u), Math.round(y0 + (y - y0) * u - 4 * 26 * u * (1 - u)), i < 5 ? 3 : 2, i < 9 ? 3 : 2, i % 3 ? 18 : 19); }
    }
    u = num(o.dome);
    if (u > 0 && o.domeOn) { x = Math.round(o.domeX - cx); y = fy + 3 - Math.round((1 - u) * 150); g.drawImage(K.dome, x - 33, y - 61); g.drawImage(K.pinch, x - 28, y - 61 - 57 - Math.round(num(o.domeUp) * 90)); }
    for (i = 0; i < 4; i++) g.drawImage(K.near, [-62, -8, 118, 172][i] - Math.round(cx * 1.35), fy + 13 + (i & 1) * 2);
  }

  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.feast = { bg: bg, fg: fg, prime: build,
    // For the movement: where a cup is in the world, and the height of its rim.
    cup: function (side, t, camx, o) { var c = cupAt(side, t, camx, o); return { x: c.x + camx, y: c.y - RIM }; } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
