// SHOW ME MY RIVAL 2.0 - the end of the Stage: his last bow, to nobody, and what you do with it. Coroutines on the stage S (_fort.js, F.on). Needs R.StageKit (stage_yours.js).
//   kneel    he bows to the empty seats and stays down. You are the only one who sees it
//   break    red.    you let go of the rope. The curtain comes down on him. A hand comes out under the hem and looks for the hat
//   letup    gold.   you clap, alone. He gets up and leaves the rapier where it is; he takes the hat off and holds it against his chest. There is nothing special under it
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
  // the same without the hat (it has slipped out of his hand); the bow to it; he gets up with empty hands, hat on; and off again, against his chest
  var NO = { u: [1, 0, 0, 0], fg: 1 }, KB = mix(KN, NO); clip('sd_low', [360, 900, 900], { loop: true, loopFrom: 1, fast: 0.3 }, [KB, KB, mix(KB, { h: [-5, 7.9], n: [5, 14.8], b: -1, r: -39 })]);
  clip('sd_ears', [240, 900, 900], { loop: true, loopFrom: 1, fast: 0.2 }, [mix(KB, { n: [3, 16], r: -20 }), mix(KB, { h: [-4.6, 8], n: [1.4, 18.6], b: -0.2, r: 8 }), mix(KB, { h: [-4.6, 8], n: [1.2, 19.2], b: -0.2, r: 12 })]);
  clip('sd_bow', [180, 240, 300, 900], { fast: 0.14 }, [{ h: [0, 15.8], n: [1, 26.4], b: -0.2, f: [6, 0], g: [-4, 0], a: [6, 16], s: -60, o: [-12, 24], y: 40, r: -4 }, { h: [-3, 15], n: [3, 24], b: -0.3, f: [10, 0], g: [-6, 0], a: [-12, 20], s: 206, e: 1, o: [14, 20], of: 1, r: -20 }, { h: [-6, 12.8], n: [6.6, 17.6], b: -1, f: [13, 0], g: [-6, 0], a: [-16.4, 21], s: 196, e: 1, o: [11, 6], of: 1, r: -46 }, { h: [-6, 12.4], n: [6.7, 17], b: -1, f: [13, 0], g: [-6, 0], a: [-16.4, 21], s: 195, e: 1, o: [11, 5.4], of: 1, r: -48 }].map(function (p) { return mix(p, NO); }));
  var SB = { h: [0, 15.6], n: [0.4, 27], b: 0, f: [4, 0], g: [-4, 0], a: [5, 14.6], s: 250, o: [-5, 14.4], u: [0, 0, 1, 0], r: -4 }, CH = mix(SB, { n: [0.8, 26.4], b: -0.5, a: [7.6, 17.4], o: [10.6, 21.6], of: 1, u: [1, 0, 1, 0], r: -16 });
  clip('sd_up', [260, 260, 240, 260, 500], { fast: 0.14 }, [mix(KB, { a: [2, 9], s: 250, o: [14, 3], u: [1, 1, 1, 0], r: -26 }), { h: [-2, 11], n: [2, 21], b: -0.6, f: [7, 0], g: [-8, 0], a: [6, 9], s: 250, o: [13, 14], of: 1, u: [1, 1, 1, 0], r: -10 }, mix(SB, { o: [8, 38], of: 1, u: [1, 1, 1, 0], r: 4 }), mix(SB, { o: [6, 36], of: 1, r: 2 }), SB]);
  clip('sd_off', [260, 220, 200, 1000, 1000], { loop: true, loopFrom: 3, fast: 0.2 }, [mix(SB, { o: [7, 36], of: 1, r: -2 }), mix(SB, { o: [12, 36], of: 1, u: [1, 1, 1, 0], r: -4 }), CH, mix(CH, { r: -22 }), mix(CH, { n: [0.8, 26.8], b: -0.4, a: [7.6, 17.8], o: [10.6, 22], r: -20 })]);
  clip('sd_nod', [320, 380, 900, 900], { loop: true, loopFrom: 2, fast: 0.2 }, [CH, mix(CH, { h: [-1.6, 15], n: [3.2, 23.4], b: -1, a: [8, 14], o: [11, 18], r: -40 }), mix(CH, { n: [1, 26], r: -26 }), mix(CH, { n: [1, 26.4], a: [7.6, 17.8], o: [10.6, 22], r: -23 })]);
  clip('sd_fall', [160, 220, 900], { fast: 0.1 }, [{ h: [-4, 9], n: [7, 13], b: -1.4, f: [6, 0], g: [-10, 0], k: [1, 1], a: [2, 4], s: 190, o: [13, 3], of: 1, fg: 1, u: [1, 0, 0, 0], r: -60 }, { h: [-7, 4], n: [6, 5], b: -0.8, f: [-14, 0], g: [-18, 1], a: [9, 1], s: 176, o: [16, 1], of: 1, fg: 1, u: [1, 0, 1, 0], r: -80 }, { h: [-8, 2.6], n: [5, 2.8], b: -0.2, f: [-21, 0], g: [-19, 1.4], a: [3, 1], s: 180, o: [17, 1], of: 1, fg: 1, u: [1, 0, 1, 0], r: -84 }]);
  // you: two empty hands, apart and together; a hand on the rope; it lets go; the hood goes down
  var ME = { h: [0, 10.8], n: [0.6, 19.4], b: -0.2, f: [4, 0], g: [-4, 0], l: 0, in: 2, s: 205 };
  clip('sd_ready', [700, 700], { loop: true, fast: 0.2 }, null, [mix(ME, { a: [11, 11.4], o: [9, 21.4], of: 1, fg: 1, r: 2 }), mix(ME, { a: [11, 11], o: [9, 21.8], of: 1, fg: 1, n: [0.6, 19.2], r: 1 })]);      // before his chest, and light between them
  clip('sd_clap', [110, 130, 160], { fast: 0.03 }, null, [mix(ME, { a: [10, 9], o: [6.6, 24], of: 1, fg: 1, n: [-0.4, 19.6], r: 4 }), mix(ME, { a: [12.6, 15.6], o: [12.8, 17], of: 1, fg: 1, r: -2 }), mix(ME, { a: [11, 11.8], o: [9, 21.2], of: 1, fg: 1, r: 0 })]);
  clip('sd_rope', [240, 900], { loop: true, loopFrom: 1, fast: 0.14 }, null, [mix(ME, { a: [-5, 10], o: [8, 20], of: 1, fg: 1, r: 6 }), mix(ME, { a: [-6, 9], o: [9, 25], of: 1, fg: 1, r: 12 })]);
  clip('sd_loose', [140, 900], { loop: true, loopFrom: 1, fast: 0.08 }, null, [mix(ME, { a: [-6, 9], o: [12, 24], of: 1, fg: 1, r: 14 }), mix(ME, { a: [-5, 8.4], o: [12, 20], of: 1, fg: 1, b: 0.4, r: 8 })]);

  // ================================================================ what hangs on the stage
  T.hang = hang;
  function hang(S) {
    var st = S.st, Q = S.sd;
    if (!Q) Q = S.sd = { rope: null, sway: 0, cy: -400, on: false, hump: 0, stir: 0, hand: 0, hx: 0, seats: [], blade: null, grip: 0, hat: null, red: 0, me: false, t: 0 };
    function mine() { return S.sd === Q && R.Scenes.nfight.stage === S; }
    st.behind = function (g, ox, fy, t) { if (mine() && S.o.turned) T.flips(Q, g, ox, fy); if (mine()) giant(S, Q, g, ox, fy); if (mine() && Q.rope !== null) T.rope(g, Q.rope - ox, fy - 270, fy - (Q.up || 14), Q.sway, S.st.clock); };
    st.front = function (g, ox, fy) { if (mine()) front(S, Q, g, ox, fy); };
    st.each = function (dt) { if (!mine()) return; Q.t += dt; Q.seats.forEach(function (e) { e.t += dt; }); if (Q.sh) S.kit.step(Q.sh, dt); };
    return Q;
  }
  // one of the seats: its cushion is down, as if somebody were just getting up; it springs shut. The only sound in the hall
  T.flip = function (Q, x, y) { if (Q.seats.length > 5) Q.seats.shift(); Q.seats.push({ x: x, y: y, t: 0 }); sfx('seal', 1.3, 0.7); sfx('clank', 0.6, 0.35); };
  T.flips = function (Q, g, ox, fy) { var m = T.tones(); Q.seats.forEach(function (e) { var x = e.x - ox, y = fy - e.y, a = e.t < 0.2 ? 0 : M.min(1, (e.t - 0.2) / 0.1), h, i; if (e.t > 5) return; rect(g, INK, x - 9, y - 13, 18, 16); for (i = 0; i < 12; i++) rect(g, m[i < 2 ? 6 : K.h(i, M.floor(Q.t * 6) % 3, 4) > 0.3 ? 5 : 3], x - 7 + (i === 0 ? 1 : 0), y - 12 + i, 14 - (i === 0 ? 2 : 0), 1); h = M.round(6 * (1 - a)); rect(g, INK, x - 8, y - 2 - 5 * a, 16, 2 + h); if (h > 0) for (i = 0; i < h; i++) rect(g, m[i ? 4 : 6], x - 8 - i * 0.4, y - 1 + i, 16 + i * 0.8, 1); else rect(g, m[6], x - 6, y - 8, 12, 1); if (e.t > 0.28 && e.t < 0.5) for (i = -1; i < 2; i += 2) { rect(g, m[6], x + i * (11 + e.t * 8), y - 13, 3, 1); rect(g, m[6], x + i * (12 + e.t * 8), y - 8, 4, 1); } }); };
  function front(S, Q, g, ox, fy) {
    var x = S.V.x - ox, d = Q.d || 1, y;
    if (Q.on) {
      if (Q.hand > 0) hand(g, x - d * (17 + Q.hx), fy + 11, d, Q);
      y = fy + 9 + Q.cy; drape(S, Q, g, ox, y, 0); if (Q.red > 2) { g.save(); K.torn(g, x, fy - 4, Q.red); g.clip(); drape(S, Q, g, ox, y, 1); g.restore(); }
    }
    if (Q.me) { S.P.hidden = false; S.kit.drawActor(g, S.P, fy + 9, false); S.P.hidden = true; }
    if (Q.blade !== null) { for (y = 0; y < 34; y++) { rect(g, INK, Q.blade - ox - 17 + y, fy + 4, 1, 3); rect(g, T.tones()[y < 27 ? 6 : 3], Q.blade - ox - 17 + y, fy + 5, 1, 1); } rect(g, INK, Q.blade - ox + 9, fy + 2, 3, 7); rect(g, T.tones()[5], Q.blade - ox + 10, fy + 3, 1, 5); }      // the rapier, where he left it
    if (Q.hat) T.hat(g, Q.hat.x - ox, fy + Q.hat.y, Q.hat.s || -d, Q.hat.a, S.st.clock);
    y = S.V.clip === 'sd_off' && S.kit.frameOf(S.V) > 1 || S.V.clip === 'sd_nod'; if (y) { x -= d * 9; y = R.Rig7.stateOf(S.V).P; T.hatFace(g, x, fy - y[3] + 8, S.st.clock); rect(g, INK, x + d * 6 - 2, fy - y[3] + 11, 5, 4); rect(g, BO[5], x + d * 6 - 1, fy - y[3] + 12, 3, 2); rect(g, INK, x - d * 8 - 2, fy - y[3] + 6, 4, 4); rect(g, BO[4], x - d * 8 - 1, fy - y[3] + 7, 2, 2); }
    if (Q.tick > 0) { x = S.P.x - ox + (S.P.flip ? -15 : 15); y = fy - 20; for (var i = 0; i < 5; i++) { var a = -2.6 + i * 0.52, r = 4 + (1 - Q.tick) * 5; if (S.P.flip) a = M.PI - a; rect(g, T.tones()[6], x + M.cos(a) * r, y + M.sin(a) * r, 2, 1); rect(g, T.tones()[6], x + M.cos(a) * (r + 2), y + M.sin(a) * (r + 2), 1, 1); } }
  }
  // the curtain, and under it somebody on his knees: the folds run off him to both sides
  function drape(S, Q, g, ox, y, hue) {
    var v = M.floor(Q.t * 3) % 3, cv = T.sheets().cur[v].get(hue), w = cv.width, h0 = cv.height, x = S.V.x - ox, h, sw = M.round(M.sin(Q.t * 1.2) * 1.6); g.drawImage(cv, M.round(x - w / 2) + sw, M.round(y - h0)); if (y - h0 > 0) rect(g, INK, 0, 0, 180, y - h0 + 1);
    if (Q.hump <= 0) return; h = M.round(54 * Q.hump); cv = T.sheets().lump[M.floor(Q.t * (Q.stir > 0.5 ? 9 : 3)) % 3].get(hue); w = Q.stir ? M.round(M.sin(Q.t * 11) * 2.6 * Q.stir) : 0; g.save(); g.translate(M.round(x) + w, 0); if (Q.d < 0) g.scale(-1, 1); g.drawImage(cv, -44, y - 6 - h, 88, h); g.restore();
  }
  // his hand under the hem: a torn cuff, a palm, four fingers apart from one another; each of them pulls by itself
  function hand(g, x, y, d, Q) {
    var i, j, q, w = 8 * Q.hand, v = M.floor(Q.t * 6) % 3, l, u, a, X, Y, n; function r(c, a, b, n, m) { rect(g, c, d > 0 ? x - a - n : x + a, b, n, m); }      // a: how far it is out
    if (w < 1.5) return; for (i = 0; i < 26; i++) { l = 7 + i * 0.16; r(INK, -i - 3, y - 9 - i * 0.24 - l * 0.12, 1, l); if (K.h(i, v, 41) > 0.7) r(T.tones()[2], -i - 3, y - 6 - i * 0.24 + K.h(i, v, 45) * 3, 1, 1); }      // the black sleeve, back to the hem
    for (i = 0; i < 9; i++) { r(INK, -5, y - 10 + i, 4 + K.h(i, v, 41) * 3, 1); if (i > 0 && i < 8) r(BO[i & 1 ? 3 : 4], -4, y - 10 + i, 2 + K.h(i, v, 42) * 2, 1); }
    r(INK, -1, y - 10, w, 8); for (i = 0; i < 6; i++) { l = w - [3, 1, 0, 0, 1, 3][i]; r(BO[i < 2 ? 5 : 4], 0, y - 9 + i, l, 1); } r(BO[2], 1, y - 5, 3, 1); r(BO[3], 3, y - 7, 2, 1);
    for (q = 0; q < 2; q++) for (i = 0; i < 4; i++) {
      u = Q.grip * M.max(0, M.sin(Q.t * 7 - i * 0.85)); l = [9, 13, 13.5, 10][i] * Q.hand; X = w; Y = y - 9.4 + i * 2.3; a = (i - 1.4) * 0.25 - u * 0.75; n = l * 0.52;
      for (j = 0; j < l; j++) { if (j > n && j <= n + 1) a += 0.16 + u * 1.7; X += M.cos(a); Y += M.sin(a); if (q) { r(BO[j > l - 2 ? 6 : 5], X, Y, 1, i === 3 || j > l - 3 ? 1 : 2); } else r(INK, X - 1, Y - 1, 3, 4); }
    }
  }
  // the giant on the wall: his shadow, as black as paint. A body of its own that nobody has told
  function giant(S, Q, g, ox, fy) { var a = Q.sh; if (!a) return; if (Q.neg) { rect(g, INK, 0, 0, 180, 700); rect(g, BO[5], 0, fy, 180, 2); } g.save(); g.translate(M.round(a.x - ox), fy - 3); g.scale(2.7, 2.7); R.Art.live7(g, a, 0, 0, S.st.clock, 1, Q.neg ? BO[5] : INK); g.restore(); }      // neg: the light and the dark change places. Nothing is left but the shadow, white, and the two before it
  function start(S) { var k = S.kit, Q; T.S = S; R.Scenes.nfight.line = null; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; k.halt(S.P); k.halt(S.V); S.P.free = S.V.free = true; S.P.y = S.V.y = 0; Q = hang(S); Q.d = S.V.x >= S.P.x ? 1 : -1; return Q; }
  function* walk(S, a, x, sp, p) { var t = M.abs(x - a.x) / sp, n = M.max(1, M.round(t / 0.34)), i; if (t < 0.05) return; a.flip = x < a.x; S.kit.play(a, 'walk'); a.haste = sp / (a === S.P ? 40 : 50); S.kit.go(a, x, t, S.kit.eLin); for (i = 0; i < n; i++) { sfx('step', (p || 0.62) + (i & 1) * 0.07, 0.7); yield t / n; } a.haste = 1; }
  // your hands come together, once
  function clap(S, p, v) { S.kit.play(S.P, 'sd_clap'); S.o.spotX = S.P.x; return function* () { yield 0.11; T.clap(p, v); buzz([14]); if (S.sd) { S.sd.tick = 1; tw(S.sd, 'tick', 0, 0.2); } }; }
  // from the hall back to the boards: the wall is behind them again, and one lamp
  function boards(S, x, r) { var o = S.o; o.turned = 0; o.house = 0; o.bare = 1; o.shadow = 0; o.set = o.setT = ''; o.curtain = 0; T.spot(S, x, r); }

  F.on('stage', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, fresh = !o.turned, Q = start(S), d = Q.d; if (fresh) { o.bare = 1; o.set = o.setT = ''; o.house = 1; o.turned = 1; o.shadow = 0; k.play(V, 'sy_drop', 0.3, 2, 3); }
      P.flip = d < 0; k.play(P, 'stand'); V.flip = d > 0; if (fresh) { cut(S, 1.5, V.x - d * 18); tw(S.st.cam, 'zf', 1, 2.4, 'io'); } S.P.free = S.V.free = true; S.st.cam.hold = V.x - d * 26; S.st.cam.fast = 0.8;                              // the lens only goes out: more and more seats
      if (!Q.hat) { Q.hat = { x: V.x + d * 2, y: -14, a: 0, s: d }; k.play(V, 'sy_dropb', 0.4, 2, 3); tw(Q.hat, 'y', 7, 0.2, 'in'); tw(Q.hat, 'x', V.x - d * 31, 0.62, 'out'); tw(Q.hat, 'a', -6.28 * d, 0.62, 'out'); yield 0.2; sfx('seal', 1.6, 0.4); yield 0.42; Q.hat.a = 0; }      // the hat slips out of his hand and rolls away
      k.play(V, 'sd_bow'); sfx('bow', 0.8); T.flip(Q, V.x + d * 52, 41); yield 0.34; k.play(P, 'walk'); k.go(P, V.x - d * 62, 0.4, k.eLin); yield 0.36; k.play(P, 'stand', 0.3); yield 0.2; sfx('step', 0.42, 0.7); k.play(V, 'sd_low'); yield 0.3;      // to nobody; and he does not come up again
    },
    wait: function (S, dt) { var Q = S.sd; if (!Q) return; Q.w = (Q.w || 0) + dt; Q.ww = (Q.ww || 0) + dt; S.st.cam.hold = S.V.x - (Q.d || 1) * 26 + M.sin(Q.ww * 0.7) * 9; if (Q.w > 1.9) { Q.w = 0; Q.n = (Q.n || 0) + 1; if (Q.n % 2 === 0) T.flip(Q, S.V.x + [-66, 58, 24, -30][Q.n / 2 % 4], [41, 27, 55, 41][Q.n / 2 % 4]); if (Q.n & 1) sfx('wheel_arm', 0.35, 0.16); else sfx('string', 0.3, 0.14); S.kit.burst('ash', S.V.x - 40 + (Q.n * 37 % 80), -150, 3, M.PI / 2, 0.6, 0.4); } },      // the house creaks. Dust

    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q = start(S), d = Q.d, rx = V.x - d * 74, n;
      boards(S, V.x, 38); Q.rope = rx; Q.hat = { x: V.x - d * 31, y: 7, a: 0, s: d }; k.play(V, 'sd_low'); V.flip = d > 0; P.x = P.px = V.x - d * 56; cut(S, 1.2, V.x - d * 34); T.sheets(); yield 0.35;
      yield* walk(S, P, rx - d * -9, 32, 0.6); P.flip = d > 0; k.play(P, 'sheathe7', 0.6); sfx('draw', 0.7, 0.4); yield 0.5; k.play(P, 'sd_rope'); sfx('yank', 1.4, 0.4); cam(S, 1.45, V.x - d * 46, 3); yield 0.75;      // you know where the ropes are
      k.play(P, 'sd_loose'); sfx('tick', 0.6); buzz([20]); Q.up = 60; tw(Q, 'up', 300, 0.9, 'in'); Q.sway = -d * 9; sfx('string', 0.5); sfx('wheel_arm', 1.5, 0.9); Q.on = true; Q.cy = -330; cam(S, 1, V.x - d * 14, 6); yield 0.2;
      tw(Q, 'cy', -190, 0.26, 'in'); yield 0.27; sfx('yank', 0.6); k.shake(2); yield 0.12; Q.me = true; S.st.empty = true; P.hidden = true; k.play(P, 'sd_loose'); tw(Q, 'cy', 0, 0.24, 'in'); sfx('curtain_fall', 0.8); sfx('whoosh_s', 0.4); yield 0.24;      // it catches once. Then all of it
      Q.rope = null; Q.hump = 1; V.hidden = true; T.bang(S, V.x, 1); sfx('thunder', 0.5, 0.5); k.shake(8); k.kick(0, 9); buzz([60]); k.hold(0.1); dye('break', V.x, -4, 1, 2.2); tw(Q, 'red', 330, 2.2, 'out'); for (n = -3; n < 4; n++) k.puff(V.x + n * 26, n * 40, true, 8);
      tw(Q.hat, 'y', 12, 0.3); tw(Q.hat, 'x', V.x - d * 74, 0.5, 'out'); tw(Q.hat, 'a', -6.28 * d, 0.5, 'out'); yield 0.5; Q.hat.a = 0; sfx('seal', 1.5, 0.4); sfx('silence', 1, 1); cam(S, 1.5, V.x - d * 31, 2.4); yield 0.5;
      Q.stir = 1; sfx('curtain', 0.6, 0.4); yield 0.4; Q.stir = 0; yield 0.14; tw(Q, 'hand', 1, 0.3, 'out'); sfx('step', 1.6, 0.3); yield 0.3; k.play(P, 'walk'); P.flip = d > 0; k.go(P, V.x - d * 150, 1.9, k.eLin); Q.grip = 1; for (n = 0; n < 2; n++) { tw(Q, 'hx', [5, 11][n], 0.4, 'io'); sfx('tick', 1.3 + n * 0.1, 0.35); sfx('step', 0.6 - n * 0.05, 0.6); yield 0.45; }      // a hand's width short of the hat. You go
      Q.grip = 0.35; yield 0.3; Q.grip = 0; sfx('tick', 0.5, 0.6); tw(Q, 'hump', 0.6, 0.7, 'io'); sfx('curtain', 0.4, 0.4); T.spot(S, V.x - d * 40, 34, 0.5); yield 0.5;
      ST.set('break', 1); cam(S, 1.5, V.x - d * 44, 0.5); T.spot(S, V.x - d * 52, 24, 6); yield 0.2;      // the light gets smaller, until there is only the hand
    },

    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), d = Q.d, n; o.turned = 1; o.house = 1; o.bare = 1; o.spotFast = 99; P.flip = d < 0; if (!Q.hat) Q.hat = { x: V.x - d * 31, y: 7, a: 0, s: d };
      P.x = P.px = V.x - d * 56; cam(S, 1.2, V.x - d * 26, 4); k.play(P, 'sheathe7', 0.6); sfx('draw', 0.7, 0.4); yield 0.55; k.play(P, 'sd_ready'); sfx('silence', 1, 1); cut(S, 1.6, P.x + d * 14); yield 0.3;
      yield* clap(S, 1, 1)(); dye('letup', P.x + d * 13, -18, 0.1, 0.7); yield 0.62;      // one. It is a very big room
      cam(S, 1.35, V.x - d * 22, 4); k.play(V, 'sd_ears'); sfx('tick', 0.7, 0.4); yield 0.35; yield* clap(S, 1.03, 1)(); tw(ST, 'k', 0.22, 0.6, 'out'); yield 0.42;
      k.play(V, 'sd_up', 1.25); Q.hat = null; Q.blade = V.x + d * 24; sfx('clank', 0.9, 0.5); sfx('step', 0.6, 0.5); for (n = 0; n < 3; n++) { yield* clap(S, 0.97 + (n % 3) * 0.04, 1)(); tw(ST, 'k', 0.32 + n * 0.09, 0.4, 'out'); yield 0.3; }      // he gets up and puts the hat on, as one does. The rapier stays where it lies
      k.play(P, 'sd_ready'); cut(S, 1.7, V.x - d * 10); yield 0.3; k.play(V, 'sd_off'); sfx('hunt_breath', 1.2, 0.3); cam(S, 1.62, V.x - d * 14, 1); yield 1.5;      // a bare head. That is all there was under it
      cut(S, 1.25, V.x - d * 22); cam(S, 1, V.x - d * 22, 0.7); k.play(V, 'sd_nod'); sfx('bow', 0.8, 0.5); tw(ST, 'k', 1, 1.2, 'out'); yield 0.45; yield* clap(S, 1, 0.8)(); T.flip(Q, V.x + d * 40, 41); yield 0.7; ST.set('letup', 1); k.play(P, 'sd_ready'); yield 0.2;
    },

    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), d = Q.d, n;
      boards(S, V.x - d * 6, 84); Q.hat = null; Q.sh = k.actor(V.who, V.x + d * 12, d > 0); Q.sh.free = true; k.play(Q.sh, 'sd_down'); k.play(V, 'sd_down', 0, 1, 2); k.play(V, 'sd_down'); V.flip = d > 0; P.flip = d < 0; P.x = P.px = V.x - d * 40; k.play(P, 'sheathe7', 0.6); cut(S, 1.1, V.x - d * 14); yield 0.62;
      k.play(P, 'sd_ready'); yield 0.3; yield* clap(S, 1, 1)(); o.spotX = V.x - d * 6; yield 0.45; k.play(V, 'sd_hear'); k.play(Q.sh, 'sd_hear'); yield 0.2; yield* clap(S, 1.04, 1)(); o.spotX = V.x - d * 6; yield 0.4;
      k.play(V, 'ac_pose'); k.play(Q.sh, 'ac_pose'); sfx('bow', 1.3); for (n = 0; n < 3; n++) { yield* clap(S, 1 + n * 0.03, 1)(); o.spotX = V.x - d * 6; yield 0.22; }      // he believes it
      k.play(V, 'ac_bow'); k.play(Q.sh, 'ac_bow'); sfx('bow', 0.8); yield 0.3; yield* clap(S, 1, 0.9)(); o.spotX = V.x - d * 6; cam(S, 1.5, V.x - d * 16, 4); yield 0.5; sfx('silence', 1, 1); k.play(P, 'tell_S', 0.5, 0, 3); sfx('draw', 0.6, 0.6); yield 0.75;      // as low as he can
      k.cut(P, 'thrust', 0.09); k.go(P, V.x - d * 48, 0.09, k.eIn); S.st.top = 'p'; yield 0.09; Q.neg = true; o.dark = 1; k.line(P.x + d * 8, -20, V.x + d * 16, -16, 5, 0.24); sfx('cut_big', 0.8); sfx('lie', 0.6, 0.6); buzz([70]); k.hold(0.24); k.blood(V.x - d * 6, -14, 4, 0);
      yield 0.2; Q.neg = false; o.dark = 0; dye('betray', V.x, -14, 0.34, 0.5); k.shake(5); k.play(V, 'sd_fall'); Q.hat = { x: V.x - d * 9, y: -6, a: 0 }; tw(Q.hat, 'x', V.x + d * 34, 0.5, 'out'); tw(Q.hat, 'y', 1, 0.3, 'in'); tw(Q.hat, 'a', 6.28 * d, 0.5, 'out'); yield 0.4; T.thud(S, V.x, 0.4); yield 0.3; Q.hat.a = 0; k.play(P, 'land', 0.4); cam(S, 1, V.x - d * 10, 2); tw(ST, 'k', 1, 1.6, 'out'); yield 0.45;
      for (n = 0; n < 2; n++) { k.play(Q.sh, 'ac_up'); sfx('bow', 1.1 - n * 0.2, 0.4); yield 0.7; if (!n) { P.flip = d > 0 ? false : true; k.play(P, 'stand'); } k.play(Q.sh, 'ac_bow'); sfx('bow', 0.7 - n * 0.1, 0.4); yield 0.95; }      // nobody has told it
      ST.set('betray', 1); yield 0.4;
    }
  });
  // what hangs there goes with the next fight: `ready`, at the end of stage_yours.js
})(globalThis.RIVAL = globalThis.RIVAL || {});
