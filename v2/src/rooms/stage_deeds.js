// SHOW ME MY RIVAL 2.0 - the end of the Stage: his last bow, to nobody, and what you do with it. Coroutines on the stage S (_fort.js, F.on). Needs R.StageKit (stage_yours.js).
//   kneel    he bows to the empty seats and stays down. You are the only one who sees it
//   break    red.    you let go of the rope. The curtain comes down on him. A hand comes out under the hem and looks for the hat
//   letup    gold.   you clap, alone. He takes off the hat, there is nothing special under it, and he does not know where to put it
//   betray   violet. you clap until he bows low. Then the blade. His shadow on the wall does not know it yet, and goes on bowing
// Q = S.sd: what is drawn besides the two bodies, for as long as this fight is on the stage
(function (R) {
  'use strict';
  var T = R.StageKit = R.StageKit || {};                              // filled by stage_yours.js, which is loaded after this file
  var M = Math, F = R.Fort, H = F.H, K = R.Grit.kit, G = R.Rig7, V7 = G.POSE.rival, ST = R.Grit.stain, INK = K.INK, BO = K.P.bone, sfx = H.sfx, P7 = G.POSE.player;
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function rect(g, c, x, y, w, h) { T.rect(g, c, x, y, w, h); }
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  function cam(S, z, x, f) { var c = S.st.cam; S.P.free = S.V.free = true; c.zf = z; c.hold = x; c.fast = f || 4; }
  function cut(S, z, x) { var c = S.st.cam; S.P.free = S.V.free = true; c.zf = z; c.zt = H.cl(1 + (z - 1) * 1.5, 1, 2); c.hold = c.foc = x; c.look = 0; c.punch = 0; c.fast = 4; }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }

  // ================================================================ poses
  // he: down on one knee under the bow, the hat swept to the floor; the head comes up to listen; he stands and has a hat in his hands; the bow falls apart
  var HO = [1, 1, 0, -30], KN = { h: [-5, 7.4], n: [5.4, 13.8], b: -1.3, f: [8, 0], g: [-13, 0], k: [1, 1], a: [-15, 13], s: 192, e: 1, o: [13, 5], of: 1, u: HO, r: -44 };
  clip('sd_down', [420, 1500, 1500], { loop: true, loopFrom: 1, fast: 0.3 }, [KN, KN, mix(KN, { n: [5.2, 14.3], b: -1.1, r: -41 })]);
  clip('sd_hear', [240, 900, 900], { loop: true, loopFrom: 1, fast: 0.2 }, [mix(KN, { n: [3, 16], r: -20 }), mix(KN, { h: [-4.6, 8], n: [1.4, 18.6], b: -0.2, r: 8 }), mix(KN, { h: [-4.6, 8], n: [1.2, 18.9], b: -0.2, r: 10 })]);
  var SB = { h: [0, 15.6], n: [1, 26.4], b: -0.4, f: [5, 0], g: [-4, 0], a: [-6, 14], s: 250, e: 1, o: [9, 20], of: 1, fg: 1, u: [1, 1, 0, 0], r: -14 };
  clip('sd_held', [260, 900], { loop: true, loopFrom: 1, fast: 0.24 }, [mix(SB, { o: [13, 22], r: 0 }), mix(SB, { o: [17, 24], oe: 1, r: -6 })]);              // he holds it out, to anybody
  clip('sd_look', [700, 700], { loop: true, fast: 0.24 }, [mix(SB, { o: [7, 19], r: -30 }), mix(SB, { o: [7, 19.6], u: [1, 1, 0, 24], r: -24 })]);
  clip('sd_nod', [260, 420, 900], { fast: 0.24 }, [mix(SB, { o: [7, 21], r: -20 }), mix(SB, { h: [-1.6, 15], n: [3.4, 23], b: -1, o: [6, 17], r: -46 }), mix(SB, { h: [-1.4, 15], n: [3, 23.4], b: -1, o: [6, 17], r: -42 })]);
  clip('sd_fall', [160, 220, 900], { fast: 0.1 }, [{ h: [-4, 9], n: [7, 13], b: -1.4, f: [6, 0], g: [-10, 0], k: [1, 1], a: [2, 4], s: 190, o: [13, 3], of: 1, fg: 1, u: [1, 0, 0, 0], r: -60 }, { h: [-7, 4], n: [6, 5], b: -0.8, f: [-14, 0], g: [-18, 1], a: [9, 1], s: 176, o: [16, 1], of: 1, fg: 1, u: [1, 0, 1, 0], r: -80 }, { h: [-8, 2.6], n: [5, 2.8], b: -0.2, f: [-21, 0], g: [-19, 1.4], a: [3, 1], s: 180, o: [17, 1], of: 1, fg: 1, u: [1, 0, 1, 0], r: -84 }]);
  // you: two empty hands, apart and together; a hand on the rope; it lets go; the hood goes down
  var ME = { h: [0, 10.8], n: [0.6, 19.4], b: -0.2, f: [4, 0], g: [-4, 0], l: 0, in: 2, s: 205 };
  clip('sd_ready', [700, 700], { loop: true, fast: 0.2 }, null, [mix(ME, { a: [6, 13.4], o: [8, 15.4], of: 1, fg: 1, r: -4 }), mix(ME, { a: [6, 13], o: [8, 15], of: 1, fg: 1, n: [0.6, 19.2], r: -5 })]);
  clip('sd_clap', [110, 90, 240], { fast: 0.03 }, null, [mix(ME, { a: [8, 9.6], o: [7.4, 20], of: 1, fg: 1, n: [-0.4, 19.6], r: 2 }), mix(ME, { a: [10, 14.4], o: [10.4, 15.6], of: 1, fg: 1, r: -3 }), mix(ME, { a: [9.4, 14], o: [9.8, 15.4], of: 1, fg: 1, r: -6 })]);
  clip('sd_rope', [240, 900], { loop: true, loopFrom: 1, fast: 0.14 }, null, [mix(ME, { a: [-5, 10], o: [8, 20], of: 1, fg: 1, r: 6 }), mix(ME, { a: [-6, 9], o: [9, 25], of: 1, fg: 1, r: 12 })]);
  clip('sd_loose', [140, 900], { loop: true, loopFrom: 1, fast: 0.08 }, null, [mix(ME, { a: [-6, 9], o: [12, 24], of: 1, fg: 1, r: 14 }), mix(ME, { a: [-5, 8.4], o: [12, 20], of: 1, fg: 1, b: 0.4, r: 8 })]);

  // ================================================================ what hangs on the stage
  function hang(S) {
    var st = S.st, Q = S.sd;
    if (!Q) Q = S.sd = { rope: null, sway: 0, cy: -400, on: false, hump: 0, stir: 0, hand: 0, hx: 0, grip: 0, hat: null, red: 0, me: false, t: 0 };
    function mine() { return S.sd === Q && R.Scenes.nfight.stage === S; }
    st.behind = function (g, ox, fy, t) { if (mine()) giant(S, Q, g, ox, fy); if (mine() && Q.rope !== null) T.rope(g, Q.rope - ox, fy - 270, fy - (Q.up || 14), Q.sway, S.st.clock); };
    st.front = function (g, ox, fy) { if (mine()) front(S, Q, g, ox, fy); };
    st.each = function (dt) { if (!mine()) return; Q.t += dt; if (Q.sh) S.kit.step(Q.sh, dt); };
    return Q;
  }
  function front(S, Q, g, ox, fy) {
    var x = S.V.x - ox, d = Q.d || 1, y;
    if (Q.on) {
      y = fy + 9 + Q.cy; drape(S, Q, g, ox, y, 0); if (Q.red > 2) { g.save(); K.torn(g, x, fy - 4, Q.red); g.clip(); drape(S, Q, g, ox, y, 1); g.restore(); }
      if (Q.hand > 0) hand(g, x - d * (17 + Q.hx), fy + 11, d, Q);
    }
    if (Q.me) { S.P.hidden = false; S.kit.drawActor(g, S.P, fy + 9, false); S.P.hidden = true; }
    if (Q.hat) T.hat(g, Q.hat.x - ox, fy + Q.hat.y, -d, Q.hat.a, S.st.clock);
  }
  // the curtain, and under it the shape of somebody on his knees
  function drape(S, Q, g, ox, y, hue) {
    var v = M.floor(Q.t * 3) % 3, cv = T.sheets().cur[v].get(hue), m = K.HUES[hue], w = cv.width, h0 = cv.height, x = S.V.x - ox, i, u, r, k, n, a; g.drawImage(cv, M.round(x - w / 2), M.round(y - h0)); if (y - h0 > 0) rect(g, INK, 0, 0, 180, y - h0 + 1);
    if (Q.hump <= 0) return; n = M.round(30 * Q.hump); r = Q.stir ? M.sin(Q.t * 9) * 2.4 * Q.stir : 0;      // folds that go over him instead of down
    for (i = 0; i < n; i++) { u = i / 30; k = 21 * M.sqrt(M.max(0, 1 - u * u)) * (1 + 0.1 * M.sin(u * 9)); a = x + r * u; rect(g, m[u > 0.8 * Q.hump ? 4 : 3], a - k, y - 6 - i, k * 2, 1); rect(g, INK, a - k - 2, y - 6 - i, 2, 1); rect(g, INK, a + k, y - 6 - i, 2, 1); }
    for (k = -3; k <= 3; k++) for (i = 0; i < n; i += 1) { u = i / 30; a = 21 * M.sqrt(M.max(0, 1 - u * u)); if (K.h(k + 9, i >> 2, 6 + v) > 0.24) rect(g, k & 1 ? m[1] : m[5], x + r * u + k / 3.4 * a, y - 6 - i, k & 1 ? 2 : 1, 1); }
    for (i = -21; i < 22; i++) rect(g, m[6], x + i + r, y - 6 - 30 * Q.hump * M.sqrt(1 - i * i / 460) - 1, 1, 2);
  }
  // his hand under the hem: a white cuff, a palm, four thin fingers that walk
  function hand(g, x, y, d, Q) {
    var i, w = 9 * Q.hand, t = Q.t, l, u; function r(c, a, b, n, m) { rect(g, c, d > 0 ? x - a - n : x + a, b, n, m); }      // a: how far it is out
    if (w < 2) return; r(INK, -4, y - 5, w + 2, 6); r(BO[3], -4, y - 4, w - 2, 4); r(BO[5], w - 6, y - 4, 5, 4);
    for (i = 0; i < 4; i++) { u = Q.grip * M.max(0, M.sin(t * 10 - i * 0.9)); l = (i === 0 ? 3 : i === 3 ? 4 : 5.5) * Q.hand; r(INK, w - 1, y - 6 + i * 2 - u * 2, l + 1, 2); r(BO[5], w - 1, y - 5 + i * 2 - u * 2, l, 1); }
  }
  // the giant on the wall: his shadow, as black as paint. A body of its own that nobody has told
  function giant(S, Q, g, ox, fy) { var a = Q.sh; if (!a) return; g.save(); g.translate(M.round(a.x - ox), fy - 3); g.scale(2.7, 2.7); R.Art.live7(g, a, 0, 0, S.st.clock, 1, INK); g.restore(); }
  function start(S) { var k = S.kit, Q; T.S = S; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; k.halt(S.P); k.halt(S.V); S.P.free = S.V.free = true; S.P.y = S.V.y = 0; Q = hang(S); Q.d = S.V.x >= S.P.x ? 1 : -1; return Q; }
  function* walk(S, a, x, sp, p) { var t = M.abs(x - a.x) / sp, n = M.max(1, M.round(t / 0.34)), i; if (t < 0.05) return; a.flip = x < a.x; S.kit.play(a, 'walk'); a.haste = sp / (a === S.P ? 40 : 50); S.kit.go(a, x, t, S.kit.eLin); for (i = 0; i < n; i++) { sfx('step', (p || 0.62) + (i & 1) * 0.07, 0.7); yield t / n; } a.haste = 1; }
  // your hands come together, once
  function clap(S, p, v) { S.kit.play(S.P, 'sd_clap'); S.o.spotX = S.P.x; return function* () { yield 0.11; T.clap(p, v); buzz([14]); S.kit.puff(S.P.x + (S.P.flip ? -10 : 10), -8, true, 2); }; }
  // from the hall back to the boards: the wall is behind them again, and one lamp
  function boards(S, x, r) { var o = S.o; o.turned = 0; o.house = 0; o.bare = 1; o.shadow = 0; o.set = o.setT = ''; o.curtain = 0; T.spot(S, x, r); }

  F.on('stage', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), d = Q.d; if (!o.turned) { o.bare = 1; o.set = o.setT = ''; o.house = 1; o.turned = 1; }
      cam(S, 1.1, V.x - d * 16, 3); k.play(P, 'stand'); V.flip = d > 0; yield 0.2; k.play(V, 'ac_bow'); sfx('bow', 0.8); yield 0.95; sfx('step', 0.42, 0.7); k.play(V, 'sd_down'); cam(S, 1.35, V.x - d * 20, 2); yield 0.7;      // to nobody; and he does not come up again
      yield* walk(S, P, V.x - d * 38, 30, 0.6); P.flip = d < 0; k.play(P, 'stand', 0.3); yield 0.4;
    },
    wait: function (S, dt) { var Q = S.sd; if (!Q) return; Q.w = (Q.w || 0) + dt; if (Q.w > 3.2) { Q.w = 0; Q.n = (Q.n || 0) + 1; if (Q.n & 1) sfx('wheel_arm', 0.35, 0.16); else sfx('string', 0.3, 0.14); S.kit.burst('ash', S.V.x - 40 + (Q.n * 37 % 80), -150, 3, M.PI / 2, 0.6, 0.4); } },      // the house creaks. Dust

    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q = start(S), d = Q.d, rx = V.x - d * 74, n;
      boards(S, V.x, 38); Q.rope = rx; k.play(V, 'sd_down', 0, 1, 2); k.play(V, 'sd_down'); V.flip = d > 0; P.x = P.px = V.x - d * 38; cut(S, 1.2, V.x - d * 32); T.sheets(); yield 0.5;
      yield* walk(S, P, rx - d * -9, 32, 0.6); P.flip = d > 0; k.play(P, 'sheathe7', 0.6); sfx('draw', 0.7, 0.4); yield 0.5; k.play(P, 'sd_rope'); sfx('yank', 1.4, 0.4); cam(S, 1.45, V.x - d * 46, 3); yield 0.75;      // you know where the ropes are
      k.play(P, 'sd_loose'); sfx('tick', 0.6); buzz([20]); Q.up = 60; tw(Q, 'up', 300, 0.9, 'in'); Q.sway = -d * 9; sfx('string', 0.5); sfx('wheel_arm', 1.5, 0.9); Q.on = true; Q.cy = -330; cam(S, 1, V.x - d * 14, 6); yield 0.2;
      tw(Q, 'cy', -190, 0.26, 'in'); yield 0.27; sfx('yank', 0.6); k.shake(2); yield 0.12; Q.me = true; S.st.empty = true; P.hidden = true; k.play(P, 'sd_loose'); tw(Q, 'cy', 0, 0.24, 'in'); sfx('curtain_fall', 0.8); sfx('whoosh_s', 0.4); yield 0.24;      // it catches once. Then all of it
      Q.rope = null; Q.hump = 1; V.hidden = true; T.bang(S, V.x, 1); sfx('thunder', 0.5, 0.5); k.shake(8); k.kick(0, 9); buzz([60]); k.hold(0.1); dye('break', V.x, -4, 1, 2.2); tw(Q, 'red', 330, 2.2, 'out'); for (n = -3; n < 4; n++) k.puff(V.x + n * 26, n * 40, true, 8);
      Q.hat = { x: V.x - d * 22, y: 12, a: 0 }; tw(Q.hat, 'x', V.x - d * 55, 0.5, 'out'); tw(Q.hat, 'a', -6.28 * d, 0.5, 'out'); yield 0.5; Q.hat.a = 0; sfx('seal', 1.5, 0.4); sfx('silence', 1, 1); cam(S, 1.5, V.x - d * 31, 2.4); yield 0.5;
      Q.stir = 1; sfx('curtain', 0.6, 0.4); yield 0.5; Q.stir = 0.4; tw(Q, 'hand', 1, 0.35, 'out'); sfx('step', 1.6, 0.3); yield 0.45; Q.grip = 1; for (n = 0; n < 2; n++) { tw(Q, 'hx', [2, 8][n], 0.4, 'io'); sfx('tick', 1.3 + n * 0.1, 0.35); yield 0.5; }      // a hand's width short of the hat
      yield 0.2; Q.grip = 0; Q.stir = 0; tw(Q, 'hump', 0.5, 1, 'io'); sfx('curtain', 0.4, 0.4); yield 0.5; Q.t += 0; sfx('tick', 0.5, 0.6); yield 0.4;
      cam(S, 1.35, V.x - d * 34, 1.6); yield* walk(S, P, V.x - d * 140, 60, 0.55); ST.set('break', 1); T.spot(S, V.x - d * 34, 30); yield 0.3;
    },

    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), d = Q.d, n; o.turned = 1; o.house = 1; o.bare = 1; o.spotFast = 99; P.flip = d < 0;
      cam(S, 1.15, V.x - d * 20, 4); k.play(P, 'sheathe7', 0.7); sfx('draw', 0.7, 0.4); yield 0.62; k.play(P, 'sd_ready'); sfx('silence', 1, 1); yield 0.3;
      yield* clap(S, 1, 1)(); dye('letup', P.x + d * 8, -14, 0.12, 0.7); yield 0.8;      // one. It is a very big room
      k.play(V, 'sd_hear'); sfx('tick', 0.7, 0.4); yield 0.4; yield* clap(S, 1.03, 1)(); tw(ST, 'k', 0.22, 0.6, 'out'); yield 0.55; cam(S, 1.3, V.x - d * 18, 3);
      for (n = 0; n < 5; n++) { yield* clap(S, 0.97 + (n % 3) * 0.04, 1)(); tw(ST, 'k', 0.3 + n * 0.06, 0.4, 'out'); if (n === 1) { k.play(V, 'ac_up'); sfx('step', 0.6, 0.5); } yield 0.3 - n * 0.02; }      // he gets up, and puts the hat on again, as one does. It does not stop
      k.play(P, 'sd_ready'); cut(S, 1.6, V.x - d * 8); k.play(V, 'stand'); yield 0.45; k.play(V, 'ac_hat'); sfx('hunt_breath', 1.2, 0.3); yield 1;      // a bare head. That is all there was under it
      k.play(V, 'sd_held'); sfx('step', 1.4, 0.3); yield 0.6; V.flip = d < 0; k.play(V, 'sd_held'); sfx('step', 0.7, 0.5); yield 0.6; V.flip = d > 0; k.play(V, 'sd_look'); yield 0.4;      // here? There?
      cam(S, 1.1, V.x - d * 20, 1.6); k.play(V, 'sd_nod'); sfx('bow', 0.8, 0.5); tw(ST, 'k', 1, 1.4, 'out'); yield 0.5; yield* clap(S, 1, 0.8)(); yield 0.7; ST.set('letup', 1); k.play(P, 'sd_ready'); k.play(V, 'ac_hat'); yield 0.3;
    },

    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), d = Q.d, n;
      boards(S, V.x - d * 6, 84); Q.sh = k.actor(V.who, V.x + d * 12, d > 0); Q.sh.free = true; k.play(Q.sh, 'sd_down'); k.play(V, 'sd_down', 0, 1, 2); k.play(V, 'sd_down'); V.flip = d > 0; P.flip = d < 0; P.x = P.px = V.x - d * 40; k.play(P, 'sheathe7', 0.6); cut(S, 1.1, V.x - d * 14); yield 0.62;
      k.play(P, 'sd_ready'); yield 0.3; yield* clap(S, 1, 1)(); o.spotX = V.x - d * 6; yield 0.45; k.play(V, 'sd_hear'); k.play(Q.sh, 'sd_hear'); yield 0.2; yield* clap(S, 1.04, 1)(); o.spotX = V.x - d * 6; yield 0.4;
      k.play(V, 'ac_pose'); k.play(Q.sh, 'ac_pose'); sfx('bow', 1.3); for (n = 0; n < 3; n++) { yield* clap(S, 1 + n * 0.03, 1)(); o.spotX = V.x - d * 6; yield 0.22; }      // he believes it
      k.play(V, 'ac_bow'); k.play(Q.sh, 'ac_bow'); sfx('bow', 0.8); yield 0.3; yield* clap(S, 1, 0.9)(); o.spotX = V.x - d * 6; cam(S, 1.5, V.x - d * 16, 4); yield 0.5; sfx('silence', 1, 1); k.play(P, 'tell_S', 0.5, 0, 3); sfx('draw', 0.6, 0.6); yield 0.75;      // as low as he can
      k.cut(P, 'strike', 0.09); k.go(P, V.x - d * 27, 0.09, k.eIn); yield 0.09; k.arc(P, 0, 34, 1); k.silhouette(16); k.line(P.x + d * 10, -70, P.x + d * 24, 0, 5, 0.24); sfx('cut_big', 0.8); sfx('lie', 0.6, 0.6); buzz([70]); dye('betray', V.x, -14, 0.34, 0.5); k.hold(0.2); k.shake(5); k.blood(V.x - d * 6, -14, 4, 0);
      k.play(V, 'sd_fall'); Q.hat = { x: V.x - d * 9, y: -6, a: 0 }; tw(Q.hat, 'x', V.x + d * 34, 0.5, 'out'); tw(Q.hat, 'y', 1, 0.3, 'in'); tw(Q.hat, 'a', 6.28 * d, 0.5, 'out'); yield 0.4; T.thud(S, V.x, 0.4); yield 0.3; Q.hat.a = 0; k.play(P, 'land', 0.4); cam(S, 1, V.x - d * 10, 2); tw(ST, 'k', 1, 1.6, 'out'); yield 0.45;
      for (n = 0; n < 2; n++) { k.play(Q.sh, 'ac_up'); sfx('bow', 1.1 - n * 0.2, 0.4); yield 0.7; if (!n) { P.flip = d > 0 ? false : true; k.play(P, 'stand'); } k.play(Q.sh, 'ac_bow'); sfx('bow', 0.7 - n * 0.1, 0.4); yield 0.95; }      // nobody has told it
      ST.set('betray', 1); yield 0.4;
    }
  });
  // what hangs there goes with the next fight: `ready`, at the end of stage_yours.js
})(globalThis.RIVAL = globalThis.RIVAL || {});
