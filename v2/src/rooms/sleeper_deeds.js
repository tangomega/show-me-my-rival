// SHOW ME MY RIVAL 2.0 - the end of the Sleeper: a fold lies on him as heavy as sleep, one finger is still before the mask. Coroutines on the stage S (R.Fort.on).
//   kneel   if it woke and nobody has shown it yet (his own blow was the loud one), the waking comes first. Beaten by blows: he lies there, and the hide draws a fold over him
//   break   red.    You ring a quill with your sword. Once. It turns over, and the last thing to go is the finger
//   letup   gold.   You take the fold on your back as it breathes in. He crawls out. You both go, on your toes, in step
//   betray  violet. You nod, finger to your lips. He closes his hand and shuts his eyes. You lay his own blade across the point of a quill, and go. It breathes
// Q = S.sl lives as long as this fight: the near quill, his blade, what lifts and what rolls. X(u): u units from him towards you. Tools: R.Sleep7 (sleeper_yours.js)
(function (R) {
  'use strict';
  var T = R.Sleep7 = R.Sleep7 || {}; if (!R.Fort || !R.Rig7 || !R.Grit || !R.Grit.stain) return;      // filled by sleeper_yours.js, which is read after this file
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, PR = R.Pal.R7, INK = PR.night[0], ST = R.Grit.stain, sfx = H.sfx, h = R.Grit.h;
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function fill(g, c, x, y, w, q) { T.fill(g, c, x, y, w, q); }
  function seg(g, c, x0, y0, x1, y1, w, w1, dry) { T.seg(g, c, x0, y0, x1, y1, w, w1, dry); }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function all(o, l) { return l.map(function (q) { return mix(o, q); }); }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  // it is awake: nobody finishes his bow. it: a move; what comes after the blow and the fall is left out
  T.run = function* (it, c, o, A, L, S) { var q, t = 0; function low(a) { return !a.airborne && !a.sink && !a.hidden && M.abs(a.y) < 12; } while (!(q = it.next()).done) { yield q.value; if (o.end === 'wake' && !S.finish && c.done && (t += q.value) > 0.3 && low(A) && low(L)) { it.return(); return; } } };
  // ================================================================ he, in the hide to the chest
  var C = { h: [-3, 5], f: [-12, 0], g: [-14, 0], l: 0, of: 1, a: [-9, 12] }, Y = { l: 0, in: 2, s: 205, of: 1 };
  clip('yz_c', [420, 300, 460, 300], { loop: true, fast: 0.14 }, all(C, [{ n: [1, 20.6], o: [6, 27], r: -4 }, { n: [1.8, 19.8], b: -0.6, o: [7.4, 25.6], r: -12 }, { n: [0, 21], o: [5.4, 27.6], r: 2, t: 16 }, { n: [1.4, 20], b: -0.5, o: [6.8, 26], r: -8 }]));
  clip('yz_cno', [150, 150, 150, 150], { loop: true, fast: 0.07 }, all(mix(C, { fg: 1 }), [{ n: [3, 20], a: [14, 25], o: [12, 28], r: 4, t: 34 }, { n: [3.6, 19.8], a: [16, 22], o: [9, 30], r: -4, t: -30 }, { n: [3, 20], a: [14, 26], o: [13, 26], r: 4, t: 34 }, { n: [3.6, 19.8], a: [12, 24], o: [15, 29], r: -4, t: -30 }]));
  clip('yz_ctrust', [420, 420, 500, 700, 700], { loop: true, loopFrom: 3, fast: 0.2 }, all(C, [{ n: [1, 20.6], o: [9, 22], fg: 1, r: 4 }, { n: [1.6, 20], b: -0.5, o: [9.4, 17], fg: 1, r: -8 }, { n: [2.6, 18.6], b: -1.2, o: [8, 14.6], r: -30 }, { n: [3.2, 17.6], b: -1.6, o: [7.4, 14], r: -44 }, { n: [2.8, 18.2], b: -1.3, o: [7.4, 14.2], r: -38 }]));
  clip('yz_csee', [160, 380, 240], { loop: true, loopFrom: 1, fast: 0.06 }, all(mix(C, { fg: 1 }), [{ n: [1, 21], o: [8, 20], r: 12 }, { n: [-0.4, 21.6], b: 1, o: [7, 24], r: 20 }, { n: [0, 21.4], b: 1, o: [8, 25], r: 16 }]));
  clip('yz_creach', [120, 90, 90, 90], { loop: true, loopFrom: 1, fast: 0.05 }, all(mix(C, { fg: 1 }), [{ n: [5, 20], b: -1, a: [2, 14], o: [18, 25], oe: 1, r: 10 }, { h: [-1, 5], n: [8, 19.4], b: -1.4, a: [6, 13], o: [22.6, 26], oe: 1, r: 12 }, { h: [-1, 5], n: [8.4, 19.2], b: -1.4, a: [6, 13], o: [23, 27.4], oe: 1, r: 14 }, { h: [-1, 5], n: [8, 19], b: -1.4, a: [6, 13], o: [22.8, 25], oe: 1, r: 10 }]));
  // on his back, and the breath carries him up and down
  clip('yz_worm', [200, 200, 200, 200], { loop: true, fast: 0.09 }, all({ l: 0, of: 1, oe: 1, fg: 1, a: [2, 1.4] }, [{ h: [-7, 5.4], n: [4, 10.6], b: -2.6, f: [-9, 0], g: [-17, 0], o: [15.4, 1], r: 16 }, { h: [-6, 7], n: [6.6, 8.6], b: -4, f: [-13, 0], g: [-10, 0], o: [9, 1], r: -20 }, { h: [-7, 5.4], n: [4, 10.4], b: -2.6, f: [-17, 0], g: [-9, 0], o: [15.4, 1], r: 12 }, { h: [-6, 7], n: [6.4, 8.8], b: -4, f: [-10, 0], g: [-13, 0], o: [9, 1], r: -20 }]));
  // ================================================================ you
  clip('yz_poise', [380, 300, 380, 300], { loop: true, fast: 0.16 }, null, all({ f: [3, 0], g: [-4, 1.4], fg: 1, s: 172, e: 1 }, [{ h: [0, 11.6], n: [1, 20], a: [-9.6, 16], o: [8, 14], r: -14 }, { h: [0.4, 11], n: [2, 19.2], a: [-9.6, 18], o: [9, 17], r: -20 }, { h: [0, 11.7], n: [0.4, 20.2], a: [-9.4, 15], o: [8, 13], r: -10 }, { h: [-0.4, 11.2], n: [0.6, 19.6], a: [-9.4, 17], o: [8.6, 15.6], r: -18 }]));
  clip('yz_nod', [240, 260, 220, 260, 300], { fast: 0.12 }, null, all(mix(Y, { h: [0, 11.2], f: [4, 0], g: [-4, 0], a: [-4, 10], o: [6.6, 23.6] }), [{ n: [2, 19.8], r: -4 }, { n: [3.4, 18.6], b: -1, o: [8, 21.6], r: -34 }, { n: [1.6, 20], r: 6 }, { n: [3.4, 18.6], b: -1, o: [8, 21.6], r: -34 }, { n: [2, 19.8], r: -2 }]));
  clip('yz_pick', [260, 220, 340, 400], { fast: 0.12 }, null, all(Y, [{ h: [-3, 6.4], n: [4, 12], b: -1.6, f: [5, 0], g: [-8, 0], a: [9, 3], o: [6, 6], r: -30 }, { h: [-3, 5.6], n: [5, 10.6], b: -2, f: [5, 0], g: [-8, 0], a: [11, 0.8], o: [7, 2], r: -34 }, { h: [-1, 9], n: [2, 17.4], f: [5, 0], g: [-6, 0], a: [9, 13], o: [6, 12], r: -14 }, { h: [0, 11.6], n: [2, 20.4], f: [4, 1], g: [-4, 1], a: [11, 23], o: [9, 22], r: 6 }]));
  clip('yz_lay', [300, 260, 340, 400], { fast: 0.12 }, null, all(mix(Y, { fg: 1 }), [{ h: [0, 12], n: [2, 20.8], f: [4, 1.4], g: [-4, 1.4], a: [12, 25], o: [10, 24], r: 8 }, { h: [0, 12], n: [2.4, 20.6], f: [4, 1.4], g: [-4, 1.4], a: [12, 23.6], o: [10, 22.6], r: 4 }, { h: [-1, 11], n: [-0.6, 20], b: 0.6, f: [4, 0], g: [-5, 1], a: [10, 19], o: [8, 17], r: -4 }, { h: [-2, 10.4], n: [-2.4, 19], b: 0.8, f: [4, 0], g: [-5, 1], a: [9, 15], o: [7, 13.6], r: -6 }]));
  // the fold is on your neck
  clip('yz_heft', [300, 320, 260, 420, 500], { loop: true, loopFrom: 3, fast: 0.12 }, null, all(mix(Y, { f: [7, 0], g: [-6, 0], e: 1, oe: 1, fg: 1 }), [{ h: [-2, 5], n: [3, 9.6], b: -2, a: [5, 15], o: [-5, 14], r: -30 }, { h: [-2, 5.6], n: [2, 11.6], b: -2, a: [6, 18], o: [-6, 17], r: -40 }, { h: [-1, 9], n: [1, 17], b: -1.4, a: [7, 25], o: [-6, 24], r: -26 }, { h: [-1, 11], n: [0.6, 19.4], b: -0.8, a: [7.4, 28], o: [-6.6, 27], r: -20 }, { h: [-1, 10.4], n: [0.8, 18.6], b: -1, a: [7.4, 27], o: [-6.6, 26], r: -26 }]));

  // ================================================================ what is seen besides the two of you
  function hang(S, x, d) {
    var st = S.st, Q = S.sl = { x: x, d: d, quill: { x: x - d * 27, h: 0, a: -d * 0.05, v: 0, b: -d }, blade: null, roll: null, flap: null, hand: null, on: true, t: 0, n: 0 };
    function mine() { if (R.Scenes.nfight.stage === S && S.sl === Q) return true; if (st.front === Q.f) st.front = null; return false; }
        Q.f = st.front = function (g, ox, fy, t) { if (!mine()) return; t = st.clock; if (Q.quill.h) T.quill(g, Q.quill, ox, fy, t); if (Q.blade) blade(Q.blade, g, ox, fy); if (Q.flap) flap(Q, g, ox, fy); if (Q.roll) T.fold(g, Q.roll, ox, fy); if (Q.hand) hand(Q, g, ox, fy, t); };
    return Q;
  }
  // his short blade, wound in cloth; the last hand's breadth of it is bare
  function blade(b, g, ox, fy) { var m = T.hues(), x = b.x - ox, y = fy + b.y, c = M.cos(b.a), s = M.sin(b.a), i, u = R.Grit.beat(); seg(g, INK, x - c * 16, y - s * 16, x + c * 19, y + s * 19, 4.6, 3); seg(g, m[5], x - c * 9, y - s * 9, x + c * 8, y + s * 8, 2.6, 2.2); for (i = -6; i < 8; i += 5) seg(g, INK, x + c * i + s * 1.4, y + s * i - c * 1.4, x + c * i - s * 1.4, y + s * i + c * 1.4, 0.8); seg(g, m[6], x + c * 9, y + s * 9, x + c * 18, y + s * 18, 1.6, 0.8); seg(g, m[2], x - c * 15, y - s * 15, x - c * 11, y - s * 11, 2.4); if (b.tail) seg(g, m[4], x - c * 6, y - s * 6, x - c * 6 + (h(u, 1, 2) - 0.5) * 3, y - s * 6 + b.tail, 1.6, 0.8, 3); }
  // the fold, taken up on your back: a heavy torn rag of hide. It sags from the ground behind him up to your neck, and hangs down behind you
  function flap(Q, g, ox, fy) {
    var f = Q.flap, d = Q.d, i, u, x, y, w, k, b = R.Grit.beat(), K = R.Grit.kit, m, z, x0 = Q.x + d * 46; for (z = 0; z < 2; z++) for (i = 0; i <= 104; i++) {
      u = i / 78; x = x0 - d * i; m = T.hues(x); y = -(i <= 78 ? f.h * (M.pow(M.sin(u * PI / 2), 2.2) + 0.12 * M.sin(u * 9) * u * (1 - u)) : f.h * (1 - 0.86 * M.pow((i - 78) / 26, 1.7))) - 3; w = 9 + 7 * M.sin(M.min(1, u) * PI) + K.big(i + 9, 2, 6) * 7 + (h(i >> 2, 1, 5) > 0.72 ? 9 * h(i >> 1, b, 6) : 0); x = M.round(x - ox); if (-y < w) w = -y;
      if (!z) { fill(g, m[0], x - 1, fy + y - 1, 3, w + 1); continue; } if (h(i >> 1, b, 3) > 0.16) fill(g, m[h(i >> 2, 2, 3) > 0.3 ? 6 : 4], x, fy + y - 0.5, 1, 1.5 + h(i, 2, 4)); k = K.big(i + 30, 3, 11); if (k > 0.52 && w > 7) fill(g, m[k > 0.72 ? 4 : 3], x, fy + y + 4 + 3 * k, 1, 2); else if (w > 8) fill(g, m[1], x, fy + y + 5, 1, w - 7);
    }
  }
  // what is left of him: a sleeve, a hand, one finger that still says it
  function hand(Q, g, ox, fy, t) { var q = Q.hand, x = q.x - ox, y = fy - q.h, s = M.sin(t * 5) * 0.8; if (q.h < 1) return; seg(g, INK, x, fy - 2, x + s * 0.4, y + 9, 8, 6.6); seg(g, PR.steel[1], x - 2, fy - 2, x - 2, y + 12, 1.4, 1, 5); seg(g, PR.cloth[4], x - 2.6, y + 9.4, x + 3, y + 9.4, 2); seg(g, INK, x + s * 0.5, y + 6, x + s * 0.6, y + 2, 8.4, 7.6); seg(g, PR.bone[5], x + s * 0.5, y + 6, x + s * 0.6, y + 2.4, 5.6, 5); seg(g, INK, x + s, y + 2, x + s * 1.4, y - 9, 4.4, 3.8); seg(g, PR.bone[5], x + s, y + 2, x + s * 1.4, y - 8.4, 2.2, 1.6); fill(g, PR.bone[2], x - 1 + s, y + 3, 4, 1); fill(g, PR.bone[2], x - 1 + s, y + 5, 3.6, 0.5); }

  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 5; }
  function X(Q, u) { return Q.x - Q.d * u; }
  function start(S) { var k = S.kit, Q = S.sl, o = S.o; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; S.P.free = S.V.free = true; k.halt(S.P); k.halt(S.V); S.P.haste = S.V.haste = 1; o.hush = 0; o.hold = 0; Q.on = false; tw(o, 'cover', 1, 0.2); S.V.x = Q.x; return Q; }
  function walk(S, a, x, sp, clip) { var t = M.max(0.2, M.abs(x - a.x) / sp); S.kit.play(a, clip || 'yz_toe'); a.haste = sp / 46; a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function* pads(t, p) { var n = M.max(1, M.round(t / 0.26)); for (var i = 0; i < n; i++) { sfx('step', (p || 1.4) + (i & 1) * 0.14, 0.24); yield t / n; } }
  function pour(d, x, y, k) { ST.pour(d, x, y, k); }

  F.on('sleeper', {
    kneel: function* (S) {
      function lies(a) { return a.down || /tumble|slam|death|kneel|launch|flung|sit|drop|under|crouch|doze|plank|yz_back/.test(a.clip); } var k = S.kit, P = S.P, V = S.V, o = S.o, d = V.x >= P.x ? 1 : -1, Q, t, x, low = lies(P), hit = lies(V), f = V.flip ? -1 : 1; P.y = V.y = 0; P.airborne = V.airborne = false; P.haste = V.haste = 1; o.foldM = 0; ST.set('', 0); S.st.top = 'p';
      function up() { P.flip = d < 0; if (low) k.play(P, 'rise', 0.3); else k.play(P, 'yz_freeze'); }
      if (o.stir) { up(); if (!hit) k.play(V, 'yz_freeze'); cam(S, 1, (P.x + V.x * 2) / 3); yield* F.sleeper.stir(S); }      // for a moment you both think that it is awake
      if (o.end === 'wake' && !o.woke) { up(); if (hit) { V.flip = d > 0; k.play(V, 'rise', 0.3); } else k.play(V, 'yz_freeze'); yield 0.12; yield* F.sleeper.wake(S, 'r'); }      // his own blow was the one too many
      V.hidden = P.hidden = false; V.y = 0; k.halt(V); k.halt(P); x = V.x = M.max(20, M.min(340, V.x));
      if (!o.woke) {                                                // blows did it. He stays as he fell, and the hide draws a fold over him, as over a child. Only then a mask looks out of it
        x += /plank|yz_back/.test(V.clip) ? f * 20 : 0; cam(S, 1.25, x - d * 14); sfx('curtain', 0.5, 0.5); sfx('stone', 0.45, 0.3); if (!hit) { k.play(V, 'yz_ears', 0.2, 0, 1); V.sink = true; tw(V, 'y', 44, 0.55, 'in'); } o.coverX = x + d * 60; tw(o, 'coverX', x, 0.6, 'io'); tw(o, 'cover', 1, 0.55, 'io');
        Q = hang(S, x, d); t = walk(S, P, X(Q, 50), M.max(60, M.abs(P.x - X(Q, 50)) / 0.9)); yield 0.62; k.halt(V); V.x = V.px = x; V.flip = d > 0; V.sink = true; V.y = 26; k.play(V, 'yz_csee', 0.4, 0, 1); tw(V, 'y', 0, 0.26, 'out'); k.shake(1); sfx('land', 0.5, 0.4); yield 0.3; V.y = 0; V.sink = false; if (t > 0.92) yield t - 0.92;
      } else { Q = hang(S, x, d); V.flip = d > 0; o.cover = 1; o.coverX = x; k.play(V, 'yz_csee', 0.5, 0, 1); cam(S, 1.25, x - d * 14); t = walk(S, P, X(Q, 50), M.max(60, M.abs(P.x - X(Q, 50)) / 0.7)); yield* pads(t); }
      P.haste = 1; P.flip = d < 0; k.halt(P); k.play(P, 'yz_poise'); Q.blade = { x: X(Q, 36), y: -2, a: d > 0 ? 0.05 : PI - 0.05, tail: 0 }; tw(Q.quill, 'h', 40, 0.24, 'out'); Q.quill.v = 0.7; tw(Q.quill, 'v', 0, 0.8); T.quillnote(6, 0.4); k.play(V, 'yz_c'); cam(S, 1.5, x - d * 24, 5);
    },
    // One thing goes wrong, again and again: the fold slips off him, and he has only his chin to hold it
    wait: function (S, dt) {
      var Q = S.sl, k = S.kit, V = S.V, P = S.P, o = S.o, sc = R.Scenes.nfight; if (!Q || !Q.on) return; Q.t += dt; if (sc.line && !sc.choosing && (Q.said = (Q.said || 0) + dt) > 1.3) { sc.taps = 1; Q.said = -99; }      // one word needs no three seconds
      o.cover = 1 + M.sin(Q.t * 1.6) * 0.05 - (Q.sag || 0); if (Q.t < (Q.at || 0.25)) return;
      switch (Q.n++ % 4) {
        case 0: tw(Q, 'sag', 0.62, 0.2, 'in'); k.play(V, 'yz_csee', 0.3, 0, 1); k.play(P, 'yz_freeze'); T.shiver(0.4); T.quillnote(5, 0.3); sfx('curtain', 0.5, 0.4); k.puff(X(Q, 26), -Q.d * 20, false); Q.at = Q.t + 0.3; break;
        case 1: tw(Q, 'sag', 0, 0.9, 'io'); k.play(V, 'yz_ctrust', 0.9, 1, 4); Q.at = Q.t + 1.3; break;
        case 2: k.play(V, 'yz_c'); k.play(P, 'yz_shush'); sfx('gust', 1.8, 0.1); Q.at = Q.t + 1.5; break;
        default: k.play(V, 'yz_cno'); k.play(P, 'yz_poise'); Q.at = Q.t + 0.8;
      }
    },

    break: function* (S) {
      var Q = start(S), k = S.kit, P = S.P, V = S.V, o = S.o, d = Q.d, q = Q.quill, i, t; cam(S, 1.5, X(Q, 22), 4); t = walk(S, P, X(Q, 44), 40); P.flip = d < 0; yield* pads(M.min(0.3, t)); k.play(V, 'yz_csee');
      k.play(P, 'yz_bell'); P.haste = 0.8; sfx('string', 0.5, 0.2); yield 0.7; k.play(V, 'yz_cno'); T.hush(S, 1, 0.3); yield 0.8; cam(S, 1.75, X(Q, 24), 3); k.play(V, 'yz_c'); yield 0.45;      // please
      P.haste = 1; k.cut(P, 'slash2', 0.08); yield 0.08; q.v = 1.5; tw(q, 'v', 0, 3); k.spark(q.x, -26, 16, d > 0 ? PI : 0, 2.4, 190, 23, 22); sfx('bell', 1.7, 1); sfx('glass_clink', 0.8, 1); k.hold(0.08); k.shake(2); k.ring(q.x, -28, 40, 1, 0.3, 23, 3); pour('break', q.x, -28, 1.7); k.play(V, 'yz_csee'); yield 0.34;
      k.ring(q.x, -28, 90, 1, 0.5, 23, 2); T.ring(S, q.x, 1.2); T.shiver(1); o.noise = 12; cam(S, 1.05, X(Q, 6), 6); k.play(P, 'yz_freeze'); for (i = 0; i < 3; i++) { sfx('bell', 1.7, 0.4 - i * 0.12); yield 0.22; } k.play(V, 'yz_c');
      t = walk(S, P, X(Q, 86), 62); Q.roll = { x: Q.x + d * 84, w: 34, h: 0, lean: -d * 0.3 }; o.foldRT = d > 0 ? 1 : o.foldRT; tw(Q.roll, 'h', 82, 1, 'io'); sfx('stone', 0.36, 1); sfx('curtain', 0.3, 0.8); o.hush = 0; yield 0.55; k.play(V, 'yz_creach', 0.5, 0, 1); k.shake(1.6); yield 0.3;      // it turns over
      tw(Q.roll, 'x', Q.x, 0.8, 'in'); tw(Q.roll, 'w', 46, 0.8); tw(q, 'h', 0, 0.8, 'in'); k.play(V, 'yz_c'); P.flip = d < 0; yield 0.3; k.play(P, 'yz_freeze'); yield 0.44; V.hidden = true; Q.blade = null; o.cover = 0; Q.hand = { x: X(Q, 12), h: 64 }; k.shake(5); sfx('land', 0.35, 1); sfx('door_burst', 0.35, 0.6); T.puff(S, Q.x, 1); T.puff(S, X(Q, 40), 1);
      tw(Q.roll, 'h', 34, 0.7, 'io'); tw(Q.hand, 'h', 56, 0.7, 'io'); yield 0.9; cam(S, 1.2, X(Q, 48), 2); k.play(P, 'yz_poise'); sfx('gust', 0.5, 0.5); yield 0.5; tw(Q.hand, 'h', 40, 0.5, 'io'); yield 0.55; tw(Q.hand, 'h', 0, 0.9, 'in'); tw(Q.roll, 'h', 12, 1, 'io'); yield 0.8; Q.hand = null; k.play(P, 'sheathe7', 1); tw(Q.roll, 'h', 5, 0.6); T.shiver(0.4); yield 0.7; T.quillnote(3, 0.2); walk(S, P, X(Q, 150), 34, 'yz_go'); T.call('exhale', S);
    },

    letup: function* (S) {
      var Q = start(S), k = S.kit, P = S.P, V = S.V, o = S.o, d = Q.d, i, t, f; cam(S, 1.45, X(Q, 16), 4); Q.blade = null; tw(Q.quill, 'h', 0, 0.4, 'in'); t = walk(S, P, X(Q, 33), 46); P.flip = d < 0; k.play(V, 'yz_csee'); yield* pads(t);
      S.st.top = 'r'; k.play(P, 'yz_heft', 0.7, 0, 1); f = Q.flap = { h: 13, k: 0 }; tw(o, 'cover', 0, 0.2); k.play(V, 'yz_worm'); V.haste = 0.3; sfx('curtain', 0.6, 0.4); yield 0.6; T.call('inhale', S); sfx('gust', 0.7, 0.4); yield 0.3;      // it breathes in
      k.play(P, 'yz_heft'); tw(f, 'k', 1, 0.9, 'io'); tw(f, 'h', 40, 0.9, 'io'); pour('letup', X(Q, 4), -4, 2.4); sfx('stone', 0.5, 0.4); sfx('bell', 1, 0.35); yield 0.5; V.haste = 1; cam(S, 1.3, X(Q, 32), 3); t = 1.5; V.flip = d > 0; k.go(V, X(Q, 74), t, k.eLin); for (i = 0; i < 5; i++) { sfx('curtain', 1.1 + (i & 1) * 0.1, 0.22); if (i === 2) { P.y = 0; k.shake(1); tw(f, 'h', 35, 0.12); } if (i === 3) tw(f, 'h', 41, 0.3, 'io'); yield t / 5; }
      k.play(V, 'rise', 0.5); V.flip = d < 0; k.play(P, 'yz_heft', 0.7, 2, 0); tw(f, 'h', 4, 0.9, 'in'); tw(f, 'k', 0.2, 0.9); yield 0.45; k.play(V, 'yz_no'); yield 0.4; Q.flap = null; Q.roll = { x: X(Q, -4), w: 40, h: 12, lean: 0 }; tw(Q.roll, 'h', 4, 0.5); k.play(P, 'yz_freeze'); sfx('land', 1.2, 0.2); T.shiver(0.3); k.puff(X(Q, 34), -d * 20, false); yield 0.35;      // was that something?
      k.play(V, 'yz_shush'); k.play(P, 'yz_nod', 0.7, 0, 2); yield 0.55; tw(o, 'noise', 0, 1.8, 'lin'); cam(S, 1.12, X(Q, 86), 2); walk(S, V, X(Q, 156), 34, 'yz_go'); walk(S, P, X(Q, 114), 34, 'yz_go'); P.t = V.t = 0; P.haste = V.haste = 0.8; k.go(P, X(Q, 116), V.md, k.eLin); yield* pads(1.3);       k.halt(P); k.halt(V); k.play(P, 'yz_freeze'); k.play(V, 'yz_freeze'); T.quillnote(3, 0.3); yield 0.45;      // one of them made a sound. No
      f = { up: 0.16, p: { x: 56, pose: 1 }, r: { x: 82, pose: 1 } }; tw(f.p, 'x', 140, 9, 'lin'); tw(f.r, 'x', 166, 9, 'lin'); T.call('exhale', S); yield* F.sleeper.wide(S, f, 0.1, true); yield* pads(1.8);      // how far it is, over a whole back
    },

    betray: function* (S) {
      var Q = start(S), k = S.kit, P = S.P, V = S.V, o = S.o, d = Q.d, b = Q.blade, q = Q.quill, a0 = d > 0 ? 0 : PI, t, i; cam(S, 1.5, X(Q, 24), 4); k.play(P, 'yz_nod', 1.1); yield 0.75; k.play(V, 'yz_ctrust', 1.3, 0, 3); yield 0.8; k.play(V, 'yz_ctrust', 2, 3, 4);      // he believes you
      t = walk(S, P, X(Q, 52), 40); P.flip = d < 0; yield M.min(0.25, t); k.play(P, 'yz_pick', 1.0); yield 0.42; tw(b, 'x', P.x + d * 13, 0.4, 'io'); tw(b, 'y', -34, 0.4, 'io'); tw(b, 'a', a0, 0.4); sfx('draw', 1.5, 0.2); b.tail = 9; k.play(V, 'yz_ctrust', 6, 3, 4); yield 0.5; k.play(P, 'yz_lay', 1.5); tw(b, 'x', q.x, 0.55, 'io'); tw(b, 'y', -43, 0.55, 'io'); k.go(P, q.x - d * 16, 0.5, k.eIO); cam(S, 1.75, X(Q, 18), 3); yield 0.62; sfx('glass_clink', 1.8, 0.35); pour('betray', q.x, -42, 2.6); for (i = 0; i < 3; i++) { tw(b, 'a', a0 + [0.16, -0.12, 0.05][i], 0.18, 'io'); yield 0.19; }
      t = walk(S, P, X(Q, 104), 50, 'yz_go'); yield* pads(0.5); T.call('inhale', S); cam(S, 1.35, X(Q, 26), 2); tw(b, 'a', a0 - 0.16, 0.5, 'io'); tw(b, 'x', q.x + 1, 0.5); yield* pads(0.55); T.call('exhale', S); tw(b, 'a', a0 + 0.24, 0.5, 'io'); tw(b, 'x', q.x + 3, 0.6); sfx('string', 1.7, 0.3); k.play(V, 'yz_csee', 0.8, 0, 2); yield 0.5;      // he opens his eyes
      T.hush(S, 1, 0.2); cam(S, 1.9, X(Q, 16), 4); k.play(V, 'yz_creach'); yield 0.45; tw(b, 'a', a0 + 0.42, 0.4, 'io'); tw(b, 'x', q.x + 6, 0.4, 'in'); sfx('string', 2, 0.3); yield 0.42; tw(b, 'y', -34, 0.3, 'in'); tw(b, 'a', a0 + 1.2, 0.34, 'in'); tw(b, 'x', q.x + 11, 0.34); yield 0.3; k.ts(0.35); tw(b, 'y', -6, 0.16, 'in'); yield 0.15; k.ts(1);
      b.a = a0 + 1.5; k.hold(0.1); sfx('clang', 1.3, 1); sfx('bell', 1.5, 0.7); k.spark(b.x, -2, 14, -PI / 2, 2, 170, 23, 22); T.ring(S, b.x, 1.6); T.shiver(1); q.v = 1; o.noise = 12; k.shake(3); cam(S, 1, X(Q, 20), 9); tw(b, 'y', -3, 0.1); tw(b, 'a', a0 + 0.1, 0.2, 'in'); yield 0.3; k.play(V, 'yz_c'); k.halt(P); k.play(P, 'yz_poise'); P.flip = d < 0; yield 0.5; o.hush = 0; o.foldRT = o.foldPT = 1; sfx('stone', 0.36, 0.9); sfx('curtain', 0.3, 0.8); k.shake(1.6); Q.roll = { x: Q.x + d * 70, w: 34, h: 0, lean: -d * 0.3 }; tw(Q.roll, 'h', 70, 1.1, 'io'); yield 0.5; walk(S, P, X(Q, 150), 40, 'yz_go'); yield 1;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
