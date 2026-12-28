// SHOW ME MY RIVAL - how the champion comes (scene7_duel.js), and the field as it is painted from far away: R.Duel7Land, for this file and scene7_duel_end.js.
// Six lights come over the field to you, each hand giving to the next all it has. The last hand is his. He sets them round the two of you: that is the ring.
(function (R) {
  'use strict';
  var M = Math, Q = R.Pal.R7, C = R.Pal.C, hex = R.Pal.hex, N = Q.night, T = Q.teal, G = Q.gold, W = Q.wood, B = Q.bone, S = Q.steel, K = Q.cloth;
  function mix(a, b, u) { return a + (b - a) * u; }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function noise(i) { var x = M.sin(i * 127.1 + 11.7) * 43758.5453; return x - M.floor(x); }

  // sky: [colour, how far over the horizon it begins], from the top down. The hours are those of place7_9.js, only fewer
  var HOUR = {
    night: { sky: [[N[0], 999], [N[1], 120], [T[0], 46], [T[1], 14]], edge: T[2], sun: 0, field: T[0], lit: T[1], near: N[0], man: N[0], star: S[3] },
    stop: { sky: [[N[0], 999], [N[1], 210], [N[2], 96], [C.bruiseViolet, 40]], edge: K[4], sun: K[4], field: T[0], lit: C.dustBrown, near: N[0], man: N[0], star: S[3] },
    dusk: { sky: [[N[1], 999], [N[2], 250], [C.bruiseViolet, 150], [B[1], 84], [B[2], 40]], edge: K[5], sun: C.ember, field: T[1], lit: W[4], near: N[0], man: N[0], star: S[4] },
    late: { sky: [[C.bruiseViolet, 999], [B[1], 230], [B[2], 130], [B[3], 80], [C.ember, 44], [C.flameCore, 14]], edge: G[5], sun: G[4], field: Q.patina[1], lit: W[5], near: T[0], man: T[0], star: 0 },
    day: { sky: [[S[3], 999], [B[3], 262], [C.ember, 214], [C.candleAmber, 164], [G[4], 112]], edge: B[5], sun: B[5], field: W[4], lit: G[5], near: W[0], man: W[0], star: 0 }
  };
  // the six, as one knows people: [half the shoulders, half the hem, of the height; the side of the light]
  var SIX = [[0.13, 0.2, 1], [0.15, 0.24, -1], [0.14, 0.13, -1], [0.21, 0.19, 1], [0.13, 0.17, 1], [0.1, 0.12, -1]];
  var RING = [[22, -11], [9, -3], [24, 7], [158, -11], [171, -3], [156, 7]];                                    // where he sets them: x, and up or down from the floor

  R.Duel7Land = function (d) {
    if (d.land7) return d.land7;
    var st = d.st, k = d.k, own = null, L;
    function box(g, c, x, y, w, h) { if (!c) return; g.fillStyle = hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(h))); }
    function disc(g, c, x, y, r, end) { var i, w; g.fillStyle = hex[c]; x = M.round(x); y = M.round(y); for (i = -M.floor(r); i <= r; i++) if (y + i < end) { w = M.round(M.sqrt(M.max(0, r * r - i * i))); g.fillRect(x - w, y + i, w * 2, 1); } }
    function pool(g, c, x, y, w, n) { for (var i = -n; i <= n; i++) { var q = M.round(w * M.sqrt(1 - i * i / ((n + 1) * (n + 1)))) - (i & 1) * 3; box(g, c, x - q, y + i, q * 2, 1); } }      // light on the ground
    function bar(g, c, x0, y0, x1, y1, t) { var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0))), i; g.fillStyle = hex[c]; for (i = 0; i <= n; i++) g.fillRect(M.round(mix(x0, x1, i / (n || 1)) - t / 2), M.round(mix(y0, y1, i / (n || 1)) - t / 2), t, t); }
    // a light: small, it is only a light; larger, it has a roof and a foot
    function lamp(g, x, y, s, on) {
      if (s < 2) { box(g, on ? G[5] : W[1], x - 1, y - 1, 3, 3); return; }
      box(g, W[1], x - 1, y - 6, 3, 2); box(g, W[1], x - 3, y - 4, 7, 1); box(g, on ? G[4] : W[1], x - 2, y - 3, 5, 6); if (on) box(g, G[5], x - 1, y - 2, 3, 4); box(g, W[1], x - 3, y + 3, 7, 1);
    }
    // one of the six. h: height; up 0..1: how high the light is held; n lights, or none; back: he has turned round
    function person(g, c, x, y, h, i, up, n, back) {
      var q = SIX[i % 6], a = h * q[0], b = h * q[1], r, j, s = q[2], hx, hy; x = M.round(x); y = M.round(y);
      for (r = 0; r < h * 0.78; r++) { j = mix(a, b, M.pow(r / (h * 0.78), 1.6)); if (r < 2) j *= 0.7; box(g, c, x - j, y - h * 0.78 + r, j * 2, 1); }
      disc(g, c, x, y - h * 0.87, M.max(1.6, h * 0.1), y); if (back && !n) return;
      hx = x + s * mix(a + h * 0.16, a + h * 0.05, up || 0); hy = y - h * mix(0.42, 1.12, up || 0);
      bar(g, c, x + s * a * 0.8, y - h * 0.7, hx, hy, h > 30 ? 3 : h > 15 ? 2 : 1);
      if (n) for (j = 0; j < n; j++) lamp(g, hx + (j - (n - 1) / 2) * (h > 25 ? 8 : 4), hy + (h > 25 ? 5 : 1), h > 25 ? 2 : 1, true);
    }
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
      for (var i = 0, q, x, y; i < 6; i++) { q = RING[i]; if (!L.ring[i]) continue; x = q[0] - ox; y = fy + q[1]; if (L.ring[i] === 1) pool(g, T[2], x, y + 1, 13, 2); box(g, W[0], x, y - 12, 1, 13); lamp(g, x, y - 13, 2, L.ring[i] === 1); }
    }
    Object.defineProperty(st, 'behind', { configurable: true, get: function () { return own || ring; }, set: function (f) { own = f; } });
    // what the far six do. true: their backs, no lights
    function away(on) { var a = R.Art.kit9 && R.Art.kit9.A(); if (a) a.away = !!on; }
    function still(a) { k.pose(a, 'turnaway', 4); }
    L = { still: still, t: 0, h: 390, ring: [0, 0, 0, 0, 0, 0], RING: RING, HOUR: HOUR, box: box, disc: disc, pool: pool, bar: bar, lamp: lamp, person: person, land: land, grass: grass, fig: fig, paint: paint, run: run, away: away, noise: noise, mix: mix, cl: cl };
    return (d.land7 = L);
  };

  R.Duel7Open = function (d) {
    var k = d.k, P = d.P, V = d.V, st = d.st, cam = d.cam, L = R.Duel7Land(d), sfx = d.sfx;
    function put(x) { k.reset(); k.halt(P); k.halt(V); P.x = P.px = 54; V.x = V.px = x || 126; P.y = V.y = 0; P.hidden = V.hidden = false; k.play(P, 'stand'); k.play(V, 'stand'); k.face(P); k.face(V); cam.hold = null; cam.zf = 0; cam.fast = 6; st.wild = null; st.aux = null; k.dark(0); k.black(0); }
    function lit() { for (var i = 0; i < 6; i++) L.ring[i] = 1; L.away(d.karma.broken); }

    // the six on their way to you: x, below the horizon, height
    var WAY = [[26, 1, 9], [70, 3, 12], [122, 8, 17], [152, 18, 24], [116, 32, 33], [60, 50, 44]], AT = [1.2, 2.4, 3.2, 3.8, 4.3, 4.7, 5.2];
    function* far() {
      var t = 0, n = 0, last = 0, him = 0; L.still(P); k.play(V, 'stand');
      L.paint(function (g, h) {
        var hz = M.round(h * 0.5), i, q, u, x, y, b; L.land(g, h, { hour: 'night', hz: hz });
        for (i = 0; i < 6; i++) {
          q = WAY[i]; if (n < i + 1 || n === 7 && 0) { if (n < i) continue; }
          if (n === i + 1) L.pool(g, T[1], q[0], hz + q[1] + 1, q[2] * 1.4 + i * 3, 1 + (i >> 1));
          if (i < n) L.person(g, N[0], q[0], hz + q[1], q[2], i, n === i + 1 ? 0.35 : 0, n === i + 1 ? i + 1 : 0);
        }
        if (n > 0 && n < 7 && t - last < 0.16 && n > 1) { q = WAY[n - 2]; b = WAY[n - 1]; u = (t - last) / 0.16; x = L.mix(q[0], b[0], u); y = hz + L.mix(q[1] - q[2] * 0.6, b[1] - b[2] * 0.6, u); L.bar(g, G[4], x, y, x - (b[0] - q[0]) * 0.3, y - (b[1] - q[1]) * 0.3, 2); }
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
      st.aux = null; L.away(false);
    }
    return {
      stand: function* () { put(); lit(); yield 0.1; },
      enter: function* () {
        var i; for (i = 0; i < 6; i++) L.ring[i] = 0; put(226); d.wide(true); L.away(true); d.karma.trust = 0; sfx('silence'); cam.hold = cam.foc = 90; cam.zf = cam.zt = 1; cam.fast = 30;
        yield* far();
        k.pose(P, 'stand', 0); k.play(P, 'stand'); k.play(V, 'stand'); k.face(P); cam.hold = cam.foc = 90; cam.zf = cam.zt = 1; cam.fast = 30; L.away(true); V.free = true; for (i = 0; i < 6; i++) { yield 1 / 60; L.away(true); } cam.fast = 6; L.away(true); yield* plant();
        k.play(V, 'stand'); d.line('SIX TIMES YOU LET ME UP.', 2.6, 10); sfx('bell', { pitch: 0.6, vol: 0.5 }); yield 1.9;
        cam.fast = 1.5; cam.zf = 1.35; k.play(V, 'bow', 0.8, 0, 2); sfx('bow', { vol: 0.6 }); yield 0.8; k.play(P, 'bow', 0.5, 0, 1); sfx('bow', { pitch: 1.2, vol: 0.6 }); yield 1.0;
        k.play(V, 'stand'); k.play(P, 'stand'); yield 0.3; k.play(V, 'sheathe7', 0.45, 0, 0); sfx('draw', { pitch: 0.6 }); yield 0.45; k.play(P, 'guard', 0.3, 0, 1); sfx('guard_up', { vol: 0.6 }); yield 1.1;
        lit(); cam.hold = null; cam.zf = 0; cam.fast = 6; k.play(V, 'stand'); k.play(P, 'stand');
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
