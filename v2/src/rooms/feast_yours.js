// SHOW ME MY RIVAL 2.0 - the Feast: the blows YOU land on him. You are the bad guest: nothing that stands on this table is safe from your boots.
// He is as tall as a door while he sits, and your size when the chair has fallen; big(S) asks, and every move has an answer for both.
// S cups, fork (heavy).  G lid, lamp (heavy).  F bread, coat, cloth (heavy).  The last blow: G ramp (the signature), S cork, F wave.
// The chair falls in a heavy blow when he has half his health or less, and always in the last one (topple).
(function (R) {
  'use strict';
  if (!R.Fort || !R.FeastKit || !R.Rig7) return;
  var F = R.Fort, H = F.H, K = R.FeastKit, B7 = R.Rig7, G = R.Grit, Q = G.kit, M = Math, PI = M.PI, cl = H.cl, land = H.land, ground = H.ground, rad = H.rad, near = H.near;
  function E(o, k, v, t, e) { R.Engine.tween(o, k, v, t, e || 'out'); }
  function big(S) { return !K.small(S); }
  function X(x) { return cl(x, 20, 340); }
  function tones() { var T = G.stain; return T.HUES[T.k > 0.6 ? T.hue : 0]; }
  function rc(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(h))); }
  function rnd(a, b) { return a + M.random() * (b - a); }
  // things that fly are drawn larger here than they lie on the table: they are what the blow is about. A number is a tone, a dot is nothing
  var BIG = {
    loaf: ['......000000000.......', '...0006664666640000...', '..066464666466466440..', '.06646664666466646430.', '0466466646664666464330', '0444444444444444433330', '.00333333333333333300.', '...0000000000000000...'],
    cup: ['00000000000', '06666544330', '06022222030', '06600000430', '06666544330', '.066544330.', '..0665430..', '....060....', '....060....', '....060....', '....050....', '..0066430..', '.066654330.', '.000000000.'],
    joint: ['...........00000...............', '.........00555530000...........', '.......005553333033300.........', '......0555533303333330..00.....', '.....05555333033333033000660...', '.....0553330333330333306600660.', '....055333033333033333000.0660.', '....05333033333033333300...00..', '....0333033333033333330........', '0000000000000000000000000000000', '0666666666666666666666666666440', '.00444444444444444444444433300.', '...000000000000000000000000....'],
    dish: ['..00000000000000000000000000000000000000..', '.0666666666666666666666666666666665555440.', '0466644444444444444444444444444444443333400', '.0004555555555555555555555555554444333000..', '....000000000000000000000000000000000.....']
  }, turned = {};
  function sprite(n, a) {  // turned in steps of 15 degrees
    var i = Q.md(M.round(a / 15), 24), key = n + i, r = BIG[n], W = r[0].length, Hh = r.length, s = M.ceil(M.sqrt(W * W + Hh * Hh)) + 2, c = M.cos(i * PI / 12), z = M.sin(i * PI / 12);
    return turned[key] || (turned[key] = Q.sheet(s, s, function (x, y) { x -= (s - 1) / 2; y -= (s - 1) / 2; var u = M.round(x * c + y * z + (W - 1) / 2), v = M.round(-x * z + y * c + (Hh - 1) / 2), t = r[v] && r[v][u]; return t === undefined || t === '.' ? -1 : +t; }));
  }
  function put(g, n, x, y, a) { var q = sprite(n, a), T = G.stain; g.drawImage(q.get(T.k > 0.6 ? T.hue : 0), M.round(x - q.w / 2), M.round(y - q.h / 2)); }
  K.big = put;
  // p = thrown(S, name, x, y): a big thing in the air. p.to(x, y, t) sends it so that it is there in t seconds; p.at(f) binds it to a point; p.on = false: gone
  function thrown(S, n, x, y) {
    var p = { x: x, y: y, vx: 0, vy: 0, a: 0, va: 0, on: true, f: null, stop: false }, f0 = S.fx.hook; S.fx.front.push(function (g, ox, fy) { if (p.on) put(g, n, p.x - ox, fy + p.y, p.a); });
    S.fx.hook = function (dt) { if (f0) f0(dt); if (p.f) { var q = p.f(); p.x = q.x; p.y = q.y; if (q.a !== undefined) p.a = q.a; return; } if (p.stop) return; p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; if (p.y > -3 && p.vy > 0) { p.y = -3; p.vy *= -0.3; p.vx *= 0.5; p.va = 0; p.a = 0; } };
    p.to = function (x, y, t, spin) { p.vx = (x - p.x) / t; p.vy = (y - p.y) / t - 260 * t; p.va = spin === undefined ? 700 : spin; p.f = null; }; return p;
  }
  // his mask, in the world
  function mask(S) { var V = S.V, d = V.flip ? -1 : 1; return big(S) ? { x: V.x + d * ((V.eyeX || 14) - 4), y: V.y - (V.eyeY || 74) + 1 } : { x: V.x + d * 3, y: V.y - 27 }; }
  function half(S) { var n = R.Scenes && R.Scenes.nfight, f = n && n.F && n.F.r; return S.finish || !!f && f.hp <= (f.max || 20) / 2; }
  // the chair goes over, if it is time for it. True if it does
  function topple(S, fx) { if (!big(S) || !half(S)) return false; K.chairDown(S, fx); return true; }
  function home(S, A, x, h, t) { var k = S.kit; k.play(A, 'flip', t, 0, 5); k.hop(A, X(x), h, t); A.land = 'land'; k.sfx('leap', 1.1, 0.6); }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 30 + 28 * v, 0.22, 0.32, 11, 4); k.puff(x - 12, -80, true); k.puff(x + 12, 80, true); k.shake(2 + 3 * v); k.kick(0, 4 + 4 * v); k.sfx('land', 0.7, 1); K.hop(S, x, 50 + 40 * v, 60 + 90 * v); }
  // after the last blow he stays where he is
  function lies(S, c) { var s0 = S.settle; c.quick = true; S.over = 'p'; S.settle = function* () { S.settle = s0; }; }
  function add(cell, id, flags, fn) { F.add('feast', cell, id, 'p', flags, fn); }

  // ================================================================ poses of this file. His are written for the chair; the small one gets them smaller (as in feast_body.js)
  (function () {
    var HX = -3, HY = 35, over = B7.BODY.feast.over, VR = B7.POSE.rival, PL = B7.POSE.player;
    function p(o) { var q = { h: [HX, HY], n: [HX + 1, HY + 26], b: 0.3, f: [17, 0], g: [8, 0], k: [1, 1], e: -1, oe: -1, of: 1, l: 20, a: [27, 40], s: -24, o: [18, 50], u: [82, 0, 1, 0], r: 0 }, k; for (k in o) q[k] = o[k]; return q; }
    function his(n, dur, o, L) {
      B7.clip(n, dur, o); over[n] = L;
      VR[n] = L.map(function (q) { var r = { h: [0, 14], n: [cl((q.n[0] + 1) * 0.5, -5, 7), 24.4], b: q.b * 0.6, f: [8, 0], g: [-8, 0], a: q.sa || [q.a[0] * 0.4, 25 + (q.a[1] - 61) * 0.4], e: q.e, oe: q.oe, s: q.s, o: q.so || [q.o[0] * 0.4, 25 + (q.o[1] - 61) * 0.4], of: q.of, u: q.u, r: q.r }; return r; });
    }
    // the fork in the table, slanting
    his('fy_stuck', [90, 80, 70, 260, 260], { contact: 2, fast: 0.05, loop: true, loopFrom: 3 }, [p({ n: [-9, 60], b: 2.4, a: [28, 36], s: -30, o: [-14, 72], oe: 1, u: [-10, 0, 1, 0], r: 8 }), p({ n: [-2, 61], a: [20, 36], s: -40, o: [10, 82], oe: 1, u: [-36, 0, 1, 0], r: 2 }), p({ h: [4, 34], n: [17, 55], b: -2, a: [0, 32], s: -80, o: [47, 37], so: [15, 20], u: [-37, 0, 1, 0], r: -12 }), p({ h: [4, 34], n: [16, 55.4], b: -2, a: [-2, 34], s: -84, o: [47, 37], so: [15, 20], u: [-37, 0, 1, 0], r: -10 }), p({ h: [4, 34], n: [12, 57], b: -1, a: [0, 34], s: -80, o: [47, 38], so: [15, 21], u: [-37, 0, 1, 0], r: -4 })]);
    // the knife is held by somebody else: his arm goes with it
    his('fy_wrench', [90, 90, 90, 200], { fast: 0.05 }, [p({ h: [4, 34], n: [17, 54], b: -2, a: [48, 24], s: -16, o: [4, 48], u: [120, 0, 1, 0], r: -16 }), p({ h: [4, 34], n: [18, 53], b: -2.4, a: [44, 46], e: 1, s: 34, o: [0, 44], u: [130, 0, 1, 0], r: -26 }), p({ h: [4, 34], n: [20, 51], b: -3, a: [34, 62], e: 1, s: 92, o: [2, 40], u: [140, 0, 1, 0], r: -34 }), p({ h: [4, 34], n: [21, 50], b: -3, a: [22, 66], e: 1, s: 140, o: [6, 38], u: [140, 0, 1, 0], r: -38 })]);
    // both hands full: he looks at the one, at the other
    his('fy_full', [140, 260, 260, 400], { fast: 0.1, loop: true, loopFrom: 3, quiet: true }, [p({ a: [30, 34], s: 60, o: [38, 50], u: [70, 0, 1, 0], r: 4 }), p({ n: [0, 61], a: [28, 36], s: 60, o: [40, 58], u: [64, 0, 1, 0], r: 16 }), p({ n: [-4, 60], b: 1, a: [36, 40], s: 42, o: [24, 62], oe: 1, u: [100, 0, 1, 0], r: -14 }), p({ n: [-7, 60], b: 1.8, a: [34, 34], s: 20, o: [8, 72], oe: 1, u: [112, 0, 1, 0], r: 8 })]);
    // the fork goes in under his own coat
    his('fy_self', [240, 130, 90, 500], { contact: 2, fast: 0.05 }, [p({ n: [-2, 61], a: [10, 50], s: 100, o: [38, 70], oe: 1, u: [196, 0, 1, 0], r: -20 }), p({ n: [-6, 60], b: 1.6, a: [8, 50], s: 110, o: [54, 74], oe: 1, u: [203, 0, 1, 0], r: -26 }), p({ n: [-5, 59], b: 2, a: [14, 56], s: 120, o: [34, 55], u: [195, 0, 1, 0], r: -10 }), p({ n: [-7, 59], b: 2.4, a: [18, 58], s: 100, o: [33, 55], u: [195, 0, 1, 0], r: 10 })]);
    // the knife at the height of his own mask, right across the picture
    his('fy_swath', [200, 60, 90, 260], { contact: 2, fast: 0.05 }, [p({ n: [-6, 60], b: 1, a: [-24, 62], s: 176, o: [30, 50], u: [30, 0, 1, 0], y: 30, t: -12, r: -4 }), p({ h: [1, 34], n: [6, 59], a: [18, 66], s: 206, e: 1, o: [20, 46], y: 14, r: -6 }), p({ h: [4, 34], n: [17, 56], b: -2, a: [46, 60], s: 6, e: 1, o: [-4, 46], u: [120, 0, 1, 0], y: -8, r: -10 }), p({ h: [3, 34], n: [14, 58], a: [38, 74], s: 60, e: 1, o: [-8, 46], u: [130, 0, 1, 0], y: -24, r: 0 })]);
    // you: hanging on the lamp, boots ahead and boots behind; lying back on a dish that runs downhill, a lid over your head
    B7.clip('fy_hang', [160, 160], { loop: true, fast: 0.06, quiet: true, rise: 1 }); VR.fy_hang = [VR.stand[0]];
    PL.fy_hang = [{ h: [3, 12], n: [-1, 20.4], b: 1.4, f: [15, 12], g: [13, 9], k: [1, 1], a: [-4, 32], s: 150, e: 1, o: [4, 31], oe: 1, fg: 1, r: 14 }, { h: [-3, 12], n: [1, 20.4], b: -1.2, f: [-9, 7], g: [-11, 9], k: [1, 1], a: [-3, 32], s: 60, e: 1, o: [5, 31], oe: 1, fg: 1, r: -8 }];
    B7.clip('fy_sled', [120, 120], { loop: true, fast: 0.08, quiet: true, rise: 1 }); VR.fy_sled = [VR.stand[0]];
    PL.fy_sled = [{ h: [-3, 6], n: [-10, 13.4], b: 1.8, f: [10, -5], g: [8, -2], k: [1, 1], a: [-13, 8], s: 196, o: [2, 24], oe: 1, fg: 1, r: 16 }, { h: [-3, 6], n: [-9.4, 13], b: 1.4, f: [10, -4], g: [8, -3], k: [1, 1], a: [-13, 9], s: 192, o: [3, 23.4], oe: 1, fg: 1, r: 10 }];
  })();

  // ================================================================ STRIKE against his FEINT
  // Three cups, three kicks, three times his mask. Then he cannot see that the fork goes past you
  add('S', 'cups', '', function* (c, A, L, d, S) {
    var k = S.kit, n, m, w, bg = big(S), T = 0.15, r = bg ? 66 : 48;
    function crack(w) {
      w.on = false; K.fling(S, 'cup', m.x - d * 8, m.y, -d * rnd(30, 70), -rnd(60, 110)); k.burst('shard', m.x - d * 4, m.y, 7, rad(d, PI), 1.6, 1.2); k.ring(m.x - d * 3, m.y, 12, 1, 0.14, 23, 3); k.sfx('guard_break', 1.7 + n * 0.14, 0.45); k.sfx('glass_clink', 0.7 + n * 0.12, 0.9);
      L.white = 12; k.play(L, 'hit', 0.12, 0, 1); K.lean(S, 7 + n * 4, 0.08); if (!bg) k.go(L, L.x + d * 5, 0.08); k.shake(1.4 + n * 0.5); k.hold(0.02);
    }
    near(S, 1.15); k.play(L, 'tell_F', 0.16, 0, 3); k.play(A, 'sprint'); k.sfx('step', 1.3);
    for (n = 0; n < 3; n++) {
      k.go(A, A.x + d * (n ? 9 : 14), 0.09, k.eLin); yield 0.05; k.cut(A, n === 1 ? 'kick' : 'punt', 0.05); yield 0.05; m = mask(S); w = thrown(S, 'cup', A.x + d * 18, -8 - n * 4); w.to(m.x - d * 4, m.y, T, d * 1100); k.sfx('glass_clink', 1 + n * 0.16, 0.8); k.puff(A.x + d * 12, d * 30, false); k.line(A.x + d * 22, -14 - n * 3, m.x - d * 8, m.y, 2 + n, 0.13); yield T; crack(w);
    }
    near(S, 1.2); k.play(L, 'stagger', 0.16, 0, 1); yield 0.08;
    k.cut(L, 'spear', 0.13); k.play(A, 'slide'); A.trail = 0.3; k.sfx('dash', 1.4); k.go(A, L.x - d * (bg ? 44 : 34), 0.15, k.eLin); yield 0.08; k.line(L.x - d * 30, bg ? -32 : -20, L.x - d * (r + 40), bg ? -30 : -20, 3, 0.16); k.sfx('whoosh_f', 0.8); yield 0.05;  // over your hood, into nothing
    k.cut(A, 'uppercut', 0.07); k.go(A, L.x - d * (bg ? 30 : 26), 0.07); if (bg) k.lift(A, -16, 0.07); yield 0.07;
    land(c, S, d); k.slash(L.x - d * 14, bg ? -48 : -22, bg ? 34 : 26, rad(d, 1.2), -d, 8, 0.9, 1); k.sfx('cut_big', 1.2, 0.8); k.play(L, bg ? 'hit' : 'launch', 0.34, 0, 2); if (bg) { K.lean(S, 20, 0.2); k.go(L, X(L.x + d * 12), 0.3); } else k.hop(L, X(L.x + d * 26), 14, 0.3); L.skid = 0.3;
    near(S, 1.05); home(S, A, A.x - d * 40, 18, 0.34); yield 0.36; if (!bg) { ground(L, k); k.play(L, 'crouchland', 0.24, 1, 3); yield 0.12; }
  });

  // The fork stands in the table, and a fork is a stair. Up the handle, up the arm, one boot on the mask, and you sit on the back of his chair
  add('S', 'fork', 'h', function* (c, A, L, d, S) {
    var k = S.kit, bg = big(S), x = A.x, y, n, way, down, m;
    near(S, 1.1); k.play(L, 'tell_F', 0.2, 0, 3); k.play(A, 'tell_S', 0.14, 0, 2); yield 0.16; if (!bg) k.go(L, x + d * 46, 0.14, k.eIn); else if (d * (L.x - x) > 96) k.go(L, x + d * 94, 0.14); k.cut(L, 'fy_stuck', 0.15); yield 0.08; k.play(A, 'sway', 0.1, 0, 1); k.go(A, x - d * 13, 0.1); yield 0.07;
    k.sfx('stone', 0.8); k.sfx('string', 0.9); k.spark(L.x - d * (bg ? 88 : 42), -4, 10, -PI / 2, 2, 190, 23, 22); K.hop(S, L.x - d * 70, 50, 90); k.scar(L.x - d * (bg ? 90 : 42) - 6, 14, d); k.shake(3); k.hold(0.05); yield 0.05;
    k.play(A, 'leap', 0.06); A.trail = 0.4; k.sfx('leap', 1.2);
    if (bg) {
      way = [[-72, -21], [-56, -34], [-38, -50], [-22, -62]]; for (n = 0; n < 4; n++) { k.go(A, L.x + d * way[n][0], 0.075, k.eLin); k.lift(A, way[n][1], 0.075, k.eLin); yield 0.075; if (!n) k.play(A, 'sprint'); k.sfx('step', 1.3 + n * 0.16); k.sfx('string', 1.1 + n * 0.12, 0.3); k.shake(0.8); }
      m = mask(S); k.play(A, 'leap', 0.05); k.go(A, m.x, 0.07); k.lift(A, m.y - 9, 0.07); near(S, 1.02); yield 0.07; k.sfx('hit', 1.4, 0.6); k.sfx('step', 0.8); L.white = 12; k.play(L, 'kneel', 0.16, 0, 1); K.lean(S, -12, 0.2);  // one boot on the mask
      k.play(A, 'flip', 0.2, 1, 4); y = -116; k.go(A, L.x + d * 13, 0.2, k.eLin); k.lift(A, y - 14, 0.13); yield 0.13; k.lift(A, y, 0.08, k.eIn); yield 0.08;
      k.play(A, 'crouchland', 0.1, 1, 2); K.lean(S, 22, 0.5); k.go(A, L.x + d * 26, 0.24); k.lift(A, y + 7, 0.24); k.play(L, 'listen', 0.2, 1, 2); k.sfx('draw', 0.4, 0.9); k.sfx('silence', 1, 0.6); H.jump(S, 1.5, L.x + d * 8); yield 0.28; H.jump(S, 1, L.x - d * 30);  // the chair stands on two legs, and thinks about it
      k.cut(A, 'strike', 0.09); m = mask(S); k.go(A, m.x + d * 8, 0.09, k.eIn); k.lift(A, m.y + 6, 0.09, k.eIn); k.sfx('whoosh_s', 0.9); yield 0.09;
      land(c, S, d); k.line(A.x + d * 14, -124, A.x - d * 18, -34, 7, 0.2); k.sfx('cut_big', 0.8); k.hold(0.05); down = topple(S);
      if (!down) { k.play(L, 'stagger', 0.5, 0, 4); K.lean(S, 32, 0.2); k.go(L, X(L.x + d * 10), 0.3); }
      near(S, 1); home(S, A, L.x - d * 90, 30, 0.46); yield 0.24; if (!down) { K.lean(S, -20, 0.12); yield 0.1; k.sfx('stone', 0.6); thud(S, L.x, 0.5); } else k.sfx('gust', 0.6); yield down ? 0.62 : 0.42;
    } else {  // your weight bends it, and then you are not there any more
      k.go(A, L.x - d * 22, 0.12, k.eLin); k.lift(A, -30, 0.08); yield 0.08; k.lift(A, -15, 0.09, k.eIn); yield 0.05; k.play(A, 'crouchland', 0.16, 1, 2); k.lift(A, -9, 0.16, k.eOut); k.play(L, 'press', 0.16, 0, 1); k.sfx('string', 0.5); k.sfx('draw', 0.5, 0.7); near(S, 1.35); yield 0.2;
      near(S, 1); k.sfx('string', 1.6); k.sfx('whoosh_s', 1.2); home(S, A, L.x - d * 66, 44, 0.5); yield 0.03; land(c, S, d); k.play(L, 'uppercut', 0.1, 2, 3); k.ring(L.x, -26, 30, 1, 0.2, 23, 4); k.slash(L.x - d * 8, -26, 30, rad(d, -0.9), -d, 7, 0.9, 1); yield 0.05;
      k.play(L, 'flung', 0.56, 0, 5); L.trail = 0.5; k.hop(L, X(L.x + d * 46), 74, 0.6); for (n = 0; n < 4; n++) { yield 0.14; k.sfx('string', 1.4 - n * 0.2, 0.4 - n * 0.08); } yield 0.05; ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 1); K.smash(S, L.x, 20); k.sfx('guard_break', 0.8, 0.7); yield 0.34;
    }
    S.go(S.mid + d * 10);
  });

  // ================================================================ GUARD against his STRIKE
  // The knife is in the lid and stays there. A lid is a wheel; his arm is on it. Then it is a gong
  add('G', 'lid', '', function* (c, A, L, d, S) {
    var k = S.kit, bg = big(S), l = K.lid(S, 'G'), D = bg ? 88 : 46, f, m;
    near(S, 1.15); k.play(L, 'tell_S', 0.2, 0, 3); k.play(A, 'catch', 0.16, 0, 2); K.throwLid(S, 'G', A.x + d * 13, -19, 0.15, 10, 360); yield 0.15; K.hold(S, 'G', A, 13, 19, 90); k.sfx('steal', 1.1, 0.7); k.play(A, 'guard', 0.14, 0, 1);
    k.go(L, A.x + d * D, 0.13, k.eIn); k.cut(L, 'strike', 0.13); yield 0.13; f = l.held || {}; k.go(A, A.x - d * 7, 0.1); A.skid = 0.12; H.clang(S, A.x + d * 18, -20, 0.9, rad(d, 2.6)); k.sfx('clash_g', 0.8); k.sfx('toll', 1.5, 0.6); k.hold(0.05); near(S, 1.3); yield 0.1;
    k.play(L, 'fy_wrench', 0.3, 0, 3); k.play(A, 'deflect', 0.26, 1, 3); E(f, 'ang', 90 + 270, 0.24, 'io'); E(f, 'dy', 26, 0.2); k.sfx('draw', 0.7); k.sfx('yank', 1.1, 0.7); K.lean(S, -14, 0.6); yield 0.13; k.spark(A.x + d * 18, -28, 7, -PI / 2, 3, 170, 23, 22); yield 0.12;
    m = mask(S); k.play(A, 'leap', 0.07); A.trail = 0.2; k.go(A, m.x - d * 24, 0.1, k.eIn); k.lift(A, bg ? m.y + 25 : -6, 0.1, k.eOut); f.ang = 90; f.dx = 17; f.dy = 22; k.sfx('whoosh_f', 0.8); yield 0.07; k.cut(A, 'pommel', 0.05); m = mask(S); k.go(A, m.x - d * (bg ? 21 : 29), 0.05, k.eIn); yield 0.05;
    m = mask(S); land(c, S, d); k.ring(m.x - d * 4, m.y, 36, 1, 0.24, 23, 5); k.ring(m.x - d * 4, m.y, 20, 1, 0.16, 23, 3); k.sfx('big_bell', 1.7, 0.7); k.sfx('clang', 0.7); k.shake(3.4); H.jump(S, 1.7, m.x - d * 6); k.hold(0.06); yield 0.05; H.jump(S, 1.05, m.x - d * 24);
    if (bg) { k.play(L, 'stagger', 0.42, 0, 3); K.lean(S, 27, 0.22); k.go(L, X(L.x + d * 14), 0.3); } else { k.play(L, 'flung', 0.34, 0, 5); k.hop(L, X(L.x + d * 38), 18, 0.34); }
    yield 0.05; K.throwLid(S, 'G', A.x - d * 6, 0, 0.42, 40, d * 540); home(S, A, A.x - d * (bg ? 48 : 30), 20, 0.36); yield 0.36; if (!bg) { ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.5); } yield 0.14;
  });

  // The knife mows the table. You are not on the table. The great lamp comes down a little with your weight, goes back, and then it comes
  add('G', 'lamp', 'h', function* (c, A, L, d, S) {
    var k = S.kit, o = S.o, bg = big(S), q = o.chand, on = false, w = { u: 0, a: 0, y: 0 }, px, down, y1, i, t = 0;
    if (!q || q.down) { yield* mouth(c, A, L, d, S); return; }
    y1 = bg ? -76 : -52; px = A.x + d * 26; o.lampAt = undefined;
    near(S, 1); k.play(L, 'tell_S', 0.22, 0, 3); k.play(A, 'low', 0.16); E(q, 'x', px, 0.3, 'io'); k.sfx('string', 0.5, 0.5); yield 0.18; k.go(L, px + d * (bg ? 64 : 44), 0.16, k.eIn); k.cut(L, 'sweep', 0.2); k.play(A, 'leap', 0.08); A.trail = 0.3; k.sfx('leap', 0.9); E(q, 'y', -130, 0.17, 'out'); k.go(A, px, 0.17, k.eLin); k.lift(A, -92, 0.17, k.eOut); yield 0.17;
    on = true; w.y = -128; E(w, 'y', y1 - 34, 0.24, 'out'); k.play(A, 'fy_hang', 0.2, 0, 1); k.sfx('yank', 0.7); k.sfx('clank', 0.8); k.burst('ember', px, w.y, 8, PI / 2, 2, 1.2);
    S.fx.hook = function (dt) { if (!on) return; t += dt; q.x = px + d * w.a; q.y = w.y - w.a * w.a * 0.012; A.x = A.px = q.x; A.y = q.y + 36; if (M.random() < dt * 26) k.burst('ember', q.x + rnd(-28, 28), q.y - 4, 1, PI / 2, 1.6, 0.8); };
    k.sfx('whoosh_s', 1.1); k.line(L.x - d * 20, -16, L.x - d * (bg ? 100 : 50), -16, 5, 0.18); K.sweep(S, L.x - d * 100, L.x - d * 28, -d * 190, 110); yield 0.06;  // everything that stood before him is gone, and you hang over it
    k.pose(A, 'fy_hang', 1); E(w, 'a', -46, 0.3, 'io'); k.play(L, 'listen', 0.24, 0, 1); yield 0.3; k.sfx('hunt_silence', 1, 0.3); H.jump(S, 1.5, A.x + d * 30); yield 0.1; H.jump(S, 1, L.x - d * 40); k.pose(A, 'fy_hang', 0); E(w, 'a', d * (L.x - px) - (bg ? 27 : 21), 0.24, 'in'); k.sfx('whoosh_s', 0.5); k.sfx('gust', 0.8); A.trail = 0.3; k.play(L, 'tell_G', 0.2, 0, 1); yield 0.24;
    on = false; land(c, S, d); k.halt(A); k.ring(L.x - d * 14, bg ? -56 : -24, 40, 1, 0.24, 23, 5); k.sfx('door_burst', 0.9, 0.8); k.sfx('clang', 0.5, 0.7); k.burst('ember', q.x, q.y, 18, rad(d, 0), 2, 2); k.hold(0.06); k.shake(5);
    down = topple(S, bg ? 8 : 0); if (!down) { if (bg) { k.play(L, 'stagger', 0.6, 0, 4); K.lean(S, 36, 0.26); k.go(L, X(L.x + d * 26), 0.4); L.skid = 0.4; } else { k.play(L, 'flung', 0.44, 0, 5); L.trail = 0.3; k.hop(L, X(L.x + d * 54), 34, 0.46); } }
    home(S, A, A.x - d * 58, 22, 0.44); i = q.x; S.fx.hook = function (dt) { w.u += dt; q.x = i - d * 34 * M.sin(w.u * 6) * M.exp(-w.u * 1.4); q.y += (-152 - q.y) * M.min(1, dt * 3); }; k.sfx('string', 0.4, 0.5); yield 0.44;
    if (!down && !bg) { ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 1); } if (!down && bg) { k.sfx('stone', 0.55); thud(S, L.x + d * 6, 0.7); } yield 0.36; S.go(S.mid + d * 12); E(q, 'y', -152, 0.3, 'io'); o.lampAt = 1;
  });
  // The lamp lies on the table already. Two lids then, one over and one under the knife: they shut. He does not let go of it
  function* mouth(c, A, L, d, S) {
    var k = S.kit, bg = big(S), D = bg ? 86 : 46, a, b, n, u, on = false, x, r, down;
    near(S, 1.1); k.play(L, 'tell_S', 0.26, 0, 3); k.play(A, 'tell_G', 0.2, 0, 2); K.throwLid(S, 'S', A.x + d * 18, -44, 0.2, 16, 360); K.throwLid(S, 'G', A.x + d * 18, -8, 0.2, 26, 180); yield 0.2; K.hold(S, 'S', A, 18, 40, 0); K.hold(S, 'G', A, 18, 6, 180); a = K.lid(S, 'S').held; b = K.lid(S, 'G').held;
    k.go(L, A.x + d * D, 0.14, k.eIn); k.cut(L, 'strike', 0.14); yield 0.12; E(a, 'dy', 24, 0.05, 'in'); E(b, 'dy', 13, 0.05, 'in'); k.play(A, 'catch', 0.1, 1, 2); yield 0.05;
    H.clang(S, A.x + d * 20, -20, 1); k.sfx('door_burst', 1.6, 0.6); k.sfx('toll', 1.1, 0.7); k.hold(0.09); near(S, 1.35); k.play(A, 'press', 0.2, 1, 2); k.play(L, 'fy_wrench', 0.2, 0, 1); yield 0.14; k.go(L, L.x + d * 7, 0.09); K.lean(S, 12, 0.1); k.sfx('yank', 0.9, 0.7); yield 0.11; k.go(L, L.x - d * 7, 0.08); yield 0.1;  // he pulls. It is shut
    near(S, 1);
    if (bg) {
      k.cut(A, 'heave', 0.14); k.go(A, A.x - d * 26, 0.2, k.eOut); k.go(L, L.x - d * 30, 0.2, k.eIn); K.lean(S, -40, 0.42); k.play(L, 'kneel', 0.2, 0, 1); k.sfx('whoosh_s', 0.7); k.sfx('draw', 0.4); yield 0.2;
      land(c, S, d); k.play(L, 'slam', 0.3, 1, 1); K.smash(S, L.x - d * 40, 26); thud(S, L.x - d * 34, 1.1); k.sfx('guard_break', 0.6); k.hold(0.07); yield 0.22;  // his mask in his own plate
      down = topple(S); if (!down) { K.lean(S, 24, 0.24); k.play(L, 'stagger', 0.4, 1, 3); k.go(L, X(L.x + d * 26), 0.4); } home(S, A, A.x - d * 10, 12, 0.3); yield down ? 0.7 : 0.4;
    } else {  // twice round you, at the end of his own knife
      x = A.x; on = true; u = 0; r = 40; A.free = true; k.play(L, 'flung', 0.44, 0, 5); k.sfx('whoosh_s', 0.6);
      S.fx.hook = function (dt) { if (!on) return; u += dt * (8 + u * 1.4); var s = M.cos(u), z = M.sin(u); L.x = L.px = x + d * s * r; L.y = -10 - 14 * M.min(1, u / 3) - z * 7; L.airborne = true; A.flip = d * s < 0; S.st.top = z > 0 ? 'p' : 'r'; a.dx = b.dx = 17 * M.max(0.3, M.abs(s)); };
      k.play(A, 'whirl'); for (n = 0; u < 10 && n < 9; n++) { yield 0.1; if (n % 2 === 0) { K.sweep(S, x - 48, x + 48, d * (n % 4 ? 150 : -150), 90); k.sfx('whoosh_f', 0.6 + n * 0.08, 0.8); k.play(L, 'flung', 0.3, 0, 5); } k.shake(1.2 + n * 0.3); }
      for (n = 0; n < 40 && !(M.cos(u) > 0.4 && M.sin(u) < 0.1); n++) yield 0.016;
      on = false; A.flip = d < 0; S.fx.hook = null; S.st.top = 'p'; land(c, S, d); a.dy = 40; k.play(A, 'heave', 0.3, 1, 3); k.play(L, 'flung', 0.4, 0, 5); L.trail = 0.4; k.hop(L, X(x + d * 128), 26, 0.4); k.sfx('gust', 1); yield 0.4; ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 1.1); K.smash(S, L.x, 24); k.sfx('guard_break', 0.7); yield 0.34; A.free = false;
    }
    S.go(S.mid + d * 10);
  }

  // ================================================================ FEINT against his GUARD
  // A loaf. He takes it, on the fork: he has manners. Another, on the knife. Now both his hands are full
  add('F', 'bread', '', function* (c, A, L, d, S) {
    var k = S.kit, bg = big(S), b = [], m, y = bg ? -44 : -22;
    function on(f) { return function () { var p = f(L); return { x: p.tx - (p.tx - p.x) * 0.14, y: p.ty - (p.ty - p.y) * 0.14, a: d * (90 - p.a) }; }; }
    near(S, 1.1); k.play(L, 'cross', 0.14, 0, 1); k.play(A, 'heave', 0.12, 0, 1); yield 0.12; k.cut(A, 'hurl', 0.08); yield 0.06; b[0] = thrown(S, 'loaf', A.x + d * 16, -24); b[0].to(L.x - d * (bg ? 58 : 26), bg ? -100 : -50, 0.2); k.sfx('whoosh_f', 0.8); k.play(L, 'fy_full', 0.3, 0, 1); yield 0.2;
    b[0].f = on(K.fork); k.sfx('step', 1.6); k.sfx('steal', 1.4, 0.5); k.shake(1); yield 0.08; k.cut(A, 'hurl', 0.09); yield 0.08; m = K.knife(L); b[1] = thrown(S, 'loaf', A.x + d * 16, -24); b[1].to(m.tx, m.ty, 0.17); k.sfx('whoosh_f', 1); yield 0.17; b[1].f = on(K.knife); k.sfx('step', 1.3); k.sfx('steal', 1.1, 0.5); k.play(L, 'fy_full', 0.34, 1, 3); H.jump(S, 1.7, L.x - d * 18); yield 0.3; H.jump(S, 1.1, (A.x + L.x) / 2);  // he looks at the one. He looks at the other
    k.play(A, 'sprint'); k.sfx('dash', 1.1); k.go(A, L.x - d * (bg ? 48 : 36), 0.13, k.eIn); yield 0.11; k.play(A, 'leap', 0.05); if (bg) k.lift(A, y + 22, 0.09); k.cut(A, 'bigboot', 0.09); k.go(A, L.x - d * (bg ? 32 : 25), 0.09); yield 0.09;
    land(c, S, d); b.forEach(function (w, i) { w.f = null; w.vx = d * (i ? 40 : -50); w.vy = -150 - i * 60; w.va = 600; }); k.ring(L.x - d * 10, y, 26, 1, 0.18, 23, 4); k.sfx('shove', 0.7); k.sfx('splash', 0.7, 0.6); k.shake(2.6); near(S, 1.05);
    if (bg) { k.play(L, 'stagger', 0.4, 0, 3); K.lean(S, 24, 0.2); k.go(L, X(L.x + d * 16), 0.3); } else { k.play(L, 'launch', 0.3, 0, 3); k.hop(L, X(L.x + d * 34), 12, 0.28); }
    home(S, A, A.x - d * 44, 16, 0.34); yield 0.36; if (!bg) { ground(L, k); k.play(L, 'crouchland', 0.2, 1, 3); } yield 0.12;
  });

  // The coat is open, so you go in. He feels for you. He listens. He has a fork
  add('F', 'coat', '', function* (c, A, L, d, S) {
    var k = S.kit, n, w, l, lx, t = 0, on = false, x;
    if (big(S)) {
      near(S, 1.15); k.play(L, 'cross', 0.14, 0, 1); k.play(A, 'tell_F', 0.1, 0, 2); yield 0.1; k.play(A, 'slide'); A.trail = 0.3; k.sfx('dash', 1.3); k.go(A, L.x - d * 26, 0.17, k.eIn); yield 0.15; k.play(A, 'leap', 0.05); S.st.top = 'r'; k.go(A, L.x - d * 4, 0.08); k.lift(A, -20, 0.08); yield 0.08;
      A.hidden = true; k.sfx('curtain', 1.2); k.sfx('glass_clink', 0.5, 0.6); k.puff(L.x - d * 10, 0, false); near(S, 1.25, L.x - d * 26); k.play(L, 'wipe', 0.3, 0, 2); S.fx.hook = function (dt) { t += dt; if (on) K.lean(S, 7 * M.sin(t * 26), 0.05); }; on = true; yield 0.2; k.sfx('curtain', 1.6, 0.5);
      ground(A, k); A.x = A.px = L.x + d * 17; A.y = -40; A.airborne = true; A.hidden = false; A.flip = d > 0; k.pose(A, 'idle', 0); k.lift(A, -57, 0.09); k.play(L, 'listen', 0.2, 1, 2); on = false; k.sfx('tick', 1.4, 0.6); H.jump(S, 1.75, L.x - d * 4); yield 0.24; H.jump(S, 1.15, L.x - d * 26); k.lift(A, -34, 0.07); yield 0.07; A.hidden = true;  // over his shoulder: here
      k.play(L, 'fy_self', 0.26, 0, 1); k.sfx('draw', 1.2, 0.6); yield 0.2; k.cut(L, 'fy_self', 0.05); yield 0.05;
      ground(A, k); A.hidden = false; A.x = A.px = L.x - d * 26; A.y = -26; A.airborne = true; A.flip = d < 0; home(S, A, L.x - d * 92, 24, 0.4); A.trail = 0.3; land(c, S, d); S.st.top = 'p'; k.play(L, 'fy_self', 0.5, 2, 3); k.sfx('crack', 0.8); k.sfx('glass_storm', 1.3, 0.6); k.sfx('splash', 0.6, 0.7); k.burst('shard', L.x - d * 8, -46, 16, rad(d, PI), 2, 1.4); k.ring(L.x - d * 6, -48, 28, 1, 0.2, 23, 4); k.shake(3); if (R.Art.feastHost) R.Art.feastHost.level *= 0.72; near(S, 1.05); K.lean(S, 17, 0.3); yield 0.4; k.play(L, 'kneel', 0.24, 0, 1); yield 0.2;
      return;
    }
    // He has no coat for two any more. But there is a lid, and it walks
    x = (A.x + L.x) / 2 - d * 14; l = K.lid(S, 'F'); near(S, 1.25); k.play(L, 'cross', 0.2, 0, 1); K.throwLid(S, 'F', x, -30, 0.2, 14, 360); k.play(A, 'slide'); A.trail = 0.2; k.sfx('dash', 1.4); k.go(A, x, 0.17, k.eLin); yield 0.18; A.hidden = true; ground(A, k); K.throwLid(S, 'F', x, 0, 0.06, 0, 0); k.puff(x, 0, false); yield 0.12;
    for (n = 0; n < 3; n++) { lx = x + d * (n + 1) * 5; K.throwLid(S, 'F', lx, 0, 0.09, 5, 0); k.sfx('step', 1.7, 0.4); if (n === 0) k.play(L, 'listen', 0.3, 0, 2); yield 0.11; } x = lx;
    k.play(L, 'stalk'); k.go(L, x + d * 34, 0.14, k.eIO); yield 0.13; w = K.fling(S, 'cup', x, 0, 0, 0); w.a = w.va = 0; k.cut(L, 'uppercut', 0.08); yield 0.08; K.throwLid(S, 'F', x - d * 22, 0, 0.5, 62, 540); k.sfx('clang', 1.7, 0.7); k.play(L, 'listen', 0.2, 1, 2); near(S, 1.4); yield 0.16; k.sfx('tick', 1.5, 0.6);  // one cup
    A.x = A.px = L.x + d * 24; A.flip = d > 0; A.hidden = false; k.pose(A, 'tell_S', 3); k.sfx('silence', 1, 0.3); yield 0.16; L.flip = d < 0; k.play(L, 'swept', 0.1); yield 0.05; k.cut(A, 'strike', 0.06); k.go(A, L.x + d * 20, 0.06); yield 0.06;
    land(c, S, -d); near(S, 1.05); k.slash(L.x + d * 6, -20, 26, rad(d, PI - 0.6), d, 7, 0.9, 1); k.play(L, 'launch', 0.3, 0, 3); k.hop(L, X(L.x - d * 16), 16, 0.28); k.play(A, 'flip', 0.4, 0, 5); k.hop(A, X(L.x - d * 74), 52, 0.42); A.land = 'land'; k.sfx('leap', 1); yield 0.28; ground(L, k); L.flip = d > 0; k.play(L, 'slam', 0, 1); thud(S, L.x, 0.5); K.smash(S, w.x, 8); yield 0.3; A.flip = d < 0;
  });

  // The oldest trick there is. Every cup stays where it is
  add('F', 'cloth', 'h', function* (c, A, L, d, S) {
    var k = S.kit, o = S.o, bg = big(S), x0, x1, b, w = { x: 0 }, on = true, down = false, n, hx, up;
    near(S, 1.1); k.play(L, 'cross', 0.2, 0, 1); k.play(A, 'tell_S', 0.14, 0, 3); k.go(A, A.x + d * 12, 0.14); yield 0.17; k.sfx('swing', 0.8, 0.5); k.play(L, 'cross', 0.3, 1, 2); k.play(A, 'low', 0.08); yield 0.07; k.play(A, 'crouchland', 0.14, 1, 2); near(S, 1.25); x0 = A.x + d * 13; K.ruck(S, x0, 0.42, 0.14); k.sfx('steal', 0.8, 0.8); k.sfx('curtain', 1.5, 0.5); yield 0.18;  // two hands full of cloth
    k.sfx('silence', 1, 0.5); H.jump(S, 1.8, A.x + d * 16); k.hold(0.06); yield 0.14; x1 = X(L.x + d * (bg ? 58 : 44)); b = [x1, x1]; o.bare.push(b); w.x = x1; S.fx.hook = function () { if (on) { b[0] = M.min(w.x, x1); b[1] = M.max(w.x, x1); } };
    H.jump(S, 1, (A.x + L.x) / 2); k.play(A, 'heave', 0.3, 1, 3); k.go(A, A.x - d * 22, 0.2, k.eOut); A.skid = 0.2; K.ruck(S, x0 - d * 20, 1, 0.12); E(w, 'x', x0 - d * 6, 0.17, 'in'); k.sfx('whoosh_s', 0.8); k.sfx('curtain', 0.7); k.sfx('gust', 1.4, 0.7); for (n = 0; n < 4; n++) { k.line(w.x, 2 + n, w.x + d * 44, 2 + n, 2, 0.12); yield 0.03; }
    if (bg) { k.play(L, 'undone', 0.3, 0, 1); k.go(L, L.x - d * 20, 0.1); K.lean(S, 40, 0.3); } else { k.play(L, 'undone', 0.4, 0, 2); k.hop(L, L.x - d * 6, 34, 0.42); L.trail = 0.3; }
    yield 0.06; k.sfx('hunt_silence', 1, 0.3); yield bg ? 0.16 : 0.36;
    if (!bg) ground(L, k); land(c, S, d); if (bg) { down = topple(S, 20); if (!down) { k.play(L, 'slam', 0.4, 0, 2); K.lean(S, 40, 0.18); k.hop(L, X(L.x + d * 6), 14, 0.26); } } else { k.play(L, 'slam', 0, 1); k.ring(L.x, 0, 40, 0.22, 0.3, 11, 4); k.puff(L.x - 10, -70, true); k.puff(L.x + 10, 70, true); k.sfx('stone', 0.7); }
    yield down ? 0.3 : 0.26; if (bg && !down) { k.halt(L); L.y = 0; L.airborne = false; k.sfx('stone', 0.5); k.puff(L.x + d * 16, d * 60, true); k.puff(L.x - d * 16, -d * 60, true); K.lean(S, -20, 0.14); k.play(L, 'stagger', 0.36, 1, 4); }
    k.play(A, 'land', 0.2); k.sfx('tick', 1.8, 0.5); yield 0.16; k.sfx('glass_clink', 1.7, 0.35); yield down ? 0.4 : 0.2;  // one of them rings a little
    // you shake it out, and it lies down again. Not under him
    k.play(A, 'heave', 0.2, 0, 2); k.sfx('curtain', 1); up = { x: x0 - d * 20 }; hx = cl(L.x, 40, 320); on = false; S.fx.hook = function () { b[0] = M.min(w.x, x1); b[1] = M.max(w.x, x1); if (o.ruck) o.ruck.x = up.x; }; E(up, 'x', hx - d * 20, 0.26, 'io'); E(w, 'x', hx - d * 14, 0.26, 'io'); K.ruck(S, x0 - d * 20, 0.25, 0.26); yield 0.27;
    K.ruck(S, up.x, 0, 0.16); x1 = hx + d * 34; b[0] = M.min(hx - d * 14, x1); b[1] = M.max(hx - d * 14, x1); S.fx.hook = null; S.go(S.mid + d * 8); yield 0.06;
  });

  // ================================================================ THE LAST BLOW
  function every(S, f) { var f0 = S.fx.hook; S.fx.hook = function (dt) { if (f0) f0(dt); f(dt); }; }
  // his half of the table and yours: the cloth as a strip that can be hung on any slope. 18 rows of its top, then it hangs
  var strip = null;
  function cloth() {
    return strip || (strip = Q.sheets(360, 84, function (x, y, v) {
      var s = Q.st(M.round(x * 0.5) + v * 31, y * 4 + v * 13), f = Q.fl(x + v * 9, y + v * 5), n; if (y < 2) return f > 0.24 ? 0 : 5; if (y < 19) return s > 0.95 ? 3 : s > 0.84 ? 4 : s > 0.74 ? 5 : 6; if (y < 21) return f > 0.3 ? 3 : 0;
      n = Q.big(x + (Q.big(x, 1, 22) - 0.5) * y * 0.3, 3, 5) * 0.72 + f * 0.28; if (y > 74 - 9 * Q.big(x, 7, 9)) return -1; return n > 0.72 ? 1 : n > 0.63 ? 2 : n > 0.55 ? 3 : y > 48 ? 4 : 5;
    }));
  }
  function slant(g, ox, fy, d, x0, k, scroll) {  // everything behind x0 stands up, k high for one along
    var T = G.stain, img = cloth()[M.floor(G.beat()) % 3].get(T.k > 0.6 ? T.hue : 0), m = tones(), x, u, y, i, a; if (k < 0.01) return;
    g.fillStyle = R.Pal.hex[m[0]]; for (x = 0; x < 180; x++) { u = d * (x0 - x - ox); if (u >= 0) { y = M.round(fy - u * k); g.fillRect(x, y, 1, fy + 200 - y); } }
    for (i = 0; i < 26; i++) { u = 20 + i * 11; a = u * k; if (a > 60) rc(g, m[i % 4 ? 1 : 2], x0 - d * u - ox - 7, fy - a * (0.1 + 0.6 * G.h(i, 3, 61)) + 26, 5 + G.h(i, 4, 61) * 16, 1); }  // the dark under it
    for (i = 0; i < 2; i++) { u = 64 + i * 74; for (a = 0; a < 46; a += 2) rc(g, a % 6 ? m[2] : m[3], x0 - d * (u - a * 0.66 * k) - ox, fy - u * k + 62 + a * 0.6, 3, 2); }  // its legs, in the air
    for (x = 0; x < 180; x++) { u = d * (x0 - x - ox); if (u < 0) continue; g.drawImage(img, Q.md(M.round(u + scroll), 360), 0, 1, 84, x, M.round(fy - u * k) - 9, 1, 84); }
    for (i = 0; i < 9; i++) { a = 4 + G.h(i, 5, 61) * 15; rc(g, m[0], x0 - ox - d * i - 2, fy - 12 - a * M.min(1, k), 4, a + 8); rc(g, m[i % 3 ? 3 : 5], x0 - ox - d * i - 1, fy - 11 - a * M.min(1, k), 1.5, a); }  // where it broke
  }
  // things that hang in the air: as they lie on the table, and three great ones
  function shower(S, x, n) { var L = [], i, kind = ['cup', 'plate', 'candle', 'cup', 'loaf', 'bottle', 'plate', 'bowl', 'cup', 'sticks'], w; for (i = 0; i < n; i++) { w = K.fling(S, kind[i % 10], x - 84 + (i * 61 % 168) + rnd(-5, 5), -70 - (i * 97 % 230) + rnd(-8, 8), 0, 0); w.a = M.floor(rnd(0, 4)) * 90; w.z = i % 3 ? 1 : 0; w.lit = w.k === 'candle' || w.k === 'sticks'; if (w.lit) w.a = 0; w.vy = -1; L.push(w); } return L; }

  // THE SIGNATURE. He means to split you, and splits the table: your half of it stands up like a wall. A silver dish, a lid over your hood, and down
  add('G', 'ramp', 'hz', function* (c, A, L, d, S) {
    var k = S.kit, st = S.st, o = S.o, bg = big(S), w = { k: 0, u: 0, scroll: 0 }, up = false, ride = false, x0, W0 = o.ware, L0, dish = true, i, f, KM = 1.4, y, drops = [], a1, cam = k.cam, xl;
    function at(u) { return -u * w.k; }
    try {
      near(S, 1.05); k.play(A, 'tell_G', 0.3, 0, 2); K.throwLid(S, 'G', A.x + d * 9, -26, 0.24, 18, 360); if (bg) { k.play(L, 'tell_S', 0.4, 0, 3); K.lean(S, 30, 0.55); k.sfx('draw', 0.35, 0.8); } else { k.play(L, 'leap', 0.16); k.sfx('leap', 0.6); k.hop(L, L.x + d * 4, 78, 0.6); } k.sfx('hunt_breath', 0.6, 0.6);
      yield 0.25; K.hold(S, 'G', A, 9, 28, 24); k.play(A, 'guard', 0.2, 0, 2); if (!bg) k.play(L, 'tell_S', 0.2, 0, 3); yield 0.2; k.cut(L, 'carve', 0.15); K.lean(S, -34, 0.4); k.sfx('whoosh_s', 0.45); yield 0.15;
      // 1 it stands up
      x0 = L.x - d * (bg ? 52 : 34); up = true; ground(L, k); A.free = L.free = true; L0 = []; o.ware = L0; for (i = 0; i < 13; i++) { f = K.fling(S, ['plate', 'cup', 'candle', 'loaf', 'cup', 'bowl', 'bottle'][i % 7], x0, 0, 0, 0); f.u = 14 + i * 22 + rnd(-5, 5); f.v = 0; f.z = 1; f.h = 0; f.va = 0; f.a = 0; f.lit = f.k === 'candle'; }
      S.fx.back.push(function (g, ox, fy) { if (!up) return; ['S', 'G', 'F'].forEach(function (n) { var q = K.dish(S, n); q.z = 0; if (!q.lid.held) q.lid.z = 0; }); slant(g, ox, fy, d, x0, w.k, w.scroll); if (ride && dish) put(g, 'dish', A.x - ox - d * 1, fy + A.y + 7, d * M.atan(w.k) * 180 / PI); });
      every(S, function (dt) { if (!up) return; L0.forEach(function (q) { if (w.k > 1) { q.v += 190 * dt; q.u += (w.go ? 460 - q.v : -q.v) * dt; if (!w.go && q.u < 4) { q.u = 4; q.v = 0; } if (w.go && q.u > 330) q.u -= 300; } q.x = cl(x0 - d * q.u, 3, 357); q.y = M.min(-0.01, at(q.u) - 2); q.vx = q.vy = 0; if (q.k !== 'candle') q.a += (w.k > 1 ? 340 : 0) * dt; }); if (ride) { A.x = A.px = x0 - d * w.u; A.y = at(w.u) - 7; A.airborne = true; } });
      k.sfx('door_burst', 0.45); k.sfx('thunder', 0.8, 0.8); k.sfx('stone', 0.4); k.burst('shard', x0, -8, 26, -PI / 2, 2.6, 2.4); k.shake(8); k.kick(0, 10); k.hold(0.07); cam.zf = 1; cam.zt = 1; cam.fast = 9; cam.hold = x0 - d * 6;
      E(w, 'k', KM, 0.2, 'out'); k.play(A, 'launch', 0.42, 0, 3); A.trail = 0.4; k.hop(A, x0 - d * 90, 56, 0.44, -90 * KM - 8); K.hold(S, 'G', A, -2, 34, -10); yield 0.24; k.sfx('string', 0.4, 0.7); k.sfx('gust', 0.7); yield 0.2;
      // 2 on the dish. Down there he waits
      ride = true; w.u = 90; k.play(A, 'fy_sled', 0.3, 0, 1); K.hold(S, 'G', A, 5, 26, 34); k.sfx('clang', 1.5, 0.8); k.spark(A.x, A.y + 8, 8, -PI / 2, 2, 150, 23, 22); E(w, 'u', 85, 0.34, 'in'); k.play(L, 'fy_swath', 0.3, 0, 0); k.sfx('silence', 1, 0.5); yield 0.34;
      // 3 beside you, all the way down
      H.jump(S, 1.6, A.x + d * 18); w.go = true; k.play(A, 'fy_sled'); E(w, 'scroll', -560, 0.85, 'in'); k.sfx('dash', 0.7); k.sfx('draw', 0.6, 1); every(S, function (dt) { if (w.go && M.random() < dt * 50) { k.spark(A.x - d * 12, A.y - 8, 3, rad(d, PI + 0.9), 0.6, 230, 23, 22); if (M.random() < 0.3) k.line(A.x + d * 60, A.y + 20 - rnd(0, 60), A.x + d * 8, A.y - 42 - rnd(0, 60), 1, 0.1); } });
      for (i = 0; i < 5; i++) { yield 0.16; k.sfx('glass_clink', 0.9 + i * 0.15, 0.7); k.sfx('tick', 1 + i * 0.1, 0.4); k.shake(1 + i * 0.4); K.lid(S, 'G').held.ang = 34 + (i & 1 ? 9 : -7); }
      // 4 under the knife
      w.go = false; w.scroll = 0; w.u = 92; H.jump(S, 1, x0 - d * 5); E(w, 'u', 5, 0.5, 'in'); k.cut(L, 'fy_swath', 0.41); k.sfx('whoosh_s', 0.6); yield 0.4; y = K.lid(S, 'G'); k.spark(y.x, y.y - 10, 22, rad(d, PI), 1, 300, 23, 22); k.ring(y.x, y.y - 8, 26, 1, 0.16, 23, 3); k.sfx('clash_g', 1.3); k.sfx('draw', 1.7); k.hold(0.05); y.held.ang = -30; yield 0.1;
      // 5 the dish stops at his plate. You do not
      ride = false; k.sfx('clang', 0.6); k.sfx('guard_break', 1.2); k.burst('shard', x0, -10, 14, -PI / 2, 2, 2); k.shake(6); k.hold(0.06); k.play(A, 'flip', 0.24, 1, 4); A.trail = 0.6; k.sfx('leap', 0.6); k.lift(A, -210, 0.24, k.eOut); k.go(A, L.x - d * 36, 0.24, k.eLin); K.throwLid(S, 'G', x0 - d * 20, -180, 0.24, 0, 300); k.play(L, bg ? 'tell_G' : 'listen', 0.2, 0, 1); K.lean(S, 24, 0.3); E(cam, 'ky', -30, 0.1); yield 0.2;
      // 6 everything hangs. Not a drop falls
      up = false; o.ware = W0; xl = cl(L.x, 70, 290); L.x = L.px = xl; k.halt(A); k.halt(L); st.rise = 96; H.jump(S, 1, xl - d * 10); W0.forEach(function (q) { q.y = 0; q.vx = q.vy = 0; }); i = W0.length; L0 = shower(S, xl - d * 12, 20); K.hang(S, 99); K.hold(S, 'G', { x: xl - d * 66, y: -104 }, 0, 0, 40); K.hold(S, 'S', { x: xl + d * 42, y: -226 }, 0, 0, -130); K.hold(S, 'F', { x: xl - d * 6, y: -250 }, 0, 0, 70);
      [['cup', -74, -92, 60], ['loaf', -50, -62, 20], ['cup', -34, -246, -110], ['dish', 34, -72, -24], ['cup', -22, -140, 150], ['loaf', 44, -262, -60], ['cup', 60, -204, 30], ['cup', 8, -196, -40]].forEach(function (q, j) { var f = thrown(S, q[0], xl + d * q[1], q[2]); f.a = q[3]; f.stop = true; f.e = j & 1 ? 1 : -1; drops.push(f); });
      S.fx.front.push(function (g, ox, fy) { if (w.done) return; var m = tones(); drops.forEach(function (q) { for (var n = 0, u, r, x, y; n < 7; n++) { u = n * 5 + 8; r = [4, 3, 4, 2, 3, 2, 1][n]; x = q.x - ox + q.e * u; y = fy + q.y - 9 * M.sin(n * 0.5) + n * 0.8; rc(g, m[0], x - 1, y - 1, r + 2, r + 2); rc(g, m[n & 1 ? 5 : 6], x, y, r, r); } }); });  // what was in the cups, on its way
      L.airborne = true; L.y = bg ? -96 : -132; k.play(L, 'undone', 1.6, 0, 1); K.lean(S, 38, 9); L.x = L.px = xl - d * 22; k.go(L, xl - d * 17, 1.5, k.eLin); k.lift(L, L.y - 8, 1.5, k.eOut); L.airborne = true; A.x = A.px = xl - d * 78; A.y = -190; A.flip = d < 0; k.play(A, 'float'); k.go(A, xl - d * 66, 1.4, k.eLin); k.lift(A, -196, 1.4, k.eOut);
      try { R.Audio.sfx('silence', { sec: 1.3 }); } catch (e) { /* none */ } yield 0.95; k.play(A, 'tell_S', 0.24, 0, 3); k.sfx('tick', 0.7, 0.5); yield 0.28;
      // 7 one cut, and still nothing falls
      y = L.y - (bg ? 58 : 18); a1 = A.y; k.cut(A, 'spincut', 0.07); k.go(A, xl + d * 62, 0.07, k.eLin); k.lift(A, y + 26, 0.07, k.eLin); yield 0.07; k.line(xl - d * 86, a1 - 26, xl + d * 70, y + 18, 6, 0.5); land(c, S, d); k.halt(L); L.y = bg ? -100 : -138; L.airborne = true; k.play(L, 'undone', 0.6, 1, 1); k.lift(L, L.y - 3, 0.5); k.sfx('screen_cut', 0.8); k.hold(0.1); k.go(A, A.x + d * 5, 0.5); k.lift(A, A.y + 3, 0.5); try { R.Audio.sfx('silence', { sec: 0.5 }); } catch (e) { /* none */ } yield 0.5;
      // 8 and then it does
      w.done = true; K.hang(S, 0); drops.forEach(function (q) { q.stop = false; q.vy = 30; q.va = rnd(-500, 500); }); y = L.y; L0.forEach(function (q) { q.vy = 1; q.va = rnd(-300, 300); }); ['S', 'G', 'F'].forEach(function (n) { K.home(S, n, 0.62); }); if (bg) { K.chairDown(S, 0); k.halt(L); L.y = y - 40; } k.play(L, 'flung', 0.4, 2, 5); L.land = ''; L.airborne = true; L.trail = 0.5; k.go(L, xl + d * 4, 0.44); k.lift(L, 0, 0.44, k.eIn); E(st, 'rise', 0, 0.42, 'in'); k.sfx('whoosh_s', 0.5); k.play(A, 'flip', 0.5, 0, 5); k.go(A, xl - d * 66, 0.5, k.eLin); k.lift(A, 0, 0.5, k.eIn); A.land = 'crouchland'; A.trail = 0.4; yield 0.44;
      drops.forEach(function (q) { q.on = false; K.fling(S, q === drops[1] ? 'loaf' : 'cup', q.x, -4, rnd(-40, 40), -rnd(80, 150)); k.burst('shard', q.x, -4, 4, -PI / 2, 2, 1.4); }); ground(L, k); k.play(L, 'slam', 0, 1); thud(S, xl, 1.4); k.shake(9); k.sfx('door_burst', 0.4); k.sfx('glass_storm', 0.8); k.sfx('guard_break', 0.6); k.hold(0.08); K.tear(S, x0, 46); near(S, 1.15, xl - d * 26); yield 0.5;
      f = K.fling(S, 'plate', xl - d * 26, -120, 0, 0); f.va = 0; f.z = 1; yield 0.4; k.sfx('glass_clink', 1.5, 0.8); near(S, 1.5, xl); k.play(L, 'sit', 0.5); k.sfx('curtain', 0.8, 0.4); yield 0.7; lies(S, c);
    } finally { st.rise = 0; o.hang = 0; o.ware = W0; }
  });

  // You open him the way bottles are opened: the blade lies on his neck and runs up it. All that is in him wants out
  add('S', 'cork', 'hz', function* (c, A, L, d, S) {
    var k = S.kit, o = S.o, bg = big(S), h = { h: 0, w: 1 }, rain = [], pud = [], m, on = false, wet = { k: 1 }, q, y0 = bg ? -64 : -28, t = 0, i, host = R.Art.feastHost;
    function neck() { var q = mask(S); return { x: q.x + d * (bg ? 5 : 2), y: q.y - (bg ? 9 : 6) }; }
    near(S, 1.1); k.play(L, 'tell_F', 0.18, 0, 3); k.play(A, 'tell_S', 0.12, 0, 1); yield 0.14; k.cut(L, 'spear', 0.14); if (!bg) k.go(L, A.x + d * 54, 0.14); yield 0.07; k.play(A, 'leap', 0.06); A.trail = 0.3; k.sfx('leap', 1.2); k.go(A, L.x - d * (bg ? 58 : 30), 0.12, k.eLin); k.lift(A, bg ? -36 : -30, 0.12); yield 0.11; k.sfx('step', 1.6); k.sfx('whoosh_f', 0.8);  // the fork is a step
    k.go(A, L.x - d * (bg ? 27 : 20), 0.12, k.eLin); k.lift(A, bg ? -44 : -4, 0.12); k.play(L, 'listen', 0.14, 0, 1); yield 0.12;
    H.jump(S, bg ? 1.5 : 1.8, L.x - d * 14); k.play(L, 'offer', 0.3, 0, 1); K.lean(S, 12, 0.8); k.pose(A, 'guard', 1); k.sfx('silence', 1, 0.5); yield 0.22; k.play(A, 'uppercut', 0.34, 0, 1); q = neck(); k.sfx('draw', 0.8, 1); E(h, 'w', 2, 0.3); for (i = 0; i < 6; i++) { k.spark(q.x - d * 5, q.y + 30 * (bg ? 1 : 0.5) * (1 - i / 5), 4, -PI / 2, 0.6, 170, 23, 22); k.sfx('tick', 1 + i * 0.16, 0.5); yield 0.05; }  // along the neck
    k.cut(A, 'uppercut', 0.03); yield 0.03; q = neck(); land(c, S, d); k.slash(q.x - d * 4, q.y + 6, 30, rad(d, -1.2), -d, 7, 0.8, 1); k.sfx('crack', 1.4); k.sfx('glass_clink', 0.6); k.sfx('clash', 1.6, 0.6); k.ring(q.x, q.y, 24, 1, 0.2, 23, 4); i = thrown(S, 'cork', q.x, q.y - 6); i.vx = d * 34; i.vy = -470; i.va = 900; k.hold(0.09); k.play(L, 'offer', 0.5, 1, 2); yield 0.14;
    // what is in him
    S.fx.front.push(function (g, ox, fy) {
      var m = tones(), n = neck(), y, x, b = M.floor(t * 14), r, e; for (y = 0; y < pud.length; y++) { e = pud[y]; r = e.r * wet.k; if (r > 0.6) { rc(g, m[4], e.x - ox - r, fy + e.y, r * 2, 2); rc(g, m[3], e.x - ox - r * 0.6, fy + e.y + 1, r * 1.2, 1); } }
      if (h.h > 2) for (y = 0; y < h.h; y += 2) { r = 4 + y * 0.03 + 3 * G.h(y >> 2, b, 63); x = n.x - ox + M.sin(y * 0.05 - t * 17) * (1 + y * 0.012) + d * y * 0.02; if (h.h > 150 && y > h.h - 60) r += M.pow((y - h.h + 60) / 60, 2) * 62; rc(g, m[0], x - r - 2, fy + n.y - y, r * 2 + 4, 2); rc(g, m[6], x - r, fy + n.y - y, r * 2, 2); rc(g, m[4], x + r * (0.4 + 0.3 * G.h(y >> 2, b, 67)), fy + n.y - y, r * 0.3, 2); if (G.h(y >> 1, b, 64) > 0.6) rc(g, m[3], x - r * (G.h(y, 3, 64) - 0.3), fy + n.y - y, 1, 2); if (G.h(y >> 1, b, 65) > 0.7) rc(g, m[6], x + (G.h(y, b, 66) - 0.5) * (34 + y * 0.3), fy + n.y - y, 2.5, 3); }
      for (y = 0; y < rain.length; y++) { e = rain[y]; rc(g, m[0], e.x - ox + 1, fy + e.y + 2, 2, 7 + e.v * 0.012); rc(g, m[6], e.x - ox, fy + e.y, 2, 7 + e.v * 0.012); }
    });
    every(S, function (dt) { t += dt; if (on && M.random() < dt * 110) rain.push({ x: L.x - d * 20 + rnd(-95, 95), y: -300, v: rnd(260, 380) }); for (var i = rain.length - 1; i >= 0; i--) { q = rain[i]; q.v += 200 * dt; q.y += q.v * dt; if (q.y > rnd(-6, 8)) { if (pud.length < 46) pud.push({ x: q.x, y: M.min(8, q.y), r: rnd(2, 5) }); else pud[M.floor(rnd(0, 46))].r += 1.2; if (i % 4 === 0) k.sfx('tick', rnd(0.5, 0.9), 0.25); rain.splice(i, 1); } } });
    near(S, 1); k.cam.hold = L.x - d * 32; H.jump(S, 1, L.x - d * 32); E(h, 'h', 280, 0.2, 'out'); k.sfx('water_rise', 1.2, 1); k.sfx('gust', 0.5); k.sfx('splash', 0.5); k.shake(5); if (host) E(host, 'level', 0, 1.5, 'lin'); home(S, A, L.x - d * 92, 26, 0.46); k.play(L, 'offer', 0.3, 2, 3); K.lean(S, 18, 1.2); yield 0.4;
    on = true; for (i = 0; i < 6; i++) { k.shake(3 - i * 0.3); K.lean(S, i & 1 ? 9 : 20, 0.3); k.sfx('splash', 0.6 + i * 0.1, 0.5); K.snuff(S, i & 1 ? L.x + 70 - i * 20 : L.x - 110 + i * 24, 40); if (i === 2) o.dim = M.max(o.dim, 1); yield 0.17; }  // it comes down again, on every candle
    o.dim = 2; E(h, 'h', 0, 0.5, 'in'); k.sfx('back', 0.6); k.play(L, 'drink', 0.5, 2, 3); yield 0.4; on = false; K.lean(S, -8, 0.7); k.play(L, 'kneel', 0.6, 0, 2); k.sfx('hunt_breath', 0.5, 0.6); yield 0.55; k.sfx('silence', 1, 0.5);
    // and he is empty: one knuckle is enough
    k.play(A, 'walk'); k.go(A, L.x - d * (bg ? 44 : 32), 0.5, k.eLin); near(S, 1.45); yield 0.5; k.play(A, 'offhand', 0.4, 0, 2); yield 0.34; k.sfx('glass_clink', 0.5, 1); k.sfx('toll', 2, 0.5); k.ring(L.x - d * 20, y0 + 16, 14, 1, 0.3, 23, 2); yield 0.34; E(wet, 'k', 0, 1.1, 'in');
    near(S, 1.05); if (bg) { K.chairDown(S, 14); yield 0.42; k.play(L, 'crouchland', 0.2, 0, 1); yield 0.36; } k.play(A, 'walk'); k.go(A, L.x - d * 62, 0.4, k.eLin); k.play(L, bg ? 'crouchland' : 'fold', 0.3); yield 0.2; k.play(A, 'idle', 0.3); k.play(L, 'kneel', 0.5); yield 0.5; lies(S, c);
  });
  BIG.cork = ['.000000.', '06666540', '06666540', '00000000', '.066540.', '.066540.', '.0600040', '..00.00.'];

  // He thinks that you run away. You only went to fetch the cloth: all of it, with the dinner on top
  add('F', 'wave', 'hz', function* (c, A, L, d, S) {
    var k = S.kit, o = S.o, bg = big(S), w = { x: 0, h: 0, c: 0, on: true }, H0 = bg ? 128 : 78, xs, b, ride = [], t = 0, i, x1, push = false, xl;
    near(S, 1.05); k.play(L, 'cross', 0.16, 0, 1); k.play(A, 'tell_S', 0.12, 0, 3); yield 0.13; k.play(A, 'swept', 0.12); k.sfx('step', 1.4); yield 0.12; A.flip = d > 0; k.play(A, 'sprint'); k.sfx('dash', 1.2); xs = cl(A.x - d * 52, 26, 334); near(S, 1, (xs + L.x) / 2 - d * 4); k.go(A, xs, M.max(0.12, M.abs(xs - A.x) / 230), k.eLin); yield 0.18; k.play(L, 'listen', 0.3, 0, 2); yield M.max(0.06, M.abs(xs - A.x) / 230);  // he lets his guard sink
    k.halt(A); A.flip = d < 0; k.play(A, 'crouchland', 0.2, 1, 2); k.sfx('steal', 0.7); k.sfx('curtain', 1.4, 0.6); xs = A.x; w.x = xs + d * 22; b = [w.x, w.x]; o.bare.push(b); yield 0.16;
    function edgeOf(t) { return [-50 * M.pow(1 - t, 1.5) - 5 + w.c * 34 * t * t * t, 13 * (1 - t) * (1 - t) + 5 * (1 - t) + w.c * 52 * t * t * t]; }  // back and front of the wave at height t
    S.fx.front.push(function (g, ox, fy) {
      if (w.h < 2) return; var m = tones(), n = M.round(w.h), y, u, e, a, z, v = M.floor(G.beat()) % 3, j, f; function R_(tone, p, q, y) { p *= d; q *= d; rc(g, m[tone], w.x - ox + M.min(p, q), fy + 9 - y, M.abs(q - p), 1); }
      for (y = 0; y < n; y++) { u = y / n; e = edgeOf(u); f = Q.fl(y * 3 + v * 40, v * 9); a = e[0] - f * 2; z = e[1] + (Q.fl(v * 17, y * 2) - 0.5) * 4; if (y > n - 4) { a += (4 - n + y) * 3; z -= (4 - n + y) * 3; } if (z <= a) continue;
        R_(0, a - 2, z + 2, y); R_(6, a, z, y); R_(4, z - (z - a) * 0.34, z, y); R_(2, z - (z - a) * 0.17 - f * 3, z, y); if (u > 0.55 && w.c > 0.2) R_(0, z - 4 - 9 * w.c * u, z - 1, y);
        for (j = 1; j < 5; j++) { e = a + (z - a) * (j * 0.15 + 0.05 * M.sin(y * 0.09 + j * 2 + t * 5)); if (Q.fl(j * 31, (y >> 1) + v * 11) > 0.3) R_(j & 1 ? 3 : 2, e, e + 1 + (j & 1), y); } }
    });
    every(S, function (dt) {
      t += dt; if (!w.on) return; var q, i, e, u; b[0] = M.min(xs + d * 6, w.x - d * 30); b[1] = M.max(xs + d * 6, w.x - d * 30); if (d * (w.x - d * 30 - xs) < 8) b[0] = b[1] = xs;
      for (i = 0; i < o.ware.length; i++) { q = o.ware[i]; if (!q.ride && q.y > -1 && d * (q.x - xs) > 0 && d * (w.x + d * 14 - q.x) > 0 && ride.length < 26) { q.ride = 0.35 + 0.65 * ((ride.length * 0.618) % 1); ride.push(q); q.z = 1; q.lit = false; k.sfx('glass_clink', 0.7 + ride.length * 0.05, 0.4); } }
      for (i = 0; i < ride.length; i++) { q = ride[i]; u = q.ride; e = edgeOf(u); q.x += (w.x + d * (e[0] * 0.75 + (i % 3) * 3) - q.x) * M.min(1, dt * 16); q.y += (-w.h * u - 3 - M.abs(M.sin(t * 9 + i)) * 4 - q.y) * M.min(1, dt * 16); q.vx = 0; q.vy = -1; q.a = 30 * M.sin(t * 7 + i * 2); q.va = 0; q.top = 0; }
      if (push) { A.x = A.px = w.x - d * 52; A.skid = 0.1; }
    });
    // it grows as it comes
    k.cut(A, 'heave', 0.1); k.sfx('gust', 0.6); E(w, 'h', H0 * 0.4, 0.22, 'out'); yield 0.12; k.play(A, 'sprint'); xl = L.x; x1 = L.x - d * (bg ? 46 : 38); i = M.max(0.6, M.abs(x1 - w.x) / 170); E(w, 'x', x1, i, 'in'); k.sfx('water_rise', 0.7, 1); k.sfx('curtain', 0.5); yield 0.1; push = true; E(w, 'h', H0, i - 0.06, 'io'); k.play(L, 'cross', 0.3, 1, 2);
    for (t = 0; t < i - 0.12;) { k.shake(1 + t * 4); k.puff(w.x + d * 16, d * 60, true); k.sfx('stone', 0.5 + t * 0.2, 0.35); yield 0.1; } E(w, 'c', 0.35, 0.2); K.lean(S, 14, 0.6); if (!bg) k.play(L, 'swept', 0.2); yield 0.04;
    // for a moment it only stands there, and he looks up at it
    k.sfx('silence', 1, 0.6); push = false; k.halt(A); k.play(A, 'press', 0.3, 1, 2); k.play(L, 'tell_G', 0.3, 0, 1); yield 0.34; k.sfx('glass_clink', 1.7, 0.5); yield 0.12;
    E(w, 'c', 1.25, 0.2, 'in'); E(w, 'x', x1 + d * 14, 0.2, 'in'); k.sfx('whoosh_s', 0.4); yield 0.17; land(c, S, d); w.on = false; ride.forEach(function (q) { q.vx = d * rnd(20, 120); q.vy = rnd(-60, 60); q.va = rnd(-400, 400); q.lit = false; delete q.ride; }); k.play(L, 'slam', 0.3, 0, 2);
    E(w, 'h', 30, 0.16, 'in'); E(w, 'x', xl + d * 4, 0.16); yield 0.13; k.sfx('door_burst', 0.6); k.sfx('splash', 0.4); k.sfx('glass_storm', 0.9); k.shake(8); k.kick(0, 9); K.smash(S, xl, 40); thud(S, xl, 1.3); k.burst('ash', xl, -20, 26, -PI / 2, 3, 2); if (bg) K.chairDown(S, 0); L.hidden = true; k.halt(A); near(S, 1.15, xl - d * 24); A.free = L.free = true; yield 0.1;
    if (bg) yield 0.4; k.halt(L); L.x = L.px = xl; L.y = 0; L.airborne = false; L.land = ''; E(w, 'h', 26, 0.2); E(w, 'c', 0, 0.2); k.go(A, xl - d * 64, 0.4); k.play(A, 'walk'); yield 0.44; k.play(A, 'idle', 0.3);  // a white hill. It moves
    for (i = 0; i < 2; i++) { E(w, 'h', 32, 0.1); k.sfx('curtain', 1.5 + i * 0.2, 0.4); yield 0.12; E(w, 'h', 24, 0.12); yield 0.2; }
    L.hidden = false; k.play(L, 'sit', 0.4); K.ruck(S, xl + d * 6, 0.8, 0.2); E(w, 'h', 0, 0.3, 'in'); k.sfx('curtain', 0.9); yield 0.6; lies(S, c);
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
