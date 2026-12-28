// SHOW ME MY RIVAL 2.0 - the Cruel read from its body: how each of its bodies begins a blow, moved by hand every picture. See v2/CRUEL_WATCH.md.
//   CB.on(S, id)       the body id ('him' 'back' 'shade' 'hang' 'many' 'yours' 'climb') is under our hand from now on      CB.off(S)   it is the stage's again
//   CB.show(b, t)      it stands as it does t seconds after the blow b began      CB.still()   it means nothing      CB.tick(dt)
//   CB.at              what it says just now: { hip: {S,G,F}, sword: {S,G,F}, amp, stir, t }
//   CB.spot()          { x, y, r } on the picture: where the truth can be seen just now (the ring of a second look)
// Where the truth is:   him, climb: his hips   back: its weight, but it stands with its back to you   shade: the shadow of a man on the light behind it   hang: it stands on the ceiling, so low is high up
//                       many: the one arm that is still   yours: your own hips
(function (R) {
  'use strict';
  if (!R.Pale || !R.Rig7) return;
  var W = R.Watch, G = R.Rig7, O = R.Art.pale7, M = Math, CB = R.CruelBody = {}, KEY = ['N', 'S', 'G', 'F'], NC = 37, NONE = { S: 0, G: 0, F: 0 }, INK = R.Pal.R7.night[0], B5 = R.Pal.R7.bone[5], B4 = R.Pal.R7.bone[4], HIS = R.Pal.R7.cloth[4];
  var S = null, k, P, V, id = '', at = CB.at = { hip: NONE, sword: NONE, amp: 1, stir: 0, t: 0 }, man = null;
  // its weight: three outlines, twice a man's size. Its hands hang from its neck as in watch_body.js
  var HIP = {
    N: { h: [-4, 39], n: [2, 66], b: -1, f: [9, 0], g: [-11, 0], r: -4, u: [0, 0, 0, 0] },
    S: { h: [-16, 34], n: [-36, 55], b: 5, f: [15, 0], g: [-19, 0], r: 26, u: [0, 0, 0.5, 0] },
    G: { h: [-3, 17], n: [1, 38], b: -3, f: [25, 0], g: [-25, 0], r: -8, u: [0.8, 0, 0, 0] },
    F: { h: [10, 33], n: [35, 47], b: -5, f: [21, 0], g: [-17, 0], r: -26, u: [0, 0, 0.8, 0] } };
  var ARM = {
    N: { a: [22, -52], s: -60, o: [-2, -48], fg: 0.4, e: 1, oe: -1 },
    S: { a: [-12, 34], s: 140, o: [6, -44], fg: 1, e: 1, oe: -1 },
    G: { a: [30, -8], s: 80, o: [26, -20], fg: 1, e: 1, oe: -1 },
    F: { a: [-32, -40], s: 200, o: [10, -40], fg: 0.3, e: -1, oe: -1 } };
  var LIST = W.poses(HIP, ARM, [{}]);
  O.clip('cw_all', LIST.map(function () { return 100; }), { loop: false, fast: 0.12 }, LIST);
  // hanging, it has more room below it: the same, longer arms; its head looks at you from above
  var HANG = { N: HIP.N, S: { h: [-14, 38], n: [-34, 60], b: 5, f: [9, 0], g: [-11, 0], r: 24, u: [0, 0, 0.3, 0] }, G: { h: [-2, 15], n: [3, 33], b: -3, f: [16, 0], g: [-18, 0], r: 0, u: [0.7, 0, 0, 0] }, F: { h: [10, 38], n: [34, 58], b: -4, f: [9, 0], g: [-11, 0], r: -24, u: [0, 0, 0.5, 0] } };
  var HARM = { N: { a: [10, 58], s: 86, o: [-6, 22], fg: 0.4, e: -1, oe: -1 }, S: { a: [-30, 34], s: 150, o: [8, 26], fg: 1, e: -1, oe: -1 }, G: { a: [26, 10], s: 60, o: [22, 2], fg: 1, e: 1, oe: 1 }, F: { a: [40, 30], s: 30, o: [6, 24], fg: 0.4, e: -1, oe: -1 } };
  var HL = W.poses(HANG, HARM, [{}]); O.clip('cw_hang', HL.map(function () { return 100; }), { loop: false, fast: 0.12 }, HL);
  var ARMS = {}; [11, 12, 13, 14, 15, 16, 17, 18, 19, 25, 26, 27, 28, 29].forEach(function (i) { ARMS[i] = 1; });
  function near(a, b) { b = (b - a) % 360; return b > 180 ? b - 360 : b < -180 ? b + 360 : b; }
  (function () {
    var B = G.BODY.pale, old = B.live, out = new Float32Array(NC), was = new Float32Array(NC);
    B.live = function (Q, s, a) {
      var L, i, j, u, v, base, q = at, e, dx, dy, w; if (old) old.call(this, Q, s, a); if (a.clip !== 'cw_all' && a.clip !== 'cw_hang') return; L = G.posesOf('pale', a.clip); w = id === 'shade' || id === 'many' ? 0 : 1;
      for (i = 0; i < NC; i++) {
        base = L[0][i]; v = base; if (ARMS[i]) for (j = 1; j < 4; j++) { u = q.sword[KEY[j]]; if (u) v += (i === 14 ? near(base, L[4 + j][i]) : L[4 + j][i] - base) * u; }
        else for (j = 1; j < 4; j++) { u = q.hip[KEY[j]] * q.amp * w; if (u) v += (L[j][i] - base) * u; } out[i] = v;
      }
      e = q.t; u = q.stir; if (id === 'hang') { dx = M.sin(e * 1.9) * 7 * u * (1 - M.max(q.hip.S, q.hip.G, q.hip.F)); dy = M.cos(e * 3.8) * 1.2 * u; } else { dx = M.sin(e * 1.1) * 2 * u; dy = M.sin(e * 1.7) * 1.6 * u; }
      out[0] += dx * 0.5; out[2] += dx; out[3] += dy; dx = out[2] - L[0][2]; dy = out[3] - L[0][3]; [11, 16, 25].forEach(function (i) { out[i] += dx; out[i + 1] += dy; }); if (id !== 'hang') { out[12] = M.max(2, out[12]); out[17] = M.max(2, out[17]); }
      if (s.bt < 0.02) q.on = 0; if (!q.on) { q.on = 1; q.c = 0; for (i = 0; i < NC; i++) was[i] = s.Q[i]; }
      if (q.c < 1) { q.c = M.min(1, s.bt / 0.3); u = W.ease(q.c); for (i = 0; i < NC; i++) out[i] = was[i] + (i === 14 || i === 20 ? near(was[i], out[i]) : out[i] - was[i]) * u; }
      for (i = 0; i < NC; i++) Q[i] = out[i];
    };
  })();

  // ---------------------------------------------------------------- the shadow of a man
  function shadow(g, ox, fy) {
    if (!man) return; man.x = man.px = V.x - 44; man.flip = true; var z = 1.75, x = man.x - ox; g.save(); g.imageSmoothingEnabled = false; g.translate(x, fy); g.scale(z, z); R.Art.live7(g, man, 0, 0, S.st.clock, 1, INK); g.restore();
  }
  // ---------------------------------------------------------------- too many arms. o.arms: how many are left. Each has its own slow trembling; one of them has none
  // where the still one is: high and away: STRIKE   low, across: GUARD   stretched out towards you: FEINT.   a: degrees, 0 points at you, 90 up; l how long
  var FAN = [[205, 0.8], [168, 0.86], [136, 0.98], [100, 0.9], [64, 0.84], [30, 0.86], [-4, 0.98], [-34, 0.82], [-62, 0.9]], WHO = { S: 2, G: 8, F: 6 }, U1 = 34, U2 = 38;
  function stroke(g, x0, y0, x1, y1, r0, r1, c) { var n = M.max(1, M.ceil(M.hypot(x1 - x0, y1 - y0) * 1.2)), i, u, r; for (i = 0; i <= n; i++) { u = i / n; r = r0 + (r1 - r0) * u; R.D.rect(g, M.round(x0 + (x1 - x0) * u - r), M.round(y0 + (y1 - y0) * u - r), M.max(1, M.round(r * 2)), M.max(1, M.round(r * 2)), c); } }
  function arms(g, ox, fy) {
    var n = R.Art.paleAt7(V, 'cage'), x = n.x - ox, y = fy + n.y - 16, i, a, u, tr, e, l, ex, ey, hx, hy, j, c, bt = (R.Grit.beat() % 3 + 3) % 3, q = at, t = q.t, on, dead = CB.lost || 0, lit;
    for (i = 0; i < FAN.length; i++) {
      if (i !== 2 && i !== 8 && i !== 6 && dead > [0, 1, 0, 2, 3, 4, 0, 5, 9][i] && [1, 3, 4, 5, 7].indexOf(i) >= 0) continue;
      on = 0; for (j in WHO) if (WHO[j] === i) on = q.hip[j]; lit = 0; for (j in WHO) if (WHO[j] === i) lit = q.sword[j] * (1 - on);
      tr = (1 - on) * q.stir; a = FAN[i][0] + (M.sin(t * (2.1 + i * 0.37) + i * 2.1) * 15 + M.sin(t * (5.3 + i * 0.5) + i) * 6) * tr; e = (i & 1 ? 1 : -1) * (24 + M.sin(t * (2.9 + i * 0.3) + i * 1.3) * 26 * tr) * (1 - on * 0.75); l = FAN[i][1] * (1 + 0.26 * on + 0.1 * lit);
      u = (a + e) * M.PI / 180; ex = x - M.cos(u) * U1 * l; ey = y - M.sin(u) * U1 * l; u = (a - e * 0.8) * M.PI / 180; hx = ex - M.cos(u) * U2 * l; hy = ey - M.sin(u) * U2 * l; if (hy > fy - 2) hy = fy - 2;
      c = INK; stroke(g, x, y, ex, ey, 3.2, 2.2, c); stroke(g, ex, ey, hx, hy, 2.4, 1.4, c); for (j = -1; j < 2; j++) stroke(g, hx, hy, hx - M.cos(u + j * (0.34 + 0.2 * (1 - on))) * 12 * l, hy - M.sin(u + j * (0.34 + 0.2 * (1 - on))) * 12 * l, 1.3, 0.5, on > 0.5 ? B5 : lit > 0.4 ? B4 : c);
      if (on > 0.5) stroke(g, ex, ey, hx, hy, 0.8, 0.5, B5);      // when it is quite still its bone shows
    }
  }
  // ---------------------------------------------------------------- the strings you hang on: from above to your neck, your hands and your hips. CB.cut: how many are gone
  function strings(g, ox, fy) {
    var s = G.stateOf(P).P, z = S.o.you || 1, f = P.flip ? -1 : 1, x = P.x - ox, y = fy + P.y, q = [[s[2], s[3]], [s[11], s[12]], [s[16], s[17]], [s[0], s[1]], [s[5], s[6] + 2]], i, X, Y, j, n = at.hip.S + at.hip.G + at.hip.F, w;
    for (i = CB.cut || 0; i < q.length; i++) { X = x + f * q[i][0] * z; Y = y - q[i][1] * z; w = M.sin(at.t * 3 + i * 2) * (1 - M.min(1, n)) * 3; for (j = 0; j < Y; j += 2) R.D.rect(g, M.round(X + (i - 2) * (Y - j) * 0.13 + M.sin(j / Y * M.PI) * w), M.round(j), 1, 2, (j >> 1) % 7 === (R.Grit.beat() & 3) ? INK : n > 0.3 && i === 3 ? HIS : B4); }
  }

  CB.on = function (stage, what) {
    S = stage; k = S.kit; P = S.P; V = S.V; id = what; at.hip = at.sword = NONE; at.on = 0; at.stir = R.CruelWatch.BODIES.filter(function (b) { return b.id === what; })[0].stir; S.st.anchor = S.mid; P.free = V.free = true; S.busy = true; S.st.breathe(false); S.st.behind = S.st.front = null; man = null; P.watch = null;
    if (what === 'him' || what === 'climb') { V.who = 'cr1'; W.drive('cr1'); V.watch = at; V.slip = true; k.play(V, 'rk_watch'); return; }
    if (V.who !== 'pale') { V.who = 'pale'; V.watch = null; }
    V.slip = false;
    if (what === 'yours') { W.drive(P.who); P.watch = at; P.slip = true; k.play(P, 'rk_watch'); S.st.front = strings; return; }
    k.play(V, what === 'hang' ? 'cw_hang' : 'cw_all', 0.3); if (what === 'back') V.flip = false;
    if (what === 'shade') { man = k.actor('cr1', V.x - 44, true); man.free = true; W.drive('cr1'); man.watch = at; man.slip = true; k.play(man, 'rk_watch'); S.st.behind = shadow; }
    if (what === 'many') S.st.front = arms;
  };
  CB.off = function () { if (!S) return; S.st.behind = S.st.front = null; S.st.anchor = null; man = null; P.free = V.free = false; P.watch = null; P.slip = V.slip = false; if (V.who !== 'pale') return; V.flip = true; };
  CB.show = function (b, t) { var q = W.at(b, t); at.hip = q.hip; at.sword = q.sword; at.amp = b.amp; };
  CB.still = function () { at.hip = NONE; at.sword = NONE; };
  CB.tick = function (dt) { if (!S) return; P.drift = V.drift = 0; at.t += dt; if (man) k.step(man, dt); };
  CB.spot = function () {
    var st = S.st, f = S.floor, x = st.screenX(V), z = 180 / (R.Lens7 ? R.Lens7.state().sw : 180), l = at.hip.S - at.hip.F, a = { S: [130, 74], G: [-55, 58], F: [0, 72] }, j, h; if (id === 'yours') return { x: st.screenX(P) - l * 7 * (S.o.you || 1), y: f - 19 * (S.o.you || 1), r: 16 };
    if (id === 'shade') return { x: x - 44 + l * 14, y: f - 30, r: 24 }; if (id === 'hang') return { x: x + l * 14, y: f - 100 * z - at.hip.G * 16, r: 20 }; if (id === 'back') return { x: x + l * 18, y: f - (36 - at.hip.G * 18) * z, r: 19 };
    if (id === 'many') { for (j in a) if (at.hip[j] > 0.3) { h = R.Art.paleAt7(V, 'cage'); return { x: x - M.cos(a[j][0] * M.PI / 180) * a[j][1], y: f + h.y - 16 - M.sin(a[j][0] * M.PI / 180) * a[j][1], r: 17 }; } } return { x: x + l * 9 * z, y: f - 20 * z, r: 20 };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
