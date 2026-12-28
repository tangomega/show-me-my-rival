// SHOW ME MY RIVAL 2.0 - the Hunt read from his body: THE DARK (stage 4), the sound of his foot in all five stages, and the pressure under the whole fight.
//   THE DARK  From the moment the two take their places until steel meets, the picture is one of its own (st.wild): nothing of the stage is painted, so no dust, no trail and no edge of him can give a blow away.
//     Two things stand still and say where he is, whatever his body does: his eyes, and under them what drips out of his back. Against them the ground breaks where his foot lands (R.HuntFlow.foot):
//     BEHIND him, and the cracks run away from you: strike.   UNDER him, a ring round the red: guard.   IN FRONT, and the cracks run at you: feint.      It stays until steel meets, then it is gone for good
//     Then the place's own light (hunt_places3.js) shows both of them, until his next weight goes. Between two rushes he walks: a black thing before you, a shape behind you, his steps from left to right
//   HIS FOOT  strike: one deep one, right, and stones that roll after it.   guard: two dull ones, dead, in the middle.   feint: one hard slap, high, left.      The same three from the first stage on
//   PRESSURE  R.HuntPress(sc, dt): your heart and your breath as the road runs out, a low chord that climbs with every blow of a rush and is cut off when it breaks. All of it keeps still while his foot lands
(function (R) {
  'use strict';
  var HF = R.HuntFlow, W = R.Watch, sc0 = R.Scenes && R.Scenes.hwatch; if (!HF || !W || !sc0) return;
  var M = Math, PL = R.HuntPlace, U = PL && PL.pen, K = PL && PL.kit, S7 = R.Soot, T = S7.HUES[0], H = S7.HUES[1], INK = T[0], WHITE = T[6], PAPER = T[5], OFF = { S: 24, G: 0, F: -24 }, EYE = -45;
  var bar = K.bar, box = K.box, noise = K.noise, clamp = K.clamp, mix = K.mix, Z = 1.5;
  // gone: he is not to be seen.  at: his eyes and the red under them, in the room.  mark: where his foot has landed { k, t }.  seen: the state of health the last contact left
  var N = { gone: false, at: 0, mark: null, seen: null, b: null, since: 0, shut: -9, ghost: null, v: null, own: null };
  function ease(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  function dark(sc) { return !!(sc.def && sc.def.id === 'dark'); }

  // ------------------------------------------------------------------ when he is gone
  var duel = W.duel; W.duel = function (sc, o) { var D = duel(sc, o), st = D.stand; if (sc === sc0) D.stand = function (t) { if (dark(sc)) vanish(); return st(t); }; return D; };      // they take their places: the light is out
  function vanish() { if (N.gone) return; N.gone = true; N.since = R.Engine.time; N.mark = null; N.b = null; }
  function lit() { N.gone = false; N.mark = null; }
  function watch(sc) {
    if (!dark(sc) || !sc.eyes) { if (N.gone) lit(); N.seen = sc.view; return; }
    if (sc.view !== N.seen) { N.seen = sc.view; lit(); } if (sc.open && sc.b !== N.b) { vanish(); N.b = sc.b; N.mark = null; }      // contact; and the next blow has begun
    if (N.gone && !N.mark) N.at = sc.stage.V.x;                                 // once his foot is down the red stays where he stood, even when he comes at you
  }

  // ------------------------------------------------------------------ the picture
  // the same eye as the stage's, so that light and dark lie on each other: it looks at cam.foc, and the floor keeps its height
  function picture(sc) {
    return function (g) {
      if (!N.gone) return false; var S = sc.stage, st = S.st, E = R.Engine, f = S.floor, c = st.cam, z = clamp(c.zt, 1, 2), ex = c.foc + c.kx, now = E.time, X = function (x) { return 90 + (x - ex) * z; }, x = X(N.at), px = X(S.P.x), b = sc.b, t = N.b === b ? sc.t : -1, u, q = now - N.since;
      box(g, INK, 0, 0, 180, E.H); g.imageSmoothingEnabled = false; soot(g, now, ex, f, px);
      crowd(g, f, q); if (sc.open && b && b.rest && t < 0 && !sc.cardLines) walk(g, sc, 1 + t / b.rest, f, px, x, now, false);
      if (b && N.b === b && t >= 0) { drip(g, x, f, now); eyes(g, x, f + EYE * z, clamp(t / 0.09, 0, 1)); }
      you(g, st, S.P, px, f, z); if (N.mark) land(g, x, f, z, now - N.mark.t, N.mark.k);
      if (sc.open && b && t >= b.swing) { u = (t - b.swing) / (b.hit - b.swing); blade(g, x, f, px, u); }
      if (sc.open && b && b.rest && t < 0 && !sc.cardLines) walk(g, sc, 1 + t / b.rest, f, px, x, now, true); return true;
    };
  }
  function soot(g, now, ex, f, px) {
    var i, x, y; for (i = 0; i < 26; i++) { x = ((noise(i) * 230 - ex * (0.3 + 0.7 * noise(i + 60)) - now * (3 + 5 * noise(i + 9))) % 220 + 220) % 220 - 20; y = noise(i + 31) * (f - 20) + 20 + M.sin(now * 0.7 + i) * 3; box(g, T[1], x, y, 1 + i % 3, 1); }
    for (i = 0; i < 11; i++) box(g, i % 3 ? T[2] : T[3], px - 25 + i * 5 + noise(i) * 4, f + 1 + i % 4, 4 + i % 3 * 2, 1);      // the ground is only there where you stand
  }
  function you(g, st, P, x, f, z) { var i; for (i = 0; i < 5; i++) { g.save(); g.translate(M.round(x * 2) / 2 + [1, -1, 0, 0, 0][i], M.round((f + P.y * z) * 2) / 2 + [0, 0, 1, -1, 0][i]); g.scale(z, z); R.Art.live7(g, P, 0, 0, st.clock, i < 4 ? 1 : 0, i < 4 ? T[2] : undefined); g.restore(); } }
  function eyes(g, x, y, u) { var h = u < 0.5 ? 1 : 4, i, X; x = M.round(x); y = M.round(y); for (i = -1; i < 2; i += 2) { X = x + i * 6 - 2; box(g, H[2], X - 1, y - 3, 7, h + 2); box(g, WHITE, X, y - (h >> 1), 5, h); if (h > 1) { box(g, H[2], i < 0 ? X : X + 3, y - 2, 2, 1); box(g, INK, i < 0 ? X + 3 : X + 1, y - 1, 1, 2); box(g, H[4], X + 2, y + 2, 1, 3); } } }
  // what runs out of his back: it falls straight, and it lies where he stands
  function drip(g, x, f, now) { var u = now * 1.9 % 1, i; x = M.round(x); box(g, H[2], x - 8, f + 3, 17, 3); box(g, H[3], x - 5, f + 2, 11, 5); box(g, H[4], x - 3, f + 3, 7, 2); for (i = 0; i < 4; i++) box(g, H[3], x, f - 52 + i * 13 + (now * 9 | 0) % 4, 1, 3); box(g, H[4], x, f - 58 + 58 * u * u, 1, 4); }
  // ragged light from (x, y), a: which way, l: how far
  function crack(g, c, x, y, a, l, seed, w) { var i, n = 5, X = x, Y = y, r, e; for (i = 1; i <= n; i++) { r = l * i / n; e = a + (noise(seed + i * 3) - 0.5) * 0.8; x = X; y = Y; X = x + M.cos(e) * l / n; Y = y + M.sin(e) * l / n * 0.42; bar(g, c, x, y, X, Y, M.max(1, w * (1 - r / l * 0.7))); if (i === 3) bar(g, c, X, Y, X + M.cos(e + 0.9) * l * 0.2, Y + M.sin(e + 0.9) * l * 0.12, 1); } }
  function land(g, x, f, z, a, k) {
    var d = k === 'S' ? 1 : k === 'F' ? -1 : 0, y = f + 4, s = x + OFF[k] * z, u = ease(a / 0.07), hot = a < 0.1, c = hot ? WHITE : a < 0.7 ? PAPER : T[4], i, r, h, q, X, Y;
    if (d) {
      for (i = 0; i < 7; i++) crack(g, i % 2 ? T[3] : c, s + d * 4, y, (d > 0 ? 0 : M.PI) + (i - 3) * 0.3 * d, (26 + 14 * noise(i + 4)) * u, i * 7 + (d > 0 ? 1 : 40), i % 2 ? 2 : 4);
      box(g, c, s - 9, y - 1, 18, 4); box(g, c, s - 6, y - 2, 12, 6); if (!hot) { box(g, INK, s - 6, y, 4, 2); box(g, INK, s, y, 6, 2); }      // the sole has stood here
      if (a < 0.4) for (i = 0; i < 5; i++) { h = (34 - 5 * M.abs(i - 2)) * (0.6 + 0.6 * noise(i + 11)) * u * (1 - a / 0.4); X = s + (i - 2) * 5; bar(g, i & 1 ? T[4] : c, X, y - 3, X + d * h * 0.35, y - 3 - h, i & 1 ? 1 : 2); }      // light out of the split
    } else {
      r = 22 * u; for (i = 0; i < 46; i++) { q = i / 46 * 6.2832; h = r * (0.94 + 0.16 * noise(i + 5)); box(g, c, x + M.cos(q) * h - 1, y + M.sin(q) * h * 0.36, 3, hot ? 3 : 2); }
      for (i = 0; i < 10; i++) { q = i * 0.628 + 0.3; crack(g, i % 2 ? T[3] : c, x + M.cos(q) * r, y + M.sin(q) * r * 0.36, q, 9 * u, i * 5, 2); }
      if (a < 0.4) for (i = 0; i < 9; i++) { q = M.PI + (i + 0.5) / 9 * M.PI; h = 11 * (0.6 + 0.6 * noise(i + 11)) * u * (1 - a / 0.4); X = x + M.cos(q) * r; Y = y + M.sin(q) * r * 0.36; bar(g, i & 1 ? T[4] : c, X, Y, X + M.cos(q) * h * 0.5, Y - h, i & 1 ? 1 : 2); }
    }
    // the dust it throws up: behind him it leans away, before him at you, under him it stays low on both sides
    if (a > 0.05 && a < 0.85) for (i = 0; i < 20; i++) { q = a / 0.85; h = (d ? 40 : 14) * noise(i + 3) * M.sqrt(q) * (1 - 0.4 * q); X = d ? s + (noise(i + 8) - 0.5) * 20 + d * 30 * q * noise(i + 14) : x + (i & 1 ? 1 : -1) * (18 + 22 * q * noise(i + 8)); r = 4 * (1 - q) * (0.4 + noise(i + 20)); if (r > 0.6) box(g, q < 0.25 ? T[4] : q < 0.6 ? T[3] : T[2], X - r / 2, y - 4 - h, r, r * 0.7); }
  }
  // it falls: one thread of light, from where he stood to you
  function blade(g, x, f, px, u) { var a = clamp(u * 1.15, 0, 1), b = clamp(u * 1.15 - 0.4, 0, 1), y = f - 70, X = px + 8, Y = f - 30; bar(g, H[4], mix(x + 10, X, b), mix(y, Y, b * b) + 1, mix(x + 10, X, a), mix(y, Y, a * a) + 1, 2); bar(g, WHITE, mix(x + 10, X, b), mix(y, Y, b * b), mix(x + 10, X, a), mix(y, Y, a * a), 1); }
  // when the light goes, those who stood in it look at you a moment longer
  function crowd(g, f, q) { var i, x, y; for (i = 0; i < 9; i++) { if (q > 0.06 + 0.03 * i || q < 0) continue; x = 14 + i * 19 + noise(i + 2) * 8; y = f - 96 - noise(i + 7) * 44; box(g, T[4], x, y, 2, 1); box(g, T[4], x + 4, y, 2, 1); } }
  // between two rushes: u 0..1. First he crosses right before you, so near that you lose sight of yourself; then he is far behind you, and only his cloth has a colour
  function figure(g, sc, c, x, y, z, flip) { var k = sc.stage.kit, a = N.ghost; if (!a || N.own !== sc.stage) { N.own = sc.stage; a = N.ghost = k.actor('k8', 0, false); k.play(a, 'stalk'); } a.flip = flip; g.save(); g.translate(M.round(x), M.round(y)); g.scale(z, z); R.Art.live7(g, a, 0, 0, sc.stage.st.clock, 1, c); g.restore(); }
  function rag(g, c, x, y, l, w, now) { var i, X, Y; for (i = 0; i < l; i += 3) { X = x + i; Y = y + M.sin(i * 0.09 - now * 5) * w * 0.7 * i / l; box(g, c, X, Y, 3, w * (1 - 0.6 * i / l) * (0.8 + 0.3 * noise(i + 5))); } }
  function walk(g, sc, u, f, px, x, now, near) {
    var long = sc.b.rest > 1.25, a = long ? clamp(u / 0.42, 0, 1) : sc.b.rest * 97 % 1 < 0.5 ? clamp(u / 0.9, 0, 1) : 1, b = long ? clamp((u - 0.46) / 0.5, 0, 1) : a === 1 ? clamp(u / 0.92, 0, 1) : 0, X;
    if (near && a > 0 && a < 1) { X = mix(250, -110, a); figure(g, sc, H[3], X - 3, f + 60, 3.3, true); figure(g, sc, T[2], X - 1, f + 61, 3.3, true); figure(g, sc, INK, X + 2, f + 64, 3.3, true); rag(g, H[3], X + 12, f - 60, 96, 11, now); rag(g, H[4], X + 14, f - 58, 84, 4, now); }
    if (!near && b > 0 && b < 1) { X = mix(-24, x + 26, b); figure(g, sc, T[2], X, f - 9 - M.abs(M.sin(b * 12)) * 2, 1.05, false); figure(g, sc, T[1], X - 1, f - 8 - M.abs(M.sin(b * 12)) * 2, 1.05, false); g.save(); g.translate(M.round(X), 0); g.scale(-1, 1); rag(g, H[3], 4, f - 44, 34, 4, now); g.restore(); }
  }

  // The stage paints nothing while he is gone; a page that another scene lays over mine and takes away again leaves mine there, and then it paints nothing (false). The place's own light is put out meanwhile, on a sheet nobody sees, so that the next contact tears a new one
  if (PL && PL.show && PL.show.dark) (function (old) { PL.show.dark = function (g, v) { N.v = v; N.old = old; old(g, v); }; })(PL.show.dark);
  var DUMMY = null; function out() { if (!N.v || !PL.state || !PL.state()) return; if (!DUMMY) { DUMMY = document.createElement('canvas'); DUMMY.width = DUMMY.height = 1; } var l = PL.lamp, q = PL.glow; PL.lamp = PL.glow = 0; try { N.old(DUMMY.getContext('2d'), N.v); } finally { PL.lamp = l; PL.glow = q; } }
  var draw = sc0.draw; sc0.draw = function (g) {
    var st = this.stage && this.stage.st, V = this.stage && this.stage.V, h; watch(this); if (!st || !N.gone) { if (st && N.wild && st.wild === N.wild) st.wild = null; draw.call(this, g); return; }
    st.wild = N.wild = N.wild || picture(this); PL.lamp = PL.glow = 0; out(); h = V.hidden; V.hidden = true; try { draw.call(this, g); } finally { V.hidden = h; }
  };
  HF.dark = function () { /* all of it is in picture() */ };

  // ================================================================== SOUND
  var A = R.Audio, KA = A && A._kit, HS = R.HuntSound, SR = 32000, FEET = null, bus = null, layer = null, PR = { heart: 0, breath: 0, walk: null, n: 0, was: null, i: -1, held: 0 };
  function ctx() { var c = KA && KA.ctx && KA.ctx(); return c && !A.muted && KA.graph && KA.graph() && (!c.state || c.state === 'running') ? c : null; }
  function sfx(n, o) { try { A.sfx(n, o); } catch (e) { /* silent */ } }
  function die(seed) { var a = seed >>> 0; return function () { a = (a * 1664525 + 1013904223) >>> 0; return a / 2147483648 - 1; }; }
  function bend(v) { return M.tanh(v); }
  // His weight: a tone that falls, driven hard, because a phone plays only its overtones.  noise through a band.  Both add to x from second t on
  function mass(x, t, dur, amp, f0, f1, gt, dr) { var i, i0 = t * SR | 0, n = M.min(x.length - i0, dur * SR | 0), h = 0, e, u; for (i = 0; i < n; i++) { u = i / SR; h += (f1 + (f0 - f1) * M.exp(-u / gt)) / SR; e = M.exp(-5 * u / dur) * M.min(1, i / 30) * M.min(1, (n - i) / 400); x[i0 + i] += bend(M.sin(h * 6.2832) * dr) * e * amp; } }
  function air(x, r, t, dur, amp, f0, f1, q, up, rough) { var i, i0 = t * SR | 0, n = M.min(x.length - i0, dur * SR | 0), a = 0, b = 0, g, u, v, e, k, gate = 1; for (i = 0; i < n; i++) { u = i / n; if (rough && i % rough === 0) gate = r() > 0.2 ? 1 : 0.12; g = 2 * M.sin(M.PI * M.min(5200, f0 * M.pow(f1 / f0, u)) / SR); v = r(); a += g * b; k = v - a - b / q; b += g * k; e = M.min(1, i / (up * SR + 1)) * M.exp(-4.5 * u) * M.min(1, (n - i) / 300); x[i0 + i] += b * e * amp * gate; } }
  var MAKE = {
    // strike: he falls back on one heel, deep, and stones roll after it
    S: [0.62, function (x, r, p) { mass(x, 0, 0.42, 1, 260 * p, 47 * p, 0.045, 5); mass(x, 0.002, 0.2, 0.55, 420 * p, 150 * p, 0.03, 3); air(x, r, 0, 0.07, 0.8, 700 * p, 330, 1.2, 0); air(x, r, 0.1, 0.52, 2.6, 900 * p, 330, 1.6, 0.05, 420); }],
    // guard: both feet, he sinks. Two, and nothing after them
    G: [0.27, function (x, r, p) { [0, 0.115].forEach(function (t, i) { mass(x, t, 0.12, i ? 1 : 0.85, (i ? 330 : 420) * p, (i ? 92 : 120) * p, 0.018, 4); air(x, r, t, 0.05, 0.9, 1050 * p, 620, 1.4, 0); }); }],
    // feint: the flat of the sole right before you
    F: [0.24, function (x, r, p) { mass(x, 0, 0.16, 1.5, 900 * p, 205 * p, 0.014, 5); mass(x, 0, 0.07, 0.6, 1900 * p, 700 * p, 0.01, 3); air(x, r, 0, 0.03, 1.2, 4300, 2600, 1, 0); air(x, r, 0.004, 0.09, 0.8, 2300 * p, 1500, 2, 0); air(x, r, 0.05, 0.17, 0.5, 4600, 3300, 1.4, 0.02, 170); }]
  }, PAN = { S: 0.75, G: 0, F: -0.75 }, LOUD = { S: 1, G: 1, F: 0.9 };
  function forge(k, i) { var m = MAKE[k], x = new Float32Array(m[0] * SR | 0), p = 1e-9, j, lo = 0, q = 1 - M.exp(-6.2832 * 30 / SR); m[1](x, die(77 + i * 131 + k.charCodeAt(0)), [1, 0.94, 1.05][i]); for (j = 0; j < x.length; j++) { lo += (x[j] - lo) * q; x[j] -= lo; p = M.max(p, M.abs(x[j])); } for (j = 0; j < x.length; j++) x[j] = bend(x[j] / p * 1.9) / bend(1.9) * 0.95 * M.min(1, (x.length - j) / 500); return x; }
  function way(c) { if (bus && bus.context === c) return bus; bus = c.createGain(); bus.gain.value = 0.62; bus.connect(KA.graph().loud); return bus; }
  function buffers(c) { if (FEET && FEET.c === c) return FEET; var l = { c: c, n: 0 }; ['S', 'G', 'F'].forEach(function (k) { l[k] = [0, 1, 2].map(function (i) { var x = forge(k, i), b = c.createBuffer(1, x.length, SR); b.getChannelData(0).set(x); b.__foot = true; return b; }); }); return (FEET = l); }
  function foot(k, v) {
    var c = ctx(), t, s, g, p, h, B; if (!c) return false; B = buffers(c); t = c.currentTime; s = c.createBufferSource(); s.buffer = B[k][B.n++ % 3]; g = c.createGain(); g.gain.value = LOUD[k] * v; s.connect(g); p = g; if (c.createStereoPanner) { p = c.createStereoPanner(); p.pan.value = PAN[k]; g.connect(p); } p.connect(way(c));
    h = c.createGain(); h.gain.value = 0.16 * v; p.connect(h); h.connect(KA.graph().hall); KA.dip(t, 0.2, 0.004, 0.24, 0.2); s.onended = function () { [s, g, p, h].forEach(function (n) { try { n.disconnect(); } catch (e) { /* gone */ } }); }; s.start(t); return true;
  }
  HF.foot = function (sc, k, v) {
    if (dark(sc)) { N.at = sc.stage.V.x; N.mark = { k: k, t: R.Engine.time }; } if (HS) HS.stop('h_breath'); hold(0.03); try { if (!foot(k, dark(sc) ? 1.15 : 1.2)) sfx('step', { pitch: { S: 0.45, G: 0.6, F: 0.8 }[k], vol: v }); } catch (e) { sfx('step', { pitch: 0.6, vol: v }); }
    if (dark(sc)) R.HuntMoves.buzz({ S: [45], G: [16, 60, 16], F: [12] }[k]);      // and the hand that holds the phone feels the same three
  };

  // ------------------------------------------------------------------ the low chord of a rush. It hangs on a gain that falls by itself: whoever leaves the fight in the middle of a rush leaves silence
  var STEP = [0, 1, 3, 6, 7, 8, 10, 12];
  function chord(c) {
    if (layer && layer.c === c) return layer; var g = c.createGain(), f = c.createBiquadFilter(), tr = c.createGain(), lfo = c.createOscillator(), d = c.createGain(), l = []; g.gain.value = 0.0001; f.type = 'lowpass'; f.frequency.value = 300; f.Q.value = 3; tr.gain.value = 0.75; lfo.frequency.value = 5; d.gain.value = 0.25; lfo.connect(d); d.connect(tr.gain); lfo.start();
    [73.416, 73.9, 110.1].forEach(function (h, i) { var o = c.createOscillator(), q = c.createGain(); o.type = 'sawtooth'; o.frequency.value = h; q.gain.value = i > 1 ? 0.22 : 0.4; o.connect(q); q.connect(f); o.start(); l.push([o, h]); }); f.connect(tr); tr.connect(g); g.connect(way(c)); return (layer = { c: c, g: g, f: f, l: l, lfo: lfo, on: false });
  }
  function hold(v) { if (layer && layer.on) { var t = layer.c.currentTime; PR.held = R.Engine.time + 0.3; layer.g.gain.cancelScheduledValues(t); layer.g.gain.setTargetAtTime(v * 0.3, t, 0.01); } }
  function climb(sc, dt) {
    var c = ctx(), b = sc.b, on = c && sc.b && sc.eyes && (sc.open ? sc.t >= 0 : sc.press && !PR.broke), t, a, u, L, turn = sc.def.id === 'turn'; if (!c) return; if (!on) { if (layer && layer.on) cut(c, PR.broke); return; }
    L = chord(c); t = c.currentTime; L.on = true; a = turn ? M.min(7, sc.F.turn * 0.35) : M.min(7, sc.at * M.min(1.4, 5 / M.max(1, sc.n - 1))); u = clamp(sc.t / b.hit, 0, 1); if (R.Engine.time < PR.held) return;
    L.g.gain.cancelScheduledValues(t); L.g.gain.setTargetAtTime(0.07 + 0.045 * a + 0.05 * u, t, 0.07); L.g.gain.setTargetAtTime(0.0001, t + 0.3, 0.06); L.f.frequency.setTargetAtTime(420 + 240 * a + 520 * u, t, 0.08); L.lfo.frequency.setTargetAtTime(4.5 + a * 1.1 + 3 * u, t, 0.1); a = KA.st(STEP[M.floor(a)]); L.l.forEach(function (o) { o[0].frequency.setTargetAtTime(o[1] * a, t, 0.05); });
  }
  // it breaks. won: it is torn off, and there is nothing for a breath. lost: it falls through the floor
  function cut(c, how) { var L = layer, t = c.currentTime; L.on = false; L.g.gain.cancelScheduledValues(t); if (how === 'r') { L.l.forEach(function (o) { o[0].frequency.cancelScheduledValues(t); o[0].frequency.setTargetAtTime(o[1] * 0.4, t, 0.09); }); L.g.gain.setTargetAtTime(0.0001, t + 0.05, 0.13); KA.lpTo(420, t + 0.01, 0.012); KA.lpTo(18000, t + 0.5, 0.3); } else { L.g.gain.setTargetAtTime(0.0001, t, 0.008); KA.dip(t, how === 'p' ? 0.05 : 0.5, 0.01, how === 'p' ? 0.4 : 0.1, 0.35); } }

  // ------------------------------------------------------------------ every picture: what presses on you. Near his landing everything else holds its breath
  R.HuntPress = function (sc, dt) {
    var F = sc.view, b = sc.b, p, near, t = R.Engine.time, u, i, turn, rest; if (!F || !F.watch) return; turn = !!(sc.def && sc.def.id === 'turn');
    if (sc.view !== PR.was) { if (PR.was && sc.eyes) PR.broke = F.hp < PR.was.hp || turn && F.road < PR.was.road ? 'r' : F.swords < PR.was.swords ? 'p' : null; PR.was = F; }
    if (HS) { p = clamp(1 - F.road / F.roadMax, 0, 1); if (turn) p = clamp(1 - 2 * F.road / F.roadMax, 0, 1); HS.state({ stage: sc.o.i + 1, danger: F.over ? 0 : clamp(M.max(p, turn ? 0 : 0.9 * (1 - F.hp / F.max)), 0, 1), held: false, k: F.all ? 1 - F.swords / F.all : 0 }); }
    if (sc.open && b !== PR.b) { PR.b = b; PR.broke = null; PR.n = -1; } climb(sc, dt); if (!sc.eyes || sc.cardLines) return;
    near = sc.open && b && sc.t > b.plant - 0.3 && sc.t < b.plant + 0.42; rest = sc.open && b && b.rest && sc.t < 0;
    if ((PR.heart -= dt) <= 0 && p > 0.25 && !near) { sfx('hunt_heart', { rate: p, vol: 0.3 + 0.75 * p }); PR.heart = 1.15 - 0.72 * p; }
    if ((PR.breath -= dt) <= 0 && p > 0.4 && !near && (rest ? sc.t < -0.5 : sc.open && sc.t < 0.12)) { sfx('h_breath', { left: 1 - p, vol: 0.45 + 0.5 * p, pan: -0.25 }); PR.breath = 2.7 - 1.5 * p; }
    if (!rest || !dark(sc)) return;
    u = M.max(0, 1 + sc.t / b.rest); i = M.floor(u * (b.rest > 1.25 ? 5 : 3)); if (i !== PR.n && u < 0.95) { PR.n = i; i = b.rest > 1.25 ? u < 0.44 ? [1 - u * 4.5, 2.3] : [-1 + (u - 0.46) * 3.6, 0.9] : [1 - 2 * u, 1.5]; sfx('h_step', { near: i[1], pan: clamp(i[0], -1, 1), vol: 0.75, pitch: 0.9 }); if (PR.n === 2) sfx('h_drag', { sec: 0.5, near: i[1] * 0.7, pan: clamp(i[0], -1, 1), to: clamp(i[0] + 0.5, -1, 1), vol: 0.5 }); }      // soft and far: none of them can be taken for the one that counts
  };
  var enter = sc0.enter, update = sc0.update;
  sc0.enter = function (o) { N.gone = false; N.mark = N.b = N.seen = N.wild = N.v = null; PR.was = PR.b = PR.broke = null; PR.heart = 0.6; PR.breath = 1; if (HS) HS.on(); try { var c = ctx(); if (c) buffers(c); } catch (e) { /* later */ } enter.call(this, o); N.seen = this.view; };
  sc0.update = function (dt) { update.call(this, dt); watch(this); try { R.HuntPress(this, dt); } catch (e) { if (!PR.told) { PR.told = true; console.error('the hunt, its sound: ' + (e && e.stack || e)); } } };
  R.HuntDark = { state: N, forge: forge, press: PR, layer: function () { return layer; } };      // for the tools
})(globalThis.RIVAL = globalThis.RIVAL || {});
