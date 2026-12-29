// SHOW ME MY RIVAL 2.0 - the Duel read from his body: THE PHRASE OF NOON. He strikes three to seven times on one beat, and every stroke is true.
//   R.DuelFlow.beat   a stroke in the middle is turned: steel within 0.08 s, 0.2 to 0.24 s in all, and he is on his way back into his own stance before it ends: his next stroke is read from his hips
//   R.DuelFlow.song   the last one is turned, and the phrase is yours
// THE IDEA: whoever turns a stroke leaves a brush stroke in the sky. n strokes make ONE circle, drawn in one breath, open until the last. Where it is drawn, the page of cloud grows thin; when it closes, one looks through it down on the plain.
// The circle is drawn behind the grip of the great sword (at the end of the place's own picture), on the page and not in the lens: it does not move while the two of them do. A phrase that breaks lets it fall, stroke by stroke.
(function (R) {
  'use strict';
  var DF = R.DuelFlow; if (!DF || !R.DuelRoom || !R.Grit || !R.Grit.kit) return;
  var M = Math, PI = M.PI, G = R.Grit, K = G.kit, h = K.h, U = G.stain.HUES[0], E = R.Engine, HIS = { S: 'strike', G: 'guard', F: 'feint' }, Z = DF.sky = {}, S, k, P, V, st, last = '', lastSong = -1;
  // a scale and not a siren: seven steps that belong together
  var STEP = [0, 2, 4, 7, 9, 12, 14, 16];
  function pitch(i) { return M.pow(2, STEP[M.min(7, i)] / 12); }
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function cl(v, a, b) { a = a || 0; b = b === undefined ? 1 : b; return v < a ? a : v > b ? b : v; }
  function sm(u) { u = cl(u); return u * u * (3 - 2 * u); }
  function out(u) { u = 1 - cl(u); return 1 - u * u * u; }
  function lev(x, y) { return K.st(M.round(x * 0.32 - y * 1.1), M.round(x * 0.32 + y * 1.1)); }
  function v3(t) { return M.floor(t * 6) % 3; }

  // ------------------------------------------------------------------ the plain, seen from the height of noon: 200 wide, its far edge at row 40
  var FAR = [];
  function plainAt(x, y, v) {
    var d = (y - 40) / 300, z, u, s = lev(x + v * 37, y * 1.6 + v * 19), r, w, t; if (d < 0) return y < 40 - 9 - K.big(x, 3, 30) * 12 ? 6 : 5;
    z = 1 / (d + 0.07); u = (x - 100) * z; t = 0.7 + d * 0.5 + (K.big(u * 0.6 + 400, z * 26, 34) - 0.45) * 2.4 + (s - 0.5) * 1.5 - (d < 0.03 ? -1.6 : 0);
    r = 100 + M.sin(z * 0.62 + 0.6) * (12 + 70 * d) - 16 + 30 * d; w = 1 + 20 * d * d + 9 * d + (s - 0.5) * 5 * d; if (M.abs(x - r) < w) return M.abs(x - r) > w - 1.6 ? 4 : s < 0.2 ? 5 : 6;      // a river, and the noon in it
    if (h(M.floor(u / 5), M.floor(M.log(z) * 30), 21) > 0.94 && d > 0.02) return 4;                                                                                                           // every blade that stands down there is one spark
    return cl(M.round(t), 0, 3);
  }
  function far(v) { return FAR[v] || (FAR[v] = K.sheet(200, 440, function (x, y) { return plainAt(x, y, v); })); }
  // ahead of time, one at a time: no stroke pays for the picture of another
  if (DF.open) Z.open = DF.open;
  DF.open = function (s, sc, D) { if (Z.open) Z.open(s, sc, D); Z.q = null; if (s.o.hour === 2) [0, 1, 2].forEach(function (v) { setTimeout(function () { far(v).get(0); well(v).get(0); }, 500 + v * 300); }); };

  // ------------------------------------------------------------------ the circle: n strokes, each wet where the brush comes down and dry where it leaves. A list of short level runs in the order in which they are drawn
  var RINGS = {};
  function ring(n, r, v) {
    var id = n + '_' + r + '_' + v, l = RINGS[id], x, y, a, j, w, q, T, on, o, x0; if (l) return l; l = RINGS[id] = [];
    for (y = -r - 10; y <= r + 10; y++) { x0 = null; for (x = -r - 10; x <= r + 11; x++) {
      on = false; q = M.sqrt(x * x + y * y) - r; if (q > -11 && q < 11 && x <= r + 10) { a = M.atan2(-x, y) / (2 * PI); if (a < 0) a += 1; a *= n; j = M.floor(a); w = a - j; T = 7.5 * (1 - 0.5 * w) * M.min(1, 0.45 + w * 9); q -= (h(j, n, 11) - 0.5) * 4 + 2.4 * (w - 0.4); on = M.abs(q) < T && K.st(M.round(a / n * r * 6.3 + j * 31), M.round(q * 4 + v * 23)) > 0.05 + w * w * 0.62 + (q > 0 ? 0 : 0.06); }
      o = on ? M.floor(a * 9) : -1; if (x0 !== null && o !== x0[2]) { l.push([x0[0], y, x - x0[0], (x0[2] + 0.5) / 9]); x0 = null; } if (on && x0 === null) x0 = [x, y, o];
    } } return l;
  }
  // rows [x0, x1] minus the grip of the great sword, which stands before the sky
  function through(g, y0, y1, e, sx, f) { var y, q, H = 440; y0 = M.max(0, M.round(y0)); y1 = M.min(H, M.round(y1)); g.save(); g.beginPath(); for (y = y0; y < y1; y++) { q = e(y); if (!q) continue; if (q[0] < sx - 14) g.rect(M.round(q[0]), y, M.max(0, M.round(M.min(q[1], sx - 14)) - M.round(q[0])), 1); if (q[1] > sx + 14) { q[0] = M.max(q[0], sx + 14); g.rect(M.round(q[0]), y, M.round(q[1]) - M.round(q[0]), 1); } } g.clip(); f(); g.restore(); }

  // what hangs in the sky: Z.q = { n, prog 0..n, r, open 0..1, fall, slash }
  function draw(g, ox, fy) {
    var q = Z.q, t = E.real, v, sx, cy, r, l, i, a, w, u, d, sc = Z.sc, y; if (!q || S.o.hour !== 2) return; v = v3(S.st.clock);
    if (!q.held && !q.fell && (sc.F.pass !== q.pass || sc.sign && sc.sign.by === 'r' && sc.sign.at > q.at)) q.fell = t; if (q.fell && t - q.fell > 0.9) { Z.q = null; return; }
    q.prog += (q.goal - q.prog) * M.min(1, (t - q.was) * 15); q.was = t; if (q.goal - q.prog < 0.02) q.prog = q.goal;
    sx = 180 - ox; if (!q.r) { q.r = M.round(cl((fy - 130) / 2, 34, 50 + 4 * q.n)); } r = q.r; q.cy = q.cy === undefined ? fy - 86 - r : q.cy + (fy - 86 - r - q.up - q.cy) * M.min(1, 0.2); cy = M.round(q.cy); if (G.lay) G.lay('duel', 'back', S.o); d = q.fell ? t - q.fell : 0;
    w = (q.open > 0 ? 1 : 0.42 * q.prog / q.n) * (1 - cl(q.slash * 2)) * (1 - cl(d * 2.4)); if (w > 0.02) { i = r - 4 + (q.open > 1 ? (q.open - 1) * 200 : 0); through(g, cy - i, cy + i, function (Y) { var k = i * i - (Y - cy) * (Y - cy); if (k <= 0 || h(Y >> 1, 5, 12) > w) return null; k = M.sqrt(k) + (h(Y >> 1, v, 13) - 0.5) * 3; a = w < 1 ? h(Y >> 1, 6, 12) * 0.7 : 0; return [sx - k * (1 - a * h(Y >> 1, 8, 12)), sx + k * (1 - a * h(Y >> 1, 9, 12))]; }, sx, function () { g.drawImage(far(v).get(0), sx - 100, cy - i - 34); }); }
    if (q.slash > 0) { u = sm(q.slash) * (1 - cl(d * 3)); y = cy + 20; through(g, 0, fy, function (Y) { var c = sx - (Y - y) * 0.42, b = u * 62 * M.pow(cl(1 - M.abs(Y - y) / (fy * 0.95)), 0.7) * (0.7 + 0.6 * K.big(3, Y, 40)) + (h(Y >> 1, v, 14) - 0.5) * 4; return b < 0.6 ? null : [c - b, c + b]; }, sx, function () { g.drawImage(far(v).get(0), sx - 100, -56); }); }
    l = ring(q.n, r, v); g.fillStyle = R.Pal.hex[U[0]]; for (i = 0; i < l.length; i++) { a = l[i]; if (a[3] > q.prog || q.slash > 0 && h(a[0], a[1], 16) < q.slash * 2.2) continue; u = a[0]; y = a[1]; if (q.fell) { w = M.max(0, d - 0.06 * M.floor(a[3])); if (h(a[0], a[1], 15) < w * 1.5) continue; y += w * w * 260; } if (sx + u + a[2] > sx - 14 && u < 14) { if (u < -14) g.fillRect(sx + u, cy + y, -14 - u, 1); if (u + a[2] > 14) g.fillRect(sx + 14, cy + y, u + a[2] - 14, 1); } else g.fillRect(sx + u, cy + y, a[2], 1); }
    if (G.lay) G.lay(null);
  }
  // it belongs to the page: painted with the place, before the lens takes the place as it is and brings only the bodies nearer
  function hang() { var A = R.Classic.sets.f_duel && R.Classic.sets.f_duel.arena(), was; if (!A || A.sky) return; A.sky = true; was = A.back; A.back = function (g, t, cam, op) { was.call(A, g, t, cam, op); if (Z.q && S && S.st === st) { draw(g, M.round(cam.x || 0), M.round(op.floorY - (cam.y || 0))); R.Lens7.place(true); } }; }
  hang();      // now: a stage takes its copy of the place when it is made
  function unhang() { if (Z.q) { Z.q.held = false; Z.q.fell = E.real; } }
  function begin(s, sc) { S = s; k = s.kit; P = s.P; V = s.V; st = s.st; Z.sc = sc; }
  function stroke(sc, res) {      // stroke i of n is written now
    var q = Z.q, F = sc.F; if (res.n < 3 || S.o.hour !== 2) return; if (!q || q.pass !== F.pass || q.fell) q = Z.q = { pass: F.pass, n: res.n, prog: res.i, goal: res.i, open: 0, slash: 0, up: 0, was: E.real }; q.at = E.real; q.goal = res.i + 1; q.was = E.real;
  }

  // ------------------------------------------------------------------ one stroke, turned. Three ways for each of your blows. x: where you stood
  function met(c, x, y, up) { var i = c.res.i, v = c.big ? 1.3 : 0.7 + 0.08 * i; c.res.health(); k.spark(x, y, 5 + i, up === undefined ? -PI / 2 : up, 1.5, 190 + 14 * i, 23, 22); if (R.Art.fx7 && R.Art.fx7.clash) R.Art.fx7.clash(x, y, 0.45 + 0.06 * i, 1, false, 23, st); k.shake(1 + 0.2 * i); sfx('parry', 0.86 * pitch(i), 0.8); sfx('bell', 0.9 * pitch(i), 0.35 + 0.05 * i); st.top = 'p'; stroke(c.sc, c.res); return v; }
  // he is on his way home, and his body is his own again
  function home(c, sec) { var m = (c.x + c.vx) / 2; c.D.still(); k.play(V, 'rk_watch'); k.go(V, m + 31, sec, k.eOut); k.go(P, m - 31, sec, k.eOut); }
  var U8 = 0.08, WAY = {
    G: {
      // his blade comes down on yours and runs off it, over your shoulder, like rain off a roof
      roof: function* (c) { k.cut(V, 'strike', U8); k.go(V, c.x + 42, U8, k.eIn); yield U8 - 0.02; k.cut(P, 'parry', 0); yield 0.02; met(c, c.x + 18, -36, PI + 0.7); k.line(c.x + 24, -44, c.x - 16, -24, 2, 0.16); yield 0.045; k.play(P, 'deflect', 0.26, 1, 3); home(c, 0.12); yield 0.1; },
      // half a step to meet it, before it has any weight: the two guards touch, and that is all
      early: function* (c) { k.cut(V, 'strike', U8 + 0.05); k.go(V, c.vx - 7, U8, k.eIn); k.cut(P, 'pommel', U8); k.go(P, c.x + 13, U8, k.eOut); yield U8; met(c, c.x + 28, -33); k.halt(V); k.go(V, V.x + 5, 0.04); yield 0.05; k.play(P, 'press', 0.2, 0, 1); home(c, 0.12); yield 0.1; },
      // you do not stop it. You turn with it, once round, and it goes where you were
      turn: function* (c) { k.cut(V, 'strike', U8); k.go(V, c.x + 40, U8, k.eIn); k.cut(P, 'parry', 0); yield U8; met(c, c.x + 16, -30, 0.5); k.play(P, 'spin', 0.24); P.trail = 0.12; k.go(P, c.x - 6, 0.07, k.eOut); yield 0.05; home(c, 0.12); yield 0.1; }
    },
    S: {
      // his point comes in low. Yours comes down on it and lays it on the floor
      lay: function* (c) { k.cut(V, 'feint', U8); k.go(V, c.x + 44, U8, k.eIn); k.cut(P, 'strike', U8); yield U8; met(c, c.x + 20, -16, -0.9); k.scar(c.x + 24, 14, 1); k.spark(c.x + 26, -1, 4, -PI / 2, 1.4, 120, 23, 21); sfx('stone', 1.4, 0.35); yield 0.045; home(c, 0.12); yield 0.1; },
      // point against point: two needles meet in the air
      needle: function* (c) { k.cut(V, 'thrust', U8); k.go(V, c.vx - 5, U8, k.eIn); k.cut(P, 'thrust', U8); k.go(P, c.x + 5, U8, k.eIn); yield U8; met(c, (P.x + V.x) / 2, -24, PI / 2); k.ring((P.x + V.x) / 2, -24, 16, 1, 0.14, 23, 2); yield 0.05; home(c, 0.12); yield 0.1; },
      // from below: his blade is lifted off its line and shown to the sky
      lift: function* (c) { k.cut(V, 'feint', U8); k.go(V, c.x + 43, U8, k.eIn); k.cut(P, 'slash2', U8); yield U8; met(c, c.x + 21, -30, -PI / 2); k.line(c.x + 14, -14, c.x + 26, -72, 3, 0.16); yield 0.045; k.play(P, 'du_high', 0.3, 0, 1); home(c, 0.12); yield 0.1; }
    },
    F: {
      // he stands like a gate. You are through under the lowest bar and back again
      under: function* (c) { k.cut(V, 'guard', U8); k.go(V, c.vx - 8, U8, k.eIn); k.cut(P, 'low', U8); k.go(P, c.x + 12, U8, k.eOut); yield U8; met(c, c.x + 36, -14, PI + 0.5); k.line(c.x + 6, -9, c.x + 58, -15, 2, 0.15); yield 0.045; k.play(P, 'dash', 0.22, 3, 1); home(c, 0.13); yield 0.11; },
      // one touch on this side, and it was the other side
      sides: function* (c) { k.cut(V, 'guard', U8); k.go(V, c.vx - 9, U8, k.eIn); k.play(P, 'tell_S', U8, 1, 3); k.go(P, c.x + 9, U8, k.eOut); yield 0.045; sfx('tick', 1.6, 0.7); yield U8 - 0.045; k.cut(P, 'feint', 0); met(c, c.x + 34, -22, 0.4); yield 0.05; home(c, 0.12); yield 0.1; },
      // all the way round him on your heel, the blade last
      round: function* (c) { k.cut(V, 'guard', U8); k.go(V, c.vx - 8, U8, k.eIn); P.trail = 0.14; k.cut(P, 'spincut', U8); k.go(P, c.x + 12, U8, k.eOut); yield U8; met(c, c.x + 36, -27, 0); k.slash(c.x + 14, -22, 30, 0.2, 1, 6, 0.5); yield 0.05; home(c, 0.12); yield 0.1; }
    }
  };
  function pick(l, not) { var a = Object.keys(l).filter(function (n) { return n !== not; }); return a[M.floor(M.random() * a.length)]; }
  function context(sc, res, big) { return { sc: sc, res: res, D: DF.D, x: P.x, vx: M.max(V.x, P.x + 50), big: big }; }
  function clean() { P.trail = V.trail = 0; P.y = V.y = 0; k.ts(1); }
  DF.beat = function* (s, sc, res) { var n; begin(s, sc); n = pick(WAY[res.k], last); last = n; try { yield* WAY[res.k][n](context(sc, res)); } finally { clean(); k.play(P, 'idle'); } };
  DF.beat.WAY = WAY;

  // ------------------------------------------------------------------ the phrase is yours
  function* over(sec, f) { var t = 0; while (t < sec) { t = M.min(sec, t + 1 / 60); f(t / sec); yield 1 / 60; } }
  // the last stroke, like the others, only that nobody goes home: they stand in it, and the sign is seen
  function* closing(c, clip, y) { var m; k.cut(V, HIS[c.res.real], U8); k.go(V, c.x + 42, U8, k.eIn); k.cut(P, clip, clip === 'parry' ? 0 : U8); yield U8; met(c, c.x + 19, y || -30); k.hold(0.05); k.shake(3); m = (P.x + V.x) / 2; DF.D.look(1.62, m + 6); yield 0.1; k.play(P, 'lock', 0.3); k.play(V, 'lock', 0.3); k.go(V, P.x + 40, 0.2); yield 0.22; }
  // he is cut, on his feet, and bows his head to it
  function* bow(c, sec) { c.D.still(); k.play(V, 'stagger', 0.24, 0, 2); k.go(V, V.x + 22, 0.34, k.eOut); V.skid = 0.3; V.hurt = 0.16; k.blood(V.x, -30, 3, -0.4); yield 0.3; k.play(V, 'dy_nod', M.max(0.5, sec), 1, 4); yield M.max(0.4, sec - 0.1); }
  function wide(x) { P.free = V.free = true; DF.D.look(1, x); st.cam.fast = 5; }
  var SONG = [
    // THE EYE. Your blade goes once round his, no bigger than a plate, and above you the great circle closes on the same turn. Then there is no cloud in it any more
    function* (c, g) {
      var q = Z.q, m; yield* closing(c, c.res.k === 'G' ? 'parry' : c.res.k === 'F' ? 'feint' : 'strike'); m = (P.x + V.x) / 2; sfx('whoosh_f', 0.7, 0.6); k.play(P, 'deflect', 0.34); k.play(V, 'swept', 0.34); k.slash(m, -32, 17, -PI / 2, 1, 4, 1); yield 0.2; k.cut(P, 'thrust', 0.09); k.go(P, V.x - 40, 0.09, k.eIn); yield 0.09; k.hold(0.07); sfx('cut_big', 0.9, 0.8); k.line(P.x + 14, -22, V.x + 30, -25, 2, 0.16);
      wide(180); if (q) q.open = 1; S.o.part = { x: 180, y: 62, a: 0, k: 0, len: 330, wide: 40 }; sfx('gust', 0.5, 0.9); sfx('bell_far', 0.7, 0.8); st.fx && k.puff(P.x, -60, true); c.part = 1; yield* bow(c, 0.7 + g * 1.0); k.play(P, 'stand', 0.3); yield 0.2 + 0.4 * g;
    },
    // THE PAGE IS CUT. One stroke upwards from the floor of the world, and it does not end at him: from the bottom of the sky to the top the white falls open
    function* (c, g) {
      var q = Z.q; yield* closing(c, c.res.k === 'G' ? 'parry' : c.res.k === 'F' ? 'low' : 'strike'); k.play(P, 'iaidraw', 0.2, 0, 1); k.play(V, 'swept', 0.22); k.go(V, V.x + 8, 0.2); sfx('silence', 1, 0.6); yield 0.2; k.cut(P, 'uppercut', 0.07); k.go(P, V.x - 34, 0.07, k.eIn); yield 0.07; k.hold(0.08); sfx('cut_big', 0.7); sfx('whoosh_s', 0.5); k.line(P.x + 4, 0, P.x + 60, -230, 5, 0.2, U[0], 23); k.play(P, 'du_high', 0.24, 1, 2);
      wide(180); S.o.part = { x: 180, y: 66, a: 0, k: 0, len: 330, wide: 44 }; c.part = 1; sfx('thunder', 0.5, 0.5); sfx('gust', 0.45, 0.9); if (q) c.go = function (dt) { q.slash = M.min(1, q.slash + dt * 1.7); }; yield* bow(c, 0.7 + g * 1.0); k.play(P, 'du_rest', 0.3); yield 0.2 + 0.4 * g;
    },
    // THE WELL. From so far off that the two of them are two hairs on a guard: the circle goes out over the sea of cloud, and down in it stands all the rest of the sword
    function* (c, g) {
      var w = { t: 0, k: 0 }; yield* closing(c, c.res.k === 'G' ? 'parry' : c.res.k === 'F' ? 'feint' : 'strike'); k.play(P, 'press', 0.2); k.go(P, V.x - 34, 0.12, k.eIn); yield 0.1; sfx('shove', 0.8, 0.7); k.ring((P.x + V.x) / 2, -30, 70, 1, 0.3, U[0], 4); k.go(V, V.x + 26, 0.3, k.eOut); k.play(V, 'stagger', 0.3, 0, 2); V.skid = 0.3; yield 0.16;
      k.play(P, 'du_high', 0.3, 1, 2); k.play(V, 'stand', 0.3); st.wild = function (g2, H, fy) { wellPic(g2, H, fy, w); return true; }; sfx('gust', 0.4); sfx('big_bell', 0.5, 0.7); yield* over(1 + 1.1 * g, function (u) { w.k = u; }); st.wild = null; P.x = P.px = 150; V.x = V.px = 214; k.halt(P); k.halt(V); if (Z.q) Z.q.open = 1; S.o.part = { x: 180, y: 62, a: 0, k: 1, len: 330, wide: 40 }; k.cam.foc = 180; k.cam.zt = 1; wide(180); k.play(P, 'du_rest', 0.3); k.play(V, 'dy_nod', 0.8, 1, 4); yield 0.45 + 0.3 * g;
    }];
  var WELL = [];
  // the far picture, 180 wide, the guard at row 120: cloud in rings round the blade, thinner towards it, and the plain at the bottom of them
  function wellAt(x, y, v) { var a, s = lev(x + v * 31, y + v * 13), f = K.fl(x + v * 9, y) - 0.5, d = M.sqrt((x - 90) * (x - 90) + (y - 250) * (y - 250) * 5.2), c; if (y < 96) return s < 0.1 ? 5 : 6; c = K.big(x * 1.2, y * 3, 26); a = 6.3 - (d < 60 ? 0 : 0) - M.pow(M.sin(d * 0.12 + c * 3.4), 2) * 2.1 + (s - 0.5) * 1.3 + f * 0.5 - (y < 130 ? 0 : 0.4); return cl(M.round(a), 3, 6); }
  function well(v) { return WELL[v] || (WELL[v] = K.sheet(180, 440, function (x, y) { return wellAt(x, y, v); })); }
  function wellPic(g, H, fy, w) {
    var t = st.clock, v = v3(t), y, r, q, i, cy = 250, top = 104, u = out(w.k * 1.25), Rr = 6 + 98 * u, b, x, j; if (G.lay) G.lay('duel', 'back', S.o); g.drawImage(well(v).get(0), 0, 0);
    function eye(R1, rag) { return function (Y) { var z = R1 * R1 - (Y - cy) * (Y - cy) * 5.2; if (z <= 0) return null; z = M.sqrt(z) + (K.big(Y * 3, 4, 17) - 0.5) * rag + (h(Y >> 1, v, 31) - 0.5) * 4; return [90 - z, 90 + z]; }; }
    function rows(e, c) { g.fillStyle = R.Pal.hex[c]; for (var Y = 130; Y < H; Y++) { q = e(Y); if (q && q[1] > q[0]) g.fillRect(M.round(q[0]), Y, M.round(q[1] - q[0]), 1); } }
    rows(eye(Rr + 13, 14), U[3]); rows(eye(Rr + 8, 12), U[6]); rows(eye(Rr + 3, 10), U[4]); g.save(); g.beginPath(); for (y = 150; y < H; y++) { q = eye(Rr, 9)(y); if (q) g.rect(M.round(q[0]), y, M.round(q[1] - q[0]), 1); } g.clip(); g.drawImage(far(v).get(0), -10, cy - Rr / 2.28 - 46); g.fillStyle = R.Pal.hex[U[0]]; for (y = 0; y < 60; y++) g.fillRect(90 - y * 1.5, 262 + (y >> 1), 6 + (y >> 3), 1); g.restore();
    // the sword: pommel, grip, guard, and the blade that goes down and down
    g.fillStyle = R.Pal.hex[U[0]]; for (y = 0; y < 9; y++) { r = M.sqrt(81 - (y * 2 - 8) * (y * 2 - 8)) * 0.8; g.fillRect(90 - r, top - 74 + y * 1.6, r * 2, 2); } g.fillRect(86, top - 62, 8, 62); g.fillRect(48, top, 84, 6); g.fillRect(46, top - 2, 6, 10); g.fillRect(128, top - 2, 6, 10); for (y = top + 6; y < 264; y++) { r = 8.5 - (y - top) * 0.034; g.fillRect(M.round(90 - r), y, M.round(r * 2), 1); }
    g.fillStyle = R.Pal.hex[U[4]]; for (y = top - 60; y < top; y += 5) g.fillRect(87, y, 5, 1); for (y = top + 8; y < 262; y += 2) if (h(y, v, 32) < 0.75) g.fillRect(M.round(90 + 7.4 - (y - top) * 0.034), y, 1, 2); g.fillStyle = R.Pal.hex[U[2]]; for (y = top + 10; y < 240; y += 3) g.fillRect(89, y, 1, 2);
    // two hairs on it, his red one
    fig(g, P, 68, top, 0.24); fig(g, V, 112, top, 0.24);
    // what is left of the wave runs out over the sea
    for (j = 0; j < 2; j++) { r = 20 + 230 * out(w.k * 1.4 - j * 0.12); g.fillStyle = R.Pal.hex[U[j ? 4 : 2]]; if (w.k * 1.4 - j * 0.12 > 0) for (i = 0; i < 120; i++) { x = i / 120 * PI * 2; if (h(i, v, 33) < 0.3 + w.k * 0.6) continue; y = cy + M.sin(x) * r / 2.28; if (y > 112) g.fillRect(M.round(90 + M.cos(x) * r), M.round(y), 3 + 4 * h(i, 2, 33), 1); } }
    if (G.lay) G.lay(null);
  }
  function fig(g, a, x, y, z, col, sy) { g.save(); g.imageSmoothingEnabled = false; g.translate(M.round(x), M.round(y)); g.scale(z, sy === undefined ? z : sy); try { R.Art.live7(g, a, 0, 0, st.clock, col === undefined ? 0 : 1, col); } finally { g.restore(); } }
  Z.fig = fig;

  DF.song = function* (s, sc, res) {
    var i, c, e0, g, q; begin(s, sc); g = cl((res.n - 3) / 4 * 0.8 + (res.clean ? 0.2 : 0)); i = M.floor(M.random() * 3); if (i === lastSong) i = (i + 1) % 3; if (DF.song.want !== undefined) i = DF.song.want; lastSong = i; c = context(sc, res, true); e0 = st.each; sc.hud = false; sc.wide = 1;
    st.each = function (dt) { var p = S.o.part; if (e0) e0(dt); if (c.part && p) p.k = M.min(1, p.k + dt * 2.2); if (c.go) c.go(dt); };
    try { stroke(sc, res); if (Z.q) Z.q.held = true; yield* SONG[i](c, g); }
    finally { st.each = e0 || null; st.wild = null; S.o.part = null; clean(); P.free = V.free = false; unhang(); sc.wide = 0; sc.hud = true; if (!sc.F.over) { k.halt(P); k.halt(V); k.play(P, 'idle'); k.play(V, 'rk_watch'); DF.D.still(); } }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
