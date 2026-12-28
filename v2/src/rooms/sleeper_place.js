// SHOW ME MY RIVAL 2.0 - the Sleeper: its name, words and options, and its place. A cavern without walls, and in it one back: they stand on it, it fills the lower half, it breathes.
// Options (S.o). The rule's state gets in by start / before / hit / turn below. Whatever ends in T is where its partner is going, the place takes it there.
//   noise   0..12   how many of the twelve quills on the ridge stand (each gets up by itself, with a shiver and a dry note)
//   breath  0 low .. 1 high, runs by itself (up 2.4 s, down 3.4 s, shorter from noise 4 and 8, held from 11)     cloud 0..1 its pale breath, follows (set cloudT 0..1 to force it, undefined: by itself)
//   hold    0..1    stops the breath where it is     hush 0..1  everything holds its breath: the breath stops, the cloud goes, no sound from the place (moves: before a loud blow, and back to 0)
//   foldP, foldR 0..1 -> foldPT, foldRT   the wall of hide that has come up behind you (left) / behind him (right). 0.4 is as high as a man, 1 two and a half times
//   foldM   0..1 at world x midX          a wall that rises between them (you set it, tween it, take it back to 0)
//   dent    { x, k }  the hide gives way under a landing like a mattress and springs back by itself (k 0..1; who stands there goes down with it)     R.Fort.sleeper.press(S, x, k) sets it
//   cover   0..1 at world x coverX        a fold that lies on somebody, in front of the bodies, up to the chest (after waking on him; letup lifts it: tween cover to 0)
//   end 'wake' | 'dead' | null, victim 'p' | 'r' | null, loudP, loudR 0..2     this exchange, set before the move begins     woke true once wake() has been shown     quiet 1 no sound of the place
// R.Fort.sleeper:
//   wake(S, who)      coroutine, 4 to 5 s: silence, all quills up, then the folds close over who ('p' | 'r'). Afterwards 'r' lies under a fold (cover 1 at his x, clip 'sl_under'), 'p' is gone (hidden), and it breathes on. Shown once
//   ring(S, x, k)     a hump runs outward through the hide from x to both sides, lifts whoever stands there, the quills rattle          shiver(k)   the quills and the hide shiver
//   exhale(S) / inhale(S)   the next breath begins now     till(S)  seconds until it next breathes out     lift(x)  how far the ground is up (> 0) or down at world x just now
//   out in the picture: whoever has y 0 and is not airborne is carried by rings and dents by himself
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, H = F.H, PR = R.Pal.R7, INK = PR.night[0], PI = M.PI, K0 = R.Grit.kit, h = R.Grit.h, fill = K0.fill, cl = K0.cl, NQ = 12;
  function sfx(o, n, p, v) { if (!o.quiet && !(o.hush > 0.5)) H.sfx(n, p, v); }
  function io(u) { u = cl(u); return u * u * (3 - 2 * u); }

  // ------------------------------------------------------------------ what lives by itself. One state, new for every fight
  var A = null, ST = null;
  function fresh() { A = { t: -1, age: 0, ph: 0, dir: 1, from: 0, q: [], jit: [], rings: [], shiver: 0, wait: 0, sway: 0, press: 0, vp: 0, wave: null, off: 0, loom: 0, stir: 0, low: 0, fl: 0, lean: '', px: 0, rx: 0, free: 0, tilt: 0, old: [], lag: function (k) { var n = A.old.length; return n ? A.old[M.max(0, n - 1 - M.round(k * 30))] : 0; } }; for (var i = 0; i < NQ; i++) { A.q.push(0); A.jit.push(0); } }
  fresh();
  function times(o) { return o.noise >= 8 ? [1.25, 1.7] : o.noise >= 4 ? [1.7, 2.4] : [2.4, 3.4]; }
  function lift(x) {      // the ground at world x: up is positive
    var i, q, y = 0, u, o = ST && ST.o; for (i = 0; i < A.rings.length; i++) { q = A.rings[i]; u = (M.abs(x - q.x) - q.r) / 15; if (u > -1 && u < 1) y += q.k * 13 * (1 + M.cos(u * PI)) / 2 * (1 - q.r / 190); }
    y = M.min(y, 13); if (A.tilt) y += (x - (ST ? ST.mid : 180)) * 0.07 * A.tilt; if (o && o.dent && A.press) { u = (x - o.dent.x) / 24; y -= M.min(1, A.press) * 9 * M.exp(-u * u) - M.abs(A.press) * 4 * M.exp(-(M.abs(u) - 1.7) * (M.abs(u) - 1.7) * 3); } return y;
  }
  function carry(a) { var y; if (a.airborne || a.hidden || a.sink) { a.sl = 0; return; } if (a.y !== 0 && a.y !== a.sl) { a.sl = 0; return; } y = -M.round(lift(a.x) * 2) / 2; a.y = y; a.sl = y; }
  function step(o, t) {
    var dt = t - A.t, i, q, u, T, k, up, held, S = ST; if (dt === 0) return; if (dt < 0 || dt > 0.3) dt = 0.016; A.t = t; A.age += dt;
    held = o.noise >= 11 && !o.woke && A.free <= 0 && A.dir < 0 && A.ph < 0.04; k = 1 - M.max(o.hush || 0, o.hold || 0, held ? 1 : 0); if (A.free > 0) A.free -= dt;      // from eleven on it holds its breath, at the top
    T = times(o); A.ph += dt * k / T[A.dir > 0 ? 0 : 1]; if (k > 0.05) o.breath = A.dir > 0 ? A.from + (1 - A.from) * io(A.ph) : A.from * (1 - io(A.ph));
    if (A.ph >= 1) { A.ph = 0; A.dir = -A.dir; A.from = o.breath; if (A.dir > 0) sfx(o, 'curtain', 0.35, 0.35); else sfx(o, 'gust', 0.42, 0.8); }
    u = A.dir < 0 ? M.sin(PI * M.min(1, A.ph * 1.15 + 0.05)) : 0; u = o.cloudT === undefined ? u * (1 - (o.hush || 0)) * (held ? 0 : 1) : o.cloudT; o.cloud += (u - o.cloud) * M.min(1, dt * (u > o.cloud ? 5 : 2.6)); A.off += dt * (14 + 30 * o.cloud);
    A.old.push(o.breath); if (A.old.length > 60) A.old.shift(); T = o.noise >= 8 && !o.woke && A.lean ? A.lean === 'r' ? -1 : 1 : 0; A.tilt += (T - A.tilt) * M.min(1, dt * 2); if (!T && M.abs(A.tilt) < 0.02) A.tilt = 0; A.loom += ((o.woke ? 0 : o.noise >= 11 ? 1 : o.noise >= 8 ? 0.45 : o.noise >= 4 ? 0.15 : 0) - A.loom) * M.min(1, dt * 0.9);
    // the quills
    A.shiver = M.max(0, A.shiver - dt * 1.6); up = o.noise; for (i = 0; i < NQ; i++) { u = i < up ? 1 : 0; q = A.q[i]; if (u && q === 0) { A.wait -= dt; if (A.wait > 0) break; A.wait = 0.13; A.jit[i] = 1; sfx(o, 'string', 1.3 + i * 0.09, 0.45); sfx(o, 'tick', 1.2 + i * 0.08, 0.5); } A.q[i] = i === 11 && A.stir ? A.stir : u ? M.min(1, q + dt * 5) : M.max(0, q - dt * 2.5); A.jit[i] = M.max(0, A.jit[i] - dt * 1.3); }
    for (k = 0; k < 2; k++) { i = k ? 'foldR' : 'foldP'; u = o[i + 'T'] - o[i]; o[i] += u * M.min(1, dt * (u > 0 ? 3.2 : 1.4)); }
    for (i = A.rings.length - 1; i >= 0; i--) { q = A.rings[i]; q.r += dt * 210; if (q.r > 190) A.rings.splice(i, 1); }
    if (o.dent && o.dent.k) { A.press = o.dent.k; A.vp = 0; o.dent.k = 0; } A.vp += (-A.press * 150 - A.vp * 7) * dt; A.press += A.vp * dt; if (M.abs(A.press) < 0.02 && M.abs(A.vp) < 0.2) A.press = 0;
    if (!S) return; if (!S.busy && !S.over && !S.kneeling && !A.wave) S.st.cam.zf = 1.02; else if (S.st.cam.zf === 0 && !S.over && !S.kneeling) S.st.cam.zf = 1.1;      // far and low is the picture of this room; near only when a move says so
    u = S.mid - 66; A.px += ((S.busy || A.hold ? A.px : M.min(u, S.P.x - 28)) - A.px) * M.min(1, dt * 3); A.rx += ((S.busy || A.hold ? A.rx : M.max(S.mid + 66, S.V.x + 28)) - A.rx) * M.min(1, dt * 3);
    if (!A.wave) { carry(S.P); carry(S.V); }
  }

  // ------------------------------------------------------------------ drawing
  function per(x, y, sx, sy, seed, W) {      // soft noise in patches of sx to sy, that closes after W
    var a = x / sx, b = y / sy, i = M.floor(a), j = M.floor(b), u = a - i, v = b - j, n = M.round(W / sx); function at(i, j) { return h(i - M.floor(i / n) * n, j, seed); }
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  }
  // where the ribs lie: Y down from the ridge. They fan out from the middle of the spine, so that it is one round back from the ridge to the lower edge of the picture
  function field(u, Y) { return (u / (1 + Y / 62) + Y * 0.32 * (0.7 + 0.3 * M.tanh(u / 60)) + 6) / 52; }
  // skin over ribs. c: across the ribs (1 = one rib), l: along them, n: 0..1 noise of a dry brush that runs along the rib -> 0 hollow .. 1 crest
  function rib(c, n) { var f = c - M.floor(c); return (f < 0.62 ? M.sin(f / 0.62 * PI * 0.5) : 1 - (f - 0.62) / 0.38 * 1.25) + (n - 0.5) * 0.62; }
  function gash(u, y, x0, y0, x1, y1, r) { var dx = x1 - x0, dy = y1 - y0, L = M.sqrt(dx * dx + dy * dy), a = ((u - x0) * dx + (y - y0) * dy) / L, b = ((u - x0) * -dy + (y - y0) * dx) / L + M.sin(a * 0.13) * 2; if (a < -2 || a > L + 2) return 0; if (M.abs(b) < 1.1) return 1; return M.abs(b) < r && K0.md(a, 9) < 1.6 ? 2 : 0; }      // an old scar and its cross cuts
  var SW = 340, SH = 100, TW = 480, TH = 250, CW = 256, CH = 180, FW = 200, FH = 240;
  // few ribs, each as broad as a man is long, and black: between the two only soot on ink, so that a black body is not lost on it. Bone only in dry strokes right under the ridge
  function skin(K, dim) {
    return K.sheets(SW, SH, function (x, y, v) {
      var u = x - SW / 2, c = field(u, y), n = per(c * 50 + v * 1.3 + 900, y, 4, 19, 3 + v, 4000), e = rib(c, n), s = K.fl(x + v * 31, y + v * 7), q = gash(u, y, -112, 16, -84, 7, 3); if (q) return s > 0.2 ? 4 : 1;
      if (y < 2.4) return s > 0.2 ? dim ? 4 : 5 : 1; if (y < 15 + 9 * n && e > 0.8 && n > 0.52) return dim ? 3 : e > 1 ? 4 : 3; return e > 0.52 ? 1 : 0;
    });
  }
  // strokes of steam. d 0 thick, 1 torn, 2 rags, 3 the low band that is always there
  function steam(K, d) { return K.sheets(CW, CH, function (x, y, v) {
    var e = per(x, y, 32, 13, 21, CW) * 0.5 + per(x + v, y + x * 0.0, 16, 4, 22 + v, CW) * 0.34 + K.fl(x + v * 40, y) * 0.16, up = M.max(0, 1 - y / 46), low = M.max(0, (y - 96) / 90); e -= up * up * 0.5 + d * 0.17 + low * d * 0.12;
    if (d > 2) { e += 0.46; if (y > 40) e = M.max(e, 0.36); return e < 0.24 ? -1 : e < 0.31 ? 3 : e < 0.46 ? 4 : 5; } if (e < 0.2) return -1; if (e < 0.25) return 3; if (e < 0.31) return 4; return e < 0.45 ? 5 : 6; }); }
  // a fold of hide seen from its hollow side: s how far from its edge, y from its top; wrinkles run along the edge
  function fold(K, flip) { return K.sheets(FW, FH, function (x, y, v) {
    var s = flip ? FW - 1 - x : x, f = K.fl(x + v * 23, y + v * 9), n = per(s * 1.0, y, 3, 26, 31 + v, 3000), w = (s + 5 * K.big(3, y, 30) + 2.4 * K.big(9, y, 9)) / (13 + s * 0.1), q = w - M.floor(w), e;
    if (s < 2) return f > 0.13 ? 6 : 3; if (s < 5) return n > 0.42 ? 5 : 4; if (s < 8) return n > 0.6 ? 3 : 0; e = (q < 0.18 ? 0 : 0.35 + 0.65 * M.sin((q - 0.18) / 0.82 * PI)) + (n - 0.5) * 0.8 - M.min(s, 60) * 0.0085; if (K.md(y + 0.5 * s + 6 * K.big(x, y, 14), 31) < 1.4 && n > 0.35) e -= 0.5;
    return e > 0.98 ? 4 : e > 0.76 ? 3 : e > 0.4 ? 1 : 0; }); }
  var place = R.Grit.place({
    id: 'sleeper', bounds: [-60, 420], flakes: 0, wind: 0,
    rush: function (p) { var m = p.m; return [m[0], m[2], m[3], m[1], m[5]]; },
    build: function (K) {
      return {
        skin: skin(K, false), edge: skin(K, true), steam: [steam(K, 0), steam(K, 1), steam(K, 2), steam(K, 3)], fold: [fold(K, true), fold(K, false)],
        // the same back from very far
        far: K.sheets(180, 230, function (x, y, v) { var u = x - 90, c = (u / (1 + y / 80) + y * 0.3 + 300) / 27, n = per(c * 27 + v * 1.7 + 900, y, 3, 20, 71 + v, 9000), e = rib(c, n) - y * 0.0032, s = K.fl(x + v * 29, y + v * 11); if (y < 2) return s > 0.2 ? 6 : 3; if (y < 3) return 0; return e > 0.98 ? 4 : e > 0.8 ? 3 : e > 0.46 ? 1 : 0; }),
        // the hide under their feet: ribs as wide as a man is long, wrinkles, scars, a blade that it has grown over
        near: K.sheets(TW, TH, function (x, y, v) {
          var u = x - TW / 2, c = field(u, y + 34), n = per(c * 56 + v * 1.7 + 900, y, 4, 26, 41 + v, 9000), e0 = rib(c, 0.5), e = rib(c, n) - y * 0.0036 - u * u * 0.000014, s = K.fl(x + v * 29, y + v * 11), w = K.md(y * (1 - y * 0.0012) + 9 * M.cos(c * PI * 2 + 0.6) + 7 * K.big(x, 5, 34), 27), q, w0;
          w0 = M.round((1 - M.max(0, e0)) * 4); if (y < w0) return -1; if (y < w0 + 2) return e0 > 0.45 ? s > 0.2 ? 6 : 4 : s > 0.6 ? 4 : 0; if (y === w0 + 2 && s > 0.3) return e0 > 0.6 ? 4 : 0; q = gash(u, y, 92, 40, 66, 78, 5) || gash(u, y, -120, 60, -84, 30, 5); if (q) return q > 1 ? s > 0.3 ? 4 : 0 : s > 0.12 ? 5 : 2;
          if (w < 1.5 && e > 0.3 && s > 0.2) return 0; if (w < 3 && e > 0.72 && s > 0.35) return 4; return e > 1 ? 4 : e > 0.84 ? 3 : e > 0.42 ? 1 : 0;
        })
      };
    },
    back: function (p) { scale(p); step(p.o, p.t); if (p.o.far) afar(p, p.o.far); else behind(p); },
    floor: function (p) { if (p.o.far) return; scale(p); ground(p, p.cx, 0, 180); },
    front: function (p) { if (!p.o.far) before(p); }
  });
  // Between once and twice its size the lens shows a place pixel for pixel, only the bodies grow (see scale() in draught_place.js): p.X(world x) is the column, p.Z the pixels of a unit.
  // What front() draws is enlarged with the bodies, so there a unit is a pixel
  var RAW = 0;
  function scale(p) { var q = R.Lens7.state(), z = p.Z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1; p.X = function (x) { return M.round(90 + (x - RAW - 90) * z); }; p.W = function (c) { return RAW + 90 + (c - 90) / z; }; return p; }
  function arena(o) { var B = place(o), b = B.back; B.back = function (g, t, cam, op) { RAW = cam && cam.x || 0; b.call(B, g, t, cam, op); }; return B; }

  // the ridge, by the column of the picture: how high the spine stands over the floor's row. It is far away and does not come nearer with the eye
  function ridge(p, c) {
    var u = c - 90 + p.far, b = p.o.breath, y = 9 + 12 * b, i, q, d; y -= u * u * 0.0011 * (1.2 - 0.4 * b) - 5; y += 7 * (0.6 + 0.6 * b) * M.exp(-(u - 84) * (u - 84) / 900); y += 1.7 * M.abs(M.sin((u + 84) / 14 * PI)); y += u * 0.15 * A.tilt; if (y < 7) y = 7 - (7 - y) * 0.15;
    if (A.shiver > 0.02) y += M.sin(u * 0.9 + A.age * 60) * A.shiver * 1.3; for (i = 0; i < A.rings.length; i++) { q = A.rings[i]; d = (M.abs(p.W(c) - q.x) - q.r * 0.8) / 20; if (d > -1 && d < 1) y += M.min(12, q.k * 9) * (1 - d * d); } return M.min(y, 46);
  }
  function behind(p) {
    var g = p.g, m = p.m, o = p.o, q = p.q, fy = p.fy, v = p.v, K = p.K, c, i, x, y, r = [], t, s, cloud = o.cloud, dim = o.noise >= 11 && !o.woke, w, sx, k, u; p.far = M.round((RAW - 90) * 0.22); if (p.far > 30) p.far = 30; if (p.far < -30) p.far = -30;
    fill(g, m[0], 0, 0, 180, fy + 400); for (c = -4; c < 184; c += 1) r[c + 4] = M.round(ridge(p, M.max(0, M.min(179, c))));
    // far off, the rest of it: a haunch and a shoulder, that rise a moment later
    mass(p);
    chain(p, r);
    // the low band behind the two of them: it reaches to their collars, never goes, and is thinner when it breathes in or holds its breath
    t = q.steam[3][v].get(p.hue); for (c = 0; c < 180; c += 3) { sx = M.floor(K.md(c + p.far + A.off * 0.5 + 60, CW - 3)); y = fy - M.round(((dim ? 40 : 45) + 5 * cloud + 13 * (per(c + A.off * 0.5, 2, 32, 16, 53, CW) - 0.5)) * p.Z) - 14; k = M.min(116, fy - r[c + 5] + 9 - y); if (k > 0) g.drawImage(t, sx, 8, 3, k, c, y, 3, k); }
    // its breath comes in from the right along the ground, stands behind the ridge, and thins away. Three layers, each begins further in than the one below it and climbs from nothing, so that none has an upright edge
    if (cloud > 0.03) for (i = 2; i >= 0; i--) for (c = 0, t = q.steam[i][v].get(p.hue); c < 180; c += 3) { k = cl(cloud * 1.9 - (1 - c / 180) * 0.8 + (per(c + A.off, 7 + i, 32, 9, 55, CW) - 0.5) * 0.16); u = [0.4, 0.2, 0.02][i]; if (k <= u) continue; w = io((k - u) / 0.6); sx = M.floor(K.md(c + p.far + A.off * 1.4, CW - 3)); y = fy - r[c + 5] - M.round(w * k * (84 + 20 * per(c + A.off * 1.4 + 90, A.age * 9, 32, 16, 51, CW)) - (1 - w) * 20); k = M.min(CH, fy - r[c + 5] + 9 - y); if (k > 0) g.drawImage(t, sx, 0, 3, k, c, y, 3, k); }
    for (i = 0; i < NQ; i++) if (A.q[i] > 0) quill(p, i, r);
    blades(p, r);
    t = (dim ? q.edge : q.skin)[v].get(p.hue); s = 1 - 0.07 * o.breath; for (c = 0; c < 180; c = i) { y = r[c + 4]; sx = M.floor(SW / 2 + (c - 90 + p.far) * s); for (i = c + 1; i < 180 && r[i + 4] === y && M.floor(SW / 2 + (i - 90 + p.far) * s) === sx + i - c; i++); g.drawImage(t, sx, 0, i - c, SH, c, fy - y, i - c, SH); if (y > SH - 6) fill(g, m[1], c, fy - y + SH, i - c, 12); }
    for (i = 0; i < NQ; i++) if (!(A.q[i] > 0)) quill(p, i, r);
    if (cloud > 0.1) for (c = 0; c < 180; c += 3) { k = cl(cloud * 1.7 - (1 - c / 180) * 0.7); if (k <= 0.1) continue; t = q.steam[k > 0.8 ? 1 : 2][(v + 1) % 3].get(p.hue); sx = M.floor(K.md(c + A.off * 2.6 + 120, CW - 3)); y = fy - M.round(k * (15 + 9 * per(c + A.off * 2.6, 3, 32, 16, 52, CW))); g.drawImage(t, sx, 30, 3, 40, c, y, 3, 40); }
    wall(p, A.px, -1, o.foldP); wall(p, A.rx, 1, o.foldR); if (o.foldM > 0) { wall(p, o.midX, 0, o.foldM); }
  }
  // Very far away: one enormous back before its own breath, twelve splinters on it, and two who are as high as a finger is broad. q (S.o.far): p, r { x, y, pose, flip }, wave 0..1 over who, ring: a hump that has run so far
  function afar(p, q) {
    var g = p.g, m = p.m, K = p.K, v = p.v, o = p.o, fy = p.fy -= 30, b = o.breath, t, c, i, j, y, r = [], x, L, u, h0 = q.high || 0; function top(c) { var u = c - 90, y = 9 * b - u * u * 0.0036 + 2.4 * M.abs(M.sin(u / 13 + 1)) + u * (0.08 * A.tilt + (q.up || 0)) + h0; if (q.ring !== undefined) { u = (M.abs(u - (q.rx || 0)) - q.ring) / 9; if (M.abs(u) < 1) y += 9 * (1 - u * u); } return y; }
    fill(g, m[0], 0, 0, 180, 640); p.far = 0; mass(p); for (c = 0; c < 180; c++) r[c] = M.round(top(c)); for (y = -4, i = 0; y < fy - r[26]; y += 6, i++) { fill(g, m[i & 1 ? 3 : 5], 25 + (i & 1), y, i & 1 ? 1 : 3, 5); if (!(i & 1)) fill(g, m[0], 26, y + 1, 1, 3); }
    for (i = 3; i >= 0; i--) for (c = 0, t = p.q.steam[i][v].get(p.hue); c < 180; c += 3) { u = i > 2 ? 1 : cl(o.cloud * 1.9 - (1 - c / 180) * 0.6 - i * 0.1); if (u < 0.05) continue; x = M.floor(K.md(c + A.off + i * 40, CW - 3)); y = fy - M.min(r[c], 30) - M.round(u * ((i > 2 ? 30 : 62) + 16 * per(c + A.off, i, 32, 16, 57, CW))) - 10; g.drawImage(t, x, 0, 3, CH, c, y, 3, CH); }
    for (i = 0; i < NQ; i++) { x = 31 + i * 9; L = 3 + 15 * A.q[i] + 5 * h(i, 1, 81) * A.q[i]; y = fy - r[x]; u = A.shiver * M.sin(A.age * 47 + i * 2); for (j = -2; j < L; j++) { c = x + (u + (h(i, 2, 81) - 0.5) * 7) * j / L; fill(g, m[0], c - (j < L * 0.6 ? 1 : 0), y - j, j < L * 0.3 ? 3 : 2, 1); if (j > 0 && j < L * 0.5 && j % 4) fill(g, m[4], c, y - j, 1, 1); } }
    if (q.wave) { p.X = function (x) { return x; }; p.Z = 1; p.fy += 24; roll(p, q.at, q.dir, 60 + 130 * q.wave, 0, 0); p.fy -= 24; }
    t = p.q.far[v].get(p.hue); for (c = 0; c < 180; c++) { g.drawImage(t, c, 0, 1, 230, c, fy - r[c], 1, 230); fill(g, m[0], c, fy - r[c] - 1, 1, 1); }
    if (q.p) tiny(p, q.p, 0, r); if (q.r) tiny(p, q.r, 1, r);
  }
  // somebody that small: a few marks. pose 0 stands, 1 goes on his toes, 2 finger up, 3 cowers
  function tiny(p, a, he, r) {
    var g = p.g, W = PR.wood, C = PR.cloth, f = a.flip ? -1 : 1, x = M.round(a.x), y = p.fy - r[M.max(0, M.min(179, x))] - M.round(a.y || 0) + 1, s = a.pose === 1 ? M.floor(p.t * 7 + he) & 1 : 0, l = a.pose === 3 ? 3 : 0, b = p.m[6]; function q(c, u, v, w, h) { fill(g, c, f > 0 ? x + u : x - u - w + 1, y - v, w, h); }
    if (he) { y -= 2; q(INK, -2 - s, 5, 2, 7); q(INK, 1 + s, 5, 2, 7 - s * 2); q(INK, -2, 11 - l, 5, 7); q(INK, -2, 16 - l, 6, 6); q(b, -1, 15 - l, 4, 4); q(INK, 2, 14 - l, 1, 1); q(C[4], -2, 11 - l, 5, 2); q(C[4], -4, 10 - l, 2, 6); q(INK, -5, 9 - l, 4, 2); q(INK, -11, 11 - l, 8, 4); q(p.m[5], -11, 10 - l, 7, 1); if (a.pose === 2 || !a.pose) { q(INK, 4, 13, 1, 6); q(INK, 3, 17, 1, 5); } }
    else { q(INK, -3, 9 - l, 7, 9 - l); q(INK, -2, 13 - l, 6, 5); q(W[4], -2, 7 - l, 5, 6 - l); q(W[5], -1, 12 - l, 4, 5); q(INK, 1, 9 - l, 2, 2); q(W[3], -2 - s, 2, 2, 2); q(W[3], 1 + s, 2, 2, 2); q(INK, 3, 7 - l, 7, 3); q(b, 3, 6 - l, 6, 1); }
  }
  function mass(p) {      // one slope that climbs to the right and out of the picture: a neck, or a shoulder. Its own ribs, its own bones along the edge
    var g = p.g, m = p.m, b = A.lag(0.5), c, y, u, n, v = p.v, j, e, q, K = p.K; for (c = 0; c < 180; c++) {
      u = c + p.far * 0.6; y = (108 + 34 * b + 78 * A.loom) * M.sqrt(M.max(0, 1 - M.pow((u - 172) / 158, 2))) + 5 * K.big(u + 300, 4, 17) + 5 * M.pow(M.abs(M.sin(u / 15 + 0.4)), 0.7); y = p.fy - M.round(y); n = K.fl(c + v * 33, 5); fill(g, m[0], c, y, 1, p.fy - y); if (n > 0.25) fill(g, m[n > 0.4 ? 4 : 2], c, y, 1, n > 0.7 ? 2 : 1);
      for (j = 4; y + j < p.fy - 14; j += 2) { q = ((u - 128) / (1 + j / 150) + j * 0.3 + 14 * M.sin(j / 60) + 300) / 58; e = rib(q, per(q * 58 + v, j, 6, 16, 61 + v, 3000)) - 0.12 - j * 0.0022; if (K.md(j + 9 * M.cos(q * PI * 2) + 9 * K.big(u + 90, 3, 30), 34) < 2) e -= 0.5; if (e > 0.5) fill(g, m[e > 1.02 && j < 46 ? 3 : 1], c, y + j, 1, 2); } }
  }
  // twelve quills on the spine: flat, or up. Black with bone in it, so that they are seen before the dark and before the steam
  function quill(p, i, r) {
    var g = p.g, m = p.m, e = A.q[i], x = 13 + i * 14 - p.far, c = M.max(0, M.min(179, x)), y = p.fy - r[c + 4] + 2, a = e * e * (3 - 2 * e), L = 13 + a * (30 + 9 * h(i, 1, 81)) * (1 - 0.75 * (p.o.duck || 0)), ang = PI - a * (PI / 2 + (h(i, 2, 81) - 0.5) * 0.22) + (e >= 1 ? A.jit[i] * M.sin(A.age * 55 + i) * 0.16 : 0) + A.shiver * M.sin(A.age * 47 + i * 2) * 0.09, dx = M.cos(ang), dy = M.sin(ang), j, u, w, q = [], bend = (h(i, 3, 81) - 0.3) * 5 * a;
    if (a < 0.02) { y -= 2; dy = 0.1; } for (j = 0; j <= L; j++) { u = j / L; q.push(x + dx * j + bend * u * u * dy, y - dy * j, a > 0.3 ? (u < 0.55 ? 5 : u < 0.86 ? 4 : 2) : u < 0.7 ? 4 : 3); }
    for (j = 0; j < q.length; j += 3) { w = q[j + 2]; if (a > 0.5) fill(g, m[0], q[j] - w / 2, q[j + 1], w, 1); else fill(g, m[0], q[j], q[j + 1] - w / 2, 1, w); }
    for (j = 3; j < q.length - 3; j += 3) { u = j / q.length; w = q[j + 2] - 2; if (w < 1) w = 1; if (h(j, i, p.v + 82) < 0.1 || a > 0.5 && M.abs(u - 0.34) < 0.02) continue; if (a > 0.5) fill(g, m[u > 0.8 ? 6 : 5], q[j] - 0.5, q[j + 1], w, 1); else fill(g, m[5], q[j], q[j + 1] - 0.5, 1, w); }
  }
  // what others have left in it: three blades broken off, on the ridge
  var OLD = [[-74, 21, 0.22], [82, 17, -0.3]];
  function blades(p, r) {
    var g = p.g, m = p.m, i, j, q, x, y, w, c; for (i = 0; i < OLD.length; i++) { q = OLD[i]; c = 90 + q[0] - p.far; if (c < 2 || c > 177) continue; y = p.fy - r[c + 4] + 3; for (j = 0; j < q[1]; j++) { w = j > q[1] - 4 ? 2 + (h(j, i, 91) > 0.5 ? 1 : 0) : 4; x = c + j * q[2] + (h(j >> 1, i, 92 + p.v) > 0.85 ? 1 : 0); fill(g, m[0], x - 2, y - j, w + 2, 1); if (h(j, i, 95 + p.v) > 0.24) fill(g, m[4], x + (q[2] > 0 ? -1 : 1), y - j, 1, 1); } }
  }
  // an iron chain out of the dark above, grown into it: slack when it rises, tight when it sinks. It is what does not breathe
  function chain(p, r) {
    var g = p.g, m = p.m, c = 24 - p.far, x0 = c + 26, y0 = p.fy - 330, x1 = c, y1, n = 34, i, u, x, y, s, a, f; c = M.max(0, M.min(179, c)); y1 = p.fy - r[c + 4] + 4; s = 4 + 26 * p.o.breath; for (i = 0; i <= n; i++) {
      u = i / n; x = x0 + (x1 - x0) * u - M.sin(u * PI) * s; y = y0 + (y1 - y0) * u + M.sin(u * PI) * s * 0.4; f = h(i, 7, 96 + p.v); if (y < -6) continue; if (i & 1) { fill(g, m[0], x - 2, y - 2, 5, 11); fill(g, m[3], x - 1, y - 1, 3, 9); if (f > 0.3) fill(g, m[5], x - 1, y, 1, 6); } else { fill(g, m[0], x - 5, y - 1, 11, 9); fill(g, m[f > 0.25 ? 5 : 3], x - 4, y, 2, 7); fill(g, m[3], x + 3, y + 1, 2, 5); fill(g, m[f > 0.5 ? 4 : 3], x - 3, y - 1, 6, 2); fill(g, m[2], x - 2, y + 6, 5, 2); } }
  }
  // One fold as a wall. x: its foot on the side of the hollow, d the way it lies back (0: two of them, back to back), k height. o2: how far its crest hangs over
  function wall(p, x, d, k, o2) {
    if (!(k > 0.02)) return; var Z = p.Z; if (!d) { half(p, p.X(x - 15 * (0.4 + 0.6 * k)), 1, 112 * k * Z, 16 * Z * (0.4 + 0.6 * k), 0, p.X(x)); half(p, p.X(x + 15 * (0.4 + 0.6 * k)), -1, 112 * k * Z, 16 * Z * (0.4 + 0.6 * k), 0, p.X(x)); return; }
    half(p, p.X(x), d, 112 * k * Z, 74, (o2 === undefined ? 1 : o2) * k * 26 * Z); if (k > 0.12) half(p, p.X(x) + d * (8 + 15 * k) * Z, d, 62 * k * Z, 74, k * 10 * Z);
  }
  function half(p, x, d, HH, W0, over, stop) {      // row by row out of the sheet, the wrinkles follow the edge
    var Z = p.Z, g = p.g, m = p.m, n = M.round(HH), t = p.q.fold[d > 0 ? 1 : 0][p.v].get(p.hue), j, s, e, e1 = null, w, cap, y, sh = A.shiver, b; if (n < 2) return;
    for (j = 0; j < n; j++) {
      s = 1 - j / n; cap = j < n * 0.24 ? 1 - M.sqrt(1 - M.pow(1 - j / (n * 0.24), 2)) : 0; e = M.sin(PI * M.min(1, s * 1.1)) * (HH / Z > 62 ? HH * 0.09 * M.min(1, (HH / Z - 62) / 30) : -M.min(9, (62 - HH / Z) * 0.3) * Z) - over * M.pow(s, 2.4) + cap * M.min(9, HH * 0.2) - (s < 0.1 ? M.pow(1 - s / 0.1, 2) * M.min(8, HH * 0.1) : 0) + (sh > 0.05 ? M.sin(j * 0.7 + A.age * 50) * sh * 1.2 : 0); y = p.fy - n + j;
      b = M.round(x + d * e); w = stop === undefined ? M.min(FW, M.round(W0 * (0.13 + 0.87 * M.pow(j / n, 0.62)) + 3 * h(j >> 2, d, 7) + cl((HH / Z - 50) / 40) * (12 * M.sqrt(j) + j * 0.3))) : M.max(1, d * (stop - b)); if (w > FW) w = FW; if (e1 === null) e1 = b; g.drawImage(t, d > 0 ? 0 : FW - w, M.min(FH - 1, j), w, 1, d > 0 ? b : b - w + 1, y, w, 1);
      if (d * (e1 - b) > 1) { fill(g, m[h(j, d, p.v) > 0.2 ? 6 : 4], M.min(b, e1), y, M.abs(e1 - b), 2); fill(g, m[0], M.min(b, e1) - 1, y - 1, M.abs(e1 - b) + 1, 1); } else if (d * (b - e1) > 1) fill(g, m[0], M.min(b, e1), y, M.abs(b - e1), 1); fill(g, m[0], b - d * (d > 0 ? 2 : 2), y, 2, 1); e1 = b;
      if (stop === undefined && w < FW + 1) { fill(g, m[h(j >> 1, d, 5 + p.v) > 0.4 ? 3 : 1], d > 0 ? b + w - 1 : b - w, y, 2, 1); fill(g, m[0], d > 0 ? b + w + 1 : b - w - 1, y, 1, 1); }
    }
  }
  // the hide under them. Rings and dents go through it, and it spreads as it fills
  function ground(p, cx, a, b) {
    var g = p.g, m = p.m, t = p.q.near[p.v].get(p.hue), c, y, s = 1 - 0.045 * p.o.breath, sx, wx, live = A.rings.length || A.press || A.tilt, n, k = TW / 2 + (RAW - 90) * s - 90 * s;
    function at(c) { return p.fy - (live ? M.round(lift(p.W ? p.W(c) : cx + c) * p.Z) : 0); } function from(c) { return M.max(0, M.min(TW - 1, M.floor(k + c * s))); }
    for (c = a, y = at(a); c < b; c = n, y = wx) { sx = from(c); for (n = c + 1; n < b && (wx = at(n)) === y && from(n) === sx + n - c; n++); if (n < b) wx = at(n); g.drawImage(t, sx, 0, n - c, TH, c, y, n - c, TH); if (y > p.fy) fill(g, m[1], c, p.fy - 1, n - c, y - p.fy + 1); }
    if (p.fy + TH < 420) fill(g, m[0], 0, p.fy + TH - 14, 180, 200);
  }
  // before the bodies: the lip of a dent over their feet, the fold that lies on somebody, the wave
  function hueAt(x) { var s = R.Grit.stain; return s.k > 0 && s.hue && M.abs(x - s.x) < s.k * 430 ? s.hue : 0; }      // the colour of a deed at world x, as far as it has run
  function hump(p, x, HH, W0, pw) {
    var g = p.g, m = p.m, hu = hueAt(x), t = p.q.near[p.v].get(hu), c, u, y, y1 = null, x0 = M.round(x - p.cx); m = R.Grit.stain.HUES[hu]; for (c = -M.ceil(W0); c <= W0; c++) { u = c / W0; y = M.round(HH * M.pow(M.max(0, 1 - M.pow(M.abs(u + 0.14 * (1 - u * u)), pw || 2.6)), 0.55) + (p.K.big(c + 90, 3, 8) - 0.5) * 5 * (1 - u * u)); if (y < 1) { y1 = 0; continue; } g.drawImage(t, 200 + c, 0, 1, y + 3, x0 + c, p.fy - y, 1, y + 3); fill(g, m[0], x0 + c, p.fy - y - 1, 1, 1); if (y1 !== null && M.abs(y - y1) > 1) fill(g, m[5], x0 + c, p.fy - M.max(y, y1), 1, M.abs(y - y1)); y1 = y; }
  }
  // the wave that rolls over somebody at x. It stands on the side d of him, HH high, and y 0..1 pours over him, the crest first
  function roll(p, x, d, HH, y, z) {
    var g = p.g, m = p.m, n = M.round(HH), t = p.q.fold[d > 0 ? 1 : 0][p.v].get(p.hue), j, s, e, o, u, e1 = null, X0 = p.X(x), b, w, a, c, l = cl(HH / 125) * cl(HH / 125) + 1.5 * y, q = M.sqrt(M.max(0, z)); if (n < 2) return;
    for (j = 0; j < n; j++) {
      s = 1 - j / n; u = io(y * 1.9 - (1 - s) * 0.9); c = M.sqrt(M.max(0, 1 - s * s)); a = 18 + M.sin(PI * M.min(1, s * 1.25)) * 16 - M.pow(s, 3) * (34 + 32 * M.min(1, l)) * M.min(1, l) - (s > 0.82 ? M.sin((1 - s) / 0.18 * PI) * 9 : 0); o = a + 4 + 15 * M.sqrt(j) + j * 0.3 + 4 * M.sin(j * 0.15); e = a + (-52 * (1 - 0.3 * q) * c - a) * u; o += (62 * (1 - 0.2 * q) * c - o) * u; if (A.shiver > 0.05) e += M.sin(j * 0.6 + A.age * 50) * A.shiver * 1.4;
      b = M.round(X0 + d * e); w = M.max(3, M.min(FW, M.round(o - e))); if (e1 === null) e1 = b; g.drawImage(t, d > 0 ? 0 : FW - w, M.min(FH - 1, j), w, 1, d > 0 ? b : b - w + 1, p.fy - n + j, w, 1); fill(g, m[0], b - d * 2, p.fy - n + j, 2, 1); a = d > 0 ? b + w : b - w; if (w < FW) { fill(g, m[h(j >> 1, 4, p.v) > 0.3 ? 4 : 1], a, p.fy - n + j, 1, 1); fill(g, m[0], a + d, p.fy - n + j, 1, 1); }
      if (M.abs(b - e1) > 1) fill(g, m[d * (e1 - b) > 0 ? 6 : 0], M.min(b, e1), p.fy - n + j - (d * (e1 - b) > 0 ? 0 : 1), M.abs(b - e1) + 1, d * (e1 - b) > 0 ? 2 : 1); e1 = b;
    }
  }
  function before(p) {
    var o = p.o, w = A.wave, x, k, c, y; p.Z = 1; p.X = function (x) { return M.round(x - p.cx); };
    if (A.press > 0.1) for (c = -26; c < 27; c++) { x = M.round(o.dent.x - p.cx) + c; y = lift(o.dent.x + c); if (y < -1) fill(p.g, p.m[h(x, 3, p.v) > 0.3 ? 4 : 1], x, p.fy + 1 - y * 0.4, 1, 1); }
    if (o.cover > 0) hump(p, o.coverX, 6 + 17 * o.cover, 24 + 18 * M.min(1, o.cover));
    if (!w) return; k = w.a; y = w.c;
    if (w.s < 1) { x = w.x; wall(p, x + w.d * (26 - 22 * y), w.d, 0.52 * k * (1 - w.s), 0.5); roll(p, x, -w.d, (18 + 142 * k) * (1 - 0.56 * y) * (1 - 0.93 * w.s) * M.min(1, k * 4), y, w.s); }
  }

  // ------------------------------------------------------------------ for the moves
  var X = F.sleeper = {
    hue: hueAt,
    // a cut to the picture from very far (afar), sec long, and back (stay: it is the last picture)
    wide: function* (S, q, sec, stay) {
      var o = S.o, P = S.P, V = S.V, st = S.st, m = S.kit.cam, b = [P.hidden, V.hidden, st.front, st.behind, m.zf, m.zt, m.foc], sc = R.Scenes.nfight, w = sc.wide; o.far = q; P.hidden = V.hidden = true; st.front = st.behind = null; m.zf = m.zt = 1; sc.wide = 1;
      try { yield sec; } finally { if (sc.stage === S && !stay) { o.far = null; P.hidden = b[0]; V.hidden = b[1]; st.front = b[2]; st.behind = b[3]; m.zf = b[4]; m.zt = b[5]; m.foc = b[6]; sc.wide = w; } }
    },
    // The fight is over by health, and the last blow was the twelfth noise: the twelfth quill gets half up, trembles - and lies down again, and after it all the others. It sleeps on
    stir: function* (S) {
      var o = S.o, k = S.kit, i; if (!o.stir) return; o.stir = 0; o.hold = 1; o.cloudT = 0; H.sfx('silence', 1, 1); k.shake(1); X.shiver(0.8); H.sfx('stone', 0.32, 0.4); H.sfx('glass_clink', 2.1, 0.4); for (i = 1; i < 26; i++) { A.stir = 0.62 * M.min(1, i / 7) + (h(i, 3, 5) - 0.5) * 0.16; if (i % 6 === 0) H.sfx('tick', 2.1, 0.3); yield 0.03; }
      for (i = 6; i >= 0; i--) { A.stir = 0.62 * i / 6 + 0.001; yield 0.03; } A.stir = 0; A.q[11] = 0; o.hold = 0; delete o.cloudT; X.exhale(S); H.sfx('hunt_breath', 0.4, 0.8); for (i = 10; i >= 0; i--) { o.noise = i; H.sfx('string', 1.2 + i * 0.09, 0.25); yield 0.045; }
    },
    state: function () { return A; }, lift: lift,
    ring: function (S, x, k) { k = k === undefined ? 1 : k; A.rings.push({ x: x, r: 0, k: k }); if (A.rings.length > 5) A.rings.shift(); X.shiver(0.5 + 0.5 * k); sfx(S.o, 'land', 0.4, 0.8 * k); },
    shiver: function (k) { A.shiver = M.max(A.shiver, k === undefined ? 1 : k); },
    press: function (S, x, k) { S.o.dent = { x: x, k: k === undefined ? 1 : k }; },
    exhale: function (S) { A.dir = -1; A.ph = 0; A.from = M.max(0.3, S.o.breath); A.free = 4; sfx(S.o, 'gust', 0.42, 0.9); }, inhale: function (S) { A.dir = 1; A.ph = 0; A.from = M.min(0.7, S.o.breath); A.free = 4; sfx(S.o, 'curtain', 0.35, 0.4); },
    till: function (S) { var T = times(S.o); return A.dir > 0 ? (1 - A.ph) * T[0] : (1 - A.ph) * T[1] + T[0]; },
    wake: function* (S, who) {
      var o = S.o, k = S.kit, a = who === 'p' ? S.P : S.V, b = who === 'p' ? S.V : S.P, E = R.Engine, m = k.cam, d = b.x < a.x ? -1 : 1, w, x, q; if (o.woke) return; o.woke = true;
      // Every quill is up. The fold behind him does not stop, it goes on: it is the wave. The other one lies down
      H.sfx('silence'); o.quiet = 1; o.hold = 1; o.breath = M.max(o.breath, 0.8); o.cloudT = 0; S.P.free = S.V.free = true; k.halt(a); k.halt(b); a.y = b.y = 0; a.airborne = b.airborne = false; o.noise = NQ; x = M.max(120, M.min(240, a.x)); m.zf = 1; m.hold = x + d * 16; m.fast = 4;
      o[who === 'r' ? 'foldPT' : 'foldRT'] = 0; w = who === 'r' ? 'foldR' : 'foldP'; o[w + 'T'] = 1; E.tween(A, who === 'r' ? 'rx' : 'px', a.x - d * 24, 0.4, 'io'); A.hold = 1; if (M.abs(b.x - a.x) < 78) { k.go(b, a.x + d * 80, 1.1, k.eIO); k.play(b, 'yz_no'); b.haste = 0.6; } yield 0.38;
      X.shiver(0.7); q = cl((o[w] * 112 - 18) / 142); o[w] = o[w + 'T'] = 0; w = A.wave = { x: a.x, d: d, a: q, c: 0, s: 0, who: who }; H.sfx('curtain', 0.3, 0.9); H.sfx('stone', 0.32, 0.6); E.tween(w, 'a', 1, 0.75, 'io'); yield 0.62; b.haste = 1; k.play(b, 'yz_freeze');
      q = { at: 90, dir: -d, wave: 0.75, p: { x: who === 'p' ? 90 : 90 + d * 25, pose: 3, flip: who === 'p' ? d < 0 : d > 0 }, r: { x: who === 'r' ? 90 : 90 + d * 25, pose: 3, flip: who === 'r' ? d < 0 : d > 0 } }; E.tween(q, 'wave', 1, 0.8, 'out'); yield* X.wide(S, q, 0.8);      // how big it is
      H.sfx('curtain_fall', 0.5, 0.8); E.tween(w, 'c', 1, 0.95, 'in'); yield 0.8; a.hidden = true; k.shake(5); H.sfx('thunder', 0.5, 0.9); H.sfx('land', 0.35, 1); H.sfx('big_bell', 0.3, 0.35); X.shiver(0.8); for (w.i = -1; w.i < 2; w.i += 2) k.burst('dust', a.x + w.i * 44, -4, 12, w.i < 0 ? PI + 0.4 : -0.4, 2, 1.4); yield 0.4;
      if (who === 'r') { a.hidden = false; k.play(a, R.Rig7.POSE.rival.sl_under ? 'sl_under' : 'kneel'); o.coverX = a.x; o.cover = 1; } E.tween(w, 's', 1, 1, 'io'); yield 0.55; o.hold = 0; o.quiet = 0; delete o.cloudT; X.exhale(S); yield 0.5; A.wave = null; A.hold = 0; m.fast = 6;      // and it breathes on
    }
  };

  // Whom it would take now: the louder one of the last exchange, or the one who was hit. His fold is the high one, the other's is hardly there
  function folds(o) { var n = o.noise, k = n >= 11 ? 0.92 : n >= 8 ? 0.72 : n >= 4 ? 0.46 : n > 0 ? 0.24 : 0.04, l = n >= 8 ? 0.13 : 0.04; o.foldPT = A.lean === 'p' ? k : l; o.foldRT = A.lean === 'r' ? k : l; }
  F.room('sleeper', { phrases: false, name: 'THE SLEEPER', arena: arena, who: R.Rig7.BODY.sleeper ? 'sleeper' : 'r1', near: 66, far: 80, span: [140, 220], mid: 180, music: 'death',
    options: function () { return { noise: 0, breath: 0, cloud: 0, hold: 0, hush: 0, foldP: 0, foldR: 0, foldPT: 0.04, foldRT: 0.04, foldM: 0, midX: 180, dent: { x: 180, k: 0 }, cover: 0, coverX: 180, end: null, victim: null, loudP: 0, loudR: 0, woke: false, quiet: 0 }; }, text: {
      says: '"SHH."',
      break: { act: 'YOU RING ONE QUILL. ONCE.', after: ['IT TURNS OVER.', 'THEN IT IS SMOOTH AGAIN.'] },
      letup: { act: 'IT BREATHES IN. YOU LIFT THE FOLD.', after: ['YOU BOTH LEAVE ON YOUR TOES.', 'IN STEP.'] },
      betray: { act: 'YOU NOD. A FINGER ON YOUR LIPS.', after: ['HE SHUTS HIS EYES. HE BELIEVES YOU.', 'HIS OWN BLADE SLIDES WITH THE NEXT BREATH.'] } } });
  // eight, and eleven: from very far. It moves under them, the ground leans, and two very small ones stand still
  function* heave(S) {
    var o = S.o, q = { p: { x: 74, pose: 3, flip: false }, r: { x: 107, pose: 3, flip: true }, high: 0 }, E = R.Engine; A.was = 12; S.busy = true; S.st.breathe(false); X.shiver(1); H.sfx('stone', 0.3, 0.9); H.sfx('hunt_breath', 0.3, 0.9); X.exhale(S); E.tween(q, 'high', 12, 0.7, 'io'); q.ring = 0; E.tween(q, 'ring', 110, 1.1); yield* X.wide(S, q, 1.25); q.r.pose = 2; S.busy = false; S.st.breathe(true);
  }
  F.on('sleeper', {
    ready: function (S) {      // the whole hill, and both on it, goes up and down in the picture. While he says his one word it lies right over that line
      var up = S.update, sc = R.Scenes && R.Scenes.nfight; S.update = function (dt) { var f = sc && sc.floors, y, w = (0.5 - S.o.breath) * 14; if (f && S.kneeling !== undefined && sc.hudOff && sc.kneel && !sc.choosing && !sc.kneelDown) { A.fl += (R.Engine.H - 62 - A.fl) * M.min(1, dt * 7); A.low = A.fl - f[0]; } else A.low = 0; y = M.round(w + A.low); if (f) sc.floors = [f[0] + y, (sc.hudOff ? f[0] : f[1]) + y]; up(dt); if (f) sc.floors = f; if (!A.low) A.fl = S.floor - w; };
    },
    start: function (S, F0) { var o = S.o, i; fresh(); ST = S; o.noise = F0.noise || 0; for (i = 0; i < o.noise; i++) A.q[i] = 1; A.lean = o.noise ? 'r' : ''; folds(o); o.foldP = o.foldPT; o.foldR = o.foldRT; if (!S.st) return; S.mid = 180; A.px = S.mid - 66; A.rx = S.mid + 66; R.NightSets.place(S, S.mid, 33); },
    before: function (S, F0, r) { var o = S.o, v = F0.over; o.loudP = r.loud ? r.loud.p : 0; o.loudR = r.loud ? r.loud.r : 0; o.end = v ? v.by === 'wake' ? 'wake' : 'dead' : null; o.victim = v ? v.winner === 'p' ? 'r' : 'p' : null; },
    hit: function (S, F0, r) { var o = S.o; A.was = o.noise; o.stir = o.end === 'dead' && F0.noise >= NQ ? 1 : 0; o.noise = F0.noise - o.stir; if (o.loudP + o.loudR) A.lean = o.victim && o.end === 'wake' ? o.victim : o.loudP > o.loudR ? 'p' : o.loudR > o.loudP ? 'r' : r.won === 'p' ? 'r' : 'p'; folds(o); if (o.end === 'dead') o.foldPT = o.foldRT = 0.04; if (o.end === 'wake') o[o.victim === 'r' ? 'foldRT' : 'foldPT'] = 1; if (o.loudP + o.loudR > 2) X.shiver(1); },
    turn: function (S, F0, r) { var o = S.o; o.noise = F0.noise; o.hush = 0; o.foldM = 0; if (o.cloudT !== undefined) delete o.cloudT; if (A.was < 8 && o.noise >= 8 || A.was < 11 && o.noise >= 11) return heave(S); }
  });
  R.NightRooms.add('sleeper', { top: function (g, F0, y, sc, U) {      // the twelve, flat or up
    var S = R.Soot, i, x, n; R.NightRooms.row(g, F0, y, sc, U); n = F0.over && F0.over.by !== 'wake' ? M.min(11, F0.noise) : F0.noise; for (i = 0; i < NQ; i++) { x = 66 + i * 4; if (i < n) { R.D.rect(g, x, y + 1 + (i % 3 === 1 ? 1 : 0), 2, 12, i >= 9 ? S.WHITE : S.BONE); R.D.rect(g, x, y + 1, 1, 3, S.DEEP); } else R.D.rect(g, x, y + 11, 3, 2, S.DUST); } } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
