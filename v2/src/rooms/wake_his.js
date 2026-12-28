// SHOW ME MY RIVAL 2.0 - the Wake: the blows HE lands on you, the three ties, and how you lose.
// Every blow of his is written twice: for when the box hangs on him (then it is what hits you, and it ends on your strap), and for when it does not (then he has a sleeve, a strap end, his cloth and the earth).
// The sentence above a blow says it. A = him, L = you, d = the way from him to you. The box: header of wake_place.js.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7) return;
  var F = R.Fort, H = F.H, M = Math, PI = M.PI, G = R.Rig7, cl = H.cl, sfx = H.sfx, HUES = R.Grit.stain.HUES, RED = R.Pal.R7.cloth, W, S, k, st, cam, o, E, dr = [], T = 0;

  // ---------------------------------------------------------------- poses of the dress
  function key(q) { var r = { h: [-1, 16], n: [0.6, 27.6], b: -0.4, f: [3, 0], g: [-3, 0], a: [7.4, 14], s: -86, o: [-4, 14], r: -6 }, i; for (i in q) r[i] = q[i]; return r; }
  function clip(n, dur, keys, opt) { G.clip(n, dur, opt || { fast: 0.09, quiet: true }); G.POSE.rival[n] = keys.map(key); G.POSE.player[n] = keys.map(function () { return G.POSE.player.idle[0]; }); }
  clip('wk_reach', [90, 400], [{ n: [2, 27], a: [12, 22] }, { n: [6, 27], a: [27, 27], r: -9 }]);                                  // the long sleeve, straight ahead
  clip('wk_bow', [200, 500], [{ n: [4, 26], a: [12, 18], r: -14 }, { h: [-2, 15], n: [12, 22], a: [24, 18], r: -40 }]);
  clip('wk_low', [90, 400], [{ n: [7, 24], r: -26 }, { h: [-3, 12], n: [17, 14], a: [4, 7], r: -62 }]);                             // head down, a flat back
  clip('wk_up', [60, 300], [{ n: [4, 26], a: [10, 26], r: 6 }, { h: [0, 17], n: [-3, 30], a: [4, 41], r: 28 }]);                    // head and sleeve thrown up
  clip('wk_haul', [90, 400], [{ n: [-3, 26], a: [11, 18], r: 2 }, { h: [-5, 13], n: [-11, 22], a: [7, 16], r: 12 }]);              // leans back into the strap
  clip('wk_push', [90, 400], [{ n: [6, 25], a: [14, 16], r: -10 }, { h: [2, 14], n: [15, 20], a: [22, 11], r: -20 }]);

  // ---------------------------------------------------------------- shared words
  function lend(s) { S = s; k = s.kit; st = s.st; cam = st.cam; o = s.o; E = R.Engine; W = R.WakeBox; dr = []; T = 0; }
  function step(dt) { var i, q, u, a = dr; T += dt; for (i = 0; i < a.length; i++) { q = a[i]; q.t += dt; u = q.sec > 0 ? cl(q.t / q.sec, 0, 1) : 1; q.fn(q.ease ? q.ease(u) : u, dt); if (u >= 1) q.off = true; } dr = dr.filter(function (q) { return !q.off; }); }
  function drive(sec, ease, fn) { var q = { t: 0, sec: sec, ease: ease, fn: fn }; dr.push(q); return q; }                            // fn(u) each picture, for sec
  function glide(a, x, sec, ease) { var x0 = a.x; k.halt(a); drive(sec, ease || k.eIO, function (u) { a.x = x0 + (k.edge(x) - x0) * u; }); }      // as go(), but the place does not turn into strokes
  function box() { return o.coffin; }
  var CO = [[11, 9], [-11, 9], [6.5, 25], [-6.5, 25], [6.5, -25], [-6.5, -25]];
  function put(x, y, a) { var i, m = 0; W.move(x, y, a, 0); for (i = 0; i < 6; i++) m = M.max(m, W.at(CO[i][0], CO[i][1])[1]); if (m > 0) box().y -= m; }      // there, and not through the floor
  function tip(x, s, th) { var a = s * th, u = s * 6.5, v = -25; put(x - (u * M.cos(a) + v * M.sin(a)), -(u * M.sin(a) - v * M.cos(a)), a); }      // it stands on its lower edge at x and leans th to the side s
  function lean(a, v, sec) { E.tween(a, 'lean', v, sec || 0.2, 'out'); }
  function fill(a, v, sec, e) { E.tween(a, 'fill', v, sec || 0.2, e || 'out'); }
  function dest(d, n) { S.go(S.mid + d * n); return cl(S.mid + d * 44, 26, 334); }
  function tap(L, y, d, big) { L.white = 30; L.hurt = 0.1; k.hold(big ? 0.07 : 0.045); k.kick(d * (big ? 5 : 3), big ? 3 : 1); k.shake(big ? 3 : 1.6); k.spark(L.x - d * 5, y, big ? 14 : 8, H.rad(d, -0.4), 1.5, 240, 23, 21); k.blood(L.x, y, big ? 6 : 3, H.rad(d, -0.5)); k.sfx('hit', big ? 0.7 : 1.05, big ? 0.9 : 0.6, undefined, 'p'); }
  function thud(x, v) { k.shake(2 + 4 * v); k.kick(0, 5 * v); k.puff(x - 9, -70 * v, v > 0.5); k.puff(x + 9, 70 * v, v > 0.5); k.hit.dust(x, 0, 0.4 + 0.7 * v); sfx('land', 0.86 - 0.34 * v); if (v > 0.6) { H.stone(S, x, -2, 10 * v | 0, 1); W.clods(x, -96, 5 * v | 0, 80); } }
  function hit(c, d) { H.land(c, S, d); if (c.w >= 4) W.burst(c.L.x, M.min(-12, c.L.y - 14), 0.1); W.bite(1.6, 0.22); H.ground(c.L, k); c.L.flip = d > 0; }
  function fly(L, d, x, h, sec, clip) { L.flip = d > 0; if (clip === 'flung') k.play(L, clip); else k.play(L, clip || 'launch', sec * 0.8); k.hop(L, x, h, sec); L.trail = sec * 0.5; }
  function* down(L, d, x, sec) { H.ground(L, k); k.play(L, 'slam', 0.08, 1, 1); thud(L.x, 0.4); yield 0.05; k.play(L, 'slam', sec, 2, 3); L.skid = sec; k.go(L, x, sec, k.eOut); yield sec; }
  function* rise(c, L, how) { if (c.fatal) { k.play(L, 'slam', 0.1, 4, 4); yield 0.08; return; } k.play(L, how || 'rise', 0.3); yield 0.28; }
  // the box is yours now: it lies on your strap, and you have to get up under it
  function* load(c, L) { W.strap('p', 34); if (c.fatal) { k.play(L, 'slam', 0.1, 4, 4); yield 0.08; return; } k.play(L, 'rise', 0.34); sfx('string', 0.62, 0.7); yield 0.12; W.give('p'); yield 0.22; k.play(L, 'crouchland', 0.18, 1, 2); sfx('land', 0.6, 0.6); sfx('string', 0.44, 0.6); k.puff(L.x, 40, false); yield 0.15; }
  function back(A, d, x) { lean(A, 0, 0.3); fill(A, 1, 0.24); A.flip = d < 0; if (x === undefined || M.abs(x - A.x) < 4) k.play(A, 'idle', 0.24); else { k.play(A, 'veilwalk'); k.go(A, x, M.max(0.24, M.abs(x - A.x) / 110), k.eIO); } }

  function add(cell, id, flags, one, two) {
    (R.WakeMoves = R.WakeMoves || []).push({ cell: cell, who: two ? 'r' : 'x', id: id, heavy: flags.indexOf('h') >= 0, forms: [one && 'he', (two || one) && 'you'] }); one = one || two;
    F.add('wake', cell, id, two ? 'r' : 'x', flags, function* (c, A, L, d, s) {
      lend(s); var had = o.coffin.who, ch = o.shut, look = o.look; s.fx.hook = step; cam.zf = 1.12; A.lean = 0; A.fill = 1; A.drift = L.drift = 0;
      if (o.coffin.mode !== 'back' && had) W.give(had, true);
      try { yield* (two && had !== 'r' ? two : one)(c, A, L, d, had); } finally {
        dr = []; var b = o.coffin, V = s.V; b.front = b.hide = false; b.rider = null; W.hush = false; o.shut = ch; o.look = look; o.pour = null; if (b.open) W.open(0, 0.2); E.tween(V, 'fill', 1, 0.2, 'out'); E.tween(V, 'lean', 0, 0.2, 'out');
        if (two && had === 'r') had = 'p'; if (!had) { if (b.mode !== 'free') W.drop(); } else if (b.mode !== 'back' || b.who !== had) { if (c.fatal && had === 'p') W.drag('p', 40); else W.give(had); }
      }
    });
  }

  // ---------------------------------------------------------------- drawn by hand
  function bar(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, w, h); }
  // himself without a shape: black cloth along the points [x, y], wide w(u), torn, with his mask ahead and the scarf behind. face: which way the mask looks
  function stain(g, ox, fy, p, w, face) {
    var m = HUES[0], i, j, n = p.length, u, x, y, l, q, b = R.Grit.beat() % 3, N = 0, a, z;
    for (i = 0; i + 1 < n; i++) { l = M.max(1, M.ceil(M.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / 1.5)); for (j = 0; j < l; j++, N++) { u = (i + j / l) / (n - 1); x = p[i][0] + (p[i + 1][0] - p[i][0]) * j / l; y = p[i][1] + (p[i + 1][1] - p[i][1]) * j / l; q = w(u) * (0.75 + 0.5 * R.Grit.h(N, b, 61)); bar(g, m[0], x - ox - q / 2, fy + y - q * 0.3, q, q * 0.6); bar(g, m[0], x - ox - q * 0.3, fy + y - q / 2, q * 0.6, q); if (N % 5 === 0 && q > 6) bar(g, m[3], x - ox - q * 0.2, fy + y - q / 2 + 1, 2.5, 1); if (N % 11 === 3) bar(g, m[0], x - ox + (R.Grit.h(N, b, 5) - 0.5) * q * 1.8, fy + y + (R.Grit.h(N, b, 6) - 0.5) * q * 1.8, 2, 2); } }
    a = p[M.max(0, n - 1 - M.ceil(n * 0.24))]; z = p[n - 1]; for (j = 0; j < 16; j++) { u = j / 16; bar(g, j % 4 ? RED[4] : RED[2], a[0] + (z[0] - a[0]) * u - ox, fy + a[1] + (z[1] - a[1]) * u - 1.5 + M.sin(u * 9 + T * 20) * 1.5, 2.5, 2.5); }
    mask(g, z[0] - ox, fy + z[1], face, m);
  }
  function mask(g, x, y, f, m) { var j, w; for (j = -6; j <= 6; j++) { w = M.sqrt(1 - j * j / 42) * 4.4; bar(g, m[0], x - w - 1.5, y + j - 0.5, w * 2 + 3, 1.5); } for (j = -5; j <= 5; j += 0.5) { w = M.sqrt(1 - j * j / 30) * 3.8; bar(g, j > 3 ? m[4] : m[6], x - w, y + j, w * 2, 0.5); } bar(g, m[0], x - 2 + f, y - 1.5, 1.5, 2); bar(g, m[0], x + 1.5 + f, y - 1.5, 1.5, 2); }
  function heap(g, ox, fy, x, h) { var j, y, f, m = HUES[0], K = R.Grit.kit; if (h > 1) for (j = -38; j <= 38; j++) { y = h * M.pow(M.max(0, 1 - j * j / 1500), 1.1) + (K.big(j + 60, 4, 8) - 0.5) * 9 + (K.big(j + 60, 2, 3) - 0.5) * 4; if (y < 1) continue; bar(g, m[0], x - ox + j, fy - y, 1.5, y + 1); f = R.Grit.h(j, R.Grit.beat() % 3, 17); if (f > 0.25) bar(g, m[4], x - ox + j, fy - y, 1, 1.5); if (f > 0.6) bar(g, m[2], x - ox + j, fy - y * f + 2, 2, 1); } }
  function shade(g, ox, fy, x, w) { for (var j = 0; j < 5; j++) { var q = w * M.sqrt(1 - (j - 2) * (j - 2) / 7); bar(g, HUES[0][0], x - ox - q, fy + j - 1, q * 2, 1); } }

  // ================================================================ S: his Strike beats your Feint
  // The box goes over your ducked head and lies down behind you. He pulls the strap: it comes back, takes your legs, and lays you at his feet. / The loose strap is a whip: left, right, and the third time it stays round your ankle.
  add('S', 'round', '', function* (c, A, L, d) {
    var x = A.x, z, b = box();
    k.play(L, 'tell_F', 0.2, 0, 2); k.go(L, x + d * 56, 0.24, k.eIO); k.play(A, 'wk_haul', 0.2); lean(A, -12, 0.2); sfx('string', 0.6, 0.7); yield 0.2;
    k.cut(A, 'strike', 0.2); lean(A, 14, 0.24); W.swing(A, { d: d, from: PI * 0.92, to: 0.5, r: 42, sec: 0.26, up: 36, front: true, then: 'held' }); sfx('whoosh_s', 0.5, 0.9); yield 0.12; k.play(L, 'low', 0.3, 0, 1); yield 0.14; z = cl(L.x + d * 46, 34, 326);
    W.move(z, -11, d * PI * 0.5, 0.11, k.eIn); yield 0.11; thud(z, 0.8); sfx('stone', 0.5, 0.8); b.front = false; W.strap(A, 200); cam.hold = (z + A.x) / 2 - d * 14; cam.zf = 1; o.look = z; k.play(L, 'tell_F', 0.3, 0, 1); yield 0.2;      // missed, you think
    k.play(A, 'wk_haul', 0.14); lean(A, -13, 0.12); sfx('string', 0.95, 1); yield 0.08; W.strap(A, 60); W.move(L.x + d * 24, -12, d * PI * 0.5, 0.13, k.eIn); drive(0.13, null, function () { if (M.random() < 0.6) k.puff(b.x, d * 60, false); }); sfx('stone', 0.75, 0.7); yield 0.125;
    hit(c, d); st.top = 'p'; k.play(L, 'swept', 0.1); k.hop(L, L.x + d * 6, 14, 0.15, -22); z = x + d * 50; W.move(z, -11, d * PI * 0.5, 0.3, k.eOut); sfx('stone', 0.5, 0.9); yield 0.14; W.ride(L, d * 4); k.play(L, 'slam', 0.24, 2, 3); yield 0.17;      // it takes your legs from behind, and brings you to him
    k.play(A, 'wk_bow', 0.16); lean(A, 6, 0.16); sfx('hunt_breath', 1.1, 0.5); cam.hold = null; cam.zf = 1.12; yield 0.3; k.play(L, 'slam', 0.1, 4, 4); k.play(A, 'wk_low', 0.06); yield 0.06; k.play(A, 'wk_up', 0.07); lean(A, -8, 0.08); W.unride(); W.strap(null); sfx('shove', 0.8, 0.9); z = dest(d, 14); fly(L, d, z - d * 8, 20, 0.32, 'flung'); W.toss(d * 130, -150, d * 5); k.shake(3); k.puff(z, d * 60, true); yield 0.32;      // and he tips you out
    yield* down(L, d, z, 0.2); back(A, d, S.mid - d * 44); yield* load(c, L);
  }, function* (c, A, L, d) {
    var to = dest(d, 20), on = true, w = { u: 0, x: L.x, y: -10, bow: 0 }, i, X, leg = false;
    S.fx.front.push(function (g, ox, fy) { var m = HUES[0], h, a, j, u; if (!on) return; h = W.hand(A); a = [h]; if (leg) { w.x = L.x; w.y = L.y - 5; } for (j = 1; j <= 7; j++) { u = j / 7; a.push([h[0] + (w.x - h[0]) * u * w.u, h[1] + (w.y - h[1]) * u * w.u - M.sin(u * PI) * w.bow]); } for (j = 0; j < 7; j++) W.rope(g, m, a[j][0], a[j][1], a[j + 1][0], a[j + 1][1], 0, ox, fy); if (leg) for (j = 0; j < 3; j++) bar(g, m[j ? 5 : 6], L.x - ox - 5, fy + L.y - 4 - j * 2.5, 10, 1); });
    lean(A, -8, 0.16);
    for (i = 0; i < 2; i++) {
      k.play(A, 'wk_up', 0.12); w.u = 0.4; w.bow = 34; k.play(L, i ? 'dash' : 'tell_F', 0.14, 0, 2); sfx('whoosh_f', 0.8 + i * 0.3, 0.7); yield 0.13;
      w.x = L.x + (i ? d * 2 : 0); w.y = i ? -27 : 0; drive(0.06, k.eIn, function (u) { w.u = 0.4 + 0.6 * u; w.bow = 34 - 40 * u; }); k.play(A, 'wk_reach', 0.06); lean(A, 6, 0.06); k.play(L, i ? 'sway' : 'leap', 0.1); k.hop(L, L.x - d * (i ? 6 : 10), i ? 3 : 15, 0.22); yield 0.06; sfx('crack', 1.5 + i * 0.3, 0.9);
      if (i) tap(L, -28, d); else { k.puff(w.x, 0, false); H.stone(S, w.x, -1, 5, d); k.shake(1.5); } yield 0.1;
    }
    X = L.x; w.bow = 10; leg = true; H.ground(L, k); k.play(L, 'stagger', 0.2, 0, 1); sfx('string', 1.2, 0.8); yield 0.18;      // it stays
    k.play(A, 'wk_haul', 0.12); lean(A, -22, 0.12); w.bow = 0; sfx('string', 0.7, 1); k.play(L, 'slam', 0.16, 0, 1); k.hop(L, X - d * 6, 7, 0.14); yield 0.14; thud(L.x, 0.3); k.play(L, 'slam', 0.1, 3, 3); k.go(L, A.x + d * 42, 0.2, k.eIn); L.skid = 0.2; for (i = 0; i < 4; i++) { k.puff(L.x + d * 8, d * 40, i & 1); yield 0.045; }
    k.cut(A, 'uppercut', 0.07); lean(A, 6, 0.06); yield 0.07; hit(c, d); on = false; sfx('shove', 0.9, 0.7); fly(L, d, L.x + (to - L.x) * 0.7, 26, 0.34, 'flung'); yield 0.34; yield* down(L, d, to, 0.2); back(A, d, S.mid - d * 44); yield* rise(c, L);
  });

  // He lays the box down and pushes it before him like a plough. You sit down on the lid; it stops, you do not, and then it comes too. / He goes in under you with his head down, and you lie across his neck like a box on a bearer: up, up again, and away.
  add('S', 'plough', '', function* (c, A, L, d) {
    var to = dest(d, 30), b = box(), x0, on = true, bx, i, stopx;
    k.play(A, 'wk_push', 0.2); k.play(L, 'tell_F', 0.26, 0, 3); k.go(L, L.x - d * 12, 0.3, k.eIO); W.move(A.x + d * 36, -11, d * PI / 2, 0.2, k.eIn); yield 0.2; thud(b.x, 0.6);
    lean(A, 5, 0.16); k.play(L, 'dash', 0.14); k.go(L, L.x + d * 4, 0.2); x0 = b.x; bx = { x: x0 }; sfx('stone', 0.4, 1); sfx('dash', 0.5, 0.8); yield 0.12;
    stopx = cl(to - d * 22, 44, 316); o.furrow.push(x0, x0); drive(9, null, function (u, dt) { if (!on) return; put(bx.x, -11, d * PI / 2 + M.sin(T * 34) * 0.03); A.x = A.px = b.x - d * 44; if (M.random() < dt * 50) { k.puff(b.x + d * 28, d * 70, M.random() < 0.4); H.stone(S, b.x + d * 27, -3, 2, d); } o.furrow[o.furrow.length - 1] = b.x; });
    i = M.max(0.05, (M.abs(L.x - x0) - 32) / 330); E.tween(bx, 'x', L.x - d * 32, i, 'in'); yield i;
    hit(c, d); st.top = 'p'; k.play(L, 'swept', 0.1); k.hop(L, L.x - d * 26, 16, 0.18, -22); i = M.max(0.3, M.abs(stopx - bx.x) / 210); E.tween(bx, 'x', stopx, i, 'out'); yield 0.14; W.ride(L, 6 * d); k.play(L, 'slam', 0.2, 2, 3); L.flip = d > 0; k.sfx('hit', 1.2, 0.6); yield i - 0.14;      // seated
    on = false; W.unride(); sfx('stone', 0.6); sfx('clank', 0.5, 0.7); k.shake(5); k.kick(d * 7, 2, d * 2); lean(A, 28, 0.08); fly(L, d, to, 15, 0.26, 'flung'); W.toss(d * 40, 0, 0); yield 0.16; W.toss(d * 150, -150, d * 5.6); lean(A, -10, 0.24); k.play(A, 'wk_haul', 0.2); yield 0.1;
    yield* down(L, d, to + d * 6, 0.18); yield 0.1; tap(L, -10, d, true); L.flip = d > 0; k.play(L, 'slam', 0.12, 2, 3); back(A, d, S.mid - d * 44); yield 0.16; yield* load(c, L);      // and there it is
  }, function* (c, A, L, d) {
    var to = dest(d, 24), i;
    k.play(A, 'wk_low', 0.24); lean(A, 6, 0.24); k.go(A, A.x - d * 14, 0.24, k.eIO); k.play(L, 'tell_F', 0.24, 0, 3); sfx('hunt_breath', 0.7, 0.7); k.puff(A.x - d * 6, -d * 50, true); yield 0.27;
    glide(A, L.x - d * 30, 0.17, k.eIn); sfx('dash', 0.6); sfx('gust', 0.9, 0.6); k.play(L, 'dash', 0.1); k.go(L, L.x - d * 7, 0.17); yield 0.16; tap(L, -10, d, true); st.top = 'p'; k.play(L, 'swept', 0.1); k.sfx('shove', 0.8, 0.8); k.hop(L, L.x - d * 6, 14, 0.12, -30); yield 0.1;
    for (i = 0; i < 2; i++) { k.play(A, 'wk_up', 0.09); lean(A, -10, 0.08); k.go(A, L.x - d * 6, 0.16, k.eOut); H.ground(L, k); L.flip = d > 0; L.y = i ? -40 : -30; k.play(L, 'slam', 0.1, i ? 1 : 2, i ? 1 : 2); sfx('whoosh_f', 0.7 + i * 0.2, 0.8); k.hop(L, A.mx1, i ? 46 : 34, 0.4, -41); L.airborne = true; yield 0.3; k.play(A, 'wk_low', 0.08); yield 0.1; L.hurt = 0.1; k.shake(2); sfx('hit', 1.2, 0.5); }      // up, and up again
    k.halt(L); L.y = -40; L.airborne = true; k.play(L, 'slam', 0.1, 2, 2); k.play(A, 'wk_low', 0.05, 1, 1); lean(A, -8, 0.16); k.go(A, A.x - d * 34, 0.22, k.eOut); k.go(L, L.x - d * 34, 0.22, k.eOut); k.puff(A.x, d * 50, true); sfx('step', 0.5, 0.7); yield 0.22; lean(A, 20, 0.07); k.go(A, A.x + d * 8, 0.06); yield 0.04; to = cl(A.x + d * 66, 26, 334); S.go(to - d * 44); hit(c, d); L.y = -28; k.ring(L.x, -30, 30, 1, 0.18, 23, 3); sfx('shove', 0.7); fly(L, d, to - d * 12, 6, 0.27, 'flung'); yield 0.1; k.play(A, 'wk_haul', 0.2); lean(A, -6, 0.2); yield 0.17;
    yield* down(L, d, to, 0.24); back(A, d, S.mid - d * 44); yield* rise(c, L);
  });

  // He throws it up out of the grave, lies down flat, and holds your ankles with himself. Its shadow grows round you. / Your Feint goes through the dress: nobody is in it. Then it closes.
  add('S', 'sky', 'h', function* (c, A, L, d) {
    var to = dest(d, 26), b = box(), x0 = A.x, X, q = { w: 0, x: 0, tie: 0 };
    S.fx.back.push(function (g, ox, fy) { if (q.w > 1) shade(g, ox, fy, q.x, q.w); });
    S.fx.front.push(function (g, ox, fy) { if (q.tie) { for (var i = 0; i < 9; i++) bar(g, HUES[0][i % 4 ? 0 : 3], X - ox - 9 + i * 2 + M.sin(T * 22 + i), fy - 4 - 7 * R.Grit.h(i, R.Grit.beat() % 3, 9), 2.5, 9); } });
    k.play(A, 'wk_haul', 0.24); lean(A, -14, 0.24); W.swing(A, { d: d, from: PI * 0.95, to: PI * 1.32, r: 34, sec: 0.26, up: 34, then: 'held' }); sfx('string', 0.5, 0.9); k.play(L, 'tell_F', 0.3, 0, 3); k.go(L, L.x - d * 10, 0.3); yield 0.27;
    cam.fast = 9; cam.zf = 1; k.cut(A, 'uppercut', 0.12); lean(A, 8, 0.12); W.swing(A, { d: d, from: PI * 1.32, to: PI * 0.5, r: 44, sec: 0.17, up: 36, front: true, then: 'held' }); sfx('whoosh_s', 0.42, 1); yield 0.17;
    W.toss(d * 6, -480, 5); W.hush = true; k.puff(A.x, 40, true); k.ring(A.x, -70, 30, 0.6, 0.2, 23, 3); o.look = A.x; sfx('gust', 0.6, 0.8); yield 0.16; k.play(A, 'wk_up', 0.1); k.play(L, 'dash', 0.12); k.go(L, x0 + d * 58, 0.24, k.eIO); sfx('whoosh_f', 1.3, 0.5); yield 0.22;      // you use the moment
    fill(A, 0.06, 0.16, 'in'); sfx('curtain', 0.9, 0.7); yield 0.14; X = L.x; k.go(A, X - d * 4, 0.18, k.eIO); q.x = X; yield 0.18; H.ground(L, k); q.tie = 1; k.play(L, 'stagger', 0.3, 0, 1); L.hurt = 0.05; sfx('lock', 0.7, 0.7); k.shake(1); yield 0.16;
    b.front = true; W.move(X, -235, PI * 0.02, 0); sfx('hunt_silence', 1, 0.5); drive(0.6, k.eIn, function (u) { q.w = 4 + 20 * u; }); k.play(L, 'overback', 0.3, 0, 1); o.look = X; yield 0.4; sfx('whoosh_s', 0.36, 1); W.move(X, -62, 0, 0.17, k.eIn); yield 0.165;      // it is already there
    q.tie = 0; q.w = 0; dr = []; k.sfx('deathblow', 0.8, 0.7); hit(c, d); W.hush = false; k.play(L, 'slam', 0.04, 1, 1); W.move(X, -31, 0.03, 0.03); thud(X, 1.2); sfx('big_bell', 0.45, 0.7); H.stone(S, X, -4, 18, 1); H.stone(S, X, -4, 18, -1); k.ring(X, -2, 70, 0.22, 0.3, 23, 5); k.go(A, S.mid - d * 44, 0.4, k.eIO); yield 0.34;
    W.move(X + d * 3, -30, d * 0.16, 0.26, k.eIO); A.flip = d < 0; k.play(A, 'idle', 0.2); fill(A, 1, 0.4); yield 0.28; W.topple(d, 1.6); k.play(L, 'slam', 0.2, 3, 3); o.look = null; yield 0.42; k.go(L, to, 0.3, k.eIO); W.strap('p', 34); yield* load(c, L);
  }, function* (c, A, L, d, had) {
    var to = dest(d, 26), X = A.x, i, q = [];
    if (had === 'p') W.drag('p', 30);
    S.fx.front.push(function (g, ox, fy) { q.forEach(function (e) { var u = (T - e.t) / 0.22, r, j, w; if (u < 0 || u > 1) return; r = M.sin(u * PI) * 9; for (j = -r; j <= r; j++) { w = M.sqrt(r * r - j * j); bar(g, HUES[0][0], X - ox + (e.s > 0 ? 6 : -6 - w), fy - e.y + j, w, 1); } bar(g, HUES[0][5], X - ox + e.s * (6 + r) - 1, fy - e.y - 3, 1.5, 6); }); });
    k.play(A, 'stand', 0.2); fill(A, 1.1, 0.3); k.play(L, 'tell_F', 0.2, 0, 3); yield 0.2; k.play(L, 'dash', 0.1); L.trail = 0.3; k.go(L, X + d * 30, 0.15, k.eIn); sfx('dash', 1.2, 0.6); yield 0.14; k.cut(L, 'thrust', 0.07); k.go(L, X + d * 4, 0.09, k.eIn); yield 0.08;
    sfx('curtain', 1.2, 0.8); st.top = 'r'; H.near(S, 1.3, X); k.halt(L); yield 0.1; L.hidden = true; sfx('seal', 0.7, 0.8); sfx('silence', 1, 0.4); fill(A, 0.94, 0.1); lean(A, 4, 0.1); yield 0.34;      // through, and in
    k.play(A, 'wk_up', 0.2); for (i = 0; i < 4; i++) { q.push({ t: T, s: i & 1 ? 1 : -1, y: [17, 30, 22, 40][i] }); fill(A, 1.13, 0.05); lean(A, i & 1 ? 9 : -9, 0.07); k.sfx('hit', 0.55 + i * 0.07, 0.8, undefined, 'p'); k.shake(1.6 + i * 0.5); k.hold(0.03); yield [0.17, 0.15, 0.12, 0.14][i]; fill(A, 0.97, 0.05); }
    k.play(A, 'wk_low', 0.16); lean(A, -4, 0.16); fill(A, 0.72, 0.16, 'in'); sfx('hunt_breath', 0.8, 0.8); H.loose(S, 1.02); yield 0.18; k.play(A, 'wk_up', 0.06); lean(A, 14, 0.06); fill(A, 1.15, 0.04); L.hidden = false; L.x = L.px = X + d * 6; hit(c, d); L.y = -50; sfx('shove', 0.55); sfx('gust', 0.8, 0.9); k.ring(X + d * 6, -58, 30, 1, 0.2, 23, 4);
    fly(L, d, to - d * 24, 34, 0.42, 'flung'); yield 0.2; fill(A, 1, 0.3); k.play(A, 'wk_reach', 0.2); yield 0.22; thud(L.x, 0.7); yield* down(L, d, to, 0.28); back(A, d, S.mid - d * 44); yield* rise(c, L);
  });

  // ================================================================ G: his Guard beats your Strike
  // Your blade sticks in the wood on his back. He turns round and round, with you on the end of it. / He winds the strap round you as you run past, pulls, and you come off it like a top.
  add('G', 'turn', '', function* (c, A, L, d) {
    var to = dest(d, 24), X = A.x, b = box(), q = { a: 0, r: 42, on: true, h: 0 }, i;
    k.play(L, 'dash', 0.1); L.trail = 0.2; k.go(L, X + d * 60, 0.16, k.eIn); yield 0.1; A.flip = d > 0; k.play(A, 'wk_low', 0.14, 0, 0); W.move(X + d * 13, -36, d * 0.1, 0.12); yield 0.06; k.cut(L, 'strike', 0.12); k.go(L, X + d * 42, 0.12, k.eIn); yield 0.12;
    b.front = true; H.stone(S, X + d * 24, -34, 9, -d); sfx('clank', 0.6); sfx('stone', 1.2, 0.7); k.hold(0.06); k.shake(3); k.kick(-d * 4, 0); k.play(L, 'lock', 0.2); L.hurt = 0.06; yield 0.1; k.go(L, X + d * 46, 0.07); sfx('clash_s', 1.4, 0.5); yield 0.08; k.go(L, X + d * 42, 0.05); yield 0.05;      // it does not come out
    drive(9, null, function () {
      if (!q.on) return; var C = M.cos(q.a), f = M.sin(q.a) >= 0; A.flip = C * d > 0; b.front = f; st.top = f ? 'p' : 'r'; b.mode = 'held'; b.x = X + d * C * 15; b.y = -36 - q.h * 0.3; b.a = d * C * (0.1 + q.h * 0.02); L.x = L.px = X + d * C * q.r; L.y = -q.h; L.airborne = true; L.flip = C * d > 0; });
    k.play(L, 'caught', 0.3, 3, 4); k.play(A, 'veilbear'); fill(A, 1.12, 0.3); E.tween(q, 'a', PI * 4, 0.74, 'in'); E.tween(q, 'h', 24, 0.6, 'in'); E.tween(q, 'r', 52, 0.7, 'in'); for (i = 0; i < 6; i++) { sfx(i & 1 ? 'whoosh_f' : 'whoosh_s', 0.6 + i * 0.1, 0.4 + i * 0.08); k.puff(X, (i & 1 ? 70 : -70), i > 2); if (i === 3) k.play(L, 'undone', 0.3, 0, 2); yield 0.123; }
    q.on = false; A.flip = d < 0; k.play(A, 'wk_haul', 0.1); hit(c, d); L.y = -24; b.front = true; k.ring(L.x - d * 6, -28, 28, 1, 0.18, 23, 3); sfx('guard_break', 0.8); W.toss(d * 230, -130, d * 5); W.strap('p', 60); fly(L, d, to - d * 14, 16, 0.34, 'flung'); fill(A, 1, 0.3); yield 0.34;      // and with you the box: your blade is still in it
    b.front = false; yield* down(L, d, to, 0.26); back(A, d, S.mid - d * 44); yield* load(c, L);
  }, function* (c, A, L, d) {
    var to = dest(d, 22), X = A.x, q = { n: 0, on: true }, x1, i, wd = box().who === 'p' ? 15 : 7;
    S.fx.front.push(function (g, ox, fy) { if (!q.on) return; var h = W.hand(A), j, y, i, m = HUES[0]; if (q.n >= 1) W.rope(g, m, h[0], h[1], L.x, L.y - 20, 0, ox, fy); else if (q.n > 0) W.rope(g, m, h[0], h[1], h[0] + (L.x - h[0]) * q.n, h[1] + (L.y - 20 - h[1]) * q.n, 8 * q.n, ox, fy); for (j = 1; j <= q.n; j++) for (i = -wd; i <= wd; i++) { y = fy + L.y - 10 - j * 5 + i * 0.35 * (j & 1 ? 1 : -1); bar(g, m[0], L.x - ox + i - 0.5, y - 1, 1.5, 3.5); bar(g, m[5], L.x - ox + i, y, 1, 1.5); } });
    k.play(L, 'dash', 0.1); L.trail = 0.3; k.go(L, X + d * 44, 0.17, k.eIn); k.play(A, 'guard', 0.16, 0, 2); yield 0.12; k.cut(L, 'strike', 0.12); glide(L, X - d * 28, 0.22); lean(A, -26, 0.1); A.trail = 0.2; k.play(A, 'wk_haul', 0.12); sfx('whoosh_s', 1.1, 0.7); yield 0.1; q.n = 0.6; sfx('string', 1, 0.8); yield 0.1; q.n = 1; A.flip = d > 0; lean(A, 0, 0.1);
    for (i = 2; i <= 4; i++) { L.flip = !L.flip; k.go(L, X - d * (32 + i * 2), 0.07); q.n = i; sfx('string', 0.8 + i * 0.12, 0.6); L.hurt = 0.04; yield 0.075; } k.play(L, 'caught', 0.2, 0, 1); lean(A, 12, 0.1); yield 0.14;      // three times round
    k.play(A, 'wk_haul', 0.08); lean(A, -20, 0.1); sfx('string', 0.5, 1); sfx('yank', 0.8, 0.8); hit(c, d); k.ring(L.x, -20, 22, 1, 0.16, 23, 3); k.play(L, 'whirl'); x1 = to - d * 16; glide(L, x1, 0.62, k.eOut); L.skid = 0.5; st.top = 'p';
    for (i = 0; i < 8; i++) { L.flip = !L.flip; q.n = M.max(0, 4 - i * 0.7); if (q.n < 1) q.on = false; if (i === 2) { A.flip = d < 0; lean(A, 0, 0.2); } k.puff(L.x, i & 1 ? 60 : -60, i < 4); if (i % 2 === 0) sfx('whoosh_f', 1.5 - i * 0.12, 0.6); yield 0.078; }
    k.halt(L); L.flip = d > 0; k.play(L, 'stagger', 0.34, 0, 3); k.go(L, x1 + d * 9, 0.3); yield 0.3; k.play(L, 'slam', 0.16, 0, 1); k.hop(L, to, 5, 0.16); yield 0.16; thud(L.x, 0.35); back(A, d, S.mid - d * 44); yield 0.1; yield* rise(c, L);
  });

  // You strike the wood three times. It waits. Then it knocks back three times, and the last time with the lid. / You stand on the empty dress and look for him. He gets up.
  add('G', 'answer', '', function* (c, A, L, d) {
    var to = dest(d, 22), b = box(), X = A.x + d * 26, a0 = d > 0 ? 0 : PI, i;
    k.play(A, 'guard', 0.2, 0, 2); W.move(X, -25, a0, 0.2, k.eIn); k.play(L, 'dash', 0.1); k.go(L, X + d * 32, 0.18, k.eIn); yield 0.19; thud(X, 0.4); k.play(A, 'idle', 0.1);
    for (i = 0; i < 3; i++) { k.cut(L, ['strike', 'slash2', 'strike'][i], 0.08); yield 0.08; k.arc(L, i & 1, 26, 0); H.stone(S, X + d * 11, -26 - i * 4, 5, d); sfx('clank', 0.62 + i * 0.07, 0.8); k.shake(1.6); W.move(X - d * 2, -25, a0 - d * 0.05, 0.03); yield 0.05; W.move(X, -25, a0, 0.05); yield 0.02; }
    k.play(L, 'guard', 0.2, 0, 1); sfx('silence', 1, 0.5); k.play(A, 'idle', 0.3); lean(A, 5, 0.3); yield 0.3;      // nothing
    for (i = 0; i < 2; i++) { sfx('land', 0.5 - i * 0.05, 0.9); sfx('clank', 0.4, 0.5); W.move(X + d * (2 + i), -25.5, a0 + d * 0.06, 0.03); k.shake(1.5 + i); k.ring(X + d * 12, -28, 12 + 6 * i, 1, 0.16, 23, 2); k.puff(X, d * 30, false); if (!i) { k.play(L, 'tell_G', 0.16, 0, 1); k.go(L, L.x + d * 3, 0.1); } yield 0.06; W.move(X, -25, a0, 0.06); yield i ? 0.12 : 0.18; }
    W.open(1, 0.07); b.front = true; sfx('door_burst', 1, 0.9); yield 0.05; hit(c, d); k.ring(X + d * 20, -26, 34, 1, 0.2, 23, 4); H.stone(S, X + d * 16, -26, 10, d); fly(L, d, to - d * 18, 20, 0.34, 'flung'); k.kick(d * 6, 0, d * 2); yield 0.2; W.open(0, 0.16); lean(A, 12, 0.2); k.play(A, 'wk_push', 0.14); yield 0.16;
    W.toss(d * 170, -90, d * 4.4); W.strap('p', 60); sfx('shove', 0.8, 0.7); b.front = false; yield* down(L, d, to, 0.26); back(A, d, S.mid - d * 44); yield* load(c, L);
  }, function* (c, A, L, d) {
    var to = dest(d, 20), X = A.x, up = { h: 0 }, on = true;
    k.play(A, 'guard', 0.18, 0, 2); k.play(L, 'dash', 0.1); L.trail = 0.3; k.go(L, X + d * 44, 0.18, k.eIn); yield 0.14; k.cut(L, 'strike', 0.12); k.go(L, X + d * 8, 0.17, k.eIn); yield 0.07; fill(A, 0.04, 0.09, 'in'); sfx('curtain', 1.3, 0.7); yield 0.1;
    k.arc(L, 0, 30, 1); sfx('whoosh_s', 0.9, 0.9); st.top = 'p'; k.play(A, 'stand', 0.1); k.halt(L); k.go(A, L.x, 0.1); k.play(L, 'crouchland', 0.24, 1, 2); yield 0.26; k.play(L, 'guard', 0.2, 0, 1); sfx('step', 1.3, 0.5); yield 0.18; L.flip = !L.flip; sfx('step', 1.2, 0.5); yield 0.22; L.flip = !L.flip; k.play(L, 'overback', 0.24, 0, 0); yield 0.12;      // where is he
    drive(9, null, function () { if (on) { L.x = L.px = A.x + M.sin(T * 19) * 1.6; L.y = -up.h; L.airborne = up.h > 1; } });
    fill(A, 1, 0.34, 'io'); E.tween(up, 'h', 56, 0.34, 'io'); sfx('gust', 0.6, 0.9); k.play(L, 'stagger', 0.3, 0, 2); yield 0.4; k.play(L, 'sway', 0.24, 0, 2); fill(A, 0.86, 0.14); E.tween(up, 'h', 47, 0.14); yield 0.16;
    on = false; fill(A, 1.15, 0.04); k.play(A, 'wk_up', 0.06); lean(A, 14, 0.06); hit(c, d); L.y = -54; sfx('shove', 0.7); sfx('whoosh_s', 0.7, 0.8); k.ring(L.x, -52, 26, 1, 0.18, 23, 3); fly(L, d, to - d * 12, 26, 0.42, 'flung'); yield 0.12; fill(A, 1, 0.3); yield 0.3; yield* down(L, d, to, 0.24); back(A, d, S.mid - d * 44); yield* rise(c, L);
  });

  // You run up the leaning box to reach his mask. He stops holding it up. / He leans back out of your Strike, and the strap he leans on is tied to a root above you.
  add('G', 'ramp', 'h', function* (c, A, L, d) {
    var to = dest(d, 30), b = box(), foot = A.x + d * 62, th = { v: 0.95 }, on = true, u = { v: -20, on: true }, i;
    function lay() { tip(foot, -d, th.v); }      // its foot is on your side, its head leans on him
    k.play(A, 'wk_push', 0.2); W.move(foot - d * 24, -20, -d * 0.95, 0.22, k.eIO); k.play(L, 'tell_S', 0.24, 0, 3); k.go(L, L.x + d * 8, 0.24); yield 0.24; k.go(A, foot - d * 64, 0.08); b.front = true; lay(); thud(foot, 0.4); sfx('string', 0.6, 0.6); drive(9, null, function () { if (on) lay(); });
    k.play(L, 'sprint'); L.trail = 0.5; k.go(L, foot + d * 4, 0.16, k.eIn); sfx('dash', 1); yield 0.16; st.top = 'p';
    drive(9, null, function () { if (!u.on) return; var p = W.at(d * 9, u.v); L.x = L.px = p[0]; L.y = p[1]; L.airborne = true; }); E.tween(u, 'v', 21, 0.32, 'out'); for (i = 0; i < 4; i++) { sfx('step', 0.9 + i * 0.12, 0.9); H.stone(S, L.x, L.y, 3, d); k.puff(L.x, 20, false, L.y); yield 0.08; }
    k.play(L, 'tell_S', 0.2, 1, 3); sfx('silence', 1, 0.5); yield* k.slowmo(0.35, 0.2); k.cut(L, 'strike', 0.1); yield 0.06; fill(A, 0.05, 0.09, 'in'); W.strap(null); k.go(A, A.x - d * 14, 0.2); sfx('curtain', 1, 0.8); yield 0.06; k.arc(L, 0, 32, 1); sfx('whoosh_s', 0.8, 0.9);      // the mask is not there any more
    E.tween(th, 'v', PI / 2, 0.24, 'in'); k.play(L, 'undone', 0.2, 0, 1); yield 0.23; u.on = false; on = false; hit(c, d); L.y = -22; thud(b.x, 1.1); sfx('big_bell', 0.5, 0.6); k.ring(b.x, -2, 60, 0.22, 0.28, 23, 5); H.stone(S, foot, -3, 16, d);
    k.play(L, 'slam', 0.05, 1, 1); L.flip = d < 0; yield 0.1; k.play(L, 'slam', 0.24, 2, 2); L.flip = d > 0; k.hop(L, foot + d * 22, 22, 0.34); L.trail = 0.3; b.front = true; W.move(foot + d * 10, -46, d * 0.6, 0.26, k.eOut); fill(A, 1.05, 0.4); k.play(A, 'wk_haul', 0.2); yield 0.27;      // the box turns over after you
    W.move(foot + d * 24, -21, d * PI * 0.5, 0.14, k.eIn); yield 0.08; thud(L.x, 0.4); H.ground(L, k); k.play(L, 'slam', 0.1, 3, 3); yield 0.06; tap(L, -8, d, true); thud(b.x, 0.8); yield 0.26; b.front = false; k.play(L, 'slam', 0.2, 2, 3); W.toss(-d * 24, -60, -d * 0.6); k.go(L, to, 0.36, k.eIO); L.skid = 0.3; back(A, d, S.mid - d * 44); yield 0.34; W.strap('p', 40); yield* load(c, L);
  }, function* (c, A, L, d) {
    var to = dest(d, 24), X = A.x + d * 48, q = { on: true, cut: 0, h: 0, x: X, t: 0 }, i, rx = X + d * 14, ry = -86; if (rx > 128 && rx < 232) { rx = d < 0 ? 128 : 232; ry = -90; }
    S.fx.front.push(function (g, ox, fy) {
      var h = W.hand(A), m = HUES[0], y; if (q.on) { if (!q.cut) W.rope(g, m, h[0], h[1], rx, ry, 0, ox, fy); else { y = M.min(1, (T - q.t) / 0.2); if (y < 1) W.rope(g, m, h[0], h[1], h[0] + (rx - h[0]) * (1 - y), h[1] + (ry - h[1]) * (1 - y), 8, ox, fy); } }
      heap(g, ox, fy, q.x, q.h);
    });
    k.play(A, 'wk_reach', 0.2); k.play(L, 'tell_S', 0.2, 0, 3); sfx('string', 0.8, 0.8); yield 0.24; k.play(L, 'sprint'); L.trail = 0.3; k.go(L, X, 0.14, k.eIn); sfx('dash', 1.1, 0.6); yield 0.1; k.cut(L, 'strike', 0.08); k.play(A, 'wk_haul', 0.1); lean(A, -14, 0.1); k.go(A, A.x - d * 16, 0.12, k.eOut); yield 0.08;      // out of reach, hanging in the strap
    k.arc(L, 0, 30, 1); sfx('whoosh_s', 0.9, 0.9); sfx('string', 0.5, 1); yield 0.08; q.cut = 1; q.t = T; sfx('crack', 0.6, 0.9); W.clods(rx, ry, 8, 16); k.shake(1.5); lean(A, -4, 0.2); yield 0.16; k.play(L, 'guard', 0.2, 0, 1); W.clods(X, -100, 3, 12); sfx('stone', 1.5, 0.3); o.look = X; yield 0.22; k.play(L, 'overback', 0.2, 0, 0); sfx('silence', 1, 0.3); yield 0.2;      // a crumb. You look up
    W.clods(X, -112, 60, 44, 0, 60); W.clods(X, -140, 60, 40, 0, 80); sfx('door_burst', 0.6, 0.8); yield 0.34; hit(c, d); st.top = 'p'; k.play(L, 'slam', 0.1, 0, 1); thud(X, 1.1); sfx('stone', 0.4); drive(0.22, k.eOut, function (u) { q.h = 34 * u; }); for (i = 0; i < 5; i++) { W.clods(X, -112, 12, 40, 0, 90); k.puff(X + (i & 1 ? 26 : -26), i & 1 ? 60 : -60, true); k.shake(3); yield 0.05; }
    L.hidden = true; if (box().who === 'p') box().hide = true; yield 0.3; back(A, d, X - d * 44); yield 0.34;                       // it is quiet. He pats it flat
    for (i = 0; i < 2; i++) { k.play(A, 'wk_bow', 0.1, 1, 1); lean(A, 12, 0.08); yield 0.1; q.h -= 3; sfx('land', 0.9 + i * 0.1, 0.5); k.puff(X, 30, false, -q.h); k.shake(1); lean(A, 2, 0.1); k.play(A, 'wk_reach', 0.1); yield 0.13; }
    L.hidden = false; box().hide = false; L.x = L.px = X; L.y = -10; fly(L, d, to - d * 10, 24, 0.36, 'leap'); L.flip = d < 0; sfx('guard_break', 0.8, 0.8); H.stone(S, X, -20, 16, d); W.clods(X, -34, 14, 30, d * 40); k.shake(3); drive(0.3, null, function (u) { q.h = 28 - 14 * u; }); k.play(A, 'wk_haul', 0.14); lean(A, -14, 0.14); yield 0.36; back(A, d, S.mid - d * 46);
    H.ground(L, k); k.play(L, 'crouchland', 0.2, 1, 2); L.skid = 0.2; k.go(L, to, 0.2, k.eOut); thud(L.x, 0.3); drive(0.4, null, function (u) { q.h = 14 * (1 - u); }); if (c.fatal) yield* rise(c, L); else yield 0.42;
  });

  // ================================================================ F: his Feint beats your Guard
  // He hands you your end, politely. You take it. He opens his sleeve. / You stand guard, bent under the box. He lays one sleeve end on your forehead. The weight does the rest.
  add('F', 'give', '', function* (c, A, L, d) {
    var to = dest(d, 18), b = box(), X, y = -34, on = true, hold = true;
    k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'wk_bow', 0.34); k.go(A, L.x - d * 74, 0.24, k.eIO); X = L.x - d * 36; W.move(X, y, d * PI / 2, 0.3, k.eIO); sfx('string', 0.7, 0.6); yield 0.32;      // here, please
    b.who = null; k.play(L, 'catch', 0.2, 0, 1); k.go(L, L.x - d * 3, 0.12); S.fx.front.push(function (g, ox, fy) { var h, e; if (hold) { h = W.hand(A); e = W.at(0, -23); W.rope(g, HUES[0], h[0], h[1], e[0], e[1], 0, ox, fy); } if (on) { h = W.hand(L); e = W.at(0, 23); W.rope(g, HUES[0], h[0], h[1], e[0], e[1], 0, ox, fy); } });
    yield 0.16; sfx('string', 0.5, 0.7); W.move(X, y - 2, d * PI / 2 + d * 0.04, 0.12, k.eIO); k.play(A, 'wk_haul', 0.14); yield 0.16; sfx('silence', 1, 0.4); k.play(A, 'wk_reach', 0.1); lean(A, 2, 0.1); yield 0.12;      // and the sleeve opens
    hold = false; sfx('string', 1.6, 0.8); k.play(L, 'stagger', 0.2, 0, 1); k.go(L, L.x - d * 6, 0.14, k.eIn);
    drive(0.2, k.eIn, function (u) { var th = PI / 2 * (1 - u) + u * -0.35, hx = L.x - d * 8, hy = -30 - 6 * u; put(hx - d * M.sin(th) * 25, hy + M.cos(th) * 25 - 6 * u, d * th); }); yield 0.19; hit(c, d); on = false; dr = []; thud(b.x, 0.5); sfx('clank', 0.5, 0.8); W.toss(-d * 20, -60, d * 3.6); W.strap('p', 34);
    fly(L, d, to - d * 6, 15, 0.3, 'undone'); lean(A, 8, 0.3); yield 0.3; H.ground(L, k); thud(L.x, 0.4); k.play(L, 'slam', 0.2, 2, 3); k.go(L, to, 0.2); yield 0.2; k.play(A, 'wk_bow', 0.3); yield 0.2; back(A, d, S.mid - d * 44); yield* load(c, L);
  }, function* (c, A, L, d, had) {
    if (had !== 'p') { yield* wall(c, A, L, d); return; }
    var to = dest(d, 12), b = box(), X = L.x, i;
    k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'veilwalk'); k.go(A, X - d * 37, 0.44, k.eIO); H.near(S, 1.35); sfx('step', 0.5, 0.5); yield 0.44; k.play(L, 'guard', 0.2, 1, 2); st.top = 'r'; k.play(A, 'wk_reach', 0.3); sfx('string', 1.1, 0.4); yield 0.32;      // very gently
    sfx('tick', 0.6, 1); L.hurt = 0.04; k.halt(L); W.hush = true; k.play(L, 'stagger', 0.5, 0, 1); lean(A, 7, 0.3); yield 0.2; k.play(L, 'sway', 0.5, 0, 1); k.go(L, X + d * 5, 0.34, k.eIn); W.move(X + d * 20, -30, d * 0.5, 0.34, k.eIn); sfx('string', 0.5, 0.8); yield 0.3;
    H.loose(S, 1.1); k.play(L, 'undone', 0.2, 0, 1); k.hop(L, X + d * 22, 6, 0.17, -19); W.move(X + d * 26, -11, d * PI / 2, 0.16, k.eIn); yield 0.16; W.hush = false; hit(c, d); thud(b.x, 0.9); sfx('big_bell', 0.6, 0.4); lean(A, -6, 0.2);
    drive(1.1, null, function (u) { var e = M.sin(u * 17) * 0.16 * (1 - u); put(X + d * 26, -12 - M.abs(e) * 18, d * PI / 2 + e); L.x = L.px = X + d * 23; L.y = W.top(L.x) + 3; L.airborne = true; });      // a beetle on its back
    k.play(L, 'slam', 0.1, 1, 1); k.play(A, 'wk_bow', 0.4); for (i = 0; i < 4; i++) { yield 0.15; k.play(L, 'slam', 0.12, i & 1 ? 3 : 1, i & 1 ? 1 : 2); sfx('stone', 1.4 + i * 0.1, 0.35); } yield 0.16; back(A, d, S.mid - d * 44); yield 0.2; dr = []; W.drag('p', 34); fly(L, d, to + d * 8, 8, 0.24, 'flip'); yield 0.25; H.ground(L, k); sfx('step', 0.8, 0.7);
    if (c.fatal) yield* rise(c, L); else { L.flip = d > 0; k.play(L, 'crouchland', 0.2, 1, 2); yield 0.12; W.give('p'); yield 0.3; }
  });

  // The swing stops a hand before your Guard. You lower it to look. Then the box tips over. / He goes flat into the wall, runs along it over your head, and steps out behind you.
  add('F', 'late', '', function* (c, A, L, d) {
    var to = dest(d, 16), b = box(), X, f;
    k.play(L, 'guard', 0.2, 0, 2); sfx('guard_up', 0.8, 0.6); k.play(A, 'wk_haul', 0.18); lean(A, -14, 0.18); k.go(A, L.x - d * 80, 0.2, k.eIO); yield 0.2; X = L.x; f = X - d * 33;
    k.cut(A, 'strike', 0.24); lean(A, 14, 0.2); sfx('whoosh_s', 0.46, 1); W.swing(A, { d: d, from: PI * 0.95, to: 0.1, r: 40, sec: 0.24, up: 34, then: 'held', ease: k.eIn }); k.play(L, 'guard', 0.2, 1, 2); k.go(L, X + d * 3, 0.24); yield 0.235; lean(A, -8, 0.08); sfx('string', 1.3, 0.8); sfx('silence', 1, 0.6); k.shake(1); H.near(S, 1.35);
    drive(0.5, null, function (u) { tip(f, d, -0.12 * M.cos(u * 14) * (1 - u)); }); yield 0.34; k.play(L, 'stagger', 0.3, 0, 0); yield 0.14; k.play(L, 'idle', 0.2); sfx('step', 1.4, 0.4); k.go(L, X - d * 1, 0.16, k.eIO); yield 0.26;      // it has stopped. Has it
    k.play(A, 'wk_reach', 0.1); W.strap(null); sfx('string', 0.45, 0.6); H.loose(S, 1.1); drive(0.46, function (u) { return u * u * u; }, function (u) { tip(f, d, 0.02 + 1.12 * u); }); sfx('stone', 1.2, 0.3); yield 0.3; k.play(L, 'overback', 0.14, 0, 0); yield 0.155;
    b.front = true; hit(c, d); k.play(L, 'slam', 0.06, 1, 1); thud(L.x, 0.9); sfx('clank', 0.45); dr = []; drive(0.1, null, function (u) { tip(f, d, 1.14 + 0.3 * u); }); k.ring(L.x, -4, 40, 0.3, 0.2, 23, 4); yield 0.34;
    b.front = false; k.play(L, 'slam', 0.2, 2, 3); sfx('shove', 1, 0.5); W.toss(d * 30, -70, d * 1.4); W.strap('p', 34); k.go(L, to, 0.28, k.eOut); L.skid = 0.2; back(A, d, S.mid - d * 44); yield 0.3; yield* load(c, L);
  }, wall);
  function* wall(c, A, L, d) {
    var X = A.x, Y = L.x, x1 = cl(Y + d * 44, 20, 340), q = { u: 0, on: false }, n = 16, to;
    function path(u) { u = cl(u, 0, 1); return [X + (x1 - X) * u, -22 - M.sin(u * PI) * 58 - M.sin(u * 14 + T * 9) * 3]; }
    S.fx.back.push(function (g, ox, fy) { if (!q.on) return; var p = [], i; for (i = 0; i <= n; i++) p.push(path(q.back ? q.u + 0.42 * (1 - i / n) : q.u - 0.42 * (1 - i / n))); stain(g, ox, fy, p, function (u) { return 4 + 12 * M.sin(M.min(1, u * 1.1) * PI * 0.8); }, q.back ? -d : d); });
    k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'wk_low', 0.16, 0, 0); fill(A, 0.5, 0.16, 'in'); sfx('curtain', 1.1, 0.6); yield 0.16; A.hidden = true; q.on = true; sfx('gust', 1.1, 0.8); E.tween(q, 'u', 1.02, 0.56, 'io'); W.clods(X, -50, 5, 20); yield 0.2;
    k.play(L, 'overback', 0.2, 0, 0); W.clods((X + Y) / 2, -78, 6, 30); sfx('stone', 1.6, 0.4); yield 0.2; k.play(L, 'guard', 0.14, 0, 1); W.clods(Y, -70, 5, 20); yield 0.18; A.x = A.px = x1; A.flip = d > 0; A.fill = 0.3; A.hidden = false; q.on = false; k.play(A, 'wk_reach', 0.1, 0, 0); fill(A, 1.08, 0.16); sfx('gust', 1.6, 0.5); yield 0.2;      // he is out again, behind you
    sfx('tick', 0.7, 0.9); H.near(S, 1.3); L.hurt = 0.03; yield 0.16; L.flip = !L.flip; k.play(L, 'stagger', 0.2, 0, 0); yield 0.1; H.loose(S, 1.05); k.cut(A, 'strike', 0.1); lean(A, 14, 0.1); k.go(A, L.x + d * 38, 0.1, k.eIn); yield 0.1; hit(c, -d); sfx('shove', 1); sfx('crack', 1.4, 0.7); k.ring(L.x, -26, 26, 1, 0.18, 23, 3);
    S.go(Y - d * 74); to = cl(S.mid + d * 44, 26, 334); fly(L, -d, to + d * 10, 14, 0.34, 'flung'); lean(A, 0, 0.3); yield 0.34; k.play(A, 'wk_low', 0.14, 0, 0); fill(A, 0.5, 0.14, 'in'); yield* down(L, -d, to, 0.16);
    A.hidden = true; X = S.mid - d * 44; x1 = A.x; q.u = 1; q.back = true; q.on = true; sfx('gust', 1.2, 0.6); E.tween(q, 'u', 0, 0.42, 'io'); k.play(L, c.fatal ? 'slam' : 'rise', 0.3); yield 0.42; q.on = false; A.hidden = false; A.x = A.px = X; A.flip = d < 0; A.fill = 0.4; fill(A, 1, 0.2); k.play(A, 'idle', 0.2); L.flip = d > 0; if (c.fatal) k.play(L, 'slam', 0.1, 4, 4); else k.play(L, 'guard', 0.2, 0, 1); yield 0.2;      // and home, the way he came
  }

  // He pulls the box under your feet and drops on its other end. You see the sky. / He lies down over the hole: it is night in the grave. Then the night comes down.
  add('F', 'seesaw', 'h', function* (c, A, L, d) {
    var to, b = box(), Y = L.x, X = Y - d * 16, a = { v: 0 }, on = false;
    k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'wk_low', 0.2, 0, 1); W.move(A.x + d * 32, -11, d * PI / 2, 0.18, k.eIn); yield 0.18; thud(b.x, 0.3); k.play(A, 'wk_push', 0.1); lean(A, 14, 0.1); W.move(X, -11, d * PI / 2, 0.2, k.eOut); sfx('stone', 0.6, 0.9); k.puff(b.x, d * 60, true); yield 0.08; k.play(L, 'leap', 0.14); k.hop(L, Y, 26, 0.24, -21); sfx('leap', 1.2, 0.6); yield 0.24;      // good: you are up on it
    on = true; drive(9, null, function () { if (on) put(X, -11, d * (PI / 2 + a.v)); }); W.ride(L, d * 16); k.play(L, 'guard', 0.14, 0, 2); sfx('step', 0.8, 0.8); lean(A, 0, 0.1); yield 0.12; k.play(A, 'wk_low', 0.1, 0, 1); fill(A, 0.6, 0.12); yield 0.12; cam.zf = 1; cam.fast = 9; fill(A, 1.12, 0.1); k.play(A, 'wk_up', 0.1); A.trail = 0.4; k.hop(A, X - d * 20, 92, 0.52, -20); sfx('gust', 0.7, 0.8); sfx('leap', 0.6); yield 0.4;
    yield 0.11; H.ground(A, k); A.y = -14; k.play(A, 'land', 0.14, 0, 1); fill(A, 0.7, 0.05); W.strap(null); W.unride(); E.tween(a, 'v', -0.42, 0.05); hit(c, d); sfx('big_bell', 0.6, 0.7); thud(X - d * 20, 1.1); k.play(L, 'flung'); L.airborne = true; L.y = -34; L.trail = 0.5; k.lift(L, -166, 0.5, k.eOut); k.go(L, Y + d * 4, 0.5); sfx('whoosh_s', 1.4, 0.9); o.look = L.x; k.lift(A, 0, 0.12); yield 0.3;
    fill(A, 1, 0.2); k.play(A, 'wk_haul', 0.2); k.go(A, S.mid - d * 48, 0.4, k.eIO); yield 0.22; sfx('silence', 1, 0.6); k.play(L, 'undone', 0.5, 0, 2); k.lift(L, -172, 0.3); on = false; W.move(Y + d * 4, -11, d * PI / 2, 0.3, k.eIO); yield 0.34;      // sky, and their shoes
    L.sink = true; k.lift(L, -22, 0.36, k.eIn); sfx('whoosh_f', 0.6, 0.8); yield 0.36; L.sink = false; H.ground(L, k); L.y = -22; L.airborne = true; tap(L, -26, d, true); k.play(L, 'slam', 0.05, 1, 1); thud(b.x, 1.2); sfx('guard_break', 0.5); k.ring(b.x, -10, 60, 0.3, 0.26, 23, 5); H.stone(S, b.x, -10, 16, d); H.stone(S, b.x, -10, 16, -d); o.look = null; yield 0.2;
    to = dest(d, 20); k.play(L, 'slam', 0.24, 2, 3); k.hop(L, to, 12, 0.26); W.drag('p', 34); yield 0.27; H.ground(L, k); thud(L.x, 0.3); back(A, d, S.mid - d * 44); yield 0.1; yield* load(c, L);
  }, function* (c, A, L, d) {
    var to = dest(d, 20), q = { k: 0, x: 180, y: W.TOP - 2, drop: 0 }, i, sh = o.shut, K = R.Grit.kit;      // the hole is where it is: x 180
    S.fx.front.push(function (g, ox, fy) {                             // the dress, as wide as the grave is open, with the mask looking down out of the middle
      if (q.k < 0.02) return; var m = HUES[0], x, y, e, w = 48 * q.k, u, b = R.Grit.beat() % 3, i;
      for (x = -w; x <= w; x++) { u = x / w; y = q.y + (1 - u * u) * 12 * q.k + q.drop * (1 - u * u * 0.5) + M.sin(x * 0.16 + T * 6) * 2.4; e = 10 + 13 * K.big(x + 80 | 0, 3 + b, 7) + q.drop * 0.2; bar(g, m[0], q.x + x - ox, fy + y - 12, 1.5, 12 + e); if (R.Grit.h(x | 0, b, 12) > 0.62) bar(g, m[3], q.x + x - ox, fy + y + e * R.Grit.h(x | 0, 2, 13) - 3, 1, 4); if (R.Grit.h(x | 0, b, 14) > 0.3) bar(g, m[4], q.x + x - ox, fy + y + e - 0.5, 1, 1); }
      for (i = 0; i < 26; i++) bar(g, RED[i & 3 ? 4 : 2], q.x - ox - 13 + i, fy + q.y + 12 * q.k + q.drop + 6 + M.sin(i * 0.5 + T * 7) * 2, 2, 3); mask(g, q.x - ox, fy + q.y + 12 * q.k + q.drop + 15, M.sin(T * 3) * 1.2, m);
    });
    k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'wk_low', 0.16, 0, 1); fill(A, 0.6, 0.16); yield 0.18; cam.zf = 1; cam.fast = 9; k.play(A, 'wk_up', 0.08); fill(A, 1.14, 0.1); A.trail = 0.4; k.go(A, 180, 0.3, k.eIO); k.lift(A, -106, 0.3, k.eOut); sfx('gust', 0.6, 0.9); sfx('leap', 0.6, 0.8); o.look = 180; cam.hold = (L.x + 180) / 2; yield 0.24;
    E.tween(q, 'k', 1, 0.24, 'out'); E.tween(o, 'shut', 1, 0.34, 'io'); sfx('curtain', 0.6, 1); yield 0.06; A.hidden = true; k.play(L, 'overback', 0.24, 0, 0); yield 0.2; sfx('lamp_off', 0.7, 0.7); sfx('hunt_silence', 1, 0.6); yield 0.26;      // night
    k.play(L, 'guard', 0.2, 0, 2); for (i = 0; i < 2; i++) { L.flip = !L.flip; sfx('step', 1.2 - i * 0.2, 0.5); k.go(L, L.x + (i ? -5 : 5), 0.14); yield 0.2; } sfx('hunt_breath', 0.6, 0.7); yield 0.1;
    E.tween(q, 'drop', 86, 0.21, 'in'); E.tween(q, 'x', L.x, 0.2, 'in'); sfx('whoosh_s', 0.4, 1); yield 0.215; hit(c, d); thud(L.x, 1.1); sfx('seal', 0.5); k.ring(L.x, -10, 80, 0.4, 0.28, 23, 5); E.tween(o, 'shut', sh, 0.14, 'out'); k.play(L, 'slam', 0.06, 1, 1); q.y = -40; q.drop = 0; E.tween(q, 'k', 0.7, 0.1); E.tween(q, 'y', -22, 0.12, 'out'); for (i = 0; i < 8; i++) k.puff(L.x + (i & 1 ? 1 : -1) * (12 + i * 6), (i & 1 ? 1 : -1) * 80, true); yield 0.3;      // all of it
    A.hidden = false; H.ground(A, k); A.x = A.px = L.x - d * 6; A.fill = 0.08; q.k = 0; cam.hold = null; k.play(A, 'stand', 0.2); fill(A, 0.12, 0.2); yield 0.12; k.go(A, S.mid - d * 46, 0.4, k.eIO); k.play(L, 'slam', 0.2, 2, 3); k.go(L, to, 0.3, k.eOut); L.skid = 0.2; yield 0.36; fill(A, 1.1, 0.3); sfx('gust', 1.2, 0.5); o.look = null; yield 0.16; back(A, d, S.mid - d * 44); yield* rise(c, L);
  });

  // ================================================================ three more for when the box is yours
  // He treads on the end of your strap. You run out, stop in the air, and lie under your own box.
  add('S', 'heel', '', null, function* (c, A, L, d) {
    var to = dest(d, 14), q = { on: false, x: 0 }, i, X;
    S.fx.back.push(function (g, ox, fy) { if (!q.on) return; var n = W.neck(L), u = M.abs(L.x - q.x); W.rope(g, HUES[0], q.x, -1, n[0] + d * 3, n[1], cl(62 - u, 0, 12), ox, fy); });
    k.play(L, 'tell_F', 0.16, 0, 3); k.play(A, 'wk_low', 0.18, 0, 0); k.go(A, L.x - d * 40, 0.2, k.eIO); yield 0.17; k.cut(L, 'thrust', 0.1); k.go(L, L.x - d * 8, 0.1); lean(A, -14, 0.08); sfx('whoosh_f', 1, 0.6); yield 0.11; q.x = A.x + d * 11; q.on = true; lean(A, 6, 0.06); k.play(A, 'wk_push', 0.06); sfx('land', 0.6, 0.9); k.puff(q.x, 0, true); k.shake(1.6); yield 0.09;      // there
    k.play(L, 'dash', 0.1); L.flip = d < 0; L.trail = 0.2; X = q.x + d * 66; k.go(L, X, 0.24, k.eIn); sfx('dash', 1.3, 0.6); for (i = 0; i < 2; i++) { sfx('step', 1.3 + i * 0.1, 0.6); yield 0.115; }
    sfx('string', 1.6, 1); sfx('yank', 0.9, 0.9); k.shake(2); k.play(L, 'undone', 0.18, 0, 1); k.hop(L, X - d * 10, 20, 0.24, -14); W.move(X - d * 16, -50, -d * 1, 0.13, k.eOut); lean(A, 10, 0.1); k.puff(q.x, d * 40, false); yield 0.13; b0(L, X, d); yield 0.11;
    hit(c, -d); L.flip = d < 0; k.play(L, 'slam', 0.06, 1, 1); thud(X - d * 10, 1); sfx('stone', 0.5); sfx('clank', 0.44, 0.8); box().front = true; yield 0.26; box().front = false;
    q.on = false; k.play(A, 'wk_haul', 0.14); lean(A, -18, 0.14); W.strap('p', 34); sfx('string', 0.5, 0.8); L.flip = d > 0; k.play(L, 'slam', 0.2, 3, 3); W.kick(d * 50, -60, d * 1.6); yield 0.12; k.go(L, to, 0.22, k.eOut); L.skid = 0.2; yield 0.18; back(A, d, S.mid - d * 44); yield* load(c, L);
  });
  function b0(L, X, d) { W.move(X - d * 10, -22, -d * PI / 2, 0.11, k.eIn); }

  // Round the middle, and over backwards: your box stands on its head in the floor, and you in it. And because it was so good, back again the other way.
  add('G', 'arch', '', null, function* (c, A, L, d) {
    var to = dest(d, 26), q = { u: 0, on: false, x: 0 }, i, e;
    drive(9, null, function () { if (!q.on) return; var a = q.u * PI; L.x = L.px = q.x + d * M.cos(a) * 25; L.y = -7 - M.sin(a) * 46; L.airborne = true; L.flip = d > 0; box().x = L.x + d * 13 * M.cos(a); box().y = L.y - 24 - 12 * M.sin(a); box().a = -d * a * 1.02; box().mode = 'held'; box().job = null; box().front = q.u > 0.3 && q.u < 0.75; });
    k.play(L, 'dash', 0.1); L.trail = 0.2; k.go(L, A.x + d * 46, 0.16, k.eIn); k.play(A, 'guard', 0.14, 0, 2); yield 0.12; k.cut(L, 'strike', 0.11); k.go(L, A.x + d * 27, 0.12, k.eIn); yield 0.06; k.play(A, 'wk_low', 0.08); lean(A, 4, 0.08); sfx('whoosh_s', 1.1, 0.7); yield 0.08;      // under it, both sleeves round you
    q.x = A.x; q.on = true; sfx('curtain', 0.9, 0.8); sfx('lock', 0.8, 0.7); k.play(L, 'caught', 0.3, 0, 2); k.hold(0.05); L.hurt = 0.04; yield 0.1; k.play(A, 'wk_up', 0.16); lean(A, -26, 0.24); sfx('yank', 0.5); E.tween(q, 'u', 0.5, 0.15, 'out'); W.gasp(0.5); yield 0.15; E.tween(q, 'u', 1, 0.12, 'in'); sfx('whoosh_s', 0.5, 0.9); yield 0.12;
    e = q.x - d * 25; tap(L, -10, -d, true); thud(e, 1); sfx('stone', 0.45); W.move(e - d * 9, -25, PI, 0.03); k.play(L, 'slam', 0.1, 1, 2); H.near(S, 1.3); yield 0.27;      // it is quiet for as long as it takes to be ashamed
    sfx('string', 0.6, 0.8); sfx('hunt_breath', 0.8, 0.5); lean(A, -16, 0.1); H.loose(S, 1); yield 0.08; q.u = 1; E.tween(q, 'u', 0.5, 0.17, 'out'); k.play(L, 'undone', 0.3, 0, 2); k.play(A, 'wk_haul', 0.1); yield 0.17; lean(A, 30, 0.1); k.play(A, 'wk_low', 0.1); E.tween(q, 'u', 0.06, 0.1, 'in'); sfx('whoosh_s', 0.45, 1); yield 0.1;
    q.on = false; hit(c, d); W.move(L.x + d * 8, -12, d * PI / 2, 0.04, k.eIn); L.y = -20; L.airborne = true; k.play(L, 'slam', 0.05, 1, 1); thud(L.x, 1.2); sfx('door_burst', 0.8, 0.8); H.stone(S, L.x, -4, 12, d); k.ring(L.x, -4, 50, 0.3, 0.22, 23, 4); yield 0.2;
    lean(A, 0, 0.3); k.hop(L, to, 9, 0.24); k.play(L, 'slam', 0.24, 2, 3); W.strap('p', 34); W.kick(d * 60, -40, 0); yield 0.25; H.ground(L, k); back(A, d, S.mid - d * 44); yield* load(c, L);
  });

  // He bows. You know what is proper, and bow too. The box on your back goes on.
  add('F', 'bow', '', null, function* (c, A, L, d) {
    var to = dest(d, 12), X, b = box();
    k.play(L, 'guard', 0.16, 0, 2); k.go(A, L.x - d * 58, 0.2, k.eIO); k.play(A, 'stand', 0.2); yield 0.2; H.near(S, 1.35); k.play(A, 'wk_bow', 0.34); lean(A, 5, 0.3); sfx('curtain', 0.9, 0.5); sfx('silence', 1, 0.5); yield 0.38; o.look = null; k.play(L, 'stand', 0.12); sfx('sheathe', 1, 0.4); yield 0.16;
    k.play(L, 'low', 0.3, 0, 0); X = L.x; sfx('step', 1, 0.4); W.move(X + d * 2, -40, -d * 0.5, 0.26, k.eIn); sfx('string', 0.9, 0.7); yield 0.24; lean(A, 14, 0.12); k.play(L, 'overback', 0.1, 0, 0); W.move(X - d * 12, -38, -d * 1.4, 0.11, k.eIn); sfx('stone', 1.3, 0.4); yield 0.1; H.loose(S, 1.15); k.play(L, 'undone', 0.12, 0, 1); k.hop(L, X - d * 10, 12, 0.13, -4); b.front = true; W.move(X - d * 14, -16, -d * 1.72, 0.11, k.eIn); yield 0.11;
    hit(c, -d); L.flip = d < 0; k.play(L, 'slam', 0.05, 1, 1); thud(X - d * 12, 1.1); sfx('big_bell', 0.8, 0.5); sfx('clank', 0.5, 0.8); k.ring(X - d * 12, -4, 44, 0.3, 0.2, 23, 4); lean(A, -4, 0.1); W.gasp(0.3); yield 0.3;
    k.play(A, 'wk_bow', 0.1, 1, 1); lean(A, 12, 0.1); yield 0.12; sfx('stone', 1.4, 0.7); sfx('land', 1.5, 0.5); W.move(X - d * 14, -14, -d * 1.6, 0.04); lean(A, 3, 0.1); yield 0.16;      // he pats the lid
    k.play(A, 'wk_push', 0.1); lean(A, 10, 0.08); yield 0.06; sfx('shove', 1.1, 0.7); b.front = false; W.strap('p', 40); b.mode = 'free'; W.kick(d * 150, -120, d * 4); L.flip = d > 0; k.play(L, 'slam', 0.2, 2, 3); k.go(L, to, 0.26, k.eOut); L.skid = 0.24; yield 0.26; back(A, d, S.mid - d * 44); yield* load(c, L);
  });

  // ================================================================ the ties. P = you, V = he, d from you to him; the box stays with whom it was
  // now and then a tie has a winner: he keeps his feet, the other is the one who is hit
  function meet(c, P, V, d) { if (c.won) { hit(c, c.won === 'p' ? d : -d); return; } c.fire(); P.hurt = V.hurt = 0.08; k.hold(0.08); k.shake(4); }
  function part(c, P, V, d, m, h) { [P, V].forEach(function (a) { var s = a === P ? -d : d; a.flip = s > 0; if (c.won && (c.won === 'p') === (a === P)) { k.play(a, a === V ? 'wk_haul' : 'skid', 0.3); k.go(a, m + s * 44, 0.36, k.eOut); a.skid = 0.3; } else { k.play(a, 'launch', 0.3); k.hop(a, m + s * 50, h, 0.38); a.trail = 0.2; } }); }
  // Box against blade: it spins on its corner between the two of you. Both wait for it. It falls flat.
  add('SS', 'spin', '', function* (c, A, L, d0, had) {
    var P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, m = (P.x + V.x) / 2, b = box(), q = { a: 0, w: 26, on: true }, i, s = had === 'p' ? -d : d;
    k.play(P, 'tell_S', 0.2, 0, 3); k.play(V, 'wk_haul', 0.2); lean(V, -10, 0.2); k.go(P, m - d * 58, 0.2); k.go(V, m + d * 62, 0.2); cam.hold = m; cam.zf = 1.02; if (had) W.move(m + s * 74, -30, 0, 0.2); sfx('string', 0.6, 0.7); yield 0.22;
    k.cut(P, 'strike', 0.12); k.cut(V, 'strike', 0.12); lean(V, 14, 0.12); k.go(P, m - d * 34, 0.12, k.eIn); k.go(V, m + d * 40, 0.12, k.eIn); W.move(m, -34, -s * 1.9, 0.12, k.eIn); sfx('whoosh_s', 0.6, 0.9); yield 0.12;
    b.front = true; H.clang(S, m, -34, 1); sfx('clank', 0.5); sfx('stone', 0.7, 0.7); H.stone(S, m, -30, 10, d); b.who = null; drive(9, null, function (u, dt) { if (!q.on) return; q.a += q.w * dt; var e = 0.12 + 0.5 * M.pow(M.max(0, 1 - q.w / 26), 2); tip(m - 6 * M.cos(q.a), M.cos(q.a) > 0 ? 1 : -1, M.abs(M.cos(q.a)) * e); });
    k.play(P, 'guard', 0.2, 0, 2); k.play(V, 'idle', 0.2); k.go(P, m - d * 40, 0.2); k.go(V, m + d * 44, 0.2); lean(V, 6, 0.2); E.tween(q, 'w', 7, 0.9, 'out'); for (i = 0; i < 5; i++) { sfx('stone', 1.6 - i * 0.12, 0.45); k.puff(m, i & 1 ? 40 : -40, false); yield 0.12 + i * 0.03; }      // round, and round, and slower
    q.on = false; W.move(m + s * 20, -11, s * PI / 2, 0.17, k.eIn); yield 0.16; b.front = false; meet(c, P, V, d); thud(m, 1.1); sfx('big_bell', 0.6, 0.5); for (i = -3; i <= 3; i++) if (i) k.puff(m + i * 12, i * 40, true); part(c, P, V, d, m, 13); cam.hold = null; yield 0.42; k.play(P, 'land', 0.2); back(V, -d); if (had) W.give(had); yield 0.3;
  });
  // Both hold one end and lean back. The box hangs level between you, higher the more you pull, until the strap slips.
  add('GG', 'hang', '', function* (c, A, L, d0, had) {
    var P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, m = (P.x + V.x) / 2, b = box(), q = { y: -12, on: true, t: 0 }, i;
    S.fx.front.push(function (g, ox, fy) { if (!q.t) return; var h = W.hand(V), e = W.at(0, d * 23), f = W.at(0, -d * 23); W.rope(g, HUES[0], h[0], h[1], e[0], e[1], 0, ox, fy); h = W.hand(P); W.rope(g, HUES[0], h[0], h[1], f[0], f[1], 0, ox, fy); });
    k.play(P, 'guard', 0.2, 0, 2); k.play(V, 'guard', 0.2, 0, 2); k.go(P, m - d * 46, 0.24, k.eIO); k.go(V, m + d * 50, 0.24, k.eIO); W.move(m, -12, PI / 2, 0.24, k.eIn); yield 0.24; thud(m, 0.4); b.who = null; q.t = 1; k.play(P, 'heave', 0.2, 0, 0); k.play(V, 'wk_push', 0.2); sfx('string', 0.5, 0.7); yield 0.22;
    drive(9, null, function () { if (q.on) put(m + M.sin(T * 3.1) * 2, q.y + M.sin(T * 5) * 0.8, PI / 2 + M.sin(T * 4.3) * 0.05); }); cam.zf = 1.02; cam.fast = 6; cam.hold = m + d * 14; k.play(P, 'skid'); k.play(V, 'wk_haul', 0.24); lean(V, -11, 0.5); k.go(P, m - d * 52, 0.6, k.eOut); k.go(V, m + d * 52, 0.6, k.eOut); E.tween(q, 'y', -40, 0.66, 'out');
    for (i = 0; i < 4; i++) { sfx('string', 0.56 + i * 0.13, 0.7); k.puff(P.x, d * 20, false); k.shake(0.6 + i * 0.3); yield 0.17; } sfx('silence', 1, 0.6); o.look = m; yield 0.42; sfx('string', 1.2, 0.5); q.y -= 2; yield 0.16;      // whoever lets go first
    q.on = false; W.drop(); b.vy = 60; sfx('string', 1.9, 1); q.t = 0; yield 0.21; meet(c, P, V, d); thud(m, 1.2); sfx('big_bell', 0.5, 0.6); k.ring(m, -2, 70, 0.22, 0.28, 23, 4); part(c, P, V, d, m, 9); lean(V, 0, 0.2); o.look = null; cam.hold = null; yield 0.4; H.ground(P, k); H.ground(V, k); k.play(P, 'slam', 0.12, 3, 3); k.play(V, 'wk_bow', 0.2); fill(V, 0.6, 0.12); yield 0.18; k.play(P, 'rise', 0.26); back(V, -d); if (had) W.give(had); yield 0.32;
  });
  // Both hide behind the same box, and look round it on the same side.
  add('FF', 'behind', '', function* (c, A, L, d0, had) {
    var P = S.P, V = S.V, d = V.x > P.x ? 1 : -1, m = (P.x + V.x) / 2, b = box(), s = had === 'p' ? -d : d;
    k.play(P, 'tell_F', 0.2, 0, 3); k.play(V, 'tell_F', 0.2, 0, 3); W.move(m, -25, 0, 0.26, k.eIO); yield 0.26; b.who = null; thud(m, 0.4); b.front = true; H.near(S, 1.3, m); k.play(P, 'walk'); k.play(V, 'veilwalk'); k.go(P, m - d * 17, 0.26, k.eIO); k.go(V, m + d * 15, 0.26, k.eIO); sfx('step', 1, 0.5); yield 0.28; k.play(P, 'guard', 0.2, 0, 1); k.play(V, 'idle', 0.2); fill(V, 0.74, 0.2); yield 0.24;      // nobody here
    sfx('tick', 0.8, 0.8); k.go(P, m - d * 27, 0.16); yield 0.2; k.go(P, m - d * 15, 0.12); k.go(V, m + d * 27, 0.16); lean(V, 5, 0.1); fill(V, 1, 0.16); yield 0.2; k.go(V, m + d * 13, 0.12); fill(V, 0.74, 0.12); sfx('tick', 0.7, 0.8); yield 0.24;      // you look: nobody. He looks: nobody
    H.loose(S, 1.15); k.go(P, m - d * 13, 0.1, k.eIO); k.go(V, m + d * 14, 0.1, k.eIO); fill(V, 1.06, 0.1); st.top = 'p'; b.front = false; k.play(P, 'overback', 0.1, 0, 0); yield 0.2; sfx('mask_off', 0.9, 0.7); meet(c, P, V, d); k.ring(m, -34, 26, 1, 0.18, 23, 3); sfx('shove', 0.9, 0.7); part(c, P, V, d, m, 16); yield 0.24; k.play(V, 'idle', 0.2); fill(V, 1, 0.2);      // both look round the same side
    W.toss(s * 34, -20, s * 1.8); yield 0.22; H.ground(P, k); k.play(P, 'land', 0.2); back(V, -d); yield 0.34; if (had) W.give(had); yield 0.3;
  });

  // ================================================================ how you lose
  // He stands the box over you and shuts it. Three knocks, and they are yours. Then the light lifts HIM out, and they fill the grave.
  F.on('wake', {
    lost: function* (s) {
      lend(s); var P = S.P, V = S.V, b = box(), d = P.x > V.x ? 1 : -1, X = cl(P.x, 60, 300), i, e0 = st.each, fr = st.front, up = false, he = 0, a0 = d > 0 ? 0 : PI, C = 180;
      S.busy = true; S.pace = null; k.halt(P); k.halt(V); P.free = V.free = true; P.y = V.y = 0; P.airborne = V.airborne = false; V.fill = 1; V.lean = 0; W.hush = false; P.trail = V.trail = 0; cam.fast = 4; cam.zf = 1.18; cam.hold = X - d * 14; st.each = function (dt) { if (e0) e0(dt); step(dt); };
      st.front = function (g, ox, fy) { if (up) { var n = W.neck(V); W.rope(g, HUES[0], n[0] - 5, n[1] - 1, C - 8, -260, 0, ox, fy, true); W.rope(g, HUES[0], n[0] + 5, n[1] - 1, C + 8, -260, 0, ox, fy, true); } heap(g, ox, fy, X, he); if (fr) fr(g, ox, fy); };
      k.play(P, 'slam', 0.1, 4, 4); P.flip = d > 0; k.go(P, X, 0.3, k.eIO); k.play(V, 'veilwalk'); V.flip = d < 0; k.go(V, X - d * 40, 0.6, k.eIO); if (b.who !== 'r') W.strap('r', 60); sfx('string', 0.6, 0.6); sfx('step', 0.4, 0.6); yield 0.14;
      W.move(X - d * 20, -46, d * 0.3, 0.4, k.eIO); k.play(V, 'wk_haul', 0.3); lean(V, -14, 0.3); sfx('string', 0.44, 0.9); yield 0.4; k.play(P, 'kneel', 0.3); W.open(1, 0.3); sfx('stone', 0.6, 0.7); yield 0.34;      // you are still trying to get up
      lean(V, 14, 0.2); k.play(V, 'wk_push', 0.2); b.front = true; W.move(X, -26, a0, 0.24, k.eIn); yield 0.2; P.hidden = true; thud(X, 0.8); W.open(0, 0.12); yield 0.12; b.front = false; sfx('door_burst', 0.6, 0.9); sfx('big_bell', 0.45, 0.6); k.hold(0.1); k.shake(4); b.who = null; lean(V, 0, 0.3); k.play(V, 'idle', 0.3); cam.fast = 5; yield 0.16; cam.zf = 1.55; cam.hold = X - d * 12; o.look = X; yield 0.2;
      for (i = 0; i < 3; i++) { sfx('land', 0.55 - i * 0.04, 0.9); sfx('clank', 0.36, 0.6); k.shake(1.5 + i); W.move(X + (i & 1 ? 3 : -3), -26.5, a0 + (i & 1 ? 0.09 : -0.09), 0.04); k.puff(X, i & 1 ? 36 : -36, true); W.clods(X, -80, 2 + i * 2, 40); lean(V, i ? 6 : -7, 0.08); yield 0.05; W.move(X, -25, a0, 0.07, k.eIn); yield 0.09; sfx('stone', 1.2, 0.4); lean(V, 9, 0.2); yield i === 2 ? 0.1 : 0.14; }      // yours. The first one makes him start; then he listens
      k.play(V, 'wk_reach', 0.16); k.go(V, X - d * 30, 0.2, k.eIO); lean(V, 5, 0.2); yield 0.2; sfx('tick', 0.5, 0.8); sfx('silence', 1, 0.5); W.move(X, -25, a0, 0); yield 0.34;      // his sleeve lies down on the lid, and it is quiet
      if (M.abs(X - C) < 30) C = X < 180 ? 208 : 152; cam.zf = 1; cam.hold = (X + C) / 2; cam.fast = 3; V.flip = C < V.x; k.play(V, 'veilwalk'); i = cl(M.abs(C - V.x) / 90, 0.3, 0.9); k.go(V, C, i, k.eIO); yield i; k.play(V, 'idle', 0.3); o.look = C; up = true; sfx('string', 0.7, 0.8); fill(V, 1.08, 0.3); yield 0.3;
      k.play(V, 'wk_up', 0.4, 0, 0); k.lift(V, -250, 1.5, k.eIO); sfx('gust', 0.7, 0.7); o.pour = { x: X, k: 0.5 }; E.tween(o, 'earth', 1, 2.2, 'io'); yield 0.6; sfx('string', 0.5, 0.6); o.pour.k = 1; sfx('stone', 0.5, 0.6); drive(1.6, null, function (u) { put(X, -25 + 3 * u, a0 + 0.07 * u); he = 43 * u * (2 - u); if (M.random() < 0.3) W.clods(X + (M.random() - 0.5) * 90, -108, 3, 30); }); yield 0.5;
      E.tween(o, 'shut', 1, 1, 'io'); yield 0.45; o.mourn = 0; V.hidden = true; up = false; sfx('stone', 0.4, 0.8); yield 0.35; sfx('land', 0.5, 0.35); k.shake(0.8); yield 0.5;      // one more, quieter
      st.each = e0 || null; st.front = function (g, ox, fy) { if (o.shut > 0.5) heap(g, ox, fy, X, he); if (fr) fr(g, ox, fy); }; o.pour = null;      // the earth stays until the dark has gone
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
