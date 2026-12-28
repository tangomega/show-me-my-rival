// SHOW ME MY RIVAL 2.0 - the Liar read from his body: the gun, and room VI, where he plays three-card monte with your own three buttons.
//   hello     the first shot (called by his way in, src/rooms/liar_f.js): he holds out his hand, your three buttons are three open hands, and the one you press is the trigger
//   wind-up   the red has fallen, his left hand goes into his coat, it grows dark round the two of you, and it is quiet (LF.red below: called for every picture)
//   .shot     you pressed: he shoots you through that very button       .still   you did not: it goes through your hood, you have not moved, and only then you walk
//   room VI   .quick .yours .his    your buttons are things: they leave their places and hit somebody. U.loose, U.fx: liar_watch_ui.js
// Tools of the pictures that fill the page: R.Liar7.tools (src/rooms/liar_f.js).
(function (R) {
  'use strict';
  var LF = R.LiarFlow, X = R.LiarWatch, W = R.Watch, U = X.ui, B = X.body, K = R.Soot, M = Math, PI = M.PI, L7 = R.Liar7, T = L7.tools, PR = R.Pal.R7, RED = PR.cloth, INK = K.INK, BONE = K.BONE, WHITE = K.WHITE, WOOD = PR.wood, sfx = LF.sfx, E, G = R.Grit;
  function real() { return R.Engine.real; } function cl(v, a, b) { return v < a ? a : v > b ? b : v; } function mix(a, b, u) { return a + (b - a) * u; }
  function RC(g, c, x, y, w, h) { R.D.rect(g, M.round(x), M.round(y), w, h, c); }
  function hushed(on) { try { R.Audio.windup(on); } catch (e) { /* silent */ } } function bang() { try { R.Audio.gunshot(); } catch (e) { /* silent */ } sfx('clang', 1.9, 0.5); sfx('slam', 1.5, 0.5); try { if (R.Engine.buzz) R.Engine.buzz([60]); } catch (e) { /* no motor */ } }
  function seen(q) { var s = R.Save.data.seen; if (s['lwg_' + q]) return true; s['lwg_' + q] = true; return false; }
  function* go(t, f) { var u = 0, a = R.Engine.time; while (u < t) { yield 0.001; u = R.Engine.time - a; f(M.min(1, u / t)); } }
  function out(u) { return 1 - (1 - u) * (1 - u); }
  // a scene of its own: his body and yours are free, the shape of the blow is shown over it, and in the end both stand where the next one can begin
  function* scene(S, sc, i, f) {
    var k = S.kit, P = S.P, V = S.V; LF.off(); sc.pressed = i === undefined ? null : i; sc.over = function (g) { if (!sc.eyes) R.Sign.draw(g, sc); };
    try { yield* L7.play(S, f, true); } finally { S.st.wild = null; sc.over = null; sc.pressed = null; U.loose = null; U.lit = false; [P, V].forEach(function (a) { k.halt(a); a.y = 0; a.airborne = a.hidden = a.sink = false; a.white = a.trail = 0; a.haste = 1; a.land = ''; }); P.flip = false; V.flip = true; if (V.x - P.x < 34) { P.x = P.px = cl(V.x - 60, 20, 150); } k.ts(1); k.cam.zf = 0; k.cam.hold = null; LF.on(); }
  }
  // what his bullet does on its way out of the picture: x0, y0 -> x1, y1 on the screen, two drawings, then gone
  function streak(x0, y0, x1, y1) {
    var t0 = real(); U.fx.push(function (g) { var t = real() - t0, n, i, u, w; if (t > 0.09) return true; n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))); for (i = 0; i <= n; i++) { u = i / n; w = (1 + 5 * u) * (t < 0.04 ? 1 : 0.5); RC(g, INK, x0 + (x1 - x0) * u - w / 2 - 1, y0 + (y1 - y0) * u, w + 2, 1); RC(g, WHITE, x0 + (x1 - x0) * u - w / 2, y0 + (y1 - y0) * u, w, 1); } });
  }
  // the edge of the picture where you stand runs red: this one was yours
  function pay() { var t0 = real(); U.fx.push(function (g) { var t = real() - t0, w = M.round((1 - t / 0.4) * 8) + 1, L = W.ui.layout(); if (t > 0.4) return true; RC(g, K.HIS, 0, L.top + 15, w, L.y - L.top - 15); }); }

  // ================================================================ his left hand. gunArm: { in: 0..1 on its way into the coat, out: 0..1 with the gun, towards you }
  var drive = B.drive;
  B.drive = function (body) {
    var D = R.Rig7.BODY[body], old; drive(body); if (D.gunned) return; D.gunned = true; old = D.live;
    D.live = function (P, s, a) {
      var q = a.gunArm, sx = D.scale ? D.scale[0] : 1, sy = D.scale ? D.scale[1] : 1, x, y, u; old.call(this, P, s, a); if (!q || a.clip !== 'rk_watch') return;
      x = P[2] - 0.6 * sx; y = P[3] - 8 * sy; if (q.in < 0.5) { u = q.in * 2; P[16] = mix(P[16], P[2] + 11 * sx, u); P[17] = mix(P[17], P[3] - 4 * sy, u); } else { u = q.in * 2 - 1; P[16] = mix(P[2] + 11 * sx, x, u); P[17] = mix(P[3] - 4 * sy, y, u); }
      if (q.out > 0) { P[16] = mix(P[16], P[2] + 12.5 * sx, q.out); P[17] = mix(P[17], P[3] - 5.5 * sy, q.out); } P[17] += M.sin(real() * 31) * 0.35 * (q.in > 0.9 && !q.out ? 1 : 0);
    };
  };
  // it grows dark from the edges, and the light that is left is only as wide as the two of them
  function iris(S, q) {
    return function (g, ox, fy) { var u = q.u, x = (S.P.x + S.V.x) / 2 - ox, y, w, b = G.beat() % 3, a, e; if (u <= 0) return; g.fillStyle = R.Pal.hex[INK]; w = mix(150, 45, u); for (y = -170; y < 60; y += 2) { a = (y + 26) / 96; e = w * (1.12 - 0.5 * a * a) + (G.h(y >> 1, b, 51) - 0.5) * 9; if (e < 0) e = 0; g.fillRect(-60, fy + y, M.max(0, x - e + 60), 2); g.fillRect(M.round(x + e), fy + y, 260, 2); } };
  }
  function pistol(g, x, y) { RC(g, WHITE, x - 9, y - 5, 14, 5); RC(g, WHITE, x - 1, y - 2, 5, 7); RC(g, WHITE, x - 4, y, 4, 3); RC(g, INK, x - 8, y - 4, 12, 3); RC(g, INK, x, y - 1, 3, 5); RC(g, INK, x - 3, y - 1, 2, 3); RC(g, K.GREY, x - 6, y - 4, 7, 1); }
  var arm = null, dark = { u: 0 }, hot = null, pre = LF.red;
  function glint(g, x, y, n) { RC(g, WHITE, x - n, y, n * 2 + 1, 1); RC(g, WHITE, x, y - n, 1, n * 2 + 1); if (n > 2) { RC(g, WHITE, x - 1, y - 1, 3, 3); } }
  function wind(sc) {                                                   // every picture of the gun blow, from his body's own time
    var S = sc.stage, V = S.V, b = sc.b, t = sc.t, s = b.s, i = W.ease((t - 0.42 * s) / (0.34 * s)), o = W.ease((t - (b.swing - 0.34 * s)) / (0.2 * s)), n; if (hot !== b) { hot = b; arm = V.gunArm = { in: 0, out: 0, beat: 0 }; hushed(true); S.kit.go(S.P, S.P.x - 9, 0.5, S.kit.eOut); }
    arm.in = i; arm.out = o; dark.u = W.ease((t - 0.1) / (0.9 * s)); if (!S.st.behind) S.st.behind = iris(S, dark); if (arm.beat < 1 && t > 0.42) { arm.beat = 1; sfx('land', 1.7, 0.4); } n = M.floor((t - 0.7 * s) / 0.42); if (n >= 0 && n + 2 > arm.beat) { arm.beat = n + 2; sfx('hunt_heart', 0.9 + n * 0.12, 0.8); }
    if (o > 0.02 && !arm.up) { arm.up = true; sfx('tick', 1.6, 1); }
    sc.mark = function (g, ox, fy) {
      var p = T.pt(V, 16), x = p.x - ox, y = fy + p.y, u = (sc.t - 0.95 * s) / 0.3, h = T.pt(V, 2), a = M.min(1, i * 1.6), e, c; if (sc.b !== b || a <= 0) return; h = [h.x - 2 - ox, fy + h.y + 3]; e = [mix(h[0], x, 0.5) + (o > 0.3 ? 0 : -5 * i), mix(h[1], y, 0.5) + 4]; if (i > 0.6 && o < 0.3) x += 2;
      for (c = 0; c < 2; c++) { B.seg(g, c ? WHITE : INK, h[0], h[1], e[0], e[1], c ? 4 : 6); B.seg(g, c ? WHITE : INK, e[0], e[1], x, y, c ? 3 : 5); } for (c = 1; c < 5; c++) RC(g, INK, mix(e[0], x, c / 5) - 1, mix(e[1], y, c / 5) - 1, 1, 3);      // the arm is bandaged like his leg, and it is the wrong one
      if (o > 0.1) { pistol(g, x - 4, y - 1); if (o > 0.7) glint(g, x - 14, y - 3, 1 + (M.floor(real() * 12) & 1) * 2); }
      else if (i > 0.75) { for (c = 0; c < 6; c++) RC(g, INK, x - 3 + c, y - 5 + c, 4, 8 - (c >> 1)); B.seg(g, K.ASH, x - 4, y - 5, x + 1, y + 6, 1); if (u > 0 && u < 1) glint(g, x - 2, y + 1, M.round(1 + 5 * M.sin(u * PI))); }      // it is in there to the wrist, under the lapel. Once a point of light
    };
  }
  function calm(sc) { var S = sc.stage; hot = null; dark.u = 0; if (S.V.gunArm) S.V.gunArm = null; sc.mark = null; S.st.behind = null; hushed(false); }
  var swaps = null;
  LF.red = function (sc) {
    var b = sc.b, i, c; if (b && b.gun && sc.eyes && sc.open) wind(sc); else if (hot && !(b && b.gun && sc.press)) calm(sc);
    if (b && b.cards) { if (swaps !== b) { swaps = b; b.told = 0; } c = b.cards; if (sc.open && b.told > 0 || sc.t >= 0) { for (i = b.told - 1 < 0 ? 0 : b.told - 1; i < c.swaps.length; i++) if (sc.open && sc.t >= c.swaps[i].t0) { b.told = i + 2; sfx('curtain', 1.5 + 0.2 * i, 0.55); sfx('whoosh_f', 1.6 + 0.15 * i, 0.35); } } else if (sc.flip > 0 && !b.told) { b.told = 1; sfx('string', 1.3, 0.5); sfx('type', 0.8, 0.7); } }
    return pre(sc);
  };

  // ================================================================ the first shot. q, shadow, muzzle: the picture of it in liar_f.js
  LF.hello = function* (S, q, shadow, muzzle) {
    var sc = R.Scenes.lwatch, k = S.kit, P = S.P, V = S.V, o = S.o, t = 0, i, p, kd, L, dt0; E = R.Engine;
    sc.wide = 0; sc.view = LF.clone(sc.F); sc.press = sc.pressed = null; sc.offer = sc.hud = sc.open = true; U.fold = 1; U.holes = {}; U.hole = null; if (R.Save.data.liar) R.Save.data.liar.holes = null; dt0 = E.time;
    while (!sc.press) { yield 0; t = E.time - dt0; o.aim = t < 1.6 ? 0 : M.min(0.62, (t - 1.6) * 0.14); }      // the longer you think, the higher his shadow has its arm
    i = sc.press.i; kd = sc.press.k; sc.open = false; sfx('tick', 1.9, 1); hushed(true); k.ts(0.05); yield 0.006; k.ts(1);      // the click is yours
    o.aim = 1; q.k = 1; q.neg = true; q.t0 = S.st.clock; T.picture(S, shadow()); k.play(P, 'sway', 0.2, 0, 1); bang(); p = U.shoot(kd, i); L = W.ui.layout(); sc.pressed = null; streak(26, mix(L.top, L.y, 0.57), p[0], p[1]); U.jolt = real() + 0.3; k.shake(7); k.hold(0.1); sc.F.hp = M.max(1, sc.F.hp - 1); sc.view = LF.clone(sc.F); if (sc.o.keep) sc.o.keep(sc.F); pay(); yield 0.15; T.live(S);
    T.fly(S, P, -1, 26, 18, 0.36, 'launch', 'crouchland'); P.white = 30; yield 0.37; T.thud(S, P.x, 0.5); hushed(false); sc.pressed = null; k.play(V, 'lf_me', 0.3, 0, 0); yield 0.5;      // his own hand is still open. It is as surprised as you are
    k.play(V, 'lf_still'); E.tween(o, 'aim', 0, 0.4, 'io'); k.play(P, 'rise', 0.4); E.tween(U, 'fold', 0, 0.14, 'in'); yield 0.15; sc.offer = false; sfx('type', 0.8, 0.6); E.tween(U, 'fold', 1, 0.14, 'out'); yield 0.16; U.fold = 1;      // and the three hands are three blows
    k.cam.hold = null; k.cam.zf = 0; k.play(V, 'draw7', 0.45); sfx('draw', 1.2, 0.6); k.go(V, S.mid + 42, 0.45, k.eIO); yield 0.45; o.shade = o.aim = undefined; sc.press = null;
  };

  // ================================================================ he shoots
  var shots = 0;
  LF.shot = function* (S, sc, res) {
    var i = sc.pressed, kd = res.k, n = shots++; calm(sc); yield* scene(S, sc, i, function* () {
      var k = S.kit, P = S.P, V = S.V, q = { out: 4, off: false, up: false }, p, h, x, y; S.st.top = 'r'; V.flip = true; P.flip = false; sfx('tick', 1.9, 1); hushed(true); k.play(P, 'tell_' + kd, 0.2, 0, 1); T.hand(S, V, q); k.play(V, 'lf_gun', 0.05, 0, 0); k.cam.zf = 1.35; k.cam.hold = (P.x + V.x) / 2; k.cam.fast = 14; yield 0.13;
      p = T.pt(V, 16); x = p.x - 11; y = p.y - 1; q.up = true; k.play(V, 'lf_gun', 0.8, 1, 3); T.crack(S, { bang: bang }, x, y, P.x, -20); h = U.shoot(kd, i); sc.pressed = null; p = T.seen(S, P.x, -20); streak(p[0], p[1], h[0], h[1]); U.jolt = real() + 0.25; res.health(); pay(); yield 0.05;
      P.white = 40; k.blood(P.x, -20, 6, PI); k.cam.zf = 1.05; T.fly(S, P, -1, 38, 22, 0.36, 'launch', 'crouchland'); T.smoke(S, V); yield 0.38; T.thud(S, P.x, 0.6); hushed(false); q.off = false;
      if (n % 3 === 0) { k.play(V, 'lf_me', 0.3, 0, 0); yield 0.42; q.off = true; k.play(V, 'lf_bow', 0.5, 0, 2); yield 0.4; }                        // I? Then he bows
      else if (n % 3 === 1) { k.play(V, 'lf_up', 0.3, 0, 1); yield 0.45; q.off = true; }                                                            // he looks after the smoke
      else { q.off = true; k.play(V, 'lf_offer', 0.2, 1, 1); yield 0.5; }                                                                          // and there is the hand again
      k.play(P, 'rise', 0.3); k.go(P, S.mid - 34, 0.3, k.eIO); yield 0.24;
    });
  };
  // ---------------------------------------------------------------- you did nothing
  var PUFF = {}, PW = 62, PH = 50;
  function puff(v, n) {                                                  // three drawings of it, each in five stages of thinning out
    return PUFF[v + ',' + n] || (PUFF[v + ',' + n] = K.from(PW, PH, function (x, y) { var u = (x - PW / 2) / (PW / 2), w = (y - PH * 0.56) / (PH / 2), d = 1.02 - M.sqrt(u * u + w * w * 1.1) + (K.big1(x + v * 7, y, 17, 5) - 0.5) * 0.75 + (K.big1(x, y + v * 5, 7, 9) - 0.5) * 0.4 + (K.fl(x + v * 40, y) - 0.5) * 0.22 - n * 0.2, s = K.st(x + v * 17, y + v * 29); return d < 0 ? -1 : d < 0.07 ? (s > 0.45 ? 0 : -1) : d < 0.18 && s > 0.6 ? 2 : u * 0.4 + w * 0.7 + (K.big1(x, y, 12, 21) - 0.5) * 1.1 > 0.12 ? (s > 0.6 ? 3 : s < 0.2 ? 1 : 2) : s > 0.8 ? 3 : s < 0.14 ? 2 : s > 0.5 ? 5 : 4; }).get(0));
  }
  function cloud(S, x0, t0, q) {                                         // powder smoke that hangs between you. q.x: you have walked this far through it, and it closes behind you
    return function (g, ox, fy, t) { var u = t - t0, c, i, d, w, y, n = M.floor((1 - q.k) * 4.9); if (q.k <= 0.02) return; c = puff(G.beat() % 3, n); y = fy - 50 - u * 5; for (i = 0; i < PW; i += 2) { d = x0 - PW / 2 + i - q.x; w = 13 * M.max(0, 1 - M.abs(d) / 30); g.drawImage(c, i, 0, 2, PH, M.round(x0 - PW / 2 + i - ox + (d < 0 ? -w : w)), M.round(y + M.sin(i * 0.06 + t * 2) * 2 - w * 0.5), 2, PH); } };
  }
  function ring(x, y, r, sy) { var p = [], i, a; for (i = 0; i < 9; i++) { a = i / 9 * PI * 2; p.push(x + M.cos(a) * r, y + M.sin(a) * r * (sy || 0.86)); } return p; }
  function won(sc, res) { R.Sign.hit(sc, { by: 'p', k: 'S', real: null, big: 1 }); res.health(); }
  // close: your hood, as large as the picture, and something very small that takes its time
  function passing(S, z, C, D) {
    return function (g, h) {
      var u = z.u, y = M.round(h * 0.8), x = mix(214, -46, u), by = y - 191, t = real() - z.at, i, a, r, hx = 74; if (t < 0.05) { RC(g, C, 0, 0, 180, h); T.torn(g, D, ring(180, by + 20, 90), 9, 3); return; } T.page(g, h, D, 33); g.save(); g.translate(0, 0);
      for (i = 0; i < 6; i++) { r = 5 + i * 5; a = x + 14 + i * 15; if (a > 190) continue; ell(g, i & 1 ? PR.stone[4] : C, a, by, r * 0.45, r * 1.25, i < 3 ? 2 : 1); }      // the air closes behind it
      for (i = 0; i < 5; i++) T.seg(g, i & 1 ? PR.stone[4] : C, x + 18 + i * 4, by - 8 + i * 4, x + 60 + 30 * G.h(i, G.beat() % 3, 132), by - 8 + i * 4, 1);
      T.body(g, S, S.P, 5.4, hx, y + 12, { flip: false });
      if (x < 100) { r = cl((100 - x) / 26, 0, 1); T.torn(g, INK, ring(94, by + 1, 5.6 * r), 0.6, 5); T.torn(g, PR.bone[5], ring(94, by + 1, 3.4 * r), 0.6, 6); }      // a hole in the hood: one sees the morning through it
      if (x < 46) { r = cl((46 - x) / 40, 0, 1); for (i = 0; i < 9; i++) { a = PI + (i - 4) * 0.24; T.seg(g, i % 3 ? WOOD[4] : WOOD[2], 46 + M.cos(a) * 3, by + M.sin(a) * 6, 46 + M.cos(a) * (12 + 26 * r * G.h(i, 1, 133)), by + M.sin(a) * (10 + 22 * r) + r * r * 6, 2); } }      // and where it leaves, the cloth goes with it
      if (x > 100 || x < 44) { T.torn(g, C, [x - 8, by, x - 3, by - 5, x + 9, by - 5, x + 11, by, x + 9, by + 5, x - 3, by + 5], 0.4, 3); RC(g, D, x - 3, by - 3, 8, 1); }
      g.restore();
    };
  }
  function ell(g, c, x, y, rx, ry, w) { var i, a, x0, y0, x1, y1, n = 22; for (i = 0; i <= n; i++) { a = i / n * PI * 2; x1 = x + M.cos(a) * rx; y1 = y + M.sin(a) * ry; if (i) T.seg(g, c, x0, y0, x1, y1, w); x0 = x1; y0 = y1; } }
  // a crack in the glass of the screen itself, at its left edge
  function glass(y) { var t0 = real(); U.fx.push(function (g) { var t = real() - t0, i, j, a, x, z, X1, Z; if (t > 1.5) return true; if (t > 1.2 && M.floor(t * 30) & 1) return; for (i = 0; i < 8; i++) { a = (i - 3.5) * 0.34; x = 0; z = y; for (j = 0; j < 4; j++) { X1 = x + M.cos(a) * (5 + 8 * G.h(i, j, 134)); Z = z + M.sin(a) * (5 + 9 * G.h(i, j, 135)); B.seg(g, INK, x + 1, z + 1, X1 + 1, Z + 1, 1); B.seg(g, WHITE, x, z, X1, Z, 1); x = X1; z = Z; a += (G.h(i, j, 136) - 0.5) * 0.9; if (t < 0.03 * j) break; } } RC(g, WHITE, 0, y - 3, 3, 7); RC(g, INK, 0, y - 1, 2, 3); }); }
  var stills = 0;
  // After the first time it is short, and what his bullet finds is a thing of the room: the cloth (II), a window with you in it (III), one of his own strings (IV), a head in the stalls (V), your button (VI)
  var FINDS = [null, function (S) {
    var x = S.mid - 24 + 9 * (stills % 3), y = -104, t0 = S.st.clock, h = { n: 2, f: function (p) { var X = x - p.cx, Y = p.fy + y, i; T.torn(p.g, p.m[0], ring(X, Y, 7), 2.4, 3); T.torn(p.g, WHITE, ring(X, Y, 4.4), 1.6, 4); for (i = 0; i < 4; i++) RC(p.g, p.m[0], X - 7 + i * 4, Y + 6, 1, 4 + i * 3 % 7); } }; (S.o.holes = S.o.holes || []).push(h); if (S.o.holes.length > 4) S.o.holes.shift();
    S.fx.back.push(function (g, ox, fy, t) { var u = cl((t - t0) / 0.12, 0, 1), i, w; for (i = 0; i < 104 * u; i += 2) { w = 4 + i * 0.32; if (G.h(i, G.beat() % 3, 77) > 0.12) RC(g, WHITE, x + i * 0.62 - w / 2 - ox, fy + y + i, w, 2); } }); sfx('screen_cut', 1.4, 0.8); return [x, y];      // light falls in through it, from a day that is behind the picture
  }, function (S) {
    var w = L7.c.w3(S.o), l = L7.c.WIN, i, b = -1; for (i = 0; i < l.length; i++) if (!w.out[i] && w.lit > i && l[i][0] > S.P.x - 62 && l[i][0] < S.P.x + 24 && l[i][1] < -50 && (b < 0 || G.h(i, stills, 78) > 0.5)) b = i; if (b < 0) return [S.P.x - 30, -80];
    w.hit[b] = S.o.S.t; w.fall[b] = S.o.S.t + 0.06; sfx('glass_clink', 0.8, 1); T.bits(S, l[b][0] + 10, l[b][1] + 14, 9); R.Engine.co(function* () { yield 0.42; w.out[b] = 1; sfx('candle_out', 1.2, 0.6); }); return [l[b][0] + 10, l[b][1] + 14];      // the you in it falls over, and the light goes out
  }, function (S) {
    var w = S.o.c4 || {}, c = 1 + stills % 2; w.cut = w.cut || {}; w.cut[c] = 1; S.fx.undo = function () { delete w.cut[c]; }; sfx('string', 0.5, 1); sfx('ropecut', 1, 0.8); return [S.V.x - 7, -58];      // up, against the cross, and the arm that held the gun hangs down
  }, function (S) {
    var d = L7.state(S.o).d, t0 = S.st.clock, x = d ? d.x : 100, h = d ? d.held : false; if (d) { d.held = true; R.Engine.tween(d, 'duck', 1, 0.1, 'in'); S.fx.undo = function () { d.held = h; R.Engine.tween(d, 'duck', 0, 0.5); }; }
    S.fx.back.push(function (g, ox, fy, t) { var u = t - t0, X = x + 26 * u - ox, Y = fy - 98 - 70 * u + 170 * u * u, a = M.cos(u * 17); RC(g, INK, X - 9 * M.abs(a) - 1, Y - 1, 18 * M.abs(a) + 2, 4); RC(g, WHITE, X - 9 * M.abs(a), Y, 18 * M.abs(a), 2); RC(g, INK, X - 5, Y - 7, 10, 7); RC(g, WHITE, X - 4, Y - 2, 8, 1); }); sfx('stone', 1.6, 0.7); return [x, -100];      // somebody has come for the show. His hat stays in the air a little longer than he
  }, function (S, sc) { var i = stills % 3, h = U.shoot(U.kindAt(sc, i) || W.KS[i], i); U.jolt = real() + 0.2; sfx('door_burst', 1.6, 0.6); return { on: h }; }];
  var DEEDS = [null, ['dash', 'slash2'], ['leap', 'strike'], ['dash', 'spincut'], ['leap', 'aerial'], ['sprint', 'bigboot']];
  function* brief(S, sc, res) {
    calm(sc); stills++; yield* scene(S, sc, undefined, function* () {
      var k = S.kit, P = S.P, V = S.V, q = { out: 4, off: false, up: true }, d = DEEDS[sc.i], p, f, x, y, at; S.st.top = 'p'; V.flip = true; P.flip = false; T.hand(S, V, q); k.play(P, 'lf_still'); k.play(V, 'lf_gun', 0.9, 1, 2); p = T.pt(V, 16); x = V.x - 26; k.cam.zf = sc.i === 5 ? 1 : sc.i === 3 ? 1.4 : 1.12; k.cam.hold = sc.i === 3 ? V.x - 18 : S.mid; k.cam.fast = 14;
      f = FINDS[sc.i](S, sc); T.crack(S, { bang: bang }, x, -23, f.on ? P.x : f[0], f.on ? 0 : f[1]); p = T.seen(S, x, -23); at = f.on || T.seen(S, f[0], f[1]); streak(p[0], p[1], at[0], at[1]); sfx('silence', 1, 0.7); yield 0.24; k.play(V, sc.i === 3 ? 'sway' : 'lf_up', 0.2, 0, 1); yield 0.12;      // it was not for you. He looks where it went
      k.cam.zf = 1.4; k.cam.hold = (P.x + V.x) / 2 + 6; k.play(P, d[0], 0.12); P.trail = 0.3; if (d[0] === 'leap') { k.hop(P, V.x - 34, 26, 0.24); yield 0.17; } else { k.go(P, V.x - 33, 0.14, k.eIn); yield 0.08; } k.cut(P, d[1], 0.07); yield 0.07; k.halt(P); P.y = 0; P.trail = 0;
      won(sc, res); hushed(false); q.off = true; if (S.fx.undo) S.fx.undo(); p = T.pt(V, 16); x = p.x; y = p.y; V.white = 50; k.hold(0.09); k.shake(4); k.kick(6, 2); k.spark(x, y, 14, -PI / 2, 2.6, 260, 23, 22); k.blood(V.x, -28, 7, -0.35); sfx('cut_big', 0.8); yield 0.05; k.cam.zf = 1.05; k.play(V, sc.i === 3 ? 'swept' : 'launch', 0.3); k.hop(V, cl(V.x + 44, 60, 160), sc.i === 4 ? 30 : 16, 0.36); V.land = 'land'; yield 0.38; T.thud(S, V.x, 0.5); yield 0.06;
    });
  }
  LF.still = function* (S, sc, res) {
    if (FINDS[sc.i] && seen('still')) { yield* brief(S, sc, res); return; }
    var big = !stills++, n = big ? 0 : 1 + stills % 3; calm(sc); yield* scene(S, sc, undefined, function* () {
      var k = S.kit, P = S.P, V = S.V, C = T.against(S), D = T.paper(S), q = { out: 4, off: false, up: true }, z = { u: 0 }, c = { k: 1, x: -99 }, p, x, y, j, t0, gone = { on: 0 }; S.st.top = 'p'; U.lit = true; V.flip = true; P.flip = false; T.hand(S, V, q); k.play(P, 'lf_still'); k.play(V, 'lf_gun', 0.9, 1, 2); p = T.pt(V, 16); x = V.x - 26; y = -23;
      T.crack(S, { bang: bang }, x, y, P.x - 130, y - 1); sfx('silence', 1, 1); t0 = S.st.clock; yield 0.04;
      if (big) { z.at = real(); T.picture(S, passing(S, z, C, D)); hushed(true); yield* go(0.34, function (u) { z.u = 0.44 * out(u); }); sfx('hunt_heart', 0.7, 1); yield* go(0.5, function (u) { z.u = 0.44 + 0.13 * u; }); sfx('gust', 1.7, 0.6); yield* go(0.16, function (u) { z.u = 0.57 + 0.43 * u * u; }); T.live(S); glass(mix(W.ui.layout().top, W.ui.layout().y, 0.62)); sfx('glass_clink', 1.2, 0.8); }
      else if (n === 2) { glass(mix(W.ui.layout().top, W.ui.layout().y, 0.62)); sfx('glass_clink', 1.2, 0.8); }
      else { T.bits(S, P.x - 6, -24, 9); k.go(P, P.x + 0.01, 0.1); }
      S.fx.front.push(cloud(S, (P.x + V.x) / 2 + 4, t0, c)); k.cam.zf = 1.35; k.cam.hold = (P.x + V.x) / 2 + 6; k.cam.fast = 12;
      if (big) { yield 0.3; k.play(V, 'lf_look', 0.4, 0, 1); yield 0.2; k.play(P, 'lf_walk'); P.haste = 0.9; k.go(P, V.x - 38, 0.8, k.eLin); for (j = 0; j < 4; j++) { yield* go(0.2, function () { c.x = P.x; }); sfx('step', 0.75, 0.9); if (j > 0) { sfx('tick', 1.7, 0.9); q.up = !q.up; } } k.play(V, 'lf_gun', 0.2, 0, 0); hushed(true); k.play(P, 'tell_S', 0.16, 1, 3); yield 0.2; }      // it is empty. He pulls the trigger all the same
      else if (n === 1) { yield 0.16; k.play(V, 'lf_look', 0.3, 0, 1); yield 0.2; k.play(P, 'dash', 0.14); P.trail = 0.3; k.go(P, V.x - 34, 0.14, k.eIn); yield* go(0.14, function () { c.x = P.x; }); }
      else if (n === 2) { yield 0.2; k.play(P, 'leap', 0.12); k.hop(P, V.x - 36, 26, 0.3); yield* go(0.22, function () { c.x = P.x; }); }
      else { yield 0.16; k.play(V, 'lf_up', 0.3, 0, 1); k.play(P, 'iaidraw', 0.2, 0, 1); yield 0.3; }
      // the cut. The very small gun is in two pieces
      if (n === 3) { k.play(P, 'iaidraw', 0.3, 3, 4); P.trail = 0.2; k.go(P, V.x + 30, 0.06, k.eLin); yield 0.06; } else { k.cut(P, n === 2 ? 'strike' : 'slash2', 0.07); yield 0.07; P.y = 0; }
      won(sc, res); hushed(false); q.off = true; gone.on = S.st.clock; p = T.pt(V, 16); x = p.x; y = p.y; S.fx.front.push(function (g, ox, fy, t) { var u = t - gone.on, i; if (u > 0.9) return; for (i = 0; i < 2; i++) { var X1 = x + (i ? 34 : -16) * u - ox, Y = fy + M.min(-1, y - 90 * u + 170 * u * u + i * 4); if (M.floor(u * 22 + i) & 1) { RC(g, INK, X1 - 3, Y - 2, 7, 4); RC(g, WHITE, X1 - 2, Y - 1, 3, 1); } else { RC(g, INK, X1 - 2, Y - 3, 4, 7); RC(g, WHITE, X1 - 1, Y - 2, 1, 3); } } });
      V.white = 50; k.hold(big ? 0.16 : 0.09); k.shake(big ? 7 : 4); k.kick(6, 2); k.spark(x, y, 14, -PI / 2, 2.6, 260, 23, 22); k.blood(V.x, -28, 9, -0.35); sfx('cut_big', 0.8); if (big) sfx('deathblow', 0.9); k.cam.zf = 1.05; k.play(V, n === 3 ? 'gutted' : 'launch', 0.3); k.hop(V, cl(V.x + (n === 3 ? 6 : 46), 60, 162), n === 3 ? 0 : big ? 30 : 18, 0.4); V.land = 'land'; R.Engine.tween(c, 'k', 0, 0.5, 'in'); yield 0.44; T.thud(S, V.x, big ? 0.9 : 0.5); yield big ? 0.3 : 0.1;
    });
  };

  // ================================================================ room VI. The three buttons are three pieces of paper, and paper can be thrown
  var quick0 = LF.quick, yours0 = LF.yours, his0 = LF.his, nq = 0, ny = 0, nh = 0;
  function D6(S) { return L7.state(S.o).d || {}; }
  function at(S, a, y) { var p = T.seen(S, a.x, y === undefined ? -26 : y); return [p[0], p[1] + 16]; }
  // it leaves its place, hits (hit() is called then), and falls back into it. to: [x, y] on the screen
  function* slap(sc, k, to, lead, hit) {
    var a = U.place(sc, k), q = { x: a.x, y: a.y, r: 0, s: 1, f: 1 }, d = to[0] >= a.x ? 1 : -1; U.loose = U.loose || {}; U.loose[k] = q; sfx('whoosh_s', 1.2, 0.8);
    yield* go(lead, function (u) { u = u * u; q.x = mix(a.x, to[0], u); q.y = mix(a.y, to[1], u); q.r = d * 6.2 * u; q.s = 1 + 0.15 * u; }); hit(); sfx('kick', 0.8); sfx('stone', 1.6, 0.6); U.jolt = real() + 0.1; q.s = 1.25; q.r = d * 0.25;
    return function* (sec) { var x = q.x, y = q.y; yield* go(sec, function (u) { q.x = mix(x, a.x, u); q.y = mix(y, a.y, u * u) - M.sin(u * PI) * 26 * (1 - u); q.r = d * (0.25 + (2 * PI - 0.25) * u); q.s = mix(1.25, 1, u); }); U.loose[k] = null; sfx('type', 0.7, 0.8); U.jolt = real() + 0.06; };
  }
  LF.quick = function* (S, sc, res) {
    var k = S.kit, P = S.P, V = S.V, n, d, back, t, x; if (sc.i !== 5 || !L7.rooms[6].q) { yield* quick0(S, sc, res); return; } if (sc.F.cuts * 3 <= sc.F.all && !sc.tricked && !sc.F.over && res.k) { sc.tricked = true; yield* trick(S, sc, res, sc.pressed); return; } n = nq++ % 4; d = D6(S);
    function hurt(v) { S.st.top = 'p'; res.health(); V.white = 50; k.hold(0.07); k.shake(4); k.kick(6, 2); k.blood(V.x, -28, 6, -0.35); k.spark(V.x - 4, -30, 12, -0.3, 1.6, 260, 23, 21); sfx('hit', 0.9); k.play(V, 'stagger', 0.4); k.go(V, V.x + v, 0.32, k.eOut); V.skid = 0.3; }
    if (n === 0) { k.play(P, 'heave', 0.2); back = yield* slap(sc, res.k, at(S, V), 0.13, function () { hurt(40); }); yield* back(0.3); k.play(P, 'idle', 0); yield 0.06; }                       // the button itself
    else if (n === 2) {                                                  // your thumb, from above
      d.held = true; x = V.x - 4; t = d.thumb = { x: x - 30, y: -150, sx: 0.5, sy: 0.9, r: -0.5 }; k.play(P, 'regard', 0.2, 0, 1); sfx('whoosh_s', 0.7, 0.8); yield* go(0.1, function (u) { t.y = mix(-150, -12, u * u); t.r = -0.5 + 0.1 * u; }); yield* go(0.05, function (u) { t.r = -0.4 + 0.75 * u; t.x = x - 30 + 14 * u; });
      hurt(54); sfx('door_burst', 1.4, 0.7); yield 0.14; yield* go(0.24, function (u) { t.y = mix(-12, -220, u * u); }); d.thumb = null; d.held = false; k.play(P, 'idle', 0); yield 0.06;
    } else if (n === 3) {                                                // one cut, and the paper he stands before opens
      var z = { u: 0, x: 0 }; k.play(P, 'dash', 0.1); k.go(P, V.x - 32, 0.1, k.eIn); yield 0.08; k.cut(P, 'slash2', 0.06); yield 0.06; z.x = V.x; S.st.behind = function (g, ox, fy) { gash(g, z, ox, fy); }; hurt(34); sfx('guard_break', 0.9); sfx('screen_cut', 1.1, 0.7); yield* go(0.09, function (u) { z.u = u; }); yield 0.2; yield* go(0.2, function (u) { z.u = 1 - u; }); S.st.behind = null; k.play(P, 'idle', 0); yield 0.04;
    } else yield* quick0(S, sc, res);
  };
  function gash(g, z, ox, fy) { var i, v, w, l = [], x, y, n = 18; if (z.u < 0.03) return; for (i = 0; i <= 2 * n; i++) { v = (i > n ? 2 * n - i : i) / n; w = (i > n ? 1 : -1) * 12 * z.u * M.sin(PI * v) * (0.6 + 0.7 * G.h(i, 1, 141)); x = z.x - ox - 52 + 104 * v; y = fy + 4 - 96 * v; l.push(x + w * 0.7, y + w * 0.7); } T.fill(g, PR.bone[3], l.map(function (q) { return q + 2; })); T.fill(g, INK, l); }

  LF.his = function* (S, sc, res) {
    var n, right, back, i = sc.pressed; if (sc.i !== 5 || !L7.rooms[6].q || !res.real || (n = nh++ % 3) === 1) { yield* his0(S, sc, res); return; } right = W.ANSWER[res.real];
    // the one you should have pressed jumps out of its place and tells you so
    yield* scene(S, sc, i, function* () {
      var k = S.kit, P = S.P, V = S.V, d = D6(S), hx, q = { x: 0, y: 0, u: 0 }, a = U.place(sc, right); S.st.top = 'r'; k.cam.zf = 1.2; k.cam.hold = (P.x + V.x) / 2; if (res.k) k.play(P, { S: 'tell_S', G: 'guard', F: 'tell_F' }[res.k], 0.2, 0, 2); k.play(V, 'lf_flick', 0.24, 0, 0); hx = W.ui.layout().bottom + 30;
      U.fx.push(function (g) { if (q.u < 0) return true; point(g, a.x, mix(hx, a.y + 22, q.u) + q.y); }); yield* go(0.14, function (u) { q.u = out(u); }); yield 0.1; k.play(V, 'lf_flick', 0.3, 1, 2); sfx('tick', 0.7);      // his finger, from below, flicks it up
      back = yield* slap(sc, right, at(S, P, -20), 0.12, function () { S.st.top = 'r'; res.health(); k.hold(0.11); k.shake(6); k.kick(-7, 3); P.white = 40; k.blood(P.x, -20, 7, PI + 0.3); sfx('hit', 0.7); });
      yield 0.03; k.cam.zf = 1; d.hy = 6; T.fly(S, P, -1, 44, 26, 0.4, 'flung', 'tumble'); R.Engine.tween(q, 'u', 0, 0.2, 'in'); yield* back(0.36); q.u = -1; T.thud(S, P.x, 0.7); k.play(V, 'lf_bow', 0.4, 0, 2); yield 0.34; k.play(P, 'rise', 0.24); yield 0.2;
    });
  };
  var FNG = null;
  function point(g, x, y) { if (!FNG) FNG = L7.rooms[6].q.fingerA; var c = FNG[G.beat() % 3]; g.save(); g.translate(M.round(x), M.round(y)); g.scale(1, -1); g.drawImage(c, -18, -218); g.restore(); }

  LF.yours = function* (S, sc, res) {
    var i = sc.pressed, F = sc.F, n; if (sc.i !== 5 || !L7.rooms[6].q || res.b.gun || !res.k) { yield* yours0(S, sc, res); return; }
    if (F.cuts * 2 <= F.all && !sc.tricked && !F.over) { sc.tricked = true; yield* trick(S, sc, res, i); return; } n = ny++ % 3; if (n === 1 || F.over && n !== 0) yield* yours0(S, sc, res); else if (n === 0) yield* below(S, sc, res, i); else yield* three(S, sc, res, i);
  };
  // You throw him out of the picture, down on to your own three buttons
  function* below(S, sc, res, i) {
    yield* scene(S, sc, i, function* () {
      var k = S.kit, P = S.P, V = S.V, z = { x: 0, y: 0, r: 0, on: 0 }, a = U.place(sc, res.k), p, ks = ['S', 'G', 'F'], b = {}, D = 1.45; S.st.top = 'p'; k.cam.zf = 1.35; k.cam.hold = (P.x + V.x) / 2 + 4; k.play(V, { S: 'tell_S', G: 'guard', F: 'tell_F' }[res.real], 0.14, 0, 2); k.play(P, 'dash', 0.12); k.go(P, V.x - 32, 0.12, k.eIn); yield 0.11; k.cut(P, 'heave', 0.08); yield 0.08;
      res.health(); V.white = 40; k.hold(0.1); k.shake(5); k.blood(V.x, -26, 6, -0.6); sfx('shove', 0.8); sfx('hit', 0.9); yield 0.04; p = at(S, V, 0); z.x = p[0]; z.y = p[1]; z.on = 1; V.hidden = true; k.play(V, 'flung'); k.cam.zf = 1;
      U.fx.push(function (g) { if (z.on < 0) return true; if (z.on) T.body(g, S, V, D, z.x, z.y, { flip: true, rot: z.r }); }); p = [z.x, z.y]; sfx('whoosh_s', 0.7); k.play(P, 'land', 0.3);
      yield* go(0.34, function (u) { z.x = mix(p[0], a.x, u); z.y = mix(p[1], a.y + 34, u * u) - M.sin(u * PI) * 66; z.r = 7.4 * u; });
      U.loose = {}; ks.forEach(function (q, j) { b[q] = U.place(sc, q); U.loose[q] = { x: b[q].x, y: b[q].y, r: 0, s: 1 }; }); z.r = PI / 2 * 0.1; k.play(V, 'slam', 0.3, 1, 4); z.r = 0; z.y = a.y + 14; sfx('slam', 0.7); sfx('door_burst', 1.2, 0.8); sfx('type', 0.5); U.jolt = real() + 0.35; try { R.Engine.buzz([40]); } catch (e) { /* no motor */ }
      yield* go(0.26, function (u) { ks.forEach(function (q) { var o = U.loose[q], d = q === res.k ? 0 : b[q].x > a.x ? 1 : -1; o.x = b[q].x + d * 13 * out(u); o.y = b[q].y + (d ? -M.sin(u * PI) * 26 + 5 * u : 7 * M.sin(u * PI / 2)); o.r = d ? d * (0.3 * out(u) + 0.12 * M.sin(u * 9) * (1 - u)) : -0.05 * u; }); });      // two of them jump off their places
      yield 0.26; k.play(V, 'stagger', 0.3); z.y -= 6; yield 0.12; k.play(V, 'leap', 0.1); p = [z.x, z.y]; a = at(S, { x: S.mid + 34 }, 0); sfx('leap', 1.2); yield* go(0.26, function (u) { z.x = mix(p[0], a[0], u); z.y = mix(p[1], a[1], u) - M.sin(u * PI) * 40; ks.forEach(function (q) { var o = U.loose[q]; o.x += (b[q].x - o.x) * u; o.y += (b[q].y - o.y) * u; o.r *= 1 - u; }); });
      z.on = -1; U.loose = null; sfx('type', 0.8); V.hidden = false; V.x = V.px = S.mid + 34; k.play(V, 'crouchland', 0.2, 1, 3); T.thud(S, V.x, 0.4); yield 0.16;
    });
  }
  // All three of them, one after the other, as they lie there
  function* three(S, sc, res, i) {
    yield* scene(S, sc, i, function* () {
      var k = S.kit, P = S.P, V = S.V, ks = [0, 1, 2].map(function (j) { return sc.F.order[j]; }).filter(function (q) { return q !== res.k; }).concat([res.k]), j = 0, back; S.st.top = 'p'; k.cam.zf = 1.15; k.cam.hold = (P.x + V.x) / 2 + 4; k.play(V, { S: 'tell_S', G: 'guard', F: 'tell_F' }[res.real], 0.14, 0, 2); k.play(P, 'overback', 0.14, 0, 1); yield 0.12;
      for (j = 0; j < 3; j++) { k.play(P, j & 1 ? 'pommel' : 'heave', 0.16); back = yield* slap(sc, ks[j], at(S, V, j === 2 ? -30 : -20 - j * 12), 0.1, function () { if (j === 2) { res.health(); k.hold(0.12); k.shake(7); } else k.shake(3); V.white = 30; k.blood(V.x, -26, 3 + j * 2, -0.4); sfx('hit', 1 - j * 0.12); }); if (j < 2) { k.play(V, j ? 'twisted' : 'sway', 0.12, 0, 1); k.go(V, V.x + 5, 0.08, k.eOut); falling(back(0.34)); yield 0.05; } }
      k.play(V, 'launch', 0.3); k.hop(V, cl(V.x + 48, 60, 158), 34, 0.44); k.cam.zf = 1; yield* back(0.36); yield 0.1; T.thud(S, V.x, 0.9); k.play(V, 'slam', 0.2, 2, 4); yield 0.24; k.play(V, 'rise', 0.24); yield 0.2;
    });
  }
  function falling(gen) { U.fx.push(function () { var r = gen.next(); return !!r.done; }); }      // one that finds its way back by itself

  // ---------------------------------------------------------------- once: you play it with him. He is under one of the three, and the end of his thread looks out
  function* trick(S, sc, res, i) {
    var again = seen('trick'), t0 = sc.taps; yield* scene(S, sc, i, function* () {
      var k = S.kit, P = S.P, V = S.V, d = D6(S), Q = L7.rooms[6].q, C, ord = sc.F.order.slice(), c = {}, z = { thumb: 0, tx: 90, ty: 0, tap: 0, him: 1, tr: 0, up: 0, sm: 0, hold: 0 }, th, x0, SW, j, a, b, sp = again && sc.taps > t0 ? 0.7 : 1; S.st.top = 'p'; d.held = true;
      // he sees your thumb coming, and there is nowhere to go
      k.play(V, 'regard', 0.2, 0, 1); k.play(P, 'lf_still', 0.2); th = d.thumb = { x: V.x, y: -260, sx: 0.8, sy: 1, r: 0.05 }; hushed(true); sfx('hunt_step', 0.5); yield* go(0.24, function (u) { th.y = mix(-260, -58, out(u)); }); k.play(V, 'low', 0.1); yield 0.1; sfx('curtain', 0.6); sfx('whoosh_s', 0.6);
      d.turn = 1; d.from = d.sign; yield 0.1; d.thumb = null; d.held = false;
      ord.forEach(function (q, j) { c[q] = { x: 32 + j * 58, y: 0, f: q === res.k ? 0 : 1, z: 0 }; }); C = res.k;
      T.picture(S, function (g, h) { table(g, h, S, sc, c, ord, z, C, Q); }); sfx('land', 0.6); k.shake(3); yield 0.2;
      yield* go(0.16, function (u) { ord.forEach(function (q) { if (q !== C) c[q].f = 1 - u; }); }); sfx('type', 0.6); z.hold = 1; yield 0.14;
      SW = [[0, 1], [0, 2], [1, 2]]; for (j = 0; j < 3; j++) { a = ord[SW[j][0]]; b = ord[SW[j][1]]; x0 = [c[a].x, c[b].x]; sfx('curtain', 1.3 + j * 0.15, 0.7); yield* go((0.26 - j * 0.03) * sp, function (u) { u = W.ease(u); c[a].x = mix(x0[0], x0[1], u); c[b].x = mix(x0[1], x0[0], u); c[a].y = -M.sin(u * PI) * 24; c[b].y = M.sin(u * PI) * 20; c[a].z = 1; c[b].z = -1; }); c[a].y = c[b].y = c[a].z = c[b].z = 0; ord[SW[j][0]] = b; ord[SW[j][1]] = a; yield 0.02; }
      z.hold = 0; sfx('silence', 1, 1); yield 0.14 * sp; x0 = c[C].x; z.tx = 90; z.thumb = 1; yield* go(0.22, function (u) { z.tx = mix(90, x0, W.ease(u)); z.ty = mix(-60, -14, out(u)); }); for (j = 0; j < 2; j++) { sfx('tick', 0.8); yield* go(0.09, function (u) { z.ty = -14 + 14 * M.sin(u * PI); }); }      // this one
      sfx('string', 1.2); yield* go(0.14, function (u) { c[C].f = u; z.ty = -14 - 60 * u; }); z.up = 1; sfx('eye_open', 1); yield 0.36 * sp;      // he lies on it, tied up, and looks at you
      yield* go(0.08, function (u) { z.ty = mix(-74, 16, u * u); }); z.sm = 1; res.health(); hushed(false); bangs(k); yield 0.24; z.ink = 1; yield* go(0.22, function (u) { z.ty = mix(16, -150, u * u); }); yield 0.16; T.live(S);
      d.turn = 0; k.cam.zf = 1; k.cam.hold = S.mid; k.play(P, 'land', 0.2); V.x = V.px = S.mid + 34; k.play(V, 'slam', 0.2, 3, 4); V.y = 0; T.thud(S, V.x, 0.8); sfx('stone', 0.8); yield 0.2; k.play(V, 'rise', 0.24); yield 0.18;
    });
  }
  function bangs(k) { k.hold(0.14); k.shake(9); k.kick(0, 10); sfx('slam', 0.45); sfx('final_blow', 0.8); sfx('deathblow', 0.8, 0.7); U.jolt = real() + 0.3; try { R.Engine.buzz([70]); } catch (e) { /* no motor */ } }
  function table(g, h, S, sc, c, ord, z, C, Q) {
    var y = M.round(h * 0.5), w = 54, hh = 92, q, i, t = S.st.clock, n; T.page(g, h, z.sm && !z.ink ? BONE : INK, 51); if (z.sm && !z.ink) for (i = 0; i < 26; i++) { n = i * 2.4; T.brush(g, INK, c[C].x + M.cos(n) * 34, y + M.sin(n) * 40, c[C].x + M.cos(n) * (90 + 60 * G.h(i, 1, 151)), y + M.sin(n) * (100 + 60 * G.h(i, 2, 151)), 9, true, i); }
    ord.slice().sort(function (a, b) { return c[a].z - c[b].z; }).forEach(function (k) {
      q = c[k]; var u = M.abs(2 * q.f - 1), W2 = M.round(w * u), x = M.round(q.x), Y = y + M.round(q.y), l = 0, a; 
      if (k === C && q.f < 0.5) for (i = 0; i < 40; i++) { a = i / 40; RC(g, RED[i % 5 ? 4 : 3], x + 17 + M.sin(a * 9 + t * 5) * 4 * a, Y + hh / 2 - 4 + a * 26, 4 - (a > 0.7 ? 2 : 0), 1); }      // the end of his thread
      if (z.hold) l = 1; if (W2 < 4) return; RC(g, INK, x - W2 / 2 - 3, Y - hh / 2 - 3, W2 + 6, hh + 6); K.paper(g, x - (W2 >> 1), Y - hh / 2, W2, hh, 70 + 'SGF'.indexOf(k), { kind: q.f < 0.5 ? 3 : 0, deep: 3 });
      if (q.f < 0.5) { if (u > 0.4) { for (i = -8; i < 9; i += 4) { T.seg(g, K.DUST, x + i * 3 * u, Y - 40, x + i * 3 * u, Y + 40, 1); T.seg(g, K.DUST, x - 24 * u, Y + i * 5, x + 24 * u, Y + i * 5, 1); } } if (l) thumbs(g, Q, x - 13, Y + 32); return; }
      if (u > 0.5) K.sign(g, k, x - 20, Y - 40, 40, k === C && z.up ? PR.bone[3] : INK); if (k !== C || u < 0.5) return;
      if (z.sm && !z.ink) return; if (z.ink) { T.body(g, S, S.V, 1.8, x + 9, Y + 34, { flip: true, tone: INK, rot: 0.1 }); for (i = 0; i < 12; i++) { a = i * 0.55; T.seg(g, INK, x + M.cos(a) * 20, Y + 6 + M.sin(a) * 30, x + M.cos(a) * (25 + 8 * G.h(i, 3, 151)), Y + 6 + M.sin(a) * (37 + 8 * G.h(i, 4, 151)), 3); } return; }
      T.body(g, S, S.V, 1.7, x + 9, Y + 34, { flip: true }); for (l = 0; l < 4; l++) for (i = -13; i < 14; i++) RC(g, RED[(i + l) % 5 ? 4 : 3], x + i, Y - 6 + l * 9 + i * 0.35 * (l & 1 ? 1 : -1), 1, 3);
    });
    if (z.thumb) { i = Q.thumb[G.beat() % 3]; g.drawImage(i, 0, 0, 92, 270, M.round(z.tx - 37), M.round(y + z.ty - 218), 74, 218); }
  }
  function thumbs(g, Q, x, y) { g.save(); g.translate(M.round(x), M.round(y)); g.rotate(-0.12); g.scale(0.46, -0.46); g.drawImage(Q.thumb[G.beat() % 3], 0, 130, 92, 140, -46, -140, 92, 140); g.restore(); }      // a thumb on the lower end of each, from below
})(globalThis.RIVAL = globalThis.RIVAL || {});
