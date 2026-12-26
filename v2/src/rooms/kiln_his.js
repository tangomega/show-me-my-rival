// SHOW ME MY RIVAL 2.0 - the Kiln: the blows HE lands, the three ties, and how you lose. The place and its helpers: kiln_place.js; the stage's words: v2/show/scenes/_stage7.js.
// The hammer moves first and drags him after it; heavy, then nothing. You (P) stand left of the anvil, he (V) right of it, and every move ends so. The sentence above a move says what it is.
// Grown out of src/beats/kiln_his.js. What each blow leaves behind: scars, blades in the floor, coals, a hot anvil (S.o).
(function (R) {
  'use strict';
  if (!R.Fort || !R.Art.smithHead7) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, ROOM = null, X = 90, TOP = 15, G = R.Rig7, Q = R.Pal.R7, INK = Q.night[0], E = Q.ember, BN = Q.bone, ST = Q.steel;
  var S, k, P, V, o, acts = [], COAL = [];                           // the move that is on: stage, kit, you, him, the room's options; what runs beside it; coals in the air
  function sfx(n, p, v) { H.sfx(n, p, v); }
  function rnd(a, b) { return a + M.random() * (b - a); }
  function lend(s) { S = s; ROOM = R.KilnRoom; k = s.kit; P = s.P; V = s.V; o = s.o; acts = []; COAL = []; }
  function run(dt) { for (var i = acts.length - 1; i >= 0; i--) if (acts[i] && acts[i](dt) === false) acts.splice(i, 1); coals(dt); if (R.Kiln7) R.Kiln7.fly(dt); }
  function tw(q, key, v, sec, e) { R.Engine.tween(q, key, v, sec, e || 'io'); }

  // ---------------------------------------------------------------- bodies of this file. l: 0 = the sword is not in the hand
  (function () {
    function clip(n, dur, q, yours) { q.quiet = true; G.clip(n, dur, q); G.POSE.player[n] = yours; G.POSE.rival[n] = G.POSE.rival.stand.slice(0, 1); }
    // folded over a thing that pushes him backwards
    clip('kh_over', [60, 70, 70], { loop: true, loopFrom: 1, fast: 0.03 }, [
      { h: [-4, 13], n: [5, 17], b: -2.6, f: [3, 3], g: [-3, 0], a: [13, 15], s: -20, o: [14, 17], fg: 1, r: -30 },
      { h: [-5, 13.4], n: [5, 16], b: -3.2, f: [-7, 4], g: [-12, 1], a: [14, 13], s: -8, o: [13, 16], fg: 1, r: -38 },
      { h: [-5, 13], n: [5, 16.2], b: -3, f: [-10, 1], g: [-6, 5], a: [14, 14], s: -14, o: [12, 17], fg: 1, r: -26 }]);
    // on his knees with an empty hand out; struck; lower; flat
    clip('kh_empty', [240, 90, 300, 90, 340, 90, 400], { fast: 0.06 }, [
      { h: [-6, 7], n: [1.6, 15.4], b: -1, f: [-3, 0], g: [-14, 0], a: [13, 13], l: 0, o: [3, 6], fg: 1, r: 6 },
      { h: [-7, 6.4], n: [-3, 15], b: 1.6, f: [-2, 0], g: [-14, 0], a: [8, 20], l: 0, o: [-8, 17], fg: 1, r: 26 },
      { h: [-6, 6], n: [2.6, 12], b: -2.4, f: [-10, 0], g: [-14, 0], a: [9.6, 1.4], l: 0, o: [4, 1.4], fg: 1, r: -4 },
      { h: [-7, 6], n: [-1, 13.6], b: 0.6, f: [-10, 0], g: [-14, 0], a: [6, 13], l: 0, o: [-6, 12], fg: 1, r: 24 },
      { h: [-6, 5], n: [4, 8.6], b: -3, f: [-12, 0], g: [-15, 0], a: [11, 1.2], l: 0, o: [6, 1.2], fg: 1, r: -8 },
      { h: [-6, 5], n: [3, 10.6], b: -1.4, f: [-13, 0], g: [-16, 0], a: [9, 6], l: 0, o: [2, 5], fg: 1, r: 20 },
      { h: [-7, 3], n: [4.4, 3.8], b: -1, f: [-16, 0], g: [-19, 0], a: [13.6, 1], l: 0, o: [9, 1], fg: 1, r: -10 }]);
  })();

  // ---------------------------------------------------------------- drawn by hand, in the size the eye shows now and in the ink of the room
  var BUF = document.createElement('canvas'), BG, BD, BU, BS = 220; BUF.width = BUF.height = BS;
  function dens() { var q = R.Lens7.state(); return q.gl && !q.dead && q.sw > 0 ? 180 / q.sw : 1; }
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  // f(u, v, n) -> a colour or 0. u right, v up, in units from the middle; r how far it reaches; n a rough number 0..1 that changes 6 times a second
  function plot(g, x, y, r, f) {
    var d = M.min(2, dens()), n = M.min(BS, M.ceil(r * 2 * d)), i, j, c, h = n / 2, z = R.Grit.beat() % 3 * 41, W = R.Grit.fine; if (!BG) { BG = BUF.getContext('2d'); BD = BG.createImageData(BS, BS); BU = new Uint32Array(BD.data.buffer); }
    for (j = 0; j < n; j++) for (i = 0; i < n; i++) { c = f((i + 0.5 - h) / d, (h - j - 0.5) / d, W[((j + z) & 127) * 128 + (i & 127)] / 256); BU[j * BS + i] = c ? abgr(c) : 0; }
    BG.putImageData(BD, 0, 0, 0, 0, n, n); g.imageSmoothingEnabled = false; g.drawImage(BUF, 0, 0, n, n, M.round((x - r) * d) / d, M.round((y - r) * d) / d, n / d, n / d);
  }
  // his hammer by itself: x, y the middle of its head, a the way from the butt to the head (0 right, PI / 2 up), up: which side is hot
  var IRON = { on: false, x: 0, y: 0, a: 0 };
  function iron(g, ox, fy) {
    if (!IRON.on) return; var c = M.cos(IRON.a), s = M.sin(IRON.a);
    plot(g, IRON.x - ox, fy + IRON.y, 40, function (x, y, n) {
      var u = x * c + y * s, v = -x * s + y * c, t;
      if (M.abs(u) < 7.6 && v > -12 && v < 12) { t = M.abs(v); if (M.abs(u) > 6.6 || t > 11) return INK; if (v < -5.6 && o.hot.r.S) return v < -8 ? E[4] : E[3]; return t > 7.4 && t < 9 ? INK : n < 0.05 ? INK : v > 9 || u > 3 ? BN[4] : BN[3]; }
      if (u > -38 && u < -7 && M.abs(v) < 2.4) return M.abs(v) > 1.4 ? INK : v > 0.2 ? (n < 0.25 ? INK : BN[2]) : INK; return 0;
    });
  }
  function letGo(x, y, a) { R.Art.smithBare7 = true; IRON.on = true; IRON.x = x; IRON.y = y; IRON.a = a; if (S.fx && S.fx.front.indexOf(iron) < 0) S.fx.front.push(iron); }
  function takeUp() { R.Art.smithBare7 = false; IRON.on = false; }
  // coals that fly: they lie where they fall until the move is over; the room has its own that stay (S.o.coals)
  function coal(x, y, vx, vy, s) { COAL.push({ x: x, y: y, vx: vx, vy: vy, s: s || rnd(1.6, 3.6), t: 0, i: COAL.length }); }
  function coals(dt) { for (var i = 0; i < COAL.length; i++) { var q = COAL[i]; q.t += dt; if (q.y >= 0 && q.vy >= 0) continue; q.vy += 430 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > 0) { q.y = 0; if (q.vy > 70) { q.vy *= -0.32; q.vx *= 0.5; q.y = -0.1; } else q.vy = q.vx = 0; } } }
  function drawCoals(g, ox, fy) {
    var d = dens(), i, q, s, x, y, n = R.Grit.beat(); function b(c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * d) / d, M.round(y * d) / d, M.max(1, M.round(w * d)) / d, M.max(1, M.round(h * d)) / d); }
    for (i = 0; i < COAL.length; i++) { q = COAL[i]; s = q.s * (q.t > 0.9 ? M.max(0.3, 1.6 - q.t * 0.7) : 1); x = q.x - ox; y = fy + q.y - s; b(INK, x - s / 2 - 1, y - 1, s + 2, s + 1.6); b(E[q.t < 0.35 ? 4 : R.Grit.h(i, n, 9) > 0.5 ? 3 : 2], x - s / 2, y, s, s); if (q.vy < 0 || q.y < 0) { b(E[3], x - q.vx * 0.02, y - q.vy * 0.02, 1, 1); b(E[2], x - q.vx * 0.035, y - q.vy * 0.035, 1, 1); } else b(INK, x - s * 0.3, y + s * 0.4, s * 0.6, 1); }
  }

  // the anvil once more, for where there is no fire behind it: away from its place it keeps a pale edge
  function block(g, ox, fy) {
    var a = o.anvil, c, s; if (M.abs(a.x - X) < 5 || a.gone) return; c = M.cos(a.tip); s = -M.sin(a.tip);
    function inside(x, y) { if (y < 0 || y > 15) return false; if (y > 8.6) return x > (y > 13 ? -22 : -20 + (13 - y) * 3) && x < 16; return M.abs(x) < (y > 5 ? 7 : 7 + (5 - y) * 1.7); }
    plot(g, a.x - ox, fy + K0(a.y), 30, function (u, v, n) { var x = u * c + v * s, y = -u * s + v * c, e; if (!inside(x, y)) return 0; if (y > 13.4) return a.hot > 0.3 ? (n < 0.3 ? E[3] : E[4]) : n < 0.12 ? BN[2] : BN[5]; e = !inside(x - 1.5, y) || !inside(x + 1.5, y); return e ? (n < 0.3 ? INK : y < 4 ? E[3] : BN[3]) : n > 0.86 ? ST[1] : INK; });
  }
  function K0(v) { return v || 0; }
  // a blade out of the roof. When four stand already, it breaks the one it falls beside
  function fall(x, sec, q) {
    var l = o.fallen, i, b = null; q = q || {}; q.sec = sec; if (l.length > 3) for (i = 0; i < l.length; i++) if (l[i].at >= 1 && (!b || M.abs(l[i].x - x) < M.abs(b.x - x))) b = l[i];
    if (b) { i = sec; acts.push(function (dt) { i -= dt; if (i > 0) return; ROOM.pull(S, b); H.stone(S, b.x, -16, 14, -1); sfx('guard_break', 1.2, 0.6); sparks(b.x, -14, 8, -PI / 2, 3, 200); return false; }); }
    return ROOM.drop(S, x, q);
  }

  // ---------------------------------------------------------------- shared words. Every one of his blows goes from A = V to L = P, d = -1
  function headOf(A) { var h = R.Art.smithHead7(A); return { x: A.x + (A.flip ? -h[0] : h[0]), y: A.y - h[1] }; }
  function embers(x, y, n, dir, spread, v) { if (R.Kiln7) R.Kiln7.rise(x, y, n, dir, spread, v); }
  function sparks(x, y, n, dir, spread, v) { if (R.Kiln7) R.Kiln7.sp(x, y, n, dir, spread, v); }
  // the floor under a hammer that has come down. hole: it stays
  function quake(x, v, hole) {
    if (hole) o.scars.push(x); k.ring(x, 0, 30 + 40 * v, 0.22, 0.4, 20, 4); k.puff(x - 12, -100 * v, true); k.puff(x + 12, 100 * v, true); k.hit.slabs(x, 1, v); k.hit.dust(x, 0, v); sparks(x, -3, 8 + 14 * v, -PI / 2, 2.2, 260); k.shake(3 + 4 * v); k.kick(0, 4 + 4 * v); S.jolt(v); S.flare(v * 0.9); sfx('land', 0.5, 1); sfx('door_burst', 0.8, 0.5 * v);
  }
  function rest() { k.play(V, 'idle'); sfx('clank', 0.6, 0.35); }
  function step(v) { k.puff(V.x + (V.flip ? -9 : 9), V.flip ? -40 : 40, true); k.shake(v || 1.2); sfx('step', 0.55, 0.8); }
  function tap(x, y, dir, big) { P.white = 30; P.hurt = 0.1; k.hold(big ? 0.07 : 0.045); k.kick(dir * (big ? 5 : 3), big ? 3 : 1); k.shake(big ? 3 : 1.6); sparks(x, y, big ? 12 : 7, dir > 0 ? -0.4 : PI + 0.4, 1.5, 240); k.blood(x, y, big ? 6 : 3, dir > 0 ? -0.5 : PI + 0.5); k.sfx('hit', big ? 0.7 : 0.95, big ? 0.9 : 0.7, undefined, 'p'); }
  // his blow lands in `lead`; from: how much of the wind-up is behind him already, 0..1
  function swing(name, lead, from) { k.cut(V, name, lead); k.hit.hush(0.01, 0.01); if (from) { V.t = V.pre * from; V.rate = V.pre * (1 - from) / (lead * 1000); } }
  function off(a) { k.halt(a); a.y = 0; a.airborne = false; a.land = ''; a.sink = false; }
  function crash(v) { off(P); k.shake(2 + 3 * v); k.kick(0, 4 * v); k.puff(P.x - 7, -60, true); k.puff(P.x + 7, 60, true); k.hit.dust(P.x, 0, 0.5 + 0.6 * v); sfx('land', 0.9 - 0.3 * v); }
  function clang(x, y, v, p) { R.Art.fx7.clash(x, y, M.min(1.2, v), 1, false, 23, S.st); sparks(x, y, 6 + 14 * v | 0, -PI / 2, 5, 200 + 100 * v); if (v > 0.6) k.ring(x, y, 12 + 18 * v, 1, 0.16, 23, 3); k.hold(0.02 + 0.045 * v); k.shake(1 + 2.4 * v); sfx('clang', p || 0.8, 0.5 + 0.4 * v); }
  function cutIn(x, z) { H.jump(S, z || 1.7, x); }
  function cutOut(z, x) { var m = k.cam; P.free = V.free = false; m.zf = z || 1; m.zt = 1 + (m.zf - 1) * 1.5; m.hold = x === undefined ? null : x; m.foc = x === undefined ? (P.x + V.x) / 2 : x; m.look = 0; m.fast = 8; }

  // how you come down; no two of his blows end the same way
  function* kip(x) { off(P); P.flip = false; k.play(P, 'flip', 0.32, 1, 5); sfx('whoosh_f', 1.3, 0.4); k.hop(P, x, 13, 0.32); P.land = 'land'; yield 0.35; }
  function* roll(x, sec) { off(P); P.flip = false; k.play(P, 'tumble', sec); k.go(P, x, sec, k.eOut); P.skid = sec; yield sec; }

  function add(cell, id, who, flags, fn) {
    F.add('kiln', cell, id, who, flags, function* (c, A, L, d, s) {
      lend(s); var K = R.Kiln7, ok = false; if (K) { K.clear(); s.fx.front.push(K.draw); } s.fx.front.push(drawCoals); s.fx.back.push(block); s.fx.hook = run; P.drift = V.drift = 0; k.cam.hold = null;
      // where somebody stands, he stands
      acts.push(function () { V.drift = 0; if (P.clip === 'slam' || P.clip === 'kh_over') P.drift = 0; });
      try { yield* fn(c, L); ok = true; } finally {
        takeUp(); acts = []; if (!c.fatal || !ok) COAL = []; R.Art.smith7.heat = 0; P.zip = V.zip = null; P.drift = V.drift = 0; o.anvil.tip = 0; if (o.fire < 0.3) tw(o, 'fire', 0.55, 0.4); if (M.abs(o.anvil.x - X) > 0.5) ROOM.home(s); if (o.anvil.hot > 0) tw(o.anvil, 'hot', 0, 2.4);
      }
    });
  }

  // ================================================================ S: his Strike beats your Feint
  // He comes on with the hammer ploughing the floor behind him. You give ground, and it comes out of the floor under you, with the burning ground it tore up.
  add('S', 'furrow', 'r', '', function* (c) {
    var i, h, x0, x1, T = 9, n; H.near(S, 1.3); k.play(V, 'tell_S', 0.16, 0, 1); k.play(P, 'dash', 0.1); k.go(P, P.x + 9, 0.14, k.eOut); yield 0.14;
    k.play(P, 'flip', 0.4); k.hop(P, P.x - 26, 15, 0.4); P.land = 'land'; k.play(V, 'dash', 0.18); V.trail = 0.3; k.go(V, P.mx1 + 58, 0.44, k.eIO); h = headOf(V); x0 = x1 = h.x + 6; sfx('stone', 0.5, 0.9);
    // the furrow burns
    S.fx.back.push(function (g, ox, fy) { var d = dens(), x, y, u, q; for (x = x1; x < x0; x += 1.5) { u = R.Grit.h(M.round(x), R.Grit.beat() % 3, 5); q = T > 0.5 ? 0 : T; y = fy + 1 + u * 2.4; g.fillStyle = R.Pal.hex[INK]; g.fillRect(M.round((x - ox - 1) * d) / d, M.round((y - 1) * d) / d, 3, 4); if (u > 0.2 + (1 - M.min(1, T * 2)) * 0.8) { g.fillStyle = R.Pal.hex[E[u > 0.7 ? 4 : u > 0.45 ? 3 : 2]]; g.fillRect(M.round((x - ox) * d) / d, M.round(y * d) / d, 1.5, 1 + u); } } });
    for (i = 0; i < 8; i++) { h = headOf(V); x1 = M.min(x1, h.x); sparks(h.x, -2, 5, -0.5, 0.7, 180 + i * 14); if (i & 1) coal(h.x, -2, rnd(20, 90), rnd(-90, -40), rnd(1.4, 2.4)); if (i % 4 === 1) { step(1.4); sfx('clash_s', 0.4 + i * 0.04, 0.6); } yield 0.05; }
    k.play(P, 'thrust', 0.3, 0, 2); swing('slash2', 0.15); k.go(V, P.x + 50, 0.14, k.eIO); sfx('whoosh_s', 0.5); yield 0.13; h = headOf(V); x1 = P.x + 4; P.y = -8; P.airborne = true; yield 0.02;
    o.scars.push(P.x + 5); H.land(c, S, -1); n = P.x; k.ring(n, 0, 44, 0.24, 0.26, 22, 4); sparks(n, -4, 20, -PI / 2, 1.1, 340); for (i = 0; i < 16; i++) coal(n + rnd(-6, 8), -2, rnd(-90, 60), rnd(-260, -110)); sfx('ember', 0.7, 0.8); S.jolt(0.5); S.flare(0.4); H.near(S, 1.05, n + 22);
    P.flip = false; k.play(P, 'flung'); P.sink = true; P.trail = 0.4; k.go(P, n - 30, 0.62, k.eLin); k.lift(P, -78, 0.28, k.eOut); yield 0.28; T = 0.5; acts.push(function (dt) { T -= dt * 0.4; }); rest(); k.lift(P, 0, 0.32, k.eIn); P.land = ''; k.play(P, 'crouchland', 0.32, 0, 0); yield 0.32;
    // on one hand, and over it
    off(P); P.x = n - 30; k.play(P, 'crouchland', 0.1, 1, 2); k.go(P, P.x - 9, 0.14, k.eOut); crash(0.3); if (c.fatal) { k.play(P, 'slam', 0.3, 1, 4); yield 0.3; return; } yield 0.14; yield* kip(P.x - 12);
  });

  // You slip behind the anvil. He does not hit you, he hits the anvil: it goes across the floor with you folded over it, into the slag. Then he hooks it home.
  add('S', 'anvil', 'r', 'h', function* (c) {
    var a = o.anvil, i, on = true, w = 0, back = false; H.near(S, 1.35, X - 4); k.play(V, 'tell_S', 0.3, 0, 3); k.go(V, X + 47, 0.34, k.eIO); k.play(P, 'dash', 0.08); P.trail = 0.2; k.go(P, X - 25, 0.2, k.eIO); sfx('dash', 1.1, 0.5); yield 0.2; k.play(P, 'crouchland', 0.14, 1, 3); yield 0.12;      // down behind it: he cannot see you now
    sfx('silence', 1, 0.3); swing('strike', 0.13, 0.4); sfx('whoosh_s', 0.42, 1); yield 0.13; clang(X + 14, -9, 1.2, 0.42); H.land(c, S, -1); sfx('bell', 0.55, 0.9); a.hot = 0.8; k.shake(7); k.kick(-8, 2); S.jolt(1); S.flare(0.8, 0.8); sparks(X + 12, -9, 24, 0.1, 1.2, 330);
    k.play(P, 'kh_over'); acts.push(function (dt) { if (back) { a.x = V.x - 42; if (a.x > X) a.x = X; } if (!on) return; P.x = P.px = a.x - 21; P.y = -1.5; P.airborne = false; w += dt; if (w > 0.022) { w = 0; sparks(a.x - 6, -1, 4, -0.5, 0.8, 210); sparks(a.x + 9, -1, 3, -0.4, 0.6, 180); k.puff(a.x + 14, 30, false); } });
    tw(a, 'x', X - 62, 0.44, 'lin'); a.tip = -0.09; sfx('stone', 0.42, 1); sfx('shove', 0.5, 1); H.near(S, 1.05, X - 42); k.cam.fast = 12; k.go(V, V.x - 7, 0.2, k.eOut); yield 0.22; k.play(V, 'strike', 0.3, 4, 4); yield 0.21;
    // the slag stops the anvil, not you
    on = false; a.tip = -0.24; tw(a, 'tip', 0, 0.3, 'in'); H.stone(S, X - 74, -8, 18, -1); H.stone(S, X - 78, -3, 12, 1); for (i = 0; i < 9; i++) coal(X - 80, -6, rnd(-80, 70), rnd(-190, -70), rnd(1.4, 3)); k.shake(6); k.kick(-7, 4); k.hold(0.06); sfx('door_burst', 0.6, 0.9); sfx('clang', 0.36, 0.8); k.play(P, 'launch', 0.24); k.hop(P, X - 100, 15, 0.27); P.land = ''; P.trail = 0.2; fall(X - 34, 0.34, { lean: -1 });
    k.play(V, 'smithRun'); k.go(V, X - 20, 0.6, k.eLin); yield 0.27; crash(0.6); k.play(P, 'slam', 0.3, 1, 4); step(1.2); if (c.fatal) { yield 0.3; k.play(V, 'land', 0.3); yield 0.2; rest(); a.hot = 0.2; return; }
    yield 0.33; k.play(V, 'smithLift', 0.2, 0, 0); yield 0.16; back = true; sfx('clank', 0.5, 0.9); k.play(V, 'smithLift', 0.8, 1, 2); k.go(V, X + 43, 0.72, k.eIO); H.near(S, 1.1, X - 26); k.play(P, 'rise', 0.4); for (i = 0; i < 6; i++) { sparks(a.x + 6, -1, 3, PI - 0.5, 0.8, 150); if (i % 2) sfx('stone', 0.6 + i * 0.05, 0.4); if (i === 4) { P.flip = false; k.play(P, 'sprint'); k.go(P, X - 46, 0.36, k.eIO); } yield 0.12; }
    back = false; a.x = X; rest(); k.play(P, 'land', 0.16); yield 0.14;
  });

  // You run up his hammer to get at his face. He tears it out of the floor with you on it, right over his head, and there is an anvil behind him.
  add('S', 'upstairs', 'r', 'h', function* (c) {
    var h, on = true, u = 0, D = X - 14, i; H.near(S, 1.25); k.play(P, 'feint', 0.1, 0, 1); swing('smithHeavy', 0.56); k.go(V, D, 0.52, k.eIO); yield 0.1; k.play(P, 'flip', 0.4); h = D - 80; k.hop(P, h, 22, 0.42); P.land = 'land'; step(); yield 0.44;
    h = headOf(V); quake(h.x, 0.6, true); k.hold(0.05); V.rate = V.haste = 0.05; k.play(P, 'leap', 0.1); P.land = ''; P.trail = 0.2; sfx('leap'); k.hop(P, D - 48, 18, 0.18, -23); yield 0.18; k.play(P, 'dash', 0.1); sfx('step', 1.4); sparks(P.x, -23, 5, -PI / 2, 2, 120); yield 0.05;
    k.play(P, 'sprint'); k.go(P, D - 34, 0.12, k.eLin); k.lift(P, -29, 0.12, k.eLin); sfx('step', 1.6); yield 0.09; cutIn(D - 20); k.cut(P, 'strike', 0.26); yield* k.slowmo(0.3, 0.32);      // your point, a hand from the mask. The mask does not mind
    cutOut(1.15); swing('slash2', 0.15, 0.58); acts.push(function () { if (!on) return false; u = M.min(1, u + 0.12); var q = headOf(V); P.x = P.px = P.x + (q.x - P.x) * u; P.y += (M.min(-23, q.y + 12) - P.y) * u; }); k.halt(P); P.airborne = true; k.play(P, 'land', 0.2); sfx('whoosh_s', 0.5); yield 0.15;
    on = false; H.near(S, 1, X - 6); H.land(c, S, 1); P.airborne = true; S.flare(0.6); S.jolt(0.6); P.flip = true; k.play(P, 'flung'); P.trail = 0.5; k.go(P, X + 6, 0.52, k.eLin); k.lift(P, -100, 0.26, k.eOut); k.go(V, D - 14, 0.4, k.eIO); yield 0.27;
    k.play(P, 'undone', 0.3, 0, 1); k.lift(P, -104, 0.08); sfx('silence', 1, 0.3); yield 0.08; k.play(V, 'land', 0.34); k.lift(P, -TOP, 0.2, k.eIn); fall(X + 46, 0.2, { lean: 1 }); yield 0.2;
    k.halt(P); P.sink = false; P.x = P.px = X; P.y = -TOP; k.play(P, 'slam', 0.12, 1, 1); P.white = 20; o.anvil.hot = 1; k.hold(0.09); k.kick(0, 8); k.shake(6); S.jolt(1); S.flare(0.6); sfx('clang', 0.5, 1); sfx('bell', 0.8, 0.7); sfx('deathblow', 1.2, 0.6); sparks(X, -TOP - 1, 26, -PI / 2, 3, 300); k.ring(X, -TOP, 50, 0.4, 0.3, 22, 4); yield 0.06;
    // the anvil gives you back, over him, to where you came from
    V.flip = true; k.play(P, 'flip', 0.6, 1, 5); P.flip = false; k.hop(P, D - 76, 66, 0.62, 0); P.trail = 0.3; sfx('whoosh_f', 0.6, 0.7); yield 0.3; k.play(V, 'smithLift', 0.5, 1, 3); k.go(V, V.x + 10, 0.4, k.eIO); yield 0.32; crash(0.5); k.play(P, 'slam', 0.3, 1, 4); if (c.fatal) { yield 0.3; return; } yield 0.2; rest(); yield* roll(P.x - 12, 0.3);
  });

  // ================================================================ G: his Guard beats your Strike
  // Your sword rings off his iron door, twice. The blades in the roof answer, one falls behind your back; then the door comes, and shuts you against it.
  add('G', 'echo', 'r', '', function* (c) {
    var x, b, i; H.near(S, 1.45); k.play(V, 'tell_G', 0.2, 0, 2); k.cut(P, 'strike', 0.2); P.trail = 0.2; x = M.max(50, V.x - 68); k.go(P, x, 0.2, k.eIn); yield 0.2;
    clang(x + 27, -27, 0.6, 1); S.jolt(0.4); k.play(P, 'stagger', 0.12, 0, 0); k.go(P, x - 7, 0.1); yield 0.12; k.cut(P, 'slash2', 0.13); k.go(P, x, 0.13, k.eIn); yield 0.13; clang(x + 28, -32, 1, 0.75); sfx('bell_far', 1.2, 0.7); S.jolt(1); k.play(P, 'stagger', 0.3, 0, 1); k.go(P, x - 6, 0.12); H.near(S, 1.15);      // iron does not even look at you. The roof does
    b = fall(x - 24, 0.22, { kind: 1, lean: -1 }); yield 0.22; P.flip = true; k.play(P, 'guard', 0.1, 0, 1); P.hurt = 0.05; yield 0.14; P.flip = false;
    k.play(V, 'guard', 0.12, 1, 2); V.trail = 0.2; k.go(V, x + 34, 0.12, k.eIn); yield 0.1; H.land(c, S, -1); P.flip = false; k.play(P, 'slamwall', 0.16, 0, 1); k.go(P, x - 12, 0.06, k.eLin); sfx('clang', 0.45, 1); sfx('guard_break', 0.7, 0.8); k.go(V, x + 26, 0.08); clang(x - 20, -26, 0.8, 1.3); k.kick(-7, 1); step(3); b.x -= 3; for (i = 0; i < 3; i++) { yield 0.035; b.x += i & 1 ? -2 : 2; }
    yield 0.1; k.play(P, 'slamwall', 0.34, 2, 4); for (i = 0; i < 3; i++) { sparks(x - 18, -24 + i * 7, 4, 0.6, 1, 90); sfx('tick', 0.8 - i * 0.1, 0.5); yield 0.07; } k.play(V, 'land', 0.3); k.go(V, x + 62, 0.4, k.eIO); yield 0.2; if (c.fatal) { rest(); return; } k.play(P, 'rise', 0.24); rest(); yield 0.24;
  });

  // He sets the hammer down on your sword and lets go of it. Now you are held by your own blade, and he has both hands free.
  add('G', 'pinned', 'r', 'h', function* (c) {
    var h, x; H.near(S, 1.35); k.play(V, 'guard', 0.2, 0, 1); k.cut(P, 'strike', 0.22); P.trail = 0.2; k.go(P, V.x - 72, 0.22, k.eIn); yield 0.22;
    clang(P.x + 28, -28, 0.7, 0.9); k.play(P, 'low', 0.16); swing('strike', 0.17); k.go(P, V.x - 80, 0.14); yield 0.17;
    h = headOf(V); x = h.x; k.hold(0.06); quake(x, 0.55, true); sfx('clang', 0.5, 0.9); yield 0.12;
    letGo(x, -11, PI * 0.32 + PI); k.play(V, 'land', 0.2, 1, 2); sfx('clank', 0.6); k.go(P, P.x - 5, 0.07, k.eOut); cutIn(x - 10); yield 0.1; k.go(P, P.x + 5, 0.06); sparks(x - 8, -4, 6, -PI / 2, 2, 130); sfx('clash_s', 1.3, 0.6); k.go(V, x + 9, 0.18, k.eIO); step(1.6); yield 0.08; k.go(P, P.x - 4, 0.06); sfx('clash_s', 1.5, 0.5); yield 0.09;      // it does not come out from under it
    swing('pommel', 0.13); yield 0.13; tap(P.x + 6, -28, -1); k.play(P, 'hit', 0.2, 1, 2); k.go(P, P.x - 3, 0.08); yield 0.13;
    cutOut(1.35); k.play(V, 'catch', 0.13, 0, 1); yield 0.11; tap(P.x + 6, -20, -1); k.play(P, 'stagger', 0.2, 0, 1); k.go(P, P.x - 2, 0.08); yield 0.12;
    k.play(V, 'land', 0.12, 0, 0); H.near(S, 1.05, x - 18); yield 0.1; swing('slash2', 0.13); k.go(V, P.x + 30, 0.13, k.eIn); sfx('whoosh_f', 0.5, 0.8); yield 0.13;
    H.land(c, S, -1); k.ring(P.x, -26, 32, 1, 0.2, 22, 4); sparks(P.x, -26, 18, -PI / 2, 1, 330); S.flare(0.7); S.jolt(0.7); P.flip = false; k.play(P, 'flung'); P.airborne = true; P.trail = 0.3; k.go(P, P.x - 26, 0.26, k.eLin); k.lift(P, -92, 0.24, k.eOut); yield 0.24; k.play(P, 'undone', 0.2, 1, 1); k.lift(P, -96, 0.16); sfx('silence', 1, 0.3);
    // he goes and gets it. It has not moved
    V.flip = false; k.play(V, 'smithRun'); k.go(V, x + 44, 0.42, k.eIO); step(); yield* k.slowmo(0.4, 0.3); k.play(P, 'slam', 0.2, 0, 0); k.go(P, P.x - 10, 0.17, k.eLin); k.lift(P, 0, 0.17, k.eIn); yield 0.17; crash(1); k.play(P, 'slam', 0.36, 1, 4); yield 0.16; V.flip = true; k.play(V, 'strike', 0.02, 4, 4); takeUp(); sfx('clank', 0.8); yield 0.05; k.play(V, 'smithLift', 0.46); sfx('stone', 0.7, 0.6); yield 0.2; if (c.fatal) { yield 0.2; rest(); return; } yield* kip(P.x + 6); rest(); yield 0.06;
  });

  // ================================================================ F: his Feint beats your Guard
  // The hammer goes through the fire and throws it at you. You lift your Guard against the coals; behind the coals comes he.
  add('F', 'coals', 'r', '', function* (c) {
    var i, x, on = true, f = { n: 0, t: 0 }; H.near(S, 1.3); k.play(V, 'tell_S', 0.18, 0, 1); k.go(V, X + 34, 0.2, k.eIO); k.play(P, 'guard', 0.2, 0, 1); yield 0.2; swing('slash2', 0.18, 0.2); sfx('whoosh_s', 0.6); sfx('gust', 0.7, 0.8); S.flare(1, 0.7); yield 0.1;
    acts.push(function (dt) { var h = headOf(V), j; if ((f.t += dt) > 0.09) return false; for (j = 0; j < 7; j++, f.n++) coal(h.x + rnd(-14, 4), rnd(-18, -3), rnd(-400, -120), rnd(-150, -10), rnd(1.6, 4.6)); embers(h.x, -8, 3, PI + 0.3, 0.7, 4); }); yield 0.07; sfx('ember', 0.6, 1); sfx('stone', 1.2, 0.5); tw(o, 'coals', M.min(0.6, o.coals + 0.3), 0.7);
    k.play(P, 'deflect', 0.24, 0, 1); k.go(P, P.x - 5, 0.2); k.play(V, 'dash', 0.1); yield 0.09; for (i = 0; i < 3; i++) { sparks(P.x + 11, -16 - i * 9, 4, 0, 2.4, 120); sfx('tick', 1.2 + i * 0.15, 0.6); if (i) continue; V.trail = 0.3; k.go(V, P.x + 31, 0.21, k.eLin); step(2); yield 0.13; } yield 0.06;
    x = P.x; H.land(c, S, -1); k.ring(x - 2, -24, 34, 1, 0.2, 22, 4); sfx('shove', 0.5, 1); step(3); S.st.top = 'r'; k.go(V, x + 14, 0.2, k.eOut); H.near(S, 1.2, x + 4); P.flip = false; k.play(P, 'launch', 0.24); k.hop(P, x - 34, 10, 0.24); P.land = ''; P.trail = 0.2; yield 0.24;
    // over the coals on your back, and up beating at your cloak
    crash(0.4); k.play(P, 'tumble', 0.32, 0, 3); k.go(P, x - 58, 0.32, k.eOut); for (i = 0; i < 4; i++) { coal(P.x, -2, rnd(-70, 30), rnd(-120, -50), rnd(1.2, 2.2)); embers(P.x, -8, 2, -PI / 2, 2, 1.2); yield 0.08; } k.play(V, 'land', 0.3); k.go(V, x + 34, 0.4, k.eIO); if (c.fatal) { k.play(P, 'slam', 0.2, 3, 4); yield 0.3; rest(); return; }
    k.play(P, 'crouchland', 0.24, 2, 4); for (i = 0; i < 3; i++) { P.hurt = 0.03; embers(P.x + rnd(-6, 6), -10 - i * 5, 3, -PI / 2, 1, 1); sfx('ember', 1.3 + i * 0.2, 0.4); yield 0.08; } rest(); yield 0.06;
  });

  // He throws the hammer up between the hanging blades. You look up. He does not. Then what he shook loose comes down, and last of all the hammer, into his hands.
  add('F', 'sky', 'r', 'h', function* (c) {
    var h, t = 0, T = 1.24, x0, y0, x1, y1, a0, up = true, B; H.near(S, 1.2); k.play(V, 'land', 0.16, 0, 1); k.play(P, 'guard', 0.2, 0, 1); yield 0.16; swing('slash2', 0.15); sfx('whoosh_s', 0.5); yield 0.17;
    h = headOf(V); x0 = h.x; y0 = h.y; a0 = PI - 1.1; letGo(x0, y0, a0); H.near(S, 1, X - 6); sfx('whoosh_f', 0.45); embers(x0, y0, 8, -PI / 2, 1, 2);
    acts.push(function (dt) { if (!up) return false; t += dt; var u = M.min(1, t / T); IRON.x = x0 + (x1 - x0) * u; IRON.y = y0 + (y1 - y0) * u - 4 * 190 * u * (1 - u); IRON.a = a0 - 4 * PI * u; if ((t * 40 | 0) % 2) embers(IRON.x, IRON.y, 1, PI / 2, 2, 0.6); });
    x1 = V.x; y1 = -80; k.play(P, 'deflect', 0.24, 0, 0); k.go(P, P.x - 4, 0.3); yield 0.2; S.jolt(1); sfx('glass_clink', 0.5, 0.7); sfx('clang', 1.3, 0.6); sparks(IRON.x, -150, 14, PI / 2, 2.4, 200);
    x1 = P.mx1 + 58; k.play(V, 'smithRun'); k.go(V, P.mx1 + 39, 0.36, k.eLin); step(1.4); B = P.x; fall(B - 27, 0.36, { lean: -1 }); yield 0.1; fall(B + 19, 0.42, { lean: 1 }); yield 0.16; k.play(P, 'guard', 0.1, 1, 2); step(1.4); yield 0.06; swing('pommel', 0.12); yield 0.12; tap(P.x + 6, -24, -1, true); k.play(P, 'stagger', 0.3, 1, 2); k.go(P, P.x - 8, 0.2); P.skid = 0.2; yield 0.1;      // he is very near, and his hands are empty
    k.go(V, P.mx1 + 58, 0.2, k.eIO); x1 = P.mx1 + 66; k.play(V, 'smithHeavy', 0.26, 1, 3); while (t < T) yield 0.016;
    up = false; takeUp(); sfx('clang', 0.7); V.hurt = 0.05; k.shake(2); h = headOf(V); sparks(h.x, h.y, 14, -PI / 2, 5, 200); yield 0.08; swing('smithHeavy', 0.14, 0.6); yield 0.14;
    P.x = P.px = V.x - 57; H.land(c, S, -1); off(P); P.flip = false; k.play(P, 'slam', 0.05, 1, 1); quake(V.x - 48, 1, true); yield 0.08; k.play(P, 'slam', 0.3, 2, 2); k.hop(P, P.x - 12, 18, 0.28); yield 0.28; crash(0.3); k.play(V, 'smithLift', 0.6, 1, 3); yield 0.1; if (c.fatal) { k.play(P, 'slam', 0.2, 3, 4); yield 0.4; return; }
    yield* roll(P.x - 22, 0.36); k.play(P, 'rise', 0.26); yield 0.2; rest(); yield 0.06;
  });

  // ================================================================ THE SAME FROM BOTH. If one of you has the tie, the end of it is his
  // Two smiths at one anvil: his blow, yours, his, yours, quicker each time, the iron between you white. The last beat is not for the anvil.
  add('SS', 'smiths', 'x', '', function* (c, L) {
    var i, a = o.anvil, T = [0.24, 0.2, 0.17, 0.14, 0.12, 0.1], who; H.near(S, 1.46, X + 2); k.play(V, 'tell_S', 0.2, 0, 3); k.go(V, X + 45, 0.2, k.eIO); k.play(P, 'tell_S', 0.2, 0, 2); k.go(P, X - 38, 0.2, k.eIO); yield 0.18;
    for (i = 0; i < 6; i++) { who = i & 1 ? P : V; k.cut(who, i & 2 ? (who === V ? 'strike' : 'slash2') : 'strike', T[i]); if (who === V) k.hit.hush(0.01, 0.01); S.st.top = who === V ? 'r' : 'p'; yield T[i]; sparks(X + (who === V ? 5 : -8), -TOP - 1, 8 + i * 4, -PI / 2, 2.4, 200 + i * 30); if (i > 2) k.ring(X, -TOP, 14 + i * 5, 0.5, 0.18, 23, 3); a.hot = M.min(1, 0.3 + i * 0.15); k.shake(1.4 + i * 0.5); k.hold(0.02); k.kick(0, 2 + i * 0.5); S.jolt(0.2 + i * 0.12); sfx('clang', (who === V ? 0.6 : 1.1) + i * 0.07, 0.7 + i * 0.05); if (!(i & 1)) sfx('land', 0.7, 0.4); }
    yield 0.03; sfx('silence', 1, 0.4); k.play(V, 'strike', 0.14, 1, 1); k.play(P, 'tell_S', 0.12, 2, 3); k.go(V, X + 40, 0.14); k.go(P, X - 34, 0.14); yield 0.14; k.cut(V, 'strike', 0.09); k.cut(P, 'strike', 0.09); yield 0.09;
    clang(X + 1, -32, 1.2, 0.6); sfx('clash', 0.7, 1); S.flare(1, 0.8); S.jolt(1); for (i = 0; i < 10; i++) coal(X + rnd(-4, 4), -TOP, rnd(-120, 120), rnd(-240, -90), rnd(1.2, 2.4)); H.near(S, 1.15);
    if (!c.won) { c.fire(); k.play(P, 'skid'); P.skid = 0.3; k.go(P, X - 58, 0.3, k.eOut); k.play(V, 'land', 0.34); k.go(V, X + 56, 0.3, k.eOut); yield 0.4; rest(); return; }
    if (L === P) { H.land(c, S, -1); P.flip = false; k.play(P, 'launch', 0.3); k.hop(P, X - 74, 16, 0.32); P.land = ''; k.go(V, X + 36, 0.2); step(2); yield 0.32; crash(0.5); k.play(P, 'slam', 0.3, 1, 4); yield 0.24; rest(); if (c.fatal) return; k.play(P, 'rise', 0.26); yield 0.22; }
    else { H.land(c, S, 1); V.flip = true; k.play(V, 'stagger', 0.5, 0, 3); k.go(V, X + 66, 0.4, k.eOut); V.skid = 0.4; k.play(P, 'leap', 0.1); k.hop(P, X - 6, 14, 0.18, -TOP); yield 0.18; P.y = -TOP; k.play(P, 'crouchland', 0.2, 2, 4); sfx('step', 1.4); step(2); yield 0.26; k.play(P, 'flip', 0.3); k.hop(P, X - 36, 14, 0.3, 0); P.land = 'land'; yield 0.3; }      // you stand on it for a breath
  });

  // The anvil stands between two who will not move. You push, he pushes; it ploughs to and fro, and runs into the one who gives way.
  add('GG', 'between', 'x', '', function* (c, L) {
    var a = o.anvil, i, on = true, q = { x: 0 }, w = 0, last = 0, s = L === P || !c.won ? 1 : -1; H.near(S, 1.46, X + 4); k.play(P, 'dash', 0.1); k.go(P, X - 31, 0.18, k.eIO); k.play(V, 'tell_G', 0.22, 0, 2); k.go(V, X + 50, 0.22, k.eIO); yield 0.2; k.play(P, 'nd_shut', 0.1, 0, 0); clang(X + 16, -10, 0.5, 0.6); step(1.4); yield 0.05;
    acts.push(function (dt) { if (!on) return; a.x = X + q.x; P.x = P.px = X - 31 + q.x; V.x = V.px = X + 50 + q.x; P.y = V.y = 0; w += dt; if (w > 0.04 && M.abs(q.x - last) > 0.4) { w = 0; var e = q.x > last ? 1 : -1; sparks(a.x - e * 7, -1, 3, e > 0 ? PI + 0.4 : -0.4, 0.7, 150); k.puff((e > 0 ? P.x - 9 : V.x + 9), -e * 30, false); } last = q.x; });
    k.play(P, 'nd_shut', 0.24, 0, 2); k.play(V, 'guard', 0.3, 1, 2); tw(q, 'x', s * 10, 0.3); sfx('stone', 0.6, 0.7); k.shake(1.5); yield 0.32;
    k.play(s > 0 ? V : P, s > 0 ? 'guard' : 'nd_shut', 0.24, 1, 2); tw(q, 'x', -s * 15, 0.36); sfx('stone', 0.48, 0.9); sfx('shove', 0.5, 0.5); k.shake(2); yield 0.34; k.hold(0.05); sfx('hunt_breath', 0.9, 0.4); for (i = 0; i < 4; i++) { q.x += i & 1 ? 1.4 : -1.4; k.shake(1.4); yield 0.04; }      // nobody has any more
    if (!c.won) { c.fire(); on = false; clang(a.x, -12, 0.8, 0.5); k.play(P, 'skid', 0.3); k.go(P, X - 50, 0.3); k.play(V, 'land', 0.3); k.go(V, X + 58, 0.3); ROOM.home(S); yield 0.36; rest(); return; }
    on = false; k.halt(P); k.halt(V); H.near(S, 1.05, X + (L === P ? -20 : 18));
    if (L === P) { swing('strike', 0.1, 0.6); yield 0.1; clang(a.x + 14, -9, 0.9, 0.5); ROOM.shove(S, X - 44, 0.16); yield 0.05; H.land(c, S, -1); P.flip = false; k.play(P, 'swept', 0.12); sfx('land', 0.6, 0.8); P.sink = false; k.hop(P, X - 24, 24, 0.36); P.land = ''; k.play(P, 'tumble', 0.4, 0, 2); yield 0.3; tw(a, 'x', X, 0.6, 'io'); k.play(V, 'smithLift', 0.5, 1, 2); k.go(V, X + 50, 0.5, k.eIO); yield 0.07; crash(0.5); k.play(P, 'slam', 0.24, 1, 4); sfx('stone', 0.6, 0.6); P.flip = false; k.go(P, X - 44, 0.4, k.eIO); yield 0.36; rest(); if (c.fatal) return; k.play(P, 'rise', 0.24); yield 0.24; }
    else { k.cut(P, 'kick', 0.1); yield 0.1; clang(a.x - 14, -9, 0.8, 0.7); ROOM.shove(S, X + 30, 0.18); yield 0.08; H.land(c, S, 1); V.flip = true; k.play(V, 'stagger', 0.6, 0, 5); k.go(V, X + 76, 0.24, k.eOut); step(4); quake(X + 48, 0.3); yield 0.4; k.play(P, 'land', 0.2); k.go(P, X - 38, 0.4, k.eIO); yield 0.14; k.cut(V, 'kick', 0.14); yield 0.14; tw(a, 'x', X, 0.3, 'out'); sfx('clang', 0.5, 0.8); sfx('stone', 0.7, 0.7); sparks(a.x, -1, 10, PI, 0.8, 200); k.shake(3); yield 0.28; rest(); }      // he kicks it back where it belongs
  });

  // The fire breathes in, and it is dark. Two glowing irons cut where the other was. It breathes out, and you stand back to back, each on the wrong side.
  add('FF', 'dark', 'x', '', function* (c, L) {
    var f = o.fire, q = { k: 0, t: 0, p: 0 }, i; H.near(S, 1.3, X); k.play(P, 'tell_F', 0.26, 0, 3); k.play(V, 'tell_F', 0.26, 0, 3); k.go(P, X - 40, 0.26, k.eIO); k.go(V, X + 40, 0.26, k.eIO); tw(o, 'fire', 0, 0.22, 'in'); sfx('gust', 0.45, 1); yield 0.24; sfx('candle_out', 0.6, 0.8); sfx('silence', 1, 0.5);
    P.tint = V.tint = INK; R.Art.smith7.heat = 0;
    // what is left to see: the hot edge of his hammer, the hot edge of your sword, and the way they went
    S.fx.front.push(function (g, ox, fy) {
      if (!q.on) return; var j, u, a; for (j = 0; j < 2; j++) { u = q.t; a = 1; (function (his) { plot(g, (his ? V.x - 20 : P.x + 18) - ox, fy - 26, 34, function (x, y, n) { if (!his) x = -x; var r = M.sqrt(x * x + y * y * 1.7), w = M.atan2(y, x), h = 2.7 - u * 5, z = w - h; if (z < 0 || z > 2.1 * M.min(1, u * 3)) return 0; z = 1 - z / 2.1; if (r > (his ? 31 : 28) || r < (his ? 31 - 10 * z : 28 - 4 * z)) return 0; if (n > z * 1.3) return 0; return z > 0.86 ? BN[5] : z > 0.6 ? E[4] : z > 0.35 ? E[3] : E[2]; }); })(j === 1); }
    });
    for (i = 0; i < 2; i++) {
      q.on = true; q.t = 0; tw(q, 't', 1, 0.24, 'lin'); k.go(P, X + (i ? 40 : 0) - (i ? 0 : 6), 0.24, k.eIO); k.go(V, X - (i ? 40 : 0) + (i ? 0 : 6), 0.24, k.eIO); k.cut(P, i ? 'slash2' : 'strike', 0.1); k.cut(V, i ? 'slash2' : 'strike', 0.1); sfx('whoosh_s', i ? 0.8 : 0.5, 0.9); sfx('whoosh_f', i ? 1 : 0.7, 0.7); yield 0.24; q.on = false; sfx('step', 0.6 + i * 0.4, 0.5); yield 0.1;
    }
    // light: nobody where you looked
    P.flip = false; V.flip = true; k.play(P, 'land', 0.2, 1, 2); k.play(V, 'land', 0.24, 1, 2); yield 0.06; tw(o, 'fire', M.max(0.5, f), 0.3, 'out'); S.flare(0.8, 0.8); sfx('gust', 0.6, 0.9); sfx('ember', 0.6, 0.7); P.tint = V.tint = 0; k.pose(P, 'iaidraw', 0); H.near(S, 1.2, X); yield 0.34;
    if (!c.won) { P.flip = true; V.flip = false; k.play(P, 'guard', 0.12, 0, 2); k.play(V, 'land', 0.2); yield 0.12; c.fire(); clang(X, -24, 0.5, 1); k.play(P, 'flip', 0.36); P.flip = false; k.hop(P, X - 40, 40, 0.44); P.land = 'land'; V.flip = true; k.play(V, 'smithRun'); k.go(V, X + 42, 0.44, k.eIO); yield 0.46; rest(); return; }
    if (L === P) { V.flip = false; swing('strike', 0.2, 0.2); P.hurt = 0.03; sfx('whoosh_s', 0.45); k.go(V, X - 14, 0.2, k.eIn); yield 0.1; P.flip = true; k.play(P, 'guard', 0.1, 0, 1); yield 0.1; H.land(c, S, 1); sfx('door_burst', 1.1, 0.7); P.flip = false; k.halt(V); V.flip = true; k.play(V, 'spin', 0.4); k.play(P, 'flung'); k.hop(P, X - 62, 62, 0.5); P.land = ''; P.trail = 0.3; k.go(V, X + 30, 0.4, k.eIO); step(3); yield 0.5; crash(0.7); k.play(P, 'slam', 0.3, 1, 4); rest(); yield 0.26; if (c.fatal) return; k.play(P, 'rise', 0.26); yield 0.24; }      // round he goes, and you go with it
    else { P.flip = true; k.play(P, 'dash', 0.1); P.trail = 0.3; k.go(P, X - 14, 0.14, k.eIn); yield 0.12; V.flip = false; k.play(V, 'guard', 0.1, 0, 0); k.cut(P, 'spincut', 0.1); k.hop(P, X - 60, 20, 0.34); yield 0.1; H.land(c, S, 1); V.flip = true; sfx('cut_big', 1, 0.8); k.play(V, 'stagger', 0.6, 0, 3); k.go(V, X + 34, 0.5, k.eOut); P.flip = false; step(3); yield 0.26; k.play(P, 'crouchland', 0.24, 1, 4); yield 0.3; rest(); yield 0.1; }
  });

  // ================================================================ HOW YOU LOSE (7 s)
  // He hooks the sword out of your hand and lays it on the anvil. Three blows, and each of them lands on you as well. He throws it up among the others. The fire goes out; last of all your blade stops glowing.
  F.on('kiln', { lost: function* (s) {
    lend(s); var st = S.st, each = st.each, front = st.front, behind = st.behind, a = o.anvil, W = { on: false, x: 0, y: 0, a: 0, flat: 0, heat: 0, hang: 0 }, i, K = R.Kiln7, B; S.busy = true; S.pace = null; st.breathe(false); k.halt(P); k.halt(V); P.free = V.free = true; P.hidden = V.hidden = false; P.y = 0; P.airborne = false; P.tint = V.tint = 0; COAL = []; takeUp(); if (K) K.clear();
    function sword(g, ox, fy) {                                       // yours, by itself. flat: how much of a bar he has made of it
      if (!W.on) return; var c = M.cos(W.a), z = M.sin(W.a), l = 21 + W.flat * 8, h = W.heat, d = dens(), y; if (W.hang > 0) for (y = 0; y < 90; y += 5) { g.fillStyle = R.Pal.hex[INK]; g.fillRect(M.round((W.x - ox - 2) * d) / d, fy + W.y - 12 - y, 4, 5); g.fillStyle = R.Pal.hex[ST[1]]; g.fillRect(M.round((W.x - ox + (y % 10 ? -1 : 1)) * d) / d, fy + W.y - 12 - y, 1, 3); }
      plot(g, W.x - ox, fy + W.y, 26, function (x, y, n) { var u = x * c + y * z + l / 2, v = -x * z + y * c, w = 1.3 + W.flat * 2 * (0.76 + 0.3 * R.Grit.h(M.floor(u / 4), 2, 61)); if (u < -8 || u > l + 1) return 0; if (u < -1) return M.abs(v) < 1.1 ? Q.wood[2] : M.abs(v) < 2 ? INK : 0; if (u < 0.6 && W.flat < 0.6) return M.abs(v) < 4 ? BN[3] : 0; if (u > l - 4) w *= (l - u) / 4; if (M.abs(v) > w + 0.9) return 0; if (M.abs(v) > w) return INK; if (h > 0.05) { u = h - n * 0.35; return u > 0.62 ? BN[5] : u > 0.42 ? E[4] : u > 0.2 ? E[3] : u > 0.02 ? E[2] : E[1]; } return v > 0 ? BN[4] : n < 0.4 ? INK : ST[2]; });
    }
    st.each = function (dt) { if (each) each(dt); run(dt); P.drift = V.drift = 0; }; st.front = function (g, ox, fy) { if (front) front(g, ox, fy); drawCoals(g, ox, fy); if (!W.hang) sword(g, ox, fy); iron(g, ox, fy); if (K) K.draw(g, ox, fy); }; st.behind = function (g, ox, fy) { if (behind) behind(g, ox, fy); if (W.hang) sword(g, ox, fy); };
    try {
      if (M.abs(a.x - X) > 1) ROOM.home(S); st.top = 'r'; P.flip = false; V.flip = true; i = M.min(P.x, X - 48); H.near(S, 1.25, i + 38); k.play(P, 'rise', 0.5, 0, 2); k.play(V, 'smithWalk'); k.go(V, X + 8, 1.1, k.eIO); step(1.4); sfx('hunt_breath', 0.6, 0.5); yield 0.44; if (P.x < X - 46) { k.play(P, 'walk'); k.go(P, X - 42, 0.6, k.eIO); } H.near(S, 1.15, X - 22); yield 0.2; step(1.4); yield 0.42; H.near(S, 1.35, X - 8); k.play(P, 'tell_S', 0.12, 0, 0);      // you get up. That is all you still can
      // the hammer comes down on the point of it, and draws it out of your hand
      swing('strike', 0.16, 0.3); yield 0.16; quake(headOf(V).x, 0.4); clang(headOf(V).x, -4, 0.6, 0.7); W.on = true; W.x = P.x + 22; W.y = -3; W.a = 0; k.play(P, 'kh_empty', 0.01, 0, 0); yield 0.14; k.play(V, 'smithLift', 0.6, 1, 2); k.go(V, X + 44, 0.56, k.eIO); tw(W, 'x', X - 26, 0.3, 'in'); sfx('clash_s', 0.5, 0.8); for (i = 0; i < 4; i++) { sparks(W.x, -1, 4, PI - 0.4, 0.8, 160); yield 0.07; }
      tw(W, 'x', X - 2, 0.2, 'lin'); tw(W, 'y', -TOP - 12, 0.1, 'out'); tw(W, 'a', 2 * PI, 0.22, 'lin'); yield 0.12; tw(W, 'y', -TOP - 1.6, 0.1, 'in'); yield 0.1; W.a = 0; clang(X, -TOP, 0.4, 1.4); k.play(V, 'smithHeavy', 0.46, 1, 3); tw(o, 'fire', 0.9, 0.5); H.near(S, 1.42, X - 2); tw(W, 'heat', 0.7, 0.5); yield 0.4;
      // one, two, three. You are the iron
      for (i = 0; i < 3; i++) {
        swing(i === 1 ? 'slash2' : 'strike', 0.12, i ? 0.3 : 0.5); yield 0.12; W.flat = (i + 1) / 3; W.heat = 1; a.hot = 1; sparks(X, -TOP - 2, 26 + i * 6, -PI / 2, 2.8, 330); embers(X, -TOP, 8, -PI / 2, 2, 2.4); k.ring(X, -TOP, 40 + i * 14, 0.5, 0.26, 23, 4); k.shake(5 + i * 1.5); k.kick(0, 7); S.jolt(0.6 + i * 0.2); S.flare(1, 0.5); sfx('clang', 0.7 - i * 0.13, 1); sfx('big_bell', 1 - i * 0.16, 0.6); sfx('land', 0.6, 0.6);
        P.white = 20; P.hurt = 0.06; k.sfx('hit', 0.9 - i * 0.15, 0.6, undefined, 'p'); k.hold(0.07 + i * 0.02); k.play(P, 'kh_empty', 0.3, 1 + i * 2, 2 + i * 2); k.go(P, P.x - 3, 0.2); yield 0.16; if (i < 2) { k.play(V, i ? 'smithHeavy' : 'tell_S', 0.3, i ? 1 : 2, 3); tw(W, 'heat', 0.7, 0.3); yield [0.3, 0.42][i]; }
      }
      // it is one of his now
      yield 0.2; k.play(V, 'smithLift', 0.5, 1, 3); H.near(S, 1, X - 8); k.cam.fast = 5; B = { t: 0 }; sfx('whoosh_f', 0.5, 0.8); W.y = -TOP - 4; tw(W, 'x', X - 26, 0.44, 'lin'); tw(W, 'y', -112, 0.44, 'out'); tw(W, 'a', 5 * PI + PI / 2, 0.44, 'lin'); tw(a, 'hot', 0, 1); yield 0.45; W.hang = 1; W.a = -PI / 2; sfx('lock', 0.6, 0.9); sfx('clank', 0.8, 0.8); S.jolt(0.8); sparks(W.x, W.y - 10, 8, PI / 2, 2, 120); acts.push(function (dt) { B.t += dt; W.a = -PI / 2 + M.sin(B.t * 4) * 0.2 * M.exp(-B.t); }); rest(); yield 0.2;
      // and the fire goes out: him, you, the anvil, the room
      tw(o, 'fire', 0, 1.2); tw(W, 'heat', 0.5, 1); sfx('gust', 0.4, 0.8); V.flip = false; k.play(V, 'smithWalk'); k.go(V, X + 84, 1.3, k.eLin); for (i = 0; i < 2; i++) { yield 0.5; sfx('step', 0.5, 0.6 - i * 0.2); } P.tint = V.tint = INK; sfx('hunt_silence', 1, 0.6); tw(W, 'heat', 0.06, 1.1); yield 0.9; sfx('candle_out', 0.6, 0.7); yield 0.4;
    } finally { takeUp(); st.each = each || null; if (!W.hang) { st.front = front || null; st.behind = behind || null; } acts = []; R.Art.smith7.heat = 0; }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
