// SHOW ME MY RIVAL - your last blow, and what you make of it (scene7_duel.js). The far pictures are painted with R.Duel7Land (scene7_duel_open.js).
//   stop   it stands still a finger from his throat, and everything with it, and the mask comes off      alone   for somebody who cut him while he was down
//   S      you let it land. One after another his lights go out                  G       your hand opens. A seventh time you let him up, and the sun rises whole
//   F      it goes past him, and turns in your hand. Each goes on with the other's sword, and you with his mask
(function (R) {
  'use strict';
  var M = Math, Q = R.Pal.R7, C = R.Pal.C, N = Q.night, T = Q.teal, G = Q.gold, W = Q.wood, B = Q.bone, S = Q.steel, K = Q.cloth;
  R.Duel7End = function (d) {
    var k = d.k, P = d.P, V = d.V, st = d.st, cam = d.cam, L = R.Duel7Land(d), sfx = d.sfx, mix = L.mix, near = null, HR = L.HOUR.late;

    function place(px, vx) { k.reset(); k.halt(P); k.halt(V); P.x = P.px = px; V.x = V.px = vx; P.y = V.y = 0; P.hidden = V.hidden = false; k.face(P); k.face(V); k.pose(P, 'stand', 0); k.pose(V, 'stand', 0); st.aux = null; k.dark(0); k.black(0); }
    // a sword, l long, from its knob at x, y in the direction a
    function sword(g, x, y, a, l) {
      var c = M.cos(a), s = M.sin(a), flat = M.abs(c) >= M.abs(s), n = M.round(l * M.max(M.abs(c), M.abs(s))), h = n * 0.2, i, u, px, py;
      function dot(col, o, w) { g.fillStyle = R.Pal.hex[col]; if (flat) g.fillRect(px, py + o, 1, w); else g.fillRect(px + o, py, w, 1); }
      for (i = 0; i <= n; i++) { u = i / n * l; px = M.round(x + c * u); py = M.round(y + s * u); if (i === n) dot(N[0], -1, 2); else if (i < h) { dot(N[0], -2, 5); dot(W[2], -1, 3); if (i & 1) dot(W[4], -1, 3); } else { dot(N[0], -2, 5); if (i === n - 1) dot(S[5], -1, 2); else { dot(S[5], -1, 2); dot(S[3], 1, 1); } } }
      for (i = 0; i < 2; i++) { px = M.round(x + c * (l * 0.2 + i)); py = M.round(y + s * (l * 0.2 + i)); dot(N[0], -5, 11); dot(G[3], -4, 9); }
    }

    // ---------------------------------------------------------------- close: his throat, and the steel
    // Everything in it is drawn on one coarse grid: Z screen units to a pixel, 180 / Z wide.
    // near: { x, y: where the point is (y up from his feet), a: the angle, still: the wind has stopped, leaf: a blade of grass that has not }
    function coarse(Z, fn) { L.paint(function (g, h) { g.scale(Z, Z); fn(g, M.ceil(h / Z), M.ceil(180 / Z)); }); }
    function tone() { return d.karma.trust > 0.62 ? L.HOUR.late : L.HOUR.dusk; }      // the hour it was when you swung
    function ground(g, h, w, hz, sx, sr) { var H = HR, i, y; for (i = 0; i < H.sky.length; i++) { y = i ? hz - M.round(H.sky[i][1] * w / 130) : 0; L.box(g, H.sky[i][0], 0, y, w, hz - y); if (i) L.box(g, H.sky[i][0], (i * 17) % 23, y - 1, w >> 1, 1); } L.disc(g, H.sun, sx, hz + 1, sr, hz); L.box(g, H.edge, 0, hz - 1, w, 1); L.box(g, H.field, 0, hz, w, h); for (i = 0; i < 7; i++) L.box(g, H.lit, sx - 5 - i - (i & 1), hz + i, 11 + i * 2, 1); }
    function blades(g, h, w, t, n) { var i, l, y, H = HR; L.box(g, H.near, 0, h - 3, w, 4); for (i = 0; i < w; i += 2) { l = n * (0.3 + L.noise(i) * 0.7); for (y = 0; y < l; y++) L.box(g, H.near, i + (2 + M.sin(t * 1.4 + i * 0.3) * 1.4) * (y / l) * (y / l), h - 3 - y, 1, 1); } }
    function close() {
      near = { x: 0, y: 60, a: 0, t: 0, still: false, leaf: -1 };
      coarse(4, function (g, h, w) {
        var hz = M.round(h * 0.74), q = near, i, x, y, f = M.round(h * 0.86); if (!q.still) q.t = L.t;
        ground(g, h, w, hz, 12, 13);
        if (!q.still) for (i = 0; i < 5; i++) { x = (L.noise(i) * 60 + q.t * 34) % 60 - 9; L.box(g, HR.edge, x, L.noise(i + 20) * hz, 4, 1); }
        if (!q.past) L.fig(g, V, 32, f, 1, null, true); sword(g, q.x - M.cos(q.a) * 46, f - q.y - M.sin(q.a) * 46, q.a, 46); if (q.past) L.fig(g, V, 32, f, 1, null, true);
        if (q.leaf >= 0) { x = 14 + M.sin(q.leaf * 9) * 3; y = mix(-2, h - 8, q.leaf); L.box(g, HR.near, x, y, 3, 1); L.box(g, HR.near, x + (M.sin(q.leaf * 14) > 0 ? 2 : -1), y - 1, 2, 1); }
        blades(g, h, w, q.t, 9);
      });
    }
    var TX = 23, TY = 42;      // one finger from his throat
    function* stop() {
      var w; HR = tone(); place(P.x < 20 || P.x > 90 ? 54 : P.x, 126); d.wide(true); k.play(V, 'stand'); k.play(P, 'stand'); cam.fast = 3; cam.hold = 90; cam.zf = 1.2; yield 0.5;
      w = k.walk(P, V.x - 40); while (w > 0.35) { sfx('step', { pitch: 0.8, vol: 0.6 }); yield 0.35; w -= 0.35; } yield w; k.play(P, 'tell_S', 0.4, 0, 3); sfx('draw', { pitch: 0.7 }); yield 0.7;
      close(); k.play(V, 'stand'); sfx('whoosh_s', { pitch: 0.6 });
      yield* L.run(0.14, function (u) { u *= u; near.a = mix(1.1, 0.1, u); near.x = mix(-6, TX, u); near.y = mix(66, TY, u); });
      near.still = true; k.pose(V, 'stand', 0); sfx('silence'); d.buzz(30);
      yield 0.9; sfx('hunt_heart', { vol: 0.7 }); yield* L.run(1.5, function (u) { near.leaf = u; }); near.leaf = -1; yield* unmask();
    }
    // ---------------------------------------------------------------- the mask comes off
    // f: { u: how far the crack has run, s: how far the halves have fallen, steel: your sword is there, smoke: they are out }. The lights are V.lit7
    var f = null;
    function light(g, x, y, i, on) {
      var q = M.floor(st.clock * 6 + i * 2.7), n = L.noise(q); L.box(g, B[1], x, y + 1, 1, 2); L.box(g, Q.stone[2], x - 1, y + 3, 3, 1);
      if (on) { L.box(g, G[3], x - 1, y - 2, 3, 4); L.box(g, G[4], x - 1, y - 3, 3, 3); L.box(g, G[4], x + (n > 0.7 ? 1 : n > 0.4 ? -1 : 0), y - 5, 1, 2); L.box(g, G[5], x, y - 2, 1, 3); }
      else if (f.smoke && i < 6) for (n = 0; n < 6; n++) L.box(g, B[n > 3 ? 1 : 2], x + ((q >> 1) + n >> 1 & 1), y - 1 - n, 1, 1);
    }
    function bare(smoke) {
      f = { u: 0, s: 0, steel: !smoke, smoke: smoke, dx: 0 }; if (V.lit7 >= 0) f.s = 1;
      coarse(3, function (g, h, w) {
        var x = 30, y = M.round(h * 0.36), hz = y + 16, i, n = V.lit7, a; ground(g, h, w, hz, 8, 0);
        for (i = 0; i < 6; i++) { a = [2, 57, 9, 50, 5, 54][i]; L.box(g, W[0], a, hz - 10 + i * 3, 1, 14); L.lamp(g, a, hz - 11 + i * 3, 1, !smoke && (f.steel || i < n)); }
        L.head(g, h, x, y, n > 0);
        if (n >= 0) { for (i = 0; i < 6; i++) light(g, x + M.round(M.sin(i * M.PI / 3) * 8), y - 5 - M.round(M.cos(i * M.PI / 3) * 9), i, i < n); light(g, x, y + 13, 6, n > 6); }
        if (f.s < 1) L.mask(g, x, y, f.u, f.s);
        if (f.steel) sword(g, -26 - f.dx, y + 30, -0.06, 46); blades(g, h, w, st.clock, 8);
      });
    }
    function* unmask(smoke) {
      var i; V.lit7 = -1; bare(smoke); yield smoke ? 0.4 : 0.6;
      for (i = 1; i < 5; i++) { f.u = i / 4; sfx('tick', { pitch: 1.5 - i * 0.2, vol: 0.4 + i * 0.1 }); yield i === 3 ? 0.4 : 0.13; } yield 0.35;
      sfx('clank', { pitch: 1.6, vol: 0.5 }); V.lit7 = 0; yield* L.run(0.6, function (u) { f.s = u; }); sfx('hunt_silence', { vol: 0.6 }); if (smoke) { yield 1.6; return; } yield 0.35;
      for (i = 1; i < 7; i++) { V.lit7 = i; sfx('lamp_on', { pitch: 0.7 + i * 0.08, vol: 0.35 }); yield 0.12; } yield 0.5;
    }
    function hold() { if (!f || !st.wild) { HR = tone(); V.lit7 = 6; bare(); } }      // each end can be asked for by itself

    function at(x) { d.karma.trust = x; d.karma.snap = true; st.opts.karma = d.karma; }      // the day is there at once
    // ---------------------------------------------------------------- S: it lands
    function* land() {
      var i; hold(); yield 0.35; sfx('final_blow', { pitch: 0.7 }); L.paint(function (g, h) { L.box(g, B[5], 0, 0, 180, h); }); d.buzz([60]); yield 0.1;
      // the lights in the hood and those in the field: the same six
      bare(); f.steel = false; yield 0.6; for (i = 5; i >= 0; i--) { V.lit7 = i; sfx('candle_out', { pitch: 0.7 + i * 0.06 }); yield 0.5; } yield 0.5;
      st.wild = null; place(70, 104); at(0.2); for (i = 0; i < 6; i++) L.ring[i] = 2; k.pose(P, 'strike', 3); k.play(V, 'kneel', 0.35, 0, 1); cam.hold = 90; cam.zf = 1.4; cam.fast = 2; yield 0.1; d.karma.snap = false; yield 0.35; sfx('step', { pitch: 0.4 }); yield 0.6;
      k.play(V, 'death', 1.2, 3); yield 0.8; sfx('land', { pitch: 0.5, vol: 0.5 }); cam.zf = 1; yield 0.5; k.play(P, 'stand'); yield 0.8;
      lone(0, 26); sfx('gust', { vol: 0.4 }); yield* L.run(2.6);
    }
    // you, and a sword, and a sun that does not go on. n: so many of the lights still burn
    function lone(n, way) {
      var o = { n: n }; L.still(P); V.lit7 = 0;
      L.paint(function (g, h) {
        var hz = M.round(h * 0.6), i, x, y, s; L.land(g, h, { hour: 'stop', hz: hz, sx: 118, sy: 5, sr: 26, way: way });
        for (i = 0; i < 6; i++) { x = [16, 34, 52, 128, 146, 164][i]; s = [30, 22, 15, 15, 22, 30][i]; y = i < o.n; if (y) L.pool(g, T[1], x, hz + s * 2, 12, 2); L.post(g, x, hz + s * 2, s, y, y ? 0 : i % 2 ? 4 : -3); }
        L.fig(g, V, 112, h - 72, 1, null, true);
        L.fig(g, P, 74, h - 62, 1, null, false); L.grass(g, h, N[0], 46, L.t, false);
      });
      return o;
    }

    // ---------------------------------------------------------------- G: the hand opens
    function* open() {
      hold(); yield 0.6; sfx('hunt_breath', { left: 1 });
      yield* L.run(0.9, function (u) { f.dx = u * u * 24; }); yield 0.35;      // it goes back
      st.wild = null; place(50, 112); for (var i = 0; i < 6; i++) L.ring[i] = 1; d.karma.broken = null; d.karma.trust = 0.92; cam.fast = 3; cam.hold = 92; cam.zf = 1.3; k.play(P, 'stand'); k.play(V, 'laydown', 1.5); yield 0.7; sfx('step', { pitch: 0.4 }); yield 1.1; sfx('clash_s', { pitch: 0.5, vol: 0.3 }); 
      yield* R.Meet9(k, st, 'you'); d.karma.trust = 1; yield 0.5;
      // the seventh
      HR = L.HOUR.late; bare(); f.steel = false; yield 1; V.lit7 = 7; sfx('big_bell', { pitch: 0.8 }); d.music('credits', 2); yield 1.5;
      // the whole field
      var sun = 40; L.paint(function (g, h) {
        var hz = M.round(h * 0.68), i; L.land(g, h, { hour: 'day', hz: hz, sx: 90, sy: sun, sr: 66, way: 60, rays: 360 });
        for (i = 0; i < 6; i++) L.post(g, [11, 28, 45, 135, 152, 169][i], hz + [16, 9, 4, 4, 9, 16][i], [44, 36, 28, 28, 36, 44][i], true, M.round(M.sin(L.t * 2 + i)));
        L.fig(g, P, 76, hz + 8, 1, W[0]); L.fig(g, V, 104, hz + 8, 1, W[0]); L.grass(g, h, W[0], 60, L.t, true);
      });
      sfx('gust', { vol: 0.6 }); yield* L.run(3.2, function (u) { u = u * u * (3 - 2 * u); sun = M.round(mix(40, -70, u)); });
      sfx('give_back'); yield* L.run(1.6);
    }

    // an arm and a hand from the left (0, yours) or the right (1, his). grip: the hand is closed round the hilt, or else the steel lies on it
    function arm(g, who, x, y, grip) {
      var s = who ? 1 : -1, i, c = who ? [Q.stone[2], C.bone, C.parchment, B[5]] : [N[0], Q.stone[2], Q.stone[1], W[2]], e; x = M.round(x); y = M.round(y);
      for (i = 3; i < 50; i++) { e = i < 10 ? 2 : M.min(6, 3 + ((i - 10) >> 3)); g.fillStyle = R.Pal.hex[N[0]]; g.fillRect(x + s * i, y - e + 1 + (i >> 3), 1, e * 2 + 2); g.fillStyle = R.Pal.hex[i < 10 ? c[3] : c[1]]; g.fillRect(x + s * i, y - e + 2 + (i >> 3), 1, e * 2); if (i >= 10) { g.fillStyle = R.Pal.hex[c[2]]; g.fillRect(x + s * i, y + e - 1 + (i >> 3), 1, 3); } }
      L.box(g, N[0], x - 3, y - (grip ? 3 : 0), 7, grip ? 7 : 5); e = who ? B[4] : W[5]; L.box(g, e, x - 2, y - (grip ? 2 : -1), 5, grip ? 5 : 3); if (grip) for (i = 0; i < 2; i++) L.box(g, who ? B[3] : W[4], x - 2, y - 1 + i * 2, 5, 1); else L.box(g, e, x + s * 2, y - 2, 2, 3);
    }

    // ---------------------------------------------------------------- F: past him, and round
    function* pass() {
      hold(); yield 0.6; close(); near.x = TX; near.y = TY; near.a = 0.1; yield 0.3; sfx('whoosh_s', { pitch: 0.8 });
      near.past = true; yield* L.run(0.2, function (u) { near.x = mix(TX, 60, u); near.y = mix(TY, 47, u); near.a = mix(0.1, -0.1, u); }); yield 0.3;      // it goes by over his shoulder
      // two hands, two swords. Yours turns, and the hilt is his; then the same from the other side
      var a = 0, mine = 0, his = 0, take = 0, i;
      coarse(3, function (g, h, w) {
        var y = M.round(h * 0.4), z = y + 13, x = 24 + take * 26, v = 36 - take * 26, r; ground(g, h, w, M.round(h * 0.7), 30, 17);
        if (his || take) { sword(g, take ? v - 15 : v - 15 + (1 - his) * 40, z, 0, 34); }
        arm(g, 1, x + (take ? 13 : 13 + (1 - mine) * 40), y, take || mine > 0.9);
        r = a; sword(g, x + M.cos(r) * -15, y - M.sin(r) * 15, r, 34);
        if (!take) arm(g, 0, x - 2, y, false);
        if (his || take) { if (!take) arm(g, 1, v + 5 + (1 - his) * 40, z, false); arm(g, 0, v - 13 - (take ? 0 : (1 - M.max(0, his * 2 - 1)) * 34), z, true); }
        blades(g, h, w, L.t, 13);
      });
      sfx('whoosh_f', { pitch: 1.2 }); yield* L.run(0.5, function (u) { a = -M.PI * u * (2 - u); }); sfx('clash_s', { pitch: 0.6, vol: 0.4 }); yield* L.run(0.5);
      yield* L.run(0.45, function (u) { mine = u * u * (3 - 2 * u); }); sfx('clank', { pitch: 1, vol: 0.4 }); yield* L.run(0.4);
      yield* L.run(0.8, function (u) { his = u * (2 - u); }); sfx('clank', { pitch: 0.8, vol: 0.4 }); yield* L.run(0.6);
      sfx('draw', { pitch: 0.8 }); yield* L.run(0.45, function (u) { take = M.max(0.01, u * u); }); yield* L.run(0.25);
      // and his mask: both halves of it
      var give = 0; coarse(3, function (g, h, w) {
        var y = M.round(h * 0.4), x = 33 + (1 - M.min(1, give)) * 45 - M.max(0, give - 1) * 60; ground(g, h, w, M.round(h * 0.7), 30, 17);
        if (give < 1.1) arm(g, 1, x + 4, y + 13, false); arm(g, 0, x - 3 - (give < 1 ? (1 - give) * 75 : 0), y + 14, false); L.mask(g, x, y, 1, 0); blades(g, h, w, L.t, 13);
      });
      yield* L.run(0.9, function (u) { give = u * (2 - u); }); sfx('clank', { pitch: 1.5, vol: 0.4 }); yield* L.run(1); yield* L.run(0.5, function (u) { give = 1.01 + u * u; });
      st.wild = null; place(56, 124); at(0.55); d.karma.broken = null; cam.hold = cam.foc = 90; cam.zf = cam.zt = 1.3; k.play(P, 'bow', 0.5, 0, 1); k.play(V, 'bow', 0.8, 0, 2); sfx('bow'); yield 0.1; d.karma.snap = false; yield 1.3;
      // the way home. Under one of the two hoods there is light, and the other one carries the mask
      var walk = 0; k.play(P, 'walk'); k.play(V, 'walk'); P.flip = V.flip = false; V.rate = 0.8; HR = L.HOUR.dusk;
      coarse(2, function (g, h, w) {
        var hz = M.round(h * 0.6), i, x; ground(g, h, w, hz, 66, 17 - M.round(walk * 1.5));
        for (i = 0; i < 24; i++) { x = (L.noise(i) * 110 - walk * 22 * (0.5 + i / 30) + 2200) % 110 - 10; L.box(g, W[4], x, hz + 3 + i * i * 0.06, 4 + i / 4, 1); }
        L.fig(g, V, 58 + walk * 2, hz + 14, 1, null, false); x = 27 + walk * 2; i = hz + 18; L.fig(g, P, x, i, 1, null, false);
        L.box(g, N[0], x + 3, i - 18, 9, 10); L.box(g, B[5], x + 4, i - 17, 7, 7); L.box(g, B[4], x + 6, i - 10, 3, 1); L.box(g, N[0], x + 5, i - 14, 2, 1); L.box(g, N[0], x + 8, i - 14, 2, 1); blades(g, h, w, L.t, 14);
      });
      for (i = 0; i < 12; i++) { sfx('step', { pitch: i & 1 ? 0.6 : 0.85, vol: 0.5 }); yield* L.run(0.35, function (u) { walk += 1 / 60; }); }
    }

    // ---------------------------------------------------------------- for somebody who cut him
    function* alone() {
      var o, i; place(60, 108); d.wide(true); for (i = 0; i < 6; i++) L.ring[i] = 0; cam.hold = 86; cam.zf = 1.5; cam.fast = 4; k.play(V, 'takehand', 0.4, 0, 0); k.play(P, 'stand'); yield 0.6;
      k.play(P, 'tell_S', 0.4, 0, 3); sfx('draw', { pitch: 0.6 }); yield 0.35; k.play(V, 'takehand', 0.5, 0, 2); sfx('hunt_breath', { left: 0.2 }); yield 0.55; k.cut(P, 'strike', 0.08); k.go(P, V.x - 38, 0.08); yield 0.08; sfx('final_blow', { pitch: 0.6 }); V.white = 10; k.shake(4); k.hold(0.2); d.buzz(60); yield 0.2; HR = L.HOUR.stop; yield* unmask(true); st.wild = null; k.play(V, 'death', 1, 3); yield 0.6; sfx('land', { pitch: 0.5, vol: 0.6 }); yield 0.9;
      sfx('silence'); o = lone(6, 0); yield* L.run(1); for (i = 5; i >= 0; i--) { o.n = i; sfx('candle_out', { pitch: 0.6 + i * 0.05 }); yield* L.run(0.6); } sfx('gust', { vol: 0.4 }); yield* L.run(1.4);
    }
    return { stop: stop, end: function* (m) { yield* (m === 'S' ? land() : m === 'G' ? open() : pass()); }, alone: alone };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
