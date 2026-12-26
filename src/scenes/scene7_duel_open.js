// SHOW ME MY RIVAL - how the champion comes (scene7_duel.js), and the field as it is painted from far away: R.Duel7Land, for this file and scene7_duel_end.js.
// He comes over the field to you, seen six times, each time nearer and with one light more. He sets them round the two of you: that is the ring.
// There is nobody here but the two of you, and nothing human under his hood. V.lit7: -1 he wears the mask; 0..7 it is off, and so many lights are in the dark (hood).
(function (R) {
  'use strict';
  var M = Math, Q = R.Pal.R7, C = R.Pal.C, hex = R.Pal.hex, N = Q.night, T = Q.teal, G = Q.gold, W = Q.wood, B = Q.bone, S = Q.steel, K = Q.cloth, H = Q.stone;
  function mix(a, b, u) { return a + (b - a) * u; }
  function noise(i) { var x = M.sin(i * 127.1 + 11.7) * 43758.5453; return x - M.floor(x); }

  // sky: [colour, how far over the horizon it begins], from the top down. The hours are those of place7_9.js, only fewer
  var HOUR = {
    night: { sky: [[N[0], 999], [N[1], 120], [T[0], 46], [T[1], 14]], edge: T[2], sun: 0, field: T[0], lit: T[1], near: N[0], man: N[0], star: S[3] },
    stop: { sky: [[N[0], 999], [N[1], 210], [N[2], 96], [C.bruiseViolet, 40]], edge: K[4], sun: K[4], field: T[0], lit: C.dustBrown, near: N[0], man: N[0], star: S[3] },
    dusk: { sky: [[N[1], 999], [N[2], 250], [C.bruiseViolet, 150], [B[1], 84], [B[2], 40]], edge: K[5], sun: C.ember, field: T[1], lit: W[4], near: N[0], man: N[0], star: S[4] },
    late: { sky: [[C.bruiseViolet, 999], [B[1], 230], [B[2], 130], [B[3], 80], [C.ember, 44], [C.flameCore, 14]], edge: G[5], sun: G[4], field: Q.patina[1], lit: W[5], near: T[0], man: T[0], star: 0 },
    day: { sky: [[S[3], 999], [B[3], 262], [C.ember, 214], [C.candleAmber, 164], [G[4], 112]], edge: B[5], sun: B[5], field: W[4], lit: G[5], near: W[0], man: W[0], star: 0 }
  };
  var RING = [[22, -11], [9, -3], [24, 7], [158, -11], [171, -3], [156, 7]];                                    // where he sets them: x, and up or down from the floor

  // his head in this duel, for one who looks to the right: o p the hood, m n the mask, k what is dark, 1 to 7 a place for a light
  var HEAD = '....ooooo...|..oooooooop.|.oooooookkp.|.oookkkkkkpp|oookm1mkmkkp|oook6mmkm2kk|oookmmkmmmmk|oookkkmmkkmk|oookmmmmmmnk|oook5mmmm3nk|.pookmm4nkk.|.ppookm7kk..|..ppokkkkop.|.ppoooooopp.|.ooppppppoo.'.split('|'), MAP = null;
  function hood(V) {
    var Y = R.Rig7 && R.Rig7.BODY.k9, C7, d0, i; if (!Y) return; if (MAP) { V.map7 = MAP; return; } C7 = R.Rig7.C; d0 = Y.draw; MAP = []; for (i = 0; i < 256; i++) MAP[i] = i; MAP[W[4]] = W[2]; MAP[W[5]] = B[4]; V.map7 = MAP;      // no skin: his hands are wrapped
    Y.draw = function (c, K) {
      var stamp = C7.stamp, once = 0; if (R.Duel7Scene.peek()) C7.stamp = function (b, w, h, x, y, r) {
        if (y === -2.4) return; if (once++) return stamp(b, w, h, x, y, r); var V = R.Duel7Scene.peek().st.r, n = V.lit7, o = V.open7 != null, D = C7.D, e = C7.near(0, 34 + K.look), j, i, t; w = M.round(12 * D); h = M.round(15 * D); b = [];
        for (j = 0; j < h; j++) for (i = 0; i < w; i++) { t = HEAD[M.min(14, (j + 0.5) / D | 0)].charAt(M.min(11, (i + 0.5) / D | 0)); if ((e < -40 || e > 199) && t !== '.') t = 'o'; b[j * w + (e > 118 || e < -90 ? w - 1 - i : i)] = t > 0 ? n < 0 ? B[5] : t <= n ? G[5] : N[0] : { o: o ? H[3] : C.bone, p: o ? H[2] : C.parchment, k: N[0], m: n < 0 ? B[5] : N[0], n: n < 0 ? B[3] : N[0] }[t] || 0; }
        stamp(b, w, h, x, y, r);
      };
      d0.call(this, c, K); C7.stamp = stamp;
    };
  }

  R.Duel7Land = function (d) {
    if (d.land7) return d.land7;
    var st = d.st, k = d.k, own = null, L; hood(d.V); d.V.lit7 = -1;
    function box(g, c, x, y, w, h) { if (!c) return; g.fillStyle = hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(h))); }
    function disc(g, c, x, y, r, end) { var i, w; g.fillStyle = hex[c]; x = M.round(x); y = M.round(y); for (i = -M.floor(r); i <= r; i++) if (y + i < end) { w = M.round(M.sqrt(M.max(0, r * r - i * i))); g.fillRect(x - w, y + i, w * 2, 1); } }
    function pool(g, c, x, y, w, n) { for (var i = -n; i <= n; i++) { var q = M.round(w * M.sqrt(1 - i * i / ((n + 1) * (n + 1)))) - (i & 1) * 3; box(g, c, x - q, y + i, q * 2, 1); } }      // light on the ground
    function bar(g, c, x0, y0, x1, y1, t) { var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0))), i; g.fillStyle = hex[c]; for (i = 0; i <= n; i++) g.fillRect(M.round(mix(x0, x1, i / (n || 1)) - t / 2), M.round(mix(y0, y1, i / (n || 1)) - t / 2), t, t); }
    // a light: small, it is only a light; larger, it has a roof and a foot
    // his head and shoulders from the front, near: the middle of the face at x, y. And the mask, 19 wide: u: how far the crack has run, s: how far the halves have fallen
    function oval(g, c, x, y, a, b) { for (var i = -b, w; i <= b; i++) { w = M.round(a * M.sqrt(1 - i * i / (b * b + b))); box(g, c, x - w, y + i, w * 2 + 1, 1); } }
    function head(g, h, x, y, lit) {
      var H = d.V.open7 != null ? [Q.stone[3], Q.stone[2], N[0]] : [C.bone, C.parchment, C.dustBrown], i, w, b;
      for (i = -27; i < h - y; i++) { w = M.round(i < 0 ? 18 * M.pow(1 - M.pow(-i / 27.5, 2.2), 0.7) : i < 19 ? 18 - (i >> 3) : M.min(27, 16 + M.sqrt(i * 12 - 216))); b = i > 18 ? 1 : 0; box(g, N[0], x - w - 1, y + i, w * 2 + 3, 1); box(g, H[b], x - w, y + i, w * 2 + 1, 1); box(g, H[b + 1], x + w * 0.5, y + i, w * 0.5 + 1, 1); }
      box(g, N[0], x - 15, y + 19, 31, 1); oval(g, lit ? W[3] : H[2], x, y - 1, 14, 20); oval(g, N[0], x, y - 1, 13, 19);
    }
    function mask(g, x, y, u, s) {
      var i, w, c, l = y - 14 + s * s * 60, r = y - 14 + s * s * 44, o = s * 5 + (s ? 1 : 0);
      for (i = 0; i < 28; i++) {
        w = M.round(9.4 * M.pow(M.sin(M.PI * (i + 1.4) / 30), 0.46) * (i > 14 ? 1.42 - i * 0.03 : 1)); c = '3223443221012210100122110011'.charAt(i) - 1;
        box(g, B[5], x - w - o, l + i, w + c, 1); box(g, B[4], x + c + o, r + i, w - c + 1, 1); box(g, B[3], x + w - 1 + o, r + i, 2, 1);
        if (i === 11 || i === 12) { box(g, N[0], x - 7 - o, l + i, 5, 1); box(g, N[0], x + 4 + o, r + i, 4, 1); }
        if (i < u * 28 && !s) box(g, N[0], x + c, l + i, 1, 1);
      }
    }
    function lamp(g, x, y, s, on) {
      if (s < 2) { box(g, on ? G[5] : W[1], x - 1, y - 1, 3, 3); return; }
      box(g, W[1], x - 1, y - 6, 3, 2); box(g, W[1], x - 3, y - 4, 7, 1); box(g, on ? G[4] : W[1], x - 2, y - 3, 5, 6); if (on) box(g, G[5], x - 1, y - 2, 3, 4); box(g, W[1], x - 3, y + 3, 7, 1);
    }
    // somebody far away, h high. n: so many lights on the pole over his shoulders
    function person(g, c, x, y, h, i, up, n) {
      var a = h * 0.15, r, j; x = M.round(x); y = M.round(y);
      for (r = 0; r < h * 0.78; r++) { j = mix(a, h * 0.2, M.pow(r / (h * 0.78), 1.6)); if (r < 2) j *= 0.7; box(g, c, x - j, y - h * 0.78 + r, j * 2, 1); }
      disc(g, c, x, y - h * 0.87, M.max(1.6, h * 0.1), y); if (!n) return; r = h > 25 ? 11 : h > 15 ? 6 : 4; j = y - h * 0.68; bar(g, c, x - n * r / 2, j, x + n * r / 2, j, 1);
      for (i = 0; i < n; i++) lamp(g, x + (i - (n - 1) / 2) * r, j + (h > 25 ? 9 : 3), h > 25 ? 2 : 1, true);
    }
    // a light on a pole, its foot at x, y, h high; e: how far it leans
    function post(g, x, y, h, on, e) { bar(g, W[0], x, y, x + e, y - h, 1); lamp(g, x + e, y - h, 2, on); }
    // sky, sun and ground. o: hour, hz (the horizon), sx sy sr (the sun, sy from the horizon), t (the wind: leave it alone and it stops)
    function land(g, h, o) {
      var H = HOUR[o.hour], hz = o.hz, i, y, x; g.save(); box(g, H.sky[0][0], 0, 0, 180, h);
      for (i = 1; i < H.sky.length; i++) { y = hz - H.sky[i][1]; box(g, H.sky[i][0], 0, y, 180, hz - y); x = noise(i * 7) * 90; box(g, H.sky[i][0], x, y - 1, 70, 1); box(g, H.sky[i][0], x + 9, y - 3, 44, 2); }
      if (H.star) for (i = 0; i < 26; i++) { y = noise(i + 40) * (hz - 70); if (y > (o.hush || 0)) box(g, H.star, noise(i) * 178, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2); }
      if (o.rays) for (i = 0; i < 9; i++) { y = -M.PI + 0.12 + i * 0.363; ray(g, G[5], o.sx, hz + o.sy, y, o.rays, hz); }
      if (H.sun && o.sr) disc(g, H.sun, o.sx, hz + o.sy, o.sr, hz);
      box(g, H.edge, 0, hz - 1, 180, 1); box(g, H.field, 0, hz, 180, h - hz);
      if (H.lit && o.way) for (y = 0; y < o.way; y++) { x = 9 + y * 0.32 + noise(y >> 1) * 7; box(g, H.lit, o.sx - x, hz + y, x * 2 - noise(y) * 6, 1); }
      g.restore();
    }
    function ray(g, c, x, y, a, l, hz) { for (var r = 20; r < l; r += 1) { var w = r * 0.07, px = x + M.cos(a) * r, py = y + M.sin(a) * r; if (py < hz) box(g, c, px - w, py, w * 2, 2); } }
    // the grass before your eyes: every blade leans with the wind
    function grass(g, h, c, top, t, z) {
      var i, x, l, lean, y = h - top; c = c || N[0]; box(g, c, 0, h - top * 0.3, 180, top); g.fillStyle = hex[c];
      for (i = 0; i < 74; i++) { x = i * 2.6 - 6; l = top * (0.35 + noise(i + 9) * 0.65) * (z && x > 58 && x < 122 ? 0.55 : 1); lean = 5 + 4 * M.sin(t * 1.3 + i * 0.16) + noise(i) * 5; for (y = 0; y < l; y++) g.fillRect(M.round(x + lean * (y / l) * (y / l)), h - M.round(y), y > l * 0.7 ? 1 : 2, 1); }
    }
    function fig(g, a, x, y, z, col, flip) { var f = a.flip; if (flip !== undefined) a.flip = flip; g.save(); g.imageSmoothingEnabled = false; g.translate(M.round(x), M.round(y)); g.scale(z, z); R.Art.live7(g, a, 0, 0, st.clock, col ? 1 : 0, col); g.restore(); a.flip = f; }
    function paint(fn) { st.wild = function (g, h) { L.h = h; g.save(); g.imageSmoothingEnabled = false; fn(g, h); g.restore(); return true; }; }
    function* run(sec, fn) { var t = 0; while (t < sec) { L.t += 1 / 60; if (fn) fn(t / sec); yield 1 / 60; t += 1 / 60; } if (fn) fn(1); }

    // The ring lives behind everything the others draw: k.reset() empties st.behind, and then his six lights are there again
    function ring(g, ox, fy) {
      for (var i = 0, q, x, y; i < 6; i++) { q = RING[i]; if (!L.ring[i]) continue; x = q[0] - ox; y = fy + q[1]; if (L.ring[i] === 1) pool(g, T[2], x, y + 1, 13, 2); post(g, x, y, 13, L.ring[i] === 1, L.ring[i] > 1 ? i % 2 ? 4 : -4 : M.round(M.sin(st.clock * 1.7 + i))); }
    }
    Object.defineProperty(st, 'behind', { configurable: true, get: function () { return own || ring; }, set: function (f) { own = f; } });
    function still(a) { k.pose(a, 'turnaway', 4); }
    L = { still: still, t: 0, h: 390, ring: [0, 0, 0, 0, 0, 0], RING: RING, HOUR: HOUR, box: box, disc: disc, pool: pool, bar: bar, lamp: lamp, person: person, post: post, head: head, mask: mask, land: land, grass: grass, fig: fig, paint: paint, run: run, noise: noise, mix: mix };
    return (d.land7 = L);
  };

  R.Duel7Open = function (d) {
    var k = d.k, P = d.P, V = d.V, st = d.st, cam = d.cam, L = R.Duel7Land(d), sfx = d.sfx;
    function put(x) { k.reset(); k.halt(P); k.halt(V); P.x = P.px = 54; V.x = V.px = x || 126; P.y = V.y = 0; P.hidden = V.hidden = false; k.play(P, 'stand'); k.play(V, 'stand'); k.face(P); k.face(V); cam.hold = null; cam.zf = 0; cam.fast = 6; st.wild = null; st.aux = null; k.dark(0); k.black(0); }
    function lit() { for (var i = 0; i < 6; i++) L.ring[i] = 1; }

    // where he is seen on his way to you: x, below the horizon, height
    var WAY = [[26, 1, 9], [70, 3, 12], [122, 8, 17], [152, 18, 24], [116, 32, 33], [60, 50, 44]], AT = [1, 2.1, 3, 3.8, 4.6, 5.3, 6];
    function* far() {
      var t = 0, n = 0, last = 0, him = 0; L.still(P); k.play(V, 'stand');
      L.paint(function (g, h) {
        var hz = M.round(h * 0.5), i, q; L.land(g, h, { hour: 'night', hz: hz });
        for (i = 0; i < 6; i++) {
          q = WAY[i]; if (n !== i + 1 || t - last < 0.14 && i) continue;      // for a moment it is dark, and then he is nearer
          L.pool(g, T[1], q[0], hz + q[1] + 1, q[2] * 1.4 + i * 3, 1 + (i >> 1)); L.person(g, N[0], q[0], hz + q[1], q[2], i, 0, n);
        }
        if (n === 7) { L.pool(g, T[1], 132, hz + 89, 50, 6); L.fig(g, V, 132, hz + 88, 1, him ? null : N[0], true); pole(g, 132, hz + 88 - 41, 1); }
        L.fig(g, P, 62, h - 42, 1, null, false); L.grass(g, h, N[0], 40, L.t, false);
      });
      yield* L.run(AT[6] + 1.5, function (u) { t = u * (AT[6] + 1.5); while (n < 7 && t >= AT[n]) { n++; last = t; sfx('lamp_on', { pitch: 0.7 + n * 0.08, vol: 0.4 + n * 0.08 }); if (n > 3) sfx('step', { pitch: 0.7, vol: 0.4 }); if (n === 7) { sfx('bell_far', { pitch: 0.7, vol: 0.7 }); him = 0; } } if (n === 7 && t > AT[6] + 0.35) him = 1; });
      st.wild = null;
    }
    function pole(g, x, y, z, sway) { var i, lx; L.bar(g, W[2], x - 34, y + 2, x + 34, y - 2, 2); for (i = 0; i < 6; i++) { lx = x + [-32, -22, -12, 12, 22, 32][i] + (sway || 0) * (i % 2 ? 1 : -1); L.box(g, W[2], lx, y, 1, 5); L.lamp(g, lx, y + 11, 2, true); } }

    // They go up out of his hand and come down round the two of you
    function* plant() {
      var t = 0, on = [0, 0, 0, 0, 0, 0], held = 1, i;
      st.aux = { step: function () {}, draw: function (g, layer, fy, ox) {
        if (layer !== 2) return; var i, u, q, n, v, x, y; if (held) { pole(g, V.x - ox, fy - 41 + (V.clip === 'walk' ? M.round(M.sin(st.clock * 18)) : 0), 1, M.round(M.sin(st.clock * 9))); return; }
        for (i = 0; i < 6; i++) { q = L.RING[i]; u = (t - i * 0.13) / 0.95; if (u >= 1) continue; u = M.max(0, u); for (n = u > 0 ? 3 : 0; n >= 0; n--) { v = M.max(0, u - n * 0.035); x = L.mix(V.x + [-32, -22, -12, 12, 22, 32][i], q[0], v) - ox; y = fy + L.mix(-30, q[1] - 13, v) - M.sin(v * M.PI) * (110 + (i * 37) % 90); if (n) L.box(g, G[3], x - (n < 2 ? 1 : 0), y, n < 2 ? 3 : 1, n < 2 ? 3 : 2); else L.lamp(g, x, y, 2, true); } }
      } };
      i = k.walk(V, 126); for (var s = 0; s < i - 0.2; s += 0.35) { sfx('step', { pitch: 0.55, vol: 0.7 }); yield 0.35; } yield M.max(0, i - s); k.play(V, 'stand'); V.flip = true; V.free = false; yield 0.45;
      sfx('draw', { pitch: 0.6, vol: 0.6 }); k.cut(V, 'uppercut', 0.4); yield 0.38; held = 0; sfx('whoosh_f', { pitch: 0.6 }); k.kick(0, -4, 0);
      yield* L.run(1.75, function (u) { t = u * 1.75; for (var i = 0; i < 6; i++) if (!on[i] && t > i * 0.13 + 0.95) { on[i] = 1; L.ring[i] = 1; sfx('step', { pitch: 0.6 + i * 0.05, vol: 0.8 }); sfx('lamp_on', { pitch: 0.8 + i * 0.07, vol: 0.5 }); k.puff(L.RING[i][0], 0, false); if (i === 5) k.shake(2); } });
      st.aux = null;
    }
    return {
      stand: function* () { put(); lit(); yield 0.1; },
      enter: function* () {
        var i; for (i = 0; i < 6; i++) L.ring[i] = 0; put(226); d.wide(true); d.karma.trust = 0; sfx('silence'); cam.hold = cam.foc = 90; cam.zf = cam.zt = 1; cam.fast = 30;
        yield* far();
        k.pose(P, 'stand', 0); k.play(P, 'stand'); k.play(V, 'stand'); k.face(P); cam.hold = cam.foc = 90; cam.zf = cam.zt = 1; cam.fast = 30; V.free = true; yield 0.1; cam.fast = 6; yield* plant();
        k.play(V, 'stand'); d.line('SIX TIMES YOU LET ME UP.', 2.6, 10); sfx('bell', { pitch: 0.6, vol: 0.5 }); yield 1.9;
        cam.fast = 1.5; cam.zf = 1.35; k.play(V, 'bow', 0.8, 0, 2); sfx('bow', { vol: 0.6 }); yield 0.8; k.play(P, 'bow', 0.5, 0, 1); sfx('bow', { pitch: 1.2, vol: 0.6 }); yield 1.0;
        k.play(V, 'stand'); k.play(P, 'stand'); yield 0.3; k.play(V, 'sheathe7', 0.45, 0, 0); sfx('draw', { pitch: 0.6 }); yield 0.45; k.play(P, 'guard', 0.3, 0, 1); sfx('guard_up', { vol: 0.6 }); yield 1.1;
        lit(); cam.hold = null; cam.zf = 0; cam.fast = 6; k.play(V, 'stand'); k.play(P, 'stand');
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
