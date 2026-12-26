// SHOW ME MY RIVAL 2.0 - the Weigh House: your pan holds seven, he goes on his knees, and you do one of three things. Coroutines on the stage S (R.Fort.on).
//   kneel   he goes to your pan and counts what lies in it, one jerk of the arm for each weight. Seven: it throws him back onto his knees. Not seven (he only ran out of health): he looks for the rest, finds none, and falls all the same, with other words.   wait: the beam rocks, he counts again
//   break   red.    Up your chain, along the beam, two cuts through what it hangs on. All of it comes down on him; one pan runs round on its rim and will not lie down
//   letup   gold.   You kick your seven out. He sits down in his pan, you step into the other: level. And then the two of you rock on it
//   betray  violet. The same, up to level. Hand in hand over the gap. You step off
// Drawn here besides the bodies: his pole on the floor, the pan on its rim, the colour that runs over the stones. hang(S).
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7 || !R.Grit || !R.Grit.stain) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, B = R.Scales = R.Scales || {}, ST = R.Grit.stain, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, X = 180, sfx = function (n, p, v) { B.sfx(n, p, v); }, KX = X + 26;
  // small tools that scales_yours.js has from here (this file is read first)
  function mix(a, b) { var q = {}, i; for (i in a) q[i] = a[i]; for (i in b) q[i] = b[i]; return q; }
  function bare(p) { return mix({ l: 0, in: 2, s: 205 }, p); }
  function clip(n, dur, o, his, yours) { o.quiet = true; G7.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // through the air to (x, y); nothing happens by itself when he is there, and the place does not smear behind him
  function fly(k, a, x, y, t, ex, ey) { a.md = a.yd = 0; a.airborne = false; R.Engine.tween(a, 'x', x, t, ex || k.eLin); R.Engine.tween(a, 'y', y, t, ey || ex || k.eLin); }
  B.mix = mix; B.bare = bare; B.clip = clip; B.fly = fly; B.co = function (g) { R.Engine.co(function () { return g; }); }; B.put = function (a, x, y) { a.x = a.px = x; a.y = y; a.mt = a.md = a.yt = a.yd = 0; a.airborne = false; a.land = ''; };
  function tw(o, k, v, s, e) { R.Engine.tween(o, k, v, s, e || 'io'); }
  function hush(sec) { try { R.Audio.sfx('silence', { sec: sec }); } catch (e) { /* no sound is not a fault */ } }
  function eye(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 4; }

  // ================================================================ bodies
  var BARE = bare({}), Q7 = mix(P7.stand[0], BARE), R7 = mix(P7.stand[1], BARE), K7 = V7.sc_kneel ? V7.sc_kneel[0] : V7.kneel[0], SIT = V7.sc_sit ? V7.sc_sit[1] : K7;
  clip('sd_rest', [900, 800], { loop: true, fast: 0.2 }, null, [Q7, R7]);
  clip('sd_walk', [117, 116, 117, 117, 116, 117], { loop: true, even: 1, feet: 1, fast: 0.14, go: [40, 0] }, null, P7.walk.map(function (p) { return mix(p, BARE); }));
  clip('sd_boot', [220, 90, 300], { contact: 1, fast: 0.06 }, null, [mix(Q7, { h: [-3, 10.6], n: [-3.4, 19.4], f: [2, 9], g: [-3, 0], k: [1, 1], r: 0 }), mix(Q7, { h: [-1, 10.6], n: [-6, 18.6], b: 0.8, f: [15, 6], g: [-3, 0], o: [-9, 17], fg: 1, r: 4 }), mix(Q7, { h: [-1, 10.8], n: [-4, 19], f: [11, 3], g: [-3, 0], o: [-6, 14], fg: 1, r: 0 })]);
  // beside your pan: the arm goes in, and in again; there is nothing more in it; and under the beam, on his hands, the mask to you
  clip('sd_tell', [100, 100], { loop: true, fast: 0.05 }, [mix(V7.stand[0], { h: [1, 14.6], n: [5, 25], b: -0.8, f: [8, 0], g: [-7, 0], o: [15, 20], of: 1, fg: 1, a: [-6, 17], s: 214, r: -10 }), mix(V7.stand[0], { h: [2, 13.4], n: [8.4, 22.6], b: -1.4, f: [9, 0], g: [-7, 0], o: [21, 11], of: 1, fg: 1, a: [-6, 17], s: 214, r: -30 })]);
  clip('sd_none', [200, 260, 600], { fast: 0.1 }, [mix(V7.stand[0], { h: [2, 13], n: [9, 21], b: -1.6, f: [9, 0], g: [-7, 0], o: [19, 6], of: 1, fg: 1, a: [-6, 17], s: 214, r: -44 }), mix(V7.stand[0], { h: [2, 13], n: [9, 21], b: -1.6, f: [9, 0], g: [-7, 0], o: [14, 5], of: 1, fg: 1, a: [-6, 17], s: 214, r: -26 }), mix(V7.stand[0], { h: [0, 16], n: [-1, 27.6], b: 0.4, o: [13, 16], of: 1, fg: 1, a: [-6, 17], s: 214, r: 24 })]);
  clip('sd_pin', [700, 700], { loop: true, fast: 0.2 }, [mix(K7, { h: [-7, 6], n: [4, 12], b: -2.2, a: [9, 1], l: 0, o: [15, 1], of: 1, fg: 1, r: -8 }), mix(K7, { h: [-7, 5.4], n: [4.4, 10.6], b: -2.4, a: [9, 1], l: 0, o: [15.4, 1], of: 1, fg: 1, r: -22 })]);
  // his head comes up after what cracks above him
  clip('sd_look', [200, 700], { fast: 0.1 }, [mix(K7, { n: [-1, 20], b: 0.6, r: 20 }), mix(K7, { n: [-2.4, 20.6], b: 1.2, o: [7, 24], oe: 1, fg: 1, r: 46 })]);
  // hands out over the gap. yours, his
  clip('sd_ask', [260, 700, 700], { loop: true, loopFrom: 1, fast: 0.16 }, [mix(V7.stand[0], { h: [1, 15], n: [5, 25.6], b: -0.8, f: [7, 0], o: [18, 22], of: 1, fg: 1, l: 0, r: -4 }), mix(V7.stand[0], { h: [2, 14.6], n: [7, 25], b: -1, f: [8, 0], o: [22, 21], of: 1, fg: 1, l: 0, r: 2 }), mix(V7.stand[0], { h: [2, 14.8], n: [7, 25.4], b: -1, f: [8, 0], o: [22, 21.6], of: 1, fg: 1, l: 0, r: 6 })],
    [mix(Q7, { h: [1, 10.8], n: [3.4, 19.6], b: -0.4, f: [6, 0], o: [13, 17.6], of: 1, fg: 1, r: 0 }), mix(Q7, { h: [1.6, 10.6], n: [5, 19], b: -0.6, f: [6.4, 0], o: [16, 17], of: 1, fg: 1, r: -4 }), mix(Q7, { h: [1.6, 10.8], n: [5, 19.4], b: -0.6, f: [6.4, 0], o: [16, 17.4], of: 1, fg: 1, r: -2 })]);
  // he sits in it, and his feet do not reach the floor any more
  clip('sd_legs', [420, 420, 420, 420], { loop: true, fast: 0.2 }, [[13, 2, 9, -3, 8], [9, -3, 12, 1, 14], [12, -1, 8, -3, 18], [8, -3, 13, 2, 12]].map(function (q) { return mix(SIT, { f: [q[0], q[1]], g: [q[2], q[3]], k: [1, 1], l: 0, r: q[4] }); }));

  // ================================================================ what is drawn besides the bodies
  function hang(S) {
    var st = S.st, Q = S.sd; if (Q && st.behind === Q.b) return Q; Q = S.sd = { pole: S.sd ? S.sd.pole : null, rim: null, flow: null, hands: 0 };
    Q.b = st.behind = function (g, ox, fy) { G7.K.a = S.V; var q = Q.pole, m = ST.ramp(), i, w, h, z; if (q) { for (i = 0; i < 44; i++) H.rect(g, i % 6 === 5 ? m[0] : m[4], q.x + i - ox, fy + 2, 1, 2); for (i = 0; i < 7; i++) H.rect(g, m[6], q.x + 44 + M.sin(i / 6 * PI) * 5 - ox, fy + 3 - i * 1.5, 2, 2); } if ((q = Q.flow)) { z = M.min(1, (S.st.clock - q.t) / q.sec); z = 1 - (1 - z) * (1 - z); h = ST.HUES[q.hue]; for (i = 0; i < 16; i++) { w = q.w * z * (1 - i * 0.035) - R.Grit.h(i, 1, 7) * 14 * z; H.rect(g, h[i < 1 ? 5 : 2 + (i + (S.st.clock * 3 | 0)) % 3], q.x - w - ox, fy + 2 + i, w * 2, 1); } } };
    Q.f = st.front = function (g, ox, fy) {
      var q = Q.rim, m = ST.ramp(), i, j, a, x, y, c = S.st.clock; G7.K.a = null; if (q) for (j = 0; j < 2; j++) for (i = 0; i < 80; i++) { a = i / 80 * PI * 2; x = M.cos(a) * 23 * M.max(0.16, M.abs(M.cos(q.a)) * (1 - q.d) + q.d); y = M.sin(a) * 23 * (1 - q.d * 0.87); H.rect(g, j ? m[i % 9 < 5 ? 5 : 3] : m[0], q.x - ox + x - (j ? 1 : 2), fy - 23 * (1 - q.d * 0.87) + y - (j ? 1 : 2) + 1, j ? 2 : 5, j ? 2 : 5); }      // the pan, on its rim
    }; return Q;
  }
  function start(S) { var k = S.kit; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; S.P.free = S.V.free = true; k.halt(S.P); k.halt(S.V); S.P.y = S.V.y = 0; S.st.top = 'p'; if (S.st.rise) tw(S.st, 'rise', 0, 0.3); }
  function walk(S, a, x, sp, name) { var t = M.abs(x - a.x) / sp; S.kit.play(a, name || 'walk'); a.haste = sp / (a === S.P ? 40 : 44); a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function dust(S, x, v) { var k = S.kit; k.puff(x - 14, -90 * v, true); k.puff(x + 14, 90 * v, true); k.shake(3 + 4 * v); k.kick(0, 4 + 4 * v); k.ring(x, 0, 30 + 40 * v, 0.22, 0.34, 11, 4); }

  // ================================================================ he counts
  function* kneel(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, i, n, y0 = P.y, v0 = V.y, full = o.panP === 7, n0 = P.x > X ? 0.29 : 0.22, sc = R.Scenes.nfight, kn = sc && sc.o && sc.o.kneel, tx = F.rooms.scales.text, c; start(S); P.y = y0; V.y = v0; S.sd = null; hang(S); ST.set('', 0); o.fly = null; o.swP = o.swR = 0; V.bare = false;
    if (kn) { kn.look = null; kn.says = full ? tx.says : tx.says2; sc.lineC = 0; }      // what you see stands there while he does it, not after
    if (full) { if (o.tilt > -0.99) B.co(B.to(S, -1, 0.3)); } else B.real(S, 0.4); eye(S, 1.08, X - 26, 6);
    // you spring out of his way, over your pan; he comes to it
    k.play(P, 'flip', 0.5, 1, 5); P.flip = P.x > X - 90; tw(P, 'x', X - 89, n0 * 2, 'lin'); tw(P, 'y', M.min(y0, 0) - (P.x > X ? 50 : 32), n0, 'out'); B.co((function* () { yield n0; tw(P, 'y', 0, n0, 'in'); })()); P.airborne = false; sfx('leap', 0.9, 0.6); if (v0 < 0) fly(k, V, V.x, 0, 0.14, k.eIn); k.play(V, 'rise', 0.3); yield 0.3; V.y = 0; c = X - 15; i = M.min(0.8, M.abs(V.x - c) / 105); V.flip = V.x > c; k.play(V, 'walk'); V.haste = 2.2; k.go(V, c, i, k.eLin); for (n = 0; n < i - 0.1; n += 0.2) { sfx('step', 0.5 + n * 0.1, 0.7); yield 0.2; } if (n < 0.28) yield 0.28 - n; H.ground(P, k); P.x = P.px = X - 89; P.flip = false; k.play(P, 'land', 0.2);
    k.halt(V); V.x = V.px = c; V.flip = true; eye(S, 1.32, X - 44, 7); n = o.listP.length; if (sc) sc.line = full ? tx.look : tx.look2; k.pose(V, 'sd_tell', 0); yield 0.1;
    for (i = 0; i < n; i++) { k.pose(V, 'sd_tell', 1); sfx('tick', 0.7 + i * 0.1, 1); sfx('clang', 1.3 + i * 0.12, 0.25); k.shake(1); yield 0.09; k.pose(V, 'sd_tell', 0); yield 0.08; }      // one jerk for each weight
    k.play(P, 'idle', 0.2);
    if (!full) { k.play(V, B.pan(S, 'p').y < -16 ? 'sy_up' : 'sd_none', 0.4); hush(0.3); yield 0.24; sfx('stone', 1.6, 0.4); B.swing(S, 0.7); yield 0.34; }      // and the rest?
    else { hush(0.2); yield 0.14; sfx('toll', 0.8, 0.8); o.bell = 0; }
    // it throws him back across the room
    k.play(V, 'stagger', 0.4); k.go(V, KX, 0.36, k.eOut); eye(S, 1.1, X - 10, 6); sfx('shove', 0.5, 0.7); yield 0.32; k.play(V, 'sc_kneel'); V.bare = true; hang(S).pole = { x: KX + 14 }; sfx('land', 0.4); sfx('clang', 0.5, 0.8); dust(S, KX, 0.5); B.crash(S, KX + 4, 5, 1); if (full) B.swing(S, 1.2); walk(S, P, X - 30, 120); yield 0.5; k.play(P, 'stand'); S.sdT = S.sdN = S.sdW = 0;
  }
  // it rocks over him while you think, and he goes through it once more. As long as only words stand there the ground sinks, so that the balance fills the picture
  function wait(S, dt) {
    var sc = R.Scenes.nfight, z = sc && sc.kneel && !sc.choosing && !sc.kneelDown && (S.sdW = (S.sdW || 0) + dt) < 2.95 ? (R.NightUI.kneelH || 0) * 0.66 : 0; if (sc && sc.kneelDown) return; S.st.rise = (S.st.rise || 0) + (z - (S.st.rise || 0)) * M.min(1, dt * (z ? 7 : 16));
    S.sdT = (S.sdT || 0) + dt; if (S.sdT > 1.15) { S.sdT = 0; S.sdN = (S.sdN || 0) + 1; B.swing(S, 1.5); sfx('clank', 0.5, 0.3); sfx('tick', 0.6 + S.sdN % 7 * 0.07, 0.5); S.kit.play(S.V, S.sdN % 3 === 2 ? 'sd_look' : 'sc_kneel'); }
  }
  // something large goes on moving as long as this picture stands
  function on(S, Q, sec, fn) { B.co((function* () { var n = 0; while (S.sd === Q && S.st.behind === Q.b) { fn(n++); yield sec; } })()); }

  // ================================================================ BREAK: red
  function* breaks(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q, p, w = { u: -0.96, on: true }, q; start(S); Q = hang(S); P.flip = true; eye(S, 1, X, 5); o.sw = o.sv = 0; k.play(P, 'dash', 0.1); p = B.end(S, 'p'); fly(k, P, p.x + 6, 0, 0.18, k.eIO); sfx('dash', 1); yield 0.18;
    k.play(P, 'climb'); fly(k, P, p.x + 8, p.y, 0.4, k.eLin); for (q = 0; q < 3; q++) { sfx('clank', 1 + q * 0.12, 0.5); yield 0.13; } S.fx = S.fx || {}; P.flip = false; k.play(P, 'sprint'); tw(w, 'u', -0.06, 0.5, 'in');      // up the slope of your own win
    q = 0; while (q < 0.5) { p = B.on(S, w.u); B.put(P, p.x, p.y); if (M.floor(q / 0.1) !== M.floor((q + 0.017) / 0.1)) { sfx('step', 1.2 + q, 0.7); k.spark(P.x, P.y, 3, PI, 1, 120, 23, 21); } yield 0.017; q += 0.017; }
    k.cut(P, 'slash2', 0.2); k.play(V, 'sd_look'); yield 0.2; chop(S, 1); o.beamY = 98; tw(o, 'tilt', -0.6, 0.12, 'out'); P.y += 6; yield 0.1; B.swing(S, 1.4); yield 0.42;      // it drops by a hand, and holds. He has looked up
    k.play(P, 'tell_S', 0.34, 0, 3); fly(k, P, P.x, P.y - 12, 0.34, k.eOut); hush(0.5); yield 0.38; k.cut(P, 'strike', 0.09); fly(k, P, P.x, P.y + 12, 0.09, k.eIn); yield 0.09; chop(S, 2); k.play(P, 'flip', 0.44, 1, 5); fly(k, P, X - 62, 0, 0.44, k.eLin, k.eIn);
    tw(o, 'beamY', 22, 0.3, 'in'); tw(o, 'tilt', 0.24, 0.3, 'in'); sfx('whoosh_s', 0.4); yield 0.24; k.play(V, 'sinking', 0.1); yield 0.05; o.snap = 0.3; o.offR = 1; k.play(V, 'sd_pin'); V.flip = true; V.white = 30; sfx('slam', 0.4); sfx('final_blow', 0.6, 0.8); sfx('door_burst', 0.6); k.hold(0.16); dust(S, KX, 1.3); H.stone(S, KX, -10, 26, 1); H.stone(S, KX, -10, 20, -1); B.crash(S, X - 50, 6, -1); B.crash(S, X + 50, 6, 1); B.crack(S, 1); o.listP = []; o.listR = [];
    ST.pour('break', KX, -4, 2.2); Q.flow = { hue: 1, x: KX, w: 74, sec: 2.6, t: S.st.clock }; Q.rim = { x: X + 40, a: 0, d: 0 }; tw(Q.rim, 'x', X - 34, 2.4, 'out'); tw(Q.rim, 'a', 11, 2.4, 'out'); o.pv = -14; yield 0.16; k.play(P, 'land', 0.24); sfx('land', 0.8); for (q = 0; q < 8; q++) { sfx('clank', 0.9 + q * 0.04, 0.3); sfx('stone', 1.3, 0.12); yield 0.22; }      // the pan runs off, past you
    k.play(P, 'stand'); tw(Q.rim, 'd', 1, 1.5, 'in'); tw(Q.rim, 'a', 24, 1.5, 'in'); for (q = 0; q < 11; q++) { sfx('clank', 1.1 + q * 0.07, 0.4 - q * 0.02); yield 0.17 - q * 0.011; if (q === 4) { eye(S, 1.12, X - 14, 2); tw(o, 'lit', 0.42, 6, 'io'); } } sfx('clang', 0.7, 0.6); k.shake(1.5); hush(0.8); yield 0.6; k.play(P, 'stand'); ST.set('break', 1); on(S, Q, 1.1, function (n) { if (n < 7) { B.crash(S, X + 6 + n * 17 % 40, 1 + n % 2, n & 1 ? -1 : 1); sfx('string', 0.5 + n % 3 * 0.1, 0.3); } });      // the light goes, the cut chains swing, and now and then one more falls
  }
  function chop(S, n) { var k = S.kit; sfx('cut_big', 0.8, 0.8); sfx('guard_break', 0.7 - n * 0.1); sfx('clang', 1.3 - n * 0.3); k.slash(X, -146, 26, 0.2, 1, 8, 1, 1); k.spark(X, -140, 12 * n, -PI / 2, 4, 220, 23, 22); H.stone(S, X, -144, 8 * n, n & 1 ? 1 : -1); k.shake(2 + n); k.hold(0.04 + 0.03 * n); }

  // ================================================================ the seven go out, he sits down in his pan, you stand in yours: the same way for two of them
  function* level(S, Q) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, t, p, d; k.play(P, 'sheathe7', 0.3, 0, 3); sfx('sheathe', 1, 0.7); eye(S, 1.05, X, 4); yield 0.3; p = B.pan(S, 'p'); walk(S, P, p.x + 24, 70, 'sd_walk'); yield 0.3; P.flip = true; k.cut(P, 'sd_boot', 0.18); yield 0.18; sfx('clang', 0.6); k.shake(3); k.hold(0.05);
    B.co(B.tip(S, 'p')); k.play(V, 'sd_look'); yield 0.3; if (o.listR.length) B.co(B.tip(S, 'r')); o.panR = 0; yield 0.36; o.tilt = 0; o.sw = 0; o.sv = 1.6; sfx('clank', 0.7, 0.6); k.play(P, 'sd_rest'); P.flip = false; yield 0.1;      // all you had won, on the floor
    k.play(V, 'rise', 0.36); B.co(B.to(S, 1, 0.6)); yield 0.34; p = B.pan(S, 'r'); d = walk(S, V, X + 51, 70); sfx('step', 0.5, 0.6); yield d; V.flip = true; k.play(V, 'sc_sit', 0.3); Q.offV = B.ride(S, V, 'r', 0); sfx('clank', 0.45, 0.9); sfx('land', 0.5, 0.7); dust(S, V.x, 0.2); yield 0.24;
    P.flip = true; p = B.pan(S, 'p'); k.play(P, 'leap', 0.1); fly(k, P, p.x + 2, p.y, 0.3, k.eOut); sfx('leap', 1, 0.5); yield 0.3; P.flip = false; Q.offP = B.ride(S, P, 'p', 0); k.play(P, 'sd_rest'); sfx('clank', 0.8, 0.7); k.play(V, 'sd_legs'); B.co(B.to(S, 0, 0.75)); eye(S, 1, X, 2); t = 0; while (t < 0.75) { yield 0.25; t += 0.25; sfx('tick', 0.6 + t * 0.3, 0.7); }
  }

  // ================================================================ LETUP: gold
  function* letup(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q, i; start(S); Q = hang(S); yield* level(S, Q); hush(0.4); yield 0.2; sfx('bell', 0.8, 0.8); sfx('bell_far', 1.2, 0.5); o.bell = 0.2; ST.pour('letup', X, -104, 1.8); k.ring(X, -104, 70, 1, 0.6, 23, 3); try { R.Audio.music('bonfire', 2); } catch (e) { /* no sound is not a fault */ } yield 0.7;
    // it could stop there. You bend your knees once, and it begins
    k.play(P, 'crouchland', 0.24, 1, 2); B.co(B.to(S, -0.42, 0.5)); tw(o, 'beamY', 124, 4, 'io'); tw(S.st, 'rise', 22, 3.6); sfx('clank', 0.7, 0.4); yield 0.3; k.play(P, 'sd_rest'); yield 0.2; for (i = 0; i < 5; i++) { B.co(B.to(S, (i & 1 ? -1 : 1) * [0.62, 0.7, 0.45, 0.24, 0.1][i], 0.72)); sfx(i & 1 ? 'bell' : 'bell_far', i & 1 ? 1.2 : 0.9, 0.35); sfx('string', 0.5, 0.2); yield 0.64; if (i === 1) k.play(P, 'sy_up', 0.4); if (i === 2) k.play(P, 'sd_rest'); yield 0.08; }
    ST.set('letup', 1); o.tilt = 0; o.sw = 0; o.sv = 0; on(S, Q, 2.6, function (n) { tw(o, 'beamY', n & 1 ? 124 : 112, 2.5); B.swing(S, n & 1 ? 0.35 : -0.35); });      // level, and slowly up and down, both together
  }

  // ================================================================ BETRAY: violet
  function* betray(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q, p, i; start(S); Q = hang(S); yield* level(S, Q); ST.pour('letup', X, -104, 5); sfx('bell', 0.8, 0.5); tw(o, 'beamY', 128, 1.1); tw(S.st, 'rise', 22, 1); sfx('string', 0.5, 0.5); yield 0.2;
    k.play(P, 'sd_ask'); tw(o, 'swP', 32, 0.8); yield 0.35; k.play(V, 'sd_ask'); tw(o, 'swR', -32, 0.7); eye(S, 1.3, X, 3); sfx('clank', 0.9, 0.3); yield 0.7; ST.k = 0; sfx('tick', 0.5, 0.9); k.shake(0.8); hush(0.7); yield 0.62;      // he has you by the hand
    // one step back
    Q.offP(); eye(S, 1, X, 7); P.flip = false; k.play(P, 'flip', 0.6, 0, 5); fly(k, P, X - 56, 0, 0.62, k.eLin, k.eIn); sfx('shove', 0.7); k.play(V, 'stagger', 0.2, 0, 1); yield 0.1; k.play(V, 'sc_drop'); tw(o, 'swR', 0, 0.26, 'in'); tw(o, 'swP', -20, 0.5); o.sw = o.sv = 0; tw(o, 'tilt', 1, 0.3, 'in'); tw(o, 'beamY', 104, 0.32, 'in'); tw(S.st, 'rise', 0, 0.3, 'in'); sfx('whoosh_s', 0.5); yield 0.32;
    Q.offV(); p = B.pan(S, 'r'); V.x = V.px = p.x; V.y = 0; V.white = 40; k.play(V, 'slam', 0.6, 1, 4); sfx('slam', 0.4); sfx('deathblow', 0.7, 0.9); sfx('clang', 0.4); k.hold(0.2); dust(S, V.x, 1.5); H.stone(S, V.x, -4, 26, -1); H.stone(S, V.x, -4, 14, 1); B.crack(S, 1); ST.pour('betray', V.x, -6, 2.6); Q.flow = { hue: 3, x: V.x - 10, w: 70, sec: 2.4, t: S.st.clock }; yield 0.24;
    // and what he took off you comes back to him: up there it hung, and now it falls
    k.play(P, 'crouchland', 0.5, 1, 4); tw(o, 'swP', 26, 0.6); for (i = 0; i < 5; i++) { B.co(B.drop(S, 'r', 1 + (i & 1), V.x - 20 + i * 8, -230, 0.34)); yield 0.24; if (i === 2) { k.play(P, 'rise', 0.4); tw(o, 'swP', -22, 0.8); } if (i < 4) { o.tilt = 1; o.sw = o.sv = 0; } }      // exactly seven
    yield 0.5; k.play(P, 'sd_rest'); tw(o, 'swP', 18, 0.9); yield 0.8; P.flip = true; tw(o, 'lit', 0.5, 6, 'io'); yield 0.4; ST.set('betray', 1); on(S, Q, 1.3, function (n) { tw(o, 'swP', n & 1 ? 20 : -20, 1.28); sfx('string', 0.5, 0.25); });      // your empty pan goes on swinging before your face
  }

  F.on('scales', { kneel: kneel, wait: wait, break: breaks, letup: letup, betray: betray });
})(globalThis.RIVAL = globalThis.RIVAL || {});
