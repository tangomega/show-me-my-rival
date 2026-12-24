// SHOW ME MY RIVAL — the picture of room stage (ROOMS.md section 3).
//
//   act one  a decayed theatre seen from the seats: a painted nave with a painted moon, red curtains, the backs of hoods in front of us.
//   act two  the set turns on its axles: raw wood and canvas at the sides, and behind the fighters the house, which looks back.
//
// Three great lamps hang over both acts, one for each move. Lit, a lamp throws its colour down on the boards.
// Rows are measured from the feet line: fy = 0 is o.floorY, negative is up. Static layers are baked once.
// What the phrases move (src/scenes/_moves_stage.js): o.fl a flat, o.bags, o.traps, o.ropes, o.sheet and o.rip the shadow
// screen, o.spot one white light, o.fall the curtain as a blade, o.close the curtain as a curtain, o.ovation, o.hot, o.gone, o.wait.
(function (R) {
  'use strict';
  var Pix = R.Pix, P = R.Pal.hex, PAD = 72, LW = 180 + PAD * 2, UP = 184, DOWN = 34, MOVES = ['S', 'G', 'F'], T = null;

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
  function image(w, h, fn) { var im = Pix.make(w, h), x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) im.d[y * w + x] = fn(x, y) || 0; return im; }
  function layer(up, down, fn) { return { cv: bake(image(LW, up + down, function (x, y) { return fn(x - PAD, y - up); })), up: up }; }
  function show(g, l, f, cx, fy) { if (l.cv) g.drawImage(l.cv, -PAD - Math.round(cx * f), fy - l.up); }
  function rect(g, x, y, w, h, c) { g.fillStyle = P[c]; g.fillRect(x, y, w, h); }
  function put(g, cv, x, y) { if (cv) g.drawImage(cv, Math.round(x), Math.round(y)); }

  // ---- cloth ---------------------------------------------------------------------------------------
  function red(x, y, s) { var f = Math.sin(x * 0.62 + Math.sin(x * 0.17 + s) * 1.7 + Math.sin(y * 0.021 + s) * 0.5); return f > 0.72 ? 18 : f > -0.05 ? 17 : f > -0.7 ? 16 : 1; }
  // The painted nave. Flat colours, hard edges, and everywhere the cloth it is painted on shows through.
  function paint(x, y) {
    var c, u, v, d = Math.sqrt((x - 70) * (x - 70) + (y + 74) * (y + 74)), w = Math.sin(x * 0.11 + Math.sin(y * 0.03) * 0.8);
    if (y > -17 + (rnd(x >> 2, 0, 3) < 0.2 ? 1 : 0)) return y > -13 ? 0 : 1;
    if (y > -19) return y === -18 ? 13 : 14;                                       // the batten it is nailed to
    c = y < -112 ? 2 : y < -60 + Math.sin(x * 0.09) * 4 ? 26 : 4;
    if (d < 22) c = d > 20.6 ? 5 : d > 17 ? 8 : Math.abs(y + 72 - Math.sqrt(Math.max(0, 1 - Math.pow((x - 70) / 14, 2))) * 5) < 1 && Math.abs(x - 70) < 14 ? 3 : (x * 3 + y * 5) % 11 === 0 ? 6 : 7;      // a paper moon with its eye shut
    else if (d < 28 && y < -60 && dth(x, y, 1)) c = 27;
    u = Math.abs(wrap(x - 70 + 42, 84) - 42);
    v = y < -88 ? 36 - Math.pow((-88 - y) / 44, 1.8) * 36 : 36;                    // pointed arches
    if (y < -132 || u > v) { c = u - v < 1.5 && y > -132 ? 6 : u > 40.6 ? 5 : u > 39 ? 3 : 4; if (c === 4 && (-y % 13 === 0 || dth(x, y, 1) && y < -110)) c = 3; }
    if (y > -50 && u <= v) { c = y > -48 && ((x + (y + 50) * (x - 90) * 0.02 | 0) % 17 === 0 || y % 11 === 0) ? 4 : 5; if (y > -30) c = c === 5 ? 6 : 5; }        // the painted floor, paler as it comes
    if (rnd(x >> 1, 7, 4) < 0.05 && y > -112 && y < -112 + rnd(x >> 1, 8, 4) * 60) c = c > 3 && c < 9 ? c - 1 : c;      // paint that ran
    if (w > 0.93) c = c === 26 ? 2 : c === 27 ? 26 : c > 3 && c < 10 ? c - 1 : c;                   // folds
    u = Math.abs(x - 128 + (y + 70) * 0.3); if (y > -92 && y < -52 && u < 5 - Math.abs(y + 72) * 0.24) c = u > 3 - Math.abs(y + 72) * 0.24 ? 12 : y % 9 === 0 ? 14 : 1;      // a tear
    if (x > 18 && x < 32 && y > -44 && y < -32) c = x === 19 || x === 31 || y === -43 || y === -33 ? (x + y & 1 ? 12 : c) : 7;       // a patch
    return c;
  }
  function boards(back) {
    return function (x, y) {
      var r = y < -9 ? 0 : y < -4 ? 1 : y < 2 ? 2 : y < 11 ? 3 : y < 21 ? 4 : 5, w = 30 + r * 9, e = wrap(x + r * 23, w), n = rnd(Math.floor((x + r * 23) / w), r, 9), c;
      if (!back && y > 13) return y === 14 ? 12 : y === 15 ? 24 : y > 20 ? 1 : dth(x, y, 1) ? 14 : 15;                  // the lip
      if (y === -13) return 12;
      if (y === -9 || y === -4 || y === 2 || y === 11 || y === 21 || e === 0) return 15;
      if (e === 2 && (y === -7 || y === -1 || y === 6 || y === 16)) return 5;
      c = n < 0.24 ? 15 : 14;
      if (n > 0.5 && rnd(x >> 3, y, 10) < 0.22 && c === 14) c = 13;
      if (back && y > 16 && dth(x, y, y > 25 ? 3 : y > 21 ? 2 : 1)) c = 1;
      return c;
    };
  }
  // ---- the hoods: seen from behind (act one), and from the front (act two). w = half width of the hood --------------
  function nape(w) {
    return bake(Pix.outline(image(w * 4 + 2, w * 3, function (x, y) {
      var X = x - w * 2, q = y < w * 1.6 ? w * Math.sqrt(Math.max(0, 1 - Math.pow((y - w * 1.05) / (w * 1.05), 2) * (y < w ? 1 : 0.5))) : w + Math.pow((y - w * 1.6) / (w * 1.4), 0.5) * w, d;
      if (y < 1 || Math.abs(X) > q) return 0;
      d = q - Math.abs(X);
      return y < w * 1.6 ? (d < 1.3 ? (y < w ? 13 : 14) : y < w * 0.5 && d < 4 ? 14 : (X + (y >> 2)) % 5 === 0 ? 1 : 15) : d < 1.4 ? 14 : (X * 2 + y) % 9 < 2 ? 1 : 15;
    }), 1));
  }
  function hood(w, dark, lit) {                                // dark: 0 near .. 2 far. lit: how the footlights catch it
    var A = [[5, 4, 13], [4, 3, 14], [3, 2, 5]][dark];
    return bake(Pix.outline(image(w * 4 + 2, w * 3 + 2, function (x, y) {
      var X = x - w * 2, q = y < w * 1.7 ? w * Math.sqrt(Math.max(0, 1 - Math.pow((y - w * 1.1) / (w * 1.1), 2) * (y < w ? 1 : 0.4))) : w + Math.pow((y - w * 1.7) / (w * 1.3), 0.5) * w * 0.9, d, f;
      if (y < 1 || Math.abs(X) > q) return 0;
      d = q - Math.abs(X); f = Math.pow(X / (w * 0.62), 2) + Math.pow((y - w * 1.12) / (w * 0.72), 2);
      if (f < 1) return 1;
      if (f < 1.5 && y > w) return lit ? A[2] : A[0];
      return y < w * 1.7 ? (d < 1.2 ? A[1] : (X + (y >> 1)) % 4 === 0 ? A[1] : A[0]) : (X * 2 + 60) % 7 < 2 ? 1 : d < 2 ? A[1] : A[lit && y < w * 2 ? 0 : 1];
    }), 1));
  }
  function riser() {                                           // one of them on its feet, clapping over its head: two frames
    return [0, 1].map(function (k) {
      return bake(Pix.outline(image(40, 82, function (x, y) {
        var X = x - 19.5, s = Math.abs(X), h = k ? 2 : 8, q = y < 28 ? 9.5 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 21) / 10, 2) * (y < 21 ? 1 : 0.3))) : Math.min(17, 10 + (y - 28) * 0.5);
        if (y < 6) return Math.abs(s - h) < 2.2 && y ? (y < 2 || s > h ? 9 : 10) : 0;
        if (y < 36 && Math.abs(s - h - (17 - h) * Math.min(1, (y - 6) / 12)) < 1.8 && s > q + 1.5) return 14;
        if (y < 11 || s > q) return 0;
        return q - s < 1.4 ? 13 : q - s < 3 && y < 34 ? 14 : (X + (y >> 3) + 40.5) % 6 === 0 ? 1 : 15;
      }), 1));
    });
  }

  // ---- lamps ------------------------------------------------------------------------------------------
  var LX = [46, 90, 134], LF = 0.12, LY = -103, HUE = [[16, 17, 18, 19], [26, 26, 27, 28], [2, 29, 29, 30]];
  var GLYPH = [
    ['.......11', '......111', '.....111.', '....111..', '1..111...', '11111....', '.111.....', '1111.....', '11.11....'],
    ['111111111', '1.......1', '1..111..1', '1..111..1', '1..111..1', '11..1..11', '.1..1..1.', '.11...11.', '...111...'],
    ['.1111111.', '111111111', '1..111..1', '1...1...1', '11.111.11', '111111111', '.11...11.', '..11111..', '...111...']];
  function lampImg(i, lit) {
    var im = image(29, 27, function (x, y) {
      var X = x - 14, Y = y - 16, r = Math.sqrt(X * X + Y * Y), H = lit ? HUE[i] : [1, 4, 5, 6];
      if (y < 5) return Math.abs(X) < 1 ? 6 : 0;
      if (Math.abs(X) > 10 && Math.abs(X) < 13 && y > 5 && y < 18) return X < 0 ? 6 : 4;             // the yoke
      if (y === 5 && Math.abs(X) < 13) return 6;
      if (r < 7.4) return lit ? (r > 6.4 ? H[3] : r < 5.4 && r > 0 ? 22 : 23) : r > 6.4 ? H[2] : H[0];
      if (r < 10) return r > 9 ? 1 : lit ? (Y > 2 ? 21 : 25) : X + Y < -5 ? 7 : Y > 4 ? 4 : 5;
      return 0;
    }), k, j;
    for (k = 0; k < 9; k++) for (j = 0; j < 9; j++) if (GLYPH[i][k][j] === '1') Pix.set(im, 10 + j, 12 + k, lit ? 1 : 8);
    return bake(im);
  }
  function beamImg(i) {                                        // the cone, and the pool it makes on the boards
    var c = HUE[i];
    return bake(image(64, 118, function (x, y) {
      var X = Math.abs(x - 31.5), w = 6 + y * 0.215, r = Math.sqrt(X * X / 900 + Math.pow((y - 106) / 11, 2)), e;
      if (y > 95) { if (r < 1) return r > 0.9 ? c[3] : r < 0.55 ? (dth(x, y, 2) ? c[3] : c[2]) : dth(x, y, 1) ? c[3] : c[2]; if (y > 106) return 0; }
      if (X > w || y > 104) return 0;
      e = X / w;
      return dth(x, y, e > 0.8 ? 1 : 2) ? (e < 0.45 && dth(x >> 1, y >> 1, 1) ? c[2] : c[1] === 26 ? 27 : c[1]) : 0;
    }));
  }
  function ringImg(i) { return bake(image(64, 24, function (x, y) { var r = Math.sqrt(Math.pow((x - 31.5) / 30, 2) + Math.pow((y - 11.5) / 11, 2)); return r < 1 && r > 0.88 && (x >> 2) % 2 ? HUE[i][2] : 0; })); }

  // ---- painted flats: a moon, a bell, a door. Their fronts, their backs, and both cut in two --------------------------
  var FW = 52, FH = 72;
  function flatPx(k, back) {
    return function (x, y) {
      var X = x - 25.5, Y = y - 38, r = Math.sqrt(X * X + Y * Y * 0.9), in_, q, edge;
      if (k === 0) { in_ = r < 25; edge = r > 23.4; }
      else if (k === 1) { q = y < 14 ? 0 : 10 + Math.pow((y - 14) / 48, 2.6) * 14 + Math.min(4, (y - 14) * 0.6); in_ = (y >= 14 && y < 64 && Math.abs(X) < q) || (y > 6 && y < 15 && Math.abs(X) < 6 && Math.abs(X) > 2) || y > 63 && y < 69 && Math.abs(X) < 4; edge = in_ && (Math.abs(X) > q - 1.7 || y > 62); }
      else { q = y < 24 ? 25 - Math.pow((24 - y) / 24, 1.7) * 25 : 25; in_ = Math.abs(X) < q; edge = Math.abs(X) > q - 1.8; }
      if (!in_) return 0;
      if (edge) return back ? 24 : 12;
      if (back) return Math.abs(X) < 2 || Math.abs(y - 46) < 2 || Math.abs(y - 46 - X) < 1.5 ? (y % 9 === 0 ? 24 : 14) : (x * 7 + y * 3) % 23 === 0 ? 12 : 13;
      if (k === 0) return Math.abs(Y - 3 - Math.sqrt(Math.max(0, 1 - X * X / 260)) * 7) < 1.1 && Math.abs(X) < 16 ? 1 : (X + 9) * (X + 9) + (Y + 11) * (Y + 11) < 14 || (X - 11) * (X - 11) + (Y + 7) * (Y + 7) < 8 ? 8 : r > 19 && X > 4 ? 8 : 9;
      if (k === 1) return y > 54 && y < 58 || y > 20 && y < 23 ? 21 : X < -q * 0.45 ? 24 : X > q * 0.25 && X < q * 0.55 ? 22 : 25;
      return Math.abs(X) < 1 ? 1 : y > 24 && (y % 17 < 2) ? (Math.abs(X) > 18 ? 25 : 5) : Math.abs(X) > 4 && Math.abs(X) < 6 && y > 42 && y < 49 ? 21 : (x % 6 === 0) ? 2 : X < 0 ? 17 : 16;
    };
  }
  function buildFlats() {
    var k, b, h, o = [], full;
    for (k = 0; k < 3; k++) for (b = 0; b < 2; b++) {
      full = image(FW, FH, flatPx(k, b)); o.push(bake(full));
      for (h = 0; h < 2; h++) o.push(bake(image(FW, FH, function (x, y) { var s = y - 36 + (x - 26) * 0.42; return (h ? s >= 0 : s < 0) ? (Math.abs(s) < 1.2 && Pix.get(full, x, y) ? 23 : Pix.get(full, x, y)) : 0; })));
    }
    return o;                                                  // [k][back][whole, above the cut, below it]
  }

  // ---- shadows ------------------------------------------------------------------------------------------
  // A body's silhouette in one colour; big: twice the size with its steps rounded off; holes: every other pixel.
  function frameOf(a) {
    var d = a.def, t = a.t, n = a.f1 - a.f0 + 1, F = R.Art.frameAt;
    if (a.seg > 0) return a.f0 + Math.min(n - 1, Math.floor(n * t / (a.seg * 1000)));
    if (t < d.total) return F(d, t);
    if (d.loopFrom && d.tail > 0) return F(d, d.total - d.tail + (t - d.total) % d.tail);
    return d.loop ? F(d, t % d.total) : d.n - 1;
  }
  var SH = {};
  function shade(who, clip, f, flip, col, big, holes) {
    var row = SH[who + clip] || (SH[who + clip] = []), key = (((f * 2 + (flip ? 1 : 0)) * 2 + big) * 2 + holes) * 32 + col, s, im;
    if (row[key] !== undefined) return row[key];
    s = R.Art.frameImg(who, clip, f); if (flip) s = Pix.flipX(s);
    im = image(s.w * (1 + big), s.h * (1 + big), function (x, y) {
      var X = big ? x >> 1 : x, Y = big ? y >> 1 : y, c = Pix.get(s, X, Y), a, b, m, n;
      if (big) {
        a = !!Pix.get(s, X - 1, Y); b = !!Pix.get(s, X, Y - 1); m = !!Pix.get(s, X + 1, Y); n = !!Pix.get(s, X, Y + 1);
        c = !!c; if (!(y & 1) && !(x & 1) && a === b && a !== m && b !== n) c = a; else if (!(y & 1) && x & 1 && b === m && b !== a && m !== n) c = b; else if (y & 1 && !(x & 1) && a === n && a !== b && n !== m) c = a; else if (y & 1 && x & 1 && n === m && n !== a && m !== b) c = n;
      }
      return c && !(holes && (x + y & 1)) ? col : 0;
    });
    return (row[key] = bake(im));
  }
  function cast(g, cv, x, y) { if (cv) g.drawImage(cv, Math.round(x) - (cv.width >> 1), Math.round(y) - cv.height); }
  var HN = 24, late = { i: 0, t: -1, at: [] };                 // where the Rival was: its shadow is late
  (function () { for (var i = 0; i < HN; i++) late.at.push({ who: '', clip: '', f: 0, x: 0, y: 0, flip: false, on: false }); })();
  function remember(t, a) {
    var i, q;
    if (t < late.t || t - late.t > 0.5) for (i = 0; i < HN; i++) late.at[i].on = false;
    if (t === late.t) return;
    late.t = t; late.i = (late.i + 1) % HN; q = late.at[late.i];
    q.who = a.who; q.clip = a.clip; q.f = frameOf(a); q.x = a.x; q.y = a.y; q.flip = a.flip; q.on = !a.hidden && !a.sink;
  }
  var PO = { flip: false, alpha: 1, mask: undefined };
  function person(g, a, cx, fy) { if (a.hidden) return; PO.flip = a.flip; PO.mask = a.mask || undefined; R.Art.fighter(g, a.who, a.clip, frameOf(a), Math.round(a.x - cx), fy + Math.round(a.y), PO); }

  var FACE = ['..1111111..', '.1aaaaaaa1.', '1aaaaaaaab1', '1aaaaaaaab1', '1a11aaa11b1', '1a111a111b1', '1aa1aaa1ab1', '1aaaaaaabb1', '1aaaaaaabb1', '.1aa111ab1.', '.1baaaabb1.', '..1baabb1..', '...11111...'];
  var HEADS = [];
  (function () {                                               // the house: row, x, size of the row's hoods
    var r, i, n;
    for (r = 0; r < 3; r++) for (i = 0, n = [15, 11, 9][r]; i < n; i++) HEADS.push({ r: r, x: 90 + (i - (n - 1) / 2) * [14, 20, 29][r] + (rnd(i, r, 21) - 0.5) * 5, d: rnd(i, r, 22), s: i & 1 });
  })();
  var RW = [4, 6, 9], RY = [-47, -34, -15], RF = [0.2, 0.28, 0.38];
  var BACKS = [[-30, 0], [2, 1], [36, 0], [70, 1], [107, 0], [141, 1], [176, 0], [210, 1]];

  function build() {
    var i, im;
    T = {};
    T.cloth = layer(UP, 0, paint);
    T.flat1 = layer(UP, 0, function (x, y) {                   // painted pillars on canvas: the wings
      var u = x < 90 ? x + 6 : 186 - x, w = y > -10 ? 27 : y > -14 ? 25 : 21 + (y < -128 ? 5 : 0);
      if (u > w || u < -40) return 0;
      return u > w - 1 ? 13 : u === w - 1 ? 12 : y > -14 ? 6 : u % 7 === 2 ? 3 : u % 7 === 4 ? 6 : -y % 27 === 0 ? 3 : 5;
    });
    T.drape = layer(UP, 0, function (x, y) {                   // the house curtain, tied back; and its border above
      var u = x < 90 ? x : 180 - x, a = 6 + Math.pow(Math.abs(clamp(y + 62, -90, 62)) / 90, 1.6) * 24 - (y > -62 ? 2 : 0), e, b;
      e = -139 + Math.abs(Math.sin((x - 90) * Math.PI / 45)) * 15; if (rnd(x >> 3, 1, 14) < 0.12) e -= 6;
      if (y < e) return y > e - 2 ? 25 : y > e - 4 ? 24 : red(x, y * 3, 5);
      if (u < a) { if (Math.abs(y + 62) < 2) return 25; b = red(u * 1.2, y, 2); return y > -5 + (rnd(x >> 1, 2, 14) * 5 | 0) ? 0 : u > a - 1 ? 18 : y > -9 ? 24 : b; }
      return 0;
    });
    T.floor = [layer(13, DOWN, boards(0)), layer(13, DOWN, boards(1))];
    // Act two: the house from the boards. Tiers with their gilt, the way out far at the back, haze from the footlights.
    T.house = layer(UP, 0, function (x, y) {
      var a = (x - 90) * (x - 90) * 0.0016, c = y < -132 ? 1 : 2, k, t, X = Math.abs(x - 90);
      for (k = 0; k < 2; k++) {
        t = -66 - k * 33 + a * (1 + k * 0.5);                  // the rail of a tier
        if (y > t - 14 && y < t) c = y > t - 12 && wrap(x, 11) < 7 && y > t - 9 + Math.abs(wrap(x, 11) - 3) ? 3 : 1;
        if (y >= t && y < t + 9) c = y < t + 1 ? 24 : y > t + 8 ? 1 : wrap(x, 22) < 2 ? 24 : wrap(x + 11, 22) < 3 && y > t + 3 && y < t + 6 ? 24 : y > t + 6 ? 16 : 17;
      }
      if (X < 5 && y > -82 && y < -67) c = X > 2 || y < -79 ? 14 : 25;
      if (y > -46) c = y > -26 ? (dth(x, y, y > -19 ? 3 : 2) ? 26 : 3) : dth(x, y, y > -36 ? 2 : 1) ? 26 : 2;
      return c;
    });
    T.back = layer(UP, 0, function (x, y) {                    // the same flats, from the side nobody was meant to see
      var u = x < 90 ? x + 4 : 184 - x, w = 25, d;
      if (u > w || u < -60) return 0;
      if (u > w - 3) return u === w ? 24 : 14;
      d = wrap(u + y, 46);
      if (Math.abs(-y % 44) < 3) return -y % 44 === 0 ? 24 : 14;
      if (d < 2) return 14;
      return (x * 5 + y * 3) % 31 === 0 ? 12 : u < 1 ? 15 : (x + y * 2) % 13 === 0 ? 14 : 13;
    });
    if (T.back.cv && R.Font) {                                 // stencilled, so that nobody hangs the wrong night
      im = T.back.cv.getContext('2d');
      R.Font.draw(im, 'I', PAD + 9, UP - 68, 1); R.Font.draw(im, 'VI', PAD + 166, UP - 68, 1);
    }
    T.nape = [nape(9), nape(11)];
    T.up = [hood(9, 0, 0), hood(11, 0, 0)];
    T.hood = [hood(4, 2, 0), hood(6, 1, 1), hood(9, 0, 1)];
    T.riser = riser();
    T.lamp = []; T.beam = []; T.ring = [];
    for (i = 0; i < 3; i++) { T.lamp.push(lampImg(i, 0), lampImg(i, 1)); T.beam.push(beamImg(i)); T.ring.push(ringImg(i)); }
    T.halo = [0, 1, 2].map(function (i) { return bake(image(45, 45, function (x, y) { var r = Math.sqrt((x - 22) * (x - 22) + (y - 22) * (y - 22)); return r < 22 && r > 8 && dth(x, y, 1) ? HUE[i][r < 15 ? 3 : 2] : 0; })); });
    T.flats = buildFlats();
    T.bag = bake(Pix.outline(image(18, 24, function (x, y) {
      var X = x - 8.5, q = y < 5 ? 2 : y < 8 ? 3 + (y - 5) : 7.4 - Math.pow(Math.max(0, y - 19) / 4, 2) * 3;
      if (y < 1 || y > 22 || Math.abs(X) > q) return 0;
      return y === 5 || y === 6 ? 25 : X < -3 ? 14 : X > 3 && y < 18 ? 12 : (x + y * 3) % 8 === 0 ? 14 : 13;
    }), 1));
    im = image(200, UP + 4, function (x, y) { var c = red(x, y, 1); return y > UP - 4 ? (y > UP + 2 ? 9 : y > UP ? 6 : 5) : y > UP - 9 ? (x % 4 ? 25 : 24) : y > UP - 12 ? 16 : c; });       // its hem is iron
    T.curtain = bake(im); T.unlit = bake(Pix.remapped(im, { 18: 17, 17: 16, 16: 1, 25: 24, 24: 14, 9: 6, 6: 4, 5: 3 }));
    im = image(150, 118, function (x, y) {
      var X = x - 75, d = Math.sqrt(X * X * 0.7 + (y - 68) * (y - 68)), f = Math.sin(x * 0.2 + Math.sin(y * 0.05)) > 0.9;
      if (y < 3) return y ? 14 : 13;
      if (y > 115 + rnd(x >> 1, 1, 18) * 2) return 0;
      if (X < -72 || X > 72) return 12;
      return d < 30 ? (dth(x, y, 1) && d > 24 ? 22 : 23) : d < 44 ? (dth(x, y, d > 37 ? 2 : 1) ? 11 : 22) : d < 62 ? (f || dth(x, y, d > 53 ? 2 : 0) ? 12 : 11) : f ? 13 : 12;
    });
    T.sheet = bake(im);
    T.rags = [0, 1, 2, 3].map(function (k) { return bake(image(150, 118, function (x, y) { var a = y * 150 < x * 118, b = y * 150 < (150 - x) * 118; return (a ? b ? 0 : 3 : b ? 2 : 1) === k ? Pix.get(im, x, y) : 0; })); });
    T.spot = bake(image(76, 200, function (x, y) {             // one white light
      var X = Math.abs(x - 37.5), w = 7 + y * 0.12, r = Math.sqrt(X * X / 1296 + Math.pow((y - 186) / 12, 2));
      if (r < 1) return r > 0.92 ? 10 : r < 0.6 ? (dth(x, y, 3) ? 11 : 10) : dth(x, y, 2) ? 11 : 12;
      if (X > w || y > 186) return 0;
      return X > w * 0.78 ? (dth(x, y, 2) ? 5 : 0) : X > w * 0.45 ? (dth(x, y, 2) ? 6 : 5) : dth(x, y, 2) ? 7 : 6;
    }));
    im = Pix.parse(FACE); T.face = bake(im); T.big = bake(image(33, 39, function (x, y) { return Pix.get(im, x / 3 | 0, y / 3 | 0); }));
    T.night = bake(image(182, UP + DOWN, function (x, y) { return x + y & 1 ? 1 : 0; }));
  }

  // How brightly lamp i burns: the rules' own value, held back until the blow lands (o.wait), put out as it lands (o.gone).
  function burn(o, i) {
    var m = MOVES[i], v = o.lamp ? num(o.lamp[m]) : 0;
    if (o.wait === m || (o.gone && o.gone[m])) v = 0;
    return Math.max(v, o.hot ? num(o.hot[m]) : 0, o.held ? num(o.held[m]) : 0);
  }
  function lit(o) { return clamp(burn(o, 0) + burn(o, 1) + burn(o, 2), 0, 3); }

  function lights(g, t, cx, fy, o) {                           // the pools and cones, behind everybody
    var i, v, x;
    for (i = 0; i < 3; i++) {
      x = LX[i] - Math.round(cx * LF) - 32; v = burn(o, i);
      if (v > 0.6 || (v > 0.15 && Math.floor(t * 24) & 1)) put(g, T.beam[i], x, fy + LY);
      else if (lit(o) < 1.9 || Math.floor(t * 3) & 1) put(g, T.ring[i], x, fy - 9);           // with two lit, the last mark blinks
    }
  }
  function lamps(g, t, cx, fy, o) {
    var i, v, x, y, sw, on, ly = Math.max(LY, num(o.top) - fy + 24);          // low arenas: the bar hangs lower
    rect(g, 0, fy + ly - 17, 180, 2, 1); rect(g, 0, fy + ly - 18, 180, 1, 5);
    for (i = 0; i < 3; i++) {
      v = burn(o, i); on = v > 0.6 || (v > 0.15 && Math.floor(t * 24) & 1);
      sw = Math.round(Math.sin(t * 0.9 + i * 2) * 0.8 + num(o.sway) * Math.sin(t * 11 + i) * 3);
      x = LX[i] - Math.round(cx * LF) - 14 + sw; y = fy + ly - 16;
      if (on) put(g, T.halo[i], x - 8, y - 6);
      put(g, T.lamp[i * 2 + (on ? 1 : 0)], x, y);
      if (on) { v = wrap(t * 7 + i * 5, 40); rect(g, x + 14 + Math.round(Math.sin(v + i) * 9), y + 34 + Math.round(v * 1.4), 1, 1, HUE[i][3]); }
    }
  }
  function eyes(g, x, y, w, c) { rect(g, x - w, y, w > 2 ? 2 : 1, 1, c); rect(g, x + w - (w > 2 ? 1 : 0), y, w > 2 ? 2 : 1, 1, c); }

  // The dead, from the boards. The more lamps burn, the nearer they lean and the more of them open their eyes.
  function crowd(g, t, cx, fy, n, o) {
    var i, q, w, x, y, lean, k = n / 3, look = clamp((num(o.you && o.you.x) - 90) / 60, -1, 1);
    for (i = 0; i < HEADS.length; i++) {
      q = HEADS[i]; w = RW[q.r]; x = Math.round(q.x - cx * RF[q.r]);
      if (x < -20 || x > 200) continue;
      lean = clamp(k * 1.7 - q.d * 0.7, 0, 1);
      y = fy + RY[q.r] - w * 2 + 2 - Math.round(lean * (3 + q.r * 2)) + (Math.sin(t * 0.8 + q.d * 9) > 0.7 ? 1 : 0) - Math.round(num(o.stand) * (8 + q.r * 5));
      if (q.r === 2) x += Math.round(lean * (90 - q.x) * 0.06);
      put(g, T.hood[q.r], x - w * 2 - 1, y);
      if (q.d < 0.25 + k * 0.8 && h32(i, Math.floor(t * 1.7 + q.d * 5), 23) % 13) eyes(g, x + Math.round(look * (1 + q.r * 0.5)), y + Math.round(w * 1.1), 1 + q.r, q.r === 2 ? (n > 1.9 ? 22 : 10) : q.r ? 9 : 7);
    }
  }
  function foots(g, t, cx, fy, back) {                         // footlights: brass shells in front, or little fires seen from behind
    var i, x, f;
    for (i = -1; i < 9; i++) {
      x = Math.round(12 + i * 26 - cx * (back ? 0.66 : 1.15)); if (x < -8 || x > 188) continue;
      f = h32(i, Math.floor(t * 9), 31) % 3;
      if (back) { rect(g, x - 4, fy - 15, 9, 3, 1); rect(g, x - 3, fy - 16, 7, 1, f ? 21 : 20); rect(g, x - 1, fy - 17 - (f > 1 ? 1 : 0), 3, 1, 22); }
      else { rect(g, x - 5, fy + 13, 11, 5, 1); rect(g, x - 4, fy + 14, 9, 3, 24); rect(g, x - 3, fy + 13, 7, 1, f ? 22 : 21); rect(g, x - 4, fy + 17, 9, 1, 25); rect(g, x - 1, fy + 12 - (f > 1 ? 1 : 0), 3, 1, 23); }
    }
  }
  function flat(g, o, cx, fy, back) {                          // q: k which, x, y above the boards, cut 0..1, tip 0..1 falling toward d
    var q = o.fl, b, x, y, h, i;
    if (!q || !q.on) return;
    b = (q.k * 2 + (back ? 1 : 0)) * 3; x = Math.round(q.x - cx) - 26; y = fy + Math.round(q.y) - FH + 2;
    if (!q.cut && !q.tip) for (i = 0; i < 2; i++) rect(g, x + 14 + i * 24, y - 160, 1, 164 + (q.k ? 0 : 6), 12);
    if (q.tip) { h = Math.max(9, Math.round(FH * Math.cos(q.tip * 1.571))); i = Math.round(q.tip * 26 * q.d); if (T.flats[b]) g.drawImage(T.flats[b], x + i, fy + 5 - h, FW, h); }
    else if (q.cut) { put(g, T.flats[b + 2], x, y); if (q.cut < 1) put(g, T.flats[b + 1], x - Math.round(q.cut * 24), y + Math.round(q.cut * 11 + q.cut * q.cut * 44)); }
    else put(g, T.flats[b], x, y);
  }
  function machines(g, o, cx, fy) {                            // trapdoors, ropes and what hangs on them
    var i, q, x, y, n, dx, u;
    for (i = 0; o.traps && i < 2; i++) {
      q = o.traps[i]; if (!(q.u > 0)) continue;
      x = Math.round(q.x - cx); n = Math.round(17 * q.u);
      rect(g, x - 18, fy - 5, 37, 13, 15); rect(g, x - n, fy - 4, n * 2 + 1, 11, 1); rect(g, x - n, fy - 4, n * 2 + 1, 1, 12);
      n = Math.round(9 * q.u); rect(g, x - 19, fy - 4 - n, 2, n + 10, 13); rect(g, x + 18, fy - 4 - n, 2, n + 10, 13);
    }
    for (i = 0; o.ropes && i < 2; i++) {
      q = o.ropes[i]; if (!q.a) continue;
      x = q.x - cx; y = -175; dx = q.a.x + (q.a.flip ? -4 : 4) - cx; n = Math.round(q.a.y - 40);
      for (u = y; u < n; u += 2) rect(g, Math.round(x + (dx - x) * (u - y) / (n - y)), fy + u, 1, 2, u & 2 ? 11 : 12);
    }
    for (i = 0; o.bags && i < 2; i++) {
      q = o.bags[i]; if (!q.on) continue;
      x = Math.round(q.x - cx); y = fy + Math.round(q.y);
      if (q.on === 1) rect(g, x, y - 200, 1, 178, 12); else rect(g, x, y - 30 + (q.y < -4 ? 0 : 6), 1, 9, 12);
      put(g, T.bag, x - 9, y - 23);
    }
  }

  function setOne(g, t, cx, fy, o) {
    var q, i;
    show(g, T.cloth, 0.3, cx, fy);
    rect(g, 0, fy - 13, 180, 1, 1);
    if (o.who) {
      q = late.at[(late.i + HN - 11) % HN];
      if (q.on && q.who) cast(g, shade(q.who, q.clip, q.f, q.flip, 3, 1, 1), 90 + (q.x - cx - 90) * 1.12, fy - 15 + q.y);
    }
    show(g, T.flat1, 0.5, cx, fy);
    show(g, T.floor[0], 1, cx, fy);
    for (i = 0; i < 2; i++) rect(g, Math.round((i ? 128 : 52) - cx) - 17, fy - 3, 35, 1, 15);
    show(g, T.drape, 0.72, cx, fy);
  }
  function setTwo(g, t, cx, fy, o) {
    show(g, T.house, 0.12, cx, fy);
    crowd(g, t, cx, fy, lit(o), o);
    show(g, T.floor[1], 1, cx, fy);
    foots(g, t, cx, fy, true);
    show(g, T.back, 0.72, cx, fy);
  }
  var COLS = 6;
  function bg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = Math.round(o.floorY - num(cam && cam.y)), turn = clamp(num(o.turn), 0, 1), i, q, c, x, y, dark, a, k;
    if (!T) build();
    if (o.who) remember(t, o.who);
    if (turn <= 0) setOne(g, t, cx, fy, o);
    else if (turn >= 1) setTwo(g, t, cx, fy, o);
    else {                                                     // the set stands on axles: panel after panel comes round
      rect(g, 0, 0, 180, o.bottom, 1);
      for (i = 0; i < COLS; i++) {
        q = clamp(turn * 1.75 - i * 0.15, 0, 1); c = Math.abs(Math.cos(q * Math.PI)); x = i * 30;
        if (c > 0.04) {
          g.save(); g.beginPath(); g.rect(Math.round(x + 15 - 15 * c), 0, Math.max(1, Math.round(30 * c)), o.bottom); g.clip();
          g.translate(x + 15, 0); g.scale(c, 1); g.translate(-x - 15, 0);
          if (q > 0.5) setTwo(g, t, cx, fy, o); else setOne(g, t, cx, fy, o);
          g.restore();
        }
        if (c < 0.97) { k = Math.round(15 * c); rect(g, x + 15 - k, 0, 2, fy - 12, 24); rect(g, x + 13 + k, 0, 2, fy - 12, 14); }
      }
      show(g, T.floor[turn > 0.5 ? 1 : 0], 1, cx, fy);
    }
    lights(g, t, cx, fy, o);
    if (turn >= 1) for (i = 0; i < 2; i++) {                   // the footlights are behind them now: they fall toward us
      a = i ? o.you : null; q = i ? null : late.at[(late.i + HN - 9) % HN];
      if (i ? !a || a.hidden || a.sink : !q.on || !q.who) continue;
      c = i ? shade(a.who, a.clip, frameOf(a), a.flip, 1, 0, 1) : shade(q.who, q.clip, q.f, q.flip, 1, 0, 1);
      if (!c) continue;
      if (i) q = a;
      g.save(); g.beginPath(); g.rect(0, fy + 1, 180, 40); g.clip(); g.translate(0, fy + 2); g.scale(1, i ? -0.7 : -1); g.drawImage(c, Math.round(q.x - cx) - (c.width >> 1), Math.round(q.y) - c.height); g.restore();
    }
    machines(g, o, cx, fy);
    lamps(g, t, cx, fy, o);
    a = o.you;
    if (turn > 0.5 && a && !a.hidden && !a.sink) {             // and they draw a thread of light around the darker of the two
      c = shade(a.who, a.clip, frameOf(a), a.flip, 12, 0, 0); x = Math.round(a.x - cx); y = fy + a.y;
      cast(g, c, x - 1, y); cast(g, c, x + 1, y); cast(g, c, x, y - 1);
    }
    if (!(o.fl && o.fl.front)) flat(g, o, cx, fy, turn > 0.5);
    dark = num(o.spot && o.spot.u);
    if (dark > 0) {                                            // everything else goes out
      if (dark < 1) put(g, T.night, 0, fy - UP); else { rect(g, 0, 0, 180, o.bottom, 1); lamps(g, t, cx, fy, o); }
      if (dark >= 1 || Math.floor(t * 30) & 1) put(g, T.spot, o.spot.x - cx - 38, fy - 184);
    }
  }

  function curtainSide(g, k, w, fy, bottom, t) {               // half the house curtain, w px of it on the stage
    var x = k ? 180 - w : w - 100;
    if (w > 0 && T.curtain) g.drawImage(T.curtain, k ? 0 : 100, 0, 100, UP + 4, x + Math.round(Math.sin(t * 2.4 + k) * 1), fy + 12 - UP, 100, UP + 4);
  }
  function fg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = Math.round(o.floorY - num(cam && cam.y)), turn = clamp(num(o.turn), 0, 1), n = lit(o), i, q, x, y, d, a, s, house = num(o.house), hide = house ? 0 : turn;
    if (!T) build();
    if (o.fl && o.fl.front) flat(g, o, cx, fy, turn > 0.5);
    if (o.gaze && o.who && !o.who.hidden) { a = o.who; put(g, T.face, a.x - cx - 5 + (a.flip ? -num(o.gx) : num(o.gx)), fy + a.y - num(o.gy)); }
    if (o.sheet > 0 && T.sheet) {                              // a cloth, a light behind it, and two giants
      y = fy + 6 - 118 - Math.round((1 - o.sheet) * 130); x = Math.round(o.sheetX - cx) - 75;
      if (!o.rip) {
        g.drawImage(T.sheet, x, y);
        if (o.sheet >= 1) {
          g.save(); g.beginPath(); g.rect(x + 3, y + 3, 144, 112); g.clip();
          for (i = 0; i < 2; i++) { a = i ? o.you : o.who; if (a) cast(g, shade(a.who, a.clip, frameOf(a), a.flip, i ? 1 : 16, 1, 0), o.sheetX - cx + (a.x - o.sheetX) * 1.7, fy + 5 + a.y * 1.6); }
          g.restore();
        }
      } else if (o.rip < 1) {                                  // cut corner to corner twice: four rags
        q = o.rip; d = Math.round(q * q * 90);
        put(g, T.rags[0], x, y - Math.round(q * 120)); put(g, T.rags[1], x, y + d + 4); put(g, T.rags[2], x - Math.round(q * 110), y + (d >> 1)); put(g, T.rags[3], x + Math.round(q * 110), y + (d >> 1));
      }
    }
    if (o.fall > 0) {                                          // the curtain, dropped. Its hem is iron
      y = fy + 5 - UP - 4 - Math.round((1 - o.fall) * 190);
      if (T.curtain) g.drawImage(T.curtain, 10, 0, 180, UP + 4, 0, y, 180, UP + 4);
      if (o.fall >= 1) {
        if (T.unlit && o.you) { x = clamp(Math.round(o.you.x - cx) - 46, 1, 179); d = clamp(x + 92, 1, 179); g.drawImage(T.unlit, 10, 0, x, UP + 4, 0, y, x, UP + 4); g.drawImage(T.unlit, 10 + d, 0, 180 - d, UP + 4, d, y, 180 - d, UP + 4); }      // one light left, and it is on you
        if (o.pool > 0) { d = Math.round(o.pool * 17); x = Math.round(o.who.x - cx); rect(g, x - d, fy + 5, d * 2, 2, 18); rect(g, x - d + 4, fy + 7, Math.max(1, d * 2 - 9), 1, 17); }
        if (o.you) { x = Math.round(o.you.x - cx); rect(g, x - 11, fy, 22, 2, 1); person(g, o.you, cx, fy); }
      }
    }
    if (o.close > 0) {
      d = Math.round(o.close * 91); curtainSide(g, 0, d, fy, o.bottom, t); curtainSide(g, 1, d, fy, o.bottom, t);
      if (o.peek > 0) {                                        // it looks for you: not the one on the floor, the one who is holding this
        x = 74; y = fy - 92 + Math.round((1 - o.peek) * 5); d = Math.round(o.peek * 17);
        rect(g, 90 - d - 2, y - 10, d * 2 + 4, 104, 1); rect(g, 90 - (d >> 1), y - 22, d, 12, 1); rect(g, 90 - (d >> 2), y - 36, d >> 1, 14, 1);
        if (T.big) g.drawImage(T.big, 16 - d + 0, 0, d * 2 + 1 > 33 ? 33 : d * 2, 39, 90 - d, y, d * 2 + 1 > 33 ? 33 : d * 2, 39);
        if (o.peek >= 1) for (i = 0; i < 2; i++) rect(g, x + (i ? 21 : 6) + Math.round(num(o.pe)), y + 15, 3, 2, 19);
        for (i = 0; i < 4; i++) { rect(g, 90 - d - 5, y + 44 + i * 4, 6, 3, 9); rect(g, 90 - d - 5, y + 46 + i * 4, 6, 1, 6); rect(g, 90 + d - 1, y + 44 + i * 4, 6, 3, 9); rect(g, 90 + d - 1, y + 46 + i * 4, 6, 1, 6); }
      }
    }
    if (hide < 0.45) {                                         // the row in front of us
      foots(g, t, cx, fy, false);
      for (i = 0; i < BACKS.length; i++) {
        q = BACKS[i]; x = Math.round(q[0] - cx * 1.3); if (x < -26 || x > 206) continue;
        s = q[1]; d = rnd(i, 2, 24);
        y = fy + 19 - (s ? 0 : 1) - Math.round(clamp(n * 0.55 - d * 0.5, 0, 1) * 6) + (Math.sin(t * 0.9 + i * 1.9) > 0.6 ? 1 : 0) + Math.round(hide * 80);
        a = n > 1.5 && (i === 2 || i === 5 || i === 7 || n > 2.5 && (i & 1)) && !num(o.ovation);              // some of them are not watching the stage
        put(g, a ? T.up[s] : T.nape[s], x - (s ? 23 : 19), y);
        if (a && h32(i, Math.floor(t * 1.3 + d * 5), 25) % 9) eyes(g, x, y + (s ? 13 : 11), 4, 10);
      }
      if (o.ovation > 0) for (i = 0; i < 7; i++) {
        x = i * 30 + ((i & 1) * 3); if (o.you && Math.abs(x - o.you.x + cx) < 29) continue;
        d = clamp(o.ovation * 1.6 - rnd(i, 3, 24) * 0.6, 0, 1);
        put(g, T.riser[(t * 9 + i * 0.37 | 0) & 1], x - 20, fy + 34 - Math.round(d * (i & 1 ? 58 : 68)));
      }
    }
  }

  R.Art = R.Art || {};
  R.Art.ROOMS = R.Art.ROOMS || {};
  R.Art.ROOMS.stage = { bg: bg, fg: fg, prime: function () { if (!T) build(); }, burn: burn, LX: LX, LF: LF, LY: LY };
})(globalThis.RIVAL = globalThis.RIVAL || {});
