// SHOW ME MY RIVAL 2.0 - the Fever Ward: how he comes in, the blows he wins, and how you lose. See v2/LOOK.md, fever_place.js for the options.
// A = him, L = you, d the way from him to you. Every blow of his is a fall, or uses one: too weak, and then far too strong.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7) return;
  var PI = Math.PI, M = Math, F = R.Fort, H = F.H, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, Q = R.Pal.R7, INK = Q.night[0], RED = Q.cloth, WOOD = Q.wood, MT = R.Grit.stain.HUES[0], ID = 'fever', VS = [1.45, 1.6], PS = [1.32, 1.42];
  var S, k, st, cam, o, T = 0, LEN = 46;  // LEN: his crutch, from the foot to the pad
  var sfx = H.sfx, near = function (z, x) { H.near(S, z, x); }, jump = function (z, x) { H.jump(S, z, x); }, loose = function (z) { H.loose(S, z); }, cl = H.cl;
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; T = 0; }
  function V0(n) { return F.fever && F.fever[n]; }
  function ward(n, a, b, c) { if (V0(n)) F.fever[n](S, a, b, c); }
  function tear(x, how, dx) { ward('tear', x, how, dx); }
  function E(a, n, v, sec, e) { R.Engine.tween(a, n, v, sec, e || 'io'); }

  // ==== bodies that only this file needs (units and letters: show/art/poses7.js)
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  function mix(a, b) { var r = {}, i; for (i in a) r[i] = a[i]; for (i in b) r[i] = b[i]; return r; }
  function turned(p, deg, cx, cy, up, sk) { return G7.turned(p, deg, sk || VS, cx || 0, cy || 0, up || 0); }
  // the crutch goes ahead; he swings after it
  clip('fi_limp', [150, 130, 150, 170], { loop: true, fast: 0.12 }, [
    { h: [-3, 14.6], n: [1, 25], b: -1, f: [-2, 0], g: [-8, 0.6], a: [11, 18], s: -82, o: [-6, 15], r: -14 }, { h: [2, 15.6], n: [7, 25.6], b: -1.4, f: [-6, 1.6], g: [-7, 0], a: [11, 18.4], s: -96, o: [-2, 13], r: -22 },
    { h: [2, 14], n: [4, 24.6], b: -0.6, f: [9, 0], g: [-9, 0], a: [8, 17], s: -112, o: [-7, 16], r: -8 }, { h: [0, 13.6], n: [3, 23.8], b: -1.2, f: [4, 0], g: [-10, 0.4], a: [10, 20], s: -74, o: [-7, 14], r: -18 }]);
  // asleep on it; then the whole of him goes over like a tree, and the crutch comes round last
  var DZ = { h: [-1, 14.4], n: [3.6, 24.4], b: -1.8, f: [4, 0], g: [-6, 0], a: [10, 20], s: -88, o: [9, 21], of: 1, r: -62 };
  clip('fi_doze', [300, 700, 700], { loop: true, loopFrom: 1, fast: 0.16 }, [mix(DZ, { r: -20 }), DZ, mix(DZ, { h: [-1, 14], n: [4, 23.8], r: -68 })]);
  function tree(deg, a, s, q) { return mix(turned({ h: [0, 16], n: [1, 27.4], b: 0, f: [2.6, 0], g: [-2.6, 0], a: [0, 0], s: 0, o: [-3, 14], r: -20 }, deg, 0, 0, 0), mix({ a: a, s: s, e: 1 }, q || {})); }
  clip('fi_topple', [230, 130, 60, 60, 260, 300], { contact: 3, snap: [0.3, 0.2, 0, 0, 0, 0], fast: 0.06, quiet: false }, [tree(-12, [-8, 22], 230), tree(-38, [-2, 32], 160), tree(-66, [20, 34], 88), tree(-84, [36, 13], -4), tree(-86, [36, 6], -3), tree(-87, [35, 3], 0, { r: -70 })]);
  clip('fi_wakeup', [240, 260, 240, 260], { fast: 0.12 }, [
    { h: [10, 4], n: [22, 6], b: 1, f: [-6, 0], g: [-10, 0], a: [28, 2], s: 0, o: [18, 1], of: 1, r: 4 }, { h: [4, 8], n: [14, 13], b: -2.4, f: [0, 0], g: [-10, 0], a: [21, 9], s: -70, o: [19, 4], of: 1, r: 24 },
    { h: [2, 12], n: [10, 19], b: -2.6, f: [6, 0], g: [-8, 0], a: [16, 17], s: -90, o: [15, 19], of: 1, r: -40 }, { h: [0, 14.6], n: [5, 25], b: -1, f: [5, 0], g: [-6, 0], a: [12, 19], s: -88, o: [-5, 14], r: 0 }]);
  // up on the pad of it, on one foot
  clip('fi_stork', [170, 150, 170, 150], { loop: true, fast: 0.1 }, [
    { h: [0, 15.4], n: [-1, 26.6], b: 0.4, f: [0, 0], g: [7, 10], a: [-14, 30], l: 0, o: [14, 25], of: 1, r: -14 }, { h: [1, 15], n: [2, 26], b: -0.4, f: [0, 0], g: [8, 11.6], a: [-15, 24], l: 0, o: [14, 32], of: 1, r: -24 },
    { h: [0, 15.4], n: [0, 26.6], b: 0, f: [0, 0], g: [6, 9], a: [-13, 34], l: 0, o: [15, 21], of: 1, r: -18 }, { h: [-1, 15], n: [-3, 26], b: 0.8, f: [0, 0], g: [7, 11], a: [-14, 27], l: 0, o: [13, 30], of: 1, r: -8 }]);
  clip('fi_drop', [140, 90, 60, 500], { contact: 2, fast: 0.08, snap: [0.3, 0, 0, 0] }, [
    { h: [2, 15], n: [11, 24], b: -0.6, f: [-3, 2], g: [-6, 9], a: [-6, 34], l: 0, o: [18, 30], of: 1, r: -20 }, { h: [0, 15], n: [6, 24], b: -1, f: [7, 7], g: [2, 5], a: [-9, 32], l: 0, o: [14, 32], of: 1, r: -22 },
    { h: [-2, 9], n: [3, 19], b: -1.6, f: [7, 0], g: [-4, 0], a: [9, 8], l: 0, o: [13, 9], of: 1, r: -30 }, { h: [-2, 8.4], n: [4, 17.6], b: -2, f: [7, 0], g: [-5, 0], a: [9, 7], l: 0, o: [12, 7], of: 1, r: -46 }]);
  // he holds it by the middle and lets it turn; he hauls a strip in
  clip('fi_axle', [160, 160], { loop: true, fast: 0.06 }, [{ h: [-2, 14], n: [-1, 25], b: 0.2, f: [6, 0], g: [-8, 0], a: [13, 20], l: 0, o: [-6, 17], r: -6 }, { h: [-2, 13.8], n: [-1.4, 24.8], b: 0.4, f: [6, 0], g: [-8, 0], a: [13, 20.4], l: 0, o: [-7, 16], r: -2 }]);
  clip('fi_reel', [110, 90, 110, 90], { loop: true, fast: 0.06 }, [{ h: [-3, 13], n: [2, 23], b: -1, f: [8, 0], g: [-9, 0], a: [16, 19], l: 0, o: [6, 17], of: 1, r: -10 }, { h: [-4, 12.6], n: [-6, 23], b: 0.8, f: [8, 0], g: [-9, 0], a: [4, 17], l: 0, o: [15, 21], of: 1, r: 4 },
    { h: [-3, 13], n: [2, 23], b: -1, f: [8, 0], g: [-9, 0], a: [6, 17], l: 0, o: [16, 19], of: 1, r: -10 }, { h: [-4, 12.6], n: [-6, 23], b: 0.8, f: [8, 0], g: [-9, 0], a: [15, 21], l: 0, o: [4, 17], of: 1, r: 4 }]);
  // he gives up: down along the crutch, hand under hand, and then on his side
  clip('fi_sink', [220, 220, 200, 200, 300], { fast: 0.14 }, [
    { h: [-1, 13], n: [5, 22.6], b: -1.4, f: [5, 0], g: [-6, 0], a: [12, 21], s: -88, o: [11, 24], of: 1, r: -20 }, { h: [-2, 8.6], n: [6, 16.6], b: -2, f: [5, 0], g: [-9, 0], a: [13, 18], s: -90, o: [12.6, 21], of: 1, r: -40 },
    { h: [-3, 5], n: [6, 11.6], b: -2, f: [3, 0], g: [-12, 0], a: [14, 13], s: -90, o: [13, 6], of: 1, r: -54 }, { h: [-3, 3.4], n: [8, 5.6], b: -1, f: [-10, 0], g: [-16, 0], a: [17, 5], s: -30, o: [14, 1], of: 1, r: -60 }, { h: [-3, 3], n: [9, 3.6], b: 0, f: [-14, 0], g: [-18, 0], a: [18, 1.6], s: 0, o: [16, 0.6], of: 1, r: -76 }]);
  clip('fi_yank', [90, 90, 300], { contact: 1, fast: 0.04 }, [{ h: [-3, 3.4], n: [8, 7], b: -1, f: [-10, 0], g: [-15, 0], a: [19, 3], l: 0, o: [17, 2], of: 1, r: 10 }, { h: [-7, 6], n: [-3, 15.4], b: 1, f: [6, 0], g: [-8, 0], a: [1, 13], l: 0, o: [3, 10], of: 1, r: 16 }, { h: [-7, 5.6], n: [-6, 15], b: 1.6, f: [7, 0], g: [-7, 0], a: [-6, 14], l: 0, o: [-1, 11], of: 1, r: 26 }]);
  // he gets up, and what he stands his crutch on is you
  clip('fi_upon', [160, 200, 160, 500], { contact: 2, fast: 0.08 }, [{ h: [-3, 5], n: [3, 14], b: -1.6, f: [7, 0], g: [-10, 0], a: [13, 23], s: -84, l: 14, o: [12, 20], of: 1, r: 10 }, { h: [-2, 9], n: [5, 18.4], b: -2, f: [7, 0], g: [-10, 0], a: [15, 22], s: -88, l: 14, o: [14, 25], of: 1, r: -20 },
    { h: [1, 14], n: [9, 24], b: -1.8, f: [5, 0], g: [-9, 0], a: [16, 22], s: -90, l: 14, o: [15, 25], of: 1, r: -34 }, { h: [0, 15.6], n: [5, 26.4], b: -0.8, f: [4, 0], g: [-7, 0], a: [16, 23], s: -90, l: 15, o: [-4, 15], r: -8 }]);
  // he lets himself fall on his back, one foot in the air
  clip('fi_lets', [110, 90, 90, 400], { contact: 2, fast: 0.05 }, [{ h: [-3, 11], n: [-8, 21], b: 1.6, f: [6, 0], g: [2, 0], a: [9, 25], l: 0, o: [11, 21], of: 1, r: 10 }, { h: [-4, 5], n: [-13, 11], b: 1.4, f: [11, 12], g: [4, 0], a: [3, 21], l: 0, o: [5, 18], of: 1, r: 30 },
    { h: [-4, 3.4], n: [-15, 4], b: 0, f: [3, 24], g: [8, 0], a: [-6, 18], l: 0, o: [-4, 16], of: 1, r: 70 }, { h: [-4, 3.2], n: [-15, 3], b: 0, f: [4, 14], g: [8, 0], a: [-19, 2], l: 0, o: [-6, 2], of: 1, r: 84 }]);
  // upright. For the first time
  function tl(q) { return mix({ h: [0, 17.6], n: [0.2, 29.8], b: 0.2, f: [2, 0], g: [-2.4, 0], a: [3, 14.6], l: 0, o: [-3, 14.6], r: 4 }, q || {}); }
  clip('fi_tall', [900, 500, 700, 900], { loop: true, loopFrom: 3, fast: 0.2 }, [{ h: [-1, 14.6], n: [4, 25], b: -1, f: [4, 0], g: [-6, 0], a: [12, 19], l: 0, o: [-5, 14], r: -20 }, tl({ n: [0.6, 28.4], r: -10 }), tl({ r: 14 }), tl()]);
  clip('fi_stroll', [130, 130, 130, 130, 130, 130], { loop: true, fast: 0.12 }, V7.walk.map(function (p, i) { var s = [1, 0.3, -0.7, -1, -0.3, 0.7][i]; return tl({ f: p.f, g: p.g, a: [3 - 4 * s, 15], o: [-1 + 4 * s, 15], h: [0, 17.2 + (i % 3 ? 0.5 : 0)], n: [0.4, 29.4 + (i % 3 ? 0.5 : 0)] }); }));
  clip('fi_tuck', [260, 220, 220], { loop: true, fast: 0.14 }, [{ h: [-4, 14], n: [6, 21.6], b: -2, f: [4, 0], g: [-6, 0], a: [16, 17], l: 0, o: [15, 18], of: 1, r: -40 }, { h: [-4, 14], n: [7, 20.6], b: -2, f: [4, 0], g: [-6, 0], a: [18, 15.4], l: 0, o: [13, 16], of: 1, r: -44 }, { h: [-4, 14], n: [6, 21], b: -2, f: [4, 0], g: [-6, 0], a: [14, 16], l: 0, o: [18, 15.4], of: 1, r: -36 }]);
  clip('fi_push', [170, 170, 170, 170], { loop: true, fast: 0.1 }, [0, 1, 2, 3].map(function (i) { return { h: [-5, 12.4 + (i & 1)], n: [6, 21.6 + (i & 1)], b: -1.6, f: i < 2 ? [4 - 5 * i, 0] : [-9 + 6 * (i - 2), 1], g: i < 2 ? [-9 + 6 * i, 1] : [4 - 5 * (i - 2), 0], a: [17, 15], l: 0, o: [16, 16], of: 1, r: -20 }; }));
  // yours: over the line like washing; on your back, tidy; one hand for the door
  clip('fi_hung', [240, 240, 240, 240], { loop: true, fast: 0.08 }, null, [0, 1, 2, 3].map(function (i) { var s = M.sin(i * PI / 2) * 1.4; return { h: [0, 15], n: [5.6, 8], b: 4, f: [-5 + s, 2.6], g: [-3.4 - s, 1.4], a: [6 + s, -2.6], l: 0, o: [8.6 - s, -2], of: 1, r: -110 }; }));
  clip('fi_laid', [900, 900], { loop: true, fast: 0.1 }, null, [{ h: [2, 2.6], n: [-6, 2.6], b: 0.4, f: [12, 0.4], g: [11, 0.2], a: [-1, 5.4], l: 0, o: [-2, 5], of: 1, r: 86 }]);
  clip('fi_limb', [500, 500], { loop: true, fast: 0.16 }, null, [{ h: [-3, 5], n: [3, 12], b: -1.4, f: [4, 0], g: [-9, 0], a: [2, 1], l: 0, o: [13, 16], of: 1, r: 6 }, { h: [-3, 5], n: [3.6, 11.6], b: -1.6, f: [4, 0], g: [-9, 0], a: [2, 1], l: 0, o: [14, 14], of: 1, r: 2 }]);

  // ==== drawn by hand
  function fill(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, w, h); }
  function hh(a, b) { return R.Grit.h(a, b, R.Grit.beat() % 3 + 31); }
  // a strip of his bandage through points [x, y] of the world: pale, ink on both sides, frayed
  function strip(g, ox, fy, p, w, wave) {
    var i, j, l, n, N = 0, x, y, pass, v = wave || 0; for (pass = 0; pass < 2; pass++) for (i = 0, N = 0; i + 1 < p.length; i++) { l = M.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); n = M.max(1, M.ceil(l)); for (j = 0; j < n; j++, N++) { x = p[i][0] + (p[i + 1][0] - p[i][0]) * j / n - ox; y = fy + p[i][1] + (p[i + 1][1] - p[i][1]) * j / n + M.sin(N * 0.22 - T * 13) * v; if (!pass) fill(g, INK, x - 0.5, y - w / 2 - 1, 2, w + 2); else if (N % 9 !== 4) fill(g, MT[N % 9 > 5 ? 4 : 6], x, y - w / 2, 1, w); } }
  }
  // his crutch without him: the foot at x y of the screen, the pad in the direction a
  function crutch(g, x, y, a, rags) {
    var i, c = M.cos(a), s = M.sin(a), px = x + c * LEN, py = y + s * LEN; if (V0('crutch')) F.fever.crutch(g, x, y, a, LEN); else if (R.FeverY) R.FeverY.crutch(g, x, y, -a);
    if (rags) for (i = 0; i < 2; i++) strip(g, 0, 0, [[px + (i * 2 - 1) * 3, py + 1], [px + i * 6 - 3 - c * 4, py + 6], [px + i * 9 - 3 - c * 12 + M.sin(T * 5 + i) * 3, M.min(y - 1, py + 15 + i * 7)]], 1.5, 0.6);
  }
  // one wet sheet of our own, pixel by pixel like those of the place: q { x, w, top, h, sway, fall 0..1, hole: [x, y, r], pull: [x, y] its hem is drawn there, face: [x, y] }
  var LC = null, LG, LD, LU, LW = 150, LH = 150, TB = [[0, 2, 4, 5, 6], [0, 1, 2, 3, 4]];
  function linen(g, ox, fy, q) {
    var l = q.fall || 0, t = st.clock, K = R.Grit.kit, v = R.Grit.beat() % 3 * 41, top = q.top * (1 - l * l * 0.96), h = q.h * (1 - l * 0.75), pu = q.pull, x, y, d, z, u, a, b, val, c, i, n, sh, tab, f = q.face, ho = q.hole, lit = o.lean * (q.x - S.mid) >= -4; if (l >= 1) return;
    if (!LC) { LC = document.createElement('canvas'); LC.width = LW; LC.height = LH; LG = LC.getContext('2d'); LD = LG.createImageData(LW, LH); LU = new Uint32Array(LD.data.buffer); } LU.fill(0); tab = TB[lit ? 0 : 1].map(function (c) { var r = R.Pal.rgb[MT[c]]; return (255 << 24 | r[2] << 16 | r[1] << 8 | r[0]) >>> 0; });
    n = pu ? M.min(LH, pu[1] - top) : h + 5;
    for (y = 0; y < n; y++) {
      d = y / n; z = M.pow(d, 1.6); sh = M.sin(t * 1.4 - d * 1.7) * (q.sway || 3) * d + (pu ? (pu[0] - q.x) * z : 0); a = q.w * (pu ? 1 - 0.68 * z : 1 + l * 0.5);
      for (x = 0; x < LW; x++) {
        u = (x - LW / 2 - sh) / a; if (u < -0.5 || u > 0.5) continue; if (y < 2.5 * M.abs(M.sin(u * 15)) || y > n - 3 - 3 * M.sin(u * 19 + 1) - K.fl(x + v, 9) * 3) continue; if (ho && M.hypot(x - LW / 2 - ho[0], y + top - ho[1]) < ho[2] * (0.75 + 0.5 * K.fl(x, y + v))) continue;
        val = 0.5 + 0.5 * M.sin(u * q.w * 0.36 + M.sin(d * 4 + t * 0.6) * 0.8 + l * 5 * M.sin(d * 9 + u * 6)); val = 0.7 * M.pow(val, 0.6) + 0.3 * M.abs(M.sin(u * 9 + d * 2)) + (K.st(x + v, y) - 0.5) * 0.62; if (d > 0.84) val -= 0.18; if (u < -0.47 || u > 0.47 || y > n - 7 && K.fl(x, y) > 0.6) val = 0;
        if (f && !l) { i = (x - LW / 2 - f[0]) / 10; b = (y + top - f[1]) / 13; z = i * i + b * b; if (z < 1) { val = z > 0.84 ? 0.1 : 0.98; if (b > -0.2 && b < 0.06 && M.abs(i) > 0.18 && M.abs(i) < 0.62) val = 0; else if (b > 0.46 && b < 0.58 && M.abs(i) < 0.3) val = 0.25; } else if (z < 3.4) val += 0.42 * (1 - z / 3.4) * M.sin(M.atan2(b, i) * 5 + z * 2 + 1) - (b > 0.5 && z < 1.5 ? 0.5 : 0); z = M.pow(d, 1.6); }
        c = val > 0.8 ? 4 : val > 0.5 ? 3 : val > 0.36 ? 2 : val > 0.22 ? 1 : 0; LU[y * LW + x] = tab[c];
      }
    }
    LG.putImageData(LD, 0, 0); g.drawImage(LC, M.round(q.x - ox - LW / 2), M.round(fy + top)); if (l < 0.1) fill(g, MT[3], q.x - ox - q.w / 2 - 20, fy + q.top, q.w + 40, 1);
  }
  // you, wound up from the heels to the hood: it stands on x y and leans a (0 upright)
  function bundle(g, x, y, a, len, turn) {
    var c = M.cos(a), s = M.sin(a), i, j, w, n, X, Y, t; for (i = 0; i < len; i += 0.5) { n = i / len; w = n < 0.7 ? 4.4 + 4 * M.pow(n / 0.7, 0.7) : n < 0.78 ? 8.4 - (n - 0.7) * 46 : 1 + M.sqrt(M.max(0, 1 - M.pow((n - 0.88) / 0.13, 2))) * 5; for (j = -w; j <= w; j += 0.5) { X = x + s * i + c * j; Y = y - c * i + s * j; t = (i + j * 0.6 + 80 + (turn || 0)) % 8.5; fill(g, M.abs(j) > w - 1 || i < 1 || i > len - 1 || t < 1.4 ? INK : MT[t < 3 ? 3 : hh(i >> 1, j | 0) > 0.8 ? 4 : j > w * 0.4 ? 5 : 6], X, Y, 1, 1); } }
    X = x + s * len * 0.87; Y = y - c * len * 0.87; for (i = -3; i <= 3; i++) fill(g, i & 1 ? WOOD[3] : WOOD[2], X + c * i - 1, Y + s * i - 1, 2, 3); fill(g, INK, X + c * 2 - 1, Y + s * 2, 1.5, 1.5);
  }
  // a sheet on the floor from x0 to x1, h high in the middle: what he lies on, and you stand on
  function rug(g, ox, fy, x0, x1, h) { var i, y, a = M.min(x0, x1), n = M.abs(x1 - x0); for (i = 0; i <= n; i++) { y = 1.5 + M.abs(M.sin(i * 0.31 + x0 * 0.05)) * h * (0.6 + 0.6 * hh(i >> 1, 7)); fill(g, INK, a + i - ox, fy - y - 1.5, 1.5, y + 4); fill(g, MT[M.sin(i * 0.31) > 0.6 ? 3 : 6], a + i - ox, fy - y, 1.5, y + 1); } }
  // a body under a sheet: q { x, h, w } h how high it stands, off 0..1 how far it has slid down
  function shroud(g, ox, fy, q) {
    var j, w, u, y0 = q.h * (q.off || 0), n = q.h, b, c, v, K = R.Grit.kit, z = R.Grit.beat() % 3 * 41; for (j = y0; j <= n; j++) {
      u = j / n; w = q.w * (0.4 + 0.6 * M.pow(u, 0.9)) * (1 + 0.07 * M.sin(j * 0.3 + T * 4)) + (q.off ? q.off * 9 * u : 0); if (j < 9 && !q.off) w = M.min(w, M.sqrt(j + 0.6) * 4.4); b = q.x - ox + M.sin(j * 0.1 + T * 3) * 1.6 * u; fill(g, INK, b - w / 2 - 1, fy - n + j, w + 2, 1);
      for (c = 0; c < w; c++) { v = 0.55 + 0.45 * M.sin(c / w * 13 + M.sin(j * 0.09 + q.h * 0.1) * 1.6) + (K.st(c * 2 + z, j) - 0.5) * 0.8; fill(g, MT[v > 0.7 ? 6 : v > 0.45 ? 5 : v > 0.25 ? 3 : 0], b - w / 2 + c, fy - n + j, 1, 1); }
    }
    if (q.h > 36 && !q.off) { b = q.x - ox - 3; c = fy - q.h + 12; for (j = -7; j <= 7; j++) { w = M.sqrt(1 - j * j / 52) * 5; fill(g, INK, b - w - 1, c + j, w * 2 + 2, 1); fill(g, MT[6], b - w, c + j, w * 2, 1); } fill(g, INK, b - 3.5, c - 2, 2.5, 2.5); fill(g, INK, b + 1, c - 2, 2.5, 2.5); }
  }

  // ==== words that several moves use
  function add(cell, id, flags, fn) {
    F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); var tick = st.tick, keep = { veilT: o.veilT, veilNow: o.veilNow };
      st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; A.drift = L.drift = 0; };
      try { yield* fn(c, A, L, d); } finally { st.tick = tick; o.veilT = keep.veilT; o.veilNow = keep.veilNow; o.wrap = null; o.bulge = null; A.noprop = A.airborne = L.airborne = false; A.land = L.land = ''; }
    });
  }
  // two at a time: b leads, a() runs beside it
  function* also(a, b) {
    var g = [a(), b], w = [0, 0], on = [true, true], i, r, t, N = R.Engine, last = N.time;
    while (on[0] || on[1]) { t = N.time - last; last = N.time; for (i = 0; i < 2; i++) if (on[i]) { w[i] -= t; while (on[i] && w[i] <= 0.004) { r = g[i].next(); if (r.done) on[i] = false; else w[i] += r.value > 0 ? r.value : 0.001; } } if (on[0] || on[1]) yield 0; }
  }
  function off(a) { k.halt(a); a.land = ''; a.airborne = false; if (a.y !== 0) a.y = 0; }
  function put(a, x, y) { k.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = a.y !== 0; a.land = ''; }
  function thud(a, v) { off(a); k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(a.x - 7, -70, true); k.puff(a.x + 7, 70, true); sfx('land', 0.9 - 0.35 * v); }
  function tap(L, y, dir) { L.white = 30; L.hurt = 0.1; k.hold(0.05); k.kick(dir * 4, 1); k.shake(2.4); k.spark(L.x, y, 10, dir > 0 ? -0.4 : PI + 0.4, 1.5, 240, 23, 21); sfx('hit', 0.9, 0.7); }
  function flat(L) { k.play(L, 'slam', 0.05, 1, 1); }
  function at(a, x) { a.x = a.px = x; }
  function hit(c, d) { H.land(c, S, d); }
  function limp(A, x, t) { A.flip = x < A.x; k.play(A, 'fi_limp'); k.go(A, x, t || M.max(0.24, M.abs(x - A.x) / 95), k.eIO); }
  function home(A, d, t) { limp(A, S.mid - d * 33, t); A.flip = d < 0; }
  function wet(p, v) { sfx('curtain', p || 0.6, v === undefined ? 0.8 : v); }
  function knock(p, v) { sfx('clank', (p || 1) * 0.45, v === undefined ? 0.8 : v); sfx('step', 0.5, 0.6); }

  // ==== S: his Strike beats your Feint
  // He has fallen asleep on his feet. You come to look. He goes over like a tree, and the crutch comes round last, with the whole tree behind it.
  add('S', 'asleep', 'h', function* (c, A, L, d) {
    var x = A.x, i;
    near(1.35); k.play(A, 'fi_doze'); sfx('hunt_breath', 0.6, 0.8); k.play(L, 'dash', 0.1); L.trail = 0.2; k.go(L, x + d * 46, 0.2, k.eOut); yield 0.16; k.play(L, 'tell_F', 0.16, 0, 2); k.go(L, x + d * 58, 0.18, k.eIO); sfx('step', 1.3, 0.6); yield 0.2;  // your feint. Nobody is at home
    k.play(L, 'guard', 0.2, 0, 1); near(1.55, x + d * 26); sfx('hunt_breath', 0.5, 0.6); k.go(L, x + d * 54, 0.4, k.eLin); yield 0.44;
    loose(1.12); k.cut(A, 'fi_topple', 0.46); sfx('string', 0.5, 0.5); k.play(L, 'land', 0.2, 0, 1); k.go(L, x + d * 70, 0.3, k.eOut); yield 0.26; sfx('gust', 0.7, 0.7); k.play(L, 'guard', 0.14, 0, 2); o.swing = 1; yield 0.1; sfx('whoosh_s', 0.42); k.slash(x + d * 26, -26, 54, d > 0 ? -0.75 : PI + 0.75, d * 1.7, 13, 1, true); yield 0.1;
    st.top = 'r'; hit(c, d); flat(L); thud(L, 1.1); sfx('door_burst', 0.6, 0.6); sfx('clank', 0.4); k.ring(L.x, 0, 58, 0.22, 0.3, 23, 4); k.puff(x + d * 22, 0, true); yield 0.06; tear(L.x, 'fall');
    k.play(L, 'slam', 0.24, 2, 3); k.hop(L, L.x + d * 9, 13, 0.24); yield 0.26; thud(L, 0.25); yield 0.2;
    k.play(A, 'fi_wakeup', 0.8); sfx('hunt_breath', 0.9, 0.7); k.play(L, 'tumble', 0.34, 1, 4); k.go(L, S.mid + d * 36, 0.34, k.eIO); L.flip = d > 0; yield 0.36; k.play(L, 'rise', 0.3); yield 0.28; knock(1, 0.5); home(A, d, 0.3); yield 0.2;
  });

  // He draws a sheet before himself like a curtain. His face comes into the cloth, high; you look at it; the crutch comes out low, and then from above.
  add('S', 'otherheight', '', function* (c, A, L, d) {
    var x = A.x, q = { x: x - d * 70, w: 50, top: -104, h: 90, sway: 3, face: null, hole: null }, w = { p: null, on: true }, X = x + d * 4;
    S.fx.front.push(function (g, ox, fy) { if (w.on) linen(g, ox, fy, q); });
    near(1.2); k.play(A, 'fi_reel', 0.3, 0, 1); k.play(L, 'tell_F', 0.3, 0, 3); E(q, 'x', X, 0.26, 'out'); wet(1.1); sfx('string', 1.5, 0.4); yield 0.27; q.sway = 6; k.play(L, 'stalk'); k.go(L, x + d * 58, 0.34, k.eLin); near(1.4); sfx('silence', 1, 0.4); yield 0.24;
    q.face = [d * 9, -58]; at(A, x + d * 2); k.play(A, 'fi_axle'); sfx('hunt_breath', 0.7, 0.9); sfx('seal', 0.7, 0.5); k.play(L, 'guard', 0.12, 0, 1); k.shake(1); yield 0.34;
    q.face = null; k.cut(A, 'low', 0.06); at(A, x + d * 10); q.pull = [X + d * 12, -6]; sfx('whoosh_f', 0.8); yield 0.06; k.slash(x + d * 30, -6, 34, d > 0 ? 0 : PI, d * 1.1, 8, 0.4, false); tap(L, -6, d); k.play(L, 'swept', 0.1); k.hop(L, L.x - d * 3, 15, 0.3); L.flip = d > 0; yield 0.13; q.pull = null;
    k.play(L, 'slam', 0.12, 0, 0); k.cut(A, 'axe', 0.17); yield 0.1; q.hole = [d * 6, -58, 15]; wet(1.4, 1); sfx('stg_tear', 0.8, 0.8); yield 0.06; off(L); hit(c, d); flat(L); thud(L, 0.8); sfx('clank', 0.5); k.ring(L.x, 0, 40, 0.22, 0.26, 23, 4); loose(1.1); yield 0.08;
    tear(x, 'run'); E(q, 'fall', 1, 0.3, 'in'); k.play(L, 'slam', 0.24, 2, 3); L.skid = 0.4; k.go(L, S.mid + d * 40, 0.42, k.eOut); limp(A, x + d * 22, 0.36); A.flip = d < 0; for (var i = 0; i < 4; i++) { k.puff(L.x - d * 6, d * 40, i & 1); yield 0.1; }
    k.play(L, 'crouchland', 0.24, 2, 4); knock(1.1, 0.6); yield 0.24; home(A, d, 0.34); k.play(L, 'rise', 0.2, 2, 3); k.go(L, S.mid + d * 33, 0.2); yield 0.2;
  });

  // He climbs his own crutch and stands on the top of it on one foot, like a sick stork. It sways, and sways, and then it sways to you.
  add('S', 'stork', 'h', function* (c, A, L, d) {
    var x = A.x + d * 14, q = { on: false, a: 0, ride: false }, i, X;
    S.fx.back.push(function (g, ox, fy) { if (q.on) crutch(g, x - ox, fy, -PI / 2 + q.a, true); });
    S.fx.hook = function () { if (q.ride) { at(A, x + M.sin(q.a) * LEN); A.y = -M.cos(q.a) * LEN; A.airborne = true; } };
    near(1.1); k.play(A, 'fi_limp', 0.2, 0, 1); k.play(L, 'tell_F', 0.24, 0, 3); k.go(L, x + d * 46, 0.3, k.eIO); yield 0.16; q.on = true; knock(1, 1); k.shake(1.6); A.noprop = true; k.play(A, 'leap', 0.12); sfx('leap', 0.7); k.go(A, x, 0.24, k.eIO); k.lift(A, -LEN, 0.24, k.eOut); yield 0.24;
    k.halt(A); q.ride = true; k.play(A, 'fi_stork'); wet(1.2, 0.4); k.cut(L, 'thrust', 0.12); k.go(L, x + d * 34, 0.12, k.eIn); yield 0.13; sfx('clank', 1.2, 0.6); k.spark(x, -14, 6, -PI / 2, 2, 150, 23, 21);
    E(q, 'a', -d * 0.36, 0.3); sfx('string', 0.45, 0.7); k.play(L, 'stagger', 0.2, 0, 1); k.go(L, x + d * 44, 0.2); yield 0.3; E(q, 'a', d * 0.3, 0.3); sfx('string', 0.55, 0.7); k.play(L, 'guard', 0.2, 0, 1); k.go(L, x + d * 52, 0.3); yield 0.28; E(q, 'a', -d * 0.16, 0.2); sfx('string', 0.65, 0.6); yield 0.22; sfx('silence', 1, 0.4); yield 0.06;
    X = L.x; E(q, 'a', d * 1.0, 0.26, 'in'); sfx('gust', 0.6, 0.9); yield 0.18; q.ride = false; k.cut(A, 'fi_drop', 0.14); k.go(A, X - d * 9, 0.14, k.eIn); k.lift(A, -9, 0.14, k.eIn); A.trail = 0.2; k.play(L, 'guard', 0.1, 1, 2); yield 0.13;
    off(L); off(A); st.top = 'r'; hit(c, d); flat(L); at(L, X + d * 5); A.y = -8; A.airborne = true; k.play(A, 'fi_drop', 0.4, 2, 3); thud(L, 1.2); A.y = -8; sfx('stone', 0.5); H.stone(S, X, -2, 14, d); k.ring(X, 0, 62, 0.22, 0.32, 23, 5); loose(1.25); o.swing = 1.4; yield 0.05; tear(X, 'fall'); E(q, 'a', d * 1.45, 0.16, 'in'); yield 0.16; sfx('clank', 0.8); k.shake(1.5); yield 0.32;
    sfx('hunt_breath', 0.8, 0.7); q.on = false; A.noprop = false; k.play(A, 'fi_wakeup', 0.4, 1, 3); k.go(A, X - d * 34, 0.3, k.eIO); k.lift(A, 0, 0.2, k.eIn); k.play(L, 'slam', 0.1, 4, 4); yield 0.3; home(A, d, 0.4); k.play(L, 'getup7', 0.5, 1, 5); k.go(L, S.mid + d * 33, 0.44, k.eIO); yield 0.5;
  });

  // ==== G: his Guard beats your Strike
  // Your blade goes into a sheet and finds cloth. He walks round you with the end of it, until you are as well bandaged as he is; then he stands you straight, and tips you over with one push.
  add('G', 'bandaged', 'h', function* (c, A, L, d) {
    var x = A.x, q = { x: x + d * 16, w: 44, top: -104, h: 88, sway: 4 }, w = { on: true, b: 0, a: 0, turn: 0, rope: false, t: 0, y: 0 }, X, i, r, u, n = 22;
    S.fx.front.push(function (g, ox, fy) { if (w.on) linen(g, ox, fy, q); if (w.b) bundle(g, w.b - ox, fy - w.y, w.t, 37, w.turn); if (w.rope && V0('cloth')) F.fever.cloth(g, L.x - ox, fy - 24, A.x - ox + (A.flip ? -16 : 16), fy - 32, 9, 5); });
    near(1.25); q.x = x - d * 40; E(q, 'x', x + d * 16, 0.2, 'out'); wet(1.1, 0.7); k.play(A, 'guard', 0.2, 0, 1); k.cut(L, 'strike', 0.28); L.trail = 0.2; k.go(L, x + d * 40, 0.26, k.eIn); yield 0.27; X = L.x;
    q.pull = [x - d * 2, -22]; wet(0.5, 1); sfx('splash', 0.8, 0.6); k.shake(1.4); k.play(A, 'sway', 0.14, 0, 1); k.go(A, x - d * 12, 0.12); yield 0.14; k.play(L, 'stagger', 0.2, 0, 0); k.go(L, X + d * 4, 0.08); sfx('string', 0.8, 0.6); yield 0.14;
    E(q, 'fall', 1, 0.2, 'in'); tear(x, 'pull', d * 50); w.rope = true; o.wrap = { who: 'p', k: 0.05 }; k.play(A, 'fi_reel'); k.play(L, 'whirl'); r = M.abs(L.x - A.x); X = L.x; sfx('yank', 0.7);
    for (i = 1; i <= n; i++) { w.a = i / n * PI * 2; at(A, X - d * M.cos(w.a) * (r + (34 - r) * i / n)); st.top = M.sin(w.a) > 0 ? 'r' : 'p'; A.flip = A.x > X; if (i % 4 === 1) { L.flip = !L.flip; wet(0.8 + i * 0.03, 0.6); } if (i % 6 === 2) sfx('step', 0.6, 0.7); o.wrap.k = i / n; yield 0.034; }
    w.on = w.rope = false; o.wrap = null; w.b = X; L.hidden = true; L.flip = d > 0; A.flip = d < 0; k.play(A, 'idle', 0.2); sfx('silence', 1, 0.4); near(1.5, X - d * 12); for (i = 0; i < 9; i++) { w.t = 0.09 * M.sin(i * 1.1) * (1 - i / 9); yield 0.033; }
    k.cut(A, 'thrust', 0.18); k.go(A, X - d * 52, 0.14); yield 0.18; w.t = d * 0.1; hit(c, d); L.hidden = true; sfx('step', 1.4, 0.5); near(1.2, X - d * 14); k.play(A, 'idle', 0.3); for (i = 1; i <= 11; i++) { u = i / 11; w.t = d * (0.1 + 1.47 * u * u * u); w.y = 7 * u * u * u; yield 0.036; }
    at(L, X + d * 16); thud(L, 0.9); L.hidden = true; sfx('splash', 0.6, 0.7); k.ring(X + d * 18, 0, 44, 0.22, 0.28, 23, 4); yield 0.2; home(A, d, 0.4); wet(1.4, 0.8); r = X; for (i = 1; i <= 9; i++) { u = i / 9; w.b = r + d * 14 * u; w.turn = i * 5; w.y = 7 + 3 * M.sin(u * PI); if (i % 3 === 0) wet(1 + u, 0.5); yield 0.034; }
    loose(0); put(L, w.b + d * 12, 0); L.hidden = false; L.flip = d > 0; k.play(L, 'tumble', 0.26, 2, 4); w.b = 0; ward('heap', r + d * 22, 20); k.go(L, S.mid + d * 34, 0.26, k.eOut); yield 0.26; k.play(L, 'rise', 0.24); yield 0.22;
  });

  // He holds the crutch by its middle, in one hand. What you do to its head, its foot does to you. The harder you hit, the faster it comes. The last time it hangs you on the washing line.
  add('G', 'millwheel', 'h', function* (c, A, L, d) {
    var x = A.x, q = { on: true, a: -PI / 2 }, i, X, hy = -33, w = { on: true, line: false, sag: 0 }, ln = -84;
    function hub() { return x + d * 20; }
    S.fx.front.push(function (g, ox, fy) { if (q.on) { var cx = hub() - ox, cy = fy + hy; crutch(g, cx - M.cos(q.a) * LEN / 2, cy - M.sin(q.a) * LEN / 2, q.a); } });
    S.fx.back.push(function (g, ox, fy) { if (!w.line) return; for (var i = -70; i <= 70; i++) fill(g, MT[4], X + i - ox, fy + ln + 7 + w.sag * M.max(0, 1 - M.abs(i) / 70), 1, 1); });
    function* spin(turn, sec, n) { var a0 = q.a, j; for (j = 1; j <= n; j++) { var u = j / n; q.a = a0 + d * turn * (1 - (1 - u) * (1 - u)); yield sec / n; } }
    near(1.35); k.play(A, 'fi_axle'); k.cut(L, 'strike', 0.24); L.trail = 0.2; X = hub() + d * 34; k.go(L, X, 0.22, k.eIn); yield 0.24;
    H.clang(S, hub(), hy - 20, 0.5); sfx('clank', 0.8); yield* also(function* () { yield 0.07; tap(L, -10, d); k.play(L, 'stagger', 0.2, 0, 1); }, spin(-PI, 0.2, 7)); yield 0.06;
    k.play(L, 'tell_S', 0.14, 0, 2); yield 0.12; k.cut(L, 'slash2', 0.1); yield 0.1; H.clang(S, hub(), hy - 20, 0.7); sfx('clank', 1); yield* also(function* () { yield 0.05; tap(L, -30, d); k.play(L, 'stagger', 0.2, 0, 1); }, spin(-PI, 0.14, 6)); yield 0.08;
    k.play(L, 'tell_S', 0.22, 0, 3); near(1.45); sfx('charge', 1.4, 0.4); yield 0.24; k.cut(L, 'strike', 0.1); yield 0.1; H.clang(S, hub(), hy - 22, 1); sfx('clank', 1.25); sfx('whoosh_s', 0.9); k.play(L, 'guard', 0.1, 0, 0); yield* spin(-PI * 2.75, 0.2, 9); k.arc(A, 1, 40, 1);  // everything you have. It goes round once, and then once more
    hit(c, d); sfx('shove', 0.8); k.ring(L.x, -30, 34, 1, 0.2, 23, 4); loose(1); cam.fast = 9; S.fx.hook = function (dt) { q.a -= d * dt * 9 * q.s; q.s = M.max(0, q.s - dt * 1.2); }; q.s = 1; k.play(L, 'launch', 0.2, 1, 3); L.airborne = true; L.trail = 0.4; X = S.mid + d * 38; k.go(L, X, 0.3, k.eOut); k.lift(L, ln - 22, 0.26, k.eOut); yield 0.27;
    w.line = true; k.play(L, 'fi_hung'); k.lift(L, ln + 26, 0.1, k.eIn); yield 0.1; sfx('string', 0.6); wet(0.8); o.swing = 1.6; for (i = 0; i < 13; i++) { w.sag = 9 * M.exp(-i * 0.13) * M.cos(i * 1.1); L.y = ln + 26 + w.sag; L.airborne = true; yield 0.04; }
    q.on = false; k.play(A, 'regard', 0.3, 0, 1); yield 0.14; sfx('stg_rope', 0.8); sfx('crack', 1.5, 0.6); w.line = false; tear(L.x, 'fall'); k.play(L, 'fall', 0.2); k.lift(L, 0, 0.22, k.eIn); yield 0.22; flat(L); thud(L, 0.6); yield 0.06; k.play(L, 'slam', 0.18, 2, 3); yield 0.2; home(A, d, 0.3); k.play(L, 'tumble', 0.24, 3, 4); k.go(L, S.mid + d * 33, 0.24); yield 0.24; k.play(L, 'rise', 0.16, 2, 3); yield 0.14;
  });

  // You press; and nothing presses back. He lets himself fall on his back, and you go over him, off the sole of his foot, into a sheet. The sheet stretches, thinks about it, and gives you back.
  add('G', 'sling', '', function* (c, A, L, d) {
    var x = A.x, q = { x: x - d * 62, w: 40, top: -108, h: 96, sway: 3 }, w = { on: true }, i, u, X = q.x;
    S.fx.back.push(function (g, ox, fy) { if (w.on) linen(g, ox, fy, q); });
    near(1.3); k.play(A, 'guard', 0.2, 0, 2); k.cut(L, 'strike', 0.22); L.trail = 0.2; k.go(L, x + d * 40, 0.22, k.eIn); yield 0.22; H.clang(S, x + d * 22, -32, 0.6); k.play(L, 'lock', 0.2); for (i = 0; i < 2; i++) { k.go(L, x + d * (37 - i * 3), 0.12); k.play(A, 'lock', 0.12); k.go(A, x - d * (3 + i * 3), 0.12); sfx('clash_s', 0.8 - i * 0.12, 0.5); yield 0.13; }
    x = A.x; sfx('silence', 1, 0.4); k.play(A, 'fi_lets', 0.36); A.y = 0; k.play(L, 'dash', 0.1); k.go(L, x + d * 14, 0.2, k.eIn); yield 0.16; st.top = 'p'; k.play(L, 'launch', 0.16, 0, 1); k.lift(L, -34, 0.12, k.eOut); L.flip = d > 0; loose(1); sfx('shove', 0.9, 0.7); k.puff(A.x, 0, true); yield 0.12;  // nobody is holding you up
    k.play(L, 'flung'); L.airborne = true; L.trail = 0.4; k.go(L, X + d * 6, 0.24, k.eLin); k.lift(L, -46, 0.24, k.eIO); sfx('whoosh_f', 0.7); yield 0.24; k.play(L, 'slamwall', 0.4, 1, 2); L.flip = d < 0; wet(0.45, 1); sfx('splash', 0.9, 0.5); q.sway = 0;
    for (i = 1; i <= 9; i++) { u = M.sin(i / 9 * PI / 2); at(L, X + d * 6 - d * 26 * u); L.y = -46 + 6 * u; L.airborne = true; q.pull = [L.x - d * 3, -16]; if (i === 4) sfx('string', 0.4, 0.9); yield 0.032; } yield 0.1; sfx('string', 0.9, 1); sfx('gust', 1.1, 0.8);
    q.sway = 9; q.pull = null; tear(x, 'fall'); E(q, 'fall', 1, 0.34, 'in'); L.flip = d > 0; k.play(L, 'flung'); L.trail = 0.5; k.go(L, S.mid + d * 28, 0.4, k.eLin); k.lift(L, -60, 0.18, k.eOut); yield 0.16; k.cut(A, 'kick', 0.02); k.play(A, 'fi_lets', 0.1, 2, 2); yield 0.04; k.lift(L, 0, 0.18, k.eIn); yield 0.18; put(L, S.mid + d * 28); hit(c, d); flat(L); thud(L, 1); k.ring(L.x, 0, 48, 0.22, 0.3, 23, 4); yield 0.07;
    k.play(L, 'slam', 0.2, 2, 3); L.skid = 0.3; k.go(L, S.mid + d * 40, 0.3, k.eOut); yield 0.16; k.play(A, 'fi_wakeup', 0.5, 1, 3); A.flip = d < 0; yield 0.2; k.play(L, 'crouchland', 0.24, 2, 4); yield 0.26; home(A, d, 0.3); k.play(L, 'rise', 0.24, 1, 3); k.go(L, S.mid + d * 33, 0.24); yield 0.24;
  });

  // ==== F: his Feint beats your Guard
  // Two feet and a crutch under a sheet. You guard, you wait, you pull it down: the crutch stands there by itself, in his bandages. He stands behind you, and holds the other end.
  add('F', 'otherend', 'h', function* (c, A, L, d) {
    var x = A.x, q = { x: x - d * 60, w: 46, top: -104, h: 88, sway: 3 }, z = { x: 0, w: 40, top: -104, h: 90, sway: 3 }, w = { a: true, cr: false, x: x + d * 6, y: 0, r: -PI / 2, rope: 0 }, i, u, X;
    S.fx.front.push(function (g, ox, fy) { if (w.cr) crutch(g, w.x - ox, fy + w.y, w.r, true); if (w.a) linen(g, ox, fy, q); if (z.on) linen(g, ox, fy, z); });
    S.fx.front.push(function (g, ox, fy) { if (w.rope > 0) { var hx = A.x - d * 14, hy = -30, px = w.x + M.cos(w.r) * LEN * 0.8, py = w.y + M.sin(w.r) * LEN * 0.8, m = 9 * (1 - w.rope); strip(g, ox, fy, [[px, py], [(px + hx) / 2, (py + hy) / 2 + 12 * (1 - w.rope)], [hx, hy]], 2.5, m * 0.3); } });
    near(1.2); k.play(A, 'fi_reel', 0.24, 0, 1); E(q, 'x', x, 0.24, 'out'); wet(1.1, 0.7); k.play(L, 'guard', 0.24, 0, 2); yield 0.25; k.play(A, 'stand'); near(1.35, x + d * 24); k.play(L, 'stalk'); k.go(L, x + d * 46, 0.6, k.eLin); for (i = 0; i < 6; i++) { if (i === 3) { k.play(A, 'fi_limp', 0.3, 2, 3); sfx('step', 0.8, 0.4); } if (i === 1) sfx('hunt_breath', 0.7, 0.5); yield 0.1; }
    z.x = x + d * 86; z.on = true; z.top = -190; E(z, 'top', -104, 0.16, 'out'); k.play(L, 'dash', 0.1); k.go(L, x + d * 36, 0.1); yield 0.1; wet(1.5, 1); k.play(L, 'low', 0.2, 0, 1); tear(x, 'pull', d * 46); q.pull = [x + d * 30, -10]; E(q, 'fall', 1, 0.24, 'in'); yield 0.05; A.hidden = true; w.cr = true; yield 0.21;
    w.a = false; k.play(L, 'stand'); k.go(L, x + d * 42, 0.16); sfx('silence', 1, 0.5); near(1.45, x + d * 22); yield 0.32;
    X = L.x; put(A, X + d * 42, 0); A.flip = d > 0; A.hidden = false; k.play(A, 'fi_reel', 0.1, 0, 0); loose(1.15); E(z, 'fall', 1, 0.26, 'in'); wet(0.6, 0.8); w.rope = 0.3; k.play(L, 'guard', 0.1, 0, 1); yield 0.2; L.flip = d < 0; k.play(L, 'guard', 0.16, 0, 2); yield 0.16; z.on = false;
    k.play(A, 'fi_reel', 0.2, 1, 1); w.rope = 1; sfx('string', 1.2, 1); sfx('yank', 0.8); near(1.15); w.y = 0; for (i = 1; i <= 6; i++) { u = i / 6; w.x = x + d * 6 + (X - d * 20 - x - d * 6) * u * u; w.y = -26 * u; w.r = -PI / 2 + d * 1.4 * u; yield 0.026; }
    st.top = 'r'; hit(c, d); L.flip = d < 0; k.play(L, 'stagger', 0.2, 1, 2); sfx('clank', 0.6); k.ring(L.x, -26, 32, 1, 0.2, 23, 4); k.play(L, 'launch', 0.24, 0, 2); L.flip = d < 0; k.hop(L, X + d * 22, 15, 0.24); for (i = 1; i <= 5; i++) { u = i / 5; w.x = X + d * (4 + 16 * u); w.y = -30 - 10 * M.sin(u * PI); w.r += d * 0.5; yield 0.03; } w.cr = false; w.rope = 0; sfx('lock', 0.8); k.play(A, 'sway', 0.2, 0, 1);  // and it is back in his hand
    k.go(A, X + d * 20, 0.3, k.eIO); st.top = 'p'; k.play(L, 'flung', 0.3); k.hop(L, S.mid + d * 42, 16, 0.28); yield 0.28; thud(L, 0.6); k.play(L, 'slam', 0.2, 2, 3); L.flip = d < 0; yield 0.2; home(A, d, 0.6); A.flip = d > 0; k.play(L, 'tumble', 0.26, 2, 4); L.flip = d > 0; k.go(L, S.mid + d * 34, 0.26); yield 0.26; k.play(L, 'rise', 0.24); A.flip = d < 0; yield 0.24;
  });

  // He dies. He goes down along his crutch, hand under hand, and lies on a sheet; you lower your arm, and take one step on to it.
  add('F', 'dies', '', function* (c, A, L, d) {
    var x = A.x, w = { on: false, a: x - d * 14, b: L.x + d * 16, h: 3 }, i, u, X;
    S.fx.back.push(function (g, ox, fy) { if (w.on) rug(g, ox, fy, w.a, w.b, w.h); });
    near(1.35); k.play(L, 'guard', 0.24, 0, 2); w.on = true; k.play(A, 'fi_sink', 1.1); sfx('hunt_breath', 0.5, 0.9); yield 0.24; sfx('stone', 1.6, 0.4); sfx('string', 0.4, 0.4); yield 0.4; sfx('land', 0.7, 0.4); k.play(L, 'stand'); yield 0.3; near(1.5, x + d * 24); sfx('hunt_silence', 1, 0.5); k.play(L, 'walk'); k.go(L, x + d * 48, 0.34, k.eLin); yield 0.36; k.play(L, 'stand'); yield 0.1;
    k.cut(A, 'fi_yank', 0.07); yield 0.05; sfx('yank', 0.7); wet(1.3, 1); w.h = 5; loose(1.2); X = L.x; k.play(L, 'swept', 0.1); L.flip = d > 0; k.hop(L, X + d * 2, 20, 0.2, -18); L.airborne = true; for (i = 1; i <= 5; i++) { w.b = L.x + d * (16 - i * 4); yield 0.03; } k.play(L, 'slam', 0.1, 0, 0); k.lift(L, 0, 0.09, k.eIn); yield 0.09; tap(L, -6, d); thud(L, 0.6); k.play(L, 'slam', 0.1, 2, 3);  // no
    k.play(A, 'fi_reel', 0.5); for (i = 0; i < 3; i++) { k.go(L, X - d * 5 * (i + 1), 0.1, k.eOut); w.b = L.x + d * 14; w.h = 6 + i; wet(0.7 + i * 0.12, 0.8); L.hurt = 0.03; yield 0.12; }
    X = L.x; k.halt(L); k.play(A, 'fi_upon', 0.42, 0, 3); k.go(A, X - d * 27, 0.16, k.eIO); st.top = 'r'; yield 0.16; hit(c, d); k.halt(L); k.play(L, 'slam', 0.06, 1, 1); sfx('clank', 0.5); sfx('stone', 0.6, 0.7); k.kick(0, 5); k.shake(3); near(1.35, X - d * 10); yield 0.1; k.play(L, 'slam', 0.2, 2, 4); yield 0.24; sfx('hunt_breath', 0.9, 0.7); yield 0.2;  // he needs something to get up by. That is you
    loose(1.1); k.play(A, 'heave', 0.24, 0, 2); yield 0.1; tear(X, 'fall'); wet(1.5, 0.8); k.play(L, 'tumble', 0.4, 1, 4); k.hop(L, S.mid + d * 30, 9, 0.3); w.h = 9; for (i = 1; i <= 6; i++) { w.a += (X + d * 10 - w.a) * 0.3; w.b = L.x; yield 0.045; } w.on = false; ward('heap', X, 18); thud(L, 0.3); home(A, d, 0.36); k.play(L, 'rise', 0.3); k.go(L, S.mid + d * 33, 0.3); yield 0.32;
  });

  // ==== coming in
  // White, and nobody. Knock, drag. Bare feet and a crutch go by under the hems, from right to left, and stop. A face comes into the cloth. The sheet comes down with him in it, and he gets up inside it.
  function* enter(s) {
    lend(s); var P = s.P, V = s.V, tick = st.tick, f0 = st.front, X = s.mid + 33, q = { on: false, x: X, h: 30, w: 34, off: 0 }, a = { x: X, w: 56, top: -106, h: 88, sway: 3 }, z = { x: X + 56, w: 54, top: -106, h: 87, sway: 4 }, bed = o.bed, i, u; if (bed) o.bed = null;
    st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; P.drift = V.drift = 0; };
    st.front = function (g, ox, fy, h) { linen(g, ox, fy, z); linen(g, ox, fy, a); if (q.on) shroud(g, ox, fy, q); if (f0) f0(g, ox, fy, h); };
    try {
      P.free = V.free = true; put(P, s.mid - 74, 0); P.flip = false; put(V, X + 96, 0); V.flip = true; o.feet = null; jump(1, s.mid); sfx('gust', 0.4, 0.4); wet(0.45, 0.4);
      k.play(P, 'walk'); k.go(P, s.mid - 38, 0.9, k.eLin); yield 0.5; knock(0.8, 0.4); yield 0.4; k.play(P, 'stand'); jump(1.45, s.mid + 56); k.play(V, 'fi_limp');
      for (i = 0; i < 5; i++) { knock(i & 1 ? 1.1 : 0.9, 0.5 + i * 0.1); k.go(V, X + 96 - 19 * (i + 1), 0.4, k.eIO); if (i) cam.hold = V.mx1 + 4; yield 0.2; sfx('curtain', 0.35, 0.3); if (i === 2) k.play(P, 'guard', 0.3, 0, 1); yield 0.24 + i * 0.03; }
      at(V, X); k.play(V, 'stand'); V.flip = true; sfx('silence', 1, 0.6); near(1.25, s.mid + 2); yield 0.4; sfx('seal', 0.5, 0.7); sfx('hunt_breath', 0.5, 0.9); a.face = [-2, -56]; k.play(P, 'land', 0.3, 0, 0); yield 0.2; for (i = 1; i <= 9; i++) { a.face = [-2 - i * 0.9, -56 + i * 0.5]; a.pull = [X - i * 1.6, -18]; a.sway = 1; yield 0.045; } yield 0.25;  // somebody has no face, and shows it
      sfx('string', 0.5, 0.8); wet(0.6, 1); sfx('stg_rope', 0.7, 0.8); V.hidden = true; q.on = true; q.h = 60; a.face = null; E(a, 'fall', 1, 0.26, 'in'); for (i = 1; i <= 8; i++) { u = i / 8; q.h = 60 - 38 * u * u; q.x = X - 6 * u; q.w = 28 + 20 * u; yield 0.032; } k.shake(3); sfx('land', 0.5); sfx('splash', 0.6, 0.6); k.puff(q.x, 0, true); o.swing = 1; yield 0.3;  // it comes down with him in it
      knock(1, 0.8); near(1.3, s.mid + 6); for (i = 1; i <= 24; i++) { u = i / 24; q.h = 22 + 34 * u * u * (3 - 2 * u) + M.sin(i * 1.3) * 2 * (1 - u); q.w = 48 - 20 * u; q.x = X - 6 + 5 * u + M.sin(i * 0.5) * 2; if (i === 12) knock(1.1, 0.7); yield 0.036; } yield 0.16;
      put(V, X, 0); V.flip = true; V.hidden = false; k.play(V, 'idle'); sfx('mask_off', 0.6, 0.6); for (i = 1; i <= 16; i++) { u = i / 16; q.off = 0.92 * u * u; if (i === 8) wet(0.8, 0.8); yield 0.038; } q.on = false; ward('heap', X - 2, 20); sfx('hunt_breath', 0.8, 0.7); near(1.15, s.mid); E(z, 'x', X + 190, 0.5, 'in'); wet(1, 0.6); k.play(P, 'guard', 0.24, 0, 1); yield 0.4; k.play(P, 'stalk'); k.go(P, s.mid - 33, 0.3); k.play(V, 'fi_doze', 0.3, 0, 0); knock(1, 0.8); yield 0.36;
    } finally {
      st.tick = tick; st.front = f0 || null; if (bed) o.bed = bed; P.hidden = V.hidden = P.free = V.free = false; put(P, s.mid - 33, 0); put(V, s.mid + 33, 0); P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6;
    }
  }

  // ==== how you lose
  // By the door: he stands up straight. He never needed it. The crutch falls, he walks out, and does not look round. The door closes; the sheets hang again; under one of them are your feet, and then the crutch.
  // By death: he puts you to bed.
  function* lost(s) {
    lend(s); var P = s.P, V = s.V, tick = st.tick, b0 = st.behind, f0 = st.front, w = { cr: false, x: 0, r: -PI / 2, far: 0, fx: 0, z: 0 }, i, u, dead = o.end !== 'door', X, dir;
    function gone() { return R.Scenes.nfight && R.Scenes.nfight.stage !== s; }
    st.tick = function (dt) { if (tick) tick(dt); T += dt * R.Engine.timeScale; P.drift = V.drift = 0; };
    st.behind = function (g, ox, fy, h) {
      if (b0) b0(g, ox, fy, h); if (gone()) return; if (w.cr) crutch(g, w.x - ox, fy, w.r, true);
      if (w.far > 0) { var z = w.z, x = w.fx - ox, y = fy - 45 * (1 - z) + 2, n = 50 * z, i, st2 = M.sin(T * 8) * 3 * z; for (i = 0; i < n; i += 0.5) { u = i / n; fill(g, INK, x - (u < 0.16 ? 4 : u < 0.5 ? 6.5 - u * 3 : 4) * z + (u > 0.55 ? st2 * (u - 0.55) * 2 : 0), y - n + i, (u < 0.16 ? 8 : u < 0.5 ? 13 - u * 6 : 3.4) * z, 1); if (u > 0.55) fill(g, INK, x + 0.6 * z - st2 * (u - 0.55) * 2, y - n + i, 3.4 * z, 1); } fill(g, RED[4], x - 4 * z, y - n * 0.84, 8 * z, M.max(1, 2.6 * z)); fill(g, RED[3], x + 3 * z, y - n * 0.8, M.max(1, 2 * z), n * 0.3); }
    };
    st.front = function (g, ox, fy, h) { if (gone()) { st.front = f0 || null; return; } if (f0) f0(g, ox, fy, h); };
    S.busy = true; S.pace = null; if (R.Art.hit7) R.Art.hit7.clear(); if (R.Scenes.nfight) { R.Scenes.nfight.hud = false; R.Scenes.nfight.line = null; } P.free = V.free = true; k.halt(P); k.halt(V); P.hidden = V.hidden = false; if (P.y < 0) k.lift(P, 0, 0.14, k.eIn); if (V.y < 0) k.lift(V, 0, 0.14, k.eIn); o.wrap = o.bulge = o.feet = null; dir = P.x < V.x ? -1 : 1; P.flip = dir > 0; V.flip = dir < 0;
    if (dead) yield* tobed(P, V, dir); else yield* walksout(P, V, dir);
    st.tick = tick;

    function* walksout(P, V, dir) {
      X = V.x; if (P.clip !== 'slam' && P.clip !== 'kneel') k.play(P, 'kneel', 0.3); near(1.3, (X + P.x) / 2); sfx('bell_far', 0.5, 0.5); sfx('clank', 0.35, 0.9); E(o, 'door', 0.5, 0.8); yield 0.5;
      w.x = X + dir * 18; w.cr = true; k.play(V, 'fi_tall'); near(1.6, X); yield 0.7; sfx('string', 0.35, 0.8); sfx('hunt_silence', 1, 0.5); yield 0.7; for (i = 1; i <= 10; i++) { u = i / 10; w.r = -PI / 2 + dir * u * u * 1.5; yield 0.03; } sfx('clank', 0.7); sfx('stone', 1.3, 0.8); k.shake(1.6); yield 0.16; sfx('clank', 1.1, 0.4); yield 0.4;  // straight, for the first time
      P.flip = dir > 0; k.play(P, 'fi_limb'); near(1.15, s.mid); V.flip = X > s.mid; k.play(V, 'fi_stroll'); u = M.max(0.5, M.abs(X - s.mid) / 46); k.go(V, s.mid, u, k.eLin); for (i = 0; i < 3; i++) { sfx('step', 1.1 + (i & 1) * 0.06, 0.5); yield u / 3; }
      E(o, 'door', 1, 0.8); V.hidden = true; w.far = 1; w.fx = s.mid; k.play(P, 'fi_limb'); for (i = 0; i <= 48; i++) { u = i / 48; w.z = 1 / (1 + u * 3.4); if (i % 7 === 0) sfx('step', 1.15, 0.5 * (1 - u * 0.8)); yield 0.038; }  // and he does not look round
      E(o, 'door', 0, 0.9); E(o, 'dusk', 0.85, 0.9); sfx('stone', 0.4, 0.8); yield 0.5; w.far = 0; yield 0.4; sfx('land', 0.35, 0.9); sfx('clank', 0.35, 0.8); k.shake(2); k.play(P, 'kneel', 0.5); yield 0.6;
      ward('hang', 10); o.veilV = 3; o.veilT = 1; wet(0.4, 0.9); k.play(P, 'rise', 1.2); E(o, 'dusk', 0.3, 1.2); near(1.25, P.x + 8 * -dir); yield 1; sfx('silence', 1, 0.6); w.cr = false; yield 0.5; knock(0.9, 1); k.shake(1); o.feet = null; k.play(P, 'walk'); P.flip = false; k.go(P, P.x + 9, 0.5, k.eLin); yield 0.5; k.play(P, 'stand'); sfx('curtain', 0.35, 0.5); yield 0.4; knock(1, 0.8); yield 0.9;  // knock. Drag
    }
    function* tobed(P, V, dir) {
      X = P.x; if (P.clip !== 'slam') k.play(P, 'slam', 0.3, 3, 4); near(1.25, X - dir * 12); yield 0.3; k.play(V, 'fi_limp'); k.go(V, X - dir * 30, M.max(0.4, M.abs(V.x - X + dir * 30) / 60), k.eLin); knock(1, 0.7); yield 0.5; knock(1.1, 0.7); o.bed = { x: X + dir * 120, v: -dir * 118, white: 1 }; sfx('clank', 1.5, 0.3); yield 0.5;
      k.play(V, 'fi_tuck', 0.4, 0, 0); near(1.35, X); yield 0.5; o.bed.v = 0; u = o.bed.x; for (i = 1; i <= 8; i++) { o.bed.x = u + (X - u) * i / 8; yield 0.03; } sfx('land', 0.6, 0.6); k.play(P, 'fi_laid'); k.lift(P, -21, 0.4, k.eIO); k.play(V, 'heave', 0.4, 0, 1); V.t = 0; sfx('hunt_breath', 0.7, 0.8); yield 0.42; k.halt(P); P.y = -21; P.airborne = true; wet(0.5, 0.6); k.shake(1);
      at(V, X - dir * 24); k.play(V, 'fi_tuck'); near(1.6, X - dir * 6); for (i = 0; i < 3; i++) { yield 0.34; sfx('step', 1.7, 0.4); } yield 0.3; k.play(V, 'idle', 0.4); sfx('hunt_silence', 1, 0.6); yield 0.5;
      near(1.05, s.mid); E(o, 'dusk', 0.5, 2); o.veilV = 1.4; k.play(V, 'fi_push'); u = X; for (i = 0; i <= 44; i++) { X = u + (s.mid + dir * 8 - u) * M.min(1, i / 30); o.bed.x = X; at(P, X); P.y = -21; at(V, X - dir * 34); if (i % 9 === 0) sfx('tick_low', 0.7, 0.6); if (i % 12 === 0) sfx('clank', 1.6, 0.16); if (i === 12) { o.veilT = 1; ward('hang', 10); wet(0.4, 0.8); } yield 0.036; }
      k.play(V, 'fi_limp'); V.flip = dir > 0; k.go(V, X - dir * 110, 2, k.eLin); for (i = 0; i < 4; i++) { knock(0.9 + (i & 1) * 0.1, 0.8 - i * 0.18); yield 0.42; } sfx('candle_out', 0.7, 0.5); yield 0.3;
    }
  }
  F.on(ID, { enter: enter, lost: lost });
})(globalThis.RIVAL = globalThis.RIVAL || {});
