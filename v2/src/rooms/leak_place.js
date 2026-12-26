// SHOW ME MY RIVAL 2.0 - the Leak: its name, words and options, and its place.
// A drowned tunnel. Above the water: black brick, one round far opening with nothing in it, bodies in ink. Below the water the same opening burns white: all light comes from there, and it is there that the bodies are easiest to read.
//
// Options (S.o), kept in line with the rule (leak.rule.js) by start / hit / turn below. Every value that ends in T is where its partner is going; the place eases it in p.back by p.t.
//   sinkP, sinkR  0..3, eased: how deep each stands (thirds: knee, hip, chest).  sinkPT, sinkRT  the goal. Who jumps comes out of the water by himself, who kneels keeps his head above it
//   right, wrong  true while the blow that runs was called and was right / was wrong
//   lagP, lagR    0..1 how far a reflection no longer follows its body (0 a true mirror, 1 it stays as and where it was)
//   over   0..1   the whole picture turned over along the waterline (his third step, your loss): a real turn, edge-on at 0.5. You move it, straight in time is fine
//   more, all 0 at rest unless said:
//   lit    1      0..1 how far the light under the water has come up (0 black)          wade 1  0: nobody's feet are in the water
//   late   0      seconds by which both reflections come after their bodies (0.1 to 0.25: a blow happens above and then below); the head always comes a little after the feet
//   noP, noR      0..1 the reflection of you / of him is gone, row by row
//   thinP, thinR  0..1 the body folds flat like a card seen from its edge, reflection and all
//   cutX, cutK    a trench in the water at world x, 0..1 open: two walls of water stand up beside it
//   bubX, bubK    bubbles that come up at world x, 0..1 how many
//   dry    0..1   the water runs out of the tunnel: black stones, puddles, no reflections, only shadows
//   rough  0..1   the water is torn (0.2 at rest while a blow runs, by itself)
//   dripX         world x of a drop that is about to fall from the vault (set it, it falls once and clears itself), otherwise they fall by chance
// Everything on S.fx.back / S.fx.front above the water is mirrored by itself (each f is then called twice a picture; f.dry = true: this one is not mirrored). What you draw below fy stays as you draw it.
//
//   R.Leak.own(S, 'r' | 'p')     the reflection of him / you gets a life of its own and is returned: an actor for S.kit (play, cut, go, hop, pose ...), standing where its body stands. The stage moves it on, the place draws it upside down.
//                                The body may be hidden: then only the reflection is there. y < 0 is away from the water, as always. .hidden hides it. .auto = true: it stands no deeper than its ankles. .climb 0..1: it comes up out of the water, upright (1 it stands above, and not below any more)
//   R.Leak.back(S, 'r' | 'p')    it is only a reflection again. (Also done by itself after each blow.)
//   R.Leak.ring(x, v)            a wave goes out from world x, v about 0.3 (a step) to 3 (a fall); negative: the water is pressed down first
//   R.Leak.splash(x, n, up, d)   n drops thrown up at world x, up about 1, d -1 0 1 the side they go to
//   actor.under = true           this body is seen only below, hanging from the waterline; nothing of it stands above
// Clips in leak_body.js: lk_fold (arms folded), lk_reach / lk_hold (it takes the one above by the ankles), lk_plumb, lk_deep (kneeling), lk_give (an open hand). All of them for both bodies.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.place || !R.Lens7) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Grit, P7 = R.Pal.R7, INK = P7.night[0], hex = R.Pal.hex, LEAK = R.Leak = {}, S = null;

  // an ink that is ash with wet edges: what looks up is rimmed in bone, and long drops hang on it
  G.INKS.wet = function (c, l, f, s, e, w, him) {
    if (e && (w === 'night' || w === 'stone' || !him && w === 'wood') && f > 26) { var m = G.stain.hue && G.stain.ramp(); return m ? m[4] : f > 150 ? P7.bone[5] : P7.bone[3]; }
    if (him && w === 'night' && l > 0.5 && s > 176) return P7.bone[1];
    return G.INKS.ash(c, l, f, s, e, w, him);
  };
  G.TEAR.wet = [40, 24]; G.PLAIN.wet = 1;

  // ================================================================ the water: a line of heights that swings, a unit of the world each
  var N = 361, hh = new Float32Array(N), hv = new Float32Array(N), acc = 0, DR = [], RIDE = { p: 0, r: 0 }, bub = [], drip = null, dripT = 3;
  function ring(x, v) { var i, k, q; x = M.round(x); for (i = -9; i <= 9; i++) { k = x + i; if (k < 1 || k > N - 2) continue; q = 1 - i * i / 81; hv[k] += v * 1.3 * (1.8 * q * q - 0.8) * (0.7 + 0.6 * M.random()); } }
  function splash(x, n, up, d) { while (n-- > 0 && DR.length < 90) DR.push({ x: x + (M.random() - 0.5) * 10, y: -1, vx: (M.random() - 0.5) * 110 + (d || 0) * 70 * M.random(), vy: -(60 + 150 * M.random()) * (up || 1), w: M.random() < 0.3 ? 2 : 1 }); }
  LEAK.ring = ring; LEAK.splash = splash;
  function swim(dt, o) {
    var i, n, a, q, k; acc = M.min(0.07, acc + dt);
    while (acc > 0.0166) { acc -= 0.0166; for (n = 0; n < 2; n++) { for (i = 1; i < N - 1; i++) hv[i] += (hh[i - 1] + hh[i + 1] - 2 * hh[i]) * 0.24 - hh[i] * 0.012; for (i = 1; i < N - 1; i++) { hv[i] *= 0.968; hh[i] += hv[i]; if (hh[i] > 15) hh[i] = 15; else if (hh[i] < -12) hh[i] = -12; } } }
    for (i = DR.length - 1; i >= 0; i--) { q = DR[i]; q.vy += 430 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > 0) { if (q.w > 1) ring(q.x, 0.12); DR.splice(i, 1); } }
    if (o.dry > 0.5) return;
    if (S && dt > 0) for (k = 0; k < 2; k++) {                          // whoever moves pushes the water before him, whoever comes down throws it up
      a = k ? S.V : S.P; q = k ? 'r' : 'p'; if (a.hidden || a.under) { RIDE[q] = 0; continue; }
      if (a.y > -5) { n = a.vx || 0; if (M.abs(n) > 24) { ring(a.x + (n > 0 ? 9 : -9), M.min(0.42, M.abs(n) * 0.0014) * dt * 60 * 0.6); if (M.abs(n) > 130 && M.random() < dt * 34) splash(a.x + (n > 0 ? 8 : -8), 1, 0.8, n > 0 ? 1 : -1); } if (RIDE[q] < -8) { n = M.min(2.6, 0.8 - RIDE[q] * 0.03); ring(a.x, -n); splash(a.x, 6 + n * 6 | 0, 0.7 + n * 0.2, 0); } RIDE[q] = 0; }
      else { if (RIDE[q] === 0) splash(a.x, 5, 0.8, 0); RIDE[q] = M.min(RIDE[q], a.y); }
    }
    dripT -= dt; if (o.dripX || dripT < 0) { if (!drip) drip = { x: o.dripX || 60 + M.random() * 240, y: -190, v: 0 }; dripT = 3.5 + M.random() * 5; o.dripX = 0; }
    if (drip) { drip.v += 500 * dt; drip.y += drip.v * dt; if (drip.y >= 0) { ring(drip.x, -0.9); splash(drip.x, 3, 0.55, 0); drip = null; } }
    if (o.bubK > 0 && M.random() < dt * 16 * o.bubK) bub.push({ x: o.bubX + (M.random() - 0.5) * 12, y: 34 + M.random() * 26, r: 0.8 + M.random() * M.random() * 2.6 }); for (i = bub.length - 1; i >= 0; i--) { q = bub[i]; q.y -= (22 + q.r * 9) * dt; q.x += M.sin(q.y * 0.3 + i) * 9 * dt; if (q.y < 1) { ring(q.x, 0.1 * q.r); bub.splice(i, 1); } }
  }

  // ================================================================ the reflections. Every picture of a body is kept for a third of a second; each row of the mirror takes the one that is as old as it is far from the water
  var RAW = R.Art.live7, LAY = R.Lens7.layers, LA = null, ON = null, HERE = false, KEEP = 26, now = 0, side = { p: mem(), r: mem() };
  function mem() { return { l: [], n: 0, got: false, hold: null, lag: 0 }; }
  function shot(m, a, x, wy, clock, mode, thin) {                       // the actor a as he is, on a canvas of its own. wy: how far his feet are below the water (minus: above)
    var q = m.l[m.n = (m.n + 1) % KEEP]; if (!q) { q = m.l[m.n] = { cv: document.createElement('canvas') }; q.cv.width = 304; q.cv.height = 240; q.g = q.cv.getContext('2d'); q.g.imageSmoothingEnabled = false; }
    q.g.setTransform(1, 0, 0, 1, 0, 0); q.g.clearRect(0, 0, 304, 240); q.g.setTransform(2, 0, 0, 2, 0, 0); q.t = now; q.x = x; q.wy = wy; q.thin = thin || 0; q.no = !a; if (a) RAW(q.g, a, 76, 108, clock, mode); crop(q, a); return q;
  }
  function crop(q, a) { var b = a && a.rig7, d = b && b.d || 2; q.l = 0; q.w = 304; if (!b || !(b.w > 0)) return; q.l = M.max(0, M.floor(152 + (b.left - 152) / d * 2) - 14); q.w = M.min(304, M.ceil(q.l + 28 + b.w / d * 2)) - q.l; q.l &= ~1; }      // the columns he stands in: the rest is not worth a stroke
  function aged(m, sec) { var i, k = m.n, q; for (i = 0; i < KEEP; i++) { q = m.l[(m.n - i + KEEP) % KEEP]; if (!q || q.t > now || i && q.t > m.l[k].t) break; k = (m.n - i + KEEP) % KEEP; if (now - q.t >= sec) break; } return m.l[k]; }
  function deep(o, a, who) {                                            // how much of him is under water, in units
    var T = who === 'p' ? [3, 11, 19, 28] : [6, 18, 31, 44], s = who === 'p' ? o.sinkP : o.sinkR, i = M.min(2, M.floor(s)), d = (T[i] + (T[i + 1] - T[i]) * (s - i)) * num(o.wade, 1) * (1 - o.dry);
    if (a.y < 0) d *= M.max(0, 1 + a.y / 26); return M.max(0, M.min(d, (a.eyeY === undefined ? 50 : a.eyeY) - (who === 'p' ? 12 : 19)));
  }
  function num(v, d) { return typeof v === 'number' && v === v ? v : d; }
  function cosO(o) { var c = M.cos(PI * M.max(0, M.min(1, o.over))); return M.abs(c) < 0.03 ? 0.03 * (c < 0 ? -1 : 1) : c; }

  if (R.Art.hit7 && R.Art.hit7.shades) (function (f) { R.Art.hit7.shades = function () { if (!HERE) return f.apply(this, arguments); }; })(R.Art.hit7.shades);      // two shapes that run through an empty stage: here the water itself is what is left
  R.Lens7.layers = function (h) { var L = LAY.apply(this, arguments); LA = L.a; ON = null; HERE = false; return L; };
  R.Art.live7 = function (g, a, x, y, clock, mode, col) {
    var o, who, d, s, th, wy; if (!ON || !S || g !== LA || (a !== S.P && a !== S.V)) return RAW.apply(this, arguments);
    o = ON.o; who = a === S.P ? 'p' : 'r'; d = deep(o, a, who); s = cosO(o); th = num(who === 'p' ? o.thinP : o.thinR, 0); wy = y - ON.fy + d;
    if (a.under) RAW(TG(), a, 76, 108, clock, mode, col);
    else {
      g.save(); g.translate(x, ON.fy); g.scale(M.max(0.06, 1 - th), s); g.beginPath(); g.rect(-190, -400, 380, 400 + (o.dry > 0.9 ? 8 : 0)); g.clip(); RAW(g, a, 0, wy, clock, mode, col); g.restore();
    }
    if (!side[who].got) { side[who].got = true; shot(side[who], a, a.x, wy, clock, 3, th); }
  };
  var tcv = null, tg = null; function TG() { if (!tcv) { tcv = document.createElement('canvas'); tcv.width = 360; tcv.height = 480; tg = tcv.getContext('2d'); tg.imageSmoothingEnabled = false; } tg.setTransform(2, 0, 0, 2, 0, 0); tg.clearRect(0, 0, 180, 240); return tg; }

  function slip(y, t, r) { return M.round((M.sin(y * 0.42 - t * 3.1) * 0.7 + M.sin(y * 0.17 + t * 1.9)) * (0.25 + y * 0.012) * (0.55 + r * 3.2)); }
  function mirror(g, p, o, who, s) {
    var m = side[who], a = who === 'p' ? S.P : S.V, gl = a.glass, no = M.max(num(who === 'p' ? o.noP : o.noR, 0), o.dry * 1.1), lag = who === 'p' ? o.lagP : o.lagR, y, q, sh, dr, rough = M.max(o.rough, M.min(1, M.abs(hv[M.max(1, M.min(N - 2, M.round(a.x)))]) * 1.4)), late = num(o.late, 0), X, up, was = null, wsh = 0, w, c = gl ? num(gl.climb, 0) : 0;
    if (gl && c > 0) {                                                  // out of the water, upright
      if (!gl.hidden && (q = m.l[m.n]) && !q.no) { g.save(); g.translate(0, p.fy); g.scale(1, s); g.beginPath(); g.rect(0, -240, 180, 240); g.clip(); g.drawImage(q.cv, q.x - p.ex - 76, q.wy + (1 - c) * 66 - 108, 152, 120); g.restore(); } if (c >= 0.6) return;
    }
    if (!m.l[m.n]) return; if (!(lag > 0.02) || gl) m.hold = null; else if (!m.hold) { q = m.l[m.n]; m.hold = { cv: document.createElement('canvas'), x: q.x, wy: q.wy, thin: q.thin, no: q.no, l: q.l, w: q.w }; m.hold.cv.width = 304; m.hold.cv.height = 240; m.hold.cv.getContext('2d').drawImage(q.cv, 0, 0); }
    g.save(); g.translate(0, p.fy); g.scale(1, -s); g.beginPath(); g.rect(0, -200, 180, 199); g.clip();
    for (y = 1, up = 0; y < 105; y++) {                                 // rows that lie alike go down in one piece
      q = null; sh = 0; if (y < 104 && !(no > 0 && G.h(y >> 1, 5, 31) < no) && !(c > 0 && y > (1 - c * 1.6) * 70)) { q = m.hold && G.h(y >> 1, 3, 32) < lag * 1.05 ? m.hold : aged(m, (gl ? 0 : late) + M.min(0.14, y * 0.0021)); if (q && (q.no || 107 - y - q.wy < 0 || 107 - y - q.wy > 119)) q = null; if (q) sh = slip(y, p.t, rough); }
      if (up && (q !== was || sh !== wsh)) { w = M.max(0.06, 1 - was.thin); X = was.x - p.ex + wsh + (was.l / 2 - 76) * w; dr = y - up; g.drawImage(was.cv, was.l, (108 - y - was.wy) * 2, was.w, dr * 2, X, -y, was.w / 2 * w, dr); up = 0; }
      if (q && !up) { up = y; was = q; wsh = sh; }
    }
    g.restore();
  }
  function shades(g, p, o) {                                            // when the water is gone: a shadow that lies on the stones
    for (var k = 0; k < 2; k++) { var m = side[k ? 'r' : 'p'], q = m.l[m.n], y; if (!q || q.no) continue; for (y = 0; y < 96; y += 3) { if (G.h(y, k, 33) > o.dry * 1.2) continue; g.save(); g.translate(0, p.fy + 2); g.scale(1, -1); g.drawImage(q.cv, 0, (106 - y - q.wy) * 2, 304, 4, q.x - p.ex - 76 + y * 0.35 * (k ? 1 : -1), -y / 3 - 1, 152, 1); g.restore(); } }
  }

  // ================================================================ paint. Both halves hang on the waterline: row 0 is the row next to it
  var RAD = 61;
  function bricks(x, y, r) { var a = M.atan2(y, x) * 66 / 9.4, k = a - M.floor(a); return k < 0.13 || r > 71.6 || r < 60.4; }
  function vault(r) { return r > 88 && r < 91 || r > 116 && r < 120 || r > 152 && r < 157; }
  function above(K, x, y, v) {                                          // the wall: black. The opening is a dull grey nothing, lit at its lower rim
    var dx = x - 150, r = M.sqrt(dx * dx + y * y), s = K.st(x + v * 31, y + v * 17), f = K.fl(x + v * 11, y * 2 + v * 7), c;
    if (r < RAD) return y < 5 && s > 0.3 ? 4 : y < 20 && s > 0.62 + y * 0.012 ? 3 : s > 0.93 ? 3 : s < 0.16 ? 1 : 2;
    if (r < 72) { if (bricks(dx, y, r)) return 0; c = y < 16 ? 5 : y < 34 ? 4 : y < 52 ? 3 : 2; return s < 0.2 ? 0 : s < 0.36 ? c - 2 : f > 0.9 ? c - 1 : r > 69 ? c - 2 : c; }
    if (vault(r)) return y < 40 && s > 0.3 ? 3 : y < 90 && s > 0.42 ? 2 : s > 0.55 ? 1 : 0;
    c = M.floor(r / 9.5); if (G.h(c, M.floor(M.atan2(y, dx) * c * 0.62), 41) < 0.17) return s > 0.44 ? (y < 60 ? 2 : 1) : 0;
    return y < 4 + 9 * K.big(x, 3, 19) && s > 0.52 ? 2 : y < 26 && s > 0.86 ? 1 : 0;
  }
  function below(K, x, y, v) {                                          // the same place in the water: white
    var dx = x - 150, r = M.sqrt(dx * dx + y * y), s = K.st(x * 0.4 + y * 0.4 + v * 29, y * 2.2 - x * 0.4 + v * 11), f = K.fl(x + v * 11, y * 2 + v * 7), e;
    if (r < RAD) return s < 0.05 ? 3 : s < 0.14 ? 4 : s < 0.3 ? 5 : 6;
    if (r < 72) return bricks(dx, y, r) ? 0 : s < 0.3 ? 2 : s < 0.55 ? 3 : 4;
    e = (r - 72) / 118 + (s - 0.5) * 0.62 + (f - 0.5) * 0.12; if (vault(r) && s > 0.16) return e < 0.3 ? 1 : 0;
    return e < -0.06 ? 5 : e < 0.2 ? 4 : e < 0.42 ? 3 : e < 0.66 ? 2 : e < 0.9 ? 1 : 0;
  }
  function stones(K, x, y, v) {                                         // the bed of the tunnel, wet: wide slabs that run away from you, and what is left of the water in long pools
    var z = M.sqrt(y * 5), q = M.floor(z / 6.4), X = (x - 150) / (0.55 + y * 0.011), w = 46, s = K.st(x + v * 13, y * 3 + v * 5), pool = K.big(x * 0.35, y * 2.2, 13) + (s - 0.5) * 0.12;
    if (pool > 0.72) return s > 0.24 ? (y < 60 ? 4 : 3) : 2; if (pool > 0.68) return 0; return K.md(z, 6.4) < 0.55 || K.md(X + (q & 1) * 23, w) < 1.1 ? 0 : s > 0.8 ? 2 : s > 0.42 ? 1 : 0;
  }

  function eased(o, t) {
    var dt = t - (o.lt || 0), k; o.lt = t; if (!(dt > 0 && dt < 0.2)) dt = 0; k = M.min(1, dt * 3.4);
    ['sinkP', 'sinkR'].forEach(function (n) { var g = num(o[n + 'T'], 0), d = g - o[n]; if (M.abs(d) < 0.004) o[n] = g; else { o[n] += d * k; if (S && dt && M.abs(d) > 0.08 && o.dry < 0.5) ring((n === 'sinkP' ? S.P : S.V).x + M.sin(t * 9) * 5, -0.12); } });
  }
  function halves(p, dark, up, s) {                                     // one half of the picture, up or down from the waterline, |s| of its height
    var g = p.g, o = p.o, k = M.abs(s), sh = p.q[dark ? 'up' : 'down'][p.v].get(p.hue), X = p.mx - 150, y, q, n, w, T;
    T = M.min(290, 2 * M.ceil((up ? p.fy : g.canvas.height / 2 - p.fy) / k / 2 + 1)); if (T < 3) return; g.save(); g.translate(0, p.fy); g.scale(1, up ? -k : k);
    if (dark) { g.drawImage(sh, -X, 0, 180, T, 0, 0, 180, T); lines(p, o); } else {
      for (y = 2, n = 0, w = 0; y <= T; y += 2) { q = y < T ? M.round(slip(y, p.t, o.rough) * 0.8) : 99; if (q !== w) { g.drawImage(sh, -X - 8, n, 196, y - n, w - 8, n, 196, y - n); n = y; w = q; } }
      for (n = 0; n < 17; n++) { q = G.h(n, 1, 61); y = 4 + n * n * 0.62 + M.sin(p.t * 0.7 + n) * 1.6; w = 10 + G.h(n, 2, 61) * 36 + 8 * M.sin(p.t * 1.1 + n * 2); if (w < 5) continue; p.K.fill(g, p.m[n % 4 === 0 ? 0 : n % 3 ? 5 : 6], p.K.md(q * 260 + M.sin(p.t * 0.5 + n) * 12 - p.cx * (0.3 + n * 0.03), 230) - 40, y, w, n > 8 ? 2 : 1); }      // long low lines that slide
    }
    g.restore();
  }
  function lines(p) {                                                   // what the water throws on the wall: thin lines that never lie still. (the pen stands on the waterline, up is plus)
    var i, x, y, h, w, g = p.g, m = p.m, t = p.t, n; for (i = 0; i < 9; i++) for (x = -12 - (i * 7 % 12); x < 184; x += 9) {
      n = p.K.big(x + p.cx * 0.5 + 60 * i, t * 11 + i * 40, 26); if (n < 0.45 + i * 0.018) continue; h = 5 + i * 10 + M.sin((x + p.cx * 0.5) * 0.055 + t * 1.3 + i * 1.7) * 5 + M.sin(x * 0.13 - t * 0.9 + i) * 2.4; y = h + M.sin((x + 9 + p.cx * 0.5) * 0.055 + t * 1.3 + i * 1.7) * 1.2;
      w = 5 + n * 7; p.K.fill(g, m[i < 2 ? 4 : i < 5 ? 3 : 2], x, y, w, 1); if (i < 4 && n > 0.62) p.K.fill(g, m[i < 2 ? 5 : 4], x + 2, y + 1, w * 0.5, 1); }
  }
  function reach(g, p, r) { var y, w; g.beginPath(); for (y = -M.floor(r); y < r; y += 2) { w = M.sqrt(r * r - y * y) * (0.8 + 0.3 * G.h(y >> 1, p.v, 91)) + 2; g.rect(M.round(p.mx - w), p.fy + y, M.round(w * 2), 2); } }      // how far the light has come: in long low strokes
  var place = R.Grit.place({
    id: 'leak', bounds: [0, 360], flakes: 0, wind: 0, rush: function (p) { var m = p.m; return [m[0], m[0], m[2], m[4], m[6]]; },
    build: function (K) { return { up: K.sheets(300, 290, function (x, y, v) { return above(K, x, y, v); }), down: K.sheets(300, 290, function (x, y, v) { return below(K, x, y, v); }), stone: K.sheets(300, 200, function (x, y, v) { return stones(K, x, y, v); }) }; },
    back: function (p) {
      var o = p.o, g = p.g, s = cosO(o), lit = num(o.lit, 1); p.mx = M.round(90 - (p.cx - 90) * 0.22); if (lit < 1 || M.abs(s) < 1 || p.fy > 288) p.K.fill(g, INK, 0, 0, 180, 700); if (lit < 0.02) return;
      g.save(); if (lit < 1) { reach(g, p, lit * lit * 240); g.clip(); }
      halves(p, s > 0, true, s);
      if (o.dry < 1) { if (o.dry > 0) { p.g.drawImage(p.q.stone[p.v].get(p.hue), -40 - M.round(p.K.md(p.cx, 40)), p.fy); g.save(); g.beginPath(); g.ellipse(p.mx, p.fy, 215 * (1 - o.dry), 190 * (1 - o.dry) * (1 - o.dry), 0, 0, 7); g.clip(); } halves(p, s < 0, false, s); if (o.dry > 0) g.restore(); }
      else g.drawImage(p.q.stone[p.v].get(p.hue), -40 - M.round(p.K.md(p.cx, 40)), p.fy);
      g.restore();
    },
    floor: function () { /* the water is painted with the wall: they are one thing */ },
    front: function (p) { p.ex = EX; p.mx = M.round(90 - (p.cx - 90) * 0.22); surface(p); }
  });

  // ================================================================ before the bodies: the surface itself, its walls, drops and rings
  var ccv = null, cg = null, EX = 0;
  function surface(p) {
    var g = p.g, o = p.o, m = p.m, x, h, n, w, k, a, i, q, s = cosO(o), flat = M.abs(s) < 0.995, fy = p.fy, X, lit = num(o.lit, 1); if (!ON) return;
    // what is already in the air here (blood, chips) hangs below as well
    if (o.dry < 0.9 && S.busy) {
      if (!ccv) { ccv = document.createElement('canvas'); ccv.width = 360; ccv.height = 220; cg = ccv.getContext('2d'); } h = M.min(110, fy); cg.clearRect(0, 0, 360, 220); cg.drawImage(g.canvas, 0, (fy - h) * 2, 360, h * 2, 0, 0, 360, h * 2);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(0, fy * 2); g.scale(1, -1); g.drawImage(ccv, 0, 0, 360, h * 2, 0, -h * 2, 360, h * 2); g.restore();
    }
    for (k = 0; k < 2; k++) { q = side[k ? 'r' : 'p']; if (!q.got) { q.got = true; shot(q, null, 0, 0, 0, 3); } }
    if (o.cutK > 0.01) trench(p, o);
    if (o.dry >= 0.98) return;
    if (flat) { n = M.abs(s) < 0.2 ? 3 : 1; p.K.fill(g, m[6], 0, fy - (n >> 1), 180, n); return; }
    // rings on the water around each of them: one more for every third he has sunk
    for (k = 0; k < 2; k++) {
      a = k ? S.V : S.P; if (a.hidden || a.under || a.y < -6 || lit < 0.5) continue; n = 1 + M.round(k ? o.sinkR : o.sinkP); X = a.x - p.ex;
      for (i = 0; i < n; i++) { w = 13 + i * 9 + M.sin(p.t * 2 - i * 0.9) * 2; h = fy + 2 + i * 3; p.K.fill(g, INK, X - w, h, w * 0.55, 1); p.K.fill(g, INK, X + w * 0.45, h, w * 0.55, 1); p.K.fill(g, m[6], X - w + 3, h + 1, w * 0.4, 1); p.K.fill(g, m[6], X + w * 0.5, h + 1, w * 0.4, 1); }
    }
    for (x = 0; x < 180;) {
      h = lev(x + p.ex); for (n = 1; x + n < 180 && n < 7 && lev(x + n + p.ex) === h; n++); i = G.h(x + p.cx >> 2, p.v, 71);
      if (lit < 1 && M.abs(x - p.mx) > lit * lit * 240 + 4) { x += n; continue; }
      if (h > 0) { p.K.fill(g, i < 0.3 ? m[2] : INK, x, fy - h, n, h); if (h > 4 && i > 0.3) p.K.fill(g, m[i > 0.7 ? 4 : 5], x, fy - h * (0.3 + 0.4 * i), n, 1); p.K.fill(g, INK, x, fy + 1, n, M.min(5, h * 0.5)); p.K.fill(g, m[6], x, fy - h, n, h > 4 ? 2 : 1); p.K.fill(g, m[5], x, fy, n, 1); }
      else if (h < 0) { p.K.fill(g, INK, x, fy, n, -h); p.K.fill(g, m[6], x, fy - h, n, 1); }
      else p.K.fill(g, i < 0.1 ? m[3] : m[6], x, fy, n, 1);
      x += n;
    }
    for (i = 0; i < DR.length; i++) { q = DR[i]; X = q.x - p.ex; n = M.min(5, 1 + M.abs(q.vy) * 0.022); p.K.fill(g, m[6], X, fy + q.y - n, q.w, n); p.K.fill(g, INK, X + slip(-q.y, p.t, o.rough), fy - q.y, q.w, n); }
    if (drip) { p.K.fill(g, m[5], drip.x - p.ex, fy + drip.y - 5, 1, 6); p.K.fill(g, INK, drip.x - p.ex, fy - drip.y, 1, 6); }
    for (i = 0; i < bub.length; i++) { q = bub[i]; X = M.round(q.x - p.ex); h = M.round(fy + q.y); n = M.max(1, M.round(q.r)); if (n < 2) p.K.fill(g, INK, X, h, 2, 2); else { p.K.fill(g, INK, X - n, h - n + 1, n * 2 + 1, n * 2 - 1); p.K.fill(g, INK, X - n + 1, h - n, n * 2 - 1, n * 2 + 1); p.K.fill(g, m[6], X - n + 1, h - n + 1, n * 2 - 1, n * 2 - 1); p.K.fill(g, m[3], X, h + n - 1, n, 1); } }
  }
  function lev(x) { x = x | 0; return x < 0 || x > N - 1 ? 0 : M.round(hh[x]); }
  function trench(p, o) {                                               // cut open: a black gap, and a wall of water on either side that leans away and breaks at the top. The same hangs below
    var g = p.g, m = p.m, K = p.K, k = M.min(1, o.cutK), x0 = o.cutX - p.ex, w = 3 + 19 * k, h = M.round(64 * k * k + 5 * k), T = 9 + 17 * k, D = 5 + 34 * k, y, d, u, X, t, r, s, e, n, q;
    for (y = 0; y < D; y++) { t = w * M.sqrt(1 - y * y / D / D) * (0.94 + 0.12 * G.h(y, p.v, 81)); K.fill(g, INK, x0 - t, p.fy + y, t * 2, 1); }
    for (d = -1; d < 2; d += 2) for (y = 0; y < h; y++) {
      u = y / h; e = G.h(y >> 1, p.v, d + 82); X = w + 15 * u * u * k + (e - 0.5) * (1 + 3 * u); t = T * M.pow(1 - u, 0.62) + 3 * e; s = K.st(y * 1.7 + p.v * 40, d * 23 + 50);
      r = function (c, a, n, up) { if (n < 1) return; n = M.round(n); K.fill(g, c, d > 0 ? x0 + a : x0 - a - n, up ? p.fy - y : p.fy + y, n, 1); };
      r(INK, X, t, true); r(m[6], X, u > 0.86 ? t : 1.4 + 2 * e, true); for (n = 0; n < 6; n++) { q = 3.5 + n * T * 0.17 + 2.4 * M.sin(y * 0.09 + n * 1.9 + p.t * 5 * (n & 1 ? 1 : -1)); if (q < t && G.h((y + p.t * 90 >> 3) + n * 7, n, d + 87) > 0.22 + n * 0.07) r(m[n < 1 ? 5 : n < 3 ? 4 : n < 5 ? 3 : 2], X + q, n % 3 === 0 ? 2 : 1, true); } if (e > 0.8) r(m[5], X + t, 1 + 2 * e, true);
      if (y > 0 && y < h * 0.8) { r(INK, X, 1.6 + 2 * e, false); if (s > 0.5) r(m[2], X + 4, t * 0.6 * s, false); }
    }
    for (d = 0; d < 14 * k; d++) { e = G.h(d, p.v, 85); s = d & 1 ? 1 : -1; K.fill(g, m[6], x0 + s * (w + 15 * k - 8 + e * 30), p.fy - h - 3 + G.h(d, p.v, 86) * 14, 1 + (d % 3 === 0 ? 1 : 0), 1 + e * 2); }
  }
  // The brush strokes of the blows are laid on the finished picture; they get their other half there, black on the white
  var PACK = null;
  function doubled(fy, o) {
    var q = R.Lens7.over, f = q.paint; if (!f || f.leak || o.dry > 0.5 || M.abs(cosO(o)) < 0.995) return; if (!PACK) PACK = (function (c) { var r = R.Pal.rgb[c]; return (255 << 24 | r[2] << 16 | r[1] << 8 | r[0]) >>> 0; })(INK);
    q.paint = function (V, z) {
      f(V, z); if (z.cover) return; var X = z.px, wy = M.round((fy - V.sy) * V.h / V.sh), y, x, s, d, c, sh; for (y = 1; wy + y < z.h && wy - y >= 0; y++) { s = (wy - y) * 180; d = (wy + y) * 180; sh = slip(y, R.Engine.real, 0.5); if (wy + y < 0) continue; for (x = 0; x < 180; x++) { c = X[s + x]; if (!c || x + sh < 0 || x + sh > 179) continue; if ((c & 255) > 150 && (c >> 8 & 255) > 130) c = PACK; X[d + x + sh] = c; } }
    }; q.paint.leak = true;
  }

  // stone breaks and dust flies in every other room; here the same blow throws water
  function wet() { var l = R.Art.hit7 && R.Art.hit7._ev, i, e, n; if (l) for (i = 0; i < l.length; i++) { e = l[i]; if (!e.on || e.k !== 'wall' && e.k !== 'slab' && e.k !== 'gash') continue; e.on = false; n = num(e.pw, 1); splash(e.x, 6 + n * 7 | 0, 0.7 + n * 0.3, e.d || 0); ring(e.x, -0.9 * n); } }
  function arena(o) {
    var A = place(o), back = A.back, front = A.front; A.style = 1; A.mirror = false; A.glow = 0;
    A.back = function (g, t, cam, op) {
      var r = R.Engine.real, dt = M.min(0.05, M.max(0, r - (o.rt || r))), ex = cam && num(cam.x, 0) || 0, fy = M.round(op.floorY - (cam && num(cam.y, 0) || 0)), p, k, a, w, q; o.rt = r; now = r; eased(o, t);
      if (!S || S.o !== o) { back(g, t, cam, op); return; }
      swim(M.max(M.min(0.05, M.max(0, t - (o.wt || t))), dt * (R.Engine.timeScale < 0.3 ? 0.45 : 0)), o); o.wt = t;
      back(g, t, cam, op); if (G.rush.k > 0) { g.fillStyle = hex[P7.bone[5]]; g.fillRect(0, fy, 180, 1); }
      HERE = true; ON = { o: o, fy: fy }; side.p.got = side.r.got = false;
      p = { t: t, ex: ex, fy: fy, o: o };
      if (o.wrong && !S.P.glass) { q = LEAK.own(S, 'p'); q.auto = true; S.kit.play(q, 'lk_fold'); }
      for (k = 0; k < 2; k++) { a = k ? S.V : S.P; w = k ? 'r' : 'p'; q = a.glass; if (q && !q.hidden) { side[w].got = true; shot(side[w], q, q.x, q.y + (q.auto ? 3 : q.climb > 0 ? 0 : deep(o, { y: q.y, eyeY: q.eyeY }, w)), t, 0, 0); } else if (q) { side[w].got = true; shot(side[w], null, 0, 0, 0, 3); } }
      if (!LA || num(o.lit, 1) < 0.02 && !S.P.glass && !S.V.glass) return;
      w = cosO(o); if (o.dry < 1) { if (o.dry < 0.5) props(p, o, S.fx && S.fx.back, w); mirror(LA, p, o, S.st.top === 'r' ? 'p' : 'r', w); mirror(LA, p, o, S.st.top === 'r' ? 'r' : 'p', w); if (o.dry < 0.5) props(p, o, S.fx && S.fx.front, w); } if (o.dry > 0) shades(LA, p, o);
    };
    A.front = function (g, t, cam, op) { EX = num(cam && cam.x, 0); front(g, t, cam, op); if (ON) { doubled(ON.fy, o); wet(); } ON = null; };
    return A;
  }
  function props(p, o, l, s) {                                          // what a move draws above the water, once more, upside down
    var i, g, any = false; if (!l || !l.length) return; g = TG(); for (i = 0; i < l.length; i++) if (!l[i].dry) { g.save(); l[i](g, p.ex, 200, S.st.clock); g.restore(); any = true; } if (!any) return;
    LA.save(); LA.translate(0, p.fy); LA.scale(1, -s); for (i = 1; i < 150; i++) LA.drawImage(tcv, 0, (200 - i) * 2, 360, 2, slip(i, p.t, o.rough), -i, 180, 1); LA.restore();
  }

  // ================================================================ a reflection with a will of its own
  LEAK.own = function (Z, w) { var a = w === 'p' ? Z.P : Z.V, g = {}, k; if (a.glass && !a.glass.auto) return a.glass; for (k in a) if (k !== 'rig7' && k !== 'glass' && k !== 'eyeX' && k !== 'eyeY') g[k] = a[k]; g.opt = {}; g.hidden = false; g.climb = 0; g.under = false; g.free = true; a.glass = g; return g; };
  LEAK.back = function (Z, w) { (w === 'p' ? Z.P : Z.V).glass = null; };

  function sync(o, F0) { o.sinkPT = F0.sink ? F0.sink.p : 0; o.sinkRT = F0.sink ? F0.sink.r : 0; }
  F.room('leak', { phrases: false, name: 'THE LEAK', arena: arena, who: 'leak', ink: 'wet', walk: 'walk', walkSpeed: 24, options: function () { return { sinkP: 0, sinkR: 0, sinkPT: 0, sinkRT: 0, right: false, wrong: false, lagP: 0, lagR: 0, over: 0, lit: 1, wade: 1, late: 0, noP: 0, noR: 0, thinP: 0, thinR: 0, cutX: 180, cutK: 0, bubX: 180, bubK: 0, dry: 0, rough: 0, dripX: 0 }; }, music: 'room_leak', text: {
    look: 'HE KNEELS IN THE WATER. HE LOOKS PAST YOU, AT YOUR REFLECTION.', says: 'HE SAYS NOTHING.',
    break: { act: 'YOU WAIT, AND DO NOT LIFT HIM.', after: ['THE BUBBLES STOP.', 'HIS REFLECTION STAYS WHERE IT IS.'] },
    letup: { act: 'YOU REACH DOWN AND PULL HIM OUT.', after: ['THE WATER DRAINS AWAY.', 'FOR THE FIRST TIME THERE IS ONE OF HIM.'] },
    betray: { act: 'YOU GIVE HIM YOUR HAND. THEN YOU OPEN IT.', after: ['HE GOES DOWN LOOKING AT YOUR FINGERS.', 'YOUR REFLECTION STILL HOLDS HIS.'] } } });
  F.on('leak', {
    floors: function (L, h) { return [L.y - 44, M.min(h - 96, M.round(h * 0.58))]; },
    start: function (Z, F0) {
      var ar = Z.set.arena(), q = {}, k; S = Z; hh.fill(0); hv.fill(0); DR.length = bub.length = 0; drip = null; dripT = 2; side.p = mem(); side.r = mem(); Z.P.glass = Z.V.glass = null; Z.P.under = Z.V.under = false;
      for (k in ar) q[k] = ar[k]; q.opts = { who: Z.set.who, pwho: Z.set.pwho, souls: 0, k: 0, quiet: true }; q.bold = function (y) { return (Z.floor - 30) / (74 - y); }; q.ghost = Z.set.ghost; Z.st.setArena(q);      // quiet: no dust and no scars, the floor is water
      sync(Z.o, F0); Z.o.sinkP = Z.o.sinkPT; Z.o.sinkR = Z.o.sinkRT;
    },
    before: function (Z, F0, r) { Z.o.right = r.ev.indexOf('right') >= 0; Z.o.wrong = r.ev.indexOf('wrong') >= 0; },
    hit: function (Z, F0, r) { sync(Z.o, F0); },
    turn: function (Z, F0, r) { sync(Z.o, F0); Z.o.right = Z.o.wrong = false; Z.P.glass = Z.V.glass = null; Z.P.under = Z.V.under = false; }
  });
  if (!R.Art.arena7ripple) R.Art.arena7ripple = function (x, y, v) { if (S) ring(x, 0.35 * v); };      // the stage's word for a puff of dust, on still water
})(globalThis.RIVAL = globalThis.RIVAL || {});
