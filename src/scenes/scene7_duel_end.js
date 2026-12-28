// SHOW ME MY RIVAL - your last blow, and what you make of it (scene7_duel.js). The far pictures are painted with R.Duel7Land (scene7_duel_open.js).
//   stop   it stands still a finger from his throat, and everything with it      alone   for somebody who cut him while he was down
//   S      you let it land. One after another his lights go out                  G       your hand opens. A seventh time you let him up, and the sun rises whole
//   F      it goes past him, and turns in your hand. Each goes on with the other's sword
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
        if (!q.past) L.fig(g, V, 32, f, 1, null, true); sword(g, q.x - M.cos(q.a) * 46, f - q.y - M.sin(q.a) * 46, q.a, 46, 2); if (q.past) L.fig(g, V, 32, f, 1, null, true);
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
      yield 1.5; sfx('hunt_heart', { vol: 0.7 }); yield* L.run(2.6, function (u) { near.leaf = u; }); near.leaf = -1; sfx('hunt_heart', { vol: 0.5 }); yield 0.7;
    }
    function hold() { if (!near || !st.wild) { HR = tone(); close(); near.still = true; near.a = 0.1; near.x = TX; near.y = TY; } }      // each end can be asked for by itself

    function at(x) { d.karma.trust = x; d.karma.snap = true; st.opts.karma = d.karma; }      // the day is there at once
    // ---------------------------------------------------------------- S: it lands
    function* land() {
      var i, on = 6; hold(); yield 0.35; sfx('final_blow', { pitch: 0.7 }); L.paint(function (g, h) { L.box(g, B[5], 0, 0, 180, h); }); d.buzz([60]); yield 0.1;
      st.wild = null; place(70, 104); at(0.2); for (i = 0; i < 6; i++) L.ring[i] = 1; k.pose(P, 'strike', 3); k.play(V, 'kneel', 0.35, 0, 1); cam.hold = 90; cam.zf = 1.4; cam.fast = 2; yield 0.1; d.karma.snap = false; yield 0.35; sfx('step', { pitch: 0.4 }); yield 0.9;
      k.play(V, 'death', 1.2, 3); yield 0.8; sfx('land', { pitch: 0.5, vol: 0.5 }); cam.zf = 1; yield 0.5; k.play(P, 'stand');
      for (i = 0; i < 6; i++) { L.ring[[0, 5, 1, 4, 2, 3][i]] = 2; sfx('candle_out', { pitch: 1 - i * 0.06 }); if (i === 5) { d.karma.broken = 9; L.away(true); } yield 0.42 - i * 0.02; }
      yield 0.3; lone(false); sfx('gust', { vol: 0.4 }); yield* L.run(2.6, null); 
    }
    // you, and a sword, and a sun that does not go on. gone: how far the six have walked, or false
    function lone(gone) {
      var o = { u: 0 }; L.still(P);
      L.paint(function (g, h) {
        var hz = M.round(h * 0.6), i, u, x, y, s; L.land(g, h, { hour: 'stop', hz: hz, sx: 118, sy: 5, sr: 26, way: gone ? 0 : 26 });
        if (gone) for (i = 0; i < 6; i++) { u = L.cl(o.u * 1.05 - i * 0.03); s = mix(54, 5, M.pow(u, 0.6)); y = hz + s * 0.62; x = 90 + (i - 2.5) * mix(29, 9, u) + (M.floor(L.t * 3 + i) & 1); if (u < 1) L.person(g, N[0], x, y, s, i, 0, 1, true); }
        L.fig(g, V, 112, h - 72, 1, null, true);
        L.fig(g, P, 74, h - 62, 1, null, false); L.grass(g, h, N[0], 46, L.t, false);
      });
      return o;
    }

    // ---------------------------------------------------------------- G: the hand opens
    function* open() {
      hold(); yield 0.8; near.still = false; sfx('hunt_breath', { left: 1 });
      yield* L.run(0.9, function (u) { u = u * u * (3 - 2 * u); near.x = TX - u * 6; near.y = TY - u * 34; near.a = 0.1 + u * 0.75; }); yield 0.35;      // it goes down, and he goes down after it
      st.wild = null; place(50, 112); for (var i = 0; i < 6; i++) L.ring[i] = 1; d.karma.broken = null; L.away(false); d.karma.trust = 0.92; cam.fast = 3; cam.hold = 92; cam.zf = 1.3; k.play(P, 'stand'); k.play(V, 'laydown', 1.5); yield 0.7; sfx('step', { pitch: 0.4 }); yield 1.1; sfx('clash_s', { pitch: 0.5, vol: 0.3 }); 
      yield* R.Meet9(k, st, 'you'); d.karma.trust = 1; sfx('big_bell', { pitch: 0.8 }); d.music('credits', 2); yield 0.7;
      // the whole field
      var sun = 40, up = 0; L.paint(function (g, h) {
        var hz = M.round(h * 0.68), i, q, y; L.land(g, h, { hour: 'day', hz: hz, sx: 90, sy: sun, sr: 66, way: 60, rays: 360 });
        for (i = 0; i < 6; i++) { q = L.cl(up * 1.6 - [0.5, 0.25, 0, 0, 0.25, 0.5][i]); y = hz + [16, 9, 4, 4, 9, 16][i]; L.person(g, W[0], [11, 28, 43, 137, 152, 169][i], y, [44, 36, 30, 30, 36, 44][i], [0, 3, 2, 4, 1, 5][i], q, 1); }
        L.fig(g, P, 76, hz + 8, 1, W[0]); L.fig(g, V, 104, hz + 8, 1, W[0]); L.grass(g, h, W[0], 60, L.t, true);
      });
      sfx('gust', { vol: 0.6 }); yield* L.run(3.2, function (u) { u = u * u * (3 - 2 * u); sun = M.round(mix(40, -70, u)); });
      sfx('hunt_breath', { left: 1 }); sfx('hunt_breath', { left: 1, pitch: 0.8 }); for (var j = 0; j < 6; j++) sfx('lamp_on', { pitch: 0.8 + j * 0.1, vol: 0.4 }); sfx('give_back'); yield* L.run(1, function (u) { up = u; }); sfx('big_bell', { pitch: 1.2 }); yield* L.run(1.6, null);
    }

    // an arm and a hand from the left (0, yours) or the right (1, his). grip: the hand is closed round the hilt, or else the steel lies on it
    function arm(g, who, x, y, grip) {
      var s = who ? 1 : -1, i, c = who ? [Q.stone[2], C.bone, C.parchment, B[5]] : [N[0], Q.stone[2], Q.stone[1], W[2]], e; x = M.round(x); y = M.round(y);
      for (i = 3; i < 50; i++) { e = i < 10 ? 2 : M.min(6, 3 + ((i - 10) >> 3)); g.fillStyle = R.Pal.hex[N[0]]; g.fillRect(x + s * i, y - e + 1 + (i >> 3), 1, e * 2 + 2); g.fillStyle = R.Pal.hex[i < 10 ? c[3] : c[1]]; g.fillRect(x + s * i, y - e + 2 + (i >> 3), 1, e * 2); if (i >= 10) { g.fillStyle = R.Pal.hex[c[2]]; g.fillRect(x + s * i, y + e - 1 + (i >> 3), 1, 3); } }
      L.box(g, N[0], x - 3, y - (grip ? 3 : 0), 7, grip ? 7 : 5); L.box(g, W[5], x - 2, y - (grip ? 2 : -1), 5, grip ? 5 : 3); if (grip) for (i = 0; i < 2; i++) L.box(g, W[4], x - 2, y - 1 + i * 2, 5, 1); else L.box(g, W[5], x + s * 2, y - 2, 2, 3);
    }

    // ---------------------------------------------------------------- F: past him, and round
    function* pass() {
      hold(); yield 0.6; near.still = false; sfx('whoosh_s', { pitch: 0.8 });
      near.past = true; yield* L.run(0.2, function (u) { near.x = mix(TX, 60, u); near.y = mix(TY, 47, u); near.a = mix(0.1, -0.1, u); }); yield 0.3;      // it goes by over his shoulder
      // two hands, two swords. Yours turns, and the hilt is his; then the same from the other side
      var a = 0, mine = 0, his = 0, take = 0, i;
      coarse(3, function (g, h, w) {
        var y = M.round(h * 0.4), z = y + 13, x = 24 + take * 26, v = 36 - take * 26, r; ground(g, h, w, M.round(h * 0.7), 30, 17);
        if (his || take) { sword(g, take ? v - 15 : v - 15 + (1 - his) * 40, z, 0, 34, 2); }
        arm(g, 1, x + (take ? 13 : 13 + (1 - mine) * 40), y, take || mine > 0.9);
        r = a; sword(g, x + M.cos(r) * -15, y - M.sin(r) * 15, r, 34, 2);
        if (!take) arm(g, 0, x - 2, y, false);
        if (his || take) { if (!take) arm(g, 1, v + 5 + (1 - his) * 40, z, false); arm(g, 0, v - 13 - (take ? 0 : (1 - M.max(0, his * 2 - 1)) * 34), z, true); }
        blades(g, h, w, L.t, 13);
      });
      sfx('whoosh_f', { pitch: 1.2 }); yield* L.run(0.5, function (u) { a = -M.PI * u * (2 - u); }); sfx('clash_s', { pitch: 0.6, vol: 0.4 }); yield* L.run(0.5, null);
      yield* L.run(0.45, function (u) { mine = u * u * (3 - 2 * u); }); sfx('clank', { pitch: 1, vol: 0.4 }); yield* L.run(0.4, null);
      yield* L.run(0.8, function (u) { his = u * (2 - u); }); sfx('clank', { pitch: 0.8, vol: 0.4 }); yield* L.run(0.6, null);
      sfx('draw', { pitch: 0.8 }); yield* L.run(0.45, function (u) { take = M.max(0.01, u * u); }); yield* L.run(0.25, null);
      st.wild = null; place(56, 124); at(0.55); d.karma.broken = null; cam.hold = cam.foc = 90; cam.zf = cam.zt = 1.3; k.play(P, 'bow', 0.5, 0, 1); k.play(V, 'bow', 0.8, 0, 2); sfx('bow'); yield 0.1; d.karma.snap = false; yield 1.3;
      // the way home. All of them go the same way, and none before the others
      var walk = 0; k.play(P, 'walk'); k.play(V, 'walk'); P.flip = V.flip = false; V.rate = 0.8;
      L.paint(function (g, h) {
        var hz = M.round(h * 0.6), i, x; L.land(g, h, { hour: 'dusk', hz: hz, sx: 146, sy: M.round(walk * 5) - 4, sr: 34 }); 
        for (i = 0; i < 40; i++) { x = (L.noise(i) * 220 - walk * 45 * (0.5 + i / 50) + 4400) % 220 - 20; L.box(g, W[4], x, hz + 4 + i * i * 0.05, 6 + i / 2, 1); }
        for (i = 0; i < 6; i++) L.person(g, N[0], -14 + i * 16 + walk * 5, hz + 8 + (M.floor(L.t * 2.8 + i * 0.5) & 1), 30, i, 0.45, 1);
        L.fig(g, V, 116 + walk * 5, hz + 22, 1, null, false); L.fig(g, P, 90 + walk * 5, hz + 26, 1, null, false); L.grass(g, h, N[0], 50, L.t, false);
      });
      for (i = 0; i < 12; i++) { sfx('step', { pitch: i & 1 ? 0.6 : 0.85, vol: 0.5 }); yield* L.run(0.35, function (u) { walk += 1 / 60; }); }
    }

    // ---------------------------------------------------------------- for somebody who cut him
    function* alone() {
      var o, i; place(60, 108); d.wide(true); for (i = 0; i < 6; i++) L.ring[i] = 0; L.away(true); cam.hold = 86; cam.zf = 1.5; cam.fast = 4; k.play(V, 'takehand', 0.4, 0, 0); k.play(P, 'stand'); yield 0.6;
      k.play(P, 'tell_S', 0.4, 0, 3); sfx('draw', { pitch: 0.6 }); yield 0.35; k.play(V, 'takehand', 0.5, 0, 2); sfx('hunt_breath', { left: 0.2 }); yield 0.55; k.cut(P, 'strike', 0.08); k.go(P, V.x - 38, 0.08); yield 0.08; sfx('final_blow', { pitch: 0.6 }); V.white = 10; k.shake(4); k.hold(0.2); d.buzz(60); yield 0.2; k.play(V, 'death', 1, 3); yield 0.6; sfx('land', { pitch: 0.5, vol: 0.6 }); yield 0.9;
      sfx('silence'); o = lone(true); for (i = 0; i < 6; i++) { sfx('step', { pitch: 0.6 - i * 0.03, vol: 0.5 - i * 0.07 }); yield* L.run(0.75, function (u) { o.u = (i + u) / 6; }); } sfx('gust', { vol: 0.4 }); yield* L.run(1.2, null);
    }
    return { stop: stop, end: function* (m) { yield* (m === 'S' ? land() : m === 'G' ? open() : pass()); }, alone: alone };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
