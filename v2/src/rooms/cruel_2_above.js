// SHOW ME MY RIVAL 2.0 - the Cruel, form 3 (the vault: it hangs from the ceiling) and form 4 (the one great door: a black shape that is seen only before the light).
// See cruel_FIGHT.md. d: the way from the winner to the loser. Form 3: V.over, V.y = -S.o.ceil; what is "up" in its poses is down in the picture.
// In form 4 never more than ONE lit part of it is in a picture: the shape before the light, or one arm of bone out of the dark.
(function (R) {
  'use strict';
  if (!R.Pale) return;
  var H = R.Fort.H, O = R.Art.pale7, M = Math, PI = M.PI, p = O.p, mv = O.mv, INK = R.Pal.R7.night[0], B5 = R.Pal.R7.bone[5], B4 = R.Pal.R7.bone[4], B2 = R.Pal.R7.bone[2], Y = R.Rig7.POSE.player;
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sm(u) { u = cl(u); return u * u * (3 - 2 * u); }

  // ---------------------------------------------------------------- poses. Hanging: it stands on its points under the ceiling, and its long arm lies in the air over your head
  function hang(a, s, q) { return p([-3, 40], [3, 67], [8, 0], [-10, 0], a, s, [-7, 86], mv({ b: 2, fg: 0.5, r: 10, e: -1, u: [0, 0, 0, 0] }, q || {})); }
  var HG = hang([50, 82], 74), HEAP = p([-4, 7], [14, 12], [20, 0], [-18, 0], [42, 2], -4, [24, 2], { b: -4, r: -88, fg: 0.6 });
  O.clip('a_hang', [1300, 1300], { loop: true, fast: 0.3 }, [HG, hang([50, 83], 77, { fg: 0.62 })]);
  O.clip('a_stay', [900], { loop: true, fast: 0.05 }, [HG]);                                                  // not even that
  O.clip('a_take', [70, 90], { contact: 1, fast: 0.05 }, [hang([40, 86], 80, { fg: 1 }), hang([26, 97], 92, { fg: 0.15, n: [5, 67] })]);
  O.clip('a_lift', [260, 420, 420], { fast: 0.06 }, [hang([26, 97], 92, { fg: 0.05 }), hang([38, 74], 96, { fg: 0.05, r: 0 }), hang([46, 48], 100, { fg: 0.05, r: -6 })]);
  O.clip('a_look', [700, 500, 900], { fast: 0.2 }, [hang([46, 48], 100, { fg: 0.05, r: -6, u: [0, 90, 0.2, 0] }), hang([46, 48], 100, { fg: 0.05, r: 0, u: [0, 180, 0.5, 0] }), hang([46, 48], 100, { fg: 0.05, r: 0, u: [0, 184, 0.7, 0] })]);
  O.clip('a_drop', [90, 700], { fast: 0.03 }, [hang([47, 50], 60, { fg: 1, r: 4, u: [0, 184, 0.7, 0] }), hang([52, 60], 40, { fg: 1, r: 14, u: [0, 180, 0.6, 0] })]);
  O.clip('a_open', [300, 500], { fast: 0.12 }, [hang([40, 60], 70, { fg: 1, u: [0.5, 0, 0, 0] }), hang([46, 50], 60, { fg: 1, r: 24, u: [1, 0, 0, 0] })]);
  O.clip('a_shut', [60, 110, 600], { contact: 0, fast: 0.03 }, [hang([36, 62], 130, { fg: 0.3, u: [0.5, 0, 0, 0], h: [0, 38], o: [24, 62] }), hang([30, 60], 150, { fg: 0, u: [0.34, 0, 0, 0], h: [2, 37], o: [22, 58], r: -14 }), hang([29, 59], 150, { fg: 0, u: [0.3, 0, 0, 0], h: [2, 37], o: [21, 57], r: -20 })]);
  O.clip('a_walk', [200, 200, 200, 200], { loop: true, even: 1, fast: 0.12 }, [hang([-20, 44], 200, { f: [13, 0], g: [-13, 0], r: 24 }), hang([-18, 46], 200, { f: [2, 9], g: [-4, 0], r: 24 }), hang([-20, 44], 200, { f: [-12, 0], g: [11, 0], r: 24 }), hang([-22, 46], 200, { f: [-4, 0], g: [3, 9], r: 24 })]);
  O.clip('a_back', [300, 700], { fast: 0.16 }, [hang([-46, 92], 130, { h: [1, 39], n: [16, 64], fg: 0.8, r: -6 }), hang([-52, 86], 140, { h: [2, 38], n: [18, 63], fg: 0.9, r: -10 })]);
  O.clip('a_swing', [130, 90, 120, 260], { contact: 1, fast: 0.04 }, [hang([-30, 112], 118, { n: [10, 66], fg: 0.9 }), hang([6, 124], 84, { n: [2, 67], fg: 0.9 }), hang([46, 104], 40, { h: [-5, 40], n: [-6, 66], fg: 0.9 }), hang([58, 84], 24, { h: [-6, 40], n: [-10, 65], fg: 0.8, r: 24 })]);
  O.clip('a_gniws', [130, 90, 120, 260], { contact: 1, fast: 0.04 }, [hang([46, 104], 60, { h: [-5, 40], n: [-6, 66], fg: 0.9 }), hang([6, 124], 96, { n: [2, 67], fg: 0.9 }), hang([-30, 112], 130, { n: [10, 66], fg: 0.9 }), hang([-50, 90], 150, { h: [1, 39], n: [16, 64], fg: 0.8, r: -8 })]);
  O.clip('a_flat', [500, 500], { loop: true, fast: 0.3 }, [p([-14, 15], [12, 22], [22, 0], [-30, 0], [40, 44], 60, [-26, 42], { b: 4, fg: 1, r: 4, e: 1, oe: 1 }), p([-14, 14], [12, 21], [22, 0], [-30, 0], [40, 43], 60, [-26, 41], { b: 4, fg: 1, r: 10, e: 1, oe: 1 })]);      // the ceiling is coming down, and it lies flat between
  O.clip('a_dang', [240, 900], { fast: 0.06 }, [hang([20, 100], 88, { g: [-26, 26], n: [8, 66], fg: 1, r: 40 }), hang([10, 118], 92, { g: [-34, 36], n: [6, 67], fg: 1, r: 40 })]);      // by one foot, like a lamp
  O.clip('a_nail', [90, 700], { contact: 1, fast: 0.05 }, [hang([34, 110], 92, { fg: 0.9, n: [2, 67] }), hang([30, 124], 90, { fg: 1, n: [-2, 67], h: [-4, 40] })]);
  O.clip('a_taut', [100, 100, 700], { fast: 0.05 }, [hang([30, 124], 90, { fg: 1, n: [-2, 67], h: [-4, 40] }), hang([30, 126], 90, { fg: 1, n: [-8, 66], h: [-7, 41], r: 24, e: 0.2 }), hang([30, 126], 90, { fg: 1, n: [-10, 67], h: [-8, 42], r: 34, e: 0.2 })]);
  O.clip('a_plum', [60, 600], { loop: true, fast: 0.04 }, [p([0, 40], [2, 68], [14, 6], [-12, 14], [16, 110], 80, [-14, 96], { b: 2, fg: 1, r: 40, u: [0.4, 0, 0, 0] })].concat([p([0, 40], [4, 67], [18, 12], [-16, 20], [22, 104], 70, [-18, 92], { b: 2, fg: 1, r: 60, u: [0.6, 40, 0, 0] })]));      // it falls, head first
  O.clip('a_heap', [90, 900], { fast: 0.06 }, [mv(HEAP, { h: [-4, 12], n: [10, 18], f: [22, 6], g: [-20, 4] }), HEAP]);
  O.clip('a_up', [500, 400, 500], { fast: 0.1 }, [HEAP, p([-6, 22], [8, 40], [14, 0], [-14, 0], [20, 60], 80, [10, 40], { b: 3, fg: 0.6, r: 20 }), HG]);      // out of the heap into hanging
  // yours
  function you(n, ms, o, l) { o.quiet = true; R.Rig7.clip(n, ms, o); Y[n] = l; }
  you('a_hood', [260, 260], { loop: true, fast: 0.05 }, [{ h: [0, 12], n: [0.4, 21], b: 0.6, f: [1.6, 0], g: [-1.4, 1], a: [5, 7], s: -78, e: 1, o: [-4, 8], fg: 1, r: -16 }, { h: [0.6, 12], n: [0, 21], b: 0.2, f: [3, 0.6], g: [-0.4, 0], a: [6, 7.4], s: -70, e: 1, o: [-4.6, 8.6], fg: 1, r: -12 }]);
  you('a_brace', [120, 700], { loop: true, loopFrom: 1, fast: 0.08 }, [{ h: [-1, 9], n: [1, 17], b: 0, f: [7, 0], g: [-8, 0], a: [-6, 27], s: 4, e: 1, o: [9, 27], oe: 1, r: 18 }, { h: [-1, 6.4], n: [1, 13.6], b: -1, f: [8, 0], g: [-9, 0], a: [-7, 22], s: 2, e: 1, o: [9, 22.6], oe: 1, r: 6 }]);      // the blade over you, flat, both hands under it

  you('a_bare', [200, 900], { fast: 0.06 }, [{ h: [-2, 9.4], n: [-4, 18], f: [6, 0], g: [-7, 0], a: [-7, 13], s: 90, l: 0, e: 1, o: [6, 15], oe: 1, r: 10 }, { h: [-3, 9], n: [-6, 17], b: 0.6, f: [6, 0], g: [-8, 0], a: [-12, 17], s: 90, l: 0, e: 1, o: [6, 16], oe: 1, r: 14 }]);      // your sword is somewhere else
  you('a_fist', [60, 90, 600], { contact: 1, fast: 0.03 }, [{ h: [-1, 9], n: [-4, 17], b: 0.6, f: [7, 0], g: [-8, 0], a: [-13, 18], s: 90, l: 0, e: 1, o: [8, 17], oe: 1, r: 12 }, { h: [4, 9.4], n: [10, 17], b: -1, f: [11, 0], g: [-11, 0], a: [23, 22], s: 20, l: 0, e: -1, o: [-2, 12], oe: 1, r: -8 }, { h: [3, 9], n: [8, 16.4], b: -0.6, f: [11, 0], g: [-11, 0], a: [18, 20], s: 20, l: 0, e: -1, o: [-2, 12], oe: 1, r: -2 }]);

  // ---------------------------------------------------------------- tools
  // a move of these forms: eye, holding and what it changed on the thing are put right when it is over
  function add(forms, cell, id, who, flags, fn) {
    R.Pale.add(forms, cell, id, who, flags, function* (c, A, L, d, S) {
      var V = S.V, P = S.P, q = S.ab = { hooks: [], eye: null, c0: S.o.ceil, d0: S.o.door }, ok = false; S.fx.hook = function (dt) { P.drift = V.drift = 0; for (var i = 0; i < q.hooks.length; i++) q.hooks[i](dt); if (q.eye) look(S, q.eye, dt); };
      k0(S);
      try { yield* fn(c, A, L, d, S); ok = true; } finally {
        V.off = P.off = false; q.eye = null; S.o.ceil = q.c0; S.o.door = q.d0; S.o.breath = 0; S.o.open = 1; S.o.black = 0; P.over = false; P.tint = 0; O.riv = 'cling'; if (!ok || !S.finish) R.Pale.body(S.o.form);
        if (S.o.form === 3 && !S.finish) { V.over = true; V.y = -S.o.ceil; }
      }
    });
  }
  function k0(S) { var V = S.V; S.kit.halt(V); V.flip = true; S.P.flip = false; if (S.o.form === 3) { V.over = true; V.airborne = false; V.y = -S.o.ceil; S.kit.play(V, 'a_hang', 0.001); } }      // the stage has just stood everybody on the floor
  // the eye goes to a point of the world and keeps it in the middle: eye(S, zoom, x, y, seconds). z 1 = 180 wide
  function eye(S, z, x, y, t, e) { var q = S.ab.eye, m = S.kit.cam; if (!q) q = S.ab.eye = { z: m.zt, x: m.foc, y: null, k: 0 }; q.z0 = q.z; q.x0 = q.x; q.y0 = q.y; q.z1 = z; q.x1 = x; q.y1 = y; q.t = 0; q.T = t || 0.001; q.e = e || sm; S.V.off = true; S.P.free = S.V.free = true; }
  function look(S, q, dt) {
    var m = S.kit.cam, h = R.Engine.H, fy = S.floor, P = S.P, u, z, sh, b, zc, r = M.min(1, dt), top; q.t += dt; u = q.e(cl(q.t / q.T)); S.V.off = P.free = S.V.free = true;
    z = q.z = q.z0 + (q.z1 - q.z0) * u; q.x = q.x0 + (q.x1 - q.x0) * u; if (q.y0 === null) q.y0 = h / 2 / M.max(1, q.z0) * 0.12 - fy + fy * (1 - 1 / M.max(1, q.z0)) + h / 2 / M.max(1, q.z0); q.y = q.y0 + (q.y1 - q.y0) * u;
    m.zf = 1 + (z - 1) / 1.5; zc = M.max(1, M.min(z, M.max(1, M.min(2, (fy - 30) / (74 - M.min(0, P.y)))))); r = M.min(1, dt * (zc < m.zt ? 12 : 14)); m.zt = (z - zc * r) / (1 - r); m.hold = m.foc = q.x; m.look = 0;
    sh = h / M.max(1, z + m.punch); top = P.hidden ? 0 : M.min(0, P.y); b = fy - fy * sh / h; if (fy + top - 62 < b) b = M.max(0, fy + top - 62); q.k *= M.max(0, 1 - 9 * dt); m.ky = (z > 1.9 ? M.max(0, M.min(h - sh, fy + q.y - sh / 2 + q.k)) - b : S.o.form === 4 ? -M.abs(q.k) : q.k) / M.max(0.2, 1 - 11 * dt);      // nearer than half, the floor stays where it is (lens7.js, snap)
  }
  function thump(S, v) { if (S.ab.eye) S.ab.eye.k = v; S.kit.shake(v * 0.8); }
  function every(S, f) { S.ab.hooks.push(f); return function () { var i = S.ab.hooks.indexOf(f); if (i >= 0) S.ab.hooks.splice(i, 1); }; }
  // a is held by its hand: it goes where the hand goes. -> let go
  function held(S, a, dx, dy) { var k = S.kit; k.halt(a); a.land = ''; a.airborne = true; return every(S, function () { var q = R.Art.paleAt7(S.V, 'hand'); k.halt(a); a.x = a.px = q.x + (dx || 0); a.y = M.min(0, q.y + (dy === undefined ? 40 : dy)); }); }
  // down to the floor, with nothing under you
  function drop(S, a, x, t, clip) { var k = S.kit; k.halt(a); k.go(a, x, t, k.eLin); a.land = clip || ''; k.lift(a, 0, t, k.eIn); }
  function dust(S, x, v) { var k = S.kit; k.puff(x - 9, -70, true); k.puff(x + 9, 70, true); k.hit.dust(x, 0, v || 0.8); }
  function grit(S, x, y, n) { S.st.fx.burst('shard', x, y, n, { dir: PI / 2, spread: 1.2, speed: 0.7, colors: [B4, B2, INK] }); }       // what comes loose up there

  // bone, painted in the unit of the place: a limb of any length, black round it, light on one side. dark: a shape only
  function limb(g, x0, y0, x1, y1, r0, r1, dark) {
    var dx = x1 - x0, dy = y1 - y0, n = M.max(1, M.ceil(M.max(M.abs(dx), M.abs(dy)))), up = M.abs(dy) >= M.abs(dx), b = R.Grit.beat() % 3, i, u, r, x, y, f, L = M.sqrt(dx * dx + dy * dy) || 1;
    for (i = 0; i <= n; i++) {
      u = i / n; r = (r0 + (r1 - r0) * u) * (1.1 - 0.34 * M.sin(u * PI)); if (r0 > 1.6 && (u * L < 5 || (1 - u) * L < 4)) r *= 1.3; x = x0 + dx * u; y = y0 + dy * u; f = R.Grit.h(i >> 1, b, 7) - 0.5; r += f * 0.9;
      if (up) { H.rect(g, INK, x - r - 1, y, 2 * r + 2, 1); if (!dark && f > -0.44) H.rect(g, B5, x - r, y, r * 1.25, 1); } else { H.rect(g, INK, x, y - r - 1, 1, 2 * r + 2); if (!dark && f > -0.44) H.rect(g, B5, x, y - r, 1, r * 1.25); }
    }
  }
  // its hand: a the way the fingers point (degrees, down is 90), open 0..1, l how long
  function hand(g, x, y, a, open, l, dark) { var i, b, x1, y1; for (i = 0; i < 4; i++) { b = (a + (i - 1.5) * (9 + 20 * open)) * PI / 180; x1 = x + M.cos(b) * l * 0.55; y1 = y + M.sin(b) * l * 0.55; b += ((i - 1.5) * -11 - 8) * PI / 180; limb(g, x, y, x1, y1, 1.7, 1.3, dark); limb(g, x1, y1, x1 + M.cos(b) * l * 0.55, y1 + M.sin(b) * l * 0.55, 1.2, 0.4, dark); } }

  R.Pale.FORMS[3].clip = 'a_hang'; R.Pale.FORMS[3].x = 8; R.Pale.FORMS[3].px = -44;

  // ================================================================ FORM 3, THE VAULT. What it wins
  // S against your Feint: you dodge left and right and the hand does not even move; then it has you by the hood, lifts you until your face hangs before the hole, turns its head round so that it is not upside down, looks, and lets go
  add('3', 'S', 'hood', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, x = L.x, off; k.play(A, 'a_stay', 0.2); k.play(L, 'tell_F', 0.14, 0, 3); yield 0.16;
    k.play(L, 'dash', 0.14); k.go(L, x - 22, 0.16, k.eIO); H.sfx('step', 1.3, 0.6); yield 0.2; L.flip = false; k.play(L, 'dash', 0.14); k.go(L, x + 12, 0.2, k.eIO); H.sfx('step', 1.5, 0.6); yield 0.24; k.play(L, 'tell_F', 0.1, 2, 3); k.go(L, x, 0.12, k.eIO); yield 0.3;      // it lets you
    k.cut(A, 'a_take', 0.07); k.go(A, x + 26, 0.07, k.eIn); yield 0.07; L.x = x; H.sfx('lock', 0.6); H.sfx('hit', 1.3, 0.4); k.hold(0.08); k.shake(2); k.play(L, 'a_hood'); off = held(S, L); eye(S, 1.15, A.x - 14, -66, 0.3); yield 0.16;
    k.play(A, 'a_lift', 0.9); eye(S, 1.34, A.x - 22, -72, 1.05); H.sfx('string', 0.5, 0.5); yield 0.95;
    eye(S, 2, A.x - 26, -68, 0); k.play(A, 'a_look', 0.75); H.sfx('hunt_breath', 0.6, 0.5); yield 0.75; H.sfx('silence', 1, 0.5); yield 0.45;
    off(); k.play(A, 'a_drop'); H.sfx('tick', 0.5); yield 0.05; eye(S, 1.04, x + 14, -58, 0); k.play(L, 'fall'); drop(S, L, L.x - 4, 0.27); yield 0.27;
    H.land(c, S, d); k.halt(L); L.y = 0; k.play(L, 'slam', 0.5); dust(S, L.x, 1); thump(S, 8); S.o.scars.push([L.x - 12, 22]); H.sfx('land', 0.5); yield 0.5; k.play(A, 'a_hang', 0.3);
  });

  // G against your Strike: you jump up into the open cage to cut what is in it. Nothing is in it; and the vault shuts, because the ribs of the vault are its ribs
  add('3', 'G', 'vault', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, o = S.o, x = L.x, b = 0, off, t = 0; k.play(A, 'a_open', 0.5); k.play(L, 'tell_S', 0.3); H.sfx('hunt_breath', 0.7, 0.5); eye(S, 1.12, A.x - 6, -66, 0.4); yield 0.36;
    k.play(L, 'dash', 0.12); k.go(L, A.x - 22, 0.14, k.eIn); H.sfx('dash', 1.1, 0.5); yield 0.13; k.play(L, 'leap', 0.1); k.go(L, A.x - 19, 0.3, k.eOut); k.lift(L, -52, 0.3, k.eOut); L.trail = 0.3; H.sfx('leap', 1.1); yield 0.16; k.play(L, 'thrust', 0.2, 1, 2); yield 0.16;
    off = every(S, function (dt) { t += dt; b = cl(t / 0.09) + (t > 0.55 && t < 0.72 ? -0.14 : 0); o.breath = 1.2 * b; }); k.cut(A, 'a_shut', 0.05); k.halt(L); L.airborne = true; H.sfx('guard_break', 0.45); H.sfx('door_burst', 0.6, 0.7); yield 0.08; k.shake(6); k.hold(0.08); k.play(L, 'bentback', 0.2, 0, 1); grit(S, A.x - 40, -o.ceil + 4, 8); grit(S, A.x + 20, -o.ceil + 4, 8); yield 0.14; eye(S, 2, A.x - 14, -66, 0);
    yield 0.44; H.land(c, S, d); L.y = -52; L.airborne = true; k.play(L, 'gutted', 0.2); H.sfx('stone', 0.4); k.shake(5); yield 0.55;                        // once more, not harder, only closer
    off(); t = 0; off = every(S, function (dt) { t += dt; b = 1 - sm(t / 0.5); o.breath = 1.2 * b; }); k.play(A, 'a_open', 0.4); H.sfx('hunt_breath', 0.5, 0.6); eye(S, 1.04, x + 20, -60, 0); yield 0.2; k.play(L, 'fall'); drop(S, L, x + 6, 0.26, 'crouchland'); yield 0.27; thump(S, 4); dust(S, L.x, 0.5); yield 0.45; off(); o.breath = 0; k.play(A, 'a_hang', 0.5); k.play(L, 'rise'); yield 0.3;
  });

  // F against your Guard: it walks away along the ceiling and out of the picture, and you turn your guard after the noise; its hand has stayed where it was
  add('3', 'F', 'stays', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, o = S.o, x0 = A.x, x = L.x, hx, hy, ho = 0.4, ha = 74, on = true, q, off, i;
    eye(S, 1, S.mid, -66, 0.2); k.play(L, 'tell_G', 0.2); k.play(A, 'a_stay', 0.1); yield 0.3; q = R.Art.paleAt7(A, 'hand'); hx = A.x - 50; hy = -o.ceil + 82;
    S.fx.front.push(function (g, ox, fy) {                                            // the arm: it has as many elbows as it needs
      if (!on) return; var s = A.x - 4 - ox, sy = fy - o.ceil + 62, X = hx - ox, Yy = fy + hy, px = X + 18, py = Yy - 25, n = 0, z; limb(g, px, py, X, Yy, 2.6, 1.7); hand(g, X, Yy, 180 - ha, ho, 13);
      while (px + 34 < s - 6 && n < 9) { z = fy - o.ceil + (n & 1 ? 64 : 40); limb(g, px + 34, z, px, py, 2.6, 2.4); px += 34; py = z; n++; } limb(g, s, sy, px, py, 3, 2.4);
    });
    k.play(A, 'a_walk'); A.flip = false; k.go(A, x0 + 170, 1.5, k.eLin); k.play(L, 'guard', 0.24, 0, 1); for (i = 0; i < 6; i++) { H.sfx('step', 0.55 + (i & 1) * 0.12, 0.8 - i * 0.09); grit(S, A.x, -o.ceil + 3, 3); if (i === 2) { k.play(L, 'walk'); k.go(L, x + 6, 0.3, k.eIO); } if (i === 4) k.play(L, 'guard', 0.3, 0, 1); yield 0.23; }
    eye(S, 1.45, x + 10, -34, 0.9); H.sfx('silence', 1, 0.6); off = every(S, function (dt) { ho += (1 - ho) * dt * 1.6; ha += (84 - ha) * dt * 3; hx += (L.x - 2 - hx) * dt * 2; }); yield 1.05;      // you listen
    off(); off = every(S, function (dt) { hy = M.min(-14, hy + dt * 620); }); H.sfx('whoosh_h', 0.6, 0.5); yield 0.06; ho = 0.8; H.land(c, S, d); L.y = 0; k.play(L, 'slam', 0.12, 1, 3); dust(S, L.x, 1); thump(S, 9); H.sfx('land', 0.45); H.sfx('guard_break', 0.6, 0.6); o.scars.push([L.x - 14, 12], [L.x + 3, 14]); yield 0.5;
    off(); k.play(L, 'slam', 0.3, 3, 4); off = every(S, function (dt) { hy += (-o.ceil + 82 - hy) * dt * 5; hx += (S.mid - 42 - hx) * dt * 5; ho += (0.5 - ho) * dt * 4; ha += (74 - ha) * dt * 4; }); A.flip = true; A.x = A.px = x0 + 130; k.play(A, 'a_walk'); k.go(A, x0, 0.8, k.eOut); eye(S, 1.06, S.mid, -66, 0.7); yield 0.8; k.play(A, 'a_hang', 0.001); yield 0.05; on = false; off();
  });

  // ---------------------------------------------------------------- what you win up there
  // S: you run up a rib of the vault and cut one of its feet off the ceiling; it hangs from the other and swings over you like a lamp
  add('3', 'S', 'lamp', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, o = S.o, x = A.x, top = -o.ceil + 26, off, t = 0, a = 0; k.play(L, 'tell_F', 0.3); L.flip = true; k.play(A, 'tell_S', 0.16, 0, 3); eye(S, 1.05, S.mid - 4, -70, 0.3); yield 0.2;
    k.play(A, 'dash', 0.12); A.flip = true; k.go(A, x - 24, 0.13, k.eIn); yield 0.13; A.flip = false; k.play(A, 'wallrun'); A.trail = 0.6; k.go(A, x - 2, 0.42, k.eLin); k.lift(A, top + 14, 0.42, k.eOut); for (var i = 0; i < 5; i++) { H.sfx('step', 1 + i * 0.13, 0.7); grit(S, A.x + 4, A.y, 2); yield 0.075; }      // up the rib
    k.play(A, 'leap', 0.1); k.go(A, L.x - 26, 0.17, k.eLin); k.lift(A, top + 2, 0.17, k.eOut); yield 0.07; k.cut(A, 'slash2', 0.1); yield 0.1;
    k.slash(L.x - 6, -o.ceil + 8, 34, 0, 1, 9, 0.5, 1); H.land(c, S, d); L.x = S.mid + 8; k.play(L, 'a_dang'); L.flip = true; H.sfx('cut_big', 0.8); H.sfx('guard_break', 0.8); grit(S, L.x + 8, -o.ceil + 3, 16); k.shake(5); k.hold(0.08); off = every(S, function (dt) { t += dt; a = M.cos(t * 3.9) * M.exp(-t * 0.6); });
    O.add = function (P) { var j, s = M.sin(a * 0.95), q = M.cos(a * 0.95), X, Yy; for (j = 0; j < 22; j += 1) if (j === 0 || j === 2 || j === 7 || j === 11 || j === 16) { X = P[j] - 8; Yy = P[j + 1]; P[j] = 8 + X * q + Yy * s; P[j + 1] = M.max(0, Yy * q - X * s); } P[14] += a * -34; P[20] += a * -20; };
    A.flip = false; k.go(A, L.x + 34, 0.4, k.eLin); k.play(A, 'flip', 0.36, 1, 5); k.lift(A, 0, 0.42, k.eIn); A.land = 'crouchland'; eye(S, 1.05, S.mid, -66, 0.4); yield 0.44; thump(S, 3); dust(S, A.x, 0.4);
    for (i = 0; i < 3; i++) { H.sfx('clank', 0.5 + i * 0.08, 0.6 - i * 0.12); if (i === 0) { k.play(A, 'walk'); A.flip = true; } if (i === 1) { k.go(A, S.mid - 44, 0.6, k.eIO); k.play(A, 'dash', 0.5); } yield 0.4; } A.flip = false; k.play(A, 'idle', 0.2);
    H.sfx('step', 0.5); off(); off = every(S, function (dt) { a *= M.max(0, 1 - dt * 9); }); k.play(L, 'a_hang', 0.4); yield 0.4; O.add = null; off();                      // and it puts its foot back
  });

  // G against its Strike: its hand shuts round your raised blade and lifts you; you hang on with all your weight, pull three times, and it comes off the ceiling like a chandelier
  add('3', 'G', 'pull', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, o = S.o, x = A.x, off, i, sag = 0, y0 = -o.ceil; k.play(A, 'guard', 0.16, 0, 1); k.play(L, 'a_stay', 0.2); eye(S, 1.1, S.mid - 4, -64, 0.3); yield 0.3; k.play(A, 'a_brace', 0.1);
    k.cut(L, 'a_take', 0.07); k.go(L, x + 26, 0.07, k.eIn); H.sfx('whoosh_h', 0.8, 0.6); yield 0.07; H.clang(S, x, -38, 0.7); H.sfx('clash_g', 0.7); yield 0.12; k.play(A, 'dangle'); off = held(S, A, 0, 44); k.play(L, 'a_lift', 0.5, 0, 1); H.sfx('string', 0.6, 0.5); yield 0.46;
    O.add = function (P) { P[1] += sag * 0.5; P[3] += sag; P[12] += sag * 1.6; P[17] += sag; };
    for (i = 0; i < 3; i++) { var t = 0, s0 = sag, w = every(S, function (dt) { t += dt; sag = s0 + 7 * k.eOut(cl(t / 0.08)) - 4 * sm((t - 0.1) / 0.2); }); k.play(A, 'onstring', 0.2, 0, 1); H.sfx('clank', 0.5 - i * 0.06, 0.9); H.sfx('stone', 0.5 + i * 0.1, 0.6); thump(S, 3 + i); grit(S, L.x + 8, y0 + 3, 6 + i * 5); grit(S, L.x - 10, y0 + 3, 4 + i * 4); yield i === 2 ? 0.1 : 0.32; w(); k.play(A, 'dangle'); }
    O.add = null; off(); k.play(L, 'a_plum', 0.3); L.airborne = true; H.sfx('door_burst', 0.8); grit(S, L.x, y0 + 4, 20); S.fx.back.push(function (g, ox, fy) { for (var j = 0; j < 7; j++) H.rect(g, INK, L.x - ox - 16 + j * 5, fy + y0 - 6, 4, 8 + R.Grit.h(j, 3, 9) * 9); });
    k.play(A, 'fall'); drop(S, A, x - 6, 0.2, 'crouchland'); eye(S, 1.04, S.mid - 4, -48, 0.34, k.eIn); k.go(L, x + 50, 0.34, k.eLin); k.lift(L, -44, 0.34, k.eIn); yield 0.2; k.play(A, 'roll', 0.3); A.flip = true; k.go(A, x - 20, 0.3, k.eOut); yield 0.13;
    H.land(c, S, d); L.over = false; L.flip = true; L.y = 0; k.play(L, 'a_heap'); dust(S, L.x, 1.3); k.hit.slabs(L.x, 1, 1); k.ring(L.x, 0, 70, 0.22, 0.34, 23, 4); thump(S, 11); H.stone(S, L.x - 10, -4, 14, -1); H.stone(S, L.x + 10, -4, 14, 1); o.scars.push([L.x - 26, 30], [L.x + 6, 26]); H.sfx('land', 0.35); H.sfx('clank', 0.4); H.sfx('guard_break', 0.4, 0.7); yield 0.2; A.flip = false; k.play(A, 'kneel', 0.3); yield 0.5;
    yield* climb(S, S.mid + 8, 0.7, A);
  });
  // a heap of bones: one arm goes up out of it, takes hold of the ceiling and draws the rest after it, folded, and up there it unfolds
  function* climb(S, x, t, you) {
    var k = S.kit, V = S.V, o = S.o, u = 0, on = 1, n = every(S, function (dt) { u += dt / 0.22; }); S.fx.back.push(function (g, ox, fy) { if (!on) return; var X = V.x + 6 - ox, a = fy + V.y - 8, b = a + (fy - o.ceil + 3 - a) * k.eOut(cl(u)); if (a - b < 4) return; limb(g, X, a, X + 9 * cl((a - b) / 60), (a + b) / 2, 2.8, 2.4); limb(g, X + 9 * cl((a - b) / 60), (a + b) / 2, X, b, 2.6, 1.8); hand(g, X, b, -90, 0.6, 9); });
    H.sfx('whoosh_f', 0.6, 0.6); yield 0.24; H.sfx('lock', 0.6); grit(S, V.x + 6, -o.ceil + 3, 6); k.shake(1.5); eye(S, 1.06, S.mid, -68, t); yield 0.2; if (you) k.play(you, 'rise'); k.halt(V); V.airborne = true; k.go(V, x, t, k.eIO); k.lift(V, -o.ceil + 34, t, k.eJerk); H.sfx('clank', 0.6, 0.6); yield t * 0.5; H.sfx('clank', 0.7, 0.5); yield t * 0.5;
    on = 0; n(); k.halt(V); V.over = true; V.y = -o.ceil; V.airborne = false; k.play(V, 'a_up', 0.7); H.sfx('step', 0.5); yield 0.72; k.play(V, 'a_hang', 0.2);
  }

  // F against its Guard: you only seem to go under it, and it sets its hand on the floor before you like a wall; you nail the hand down, and it hangs between its hand and its feet like a string; you strike the string
  add('3', 'F', 'string', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, o = S.o, x = A.x, w = 0, t = 0, off, hx = x + 26, i, up = false; k.play(A, 'tell_F', 0.16, 0, 3); k.play(L, 'a_stay', 0.2); eye(S, 1.04, S.mid - 2, -62, 0.3); yield 0.2; k.play(A, 'dash', 0.1); k.go(A, x + 9, 0.1, k.eOut); H.sfx('dash', 1.2, 0.5); yield 0.06;
    k.cut(L, 'a_nail', 0.06); k.go(L, hx + 30, 0.07, k.eIn); yield 0.07; H.sfx('land', 0.6); k.shake(4); k.hold(0.04); dust(S, hx, 0.6); k.play(A, 'crouchland', 0.2, 0, 2); yield 0.34;                                      // a wall. But you had stopped already
    k.play(A, 'leap', 0.1); k.hop(A, hx - 15, 16, 0.22); yield 0.1; k.cut(A, 'axe', 0.1); yield 0.12; H.clang(S, hx, -6, 0.6); H.sfx('stone', 0.8); H.sfx('hit', 0.8, 0.5); dust(S, hx, 0.4); o.scars.push([hx - 8, 14]);
    S.fx.front.push(function (g, ox, fy) { if (w > 90) return; if (up) { limb(g, hx - ox + 11 + w * 0.3, fy - 36, hx - ox + 1, fy - 3, 2.6, 1.8); hand(g, hx - ox + 1, fy - 4, 90, 1, 9); } limb(g, hx - ox + 1, fy - 25, hx - ox + 1, fy, 1, 0.5); H.rect(g, INK, hx - ox - 5, fy - 27, 13, 4); H.rect(g, B2, hx - ox - 4, fy - 26, 11, 2); H.rect(g, INK, hx - ox, fy - 33, 3, 7); });      // your sword stays in it
    k.play(A, 'a_bare', 0.2, 0, 0); k.go(A, hx - 26, 0.2, k.eOut); eye(S, 2, hx + 5, -52, 0); up = true; yield 0.14; for (i = 0; i < 2; i++) { t = 0; off = every(S, function (dt) { t += dt; w = M.sin(t * 60) * 1.8 * cl(1 - t * 4); }); k.play(L, 'a_taut', 0.1, i, i + 1); O.add = function (P) { P[0] += w; P[2] += w * 1.6; }; H.sfx('string', 0.5 + i * 0.14, 0.9); grit(S, L.x, -o.ceil + 3, 6); k.shake(1.8); yield 0.27; off(); }      // it pulls. It pulls again
    k.play(A, 'a_bare', 0.14, 0, 1); yield 0.14; k.cut(A, 'a_fist', 0.06); k.go(A, hx - 14, 0.06, k.eIn); yield 0.06; t = 0; off = every(S, function (dt) { t += dt; w = M.sin(t * 40) * 15 * M.exp(-t * 3); }); O.add = function (P) { P[0] += w * 0.4; P[2] += w; P[3] -= M.abs(w) * 0.2; P[20] += w * 4; };
    H.land(c, S, d); L.flip = true; k.play(L, 'a_taut', 0.05, 2, 2); H.sfx('string', 0.32); H.sfx('big_bell', 0.6, 0.4); k.ring(hx + 14, -36, 34, 1, 0.22, 23, 3); thump(S, 6); yield 0.6;
    eye(S, 1.04, S.mid - 2, -62, 0); k.play(A, 'heave', 0.2); yield 0.06; w = 99; H.sfx('draw', 1); off(); O.add = null; k.play(L, 'a_back', 0.12); H.sfx('whoosh_f', 0.7); k.shake(2); yield 0.12; k.play(A, 'flip', 0.36, 1, 5); k.hop(A, S.mid - 44, 24, 0.4); A.land = 'land'; k.go(L, S.mid + 8, 0.5, k.eIO); yield 0.2; k.play(L, 'a_hang', 0.4); yield 0.2;
  });

  // ---------------------------------------------------------------- the same from both
  // SS: its arm swings through the vault like a clapper: over you, back at you, and the third time the blade sticks between its fingers and you go with it
  add('3', 'SS', 'clapper', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, x = P.x, off; k.play(P, 'tell_S', 0.2); k.play(V, 'a_back', 0.3); k.go(V, x + 14, 0.4, k.eIO); eye(S, 1.1, x + 14, -62, 0.4); H.sfx('string', 0.6, 0.5); yield 0.46;
    k.cut(V, 'a_swing', 0.11); H.sfx('whoosh_h', 0.6); yield 0.04; k.play(P, 'crouchland', 0.16, 0, 1); yield 0.07; k.line(x + 40, -16, x - 30, -22, 3, 0.14); k.puff(x, -50, true); yield 0.3;      // under it
    k.cut(P, 'strike', 0.12); k.cut(V, 'a_gniws', 0.12); H.sfx('whoosh_h', 0.75); yield 0.12; H.clang(S, x + 8, -22, 1.1); H.sfx('clash_s', 0.7); k.go(P, x - 9, 0.2, k.eOut); P.skid = 0.2; yield 0.34;                    // into it
    k.play(P, 'thrust', 0.24, 0, 1); k.cut(V, 'a_swing', 0.13); H.sfx('whoosh_h', 0.5); yield 0.09; k.cut(P, 'thrust', 0.04); yield 0.04; k.halt(V); H.sfx('lock', 0.5); H.sfx('clash', 0.8, 0.8); k.hold(0.06); k.play(P, 'dangle'); P.flip = true; off = held(S, P, 0, 42); P.trail = 0.3; yield 0.24;            // with it
    off(); k.play(V, 'a_drop', 0.3); if (c.won === 'p') { H.land(c, S, d); V.flip = true; k.play(V, 'a_dang', 0.3); H.sfx('cut_big', 1); } else { H.sfx('swing', 0.7); }
    k.play(P, 'flung'); P.flip = false; k.halt(P); P.airborne = true; k.go(P, x - 24, 0.32, k.eLin); k.lift(P, 0, 0.32, k.eIn); if (c.won === 'p') { k.play(P, 'flip', 0.3, 1, 5); P.land = 'crouchland'; } eye(S, 1.04, S.mid - 12, -64, 0.4); yield 0.32;
    if (c.won === 'r') { H.land(c, S, -1); k.play(P, 'slam', 0.4); thump(S, 7); dust(S, P.x, 1); } else { if (!c.won) c.fire(); P.flip = false; k.play(P, c.won ? 'crouchland' : 'skid', 0.3); k.go(P, P.x - 8, 0.24, k.eOut); dust(S, P.x, 0.5); thump(S, 3); } yield 0.4; k.play(V, 'a_hang', 0.5); k.go(V, S.mid + 8, 0.5, k.eIO); yield 0.4;
  });

  // GG: neither of you strikes, so the ceiling comes down, with it folded underneath, until all of it rests on your blade; and you hold it up
  add('3', 'GG', 'press', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, c0 = o.ceil, y = c0, t = 0, T = 1.1, y0 = c0, y1 = 82, off; k.play(P, 'guard', 0.2, 0, 1); k.play(V, 'a_stay', 0.2); yield 0.3;
    off = every(S, function (dt) { t += dt; y = y0 + (y1 - y0) * sm(t / T); o.ceil = y; k.halt(V); V.y = -y; }); H.sfx('stone', 0.3); k.shake(2); grit(S, P.x - 30, -y, 6); grit(S, V.x + 30, -y, 6); k.play(V, 'a_flat', 1, 0, 0); k.go(V, P.x + 16, 1, k.eIO); eye(S, 1.04, P.x + 12, -44, 0.6); yield 0.55; k.play(P, 'a_brace', 0.3, 0, 0); H.sfx('stone', 0.36, 0.8); yield 0.55;
    H.clang(S, P.x + 4, -40, 0.8); H.sfx('clash_g', 0.5); eye(S, 2, P.x + 8, -44, 0); thump(S, 5); y0 = y; y1 = 74; t = 0; T = 0.7; k.play(P, 'a_brace', 0.7, 0, 1); k.puff(P.x - 9, -40); k.puff(P.x + 9, 40); H.sfx('clank', 0.4); for (var i = 0; i < 4; i++) { grit(S, P.x - 50 + i * 33, -y, 5); k.shake(1.4); yield 0.17; } H.sfx('silence', 1, 0.5); yield 0.22; eye(S, 1.04, P.x + 12, -44, 0);
    if (c.won === 'r') { y0 = y; y1 = 56; t = 0; T = 0.07; yield 0.07; H.land(c, S, -1); k.play(P, 'slam', 0.3, 3, 4); thump(S, 9); dust(S, P.x, 1.2); H.sfx('land', 0.35); yield 0.45; } else { y0 = y; y1 = 92; t = 0; T = 0.12; k.play(P, 'uppercut', 0.3, 1, 3); if (c.won) { H.land(c, S, 1); V.flip = true; k.play(V, 'a_flat', 0.2, 1, 1); } else c.fire(); H.clang(S, P.x + 3, -46, 1); H.sfx('stone', 0.5); thump(S, -7); yield 0.4; }
    y0 = y; y1 = c0; t = 0; T = 0.6; eye(S, 1.06, S.mid, -66, 0.6); k.play(V, 'a_hang', 0.6); k.go(V, S.mid + 8, 0.6, k.eIO); H.sfx('stone', 0.6, 0.5); yield 0.64; off();
  });

  // FF: both of you go to where the other is: for one long moment you hang from the ceiling and it stands on the floor and looks up at you
  add('3', 'FF', 'other', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, q = 0, t = 0, to = 0, off = every(S, function (dt) { q += (to - q) * M.min(1, dt * 22); o.breath = 1.25 * q; o.black = q > 0.9 ? 1 : 0; }), px = P.x, vx = V.x;
    k.play(P, 'tell_F', 0.2, 0, 3); k.play(V, 'a_walk'); k.go(V, vx + 8, 0.4, k.eLin); eye(S, 1.04, S.mid, -68, 0.3); yield 0.36; k.play(P, 'dash', 0.12); k.go(P, vx - 8, 0.2, k.eIn); H.sfx('whoosh_f', 1.2, 0.6); k.go(V, px + 10, 0.24, k.eIn); yield 0.1; to = 1; H.sfx('door_burst', 0.6, 0.5); yield 0.2;
    P.hidden = true; O.lone = 'none'; O.riv = 'none'; k.halt(P); k.halt(V); P.over = true; P.y = -o.ceil; P.x = P.px = S.mid - 40; P.flip = false; V.over = false; V.y = 0; V.x = V.px = S.mid + 34; V.flip = true; k.play(P, 'idle'); k.play(V, 'c_neck', 0.001, 0, 0); H.sfx('silence', 1, 0.6); yield 0.2; P.hidden = false; O.lone = false; O.riv = 'cling'; to = 0; H.sfx('hunt_breath', 0.6, 0.6); yield 0.5;
    k.play(V, 'c_neck', 1, 0, 1); yield 0.25; P.flip = true; yield 0.3; P.flip = false; k.play(P, 'guard', 0.2, 0, 1); yield 0.4;                                    // you look at your feet. There is a floor under them. It is the wrong one
    if (c.won === 'r') { k.play(P, 'fall'); P.over = false; P.y = -o.ceil + 40; k.play(P, 'flung'); H.sfx('whoosh_f', 0.6); drop(S, P, P.x - 4, 0.34); yield 0.34; H.land(c, S, -1); k.play(P, 'slam', 0.4); thump(S, 8); dust(S, P.x, 1); H.sfx('land', 0.4); yield 0.3; to = 1; yield 0.22; }
    else { if (c.won) { k.cut(P, 'thrust', 0.12); P.over = false; P.y += 40; k.play(P, 'fall'); k.go(P, V.x - 22, 0.28, k.eLin); k.lift(P, -34, 0.28, k.eIn); yield 0.16; k.cut(P, 'strike', 0.12); yield 0.12; H.land(c, S, 1); k.play(V, 'c_fold', 0.3); H.sfx('cut_big', 0.8); thump(S, 7); dust(S, V.x, 1); k.hop(P, S.mid - 20, 14, 0.3); P.land = 'land'; yield 0.4; } else { c.fire(); } to = 1; yield 0.24; }
    P.hidden = true; O.lone = 'none'; O.riv = 'none'; k.halt(P); k.halt(V); H.sfx('door_burst', 0.7, 0.4); P.over = false; P.y = 0; P.x = P.px = S.mid - 44; P.flip = false; V.over = true; V.y = -o.ceil; V.x = V.px = S.mid + 8; V.flip = true; k.play(P, c.won === 'r' ? 'kneel' : 'land', 0.4); k.play(V, 'a_hang', 0.001); yield 0.14; P.hidden = false; O.lone = false; O.riv = 'cling'; to = 0; eye(S, 1.04, S.mid, -66, 0.3); yield 0.42; off(); o.breath = o.black = 0;
  });

  // ================================================================ FORM 4, THE ONE DOOR. Before the light it is black, beside the light it is not there; only its arm, out in the dark, is bone
  O.clip('b_peer', [500, 900], { fast: 0.12 }, [p([-2, 28], [12, 40], [10, 0], [-12, 0], [8, 8], 0, [-8, 12], { b: 2, fg: 0.6, u: [0, 30, 2.4, 0], r: -30 }), p([-2, 26], [12, 34], [10, 0], [-12, 0], [8, 8], 0, [-8, 12], { b: 2, fg: 0.6, u: [0, 40, 3, 0], r: -34 })]);      // bent down to a face
  O.clip('b_reach', [420, 700], { fast: 0.08 }, [p([-4, 36], [8, 60], [10, 0], [-12, 0], [36, 40], -20, [0, 20], { b: -2, fg: 0.9 }), p([-2, 34], [14, 56], [13, 0], [-13, 0], [58, 26], -14, [-4, 22], { b: -3, fg: 1, r: -16 })]);
  O.clip('b_grab', [50, 80, 500], { contact: 0, fast: 0.03 }, [p([0, 34], [18, 54], [14, 0], [-14, 0], [64, 20], -20, [-6, 24], { b: -3, fg: 0.1 }), p([-6, 36], [0, 62], [11, 0], [-13, 0], [22, 26], -20, [0, 24], { b: 1, fg: 0 }), p([-8, 38], [-6, 64], [11, 0], [-13, 0], [10, 30], -20, [2, 24], { b: 2, fg: 0 })]);
  O.clip('b_hold', [260, 700, 700], { loop: true, loopFrom: 1, fast: 0.05 }, [p([-6, 38], [-4, 65], [12, 0], [-13, 0], [32, 70], 84, [10, 30], { b: 2, fg: 0.1, r: 6 }), p([-6, 40], [-3, 67], [12, 0], [-13, 0], [38, 92], 86, [22, 46], { b: 1, fg: 0.05, r: -2, u: [0, 0, 0.5, 0] }), p([-6, 40], [-3, 67], [12, 0], [-13, 0], [38, 93], 88, [22, 47], { b: 1, fg: 0.05, r: -10, u: [0, 0, 0.8, 0] })]);
  O.clip('b_clap', [500, 60, 90, 700], { contact: 1, fast: 0.1 }, [p([-6, 38], [-8, 64], [12, 0], [-13, 0], [-4, 96], 110, [8, 60], { b: 3, fg: 1, r: 10 }), p([2, 34], [10, 59], [14, 0], [-14, 0], [35, 22], -60, [35, 40], { b: -2, fg: 0.7, r: -14 }), p([2, 33], [11, 57], [14, 0], [-14, 0], [36, 12], -70, [36, 30], { b: -3, fg: 0.4, r: -24 }), p([2, 33], [11, 57], [14, 0], [-14, 0], [36, 11], -70, [36, 29], { b: -3, fg: 0.4, r: -26 })]);
  O.clip('b_seek', [380, 420, 420, 500], { fast: 0.2 }, [p([-4, 38], [2, 65], [10, 0], [-12, 0], [24, 60], 60, [16, 50], { fg: 1, u: [0, 40, 0.4, 0] }), p([0, 36], [12, 61], [12, 0], [-13, 0], [34, 40], 0, [20, 40], { b: -2, fg: 1, r: -20, u: [0, 0, 1.2, 0] }), p([-2, 38], [0, 66], [11, 0], [-12, 0], [28, 50], 20, [18, 46], { fg: 1, u: [0, 170, 0.6, 0] }), p([4, 34], [18, 57], [16, 0], [-13, 0], [44, 34], -10, [22, 34], { b: -3, fg: 1, r: -24, u: [0, 360, 2, 0] })]);
  O.clip('b_split', [60, 200, 700], { contact: 0, fast: 0.03 }, [p([-2, 36], [14, 58], [12, 0], [-14, 0], [40, 70], 60, [-10, 60], { b: -4, fg: 1, r: 60, u: [0.6, 60, 0.6, 0] }), p([0, 26], [22, 42], [18, 0], [-22, 0], [52, 10], -10, [12, 6], { b: -5, fg: 1, r: 100, u: [0.4, 130, 1.4, 0] }), p([-2, 22], [20, 38], [18, 0], [-22, 0], [50, 3], -10, [14, 3], { b: -6, fg: 1, r: 110, u: [0.1, 140, 1.2, 0] })]);

  function out(on) { O.lone = on ? 'none' : false; O.riv = on ? 'none' : 'cling'; O.dark = 1; }           // beside the light: not there
  function bone(part) { O.lone = part; O.riv = 'none'; O.dark = 0; }                                        // one part of it, lit
  function black(part) { O.lone = part; O.riv = 'none'; O.dark = 1; }                                       // one part of it, before the light
  // the door goes to an opening in t seconds
  function door(S, to, t, e) { var o = S.o, a = o.open, u = 0, off = every(S, function (dt) { u += dt / t; o.open = a + (to - a) * (e || sm)(cl(u)); if (u >= 1) off(); }); }
  // the shadow somebody throws on the lit floor, towards you; he may be out of the picture himself
  function shadow(S, g, a, ox, fy, len) {
    var h = a.hidden, l = O.lone, r = O.riv, d = O.dark, y = a.y; a.hidden = false; if (a === S.V) { O.lone = false; O.riv = 'none'; O.dark = 1; }
    g.save(); g.beginPath(); g.rect(0, fy + 2, 180, 99); g.clip(); g.translate(M.round(a.x - ox), fy + 1); g.scale(1, -(len || 0.9)); R.Art.live7(g, a, 0, y, S.st.clock, 1, INK); g.restore(); a.hidden = h; O.lone = l; O.riv = r; O.dark = d;
  }

  // ---------------------------------------------------------------- what it wins there
  // S against your Feint: it walks out of the light towards you and is gone; you slip past into the light and look about you; an arm comes in from the edge of the dark, closes, and the door is empty
  add('4', 'S', 'empty', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, D = S.o.door, x = L.x, i, off; eye(S, 1, S.mid + 30, -60, 0.8); k.play(L, 'tell_F', 0.3, 0, 3); k.play(A, 'c_glide'); k.go(A, D - 74, 0.9, k.eIO); H.sfx('step', 0.5, 0.5); yield 0.34; k.play(L, 'dash', 0.16); k.go(L, D - 6, 0.46, k.eIO); H.sfx('dash', 1.2, 0.5); yield 0.12; O.riv = 'none'; yield 0.34; k.play(L, 'skid', 0.2); L.flip = true; yield 0.3; k.halt(A); out(true); A.x = A.px = D - 72; A.flip = false;
    k.play(L, 'tell_F', 0.2, 1, 3); yield 0.24; L.flip = false; k.play(L, 'guard', 0.2, 0, 1); H.sfx('silence', 1, 0.6); yield 0.28;                                                    // nobody
    black('arm'); k.play(A, 'b_reach', 0.95); k.go(A, D - 72, 0.95, k.eIO); H.sfx('hunt_breath', 0.7, 0.5); yield 1;                                                                    // behind you
    k.cut(A, 'b_grab', 0.05); yield 0.05; k.play(L, 'caught', 0.2, 0, 1); H.sfx('lock', 0.5); H.sfx('hit', 1.2, 0.5); k.hold(0.09); k.shake(2); yield 0.1; k.go(A, D - 110, 0.16, k.eIn); L.flip = true; k.play(L, 'flung'); k.go(L, D - 92, 0.16, k.eIn); k.lift(L, -16, 0.16); H.sfx('whoosh_h', 0.6); yield 0.14; L.hidden = true; out(true); yield 0.22; eye(S, 1, S.mid, -60, 0.3); yield 0.12;      // the door, and nothing before it
    k.halt(L); L.hidden = false; L.x = L.px = D - 104; L.y = -30; H.land(c, S, -1); k.play(L, 'flung'); L.y = -30; L.airborne = true; H.sfx('guard_break', 0.5); k.go(L, x + 10, 0.26, k.eLin); k.lift(L, 0, 0.26, k.eIn); yield 0.26; k.play(L, 'slam', 0.3, 1, 4); dust(S, L.x, 0.9); thump(S, 6); H.sfx('land', 0.6); k.go(L, x, 0.3, k.eOut);
    A.x = A.px = D + 74; A.flip = true; k.play(A, 'c_glide'); out(false); O.riv = 'none'; k.go(A, S.mid + 50, 0.7, k.eIO); yield 0.35; O.riv = 'cling'; yield 0.35; k.play(A, 'idle', 0.3);
  });

  // G against your Strike: the door shuts on your blow; when it opens again it holds you up against the light, as one holds up an egg, to see what is in you
  add('4', 'G', 'candle', 'r', 'h', function* (c, A, L, d, S) {
    var k = S.kit, D = S.o.door, off, hx = D - 6; k.play(L, 'tell_S', 0.24, 0, 3); k.play(A, 'tell_G', 0.4, 0, 2); eye(S, 1, S.mid + 8, -60, 0.3); yield 0.3; k.play(L, 'sprint'); L.trail = 0.3; k.go(L, A.x - 44, 0.26, k.eIn); H.sfx('dash', 1); yield 0.2; k.cut(L, 'strike', 0.1); door(S, 0, 0.1, k.eIn); yield 0.1; H.sfx('door_burst', 0.6, 0.8); H.sfx('clash_g', 0.5); k.spark(L.x + 16, -24, 14, -PI / 2, 4, 200, 23, 22); k.shake(4); S.o.open = 0; out(true); yield 0.06; L.hidden = true; H.sfx('silence', 1, 0.6); yield 0.5;
    out(false); O.riv = 'none'; k.halt(A); A.x = A.px = D + 32; k.play(A, 'b_hold', 0.001, 1, 1); L.hidden = false; L.tint = INK; k.play(L, 'a_hood'); L.flip = false; off = held(S, L, 0, 40); yield 0.03; door(S, 1, 0.14, k.eOut); H.sfx('door_burst', 0.8, 0.5); k.play(A, 'b_hold'); eye(S, 1, D - 6, -60, 0); yield 0.7; k.play(L, 'dangle'); L.flip = true; yield 0.1; k.play(L, 'a_hood'); yield 0.45;      // it turns you
    H.land(c, S, d); L.tint = INK; k.play(L, 'gutted', 0.3); H.sfx('crack', 0.7); k.shake(2); off(); off = held(S, L, 0, 40); yield 0.5; off(); k.play(A, 'b_reach', 0.3, 0, 0); k.play(L, 'fall'); k.go(L, hx - 42, 0.3, k.eLin); k.lift(L, 0, 0.3, k.eIn); yield 0.12; L.tint = 0; yield 0.18; k.play(L, 'slam', 0.3, 1, 4); thump(S, 5); dust(S, L.x, 0.7); H.sfx('land', 0.6); k.go(L, hx - 62, 0.3, k.eOut); eye(S, 1.04, S.mid, -60, 0.6); yield 0.3; O.riv = 'cling'; k.play(A, 'c_glide', 0.3); k.go(A, S.mid + 50, 0.6, k.eIO); yield 0.4;
  });

  // F against your Guard: the door narrows to a slit, and when it opens there are two of it, you between them; you have only one guard
  add('4', 'F', 'two', 'r', '', function* (c, A, L, d, S) {
    var k = S.kit, D = S.o.door, two = false, x = L.x; k.play(L, 'tell_G', 0.2); eye(S, 1, S.mid + 10, -60, 0.3); k.play(A, 'c_look'); yield 0.3; k.play(L, 'walk'); k.go(L, D - 34, 0.7, k.eIO); yield 0.5; door(S, 0.1, 0.4); H.sfx('stone', 0.5, 0.6); yield 0.44; S.o.open = 0; H.sfx('silence', 1, 0.6); k.play(L, 'guard', 0.2, 0, 1); k.halt(L); L.x = L.px = D; A.x = A.px = D + 38; k.play(A, 'b_clap', 0.001, 0, 0); L.tint = INK; yield 0.34;
    S.fx.back.push(function (g, ox, fy) { if (!two) return; var m = M.round(L.x - ox), l = O.lone; g.save(); g.translate(2 * m, 0); g.scale(-1, 1); R.Art.live7(g, A, A.x - ox, fy + A.y, S.st.clock, 1, INK); g.restore(); });
    two = true; O.riv = 'none'; door(S, 1, 0.3); eye(S, 1.04, D, -60, 0.4); H.sfx('hunt_breath', 0.6, 0.6); yield 0.6; L.flip = true; k.play(L, 'guard', 0.16, 0, 1); yield 0.32; L.flip = false; k.play(L, 'guard', 0.16, 0, 1); yield 0.36;                    // that one? That one
    k.cut(A, 'b_clap', 0.07); yield 0.07; H.land(c, S, d); L.x = D; L.tint = INK; L.flip = false; k.play(L, 'gutted', 0.3); H.sfx('guard_break', 0.5); H.sfx('land', 0.5); k.ring(D, -24, 40, 1, 0.2, INK, 4); thump(S, 7); k.hold(0.06); yield 0.5;
    door(S, 0, 0.12); yield 0.14; S.o.open = 0; two = false; eye(S, 1.04, S.mid, -60, 0); k.play(L, 'kneel', 0.2); L.tint = 0; L.x = L.px = x + 26; k.go(L, x + 6, 0.5, k.eOut); k.halt(A); A.x = A.px = S.mid + 50; k.play(A, 'idle', 0.001); yield 0.34; O.riv = 'cling'; door(S, 1, 0.3); yield 0.4;
  });

  // ---------------------------------------------------------------- what you win there
  // S against its Feint: it is out of the light, but its shadow still lies on the lit floor behind you, and lifts its hand; you turn round and strike the dark where the shadow begins
  add('4', 'S', 'shadow', 'p', '', function* (c, A, L, d, S) {
    var k = S.kit, D = S.o.door, x = A.x, on = true, i; eye(S, 1, S.mid + 10, -34, 0.3); k.play(A, 'tell_S', 0.3, 0, 2); k.play(L, 'c_glide'); S.fx.back.push(function (g, ox, fy) { if (on) shadow(S, g, L, ox, fy, 0.86); if (on) shadow(S, g, A, ox, fy, 0.9); }); yield 0.2;
    k.go(L, D - 58, 0.7, k.eIO); k.play(A, 'dash', 0.2); A.trail = 0.2; k.go(A, D + 2, 0.4, k.eIO); H.sfx('dash', 1.1, 0.6); yield 0.42; k.play(A, 'skid', 0.2); k.go(A, D + 8, 0.2, k.eOut); yield 0.3; out(true); L.flip = false; k.play(L, 'idle', 0.2); k.play(A, 'guard', 0.2, 0, 1); H.sfx('silence', 1, 0.6); yield 0.5;      // where is it? You look at the floor
    k.play(L, 'tell_S', 0.6, 0, 3); H.sfx('hunt_breath', 0.7, 0.5); yield 0.5; A.flip = true; k.play(A, 'tell_S', 0.12, 2, 3); yield 0.12; k.cut(A, 'slash2', 0.09); A.trail = 0.2; k.go(A, L.x + 30, 0.09, k.eIn); H.sfx('whoosh_f', 0.9); yield 0.09;
    H.land(c, S, -1); bone('head'); L.flip = false; k.play(L, 'hit', 0.4, 0, 1); H.sfx('cut_big', 0.8); H.sfx('guard_break', 0.8); H.clang(S, L.x + 8, -58, 0.9); thump(S, 5); k.go(L, L.x - 14, 0.3, k.eOut); yield 0.42;                                         // the ring, knocked round, and nothing under it
    out(true); on = false; k.play(A, 'flip', 0.36, 1, 5); k.hop(A, S.mid - 58, 30, 0.5); A.land = 'land'; H.sfx('leap', 1, 0.6); yield 0.14; out(false); O.riv = 'none'; k.play(L, 'stagger', 0.7, 0, 2); k.go(L, S.mid + 50, 0.6, k.eIO); H.sfx('step', 0.5); yield 0.4; L.flip = true; A.flip = false; O.riv = 'cling'; yield 0.3; k.play(L, 'idle', 0.3);
  });

  // G against its Strike: it reaches out for you through the closing door, and you hold on to its hand until the door is shut
  add('4', 'G', 'shut', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, o = S.o, D = o.door, x = A.x + 10, on = false, hx = 0, hy = -28, ho = 0.8, j = 0, t = 0, br = 0, i, off; k.play(A, 'tell_G', 0.2); k.play(L, 'tell_S', 0.5, 0, 3); k.go(L, D, 0.4, k.eIO); eye(S, 1, S.mid + 8, -60, 0.3); door(S, 0.42, 0.5); H.sfx('stone', 0.5, 0.6); k.go(A, x, 0.3, k.eIO); yield 0.5;
    S.fx.front.push(function (g, ox, fy) { if (!on) return; var X = hx - ox, y = fy + hy, sx = D - ox, sy = fy - 52 + br * 20, ex = (X + sx) / 2 + 6, ey = (y + sy) / 2 - 14 + j + br * 34; limb(g, sx, sy, ex, ey, 2.4, 2.4); limb(g, ex, ey, X, y, 2.8, 1.8); hand(g, X, y, 184, ho, 13); });      // out here it is bone
    on = true; hx = D - 20; off = every(S, function (dt) { hx += (x + 22 - hx) * M.min(1, dt * 30); }); k.play(L, 'thrust', 0.1, 0, 1); H.sfx('whoosh_h', 0.6); k.play(A, 'guard', 0.12, 0, 1); yield 0.1; H.clang(S, x + 16, -28, 0.9); H.sfx('clash_g', 0.7); ho = 0.2; k.go(A, x - 5, 0.15, k.eOut); yield 0.2; off(); out(false); O.riv = 'none';
    k.play(A, 'lock', 0.3); door(S, 0.07, 0.8); H.sfx('stone', 0.4); off = every(S, function (dt) { t += dt; j = M.sin(t * 50) * 2.2; hx = x + 17 + M.sin(t * 9) * 5; A.x = A.px = x - 5 + M.sin(t * 9) * 5; }); for (i = 0; i < 4; i++) { k.puff(A.x - 6, -40); H.sfx('step', 0.7 + i * 0.1, 0.5); k.shake(1.2); yield 0.2; }                              // it wants its arm back
    out(true); yield 0.12; off(); j = 0; k.play(A, 'heave', 0.2, 0, 1); hx -= 4; yield 0.12; o.open = 0; br = 1; H.land(c, S, d); L.x = D; H.sfx('door_burst', 0.5); H.sfx('crack', 0.6); H.sfx('guard_break', 0.5); H.stone(S, D - 4, -50, 14, -1); thump(S, 9); k.hold(0.08); yield 0.42;                                                                            // shut
    ho = 1; off = every(S, function (dt) { hy = M.min(-2, hy + dt * 90); }); k.play(A, 'land', 0.2); k.go(A, S.mid - 58, 0.4, k.eIO); yield 0.4; off(); k.halt(L); L.x = L.px = S.mid + 50; off = every(S, function (dt) { hx += (D - hx) * dt * 9; }); H.sfx('hunt_breath', 0.5, 0.5); yield 0.26; on = false; off(); out(false); k.play(L, 'stagger', 0.001, 4, 4); door(S, 1, 0.4); eye(S, 1.04, S.mid, -60, 0.4); yield 0.45; k.play(L, 'rise', 0.5, 1, 3); yield 0.3;
  });

  // F against its Guard: this time it is you who leaves the light; it looks for you, all the way round, and leans out to see; and you are behind it
  add('4', 'F', 'yours', 'p', 'h', function* (c, A, L, d, S) {
    var k = S.kit, D = S.o.door, cut = 0, t = 0, off; eye(S, 1, S.mid + 12, -60, 0.3); k.play(L, 'tell_G', 0.3, 0, 1); k.play(A, 'sprint'); k.go(A, D - 30, 0.36, k.eIO); H.sfx('dash', 1.1, 0.6); yield 0.3; A.tint = INK; k.play(A, 'dash', 0.1); yield 0.1; k.play(A, 'flip', 0.3, 1, 5); k.hop(A, D - 76, 16, 0.3); H.sfx('whoosh_f', 1.3, 0.5); yield 0.2; A.hidden = true; H.sfx('silence', 1, 0.7);      // back into the dark, black
    k.play(L, 'b_seek', 1.5); k.go(L, L.x - 6, 1.4, k.eIO); yield 0.5; H.sfx('hunt_breath', 0.8, 0.5); yield 0.95; k.halt(A); A.y = 0; A.airborne = false; A.x = A.px = D + 62; A.flip = true; A.hidden = false; k.play(A, 'leap', 0.2); k.go(A, L.x + 24, 0.26, k.eLin); k.lift(A, -66, 0.26, k.eOut); H.sfx('step', 1.6, 0.4); yield 0.2; k.cut(A, 'slash2', 0.1); yield 0.1;
    S.fx.front.push(function (g, ox, fy) { if (cut <= 0) return; var i, n = 74, X = L.x - ox, w; for (i = 0; i < n * cut; i++) { w = 7 * M.sin(i / n * PI) * (1 - t * 2.2); if (w > 0.4) H.rect(g, INK, X + 46 - i * 1.4, fy - 92 + i * 0.9 - w / 2, 2, w); } });      // a cut in the light itself
    off = every(S, function (dt) { cut = M.min(1, cut + dt / 0.05); t += dt; }); H.land(c, S, -1); A.tint = INK; O.dark = 1; L.flip = true; k.play(L, 'b_split'); k.go(L, L.x - 10, 0.4, k.eOut); H.sfx('cut_big', 0.7); H.sfx('deathblow', 0.8, 0.5); k.hold(0.1); thump(S, 6); k.go(A, L.x - 34, 0.4, k.eLin); k.lift(A, 0, 0.42, k.eIn); A.land = 'crouchland'; yield 0.43; H.sfx('clank', 0.5); dust(S, A.x, 0.5); A.tint = 0; k.shake(3); yield 0.4;
    off(); A.flip = true; k.play(A, 'dash', 0.3); k.go(A, S.mid - 58, 0.3, k.eIO); eye(S, 1.04, S.mid, -60, 0.4); k.play(L, 'rise', 0.7, 1, 3); k.go(L, S.mid + 50, 0.6, k.eIO); yield 0.4; A.flip = false; yield 0.25;
  });

  // ---------------------------------------------------------------- the same from both
  // SS: the door is shut, and the only light is what your blades strike out of each other: its hand; its head, over you; its ribs, behind you
  add('4', 'SS', 'sparks', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, D = S.o.door, x = P.x + 30, i, q = [['arm', 62, true, 'strike', 0], ['head', -34, false, 'c_neck', 2], ['ribs', 34, true, 'guard', 1]]; eye(S, 1, S.mid + 4, -50, 0.3); k.play(P, 'tell_S', 0.2, 0, 3); k.play(V, 'tell_S', 0.4, 0, 3); yield 0.3; k.play(P, 'sprint'); k.go(P, x, 0.26, k.eIO); k.play(V, 'c_glide'); k.go(V, V.x - 14, 0.26, k.eIO); door(S, 0, 0.24, k.eIn); H.sfx('stone', 0.5); yield 0.25; S.o.open = 0; H.sfx('door_burst', 0.5, 0.7); out(true); P.tint = INK; k.shake(3); eye(S, 1.34, x, -40, 0); yield 0.45;
    for (i = 0; i < 3; i++) {
      k.halt(V); V.x = V.px = x + q[i][1]; V.flip = q[i][2]; k.play(V, q[i][3], 0.001, q[i][4] + (i === 0 ? 3 : 0), q[i][4] + (i === 0 ? 3 : 0)); P.flip = !q[i][2]; k.play(P, ['strike', 'uppercut', 'slash2'][i], 0.001, 2, 2); H.sfx('whoosh_f', 0.8 + i * 0.1, 0.5); yield 0.05;
      bone(q[i][0]); P.tint = 0; H.clang(S, x + (q[i][2] ? 17 : -15), [-22, -44, -34][i], 0.8 + i * 0.15); H.sfx(['clash', 'clash_s', 'clash_g'][i], 0.8 - i * 0.08); yield 0.13; if (i < 2) { out(true); P.tint = INK; yield 0.3 - i * 0.06; } }
    if (c.won === 'r') { H.land(c, S, -1); k.play(P, 'launch', 0.3); k.hop(P, S.mid - 66, 18, 0.34); P.land = 'tumble'; out(true); } else if (c.won) { H.land(c, S, 1); bone('ribs'); k.play(V, 'hit', 0.3, 0, 1); k.go(V, V.x + 12, 0.2, k.eOut); H.sfx('guard_break', 0.8); } else { c.fire(); k.go(P, P.x - 18, 0.3, k.eOut); k.play(P, 'skid', 0.3); out(true); }
    yield 0.3; out(true); eye(S, 1.04, S.mid, -60, 0.3); if (c.won !== 'r') { k.play(P, 'dash', 0.3); P.flip = true; k.go(P, S.mid - 58, 0.3, k.eIO); } yield 0.2; k.halt(V); V.x = V.px = S.mid + 50; V.flip = true; k.play(V, 'idle', 0.001); O.riv = 'none'; O.lone = false; door(S, 1, 0.4); H.sfx('stone', 0.6, 0.5); yield 0.3; O.riv = 'cling'; P.flip = false; yield 0.15;
  });

  // GG: nobody strikes; the door closes until the only light in the world is the crack between its face and yours, and neither of you leaves it
  add('4', 'GG', 'crack', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, D = o.door, m = D - 22, t = 0, off; eye(S, 1, S.mid + 10, -60, 0.4); k.play(P, 'tell_G', 0.3); k.play(P, 'walk'); k.go(P, m - 9, 0.7, k.eIO); k.play(V, 'c_neck', 1.1, 0, 1); yield 0.6; P.tint = INK; O.riv = 'none'; k.play(P, 'walk', 0.2, 0, 0); yield 0.3;
    k.play(V, 'b_peer', 0.5, 0, 0); k.go(V, m + 69, 0.4, k.eIO); door(S, 0.62, 0.5); off = every(S, function (dt) { t = M.min(1, t + dt / 0.5); o.door = D + (m - D) * sm(t); }); H.sfx('stone', 0.4); yield 0.52; eye(S, 2, m, -40, 0); k.play(V, 'b_peer', 0.7, 1, 1); door(S, 0.4, 0.8); H.sfx('hunt_breath', 0.6, 0.6); yield 0.85; H.sfx('silence', 1, 0.7); yield 0.45;                       // it does not blink. It has nothing to do it with
    if (c.won === 'r') { k.cut(V, 'b_peer', 0.05, 1, 1); k.go(V, V.x - 14, 0.05, k.eIn); yield 0.05; H.land(c, S, -1); P.tint = INK; k.play(P, 'launch', 0.3); H.sfx('land', 0.6); } else { k.cut(P, 'knee', 0.06); k.go(P, P.x + 7, 0.06, k.eIn); yield 0.06; if (c.won) { H.land(c, S, 1); O.dark = 1; V.flip = true; k.play(V, 'hit', 0.4, 0, 1); k.go(V, D, 0.3, k.eOut); H.sfx('guard_break', 0.7); } else { c.fire(); H.clang(S, m, -36, 0.8); k.play(V, 'b_peer', 0.2, 0, 0); } }
    t = 0; off(); off = every(S, function (dt) { t = M.min(1, t + dt / 0.2); o.door = m + (D - m) * sm(t); }); door(S, 1, 0.16, k.eOut); H.sfx('door_burst', 0.8, 0.7); thump(S, 6); eye(S, 1.04, S.mid + 4, -60, 0); if (c.won === 'r') { k.hop(P, S.mid - 58, 22, 0.36); P.land = 'tumble'; } else { k.play(P, 'flip', 0.36, 1, 5); k.hop(P, S.mid - 50, 16, 0.38); P.land = 'land'; } yield 0.2; P.tint = 0; k.play(V, 'idle', 0.5); k.go(V, S.mid + 50, 0.5, k.eIO); yield 0.24; O.riv = 'cling'; yield 0.2; off();
  });

  // FF: both of you leave the light, one to each side, and the door is empty; only your shadows are still there, on the floor, and they fight
  add('4', 'FF', 'shades', 'x', '', function* (c, A, L, d, S) {
    var k = S.kit, P = S.P, V = S.V, D = S.o.door, on = true, w = c.won; eye(S, 1, D - 22, -20, 0.4); S.fx.back.push(function (g, ox, fy) { if (!on) return; shadow(S, g, V, ox, fy, 0.86); shadow(S, g, P, ox, fy, 1.1); });
    k.play(P, 'tell_F', 0.2, 0, 3); k.play(V, 'c_glide'); k.go(V, D + 62, 0.8, k.eIO); yield 0.24; k.play(P, 'sprint'); k.go(P, D - 60, 0.3, k.eIO); yield 0.34; P.hidden = true; yield 0.25; out(true); H.sfx('silence', 1, 0.7); yield 0.5;                             // an empty door
    k.play(V, 'tell_S', 0.4, 0, 3); k.go(V, D + 34, 0.7, k.eIO); k.play(P, 'walk'); k.go(P, D - 26, 0.6, k.eIO); yield 0.6; k.cut(V, 'strike', 0.12); k.cut(P, 'parry', 0.12); yield 0.12; H.sfx('clash', 0.7, 0.6); k.shake(2); yield 0.22; k.play(V, 'slash2', 0.4); k.play(P, 'flip', 0.36, 1, 5); k.hop(P, D - 6, 26, 0.36); H.sfx('whoosh_h', 0.7, 0.5); yield 0.38; P.y = 0;      // you hear nothing but the steel
    if (w === 'r') { k.cut(V, 'strike', 0.1); yield 0.1; H.land(c, S, -1); P.hidden = false; k.play(P, 'launch', 0.3); k.hop(P, S.mid - 56, 20, 0.36); P.land = 'tumble'; H.sfx('land', 0.6); thump(S, 5); yield 0.3; }
    else { k.cut(P, 'thrust', 0.1); k.go(P, D + 6, 0.1, k.eIn); yield 0.1; if (w) { H.land(c, S, 1); O.dark = 1; out(true); V.flip = true; k.play(V, 'c_fold', 0.4); H.sfx('cut_big', 0.8); H.sfx('clank', 0.5); thump(S, 5); } else { c.fire(); H.sfx('clash_f', 0.7); k.shake(2); k.play(V, 'parry', 0.3); } yield 0.4; P.hidden = false; P.flip = true; k.play(P, 'dash', 0.3); k.go(P, S.mid - 58, 0.36, k.eIO); yield 0.2; }
    eye(S, 1.04, S.mid, -60, 0.4); on = false; out(false); O.riv = 'none'; k.halt(V); V.x = V.px = D + 70; V.flip = true; k.play(V, 'c_glide'); k.go(V, S.mid + 50, 0.6, k.eIO); yield 0.4; O.riv = 'cling'; P.flip = false; yield 0.2; k.play(V, 'idle', 0.3);
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
